// Everything with a face, built once and then cloned. One unit is about a mushroom and a half.
{
const T=THREE,PI=Math.PI,V=(x,y,z)=>new T.Vector3(x,y,z);
const mat=(c,o)=>new T.MeshStandardMaterial({color:c,roughness:.5,envMapIntensity:.8,...o});
const ink=mat('#1b1020',{roughness:.25}),white=mat('#fffaf0'),blush=mat('#ff8f9c'),green=mat('#86d943',{roughness:.38}),gold=mat('#ffc83d',{metalness:.7,roughness:.25});
const me=(g,m,x=0,y=0,z=0,s)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);if(s)Array.isArray(s)?o.scale.set(...s):o.scale.setScalar(s);o.castShadow=true;return o};
const ball=new T.SphereGeometry(1,24,16),lathe=(p,n=28)=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),n);
const grp=(...a)=>{const g=new T.Group;g.add(...a);return g};
const line=(pts,r,m)=>me(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),14,r,6),m);
const face=(w,y,z,s=1,mood)=>{const g=new T.Group;for(const k of[-1,1]){if(mood==='happy')g.add(line([[k*w-.035*s,y,z],[k*w,y+.04*s,z+.01],[k*w+.035*s,y,z]],.011*s,ink));else g.add(me(ball,ink,k*w,y,z,[.028*s,.038*s,.018*s]),me(ball,white,k*w+.009*s,y+.013*s,z+.016*s,.009*s));g.add(me(ball,blush,k*(w+.06*s),y-.045*s,z-.018*s,[.028*s,.016*s,.012*s]))}
 g.add(line([[-.028*s,y-.035*s,z+.012],[0,y-.058*s,z+.02],[.028*s,y-.035*s,z+.012]],.009*s,ink));return g};

const mushroom=(cap,rim,kind)=>{const cream=mat('#fff0d2'),c=mat(cap,{roughness:.35}),r=mat(rim),g=new T.Group;
 g.add(me(lathe([[0,0],[.15,.0],[.19,.06],[.17,.2],[.13,.34],[.12,.42]]),cream));
 const P=kind===1?[[0,.92],[.05,.9],[.13,.76],[.25,.56],[.36,.42],[.38,.37],[.33,.36]]:kind===2?[[0,.62],[.2,.61],[.36,.55],[.44,.46],[.43,.4],[.36,.38]]:[[0,.76],[.14,.74],[.28,.65],[.37,.5],[.37,.41],[.31,.37]];
 g.add(me(lathe(P.reverse()),c),me(lathe([[.33,.375],[.12,.42]].reverse()),r));
 const R=kind===1?.37:kind===2?.43:.365,n=14;for(let i=0;i<n;i++){const a=i/n*2*PI;g.add(me(ball,r,Math.cos(a)*R,.4,Math.sin(a)*R,.036))}
 if(kind===1)for(const y of[.55,.68])g.add((o=>(o.rotation.x=PI/2,o))(me(new T.TorusGeometry(y===.55?.262:.183,.016,8,30),r,0,y,0)));
 g.add(face(.062,.23,.165,1.05,kind===2?'happy':''));return g};

const leaf=(()=>{const s=new T.Shape,blade=(a,L)=>{const u=[Math.sin(a),Math.cos(a)],v=[u[1],-u[0]],p=[],n=6;for(let i=0;i<=n;i++){const t=i/n,w=L*.15*Math.sin(PI*Math.pow(t,.75))+.004;p.push([t*L-(i<n?L*.02:0),w]);if(i<n)p.push([t*L+L*.055,w*.78])}const o=q=>[u[0]*q[0]+v[0]*q[1],u[1]*q[0]+v[1]*q[1]];return[...p.map(o),...p.slice().reverse().map(q=>o([q[0],-q[1]]))]};
 const g=[];for(const[a,L]of[[0,.52],[.52,.47],[-.52,.47],[1.05,.37],[-1.05,.37],[1.65,.22],[-1.65,.22]]){const q=new T.Shape(blade(a,L).map(p=>new T.Vector2(...p)));g.push(new T.ExtrudeGeometry(q,{depth:.02,bevelEnabled:false}))}return g})();
