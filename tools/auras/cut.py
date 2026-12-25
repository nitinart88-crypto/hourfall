# ออร่าพื้นดำ → โปร่งใส: ความทึบมาจากความสว่าง สีถูกดึงกลับให้เต็ม จึงไม่มีขอบดำและไม่ซีดบนฉากสว่าง
import numpy as np
from PIL import Image
im=Image.open('/mnt/user-data/uploads/adecbd6f-image.png');print(im.size,im.mode,im.getextrema())
a=np.asarray(im.convert('RGBA')).astype(np.float32);rgb=a[...,:3]*(a[...,3:]/255);m=rgb.max(2);al=np.clip((m-10)/(255-10)*1.06,0,1)**.92
c=np.clip(rgb/np.maximum(m,1)[...,None]*255,0,255);c=np.where(al[...,None]>0,c,0);o=np.dstack([c,al*255]).astype(np.uint8)
S=Image.new('RGBA',(424*3,468*2));B=[]
for i in range(6):
    x,y=i%3*512,i//3*512;q=o[y:y+512,x:x+512];ys,xs=np.nonzero(q[...,3]>24);r=q[400:470,:,3].astype(float).sum(0)
    # แกนกลางจากวงพื้น
    k=np.nonzero(r>r.max()*.25)[0];cx=(k.min()+k.max())/2;row=q[380:480,:,3].astype(float).sum(1);print(i,xs.min(),xs.max(),ys.min(),ys.max(),'cx',cx,'ring',380+np.argmax(row))
    x0=round(cx)-212;src=Image.fromarray(q).crop((x0,10+4*(i>2),x0+424,478+4*(i>2)));S.paste(src,(i%3*424,i//3*468))
S.save('/home/claude/hourfall/public/garden/fashion/auras.webp',quality=92,method=6,exact=False);S.save('a.png')
Z=Image.new('RGB',S.size,(235,170,205));Z.paste(S,(0,0),S);Z.save('p.png')
