# บอสหลายท่าจากภาพผู้เล่น: การ์ด 2:3 + แผ่นท่าทาง 2 แผ่น (2x2) · python3 tools/boss-pose.py <index> card.png motion1.png motion2.png
# ผลลัพธ์ assets/monsters/pose/<i>.webp (8 ท่า: ยืน วิ่ง โจมตี โดนตี สกิล1 สกิล2 ท่าใหญ่ ล้ม) · <i>-idle.webp · <i>-card.webp · ไอคอนใน icons<sheet>.webp · พิมพ์ค่าไปใส่ CH3.STILL
import sys,json,numpy as np,cv2,os,importlib.util
from PIL import Image,ImageFilter
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';P=R+'public/assets/monsters/'
sp=importlib.util.spec_from_file_location('c',R+'tools/ch6-chars.py');C=importlib.util.module_from_spec(sp);sp.loader.exec_module(C)
# ax = แกนตัว (สัดส่วนในช่อง 0-1) · z = ขยายแผ่น 2 ให้ตัวเท่าแผ่น 1 · icon = (กลาง x, กลาง y, กว้าง) ของการ์ด
CFG={56:dict(ax=[.494,.451,.561,.510,.541,.456,.528,.547],z=1.47,icon=(.52,.165,.36))}
i=int(sys.argv[1]);card,m1,m2=sys.argv[2:5];cfg=CFG[i];os.makedirs(P+'pose',exist_ok=True);S=R+'tools/src/pose/';os.makedirs(S,exist_ok=True)
for n,f in(('card',card),('motion1',m1),('motion2',m2)):Image.open(f).convert('RGB').save(S+f'{i}-{n}.webp',quality=94)
cells=[]
for q,f in enumerate((m1,m2)):
    im=Image.open(f).convert('RGB');p=C.key(im);a=np.asarray(im).astype(int);t=((a.min(-1)>165)&(a.min(-1)<244)&(np.ptp(a,axis=-1)<17)).astype(np.uint8);_,L0,s0,_=cv2.connectedComponentsWithStats(t);t=((s0[L0][...,4]>=9)&(t>0)).astype(np.uint8) # เศษพื้นหลังในช่องปิด
    p*=(1-cv2.GaussianBlur(cv2.dilate(t,np.ones((3,3),np.uint8)).astype(np.float32),(3,3),0))[...,None];al=(p[...,3]>40).astype(np.uint8);H,W=al.shape
    n,L,st,ce=cv2.connectedComponentsWithStats(cv2.dilate(al,np.ones((3,3),np.uint8)))
    for r in(0,1):
        for c in(0,1):
            big=max((j for j in range(1,n) if (ce[j][0]>=W/2)==bool(c) and (ce[j][1]>=H/2)==bool(r)),key=lambda j:st[j,4])
            x,y,w,h=st[big,:4];keep=np.zeros(al.shape,np.float32)
            for j in range(1,n): # ชิ้นหลัก + เศษที่ลอยใกล้ ๆ ในช่องเดียวกัน
                if (ce[j][0]>=W/2)==bool(c) and (ce[j][1]>=H/2)==bool(r) and st[j,4]>14:keep[L==j]=1
            k=p*keep[...,None];ys=np.nonzero(k[...,3].max(1)>20)[0];xs=np.nonzero(k[...,3].max(0)>20)[0];x0,x1,y0,y1=xs[0],xs[-1]+1,ys[0],ys[-1]+1
            cells.append((k[y0:y1,x0:x1],(c+cfg['ax'][q*4+r*2+c])*W/2-x0,y+h-1-y0,cfg['z'] if q else 1))
out=[];X=Y=M=0;meta=[]
for k,ax,ay,z in cells:
    h,w=k.shape[:2];im=C.out(k,round(w*z),round(h*z),45 if z>1 else 25)
    if X+im.width+4>2048:X=0;Y+=M+4;M=0
    out.append((im,X,Y));meta.append([X,Y,im.width,im.height,round(ax*z),round(ay*z)]);X+=im.width+4;M=max(M,im.height)
T=Image.new('RGBA',(2048,Y+M))
for im,x,y in out:T.paste(im,(x,y))
T.save(P+f'pose/{i}.webp',quality=92,method=6);out[0][0].save(P+f'pose/{i}-idle.webp',quality=92,method=6)
c=Image.open(card).convert('RGB');k=c.copy();k.thumbnail((800,1200),Image.LANCZOS);k.save(P+f'pose/{i}-card.webp',quality=88,method=6)
sh,rw=3+(i-41)//16,(i-41)%16;f=P+f'ch2/icons{sh}.webp';I=Image.open(f).convert('RGBA');cx,cy,u=cfg['icon'];u*=c.width;a=round(cx*c.width-u/2);b=max(0,round(cy*c.height-u/2))
I.paste(c.crop((a,b,round(a+u),round(b+u))).resize((256,256),Image.LANCZOS),(rw%5*256,rw//5*256));I.save(f,quality=92,method=5)
print(T.size,os.path.getsize(P+f'pose/{i}.webp')//1024,'KB idle h',meta[0][5],json.dumps(meta).replace(' ',''))
