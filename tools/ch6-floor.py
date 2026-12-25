# เลื่อนเส้นขอบพื้นของสนามรบบทที่ 6 ขึ้น ให้แถวหลัง (เท้าอยู่ที่ 236/480) ยืนบนพื้นจริง ไม่ลอยบนท้องฟ้า · python3 tools/ch6-floor.py
# ค่า: ช่วง x ที่ใช้ · จุดยึด [แถวต้นฉบับ 0-1, แถวผลลัพธ์ 0-1] ระหว่างจุดยึดยืด/หดเป็นเส้นตรง (เส้นกระเบื้องยังตรง) · ต้นฉบับ tools/src/ch6
import os,sys,numpy as np,cv2
from PIL import Image,ImageFilter
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));T=.405
C={51:(0,.8,[(.24,0),(.63,.42),(1,1)]),53:(0,1,[(.22,0),(.69,T),(1,1)]),54:(0,1,[(.18,0),(.70,T),(1,1)]),55:(0,1,[(.28,0),(.825,.45),(1,1)]),
 56:(0,1,[(.17,0),(.645,T),(1,1)]),57:(0,1,[(.2,0),(.70,.42),(1,1)]),58:(0,1,[(.2,0),(.70,T),(1,1)]),59:(0,1,[(.14,0),(.43,.25),(.728,T),(1,1)]),60:(0,1,[(.14,0),(.69,T),(1,1)])}
for k,(x0,x1,P) in C.items():
    a=np.asarray(Image.open(f'{R}/tools/src/ch6/s{k}.webp').convert('RGB'));h,w=a.shape[:2];y=(np.arange(1600)+.5)/1600
    ys=np.interp(y,[p[1] for p in P],[p[0] for p in P])*h-.5;xs=(x0+(np.arange(3200)+.5)/3200*(x1-x0))*w-.5
    mx,my=np.meshgrid(xs.astype(np.float32),ys.astype(np.float32));b=cv2.resize(cv2.remap(a,mx,my,cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE),(1600,800),interpolation=cv2.INTER_AREA) # วาด 2 เท่าแล้วย่อ
    Image.fromarray(b).filter(ImageFilter.UnsharpMask(1.6,70,2)).save(f'{R}/public/assets/story/arena/s{k}.webp',quality=90,method=6)
