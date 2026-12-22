# ภาพชั่วคราวบทที่ 3: ย้อมสี กลับด้าน และเติมตะเกียงจากฉากเดิม · เปลี่ยนเป็นภาพจริงได้โดยวางไฟล์ชื่อเดิมทับ
from PIL import Image,ImageFilter,ImageDraw,ImageEnhance
import numpy as np,random
P='/home/claude/hourfall/public/assets/'
def grade(im,lo,hi,sat=.45,gain=1.,gam=1.):
    a=np.asarray(im.convert('RGB')).astype(np.float32)/255;l=(a@np.array([.3,.59,.11],np.float32))[...,None]**gam
    g=np.array(lo,np.float32)/255*(1-l)+np.array(hi,np.float32)/255*l
    return Image.fromarray((np.clip((g*(1-sat)+(a*.9)*sat*(.45+l*.7))*gain,0,1)*255).astype(np.uint8))
def lamp(im,n,col,seed,y0=.04,y1=.55):
    R=random.Random(seed);W,H=im.size;g=Image.new('RGB',(W//2,H//2));d=ImageDraw.Draw(g);c=Image.new('RGBA',im.size);dc=ImageDraw.Draw(c)
    for _ in range(n):
        x=R.random()*W;y=(y0+(y1-y0)*R.random())*H;s=W*(.004+.011*R.random()**2);q=.4+.6*min(1,s/(W*.012));k=tuple(int(v*q) for v in col)
        r=s*3.4;d.ellipse([(x-r)/2,(y-r)/2,(x+r)/2,(y+r)/2],fill=tuple(int(v*.55) for v in k))
        dc.line([x,y-s*2.4,x,y-s*1.2],fill=(60,48,70,200),width=max(1,int(s/6)));dc.polygon([(x-s*.45,y-s*1.2),(x+s*.45,y-s*1.2),(x+s*.72,y-s*.9),(x-s*.72,y-s*.9)],fill=(70,52,60,255))
        dc.rounded_rectangle([x-s*.62,y-s*.9,x+s*.62,y+s*.95],s*.2,fill=k+(255,),outline=(70,52,60,255),width=max(1,int(s/8)));dc.ellipse([x-s*.28,y-s*.4,x+s*.28,y+s*.5],fill=(255,255,240,255));dc.rectangle([x-s*.7,y+s*.95,x+s*.7,y+s*1.2],fill=(70,52,60,255))
    g=g.filter(ImageFilter.GaussianBlur(W/110)).resize(im.size)
    o=Image.fromarray(np.clip(np.asarray(im).astype(int)+np.asarray(g),0,255).astype(np.uint8)).convert('RGBA');o.alpha_composite(c);return o.convert('RGB')
V=((18,8,44),(214,186,255));T=((4,22,38),(170,255,236));M=((30,6,40),(255,190,232));G=((6,24,22),(214,255,178));B=((10,16,46),(178,214,255));A=((26,14,34),(255,222,170))
gold=(255,196,96);cy=(120,240,255);pk=(255,140,220);gr=(170,255,150);vi=(190,140,255)
S={21:(19,1,V,.35,1.05,.8,16,gold),22:(9,0,V,.3,1.05,.9,26,cy),23:(6,1,G,.3,.8,1.25,20,gr),24:(13,1,T,.35,1.05,.85,14,cy),25:(4,0,M,.25,.85,1.1,10,vi),26:(7,1,M,.4,1.,.9,12,pk),27:(16,1,T,.3,1.05,.85,16,cy),28:(3,1,B,.25,.72,1.25,12,gold),29:(14,1,A,.35,.95,1.,6,gold),30:(20,1,V,.45,1.15,.8,18,gold)}
for k,(s,fl,(lo,hi),sat,gain,gam,n,c) in S.items():
    for src,dst,q in((f'vn/s{s:02d}.webp',f'vn/s{k}.webp',86),(f'story/arena/s{s:02d}.webp',f'story/arena/s{k}.webp',86)):
        im=Image.open(P+src).convert('RGB')
        if fl:im=im.transpose(Image.FLIP_LEFT_RIGHT)
        im=lamp(grade(im,lo,hi,sat,gain,gam),n,c,k*7,.05,.5 if 'vn' in dst else .36);im.save(P+dst,quality=q,method=5)
# แผนที่: ย้อมเฉพาะพื้นที่แผนที่ กรอบ แผงขวา และแถบล่างคงเดิม
m=Image.open(P+'story/map2.webp').convert('RGB');W,H=m.size;g=lamp(grade(m,V[0],V[1],.5,1.05,.85),0,gold,1)
a=np.asarray(m).astype(np.float32);b=np.asarray(g).astype(np.float32);yy,xx=np.mgrid[0:H,0:W];X=xx/W*1672;Y=yy/H*941
k=((X<1128)&(Y>78)&~((Y>858)&(X>18)&(X<945))&~((X>28)&(X<572)&(Y>98)&(Y<182))).astype(np.float32)
r,gg,bb=a[...,0],a[...,1],a[...,2];goldm=((r>150)&(gg>105)&(bb<150)&(r>bb+45)&(r-gg<95))  # เส้นจุดทอง วงด่าน ปีก
km=Image.fromarray((goldm*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.5));k*=1-np.asarray(km)/255
k=np.asarray(Image.fromarray((k*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)))[...,None]/255
Image.fromarray((a*(1-k)+b*k).astype(np.uint8)).save(P+'story/map3.webp',quality=90,method=5)
# Senna / Sile: ใช้ภาพเต็มตัวเดิมครึ่งบน เป็นแผ่น 2x2 สีหน้าเดียวกันหมด (รอภาพ 4 สีหน้า)
for f,o,w in(('art-14-senna','E',580),('art-10-sile','I',525)):
    im=Image.open(P+f'heroes/{f}.webp').convert('RGBA').crop((0,0,w,640));al=np.asarray(im)[...,3].copy();fade=np.clip((640-np.arange(640))/40,0,1);im.putalpha(Image.fromarray((al*fade[:,None]).astype(np.uint8)))
    c=Image.new('RGBA',(w*2,1280));[c.paste(im,(x*w,y*640)) for x in(0,1) for y in(0,1)];c.save(P+f'vn/{o}.webp',quality=92,method=5)
