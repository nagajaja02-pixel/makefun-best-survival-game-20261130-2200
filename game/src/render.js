import {drawEventWorld,drawEventSky,isEvent} from './events.js';
import {BUILDINGS,placementPoint,placementReason} from './building.js';
import {COLORS,phase,dist} from './config.js';
import {ENEMIES} from './creatures.js';
import {GEAR} from './equipment.js';
import {FACILITIES} from './facilities.js';
export function text(c,str,x,y,size=16,color=COLORS.paper,align='left',font='monospace'){c.fillStyle=color;c.font=`${size}px ${font}`;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y);}
export function poly(c,points,fill,stroke='#233d32',line=3){c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.lineJoin='round';c.stroke();}}
export function ellipse(c,x,y,rx,ry,fill,stroke=null,line=2){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke();}}
export function panel(c,x,y,w,h,alpha=1){c.save();c.globalAlpha=alpha;c.fillStyle=COLORS.panel;c.beginPath();c.roundRect(x,y,w,h,9);c.fill();c.strokeStyle='#91a18160';c.lineWidth=1;c.stroke();c.strokeStyle='#c2b78930';c.strokeRect(x+5,y+5,w-10,h-10);c.restore();}
function line(c,x,y,xx,yy,color,width=2){c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke();}
function shadow(c,x,y,rx=30,ry=12){ellipse(c,x+7,y+5,rx,ry,'#122e284b');}
export function tree(c,n,t,active){const {x,y}=n,s=n.size;c.save();c.translate(x,y);c.scale(s,s);shadow(c,0,0,39,15);if(n.stock<=0){poly(c,[[-15,0],[-13,-20],[12,-20],[16,2]],'#936b42');ellipse(c,0,-20,13,6,'#c5a777','#514c34');c.restore();return;}
 const sway=Math.sin(t*1.2+n.x)*1.2+(active?Math.sin(t*35)*2:0);poly(c,[[-12,3],[-7,-65],[8,-68],[13,3],[24,9],[4,5],[-2,13],[-7,5],[-23,9]],'#70583c','#304333',3);line(c,-1,-5,1,-49,'#b28950',3);c.translate(sway,0);
 const pine=n.variant>.55;
 if(pine){poly(c,[[0,-151],[-27,-112],[-15,-113],[-41,-76],[-27,-79],[-53,-37],[-12,-29],[0,-33],[15,-27],[52,-39],[27,-77],[39,-75],[16,-113],[29,-108]],'#294f3c','#203d31',3);poly(c,[[0,-146],[-21,-114],[-9,-115],[-33,-79],[-18,-82],[-42,-42],[-10,-37],[0,-45]],'#426b48',null);line(c,5,-125,15,-111,'#5d7950',3);line(c,12,-79,28,-53,'#527247',3);}
 else{const shapes=[[-27,-67,35,32,'#3e6644'],[26,-75,37,34,'#355d40'],[-25,-103,36,32,'#527a4b'],[17,-112,35,35,'#496e42'],[-4,-135,28,25,'#66864f']];for(const [a,b,rx,ry,col]of shapes){poly(c,[[a-rx,b],[a-rx*.8,b-ry*.65],[a-rx*.25,b-ry],[a+rx*.5,b-ry*.85],[a+rx,b-ry*.2],[a+rx*.85,b+ry*.6],[a+rx*.2,b+ry],[a-rx*.65,b+ry*.8]],col,'#2b4a35',2);}line(c,-29,-112,-13,-120,'#91a16a',3);line(c,10,-142,23,-135,'#8e9c62',3);line(c,-47,-74,-32,-82,'#789159',3);}
 c.restore();}
