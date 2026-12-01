// One versioned expedition slot, defensive persistence and restoration.
import {CYCLE,RECIPES,phase} from './config.js';
import {createPlayer} from './player.js';
import {createWorld,onLand,inPool} from './world.js';
import {createEvents,EVENTS} from './events.js';
import {createProgression,CHAPTERS} from './progression.js';
import {GEAR} from './equipment.js';
import {BUILDINGS} from './building.js';
import {FACILITIES} from './facilities.js';
import {EFFECTS} from './survival.js';
export const SAVE_KEY='emberfall-vale.expedition.v1';
const VERSION=1,INTERVAL=30,MAX=1e9;
const clone=v=>JSON.parse(JSON.stringify(v));
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype;
const number=(v,min=0,max=MAX)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const count=v=>number(v)&&Number.isInteger(v);
const bool=v=>typeof v==='boolean';
const point=p=>object(p)&&number(p.x,0,2800)&&number(p.y,0,2800);
const list=(v,test,max=10000)=>Array.isArray(v)&&v.length<=max&&v.every(test);
const unique=v=>new Set(v).size===v.length;
const inventoryKeys=[...Object.keys(createPlayer().inv),...Object.keys(GEAR)];
const bag=v=>object(v)&&Object.entries(v).every(([k,n])=>inventoryKeys.includes(k)&&count(n));
const coord=v=>typeof v==='string'&&v.split(',').length===2&&v.split(',').every(n=>n.trim()!==''&&number(Number(n),0,2800));
const timers=['coldExposure','drinking','progress','attack','invuln','walk','gathered'];
function validate(d){
 if(!object(d)||d.version!==VERSION)throw Error('Unsupported save version.');
 if(typeof d.seed!=='string'||!d.seed.length||d.seed.length>1024||!number(d.time)||d.day!==phase(d.time).day||!number(d.savedAt,1,8640000000000000))throw Error('Invalid expedition clock or seed.');
 const p=d.player,w=d.world,s=d.progression,e=d.events;
 if(!point(p)||!['hp','hunger','thirst','stamina','warmth'].every(k=>number(p[k],k==='hp'?Number.MIN_VALUE:0,100))||!timers.every(k=>number(p[k]))||!count(p.gathered)||!Number.isInteger(p.slot)||!number(p.slot,0,4)||![-1,1].includes(p.face)||!['axe','torch','torchOn'].every(k=>bool(p[k]))||p.torchOn&&!p.torch||!bag(p.inv)||!Object.keys(createPlayer().inv).every(k=>Object.hasOwn(p.inv,k)))throw Error('Invalid player state.');
 if(!object(p.statuses)||!Object.entries(p.statuses).every(([id,t])=>Object.hasOwn(EFFECTS,id)&&number(t,0,60))||!object(p.gear)||!object(p.equipment)||!Object.entries(p.gear).every(([id,item])=>Object.hasOwn(GEAR,id)&&object(item)&&number(item.durability,Number.MIN_VALUE,GEAR[id].durability)&&p.inv[id]===1)||!Object.keys(GEAR).every(id=>!p.inv[id]||p.gear[id])||!['weapon','armor'].every(slot=>p.equipment[slot]===null||Object.hasOwn(GEAR,p.equipment[slot])&&GEAR[p.equipment[slot]].slot===slot&&p.gear[p.equipment[slot]]))throw Error('Invalid equipment or status effects.');
 if(p.foodChoice!==undefined&&!['food','heartyMeal','berryStew'].includes(p.foodChoice))throw Error('Invalid food selection.');
 if(!object(w)||!object(w.camp)||!bool(w.camp.lit)||!number(w.camp.wet)||!['shelter','pyre','pyreLit','rain'].every(k=>bool(w[k]))||w.pyreLit&&!w.pyre||!number(w.weatherTime)||!number(w.poolExposure)||!bag(w.stash)||!list(w.regions,id=>['ruins','highlands','forest','swamp'].includes(id),4)||!unique(w.regions)||!list(w.landmarks,coord)||!unique(w.landmarks))throw Error('Invalid world state.');
 if(!list(w.structures,b=>point(b)&&b.version===1&&Object.hasOwn(BUILDINGS,b.kind)&&(b.kind!=='storageCache'||bag(b.stash))&&(b.kind!=='fieldCampfire'||bool(b.lit)&&number(b.wet)&&number(b.relight))&&(b.kind!=='spikeTrap'||Number.isInteger(b.hits)&&number(b.hits,0,6)&&number(b.cooldown,0,1))))throw Error('Invalid structures.');
 if(!list(w.facilities,f=>point(f)&&Object.hasOwn(FACILITIES,f.kind),5)||!unique(w.facilities.map(f=>f.kind)))throw Error('Invalid facilities.');
 const base=createProgression();
 if(!object(s)||!Number.isInteger(s.chapter)||!number(s.chapter,1,3)||!['completed','rewarded'].every(k=>list(s[k],bool,3)&&s[k].length===3)||!list(s.done,(v)=>object(v),3)||s.done.length!==3||!s.done.every((v,i)=>Object.entries(v).every(([id,b])=>CHAPTERS[i].goals.some(([goal])=>goal===id)&&bool(b)))||!object(s.gathered)||!['wood','stone'].every(k=>count(s.gathered[k]))||!object(s.bosses)||!['alpha','guardian'].every(k=>count(s.bosses[k]))||!list(s.crafted,id=>RECIPES.some(r=>r.id===id))||!unique(s.crafted)||!list(s.relicNodes,coord)||!unique(s.relicNodes)||!list(s.biomes,id=>w.regions.includes(id),4)||!unique(s.biomes)||!list(s.landmarks,coord)||!unique(s.landmarks)||!['fireTime','prepareTime','charge','surge'].every(k=>number(s[k],0,k==='charge'?55:k==='surge'?3:MAX))||!bool(s.prepared)||!object(s.cinematic)||!['playing','finished'].every(k=>bool(s.cinematic[k]))||!number(s.cinematic.time,0,14.1)||!Object.keys(base).every(k=>Object.hasOwn(s,k)))throw Error('Invalid chapter progress.');
 if(s.completed.some((v,i)=>v&&CHAPTERS[i].goals.some(([id])=>!s.done[i][id]))||s.rewarded.some((v,i)=>v&&!s.completed[i])||s.completed.slice(0,s.chapter-1).some(v=>!v)||s.completed.slice(s.chapter).some(Boolean)||s.charge>0&&!w.pyreLit||w.pyreLit&&(!s.prepared||s.chapter!==3)||s.cinematic.playing&&(s.charge!==55||s.cinematic.finished)||s.cinematic.finished&&s.charge!==55)throw Error('Impossible chapter progress.');
 if(!object(e)||!number(e.nextIn)||!number(e.elapsed)||!bool(e.ruinsFound)||!(e.pending===null||e.pending==='bloodMoon')||e.active!==null&&(!object(e.active)||!Object.hasOwn(EVENTS,e.active.id)||!number(e.active.remaining,0,EVENTS[e.active.id].duration)||!number(e.active.age)||!number(e.active.spawnClock,-MAX,MAX)||!number(e.active.flash,0,1)||!number(e.active.lightning,-1,MAX)||e.active.crate!==undefined&&(!point(e.active.crate)||!number(e.active.crate.progress,0,1.25))))throw Error('Invalid world event.');
 return d;
}
function capture(g){const p=g.player,w=g.world,a=g.events.active;
 const player=Object.fromEntries(['x','y','hp','hunger','thirst','stamina','warmth','statuses','inv','gear','equipment','axe','torch','torchOn','slot','face',...timers].map(k=>[k,p[k]]));if(p.foodChoice)player.foodChoice=p.foodChoice;
 return clone({version:VERSION,savedAt:Date.now(),seed:g.seed,time:g.time,day:phase(g.time).day,player,world:{camp:{lit:w.camp.lit,wet:w.camp.wet},shelter:w.shelter,pyre:w.pyre,pyreLit:w.pyreLit,structures:w.structures,facilities:w.facilities,stash:w.stash,regions:[...(w.discoveredRegions||[])],landmarks:w.landmarks.filter(l=>l.discovered).map(l=>l.x+','+l.y),rain:w.rain,weatherTime:Math.max(0,w.weatherTime),poolExposure:w.poolExposure||0},progression:g.progression,events:{nextIn:g.events.nextIn,elapsed:g.events.elapsed,pending:g.events.pending,ruinsFound:g.events.ruinsFound,active:a?{id:a.id,remaining:a.remaining,age:a.age,spawnClock:a.spawnClock,flash:a.flash,lightning:a.lightning||0,...(a.crate?{crate:a.crate}:{})}:null}});
}
const mark=g=>JSON.stringify([g.progression.completed,g.world.pyreLit]);
export function createSaves(){
 let storage=null,memory=null,metadata=null,blocked=false,pending=null,queued=false,generation=0;
 let message='';
 const fallback=()=>{storage=null;message='Session save only — reloading this page loses it.';};
 try{const s=globalThis.localStorage;if(!s)throw Error();const key=SAVE_KEY+'.probe.'+Date.now();s.setItem(key,'probe');if(s.getItem(key)!=='probe')throw Error();s.removeItem(key);if(s.getItem(key)!==null)throw Error();storage=s;}catch{fallback();}
 function inspect(){metadata=null;blocked=false;if(memory===null)return;try{if(typeof memory!=='string'||memory.length>2000000)throw Error();metadata=validate(JSON.parse(memory));}catch{blocked=true;message='Save unreadable or incompatible. Continue starts fresh; saved data is kept.';}}
 try{if(storage)memory=storage.getItem(SAVE_KEY);}catch{fallback();}inspect();
 function info(){return{exists:memory!==null,storage:storage?'browser':'memory',persistent:!!storage,chapter:metadata?.progression.chapter??null,gameTime:metadata?.time??null,savedAt:metadata?.savedAt??null,valid:memory!==null&&!blocked,message,notice:storage?'Saved in this browser.':'Session save only — reloading this page loses it.'};}
 function save(g,manual=false){
  if(g.mode!=='play'||g.player.hp<=0||g.shot||g.saveStaged||g.progression.cinematic.playing||!manual&&(g.paused||g.building||g.crafting||g.storage||g.journal))return false;
  if(blocked){if(manual)message='Save kept untouched. Confirm a new expedition to replace the unreadable save.';return false;}
  let data;try{data=validate(capture(g));}catch{message='Could not save this expedition. Previous save kept.';return false;}
  memory=JSON.stringify(data);metadata=data;pending={raw:memory,generation};message=storage?'Expedition saved.':'Expedition saved for this session only. Reloading this page loses it.';g.saveElapsed=0;g.saveMark=mark(g);
  // Serialize a small snapshot now; defer browser I/O out of the animation frame.
  if(!queued){queued=true;setTimeout(()=>{queued=false;const job=pending;pending=null;if(!job||job.generation!==generation||!storage)return;try{storage.setItem(SAVE_KEY,job.raw);if(storage.getItem(SAVE_KEY)!==job.raw)throw Error();}catch{fallback();message='Browser save refused. Session copy kept; reloading this page loses it.';}},0);}return true;
 }
 function restore(g){
  inspect();if(!metadata){message=memory===null?'No saved expedition. Starting fresh.':'Save unreadable or incompatible. Starting fresh; saved data is kept.';return false;}
  const d=clone(metadata);let w;try{w=createWorld(d.seed);const landmarks=new Set(w.landmarks.map(l=>l.x+','+l.y)),relics=new Set(w.nodes.filter(n=>n.type==='relic').map(n=>n.x+','+n.y));if(!onLand(w,d.player.x,d.player.y,24)||d.world.landmarks.some(id=>!landmarks.has(id))||d.progression.landmarks.some(id=>!landmarks.has(id))||d.progression.relicNodes.some(id=>!relics.has(id))||d.world.structures.some(p=>!onLand(w,p.x,p.y))||d.world.facilities.some(f=>!onLand(w,f.x,f.y)))throw Error();}catch{blocked=true;metadata=null;message='Impossible save. Starting fresh; saved data is kept.';return false;}
  g.seed=d.seed;g.time=d.time;g.world=w;g.player={...createPlayer(),...d.player};g.progression=d.progression;
  const saved=d.world;for(const k of ['shelter','pyre','pyreLit','structures','facilities','stash','rain','weatherTime','poolExposure'])w[k]=saved[k];Object.assign(w.camp,saved.camp);w.discoveredRegions=new Set(saved.regions);for(const l of w.landmarks)l.discovered=saved.landmarks.includes(l.x+','+l.y);
  g.events={...createEvents(d.seed),...d.events};const a=g.events.active;
  if(a){const eligible=a.remaining>0&&phase(g.time).fullDays>=1&&(a.id!=='bloodMoon'||phase(g.time).night)&&(a.id!=='ancientAwakening'||g.events.ruinsFound&&(w.discoveredRegions.has('ruins')||w.pyreLit))&&(a.id!=='lostSupply'||a.crate&&onLand(w,a.crate.x,a.crate.y)&&!inPool(w,a.crate.x,a.crate.y));if(!eligible)g.events.active=null;else{a.hunters=[];a.raised=false;}}
  if(a?.id==='heavyStorm'&&!g.events.active){w.rain=false;w.weatherTime=55;}
  g.mode='play';g.shot=null;g.saveStaged=false;g.paused=g.crafting=g.storage=g.building=g.journal=false;g.buildKind=g.storageTarget=null;g.wolves=[];g.projectiles=[];g.particles=[];g.camera={x:g.player.x,y:g.player.y-45};g.bannerTime=0;g.saveElapsed=0;g.saveMark=mark(g);g.input.keys.clear();g.input.pressed.clear();g.input.pointer.down=false;g.input.action=false;message='Saved expedition continued.';return true;
 }
 function clear(confirmed=false){if(!confirmed){message='Confirm a new expedition to erase this save.';return false;}generation++;pending=null;try{if(storage){storage.removeItem(SAVE_KEY);if(storage.getItem(SAVE_KEY)!==null)throw Error();}}catch{message='Browser refused to erase the save. Expedition kept.';return false;}memory=metadata=null;blocked=false;message='New expedition.';return true;}
 function tick(g,dt){if(g.mode!=='play'||g.paused||g.building||g.crafting||g.storage||g.journal||g.shot||g.saveStaged||g.progression.cinematic.playing||g.player.hp<=0)return;g.saveElapsed=(g.saveElapsed||0)+dt;const current=mark(g);if(g.saveElapsed>=INTERVAL||g.saveMark!==current)save(g);}
 return{info,save,restore,clear,tick,mark};
}