const fan=m=>grp(...leaf.map(g=>me(g,m)));
const plant=c=>{const g=new T.Group,a=mat('#3fae49',{side:2}),b=mat('#63c94c',{side:2}),pot=mat(c);
 g.add(me(lathe([[0,0],[.17,0],[.225,.26],[.25,.26],[.255,.34],[.2,.34],[.19,.29],[0,.29]]),pot));g.add(me(new T.CylinderGeometry(.018,.022,.2,8),a,0,.38,0));
 const f=fan(b);f.position.set(0,.46,.02);f.rotation.x=-.06;g.add(f);for(const k of[-1,1]){const s=fan(a);s.scale.setScalar(.66);s.position.set(k*.06,.4,-.06);s.rotation.set(-.2,k*.5,-k*.85);g.add(s)}
 // sunglasses
 for(const k of[-1,1])g.add(me(ball,ink,k*.075,.185,.2,[.062,.045,.022]));g.add(me(new T.BoxGeometry(.1,.014,.014),ink,0,.2,.213),line([[-.035,.105,.196],[0,.085,.2],[.04,.11,.197]],.009,ink));return g};

const blunt=(()=>{const g=new T.Group,b=new T.Group,wrap=mat('#a86a3c',{roughness:.7}),seam=mat('#8a5229',{roughness:.7});
 b.add(me(lathe([[0,0],[.075,.0],[.09,.02],[.118,.5],[.112,.62],[0,.62]]),wrap),line([[.03,.02,.086],[-.075,.2,.07],[-.1,.42,.05],[-.06,.6,.1]],.007,seam),me(new T.CylinderGeometry(.103,.099,.075,24),gold,0,.14,0),me(lathe([[.114,.61],[.115,.68],[.09,.73],[0,.745]]),mat('#8f8a92',{roughness:1})),me(new T.TorusGeometry(.108,.016,8,26),mat('#ff7a2f',{emissive:'#ff4a10',emissiveIntensity:1.6}),0,.62,0));b.children[4].rotation.x=PI/2;
 b.add(face(.045,.4,.108,.95,'happy'));const s=mat('#f2ecf5',{transparent:true,opacity:.55});for(const[x,y,q]of[[.02,.84,.05],[-.04,.94,.065],[.03,1.06,.08]])b.add(me(ball,s,x,y,0,q));b.rotation.z=-.14;g.add(b);return g})();
const bong=(()=>{const g=new T.Group,glass=c=>new T.MeshPhysicalMaterial({color:c,transparent:true,opacity:.5,roughness:.06,envMapIntensity:1.8,side:2,depthWrite:false}),G=glass('#b58cff'),rim=mat('#8a4fe0',{roughness:.2});
 g.add(me(lathe([[0,.03],[.15,.03],[.212,.09],[.223,.175],[0,.175]],36),mat('#4fc3e8',{roughness:.2})),me(lathe([[.0,.01],[.16,.01],[.235,.08],[.255,.19],[.21,.31],[.115,.4],[.09,.46],[.09,.92],[.118,.97]],36),G));
 const f=(y,r)=>{const o=me(new T.TorusGeometry(r,.02,8,30),rim,0,y,0);o.rotation.x=PI/2;return o};g.add(f(.97,.118),f(.47,.095),f(.02,.165));
 g.add(line([[.17,.2,.04],[.27,.31,.07],[.34,.42,.09]],.024,rim),me(lathe([[.02,0],[.055,.035],[.078,.1],[.068,.1],[.0,.06]]),rim,.35,.41,.09),me(ball,mat('#58b83f',{roughness:.9}),.35,.505,.09,[.066,.045,.066]));
 const b=mat('#dff8ff',{transparent:true,opacity:.8});for(const[x,y,q]of[[-.09,.24,.025],[.05,.28,.02],[-.02,.34,.017],[.02,.55,.02],[-.02,.68,.016]])g.add(me(ball,b,x,y,.05,q));g.add(face(.075,.2,.243,1.15));return g})();
