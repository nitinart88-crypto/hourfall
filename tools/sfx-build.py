# เสียงชุดใหม่ของ HOURFALL: สังเคราะห์ทุกเสียงจากชั้นเสียงย่อย (ต้นเสียง + เนื้อเสียง + หางเสียง) สเตอริโอ 44.1 kHz
# โน้ตทุกตัวอยู่ในกลุ่ม C D E G A ให้เข้ากับเพลงในเกม (ทั้งสามเพลงอยู่ในกลุ่ม C / Am)
# ผล: public/assets/sfx/pack2-1.mp3 pack2-2.mp3 และ 2/*.mp3 + public/js/sfx-bank.js (ตำแหน่งไฟล์ และจังหวะกระแทก)
import numpy as np,ctypes,subprocess,os,json,sys,re
from scipy.signal import lfilter,butter,fftconvolve,sosfilt
SR=44100;L=ctypes.CDLL('/home/claude/snd/svf.so');D=np.ctypeslib.ndpointer(np.float64);L.svf.argtypes=[D,D,ctypes.c_double,ctypes.c_int,D,ctypes.c_int,ctypes.c_double]
R=np.random.default_rng(1);OUT={};LEAD={}
n_=lambda d:max(8,int(d*SR));T=lambda d:np.arange(n_(d))/SR
def vf(x,f,q=1,m=1):
    x=np.ascontiguousarray(x,np.float64);f=np.ascontiguousarray(np.broadcast_to(f,x.shape),np.float64);y=np.zeros_like(x);L.svf(x,f,q,m,y,len(x),SR);return y
wn=lambda d:R.standard_normal(n_(d))
def pk(d):x=lfilter([.049922,-.095993,.050612,-.004408],[1,-2.494956,2.017265,-.522189],wn(d));return x/np.std(x)
def br(d):x=lfilter([1],[1,-.985],wn(d));return x/np.std(x)
def ev(d,*p,c=1.6): # ซองเสียง (เวลา, ระดับ) โค้งแบบธรรมชาติ
    t=T(d);y=np.zeros(len(t));p=[(0,0)]+list(p) if p[0][0]>0 else list(p)
    for (a,u),(b,v) in zip(p,p[1:]):
        m=(t>=a)&(t<=b);k=(t[m]-a)/max(1e-9,b-a);y[m]=u+(v-u)*(k**c if v>u else 1-(1-k)**c)
    y[t>p[-1][0]]=p[-1][1];return y
def gl(d,*p): # ทางเดินความถี่ (log)
    t=T(d);return np.exp(np.interp(t,[a for a,_ in p],[np.log(b) for _,b in p]))
def dc(d,tau,a=.002):t=T(d);return np.exp(-t/tau)*np.minimum(1,t/a)
def st(x,pan=0,w=0): # โมโน -> สเตอริโอ พร้อมความกว้าง (หน่วงต่างกันเล็กน้อย)
    if x.ndim==2:return x
    pan=np.broadcast_to(pan,x.shape);l=x*np.cos((pan+1)*np.pi/4);r=x*np.sin((pan+1)*np.pi/4)
    if w:k=int(w*SR);r=np.concatenate([np.zeros(k),r[:-k]]) if k<len(r) else r
    return np.stack([l,r],1)*1.2
class Mix:
    def __init__(s,d):s.b=np.zeros((n_(d),2))
    def add(s,x,at=0,g=1,pan=0,w=0):
        x=st(x,pan,w).copy();z=min(len(x)//4,int(.03*SR));x[len(x)-z:]*=(np.linspace(1,0,z)**1.3)[:,None] if z else 1;i=int(max(0,at)*SR);m=min(len(x),len(s.b)-i)
        if m>0:s.b[i:i+m]+=x[:m]*g
        return s
_ir={}
def rev(x,sec=.8,wet=.2,damp=5000,pre=.012):
    x=st(x);k=(sec,damp)
    if k not in _ir:
        d=sec;N=np.stack([vf(wn(d)*np.exp(-6.2*T(d)/d),gl(d,(0,damp),(d,damp*.25)),.7,0) for _ in(0,1)],1);_ir[k]=N/np.sqrt((N**2).sum(0))
    p=int(pre*SR);y=np.stack([fftconvolve(x[:,c],_ir[k][:,c]) for c in(0,1)],1);o=np.zeros((len(x)+int(sec*SR*.9)+p,2));o[:len(x)]+=x;m=min(len(y),len(o)-p);o[p:p+m]+=y[:m]*wet;return o
sat=lambda x,g=1.5:np.tanh(x*g)/np.tanh(g)
# ---------- วัตถุดิบ ----------
def modal(fs,am,ts,d,strike=.0015,det=.003):
    t=T(d);y=np.zeros(len(t))
    for f,a,k in zip(fs,am,ts):f*=1+R.uniform(-det,det);y+=a*np.sin(2*np.pi*f*t+R.uniform(0,.6))*np.exp(-t/k)
    return y*np.minimum(1,t/strike)
def bell(f,d=1,b=1,k=.35):return modal([f,f*2,f*2.997,f*4.16,f*5.43,f*6.79],[1,.42*b,.25*b,.16*b,.09*b,.05*b],[k,k*.6,k*.42,k*.27,k*.18,k*.12],d)
def glass(f,d=.6,k=.16):return modal([f,f*2.32,f*4.25,f*6.63],[1,.38,.2,.1],[k,k*.5,k*.3,k*.18],d,.0008)
def wood(f,d=.12,k=.028):return modal([f,f*3.93,f*9.2],[1,.35,.12],[k,k*.35,k*.16],d,.0006)
def steel(f,d=.6,k=.2,b=1):return modal([f,f*1.47,f*2.09,f*2.76,f*3.55,f*4.4],[.7,.8,1*b,.8*b,.55*b,.4*b],[k,k*.8,k*.7,k*.5,k*.36,k*.25],d,.001,.02)
def thump(a,b,d=.25,k=.07,cl=.25):
    t=T(d);f=b+(a-b)*np.exp(-t/.022);x=np.tanh(1.7*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/k))/.94*np.minimum(1,t/.0012);return x+cl*vf(wn(d),2600,.8,1)*np.exp(-t/.004)
def woosh(d,pkt,f0,f1,f2,q=1.3,air=.25,c=2.2): # ลมจากการเหวี่ยง: สองแถบความถี่ + อากาศด้านบน
    f=gl(d,(0,f0),(pkt,f1),(d,f2));e=ev(d,(0,0),(pkt,1),(d,0),c=c);n=pk(d);x=vf(n,f,q)*1.6+.55*vf(n,f*1.9,q*1.4)+air*vf(wn(d),np.minimum(f*3.2,14000),.8)*.5;return x*e
def spark(d,rate,lo,hi,k=.05,n=None,up=0): # ประกายแก้วเล็กๆ บนโน้ตเพนทาโทนิก
    m=Mix(d+.3);N=n or max(1,int(rate*d));P=np.array([0,2,4,7,9]);sc=np.sort(np.concatenate([523.25*2**((P+12*o)/12) for o in range(-1,5)]));sc=sc[(sc>=lo)&(sc<=hi)]
    for i in range(N):
        a=(i+R.uniform(0,.9))/N;j=int(np.clip((a if up>0 else 1-a if up<0 else R.uniform())*len(sc)+R.normal(0,1.2),0,len(sc)-1));m.add(glass(sc[j],.3,k*R.uniform(.6,1.4)),a*d,R.uniform(.25,1),R.uniform(-.8,.8))
    return m.b
def crackle(d,rate,lo,hi,q=6,k=.004,e=None): # เม็ดเสียงแตก (ไฟ หิน น้ำแข็ง)
    m=Mix(d+.05)
    for _ in range(int(rate*d)):
        a=R.uniform(0,d);g=R.pareto(2.2)*.35+.15
        if e is not None:g*=e[min(len(e)-1,int(a*SR))]
        f=np.exp(R.uniform(np.log(lo),np.log(hi)));kk=k*R.uniform(.5,2);x=vf(wn(kk*7),f,q)*np.exp(-T(kk*7)/kk);m.add(x,a,min(g,2),R.uniform(-.7,.7))
    return m.b
def bubbles(d,rate,lo,hi,up=1.5):
    m=Mix(d+.12)
    for _ in range(max(1,int(rate*d))):
        k=R.uniform(.012,.035);t=T(k*4);f=np.exp(R.uniform(np.log(lo),np.log(hi)))*(1+(up-1)*t/(k*4));m.add(np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/k)*np.minimum(1,t/.002),R.uniform(0,d),R.uniform(.2,1),R.uniform(-.7,.7))
    return m.b
