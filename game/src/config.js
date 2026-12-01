export const WORLD=2800, DAY=90, NIGHT=45, CYCLE=DAY+NIGHT;
export const COLORS={ink:'#172d2b',panel:'#192c2bed',edge:'#73816a',paper:'#ecdfb4',muted:'#a8b197',gold:'#efbd62',red:'#d47765',green:'#8eaf70',blue:'#83b3ac'};
// The first five recipe indices and hotkeys are part of the original controls.
export const RECIPES=[
{id:'axe',name:'Flint axe',category:'Tools',tier:1,sub:'Chop faster. Strike harder.',cost:{wood:5,stone:3},key:'1'},
{id:'torch',name:'Pitch torch',category:'Tools',tier:1,sub:'Warmth. Light. Safer nights.',cost:{wood:4,stone:1},key:'2'},
{id:'shelter',name:'Rain shelter',category:'Camp',tier:1,sub:'Rest, heal & protect your fire',cost:{wood:14,stone:5},key:'3'},
{id:'food',name:'Roasted berries',category:'Food',tier:1,sub:'3 berries → 48 hunger',cost:{berries:3},key:'4'},
{id:'pyre',name:'Signal Tower',category:'Camp',tier:3,sub:'Chapter Three · prepare a beacon for rescue',cost:{wood:28,stone:16,ingots:4,relics:3},requires:['workbench','furnace'],key:'5'},
{id:'stoneSpear',name:'Stone Spear',category:'Weapons',tier:1,sub:'28 damage · longest early melee reach.',cost:{wood:5,stone:4}},
{id:'bow',name:'Hunting Bow',category:'Weapons',tier:2,sub:'Aim at the nearest foe · consumes arrows.',cost:{wood:10,hide:3},requires:['workbench']},
{id:'arrows',name:'Arrows ×12',category:'Weapons',tier:2,sub:'A bundle of twelve stone-tipped arrows.',cost:{wood:3,stone:2},count:12,requires:['workbench']},
{id:'leatherArmor',name:'Leather Armor',category:'Armor',tier:2,sub:'Hide padding absorbs 15% of each hit.',cost:{hide:6,wood:2},requires:['workbench']},
{id:'ironAxe',name:'Iron Axe',category:'Tools',tier:3,sub:'65 damage · fells trees in a few strokes.',cost:{ingots:5,wood:5},requires:['workbench','furnace']},
{id:'ironSpear',name:'Iron Spear',category:'Weapons',tier:3,sub:'56 damage · the longest melee reach.',cost:{ingots:4,wood:6},requires:['workbench','furnace']},
{id:'ironArmor',name:'Iron Armor',category:'Armor',tier:3,sub:'Forged plates absorb 32% of each hit.',cost:{ingots:8,hide:3},requires:['workbench','furnace']},
{id:'ancientBlade',name:'Ancient Blade',category:'Weapons',tier:4,sub:'95 damage · relic-forged cutting power.',cost:{relics:7,ingots:6,wood:3},requires:['workbench','furnace']},
{id:'ancientArmor',name:'Ancient Armor',category:'Armor',tier:4,sub:'Relic warding absorbs 48% of each hit.',cost:{relics:8,ingots:8,hide:4},requires:['workbench','furnace']},
{id:'workbench',name:'Workbench',category:'Camp',tier:1,sub:'Unlocks tier 2–4 equipment and facilities.',cost:{wood:10,stone:4},facility:true},
{id:'furnace',name:'Furnace',category:'Camp',tier:2,sub:'E nearby: 2 iron ore + 1 wood → 1 ingot.',cost:{wood:8,stone:14},requires:['workbench'],facility:true},
{id:'cookingStation',name:'Cooking Station',category:'Camp',tier:2,sub:'A hearth for hearty meals and berry stews.',cost:{wood:9,stone:6},requires:['workbench'],facility:true},
{id:'chest',name:'Storage Chest',category:'Camp',tier:2,sub:'Store resources safely; E opens your stash.',cost:{wood:12,stone:2},requires:['workbench'],facility:true},
{id:'repairStation',name:'Repair Station',category:'Camp',tier:2,sub:'E repairs equipped gear for 2 wood + 2 stone.',cost:{wood:10,stone:8,ingots:2},requires:['workbench'],facility:true},
{id:'heartyMeal',name:'Hearty Meal',category:'Food',tier:2,sub:'A cooked feast · 80 hunger · stamina & warmth for 60s.',cost:{food:1,herbs:2},requires:['workbench','cookingStation']},
{id:'berryStew',name:'Berry Stew',category:'Food',tier:2,sub:'Slow-cooked berries · 68 hunger · warming for 60s.',cost:{berries:5,herbs:1},requires:['workbench','cookingStation']},
{id:'bandage',name:'Bandage',category:'Food',tier:1,sub:'Stops bleeding · N or tap Bandage.',cost:{herbs:2},campOnly:true},
{id:'antidote',name:'Antidote',category:'Food',tier:1,sub:'Cures swamp poison · V or tap Antidote.',cost:{herbs:2,medicine:1},campOnly:true},
{id:'herbalRemedy',name:'Herbal Remedy',category:'Food',tier:1,sub:'Heals 30 health over 10s · H or tap Remedy.',cost:{herbs:2,medicine:1},campOnly:true},
{id:'ingots',name:'Smelt Iron Ingot',category:'Tools',tier:2,sub:'Refine raw iron for the forge.',cost:{iron:2,wood:1},requires:['workbench','furnace']}
];
export const RESOURCE_NAMES={bandage:'bandages',antidote:'antidotes',herbalRemedy:'herbal remedies',medicine:'medicinal plants',iron:'iron ore',ingots:'iron ingots',relics:'relic shards',hide:'hide',arrows:'arrows',heartyMeal:'hearty meals',berryStew:'berry stew'};
export const resourceName=k=>RESOURCE_NAMES[k]||k;
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function rng(seed){let a=2166136261;for(const c of String(seed))a=Math.imul(a^c.charCodeAt(0),16777619);return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
export function phase(time){const t=time%CYCLE;return{day:Math.floor(time/CYCLE)+1,night:t>=DAY,part:t<DAY?t/DAY:(t-DAY)/NIGHT,fullDays:Math.floor(time/CYCLE)};}
