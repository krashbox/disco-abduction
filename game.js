// Fly a saucer over a giant record. Three rounds, three records to win, one code on each.
(async()=>{
const T=THREE,PI=Math.PI,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),$=i=>document.getElementById(i),lerp=(a,b,k)=>a+(b-a)*k,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),rnd=(a=1,b=0)=>b+Math.random()*(a-b),ease=(k,dt)=>1-Math.exp(-k*dt);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,stage=$('stage'),show=(id,on)=>$(id).hidden=!on;

/* ---------- the password: it decrypts the codes in codes.js, which hold nothing readable without it ---------- */
const AB='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ',un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
// The other half of the lock is the text after # in the link. Browsers never send that part to the server.
const KEY='disco-abduction',save={word:'',won:0,key:''};try{Object.assign(save,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}
const tag=location.hash.slice(1).toLowerCase().replace(/[^a-z0-9]/g,'');if(tag)save.key=tag;
const unlock=async word=>{const L=window.LOCKED,pw=word.toLowerCase().replace(/[^a-z0-9]/g,'');if(!pw)return null;try{const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(save.key+':'+pw),'PBKDF2',false,['deriveKey']),key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:un64(L.salt),iterations:L.rounds},k,{name:'AES-GCM',length:256},false,['decrypt']);return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(L.iv)},key,un64(L.data))))}catch{return null}};
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch{}};keep();let codes=save.word?await unlock(save.word):null;
const pretty=c=>c.length===16?c.match(/.{4}/g).join(' '):c;
const copy=async(t,b)=>{const was=b.textContent;try{await navigator.clipboard.writeText(t);b.textContent='Copied!'}catch{b.textContent='Press and hold to copy'}setTimeout(()=>b.textContent=was,1600)};

/* ---------- scene ---------- */
await Promise.race([document.fonts.load('40px Shrikhand').catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);
let R;try{R=new T.WebGLRenderer({antialias:true})}catch{$('play').textContent='This needs a browser with 3D graphics';return}
R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;stage.append(R.domElement);
const scene=new T.Scene,cam=new T.PerspectiveCamera(30,1,.1,80);scene.background=new T.Color('#2b0d38');
const tex=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
{const e=new T.Scene;e.background=new T.Color('#5a3a68');for(const[x,y,z,w,h,c,k]of[[0,6,1,7,4,'#fff1dd',3.4],[-6,2,2,2.5,6,'#ff9a5c',2.6],[6,2,2,2.5,6,'#ff6fb8',2.2],[0,1,7,7,1.4,'#ffffff',1.6],[0,1,-7,8,2,'#8fe9ff',1.4]]){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)}scene.environment=new T.PMREMGenerator(R).fromScene(e,.03).texture}
scene.add(new T.HemisphereLight('#ffeede','#7a3a80',1.1));const sun=new T.DirectionalLight('#fff0dc',1.9);sun.position.set(-3,8,4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.radius=5;sun.shadow.bias=-.001;sun.shadow.normalBias=.03;Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:1,far:18});scene.add(sun);
const toys=Toys(),{me,mat,lathe,ball}=toys;

// sky: stars, a striped ringed planet, a mirror ball
{const p=[],n=260;for(let i=0;i<n;i++)p.push(rnd(26,-26),rnd(24,-20),rnd(-14,-22));const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));scene.add(new T.Points(g,new T.PointsMaterial({color:'#ffe9c4',size:.09})))}
const planet=new T.Group;{const m=new T.Mesh(new T.SphereGeometry(2.1,48,32),new T.MeshStandardMaterial({roughness:.8,envMapIntensity:.4,map:tex(8,256,(g,w,h)=>['#ffb84d','#ff8f3a','#ffcf73','#ff7a2f','#e85a3a','#ffb84d','#ff8f3a','#d94a4a'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(0,h*[0,.2,.32,.4,.52,.6,.72,.84][i],w,h)}))}));m.rotation.z=.35;planet.add(m);
 for(const[a,b,c]of[[2.6,3.1,'#ffe3ae'],[3.2,3.5,'#ff8fb8']]){const r=new T.Mesh(new T.RingGeometry(a,b,90),new T.MeshBasicMaterial({color:c,side:2,transparent:true,opacity:.85}));r.rotation.set(PI/2-.3,.35,0);planet.add(r)}scene.add(planet)}
