import {checkProgression} from './progression.js';
import {isEvent} from './events.js';
import {dist,resourceName} from './config.js';
import {onLand,inLake,inPool,solid} from './world.js';
import {FACILITIES,facilityPoint} from './facilities.js';
import {strikeEnemy} from './creatures.js';
// Version 1 records contain only JSON values; kinds never overlap fixed facilities.
export const BUILDINGS={
 advancedShelter:{name:'Advanced Shelter',radius:64,cost:{wood:28,stone:10,hide:4},sub:'Rest to heal faster and restore warmth.',hint:'Rest here · +7 health/s · warmth restored'},
 woodenWall:{name:'Wooden Wall',radius:52,cost:{wood:8,stone:2},sub:'A timber barrier blocks you and enemies.',hint:'Solid barrier · blocks you and enemies'},
 spikeTrap:{name:'Spike Trap',radius:30,cost:{wood:6,stone:3},sub:'Deals 35 damage per trigger · six hits.',hint:'Armed spikes'},
 fieldCampfire:{name:'Campfire',radius:48,cost:{wood:6,stone:5},sub:'Light and warmth; shelter keeps rain out.',hint:'Warm fire · shelter protects it from rain'},
 storageCache:{name:'Storage Cache',radius:42,cost:{wood:10,stone:2},sub:'Deposit and withdraw resources anywhere.',hint:'E / ACTION · open resource stash'}
};
export const missingBuild=(g,kind)=>Object.entries(BUILDINGS[kind].cost).filter(([k,n])=>(g.player.inv[k]||0)<n).map(([k,n])=>(n-(g.player.inv[k]||0))+' '+resourceName(k)).join(' + ');
export function buildingBlocks(w,x,y,padding=16){return (w.structures||[]).some(s=>s.kind==='woodenWall'&&Math.abs(s.x-x)<46+padding&&Math.abs(s.y-y)<18+padding);}
export const sheltered=(w,p,radius=115)=>(w.structures||[]).some(s=>s.kind==='advancedShelter'&&dist(s,p)<radius);
export const buildingWarm=(w,p)=>sheltered(w,p)||(w.structures||[]).some(s=>s.kind==='fieldCampfire'&&s.lit&&dist(s,p)<150);
export function nearStructure(g){return g.world.structures.filter(s=>dist(s,g.player)<(s.kind==='advancedShelter'?110:82)).sort((a,b)=>dist(a,g.player)-dist(b,g.player))[0];}
export function structureHint(s){if(s.kind==='spikeTrap')return 'Spike trap · '+s.hits+' / 6 hits remaining';if(s.kind==='fieldCampfire'&&!s.lit)return 'Hold E / ACTION · relight with 2 wood';return BUILDINGS[s.kind].hint;}
export function placementPoint(g){if(!g.mobile&&!g.input.touch)return{x:g.camera.x+(g.input.pointer.x-g.width/2)/g.zoom,y:g.camera.y+(g.input.pointer.y-g.height/2)/g.zoom};const p=g.player,d=g.buildDirection||{x:p.face,y:0},r=BUILDINGS[g.buildKind].radius+48;return{x:p.x+d.x*r,y:p.y+d.y*r};}
export function placementReason(g,kind,p){const w=g.world,r=BUILDINGS[kind].radius,margin=16;
 if(!Number.isFinite(p.x)||!Number.isFinite(p.y))return 'Choose a spot on dry land';
 if(inLake(w,p.x,p.y,r+margin)||w.pools.some(q=>Math.hypot((p.x-q.x)/(q.rx+r+margin),(p.y-q.y)/(q.ry+r+margin))<1))return 'In the water';
 if(!onLand(w,p.x,p.y,r+margin))return 'Off the island edge';
 // Sample the entire footprint as well as the center near irregular shores.
 for(let j=0;j<16;j++){const a=j*Math.PI/8,x=p.x+Math.cos(a)*(r+margin),y=p.y+Math.sin(a)*(r+margin);if(inLake(w,x,y)||inPool(w,x,y))return 'In the water';if(!onLand(w,x,y))return 'Off the island edge';}
 if(dist(p,g.player)<r+28)return 'Too close to you';
 if(g.wolves.some(v=>v.hp>0&&dist(p,v)<r+35))return 'Too close to an enemy';
 if(dist(p,w.camp)<r+55+margin)return 'Too close to the campfire';
 if(dist(p,{x:w.camp.x-120,y:w.camp.y-50})<r+60+margin)return 'Too close to the rain shelter site';
 if(dist(p,g.pyrePos)<r+70+margin)return 'Too close to the Signal Tower site';
 for(const kind of Object.keys(FACILITIES))if(dist(p,facilityPoint(w,kind))<r+55+margin)return 'Too close to the '+FACILITIES[kind].name;
 // Nodes block by their trunk (about 20), not their canopy: the old canopy
 // radii left the Advanced Shelter with a single valid spot on the island.
 if(w.nodes.some(n=>dist(p,n)<r+26+margin))return 'Too close to a resource node';
 if(w.landmarks.some(l=>dist(p,l)<r+60+margin))return 'Too close to a landmark';
 if(w.structures.some(s=>dist(p,s)<r+BUILDINGS[s.kind].radius+((kind==='woodenWall'||s.kind==='woodenWall')?40:16)))return 'Too close to another structure';
 const missing=missingBuild(g,kind);return missing?'Need '+missing:'';
}
export function toggleBuilding(g){g.building=!g.building;g.buildKind=null;g.crafting=false;g.storage=false;g.storageTarget=null;g.player.progress=0;g.input.action=false;}
export function selectBuilding(g,kind){if(!BUILDINGS[kind])return;const missing=missingBuild(g,kind);if(missing)g.toast('Need '+missing);g.buildKind=kind;g.buildDirection={x:g.player.face,y:0};}
export function placeBuilding(g){if(!g.buildKind)return;const kind=g.buildKind,p=placementPoint(g),reason=placementReason(g,kind,p);if(reason){g.toast(reason);return false;}
 for(const [key,n]of Object.entries(BUILDINGS[kind].cost))g.player.inv[key]-=n;
 const s={version:1,kind,x:Math.round(p.x*10)/10,y:Math.round(p.y*10)/10};
 if(kind==='fieldCampfire')Object.assign(s,{lit:true,wet:0,relight:0});if(kind==='spikeTrap')Object.assign(s,{hits:6,cooldown:0});if(kind==='storageCache')s.stash={};
 g.world.structures.push(s);checkProgression(g);g.burst(s.x,s.y-20,16,'#efbd62');g.audio.play('craft');g.toast(BUILDINGS[kind].name+' built.');g.building=false;g.buildKind=null;g.input.action=false;g.input.pointer.down=false;return true;
}
// While placing on touch, only the builder moves. Time, enemies and survival wait.
export function moveBuilder(g,dt){if(!g.buildKind||(!g.mobile&&!g.input.touch))return;const i=g.input,p=g.player;let dx=i.stick.x+((i.keys.has('d')||i.keys.has('arrowright'))?1:0)-((i.keys.has('a')||i.keys.has('arrowleft'))?1:0),dy=i.stick.y+((i.keys.has('s')||i.keys.has('arrowdown'))?1:0)-((i.keys.has('w')||i.keys.has('arrowup'))?1:0),len=Math.hypot(dx,dy);if(len<.08)return;dx/=Math.max(1,len);dy/=Math.max(1,len);g.buildDirection={x:dx/(Math.hypot(dx,dy)||1),y:dy/(Math.hypot(dx,dy)||1)};if(!solid(g.world,p.x+dx*135*dt,p.y))p.x+=dx*135*dt;if(!solid(g.world,p.x,p.y+dy*135*dt))p.y+=dy*135*dt;if(dx)p.face=Math.sign(dx);p.walk+=dt*9;g.camera.x=p.x;g.camera.y=p.y-45;}
export function interactStructure(g,dt,acting,moving){const s=nearStructure(g);for(const fire of g.world.structures)if(fire.kind==='fieldCampfire'&&fire!==s)fire.relight=0;if(!s||!acting)return false;
 if(s.kind==='storageCache'){if(g.eatCooldown<=0){g.storage=true;g.storageTarget=s;g.storagePage=0;g.eatCooldown=.6;}return true;}
 if(s.kind!=='fieldCampfire'||s.lit)return false;
 if(moving){s.relight=0;return true;}if(g.player.inv.wood<2){if(g.eatCooldown<=0){g.toast('Relight fire: 2 wood');g.eatCooldown=1;}s.relight=0;return true;}
 if(g.world.rain&&!sheltered(g.world,s,210)){if(g.eatCooldown<=0){g.toast('Build an Advanced Shelter nearby before relighting in rain.');g.eatCooldown=1;}return true;}
 s.relight+=dt;if(s.relight>=1.2){g.player.inv.wood-=2;s.lit=true;s.wet=0;s.relight=0;g.audio.play('craft');g.toast('The field campfire is burning again.');g.eatCooldown=.6;}return true;
}
export function updateBuildings(g,dt){for(const s of g.world.structures){if(s.kind==='fieldCampfire'){if(!g.input.keys.has('e')&&!g.input.action)s.relight=0;if(s.lit&&g.world.rain&&!sheltered(g.world,s,210)){s.wet+=dt*(isEvent(g,'heavyStorm')?3:1);if(s.wet>18){s.lit=false;g.toast('A field campfire was doused. Hold E nearby to relight.');}}else s.wet=Math.max(0,s.wet-dt*2);}
 if(s.kind==='spikeTrap'&&s.hits>0){s.cooldown=Math.max(0,s.cooldown-dt);const v=g.wolves.find(v=>v.hp>0&&dist(v,s)<38);if(v&&s.cooldown<=0){s.hits--;s.cooldown=1;strikeEnemy(g,v,35);g.burst(s.x,s.y-12,8,'#e2c38b');if(!s.hits)g.toast('Spike trap worn out. Build a replacement.');}}}
 g.world.structures=g.world.structures.filter(s=>s.kind!=='spikeTrap'||s.hits>0);
}
