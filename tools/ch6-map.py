# แผนที่บทที่ 6 จากภาพของผู้เล่น (เส้นจุดทองอยู่ในภาพแล้ว): ย่อทั้งภาพลงช่องซ้าย เติมฟ้า/เมฆขอบบนล่าง แล้ววางวงด่านและแผงเดิม
import sys,json,re,numpy as np,cv2
from PIL import Image,ImageDraw,ImageFilter
R0='/home/claude/hourfall/';P=R0+'public/assets/story/';s=open(R0+'tools/maps-ch345.py').read()
exec(compile(s[:s.index('def spline')],'x','exec')) # A ui W H N B จากเครื่องมือเดิม
src=Image.open(sys.argv[1]).convert('RGB');src.save(R0+'tools/src/ch6/map6.webp',quality=95)
KX,KY,Y0=1131/1672,.74,110;w,h=1696,round(941*KY*1.5);y0=round(Y0*1.5)
art=src.resize((w,h),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,40,2));L=Image.new('RGB',(W,H));a_=np.asarray(art)
bd=cv2.copyMakeBorder(a_,y0,H-y0-h,0,W-w,cv2.BORDER_REFLECT_101);bl=cv2.GaussianBlur(bd,(0,0),16).astype(np.float32)
t=np.clip((np.arange(H)-(y0+h-60))/(H-y0-h+60),0,1)[:,None,None];bl=bl*(1-.7*t)+np.array([44,24,84])*.7*t;L=Image.fromarray(bl.astype(np.uint8))
n_,l_,s_,_c=cv2.connectedComponentsWithStats((ui[...,0]>.05).astype(np.uint8));ui=ui*np.isin(l_,[k for k in range(1,n_) if s_[k,4]>9000])[...,None] # ตัดเศษขาวเหนือแถบดาว
m=np.ones((h,w),np.float32);r=np.linspace(0,1,46);m[:46]*=r[:,None];m[-46:]*=r[::-1][:,None];L.paste(art,(0,y0),Image.fromarray((m*255).astype(np.uint8)))
f=lambda p:[round(p[0]*KX),round(Y0+p[1]*KY)]
S=[f(p) for p in[(277,793),(776,740),(1260,693),(1436,489),(1029,512),(646,512),(355,455),(645,307),(1047,266),(1441,235)]]
T=[[(365,782),(430,787),(510,790),(590,775),(650,752),(695,742)],[(855,737),(950,742),(1050,740),(1130,715),(1185,693)],[(1335,678),(1420,650),(1490,600),(1520,545),(1500,505)],[(1370,482),(1300,492),(1220,512),(1100,507)],[(958,508),(880,522),(800,525),(715,513)],[(577,508),(500,505),(420,473)],[(400,420),(430,380),(480,330),(575,308)],[(715,303),(800,302),(890,285),(980,268)],[(1115,263),(1200,268),(1290,262),(1375,243)]]
T={str(i):[f(p) for p in q] for i,q in enumerate(T)}
sh=Image.new('L',(W,H))
for i,(x,y) in enumerate(S):
    g=(B if i==9 else N).getchannel('A');sh.paste(200,(int(x*1.5)-g.width//2,int(y*1.5)-g.height//2+7),g)
L=Image.composite(Image.new('RGB',(W,H),'#120a26'),L,sh.filter(ImageFilter.GaussianBlur(7)))
for i,(x,y) in enumerate(S):
    g=B if i==9 else N;L.paste(g,(int(x*1.5)-g.width//2,int(y*1.5)-g.height//2),g)
Z=Image.fromarray((np.asarray(A)*ui+np.asarray(L)*(1-ui)).astype(np.uint8));x,y,w,h=1724,156,740,308;t=src.crop((0,0,1672,round(1672*h/w))).resize((w,h),Image.LANCZOS);m=Image.new('L',(w,h));c=20;ImageDraw.Draw(m).polygon([(c,0),(w-c,0),(w,c),(w,h-c),(w-c,h),(c,h),(0,h-c),(0,c)],fill=255);Z.paste(t,(x,y),m)
Z.save(P+'map6.webp',quality=92,method=6)
j=R0+'public/js/adventure.js';q=open(j,encoding='utf8').read();v='"6":'+json.dumps([S,T],separators=(',',':'))
i=q.find(',"6":[[[') # บทที่ 6 (ไม่ใช่เส้นทางที่ 6 ของบทอื่น)
q=q[:i]+','+v+'}'+q[q.index('\n',i):] if i>0 else q.replace('[855,336]]}]}','[855,336]]}],'+v+'}',1)
q=q.replace("mapA=()=>n<=30||n>150&&n<=180,","mapA=()=>n<=30,");open(j,'w',encoding='utf8').write(q)
