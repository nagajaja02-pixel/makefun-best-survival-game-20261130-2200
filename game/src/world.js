import {checkProgression} from './progression.js';
import {isEvent} from './events.js';
import {buildingBlocks} from './building.js';
import {startEffect} from './survival.js';
import {FACILITIES,facilityPoint} from './facilities.js';
import {WORLD,rng,dist} from './config.js';
export const RESOURCES={
 tree:{key:'wood',label:'CHOP TREE',duration:1.35,stock:6,regrow:180,solid:true},
 rock:{key:'stone',label:'MINE STONE',duration:1.15,stock:5,regrow:180,solid:true},
 bush:{key:'berries',label:'PICK BERRIES',duration:.65,stock:4,regrow:70},
 herb:{key:'herbs',label:'GATHER HERBS',duration:.7,stock:4,regrow:80},
 medicine:{key:'medicine',label:'PICK MEDICINAL PLANT',duration:1,stock:2,regrow:150},
 iron:{key:'iron',label:'MINE IRON ORE',duration:1.5,stock:4,regrow:180,solid:true},
 relic:{key:'relics',label:'UNEARTH RELIC SHARDS',duration:1.3,stock:3,regrow:180}
};
export function regionAt(w,x,y){return w.regions[(y<w.divideY?0:2)+(x<w.divideX?0:1)];}
export function inPool(w,x,y){return w.pools.some(p=>Math.hypot((x-p.x)/p.rx,(y-p.y)/p.ry)<1);}
export function createWorld(seed){
 const r=rng(seed),camp={x:1400,y:1460,lit:true,wet:0},lake={x:1810,y:1050,rx:235,ry:155},shrine={x:905,y:930};
 const coastPhase=r()*Math.PI*2;
 const world={seed,coastPhase,camp,lake,shrine,facilities:[],structures:[],stash:{},nodes:[],grass:[],coast:[],clouds:[],shelter:false,pyre:false,pyreLit:false,rain:false,weatherTime:55,rng:r};
 for(let i=0;i<96;i++){let a=i/96*Math.PI*2,rad=1+.035*Math.sin(a*7+coastPhase)+.025*Math.cos(a*11-coastPhase);world.coast.push({x:1400+Math.cos(a)*1260*rad,y:1400+Math.sin(a)*1180*rad});}
 // Four contiguous inland quadrants; the lake never reaches a dividing corridor.
 world.divideX=1530+r()*90;world.divideY=1200+r()*65;
 world.regions=[
 {id:'ruins',name:'Ancient Ruins',color:'#8b8875',reward:{relics:1,stone:2}},
 {id:'highlands',name:'Highlands',color:'#7e8b89',reward:{iron:1,stone:2}},
 {id:'forest',name:'Forest',color:'#65824e',reward:{wood:2,berries:1}},
 {id:'swamp',name:'Swamp',color:'#586b59',reward:{herbs:2,medicine:1}}
 ];
 world.landmarks=[{...shrine,type:'shrine',name:'Ruined Shrine',discovered:false}];world.pools=[];
 const names={campsite:'Abandoned Campsite',shrine:'Ancient Shrine',tower:'Broken Watchtower',cave:'Hidden Cave',cabin:'Hunter Cabin',cache:'Supply Cache'};
 const clear=(x,y,m=150)=>onLand(world,x,y,m)&&!inLake(world,x,y,160)&&dist({x,y},camp)>310&&dist({x,y},{x:1655,y:1400})>180&&world.landmarks.every(p=>dist(p,{x,y})>290);
 // Bounded rejection sampling plus a seeded grid fallback guarantees all six kinds.
 for(const type of [...Object.keys(names),...Object.keys(names)]){
  let point=null;
  for(let i=0;i<600&&!point;i++){const x=340+r()*2120,y=340+r()*2120;if(clear(x,y))point={x,y};}
  if(!point)for(let y=400;y<2450&&!point;y+=100)for(let x=400;x<2450&&!point;x+=100)if(clear(x,y))point={x,y};
  if(point)world.landmarks.push({...point,type,name:names[type],discovered:false});
 }
 for(let i=0;i<180&&world.pools.length<12;i++){
  const x=world.divideX+140+r()*750,y=world.divideY+170+r()*850,rx=45+r()*40,ry=25+r()*25;
  if(clear(x,y,130)&&world.pools.every(p=>dist(p,{x,y})>170))world.pools.push({x,y,rx,ry});
 }
 const add=(type,x,y)=>world.nodes.push({type,x,y,size:.8+r()*.45,stock:RESOURCES[type].stock,max:RESOURCES[type].stock,regrow:0,variant:r()});
 for(let i=0;i<650;i++){
  const x=220+r()*2360,y=250+r()*2300;
  if(!onLand(world,x,y,85)||dist({x,y},camp)<220||dist({x,y},{x:1655,y:1400})<95||world.landmarks.some(p=>dist(p,{x,y})<125)||inPool(world,x,y))continue;
  const id=regionAt(world,x,y).id,v=r();
  const type=id==='forest'?(v<.69?'tree':v<.87?'bush':'rock'):id==='swamp'?(v<.42?'herb':v<.58?'medicine':v<.78?'tree':'bush'):id==='highlands'?(v<.44?'iron':v<.85?'rock':'tree'):(v<.58?'relic':v<.88?'rock':'tree');
  if(world.nodes.every(n=>dist(n,{x,y})>78))add(type,x,y);
 }
 const campNodes=new Set();
 [['tree',1240,1380],['tree',1160,1510],['tree',1550,1310],['tree',1600,1540],['rock',1515,1565],['rock',1285,1640],['bush',1310,1515],['bush',1590,1645],['tree',1080,1310],['tree',1730,1490],['tree',1690,1750],['tree',1190,1760]].forEach(v=>{add(...v);campNodes.add(world.nodes[world.nodes.length-1]);});
 for(let i=0;i<3800;i++){let x=r()*WORLD,y=r()*WORLD;if(onLand(world,x,y))world.grass.push({x,y,v:r(),s:r(),region:regionAt(world,x,y).id});}
 for(let i=0;i<9;i++)world.clouds.push({x:r()*WORLD,y:r()*WORLD,s:90+r()*180});
 // Reserve facility approaches in the procedural scatter; keep all twelve camp resources.
 world.nodes=world.nodes.filter(n=>campNodes.has(n)||Object.keys(FACILITIES).every(k=>dist(n,facilityPoint(world,k))>82));
 return world;
}
export function onLand(w,x,y,margin=0){const nx=(x-1400)/1260,ny=(y-1400)/1180,a=Math.atan2(ny,nx);const edge=1+.035*Math.sin(a*7+w.coastPhase)+.025*Math.cos(a*11-w.coastPhase);return Math.hypot(nx,ny)<edge-(margin+12)/1180&&!inLake(w,x,y,margin?12:0);}
export function inLake(w,x,y,m=0){return Math.hypot((x-w.lake.x)/(w.lake.rx+m),(y-w.lake.y)/(w.lake.ry+m))<1;}
export function solid(w,x,y){return buildingBlocks(w,x,y)||!onLand(w,x,y,24)||w.nodes.some(n=>n.stock>0&&RESOURCES[n.type].solid&&Math.hypot(n.x-x,n.y-y)<(n.type==='tree'?19:24));}
export function nearest(w,p){let best=null,d=87;for(const n of w.nodes){const nd=dist(n,p);if(n.stock>0&&nd<d){best=n;d=nd;}}return best;}
export function updateWorld(g,dt){const w=g.world;
 // Cosmetic randomness stays separate from the seeded world and event rolls.
 w.moteClock=(w.moteClock||0)-dt;if(w.moteClock<=0){w.moteClock=.22;const x=g.camera.x+(Math.random()-.5)*g.width/g.zoom,y=g.camera.y+(Math.random()-.5)*g.height/g.zoom,r=regionAt(w,x,y).id;if(onLand(w,x,y)){if(isEvent(g,'bloodMoon'))g.mote(x,y,'ash');else if(g.time%135>=90&&r!=='highlands')g.mote(x,y,'firefly');else if(r==='forest')g.mote(x,y,'leaf');}}
 if(!isEvent(g,'heavyStorm'))w.weatherTime-=dt;if(w.weatherTime<=0&&!isEvent(g,'heavyStorm')){w.rain=!w.rain;w.weatherTime=w.rain?22+w.rng()*17:55+w.rng()*65;if(w.rain)g.announce('RAIN ON THE WIND','A roof keeps your fire alive');}if(w.rain&&w.camp.lit&&!w.shelter){w.camp.wet+=dt*(isEvent(g,'heavyStorm')?3:1);if(w.camp.wet>18){w.camp.lit=false;g.toast('The rain doused your fire. E nearby to relight.');}}else w.camp.wet=Math.max(0,w.camp.wet-dt*2);for(const n of w.nodes)if(n.stock<=0){n.regrow+=dt;if(n.regrow>RESOURCES[n.type].regrow){n.stock=n.max;n.regrow=0;}}for(const c of w.clouds){c.x+=dt*8;if(c.x>WORLD+300)c.x=-300;}}

