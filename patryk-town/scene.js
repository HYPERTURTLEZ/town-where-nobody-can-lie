import * as T from 'three';
const TM=window.TIMING,W=window.RW,H=window.RH;
let seed=11;const R=()=>{seed=seed*16807%2147483647;return seed/2147483647};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ez=k=>k*k*(3-2*k),mix=(a,b,k)=>a+(b-a)*k;
const L=Object.fromEntries(TM.lines.map(l=>[l.id,l]));
const Ps=TM.lines.filter(l=>l.p!=null).map(l=>l.p);
const env=t=>TM.env[Math.floor(t*60)]||0;
const isP=t=>Ps.some(p=>t>=p&&t<p+TM.plen);
const pAge=t=>{const p=Ps.filter(p=>p<=t).pop();return p==null?99:t-p};

const ren=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.setSize(W,H);ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;
const sc=new T.Scene();sc.background=new T.Color('#a9dcf5');sc.fog=new T.Fog('#a9dcf5',26,70);
const cam=new T.PerspectiveCamera(40,W/H,.1,120);
sc.add(new T.HemisphereLight('#eef6ff','#b9b3c4',2.1));
const sun=new T.DirectionalLight('#fff0d8',2.6);sun.position.set(7,13,10);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,far:50});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sc.add(sun);

const mats={};const mat=c=>mats[c]??=new T.MeshLambertMaterial({color:c,flatShading:true});
const add=(p,g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const m=new T.Mesh(g,typeof c=='string'?mat(c):c);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=m.receiveShadow=true;p.add(m);return m};
const box=(w,h,d)=>new T.BoxGeometry(w,h,d),cyl=(a,b,h,s=8)=>new T.CylinderGeometry(a,b,h,s),ico=(r,d=1)=>new T.IcosahedronGeometry(r,d);
const grp=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
function tex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return new T.MeshLambertMaterial({map:t})}
const txt=(g,s,x,y,px,c)=>{g.font=`700 ${px}px Fredoka`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y)};
const WOOD='#6b4128';

// ---- a cabbage: pale heart wrapped in leaves
function cabbage(p,r,x=0,y=0,z=0){const g=grp(p,x,y,z);g.scale.setScalar(r);add(g,ico(.82,1),'#c3e88a',0,0,0);
for(let i=0;i<5;i++){const a=i/5*6.28,l=grp(g);l.rotation.y=a;add(l,ico(.8,1),i%2?'#6cbf4c':'#83cf58',0,-.12,.3,-.25).scale.set(.95,1.02,.72);add(l,box(.07,1.0,.05),'#dff3b8',0,-.1,.875,-.2)}
for(let i=0;i<5;i++){const a=i/5*6.28+.6,l=grp(g);l.rotation.y=a;add(l,ico(.7,1),'#439a3f',0,-.5,.62,.75).scale.set(1.05,1,.25)}return g}
function rearEars(p,x,y,z,s,c='#8d6f55'){for(const q of[-1,1]){const g=grp(p,x+q*.45*s,y,z);g.rotation.z=-q*.16;g.scale.setScalar(s);add(g,ico(.5,1),c,0,.75,0).scale.set(.55,1.7,.3);add(g,ico(.4,1),'#e6b3a5',0,.75,.1).scale.set(.42,1.6,.16)}}

// ---- meadow, path, cabbage trees
add(sc,new T.PlaneGeometry(200,200),'#8fd15f',0,0,0,-Math.PI/2);
add(sc,new T.PlaneGeometry(3.6,40),'#ecd9a6',0,.02,6,-Math.PI/2).castShadow=false;
for(let i=0;i<60;i++){const q=i%2?1:-1;add(sc,ico(.16+R()*.12,0),'#d9c188',q*(1.85+R()*.15),.04,-13+i*.65)}
for(let i=0;i<50;i++){const x=(i%2?1:-1)*(2.6+R()*9),z=-6+R()*16;add(sc,ico(.09,0),['#fff','#ffd84a','#ff9fc4'][i%3],x,.14,z)}
function tree(x,z,s){const g=grp(sc,x,0,z);g.scale.setScalar(s);add(g,cyl(.2,.3,1.7,7),'#8a5a38',0,.85,0);cabbage(g,1.15,0,2.4,0).rotation.y=R()*6}
for(let i=0;i<26;i++)tree(-20+i*1.6+R()*.8,-14-R()*6,1.25+R()*.8);
for(const[x,z,s]of[[-6.6,-5,1.2],[6.8,-5.5,1.3],[5.2,-1.5,.85],[-9,1,1.2],[10,2,1.2]])tree(x,z,s);
for(let i=0;i<7;i++)add(sc,ico(9+R()*4,1),i%2?'#7cc254':'#6cb54c',-36+i*12,-4.5,-40);
for(let i=0;i<7;i++){const g=grp(sc,-17+i*6,11+R()*5,-32);for(let j=0;j<4;j++)add(g,ico(1.3+R()*.7,1),'#ffffff',j*1.5-2,R()*.6,0).castShadow=false}