def pad(fs,d,e,cut=2400,det=5): # แผ่นเสียงนุ่ม (เลื่อยซ้อน + กรองต่ำ)
    t=T(d);o=np.zeros((len(t),2))
    for f in fs:
        for c in(0,1):
            for z in(-1,0,1):
                ph=2*np.pi*f*2**((z*det+(c-.5)*3)/1200)*t+R.uniform(0,6);o[:,c]+=sum(np.sin(h*ph)/h for h in range(1,min(14,int(SR*.4/f))))/3
    cut=np.broadcast_to(cut,t.shape);return np.stack([vf(o[:,c],cut,.8,0) for c in(0,1)],1)*e[:,None]/len(fs)**.6
def zap(d,f=90):
    t=T(d);h=np.where(R.uniform(size=len(t))<.0035,1,0);h=lfilter([1],[1,-.996],h*R.uniform(.4,1.4,len(t)));s=np.sign(np.sin(2*np.pi*f*t+3*np.sin(2*np.pi*37*t)));return vf(s*np.minimum(h,1.6)*wn(d)*.8+vf(wn(d),4800,1.6)*h*.7,1300,.6,2)
rv=lambda x:x[::-1].copy()
N5=dict(C3=130.81,G3=196,A3=220,C4=261.63,D4=293.66,E4=329.63,G4=392,A4=440,C5=523.25,D5=587.33,E5=659.26,G5=783.99,A5=880,C6=1046.5,D6=1174.7,E6=1318.5,G6=1568,A6=1760,C7=2093)
q_=lambda *a:[N5[k] for k in a]
EL=['fire','wind','water','earth','light','dark']
# แต่ละธาตุมีเอกลักษณ์ของตัวเองครบ 4 อย่าง: ย่านเสียง จังหวะ ผิวเสียง และหาง (ไม่ใช้เสียงตุ้บ/ลมร่วมกัน)
# ไฟ = พรึ่บนุ่ม กระพือ แตกเปรี๊ยะ · ลม = หวีดแหลมสองจังหวะ ไม่มีเสียงต่ำ · น้ำ = จ๋อมแล้วหยดเป็นเม็ด · ดิน = ตึงต่ำ แห้ง หินกลิ้งเป็นจังหวะ · แสง = ระฆังใส ไม่มีเสียงซ่า · มืด = ดูดกลับ ไหลลงต่ำ สั่นหลอน
hpf=lambda x,f:sosfilt(butter(2,f,'hp',fs=SR,output='sos'),x,axis=0)
lpf=lambda x,f:sosfilt(butter(3,f,'lp',fs=SR,output='sos'),x,axis=0)
flut=lambda d,a,b,k=.6:1-k+k*(.5+.5*np.sin(2*np.pi*np.cumsum(gl(d,(0,a),(d,b)))/SR))**1.5
def stone(f,d=.16,k=.02):return modal([f,f*1.83,f*2.71,f*4.1],[1,.7,.45,.2],[k,k*.7,k*.5,k*.3],d,.0008,.04)+.5*vf(wn(d),f*3,1.5)*dc(d,k*.35,.0006)
def plop(f,d=.2,k=.05,up=2.6):t=T(d);h=f*(1+(up-1)*(t/d)**.7);return np.sin(2*np.pi*np.cumsum(h)/SR)*np.exp(-t/k)*np.minimum(1,t/.003)
def rise(e,d):
    E=ev(d,(0,.03),(d*.94,1),(d,.1),c=2);m=Mix(d+.35);t=T(d)
    if e=='fire':m.add(vf(br(d)+.25*pk(d),gl(d,(0,170),(d,900)),.9)*E*flut(d,14,30),0,1.6,0,.007).add(crackle(d,55,1800,6500,5,.003,E),0,.9)
    if e=='wind':m.add(hpf(vf(pk(d),gl(d,(0,900),(d,3600)),16)*E*flut(d,5,22,.85),700),0,4.5,np.sin(2*np.pi*np.cumsum(gl(d,(0,3),(d,12)))/SR)*.85)
    if e=='water':
        for k in range(6):a=d*(1-(1-k/6)**1.7);m.add(plop(330*1.19**k,.16,.032,1.9),a,.35+.11*k,(-.5,.5)[k%2])
        m.add(vf(pk(d),gl(d,(0,500),(d,1300)),3)*E,0,.35)
    if e=='earth':
        for k in range(8):a=d*(1-(1-k/8)**1.9);m.add(stone(190+R.uniform(0,170),.12,.016),a,.3+.1*k,R.uniform(-.6,.6))
        m.add(lpf(br(d),130)*E,0,1.8)
    if e=='light':
        for k,n in enumerate(('C6','E6','G6','A6','C7')):m.add(bell(N5[n],.5,.6,.1),k*d/5.2,.2+.06*k,-.6+.3*k)
    if e=='dark':m.add(rv(modal([233,247,371,524,701],[1,.9,.6,.4,.3],[.3,.28,.2,.14,.1],d))*E,0,.75,0,.013).add(lpf(vf(pk(d),gl(d,(0,1500),(d,260)),5)*E*flut(d,7,7,.7),1600),0,2.2,np.sin(t*8)*.7)
    return m.b
def burst(e,s=1):
    d=.42+.5*s;m=Mix(d+.5);k=.1+.14*s;t=T(d)
    if e=='fire':m.add(vf(br(d)+.35*pk(d),gl(d,(0,260),(.05,1150),(d,210)),.8)*ev(d,(0,0),(.035,1),(d,0),c=2.6)*flut(d,24,13,.5),0,2.2,0,.008).add(crackle(d,60,1700,7000,5,.0035,ev(d,(0,.2),(.08,1),(d,.1))),.02,1.2)
    if e=='wind':
        for a,q in((0,1),(.095,-1)):x=.2+.06*s;m.add(hpf(woosh(x,.03,2200,6200,2600,2.2,.7),1100),a,1.1,np.linspace(-.9*q,.9*q,n_(x)))
        m.add(hpf(vf(pk(d),gl(d,(0,1700),(.09,3100),(d,1150)),20)*dc(d,k*1.2,.015),900),0,4.2,np.linspace(.8,-.8,n_(d)))
    if e=='water':
        m.add(plop(170,.26,.07,3.4),0,1.25).add(hpf(vf(wn(.3),gl(.3,(0,1800),(.05,4200),(.3,1500)),.8),900)*ev(.3,(0,0),(.05,1),(.3,0),c=2.4),.035,.55,0,.009)
        for q in range(int(4+4*s)):m.add(plop(420*2**R.uniform(0,1.5),.12,.022,1.7),.13+q*.055+R.uniform(0,.03),.6*(1-q/(5+5*s)),R.uniform(-.8,.8))
    if e=='earth':
        m.add(thump(88,31,d,.13+.06*s,.15),0,1.7).add(lpf(br(d),240)*dc(d,k,.002),0,1.2)
        for q in range(int(3+3*s)):m.add(stone(R.uniform(170,430),.2,.024),(0,.085,.15,.235,.3,.41,.47,.58,.66,.75,.83)[min(q,10)],1.1*(.82**q),(-.5,.5)[q%2]*R.uniform(.4,1))
        return lpf(m.b,2300)
    if e=='light':
        for q,n in enumerate(('C6','G6','C7','E6')):m.add(bell(N5[n],d+.4,.75,.2+.16*s),q*.014,(.55,.4,.26,.32)[q],(-.3,.4,0,.7)[q])
        m.add(spark(d*.9,16,2000,7000,.1,up=1),.09,.38)
        return hpf(m.b,420)
    if e=='dark':
        f=gl(d,(0,420),(.1,150),(d,37));g=np.sin(2*np.pi*np.cumsum(f)/SR);g=np.tanh(2.2*g*(1+.5*np.sin(2*np.pi*np.cumsum(f*1.06)/SR)));m.add(lpf(g*dc(d,k*1.7,.02)*flut(d,11,5,.55),1500),0,1.2).add(rv(vf(pk(.16),gl(.16,(0,300),(.16,1900)),3)*dc(.16,.05)),0,.9,0,.01).add(modal([233,247,371,524],[1,.95,.5,.3],[k*1.6,k*1.5,k,k*.7],d),.03,.28,0,.014)
        return lpf(m.b,2600)
    return m.b
def loud(x):
    w=sosfilt(butter(1,1500,'hp',fs=SR,output='sos'),x,axis=0)*.6+sosfilt(butter(2,60,'hp',fs=SR,output='sos'),x,axis=0)*.8
    b=int(.05*SR);p=np.convolve((w**2).sum(1),np.ones(b)/b,'same');return 20*np.log10(np.sqrt(np.percentile(p[p>p.max()*.02],85)/2+1e-12))
