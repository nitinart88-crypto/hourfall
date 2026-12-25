# บอสหลายท่าจากภาพผู้เล่น: การ์ด 2:3 + แผ่นท่าทาง 2 แผ่น (2x2) · python3 tools/boss-pose.py <index> card.png motion1.png motion2.png
# ผลลัพธ์ assets/monsters/pose/<i>.webp (8 ท่า: ยืน วิ่ง โจมตี โดนตี สกิล1 สกิล2 ท่าใหญ่ ล้ม) · <i>-idle.webp · <i>-card.webp · ไอคอนใน icons<sheet>.webp · พิมพ์ค่าไปใส่ CH3.STILL
import sys,json,numpy as np,cv2,os,importlib.util
from PIL import Image,ImageFilter
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';P=R+'public/assets/monsters/'
sp=importlib.util.spec_from_file_location('c',R+'tools/ch6-chars.py');C=importlib.util.module_from_spec(sp);sp.loader.exec_module(C)
# ax = แกนตัว (สัดส่วนในช่อง 0-1) · z = ขยายแผ่น 2 ให้ตัวเท่าแผ่น 1 · icon = (กลาง x, กลาง y, กว้าง) ของการ์ด
CFG={101:dict(ax=[.494,.467,.55,.467,.51,.515,.49,.515],z=1.12,icon=(.25,.21,.46),nl=1,ps={6:.88},tone=(208,6,10),hi=240,aura=(1,[(885,180,1065,262)],(120,195,255))),
 103:dict(ax=[.51,.467,.62,.57,.494,.515,.526,.467],z=1.04,icon=(.27,.35,.38),nl=1,foot={0:18,2:7,5:17,7:-20},ps={6:.92},tone=(186,6,10),hi=208,aura=(1,[(190,50,412,190),(680,430,865,545)],(255,120,45)),seed=[(0,264,473)],
  hold=([(170,405,400,575),(630,125,890,195),(5,975,165,1190),(785,985,1030,1105)],[(210,70,400,172),(715,340,960,525),(45,615,285,675),(720,1125,1010,1180)])),
 87:dict(ax=[.495,.33,.6,.547,.63,.507,.495,.5],z=1.08,icon=(.385,.11,.36),foot={7:-25},ps={6:.95},tone=(205,7,9),
  thread=([(385,325,472,420),(615,205,795,305),(495,825,625,925),(1115,890,1205,985)],[(660,70,945,345)])),
 99:dict(ax=[.478,.435,.6,.55,.54,.53,.54,.483],z=1.02,icon=(.27,.26,.46),nl=1,foot={5:22},ps={6:.9},tone=(203,6,22),hi=224,
  hold=([(55,20,210,200),(608,110,745,280),(8,960,210,1045),(872,612,1040,745)],[(40,50,630,345),(670,178,785,350),(664,430,1018,540),(245,535,448,650),(675,955,875,1150)])),
 83:dict(ax=[.40,.435,.54,.37,.44,.435,.42,.465],z=1.08,icon=(.42,.24,.42),ps={6:.95},green=1),
 85:dict(ax=[.5,.483,.6,.53,.59,.55,.62,.56],z=1.1,icon=(.33,.26,.36),ps={6:.95},tone=(201,7,9)),
 69:dict(ax=[.46,.47,.48,.42,.526,.48,.478,.435],z=1,icon=(.3,.27,.5),nl=1,foot={1:-30},ps={6:.95},tone=(201,6,22),hi=226,
  hold=([(14,18,196,170),(585,192,752,316),(82,568,262,702),(850,662,1060,836)],[(28,262,166,426),(670,270,820,405),(105,645,275,770),(622,1018,776,1122),(710,515,808,546)])),
 71:dict(ax=[.478,.44,.574,.435,.486,.5,.47,.467],z=1.045,icon=(.32,.2,.42),foot={1:-25},ps={6:.95},green=1),
 55:dict(ax=[.526,.53,.64,.515,.51,.55,.526,.53],z=1.13,icon=(.31,.44,.48),ps={6:.88},tone=(205,7,9),
  hold=([(105,158,172,228),(703,230,768,295),(132,996,192,1056),(857,680,916,738)],[(103,222,165,282),(715,314,780,375),(120,696,180,756),(682,1090,738,1142)])),
 67:dict(ax=[.46,.46,.55,.435,.56,.515,.48,.44],z=1.12,icon=(.36,.22,.42),foot={0:8,1:-26,2:8,6:-28},ps={6:.88},green=1),
 51:dict(ax=[.42,.435,.46,.435,.55,.435,.478,.48],z=1.3,icon=(.38,.25,.68),foot={2:-20,4:-34},ps={6:.8},
  tone=(201,6,6),hold=([(44,30,345,232),(583,474,830,618),(16,810,310,1085),(674,655,920,850)],[(205,130,450,270),(680,186,868,325),(97,636,310,825),(636,1072,865,1190),(840,1180,915,1215),(915,1165,970,1205),(1022,1150,1065,1188),(1052,1180,1095,1215),(1107,1165,1148,1200)])),
 53:dict(ax=[.494,.483,.56,.467,.526,.57,.478,.435],z=1.2,icon=(.37,.2,.3),ps={6:.86,7:.76},hold=([(214,135,300,285),(785,175,875,297),(285,785,372,930),(843,735,960,870)],[(235,215,300,315),(897,195,980,320),(830,800,925,940)])),
 84:dict(ax=[.478,.415,.507,.41,.54,.48,.51,.465],z=1,icon=(.3,.2,.5),foot={1:-16,5:-8},shift=(0,(1190,1010),(-76,-4)),
  hold=([(235,205,385,415),(855,225,1035,430),(265,865,410,1075),(770,820,975,1050)],[(345,210,505,420),(845,185,985,400),(250,825,395,1040),(865,1045,1055,1165)])),
 86:dict(ax=[.443,.445,.52,.39,.52,.494,.44,.5],z=1.2,icon=(.33,.25,.5),foot={2:-26},ps={6:.82},tone=(188,7,5),hold=([],[(725,940,1010,1125)])),
 68:dict(ax=[.533,.5,.686,.395,.708,.44,.47,.46],z=1.15,icon=(.47,.12,.38),green=1),
 70:dict(ax=[.37,.36,.43,.40,.48,.5,.495,.39],z=1.08,icon=(.47,.19,.44),halo=1,ps={6:.8,3:.88},foot={1:-50,2:-14,3:-10,4:-40,5:-40,6:-8}),
 54:dict(ax=[.39,.364,.52,.49,.47,.507,.46,.4],z=1,icon=(.31,.3,.44),tone=(180,8,15),near=1,glow=1,foot={1:-22,5:10,6:-28}),
 52:dict(ax=[.5,.42,.54,.49,.63,.54,.48,.515],z=1.34,icon=(.505,.2,.36),tone=(185,10,4),hold=([(333,140,372,190),(803,165,850,218),(318,890,358,935),(1110,855,1160,900)],[(800,1090,840,1130),(845,1095,900,1165),(326,676,358,706),(836,206,872,300),(284,178,325,222),(860,160,890,192),(276,725,312,765)])),
 56:dict(ax=[.494,.451,.561,.510,.541,.456,.528,.547],z=1.47,icon=(.52,.165,.36)),
 72:dict(ax=[.463,.467,.49,.435,.467,.55,.494,.47],z=1.08,icon=(.37,.215,.5),pale=1),
 88:dict(ax=[.484,.47,.55,.43,.502,.46,.548,.478],z=1.2,icon=(.51,.22,.5),hold=([(240,210,320,305),(862,208,945,308),(303,856,380,945),(885,795,970,885)],[(258,222,326,292),(866,290,940,360),(282,838,356,914),(866,758,908,780),(868,780,930,800),(870,800,943,935)]),foot={6:37},gut=1,solid=[(1,(906,800),(43,22),55)],tone=(212,7,12))} # pale = ขน/ผ้าขาวใกล้สีพื้นหลัง: ตัดเฉพาะสีพื้นเป๊ะ ๆ ไม่ลบโทนเทาขาว
