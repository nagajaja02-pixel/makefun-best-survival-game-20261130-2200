import {WORLD,rng,dist} from './config.js';
export function createWorld(seed){
 const r=rng(seed),camp={x:1400,y:1460,lit:true,wet:0},lake={x:1810,y:1050,rx:235,ry:155},shrine={x:905,y:930};
 const coastPhase=r()*Math.PI*2;
 const world={seed,coastPhase,camp,lake,shrine,nodes:[],grass:[],coast:[],clouds:[],shelter:false,pyre:false,pyreLit:false,rain:false,weatherTime:55,rng:r};
 for(let i=0;i<96;i++){let a=i/96*Math.PI*2,rad=1+.035*Math.sin(a*7+coastPhase)+.025*Math.cos(a*11-coastPhase);world.coast.push({x:1400+Math.cos(a)*1260*rad,y:1400+Math.sin(a)*1180*rad});}
 const add=(type,x,y)=>world.nodes.push({type,x,y,size:.8+r()*.45,stock:type==='tree'?6:type==='rock'?5:4,max:type==='tree'?6:type==='rock'?5:4,regrow:0,variant:r()});
 for(let i=0;i<410;i++){const x=220+r()*2360,y=250+r()*2300; if(!onLand(world,x,y,80)||Math.hypot(x-camp.x,y-camp.y)<200||Math.hypot(x-shrine.x,y-shrine.y)<100)continue; const type=r()<.61?'tree':r()<.55?'rock':'bush';if(world.nodes.every(n=>Math.hypot(n.x-x,n.y-y)>48))add(type,x,y);}
 [['tree',1240,1380],['tree',1160,1510],['tree',1550,1310],['tree',1600,1540],['rock',1515,1565],['rock',1285,1640],['bush',1310,1515],['bush',1590,1645],['tree',1080,1310],['tree',1730,1490],['tree',1690,1750],['tree',1190,1760]].forEach(v=>add(...v));
 for(let i=0;i<3800;i++){let x=r()*WORLD,y=r()*WORLD;if(onLand(world,x,y))world.grass.push({x,y,v:r(),s:r()});}
 for(let i=0;i<9;i++)world.clouds.push({x:r()*WORLD,y:r()*WORLD,s:90+r()*180});
 return world;
}
export function onLand(w,x,y,margin=0){const nx=(x-1400)/1260,ny=(y-1400)/1180,a=Math.atan2(ny,nx);const edge=1+.035*Math.sin(a*7+w.coastPhase)+.025*Math.cos(a*11-w.coastPhase);return Math.hypot(nx,ny)<edge-(margin+12)/1180&&!inLake(w,x,y,margin?12:0);}
export function inLake(w,x,y,m=0){return Math.hypot((x-w.lake.x)/(w.lake.rx+m),(y-w.lake.y)/(w.lake.ry+m))<1;}
export function solid(w,x,y){return !onLand(w,x,y,24)||w.nodes.some(n=>n.stock>0&&n.type!=='bush'&&Math.hypot(n.x-x,n.y-y)<(n.type==='tree'?19:24));}
export function nearest(w,p){let best=null,d=87;for(const n of w.nodes){const nd=dist(n,p);if(n.stock>0&&nd<d){best=n;d=nd;}}return best;}
export function updateWorld(g,dt){const w=g.world;w.weatherTime-=dt;if(w.weatherTime<=0){w.rain=!w.rain;w.weatherTime=w.rain?22+w.rng()*17:55+w.rng()*65;if(w.rain)g.announce('RAIN ON THE WIND','A roof keeps your fire alive');}if(w.rain&&w.camp.lit&&!w.shelter){w.camp.wet+=dt;if(w.camp.wet>18){w.camp.lit=false;g.toast('The rain doused your fire. E nearby to relight.');}}else w.camp.wet=Math.max(0,w.camp.wet-dt*2);for(const n of w.nodes)if(n.stock<=0){n.regrow+=dt;if(n.regrow>(n.type==='bush'?70:180)){n.stock=n.max;n.regrow=0;}}for(const c of w.clouds){c.x+=dt*8;if(c.x>WORLD+300)c.x=-300;}}