const head=(s=1,sleepy)=>{const g=new T.Group;g.add(me(ball,green,0,0,0,[.29*s,.25*s,.25*s]),me(ball,green,0,-.11*s,.03*s,[.17*s,.17*s,.17*s]));
 for(const k of[-1,1]){const e=me(ball,ink,k*.115*s,0,.2*s,[.088*s,.115*s,.06*s]);e.rotation.z=k*.42;g.add(e,me(ball,white,k*.095*s,.045*s,.253*s,.02*s));g.add(line([[k*.09*s,.2*s,0],[k*.13*s,.33*s,0],[k*.19*s,.4*s,.02]],.014*s,green),me(ball,gold,k*.19*s,.42*s,.02,.043*s));
  if(sleepy){const l=me(ball,mat('#6fbe35'),k*.115*s,.058*s,.2*s,[.1*s,.075*s,.076*s]);l.rotation.z=k*.42;l.visible=false;l.name='lid';g.add(l)}}
 g.add(line([[-.05*s,-.16*s,.185*s],[0,-.185*s,.198*s],[.05*s,-.16*s,.185*s]],.011*s,ink));return g};
const raver=c=>{const g=new T.Group,suit=mat(c,{metalness:.35,roughness:.3}),h=head(.88);h.position.y=.56;g.add(h,me(lathe([[0,.08],[.13,.08],[.15,.16],[.1,.36],[.05,.42]]),suit));for(const k of[-1,1]){const a=line([[k*.09,.32,0],[k*.24,.33,.02],[k*.31,.52,.02]],.032,green);g.add(a,me(ball,green,k*.31,.54,.02,.045),me(ball,suit,k*.075,.05,.03,[.065,.05,.09]))}
 const n=me(new T.TorusGeometry(.085,.018,8,24),mat('#ff4fa3',{emissive:'#ff2e8f',emissiveIntensity:.8}),0,.385,.01);n.rotation.x=PI/2;g.add(n);return g};
const red=mat('#ff4a4a',{emissive:'#ff1e1e'}),blue=mat('#4a8dff',{emissive:'#1e5cff'});
const star=(()=>{const s=new T.Shape;for(let i=0;i<10;i++){const a=i*PI/5+PI/2,q=i%2?.024:.055;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}return new T.ExtrudeGeometry(s,{depth:.012,bevelEnabled:false})})();
const cop=(()=>{const g=new T.Group,skin=mat('#e9a983'),navy=mat('#2f4fa8',{roughness:.45}),dark=mat('#16204a',{roughness:.35}),tash=mat('#5a3826'),flat=o=>(o.rotation.x=PI/2,o);
 g.add(me(lathe([[0,.02],[.15,.02],[.16,.18],[.245,.24],[.25,.33],[.19,.47],[.08,.54]]),navy),flat(me(new T.TorusGeometry(.243,.026,8,30),dark,0,.25,0)),me(new T.BoxGeometry(.075,.06,.03),gold,0,.25,.255),me(star,gold,.1,.385,.195));
 for(const k of[-1,1])g.add(me(ball,dark,k*.08,.035,.05,[.075,.045,.11]));
 g.add(me(ball,skin,0,.69,0,[.195,.195,.18]),me(ball,skin,0,.67,.185,[.04,.038,.04]));
 for(const k of[-1,1]){const s=me(ball,ink,k*.077,.715,.158,[.068,.05,.03]);s.rotation.z=-k*.12;g.add(s);const m=me(ball,tash,k*.048,.61,.178,[.062,.027,.026]);m.rotation.z=-k*.28;g.add(m)}
 g.add(me(new T.BoxGeometry(.05,.012,.012),gold,0,.73,.185));
 g.add(me(lathe([[.2,.79],[.205,.86],[.275,.95],[.25,.99],[0,1.01]],34),navy),me(new T.CylinderGeometry(.208,.208,.045,30),dark,0,.815,0),me(star,gold,0,.905,.232));const v=me(new T.CylinderGeometry(.215,.215,.018,30,1,false,-PI/2.6,PI/1.3),dark,0,.785,.075);v.rotation.x=.2;g.add(v);
 g.add(me(ball,red,-.055,1.03,0,[.055,.06,.055]),me(ball,blue,.055,1.03,0,[.055,.06,.055]));
 const up=line([[.17,.43,0],[.3,.46,.04],[.33,.62,.07]],.047,navy);g.add(up,me(ball,skin,.33,.68,.07,[.06,.075,.035]));g.add(line([[-.17,.43,0],[-.28,.34,.05],[-.2,.27,.17]],.047,navy),me(ball,skin,-.19,.27,.19,.05));return g})();

