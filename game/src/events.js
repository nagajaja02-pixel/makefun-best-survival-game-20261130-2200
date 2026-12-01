import {worldEffect} from './render.js';
import {CYCLE,DAY,NIGHT,phase,dist,rng} from './config.js';
import {solid,inPool,regionAt,updateExploration} from './world.js';
import {spawnEnemy,safeEnemyPoint} from './creatures.js';
// One clock, one active event; this RNG never changes the island's seeded rolls.
export const EVENTS={
 bloodMoon:{name:'Blood Moon',duration:NIGHT,color:'#e68b81',sound:'bloodMoon',hint:'Fire still wards wolves. Slain enemies carry extra loot.'},
 heavyStorm:{name:'Heavy Storm',duration:38,color:'#adcede',sound:'thunder',hint:'Shelter your fires. A torch or warm meal keeps the cold away.'},
 lostSupply:{name:'Lost Supply',duration:90,color:'#f2d78d',sound:'supply',hint:'Follow the golden minimap marker. Hold E / ACTION to open.'},
 predatorHunt:{name:'Predator Hunt',duration:38,color:'#e8bd8e',sound:'howl',hint:'Hunters track you. Fire, traps and weapons can drive them off.'},
 ancientAwakening:{name:'Ancient Awakening',duration:55,color:'#b2ead0',sound:'awakening',hint:'The ruins stir. Guardians yield extra relic shards.'}
};
const eventId=s=>Object.keys(EVENTS).find(id=>[id,EVENTS[id].name].some(n=>n.toLowerCase().replace(/[^a-z]/g,'')===String(s||'').toLowerCase().replace(/[^a-z]/g,'')));
export function createEvents(seed,forced){return{active:null,nextIn:18,elapsed:0,pending:null,forced:eventId(forced),ruinsFound:false,random:rng(seed+'-events')};}
export const isEvent=(g,id)=>g.events?.active?.id===id;
export function eventSnapshot(g){const e=g.events,a=e.active;return{active:a?{id:a.id,name:EVENTS[a.id].name,remaining:Math.max(0,a.remaining),...(a.crate?{crate:{...a.crate}}:{})}:null,remaining:a?Math.max(0,a.remaining):0,nextIn:(a?a.remaining:0)+Math.max(0,e.nextIn)+(e.pending==='bloodMoon'?Math.max(0,(DAY-g.time%CYCLE+CYCLE)%CYCLE):0)};}
function reward(g,items){for(const [key,n]of Object.entries(items)){g.player.inv[key]=(g.player.inv[key]||0)+n;g.player.gathered+=n;g.float(g.player.x,g.player.y-85-Object.keys(items).indexOf(key)*22,'+'+n+' '+key,'#e9d69b');}g.audio.play('pickup');}
function cratePoint(g){const w=g.world,r=g.events.random;for(let i=0;i<350;i++){const a=r()*Math.PI*2,d=650+r()*450,p={x:w.camp.x+Math.cos(a)*d,y:w.camp.y+Math.sin(a)*d};if(!solid(w,p.x,p.y)&&!inPool(w,p.x,p.y)&&w.nodes.every(n=>dist(n,p)>58)&&w.structures.every(s=>dist(s,p)>100)&&w.landmarks.every(l=>dist(l,p)>95))return{...p,progress:0};}return{x:w.camp.x+85,y:w.camp.y+100,progress:0};}
function raise(g,kind,site){const r=g.events.random,w=g.world;
 for(let i=0;i<140;i++){const a=r()*Math.PI*2,d=kind==='guardian'?80+r()*240:330+r()*150,x=site.x+Math.cos(a)*d,y=site.y+Math.sin(a)*d;if(!safeEnemyPoint(w,x,y)||dist({x,y},g.player)<270||(kind==='guardian'&&regionAt(w,x,y).id!=='ruins'))continue;
 // Retire the farthest ordinary creature if an event needs a full-cap slot.
 if(g.wolves.length>=6){const candidates=g.wolves.filter(v=>!v.eventHunter&&!v.awakened&&(v.hp<=0||!['guardian','alpha'].includes(v.kind))).sort((a,b)=>dist(b,g.player)-dist(a,g.player));const v=candidates[0];if(v)g.wolves.splice(g.wolves.indexOf(v),1);}
 const v=spawnEnemy(g,kind,x,y);if(v)return v;}return null;
}
function start(g,id){const e=g.events,ph=phase(g.time);if(e.active||ph.fullDays<1||g.mode!=='play'||g.player.hp<=0||g.shot)return false;if(id==='bloodMoon'&&(!ph.night||ph.part>.002))return false;if(id==='ancientAwakening'&&!e.ruinsFound)return false;
 const a={id,remaining:EVENTS[id].duration,age:0,spawnClock:0,flash:0,lightning:0};e.active=a;e.nextIn=65+e.random()*45;e.pending=null;
 if(id==='bloodMoon')a.remaining=NIGHT*(1-ph.part);
 if(id==='lostSupply')a.crate=cratePoint(g);
 if(id==='heavyStorm'){g.world.rain=true;g.world.weatherTime=Math.max(g.world.weatherTime,a.remaining);a.flash=.2;a.lightning=3;}
 if(id==='predatorHunt'){a.hunters=[];a.spawnClock=0;}
 g.eventNotice=0;g.announce(EVENTS[id].name.toUpperCase(),EVENTS[id].hint);g.eventNotice=4;g.audio.play(EVENTS[id].sound);return true;
}
function end(g,detail){const e=g.events,a=e.active;if(!a)return;
 if(a.id==='heavyStorm'){g.world.rain=false;g.world.weatherTime=55+e.random()*45;}
 if(a.id==='predatorHunt'){reward(g,{hide:2,food:2});for(const v of a.hunters){v.eventHunter=false;if(v.hp>0){v.driven=12;v.state='flee';}}}
 g.eventNotice=0;g.announce(EVENTS[a.id].name.toUpperCase()+' — ENDED',detail||({bloodMoon:'Dawn returns. The wolves lose their crimson courage.',heavyStorm:'The thunder fades. Clear skies return.',lostSupply:'The light fades. The unclaimed supplies are lost.',predatorHunt:'You survived the hunt. +2 hide · +2 food',ancientAwakening:'The ancient glow fades. The guardians grow quiet.'})[a.id]);g.eventNotice=4;e.active=null;e.pending=null;
}
export function eventEnemy(g,v){const blood=isEvent(g,'bloodMoon')&&['wolf','alpha'].includes(v.kind),ancient=isEvent(g,'ancientAwakening')&&v.kind==='guardian',hunt=isEvent(g,'predatorHunt')&&v.eventHunter||v.signalThreat&&g.world.pyreLit&&g.progression?.charge<55;
 return{speed:blood?1.12:ancient?1.2:1,damage:blood?1.15:1,detect:blood?1.6:ancient?1.6:1,fear:blood?.8:1,hunt,ancient};}