// ---- cabbage cottages with rabbit ears
function cottage(x,z,r,ry=0){const g=grp(sc,x,0,z);g.rotation.y=ry;cabbage(g,r,0,r*.82,0).rotation.y=.63;rearEars(g,0,r*1.55,0,r*.75);
add(g,box(r*.62,r*.95,.2),'#7a4a2c',0,r*.45,r*1.06);add(g,box(r*.5,r*.85,.24),'#e8622c',0,r*.42,r*1.06);add(g,ico(.07*r),'#f2b731',r*.16,r*.42,r*1.06+.16);
for(const q of[-1,1]){add(g,cyl(r*.2,r*.2,.16,10),'#7a4a2c',q*r*.6,r*1.02,r*.92,Math.PI/2,0,-q*.5);add(g,cyl(r*.155,r*.155,.2,10),'#ffe9a3',q*r*.6,r*1.02,r*.93,Math.PI/2,0,-q*.5)}return g}
cottage(-3.9,-5.4,1.35,.25);cottage(4,-6,1.25,-.25);
const mansion=cottage(16,-1,2.1);for(const x of[-1,1])cabbage(sc,.4,16+x*1.7,.38,1.7);
add(sc,new T.PlaneGeometry(2.2,12),'#ecd9a6',16,.025,7,-Math.PI/2);
{const s=grp(sc,16,3.05,1.45);add(s,box(2.3,.62,.12),'#3b2416');add(s,new T.PlaneGeometry(2.18,.52),tex(872,208,(g,w,h)=>{g.fillStyle='#fff6df';g.fillRect(0,0,w,h);txt(g,"PATRYK'S HOUSE",w/2,h/2+6,104,'#3b2416')}),0,0,.07)}

// ---- town gate
const gate=grp(sc,0,0,-2.6);
for(const x of[-2.35,2.35]){add(gate,box(.34,4.1,.34),WOOD,x,2.05,0);cabbage(gate,.36,x*1.02,5.1,0)}
add(gate,box(5.0,1.7,.2),'#3b2416',0,4.0,0);rearEars(gate,0,4.7,-.1,.85);
add(gate,new T.PlaneGeometry(4.82,1.54),tex(1446,462,(g,w,h)=>{g.fillStyle='#fff6df';g.fillRect(0,0,w,h);g.fillStyle='#4a9e42';g.fillRect(0,342,w,120);txt(g,'PATRYK TOWN',w/2,180,200,'#3b2416');txt(g,'POP. 1  ·  HE DOES NOT CARE',w/2,407,70,'#fff')}),0,4.0,.11);

// ---- throne, picnic, rocket, law board
const throne=grp(sc);add(throne,box(1.7,.35,1.5),'#c8372f',0,.175,0);add(throne,box(1.5,.12,1.3),'#f2b731',0,.4,0);add(throne,box(1.6,2.1,.2),'#f2b731',0,1.4,-.75);add(throne,box(1.35,1.85,.1),'#c8372f',0,1.35,-.62);for(const q of[-1,1]){add(throne,ico(.2,1),'#f2b731',q*.75,2.5,-.75)}
const rocket=grp(sc);cabbage(rocket,.75,0,1.2,0);add(rocket,new T.ConeGeometry(.42,.8,8),'#e8622c',0,2.2,0);for(let i=0;i<3;i++){const g=grp(rocket);g.rotation.y=i*2.09+.5;add(g,box(.12,.8,.5),'#e8622c',0,.65,.72,.35)}add(rocket,cyl(.3,.42,.35,8),'#6b7280',0,.35,0);
const flame=add(rocket,new T.ConeGeometry(.34,1.3,7),new T.MeshBasicMaterial({color:'#ffb52e'}),0,-.45,0,Math.PI);flame.castShadow=false;
const fume=[...Array(16)].map(()=>add(sc,ico(.4,1),'#ffffff'));
const blast=grp(sc);const bl0=add(blast,ico(1,1),new T.MeshBasicMaterial({color:'#ffd84a',transparent:true})),bl1=add(blast,ico(.7,1),new T.MeshBasicMaterial({color:'#fff7d1',transparent:true}));
const bits=[...Array(26)].map((_,i)=>add(sc,ico(.2+R()*.14,0),i%3?'#6cbf4c':'#c3e88a'));
const law=grp(sc,1.05,0,-.6);for(const x of[-.95,.95])add(law,box(.15,1.6,.15),WOOD,x,.8,-.05);add(law,box(2.5,2.0,.14),'#3b2416',0,2.15,0);
add(law,new T.PlaneGeometry(2.36,1.86),tex(708,558,(g,w,h)=>{g.fillStyle='#fff6df';g.fillRect(0,0,w,h);g.fillStyle='#e2403a';g.fillRect(0,0,w,150);txt(g,'THE LAW',w/2,82,112,'#fff');txt(g,'1. Got ignored?',w/2,235,76,'#3b2416');txt(g,'Say thank you.',w/2,330,76,'#3b2416');txt(g,'2. See rule 1.',w/2,465,62,'#8a6a50')}),0,2.15,.08);
const pile=[...Array(34)].map((_,i)=>{const c=cabbage(sc,.27+R()*.08),a=i*2.4,r=1.15+(i%12)*.1;c.userData={x:Math.cos(a)*r*1.15,z:Math.sin(a)*r*.8+(i%2?.2:0),y:.25+Math.floor(i/14)*.4,d:i*.055};return c});

