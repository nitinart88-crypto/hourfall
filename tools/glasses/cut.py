import numpy as np,cv2,json
from PIL import Image,ImageDraw
A=Image.open('/mnt/user-data/uploads/462b10db-image.png').convert('RGBA');a=np.asarray(A).copy()
n,l,s,c=cv2.connectedComponentsWithStats((a[...,3]>100).astype(np.uint8))
D=[((55,173,514,187),(205,421,264),'#e0a81c'),((667,187,536,156),(812,1060,285),'#3a2f78'),((77,538,470,190),(193,437,625),'#e0a81c'),((672,525,531,196),(820,1055,640),'#e0a81c'),((69,898,491,212),(194,434,1005),'#8a4a1c'),((651,897,572,188),(838,1035,1016),'#e0a81c')]
OUT=[];SP=100 # ระยะระหว่างเลนส์ในแผ่น
def run():
    for (x,y,w,h),(l1,l2,cy),col in D:
        k=[i for i in range(1,n) if tuple(s[i][:4])==(x,y,w,h)][0];q=a.copy();q[l!=k]=0;q[...,3]=np.where(q[...,3]>100,255,0);R=q[y:y+h,x:x+w]
        # ขอบไกลหดตามมุมเฉียง
        cut=l2-x;L,Rr=R[:,:cut],R[:,cut:];Rr=cv2.resize(Rr,(round(Rr.shape[1]*.66),h),interpolation=cv2.INTER_AREA);R=np.concatenate([L,Rr],1)
        pad=70;C=Image.new('RGBA',(R.shape[1]+pad,h));d=ImageDraw.Draw(C);ay=cy-y-14
        if w!=572:d.rectangle((0,ay-13,pad+60,ay+13),fill='#140c1c');d.rectangle((8,ay-6,pad+60,ay+5),fill=col)
        C.alpha_composite(Image.fromarray(R),(pad,0));f=SP/(l2-l1);p=np.asarray(C).astype(np.float32);al=p[...,3:]/255;p=np.dstack([p[...,:3]*al,p[...,3]]);W,H=round(C.width*f),round(h*f);p=cv2.resize(p,(W,H),interpolation=cv2.INTER_AREA);p=np.dstack([(p[...,:3]/np.maximum(p[...,3:]/255,1/255)).clip(0,255),p[...,3]]).astype(np.uint8)
        OUT.append((Image.fromarray(p),[W,H,round((pad+l1-x)*f+SP/2),round((cy-y)*f)]))
    return OUT
if __name__=='__main__':
    o=run();cw,ch=max(b[0] for _,b in o)+4,max(b[1] for _,b in o)+4;print(cw,ch,[b for _,b in o]);S=Image.new('RGBA',(cw*3,ch*2))
    for i,(m,b) in enumerate(o):S.paste(m,(i%3*cw,i//3*ch))
    S.save('g.png');S.save('/home/claude/hourfall/public/garden/fashion/glasses.webp',lossless=True)
