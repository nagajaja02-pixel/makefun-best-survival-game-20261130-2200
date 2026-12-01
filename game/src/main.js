import {useMedicine,statusSnapshot,cycleFood} from './survival.js';
import {DAY,CYCLE,phase,dist,rng} from './config.js';
import {createWorld,updateWorld,updateExploration} from './world.js';
import {createPlayer,updatePlayer} from './player.js';
import {updateCreatures} from './creatures.js';
import {craft} from './crafting.js';
import {GEAR,equip,cycleWeapon,updateArrows} from './equipment.js';
import {transfer} from './facilities.js';
import {Audio} from './audio.js';
import {createInput,clearInput} from './input.js';
import {drawWorld} from './render.js';
import {drawHUD,titleScreen,endingScreen,pauseScreen} from './hud.js';
import {stageShot} from './shots.js';
const canvas=document.getElementById('game'),audio=new Audio(),input=createInput(canvas,audio),params=new URLSearchParams(location.search);
const seed=params.get('seed')||'ember-vale';let g;
function reset(start=false){g={canvas,ctx:canvas.getContext('2d'),lightCanvas:document.createElement('canvas'),seed,audio,input,world:createWorld(seed),player:createPlayer(),wolves:[],projectiles:[],particles:[],camera:{x:1400,y:1480},pyrePos:{x:1655,y:1400},time:0,anim:0,mode:start?'play':'title',paused:false,crafting:false,craftCategory:'Tools',craftPage:0,storage:false,storagePage:0,equipOffer:null,shake:0,spawnTimer:5,banner:[],bannerTime:0,message:'',messageTime:0,eatCooldown:0,buttons:[],shot:null,uiClick:false};
 g.float=(x,y,s,color)=>g.particles.push({x,y,text:s,color,vx:0,vy:-22,life:2,max:2});
 g.burst=(x,y,n,color)=>{for(let k=0;k<n;k++)g.particles.push({x,y,color,vx:(Math.random()-.5)*100,vy:-20-Math.random()*65,life:.6+Math.random()*.6,max:1.2});};
 g.toast=s=>{if(g.message!==s||g.messageTime<.2){g.message=s;g.messageTime=3;}};
 g.announce=(a,b)=>{g.banner=[a,b];g.bannerTime=4;};
 g.finish=won=>{if(g.mode!=='play')return;g.mode=won?'win':'dead';g.crafting=false;g.storage=false;g.audio.play(won?'win':'lose');};resize();if(start)g.announce('DAY 01 — A NEW SHORE','Gather supplies. Keep an ember alive.');else{g.time=8;g.camera={x:1165,y:1400};g.player.x=1415;g.player.y=1510;}return g;}