// ---- the mayor: short brown hair, white tee, blue trousers, lettuce in hand
function person({SKIN='#f2c3a0',HAIR='#6d5138',H2='#7c5e42',tee='#eceaea',pants='#2f62ad',chief=false}){const r=grp(sc),b=grp(r);
const leg=[-1,1].map(q=>{const g=grp(b,q*.17,.62,0);add(g,box(.27,.5,.3),pants,0,-.25,0);add(g,box(.29,.16,.42),'#f4f4f4',0,-.54,.05);return g});
add(b,box(.78,.76,.46),tee,0,.98,0);add(b,box(.8,.08,.48),chief?'#d9d6d8':tee,0,.64,0);
// mayor's sash and medal
if(chief){const sash=add(b,box(.17,.98,.02),'#e8622c',0,.99,.245,0,0,.72);sash.scale.y=.98;add(b,cyl(.13,.13,.05,10),'#f2b731',.24,.76,.27,Math.PI/2)}
const arm=[-1,1].map(q=>{const g=grp(b,q*.5,1.28,0);add(g,box(.24,.32,.28),tee,0,-.12,0);add(g,box(.19,.36,.21),SKIN,0,-.42,0);add(g,box(.21,.17,.23),SKIN,0,-.62,0);return g});
const leaf=grp(arm[0],0,-.74,.12);add(leaf,ico(.21,0),'#4fae4b',0,-.05,.1).scale.set(1.1,1.25,.35);add(leaf,ico(.15,0),'#7fcf62',.1,.03,.15).scale.set(1,1.2,.35);add(leaf,box(.04,.3,.03),'#d9f0c0',0,-.05,.19);
const h=grp(b,0,1.4,0);add(h,box(.86,.8,.74),SKIN,0,.42,0);
add(h,box(.9,.2,.78),HAIR,0,.86,-.01);add(h,box(.9,.42,.3),HAIR,0,.62,-.25);add(h,box(.8,.07,.05),HAIR,0,.76,.37);for(let i=0;i<5;i++)add(h,box(.13,.09,.62),H2,-.32+i*.16,.97,0);
for(const q of[-1,1]){add(h,box(.13,.25,.2),SKIN,q*.48,.43,0);add(h,box(.05,.13,.1),'#dfa283',q*.535,.43,.02)}
const eye=[-1,1].map(q=>{const g=grp(h,q*.2,.47,.375);add(g,box(.15,.17,.02),'#fff');add(g,box(.09,.13,.03),'#3b4d63',-q*.01,-.005,.005);add(g,box(.03,.04,.035),'#fff',.02,.035,.007);return g});
const brow=[-1,1].map(q=>add(h,box(.19,.045,.04),HAIR,q*.2,.63,.385));
add(h,box(.1,.09,.08),'#e8b08c',0,.36,.4);for(const q of[-1,1])add(h,box(.14,.07,.01),'#f0a392',q*.3,.28,.374);
const mouth=add(h,box(.24,.1,.02),'#7a2a2a',0,.17,.375),teeth=add(h,box(.2,.035,.025),'#fff',0,.2,.377);
return{r,pose(t,o){const p=Object.assign({x:0,z:0,ry:0,al:-.35,ar:0,alz:0,arz:0,hx:0,hy:0,hz:0,sad:.3,talk:1,y:0,leaf:1},o);r.visible=true;r.position.set(p.x,p.y,p.z);leaf.visible=!!p.leaf;leaf.rotation.y=p.show?1.45:0;leaf.scale.setScalar(p.show?1.45:1);r.rotation.y=p.ry;
const e=p.talk?env(t):0,bob=Math.sin(t*5)*.012+e*.03;b.position.y=bob;b.rotation.set(p.lean||0,0,Math.sin(t*2.2)*.012);
arm[0].rotation.set(p.al,0,-.08-p.alz);arm[1].rotation.set(p.ar,0,.08+p.arz);h.rotation.set(p.hx-e*.06,p.hy,p.hz+Math.sin(t*3)*.015);
const bl=(t*1000%2600)<110?.12:1;eye.forEach(g=>g.scale.y=bl);brow.forEach((m,i)=>{m.position.y=.63+e*.03;m.rotation.z=(i?-1:1)*(p.sad*.4-.05)});
const o2=cl(e*1.5);mouth.scale.set(1-.25*o2,.35+o2*1.6,1);mouth.position.y=.18-o2*.03;teeth.visible=o2>.2;teeth.position.y=.18+o2*.045}}}
const mayor=person({chief:true}),folk=[['#e2403a','#2b2018','#3a2c22','#c98d66'],['#8a4fc9','#e0b04a','#edc566','#f2c3a0'],['#f2b731','#a3401f','#b8502c','#f6d2b5'],['#2aa6a0','#1d1714','#2d2420','#8a5a3c'],['#ff7fb0','#6d5138','#7c5e42','#f2c3a0']].map(([tee,HAIR,H2,SKIN])=>person({tee,HAIR,H2,SKIN,pants:'#4a4f63'}));

