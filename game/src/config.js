export const WORLD=2800, DAY=90, NIGHT=45, CYCLE=DAY+NIGHT;
export const COLORS={ink:'#172d2b',panel:'#192c2bed',edge:'#73816a',paper:'#ecdfb4',muted:'#a8b197',gold:'#efbd62',red:'#d47765',green:'#8eaf70',blue:'#83b3ac'};
export const RECIPES=[
{id:'axe',name:'Flint axe',sub:'Chop faster. Strike harder.',cost:{wood:5,stone:3},key:'1'},
{id:'torch',name:'Pitch torch',sub:'Warmth. Light. Safer nights.',cost:{wood:4,stone:1},key:'2'},
{id:'shelter',name:'Rain shelter',sub:'Rest, heal & protect your fire',cost:{wood:14,stone:5},key:'3'},
{id:'food',name:'Roasted berries',sub:'3 berries → 48 hunger',cost:{berries:3},key:'4'},
{id:'pyre',name:'Signal Pyre',sub:'Light after five full days',cost:{wood:40,stone:22},key:'5'}];
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function rng(seed){let a=2166136261;for(const c of String(seed))a=Math.imul(a^c.charCodeAt(0),16777619);return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
export function phase(time){const t=time%CYCLE;return{day:Math.floor(time/CYCLE)+1,night:t>=DAY,part:t<DAY?t/DAY:(t-DAY)/NIGHT,fullDays:Math.floor(time/CYCLE)};}
