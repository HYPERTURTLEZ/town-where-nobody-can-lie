// node render.mjs W H outdir all|shots|t1.5,3 worker workers
import {createRequire} from 'module';import fs from 'fs';const {chromium}=createRequire('/')('playwright');
const [,,W,H,out,mode,a,b]=process.argv,TM=JSON.parse(fs.readFileSync('timing.json')),FPS=30;
const font=fs.readFileSync('../node_modules/@expo-google-fonts/fredoka/700Bold/Fredoka_700Bold.ttf').toString('base64');
const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await br.newPage();
p.on('pageerror',e=>{console.log('ERR',e.message);process.exitCode=1});
await p.setContent('<body></body>');await p.evaluate(async([t,w,h,f])=>{window.TIMING=t;window.RW=w;window.RH=h;const ff=new FontFace('Fredoka',`url(data:font/ttf;base64,${f})`,{weight:'700'});await ff.load();document.fonts.add(ff)},[TM,+W,+H,font]);
await p.addScriptTag({path:'bundle.js'});fs.mkdirSync(out,{recursive:true});
let ts=[];if(mode=='shots'){const st=await p.evaluate(()=>window.shotTimes);st.forEach((t,i)=>{const e=st[i+1]??TM.dur;ts.push(t+(e-t)*.3,t+(e-t)*.8)});ts=ts.map((t,i)=>[i,t])}
else if(mode[0]=='t')ts=mode.slice(1).split(',').map((t,i)=>[i,+t]);
else for(let i=0;i<Math.ceil(TM.dur*FPS);i++)ts.push([i,i/FPS]);
ts=ts.filter(([i])=>i%b==a&&!fs.existsSync(`${out}/${String(i).padStart(5,'0')}.jpg`));const T0=Date.now();
for(const[i,t]of ts)fs.writeFileSync(`${out}/${String(i).padStart(5,'0')}.jpg`,Buffer.from(await p.evaluate(t=>window.grab(t),t),'base64'));
console.log(ts.length,'frames',((Date.now()-T0)/ts.length|0)+'ms each');await br.close();
