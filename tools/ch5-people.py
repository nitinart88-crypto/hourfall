# ลุงขายแอปเปิล (G) หลานสาว (J): ตัดพื้นเขียวแบบไล่ความโปร่ง + ลบสีเขียวที่ขอบผม แล้วจัดเป็นแผ่น 2x2 ของฉากพูด · ฉากจบ k4 (กว้าง) k5 (ใกล้)
import numpy as np
from PIL import Image,ImageFilter
U='/home/claude/ch45/';P='/home/claude/hourfall/public/assets/vn/'
def key(q):
    a=np.asarray(q.convert('RGB')).astype(np.float32);bg=np.array([2,248.5,3],np.float32)
    al=1-(a[...,1]-np.maximum(a[...,0],a[...,2]))/244;al=np.clip((al-.05)/.91,0,1);k=al[...,None]
    c=np.where(k>.02,(a-(1-k)*bg)/np.maximum(k,.02),0).clip(0,255);e=np.asarray(Image.fromarray((al*255).astype(np.uint8)).filter(ImageFilter.MinFilter(5)))<250;c[...,1]=np.where(e,np.minimum(c[...,1],c[...,0]*.62+c[...,2]*.38),c[...,1]) # ขอบ 2 px: ดึงสีเขียวสะท้อนออก
    return np.dstack([c*k,al*255])
def up(p,w,h):
    ch=[np.asarray(Image.fromarray(p[...,i]).resize((w,h),Image.LANCZOS)) for i in range(4)];al=np.clip(ch[3],0,255);k=np.maximum(al,1)/255
    im=Image.fromarray(np.dstack([np.clip(c/k,0,255) for c in ch[:3]]).astype(np.uint8)).filter(ImageFilter.UnsharpMask(1.6,60,2));im.putalpha(Image.fromarray(al.astype(np.uint8)));return im
def sheet(f,o,x0,x1,y0,y1,fig):
    im=Image.open(U+f);n=im.width//2;s=fig/(y1-y0);w=round((x1-x0)*s)+12;H=1162;S=Image.new('RGBA',(w*2,H*2))
    for r in(0,1):
        for c in(0,1):
            g=up(key(im.crop((c*n+x0,r*n+y0,c*n+x1,r*n+y1))),w-12,fig);S.paste(g,(c*w+6,r*H+H-fig))
    S.save(P+o+'.webp',quality=94,method=6);print(o,S.size,'VN width',round(w/H*1394))
sheet('cb29b137-image.png','G',58,556,2,617,1150)
sheet('7d349f0d-image.png','J',107,510,33,623,930)
Image.open(U+'387e25d7-image.png').convert('RGB').save(P+'k4.webp',quality=94,method=6);Image.open(U+'6b953c95-image.png').convert('RGB').save(P+'k5.webp',quality=94,method=6)
sheet('e18b1a4d-image.png','Z',83,526,9,627,1150) # ผู้คลายเข็มไม่มีหน้ากาก
for a,b in(('45e55776','k6'),('a4ce05b8','k7')):Image.open(U+a+'-image.png').convert('RGB').save(P+b+'.webp',quality=95,method=6) # หน้ากากหลุด
