import {progressionHook,interactTower} from './progression.js';
import {interactEvent} from './events.js';
import {sheltered,interactStructure} from './building.js';
import {heavyHit,useMedicine,MEDICINES,cookedFood,cycleFood,eatFood,drink,updateSurvival} from './survival.js';
import {clamp,dist,phase} from './config.js';
import {solid,nearest,RESOURCES} from './world.js';
import {weapon,attackEnemy,absorb,wear} from './equipment.js';
import {nearFacility,interactFacility} from './facilities.js';
export function createPlayer(){return{x:1390,y:1560,hp:100,hunger:88,thirst:94,statuses:{},coldExposure:0,drinking:0,stamina:100,warmth:100,inv:{wood:0,stone:0,berries:2,food:0,herbs:0,medicine:0,bandage:0,antidote:0,herbalRemedy:0,iron:0,relics:0,hide:0,ingots:0,arrows:0,heartyMeal:0,berryStew:0},equipment:{weapon:null,armor:null},gear:{},axe:false,torch:false,torchOn:false,slot:0,progress:0,target:null,attack:0,invuln:0,walk:0,face:1,gathered:0};}
export function hurt(g,n,kind){const p=g.player;if(p.invuln>0)return;n=absorb(g,n);p.hp=clamp(p.hp-n,0,100);p.invuln=1.2;g.shake=10;g.audio.play('bite');heavyHit(g,kind);g.float(p.x,p.y-45,'−'+n+' health','#e9917d');}
export function updatePlayer(g,dt){const p=g.player,i=g.input,w=g.world;p.invuln=Math.max(0,p.invuln-dt);p.attack=Math.max(0,p.attack-dt);
 for(let n=1;n<=5;n++)if(i.pressed.has(String(n)))p.slot=n-1;
 if(i.pressed.has('f'))cycleFood(g);
 if(i.pressed.has('t')&&p.torch){p.torchOn=!p.torchOn;g.toast(p.torchOn?'Torch raised. Stay in the light.':'Torch stowed.');}
 let dx=(i.keys.has('d')||i.keys.has('arrowright')?1:0)-(i.keys.has('a')||i.keys.has('arrowleft')?1:0)+i.stick.x,dy=(i.keys.has('s')||i.keys.has('arrowdown')?1:0)-(i.keys.has('w')||i.keys.has('arrowup')?1:0)+i.stick.y;const mag=Math.hypot(dx,dy),moving=mag>.08,sprint=i.keys.has('shift')&&p.stamina>5&&moving;
 if(moving){dx/=Math.max(1,mag);dy/=Math.max(1,mag);const speed=sprint?217:135;const nx=p.x+dx*speed*dt,ny=p.y+dy*speed*dt;if(!solid(w,nx,p.y))p.x=nx;if(!solid(w,p.x,ny))p.y=ny;p.walk+=dt*(sprint?13:9);if(dx)p.face=Math.sign(dx);}
 const advancedRest=sheltered(w,p)&&!moving;const resting=advancedRest||w.shelter&&dist(p,{x:w.camp.x-105,y:w.camp.y-35})<86&&!moving;
 const survival=updateSurvival(g,dt),night=phase(g.time).night;
 p.hunger=clamp(p.hunger-dt*.20,0,100);p.thirst=clamp(p.thirst-dt*(.13+(sprint?.025:0)+(survival.hot?.02:0)),0,100);
 const recovery=advancedRest?38:resting?30:p.progress>0?-2:16;p.stamina=clamp(p.stamina+dt*((sprint?-24:recovery>0?recovery*survival.stamina:recovery)-survival.staminaLoss),0,100);
 p.warmth=clamp(p.warmth+dt*(survival.warm?12:survival.cold?-1.05*survival.warmthLoss:5),0,100);p.hp=clamp(p.hp+dt*survival.health,0,100);
 if(p.hunger===0)p.hp-=dt*2;if(p.thirst===0)p.hp-=dt*.6;if(p.warmth===0)p.hp-=dt*.6;if(resting&&p.hunger>15)p.hp=clamp(p.hp+dt*(advancedRest?7:3.5),0,100);
 for(const item of MEDICINES)if(i.pressed.has(item.key))useMedicine(g,item.id);
 p.target=nearest(w,p);const acting=i.keys.has('e')||i.keys.has(' ')||i.action||(!i.touch&&i.pointer.down&&!g.uiClick);
 if(interactEvent(g,dt,acting&&!g.uiClick,moving))p.progress=0;
 else if(interactStructure(g,dt,(i.keys.has('e')||i.action)&&!g.uiClick,moving))p.progress=0;
 else if(drink(g,dt,acting,moving))p.target=null;
 else if(acting&&p.slot===2&&p.inv.berries>0&&g.eatCooldown<=0)eatFood(g,'berries');
 else if(acting&&p.slot===3&&(p.inv.food||p.inv.heartyMeal||p.inv.berryStew)&&g.eatCooldown<=0)eatFood(g,cookedFood(p));
 else if(acting&&p.slot===4&&p.torch&&i.pressed.has('e'))p.torchOn=!p.torchOn;
 else if(acting&&p.slot<2){const enemy=g.wolves.filter(v=>v.hp>0&&dist(v,p)<weapon(p).reach).sort((a,b)=>dist(a,p)-dist(b,p))[0];if(enemy){p.progress=0;attackEnemy(g,enemy);}
 else if(nearFacility(g)){p.progress=0;if(g.eatCooldown<=0){interactFacility(g,nearFacility(g));g.eatCooldown=.6;}}
 else if(!w.camp.lit&&dist(p,w.camp)<110){if(w.rain&&!w.shelter)g.toast('Build a shelter before relighting in rain.');else if(p.inv.wood>=2){p.inv.wood-=2;w.camp.lit=true;w.camp.wet=0;g.audio.play('craft');g.toast('The campfire is burning again.');}else g.toast('Relight fire: 2 wood');g.eatCooldown=1;}
 else if(w.pyre&&dist(p,g.pyrePos)<110){interactTower(g,dt);}
 else if(p.target&&p.stamina>2){const n=p.target;const resource=RESOURCES[n.type],duration=n.type==='tree'?(weapon(p).chop||resource.duration):resource.duration;p.progress+=dt/duration;p.stamina=clamp(p.stamina-dt*(resource.solid?10:1),0,100);if(p.progress>=1){p.progress=0;n.stock--;const key=resource.key;p.inv[key]=(p.inv[key]||0)+1;p.gathered++;progressionHook(g,'gather',n);if(n.type==='tree'&&weapon(p).chop)wear(g,p.equipment.weapon);g.float(n.x,n.y-65,'+1 '+key,n.type==='bush'?'#dcb3bf':'#f2db9b');g.burst(n.x,n.y-45,8,n.type==='tree'?'#bdd08d':n.type==='rock'?'#a9b9b4':'#dca0a5');g.audio.play('pickup');if(n.type!=='bush')g.audio.play('chop');}}else p.progress=0;
 }else p.progress=0;
 if(p.hp<=0){p.hp=0;g.finish(false);}g.eatCooldown=Math.max(0,g.eatCooldown-dt);
}