OLD=json.load(open('/home/claude/snd/old.json')) if os.path.exists('/home/claude/snd/old.json') else {}
def level(n,lu):
    n0=n
    for a,b,d in(('atk_magic_','atk_magic',0),('el_','hit_magic',0),('cast_','cast',0),('ult_','ult_hit',-3),('hit_crit','hit_heavy',0),('ui_start','ui_confirm',2)):
        if n.startswith(a):n=b;lu=0;dd=d;break
    else:dd=-5 if n.startswith('step_') else -3 if n=='ui_hover' else -3 if n in('ult_hit','sk_crush') else 1.5 if n=='hit_crit' else -1.5 if n.startswith(('atk_','hit_')) else 0
    return OLD[n]+dd if n in OLD else lu
def fin(x,lu=-17,fo=.03,hp=32,pkc=.89): # ปิดท้าย: ตัดเสียงต่ำเกิน ปรับความดังให้เท่ากันทั้งหมวด กันแตก ปิดหางนุ่ม
    x=sosfilt(butter(2,hp,'hp',fs=SR,output='sos'),st(x),axis=0)
    x=np.stack([lfilter([.72],[1,-.28],x[:,c]) for c in(0,1)],1);k=int(.0006*SR);x[:k]*=np.linspace(0,1,k)[:,None];x=x*10**((lu-loud(x))/20)
    m=np.abs(x).max();x=np.where(np.abs(x)>.6,np.sign(x)*(.6+.29*np.tanh((np.abs(x)-.6)/.29)),x) if m>.6 else x
    e=np.abs(x).max(1);z=np.where(e>.0018)[0];x=x[:min(len(x),(z[-1] if len(z) else 0)+n_(fo))];k=min(n_(fo),len(x));x[-k:]*=(np.linspace(1,0,k)**1.5)[:,None];return x
def out(name,f,N=1,lu=-17,lead=0,**k):
    for i in range(N):
        R.bit_generator.state=np.random.default_rng(abs(hash_(name))+i*101).bit_generator.state;OUT[name+('' if i==0 else f'_{i+1}')]=fin(f(i),level(name,lu),**k)
    if lead:LEAD[name]=lead
def hash_(s):
    h=7
    for c in s:h=(h*131+ord(c))%2147483647
    return h
P5=q_('C5','D5','E5','G5','A5')
# ---------- ปุ่มและหน้าจอ: ไม้ + แก้ว + เฟืองนาฬิกาเบาๆ ----------
def click(i):
    m=Mix(.2);f=P5[i];m.add(wood(f*1.0,.12,.024),0,.8).add(glass(f*2,.18,.045),.002,.26,.1).add(vf(wn(.012),3800,1.2)*dc(.012,.0022,.0004),0,.5).add(thump(190,120,.05,.014,0),0,.35);return rev(m.b,.25,.07,6500,.004)
out('ui_click',click,5,-23)
out('ui_hover',lambda i:rev(glass(P5[i]*4,.09,.018)*.6+np.pad(vf(wn(.006),7000,1.5)*dc(.006,.0014),(0,n_(.09)-n_(.006)))*.4,.2,.06),5,-36)
def tab(i): # แท็บ: ดีดกระดาษแข็ง สูงและบาง
    m=Mix(.2);f=P5[i]*4;m.add(vf(wn(.02),5200,1.6)*dc(.02,.004,.0004),0,1).add(vf(wn(.018),7800,2)*dc(.018,.003,.0004),.028,.6).add(glass(f,.16,.03),.028,.35,.2);return rev(m.b,.2,.06,9000)
out('ui_tab',tab,5,-24)
def tog(i):
    m=Mix(.22)
    for k,(a,g) in enumerate(((0,.75),(.062,1))):m.add(modal([1080+i*70,1710,2650],[1,.7,.4],[.02,.013,.008],.09,.0005),a,.9*g,.2-.4*k)
    return rev(m.b,.2,.05)
out('ui_toggle',tog,3,-24)
def uopen(i):
    m=Mix(.7);m.add(woosh(.24,.1,500,2300,3600,1.1,.35),0,.42,np.linspace(-.5,.4,n_(.24))).add(wood(330,.1,.03),.0,.6)
    for k,n in enumerate((('G5','C6','E6'),('E5','A5','D6'),('C5','G5','C6'))[i]):m.add(glass(N5[n],.5,.13),.05+k*.032,.32-.05*k,-.3+.3*k)
    return rev(m.b,.6,.16,6000)
out('ui_open',uopen,3,-23)
def back(i): # ย้อนกลับ: พลิกกระดาษเบาๆ แล้วโน้ตต่ำนุ่มตัวเดียว
    m=Mix(.5);f=(196,220)[i];m.add(vf(pk(.13),gl(.13,(0,3800),(.13,900)),1.2)*ev(.13,(0,0),(.03,1),(.13,0)),0,.7,np.linspace(.7,-.7,n_(.13))).add(modal([f,f*2,f*3.01],[1,.35,.12],[.09,.05,.03],.4,.003),.06,.8);return rev(m.b,.3,.08,3000)
out('ui_back',back,2,-23)
def conf(i):
    m=Mix(1.1);ns=(('G5','C6','E6'),('E5','G5','C6'),('A5','C6','G6'))[i]
    m.add(thump(170,82,.18,.05,.25),0,.75).add(modal([2500,4100,6100],[1,.6,.4],[.014,.01,.006],.06,.0004),0,.28)
    for k,n in enumerate(ns):m.add(bell(N5[n],.9,.8,.17+.06*k),.012+k*.062,.38+.05*k,(-.35,.35,0)[k])
    m.add(spark(.3,18,2000,6000,.05,up=1),.12,.12);return rev(m.b,.9,.2,7000)
out('ui_confirm',conf,3,-20)
def start(i): # ปุ่มเริ่มต่อสู้: เฟืองล็อก + ระฆัง + ลมพุ่ง
    m=Mix(1.6)
    for k in range(4):m.add(modal([1900+k*160,3300,5200],[1,.6,.4],[.018,.012,.007],.07,.0004),k*.045,.32+.06*k,-.4+.26*k)
    m.add(thump(120,46,.6,.16,.5),.2,1).add(steel(196,1.1,.42,.6),.2,.3,0,.01).add(bell(N5['C5'],1.3,1,.5),.2,.42).add(bell(N5['G5'],1.1,.8,.35),.215,.26,.3).add(woosh(.6,.2,300,2600,900,1,.4),.02,.7,np.linspace(-.7,.7,n_(.6)));return rev(m.b,1.3,.24,6000)
out('ui_start',start,2,-18)
def deny(i):
    m=Mix(.4)
    for k in(0,1):m.add(modal([174-18*k,262-24*k,410],[1,.5,.2],[.04,.028,.012],.14,.002),k*.095,.9).add(vf(wn(.02),900,1)*dc(.02,.005),k*.095,.35)
    return rev(m.b,.25,.06,2500)
out('ui_deny',deny,2,-23)
# ---------- รางวัล ----------
def coin(i):
    m=Mix(.9)
    for k in range(4+i):
        f=R.choice([2350,2637,2960,3136,3520])*R.uniform(.985,1.015);m.add(modal([f,f*1.51,f*2.24,f*3.1],[1,.7,.45,.25],[.09,.07,.045,.03],.35,.0005),k*.05+R.uniform(0,.022),R.uniform(.5,1)*(1-.08*k),R.uniform(-.6,.6))
    return rev(m.b,.5,.12,9000)
out('coin',coin,4,-22)
def equip(i):
    m=Mix(.8);m.add(vf(pk(.12),1500,1)*ev(.12,(0,0),(.05,1),(.12,0)),0,.5,0,.006).add(steel(740+i*80,.6,.14,.8),.07,.42,.2).add(thump(180,90,.15,.04,.6),.07,.7).add(modal([2900,4700],[1,.6],[.012,.008],.05,.0004),.12,.4,-.3).add(glass(N5['G6'],.5,.12),.13,.16);return rev(m.b,.5,.13)
out('equip',equip,3,-21)
def forge(i): # ค้อนตีเหล็ก 3 ครั้ง แล้วประกายไฟ
    m=Mix(1.7)
    for k in range(3):
        a=.02+k*.21;m.add(steel(880+k*40,.8,.2+.07*k,1.1),a,.5+.12*k,(-.2,.2,0)[k]).add(thump(210,88,.2,.05,.8),a,.8).add(crackle(.3,60,3000,9000,6,.0025,dc(.3,.07)),a,.5)
    m.add(vf(pk(.7),gl(.7,(0,7000),(.7,2500)),1)*dc(.7,.2,.02),.46,.3,0,.008).add(spark(.5,20,2000,6000,.07),.5,.2);return rev(m.b,.9,.2)
