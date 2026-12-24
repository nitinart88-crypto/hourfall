// ออร่าแฟชั่น · แต่งตัวอย่างเดียว ไม่มีผลกับค่าสถานะ · ใช้ร่วมกันทุกโหมดของสวน (โหลดก่อน wings.js)
// AU.back ก่อนวาดปีกและตัวฮีโร่ · AU.front หลังวาดตัวฮีโร่ (ครึ่งหน้าของวงพื้นอยู่หน้าเท้า)
const AU=(()=>{
const NAME=['ออร่าเทวาทองคำ','ออร่าฟีนิกซ์','ออร่าอสนีม่วง','ออร่าพงไพร','ออร่าเหมันต์','ออร่าซากุระ']
const COL=[['#fff6c8','#ffc83a'],['#ffe27a','#ff5a1e'],['#f3d8ff','#a04dff'],['#d8ff8a','#3fd95f'],['#ffffff','#5fc0ff'],['#ffe3ee','#ff7fb4']],LEAF=[0,0,0,1,0,1],JIT=[0,.6,1.6,0,0,0]
// ในแผ่น ช่องละ CW×CH · RY เส้นกลางวงพื้นของแต่ละแบบ · SZ ขนาดเทียบกับตัวฮีโร่
const CW=424,CH=468,RY=[413,416,413,409,403,414],SZ=.82,SY=.7,ST=13
const im=new Image();im.src='fashion/auras.webp?v=1'
const KEY='hf-garden-aura';let D=Array(15).fill(0);try{const d=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(d))D=D.map((_,i)=>d[i]>0&&d[i]<7?d[i]|0:0)}catch(e){}
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,TAU=Math.PI*2,mix=(a,b,q)=>a+(b-a)*q
function setup(g,q,x,y,K){const m=K*q.s;g.translate(x,y-3*K/.31);g.scale(m*SZ,m*SY);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'}
// ตัดเป็นแถบแนวนอน ฐานอยู่กับที่ ปลายเปลวพลิ้วและเอนตามหลังตอนวิ่ง
const off=(q,w,u)=>Math.sin(q.ph-u*4.2)*q.a*u+q.ln*u*u+(JIT[w]&&!calm?Math.sin(q.ph*7+u*40)*JIT[w]*u:0)
// วาดลงผืนพักเป็นพิกเซลเต็มก่อน แล้วค่อยย่อทีเดียว รอยต่อระหว่างแถบจึงไม่เห็น
let f0=0,fn=0;const PD=48,tc=document.createElement('canvas'),c2=tc.getContext('2d');tc.width=CW+PD*2;tc.height=CH
function rows(q,w,y0,y1){const sx=w%3*CW,sy=(w/3|0)*CH,R=RY[w];for(let Y=y0;Y<y1;Y+=ST){const h=Math.min(ST,CH-Y),u=Math.max(0,(R-14-Y)/R);c2.drawImage(im,sx,sy+Y,CW,h,PD+off(q,w,u),Y,CW,h)}}
function back(g,o,id,x,y,f,K=.31,skill,vx=0){if(!(id>0)||!im.naturalWidth)return;const w=id-1,n=performance.now(),q=o.au||={t:n,ph:Math.random()*TAU,s:1,a:5,ln:0,gl:0,sk:0,fl:[],e:0};let dt=Math.min(.05,(n-q.t)/1000);q.t=n;if(o.fz>0)dt=0
 const e=1-Math.exp(-dt*9),run=Math.min(1,Math.abs(vx)/170);q.ph=(q.ph+dt*(calm?.8:2+run*2+q.gl*4))%(TAU*1000)
 if(skill&&!q.sk&&!calm)for(let i=0;i<8;i++)spark(q,1);q.sk=!!skill
 q.a=mix(q.a,(calm?1.5:5)+run*4+(skill?4:0),e);q.ln=mix(q.ln,calm?0:-Math.sign(vx)*run*26,e);q.gl=mix(q.gl,skill?1:0,e);q.s=mix(q.s,skill?1.1:1+.012*Math.sin(q.ph*.5),e)
 // เฟรมเดียวกันมีออร่าเกิน 4 คน คนถัดไปวาดแบบเบา (เอนทั้งภาพแทนการตัดแถบ) กันเครื่องช้า
 const Y1=Math.ceil(RY[w]/ST)*ST,lite=(fn=n-f0>9?(f0=n,1):fn+1)>4;if(!lite){c2.globalCompositeOperation='source-over';c2.globalAlpha=1;c2.clearRect(0,0,tc.width,CH);rows(q,w,0,Y1)
 // แถบแสงวิ่งขึ้นตามเปลว
 if(!calm){c2.globalCompositeOperation='lighter';const c=RY[w]*(1-(q.ph*.11)%1);for(let i=-3;i<4;i++){const Y=(Math.floor(c/ST)+i)*ST;if(Y<0||Y>=RY[w])continue;c2.globalAlpha=.42*(1-Math.abs(i)/4);rows(q,w,Y,Y+ST)}}}
 const A=g.globalAlpha;g.save();setup(g,q,x,y,K);if(lite)g.transform(1,0,-(q.ln+Math.sin(q.ph-2)*q.a)/RY[w],1,0,0);const put=()=>lite?g.drawImage(im,w%3*CW,(w/3|0)*CH,CW,Y1,-CW/2,-RY[w],CW,Y1):g.drawImage(tc,0,0,tc.width,Y1,-CW/2-PD,-RY[w],tc.width,Y1);g.globalAlpha=A*.92;put()
 if(q.gl>.04){g.globalCompositeOperation='lighter';g.globalAlpha=A*q.gl*.3;put();g.globalCompositeOperation='source-over'}
 if(!calm&&dt&&(q.e-=dt)<0){q.e=.34-.16*run;spark(q,0)}
 q.fl=q.fl.filter(d=>(d.t+=dt)<d.l);for(const d of q.fl){const p=d.t/d.l,X=d.x+Math.sin(p*5+d.v*9)*12+q.ln*p,Y=-d.y-p*d.r,R=d.z*(1-p*.4);g.globalAlpha=A*Math.min(1,p*6)*(1-p);g.fillStyle=COL[w][d.v>.5?1:0];g.save();g.translate(X,Y);g.rotate(LEAF[w]?p*4+d.v*6:0);g.beginPath();if(LEAF[w])g.ellipse(0,0,R*1.25,R*.6,0,0,TAU);else{g.moveTo(-R*.6,0);g.lineTo(0,-R);g.lineTo(R*.6,0);g.lineTo(0,R)}g.fill();g.restore()}
 g.restore()}
const spark=(q,b)=>q.fl.push({x:(Math.random()-.5)*300,y:Math.random()*(b?160:90),r:120+Math.random()*(b?260:150),z:6+Math.random()*7,v:Math.random(),t:0,l:.8+Math.random()*.7})
function front(g,o,id,x,y,K=.31){const q=o.au;if(!(id>0)||!q||!im.naturalWidth)return;const w=id-1,A=g.globalAlpha,Y=Math.ceil(RY[w]/ST)*ST,h=CH-Y;g.save();setup(g,q,x,y,K);g.globalAlpha=A*.9;g.drawImage(im,w%3*CW,(w/3|0)*CH+Y,CW,h,-CW/2,Y-RY[w],CW,h);g.globalCompositeOperation='lighter';g.globalAlpha=A*(.16+.14*Math.sin(q.ph*1.4)+.25*q.gl);g.drawImage(im,w%3*CW,(w/3|0)*CH+Y,CW,h,-CW/2,Y-RY[w],CW,h);g.restore()}
return{NAME,back,front,of:h=>D[h]||0,set(h,id){D[h]=id;try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}WG.onset?.()},code:()=>D.join(''),read:(c,h)=>typeof c==='string'&&/^[0-6]{45}$/.test(c)?+c[30+h]:0}
})()