i=int(sys.argv[1]);card,m1,m2=sys.argv[2:5];cfg=CFG[i];os.makedirs(P+'pose',exist_ok=True);S=R+'tools/src/pose/';os.makedirs(S,exist_ok=True)
for n,f in(('card',card),('motion1',m1),('motion2',m2)):Image.open(f).convert('RGB').save(S+f'{i}-{n}.webp',quality=94)
cells=[]
def flat(a): # พื้นหลังเรียบ: ต้องมีจุด 3x3 ที่ตรงสีพื้นทั้งก้อน (เส้นไล่เฉดในขนขาวไม่มี)
    h,w=a.shape[:2];bg=np.median(np.concatenate([a[16:40,16:200].reshape(-1,3),a[-40:-16,16:200].reshape(-1,3)]),0);d=np.abs(a-bg).max(-1)
    m=(d<=5).astype(np.uint8);_,L=cv2.connectedComponents(m,connectivity=4);sd=cv2.erode((d<=3).astype(np.uint8),np.ones((3,3),np.uint8));sd[0]=sd[-1]=0
    ok=np.zeros(L.max()+1,bool);ok[np.unique(L[sd>0])]=True;ok[0]=False;g=ok[L]
    b=a.min(-1);pt=np.ptp(a,axis=-1);u=b.astype(np.uint8);K=np.ones((3,3),np.uint8);rg=cv2.dilate(u,K).astype(int)-cv2.erode(u,K) # ช่องปิดเล็ก ๆ ที่เรียบและเป็นเทากลาง
    lt=(b>=bg.min()-5)&(pt<=8);m=(lt&(b<=246)).astype(np.uint8);_,L=cv2.connectedComponents(m,connectivity=4);sd=(rg<=4)&(pt<=4)&(b<=242);ok=np.zeros(L.max()+1,bool);ok[np.unique(L[sd&(m>0)])]=True;ok[0]=False
    g|=ok[L]&(cv2.boxFilter(sd.astype(np.float32),-1,(3,3))>.5)
    for _ in range(4):g|=(cv2.dilate(g.astype(np.uint8),K)>0)&lt # ขอบขาวรอบเส้น (เส้นเข้มของขนกั้นไว้)
    return g,bg