const mg=new T.SphereGeometry(.62,24,16).toNonIndexed();{const c=[],n=mg.attributes.position.count;let k=.8,t=[1,1,1];for(let i=0;i<n;i++){if(i%6===0){k=.35+Math.random()*.75;t=[[1,1,1],[1,.8,.55],[1,.6,.85],[.7,.95,1]][Math.random()*4|0]}c.push(t[0]*k,t[1]*k,t[2]*k)}mg.setAttribute('color',new T.Float32BufferAttribute(c,3))}
const mirror=me(mg,new T.MeshStandardMaterial({vertexColors:true,metalness:.75,roughness:.12,flatShading:true,envMapIntensity:2.4}));const cord=me(new T.CylinderGeometry(.012,.012,8,6),mat('#e6c6d6'),0,4.6,0);mirror.add(cord);scene.add(mirror);

// the turntable
const deck=new T.Group,RR=2.65;scene.add(deck);
const cab=new T.Shape,cw=3.05,cr=.5;cab.moveTo(-cw+cr,-cw);cab.lineTo(cw-cr,-cw);cab.quadraticCurveTo(cw,-cw,cw,-cw+cr);cab.lineTo(cw,cw-cr);cab.quadraticCurveTo(cw,cw,cw-cr,cw);cab.lineTo(-cw+cr,cw);cab.quadraticCurveTo(-cw,cw,-cw,cw-cr);cab.lineTo(-cw,-cw+cr);cab.quadraticCurveTo(-cw,-cw,-cw+cr,-cw);
{const b=me(new T.ExtrudeGeometry(cab,{depth:.5,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:4}),mat('#ff7a2f',{roughness:.38}));b.rotation.x=-PI/2;b.position.y=-.72;b.receiveShadow=true;deck.add(b);const s=b.clone();s.material=mat('#7a3417',{roughness:.6});s.scale.set(1.01,1.01,.45);s.position.y=-.93;deck.add(s);
 const steel=mat('#dfe3ea',{metalness:.95,roughness:.2});deck.add(me(new T.CylinderGeometry(RR+.09,RR+.12,.1,72),steel,0,-.11,0));
 const x=2.62,z=-2.55;deck.add(me(new T.CylinderGeometry(.3,.33,.16,30),steel,x,-.05,z),me(new T.CylinderGeometry(.13,.13,.34,20),mat('#1d0727'),x,.12,z));
 const arm=deck.arm=new T.Group;arm.position.set(x,.3,z);const t=me(new T.TubeGeometry(new T.CatmullRomCurve3([V(0,0,-.4),V(0,0,0),V(0,0,1.4),V(-.12,-.02,2.3),V(-.34,-.1,2.75)]),30,.036,10),steel);arm.add(t,me(new T.CylinderGeometry(.12,.12,.24,20),steel,0,0,-.42));arm.children[1].rotation.x=PI/2;const h=me(new T.BoxGeometry(.18,.1,.36),mat('#1d0727'),-.41,-.11,2.88);h.rotation.y=.45;arm.add(h);deck.add(arm);
 for(const[a,c]of[[-2.62,'#fff1d6'],[-2.12,'#a6ec4f']])deck.add(me(new T.CylinderGeometry(.16,.18,.14,26),mat(c),a,-.05,2.68))}
const vinyl=(g,S,C,t,L=.33)=>{const c=S/2,r=c-1;g.fillStyle=C.v;g.beginPath();g.arc(c,c,r,0,7);g.fill();for(let i=0;i<54;i++){const q=r*(L+.03+(.95-L)*i/54);g.strokeStyle=i%9===0?'#0000004d':i%2?'#00000024':'#ffffff17';g.lineWidth=S/(i%9===0?230:420);g.beginPath();g.arc(c,c,q,0,7);g.stroke()}
 g.fillStyle=C.l;g.beginPath();g.arc(c,c,r*L,0,7);g.fill();g.strokeStyle=C.t;g.lineWidth=S/170;g.beginPath();g.arc(c,c,r*(L-.025),0,7);g.stroke();g.fillStyle=C.t;g.textAlign='center';g.textBaseline='middle';t.forEach(([s,y,z])=>{g.font=`${S*z}px Shrikhand,Georgia,serif`;g.fillText(s,c,c+y*S)});g.fillStyle='#1d0727';g.beginPath();g.arc(c,c,r*.022,0,7);g.fill()};
const ROUNDS=[
 {name:'Mushroom Boogie',tip:'Beam up the mushrooms, and watch out for the cop!',goal:24,kinds:toys.shrooms,bad:1,spin:.32,C:{v:'#5a2a86',l:'#ff9a4d',t:'#3b1050'},words:['Mushroom','Boogie'],fs:.8},
 {name:'Higher Love',tip:'Load up on plants, blunts and bongs. The pilot is a little baked.',goal:26,kinds:toys.plants,bad:1,spin:.38,C:{v:'#1f6b4c',l:'#c9f07a',t:'#174a35'},words:['Higher','Love']},
 {name:'Saturn Night Fever',tip:'The aliens need a lift to the after-party.',goal:28,kinds:toys.ravers,bad:2,spin:.46,C:{v:'#b32a6a',l:'#ffd84d',t:'#7a1548'},words:['Saturn','Night','Fever']}];
