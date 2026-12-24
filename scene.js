import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const TM=window.TIMING, W=window.RW, H=window.RH;
let seed=7; const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}; const pick=a=>a[Math.floor(R()*a.length)];
const ren=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}); ren.setPixelRatio(1); ren.setSize(W,H,false); document.body.appendChild(ren.domElement);
ren.shadowMap.enabled=true; ren.shadowMap.type=T.PCFShadowMap;
const sc=new T.Scene(), cam=new T.PerspectiveCamera(38,W/H,.3,700);
const hemi=new T.HemisphereLight(0xffffff,0xb9c4b0,2.1), sun=new T.DirectionalLight(0xfff4e0,2.3); sc.add(hemi,sun,sun.target);
sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.bias=-.0006; sun.shadow.normalBias=.05;
const VM=new T.MeshLambertMaterial({vertexColors:true});
// ---- geometry helpers
const C=new T.Color();
function tint(g,c){g=g.index?g.toNonIndexed():g; for(const k of Object.keys(g.attributes)) if(!['position','normal'].includes(k)) g.deleteAttribute(k);
  C.set(c); const n=g.attributes.position.count,a=new Float32Array(n*3); for(let i=0;i<n;i++){a[i*3]=C.r;a[i*3+1]=C.g;a[i*3+2]=C.b} g.setAttribute('color',new T.BufferAttribute(a,3)); return g}
const at=(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{g=tint(g,c); g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(1,1,1))); return g};
const box=(w,h,d,c,...p)=>at(new T.BoxGeometry(w,h,d),c,...p);
const rb=(w,h,d,c,r,...p)=>at(new RoundedBoxGeometry(w,h,d,2,r),c,...p);
const cyl=(a,b,h,c,...p)=>at(new T.CylinderGeometry(a,b,h,18),c,...p);
const sph=(r,c,...p)=>at(new T.SphereGeometry(r,16,12),c,...p);
const ico=(r,c,...p)=>at(new T.IcosahedronGeometry(r,1),c,...p);
const M=(list,mat=VM)=>{const m=new T.Mesh(mergeGeometries(list),mat); m.castShadow=m.receiveShadow=true; return m};
const moveG=(gs,x,y,z,ry=0)=>gs.map(g=>g.applyMatrix4(new T.Matrix4().makeRotationY(ry).setPosition(x,y,z)));
const canvasTex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
const decal=(w,h,tex)=>new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map:tex,transparent:true,polygonOffset:true,polygonOffsetFactor:-2}));
// ---- faces
const INK='#1d1a1c';
const eyes={dot:g=>{for(const x of[82,174]){el(g,x,104,13,21,INK);el(g,x+4,96,4,6,'#fff')}},
 happy:g=>{for(const x of[82,174]){ln(g,[[x-20,114],[x,90],[x+20,114]],9)}},
 smug:g=>{for(const x of[82,174]){g.save();g.beginPath();g.rect(x-30,102,60,40);g.clip();el(g,x,104,15,21,INK);g.restore();ln(g,[[x-21,102],[x+21,102]],8)}},
 wide:g=>{for(const x of[82,174]){el(g,x,102,25,29,'#fff');g.lineWidth=6;g.strokeStyle=INK;g.beginPath();g.ellipse(x,102,25,29,0,0,7);g.stroke();el(g,x,104,9,11,INK)}},
 wink:g=>{el(g,82,104,13,21,INK);el(g,86,96,4,6,'#fff');ln(g,[[154,104],[196,104]],9)}};
