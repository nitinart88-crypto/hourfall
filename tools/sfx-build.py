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
def rise(e,d): # รวบรวมพลังของธาตุ เข้มขึ้นจนถึงจังหวะปล่อย
    E=ev(d,(0,.05),(d*.93,1),(d,.15),c=2);m=Mix(d+.35)
    if e=='fire':m.add(vf(br(d)+.4*pk(d),gl(d,(0,180),(d,1400)),1.1)*E*1.3).add(crackle(d,70,1500,7000,5,.003,E),0,.8).add(vf(pk(d),gl(d,(0,700),(d,3800)),2)*E,0,.5,0,.006)
    if e=='wind':m.add(vf(pk(d),gl(d,(0,500),(d*.5,900),(d,2600)),7)*E*3.2,0,1,np.sin(T(d)*9)*.6).add(vf(pk(d),gl(d,(0,900),(d,5200)),2.2)*E,0,1,0,.008)
    if e=='water':m.add(bubbles(d,42,380,1500,1.7),0,.75).add(vf(pk(d),gl(d,(0,350),(d,2200)),1.4)*E,0,.9,0,.007).add(pad(q_('A4','E5'),d,E,1800),0,.12)
    if e=='earth':m.add(vf(br(d),gl(d,(0,70),(d,240)),1.2,0)*E*1.7).add(crackle(d,38,300,1800,5,.011,E),0,1.1).add(vf(br(d),320,2)*E,0,.7,0,.009)
    if e=='light':m.add(spark(d,26,780,4200,.09,up=1),0,.42).add(pad(q_('C5','E5','G5'),d,E,gl(d,(0,900),(d,5200))),0,.3).add(vf(wn(d),gl(d,(0,4000),(d,11000)),1.4)*E,0,.22,0,.005)
    if e=='dark':
        t=T(d);v=np.sin(2*np.pi*55*t*(1+.12*t/d)+2.6*E*np.sin(2*np.pi*82.7*t));m.add(v*E,0,.8).add(vf(pk(d),gl(d,(0,2400),(d,420)),4)*E,0,1.6,np.sin(T(d)*7)*.7).add(rv(steel(311,d,.3,.4))*E,0,.22,0,.011)
    return m.b
def burst(e,s=1): # ธาตุปะทะ s = ขนาด (0.6 เบา 1 กลาง 1.8 ท่าใหญ่)
    d=.38+.42*s;m=Mix(d+.3);k=.1+.13*s
    if e=='fire':m.add(thump(130,48,d,.07+.05*s),0,.75).add(vf(br(d)+.6*pk(d),gl(d,(0,2600),(.06,1500),(d,260)),.9)*dc(d,k,.006),0,1.5,0,.006).add(crackle(d,75,1200,7500,5,.003,dc(d,k*1.5)),.01,1.1)
    if e=='wind':m.add(woosh(d,.045,1400,3600,600,2.4,.5),0,1.2,np.linspace(-.7,.7,n_(d))).add(vf(pk(d),gl(d,(0,2100),(d,700)),8)*dc(d,k,.01),0,2,np.linspace(.6,-.6,n_(d))).add(vf(wn(.02),5200,1.5)*dc(.02,.004),0,1.1)
    if e=='water':m.add(thump(210,75,.3,.045,.1),0,.55).add(vf(wn(d),gl(d,(0,5200),(.05,2600),(d,900)),.9)*dc(d,k*.8,.004),0,.75,0,.007).add(bubbles(d*.7,34,500,2300,1.6),.02,.85)
    if e=='earth':m.add(thump(105,38,d,.1+.05*s,.5),0,1.15).add(crackle(d,60,260,2400,4,.012,dc(d,k)),0,1.9).add(vf(br(d),gl(d,(0,900),(d,160)),1,0)*dc(d,k,.003),0,.8,0,.008)
    if e=='light':m.add(bell(N5['C6'],d+.2,1,.16+.12*s),0,.5,-.25).add(bell(N5['G6'],d,.7,.12+.1*s),.012,.34,.3).add(spark(d*.8,22,1500,6500,.07,up=-1),.02,.42).add(thump(240,110,.2,.035,.4),0,.5).add(vf(wn(d),gl(d,(0,9000),(d,3200)),1)*dc(d,k*.6),0,.3,0,.005)
    if e=='dark':
        t=T(d);v=np.sin(2*np.pi*np.cumsum(gl(d,(0,150),(.1,62),(d,41)))/SR+3.2*np.exp(-t/.12)*np.sin(2*np.pi*71*t));m.add(v*dc(d,k*1.3),0,1).add(vf(pk(d),gl(d,(0,3400),(d,240)),2.6)*dc(d,k),0,1.2,np.linspace(.5,-.5,n_(d))).add(steel(233,d,.18,.35),0,.2,0,.012)
    return m.b
