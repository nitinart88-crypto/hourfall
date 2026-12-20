// โลกของเกม: พื้น แพลตฟอร์ม เชือก และภาพฉากที่วาดด้วยโค้ดทีละพิกเซล (1 หน่วย = 1 พิกเซลของสไปรต์)
const World=(()=>{
const W=2240,H=1040
const ground=[[0,700],[390,700],[490,650],[900,650],[990,700],[1430,700],[1540,650],[1800,650],[1880,700],[2240,700]]
const groundY=x=>{x=Math.max(0,Math.min(W,x));for(let i=1;i<ground.length;i++){const a=ground[i-1],b=ground[i];if(x<=b[0])return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}return 700}
// surfaces[0] คือพื้นดิน ที่เหลือคือแพลตฟอร์มที่กระโดดทะลุขึ้นได้
const surf=[{x:0,w:W,ground:true},
 {x:70,y:590,w:230},{x:380,y:540,w:250},{x:50,y:450,w:220},{x:340,y:375,w:300},
 {x:720,y:545,w:290},{x:745,y:405,w:230},{x:1075,y:590,w:200},{x:1050,y:470,w:360},{x:1110,y:325,w:210},
 {x:1480,y:535,w:250},{x:1500,y:385,w:270},{x:1860,y:585,w:290},{x:1900,y:470,w:260},{x:1870,y:320,w:290},{x:740,y:265,w:250}]
const ropes=[{x:130,a:3,b:1},{x:560,a:4,b:2},{x:870,a:6,b:5},{x:900,a:15,b:6},{x:1180,a:9,b:8},{x:1560,a:11,b:10},{x:2060,a:14,b:13},{x:1690,a:10,b:0}]
const sy=(i,x)=>surf[i].ground?groundY(x):surf[i].y
ropes.forEach(r=>{r.top=sy(r.a,r.x);r.bot=sy(r.b,r.x)-4})
const inX=(i,x,p=0)=>x>=surf[i].x+p&&x<=surf[i].x+surf[i].w-p

// ---- สุ่มแบบคงที่ ----
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const hash=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c}
const rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]
const G=['#e9fb8e','#a9e455','#62c043','#2f8f45','#1c5f45'].map(rgb)
const R=['#fff0cf','#f0d5a4','#d3ae84','#a98372','#7c5f6e','#54425f'].map(rgb)
const INK=rgb('#1d1433')

