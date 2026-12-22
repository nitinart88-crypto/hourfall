# แผนที่บทที่ 3-5 จากภาพของผู้เล่น: ภาพ + แถบ/แผงเดิม + วงด่านและเส้นจุดทองที่วางตามสถานที่ในภาพ · พิกัดเป็นพิกเซลของภาพ 1672x941
import numpy as np,cv2,json
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import binary_fill_holes
P='/home/claude/hourfall/public/assets/story/';U='/home/claude/ch45/'
M={3:('74a71f2f',150,[[150,695],[312,722],[482,702],[655,722],[828,690],[962,590],[745,515],[470,535],[715,345],[962,318]]),
   4:('f37ebf85',170,[[112,735],[285,722],[392,602],[560,628],[735,594],[900,655],[992,505],[800,470],[690,345],[962,292]]),
   5:('e40067b8',120,[[130,728],[300,712],[470,732],[645,700],[828,690],[968,575],[775,525],[548,548],[700,372],[965,325]])}
A=Image.open(P+'map2.webp').convert('RGB');a=np.asarray(A).astype(int);o=np.asarray(Image.open(P+'map.webp').convert('RGB')).astype(int);H,W=a.shape[:2]
same=(np.abs(a-o).max(2)<16).astype(np.uint8);same=cv2.morphologyEx(same,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8));ui=np.zeros((H,W),bool)
for x0,y0,x1,y1 in((30,140,870,275),(20,1210,1425,1395)):ui[y0:y1,x0:x1]=binary_fill_holes(cv2.morphologyEx(same[y0:y1,x0:x1],cv2.MORPH_OPEN,np.ones((9,9),np.uint8)))
ui[:112]=1;ui[:,1696:]=1;ui=cv2.GaussianBlur(ui.astype(np.float32),(3,3),0)[...,None]
def cut(x,y,rx,ry,ex,ey): # วงด่านจาก map2: เนื้อในเป็นวงรี ขอบทองเลือกจากสี
    X,Y=int(x*1.5),int(y*1.5);c=np.asarray(A)[Y-ry:Y+ry,X-rx:X+rx];h=cv2.cvtColor(c,cv2.COLOR_RGB2HSV);g=(h[...,0]>8)&(h[...,0]<34)&(h[...,1]>70)&(h[...,2]>90)
    e=np.zeros(g.shape,np.uint8);cv2.ellipse(e,(rx,ry),(ex,ey),0,0,360,1,-1);m=binary_fill_holes(cv2.morphologyEx((g|(e>0)).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))).astype(np.uint8)
    yy,xx=np.mgrid[-ry:ry,-rx:rx]
    if rx<100:m&=(((xx/76)**2+(yy/60)**2<1)|((abs(xx)<16)&(abs(yy)<76))).astype(np.uint8) # ตัดจุดเส้นทางเดิมที่ติดมาข้างวง
    n,l,s,_=cv2.connectedComponentsWithStats(m);m=(l==l[ry,rx]).astype(np.float32);return Image.fromarray(np.dstack([c,(cv2.GaussianBlur(m,(3,3),0)*255).astype(np.uint8)]))
N=cut(533,494,84,78,70,54);B=cut(975,317,160,110,86,64)
def spline(p,k):
    n=len(p);q=[p[max(0,min(n-1,i))] for i in(k-1,k,k+1,k+2)];t=np.linspace(0,1,200)[:,None];q=[np.array(v,float) for v in q]
    return .5*(2*q[1]+(q[2]-q[0])*t+(2*q[0]-5*q[1]+4*q[2]-q[3])*t*t+(3*q[1]-q[0]-3*q[2]+q[3])*t**3)
def bead():
    r=60;y,x=np.mgrid[-r:r,-r:r]/r;d=np.hypot(x,y);l=np.clip(1-np.hypot(x+.3,y+.35)/1.3,0,1)[...,None];c=np.array([214,138,30])*(1-l)+np.array([255,244,176])*l;c=np.where(d[...,None]<.72,c,[58,28,10]);c=np.where((np.hypot(x+.24,y+.26)<.15)[...,None],[255,255,240],c)
    return Image.fromarray(np.dstack([c,(d<.86)*255]).astype(np.uint8)).resize((22,22),Image.LANCZOS)
BD=bead();out={}
for ch,(f,x0,S) in M.items():
    k=1300/1024;src=Image.open(U+f+'-image.png').convert('RGB');art=src.crop((x0,0,x0+round(1696/k),1024)).resize((1696,1300),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.4,55,2))
    L=Image.new('RGB',(W,H));L.paste(art,(0,112));T={};pts=[]
    for q in range(9):
        c=spline(S,q);R=lambda z:(75,58) if z==9 else (56,48);ok=(((c-S[q])/R(q))**2).sum(1)>1;ok&=(((c-S[q+1])/((112,50) if q==8 else R(q+1)))**2).sum(1)>1;c=c[ok]
        d=np.r_[0,np.cumsum(np.hypot(*np.diff(c,axis=0).T))];n=max(3,round(d[-1]/14.5));u=np.linspace(0,d[-1],n);c=np.c_[np.interp(u,d,c[:,0]),np.interp(u,d,c[:,1])];pts+=list(c);T[q]=[[round(x),round(y)] for x,y in c[::3]]
    sh=Image.new('L',(W,H));d=ImageDraw.Draw(sh)
    for x,y in pts:d.ellipse((x*1.5-11,y*1.5-7,x*1.5+11,y*1.5+15),fill=170)
    for i,(x,y) in enumerate(S):
        g=(B if i==9 else N).getchannel('A');sh.paste(210,(int(x*1.5)-g.width//2,int(y*1.5)-g.height//2+7),g)
    L=Image.composite(Image.new('RGB',(W,H),'#120a26'),L,sh.filter(ImageFilter.GaussianBlur(7)))
    for x,y in pts:L.paste(BD,(round(x*1.5-11),round(y*1.5-11)),BD)
    for i,(x,y) in enumerate(S):
        g=B if i==9 else N;L.paste(g,(int(x*1.5)-g.width//2,int(y*1.5)-g.height//2),g)
    R=Image.fromarray((np.asarray(A)*ui+np.asarray(L)*(1-ui)).astype(np.uint8));x,y,w,h=1724,156,740,308;t=src.crop((0,200,1536,200+round(1536*h/w))).resize((w,h),Image.LANCZOS);m=Image.new('L',(w,h));c=20;ImageDraw.Draw(m).polygon([(c,0),(w-c,0),(w,c),(w,h-c),(w-c,h),(c,h),(0,h-c),(0,c)],fill=255);R.paste(t,(x,y),m)
    R.save(P+f'map{ch}.webp',quality=92,method=6);out[ch]=[S,T];R.resize((1254,706),1).save(f'/tmp/c3/nm{ch}.png')
json.dump(out,open('/tmp/maps.json','w'),separators=(',',':'))
