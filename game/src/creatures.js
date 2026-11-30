import {dist,phase} from './config.js';
import {onLand} from './world.js';
import {hurt} from './player.js';
export function spawnWolf(g,x,y){g.wolves.push({x,y,hp:65,bite:0,walk:0,face:-1,howl:4+g.world.rng()*12});}
export function updateCreatures(g,dt){const p=g.player,w=g.world,night=phase(g.time).night;g.spawnTimer-=dt;if(night&&g.spawnTimer<=0&&g.wolves.length<6){const a=w.rng()*Math.PI*2;const x=p.x+Math.cos(a)*540,y=p.y+Math.sin(a)*540;if(onLand(w,x,y,40))spawnWolf(g,x,y);g.spawnTimer=12;}
 for(const v of g.wolves){v.bite-=dt;v.howl-=dt;v.walk+=dt*8;if(v.howl<=0&&dist(v,p)<500){g.audio.play('wolf');v.howl=10+w.rng()*15;}
 let dx=p.x-v.x,dy=p.y-v.y,d=Math.hypot(dx,dy),speed=night?76:32;let flee=false;
 for(const light of [{x:w.camp.x,y:w.camp.y,on:w.camp.lit,r:215},{x:p.x,y:p.y,on:p.torchOn,r:155}])if(light.on&&dist(v,light)<light.r){dx=v.x-light.x;dy=v.y-light.y;flee=true;speed=95;break;}
 if(!night&&!g.shot){dx=v.x-1400;dy=v.y-1400;speed=55;flee=true;}const len=Math.hypot(dx,dy)||1;if((d>30||flee)&&onLand(w,v.x+dx/len*speed*dt,v.y+dy/len*speed*dt,20)){v.x+=dx/len*speed*dt;v.y+=dy/len*speed*dt;v.face=Math.sign(dx)||1;}
 if(!flee&&d<38&&v.bite<=0){hurt(g,13);v.bite=1.5;}}
 g.wolves=g.wolves.filter(v=>v.hp>0&&dist(v,p)<1000);
}
