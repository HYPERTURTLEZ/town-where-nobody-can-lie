import {createRequire} from 'module';import fs from 'fs';const {chromium}=createRequire('/')('playwright');
const [,,W,H,out,mode,a,b]=process.argv;const TM=JSON.parse(fs.readFileSync('timing.json'));
const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await br.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log(m.text().slice(0,500)));
await p.setContent('<body></body>');await p.evaluate(([t,w,h])=>{window.TIMING=t;window.RW=w;window.RH=h},[TM,+W,+H]);await p.addScriptTag({path:'bundle.js'});
fs.mkdirSync(out,{recursive:true});let ts;const st=await p.evaluate(()=>window.shotTimes);
if(mode=='shots')ts=st.map((t,i)=>[i,t+((st[i+1]??TM.dur)-t)*.72]).filter(([i])=>i%+b==+a);
else{const n=Math.ceil(TM.dur*24);ts=[];for(let i=+a;i<n;i+=+b)ts.push([i,i/24])}
ts=ts.filter(([i])=>!fs.existsSync(`${out}/${String(i).padStart(5,'0')}.jpg`));
const T0=Date.now();for(const[i,t]of ts){const d=await p.evaluate(t=>window.grab(t),t);const f=`${out}/${String(i).padStart(5,'0')}.jpg`;fs.writeFileSync(f+'.tmp',Buffer.from(d,'base64'));fs.renameSync(f+'.tmp',f)}
console.log(ts.length,'frames',((Date.now()-T0)/ts.length|0)+'ms each');await br.close();
