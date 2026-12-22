# ภาพชั่วคราวบทที่ 4-5: ย้อมฉาก แผนที่ ตัวละคร และแผ่นมอนสเตอร์จากของเดิม · วางภาพจริงชื่อเดิมทับได้
import re,random,math,numpy as np,cv2
from PIL import Image,ImageFilter,ImageDraw
P='/home/claude/hourfall/public/assets/'
def grade(im,lo,mid,hi,sat,gain=1.,gam=1.):
    a=np.asarray(im.convert('RGB')).astype(np.float32)/255;l=(a@np.array([.3,.59,.11],np.float32))[...,None]**gam
    lo,mid,hi=[np.array(c,np.float32)/255 for c in(lo,mid,hi)]
    g=np.where(l<.5,lo+(mid-lo)*l*2,mid+(hi-mid)*(l*2-1))
    return Image.fromarray((np.clip((g*(1-sat)+a*sat*(.35+l*.75))*gain,0,1)*255).astype(np.uint8))
def add(im,g):return Image.fromarray(cv2.add(np.asarray(im),np.asarray(g)))
def stars(im,n,col,seed,y1=.62):
    R=random.Random(seed);W,H=im.size;g=Image.new('RGB',(W,H));d=ImageDraw.Draw(g)
    for _ in range(n):
        x,y=R.random()*W,R.random()**1.3*H*y1;s=W*(.0006+.0016*R.random()**4);q=.35+.65*R.random();c=tuple(int(v*q) for v in col);d.ellipse([x-s,y-s,x+s,y+s],fill=c)
        if s>W*.0013:
            for L,w in((s*7,1),):d.line([x-L,y,x+L,y],fill=c,width=max(1,int(s*.5)));d.line([x,y-L,x,y+L],fill=c,width=max(1,int(s*.5)))
    return add(add(im,g),g.filter(ImageFilter.GaussianBlur(W/260)))
def snow(im,n,seed):
    R=random.Random(seed);W,H=im.size;g=Image.new('RGB',(W,H));d=ImageDraw.Draw(g)
    for _ in range(n):
        x,y=R.random()*W,R.random()*H;s=W*(.0008+.0024*R.random()**3);q=int(90+140*R.random());d.ellipse([x-s,y-s,x+s,y+s],fill=(q,q,min(255,q+20)))
    return add(im,g.filter(ImageFilter.GaussianBlur(W/1500)))
def dust(im,n,col,seed):
    R=random.Random(seed);W,H=im.size;g=Image.new('RGB',(W,H));d=ImageDraw.Draw(g)
    for _ in range(n):
        x,y=R.random()*W,R.random()*H*.85;s=W*(.0006+.0016*R.random()**2);L=s*(3+7*R.random());q=.35+.6*R.random();c=tuple(int(v*q) for v in col);d.line([x,y,x+s*.8,y-L],fill=c,width=max(1,int(s*1.4)))
    return add(add(im,g),g.filter(ImageFilter.GaussianBlur(W/220)))
def dial(im,col,cx,cy,r,rot,seed):  # หน้าปัดเรืองแสงจางๆ ลอยอยู่บนฟ้า
    W,H=im.size;g=Image.new('RGB',(W,H));d=ImageDraw.Draw(g);cx*=W;cy*=H;r*=W;w=max(2,int(W/900))
    for k in(1,.93,.62):d.ellipse([cx-r*k,cy-r*k,cx+r*k,cy+r*k],outline=col,width=w)
    for i in range(60):
        a=rot+i*math.pi/30;b=.84 if i%5==0 else .89;d.line([cx+math.cos(a)*r*b,cy+math.sin(a)*r*b,cx+math.cos(a)*r*.93,cy+math.sin(a)*r*.93],fill=col,width=w*(2 if i%5==0 else 1))
    for a,L in((rot+1.1,.55),(rot+3.9,.78)):d.line([cx,cy,cx+math.cos(a)*r*L,cy+math.sin(a)*r*L],fill=col,width=w*3)
    m=np.linspace(1,0,H)[:,None,None]**.7;g=Image.fromarray((np.asarray(g)*m*.55).astype(np.uint8));return add(add(im,g),g.filter(ImageFilter.GaussianBlur(W/160)))
