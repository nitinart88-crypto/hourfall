import sys,json,math,glob
sys.path.insert(0,'/home/claude/glass');sys.argv=['x','/home/claude/glass/trk.json']
import numpy as np,cv2
from PIL import Image,ImageDraw
import importlib.util
sp=importlib.util.spec_from_file_location('hcut','/home/claude/hats/cut.py');hc=importlib.util.module_from_spec(sp);sp.loader.exec_module(hc)
T=json.load(open('/home/claude/glass/trk.json'));P='/home/claude/hourfall/public/assets/heroes/'
SH=[Image.open(glob.glob(P+f'body-{h+1:02d}-*-hd.webp')[0]).convert('RGBA') for h in range(15)]
Y0=[41,41,42,42,42,42,42,42,42,42,41,41,41,41,41]
# จุดยอดศีรษะ (ช่องภาพหัวขยาย 3 เท่า) x, y, ความกว้างหัวตรงที่สวม, มุมเอียง
HD=[(222,62,205,-3),(195,62,235,-4),(222,75,215,-3),(188,78,205,-3),(222,72,205,-3),(200,58,225,-3),(212,74,178,-2),(228,72,215,-3),(212,62,212,-3),(237,76,225,-3),(218,76,215,-3),(172,68,230,-3),(240,62,200,-3),(222,58,225,-3),(243,64,212,-3)]
HD=[(60+x/3,Y0[i]+y/3,w/3,r) for i,(x,y,w,r) in enumerate(HD)]
# หมวก: จุดยึดในภาพ (x,y) · กว้างเท่าไรของหัว · เลื่อนจากยอดศีรษะ (หน่วยความกว้างหัว)
C=[dict(a=(232,209),k=1.0,o=(.02,-.05)),dict(a=(213,232),k=1.04,o=(.02,.18)),dict(a=(225,262),k=.96,o=(.02,.13)),dict(a=(225,100),k=1.06,o=(.02,.02)),dict(a=(222,258),k=1.2,o=(.02,.15)),dict(a=(165,200),k=.62,o=(-.2,-.02))]
S=250 # ความกว้างภาพหมวกต่อความกว้างหัว ในแผ่น
def hats():
    R=[]
    for i,im in enumerate(hc.cut()):
        p=np.asarray(im).copy()
        if i==2: # มงกุฎ: ขอบล่างโค้งตามหัว
            h,w=p.shape[:2];q=np.zeros((h+26,w,4),np.uint8)
            for x in range(w):
                d=round(26*(1-((x-w/2)/(w/2))**2)/4)*4;q[d:d+h,x]=p[:,x]
            p=q
        f=S*C[i]['k']/im.width;W,H=round(p.shape[1]*f),round(p.shape[0]*f);z=p.astype(np.float32);al=z[...,3:]/255;z=np.dstack([z[...,:3]*al,z[...,3]]);z=cv2.resize(z,(W,H),interpolation=cv2.INTER_AREA);z=np.dstack([(z[...,:3]/np.maximum(z[...,3:]/255,1/255)).clip(0,255),z[...,3]]).astype(np.uint8)
        R.append((Image.fromarray(z),W,H,round(C[i]['a'][0]*f-C[i]['o'][0]*S),round(C[i]['a'][1]*f-C[i]['o'][1]*S)))
    return R
def anchor(h,i):
    r0,r=T['R'][h][0],T['R'][h][i];x,y,w,a=HD[h];dx,dy=x-r0[0],y-r0[1];t=math.radians(r[2]);return r[0]+dx*math.cos(t)-dy*math.sin(t),r[1]+dx*math.sin(t)+dy*math.cos(t),r[2]+a,w/S
def put(cv,G,x,y,ang,s,ox,oy):
    g,W,H,ax,ay=G;k=3;b=Image.new('RGBA',(300*k,300*k));b.paste(g.resize((max(1,round(W*s*k)),max(1,round(H*s*k))),Image.LANCZOS),(round(150*k-ax*s*k),round(150*k-ay*s*k)));b=b.rotate(-ang,Image.BICUBIC).resize((300,300),Image.LANCZOS);t=Image.new('RGBA',cv.size);t.paste(b,(round(x+ox-150),round(y+oy-150)));cv.alpha_composite(t)
def frame(h,i,j,G):
    F=Image.new('RGBA',(336,316));F.paste(SH[h].crop((i%10*256,i//10*256,i%10*256+256,i//10*256+256)),(40,60));x,y,a,s=anchor(h,i);put(F,G[j],x,y,a,s,40,60);return F,(x+40,y+60)
if __name__=='__main__':
    G=hats();Z=Image.new('RGB',(15*130,6*130),(120,130,150))
    for h in range(15):
        for j in range(6):
            F,(x,y)=frame(h,0,j,G);x0,y0=round(x-68),round(y-55);q=F.crop((x0,y0,x0+130,y0+130));Z.paste(q,(h*130,j*130),q)
    Z.save('idle.png')
    L=[14,17,20,23,25,26,28,31,36,38,40,43,45,47,53,55,57,59,62,63,66,70,74,76]
    for p in range(2):
        hs=range(8) if p==0 else range(8,15);Z=Image.new('RGB',(24*82,len(hs)*82),(120,130,150))
        for b,h in enumerate(hs):
            for n,i in enumerate(L):
                if not T['R'][h][i]:continue
                F,(x,y)=frame(h,i,n%6,G);x0,y0=round(x-58),round(y-50);q=F.crop((x0,y0,x0+112,y0+112)).resize((82,82));Z.paste(q,(n*82,b*82),q);ImageDraw.Draw(Z).text((n*82+2,b*82+70),str(i),fill=(255,255,0))
        Z.save(f'f{p}.png')