function rock(c,n){c.save();c.translate(n.x,n.y);c.scale(n.size,n.size);shadow(c,0,0,33,13);if(n.stock<=0){poly(c,[[-13,0],[-8,-10],[5,-12],[15,2]],'#82948b','#3c574c');c.restore();return;}poly(c,[[-34,0],[-30,-27],[-10,-47],[15,-46],[34,-22],[31,0],[3,8]],'#82978e','#344e45',3);poly(c,[[-30,-27],[-10,-47],[15,-46],[3,-21]],'#a5b3a0',null);poly(c,[[3,-21],[15,-46],[34,-22],[31,0],[4,7]],'#607b74',null);line(c,-21,-8,-9,-23,'#b4bda5',2);line(c,8,-18,17,-10,'#3a5b54',2);c.restore();}
function bush(c,n,t){c.save();c.translate(n.x,n.y);shadow(c,0,0,28,10);if(n.stock<=0){line(c,-10,1,-5,-20,'#6e7949',3);line(c,5,0,12,-18,'#6e7949',3);c.restore();return;}for(const[a,b,s]of[[-18,-14,16],[0,-25,20],[20,-17,17],[0,-6,19]])ellipse(c,a,b,s,s*.8,'#597348','#304f39',2);for(let i=0;i<8;i++){let a=i*2.4;ellipse(c,Math.sin(a)*23,-16+Math.cos(a)*13,4.2,4.2,'#bd6975','#633f4a',1);ellipse(c,Math.sin(a)*23-1,-18+Math.cos(a)*13,1.2,1.2,'#edb5a3');}c.restore();}
function resourceNode(c,n){
 if(n.type==='iron'){rock(c,n);if(n.stock>0)for(let j=0;j<4;j++)line(c,n.x-21+j*12,n.y-17-j%2*12,n.x-13+j*12,n.y-27-j%2*12,'#ca9268',4);return;}
 c.save();c.translate(n.x,n.y);shadow(c,0,0,24,9);
 if(n.type==='relic'){
  ellipse(c,0,0,28,13,'#6c7060','#555e51');
  if(n.stock>0){poly(c,[[-20,-2],[-12,-27],[0,-20],[4,-3]],'#c3c0a4','#535f59');poly(c,[[7,0],[10,-19],[24,-27],[23,-3]],'#a9b6a9','#535f59');line(c,-11,-19,-7,-9,'#91d3bc',3);line(c,13,-10,20,-15,'#91d3bc',3);}
 }else{
  for(let j=0;j<5;j++){const x=(j-2)*9,y=-14-(j%3)*9;line(c,0,1,x,y,'#799564',2);if(n.stock>0){ellipse(c,x-4,y,7,3,n.type==='medicine'?'#95bdb0':'#8fab69','#3c5e49',1);ellipse(c,x+3,y-5,6,3,'#769b78');if(n.type==='medicine'){ellipse(c,x,y-10,5,4,'#d6b3da','#775c82',1);ellipse(c,x,y-10,2,2,'#efe3a4');}}}
 }
 c.restore();
}
function landmark(c,l,t){
 if(l.type==='shrine'){shrine(c,{shrine:l},t);return;}
 const {x,y}=l;c.save();c.translate(x,y);shadow(c,0,0,72,24);ellipse(c,0,0,83,39,'#9a91744a');
 if(l.type==='campsite'){
  ellipse(c,-14,0,32,16,'#454d43','#788173',4);for(let j=0;j<8;j++){const a=j*Math.PI/4;ellipse(c,-14+Math.cos(a)*32,Math.sin(a)*16,7,5,'#a2a18a','#4a5b4a');}line(c,-30,0,3,-3,'#4b4035',6);line(c,-24,-7,-4,6,'#666153',5);
  poly(c,[[34,-11],[64,-6],[60,12],[30,7]],'#8d9c83','#3e5144');line(c,37,-6,58,-2,'#c3c2a0',3);ellipse(c,-48,17,10,6,'#b39a6b','#4a5544');
 }else if(l.type==='tower'){
  for(const dx of[-38,35]){poly(c,[[dx-8,9],[dx-6,-94],[dx+5,-101],[dx+9,9]],'#777e72','#3b5048',3);line(c,dx-9,-35,dx+7,-41,'#b4b49a',2);}
  line(c,-34,-15,32,-76,'#746249',7);line(c,-35,-80,32,-25,'#8a7656',6);poly(c,[[-50,-97],[-40,-117],[-16,-112],[-12,-132],[6,-128],[13,-111],[47,-110],[48,-92]],'#9a9c83','#40564c',3);line(c,-53,22,-18,3,'#9c8c68',7);
 }else if(l.type==='cave'){
  poly(c,[[-82,12],[-71,-39],[-42,-81],[-4,-96],[43,-77],[77,-33],[82,13]],'#7d8981','#3c524b',4);poly(c,[[-70,-39],[-42,-81],[-4,-96],[6,-60]],'#a4aa97',null);ellipse(c,5,-12,36,43,'#243b39','#53665d',6);ellipse(c,6,-7,25,31,'#172c2b');line(c,-54,-20,-38,-43,'#b1b09b',3);
 }else if(l.type==='cabin'){
  poly(c,[[-52,7],[-52,-57],[45,-57],[45,9]],'#92784f','#3a4f3f',3);for(let j=0;j<5;j++)line(c,-49,-48+j*12,43,-48+j*12,'#5a573e',2);poly(c,[[-67,-55],[-15,-104],[59,-61],[49,-48],[-15,-82],[-56,-43]],'#65705a','#354b3e',4);poly(c,[[-14,9],[-14,-39],[8,-39],[8,9]],'#293f35','#b39b6a');poly(c,[[21,-37],[37,-37],[37,-20],[21,-20]],'#243e38','#bba577');line(c,-25,-94,-7,-91,'#a3a481',3);
 }else{
  poly(c,[[-35,8],[-35,-28],[31,-28],[35,9]],'#a48a55','#40513b',3);poly(c,[[-35,-28],[-21,-42],[40,-39],[31,-28]],'#c1a66b','#4c5b3e');for(const dx of[-22,18])line(c,dx,-30,dx,8,'#626e59',5);line(c,-32,-10,30,-10,'#726443',2);ellipse(c,-1,-10,5,5,'#dec487','#526047');
 }
 c.restore();
}
export function flame(c,x,y,s,t){c.save();c.translate(x,y);c.scale(s,s);const sw=Math.sin(t*9)*4;poly(c,[[0,3],[-15,-6],[-14,-20],[-8,-29],[-6,-17],[sw,-47],[8,-31],[12,-32],[17,-15],[14,-3]],'#dd7138',null);poly(c,[[0,0],[-9,-10],[-4,-24],[0,-17],[4+sw*.3,-34],[10,-12],[8,-4]],'#f8bf58',null);poly(c,[[-2,0],[-5,-8],[1,-19],[5,-7],[4,0]],'#ffe7a1',null);c.restore();}
function camp(c,w,t){const {x,y}=w.camp;shadow(c,x,y,52,20);ellipse(c,x,y,49,24,'#6d7150','#53664a');ellipse(c,x,y,34,17,'#424b37');for(let i=0;i<10;i++){const a=i/10*Math.PI*2;ellipse(c,x+Math.cos(a)*39,y+Math.sin(a)*17,8,5,'#9b9e85','#4a604c',2);}line(c,x-20,y+7,x+19,y-10,'#523f2f',10);line(c,x-17,y-11,x+22,y+7,'#8f6a3b',9);if(w.camp.lit){const glow=c.createRadialGradient(x,y-10,2,x,y,95);glow.addColorStop(0,'#f4b64c38');glow.addColorStop(1,'#f4b64c00');c.fillStyle=glow;c.fillRect(x-95,y-105,190,200);flame(c,x,y-5,1.05,t);for(let i=0;i<9;i++){const age=(t*.4+i*.17)%1;ellipse(c,x+Math.sin(i*7+age*5)*15,y-20-age*65,1.6*(1-age),2.5*(1-age),'#ffd27d');}}}
function shelter(c,w){if(!w.shelter)return;const x=w.camp.x-120,y=w.camp.y-50;shadow(c,x,y+10,77,23);poly(c,[[x-72,y+7],[x-10,y-101],[x+79,y-17],[x+58,y+28]],'#a88751','#3e4a32',4);poly(c,[[x-72,y+7],[x-10,y-101],[x+16,y+18]],'#d5bc7c','#4d5137',3);poly(c,[[x-56,y+7],[x-13,y-72],[x+1,y+14]],'#35473a','#756b43');poly(c,[[x-10,y-101],[x+79,y-17],[x+58,y+28],[x+16,y+18]],'#ad8f57','#535439');line(c,x-10,y-90,x+60,y-18,'#d1b87a',3);line(c,x-70,y+7,x-85,y+30,'#b7ac79',2);line(c,x+78,y-17,x+95,y+13,'#b7ac79',2);line(c,x-85,y+25,x-85,y+36,'#5d4b35',4);line(c,x+95,y+8,x+95,y+20,'#5d4b35',4);}
function shrine(c,w,t){const{x,y}=w.shrine;shadow(c,x,y,65,25);for(const dx of[-46,38]){poly(c,[[x+dx-12,y],[x+dx-12,y-77],[x+dx+12,y-80],[x+dx+13,y+2]],'#7b8a75','#385749',3);line(c,x+dx-5,y-55,x+dx+5,y-44,'#aac5a0',3);}poly(c,[[x-60,y-78],[x-38,y-105],[x+19,y-108],[x+55,y-86],[x+48,y-72]],'#8c9a7d','#3a5747',3);ellipse(c,x,y-36,9,16,'#88bcaa88');poly(c,[[x-38,y+11],[x+18,y+8],[x+49,y+27],[x-49,y+29]],'#6a8069','#345447');}
function pyre(c,g,t){if(!g.world.pyre)return;const{x,y}=g.pyrePos;shadow(c,x,y,65,26);ellipse(c,x,y,60,23,'#90927a','#445b4b',3);for(let j=0;j<5;j++){line(c,x-41+j*4,y-j*13,x+41-j*4,y-j*13-7,j%2?'#ae8050':'#775c3a',12);line(c,x-35+j*3,y-j*13-8,x+35-j*3,y-j*13+1,'#4b4933',3);}if(g.world.pyreLit){flame(c,x,y-45,2.6,t);for(let j=0;j<22;j++){let a=(t*.2+j*.17)%1;ellipse(c,x+Math.sin(j*8+a*5)*33,y-60-a*200,2*(1-a),4*(1-a),'#ffce71');}}else{text(c,'SIGNAL TOWER',x,y+43,10,'#e6d7ac','center');}}
function human(c,p,t){c.save();c.translate(p.x,p.y);if(p.statuses.chilled)c.translate(Math.sin(t*28)*.9,0);if(p.statuses.poison)ellipse(c,0,-24,23,30,'#a7c96a22');const walk=Math.sin(p.walk)*3;shadow(c,0,0,17,8);if(p.invuln>0&&Math.sin(t*35)>0)c.globalAlpha=.45;line(c,-7,-2,-8,-13-walk,'#293b35',7);line(c,7,-2,7,-13+walk,'#293b35',7);ellipse(c,-8,0,6,3,'#533f32');ellipse(c,8,0,6,3,'#533f32');poly(c,[[-13,-13],[-16,-38],[-9,-47],[10,-47],[16,-34],[12,-12]],'#b97543','#303e31',3);poly(c,[[-13,-39],[-19,-23],[-16,-13],[-8,-17],[-8,-37]],'#567164','#2b473d',2);poly(c,[[-6,-42],[4,-42],[9,-12],[-6,-13]],'#d3a15e',null);line(c,-6,-15,10,-15,'#5d4b36',4);ellipse(c,0,-54,12,13,'#dcb58a','#3a4433',2);poly(c,[[-14,-58],[-10,-69],[6,-71],[14,-61],[8,-59],[-9,-60]],'#43685a','#293f34',2);line(c,-15,-58,16,-59,'#6f8c66',4);ellipse(c,5,-52,1.5,1.5,'#263a30');poly(c,[[-4,-43],[10,-43],[12,-37],[0,-37]],'#e9c777',null);
 const armor=GEAR[p.equipment.armor];if(armor){const col=armor.tier===4?'#9ac7b7':armor.tier===3?'#9eaaa5':'#92704b';poly(c,[[-12,-39],[-6,-44],[7,-44],[13,-37],[10,-17],[-10,-17]],col,'#314b42',2);line(c,0,-39,0,-19,'#d6ce9a',2);}
 if(p.torchOn){line(c,18,-24,27,-62,'#7a5936',5);flame(c,27,-63,.56,t);ellipse(c,18,-25,5,5,'#dcb58a');}
 if(p.equipment.weapon){c.save();c.translate(p.torchOn?-22:22,-28);c.rotate(p.progress>0||p.attack>0?Math.sin(t*17)*.55:-.25);gearIcon(c,p.equipment.weapon,0,-10,.85);c.restore();}else if(p.attack>0){line(c,12,-29,29,-31,'#b97543',7);ellipse(c,32,-32,6,6,'#dcb58a','#3a4433',2);}c.restore();}