out('forge',forge,2,-19)
def lvl(i):
    m=Mix(2.2)
    for k,n in enumerate(('C5','E5','G5','C6','E6','G6')):m.add(bell(N5[n],1.4,.9,.2+.05*k),k*.075,.42,-.5+.2*k).add(glass(N5[n]*2,.4,.07),k*.075+.01,.14,.5-.2*k)
    e=ev(1.7,(0,0),(.42,1),(1.7,0));m.add(pad(q_('C4','G4','E5','C5'),1.7,e,gl(1.7,(0,600),(.45,4200),(1.7,900))),.05,.4).add(thump(130,52,.5,.13,.3),.45,.7).add(spark(.9,26,1500,7000,.09),.45,.25);return rev(m.b,1.6,.28,7500)
out('levelup',lvl,2,-19)
def reward(i):
    m=Mix(1.9);m.add(wood(300,.1,.03),0,.6).add(vf(pk(.25),gl(.25,(0,500),(.25,2200)),1.4)*ev(.25,(0,0),(.18,1),(.25,0)),0,.4,0,.007)
    for k,n in enumerate(('G5','A5','C6','E6','G6')):m.add(bell(N5[n],1.2,.8,.24),.16+k*.055,.36,-.4+.2*k)
    m.add(spark(.8,30,1500,7000,.08,up=1),.2,.3).add(pad(q_('C4','E4','G4'),1.2,ev(1.2,(0,0),(.25,1),(1.2,0)),2600),.14,.3);return rev(m.b,1.3,.25)
out('reward',reward,2,-19)
def summ(rare):
    d=2.7 if rare else 2.2;m=Mix(d+.6);h=1.0;E=ev(h,(0,.02),(h*.95,1),(h,.1),c=2.4)
    if not rare:m.add(pad(q_('A3','E4','A4'),h,E*flut(h,4,19,.8),gl(h,(0,300),(h,2400)),14),0,.8).add(lpf(vf(br(h),gl(h,(0,120),(h,600)),1)*E*flut(h,4,19,.8),900),0,1.4,np.sin(2*np.pi*np.cumsum(gl(h,(0,1),(h,6)))/SR)*.9).add(vf(pk(h),gl(h,(0,400),(h,6000)),1.4)*E,0,.6,np.sin(T(h)*8)*.6)
    else:h=.12
    ch=('C4','G4','C5','E5','G5') if not rare else ('F','C5','E5','G5','A5','C6')
    fs=[N5.get(n,349.23) for n in ch];m.add(thump(110,38,.8,.22,.4),h,1).add(pad(fs,1.6,dc(1.6,.7,.01),gl(1.6,(0,6500),(1.6,800))),h,.6)
    for k,f in enumerate(fs):m.add(bell(f*2,1.6,1,.45),h+k*.04*(1.6 if rare else 1),.28,-.6+.25*k)
    m.add(spark(1.1,34 if rare else 22,1500,8000,.1,up=-1 if not rare else 1),h+.05,.35).add(vf(wn(1),gl(1,(0,11000),(1,3000)),.9)*dc(1,.25,.004),h,.35,0,.006);return rev(m.b,2,.32,8000)
out('summon',lambda i:summ(0),1,-18);out('summon_rare',lambda i:summ(1),1,-17)
def enter(i):
    m=Mix(3.2)
    for k in range(3):m.add(wood((880,660)[k%2],.1,.02),k*.22,.4,(-.3,.3)[k%2]).add(modal([2600,4300],[1,.5],[.01,.007],.05,.0004),k*.22,.2)
    for k,n in enumerate(('C4','G4','C5','E5','G5')):m.add(bell(N5[n],2.2,1,.8),.66+k*.06,.36,-.4+.2*k)
    m.add(pad(q_('C3','G3','C4','E4'),2.2,ev(2.2,(0,0),(.5,1),(2.2,0)),gl(2.2,(0,500),(.5,3200),(2.2,700))),.5,.6).add(woosh(1.2,.5,250,2400,1200,.9,.4),.2,.5,np.linspace(-.8,.8,n_(1.2))).add(spark(1.2,20,1500,6000,.1),.8,.2);return rev(m.b,2.2,.3)
out('enter',enter,1,-19)
# ---------- สนามรบ ----------
def tick(i):m=Mix(.2);m.add(wood(980,.08,.018),0,.9).add(modal([3100,5000],[1,.5],[.01,.007],.04,.0004),0,.4).add(thump(160,95,.09,.03,0),0,.5);return rev(m.b,.4,.12)
out('tick',tick,1,-19)
def turn(i):m=Mix(.7);m.add(glass(N5['E5'],.5,.12),0,.5,-.2).add(glass(N5['A5'],.6,.16),.075,.6,.2).add(modal([2700,4500],[1,.5],[.012,.008],.05,.0004),0,.16);return rev(m.b,.6,.16)
out('turn',turn,2,-25)
def go(i):m=Mix(1.4);m.add(woosh(.5,.2,200,1900,700,.9,.3),0,.8,np.linspace(-.6,.6,n_(.5))).add(thump(115,44,.6,.17,.4),.2,1.1).add(vf(br(.6),160,1.2,0)*dc(.6,.14),.2,.6,0,.009).add(steel(165,1,.35,.5),.2,.26,0,.01).add(bell(N5['C5'],1.1,.8,.4),.21,.3);return rev(m.b,1.2,.24,4500)
out('go',go,2,-18)
def win(i):
    m=Mix(3.6);S=[(0,('G4','C5','E5'),.16),(.17,('G4','C5','E5'),.12),(.3,('A4','D5','G5'),.3),(.62,('C5','E5','G5','C6'),1.9)]
    for a,ns,d in S:
        e=ev(d+.35,(0,0),(.02,1),(d,.75),(d+.35,0));fs=[N5[n] for n in ns];m.add(pad(fs+[fs[0]/2],d+.35,e,gl(d+.35,(0,1200),(.05,4600),(d+.35,1300)),7),a,.62)
        for k,f in enumerate(fs):m.add(bell(f*2,1.3,.8,.3),a,.17,-.4+.3*k)
        m.add(thump(125,58,.45,.13,.35),a,.75 if d>1 else .4)
    m.add(spark(1.5,24,1500,7500,.1),.65,.26).add(vf(wn(1.6),gl(1.6,(0,9500),(1.6,4200)),.8)*dc(1.6,.5,.004),.62,.24,0,.007)
    for k in range(5):m.add(bell(N5[('C6','D6','E6','G6','C7')[k]],1.2,.7,.3),.8+k*.09,.2,-.5+.25*k)
    return rev(m.b,1.9,.26,7000)
out('win',win,1,-17)
def defeat(i):
    m=Mix(3.6)
    for k,(ns,a) in enumerate(((('A4','C5','E5'),0),(('G4','C5','D5'),.55),(('A3','E4','C5'),1.15))):fs=[N5[n] for n in ns];m.add(pad(fs,1.6 if k==2 else .9,ev(1.6 if k==2 else .9,(0,0),(.09,1),(1.6 if k==2 else .9,0)),1300-k*250),a,.6).add(bell(fs[-1],1.5,.5,.5),a,.3)
    for k in range(4):m.add(wood((620,470)[k%2],.1,.025),1.2+k*.34,.4*(1-.2*k),(-.3,.3)[k%2])
    m.add(thump(80,34,1,.3,0),1.15,.8);return rev(m.b,2.2,.34,2800)
out('defeat',defeat,1,-19)
def finish(i): # จบด่าน: ระฆังหอนาฬิกาตีสามครั้ง
    m=Mix(2.8)
    for k,(a,f) in enumerate(((0,196),(.34,196),(.68,261.6))):m.add(modal([f,f*2,f*2.4,f*3,f*4.2,f*5.4],[1,.8,.5,.35,.25,.15],[.9,.6,.4,.3,.2,.12],1.9,.002),a,.8+.2*k,(-.2,.2,0)[k]).add(modal([1900,3100],[1,.6],[.02,.012],.06,.0005),a,.4)
    return rev(m.b,1.8,.26,3500)
out('finish',finish,1,-19)
for w,(a,b,k,h) in {'walk':(150,88,.022,.45),'run':(165,80,.03,.7)}.items():
    for v in range(4):out(f'step_{w}_{v+1}',lambda i:rev(Mix(.16).add(thump(a*(1+.05*v),b,.1,k,.1),0,.7).add(vf(wn(.06),1100+v*170,1)*dc(.06,.013),.003,.5*h,0,.002).add(crackle(.07,90,1500,5500,3,.002,dc(.07,.025)),.006,.5*h).b,.2,.05),1,-27 if w=='walk' else -24)
