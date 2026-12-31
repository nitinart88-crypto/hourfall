# เอฟเฟกต์ Sile: ผีเสื้อกระจกสี ละอองพิษม่วงและเขียวมินต์
import re
src=open('/home/claude/out/stage/kiranfx.py').read();src=src[:src.index('# แผ่นตรวจ')];src=re.sub(r"^(sheet\(|ck=|a,b=hand|json\.dump).*$",'',src,flags=re.M);exec(src)
VI=[(0,(30,2,52)),(.2,(88,14,134)),(.42,(190,56,240)),(.62,(226,134,255)),(.8,(244,206,255)),(.93,(253,243,255)),(1,(255,255,255))]
PK=[(0,(2,40,44)),(.2,(8,104,98)),(.42,(46,214,176)),(.62,(130,250,214)),(.8,(206,255,238)),(.93,(243,255,251)),(1,(255,255,255))]
def sheet(name,fr,cols):
    w,h=fr[0].size;S=Image.new('RGBA',(w*cols,h*((len(fr)+cols-1)//cols)))
    for i,f in enumerate(fr):S.paste(f,(i%cols*w,i//cols*h))
    S.save(O+f'sile-{name}.webp',quality=84,method=6);print(name,S.size,os.path.getsize(O+f'sile-{name}.webp')//1024,'KB')
sheet('slash-c',slash(VI,.13),3);sheet('slash-s',slash(PK,.57),3);sheet('hit-c',hit(VI,3),6);sheet('hit-s',hit(PK,11),6);sheet('beam-c',pillar(VI),6);sheet('beam-s',pillar(PK),6)
CU,SI=VI,PK;sheet('aura',aura(),4);sheet('lance',lance(),2);sheet('erupt',erupt(),3);SI=VI;sheet('wave',wave(),6)
v=open('/home/claude/out/stage/vossfx.py').read();sl=v[v.index('MG=('):v.index('s=seal()')];i=sl.index('    for k in range(6):');j=sl.index('    for k in range(8):')
sl=sl[:i]+'''    for k in range(6): # ผีเสื้อ 6 ตัวในวง
        a=k*np.pi/3;f=lambda u,v:(c+(np.sin(a)*(.52+v)+np.cos(a)*u)*c,c-(np.cos(a)*(.52+v)-np.sin(a)*u)*c)
        for s_ in(-1,1):
            U=[(0,.02),(.05,.11),(.13,.155),(.165,.12),(.15,.04),(.07,-.01)];L=[(0,.0),(.09,-.02),(.115,-.075),(.075,-.125),(.03,-.09)]
            for Q in(U,L):
                d.polygon([f(s_*x,y) for x,y in Q],fill=12);mx=sum(q[0] for q in Q)/len(Q);my=sum(q[1] for q in Q)/len(Q);d.polygon([f(s_*(mx+(x-mx)*.55),my+(y-my)*.55) for x,y in Q],fill=4)
        d.polygon([f(-.014,.07),f(.014,.07),f(.010,-.10),f(-.010,-.10)],fill=18)
        b=a+np.pi/6;d.polygon([P(b,.68),P(b-.06,.52),P(b,.34),P(b+.06,.52)],fill=10)
'''+sl[j:]
sl=sl.replace('78+80*n,6+12*n,20+24*n','70+50*n,24+30*n,96+60*n');exec(sl);seal().save(O+'sile-clock.webp',quality=90,method=6)
from scipy.interpolate import splprep,splev
def wing(W=440,H=840,ry=400): # ปีกผีเสื้อกระจกสีข้างขวา โคนปีกอยู่ขอบซ้าย
    k=SS;w,h=W*k,H*k;yy,xx=np.mgrid[0:h,0:w].astype(np.float32);xx/=k;yy=yy/k-ry;R=np.zeros((h,w,3),np.float32);A=np.zeros((h,w),np.float32);g=np.random.default_rng(3);n1=samp(noise(256,256,14,14),yy/300+2,xx/300)
    def one(P,nv,rot,rs):
        nonlocal R,A
        P=np.array(P,float);t,_=splprep(np.vstack([P,P[:1]]).T,s=0,per=True);q=np.array(splev(np.linspace(0,1,400),t)).T;M=Image.new('L',(w,h),0);ImageDraw.Draw(M).polygon([(x*k,(y+ry)*k) for x,y in q],fill=255);m=np.asarray(M)>0;d=N.distance_transform_edt(m)/k
        an=np.arctan2(yy,xx+14);r=np.hypot(xx+14,yy);lo,hi=np.percentile(an[m],[1.5,98.5]);u=(an-lo)/(hi-lo)*nv+.12*np.sin(r/55);ui=np.floor(u);uf=np.abs(u-np.round(u))/nv*(hi-lo)*r
        rr=r/rs+.35*np.mod(ui,2);vi=np.floor(rr);vf=np.abs(rr-np.round(rr))*rs
        J=g.random((64,64));j=J[(ui.astype(int)%64),(vi.astype(int)%64)]
        c=np.clip(r/470+.22*(j-.5)+.10*(n1-.5),0,1);st=[(0,(120,255,214)),(.30,(150,226,255)),(.52,(196,150,255)),(.75,(240,110,250)),(1,(255,190,250))];col=np.dstack([np.interp(c,[a for a,_ in st],[b[z] for _,b in st]) for z in range(3)]);col=col*(.80+.34*j)[...,None]+(np.exp(-((np.mod(u,1)-.32)/.12)**2)*38)[...,None]
        ld=np.minimum(uf,vf+1.2);lead=1-ss(2.2,4.2,ld);col=col*(1-lead[...,None])+np.array([70,18,96])*lead[...,None];gl=(1-ss(.5,1.6,ld))[...,None];col=col*(1-gl)+np.array([255,206,96])*gl
        rim=1-ss(13,16,d);sh=np.clip(d/13,0,1);go=np.dstack([255*(.62+.38*np.sin(sh*3.14)),190*(.52+.48*np.sin(sh*3.14)),70*(.4+.8*np.sin(sh*3.14))]);col=col*(1-rim[...,None])+go*rim[...,None];ol=(1-ss(3.4,5,d))[...,None];col=col*(1-ol)+np.array([36,8,52])*ol
        dots=np.exp(-((d-24)/6)**2)*(np.sin(np.arctan2(yy,xx+14)*46)>.55)*(r>210);col=col*(1-dots[...,None])+np.array([255,244,255])*dots[...,None]
        e=ss(0,1.4,d)*m;R=R*(1-e[...,None])+col*e[...,None];A=np.maximum(A,e*(.93-.10*(1-rim)))
    one([(4,8),(96,26),(214,46),(292,112),(290,196),(226,250),(236,330),(196,424),(158,330),(96,262),(40,140)],7,.1,62)
    one([(2,4),(28,-120),(120,-268),(262,-374),(396,-386),(426,-318),(392,-222),(396,-140),(322,-62),(204,2),(90,26)],9,0,66)
    return down(np.dstack([R.clip(0,255),A*255]).astype(np.float32))
wing().save(O+'sile-wing.webp',quality=90,method=6)
im=Image.open('/home/claude/out/stage/pets/sile.png');print(im.size);im.save(O+'sile-fly.webp',quality=92,method=6)
T=Image.new('RGB',(2200,1250),(110,118,140));X=Y=rh=0
for f in('wing','clock','aura','lance','erupt','slash-c','hit-c','hit-s','wave'):
    i=Image.open(O+f'sile-{f}.webp').convert('RGBA');k=min(700/i.width,600/i.height);i=i.resize((int(i.width*k),int(i.height*k)))
    if X+i.width>2200:X=0;Y+=rh+8;rh=0
    T.paste(i,(X,Y),i);X+=i.width+10;rh=max(rh,i.height)
T.save('/tmp/mm/fx8.png')
