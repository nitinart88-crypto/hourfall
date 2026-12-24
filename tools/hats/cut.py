import numpy as np,cv2
from PIL import Image
A=Image.open('/mnt/user-data/uploads/d7ec25b5-image.png').convert('RGBA');a=np.asarray(A).copy();H,W=a.shape[:2]
cx,cy=W//3,H//2;OUT=[]
def cut():
    if OUT:return OUT
    if a[...,3].min()>250: # พื้นขาว: ลบจากขอบเข้ามา
        w=(a[...,:3].min(2)>232).astype(np.uint8);n,l,s,_=cv2.connectedComponentsWithStats(w,connectivity=4);e=set(l[0])|set(l[-1])|set(l[:,0])|set(l[:,-1]);bg=np.isin(l,[i for i in e if i]);a[...,3]=np.where(bg,0,255)
    for i in range(6):
        q=a[i//3*cy:(i//3+1)*cy,i%3*cx:(i%3+1)*cx].copy();q[...,3]=np.where(q[...,3]>110,255,0);n,l,s,_=cv2.connectedComponentsWithStats((q[...,3]>0).astype(np.uint8));
        for j in range(1,n):
            if s[j][4]<400:q[l==j]=0
        ys,xs=np.nonzero(q[...,3]);r=q[ys.min():ys.max()+1,xs.min():xs.max()+1];OUT.append(Image.fromarray(r))
    return OUT
if __name__=='__main__':
    o=cut();print(W,H,[x.size for x in o]);Z=Image.new('RGB',(1536,1024),(90,160,120))
    for i,x in enumerate(o):Z.paste(x,(i%3*512+10,i//3*512+10),x)
    Z.save('c.png')
