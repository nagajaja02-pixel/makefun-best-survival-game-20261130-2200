import {CYCLE,DAY} from './config.js';
import {regionAt} from './world.js';
import {spawnEnemy,spawnWolf} from './creatures.js';
// Staging uses the same world, renderer and inventory as a live run. Input resumes play.
export function stageShot(g,shot){if(!shot)return;g.shot=({start:'title',play:'day',end:'win'})[shot]||shot;g.bannerTime=0;const p=g.player,w=g.world;w.currentRegion=regionAt(w,p.x,p.y);
 if(g.shot==='title'){g.mode='title';g.time=8;g.camera={x:1165,y:1400};p.x=1415;p.y=1510;return;}
 g.mode='play';p.x=1310;p.y=1455;p.inv={...p.inv,wood:19,stone:11,berries:8,food:2};p.gathered=53;p.axe=true;p.hp=92;p.hunger=76;p.stamina=84;w.shelter=true;
 if(g.shot==='day'){g.time=CYCLE+33;p.x=1280;p.y=1425;p.target=w.nodes.find(n=>n.type==='tree'&&n.x===1240);p.progress=.62;g.camera={x:1405,y:1445};spawnWolf(g,1775,1585);g.float(1330,1360,'+1 wood','#f0d596');}
 if(g.shot==='night'){g.time=CYCLE*2+DAY+14;p.x=1480;p.y=1470;p.torch=true;p.torchOn=true;p.warmth=83;p.hunger=61;p.stamina=68;g.camera={x:1450,y:1450};const alpha=spawnEnemy(g,'alpha',1165,1585);if(alpha){alpha.noticed=true;alpha.hp=156;alpha.state='chase';}spawnWolf(g,1735,1500);spawnEnemy(g,'boar',1385,1725);spawnWolf(g,1695,1220);}
 if(g.shot==='win'){g.time=CYCLE*5+20;w.pyre=true;w.pyreLit=true;p.torch=true;p.torchOn=true;p.gathered=184;p.inv.wood=8;p.inv.stone=4;g.camera={x:1300,y:1420};g.mode='win';}
}