export function eventLoot(g,v){if(isEvent(g,'bloodMoon'))reward(g,v.kind==='guardian'?{relics:1,stone:1}:{food:1,hide:1});if(isEvent(g,'ancientAwakening')&&v.kind==='guardian')reward(g,{relics:2});}
// Supply opening owns the action while in reach, just like existing facilities.
export function interactEvent(g,dt,acting,moving){const a=g.events?.active,c=a?.crate;if(!c||dist(c,g.player)>78)return false;g.player.target=null;g.player.progress=0;
 if(acting&&!moving)c.progress+=dt;else c.progress=0;
 if(c.progress>=1.25){reward(g,{wood:12,stone:7,food:3,herbs:3,medicine:1,arrows:12});g.burst(c.x,c.y-20,22,'#f2d78d');end(g,'Supplies recovered: timber, stone, meals, herbs, medicine and arrows.');}return true;
}
export function updateEvents(g,dt){if(g.mode!=='play'||g.player.hp<=0||g.shot||g.paused||g.building||g.crafting||g.storage)return;const e=g.events,ph=phase(g.time);e.elapsed+=dt;
 if(g.world.discoveredRegions?.has('ruins')&&g.player.inv.relics>0)e.ruinsFound=true;
 // The address hook stages eligibility only after live play starts; shots stay frozen.
 if(e.forced&&e.elapsed>=3){const id=e.forced;e.forced=null;g.time=CYCLE+(id==='bloodMoon'?DAY:12);if(id==='ancientAwakening'){g.player.x=g.world.shrine.x;g.player.y=g.world.shrine.y+90;updateExploration(g,0);e.ruinsFound=g.player.inv.relics>0;}start(g,id);return;}
 const a=e.active;if(a){a.age+=dt;a.remaining=Math.max(0,a.remaining-dt);a.flash=Math.max(0,a.flash-dt);a.spawnClock-=dt;
 if(a.id==='bloodMoon'&&!phase(g.time).night){end(g);return;}
 if(a.id==='heavyStorm'){g.world.rain=true;a.lightning-=dt;if(a.lightning<=0){a.flash=.18;a.lightning=5+e.random()*6;g.audio.play('thunder');}}
 if(a.id==='predatorHunt'){
  if(a.spawnClock<=0&&a.hunters.length<3){const kind=a.hunters.length===2&&ph.day>=4?(regionAt(g.world,g.player.x,g.player.y).id==='highlands'?'bear':'boar'):'wolf',v=raise(g,kind,g.player);a.spawnClock=2;if(v){v.eventHunter=true;v.alert=8;a.hunters.push(v);}}
  for(const v of a.hunters)if(v.hp>0&&v.eventHunter){v.alert=2;v.home={x:g.player.x,y:g.player.y};v.warded=v.state==='flee'?(v.warded||0)+dt:0;if(v.warded>6||v.hp<v.maxHp*.23){v.eventHunter=false;v.driven=12;}}
  if(a.age>6&&a.hunters.length&&a.hunters.every(v=>v.hp<=0||!v.eventHunter)){end(g,'Hunters driven off. +2 hide · +2 food');return;}
 }
 if(a.id==='ancientAwakening'&&!a.raised&&a.spawnClock<=0){const v=raise(g,'guardian',g.world.shrine);a.spawnClock=3;if(v){v.awakened=true;a.raised=true;}}
 if(!a.remaining)end(g);return;}
 if(ph.fullDays<1)return;e.nextIn=Math.max(0,e.nextIn-dt);if(e.nextIn>0)return;
 if(e.pending){if(ph.night&&ph.part<.002)start(g,e.pending);return;}
 // Early voyages favor supplies and short storms. Harsh rolls grow with experience.
 const choices=[['lostSupply',6],['heavyStorm',3],['predatorHunt',ph.day>=3?2:1],['bloodMoon',ph.day>=3?2:.6],...(e.ruinsFound?[['ancientAwakening',ph.day>=4?2:.6]]:[])];let roll=e.random()*choices.reduce((n,v)=>n+v[1],0);for(const [id,weight]of choices){roll-=weight;if(roll<=0){if(id==='bloodMoon'){e.pending=id;if(ph.night&&ph.part<.002)start(g,id);}else start(g,id);break;}}
}
// World coordinates: warm outlined timber and a soft, tall beacon.
export function drawEventWorld(c,g){const a=g.events?.active;if(!a)return;if(a.crate){const p=a.crate;c.save();const beam=worldEffect(g,'supplyBeam',88,420,a=>{const gr=a.createLinearGradient(0,0,0,420);gr.addColorStop(0,'#f7e3a300');gr.addColorStop(1,'#f7e3a380');a.fillStyle=gr;a.beginPath();a.moveTo(36,420);a.lineTo(0,0);a.lineTo(88,0);a.lineTo(52,420);a.fill();});c.drawImage(beam,p.x-44,p.y-420,88,420);c.fillStyle='#eed28b44';c.beginPath();c.ellipse(p.x,p.y,40,17,0,0,Math.PI*2);c.fill();c.fillStyle='#a88551';c.strokeStyle='#384e3d';c.lineWidth=3;c.fillRect(p.x-23,p.y-31,46,31);c.strokeRect(p.x-23,p.y-31,46,31);c.fillStyle='#d1b577';c.fillRect(p.x-26,p.y-38,52,10);c.strokeRect(p.x-26,p.y-38,52,10);c.fillStyle='#596d5b';for(const x of [-15,11])c.fillRect(p.x+x,p.y-37,5,37);c.fillStyle='#f2d78d';c.font='11px monospace';c.textAlign='center';c.fillText(dist(p,g.player)<78?'HOLD E / ACTION · '+Math.floor(p.progress/1.25*100)+'%':'LOST SUPPLY',p.x,p.y+23);c.restore();}
 if(a.id==='ancientAwakening'){c.save();for(const v of [{...g.world.shrine,hp:1},...g.wolves.filter(v=>v.kind==='guardian'&&v.hp>0)]){const glow=worldEffect(g,'ancientGlow',290,290,a=>{const gr=a.createRadialGradient(145,145,4,145,145,145);gr.addColorStop(0,'#a4efc747');gr.addColorStop(1,'#a4efc700');a.fillStyle=gr;a.fillRect(0,0,290,290);});c.drawImage(glow,v.x-145,v.y-190,290,290);for(let j=0;j<7;j++){c.fillStyle='#c1f4d9aa';c.beginPath();c.arc(v.x+Math.sin(j*13+g.anim*.5)*90,v.y-20-(g.anim*18+j*23)%160,2,0,Math.PI*2);c.fill();}}c.restore();}
}
export function drawEventSky(c,g){const a=g.events?.active;if(!a)return;c.save();if(a.id==='bloodMoon'){c.fillStyle='#9b283c24';c.fillRect(0,0,g.width,g.height);}if(a.id==='ancientAwakening'){c.fillStyle='#80d7ad12';c.fillRect(0,0,g.width,g.height);}if(a.flash>0){c.fillStyle='rgba(223,239,249,'+(.48*a.flash/.18)+')';c.fillRect(0,0,g.width,g.height);c.strokeStyle='#e8f7ff';c.lineWidth=3;c.beginPath();const x=g.width*.67;c.moveTo(x,0);c.lineTo(x-22,45);c.lineTo(x+4,39);c.lineTo(x-34,104);c.stroke();}c.restore();}

// The last signal deliberately takes over the event slot using the existing lifecycle.
export function startFinalAwakening(g){if(g.events.active)end(g,'The last signal stirs the ancient stones.');g.events.forced=null;g.events.ruinsFound=true;start(g,'ancientAwakening');}
