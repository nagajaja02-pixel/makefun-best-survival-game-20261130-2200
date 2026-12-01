import {clamp,dist,phase} from './config.js';
import {solid,nearest,RESOURCES} from './world.js';
import {strikeEnemy} from './creatures.js';
export function createPlayer(){return{x:1390,y:1560,hp:100,hunger:88,stamina:100,warmth:100,inv:{wood:0,stone:0,berries:2,food:0,herbs:0,medicine:0,iron:0,relics:0},axe:false,torch:false,torchOn:false,slot:0,progress:0,target:null,attack:0,invuln:0,walk:0,face:1,gathered:0};}
export function hurt(g,n){const p=g.player;if(p.invuln>0)return;p.hp=clamp(p.hp-n,0,100);p.invuln=1.2;g.shake=10;g.audio.play('bite');g.float(p.x,p.y-45,'−'+n+' health','#e9917d');}
export function updatePlayer(g,dt){const p=g.player,i=g.input,w=g.world;p.invuln=Math.max(0,p.invuln-dt);p.attack=Math.max(0,p.attack-dt);
 for(let n=1;n<=5;n++)if(i.pressed.has(String(n)))p.slot=n-1;
 if(i.pressed.has('t')&&p.torch){p.torchOn=!p.torchOn;g.toast(p.torchOn?'Torch raised. Stay in the light.':'Torch stowed.');}
 let dx=(i.keys.has('d')||i.keys.has('arrowright')?1:0)-(i.keys.has('a')||i.keys.has('arrowleft')?1:0)+i.stick.x,dy=(i.keys.has('s')||i.keys.has('arrowdown')?1:0)-(i.keys.has('w')||i.keys.has('arrowup')?1:0)+i.stick.y;const mag=Math.hypot(dx,dy),moving=mag>.08,sprint=i.keys.has('shift')&&p.stamina>5&&moving;
 if(moving){dx/=Math.max(1,mag);dy/=Math.max(1,mag);const speed=sprint?217:135;const nx=p.x+dx*speed*dt,ny=p.y+dy*speed*dt;if(!solid(w,nx,p.y))p.x=nx;if(!solid(w,p.x,ny))p.y=ny;p.walk+=dt*(sprint?13:9);if(dx)p.face=Math.sign(dx);}
 const nearFire=dist(p,w.camp)<150&&w.camp.lit;const resting=w.shelter&&dist(p,{x:w.camp.x-105,y:w.camp.y-35})<86&&!moving;
 p.hunger=clamp(p.hunger-dt*.20,0,100);p.stamina=clamp(p.stamina+dt*(sprint?-24:resting?30:p.progress>0?-2:16),0,100);const night=phase(g.time).night;p.warmth=clamp(p.warmth+dt*(night?(nearFire||p.torchOn?12:-2.65):10),0,100);
 if(p.hunger===0)p.hp-=dt*2;if(night&&p.warmth===0)p.hp-=dt*2.6;if(resting&&p.hunger>15)p.hp=clamp(p.hp+dt*3.5,0,100);
 p.target=nearest(w,p);const acting=i.keys.has('e')||i.keys.has(' ')||i.action||(!i.touch&&i.pointer.down&&!g.uiClick);
 if(acting&&p.slot===2&&(p.inv.berries>0)&&g.eatCooldown<=0){p.inv.berries--;p.hunger=clamp(p.hunger+14,0,100);g.eatCooldown=.6;g.float(p.x,p.y-40,'+14 hunger','#c6d78b');g.audio.play('pickup');}
 else if(acting&&p.slot===3&&p.inv.food>0&&g.eatCooldown<=0){p.inv.food--;p.hunger=clamp(p.hunger+48,0,100);g.eatCooldown=.6;g.float(p.x,p.y-40,'+48 hunger','#efbd62');g.audio.play('pickup');}
 else if(acting&&p.slot===4&&p.torch&&i.pressed.has('e'))p.torchOn=!p.torchOn;
 else if(acting&&p.slot<2){const enemy=g.wolves.filter(v=>v.hp>0&&dist(v,p)<88).sort((a,b)=>dist(a,p)-dist(b,p))[0];if(enemy){p.progress=0;if(p.attack<=0&&p.stamina>=10){p.attack=p.axe?.48:.38;p.stamina-=10;p.face=Math.sign(enemy.x-p.x)||p.face;strikeEnemy(g,enemy,p.axe?38:18);}}
 else if(!w.camp.lit&&dist(p,w.camp)<110){if(w.rain&&!w.shelter)g.toast('Build a shelter before relighting in rain.');else if(p.inv.wood>=2){p.inv.wood-=2;w.camp.lit=true;w.camp.wet=0;g.audio.play('craft');g.toast('The campfire is burning again.');}else g.toast('Relight fire: 2 wood');g.eatCooldown=1;}
 else if(w.pyre&&dist(p,g.pyrePos)<110&&phase(g.time).fullDays>=5){w.pyreLit=true;g.finish(true);}
 else if(p.target&&p.stamina>2){const n=p.target;const resource=RESOURCES[n.type],duration=n.type==='tree'&&p.axe?.65:resource.duration;p.progress+=dt/duration;p.stamina=clamp(p.stamina-dt*(resource.solid?10:1),0,100);if(p.progress>=1){p.progress=0;n.stock--;const key=resource.key;p.inv[key]=(p.inv[key]||0)+1;p.gathered++;g.float(n.x,n.y-65,'+1 '+key,n.type==='bush'?'#dcb3bf':'#f2db9b');g.burst(n.x,n.y-45,8,n.type==='tree'?'#bdd08d':n.type==='rock'?'#a9b9b4':'#dca0a5');g.audio.play('pickup');if(n.type!=='bush')g.audio.play('chop');}}else p.progress=0;
 }else p.progress=0;
 if(p.hp<=0){p.hp=0;g.finish(false);}g.eatCooldown=Math.max(0,g.eatCooldown-dt);
}