def loud(x):
    w=sosfilt(butter(1,1500,'hp',fs=SR,output='sos'),x,axis=0)*.6+sosfilt(butter(2,60,'hp',fs=SR,output='sos'),x,axis=0)*.8
    b=int(.05*SR);p=np.convolve((w**2).sum(1),np.ones(b)/b,'same');return 20*np.log10(np.sqrt(np.percentile(p[p>p.max()*.02],85)/2+1e-12))
OLD=json.load(open('/home/claude/snd/old.json')) if os.path.exists('/home/claude/snd/old.json') else {}
def level(n,lu):
    n0=n
    for a,b,d in(('atk_magic_','atk_magic',0),('el_','hit_magic',0),('cast_','cast',0),('ult_','ult_hit',-3),('hit_crit','hit_heavy',0),('ui_start','ui_confirm',2)):
        if n.startswith(a):n=b;lu=0;dd=d;break
    else:dd=-5 if n.startswith('step_') else -3 if n=='ui_hover' else -3 if n in('ult_hit','sk_crush') else -1.5 if n.startswith(('atk_','hit_')) else 0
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
def tab(i):
    m=Mix(.25);f=P5[i];m.add(wood(f*1.5,.1,.018),0,.7).add(glass(f*2,.2,.06),.004,.35,.2).add(vf(wn(.03),gl(.03,(0,3000),(.03,6500)),1.5)*ev(.03,(0,0),(.015,1),(.03,0)),0,.35,0,.004);return rev(m.b,.3,.08,7000,.004)
out('ui_tab',tab,5,-24)
def tog(i):
    m=Mix(.22)
    for k,(a,g) in enumerate(((0,1),(.034,.7))):m.add(modal([2350+i*90,3920,5870],[1,.7,.4],[.012,.008,.005],.05,.0004),a,.5*g,.2-.4*k).add(wood(620-90*k,.06,.012),a,.8*g)
    return rev(m.b,.2,.05)
out('ui_toggle',tog,3,-24)
def uopen(i):
    m=Mix(.7);m.add(woosh(.24,.1,500,2300,3600,1.1,.35),0,.42,np.linspace(-.5,.4,n_(.24))).add(wood(330,.1,.03),.0,.6)
    for k,n in enumerate((('G5','C6','E6'),('E5','A5','D6'),('C5','G5','C6'))[i]):m.add(glass(N5[n],.5,.13),.05+k*.032,.32-.05*k,-.3+.3*k)
    return rev(m.b,.6,.16,6000)
