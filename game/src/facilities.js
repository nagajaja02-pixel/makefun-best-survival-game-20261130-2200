import {checkProgression} from './progression.js';
import {dist,resourceName} from './config.js';
import {GEAR} from './equipment.js';
import {onLand,inPool} from './world.js';
export const FACILITIES={
 workbench:{name:'Workbench',dx:-40,dy:-230,hint:'E · open crafting'},
 furnace:{name:'Furnace',dx:160,dy:-170,hint:'E · smelt: 2 ore + 1 wood → ingot'},
 cookingStation:{name:'Cooking Station',dx:85,dy:160,hint:'E · cooked food recipes'},
 chest:{name:'Storage Chest',dx:-200,dy:150,hint:'E · open resource stash'},
 repairStation:{name:'Repair Station',dx:-240,dy:-190,hint:'E · repair gear: 2 wood + 2 stone'}
};
export const facilityPoint=(w,kind)=>({x:w.camp.x+FACILITIES[kind].dx,y:w.camp.y+FACILITIES[kind].dy});
// A facility counts when it is built and the player is at the camp cluster:
// the five facilities sit up to ~410 apart, so a per-kind radius strands the
// cook standing at the cooking station from the workbench across the camp.
export const hasFacility=(g,kind)=>g.world.facilities.some(f=>f.kind===kind)&&g.world.facilities.some(f=>dist(f,g.player)<520);
export function nearFacility(g){return g.world.facilities.filter(f=>dist(f,g.player)<82).sort((a,b)=>dist(a,g.player)-dist(b,g.player))[0];}
export function buildFacility(g,kind){const pos=facilityPoint(g.world,kind);if(!onLand(g.world,pos.x,pos.y,65)||inPool(g.world,pos.x,pos.y))return false;g.world.facilities.push({kind,...pos});return true;}
export function feedback(g,f,message){checkProgression(g);g.audio.play('craft');g.burst(f.x,f.y-25,18,'#efbd62');g.toast(message);}
export function repair(g,f){const p=g.player,items=Object.values(p.equipment).filter(id=>id&&p.gear[id].durability<GEAR[id].durability);if(!items.length){g.toast('Equipped gear is already fully repaired.');return;}if(p.inv.wood<2||p.inv.stone<2){g.toast('Repairs need 2 wood + 2 stone.');return;}p.inv.wood-=2;p.inv.stone-=2;for(const id of items)p.gear[id].durability=GEAR[id].durability;feedback(g,f,'Equipped gear fully repaired.');}
export function interactFacility(g,f){if(f.kind==='furnace'){if(!hasFacility(g,'workbench')){g.toast('A nearby Workbench is required.');return;}const p=g.player;if(p.inv.iron<2||p.inv.wood<1){g.toast('Smelting needs 2 iron ore + 1 wood.');return;}p.inv.iron-=2;p.inv.wood--;p.inv.ingots++;feedback(g,f,'Smelted 1 iron ingot.');}
 else if(f.kind==='repairStation')repair(g,f);
 else if(f.kind==='chest'){g.storageTarget=null;g.storage=true;g.storagePage=0;}
 else{g.crafting=true;g.craftCategory=f.kind==='cookingStation'?'Food':'Tools';g.craftPage=0;}}
export const STASH_KEYS=['bandage','antidote','herbalRemedy','wood','stone','berries','food','herbs','medicine','iron','relics','hide','ingots','arrows','heartyMeal','berryStew'];
export function activeStash(g){const s=g.storageTarget;if(s)return g.world.structures.includes(s)&&s.kind==='storageCache'&&dist(s,g.player)<82?s.stash:null;return nearFacility(g)?.kind==='chest'?g.world.stash:null;}
export function transfer(g,key,withdraw){const stash=activeStash(g);if(!g.storage||!stash||!STASH_KEYS.includes(key))return;const from=withdraw?stash:g.player.inv,to=withdraw?g.player.inv:stash,n=Math.min(10,from[key]||0);if(!n){g.toast('No '+resourceName(key)+' to '+(withdraw?'withdraw.':'deposit.'));return;}from[key]-=n;to[key]=(to[key]||0)+n;g.audio.play('pickup');g.toast((withdraw?'Withdrew ':'Stored ')+n+' '+resourceName(key)+'.');}