const words=(r,s=1)=>r.words.map((w,i,a)=>[w,(i-(a.length-1)/2)*.062*s+(a.length===2?(i?.012:-.012):(i===1?0:i?.004:-.004)),.052*s*(r.fs||1)]);
ROUNDS.forEach(r=>r.map=tex(1024,1024,(g,S)=>vinyl(g,S,r.C,words(r))));
const disc=new T.Group,plate=me(new T.CylinderGeometry(RR,RR,.07,96),[mat('#2a1038',{roughness:.3}),new T.MeshPhysicalMaterial({map:ROUNDS[0].map,roughness:.34,clearcoat:.7,clearcoatRoughness:.2,envMapIntensity:.7}),mat('#2a1038')],0,-.035,0);plate.receiveShadow=true;plate.castShadow=false;disc.add(plate);scene.add(disc);
const dotTex=tex(64,64,g=>{const q=g.createRadialGradient(32,32,4,32,32,31);q.addColorStop(0,'#fff');q.addColorStop(.7,'#ffffffa0');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,64,64)});
const spots=[...Array(16)].map((_,i)=>{const m=new T.Mesh(new T.PlaneGeometry(.42,.42),new T.MeshBasicMaterial({map:dotTex,color:['#ffd23f','#ff5fae','#7fe0ff','#c4ff6b'][i%4],transparent:true,opacity:.42,blending:T.AdditiveBlending,depthWrite:false}));m.rotation.x=-PI/2;m.position.y=.012;scene.add(m);return m});