// แผ่นดิน: หญ้าด้านบน หินก้อนสีครีมด้านล่าง ตัดขอบเข้ม
function land(w,h,top,bot,ox,seed){
 const c=mk(w,h),g=c.getContext('2d'),im=g.createImageData(w,h),d=im.data,S=13
 const solid=(x,y)=>x>=0&&x<w&&y>=top(x)&&y<bot(x)
 for(let x=0;x<w;x++){
  const t=Math.round(top(x)),b=bot(x),wx=x+ox
  const fr=7+Math.floor(hash(wx>>1,seed)*4)+(hash(wx/5|0,seed+9)>.6?4:0)
  const tuft=hash(wx,seed+3)>.72?2:hash(wx,seed+4)>.5?1:0
  for(let y=Math.max(0,t-tuft);y<h;y++){
   if(y>=b)break
   const dep=y-t;let col
   const edge=(y>=t&&(!solid(x-1,y)&&x>0||!solid(x+1,y)&&x<w-1||y+1>=b||y+2>=b))||(x===0&&ox===0&&0)
   if(dep<0)col=G[1]
   else if(dep<fr){col=dep<1?G[0]:dep<3?G[1]:dep<6?(hash(wx,y)>.75?G[1]:G[2]):dep>=fr-1?G[4]:G[3]}
   else{
    let m1=1e9,m2=1e9,px=0,py=0;const Y=y+seed*31,cx=Math.floor(wx/S),cy=Math.floor(Y/(S*.8))
    for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const ax=cx+i,ay=cy+j,qx=(ax+.5+(hash(ax,ay)-.5)*.8)*S,qy=(ay+.5+(hash(ay+77,ax)-.5)*.8)*S*.8,e=Math.hypot(wx-qx,(Y-qy)*1.15);if(e<m1){m2=m1;m1=e;px=wx-qx;py=Y-qy}else if(e<m2)m2=e}
    const sh=Math.min(2,(dep-fr)/(ox===0?55:26));let k
    if(m2-m1<1.5)k=4+(sh>.6?1:0);else{const l=-(px+py*1.4)/S;k=(l>.42?0:l>.02?1:l>-.45?2:3)+(dep<fr+3?1:0)+Math.floor(sh*1.15)}
    col=R[Math.max(0,Math.min(5,k))]
   }
   if(edge)col=INK
   const o=(y*w+x)*4;d[o]=col[0];d[o+1]=col[1];d[o+2]=col[2];d[o+3]=255
  }
 }
 g.putImageData(im,0,0);return c
}
// วาดแล้วทำให้เป็นพิกเซลคม พร้อมเส้นขอบเข้ม
function px(w,h,fn,ink=INK,al=1){
 const c=mk(w,h),g=c.getContext('2d');fn(g);const im=g.getImageData(0,0,w,h),d=im.data,m=new Uint8Array(w*h)
 for(let i=0;i<m.length;i++){m[i]=d[i*4+3]>120?1:0;d[i*4+3]=m[i]*255}
 if(ink)for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!m[i]&&((x&&m[i-1])||(x<w-1&&m[i+1])||(y&&m[i-w])||(y<h-1&&m[i+w]))){d[i*4]=ink[0];d[i*4+1]=ink[1];d[i*4+2]=ink[2];d[i*4+3]=255*al}}
 g.putImageData(im,0,0);return c
}
const circ=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
const poly=(g,p,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()}
function gear(g,x,y,r,n,a=0,cols=['#8a5a1e','#e2a637','#ffe08a']){
 for(const[k,c]of[[0,cols[0]],[-1.5,cols[1]]]){g.fillStyle=c;g.beginPath();for(let i=0;i<n*4;i++){const q=a+i*Math.PI/(n*2),rr=(i%4<2?r:r*.78)+k;g.lineTo(x+Math.cos(q)*rr,y+Math.sin(q)*rr+k*.4)}g.closePath();g.fill()}
 g.strokeStyle=cols[2];g.lineWidth=1.5;g.beginPath();g.arc(x,y-.5,r*.6,3.4,5.6);g.stroke()
 circ(g,x,y,r*.4,cols[0]);circ(g,x,y,r*.4-1.6,'#2a2148')
}
function dial(g,x,y,r){circ(g,x,y,r,'#a8701f');circ(g,x,y-.5,r-1.5,'#ffd66b');circ(g,x,y,r-3.5,'#fffaf0')
 g.strokeStyle='#43325c';g.lineWidth=1;for(let i=0;i<12;i++){const a=i*Math.PI/6;g.beginPath();g.moveTo(x+Math.cos(a)*(r-5),y+Math.sin(a)*(r-5));g.lineTo(x+Math.cos(a)*(r-7),y+Math.sin(a)*(r-7));g.stroke()}
 g.lineWidth=1.6;g.beginPath();g.moveTo(x,y-r*.55);g.lineTo(x,y);g.lineTo(x+r*.4,y+r*.15);g.stroke()}
// พุ่มใบ: แต้มใบเล็ก ๆ หลายร้อยแต้ม ไล่แสงจากซ้ายบนของแต่ละพุ่ม
function leaves(g,r,C,P,n){C.sort((a,b)=>a[1]-b[1]);C.forEach(([x,y,q])=>circ(g,x,y,q+2,P[0]))
 C.forEach(([x,y,q])=>{const m=n/C.length;for(let i=0;i<m;i++){const a=r()*6.28,d=Math.sqrt(r()),X=x+Math.cos(a)*d*q,Y=y+Math.sin(a)*d*q,l=-(Math.cos(a)*.5+Math.sin(a))*d+(r()-.5)*.55;g.fillStyle=P[l>.62?3:l>.12?2:l>-.5?1:0];g.beginPath();g.ellipse(X,Y,3.4,1.9,r()*3,0,7);g.fill()}})}
function tree(s,kind){const r=rng(s),P=kind?['#8e2f6b','#d9569a','#ff93c4','#ffd3e6']:['#1d6a55','#2f9a5c','#6fce58','#d1f486']
 return px(170,176,g=>{
  poly(g,[74,176,80,120,66,92,74,88,86,108,96,80,104,84,96,118,100,176],'#6b4436');poly(g,[78,176,83,118,76,104,86,112,88,176],'#a06b4c')
  const C=[];for(let i=0;i<9;i++){const a=i*.7+r()*.5,q=i<6?1:.35;C.push([85+Math.cos(a)*q*42,60+Math.sin(a)*q*27,20+r()*7])}
  leaves(g,r,C,P,620)
 })}