export function gearIcon(c,id,x,y,scale=1){const s=GEAR[id];if(!s)return;c.save();c.translate(x,y);c.scale(scale,scale);const metal=s.tier===4?'#9fe0ca':s.tier===3?'#b4c1bd':'#b9b99d';
 if(s.slot==='armor'){poly(c,[[-15,-12],[-7,-21],[6,-21],[16,-12],[11,-3],[8,-9],[10,17],[-11,17],[-8,-9],[-12,-3]],s.tier===2?'#a18157':metal,'#3b5146',2);line(c,0,-14,0,14,'#dfcc8a',2);}
 else if(s.ranged){c.beginPath();c.arc(-8,0,24,-1.2,1.2);c.strokeStyle='#c4a06a';c.lineWidth=4;c.stroke();line(c,1,-22,1,22,'#ded4a8',1.5);line(c,-12,0,18,0,'#b1b7a0',2);poly(c,[[18,0],[11,-4],[11,4]],metal,null);}
 else if(id.toLowerCase().includes('spear')){line(c,-9,27,7,-24,'#c5a36d',4);poly(c,[[5,-19],[7,-38],[15,-25],[11,-17]],metal,'#465b50',2);}
 else if(id==='ancientBlade'){line(c,0,22,0,8,'#c6a66b',5);line(c,-9,8,9,8,'#d4b16d',4);poly(c,[[-4,6],[-6,-23],[0,-34],[6,-23],[4,6]],metal,'#405d52',2);line(c,0,-23,0,0,'#d4f0d1',2);}
 else{line(c,-3,24,1,-22,'#c4a269',4);poly(c,[[0,-23],[21,-29],[23,-12],[2,-13]],metal,'#4f6557',2);}c.restore();}