out('ui_open',uopen,3,-23)
def back(i):
    m=Mix(.4);a,b=((783.99,523.25),(880,587.33))[i];m.add(wood(a,.1,.024),0,.7).add(glass(a,.2,.05),0,.2,.2).add(wood(b,.12,.03),.055,.8).add(glass(b,.25,.07),.055,.25,-.2).add(woosh(.16,.05,2600,1500,500,1,.2),0,.2,np.linspace(.4,-.4,n_(.16)));return rev(m.b,.3,.09)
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
    if not rare:m.add(pad(q_('A3','E4','A4'),h,E,gl(h,(0,300),(h,3600))),0,.45).add(spark(h,30,600,5000,.08,up=1),0,.4).add(vf(pk(h),gl(h,(0,400),(h,6000)),1.4)*E,0,.6,np.sin(T(h)*8)*.6)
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
def finish(i):
    m=Mix(2);[m.add(bell(N5[n],1.5,.9,.4),k*.07,.4,-.4+.27*k) for k,n in enumerate(('C5','G5','C6','E6'))];m.add(thump(120,50,.5,.15,.3),0,.8).add(pad(q_('C4','G4','E5'),1.4,dc(1.4,.5,.02),2800),0,.45).add(spark(.8,22,1500,6500,.09),.15,.22);return rev(m.b,1.5,.26)
out('finish',finish,1,-19)
for w,(a,b,k,h) in {'walk':(150,88,.022,.45),'run':(165,80,.03,.7)}.items():
    for v in range(4):out(f'step_{w}_{v+1}',lambda i:rev(Mix(.16).add(thump(a*(1+.05*v),b,.1,k,.1),0,.7).add(vf(wn(.06),1100+v*170,1)*dc(.06,.013),.003,.5*h,0,.002).add(crackle(.07,90,1500,5500,3,.002,dc(.07,.025)),.006,.5*h).b,.2,.05),1,-27 if w=='walk' else -24)
out('step_monster',lambda i:rev(Mix(.35).add(thump(92,42,.3,.075,.15),0,1).add(crackle(.16,70,300,2200,3,.006,dc(.16,.05)),.004,.8).b,.4,.1,3000),3,-23)
# ---------- อาวุธ (i = แบบที่สุ่ม) ----------
def blade(i,p=1,s=1):
    m=Mix(.75);d=.24*s;c=.08*s;dr=(-1)**i;m.add(woosh(d,c,700*p,(3300+i*260)*p,1100*p,1.5,.45),0,1,np.linspace(-.65*dr,.65*dr,n_(d))).add(woosh(d*.8,c,260*p,900*p,300*p,1.1,0),0,.5).add(steel((1650+i*110)*p,.6,.1+.02*i,1),c*.75,.13,.25*dr,.004).add(vf(wn(.05),(7600+i*400),2.5)*dc(.05,.013),c,.3);return m.b
out('atk_blade',lambda i:rev(blade(i),.45,.1,7000),5,-20,.085)
out('atk_twin',lambda i:rev(Mix(.8).add(blade(i,1.22,.72),0,.85,-.3).add(blade(i+1,1.36,.72),.082,.95,.3).b,.4,.1,7500),4,-20,.058)
out('atk_bash',lambda i:rev(Mix(.8).add(woosh(.24,.09,180,900+i*80,300,1,.15),0,.9,np.linspace(-.4,.4,n_(.24))).add(modal([212+i*14,455,803,1290,2110],[1,.8,.6,.4,.25],[.11,.09,.06,.045,.03],.4,.001,.02),.09,.5).add(thump(150,62,.25,.06,.7),.09,.9).b,.5,.12,4500),4,-19,.09)
out('atk_hammer',lambda i:rev(Mix(1.1).add(woosh(.32,.13,110,620,180,.9,.1),0,1,np.linspace(-.4,.4,n_(.32))).add(thump(125+i*8,37,.6,.15,.7),.13,1.25).add(crackle(.4,80,300,2600,4,.01,dc(.4,.09)),.13,1.4).add(steel(262+i*20,.7,.2,.5),.13,.24,0,.008).add(vf(br(.4),300,1,0)*dc(.4,.1),.13,.6,0,.01).b,.8,.17,3500),4,-17,.13)
out('atk_fist',lambda i:rev(Mix(.45).add(woosh(.14,.05,400,1900+i*180,700,1.2,.3),0,.75,(-.3,.3)[i%2]).add(thump(190+i*12,74,.16,.04,.9),.052,1).add(vf(wn(.05),1700+i*200,1.2)*dc(.05,.011),.052,.7).b,.3,.07,5000),5,-20,.055)
def bow(i):
    m=Mix(.95);r=.19;m.add(crackle(r,110,700,2400,8,.004,ev(r,(0,.1),(r,.9))),0,.4,.1).add(vf(pk(r),gl(r,(0,420),(r,900)),5)*ev(r,(0,0),(r*.9,1),(r,0)),0,.45);t=T(.4)
    m.add(modal([147+i*8,296,447,602],[1,.6,.4,.25],[.05,.04,.028,.02],.3,.0006),r,.75).add(vf(wn(.014),2900,1.4)*dc(.014,.003),r,1).add(woosh(.32,.045,1500,(5200+i*300),1600,2,.6),r+.004,.7,np.linspace(-.2,.8,n_(.32)));return rev(m.b,.5,.12,8000)