const house=()=>px(190,212,g=>{
 const wall=(x,y,w,h)=>{g.fillStyle='#c9a98c';g.fillRect(x,y,w,h);g.fillStyle='#fff3da';g.fillRect(x,y,w-7,h);g.fillStyle='#ecd5ae';for(let j=0;j<h;j+=9)for(let i=(j/9%2)*9;i<w-12;i+=19)g.fillRect(x+i+2,y+j+7,12,1)}
 const win=(x,y)=>{g.fillStyle='#a8701f';g.beginPath();g.arc(x,y,8,3.14,6.29);g.rect(x-8,y,16,16);g.fill();g.fillStyle='#2b6f9c';g.beginPath();g.arc(x,y,6,3.14,6.29);g.rect(x-6,y,12,14);g.fill();g.fillStyle='#9fe4ff';g.fillRect(x-4,y-3,3,14);g.fillStyle='#a8701f';g.fillRect(x-.5,y-6,1,20)}
 const dome=(x,y,r)=>{g.fillStyle='#146a78';g.beginPath();g.ellipse(x,y,r,r*1.05,0,3.14,6.29);g.fill();g.fillStyle='#1fa2a6';g.beginPath();g.ellipse(x-r*.12,y,r*.78,r*.98,0,3.14,6.29);g.fill();g.fillStyle='#7ee6d8';g.beginPath();g.ellipse(x-r*.42,y-r*.25,r*.14,r*.5,.35,0,7);g.fill();g.fillStyle='#e2a637';g.fillRect(x-r-3,y-2,r*2+6,5);g.fillStyle='#ffe08a';g.fillRect(x-r-3,y-2,r*2+6,1.5);g.fillStyle='#e2a637';g.fillRect(x-1.5,y-r-14,3,14);circ(g,x,y-r-13,3.5,'#ffd66b')}
 wall(14,118,48,94);wall(128,118,48,94);dome(38,116,26);dome(152,116,26);wall(52,74,86,138);dome(95,72,45)
 g.fillStyle='#e2a637';g.fillRect(50,126,90,5);g.fillStyle='#ffe08a';g.fillRect(50,126,90,1.5)
 dial(g,95,100,20);win(38,142);win(152,142)
 g.fillStyle='#a8701f';g.beginPath();g.arc(95,166,20,3.14,6.29);g.rect(75,166,40,46);g.fill();g.fillStyle='#5b3550';g.beginPath();g.arc(95,167,16,3.14,6.29);g.rect(79,167,32,45);g.fill();g.fillStyle='#7d4a5f';g.fillRect(81,166,13,46);circ(g,91,190,2,'#ffd66b')
 for(const x of[58,125]){poly(g,[x,136,x+10,136,x+10,168,x+5,162,x,168],'#c21f3f');circ(g,x+5,148,2.6,'#ffd66b')}
})
const lamp=()=>px(34,92,g=>{g.fillStyle='#8a5a1e';g.fillRect(15,26,5,66);g.fillStyle='#e2a637';g.fillRect(15,26,3,66);g.fillRect(10,84,15,8);g.fillRect(12,40,11,3);dial(g,17,17,14)})
const bigGear=()=>px(84,56,g=>{gear(g,42,46,38,10,.2);circ(g,42,46,9,'#8a5a1e')})
const fence=()=>px(96,30,g=>{g.fillStyle='#fff3da';g.fillRect(0,4,96,6);g.fillStyle='#d3ae84';g.fillRect(0,8,96,2);for(let x=8;x<96;x+=16){g.fillStyle='#fff3da';g.fillRect(x,10,5,16);circ(g,x+2.5,17,4,'#f0d5a4')}g.fillStyle='#f0d5a4';g.fillRect(0,25,96,5)})
const flower=(s)=>{const r=rng(s),cs=['#ff7fb0','#ffe36b','#ffffff','#b68cff'];return px(40,22,g=>{for(let i=0;i<6;i++){const x=4+i*6+r()*2,h=6+r()*9;g.fillStyle='#2f8f45';g.fillRect(x,22-h,1.6,h);g.fillRect(x-2,18,5,2);const c=cs[r()*4|0];circ(g,x+.5,21-h,3,c);circ(g,x+.5,21-h,1,'#ff9b2f')}},rgb('#1c5f45'))}
const bush=s=>{const r=rng(s);return px(78,32,g=>{const C=[];for(let i=0;i<6;i++){const q=8+Math.sin((i+.5)/6*3.14)*7+r()*2;C.push([12+i*11,29-q,q])}leaves(g,r,C,['#1d6a55','#2f9a5c','#6fce58','#d1f486'],230);for(let i=0;i<7;i++)circ(g,12+r()*54,13+r()*11,1.7,'#ff93c4')})}
const cloud=(s,w,h)=>{const r=rng(s);return px(w,h,g=>{const b=[];for(let i=0;i<w/13;i++){const t=r();b.push([h*.4+t*(w-h*.8),h*.82-Math.sin(t*3.14)*h*.34*r(),h*(.16+.2*r()*Math.sin(t*3.14)+.05)])}b.forEach(([x,y,q])=>circ(g,x,y+3,q,'#b9d9f5'));b.forEach(([x,y,q])=>circ(g,x-1,y,q-1,'#e6f4ff'));b.forEach(([x,y,q])=>circ(g,x-q*.2,y-q*.28,q*.66,'#ffffff'))},null)}

