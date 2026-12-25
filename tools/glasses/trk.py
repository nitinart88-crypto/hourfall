import cv2,numpy as np,glob,json
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
P='/home/claude/hourfall/public/assets/heroes/';HB=json.load(open('/home/claude/wing/track.json'))
E=[(227,233,290,232),(202,242,278,242),(218,238,291,238),(210,240,275,240),(228,232,288,232),(202,222,264,222),(235,173,288,173),(223,212,283,212),(228,207,282,207),(224,237,293,237),(218,242,285,242),(163,235,230,235),(243,235,310,235),(257,237,322,237),(267,205,330,205)]
Y0=[41,41,42,42,42,42,42,42,42,42,41,41,41,41,41]
EY=[(60+a/3,Y0[i]+b/3,60+c/3,Y0[i]+d/3) for i,(a,b,c,d) in enumerate(E)]
def fr(S,i):return S[i//10*256:i//10*256+256,i%10*256:i%10*256+256]
def tm(A,M,c,R):
    T=[]
    for r in R:
        m=cv2.getRotationMatrix2D(c,-r,1);m[:,2]+=(160-c[0],160-c[1]);q=cv2.warpAffine(A,m,(320,320));k=(cv2.warpAffine(M,m,(320,320))>.8).astype(np.float32)
        yy,xx=np.nonzero(k);b=(yy.min(),yy.max()+1,xx.min(),xx.max()+1);T.append((r,q[b[0]:b[1],b[2]:b[3]].astype(np.float32),k[b[0]:b[1],b[2]:b[3]],160-b[2],160-b[0]))
    return T
def job(h):
    S=np.asarray(Image.open(glob.glob(P+f'body-{h+1:02d}-*-hd.webp')[0]).convert('RGBA'));A=fr(S,0);x1,y1,x2,y2=EY[h];c=((x1+x2)/2,(y1+y2)/2);yy,xx=np.mgrid[:256,:256];al=A[...,3]>200
    face=(al&(abs(xx-c[0]+2)<23)&(yy>c[1]-13)&(yy<c[1]+19)).astype(np.float32)
    head=(al&(np.hypot((xx-c[0]+12)/52,(yy-c[1]+16)/46)<1)).astype(np.float32)
    img=A[...,:3].copy();h2=lambda im:cv2.resize(im,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)
    half=lambda T:[(r,h2(q),(h2(k)>.6).astype(np.float32),hx/2,hy/2) for r,q,k,hx,hy in T]
    R=range(-90,91,10);TF,TH=half(tm(img,face,c,R)),half(tm(img,head,c,R));R2=range(-96,97,3);F2=dict(zip(R2,tm(img,face,c,R2)));H2=dict(zip(R2,tm(img,head,c,R2)));res=[]
    def sc(I,t,n):
        _,q,k,hx,hy=t;d=cv2.matchTemplate(I,q,cv2.TM_SQDIFF,mask=np.dstack([k]*3))/k.sum()/3;full=np.full((n+q.shape[0],n+q.shape[1]),9e4,np.float32);ox,oy=int(round(hx)),int(round(hy));full[oy:oy+d.shape[0],ox:ox+d.shape[1]]=d[:full.shape[0]-oy,:full.shape[1]-ox];return full[:n,:n]
    for i in range(80):
        F=fr(S,i)
        if (F[...,3]>128).sum()<400 or not HB[h][i]:res.append(None);continue
        a=F[...,3:]/255.;I=cv2.copyMakeBorder((F[...,:3]*a+np.array([255,0,255])*(1-a)).astype(np.float32),72,72,72,72,cv2.BORDER_CONSTANT,value=(255,0,255));J=h2(I);C=[]
        for tf,th in zip(TF,TH):
            m=sc(J,tf,200)*.55+sc(J,th,200)*.45;Y,X=np.unravel_index(np.argmin(m),m.shape);C.append((float(m[Y,X])*(1+abs(tf[0]-HB[h][i][2])*.002),int(X)*2,int(Y)*2,tf[0]))
        C.sort();best=None
        for v0,X0,Y0_,r0 in C[:2]:
            for r in R2:
                if abs(r-r0)>7:continue
                w=[]
                for t in(F2[r],H2[r]):
                    _,q,k,hx,hy=t;hx,hy=int(hx),int(hy);y,x=Y0_-hy-5,X0-hx-5;pt,pl=max(0,-y),max(0,-x);W=I[max(0,y):y+q.shape[0]+11,max(0,x):x+q.shape[1]+11];W=cv2.copyMakeBorder(W,pt,q.shape[0]+11-W.shape[0]-pt,pl,q.shape[1]+11-W.shape[1]-pl,cv2.BORDER_CONSTANT,value=(255,0,255));w.append(cv2.matchTemplate(W,q,cv2.TM_SQDIFF,mask=np.dstack([k]*3))/k.sum()/3)
                m=w[0]*.55+w[1]*.45;Y,X=np.unravel_index(np.argmin(m),m.shape);v=float(m[Y,X])
                if best is None or v<best[0]:best=(v,X0-5+int(X)-72,Y0_-5+int(Y)-72,r)
        res.append([best[1],best[2],best[3],round(best[0])])
    return res
if __name__=='__main__':
    with ProcessPoolExecutor(2) as ex:R=list(ex.map(job,range(15)))
    json.dump({'R':R,'EY':EY},open('trk.json','w'))
    for h,r in enumerate(R):print(h,'bad',[(i,x) for i,x in enumerate(r) if x and x[3]>4500])
