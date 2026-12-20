// กระสุนธาตุตอนตีปกติของฮีโร่สายตีไกล (วาดด้วยโค้ด ไม่ใช้ไฟล์ภาพ)
// ลำดับธาตุตาม enames: 0 ดิน 1 น้ำ 2 ลม 3 ไฟ 4 แสง 5 มืด
const ShotFX=(()=>{
  const K=['earth','water','wind','fire','light','dark']
  const COL={fire:['#fff6c0','#ffb02e','#ff4a1a','#a0100a'],water:['#ffffff','#9fe6ff','#3a8cff','#1a2fbf'],wind:['#ffffff','#e6ecff','#b8b4ff','#7a6cff'],
    light:['#ffffff','#fff0a0','#ffc84a','#ff9a2a'],earth:['#fff0d0','#e0a060','#9a5a2a','#4a2a10'],dark:['#ffe0ff','#d398ff','#8a3adf','#2a0a5a']}
  const S=.5,R=(a,b)=>a+Math.random()*(b-a),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
  function glow(g,x,y,r,col,a=1){if(r<=0)return;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col);q.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=a;g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.globalAlpha=1}
  function launch(a,el,x0,y0,x1,y1,ms){(a.shots||=[]).push({k:K[el]||'light',x0,y0,x1,y1,at:performance.now(),ms:Math.max(120,ms),trail:[],x:x0,y:y0,t:0});(a.sparks||=[])}
  function head(g,s,now){ // วาดหัวกระสุน ในพิกัดท้องถิ่น (หัวอยู่ที่ 0,0) ขนาด 1/S
    const k=s.k,C=COL[k],t=s.t,ca=Math.cos(-s.ang),sa=Math.sin(-s.ang),L=s.trail.map(p=>{const dx=(p[0]-s.x)/S,dy=(p[1]-s.y)/S;return [dx*ca-dy*sa,dx*sa+dy*ca]})
    g.globalCompositeOperation='lighter'
    if(k==='fire'){L.forEach((p,i)=>{const f=i/L.length;glow(g,p[0],p[1]+Math.sin(i*.9+t*30)*6*f,26*f+6,C[2],.35*f)})
      for(let i=0;i<3;i++){const o=Math.sin(t*28+i*2)*8;g.fillStyle=C[2];g.globalAlpha=.6;g.beginPath();g.moveTo(-10,0);g.quadraticCurveTo(-60,-30+o+i*12,-110-i*14,-20+o+i*16);g.quadraticCurveTo(-60,4,-10,6);g.fill()}
      g.globalAlpha=1;glow(g,0,0,46,C[2],.8);g.fillStyle=C[1];g.beginPath();g.ellipse(0,0,30,20,0,0,7);g.fill();glow(g,8,-2,20,C[0])
      g.globalCompositeOperation='source-over';g.fillStyle='#3a0a00';g.beginPath();g.arc(16,-5,3,0,7);g.fill()}
    else if(k==='water'){const q=g.createLinearGradient(-260,0,20,0);q.addColorStop(0,'rgba(26,47,191,0)');q.addColorStop(1,C[2]);g.fillStyle=q;g.globalAlpha=.75;g.beginPath();g.moveTo(30,0);g.quadraticCurveTo(-60,-46,-260,-8);g.quadraticCurveTo(-60,40,30,0);g.fill();g.globalAlpha=1
      g.globalCompositeOperation='source-over';for(let i=0;i<9;i++){const bx=-i*20+Math.sin(t*9+i)*5,by=Math.sin(i*2.3+t*7)*(10+i*2),br=16-i*1.2;g.strokeStyle='rgba(220,245,255,.9)';g.lineWidth=2;g.fillStyle='rgba(120,200,255,.18)';g.beginPath();g.arc(bx,by,br,0,7);g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(bx-br*.35,by-br*.4,br*.22,0,7);g.fill()}
      g.globalCompositeOperation='lighter';glow(g,0,0,40,C[1],.5)}
    else if(k==='wind'){g.globalCompositeOperation='source-over';L.forEach((p,i)=>{const f=i/L.length;g.fillStyle=`rgba(230,236,255,${.12*f})`;g.beginPath();g.arc(p[0],p[1],10+18*f,0,7);g.fill()})
      ;[[0,0,24],[-22,6,18],[18,8,17],[-8,-14,18],[10,-10,15],[-34,-4,12]].forEach(([dx,dy,r],i)=>{g.fillStyle=i%2?'#e9ecff':'#ffffff';g.beginPath();g.arc(dx,dy+Math.sin(t*12+i)*2,r,0,7);g.fill()})
      g.fillStyle='rgba(150,140,255,.35)';g.beginPath();g.ellipse(-4,14,34,8,0,0,7);g.fill();g.globalCompositeOperation='lighter';glow(g,0,0,60,C[3],.35)}
    else if(k==='light'){for(let j=0;j<4;j++){g.strokeStyle=j?C[2]:C[0];g.lineWidth=j?2:4;g.globalAlpha=j?.7:1;g.beginPath();L.forEach((p,i)=>{const yy=p[1]+(j?Math.sin(i*.35+t*14+j)*j*5:0);i?g.lineTo(p[0],yy):g.moveTo(p[0],yy)});g.lineTo(0,0);g.stroke()}
      g.globalAlpha=1;glow(g,0,0,34,C[2],.9);glow(g,0,0,14,C[0]);g.fillStyle='#fff';g.beginPath();g.moveTo(26,0);g.lineTo(-6,-5);g.lineTo(-6,5);g.fill()}
    else if(k==='earth'){g.globalCompositeOperation='source-over';L.forEach((p,i)=>{const f=i/L.length;g.fillStyle=`rgba(200,140,80,${.14*f})`;g.beginPath();g.arc(p[0],p[1],8+14*f,0,7);g.fill()})
      g.save();g.rotate(t*10);g.fillStyle=C[2];g.strokeStyle=C[3];g.lineWidth=3;g.beginPath();[[22,0],[10,-18],[-12,-20],[-24,-2],[-14,18],[12,20]].forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fill();g.stroke();g.fillStyle=C[1];g.beginPath();g.moveTo(10,-18);g.lineTo(-12,-20);g.lineTo(-4,-6);g.fill();g.restore()
      g.globalCompositeOperation='lighter';glow(g,0,0,38,C[1],.3)}
    else{L.forEach((p,i)=>{const f=i/L.length;glow(g,p[0],p[1]+Math.sin(i*.6-t*20)*10*f,20*f+4,C[2],.4*f)})
      glow(g,0,0,44,C[2],.9);g.globalCompositeOperation='source-over';g.fillStyle=C[3];g.beginPath();g.arc(0,0,15,0,7);g.fill();g.strokeStyle=C[1];g.lineWidth=2.5;g.beginPath();g.arc(0,0,20+Math.sin(t*20)*2,t*8,t*8+4.2);g.stroke()
      g.globalCompositeOperation='lighter';glow(g,0,0,8,C[0])}
    g.globalCompositeOperation='source-over';g.globalAlpha=1}
  function pop(a,s){const C=COL[s.k],n=reduce?6:16;for(let i=0;i<n;i++){const q=R(-Math.PI*.55,Math.PI*.55),v=R(40,140);a.sparks.push({x:s.x,y:s.y,vx:-Math.cos(q)*v,vy:Math.sin(q)*v*.7,life:R(.3,.6),age:0,k:s.k,r:R(1.5,4.5),c:C})}
    a.sparks.push({ring:1,x:s.x,y:s.y,age:0,life:.32,k:s.k,c:C})}
  function draw(g,a,now){if(!a.shots?.length&&!a.sparks?.length)return
    const dt=Math.min(.05,((now-(a.shotLast||now))/1000));a.shotLast=now
    a.shots=(a.shots||[]).filter(s=>{const q=Math.min(1,(now-s.at)/s.ms),e=q<.5?2*q*q:1-Math.pow(-2*q+2,2)/2
      s.t=(now-s.at)/1000;s.x=s.x0+(s.x1-s.x0)*e;s.y=s.y0+(s.y1-s.y0)*e-Math.sin(q*Math.PI)*(s.k==='earth'?40:s.k==='wind'?10:0)
      s.trail.push([s.x,s.y]);if(s.trail.length>(s.k==='light'?24:15))s.trail.shift()
      s.ang??=Math.atan2(s.y1-s.y0,s.x1-s.x0);g.save();g.translate(s.x,s.y);g.rotate(s.k==='wind'||s.k==='earth'?0:s.ang);g.scale(S,S);if(s.k==='wind'||s.k==='earth'){const a0=s.ang;s.ang=0;head(g,s,now);s.ang=a0}else head(g,s,now);g.restore()
      if(!reduce&&Math.random()<.6)a.sparks.push({x:s.x-R(0,14),y:s.y+R(-6,6),vx:R(-90,-20),vy:R(-20,20),life:R(.2,.45),age:0,k:s.k,r:R(1,2.5),c:COL[s.k],tail:1})
      if(q>=1){pop(a,s);return false}return true})
    a.sparks=(a.sparks||[]).filter(p=>{p.age+=dt;const f=Math.max(0,1-p.age/p.life);p.x+=(p.vx||0)*dt;p.y+=(p.vy||0)*dt;if(p.k==='earth')p.vy=(p.vy||0)+300*dt
      if(p.ring){g.globalCompositeOperation='lighter';g.strokeStyle=p.c[1];g.globalAlpha=f;g.lineWidth=4*f;g.beginPath();g.arc(p.x,p.y,8+30*(1-f),0,7);g.stroke();glow(g,p.x,p.y,36*f+6,p.c[2],f)}
      else if(p.k==='water'&&!p.tail){g.strokeStyle=`rgba(220,245,255,${f})`;g.lineWidth=1;g.beginPath();g.arc(p.x,p.y,p.r,0,7);g.stroke()}
      else if(p.k==='wind'&&!p.tail){g.fillStyle=`rgba(240,242,255,${.8*f})`;g.beginPath();g.arc(p.x,p.y,p.r*1.6*(1.4-f),0,7);g.fill()}
      else if(p.k==='earth'){g.fillStyle=p.c[2];g.globalAlpha=f;g.fillRect(p.x-p.r/2,p.y-p.r/2,p.r,p.r)}
      else{g.globalCompositeOperation='lighter';glow(g,p.x,p.y,p.r*2.2,p.c[1],f)}
      g.globalCompositeOperation='source-over';g.globalAlpha=1;return p.age<p.life})}
  return {launch,draw}
})()
