// เอฟเฟกต์ภาพจากผู้เล่นในสวน (fx/*.webp ทำโดย tools/garden-handfx.py) · โหลดเฉพาะสกิลที่มีคนใช้ในศึกนั้น
// ชนิด: 0 Slash8 (ดาบสุริยะแยกร่าง) 1 Orbit (ฝูงรัตติกาล) 2 Slash12 (ฟันเหนือเสียง) 3 Slash24 (ผนึกชะตา) 4 Fan (ริบบิ้นห้าสาย)
// ภาพล้วน ๆ ไม่แตะกติกา ถ้ายังโหลดไม่เสร็จ เกมใช้เอฟเฟกต์เดิมแทน
const HandFX=(()=>{
const N=['Slash8','Orbit','Slash12','Slash24','Fan'],V='?v=1',S=.3
// เฟรมที่เริ่มเล่น · เฟรมจบชุด (ก่อนถึงเฟรมนี้เล่นเร็ว rate เท่า) ให้หมัดปิดตรงกับดาเมจในเกม
const RUN=[{st:29,fin:61,rate:1.5},{st:0,fin:65,rate:1},{st:18,fin:73,rate:1},{st:0,fin:97,rate:1}]
let meta=null,want=new Set,L=[]
const img=[],busyL=[]
const small=()=>(navigator.deviceMemory||8)<4
fetch('fx/fx.json'+V).then(r=>r.json()).then(j=>{meta=j;want.forEach(load)}).catch(()=>{})
function load(i){if(!meta||img[i]||busyL[i])return;busyL[i]=1;const n=N[i].toLowerCase()
 fetch('fx/'+n+'.webp'+V).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(async b=>{let m=await createImageBitmap(b),z=1;if(small()&&i<4){const w=m.width>>1,h=m.height>>1,q=await createImageBitmap(m,{resizeWidth:w,resizeHeight:h,resizeQuality:'high'});z=w/m.width;m.close();m=q}if(want.has(i))img[i]={m,z};else m.close();busyL[i]=0}).catch(()=>{setTimeout(()=>busyL[i]=0,4000)})
 fetch('fx/'+n+'.mp3'+V).then(r=>r.arrayBuffer()).then(b=>api.audio?.('hf'+i,b)).catch(()=>{})}
function need(s){want=s;s.forEach(load);img.forEach((o,i)=>{if(o&&!s.has(i)&&!L.some(e=>e.i===i)){o.m.close();img[i]=null}})}
const has=i=>!!(meta&&img[i])
function start(i,x,y,o={}){if(!has(i))return false;if(i<4)L.push({i,x,y,t:0,fr:RUN[i].st,...o});else L.push({i,x,y,t:0,l:.55,...o});return true}
function pop(x,y,a=1){if(has(4)&&L.length<60)L.push({i:5,x,y,t:0,l:.34,a})}
// ชุดฟันที่กำลังเล่นอยู่ตรงนั้น = ไม่ต้องวาดรอยฟันแบบเดิมซ้อน
const busy=(x,y)=>L.some(e=>(e.i===0||e.i===2)&&Math.abs(e.x-x)<200&&Math.abs(e.y-y)<150)
function tick(dt){for(const e of L){e.t+=dt;const R=RUN[e.i],f=e.fo
  if(R){e.fr+=dt*60*(e.fr<R.fin?R.rate:1);if(f&&!f.dead&&e.fr<R.fin+2){const X=f.x,Y=f.y+(e.i===1?0:-34);if(Math.hypot(X-e.x,Y-e.y)<(e.i===1?400:150)){e.x=X;e.y=Y}}
   if(e.i===3&&f&&e.fr<R.fin-5&&(f.dead||!f.dm))e.end=(e.end||0)+dt
   if((e.fr-meta[N[e.i]].s0)/2>=meta[N[e.i]].f.length||e.end>.15)e.off=1}
  else if(e.t>=e.l)e.off=1}
 L=L.filter(e=>!e.off)}
function put(g,o,f,s,k){g.drawImage(o.m,f[0]*o.z,f[1]*o.z,f[2]*o.z,f[3]*o.z,f[4]*s,f[5]*s,f[2]/k*s,f[3]/k*s)}
function draw(g){if(!L.length)return;g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
 for(const e of L){const a=(e.a??1)*(e.end?Math.max(0,1-e.end/.15):1);g.save();g.translate(e.x,e.y)
  if(e.i<4){const o=img[e.i],M=meta[N[e.i]],f=o&&M.f[Math.max(0,(e.fr-M.s0)/2|0)];if(f){g.globalAlpha=a;put(g,o,f,S,M.k);g.globalCompositeOperation='lighter';g.globalAlpha=a*.35;put(g,o,f,S,M.k)}}
  else if(has(4)){const o=img[4],F=meta.Fan.f
   if(e.i===4){g.scale(e.f<0?-1:1,1);g.globalAlpha=a*Math.min(1,e.t*20,(e.l-e.t)*4);put(g,o,F[16],.36,1);const k=e.t*60/2|0;if(k<6){g.translate(26,-35);g.globalAlpha=a;put(g,o,F[17+k],.42,1)}}
   else{const f=F[6+Math.min(9,e.t/e.l*10|0)];g.globalAlpha=a*.8;put(g,o,f,.27,1)}}
  g.restore()}g.restore()}
// ดาวเวลา 1 ดวงพร้อมหาง หันตามทิศที่พุ่งจริง
function star(g,x,y,a,t){if(!has(4))return false;const o=img[4],f=meta.Fan.f[(t*30|0)%6];g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.translate(x,y);g.rotate(a);if(Math.cos(a)<0)g.scale(1,-1);put(g,o,f,.36,1);g.restore();return true}
const api={need,has,start,pop,busy,tick,draw,star,reset(){L=[]},audio:null,get list(){return L}}
return api
})()
