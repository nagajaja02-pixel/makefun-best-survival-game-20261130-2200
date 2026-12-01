import {isEvent} from './events.js';
import {buildingWarm} from './building.js';
import {clamp,dist,phase} from './config.js';
// Timers never stack: renewed exposure refreshes one bounded condition.
export const EFFECTS={
 bleeding:{name:'Bleeding',icon:'♦',color:'#e48b80'},
 poison:{name:'Poison',icon:'☠',color:'#a8c97a'},
 chilled:{name:'Chilled',icon:'❄',color:'#9fcce2'},
 vigor:{name:'Well fed',icon:'ϟ',color:'#efbd62'},
 warming:{name:'Warming',icon:'≈',color:'#efbd62'},
 remedy:{name:'Healing',icon:'✚',color:'#a8c97a'}
};
export const MEDICINES=[{id:'bandage',name:'Bandage',key:'n'},{id:'antidote',name:'Antidote',key:'v'},{id:'herbalRemedy',name:'Remedy',key:'h'},{id:'medicine',name:'Plant',key:'j'}];
function feedback(g,message,color){if(g.messageTime>0){g.survivalMessages??=[];g.survivalMessages.push(message);}else g.toast(message);g.float(g.player.x,g.player.y-75,message.split('. ')[0],color);}
export function startEffect(g,id,seconds,message){const p=g.player,first=!p.statuses[id];p.statuses[id]=Math.max(p.statuses[id]||0,seconds);if(first)feedback(g,message,EFFECTS[id].color);}
export function clearEffect(g,id,message){if(!g.player.statuses[id])return;delete g.player.statuses[id];feedback(g,message||EFFECTS[id].name+' ended.',EFFECTS[id].color);}
export function heavyHit(g,kind){const chances={bear:.65,alpha:.35,guardian:.4},names={bear:'Highland Bear',alpha:'Alpha Wolf',guardian:'Ancient Guardian'};if(chances[kind]&&g.world.rng()<chances[kind])startEffect(g,'bleeding',24,names[kind]+' caused bleeding. N: bandage or J: medicinal plant stops it; craft cures at camp.');}
export function useMedicine(g,id){const p=g.player;if(g.mode!=='play'||g.paused||g.crafting||g.building||g.storage||g.shot||g.eatCooldown>0)return;if(!(p.inv[id]>0))return;
 if(id==='bandage'&&!p.statuses.bleeding){g.toast('No bleeding to bandage.');return;}if(id==='antidote'&&!p.statuses.poison){g.toast('No poison to cure.');return;}
 if(id==='herbalRemedy'&&(p.statuses.remedy||p.hp>=100)){g.toast(p.statuses.remedy?'Herbal remedy is still healing.':'Health is already full.');return;}
 if(id==='medicine'&&!p.statuses.bleeding&&p.hp>=100){g.toast('Save medicinal plants for injuries or crafting.');return;}
 p.inv[id]--;g.eatCooldown=.6;
 if(id==='bandage'||id==='medicine'){clearEffect(g,'bleeding','Bleeding stopped.');if(id==='medicine'){p.hp=clamp(p.hp+18,0,100);feedback(g,'Medicinal plant used. +18 health; bleeding cured.','#a8c97a');}}
 if(id==='antidote'){clearEffect(g,'poison','Antidote used. Poison cured.');g.world.poolExposure=0;}
 if(id==='herbalRemedy')startEffect(g,'remedy',10,'Herbal remedy started. Healing 3 health each second for 10 seconds.');g.audio.play('pickup');
}
export const cookedFood=p=>p.inv[p.foodChoice]>0?p.foodChoice:['heartyMeal','berryStew','food'].find(id=>p.inv[id]>0)||'food';
export function cycleFood(g){const p=g.player,foods=['food','heartyMeal','berryStew'].filter(id=>p.inv[id]>0);if(!foods.length)return;p.foodChoice=foods[(foods.indexOf(cookedFood(p))+1)%foods.length];g.toast(({food:'Roasted berries',heartyMeal:'Hearty meal',berryStew:'Berry stew'})[p.foodChoice]+' selected. Hold action to eat.');}
export function eatFood(g,id){const p=g.player,value=id==='berries'?14:id==='heartyMeal'?80:id==='berryStew'?68:48;if(!(p.inv[id]>0))return;p.inv[id]--;p.hunger=clamp(p.hunger+value,0,100);p.thirst=clamp(p.thirst+(id==='berries'?5:id==='berryStew'?18:10),0,100);g.eatCooldown=.6;g.float(p.x,p.y-40,'+'+value+' hunger · thirst restored','#efbd62');g.audio.play('pickup');
 if(id==='heartyMeal'){startEffect(g,'vigor',60,'Hearty meal: well fed for 60s. Stamina recovers faster.');startEffect(g,'warming',60,'Warm meal: warming for 60s. Warmth loss slows; chill clears.');}
 if(id==='berryStew')startEffect(g,'warming',60,'Berry stew: warming for 60s. Warmth loss slows; chill clears.');
}
export function lakeEdge(w,p){const l=w.lake;return Math.hypot((p.x-l.x)/l.rx,(p.y-l.y)/l.ry)>=1&&Math.hypot((p.x-l.x)/(l.rx+65),(p.y-l.y)/(l.ry+65))<1;}
export function drink(g,dt,acting,moving){const p=g.player;if(!acting||moving||!lakeEdge(g.world,p)||p.thirst>=99.5){p.drinking=0;return false;}p.progress=0;p.drinking+=dt;if(p.drinking>=1.4){p.drinking=0;p.thirst=100;feedback(g,'Fresh lake water. Thirst refilled.','#83b3c9');g.audio.play('pickup');}return true;}
export function updateSurvival(g,dt){if(g.messageTime<=0&&g.survivalMessages?.length)g.toast(g.survivalMessages.shift());const p=g.player,w=g.world,ph=phase(g.time),s=p.statuses;
 for(const id of Object.keys(s)){s[id]=Math.max(0,s[id]-dt);if(!s[id]){delete s[id];feedback(g,EFFECTS[id].name+' ended.',EFFECTS[id].color);}}
 const shelter=w.shelter&&dist(p,{x:w.camp.x-105,y:w.camp.y-35})<86,fire=w.camp.lit&&dist(p,w.camp)<150,warm=buildingWarm(w,p)||fire||shelter||p.torchOn||!!s.warming,cold=!warm&&(w.rain||ph.night);
 p.coldExposure=cold?p.coldExposure+dt:0;if(warm)clearEffect(g,'chilled','Chill cleared. Warm and sheltered.');else if(p.coldExposure>10)startEffect(g,'chilled',20,(w.rain?'Rain':'Night air')+' caused chill. Fire, torch, shelter or warm food clears it.');
 return{warm,cold,hot:!ph.night&&!w.rain&&ph.part>.25&&ph.part<.75,stamina:(s.chilled?.65:1)*(s.vigor?1.4:1),warmthLoss:(s.chilled?1.35:1)*(s.warming?.3:1)*(isEvent(g,'heavyStorm')?1.45:1),health:(s.remedy?3:0)-(s.bleeding?.35:0)-(s.poison?.3:0),staminaLoss:s.poison?2:0};
}
export const statusSnapshot=p=>Object.fromEntries(Object.entries(p.statuses).map(([id,seconds])=>[id,{name:EFFECTS[id].name,seconds}]));