NI=((6,10,38),(58,92,190),(226,240,255));AU=((4,20,40),(30,130,150),(200,255,226));GO=((16,12,44),(120,96,190),(255,232,176));EC=((22,6,26),(150,52,60),(255,214,150));FR=((14,26,60),(110,160,220),(248,252,255))
GL=((20,16,46),(136,120,200),(255,244,255));SA=((44,20,14),(196,128,62),(255,238,190));RO=((36,8,34),(176,68,120),(255,218,214));RU=((26,18,14),(128,92,62),(236,214,170));IK=((8,14,20),(52,96,98),(214,240,220));RD=((38,6,12),(182,48,44),(255,222,160))
w=(235,242,255);g_=(255,214,130);p_=(255,170,220);t_=(190,255,235)
S={31:(2,0,NI,.28,.95,1.25,'s',w),32:(8,1,GO,.35,1.,.95,'s',w),33:(6,0,FR,.2,.95,1.1,'n',w),34:(5,0,GO,.22,.95,1.2,'s',g_),35:(7,1,NI,.3,1.1,.9,'s',w),36:(16,1,FR,.25,1.,.85,'n',w),37:(18,0,NI,.38,1.1,.85,'s',g_),38:(17,1,AU,.25,1.05,.9,'s',t_),39:(10,0,EC,.25,.85,1.35,'s',g_),40:(4,1,GO,.35,1.12,.9,'s',g_),
41:(4,0,GL,.25,.95,1.05,'d',w),42:(15,1,SA,.35,1.05,.85,'d',g_),43:(13,0,RO,.35,1.05,.85,'d',p_),44:(12,0,RU,.3,1.,.95,'d',g_),45:(7,0,RO,.3,1.,.9,'d',p_),46:(11,1,RU,.28,.95,1.05,'d',g_),47:(14,0,SA,.4,1.,.95,'d',g_),48:(1,1,IK,.25,.85,1.3,'d',t_),49:(10,1,RD,.3,.9,1.25,'d',g_),50:(9,1,SA,.3,1.1,.85,'d',g_)}
if __name__=='__main__':
    for k,(s,fl,(lo,mi,hi),sat,ga,gm,ef,c) in S.items():
        for a,b in((f'vn/s{s:02d}.webp',f'vn/s{k}.webp'),(f'story/arena/s{s:02d}.webp',f'story/arena/s{k}.webp')):
            im=Image.open(P+a).convert('RGB')
            if k==41:
                h=im.crop((0,0,int(im.width*.36),im.height));q=im.width/2/h.width;h=h.resize((im.width//2,im.height),Image.LANCZOS) if q<1.6 else h;z=Image.new('RGB',im.size);z.paste(h,(0,0));z.paste(h.transpose(Image.FLIP_LEFT_RIGHT),(im.width-im.width//2,0));im=z # โถงกระจก: ซ้ายขวาสะท้อนกัน
            if fl:im=im.transpose(Image.FLIP_LEFT_RIGHT)
            im=grade(im,lo,mi,hi,sat,ga,gm);top=.6 if b[0]=='v' else .4
            if ef=='s':im=stars(im,260,c,k,top)
            elif ef=='n':im=snow(stars(im,120,w,k,top),420,k)
            else:im=dial(dust(im,240,c,k),c,.3+.4*(k*37%10)/10,.24,.17,k,k)
            im.save(P+b,quality=86,method=4)
    # แผนที่
    for src,dst,(lo,mi,hi),sat,ga,gm,box in(('map','map4',NI,.42,.95,1.25,1),('map2','map5',SA,.38,1.05,.8,1)):
        m=Image.open(P+f'story/{src}.webp').convert('RGB');W,H=m.size;g=grade(m,lo,mi,hi,sat,ga,gm);g=stars(g,300,w,4,.5) if dst=='map4' else dust(g,260,g_,5)
        a=np.asarray(m).astype(np.float32);b=np.asarray(g).astype(np.float32);yy,xx=np.mgrid[0:H,0:W];X=xx/W*1672;Y=yy/H*941
        k=((X<1128)&(Y>78)&~((Y>858)&(X>18)&(X<945))&~((X>28)&(X<572)&(Y>98)&(Y<182))).astype(np.float32)
        # วงด่านและปีก: คงสีเดิม
        sp=[[238,723],[444,723],[667,721],[905,713],[942,516],[736,507],[528,503],[321,490],[687,326],[971,320]] if src=='map' else [[237,716],[441,714],[661,720],[897,705],[947,511],[741,500],[533,494],[323,491],[689,322],[975,317]]
        rr,gg,bb=a[...,0],a[...,1],a[...,2]
        if src=='map2':
            gm_=((rr>150)&(gg>105)&(bb<150)&(rr>bb+45)&(rr-gg<95));q=np.asarray(Image.fromarray((gm_*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.5)))/255;k*=1-q
        for i,(x,y) in enumerate(sp):
            e=((X-x)/(56 if i<9 else 62))**2+((Y-y)/(44 if i<9 else 50))**2;k*=np.clip((e-.9)*4,0,1)
        k=cv2.GaussianBlur(k,(0,0),1.2)[...,None];Image.fromarray((a*(1-k)+b*k).astype(np.uint8)).save(P+f'story/{dst}.webp',quality=90,method=4)
    # ตัวละครเข้าร่วมใหม่ 4 คน (สีหน้าเดียว รอภาพจริง)
    for f,o,cw in(('art-15-voss','V',560),('art-11-ashen','H',508),('art-06-veyra','Y',591),('art-07-bron','B',637)):
        im=Image.open(P+f'heroes/{f}.webp').convert('RGBA').crop((0,0,cw,640));al=np.asarray(im)[...,3].copy();fade=np.clip((640-np.arange(640))/40,0,1);im.putalpha(Image.fromarray((al*fade[:,None]).astype(np.uint8)))
        c=Image.new('RGBA',(cw*2,1280));[c.paste(im,(x*cw,y*640)) for x in(0,1) for y in(0,1)];c.save(P+f'vn/{o}.webp',quality=92,method=4)
    # แผ่นมอนสเตอร์ย้อมสี
    def tint(im,col,k):
        a=np.asarray(im.convert('RGBA')).astype(np.float32)/255;b=a[...,:3];s=np.array([int(col[i:i+2],16) for i in(1,3,5)],np.float32)/255;W_=np.array([.3,.59,.11],np.float32)
        lum=lambda c:(c@W_)[...,None]
        c=s+(lum(b)-float(s@W_));l=lum(c);n=c.min(-1,keepdims=True);x=c.max(-1,keepdims=True);c=np.where(n<0,l+(c-l)*l/np.maximum(l-n,1e-6),c);c=np.where(x>1,l+(c-l)*(1-l)/np.maximum(x-l,1e-6),c)
        return Image.fromarray((np.dstack([b*(1-k)+c*k,a[...,3:]]).clip(0,1)*255).round().astype('uint8'),'RGBA')
    src=open('/home/claude/hourfall/public/js/ch45.js').read();M=re.findall(r"\['[^']+', '[^']+', (\d+), \d, '(#\w+)', ([.\d]+), 0,",src);assert len(M)==32,len(M)
    O=lambda f:Image.open(P+'monsters/'+f+'.webp').convert('RGBA')
    I1,IB,I2,B1,BB,B2=O('icons'),O('boss1/icons'),O('ch2/icons2'),O('hd/mob'),O('boss1/mob'),O('ch2/mob2');cb=BB.width//8;rb=BB.height//5
    for part in(0,1):
        I=Image.new('RGBA',(1280,1024));B=Image.new('RGBA',(1600,3200))
        for j,(f,c,k) in enumerate(M[part*16:part*16+16]):
            f=int(f);k=float(k)
            ic=I1.crop((f%5*256,f//5*256,f%5*256+256,f//5*256+256)) if f<20 else IB.crop(((f-20)*256,0,(f-20)*256+256,256)) if f<25 else I2.crop(((f-25)%5*256,(f-25)//5*256,(f-25)%5*256+256,(f-25)//5*256+256))
            I.paste(tint(ic,c,k),(j%5*256,j//5*256))
            for q in range(8):
                fr=B1.crop((q*256,f*256,q*256+256,f*256+256)) if f<20 else BB.crop((q*cb,(f-20)*rb,q*cb+cb,(f-20)*rb+rb)) if f<25 else B2.crop((q*200,(f-25)*200,q*200+200,(f-25)*200+200))
                B.paste(tint(fr.resize((200,200),Image.LANCZOS),c,k),(q*200,j*200))
        I.save(P+f'monsters/ch2/icons{4+part}.webp',quality=90);B.save(P+f'monsters/ch2/mob{4+part}.webp',quality=88)
    s=Image.new('RGB',(1640,2000),'#0a1330')
    for i,k in enumerate(S):s.paste(Image.open(P+f'vn/s{k}.webp').convert('RGB').resize((406,228)),(i%4*410,i//4*232))
    for i in(4,5):
        s.paste(Image.open(P+f'story/map{i}.webp').convert('RGB').resize((810,456)),((i-4)*820,1165))
    s.save('/tmp/c3/a45.png')
    s=Image.new('RGB',(1640,1320),'#33406a')
    for i in(4,5):
        x=(i-4)*820;b=Image.open(P+f'monsters/ch2/mob{i}.webp').convert('RGBA')
        for j in range(16):
            c=b.crop((0,j*200,200,j*200+200));s.paste(c,(x+j%4*203,j//4*200),c)
        c=Image.open(P+f'monsters/ch2/icons{i}.webp').convert('RGBA').resize((640,512));s.paste(c,(x+80,803),c)
    s.save('/tmp/c3/m45.png')