out('atk_bow',bow,4,-20,.205)
def mag(i,e=None): # ยิงเวท: รวบรวมสั้นๆ แล้วปล่อย พร้อมเนื้อเสียงธาตุ
    m=Mix(1.25);r=.23;n=('C6','E6','G6','A6')[i%4]
    if e:m.add(rise(e,r),0,.75).add(burst(e,.55),r,.72)
    else:m.add(rise('light',r),0,.4).add(vf(pk(r),gl(r,(0,500),(r,4200)),2)*ev(r,(0,0),(r*.95,1),(r,0)),0,.7,np.sin(T(r)*20)*.5)
    m.add(woosh(.36,.05,900,3000,800,1.8,.35),r-.03,.55,np.linspace(-.5,.7,n_(.36))).add(glass(N5[n],.5,.11),r,.22 if e else .4,.2).add(glass(N5[n]/2,.5,.13),r,.16 if e else .3,-.2).add(thump(230,95,.2,.045,.2),r,.5);return rev(m.b,.8,.2,6500)
out('atk_magic',mag,3,-20,.23)
for e in EL:out('atk_magic_'+e,lambda i,e=e:mag(i,e),3,-20,.23)
# ---------- โดนโจมตี ----------
out('hit_light',lambda i:rev(Mix(.4).add(thump(230+i*18,96,.13,.03,.8),0,.8).add(vf(wn(.09),gl(.09,(0,4200+i*300),(.09,1300)),1)*dc(.09,.017),0,.9,0,.002).add(steel(1900+i*160,.2,.035,.8),0,.12,(-.3,.3)[i%2]).b,.3,.07,6000),5,-20)
out('hit_heavy',lambda i:rev(Mix(.8).add(thump(165+i*10,46,.4,.1,1),0,1.2).add(vf(wn(.2),gl(.2,(0,3600),(.2,500)),.9)*dc(.2,.04),0,1.1,0,.004).add(crackle(.2,120,500,4000,4,.005,dc(.2,.05)),0,1.1).add(vf(br(.3),220,1,0)*dc(.3,.07),0,.5).b,.6,.13,4500),5,-17)
out('hit_magic',lambda i:rev(Mix(.7).add(thump(220,88,.2,.045,.4),0,.75).add(glass(P5[i]*2,.4,.09),0,.32,.2).add(vf(pk(.3),gl(.3,(0,5200),(.3,900)),1.6)*dc(.3,.06),0,.9,0,.005).add(spark(.2,30,1800,6000,.04),.01,.25).b,.6,.15),4,-20)
for e in EL:out('el_'+e,lambda i,e=e:rev(burst(e,(.45,.6,.75)[i]),.6,.13,6000),3,-19)
def crit(i):m=Mix(.9);m.add(thump(190,42,.45,.11,1.2),0,1.2).add(steel(1320+i*150,.6,.13,1.2),0,.35,0,.004).add(vf(wn(.12),6200,1)*dc(.12,.02),0,.7,0,.003).add(glass(N5[('C7','A6','G6')[i]],.5,.12),.012,.25);return rev(m.b,.7,.15)
out('hit_crit',crit,3,-17)
out('block',lambda i:rev(Mix(.8).add(steel(620+i*70,.6,.15,.9),0,.6,(-.2,.2,0)[i]).add(modal([410,980,1730],[1,.7,.5],[.07,.05,.03],.3,.0008),0,.5).add(thump(200,100,.12,.03,1),0,.7).b,.6,.14),3,-20)
def kill(i):m=Mix(1.3);m.add(thump(170,40,.45,.11,.8),0,1).add(vf(pk(.7),gl(.7,(0,900),(.15,2600),(.7,6500)),1.4)*dc(.7,.18,.01),.02,.8,0,.008).add(spark(.6,34,900,6500,.06,up=1),.05,.42).add(bubbles(.3,14,300,900,.6),.02,.25);return rev(m.b,.9,.2)
out('kill',kill,4,-19)
def down(i):m=Mix(1.7);m.add(thump(120,34,.7,.2,.6),0,1).add(pad(q_('A3','E4','C5'),1.3,dc(1.3,.45,.01),gl(1.3,(0,2400),(1.3,300))),0,.5).add(bell(N5['E5'],1.2,.5,.4),.03,.3,-.2).add(bell(N5['C5'],1.3,.5,.5),.2,.3,.2);return rev(m.b,1.5,.28,3200)
out('hero_down',down,2,-19)
def claw(i):
    m=Mix(.6)
    for k in range(3):m.add(woosh(.15,.05,900,2600-300*k+i*150,700,2.4,.3),k*.026,.55,-.4+.4*k)
    t=T(.32);g=vf(np.sign(np.sin(2*np.pi*np.cumsum(gl(.32,(0,105+i*10),(.32,68)))/SR))*(.6+.4*np.sin(2*np.pi*31*t)),gl(.32,(0,500),(.1,900),(.32,350)),2)*ev(.32,(0,0),(.06,1),(.32,0));m.add(g,0,.4);return rev(m.b,.4,.1,5000)