const el=(g,x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
const ln=(g,p,w)=>{g.strokeStyle=INK;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()};
const cv=(g,a,b,c,w=9)=>{g.strokeStyle=INK;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(...a);g.quadraticCurveTo(...b,...c);g.stroke()};
const mouths={smile:g=>cv(g,[92,162],[128,198],[164,162]),
 open:g=>{g.beginPath();g.moveTo(90,152);g.lineTo(166,152);g.quadraticCurveTo(164,212,128,212);g.quadraticCurveTo(92,212,90,152);g.closePath();g.fillStyle='#d92b2b';g.fill();g.lineWidth=8;g.lineJoin='round';g.strokeStyle=INK;g.stroke()},
 talk:g=>{el(g,128,176,24,20,INK);el(g,128,183,15,10,'#d92b2b')},
 frown:g=>cv(g,[96,190],[128,158],[160,190]),smirk:g=>cv(g,[98,176],[140,190],[172,158]),
 flat:g=>ln(g,[[102,176],[154,176]],9),o:g=>el(g,128,180,13,17,INK),
 wob:g=>{g.strokeStyle=INK;g.lineWidth=9;g.lineCap='round';g.beginPath();g.moveTo(90,178);g.quadraticCurveTo(103,162,116,178);g.quadraticCurveTo(129,194,142,178);g.quadraticCurveTo(155,162,168,178);g.stroke()}};
const brows={none:()=>{},angry:g=>{ln(g,[[54,62],[104,80]],10);ln(g,[[202,62],[152,80]],10)},sad:g=>{ln(g,[[56,76],[100,60]],9);ln(g,[[200,76],[156,60]],9)},one:g=>{ln(g,[[58,74],[104,74]],9);cv(g,[150,62],[176,42],[202,58])},up:g=>{cv(g,[58,62],[82,46],[106,62]);cv(g,[150,62],[174,46],[198,62])}};
const F={smile:['dot','smile'],happy:['happy','open'],talk:['dot','talk','up'],yell:['dot','open','angry'],smug:['smug','smirk','one'],susp:['smug','flat','one'],angry:['dot','frown','angry'],sad:['dot','frown','sad'],shock:['wide','o','up'],worry:['wide','wob','sad'],blank:['dot','flat'],wink:['wink','open','up'],huh:['dot','o','one'],grin:['dot','open','up'],evil:['smug','open','angry']};
const fm={};const faceMat=(n,x='')=>fm[n+x]??=(()=>{const[e,m,b='none']=F[n];const t=canvasTex(256,256,g=>{
  if(x=='glasses'){g.lineWidth=8;g.strokeStyle='#3a2a50';for(const q of[82,174]){g.fillStyle='#ffffff66';g.beginPath();g.arc(q,104,40,0,7);g.fill();g.stroke()}ln(g,[[122,104],[134,104]],7)}
  eyes[e](g);mouths[m](g);brows[b](g);
  if(x=='stache'){g.fillStyle='#2b1a12';g.beginPath();g.moveTo(128,140);g.quadraticCurveTo(80,128,58,158);g.quadraticCurveTo(48,146,52,134);g.quadraticCurveTo(44,172,84,162);g.quadraticCurveTo(114,162,128,150);g.quadraticCurveTo(142,162,172,162);g.quadraticCurveTo(212,172,204,134);g.quadraticCurveTo(208,146,198,158);g.quadraticCurveTo(176,128,128,140);g.fill();g.lineWidth=6;g.strokeStyle='#e8b923';g.beginPath();g.arc(174,102,34,0,7);g.stroke()}
 });return new T.MeshLambertMaterial({map:t,transparent:true,polygonOffset:true,polygonOffsetFactor:-2})})();
// ---- characters
function hair(st,c){const y=1.12; if(st=='short')return[rb(1.52,.5,1.52,c,.2,0,y+.08,-.03),rb(1.52,.8,.5,c,.15,0,.82,-.56)];
 if(st=='bob')return[rb(1.56,.5,1.56,c,.22,0,y+.1,-.02),rb(1.58,1.35,.6,c,.2,0,.5,-.55),rb(.28,1.1,.9,c,.1,-.76,.6,-.25),rb(.28,1.1,.9,c,.1,.76,.6,-.25)];
 if(st=='bun')return[...hair('short',c),sph(.45,c,0,1.65,-.25)];
 if(st=='curly'){const o=[rb(1.5,.9,.5,c,.2,0,.8,-.6)];for(let i=0;i<9;i++){const a=i/9*6.283;o.push(ico(.4,c,Math.cos(a)*.56,1.27+.08*(i%2),Math.sin(a)*.56-.04))}o.push(ico(.55,c,0,1.5,0),ico(.33,c,.3,1.75,.25),ico(.33,c,-.35,1.68,.2),ico(.3,c,.02,1.52,.62));return o}
 return[]}
function hat(h){if(!h)return[]; if(h=='top')return[cyl(1.15,1.15,.12,'#4a2a7a',0,1.2,0),cyl(.8,.72,1.3,'#4a2a7a',0,1.85,0),cyl(.77,.75,.25,'#f2c230',0,1.38,0)];
 if(h=='cop')return[cyl(.98,.8,.42,'#27385f',0,1.42,0),cyl(.8,.8,.25,'#1a2540',0,1.17,0),box(1.1,.08,.5,'#141a2c',0,1.08,.85,.2),cyl(.17,.17,.06,'#f7c92f',0,1.4,.93,1.57)];
 if(h=='chef')return[cyl(.76,.76,.55,'#ffffff',0,1.35,0),sph(.55,'#fff',-.4,1.85,0),sph(.55,'#fff',.4,1.85,0),sph(.6,'#fff',0,1.95,.2),sph(.5,'#fff',0,1.9,-.35)];
 if(h=='mayor')return[cyl(.98,.98,.1,'#222',0,1.18,0),cyl(.7,.7,.8,'#222',0,1.6,0),cyl(.72,.72,.2,'#b22',0,1.32,0)]; return[]}
function headG(o){return[rb(1.42,1.34,1.42,o.skin,.28,0,.67,0),...(o.hat?(o.hs?[rb(1.52,.8,.5,o.hc,.15,0,.72,-.56)]:[]):hair(o.hs,o.hc)),...hat(o.hat)]}
const armG=(o,s)=>[rb(.92,1.3,.92,o.shirt,.12,0,-.5,0),rb(.96,.22,.96,o.cuff||o.shirt,.08,0,-1.08,0),rb(.84,.75,.84,o.skin,.14,0,-1.5,0)];
const legG=(o)=>[rb(.94,1.8,.94,o.pants,.1,0,-.95,0),rb(.98,.32,1.1,o.shoe||'#fff',.1,0,-1.84,.06)];
function torsoG(o){const g=[rb(2,2.05,1,o.shirt,.12,0,1,0),rb(2.05,.24,1.05,o.belt||o.shirt,.08,0,.1,0)];
 if(o.k=='milo')g.push(rb(1.5,.5,.5,o.shirt,.2,0,2.02,-.45),rb(1.1,.5,.12,'#eab308',.05,0,.6,.5),cyl(.04,.04,.6,'#fff',-.25,1.65,.53),cyl(.04,.04,.6,'#fff',.25,1.65,.53));
 if(o.k=='stranger')g.push(box(.7,1.7,.06,'#fff',0,1.15,.5),box(.22,1.1,.08,'#f2c230',0,1.35,.52),box(.12,1.8,.1,'#3a1f63',-.38,1.1,.5),box(.12,1.8,.1,'#3a1f63',.38,1.1,.5));
 if(o.k=='cop')g.push(cyl(.26,.26,.08,'#f7c92f',.52,1.45,.52,1.57),box(.24,.18,.1,'#f7c92f',0,.1,.52),rb(.5,.45,.06,'#22345c',.03,-.5,1.4,.5));
 if(o.k=='baker')g.push(box(1.5,1.5,.08,'#fff',0,.75,.51));
 if(o.k=='mayor')g.push(box(.42,2.35,.08,'#d33',0,1.05,.51,0,0,.7),box(.5,1.2,.05,'#fff',0,1.4,.49));
 if(o.k=='mom')g.push(...[0,1,2].map(i=>sph(.08,'#fff',0,.6+i*.5,.52)));
 return g}
function mk(o){o.hc??='#3b2418';const r=new T.Group(),b=new T.Group();r.add(b);const p=(g,x,y,z)=>{const m=M(g);m.position.set(x,y,z);b.add(m);return m};
 const c={r,b,o};c.torso=p(torsoG(o),0,2,0);c.legL=p(legG(o),-.51,2,0);c.legR=p(legG(o),.51,2,0);c.armR=p(armG(o),-1.5,3.55,0);c.armL=p(armG(o),1.5,3.55,0);c.head=p(headG(o),0,4.05,0);
 c.face=new T.Mesh(new T.PlaneGeometry(1.24,1.24),faceMat('smile',o.fx));c.face.position.set(0,.64,.722);c.face.receiveShadow=true;c.head.add(c.face);sc.add(r);
 c.pose=(x,z,ry,f,a={})=>{r.visible=true;r.position.set(x,a.y||0,z);r.rotation.set(0,ry,0);c.face.material=faceMat(f,o.fx);
  c.armR.rotation.set(-(a.ar||0),0,-(a.arz??.05));c.armL.rotation.set(-(a.al||0),0,(a.alz??.05));c.legL.rotation.x=a.leg||0;c.legR.rotation.x=-(a.leg||0);c.head.rotation.set(a.hx||0,a.hy||0,a.hz||0);b.rotation.set(a.lean||0,0,a.tilt||0);b.scale.setScalar(a.s||1);return c};
 c.walk=(x,z,ry,f,s,a={})=>{const w=Math.sin(s*(a.sp||11));return c.pose(x,z,ry,f,{leg:w*.8,ar:w*.8,al:-w*.8,y:Math.abs(w)*.12,...a})};
 return c}
const skins=['#f3c29b','#eab58b','#c98d5e','#8a5a3a','#f7d0ae'], shirts=['#4fc3b0','#6fa8e8','#f29ac0','#b39ae0','#ffffff','#f4a259','#8fd36b','#e86a6a'], pants=['#3a5a94','#4a3a34','#e9dcc0','#2e3440','#7a5a40'], hairs=['#3b2418','#f2cf52','#d9702e','#6b4226','#1f1b1b','#a06a3a'];
const A={
 milo:mk({k:'milo',skin:'#f0b98d',shirt:'#ffcf24',cuff:'#ffffff',pants:'#2f4a8a',hs:'curly',hc:'#4a2616',shoe:'#e94f37'}),
 mom:mk({k:'mom',skin:'#f0b98d',shirt:'#ff7fa8',pants:'#ffffff',hs:'bob',hc:'#7a3b1c',shoe:'#c2416b'}),
 teacher:mk({k:'mom',skin:'#8a5a3a',shirt:'#3aa39a',pants:'#5a3f7a',hs:'bun',hc:'#1f1b1b',fx:'glasses'}),
 baker:mk({k:'baker',skin:'#f7d0ae',shirt:'#7fb3e6',pants:'#555b66',hat:'chef'}),
 stranger:mk({k:'stranger',skin:'#f3cfae',shirt:'#6d3fb0',cuff:'#fff',pants:'#3a1f63',hs:'short',hc:'#2b1a12',hat:'top',fx:'stache',shoe:'#1b1b1b'}),
 cop:mk({k:'cop',skin:'#c98d5e',shirt:'#33589e',pants:'#22345c',belt:'#15181f',hs:'short',hc:'#1f1b1b',hat:'cop',shoe:'#15181f'}),
 mayor:mk({k:'mayor',skin:'#f3c29b',shirt:'#2d3b52',pants:'#222c3d',hs:'short',hc:'#e9e9e9',hat:'mayor',shoe:'#111'})};
const kids=[0,1,2].map(i=>mk({skin:skins[i*2%5],shirt:shirts[i+1],pants:pants[i],hs:['short','bob','bun'][i],hc:hairs[i+1]}));
const walkers=[0,1,2,3].map(i=>mk({skin:skins[(i*3+1)%5],shirt:shirts[(i*3+2)%8],pants:pants[(i+2)%5],hs:['bob','short','bun','short'][i],hc:hairs[(i*2+1)%6]}));
// crowd
const crowd=[];{for(let row=0;row<9;row++)for(let i=0;i<8;i++){const o={skin:pick(skins),shirt:pick(shirts),pants:pick(pants),hs:pick(['short','bob','bun','short']),hc:pick(hairs)};
 const g=new T.Group();const body=M([...moveG(torsoG(o),0,2,0),...moveG(legG(o),-.51,2,0),...moveG(legG(o),.51,2,0),...moveG(headG(o),0,4.05,0)]);
 const a1=M(armG(o)),a2=M(armG(o));a1.position.set(-1.5,3.55,0);a2.position.set(1.5,3.55,0);const f=new T.Mesh(new T.PlaneGeometry(1.24,1.24),faceMat('smile'));f.position.set(0,4.69,.722);g.add(body,a1,a2,f);
 g.userData={x:(i-3.5)*3.9+(row%2?1:-.6)+(R()-.5)*.8,z:-row*3.3+(R()-.5),ph:R()*6,a1,a2,f};sc.add(g);crowd.push(g)}}
function showCrowd(z,face,s,mode,gap=0,rows=9){crowd.forEach((g,i)=>{const u=g.userData;if(i>=rows*8||(gap&&Math.abs(u.x)<gap)){g.visible=false;return}g.visible=true;let y=0,a=.0,az=.05;
 if(mode=='cheer'){const q=Math.abs(Math.sin(s*7+u.ph));y=q*.7;a=2.7+q*.3;az=.15}
 if(mode=='shake')g.rotation.y=Math.sin(s*9+u.ph)*.22;else g.rotation.y=0;
 if(mode=='back')g.rotation.y=Math.PI;
 g.position.set(u.x,y,z+u.z);u.a1.rotation.set(-a,0,-az);u.a2.rotation.set(-a,0,az);u.f.material=faceMat(face)})}
// dog
const dog=(()=>{const r=new T.Group(),c='#d99a55',d='#8a5426',w='#fff4e4';const b=M([rb(1.5,1.3,2.4,c,.3,0,1.45,0),rb(1.1,.4,1.8,w,.15,0,.95,.1),...[[-.45,.8],[.45,.8],[-.45,-.8],[.45,-.8]].flatMap(([x,z])=>[rb(.48,1,.48,c,.12,x,.5,z),rb(.54,.3,.6,w,.1,x,.15,z+.05)]),cyl(.62,.62,.2,'#2f7de1',0,2.2,1,.5),sph(.16,'#f7c92f',0,1.95,1.55)]);
 const h=M([rb(1.6,1.4,1.3,c,.3,0,0,0),rb(.8,.6,.7,w,.2,0,-.3,.8),rb(.36,.25,.2,'#1d1a1c',.08,0,-.1,1.15),rb(.4,1.2,.7,d,.15,-.9,-.05,0,0,0,-.15),rb(.4,1.2,.7,d,.15,.9,-.05,0,0,0,.15),sph(.2,'#1d1a1c',-.42,.25,.6),sph(.2,'#1d1a1c',.42,.25,.6),sph(.07,'#fff',-.37,.33,.78),sph(.07,'#fff',.47,.33,.78),rb(.36,.5,.1,'#ff7a93',.04,.1,-.75,.95)]);h.position.set(0,2.85,1.1);
 const t=M([rb(.3,1.2,.3,d,.12,0,.5,0)]);t.position.set(0,1.9,-1.1);r.add(b,h,t);sc.add(r);return{r,h,t,pose(x,z,ry,s,y=0){r.visible=true;r.position.set(x,y,z);r.rotation.y=ry;t.rotation.set(-.4,0,Math.sin(s*20)*.6);h.rotation.z=Math.sin(s*3)*.12}}})();
// chicken with top hat
const chick=(()=>{const r=M([rb(2,1.9,2.5,'#fff',.6,0,1.9,0),rb(1.2,1.9,1.1,'#fff',.4,0,3.2,.9),at(new T.ConeGeometry(.35,.8,4),'#ff9d1f',0,3.4,1.75,1.57),rb(.3,.5,.2,'#e33',.1,0,2.95,1.6),sph(.16,'#1d1a1c',-.4,3.65,1.42),sph(.16,'#1d1a1c',.4,3.65,1.42),rb(.4,1.1,1.6,'#e9e9e9',.18,-1.1,2,0),rb(.4,1.1,1.6,'#e9e9e9',.18,1.1,2,0),rb(1,1.3,.5,'#e9e9e9',.2,0,2.8,-1.3,-.5),cyl(.1,.1,1,'#ff9d1f',-.45,.5,0),cyl(.1,.1,1,'#ff9d1f',.45,.5,0),box(.6,.12,.8,'#ff9d1f',-.45,.06,.2),box(.6,.12,.8,'#ff9d1f',.45,.06,.2),
 rb(.7,.16,.1,'#2b1a12',.05,-.4,3.12,1.5,0,0,.25),rb(.7,.16,.1,'#2b1a12',.05,.4,3.12,1.5,0,0,-.25),...moveG(hat('top'),0,2.95,.85)]);sc.add(r);return r})();
// props
const bagT=canvasTex(128,128,g=>{g.fillStyle='#fff3c4';g.font='bold 110px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('$',64,70)});
const mkBag=()=>{const m=M([sph(.95,'#9a6534',0,.85,0),cyl(.42,.3,.5,'#9a6534',0,1.85,0),cyl(.34,.34,.14,'#f2c230',0,1.65,0)]);const d=decal(1,1,bagT);d.position.set(0,.88,.97);m.add(d);sc.add(m);return m};
const bags=Array.from({length:14},mkBag);
const mkCake=()=>{const m=M([cyl(1.1,1.1,.1,'#fff',0,.05,0),cyl(.95,.95,.7,'#ffb3d1',0,.45,0),cyl(.98,.98,.16,'#fff',0,.82,0),cyl(.6,.6,.5,'#a5e0ff',0,1.12,0),cyl(.62,.62,.12,'#fff',0,1.4,0),cyl(.06,.06,.45,'#ffe05c',0,1.65,0),sph(.1,'#ff8a1f',0,1.95,0),...[0,1,2,3,4,5].map(i=>sph(.12,'#e33',Math.cos(i*1.047)*.78,.95,Math.sin(i*1.047)*.78))]);sc.add(m);return m};
const cakes=Array.from({length:26},mkCake);
const bulb=new T.Group();{const a=new T.Mesh(new T.SphereGeometry(.75,20,16),new T.MeshBasicMaterial({color:'#ffe94a'}));a.position.y=.6;bulb.add(a,M([cyl(.38,.3,.5,'#9aa0a8',0,-.2,0)]));for(let i=0;i<8;i++){const q=new T.Mesh(new T.BoxGeometry(.12,.5,.12),a.material);const t=i/8*6.283;q.position.set(Math.cos(t)*1.35,.6+Math.sin(t)*1.35,0);q.rotation.z=t-1.57;bulb.add(q)}sc.add(bulb)}
const medal=M([box(.16,1.1,.05,'#2f7de1',-.22,.6,0,0,0,.35),box(.16,1.1,.05,'#2f7de1',.22,.6,0,0,0,-.35),cyl(.42,.42,.12,'#ffc928',0,0,.03,1.57),cyl(.28,.28,.14,'#ffe27a',0,0,.05,1.57)]);sc.add(medal);
const puffs=Array.from({length:12},()=>{const m=new T.Mesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial({color:'#fff',transparent:true}));sc.add(m);return m});
const poof=(x,y,z,s,sz=1)=>puffs.forEach((p,i)=>{if(s<0||s>.6)return;p.visible=true;const a=i*2.4,q=s/.6,e=1-(1-q)**2;p.position.set(x+Math.cos(a)*e*2.6*sz,y+Math.sin(a*1.7)*e*2*sz,z+Math.sin(a)*e*1.5);p.scale.setScalar((.9-q*.75)*sz);p.material.opacity=1-q*q});
// truck (faces +z)
const truck=(()=>{const g=new T.Group(),c='#d6493a';const w=[];for(const x of[-2.1,2.1])for(const z of[-3.2,3])w.push(cyl(.95,.95,.7,'#24262b',x,.95,z,0,0,1.57),cyl(.45,.45,.74,'#c9ced6',x,.95,z,0,0,1.57));
 g.add(M([rb(4.6,1.3,10,c,.2,0,1.6,0),rb(4.4,2,3.4,c,.3,0,3.1,1.3),box(3.9,1.3,.1,'#2b3a4a',0,3.2,3),box(.1,1.2,2.4,'#2b3a4a',2.2,3.2,1.3),box(.1,1.2,2.4,'#2b3a4a',-2.2,3.2,1.3),box(.25,1.3,5,c,2.15,2.7,-2.6),box(.25,1.3,5,c,-2.15,2.7,-2.6),box(4.5,1.1,.25,c,0,2.6,-5),box(4.8,.4,.3,'#d5d9df',0,1.2,5),rb(.8,.5,.15,'#fff6c9',.06,-1.6,2,5),rb(.8,.5,.15,'#fff6c9',.06,1.6,2,5),box(1.8,.5,.1,'#333',0,1.9,5.02),rb(.6,.4,.12,'#ff3b30',.05,-1.8,1.9,-5.05),rb(.6,.4,.12,'#ff3b30',.05,1.8,1.9,-5.05),box(1.3,.5,.05,'#fff',0,1.6,-5.05),...w]));sc.add(g);return g})();
// ---- town
const winM=new T.MeshLambertMaterial({color:'#a9d8f2',emissive:'#000'}), lampM=new T.MeshLambertMaterial({color:'#fff',emissive:'#000'});
const town=new T.Group();sc.add(town);{
 const S=[],Wn=[],Lm=[];const wall=['#f6c9d8','#ffe08a','#a9dcf5','#c65b46','#b9e3c0','#fff3df','#d7c3f0','#ffb98a'],roof=['#8a3b34','#3d4656','#5a4336','#2f5a4a','#6a4a7a'];
 S.push(box(700,.2,700,'#6cc04a',0,-.25,0),box(18,.2,400,'#4b4d55',0,-.1,-60));
 for(const s of[-1,1]){S.push(box(5.5,.35,400,'#d9d8d4',s*11.9,.02,-60),box(.4,.42,400,'#f3f2ee',s*9.2,.02,-60),box(.25,.02,400,'#fff',s*8.1,.015,-60));for(let z=100;z>-250;z-=5)S.push(box(5.4,.02,.08,'#b7b6b2',s*11.9,.2,z))}
 for(let z=100;z>-250;z-=9)S.push(box(.4,.02,4,'#fff',0,.015,z));
 for(let i=0;i<14;i++)S.push(at(new T.SphereGeometry(60+R()*50,24,10),pick(['#7fd05c','#8ada66','#74c554']),-420+i*65,-38-R()*22,-330-R()*40));
 const house=(x,z,s,c,rc)=>{const g=[],w=[];const h=9+R()*3,d=13,ww=11;g.push(box(ww,h,d,c,0,h/2,0));const dk=new T.Color(c).multiplyScalar(.86);for(let y=.9;y<h;y+=.9)g.push(box(ww+.06,.09,d+.06,dk,0,y,0));
  for(const a of[-1,1])for(const b of[-1,1])g.push(box(.5,h,.5,'#fff',a*ww/2,h/2,b*d/2));
  const sh=new T.Shape();sh.moveTo(-d/2-1,0);sh.lineTo(0,5);sh.lineTo(d/2+1,0);sh.closePath();const ex=new T.ExtrudeGeometry(sh,{depth:ww+1.4,bevelEnabled:false});ex.translate(0,0,-(ww+1.4)/2);
  g.push(at(ex,rc,0,h,0,0,Math.PI/2,0));{const s2=new T.Shape();s2.moveTo(-d/2+.3,0);s2.lineTo(0,4.1);s2.lineTo(d/2-.3,0);const e2=new T.ExtrudeGeometry(s2,{depth:ww+1.5,bevelEnabled:false});e2.translate(0,0,-(ww+1.5)/2);g.push(at(e2,c,0,h,0,0,Math.PI/2,0))}
  g.push(box(1.2,3,1.2,'#a5523f',1.5,h+4.5,3));
  g.push(box(.3,4.6,2.6,'#fff',ww/2,2.5,0),box(.4,4.1,2,pick(['#c0392b','#2d6cc0','#3c8c5a','#e0a030']),ww/2+.05,2.3,0),sph(.14,'#ffd24a',ww/2+.35,2.3,.7),box(3,.5,4.4,'#cfcac2',ww/2+1.3,.25,0),box(3.4,.3,5,rc,ww/2+1.4,5.4,0),box(.3,5,.3,'#fff',ww/2+2.7,2.8,2.1),box(.3,5,.3,'#fff',ww/2+2.7,2.8,-2.1));
  const win=(px,py,pz,ry)=>{const f=[box(.25,2.7,2.3,'#fff'),box(.34,2.75,.14,'#fff'),box(.34,.14,2.3,'#fff'),box(.6,.25,2.7,'#fff',.1,-1.4,0)],m=new T.Matrix4().makeRotationY(ry).setPosition(px,py,pz);f.forEach(q=>g.push(q.applyMatrix4(m)));w.push(box(.3,2.3,1.9,'#fff').applyMatrix4(m))};
  win(ww/2,2.9,4,0);win(ww/2,2.9,-4,0);for(const q of[-4,0,4])win(ww/2,7.2,q,0);for(const q of[-2.5,2.5]){win(q,2.9,d/2,-Math.PI/2);win(q,7.2,d/2,-Math.PI/2)}
  for(let i=0;i<4;i++){g.push(ico(.8,'#3f9a45',ww/2+.9,.6,-5.6+i*1.3+(i>1?6:0)))}
  const ry=s>0?Math.PI:0;S.push(...moveG(g,x,0,z,ry));Wn.push(...moveG(w,x,0,z,ry))};
 let i=0;for(let z=60;z>-200;z-=18){for(const s of[-1,1]){if(!(s==-1&&(z==6||z==-12)))house(s*25,z,s,wall[(i*3+(s>0?2:0))%8],roof[(i*2+(s>0?1:0))%5]);house(s*62,z+6,s,wall[(i*5+3)%8],roof[(i+2)%5]);i++}}
 const tree=(x,z,k)=>{const c=pick(['#3f9a45','#4aa84c','#348a40']);S.push(cyl(.4,.55,3,'#7a5030',x,1.5,z));if(k)for(let j=0;j<3;j++)S.push(at(new T.ConeGeometry(2.8-j*.7,3,8),c,x,3.6+j*1.8,z));else S.push(ico(2.3,c,x,5,z),ico(1.7,c,x+1.4,4.2,z+.5),ico(1.6,c,x-1.3,4.4,z-.4))};
 for(let z=52;z>-190;z-=18)for(const s of[-1,1])tree(s*17.5,z-.5,R()>.6);
 for(const[x,z,k]of[[-22,10,0],[-28,2,1],[-21,-8,0],[-30,-14,0],[-34,8,1],[-24,-17,1]])tree(x,z,k);
 for(let z=42;z>-190;z-=30)for(const s of[-1,1]){S.push(cyl(.16,.2,9,'#2c2f36',s*10,4.5,z),box(2.2,.2,.2,'#2c2f36',s*9,8.9,z),cyl(.3,.75,.5,'#2c2f36',s*8,8.75,z));Lm.push(sph(.42,'#fff',s*8,8.45,z))}
 for(const[x,z]of[[-10.5,14],[10.5,-24],[10.5,20]])S.push(cyl(.4,.45,1.3,'#e33d2e',x,.8,z),sph(.4,'#e33d2e',x,1.5,z),cyl(.2,.2,1.2,'#e33d2e',x,1.05,z,0,0,1.57));
 for(const[x,z,c]of[[-6.4,-44,'#3f7fd0'],[6.4,-30,'#f2b632'],[6.4,-78,'#5aa35a'],[-6.4,-96,'#eee']])S.push(...moveG([rb(3.6,1.3,7.6,c,.3,0,1.3,0),rb(3.1,1.3,3.8,'#2b3a4a',.4,0,2.4,-.2),rb(3.1,.3,3.4,c,.12,0,3.05,-.2),...[[-1.7,2.3],[1.7,2.3],[-1.7,-2.3],[1.7,-2.3]].map(([a,b])=>cyl(.75,.75,.5,'#222',a,.75,b,0,0,1.57)),rb(.6,.35,.1,'#fff6c9',.04,-1.2,1.5,3.8),rb(.6,.35,.1,'#fff6c9',.04,1.2,1.5,3.8)],x,0,z));
 town.add(M(S),M(Wn,winM),M(Lm,lampM))}
// sky
const skyG=new T.SphereGeometry(600,24,24),skyM=new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,depthWrite:false});skyG.setAttribute('color',new T.BufferAttribute(new Float32Array(skyG.attributes.position.count*3),3));const sky=new T.Mesh(skyG,skyM);sc.add(sky);
const stars=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(Array.from({length:500},()=>{const a=R()*6.28,e=.08+R()*1.2;return[Math.cos(a)*Math.cos(e)*500,Math.sin(e)*500,Math.sin(a)*Math.cos(e)*500]}).flat()),3)),new T.PointsMaterial({color:'#fff',size:W/270,sizeAttenuation:false}));
const moon=new T.Mesh(new T.SphereGeometry(20,24,16),new T.MeshBasicMaterial({color:'#fffbe6'}));moon.position.set(-60,190,-400);sc.add(stars,moon);
let mode='';function env(m){if(m==mode)return;mode=m;const n=m=='night';const a=new T.Color(n?'#3b4a8c':'#bfe6ff'),b=new T.Color(n?'#141a44':'#4fa9f5'),p=skyG.attributes.position,c=skyG.attributes.color;for(let i=0;i<p.count;i++){const k=Math.min(1,Math.max(0,p.getY(i)/600)*1.7);C.copy(a).lerp(b,k);c.setXYZ(i,C.r,C.g,C.b)}c.needsUpdate=true;
 stars.visible=moon.visible=n;hemi.intensity=n?2.1:2.1;hemi.color.set(n?'#b4c0ff':'#ffffff');hemi.groundColor.set(n?'#6470a8':'#b9c4b0');sun.intensity=n?2.0:2.3;sun.color.set(n?'#b9c6ff':'#fff4e0');winM.color.set(n?'#ffd977':'#a9d8f2');winM.emissive.set(n?'#c98a1e':'#000');lampM.emissive.set(n?'#ffe08a':'#000')}
