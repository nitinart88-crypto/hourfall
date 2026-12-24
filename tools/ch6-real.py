# วางภาพจริงของผู้เล่นในบทที่ 6: python3 tools/ch6-real.py 51=ไฟล์ 52=ไฟล์ ... · เก็บต้นฉบับใน tools/src/ch6
import sys,os
from PIL import Image,ImageFilter
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));P=R+'/public/assets/';S=R+'/tools/src/ch6';os.makedirs(S,exist_ok=True)
TOP={'53':1,'56':1,'59':1,'54':1,'55':1,'58':1,'60':1} # ตำแหน่งตัดภาพสนามรบ 2:1 (0 = ชิดบน 1 = ชิดล่าง) ค่าปกติ .5
for a in sys.argv[1:]:
    k,f=a.split('=',1);im=Image.open(f).convert('RGB');w,h=im.size;im.save(f'{S}/s{k}.webp',quality=95,method=4)
    t=w*9/16;b=(0,(h-t)/2,w,(h+t)/2) if t<=h else ((w-h*16/9)/2,0,(w+h*16/9)/2,h)
    im.resize((1920,1080),Image.LANCZOS,box=b).filter(ImageFilter.UnsharpMask(1.2,45,2)).save(P+f'vn/s{k}.webp',quality=90,method=6)
    y=(h-w/2)*TOP.get(k,.5);im.resize((1600,800),Image.LANCZOS,box=(0,y,w,y+w/2)).save(P+f'story/arena/s{k}.webp',quality=90,method=6)