// ---- PATRYK, a very large hare
const FUR='#8d6f55',FUR2='#a98a6b',DK='#4a3a30',CR='#f1e6d8';
const hare=(()=>{const r=grp(sc),b=grp(r);
const body=add(b,ico(.62,1),FUR,0,.68,-.18);body.scale.set(.92,1.1,1.15);const chest=add(b,ico(.45,1),FUR2,0,1.0,.16);chest.scale.set(.9,1.25,.85);
add(b,ico(.36,1),CR,0,.52,.26).scale.set(.95,1,.8);add(b,ico(.18,1),CR,0,.42,-.92);
for(const q of[-1,1]){add(b,ico(.36,1),FUR,q*.44,.4,-.28).scale.set(.6,1,1.2);add(b,box(.24,.14,.75),FUR2,q*.44,.08,.12);add(b,cyl(.09,.11,.85,7),FUR2,q*.2,.44,.42,-.12);add(b,box(.17,.12,.28),CR,q*.2,.06,.52)}
const h=grp(b,0,1.62,.24);const sk=add(h,ico(.38,1),FUR,0,.08,.04);sk.scale.set(.88,.98,1.05);const mz=add(h,ico(.24,1),FUR2,0,-.06,.36);mz.scale.set(.95,.85,1);
for(const q of[-1,1])add(h,ico(.125,1),CR,q*.09,-.14,.5);
const nose=add(h,box(.12,.07,.06),'#d98a86',0,.02,.6);
const eye=[-1,1].map(q=>{const g=grp(h,q*.27,.14,.27);add(g,ico(.1,2),'#e9a23b');add(g,ico(.075,2),'#17100c',q*.02,0,.045);add(g,ico(.024,1),'#fff',q*.035+.01,.045,.105);return g});
const lid=[-1,1].map(q=>add(h,box(.22,.05,.12),DK,q*.27,.26,.3));
const jaw=add(h,box(.14,.12,.08),'#7a2a2a',0,-.24,.47);for(const q of[-1,1])add(h,box(.045,.09,.03),'#fff',q*.026,-.21,.56);
for(const q of[-1,1])for(let i=0;i<3;i++)add(h,box(.42,.008,.008),'#f5efe6',q*.3,-.06-i*.04,.47,0,q*.3,q*(.18-i*.16)).castShadow=false;
const ear=[-1,1].map(q=>{const g=grp(h,q*.17,.36,-.06);add(g,ico(.5,1),FUR,0,.55,0).scale.set(.3,1.2,.16);add(g,ico(.4,1),'#c79c8c',0,.55,.055).scale.set(.22,1.15,.1);add(g,ico(.2,1),'#231a16',0,1.04,0).scale.set(.5,.75,.45);return g});
const crown=grp(h,0,.42,.08);add(crown,cyl(.2,.18,.12,8),'#f2b731');for(let i=0;i<6;i++)add(crown,new T.ConeGeometry(.055,.17,4),'#f2b731',Math.sin(i*1.047)*.17,.13,Math.cos(i*1.047)*.17);add(crown,ico(.045),'#e2403a',0,.01,.2);
return{r,pose(t,o){const p=Object.assign({x:0,y:0,z:0,ry:0,s:1,hx:0,hy:0,hz:0,sad:0,eat:0,say:0},o);r.visible=true;r.position.set(p.x,p.y,p.z);r.rotation.y=p.ry;r.scale.setScalar(p.s);
const a=pAge(t),k=a<TM.plen?Math.sin(a/TM.plen*Math.PI):0;b.position.y=0;b.scale.set(1,1+Math.sin(t*4)*.008,1);
h.rotation.set(p.hx,p.hy,p.hz);h.position.y=1.62+(p.eat?Math.sin(t*26)*.018:0);
ear.forEach((g,i)=>{const q=i?1:-1;g.rotation.set(-.12+p.sad*.5+Math.sin(t*2+i*2)*.04,0,-q*(.16+(i?.4:0)+p.sad*1.5)+(i?k*Math.sin(t*30)*.12:0))});
nose.position.y=.02+Math.sin(t*22)*.012;lid.forEach((m,i)=>{m.position.y=.255-.035;m.rotation.z=(i?-1:1)*(p.sad*.45)});
jaw.scale.y=p.chew?.4+.4*Math.sin(t*14):.2;jaw.position.y=-.19;
const bl=(t*1000%3100)<120?.1:p.lazy??.72;eye.forEach(g=>g.scale.y=bl)}}})();

