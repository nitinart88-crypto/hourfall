# ภาพชั่วคราวบทที่ 6: ย้อมฉาก s51-s60 แผนที่ map6 แผ่นมอนสเตอร์ mob6/icons6 และตัวละคร X (Roux) F (เงาปลอม) · วางภาพจริงชื่อเดิมทับได้
import sys,re,numpy as np,cv2
from PIL import Image,ImageFilter
sys.path.insert(0,'/home/claude/hourfall/tools');T=__import__('ch45-art');P,grade,dust,stars=T.P,T.grade,T.dust,T.stars
GA=((46,24,66),(212,128,86),(255,242,206));DU=((30,16,54),(168,84,104),(255,214,160));VI=((14,8,34),(86,56,140),(226,206,255));RE=((36,8,24),(158,46,70),(255,206,170));IN=((10,10,30),(66,60,120),(255,208,150))
S={51:(1,1,GA,.62,1.03,.92),52:(2,0,GA,.55,1.,1.),53:(8,1,DU,.5,1.08,.85),54:(12,1,RE,.35,1.08,.85),55:(13,1,IN,.45,.95,1.05),56:(4,0,VI,.35,.9,1.15),57:(6,1,DU,.55,1.,1.),58:(11,1,IN,.4,.95,1.),59:(9,0,VI,.35,.95,1.05),60:(15,1,VI,.6,1.,1.)}
for k,(s,fl,(lo,mi,hi),sat,ga,gm) in S.items():
    if __import__('os').path.exists(f'/home/claude/hourfall/tools/src/ch6/s{k}.webp'):continue # มีภาพจริงแล้ว
    for d in('vn/','story/arena/'):
        im=Image.open(P+d+f's{s:02d}.webp').convert('RGB')
        if fl:im=im.transpose(Image.FLIP_LEFT_RIGHT)
        dust(grade(im,lo,mi,hi,sat,ga,gm),200,(255,196,120) if k<56 else (190,150,255),k).save(P+d+f's{k}.webp',quality=86,method=4)
# แผนที่: เมืองลอยฟ้า (map.webp) ในแสงเย็น คงวงด่านและแผงเดิม
m=Image.open(P+'story/map.webp').convert('RGB');W,H=m.size;g=dust(grade(m,*DU,.5,1.02,1.05),260,(255,196,120),6)
a=np.asarray(m).astype(np.float32);b=np.asarray(g).astype(np.float32);yy,xx=np.mgrid[0:H,0:W];X=xx/W*1672;Y=yy/H*941
k=((X<1128)&(Y>78)&~((Y>858)&(X>18)&(X<945))&~((X>28)&(X<572)&(Y>98)&(Y<182))).astype(np.float32)
for i,(x,y) in enumerate([[238,723],[444,723],[667,721],[905,713],[942,516],[736,507],[528,503],[321,490],[687,326],[971,320]]):
    e=((X-x)/(56 if i<9 else 62))**2+((Y-y)/(44 if i<9 else 50))**2;k*=np.clip((e-.9)*4,0,1)
