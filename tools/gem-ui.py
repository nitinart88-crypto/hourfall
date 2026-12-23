# หน้าอัญมณี: make.png wear.png kit.png → public/assets/gem/ · พิกัดทั้งหมดเป็นหน่วยของภาพ 1672x941 (css/gem.css ใช้หน่วยเดียวกัน)
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
A,B,K=[np.array(Image.open(f).convert('RGB')).astype(np.float32) for f in sys.argv[1:4]];out=sys.argv[4]
def save(a,n,q=92):Image.fromarray(np.clip(a,0,255).round().astype(np.uint8)).save(out+n,quality=q,method=6,alpha_quality=100)
crop=lambda a,x0,y0,x1,y1:a[y0:y1,x0:x1].copy()
def gold(p,m):# ม่วง → ทองโดยเก็บเหลี่ยมแสงเดิม
    l=p@np.array([.3,.45,.25]);lo,hi=np.percentile(l[m],[2,98]);t=np.clip((l-lo)/(hi-lo),0,1)
    g=np.stack([np.interp(t,[0,.3,.7,1],c) for c in([196,246,255,255],[104,164,206,244],[4,14,50,160])],2)
    a=nd.gaussian_filter(m.astype(np.float32),.8)[...,None];return p*(1-a)+g*a
# แถวที่เลือก แท็บ และปุ่มระดับ
save(crop(A,30,188,418,302),'row-on.webp');A[188:302,30:418]=0
for y in range(188,302):A[y,30:418]=A[y+110.0.__int__()+1,30:418]
t2=crop(B,862,12,1120,92);save(t2,'tab-on.webp')
B[12:92,862:1120]=A[12:92,862:1120]
s=crop(A,494,702,1106,778);h,w=s.shape[:2];yy,xx=np.mgrid[:h,:w];m=np.zeros((h,w),bool)
for x0 in(0,205,411):
    d=np.abs(xx-(x0+100));m|=(d<82-np.maximum(np.abs(yy-37)-2,0)*.45)&(np.abs(yy-37)<24)
m&=(s[...,2]>s[...,1]*1.45);save(gold(s,m),'lv-on.webp')
# ปุ่มทองและปุ่มเทา
g=crop(A,1182,634,1644,790);save(g,'btn.webp')
wm=nd.gaussian_filter(((g[...,0]>g[...,2]+12)).astype(np.float32),.7)[...,None];l=(g@np.array([.35,.5,.15]))[...,None]*.62;save(g*(1-wm)+(l*np.array([1,1.0,1.1]))*wm,'btn-off.webp')
for y in range(630,798):A[y,1180:1646]=A[y,1178:1179]
# หน้าฝัง
save(crop(B,37,184,113,260),'face-on.webp');B[184:260,37:113]=B[184+78:260+78,37:113]
save(crop(B,1202,354,1330,502),'tile.webp')
for y in range(350,822):B[y,1196:1634]=B[y,1190:1191]
B[262:324,1514:1630]=B[262:324,1500:1501]
def cut(a,sat=.38):
    mx,mn=a.max(2),a.min(2);m=((mx-mn)/np.maximum(mx,1)>sat)|(mx<120);q,n=nd.label(m);z=nd.sum(m,q,range(1,n+1));m=nd.binary_fill_holes(q==np.argmax(z)+1);m=nd.binary_opening(m,iterations=1)
    al=np.clip((nd.gaussian_filter(m.astype(np.float32),.9)-.45)/.5,0,1);c=nd.binary_erosion(m,iterations=2);i=nd.distance_transform_edt(~c,return_distances=False,return_indices=True)
    f=np.where((al<1)[...,None],a[i[0],i[1]],a);ys,xs=np.where(al>.02);return np.dstack([f,al*255])[ys.min():ys.max()+1,xs.min():xs.max()+1]
for n,b in(('pill',(50,140,395,250)),('tile-on',(1205,400,1425,615)),('slot-on',(480,695,700,930))):
    c=cut(crop(K,*b));print(n,c.shape);save(c,n+'.webp')
save(crop(A,0,0,1672,100),'bar.webp');print('bar left/right',A[[4,50,90,95,97,99],2],A[[4,50,90,95,97,99],-3])
save(A,'make.webp',91);save(B,'wear.webp',91)
save(crop(B,626,100,984,735),'side.webp',88)  # ฉากข้างจอยาว
