import {progressionHook} from './progression.js';
import {eventEnemy,eventLoot,isEvent} from './events.js';
import {buildingBlocks} from './building.js';
import {dist,phase} from './config.js';
import {onLand,inPool,regionAt} from './world.js';
import {hurt} from './player.js';
// The historical wolves list holds the whole family, including fading corpses.
export const ENEMIES={
 wolf:{name:'Wolf',hp:65,speed:76,detect:310,damage:13,reach:40,wind:.3,recover:1.5,loot:{food:1,hide:1},color:'#a7b5a1'},
 boar:{name:'Wild Boar',hp:80,speed:56,detect:205,damage:18,reach:175,wind:.65,recover:2,region:'forest',loot:{food:2,hide:2},color:'#c59967'},
 bear:{name:'Highland Bear',hp:170,speed:44,detect:235,damage:32,reach:64,wind:.8,recover:2.3,region:'highlands',loot:{food:3,iron:1,hide:3},color:'#bb885b'},
 alpha:{name:'Alpha Wolf',hp:200,speed:88,detect:390,damage:21,reach:49,wind:.45,recover:1.7,region:'forest',boss:true,loot:{food:3,wood:4,hide:2},color:'#e0d7b3'},
 guardian:{name:'Ancient Guardian',hp:260,speed:32,detect:250,damage:35,reach:120,wind:1.3,recover:2.6,region:'ruins',boss:true,loot:{relics:4,stone:6},color:'#9fe0ca'}
};
const hunting=v=>['chase','windup','charge','retreat'].includes(v.state);
export function safeEnemyPoint(w,x,y){return onLand(w,x,y,38)&&!inPool(w,x,y)&&!buildingBlocks(w,x,y,26);}
export function spawnEnemy(g,kind,x,y){const s=ENEMIES[kind];if(!s||g.wolves.length>=6||!safeEnemyPoint(g.world,x,y)||(!g.shot&&(dist({x,y},g.player)<240||(s.boss&&phase(g.time).fullDays<1)||(kind==='alpha'&&!phase(g.time).night)))||(s.region&&regionAt(g.world,x,y).id!==s.region))return null;
 const v={kind,x,y,hp:s.hp,maxHp:s.hp,home:{x,y},state:'idle',timer:1,walk:0,face:-1,howl:5,flash:0,kx:0,ky:0,noticed:false};g.wolves.push(v);if(!g.shot&&dist(v,g.player)<650)g.audio.play('growl:'+v.kind);return v;}
export function spawnWolf(g,x,y){return spawnEnemy(g,'wolf',x,y);}
function move(g,v,dx,dy,speed,dt){const len=Math.hypot(dx,dy)||1,s=ENEMIES[v.kind],nx=v.x+dx/len*speed*dt,ny=v.y+dy/len*speed*dt;
 const valid=(x,y)=>safeEnemyPoint(g.world,x,y)&&(!s.region||regionAt(g.world,x,y).id===s.region)&&(v.kind!=='guardian'||dist({x,y},v.home)<(eventEnemy(g,v).ancient?330:250));
 if(valid(nx,v.y))v.x=nx;if(valid(v.x,ny))v.y=ny;if(dx)v.face=Math.sign(dx);}
export function strikeEnemy(g,v,damage){if(v.hp<=0)return;const s=ENEMIES[v.kind],p=g.player,d=dist(v,p)||1;v.hp=Math.max(0,v.hp-damage);v.flash=.18;v.kx=(v.x-p.x)/d*240;v.ky=(v.y-p.y)/d*240;v.alert=4;g.float(v.x,v.y-65,String(damage),'#fff2bc');g.burst(v.x,v.y-22,9,'#ffe2a0');g.audio.play('hit');if(p.axe)g.shake=Math.max(g.shake,4);
 if(v.hp===0){v.state='dead';v.timer=.85;g.audio.play('death:'+v.kind);g.burst(v.x,v.y-8,12,v.kind==='guardian'?'#a9b9a0':'#b0a779');for(const [key,n]of Object.entries(s.loot)){p.inv[key]+=n;p.gathered+=n;g.float(v.x,v.y-85-Object.keys(s.loot).indexOf(key)*22,'+'+n+' '+(key==='relics'?'relic shards':key),s.color);}g.audio.play('pickup');eventLoot(g,v);progressionHook(g,'kill',v.kind);}}