out('mon_melee',claw,4,-20,.055)
out('mon_magic',lambda i:rev(Mix(1.1).add(rise('dark',.2),0,.8).add(burst('dark',.6),.2,.9).add(modal([155,233,349],[1,.6,.4],[.14,.1,.07],.4),.2,.25).b,.8,.2,4000),3,-20,.2)
def roar(i):
    d=1.5+.15*i;t=T(d);f=gl(d,(0,72),(.2,118-10*i),(.7,96),(d,54))*(1+.02*np.interp(t,np.linspace(0,d,60),R.normal(size=60)));ph=np.cumsum(f)/SR
    s=2*(ph%1)-1+.7*(2*((ph*.5)%1)-1)+.5*wn(d);s*=1+.55*np.sin(2*np.pi*np.cumsum(gl(d,(0,34),(d,21)))/SR);E=ev(d,(0,0),(.12,1),(.75,.85),(d,0));x=sum(vf(s,gl(d,(0,a),(.25,b),(d,c)),q)*g for a,b,c,q,g in((330,720,380,4,1.2),(900,1250,800,5,.8),(2100,2600,1900,5,.4)))
    m=Mix(d+.2);m.add(sat(x*E*1.6,2),0,.9,0,.013).add(thump(70,34,.9,.3,0),.06,.9).add(vf(br(d),110,1,0)*E,0,.8);return rev(m.b,2,.3,2600)