out('step_monster',lambda i:rev(Mix(.35).add(thump(92,42,.3,.075,.15),0,1).add(crackle(.16,70,300,2200,3,.006,dc(.16,.05)),.004,.8).b,.4,.1,3000),3,-23)
# ---------- อาวุธ (i = แบบที่สุ่ม) ----------
def blade(i,p=1,s=1):
    m=Mix(.75);d=.24*s;c=.08*s;dr=(-1)**i;m.add(woosh(d,c,700*p,(3300+i*260)*p,1100*p,1.5,.45),0,1,np.linspace(-.65*dr,.65*dr,n_(d))).add(woosh(d*.8,c,260*p,900*p,300*p,1.1,0),0,.5).add(steel((1650+i*110)*p,.6,.1+.02*i,1),c*.75,.13,.25*dr,.004).add(vf(wn(.05),(7600+i*400),2.5)*dc(.05,.013),c,.3);return m.b
# ดาบ = เฉือนยาวแล้วเหล็กกังวาน · ดาบคู่ = ฉับๆ สองจังหวะสั้น · โล่ = แผ่นเหล็กกลวงดังก้อง · ค้อน = หนักช้า ถล่มพื้น · หมัด = ปั้กแห้งสั้น · ธนู = สายดีดมีเสียงโน้ต แล้วลูกศรหวีด
def ablade(i):d=.26;m=Mix(1.1);dr=(-1)**i;m.add(hpf(woosh(d,.085,1100,4300+i*250,1500,1.7,.6),500),0,.9,np.linspace(-.7*dr,.7*dr,n_(d))).add(steel(2350+i*130,.9,.24,1.3),.075,.34,.3*dr,.004);return m.b
out('atk_blade',lambda i:rev(ablade(i),.5,.12,8000),5,-20,.085)
def atwin(i):
    m=Mix(.6)
    for k,(a,p) in enumerate(((0,1),(.1,1.33))):d=.075;m.add(hpf(woosh(d,.03,2600*p,6800,3000,2.6,.5),1500),a,1,(-.7,.7)[k]).add(modal([3500*p+i*90,5150*p,7300],[1,.7,.4],[.03,.022,.014],.12,.0005),a+.028,.55,(-.6,.6)[k]).add(wood(980*p,.05,.009),a+.028,.6)
    return rev(m.b,.2,.05,9000)
out('atk_twin',atwin,4,-20,.03)
def abash(i):m=Mix(1.1);f=168+i*9;m.add(modal([f,f*1.52,f*2.31,f*3.44,f*4.87,f*6.6],[1,.95,.75,.5,.35,.2],[.3,.26,.19,.12,.08,.05],.9,.001,.012),.07,1.1,0,.006).add(vf(wn(.03),2100,1)*dc(.03,.006),.07,1.2).add(vf(pk(.09),500,1)*ev(.09,(0,0),(.07,1),(.09,0)),0,.4);return rev(m.b,.6,.16,3800)
out('atk_bash',abash,4,-19,.07)
def aham(i):
    m=Mix(1.4);m.add(lpf(woosh(.34,.2,70,260,120,.8,0),600),0,1.5).add(thump(82+i*5,27,.9,.24,.9),.2,1.8).add(vf(wn(.05),1300,.8)*dc(.05,.01),.2,1.2)
    for q in range(5):m.add(stone(R.uniform(210,520),.16,.02),.29+q*.075+R.uniform(0,.03),.75*.75**q,R.uniform(-.7,.7))
    return rev(lpf(m.b,3600),1,.2,2200)
out('atk_hammer',aham,4,-17,.2)
def afist(i):m=Mix(.24);m.add(vf(wn(.03),(1250,1450,1100,1600,1350)[i],1.1)*dc(.03,.006,.0005),.03,2).add(thump(280+i*16,118,.09,.02,.3),.03,1.1).add(vf(wn(.02),3400,1.4)*dc(.02,.003,.0004),.034,.8);return rev(m.b,.12,.03,3500)
out('atk_fist',afist,5,-20,.03)
def abow(i):
    m=Mix(1);r=.2;m.add(vf(pk(r),gl(r,(0,260),(r,620)),9)*ev(r,(0,0),(r*.9,1),(r,0)),0,1.1).add(crackle(r,60,500,1300,10,.005,ev(r,(0,.1),(r,1))),0,.5)
    N=n_(.5);P=int(SR/(174.6*(1,1.122,.944,1.06)[i]));b=np.zeros(N);b[:P]=R.uniform(-1,1,P);b=lfilter([1],np.r_[1,np.zeros(P-1),-.485,-.485],b);m.add(b*np.exp(-T(.5)/.16),r,.9,-.2)
    x=.3;m.add(hpf(vf(pk(x),gl(x,(0,5200),(x,2300)),14),1500)*ev(x,(0,0),(.03,1),(x,0)),r+.01,2.6,np.linspace(-.1,.95,n_(x)));return rev(m.b,.5,.12,8000)
out('atk_bow',abow,4,-20,.205)
# ยิงเวท: รวบรวมและปล่อยด้วยเสียงของธาตุนั้นล้วนๆ
def shot(e,i):
    m=Mix(.7);z=1+.05*i
    if e=='fire':m.add(vf(br(.4),gl(.4,(0,900),(.4,170)),1)*ev(.4,(0,0),(.05,1),(.4,0))*flut(.4,30,16,.5),0,2.2)
    if e=='wind':m.add(vf(wn(.012),4200*z,1)*dc(.012,.002,.0003),.03,3).add(hpf(woosh(.16,.03,3000,7600,3500,3,.5),1800),0,1.4,np.linspace(-.9,.9,n_(.16)))
    if e=='water':
        for q in range(3):m.add(plop(520*z*(1.25**q),.09,.02,2.2),q*.045,.9,-.4+.4*q)
    if e=='earth':m.add(stone(150*z,.3,.045),0,1.8).add(thump(120,52,.2,.04,.2),0,.9)
    if e=='light':t=T(.32);m.add(np.sin(2*np.pi*np.cumsum(gl(.32,(0,4200*z),(.06,2093),(.32,2093)))/SR)*dc(.32,.09),0,.6).add(glass(N5['C7'],.5,.14),.02,.3,.4)
    if e=='dark':f=gl(.4,(0,620*z),(.4,58));m.add(lpf(np.tanh(3*np.sin(2*np.pi*np.cumsum(f)/SR))*dc(.4,.13,.01)*flut(.4,16,8,.6),1300),0,1.1)
    return m.b
def mag(i,e=None):
    m=Mix(1.6);r=.23
    if e:m.add(rise(e,r),0,.7).add(shot(e,i),r,1).add(burst(e,.45),r+.1,.42)
    else:
        for k,n in enumerate(('G5','C6','E6')):m.add(glass(N5[n],.4,.09),k*.07,.35,-.4+.4*k)
        m.add(vf(pk(.3),gl(.3,(0,1200),(.05,3400),(.3,900)),2)*ev(.3,(0,0),(.04,1),(.3,0)),r-.02,.9).add(glass(N5[('C6','E6','G6')[i%3]]*2,.6,.16),r,.45)
    return rev(m.b,.7,.16,7000)