// Lily: white, with a grey-brown cap, saddle patches and tail, a white blaze, green-gold eyes and a pink nose
const paint=fn=>{const w=256,h=128,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),d=x.createImageData(w,h),A=[92,80,76],B=[255,250,242];for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=(i+.5)/w*2*PI,b=(j+.5)/h*PI,k=Math.min(1,Math.max(0,fn(-Math.cos(a)*Math.sin(b),Math.cos(b),Math.sin(a)*Math.sin(b))*14+.5)),o=(j*w+i)*4,n=1+(Math.sin(i*1.7+j*.9)*Math.sin(j*2.3))*.03;for(let q=0;q<3;q++)d.data[o+q]=(B[q]+(A[q]-B[q])*k)*n;d.data[o+3]=255}x.putImageData(d,0,0);const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;return new T.MeshStandardMaterial({map:m,roughness:.8,envMapIntensity:.7})};
const lily=(()=>{const g=new T.Group,G=mat('#5c504c',{roughness:.8}),W=mat('#fffaf2',{roughness:.8}),pink=mat('#f0a3a0'),eye=mat('#b5bd5e',{roughness:.2}),big=new T.SphereGeometry(1,48,32),blob=(p,q,r)=>r-Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);
 const body=paint((x,y,z)=>{const p=[x,y,z];return Math.max(blob(p,[.92,.3,-.15],.44),blob(p,[-.95,.12,.0],.46),blob(p,[.75,-.45,-.45],.38),blob(p,[0,.35,-.95],.62),blob(p,[-.45,-.55,-.7],.35))});
 const face=paint((x,y,z)=>{const n=Math.sin(x*23)*.012;if(z<.05)return y+.38+n;const blaze=Math.abs(x+.02)-(.035+Math.max(0,.56-y)*.3)+n,low=y+.14+Math.max(0,Math.abs(x)-.5)*.75+n;return Math.min(blaze,low)});
 g.add(me(big,body,0,.27,-.05,[.235,.29,.25]),me(big,W,0,.32,.09,[.15,.2,.14]));for(const k of[-1,1])g.add(me(big,W,k*.085,.045,.2,[.062,.05,.09]),me(ball,W,k*.085,.17,.15,[.05,.15,.055]),me(big,body,k*.17,.13,-.02,[.1,.13,.17]));
 const h=new T.Group;h.name='head';h.position.set(0,.64,.07);h.add(me(big,face,0,0,0,[.245,.21,.205]),me(ball,W,-.045,-.075,.17,[.062,.048,.05]),me(ball,W,.045,-.075,.17,[.062,.048,.05]));
 for(const k of[-1,1]){const e=me(new T.ConeGeometry(.092,.19,22),G,k*.15,.2,-.01,[1,1,.55]);e.rotation.z=-k*.32;const i=me(new T.ConeGeometry(.055,.13,18),pink,k*.147,.19,.024,[1,1,.5]);i.rotation.z=-k*.32;h.add(e,i);
  h.add(me(ball,ink,k*.097,.005,.17,[.056,.053,.03]),me(ball,eye,k*.097,.005,.177,[.048,.045,.03]),me(ball,ink,k*.095,.005,.199,[.021,.034,.012]),me(ball,white,k*.095+.012,.02,.208,.009));
  for(const q of[-1,0,1])h.add(line([[k*.075,-.075+q*.012,.2],[k*.19,-.07+q*.03,.2],[k*.31,-.095+q*.055,.17]],.0035,white))}
 h.add(me(ball,pink,0,-.045,.217,[.024,.016,.014]),me(ball,ink,.004,-.056,.221,[.011,.007,.008]),line([[-.035,-.092,.213],[-.015,-.1,.218],[0,-.078,.222],[.015,-.1,.218],[.035,-.092,.213]],.005,ink));g.add(h);
 const t=new T.Group;t.name='tail';t.position.set(.1,.07,-.22);t.add(line([[0,0,0],[.2,.02,.02],[.33,.12,.05],[.35,.29,.03],[.28,.4,.02]],.042,G),me(ball,G,.28,.4,.02,.042));g.add(t);return g})();