function resize(){if(!g)return;g.mobile=innerWidth<760;g.width=g.mobile?720:1440;g.height=g.width*innerHeight/innerWidth;g.height=Math.max(g.mobile?900:640,Math.min(g.mobile?1600:1100,g.height));const dpr=Math.min(devicePixelRatio||1,2);canvas.width=g.width*dpr;canvas.height=g.height*dpr;g.ctx.setTransform(dpr,0,0,dpr,0,0);g.zoom=g.mobile?.98:1.28;input.width=g.width;input.height=g.height;}
addEventListener('resize',resize);reset();stageShot(g,params.get('shot'));if(g.player.axe&&!g.player.gear.axe){g.player.inv.axe=1;g.player.gear.axe={durability:GEAR.axe.durability};g.player.equipment.weapon='axe';}
function doButton(key){if(key.startsWith('use:')){useMedicine(g,key.slice(4));return;}if(key==='start'||key==='restart'){reset(true);return;}if(key==='craft'){g.storage=false;g.crafting=!g.crafting;return;}if(key==='close'){g.crafting=false;g.storage=false;return;}if(key==='cycleWeapon'){cycleWeapon(g);return;}if(key==='equipOffer'){equip(g,g.equipOffer);g.equipOffer=null;return;}if(key.startsWith('category:')){g.craftCategory=key.slice(9);g.craftPage=0;return;}if(key.startsWith('craftPage:')){g.craftPage=Number(key.slice(10));return;}if(key.startsWith('storagePage:')){g.storagePage=Number(key.slice(12));return;}if(key.startsWith('deposit:')){transfer(g,key.slice(8),false);return;}if(key.startsWith('withdraw:')){transfer(g,key.slice(9),true);return;}if(key==='pause'){g.paused=!g.paused;return;}if(key==='mute'){audio.toggle();return;}if(key.startsWith('slot')){const slot=Number(key.slice(4));if(slot===3&&g.player.slot===3)cycleFood(g);g.player.slot=slot;return;}if(key.startsWith('recipe'))craft(g,Number(key.slice(6)));}
function commands(){g.uiClick=false;if(input.pressed.has('m'))audio.toggle();if(input.pressed.has('enter')&&(g.mode==='title'||g.mode==='win'||g.mode==='dead')){reset(true);return;}
 if(g.mode==='play'){if(input.pressed.has('p')||input.pressed.has('escape')){if(g.crafting||g.storage){g.crafting=false;g.storage=false;}else g.paused=!g.paused;}if(input.pressed.has('c')&&!g.paused){g.storage=false;g.crafting=!g.crafting;}if(!g.paused){if(input.pressed.has('q'))cycleWeapon(g);if(input.pressed.has('r')&&g.equipOffer){equip(g,g.equipOffer);g.equipOffer=null;}}if(g.crafting)for(let n=1;n<=5;n++)if(input.pressed.has(String(n)))craft(g,n-1);}
 if(input.click){const p=input.click,b=[...g.buttons].reverse().find(b=>p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h);if(b){g.uiClick=true;if(b.enabled)doButton(b.key);}}
 // Any deliberate movement turns a staged gameplay scene back into a live expedition.
 if(g.shot&&g.mode==='play'&&([...input.pressed].some(k=>['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','e'].includes(k))||input.joy||(input.click&&!g.uiClick)))g.shot=null;
}
let last=performance.now();function frame(now){const dt=Math.min(.04,(now-last)/1000);last=now;commands();g.anim+=dt;
 if(g.mode==='play'&&!g.paused&&!g.crafting&&!g.storage&&!g.shot){const before=phase(g.time);g.time+=dt;const after=phase(g.time);if(after.night!==before.night){if(after.night){g.announce('NIGHT '+String(after.day).padStart(2,'0')+' — TEETH IN THE DARK','Stay warm. Stay fed. Stay in the light.');audio.play('wolf');}else g.announce('DAY '+String(after.day).padStart(2,'0')+' — STILL HERE',after.fullDays>=5?'Five days survived. Light the Signal Pyre.':'Another dawn. Another chance to get home.');}updateWorld(g,dt);updatePlayer(g,dt);updateArrows(g,dt);updateExploration(g,dt);if(g.mode==='play')updateCreatures(g,dt);const k=1-Math.exp(-dt*6);g.camera.x+=(g.player.x-g.camera.x)*k;g.camera.y+=(g.player.y-45-g.camera.y)*k;
 }
 if(!g.shot&&g.mode!=='title'&&!g.paused){for(const p of g.particles){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(!p.text)p.vy+=dt*50;}g.particles=g.particles.filter(p=>p.life>0);g.bannerTime=Math.max(0,g.bannerTime-dt);g.messageTime=Math.max(0,g.messageTime-dt);g.shake=Math.max(0,g.shake-dt*35);}
 audio.update(dt,g.mode!=='title'&&!g.paused&&g.world.camp.lit&&dist(g.player,g.world.camp)<230);drawWorld(g);if(g.mode==='title')titleScreen(g);else if(g.mode==='win'||g.mode==='dead')endingScreen(g,g.mode==='win');else{drawHUD(g);if(g.paused){g.buttons=[];pauseScreen(g);}}clearInput(input);requestAnimationFrame(frame);}
// A read-only snapshot makes deterministic staging and automated play checks inspectable.
globalThis.emberfall={snapshot:()=>({mode:g.mode,paused:g.paused,crafting:g.crafting,muted:audio.muted,seed:g.seed,time:g.time,phase:phase(g.time),thirst:g.player.thirst,statuses:statusSnapshot(g.player),buffs:Object.fromEntries(Object.entries(statusSnapshot(g.player)).filter(([id])=>['vigor','warming','remedy'].includes(id))),player:{...g.player,statuses:{...g.player.statuses},inv:{...g.player.inv},equipment:{...g.player.equipment},gear:Object.fromEntries(Object.entries(g.player.gear).map(([id,item])=>[id,{...item}])),target:g.player.target?.type},equipment:{...g.player.equipment},durability:Object.fromEntries(Object.entries(g.player.gear).map(([id,item])=>[id,item.durability])),arrows:g.player.inv.arrows,hide:g.player.inv.hide,ingots:g.player.inv.ingots,projectiles:g.projectiles.map(a=>({...a})),storage:g.storage,wolves:g.wolves.length,enemies:g.wolves.map(v=>({kind:v.kind,x:v.x,y:v.y,hp:v.hp,maxHp:v.maxHp,state:v.state})),world:{facilities:g.world.facilities.map(f=>({...f})),stash:{...g.world.stash},shelter:g.world.shelter,pyre:g.world.pyre,pyreLit:g.world.pyreLit,nodes:g.world.nodes.length},shot:g.shot,errors:[]})};
requestAnimationFrame(frame);