k=cv2.GaussianBlur(k,(0,0),1.2)[...,None];Image.fromarray((a*(1-k)+b*k).astype(np.uint8)).save(P+'story/map6.webp',quality=90,method=4) if not __import__('os').path.exists('/home/claude/hourfall/tools/src/ch6/map6.webp') else 0
# Roux: ภาพเดียว 4 สีหน้า
im=Image.open(P+'heroes/art-09-roux.webp').convert('RGBA').crop((0,0,581,640));al=np.asarray(im)[...,3].copy();im.putalpha(Image.fromarray((al*np.clip((640-np.arange(640))/40,0,1)[:,None]).astype(np.uint8)))
c=Image.new('RGBA',(1162,1280));[c.paste(im,(x*581,y*640)) for x in(0,1) for y in(0,1)];c.save(P+'vn/X.webp',quality=92,method=4)
# เงาของ Nima: สีหม่นม่วงดำ ตะเกียงดับ
n=np.asarray(Image.open(P+'vn/N.webp').convert('RGBA')).astype(np.float32);rgb=n[...,:3]/255;l=(rgb@np.array([.3,.59,.11],np.float32))[...,None]
lo,mi,hi=[np.array(v,np.float32)/255 for v in((12,8,26),(62,50,108),(186,172,226))];s=np.where(l<.5,lo+(mi-lo)*l*2,mi+(hi-mi)*(l*2-1));o=s*.86+rgb*.14*.7
hs=cv2.cvtColor((rgb*255).astype(np.uint8),cv2.COLOR_RGB2HSV);h,w=l.shape[:2];cy,cx=np.mgrid[0:h,0:w];cx=cx%(w//2)/(w//2);cy=cy%(h//2)/(h//2);lamp=((np.abs(cx-.795)<.085)&(cy>.50)&(cy<.75)&(hs[...,0]>85)&(hs[...,0]<125)).astype(np.float32);lamp=cv2.GaussianBlur(lamp,(0,0),3)[...,None];o=o*(1-lamp)+(np.array([.05,.03,.09])+l*.12)*lamp
Image.fromarray((np.dstack([o.clip(0,1)*255,n[...,3]])).astype(np.uint8),'RGBA').save(P+'vn/F.webp',quality=90,method=4)
# มอนสเตอร์
def tint(im,col,k):
    a=np.asarray(im.convert('RGBA')).astype(np.float32)/255;b=a[...,:3];s=np.array([int(col[i:i+2],16) for i in(1,3,5)],np.float32)/255;W_=np.array([.3,.59,.11],np.float32);lum=lambda c:(c@W_)[...,None]
    c=s+(lum(b)-float(s@W_));l=lum(c);n=c.min(-1,keepdims=True);x=c.max(-1,keepdims=True);c=np.where(n<0,l+(c-l)*l/np.maximum(l-n,1e-6),c);c=np.where(x>1,l+(c-l)*(1-l)/np.maximum(x-l,1e-6),c)
    return Image.fromarray((np.dstack([b*(1-k)+c*k,a[...,3:]]).clip(0,1)*255).round().astype('uint8'),'RGBA')
M=re.findall(r"\['[^']+', '[^']+', (\d+), \d, '(#\w+)', ([.\d]+), 0,",open('/home/claude/hourfall/public/js/ch6.js').read());assert len(M)==16,len(M)
O=lambda f:Image.open(P+'monsters/'+f+'.webp').convert('RGBA');I1,IB,I2,B1,BB,B2=O('icons'),O('boss1/icons'),O('ch2/icons2'),O('hd/mob'),O('boss1/mob'),O('ch2/mob2');cb=BB.width//8;rb=BB.height//5
I=Image.new('RGBA',(1280,1024));B=Image.new('RGBA',(1600,3200))
for j,(f,c,k) in enumerate(M):
    f=int(f);k=float(k);ic=I1.crop((f%5*256,f//5*256,f%5*256+256,f//5*256+256)) if f<20 else IB.crop(((f-20)*256,0,(f-20)*256+256,256)) if f<25 else I2.crop(((f-25)%5*256,(f-25)//5*256,(f-25)%5*256+256,(f-25)//5*256+256))
    I.paste(tint(ic,c,k),(j%5*256,j//5*256))
    for q in range(8):
        fr=B1.crop((q*256,f*256,q*256+256,f*256+256)) if f<20 else BB.crop((q*cb,(f-20)*rb,q*cb+cb,(f-20)*rb+rb)) if f<25 else B2.crop((q*200,(f-25)*200,q*200+200,(f-25)*200+200))
        B.paste(tint(fr.resize((200,200),Image.LANCZOS),c,k),(q*200,j*200))
I.save(P+'monsters/ch2/icons6.webp',quality=90);B.save(P+'monsters/ch2/mob6.webp',quality=88)
s=Image.new('RGB',(1640,1330),'#33406a')
for i,k in enumerate(S):s.paste(Image.open(P+f'vn/s{k}.webp').convert('RGB').resize((325,183)),(i%5*328,i//5*186))
s.paste(Image.open(P+'story/map6.webp').convert('RGB').resize((640,360)),(0,380))
for i,v in enumerate('XF'):
    c=Image.open(P+f'vn/{v}.webp').convert('RGBA');c=c.crop((0,0,c.width//2,c.height//2));c=c.resize((int(c.width*360/c.height),360));s.paste(c,(700+i*340,380),c)
for j in range(16):
    c=B.crop((0,j*200,200,j*200+200));s.paste(c,(j%8*204,750+j//8*200),c)
c=I.resize((480,384)).crop((0,0,480,180));s.save('/tmp/mm/z.png')