// the saucer and its beam
const ufo=toys.saucer();scene.add(ufo);const UH=1.95;
const beamTex=tex(4,128,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#d9ff8fff');q.addColorStop(1,'#a6ec4f30');g.fillStyle=q;g.fillRect(0,0,w,h)});
const beam=new T.Mesh(new T.CylinderGeometry(.2,.7,UH-.2,40,1,true),new T.MeshBasicMaterial({map:beamTex,color:'#c8ff6e',transparent:true,opacity:0,side:2,blending:T.AdditiveBlending,depthWrite:false}));beam.renderOrder=4;scene.add(beam);
const ring=new T.Mesh(new T.RingGeometry(.62,.71,48),new T.MeshBasicMaterial({color:'#d9ff8f',transparent:true,opacity:.8,depthWrite:false}));ring.rotation.x=-PI/2;ring.position.y=.02;scene.add(ring);

/* ---------- play ---------- */
let touch=matchMedia('(any-pointer:coarse)').matches,mode='title',round=0,score=0,playT=0,beaming=false,shake=0,cheer=0,time=0;const due=[],pos=V(0,0,.6),aimP=V(0,0,.6),keys={},items=[],floats=[],bits=[],puffs=[];
const lilyDeck=toys.lily.clone();lilyDeck.position.set(2.26,.02,2.5);lilyDeck.rotation.y=-.35;lilyDeck.scale.setScalar(1.25);scene.add(lilyDeck);const lilyFly=toys.lily.clone();lilyFly.position.set(.66,.12,.26);lilyFly.scale.setScalar(.74);lilyFly.rotation.x=-.12;ufo.add(lilyFly);let cat='deck';
const wag=(o,b)=>{const t=o.getObjectByName('tail'),h=o.getObjectByName('head');t.rotation.z=Math.sin(b*PI)*.22;h.rotation.z=Math.sin(b*PI*.5)*.13;h.position.y=.64-.02*Math.abs(Math.sin(b*PI))};
const spawn=(bad,kind)=>{const r=ROUNDS[round];let a,q;for(let k=0;k<30;k++){a=rnd(2*PI);q=rnd(2.3,1.12);const p=V(Math.cos(a)*q,0,Math.sin(a)*q);if(items.every(i=>i.st!=='on'||i.o.position.distanceTo(p)>.85))break}
 const g=new T.Group,b=(bad?toys.cop:kind||r.kinds[Math.random()*r.kinds.length|0]).clone();g.add(b);if(bad){const s=toys.label('Freeze!','#ffffff','#2747b8');s.scale.set(1.15,.29,1);s.position.y=1.38;g.add(s);g.sh=s}
 g.position.set(Math.cos(a)*q,0,Math.sin(a)*q);scene.add(g);items.push({o:g,b,bad,lily:kind===toys.lily,a,q,st:'on',v:V(),age:0,ph:rnd(1),dir:Math.random()<.5?-1:1,sz:bad?1.08:kind===toys.lily?1.25:1.12})};
const wipe=()=>{for(const i of items)scene.remove(i.o);items.length=0};
const float=(t,c,p)=>{const s=toys.label(t,c);s.position.copy(p);const m=cam.aspect<.85?1.25:3;s.position.x=clamp(p.x,-m,m);scene.add(s);floats.push({s,t:0})};
const chipG=new T.PlaneGeometry(.09,.09),chipM=['#ffffff','#ffd23f','#ff5fae','#a6ec4f'].map(c=>mat(c,{metalness:.8,roughness:.2,side:2}));
const burst=(p,n)=>{for(let i=0;i<(calm?n/5|0:n);i++){const m=new T.Mesh(chipG,chipM[i%4]);m.position.copy(p);scene.add(m);bits.push({m,v:V(rnd(4,-4),rnd(6,1),rnd(4,-4)),w:rnd(12,-12),t:0})}};
const puff=p=>{for(let i=0;i<5;i++){const s=new T.Sprite(new T.SpriteMaterial({map:dotTex,color:'#dff5d0',transparent:true,opacity:.34,depthWrite:false}));s.position.copy(p).add(V(rnd(.4,-.4),rnd(.3),rnd(.4,-.4)));s.scale.setScalar(.3);scene.add(s);puffs.push({s,t:0,v:V(rnd(.5,-.5),rnd(.7,.3),0)})}};
const onBeat=()=>{const b=Music.beat()%1;return b<.2||b>.8};
const meter=()=>{const g=ROUNDS[round].goal,m=$('meter');if(m.children.length!==g)m.innerHTML='<i></i>'.repeat(g);[...m.children].forEach((e,i)=>e.className=i<score?'on':'');m.setAttribute('aria-valuemax',g);m.setAttribute('aria-valuenow',score)};
const begin=i=>{testing=0;show('check',false);show('door',true);$('test').textContent='Test the sound';round=i;score=0;playT=0;mode='play';cat='deck';show('pad',touch);Music.start();Music.level=i+1;Music.duck(false);plate.material[1].map=ROUNDS[i].map;wipe();due.length=0;for(let k=0;k<7;k++)spawn();for(let k=0;k<ROUNDS[i].bad;k++)spawn(true);
 for(const s of['start','win','end','skip'])show(s,false);show('hud',true);$('rname').textContent=ROUNDS[i].name;$('tip').textContent=(i?'':touch?'Slide anywhere to fly. ':'Move to fly, click and hold to beam. ')+ROUNDS[i].tip;meter();stage.focus({preventScroll:true})};
const collect=it=>{scene.remove(it.o);items.splice(items.indexOf(it),1);const p=ufo.position.clone().add(V(0,.9,.4));
 if(it.bad){score=Math.max(0,score-1);float('Busted! -1','#ff6a5c',p);Music.siren();shake=1;due.push([2.2,true])}
 else if(it.lily){cat='fly';score=Math.min(ROUNDS[round].goal,score+3);float('Lily! +3','#ffb3d1',p);Music.meow();burst(ufo.position,22);cheer=2;$('tip').textContent='Lily is your co-pilot now.'}
 else{const g=it.hot?2:1;score=Math.min(ROUNDS[round].goal,score+g);float(it.hot?'On the beat! +2':['Groovy','Far out','Yes!','Funky'][Math.random()*4|0]+' +1',it.hot?'#ffd23f':'#d9ff8f',p);Music.pick(score,g);burst(ufo.position,it.hot?12:5);cheer=1;if(round===1)puff(ufo.position);due.push([.5,false])}
 if(cat==='deck'&&score>=ROUNDS[round].goal/3){cat='record';spawn(false,toys.lily);$('tip').textContent='Lily is on the record! Go get her.'}
 meter();if(score>=ROUNDS[round].goal)winRound()};
const winRound=()=>{if(mode!=='play')return;mode='won';beaming=false;show('pad',false);show('skip',false);Music.beam(false);Music.fanfare();burst(V(0,1.2,0),70);cheer=3;$('tip').textContent='You filled the groove meter!';setTimeout(()=>mode==="won"&&openWin(),1500)};
$('skip').onclick=winRound;

/* ---------- scratch the record to see the code ---------- */
const deckEl=$('deck');let rot=0,got=0,last=null,sv=0,done=false;const NEED=16;
const paintCode=()=>{const c=codes[round],n=done?c.length:Math.floor(c.length*Math.min(1,got/NEED));let s='';for(let i=0;i<c.length;i++)s+=i<n?c[i]:got>.2?AB[(i*7+Math.floor(rot*9)+99)%36|0]:'•';$('code').textContent=pretty(s);$('code').style.opacity=done?1:.75};
const LABEL=[['Scratch',-.075,.072],['to',0,.05],['reveal',.075,.072]],TWENTY=[['$20',-.052,.11],['eShop',.062,.056]];let nudge;
const openWin=()=>{mode='scratch';const r=ROUNDS[round],g=$('disc').getContext('2d');g.clearRect(0,0,640,640);vinyl(g,640,r.C,LABEL,.5);rot=got=sv=0;done=false;last=null;$('disc').style.transition='none';$('disc').style.transform='';$('wt').textContent=`You won ${r.name}`;$('ws').textContent='';for(const i of['copy','next'])show(i,false);show('reveal',false);clearTimeout(nudge);nudge=setTimeout(()=>{if(!done&&mode==='scratch')show('reveal',true)},9000);show('win',true);show('hud',false);Music.duck(true);paintCode()};
const finishScratch=()=>{if(done)return;done=true;{const r=ROUNDS[round],g=$('disc').getContext('2d');g.clearRect(0,0,640,640);vinyl(g,640,r.C,TWENTY,.5);rot=0;$('disc').style.transition='transform .5s';$('disc').style.transform=''}Music.scratch(0);sv=0;Music.duck(false);Music.fanfare();burst(V(0,2,2),40);save.won=Math.max(save.won,round+1);keep();show('reveal',false);
 $('ws').textContent='That’s $20 for the Nintendo eShop!';show('copy',true);
 $('next').textContent=round<2?`Next up: ${ROUNDS[round+1].name}`:'To the after-party';show('next',true);paintCode()};
const ang=e=>{const r=deckEl.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)};
deckEl.addEventListener('pointerdown',e=>{try{deckEl.setPointerCapture(e.pointerId)}catch{}Music.start();last={a:ang(e),t:performance.now()}});
deckEl.addEventListener('pointermove',e=>{if(!last)return;const a=ang(e);let d=a-last.a;if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;if(done)$('disc').style.transition='none';const t=performance.now(),dt=Math.max(.008,(t-last.t)/1000);d=clamp(d,-.9,.9);rot+=d;sv=lerp(sv,d/dt,.6);last={a,t};$('disc').style.transform=`rotate(${rot}rad)`;if(!done){got+=Math.abs(d);paintCode();if(got>=NEED)finishScratch()}Music.scratch(sv)});
for(const n of['pointerup','pointercancel'])deckEl.addEventListener(n,()=>{last=null;Music.scratch(0)});
$('reveal').onclick=finishScratch;$('copy').onclick=e=>copy(codes[round],e.target);$('next').onclick=()=>round<2?begin(round+1):party();
const party=()=>{mode='party';Music.start();Music.level=4;Music.duck(false);round=2;for(const s of['start','win','hud','skip','pad'])show(s,false);wipe();cat='away';plate.material[1].map=ROUNDS[2].map;[...toys.shrooms.slice(0,3),...toys.plants.slice(1),...toys.ravers,toys.cop].forEach((k,i,a)=>{spawn(false,k);const it=items[items.length-1];it.a=i/a.length*2*PI;it.q=i%2?1.35:2.15});spawn(false,toys.lily);Object.assign(items[items.length-1],{q:0,sz:1.7});burst(V(0,2,0),80);
 $('list').replaceChildren(...codes.map((c,i)=>{const d=document.createElement('div');d.className='pr';const s=document.createElement('span'),b=document.createElement('b'),k=document.createElement('button');s.textContent=`${ROUNDS[i].name}: $20`;b.textContent=pretty(c);k.textContent='Copy';k.setAttribute('aria-label','Copy code '+(i+1));k.onclick=()=>copy(c,k);d.append(s,b,k);return d}));show('end',true)};
