import {dist} from './config.js';
import {strikeEnemy} from './creatures.js';
// Durability is measured in successful hits, not frames or seconds.
export const GEAR={
 axe:{name:'Flint axe',slot:'weapon',damage:38,reach:88,cooldown:.48,chop:.65,durability:400,tier:1},
 stoneSpear:{name:'Stone Spear',slot:'weapon',damage:28,reach:132,cooldown:.48,durability:450,tier:1},
 bow:{name:'Hunting Bow',slot:'weapon',damage:32,reach:460,cooldown:.65,durability:480,tier:2,ranged:true},
 ironAxe:{name:'Iron Axe',slot:'weapon',damage:65,reach:98,cooldown:.45,chop:.27,durability:650,tier:3},
 ironSpear:{name:'Iron Spear',slot:'weapon',damage:56,reach:150,cooldown:.5,durability:650,tier:3},
 ancientBlade:{name:'Ancient Blade',slot:'weapon',damage:95,reach:112,cooldown:.4,durability:900,tier:4},
 leatherArmor:{name:'Leather Armor',slot:'armor',reduction:.15,durability:300,tier:2},
 ironArmor:{name:'Iron Armor',slot:'armor',reduction:.32,durability:500,tier:3},
 ancientArmor:{name:'Ancient Armor',slot:'armor',reduction:.48,durability:750,tier:4}
};
export const HANDS={name:'Bare hands',damage:18,reach:70,cooldown:.38};
export const ownsAxe=p=>!!(p.inv.axe||p.inv.ironAxe);
export const weapon=p=>GEAR[p.equipment.weapon]||HANDS;
export function equip(g,id){const p=g.player,s=GEAR[id];if(!s||!p.gear[id]||!p.inv[id])return;p.equipment[s.slot]=id;g.audio.play('pickup');g.toast(s.name+' equipped.');}
export function giveGear(g,id){const p=g.player,s=GEAR[id];p.inv[id]=1;p.gear[id]={durability:s.durability};if(!p.equipment[s.slot])equip(g,id);else{g.equipOffer=id;g.toast(s.name+' crafted. R to equip, or choose it in crafting.');}}
export function wear(g,id,n=1){const p=g.player,item=p.gear[id];if(!item)return;item.durability=Math.max(0,item.durability-n);if(!item.durability){p.inv[id]=0;delete p.gear[id];if(p.equipment[GEAR[id].slot]===id)p.equipment[GEAR[id].slot]=null;if(id==='axe')p.axe=false;if(g.equipOffer===id)g.equipOffer=null;g.audio.play('chop');g.toast(GEAR[id].name+' broke! Craft a replacement or equip another item.');}}
export function absorb(g,damage){const p=g.player,id=p.equipment.armor,s=GEAR[id];if(!s)return damage;wear(g,id);return Math.max(1,Math.round(damage*(1-s.reduction)));}
export function attackEnemy(g,enemy){const p=g.player,s=weapon(p);if(p.attack>0||p.stamina<10)return;if(s.ranged&&!p.inv.arrows){if(g.eatCooldown<=0){g.toast('No arrows. Craft a bundle at the workbench.');g.eatCooldown=1;}return;}p.attack=s.cooldown;p.stamina-=10;g.audio.play('swing:'+(p.equipment.weapon||'hands'));p.face=Math.sign(enemy.x-p.x)||p.face;
 if(s.ranged){const d=dist(p,enemy)||1;p.inv.arrows--;g.projectiles.push({x:p.x,y:p.y,vx:(enemy.x-p.x)/d*540,vy:(enemy.y-p.y)/d*540,life:s.reach/540,damage:s.damage,gear:p.equipment.weapon});g.audio.play('arrow');}
 else{strikeEnemy(g,enemy,s.damage);wear(g,p.equipment.weapon);}
}
export function updateArrows(g,dt){for(const a of g.projectiles){const x=a.x,y=a.y;a.x+=a.vx*dt;a.y+=a.vy*dt;a.life-=dt;const dx=a.x-x,dy=a.y-y,l=dx*dx+dy*dy;const hit=g.wolves.find(v=>{if(v.hp<=0)return false;const t=Math.max(0,Math.min(1,((v.x-x)*dx+(v.y-y)*dy)/(l||1)));return Math.hypot(v.x-x-dx*t,v.y-y-dy*t)<24;});if(hit){strikeEnemy(g,hit,a.damage);wear(g,a.gear);a.life=0;}}g.projectiles=g.projectiles.filter(a=>a.life>0);}
export function cycleWeapon(g){const ids=Object.keys(GEAR).filter(id=>GEAR[id].slot==='weapon'&&g.player.inv[id]);if(!ids.length){g.toast('Craft a weapon at camp first.');return;}equip(g,ids[(ids.indexOf(g.player.equipment.weapon)+1)%ids.length]);}
