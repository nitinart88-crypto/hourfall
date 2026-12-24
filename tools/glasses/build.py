import json,math,numpy as np,ov,cut
from PIL import Image
T=ov.T;DY={8:2,11:2,13:1.5,14:1};B=[b for _,b in cut.run()]
t=[[v for r in T['R'][h] for v in ((r[0],round(r[1]+DY.get(h,0),1),r[2]) if r else (0,0,0))] for h in range(15)]
S=[round(math.hypot(e[2]-e[0],e[3]-e[1])/100*1.1,4) for e in T['EY']]
PW,PH=68,44;L=ov.L;n=len(L);C=Image.new('RGBA',(72*8,48*math.ceil(n/8)));O={}
for j,(h,i) in enumerate(L):
    F,o=ov.auto(h,i);r=T['R'][h][i];q=F.copy();q[...,3]=np.where(o>0,q[...,3],0);x,y=r[0]-40,r[1]-22;C.paste(Image.fromarray(q).crop((x,y,x+PW,y+PH)),(j%8*72+2,j//8*48+2));O[h*80+i]=[j,x,y]
C.save('/home/claude/hourfall/public/garden/fashion/glasses-over.webp',lossless=True)
js='''// แว่นแฟชั่น · แต่งตัวอย่างเดียว ไม่มีผลกับค่าสถานะ · ใช้ร่วมกันทุกโหมดของสวน (โหลดก่อน wings.js)
// GL.draw หลังวาดตัวฮีโร่ · จุดกลางระหว่างตาของทุกเฟรมมาจากภาพท่าทางจริง (เฟรมละ x, y, มุมเอียงหัว) · เฟรมที่แขนหรืออาวุธบังหน้า วาดส่วนนั้นทับแว่นอีกที
const GL=(()=>{
const NAME=['แว่นเฟืองเวลา','แว่นดำเขี้ยวทอง','แว่นหัวใจทับทิม','แว่นตาแมวอเมทิสต์','แว่นช่างจักรกล','แว่นปีกเทวา']
// ขนาดในแผ่น (ช่องละ 297×99): กว้าง สูง จุดกลางระหว่างเลนส์ x y · SZ ขนาดตามระยะตาของฮีโร่แต่ละตัว
const BOX=__B__,SZ=__S__
const T=__T__
const OV=__O__
const im=new Image(),ov=new Image();im.src='fashion/glasses.webp?v=1';ov.src='fashion/glasses-over.webp?v=1'
const KEY='hf-garden-glass';let D=Array(15).fill(0);try{const d=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(d))D=D.map((_,i)=>d[i]>0&&d[i]<7?d[i]|0:0)}catch(e){}
function draw(g,id,h,fr,x,y,f,K=.31){if(!(id>0)||!im.naturalWidth||!T[h])return;const w=id-1,B=BOX[w],i=fr*3,c=T[h];if(!c[i])return
 g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.translate(x,y);g.scale(f*K,K);g.translate(-120,-240)
 g.save();g.translate(c[i],c[i+1]);g.rotate(c[i+2]*Math.PI/180);g.scale(SZ[h],SZ[h]);g.drawImage(im,w%3*297,(w/3|0)*99,B[0],B[1],-B[2],-B[3],B[0],B[1]);g.restore()
 const o=OV[h*80+fr];if(o&&ov.naturalWidth)g.drawImage(ov,o[0]%8*72+2,(o[0]/8|0)*48+2,68,44,o[1],o[2],68,44);g.restore()}
return{NAME,draw,of:h=>D[h]||0,set(h,id){D[h]=id;try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}WG.onset?.()},code:()=>D.join(''),read:(c,h)=>typeof c==='string'&&/^[0-6]{30}$/.test(c)?+c[15+h]:0}
})()
'''
d=lambda v:json.dumps(v,separators=(',',':'))
for k,v in(('__B__',B),('__S__',S),('__T__',t),('__O__',O)):js=js.replace(k,d(v))
open('/home/claude/hourfall/public/garden/glasses.js','w',encoding='utf8').write(js)