out('boss_roar',roar,3,-16)
# ---------- ร่ายสกิล ----------
def cast(i,e=None):
    m=Mix(1.3);r=.34
    m.add(rise(e or 'light',r),0,.8 if e else .5).add(woosh(.5,.3,300,2300,900,1.2,.3),0,.5,np.linspace(.6,-.6,n_(.5)))
    for k,n in enumerate((('A4','E5','A5'),('C5','G5','C6'))[i%2]):m.add(glass(N5[n],.6,.15),.12+k*.075,.2 if e else .32,-.4+.4*k)
    m.add(modal([2600,4300],[1,.5],[.01,.007],.05,.0004),0,.22);return rev(m.b,.9,.22,6000)
out('cast',cast,2,-22)
for e in EL:out('cast_'+e,lambda i,e=e:cast(i,e),2,-21)
def cutin(u):
    m=Mix(2.2 if u else 1.4);r=.42 if u else .16;m.add(rv(vf(pk(r),gl(r,(0,6500),(r,700)),1.1)*dc(r,r*.35)),0,.9,0,.008).add(thump(120,36,.8,.24 if u else .12,.8),r,1.25).add(steel(1244,.9,.25,1.2),r,.22,0,.006).add(woosh(.5,.06,600,4600,900,1.4,.6),r-.05,.8,np.linspace(-.8,.8,n_(.5)))
    if u:m.add(pad(q_('A3','E4','A4','C5'),1.3,dc(1.3,.5,.01),gl(1.3,(0,5200),(1.3,600))),r,.5).add(bell(N5['A4'],1.5,1,.6),r,.4).add(bell(N5['E5'],1.4,.8,.5),r+.06,.3,.4);[m.add(wood((900,680)[k%2],.08,.02),k*.1,.5,(-.4,.4)[k%2]) for k in range(4)]
    return rev(m.b,1.6 if u else .9,.26,6000)
