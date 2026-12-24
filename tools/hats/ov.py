import fit,numpy as np,cv2,math
from PIL import Image,ImageDraw
T=fit.T
L=[(1,i) for i in(39,40,41,42,43,44,45,52,53,57,58,59,63,64,65)]+[(6,62),(6,63)]+[(11,i) for i in(24,25,26,36,40,41,42,43,44,47,53,54,55,56,57,58,59,60,71,74,75)]
def auto(h,i):
    A=np.asarray(fit.SH[h]);r0=T['R'][h][0];r=T['R'][h][i];F=A[i//10*256:i//10*256+256,i%10*256:i%10*256+256];f0=A[:256,:256]
    m=cv2.getRotationMatrix2D((float(r0[0]),float(r0[1])),-r[2],1);m[:,2]+=(r[0]-r0[0],r[1]-r0[1]);p=cv2.warpAffine(f0,m,(256,256))
    d=np.abs(cv2.blur(F,(3,3)).astype(int)-cv2.blur(p,(3,3)).astype(int))[...,:3].max(2);k=((d>70)&(F[...,3]>128)).astype(np.uint8)
    # นอกเงาหัวเดิม = แขนหรืออาวุธแน่นอน
    k|=((F[...,3]>128)&(cv2.dilate(p[...,3],np.ones((7,7)))<60)).astype(np.uint8)
    k=cv2.morphologyEx(k,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8));k=cv2.morphologyEx(k,cv2.MORPH_OPEN,np.ones((4,4),np.uint8));n,l,s,_=cv2.connectedComponentsWithStats(k);o=np.zeros_like(k)
    for j in range(1,n):
        if s[j][4]>160:o[l==j]=1
    x,y,_,_=fit.anchor(h,i);yy,xx=np.mgrid[:256,:256];o[(abs(xx-x)>62)|(yy<y-66)|(yy>y+34)]=0
    return F,o
if __name__=='__main__':
    Z=Image.new('RGB',(10*190,4*190),(120,130,150))
    for n,(h,i) in enumerate(L):
        F,o=auto(h,i);x,y,_,_=fit.anchor(h,i);q=F.copy();q[...,0]=np.where(o>0,q[...,0]//3+170,q[...,0]);x0,y0=round(x)-48,round(y)-55;q=Image.fromarray(q).crop((x0,y0,x0+95,y0+95)).resize((190,190),0);Z.paste(q,(n%10*190,n//10*190),q);ImageDraw.Draw(Z).text((n%10*190+3,n//10*190+3),f'{h}:{i}',fill=(255,255,0),stroke_width=2,stroke_fill=(0,0,0))
    Z.save('ov.png')