// ---- shots. The hare always looks away from whoever is talking to him.
const shots=[],sh=(id,f,off=0)=>shots.push({t:Math.max(0,L[id].start-.08+off),f});
const cm=(a,b,c,d,k)=>{cam.position.set(...a.map((v,i)=>mix(v,c[i],k)));cam.lookAt(...b.map((v,i)=>mix(v,d[i],k)))};
const M0={x:.75,z:.6,ry:-.1},H0={x:-.85,z:.5,ry:-.15,hy:-.35};
const offer={al:-1.35,alz:.55,ry:-.75,hy:-.1};             // holding the cabbage leaf out to him
const puff=(t,x,z,n=16,k=1)=>fume.forEach((m,i)=>{const a=t-i*.045;if(i>=n||a<0||a>1.7)return;m.visible=true;const q=i*2.4;m.position.set(x+Math.cos(q)*a*1.7*k,.3+a*.5,z+Math.sin(q)*a*1.1*k);m.scale.setScalar(Math.sin(a/1.7*Math.PI)*.8+.01)});
sh('open',(k,s,t)=>{cm([.4,2.6,13.6],[0,3.2,0],[.2,2.5,11.2],[0,2.95,0],ez(k));mayor.pose(t,{...M0,arz:2.5+Math.sin(t*11)*.3,ry:0});hare.pose(t,H0)});
sh('boss',(k,s,t)=>{cm([.75,2.05,6.2],[.75,1.65,0],[.75,2,5.5],[.75,1.65,0],k);mayor.pose(t,{...M0,ry:0,ar:-1.45,arz:-.75,hx:-.1});hare.pose(t,{...H0,x:-2.2})});
sh('boss2',(k,s,t)=>{cm([-.75,1.5,8.2],[-.1,1.75,0],[-.65,1.5,6.9],[-.05,1.8,0],ez(k));throne.visible=true;throne.position.set(-.35,0,-.2);hare.pose(t,{x:-.35,y:.45,z:-.05,hy:-.25,lazy:.5});mayor.pose(t,{x:1.15,z:.5,ry:-.6,lean:.35,hx:.2,ar:-.6,arz:.3})});
const meme=(t,o={},h={})=>{hare.pose(t,{x:-.5,z:.5,ry:-.1,hy:-.42,...h});mayor.pose(t,{x:1.0,z:1.25,show:1,...offer,...o,al:(o.al??-1.35)-.45})};
sh('offer',(k,s,t)=>{cm([.3,2.3,9],[.05,1.55,.5],[.25,2.2,8.3],[.05,1.6,.5],k);meme(t,{al:-1.0-.35*ez(k)})});
sh('offer2',(k,s,t)=>{const a=s-TM.plen;cm([.2,2.2,7.8],[.0,1.6,.8],[.1,2.1,6.7],[-.02,1.65,.8],ez(cl(s/2)));meme(t,{al:-1.35+Math.sin(t*14)*.12,sad:a>.25?1:0,hx:a>.6?.12:0},{chew:a>.3})});
sh('house',(k,s,t)=>{cm([16.9,2.9,13],[16,2.9,0],[16.5,2.7,11],[16,2.8,0],ez(k));const g=back(s*2.2);mansion.scale.set(1+(1-g)*.3,Math.max(.02,g),1+(1-g)*.3);puff(s,16,1.6,16,1.9);mayor.pose(t,{x:17.35,z:3,ry:-.35,arz:2.4+Math.sin(t*12)*.2,alz:2.4-Math.sin(t*12)*.2,al:0,sad:0})});
sh('house2',(k,s,t)=>{const a=s-TM.plen;mansion.scale.setScalar(1);cm([16.2,2.5,11.5],[16.05,2.2,1],[16.1,2.4,10.2],[16.05,2.1,1],ez(k));hare.pose(t,{x:15.35,z:3.1,ry:-2.75,hy:-.1});mayor.pose(t,{x:16.95,z:3,ry:-.55,hy:-.2,al:-.9,alz:.9,sad:a>.2?1:.2,hx:a>.6?.18:0})});
sh('rocket',(k,s,t)=>{const u=Math.max(0,s-.95),y=u*u*5.5;cm([.5,1.9,11.5],[.1,2.3,0],[.5,1.6,11.5],[.1,4.2,0],ez(cl((s-.9)/1.2)));gate.visible=false;rocket.visible=true;rocket.position.set(.2+(u?0:Math.sin(s*60)*.03),y+.1,-.6);flame.visible=s>.55;flame.scale.y=.8+.4*Math.sin(t*70);if(s>.5)puff(s-.5,.2,-.6,16,1.3);mayor.pose(t,{x:1.5,z:1.3,ry:-.5,arz:2.4,hx:-cl(u)*.5,al:-.2,sad:0});hare.pose(t,{x:-1.35,z:1.6,ry:-.3,hy:-.3})});
const boomT=TM.plen+.42;
sh('look',(k,s,t)=>{const a=s-boomT,sk=a>0?Math.exp(-a*4)*.12:0;gate.visible=false;cm([.2,1.7,8.6],[.02,2.6,.5],[.15,1.7,8],[0,2.55,.5],k);cam.position.x+=Math.sin(t*90)*sk;cam.position.y+=Math.cos(t*77)*sk;
if(a>0){blast.visible=a<.5;blast.position.set(.9,6.2,-7);blast.scale.setScalar(.5+a*7);bl0.material.opacity=bl1.material.opacity=cl(1-a*2);bits.forEach((m,i)=>{m.visible=true;const q=i*2.4,v=1.5+(i%5)*.8;m.position.set(.9+Math.cos(q)*v*a*2.1,6.2+Math.sin(q)*v*a*2-a*a*2.6,-7+(i%4)*a*2.2);m.rotation.set(t*6+i,t*5,0)})}
else{rocket.visible=true;flame.visible=true;rocket.position.set(.9,3+s*2.4,-7);rocket.rotation.z=0}
hare.pose(t,{x:-.55,z:1.6,ry:-.05,hy:-.2,lazy:.5,chew:a>.4});mayor.pose(t,{x:.95,z:.5,ry:-.35,arz:2.75+Math.sin(t*16)*.15,al:-.3,sad:a>.5?1:0,hx:a<.1?-.15:0})});
sh('law',(k,s,t)=>{gate.visible=false;cm([.35,2.2,11.2],[.2,1.95,0],[.3,2.1,10.2],[.2,1.95,0],ez(k));law.visible=true;mayor.pose(t,{x:-1.05,z:.7,ry:.3,ar:-1.2,arz:.9,hx:-.05})});
sh('law2',(k,s,t)=>{gate.visible=false;cm([.35,2.1,10],[.1,1.85,0],[.3,2.1,9.2],[.1,1.85,0],k);law.visible=true;mayor.pose(t,{x:.3,z:1.4,ry:-.5,hy:-.2,al:-1.25,alz:.5});hare.pose(t,{x:-1.0,z:1.6,ry:-2.6,hy:0})});
sh('thanks',(k,s,t)=>{cm([.35,2.1,5.2],[.35,1.75,1],[.35,2.05,4.8],[.35,1.75,1],k);mayor.pose(t,{x:.35,z:1.4,ry:0,hx:.15,sad:1.2,al:-.3});gate.visible=false;law.visible=true});
sh('follow',(k,s,t)=>{cm([.3,3.1,12.4],[0,2.2,0],[.2,2.9,11.2],[0,2.15,0],ez(k));[[-1.75,-.9],[-.65,-1.3],[.5,-1.2],[1.6,-.8],[2.05,.6]].forEach(([x,z],i)=>{const a=s-.25-i*.24;if(a<0)return;const y=Math.max(0,1.6*Math.sin(Math.min(1,a/.45)*Math.PI));folk[i].pose(t+i*.37,{x,z,y,ry:-x*.12,al:-1.2-Math.sin(t*9+i)*.4,alz:.1,talk:0,sad:0})});mayor.pose(t,{x:.95,z:1.6,ry:-.2,ar:-1.3,arz:.6});hare.pose(t,{x:-.6,z:2.2,hy:-.5,ry:-.1,lazy:.5})});
const rain=(s,t)=>pile.forEach(c=>{const u=c.userData,a=s-.35-u.d;if(a<0)return;c.visible=true;const y=u.y+Math.max(0,7-a*a*16);c.position.set(-.45+u.x,y,.9+u.z);c.rotation.set(a<.66?a*5:u.d*3,u.d*9,0)});
sh('like',(k,s,t)=>{cm([.3,3,11],[0,2.6,.5],[.2,2.7,9.8],[0,2.1,.5],ez(k));rain(s,t);hare.pose(t,{x:-.45,z:.9,ry:0,hy:-.3});mayor.pose(t,{x:1.75,z:-.2,ry:-.4,arz:2.5+Math.sin(t*12)*.2,hx:-.2,sad:0})});
sh('zero',(k,s,t)=>{cm([-.2,2.3,7.4],[0,1.75,.8],[-.3,2.1,5.9],[-.1,1.7,.8],ez(k));rain(9,t);hare.pose(t,{x:-.45,z:.9,ry:0,hy:-.25-.3*ez(cl((s-.8*(L.zero.end-L.zero.start))*2)),lazy:.45});mayor.pose(t,{x:1.0,z:-.55,ry:-.35,hy:-.2,al:-.2,arz:.6,sad:.8})});
sh('ask',(k,s,t)=>{cm([.3,3.4,11.2],[0,3.3,0],[.25,3.2,10],[0,3.2,0],ez(k));const top=t>=L.top.start;mayor.pose(t,{...M0,...(top?{ar:-.35+Math.sin(t*12)*.25,arz:.4,hx:.08}:{ar:-1.7,arz:-.35,hz:.14+Math.sin(t*3)*.04})});hare.pose(t,H0)});
// finale: he turns, he looks... he turns away
sh('end',(k,s,t)=>{const a=t-L.end.p-TM.plen,look=ez(cl((a-.35)/.7))-ez(cl((a-1.65)/.35));const z=ez(cl(s/3.6));cm([.2,2.2,7.8],[0,1.65,.8],[.08,2.1,6.4],[-.02,1.7,.8],z);meme(t,{sad:a>1.8?1.1:a>.7?-.1:.5,hx:a>1.85?.2:0,al:-1.35+.75*cl(look)-(look>.5?.1*Math.sin(t*20):0)},{hy:mix(-.5,.95,cl(look)),ry:mix(-.2,.15,cl(look)),lazy:mix(.6,1.12,cl(look))})});