const saucer=()=>{const g=new T.Group,steel=mat('#cfd6e2',{metalness:.95,roughness:.2,envMapIntensity:1.3}),trim=mat('#ff7a2f',{roughness:.35});
 g.add(me(lathe([[0,-.2],[.3,-.2],[.42,-.15],[.98,-.02],[1.06,.03],[.98,.08],[.55,.2],[.46,.24],[0,.24]],56),steel),me(lathe([[.3,-.205],[.24,-.27],[0,-.27]].reverse(),32),trim));const t=me(new T.TorusGeometry(.5,.045,10,48),trim,0,.22,0);t.rotation.x=PI/2;g.add(t);
 g.bulbs=[];for(let i=0;i<14;i++){const a=i/14*2*PI,m=new T.MeshStandardMaterial({color:'#fff1c0',emissive:['#ffd23f','#ff4fa3','#a6ec4f'][i%3],emissiveIntensity:.4,roughness:.3}),b=me(ball,m,Math.cos(a)*.86,.075,Math.sin(a)*.86,.066);g.add(b);g.bulbs.push(m)}
 const h=g.pilot=head(1.02,true);h.position.set(0,.56,0);g.add(h);const phones=me(new T.TorusGeometry(.3,.034,8,30,PI),trim,0,.0,0);h.add(phones);for(const k of[-1,1])h.add(me(ball,trim,k*.3,-.02,0,[.065,.11,.1]));
 const d=me(new T.SphereGeometry(.5,36,20,0,2*PI,0,PI/2),new T.MeshPhysicalMaterial({color:'#c8f4ff',transparent:true,opacity:.2,roughness:.04,metalness:0,envMapIntensity:2,depthWrite:false}),0,.24,0,[1,1.36,1]);d.castShadow=false;g.add(d);return g};
const label=(t,c,bg)=>{const k=document.createElement('canvas'),g=k.getContext('2d');k.width=512;k.height=128;g.textAlign='center';g.textBaseline='middle';g.font=(t.length>12?56:70)+'px Shrikhand,Georgia,serif';g.lineJoin='round';g.lineWidth=16;g.strokeStyle=bg||'#1d0727';g.strokeText(t,256,66);g.fillStyle=c;g.fillText(t,256,66);const x=new T.CanvasTexture(k);x.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:x,depthTest:false,fog:false}));s.scale.set(2,.5,1);s.renderOrder=9;return s};
window.Toys=()=>({shrooms:[mushroom('#ff8b3d','#ffe0a8',0),mushroom('#b48cf2','#f3dcff',1),mushroom('#39b8b0','#c9f5e6',2),mushroom('#ff7fb2','#ffe1ea',2)],plants:[plant('#ff8b3d'),blunt,plant('#35bdb2'),bong],ravers:[raver('#ff7a2f'),raver('#c65bff'),raver('#2fb7e0'),raver('#ffc83d')],cop,lily,sirens:[red,blue],saucer,label,mat,me,ball,lathe});
}
