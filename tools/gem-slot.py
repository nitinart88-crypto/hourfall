# กรอบอุปกรณ์ + ป้ายชื่อแบบโปร่งใส (ตัดจากภาพหน้าฝัง) วางทับฮีโร่ได้ → public/assets/gem/slot.webp · ช่อง 138x166 เริ่มที่ (484,186)
import sys,numpy as np
from PIL import Image,ImageDraw
a=Image.open(sys.argv[1]).convert('RGB').crop((484,186,622,352));U=6
m=Image.new('L',(138*U,166*U),0);d=ImageDraw.Draw(m)
P=lambda pts:d.polygon([(x*U,y*U) for x,y in pts],fill=255)
P([(19,2),(119,2),(127,10),(127,112),(119,120),(19,120),(11,112),(11,10)])
d.ellipse((48.5*U,92*U,88.5*U,132.5*U),fill=255)
P([(8,134),(130,134),(137,142),(137,156),(130,163),(8,163),(1,156),(1,142)])
a.putalpha(m.resize((138,166),Image.LANCZOS));a.save('public/assets/gem/slot.webp',quality=94,alpha_quality=100,method=6)
W=Image.new('RGB',(138*5,166*5),(255,0,120));b=a.resize(W.size,3);W.paste(b,(0,0),b);W.save('/tmp/c3/sl.png')
