# เสียงชุดที่ 3 ของ HOURFALL: ประกอบจากเสียงอัดจริง (CC0) ซ้อนชั้น ไม่มีโน้ตดนตรี
# แหล่งเสียง: Kenney, OpenGameArt, FSD50K (npm game-sound-effects) และ SFX Kit by Wyzowl (npm @fastmotion/sfx) ทั้งหมด CC0 1.0
# ใช้: python3 tools/sfx-build3.py · ผล: assets/sfx/pack3-1.mp3 pack3-2.mp3, assets/sfx/3/*.mp3, js/sfx-bank.js
import re,os,json,subprocess,sys
HERE=os.path.dirname(os.path.abspath(__file__));P=HERE+'/../public/'
exec(open(HERE+'/sfx-build.py').read().split('# ---------- ปุ่มและหน้าจอ')[0]) # เครื่องมือผสมเสียงชุดเดิม (Mix, vf, rev, fin ...)
PK='/home/claude/snd3/pk/';G=PK+'game-sound-effects/package/public/sounds/';F=PK+'_fastmotion_sfx/package/sounds/'
SRC={}
for root in(G,F,HERE+'/sfx-src/'):
    for d,_,fs in os.walk(root):
        for f in fs:SRC[f.rsplit('.',1)[0]]=d+'/'+f
