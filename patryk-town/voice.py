"""Mayor's narration. {P} is never spoken by the voice model: the recorded clip patryk.wav plays there."""
import json,os,re,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
SR=48000
# VOICE=kid (little kid), boy (a bit deeper), deep (movie-trailer man): voice, pitch, speed
VOICE,PITCH,SPEED={'kid':('af_heart',1.2,1.12),'boy':('af_heart',1.04,1.1),'deep':('am_onyx',1.0,1.2)}[os.environ.get('VOICE','kid')]
# id, text, gap after
L=[
('open',"Day one, in {P} town!",.3),
('boss',"I am the mayor.",.15),
('boss2',"He is the boss.",.35),
('offer',"I made him lunch.",.15),
('offer2',"{P}!",1.15),
('house',"So I built him a cabbage house.",.15),
('house2',"{P}?",.95),
('rocket',"Then I launched a cabbage rocket!",.35),
('look',"{P}! Look!",1.15),
('law',"Our town has only one law.",.15),
('law2',"When {P} ignores you, say thank you.",.3),
('thanks',"Thank you.",.45),
('follow',"Every follower is one new person for him to ignore.",.25),
('like',"Every like buys him one more cabbage.",.2),
('zero',"We already have one thousand. He ate zero.",.4),
('ask',"So how do I get his attention tomorrow?",.12),
('opt1',"A cabbage cannon?",.1),
('opt2',"A cabbage parade?",.1),
('opt3',"Or your idea?",.2),
('top',"The top comment decides!",.35),
('end',"One day you will love me, {P}.",2.9),
]
k=Kokoro('../kokoro-v1.0.onnx','../voices-v1.0.bin')
rms=lambda a:np.sqrt(np.mean(a[np.abs(a)>.02]**2))
P,_=sf.read('patryk.wav',dtype='float32'); P=P/rms(P)*.16
def say(text):
    a,sr=k.create(text,voice=VOICE,speed=SPEED/PITCH,lang='en-us')
    a=np.interp(np.arange(0,len(a)-1,sr*PITCH/SR),np.arange(len(a)),a)   # higher and smaller: a little kid
    i=np.where(np.abs(a)>.012)[0]; a=a[max(0,i[0]-500):i[-1]+1500]
    n=600; a[:n]*=np.linspace(0,1,n); a[-n:]*=np.linspace(1,0,n)
    return (a/rms(a)*.13).astype('f4')
t=.15; out=[]; track=[]
for id,text,gap in L:
    s0=t; ps=None
    for part in re.split(r'(\{P\})',text):
        if not re.search(r'\w',part): continue
        if part=='{P}': a=P; ps=t
        else: a=say(part.strip())
        track.append((t,a,part=='{P}')); t+=len(a)/SR+(.02 if part!='{P}' else .04)
    out.append(dict(id=id,start=s0,end=t,p=ps,text=text)); t+=gap
n=int(t*SR); v=np.zeros(n,'f4'); isP=np.zeros(n,'f4')
for s,a,p in track:
    i=int(s*SR); v[i:i+len(a)]+=a[:n-i]
    if p: isP[i:i+len(a)]=1
sf.write('voice.wav',v,SR)
hop=SR//60; env=[float(np.sqrt(np.mean(v[i:i+hop]**2))) for i in range(0,n,hop)]
json.dump(dict(dur=t,plen=len(P)/SR,lines=out,env=[round(min(1,e/.16),2) for e in env]),open('timing.json','w'))
print(round(t,2)); [print(o['id'],round(o['start'],2),round(o['end'],2),o['p'] and round(o['p'],2)) for o in out]
