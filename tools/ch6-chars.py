# ตัดพื้นเทาเรียบของภาพตัวละคร/บอสบทที่ 6 · python3 tools/ch6-chars.py X=ไฟล์ | F=ไฟล์ | 100=ไฟล์ (เลข index มอนสเตอร์) · รันหลัง ch6-art.py เสมอ
import sys,os,numpy as np,cv2
from PIL import Image,ImageFilter
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';P=R+'public/assets/';S=R+'tools/src/ch6/';os.makedirs(P+'monsters/ch6',exist_ok=True)
def key(im,keep=(),tol=9,small=14,light=True):
    a=np.asarray(im.convert('RGB')).astype(np.int16);h,w=a.shape[:2]
    bg=np.median(np.concatenate([a[:4].reshape(-1,3),a[:h//2,:4].reshape(-1,3),a[:h//2,-4:].reshape(-1,3)]),0)
    d=np.abs(a-bg).max(-1);m=((d<=tol)&(np.ptp(a,axis=-1)<=7)).astype(np.uint8)
    n,L,st,_=cv2.connectedComponentsWithStats(m,connectivity=4);ok=st[:,4]>=small;ok[0]=False;g=ok[L]
    for x0,y0,x1,y1 in keep:
        for q in np.unique(L[y0:y1,x0:x1]):
            X,Y,W,H=st[q,:4]
            if q and X>=x0 and Y>=y0 and X+W<=x1 and Y+H<=y1:g[L==q]=False
    if light: # ขอบขาว/แสงฟุ้งรอบโคมที่ติดกับพื้นหลัง นับเป็นพื้นหลังด้วย
        t=((a.min(-1)>196)&(np.ptp(a,axis=-1)<46)).astype(np.uint8);t[g]=1
        for x0,y0,x1,y1 in keep:t[y0:y1,x0:x1]&=g[y0:y1,x0:x1]
        n2,L2=cv2.connectedComponents(t,connectivity=4);o=np.zeros(n2,bool);o[np.unique(L2[g])]=True;o[0]=False;g=o[L2]&(t>0)&(cv2.distanceTransform((~g).astype(np.uint8),cv2.DIST_L2,3)<26)|g
    core=cv2.erode((~g).astype(np.uint8),np.ones((5,5),np.uint8)) # เนื้อภาพแน่ ๆ
    _,lab=cv2.distanceTransformWithLabels(1-core,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    ys,xs=np.nonzero(core);idx=np.zeros(lab.max()+1,int);idx[lab[ys,xs]]=np.arange(len(ys));k=idx[lab];F=a[ys[k],xs[k]].astype(np.float32)
    v=F-bg;al=(((a-bg)*v).sum(-1)/np.maximum((v*v).sum(-1),1)).clip(0,1);al=np.where(core>0,1,np.where(g,0,al))
    al=np.where((core==0)&~g&(cv2.distanceTransform((~g).astype(np.uint8),cv2.DIST_L2,3)>2.2),1,al) # เฉพาะขอบ 2 px
    e=al[...,None];c=np.where((e>.05)&(e<1),((a-(1-e)*bg)/np.maximum(e,.05)).clip(0,255),a);c=np.where(e<.4,F,c)
    return np.dstack([c*e,al*255]).astype(np.float32) # สีคูณความโปร่งแล้ว
def out(p,w,h,sharp=0):
    f=cv2.INTER_AREA if w<p.shape[1] else cv2.INTER_LANCZOS4;q=cv2.resize(p,(w,h),interpolation=f);al=q[...,3].clip(0,255);k=np.maximum(al,1)/255
    im=Image.fromarray((q[...,:3]/k[...,None]).clip(0,255).astype(np.uint8))
    if sharp:im=im.filter(ImageFilter.UnsharpMask(1.4,sharp,2))
    im.putalpha(Image.fromarray(al.astype(np.uint8)));return im
def person(o,f,flip,faces,light=True):
    im=Image.open(f).convert('RGB');n=im.width//2;im.save(S+o+'.webp',quality=95);p=key(im,faces,light=light)
    cs=[p[r*n+2:r*n+n-1,c*n+2:c*n+n-2] for r in(0,1) for c in(0,1)] # ตัดเส้นรอยต่อช่อง
    cs=[c[:,::-1] if flip else c for c in cs];al=np.max([c[...,3] for c in cs],0)>20;xs=np.nonzero(al.any(0))[0];ys=np.nonzero(al.any(1))[0];x0,x1,y0=xs[0],xs[-1]+1,ys[0]
    H=1162;s=1150/(cs[0].shape[0]-y0);w=round((x1-x0)*s)+12;Z=Image.new('RGBA',(w*2,H*2))
    for i,c in enumerate(cs):Z.paste(out(c[y0:,x0:x1],w-12,1150,55),(i%2*w+6,i//2*H+12))
    Z.save(P+f'vn/{o}.webp',quality=93,method=6);print(o,Z.size,'VN',round(w/H*1394))
def glow(b): # ตัวเข้มบนฉากเข้ม: ยกโทนกลาง + ขอบแสงม่วงซีดรอบตัว
    a=np.asarray(b).astype(np.float32);v=a[...,:3]/255;l=v.max(-1,keepdims=True);n=np.where(l>.03,l**.68,l);v=v*(n/np.maximum(l,1e-3));m=v.mean(-1,keepdims=True);v=(m+(v-m)*1.12).clip(0,1);al=a[...,3]
    pad=10;A=cv2.copyMakeBorder(al,pad,pad,pad,pad,cv2.BORDER_CONSTANT);C=cv2.copyMakeBorder(v,pad,pad,pad,pad,cv2.BORDER_REPLICATE);r=cv2.GaussianBlur(cv2.dilate(A,cv2.getStructuringElement(2,(7,7))),(0,0),1.1)/255;g=cv2.GaussianBlur(cv2.dilate(A,cv2.getStructuringElement(2,(11,11))),(0,0),4)/255
    u=np.maximum(r*.92,g*.55);e=(A/255)[...,None];o=e+(1-e)*u[...,None];c=(C*e+np.array([.84,.74,1.])*(1-e)*u[...,None])/np.maximum(o,1e-3);return Image.fromarray((np.dstack([c,o])*255).clip(0,255).astype(np.uint8),'RGBA')
def boss(i,f):
    im=Image.open(f).convert('RGB');im.save(S+f'{i}.webp',quality=95);p=key(im,KEEP.get(i,()))
    if i==104: # เศษขาวในช่องปิด (มงกุฎ ชายผ้า หยดหมึก) ยกเว้นใบกรรไกร
        a=np.asarray(im).astype(int);t=((a.min(-1)>165)&(np.ptp(a,axis=-1)<26)).astype(np.uint8);t[760:1190,40:470]=0;_,L,st,_=cv2.connectedComponentsWithStats(t);t=((st[L][...,4]>=24)&(t>0)).astype(np.uint8);p*=(1-cv2.GaussianBlur(cv2.dilate(t,np.ones((3,3),np.uint8)).astype(np.float32),(3,3),0))[...,None]
    al=p[...,3]>20
    ys=np.nonzero(al.any(1))[0];xs=np.nonzero(al.any(0))[0];p=p[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1];h,w=p.shape[:2];k=1000/max(w,h)
    b=out(p,round(w*k),round(h*k),30);b=glow(b) if i==104 else b;b.save(P+f'monsters/ch6/{i}.webp',quality=92,method=6);print(i,b.size)
    j=i-89 # แผ่นสำรอง + ไอคอน
    M=Image.open(P+'monsters/ch2/mob6.webp').convert('RGBA');s=184/max(b.size)
    for q in range(8):
        z=np.sin(q/8*2*np.pi)*.02;t=b.resize((round(b.width*s*(1-z/2)),round(b.height*s*(1+z))),Image.LANCZOS);c=Image.new('RGBA',(200,200));c.paste(t,((200-t.width)//2,192-t.height));M.paste(c,(q*200,j*200))
    M.save(P+'monsters/ch2/mob6.webp',quality=90,method=5)
    I=Image.open(P+'monsters/ch2/icons6.webp').convert('RGBA');yy,xx=np.mgrid[0:256,0:256];r=np.clip(1-np.hypot(xx-128,yy-120)/190,0,1)[...,None]
    c=Image.fromarray((np.array([14,10,34])*(1-r)+np.array([92,62,170])*r).astype(np.uint8)).convert('RGBA');n,cx,cy=ICO.get(i,(.62,.33,.5));u=round(max(b.size)*n);x,y=round(b.width*cx-u/2),round(b.height*cy-u/2)
    t=b.crop((x,y,x+u,y+u)).resize((256,256),Image.LANCZOS);c.alpha_composite(t);I.paste(c,(j%5*256,j//5*256));I.save(P+'monsters/ch2/icons6.webp',quality=92,method=5)
ICO={100:(.62,.29,.55),102:(.52,.27,.22),104:(.36,.34,.18)} # ไอคอน: (สัดส่วนที่ครอป, กลางภาพ x, y)
KEEP={104:[(40,760,470,1190)]}
if __name__=='__main__':
    for a in sys.argv[1:]:
        o,f=a.split('=',1)
        if o=='X':person(o,f,True,[(362+c*627,140+r*627,456+c*627,232+r*627) for r in(0,1) for c in(0,1)])
        elif o=='F':person(o,f,True,[],False)
        else:boss(int(o),f)
