import {RECIPES,dist,resourceName} from './config.js';
import {GEAR,giveGear,equip,ownsAxe} from './equipment.js';
import {FACILITIES,hasFacility,nearFacility,buildFacility,feedback} from './facilities.js';
export function owned(g,id){return GEAR[id]?!!g.player.inv[id]:FACILITIES[id]?g.world.facilities.some(f=>f.kind===id):id==='shelter'?g.world.shelter:id==='pyre'?g.world.pyre:id==='torch'?g.player.torch:false;}
export function craftReason(g,r){if(owned(g,r.id))return GEAR[r.id]?'Already owned · click to equip':'Already built';const facility=(r.requires||[]).filter(k=>!hasFacility(g,k));if(facility.length)return 'Need nearby '+facility.map(k=>FACILITIES[k].name).join(' + ');const missing=Object.entries(r.cost).filter(([k,n])=>(g.player.inv[k]||0)<n);if(missing.length)return 'Need '+missing.map(([k,n])=>(n-(g.player.inv[k]||0))+' '+resourceName(k)).join(' + ');if(r.id==='food'&&!g.world.camp.lit)return 'Relight the campfire before cooking';if(dist(g.player,g.world.camp)>185&&!nearFacility(g))return 'Return to the campfire or a crafting facility';return '';}
export const canCraft=(g,r)=>!craftReason(g,r);
export function craft(g,index){const r=RECIPES[index];if(!r)return;if(GEAR[r.id]&&owned(g,r.id)){equip(g,r.id);return;}const reason=craftReason(g,r);if(reason){g.toast(reason);return;}
 if(r.facility&&!buildFacility(g,r.id)){g.toast('This facility needs a dry, clear camp footprint.');return;}
 for(const [key,n] of Object.entries(r.cost))g.player.inv[key]-=n;
 if(GEAR[r.id]){if(r.id==='axe')g.player.axe=true;giveGear(g,r.id);}
 else if(r.id==='shelter')g.world.shelter=true;else if(r.id==='pyre')g.world.pyre=true;else if(r.id==='torch'){g.player.torch=true;g.player.torchOn=true;}else if(!r.facility)g.player.inv[r.id]=(g.player.inv[r.id]||0)+(r.count||1);
 const message=r.name+' crafted. '+(r.id==='pyre'?'Survive five full days, then hold E at the pyre.':r.id==='shelter'?'Stand beneath it to rest and heal.':GEAR[r.id]?(g.player.equipment[GEAR[r.id].slot]===r.id?'Equipped.':'R to equip · or click this item in crafting.'):'');feedback(g,g.world.facilities.find(f=>f.kind===r.id)||g.world.camp,message);
}
export function objective(g){const p=g.player,w=g.world;if(p.inv.wood<5&&!ownsAxe(p))return['A foothold in the vale','Gather 5 wood · hold E near a tree'];if(!ownsAxe(p))return['Work smarter','Craft a flint axe at the campfire'];if(!w.shelter)return['A roof before nightfall','Build a rain shelter · 14 wood + 5 stone'];if(!p.torch)return['Carry the light','Craft a torch to keep wolves at bay'];if(!w.pyre)return['A fire they can see','Build the Signal Pyre · 40 wood + 22 stone'];if(g.time<675)return['Hold on to hope','Survive five full days, then light the pyre'];return['The last ember','Hold E at the Signal Pyre. Go home.'];}