function facility(c,f,t){const {x,y}=f;c.save();c.translate(x,y);shadow(c,0,0,47,17);ellipse(c,0,2,50,22,'#a49a6b66');
 if(f.kind==='furnace'){poly(c,[[-32,6],[-32,-39],[-20,-64],[19,-64],[32,-39],[32,6]],'#839286','#3d554a',3);poly(c,[[4,-61],[4,-86],[22,-86],[22,-51]],'#748279','#3d554a',3);for(const yy of[-48,-30,-12])line(c,-27,yy,27,yy,'#b6b69b',2);ellipse(c,0,-14,17,21,'#283f35','#bcc1a0',3);flame(c,0,2,.55,t);}
 else if(f.kind==='cookingStation'){for(const xx of[-30,30])line(c,xx,4,xx,-55,'#826746',6);line(c,-34,-55,34,-55,'#b29b68',5);line(c,0,-53,0,-35,'#4b5243',2);flame(c,0,3,.6,t);ellipse(c,0,-20,23,15,'#3b534c','#a8b39b',3);ellipse(c,0,-28,22,7,'#9f9a68','#c7c49d',2);for(let j=0;j<3;j++)ellipse(c,Math.sin(t+j*3)*7,-48-j*9,5,3,'#d4d1ad44');}
 else if(f.kind==='chest'){poly(c,[[-35,6],[-35,-27],[33,-27],[35,6]],'#9e7c4c','#3f513e',3);poly(c,[[-35,-27],[-22,-43],[39,-40],[33,-27]],'#ceb17a','#4e5c42',3);for(const xx of[-22,21])line(c,xx,-28,xx,6,'#697c6b',5);poly(c,[[-5,-22],[5,-22],[5,-9],[-5,-9]],'#e1c580','#5c664d',2);}
 else{for(const xx of[-32,32])line(c,xx,8,xx,-32,'#756344',7);poly(c,[[-43,-31],[-35,-46],[41,-46],[46,-30]],'#b89a66','#425440',3);line(c,-36,-26,36,-26,'#6a6243',4);if(f.kind==='repairStation'){poly(c,[[-18,-47],[-23,-59],[17,-59],[27,-53],[7,-48],[5,-41],[-11,-41]],'#9caaa1','#3f594e',2);line(c,19,-45,26,-67,'#c0a16b',4);line(c,19,-66,33,-61,'#9caaa1',7);}else{line(c,-23,-49,13,-54,'#d4bb7f',4);poly(c,[[5,-56],[17,-67],[24,-63],[15,-51]],'#aebbb0','#49604e',2);ellipse(c,-23,-54,9,5,'#947348','#505b3e');}}
 text(c,(f.cache?'Storage Cache':FACILITIES[f.kind].name).toUpperCase(),0,28,9,'#e4d6a6','center');c.restore();}

function structure(c,s,t){
 if(s.kind==='fieldCampfire'){camp(c,{camp:s},t);if(s.relight>0)text(c,'Relighting '+Math.floor(s.relight/1.2*100)+'%',s.x,s.y-80,11,'#efbd62','center');return;}
 if(s.kind==='advancedShelter'){c.save();c.translate(s.x,s.y);c.scale(1.15,1.12);shelter(c,{shelter:true,camp:{x:120,y:50}});line(c,-55,14,48,14,'#615039',8);poly(c,[[-43,11],[-40,-5],[14,-4],[17,12]],'#829683','#3c5244',2);for(const x of[-69,66])line(c,x,12,x,-29,'#b09b65',5);c.restore();return;}
 if(s.kind==='storageCache'){facility(c,{...s,kind:'chest',cache:true},t);return;}
 c.save();c.translate(s.x,s.y);shadow(c,0,0,s.kind==='woodenWall'?52:32,14);
 if(s.kind==='woodenWall'){for(const x of[-40,-20,0,20,40]){poly(c,[[x-9,16],[x-9,-43],[x,-57],[x+9,-43],[x+9,16]],x%40?'#b59460':'#9b784b','#3d4c36',3);line(c,x-3,-35,x-3,10,'#c4aa70',2);}for(const y of[-21,3])line(c,-48,y,48,y,'#62523a',7);for(const x of[-38,38])for(const y of[-21,3])ellipse(c,x,y,3,3,'#bbc0a1','#405447',1);}
 else if(s.kind==='spikeTrap'){ellipse(c,0,0,31,20,'#6f6b45','#43543b',2);for(const y of[-6,10])for(const x of[-20,0,20])poly(c,[[x-7,y+4],[x,y-23],[x+7,y+4]],'#c5ad77','#4b543a',2);line(c,-28,6,28,6,'#8c7149',4);}
 c.restore();
}
function buildingGhost(c,g){if(!g.building||!g.buildKind)return;const p=placementPoint(g),reason=placementReason(g,g.buildKind,p),col=reason?'#ef877b':'#a5e499',r=BUILDINGS[g.buildKind].radius;c.save();c.globalAlpha=.5;structure(c,{...p,kind:g.buildKind,lit:true,hits:6},g.anim);c.globalAlpha=.24;ellipse(c,p.x,p.y,r,r,col);c.globalAlpha=.95;c.strokeStyle=col;c.lineWidth=3;c.setLineDash([7,5]);c.beginPath();c.arc(p.x,p.y,r,0,Math.PI*2);c.stroke();c.setLineDash([]);text(c,reason||'Clear · E / click to place',p.x,p.y+r+19,11,col,'center');c.restore();}

