# ตัดภาพอัญมณี 18 ชิ้น (6 ชนิด x 3 ระดับ) เป็นสองแผ่น: gems.webp ช่อง 320 สำหรับภาพใหญ่ · gems-s.webp ช่อง 112 สำหรับไอคอน
import sys,cv2,numpy as np
from scipy import ndimage as nd
im=cv2.imread(sys.argv[1]).astype(np.float32);out=sys.argv[2];H,W=im.shape[:2]
seed=np.median(im[:6].reshape(-1,3),0)
near=(np.abs(im-seed).max(2)<13)|((im.min(2)>seed.min()-16)&(np.ptp(im,axis=2)<14)) # รวมขอบสว่างที่เกิดจากการเร่งความคม
lab,n=nd.label(near);ed=set(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]])-{0};bgm=np.isin(lab,list(ed))
# ขอบ: ใช้เส้นรอบรูปที่เกลี่ยเรียบแล้วหุบเข้า 1 พิกเซล สีขอบเอามาจากเนื้อด้านใน จึงไม่มีสีพื้นติดมา
M=~bgm;q,k=nd.label(M);sz=nd.sum(M,q,range(1,k+1));M=np.isin(q,[i+1 for i,v in enumerate(sz) if v>60])
U=4;Mu=cv2.resize(cv2.GaussianBlur(M.astype(np.float32),(0,0),1.0),None,fx=U,fy=U,interpolation=cv2.INTER_CUBIC)>.72
a=cv2.resize(Mu.astype(np.float32),(W,H),interpolation=cv2.INTER_AREA)
core=nd.binary_erosion(M,iterations=2);ix=nd.distance_transform_edt(~core,return_distances=False,return_indices=True);F=im[ix[0],ix[1]]
ring=~core;lum=im.sum(2);bad=ring&((lum>F.sum(2)+25)|(a<.98));rgb=np.where(bad[...,None],F,im)
P=np.dstack([rgb*a[...,None],a*255])
l2,m=nd.label(nd.binary_dilation(a>.3,iterations=1));bx=[(s,(l2[s]>0).sum()) for s in nd.find_objects(l2)];bx=[b for b,c in bx if c>3000];print('pieces',len(bx),m)
bx.sort(key=lambda b:b[0].start+b[0].stop);rows=[sorted(bx[r*6:r*6+6],key=lambda b:b[1].start) for r in range(3)]
def sheet(c,name,q):
    S=np.zeros((c*3,c*6,4),np.float32)
    for r in range(3):
        for k,(sy,sx) in enumerate(rows[r]):
            g=P[sy,sx].copy();on=l2[sy,sx]==np.bincount(l2[sy,sx][l2[sy,sx]>0]).argmax();g[~on]=0
            t=c*(.86,.92,.98)[r];f=t/max(g.shape[:2]);w,h=round(g.shape[1]*f),round(g.shape[0]*f)
            g=cv2.resize(g,(w,h),interpolation=cv2.INTER_AREA if f<1 else cv2.INTER_CUBIC)
            y,x=r*c+(c-h)//2,k*c+(c-w)//2;S[y:y+h,x:x+w]=g
    al=np.clip(S[...,3:],0,255);S=np.dstack([np.clip(S[...,:3]/np.maximum(al/255,1e-3),0,255),al]);S[al[...,0]<1]=0
    from PIL import Image
    Image.fromarray(cv2.cvtColor(S.round().astype(np.uint8),cv2.COLOR_BGRA2RGBA)).save(out+name,quality=q,alpha_quality=100,method=6)
sheet(320,'gems.webp',92);sheet(112,'gems-s.webp',93)
