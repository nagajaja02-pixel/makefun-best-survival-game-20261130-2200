// Every voice shares one mute bus. Nothing is created before a user gesture.
export class Audio{
 constructor(){this.ctx=null;this.muted=false;this.fireClock=0;this.wildClock=2;this.voices=0;this.lastSound=Object.create(null);this.ui=-1;this.region='forest';}
 unlock(){try{if(!this.ctx){const A=globalThis.AudioContext||globalThis.webkitAudioContext;if(!A)return;this.ctx=new A();this.master=this.ctx.createGain();this.master.gain.value=this.muted?0:.65;this.master.connect(this.ctx.destination);const b=this.ctx.createBuffer(1,this.ctx.sampleRate*2,this.ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.buffer=b;this.wind=this.bed('lowpass',450);this.rain=this.bed('highpass',1700);this.rumble=this.bed('lowpass',110);this.hum=this.ctx.createOscillator();this.humGain=this.ctx.createGain();this.hum.frequency.value=72;this.humGain.gain.value=0;this.hum.connect(this.humGain).connect(this.master);this.hum.start();}const r=this.ctx.resume();if(r?.catch)r.catch(()=>{});}catch{this.ctx=null;}}
 bed(type,freq){const s=this.ctx.createBufferSource(),f=this.ctx.createBiquadFilter(),v=this.ctx.createGain();s.buffer=this.buffer;s.loop=true;f.type=type;f.frequency.value=freq;v.gain.value=0;s.connect(f).connect(v).connect(this.master);s.start();return v;}
 tone(freq,duration=.12,type='sine',gain=.045,slide=0,delay=0){if(!this.ctx||this.muted||this.voices>=14)return;try{const t=this.ctx.currentTime+delay,o=this.ctx.createOscillator(),v=this.ctx.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,freq+slide),t+duration);v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(gain,t+.008);v.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(v).connect(this.master);this.voices++;o.onended=()=>{this.voices--;o.disconnect();v.disconnect();};o.start(t);o.stop(t+duration);}catch{}}
 noise(duration,gain,frequency){if(!this.ctx||this.muted||this.voices>=14)return;try{const t=this.ctx.currentTime,s=this.ctx.createBufferSource(),f=this.ctx.createBiquadFilter(),v=this.ctx.createGain();s.buffer=this.buffer;f.type='lowpass';f.frequency.value=frequency;v.gain.setValueAtTime(gain,t);v.gain.exponentialRampToValueAtTime(.0001,t+duration);s.connect(f).connect(v).connect(this.master);this.voices++;s.onended=()=>{this.voices--;s.disconnect();f.disconnect();v.disconnect();};s.start(t,Math.random());s.stop(t+duration);}catch{}}
 play(name){if(!this.ctx||this.muted)return;const now=this.ctx.currentTime;if(now-(this.lastSound[name]??-10)<.09)return;this.lastSound[name]=now;
 if(name.startsWith('swing:')){const id=name.slice(6);if(id==='bow')return;const spear=id.includes('Spear'),blade=id==='ancientBlade';this.noise(.12,.035,spear?2400:blade?3900:1300);this.tone(spear?(id==='ironSpear'?390:320):blade?650:id==='ironAxe'?240:id==='hands'?140:190,.15,'triangle',.035,spear?-180:blade?-400:-100);return;}
 if(name.startsWith('growl:')||name.startsWith('death:')){const kind=name.slice(name.indexOf(':')+1),dying=name.startsWith('death'),f=kind==='guardian'?48:kind==='bear'?65:kind==='boar'?120:kind==='alpha'?85:155;this.tone(f,dying?.38:.22,kind==='guardian'?'triangle':'sawtooth',.028,dying?-f*.65:-f*.3);this.noise(dying?.25:.12,.025,kind==='guardian'?650:280);return;}
 if(name.startsWith('progress:')){const notes={goal:[523,659],relic:[659,988,1318],boss:[262,392,523,784],tier:[440,554,659,880]}[name.slice(9)]||[523,784];notes.forEach((f,i)=>this.tone(f,.26,'triangle',.045,0,i*.12));return;}
 switch(name){
 case 'thunder':this.noise(.85,.085,160);this.tone(45,.7,'sine',.045,-20);break;
 case 'bloodMoon':this.tone(82,.65,'triangle',.04,-42);this.tone(123,.5,'sine',.025,-58);break;
 case 'awakening':this.noise(.6,.045,230);this.tone(55,.8,'sine',.055,28);break;
 case 'supply':for(let i=0;i<3;i++)this.tone(440+i*220,.27,'triangle',.04,0,i*.12);break;
 case 'hit':this.noise(.07,.065,2400);this.tone(240,.09,'triangle',.04,-140);break;
 case 'hurt':case 'bite':this.noise(.12,.055,650);this.tone(130,.19,'triangle',.055,-70);break;
 case 'death':this.noise(.25,.045,650);this.tone(150,.3,'triangle',.03,-110);break;
 case 'growl':case 'wolf':this.tone(85,.3,'sawtooth',.025,-35);break;
 case 'roar':this.noise(.6,.075,380);this.tone(80,.65,'sawtooth',.045,-45);break;
 case 'howl':this.tone(170,.65,'triangle',.035,-85);this.tone(240,.5,'sine',.025,-120);break;
 case 'slam':this.noise(.25,.075,300);this.tone(65,.25,'triangle',.06,-40);break;
 case 'chop':this.tone(180,.1,'triangle',.05,-110);this.noise(.07,.05,850);break;
 case 'arrow':this.noise(.1,.045,3800);this.tone(480,.08,'triangle',.025,-300);break;
 case 'pickup':this.tone(650,.1,'sine',.035,350);break;
 case 'eat':this.noise(.07,.045,1100);this.noise(.14,.025,750);break;
 case 'drink':this.tone(460,.12,'sine',.035,-220);this.tone(580,.14,'sine',.025,-240,.13);break;
 case 'build':this.noise(.17,.06,750);this.tone(160,.15,'triangle',.035,-80);break;
 case 'craft':this.tone(420,.14,'triangle',.04);this.tone(680,.19,'triangle',.04,0,.12);break;
 case 'click':this.tone(520,.045,'triangle',.022,-130);break;
 case 'menu':this.tone(330,.09,'sine',.025);this.tone(495,.11,'sine',.025,0,.06);break;
 case 'win':for(let i=0;i<5;i++)this.tone(330+i*110,.5,'triangle',.05,0,i*.17);break;
 case 'lose':for(let i=0;i<4;i++)this.tone(240-i*55,.5,'triangle',.04,0,i*.22);break;
 }
 }
 update(dt,near,g){if(!this.ctx)return;try{const live=g?.mode==='play'&&!g.paused&&!g.shot,region=g?.world.currentRegion?.id||'forest',storm=g?.events.active?.id==='heavyStorm',rain=live&&g.world.rain,t=this.ctx.currentTime;this.region=region;
 this.wind.gain.setTargetAtTime(live?(region==='highlands'?.028:.005):0,t,.8);this.rain.gain.setTargetAtTime(rain?.023:0,t,.6);this.rumble.gain.setTargetAtTime(live&&storm?.045:0,t,1);this.humGain.gain.setTargetAtTime(live&&region==='ruins'?.012:0,t,.9);
 this.fireClock-=dt;if(this.fireClock<=0){this.fireClock=.3+Math.random()*.35;if(near&&live)this.noise(.05,.014,1300);}
 const ui=g?(g.crafting?1:0)|(g.storage?2:0)|(g.journal?4:0)|(g.paused?8:0)|(g.building?16:0):0;if(this.ui>=0&&ui!==this.ui)this.play(ui?'menu':'click');this.ui=ui;
 this.wildClock-=dt;if(this.wildClock<=0){this.wildClock=2.5+Math.random()*4;if(live&&!rain){if(region==='forest'&&g.time%135<90){this.tone(1700,.13,'sine',.015,650);this.tone(2200,.16,'sine',.012,-400,.19);}if(region==='swamp'){this.tone(170,.18,'triangle',.018,-70);this.tone(820,.08,'sine',.012,-300,.28);}}}
 }catch{/* Audio failure never interrupts the expedition. */}}
 toggle(){this.muted=!this.muted;try{if(this.master){this.master.gain.cancelScheduledValues(this.ctx.currentTime);this.master.gain.setValueAtTime(this.muted?0:.65,this.ctx.currentTime);}}catch{}return this.muted;}
}