function wolf(c,v,t){c.save();c.translate(v.x,v.y);c.scale(v.face||1,1);shadow(c,0,0,25,8);if(v.kind==='alpha'){poly(c,[[-3,-25],[8,-44],[14,-37],[18,-46],[23,-30],[15,-14],[6,-18]],'#dbd7bf','#687873',2);}const step=Math.sin(v.walk)*5;line(c,-15,-9,-17,2+step*.5,'#44565a',5);line(c,10,-9,12,2-step*.5,'#73827b',5);poly(c,[[-23,-14],[-15,-27],[9,-29],[22,-22],[25,-11],[5,-7],[-16,-9]],v.kind==='alpha'?'#354448':'#819189','#344d49',2);poly(c,[[-21,-21],[-36,-28],[-32,-12],[-22,-9]],'#5b7470','#344d49',2);poly(c,[[13,-24],[13,-42],[23,-35],[29,-40],[31,-26],[42,-20],[36,-14],[22,-15]],v.kind==='alpha'?'#4a5357':'#98a49a','#344d49',2);poly(c,[[17,-39],[19,-28],[22,-34]],'#415956',null);ellipse(c,29,-26,2,2,'#efb96b');ellipse(c,39,-21,3,2,'#253c38');c.restore();}
// Each silhouette uses the same outlined earth pigments as the island art.
function beast(c,v,t){
 const bear=v.kind==='bear',step=Math.sin(v.walk)*4;c.save();c.translate(v.x,v.y);c.scale(v.face||1,1);shadow(c,0,0,bear?41:32,12);
 for(const x of [-23,19]){line(c,x,-13,x-2,3+(x<0?step:-step),bear?'#594734':'#584837',bear?12:7);ellipse(c,x-1,3,8,4,'#382f29');}
 ellipse(c,-4,bear?-27:-20,bear?43:35,bear?31:22,bear?'#986d46':'#8e6850','#3d4433',3);
 if(bear){ellipse(c,24,-49,21,24,'#a77c50','#414635',3);ellipse(c,13,-68,8,8,'#775535','#414635');ellipse(c,36,-68,8,8,'#775535','#414635');ellipse(c,37,-39,14,10,'#c3a271','#514b36',2);ellipse(c,44,-42,5,4,'#342e28');line(c,-23,-40,-12,-46,'#bd955e',3);}
 else{poly(c,[[-22,-35],[-11,-44],[4,-42],[15,-31]],'#4a4236','#3d4433',2);poly(c,[[18,-31],[25,-44],[33,-32],[42,-23],[48,-13],[36,-7],[21,-13]],'#a47a58','#443f32',3);ellipse(c,44,-15,9,7,'#c39b76','#574535',2);poly(c,[[32,-10],[36,-21],[38,-9]],'#f0dfab','#7b7657',1);poly(c,[[45,-9],[50,-20],[51,-9]],'#f0dfab','#7b7657',1);line(c,-37,-23,-46,-17,'#5a4838',4);}
 ellipse(c,bear?31:33,bear?-51:-28,2,2,'#ffe0a0');if(!bear&&v.state==='graze'){for(let j=0;j<3;j++){const bob=Math.sin(t*5+j)*2;line(c,37+j*7,6+bob,41+j*7,4+bob,'#b79c69',2);}}c.restore();
}
function guardian(c,v,t){c.save();c.translate(v.x,v.y);shadow(c,0,0,38,14);const step=Math.sin(v.walk)*3,raised=v.state==='windup';
 for(const x of [-17,17])poly(c,[[x-10,0],[x-9,-32],[x+7,-35],[x+12,-2+step]],'#7f918b','#354e4a',3);
 poly(c,[[-31,-34],[-38,-78],[-22,-91],[23,-91],[37,-76],[28,-34],[3,-27]],'#99a89b','#364d47',4);
 poly(c,[[-31,-76],[-21,-87],[0,-85],[-4,-34],[-25,-39]],'#bdc2ac',null);
 for(const x of [-1,1]){const y=raised?-110:-64;poly(c,[[x*31,-79],[x*49,y-5],[x*55,y+29],[x*37,y+34],[x*28,-48]],'#84968c','#354e4a',3);ellipse(c,x*48,y+27,13,12,'#a4af9b','#354e4a',2);}
 poly(c,[[-18,-93],[-22,-116],[-11,-131],[14,-128],[23,-111],[16,-92]],'#b7bca6','#3c534b',3);
 line(c,-13,-110,-5,-110,'#9ff1d4',4);line(c,6,-110,15,-110,'#9ff1d4',4);
 for(const pts of [[[-7,-126],[-2,-118],[-7,-112],[0,-103]],[[18,-84],[7,-69],[16,-61],[3,-43]],[[-25,-65],[-16,-58],[-22,-44]]]){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle='#3e635b';c.lineWidth=3;c.stroke();}
 ellipse(c,0,-66,5,8,'#a0e5c9');c.restore();}
