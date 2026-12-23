# แพ็กเอฟเฟกต์จากผู้เล่น (Slash8/12/24, Orbit, Fan) เป็นแผ่นภาพของสวน · ภาพจริงทุกเฟรม ไม่ปรับสี
import glob,json,os,sys
import numpy as np
from PIL import Image
SRC=sys.argv[1];OUT='/home/claude/hourfall/public/garden/fx/';os.makedirs(OUT,exist_ok=True)
K=.6;WMAX=4096;meta={}
def crop(im,th=10):
    a=np.asarray(im.getchannel('A'))>th
    if not a.any():return None
    y=np.where(a.any(1))[0];x=np.where(a.any(0))[0];return(int(x[0]),int(y[0]),int(x[-1])+1,int(y[-1])+1)
def pack(name,items):  # items: [(ภาพ, dx, dy)]
    order=sorted((i for i,v in enumerate(items) if v),key=lambda i:-items[i][0].height)
    x=y=h=0;pos={}
    for i in order:
        w,H=items[i][0].size
        if x+w+2>WMAX:x=0;y+=h+2;h=0
        pos[i]=(x,y);x+=w+2;h=max(h,H)
    sh=Image.new('RGBA',(WMAX,y+h));fr=[]
    for i,v in enumerate(items):
        if not v:fr.append(0);continue
        sh.paste(v[0],pos[i]);fr.append([*pos[i],*v[0].size,v[1],v[2]])
    sh=sh.crop((0,0,sh.getbbox()[2],y+h));sh.save(OUT+name+'.webp',quality=86,alpha_quality=88,method=5);print(name,sh.size,os.path.getsize(OUT+name+'.webp')//1024,'KB',round(sh.width*sh.height*4/1e6),'MB');return fr
def frames(n):return sorted(glob.glob(f'{SRC}/{n}/{n}/[0-9]*.png'))
for n,(ax,ay),s0 in(('Slash8',(640,360),20),('Slash12',(640,360),16),('Slash24',(640,360),0),('Orbit',(640,503),0)):
    it=[]
    for p in frames(n)[s0::2]:
        im=Image.open(p).convert('RGBA');im=im.convert('RGBa').resize((int(1280*K),int(720*K)),Image.LANCZOS).convert('RGBA');b=crop(im)
        it.append((im.crop(b),round(b[0]/K-ax,1),round(b[1]/K-ay,1)) if b else None)
    while it and not it[-1]:it.pop()
    meta[n]={'k':K,'s0':s0,'step':2,'f':pack(n.lower(),it)}
# Fan: แยกเป็นดาว 1 ดวงพร้อมหาง ประกายตอนโดน และวงเวทตอนปล่อย เพื่อให้ตรงกับกระสุนจริง 5 นัด
C=json.load(open(f'{SRC}/Fan/Fan/motion.json'))['centersXY'];F=frames('Fan');it=[]
def soft(im,l,t,r,b):
    a=np.asarray(im).astype(np.float32).copy();H,W=a.shape[:2];x=np.arange(W);y=np.arange(H)[:,None]
    m=np.clip(x/l,0,1)*np.clip((W-1-x)/r,0,1)*np.clip(y/t,0,1)*np.clip((H-1-y)/b,0,1);a[...,3]*=m;return Image.fromarray(a.astype(np.uint8))
def cut(i,cx,cy,l,t,r,b,f):return(soft(Image.open(F[i]).convert('RGBA').crop((int(cx-l),int(cy-t),int(cx+r),int(cy+b))),*f),-l,-t)
for i in range(38,50,2):cx,cy=C[i][2];it.append(cut(i,cx,cy,250,56,62,56,(1,9,9,9)))
for i in range(56,76,2):it.append(cut(i,1094,393,170,62,170,62,(70,14,70,14)))
it.append(cut(15,207,503,175,48,190,48,(30,10,30,10)))
for i in range(6,18,2):it.append(cut(i,314,393,70,115,120,82,(16,16,20,30)))
meta['Fan']={'k':1,'f':pack('fan',it)}
json.dump(meta,open(OUT+'fx.json','w'),separators=(',',':'));print(os.path.getsize(OUT+'fx.json'))