// ---- overlays: counters, captions, choices
const out=document.createElement('canvas');out.width=W;out.height=H;const g=out.getContext('2d'),U=W/1080;
const back=x=>{x=cl(x);return 1+2.7*(x-1)**3+1.7*(x-1)**2};
const F=(px)=>g.font=`700 ${px}px Fredoka, "Noto Color Emoji"`;
function rr(x,y,w,h,r,c){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function out1(s,x,y,px,c,sc=1,rot=0){g.save();g.translate(x,y);g.rotate(rot);F(px);g.textAlign='center';g.textBaseline='middle';const m=g.measureText(s).width;sc*=Math.min(1,960/m);g.scale(sc,sc);g.lineJoin='round';g.lineWidth=px*.24;g.strokeStyle='#1b1430';g.shadowColor='rgba(0,0,0,.35)';g.shadowOffsetY=6*U;g.strokeText(s,0,0);g.shadowColor='transparent';g.fillStyle=c;g.fillText(s,0,0);g.restore()}
const CAP={open:['DAY 1 in','{P} TOWN 🐰'],boss:['','I am the mayor. 🎖️'],boss2:['','He is the BOSS. 👑'],offer:['','I made him lunch. 🥬'],offer2:['','{P}!'],house:['So I built him a','CABBAGE HOUSE 🏠'],house2:['','{P}?'],rocket:['Then I launched a','CABBAGE ROCKET 🚀'],look:['{P}!','LOOK! 💥'],law:['Our town has','only ONE law. 📜'],law2:['When {P} ignores you,','say thank you. 🙏'],thanks:['','Thank you. 🥲'],follow:['Every follower =','1 more person to ignore 🙄'],like:['Every like =','1 more cabbage 🥬'],zero:['We already have 1,000.','He ate ZERO.'],ask:['',''],opt1:['',''],top:['The top comment','DECIDES 👇'],end:['One day you will love me,','{P}. ❤️']};
const frac={house:.65,rocket:.65,law:.53,follow:.3,like:.48,zero:.7},second=Object.fromEntries(Object.entries(frac).map(([i,f])=>[i,f*(L[i].end-L[i].start)]));
function caps(t){let l=null;for(const x of TM.lines)if(CAP[x.id]&&t>=x.start-.02)l=x;if(!l)return;const s=t-l.start,[a,b]=CAP[l.id],y=1440;
if(l.id=='end'&&t>l.p+TM.plen+.35)return;                    // let the stare play clean
const word=(str,yy,t0,big,c)=>{const p=str.includes('{P}'),solo=str.replace('{P}','').length<8,q=t-t0;if(!str||q<0)return;const on=l.p!=null&&p&&t>=l.p&&t-l.p<TM.plen;out1(str.replace('{P}','PATRYK'),540,yy,p&&solo?140:big,p&&solo?'#ff8a3c':c,mix(.5,1,back(q*7))*(on?1+.1*env(t):1),on?Math.sin(t*45)*.02:0)};
const pa=a.includes('{P}'),pb=b.includes('{P}');
const t2=pb?l.p:l.id=='look'?l.p+TM.plen+.03:l.id=='law2'?l.p+TM.plen+.62:a?l.start+(second[l.id]||.5):l.start;
word(a,y,l.start,a.replace('{P}','').length<8&&pa?140:70,'#ffd84a');word(b,y+(l.id=='look'?140:a?112:60),t2,92,'#fff')}
// every time he hears his name, the counter goes up once he has clearly ignored it
const IGN=[...Ps.slice(1,-1).map(p=>p+TM.plen+.3),L.end.p+TM.plen+1.95];
function hud(t){const s=t-L.offer2.start+.2;if(s<0)return;const y=-220+292*back(s*4);
const n=IGN.filter(p=>t>=p).length,last=IGN.filter(p=>t>=p).pop(),bump=last!=null&&t-last<.45?Math.sin((t-last)/.45*Math.PI):0;
const v=t<L.like.start?0:Math.round(1000*ez(cl((t-L.like.start-.7)/1.6)));
const pp=t>L.follow.start&&t<L.follow.start+1.6?1+.06*Math.abs(Math.sin((t-L.follow.start)*8)):1,cc=t>L.like.start&&t<L.like.start+2?1+.05*Math.abs(Math.sin((t-L.like.start)*8)):1;
const chip=(x,w,lab,val,z)=>{g.save();g.translate(x+w/2,y+62);g.scale(z,z);rr(-w/2,-62,w,124,30,'rgba(27,20,48,.84)');g.textAlign='left';g.textBaseline='middle';F(30);g.fillStyle='#cfc6e6';g.fillText(lab,-w/2+30,-28);F(54);g.fillStyle='#fff';g.fillText(val,-w/2+30,24);g.restore()};
chip(48,330,'POPULATION','👤 1',pp);chip(702,330,'CABBAGES','🥬 '+v.toLocaleString('en-US'),cc);
g.save();g.translate(540,y+192);g.scale(1+.28*bump,1+.28*bump);g.rotate(bump*Math.sin(t*50)*.03);rr(-250,-42,500,84,42,bump?'#ff5a4f':'#e2403a');F(44);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText('DAY 1 · IGNORED: '+n,0,3);g.restore()}
function opts(t){const e=L.end.start-.1;if(t<L.ask.start||t>=e)return;out1('How do I get his attention?',540,384,80,'#fff',back((t-L.ask.start)*6));
[['opt1','💥','Cabbage cannon'],['opt2','🎉','Cabbage parade'],['opt3','🤔','Your idea?']].forEach(([id,e,s],i)=>{const a=t-L[id].start;if(a<0)return;const z=mix(.5,1,back(a*6));g.save();g.translate(540,500+i*122);g.scale(z,z);g.shadowColor='rgba(20,10,40,.3)';g.shadowBlur=18*U;g.shadowOffsetY=8*U;rr(-360,-52,720,104,32,'#fff');g.shadowColor='transparent';g.textAlign='left';g.textBaseline='middle';F(56);g.fillStyle='#1b1430';g.fillText(e,-318,4);g.fillText(s,-226,4);g.restore()})}
function floats(t){const s=t-L.like.start;if(s<0||s>2.2)return;for(let i=0;i<10;i++){const a=(s-i*.16)/1.0;if(a<0||a>1)continue;g.save();g.globalAlpha=Math.min(1,(1-a)*3);const x=mix(180+(i*197)%720,860,ez(a)),y=mix(1240,190,ez(a));F(72);g.textAlign='center';g.fillText('❤️',x,y);g.restore()}}

window.shotTimes=shots.map(s=>s.t);
const props=[throne,rocket,law,blast,...fume,...bits,...pile];
window.draw=t=>{let i=shots.length-1;while(i&&shots[i].t>t+1e-4)i--;const S=shots[i],e=shots[i+1]?.t??TM.dur;
[mayor,hare,...folk].forEach(c=>c.r.visible=false);props.forEach(m=>m.visible=false);gate.visible=true;S.f(cl((t-S.t)/(e-S.t)),t-S.t,t);
const a=pAge(t),z=a<TM.plen?Math.sin(Math.min(1,a/TM.plen)*Math.PI):0;cam.fov=40-2.4*z;cam.rotation.z+=z*Math.sin(t*40)*.006;cam.updateProjectionMatrix();
const c=cam.position;sun.target.position.set(c.x,0,c.z-9);sun.target.updateMatrixWorld();sun.position.set(c.x+6,13,c.z+1);
ren.render(sc,cam);g.setTransform(1,0,0,1,0,0);g.drawImage(ren.domElement,0,0);g.setTransform(U,0,0,U,0,0);floats(t);hud(t);opts(t);caps(t)};
window.grab=t=>{window.draw(t);return out.toDataURL('image/jpeg',.94).slice(23)};