function enemy(c,v,t){const s=ENEMIES[v.kind];if(!s)return;
 if(v.state==='windup'&&v.kind==='guardian'){const a=v.aim||v;c.save();c.strokeStyle='#ffc17a';c.fillStyle='#dd734d44';c.lineWidth=4;c.beginPath();c.ellipse(a.x,a.y,105,105,0,0,Math.PI*2);c.fill();c.stroke();c.beginPath();c.arc(a.x,a.y,105,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-v.timer/s.wind));c.strokeStyle='#fff1ba';c.lineWidth=7;c.stroke();c.restore();}
 if(v.state==='windup'&&v.kind==='boar'&&v.aim){const d=Math.hypot(v.aim.x,v.aim.y)||1;line(c,v.x,v.y,v.x+v.aim.x/d*210,v.y+v.aim.y/d*210,'#edba7066',13);}
 c.save();if(v.state==='dead'){c.globalAlpha=Math.max(0,v.timer/.85);c.translate(v.x,v.y);c.rotate((1-v.timer/.85)*.9);c.scale(1,Math.max(.25,v.timer/.85));c.translate(-v.x,-v.y);}if(v.flash>0)c.filter='brightness(2.8)';
 if(v.kind==='alpha'){c.translate(v.x,v.y);c.scale(1.45,1.45);c.translate(-v.x,-v.y);wolf(c,v,t);}else if(v.kind==='wolf')wolf(c,v,t);else if(v.kind==='guardian')guardian(c,v,t);else beast(c,v,t);c.restore();
 if(v.hp>0&&v.hp<s.hp){const y=v.y-(v.kind==='guardian'?146:v.kind==='bear'?88:v.kind==='alpha'?78:57);c.fillStyle='#172c29';c.fillRect(v.x-26,y,52,7);c.fillStyle=s.boss?'#efbd62':'#d98973';c.fillRect(v.x-25,y+1,50*v.hp/s.hp,5);}
 if(v.hp>0&&v.state==='windup')text(c,'!',v.x,v.y-(v.kind==='guardian'?157:91),21,'#ffe5a0','center');
}
function terrain(c,g){const w=g.world;const t=g.anim;c.fillStyle='#345e5d';c.fillRect(0,0,2800,2800);for(let j=0;j<25;j++){c.strokeStyle=j%2?'#77a29221':'#163f421a';c.lineWidth=2;c.beginPath();c.ellipse(1400,1400,1280+j*15,1195+j*14,0,0,Math.PI*2);c.stroke();}
 poly(c,w.coast.map(p=>[p.x,p.y+12]),'#9a9a66','#335850',18);poly(c,w.coast.map(p=>[p.x,p.y]),'#758355','#c2b785',7);
 c.save();c.beginPath();w.coast.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.clip();
 const dx=w.divideX,dy=w.divideY;
 for(let j=0;j<4;j++){c.fillStyle=w.regions[j].color;c.fillRect(j%2?dx:0,j<2?0:dy,j%2?2800-dx:dx,j<2?dy:2800-dy);}
 // Broad feathered borders soften the meeting of earth and vegetation.
 for(const [x,y,rx,ry,col] of [[dx,dy*.55,65,dy*.42,'#838975'],[dx,dy+(2800-dy)*.55,70,480,'#667950'],[dx*.5,dy,460,60,'#7a805e'],[dx+460,dy,420,60,'#6b7a70'],[1430,1490,210,160,'#8b8b58']])ellipse(c,x,y,rx,ry,col);
 c.restore();
 for(const p of w.pools){if(Math.abs(p.x-g.camera.x)>g.width/g.zoom/2+120||Math.abs(p.y-g.camera.y)>g.height/g.zoom/2+100)continue;ellipse(c,p.x,p.y,p.rx+9,p.ry+7,'#78805a','#414f42',3);ellipse(c,p.x,p.y,p.rx,p.ry,'#293f3d','#8b9762',2);for(let j=0;j<6;j++){const x=p.x+Math.sin(j*9)*p.rx*.75,y=p.y+Math.cos(j*8)*p.ry*.7;ellipse(c,x,y,9,3,'#7c8c5b88');line(c,x-8,y+12,x-10,y-3,'#9b9e68',2);} }
 // Worn walking trails and small, irregular clearings.
 c.strokeStyle='#a79b665a';c.lineWidth=37;c.lineCap='round';c.beginPath();c.moveTo(1390,1550);c.bezierCurveTo(1330,1340,1160,1400,1100,1220);c.bezierCurveTo(1050,1100,1000,1060,905,950);c.stroke();c.lineWidth=29;c.beginPath();c.moveTo(1400,1470);c.bezierCurveTo(1510,1510,1620,1420,1750,1270);c.stroke();
 for(const a of w.grass){if(Math.abs(a.x-g.camera.x)>g.width/g.zoom/2+70||Math.abs(a.y-g.camera.y)>g.height/g.zoom/2+80)continue;if(a.region==='ruins'){if(a.v<.32){poly(c,[[a.x-9,a.y],[a.x-4,a.y-7],[a.x+13,a.y-5],[a.x+10,a.y+5]],'#a4a18b66','#626e6155',1);line(c,a.x,a.y-4,a.x+3,a.y+3,'#55665a88',1);}continue;}if(a.region==='highlands'){if(a.v<.35)poly(c,[[a.x-7,a.y],[a.x,a.y-7],[a.x+10,a.y+2]],'#b2b4a388',null);continue;}if(a.region==='swamp'&&a.v<.4){line(c,a.x,a.y,a.x-3,a.y-18,'#a2a077',2);ellipse(c,a.x-3,a.y-18,2,5,'#5c4b39');continue;}if(a.v<.07){ellipse(c,a.x,a.y,9*a.s+2,4*a.s+1,'#b8b17b50');continue;}if(a.v>.96){ellipse(c,a.x,a.y,2.2,2,'#dcca8a');ellipse(c,a.x+4,a.y-3,1.5,1.5,'#ebe0aa');}else{const col=a.v>.7?'#b2ad6a77':'#3c654a66';line(c,a.x,a.y,a.x-3,a.y-4-a.s*4,col,1.3);line(c,a.x,a.y,a.x+3,a.y-7-a.s*3,col,1.3);}}
 const l=w.lake;ellipse(c,l.x,l.y,l.rx+12,l.ry+10,'#b9ad76','#435e48',4);ellipse(c,l.x,l.y,l.rx,l.ry,'#467e7b','#6c9a8b',5);ellipse(c,l.x+15,l.y,l.rx-23,l.ry-21,'#3d7273');for(let k=0;k<18;k++){const xx=l.x+Math.sin(k*19)*175,yy=l.y+Math.cos(k*13)*105;line(c,xx,yy,xx+18+Math.sin(t+k)*5,yy,'#a0c7b252',2);}for(let k=0;k<12;k++){let a=k*.62;const x=l.x+Math.cos(a)*l.rx,y=l.y+Math.sin(a)*l.ry;line(c,x,y,x-3,y-16,'#526b40',3);line(c,x+4,y,x+7,y-23,'#626f42',2);}
}
function lighting(c,g){const ph=phase(g.time);let darkness=ph.night?.77:ph.part>.87?(ph.part-.87)*2:ph.part<.1?.12*(1-ph.part/.1):0;if(g.mode==='title')darkness=.19;if(g.progression?.cinematic.playing)darkness*=Math.max(0,1-g.progression.cinematic.time/9);if(!darkness)return;const mask=g.lightCanvas;mask.width=g.width;mask.height=g.height;const m=mask.getContext('2d');m.fillStyle=isEvent(g,'bloodMoon')?`rgba(48,12,27,${darkness})`:`rgba(10,22,35,${darkness})`;m.fillRect(0,0,g.width,g.height);m.globalCompositeOperation='destination-out';const glow=(x,y,r)=>{const sx=(x-g.camera.x)*g.zoom+g.width/2,sy=(y-g.camera.y)*g.zoom+g.height/2;const gr=m.createRadialGradient(sx,sy,5,sx,sy,r*g.zoom);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.25,'rgba(0,0,0,.92)');gr.addColorStop(.65,'rgba(0,0,0,.5)');gr.addColorStop(1,'rgba(0,0,0,0)');m.fillStyle=gr;m.beginPath();m.arc(sx,sy,r*g.zoom,0,Math.PI*2);m.fill();};
 if(g.world.camp.lit)glow(g.world.camp.x,g.world.camp.y-15,250+Math.sin(g.anim*7)*5);for(const s of g.world.structures)if(s.kind==='fieldCampfire'&&s.lit)glow(s.x,s.y-15,250);if(g.player.torchOn)glow(g.player.x+24,g.player.y-60,175);if(g.world.pyreLit)glow(g.pyrePos.x,g.pyrePos.y-80,450);if(g.events?.active?.crate){const p=g.events.active.crate;glow(p.x,p.y-40,125);}if(isEvent(g,'ancientAwakening'))for(const v of g.wolves)if(v.kind==='guardian'&&v.hp>0)glow(v.x,v.y-60,100);m.globalCompositeOperation='source-over';c.drawImage(mask,0,0);
 c.save();c.globalCompositeOperation='screen';const amber=(x,y,r)=>{const sx=(x-g.camera.x)*g.zoom+g.width/2,sy=(y-g.camera.y)*g.zoom+g.height/2,gr=c.createRadialGradient(sx,sy,0,sx,sy,r*g.zoom);gr.addColorStop(0,'#f1a54830');gr.addColorStop(1,'#f1a54800');c.fillStyle=gr;c.fillRect(sx-r*g.zoom,sy-r*g.zoom,r*g.zoom*2,r*g.zoom*2);};if(g.world.camp.lit)amber(g.world.camp.x,g.world.camp.y,170);for(const s of g.world.structures)if(s.kind==='fieldCampfire'&&s.lit)amber(s.x,s.y,170);if(g.player.torchOn)amber(g.player.x+24,g.player.y-55,110);if(g.world.pyreLit)amber(g.pyrePos.x,g.pyrePos.y-70,280);c.restore();
 if(ph.night){c.save();for(let j=0;j<65;j++){let x=(j*173.13)%g.width,y=(j*j*31.7)%(g.height*.32);ellipse(c,x,y,.6+(j%3)*.3,.8,'#e5dfb2'+(j%2?'55':'88'));}ellipse(c,g.width*.73,83,21,21,isEvent(g,'bloodMoon')?'#e58779':'#e6dfb2');ellipse(c,g.width*.73+9,76,19,20,isEvent(g,'bloodMoon')?'#48222f':'#1e303b');c.restore();}
}
export function drawWorld(g){const c=g.ctx,t=g.anim;c.save();c.fillStyle='#345e5d';c.fillRect(0,0,g.width,g.height);let sx=g.shake?Math.sin(t*70)*g.shake:0,sy=g.shake?Math.cos(t*81)*g.shake:0;c.translate(g.width/2+sx,g.height/2+sy);c.scale(g.zoom,g.zoom);c.translate(-g.camera.x,-g.camera.y);terrain(c,g);
 shelter(c,g.world);shrine(c,g.world,t);const objects=g.world.nodes.filter(n=>Math.abs(n.x-g.camera.x)<g.width/g.zoom/2+130&&Math.abs(n.y-g.camera.y)<g.height/g.zoom/2+180).map(n=>({y:n.y,draw:()=>n.type==='tree'?tree(c,n,t,g.player.target===n&&g.player.progress>0):n.type==='rock'?rock(c,n):n.type==='bush'?bush(c,n,t):resourceNode(c,n)}));
 for(const l of g.world.landmarks)if(l!==g.world.landmarks[0]&&Math.abs(l.x-g.camera.x)<g.width/g.zoom/2+140&&Math.abs(l.y-g.camera.y)<g.height/g.zoom/2+200)objects.push({y:l.y,draw:()=>landmark(c,l,t)});
 for(const s of g.world.structures)if(Math.abs(s.x-g.camera.x)<g.width/g.zoom/2+160&&Math.abs(s.y-g.camera.y)<g.height/g.zoom/2+220)objects.push({y:s.y,draw:()=>structure(c,s,t)});
 for(const f of g.world.facilities)objects.push({y:f.y,draw:()=>facility(c,f,t)});
 objects.push({y:g.world.camp.y,draw:()=>camp(c,g.world,t)},{y:g.player.y,draw:()=>human(c,g.player,t)},{y:g.pyrePos.y,draw:()=>pyre(c,g,t)});for(const v of g.wolves)if(Math.abs(v.x-g.camera.x)<g.width/g.zoom/2+160&&Math.abs(v.y-g.camera.y)<g.height/g.zoom/2+210)objects.push({y:v.y,draw:()=>enemy(c,v,t)});objects.sort((a,b)=>a.y-b.y).forEach(o=>o.draw());drawEventWorld(c,g);
 // Camp details: a chopping block, bedroll, trail markers, and clustered mushrooms.
 ellipse(c,1465,1510,17,8,'#796346','#41563b');poly(c,[[1448,1510],[1448,1488],[1480,1488],[1482,1510]],'#947449','#4b5536',2);ellipse(c,1465,1488,16,7,'#c7b17a','#5f6240');line(c,1456,1488,1474,1489,'#88714a',1);
 if(!g.world.shelter){poly(c,[[1290,1459],[1323,1460],[1326,1478],[1289,1475]],'#769085','#354c40',2);line(c,1296,1463,1319,1464,'#a5b09a',2);}
 for(const [x,y]of[[1170,1430],[1620,1560],[1550,1230]]){for(let k=0;k<3;k++){line(c,x+k*8,y,x+k*8,y-8-k*2,'#c4b28a',2);ellipse(c,x+k*8,y-9-k*2,5,3,'#ca8c60','#67513b',1);}}
 if(g.player.drinking>0){const p=g.player;text(c,'Drinking...',p.x,p.y-86,12,'#b3d7df','center');c.beginPath();c.arc(p.x,p.y-62,17,-Math.PI/2,-Math.PI/2+p.drinking/1.4*Math.PI*2);c.strokeStyle='#83b3c9';c.lineWidth=4;c.stroke();}
 if(g.player.target&&g.mode==='play'){const n=g.player.target;const y=n.y-(n.type==='tree'?100:n.type==='rock'?64:52);if(g.player.progress>0){c.beginPath();c.arc(n.x,y,21,-Math.PI/2,-Math.PI/2+g.player.progress*Math.PI*2);c.strokeStyle='#f3d187';c.lineWidth=5;c.stroke();}else{ellipse(c,n.x,y,13,13,'#20372dec','#b0b78c',1.5);text(c,'E',n.x,y,13,'#f0dfaa','center');}}
 for(const a of g.projectiles){const angle=Math.atan2(a.vy,a.vx);c.save();c.translate(a.x,a.y-20);c.rotate(angle);line(c,-15,0,8,0,'#e3ca8e',2);poly(c,[[12,0],[4,-4],[4,4]],'#c3cbb5',null);line(c,-13,-3,-8,0,'#e9dfb8',2);c.restore();}
 for(const p of g.particles){c.globalAlpha=Math.max(0,p.life/p.max);if(p.text)text(c,p.text,p.x,p.y,14,p.color,'center');else{c.save();c.translate(p.x,p.y);c.rotate(p.life*5);c.fillStyle=p.color;c.fillRect(-2,-2,5,3);c.restore();}}c.globalAlpha=1;
 // Slow shadows of high clouds, entirely procedural.
 for(const cl of g.world.clouds){c.save();c.globalAlpha=.065;ellipse(c,cl.x,cl.y,cl.s,cl.s*.4,'#183c38');ellipse(c,cl.x+cl.s*.6,cl.y+12,cl.s*.7,cl.s*.28,'#183c38');c.restore();}c.restore();lighting(c,g);
 if(g.world.rain){const storm=isEvent(g,'heavyStorm');c.strokeStyle='#a4bec351';c.lineWidth=1;for(let j=0;j<(storm?390:150);j++){const x=(j*113.7+t*95)%g.width,y=(j*71.3+t*(storm?900:560))%g.height;line(c,x,y,x-(storm?14:6),y+(storm?34:17),storm?'#c3d8df88':'#b9cad14a',storm?1.5:1);}c.fillStyle='#203f5425';c.fillRect(0,0,g.width,g.height);}
 drawEventSky(c,g);
 const vignette=c.createRadialGradient(g.width*.5,g.height*.48,g.height*.2,g.width*.5,g.height*.48,g.width*.7);vignette.addColorStop(0,'#10232300');vignette.addColorStop(1,'#10232375');c.fillStyle=vignette;c.fillRect(0,0,g.width,g.height);
 if(g.building&&g.buildKind){c.save();c.translate(g.width/2,g.height/2);c.scale(g.zoom,g.zoom);c.translate(-g.camera.x,-g.camera.y);buildingGhost(c,g);c.restore();}
}
