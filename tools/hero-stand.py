# ฮีโร่ยืนเต็มตัว พื้นเทาเรียบ → public/assets/heroes/stand/<ชื่อ>.webp · python3 tools/hero-stand.py ภาพ.png kiran
import sys,cv2,os,numpy as np
from scipy import ndimage as nd
from PIL import Image
im=cv2.imread(sys.argv[1]).astype(np.float32);H,W=im.shape[:2]
b=np.concatenate([im[:12].reshape(-1,3),im[:,:12].reshape(-1,3),im[:,-12:].reshape(-1,3)]);bg=np.median(b,0);print('bg',bg,np.abs(b-bg).max(1).mean())
sm=cv2.GaussianBlur(im,(0,0),.8);dist=np.abs(sm-bg).max(2);near=(dist<13)&(np.ptp(sm,axis=2)<14)
q,n=nd.label(near);ed=set(np.r_[q[0],q[-1],q[:,0],q[:,-1]])-{0};z=nd.sum(near,q,range(1,n+1));dv=nd.mean(dist,q,range(1,n+1))
hole=[i+1 for i in range(n) if i+1 not in ed and z[i]>18 and dv[i]<9];print('holes',[(int(z[i-1]),tuple(int(c) for c in nd.center_of_mass(q==i))) for i in hole])
M=~np.isin(q,list(ed)+hole)
if 'deep' in sys.argv: # เก็บสีเทาที่ติดในซอกแคบ เช่น ผมเปีย
    pt=np.ptp(im,axis=2);md=im.mean(2)-bg.mean();soft=(pt<26)&(np.abs(md)<44);hard=(pt<15)&(np.abs(md)<16)
    h,c=nd.label(hard&M);sz=nd.sum(hard&M,h,range(1,c+1));seed=np.isin(h,[i+1 for i,v in enumerate(sz) if v>=6])
    G=nd.binary_dilation(~M|seed,mask=soft,iterations=7)|seed;print('deep',int((G&M).sum()));M&=~G
l,k=nd.label(M);s=nd.sum(M,l,range(1,k+1));M=np.isin(l,[i+1 for i,v in enumerate(s) if v>150])
U=3;Mu=cv2.resize(cv2.GaussianBlur(M.astype(np.float32),(0,0),1.1),None,fx=U,fy=U,interpolation=cv2.INTER_CUBIC)>.7;a=cv2.resize(Mu.astype(np.float32),(W,H),interpolation=cv2.INTER_AREA)
core=nd.binary_erosion(M,iterations=3);ix=nd.distance_transform_edt(~core,return_distances=False,return_indices=True);F=im[ix[0],ix[1]]
ring=M&~core;w=np.clip(1-np.abs(im-bg).max(2)/70,0,1)*ring;w[a<.98]=np.maximum(w[a<.98],.8);w=w[...,None];c=im*(1-w)+F*w
o=np.dstack([c[...,::-1],a*255]);ys,xs=np.where(a>.02);p=6;o=o[max(ys.min()-p,0):ys.max()+p,max(xs.min()-p,0):xs.max()+p]
o[o[...,3]<1]=0;os.makedirs('public/assets/heroes/stand',exist_ok=True);f=f'public/assets/heroes/stand/{sys.argv[2]}.webp'
Image.fromarray(o.clip(0,255).round().astype(np.uint8)).save(f,quality=92,alpha_quality=100,method=6);print(f,o.shape,os.path.getsize(f))
