"""Music and sound effects, mixed under the narration -> final.wav"""
import json,subprocess,numpy as np,soundfile as sf
SR=48000;T=json.load(open('timing.json'));D=T['dur'];n=int(D*SR);L={l['id']:l for l in T['lines']};PL=T['plen'];rng=np.random.default_rng(3)
v,_=sf.read('voice.wav');v=v[:n];mus=np.zeros(n);fx=np.zeros(n)
tt=lambda d:np.arange(int(d*SR))/SR
hz=lambda m:440*2**((m-69)/12)
S=lambda i:L[i]['start']
def add(b,t,x,g=1):
    i=int(t*SR)
    if 0<=i<n:x=x[:n-i];b[i:i+len(x)]+=x*g
def pluck(m,d=.4):t=tt(d);f=hz(m);return (np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)*np.exp(-t*16)+.15*np.sin(8*np.pi*f*t)*np.exp(-t*30))*np.exp(-t*9)*np.minimum(1,t*400)
def tuba(m,d=.26):t=tt(d);f=hz(m);return np.tanh(1.8*(np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t)))*np.minimum(1,t*90)*np.minimum(1,(d-t)*20)
def nf(d,lo,hi):
    x=rng.normal(size=int(d*SR));F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);F[(f<lo)|(f>hi)]=0;y=np.fft.irfft(F,len(x));return y/np.abs(y).max()
def shk():t=tt(.05);return nf(.05,5000,12000)*np.exp(-t*80)
def whoosh(d=.28):t=tt(d);return nf(d,400,3500)*np.sin(np.pi*t/d)**2
def pop(f=500):t=tt(.09);return np.sin(2*np.pi*(f*t+f*3*t*t))*np.exp(-t*40)
def ding(m=88):t=tt(.9);return (np.sin(2*np.pi*hz(m)*t)+.5*np.sin(2*np.pi*hz(m)*2.01*t))*np.exp(-t*6)
def thud(g=20):t=tt(.25);return np.sin(2*np.pi*90*t*(1-t))*np.exp(-t*g)+.3*nf(.25,100,900)*np.exp(-t*30)
def boing():t=tt(.4);return np.sin(2*np.pi*220*t+6*np.sin(2*np.pi*9*t))*np.exp(-t*7)
def chirp():t=tt(.3);return np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*28*t)>0)*np.sin(np.pi*t/.3)
def munch():t=tt(.08);return nf(.08,900,5000)*np.exp(-t*45)
def fan(ms,st=.09):
    x=np.zeros(int((len(ms)*st+1)*SR))
    for i,m in enumerate(ms):p=pluck(m,.8);k=int(i*st*SR);x[k:k+len(p)]+=p
    return x
def womp():   # sad two-note slide
    t=tt(.75);f=np.where(t<.25,196,185-55*(t-.25));return np.tanh(2*np.sin(2*np.pi*np.cumsum(f)/SR))*np.minimum(1,t*40)*np.minimum(1,(.75-t)*8)
# silence for the comedy: music stops whenever he is ignored
stops=[(S('offer2'),S('house')-.08),(S('house2'),S('rocket')-.08),(L['look']['p']+PL+.95,S('law')-.08),(S('thanks')-.1,S('follow')-.08),(L['end']['p'],D)]
quiet=lambda t:any(a<=t<b for a,b in stops)
e=60/132/2;ch=[(48,[60,64,67]),(45,[60,64,69]),(41,[60,65,69]),(43,[59,62,67])];mel=[2,None,1,2,0,None,1,None,2,1,0,1,2,None,2,None]
i=0
while i*e<D:
    t=i*e;b,c=ch[(i//8)%4]
    if not quiet(t):
        if i%4==0:add(mus,t,tuba(b-(5 if i%8==4 else 0)),.15)
        if i%4==2:[add(mus,t,pluck(m,.2),.07) for m in c]
        if mel[i%16] is not None:add(mus,t,pluck(c[mel[i%16]]+12),.15)
        add(mus,t,shk(),.035 if i%2 else .015)
    i+=1
for a,b in stops: mus[int(a*SR):int(min(b,D)*SR)]*=np.exp(-np.arange(int(min(b,D)*SR)-int(a*SR))/SR*14)
for l in('boss','boss2','offer','house','rocket','law','follow','like','ask'):add(fx,S(l)-.14,whoosh(),.11)
add(fx,.05,fan([72,76,79,84]),.09);add(fx,S('boss2')+.15,fan([67,67,72],.12),.13)
# each ignore: a beat, crickets, and the counter ticks
for l,k in(('offer2',3),('house2',2),('look',0)):
    p=L[l]['p']+PL;add(fx,p+.3,pop(700),.16)
    for j in range(k):add(fx,p+.42+j*.28,chirp(),.045)
add(fx,L['law2']['p']+PL+.3,pop(700),.1)
for j in range(5):add(fx,L['offer2']['p']+PL+.35+j*.16,munch(),.05)
add(fx,S('house')-.05,thud(9),.4);add(fx,S('house')+.05,boing(),.12);add(fx,S('house')+.68*(L['house']['end']-S('house')),ding(84),.08)
rt=S('rocket')-.08
t_=tt(1.75);roar=nf(1.75,60,1400)*np.minimum(1,t_*3)*np.minimum(1,(1.75-t_)*3);add(fx,rt+.55,roar,.22)
bt=S('look')-.08+PL+.42
d=PL+.42;t_=tt(d);add(fx,bt-d,np.sin(2*np.pi*(1900*t_-600*t_*t_))*np.minimum(1,t_*8),.02)
t_=tt(1.1);add(fx,bt,np.tanh(3*nf(1.1,30,700))*np.exp(-t_*4.5),.42);add(fx,bt,thud(6),.5)
for j in range(9):add(fx,bt+.3+j*.07,pop(300+rng.integers(500)),.05)
add(fx,S('law')+.55*(L['law']['end']-S('law')),thud(),.35);add(fx,S('thanks')-.12,womp(),.06)
for j in range(5):add(fx,S('follow')-.08+.25+j*.24,pop(420+j*70),.15);add(fx,S('follow')-.08+.7+j*.24,thud(),.12)
for j in range(34):add(fx,S('like')-.08+.35+j*.055+.63,thud(26),.15)
add(fx,S('zero')+.8*(L['zero']['end']-S('zero')),womp(),.06)
for j,o in enumerate(('opt1','opt2','opt3')):add(fx,S(o),pop(500+j*120),.16)
add(fx,S('top')+.55,ding(91),.12)
p=L['end']['p']+PL      # the look... and the turn away
add(fx,p+.4,fan([72,76,79,84,88],.14),.09);t_=tt(.12);add(fx,p+1.62,nf(.12,900,9000)*np.exp(-t_*25),.2)
add(fx,p+1.75,womp(),.09);add(fx,p+1.95,pop(700),.14)
env=np.convolve(np.abs(v),np.ones(4800)/4800,'same');duck=1-.5*np.clip(env/.05,0,1)
m=v+mus*.5*duck+fx*.75;m[-int(.15*SR):]*=np.linspace(1,0,int(.15*SR))
sf.write('mix.wav',np.stack([m,m],1)/max(1,np.abs(m).max()),SR)
subprocess.run('ffmpeg -v error -y -i mix.wav -af loudnorm=I=-14:TP=-1.2:LRA=11 -ar 48000 final.wav',shell=True,check=True)
