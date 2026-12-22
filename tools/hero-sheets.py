# แผ่นสีหน้า 4 แบบของฮีโร่: ตัดพื้นเขียว/น้ำเงิน/ชมพู ลบสีสะท้อนที่ขอบ จัดเป็นแผ่น 2x2 ใน assets/vn/<ตัวอักษร>.webp
import numpy as np,cv2,json
from PIL import Image,ImageFilter
U='/home/claude/ch45/';P='/home/claude/hourfall/public/assets/vn/';H=1162
def key(q,kind):
    a=np.asarray(q.convert('RGB')).astype(np.float32);r,g,b=a[...,0],a[...,1],a[...,2]
    ex={'g':g-np.maximum(r,b),'b':b-np.maximum(r,g),'m':np.minimum(r,b)-g}[kind];top=np.percentile(ex,97);bg=np.median(a[ex>top*.93],axis=0)
    al=1-ex/top;al=np.clip((al-.05)/.8,0,1) if kind=='b' else np.clip((al-.05)/.9,0,1)
    out=cv2.dilate((al<.62).astype(np.uint8),np.ones((3,3),np.uint8),iterations=3);al=np.where(out==0,1,al) # เนื้อในตัว (ชุดม่วง กระจก) ทึบเสมอ
    k=al[...,None];c=np.where(k>.02,(a-(1-k)*bg)/np.maximum(k,.02),0).clip(0,255)
    e=out>0;R,G,B=c[...,0].copy(),c[...,1].copy(),c[...,2].copy()
    if kind=='g':G=np.where(G>np.maximum(R,B),np.where(e,R*.55+B*.45,np.maximum(R,B)),G)
    if kind=='b':B=np.where(e&(B>np.maximum(R,G)*1.12),np.maximum(R,G)*1.12,B)
    if kind=='m':x=np.where(e,np.clip(np.minimum(R,B)-G,0,None),0);R-=x;B-=x
    return np.dstack([np.dstack([R,G,B])*k,al*255])
def up(p,w,h):
    ch=[np.asarray(Image.fromarray(p[...,i].astype(np.float32)).resize((w,h),Image.LANCZOS)) for i in range(4)];al=np.clip(ch[3],0,255);k=np.maximum(al,1)/255
    im=Image.fromarray(np.dstack([np.clip(c/k,0,255) for c in ch[:3]]).astype(np.uint8)).filter(ImageFilter.UnsharpMask(1.6,60,2));im.putalpha(Image.fromarray(al.astype(np.uint8)));return im
def sheet(f,o,kind,fig,face):
    im=Image.open(U+f+'-image.png');n=im.width//2;K=[key(im.crop((c*n,r*n,c*n+n,r*n+n)),kind) for r in(0,1) for c in(0,1)]
    m=np.max([k[...,3] for k in K],0)>40;m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8));ys,xs=np.where(m);x0,x1,y0,y1=max(0,xs.min()-2),min(n,xs.max()+3),max(0,ys.min()-2),min(n,ys.max()+1)
    s=fig/(y1-y0);w=round((x1-x0)*s)+12;S=Image.new('RGBA',(w*2,H*2))
    for i,k in enumerate(K):S.paste(up(k[y0:y1,x0:x1],w-12,fig),(i%2*w+6,i//2*H+H-fig))
    S.save(P+o+'.webp',quality=94,method=6)
    dx=5.6;dy=5.6*S.height/S.width;fx=(6+(face[0]-x0)*s)/S.width;fy=(H-fig+(face[1]-y0)*s)/S.height
    F=[f'{((fx+i%2*.5)*dx-.5)/(dx-1)*100:.1f}% {max(0,((fy+i//2*.5)*dy-.5)/(dy-1)*100):.1f}%' for i in range(4)] # ตำแหน่งหน้าในกรอบเล็ก: ปกติ ยิ้ม ตกใจ เอาจริง
    print(o,S.size,(x0,x1,y0,y1));return round(w/H*1394),F
def key_art(f,o):Image.open(U+f+'-image.png').convert('RGB').save(P+o+'.webp',quality=95,method=6)
if __name__=='__main__':
    R={'I':sheet('a1d5a307','I','g',1150,(322,160)),'V':sheet('79622812','V','g',1150,(372,105)),'Y':sheet('a7c2a431','Y','b',1150,(330,175)),'H':sheet('f9fcab78','H','m',1090,(318,180)),'B':sheet('200cb299','B','g',1150,(400,135)),'E':sheet('1625d883','E','m',1150,(385,175))}
    key_art('77660807','k8');key_art('8e5685f9','k9');json.dump(R,open('/tmp/hs.json','w'));print(R)