// ---- interiors (far away)
const room=(ox,wallc,floorc,extra)=>{const m=M([box(26,.4,26,floorc,0,-.2,0),box(26,16,.5,wallc,0,8,-8),box(.5,16,26,wallc,-11,8,0),box(.5,16,26,wallc,11,8,0),box(26,.7,.3,'#fff',0,.35,-7.65),...extra]);const g=new T.Group();g.add(m);g.position.x=ox;sc.add(g);return g};
const bT=canvasTex(512,256,g=>{g.fillStyle='#2f6b4f';g.fillRect(0,0,512,256);g.fillStyle='#fff';g.font='bold 120px sans-serif';g.textAlign='center';g.fillText('2 + 2 = ?',256,165)});
const cls=room(400,'#fbe3b0','#c98f5a',[box(6.6,3.7,.3,'#8a5a33',0,7.6,-7.6),rb(6,.3,2,'#a86f3d',.1,5.8,2.6,-4),box(.3,2.6,.3,'#8a5a33',3.4,1.3,-4),box(3,3,.1,'#ff8a80',8.3,6.5,-7.6),box(2.4,3,.1,'#80c8ff',-8.3,6.5,-7.6),sph(.4,'#e33',5,3.1,-4)]);{const b=decal(6.1,3.2,bT);b.position.set(0,7.6,-7.4);cls.add(b)}
const liv=room(500,'#a8dcc4','#d8a468',[rb(9,1.6,3.4,'#d94f4f',.4,0,1.2,-4.5),rb(9,3,1.2,'#d94f4f',.4,0,3,-6),rb(1.4,2.6,3.4,'#c94343',.4,-4.6,1.9,-4.5),...Array.from({length:16},()=>ico(.25+R()*.5,'#fff',-1+R()*8,.2+R()*2.6,-4.6+R()*4)),ico(1.1,'#fff',3,2.6,-4.6),ico(1,'#fff',1.4,3.5,-5.6),box(.25,1.6,.25,'#5a4336',4.6,.7,-1,.9,.3,.6),box(4,3,.15,'#fff',-3,8,-7.6),box(3.5,2.5,.2,'#6fb7ea',-3,8,-7.55),box(12,.06,8,'#5a86c0',0,.03,1),cyl(.12,.12,6,'#444',8,3,-5),cyl(.7,1.4,1.4,'#ffe3a0',8,6.4,-5)]);
const bak=room(600,'#ffd0df','#f1e3cf',[rb(14,3,2.4,'#fff',.2,0,1.5,-2),rb(14.4,.3,2.8,'#c98f5a',.1,0,3.1,-2),box(12,.3,1.6,'#a86f3d',0,6,-7),box(12,.3,1.6,'#a86f3d',0,9,-7),...Array.from({length:14},(_,i)=>rb(1.3,.8,.9,pick(['#d99a55','#c57f3a','#e8b06a']),.3,-5.2+(i%7)*1.7,6.55+Math.floor(i/7)*3,-7)),...Array.from({length:8},(_,i)=>box(.9,3,.1,i%2?'#ff7fa8':'#fff',-6.1+i*1.75,1.5,-.76))]);
// ---- shot list
const L=Object.fromEntries(TM.lines.map(l=>[l.id,l])),shots=[];
const sh=(id,w,f,o={})=>shots.push({t:w?(L[id].words[w]?.[1]??L[id].end):L[id].start,f,...o});
const lerp=(a,b,k)=>a+(b-a)*k,ez=k=>1-(1-k)**3,sm=k=>k*k*(3-2*k),cl=k=>Math.min(1,Math.max(0,k));
const camTo=(p,l,p2=p,l2=l,k=0,fov=38)=>{cam.position.set(...p.map((v,i)=>lerp(v,p2[i],k)));cam.lookAt(...l.map((v,i)=>lerp(v,l2[i],k)));if(cam.fov!=fov){cam.fov=fov;cam.updateProjectionMatrix()}
 focus(l[0],l[2],22)};