// Exposure begins after movement; poison persists on dry ground.
export function updateExploration(g,dt){
 const w=g.world,p=g.player;
 w.currentRegion=regionAt(w,p.x,p.y);w.discoveredRegions??=new Set();w.discoveryQueue??=[];
 const discover=(name,reward)=>{for(const [key,n]of Object.entries(reward)){p.inv[key]=(p.inv[key]||0)+n;p.gathered+=n;g.float(p.x,p.y-65,'+'+n+' '+key,'#ecd29a');}w.discoveryQueue.push({name,reward});};
 if(!w.discoveredRegions.has(w.currentRegion.id)){w.discoveredRegions.add(w.currentRegion.id);discover(w.currentRegion.name,w.currentRegion.reward);}
 for(const l of w.landmarks)if(!l.discovered&&dist(l,p)<135){l.discovered=true;discover(l.name,l.type==='shrine'?{relics:1}:l.type==='cave'?{iron:2}:l.type==='cache'?{wood:2,berries:2}:{wood:2,stone:1});}
 w.discoveryTime=w.discovery?Math.max(0,(w.discoveryTime||0)-dt):0;
 if(!w.discoveryTime&&w.discoveryQueue.length){const d=w.discoveryQueue.shift();w.discovery={name:d.name,detail:Object.entries(d.reward).map(([k,n])=>'+'+n+' '+k).join(' · ')};w.discoveryTime=4;}
 checkProgression(g);
 const toxic=inPool(w,p.x,p.y);w.poolExposure=toxic?(w.poolExposure||0)+dt:0;w.poolWarning=toxic;
 if(w.poolExposure>2)startEffect(g,'poison',20,'Stagnant swamp water caused poison. Leave the pool; V or tap Antidote to cure. Craft it at camp.');
}
