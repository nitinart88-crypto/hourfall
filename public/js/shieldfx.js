// โล่โดมรังผึ้ง (ตอนฮีโร่มีโล่ เช่น ระฆังคุ้มครองของ Mava) · วาดด้วยโค้ด ไม่ใช้ไฟล์ภาพ
// ShieldFX.draw(g, x, y, R, o) · x,y = กลางฐานโดม · R = ครึ่งความกว้าง · o = {h ความสูง, born, hitAt, endAt, now, seed}
const ShieldFX=(()=>{
  const {sin,cos,PI,sqrt,max,min}=Math,TILT=.32,N=16
  // หกเหลี่ยมบนครึ่งทรงกลม: แถวตามละติจูด เยื้องครึ่งช่องสลับแถว · เก็บจุดยอดแบบหน่วย (รัศมี 1)
  const cells=[]
  ;(()=>{const ss=.17,dl=ss*1.5
    for(let r=0,lat=ss*.8;lat<PI/2-.04;r++,lat+=dl){const n=max(3,Math.round(2*PI*cos(lat)/(1.732*ss))),off=r%2?PI/n:0,sx=min(ss,PI*cos(lat)/n/.866)*.9
      for(let k=0;k<n;k++){const lon=off+k*2*PI/n,c=dir(lat,lon),e1=[cos(lon),0,-sin(lon)],e2=[-sin(lat)*sin(lon),cos(lat),-sin(lat)*cos(lon)]
        const v=[];for(let j=0;j<6;j++){const a=j*PI/3+PI/6,p=[c[0]+sx*(cos(a)*e1[0]+sin(a)*e2[0]),c[1]+ss*.9*(sin(a)*e2[1])+sx*cos(a)*e1[1],c[2]+sx*(cos(a)*e1[2]+sin(a)*e2[2])],l=sqrt(p[0]**2+p[1]**2+p[2]**2);v.push([p[0]/l,p[1]/l,p[2]/l])}
        cells.push({lat,lon,c,v,r})}}
  })()
  function dir(lat,lon){return [cos(lat)*sin(lon),sin(lat),cos(lat)*cos(lon)]}
  // ฉาย: มองจากด้านหน้าเงยลงเล็กน้อย · z>0 = หันเข้าหาจอ
  const proj=p=>[p[0],-(p[1]*cos(TILT))+p[2]*sin(TILT)*.55,p[2]*cos(TILT)+p[1]*sin(TILT)]
  const hash=(i,s)=>{let x=sin(i*127.1+s*311.7)*43758.5453;return x-Math.floor(x)}
  function render(g,x,y,R,o={}){const now=o.now??performance.now(),age=(now-(o.born??now))/1000,end=o.endAt?(now-o.endAt)/1000:-1
    if(end>.45)return
    const grow=min(1,age/.55),fade=end>=0?1-end/.45:1,hit=o.hitAt?(now-o.hitAt)/1000:9,pulse=.85+.15*sin(now/380+(o.seed||0))
    const reveal=grow*(PI/2+.2)
    g.save();g.translate(x,y);const ex=end>=0?1+end*.35:1,sc=R*ex,sy=(o.h||R*1.7)/.95*ex;g.scale(sc,sy);g.lineJoin='round'
    // แสงพื้นและวงฐาน
    g.globalCompositeOperation='lighter'
    let q=g.createRadialGradient(0,0,0,0,0,1.05);q.addColorStop(0,`rgba(90,210,255,${.08*fade})`);q.addColorStop(1,'rgba(90,210,255,0)');g.fillStyle=q;g.save();g.scale(1,.28);g.beginPath();g.arc(0,0,1.05,0,7);g.fill();g.restore()
    g.strokeStyle=`rgba(120,225,255,${.32*fade})`;g.lineWidth=2.2/sc;g.save();g.scale(1,.22);g.beginPath();g.arc(0,0,1,0,7);g.stroke();g.restore()
    // ด้านหลังก่อน (จาง) แล้วด้านหน้า
    g.globalCompositeOperation='source-over'
    for(const back of [true,false])for(let i=0;i<cells.length;i++){const C=cells[i],P=proj(C.c);if((P[2]<0)!==back)continue
      if(C.lat>reveal)continue
      const pop=min(1,(reveal-C.lat)/.35),vs=C.v.map(proj)
      const flash=hit<.35?max(0,1-hit/.35)*(hash(i,Math.floor((o.hitAt||0)/97))>.86?1:.2):0
      const a=(back?.08:.32)*fade*pop*pulse
      g.beginPath();vs.forEach((p,j)=>j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()
      g.fillStyle=flash>.5?`rgba(235,250,255,${.35*flash*fade})`:`rgba(60,170,230,${(back?.015:.03+.06*flash)*fade*pop})`;g.fill()
      g.strokeStyle=flash>.5?`rgba(255,255,255,${.7*fade})`:`rgba(110,220,255,${a})`;g.lineWidth=(back?.8:1.2)/sc;g.stroke()}
    g.globalCompositeOperation='lighter'
    // ขอบโดมเรืองแสง
    g.strokeStyle=`rgba(170,235,255,${(.14+.3*(hit<.35?1-hit/.35:0))*fade*grow})`;g.lineWidth=2/sc;g.beginPath()
    for(let k=0;k<=40;k++){const a=PI*k/40,p=proj([cos(a),sin(a)*min(1,reveal/(PI/2)),0]);k?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}g.stroke()
    // ประกายตอนก่อตัว
    if(grow<1)for(let k=0;k<10;k++){const a=k/10*2*PI+age*3,p=proj([cos(a),reveal*.6,sin(a)]);g.fillStyle=`rgba(200,245,255,${(1-grow)*.9})`;g.beginPath();g.arc(p[0],p[1],.03,0,7);g.fill()}
    g.restore()}
  // โดมที่ก่อตัวเสร็จแล้วและไม่ได้โดนตี วาดจากภาพที่เก็บไว้ (ไม่ต้องวาดหกเหลี่ยมใหม่ทุกเฟรม)
  const cache=new Map()
  function still(R,H){const k=Math.round(R)+'x'+Math.round(H);let c=cache.get(k);if(c)return c
    const W=Math.ceil(R*2.6),Ht=Math.ceil(H*1.25+R*.6),cv=document.createElement('canvas');cv.width=W*2;cv.height=Ht*2
    const g=cv.getContext('2d');g.scale(2,2);render(g,W/2,Ht-R*.35,R,{h:H,born:-1e9,now:0,seed:0});c={cv,W,Ht,oy:Ht-R*.35}
    if(cache.size>24)cache.clear();cache.set(k,c);return c}
  function draw(g,x,y,R,o={}){const now=o.now??performance.now(),age=(now-(o.born??now))/1000,hit=o.hitAt?(now-o.hitAt)/1000:9
    if(age<.6||o.endAt||hit<.4)return render(g,x,y,R,o)
    const c=still(R,o.h||R*1.7),p=.88+.12*Math.sin(now/380+(o.seed||0))
    g.save();g.globalAlpha*=p;g.drawImage(c.cv,x-c.W/2,y-c.oy,c.W,c.Ht);g.restore()}
  return {draw}
})()
