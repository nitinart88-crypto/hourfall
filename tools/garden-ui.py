# ตัดภาพเมนูสวน (1672x941) เป็นชิ้น: python3 tools/garden-ui.py menu.png
import sys,os
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
a=Image.open(sys.argv[1]).convert('RGB');O='public/garden/ui/';os.makedirs(O,exist_ok=True)
S=lambda im,n:im.save(O+n+'.webp',quality=94,method=6)
N=np.asarray(a).astype(float)
def poly(p,w,h):
    m=Image.new('L',(w*4,h*4));ImageDraw.Draw(m).polygon([(x*4,y*4) for x,y in p],fill=255);return m.resize((w,h),3)
for k,(l,r) in {'coop':(99,583),'pvp':(595,1079),'adventure':(1091,1576)}.items():
    x0,y0,x1,y1=l-2,108,r+2,930;c=a.crop((x0,y0,x1,y1)).convert('RGBA');w,h=c.size;L,R=2.5,w-2.5;T,B=7.5,h-10;q=24;m=w/2
    c.putalpha(poly([(L,T+q),(L+q,T),(m-14,T),(m,T-6),(m+14,T),(R-q,T),(R,T+q),(R,B-q),(R-q,B),(m+20,B),(m,B+7),(m-20,B),(L+q,B),(L,B-q)],w,h));S(c,'card-'+k)
# แถบบน 3 ชิ้น + แถวสีสำหรับยืด
# ขอบล่างจางเข้าหาฟ้า · ชิ้นกลางจางซ้ายขวาเฉพาะส่วนฟ้า
def bar(x0,x1,n,mid=0):
    c=a.crop((x0,0,x1,108)).convert('RGBA');w=x1-x0;al=np.repeat(np.clip((107-np.arange(108))/15,0,1)[:,None],w,1)
    if mid:
        e=np.clip(np.minimum(np.arange(w),w-1-np.arange(w))/50,0,1);al[:39]*=e;al[88:]*=e
    c.putalpha(Image.fromarray((al*255).astype('uint8')));S(c,n)
bar(0,425,'bar-l');bar(425,1245,'bar-c',1);bar(1245,1672,'bar-r')
col=np.concatenate([N[:108,424:428].mean(1),N[108:,586:591].mean(1)]);sm=col.copy()
for y in range(108,941):sm[y]=col[max(108,y-14):y+15].mean(0)
Image.fromarray(sm.clip(0,255).astype('uint8')[:,None]).resize((4,941),0).save(O+'sky.png')
# ขอบซ้ายขวา จางเข้าหาฟ้า
for n,b in(('side-l',(0,100,98,941)),('side-r',(1578,100,1672,941))):
    c=a.crop(b).convert('RGBA');w,h=c.size;x=np.linspace(0,1,w);al=np.clip((1-x)/.3,0,1) if n=='side-l' else np.clip(x/.3,0,1);yy=np.clip(np.arange(h)/26,0,1)
    c.putalpha(Image.fromarray((255*al[None]*yy[:,None]).astype('uint8')));S(c,n)
print({f:os.path.getsize(O+f)//1024 for f in os.listdir(O)})
