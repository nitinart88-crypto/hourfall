# แพ็กภาพหน้าอุปกรณ์สวน: ไอเทม (ช่อง 192 · 8 ชนิด × 3 ขั้น) ฮีโร่ยืน ฉาก กรอบ
import sys,colorsys,shutil
import numpy as np
from PIL import Image
L='/home/claude/loop/px/';O='/home/claude/hourfall/public/garden/gear/';A='/home/claude/hourfall/public/assets/heroes/'
moon=Image.open(L+'items2.png').convert('RGBA').resize((8*192,192),Image.LANCZOS)
def tone(im,t):
    a=np.asarray(im).astype(np.float32)/255;r,g,b=a[...,0],a[...,1],a[...,2];mx=a[...,:3].max(-1);mn=a[...,:3].min(-1);s=(mx-mn)/np.maximum(mx,1e-3)
    blue=(b>=r)&(b>=g);v=mx[...,None];dark=mx<.3
    gold=(r>g)&(g>b)&(s>.35)
    o=a[...,:3].copy()
    if t==0:  # ทองแดง: เงิน→ทองแดง น้ำเงิน→เขียว ทอง→ทองเหลืองหม่น
        o=np.where((blue&(s<.38))[...,None],v*np.array([.93,.62,.42]),o);o=np.where((blue&(s>=.38)&~dark)[...,None],v*np.array([.34,.62,.36]),o);o=np.where(gold[...,None],a[...,:3]*np.array([.86,.76,.7]),o)
    else:     # ออบซิเดียน: เงิน→ดำม่วง น้ำเงิน→แดงเข้ม ทองสว่างขึ้น
        o=np.where((blue&(s<.38))[...,None],np.clip(v**1.7*np.array([.5,.42,.56]),0,1),o);o=np.where((blue&(s>=.38)&~dark)[...,None],v*np.array([.95,.12,.2]),o);o=np.where(gold[...,None],np.clip(a[...,:3]*1.08,0,1),o)
    return Image.fromarray((np.dstack([o,a[...,3]])*255).clip(0,255).astype(np.uint8))
sh=Image.new('RGBA',(1536,576))
for t,im in enumerate([tone(moon,0),moon,tone(moon,2)]):sh.paste(im,(0,t*192))
sh.save(O+'items.webp',quality=92,method=6)
N='kiran mava oren lumi tev veyra bron nima roux sile ashen tala pico senna voss'.split()
h=Image.new('RGBA',(1536,15*256))
for i,n in enumerate(N):h.paste(Image.open(A+f'body-{i+1:02d}-{n}-hd.webp').convert('RGBA').crop((0,0,1536,256)),(0,i*256))
h.save(O+'heroes.webp',lossless=True,method=6)
Image.open(L+'stage2.png').resize((916,1099),Image.LANCZOS).save(O+'stage.webp',quality=90,method=6)
Image.open(L+'bg.png').save(O+'bg.png')
for n in'panel stagef slot slotg sloton btn title'.split():shutil.copy(L+n+'.png',O+n+'.png')