let A={}
function build(){
 const base=640
 A.ground=land(W,H-base,x=>groundY(x)-base,()=>H-base+4,0,1)
 A.gy=base
 A.isle=surf.map((s,i)=>{if(s.ground)return null
  const r=rng(i*97),c=land(s.w,66,x=>{const e=Math.min(x,s.w-1-x);return 4+(e<3?3-e:0)},x=>{const t=x/s.w,j=hash((x+i*50)/7|0,i)*9+hash((x+i*9)/3|0,i+5)*3,e=Math.min(x,s.w-1-x);return 4+Math.min(14+e*1.6,24+Math.sin(t*3.14)*15)+j},i*500+7,i+2)
  const g=c.getContext('2d')
  if(s.w>215){const m=px(30,30,q=>gear(q,15,15,13,8,.2));g.drawImage(m,s.w/2-15|0,14)}
  const v=mk(s.w,104),q=v.getContext('2d');q.drawImage(c,0,0)
  for(let k=0;k<s.w/46;k++){const x=12+r()*(s.w-24)|0,l=14+r()*28|0;for(let y=0;y<l;y++){const X=x+Math.round(Math.sin(y*.28+k)*1.2);q.fillStyle=y%5<2?'#62c043':'#2f8f45';q.fillRect(X,38+y,1,1);if(y%6===3){q.fillStyle='#a9e455';q.fillRect(X+(y%12>6?1:-2),38+y,2,1)}}q.fillStyle='#ff93c4';q.fillRect(x-1,38+l,3,2)}
  return v})
 const t=[tree(3,1),tree(8,0),tree(21,1),tree(40,0)],f=[flower(1),flower(2),flower(3)],b=[bush(1),bush(5)],L=lamp(),F=fence(),D=[]
 const put=(im,x,y)=>D.push([im,Math.round(x-im.width/2),Math.round(y-im.height+3),y>=groundY(x)-1])
 const on=(i,k)=>[surf[i].x+surf[i].w*k,0,i]
 put(house(),650,groundY(650));put(t[0],250,700);put(t[1],790,650);put(t[2],1330,700);put(t[3],2130,700);put(t[2],1660,650);put(t[1],40,700)
 put(bigGear(),1120,701);put(F,540,650);put(F,1390,700);put(F,1960,700);put(F,2056,700);put(L,470,groundY(470)+3);put(L,1020,700);put(L,1830,groundY(1830)+3)
 for(const[i,k,im]of[[4,.22,t[1]],[9,.3,t[0]],[14,.75,t[2]],[15,.2,t[3]]])put(im,surf[i].x+surf[i].w*k,surf[i].y)
 for(const[i,k]of[[2,.15],[8,.85],[11,.88],[13,.12]])put(L,surf[i].x+surf[i].w*k,surf[i].y)
 for(const[i,k,n]of[[1,.75,0],[3,.7,1],[5,.12,0],[5,.85,1],[8,.2,0],[10,.2,1],[12,.8,0],[6,.8,1]])put(b[n],surf[i].x+surf[i].w*k,surf[i].y+1)
 const r=rng(5);for(let i=1;i<surf.length;i++)for(let k=0;k<2;k++)put(f[r()*3|0],surf[i].x+24+r()*(surf[i].w-48),surf[i].y+1)
 for(let i=0;i<22;i++){const x=30+i*100+r()*60;put(i%4===2?b[i%2]:f[i%3],x,groundY(x)+2)}
 A.decor=D
 A.clouds=[cloud(2,260,90),cloud(7,200,70),cloud(12,320,110),cloud(19,150,54)]
 return A
}
return{W,H,surf,ropes,groundY,sy,inX,build,rng,hash,mk}
})()
