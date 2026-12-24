import json,numpy as np,cv2,sh
from PIL import Image,ImageDraw
T=sh.T
L=[(1,i) for i in(38,39,44,45,52,53,56,57,58,59,62,63,64,65)]+[(1,i) for i in(40,41,42,43)]+[(3,62),(3,63),(6,63),(13,24),(13,25)]+[(11,i) for i in(24,25,26,31,36,40,41,43,44,45,47,53,54,55,56,57,58,59,60,71,74,75)]
def auto(h,i):
    A=np.asarray(sh.SH[h]);r0=T['R'][h][0];r=T['R'][h][i];F=A[i//10*256:i//10*256+256,i%10*256:i%10*256+256];f0=A[:256,:256]
    m=cv2.getRotationMatrix2D((float(r0[0]),float(r0[1])),-r[2],1);m[:,2]+=(r[0]-r0[0],r[1]-r0[1]);p=cv2.warpAffine(f0,m,(256,256))
    d=np.abs(cv2.blur(F,(3,3)).astype(int)-cv2.blur(p,(3,3)).astype(int))[...,:3].max(2);k=((d>70)&(F[...,3]>128)).astype(np.uint8);k=cv2.morphologyEx(k,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8));k=cv2.morphologyEx(k,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    n,l,s,_=cv2.connectedComponentsWithStats(k);o=np.zeros_like(k)
    for j in range(1,n):
        if s[j][4]>60:o[l==j]=1
    return F,o
if __name__=='__main__':
    Z=Image.new('RGB',(9*220,5*220),(120,130,150))
    for n,(h,i) in enumerate(L):
        F,o=auto(h,i);r=T['R'][h][i];x0,y0=r[0]-28,r[1]-28;q=F.copy();q[...,0]=np.where(o>0,q[...,0]//2+127,q[...,0]);q=Image.fromarray(q).crop((x0,y0,x0+55,y0+55)).resize((220,220),0);X,Y=n%9*220,n//9*220;Z.paste(q,(X,Y),q);d=ImageDraw.Draw(Z)
        for k in range(0,55,10):d.line((X+k*4,Y,X+k*4,Y+220),fill=(90,255,255) if k==0 else (200,220,240));d.line((X,Y+k*4,X+220,Y+k*4),fill=(90,255,255) if k==0 else (200,220,240))
        d.text((X+3,Y+3),f'{h}:{i}',fill=(255,255,0),stroke_width=2,stroke_fill=(0,0,0))
    Z.save('ov.png')
