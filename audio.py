import json,numpy as np,soundfile as sf,subprocess
SR=48000;T=json.load(open('timing.json'));D=T['dur'];n=int(D*SR)+1;L={l['id']:l for l in T['lines']};rng=np.random.default_rng(3)
W=lambda i,k:L[i]['words'][k][1]
v,sr=sf.read('voice.wav');v=np.interp(np.arange(n)/SR,np.arange(len(v))/sr,v)
mus=np.zeros(n);fx=np.zeros(n)
def add(b,t,x,g=1):
    i=int(t*SR)
    if i<0 or i>=n:return
    x=x[:n-i];b[i:i+len(x)]+=x*g
tt=lambda d:np.arange(int(d*SR))/SR
hz=lambda m:440*2**((m-69)/12)
def pluck(m,d=.35):t=tt(d);f=hz(m);return (np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)*np.exp(-t*18)+.12*np.sin(8*np.pi*f*t)*np.exp(-t*30))*np.exp(-t*9)*np.minimum(1,t*400)
def bass(m,d=.3):t=tt(d);return np.tanh(1.6*np.sin(2*np.pi*hz(m)*t))*np.exp(-t*6)*np.minimum(1,t*300)
def hat():t=tt(.05);return np.diff(rng.normal(size=len(t)),prepend=0)*np.exp(-t*90)
def kick():t=tt(.2);return np.sin(2*np.pi*(50*t+4*(1-np.exp(-t*35))))*np.exp(-t*16)
bpm=126;e=60/bpm/2
maj=[(48,[60,64,67,72]),(45,[60,64,69,72]),(41,[60,65,69,72]),(43,[59,62,67,71])]
mino=[(45,[57,60,64,69]),(41,[57,60,65,69]),(38,[57,62,65,69]),(40,[56,59,64,68])]
ns,ne=L['night1']['start'],L['idea2']['start'];pat=[0,2,1,3,2,1,3,2]
i=0
while i*e<D:
    t=i*e;dark=ns<=t<ne;b,c=(mino if dark else maj)[(i//8)%4]
    stop=L['me2']['end']<=t<L['run1']['start'] or L['hero3']['start']<=t<L['end']['start']
    if not stop:
        add(mus,t,pluck(c[pat[i%8]]+(0 if dark else 12)),.16)
        if i%4==0:add(mus,t,bass(b-12+12),.17);add(mus,t,kick(),.28)
        if i%4==3:add(mus,t,bass(b),.1)
        if i%2 and not dark:add(mus,t,hat(),.03)
    i+=1
def nf(d,lo,hi):x=rng.normal(size=int(d*SR));F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);F[(f<lo)|(f>hi)]=0;y=np.fft.irfft(F,len(x));return y/np.abs(y).max()
def whoosh(d=.28):t=tt(d);return nf(d,400,3500)[:len(t)]*np.sin(np.pi*t/d)**2
def pop(f=500):t=tt(.09);return np.sin(2*np.pi*(f*t+f*3*t*t))*np.exp(-t*40)
def ding(m=88):t=tt(.9);return (np.sin(2*np.pi*hz(m)*t)+.5*np.sin(2*np.pi*hz(m)*2.01*t))*np.exp(-t*6)
def thud():t=tt(.2);return np.sin(2*np.pi*90*t*(1-t))*np.exp(-t*20)+.3*nf(.2,100,900)[:len(t)]*np.exp(-t*30)
def cheer(d):
    t=tt(d);x=sum(nf(d,a,b)[:len(t)]*(1+.4*np.sin(2*np.pi*f*t+f)) for a,b,f in[(500,900,3.1),(1000,1700,4.3),(2000,3000,5.2)]);return x*np.minimum(1,t*8)*np.minimum(1,(d-t)*4)
def engine(d):t=tt(d);return np.tanh(3*np.sin(2*np.pi*48*t+2*np.sin(2*np.pi*12*t)))*np.sin(np.pi*t/d)*.6+.2*nf(d,60,400)[:len(t)]*np.sin(np.pi*t/d)
def bark():t=tt(.13);return np.tanh(4*np.sin(2*np.pi*(330*t-700*t*t)))*np.sin(np.pi*t/.13)
def cluck(f):t=tt(.1);return np.tanh(3*np.sin(2*np.pi*(f*t+1500*t*t)))*np.sin(np.pi*t/.1)
def boing():t=tt(.4);return np.sin(2*np.pi*(220*t)+6*np.sin(2*np.pi*9*t))*np.exp(-t*7)
for l in['mom1','teach1','dog1','me1','cake1','str1','night1','cop1','morn','curse1','run1','hero2']:add(fx,L[l]['start']-.1,whoosh(),.13)
add(fx,W('mom2',2),boing(),.14)
for k in(0,.2):add(fx,L['dog1']['end']-.25+k,bark(),.1)
for i in range(16):add(fx,W('cake2',2)+i*.05,pop(400+i*35),.1)
add(fx,L['me1']['end']-.1,ding(),.1);add(fx,L['cake1']['end'],ding(84),.08)
add(fx,L['str1']['start']+.1,engine(1.6),.16)
for i in range(9):add(fx,W('str2',8)+.35+i*.07,thud(),.2)
add(fx,L['cheer']['start'],cheer(1.9),.07);add(fx,W('night1',6)+.45,thud(),.4)
for i in range(6):add(fx,L['cop1']['start']+i*.165,thud(),.16)
add(fx,W('idea',5),ding(91),.18)
add(fx,W('curse2',3)+.38,nf(.35,200,2500)*np.exp(-tt(.35)*9),.35)
for i,f in enumerate((620,700,650,980)):add(fx,W('curse2',3)+.52+i*.14,cluck(f),.13)
add(fx,L['str3']['start'],boing(),.1)
for i in range(6):add(fx,W('run1',4)+.3+i*.06,thud(),.35)
for i in range(9):add(fx,W('run1',8)+i*.09,thud(),.14)
add(fx,L['hero1']['start'],cheer(L['hero1']['end']-L['hero1']['start']),.07);add(fx,L['hero1']['end']-.4,ding(),.13)
add(fx,W('end',3)+.1,ding(93),.14)
env=np.convolve(np.abs(v),np.ones(4800)/4800,'same');duck=1-.45*np.clip(env/.06,0,1)
m=v*1.0+mus*.55*duck+fx*.8
sf.write('mix.wav',np.stack([m,m],1)/max(1,np.abs(m).max()),SR)
subprocess.run('ffmpeg -v error -y -i mix.wav -af loudnorm=I=-14:TP=-1.2:LRA=9 -ar 48000 final.wav',shell=True,check=True)
# captions
ts=lambda t:f"{int(t//3600)}:{int(t//60%60):02d}:{t%60:05.2f}"
KEY={'lie','lying','cursed','chicken','milo','banker','money'}
ev=[];ws=[]
for l in T['lines']:
    for i,(w,t) in enumerate(l['words']):ws.append([w,t,l['words'][i+1][1] if i+1<len(l['words']) else l['end']+.08])
import re
i=0
while i<len(ws):   # merge very short words with the next so each caption is readable
    w,a,b=ws[i]
    while b-a<.13 and i+1<len(ws) and ws[i+1][1]-b<.02 and w[-1] not in '.!?,':i+=1;w+=' '+ws[i][0];b=ws[i][2]
    c=re.sub(r'[.,]$','',w);key=any(re.sub(r"[^a-z]",'',q.lower()) in KEY for q in w.split())
    if key:c=' '.join(q.upper() if re.sub(r"[^a-z]",'',q.lower()) in KEY else q for q in c.split())
    tag=r'{\fscx78\fscy78\t(0,70,108,108)\t(70,120,100,100)'+(r'\c&H3CE1FF&' if key else '')+'}'
    ev.append(f"Dialogue: 0,{ts(a)},{ts(b)},C,,0,0,0,,{tag}{c}");i+=1
open('cap.ass','w').write("""[Script Info]
PlayResX: 1080
PlayResY: 1920
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: C,Fredoka,122,&H00FFFFFF,&H00FFFFFF,&H00141014,&H80000000,1,0,0,0,100,100,0,0,1,9,3,2,60,60,430,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""+'\n'.join(ev)+'\n')