$('again').onclick=()=>title();

/* ---------- first screen ---------- */
const title=()=>{mode='title';Music.level=0;wipe();round=0;plate.material[1].map=ROUNDS[0].map;[toys.shrooms[0],toys.shrooms[1],toys.lily,toys.shrooms[3],toys.shrooms[2],toys.plants[0]].forEach((k,i)=>{spawn(false,k);const t=items[items.length-1];t.a=i/6*2*PI;t.q=1.75});cat='away';for(const s of['win','end','hud','skip','pad'])show(s,false);show('start',true);readPass()};
const readPass=()=>{const has=!!codes;$('pass').hidden=has;show('hint',!has);$('passt').textContent=has?(save.won>=3?'You’ve won all three records.':'You’re on the list!'):'What’s the password, earthling?';show('mine',has&&save.won>=3)};
$('door').onsubmit=async e=>{e.preventDefault();Music.start();if(codes){begin(0);return}const w=$('pass').value,b=$('play');if(!w.trim()){$('pass').focus();return}b.disabled=true;b.textContent='Checking the list…';const c=await unlock(w);b.disabled=false;b.textContent='Drop the needle';
 if(c){codes=c;save.word=w;save.won=0;keep();$('pass').value='';$('pass').blur();readPass();begin(0)}else{$('passt').textContent=save.key?'Not on the list! Check the password and try again.':'Part of the link is missing. Open the full link you were sent.';$('pass').select()}};