def key2(im): # คีย์ขอบ 2 px: ค่าโปร่ง = ระยะสีจากพื้น เทียบกับเนื้อภาพข้างใน
    a=np.asarray(im).astype(np.int16);g,bg=flat(a);bg=bg.astype(np.float32);d0=cv2.distanceTransform((~g).astype(np.uint8),cv2.DIST_L2,3)
    core=(d0>2.9).astype(np.uint8);thin=(~g)&(cv2.dilate(core,np.ones((5,5),np.uint8))==0) # เส้นบาง (หนวด ปลายขน)
    _,lab=cv2.distanceTransformWithLabels(1-core,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.nonzero(core);idx=np.zeros(lab.max()+1,int);idx[lab[ys,xs]]=np.arange(len(ys));k=idx[lab]
    dk=np.abs(a-bg).max(-1).astype(np.float32) # ขอบวาดด้วยเส้นเข้ม: เทียบกับจุดต่างสุดรอบ ๆ
    mx=cv2.dilate(np.where(g,0,dk).astype(np.float32),np.ones((5,5),np.uint8));al=np.where(core>0,1,np.where(g,0,(dk/np.maximum(mx*.8,12)).clip(0,1)))
    e=al[...,None];c=np.where((e>.05)&(e<1),((a-(1-e)*bg)/np.maximum(e,.05)).clip(0,255),a);return np.dstack([c*e,al*255]).astype(np.float32)
def green(im): # พื้นเขียว: ความโปร่ง = สัดส่วนเขียวที่เกินแดง/น้ำเงิน แล้วลบเขียวออกจากขอบ
    a=np.asarray(im).astype(np.float32);bg=np.median(a[4:40,4:200].reshape(-1,3),0);k=((a[...,1]-np.maximum(a[...,0],a[...,2]))/(bg[1]-max(bg[0],bg[2]))).clip(0,1)
    k=np.where(k>.93,1,np.where(k<.05,0,k));c=(a-k[...,None]*bg).clip(0,255);c[...,1]=np.minimum(c[...,1],np.maximum(c[...,0],c[...,2]));al=(1-k)*255
    u=c/np.maximum(1-k,.05)[...,None];near=cv2.distanceTransform((k<.5).astype(np.uint8),cv2.DIST_L2,5)<16;lim=np.maximum(u[...,0],(u[...,0]+u[...,2])/2+8) # แสงเขียวสะท้อนบนผม/ผ้าใกล้ขอบ
    u[...,1]=np.where(near,np.minimum(u[...,1],lim),u[...,1]);c=u*(1-k)[...,None]
    return np.dstack([np.minimum(c,al[...,None]),al]).astype(np.float32)
def halo(im,p): # แสงเรืองส้มบนพื้นเทา: แยกแสงออกจากพื้น ไม่ให้เหลือขอบเทา
    a=np.asarray(im).astype(np.float32);bg=np.median(a[4:40,4:200].reshape(-1,3),0);g=np.abs(a-bg).max(-1)<=7;_,L=cv2.connectedComponents(g.astype(np.uint8),connectivity=4);n=np.bincount(L.ravel());n[0]=0;g=n[L]>40
    z=(cv2.distanceTransform((~g).astype(np.uint8),cv2.DIST_L2,5)<16)&(a[...,0]>=bg[0]-8)&(a[...,1]>bg[1]*.6)
    k=np.maximum((bg[2]-a[...,2])/120,(a[...,0]+a[...,1]-bg[0]-bg[1])/95);k=((k-.05)/.95).clip(0,1);c=np.minimum((a-(1-k[...,None])*bg).clip(0,255),k[...,None]*255)
    return np.where(z[...,None],np.dstack([c,k*255]),p).astype(np.float32)
for q,f in enumerate((m1,m2)):
    im=Image.open(f).convert('RGB')
    if cfg.get('gut') and q==0: # เส้นแบ่งช่องสีอ่อน -> สีพื้น
        z=np.asarray(im).copy();b=np.median(z[20:50,20:200].reshape(-1,3),0);z[:17]=z[-17:]=b;z[:,:17]=z[:,-17:]=b;z[616:639]=b;z[:,616:639]=b;im=Image.fromarray(z)
    p=green(im) if cfg.get('green') else key2(im) if cfg.get('pale') else C.key(im,cfg['hold'][q] if 'hold' in cfg else (),light=not cfg.get('nl'));a=np.asarray(im).astype(int);lo,pt,mn=cfg.get('tone',(165,16,9));t=((a.min(-1)>lo)&(a.min(-1)<cfg.get('hi',250 if lo>200 else 244))&(np.ptp(a,axis=-1)<=pt)).astype(np.uint8);_,L0,s0,_=cv2.connectedComponentsWithStats(t);t=((s0[L0][...,4]>=mn)&(t>0)).astype(np.uint8)
    for x0,y0,x1,y1 in(cfg['hold'][q] if 'hold' in cfg else ()):t[y0:y1,x0:x1]=0 # เศษพื้นหลังในช่องปิด
    p*=1 if cfg.get('pale') or cfg.get('green') else (1-cv2.GaussianBlur(cv2.dilate(t,np.ones((3,3),np.uint8)).astype(np.float32),(3,3),0))[...,None];
    for Q,c0,r0,an in cfg.get('solid',()): # กระจกสีเทาที่ใกล้สีพื้น: บังคับทึบ
        if Q==q:e=np.zeros(a.shape[:2],np.uint8);cv2.ellipse(e,c0,r0,an,0,360,1,-1);p=np.where(e[...,None]>0,np.dstack([a,np.full(a.shape[:2],255)]),p).astype(np.float32)
    if cfg.get('glow'): # เขาเรืองแสงขาวอมฟ้า + จันทร์เสี้ยวสีครีม: ห้ามโดนตัด
        r_,g_,b_=a[...,0],a[...,1],a[...,2];mn_=a.min(-1);E=lambda m,n:cv2.dilate(m.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n)))>0
        cr=E(cv2.erode(((r_>240)&(g_>222)&(r_-b_>=12)).astype(np.uint8),np.ones((2,2),np.uint8)),13);lv=(b_-r_>=9)&(mn_>200);lv|=E(lv,7)&(mn_>240)&(b_>=r_);lv=cv2.morphologyEx(lv.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8));_,L1,s1,_=cv2.connectedComponentsWithStats(lv);lv=(lv>0)&(s1[L1][...,4]>=120)
        p=np.where((cr|lv)[...,None],np.dstack([a,np.full(a.shape[:2],255)]),p).astype(np.float32)
    if cfg.get('halo'):p=halo(im,p)
    if cfg.get('shift',(9,))[0]==q: # ชิ้นที่ภาพต้นทางวาดหลุดจากตัว: เลื่อนกลับไปต่อหลังตัว
        (sx,sy),(dx,dy)=cfg['shift'][1:];_,Ls=cv2.connectedComponents((p[...,3]>40).astype(np.uint8));m=cv2.dilate((Ls==Ls[sy,sx]).astype(np.uint8),np.ones((3,3),np.uint8))[...,None];assert Ls[sy,sx]
        tl=np.roll(p*m,(dy,dx),(0,1));p=p*(1-m);p=p+tl*(1-p[...,3:]/255)
    if 'thread' in cfg: # เส้นด้ายเหลืองบาง ๆ บนพื้นเทา: ความโปร่ง = ความเหลือง
        ye=(a[...,0]-a[...,2]).astype(np.float32);k=((ye-9)/55).clip(0,1);lt=a.min(-1)>120;col=np.dstack([k*255,k*206,k*96,k*255])
        for x0,y0,x1,y1 in cfg['thread'][q]:p[y0:y1,x0:x1]=np.where(lt[y0:y1,x0:x1,None],col[y0:y1,x0:x1],p[y0:y1,x0:x1])
        p=p.astype(np.float32)
    bg0=np.median(a[4:40,4:200].reshape(-1,3),0) if ('aura' in cfg or 'seed' in cfg) else 0
    if cfg.get('aura',(9,))[0]==q: # แสงเรืองรอบของร้อน/เวทบนพื้นเทา: ไหลจากพื้นหลังจนชนเส้นขอบ แล้วแยกเป็นสีแสงโปร่ง
        df=np.abs(a-bg0).max(-1)
        for x0,y0,x1,y1 in cfg['aura'][1]:
            d=df[y0:y1,x0:x1];_,Lg=cv2.connectedComponents((d<78).astype(np.uint8),connectivity=4);ed=np.unique(np.concatenate([Lg[0],Lg[-1],Lg[:,0],Lg[:,-1]]));ed=ed[ed>0]
            ed=[e for e in ed if (d[Lg==e]<8).sum()>60];m=np.isin(Lg,ed);k=((d-5)/110.).clip(0,.75);col=np.dstack([k*c for c in cfg['aura'][2]]+[k*255]);p[y0:y1,x0:x1]=np.where(m[...,None],col,p[y0:y1,x0:x1])
    for Q,x,y in cfg.get('seed',()): # ช่องพื้นหลังปิดที่หลุดอยู่
        if Q==q:
            _,Lg=cv2.connectedComponents((np.abs(a-bg0).max(-1)<12).astype(np.uint8),connectivity=4);assert Lg[y,x];m=cv2.dilate((Lg==Lg[y,x]).astype(np.uint8),np.ones((3,3),np.uint8))>0;p[m]=0
    p=p.astype(np.float32)
    al=(p[...,3]>40).astype(np.uint8);H,W=al.shape
    n,L,st,ce=cv2.connectedComponentsWithStats(cv2.dilate(al,np.ones((3,3),np.uint8)))
    if cfg.get('near'): # ตัวล้ำเส้นแบ่งช่อง: เศษไปอยู่กับตัวที่ใกล้ที่สุด
        bg4=[max((j for j in range(1,n) if (ce[j][0]>=W/2)==bool(c) and (ce[j][1]>=H/2)==bool(r)),key=lambda j:st[j,4]) for r in(0,1) for c in(0,1)]
        D=[cv2.distanceTransform((L!=j).astype(np.uint8),cv2.DIST_L2,5) for j in bg4]
        for j in range(1,n):
            if j not in bg4:cx,cy=ce[j];b=min(range(4) if q==0 else ((0,1) if cy<H/2 else (2,3)),key=lambda v:D[v][int(cy),int(cx)]);ce[j]=((b%2)*W*.5+W*.25,(b//2)*H*.5+H*.25)
    for r in(0,1):
        for c in(0,1):
            big=max((j for j in range(1,n) if (ce[j][0]>=W/2)==bool(c) and (ce[j][1]>=H/2)==bool(r)),key=lambda j:st[j,4])
            x,y,w,h=st[big,:4];keep=np.zeros(al.shape,np.float32)
            for j in range(1,n): # ชิ้นหลัก + เศษที่ลอยใกล้ ๆ ในช่องเดียวกัน
                if (ce[j][0]>=W/2)==bool(c) and (ce[j][1]>=H/2)==bool(r) and st[j,4]>14:keep[L==j]=1
            k=p*keep[...,None];ys=np.nonzero(k[...,3].max(1)>20)[0];xs=np.nonzero(k[...,3].max(0)>20)[0];x0,x1,y0,y1=xs[0],xs[-1]+1,ys[0],ys[-1]+1
            cells.append((k[y0:y1,x0:x1],(c+cfg['ax'][q*4+r*2+c])*W/2-x0,y+h-1-y0-cfg.get('foot',{}).get(q*4+r*2+c,0),(cfg['z'] if q else 1)*cfg.get('ps',{}).get(q*4+r*2+c,1)))
out=[];X=Y=M=0;meta=[]
for k,ax,ay,z in cells:
    h,w=k.shape[:2];im=C.out(k,round(w*z),round(h*z),45 if z>1 else 25)
    if X+im.width+4>2048:X=0;Y+=M+4;M=0
    out.append((im,X,Y));meta.append([X,Y,im.width,im.height,round(ax*z),round(ay*z)]);X+=im.width+4;M=max(M,im.height)
T=Image.new('RGBA',(2048,Y+M))
for im,x,y in out:T.paste(im,(x,y))
T.save(P+f'pose/{i}.webp',quality=92,method=6);out[0][0].save(P+f'pose/{i}-idle.webp',quality=92,method=6)
c=Image.open(card).convert('RGB');k=c.copy();k.thumbnail((800,1200),Image.LANCZOS);k.save(P+f'pose/{i}-card.webp',quality=88,method=6)
sh,rw=3+(i-41)//16,(i-41)%16;f=P+f'ch2/icons{sh}.webp';I=Image.open(f).convert('RGBA');cx,cy,u=cfg['icon'];u*=c.width;a=round(cx*c.width-u/2);b=max(0,round(cy*c.height-u/2))
I.paste(c.crop((a,b,round(a+u),round(b+u))).resize((256,256),Image.LANCZOS),(rw%5*256,rw//5*256));I.save(f,quality=92,method=5)
print(T.size,os.path.getsize(P+f'pose/{i}.webp')//1024,'KB idle h',meta[0][5],json.dumps(meta).replace(' ',''))
