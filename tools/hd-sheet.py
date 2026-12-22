import sys,zipfile,io
from PIL import Image
import numpy as np
zp,out=sys.argv[1],sys.argv[2]
z=zipfile.ZipFile(zp);files={n.split('/')[-1].split('.')[0].lower():n for n in z.namelist() if n.lower().endswith('.png')}
order=[('idle',6),('walk',8),('run',8),('attack',11),(None,1),('cast',15),(None,1),('big',24),('jump',3)]
sh=Image.new('RGBA',(2560,2048),(0,0,0,0));i=0;rep=[]
for n,c in order:
  if not n:i+=c;continue
  s=Image.open(io.BytesIO(z.read(files[n]))).convert('RGBA');a=np.array(s)
  al=a[...,3]>0;r=a[...,:3].astype(int);k=2;H=(256//k)*k;W=(s.width//k)*k
  b=r[:H,:W].reshape(H//k,k,W//k,k,3);m=al[:H,:W].reshape(H//k,k,W//k,k).all((1,3))
  u=(((b.max((1,3))-b.min((1,3))).max(-1)<=8)&m).sum()/max(1,m.sum())
  semi=((a[...,3]>0)&(a[...,3]<255)).sum()/max(1,al.sum())
  fr=s.width//256;foot=[];top=[]
  for q in range(c):
    f=s.crop((q*256,0,q*256+256,256));sh.paste(f,((i%10)*256,(i//10)*256));i+=1
    aa=np.array(f)[...,3]>0;ys=np.where(aa.any(1))[0]
    if len(ys):foot.append(ys.max());top.append(ys.min())
  rep.append(f"{n}: {s.size} frames {fr}/{c} 2x2 {u*100:.0f}% semi {semi*100:.1f}% foot {min(foot)}-{max(foot)} height {max(foot)-min(top)}")
idle=np.array(Image.open(io.BytesIO(z.read(files['idle']))).convert('RGBA'))[:,:256,3]>0
xs=np.where(idle[200:240].any(0))[0]
print('\n'.join(rep));print('feet centre x',(xs.min()+xs.max())//2)
sh.save(out,lossless=True,quality=100,method=6)