$('hint').onclick=()=>{$('hint').textContent='benson boone'};
$('mine').onclick=()=>{Music.start();party()};
// Sound test: plays the whole band, with bars that read what is really coming out of the page.
let testing=0,peak=0;const stopTest=()=>{testing=0;if(mode==='title')Music.level=0;show('check',false);show('door',true);show('hint',!codes);$('test').textContent='Test the sound'};
$('test').onclick=()=>{if(testing>0){stopTest();return}if(!Music.on){Music.toggle();icon()}Music.start();Music.duck(false);Music.level=4;testing=30;peak=0;show('check',true);show('door',false);show('hint',false);$('heard').textContent='Playing some disco…';$('test').textContent='Stop the test'};
const runTest=dt=>{if(testing<=0)return;testing-=dt;const l=Music.levels();[...$('eq').children].forEach((e,i)=>e.style.transform=`scaleY(${Math.max(.06,l?l[i]:0)})`);if(l)peak=Math.max(peak,...l);
 const t=testing>28?'Playing some disco…':peak>.2?'If the bars are dancing but you hear nothing, turn the volume up, turn off silent mode, and check for Bluetooth headphones.':'The sound is blocked. Tap “Stop the test”, then try again, or open this page in your browser.';if($('heard').textContent!==t)$('heard').textContent=t;
 if(testing<=0){stopTest();[...$('eq').children].forEach(e=>e.style.transform='')}};
const icon=()=>{$('snd').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>'+(Music.on?'<path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>':'<path d="M17 9.5l5 5M22 9.5l-5 5"/>')+'</svg>';$('snd').setAttribute('aria-pressed',Music.on)};icon();$('snd').onclick=()=>{Music.toggle();icon()};

/* ---------- flying ---------- */
const ray=new T.Raycaster,ndc=new T.Vector2,ground=new T.Plane(V(0,1,0),0),hit=V();
const aim=e=>{const r=stage.getBoundingClientRect(),up=0;ndc.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-up-r.top)/r.height*2);ray.setFromCamera(ndc,cam);if(ray.ray.intersectPlane(ground,hit)){hit.y=0;if(hit.length()>2.75)hit.setLength(2.75);aimP.copy(hit)}};
// Mouse: move to fly, click and hold to beam. Touch: slide anywhere to fly (like a trackpad, so the finger never covers the saucer), and a separate button beams.
let pid=null,lx=0,ly=0;const isTouch=e=>e.pointerType!=='mouse',slide=(dx,dy)=>{const u=6.35/Math.max(.0001,Math.min(W,H*.85))*1.25;aimP.x+=dx*u;aimP.z+=dy*u*1.35;if(aimP.length()>2.75)aimP.setLength(2.75)};
stage.addEventListener('pointerdown',e=>{if(pid!==null)return;pid=e.pointerId;lx=e.clientX;ly=e.clientY;try{stage.setPointerCapture(pid)}catch{}Music.start();if(mode!=='play')return;if(isTouch(e)){if(!touch){touch=true;show('pad',true)}}else{aim(e);beaming=true}});
stage.addEventListener('pointermove',e=>{if(mode!=='play')return;if(!isTouch(e)){if(pid===null||e.pointerId===pid)aim(e)}else if(e.pointerId===pid){slide(e.clientX-lx,e.clientY-ly);lx=e.clientX;ly=e.clientY}});
for(const n of['pointerup','pointercancel'])stage.addEventListener(n,e=>{if(e.pointerId===pid){pid=null;if(!isTouch(e))beaming=false}});
const zap=$('zap'),zapOff=()=>{beaming=false;zap.classList.remove('on')};zap.addEventListener('pointerdown',e=>{e.preventDefault();try{zap.setPointerCapture(e.pointerId)}catch{}Music.start();if(mode==='play'){beaming=true;zap.classList.add('on');navigator.vibrate?.(12)}});
for(const n of['pointerup','pointercancel','lostpointercapture'])zap.addEventListener(n,zapOff);for(const x of[zap,stage])x.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(mode!=='play'||/INPUT|BUTTON|A/.test(document.activeElement.tagName))return;if(e.key===' '||e.key.startsWith('Arrow')){e.preventDefault();keys[e.key]=1;if(e.key===' ')beaming=true}});
addEventListener('keyup',e=>{delete keys[e.key];if(e.key===' ')beaming=false});addEventListener('blur',()=>{for(const k in keys)delete keys[k];beaming=false});

