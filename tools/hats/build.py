import json,math,fit,ov,numpy as np
from PIL import Image
G=fit.hats();cw=max(g[1] for g in G)+4;ch=max(g[2] for g in G)+4;S=Image.new('RGBA',(cw*3,ch*2))
for i,g in enumerate(G):S.paste(g[0],(i%3*cw+2,i//3*ch+2))
D='/home/claude/hourfall/public/garden/';S.save(D+'fashion/hats.webp',lossless=True)
R=fit.T['R'];t=[];sz=[]
for h in range(15):
    q=[]
    for i in range(80):
        if R[h][i]:x,y,a,s=fit.anchor(h,i);q+=[round(x),round(y),round(a)];
        else:q+=[0,0,0]
    t.append(q);sz.append(round(fit.HD[h][2]/fit.S,4))
O={};L=[];C=None
for h,i in ov.L:
    F,o=ov.auto(h,i)
    if o.sum()>60:L.append((h,i,F,o))
C=Image.new('RGBA',(132*7,106*math.ceil(len(L)/7)))
for j,(h,i,F,o) in enumerate(L):
    x,y,_,_=fit.anchor(h,i);x0,y0=round(x)-64,round(y)-67;q=F.copy();q[...,3]=np.where(o>0,q[...,3],0);z=Image.new('RGBA',(128,102));z.paste(Image.fromarray(q),(-x0,-y0));C.paste(z,(j%7*132+2,j//7*106+2));O[h*80+i]=[j,x0,y0]
C.save(D+'fashion/hats-over.webp',lossless=True)
js='''// หมวกแฟชั่น · แต่งตัวอย่างเดียว ไม่มีผลกับค่าสถานะ · ใช้ร่วมกันทุกโหมดของสวน (โหลดก่อน wings.js)
// HT.draw หลังวาดตัวฮีโร่ · ยอดศีรษะของทุกเฟรมมาจากภาพท่าทางจริง (เฟรมละ x, y, มุมเอียงหัว) · เฟรมที่แขนหรืออาวุธอยู่หน้าศีรษะ วาดส่วนนั้นทับหมวกอีกที
const HT=(()=>{
const NAME=['วงแหวนเทวา','เขาปีศาจเพลิง','มงกุฎราชันกาล','หูแมวกระดิ่ง','หมวกนักเดินทางเวลา','จันทราดารา']
// ในแผ่น ช่องละ CW×CH: กว้าง สูง จุดยึดยอดศีรษะ x y · SZ ตามความกว้างหัวของฮีโร่แต่ละตัว
const CW=__W__,CH=__H__,BOX=__B__,SZ=__S__
const T=__T__
const OV=__O__
const im=new Image(),ov=new Image();im.src='fashion/hats.webp?v=1';ov.src='fashion/hats-over.webp?v=1'
const KEY='hf-garden-hat';let D=Array(15).fill(0);try{const d=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(d))D=D.map((_,i)=>d[i]>0&&d[i]<7?d[i]|0:0)}catch(e){}
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches
function draw(g,id,h,fr,x,y,f,K=.31){if(!(id>0)||!im.naturalWidth||!T[h])return;const w=id-1,B=BOX[w],i=fr*3,c=T[h];if(!c[i])return
 g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.translate(x,y);g.scale(f*K,K);g.translate(-120,-240)
 g.save();g.translate(c[i],c[i+1]+(w===0&&!calm?Math.sin(performance.now()/420+h)*1.6-1:0));g.rotate(c[i+2]*Math.PI/180);g.scale(SZ[h],SZ[h]);g.drawImage(im,w%3*CW+2,(w/3|0)*CH+2,B[0],B[1],-B[2],-B[3],B[0],B[1]);g.restore()
 const o=OV[h*80+fr];if(o&&ov.naturalWidth)g.drawImage(ov,o[0]%7*132+2,(o[0]/7|0)*106+2,128,102,o[1],o[2],128,102);g.restore()}
return{NAME,LIFT:[0,8,6,5,3,11,5],draw,of:h=>D[h]||0,set(h,id){D[h]=id;try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}WG.onset?.()},code:()=>D.join(''),read:(c,h)=>typeof c==='string'&&/^[0-6]{60}$/.test(c)?+c[45+h]:0}
})()
'''
d=lambda v:json.dumps(v,separators=(',',':'))
for k,v in(('__W__',cw),('__H__',ch),('__B__',[g[1:] for g in G]),('__S__',sz),('__T__',t),('__O__',O)):js=js.replace(k,d(v))
open(D+'hats.js','w',encoding='utf8').write(js);print(cw,ch,len(L))