out('atk_magic',mag,3,-20,.23)
for e in EL:out('atk_magic_'+e,lambda i,e=e:mag(i,e),3,-20,.23)
# ---------- โดนโจมตี ----------
for e in EL:out('el_'+e,lambda i,e=e:rev(burst(e,(.45,.6,.75)[i]),.6,.13,6000),3,-19)
# เบา = เป๊าะแห้งสั้น ย่านกลางสูง · หนัก = ตึ้มต่ำมีเสียงแตกหัก · เวท = แตกกระจายเป็นประกาย ไม่มีเสียงตุ้บ
out('hit_light',lambda i:rev(Mix(.2).add(vf(wn(.04),(2300,2700,2000,3000,2500)[i],1.3)*dc(.04,.007,.0004),0,2).add(wood((620,700,560,760,660)[i],.07,.012),0,1).add(thump(340+i*20,190,.07,.014,.2),0,.7).b,.12,.03,6500),5,-20)
out('hit_heavy',lambda i:rev(Mix(1).add(thump(130+i*8,34,.7,.15,.8),0,1.6).add(vf(br(.3),gl(.3,(0,700),(.3,140)),.8)*dc(.3,.07),0,1.4,0,.005).add(crackle(.26,110,350,1900,4,.008,dc(.26,.08)),.012,1.5).add(stone(230+i*30,.2,.03),.05,.5,.3).b,.7,.15,2800),5,-17)
out('hit_magic',lambda i:rev(hpf(Mix(.8).add(spark(.32,46,1300,7000,.05,up=-1),0,.7).add(glass(P5[i]*4,.5,.1),0,.4,.2).add(vf(wn(.1),6400,2)*dc(.1,.02),0,.6,0,.004).b,500),.7,.2,9000),4,-20)
# คริติคอล: ฟาดเปรี้ยง → ระเบิดซ้อนจังหวะที่สอง → เหล็กกังวานยาว + วงเครื่องเป่ากระแทกคอร์ด + เศษแก้วกระจาย + ห้องโถงใหญ่
def crit(i):
    m=Mix(2.4);b=.095
    m.add(vf(wn(.02),3600,.7)*dc(.02,.0035,.0002),0,3.2).add(hpf(woosh(.12,.012,7000,9500,2200,1.4,.6),1500),0,1.1,np.linspace(-.9,.9,n_(.12))).add(thump(260,70,.12,.03,1.4),0,1.1) # เปรี้ยง
    m.add(sat(thump(150,25,1.5,.42,1.2),2.4),b,2.1).add(vf(br(1.1)+.5*pk(1.1),gl(1.1,(0,2600),(.12,900),(1.1,90)),.8)*dc(1.1,.2,.002),b,1.9,0,.012).add(crackle(.7,95,500,4500,4,.008,dc(.7,.2)),b,1.4) # ตู้ม
    for f,p in((1480+i*70,-.6),(1976+i*70,.6),(2960+i*90,0)):m.add(steel(f,1.9,.55,1.3),.004,.3,p,.007) # กังวาน
    ch=((110,164.8,220,329.6,440,523.3),(130.8,196,261.6,392,523.3,659.3),(98,146.8,196,293.7,392,587.3))[i];e=ev(1.1,(0,0),(.012,1),(.16,.72),(1.1,0))
    m.add(sat(pad(ch,1.1,e,gl(1.1,(0,900),(.03,5200),(.3,2400),(1.1,500)),11),1.8),b,.85) # คอร์ดเครื่องเป่า
    for q in range(13):m.add(glass(R.uniform(2400,6800),.4,R.uniform(.05,.14)),b+.05+q*.05+R.uniform(0,.03),.34*(.9**q),R.uniform(-1,1))
    m.add(bell(ch[-1]*2,2,1,.7),b,.35,.3).add(lpf(br(1.2),70)*dc(1.2,.4,.01),b,1.6)
    return rev(m.b,2.6,.34,5200,.02)