let W=0,H=0,first=true;const look=V(),camP=V(),lk=V();
const step=dt=>{time+=dt;runTest(dt);const w=stage.clientWidth,h=stage.clientHeight;if(w!==W||h!==H){W=w;H=h;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();first=true}
 const A=cam.aspect,tall=A<.85,hv=Math.max(tall?7:7.6,6.35/A),d=hv/2/Math.tan(15*PI/180),el=tall?.72:.6;lk.set(0,(tall?(mode==='title'?.55:1.25):.95)+(mode==='party'&&tall?-1.85:0),0);camP.set(calm?0:Math.sin(time*.25)*.35,lk.y+Math.sin(el)*d,Math.cos(el)*d);const k=first?1:ease(3,dt);cam.position.lerp(camP,k);look.lerp(lk,k);cam.lookAt(look);first=false;
 if(shake>0){shake-=dt*2.5;cam.position.x+=Math.sin(time*70)*.06*shake}
 const b=Music.beat(),f=b%1,pulse=Math.pow(1-f,2.5),R0=ROUNDS[round],spin=mode==='play'||mode==='won'?R0.spin:mode==='party'?.5:mode==='scratch'?.05:.22;
 cam.updateMatrixWorld();planet.position.set(tall?(mode==='title'?-.85:-.5):-.74,tall?(mode==='party'?.52:mode==='title'?.3:.4):.12,.5).unproject(cam).sub(cam.position).normalize().multiplyScalar(d*1.75).add(cam.position);planet.scale.setScalar(tall?1:1.15);planet.rotation.y+=dt*.1;mirror.position.set(tall?1.75:3.3,tall?3.55:3.3,-2.3);mirror.rotation.y+=dt*.5;
 disc.rotation.y-=spin*dt;deck.arm.rotation.y=lerp(deck.arm.rotation.y,-.42+(mode==='play'?score/R0.goal*-.14:.0)+pulse*.008,ease(4,dt));
 spots.forEach((s,i)=>{const a=i*2.4+time*(i%2?.35:.28),q=.95+((i*.37)%1)*1.6;s.position.x=Math.cos(a)*q;s.position.z=Math.sin(a)*q;s.material.opacity=.16+.34*pulse*((Math.floor(b)+i)%2?1:.4)});
 // saucer
 if(mode==='play'){for(let i=due.length;i--;)if((due[i][0]-=dt)<=0)spawn(due.splice(i,1)[0][1]);playT+=dt;if(playT>40&&$('skip').hidden)show('skip',true);const mx=(keys.ArrowRight||0)-(keys.ArrowLeft||0),mz=(keys.ArrowDown||0)-(keys.ArrowUp||0);if(mx||mz){aimP.x+=mx*4.2*dt;aimP.z+=mz*4.2*dt;if(aimP.length()>2.75)aimP.setLength(2.75)}}
 else aimP.set(Math.sin(time*.7)*(mode==='party'?1.5:.7),0,Math.cos(time*.55)*.8-(mode==='title'?.1:0));
 const px=pos.x,pz=pos.z,baked=round===1&&mode==='play'?1:0,wob=baked*Math.min(1,score/6)*.1;pos.x=lerp(pos.x,aimP.x+Math.sin(time*2.1)*wob,ease(baked?7:11,dt));pos.z=lerp(pos.z,aimP.z+Math.cos(time*1.7)*wob,ease(baked?7:11,dt));const vx=(pos.x-px)/dt,vz=(pos.z-pz)/dt;
 ufo.position.set(pos.x,UH+Math.sin(time*2.3)*.04+pulse*.035,pos.z);ufo.rotation.z=lerp(ufo.rotation.z,clamp(-vx*.07,-.4,.4),ease(9,dt));ufo.rotation.x=lerp(ufo.rotation.x,clamp(vz*.06,-.35,.35),ease(9,dt));cheer=Math.max(0,cheer-dt*2);ufo.pilot.position.y=.56+pulse*.045+Math.min(1,cheer)*.05;ufo.pilot.rotation.z=Math.sin(b*PI)*.13;ufo.pilot.traverse(o=>{if(o.name==='lid')o.visible=round===1&&mode!=='title'&&mode!=='party'&&score>1});
 ufo.bulbs.forEach((m,i)=>m.emissiveIntensity=((Math.floor(b*2)+i)%3===0?2.2:.25)+pulse*.5);
 const on=beaming&&mode==='play'||mode==='title';beam.material.opacity=lerp(beam.material.opacity,on?.5+pulse*.14:0,ease(16,dt));beam.visible=beam.material.opacity>.01;beam.position.set(pos.x,(UH-.2)/2,pos.z);beam.scale.x=beam.scale.z=1+Math.sin(time*18)*.015;ring.position.x=pos.x;ring.position.z=pos.z;ring.material.opacity=mode==='play'?(on?.9:.55):0;ring.scale.setScalar(1+pulse*.1);Music.beam(on&&mode==='play');
 lilyDeck.visible=cat==='deck'&&mode!=='title'&&mode!=='party';lilyFly.visible=cat==='fly';if(lilyDeck.visible)wag(lilyDeck,b);if(lilyFly.visible)wag(lilyFly,b);{const s=Math.floor(b*2)%2;toys.sirens.forEach((m,i)=>m.emissiveIntensity=i===s?2.4:.1)}
 // creatures
 for(const it of[...items]){it.age+=dt;const o=it.o,pop=Math.min(1,it.age*3.2),s=it.sz*(pop<1?pop*(1.25-.25*pop):1),hop=Math.abs(Math.sin((b+(it.bad?.25:0))*PI))*(it.bad?.07:.15)*(mode==='party'||mode==='won'?1.6:1),sq=1+(pulse-.35)*(it.bad?.04:.12);
  if(it.st==='on'){it.a+=(spin+(it.bad?it.dir*.28:0))*dt*1;o.position.set(Math.cos(it.a)*it.q,hop,Math.sin(it.a)*it.q);const y=Math.sin(b*PI*.5+it.ph*6)*.35;o.rotation.y=lerp(o.rotation.y,y,.2);it.b.rotation.x=-.34;it.b.rotation.z=Math.sin(b*PI+it.ph*3)*(it.bad?.05:.12);it.b.scale.set(s*(2-sq),s*sq,s*(2-sq));if(it.b.scale.x<.01)it.b.scale.setScalar(.01);if(it.lily){wag(it.b,b);it.b.rotation.z*=.4}if(o.sh)o.sh.material.opacity=.6+.4*Math.sin(b*PI*2);
   if(beaming&&mode==='play'&&pop===1&&Math.hypot(o.position.x-pos.x,o.position.z-pos.z)<(it.bad?.42:.66)){it.st='up';it.hot=!it.bad&&onBeat()}}
  else if(it.st==='up'){if(!(beaming&&mode==='play')){it.st='fall';it.v.set(vx*.25,0,vz*.25)}else{const q=ease(9,dt);o.position.x=lerp(o.position.x,pos.x,q);o.position.z=lerp(o.position.z,pos.z,q);o.position.y+=(it.bad?1.7:2.9)*dt;o.rotation.y+=7*dt;const c=clamp((UH-.15-o.position.y)/.8,.12,1);it.b.scale.setScalar(it.sz*c);if(o.position.y>UH-.35)collect(it)}}
  else{it.v.y-=12*dt;o.position.addScaledVector(it.v,dt);it.b.scale.setScalar(it.sz);const q=Math.hypot(o.position.x,o.position.z);if(o.position.y<=0&&q<RR){o.position.y=0;it.st='on';it.a=Math.atan2(o.position.z,o.position.x);it.q=clamp(q,.95,2.4)}else if(o.position.y<-5){scene.remove(o);items.splice(items.indexOf(it),1);if(mode==='play')spawn(it.bad)}}}
 for(let i=floats.length;i--;){const p=floats[i];p.t+=dt;p.s.position.y+=dt*.9;p.s.material.opacity=clamp(2.4-p.t*2);const z=Math.min(1,p.t*7);p.s.scale.set(2*z,.5*z,1);if(p.t>1.2){scene.remove(p.s);p.s.material.map.dispose();p.s.material.dispose();floats.splice(i,1)}}
 for(let i=bits.length;i--;){const p=bits[i];p.t+=dt;p.v.y-=7*dt;p.v.multiplyScalar(Math.exp(-1.2*dt));p.m.position.addScaledVector(p.v,dt);p.m.rotation.x+=p.w*dt;p.m.rotation.y+=p.w*.7*dt;if(p.t>2.2){scene.remove(p.m);bits.splice(i,1)}}
 for(let i=puffs.length;i--;){const p=puffs[i];p.t+=dt;p.s.position.addScaledVector(p.v,dt);p.s.scale.setScalar(.3+p.t*.55);p.s.material.opacity=.34*clamp(1-p.t/2.6);if(p.t>2.6){scene.remove(p.s);p.s.material.dispose();puffs.splice(i,1)}}};
title();if(location.hostname==='localhost')window.__g={step,render:()=>R.render(scene,cam),begin,items,cam,ROUNDS,aimP,beamOn(v){beaming=v},get playT(){return playT},ufo,get beaming(){return beaming},get mode(){return mode},get score(){return score}};
let t0=performance.now();const tick=t=>{if(window.__stop)return;const dt=clamp((t-t0)/1000,.001,.05);t0=t;step(dt);R.render(scene,cam);requestAnimationFrame(tick)};requestAnimationFrame(tick);
})();
