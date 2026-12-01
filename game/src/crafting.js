import {progressionHook,chapterGoals,CHAPTERS} from './progression.js';
import {RECIPES,dist,resourceName} from './config.js';
import {GEAR,giveGear,equip} from './equipment.js';
import {FACILITIES,hasFacility,nearFacility,buildFacility,feedback} from './facilities.js';
export function owned(g,id){return GEAR[id]?!!g.player.inv[id]:FACILITIES[id]?g.world.facilities.some(f=>f.kind===id):id==='shelter'?g.world.shelter:id==='pyre'?g.world.pyre:id==='torch'?g.player.torch:false;}
export function craftReason(g,r){if(r.id==='pyre'&&g.progression.chapter!==3)return 'Unlock in Chapter Three — The Last Signal';if(owned(g,r.id))return GEAR[r.id]?'Already owned · click to equip':'Already built';if(r.campOnly&&dist(g.player,g.world.camp)>185)return 'Return to the campfire to prepare medicine';const facility=(r.requires||[]).filter(k=>!hasFacility(g,k));if(facility.length)return 'Need nearby '+facility.map(k=>FACILITIES[k].name).join(' + ');const missing=Object.entries(r.cost).filter(([k,n])=>(g.player.inv[k]||0)<n);if(missing.length)return 'Need '+missing.map(([k,n])=>(n-(g.player.inv[k]||0))+' '+resourceName(k)).join(' + ');if(r.id==='food'&&!g.world.camp.lit)return 'Relight the campfire before cooking';if(dist(g.player,g.world.camp)>185&&!nearFacility(g))return 'Return to the campfire or a crafting facility';return '';}
export const canCraft=(g,r)=>!craftReason(g,r);
export function craft(g,index){const r=RECIPES[index];if(!r)return;if(GEAR[r.id]&&owned(g,r.id)){equip(g,r.id);return;}const reason=craftReason(g,r);if(reason){g.toast(reason);return;}
 if(r.facility&&!buildFacility(g,r.id)){g.toast('This facility needs a dry, clear camp footprint.');return;}
 for(const [key,n] of Object.entries(r.cost))g.player.inv[key]-=n;
 if(GEAR[r.id]){if(r.id==='axe')g.player.axe=true;giveGear(g,r.id);}
 else if(r.id==='shelter')g.world.shelter=true;else if(r.id==='pyre')g.world.pyre=true;else if(r.id==='torch'){g.player.torch=true;g.player.torchOn=true;}else if(!r.facility)g.player.inv[r.id]=(g.player.inv[r.id]||0)+(r.count||1);
 const message=r.name+' crafted. '+(r.id==='pyre'?'Hold E at the tower with 8 wood + 2 ingots to prepare the beacon.':r.campOnly?'Use the labeled medicine buttons or N / V / H.':r.id==='shelter'?'Stand beneath it to rest and heal.':GEAR[r.id]?(g.player.equipment[GEAR[r.id].slot]===r.id?'Equipped.':'R to equip · or click this item in crafting.'):'');progressionHook(g,'craft',r.id);feedback(g,g.world.facilities.find(f=>f.kind===r.id)||g.world.camp,message);
}
export function objective(g){const goals=chapterGoals(g),next=goals.find(o=>!o.done);return [g.progression.chapter+' · '+CHAPTERS[g.progression.chapter-1].name,(next?'□ '+next.text:'✓ All objectives complete')+' · '+goals.filter(o=>o.done).length+'/'+goals.length];}