out('hit_crit',crit,3,-17)
# คริเบา: ใช้กับท่าหลายจังหวะที่ติดคริถี่ๆ
out('hit_critlite',lambda i:rev(Mix(.8).add(vf(wn(.02),4200,.8)*dc(.02,.004,.0003),0,2.4).add(steel(2100+i*190,.6,.14,1.3),0,.5,(-.4,.4,0)[i],.004).add(thump(200,60,.25,.06,.8),0,1).b,.6,.14,7000),3,-18)
out('block',lambda i:rev(Mix(.8).add(steel(620+i*70,.6,.15,.9),0,.6,(-.2,.2,0)[i]).add(modal([410,980,1730],[1,.7,.5],[.07,.05,.03],.3,.0008),0,.5).add(thump(200,100,.12,.03,1),0,.7).b,.6,.14),3,-20)
def kill(i): # มอนสเตอร์สลาย: พุ่บเบาๆ แล้วละอองลอยขึ้นเป็นประกาย ไม่มีเสียงตุ้บ
    m=Mix(1.4);d=.9;m.add(vf(pk(.16),gl(.16,(0,1500),(.16,500)),1.2)*dc(.16,.03,.004),0,1.5).add(hpf(vf(pk(d),gl(d,(0,700),(d,6800)),4)*ev(d,(0,0),(.12,1),(d,0)),500),.03,1.5,np.sin(T(d)*11)*.8)
    for q in range(9):m.add(glass(P5[(i+q)%5]*2**(1+q//4),.4,.08),.1+q*.055,.3,-.8+.2*q)
    return rev(hpf(m.b,300),.9,.22)
out('kill',kill,4,-19)
def down(i): # ฮีโร่ล้ม: เข่าทรุดสองจังหวะ แล้วระฆังไล่ลง
    m=Mix(1.9);m.add(thump(105,48,.2,.05,.1),0,.9).add(thump(88,40,.3,.08,.1),.19,1.1).add(vf(pk(.2),900,1)*dc(.2,.05,.01),.19,.4)
    for k,n in enumerate(('E5','C5','A4')):m.add(bell(N5[n],1.4,.4,.45),.24+k*.17,.5,(-.3,.3,0)[k])
    m.add(pad(q_('A3','C4'),1.4,ev(1.4,(0,0),(.4,1),(1.4,0)),900),.2,.4);return rev(m.b,1.6,.3,2600)
out('hero_down',down,2,-19)
def claw(i): # สัตว์งับ: คำรามสั้นต่ำๆ แล้วเขี้ยวกระทบสองครั้ง
    d=.34;t=T(d);m=Mix(.7);s=2*((np.cumsum(gl(d,(0,78+i*9),(.08,125+i*9),(d,60)))/SR)%1)-1;s=s*(.55+.45*np.sign(np.sin(2*np.pi*27*t)))+.35*wn(d);E=ev(d,(0,0),(.05,1),(d,0))
    m.add(sat(vf(s,gl(d,(0,420),(.08,820),(d,360)),3)*E*2.4,2),0,.9,0,.006)
    for a,g in((.055,1),(.1,.7)):m.add(wood(410+i*40,.06,.011),a,1.3*g).add(vf(wn(.02),1700,2)*dc(.02,.004),a,.8*g)
    return rev(lpf(m.b,3200),.3,.08,2500)
out('mon_melee',claw,4,-20,.055)
out('mon_magic',lambda i:rev(Mix(1.1).add(rise('dark',.2),0,.8).add(burst('dark',.6),.2,.9).add(modal([155,233,349],[1,.6,.4],[.14,.1,.07],.4),.2,.25).b,.8,.2,4000),3,-20,.2)
def roar(i):
    d=1.5+.15*i;t=T(d);f=gl(d,(0,72),(.2,118-10*i),(.7,96),(d,54))*(1+.02*np.interp(t,np.linspace(0,d,60),R.normal(size=60)));ph=np.cumsum(f)/SR
    s=2*(ph%1)-1+.7*(2*((ph*.5)%1)-1)+.5*wn(d);s*=1+.55*np.sin(2*np.pi*np.cumsum(gl(d,(0,34),(d,21)))/SR);E=ev(d,(0,0),(.12,1),(.75,.85),(d,0));x=sum(vf(s,gl(d,(0,a),(.25,b),(d,c)),q)*g for a,b,c,q,g in((330,720,380,4,1.2),(900,1250,800,5,.8),(2100,2600,1900,5,.4)))
    m=Mix(d+.2);m.add(sat(x*E*1.6,2),0,.9,0,.013).add(thump(70,34,.9,.3,0),.06,.9).add(vf(br(d),110,1,0)*E,0,.8);return rev(m.b,2,.3,2600)
out('boss_roar',roar,3,-16)
# ---------- ร่ายสกิล ----------
def cast(i,e=None): # ร่าย: ธาตุรวบรวมนานขึ้นแล้วติดประกาย ไม่มีชั้นเสียงร่วม
    m=Mix(1.5);r=.42
    if e:m.add(rise(e,r),0,1).add(shot(e,i),r*.94,.45)
    else:
        for k,n in enumerate((('A4','E5','A5'),('C5','G5','C6'))[i%2]):m.add(glass(N5[n],.6,.15),.1+k*.075,.4,-.4+.4*k)
        m.add(vf(pk(r),gl(r,(0,400),(r,2600)),2)*ev(r,(0,0),(r,1)),0,.5)
    return rev(m.b,.8,.18,6500)
out('cast',cast,2,-22)
for e in EL:out('cast_'+e,lambda i,e=e:cast(i,e),2,-21)
def cutin(u):
    m=Mix(2.2 if u else 1.4);r=.42 if u else .16;m.add(rv(vf(pk(r),gl(r,(0,6500),(r,700)),1.1)*dc(r,r*.35)),0,.9,0,.008).add(thump(120,36,.8,.24 if u else .12,.8),r,1.25).add(steel(1244,.9,.25,1.2),r,.22,0,.006).add(woosh(.5,.06,600,4600,900,1.4,.6),r-.05,.8,np.linspace(-.8,.8,n_(.5)))
    if u:m.add(pad(q_('A3','E4','A4','C5'),1.3,dc(1.3,.5,.01),gl(1.3,(0,5200),(1.3,600))),r,.5).add(bell(N5['A4'],1.5,1,.6),r,.4).add(bell(N5['E5'],1.4,.8,.5),r+.06,.3,.4);[m.add(wood((900,680)[k%2],.08,.02),k*.1,.5,(-.4,.4)[k%2]) for k in range(4)]
    return rev(m.b,1.6 if u else .9,.26,6000)
out('cutin',lambda i:cutin(0),2,-18);out('cutin_ult',lambda i:cutin(1),1,-17)
# ---------- ชนิดสกิล (เล่นตอนออกผล) ----------
S={}
S['hit']=(lambda i:Mix(1.5).add(rv(hpf(vf(pk(.16),gl(.16,(0,7500),(.16,2500)),1.6)*dc(.16,.05),900)),0,.9,np.linspace(-.9,0,n_(.16))).add(hpf(woosh(.2,.02,2500,6500,1800,1.5,.7),900),.15,1.3,np.linspace(-.3,.9,n_(.2))).add(steel(1760+i*120,1.3,.42,1.3),.16,.55,.2,.006).b,.16,.8)
S['break']=(lambda i:(lambda m:[m.add(modal([1500*z,2380*z,3710*z,5200*z],[1,.8,.5,.3],[.09,.07,.05,.03],.35,.0005,.03),a,.7*g,p) for a,g,z,p in ((.17,.9,1,-.6),(.26,.8,1.31,.5),(.32,.6,.86,-.2),(.43,.55,1.52,.7),(.5,.4,1.1,-.7),(.63,.35,1.7,.2),(.74,.25,1.25,.5))] and m.add(modal([247,583,911,1430],[1,.8,.6,.4],[.07,.06,.05,.04],.3,.0008),.05,1.6).add(vf(wn(.05),1700,.9)*dc(.05,.009),.05,2.2).add(thump(170,70,.2,.04,.6),.05,.9).b)(Mix(1.3)),.05,.6)
S['crush']=(lambda i:Mix(1.6).add(woosh(.3,.2,120,700,200,.9,.1),0,.8).add(thump(110,30,.9,.24,1),.2,1.5).add(burst('earth',1.3),.2,.95).add(vf(br(.8),gl(.8,(0,420),(.8,90)),1,0)*dc(.8,.2),.2,.8,0,.012).b,.2,1)
S['stun']=(lambda i:Mix(1).add(zap(.42,82+i*12)*dc(.42,.14),.05,1,0,.004).add(thump(260,85,.2,.05,1.4),.05,.8).add(vf(wn(.05),5600,1)*dc(.05,.01),.05,.7).add(glass(N5['E6'],.5,.12),.09,.15).b,.05,.7)
S['freeze']=(lambda i:Mix(1.6).add(vf(wn(.28),gl(.28,(0,2500),(.28,9000)),2.5)*ev(.28,(0,0),(.26,1),(.28,0)),0,.6,0,.007).add(crackle(.28,80,2600,9000,12,.005,ev(.28,(0,.1),(.28,1))),0,.8).add(crackle(.7,55,2200,8500,14,.012,dc(.7,.2)),.28,1.3).add(glass(N5['E6']*(1,1.122)[i],.9,.25),.28,.4,-.3).add(glass(N5['C7'],.8,.2),.3,.25,.3).add(thump(210,70,.25,.06,.8),.28,.7).b,.28,1.1)
S['blizzard']=(lambda i:hpf((lambda m:[m.add(glass(R.uniform(2600,7000),.35,.07),.2+q*.075+R.uniform(0,.05),.42,R.uniform(-1,1)) for q in range(16)] and m.add(vf(pk(1.6),gl(1.6,(0,1300),(.45,3000),(.9,2100),(1.6,3400)),22)*ev(1.6,(0,0),(.45,1),(1.6,0)),0,5,np.sin(T(1.6)*5)*.9).add(vf(wn(1.6),8500,1)*ev(1.6,(0,0),(.4,1),(1.6,0))*flut(1.6,9,6,.5),0,.35,0,.01).b)(Mix(2.1)),900),.4,1.4)
S['ward']=(lambda i:Mix(1.7).add(pad(q_('C5','G5','E5'),1.4,ev(1.4,(0,0),(.17,1),(1.4,0)),gl(1.4,(0,700),(.18,5200),(1.4,1100))),0,.6).add(bell(N5['C6'],1.2,.8,.4),.16,.36,-.3).add(bell(N5['G5'],1.2,.8,.45),.17,.32,.3).add(vf(wn(.7),gl(.7,(0,2500),(.17,9000),(.7,5000)),2)*ev(.7,(0,0),(.17,1),(.7,0)),0,.32,0,.008).add(thump(150,70,.3,.09,.1),.16,.55).b,.16,1.2)
S['front']=(lambda i:Mix(1.5).add(thump(108,50,.3,.07,.5),.04,1.3,-.4).add(modal([520,790,1240],[1,.7,.4],[.03,.022,.014],.12,.0008),.04,.8,-.4).add(thump(108,50,.3,.07,.5),.26,1.5,.4).add(modal([520,790,1240],[1,.7,.4],[.03,.022,.014],.12,.0008),.26,.9,.4).add(sat(pad(q_('G3','D4','G4'),1,ev(1,(0,0),(.05,1),(.5,.7),(1,0)),gl(1,(0,500),(.12,1700),(1,500)),10),1.5),.27,.9).b,.04,.8)
S['heal']=(lambda i:(lambda m:[m.add(glass(N5[n],1,.26),.03+k*.085,.4,-.5+.25*k).add(bell(N5[n]/2,1,.4,.3),.03+k*.085,.2,.5-.25*k) for k,n in enumerate((('C5','E5','G5','C6','E6'),('G5','A5','C6','E6','G6'))[i])] and m.add(pad(q_('C4','G4','E5'),1.6,ev(1.6,(0,0),(.4,1),(1.6,0)),gl(1.6,(0,700),(.5,2800),(1.6,800))),0,.5).add(spark(1,16,1500,6000,.11,up=1),.25,.22).add(vf(pk(1.2),gl(1.2,(0,1200),(.5,5000),(1.2,2500)),1)*ev(1.2,(0,0),(.4,1),(1.2,0)),0,.2,0,.009).b)(Mix(2)),0,1.5)
S['mend']=(lambda i:(lambda m:[m.add(glass(N5[n],.8,.18),k*.11,.45,(-.3,.3)[k%2]) for k,n in enumerate((('E5','G5','C6'),('A5','C6','E6'))[i])] and m.add(pad(q_('A3','E4','C5'),1.3,ev(1.3,(0,0),(.3,1),(1.3,0)),1900),0,.45).add(bubbles(.6,10,600,1400,1.5),.1,.2).b)(Mix(1.6)),0,1.2)
S['wave']=(lambda i:Mix(1.9).add(lpf(vf(pk(1.5),gl(1.5,(0,160),(.5,950),(1.5,200)),.7),1500)*ev(1.5,(0,0),(.5,1),(1.5,0),c=1.3),0,2,np.linspace(-1,1,n_(1.5))).add(lpf(vf(pk(1.1),gl(1.1,(0,140),(.4,700),(1.1,170)),.8),1200)*ev(1.1,(0,0),(.4,1),(1.1,0),c=1.3),.42,1.3,np.linspace(-1,1,n_(1.1))).add(pad(q_('A3','E4'),1.4,ev(1.4,(0,0),(.5,1),(1.4,0)),700),0,.5).b,.4,1.2)
S['drain']=(lambda i:Mix(1.4).add(np.tanh(1.8*np.sin(2*np.pi*np.cumsum(gl(.75,(0,900),(.75,110))*(1+.16*np.sin(2*np.pi*13*T(.75))))/SR))*ev(.75,(0,0),(.68,1),(.75,0)),0,.6,np.linspace(.9,-.2,n_(.75))).add(rv(vf(pk(.75),gl(.75,(0,600),(.75,2600)),4)*dc(.75,.2)),0,1.1,np.linspace(.9,-.2,n_(.75))).add(plop(130,.25,.07,2.2),.76,1.4).add(plop(210,.16,.04,1.8),.9,.8).b,.12,.5)
S['poison']=(lambda i:Mix(1.3).add(bubbles(.85,30,180,900,1.9),.05,1.1).add(vf(pk(.9),gl(.9,(0,2800),(.9,700)),2.4)*dc(.9,.28,.05),.04,.8,np.sin(T(.9)*6)*.5).add(vf(wn(.6),5200,3)*dc(.6,.15,.02),.08,.3,0,.006).add(thump(150,55,.3,.08,.1),.08,.6).b,.1,.7)
S['burn']=(lambda i:Mix(1.7).add(vf(wn(.02),3000,1)*dc(.02,.004),0,1.4).add(vf(br(1.25)+.3*pk(1.25),gl(1.25,(0,300),(.1,1500),(1.25,500)),.8)*ev(1.25,(0,0),(.07,1),(.8,.8),(1.25,0))*flut(1.25,22,15,.7),.03,2,0,.009).add(crackle(1.35,85,1600,7500,5,.004,ev(1.35,(0,.6),(.4,1),(1.35,.2))),.05,1.5).b,.07,.5)
for k,(f,ld,rs) in S.items():out('sk_'+k,lambda i,f=f,rs=rs:rev(f(i),rs,.2,6000),2,-18,ld)
out('ult_hit',lambda i:rev(Mix(2).add(thump(95,28,1.1,.32,1),0,1.6).add(vf(br(1.2)+.7*pk(1.2),gl(1.2,(0,3200),(1.2,140)),.8)*dc(1.2,.25,.003),0,1.4,0,.011).add(crackle(.8,90,400,5000,4,.008,dc(.8,.2)),0,1.1).add(steel(196,1.4,.5,.6),0,.25,0,.01).b,1.8,.26,3500),2,-15)
# ท่าไม้ตาย: โครงคนละแบบต่อธาตุ
def ult(e):
    m=Mix(3)
    if e=='fire': # ระเบิดสามลูกไล่ใหญ่ขึ้น แล้วไฟโหม
        for a,g in((0,.7),(.17,.85),(.38,1.3)):m.add(thump(120,40,.6,.13,.6),a,1.3*g).add(burst('fire',1.2),a,g)
        m.add(vf(br(1.6),gl(1.6,(0,500),(.3,1500),(1.6,220)),.8)*ev(1.6,(0,0),(.3,1),(1.6,0))*flut(1.6,20,11,.6),.4,1.6,0,.012).add(crackle(1.5,70,1600,7000,5,.004,dc(1.5,.6)),.45,1.1)
    if e=='wind': # แส้ฟาด แล้วพายุหมุนเร่งรอบ
        d=1.9;m.add(vf(wn(.02),5000,.8)*dc(.02,.004,.0003),0,3).add(hpf(woosh(.3,.02,3000,8500,1800,1.4,.8),1200),0,1.7,np.linspace(-1,1,n_(.3)));w=np.sin(2*np.pi*np.cumsum(gl(d,(0,3),(1.1,14),(d,4)))/SR)
        m.add(hpf(vf(pk(d),gl(d,(0,800),(1.1,3000),(d,700)),9)*(.45+.55*np.abs(w)),500)*ev(d,(0,.2),(1.0,1),(d,0)),.08,3.4,w*.95).add(hpf(vf(wn(d),gl(d,(0,3000),(1.1,9000),(d,3000)),1.5),2000)*ev(d,(0,.1),(1.0,1),(d,0)),.08,.5,-w*.8)
    if e=='water': # คลื่นยักษ์ซัด แล้วถอยกลับเป็นฟอง
        m.add(plop(95,.5,.16,3),0,1.6).add(lpf(vf(wn(1.7),gl(1.7,(0,900),(.16,3400),(1.7,420)),.7),5200)*ev(1.7,(0,0),(.13,1),(.6,.55),(1.7,0)),.02,1.5,0,.012).add(vf(pk(1.3),gl(1.3,(0,300),(.5,1300),(1.3,260)),1)*ev(1.3,(0,0),(.5,1),(1.3,0)),.7,1.3,np.linspace(.9,-.9,n_(1.3)))
        for q in range(16):m.add(plop(R.uniform(260,900),.16,.03,1.8),.35+q*.09,.6*.93**q,R.uniform(-.9,.9))
    if e=='earth': # แผ่นดินไหว: ตึงใหญ่ แล้วสะเทือนเป็นจังหวะ หินถล่ม
        for q in range(6):m.add(thump(86-6*q,27,.7,.2,.3),(0,.24,.45,.63,.8,.95)[q],2*.76**q,(0,-.3,.3,-.3,.3,0)[q])
        for q in range(18):m.add(stone(R.uniform(130,480),.25,.032),.06+q*.085+R.uniform(0,.05),1*.93**q,R.uniform(-.9,.9))
        m.add(lpf(br(1.8),110)*dc(1.8,.7,.01),0,2.2)
    if e=='light': # มหาระฆังกับคอร์ดสวรรค์ แล้วระฆังเล็กร่วงเป็นสาย
        for k,n in enumerate(('C4','C5','G5','E5')):m.add(bell(N5[n],2.7,1.2,1.2),0,(.8,.6,.36,.36)[k],(0,-.3,.4,.6)[k])
        m.add(pad(q_('C4','G4','C5','E5','G5'),2.4,ev(2.4,(0,0),(.35,1),(2.4,0)),gl(2.4,(0,900),(.4,5500),(2.4,1200)),8),0,.75)
        for q in range(15):m.add(bell(N5[('C7','A6','G6','E6','D6','C6')[q%6]]*(1 if q<6 else .5 if q>10 else 1),.9,.6,.2),.22+q*.075,.26,-.9+q*.13)
    if e=='dark': # ยุบตัว: ดูดเข้า ตู้มอู้ แล้วจมลงพร้อมเสียงหัวใจ
        m.add(burst('dark',2.2),0,1.3).add(lpf(np.tanh(2.5*np.sin(2*np.pi*np.cumsum(gl(2.2,(0,196),(2.2,33)))/SR))*dc(2.2,.8,.02)*flut(2.2,7,3,.6),1900),0,.9,0,.014).add(modal([155.6,164.8,233,247,311],[1,1,.7,.7,.5],[.9,.9,.7,.6,.5],2.2,.02),.02,1.1,0,.017)
        for a in(.75,.93,1.55,1.73):m.add(thump(74,40,.25,.06,0),a,1.3)
    return m.b
for e in EL:out('ult_'+e,lambda i,e=e:rev(ult(e),1.6,.24,{'earth':1800,'dark':2600,'light':8000,'wind':7000}.get(e,4500)),1,-15)
# ---------- บันทึก ----------
if __name__=='__main__':
    P='/home/claude/hourfall/public/';W='/home/claude/snd/out/';os.makedirs(W,exist_ok=True);at={};blob=b''
    from concurrent.futures import ThreadPoolExecutor
    def enc(k):
        x=OUT[k];q='-q:a 5';r=subprocess.run(f'ffmpeg -y -v error -f f32le -ar {SR} -ac 2 -i - -c:a libmp3lame {q} {W}{k}.mp3',shell=True,input=x.astype(np.float32).tobytes());return k,open(f'{W}{k}.mp3','rb').read()
    CORE=lambda k:k.startswith(('ui_','step_','hit_','atk_','cast','block','kill','turn','go','tick','enter','mon_')) # ชุดแรกโหลดก่อน
    packs=[b'',b'']
    with ThreadPoolExecutor(3) as ex:
        for k,b in ex.map(enc,OUT):p=0 if CORE(k) else 1;at[k]=[p,len(packs[p]),len(b)];packs[p]+=b
    o=json.loads(re.search(r'at: (\{.*?\}),\n',open(P+'js/sfx.js').read())[1]);raw=open(P+'assets/sfx/pack.mp3','rb').read()
    for k in('amb_sea','squad_horn'):x,l=o[k];at[k]=[1,len(packs[1]),l];packs[1]+=raw[x:x+l] # เสียงทะเลและแตรใช้ของเดิม
    for p in(0,1):open(P+f'assets/sfx/pack2-{p+1}.mp3','wb').write(packs[p])
    open(P+'js/sfx-bank.js','w').write('// สร้างโดย tools/sfx-build.py · at = [ไฟล์, ตำแหน่งไบต์, ความยาว] ใน assets/sfx/pack2-1.mp3 และ pack2-2.mp3 · lead = วินาทีก่อนถึงจังหวะกระแทก\nconst SFX2 = '+json.dumps({'at':at,'lead':LEAD},separators=(',',':'))+'\n')
    # ไฟล์เดี่ยวให้โหมด garden/ (PvP ร่วมทีม และด่านกระโดด)
    G='ui_click ui_confirm atk_blade atk_bash atk_magic atk_bow atk_twin atk_hammer atk_fist hit_light hit_heavy hit_critlite cast sk_freeze sk_burn sk_ward sk_heal sk_crush sk_mend sk_stun hero_down go tick finish block step_run_1 step_run_2 defeat boss_roar mon_melee'.split();os.makedirs(P+'assets/sfx/2',exist_ok=True)
    for k in OUT:
        if re.sub(r'_[2-9]$','',k) in G or k in G or k.startswith(('atk_magic_','cast_')):
            if int((re.findall(r'_([2-9])$',k) or [1])[0])<=3 or k.startswith('step_'):open(P+f'assets/sfx/2/{k}.mp3','wb').write(open(f'{W}{k}.mp3','rb').read())
    np.savez_compressed('/home/claude/snd/all.npz',**{k:v.astype(np.float32) for k,v in OUT.items()});print(len(OUT),'sounds',[round(len(p)/1e6,2) for p in packs],'MB',round(sum(len(v) for v in OUT.values())/SR,1),'s')