let fx=0,fz=0;const focus=(x,z,r)=>{sun.target.position.set(x,0,z);sun.position.set(x-22,48,z+34);const c=sun.shadow.camera;c.left=c.bottom=-r;c.right=c.top=r;c.near=1;c.far=170;c.updateProjectionMatrix()};
const talkF=(s,a,b)=>Math.sin(s*24)>0?a:b, wave=s=>2.7+Math.sin(s*14)*.3;
const {milo,mom,teacher,baker,stranger,cop,mayor}=A;
const bag=(i,x,y,z,ry=0,k=1)=>{const b=bags[i];b.visible=true;b.position.set(x,y,z);b.rotation.set(0,ry,0);b.scale.setScalar(k)};
const cake=(i,x,y,z,k=1)=>{const b=cakes[i];b.visible=true;b.position.set(x,y,z);b.scale.setScalar(k)};
const tk=(x,z,ry,s=0)=>{truck.visible=true;truck.position.set(x,Math.abs(Math.sin(s*18))*.08,z);truck.rotation.y=ry};
sh('open',0,(k)=>{camTo([0,50,48],[0,0,-26],[0,30,30],[0,0,-26],sm(k),46);focus(0,-26,42);showCrowd(-14,'smile',0)});
sh('open',3,(k,s)=>{camTo([0,6.2,13],[0,4.2,-8],[0,5.4,8.5],[0,4,-8],k);focus(0,-10,28);showCrowd(-7,s>.35?'happy':'smile',s,'shake')});
sh('mom1',0,(k,s)=>{camTo([0,4.6,11],[0,4,0],[0,4.7,9.6],[0,4.1,0],k);mom.pose(0,0,0,s>.3?'happy':'smile',{ar:wave(s),hz:.08*Math.sin(s*8)})});
sh('mom2',0,(k,s)=>{camTo([.6,4.8,16],[0,3.7,0],[.4,4.8,14.8],[0,3.8,0],k);mom.pose(-1.75,-.3,1.0,talkF(s,'talk','blank'),{al:1.5,alz:0});milo.pose(1.8,.2,-.5,'blank')});
sh('mom2',2,(k,s)=>{camTo([0,4.9,8.5],[0,4.8,0],[0,5,6.6],[0,5,0],ez(k));milo.pose(0,0,0,s<.35?'shock':'sad',{hz:Math.sin(s*30)*.03,hx:.05})});
sh('teach1',0,(k,s)=>{camTo([400,4.8,12],[400,4.5,-3],[400,4.8,10],[400,4.6,-3],k);teacher.pose(400,-3,0,s>.35?'grin':'smile',{ar:1.2,arz:.9})},{in:1});
sh('teach2',0,(k,s)=>{camTo([400,4.7,6],[400,4.7,-3],[400,4.7,5],[400,4.7,-3],k);teacher.pose(400,-3,0,talkF(s,'talk','sad'),{ar:.5,al:.5,arz:1,alz:1,hz:.12})},{in:1});
sh('teach2',4,(k,s)=>{camTo([400,7.6,17],[400,4.6,-3],[400,7.4,16],[400,4.6,-3],k);teacher.pose(400,-3,0,'happy',{ar:.6,al:.6,arz:1.1,alz:1.1,y:Math.abs(Math.sin(s*9))*.2});kids.forEach((c,i)=>c.pose(397.6+i*2.4,5,Math.PI,'blank',{hy:Math.sin(s*5+i)*.3,s:.55}))},{in:1});
sh('dog1',0,(k,s)=>{camTo([12,3.2,20],[12,2.3,8],[12,2.9,17.5],[12,2.3,8],k);dog.pose(12,8,-.2,s,.2+Math.abs(Math.sin(s*9))*.3)});
sh('dog2',0,(k,s)=>{camTo([500,4.6,12.5],[500,3,-2],[500,3.7,8.5],[500,2.7,-2],ez(k));dog.pose(499.6,-.5,.15,s)},{in:1});
sh('me1',0,(k,s)=>{camTo([0,4.4,14],[0,3.7,0],[0,4.5,12],[0,3.9,0],k);milo.pose(0,0,0,'smile')});
sh('me1',2,(k,s)=>{camTo([0,4.6,9.6],[0,4.3,0],[0,4.7,8.8],[0,4.4,0],k);milo.pose(0,0,0,talkF(s,'grin','smile'),{ar:2.2*cl(s*6)+.3*Math.sin(s*14),arz:.25})});
sh('me1',6,(k,s)=>{camTo([0,4.8,6.6],[0,4.8,0],[0,4.9,5.4],[0,4.9,0],ez(k));milo.pose(0,0,0,s>.42?'wink':'smug',{hz:.1})});
sh('cake1',0,(k,s)=>{camTo([603,5.6,11.5],[599.9,3.9,-2],[602.6,5.5,10.5],[599.9,4,-2],k);baker.pose(598.7,-4.2,.3,s>1?'happy':'smile',{y:.4});milo.pose(601.3,.6,-2.2,'grin',{al:1.4});cake(0,599.4,3.25,-1.7,.75)},{in:1});
sh('cake2',0,(k,s)=>{camTo([600,4.6,13],[600,3.7,2],[600,4.7,11.5],[600,3.9,2],k);milo.pose(600,2,0,'happy',{ar:1.45,al:1.45,arz:-.25,alz:-.25,y:Math.abs(Math.sin(s*11))*.3});cake(0,600,1.75+Math.abs(Math.sin(s*11))*.3,4,.95)},{in:1});
sh('cake2',2,(k,s)=>{camTo([0,5,15],[0,4.3,0],[0,5.4,16.5],[0,4.8,0],k);milo.pose(0,1.5,0,'smug',{ar:.3,al:.3,arz:.5,alz:.5});for(let i=0;i<26;i++){const c=i%7,r=Math.floor(i/7),q=cl((s*1.25-i*.032)*7);if(q>0)cake(i,(c-3)*2.1+(r%2?.6:0),r*2+(1-q)*4,-1.6-(c%2)*.5,1)}});
sh('str1',0,(k,s)=>{camTo([7,4.4,18],[-2,3.4,-14],[7,4.2,17],[-1.5,3.2,-8],k);tk(-3.6,lerp(-75,-8,ez(k)),.0,s)});
sh('str1',6,(k,s)=>{camTo([2,3.8,13],[0,3.4,0],[1.4,4,11.5],[0,3.8,0],k);tk(-3.4,-6,0);stranger.pose(1,lerp(-1.4,0,ez(cl(s*4))),0,'smug',{y:Math.max(0,.9-s*5),ar:1.4*cl(s*4-.5),arz:-.3})});
sh('str2',0,(k,s)=>{camTo([0,4.8,9.5],[0,4.6,0],[0,4.9,8.4],[0,4.8,0],k);stranger.pose(0,0,0,talkF(s,'happy','grin'),{ar:wave(s),arz:.2,hz:.08})});
sh('str2',4,(k,s)=>{camTo([0,1.6,9.5],[0,4.4,0],[0,1.5,8.6],[0,4.7,0],k,45);stranger.pose(0,0,0,talkF(s,'grin','wink'),{ar:1.3,al:1.3,arz:.7,alz:.7})});
sh('str2',8,(k,s)=>{camTo([5,6.5,14],[0,3.4,-1],[4.4,6.3,13],[0,3.6,-1],k);showCrowd(-7,'happy',s,'',0,4);stranger.pose(0,1,.3,'grin',{ar:1.4,al:1.4,arz:.2,alz:.2});for(let i=0;i<9;i++){const q=cl(s*2.6-i*.18);if(q>0){const a=i*.7-2.8;bag(i,lerp(a*2.6,(i%3-1)*1.9,q),lerp(3,Math.floor(i/3)*1.3,q)+Math.sin(q*3.14)*3.5,lerp(-6,3.4+(i%2)*.4,q),0,.75)}}});
sh('str2',11,(k,s)=>{camTo([0,5,7.2],[0,4.9,0],[0,5.1,5.4],[0,5.1,0],ez(k));stranger.pose(0,0,0,s>.45?'smug':'grin',{hz:-.1,hx:.05})});
sh('cheer',0,(k,s)=>{camTo([0,8,15],[0,3.8,-8],[0,7,11],[0,3.8,-8],k);focus(0,-10,28);showCrowd(-6,'happy',s,'cheer')});
sh('cheer',4,(k,s)=>{camTo([0,4.7,11.5],[0,4.3,2],[0,4.8,8.6],[0,4.7,2],k);showCrowd(-5,'happy',s+2,'cheer');milo.pose(0,2,0,s>.55?'susp':'blank',{hy:Math.sin(s*2.4)*.25})});
sh('night1',0,(k,s)=>{camTo([4,6,20],[-.6,4.2,-4],[3,5.6,17.5],[-.4,4,-4],k,42);tk(-4,-6,2.7);stranger.walk(2.6,lerp(5,1.5,k),-1.0,'evil',s,{ar:1.2,al:1.2,arz:-.4,alz:-.4});bag(0,1.2,2.1,lerp(5.9,2.4,k),-1,.8)},{n:1});
sh('night1',3,(k,s)=>{camTo([-12,4.3,16],[-13.6,4,4],[-12.2,4.4,14.3],[-13.4,4.2,4],k);milo.pose(lerp(-16.9,-14.3,ez(cl(s*3.5))),3,.4,s>.28?'shock':'blank',{tilt:-.12})},{n:1,tree:1});
sh('night1',6,(k,s)=>{camTo([5,7,18.5],[.2,3.6,0],[4.6,6.6,17],[.2,3.6,0],k);tk(-3.6,-3,2.35+Math.PI*0);const q=(s*1.7)%1;stranger.pose(2.2,1.6,-1.1,'evil',{ar:.6+q*2,al:.6+q*2,arz:-.1,alz:-.1});bag(0,lerp(1.6,-1.4,q),lerp(3.2,3.4,q)+Math.sin(q*3.14)*2.4,lerp(2.4,-.6,q),0,.8);for(let i=1;i<8;i++)bag(i,-2.6+(i%3)*.95,2.2+Math.floor(i/3)*.9,-1.9+(i%2)*1.1,.4,.8)},{n:1});
sh('night1',12,(k,s)=>{camTo([0,4.6,8],[0,4.7,0],[0,4.7,6.3],[0,4.9,0],ez(k));stranger.pose(0,0,0,talkF(s,'evil','smug'),{hx:-.12+Math.sin(s*22)*.05,ar:1.1,al:1.1,arz:-.5,alz:-.5});bag(0,0,2,1.7,0,.85)},{n:1});
sh('cop1',0,(k,s)=>{const z=lerp(-14,8,k);camTo([1.5,4,-1],[0,3.6,-14],[1.5,4,20.5],[0,3.7,8],k);milo.walk(0,z,0,'worry',s,{sp:19,lean:.15})});
sh('cop1',5,(k,s)=>{camTo([.8,4.7,8.4],[0,4.5,0],[.7,4.8,7],[0,4.8,0],k);milo.pose(0,0,.15,talkF(s,'yell','angry'),{al:1.5,alz:.9+Math.sin(s*20)*.08,ar:2.6,arz:.4,y:Math.abs(Math.sin(s*14))*.15})});
sh('cop2',0,(k,s)=>{camTo([0,4.8,8],[0,4.8,0],[0,4.9,6],[0,5,0],ez(k));cop.pose(0,0,0,s>.75?'huh':talkF(s,'talk','huh'),{hz:.2*ez(cl(s*3)),ar:2.5,arz:-.3})});
sh('idea',0,(k,s)=>{camTo([0,5,15],[0,3.2,0],[0,4.8,13],[0,3.5,0],k);milo.pose(0,0,0,'sad',{hx:.2});walkers.forEach((c,i)=>{const d=i%2?1:-1;c.walk(d*(-9+s*5.5+i*1.5),[-3,-5.5,-8,-10.5][i],d*1.57,'happy',s+i)})});
sh('idea',2,(k,s)=>{camTo([0,4.9,10],[0,4.6,0],[0,5.4,9],[0,5.5,0],sm(k));const q=s-(L.idea.words[5][1]-L.idea.words[2][1]);milo.pose(0,0,0,q>0?'shock':'susp',{hx:q>0?-.08:.05,hy:q>0?0:.25,ar:q>0?2.7:1.9,arz:q>0?.25:-.55});if(q>0){bulb.visible=true;bulb.position.set(0,6.75+Math.sin(q*8)*.1,.2);bulb.scale.setScalar(.6*ez(cl(q*5)));bulb.rotation.y=Math.sin(q*5)*.3}});
sh('idea2',0,(k,s)=>{camTo([.5,4.9,6.8],[0,4.8,0],[.3,5,4.9],[0,5,0],k);milo.pose(0,0,.1,s>.9?'smug':'susp',{ar:1.9,arz:-.55,hx:.08})});
sh('morn',0,(k,s)=>{camTo([6.5,5,14],[-1,3.6,-1],[5.6,4.8,12.5],[-1,3.7,-1],k);tk(-3.2,-3,.35);for(let i=1;i<8;i++)bag(i,-5+(i%3)*.95,2.2+Math.floor(i/3)*.9,-6.4+(i%2)*1.2,.4,.85);stranger.pose(1.2,1.5,.35,'happy',{ar:wave(s),arz:.25});bag(0,3.4,0,2.2,.3,1)});
sh('curse1',0,(k,s)=>{camTo([-3.5,5,18],[.1,3.8,0],[-3,5,16.5],[.1,3.9,0],k);tk(5,-6,-.5);milo.walk(lerp(-5,-2,ez(k)),1,1.2,'smile',s);stranger.pose(2,0,-.9,'grin');bag(0,.6,0,1.4,0,.9)});
sh('curse1',6,(k,s)=>{camTo([0,4.7,8],[0,4.5,0],[0,4.8,6.4],[0,4.8,0],k);milo.pose(0,0,0,talkF(s,'worry','shock'),{al:1.5,alz:.5,hx:.05})});
sh('curse2',0,(k,s)=>{camTo([0,4.9,7.6],[0,4.8,0],[0,5,6],[0,5,0],k);stranger.pose(0,0,0,s>.3?'shock':'huh',{ar:1.15,al:1.15,arz:-.5,alz:-.5});bag(0,0,2,1.7,0,.85)});
sh('curse2',3,(k,s)=>{camTo([0,4.2,13],[0,3,0],[0,4,10.5],[0,3,0],k);const q=s-.38;if(q<0)stranger.pose(0,0,s*16,'worry',{al:1.3,ar:1.3,arz:.8,alz:.8});else{chick.visible=true;chick.position.set(0,Math.abs(Math.sin(q*13))*.6,0);chick.rotation.set(Math.sin(q*13)*.08,Math.sin(q*4)*.5,0);chick.scale.setScalar(lerp(1.3,1,ez(cl(q*5))))}poof(0,3,1.6,q)});
sh('str3',0,(k,s)=>{camTo([.6,4.8,7.6],[0,4.8,0],[.4,4.9,6.2],[0,5,0],k);stranger.pose(0,0,0,talkF(s,'yell','worry'),{ar:.7,al:.7,arz:1,alz:1,hz:Math.sin(s*28)*.04})});
sh('me2',0,(k,s)=>{camTo([0,4.7,7.4],[0,4.7,0],[0,4.9,5.2],[0,5,0],sm(k));milo.pose(0,0,0,s<1?talkF(s,'talk','blank'):s<1.6?'smug':'wink',{ar:.4,al:.4,arz:.6,alz:.6,hz:s>1?.12:0})});
sh('run1',0,(k,s)=>{camTo([0,4.9,6.6],[0,4.9,0],[0,5.1,4.3],[0,5.1,0],k);stranger.pose(Math.sin(s*50)*.05,0,0,'worry',{hz:Math.sin(s*44)*.04})});
sh('run1',4,(k,s)=>{camTo([3,4,12],[0,2.8,0],[2.7,3.9,11.3],[0,2.8,0],k);stranger.pose(0,0,.2,'shock',{ar:2.6,al:2.6,arz:.35,alz:.35,y:Math.max(0,Math.sin(s*7))*.7});for(let i=0;i<6;i++){const q=cl(s*3-i*.12),b=q>=1?0:(1-q*q);bag(i,(i-2.5)*1.25,b*4,1.8+(i%2)*1.2,i*.3,.85)}});
sh('run1',8,(k,s)=>{camTo([0,4.6,13],[0,3.4,-4],[0,4.3,12],[0,3,-14],k);const z=lerp(-1,-34,k);stranger.walk(Math.sin(s*7)*1.2,z,Math.PI,'worry',s,{sp:26,ar:2.7+Math.sin(s*30)*.3,al:2.7-Math.sin(s*30)*.3,lean:.1});for(let i=0;i<5;i++)bag(i,(i-2)*1.7,0,2.4+(i%2),i,.85);puffs.forEach((p,i)=>{const d=((s*3+i/12)%1);p.visible=true;p.position.set(Math.sin(i*5)*1.1,.5+d,z+2+d*5);p.scale.setScalar(.65*(1-d));p.material.opacity=.8*(1-d)})},{tail:.0});
sh('hero1',0,(k,s)=>{camTo([0,6.5,15],[0,4,-6],[0,6,12],[0,4,-6],k);showCrowd(-5,'happy',s,'cheer');for(let i=0;i<12;i++)bag(i,(i-5.5)*1.3,2+Math.abs(Math.sin(s*5+i*1.3))*5,-1.5-(i%3),s*3+i,.75)});
sh('hero1',5,(k,s)=>{camTo([-.8,4.8,16],[-.9,4.1,0],[-.8,4.7,13],[-.9,4.2,0],ez(k));showCrowd(-7,'happy',s,'cheer',0,5);const y=Math.abs(Math.sin(s*9))*.25;mayor.pose(-2.9,-.3,.6,'happy',{al:1.5,alz:.1});milo.pose(.3,0,0,'happy',{ar:2.7,al:2.7,arz:.35,alz:.35,y});medal.visible=true;medal.position.set(.3,2.95+y,.72);medal.rotation.z=Math.sin(s*9)*.08});
sh('hero2',0,(k,s)=>{camTo([.8,4.8,10],[0,4.4,0],[.6,4.8,9],[0,4.5,0],k);mom.pose(0,0,.1,'susp',{ar:.9,al:.9,arz:-.6,alz:-.6})});
sh('hero3',0,(k,s)=>{camTo([0,4.9,7.2],[0,4.8,0],[0,5,4.6],[0,5,0],k);mom.pose(0,0,0,s<.55?'huh':talkF(s,'yell','susp'),{hz:s<.55?.15:0,ar:.9,al:.9,arz:-.6,alz:-.6})});
sh('hero3',6,(k,s)=>{camTo([0,4.8,7.5],[0,4.7,0],[0,4.9,6.6],[0,4.8,0],k);const y=0;milo.pose(0,0,0,s<.35?'smile':'worry',{hz:Math.sin(s*40)*.02});medal.visible=true;medal.position.set(0,2.95,.72);medal.rotation.z=0});
sh('end',0,(k,s)=>{camTo([0,4.9,5.8],[0,4.9,0],[0,5,4.4],[0,5,0],ez(k));milo.pose(0,0,0,s>.62?'wink':'smug',{hz:.1});medal.visible=true;medal.position.set(0,2.95,.72)});
shots.sort((a,b)=>a.t-b.t);
const actors=[...Object.values(A),...kids,...walkers].map(c=>c.r).concat(crowd,bags,cakes,puffs,[dog.r,chick,bulb,medal,truck]);
const ntree=M([cyl(.9,1.1,7,'#7a5030',-16.6,3.5,5),ico(3.4,'#3f9a45',-16.6,8.6,5),ico(2.4,'#4aa84c',-14.8,8,5.4)]);sc.add(ntree);
window.shotTimes=shots.map(s=>s.t);
window.draw=t=>{let i=shots.length-1;while(i>0&&shots[i].t>t+1e-4)i--;const S=shots[i],e=i+1<shots.length?shots[i+1].t:TM.dur;actors.forEach(a=>a.visible=false);env(S.n?'night':'day');ntree.visible=!!S.tree;town.visible=!S.in;cls.visible=liv.visible=bak.visible=!!S.in;const s=t-S.t;S.f(cl(s/(e-S.t)),s);sky.position.copy(cam.position);ren.render(sc,cam)};
window.grab=(t,q=.93)=>{window.draw(t);return ren.domElement.toDataURL('image/jpeg',q).slice(23)};
window.ready=true;
