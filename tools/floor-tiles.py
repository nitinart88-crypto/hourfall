# ใส่ลายแผ่นหิน/ไม้ให้พื้นสนามรบบท 1-5 (s01-s50) ที่เรียบจนดูเหมือนผิวน้ำ · ดึงเฉพาะรายละเอียด (high-pass) จาก s58 หิน / s53 ไม้ · python3 tools/floor-tiles.py  (อ่านต้นฉบับจาก git 49b5014 เสมอ รันซ้ำได้)
import os,io,subprocess,numpy as np,cv2
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));A='public/assets/story/arena/'
HZ=[85,92,86,80,89,83,90,92,83,88,104,87,86,87,98,103,101,90,93,94,93,82,83,86,79,90,104,86,87,94,91,92,83,89,90,103,90,101,88,80,80,98,86,87,90,105,87,85,88,83] # เส้นขอบพื้น (จากสูง 240)
WOOD={13,14,24,29,43,47}
def detail(k,top):
    a=cv2.cvtColor(np.asarray(Image.open(f'{R}/{A}s{k}.webp').convert('RGB')),cv2.COLOR_RGB2GRAY).astype(np.float32)[int(top*800):]
    return (a-cv2.GaussianBlur(a,(0,0),16))/np.maximum(cv2.GaussianBlur(a,(0,0),16),24) # สัดส่วนมืด-สว่างเทียบรอบข้าง
D=[detail(58,.42),detail(53,.42)]
for n,h in enumerate(HZ,1):
    a=np.asarray(Image.open(io.BytesIO(subprocess.check_output(['git','-C',R,'show',f'49b5014:{A}s{n:02d}.webp']))).convert('RGB')).astype(np.float32);y0=round(h/240*800)+3;w=n in WOOD
    d=cv2.resize(D[w],(1600,800-y0),interpolation=cv2.INTER_CUBIC);d=d[:,::-1] if n%2 else d
    f=np.clip(np.arange(800-y0)/70,0,1)[:,None];d=np.clip(d*(1.15 if w else 1.5),-.5,.4)*f;b=a[y0:];b=b*(1+d[...,None])+np.minimum(d,0)[...,None]*14
    a=a.copy();a[y0:]=b;Image.fromarray(a.clip(0,255).astype(np.uint8)).save(f'{R}/{A}s{n:02d}.webp',quality=87,method=5)