function populate(g){const w=g.world,p=g.player,ph=phase(g.time);if(g.wolves.length>=6)return;
 const kinds=isEvent(g,'bloodMoon')?['wolf','wolf','alpha','guardian','bear']:ph.night?['bear',...(ph.fullDays>=1?['guardian','alpha']:[]),'wolf','wolf']:['boar','boar','bear',...(ph.fullDays>=1?['guardian']:[])];
 // Prefer missing regional species; failed samples leave the cap free for wolves.
 for(const kind of [...new Set(kinds)]){if(kind!=='wolf'&&g.wolves.some(v=>v.kind===kind&&v.hp>0))continue;for(let i=0;i<30;i++){const a=w.rng()*Math.PI*2,r=340+w.rng()*270;let x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;
 if(kind==='guardian'){const sites=w.nodes.filter(n=>n.type==='relic'&&dist(n,p)>300&&dist(n,p)<780);if(!sites.length)break;const site=sites[Math.floor(w.rng()*sites.length)];x=site.x+Math.cos(a)*65;y=site.y+Math.sin(a)*65;}
 if(spawnEnemy(g,kind,x,y))return;}}
}
export function updateCreatures(g,dt){const p=g.player,w=g.world,ph=phase(g.time);g.spawnTimer-=dt;if(g.spawnTimer<=0){populate(g);g.spawnTimer=isEvent(g,'bloodMoon')?4:ph.night?8:5;}
 let hunters=g.wolves.filter(v=>v.hp>0&&hunting(v)).length;
 for(const v of g.wolves){const base=ENEMIES[v.kind],fx=eventEnemy(g,v),s={...base,speed:base.speed*fx.speed,damage:Math.round(base.damage*fx.damage),detect:base.detect*fx.detect};v.timer-=dt;v.flash=Math.max(0,v.flash-dt);v.alert=Math.max(0,(v.alert||0)-dt);v.walk+=dt*(hunting(v)?8:3);v.howl-=dt;
 if(v.state==='dead')continue;
 move(g,v,v.kx,v.ky,Math.hypot(v.kx,v.ky),dt);v.kx*=Math.exp(-dt*12);v.ky*=Math.exp(-dt*12);
 const d=dist(v,p);if(s.boss&&!v.noticed&&d<470){v.noticed=true;g.announce(s.name.toUpperCase(),v.kind==='alpha'?'The pale mane calls the pack.':'The stones remember. Watch the ground.');g.audio.play('roar');g.bossIntro={kind:v.kind,start:g.anim};g.shake=Math.max(g.shake,4);}
 let fear=null;if(v.kind==='wolf'||v.kind==='alpha')for(const light of [{...w.camp,on:w.camp.lit,r:215},{...p,on:p.torchOn,r:155},...w.structures.filter(s=>s.kind==='fieldCampfire').map(s=>({...s,on:s.lit,r:215}))])if(light.on&&dist(v,light)<light.r*fx.fear){fear=light;break;}
 const leaveDay=(v.kind==='wolf'||v.kind==='alpha')&&!ph.night&&!fx.hunt;
 v.driven=Math.max(0,(v.driven||0)-dt);const fleeing=v.driven>0||fear||((v.hp<s.hp*.23)&&v.kind!=='bear'&&v.kind!=='guardian')||leaveDay;
 if(fleeing){if(hunting(v))hunters--;v.state='flee';move(g,v,v.x-(fear||p).x,v.y-(fear||p).y,95,dt);continue;}
 if(v.state==='flee'){v.state='idle';v.timer=0;}
 if(v.kind==='alpha'&&v.howl<=0&&d<450){g.audio.play('howl');g.float(v.x,v.y-90,'PACK HOWL','#e8ddbc');v.howl=12;for(const wolf of g.wolves)if(wolf.kind==='wolf'&&wolf.hp>0&&dist(v,wolf)<520)wolf.alert=8;}
 if(v.state==='windup'){if(v.timer<=0){if(v.kind==='boar'){v.state='charge';v.timer=.7;v.connected=false;}else{if(dist(v.kind==='guardian'?v.aim:v,p)<(v.kind==='guardian'?105:s.reach+14)){hurt(g,s.damage,v.kind);if(s.damage>=30)g.shake=6;}if(v.kind==='guardian'){g.burst(v.aim.x,v.aim.y,22,s.color);g.shake=Math.max(g.shake,5);g.audio.play('slam');}v.state='retreat';v.timer=s.recover;}}continue;}
 if(v.state==='charge'){move(g,v,v.aim.x,v.aim.y,285,dt);if(!v.connected&&dist(v,p)<45){hurt(g,s.damage,v.kind);v.connected=true;}if(v.timer<=0){v.state='retreat';v.timer=s.recover;}continue;}
 if(v.state==='retreat'){move(g,v,v.x-p.x,v.y-p.y,s.speed*.65,dt);if(v.timer<=0){v.state='chase';}continue;}
 if(v.state==='chase'){if(!fx.hunt&&(d>550||dist(v,v.home)>(v.kind==='guardian'?(fx.ancient?320:240):650))){v.state='idle';hunters--;v.timer=0;continue;}if(d<s.reach){v.state='windup';v.timer=s.wind;v.aim=v.kind==='boar'?{x:p.x-v.x,y:p.y-v.y}:{x:p.x,y:p.y};g.audio.play('growl:'+v.kind);}else move(g,v,p.x-v.x,p.y-v.y,s.speed,dt);continue;}
 if((d<s.detect||v.alert>0||fx.hunt)&&hunters<3){v.state='chase';hunters++;g.audio.play('growl:'+v.kind);continue;}
 if(v.timer<=0){const a=w.rng()*Math.PI*2,r=40+w.rng()*90;v.goal={x:v.home.x+Math.cos(a)*r,y:v.home.y+Math.sin(a)*r};v.timer=3+w.rng()*4;v.state=v.state==='graze'?'patrol':'graze';}
 if(v.goal&&v.state==='patrol'&&dist(v,v.goal)>12)move(g,v,v.goal.x-v.x,v.goal.y-v.y,s.speed*.35,dt);
 }
 g.wolves=g.wolves.filter(v=>v.state==='dead'?v.timer>0:dist(v,p)<1100);
}
