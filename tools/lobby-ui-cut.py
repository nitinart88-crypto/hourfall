import cv2,numpy as np
from PIL import Image
im=np.array(Image.open('/tmp/c3/ui-orig.webp').convert('RGBA'));H,W=im.shape[:2];k=1494/1400
a=im[...,3].copy();out=im.copy()
# (x0,y0,x1,y1) ในภาพย่อ 1400, รูปทรงแกนกลางที่แน่ใจว่าเป็นป้าย
B=[((1050,205,1395,326),[('poly',[(1090,240),(1260,235),(1290,215),(1330,215),(1355,245),(1372,250),(1368,305),(1240,312),(1200,305),(1080,300)])]),
   ((1050,328,1395,420),[('poly',[(1078,350),(1180,346),(1300,352),(1362,350),(1345,385),(1320,405),(1200,402),(1075,398)])]),
   ((1070,422,1222,572),[('ell',(1147,497,52,56))]),((1222,422,1370,575),[('ell',(1292,500,52,58))])]
for (x0,y0,x1,y1),shp in B:
    x0,y0,x1,y1=[int(round(v*k)) for v in(x0,y0,x1,y1)];x1=min(x1,W)
    c=im[y0:y1,x0:x1];bgr=cv2.cvtColor(c[...,:3],cv2.COLOR_RGB2BGR)
    m=np.full(c.shape[:2],cv2.GC_PR_BGD,np.uint8)
    core=np.zeros_like(m)
    for t,s in shp:
        if t=='poly':cv2.fillPoly(core,[np.array([[p[0]*k-x0,p[1]*k-y0] for p in s],np.int32)],1)
        else:cv2.ellipse(core,(int(s[0]*k-x0),int(s[1]*k-y0)),(int(s[2]*k),int(s[3]*k)),0,0,360,1,-1)
    near=cv2.dilate(core,np.ones((3,3),np.uint8),iterations=16)
    r,g,b=[c[...,i].astype(int) for i in(0,1,2)]
    sky=((b>165)&(b>=r-6)&(g>120)&(b-r>-10))
    m[near==1]=cv2.GC_PR_FGD;m[(near==1)&sky&(core==0)]=cv2.GC_PR_BGD;m[near==0]=cv2.GC_BGD;m[c[...,3]<20]=cv2.GC_BGD;m[core==1]=cv2.GC_FGD
    cv2.grabCut(bgr,m,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
    f=((m==1)|(m==3)).astype(np.uint8);n,l=cv2.connectedComponents(f);f=(l==l[core==1][0]).astype(np.uint8)
    f=cv2.morphologyEx(f,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8));
    ff=f.copy();h=np.zeros((f.shape[0]+4,f.shape[1]+4),np.uint8);pad=cv2.copyMakeBorder(ff,1,1,1,1,cv2.BORDER_CONSTANT);cv2.floodFill(pad,h,(0,0),2);f=(pad[1:-1,1:-1]!=2).astype(np.float32)
    al=cv2.GaussianBlur(f,(0,0),.8);out[y0:y1,x0:x1,3]=(np.minimum(al,1)*c[...,3]).astype(np.uint8)
# ลบเลข 1 หลัง CHAPTER (เลขจริงใส่ด้วยโค้ด)
x0,y0,x1,y1=[int(v*k) for v in(1211,252,1230,283)];m=np.zeros((H,W),np.uint8);m[y0:y1,x0:x1]=255
rgb=cv2.inpaint(cv2.cvtColor(out[...,:3],cv2.COLOR_RGB2BGR),m,5,cv2.INPAINT_TELEA);out[...,:3]=np.where(m[...,None]>0,cv2.cvtColor(rgb,cv2.COLOR_BGR2RGB),out[...,:3])
# แบนเนอร์บนสุด: ตัดรอยฟ้านอกกรอบ (โค้ดวางป้ายทับอยู่แล้ว)
x0,y0,x1,y1=[int(v*k) for v in(1020,90,1395,203)]
keep=np.zeros((H,W),np.uint8);cv2.rectangle(keep,(int(1043*k),int(99*k)),(int(1374*k),int(192*k)),1,-1);out[y0:y1,x0:x1,3]*=keep[y0:y1,x0:x1]
r=Image.fromarray(out);r.save('assets/bg/city-lobby-ui.webp',quality=92)
w=Image.open('assets/bg/city-lobby-wide.webp').convert('RGB');s=Image.new('RGB',(1500,1010),'#7ab6ee');cr=r.crop((1090,90,1494,620)).resize((808,1060));s.paste(cr,(0,0),cr);o=Image.open('/tmp/c3/ui-orig.webp').crop((1090,90,1494,620)).resize((808,1060));s.paste('#ff00ff',(760,0,1500,1010));s.paste(cr,(730,0),cr);s.save('/tmp/c3/ui2.png')
