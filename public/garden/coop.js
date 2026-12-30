// โลกของเกม: พื้น แพลตฟอร์ม เชือก และภาพฉากที่วาดด้วยโค้ดทีละพิกเซล (1 หน่วย = 1 พิกเซลของสไปรต์)
// ?map = โหมดแผนที่โลก (maps.js): โลกกว้างขึ้น เปลี่ยนฉากได้โดยไม่โหลดหน้าใหม่
const MAPM=/[?&]map\b/.test(location.search)
const World=(()=>{
let W=MAPM?3000:2240;const H=1040,HK=[]
const ground=[[0,700],[390,700],[490,650],[900,650],[990,700],[1250,700],[1340,650],[1750,650],[1850,700],[2240,700]]
const groundY=x=>{x=Math.max(0,Math.min(W,x));for(let i=1;i<ground.length;i++){const a=ground[i-1],b=ground[i];if(x<=b[0])return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}return 700}
// surfaces[0] คือพื้นดิน ที่เหลือคือแพลตฟอร์มที่กระโดดทะลุขึ้นได้
const surf=[{x:0,w:W,ground:true},{x:70,y:590,w:230},{x:380,y:540,w:250},{x:50,y:450,w:220},{x:720,y:545,w:230},{x:745,y:405,w:220},{x:740,y:265,w:190},{x:1940,y:590,w:230},{x:1610,y:540,w:250},{x:1970,y:450,w:220},{x:1290,y:545,w:230},{x:1275,y:405,w:220},{x:1310,y:265,w:190},{x:1010,y:590,w:220},{x:940,y:470,w:360},{x:1015,y:325,w:210}]
const ropes=[]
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
function tree(s,kind){const r=rng(s),P=[['#1d6a55','#2f9a5c','#6fce58','#d1f486'],['#8e2f6b','#d9569a','#ff93c4','#ffd3e6'],['#8a4a12','#d08a1c','#ffc23d','#fff0a0'],['#14524f','#1f8a72','#4fd0a0','#c8ffd8']][kind|0]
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

// ---- ฉากของโหมดแผนที่โลก ----
let TH_=null
const tower=()=>px(150,330,g=>{const wall=(x,y,w,h)=>{g.fillStyle='#c9a98c';g.fillRect(x,y,w,h);g.fillStyle='#fff3da';g.fillRect(x,y,w-9,h);g.fillStyle='#ecd5ae';for(let j=0;j<h;j+=11)for(let i=(j/11%2)*10;i<w-14;i+=22)g.fillRect(x+i+2,y+j+8,13,1.5)}
 wall(28,120,94,210);g.fillStyle='#e2a637';g.fillRect(20,112,110,10);g.fillStyle='#ffe08a';g.fillRect(20,112,110,3);wall(32,58,14,56);wall(104,58,14,56);g.fillStyle='#e2a637';g.fillRect(24,50,102,9);g.fillStyle='#ffe08a';g.fillRect(24,50,102,3)
 poly(g,[24,50,75,4,126,50],'#146a78');poly(g,[24,50,75,4,86,50],'#1fa2a6');g.fillStyle='#e2a637';g.fillRect(73,0,4,12)
 g.fillStyle='#8a5a1e';g.fillRect(72,58,6,10);g.fillStyle='#b8791c';g.beginPath();g.moveTo(52,106);g.quadraticCurveTo(60,98,60,82);g.quadraticCurveTo(62,66,75,66);g.quadraticCurveTo(88,66,90,82);g.quadraticCurveTo(90,98,98,106);g.fill();g.fillStyle='#ffcf5c';g.beginPath();g.moveTo(56,104);g.quadraticCurveTo(63,96,63,82);g.quadraticCurveTo(65,69,75,69);g.quadraticCurveTo(80,69,80,82);g.quadraticCurveTo(80,96,84,104);g.fill();circ(g,75,108,5,'#8a5a1e')
 dial(g,72,160,24);for(const y of[214,262]){g.fillStyle='#a8701f';g.beginPath();g.arc(72,y,11,3.14,6.29);g.rect(61,y,22,24);g.fill();g.fillStyle='#ffe9a0';g.beginPath();g.arc(72,y,8,3.14,6.29);g.rect(64,y,16,21);g.fill();g.fillStyle='#a8701f';g.fillRect(71,y-8,2,30)}})
const bell=()=>px(70,84,g=>{g.fillStyle='#8a5a1e';g.fillRect(4,8,5,76);g.fillRect(61,8,5,76);g.fillStyle='#e2a637';g.fillRect(0,4,70,8);g.fillStyle='#ffe08a';g.fillRect(0,4,70,2.5);g.fillStyle='#b8791c';g.beginPath();g.moveTo(14,58);g.quadraticCurveTo(22,48,22,32);g.quadraticCurveTo(24,16,35,16);g.quadraticCurveTo(46,16,48,32);g.quadraticCurveTo(48,48,56,58);g.fill();g.fillStyle='#ffcf5c';g.beginPath();g.moveTo(18,56);g.quadraticCurveTo(26,46,26,32);g.quadraticCurveTo(28,19,35,19);g.quadraticCurveTo(41,19,41,32);g.quadraticCurveTo(41,48,46,56);g.fill();circ(g,35,61,5,'#8a5a1e')})
const clockTree=()=>px(230,270,g=>{const r=rng(77);poly(g,[96,270,104,170,70,110,82,104,112,140,126,96,140,100,134,160,152,270],'#5a3a30');poly(g,[104,270,112,170,98,140,114,150,122,170,124,270],'#8f6248');const C=[];for(let i=0;i<14;i++){const a=i*.7+r()*.5,q=i<9?1:.4;C.push([115+Math.cos(a)*q*72,78+Math.sin(a)*q*42,26+r()*9])}leaves(g,r,C,['#8a4a12','#d08a1c','#ffc23d','#fff0a0'],1300);dial(g,122,208,18)})
const shroom=()=>px(44,46,g=>{g.fillStyle='#f0e6d0';g.fillRect(18,20,9,26);g.fillStyle='#c9b594';g.fillRect(24,20,3,26);g.fillStyle='#1b7f7a';g.beginPath();g.ellipse(22,22,21,17,0,3.14,6.29);g.fill();g.fillStyle='#4fe0c8';g.beginPath();g.ellipse(19,20,15,12,0,3.14,6.29);g.fill();for(const[x,y]of[[12,16],[22,10],[30,17]])circ(g,x,y,2.6,'#e8fff8')})
// เมือง: ร้านค้า น้ำพุนาฬิกา กระดานประกาศ
const stall=(A,B,items)=>px(168,128,g=>{for(const x of[14,146]){g.fillStyle='#6b4436';g.fillRect(x,40,8,88);g.fillStyle='#a06b4c';g.fillRect(x,40,4,88)}
 g.fillStyle='#4a3050';g.fillRect(22,52,124,40);g.fillStyle='#6b4436';g.fillRect(10,86,148,42);g.fillStyle='#a06b4c';g.fillRect(10,86,148,6);for(let x=14;x<156;x+=18){g.fillStyle='#8a5a40';g.fillRect(x,95,14,30)}g.fillStyle='#e2a637';g.fillRect(10,92,148,3);gear(g,84,110,13,8,.2)
 items(g);for(let i=0;i<9;i++){const x=2+i*18.2;g.fillStyle=i%2?A[0]:B;g.beginPath();g.moveTo(x+4,14);g.lineTo(x+18,14);g.lineTo(x+18.4,44);g.arc(x+9.2,44,9.2,0,3.15);g.closePath();g.fill();g.fillStyle=i%2?A[1]:'#fff';g.fillRect(x+4,15,3,26)}
 g.fillStyle='#e2a637';g.fillRect(2,10,164,6);g.fillStyle='#ffe08a';g.fillRect(2,10,164,2);circ(g,84,9,8,'#a8701f');circ(g,84,8,6,'#ffd66b')})
const stallA=()=>stall(['#c21f3f','#ef6a7c'],'#fff3da',g=>{g.fillStyle='#d8e4f0';g.fillRect(36,58,5,28);g.fillStyle='#e2a637';g.fillRect(31,76,15,4);g.fillStyle='#d8e4f0';poly(g,[60,86,60,64,70,58,80,64,80,86],'#8fa3c4');poly(g,[64,84,64,67,70,63,70,84],'#dfe9f7');g.fillStyle='#8a5a1e';g.fillRect(104,60,5,26);g.fillStyle='#9aa8c0';g.fillRect(95,56,23,12);circ(g,132,78,8,'#2f86d8');circ(g,130,75,3,'#c8f0ff')})
const stallB=()=>stall(['#6a3fc0','#a98af0'],'#ffe3f0',g=>{poly(g,[30,86,34,64,28,58,38,54,48,58,42,64,46,86],'#ff7fb0');poly(g,[33,84,36,66,38,66,38,84],'#ffc4dc');g.fillStyle='#1b2f6c';g.fillRect(66,60,22,18);g.fillRect(58,77,38,6);g.fillStyle='#4fe0c8';g.fillRect(66,72,22,4);poly(g,[108,84,104,60,112,70,120,58,126,70,136,60,132,84],'#ffcf5c');circ(g,120,76,3.5,'#e0284e')})
const fountain=()=>px(236,170,g=>{const bowl=(y,r,h)=>{g.fillStyle='#a98372';g.beginPath();g.ellipse(118,y+h*.35,r,h,0,0,3.15);g.fill();g.fillStyle='#f0d5a4';g.beginPath();g.ellipse(112,y+h*.3,r*.8,h*.82,0,0,3.15);g.fill();g.fillStyle='#fff0cf';g.fillRect(118-r-4,y-4,r*2+8,8);g.fillStyle='#d3ae84';g.fillRect(118-r-4,y+3,r*2+8,3);g.fillStyle='#3f9be0';g.fillRect(118-r+3,y-6,r*2-6,4);g.fillStyle='#bff0ff';g.fillRect(118-r+3,y-6,r*2-6,1.5)}
 g.fillStyle='#d3ae84';g.fillRect(106,60,24,90);g.fillStyle='#fff0cf';g.fillRect(106,60,10,90);bowl(92,50,22)
 g.fillStyle='#a98372';g.fillRect(10,146,216,24);g.fillStyle='#f0d5a4';g.fillRect(10,146,204,24);g.fillStyle='#fff0cf';g.fillRect(4,138,228,10);g.fillStyle='#e2a637';g.fillRect(4,147,228,3);for(let x=24;x<214;x+=27){g.fillStyle='#d3ae84';g.fillRect(x,153,16,12);circ(g,x+8,159,4,'#ffd66b')}g.fillStyle='#3f9be0';g.fillRect(12,134,212,5);g.fillStyle='#bff0ff';g.fillRect(12,134,212,1.5)
 g.fillStyle='#e2a637';g.fillRect(100,56,36,6);dial(g,118,32,27);poly(g,[108,6,118,-4,128,6],'#ffd66b')})
const board=()=>px(112,104,g=>{for(const x of[10,94]){g.fillStyle='#6b4436';g.fillRect(x,14,8,90);g.fillStyle='#a06b4c';g.fillRect(x,14,4,90)}g.fillStyle='#8a5a40';g.fillRect(6,20,100,58);g.fillStyle='#c98f62';g.fillRect(11,25,90,48);poly(g,[0,20,56,0,112,20,112,25,0,25],'#146a78');poly(g,[0,20,56,0,56,20],'#1fa2a6');for(const[x,y,w,h,c]of[[16,30,22,18,'#fff6e0'],[42,28,18,26,'#ffe3a0'],[64,31,30,15,'#fff6e0'],[18,52,20,17,'#bff0ff'],[42,57,20,13,'#fff6e0'],[66,50,26,20,'#ffd3e6']]){g.fillStyle=c;g.fillRect(x,y,w,h);g.fillStyle='#8a6a70';for(let k=4;k<h-3;k+=4)g.fillRect(x+3,y+k,w-7,1);circ(g,x+w/2,y+1.5,2,'#e0284e')}})
let TOP=400;function set(d){TH_=d.look;W=d.W||3000;HK.forEach(f=>f(W));ground.splice(0,1e9,...d.ground);TOP=Math.min(400,...d.ground.map(q=>q[1]),...d.surf.map(q=>q[1]));surf.splice(0,1e9,{x:0,w:W,ground:true},...d.surf.map(([x,y,w])=>({x,y,w})));G.splice(0,5,...d.look.grass.map(rgb))}
function decor(put){const r=rng(TH_.seed),K={tree:()=>tree(r()*99|0,TH_.tree[r()*TH_.tree.length|0]),bush:()=>bush(1+(r()*4|0)),flower:()=>flower(1+(r()*5|0)),lamp,fence,tower,bell,clockTree,shroom,house,stallA,stallB,fountain,board,gear:bigGear},C={},get=(k,n)=>C[k+n]??=K[k](),gp=(k,n,x,d=0)=>put(get(k,n),x,groundY(x)+d)
 for(const[k,x]of TH_.big)gp(k,0,x)
 for(let x=230;x<W-200;x+=TH_.gap){const k=TH_.mix[r()*TH_.mix.length|0],X=x+r()*60;if(TH_.big.some(b=>Math.abs(b[1]-X)<110))continue;gp(k,r()*4|0,X,k==='lamp'?3:0)}
 if(!TH_.bare)for(let i=1;i<surf.length;i++){const s=surf[i];if(s.w>230&&r()<.55)put(get(TH_.top[r()*TH_.top.length|0],r()*3|0),s.x+s.w*(r()<.5?.16:.84),s.y);for(let k=0;k<2;k++)put(get('flower',k),s.x+24+r()*(s.w-48),s.y+1);if(r()<.5)put(get('bush',0),s.x+50+r()*(s.w-100),s.y+1)}
 if(!TH_.bare)for(let i=0;i<W/100;i++){const x=30+i*100+r()*60;gp(i%4===2?'bush':'flower',i%3,x,2)}}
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
 if(TH_){const D=[];decor((im,x,y)=>D.push([im,Math.round(x-im.width/2),Math.round(y-im.height+3),y>=groundY(x)-1]));A.decor=D;A.clouds=[cloud(2,260,90),cloud(7,200,70),cloud(12,320,110),cloud(19,150,54)];return A}
 const t=[tree(3,1),tree(8,0),tree(21,1),tree(40,0)],f=[flower(1),flower(2),flower(3)],b=[bush(1),bush(5)],L=lamp(),F=fence(),D=[]
 const put=(im,x,y)=>D.push([im,Math.round(x-im.width/2),Math.round(y-im.height+3),y>=groundY(x)-1])
 const on=(i,k)=>[surf[i].x+surf[i].w*k,0,i]
 const gp=(im,x,d=0)=>put(im,x,groundY(x)+d),HO=house(),BG=bigGear()
 gp(HO,650);gp(HO,1590);gp(BG,1120,1);gp(t[0],250);gp(t[2],1990);gp(t[1],820);gp(t[1],1420)
 for(const x of[470,1770,1010,1230])gp(L,x,3);for(const x of[560,1680,150,2090])gp(F,x)
 for(const[i,k,im]of[[5,.8,t[2]],[11,.2,t[0]],[6,.3,t[3]],[12,.7,t[3]]])put(im,surf[i].x+surf[i].w*k,surf[i].y)
 for(const[i,k]of[[14,.1],[14,.9],[3,.2],[9,.8]])put(L,surf[i].x+surf[i].w*k,surf[i].y)
 for(const[i,k,n]of[[1,.75,0],[7,.25,0],[2,.2,1],[8,.8,1],[4,.8,0],[10,.2,0],[13,.2,1],[13,.8,0]])put(b[n],surf[i].x+surf[i].w*k,surf[i].y+1)
 const r=rng(5);for(let i=1;i<surf.length;i++)for(let k=0;k<2;k++)put(f[r()*3|0],surf[i].x+24+r()*(surf[i].w-48),surf[i].y+1)
 for(let i=0;i<22;i++){const x=30+i*100+r()*60;put(i%4===2?b[i%2]:f[i%3],x,groundY(x)+2)}
 A.decor=D
 A.clouds=[cloud(2,260,90),cloud(7,200,70),cloud(12,320,110),cloud(19,150,54)]
 return A
}
return{get W(){return W},get TOP(){return TOP},onW:f=>HK.push(f),H,surf,ropes,groundY,sy,inX,build,set,rng,hash,mk}
})()

// ฮีโร่ Rare 15 ตัว · bw ตัวคูณโจมตีปกติ · pw ตัวคูณพลังสกิล (ปรับจากการจำลองศึก)
const HERO=[{"n":0,"id":"kiran","name":"Kiran","role":1,"rg":"m","hp":1200,"atk":68,"r":58,"as":0.72,"bw":0.834,"pw":0.636,"hits":2,"snd":"slash","pas":["เสี้ยววินาที","kir","โจมตีศัตรูที่เกราะแตกแรงขึ้น 20%"]},
{"n":1,"id":"mava","name":"Mava","role":0,"rg":"m","hp":1510,"atk":56,"r":56,"as":0.95,"bw":0.916,"pw":0.811,"hits":1,"snd":"bash","pas":["เกราะกังวาน","mav","เกิดใหม่หรือเริ่มศึกพร้อมโล่ 12% HP"]},
{"n":2,"id":"oren","name":"Oren","role":2,"rg":"r","hp":1090,"atk":64,"r":230,"as":1,"bw":1.152,"pw":1.331,"hits":1,"snd":"magic","pas":["พันพับ","ore","ดาเมจหมู่แรงขึ้น 15%"]},
{"n":3,"id":"lumi","name":"Lumi","role":3,"rg":"r","hp":1050,"atk":57,"r":215,"as":1,"bw":0.951,"pw":0.891,"hits":1,"snd":"magic","pas":["ด้ายทอง","lum","ทุก 3 วิ ฟื้นเพื่อนที่เลือดน้อยสุด 2.5% HP"]},
{"n":4,"id":"tev","name":"Tev","role":4,"rg":"r","hp":1070,"atk":60,"r":220,"as":0.85,"bw":1.07,"pw":1.138,"hits":2,"snd":"bow","pas":["ออกตัวไว","tev","10 วิแรกหลังเริ่มหรือเกิดใหม่ ดาเมจ +25%"]},
{"n":5,"id":"veyra","name":"Veyra","role":2,"rg":"r","hp":1010,"atk":64,"r":230,"as":1,"bw":1.023,"pw":1.031,"hits":1,"snd":"magic","pas":["เศษกระจก","vey","โจมตีศัตรูที่ถูกแช่แข็งแรงขึ้น 30%"]},
{"n":6,"id":"bron","name":"Bron","role":0,"rg":"m","hp":1450,"atk":56,"r":56,"as":0.95,"bw":1.058,"pw":1.124,"hits":1,"snd":"hammer","pas":["ผิวหิน","bro","รับดาเมจน้อยลง 12%"]},
{"n":7,"id":"nima","name":"Nima","role":4,"rg":"r","hp":1050,"atk":60,"r":215,"as":0.95,"bw":0.974,"pw":0.943,"hits":1,"snd":"magic","pas":["ลมหายใจฝัน","nim","ทุก 3 วิ ฟื้น HP ตัวเอง 3%"]},
{"n":8,"id":"roux","name":"Roux","role":4,"rg":"m","hp":1270,"atk":68,"r":58,"as":0.72,"bw":0.914,"pw":0.804,"hits":3,"snd":"twin","pas":["จังหวะปิดฉาก","rou","ดาเมจ +25% กับเป้าที่ HP ต่ำกว่าครึ่ง"]},
{"n":9,"id":"sile","name":"Sile","role":2,"rg":"r","hp":1020,"atk":64,"r":230,"as":1,"bw":1.045,"pw":1.088,"hits":1,"snd":"magic","pas":["เกสรดำ","sil","โจมตีเป้าที่ติดพิษแรงขึ้น 25%"]},
{"n":10,"id":"ashen","name":"Ashen","role":1,"rg":"r","hp":1060,"atk":64,"r":230,"as":1,"bw":1.11,"pw":1.238,"hits":1,"snd":"magic","pas":["แสงรุ่งอรุณ","ash","ทุก 3 วิ ฟื้นแนวหน้า 1.5% HP"]},
{"n":11,"id":"tala","name":"Tala","role":0,"rg":"m","hp":1490,"atk":56,"r":56,"as":0.95,"bw":1.016,"pw":1.028,"hits":1,"snd":"bash","pas":["ฐานป้อม","tal","เริ่มศึกให้โล่แนวหน้า 10% HP"]},
{"n":12,"id":"pico","name":"Pico","role":4,"rg":"r","hp":1050,"atk":60,"r":215,"as":0.95,"bw":0.97,"pw":0.933,"hits":1,"snd":"bow","pas":["อะไหล่ฉุกเฉิน","pic","ทุก 6 วิ ให้โล่เพื่อนที่เลือดน้อยสุด 4% HP"]},
{"n":13,"id":"senna","name":"Senna","role":3,"rg":"r","hp":1190,"atk":57,"r":215,"as":1,"bw":1.14,"pw":1.24,"hits":1,"snd":"magic","pas":["รากแห่งชีวิต","sen","ฮีลแรงขึ้น 20%"]},
{"n":14,"id":"voss","name":"Voss","role":4,"rg":"r","hp":930,"atk":64,"r":230,"as":1,"bw":0.901,"pw":0.79,"hits":1,"snd":"magic","pas":["พลิกชะตา","vos","รอดจากการล้มครั้งแรกของศึกด้วย HP 15%"]}]

// สกิลเฉพาะตัวของฮีโร่ 15 ตัว · n ชื่อ · cd คูลดาวน์ · d คำอธิบาย · t ประเภท · q 1 = ต้องมีเป้า · r ระยะที่ใช้ [กว้าง, สูง] · s เสียง
const SKILL=[
[{n:'เข็มทลายเกราะ',cd:6,t:'ยิง',r:[300,130],s:'cast',d:'ปาเข็มเวลา โดนแล้วเกราะแตก กดซ้ำใน 3 วิ เพื่อวาร์ปไปฟันด้านหลัง'},{n:'หยุดเวลา',cd:9.5,t:'หยุด',r:[110,90],s:'freeze',d:'ฟองเวลารอบตัว ศัตรูข้างในหยุดนิ่ง กระสุนที่ลอยมาหายหมด'},{n:'ฟันเหนือเสียง',cd:9,t:'พุ่งฟัน',q:1,r:[260,90],s:'cast',d:'พุ่งทะลุเป้าหมายไปมาแล้วฟัน 3 ครั้งรวดใน 1.5 วิ ทิ้งรอยเพลิงตามทาง ครั้งสุดท้ายระเบิดแสงแรงที่สุดและทำให้เกราะแตก'}],
[{n:'ระฆังคุ้มภัย',cd:11,t:'ป้องกัน',r:[0,0],s:'ward',self:1,d:'กางโดมระฆัง 3.5 วิ เพื่อนข้างในรับดาเมจน้อยลงและกันกระสุน'},{n:'คลื่นระฆัง',cd:8.5,t:'คลื่นไกล',r:[320,60],s:'crush',d:'ตีระฆังส่งคลื่นเสียงวิ่งไปข้างหน้าไกล 320 ผลักศัตรูที่โดนกระเด็นและเดินช้า ใช้ดันตกแท่นได้'},{n:'ระฆังสามกังวาน',cd:9.5,t:'คลื่นวงแหวน',r:[190,90],s:'crush',d:'ฟาดระฆังลงพื้น 3 ครั้ง คลื่นทองกว้างขึ้นทุกครั้งและทำให้ช้า ครั้งสุดท้ายระฆังยักษ์ตกครอบศัตรู ติดอยู่ 0.9 วิ'}],
[{n:'พายุกระดาษ',cd:8.5,t:'พื้นที่',r:[190,70],s:'burn',d:'ปล่อยพายุหมุนเคลื่อนไปข้างหน้า ดูดศัตรูเข้ากลางพายุ'},{n:'ยันต์ผนึก',cd:7,t:'กับดัก',r:[0,0],s:'cast',self:1,d:'วางยันต์บนพื้น ศัตรูเหยียบแล้วถูกแช่แข็ง วางได้ 2 ใบ อยู่ 14 วิ'},{n:'กระเรียนเหินลม',cd:7,t:'ลอย',r:[150,90],s:'burn',d:'ลมพัดศัตรูลอยขึ้นฟ้า พร้อมพาตัวเองขึ้นที่สูง ใช้ตั้งตัวหรือหนีขึ้นแท่น'}],
[{n:'สายใยชีวิต',cd:9.5,t:'เชื่อม',r:[0,0],s:'hheal',self:1,d:'ผูกสายใยกับเพื่อนที่เลือดน้อย 5 วิ ฮีลต่อเนื่องและช่วยรับดาเมจแทน'},{n:'เย็บแสง',cd:7,t:'ฮีล',r:[0,0],s:'hheal',self:1,d:'ฮีลแรงให้คนเลือดน้อยสุด พร้อมล้างสถานะเสียทั้งหมด'},{n:'ลูกแก้วแสง',cd:6.5,t:'ยิงทะลุ',r:[260,90],s:'cast',d:'ลูกแก้วลอยช้า ๆ ทะลุศัตรูทุกคน โดนหนึ่งคนฮีลเพื่อนเลือดน้อยสุดหนึ่งครั้ง'}],
[{n:'พายุคู่',cd:9,t:'พุ่งตามลม',q:1,r:[300,130],s:'cast',d:'ขี่ลมพุ่งฟันศัตรูสูงสุด 4 ครั้งในพริบตา แล้วพายุหมุนขึ้นใส่ทุกตัวที่โดนพร้อมกัน มึนสั้นๆ'},{n:'วงล้อผ่าเมฆ',cd:8.5,t:'ชิ่ง',q:1,r:[220,150],s:'crush',d:'ขว้างวงล้อนาฬิกาชิ่งต่อไปหาศัตรูใกล้กันสูงสุด 4 ตัว ตัวแรกมึน'},{n:'เร่งสุดขีด',cd:9,t:'เสริมพลัง',r:[0,0],s:'ward',self:1,d:'ตีเร็วขึ้นมาก 4 วิ ทุกครั้งที่ตีโดน ลมเฉือนชิ่งไปหาศัตรูอีกตัว'}],
[{n:'หอกกระจก',cd:7.5,t:'ยิงทะลุ',r:[320,130],s:'freeze',d:'หอกกระจกทะลุทุกคน ตัวแรกถูกแช่แข็ง ที่เหลือเดินช้า'},{n:'กระจกลวง',cd:10,t:'กำแพง',r:[160,60],s:'ward',d:'ตั้งบานกระจก 4 วิ ศัตรูเดินผ่านไม่ได้ ต้องกระโดดข้าม กันกระสุนได้'},{n:'ฝนเศษแก้ว',cd:7,t:'จุดระเบิด',r:[320,160],s:'crush',self:1,d:'เศษแก้วระเบิดใส่ศัตรูที่แช่แข็งหรือเดินช้า และระเบิดบานกระจกของตัวเอง'}],
[{n:'ค้อนอุกกาบาต',cd:9.5,t:'ทุบจากฟ้า',q:1,r:[290,170],s:'crush',d:'กระโดดสูงพ้นจอ มีเงาเตือนจุดตก แล้วพุ่งทุบเหมือนอุกกาบาต ผลึกอเมทิสต์แทงขึ้นเป็นแนว เกราะแตกและเดินช้า'},{n:'กวาดค้อนอเมทิสต์',cd:9,t:'ฟันวงกว้าง',r:[145,90],s:'crush',d:'กวาดค้อนรอบตัววงกว้าง โดนทุกตัวทั้งหน้าและหลัง แล้วได้เกราะผลึก 4 วิ ลดดาเมจที่รับ 10% โดนศัตรูเพิ่มตัวละ 5% (สูงสุด 25%)'},{n:'โล่อเมทิสต์',cd:12,t:'โล่',r:[0,0],s:'ward',self:1,d:'กางโล่ผลึกให้ตัวเอง ดูดดาเมจได้ 18% ของ HP สูงสุด อยู่ 6 วิหรือจนกว่าโล่จะแตก'}],
[{n:'ฝันกลางหิมะ',cd:10,t:'หลับ',q:1,r:[230,150],s:'freeze',d:'หมอกหิมะ เดินช้า ใครอยู่ในหมอกนานจะหลับจนกว่าจะโดนตี'},{n:'นิทราฟื้นใจ',cd:10,t:'ฮีลพื้นที่',r:[0,0],s:'hheal',self:1,d:'เสกสวนหิ่งห้อย 5 วิ เพื่อนที่ยืนในสวนฟื้น HP ต่อเนื่อง'},{n:'ฝันร้าย',cd:9,t:'หวาดกลัว',r:[150,100],s:'freeze',d:'ศัตรูรอบตัววิ่งหนี 1 วิ ถ้าใครกำลังหลับจะโดนแรงกว่าเดิมมาก'}],
[{n:'ก้าวซ้อน',cd:7,t:'วาร์ป',q:1,r:[240,150],s:'cast',d:'ก้าวเต้นไปโผล่ข้างหลังเป้าหมายทันทีแล้วฟาด เกราะแตก'},{n:'จังหวะซ้ำ',cd:12,t:'ระบำ',q:1,r:[230,120],s:'cast',d:'เต้นพลิ้วไปกับริบบิ้น ฟาดศัตรูรอบตัว 5 จังหวะจากหลายทิศ ระหว่างเต้นไม่โดนโจมตี จบด้วยริบบิ้นระเบิดใส่ทุกตัวที่โดน'},{n:'ริบบิ้นห้าสาย',cd:6,t:'ยิงกระจาย',r:[270,90],s:'cast',d:'สะบัดริบบิ้น 5 สายเป็นรูปพัด ยิ่งเข้าใกล้ยิ่งโดนหลายสาย'}],
[{n:'ผีเสื้อพิษ',cd:7,t:'ติดตาม',r:[260,160],s:'cast',d:'ปล่อยผีเสื้อ 3 ตัวบินตามศัตรู โดนแล้วติดพิษซ้อนกันได้'},{n:'ปีกรัตติกาล',cd:7.5,t:'ดูดเลือด',r:[140,110],s:'burn',d:'ดูดเลือดศัตรูรอบตัว ยิ่งติดพิษหลายชั้นยิ่งดูดมาก'},{n:'ฝูงรัตติกาล',cd:9,t:'แปลงร่าง',r:[130,80],s:'ward',self:1,d:'กลายเป็นฝูงผีเสื้อ 1.1 วิ ไม่โดนดาเมจ วิ่งเร็ว ใครที่บินผ่านติดพิษ'}],
[{n:'ตะวันระเบิด',cd:8.5,t:'อุกกาบาต',q:1,r:[240,150],s:'burn',d:'เรียกตะวันลงจุดที่ศัตรูยืน แรงมาก แต่มีวงเตือน 0.9 วิ ให้หลบ'},{n:'เปลวสุริยะ',cd:7.5,t:'ไฟพื้น',r:[190,50],s:'burn',d:'ปูไฟบนพื้นด้านหน้า 4 วิ ใครเดินผ่านโดนเผา ใช้ปิดทางได้'},{n:'ดาบสุริยะแยกร่าง',cd:11,t:'แยกร่าง',q:1,r:[300,130],s:'burn',d:'แยกร่างเงาไฟ 3 ร่างพุ่งฟันเป้าหมายจาก 3 ทิศ ติดไฟ แล้วระเบิดเป็นเสาเพลิง'}],
[{n:'กระดองพุ่ง',cd:9,t:'พุ่งชน',r:[260,50],s:'ward',d:'ห่อตัวด้วยกระดองทองพุ่งชนไกล ลากศัตรูติดไปด้วยแล้วระเบิดเป็นแผ่นเกราะตอนจบ และได้โล่'},{n:'กางป้อม',cd:8.5,t:'สวนกลับ',r:[90,60],s:'ward',d:'กางป้อมทองตั้งรับ 1.4 วิ ลดดาเมจ 60% แล้วกระแทกคืนตามที่รับไว้'},{n:'แผ่นเกราะชิ่ง',cd:7.5,t:'ชิ่ง',q:1,r:[230,140],s:'cast',d:'ขว้างแผ่นเกราะเฟืองชิ่งศัตรูสูงสุด 3 ตัว โดนแล้วเดินช้า'}],
[{n:'โดรนเจาะเกราะ',cd:10,t:'ป้อมปืน',r:[230,150],s:'cast',d:'ตั้งโดรน 8 วิ ยิงศัตรูใกล้ที่สุดเอง ทุกนัดที่ 3 เกราะแตก'},{n:'หน่วยซ่อมบำรุง',cd:9.5,t:'กล่องฮีล',r:[0,0],s:'hheal',self:1,d:'วางกล่องซ่อม 3 กล่อง เพื่อนเดินมาเก็บเพื่อฟื้น HP อยู่ 10 วิ'},{n:'ระเบิดกาว',cd:7.5,t:'ระเบิด',r:[230,140],s:'cast',d:'ขว้างระเบิดโค้ง แตกเป็นกาวกว้าง ศัตรูเดินช้า 2 วิ'}],
[{n:'ใบไม้ร่วง',cd:7,t:'บูมเมอแรง',r:[230,110],s:'cast',d:'ใบไม้พุ่งไปแล้วย้อนกลับ ตีศัตรูและฮีลเพื่อนที่ผ่านทั้งสองรอบ'},{n:'ป่าคืนชีพ',cd:11,t:'ชุบชีวิต',r:[0,0],s:'hheal',self:1,d:'เพื่อนที่ล้มเกิดเร็วขึ้น 2.5 วิพร้อมโล่ คนที่อยู่ใกล้ได้ฮีล'},{n:'รากพันธนาการ',cd:7.5,t:'ตรึง',r:[220,50],s:'crush',d:'รากไม้พุ่งไปตามพื้น ศัตรูขยับไม่ได้ 1.4 วิ แต่ยังตีได้'}],
[{n:'ผนึกชะตา',cd:8.5,t:'ระเบิดเวลา',q:1,r:[230,150],s:'cast',d:'ตีตราเป้าหมาย 3 วิ ยิ่งทีมรุมตี ตอนระเบิดยิ่งแรง'},{n:'ย้อนกระแส',cd:10,t:'ย้อนเวลา',r:[0,0],s:'freeze',self:1,d:'ย้อนตัวเองกลับไปจุดและ HP เมื่อ 3 วิก่อน ระเบิดตรงที่จากมา'},{n:'สลับชะตา',cd:9,t:'สลับที่',q:1,r:[280,170],s:'freeze',d:'สลับตำแหน่งกับศัตรู ใช้ลากตัวหลังเข้ามากลางทีมเรา หรือหนีออกจากวงล้อม'}]]

// กติกาและระบบต่อสู้ของศึกชิงเวลา (ไม่ยุ่งกับหน้าจอ)
const Game=(()=>{
let W=World.W;World.onW(w=>W=w);const{surf,groundY,sy,inX}=World,clamp=(v,a,b)=>v<a?a:v>b?b:v,vr=(a,b)=>a+Math.random()*(b-a)
const RULE={len:120,st:.9,fz:1.1,imm:4,br:1.2,crit:.12,aoe:3,dead:4},TC=['#ff4d5e','#3aa0ff']
const EC={br:'#ff8d48',st:'#ffdf44',fz:'#66ecff',W:'#5adfff',F:'#5adfff',H:'#60ffab',M:'#60ffab',ls:'#ff7aba',poi:'#acff50',burn:'#ff6438',A:'#caa4ff',D:'#fff294'}
const SC_={freeze:'#8ff0ff',ward:'#7fe3ff',hheal:'#7dffb9',burn:'#ffb070',crush:'#ffd27a',cast:'#fff2a8'}
// ---- ทางกระโดดระหว่างแพลตฟอร์ม ----
const edges=[],PAD=[],DC={},ORBS=[]
function remap(pads){edges.splice(0,1e9,...surf.map(()=>[]));PAD.splice(0,99,...pads);for(const k in DC)delete DC[k]
surf.forEach((s,i)=>{for(let x=s.x+14;x<=s.x+s.w-14;x+=12){const y=sy(i,x);let a=-1,b=-1,dn=-1
 surf.forEach((q,j)=>{if(j===i||!inX(j,x,12))return;const Y=sy(j,x),u=y-Y;if(u>8&&u<=86&&(a<0||Y<sy(a,x)))a=j;if(u>8&&u<=152&&(b<0||Y<sy(b,x)))b=j;if(u<-8&&(dn<0||Y<sy(dn,x)))dn=j})
 if(a>=0)edges[i].push({t:'j',to:a,x});if(b>=0&&b!==a)edges[i].push({t:'jj',to:b,x});if(dn>=0&&!s.ground)edges[i].push({t:'d',to:dn,x})}})
for(const x of PAD){const y=groundY(x);let b=-1;surf.forEach((q,j)=>{if(j&&inX(j,x,12)&&y-q.y<=268&&(b<0||q.y<surf[b].y))b=j});if(b>0)edges[0].push({t:'sp',to:b,x})}
ORBS.splice(0,99,...surf.map((_,i)=>i).slice(1).filter(i=>dist(i)[0]<20))}
const dist=to=>{if(DC[to])return DC[to];const d=surf.map(()=>99);d[to]=0;for(let k=0;k<20;k++)edges.forEach((E,i)=>E.forEach(e=>{if(d[e.to]+1<d[i])d[i]=d[e.to]+1}));return DC[to]=d}
remap([240,800,1440,2000])

const S={F:[],time:0,phase:'idle',cnt:3,score:[0,0],orbs:[],me:null,bot:false,quiet:false,nums:[],parts:[],rings:[],shake:0,ents:[],core:{on:0,t:22,p:0,n:[0,0]},caps:[0,0],hook:{},input:{dir:0,down:false,atk:false},len:RULE.len,remote:false}
let R=Math.random,orbT=2,first=false,n=0,cc0=null
const snd=(k,v,f)=>S.quiet||S.hook.snd?.(k,v,f),ban=(a,b,t)=>S.quiet||S.hook.ban?.(a,b,t)
function base(f,wide){f.x=f.team?W-110-(wide?R()*200:f.j*62):110+(wide?R()*200:f.j*62);f.s=f.ls=0;f.y=groundY(f.x);f.vx=f.vy=0;f.jumps=0;f.f=f.team?-1:1}
const pals=f=>S.F.filter(o=>o.team===f.team&&!o.dead),foes=f=>S.F.filter(o=>o.team!==f.team&&!o.dead),front=f=>f.d.rg==='m',pa=f=>f.d.pas[1]
function born(f){f.born=S.time;if(pa(f)==='mav')f.sh+=f.full*.12}

// ======== ผจญภัยร่วมทีม: ด่าน 10 ด่าน มอนสเตอร์ บอส ชีวิต 3 ครั้ง และการชุบ ========
const MNAME=['วารีปีกแก้ว','กระต่ายกุหลาบ','กริฟฟินอรุณ','หน้ากากสุริยัน','ด้วงไพลิน','นกฮูกลานทอง','จิ้งจอกทับทิม','กระดิ่งภูต','เต่าวิหาร','วายุวน','ค้างคาวเสี้ยวจันทร์','คัมภีร์ต้องสาป','แมงกะพรุนดาว','หมาป่าจันทรา','ผู้เก็บวิญญาณ','อสูรถ่าน','แมงป่องผลึก','หอยภูเขาไฟ','กระทิงเหล็ก','ตุ่นหัวสว่าน','อาเรล','โครนอส','เซเลส','วัลคาร์','น็อกซ์','เครนเก็บของลืม','ม้าน้ำเมฆาเงิน','ปลาไหลกลไกเวหา','โกเลมเครนทองแดง','ราชินีโคมดับ','อาชาราตรี','งูนาฬิกาทราย','โกเลมเตาหลอมนาฬิกาทราย','ยักษ์เข็มพันรอบ','อาชาดาราเหนือ','กระทิงกลุ่มดาว','ด้วงเขาเฟืองลาวา','โกเลมรากเวลา','อาชาไร้คนขี่','ยักษ์เข็มสนิม','ผู้ไขลานโลก','เครนเลื่อยสมอ','ฟีนิกซ์สุริยคราส','อสรพิษโซ่วิญญาณ','กริฟฟินเฝ้าระฆัง','มังกรระฆังสิบสอง','สิงห์ราชันไร้วัน','มังกรกระจกเงา','ด้วงกลืนเมือง','ราชินีหิมะดารา','ราชินีแมงกะพรุนจันทรา','ราชินีม่านดำ','กระทิงเงากลางจัตุรัส','ด้วงแบกเงาเมือง','เงาที่ไม่มีเจ้าของ','เม่นกลีบบาน','หมีเปลือกไม้','แพะเขาระฆัง','ปูสมอเรือ','หมาลาวาสองหัว','กระเบนกลุ่มดาว','อัศวินปากกา','นักบวชน้ำวน','มัมมี่นาฬิกา','แมงมุมเฟืองทอง','กวางเขาจันทร์เสี้ยว','อัศวินเกราะกลวง','องครักษ์ปีกทอง','เงาของคิรัน','ทหารไขลานจิ๋ว','ผึ้งไขลาน','กบโคมไฟ','นกนางนวลเข็มทิศ','โกเลมรถราง','สิงโตหินวิหาร','เหยี่ยวพายุทราย','แมงมุมหมึก','หงส์กระจกสี','เสือทรายเวลา','ทหารไอน้ำ','ดวงตาคราส','วิญญาณดาบเก่า','ช่างตีเหล็กโครงกระดูก','นักรบเปลือกหอยดาว','กิ้งก่าผลึก']
const BNAME=['อาเรล · ราชันอรุณ','โครนอส · ยักษ์จักรกล','เซเลส · มังกรดารา','วัลคาร์ · ศิลาหลอม','น็อกซ์ · วิหคคราส']
const MFLY=new Set([26,50]),MBOSS=k=>k>19&&k<25||k>49&&k<55
// [ชื่อด่าน, มอนสเตอร์ที่ออก, จำนวนที่ต้องล้ม, บอส(-1 ไม่มี)]
const STAGE=[['ประตูซากุระ',[1,17,4],12,-1],['ระเบียงหอระฆัง',[7,4,5],14,-1],['ลานนกฮูก',[5,8,1],16,-1],['สะพานทับทิม',[6,2,18],18,-1],['ราชันอรุณ',[1,6,4],10,0],
 ['ทะเลดาวหลังคา',[12,10,9],20,-1],['หอสมุดต้องสาป',[11,3,14],22,-1],['เตาหลอมเวลา',[15,18,16],24,-1],['ป่าหมาป่าจันทรา',[13,19,6],26,-1],['ยอดเข็มนาฬิกา',[13,19,14],12,1]]
const BOSST=[1,6]
function coSetup(party,me,sk){const B=[0,1,2,3,4].map(i=>party[i%party.length]);setup(party,B.slice(0,5),me)
 const tpl=S.F.find(f=>f.team===1);S.F=S.F.filter(f=>f.team===0)
 for(let j=0;j<10;j++){const f={...tpl,j,i:5+j,team:1,dots:[],by:{},hist:[],swh:[],cd:[1e9,1e9,1e9],dead:1e9,mob:null,hp:1,full:1};S.F.push(f)}
 S.F.forEach((f,i)=>f.i=i);for(const f of S.F)if(f.team===0){f.lv=3;f.rv=0;f.down=0}
 if(S.me&&sk)S.me.sk=sk;if(me>=0)for(const f of S.F)if(f.team===0)gearUp(f,GG.stat(f.h));S.len=1e9;S.co={st:0,kills:0,sp:1.5,spawned:0,clr:0,boss:null,won:0,lost:0,n:party.length};coStage(0)}
function mapSetup(h,n){window.SK2?.reset();coSetup([h],h,null);const m=S.me,t=S.F[S.F.length-1];S.F=[m];m.i=0;for(let j=0;j<n;j++)S.F.push({...t,j:j%5,i:j+1,dots:[],by:{},hist:[],swh:[],cd:[1e9,1e9,1e9],dead:1e9,mob:null,hp:1,full:1});Object.assign(S.co,{n:1,boss:null});m.cd=[0,0,0,0];S.nosp=0;S.cnt=0;S.phase='fight'}
// เพิ่ม/ลบผู้เล่นอื่นในสนาม
function pupSync(L){S.F=S.F.filter(f=>!f.pup).concat(L);S.F.forEach((f,i)=>f.i=i)}
function mkPup(h){const d=HERO[h],e=document.createElement('div');e.innerHTML='<u><i></i><s></s></u><em></em>';const f={...S.me,h,d,j:0,team:0,ctl:null,full:d.hp,hp:d.hp,sh:0,at:null,acd:0,cd:[0,0,0],st:0,fz:0,br:0,imm:0,dots:[],inv:0,hit:0,dead:0,tg:null,plan:null,buff:0,tick:0,tk2:0,by:{},born:S.time,res:false,k:0,de:0,a:0,dmg:0,heal:0,dir:0,slow:0,rt:0,rim:0,fe:0,hst:0,th:0,ar:0,sw:0,swh:[],fl:null,dc:0,air:0,hide:0,fim:0,cn:0,cs:0,hist:[],fo:null,lk:null,wp:null,dm:null,bell:false,ss:null,sq:null,g:null,mg:undefined,rl:0,pup:1,el:e,e1:e.querySelector('i'),e2:e.querySelector('s'),em:e.querySelector('em')};return f}
function pupAct(f,a){if(f.dead)return;f.at=null;if(a===2)attack(f,aim(f,...reach(f))||ghost(f));else if(a>2&&a<7){if(window.SK2){SK2.cast(f,a-3);return}if(a>5)return;const s=SKo(f,a-3);use(f,a-3,s.self?null:aim(f,...s.r))}}
// ปล่อยมอนสเตอร์ตามที่แมพกำหนด
// ท่าโจมตีเฉพาะตัว: [ชนิด, ระยะเริ่ม, เวลาท่า, จังหวะเริ่มโดน(สัดส่วน), ความเร็วพุ่ง/รัศมี, แรงเท่า]
// go พุ่งเป็นแนวตรง โดนเฉพาะคนที่ขวางทาง กระโดดข้ามได้ · slam ทุบพื้น โดนคนที่ยืนบนพื้นเดียวกันในรัศมี กระโดดหลบได้
const MOVE={0:["grab",112,1.65,0.6,138,1.4,1],1:["grab",108,1.6,0.55,134,1.4,1],2:["grab",116,1.6,0.55,141,1.5,1],3:["grab",104,1.65,0.61,130,1.4,1],4:["grab",160,1.6,0.52,182,1.45,1],5:["grab",83,1.65,0.59,111,1.45,1],6:["grab",95,1.6,0.57,122,1.45,1],7:["grab",70,1.7,0.55,99,1.4,1],8:["grab",113,1.8,0.58,139,1.5,1],9:["grab",68,1.65,0.54,97,1.4,1],10:["grab",77,1.65,0.6,105,1.4,1],11:["grab",80,1.7,0.5,108,1.45,1],12:["grab",78,1.75,0.59,106,1.45,1],13:["grab",91,1.6,0.53,118,1.5,1],14:["grab",94,1.7,0.52,121,1.5,1],15:["grab",89,1.65,0.53,116,1.55,1],16:["grab",106,1.6,0.52,132,1.5,1],17:["grab",135,1.7,0.56,159,1.5,1],18:["grab",144,1.6,0.5,167,1.6,1],19:["grab",116,1.6,0.5,141,1.5,1],20:["grab",137,1.7,0.5,161,1.65,1],21:["grab",138,1.6,0.55,162,1.7,1],25:["grab",146,1.9,0.37,169,1.45,1],29:["grab",104,1.6,0.61,130,1.55,1],30:["grab",105,1.5,0.5,130,1.6,1],31:["grab",95,1.65,0.74,122,1.55,1],34:["grab",112,1.5,0.43,136,1.6,60],35:["grab",100,1.35,0.58,122,1.6,200],37:["grab",112,1.5,0.48,138,1.65,1],38:["go",190,1.5,0.38,230,1.7],39:["grab",108,1.7,0.38,132,1.6,60],40:["grab",98,1.5,0.71,125,1.65,1],41:["grab",92,1.45,0.56,112,1.6,90],42:["grab",98,1.7,0.63,125,1.6,1],43:["grab",100,1.5,0.51,127,1.55,1],44:["grab",112,1.6,0.44,138,1.6,1],45:["grab",114,1.9,0.66,140,1.7,1],46:["grab",98,1.25,0.45,120,1.6,110],47:["grab",123,1.75,0.7,148,1.7,1],48:["grab",114,1.6,0.42,140,1.75,1],49:["grab",118,1.75,0.69,143,1.6,1],51:["grab",108,1.65,0.69,134,1.6,1],52:["grab",112,1.2,0.54,128,1.65,260],53:["grab",127,1.55,0.49,152,1.7,1],54:["grab",120,1.6,0.72,145,1.7,1],55:["grab",105,1.75,0.51,130,1.6,1],56:["slam",92,1.5,0.58,124,1.45],57:["grab",110,1.5,0.47,134,1.6,160],58:["grab",104,1.3,0.47,128,1.5,60],59:["grab",118,1.4,0.47,142,1.5,1],60:["grab",140,1.5,0.66,164,1.55,1],61:["grab",174,1.8,0.42,195,1.6,1],62:["grab",150,2.0,0.58,173,1.4,1],63:["grab",99,1.4,0.58,126,1.55,1],64:["grab",163,1.6,0.53,185,1.6,1],65:["grab",130,1.5,0.68,155,1.6,1],66:["grab",119,1.7,0.53,144,1.75,1],67:["grab",154,1.65,0.52,177,1.6,1],68:["grab",112,1.15,0.51,138,1.5,1],69:["grab",79,1.2,0.49,107,1.35,1],70:["grab",130,1.45,0.55,154,1.45,1],71:["grab",125,1.35,0.67,150,1.5,1],72:["grab",97,1.45,0.49,124,1.45,1],73:["grab",96,1.35,0.49,123,1.6,1],74:["slam",100,1.3,0.5,128,1.5],75:["grab",113,1.7,0.75,139,1.55,1],76:["grab",114,1.6,0.61,140,1.45,1],77:["grab",121,1.6,0.52,146,1.55,1],78:["grab",112,1.65,0.46,136,1.65,90],79:["grab",99,1.75,0.43,126,1.6,1],80:["grab",143,1.95,0.46,166,1.4,1],81:["grab",72,1.75,0.4,101,1.35,1],82:["grab",64,1.4,0.48,93,1.65,1],83:["grab",152,1.75,0.52,175,1.6,1],84:["grab",130,1.45,0.63,150,1.5,1]}
function mobMove(f,A,dt){const[k,,,p,q,pw]=A.mv,on=A.t>=A.p*A.d,me=f.team,K=f.elite?1.6:1;if(k==='drop'){const h=A.t/(A.p*A.d);f.lift=h<.72?150*Math.sin(Math.min(1,h/.6)*1.57):h<1?150*(1-((h-.72)/.28)**2):0;const s=World.surf[f.s],o=A.o;if(s&&o&&!o.dead&&h>.12&&h<.72){const e=o.x-f.x;f.x=clamp(f.x+Math.sign(e)*Math.min(Math.abs(e),330*dt),Math.max(30,s.x+16),Math.min(W-30,s.x+s.w-16))}}if(k==='dive'){const r=A.t/A.d,s=World.surf[f.s],u=clamp((r-A.p)/(.9-A.p),0,1);if(!s)return;const mv=v=>f.x=clamp(f.x+v*dt,Math.max(30,s.x+16),Math.min(W-30,s.x+s.w-16));if(!on){f.lift=A.mv[6]*Math.sin(Math.min(1,r/A.p*1.3)*1.57);mv(-f.f*70)}else{f.lift=A.mv[6]*Math.max(0,1-u*1.7);if(u<1)mv(f.f*q)}}
 if(k==='web'&&A.wx==null&&A.t>A.d*.22){const o=A.o,s=World.surf[f.s];A.tx=s?clamp(o&&!o.dead?o.x:f.x+f.f*120,s.x+20,s.x+s.w-20):f.x;A.wx=A.tx;A.wy=f.y-190;A.wa=0;A.wk=1.25;ring(A.tx,f.y-3,q,'#b86aff',A.d*.3)}
 if(k==='blink'){const r=A.t/A.d,o=A.o,s=World.surf[f.s];A.al=r<.2?1:r<.3?1-(r-.2)*10:r<.46?0:Math.min(1,(r-.46)*12);if(r>.24&&!A.b0){A.b0=1;burst(f.x,f.y-30,22,['#ffe08a','#e8b64c','#c98a3a'],120)}if(r>.45&&!A.b1&&s){A.b1=1;if(o&&!o.dead&&Math.abs(o.y-f.y)<110)f.x=clamp(o.x-(o.f||1)*62,Math.max(30,s.x+16),Math.min(W-30,s.x+s.w-16)),f.f=o.x<f.x?-1:1;burst(f.x,f.y-30,22,['#ffe08a','#e8b64c','#7ff4ff'],130)}}
 if(k==='beam'){A.bx=30*K;A.by=54*K;A.bm=q*K;A.bh=on?Math.max(0,Math.min(1,(.86-A.t/A.d)*9)):0;if(!on&&A.t<A.d*.2||on&&!A.bh)A.bm=0}
 if(k==='leap'){const u=clamp((A.t/A.d-A.p)/(.88-A.p),0,1),s=World.surf[f.s],o=A.o;f.lift=Math.sin(u*Math.PI)*A.mv[6]*(f.elite?1.3:1);if(A.vx===undefined&&on&&s){const L=A.p*A.d,D_=(.88-A.p)*A.d,x2=clamp(o&&!o.dead?o.x:f.x+f.f*120,Math.max(30,s.x+16),Math.min(W-30,s.x+s.w-16));A.vx=clamp(x2-f.x,-A.mv[1]*1.15,A.mv[1]*1.15)/D_;f.f=A.vx<0?-1:1}if(on&&u<1&&s)f.x=clamp(f.x+A.vx*dt,Math.max(30,s.x+16),Math.min(W-30,s.x+s.w-16));A.u=u}
 if(!on)return;const T=S.F.filter(o=>o.team!==me&&!o.dead&&!A.hit.has(o.i))
 if(k==='go'){const s=World.surf[f.s];if(s){const r_=A.t/A.d,bk=A.mv[6]&&r_>.65;if(bk&&!A.rb){A.rb=1;A.hit.clear();T.length=0}const e=(bk?-1:1)*(1-Math.max(0,r_-.9)/.1);f.x=clamp(f.x+f.f*q*e*dt,Math.max(30,s.x+16),Math.min(W-30,s.x+s.w-16));if(!A.fx){A.fx=1;burst(f.x-f.f*20,f.y-6,10,['#fff6c9','#d8c4a4'],120);snd('heavy',.16,f)}}for(const o of T)if(Math.abs(o.x-f.x)<(f.elite?62:38)&&o.y>f.y-(f.elite?80:46)&&o.y<f.y+30){A.hit.add(o.i);hurt(o,f.d.atk*f.d.bw*1.1*pw,f,{kb:200})}}
 else if(k==='fire'){if(A.t>A.d*.86)return;if(!A.fx)snd('heavy',.26,f);const K=f.elite?1.6:1;if(!(A.fx>A.t-.05)){A.fx=A.t;burst(f.x+f.f*vr(50,q*.95)*K,f.y-vr(24,58)*K,5,['#fff3b0','#ffb52e','#ff6a2a'],110)}for(const o of T){const d=(o.x-f.x)*f.f;if(d>-10&&d<q*K&&Math.abs(o.y-f.y)<50){A.hit.add(o.i);hurt(o,f.d.atk*f.d.bw*1.1*pw,f,{kb:90})}}}
 else if(k==='wave'){if(A.wx==null){A.wx=f.x+f.f*56*K;snd('heavy',.24,f)}A.wx+=f.f*q*dt;const s=World.surf[f.s];A.wy=sy(Math.max(0,f.s),A.wx);const r=A.t/A.d;A.wa=s&&(A.wx<s.x||A.wx>s.x+s.w)?0:Math.min(1,(1-r)*7);if(A.wa>.2)for(const o of T)if(Math.abs(o.x-A.wx)<34&&o.y>A.wy-52&&o.y<A.wy+30){A.hit.add(o.i);hurt(o,f.d.atk*f.d.bw*1.1*pw,f,{kb:160})}}
 else if(k==='leap'){const hit=o=>{A.hit.add(o.i);hurt(o,f.d.atk*f.d.bw*1.1*pw,f,{kb:200})};if(A.mv[7])for(const o of T)if(A.u<1&&Math.abs(o.x-f.x)<44*K&&o.y>f.y-70&&o.y<f.y+26)hit(o);if(A.u>=1&&!A.fx){A.fx=1;ring(f.x,f.y-4,q*K,'#ffd05c',.35);burst(f.x,f.y-4,14,['#fff6c9','#c9a184'],150);snd('heavy',.26,f);for(const o of T)if(!A.hit.has(o.i)&&Math.abs(o.x-f.x)<q*K&&Math.abs(o.y-f.y)<40)hit(o)}}
 else if(k==='shot'){if(A.wx==null){A.wx=f.x+f.f*50*K;A.wy=f.y;snd('heavy',.16,f)}const s=World.surf[f.s];A.wx+=f.f*q*dt;A.wa=Math.min(1,(1-A.t/A.d)*8);if(A.wa>.2)for(const o of T)if(Math.abs(o.x-A.wx)<26&&o.y>A.wy-26&&o.y<A.wy+56){A.hit.add(o.i);hurt(o,f.d.atk*f.d.bw*1.1*pw,f,{kb:90});A.wa=0}}
 else if(k==='dive'){for(const o of T)if(Math.abs(o.x-f.x)<44*K&&o.y>f.y-f.lift-66&&o.y-54<f.y-f.lift+14){A.hit.add(o.i);hurt(o,f.d.atk*f.d.bw*1.1*pw,f,{kb:200})}}
 else if(k==='web'){const u=clamp((A.t/A.d-A.p)/.2,0,1),s=A.t/A.d;A.wy=f.y-190*(1-u*u);A.wa=u<1?Math.min(1,u*6):Math.max(0,Math.min(1,(1-s)*5));if(u>=1&&!A.fx){A.fx=1;burst(A.wx,f.y-6,12,['#7a4fc0','#2a1460','#c08aff'],120);snd('heavy',.2,f);for(const o of T)if(Math.abs(o.x-A.wx)<q*K&&Math.abs(o.y-f.y)<60){hurt(o,f.d.atk*f.d.bw*1.1*pw,f);o.slow=Math.max(o.slow||0,2)}}}
 else if(k==='blink'){if(A.fx)return;A.fx=1;f.vx=f.f*150;snd('heavy',.26,f);for(const o of T){const d=(o.x-f.x)*f.f;if(d>-16&&d<q*K&&Math.abs(o.y-f.y)<52)hurt(o,f.d.atk*f.d.bw*1.1*pw,f,{kb:180})}}
 else if(k==='beam'){if(!A.fx){A.fx=1;snd('heavy',.3,f)}if(A.bh>.3)for(const o of T){const d=(o.x-f.x)*f.f;if(d>0&&d<q*K&&o.y>f.y-A.by-4&&o.y-58<f.y-A.by+8){A.hit.add(o.i);hurt(o,f.d.atk*f.d.bw*1.1*pw,f,{kb:120})}}}
 else if(k==='lob'){const u=clamp((A.t/A.d-A.p)/.42,0,1);if(A.wx==null){const o=A.o,s=World.surf[f.s];A.x0=f.x+f.f*40;A.tx=clamp(o&&!o.dead?o.x:f.x+f.f*150,s?s.x+14:20,s?s.x+s.w-14:W-20);snd('heavy',.16,f)}A.wx=A.x0+(A.tx-A.x0)*u;A.wy=f.y+(sy(Math.max(0,f.s),A.tx)-f.y)*u-Math.sin(u*3.1416)*96+u*30;A.wr=-u*15;A.wa=u<1?1:0;if(u>=1&&!A.fx){A.fx=1;const y=sy(Math.max(0,f.s),A.tx);ring(A.tx,y-4,q*K,'#ff8a3a',.4);burst(A.tx,y-6,20,['#ffb52e','#ff6a2a','#4a3440'],180);S.shake=Math.max(S.shake,2);snd('heavy',.3,f);for(const o of T)if(Math.abs(o.x-A.tx)<q*K&&Math.abs(o.y-y)<56)hurt(o,f.d.atk*f.d.bw*1.1*pw,f,{kb:190})}}
 else if(k==='drop'){if(A.fx)return;A.fx=1;ring(f.x,f.y-4,q*K,'#ffd05c',.4);burst(f.x,f.y-4,18,['#ffd05c','#c9a184','#fff6c9'],170);S.shake=Math.max(S.shake,3);snd('heavy',.3,f);for(const o of T)if(Math.abs(o.x-f.x)<q*K&&Math.abs(o.y-f.y)<76)hurt(o,f.d.atk*f.d.bw*1.1*pw,f,{kb:200})}
// guard ตั้งโล่ดันไปข้างหน้า: ระหว่างตั้งโล่ ดาเมจจากด้านหน้าเหลือ 35% ต้องอ้อมไปตีด้านหลัง
 else if(k==='guard'){const s=World.surf[f.s];if(A.t<A.d*.88&&s)f.x=clamp(f.x+f.f*q*dt,Math.max(30,s.x+16),Math.min(W-30,s.x+s.w-16));for(const o of T){const d=(o.x-f.x)*f.f;if(d>-8&&d<46*K&&Math.abs(o.y-f.y)<50){A.hit.add(o.i);hurt(o,f.d.atk*f.d.bw*1.1*pw,f,{kb:230})}}}
 else if(k==='bind'){if(A.fx)return;A.fx=1;snd('heavy',.2,f);for(const o of T){const d=(o.x-f.x)*f.f;if(d>-14&&d<q*K&&Math.abs(o.y-f.y)<52){hurt(o,f.d.atk*f.d.bw*1.1*pw,f);o.slow=Math.max(o.slow||0,1.8);ring(o.x,o.y-30,34,'#7ff4ff',.5)}}}
 else if(k==='grab'){if(A.fx)return;A.fx=1;f.vx=f.f*(A.mv[6]||140);snd('heavy',.22,f);for(const o of T){const d=(o.x-f.x)*f.f;if(d>-14&&d<q*(f.elite?1.5:1)&&Math.abs(o.y-f.y)<48)hurt(o,f.d.atk*f.d.bw*1.1*pw,f,{kb:120})}}
 else if(!A.fx){A.fx=1;const R_=q*(f.elite?1.6:1);ring(f.x+f.f*30,f.y-4,R_,'#ffd05c',.45);burst(f.x+f.f*34,f.y-4,20,['#c9a184','#8a6a4a','#fff6c9'],190);S.shake=Math.max(S.shake,3);snd('heavy',.3,f);for(const o of T)if(Math.abs(o.x-f.x-f.f*20)<R_&&Math.abs(o.y-f.y)<34&&o.s>=0)hurt(o,f.d.atk*f.d.bw*1.1*pw,f,{kb:240})}}
function mapMon(f,o){monShape(f,o.k,false,o.hp,o.atk);Object.assign(f,{full:o.hp,hp:o.hp,sh:0,dead:0,at:null,dots:[],st:0,fz:0,br:0,inv:.5,buff:0,slow:0,by:{},tg:null,plan:null,wp:null,fo:null,lk:null,dm:null,sw:0,hide:0,cn:0,fl:null,acd:.8+R(),cd:[1e9,1e9,1e9],res:false,ml:o.lv,elite:!!o.elite,x:o.x,y:sy(o.s,o.x),s:o.s,ls:o.s,vx:0,vy:0,jumps:0,f:R()<.5?1:-1,ag:0,wt:0,home:o.s});if(o.elite&&!MBOSS(o.k))f.d.name='จ่าฝูง '+f.d.name;born(f);ring(f.x,f.y-30,o.elite?120:44,o.elite?'#ffcf5c':'#c79bff',.5);return f}
// ใส่อุปกรณ์สวนให้ฮีโร่ทีมเรา (gear.js) · g = ค่ารวมที่ตรวจเพดานแล้ว
function gearUp(f,g){if(!g||f.mob!=null)return;f.g=g;f.full=Math.round(f.d.hp*(1+g.hp/100)+g.hf);f.hp=f.full}
// ศึกออนไลน์: ช่องเรียงตามห้อง (ผู้เล่นก่อน แล้ว AI) ทุกเครื่องได้ลำดับตัวละครตรงกัน
function coNet(sl,n){coSetup(sl.slice(0,n).map(x=>x.h),-1,null);sl.slice(0,n).forEach((x,i)=>{if(x.sk)S.F[i].sk=x.sk;gearUp(S.F[i],GG.read(x.e))})}
function monShape(f,k,boss,hp,atk){const fly=!boss&&MFLY.has(k),tp=boss?BOSST[k]??6:fly?2:0;f.h=tp;f.mob=k;f.boss=!!boss;f.d={...HERO[tp],name:boss?BNAME[k]:MNAME[k],hp,atk,pas:['','',''],r:boss?96:MOVE[k]?.[1]||(fly?230:52),as:boss?1.1:fly?1.5:1.25,hits:1,rg:fly?'r':'m',role:boss?0:1}}
const stageBan=i=>{const T=STAGE[i];ban('ด่าน '+(i+1)+' · '+T[0],T[3]>=0?'บอส '+BNAME[T[3]]:'ล้มมอนสเตอร์ '+T[2]+' ตัว',-1);snd('go',.6)}
const clearBan=i=>{window.gardenWin?.('coop',STAGE[i][3]>=0?'boss':'stage');{const b=STAGE[i][3]>=0;const u=GG.exp((b?260:120)*Math.pow(1.25,i)*(1+(S.me?GG.stat(S.me.h).exp:0)/100));if(u)setTimeout(()=>ban('เลเวลสวน '+u,'ได้แต้มสถานะ 5',0),1400);GG.dust(b?8:3);if(b||Math.random()<.4*(1+(S.me?GG.stat(S.me.h).drop:0)/100))GG.drop(i/STAGE.length,b);GG.take({t:'coin',n:Math.round((b?260:90)*(1+i*.4))});GG.take({t:'ore',k:GG.pick(3+i*3),n:b?4:2});if(b&&Math.random()<.08)GG.take({t:'card',k:20+STAGE[i][3]})};ban('ผ่านด่าน '+(i+1)+'!',i>=STAGE.length-1?'':'ด่านต่อไปกำลังมา · ฟื้น HP',0);snd('finish',.6)}
function monDie(o){burst(o.x,o.y-30,o.boss?60:22,['#c79bff','#fff','#ffd05c'],o.boss?320:180);ring(o.x,o.y-30,o.boss?180:70,'#c79bff',.5);snd(o.boss?'down':'light',.5);S.shake=Math.max(S.shake,o.boss?10:2);if(o.boss)ban(o.d.name+' พ่ายแพ้!','',0)}
// เครื่องเพื่อน: รับสถานะด่านจากเจ้าของห้อง
function coRecv(v){const c=S.co;if(!c)return;if(v[0]!==c.st){c.st=v[0];stageBan(c.st)}if(v[2]>0&&!(c.clr>0))clearBan(c.st);c.clr=v[2];c.kills=v[1];c.boss=v[3]>=0?S.F[v[3]]||null:null;c.won=v[4];c.lost=v[5]}
function coStage(i){const c=S.co;Object.assign(c,{st:i,kills:0,spawned:0,sp:2,clr:0,boss:null});const T=STAGE[i]
 if(T[3]>=0){c.boss=spawnMon(S.F.find(f=>f.team===1),T[3],true)}
 stageBan(i)}
const pScale=()=>.55+.2*S.co.n
function spawnMon(f,k,boss){const st=S.co.st,lv=1+st*.3,ps=pScale(),fly=!boss&&MFLY.has(k),tp=boss?BOSST[k]??6:fly?2:0,H=HERO[tp]
 const hp=Math.round((boss?5200*(k?1.7:1):300)*lv*ps),atk=Math.round((boss?66:24)*(1+st*.16))
 const d={...H,name:boss?BNAME[k]:MNAME[k],hp,atk,pas:['','',''],r:boss?96:fly?230:52,as:boss?1.1:fly?1.5:1.25,hits:1,rg:fly?'r':'m',role:boss?0:1}
 Object.assign(f,{h:tp,d,mob:k,boss:!!boss,full:hp,hp,sh:0,dead:0,at:null,dots:[],st:0,fz:0,br:0,inv:.6,buff:0,slow:0,by:{},tg:null,plan:null,wp:null,fo:null,lk:null,dm:null,sw:0,hide:0,cn:0,fl:null,acd:.8+R(),cd:boss?[3,5,7]:[1e9,1e9,1e9],res:false,k:0,de:0,a:0,dmg:0,heal:0})
 let best=null,bd=-1;for(let n=0;n<14;n++){const i=R()*surf.length|0,q=surf[i],x=q.x+30+R()*Math.max(1,q.w-60),dm=Math.min(...S.F.filter(p=>p.team===0&&!p.dead).map(p=>Math.abs(p.x-x)+Math.abs(p.y-q.y)),9999);if(dm>bd){bd=dm;best=[i,x,q]}if(dm>520)break}
 if(boss){f.x=W*.72;f.y=groundY(f.x)-60}else{f.x=best[1];f.y=best[2].y-60}f.s=-1;f.ls=0;f.vx=0;f.vy=0;f.jumps=1;f.f=f.x>W/2?-1:1;born(f);ring(f.x,f.y-30,boss?120:50,boss?'#ff5a7a':'#c79bff',.5);return f}
function coKill(o,by){if(S.mp)S.mp.kill(o,by);Object.assign(o,{hp:0,sh:0,dead:1e9,at:null,dots:[],fz:0,st:0,br:0,fo:null,lk:null,wp:null,sw:0,fl:null});by.k++;S.score[0]++;const c=S.co;if(!o.boss)c.kills++
 for(const f of S.F)if(f.team===0&&f!==by&&S.time-(o.by[f.h]??-9)<5)f.a++
 if(!S.quiet){ev(3,by.i,o.i,0,0);burst(o.x,o.y-30,o.boss?60:22,['#c79bff','#fff','#ffd05c'],o.boss?320:180);ring(o.x,o.y-30,o.boss?180:70,'#c79bff',.5);snd(o.boss?'down':'light',.5);S.shake=Math.max(S.shake,o.boss?10:2);if(o.boss)ban(o.d.name+' พ่ายแพ้!','',0)}}
function coDown(o){if(S.mp){S.mp.down(o);return}o.lv=Math.max(0,o.lv-1);if(o.lv<=0){o.down=1;o.dead=1e9;o.rv=0}}
function revSay(p){ring(p.x,p.y-30,70,'#9dffb0',.6);snd('go',.5);ban((p.nick||p.d.name)+' กลับมาแล้ว!','',0)}
function revive(p){Object.assign(p,{dead:0,down:0,hp:p.full*.45,inv:1.8,rv:0,mg:undefined,rl:0});if(p.lv<1)p.lv=1;p.tp++;born(p);revSay(p)}
function coAi(f,E){if(f.mob!=null||f.ctl)return false;const d=S.F.find(p=>p.team===0&&p.down);if(!d)return false;if(E.some(e=>Math.abs(e.x-f.x)<200&&Math.abs(e.y-f.y)<70))return false;if(Math.abs(d.x-f.x)>40||Math.abs(d.y-f.y)>60){nav(f,d.ls||0,d.x);return true}return true}
function coTick(dt){if(S.mp){S.mp.tick(dt);return}const c=S.co,T=STAGE[c.st],P=S.F.filter(f=>f.team===0),M=S.F.filter(f=>f.team===1)
 for(const p of P)if(p.down){const h=P.some(q=>!q.dead&&Math.abs(q.x-p.x)<70&&Math.abs(q.y-p.y)<70);p.rv=h?p.rv+dt:Math.max(0,p.rv-dt*.5);if(p.rv>=3)revive(p)}
 if(c.clr>0){c.clr-=dt;if(c.clr<=0){if(c.st>=STAGE.length-1){c.won=1;S.phase='end';S.hook.end?.();return}for(const p of P){if(p.down)revive(p);p.hp=Math.min(p.full,p.hp+p.full*.5)}coStage(c.st+1)}return}
 if(P.every(p=>p.down)){c.lost=1;S.phase='end';if(!S.quiet)S.hook.end?.();return}
 const done=T[3]>=0?c.boss&&c.boss.dead:c.kills>=T[2]
 if(done){c.clr=3.2;for(const m of M)if(!m.dead){m.dead=1e9;burst(m.x,m.y-30,10,['#c79bff','#fff'],120)}clearBan(c.st);return}
 const cap=Math.min(9,3+c.n+Math.floor(c.st/2)),alive=M.filter(m=>!m.dead).length;c.sp-=dt
 if(c.sp<=0&&alive<cap+(c.boss?1:0)&&(T[3]>=0||c.spawned<T[2])){const f=M.find(m=>m.dead&&m!==c.boss);if(f){spawnMon(f,T[1][R()*T[1].length|0],false);c.spawned++}c.sp=T[3]>=0?2.6:.9}}
function setup(A,B,me,seed){R=World.rng(seed??(Math.random()*1e9|0));Object.assign(S,{time:0,score:[0,0],orbs:[],nums:[],parts:[],rings:[],shake:0,cnt:3.4,bot:false,remote:false,ents:[],core:{on:0,t:22,p:0,n:[0,0]},caps:[0,0]});orbT=1.5;first=false;n=0;cc0=null
 S.F=[];[A,B].forEach((t,k)=>t.forEach((h,j)=>{const d=HERO[h],f={h,d,j,i:k*5+j,team:k,ctl:null,full:d.hp,hp:d.hp,sh:0,at:null,acd:R()*.4,cd:[1.5+R()*2,3+R()*2,2.5+R()*3],st:0,fz:0,br:0,imm:0,dots:[],inv:0,hit:0,dead:0,tT:R(),tg:null,plan:null,kt:0,buff:0,t:R()*9,tick:R()*3,tk2:0,by:{},born:0,res:d.pas[1]==='vos',k:0,de:0,a:0,dmg:0,heal:0,kl:0,drop:-1,dir:0,slow:0,rt:0,rim:0,fe:0,fd:1,hst:0,th:0,ar:0,sw:0,swh:[],fl:null,dc:0,air:0,hide:0,fim:0,cn:0,cs:0,tp:0,hist:[],fo:null,lk:null,wp:null,dm:null,bell:false};base(f);S.F.push(f)}))
 S.F.forEach(born);S.F.filter(f=>pa(f)==='tal').forEach(f=>pals(f).filter(front).forEach(o=>o.sh+=o.full*.1));S.me=S.F.find(f=>f.team===0&&f.h===me)||null;if(S.me){S.me.cd=[.5,1,1.5];S.me.ctl=S.input}}
const cost=(f,o)=>dist(o.ls)[f.ls]*210+Math.abs(f.x-o.x)*(f.ls===o.ls?1:.6)

// ---- ตัวเลขและประกาย ----
const ev=(...a)=>S.remote||S.quiet||S.hook.ev?.(a)
function num(f,v,c,big,by){if(S.quiet)return;v=Math.round(v);ev(1,f.i,v,c,big?1:0,by.i);S.nums.push({x:f.x+vr(-14,14),y:f.y-40,v:(c===4?'+':c===5?'โล่ ':'')+fmt(v),c,big,t:0,mine:by===S.me||f===S.me});if(c<2){f.hit=.14;if(!S.sk2)S.hook.hit?S.hook.hit(f,by,big,v):burst(f.x,f.y-30,3,['#fff',TC[by.team]]);S.sk2||snd(big?(by===S.me?'crit':'heavy'):'light',by===S.me||f===S.me?.34:.16,f);if(f===S.me)S.shake=Math.max(S.shake,big?5:2.5)}}
// รหัส: 0-1 และ 5 ชื่อสกิล 1-3 · 2 รอดตาย 3 พลังเวลา 4 ฟื้นเวลา
function tell(f,k){if(S.quiet)return;ev(2,f.i,k);const me=f===S.me;if(k<2||k===5){const s=SKo(f,k===5?2:k);say(f,s.n,SC_[s.s]);snd(s.s,me?.5:.22,f)}else if(k===2){say(f,'พลิกชะตา!','#d398ff');burst(f.x,f.y-30,26,['#d398ff','#fff'])}else{const b=k===3;say(f,b?'พลังเวลา +30%':'ฟื้นเวลา',b?'#ffd05c':'#60ffab');burst(f.x,f.y-24,18,[b?'#ffd05c':'#60ffab','#fff']);snd('heal',me?.5:.2)}}
function say(f,t,c){if(!S.quiet)S.nums.push({x:f.x,y:f.y-88,v:t,c:9,col:c,t:0,say:1,mine:f===S.me})}
function burst(x,y,k,c,sp=130){if(S.quiet)return;for(let i=0;i<k;i++){const a=vr(0,6.3),q=vr(.3,1)*sp;S.parts.push({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-40,t:0,l:vr(.25,.6),c:c[i%c.length],s:vr(1.5,4)})}}
const ring=(x,y,r,c,l,e)=>S.quiet||S.rings.push({x,y,t:0,l,c,r,e}),fmt=v=>Math.round(v).toLocaleString('en-US')

// ---- ดาเมจ โล่ ฮีล ----
function shield(o,v,by){if(o.dead)return;const a=Math.min(o.full*.4-o.sh,v);if(a>0){o.sh+=a;by.heal+=a;if(a>6)num(o,a,5,0,by)}}
function heal(o,v,by){if(o.dead)return;if(pa(by)==='sen')v*=1.2;v*=1+(by.g?.hb||by.hb||0)/100;const q=Math.min(v,o.full-o.hp);o.hp+=q;by.heal+=q;if(q>6)num(o,q,4,0,by)}
const weak=f=>pals(f).reduce((a,b)=>a.hp/a.full<b.hp/b.full?a:b)
// ผู้เล่นอื่นในแมพ (pup) เล่นท่าซ้ำเพื่อให้เห็นเอฟเฟกต์เท่านั้น ดาเมจจริงมาจากเครื่องของเขาเอง
function hurt(o,v,by,opt={}){if(o.dead||o.inv>0||o.pup||by.pup)return 0;if(o.g&&o.g.ev&&by.mob!=null&&!opt.dot&&R()*100<o.g.ev){say(o,'หลบ!','#bfefff');return 0}const c=pa(by);let crit=false;if(o.sl&&!opt.soft&&!opt.dot){o.sl=0;o.st=0}
 if(!opt.dot&&!opt.th){if(o.br>0)v*=RULE.br*(c==='kir'?1.2:1);if(c==='vey'&&o.fz>0)v*=1.3;if(c==='rou'&&o.hp<o.full*.5)v*=1.25;if(c==='tev'&&S.time-by.born<10)v*=1.25;if(c==='sil'&&o.dots.some(d=>d.p))v*=1.25;if(by.buff>0)v*=1.3;if(c==='ore'&&opt.area)v*=1.15;v*=.9+R()*.2;if(opt.fc??R()<RULE.crit+(by.g?by.g.cr/100:0)){v*=1.5+(by.g?by.g.cd/100:0);crit=true}}
 if(by.g&&o.mob!=null&&!opt.th){v*=(1+(by.g.pw??by.g.atk)/100)*GG.hit(by.g,o.boss);if(by.g.ls&&!by.dead)by.hp=Math.min(by.full,by.hp+Math.min(v*by.g.ls/100,by.full*.03))}if(o.g&&!opt.th)v*=GG.cut(o.g);if(o.at?.mv?.[0]==='guard'&&o.at.t>o.at.d*.2&&(by.x-o.x)*o.f>0)v*=.35;if(S.mp&&!opt.th)v*=S.mp.mod(o,by)
 if(pa(o)==='bro')v*=.88;if(o.bell)v*=.65;if(o.gu>0)v*=.62;if(o.cn>0){o.cs+=v*.6;v*=.4}if(o.ar>0)v*=1-o.arv;if(o.dm&&by.team!==o.team)o.dm.v+=v;if(!opt.ln){const l=S.F.find(p=>p.lk&&p.lk.o===o&&!p.dead&&p!==o);if(l){hurt(l,v*.25,by,{ln:1,dot:1});v*=.75;if(o.dead)return 0}}let q=v;if(o.sh>0){const s=Math.min(o.sh,q);o.sh-=s;q-=s;if(o.sh<=0&&o.th>0){o.th=0;if(!S.quiet)burst(o.x,o.y-30,16,['#c06bff','#f0d4ff'],190)}}o.hp-=q;by.dmg+=v;o.by[by.h]=S.time;if(o.g?.thn&&by.team!==o.team&&!by.dead&&!opt.th&&!opt.dot)hurt(by,v*GG.refl(o.g,by.g),o,{th:1,soft:1,fc:false})
 num(o,v,opt.dot?3:by.team,crit,by);if(!opt.dot&&opt.kb&&o.s>=0)o.vx=(Math.sign(o.x-by.x)||by.f)*opt.kb
 if(o.dum)o.idl=0;if(o.hp<=0){if(o.dum){o.hp=o.full;o.dn=1;o.fz2=0;o.st=0;o.dots=[]}else die(o,by)}return v}
function die(o,by){if(o.res){o.res=false;o.hp=o.full*.15;o.inv=1;tell(o,2);return}
 if(S.co&&o.mob!=null){coKill(o,by);return}
 Object.assign(o,{rt:0,fe:0,hst:0,th:0,ar:0,sw:0,fl:null,slow:0,hide:0,cn:0,fo:null,lk:null,wp:null,dm:null,sl:0,zz:0,hist:[],ss:null,sq:null,hp:0,sh:0,dead:RULE.dead,kl:0,at:null,dots:[],fz:0,st:0,br:0});o.de++;by.k++;by.kl++;S.score[by.team]++;for(const f of S.F)if(f.team===by.team&&f!==by&&S.time-(o.by[f.h]??-9)<5)f.a++;o.by={}
 if(S.co&&o.team===0)coDown(o);const fst=!first;first=true;killed(o,by,fst,by.kl)}
function killed(o,by,fst,kl){if(S.quiet)return;ev(3,by.i,o.i,fst?1:0,kl);S.hook.die?S.hook.die(o,by):burst(o.x,o.y-30,30,[TC[o.team],'#fff','#ffd05c'],210);ring(o.x,o.y-30,90,TC[o.team],.5);snd('down',.5);S.shake=Math.max(S.shake,4);S.hook.kill?.(by,o)
 if(S.co){if(o.team===0)ban((o.nick||o.d.name)+' ล้ม!',S.mp?'กลับจุดเริ่มแมพใน 4 วิ':o.down?'รอเพื่อนชุบ':'ชีวิตเหลือ '+o.lv,1)}else if(fst){ban('ล้มคนแรก!',by.d.name+' เปิดศึก',by.team)}else if(by===S.me)ban('ล้ม '+o.d.name+'!',kl>2?'ล้มรวด '+kl+' คน':'',0);else if(kl===3)ban(by.d.name+' ล้มรวด 3','',by.team)}

// ---- สกิล ----
const SWX=36,swR=(f,last)=>(f.d.role===0?80:70)*(last?1.35:1)
const ghost=f=>({x:f.x+f.f*(front(f)?46:f.d.r*.8),y:f.y,dead:1,full:1,hp:0})
const SKo=(f,i)=>f.sk?SKILL[f.sk[i][0]][f.sk[i][1]]:SKILL[f.h][i]
// แผนที่โลก: สกิลใช้ SP (ต้นทุน A/S/D) และคูลดาวน์คงที่ 1 วิ แยกกันแต่ละสกิล
const MCD=1
// ปรับตามดาเมจจริงต่อครั้งของแต่ละสกิล ให้กดสกิลเดียวรัว ๆ ไม่คุ้มกว่าใช้สลับกัน (ค่ากลาง 15/25/40)
const SPC=[[30,18,40],[15,18,30],[30,25,25],[15,20,28],[20,25,40],[28,20,28],[30,22,38],[26,22,28],[25,25,28],[30,26,28],[32,38,30],[10,20,32],[12,20,30],[30,22,28],[10,22,28]]
function use(f,i,o){const s=SKo(f,i);if(S.mp&&f===S.me){f.cd[i]=MCD;f.sp-=SPC[f.h][i]}else f.cd[i]=s.cd;if(f.rl>0)f.rl=Math.max(.05,f.rl-.5);else if(f.mg<MAG(f))f.mg++;f.at={m:i+3,t:0,d:f.h===1&&i===2?1.25:f.h===9&&i===1?.95:.62,p:f.h===1&&i===2?.12:f.h===9&&i===1?.45:.4,i,o:s.self||!o?{x:f.x+f.f*(s.self?20:150),y:f.y,dead:1,full:1,hp:0}:o,g:o&&!o.dead?o:null,sup:!!s.self};if(!s.self&&o)f.f=o.x<f.x?-1:1;f.vx*=.3;tell(f,i===2?5:i)}
// ---- ของที่อยู่ในสนาม: กระสุน พื้นที่ กับดัก ป้อม ----
// k: 0 เข็ม 1 หอกน้ำแข็ง 2 ค้อนโซ่ 3 ผีเสื้อ 4 ใบไม้ · 5 ระฆัง 6 พายุ 7 ยันต์ 8 กำแพง 9 หมอก 10 สวน 11 อุกกาบาต 12 ไฟพื้น 13 โดรน 14 กล่อง 15 ฟองเวลา 16 แสงเส้น 17 วงระเบิด
// 18 มีดสั้น 19 ลูกแก้ว 20 โล่ชิ่ง 21 ระเบิดกาว 22 ลม/ราก
const PR=b=>b.k<5||b.k>17&&b.k<22
let eid=0
const add=o=>{o.t=0;o.id=eid=(eid+1)%2900;S.ents.push(o);return o}
const fx=(k,x,y,r,by,l=.35,x2=0,y2=0)=>S.quiet||add({k,x,y,r,by,team:by.team,l,x2,y2,fx:1})
const M=(f,v)=>f.d.atk/100*v*f.d.pw
const immune=e=>e.imm>0||e.inv>0
function stun(e,t){if(e.dead||immune(e))return;e.st=t;e.at=null;e.fo=null;e.imm=RULE.imm;e.cn=0}
function ice(e,t){if(e.dead||immune(e))return;e.fz=t;e.at=null;e.fo=null;e.imm=RULE.imm;e.cn=0}
function doze(e,t){if(e.dead||immune(e))return;e.st=t;e.sl=1;e.at=null;e.imm=RULE.imm+1;e.cn=0}
function push(e,vx,t,vy){if(e.dead||e.inv>0||e.fim>0)return;e.fo={vx,t};e.fim=1.2;e.at=null;if(vy){e.s=-1;e.vy=vy;e.jumps=1}}
const dot=(e,by,v,p)=>{if(!e.dead)e.dots.push({v:M(by,v),n:3,t:.8,by,p,c:p?EC.poi:EC.burn})}
function blink(f,x,s,y){f.x=clamp(x,18,W-18);if(s>=0&&!surf[s].ground)f.x=clamp(f.x,surf[s].x+4,surf[s].x+surf[s].w-4);f.s=f.ls=s<0?0:s;f.y=s<0?Math.min(y,groundY(f.x)):sy(s,f.x);if(s<0)f.s=-1;f.vx=f.vy=0;f.jumps=0;f.plan=null;f.tp++}
const near=(f,x,y,r)=>foes(f).filter(e=>Math.hypot(e.x-x,e.y-30-y)<r),mates=(f,x,y,r)=>pals(f).filter(e=>Math.hypot(e.x-x,e.y-30-y)<r)
const shot=(f,o,k,sp,l,ex={})=>{let dx=f.f,dy=0;if(o&&!o.dead){const X=o.x-f.x,Y=clamp((o.y-f.y),-Math.abs(X)*.75,Math.abs(X)*.75),n=Math.hypot(X,Y)||1;dx=X/n;dy=Y/n}return add({k,x:f.x+f.f*18,y:f.y-32,vx:dx*sp,vy:dy*sp,l,by:f,team:f.team,hit:[],...ex})}
function stealthHit(f){if(f.hide>0){f.hide=0;return 2.3}return 1}
const CAST0=[
[(f,o)=>shot(f,o,0,640,.52),f=>{fx(15,f.x,f.y-30,125,f,1.1);for(const e of near(f,f.x,f.y-30,125)){hurt(e,M(f,115),f);stun(e,1)}S.ents=S.ents.filter(b=>!(PR(b)&&b.team!==f.team&&Math.hypot(b.x-f.x,b.y-f.y+30)<190))},(f,o)=>{f.ss={n:3,t:0,o}}],
[f=>{add({k:5,x:f.x,y:f.y,r:120,l:3.5,by:f,team:f.team});mates(f,f.x,f.y-30,125).forEach(p=>shield(p,M(f,95),f))},f=>{fx(17,f.x,f.y-20,90,f,.3);add({k:40,x:f.x+f.f*24,y:f.y,vx:f.f*560,vy:0,l:.6,by:f,team:f.team,hit:[],v:M(f,85)})},f=>{f.sq={k:'bell',n:3,t:0}}],
[(f,o)=>add({k:6,x:f.x+f.f*50,y:f.y,vx:f.f*95,r:68,l:2.6,tk:0,by:f,team:f.team}),f=>{const L=S.ents.filter(b=>b.k===7&&b.by===f);if(L.length>1)L[0].l=0;add({k:7,x:f.x,y:f.y,r:30,l:14,by:f,team:f.team})},(f,o)=>{const x=o&&!o.dead?o.x:f.x+f.f*70;fx(22,x,f.y,62,f,.8);fx(22,f.x,f.y,30,f,.5);for(const e of foes(f))if(Math.abs(e.x-x)<66&&Math.abs(e.y-f.y)<80){hurt(e,M(f,135),f,{area:1});if(!e.dead&&e.inv<=0){e.s=-1;e.vy=-560;e.jumps=2;e.at=null;e.plan=null;e.air=.7;e.tp++}}f.s=-1;f.vy=-560;f.jumps=1;f.plan=null;f.tp++}],
[f=>{const P=pals(f).filter(p=>p!==f);if(!P.length){heal(f,M(f,120),f);return}f.lk={o:P.reduce((a,b)=>a.hp/a.full<b.hp/b.full?a:b),t:5,k:0}},f=>{const w=weak(f);heal(w,M(f,235),f);Object.assign(w,{dots:[],br:0,slow:0,cut:0});if(w.st>0||w.fz>0)w.st=w.fz=0;fx(16,f.x,f.y-34,0,f,.4,w.x,w.y-34)},(f,o)=>shot(f,o,19,205,1.6)],
[(f,o)=>{f.sq={k:'chain',n:4,t:0,hit:[],o};f.inv=Math.max(f.inv,.5)},(f,o)=>{let a=f,e=o,v=125;const H=[];for(let i=0;i<4&&e;i++){fx(16,a.x,a.y-34,5+i,f,.35,e.x,e.y-34);hurt(e,M(f,v),f,{area:i});if(!i)stun(e,.6);H.push(e);v*=.75;a=e;e=foes(f).filter(z=>!H.includes(z)&&Math.hypot(z.x-a.x,z.y-a.y)<200).sort((p,q)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(q.x-a.x,q.y-a.y))[0]}},f=>{f.hst=4;fx(17,f.x,f.y-30,60,f,.4)}],
[(f,o)=>shot(f,o,1,520,.74),f=>{for(const b of S.ents)if(b.k===8&&b.by===f)b.l=0;add({k:8,x:clamp(f.x+f.f*62,20,W-20),y:f.y,r:16,l:4,by:f,team:f.team});shield(f,M(f,90),f)},f=>{let n=0;for(const e of near(f,f.x,f.y-30,340)){if(e.fz>0||e.slow>0){e.fz=0;e.slow=0;fx(17,e.x,e.y-30,60,f,.45);hurt(e,M(f,215),f,{area:1});n++}}for(const b of S.ents)if(b.k===8&&b.by===f&&b.t<b.l){b.l=0;n++;fx(17,b.x,b.y-30,115,f,.5);for(const e of near(f,b.x,b.y-30,115))hurt(e,M(f,170),f,{area:1})}if(!n){fx(17,f.x,f.y-30,110,f,.45);for(const e of near(f,f.x,f.y-30,110))hurt(e,M(f,100),f,{area:1})}}],
[(f,o)=>{const T=.8,dx=clamp(o.x-f.x,-300,300),dy=clamp(o.y-f.y,-160,200);f.s=-1;f.jumps=2;f.vy=(dy-500*T*T)/T;f.fo={vx:dx/T,t:T,slam:1,met:1,v:M(f,140)};f.drop=-1;if(!S.quiet)add({k:49,fx:1,x:f.x+dx,y:o.y,r:150,by:f,team:f.team,l:T})},f=>{if(!S.quiet){add({k:45,fx:1,x:f.x+f.f*8,y:f.y-32,r:150,f:f.f,last:1,p1:6,p2:6,by:f,team:f.team,l:.45});S.shake=Math.max(S.shake,f===S.me?6:2)}
 let n=0;for(const e of foes(f)){const d=(e.x-f.x)*f.f;if(e.inv<=0&&Math.hypot(d,(e.y-f.y)*1.2)<(d<0?132:165)){n++;hurt(e,M(f,80),f,{area:1,kb:150})}}
 f.ar=4;f.arv=Math.min(0.25,0.05+.05*Math.max(1,n))},f=>{f.th=6;shield(f,f.full*0.18,f);fx(17,f.x,f.y-30,60,f,.4)}],
[(f,o)=>add({k:9,x:o.x,y:o.y,r:88,l:4,tk:0,by:f,team:f.team,hit:[]}),f=>add({k:10,x:f.x,y:f.y,r:112,l:5,tk:0,by:f,team:f.team}),f=>{fx(17,f.x,f.y-30,155,f,.5);for(const e of near(f,f.x,f.y-30,155)){const z=e.sl;hurt(e,M(f,z?250:95),f,{area:1});if(!e.dead&&!z&&!immune(e)){e.fe=1;e.fd=Math.sign(e.x-f.x)||1;e.at=null;e.imm=3}}}],
[(f,o)=>{if(o.dead)return;const b=o.f||1;fx(16,f.x,f.y-34,2,f,.3,o.x,o.y-34);blink(f,o.x-b*34,o.s,o.y);f.f=Math.sign(o.x-f.x)||1;hurt(o,M(f,170)*stealthHit(f),f);if(!o.dead)o.br=3.5},(f,o)=>{f.sq={k:'dance',n:5,t:0,m:[],o};f.inv=Math.max(f.inv,1.2);f.dots=[]},(f,o)=>{const a0=o&&!o.dead?Math.atan2(clamp(o.y-f.y,-70,70),Math.abs(o.x-f.x)):0,q=stealthHit(f);S.quiet||add({k:53,fx:1,r:4,f:f.f,x:f.x,y:f.y,by:f,team:f.team,l:.5});for(let i=-2;i<3;i++){const a=a0+i*.15;add({k:18,x:f.x+f.f*18,y:f.y-32,vx:Math.cos(a)*f.f*590,vy:Math.sin(a)*590,l:.5,by:f,team:f.team,hit:[],q})}}],
[(f,o)=>{for(let i=-1;i<2;i++)add({k:3,x:f.x+f.f*20,y:f.y-40+i*14,vx:f.f*200,vy:i*130,l:3.2,by:f,team:f.team,hit:[]})},f=>{fx(17,f.x,f.y-30,165,f,.5);let h=0;for(const e of near(f,f.x,f.y-30,165)){const n=Math.min(4,e.dots.filter(d=>d.p).length);h+=hurt(e,M(f,85+45*n),f,{area:1});if(n)e.dots=e.dots.filter(d=>!d.p);fx(16,e.x,e.y-34,3,f,.4,f.x,f.y-34)}heal(f,h*.5,f)},f=>{f.sw=1.1;f.inv=Math.max(f.inv,1.1);f.swh=[];f.dots=[];S.quiet||add({k:53,fx:1,r:1,f:f.i,x:f.x,y:f.y,by:f,team:f.team,l:.5});fx(17,f.x,f.y-30,60,f,.4)}],
[(f,o)=>add({k:11,x:o.x,y:o.y,r:95,l:.9,by:f,team:f.team}),f=>add({k:12,x:f.x+f.f*112,y:f.y,r:88,l:4,tk:0,by:f,team:f.team}),(f,o)=>{f.sq={k:'clone',n:3,t:.05,o}}],
[f=>{shield(f,M(f,150),f);f.fo={vx:f.f*540,t:.62,ram:1,tw:1,v:M(f,80),hit:[]}},f=>{f.cn=1.4;f.cs=0},(f,o)=>add({k:20,x:f.x+f.f*18,y:f.y-32,vx:f.f*480,vy:0,l:2.2,by:f,team:f.team,hit:[],o})],
[(f,o)=>{for(const b of S.ents)if(b.k===13&&b.by===f)b.l=0;add({k:13,x:f.x+f.f*34,y:f.y-74,r:250,l:8,tk:.5,n:0,by:f,team:f.team})},f=>{for(let i=-1;i<2;i++){let x=f.x+i*56;if(f.s>0)x=clamp(x,surf[f.s].x+12,surf[f.s].x+surf[f.s].w-12);add({k:14,x:clamp(x,20,W-20),y:f.s>0?f.y:groundY(x),r:26,l:10,by:f,team:f.team})}},(f,o)=>{const X=o&&!o.dead?clamp(o.x-f.x,-250,250):f.f*170,T=.62;add({k:21,x:f.x+f.f*14,y:f.y-36,vx:X/T,vy:((o&&!o.dead?o.y-f.y:0)-450*T*T)/T,l:.95,by:f,team:f.team,hit:[]})}],
[(f,o)=>shot(f,o,4,430,1.3,{back:0,hp:[]}),f=>{for(const p of S.F)if(p.team===f.team&&p.dead>0){p.dead=Math.max(.05,p.dead-2.5);p.bl=1}fx(17,f.x,f.y-30,250,f,.5);mates(f,f.x,f.y-30,270).forEach(p=>heal(p,M(f,125),f))},f=>{for(let i=1;i<5;i++)fx(22,f.x+f.f*i*50,f.y,20,f,.35+i*.12);for(const e of foes(f)){const d=(e.x-f.x)*f.f;if(d>-12&&d<235&&Math.abs(e.y-f.y)<50){hurt(e,M(f,115),f,{area:1});if(!e.dead&&!(e.rim>0)&&e.inv<=0){e.rt=1.4;e.rim=3.5}}}}],
[(f,o)=>{if(!o.dead){o.dm={by:f,t:3,v:0};hurt(o,M(f,55),f)}},f=>{const h=f.hist[0]||{x:f.x,y:f.y,s:f.ls,hp:f.hp};fx(17,f.x,f.y-30,110,f,.45);for(const e of near(f,f.x,f.y-30,110))hurt(e,M(f,120),f,{area:1});const g=Math.max(0,Math.min(f.full,h.hp)-f.hp);blink(f,h.x,h.s,h.y);if(g>0){f.hp+=g;f.heal+=g;num(f,g,4,0,f)}heal(f,M(f,60),f);Object.assign(f,{dots:[],st:0,fz:0,br:0,slow:0,dm:null});f.hist=[]},(f,o)=>{if(o.dead)return;const a=[f.x,f.s,f.y];fx(16,f.x,f.y-34,4,f,.35,o.x,o.y-34);blink(f,o.x,o.s,o.y);blink(o,...a);o.at=null;o.fo=null;f.inv=Math.max(f.inv,.35);hurt(o,M(f,145),f)}]]

const CAST=CAST0;for(const[h,i]of[[2,0],[5,2],[9,1],[10,1]]){const g=CAST[h][i];CAST[h][i]=(f,o)=>{g(f,o);if(S.quiet)return;const t=o&&!o.dead&&o.x!==undefined?o:ghost(f);add({k:41,x:t.x,y:t.y,r:h===10?70:60,by:f,team:f.team,l:.4})}}
function cast(f,A){const s=SKo(f,A.i);if(s.q&&(!A.g||A.g.dead)){const o=aim(f,...s.r);if(!o){if(S.mp&&f===S.me){f.sp+=SPC[f.h][A.i];f.cd[A.i]=0}else f.cd[A.i]=1.5;return}A.g=o}(f.sk?CAST[f.sk[A.i][0]][f.sk[A.i][1]]:CAST[f.h][A.i])(f,A.g)}
function rewarp(f){const w=f.wp;f.wp=null;f.cd[0]=w.cd;if(!w.e||w.e.dead)return;const b=w.e.f||1;fx(16,f.x,f.y-34,2,f,.3,w.e.x,w.e.y-34);blink(f,w.e.x-b*34,w.e.s,w.e.y);f.f=Math.sign(w.e.x-f.x)||1;hurt(w.e,M(f,105),f)}
// ชนกำแพงน้ำแข็ง
const walled=(f,x0,x1)=>{for(const b of S.ents)if(b.k===8&&b.team!==f.team&&b.l>b.t&&f.y>b.y-84&&f.y<b.y+20&&(x0-b.x)*(x1-b.x)<=0&&x0!==b.x)return b.x+(x0<b.x?-15:15);return null}
function ents(dt){for(const e of S.F)e.bell=false
 for(const b of S.ents){b.t+=dt;if(b.fx)continue;const f=b.by,E=()=>foes(f);if(b.t>=b.l&&b.k!==11){b.off=1;continue}
  if(b.k===40){b.x+=b.vx*dt;for(const e of E())if(!b.hit.includes(e)&&e.inv<=0&&Math.abs(e.x-b.x)<30&&Math.abs(e.y-b.y)<62){b.hit.push(e);hurt(e,b.v,f);push(e,Math.sign(b.vx)*400,.32,-160);e.slow=1.6}continue}
  if(b.k===41){if(!b.hit0&&b.t>=.34){b.hit0=1;add({k:42,fx:1,x:b.x,y:b.y,r:b.r,by:f,team:f.team,l:1.3})}continue}
  if(PR(b)){if(b.k===21){b.vy+=900*dt;const gy=groundY(b.x);let hitG=b.y>=gy;if(b.vy>0)for(const s of surf)if(!s.ground&&b.x>s.x&&b.x<s.x+s.w&&b.y<=s.y&&b.y+b.vy*dt>=s.y){b.y=s.y;hitG=true}
     if(hitG||b.t>b.l-.06||E().some(e=>e.inv<=0&&Math.abs(e.x-b.x)<26&&Math.abs(e.y-30-b.y)<36)){b.off=1;fx(17,b.x,b.y-6,98,f,.5);snd('crush',.4);for(const e of near(f,b.x,b.y,98)){hurt(e,M(f,175),f,{area:1});e.slow=2}continue}}
   if(b.k===20){if(!b.o||b.o.dead||b.hit.includes(b.o))b.o=E().filter(e=>!b.hit.includes(e)&&e.inv<=0&&Math.hypot(e.x-b.x,e.y-30-b.y)<230).sort((p,q)=>Math.hypot(p.x-b.x,p.y-b.y)-Math.hypot(q.x-b.x,q.y-b.y))[0];if(!b.o||b.hit.length>2){b.off=1;continue}const X=b.o.x-b.x,Y=b.o.y-30-b.y,n=Math.hypot(X,Y)||1;b.vx=X/n*500;b.vy=Y/n*500}
   if(b.k===3){const o=E().sort((p,q)=>Math.hypot(p.x-b.x,p.y-b.y)-Math.hypot(q.x-b.x,q.y-b.y))[0];if(o&&b.t>.25){const X=o.x-b.x,Y=o.y-30-b.y,n=Math.hypot(X,Y)||1;b.vx+=(X/n*250-b.vx)*dt*4.5;b.vy+=(Y/n*250-b.vy)*dt*4.5}}
   if(b.k===4&&!b.back&&b.t>.6){b.back=1;b.hit=[];b.hp=[]}if(b.k===4&&b.back){const X=f.x-b.x,Y=f.y-32-b.y,n=Math.hypot(X,Y)||1;b.vx=X/n*470;b.vy=Y/n*470;if(n<26||f.dead){b.off=1;continue}}
   const ox=b.x;b.x+=b.vx*dt;b.y+=b.vy*dt;for(const w of S.ents)if(w.team!==b.team&&w.t<w.l&&(w.k===8&&b.y>w.y-90&&b.y<w.y+10&&(ox-w.x)*(b.x-w.x)<=0||w.k===5&&Math.hypot(b.x-w.x,b.y-w.y+30)<w.r&&Math.hypot(ox-w.x,b.y-w.y+30)>=w.r-14)){b.off=1;snd('block',.3);burst(b.x,b.y,8,['#bff4ff','#fff'])}if(b.off)continue
   for(const e of E()){if(b.k===21||b.hit.includes(e)||e.inv>0||Math.abs(e.x-b.x)>24||Math.abs(e.y-30-b.y)>36)continue;b.hit.push(e)
    if(b.k===0){hurt(e,M(f,150),f);e.br=4;if(!e.dead){f.wp={e,t:3,cd:Math.max(.5,f.cd[0])};f.cd[0]=.15}b.off=1}
    if(b.k===1){const one=b.hit.length===1;hurt(e,M(f,one?150:95),f);one?ice(e,1.1):e.slow=2}
    if(b.k===2){hurt(e,M(f,135),f);const X=f.x+f.f*44-e.x;if(Math.abs(X)>30){push(e,X/.3,.3,-150)}b.off=1}
    if(b.k===3){hurt(e,M(f,42),f);dot(e,f,13,1);b.off=1}
    if(b.k===18){hurt(e,M(f,40)*(b.q||1),f);b.off=1}
    if(b.k===19){hurt(e,M(f,115),f);heal(weak(f),M(f,62),f)}
    if(b.k===20){hurt(e,M(f,105),f);e.slow=1.3;snd('block',.3)}
    if(b.k===4)hurt(e,M(f,88),f);if(b.off)break}
   if(b.k===4)for(const p of pals(f))if(p!==f&&!b.hp.includes(p)&&Math.abs(p.x-b.x)<30&&Math.abs(p.y-30-b.y)<40){b.hp.push(p);heal(p,M(f,62),f)}continue}
  const inr=e=>Math.hypot(e.x-b.x,(e.y-b.y)*1.15)<b.r
  if(b.k===5)pals(f).forEach(p=>{if(inr(p))p.bell=true})
  if(b.k===6){b.x=clamp(b.x+b.vx*dt,30,W-30);const L=E().filter(e=>Math.abs(e.x-b.x)<b.r&&e.y>b.y-110&&e.y<b.y+50);for(const e of L)if(e.fim<=0)e.x+=clamp(b.x-e.x,-1,1)*70*dt;b.tk-=dt;if(b.tk<=0){b.tk=.4;L.forEach(e=>hurt(e,M(f,34),f,{area:1}))}}
  if(b.k===7&&b.t>.5){const e=E().find(e=>e.inv<=0&&Math.abs(e.x-b.x)<26&&Math.abs(e.y-b.y)<24);if(e){hurt(e,M(f,165),f);ice(e,1.4);fx(17,b.x,b.y-20,50,f,.4);b.off=1}}
  if(b.k===9){b.tk-=dt;const t=b.tk<=0;if(t)b.tk=.5;for(const e of E())if(inr(e)){e.slow=.3;if(t)hurt(e,M(f,17),f,{area:1,soft:1});if(e.st<=0){e.zz=(e.zz||0)+dt;if(e.zz>1.1&&!b.hit.includes(e)){b.hit.push(e);e.zz=0;doze(e,1.9)}}}}
  if(b.k===10){b.tk-=dt;if(b.tk<=0){b.tk=.5;pals(f).forEach(p=>inr(p)&&heal(p,M(f,17),f))}}
  if(b.k===11&&b.t>=b.l){b.off=1;fx(17,b.x,b.y-20,b.r,f,.5);snd('burn',.45);if(!S.quiet)S.shake=Math.max(S.shake,4);for(const e of E())if(inr(e))hurt(e,M(f,255),f,{area:1})}
  if(b.k===12){b.tk-=dt;if(b.tk<=0){b.tk=.5;for(const e of E())if(Math.abs(e.x-b.x)<b.r&&Math.abs(e.y-b.y)<34)hurt(e,M(f,32),f,{area:1})}}
  if(b.k===13){b.tk-=dt;if(b.tk<=0){const e=E().filter(e=>e.inv<=0&&!(e.hide>0)&&Math.hypot(e.x-b.x,e.y-b.y)<b.r).sort((p,q)=>Math.hypot(p.x-b.x,p.y-b.y)-Math.hypot(q.x-b.x,q.y-b.y))[0];b.tk=e?.85:.2;if(e){b.n++;fx(16,b.x,b.y,4,f,.18,e.x,e.y-32);hurt(e,M(f,30),f);if(b.n%3===0)e.br=3}}}
  if(b.k===14&&b.t>.4){const p=pals(f).find(p=>p.hp<p.full*.97&&Math.abs(p.x-b.x)<26&&Math.abs(p.y-b.y)<24);if(p){heal(p,M(f,95),f);b.off=1}}}
 S.ents=S.ents.filter(b=>!b.off&&b.t<b.l+(b.k===11?.1:0))}
// สถานะประจำตัวที่เดินตามเวลา

function seqTick(f,dt){const q=f.sq;q.t-=dt;if(q.t>0)return;const Q=!S.quiet
 if(q.k==='bell'){const i=3-q.n,R=[115,150,190][i],last=q.n<=1;q.n--;q.t=.4;if(Q){add({k:46,fx:1,x:f.x,y:f.y,r:R,by:f,team:f.team,l:.5});snd('crush',f===S.me?.5:.2);S.shake=Math.max(S.shake,f===S.me?(last?8:4):2)}
  for(const e of near(f,f.x,f.y-30,R)){hurt(e,M(f,last?55:38),f,{area:1});e.slow=Math.max(e.slow,1.4);if(last){stun(e,.9);if(Q)add({k:47,fx:1,x:e.x,y:e.y,r:46,by:f,team:f.team,l:1})}}if(q.n<=0)f.sq=null;return}
 if(q.k==='dance'){q.n--;q.t=.2;const E=foes(f).filter(e=>!e.dead&&Math.abs(e.x-f.x)<250&&Math.abs(e.y-f.y)<140&&!(e.hide>0));if(!E.length){f.sq=null;return}
  const e=E[(4-q.n)%E.length],sd=q.n%2?1:-1,x0=f.x,y0=f.y;blink(f,e.x+sd*44,e.s,e.y);f.f=-sd;f.inv=Math.max(f.inv,.3);hurt(e,M(f,23),f);if(!q.m.includes(e))q.m.push(e)
  if(Q){add({k:44,fx:1,x:x0,y:y0-30,x2:f.x,y2:f.y-30,c:1,by:f,team:f.team,l:.3});add({k:45,fx:1,x:e.x,y:e.y-34,r:80,f:f.f,p1:8,p2:15,by:f,team:f.team,l:.3});snd('slash',f===S.me?.45:.18)}
  if(q.n<=0){for(const m of q.m)if(!m.dead){hurt(m,M(f,40),f);if(Q)add({k:45,fx:1,x:m.x,y:m.y-34,r:88,f:1,last:1,p1:15,p2:8,by:f,team:f.team,l:.45})}f.sq=null}return}
 if(q.k==='chain'){q.n--;q.t=.11;const E=foes(f).filter(e=>!e.dead&&!(e.hide>0)&&Math.hypot(e.x-f.x,e.y-f.y)<330);let e=E.filter(z=>!q.hit.includes(z)).sort((a,b)=>Math.hypot(a.x-f.x,a.y-f.y)-Math.hypot(b.x-f.x,b.y-f.y))[0]||E.find(z=>q.hit.includes(z))
  if(!e){f.sq=null;return}const sd=e.x>f.x?1:-1;if(Q)fx(16,f.x,f.y-34,1,f,.35,e.x,e.y-34);blink(f,e.x+sd*30,e.s,e.y);f.f=-sd;hurt(e,M(f,34),f);q.hit.push(e);if(Q)snd('magic',f===S.me?.4:.15)
  if(q.n<=0){for(const m of [...new Set(q.hit)])if(!m.dead){hurt(m,M(f,28),f,{area:1});stun(m,.35);if(Q)add({k:42,fx:1,x:m.x,y:m.y,r:36,by:f,team:f.team,l:.9})}if(Q)S.shake=Math.max(S.shake,f===S.me?6:2);f.sq=null}return}
 if(q.k==='clone'){let o=q.o;if(!o||o.dead||Math.abs(o.x-f.x)>360)o=q.o=foes(f).filter(e=>!e.dead&&Math.abs(e.x-f.x)<320&&Math.abs(e.y-f.y)<140).sort((a,b)=>Math.abs(a.x-f.x)-Math.abs(b.x-f.x))[0];if(!o){f.sq=null;return}
  const i=3-q.n,D=[[-1,0],[1,0],[0,-1]][i];q.n--;q.t=.18;if(Q){if(i===0)add({k:53,fx:1,r:0,f:o.i,x:o.x,y:o.y-34,by:f,team:f.team,l:.5});add({k:44,fx:1,x:o.x+D[0]*190,y:o.y-30+D[1]*210,x2:o.x,y2:o.y-30,by:f,team:f.team,l:.32});add({k:45,fx:1,x:o.x,y:o.y-34,r:90,f:D[0]||f.f,p1:10,p2:10,by:f,team:f.team,l:.3});HandFX.has(0)||snd('slash',f===S.me?.4:.15)}
  hurt(o,M(f,30),f);dot(o,f,10,0);if(q.n<=0){for(const e of near(f,o.x,o.y-30,95)){hurt(e,M(f,36),f,{area:1});dot(e,f,12,0)}if(Q)add({k:42,fx:1,x:o.x,y:o.y,r:62,by:f,team:f.team,l:1.2});f.sq=null}return}
 f.sq=null}
function tickSt(f,dt){{const t=f.th;for(const k of['slow','hide','fim','rt','rim','hst','th','ar','sw','dc','air'])f[k]-=dt;if(t>0&&f.th<=0)f.sh=Math.max(0,f.sh-f.full*0.18)}
 if(f.fl){const q=f.fl;q.t-=dt;if(q.t<=0){q.t=.1;q.n--;const y=f.y-20-R()*28;fx(16,f.x+f.f*10,y,4,f,.14,f.x+f.f*98,y+(R()-.5)*22);for(const e of foes(f))if((e.x-f.x)*f.f>-18&&(e.x-f.x)*f.f<108&&Math.abs(e.y-f.y)<52)if(hurt(e,M(f,50),f)&&!f.wp&&!S.mp)f.cd[0]-=.45;if(q.n<=0)f.fl=null}}
 if(f.sq)seqTick(f,dt);if(f.fo&&f.fo.tw&&!S.quiet){f.fo.ti=(f.fo.ti||0)-dt;if(f.fo.ti<=0){f.fo.ti=.09;add({k:50,fx:1,x:f.x,y:f.y,f:Math.sign(f.fo.vx),by:f,team:f.team,l:.4})}}
 if(f.ss){const q=f.ss;q.t-=dt;if(q.t<=0){q.n--;q.t=.46;const o=q.o,last=q.n<=0,x0=f.x,y0=f.y;let tg=null
   if(o&&!o.dead&&Math.abs(o.x-f.x)<340&&Math.abs(o.y-f.y)<140){const d=Math.sign(o.x-f.x)||f.f;blink(f,o.x+d*50,o.s,o.y);f.f=-d;tg=o}
   if(q.n===2&&!S.quiet)add({k:53,fx:1,r:2,f:tg?tg.i:-1,x:tg?tg.x:f.x+f.f*56,y:(tg?tg.y:f.y)-34,by:f,team:f.team,l:.5});add({k:44,fx:1,x:x0,y:y0-30,x2:f.x,y2:f.y-30,by:f,team:f.team,l:.34});add({k:45,fx:1,x:tg?tg.x:f.x+f.f*56,y:(tg?tg.y:f.y)-34,r:last?150:110,f:f.f,last:last?1:0,by:f,team:f.team,l:.4});HandFX.has(2)||snd('slash',f===S.me?.55:.2);if(last){S.shake=Math.max(S.shake,f===S.me?7:3);snd('heavy',f===S.me?.5:.2)}
   for(const e of foes(f)){const cx=tg?tg.x:f.x+f.f*56;if(Math.abs(e.x-cx)<(last?130:100)&&Math.abs(e.y-f.y)<64){hurt(e,M(f,last?92:48),f,{kb:last?260:40});if(last&&!e.dead)e.br=3}}if(last)f.ss=null}}
 if(f.sw>0)for(const e of near(f,f.x,f.y-30,52))if(!f.swh.includes(e)){f.swh.push(e);hurt(e,M(f,70),f);dot(e,f,14,1)}
if(f.st<=0)f.sl=0;if(f.wp){f.wp.t-=dt;if(f.wp.t<=0||f.wp.e.dead){f.cd[0]=f.wp.cd;f.wp=null}}
 if(f.lk){const l=f.lk;l.t-=dt;l.k-=dt;if(l.t<=0||l.o.dead||Math.hypot(l.o.x-f.x,l.o.y-f.y)>360)f.lk=null;else if(l.k<=0){l.k=.5;heal(l.o,M(f,23),f)}}
 if(f.dm){f.dm.t-=dt;if(!f.dm.fx&&f.dm.t<=1.617){f.dm.fx=1;if(!S.quiet)add({k:53,fx:1,r:3,f:f.i,x:f.x,y:f.y-34,by:f.dm.by,team:f.dm.by.team,l:.5})}if(f.dm.t<=0){const d=f.dm;f.dm=null;fx(17,f.x,f.y-30,80,d.by,.5);snd('crush',.4);hurt(f,M(d.by,105)+Math.min(M(d.by,230),d.v*.4),d.by)}}
 if(f.cn>0){f.cn-=dt;if(f.cn<=0){fx(17,f.x,f.y-24,120,f,.45);snd('block',.5);for(const e of near(f,f.x,f.y-30,120)){hurt(e,M(f,125)+Math.min(M(f,200),f.cs*.6),f);stun(e,.8)}}}
 if(f.h===14){f.hk=(f.hk||0)+dt;if(f.hk>.25){f.hk=0;f.hist.push({x:f.x,y:f.y,s:f.s,hp:f.hp});if(f.hist.length>12)f.hist.shift()}}}
function fly(f,dt){const o=f.fo;o.t-=dt;if(o.dash||o.ram)for(const e of foes(f))if(Math.abs(e.x-f.x)<(o.ram?38:30)&&Math.abs(e.y-f.y)<46){if(!o.hit.includes(e)){o.hit.push(e);hurt(e,o.v,f)}if(o.ram&&!e.dead&&e.inv<=0){e.x=clamp(f.x+Math.sign(o.vx)*36,16,W-16);e.at=null;e.fo=null}}
 if(o.t<=0){f.fo=null;f.vx*=o.dd?.55:.3;if(o.slam){fx(17,f.x,f.y-16,100,f,.45);snd('crush',.45);if(!S.quiet)S.shake=Math.max(S.shake,4);for(const e of near(f,f.x,f.y-30,o.met?150:100)){hurt(e,o.v,f,{area:1});e.br=4;e.slow=1.6}if(o.met&&!S.quiet){add({k:48,fx:1,x:f.x,y:f.y,r:150,by:f,team:f.team,l:.9});S.shake=Math.max(S.shake,f===S.me?9:4)}}if(o.tw){for(const e of o.hit)if(!e.dead){hurt(e,M(f,55),f);push(e,Math.sign(o.vx)*360,.3,-180)}if(!S.quiet)add({k:45,fx:1,x:f.x+Math.sign(o.vx)*40,y:f.y-36,r:120,f:Math.sign(o.vx),last:1,p1:11,p2:11,by:f,team:f.team,l:.4})}}}

// ---- หัวใจเวลา: จุดยึดกลางแมพ ----
const CORE={s:14,x0:1015,x1:1225,open:13,every:27,first:22,pts:2}
function core(dt){if(S.co)return;const c=S.core;c.t-=dt;if(!c.on){if(c.t<=0&&S.time<S.len-8){c.on=1;c.t=CORE.open;c.p=0;ev(4,0,0);coreSay(0,0)}return}
 const n=[0,0];for(const f of S.F)if(!f.dead&&f.ls===CORE.s&&f.s>=0&&f.x>CORE.x0&&f.x<CORE.x1)n[f.team]++;c.n=n;const d=clamp(n[0]-n[1],-2,2);c.p+=d?d/3.6*dt*(Math.abs(d)>1?.7:1):-Math.sign(c.p)*Math.min(Math.abs(c.p),dt*.12)
 if(Math.abs(c.p)>=1){const w=c.p>0?0:1;S.score[w]+=CORE.pts;S.caps[w]++;S.F.forEach(f=>{if(f.team===w&&!f.dead)f.buff=Math.max(f.buff,5)});c.on=0;c.t=CORE.every;c.p=0;ev(4,1,w);coreSay(1,w)}else if(c.t<=0){c.on=0;c.t=CORE.every;ev(4,2,0);coreSay(2,0)}}
function coreSay(k,w){if(S.quiet)return;if(k===0){ban('หัวใจเวลาเปิดแล้ว!','ยึดแท่นกลางเพื่อรับ '+CORE.pts+' คะแนน',-1);snd('go',.6)}else if(k===1){ban((w?'ทีมฟ้า':'ทีมแดง')+'ยึดหัวใจเวลา!','+'+CORE.pts+' คะแนน และพลังเพิ่ม 5 วิ',w);snd('finish',.45);burst((CORE.x0+CORE.x1)/2,surf[CORE.s].y-30,40,[TC[w],'#ffd05c','#fff'],240)}else ban('หัวใจเวลาปิดแล้ว','ไม่มีทีมไหนยึดได้',-1)}
// ---- แท่นสปริง ----
const onPad=f=>f.s===0&&PAD.some(x=>Math.abs(f.x-x)<18)

// ---- ผู้เล่น ----
function aim(f,r,dy,bk=r){let b=1e9,o=null;for(const e of foes(f)){if(e.inv>0||e.hide>0)continue;const dx=e.x-f.x,a=Math.max(0,Math.abs(dx)-(e.mob==null?0:e.boss?50:e.elite?26:0)),h=bodyY(f,e);if(a>r||h>dy||dx*f.f<0&&a>bk)continue;const c=a+h*.6+(dx*f.f<0&&a>20?110:0)+e.hp/e.full*30;if(c<b){b=c;o=e}}return o}
// ตีใกล้ของฮีโร่: รอยฟันเป็นวงรัศมี swR รอบจุดที่ห่างตัว SWX ไปข้างหน้า โดนถึงปลายรอยฟันพอดี (มอนสเตอร์ยังใช้ระยะเดิม d.r)
// ตัวใหญ่ (บอส จ่าฝูง): ยืนสูงกว่าเท้ามัน แต่ยังอยู่ในช่วงลำตัว ถือว่าอยู่ระดับเดียวกัน
const bodyY=(f,e)=>{const d=e.y-f.y,H=e.mob==null?0:e.boss?118:e.elite?56:0;return d>0?Math.max(0,d-H):-d}
const reach=f=>front(f)?f.mob==null?[SWX+swR(f,f.mg===1),58,f.d.r+12]:[f.d.r+12,46]:[f.d.r,150]
const inSw=(f,e,last)=>{const r=swR(f,last)+(e.boss?56:e.elite?34:12),d=(e.x-f.x)*f.f,y=bodyY(f,e);return !e.dead&&e.inv<=0&&d>-28&&y<=r*.72&&(d<=SWX||Math.hypot(d-SWX,y)<=r)}
// เป้าหลักรับเต็ม · มอนสเตอร์ตัวอื่นในรอยฟันรับครึ่งเดียว สูงสุด 2 ตัว (ผู้เล่นด้วยกันโดนทีละคนเหมือนเดิม)
function swing(f,A,h){if(!inSw(f,A.o,A.last)){const L=foes(f).filter(e=>!(e.hide>0)&&inSw(f,e,A.last)).sort((a,b)=>Math.abs(a.x-f.x)-Math.abs(b.x-f.x));if(!L.length)return false;A.o=L[0]}
 for(const e of foes(f).filter(e=>e!==A.o&&e.mob!=null&&inSw(f,e,A.last)).sort((a,b)=>Math.abs(a.x-f.x)-Math.abs(b.x-f.x)).slice(0,2))hurt(e,f.d.atk*f.d.bw*.55/h*(A.last?LAST(f):1),f)
 return true}
// แมพสวน: สกิลชุดใหม่ (sk2.js) ไม่ต้องมีเป้า ไม่ล็อกเป้า · SP และคูลดาวน์ 1 วิ ใช้กติกาเดิม
function skill2(i,f){if(!f||!f.ctl||S.phase!=='fight'||f.dead||f.st>0||f.fz>0||f.fo||f.cd[i]>0||f.at&&f.at.m>2&&f.at.t<f.at.p*f.at.d)return false;const sp=SK2.spOf(f,i);if(f.sp<sp){if(!(S.nosp>S.time)){S.nosp=S.time+.8;say(f,'SP ไม่พอ','#8fd0ff')}return false}if(f.ctl.dir)f.f=f.ctl.dir;if(!SK2.cast(f,i))return false;f.cd[i]=MCD;f.sp-=sp;if(f.rl>0)f.rl=Math.max(.05,f.rl-.5);else if(f.mg<MAG(f))f.mg++;return true}
function skill(i,f=S.me){if(S.mp&&window.SK2)return skill2(i,f);if(!f||!f.ctl||S.phase!=='fight'||f.dead||f.st>0||f.fz>0||f.fo||f.cn>0)return false;if(i===0&&f.wp){if(!S.remote){f.at=null;rewarp(f)}return true}if(f.at&&f.at.m>2&&f.at.t<f.at.p*f.at.d||f.cd[i]>0||f.sw>0||f.fe>0)return false;if(S.mp&&f===S.me&&f.sp<SPC[f.h][i]){if(!(S.nosp>S.time)){S.nosp=S.time+.8;say(f,'SP ไม่พอ','#8fd0ff')}return false}const s=SKo(f,i),o=s.self?null:aim(f,...s.r);if(s.q&&!o){if(f===S.me&&!(S.far>S.time)){S.far=S.time+1;say(f,'ไม่มีเป้าในระยะ','#ffd9dd')}return false}if(!s.self&&!o&&f.ctl.dir)f.f=f.ctl.dir;use(f,i,o);return true}
function jumpMe(f=S.me,dn=f?.ctl?.down){if(window.SK2&&f&&SK2.nojump(f))return;if(!f||!f.ctl||S.phase!=='fight'||f.dead||f.st>0||f.fz>0||f.fo||f.cn>0||f.rt>0||f.fe>0)return;if(dn&&f.s>0){f.drop=f.s;f.s=-1;f.y+=2;f.vy=40;f.jumps=1;return}jump(f)}
// พุ่งหลบ: ใช้ได้ทุกตัว ยกเลิกท่าโจมตีได้
const DASH=2
function dash(f=S.me,d=0){if(!f||S.phase!=='fight'||f.dead||f.st>0||f.fz>0||f.fo||f.cn>0||f.rt>0||f.fe>0||f.dc>0)return false;if(f.at&&f.at.m>2&&f.at.t<f.at.p*f.at.d)return false;d=d||f.ctl?.dir||f.f;f.at=null;f.fl=null;f.f=d;f.fo={vx:d*740,t:.19,dd:1};f.dc=DASH;f.inv=Math.max(f.inv,.15);if(f.s<0)f.vy=Math.min(f.vy,0)-60;f.plan=null;snd('go',f===S.me?.28:.07);burst(f.x,f.y-14,f===S.me?10:5,['#fff','#bfefff']);return true}
const MAG=f=>f.mob!=null?0:front(f)?4:3,RELOAD=f=>front(f)?.7:1,LAST=f=>front(f)?LASTM:LASTR,LASTM=2,LASTR=2
function ammo(f,dt){const m=MAG(f);if(!m)return;f.mg??=m;f.mi=(f.mi||0)+dt;if(f.rl>0){f.rl-=dt;if(f.rl<=0){f.rl=0;f.mg=m;if(f===S.me)snd('tick',.45)}}else if(f.mg<m&&f.mi>1.5){f.mg=m;if(f===S.me)snd('tick',.3)}}
function control(f){const I=f.ctl;f.dir=I.dir;if(f.sw>0||f.at&&!(f.at.m>2&&f.at.t>f.at.p*f.at.d))return;if(I.atk&&f.acd<=0&&!(f.rl>0)){const o=aim(f,...reach(f))||ghost(f);attack(f,o)}}
function attack(f,o){if(f.cn>0)return;if(!(o.dead&&f.ctl))f.f=o.x<f.x?-1:1;f.at={m:2,t:0,d:front(f)?.44:.56,p:.425,i:-1,o,n:0};const aq=f.g?1/(1+(f.g.as||0)/100):1;f.acd=f.d.as*(f.buff>0?.75:1)*(f.hst>0?.55:1)*aq;f.at.d*=aq;if(f.hst>0)f.at.d*=.7;const mv=f.mob!=null&&!f.boss&&MOVE[f.mob];if(mv){f.at.d=mv[2];f.at.p=mv[3];f.at.mv=mv;f.at.hit=new Set;f.acd=mv[2]+1.1}const mm=MAG(f);if(mm){f.mg=(f.mg??mm)-1;f.mi=0;if(f.mg<=0){f.mg=0;f.at.last=1;f.rl=f.rm=f.at.d+RELOAD(f)*(f.hst>0?.55:1)*aq;if(f===S.me)snd('heavy',.3)}}if(f.s>=0&&front(f)&&!mv)f.vx=f.f*60;if(!mv)snd(f.d.snd,f===S.me?.32:.12,f)}

// ---- AI ----
function jump(f){if(f.s>=0){const sp=onPad(f);f.s=-1;f.vy=sp?-745:-430;f.jumps=1;if(sp){ring(f.x,f.y,40,'#ffd05c',.4,1);snd('go',f===S.me?.4:.1)}}else if(f.jumps<2){f.jumps=2;f.vy=-395;ring(f.x,f.y,26,'#fff6c9',.3,1)}}
function nav(f,ts,tx){if(f.s<0){const p=f.plan;if(p){if(p.t==='jj'&&f.vy>-40)f.jumps<2&&jump(f);const t=surf[p.to],g=clamp(p.x,t.x+14,t.x+t.w-14);f.dir=Math.abs(f.x-g)>8?Math.sign(g-f.x):0}return}
 if(f.s===ts){f.plan=null;f.dir=Math.abs(tx-f.x)>6?Math.sign(tx-f.x):0;return}const D=dist(ts);if(D[f.s]>90)return
 if(!f.plan||f.plan.from!==f.s||D[f.plan.to]!==D[f.s]-1){let e=null,bc=1e9;for(const b of edges[f.s])if(D[b.to]===D[f.s]-1){const c=Math.abs(b.x-f.x)+Math.abs(b.x-tx)*.3;if(c<bc){bc=c;e=b}}if(!e)return;f.plan={...e,from:f.s}}
 const p=f.plan;if(Math.abs(p.x-f.x)>8)f.dir=Math.sign(p.x-f.x);else if(p.t==='d'){f.drop=f.s;f.s=-1;f.y+=2;f.vy=40;f.jumps=1}else jump(f)}
function aiSkill(f,i,o,E,P,ad,dy,low,hN,eng){const s=SKo(f,i),[rx,ry]=s.r,inr=!s.self&&o.inv<=0&&!(o.hide>0)&&ad<rx*.92&&dy<ry,me=f.hp/f.full,thr=E.some(e=>front(e)&&Math.abs(e.x-f.x)<130&&Math.abs(e.y-f.y)<60),k=i<2?f.h*2+i:100+f.h,late=f.cd[i]<-3,C=(r)=>E.filter(e=>Math.hypot(e.x-f.x,e.y-f.y)<r).length
 let go=false
 switch(k){case 2:go=eng>=2&&P.filter(p=>Math.hypot(p.x-f.x,p.y-f.y)<125).length>=(late?1:2)&&ad<200;break
 case 1:go=C(105)>=(late?1:2)||C(95)&&o.hp<o.full*.4;break;case 3:go=inr&&(C(150)>=2||late||low<.4);break
 case 5:go=ad<320&&ad>60&&!S.ents.some(b=>b.k===7&&b.by===f&&Math.abs(b.x-f.x)<90);break
 case 6:go=P.some(p=>p!==f&&p.hp<p.full*.75&&Math.hypot(p.x-f.x,p.y-f.y)<300);break;case 7:go=low<.6;break
 case 8:go=inr&&ad>40;break;case 11:go=thr||me<.6&&ad<150;break
 case 14:go=inr&&(E.filter(e=>Math.hypot(e.x-o.x,e.y-o.y)<90).length>=2||late);break
 case 15:go=P.filter(p=>p.hp<p.full*.8&&Math.hypot(p.x-f.x,p.y-f.y)<115).length>=(late?1:2)||me<.5;break
 case 17:go=inr&&(ad<200||late);break
 case 19:go=ad<150&&dy<110&&(o.dots.filter(d=>d.p).length>=2||me<.6||C(150)>=2||late);break
 case 23:go=thr&&ad<90&&(eng>=1||me<.6);break
 case 25:go=P.filter(p=>p.hp<p.full*.75&&Math.hypot(p.x-f.x,p.y-f.y)<260).length>=(late?1:2)||me<.5;break
 case 27:go=S.F.some(p=>p.team===f.team&&p.dead>2)||hN>=2||low<.4;break
 case 29:{const h=f.hist[0];go=me<.5&&h&&h.hp>f.hp+f.full*.18||me<.25;break}
 case 110:case 100:case 102:case 103:case 108:case 111:case 112:case 113:go=inr&&(k!==100||(o.x-f.x)*f.f>0||ad<20);break
 case 101:go=C(205)>=2||late&&inr;break;case 104:go=ad<f.d.r&&dy<150&&eng>=1;break
 case 105:go=E.filter(e=>(e.fz>0||e.slow>0)&&Math.hypot(e.x-f.x,e.y-f.y)<330).length>0||S.ents.some(b=>b.k===8&&b.by===f&&b.t>.8&&E.some(e=>Math.hypot(e.x-b.x,e.y-b.y)<100))||C(100)>=2||late&&C(100)>0;break
 case 106:go=thr&&(eng>=1||me<.7);break;case 107:go=E.some(e=>e.sl&&Math.hypot(e.x-f.x,e.y-f.y)<140)||C(140)>=2||thr&&me<.6;break
 case 109:go=me<.5&&thr||C(110)>=2||late&&ad<110;break;case 110:go=thr&&ad<85&&dy<55;break
 case 114:go=inr&&ad>60&&(o.hp<o.full*.65||o.d.rg==='r'&&P.filter(p=>Math.hypot(p.x-f.x,p.y-f.y)<200).length>1||late);break
 default:go=inr}
 if(go)use(f,i,s.self?null:o);return go}
const AIR=f=>SWX+swR(f)-14
function ai(f,dt){f.dir=0;if(f.pup||f.at||S.mp&&f.mob!=null&&S.mp.calm(f,dt))return;const E=foes(f);if(S.co&&coAi(f,E))return;f.tT-=dt;if(f.s<0){nav(f,f.ls,f.x);return}if(!E.length){nav(f,0,f.team?W*.6:W*.4);return}
 if(!f.tg||f.tg.dead||f.tT<=0){f.tT=.7+R()*.5;let b=1e9;const o=f.tg;f.tg=null;for(const e of E){if(e.hide>0&&E.length>1)continue;const c=cost(f,e)-(1-e.hp/e.full)*170+(e.inv>0?300:0)+(e===o?-70:0);if(c<b){b=c;f.tg=e}}}
 if(!f.tg)f.tg=E[0];const o=f.tg,dx=o.x-f.x,ad=Math.abs(dx),dy=Math.abs(o.y-f.y),P=pals(f),melee=front(f),H=f.d.role===3,inR=melee?ad<(f.mob==null?AIR(f):f.d.r)&&dy<42:ad<f.d.r&&dy<150
 const low=P.reduce((a,b)=>Math.min(a,b.hp/b.full),1),hN=P.filter(p=>p.hp<p.full*.75).length,eng=P.filter(p=>S.time-Math.max(-9,...Object.values(p.by))<2).length
 if(f.wp&&(f.wp.t<2.6||f.wp.e.hp<f.wp.e.full*.5)){rewarp(f);return}
 for(const i of[2,0,1])if(f.cd[i]<=0&&aiSkill(f,i,o,E,P,ad,dy,low,hN,eng))return
 // หลบพื้นที่อันตราย
 for(const b of S.ents)if(b.team!==f.team&&(b.k===11||b.k===9||b.k===12||b.k===6)&&Math.abs(b.x-f.x)<b.r+8&&Math.abs(b.y-f.y)<60){b.dg??={};const g=b.dg[f.h]??=R()<(b.k===11?.5:.35);if(g){f.dir=Math.sign(f.x-b.x)||1;if(f.dc<=0&&R()<.3)dash(f,f.dir);return}}
 if(f.dc<=0&&f.s>=0){for(const b of S.ents)if(PR(b)&&b.team!==f.team&&Math.abs(b.y-f.y+30)<44&&(f.x-b.x)*b.vx>0&&Math.abs(f.x-b.x)<120){b.dg??={};if(b.dg[f.h]??=R()<.22){dash(f,-Math.sign(b.vx)||1);return}}
  if(melee&&!f.plan&&o.s===f.s&&ad>110&&ad<270&&R()<.05){dash(f,Math.sign(dx));return}if(!melee&&ad<70&&dy<40&&front(o)&&R()<.05){dash(f,-Math.sign(dx)||1);return}}
 if(!melee){const th=E.find(e=>front(e)&&Math.abs(e.x-f.x)<78&&Math.abs(e.y-f.y)<40);f.kt-=dt;if(th&&f.kt<-1.6){f.kt=.75;f.kd=Math.sign(f.x-th.x)||1;if(f.x<140)f.kd=1;if(f.x>W-140)f.kd=-1}if(f.kt>0){f.dir=f.kd;const s=surf[f.s];if(!s.ground&&(f.x<s.x+18&&f.dir<0||f.x>s.x+s.w-18&&f.dir>0))f.kt=0;return}}
 if(inR&&f.acd<=0&&!(f.rl>0)&&o.inv<=0){attack(f,o);return}
 if(S.core.on&&!H&&!(inR&&f.hp<f.full*.35)){const cx=(CORE.x0+CORE.x1)/2+(f.j-2)*28,me=cost(f,{ls:CORE.s,x:cx});if(me<1500&&P.filter(p=>p!==f&&p.d.role!==3&&cost(p,{ls:CORE.s,x:cx})<me).length<3){if(f.ls!==CORE.s||Math.abs(f.x-cx)>60){nav(f,CORE.s,cx);return}if(inR){f.f=dx<0?-1:1}return}}
 if(!H&&f.mob==null&&S.orbs.length){const q=S.orbs.map(b=>[b,cost(f,{ls:b.s,x:b.x})]).sort((a,b)=>a[1]-b[1])[0];if(q[1]<1150&&!(inR&&f.hp>f.full*.5)&&P.every(p=>p===f||p.d.role===3||cost(p,{ls:q[0].s,x:q[0].x})>=q[1])){nav(f,q[0].s,q[0].x);return}}
 if(H){const a=P.filter(p=>p.d.role!==3).sort((a,b)=>cost(f,a)-cost(f,b))[0];if(a&&!(inR&&cost(f,a)<260)){nav(f,a.ls,clamp(a.x-(Math.sign(o.x-a.x)||1)*85,surf[a.ls].x+20,surf[a.ls].x+surf[a.ls].w-20));return}}
 if(inR){f.f=dx<0?-1:1;if(melee&&ad<26)f.dir=-Math.sign(dx||1)*.5;return}if(!melee&&dist(o.ls)[f.s]<=1&&ad<f.d.r&&dy<150)return
 if(!melee){let b=1e9,B=null;surf.forEach((q,i)=>{const x=clamp(clamp(f.x,o.x-f.d.r+50,o.x+f.d.r-50),q.x+20,q.x+q.w-20),y=sy(i,x);if(i&&Math.abs(x-o.x)<f.d.r-30&&Math.abs(y-o.y)<140&&dist(i)[f.s]<9){const c=dist(i)[f.s]*120+Math.abs(x-f.x)-(y<o.y-30?260:0);if(c<b){b=c;B=[i,x]}}});if(B&&b<cost(f,o)){nav(f,B[0],B[1]);return}}
 const s=surf[o.ls];nav(f,o.ls,clamp(melee?o.x-Math.sign(dx)*38:o.x-Math.sign(dx)*(f.d.r-45),s.x+16,s.x+s.w-16))}

// ---- เดินเวลา 1 ก้าว ----
function step(dt){if(S.phase==='count'){S.cnt-=dt;const c=Math.ceil(S.cnt-.4);if(c!==cc0){cc0=c;if(c>0){ban(''+c,'เตรียมตัว',-1);snd('tick',.6)}else{ban('สู้!','',-1);snd('go',.8)}}if(S.cnt<=0)S.phase='fight';S.F.forEach(f=>f.t+=dt);return}
 if(S.phase!=='fight')return;const ot=S.time;S.time+=dt;const L=S.len
 if(ot<L-30&&S.time>=L-30)ban('เหลือ 30 วินาที','',-1);if(S.time>L-10&&Math.floor(ot)!==Math.floor(S.time))snd('tick',.5)
 orbT-=dt;if(orbT<=0&&S.orbs.length<3&&!S.mp?.safe){orbT=4.5;const fr=ORBS.filter(i=>surf[i]&&!S.orbs.some(b=>b.s===i)),i=fr[R()*fr.length|0],s=surf[i];if(s)S.orbs.push({s:i,x:s.x+s.w*(.3+R()*.4),y:s.y,t:0,k:R()<.5})}
 for(const b of S.orbs){b.t+=dt;for(const f of S.F)if(!f.dead&&!b.off&&Math.abs(f.x-b.x)<24&&Math.abs(f.y-b.y)<40){b.off=1;if(b.k){f.buff=7;tell(f,3)}else{f.hp=Math.min(f.full,f.hp+f.full*.35);tell(f,4)}}}S.orbs=S.orbs.filter(b=>!b.off)
 window.SK2&&S.mp&&SK2.tick(dt);ents(dt);core(dt);if(S.co)coTick(dt);n++;for(const f of n&1?S.F:[...S.F].reverse()){f.t+=dt;f.hit-=dt;const mine=!!f.ctl
  if(f.dead){f.dead-=dt;if(f.dead<=0){f.dead=0;f.hp=f.full;f.inv=1.5;f.mg=undefined;f.rl=0;base(f,true);f.tg=f.plan=null;f.tp++;if(f.bl){f.bl=0;f.sh+=f.full*.15}f.cd=f.cd.map(c=>Math.min(c,4));born(f);ring(f.x,f.y-30,60,'#fff',.5)}continue}
  for(const k of['inv','br','buff','acd','imm'])f[k]-=dt;ammo(f,dt);for(let i=0;i<f.cd.length;i++)f.cd[i]-=dt;tickSt(f,dt);if(f.dead)continue;f.sh=Math.max(0,f.sh-f.full*.012*dt)
  for(const d of f.dots){d.t-=dt;if(d.t<=0&&d.n>0){d.t=.8;d.n--;hurt(f,d.v,d.by,{dot:1});if(f.dead)break}}f.dots=f.dots.filter(d=>d.n>0);if(f.dead)continue
  f.tick+=dt;f.tk2+=dt;if(f.tick>=3){f.tick=0;const c=pa(f);if(c==='lum'){const w=weak(f);heal(w,w.full*.025,f)}if(c==='ash')pals(f).filter(front).forEach(p=>heal(p,p.full*.015,f));if(c==='nim')heal(f,f.full*.03,f)}if(f.tk2>=6){f.tk2=0;if(pa(f)==='pic'){const w=weak(f);shield(w,w.full*.04,f)}}
  const cc=f.st>0||f.fz>0||f.fz2>0;f.st-=dt;f.fz-=dt;f.dir=0;if(cc)f.at=null;else if(f.fo){fly(f,dt)}else if(f.fe>0){f.fe-=dt;f.at=null;f.dir=f.fd}else if(f.cn>0){}else if(f.sw>0&&!mine){const o=f.tg&&!f.tg.dead?f.tg:null;f.at=null;f.dir=o?(f.hp<f.full*.4?-1:1)*(Math.sign(o.x-f.x)||1):f.f}else if(mine)control(f);else ai(f,dt)
  const A=f.at;if(A){A.t+=dt;if(A.mv)mobMove(f,A,dt);else if(A.i<0){const h=f.d.hits;if(A.n<h&&A.t>=A.p*A.d+A.n*.06){if(A.n===0&&front(f)&&f.mob==null&&!S.quiet)add({k:43,fx:1,x:f.x+f.f*SWX,y:f.y-36,r:swR(f,A.last),f:f.f,by:f,team:f.team,l:.28});A.n++;if(front(f)&&f.mob==null?swing(f,A,h):!A.o.dead&&Math.abs(A.o.x-f.x)<f.d.r+70){hurt(A.o,f.d.atk*f.d.bw*1.1/h*(A.last?LAST(f):1)*(A.n===1?stealthHit(f):1),f,A.last&&A.n===h&&front(f)?{kb:220}:{});if(A.n===1){if(S.mp&&f===S.me)S.mp.hit();if(!S.mp)f.cd=f.cd.map((c,i)=>i===0&&f.wp?c:c-.35);if(f.hst>0){const z=foes(f).filter(e=>e!==A.o&&Math.hypot(e.x-A.o.x,e.y-A.o.y)<150)[0];if(z){fx(16,A.o.x,A.o.y-34,1,f,.2,z.x,z.y-34);hurt(z,M(f,42),f)}}}}}}else if(!A.done&&A.t>=A.p*A.d){A.done=1;cast(f,A)}if(A.t>=A.d)f.at=null}
  if(!f.pup)phys(f,dt,cc,mine)}
 if(S.time>=L){S.time=L;S.phase='end';if(!S.quiet)S.hook.end?.()}}
// ความเร็วก้าวจริงของมอนที่ใช้ภาพเคลื่อนไหว (หน่วยโลก/วิ ที่จังหวะปกติ) วัดจากเท้าในภาพ · เดินเล่นเร่ง 2.4 เท่า ไล่ตาม 3.6 เท่า เท้าจึงไม่ลื่น
window.GAIT={30:19.4,34:25.2,35:15.9,37:16.3,38:19.3,39:21.6,41:8.5,44:17.6,46:16.2,52:21.2,55:14.5,56:13.4,57:18.6,58:13.2,59:22.5,65:24.7,71:12.0,74:14.1,78:26.7,84:18.9,29:10.2,82:22.8,51:16.8,67:11.1,54:18.5,79:13.8,83:13.6,49:12.2,72:15.5,63:16.9,40:18.1,61:24.6,68:23.8,69:20.0,66:26.2,47:11.9,73:20,31:16,43:16,42:30,75:30,77:30,45:14,60:30,76:12.4,53:13.3,48:10,64:10,70:10,80:22,81:34,25:10,62:10.1,20:6.1,21:14.4,0:24,5:5.6,6:4.3,7:24,1:11.0,8:4.5,9:26,2:5.0,3:20,10:30,4:12.5,11:22,12:20,13:5,16:8,14:20,15:4.5,17:4.5,18:5.7,19:5}
window.gaitS=(f,run)=>{const u=GAIT[f.mob];return u?Math.max(u*(f.elite?1.8:1)*(run?3.6:2.4),run?(f.elite?86:72):f.elite?34:27):run?120:66} // ความเร็วขั้นต่ำ: มอนก้าวสั้นก็ต้องเดินและไล่ทัน (ช่วงที่เร็วกว่าก้าวใช้จังหวะกระโจน ใน monhd.js)
const gaitV=(f,v)=>f.mob!=null&&!f.boss&&GAIT[f.mob]&&f.dir?Math.sign(v)*Math.min(Math.abs(v),gaitS(f,Math.abs(f.dir)>.6)):v
// มอนไม่ยืนทับกัน: เดินเล่นเจอเพื่อนให้หันหลังเดินหลบ · ไล่ผู้เล่นให้ต่อแถวตามความเร็วตัวหน้า (ไม่ใช้แรงดัน เพราะจะไถลถอยหลัง)
function mobGap(f,dt){if(f.mob==null||f.boss||f.dum||f.s<0||f.at||f.fo||S.mp?.guest)return 1;let n=null,b=1e9;for(const p of S.F)if(p!==f&&p.mob!=null&&!p.dead&&p.s===f.s){const a=Math.abs(p.x-f.x);if(a<b){b=a;n=p}}
 const gap=n&&(f.elite||n.elite)?52:34;if(b>=gap*1.4){f.wq=0;return 1}const side=Math.sign(n.x-f.x)||(f.i>n.i?-1:1),chase=Math.abs(f.dir)>.6;f.nb=side;f.nt=S.time;if(b>=gap)return 1
 if(chase){if(Math.sign(f.dir)!==side||f.wq>1.2)return 1;if(b<gap*.6&&(n.at||f.i>n.i)){f.wq=(f.wq||0)+dt;return 0}return n.at?1:Math.min(1,.35+Math.abs(n.vx)/90)} // รอเกิน 1.2 วิ ให้เดินผ่านไปได้
 if(f.tk||f.tg||Math.sign(f.dir)===-side||!f.dir&&b>gap*.6)return 1;const s=surf[f.s],room=side>0?f.x-Math.max(60,s.x+24):Math.min(W-60,s.x+s.w-24)-f.x;if(room<30||S.time-(f.gt??-9)<1.2){f.dir=0;return 1}
 f.gt=S.time;f.wd=-side;f.wt=Math.max(f.wt||0,.8+R()*.8);f.dir=-side*.42;return 1}
// เดิน ตก และลงพื้น (เครื่องเพื่อนใช้ตัวเดียวกันเพื่อขยับตัวเองทันที)
function phys(f,dt,cc,mine){const slow_=cc?1:mobGap(f,dt),ox=f.x,sp=(f.d.role===0?142:front(f)?170:158)*(f.buff>0?1.15:1)*(f.slow>0?.6:1)*(f.hide>0?1.3:1)*(f.sw>0?1.55:1)*(1+(f.g?.mv||0)/100)*(f.cn>0||f.rt>0?0:1)*(f.x2?SK2.fast(f):1),mv=cc||f.at&&f.at.m===9?0:f.at?(mine?f.dir*sp*.55:0):gaitV(f,f.dir*sp)*slow_
  if(f.s>=0){if(f.fo)f.vx=f.fo.vx;else f.vx+=(mv-f.vx)*Math.min(1,dt*(mine?14:10))
   if(f.mob!=null&&!f.boss){if(f.dir&&!f.at&&!f.fo&&!cc&&f.vx*f.dir<0)f.vx=0} // กลับตัวแล้วไม่ไถลถอยหลัง
   else if(!f.at&&!cc&&!mine&&!f.fo)for(const p of S.F)if(p!==f&&!p.dead&&p.s===f.s&&Math.abs(p.x-f.x)<(p.team===f.team?34:22))f.vx+=(Math.sign(f.x-p.x)||(f.h>p.h?1:-1))*(p.team===f.team?170:70)*dt*4
   const s=surf[f.s];f.x=clamp(f.x+f.vx*dt,16,W-16);if(!inX(f.s,f.x,-4)){if(S.mp&&f.team===0&&(f.at||f.fo&&!f.fo.kb)&&!s.ground){f.x=clamp(f.x,s.x+2,s.x+s.w-2);f.vx=0}else if(f.plan||mine||f.fo){f.s=-1;f.jumps=1;f.vy=0;f.plan=mine?null:f.plan}else{f.x=clamp(f.x,s.x,s.x+s.w);f.vx=0}}if(f.s>=0){f.y=sy(f.s,f.x);f.ls=f.s}}
  else{if(f.fo)f.vx=f.fo.vx;else f.vx+=((cc?0:f.dir*sp)-f.vx)*Math.min(1,dt*7);f.vy=Math.min(520,f.vy+1000*dt);const oy=f.y;f.x=clamp(f.x+f.vx*dt,16,W-16);f.y+=f.vy*dt
   if(f.vy>=0){let b=-1,by=1e9;surf.forEach((s,i)=>{if(s.ground||i===f.drop||!inX(i,f.x,-4))return;if(oy<=s.y+.5&&f.y>=s.y&&s.y<by){b=i;by=s.y}});const g=groundY(f.x);if(f.y>=g&&g<by){b=0;by=g}if(b>=0){f.y=by;f.s=f.ls=b;f.vy=0;f.jumps=0;f.drop=-1;f.plan=null}}}
  if(S.ents.length){const w=walled(f,ox,f.x);if(w!==null){f.x=w;f.vx=0;if(f.fo&&!f.fo.slam)f.fo=null;if(f.s>=0)f.y=sy(f.s,f.x);if(f.plan&&f.s>=0&&!mine)jump(f)}}
  if(f.dir&&!f.at&&!f.fo)f.f=f.dir>0?1:-1}
function result(){const hp=t=>S.F.filter(f=>f.team===t).reduce((a,f)=>a+f.hp/f.full,0),s=S.score,w=s[0]!==s[1]?(s[0]>s[1]?0:1):hp(0)>=hp(1)?0:1,val=f=>f.k*3+f.a+f.dmg/900+f.heal/900-f.de*.8+(f.team===w?3:0);return{w,tie:s[0]===s[1],mvp:[...S.F].sort((a,b)=>val(b)-val(a))[0]}}
// ---- ความสูสีของสองทีม: แบบจำลองจากศึก AI 3,400 ครั้งด้วยทีมสุ่ม ----
const PW=[-0.027,0.081,0.044,-0.165,-0.021,0.009,0.023,-0.031,0.026,0.004,0.038,0.273,0.023,-0.149,-0.125,-0.407,0.174,-0.204,0.236,-0.078,0.167,-0.06]
function power(T){let t=0,h=0,m=0,v=0;for(const x of T){v+=PW[x];t+=HERO[x].role===0;h+=HERO[x].role===3;m+=HERO[x].rg==='m'}return v+(t===0?PW[15]:0)+(t>=2?PW[16]:0)+(t===3?PW[17]:0)+(h===0?PW[18]:0)+(h===2?PW[19]:0)+(m===0?PW[20]:0)+(m>=3?PW[21]:0)}
const odds=(A,B)=>1/(1+Math.exp(power(B)-power(A)))
const shuf=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])
// เติมช่องว่าง (null) ของสองทีมด้วยฮีโร่ที่เหลือ ให้โอกาสชนะใกล้ 50:50 ที่สุด
function even(A,B){const used=[...A,...B].filter(x=>x!==null),L=HERO.map((_,i)=>i).filter(i=>!used.includes(i));let best=null,bc=9;for(let k=0;k<500;k++){const q=shuf(L);let j=0;const a=A.map(x=>x===null?q[j++]:x),b=B.map(x=>x===null?q[j++]:x),n=r=>b.filter(x=>HERO[x].role===r).length,c=Math.abs(odds(a,b)-.5)+(n(0)?0:.02)+(n(3)?0:.02)+Math.random()*.025;if(c<bc){bc=c;best=[a,b]}}return best}
const rival=A=>even(A,[null,null,null,null,null])[1]
function sim(N,pick,dt=1/60){S.quiet=true;const o={log:[],w:[0,0],k:0,g:HERO.map(()=>0),v:HERO.map(()=>0)};for(let i=0;i<N;i++){const[A,B]=pick(i);setup(A,B,-1,i*7919+3);S.phase='fight';while(S.phase==='fight')step(dt);const r=result();o.w[r.w]++;if(o.log)o.log.push([A,B,r.w]);o.c=(o.c||0)+S.caps[0]+S.caps[1];o.k+=S.score[0]+S.score[1];S.F.forEach(f=>{o.g[f.h]++;o.v[f.h]+=f.team===r.w})}S.quiet=false;S.phase='idle';return o}
return{hurt,heal,pupSync,mkPup,pupAct,attack,coKill,mapSetup,mapMon,remap,dist,gearUp,coSetup,coNet,coRecv,monShape,monDie,revSay,STAGE,MNAME,BNAME,MAG,ammo,num,tell,killed,phys,control,ghost,snd,ban,S,setup,step,result,rival,sim,skill,dash,DASH,PR,jumpMe,burst,fmt,TC,EC,reach,aim,SKo,SPC,MCD,CORE,PAD,coreSay,odds,even}
})()

// เอฟเฟกต์สกิล: วาดจากของที่อยู่ในสนามล้วน ๆ ไม่ยุ่งกับกติกา จึงเห็นเหมือนกันทุกเครื่องในห้องเพื่อน
const VFX=(()=>{
const{S}=Game,PI=Math.PI,TAU=PI*2,vr=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0]
// สีหลัก สีสว่าง สีเข้ม และเศษประจำธาตุของฮีโร่ 15 ตัว
const TH=[['#ffc23d','#fff3b8','#b86a10',['gear','spark','dust']],['#f0994a','#ffe3b0','#8a4312',['spark','dust','rock']],['#3fd9a4','#dcfff0','#0d7a5d',['paper','dust','wisp']],['#ff88a8','#fff0c8','#c0406e',['heart','dust','star']],['#5fe3d0','#f0fffb','#12806f',['wheel','dust','dust']],['#b487ff','#fdf4ff','#5a2a9a',['glass','glass','star']],['#c06bff','#f0d4ff','#5a1fa0',['shardP','rock','dust']],['#93a4ff','#f1eeff','#3a3fb0',['flake','star','dust']],['#ff5fae','#ffe0f0','#8a1450',['ribbon','ribbon','dust']],['#8fe04a','#f0ffc4','#3a7a18',['bubble','wing','dust']],['#ff7a2c','#fff0a0','#a82808',['ember','ember','spark']],['#e8b64a','#fff6d0','#7a5412',['plate','spark','dust']],['#ff9c3c','#ffe9b8','#8a4410',['nut','spark','smoke']],['#6fd34f','#efffcf','#23782c',['leaf','leaf','dust']],['#9b7bff','#e9deff','#3c2399',['sand','star','dust']],['#2fd0c8','#dffffb','#0b6f78',['ribbon','ribbon','dust']],['#63d2ff','#effdff','#1a6ac0',['shard','flake','dust']]]
let q=1,mode='auto',calm=false,P=[],X=[],seen=new Map,cast=new Map,T=0,slow=0,flash=null,lastFlash=-9,last=0
const tex={};const mk=(w,h,f)=>{const c=World.mk(w,h);f(c.getContext('2d'),w,h);return c}
const glow=c=>tex['g'+c]??=mk(64,64,g=>{const G=g.createRadialGradient(32,32,0,32,32,32);G.addColorStop(0,'#fff');G.addColorStop(.24,c);G.addColorStop(.5,c+'88');G.addColorStop(1,c+'00');g.fillStyle=G;g.fillRect(0,0,64,64)})
const soft=c=>tex['s'+c]??=mk(64,64,g=>{const G=g.createRadialGradient(32,32,0,32,32,32);G.addColorStop(0,c+'cc');G.addColorStop(.6,c+'55');G.addColorStop(1,c+'00');g.fillStyle=G;g.fillRect(0,0,64,64)})
const ringT=c=>tex['r'+c]??=mk(160,160,g=>{const G=g.createRadialGradient(80,80,40,80,80,79);G.addColorStop(0,c+'00');G.addColorStop(.5,c+'22');G.addColorStop(.8,c+'cc');G.addColorStop(.88,c);G.addColorStop(.93,'#ffffff');G.addColorStop(.97,c);G.addColorStop(1,'#1b143600');g.fillStyle=G;g.fillRect(0,0,160,160)})
const glare=c=>tex['f'+c]??=mk(128,128,g=>{g.translate(64,64);g.globalCompositeOperation='lighter';for(const[a,l,w]of[[0,62,5],[PI/2,62,5],[PI/4,36,4],[-PI/4,36,4]]){g.save();g.rotate(a);for(const[k,col]of[[1,c],[.5,'#ffffff']]){g.fillStyle=col;g.beginPath();g.moveTo(-l*k,0);g.quadraticCurveTo(0,-w*k,l*k,0);g.quadraticCurveTo(0,w*k,-l*k,0);g.fill()}g.restore()}const G=g.createRadialGradient(0,0,0,0,0,30);G.addColorStop(0,'#fff');G.addColorStop(.4,c+'aa');G.addColorStop(1,c+'00');g.fillStyle=G;g.fillRect(-30,-30,60,60)})
const INK='#1b1436'
const SH={
 shard(g,c,l){g.beginPath();g.moveTo(16,2);g.lineTo(22,14);g.lineTo(17,30);g.lineTo(10,15);g.closePath();g.fillStyle=c;g.fill();g.stroke();g.fillStyle=l;g.beginPath();g.moveTo(16,4);g.lineTo(17,27);g.lineTo(12,15);g.fill()},
 flake(g,c,l){g.lineCap='round';for(const[w,k]of[[5,INK],[2.5,l]]){g.lineWidth=w;g.strokeStyle=k;for(let i=0;i<3;i++){const a=i*PI/3;g.beginPath();g.moveTo(16-Math.cos(a)*11,16-Math.sin(a)*11);g.lineTo(16+Math.cos(a)*11,16+Math.sin(a)*11);g.stroke()}}},
 gear(g,c,l){g.beginPath();for(let i=0;i<32;i++){const a=i*TAU/32,r=i%4<2?13:9.5;g.lineTo(16+Math.cos(a)*r,16+Math.sin(a)*r)}g.closePath();g.fillStyle=c;g.fill();g.stroke();g.fillStyle=INK;g.beginPath();g.arc(16,16,4,0,TAU);g.fill();g.strokeStyle=l;g.lineWidth=1.5;g.beginPath();g.arc(16,16,7,PI,TAU);g.stroke()},
 paper(g,c,l){g.fillStyle='#f6fff4';g.beginPath();g.moveTo(8,5);g.lineTo(25,8);g.lineTo(23,27);g.lineTo(6,24);g.closePath();g.fill();g.stroke();g.strokeStyle=c;g.lineWidth=2;g.beginPath();g.moveTo(16,9);g.lineTo(15,23);g.moveTo(11,13);g.lineTo(20,14);g.moveTo(11,18);g.lineTo(19,19);g.stroke()},
 heart(g,c,l){g.beginPath();g.moveTo(16,27);g.bezierCurveTo(2,17,4,5,11,6);g.quadraticCurveTo(15,6,16,11);g.quadraticCurveTo(17,6,21,6);g.bezierCurveTo(28,5,30,17,16,27);g.fillStyle=c;g.fill();g.stroke();g.fillStyle=l;g.beginPath();g.arc(11,12,2.5,0,TAU);g.fill()},
 petal(g,c,l){g.beginPath();g.moveTo(16,3);g.bezierCurveTo(28,10,24,26,16,29);g.bezierCurveTo(8,26,4,10,16,3);g.fillStyle=c;g.fill();g.stroke();g.strokeStyle=l;g.lineWidth=1.5;g.beginPath();g.moveTo(16,8);g.lineTo(16,24);g.stroke()},
 leaf(g,c,l){g.beginPath();g.moveTo(3,28);g.quadraticCurveTo(2,6,29,3);g.quadraticCurveTo(28,26,3,28);g.fillStyle=c;g.fill();g.stroke();g.strokeStyle=l;g.lineWidth=2;g.beginPath();g.moveTo(5,26);g.lineTo(24,8);g.stroke()},
 wing(g,c,l){for(const s of[-1,1]){g.save();g.translate(16,16);g.scale(s,1);g.beginPath();g.moveTo(1,0);g.bezierCurveTo(3,-14,14,-12,13,-4);g.bezierCurveTo(13,1,6,2,1,1);g.bezierCurveTo(8,3,10,11,5,11);g.quadraticCurveTo(1,10,1,0);g.fillStyle=s>0?c:l;g.fill();g.stroke();g.restore()}},
 bubble(g,c,l){g.beginPath();g.arc(16,16,11,0,TAU);g.fillStyle=c+'77';g.fill();g.strokeStyle=l;g.lineWidth=2;g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(12,12,3,0,TAU);g.fill()},
 rock(g,c,l,d){g.beginPath();g.moveTo(9,6);g.lineTo(22,4);g.lineTo(29,15);g.lineTo(23,28);g.lineTo(8,26);g.lineTo(3,15);g.closePath();g.fillStyle='#8a6a5c';g.fill();g.stroke();g.fillStyle='#c09a84';g.beginPath();g.moveTo(10,8);g.lineTo(21,6);g.lineTo(17,14);g.lineTo(7,15);g.fill()},
 plate(g,c,l){g.beginPath();g.moveTo(16,3);g.lineTo(27,7);g.quadraticCurveTo(27,23,16,29);g.quadraticCurveTo(5,23,5,7);g.closePath();g.fillStyle=c;g.fill();g.stroke();g.fillStyle=l;g.beginPath();g.moveTo(16,6);g.lineTo(16,25);g.quadraticCurveTo(8,20,8,9);g.fill()},
 nut(g,c,l){g.beginPath();for(let i=0;i<6;i++){const a=i*TAU/6;g.lineTo(16+Math.cos(a)*12,16+Math.sin(a)*12)}g.closePath();g.fillStyle=c;g.fill();g.stroke();g.fillStyle=INK;g.beginPath();g.arc(16,16,5,0,TAU);g.fill()},
 star(g,c,l){g.beginPath();for(let i=0;i<8;i++){const a=i*PI/4-PI/2,r=i%2?4.5:14;g.lineTo(16+Math.cos(a)*r,16+Math.sin(a)*r)}g.closePath();g.fillStyle=l;g.fill();g.stroke()}}
SH.shardP=SH.shard
SH.glass=(g,c,l,d)=>{const G=g.createLinearGradient(6,4,26,28);G.addColorStop(0,'#ffffff');G.addColorStop(.35,c);G.addColorStop(.6,'#c9fff0');G.addColorStop(1,d);g.beginPath();g.moveTo(5,10);g.lineTo(19,2);g.lineTo(28,17);g.lineTo(14,30);g.closePath();g.fillStyle=G;g.fill();g.stroke();g.strokeStyle='#fff';g.lineWidth=1.8;g.beginPath();g.moveTo(10,12);g.lineTo(19,7);g.moveTo(12,19);g.lineTo(16,16);g.stroke()}
SH.wheel=(g)=>{for(let i=0;i<3;i++){g.save();g.translate(16,16);g.rotate(i*TAU/3);g.beginPath();g.moveTo(4,-9);g.quadraticCurveTo(12,-17,2,-15);g.quadraticCurveTo(-6,-13,-6,-7);g.closePath();g.fillStyle='#ffb52e';g.fill();g.stroke();g.restore()}g.beginPath();g.arc(16,16,8.5,0,TAU);g.fillStyle='#ffc845';g.fill();g.stroke();g.fillStyle='#fff6dc';g.beginPath();g.arc(16,16,5.6,0,TAU);g.fill();g.lineWidth=1.6;g.beginPath();g.moveTo(16,12);g.lineTo(16,16);g.lineTo(19,17);g.stroke()}
SH.ribbon=(g,c,l)=>{for(const[w,k]of[[9,INK],[5.5,c],[1.6,l]]){g.lineCap='round';g.lineWidth=w;g.strokeStyle=k;g.beginPath();g.moveTo(5,24);g.bezierCurveTo(10,4,18,32,27,8);g.stroke()}}
const shape=(n,h)=>tex[n+h]??=mk(32,32,g=>{g.strokeStyle=INK;g.lineWidth=2.5;g.lineJoin='round';SH[n](g,TH[h][0],TH[h][1],TH[h][2])})
// เศษที่เป็นแสง (บวกแสง) กับเศษที่มีรูปร่าง
const LIGHT={spark:1,dust:1,ember:1,sand:1,wisp:1}
function part(o){if(P.length<(q>.7?620:260))P.push({t:0,g:0,dr:1.5,a:1,r:vr(0,TAU),w:vr(-6,6),...o})}
function emit(h,k,x,y,n,sp,o={}){n=n*q*(o.m??1);n=Math.floor(n)+(Math.random()<n%1?1:0);const c=TH[h];for(let i=0;i<n;i++){const a=o.ang!==undefined?o.ang+vr(-1,1)*(o.arc??.5):vr(0,TAU),v=vr(.35,1)*sp,d=o.rad?Math.sqrt(Math.random())*o.rad:0,A=vr(0,TAU),px=x+Math.cos(A)*d,py=y+Math.sin(A)*d*(o.flat?.18:1)
  if(LIGHT[k])part({x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v+(o.up||0),l:vr(.3,.7)*(o.l||1),s:(k==='dust'?vr(7,15):k==='sand'?vr(3,6):vr(8,14))*(o.s||1),im:glow(pick([c[0],c[0],c[1]])),add:1,st:k==='spark'||k==='ember'?1:0,g:k==='ember'?-70:k==='spark'?240:k==='sand'?200:o.g||0,dim:o.dim})
  else if(k==='smoke')part({x:px,y:py,vx:Math.cos(a)*v*.5,vy:Math.sin(a)*v*.5-25,l:vr(.5,1)*(o.l||1),s:vr(22,40)*(o.s||1),im:soft(o.c||'#5a4a68'),gr:1.6,dim:o.dim})
  else part({x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v+(o.up||0),l:vr(.45,1)*(o.l||1),s:vr(9,17)*(o.s||1),im:shape(k,h),g:o.g??({ribbon:70,glass:300,wheel:260,petal:60,leaf:60,paper:40,flake:30,wing:-40,bubble:-60,heart:-50,star:0}[k]??420),w:vr(-9,9),sway:/ribbon|petal|leaf|paper|wing|flake/.test(k)?1:0,dim:o.dim})}}
const mixP=(h,x,y,n,sp,o)=>{for(const k of TH[h][3])emit(h,k,x,y,n/3,sp,o)}
const fxa=o=>{if(X.length<90)X.push({t:0,...o})}
const shock=(h,x,y,r,l=.45,o={})=>fxa({k:'ring',x,y,r,l,c:TH[h][0],...o}),star=(h,x,y,s,l=.22,o={})=>fxa({k:'glare',x,y,r:s,l,c:TH[h][0],rot:vr(0,1.5),...o}),light=(h,x,y,r,l=.3,o={})=>fxa({k:'light',x,y,r,l,c:TH[h][0],...o})
const pillar=(h,x,y,w,H,l=.6,o={})=>fxa({k:'pillar',x,y,r:w,H,l,c:TH[h][0],c2:TH[h][1],...o}),bolt=(x,y,x2,y2,l=.3,w=1,o={})=>fxa({k:'bolt',x,y,x2,y2,l,w,c:'#c8f24a',sd:Math.random()*99,...o}),slash=(h,x,y,r,f,l=.24,o={})=>fxa({k:'slash',x,y,r,f,l,c:TH[h][0],c2:TH[h][1],a0:vr(-.6,.4),...o})
const gust=(x,y,x2,y2,l=.35,w=1,o={})=>fxa({k:'gust',x,y,x2,y2,l,w,c:TH[4][0],...o}),wheel=(x,y,x2,y2,l=.2,o={})=>fxa({k:'wheel',x,y,x2,y2,l,...o}),twist=(h,x,y,r,H,l=.8,o={})=>fxa({k:'twist',x,y,r,H,l,c:TH[h][0],c2:TH[h][1],...o}),web=(x,y,r,l=.5,o={})=>fxa({k:'web',x,y,r,l,sd:[...Array(8)].map(()=>vr(.55,1)),j:[...Array(8)].map((_,i)=>i*TAU/8+vr(-.3,.3)),...o}),band=(h,x,y,r,f,l=.35,o={})=>fxa({k:'band',x,y,r,f,l,c:TH[h][0],c2:TH[h][1],a0:vr(-.5,.5),...o})
const dial=(x,y,r,l,o={})=>fxa({k:'dial',x,y,r,l,c:'#ffc23d',...o}),circle=(h,x,y,r,l,o={})=>fxa({k:'circle',x,y,r,l,c:TH[h][0],c2:TH[h][1],n:h,...o}),spikes=(h,x,y,r,l,o={})=>fxa({k:'spikes',x,y,r,l,c:TH[h][0],c2:TH[h][1],c3:TH[h][2],sd:[...Array(9)].map(()=>vr(.6,1)),...o}),crack=(h,x,y,r,l,o={})=>fxa({k:'crack',x,y,r,l,c:TH[h][0],sd:[...Array(8)].map(()=>vr(.5,1)),...o}),bloom=(h,x,y,r,l,o={})=>fxa({k:'bloom',x,y,r,l,c:TH[h][0],c2:TH[h][1],...o})
function screen(c,a=.16){if(calm||q<.7||T-lastFlash<.9)return;lastFlash=T;flash={c,a,t:0}}
const own=b=>b&&S.me&&(b===S.me||b.pup&&S.F.length<22),gnd=(x,y)=>{let b=World.groundY(Math.max(1,Math.min(World.W-1,x)));for(const s of World.surf)if(!s.ground&&x>s.x&&x<s.x+s.w&&s.y>=y-6&&s.y<b)b=s.y;return b}

// ---- ระเบิดใหญ่ของแต่ละธาตุ ----
const BOOM=[
(x,y,r,o)=>{dial(x,y,r,.6,o);emit(0,'gear',x,y,8,r*2.2,o);emit(0,'spark',x,y,14,r*3,o)},
(x,y,r,o)=>{for(let i=0;i<3;i++)shock(1,x,y,r*(.75+i*.2),.4+i*.12,{dl:i*.08,...o});crack(1,x,gnd(x,y),r*.8,.8,o);emit(1,'dust',x,gnd(x,y),12,r*1.6,{flat:1,...o});emit(1,'spark',x,y,14,r*3,o)},
(x,y,r,o)=>{shock(2,x,y,r,.45,o);emit(2,'paper',x,y,10,r*3,o);emit(16,'flake',x,y,10,r*2.4,o);spikes(16,x,gnd(x,y),r*.8,.8,o)},
(x,y,r,o)=>{bloom(3,x,y,r*.7,.6,o);emit(3,'heart',x,y,8,r*1.6,{up:-40,...o});emit(3,'dust',x,y,14,r*2,o)},
(x,y,r,o)=>{for(let i=0;i<4;i++){const a=i*TAU/4+vr(-.3,.3);gust(x+Math.cos(a)*8,y+Math.sin(a)*8,x+Math.cos(a+.7)*r,y+Math.sin(a+.7)*r,.36,.8,o)}twist(4,x,gnd(x,y),r*.6,r*1.5,.55,o);shock(4,x,y,r,.4,o);star(4,x,y,r*.9,.22,o);emit(4,'dust',x,y,16,r*3.4,o);emit(4,'wheel',x,y,3,r*3,o)},
(x,y,r,o)=>{web(x,y,r*1.05,.55,o);shock(5,x,y,r,.45,o);star(5,x,y,r*1.2,.22,o);emit(5,'glass',x,y,20,r*4.4,o);emit(5,'star',x,y,6,r*2.4,o);emit(5,'dust',x,y,10,r*2.6,o)},
(x,y,r,o)=>{const G=gnd(x,y);crack(6,x,G,r*1.15,1.1,o);spikes(6,x,G,r*.9,.8,o);shock(6,x,G-6,r*1.1,.45,{fl:.35,...o});emit(6,'rock',x,G-6,10,r*4,{ang:-PI/2,arc:1.1,...o});emit(6,'shardP',x,G-6,8,r*4,{ang:-PI/2,arc:1,...o});emit(6,'smoke',x,G-8,7,r*1.6,{c:'#8a7488',...o})},
(x,y,r,o)=>{shock(7,x,y,r,.6,o);circle(7,x,gnd(x,y),r*.8,.8,o);emit(7,'star',x,y,9,r*2,o);emit(7,'flake',x,y,9,r*1.8,o);light(7,x,y,r*1.2,.5,o)},
(x,y,r,o)=>{band(8,x,y,r*.95,1,.42,o);band(15,x,y,r*.85,-1,.42,{dl:.06,...o});emit(8,'ribbon',x,y,12,r*3,o);emit(15,'ribbon',x,y,9,r*3,o);emit(8,'smoke',x,y,4,r,{c:'#5c1c48',...o})},
(x,y,r,o)=>{light(9,x,y,r*1.2,.5,o);shock(9,x,y,r,.5,o);emit(9,'wing',x,y,10,r*2,o);emit(9,'bubble',x,y,10,r*1.5,o);emit(9,'smoke',x,y,4,r,{c:'#5c8a2c',...o})},
(x,y,r,o)=>{const G=gnd(x,y);light(10,x,y,r*1.9,.45,o);star(10,x,y,r*1.8,.28,o);shock(10,x,y,r*1.15,.45,o);pillar(10,x,G,r*.55,r*2.6,.5,o);crack(10,x,G,r,.9,o);emit(10,'ember',x,y,26,r*4,o);emit(10,'smoke',x,y,9,r*2,{c:'#4a2a2a',s:1.3,...o});emit(10,'rock',x,G-6,5,r*4,{ang:-PI/2,arc:1,...o})},
(x,y,r,o)=>{star(11,x,y,r*1.4,.25,o);shock(11,x,y,r,.4,o);shock(11,x,y,r*.7,.5,{dl:.07,...o});emit(11,'plate',x,y,9,r*3.4,o);emit(11,'spark',x,y,16,r*4,o);crack(11,x,gnd(x,y),r*.7,.7,o)},
(x,y,r,o)=>{light(12,x,y,r*1.5,.35,o);star(12,x,y,r*1.3,.24,o);shock(12,x,y,r,.4,o);emit(12,'smoke',x,y,9,r*2,{c:'#6a5648',...o});emit(12,'nut',x,y,7,r*4,o);emit(13,'dust',x,y,10,r*2.6,{g:300,...o});emit(12,'spark',x,y,12,r*4,o)},
(x,y,r,o)=>{const G=gnd(x,y);bloom(13,x,y,r*.5,.8,o);circle(13,x,G,r*.6,.9,o);pillar(13,x,G,r*.3,r*.9,.8,o);emit(13,'leaf',x,y,20,r*1.8,{up:-60,...o});emit(13,'dust',x,y,16,r*1.4,{up:-40,...o})},
(x,y,r,o)=>{circle(14,x,y,r*.85,.75,{up:1,...o});shock(14,x,y,r,.5,o);light(14,x,y,r*1.2,.4,o);emit(14,'sand',x,y,18,r*2.6,o);emit(14,'star',x,y,7,r*2,o)}]
function boom(h,x,y,r,by){const me=own(by),o={dim:me||!S.me?0:by&&by.team!==S.me.team?.15:.35,m:me?1.15:.65};BOOM[h](x,y,r,o);if(r>70)fxa({k:'shade',x,y,r:r*1.55,l:.75,dim:me?0:.45});if(me&&r>85)punch(.035)}
let zoom=0;const punch=v=>{if(!calm&&q>.7)zoom=Math.min(.06,zoom+v)}

// ---- ตอนร่ายและตอนปล่อย ----
function charge(f){const h=f.h,o={dim:own(f)?0:.35,m:own(f)?1:.5};circle(h,f.x,f.s>=0?f.y+1:f.y+6,34,.42,{fo:f,...o});for(let i=0;i<7*q*o.m;i++){const a=vr(0,TAU),d=vr(34,56);part({x:f.x+Math.cos(a)*d,y:f.y-32+Math.sin(a)*d,vx:-Math.cos(a)*d*4,vy:-Math.sin(a)*d*4,l:.23,s:vr(6,11),im:glow(TH[h][0]),add:1,dr:0,dim:o.dim})}}
const RELEASE={
 0:f=>emit(0,'spark',f.x+f.f*20,f.y-32,8,260,{ang:f.f>0?0:PI,arc:.5}),4:f=>{for(let i=0;i<3;i++)fxa({k:'sonic',x:f.x,y:f.y-24,r:80+i*50,l:.35+i*.1,dl:i*.07,c:TH[1][0]});emit(1,'dust',f.x,f.y,12,260,{flat:1})},
 8:f=>emit(2,'paper',f.x,f.y-30,10,170,{up:-60}),10:f=>pillar(3,f.x,f.y,16,90,.5),12:f=>{shock(4,f.x,f.y-30,50,.25);for(let i=0;i<3;i++)gust(f.x-f.f*vr(50,90),f.y-12-i*20,f.x+f.f*30,f.y-18-i*16,.3,.7)},13:f=>gust(f.x-f.f*30,f.y-20,f.x+f.f*50,f.y-40,.28,.8),14:f=>twist(4,f.x,f.y+2,38,84,.7),
 15:f=>{emit(5,'glass',f.x+f.f*20,f.y-32,6,230,{ang:f.f>0?0:PI,arc:.6});shock(5,f.x+f.f*24,f.y-32,34,.25)},16:f=>shock(5,f.x+f.f*60,f.y-30,60,.4),18:f=>{crack(6,f.x,gnd(f.x,f.y),40,.6);emit(6,'smoke',f.x,f.y-4,4,90,{c:'#8a7488'})},19:f=>{crack(6,f.x,gnd(f.x,f.y),110,.7);for(const d of[-1,1])emit(6,'rock',f.x+d*60,f.y-4,5,260,{ang:-PI/2,arc:1})},20:f=>{emit(6,'shardP',f.x,f.y-30,9,190,{up:-40});shock(6,f.x,f.y-32,62,.4)},
 24:f=>band(8,f.x,f.y-32,44,f.f,.32),25:f=>{emit(8,'ribbon',f.x,f.y-30,8,180);emit(15,'ribbon',f.x,f.y-30,7,180)},26:f=>{for(let i=-1;i<2;i++)if(!i||!HandFX.has(4))band(i?8:15,f.x+f.f*24,f.y-32+i*8,46,f.f,.3,{dl:(i+1)*.03})},27:f=>emit(9,'wing',f.x+f.f*16,f.y-34,5,130),
 30:f=>pillar(10,f.x,f.y,14,110,.4),33:f=>{shock(11,f.x+f.f*20,f.y-30,60,.3);emit(11,'spark',f.x,f.y-4,10,260,{ang:f.f>0?PI:0,arc:.4})},34:f=>{star(11,f.x+f.f*24,f.y-30,80,.3);shock(11,f.x,f.y-30,46,.35)},35:f=>star(11,f.x+f.f*24,f.y-32,60,.2),
 36:f=>{emit(12,'smoke',f.x+f.f*30,f.y-70,4,70,{c:'#c8b8a8'});emit(12,'spark',f.x+f.f*30,f.y-70,8,200)},37:f=>emit(12,'nut',f.x,f.y-30,5,210),39:f=>emit(13,'leaf',f.x+f.f*16,f.y-32,7,170),41:f=>{for(let i=1;i<5;i++){const x=f.x+f.f*i*50;emit(13,'rock',x,f.y-2,1.5,190,{ang:-PI/2,arc:.5});emit(13,'leaf',x,f.y-10,2,120,{up:-60})}crack(13,f.x+f.f*110,f.y+1,120,.8)},
 42:f=>circle(14,f.x,f.y-34,26,.4,{up:1}),44:f=>{circle(14,f.x,f.y-30,44,.55,{up:1});emit(14,'sand',f.x,f.y-30,14,200)}}
function release(f,i){const h=f.h,me=own(f),o={dim:me?0:.35,m:me?1:.5};star(h,f.x+f.f*22,f.y-34,me?62:44,.2,o);light(h,f.x+f.f*10,f.y-32,me?70:46,.25,o);RELEASE[h*3+i]?.(f)}

// ---- ตีโดน ล้ม ----
function hit(o,by,big,v){const h=by?.h;if(h===undefined)return;const me=own(by)||own(o),y=o.y-30,f=Math.sign(o.x-by.x)||1,q_={dim:me?0:.4,m:me?1:.45}
 if(by.d.rg==='m'&&Math.abs(o.x-by.x)<130)slash(h,o.x-f*6,y,big?42:28,f,.2,q_);else star(h,o.x,y,big?60:30,.16,q_)
 emit(h,TH[h][3][0],o.x,y,big?5:2,170,{ang:f>0?0:PI,arc:1,...q_});emit(h,'dust',o.x,y,big?6:3,190,{ang:f>0?0:PI,arc:1,...q_})
 if(big){shock(h,o.x,y,46,.28,q_);if(own(by))punch(.014)}}
function die(o,by){const h=o.h;for(let i=0;i<16*q;i++)part({x:o.x+vr(-16,16),y:o.y-vr(4,60),vx:vr(-25,25),vy:vr(-120,-40),l:vr(.6,1.3),s:vr(8,16),im:glow(pick([TH[h][0],'#ffffff'])),add:1,dr:.6});pillar(h,o.x,o.y,20,170,.7,{dim:.2});shock(h,o.x,o.y-30,80,.5);mixP(h,o.x,o.y-30,12,220);if(own(by))punch(.03)}

// ---- ติดตามของในสนาม ----
const TRAIL={0:[0,'#ffc23d','#fff3b8',7],1:[5,'#b487ff','#ffffff',10],2:[6,'#c06bff','#f0d4ff',9],3:[9,'#8fe04a','#f0ffc4',4],4:[13,'#6fd34f','#efffcf',9],18:[8,'#ff5fae','#ffe0f0',8],19:[3,'#ff88a8','#fff0c8',16],20:[11,'#e8b64a','#fff6d0',9],21:[12,'#ff9c3c','#ffe9b8',5]}
function born(b,s){const h=s.h,me=own(b.by),o={dim:me?0:.3,m:me?1:.6}
 if(b.k===17)boom(h,b.x,b.y,b.r,b.by);if(b.k===16)beam(b,s,o)
 if(b.k===53){const i=b.r|0;if(HandFX.start(i,b.x,b.y,{a:me?1:.88,fo:i<4?S.F.find(f=>f.i===b.f):null,f:b.f}))S.hook.snd?.('hf'+i,(i===4||i===1?.5:.3)*(me||S.me&&b.f===S.me.i&&i<4?1:.35),b)}
 if(b.k===45&&HandFX.busy(b.x,b.y)){light(b.p1??0,b.x,b.y,b.r*.6,.2,o);return}
 if(b.k===45){const big=b.last,P=b.p1??0,Q=b.p2??3;light(P,b.x,b.y,b.r*.75,big?.3:.2,o);star(P,b.x,b.y,b.r*.45,big?.26:.18,o);if(P===8||Q===8){band(P,b.x,b.y,b.r*(big?1.1:.95),b.f,.36,o);band(Q,b.x,b.y-6,b.r*.85,-b.f,.36,o)}else{slash(P,b.x,b.y,b.r,b.f,.24,o);slash(Q,b.x,b.y-6,b.r*.85,-b.f,.24,o)}shock(Q,b.x,b.y,b.r*(big?.7:.45),.3,o);emit(P,pick(TH[P][3]),b.x,b.y,big?18:10,big?420:300,o);emit(Q,pick(TH[Q][3]),b.x,b.y,big?12:6,big?360:260,o);if(big){shock(P,b.x,b.y+30,b.r*1.05,.4,o);light(Q,b.x,b.y,b.r*1.1,.3,o)}}
 if(b.k===46){shock(1,b.x,b.y-24,b.r,.45,o);light(1,b.x,b.y-30,b.r*.8,.25,o);circle(1,b.x,b.y+1,b.r*.85,.5,o);emit(1,'spark',b.x,b.y-10,10,300,{ang:-PI/2,arc:1.4,...o})}
 if(b.k===48){for(let i=-3;i<=3;i++)spikes(6,b.x+i*40,b.y,i?36:52,.85,o);shock(6,b.x,b.y-10,b.r*1.2,.5,o);emit(6,'rock',b.x,b.y-20,16,380,{ang:-PI/2,arc:1,...o});light(6,b.x,b.y-40,b.r,.35,o)}
 if(b.k===43){slash(h,b.x,b.y,b.r,b.f,.26,o);slash(h,b.x+b.f*6,b.y-4,b.r*.72,b.f,.2,{...o,dim:(o.dim||0)+.25});light(h,b.x+b.f*20,b.y,b.r*.6,.18,o)}
 if(b.k===42&&h===4){shock(4,b.x,b.y,b.r*2.2,.5,o);light(4,b.x,b.y-30,b.r*2,.3,o);twist(4,b.x,b.y+2,b.r*1.25,b.r*3.6,.95,o);emit(4,'dust',b.x,b.y-6,16,300,{ang:-PI/2,arc:.8,...o});emit(4,'wheel',b.x,b.y-30,3,300,{ang:-PI/2,arc:.7,...o})}else if(b.k===42){fxa({k:'shade',x:b.x,y:b.y-80,r:b.r*2.2,l:1,...o});light(h,b.x,b.y-30,b.r*2.4,.35,o);shock(h,b.x,b.y,b.r*2.2,.6,o);pillar(h,b.x,b.y,b.r*1.1,b.r*3.2,1.15,o);circle(h,b.x,b.y+1,b.r*1.5,1.2,o);emit(h,pick(TH[h][3]),b.x,b.y-30,18,360,{ang:-PI/2,arc:.7,...o});emit(h,'dust',b.x,b.y-6,12,260,{ang:-PI/2,arc:1.2,...o})}
 if(b.k===15){fxa({k:'shade',x:b.x,y:b.y,r:b.r*1.5,l:1.1,...o});dial(b.x,b.y,b.r,1.1,{big:1,...o});shock(0,b.x,b.y,b.r,.4,o);light(0,b.x,b.y,b.r*1.3,.5,o);emit(0,'gear',b.x,b.y,9,230,o);if(me)screen('#ffe9a0')}
 if(b.k===22&&h!==13){fxa({k:'shade',x:b.x,y:b.y-70,r:b.r>40?120:60,l:.7,...o});pillar(2,b.x,b.y,b.r*.7,190,.7,o);emit(2,'paper',b.x,b.y-20,b.r>40?10:4,300,{ang:-PI/2,arc:.5,...o});emit(2,'dust',b.x,b.y-8,10,330,{ang:-PI/2,arc:.35,...o})}
 if(b.k===5){shock(1,b.x,b.y-40,b.r*1.1,.5,o);pillar(1,b.x,b.y,b.r*.8,b.r*1.2,.6,o);circle(1,b.x,b.y+1,b.r*.95,3.5,o);if(me)screen('#ffd9a0',.12)}
 if(b.k===8){emit(5,'glass',b.x,b.y-40,10,240,o);emit(5,'star',b.x,b.y-40,5,120,o);star(5,b.x,b.y-60,90,.25,o)}
 if(b.k===6)emit(2,'paper',b.x,b.y-40,8,200,o);if(b.k===9){circle(7,b.x,b.y+1,b.r,4,o);emit(7,'smoke',b.x,b.y-30,9,70,{c:'#c8ccff',rad:b.r*.7,l:1.8,s:1.5,...o})}if(b.k===10){circle(7,b.x,b.y+1,b.r,5,o);bloom(7,b.x,b.y-24,40,.6,o)}
 if(b.k===7)circle(2,b.x,b.y+1,26,.8,o);if(b.k===13||b.k===14)star(12,b.x,b.y-8,46,.22,o);if(b.k===12)emit(10,'ember',b.x,b.y-4,16,240,{rad:b.r,flat:1,ang:-PI/2,arc:.4,...o})
 if(b.k===11)circle(10,b.x,b.y+1,b.r,.95,o)}
function beam(b,s,o){const h=s.h,{x,y,x2,y2}=b,c=b.r|0,n=Math.hypot(x2-x,y2-y);if(c===1){gust(x,y,x2,y2,.4,1.4,o);slash(4,x2,y2,46,Math.sign(x2-x)||1,.24,o);star(4,x2,y2,54,.2,o);emit(4,'dust',x2,y2,9,260,o);return}
 if(c>4&&c<10){const d=(c-5)*.1,D={dl:d,...o};wheel(x,y,x2,y2,.17,D);fxa({k:'gust',x,y,x2,y2,l:.36,w:.8,c:TH[4][0],...D});star(4,x2,y2,60,.22,{...o,dl:d+.1});shock(4,x2,y2,38,.3,{...o,dl:d+.1});emit(4,'dust',x2,y2,8,240,o);return}
 const k=TH[h][3][0];if(s.b.l<.16){slash(h,(x+x2)/2,y,44,Math.sign(x2-x)||1,.16,o);emit(h,'spark',x2,y2,2,260,{ang:x2>x?0:PI,arc:.5,...o});return}
 for(let i=0;i<n/22*q;i++){const t=Math.random(),px=x+(x2-x)*t,py=y+(y2-y)*t;part({x:px,y:py,vx:vr(-18,18),vy:vr(-30,14),l:vr(.25,.6),s:vr(7,13),im:glow(TH[h][c===0||c===3?0:1]),add:1,dim:o.dim})}
 fxa({k:'beam',x,y,x2,y2,l:.3,c:TH[h][0],w:c===2?2.2:1.3,...o});star(h,x2,y2,54,.22,o);emit(h,k,x2,y2,5,160,o);if(h===8){band(8,x2,y2,58,Math.sign(x2-x)||1,.4,o);band(15,x2,y2,48,-Math.sign(x2-x)||1,.4,{dl:.05,...o})}if(c===2||c===4){star(h,x,y,44,.2,o);emit(h,k,x,y,5,150,o)}}
function live(b,s,dt){const h=s.h,o={dim:own(b.by)?0:.3,m:own(b.by)?1:.55},R=n=>Math.random()<n*dt*q*o.m,tr=TRAIL[b.k];s.x=b.x;s.y=b.y
 if(tr){s.p.push([b.x,b.y]);if(s.p.length>(b.k===19?16:11))s.p.shift();if(R(b.k===3||b.k===18?16:34))emit(tr[0],pick(TH[tr[0]][3]),b.x,b.y,1/q/o.m,46,{s:.7,l:.8,g:30,...o});if(b.k===21&&R(24))emit(12,'smoke',b.x,b.y,1/q/o.m,10,{s:.5,c:'#8a7a70',...o})}
 const up={ang:-PI/2,arc:.4,...o},one=1/q/o.m
 if(b.k===5&&R(15))emit(1,'dust',b.x,b.y-4,one,70,{rad:b.r,flat:1,...up,l:1.6});if(b.k===5&&R(1.6))shock(1,b.x,b.y-20,b.r,.7,{fl:.9,dim:.55})
 if(b.k===6&&R(40)){const a=vr(0,TAU),d=vr(60,110);part({x:b.x+Math.cos(a)*d,y:b.y-50+Math.sin(a)*50,vx:-Math.cos(a)*d*2.2,vy:-Math.sin(a)*70-30,l:.45,s:vr(7,12),im:Math.random()<.35?shape('paper',2):glow(TH[2][0]),add:0,dr:0,w:8,dim:o.dim})}
 if(b.k===7&&R(4))emit(2,'dust',b.x,b.y-14,one,26,up);if(b.k===8&&R(6))emit(5,'dust',b.x+vr(-24,24),b.y-vr(4,80),one,26,{s:.6,...o});if(b.k===8&&R(4))emit(5,'star',b.x+vr(-20,20),b.y-vr(20,84),one,20,{s:.7,...o})
 if(b.k===9&&R(7))emit(7,'smoke',b.x,b.y-24,one,24,{c:'#b9c0ff',rad:b.r*.8,flat:1,l:1.7,s:1.4,...o});if(b.k===9&&R(20))emit(7,pick(['flake','star','dust']),b.x,b.y-vr(10,80),one,34,{rad:b.r*.8,flat:1,l:1.3,g:24,...o});if(b.k===10&&R(20))emit(7,pick(['dust','petal']),b.x,b.y-4,one,60,{rad:b.r*.9,flat:1,...up,l:1.7,g:-10})
 if(b.k===11){const u=Math.min(1,b.t/b.l);for(let i=0;i<2;i++)if(R(45))emit(10,i?'ember':'smoke',b.x-60*(1-u),b.y-420*(1-u)-30,one,60,{s:i?1:.7,c:'#5a3030',...o});if(R(26))emit(10,'ember',b.x,b.y-2,one,120,{rad:b.r*.9,flat:1,...up})}
 if(b.k===12&&R(40))emit(10,'ember',b.x,b.y-8,one,130,{rad:b.r,flat:1,...up,l:1.3});if(b.k===12&&R(7))emit(10,'smoke',b.x,b.y-26,one,30,{rad:b.r*.8,flat:1,c:'#4a3038',s:.7,...o});if(b.k===13&&R(16))emit(12,'dust',b.x,b.y+14,one,60,{ang:PI/2,arc:.4,s:.7,...o});if(b.k===14&&R(5))emit(13,'dust',b.x,b.y-12,one,30,up)}
function gone(s){const b=s.b,h=s.h,me=own(b.by),o={dim:me?0:.3,m:me?1:.6};if(b.k===18&&HandFX.has(4)){HandFX.pop(s.x,s.y,me?1:.8);return}if(TRAIL[b.k]&&b.k!==21){const t=TRAIL[b.k][0];star(t,s.x,s.y,b.k===1||b.k===2||b.k===19?76:46,.2,o);shock(t,s.x,s.y,b.k===18||b.k===3?24:48,.28,o);mixP(t,s.x,s.y,b.k===18||b.k===3?5:12,230,o);if(b.k===1)web(s.x,s.y,46,.4,o)}
 if(b.k===8){emit(5,'glass',s.x,s.y-40,18,320,o);shock(5,s.x,s.y-36,70,.35,o);web(s.x,s.y-40,60,.4,o)}if(b.k===5){shock(1,s.x,s.y-40,b.r*1.15,.4,o);emit(1,'spark',s.x,s.y-60,14,260,o)}
 if(b.k===7)emit(2,'paper',s.x,s.y-14,6,150,o);if(b.k===13)emit(12,'nut',s.x,s.y,5,200,o);if(b.k===14){pillar(13,s.x,s.y,14,70,.5,o);emit(13,'dust',s.x,s.y-14,10,120,o)}}
function tick(dt,auto){hand(dt);T+=dt;last=dt;if(mode==='auto'&&auto!==undefined){slow=slow*.97+(auto>1/34?1:0)*.03;if(q>.7&&slow>.55)q=.5}
 const now=new Set;for(const b of S.ents){const id=b.id;if(id===undefined)continue;now.add(id);let s=seen.get(id);if(!s){s={b,h:b.by&&b.by.h!==undefined?b.by.h:0,p:[],x:b.x,y:b.y};seen.set(id,s);born(b,s)}s.b=b;s.miss=0;if(b.k<15||b.k>17)live(b,s,dt)}
 for(const[id,s]of seen)if(!now.has(id)){s.miss=(s.miss||0)+dt;if(s.miss>.06||!S.remote){gone(s);seen.delete(id)}}
 for(const f of S.F){const c=cast.get(f)||{};const A=f.at;if(A&&A.m>2&&A.m<9){if(c.m!==A.m||A.t<(c.t||0)-.05){c.m=A.m;c.go=0;charge(f)}if(!c.go&&A.t>=.62*.4){c.go=1;release(f,A.m-3)}c.t=A.t}else c.m=c.t=0
  const D=!!(f.fo&&f.fo.dd||f.dd);if(D&&!c.d){emit(f.h,'dust',f.x,f.y-4,own(f)?9:4,170,{ang:f.f>0?PI:0,arc:.5});emit(f.h,'smoke',f.x,f.y-4,own(f)?3:1,60,{c:'#d8cfe8',s:.6});fxa({k:'wind',x:f.x,y:f.y-32,f:f.f,r:80,l:.28,c:TH[f.h][1],dim:own(f)?0:.4})}c.d=D
  const Z=f.fz>0;if(c.z&&!Z&&!f.dead){emit(16,'shard',f.x,f.y-30,10,260);shock(16,f.x,f.y-30,40,.25)}if(Z&&!c.z){spikes(16,f.x,f.y+1,34,1);emit(16,'flake',f.x,f.y-30,6,90)}c.z=Z
  if(!f.dead&&q>.4){if(f.buff>0&&Math.random()<9*dt)emit(11,'dust',f.x+vr(-16,16),f.y-6,1/q,70,{ang:-PI/2,arc:.3});if(f.hst>0&&Math.random()<9*dt){const y=f.y-vr(8,58),d=pick([-1,1]);gust(f.x-d*34,y+6,f.x+d*34,y-6,.26,.5)};if(f.th>0&&Math.random()<8*dt)emit(6,'dust',f.x,f.y-30,1/q,60,{rad:30});if(f.sw>0&&Math.random()<40*dt)emit(9,pick(['wing','dust','bubble']),f.x,f.y-30,1/q,70,{rad:24});const d=f.dots[0];if(d&&Math.random()<9*dt){const p=d.p||d.c==='#acff50';emit(p?9:10,p?'bubble':'ember',f.x+vr(-14,14),f.y-vr(4,40),1/q,40,{s:.6,ang:-PI/2,arc:.4})}if(f.hide>0&&own(f)&&Math.random()<10*dt)emit(pick([8,15]),'ribbon',f.x,f.y-30,1/q,40,{rad:20,s:.7})}
  cast.set(f,c)}
 for(const p of P){p.t+=dt;const k=Math.max(0,1-p.dr*dt);p.vx*=k;p.vy=p.vy*k+p.g*dt;p.x+=p.vx*dt+(p.sway?Math.sin(T*5+p.r)*24*dt:0);p.y+=p.vy*dt;p.r+=p.w*dt}P=P.filter(p=>p.t<p.l);for(const x of X){if(x.dl>0){x.dl-=dt;continue}x.t+=dt;if(x.fo&&!x.fo.dead){x.x=x.fo.x}}X=X.filter(x=>x.t<x.l);if(flash){flash.t+=dt;if(flash.t>.22)flash=null}zoom=Math.max(0,zoom-dt*.28)}
let hfT=0;const HFS=[[10,2,0],[9,2,1],[0,2,2],[14,0,3],[8,2,4]];function hand(dt){HandFX.tick(dt);if((hfT-=dt)>0)return;hfT=.5;const w=new Set;for(const f of S.F)if(f.mob==null)for(let i=0;i<3;i++){const s=Game.SKo(f,i);for(const[h,j,t]of HFS)if(SKILL[h][j]===s)w.add(t)}HandFX.need(w)}
function reset(){hfT=0;HandFX.reset();P=[];X=[];seen.clear();cast.clear();flash=null;zoom=0}

// ---- วาด ----
const ADD={glare:1,light:1}
const ease=t=>1-(1-t)**3
function zig(g,x,y,x2,y2,s,amp){const n=Math.max(3,Math.hypot(x2-x,y2-y)/18|0),nx=-(y2-y),ny=x2-x,L=Math.hypot(nx,ny)||1;g.beginPath();g.moveTo(x,y);for(let i=1;i<n;i++){const t=i/n,j=(Math.sin(i*12.9+s)*43758.5453%1)*amp;g.lineTo(x+(x2-x)*t+nx/L*j,y+(y2-y)*t+ny/L*j)}g.lineTo(x2,y2)}
function eff(g,e){const t=e.t/e.l,A=1-(e.dim||0);if(e.dl>0)return
 if(e.k==='shade'){g.globalAlpha=A*.62*Math.min(1,(1-t)*1.8);g.drawImage(soft('#1b1436'),e.x-e.r,e.y-e.r,e.r*2,e.r*2)}
 else if(e.k==='ring'){const r=e.r*ease(t)*1.08;g.globalAlpha=A*(1-t)**1.3;g.drawImage(ringT(e.c),e.x-r,e.y-r*(e.fl||1),r*2,r*2*(e.fl||1))}
 else if(e.k==='glare'){const r=e.r*(.5+.5*ease(Math.min(1,t*2)));g.globalAlpha=A*(1-t)**.8*.85;g.save();g.translate(e.x,e.y);g.rotate(e.rot*.4);g.drawImage(glare(e.c),-r,-r,r*2,r*2);g.restore()}
 else if(e.k==='light'){g.globalAlpha=A*(1-t)*.5;g.drawImage(glow(e.c),e.x-e.r,e.y-e.r,e.r*2,e.r*2)}
 else if(e.k==='pillar'){const w=e.r*(1-t*.6),H=e.H*ease(Math.min(1,t*3)),G=g.createLinearGradient(0,e.y-H,0,e.y);G.addColorStop(0,e.c+'00');G.addColorStop(.4,e.c+'77');G.addColorStop(1,e.c);g.globalAlpha=A*(1-t)*.8;g.fillStyle=G;g.fillRect(e.x-w,e.y-H,w*2,H);const K=g.createLinearGradient(0,e.y-H,0,e.y);K.addColorStop(0,e.c2+'00');K.addColorStop(.5,e.c2+'cc');K.addColorStop(1,'#ffffff');g.fillStyle=K;g.fillRect(e.x-w*.34,e.y-H,w*.68,H)}
 else if(e.k==='bolt'){const s=e.sd+Math.floor(e.t/.045)*7;g.lineCap='round';g.lineJoin='round';g.globalAlpha=A*(1-t);for(const[w,c]of[[10,'#1b1436aa'],[6.5,e.c],[2.4,'#ffffff']]){g.strokeStyle=c;g.lineWidth=w*e.w;zig(g,e.x,e.y,e.x2,e.y2,s,20*e.w);g.stroke()}if(e.w>1){const m=.35+(e.sd%1)*.4,bx=e.x+(e.x2-e.x)*m,by=e.y+(e.y2-e.y)*m;g.lineWidth=2;g.strokeStyle='#eaffa0';zig(g,bx,by,bx+Math.sin(s)*50,by+30+Math.cos(s)*30,s+3,12);g.stroke()}}
 else if(e.k==='gust'){const u=ease(Math.min(1,t*1.5)),u0=Math.max(0,(t-.35)/.65),X=e.x2-e.x,Y=e.y2-e.y,L=Math.hypot(X,Y)||1,nx=-Y/L,ny=X/L;g.lineCap='round';g.lineJoin='round';for(let k=0;k<4;k++){const am=(k-1.5)*13*e.w;g.beginPath();for(let i=0;i<=12;i++){const v=u0+(u-u0)*i/12,s=am*Math.sin(v*PI*1.15+.35)+Math.sin(v*7+k*2)*4*e.w;g.lineTo(e.x+X*v+nx*s,e.y+Y*v+ny*s)}for(const[w,c,a]of[[8,'#12403f',.35],[5,e.c,.9],[1.8,'#ffffff',1]]){g.globalAlpha=A*(1-t)*a;g.strokeStyle=c;g.lineWidth=w*e.w*(k%2?.7:1);g.stroke()}}}
 else if(e.k==='wheel'){const u=Math.min(1,t*1.15);g.save();g.globalAlpha=A;g.translate(e.x+(e.x2-e.x)*u,e.y+(e.y2-e.y)*u-Math.sin(u*PI)*18);g.rotate(e.t*34);g.imageSmoothingEnabled=true;const im=tex.bigWheel??=mk(96,96,q=>{q.scale(3,3);q.strokeStyle=INK;q.lineWidth=2;q.lineJoin='round';SH.wheel(q)});g.drawImage(im,-27,-27,54,54);g.restore()}
 else if(e.k==='twist'){const u=ease(Math.min(1,t*3)),f=Math.min(1,(1-t)*2.2);g.lineCap='round';for(let i=0;i<9;i++){const v=i/8,y=e.y-4-v*e.H*u,w=e.r*(.28+v*.75)*u,x=e.x+Math.sin(e.t*8+i*.8)*e.r*.12,s=e.t*13+i*.9;for(const[lw,c,a]of[[7,e.c,.75],[2.4,'#ffffff',.9]]){g.globalAlpha=A*f*a*(1-v*.35);g.strokeStyle=c;g.lineWidth=lw;g.beginPath();g.ellipse(x,y,w,w*.24+2,0,s,s+3.9);g.stroke()}}}
 else if(e.k==='web'){const u=ease(Math.min(1,t*4)),r=e.r*u,n=e.sd.length;g.save();g.translate(e.x,e.y);g.globalAlpha=A*(1-t)*.4;g.fillStyle='#d9c2ff';g.beginPath();e.sd.forEach((s,i)=>{const a=e.j[i];g.lineTo(Math.cos(a)*r*s,Math.sin(a)*r*s)});g.fill();for(const[w,c]of[[5,'#5a2a9a88'],[2,'#ffffff']]){g.globalAlpha=A*(1-t);g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';e.sd.forEach((s,i)=>{const a=e.j[i],b=e.j[(i+1)%n],z=e.sd[(i+1)%n],k=.3+(s*7%1)*.5,m=.25+(z*9%1)*.5,v=i%2?.16:-.16;if(i%3){g.beginPath();g.moveTo(Math.cos(a)*r*s*k,Math.sin(a)*r*s*k);g.lineTo(Math.cos(b)*r*z*m,Math.sin(b)*r*z*m);g.stroke()}g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a+v)*r*s*.5,Math.sin(a+v)*r*s*.5);g.lineTo(Math.cos(a)*r*s,Math.sin(a)*r*s);g.stroke()});}g.restore()}
 else if(e.k==='band'){const u=ease(Math.min(1,t*1.5)),u0=ease(Math.max(0,(t-.4)/.6));g.save();g.translate(e.x,e.y);g.scale(e.f,1);g.rotate(e.a0);g.lineCap='round';g.lineJoin='round';const N=22,pt=v=>{const a=-2.2+v*5,r=e.r*(.45+.55*v)+Math.sin(v*15+e.t*10)*e.r*.09;return[Math.cos(a)*r,Math.sin(a)*r*.62]};for(const[w,c]of[[.2,INK],[.145,e.c],[.04,e.c2]]){g.globalAlpha=A*Math.min(1,(1-t)*2.2);g.strokeStyle=c;for(let i=1;i<=N;i++){const a=u0+(u-u0)*(i-1)/N,b=u0+(u-u0)*i/N;g.lineWidth=e.r*w*(.35+.65*Math.sin(PI*Math.min(1,i/N*.9+.1)))+(w>.18?2:.5);g.beginPath();g.moveTo(...pt(a));g.lineTo(...pt(b));g.stroke()}}g.restore()}
 else if(e.k==='beam'){g.lineCap='round';g.globalAlpha=A*(1-t);for(const[w,c]of[[13,'#1b143688'],[8,e.c],[2.8,'#ffffff']]){g.strokeStyle=c;g.lineWidth=w*e.w*(1-t*.6);g.beginPath();g.moveTo(e.x,e.y);g.lineTo(e.x2,e.y2);g.stroke()}}
 else if(e.k==='slash'){const a=e.a0,u=ease(t),R=e.r;g.save();g.translate(e.x,e.y);g.scale(e.f,1);g.rotate(a);g.globalAlpha=A*(1-t);const s0=-1.5+u*1.1,s1=-1.5+Math.min(1,u*1.6)*2.9;for(const[k,c]of[[1.18,'#1b1436'],[1,e.c],[.62,e.c2],[.3,'#ffffff']]){g.fillStyle=c;g.beginPath();g.arc(0,0,R,s0,s1);g.arc(-R*.28*k,0,R*(1-.26*k),s1,s0,true);g.fill()}g.restore()}
 else if(e.k==='dial'){const r=e.r*(.55+.45*ease(Math.min(1,t*3)));g.save();g.translate(e.x,e.y);g.globalAlpha=A*Math.min(1,(1-t)*1.8)*.34;g.fillStyle='#1b1436';g.beginPath();g.arc(0,0,r,0,TAU);g.fill();g.globalAlpha=A*Math.min(1,(1-t)*1.8);g.strokeStyle='#ffc23d';g.lineWidth=3;g.beginPath();g.arc(0,0,r*.97,0,TAU);g.stroke();g.lineWidth=1.5;g.beginPath();g.arc(0,0,r*.78,0,TAU);g.stroke();for(let i=0;i<60;i+=e.big?1:5){const a=i*TAU/60+t*.5;g.lineWidth=i%5?1.2:3;g.beginPath();g.moveTo(Math.cos(a)*r*.82,Math.sin(a)*r*.82);g.lineTo(Math.cos(a)*r*(i%5?.88:.93),Math.sin(a)*r*(i%5?.88:.93));g.stroke()}g.strokeStyle='#fff6d0';g.lineCap='round';const st=e.big?Math.min(.35,t):t;for(const[l,w,v]of[[.68,4,9],[.42,5,2]]){g.lineWidth=w;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(st*v-1.57)*r*l,Math.sin(st*v-1.57)*r*l);g.stroke()}g.restore()}
 else if(e.k==='circle'){const r=e.r*(.5+.5*ease(Math.min(1,e.t*5))),al=A*Math.min(1,(e.l-e.t)*4);g.save();g.translate(e.x,e.y);g.scale(1,e.up?1:.22);g.rotate(e.t*(e.l>1?.7:2.4));g.globalAlpha=al*(e.l>1?.5:.85);g.strokeStyle=e.c;g.lineWidth=e.up?3:5;g.beginPath();g.arc(0,0,r,0,TAU);g.stroke();g.lineWidth=2.5;g.strokeStyle=e.c2;g.beginPath();g.arc(0,0,r*.8,0,TAU);g.stroke();const n=3+e.n%4;for(let k=0;k<2;k++){g.beginPath();for(let i=0;i<=n;i++){const a=i*TAU/n+k*PI/n;g.lineTo(Math.cos(a)*r*.8,Math.sin(a)*r*.8)}g.stroke()}for(let i=0;i<n*2;i++){const a=i*PI/n;g.fillStyle=e.c2;g.beginPath();g.arc(Math.cos(a)*r*.9,Math.sin(a)*r*.9,r*.045+1,0,TAU);g.fill()}g.restore()}
 else if(e.k==='bloom'){g.save();g.translate(e.x,e.y);g.rotate(t*.6);const r=e.r*ease(Math.min(1,t*1.8));g.globalAlpha=A*(1-t);for(const[n,k,c]of[[8,1,e.c],[6,.65,e.c2]])for(let i=0;i<n;i++){g.save();g.rotate(i*TAU/n+k);g.fillStyle=c;g.beginPath();g.ellipse(r*k*.6,0,r*k*.48,r*k*.2,0,0,TAU);g.fill();g.restore()}g.restore()}
 else if(e.k==='sonic'){const r=e.r*ease(t);g.globalAlpha=A*(1-t);g.lineCap='round';for(const s of[-1,1])for(const[w,c]of[[10,'#1b143699'],[6,e.c],[2,'#fff8e0']]){g.strokeStyle=c;g.lineWidth=w*(1-t*.6);g.beginPath();g.ellipse(e.x+s*r*.55,e.y,r*.45,r*.5+14,0,s>0?-1.1:PI-1.1,s>0?1.1:PI+1.1);g.stroke()}}
 else if(e.k==='wind'){g.globalAlpha=A*(1-t);g.lineCap='round';g.strokeStyle=e.c;for(let i=0;i<5;i++){const y=e.y-22+i*11,o=((i*37)%30);g.lineWidth=2+i%2;g.beginPath();g.moveTo(e.x-e.f*(10+o)+e.f*t*110,y);g.lineTo(e.x-e.f*(10+o+e.r*(1-t)*.7)+e.f*t*110,y);g.stroke()}}}
// ของทึบ วาดหลังตัวละคร
function solid(g,e){if(e.dl>0)return;const t=e.t/e.l,A=1-(e.dim||0)
 if(e.k==='crack'){g.globalAlpha=A*Math.min(1,(1-t)*2);for(const[w,c]of[[6,'#1b1436'],[2.5,e.c]]){g.strokeStyle=c;g.lineWidth=w*(1-t*.5);g.lineJoin='round';e.sd.forEach((s,i)=>{const d=i%2?1:-1,L=e.r*s*ease(Math.min(1,t*6)),y=e.y+2+i*1.6;g.beginPath();g.moveTo(e.x,e.y+2);g.lineTo(e.x+d*L*.35,y+4);g.lineTo(e.x+d*L*.6,y);g.lineTo(e.x+d*L,y+6);g.stroke()})}}
 else{const u=t<.2?ease(t*5):t>.7?1-(t-.7)/.3:1;g.globalAlpha=A*Math.min(1,(1-t)*3);e.sd.forEach((s,i)=>{const k=(i-4)/4,x=e.x+k*e.r*.8,H=e.r*.85*s*(1-Math.abs(k)*.45)*u,w=e.r*.085+3,l=k*H*.5;g.fillStyle='#1b1436';g.beginPath();g.moveTo(x-w-2,e.y+2);g.lineTo(x+l,e.y-H-4);g.lineTo(x+w+2,e.y+2);g.fill();g.fillStyle=e.c;g.beginPath();g.moveTo(x-w,e.y+1);g.lineTo(x+l,e.y-H);g.lineTo(x+w,e.y+1);g.fill();g.fillStyle=e.c2;g.beginPath();g.moveTo(x-w,e.y+1);g.lineTo(x+l,e.y-H);g.lineTo(x-w*.1,e.y+1);g.fill()})}}
const SOLID={spikes:1,crack:1}
function ribbons(g){g.lineCap='round';g.lineJoin='round';for(const s of seen.values()){const t=TRAIL[s.b.k];if(!t||s.p.length<2||s.b.k===18&&HandFX.has(4))continue;const A=own(s.b.by)?1:.65,n=s.p.length,C=s.b.k===18&&s.b.id%2?TH[15]:[t[1],t[2]];for(const[k,c]of[[1.8,C[0]+'55'],[1,C[0]],[.4,C[1]]]){g.strokeStyle=c;for(let i=1;i<n;i++){g.globalAlpha=A*(i/n)*.85;g.lineWidth=t[3]*k*(i/n)+.5;g.beginPath();g.moveTo(...s.p[i-1]);g.lineTo(...s.p[i]);g.stroke()}}}}
function back(g){for(const e of X)if(SOLID[e.k])solid(g,e);for(const e of X)if(e.k==='shade')eff(g,e);for(const e of X)if(e.k==='circle'&&!e.up||e.k==='pillar')eff(g,e);g.globalAlpha=1}
function front(g){for(const add of[0,1]){if(add){ribbons(g);for(const e of X)if(!SOLID[e.k]&&!ADD[e.k]&&!(e.k==='circle'&&!e.up)&&e.k!=='pillar'&&e.k!=='shade')eff(g,e);g.globalCompositeOperation='lighter';for(const e of X)if(ADD[e.k])eff(g,e);g.globalCompositeOperation='source-over'}
  for(const p of P){if(!!p.add!==!!add)continue;const t=p.t/p.l,s=p.s*(p.gr?1+(p.gr-1)*t:p.add?1-t*.6:t>.75?(1-t)*4:1);g.globalAlpha=(1-(p.dim||0))*(p.gr?(1-t)*.7:Math.min(1,(1-t)*2.2));if(p.st){const v=Math.hypot(p.vx,p.vy),L=Math.min(26,v*.06);if(L>5){g.strokeStyle='#fff6d8';g.lineWidth=s*.16;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx/v*L,p.y-p.vy/v*L);g.stroke()}}if(p.add||p.gr)g.drawImage(p.im,p.x-s/2,p.y-s/2,s,s);else{g.save();g.translate(p.x,p.y);g.rotate(p.r);g.drawImage(p.im,-s/2,-s/2,s,s);g.restore()}}}
 g.globalCompositeOperation='source-over';g.globalAlpha=1;HandFX.draw(g)}
function overlay(g,w,h){if(flash){g.globalAlpha=flash.a*(1-flash.t/.22);g.fillStyle=flash.c;g.fillRect(0,0,w,h);g.globalAlpha=1}}
S.hook.hit=hit;S.hook.die=die
return{tick,reset,back,front,overlay,ent:b=>b.k===17||b.k===16,get zoom(){return zoom},get q(){return q},get n(){return P.length+X.length},set(m,c){mode=m;calm=!!c;slow=0;q=m==='low'?.4:c&&m==='auto'?.5:1}}
})()

// เล่นกับเพื่อน: เครื่องของเจ้าของห้องคำนวณศึก คนอื่นส่งปุ่มที่กดและรับสถานะมาวาด
// ใช้ช่อง presence อย่างเดียว (ค่าล่าสุดชนะ) ทุกอย่างที่รับมาถือว่าเชื่อไม่ได้ จึงตรวจค่าก่อนใช้เสมอ
const Net=(()=>{
const{S}=Game,A=()=>window.PVP,now=()=>performance.now(),num=(v,a,b)=>{v=+v;return v>=a&&v<=b?v:v>b?b:a},int=(v,a,b)=>Math.round(num(v,a,b))
const N={state:'wait',role:'',host:null,room:null,nick:'',slot:-1,on:false,ping:0}
const CL=(()=>{try{if(parent!==window&&parent.openGarden&&parent.claude?.use)return parent.claude}catch(e){}return window.claude?.use?window.claude:window.HFRoom})();let off_=[],R=null,U=null,names={},my=null,seen={},want=null,wq=0,inp=[0,0,0,0,0,0,0,0,0,0,0],lastI='',sendT=0,evs=[],evN=0,done={},gone=0,joinT=0
const peers=()=>R?R.peers():[],peer=p=>peers().find(x=>x.peer===p),pr=p=>p&&p.presence&&typeof p.presence==='object'?p.presence:{}
const clean=s=>typeof s==='string'?[...s].filter(c=>{const k=c.codePointAt(0);return k>31&&!(k>126&&k<160)&&!(k>0x200a&&k<0x2010)&&!(k>0x2027&&k<0x202f)&&!(k>0x205f&&k<0x2070)&&k!==0xfeff}).join('').trim().slice(0,24):''
const nameOf=p=>{const q=typeof p==='string'?peer(p):p;if(!q)return'ผู้เล่น';return I18N.keep(clean(pr(q).n))||clean((names[q.by]||'').split(' ')[0])||'ผู้เล่น'}
const put=o=>R&&R.presence(o).catch(()=>{})

async function init(){if(!CL?.use){N.state='off';draw();return}
 try{const[r,u]=await Promise.all([CL.use('room','coop'),CL.use('user').catch(()=>null)]);if(shut)return;if(!r){N.state='off';draw();return}R=r;U=u
  const bad=()=>{if(N.state==='off')return;N.state='off';if(N.role)leave('การเชื่อมต่อห้องหลุด');draw()}
  off_=[R.onPeers(change,bad),R.onConnection(c=>{N.state=c?'ok':N.state==='wait'?'wait':'lost';if(c){put({n:N.nick||null,y:WG.code()});again()}draw()},bad)]
 }catch(e){N.state='off';draw()}}
// ปิดหน้า PvP ที่ฝังในเกมหลัก: ช่องห้องเป็นของหน้าหลัก จึงต้องเลิกฟังและลบสถานะเอง
let shut=false;function close(){if(shut)return;shut=true;for(const f of off_)try{f()}catch(e){}put({n:null,y:null,r:null,g:null,to:null,w:null,i:null});R=null}
addEventListener('pagehide',close);window.gdClose=close
const draw=()=>A()?.drawRoom?.()

// ---- ห้อง ----
const skOk=k=>Array.isArray(k)&&k.length===3&&k.every(x=>Array.isArray(x)&&Number.isInteger(x[0])&&SKILL[x[0]]&&[0,1,2].includes(x[1]))&&new Set(k.map(x=>x[0]*3+x[1])).size===3?k.map(x=>[x[0],x[1]]):null
N.sk=null
const readRoom=p=>{const r=pr(p).r;if(!r||r.v!==1||!Array.isArray(r.sl)||r.sl.length!==5)return null;const u=new Set,sl=[];for(const x of r.sl){const h=Array.isArray(x)?x[0]:-1;if(!Number.isInteger(h)||!HERO[h]||u.has(h))return null;u.add(h);sl.push({h,p:typeof x[1]==='string'?x[1].slice(0,40):null,sk:skOk(x[2]),e:GG.read(x[3])?x[3]:null})}return{st:['lobby','play','end'].includes(r.st)?r.st:'lobby',n:int(r.n,3,5)||3,k:int(r.k,0,1e9)||0,c:typeof r.c==='string'&&/^[a-z0-9]{4,12}$/.test(r.c)?r.c:'',e:int(r.e,0,1e15)||0,sl}}
const rooms=()=>peers().filter(p=>!p.sameTab&&p.kind==='viewer').map(p=>({p:p.peer,name:nameOf(p),r:readRoom(p)})).filter(x=>x.r).slice(0,4)
const pub=()=>{const r=N.room;put({r:{v:1,c:N.code,e:N.ep,st:r.st,k:r.k,n:r.n,sl:r.sl.map(s=>[s.h,s.p||0,s.sk||0,s.e||0])}});draw()}
const mine=()=>peers().find(p=>p.sameTab)?.peer||null
const JC=(()=>{try{const c=new URLSearchParams(location.search).get('room')||'';return/^[a-z0-9]{4,12}$/.test(c)?c:''}catch(e){return''}})()
N.jc=JC;N.code=(()=>{let c='';try{c=sessionStorage.getItem('hf-room')||''}catch(e){}if(!/^[a-z0-9]{6}$/.test(c)){c=Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>'abcdefghjkmnpqrstuvwxyz23456789'[x%31]).join('');try{sessionStorage.setItem('hf-room',c)}catch(e){}}return c})()
N.link=()=>location.origin+location.pathname+'?room='+N.code
const byCode=c=>{let b=null,m=-1;for(const p of peers()){if(p.sameTab||p.kind!=='viewer')continue;const r=readRoom(p);if(r&&r.c===c&&r.e>m){m=r.e;b=p.peer}}return b}
function auto(){if(!N.jc||N.role||N.state!=='ok')return;const p=byCode(N.jc);if(p){N.jc='';join(p)}}
// ต่อใหม่ได้หมายเลขใหม่: เจ้าของห้องประกาศห้องเดิม เพื่อนขอช่องเดิมคืน
function again(){const id=mine();if(!id||id===my||!N.role)return;const old=my;my=id;if(N.role==='host'){N.host=id;N.ep=Date.now();for(const x of N.room.sl)if(x.p===old)x.p=id;for(const x of N.room.sl)if(x.p&&x.p!==id&&seen[x.p])seen[x.p].t=now();pub()}else reask(old)}
function reask(old){const h=N.room.sl[N.slot]?.h??A().me(),s=N.slot;if(N.on){N.on=false;S.remote=false;S.phase='idle'}done.play=0;N.slot=-1;joinT=now();gone=0;put({r:null,g:null,to:N.host,w:{q:++wq,s,h,o:old||0,k:N.sk||0,e:GG.pack(h)},i:inp})}
function open(){my=mine();if(!my)return;N.jc='';N.ep=Date.now();N.role='host';N.host=my;N.slot=0;seen={};const me=A().me(),o=HERO.map((_,h)=>h).filter(h=>h!==me).sort(()=>Math.random()-.5);N.room={st:'lobby',k:0,n:A().size(),sl:[me,...o.slice(0,4)].map(h=>({h,p:null,sk:null}))};N.room.sl[N.slot].p=my;put({to:null,w:null,i:null});pub()}
function join(p){my=mine();const q=peer(p),r=q&&readRoom(q);if(!my||!r)return;N.role='guest';N.host=p;N.room=r;N.slot=-1;inp=[0,0,0,0,0,0,0,0,0,0,0];lastI='';gone=0;joinT=now();put({r:null,g:null,to:p,w:{q:++wq,s:-1,h:A().me(),k:N.sk||0,e:GG.pack(A().me())},i:inp});draw()}
function leave(msg){const was=N.role,fight=N.on;N.role='';N.on=false;N.room=null;N.host=null;N.slot=-1;S.remote=false;put({r:null,g:null,to:null,w:null,i:null});if(was)A().netLeft(fight,msg)}
// เลือกช่องหรือฮีโร่ (s=-1 คือไม่เปลี่ยนช่อง)
function ask(h){if(N.role==='host'){apply(my,-1,h,N.sk,GG.pack(h));pub()}else if(N.role==='guest')put({w:{q:++wq,s:-1,h,k:N.sk||0,e:GG.pack(h)}})}
function setSize(n){if(N.role!=='host'||N.room.st!=='lobby')return;N.room.n=Math.max(n,N.room.sl.filter(x=>x.p).length);pub()}
function apply(p,s,h,k,e){const L=N.room.sl;let c=L.findIndex(x=>x.p===p);if(c<0){c=L.findIndex((x,i)=>!x.p&&(!N.on||i<N.room.n));if(c<0)return;L[c].p=p;if(N.on)hook(S.F[c],p);else L[c].sk=null}
 if(N.room.st!=='lobby')return;L[c].sk=skOk(k);L[c].e=GG.read(e)?e.map(Number):null;N.room.n=Math.max(N.room.n,L.filter(x=>x.p).length);if(p===my)N.slot=c
 if(Number.isInteger(h)&&HERO[h]&&L[c].h!==h){const j=L.findIndex(x=>x.h===h);if(j>=0){if(L[j].p)return;L[j].h=L[c].h}L[c].h=h}
}
function free(i){const L=N.room.sl;L[i].p=null;if(N.room.st==='lobby')L[i].sk=null;if(N.on){const f=S.F[i];f.ctl=null;f.net=null;f.nick=''}}

function change(c){if(U){const ids=c.peers.map(p=>p.by).filter(b=>b&&!(b in names));if(ids.length){ids.forEach(i=>names[i]='');U.profiles(ids).then(q=>{for(const i of ids)names[i]=q[i]?.name||'';relabel();draw()}).catch(()=>{})}}
 auto();if(N.role==='host')hostPeers();else if(N.role==='guest')guestPeers();if(c.joined.length||c.left.length||!N.on)draw()}
function hostPeers(){const L=N.room.sl,P=peers(),t=now();let d=false
 for(const p of P){const q=pr(p);if(p.sameTab||p.kind!=='viewer'||q.to!==my)continue;const s=seen[p.peer]||(seen[p.peer]={q:-1});s.t=t
  if(q.w&&Number.isInteger(q.w.q)&&q.w.q!==s.q){s.q=q.w.q;{const o=q.w.o,z=typeof o==='string'&&o!==my?L.findIndex(x=>x.p===o):-1;if(z>=0){const c=L.findIndex(x=>x.p===p.peer);if(c>=0&&c!==z)free(c);L[z].p=p.peer;if(N.on)hook(S.F[z],p.peer)}}apply(p.peer,q.w.s,q.w.h,q.w.k,q.w.e);d=true}const i=L.findIndex(x=>x.p===p.peer);if(N.on&&i>=0)feed(S.F[i],q.i)}
 for(let i=0;i<5;i++){const p=L[i].p;if(!p||p===my)continue;const q=peer(p);if(q&&pr(q).to===my)continue;if(q&&t-(seen[p]?.t||0)>3000||t-(seen[p]?.t||0)>8000){free(i);delete seen[p];d=true}}
 if(d)pub()}
function guestPeers(){const nh=N.room?.c&&byCode(N.room.c);if(nh&&nh!==N.host){N.host=nh;reask();return}const q=peer(N.host),r=q&&readRoom(q);if(!r){if(!gone)gone=now();return}gone=0;const o=N.room;N.room=r;const s=r.sl.findIndex(x=>x.p===my);if(s>=0){if(N.on&&s!==N.slot)done.play=0;N.slot=s}
 if(s<0&&N.slot>=0&&now()-joinT>6000){leave('ช่องของคุณถูกปิดแล้ว');return}
 if(r.st==='vs'&&r.k!==done.vs){done.vs=r.k;A().netVs(r.sl,N.slot)}
 if((r.st==='play'||r.st==='end')&&r.k!==done.play&&N.slot>=0&&r.st==='play'){done.play=r.k;startRemote()}
 if(r.st==='lobby'&&o.st!=='lobby')A().netLobby();const g=pr(q).g;if(N.on)relabel();if(N.on&&g)recv(g)}

// ---- เจ้าของห้อง ----
function balance(){if(N.role!=='host'||N.room.st!=='lobby')return;const L=N.room.sl,q=L.map(x=>x.p?x.h:null),[a,b]=Game.even(q.slice(0,5),q.slice(5));[...a,...b].forEach((h,i)=>L[i].h=h);pub()}
function start(){const r=N.room;if(N.role!=='host'||r.st!=='lobby')return;r.sl=[...r.sl.filter(x=>x.p),...r.sl.filter(x=>!x.p)];N.slot=r.sl.findIndex(x=>x.p===my);r.k++;begin();A().netFight()}
function hook(f,p){f.ctl={dir:0,down:false,atk:false};f.net={p,c:null,ack:0,q:[]};f.nick=nameOf(p)}
function begin(){const r=N.room;r.st='play';N.on=true;evs=[];evN=0;r.sl.forEach(x=>{if(!x.p||x.p===my)x.e=GG.pack(x.h)});Game.coNet(r.sl,r.n);r.sl.forEach((x,i)=>{const f=S.F[i];if(x.p===my){S.me=f;f.ctl=S.input;f.cd=[.5,1,1.5];f.nick=nameOf(my)}else if(x.p)hook(f,x.p)});S.phase='count';pub();hostPeers()}
// ปุ่มของเพื่อน: [ลำดับ, ทิศ, ลง, ตี, นับกระโดด, นับลงแท่น, นับสกิล1, นับสกิล2, ให้ AI เล่น]
function feed(f,i){const n=f.net;if(!n||!Array.isArray(i)||i.length<11)return;i=i.slice(0,11).map(v=>Number.isFinite(v)?v|0:0);if(i[8]){f.ctl=null}else if(!f.ctl)f.ctl={dir:0,down:false,atk:false};if(f.ctl){f.ctl.dir=Math.sign(i[1]);f.ctl.down=!!i[2];f.ctl.atk=!!i[3]}
 if(n.c&&f.ctl){const d=k=>Math.min(2,Math.max(0,i[k]-n.c[k]));for(let k=d(5);k>0;k=0)Game.jumpMe(f,true);for(let k=d(4);k>0;k--)Game.jumpMe(f,false);[6,7,9,10].forEach((x,k)=>{if(d(x))n.q.push([k,now()+350])})}n.c=i;n.ack=i[0]}
const B=f=>(f.fz>0?1:0)|(f.st>0?2:0)|(f.br>0?4:0)|(f.inv>0?8:0)|(f.buff>0?16:0)|(f.dots.length?f.dots[0].p?64:32:0)|(f.hide>0?128:0)|(f.slow>0?256:0)|(f.bell?512:0)|(f.cn>0?1024:0)|(f.fo&&!f.fo.dd||f.fe>0||f.ss||f.sq?2048:0)|(f.sl?4096:0)|(f.wp?8192:0)|(f.dm?16384:0)|(f.rt>0?32768:0)|(f.fe>0?65536:0)|(f.hst>0?131072:0)|(f.th>0?262144:0)|(f.sw>0?524288:0)|(f.fo&&f.fo.dd?1048576:0)|(f.ar>0?2097152:0)
function pack(){const z=S.F.map(f=>{const a=f.at,o=a&&a.o;return[f.x|0,f.y|0,f.s,f.f>0?1:0,f.vx|0,f.vy|0,Math.ceil(f.hp),f.sh|0,a?a.m:0,a?Math.min(99,a.t/a.d*100|0):0,o&&o.i!==undefined?o.i:-1,Math.ceil(f.dead*10),B(f),Math.max(0,Math.ceil(f.cd[0]*10)),Math.max(0,Math.ceil(f.cd[1]*10)),Math.max(0,Math.ceil(f.cd[2]*10)),f.k,f.de,f.a,f.dmg|0,f.heal|0,f.net?f.net.ack:0,f.tp,f.lk?f.lk.o.i:-1,f.mg??9,Math.max(0,Math.ceil((f.rl||0)*20)),f.mob!=null?f.mob+1+(f.boss?100:0):0,f.full|0,f.lv||0,Math.round((f.rv||0)*10),f.down?1:0].join()}).join(';')
 const g={q:S.co?[S.co.st,S.co.kills,Math.max(0,Math.ceil(S.co.clr*10)),S.co.boss?S.co.boss.i:-1,S.co.won?1:0,S.co.lost?1:0].join():'',T:now()|0,k:N.room.k,ph:S.phase,t:S.time*100|0,c:Math.ceil(S.cnt*100),sc:S.score,f:z,o:S.orbs.map(b=>[b.s,b.x|0,b.k?1:0].join()).join(';'),n:evN,e:'',u:S.ents.slice(-34).map(b=>b.k>=40?[b.k,b.team,b.x|0,b.y|0,b.t*20|0,Math.ceil(b.l*20),(b.k===44?b.x2:b.k===40?b.vx:b.r)|0,(b.k===44?b.y2:b.f)|0,b.k===45?(b.last?256:0)+(b.p1??0)*16+(b.p2??3):b.c?1:0,b.by.i,b.id].join():[b.k,b.team,b.x|0,b.y|0,b.t*20|0,Math.ceil(b.l*20),Game.PR(b)?b.vx|0:b.k===16?b.x2|0:b.r|0,Game.PR(b)?b.vy|0:b.k===16?b.y2|0:0,b.k===16?b.r|0:0,b.by.i,b.id].join()).join(';'),h:[S.core.on?1:0,Math.round(S.core.t*10),Math.round(S.core.p*100),...S.core.n].join()};let e=evs.slice(-44).map(x=>x.join());while(e.length&&z.length+g.u.length+e.join(';').length>12000)e.shift();g.e=e.join(';');return g}
S.hook.ev=a=>{if(N.on&&N.role==='host'){evs.push(a);evN++;if(evs.length>60)evs.splice(0,20)}}
function hostTick(dt){const t=now();for(const f of S.F)if(f.net?.q.length){const[k,u]=f.net.q[0];if(t>u||(k===3?Game.dash(f):Game.skill(k,f)))f.net.q.shift()}sendT-=dt;if(sendT<=0){sendT=.066;N.last=pack();put({g:N.last})}}

// ---- เครื่องเพื่อน ----
let buf=[],off=0,lastE=0,hist=[],bad=0,lag=.2,acks=[],pk=-1,gap=66,lastR=0
function startRemote(){const r=N.room;N.on=true;Game.coNet(r.sl,r.n);S.remote=true;S.phase='count';S.me=S.F[N.slot];S.me.ctl=S.input;S.me.cd=[0,0,0];buf=[];off=0;lastE=-1;hist=[];acks=[];pk=r.k;inp[8]=0;lastR=now();relabel();A().netFight()}
function relabel(){if(N.on&&N.room)N.room.sl.forEach((x,i)=>{if(S.F[i]&&S.F[i].team===0)S.F[i].nick=x.p?nameOf(x.p):''})}
const KEY='x y s f vx vy hp sh am aq ao dead fl c0 c1 c2 k de a dmg heal ack tp lk mg rl mb fu lv rv dw'.split(' '),LIM={x:[0,World.W],y:[-2000,1200],s:[-1,World.surf.length-1],f:[0,1],vx:[-900,900],vy:[-900,900],mb:[0,200],fu:[1,9999999],lv:[0,3],rv:[0,30],dw:[0,1],hp:[0,9999999],sh:[0,99999],am:[0,5],aq:[0,99],ao:[-1,14],dead:[0,60],fl:[0,4194303],c0:[0,300],c1:[0,300],c2:[0,300],k:[0,999],de:[0,999],a:[0,999],dmg:[0,9999999],heal:[0,9999999],ack:[0,1e9],tp:[0,1e6],lk:[-1,14],mg:[0,9],rl:[0,60]}
function recv(g){if(typeof g!=='object'||g.k!==pk||typeof g.f!=='string'||!Number.isFinite(g.T)||buf.length&&g.T<=buf[buf.length-1].T)return
 const R_=g.f.split(';');if(R_.length!==S.F.length)return;const F=R_.map(r=>{const v=r.split(','),o={};KEY.forEach((k,i)=>o[k]=num(v[i],...LIM[k]));return o}),t=now();const d=t-g.T;if(!buf.length)off=d;else{off=d<off?d:off+(d-off)*.02;gap+=(Math.min(400,t-lastR)-gap)*.1}lastR=t
 buf.push({T:g.T,F});if(buf.length>24)buf.shift()
 S.phase=['count','fight','end'].includes(g.ph)?(S.phase==='end'?'end':g.ph):S.phase;S.time=num(g.t,0,S.len*100)/100;S.cnt=num(g.c,-100,400)/100;S.score=[int(g.sc?.[0],0,999),int(g.sc?.[1],0,999)]
 S.orbs=String(g.o||'').split(';').filter(Boolean).slice(0,3).map(q=>{const v=q.split(','),s=int(v[0],0,World.surf.length-1),x=num(v[1],0,World.W),old=S.orbs.find(b=>b.s===s&&b.x===x);return old||{s,x,y:World.surf[s].ground?700:World.surf[s].y,k:v[2]==='1',t:0}})
 F.forEach((q,i)=>{const f=S.F[i];if(f.team===1){const b=q.mb>100,m=(q.mb|0)-1-(b?100:0);if(q.mb>0&&m<(b?5:20)&&(f.mob!==m||f.boss!==b))Game.monShape(f,m,b,q.fu,1);f.full=q.fu}else{const d=f.down;f.lv=q.lv;f.rv=q.rv/10;f.down=q.dw;if(d&&!f.down)Game.revSay(f)}f.hp=q.hp;f.sh=q.sh;f.k=q.k;f.de=q.de;f.a=q.a;f.dmg=q.dmg;f.heal=q.heal})
 S.ents=String(g.u||'').split(';').filter(Boolean).slice(0,40).map(q=>{const v=q.split(',').map(x=>num(x,-3000,3000)),k=int(v[0],0,60),b={k,team:v[1]?1:0,x:v[2],y:v[3],t:v[4]/20,l:v[5]/20,r:v[6],id:v[10]|0,by:S.F[int(v[9],0,14)]||S.F[0]};if(k>=40){b.fx=1;b.f=v[7];if(k===44){b.x2=v[6];b.y2=v[7];b.c=v[8]}else if(k===40){b.vx=v[6];b.vy=0;b.r=0}else if(k===45){b.last=v[8]>>8&1;b.p1=v[8]>>4&15;b.p2=v[8]&15}}else if(Game.PR(b)){b.vx=v[6];b.vy=v[7]}if(k===16){b.x2=v[6];b.y2=v[7];b.r=v[8]}return b});{const v=String(g.h||'').split(',').map(x=>num(x,-1000,1000));S.core={on:v[0]?1:0,t:v[1]/10||0,p:v[2]/100||0,n:[v[3]|0,v[4]|0]}}
 // เหตุการณ์ใหม่: ตัวเลขดาเมจ สกิล การล้ม
 const E=String(g.e||'').split(';').filter(Boolean),n=int(g.n,0,1e9),first=n-E.length;if(lastE<0)lastE=Math.max(first,n-3);E.slice(0,60).forEach((x,i)=>{if(first+i<lastE)return;const v=x.split(',').map(Number);if(v[0]===4){if(v[1]>=0&&v[1]<3)Game.coreSay(v[1]|0,v[2]?1:0);return}const a=S.F[v[1]],b=S.F[v[v[0]===1?5:2]];if(!a)return;if(v[0]===1&&b&&[0,1,3,4,5].includes(v[3]))Game.num(a,num(v[2],0,99999),v[3],!!v[4],b);else if(v[0]===2&&v[2]>=0&&v[2]<6){if(!(a===S.me&&(v[2]<2||v[2]===5)&&S.me.ctl))Game.tell(a,v[2]|0)}else if(v[0]===3&&b&&b.team===1)Game.monDie(b);else if(v[0]===3&&b)Game.killed(b,a,!!v[3],int(v[4],0,99))});lastE=Math.max(lastE,n)
 {const v=String(g.q||'').split(',').map(Number);if(v.length===6&&v.every(Number.isInteger)&&v[0]>=0&&v[0]<10)Game.coRecv(v)}
 if(S.me)fix(F[N.slot],t);if(S.phase==='end'&&!N.fin){N.fin=true;S.hook.end()}if(S.phase!=='end')N.fin=false}
function fix(q,t){const m=S.me;for(const a of acks)if(!a.ok&&q.ack>=a.n){a.ok=1;lag+=(Math.min(.8,(t-a.t)/1000)-lag)*.25;N.ping=lag*1000|0}acks=acks.filter(a=>!a.ok&&t-a.t<3000)
 const cd=[q.c0/10,q.c1/10,q.c2/10];for(const i of[0,1,2])if(!(m.pred?.[i]>t))m.cd[i]=cd[i]
 const was=m.dead;m.dead=q.dead/10;const mv=!!(q.fl&2048),jmp=q.tp!==m.tp0||m.mv0&&!mv;m.tp0=q.tp;m.mv0=mv;m.wp=q.fl&8192?{t:3,e:{}}:null;if(was&&!m.dead||!was&&m.dead||jmp||!hist.length){m.x=q.x;m.y=q.y;m.s=m.ls=q.s;m.vx=m.vy=0;m.jumps=0;if(q.s<0)m.jumps=1;m.at=null;hist=[]}
 if(m.dead||!m.ctl||mv)return;const w=t-lag*1000;let h=hist[0];for(const x of hist)if(x.t<=w)h=x;if(!h)return;const ex=q.x-h.x,ey=q.y-h.y;if(Math.hypot(ex,ey)>80)bad++;else bad=0
 if(bad>5||Math.hypot(ex,ey)>320){m.x=q.x;m.y=q.y;m.s=q.s;if(q.s>=0){m.ls=q.s;m.jumps=0}m.vx=q.vx;m.vy=q.vy;hist=[];bad=0}else{const c=ex*.12;m.x=Math.max(16,Math.min(World.W-16,m.x+c));for(const x of hist)x.x+=c}}
function step(dt){const t=now(),rt=t-off-Math.max(90,gap*1.6);let a=null,b=null;for(const s of buf){if(s.T<=rt)a=s;else{b=s;break}}if(!a)a=b;if(!a)return;S.orbs.forEach(o=>o.t+=dt);for(const b of S.ents){b.t+=dt;if(b.vx!==undefined){b.x+=b.vx*dt;b.y+=b.vy*dt}}if(S.ents.some(b=>b.t>=b.l))S.ents=S.ents.filter(b=>b.t<b.l);S.core.t-=dt;if(S.phase==='count')S.cnt=Math.max(0,S.cnt-dt)
 const q=b&&b!==a?Math.min(1,(rt-a.T)/(b.T-a.T)):0,ex=b?0:Math.min(.12,(rt-a.T)/1000)
 S.F.forEach((f,i)=>{const p=a.F[i],n=b?b.F[i]:p;f.t+=dt;f.hit-=dt;const late=buf[buf.length-1].F[i],pred=f===S.me&&f.ctl&&!(late.fl&2048),fl=(pred?late:p).fl;f.hide=fl&128?.1:0;f.slow=fl&256?.1:0;f.bell=!!(fl&512);f.cn=fl&1024?.1:0;f.sl=fl&4096?1:0;f.rt=fl&32768?.1:0;f.fe=fl&65536?.1:0;f.hst=fl&131072?.1:0;f.th=fl&262144?.1:0;f.sw=fl&524288?.1:0;f.dd=!!(fl&1048576);f.ar=fl&2097152?.1:0;f.dm=fl&16384?{}:null;if(!pred||f.mi>.6){const w=pred?late:p,m=Game.MAG(f);f.mg=Math.min(m,w.mg);f.rl=w.rl/20;f.rm=Math.max(f.rl,f.rl>0?f.rm||0:0)}f.lk=p.lk>=0&&S.F[p.lk]?{o:S.F[p.lk]}:null;f.fz=fl&1?.1:0;f.st=fl&2?.1:0;f.br=fl&4?.1:0;f.inv=fl&8?.1:0;f.buff=fl&16?.1:0;f.dots=fl&96?[{c:fl&64?'#acff50':'#ff6438'}]:[]
  if(pred&&!f.dead){if(S.phase!=='fight')return;f.acd-=dt;Game.ammo(f,dt);f.dc-=dt;f.cd=f.cd.map(c=>c-dt);const cc=f.fz>0||f.st>0;f.dir=0;if(cc)f.at=null;else if(f.fo){f.fo.t-=dt;if(f.fo.t<=0){f.fo=null;f.vx*=.55}}else if(f.cn>0){}else Game.control(f);if(f.at){f.at.t+=dt;if(f.at.t>=f.at.d)f.at=null}Game.phys(f,dt,cc,true);hist.push({t,x:f.x,y:f.y});if(hist.length>90)hist.shift();return}
  if(!pred)f.dead=p.dead/10;if(f.dead){f.at=null;f.x=p.x;f.y=p.y;f.s=p.s;return}
  if(Math.hypot(n.x-p.x,n.y-p.y)>260){f.x=q<.5?p.x:n.x;f.y=q<.5?p.y:n.y}else{f.x=p.x+(n.x-p.x)*q+p.vx*ex;f.y=p.y+(n.y-p.y)*q+(p.s<0?p.vy*ex:0)}f.s=p.s;if(p.s>=0)f.ls=p.s;f.vx=p.vx;f.vy=p.vy;f.f=p.f?1:-1
  if(p.am>=2){const d=p.am===2?f.d.rg==='m'?.44:.56:.62,T=p.aq/100*d+(rt-a.T)/1000;if(!f.at||f.at.m!==p.am||T<f.at.t-.2){if(p.am===2)Game.snd(f.d.snd,.12);f.at={m:p.am,d,o:S.F[p.ao]||Game.ghost(f)}}f.at.t=Math.min(d,T)}else f.at=null})}
// ปุ่มของเรา → ส่งเมื่อเปลี่ยน
function act(k){if(N.role!=='guest'||!N.on)return;inp[{jump:4,drop:5,s0:6,s1:7,s2:9,dash:10}[k]]++;if(k[0]==='s'){S.me.pred=S.me.pred||[0,0,0];S.me.pred[+k[1]]=now()+700}}
function guestTick(){const I=S.input;inp[1]=I.dir;inp[2]=I.down?1:0;inp[3]=I.atk?1:0;const s=inp.slice(1).join();if(s!==lastI){lastI=s;inp[0]++;acks.push({n:inp[0],t:now()});put({i:inp.slice()})}}
function bot(v){if(N.role==='host')S.me.ctl=v?null:S.input;else{inp[8]=v?1:0;S.me.ctl=v?null:S.input;hist=[]}S.bot=v}
function tick(dt){if(N.role==='guest'){if(gone&&now()-gone>25000){leave('เจ้าของห้องออกไปแล้ว');return}N.stall=N.on&&S.phase!=='end'&&now()-lastR>2500;if(N.slot<0&&now()-joinT>8000){leave('เข้าห้องไม่สำเร็จ ห้องอาจเต็ม');return}if(N.on)guestTick()}else if(N.role==='host'){if((N.hp=(N.hp||0)+dt)>1){N.hp=0;hostPeers()}if(N.on)hostTick(dt)}}
function over(){if(N.role==='host'&&N.room.st==='play'){N.room.st='end';pub()}}
function lobby(){N.on=false;S.remote=false;N.sk=null;if(N.role==='host'){N.room.st='lobby';for(const x of N.room.sl)x.sk=null;put({g:null});pub()}else put({i:null})}
return Object.assign(N,{setSize,init,rooms,open,join,leave,ask,start,balance,begin,step,tick,act,bot,over,lobby,nameOf,setNick(v){N.nick=clean(v);put({n:N.nick||null});return N.nick},myId:()=>my||mine(),wear(){put({y:WG.code()})},wearOf:p=>pr(peer(p)).y,size(){return JSON.stringify(N.last||{}).length},peers})
})()

// หน้าจอ การควบคุม เสียง และการวาดภาพ
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],{S,TC,fmt}=Game,{surf,groundY,sy,inX}=World;let W=World.W;World.onW(w=>W=w)
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,vr=(a,b)=>a+Math.random()*(b-a),calm=matchMedia('(prefers-reduced-motion:reduce)').matches
const TN=['ทีมแดง','ทีมฟ้า'],RN=['แทงก์','โจมตี','จอมเวท','ฮีล','ซัพพอร์ต'],embed=(()=>{try{return parent!==window&&!!parent.openGarden}catch(e){return false}})()
const ic=(i,s)=>`<i class="ic" style="--i:${i}${s?`;--s:calc(${s}*var(--u))`:''}"></i>`,artUrl=h=>`../assets/heroes/art-${String(h+1).padStart(2,'0')}-${HERO[h].id}.webp`,fc=h=>`<i class="fc" style="--h:${h}"></i>`,tx=(e,v)=>{if(e.textContent!==v)e.textContent=v},mmss=t=>String(t/60|0).padStart(2,'0')+':'+String(t%60|0).padStart(2,'0')
const si=(h,i)=>`<i class="si" style="--k:${h*3+i}"></i>`

// ---- ข้อมูลที่จำไว้ในเครื่อง ----
const KEY='hourfall-pvp-v1';let sv={};try{sv=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
let team=Array.isArray(sv.team)&&sv.team.length===5&&new Set(sv.team).size===5&&sv.team.every(i=>HERO[i])?sv.team:[0,3,2,4,12],me=team.includes(sv.me)?sv.me:team[0],view=me,filt=-1,mute=!!sv.mute,vq=['auto','high','low'].includes(sv.vq)?sv.vq:'auto',foe=[]
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({team:team.length===5?team:sv.team,me,mute,vq,nick:Net.nick}))}catch(e){}}

// ---- เปลี่ยนหน้า ----
let scr='',left=30,wait=0,vsT=0,opn=-1
function show(n){scr=n;$('#hinf')?.remove();for(const i of['team','room','find','vs','hud','res','co'])$('#'+i).hidden=i!==n;if(MAPM)$('#wm').hidden=n!=='wm';if(n==='team'){left=30;grid()}drawRoom();if(n==='find'){wait=0;$('#fh').innerHTML=team.map(h=>`<div class="rd">${fc(h)}<i class="ok"></i></div>`).join('')}music()}

// ---- 01 จัดทีม ----
$('#tabs').innerHTML=['ทั้งหมด',...RN].map((t,i)=>`<button data-i="${i-1}" aria-pressed="false">${i?ic(i-1):''}${t}</button>`).join('')
const ORD=[0,1,2,3,10,5,6,4,8,13,12,7,9,11,14]
$('#grid').innerHTML=ORD.map(h=>`<button class="hc" data-h="${h}">${fc(h)}${ic(HERO[h].role)}<b class="n">${HERO[h].name}</b><i class="ok"></i></button>`).join('')
function grid(){for(const b of $$('#tabs button')){const on=+b.dataset.i===filt;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}
 for(const b of $$('.hc')){const h=+b.dataset.h,i=team.includes(h);b.classList.toggle('in',i);b.classList.toggle('v',h===view);b.classList.toggle('off',filt>=0&&HERO[h].role!==filt);b.setAttribute('aria-label',`${HERO[h].name} ${RN[HERO[h].role]}${i?' อยู่ในทีม':''}`)}
 const d=HERO[view],pa=$('#pa');tx($('#pn'),d.name);pa.className='b';pa.style.background=`url(${artUrl(view)}) center top/auto calc(475*var(--v)) no-repeat`
 $('#sks').innerHTML=[0,1,2,3].map(i=>{const p=i===3,k=SKILL[view][i],n=p?d.pas[0]:k.n;return`<button class="bx ${p?'p':''}" data-i="${i}" aria-label="ดูรายละเอียด ${n}">${p?ic(13):si(view,i)}<b>${n}</b>${p?'<em class="w">ติดตัว</em>':`<em>${'ASD'[i]}</em>`}</button>`}).join('')
 const D_=$('#sd');D_.hidden=opn<0;if(opn>=0){const p=opn===3,k=SKILL[view][opn];D_.innerHTML=`${p?ic(13):si(view,opn)}<div><b></b><small></small></div><p></p><em>แตะเพื่อปิด</em>`;D_.querySelector('b').textContent=p?d.pas[0]:k.n;D_.querySelector('small').textContent=p?'สกิลติดตัว ทำงานเอง':`ปุ่ม ${'ASD'[opn]} · ${k.t} · รอ ${k.cd} วิ`;D_.querySelector('p').textContent=p?d.pas[2]:k.d}
 $('#sl').innerHTML=[0,1,2,3,4].map(i=>i<team.length?`<button data-h="${team[i]}" class="${team[i]===me?'me':''}" aria-label="บังคับ ${HERO[team[i]].name}" aria-pressed="${team[i]===me}">${fc(team[i])}</button>`:`<button class="e" disabled aria-label="ช่องว่าง">+</button>`).join('');tx($('#tm>b'),team.length+' / 5')
 const R=team.map(h=>HERO[h].role),w=$('#wn'),[i,t]=team.length<5?[8,`เลือกอีก ${5-team.length} ตัว`]:!R.includes(0)?[0,'ทีมยังไม่มีแทงก์']:!R.includes(3)?[3,'ทีมยังไม่มีฮีล']:[4,'ทีมพร้อมลุย'];w.classList.toggle('g',i===4);const H=ic(i)+`<span>${t}</span>`;if(w.innerHTML!==H)w.innerHTML=H;$('#go').disabled=team.length<5}
$('#tabs').onclick=e=>{const b=e.target.closest('button');if(b){filt=+b.dataset.i;ui_()}}
const ui_=()=>{beep('tick',.4);grid()}
$('#grid').onclick=e=>{const b=e.target.closest('.hc');if(!b)return;const h=+b.dataset.h,i=team.indexOf(h);if(i<0){if(team.length<5){team.push(h);if(!team.includes(me))me=h}}else if(view===h){team.splice(i,1);if(me===h&&team.length)me=team[0]}if(view!==h)opn=-1;view=h;save();ui_()}
$('#sl').onclick=e=>{const b=e.target.closest('button[data-h]');if(b){me=view=+b.dataset.h;opn=-1;save();ui_()}}
$('#sks').onclick=e=>{const b=e.target.closest('button');if(b){opn=opn===+b.dataset.i?-1:+b.dataset.i;ui_()}}
$('#sd').onclick=()=>{opn=-1;ui_()}
$('#go').onclick=()=>{audio();save();beep('go',.5);show('find')};$('#cn').onclick=()=>{beep('tick',.5);show('team')}
const leave=()=>{$('#bgm').pause();if(embed)parent.postMessage('garden:exit',location.origin);else show('team')};for(const b of $$('.home'))b.onclick=leave

// ---- 02 ค้นหา ----
$('#dial').innerHTML=`<svg viewBox="0 0 620 620" aria-hidden="true"><circle cx="310" cy="310" r="300" fill="#1b1436e6" stroke="#ffcf5c" stroke-width="5"/><circle cx="310" cy="310" r="288" fill="none" stroke="#6a57a5" stroke-width="3"/><g class="tk">${[...Array(60)].map((_,i)=>`<path d="M310 ${i%5?38:34}v${i%5?14:38}" transform="rotate(${i*6} 310 310)" stroke="${i%5?'#6a57a5':'#ffcf5c'}" stroke-width="${i%5?4:8}" stroke-linecap="round"/>`).join('')}</g><circle id="arc" cx="310" cy="310" r="300" fill="none" stroke="#3ccfc0" stroke-width="13" stroke-linecap="round" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 310 310)"/><circle id="knob" cx="310" cy="10" r="11" fill="#fff" stroke="#3ccfc0" stroke-width="5"/></svg>`
const FIND=4
function finding(dt){wait+=dt;const q=Math.min(1,wait/FIND);$('#arc').setAttribute('stroke-dasharray',q*100+' 100');$('#knob').setAttribute('transform',`rotate(${q*360} 310 310)`);tx($('#ft b'),mmss(wait));$$('#ft>i:not(.ic)').forEach((e,i)=>e.classList.toggle('on',i<=(wait*2|0)%3));if(wait>=FIND)versus()}

// ---- 03 VS ----
function versus(){foe=Game.rival(team);vsShow(team,foe,team.indexOf(me))}
const pct=(A,B)=>{const p=Math.round(Game.odds(A,B)*100);return[p,100-p]}
function vsShow(A,B,slot,nk=[]){const col=(t,k)=>`<div class="vt" style="left:calc(${k?1600:354}*var(--u));${k?'border-color:var(--b)':''}">${TN[k]}</div><div>${t.map((h,i)=>`<div class="vc ${k*5+i===slot?'me':''}" style="position:absolute;left:calc(${(k?1211:91)+i*192}*var(--u))"><div>${fc(h)}<b class="n">${HERO[h].name}${nk[k*5+i]?`<small></small>`:''}</b><span class="rb">${ic(HERO[h].role)}</span></div></div>`).join('')}</div>`
 $('#va').innerHTML=col(A,0);$('#vb').innerHTML=col(B,1);{const q=$$('#vs .vc');nk.forEach((v,i)=>{if(v)q[i].querySelector('small').textContent=v})}vsT=3.6;tx($('#v2'),'โอกาสชนะ '+pct(A,B).join(' : '));show('vs');$('#vs').classList.remove('go');void $('#vs').offsetWidth;$('#vs').classList.add('go');beep('finish',.5)}

// ---- 04 ต่อสู้ ----
let hold=false
function fight(){if(Net.role==='host')Net.begin();else if(Net.role==='guest')return;else{Game.setup(team,foe,me);S.phase='count'}enter()}
function enter(){VFX.reset();S.bot=false;hold=false;$('#mn').hidden=true;for(const t of[0,1])$('#f'+t).innerHTML=S.F.filter(f=>f.team===t&&f.mob===undefined).map(f=>`<div class="tf ${f===S.me?'me':''}" data-h="${f.h}"><div class="rd ${t?'b':''}">${fc(f.h)}<em class="n"></em></div><u><i></i><s></s></u></div>`).join('')
 for(const f of S.F){if(f.team===1){f.el=document.createElement('div');f.el.innerHTML='<u><i></i><s></s></u><em></em>';f.e1=f.el.querySelector('i');f.e2=f.el.querySelector('s');f.em=f.el.querySelector('em');continue}f.el=$(`.tf[data-h="${f.h}"]`);f.e1=f.el.querySelector('u i');f.e2=f.el.querySelector('u s');f.em=f.el.querySelector('em')}
 const d=S.me.d,K=S.me.sk||[0,1,2].map(i=>[d.n,i]);[0,1,2].forEach(i=>{const b=$('#b'+(i+1));b.firstElementChild.style.setProperty('--k',K[i][0]*3+K[i][1]);b.setAttribute('aria-label',SKILL[K[i][0]][K[i][1]].n)});$('#hp .fc').style.setProperty('--h',S.me.h);tx($('#hp>b'),d.name);$('#fd').replaceChildren();$('#msg').replaceChildren();cam.x=S.me.x+200;cam.y=560;cam.w=1500;show('hud');hud()}
function hud(){if(S.mp)S.mp.hud();const s=$$('#sc b'),l=Math.max(0,Math.ceil(S.len-S.time)),c=$('#sc span');if(S.mp);else if(S.co){const C=S.co,T=Game.STAGE[C.st];tx(s[0],(C.st+1)+'/10');tx(s[1],T[3]>=0?(C.boss&&!C.boss.dead?Math.ceil(C.boss.hp/C.boss.full*100)+'%':'0%'):Math.min(C.kills,T[2])+'/'+T[2]);tx(c,T[0]);c.classList.remove('hot')}else{tx(s[0],''+S.score[0]);tx(s[1],''+S.score[1]);tx(c,(l/60|0)+':'+String(l%60).padStart(2,'0'));c.classList.toggle('hot',l<=10)}
 for(const f of S.F){f.el.classList.toggle('dd',!!f.dead);tx(f.em,S.mp?'':S.co&&f.team===0?(f.down?'✚':'♥'.repeat(f.lv)):f.dead?''+Math.ceil(f.dead):'');f.e1.style.width=f.hp/f.full*100+'%';f.e2.style.width=Math.min(1,f.sh/f.full)*100+'%'}
 const m=S.me,u=$('#hp u');u.children[0].style.width=m.hp/m.full*100+'%';u.children[0].classList.toggle('lo',m.hp<m.full*.3);u.children[1].style.width=Math.min(1,m.sh/m.full)*100+'%';tx(u.children[2],fmt(m.hp)+' / '+fmt(m.full))
 {const b=$('#ba'),n=Game.MAG(m),r=m.rl>0,q=r?1-m.rl/(m.rm||1):0,k=r?'r'+(q*40|0):(m.mg??n)+'/'+n;let w=b.querySelector('.mgr');if(!w){w=document.createElement('i');w.className='mgr';b.append(w)}if(w.k!==k){w.k=k;const G=360/n,left=m.mg??n;w.style.background=r?`conic-gradient(#5fe9ff ${q*360}deg,#1b1436 0)`:'conic-gradient('+Array.from({length:n},(_,i)=>`#0000 ${i*G}deg ${i*G+7}deg,${i<left?left===1?'#ff5a3c':'#ffcf5c':'#3a2f66'} ${i*G+7}deg ${(i+1)*G-7}deg,#0000 ${(i+1)*G-7}deg ${(i+1)*G}deg`).join()+')'}b.classList.toggle('rel',r);b.classList.toggle('big',!r&&(m.mg??n)===1)}
 {const b=$('#bd'),c=Math.max(0,m.dc);b.style.setProperty('--q',(c/Game.DASH).toFixed(3))}
 for(const i of S.mp?[0,1,2,3]:[0,1,2]){const b=$('#b'+(i+1));if(!b)continue;const c=Math.max(0,m.cd[i]||0);const w=i===0&&!!m.wp;b.classList.toggle('re',w);b.style.setProperty('--q',w?0:Math.min(1,c/(S.mp?Game.MCD:(m.sk?SKILL[m.sk[i][0]][m.sk[i][1]]:SKILL[m.h][i]).cd)).toFixed(3));tx(b.children[1],w?'วาร์ป':c>0?''+Math.ceil(c):'')}
 const K=S.core,kb=$('#core');kb.classList.toggle('on',!!K.on);tx(kb.querySelector('span'),K.on?K.n[0]===K.n[1]&&K.n[0]?'กำลังแย่งกัน!':'ยึดแท่นกลาง +'+Game.CORE.pts:S.len-S.time-K.t<8?'':'หัวใจเวลาเปิดใน '+Math.max(0,Math.ceil(K.t))+' วิ');kb.hidden=S.phase!=='fight'||!K.on&&S.len-S.time-K.t<8;kb.style.setProperty('--p',(K.on?K.p:0).toFixed(2))
 const r=$('#rsp'),w=Net.stall;r.hidden=!m.dead&&!w;if(w)tx(r,'สัญญาณจากเจ้าของห้องหาย กำลังรอ…');else if(m.dead)tx(r,m.down?'หมดชีวิตแล้ว รอเพื่อนมายืนข้างๆ 3 วิเพื่อชุบ':'เกิดใหม่ใน '+Math.ceil(m.dead));const pg=$('#pg');pg.hidden=!Net.on;if(Net.on)tx(pg,Net.role==='host'?'คุณเป็นเจ้าของห้อง':'หน่วง '+(Net.ping||'–')+' ms');mini()}
const mc=$('#mm').getContext('2d');function mini(){const small=MAPM?.62:1,k=340/W,X=x=>12+x*k,y0=Math.min(230,World.TOP-40),ky=.275*470/(700-y0),Y=y=>24+(y-y0)*ky;mc.clearRect(0,0,364,178);mc.strokeStyle='#7d6bb0';mc.lineWidth=7;mc.lineCap=mc.lineJoin='round';mc.beginPath();for(let x=0;x<=W;x+=40)mc.lineTo(X(x),Y(groundY(x)));mc.stroke();mc.beginPath();for(const s of surf)if(!s.ground){mc.moveTo(X(s.x),Y(s.y));mc.lineTo(X(s.x+s.w),Y(s.y))}mc.stroke()
 if(S.core.on){mc.fillStyle='#ffcf5c';mc.fillRect(X(Game.CORE.x0),Y(470)-9,X(Game.CORE.x1)-X(Game.CORE.x0),9)}
 for(const f of S.F)if(!f.dead&&!(f.hide>0&&S.me&&f.team!==S.me.team)){mc.beginPath();mc.arc(X(f.x),Y(f.y)-7,f===S.me?11:8.5*small,0,7);mc.fillStyle=S.mp?f.mob==null?'#ffcf5c':f.elite?'#ff5a3c':'#c79bff':TC[f.team];mc.fill();mc.lineWidth=f===S.me?5:2.5;mc.strokeStyle=f===S.me?'#ffcf5c':'#fff6e0';mc.stroke()}if(S.mp)S.mp.mini(mc,X,Y)}
S.hook.kill=(a,b)=>{const d=document.createElement('div');d.className='bx n';d.innerHTML=`<span style="color:var(${a.team?'--pb':'--pr'})">${a.d.name}</span>${ic(1)}<span style="color:var(${b.team?'--pb':'--pr'})">${b.d.name}</span>`;const K=$('#fd');K.prepend(d);while(K.children.length>2)K.lastChild.remove();setTimeout(()=>d.remove(),5000)}
S.hook.ban=(a,b,t)=>{const d=document.createElement('div');d.className=t<0?'':'k'+t;d.textContent=a;if(b){const s=document.createElement('small');s.textContent=b;d.append(s)}$('#msg').replaceChildren(d)}
S.hook.end=()=>{Net.over();beep('finish',.8);S.hook.ban('หมดเวลา!','',-1);hud();clear();setTimeout(()=>{if(scr==='hud')result()},1500)}

// ---- 05 ผล ----
function result(){const{w,mvp,tie}=Game.result(),H=f=>f.heal>=1?`<span class="hl">${fmt(f.heal)}</span>`:'<span>0</span>'
 const L=$('#rl');L.className='pan w'+w;L.innerHTML=`<h2>${TN[w]}ชนะ!</h2><div class="rd">${fc(mvp.h)}</div><div class="mv"><span class="n">MVP</span></div><div class="w n">${mvp.d.name}</div><div class="s n"><i>${S.score[0]}</i>:<i>${S.score[1]}</i></div>${tie?'<div class="t">คะแนนเท่ากัน ตัดสินด้วย HP ที่เหลือ</div>':''}`
 $('#rr').innerHTML=`<div class="rw">${['ผู้เล่น','สังหาร','ตาย','ช่วยฆ่า','ดาเมจ','ฮีล+โล่'].map(t=>`<span>${t}</span>`).join('')}</div>`+S.F.map(f=>`<div class="rw n a${f.team} ${f===mvp?'mvp':''}"><span class="q">${fc(f.h)}${f.d.name}${f===S.me?'<small>คุณ</small>':f.nick?'<small class="o"></small>':''}</span><span>${f.k}</span><span>${f.de}</span><span>${f.a}</span><span>${fmt(f.dmg)}</span>${H(f)}</div>`).join('');{const q=$$('#rr .rw');S.F.forEach((f,i)=>{const e=q[i+1].querySelector('small.o');if(e)e.textContent=f.nick})}tx($('#rh'),Net.role?'ออกจากห้อง':'กลับหน้าหลัก');tx($('#ra'),Net.role?'กลับห้อง':'เล่นอีกครั้ง');show('res')}
$('#ra').onclick=()=>{beep('go',.5);if(Net.role){Net.lobby();show('room')}else show('find')};$('#rh').onclick=()=>{beep('tick',.5);if(Net.role)Net.leave();else show('team')}

let open_=false
// ---- เมนูหยุดพัก / ตั้งค่า ----
function menu(v){const g=scr==='hud';hold=v&&!(g&&Net.on);open_=v;$('#mn').hidden=!v;tx($('#mn h2'),g?Net.on?'เมนู (ศึกยังเดินต่อ)':'หยุดพัก':'ตั้งค่า');tx($('#m1'),g?'เล่นต่อ':'ปิด');$('#m2').hidden=$('#m4').hidden=!g;tx($('#m2'),S.bot?'กลับมาบังคับเอง':'ให้ AI เล่นแทน');tx($('#m5'),'เอฟเฟกต์: '+{auto:'อัตโนมัติ',high:'เต็ม',low:'เบา'}[vq]);tx($('#m3'),mute?'เปิดเสียง':'ปิดเสียง');clear();if(v)$('#m1').focus({preventScroll:true});music()}
$('#ps').onclick=()=>S.phase!=='end'&&menu(true);for(const b of $$('.set'))b.onclick=()=>menu(true);$('#m1').onclick=()=>menu(false);$('#m2').onclick=()=>{const v=!S.bot;if(Net.on)Net.bot(v);else{S.bot=v;S.me.ctl=v?null:S.input}menu(false)};$('#m3').onclick=()=>{mute=!mute;save();menu(true)};$('#m5').onclick=()=>{vq={auto:'high',high:'low',low:'auto'}[vq];VFX.set(vq,calm);save();menu(true)};$('#m4').onclick=()=>{menu(false);S.phase='idle';if(Net.role)Net.leave();else show('team')}

// ---- การควบคุม ----
function doJump(){const m=S.me;if(!m||!m.ctl)return;Net.act(S.input.down&&m.s>0?'drop':'jump');Game.jumpMe()}
function doDash(){if(S.me&&S.me.ctl&&Game.dash())Net.act('dash')}
function doSkill(i){if(S.me&&Game.skill(i))Net.act('s'+i)}
const I=S.input,keys={};const clear=()=>{for(const k in keys)keys[k]=0;I.dir=0;I.down=I.atk=false;st=null;knob(0,0);$('#ba').classList.remove('dn')}
const kd=()=>{I.dir=(keys.r?1:0)-(keys.l?1:0);I.down=!!keys.d;I.atk=!!keys.a}
const MAP={ArrowLeft:'l',ArrowRight:'r',ArrowDown:'d',KeyZ:'a'}
addEventListener('keydown',e=>{if(e.code==='Escape'&&scr==='hud'&&S.phase!=='end'){menu(!open_);e.preventDefault();return}if(scr!=='hud'||open_)return;const k=MAP[e.code];if(k){keys[k]=1;kd();e.preventDefault()}if(e.repeat){if(e.code==='Space')e.preventDefault();return}if(e.code==='Space'){doJump();e.preventDefault()}const sk={KeyA:0,KeyS:1,KeyD:2,KeyF:S.mp?3:undefined,Digit1:0,Digit2:1,Digit3:2,Digit4:S.mp?3:undefined}[e.code];if(sk!==undefined&&!e.ctrlKey&&!e.metaKey){doSkill(sk);e.preventDefault()}if(e.code==='KeyX'&&!e.ctrlKey&&!e.metaKey)doDash()})
addEventListener('keyup',e=>{const k=MAP[e.code];if(k){keys[k]=0;if(scr==='hud')kd()}});addEventListener('blur',()=>clear())
let st=null;const jy=$('#jy'),jb=jy.querySelector('b');function knob(x,y){jb.style.transform=`translate(${x}px,${y}px)`}
jy.onpointerdown=e=>{e.preventDefault();audio();jy.setPointerCapture(e.pointerId);st={id:e.pointerId,up:0};mv(e)};const mv=e=>{if(!st||st.id!==e.pointerId)return;const b=jy.getBoundingClientRect(),R=b.width*.36;let x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2;const l=Math.hypot(x,y)||1,q=Math.min(1,R/l);x*=q;y*=q;knob(x,y);I.dir=Math.abs(x)>R*.28?Math.sign(x):0;I.down=y>R*.6;const up=y<-R*.72;if(up&&!st.up)doJump();st.up=up};jy.onpointermove=mv;const je=e=>{if(st&&st.id===e.pointerId){st=null;I.dir=0;I.down=false;knob(0,0)}};jy.onpointerup=je;jy.onpointercancel=je
const press=(s,dn,up)=>{const b=$(s);b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('dn');dn()};const u=()=>{b.classList.remove('dn');up?.()};b.onpointerup=u;b.onpointercancel=u;b.oncontextmenu=e=>e.preventDefault();b.onkeydown=e=>{if(e.key==='Enter'){dn();setTimeout(u,120)}}}
press('#ba',()=>I.atk=true,()=>I.atk=false);press('#bj',doJump);press('#b1',()=>doSkill(0));press('#b2',()=>doSkill(1));press('#b3',()=>doSkill(2));press('#bd',doDash)

// ---- เสียง ----
const SRC={slash:'atk_blade',bash:'atk_bash',magic:'atk_magic',bow:'atk_bow',twin:'atk_twin',hammer:'atk_hammer',light:'hit_light',heavy:'hit_heavy',freeze:'sk_freeze',burn:'sk_burn',ward:'sk_ward',hheal:'sk_heal',crush:'sk_crush',heal:'sk_mend',down:'hero_down',ui:'ui_click',uic:'ui_confirm'},SF='ui uic slash bash magic bow twin hammer light heavy cast freeze burn ward hheal crush heal down go tick finish block'.split(' ')
// ชุดเสียงใหม่ (?next=0 ที่หน้าเกม = ชุดเดิม): ไฟล์ใน assets/sfx/2 หลายแบบต่อเสียง และเสียงเวทตามธาตุ
const NX=(()=>{try{return localStorage.getItem('hf-next')!=='0'}catch(e){return true}})();const SV={hit_light:3,atk_bash:3,atk_twin:3,atk_magic_dark:3,sk_mend:2,atk_hammer:3,atk_bow:3,atk_blade:3,atk_magic_wind:3,mon_melee:3,step_run_2:1,block:3,hit_critlite:3,hit_heavy:3,atk_magic_water:3,atk_fist:3,sk_heal:2,ui_click:3,atk_magic_fire:3,sk_stun:2,ui_confirm:3,hero_down:2,sk_burn:2,atk_magic_light:3,sk_freeze:2,atk_magic:3,boss_roar:3,finish:1,sk_ward:2,cast_wind:2,cast_water:2,cast_light:2,cast_fire:2,go:2,sk_crush:2,cast:2,cast_dark:2,step_run_1:1,atk_magic_earth:3,cast_earth:2,tick:1,defeat:1};const SEL=['fire','wind','water','earth','light','dark'],SAF=[4,0,2,4,2,1,0,1,5,5,3,0,3,2,5,2,0,1,4,5,3,1,5,4,5,2,1,0,0,3]
const sfile=(n,ok)=>{if(!NX)return fetch('../assets/sfx/'+(SRC[n]||n)+'.mp3?v=2').then(r=>r.arrayBuffer()).then(b=>ok(n,b));const b=SRC[n]||n,L=[b,...(b==='atk_magic'||b==='cast'?SEL.map(e=>b+'_'+e):[])];return Promise.all(L.flatMap(q=>Array.from({length:SV[q]||1},(_,k)=>fetch('../assets/sfx/2/'+q+(k?'_'+(k+1):'')+'.mp3?v=2').then(r=>r.arrayBuffer()).then(x=>ok(n+q.slice(b.length)+(k?'_'+(k+1):''),x)))))}
if(NX){SRC.crit='hit_critlite';SF.push('crit')}
let SLK={},SBUS;const svar=n=>{if(!NX)return n;const k=[n,n+'_2',n+'_3'].filter(x=>buf[x]);if(k.length<2)return n;let i;do i=Math.random()*k.length|0;while(i===SLK[n]);SLK[n]=i;return k[i]},sbus=()=>{if(!NX)return AC.destination;if(!SBUS){SBUS=AC.createDynamicsCompressor();SBUS.threshold.value=-14;SBUS.ratio.value=5;SBUS.attack.value=.003;SBUS.release.value=.15;SBUS.connect(AC.destination)}return SBUS}
let AC;const raw={},buf={},LS={}
function audio(){if(!AC)try{AC=new(window.AudioContext||window.webkitAudioContext)();for(const n in raw)AC.decodeAudioData(raw[n].slice(0)).then(b=>buf[n]=b).catch(()=>{})}catch(e){}else if(AC.state==='suspended')AC.resume();music()}
addEventListener('pointerdown',audio,{once:true,capture:true});addEventListener('keydown',audio,{once:true,capture:true})
function music(){const m=$('#bgm');m.volume=scr==='hud'?.24:.16;if(!AC||mute||document.hidden||hold)m.pause();else if(m.paused)m.play().catch(()=>{})}
function beep(n,v,f){if(NX&&f&&(n==='magic'||n==='cast')){const e=n+'_'+SEL[SAF[f.h]];if(buf[e])n=e}if(!AC||mute||!buf[n])return;const t=AC.currentTime;if(t-(LS[n]||-1)<.06)return;LS[n]=t;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=buf[svar(n)];s.playbackRate.value=NX?(n[0]==='u'?1:vr(.97,1.04)):vr(.95,1.06);g.gain.value=v;if(NX&&f&&f.x!==undefined){const p=AC.createStereoPanner();p.pan.value=Math.max(-.7,Math.min(.7,(f.x-cam.x)/VW*1.3));s.connect(g).connect(p).connect(sbus())}else s.connect(g).connect(sbus());s.start()}S.hook.snd=beep;HandFX.audio=(n,b)=>{if(raw[n])return;raw[n]=b;if(AC)AC.decodeAudioData(b.slice(0)).then(b=>buf[n]=b).catch(()=>{})}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b)beep(/เริ่ม|พร้อม|ค้นหา|ยืนยัน|สู้|ตกลง/.test(b.textContent+(b.ariaLabel||''))?'uic':'ui',.45)},true)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&scr==='hud'&&S.phase==='fight'&&!hold&&!Net.on)menu(true);if(document.hidden)clear();music();last=performance.now()})

// ---- วาดภาพ ----
const cv=$('#c'),g=cv.getContext('2d'),IM={};let art,VW=1100,VH=600,Z=1,asp=1.7,dpr=1,T=0,cam={x:W/2,y:560,w:1500}
function size(){dpr=Math.min(2,devicePixelRatio||1);cv.width=Math.round(innerWidth*dpr);cv.height=Math.round(innerHeight*dpr);asp=innerWidth/innerHeight}addEventListener('resize',size);size()
function camera(dt){const m=S.me;if(!m)return;const tw=asp<1?470:Math.max(800,asp*440)*(S.mp?.room?1.25:S.mp?.safe?innerHeight<520?1.12:1.25:1),k=1-Math.pow(.02,dt),tx=m.dead?cam.x:m.x+m.f*40,cut=asp<1?.56:.76,ty=m.dead?cam.y:m.y>=520?700-VH*cut+VH*(asp<1?.42:.52):m.y-70;cam.x=lerp(cam.x,tx,k);cam.y=lerp(cam.y,ty,k);cam.w=lerp(cam.w,tw,k*.6);VW=Math.min(cam.w,S.mp?.room?W*1.16:W)*(1-VFX.zoom);VH=VW/asp}
const TNT=document.createElement('canvas');TNT.width=TNT.height=256;const lite=(i,c)=>i.width>2000?{of:i,c,width:i.width}:tint(i,c) // ภาพ HD ย้อมสีทีละเฟรม ไม่เก็บสำเนาทั้งแผ่น
const HK=h=>h===6?.3565:h?.31:.34 // ขนาดวาดฮีโร่: Bron ใหญ่กว่าเพื่อน · Kiran ผมสูง ขยายให้หัวเท่าตัวอื่น
function sprite(im,fr,x,y,f,sx=1,sy=1){if(!im)return;g.save();g.translate(x,y);g.scale(f*sx,sy);if(im.width>2000){if(im.of){const t=TNT,c=t.getContext('2d');c.globalCompositeOperation='source-over';c.clearRect(0,0,256,256);c.drawImage(im.of,fr%10*256,(fr/10|0)*256,256,256,0,0,256,256);c.globalCompositeOperation='source-in';c.fillStyle=im.c;c.fillRect(0,0,256,256)}const K=im===IM.h6||im===IM.h6w||im===IM.h6f?.3565:im===IM.h0||im===IM.h0w||im===IM.h0f?.34:.31;g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';if(im.of)g.drawImage(TNT,-120*K,-240*K,256*K,256*K);else g.drawImage(im,fr%10*256,(fr/10|0)*256,256,256,-120*K,-240*K,256*K,256*K)}else g.drawImage(im,fr%10*96,(fr/10|0)*96,96,96,-48,-88,96,96);g.restore()}
const BIG={1:2,11:0} // ท่าสกิลใหญ่ของภาพชุดใหม่: Mava ช่อง D, Tala ช่อง A
function frm(f){if(f.x2){const q=SK2.frame(f);if(q>=0)return q}const A=f.at&&f.at.m===9?null:f.at,q=(a,n,t)=>a+Math.min(n-1,Math.floor(n*t));if(A){const t=Math.min(.999,A.t/A.d);const bg=BIG[f.h];return A.m===2?q(22,11,t):(bg!==undefined?A.i!==bg:A.m===3||A.m===5)?q(34,15,t):q(50,24,t)}if(f.s<0){const hd=IM['h'+f.h]?.width>2000;return f.vy<-60?(hd?74:57):f.vy<140?(hd?75:58):(hd?76:61)}return Math.abs(f.vx)>30?14+Math.floor(f.t*12)%8:Math.floor(f.t*6)%6}
// แท่นสปริงและหัวใจเวลา
function mapFx(){for(const x of Game.PAD){const y=groundY(x),q=calm?0:Math.sin(T*5)*1.5;g.fillStyle='#1b1436';g.fillRect(x-20,y-7,40,8);g.fillStyle='#ffcf5c';g.fillRect(x-18,y-6+q*.4,36,4);g.strokeStyle='#c98a2a';g.lineWidth=2.5;g.beginPath();for(let i=0;i<5;i++)g.lineTo(x-8+(i%2)*16,y-1-i*1.2);g.stroke();for(let i=0;i<3;i++){const t=(T*.9+i/3)%1;g.globalAlpha=(1-t)*.8;g.strokeStyle='#ffe27a';g.lineWidth=3;g.beginPath();g.moveTo(x-9,y-14-t*44);g.lineTo(x,y-22-t*44);g.lineTo(x+9,y-14-t*44);g.stroke()}g.globalAlpha=1}
 if(S.mp)return;const C=Game.CORE,K=S.core,y=surf[C.s].y,m=(C.x0+C.x1)/2,w=(C.x1-C.x0)/2,c=K.on?K.p>.02?TC[0]:K.p<-.02?TC[1]:'#ffcf5c':'#8f80bd';g.globalAlpha=K.on?.28+.1*Math.sin(T*5):.1;const L=g.createLinearGradient(0,y-120,0,y);L.addColorStop(0,c+'00');L.addColorStop(1,c);g.fillStyle=L;g.fillRect(m-w,y-120,w*2,120);g.globalAlpha=K.on?1:.45;g.strokeStyle=c;g.lineWidth=3;g.strokeRect(m-w,y-3,w*2,4)
 const hy=y-96+(calm?0:Math.sin(T*2)*4);g.translate(m,hy);g.fillStyle='#1b1436';g.beginPath();g.arc(0,0,25,0,7);g.fill();g.lineWidth=3;g.strokeStyle='#ffcf5c';g.beginPath();g.arc(0,0,22,0,7);g.stroke();if(K.on&&Math.abs(K.p)>.02){g.strokeStyle=c;g.lineWidth=6;g.beginPath();g.arc(0,0,22,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.abs(K.p));g.stroke()}g.strokeStyle='#fff6e0';g.lineWidth=2.5;const a=K.on?T*3:-.9;g.beginPath();g.moveTo(Math.cos(a)*14,Math.sin(a)*14);g.lineTo(0,0);g.lineTo(Math.cos(a*.3+1)*9,Math.sin(a*.3+1)*9);g.stroke();g.translate(-m,-hy);g.globalAlpha=1}
// ของสกิลในสนาม
const ring2=(x,y,rx,ry,c,w,a=1)=>{g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.stroke();g.globalAlpha=1},glo=(x,y,r,c,a=1)=>{g.globalAlpha=a;const G=g.createRadialGradient(x,y,1,x,y,r);G.addColorStop(0,c);G.addColorStop(1,c+'00');g.fillStyle=G;g.fillRect(x-r,y-r,r*2,r*2);g.globalAlpha=1}
function ent(b){const{x,y,t,l,r}=b,c=TC[b.team],fade=Math.min(1,t*6,(l-t)*3+.05);g.save();g.lineCap='round';g.lineJoin='round'
 if(b.k===0||b.k===1){const ice=b.k===1,a=Math.atan2(b.vy,b.vx);if(ice){glo(x,y,40,'#b487ff',.8);g.translate(x,y);g.rotate(a);g.globalAlpha=.5;g.strokeStyle='#d9c2ff';g.lineWidth=4;g.beginPath();g.moveTo(-26,0);g.lineTo(-58,0);g.stroke();g.globalAlpha=1;g.fillStyle='#1b1436';g.beginPath();g.moveTo(34,0);g.lineTo(4,-12);g.lineTo(-28,-3);g.lineTo(-28,3);g.lineTo(4,12);g.fill();const G=g.createLinearGradient(-20,-10,24,10);G.addColorStop(0,'#8f5fe8');G.addColorStop(.35,'#ffffff');G.addColorStop(.6,'#c79bff');G.addColorStop(.8,'#c9fff0');G.addColorStop(1,'#ffffff');g.fillStyle=G;g.beginPath();g.moveTo(30,0);g.lineTo(4,-9);g.lineTo(-24,-1.5);g.lineTo(-24,1.5);g.lineTo(4,9);g.fill();g.strokeStyle='#ffffffcc';g.lineWidth=1.5;g.beginPath();g.moveTo(-18,0);g.lineTo(28,0);g.moveTo(4,-8);g.lineTo(10,8);g.stroke();g.fillStyle='#ffc845';g.strokeStyle='#1b1436';g.lineWidth=2;g.beginPath();g.arc(-22,0,5,0,7);g.fill();g.stroke();g.restore();return}glo(x,y,ice?34:26,ice?'#66d8ff':'#ffc23d',.8);g.translate(x,y);g.rotate(a);g.fillStyle='#1b1436';g.beginPath();g.moveTo(20,0);g.lineTo(-2,-8);g.lineTo(-22,0);g.lineTo(-2,8);g.fill();g.fillStyle=ice?'#c9f3ff':'#ffe07a';g.beginPath();g.moveTo(16,0);g.lineTo(-2,-5);g.lineTo(-18,0);g.lineTo(-2,5);g.fill();g.globalAlpha=.5;g.strokeStyle=ice?'#8fe9ff':'#ffd05c';g.lineWidth=3;g.beginPath();g.moveTo(-22,0);g.lineTo(-52,0);g.stroke()}
 else if(b.k===2){const f=b.by;if(f&&f.x!==undefined){g.strokeStyle='#1b1436';g.lineWidth=6;g.beginPath();g.moveTo(f.x,f.y-32);g.lineTo(x,y);g.stroke();g.strokeStyle='#c99bff';g.lineWidth=3;g.setLineDash([6,5]);g.stroke();g.setLineDash([])}glo(x,y,30,'#b066ff',.7);g.translate(x,y);g.rotate(T*14);g.fillStyle='#1b1436';g.fillRect(-13,-10,26,20);g.fillStyle='#c77bff';g.fillRect(-10,-7,20,14);g.fillStyle='#f0d8ff';g.fillRect(-10,-7,20,4)}
 else if(b.k===3){glo(x,y,20,'#9be34a',.7);g.translate(x,y);const q=.35+.65*Math.abs(Math.sin(T*16+y));for(const s of[-1,1]){g.fillStyle='#1b1436';g.beginPath();g.ellipse(s*7*q,-2,8*q+1,9,s*.5,0,7);g.fill();g.fillStyle='#b9f25c';g.beginPath();g.ellipse(s*7*q,-2,6*q+.5,7,s*.5,0,7);g.fill()}g.fillStyle='#1b1436';g.fillRect(-1.5,-7,3,12)}
 else if(b.k===4){glo(x,y,28,'#74e05a',.7);g.translate(x,y);g.rotate(T*18);g.fillStyle='#1b1436';g.beginPath();g.ellipse(0,0,17,9,0,0,7);g.fill();g.fillStyle='#8fe36a';g.beginPath();g.ellipse(0,0,14,6.5,0,0,7);g.fill();g.strokeStyle='#e9ffd0';g.lineWidth=1.5;g.beginPath();g.moveTo(-12,0);g.lineTo(12,0);g.stroke()}
 else if(b.k===5){g.globalAlpha=.16*fade;g.fillStyle='#ffd07a';g.beginPath();g.ellipse(x,y,r,r*.95,0,Math.PI,0);g.fill();g.globalAlpha=fade;g.strokeStyle='#ffd88a';g.lineWidth=3;g.stroke();for(let i=0;i<5;i++){const a=Math.PI+(i+.5)*Math.PI/5;g.globalAlpha=.35*fade;g.lineWidth=1.5;g.beginPath();g.moveTo(x,y-r*.95);g.quadraticCurveTo(x+Math.cos(a)*r*.8,y-r*.6,x+Math.cos(a)*r,y);g.stroke()}g.globalAlpha=fade;g.strokeStyle=c;g.lineWidth=4;g.beginPath();g.moveTo(x-r,y+1);g.lineTo(x+r,y+1);g.stroke()}
 else if(b.k===6){g.globalAlpha=fade;for(let i=0;i<9;i++){const h=i/9,w=(14+h*r*.85),o=Math.sin(T*9+i*.9)*6;g.strokeStyle=i%2?'#e8fff7':'#63dcb2';g.lineWidth=5;g.globalAlpha=fade*(.35+.5*(1-h));g.beginPath();g.ellipse(x+o,y-6-h*112,w,6+h*5,0,T*8+i,T*8+i+4.4);g.stroke()}g.fillStyle='#fffdf0';for(let i=0;i<7;i++){const a=T*6+i*.9,h=(i*.14+T*.4)%1;g.globalAlpha=fade;g.save();g.translate(x+Math.cos(a)*(16+h*50),y-10-h*100);g.rotate(a);g.fillRect(-5,-3.500,10,7);g.restore()}}
 else if(b.k===7){const mine=S.me&&b.team===S.me.team;g.globalAlpha=(mine?.95:.5)*Math.min(1,t*3);glo(x,y-10,30,'#5ff0c0',(mine?.6:.25)+.15*Math.sin(T*4));g.fillStyle='#1b1436';g.fillRect(x-9,y-26+Math.sin(T*3)*2,18,25);g.fillStyle='#d8fff0';g.fillRect(x-7,y-24+Math.sin(T*3)*2,14,21);g.strokeStyle='#14a37c';g.lineWidth=2;g.beginPath();g.moveTo(x,y-21+Math.sin(T*3)*2);g.lineTo(x,y-7+Math.sin(T*3)*2);g.moveTo(x-4,y-17+Math.sin(T*3)*2);g.lineTo(x+4,y-17+Math.sin(T*3)*2);g.moveTo(x-4,y-12+Math.sin(T*3)*2);g.lineTo(x+4,y-12+Math.sin(T*3)*2);g.stroke()}
 else if(b.k===8){const q=Math.min(1,t*5);g.globalAlpha=Math.min(1,(l-t)*2+.1);for(const[dx,h,w,rt]of[[-17,60,13,-.1],[17,60,13,.1],[0,90,19,0]]){const H=h*q,rx=w,ry=H*.42,cy=y-H*.55;g.save();g.translate(x+dx,y);g.rotate(rt);g.translate(-x-dx,-y);g.strokeStyle='#1b1436';g.lineWidth=7;g.beginPath();g.moveTo(x+dx,y);g.lineTo(x+dx,cy+ry);g.stroke();g.strokeStyle='#ffc845';g.lineWidth=4;g.stroke();g.fillStyle='#1b1436';g.beginPath();g.ellipse(x+dx,cy,rx+6,ry+6,0,0,7);g.fill();g.fillStyle='#ffc845';g.beginPath();g.ellipse(x+dx,cy,rx+4,ry+4,0,0,7);g.fill();g.fillStyle='#8a5a14';g.beginPath();g.ellipse(x+dx,cy,rx+1,ry+1,0,0,7);g.fill();const G=g.createLinearGradient(x+dx-rx,cy-ry,x+dx+rx,cy+ry);G.addColorStop(0,'#f6eaff');G.addColorStop(.4,'#b487ff');G.addColorStop(.7,'#9ff0dc');G.addColorStop(1,'#6a3fc0');g.fillStyle=G;g.beginPath();g.ellipse(x+dx,cy,rx-1,Math.max(1,ry-1),0,0,7);g.fill();g.save();g.clip();const sw=((T*.55+dx*.02)%1.6)*ry*2.4-ry*1.6;g.strokeStyle='#ffffffb0';g.lineWidth=7;g.beginPath();g.moveTo(x+dx-rx-6,cy+sw+14);g.lineTo(x+dx+rx+6,cy+sw-14);g.stroke();g.lineWidth=2;g.beginPath();g.moveTo(x+dx-rx-6,cy+sw+26);g.lineTo(x+dx+rx+6,cy+sw-2);g.stroke();g.restore();g.fillStyle='#ff4fa8';g.strokeStyle='#1b1436';g.lineWidth=1.5;g.beginPath();g.arc(x+dx,cy-ry-4,w>15?5:3.5,0,7);g.fill();g.stroke();g.restore()}g.strokeStyle=c;g.lineWidth=3;g.beginPath();g.moveTo(x-34,y+2);g.lineTo(x+34,y+2);g.stroke()}
 else if(b.k===9||b.k===10){const heal=b.k===10;glo(x,y-18,r*1.1,heal?'#7de8c0':'#9aa8ff',.38*fade);ring2(x,y,r,9,c,3,fade);for(let i=0;i<14;i++){const a=i*2.4,h=(T*(heal?.35:.22)+i*.071)%1,X=x+Math.sin(a+T*.6)*r*.85;g.globalAlpha=fade*(1-Math.abs(h-.5)*1.6);if(heal){glo(X,y-h*80,9,'#fff59a',fade*.9)}else{g.fillStyle='#fff';g.beginPath();g.arc(X,y-70+h*70,2.5,0,7);g.fill()}}if(!heal){g.globalAlpha=.5*fade;g.fillStyle='#dfe4ff';for(let i=0;i<6;i++){g.beginPath();g.ellipse(x-r+25+i*(r*2-50)/5+Math.sin(T+i)*8,y-12-(i%2)*14,30,12,0,0,7);g.fill()}}}
 else if(b.k===11){const q=Math.min(1,t/l);g.globalAlpha=.25+.35*q;g.fillStyle='#ff5a2c';g.beginPath();g.ellipse(x,y,r*q,r*q*.2,0,0,7);g.fill();ring2(x,y,r,r*.2,'#ffd05c',4,1);const Y=y-420*(1-q)-20;glo(x-60*(1-q),Y,60,'#ff9a3c',1);g.globalAlpha=1;g.fillStyle='#fff3b0';g.beginPath();g.arc(x-60*(1-q),Y,16+6*q,0,7);g.fill();g.strokeStyle='#ffb04a';g.lineWidth=10;g.globalAlpha=.5;g.beginPath();g.moveTo(x-60*(1-q),Y);g.lineTo(x-60*(1-q)-26,Y-80);g.stroke()}
 else if(b.k===12){for(let i=0;i<11;i++){const X=x-r+8+i*(r*2-16)/10,h=(14+10*Math.sin(T*11+i*1.7)+(i%3)*5)*fade,yy=World.inX(0,X)&&Math.abs(groundY(X)-y)<40?groundY(X):y;g.globalAlpha=.9;g.fillStyle='#ff5a2c';g.beginPath();g.moveTo(X-9,yy+1);g.quadraticCurveTo(X-5,yy-h*.7,X,yy-h-8);g.quadraticCurveTo(X+6,yy-h*.6,X+9,yy+1);g.fill();g.fillStyle='#ffd96a';g.beginPath();g.moveTo(X-5,yy+1);g.quadraticCurveTo(X-2,yy-h*.4,X,yy-h*.6-3);g.quadraticCurveTo(X+4,yy-h*.3,X+5,yy+1);g.fill()}}
 else if(b.k===13){const Y=y+Math.sin(T*4)*4;glo(x,Y,26,'#ffb04a',.5);g.fillStyle='#1b1436';g.beginPath();g.ellipse(x,Y,17,12,0,0,7);g.fill();g.fillStyle='#ffb04a';g.beginPath();g.ellipse(x,Y,14,9.5,0,0,7);g.fill();g.fillStyle='#1b1436';g.beginPath();g.arc(x,Y+1,5,0,7);g.fill();g.fillStyle='#9ff5ff';g.beginPath();g.arc(x,Y+1,3,0,7);g.fill();g.strokeStyle='#fff6e0';g.lineWidth=3;const q=9+6*Math.abs(Math.sin(T*30));for(const s of[-1,1]){g.beginPath();g.moveTo(x+s*16-q,Y-12);g.lineTo(x+s*16+q,Y-12);g.stroke()}ring2(x,Y+16,12,3,c,2)}
 else if(b.k===14){const Y=y-12+Math.sin(T*4+x)*2;glo(x,Y,22,'#5fe08a',.5);g.fillStyle='#1b1436';g.fillRect(x-12,Y-10,24,20);g.fillStyle='#ff9f45';g.fillRect(x-10,Y-8,20,16);g.fillStyle='#fff';g.fillRect(x-2,Y-6,4,12);g.fillRect(x-6,Y-2,12,4)}
 else if(b.k===15){const q=Math.min(1,t*7);g.globalAlpha=.2*(1-t/l);g.fillStyle='#ffe9a0';g.beginPath();g.arc(x,y,r*q,0,7);g.fill();ring2(x,y,r*q,r*q,'#ffcf5c',4,1-t/l);g.globalAlpha=1-t/l;g.strokeStyle='#fff6c8';for(let i=0;i<12;i++){const a=i*Math.PI/6;g.lineWidth=i%3?2:4;g.beginPath();g.moveTo(x+Math.cos(a)*r*q*.82,y+Math.sin(a)*r*q*.82);g.lineTo(x+Math.cos(a)*r*q*.93,y+Math.sin(a)*r*q*.93);g.stroke()}}
 else if(b.k===16){const q=1-t/l,C=['#ffd0dc','#d8ff5c','#ff8fd0','#b9f25c','#ffd05c'][r|0]||'#fff';g.globalAlpha=q;const Z_=(w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);if((r|0)===1){const n=6;for(let i=1;i<n;i++)g.lineTo(x+(b.x2-x)*i/n+Math.sin(i*9+x)*9,y+(b.y2-y)*i/n+Math.cos(i*7+x)*11)}g.lineTo(b.x2,b.y2);g.stroke()};Z_(9*q+3,'#1b143688');Z_(5*q+2,C);Z_(2,'#fff')}
 else if(b.k===17){const q=t/l;ring2(x,y,r*(.25+.75*q),r*(.25+.75*q)*.8,'#fff6e0',9*(1-q)+1,1-q);ring2(x,y,r*q,r*q*.8,c,5*(1-q)+1,1-q)}
 else if(b.k===18&&HandFX.star(g,x,y,Math.atan2(b.vy,b.vx),T+b.id*.07)){}
 else if(b.k===18){const C=b.id%2?['#2fd0c8','#dffffb']:['#ff5fae','#ffe0f0'];g.translate(x,y);g.rotate(Math.atan2(b.vy,b.vx));for(const[w,k]of[[11,'#1b1436'],[7,C[0]],[2,C[1]]]){g.strokeStyle=k;g.lineWidth=w;g.beginPath();g.moveTo(10,0);for(let i=1;i<9;i++)g.lineTo(10-i*7,Math.sin(i*.9-T*22+b.id)*i*.9);g.stroke()}g.fillStyle='#ffc845';g.strokeStyle='#1b1436';g.lineWidth=2;g.beginPath();g.moveTo(20,0);g.lineTo(10,-6);g.lineTo(6,0);g.lineTo(10,6);g.closePath();g.fill();g.stroke()}
 else if(b.k===19){glo(x,y,46,'#fff0a0',.75);g.fillStyle='#ffb9cc';g.beginPath();g.arc(x,y,17,0,7);g.fill();g.fillStyle='#fffbe8';g.beginPath();g.arc(x,y,12+Math.sin(T*9)*1.5,0,7);g.fill();for(let i=0;i<4;i++){const a=T*4+i*1.57;star(x+Math.cos(a)*27,y+Math.sin(a)*27,5,4,a,'#fff')}}
 else if(b.k===20){glo(x,y,32,'#ffcf5c',.6);g.translate(x,y);g.rotate(T*16);g.fillStyle='#1b1436';for(let i=0;i<8;i++){g.rotate(Math.PI/4);g.fillRect(-6,-24,12,12)}g.beginPath();g.arc(0,0,19,0,7);g.fill();g.fillStyle='#ffc845';for(let i=0;i<8;i++){g.rotate(Math.PI/4);g.fillRect(-4,-22,8,10)}g.beginPath();g.arc(0,0,16.5,0,7);g.fill();g.fillStyle='#7a5412';g.beginPath();g.arc(0,0,12,0,7);g.fill();g.fillStyle='#fff0b8';g.beginPath();g.moveTo(0,-9);g.lineTo(8,-5);g.quadraticCurveTo(8,5,0,10);g.quadraticCurveTo(-8,5,-8,-5);g.fill();g.fillStyle='#e8b64a';g.beginPath();g.moveTo(0,-9);g.lineTo(8,-5);g.quadraticCurveTo(8,5,0,10);g.fill()}
 else if(b.k===21){glo(x,y,24,'#ffa040',.5+.4*Math.sin(T*30));g.fillStyle='#1b1436';g.beginPath();g.arc(x,y,12,0,7);g.fill();g.fillStyle='#7be08a';g.beginPath();g.arc(x,y,9.5,0,7);g.fill();g.fillStyle='#e9ffe0';g.beginPath();g.arc(x-3,y-3,3,0,7);g.fill();g.strokeStyle='#ffcf5c';g.lineWidth=2.5;g.beginPath();g.moveTo(x+4,y-10);g.lineTo(x+9,y-16);g.stroke()}
 else if(b.k===22){const q=t/l,n=b.by&&b.by.h!==undefined?b.by.h:-1,root=n===13||n<0&&r<25;if(root){const h=44*Math.min(1,t*9)*(1-Math.max(0,q-.7)/.3);g.strokeStyle='#1b1436';g.lineWidth=9;for(let p=0;p<2;p++){for(const d of[-13,0,12]){g.beginPath();g.moveTo(x+d,y+2);g.quadraticCurveTo(x+d*1.8,y-h*.5,x+d*.4,y-h*(d?.75:1));g.stroke()}g.strokeStyle='#7ccf52';g.lineWidth=5}}else{for(let i=0;i<7;i++){const h=((i/7+t*1.6)%1);g.globalAlpha=(1-q)*(1-h);g.strokeStyle=i%2?'#eafff6':'#63dcb2';g.lineWidth=5;g.beginPath();g.ellipse(x,y-h*150,r*(.45+h*.5),8,0,T*10+i,T*10+i+4.2);g.stroke()}}}
 g.restore()}
// ปีก แว่น ออร่า และหมวกแฟชั่น: ของเรา · ผู้เล่นในแมพ (f.wing) · เพื่อนในห้อง (ดูจากช่องที่นั่ง)
function wingOn(f,fr){let id=0;f.gl_=f.au_=f.ht_=0;if(f===S.me){id=WG.of(f.h);f.gl_=GL.of(f.h);f.au_=AU.of(f.h);f.ht_=HT.of(f.h)}else if(f.pup){id=f.wing||0;f.gl_=f.gls||0;f.au_=f.aur||0;f.ht_=f.hat||0}else if(Net.on&&Net.room){if(!(f.wc>0)){f.wc=40;const p=Net.room.sl[f.i]?.p;const c=p&&p!==Net.myId()?Net.wearOf(p):'';f.wing=WG.read(c,f.h);f.gls=GL.read(c,f.h);f.aur=AU.read(c,f.h);f.hat=HT.read(c,f.h)}f.wc--;id=f.wing;f.gl_=f.gls;f.au_=f.aur;f.ht_=f.hat}
 if(f.au_)AU.back(g,f,f.au_,f.x,f.y,f.f,HK(f.h),f.at&&f.at.m>2,f.vx)
 if(id)WG.draw(g,f,id,f.h,fr,f.x,f.y,f.f,HK(f.h),undefined,f.vx,f.vy,f.at?f.at.t/f.at.d:0)}
function swarm(f){g.globalAlpha=1;glo(f.x,f.y-32,46,'#a874ff',.5);for(let i=0;i<11;i++){const a=T*5+i*2.3,x=f.x+Math.cos(a)*(12+i*2.4),y=f.y-32+Math.sin(a*1.4)*(10+i*2),q=.3+.7*Math.abs(Math.sin(T*18+i));for(const s of[-1,1]){g.fillStyle='#1b1436';g.beginPath();g.ellipse(x+s*5*q,y,6*q+1,7,s*.5,0,7);g.fill();g.fillStyle=i%3?'#c79bff':'#f6ecff';g.beginPath();g.ellipse(x+s*5*q,y,4.500*q+.5,5.500,s*.5,0,7);g.fill()}}}
// สถานะที่เห็นบนตัวละคร
function status(f){if(f.rt>0){g.lineWidth=4;g.strokeStyle='#5fae3c';for(const d of[-14,0,14]){g.beginPath();g.moveTo(f.x+d,f.y+2);g.quadraticCurveTo(f.x+d*1.7,f.y-14,f.x+d*.3,f.y-24);g.stroke()}}if(f.fe>0){g.font='600 18px Mitr';g.textAlign='center';g.fillStyle='#c9b3ff';g.fillText('!!',f.x,f.y-70)}if(f.hst>0){for(let i=0;i<4;i++){const s=T*11+i*1.7,y=f.y-6-i*17;for(const[w,c]of[[4,'#5fe3d0'],[1.6,'#ffffff']]){g.strokeStyle=c;g.lineWidth=w;g.globalAlpha=.85;g.beginPath();g.ellipse(f.x,y,26-i*2,7,0,s,s+2.6);g.stroke()}}g.globalAlpha=1}if(f.th>0){const X=f.x,Y=f.y-34,hx=(r,k)=>{g.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6;g.lineTo(X+Math.cos(a)*r*.86,Y+Math.sin(a)*r)}g.closePath()};g.save();const G=g.createRadialGradient(X,Y,14,X,Y,50);G.addColorStop(0,'#c06bff08');G.addColorStop(1,'#c06bff70');g.fillStyle=G;hx(50);g.fill();g.lineJoin='round';for(const[w,c]of[[6,'#1b1436aa'],[3.4,'#c77bff'],[1.2,'#fff']]){g.strokeStyle=c;g.lineWidth=w;hx(50);g.stroke()}g.globalAlpha=.5+.3*Math.sin(T*5);g.strokeStyle='#f0d4ff';g.lineWidth=1.5;g.beginPath();g.moveTo(X-30,Y-12);g.lineTo(X-12,Y-34);g.moveTo(X-32,Y);g.lineTo(X-4,Y-34);g.stroke();g.restore()}
 if(f.ar>0){g.save();g.lineJoin='round';for(let i=0;i<4;i++){const a=T*2.2+i*Math.PI/2,z=Math.sin(a),x=f.x+Math.cos(a)*36,y=f.y-26+z*9;g.globalAlpha=z<0?.55:1;const k=.8+.2*z;g.beginPath();g.moveTo(x,y-13*k);g.lineTo(x+9*k,y-8*k);g.lineTo(x+8*k,y+4*k);g.lineTo(x,y+13*k);g.lineTo(x-8*k,y+4*k);g.lineTo(x-9*k,y-8*k);g.closePath();g.fillStyle='#8d4be0';g.fill();g.strokeStyle='#1b1436';g.lineWidth=2;g.stroke();g.fillStyle='#e6c4ff';g.beginPath();g.moveTo(x-1,y-9*k);g.lineTo(x-6*k,y-6*k);g.lineTo(x-5*k,y+2*k);g.lineTo(x-1,y+8*k);g.fill()}g.restore()}
 if(f.cn>0){const X=f.x+f.f*26,Y=f.y+2;g.globalAlpha=.95;g.lineJoin='round';const wall=(p)=>{g.beginPath();g.moveTo(X-13-p,Y+p*.3);g.lineTo(X-13-p,Y-66-p);for(const[a,b]of[[-13-p,-5+p],[0,0],[5-p,13+p]]){if(a||b){g.lineTo(X+a,Y-66-p);g.lineTo(X+a,Y-76-p);g.lineTo(X+b,Y-76-p);g.lineTo(X+b,Y-66-p)}}g.lineTo(X+13+p,Y+p*.3);g.closePath()};g.fillStyle='#1b1436';wall(3);g.fill();const G=g.createLinearGradient(X-13,0,X+13,0);G.addColorStop(0,'#fff0b8');G.addColorStop(.5,'#ffc845');G.addColorStop(1,'#b8791c');g.fillStyle=G;wall(0);g.fill();g.strokeStyle='#8a5a14';g.lineWidth=2;for(let i=1;i<4;i++){g.beginPath();g.moveTo(X-12,Y-i*17);g.lineTo(X+12,Y-i*17);g.stroke()}g.fillStyle='#fff6dc';g.strokeStyle='#1b1436';g.beginPath();g.arc(X,Y-42,8.5,0,7);g.fill();g.stroke();g.beginPath();g.moveTo(X,Y-47);g.lineTo(X,Y-42);g.lineTo(X+4,Y-40);g.stroke();g.globalAlpha=1;ring2(f.x,f.y-30,42,46,'#ffe9a8',2+Math.sin(T*18),.8)}
 if(f.bell)ring2(f.x,f.y-30,30,37,'#ffd88a',2,.8);if(f.slow>0){g.fillStyle='#9fd8ff';for(let i=0;i<3;i++)g.fillRect(f.x-14+i*12,f.y-2-((T*20+i*9)%12),5,3)}
 if(f.sl){g.fillStyle='#dfe4ff';g.font='600 14px Mitr';g.textAlign='center';g.fillText('z z',f.x+20,f.y-66-Math.sin(T*3)*4)}if(f.br>0){g.strokeStyle='#ff8d48';g.lineWidth=2.5;g.beginPath();g.moveTo(f.x-8,f.y-48);g.lineTo(f.x,f.y-38);g.lineTo(f.x-6,f.y-30);g.lineTo(f.x+4,f.y-20);g.stroke()}
 if(f.lk&&f.lk.o){const o=f.lk.o;for(const[w,c]of[[6,'#1b143677'],[3.500,'#ff9fb8'],[1.5,'#fff']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(f.x,f.y-34);g.quadraticCurveTo((f.x+o.x)/2,Math.min(f.y,o.y)-70+Math.sin(T*5)*8,o.x,o.y-34);g.stroke()}}
 if(f.dm){const t=f.dm.t===undefined?1:f.dm.t;g.save();g.translate(f.x,f.y-84);glo(0,0,24,'#9b7bff',.8);g.strokeStyle='#1b1436';g.lineWidth=7;g.beginPath();g.arc(0,0,11,0,7);g.stroke();g.strokeStyle='#c9b3ff';g.lineWidth=4;g.beginPath();g.arc(0,0,11,-1.57,-1.57+6.28*Math.min(1,t/3));g.stroke();g.restore()}}
function star(x,y,r,n,a,c){g.fillStyle=c;g.beginPath();for(let i=0;i<n*2;i++){const q=a+i*Math.PI/n,R=i%2?r*.36:r;g.lineTo(x+Math.cos(q)*R,y+Math.sin(q)*R)}g.fill()}
const LOOK={far:'#c98fc4',haze:'#c58cc8',tone:[['#ffc9b4','#a582c8',.66],['#ffcdb4','#bd8ccf',.62],['#ffd0b4','#d59ccb',.58],['#ffd3c4','#e79ad0',.9]]}
function dusk(L=LOOK.tone){const tone=(c,top,bot,a)=>{const k=World.mk(c.width,c.height),q=k.getContext('2d');q.drawImage(c,0,0);const G=q.createLinearGradient(0,0,0,c.height);G.addColorStop(0,top);G.addColorStop(1,bot);q.globalCompositeOperation='multiply';q.globalAlpha=a;q.fillStyle=G;q.fillRect(0,0,c.width,c.height);q.globalAlpha=1;q.globalCompositeOperation='destination-in';q.drawImage(c,0,0);return k}
 art.ground=tone(art.ground,...L[0]);art.isle=art.isle.map(c=>c&&tone(c,...L[1]));const M=new Map;art.decor.forEach(d=>{if(!M.has(d[0]))M.set(d[0],tone(d[0],...L[2]));d[0]=M.get(d[0])});art.clouds=art.clouds.map(c=>tone(c,...L[3]))}
function draw(){const w=cv.width,h=cv.height;Z=w/VW;const sh=calm?0:S.shake,ov=VW*(asp<1?.1:.17),cx=(VW>W?(W-VW)/2:clamp(cam.x-VW/2,-ov,Math.max(0,W-VW)+ov))+vr(-sh,sh)*.5,cy0=Math.min(-260,World.TOP-330),cy=clamp(cam.y-VH*(asp<1?.42:.52),cy0,Math.max(-260,700-VH*(asp<1?.56:.76)))+vr(-sh,sh)*.5
 g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=true;const fi=IM.far,fH=fi.height,fs=Math.max(h*.94/fH,w*1.12/fi.width),fw=fi.width*fs;g.fillStyle=LOOK.far;g.fillRect(0,0,w,h);g.drawImage(IM.far,-(fw-w)*clamp(cx/Math.max(1,W-VW),0,1),-Math.max(0,fH*fs-h*.94)*clamp((cy-cy0)/(240-cy0),0,1),fw,fH*fs)
 const hz=g.createLinearGradient(0,h*.45,0,h);hz.addColorStop(0,LOOK.haze+'00');hz.addColorStop(1,LOOK.haze+'e0');g.fillStyle=hz;g.fillRect(0,h*.45,w,h*.55)
 g.setTransform(Z,0,0,Z,-cx*Z,-cy*Z);g.imageSmoothingEnabled=Z<1
 if(LOOK.sc)LOOK.sc(g,T,cx,cy,VW,VH,Z);else{const on=(x,q)=>x<cx+VW&&x+q>cx;g.globalAlpha=.8;art.clouds.forEach((c,i)=>{for(let k=0;k<4;k++){const x=(i*310+k*620+T*(calm?0:6+i*2))%(W+400)-300;if(on(x,c.width))g.drawImage(c,x,560+i*24+k*9)}});g.globalAlpha=1
 for(const[im,x,y,gr]of art.decor)if(gr&&on(x,im.width))g.drawImage(im,x,y)
 g.drawImage(art.ground,0,art.gy);if(cx<0||cx+VW>W){g.save();g.scale(-1,1);if(cx<0)g.drawImage(art.ground,0,0,400,art.ground.height,-.5,art.gy,400,art.ground.height);else g.drawImage(art.ground,art.ground.width-400,0,400,art.ground.height,-W-399.5,art.gy,400,art.ground.height);g.restore()}surf.forEach((s,i)=>{if(!s.ground&&on(s.x,s.w))g.drawImage(art.isle[i],s.x,s.y-4)});for(const[im,x,y,gr]of art.decor)if(!gr&&on(x,im.width))g.drawImage(im,x,y)
 const gb=art.gy+art.ground.height;if(cy+VH>gb-70){const G=g.createLinearGradient(0,gb-70,0,gb);G.addColorStop(0,'#3a2a5000');G.addColorStop(1,'#3a2a50');g.fillStyle=G;g.fillRect(cx,gb-70,VW,70);g.fillStyle='#3a2a50';g.fillRect(cx,gb-1,VW,cy+VH-gb+2)}}
 if(S.mp)S.mp.back(g,T);else for(const t of[0,1]){const x=t?W-46:46,y=groundY(x);g.globalAlpha=.75;const L=g.createLinearGradient(0,y-150,0,y);L.addColorStop(0,TC[t]+'00');L.addColorStop(1,TC[t]);g.fillStyle=L;g.fillRect(x-34,y-150,68,150);g.globalAlpha=1}
 mapFx();VFX.back(g);window.SK2&&S.mp&&SK2.draw(g,cv,cx,cy,VW,VH,true,VFX.q>.7)
 for(const b of S.ents)if(b.k>4&&b.k<15||b.k===22)ent(b)
 for(const b of S.orbs){const y=b.y-30+Math.sin(b.t*3)*4,c=b.k?'#ffb52e':'#34d17f',L=g.createRadialGradient(b.x,y,2,b.x,y,38);L.addColorStop(0,c);L.addColorStop(1,c+'00');g.fillStyle=L;g.fillRect(b.x-38,y-38,76,76);g.fillStyle='#1b1436';g.beginPath();g.arc(b.x,y,14,0,7);g.fill();g.fillStyle=c;g.beginPath();g.arc(b.x,y,12,0,7);g.fill();if(b.k)star(b.x,y,8,4,b.t*2,'#fff');else{g.fillStyle='#fff';g.fillRect(b.x-2,y-7,4,14);g.fillRect(b.x-7,y-2,14,4)}}
 const fxs=front=>{for(const f of S.F){const A=f.at;if(!A||A.m===9||f.dead||f.sw>0||f.hide>0&&f.team!==S.me?.team)continue;const sk=A.m>2,o=sk?{x:f.x+f.f*52,y:f.y}:A.o,q=Math.min(1,A.t/A.d);g.save();g.globalAlpha=f===S.me?1:.8;try{retroFX(g,f.d.n,A.m===5?3:A.m,q,f.x,f.y,o.x,o.y-34,sk?.3:.4,sk?f.f<0:o.x<f.x,front)}catch(e){}g.restore()}}
 const u=clamp((innerWidth>1000?1.2:1)*dpr/Z,.7,2.2),floor=f=>f.s>=0?f.y+1:surf.reduce((a,s,i)=>!s.ground&&inX(i,f.x)&&s.y>=f.y&&s.y<a?s.y:a,groundY(f.x))
 // คนที่ล้ม: เงาจางพร้อมเลขนับเกิดใหม่
 for(const f of S.F)if(f.dead&&f.mob==null&&f.down){const y=floor(f);g.globalAlpha=.4;sprite(IM['h'+f.h],0,f.x,y,f.f);g.globalAlpha=1;g.strokeStyle='#1b1436';g.lineWidth=7;g.beginPath();g.arc(f.x,y-34,22,0,7);g.stroke();g.strokeStyle='#9dffb0';g.lineWidth=4;g.beginPath();g.arc(f.x,y-34,22,-1.57,-1.57+6.283*Math.min(1,f.rv/3));g.stroke();g.fillStyle='#9dffb0';g.font='20px "Lilita One",Mitr';g.textAlign='center';g.fillText('✚',f.x,y-27)}else if(f.dead&&f.mob==null){const y=floor(f);g.globalAlpha=.32;sprite(IM['h'+f.h],0,f.x,y,f.f);g.globalAlpha=.85;g.strokeStyle='#fff6e0';g.lineWidth=1.5;g.beginPath();g.ellipse(f.x,y-30,27,39,0,0,7);g.stroke();g.globalAlpha=1;g.fillStyle='#1b1436';g.strokeStyle='#ffcf5c';g.lineWidth=2;g.beginPath();g.arc(f.x,y-28,13,0,7);g.fill();g.stroke();g.fillStyle='#ffcf5c';g.font='17px "Lilita One",Mitr';g.textAlign='center';g.fillText(''+Math.ceil(f.dead),f.x,y-22)}
 if(S.mp)S.mp.ghosts(g,u,T);fxs(false);const ord=S.F.filter(f=>!f.dead).sort((a,b)=>(a===S.me)-(b===S.me)||(a.at?1:0)-(b.at?1:0))
 if(window.MH)for(const f of S.F)if(f.dead&&f.mob!=null)MH.dead(g,f,f.y+1,T)
 window.MH?.pre?.(g,S.F,T)
 for(const f of ord){if(f.mob!=null){drawMon(f,floor(f));continue}const k='h'+f.h,fr=frm(f);g.fillStyle=TC[f.team]+'55';g.strokeStyle=f===S.me?'#ffcf5c':TC[f.team];g.lineWidth=f===S.me?3:2;g.beginPath();g.ellipse(f.x,floor(f),27,7,0,0,7);g.fill();g.stroke();const gh=f.hide>0?f.team===S.me?.team?.45:.07:1;g.globalAlpha=gh*(f.inv>0?.55+.3*Math.sin(T*24):1);if(f.sw>0){swarm(f);g.globalAlpha=1;continue}if(f.fo?.dd||f.dd){for(let i=1;i<4;i++){g.globalAlpha=gh*(.34-i*.08);sprite(IM[k+'f'],fr,f.x-f.f*i*17,f.y,f.f)}g.globalAlpha=gh}if(gh<.1){sprite(IM[k],fr,f.x,f.y,f.f);g.globalAlpha=1;continue}
  if(f.buff>0){g.globalAlpha=.3;sprite(IM[k+'w'],fr,f.x,f.y,f.f,1.12,1.08);g.globalAlpha=1}
  wingOn(f,fr);sprite(IM[k],fr,f.x,f.y,f.f);if(f.gl_)GL.draw(g,f.gl_,f.h,fr,f.x,f.y,f.f,HK(f.h));if(f.ht_)HT.draw(g,f.ht_,f.h,fr,f.x,f.y,f.f,HK(f.h));if(f.au_)AU.front(g,f,f.au_,f.x,f.y,HK(f.h));if(f.hit>.05){const q=g.globalAlpha;g.globalAlpha=q*.5;sprite(IM[k+'w'],fr,f.x,f.y,f.f);g.globalAlpha=q}if(f.fz>0){g.globalAlpha=.6;sprite(IM[k+'f'],fr,f.x,f.y,f.f);g.globalAlpha=.75;g.strokeStyle='#e9fdff';g.lineWidth=2;g.strokeRect(f.x-25,f.y-64,50,66);g.fillStyle='#8fe9ff44';g.fillRect(f.x-25,f.y-64,50,66)}g.globalAlpha=1
  if(f.st>0)for(let i=0;i<3;i++){const a=T*6+i*2.1;star(f.x+Math.cos(a)*20,f.y-70+Math.sin(a)*5,6,5,a,'#ffdf44')}
  if(f.sh>0){g.strokeStyle='#8feaff';g.globalAlpha=.35+.35*Math.min(1,f.sh/(f.full*.2));g.lineWidth=2.5;g.beginPath();g.ellipse(f.x,f.y-31,32,39,0,0,7);g.stroke();g.globalAlpha=1}
  status(f)
  if(f.rl>0&&!f.dead&&f.mob==null&&!(f.hide>0&&f.team!==S.me?.team)){const y=floor(f),q=1-f.rl/(f.rm||1);g.lineWidth=5;g.strokeStyle='#1b1436';g.beginPath();g.ellipse(f.x,y,33,10,0,0,7);g.stroke();g.lineWidth=3;g.strokeStyle='#5fe9ff';g.beginPath();g.ellipse(f.x,y,33,10,0,-Math.PI/2,-Math.PI/2+Math.PI*2*q);g.stroke()}
  if(f.dots.length){g.fillStyle=f.dots[0].c;for(let i=0;i<4;i++)g.fillRect(f.x-16+i*10,f.y-12-((T*50+i*17)%46),3,4)}}
 for(const b of S.ents)if(b.k<40&&(b.k<5||b.k>14&&b.k!==22)&&!VFX.ent(b)&&b.k!==15)ent(b)
 for(const b of S.ents){if(b.k===41&&b.t<.36){const p=Math.min(1,b.t/.34),M=[2,5,9,10].indexOf(b.by.h),c=['#ffe9b8','#d9b8ff','#c79bff','#ffb347'][M<0?3:M],x=b.x-150*(1-p)*(b.by.f||1),y=b.y-360*(1-p)-14;for(let i=1;i<6;i++)glo(x-(b.by.f||1)*-i*14*(1-p*.3),y-i*26,16-i*2,c,.45-i*.07);glo(x,y,26,c,.95);glo(x,y,12,'#ffffff',1)}
  if(b.k===50){const a=1-b.t/b.l;g.save();g.translate(b.x,b.y-32);g.scale(b.f||1,1);g.globalAlpha=a*.85;g.lineJoin='round';for(const[w,c]of[[8,'#1b1436'],[4,'#ffc845']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(-4,-42);g.quadraticCurveTo(40,-38,46,0);g.quadraticCurveTo(40,34,-4,36);g.stroke();for(const q of[-20,0,18]){g.beginPath();g.moveTo(8,q);g.lineTo(43-Math.abs(q)*.18,q);g.stroke()}}g.globalAlpha=a*.3;g.fillStyle='#ffe38a';g.beginPath();g.moveTo(-4,-42);g.quadraticCurveTo(40,-38,46,0);g.quadraticCurveTo(40,34,-4,36);g.fill();g.restore();g.globalAlpha=1}
  if(b.k===47){const a=Math.min(1,(b.l-b.t)*4),dy=Math.max(0,1-b.t/.18)*-160;g.save();g.translate(b.x,b.y+dy);g.globalAlpha=a*.85;g.fillStyle='#ffd05c55';g.strokeStyle='#ffe38a';g.lineWidth=4;g.beginPath();g.moveTo(-34,0);g.quadraticCurveTo(-34,-70,0,-76);g.quadraticCurveTo(34,-70,34,0);g.closePath();g.fill();g.stroke();g.fillStyle='#ffe38a';g.fillRect(-40,-4,80,7);g.beginPath();g.arc(0,-80,6,0,7);g.fill();g.restore();g.globalAlpha=1}
  if(b.k===49){const p=b.t/b.l,r=b.r*(.45+.55*p);g.globalAlpha=.25+.45*p;g.fillStyle='#2a0f3a';g.beginPath();g.ellipse(b.x,b.y,r,r*.18,0,0,7);g.fill();g.strokeStyle='#c45cff';g.lineWidth=3;g.setLineDash([10,8]);g.beginPath();g.ellipse(b.x,b.y,b.r,b.r*.18,0,0,7);g.stroke();g.setLineDash([]);g.globalAlpha=1}
  if(b.k===44){const a=1-b.t/b.l,dx=b.x2-b.x,L=Math.abs(dx)||1,d=Math.sign(dx)||1;g.save();g.globalCompositeOperation='lighter';for(const[w,c,al]of(b.c?[[26,'#ff3f9e',.35],[14,'#ff9fd6',.6],[5,'#fff0fa',.95]]:[[26,'#ff6a1f',.35],[14,'#ffb347',.6],[5,'#fff3c0',.95]])){const gr=g.createLinearGradient(b.x,0,b.x2,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,c);g.globalAlpha=a*al;g.strokeStyle=gr;g.lineWidth=w*a+1;g.lineCap='round';g.beginPath();g.moveTo(b.x,b.y);g.lineTo(b.x2,b.y2);g.stroke()}g.globalAlpha=a*.55;g.fillStyle='#ff8fd0';g.beginPath();g.ellipse((b.x+b.x2)/2,b.y2+30,L/2+20,5,0,0,7);g.fill();for(let i=0;i<6;i++){g.globalAlpha=a*.8;g.fillStyle=i%2?'#ffd05c':'#ff7ac8';g.fillRect(b.x+dx*Math.random(),b.y-18+Math.random()*36,10+Math.random()*24,2)}g.restore();g.globalAlpha=1}
  if(b.k===40){const a=Math.min(1,(b.l-b.t)*4);for(let i=0;i<3;i++){g.globalAlpha=a*(.85-i*.25);g.strokeStyle=i?'#ffe3b0':'#fff7e0';g.lineWidth=5-i;g.beginPath();g.ellipse(b.x-Math.sign(b.vx)*i*16,b.y-34,16+i*6,40+i*8,0,Math.sign(b.vx)>0?-1.2:1.95,Math.sign(b.vx)>0?1.2:4.35);g.stroke()}g.globalAlpha=1}}
 fxs(true);window.SK2&&S.mp&&SK2.draw(g,cv,cx,cy,VW,VH,false,VFX.q>.7);VFX.front(g)
 for(const r of S.rings){const t=r.t/r.l;g.globalAlpha=1-t;g.strokeStyle=r.c;g.lineWidth=5*(1-t)+1;g.beginPath();g.ellipse(r.x,r.y,r.r*t+4,(r.r*t+4)*(r.e?.25:1),0,0,7);g.stroke()}
 for(const p of S.parts){g.globalAlpha=1-p.t/p.l;g.fillStyle=p.c;g.fillRect(p.x-p.s/2,p.y-p.s/2,p.s,p.s)}g.globalAlpha=1
 // ป้ายชื่อ: กรอบสีทีม เส้นโยงลงหัว ไม่ให้ทับกัน
 g.textAlign='center';g.lineJoin='round';const pw=60*u,ph=26*u,seen=[]
 if(S.mp)S.mp.plates(g,u,cx,VW,VH,T);const L=S.F.filter(f=>f.mob==null&&f.x>cx-30&&f.x<cx+VW+30&&!(f.hide>0&&f.team!==S.me?.team)).sort((a,b)=>(b===S.me)-(a===S.me)||a.x-b.x)
 for(const f of L){const hy=(f.dead?floor(f):f.y)-72-(f.dead?0:HT.LIFT[f.ht_||0]),X=clamp(f.x,cx+pw/2+3*u,cx+VW-pw/2-3*u);let y=hy-ph-3*u,go=1;for(let k=0;k<9&&go;k++){go=0;for(const o of seen)if(Math.abs(o.x-X)<pw+3*u&&Math.abs(o.y-y)<ph+3*u){y=o.y-ph-3.2*u;go=1}}f.ly=f.ly===undefined||Math.abs(f.ly-y)>160?y:lerp(f.ly,y,.22);seen.push({x:X,y});f.lx=X;f.hy=hy}
 for(const f of L)if(f.hy-f.ly-ph>7*u){g.strokeStyle=TC[f.team];g.lineWidth=2*u;g.globalAlpha=.8;g.beginPath();g.moveTo(f.lx,f.ly+ph);g.lineTo(f.x,f.hy+2);g.stroke();g.globalAlpha=1}
 for(const f of[...L].reverse()){const x=f.lx-pw/2,y=f.ly;g.globalAlpha=f.dead?.75:1;g.fillStyle='#1b1436ee';g.strokeStyle=f===S.me?'#ffcf5c':TC[f.team];g.lineWidth=1.8*u;g.beginPath();g.roundRect(x,y,pw,ph,6*u);g.fill();g.stroke();const nm=f.nick||f.d.name;g.font=`${(f.nick?11.5:12.5)*u}px "Lilita One",Mitr`;g.fillStyle=f===S.me?'#ffcf5c':f.nick?'#9af0c9':'#fff6e0';g.fillText(nm,f.lx,y+13*u,pw-8*u);const bx=x+5*u,by=y+16.500*u,bw=pw-10*u,bh=5.5*u,q=f.dead?1-f.dead/4:Math.max(0,f.hp/f.full);g.fillStyle='#0b0722';g.beginPath();g.roundRect(bx,by,bw,bh,2.5*u);g.fill();if(q>.02){g.fillStyle=f.dead?'#ffcf5c':TC[f.team];g.beginPath();g.roundRect(bx,by,bw*q,bh,2.5*u);g.fill()}if(f.sh>0){g.fillStyle='#d8f8ff';g.fillRect(bx,by,bw*Math.min(1,f.sh/f.full),bh*.4)}g.globalAlpha=1}
 LOOK.fr?.(g,T,cx,cy,VW,VH);
 for(const n of S.nums){const t=n.t;g.globalAlpha=Math.min(1,((n.say?1.2:.85)-t)*4);const y=n.y-(n.say?18:30)*Math.min(1,t*2.3);if(n.say){if(!n.mine)g.globalAlpha*=.8;g.font=`600 ${(n.mine?15.5:10.5)*u}px Mitr`;g.strokeStyle='#140d2b';g.lineWidth=5*u;g.strokeText(n.v,n.x,y-28*u);g.fillStyle=n.col;g.fillText(n.v,n.x,y-28*u);continue}
  const s=(n.big?25:n.c===3?13:17)*u*(t<.1?1.4-t*4:1)*(n.mine?1.08:.72),C=[['#fff0a8','#ff4b3a'],['#e2f7ff','#2d8cf0'],0,['#f5ffb8','#9ed12a'],['#e0ffe9','#2fc46d'],['#f0fdff','#4cc5e8']][n.c];g.font=`${s}px "Lilita One",Mitr`;const G=g.createLinearGradient(0,y-s*.75,0,y);G.addColorStop(0,C[0]);G.addColorStop(1,C[1]);g.strokeStyle='#1b1030';g.lineWidth=5*u;g.strokeText(n.v,n.x,y);g.fillStyle=G;g.fillText(n.v,n.x,y)}g.globalAlpha=1;g.setTransform(1,0,0,1,0,0);VFX.overlay(g,w,h)}

// ---- วนลูป ----
let last=0,acc=0,ut=0
function loop(n){requestAnimationFrame(loop);const raw=(n-last)/1000,dt=Math.min(.1,raw);last=n;if(document.hidden)return;Net.tick(dt)
 if(scr==='hud'){if(!hold){T+=dt;acc+=dt;while(acc>=1/60){if(S.remote)Net.step(1/60);else Game.step(1/60);acc-=1/60}if(scr!=='hud')return;for(const a of[S.nums,S.parts,S.rings])for(const o of a)o.t+=dt;for(const p of S.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=170*dt}S.nums=S.nums.filter(n=>n.t<(n.say?1.2:.85));S.parts=S.parts.filter(p=>p.t<p.l);S.rings=S.rings.filter(r=>r.t<r.l);S.shake=Math.max(0,S.shake-dt*22);if(S.phase==='end')S.F.forEach(f=>f.t+=dt);ut+=dt;if(ut>.07){ut=0;hud()}camera(dt);VFX.tick(dt,raw)}draw();return}
 if(hold)return;if(scr==='team'){const o=Math.ceil(left);if(opn<0)left-=dt;const l=Math.max(0,Math.ceil(left));tx($('#clk span'),mmss(l));$('#clk').classList.toggle('hot',l<=5);if(l<=5&&l!==o)beep('tick',.4);if(left<=0){for(const h of[11,3,0,2,4,1,12])if(team.length<5&&!team.includes(h))team.push(h);if(!team.includes(me))me=team[0];save();show('find')}}
 if(scr==='find')finding(dt);if(scr==='vs'){vsT-=dt;if(vsT<=0&&vsT+dt>0)fight()}}

// ---- โหลด ----
const tint=(im,c)=>{const k=World.mk(im.width,im.height),q=k.getContext('2d');q.drawImage(im,0,0);q.globalCompositeOperation='source-in';q.fillStyle=c;q.fillRect(0,0,k.width,k.height);return k}
let got=0;const HDB={14:'body-15-voss-hd.webp?v=1',13:'body-14-senna-hd.webp?v=1',12:'body-13-pico-hd.webp?v=1',10:'body-11-ashen-hd.webp?v=1',8:'body-09-roux-hd.webp?v=1',7:'body-08-nima-hd.webp?v=1',6:'body-07-bron-hd.webp?v=1',0:'body-01-kiran-garden.webp?v=2',2:'body-03-oren-hd.webp?v=1',3:'body-04-lumi-hd.webp?v=1',4:'body-05-tev-hd.webp?v=1',5:'body-06-veyra-hd.webp?v=1',1:'body-02-mava-hd.webp?v=1',11:'body-12-tala-hd.webp?v=1',9:'body-10-sile-hd.webp?v=2'},L=[...HERO.map(h=>['h'+h.n,'../assets/heroes/'+(HDB[h.n]||'body-'+String(h.n+1).padStart(2,'0')+'-'+h.id+'.png')]),['far','pvp/far.webp'],['m','../assets/monsters/retro-v2.png'],['b','../assets/monsters/boss/retro-hd.png'],['_1','pvp/bg.webp'],['_2','pvp/faces.webp?v=2'],['_3','pvp/icons.webp'],['_4','pvp/busts.webp?v=2']],tot=L.length+SF.length,tick=()=>{got++;tx($('#ld span'),'กำลังโหลด '+Math.round(got/tot*100)+'%')}
SF.forEach(n=>sfile(n,(n,b)=>{raw[n]=b;if(AC)AC.decodeAudioData(b.slice(0)).then(b=>buf[n]=b).catch(()=>{})}).catch(()=>{}).finally(tick))
Promise.all(L.map(([k,u])=>new Promise(r=>{const i=new Image;i.onload=()=>{IM[k]=i;if(k[0]==='h'){IM[k+'w']=lite(i,'#fff');IM[k+'f']=lite(i,'#8fe9ff')}tick();r()};i.onerror=()=>{tick();r()};i.src=u}))).then(()=>{art=World.build();dusk();coPrep();$('#ld').hidden=true;if(MAPM){S.ready=1;S.hook.boot?.()}else show('co');last=performance.now();requestAnimationFrame(loop)})
// ---- ห้องเล่นกับเพื่อน ----
Net.nick=typeof sv.nick==='string'?sv.nick.slice(0,24):'';$('#nk').value=Net.nick;$('#nk').onchange=e=>{e.target.value=Net.setNick(e.target.value);save();drawRoom()}
$('#fr').onclick=()=>{audio();beep('go',.4);show('room')};$('#rb_').onclick=()=>{beep('tick',.4);if(Net.role)Net.leave();else show('team')}
let note='';const say=t=>{note=t;drawRoom()}
function slotHtml(r,i,mineP){const x=r.sl[i],you=x.p&&x.p===mineP;return`<button class="sr t${i/5|0} ${you?'me':''}" data-s="${i}" ${x.p?'disabled':''} aria-label="${x.p?'':'ย้ายมาช่องนี้ '}${HERO[x.h].name}">${fc(x.h)}<span><b class="n">${HERO[x.h].name}</b><small data-p="${i}"></small></span>${ic(HERO[x.h].role)}</button>`}
function drawRoom(){const b=$('#fr');b.disabled=Net.state==='off'||team.length<5;tx(b.querySelector('span'),'เล่นกับเพื่อน');if(scr!=='room')return;const r=Net.room,inr=!!r&&Net.role,me_=Net.myId();$('#rl_').hidden=!!inr;$('#rm').hidden=!inr;$('#rstart').hidden=$('#rbal').hidden=Net.role!=='host';{const v=$('#ivb');if(v)v.hidden=Net.role!=='host';const w=$('#ivn');if(w)w.hidden=Net.role!=='guest'}
 if(!inr){const L=Net.rooms(),ok=Net.state==='ok';tx($('#rst'),note||(Net.state==='off'?'เชื่อมต่อเซิร์ฟเวอร์ห้องไม่ได้ ลองใหม่อีกครั้ง':Net.state==='ok'?(L.length?'เลือกห้องที่จะเข้า หรือสร้างใหม่':'ยังไม่มีห้อง กดสร้างห้องแล้วรอเพื่อนเข้ามา'):'กำลังเชื่อมต่อ…'));if(Net.jc&&!note)tx($('#rst'),Net.state==='ok'?'กำลังหาห้องของเพื่อน… ให้เพื่อนเปิดหน้าห้องค้างไว้':'กำลังเชื่อมต่อ…');$('#mk').disabled=!ok;const n=Math.max(0,Net.peers().length-1);$('#inv').hidden=L.length>0;tx($('#onl'),ok?(n?'เพื่อนที่เปิดหน้านี้อยู่ '+n+' คน':'ยังไม่มีเพื่อนเปิดหน้านี้'):'')
  const K=$('#rls');K.replaceChildren(...L.map(x=>{const e=document.createElement('button');e.className='bx rj';const h=x.r.sl.filter(s=>s.p).length,a=document.createElement('span'),c=document.createElement('small');a.textContent='ห้องของ '+x.name;c.textContent=(x.r.st==='lobby'?'รอเริ่ม':'กำลังสู้')+' · '+h+'/10 คน';e.append(a,c);e.disabled=h>=10||!ok;e.onclick=()=>{beep('go',.5);note='';Net.join(x.p);drawRoom()};return e}));return}
 const sig=JSON.stringify(r.sl)+me_+Net.role;if(drawRoom.k!==sig){drawRoom.k=sig;const foc=document.activeElement?.dataset?.s;for(const t of[0,1])$('#rt'+t).innerHTML=[0,1,2,3,4].map(i=>slotHtml(r,t*5+i,me_)).join('');const my=r.sl.find(x=>x.p===me_)?.h;{const q=my??0;$('#rhi').innerHTML=`<span>${HERO[q].name} · ${RN[HERO[q].role]}</span>${[0,1,2].map(i=>si(q,i)).join('')}<b>ดูสกิล</b>`}$('#rh_').innerHTML=ORD.map(h=>{const o=r.sl.find(x=>x.h===h),tk=o&&o.p&&o.p!==me_;return`<button data-h="${h}" class="${h===my?'on':''}" ${tk?'disabled':''} aria-label="${HERO[h].name}">${fc(h)}</button>`}).join('');if(foc)$(`.sr[data-s="${foc}"]`)?.focus()}
 for(const e of $$('#rm small[data-p]')){const x=r.sl[+e.dataset.p];tx(e,x.p?(x.p===me_?'คุณ · ':'')+Net.nameOf(x.p):'AI');e.classList.toggle('h',!!x.p)}
 const n=r.sl.filter(x=>x.p).length;tx($('#rinfo'),Net.role==='host'?(n>1?n+' คนพร้อมแล้ว ช่องที่เหลือ AI เล่น':'รอเพื่อนเข้าห้อง หรือเริ่มกับ AI ก่อนก็ได้'):Net.slot<0?'กำลังเข้าห้อง…':r.st==='lobby'?'รอเจ้าของห้องกดเริ่ม':'ศึกกำลังเดินอยู่');$('#rstart').disabled=$('#rbal').disabled=r.st!=='lobby';const[o]=pct(r.sl.slice(0,5).map(x=>x.h),r.sl.slice(5).map(x=>x.h));$('#odd').style.setProperty('--o',o+'%');tx($('#odd span'),(Math.abs(o-50)<6?'สูสีมาก ':Math.abs(o-50)<13?'ค่อนข้างสูสี ':'ไม่สมดุล ')+o+' : '+(100-o))}
$('#rbal').onclick=()=>{beep('tick',.5);Net.balance()}
$('#mk').onclick=()=>{note='';beep('go',.5);Net.open();drawRoom()};$('#rstart').onclick=()=>{beep('go',.5);Net.start()}
$('#rm').onclick=e=>{const s=e.target.closest('.sr'),h=e.target.closest('#rh_ button');if(s&&!s.disabled){beep('tick',.4);Net.ask(+s.dataset.s,-1)}if(h&&!h.disabled){beep('tick',.4);Net.ask(-1,+h.dataset.h)}drawRoom()}
const netVs=(sl,slot)=>{menu(false);vsShow(sl.slice(0,5).map(x=>x.h),sl.slice(5).map(x=>x.h),slot,sl.map(x=>x.p?Net.nameOf(x.p):''))}
if(!MAPM)Net.init();VFX.set(vq,calm)
window.PVP={S,Game,setTeam(h){team=[h,...[0,3,2,4,12,11,1].filter(x=>x!==h)].slice(0,5);me=h;foe=Game.rival(team)},drawRoom,netVs,netFight:()=>enter(),netLobby(){Net.lobby();if(scr==='hud'||scr==='vs'){menu(false);show('room')}else drawRoom()},netLeft(f,msg){S.phase='idle';menu(false);note=msg||'';show('room')},team:()=>team,me:()=>me,Game,show,fight,versus,result,get scr(){return scr}}

// ======== โหมดลองสกิล: เลือกฮีโร่ ยืนตีหุ่น 3 ตัว ไม่ตาย คูลดาวน์ไว ========
const TRY={on:0,h:0,fast:1,move:0}
;(()=>{const st=document.createElement('style');st.textContent=`#tryp{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:#0b0820cc;font-family:Mitr,sans-serif}#tryp[hidden]{display:none}#tryp h2,#tryp p{margin:0}#tryp .tpg{display:grid}#tryp .tpg button{display:flex;flex-direction:column;align-items:center;color:#fff;font-family:inherit;cursor:pointer}#tryp .tpg .fc{position:static;margin:0}#tryb{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:40;display:flex;gap:8px;font-family:Mitr,sans-serif}#tryb[hidden]{display:none}#tryb button{padding:7px 14px;border-radius:20px;border:2px solid #ffd56b;background:#1d1640e6;color:#fff3d6;font:inherit;font-size:14px;cursor:pointer}#tryb button.off{border-color:#6b5aa8;color:#b9addf}#tryt{position:fixed;left:50%;top:92px;transform:translateX(-50%);z-index:40;padding:4px 16px;border-radius:14px;background:#1d1640d9;color:#ffd56b;font:15px Mitr,sans-serif}#tryt[hidden]{display:none}#trb{position:absolute;left:calc(960*var(--u));top:calc(20*var(--u));width:calc(400*var(--u));height:calc(120*var(--u));font-size:calc(42*var(--u))}`;document.head.append(st)
 const p=document.createElement('div');p.id='tryp';p.hidden=true;document.body.append(p)
 const b=document.createElement('div');b.id='tryb';b.hidden=true;b.innerHTML='<button data-a=h>เปลี่ยนฮีโร่</button><button data-a=f>คูลดาวน์ไว</button><button data-a=m class=off>หุ่นขยับ</button><button data-a=x>ออก</button>';document.body.append(b)
 const t=document.createElement('div');t.id='tryt';t.hidden=true;t.textContent='โหมดลองสกิล · กด A S D ใส่หุ่น';document.body.append(t)
 b.onclick=e=>{const a=e.target.dataset?.a;if(!a)return;beep('tick',.4);if(a==='h')tryPick();if(a==='f'){TRY.fast^=1;e.target.classList.toggle('off',!TRY.fast)}if(a==='m'){TRY.move^=1;e.target.classList.toggle('off',!TRY.move)}if(a==='x')tryExit()}
 const fr=$('#fr');if(fr){const tb=document.createElement('button');tb.id='trb';tb.className=fr.className;tb.innerHTML='<span>ลองสกิล</span>';fr.after(tb);tb.onclick=()=>{beep('tick',.4);tryPick()}}
 if(/[?&]try/.test(location.search))setTimeout(tryPick,1500)})()
function tryPick(){const el=$('#tryp');let pick=ORD.includes(TRY.h)?TRY.h:me;el.hidden=false;el.innerHTML=`<div class=tpb><h2>โหมดลองสกิล</h2><p>เลือกฮีโร่ แล้วลองสกิลใส่หุ่น 3 ตัว · ไม่มีใครตาย</p><div class=tpg>${ORD.map(h=>`<button data-h="${h}">${fc(h)}<b>${HERO[h].name}</b></button>`).join('')}</div><button class=go></button><button class=tpx aria-label="ปิด"></button></div>`
 const B=[...el.querySelectorAll('[data-h]')],G=el.querySelector('.go'),mark=()=>{B.forEach(b=>{const on=+b.dataset.h===pick;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});G.textContent='เริ่มลองสกิล '+HERO[pick].name};mark()
 B.forEach(x=>x.onclick=()=>{beep('tick',.4);pick=+x.dataset.h;mark()});G.onclick=()=>{beep('go',.5);el.hidden=true;tryGo(pick)};el.querySelector('.tpx').onclick=()=>{beep('tick',.4);el.hidden=true}}
function tryGo(h){audio();const o=ORD.filter(x=>x!==h);TRY.on=1;TRY.h=h;team=[h,...o.slice(0,4)];me=h;Game.setup(team,o.slice(4,9),h);const S=Game.S;S.len=1e9;S.core.t=1e9;S.phase='count';enter();show('hud');trySpot(true);$('#tryb').hidden=false;$('#tryt').hidden=false}
function tryExit(){TRY.on=0;$('#tryb').hidden=true;$('#tryt').hidden=true;S.phase='idle';show('team')}
function trySpot(all){const m=S.me;if(!m)return;const E=S.F.filter(f=>f.team!==m.team),side=m.x>W-500?-1:1;E.forEach((e,k)=>{if(k<3){if(all||e.dead){Object.assign(e,{dead:0,hp:e.full,sh:0,dots:[],st:0,fz:0,at:null,fo:null});e.x=clamp(m.x+side*(170+k*80),20,W-20);e.y=m.y-20;e.s=-1;e.vx=e.vy=0;e.f=-side}}else{e.x=W-30;e.dead=0;e.st=9}});for(const f of S.F)if(f.team===m.team&&f!==m){f.x=30;f.st=9;f.dead=0}}
setInterval(()=>{if(!TRY.on)return;if(scr!=='hud'){if(scr!=='hud'&&$('#tryp').hidden){TRY.on=0;$('#tryb').hidden=true;$('#tryt').hidden=true}return}const m=S.me;if(!m)return;S.len=S.time+599;m.hp=m.full;if(m.dead){m.dead=.01}
 if(TRY.fast)for(let i=0;i<3;i++)m.cd[i]=Math.min(m.cd[i],.6)
 for(const f of S.F)if(f!==m){if(f.team===m.team){f.st=Math.max(f.st,1);f.at=null}else{const k=S.F.filter(e=>e.team!==m.team).indexOf(f);if(k>=3){f.st=Math.max(f.st,1);f.at=null;f.x=W-30;continue}if(!TRY.move){f.st=Math.max(f.st,.4);f.at=null;f.fo=null;f.sq=null;f.ss=null;f.cd=[99,99,99]}if(f.dead)setTimeout(()=>trySpot(false),700)}}},60)


;(()=>{const st=document.createElement('style');st.textContent=`#ba .mgr{position:absolute;inset:calc(-24*var(--u));border-radius:50%;-webkit-mask:radial-gradient(closest-side,#0000 88%,#000 89%);mask:radial-gradient(closest-side,#0000 88%,#000 89%);pointer-events:none}#ba.rel .ic{opacity:.4;filter:grayscale(1)}#ba.big{border-color:#ff5a3c;box-shadow:0 0 calc(34*var(--u)) #ff7a3c}`;document.head.append(st);const k=document.querySelector('#kh');if(k)k.innerHTML+='<br>ตีปกติ ใกล้ 4 ครั้ง ไกล 3 ครั้ง · ครั้งสุดท้ายแรงพิเศษ แล้วต้องรอเติม'})();

;(()=>{const st=document.createElement('style');st.textContent=`#ivb{left:calc(1673*var(--u));top:calc(36*var(--u));width:calc(620*var(--u));height:calc(116*var(--u));font-size:calc(42*var(--u));position:absolute}#ivb[hidden],#ivn[hidden]{display:none}#ivn{position:absolute;left:calc(1743*var(--u));top:calc(50*var(--u));width:calc(550*var(--u));box-sizing:border-box;font:max(16px,calc(38*var(--u))) Mitr,sans-serif;padding:calc(12*var(--u)) calc(24*var(--u));border-radius:calc(20*var(--u));border:calc(4*var(--u)) solid #ffcf5c;background:#0f0a26;color:#fff}@media(max-aspect-ratio:1/1){#ivb{left:calc(230*var(--u));top:calc(1900*var(--u))}}#ivl{position:fixed;inset:0;z-index:70;display:grid;place-items:center;background:#0b0820cc;font-family:Mitr,sans-serif;color:#fff3d6}#ivl div{background:#1d1640;border:3px solid #6b5aa8;border-radius:20px;padding:22px;width:min(560px,90vw);display:grid;gap:12px;text-align:center}#ivl input{font:16px monospace;padding:12px;border-radius:10px;border:2px solid #6b5aa8;background:#0f0a26;color:#fff;width:100%;box-sizing:border-box}#ivl button{font:inherit;padding:10px;border-radius:10px;background:#ffcf5c;color:#1b1436;border:0;cursor:pointer}`;document.head.append(st)
 const b=document.createElement('button');b.id='ivb';b.className='bt';b.hidden=true;b.textContent='ส่งลิงก์ชวนเพื่อน';$('#rm').append(b);{const w=document.createElement('input');w.id='ivn';w.maxLength=12;w.placeholder='ใส่ชื่อของคุณ';w.autocomplete='off';w.setAttribute('aria-label','ชื่อที่เพื่อนเห็น');w.hidden=true;w.value=Net.nick;w.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')w.blur()};w.onblur=()=>{w.value=$('#nk').value=Net.setNick(w.value);save();drawRoom()};$('#rm').append(w)}
 const box=u=>{const d=document.createElement('div');d.id='ivl';d.innerHTML='<div><b>ลิงก์ชวนเพื่อน</b><input readonly><button>ปิด</button></div>';const i=d.querySelector('input');i.value=u;d.querySelector('button').onclick=()=>d.remove();document.body.append(d);i.focus();i.select()}
 let tm=0;const done=()=>{b.textContent='คัดลอกลิงก์แล้ว';clearTimeout(tm);tm=setTimeout(()=>b.textContent='ส่งลิงก์ชวนเพื่อน',2500)}
 b.onclick=async()=>{beep('tick',.4);const u=Net.link();if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title:'HOURFALL ตะลุยด่าน',text:'มาตะลุย 10 ด่านด้วยกันใน HOURFALL',url:u});return}catch(e){if(e.name==='AbortError')return}}try{await navigator.clipboard.writeText(u);done()}catch(e){box(u)}}
 $('#inv').innerHTML='<b>ชวนเพื่อน</b><span>1. กด “สร้างห้อง”</span><span>2. กด “ส่งลิงก์ชวนเพื่อน” แล้วส่งให้เพื่อน</span><span>3. เพื่อนเปิดลิงก์ จะเข้าห้องของคุณเอง</span>'
 if(0){let n=0;const iv=setInterval(()=>{if(scr==='team'||++n>100){clearInterval(iv);show('room')}},100)}})();

// opt.use(h) เลือกตัวนี้ · opt.taken(h) มีคนเลือกแล้ว · opt.draft โหมดที่ดราฟสกิลแยก
function heroInfo(h,opt={}){$('#hinf')?.remove();const o=document.createElement('div');o.id='hinf';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');const cur=opt.cur?opt.cur():-1
 const draw=()=>{const d=HERO[h],m=d.rg==='m',tk=opt.taken?.(h),row=(ic_,k,n,sub,t)=>`<div class="hr">${ic_}<div><b>${k?`<kbd>${k}</kbd>`:''}${n}</b><small>${sub}</small><p>${t}</p></div></div>`
  o.innerHTML=`<div class="hx"><h2>ข้อมูลฮีโร่</h2><button class="hc_" aria-label="ปิด"></button><div class="hs_">${ORD.map(x=>`<button data-h="${x}" class="${x===h?'on':''} ${opt.taken?.(x)?'tk':''}" aria-label="${HERO[x].name}">${fc(x)}</button>`).join('')}</div>
  <div class="hm"><div class="hl"><div class="ha" style="background-image:url(${artUrl(h)})"></div><div class="hn">${ic(d.role)}<h3>${d.name}</h3><em>${RN[d.role]}</em></div><dl>${[[1,1,'HP',fmt(d.hp)],[2,1,GG.x.MG(d.n)?'MATK':'ATK',d.atk],[2,0,'ระยะตี',m?'ประชิด':'ไกล'],[6,1,'ตีก่อนเติม',(m?4:3)+' ครั้ง']].map(([x,y,k,v])=>`<div><i class="xi" style="--x:${x};--y:${y}"></i><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div>
  <div class="hk${opt.use?' u':''}">${opt.draft?'<p class="hd_">โหมดนี้ดราฟสกิล A S D เอง ส่วนสกิลติดตัวได้เสมอ</p>':''}${row(ic(13),'',d.pas[0],'สกิลติดตัว · ทำงานเอง',d.pas[2])}${SKILL[h].map((k,i)=>row(si(h,i),'ASD'[i],k.n,k.t+' · คูลดาวน์ '+k.cd+' วิ',k.d)).join('')}</div></div>
  ${opt.use?`<button class="hu" ${tk||h===cur?'disabled':''}>${tk?'มีคนเลือกแล้ว':h===cur?'กำลังใช้ตัวนี้':'เลือก '+d.name}</button>`:''}</div>`
  o.querySelectorAll('.hs_ button').forEach(b=>b.onclick=()=>{beep('tick',.4);h=+b.dataset.h;draw()});o.querySelector('.hc_').onclick=()=>o.remove();const u=o.querySelector('.hu');if(u)u.onclick=()=>{beep('go',.4);o.remove();opt.use(h)}
  o.querySelector('.hs_ .on')?.scrollIntoView({inline:'center',block:'nearest'})}
 o.onclick=e=>{if(e.target===o)o.remove()};document.body.append(o);draw();o.querySelector('.hc_').focus({preventScroll:true})}
addEventListener('keydown',e=>{if(e.key==='Escape')$('#hinf')?.remove()})
{const st=document.createElement('style');st.textContent=`#rhi{position:absolute;left:calc(24*var(--u));right:calc(24*var(--u));top:calc(12*var(--u));height:calc(64*var(--u));display:flex;align-items:center;gap:calc(8*var(--u));padding:0 calc(10*var(--u)) 0 calc(20*var(--u));border-radius:calc(20*var(--u));border:calc(3*var(--u)) solid #ffcf5c;background:#3a2a6a;color:#fff6e0;font-size:calc(30*var(--u));white-space:nowrap}#rhi span{flex:1;text-align:left;overflow:hidden;text-overflow:ellipsis}#rhi .si{--s:calc(46*var(--u))}#rhi b{background:#ffcf5c;color:#1b1436;border-radius:calc(14*var(--u));padding:calc(2*var(--u)) calc(18*var(--u));font-weight:600}
#hinf{position:fixed;inset:0;z-index:65;display:grid;place-items:center;font-family:Mitr,sans-serif;color:#fff3d6}#hinf button{font:inherit;color:inherit;cursor:pointer}#hinf .hs_{display:flex}#hinf .hs_ button{flex:none;padding:0;overflow:hidden;background:#3a2c6c}#hinf .hs_ .tk{opacity:.4}#hinf kbd{display:inline-grid;place-items:center;color:#1b1436;font-family:Mitr;font-weight:700}#hinf .hd_{margin:0;color:#ffd9a0}`;document.head.append(st)
 const b=document.createElement('button');b.id='rhi';b.setAttribute('aria-label','ดูข้อมูลและสกิลของฮีโร่');$('#rhp p').replaceWith(b);const mine=()=>Net.room?.sl.find(x=>x.p===Net.myId())?.h??0;b.onclick=()=>{beep('tick',.4);heroInfo(mine(),{cur:mine,taken:h=>!!Net.room?.sl.some(x=>x.h===h&&x.p&&x.p!==Net.myId()),use:Net.room?.st==='lobby'?h=>{Net.ask(-1,h);drawRoom()}:null})}}

// ======== ผจญภัยร่วมทีม: มอนสเตอร์ (ภาพพิกเซลชุดเดียวกับโหมดผจญภัย) ========
let MB=[],BB=[]
function boxes(im,n,per){const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const q=c.getContext('2d');q.drawImage(im,0,0);const o=[];for(let i=0;i<n;i++){const x0=i%per*256,y0=(i/per|0)*256,d=q.getImageData(x0,y0,256,256).data;let a=256,b=0,t=256,e=0;for(let y=0;y<256;y+=2)for(let x=0;x<256;x+=2)if(d[(y*256+x)*4+3]>100){a=Math.min(a,x);b=Math.max(b,x);t=Math.min(t,y);e=Math.max(e,y)}o.push({sx:x0+a,sy:y0+t,w:b-a+2,h:e-t+2})}return o}
function coPrep(){if(IM.m){IM.mw=tint(IM.m,'#fff');IM.mf=tint(IM.m,'#8fe9ff');MB=boxes(IM.m,20,5)}if(IM.b){IM.bw=tint(IM.b,'#fff');BB=boxes(IM.b,5,5)}}
function shape(im,b,x,y,hh,f,sx,sy,rot){if(!im||!b)return;const k=hh/Math.max(b.h,b.w*.86);g.save();g.translate(x,y);g.rotate(rot);g.scale(-f*sx,sy);g.drawImage(im,b.sx,b.sy,b.w,b.h,-b.w*k/2,-b.h*k,b.w*k,b.h*k);g.restore()}
function drawMon(f,fy){if(f.dum){S.mp?.dummy(g,f,fy,T);return}if(window.MH?.ok(f)){const e=f.elite,y=f.y+1-(f.at&&f.lift||0),w=e?74:40,top=y-MH.height(f)-10;g.fillStyle='#1b143640';g.beginPath();g.ellipse(f.x,fy,e?48:27,e?8:5,0,0,7);g.fill();g.globalAlpha=(f.inv>0?.6:1)*(f.at?.al??1);MH.draw(g,f,y,T);g.globalAlpha=1;g.fillStyle='#1b1436';g.fillRect(f.x-w/2-1,top-1,w+2,6);g.fillStyle='#ff6d8a';g.fillRect(f.x-w/2,top,w*Math.max(0,f.hp/f.full),4);if(S.mp)S.mp.tag(g,f,f.x,top);return}
 const B=f.boss,b=B?BB[f.mob]:MB[f.mob],im=B?IM.b:IM.m,fly=!B&&f.d.rg==='r',hh=B?170:(fly?50:56)*(f.elite?1.9:1),t=f.t;let x=f.x,y=f.y-(f.lift||0),q=f.fz2>0?0:Math.sin(t*(fly?4:7))*.04,r=0
 g.fillStyle='#1b143640';g.beginPath();g.ellipse(f.x,fy,B?60:20,B?7:4,0,0,7);g.fill()
 if(fly)y-=12+Math.sin(t*4)*4;else if(Math.abs(f.vx)>20)y-=Math.abs(Math.sin(t*9))*4
 const A=f.at;if(A){const a=Math.min(1,A.t/A.d);a<.45?(q=-.14*a/.45,x-=f.f*6*a):(x+=f.f*(B?26:14)*Math.sin((a-.45)/.55*3.14),r=f.f*.14)}
 if(f.hit>0)x+=Math.sin(f.hit*110)*2
 g.globalAlpha=f.inv>0?.6:1;shape(im,b,x,y,hh,f.f,1-q,1+q,r);if(f.hit>.05){g.globalAlpha=.5;shape(B?IM.bw:IM.mw,b,x,y,hh,f.f,1-q,1+q,r)}if(f.fz>0||f.fz2>0){g.globalAlpha=.55;shape(IM.mf,b,x,y,hh,f.f,1,1,0)}g.globalAlpha=1
 const w=B?120:f.elite?74:40,top=y-hh-(B?16:10);g.fillStyle='#1b1436';g.fillRect(x-w/2-1,top-1,w+2,B?9:6);g.fillStyle=B?'#ff3d6a':'#ff6d8a';g.fillRect(x-w/2,top,w*Math.max(0,f.hp/f.full),B?7:4)
 if(S.mp)S.mp.tag(g,f,x,top)
 if(B){g.font='15px Mitr,sans-serif';g.textAlign='center';g.fillStyle='#fff';g.strokeStyle='#1b1436';g.lineWidth=4;g.strokeText(f.d.name,x,top-6);g.fillText(f.d.name,x,top-6)}}

// ======== ผจญภัยร่วมทีม: หน้าเลือกฮีโร่ ดราฟสกิล และผลลัพธ์ ========
const CO={n:3,me:0,pool:[],pick:[]}
// หน้าอุปกรณ์สวน: ค่าพื้นฐานของฮีโร่ในโหมดนี้
const coGear=done=>{beep('tick',.4);GG.open(CO.me,{snd:n=>beep(n==='finish'?'finish':'tick',.4),base:h=>({atk:HERO[h].atk,hp:HERO[h].hp,cr:RULE_CR*100,cd:150}),done})},RULE_CR=.12
function coShow(step){CO.step=step;const b=$('#co .cb')
 if(step==='hero'){b.innerHTML=`<h2>เลือกฮีโร่ของคุณ <button class="nhi">ดูข้อมูล ${HERO[CO.me].name}</button></h2><div class="cg">${ORD.map(h=>`<button class="ch ${h===CO.me?'on':''}" data-h="${h}">${fc(h)}<b>${HERO[h].name}</b></button>`).join('')}</div>
  <div class="cn"><span>ขนาดทีม</span>${[3,4,5].map(n=>`<button class="cz ${n===CO.n?'on':''}" data-n="${n}">${n} คน</button>`).join('')}</div><div class="cbt"><button class="bt s cge">อุปกรณ์</button><button class="bt s cfr">เล่นกับเพื่อน</button><button class="bt cgo">เล่นกับ AI</button></div>`
  b.querySelector('.nhi').onclick=()=>{beep('tick',.4);heroInfo(CO.me,{draft:1,cur:()=>CO.me,use:h=>{CO.me=h;coShow('hero')}})}
  b.querySelector('.cge').onclick=()=>coGear(()=>coShow('hero'));b.querySelector('.cfr').onclick=()=>{beep('go',.4);audio();CO.note='';coShow(Net.role?'room':'net')}
  b.querySelectorAll('.ch').forEach(e=>e.onclick=()=>{beep('tick',.4);CO.me=+e.dataset.h;coShow('hero')});b.querySelectorAll('.cz').forEach(e=>e.onclick=()=>{beep('tick',.4);CO.n=+e.dataset.n;coShow('hero')})
  b.querySelector('.cgo').onclick=()=>{beep('go',.5);const all=[];for(let h=0;h<15;h++)for(let i=0;i<3;i++)all.push([h,i]);CO.pool=shufl(all).slice(0,6);CO.pick=[];coShow('draft')}}
 if(step==='net')coNetUi(b);if(step==='room'){CO.sig='';coDraw()}
 if(step==='draft'){const kn=['A','S','D'];b.innerHTML=`<h2>ดราฟสกิล · เลือก 3 จาก 6</h2><p class="ct">ลำดับที่เลือกคือปุ่ม A S D · สกิลมาจากฮีโร่ทั้ง 15 ตัว</p><div class="cd">${CO.pool.map(([h,i],k)=>{const sk=SKILL[h][i],p=CO.pick.findIndex(x=>x===k);return`<button class="ck ${p>=0?'on':''}" data-k="${k}"><i class="si" style="--k:${h*3+i}"></i><b>${sk.n}</b><small>${HERO[h].name} · ${sk.t} · CD ${sk.cd} วิ</small><span>${sk.d}</span>${p>=0?`<kbd>${kn[p]}</kbd>`:''}</button>`}).join('')}</div>
  <div class="cbt"><button class="bt s cbk">ย้อนกลับ</button><button class="bt cgo" ${CO.pick.length<3?'disabled':''}>เริ่มผจญภัย · 10 ด่าน</button></div>`
  b.querySelectorAll('.ck').forEach(e=>e.onclick=()=>{const k=+e.dataset.k,p=CO.pick.indexOf(k);if(p>=0)CO.pick.splice(p,1);else if(CO.pick.length<3)CO.pick.push(k);beep('tick',.4);coShow('draft')})
  b.querySelector('.cbk').onclick=()=>{beep('tick',.4);coShow('hero')};b.querySelector('.cgo').onclick=()=>{if(CO.pick.length<3)return;beep('go',.6);coGo()}}}
// ======== ห้องออนไลน์: สร้างห้อง เข้าห้อง เลือกฮีโร่ ดราฟ และเริ่ม ========
const newPool=()=>{const all=[];for(let h=0;h<15;h++)for(let i=0;i<3;i++)all.push([h,i]);CO.pool=shufl(all).slice(0,6);CO.pick=[]}
function coNetUi(b){b.innerHTML=`<h2>ตะลุยด่านกับเพื่อน</h2><div class="nn"><label for="cnk">ชื่อที่เพื่อนเห็น</label><input id="cnk" maxlength="12" placeholder="ใส่ชื่อเล่น" autocomplete="off"></div><p class="ct nst" role="status"></p><div class="nl"></div><p class="ct nh">สร้างห้องแล้วกด “ส่งลิงก์ชวนเพื่อน” เพื่อนเปิดลิงก์จะเข้าห้องของคุณเอง</p><div class="cbt"><button class="bt s cbk">ย้อนกลับ</button><button class="bt cmk">สร้างห้อง</button></div>`
 const k=b.querySelector('#cnk');k.value=Net.nick;k.onchange=()=>{k.value=Net.setNick(k.value);save()}
 b.querySelector('.cbk').onclick=()=>{beep('tick',.4);Net.jc='';coShow('hero')};b.querySelector('.cmk').onclick=()=>{audio();beep('go',.5);CO.note='';newPool();CO.pane='hero';Net.open();if(Net.role)coShow('room')};coDraw()}
function coDraw(){if(CO.step==='net'&&Net.role){newPool();CO.pane='hero';CO.step='room';CO.sig=''}
 const b=$('#co .cb')
 if(CO.step==='net'){const st=b.querySelector('.nst');if(!st)return;const ok=Net.state==='ok',L=Net.rooms();tx(st,CO.note||(Net.state==='off'?'เชื่อมต่อเซิร์ฟเวอร์ห้องไม่ได้ ลองใหม่อีกครั้ง':!ok?'กำลังเชื่อมต่อ…':Net.jc?'กำลังหาห้องของเพื่อน… ให้เพื่อนเปิดหน้าห้องค้างไว้':L.length?'เลือกห้องที่จะเข้า หรือสร้างใหม่':'ยังไม่มีห้องเปิดอยู่'));b.querySelector('.cmk').disabled=!ok
  const sig=JSON.stringify(L.map(x=>[x.p,x.name,x.r.st,x.r.sl.filter(s=>s.p).length]))+ok;if(sig===CO.nsig&&b.querySelector('.nl').childElementCount===L.length)return;CO.nsig=sig
  b.querySelector('.nl').replaceChildren(...L.map(x=>{const e=document.createElement('button'),h=x.r.sl.filter(s=>s.p).length;e.className='cz';e.textContent='ห้องของ '+x.name+' · '+h+'/5 · '+(x.r.st==='lobby'?'รอเริ่ม':'กำลังลุย');e.disabled=!ok||h>=5;e.onclick=()=>{audio();beep('go',.5);CO.note='';Net.join(x.p);coDraw()};return e}));return}
 if(CO.step!=='room'||scr!=='co')return;const r=Net.room;if(!r||!Net.role)return;const id=Net.myId(),mine=r.sl.find(x=>x.p===id),host=Net.role==='host',P=r.sl.filter(x=>x.p),L=[...P,...r.sl.filter(x=>!x.p)].slice(0,r.n);if(mine)CO.me=mine.h
 const rd=P.filter(x=>x.sk).length,sig=JSON.stringify([L,L.map(x=>x.p?Net.nameOf(x.p):''),r.n,r.st,id,host,CO.pane,CO.pick,CO.pool,Net.state]);if(sig===CO.sig||document.activeElement?.id==='cn2')return;CO.sig=sig
 const lob=r.st==='lobby',kn=['A','S','D'],ready=!!mine?.sk
 b.innerHTML=`<div class="nr"><div class="np n${r.n}"><div class="nq"><b class="nt">ทีมของเรา ${P.length}/${r.n}</b><input id="cn2" maxlength="12" placeholder="ใส่ชื่อของคุณ" aria-label="ชื่อที่เพื่อนเห็น" autocomplete="off"></div><div class="nsg">${L.map((x,i)=>`<div class="ns ${x.p===id?'me':''} ${x.p?x.sk?'ok':'':'ai'}">${x.p&&x.p===Net.host?'<i class="crw"></i>':''}${fc(x.h)}<div class="nm_"><b>${HERO[x.h].name}</b><small data-i="${i}"></small></div><span class="nk">${x.sk?x.sk.map(([h,j])=>`<i class="si" style="--k:${h*3+j}"></i>`).join(''):x.p?'<em>กำลังเลือก</em>':''}</span></div>`).join('')}</div>${host?`<div class="cn"><span>ขนาดทีม</span>${[3,4,5].map(n=>`<button class="cz ${n===r.n?'on':''}" data-n="${n}" ${n<P.length?'disabled':''}>${n}</button>`).join('')}</div>`:''}</div>
 <div class="nx">${!lob?'<h2>ห้องกำลังลุยด่านอยู่</h2><p class="ct">รอสักครู่</p>':ready?`<h2>พร้อมแล้ว!</h2><p class="ct">${host?'กด “เริ่มลุย” ได้เลย หรือรอเพื่อนให้ครบก่อน':'รอเจ้าของห้องกดเริ่ม'}</p><div class="nk big">${mine.sk.map(([h,j],i)=>`<div><i class="si" style="--k:${h*3+j}"></i><b>${kn[i]} · ${SKILL[h][j].n}</b></div>`).join('')}</div><button class="cz ned">เปลี่ยนฮีโร่หรือสกิล</button>`:CO.pane==='hero'?`<h2>1. เลือกฮีโร่ <button class="nhi">ดูข้อมูล ${HERO[CO.me].name}</button></h2><div class="cg g5">${ORD.map(h=>{const o=r.sl.find(x=>x.h===h&&x.p&&x.p!==id);return`<button class="ch ${h===CO.me?'on':''}" data-h="${h}" ${o?'disabled':''}>${fc(h)}<b>${HERO[h].name}</b></button>`}).join('')}</div>`:`<h2>2. เลือกสกิล 3 จาก 6</h2><div class="cd d2">${CO.pool.map(([h,i],k)=>{const sk=SKILL[h][i],p=CO.pick.indexOf(k);return`<button class="ck ${p>=0?'on':''}" data-k="${k}"><i class="si" style="--k:${h*3+i}"></i><b>${sk.n}</b><small>${HERO[h].name} · ${sk.t} · CD ${sk.cd} วิ</small><span>${sk.d}</span>${p>=0?`<kbd>${kn[p]}</kbd>`:''}</button>`}).join('')}</div>`}</div></div>
 <div class="cbt"><button class="bt s nlv">ออกจากห้อง</button>${lob?'<button class="bt s ngr">อุปกรณ์</button>':''}${host?'<button class="bt s niv">ส่งลิงก์ชวนเพื่อน</button>':''}${lob&&!ready?`<button class="bt nnx" ${CO.pane==='draft'&&CO.pick.length<3?'disabled':''}>${CO.pane==='hero'?'ต่อไป · ดราฟสกิล':'ยืนยันสกิล'}</button>`:''}${host&&lob&&ready?`<button class="bt nst2">เริ่มลุย (พร้อม ${rd}/${P.length})</button>`:''}</div>`
 b.querySelectorAll('.ns small').forEach(e=>{const x=L[+e.dataset.i];e.textContent=x.p?(x.p===id?'คุณ · ':'')+Net.nameOf(x.p):'AI'})
 const on=(q,f)=>b.querySelectorAll(q).forEach(e=>e.onclick=()=>{beep('tick',.4);f(e)})
 {const k=b.querySelector('#cn2');k.value=Net.nick;k.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')k.blur()};k.onblur=()=>{Net.setNick(k.value);save();CO.sig='';setTimeout(coDraw)}}
 on('.nhi',()=>heroInfo(CO.me,{draft:1,cur:()=>CO.me,taken:h=>!!Net.room?.sl.some(x=>x.h===h&&x.p&&x.p!==id),use:h=>{CO.me=h;Net.ask(h);coDraw()}}))
 on('.np .cz',e=>Net.setSize(+e.dataset.n));on('.nx .ch',e=>{CO.me=+e.dataset.h;Net.ask(CO.me);coDraw()})
 on('.nx .ck',e=>{const k=+e.dataset.k,p=CO.pick.indexOf(k);if(p>=0)CO.pick.splice(p,1);else if(CO.pick.length<3)CO.pick.push(k);coDraw()})
 on('.nnx',()=>{if(CO.pane==='hero'){CO.pane='draft';coDraw();return}if(CO.pick.length<3)return;Net.sk=CO.pick.map(k=>CO.pool[k]);Net.ask(CO.me);coDraw()})
 on('.ned',()=>{Net.sk=null;CO.pane='hero';Net.ask(CO.me);coDraw()});on('.nlv',()=>Net.leave());on('.ngr',()=>coGear(()=>{Net.ask(CO.me);CO.sig='';coDraw()}));on('.nst2',()=>{audio();Net.start()})
 on('.niv',async e=>{await $('#ivb').onclick();if(!matchMedia('(pointer:coarse)').matches&&!$('#ivl')){e.textContent='คัดลอกลิงก์แล้ว';setTimeout(()=>e.textContent='ส่งลิงก์ชวนเพื่อน',2500)}})}
Object.assign(PVP,{drawRoom:coDraw,me:()=>CO.me,size:()=>CO.n,netVs(){},netFight(){menu(false);document.documentElement.classList.add('co');enter()},netLobby(){Net.lobby();newPool();CO.pane='hero';menu(false);S.phase='idle';show('co');coShow('room')},netLeft(f,msg){S.phase='idle';menu(false);Net.sk=null;CO.note=msg||'';show('co');coShow('net')}})
const shufl=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1])
function coGo(){audio();document.documentElement.classList.add('co');const others=shufl(ORD.filter(h=>h!==CO.me)),party=[CO.me,...others.slice(0,CO.n-1)];team=party;me=CO.me
 Game.coSetup(party,CO.me,CO.pick.map(k=>CO.pool[k]));S.phase='count';enter()}
function coEnd(){Net.over();beep('finish',.8);hud();clear();const C=S.co;S.hook.ban(C.won?'ชนะครบ 10 ด่าน!':'ทีมล้มหมดแล้ว','',-1);setTimeout(()=>{if(scr!=='hud')return;const b=$('#co .cb');show('co');
 b.innerHTML=`<h2>${C.won?'ผจญภัยสำเร็จ!':'ผจญภัยจบที่ด่าน '+(C.st+1)}</h2><p class="ct">${C.won?'ทีมผ่านครบทั้ง 10 ด่าน':'ด่าน '+(C.st+1)+' · '+Game.STAGE[C.st][0]}</p><div class="cr">${S.F.filter(f=>f.team===0).map(f=>`<div>${fc(f.h)}<b>${f.d.name}${f===S.me?' (คุณ)':''}</b><span>${f.nick?'<small class="o"></small>':''}ล้มมอนสเตอร์ ${f.k} · ดาเมจ ${fmt(f.dmg)} · ฮีล+โล่ ${fmt(f.heal)}</span></div>`).join('')}</div><div class="cbt">${Net.role?'<button class="bt s nlv">ออกจากห้อง</button><button class="bt nbk">กลับห้อง</button>':'<button class="bt s cbk">เลือกฮีโร่ใหม่</button><button class="bt cgo">เล่นอีกครั้ง (สกิลเดิม)</button>'}</div>`
 CO.step='end';{const T=S.F.filter(f=>f.team===0);b.querySelectorAll('.cr>div').forEach((e,i)=>{const o=e.querySelector('small.o');if(o)o.textContent=T[i].nick+' · '})}
 if(Net.role){b.querySelector('.nlv').onclick=()=>{beep('tick',.4);Net.leave()};b.querySelector('.nbk').onclick=()=>{beep('go',.5);PVP.netLobby()};return}
 b.querySelector('.cbk').onclick=()=>{beep('tick',.4);coShow('hero')};b.querySelector('.cgo').onclick=()=>{beep('go',.6);coGo()}},1800)}
S.hook.end=()=>{if(S.co)coEnd()}
for(const b of $$('#co .home,#m4'))b.onclick=()=>{$('#mn').hidden=true;hold=false;if(Net.role){Net.leave();return}if(embed)parent.postMessage('garden:exit',location.origin);else{S.phase='idle';coShow('hero');show('co')}}
coShow(Net.jc?'net':'hero')
if(!MAPM)WG.onset=()=>Net.wear();window.MMO_={mode:'co',lock:true,hero:()=>S.me?.h,lv:()=>GG.level(),nick:()=>Net.nick||'',name:h=>HERO[h].name,sub:h=>HERO[h].name,base:h=>({atk:HERO[h].atk,hp:HERO[h].hp,cr:12,cd:150}),sheet:h=>IM['h'+h],live:()=>scr==='hud'&&!open_&&!!S.me,snd:k=>beep(k,.4),menu:()=>menu(true),
 skills:()=>[0,1,2].map(i=>{const[h,j]=S.me.sk?.[i]||[S.me.h,i],k=SKILL[h][j];return{n:k.n,k:'ASD'[i],c:'คูลดาวน์ '+k.cd+' วิ',d:k.d,ic:si(h,j)}}),title:()=>['ผจญภัยร่วมทีม','ด่าน '+((S.co?.st||0)+1)+' / 10']}
// ช่องต่อของโหมดแผนที่โลก (maps.js)
if(MAPM)window.HFX={S,press,doSkill,Game,World,Net,IM,ORD,RN,$,$$,tx,ic,fc,si,artUrl,sprite,frm,shape,star,show,beep,audio,enter,hud,clear,menu,save,heroInfo,calm,embed,fmt,get MB(){return MB},get scr(){return scr},get asp(){return asp},cam,
 props(g){for(const[im,x,y]of art.decor)g.drawImage(im,x,y)},gear(h,done){CO.me=h;coGear(done)},look(d,img){LOOK.sc=d.scene||null;LOOK.far=d.far;LOOK.haze=d.haze;IM.far=img;World.set(d.map);Game.remap(d.map.pads);LOOK.fr=null;if(d.st){const b=STAGE.build(d.st,img);LOOK.sc=b.scene;LOOK.fr=b.front;LOOK.far=d.st.far;LOOK.haze=d.st.haze;const z=World.mk(4,4);art={ground:z,gy:640,isle:surf.map(()=>null),decor:[],clouds:[]}}else{art=World.build();dusk(d.tone)}}}

}
