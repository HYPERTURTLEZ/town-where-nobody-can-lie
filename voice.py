import json,re,numpy as np,soundfile as sf
from concurrent.futures import ThreadPoolExecutor
from kokoro_onnx import Kokoro
import onnxruntime as ort
# id, voice, speed, text, gap after
N='am_puck'
L=[
('open',N,1.2,"In this town, nobody can lie.",.12),
('mom1',N,1.25,"My mom can't lie.",.05),
('mom2','af_bella',1.2,"Your haircut looks terrible!",.1),
('teach1',N,1.25,"My teacher can't lie.",.05),
('teach2','bm_george',1.2,"I don't know the answer either!",.1),
('dog1',N,1.25,"Even our dog can't lie.",.05),
('dog2','am_onyx',1.15,"I ate the couch.",.15),
('me1',N,1.2,"Except me. I'm Milo, and I can lie.",.12),
('cake1',N,1.25,"I told the baker it was my birthday.",.05),
('cake2',N,1.25,"Free cake! Every single day.",.15),
('str1',N,1.25,"Then one day, a stranger drove into town.",.08),
('str2','bm_fable',1.15,"Hi! I'm a banker! Give me all your money, and I'll keep it safe!",.1),
('cheer',N,1.25,"The whole town cheered. They'd never heard a lie before.",.12),
('night1',N,1.25,"But that night, I saw him loading all the money into his truck!",.1),
('cop1',N,1.25,"I ran to the police. He's lying!",.08),
('cop2','am_michael',1.1,"What's lying?",.2),
('idea',N,1.2,"Nobody understood. But then I realized something.",.1),
('idea2',N,1.2,"He thinks nobody here can lie.",.18),
('morn',N,1.2,"The next morning, he waved goodbye.",.12),
('curse1',N,1.2,"So I walked up and said, that money is cursed.",.08),
('curse2',N,1.2,"Whoever takes it turns into a chicken.",.2),
('str3','bm_fable',1.15,"What? That's impossible!",.12),
('me2',N,1.15,"Nobody here can lie. Remember?",.3),
('run1',N,1.25,"He believed every word! He dropped the bags, and ran!",.12),
('hero1',N,1.25,"The town got everything back, and I got a medal!",.1),
('hero2',N,1.25,"Then my mom asked,",.05),
('hero3','af_bella',1.15,"Wait. Did you do your homework?",.35),
('end',N,1.1,"Of course I did.",.15),
]
so=ort.SessionOptions(); so.intra_op_num_threads=1
k=Kokoro.from_session(ort.InferenceSession('kokoro-v1.0.onnx',so,providers=['CPUExecutionProvider']),'voices-v1.0.bin')
def gen(l):
    a,sr=k.create(l[3],voice=l[1],speed=l[2]/1.13,lang='en-gb' if l[1][0]=='b' else 'en-us')
    if l[0]=='dog2':  # deeper, silly dog
        x=np.arange(0,len(a)-1,.86); a=np.interp(x,np.arange(len(a)),a)
    if l[1]==N: a=np.interp(np.arange(0,len(a)-1,1.07),np.arange(len(a)),a) # younger hero
    i=np.where(np.abs(a)>.012)[0]; a=a[max(0,i[0]-300):i[-1]+900]
    return (a/np.sqrt(np.mean(a[np.abs(a)>.02]**2))*.13).astype('f4')
with ThreadPoolExecutor(4) as ex: A=list(ex.map(gen,L))
SR=24000
from pocketsphinx import Decoder
def align(a,text):
    x=np.interp(np.arange(0,len(a)-1,SR/16000),np.arange(len(a)),a); pcm=(np.clip(x,-1,1)*32000).astype('<i2').tobytes()
    disp=text.split(); keys=[re.sub(r"[^a-z']",'',w.lower()) for w in disp]
    dur=len(a)/SR
    try:
        d=Decoder(samprate=16000,loglevel='FATAL')
        for w in set(keys):
            if d.lookup_word(w) is None: d.add_word(w,'M AY L OW',True); print('added',w)
        d.set_align_text(' '.join(keys)); d.start_utt(); d.process_raw(pcm,full_utt=True); d.end_utt()
        s=[(g.word,g.start_frame/100) for g in d.seg() if not re.match(r'[<\[(]',g.word)]
        assert len(s)==len(keys); st=[v[1] for v in s]; ok=True
    except Exception as e:
        c=np.cumsum([0]+[len(w)+1.5 for w in keys]); st=list(c[:-1]/c[-1]*dur); ok=False
    return [[w,float(t)] for w,t in zip(disp,st)],ok
t=.0;out=[];track=[]
for l,a in zip(L,A):
    w,ok=align(a,l[3])
    if not ok: print('fallback',l[0])
    d=len(a)/SR
    out.append(dict(id=l[0],start=t,end=t+d,text=l[3],words=[[x,round(t+s,3)] for x,s in w]))
    track.append((t,a)); t+=d+l[4]
mix=np.zeros(int((t+.1)*SR),'f4')
for s,a in track: i=int(s*SR); mix[i:i+len(a)]+=a
sf.write('voice.wav',mix,SR); json.dump(dict(dur=t,lines=out),open('timing.json','w'))
print(round(t,2)); [print(round(o['start'],2),round(o['end'],2),[ (w,round(s-o['start'],2)) for w,s in o['words']]) for o in out]