_c={};USED=set()
def raw(n):
    if n not in _c:
        USED.add(n);r=subprocess.run(['ffmpeg','-v','error','-i',SRC[n],'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout;_c[n]=np.frombuffer(r,np.float32).reshape(-1,2).astype(np.float64)
    return _c[n]
def smp(n,r=1,hp=0,lp=0,win=0,cut=0,fo=.04,rv_=False,ss=0): # หยิบเสียง: r=ความเร็ว/ระดับ, win=เลือกช่วงที่ดังสุดยาวกี่วินาที, cut=ตัดหาง
    x=raw(n)
    if ss:x=x[int(ss*SR):]
    if win and len(x)>win*SR:
        e=np.convolve((x**2).sum(1),np.ones(int(.05*SR)),'same');i=max(0,min(len(x)-int(win*SR),int(e.argmax()-.08*SR)));x=x[i:i+int(win*SR)].copy();k=int(.008*SR);x[:k]*=np.linspace(0,1,k)[:,None]
    if r!=1:q=np.arange(0,len(x)-1,r);x=np.stack([np.interp(q,np.arange(len(x)),x[:,c]) for c in(0,1)],1)
    if hp:x=hpf(x,hp)
    if lp:x=lpf(x,lp)
    if cut:x=x[:int(cut*SR)]
    x=x/(np.abs(x).max()+1e-9);k=min(len(x),int(fo*SR));x=x.copy();x[-k:]*=(np.linspace(1,0,k)**1.5)[:,None]
    return rv(x) if rv_ else x
hpf=lambda x,f:sosfilt(butter(2,f,'hp',fs=SR,output='sos'),x,axis=0)
lpf=lambda x,f:sosfilt(butter(3,f,'lp',fs=SR,output='sos'),x,axis=0)
class M(Mix):
    def s(m,n,at=0,g=1,pk_=False,pan=0,**k): # วางเสียงที่เวลา at · pk_=ให้จุดดังสุดตรงกับ at
        x=smp(n,**k)
        if pk_:
            e=np.convolve((x**2).sum(1),np.ones(int(.004*SR)),'same');i=int(e.argmax());t=int(at*SR)
            if i>t:x=x[i-t:].copy();z=min(len(x),int(.004*SR));x[:z]*=np.linspace(0,1,z)[:,None];at=0
            else:at=(t-i)/SR
        if pan:x=x*np.array([1-max(0,pan),1+min(0,pan)])
        return m.add(x/1,at,g)
def sub(a,b,k=.12,d=.5):return thump(a,b,d,k,0) # แรงต่ำ ไม่มีโน้ตค้าง
def air(d,p,f0,f1,f2,q=.8):return vf(wn(d),gl(d,(0,f0),(p,f1),(d,f2)),q)*ev(d,(0,0),(p,1),(d,0),c=1.8) # ลมล้วน
def fire(d,p=.06,g=1): # เปลวไฟ: ลมต่ำกระพือแบบสุ่ม
    w=np.interp(np.arange(n_(d)),np.linspace(0,n_(d),max(4,int(d*26))),R.uniform(.35,1,max(4,int(d*26))));x=vf(br(d)+.3*pk(d),gl(d,(0,300),(p,1100),(d,260)),.7)*w*ev(d,(0,0),(p,1),(d,0),c=1.7);y=vf(pk(d),gl(d,(0,1500),(p,3200),(d,900)),.7)*w**2*ev(d,(0,0),(p,1),(d,0),c=2.4);return (x/np.abs(x).max()+.35*y/np.abs(y).max())*g
def emb(d,rate=40,e=None):return crackle(d,rate,2200,8000,3,.0022,e if e is not None else dc(d,d*.45))
def rocks(d,n):
    m=M(d+.4)
    for q in range(n):m.s(f'impactMining_00{q%5}',q*d/n+R.uniform(0,.03),.9*.86**q,r=R.uniform(.62,1.05),pan=R.uniform(-.7,.7),lp=5200,cut=.3)
    return m.b
ch=lambda i,*a:a[i%len(a)]
EL=['fire','wind','water','earth','light','dark']
# ---------- ธาตุ: ระเบิดตอนโดน (e) ขนาด s ----------
def burst(e,i=0,s=1):
    m=M(.75+.6*s);z=ch(i,1,.92,1.08)
    if e=='fire':m.add(fire(.5+.4*s,.045),.0,1.25).s('matchstick-2',.0,.5,True,r=.8*z,hp=700,cut=.3).add(sub(120,42,.09),0,.75).add(emb(.5+.4*s,46),.05,.9).s('impactPunch_heavy_00%d'%(i%5),0,.7,r=.8)
    if e=='wind':m.s(ch(i,'whoosh-fast-hard','swish-hard','whoosh-fast-medium'),.03,.9,True,r=.95*z).s('whoosh-4',.05,.8,True,r=.85*z,cut=.55+.2*s).add(air(.5+.3*s,.08,1200,3800,700,.7),0,.55,np.linspace(-.8,.8,n_(.5+.3*s))).s('impactPunch_medium_00%d'%(i%5),.02,.5)
    if e=='water':m.s(ch(i,'splash-2','splash-5','splash-1'),.02,1,True,r=.72*z).s('splash-3',.05,.7,True,r=.95*z,cut=.7+.4*s,fo=.3).s('splash-4',.0,.7,True,r=.6).add(sub(105,44,.07),0,.6)
    if e=='earth':m.s(ch(i,'ground_slam-1','ground_slam-5','ground_slam-4'),.0,1,True,r=.72*z).add(rocks(.35+.25*s,4+int(3*s)),.03,.8).add(sub(88,32,.13),0,1).s('impactPlank_medium_00%d'%(i%5),0,.7,r=.7)
    if e=='light':m.s('electric-1',0,.75,win=.3+.15*s,r=1.1*z,hp=900,fo=.2).s('whip-1',.005,.6,True,r=1.15*z,cut=.35).s('boom-hit-medium',0,.75,r=1.15).add(air(.6+.4*s,.03,9000,7000,3500,.6),0,.4,0,.007).s('portal-3',.0,.5,r=1.1)
    if e=='dark':m.s('portal-4',0,.9,r=.62*z,lp=2600).s('portal-2',.02,.7,r=.6*z,lp=1800,cut=.6+.4*s,fo=.3).add(sub(92,30,.18),0,1).s('breath-1',.03,.5,r=.5*z,lp=2400)
    return m.b
def rise(e,d): # รวมพลัง: เสียงดูดเข้าของธาตุนั้น
    m=M(d+.35);E=ev(d,(0,.02),(d*.96,1),(d,0),c=2.2);m.s('reverse-whoosh-medium-soft' if d>.3 else 'reverse-whoosh-short-soft',d,.55,True,lp=7000 if e!='dark' else 1800)
    if e=='fire':m.add(fire(d,d*.9),0,.9).add(emb(d,46,E),0,.8)
    if e=='wind':m.add(vf(pk(d),gl(d,(0,500),(d,2600)),1.1)*E,0,1.1,np.sin(2*np.pi*np.cumsum(gl(d,(0,2),(d,9)))/SR)*.7)
    if e=='water':m.s('water_flow-1',0,.7,win=d+.1,r=.9).s('bubbles-2',0,.45,r=.85)
    if e=='earth':m.add(crackle(d,70,260,1500,3,.009,E),0,1).add(lpf(br(d),150)*E,0,1.6)
    if e=='light':m.s('electric-1',d*.3,.3,win=d*.7,hp=2500).add(air(d,d*.95,2500,9000,8000,.6),0,.4)
    if e=='dark':m.s('breath-3',0,.6,win=d+.1,r=.55,lp=1500).add(lpf(br(d),130)*E,0,1.6)
    if e is None:m.add(air(d,d*.94,700,4200,3000,.7),0,.6)
    return m.b
# ---------- ปุ่ม: สวิตช์ กลอน หนัง กระดาษ เสียงแห้งสั้น ----------
V={}
V['ui_click']=(5,lambda i:M(.14).s('click-tap-medium',0,.9,r=ch(i,1,.94,1.05,.97,1.02)).s('click-button-soft',.004,.6).s('impactWood_light_002',0,.3,r=.9,cut=.06).b)
V['ui_hover']=(5,lambda i:M(.06).s('click-hover-soft',0,1,r=ch(i,1,.93,1.06,.97,1.03)).b)
V['ui_tab']=(5,lambda i:M(.16).s('click-toggle-on-soft',0,.8,r=ch(i,.8,.76,.84,.78,.82)).s('foley-card-touch',.012,.6,r=.9).b)
V['ui_toggle']=(3,lambda i:M(.16).s('click-rocker-medium',0,1,r=ch(i,1,.94,1.05)).s('click-toggle-soft',.01,.5).b)
V['ui_open']=(3,lambda i:M(.5).s('foley-card-slide',0,.6,r=1.15).s('whoosh-fast-soft',0,.45,r=.85).s('click-latch-medium',.1,.8,r=ch(i,.8,.75,.85)).s('impactWood_light_000',.1,.3).b)
V['ui_back']=(2,lambda i:M(.35).s('foley-paper-touch',0,.55,r=ch(i,.9,.82)).s('click-toggle-off-medium',.01,.9,r=.85).b)
V['ui_confirm']=(3,lambda i:rev(M(.5).s('click-latch-firm',0,.8,r=ch(i,.8,.76,.84)).s('metalLatch',.02,.4,r=.75,lp=6000).s('impactWood_medium_00%d'%i,.02,.6,cut=.2).s('impactSoft_heavy_00%d'%i,.02,.25,cut=.2).s('whoosh-fast-soft',.0,.3,r=.8).b,.3,.06,4000))
V['ui_start']=(2,lambda i:rev(M(1.5).s('drawKnife1',0,.7,r=ch(i,.82,.9)).s('metalLatch',.0,.4,r=.7).s('whoosh-medium-hard',.24,.6,True,r=.9).s('boom-hit-strong',.26,1.1,True).s('impactPlate_heavy_001',.26,.7).b,1,.14,3500))
V['ui_deny']=(2,lambda i:M(.3).s('click-tap-medium',0,.9,r=.65).s('impactWood_medium_002',0,.7,cut=.09).s('click-tap-medium',.1,.8,r=.6).s('impactWood_medium_000',.1,.7,cut=.12).b)
# ---------- รางวัลและจังหวะสำคัญ ----------
V['coin']=(4,lambda i:M(.7).s(ch(i,'handleCoins','handleCoins2'),0,1,r=ch(i,1,1.04,1.1,.94)).s('money-coin-drop',.05,.25,r=ch(i,1,.9,.95,1.05),cut=.3,fo=.2).b)
V['equip']=(3,lambda i:M(.8).s(ch(i,'handleSmallLeather','handleSmallLeather2','clothBelt2'),0,.8).s('metalLatch',.2,.8,r=ch(i,.8,.75,.85)).s('impactPlate_light_00%d'%i,.2,.6).b)
def forge(i):
    m=M(1.5)
    for k in range(3):a=.02+k*.24;m.s('hammer-%d'%ch(k+i,3,5,4),a,.7+.12*k,r=.8).s('impactMetal_heavy_001',a,.45,r=.8).s('impactPunch_heavy_002',a,.7).add(emb(.35,70),a+.01,.5)
    return rev(m.s('hiss-1',.62,.35,r=.8,cut=.7,fo=.4).b,.6,.12,4500)
V['forge']=(2,forge)
V['levelup']=(2,lambda i:rev(M(2).s('reverse-whoosh-medium-strong',.55,.8,True,r=ch(i,1,.92)).s('boom-hit-strong',.55,1,True).s('appear-burst',.54,.7).add(air(1.2,.05,7000,6000,2500,.6),.55,.45,0,.009).s('impactPlate_heavy_000',.55,.5).b,1.4,.2,6000))
V['reward']=(2,lambda i:rev(M(1.5).s('props-box-open',0,.6).s('metalLatch',.03,.5,r=.7).s('handleCoins',.3,.8,r=ch(i,1,.93)).s('handleCoins2',.46,.6).s('whoosh-medium-soft',.3,.5,True).b,.7,.12,6000))
def summ(rare):
    h=.12 if rare else 1;m=M(3.2)
    if not rare:m.s('riser-1s-strong',h,.6,True).s('reverse-whoosh-long-strong',h,.8,True).s('portal-2',.15,.5,r=.6,lp=2500)
    m.s('cinematic-slam-massive' if rare else 'cinematic-slam-big',h,1,True).s('ground_slam-5',h,.5,r=.7).s('electric-1',h,.4,win=.5,hp=1200,fo=.3).add(air(1.5,.04,9000,6000,1800,.6),h,.5,0,.01)
    if rare:m.s('cinematic-thunder-big',h+.05,.7,cut=2,fo=.8).s('firework-1',h+.1,.35,hp=600,cut=1.6,fo=.5)
    return rev(m.b,1.8,.22,6000)
V['summon']=(1,lambda i:summ(0));V['summon_rare']=(1,lambda i:summ(1))
V['enter']=(1,lambda i:rev(M(3).s('clock_tick-4',0,.6,r=.75).s('clock_tick-3',.3,.6,r=.75).s('clock_tick-4',.6,.7,r=.72).s('reverse-whoosh-medium-soft',.95,.7,True).s('cinematic-slam-big',.95,1,True).s('gate-2',.9,.25,win=1,lp=2500,fo=.5).add(air(1.6,.3,400,1600,300,.7),.8,.4).b,2,.22,4000))
V['tick']=(1,lambda i:M(.22).s('clock_tick-3',0,1,r=.8).s('impactWood_light_001',.02,.3).b)
V['turn']=(2,lambda i:M(.4).s('swish-soft',0,.6,r=ch(i,1,.9)).s('click-latch-soft',.06,.7,r=.8).b)
V['go']=(2,lambda i:rev(M(1.4).s('whoosh-medium-hard',.17,.9,True,r=ch(i,1,.92)).s('boom-hit-strong',.2,1.1,True).s('impactPlate_heavy_00%d'%(i+1),.2,.6).b,1,.16,3500))
def win(i):
    m=M(3.6);a=0
    for a,g in((0,.6),(.24,.6),(.48,.75)):m.s('cinematic-drum-big',a,g,True,cut=.6,fo=.3).s('impactPlank_medium_002',a,.4)
    return rev(m.s('reverse-whoosh-medium-strong',.95,.7,True).s('cinematic-drum-massive',.95,1.1,True).s('cinematic-metal-big',.95,.45,True).s('firework-1',1.05,.45,hp=350,cut=2,fo=.6).add(air(1.8,.04,9000,6500,2500,.6),.95,.45,0,.01).b,2,.24,6000)
V['win']=(1,win)
V['defeat']=(1,lambda i:rev(M(3.4).s('impactPlate_heavy_004',0,.6,r=.7).s('chain-3',.02,.35,r=.6,lp=5000).s('cinematic-slam-big',.05,1,r=.8).s('bass-sub-drop-medium',.1,.6).add(vf(pk(2.4),gl(2.4,(0,900),(2.4,180)),.8)*ev(2.4,(0,0),(.4,1),(2.4,0)),.3,.55,0,.01).b,2.2,.3,2200))
V['finish']=(1,lambda i:rev(M(2).s('reverse-whoosh-short-strong',.12,.5,True).s('cinematic-metal-big',.1,1,True).s('clang-1',.1,.35,True,r=.62,cut=.9,fo=.5).s('ground_slam-5',.1,.5,r=.7).add(air(.9,.03,7000,4000,1200,.6),.1,.4,0,.008).b,1.6,.2,4000))
for w in('walk','run'):
    for v in range(4):V[f'step_{w}_{v+1}']=(1,lambda i,w=w,v=v:M(.25).s(f'footstep_concrete_00{v}',0,.9,r=.9 if w=='walk' else 1,lp=6000).s(f'footstep_grass_00{v}',0,.4 if w=='walk' else .6).b)
V['step_monster']=(3,lambda i:rev(M(.6).s('impactSoft_heavy_00%d'%i,0,1,r=.8).s('footstep_grass_00%d'%i,.0,.7,r=.6).s('impactMining_00%d'%i,.01,.25,r=.6,lp=2500).b,.4,.08,2500))
# ---------- อาวุธ ----------
def blade(i): # แหวกอากาศ → คมเฉือน → เสียงเหล็กเสียดสี
    L=.085;z=ch(i,1,.93,1.07,.97,1.03);m=M(.8);dr=(-1)**i
    return rev(m.s(ch(i,'whoosh-fast-hard','swish-hard'),L,.75,True,r=.95*z,pan=.25*dr).s(ch(i,'knifeSlice','knifeSlice2'),L+.01,1,True,r=1.05*z,hp=500).s(ch(i,'drawKnife1','drawKnife2','drawKnife1'),L+.05,.4,True,r=1.12*z,hp=1800,pan=-.2*dr).s('squish-%d'%(1+i%4),L+.015,.28,r=1.05*z,hp=900).s('impactPunch_medium_00%d'%(i%5),L,.4).b,.35,.07,6000)
V['atk_blade']=(5,blade)
def twin(i):
    m=M(.5);z=ch(i,1,.94,1.07,1.02)
    for a,p in((.03,-.35),(.13,.35)):m.s('swish-hard',a,.8,True,r=1.25*z,pan=p).s('knifeSlice2' if a<.1 else 'knifeSlice',a+.005,.9,True,r=1.35*z,hp=900,pan=p,cut=.3).s('squish-%d'%(1+i%4),a+.01,.25,r=1.3,hp=1200,cut=.12)
    return rev(m.b,.25,.05,7000)
V['atk_twin']=(4,twin)
V['atk_bash']=(4,lambda i:rev(M(.9).s('whoosh-fast-medium',.04,.5,True,r=.8).s('impactPlate_heavy_00%d'%i,.07,1).s('impactPunch_heavy_00%d'%i,.05,.9).s('clang-3',.07,.3,True,r=.8+.05*i,cut=.4,fo=.25).s('impactWood_medium_00%d'%i,.07,.5).b,.5,.08,3500))
V['atk_hammer']=(4,lambda i:rev(M(1.4).s('whoosh-medium-hard',.12,.3,True,r=.75).s('ground_slam-%d'%ch(i,1,4,5,1),.2,.9,True,r=.7+.04*i).s('boom-hit-strong',.2,1,True).s('impactPlank_medium_00%d'%i,.2,.8,r=.75).add(rocks(.35,5),.24,.6).b,.8,.12,2600))
V['atk_fist']=(5,lambda i:rev(M(.35).s('swish-hard',.012,.35,True,r=1.2).s('impactPunch_medium_00%d'%i,.0,1,r=1.05,pk_=False).s('impactPunch_heavy_00%d'%i,.005,.6,r=1.15,cut=.2).s('foley-fabric-touch',0,.3).b,.15,.03,3500))
V['atk_bow']=(4,lambda i:rev(M(.75).s('foley-wood-slide',.0,.4,r=.8+.05*i,cut=.2).s('creak1',0,.25,win=.2).s('whip-1',.205,.45,True,r=1.35,cut=.2,hp=400).s('impactWood_light_00%d'%i,.2,.7,r=.9).s('zip-out-hard',.21,.9,r=1.15+.04*i).s('swish-hard',.24,.5,True,r=1.5).b,.3,.06,6000))
def mag(i,e=None):
    m=M(1.5).add(rise(e,.23),0,.75)
    if e:return rev(m.s('whoosh-fast-%s'%('hard' if e in('wind','fire','light') else 'medium'),.25,.55,True).add(burst(e,i,.5),.23,1).b,.6,.1,5000)
    return rev(m.s(ch(i,'portal-1','portal-3'),.22,.9,r=ch(i,.85,.8,.92)).s('whoosh-fast-hard',.25,.8,True).s('boom-hit-soft',.23,.7,True).b,.6,.1,5000)
V['atk_magic']=(3,mag)
for e in EL:
    V['atk_magic_'+e]=(3,lambda i,e=e:mag(i,e));V['el_'+e]=(3,lambda i,e=e:rev(burst(e,i,(.45,.6,.75)[i]),.5,.08,5000))
    V['cast_'+e]=(2,lambda i,e=e:rev(M(1.3).add(rise(e,.42),0,1).add(burst(e,i,.2),.41,.4).b,.7,.12,4500))
V['cast']=(2,lambda i:rev(M(1.2).add(rise(None,.42),0,1).s('portal-3',.4,.5,r=ch(i,.8,.9)).s('swish-medium',.42,.6,True).b,.7,.12,5000))
# ---------- โดนโจมตี ----------
V['hit_light']=(5,lambda i:M(.3).s('impactPunch_medium_00%d'%i,0,1,r=1.1).s('squish-%d'%(1+i),0,.3,hp=1200,cut=.12,r=1.1).s('impactGeneric_light_00%d'%i,.0,.6).s('click-snap-medium',.0,.25).b)
V['hit_heavy']=(5,lambda i:rev(M(.9).s('impactPunch_heavy_00%d'%i,0,1,r=.9).s('boom-hit-medium',.02,.8,True,r=1.05).s('impactPlank_medium_00%d'%i,.015,.7,r=.8).s('wood_chop-%d'%ch(i,2,4,5),.015,.4,r=.75).s('impactMining_00%d'%i,.02,.4,r=.75,lp=4200).b,.5,.08,2800))
V['hit_magic']=(4,lambda i:rev(M(.8).s(ch(i,'portal-3','portal-1'),0,.8,r=ch(i,1,1.1,.9,1.2)).s('impactPunch_medium_00%d'%i,0,.7).add(air(.4,.012,8000,5000,1800,.6),0,.6,0,.005).b,.4,.08,5000))
def crit(i): # คมกริบ → หยุดชั่วอึดใจ → ระเบิดหนัก + เนื้อแตก + หางฟ้าคำราม
    m=M(2.2);b=.075;z=ch(i,1,.93,1.06)
    m.s(ch(i,'knifeSlice2','knifeSlice','knifeSlice2'),.02,1,True,r=1.15*z,hp=700,cut=.35).s('whip-1',.012,.8,True,r=1.1*z,cut=.25).s('clang-4',.01,.35,True,r=.8*z)
    m.s('cinematic-slam-big',b,1.3,True,r=1.12*z,cut=1.6,fo=.6).s('impactPunch_heavy_00%d'%i,b-.02,1,r=.85).s('ground_slam-5',b,.7,r=.85*z).s('ice-%d'%ch(i,3,4,3),b,.4,True,r=.8,cut=.5).add(rocks(.3,5),b+.02,.45)
    return rev(m.s('cinematic-thunder-big',b+.04,.45,hp=120,cut=1.4,fo=.8).add(air(.8,.02,8000,4500,1000,.6),b,.45,0,.009).b,1.6,.16,3200)
V['hit_crit']=(3,crit)
V['hit_critlite']=(3,lambda i:rev(M(.6).s('knifeSlice2',.015,.8,True,r=1.2+.08*i,hp=800,cut=.25).s('impactPunch_heavy_00%d'%i,0,1).s('hammer-3',.01,.3,r=.9+.08*i).s('impactPlank_medium_00%d'%i,0,.6).b,.35,.07,4500))
V['block']=(3,lambda i:rev(M(.7).s('impactPlate_medium_00%d'%i,0,1).s('clang-4',0,.5,True,r=.62+.05*i).s('clang-2',0,.3,True,r=.9+.05*i,cut=.4,fo=.25).s('impactPunch_medium_00%d'%i,0,.6).b,.4,.08,5000))
V['kill']=(4,lambda i:rev(M(1.2).s('impactSoft_heavy_00%d'%i,0,.8).s('appear-dissolve',.0,.7,r=ch(i,.9,.82,.98,.86)).s('leaves-3',.03,.4,r=.8+.05*i,hp=600).s('breath-1',0,.35,r=.6).b,.7,.12,4500))
V['hero_down']=(2,lambda i:rev(M(1.5).s('impactPunch_heavy_00%d'%i,0,.7,r=.8).s('foley-fabric-slide',.05,.6,r=.8).s('impactPlank_medium_00%d'%i,.3,1,r=.75).s('impactSoft_heavy_001',.3,.9).s('chain-2',.31,.35,r=.7,lp=6000).s('metalPot2',.3,.2,r=.6,lp=3000).b,.9,.14,2600))
V['mon_melee']=(4,lambda i:rev(M(.7).s(ch(i,'roar-4','roar-5','roar-4'),0,.75,r=ch(i,1.25,.85,1.05),cut=.45,fo=.2,lp=4500).s('swish-hard',.055,.5,True,r=.85).s('squish-%d'%(1+i),.055,.5).s('impactPunch_medium_00%d'%i,.03,.7).b,.3,.06,3000))
V['mon_magic']=(3,lambda i:rev(M(1.2).add(rise('dark',.2),0,.8).add(burst('dark',i,.5),.2,1).b,.7,.12,3000))
V['boss_roar']=(3,lambda i:rev(M(2.6).s(ch(i,'roar-1','roar-3','roar-2'),0,1,r=ch(i,.8,.95,1),cut=2.2,fo=.6).s('roar-4',.03,.35,r=.62).s('bass-rumble-short',0,.6).b,1.8,.2,2600))
def cutin(u):
    r=.42 if u else .16;m=M(2.6 if u else 1.4)
    m.s('reverse-whoosh-medium-strong' if u else 'reverse-whoosh-short-strong',r,.9,True).s('drawKnife1',r,.6,True,r=.9).s('cinematic-slam-massive' if u else 'boom-hit-strong',r,1.1,True,cut=2,fo=.6).s('whoosh-medium-hard',r+.05,.6,True)
    return rev((m.s('cinematic-thunder-big',r,.4,hp=100,cut=1.6,fo=.7) if u else m).b,1.3 if u else .8,.16,4000)
V['cutin']=(2,lambda i:cutin(0));V['cutin_ult']=(1,lambda i:cutin(1))
# ---------- สกิล (จุดกระแทกตรงกับ LEAD) ----------
LD={'atk_blade':.085,'atk_twin':.03,'atk_bash':.07,'atk_hammer':.2,'atk_fist':.03,'atk_bow':.205,'atk_magic':.23,**{'atk_magic_'+e:.23 for e in EL},'mon_melee':.055,'mon_magic':.2,'sk_hit':.16,'sk_break':.05,'sk_crush':.2,'sk_stun':.05,'sk_freeze':.28,'sk_blizzard':.4,'sk_ward':.16,'sk_front':.04,'sk_wave':.4,'sk_drain':.12,'sk_poison':.1,'sk_burn':.07}
V['sk_hit']=(2,lambda i:rev(M(1.2).s('reverse-whoosh-short-strong',.15,.6,True,r=1.2).s('knifeSlice',.16,1,True,r=.95+.07*i,hp=400).s('drawKnife1',.2,.5,True,hp=1500).s('impactPunch_heavy_00%d'%i,.14,.9).s('boom-hit-medium',.16,.7,True).b,.7,.1,5000))
V['sk_break']=(2,lambda i:rev(M(1.2).s('impactPlate_heavy_00%d'%i,.05,1).s('ground_slam-5',.05,.7,r=.9).s('porcelain-2',.07,.6,r=.75+.06*i).s('ice-4',.06,.5,True,r=.85).s('chain-3',.12,.3,r=.8).s('impactPunch_heavy_002',.03,.8).b,.6,.1,4500))
V['sk_crush']=(2,lambda i:rev(M(1.9).s('whoosh-medium-hard',.12,.7,True,r=.75).s('cinematic-slam-big',.2,1.2,True,r=1+.06*i,cut=1.4,fo=.5).s('ground_slam-1',.2,.9,True,r=.65).add(rocks(.55,8),.23,.8).b,1,.14,2600))
V['sk_stun']=(2,lambda i:rev(M(1.1).s('electric-1',.04,.9,win=.5,r=.95+.1*i,hp=500,fo=.3).s('whip-1',.05,.7,True,r=1.2,cut=.3).s('boom-hit-medium',.05,.8,True).s('cinematic-thunder-big',.05,.4,hp=150,cut=.8,fo=.4).b,.6,.1,4500))
V['sk_freeze']=(2,lambda i:rev(M(1.6).add(air(.3,.27,2500,8500,8000,.7),0,.5).add(crackle(.28,90,1800,7000,3,.004,ev(.28,(0,.1),(.28,1))),0,.6).s('ice-%d'%ch(i,2,1),.28,1,True).s('ice-3',.31,.7,True,r=1.15).s('impactGlass_heavy_001',.28,.4).s('impactPunch_heavy_001',.26,.6).add(sub(110,45,.07),.28,.6).b,.8,.12,6000))
V['sk_blizzard']=(2,lambda i:rev((lambda m:[m.s('ice-%d'%(1+q%4),.35+q*.22,.4*(.9**q),True,r=1.1+.1*(q%3),pan=(-.5,.5)[q%2],cut=.6) for q in range(5)] and m.s('whoosh-1',.4,.6,True,r=.8).add(vf(pk(1.8),gl(1.8,(0,500),(.45,1500),(.9,1000),(1.8,600)),.9)*ev(1.8,(0,0),(.45,1),(1.8,0)),0,1,np.sin(T(1.8)*5)*.7).add(air(1.8,.4,4000,8500,5000,.6),0,.4,0,.01).b)(M(2.4)),1,.14,6000))
V['sk_ward']=(2,lambda i:rev(M(1.4).s('reverse-whoosh-short-soft',.16,.7,True).s('impactPlate_heavy_00%d'%(1+i),.16,.9).s('boom-hit-medium',.16,.8,True,r=.9).s('clang-1',.16,.2,True,r=.55,cut=.7,fo=.4,lp=2500).add(air(.9,.05,5000,3500,900,.6),.15,.5,0,.01).b,1,.16,3500))
V['sk_front']=(2,lambda i:rev((lambda m:[m.s('impactPlate_heavy_00%d'%(k+i),a,.9).s('impactPunch_heavy_00%d'%(k+i),a-.02,.8).s('impactSoft_heavy_001',a,.8).s('chain-2',a+.02,.25,r=.8) for k,a in enumerate((.04,.26))] and m.b)(M(1.2)),.7,.12,3000))
def leafy(d,g):return M(d+.2).s('leaves-4',0,g,hp=1500,r=.75,win=d,fo=.4).b
V['sk_heal']=(2,lambda i:rev(M(1.8).s('whoosh-slow-soft',.42,.8,True,r=ch(i,1,.92)).add(air(1.4,.35,900,3800,1600,.6),0,.55,0,.012).s('water_flow-1',.08,.28,win=1.1,r=1.15,hp=900,fo=.6).s('bubbles-2',.2,.22,r=1.1).s('breath-1',.12,.35,r=.8).add(leafy(1,.25),.15,1).add(sub(85,60,.25,.8),.12,.35).b,1.4,.22,6500))
V['sk_mend']=(2,lambda i:rev(M(1.3).s('foley-fabric-slide',0,.45,r=ch(i,1,.92)).s('whoosh-medium-soft',.25,.8,True).add(air(1,.25,1200,3600,1500,.6),0,.45,0,.01).s('water_flow-1',.1,.2,win=.7,r=1.2,hp=1200,fo=.4).b,1.1,.2,6500))
V['sk_wave']=(2,lambda i:rev(M(2).s('splash-3',.4,.9,True,r=.7+.05*i).s('ocean_wave-1',.1,.8,win=1.6,fo=.7).s('whoosh-slow-hard',.4,.7,True).add(sub(80,34,.2,.7),.4,.8).b,1,.14,4000))
V['sk_drain']=(2,lambda i:rev(M(1.3).s('squish-1',.12,1,True,r=.7).s('impactPunch_heavy_00%d'%i,.1,1).s('reverse-whoosh-medium-strong',.72,.5,True,r=.8,lp=3500).s('breath-3',0,.6,win=.8,r=.6,lp=2000).s('squish-2',.74,.35,True,r=.7+.06*i).s('impactSoft_heavy_001',.75,.9).s('portal-4',.1,.4,r=.6,lp=1800).b,.6,.12,2500))
V['sk_poison']=(2,lambda i:rev(M(1.3).s('squish-%d'%(1+i),.08,.9,r=.75).s('bubbles-4',.1,.7,win=.9,r=.85,fo=.4).s('hiss-1',.08,.45,r=.7+.06*i).s('splash-4',.09,.5,True,r=.8).b,.6,.1,4000))
V['sk_burn']=(2,lambda i:rev(M(1.8).s('matchstick-%d'%ch(i,3,1),.03,.6,r=.85,cut=.6,fo=.3).add(fire(1.35,.08),.02,1.3).add(emb(1.4,55,ev(1.4,(0,.5),(.4,1),(1.4,.1))),.05,1).s('whoosh-medium-hard',.09,.7,True,r=.8).add(sub(110,45,.09),.06,.7).b,.7,.1,4500))
V['ult_hit']=(2,lambda i:rev(M(2.4).s('cinematic-slam-massive',.03,1.2,True,r=1.05+.05*i,cut=2,fo=.7).s('ground_slam-5',.02,.7,r=.7).s('impactPunch_heavy_003',.0,.8,r=.8).add(rocks(.5,7),.04,.6).s('cinematic-thunder-big',.05,.4,cut=1.6,fo=.6).b,1.6,.18,3000))
def ult(e):
    m=M(3.4);m.s('cinematic-slam-massive',.03,.9,True,cut=2.4,fo=.8)
    if e=='fire':
        for a,g in((0,.7),(.17,.8),(.38,1.2)):m.add(burst('fire',int(a*9),1),a,g).s('boom-hit-strong',a+.02,.7*g,True)
        m.add(fire(1.9,.3),.4,1.1).add(emb(1.8,60),.4,.9)
    if e=='wind':m.s('whip-1',.01,.9,True).s('whoosh-1',.45,.9,True,r=.75).s('whoosh-slow-hard',.5,.8,True).add(vf(pk(2.2),gl(2.2,(0,400),(1,1700),(2.2,350)),.9)*ev(2.2,(0,.2),(.9,1),(2.2,0)),.05,1.2,np.sin(2*np.pi*np.cumsum(gl(2.2,(0,2),(1.1,8),(2.2,2)))/SR)*.9)
    if e=='water':m.s('splash-3',.05,1,True,r=.6).s('ocean_wave-1',.05,1,win=2.4,fo=.9).s('splash-2',.0,.8,True,r=.55).s('splash-3',.6,.6,True,r=.8)
    if e=='earth':
        for q,a in enumerate((0,.24,.45,.66)):m.s('ground_slam-%d'%(1,4,5,1)[q],a,1*.8**q,True,r=.65).add(sub(84,30,.16),a,.9*.8**q)
        m.add(rocks(1.5,16),.05,.9).s('bass-rumble-medium',0,.7)
    if e=='light':m.s('electric-1',0,.8,win=1,hp=600,fo=.5).s('cinematic-thunder-massive',.02,1,cut=2.8,fo=1,ss=.3).s('whip-1',.01,.9,True,r=.9).add(air(1.8,.03,10000,7000,1800,.6),0,.5,0,.012)
    if e=='dark':m.add(burst('dark',0,2),0,1.2).s('bass-sub-drop-medium',.02,.9).s('breath-3',.3,.5,win=1.6,r=.5,lp=1600,fo=.5).s('heartbeat-1',.95,.9,r=.9)
    return m.b
for e in EL:V['ult_'+e]=(1,lambda i,e=e:rev(ult(e),1.5,.18,{'light':6000,'wind':5500}.get(e,3000)))
PH=butter(3,350,'hp',fs=SR,output='sos')
def ph(x):y=sosfilt(PH,x,axis=0);p=np.convolve((y**2).sum(1),np.ones(2205)/2205,'same');return 10*np.log10(np.percentile(p[p>p.max()*.02],85)+1e-12)
# ---------- เสียงที่เจ้าของเกมสร้างและเลือกเอง (ElevenLabs) ใช้แทนชุดบน · tools/sfx-src/ai_*.mp3 ----------
AI=set()
def A(n,N,f):V[n]=(N,f);AI.add(n)
W5=(1,.95,1.05,.975,1.03)
A('atk_blade',5,lambda i:M(.75).s('ai_sword',0,1,ss=.3,r=W5[i],cut=.62,fo=.3,pan=(-.12,.12)[i%2]).b)
A('atk_twin',4,lambda i:M(.6).s('ai_sword',0,.85,ss=.335,r=1.16*W5[i],cut=.14,fo=.05,pan=-.3).s('ai_sword',.105,1,ss=.335,r=1.26*W5[i],cut=.4,fo=.22,pan=.3).b)
A('sk_hit',2,lambda i:M(1.3).s('ai_sword',.05,1,ss=.3,r=(.86,.9)[i],cut=.9,fo=.4).s('ai_crit',.14,.6,ss=.48,r=1.08,cut=.55,fo=.35).b)
A('hit_crit',3,lambda i:M(2).s('ai_crit',0,1,ss=.375,r=W5[i],cut=1.75,fo=.7).b)
A('hit_critlite',3,lambda i:M(.6).s('ai_crit',0,1,ss=.43,r=1.14*W5[i],cut=.45,fo=.28).s('ai_sword',0,.45,ss=.36,r=1.2*W5[i],cut=.3,fo=.15).b)
A('atk_magic_fire',3,lambda i:M(1.6).s('ai_fire',0,1,ss=.4,r=W5[i],cut=1.35,fo=.6).b)
A('el_fire',3,lambda i:M(1.1).s('ai_fire',0,1,ss=.62,r=(1.08,1,.94)[i],cut=(.6,.8,1)[i],fo=.35).b)
A('cast_fire',2,lambda i:M(1.2).s('ai_fire',0,1,ss=.05,r=1.35*W5[i],cut=.95,fo=.45).b)
A('sk_burn',2,lambda i:M(2).s('ai_fire',0,1,ss=.56,r=(.96,1.02)[i],cut=1.8,fo=.8).b)
A('ult_fire',1,lambda i:M(3.6).s('ai_crit',0,.8,ss=.5,r=.85,cut=1.8,fo=.8).s('ai_fire',0,.9,ss=.6,r=.82,cut=3,fo=1).s('ai_fire',.38,.8,ss=.6,r=.95,cut=2.4,fo=1).b)
A('atk_magic',3,lambda i:M(1.5).s('ai_arcane',0,1,ss=.03,r=W5[i],cut=1.3,fo=.55).b)
A('cast',2,lambda i:M(1.1).s('ai_arcane',0,1,r=(1.2,1.12)[i],cut=.95,fo=.6,hp=140).b)
A('hit_magic',4,lambda i:M(.7).s('ai_arcane',0,1,ss=.24,r=1.18*W5[i],cut=.55,fo=.35).b)
def el(e,i,m,at,g): # เนื้อเสียงของธาตุ วางบาง ๆ บนเสียงเวทหลัก
    z=W5[i]
    if e=='wind':m.s('whoosh-1',at+.05,g,True,r=.9*z,cut=1,fo=.4)
    if e=='water':m.s('splash-3',at+.04,g,True,r=.85*z,cut=1,fo=.4)
    if e=='earth':m.s('ground_slam-5',at,g,True,r=.75*z).add(rocks(.4,6),at+.04,g*.7)
    if e=='light':m.s('electric-1',at,g*.8,win=.45,r=1.05*z,hp=900,fo=.25)
    if e=='dark':m.s('breath-1',at,g,r=.5*z,lp=2400).s('portal-4',at,g*.8,r=.6,lp=1800)
    return m
TN={'wind':(1.12,220,0),'water':(1,0,5200),'earth':(.84,0,3200),'light':(1.2,160,0),'dark':(.76,0,2600)}
for e,(z,hp,lp) in TN.items():
    A('atk_magic_'+e,3,lambda i,e=e,z=z,hp=hp,lp=lp:el(e,i,M(1.6).s('ai_arcane',.23-.27/z,1,r=z*W5[i],hp=hp,lp=lp,cut=1.35,fo=.6) if .27/z<=.23 else M(1.6).s('ai_arcane',0,1,ss=.27-.23*z,r=z*W5[i],hp=hp,lp=lp,cut=1.35,fo=.6),.23,.55).b)
    A('el_'+e,3,lambda i,e=e,z=z,hp=hp,lp=lp:el(e,i,M(1).s('ai_arcane',0,.9,ss=.24,r=z*1.1*W5[i],hp=hp,lp=lp,cut=.7,fo=.4),0,.7).b)
    A('cast_'+e,2,lambda i,e=e,z=z,hp=hp,lp=lp:el(e,i,M(1.2).s('ai_arcane',0,1,r=z*1.12*W5[i],hp=max(hp,120),lp=lp,cut=1,fo=.6),.15,.3).b)
A('mon_magic',3,lambda i:M(1.5).s('ai_arcane',0,1,ss=.12,r=.7*W5[i],lp=2400,cut=1.2,fo=.6).b)
A('sk_heal',2,lambda i:M(2.4).s('ai_heal',0,1,ss=.55,r=(1.12,1.06)[i],cut=1.95,fo=.9).b)
A('sk_mend',2,lambda i:M(1.6).s('ai_heal',0,1,ss=.7,r=(1.3,1.24)[i],cut=1.25,fo=.6).b)
A('ui_click',5,lambda i:M(.2).s('ai_click',0,1,ss=.02,r=(1,.98,1.02,.99,1.01)[i],cut=.15,fo=.06).b)
A('ui_hover',5,lambda i:M(.1).s('ai_click',0,1,ss=.015,r=1.3*W5[i],cut=.06,fo=.03,hp=2500).b)
A('ui_tab',5,lambda i:M(.16).s('ai_click',0,1,ss=.02,r=1.14*(1,.98,1.02,.99,1.01)[i],cut=.11,fo=.05).b)
A('ui_toggle',3,lambda i:M(.25).s('ai_click',0,.7,ss=.02,r=1.1,cut=.05,fo=.02).s('ai_click',.055,1,ss=.02,r=.95+.02*i,cut=.12,fo=.05).b)
A('ui_back',2,lambda i:M(.2).s('ai_click',0,1,ss=.02,r=(.8,.78)[i],cut=.16,fo=.07,lp=7000).b)
A('ui_confirm',3,lambda i:M(.45).s('ai_click',0,1,ss=.02,r=.88+.02*i,cut=.15,fo=.06).s('ai_click',.07,.8,ss=.02,r=1.05,cut=.15,fo=.06).s('impactWood_medium_00%d'%i,.0,.35,cut=.15).s('whoosh-fast-soft',.03,.22,r=.9).b)
A('ui_open',3,lambda i:M(.45).s('whoosh-fast-soft',0,.35,r=.85).s('ai_click',.06,1,ss=.02,r=.92+.02*i,cut=.15,fo=.06).b)
A('ui_deny',2,lambda i:M(.3).s('ai_click',0,1,ss=.02,r=.62,cut=.09,fo=.04,lp=3500).s('ai_click',.1,.9,ss=.02,r=.58,cut=.12,fo=.05,lp=3200).b)
A('ui_start',2,lambda i:M(1.6).s('ai_sword',.0,.7,ss=.3,r=.9+.05*i,cut=.7,fo=.3).s('ai_crit',.12,1,ss=.48,r=.95,cut=1.3,fo=.6).b)
A('hit_light',5,lambda i:M(.4).s('ai_light',0,1,ss=.168,r=W5[i],cut=.28,fo=.16).b)
A('hit_heavy',5,lambda i:M(1).s('ai_heavy',0,1,ss=.475,r=W5[i],cut=.8,fo=.45).b)
A('atk_fist',5,lambda i:M(.35).s('ai_light',.02,1,ss=.168,r=1.1*W5[i],cut=.2,fo=.1).s('swish-hard',.01,.25,True,r=1.2).b)
A('atk_bash',4,lambda i:M(.9).s('whoosh-fast-medium',.03,.3,True,r=.85).s('ai_heavy',.045,1,ss=.475,r=1.12*W5[i],cut=.6,fo=.35).s('ai_light',.05,.5,ss=.168,r=.8,cut=.25,fo=.12).b)
A('atk_hammer',4,lambda i:M(1.7).s('whoosh-medium-hard',.12,.25,True,r=.75).s('ai_hammer',.17,1,ss=.355,r=1.06*W5[i],cut=1.2,fo=.6).b)
A('sk_crush',2,lambda i:M(2.4).s('whoosh-medium-hard',.12,.3,True,r=.75).s('ai_hammer',.17,1,ss=.355,r=(.92,.96)[i],cut=2,fo=.9).b)
A('sk_break',2,lambda i:M(1.2).s('ai_heavy',0,1,ss=.475,r=(1.05,1.1)[i],cut=.75,fo=.4).s('porcelain-2',.08,.3,r=.75+.06*i).s('ai_light',.05,.6,ss=.168,r=.72,cut=.3,fo=.15).b)
A('ult_hit',2,lambda i:M(2.6).s('ai_heavy',0,.8,ss=.475,r=.85,cut=.9,fo=.5).s('ai_hammer',.01,1,ss=.355,r=(.86,.9)[i],cut=2.2,fo=1).b)
A('ult_earth',1,lambda i:M(3.6).s('ai_hammer',0,1,ss=.355,r=.8,cut=2.4,fo=1.1).s('ai_hammer',.42,.8,ss=.355,r=.9,cut=2.2,fo=1).s('ai_hammer',.84,.9,ss=.355,r=.74,cut=2.4,fo=1.2).b)
A('boss_roar',3,lambda i:M(3.2).s('ai_roar',0,1,ss=.3,r=(1,.93,1.06)[i],cut=2.9,fo=1.3).b)
A('mon_melee',4,lambda i:M(.8).s('ai_roar',0,.5,ss=.42+.35*i,r=1.45*W5[i],cut=.4,fo=.25).s('ai_light',.05,1,ss=.168,r=.92*W5[i],cut=.28,fo=.15).b)
_fin=fin
def finA(x,lu=-17,hp=28,**k): # ไม่กรองเสียงแหลมทิ้ง ไม่อัดจังหวะ: คุมแค่ความดังกับยอด
    x=sosfilt(butter(2,hp,'hp',fs=SR,output='sos'),st(x),axis=0);k=int(.001*SR);x[:k]*=np.linspace(0,1,k)[:,None];x=x*10**((lu-loud(x))/20);m=np.abs(x).max()
    if m>1.5:x*=1.5/m # กันอัดแน่นเกิน
    a=np.abs(x);x=np.where(a>.75,np.sign(x)*(.75+.16*np.tanh((a-.75)/.16)),x);e=np.abs(x).max(1);z=np.where(e>.0012)[0];x=x[:z[-1]+1 if len(z) else 1];k=min(len(x),int(.02*SR));x[-k:]*=np.linspace(1,0,k)[:,None];return x
if __name__=='__main__':
    old=np.load('/home/claude/snd/all.npz');OUT.clear()
    names=[];[names.append((n if i==0 else f'{n}_{i+1}',n,i,f)) for n,(N,f) in V.items() for i in range(N)]
    for k,n,i,f in names:
        R.bit_generator.state=np.random.default_rng(abs(hash_(k))).bit_generator.state
        ref=loud(old[k].astype(np.float64)) if k in old.files else -20;ref+=-2 if k.startswith('ui_') else 0
        x=st(f(i));lo=lpf(x,170);hi=x-lo;q=np.sqrt((hi**2).mean()/((lo**2).mean()+1e-15)) # แรงต่ำไม่เกินราว 1.4 เท่าของย่านที่ลำโพงมือถือเล่นได้
        want=.45 if k.startswith(('ui_','tick','turn','step','coin','equip')) else .9 if n in('atk_blade','atk_twin','hit_light','sk_heal','sk_mend','atk_bow') else 1.4
        if n in AI:fin=finA
        else:fin=_fin
        if 1/q>want and n not in AI:x=hi+lo*(want*q)
        x=np.tanh(1.15*x/np.abs(x).max())*1. if n not in AI and n.startswith(('hit_','sk_crush','atk_hammer','atk_bash','ult','cutin','go')) else x
        if n not in AI and n in('boss_roar','hero_down','defeat','sk_front','ult_hit') or n not in AI and n.startswith('ult_'):x=x/np.abs(x).max();x=np.tanh(x*3)+.5*hpf(np.tanh(x*6),300)
        y=fin(x,ref,hp=28);lim=8 if n.startswith('step') else 5
        if k in old.files:y=fin(x,ref-np.clip(.85*(ph(y)-ph(old[k].astype(np.float64))),-lim,lim+4),hp=28) # ดังเท่าชุดเดิมเมื่อฟังผ่านลำโพงมือถือ
        OUT[k]=y
    W='/home/claude/snd3/out/';os.makedirs(W,exist_ok=True);np.savez_compressed('/home/claude/snd3/all3.npz',**{k:v.astype(np.float32) for k,v in OUT.items()})
    from concurrent.futures import ThreadPoolExecutor
    def enc(k):subprocess.run(f'ffmpeg -y -v error -f f32le -ar {SR} -ac 2 -i - -c:a libmp3lame -q:a 4 {W}{k}.mp3',shell=True,input=OUT[k].astype(np.float32).tobytes());return k,open(f'{W}{k}.mp3','rb').read()
    CORE=lambda k:k.startswith(('ui_','step_','hit_','atk_','cast','block','kill','turn','go','tick','enter','mon_'));at={};packs=[b'',b'']
    with ThreadPoolExecutor(3) as ex:
        for k,b in ex.map(enc,OUT):p=0 if CORE(k) else 1;at[k]=[p,len(packs[p]),len(b)];packs[p]+=b
    o2=open(HERE+'/sfx-bank2.json').read() if os.path.exists(HERE+'/sfx-bank2.json') else None
    if not o2:t=open(P+'js/sfx-bank.js').read();o2=t[t.index('{'):].strip().rstrip(';');open(HERE+'/sfx-bank2.json','w').write(o2)
    o=json.loads(o2)['at']
    for k in('amb_sea','squad_horn'):p,x,l=o[k];r=open(P+f'assets/sfx/pack2-{p+1}.mp3','rb').read();at[k]=[1,len(packs[1]),l];packs[1]+=r[x:x+l]
    miss=[k for k in o if k not in at];print('ขาด',miss)
    for p in(0,1):open(P+f'assets/sfx/pack3-{p+1}.mp3','wb').write(packs[p])
    open(P+'js/sfx-bank.js','w').write('// สร้างโดย tools/sfx-build3.py · at = [ไฟล์, ตำแหน่งไบต์, ความยาว] ใน assets/sfx/pack3-1.mp3 และ pack3-2.mp3 · lead = วินาทีก่อนถึงจังหวะกระแทก\nconst SFX2 = '+json.dumps({'at':at,'lead':LD},separators=(',',':'))+'\n')
    os.makedirs(P+'assets/sfx/3',exist_ok=True)
    for f in os.listdir(P+'assets/sfx/2'):k=f[:-4];open(P+'assets/sfx/3/'+f,'wb').write(open(W+f,'rb').read())
    T_='atk_bash atk_blade atk_bow atk_hammer atk_magic atk_twin cast finish go hit_heavy hit_light sk_burn sk_crush sk_freeze sk_heal sk_mend sk_stun sk_ward tick ui_click'.split()
    for k in T_:open(P+f'garden/train/a/{k}.mp3','wb').write(open(W+k+'.mp3','rb').read())
    open(P+'garden/train/a/crit.mp3','wb').write(open(W+'hit_critlite.mp3','rb').read())
    open(P+'assets/sfx/CREDITS.txt','w').write('HOURFALL sound effects, set 3. Source recordings are CC0 1.0 (public domain):\nKenney (kenney.nl), authors on OpenGameArt, FSD50K CC0 clips (all via npm game-sound-effects 0.2.6), SFX Kit by Wyzowl (via npm @fastmotion/sfx 0.7.0).\nClips named ai_* were generated by the game owner with ElevenLabs Sound Effects (elevenlabs.io).\nSource clips used: '+', '.join(sorted(USED))+'\n')
    print(len(OUT),'เสียง',[round(len(p)/1e6,2) for p in packs],'MB')
