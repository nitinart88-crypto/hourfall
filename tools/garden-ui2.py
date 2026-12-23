# ตัดหน้าจัดทีม / ข้อมูลฮีโร่ / ลองสกิล: python3 tools/garden-ui2.py team.png info.png try.png
import sys,os
import numpy as np,cv2
from PIL import Image
T,I,Y=[np.asarray(Image.open(p).convert('RGB')) for p in sys.argv[1:4]];O='public/garden/ui/'
def key(a,box,sky,pad=6):
    x0,y0,x1,y1=box;c=a[y0-pad:y1+pad,x0-pad:x1+pad].copy();r,g,b=[c[...,i].astype(int) for i in range(3)]
    out=((b-r>10)&(b>140)) if sky else (np.maximum(np.maximum(r,g),b)<150)
    n,l=cv2.connectedComponents(out.astype('uint8'),connectivity=4);e=set(l[0])|set(l[-1])|set(l[:,0])|set(l[:,-1]);e.discard(0)
    m=~np.isin(l,list(e));n,l,s,_=cv2.connectedComponentsWithStats(m.astype('uint8'));k=1+np.argmax(s[1:,4]);m=(l==k).astype('uint8')*255
    m=cv2.erode(m,np.ones((3,3)));m=cv2.GaussianBlur(m,(3,3),0);return np.dstack([c,m])
def wipe(im,rects,ox,oy,pad=6):
    for x0,y0,x1,y1,*col in rects:
        X0,Y0,X1,Y1=x0-ox+pad,y0-oy+pad,x1-ox+pad,y1-oy+pad
        t=np.array(col[0] if col else im[Y0,X0,:3],float);b=np.array(col[1] if len(col)>1 else (col[0] if col else im[Y1-1,X0,:3]),float);k=np.linspace(0,1,Y1-Y0)[:,None,None];im[Y0:Y1,X0:X1,:3]=t*(1-k)+b*k
    return im
def S(im,n,q=94):Image.fromarray(im).save(O+n+'.webp',quality=q,method=6);print(n,im.shape,os.path.getsize(O+n+'.webp')//1024)
N=(17,13,58)
def flat(im,x0,y0,x1,y1):
    a=im[y0:y1,x0:x1].astype(int);m=(a[...,2]<125)&(a[...,0]<62)&(a[...,1]<62)&(a[...,2]-a[...,0]>14)&(a[...,3]>0);im[y0:y1,x0:x1,:3][m]=N;return im
def clear(im,rects,ox,oy,pad=6):
    for x0,y0,x1,y1 in rects:im[max(0,y0-oy+pad):y1-oy+pad,max(0,x0-ox+pad):x1-ox+pad,3]=0
    return im
b=(158,176,921,777);S(flat(clear(wipe(key(T,b,1),[(184,208,896,732,N),(177,296,190,454,N)],*b[:2]),[(922,100,940,800)],*b[:2]),20,20,755,593),'team-panel')
b=(164,71,1517,163);h=key(T,b,1);S(h,'team-head')
b=(940,164,1209,242);S(key(T,b,1),'team-name')
b=(1218,208,1518,274);S(wipe(key(T,b,1),[(1229,217,1507,265,N)],*b[:2])[:73],'team-skill')
b=(933,499,1519,641);S(flat(clear(wipe(key(T,b,1),[(952,531,1501,631,N)],*b[:2]),[(900,480,1600,501)],*b[:2]),8,8,590,146),'team-squad')
b=(935,645,1513,702);S(wipe(key(T,b,1),[(960,654,1010,692)],*b[:2]),'team-tip')
b=(411,717,1261,833);S(key(Y,b,0),'btn-go')
b=(148,6,1518,876);f=wipe(key(Y,b,0),[(366,190,1308,254,N),(212,268,1463,474,N),(212,474,1308,692,N),(404,706,1268,838,N)],*b[:2]);S(flat(f,40,110,1345,850),'try-frame')
b=(98,6,1577,912);f=key(I,b,0)
f=clear(f,[(186,204,1492,776),(290,770,1376,868),(268,118,1405,208),(186,132,268,208),(1405,132,1490,208),(148,204,196,780),(1476,210,1526,772),(160,770,196,816),(196,770,292,842),(1376,770,1490,838),(1488,768,1526,800),(224,836,300,864),(1370,836,1424,864)],*b[:2]);f=flat(f,40,100,1450,880);S(f,'info-frame')
# พื้นหลังไม่มี UI
bg=T.copy();m=np.zeros(bg.shape[:2],'uint8')
for x0,y0,x1,y1 in((158,66,1524,168),(150,168,930,784),(918,158,1526,806)):m[y0:y1,x0:x1]=255
q=bg.astype(int);ok=(q[...,2]>195)&(q[...,0]<150)&(q[...,2]-q[...,0]>90)
col=np.array([q[y][ok[y]].mean(0) if ok[y].sum()>20 else (np.nan,)*3 for y in range(941)]);g=~np.isnan(col[:,0]);col=np.stack([np.interp(np.arange(941),np.where(g)[0],col[g,i]) for i in range(3)],1);col=cv2.GaussianBlur(col,(1,0),0,sigmaY=30) if 0 else np.stack([np.convolve(np.pad(col[:,i],40,'edge'),np.ones(81)/81,'valid') for i in range(3)],1)
yy=np.arange(941);col=np.stack([np.polyval(np.polyfit(yy,col[:,i],1),yy) for i in range(3)],1).clip(0,255)
s=np.repeat(col[:,None],1672,1);a=(cv2.GaussianBlur(cv2.erode(m,np.ones((41,41))),(0,0),16)/255.)[...,None];a=np.maximum(a,(cv2.erode(m,np.ones((3,3)))/255.)[...,None]*0);a=np.clip(cv2.GaussianBlur(m,(0,0),6)/255.*1.9,0,1)[...,None]
S((bg*(1-a)+s*a).astype('uint8'),'garden-bg',90)