out('cutin',lambda i:cutin(0),2,-18);out('cutin_ult',lambda i:cutin(1),1,-17)
# ---------- ชนิดสกิล (เล่นตอนออกผล) ----------
S={}
S['hit']=(lambda i:Mix(1).add(blade(i,.92,1.15),0,1).add(thump(180,50,.4,.1,1),.125,1).add(vf(wn(.2),gl(.2,(0,4800),(.2,900)),1)*dc(.2,.035),.125,.9,0,.004).add(steel(1480,.6,.16,1),.125,.18,.2).b,.125,.6)
S['break']=(lambda i:Mix(1.2).add(steel(930+i*70,.8,.18,1.1),.11,.5,-.2).add(crackle(.5,90,2200,9000,9,.006,dc(.5,.12)),.11,1.5).add(thump(200,58,.35,.08,1.2),.11,1).add(woosh(.2,.1,500,2600,900,1.4,.3),0,.7).add(modal([1760,2790,4130,5900],[1,.8,.6,.4],[.12,.1,.07,.05],.5,.0006,.03),.14,.25,.4).b,.11,.7)
S['crush']=(lambda i:Mix(1.6).add(woosh(.3,.2,120,700,200,.9,.1),0,.8).add(thump(110,30,.9,.24,1),.2,1.5).add(burst('earth',1.3),.2,.95).add(vf(br(.8),gl(.8,(0,420),(.8,90)),1,0)*dc(.8,.2),.2,.8,0,.012).b,.2,1)
S['stun']=(lambda i:Mix(1).add(zap(.42,82+i*12)*dc(.42,.14),.05,1,0,.004).add(thump(260,85,.2,.05,1.4),.05,.8).add(vf(wn(.05),5600,1)*dc(.05,.01),.05,.7).add(glass(N5['E6'],.5,.12),.09,.15).b,.05,.7)
S['freeze']=(lambda i:Mix(1.6).add(vf(wn(.28),gl(.28,(0,2500),(.28,9000)),2.5)*ev(.28,(0,0),(.26,1),(.28,0)),0,.6,0,.007).add(crackle(.28,80,2600,9000,12,.005,ev(.28,(0,.1),(.28,1))),0,.8).add(crackle(.7,55,2200,8500,14,.012,dc(.7,.2)),.28,1.3).add(glass(N5['E6']*(1,1.122)[i],.9,.25),.28,.4,-.3).add(glass(N5['C7'],.8,.2),.3,.25,.3).add(thump(210,70,.25,.06,.8),.28,.7).b,.28,1.1)
S['blizzard']=(lambda i:Mix(2.1).add(vf(pk(1.5),gl(1.5,(0,500),(.4,1900),(1.5,600)),3)*ev(1.5,(0,0),(.4,1),(1.5,0)),0,2.4,np.sin(T(1.5)*7)*.8).add(vf(wn(1.5),gl(1.5,(0,3500),(.4,8000),(1.5,3000)),1.2)*ev(1.5,(0,0),(.4,1),(1.5,0)),0,.4,0,.009).add(crackle(1.1,42,2600,9000,14,.01),.38,.9).add(spark(1,20,2000,7000,.1,up=-1),.4,.28).add(thump(100,38,.6,.16,.3),.4,.8).b,.4,1.3)
S['ward']=(lambda i:Mix(1.7).add(pad(q_('C5','G5','E5'),1.4,ev(1.4,(0,0),(.17,1),(1.4,0)),gl(1.4,(0,700),(.18,5200),(1.4,1100))),0,.6).add(bell(N5['C6'],1.2,.8,.4),.16,.36,-.3).add(bell(N5['G5'],1.2,.8,.45),.17,.32,.3).add(vf(wn(.7),gl(.7,(0,2500),(.17,9000),(.7,5000)),2)*ev(.7,(0,0),(.17,1),(.7,0)),0,.32,0,.008).add(thump(150,70,.3,.09,.1),.16,.55).b,.16,1.2)
S['front']=(lambda i:Mix(1.3).add(steel(392,.9,.24,.7),.04,.4,-.25).add(steel(523,.8,.2,.7),.1,.36,.25).add(thump(140,58,.4,.11,.8),.04,1.1).add(modal([240,515,900],[1,.7,.4],[.12,.09,.05],.4),.04,.5).add(pad(q_('G3','C4','G4'),.9,dc(.9,.3,.02),1600),.05,.4).b,.04,.8)
S['heal']=(lambda i:(lambda m:[m.add(glass(N5[n],1,.26),.03+k*.085,.4,-.5+.25*k).add(bell(N5[n]/2,1,.4,.3),.03+k*.085,.2,.5-.25*k) for k,n in enumerate((('C5','E5','G5','C6','E6'),('G5','A5','C6','E6','G6'))[i])] and m.add(pad(q_('C4','G4','E5'),1.6,ev(1.6,(0,0),(.4,1),(1.6,0)),gl(1.6,(0,700),(.5,2800),(1.6,800))),0,.5).add(spark(1,16,1500,6000,.11,up=1),.25,.22).add(vf(pk(1.2),gl(1.2,(0,1200),(.5,5000),(1.2,2500)),1)*ev(1.2,(0,0),(.4,1),(1.2,0)),0,.2,0,.009).b)(Mix(2)),0,1.5)
S['mend']=(lambda i:(lambda m:[m.add(glass(N5[n],.8,.18),k*.11,.45,(-.3,.3)[k%2]) for k,n in enumerate((('E5','G5','C6'),('A5','C6','E6'))[i])] and m.add(pad(q_('A3','E4','C5'),1.3,ev(1.3,(0,0),(.3,1),(1.3,0)),1900),0,.45).add(bubbles(.6,10,600,1400,1.5),.1,.2).b)(Mix(1.6)),0,1.2)
S['wave']=(lambda i:Mix(1.7).add(vf(pk(1.1),gl(1.1,(0,220),(.28,2600),(1.1,380)),.9)*ev(1.1,(0,0),(.28,1),(1.1,0)),0,1.4,np.linspace(-.85,.85,n_(1.1))).add(thump(115,38,.7,.2,.5),.28,1.1).add(vf(br(.8),260,1,0)*dc(.8,.2),.28,.7).add(pad(q_('A3','E4','A4'),.9,dc(.9,.3,.02),2000),.27,.35).b,.28,1)
S['drain']=(lambda i:Mix(1.4).add(rv(vf(pk(.7),gl(.7,(0,3800),(.7,300)),3)*dc(.7,.25)),0,1.6,np.linspace(.8,-.3,n_(.7))).add(rise('dark',.6),0,.6).add(bubbles(.6,16,250,700,.6),.1,.6).add(pad(q_('A3','C4','E4'),1,ev(1,(0,0),(.55,1),(1,0)),1300),0,.4).add(glass(N5['E5'],.6,.16),.62,.2).b,.12,.9)
S['poison']=(lambda i:Mix(1.3).add(bubbles(.85,30,180,900,1.9),.05,1.1).add(vf(pk(.9),gl(.9,(0,2800),(.9,700)),2.4)*dc(.9,.28,.05),.04,.8,np.sin(T(.9)*6)*.5).add(vf(wn(.6),5200,3)*dc(.6,.15,.02),.08,.3,0,.006).add(thump(150,55,.3,.08,.1),.08,.6).b,.1,.7)
S['burn']=(lambda i:Mix(1.7).add(rise('fire',.3),0,.6).add(burst('fire',1.4),.3,1.1).add(crackle(.9,60,1200,6500,5,.0035,dc(.9,.35)),.35,.8).b,.3,.8)
for k,(f,ld,rs) in S.items():out('sk_'+k,lambda i,f=f,rs=rs:rev(f(i),rs,.2,6000),2,-18,ld)
out('ult_hit',lambda i:rev(Mix(2).add(thump(95,28,1.1,.32,1),0,1.6).add(vf(br(1.2)+.7*pk(1.2),gl(1.2,(0,3200),(1.2,140)),.8)*dc(1.2,.25,.003),0,1.4,0,.011).add(crackle(.8,90,400,5000,4,.008,dc(.8,.2)),0,1.1).add(steel(196,1.4,.5,.6),0,.25,0,.01).b,1.8,.26,3500),2,-15)
for e in EL:out('ult_'+e,lambda i,e=e:rev(Mix(2.4).add(burst(e,2.6),0,1.2).add(thump(95,28,1.1,.32,.8),0,1.35).add(vf(br(1),gl(1,(0,1800),(1,120)),.8,0)*dc(1,.25),0,.7,0,.011).add(pad(q_(*(('A3','C5','E5') if e=='dark' else ('C4','G4','E5'))),1.3,dc(1.3,.5,.008),gl(1.3,(0,4800),(1.3,500))),0,.4).b,1.8,.28,5000),1,-15)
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
    G='ui_click ui_confirm atk_blade atk_bash atk_magic atk_bow atk_twin atk_hammer atk_fist hit_light hit_heavy cast sk_freeze sk_burn sk_ward sk_heal sk_crush sk_mend sk_stun hero_down go tick finish block step_run_1 step_run_2 defeat boss_roar mon_melee'.split();os.makedirs(P+'assets/sfx/2',exist_ok=True)
    for k in OUT:
        if re.sub(r'_[2-9]$','',k) in G or k in G or k.startswith(('atk_magic_','cast_')):
            if int((re.findall(r'_([2-9])$',k) or [1])[0])<=3 or k.startswith('step_'):open(P+f'assets/sfx/2/{k}.mp3','wb').write(open(f'{W}{k}.mp3','rb').read())
    np.savez_compressed('/home/claude/snd/all.npz',**{k:v.astype(np.float32) for k,v in OUT.items()});print(len(OUT),'sounds',[round(len(p)/1e6,2) for p in packs],'MB',round(sum(len(v) for v in OUT.values())/SR,1),'s')
