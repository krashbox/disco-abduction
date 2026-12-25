// An original disco loop, played live from oscillators and noise. Each round switches on another layer.
{
const BPM=118,S16=60/BPM/4,hz=m=>440*2**((m-69)/12);
const CH=[[40,[64,67,71,74]],[45,[64,67,69,73]],[38,[62,66,69,73]],[35,[62,66,69,71]]]; // Em7 A7 Dmaj7 Bm7
const LEAD=[[0,76,3],[4,79,2],[6,78,2],[8,76,4],[14,74,2],[16,73,6],[24,76,3],[28,79,3],[32,81,6],[40,78,3],[44,76,3],[48,74,5],[54,73,2],[56,71,6]];
const BASS=[0,12,0,12,0,12,7,12];
const M=window.Music={on:true,level:0,x:null,step:0,
 // Phones treat web audio like a ringtone, so the silent switch mutes it. Asking for a playback session, and
 // looping a silent clip in a normal audio element (for older phones), makes it count as music instead.
 loud(){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
  try{if(!this.quiet){const n=8000,b=new Uint8Array(44+n),v=new DataView(b.buffer),s=(o,w)=>[...w].forEach((c,i)=>b[o+i]=c.charCodeAt(0));s(0,'RIFF');v.setUint32(4,36+n,true);s(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);s(36,'data');v.setUint32(40,n,true);b.fill(128,44);let q='';b.forEach(c=>q+=String.fromCharCode(c));const a=this.quiet=document.createElement('audio');a.setAttribute('playsinline','');a.loop=true;a.src='data:audio/wav;base64,'+btoa(q)}if(this.quiet.paused)this.quiet.play().catch(()=>{})}catch{}},
 start(){this.loud();if(this.x&&this.x.state==='closed')this.x=null;if(this.x){if(this.x.state!=='running')this.x.resume().catch(()=>{});return}
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{const x=this.x=new C;const comp=x.createDynamicsCompressor();this.master=x.createGain();this.master.gain.value=this.on?.8:0;this.band=x.createGain();this.band.connect(this.master);const out=x.createGain();out.gain.value=1.15;const an=this.an=x.createAnalyser();an.fftSize=512;an.minDecibels=-72;an.maxDecibels=-8;this.master.connect(comp).connect(out).connect(an).connect(x.destination);if(x.state!=='running')x.resume().catch(()=>{});
   const n=x.sampleRate,b=this.noise=x.createBuffer(1,n,n),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
   // the scratch: a saw and some hiss whose pitch follows the hand
   const o=this.so=x.createOscillator(),f=this.sf=x.createBiquadFilter(),h=x.createBufferSource();this.sg=x.createGain();o.type='sawtooth';h.buffer=b;h.loop=true;f.type='bandpass';f.Q.value=1.6;const hg=x.createGain();hg.gain.value=.7;o.connect(f);h.connect(hg).connect(f);f.connect(this.sg).connect(this.master);this.sg.gain.value=0;o.start();h.start();
   const t=this.tg=x.createGain(),to=this.to=x.createOscillator(),v=x.createOscillator(),vg=x.createGain();v.frequency.value=5.6;vg.gain.value=9;v.connect(vg).connect(to.detune);to.type='sine';t.gain.value=0;to.connect(t).connect(this.band);to.start();v.start();
   const bo=this.bo=x.createOscillator(),bl=x.createOscillator(),bg=x.createGain();this.bg=x.createGain();this.bg.gain.value=0;bo.type='triangle';bo.frequency.value=330;bl.frequency.value=9;bg.gain.value=60;bl.connect(bg).connect(bo.frequency);bo.connect(this.bg).connect(this.master);bo.start();bl.start();
   this.t0=x.currentTime+.08;this.step=0;this.tm=setInterval(()=>this.pump(),40)}catch(e){this.x=null}},
 // how loud the page is playing right now, in eight bands from bass to treble
 levels(){if(!this.x||this.x.state!=='running')return null;const d=this.fd=this.fd||new Uint8Array(this.an.frequencyBinCount);this.an.getByteFrequencyData(d);const e=[1,2,4,7,13,24,45,90,180];return e.slice(0,8).map((a,i)=>{let m=0;for(let k=a;k<e[i+1];k++)m=Math.max(m,d[k]);return m/255})},
 beat(){return this.x&&this.x.state==='running'?Math.max(0,(this.x.currentTime-this.t0)/(S16*4)):performance.now()/1000/(S16*4)},
 toggle(){this.on=!this.on;this.start();if(this.x)this.master.gain.setTargetAtTime(this.on?.8:0,this.x.currentTime,.03)},
 hit(t,len,g,type,f0,q){const x=this.x,s=x.createBufferSource(),f=x.createBiquadFilter(),a=x.createGain();s.buffer=this.noise;f.type=type;f.frequency.value=f0;f.Q.value=q||.7;a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(f).connect(a).connect(this.band);s.start(t,Math.random()*.5);s.stop(t+len+.02)},
 tone(t,len,g,m,type,cut,bus,at=.005){const x=this.x,o=x.createOscillator(),f=x.createBiquadFilter(),a=x.createGain();o.type=type;o.frequency.value=hz(m);f.type='lowpass';f.frequency.value=cut;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+at);a.gain.setValueAtTime(g,t+Math.max(at,len*.6));a.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(f).connect(a).connect(bus||this.band);o.start(t);o.stop(t+len+.03);return o},
 pump(){const x=this.x;if(x.state!=='running')return;if(this.t0+this.step*S16<x.currentTime-.3)this.step=Math.ceil((x.currentTime-this.t0)/S16);
  while(this.t0+this.step*S16<x.currentTime+.16)this.play(this.step++)},
 play(i){const t=Math.max(this.x.currentTime,this.t0+i*S16),s=i%16,bar=(i/16|0)%4,L=this.level,[root,ch]=CH[bar];if(L<1)return;
  if(s%4===0){const o=this.tone(t,.24,.75,36,'sine',900);o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(46,t+.11)}
  if(s%8===4){this.hit(t,.17,.38,'bandpass',1700,.8);this.hit(t+.012,.12,.2,'bandpass',2400,.8)}
  if(s%4===2)this.hit(t,.15,.2,'highpass',7500);else this.hit(t,.035,s%2?.06:.1,'highpass',9000);
  if(bar===3&&s>11)this.hit(t,.07,.22,'bandpass',900+s*60,2);
  if(L>1){if(s%2===0){const n=s===14?root+(bar%2?2:-1):root+BASS[s/2];this.tone(t,S16*1.6,.34,n,'sawtooth',620);this.tone(t,S16*1.6,.2,n-0,'sine',900)}
   if([2,3,6,8,10,11,14].includes(s))for(const n of ch.slice(1))this.tone(t,.05,.035,n+12,'sawtooth',5200)}
  if(L>2){if(s===0)for(const n of ch)for(const d of[-7,7])this.tone(t,S16*15.5,.022,n+12,'sawtooth',2600,null,.12).detune.value=d;
   if(s===6||s===9)for(const n of ch)this.tone(t,.13,.05,n+12,'sawtooth',4200);
   if(bar===3&&s>=8)this.tone(t,.1,.06,71+[0,2,3,5,7,8,10,12][s-8],'sawtooth',5000)}
  if(L>3){const k=i%64,e=LEAD.find(e=>e[0]===k);if(e){this.to.frequency.setTargetAtTime(hz(e[1]+12),t,.035);this.tg.gain.setTargetAtTime(.1,t,.03);this.tg.gain.setTargetAtTime(0,t+e[2]*S16*.9,.07)}}},
 beam(on){if(this.x)this.bg.gain.setTargetAtTime(on?.035:0,this.x.currentTime,.04)},
 scratch(v){if(!this.x)return;const t=this.x.currentTime,a=Math.min(1,Math.abs(v)/9);this.sg.gain.setTargetAtTime(a>.03?.1+a*.5:0,t,.012);this.so.frequency.setTargetAtTime(90+a*520*(v>0?1:.75),t,.01);this.sf.frequency.setTargetAtTime(500+a*2600,t,.012)},
 duck(on){if(this.x)this.band.gain.setTargetAtTime(on?.22:1,this.x.currentTime,.12)},
 pick(n,good){if(!this.x)return;const t=this.x.currentTime,s=[76,78,81,83,86,88,90,93];if(good)for(let k=0;k<good;k++)this.tone(t+k*.07,.16,.13,s[(n+k*2)%8],'triangle',6000,this.master);else{const o=this.tone(t,.5,.22,52,'sawtooth',900,this.master);o.frequency.setValueAtTime(260,t);o.frequency.exponentialRampToValueAtTime(55,t+.45)}},
 siren(){if(!this.x)return;const t=this.x.currentTime,o=this.tone(t,.62,.11,70,'square',1500,this.master);o.frequency.setValueAtTime(420,t);for(let i=0;i<3;i++){o.frequency.linearRampToValueAtTime(860,t+i*.2+.1);o.frequency.linearRampToValueAtTime(420,t+i*.2+.2)}},
 meow(){if(!this.x)return;const x=this.x,t=x.currentTime,o=x.createOscillator(),f=x.createBiquadFilter(),g=x.createGain();o.type='sawtooth';o.frequency.setValueAtTime(480,t);o.frequency.linearRampToValueAtTime(760,t+.16);o.frequency.linearRampToValueAtTime(410,t+.58);f.type='bandpass';f.Q.value=2.2;f.frequency.setValueAtTime(700,t);f.frequency.linearRampToValueAtTime(2100,t+.2);f.frequency.linearRampToValueAtTime(800,t+.58);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.5,t+.07);g.gain.setValueAtTime(.45,t+.3);g.gain.exponentialRampToValueAtTime(.001,t+.62);o.connect(f).connect(g).connect(this.master);o.start(t);o.stop(t+.65)},
 fanfare(){if(!this.x)return;const t=this.x.currentTime;[76,79,83,86,88].forEach((m,i)=>this.tone(t+i*.09,.5,.12,m,'sawtooth',3800,this.master))}};
document.addEventListener('visibilitychange',()=>{if(M.x)document.hidden?(M.x.suspend(),M.quiet&&M.quiet.pause()):M.start()});
// a phone only lets sound start or restart on a finished tap, so nudge it on every one
for(const n of['touchend','click'])addEventListener(n,()=>{if(M.x&&(M.x.state!=='running'||M.quiet&&M.quiet.paused))M.start()},true);
}
