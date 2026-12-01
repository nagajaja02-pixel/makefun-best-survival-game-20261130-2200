import {CYCLE,RECIPES,clamp} from './config.js';
import {giveGear} from './equipment.js';
import {facilityPoint} from './facilities.js';
import {startFinalAwakening} from './events.js';
import {spawnEnemy} from './creatures.js';
export const CHAPTERS=[
 {name:'Stranded',goals:[['wood','Gather 5 wood'],['stone','Gather 3 stone'],['axe','Craft a flint axe'],['shelter','Build a rain shelter'],['fire','Keep campfire burning · 30s'],['night','Survive the first night']],reward:{food:3,bandage:2}},
 {name:'The Forgotten Vale',goals:[['biomes','Explore all four biomes'],['ruins','Discover the ancient ruins'],['alpha','Defeat the Alpha Wolf'],['relics','Unearth 3 distinct Ancient Relics'],['advanced','Craft any tier 3 or 4 item']],reward:{ingots:6,arrows:24,medicine:3}},
 {name:'The Last Signal',goals:[['tower','Construct the Signal Tower'],['materials','Collect beacon: 8 wood + 2 ingots'],['prepared','Prepare beacon · hold E at tower'],['signal','Activate signal · hold E at tower'],['threat','Survive final threat · 55s charge'],['rescue','Complete the rescue']],reward:{}}
];
export function createProgression(){return{chapter:1,completed:[false,false,false],rewarded:[false,false,false],done:[{},{},{}],gathered:{wood:0,stone:0},crafted:[],bosses:{alpha:0,guardian:0},relicNodes:[],biomes:[],landmarks:[],fireTime:0,prepared:false,prepareTime:0,charge:0,surge:0,cinematic:{playing:false,time:0,finished:false}};}
export function chapterGoals(g,index=g.progression.chapter-1){return CHAPTERS[index].goals.map(([id,text])=>({id,text,done:!!g.progression.done[index][id]}));}
export function notifyProgress(g,kind,text){(g.progressNotices||(g.progressNotices=[])).push({kind,text});}
function award(g,index){const s=g.progression;if(s.rewarded[index])return;s.rewarded[index]=true;for(const [k,n]of Object.entries(CHAPTERS[index].reward))g.player.inv[k]=(g.player.inv[k]||0)+n;}
export function checkProgression(g){const s=g.progression;if(!s||g.mode!=='play'||g.player.hp<=0||g.shot)return;const w=g.world,p=g.player;
 s.biomes=[...(w.discoveredRegions||[])];s.landmarks=w.landmarks.filter(l=>l.discovered).map(l=>l.x+','+l.y);
 const set=(i,id,value)=>{if(value&&!s.done[i][id]){s.done[i][id]=true;notifyProgress(g,'goal',CHAPTERS[i].goals.find(v=>v[0]===id)[1]+' · complete');}};
 const facilityKey=w.facilities.map(f=>f.kind).sort().join(',');if(g.uiFacilityKey!==facilityKey){const tiers=[...new Set(RECIPES.filter(r=>(r.requires||[]).every(k=>w.facilities.some(f=>f.kind===k))).map(r=>r.tier))];if(g.uiTiers)for(const tier of tiers)if(!g.uiTiers.includes(tier))notifyProgress(g,'tier','Recipe tier '+tier+' unlocked');g.uiTiers=tiers;g.uiFacilityKey=facilityKey;}
 set(0,'wood',s.gathered.wood>=5);set(0,'stone',s.gathered.stone>=3);set(0,'axe',s.crafted.includes('axe'));set(0,'shelter',w.shelter);set(0,'fire',s.fireTime>=30);set(0,'night',g.time>=CYCLE);
 if(s.chapter>=2){set(1,'biomes',s.biomes.length===4);set(1,'ruins',w.landmarks.some(l=>l.type==='shrine'&&l.discovered));set(1,'alpha',s.bosses.alpha>0);set(1,'relics',s.relicNodes.length>=3);set(1,'advanced',s.crafted.some(id=>RECIPES.some(r=>r.id===id&&r.tier>=3)));}
 if(s.chapter===3){set(2,'tower',w.pyre);set(2,'materials',w.pyre&&p.inv.wood>=8&&p.inv.ingots>=2||s.prepared);set(2,'prepared',s.prepared);set(2,'signal',w.pyreLit);set(2,'threat',s.charge>=55);set(2,'rescue',s.cinematic.finished);}
 const i=s.chapter-1;if(!s.completed[i]&&chapterGoals(g).every(o=>o.done)){s.completed[i]=true;award(g,i);g.eventNotice=0;g.announce('CHAPTER '+s.chapter+' COMPLETE — '+CHAPTERS[i].name, i===0?'+3 food · +2 bandages | The Forgotten Vale awaits':i===1?'+6 ingots · +24 arrows · +3 medicine | The Last Signal':'The vale releases you.');g.audio.play('supply');if(s.chapter<3)s.chapter++;else g.finish(true);}
}
export function progressionHook(g,kind,value){const s=g.progression;if(!s)return;
 if(kind==='gather'){const key=value.type==='tree'?'wood':value.type==='rock'?'stone':null;if(key)s.gathered[key]++;if(value.type==='relic'){const id=value.x+','+value.y;if(!s.relicNodes.includes(id)){s.relicNodes.push(id);notifyProgress(g,'relic','Ancient Relic found · '+s.relicNodes.length+'/3 sites');}}}
 if(kind==='craft'&&!s.crafted.includes(value))s.crafted.push(value);
 if(kind==='kill'&&Object.hasOwn(s.bosses,value)){s.bosses[value]++;notifyProgress(g,'boss',(value==='alpha'?'Alpha Wolf':'Ancient Guardian')+' defeated');}
 checkProgression(g);
}
export function interactTower(g,dt){const s=g.progression;if(s.chapter!==3){g.toast('The Signal Tower awaits Chapter Three.');return;}if(g.world.pyreLit)return;
 if(!s.prepared){if(g.player.inv.wood<8||g.player.inv.ingots<2){g.toast('Prepare beacon: 8 wood + 2 iron ingots.');return;}s.prepareTime+=dt;if(s.prepareTime<1.5)return;g.player.inv.wood-=8;g.player.inv.ingots-=2;s.prepared=true;g.eatCooldown=1;g.audio.play('craft');g.toast('Beacon prepared. Keep holding E to activate the signal.');}
 else if(g.eatCooldown<=0){g.world.pyreLit=true;startFinalAwakening(g);s.surge=3;g.audio.play('awakening');g.toast('Signal active! Survive 55 seconds while the beacon charges.');}checkProgression(g);
}
function surge(g){const s=g.progression;let spawned=0;for(let j=0;j<48&&spawned<3;j++){const a=j*Math.PI/12,r=300+(j%3)*35,v=spawnEnemy(g,'wolf',g.player.x+Math.cos(a)*r,g.player.y+Math.sin(a)*r);if(v){v.signalThreat=true;v.alert=8;spawned++;}}s.surge--;}
export function updateProgression(g,dt){const s=g.progression;if(!s||g.mode!=='play'||g.player.hp<=0)return;
 if(s.cinematic.playing){s.cinematic.time+=dt;const t=s.cinematic.time,k=1-Math.exp(-dt*.38);g.camera.x+=(g.pyrePos.x-g.camera.x)*k;g.camera.y+=(g.pyrePos.y-80-Math.min(22,t*1.6)-g.camera.y)*k;if(t>=14){s.cinematic.playing=false;s.cinematic.finished=true;checkProgression(g);}return;}
 if(g.world.camp.lit)s.fireTime+=dt;
 if(!g.input.keys.has('e')&&!g.input.action&&!g.input.pointer.down)s.prepareTime=0;
 if(g.world.pyreLit&&s.chapter===3){const before=s.charge;s.charge=Math.min(55,s.charge+dt);if(s.surge>0&&(before===0||Math.floor(before/18)!==Math.floor(s.charge/18)))surge(g);if(s.charge>=55){s.cinematic.playing=true;s.cinematic.time=0;g.journal=false;g.crafting=false;g.storage=false;g.building=false;g.world.rain=false;g.audio.play('supply');}}
 checkProgression(g);
}
export function stageChapter(g,value){const chapter=['one','two','three'].indexOf(value)+1;if(!chapter)return;const s=g.progression,p=g.player,w=g.world;g.mode='play';s.chapter=chapter;g.time=chapter===1?0:CYCLE+12;
 for(let i=0;i<chapter-1;i++){s.completed[i]=true;for(const [id]of CHAPTERS[i].goals)s.done[i][id]=true;}
 Object.assign(p.inv,{wood:40,stone:30,berries:12,food:6,herbs:8,medicine:4,bandage:4,hide:8,iron:16,ingots:8,arrows:36});
 for(let i=0;i<chapter-1;i++)award(g,i);
 if(chapter>1){w.shelter=true;s.gathered={wood:5,stone:3};s.fireTime=30;for(const id of ['axe','stoneSpear','leatherArmor']){giveGear(g,id);s.crafted.push(id);}p.axe=true;p.torch=true;p.torchOn=true;for(const kind of ['workbench','furnace'])w.facilities.push({kind,...facilityPoint(w,kind)});}
 if(chapter===3){w.discoveredRegions=new Set(w.regions.map(r=>r.id));w.landmarks[0].discovered=true;s.bosses.alpha=1;s.relicNodes=w.nodes.filter(n=>n.type==='relic').slice(0,3).map(n=>n.x+','+n.y);p.inv.relics=9;giveGear(g,'ironSpear');p.equipment.weapon='ironSpear';s.crafted.push('ironSpear');}
 g.eventNotice=0;g.announce('CHAPTER '+chapter+' — '+CHAPTERS[chapter-1].name,'L · journal and objectives');checkProgression(g);
}
export function progressionSnapshot(g){const s=g.progression;return{...JSON.parse(JSON.stringify(s)),currentChapter:{number:s.chapter,name:CHAPTERS[s.chapter-1].name},chapters:CHAPTERS.map((c,i)=>({name:c.name,complete:s.completed[i],rewarded:s.rewarded[i],objectives:chapterGoals(g,i)})),rescuePlaying:s.cinematic.playing};}
// The cinematic uses the live island and tower; only its horizon and captions are overlaid.
export function drawRescue(g){const s=g.progression;if(!s?.cinematic.playing)return;const c=g.ctx,t=s.cinematic.time,W=g.width,H=g.height,dawn=clamp(t/9,0,1),x=(g.pyrePos.x-g.camera.x)*g.zoom+W/2,y=(g.pyrePos.y-65-g.camera.y)*g.zoom+H/2;c.save();c.fillStyle=`rgba(255,202,133,${dawn*.28})`;c.fillRect(0,0,W,H);
 const rise=clamp(t/2.5,0,1),top=y-(y-42)*rise,spread=14+86*rise,beam=c.createLinearGradient(x,top,x,y);beam.addColorStop(0,'#fff7cd77');beam.addColorStop(1,'#fff3bbdd');c.fillStyle=beam;c.beginPath();c.moveTo(x-14,y);c.lineTo(x-spread,top);c.lineTo(x+spread,top);c.lineTo(x+14,y);c.fill();
 if(t>4){const a=clamp((t-4)/8,0,1),sx=W*(.86-.22*a),sy=H*(.18+.09*a),size=.3+a*.8;c.fillStyle='#efcb8d55';c.fillRect(0,H*.18,W,2);c.save();c.translate(sx,sy);c.scale(size,size);c.fillStyle='#253f3d';c.beginPath();c.moveTo(-45,0);c.lineTo(45,0);c.lineTo(27,20);c.lineTo(-28,20);c.closePath();c.fill();c.fillStyle='#ead9ac';c.fillRect(-14,-21,29,21);c.fillStyle='#709695';c.fillRect(-9,-17,8,7);c.fillRect(5,-17,8,7);c.fillStyle='#d5bd8d';c.fillRect(0,-52,3,31);c.beginPath();c.moveTo(4,-50);c.lineTo(28,-25);c.lineTo(4,-25);c.fill();c.restore();}
 for(let j=0;j<32;j++){const age=(t*.16+j*.137)%1,ex=x+Math.sin(j*8+age*4)*(25+age*105),ey=y-age*(180+dawn*150);c.globalAlpha=(1-age)*dawn;c.fillStyle='#ffe3a2';c.beginPath();c.ellipse(ex,ey,1.5,3,age,0,Math.PI*2);c.fill();}c.globalAlpha=1;
 c.fillStyle='#0c2227dc';c.fillRect(0,0,W,42);c.fillRect(0,H-100,W,100);c.textAlign='center';c.font='20px Georgia';c.fillStyle='#f1dfb1';const lines=['The last ember becomes a pillar of light.','Beyond the mist, an answering lantern.','A ship turns toward the vale.','You are going home.'];c.fillText(lines[Math.min(3,Math.floor(t/3.5))],W/2,H-52);c.restore();}
