// Heroes gallery screen: portraits, stats, skills, build tabs.
// Rare portraits (HD, one cut-out per hero, from Hourfall-Rare-HD)
const rareArt=['kiran','mava','oren','lumi','tev','veyra','bron','nima','roux','sile','ashen','tala','pico','senna','voss'].map((n,k)=>{let im=new Image();im.src='assets/heroes/art-'+String(k+1).padStart(2,'0')+'-'+n+'.webp?v='+(k?'20261215':'k2');return im})
const lore=[
'ผู้เฝ้าเข็มวินาที','คิรันเก็บนาฬิกาเรือนสุดท้ายจากเมืองที่หยุดนิ่ง เขาออกตามหาวินาทีที่หายไปเพื่อให้ระฆังเมืองดังอีกครั้ง',
'ระฆังพิทักษ์นคร','มาวาหล่อระฆังจากโลหะใต้เมืองลอยฟ้า ทุกครั้งที่เสียงกังวาน เพื่อนร่วมทางจะได้รับการปกป้อง',
'ผู้พับสายลม','โอเรนบันทึกเส้นทางบนปีกกระเรียนกระดาษ เขาส่งพวกมันออกตามหาเกาะที่หลุดจากวงโคจร',
'ช่างเย็บแสง','ลูมิตามเก็บเส้นแสงยามเช้ามาเย็บบาดแผล เธอหวังจะซ่อมรอยแยกของท้องฟ้าด้วยด้ายเส้นสุดท้าย',
'นักวิ่งข้ามนาที','เทฟเคยวิ่งแข่งกับเงาของตัวเองจนข้ามวันเวลา เขาจึงรู้วิธีเปิดฉากก่อนศัตรูทันตั้งตัว',
'ผู้รักษากระจกเหมันต์','เวย์รามองเห็นอนาคตผ่านน้ำแข็ง เธอผนึกเสี้ยวนาทีของศัตรูไว้ในกระจก',
'หัวใจอเมทิสต์','บรอนตื่นขึ้นใต้เหมืองเพลิงกาลพร้อมเสียงเรียกในผลึกกลางอก เขายืนแนวหน้าเพื่อตามหาเจ้าของเสียงนั้น',
'ผู้จุดตะเกียงฝัน','นีมาถือตะเกียงลอดพายุหิมะ แสงของมันพาผู้หลับใหลกลับจากฝันที่ไร้จุดจบ',
'นักระบำเงา','รูซ์ออกจากโรงละครในคืนที่ผู้ชมกลายเป็นเงา เขาอ่านจังหวะก้าวพลาดและปิดฉากการต่อสู้',
'ผู้ตามรอยผีเสื้อ','ไซล์ปล่อยผีเสื้อรัตติกาลออกสำรวจหอคอย เกสรสีม่วงที่มันทิ้งไว้ทำให้ศัตรูอ่อนแรง',
'ผู้ถือประกายอรุณ','แอชเชนพกเปลวไฟจากดวงอาทิตย์เก่า เขาใช้มันส่องทางให้ขบวนผู้ลี้ภัยผ่านคืนอันยาวนาน',
'ป้อมทองเคลื่อนที่','ทาลารับช่วงโล่จากผู้พิทักษ์สะพาน เธอจะไม่ยอมถอยตราบใดที่ยังมีใครอยู่ข้างหลัง',
'ช่างกลแห่งหอนาฬิกา','พิโกซ่อมนกกลตัวแรกด้วยเฟืองที่เก็บจากซากเมือง วันนี้มันช่วยทั้งสำรวจและดูแลเพื่อนร่วมทีม',
'ผู้เพาะเมล็ดฤดู','เซนนาพกเมล็ดพันธุ์จากป่าที่ฤดูกาลหยุดหมุน เธอใช้ใบไม้รักษาเพื่อนและหยุดศัตรูด้วยพิษ',
'นักเดินทางย้อนกาล','วอสแลกความทรงจำหนึ่งวันกับทรายในนาฬิกา เมื่อทรายไหลย้อน เขาจะได้โอกาสลุกขึ้นอีกครั้ง']
normalLore.forEach(([head,bio],k)=>{lore[2*(NORMAL0+k)]=head;lore[2*(NORMAL0+k)+1]=bio})
let gi=0,gf='ทั้งหมด',gt=0
const gn=i=>rareLike(i)?heroName(i):legends[i-15][0],gg=i=>i<15?'Rare':isNormal(i)?'Normal':gradeOf(i-15)
const stillPortrait=matchMedia('(prefers-reduced-motion: reduce)')
let idleFrame=0, idleResize=null
function stopPortrait(){
 cancelAnimationFrame(idleFrame);idleResize?.disconnect();idleResize=null
}
function mountPortrait(c,a,i){
 if(!c.isConnected||i!==gi)return
 stopPortrait()
 const src=a.getContext('2d'),W=a.width,H=a.height,pixels=src.getImageData(0,0,W,H),p=pixels.data
 // Remove detached atlas spill at the cell margins, keeping interior ornaments.
 const seen=new Uint8Array(W*H),queue=new Int32Array(W*H)
 for(let id=0;id<seen.length;id++){
  if(seen[id]||p[4*id+3]<28)continue
  let n=1,edge=false;queue[0]=id;seen[id]=1
  for(let z=0;z<n;z++){
   let q=queue[z],x=q%W,y=q/W|0
   if(x<3||x>=W-3||y<2||y>=H-2)edge=true
   for(let k of [q-1,q+1,q-W,q+W]){
    if(!seen[k]&&p[k*4+3]>=28&&Math.abs(k%W-x)<2){seen[k]=1;queue[n++]=k}
   }
  }
  if(edge&&n<W*H*.012)for(let z=0;z<n;z++)p[queue[z]*4+3]=0
 }
 // Edge contrast at native texel spacing, before enlargement.
 const clean=new Uint8ClampedArray(p)
 for(let q=W+1;q<W*(H-1)-1;q++){
  let k=4*q;if(!p[k+3])continue
  for(let ch=k;ch<k+3;ch++){
   let v=p[ch],blur=(p[ch-4]+p[ch+4]+p[ch-4*W]+p[ch+4*W])*.25
   clean[ch]=v+Math.max(-28,Math.min(28,(v-blur)*.88))*p[k+3]/255
  }
 }
 p.set(clean);src.putImageData(pixels,0,0)
 const ctx=c.getContext('2d'),canvas=document.createElement('canvas'),g=canvas.getContext('2d',{willReadFrequently:true})
 const calm=[1,6,11,16,21,26].includes(i),period=3.65+(i*7%11)*.104+(calm?.65:0)
 let w,h,base,out,rgba,mesh,nx,ny,last=-100,prev='',padding
 const clamp=v=>Math.min(1,Math.max(0,v)),smooth=v=>clamp(v)**2*(3-2*clamp(v))
 function size(){
  const dpr=Math.min(devicePixelRatio||1,2),scale=Math.min(c.clientWidth/W,c.clientHeight/H)*.967
  if(!scale)return
  const factor=Math.min(scale*dpr,1100/H)
  let key=[Math.round(factor*W),Math.round(factor*H)].join()
  if(key===prev)return
  prev=key;padding=Math.ceil(factor*H*.014)+2
  w=canvas.width=c.width=Math.round(W*factor)+padding*2;h=canvas.height=c.height=Math.round(H*factor)+padding
  g.imageSmoothingQuality='high';g.drawImage(a,padding,padding,w-2*padding,h-padding)
  base=g.getImageData(0,0,w,h).data
  out=ctx.createImageData(w,h);rgba=out.data
  mesh=[];nx=Math.ceil(w/12)+1;ny=Math.ceil(h/12)+1
  for(let j=0;j<ny;j++)for(let k=0;k<nx;k++){
   let x=(k*12-padding)/(w-2*padding),y=(j*12-padding)/(h-padding)
   // Joint weights: ankle lock, hips, rib cage, neck, hands, outer cloth.
   let chest=1-smooth((y-.34)/.39),head=1-smooth((y-.22)/.125),side=x-.5
   let arm=smooth((Math.abs(side)-.11)/.18)*smooth((y-.26)/.16)*(1-smooth((y-.54)/.17))
   let cloth=smooth((Math.abs(side)-.20)/.25)*smooth((y-.15)/.18)*(1-smooth((y-.69)/.16))
   if(i===0)cloth=Math.max(cloth,smooth((.5-x)/.34)*smooth((y-.09)/.09)*(1-smooth((y-.35)/.12)))
   let hair=smooth((.19-y)/.14)*smooth((Math.abs(side)-.04)/.25)
   mesh.push({chest,head,side,arm,cloth,hair,lag:y*4+side*2,dx:0,dy:0})
  }
  pose(performance.now())
 }
 function pose(now){
  if(!base)return
  let phase=now*.0062831853/period+i*1.37,s=Math.sin(phase),breathe=s+.12*Math.sin(2*phase-.8),sway=Math.sin(phase-.85),delay=Math.sin(phase-.42)
  let amp=stillPortrait.matches?0:h*(calm?.004:.0057)
  for(let v of mesh){
   let {chest,head,side,arm,cloth,hair,lag}=v
   let flutter=Math.sin(phase*2-lag)*.58+Math.sin(phase-lag)*.42
   v.dx=amp*(.36*sway*chest+.16*head*delay+side*(chest-head)*breathe+arm*side*.8*delay+cloth*.85*flutter+hair*.44*flutter)
   v.dy=amp*(-chest*breathe+head*(.16*breathe-.14*delay+side*.22*sway)+arm*.33*delay+cloth*flutter+hair*.35*flutter)
  }
  let stride=w*4
  for(let y=0;y<h;y++){
   if(y>=h*.88){rgba.set(base.subarray(y*stride),y*stride);break}
   let line=(y/12|0)*nx,t=y%12/12
   for(let x=0;x<w;x+=12){
    let k=line+x/12,l=mesh[k],r=mesh[k+1],u=mesh[k+nx],v=mesh[k+nx+1]
    let dx=l.dx+(u.dx-l.dx)*t,dy=l.dy+(u.dy-l.dy)*t
    let sx=(r.dx+(v.dx-r.dx)*t-dx)/12,sy=(r.dy+(v.dy-r.dy)*t-dy)/12
    for(let j=x,lim=Math.min(x+12,w);j<lim;j++,dx+=sx,dy+=sy){
     let X=j-dx,Y=y-dy,ix=Math.floor(X),iy=Math.floor(Y),pos=(y*w+j)*4
     if(ix<0||ix>=w-1||iy<0||iy>=h-1)continue
     let q=(iy*w+ix)*4,fx=X-ix,fy=Y-iy
     if(!(base[q+3]|base[q+7]|base[q+stride+3]|base[q+stride+7])){rgba[pos+3]=0;continue}
     for(let ch=0;ch<4;ch++,q++){
      let upper=base[q]+(base[q+4]-base[q])*fx,lower=base[q+stride]+(base[q+stride+4]-base[q+stride])*fx
      rgba[pos+ch]=upper+(lower-upper)*fy
     }
    }
   }
  }
  ctx.putImageData(out,0,0)
 }
 function tick(now){
  if(!c.isConnected||$('gallery').hidden||gi!==i)return
  if(!document.hidden&&!panel.open&&now-last>=40){pose(now);last=now}
  idleFrame=requestAnimationFrame(tick)
 }
 size();idleResize=new ResizeObserver(size);idleResize.observe(c)
 if(!stillPortrait.matches)idleFrame=requestAnimationFrame(tick)
}

function paintHero(c,i,thumb=false){
if(!thumb&&c.dataset.hero===String(i))return

let img=isNormal(i)?normalArt[i]:i<15?rareArt[i]:legendHD[i-15]
if(!img.complete){img.addEventListener('load',()=>paintHero(c,i,thumb),{once:true});return}
let a=document.createElement('canvas')
a.width=img.width;a.height=img.height;a.getContext('2d').drawImage(img,0,0)
if(!thumb){if(gi===i&&c.isConnected){c.dataset.hero=i;mountPortrait(c,a,i)}return}
let g=c.getContext('2d');g.clearRect(0,0,c.width,c.height)
let k=thumb?c.width/a.width*1.12:Math.min(c.width/a.width,c.height/a.height)
g.drawImage(a,(c.width-a.width*k)/2,thumb?0:c.height-a.height*k,a.width*k,a.height*k)
}
const previewByName=Object.fromEntries(Object.entries({"Lark":"assets/legends/preview-lark.png","Brig":"assets/legends/preview-brig.png","Yura":"assets/legends/preview-yura.png","Miel":"assets/legends/preview-miel.png","Nero":"assets/legends/preview-nero.png","Kessa":"assets/legends/preview-kessa.png","Doran":"assets/legends/preview-doran.png","Vela":"assets/legends/preview-vela.png","Ravi":"assets/legends/preview-ravi.png","Chime":"assets/legends/preview-chime.png","Solen":"assets/legends/preview-solen.png","Thalya":"assets/legends/preview-thalya.png","Eiden":"assets/legends/preview-eiden.png","Amara":"assets/legends/preview-amara.png","Zereth":"assets/legends/preview-zereth.png"}).map(([name,src])=>{let img=new Image;img.src=src;return [name,img]}))
const spriteByName=new Map([...playableIds.map(i=>[heroName(i),pics[i]]),...Object.entries(previewByName)])
if(spriteByName.size!==playableIds.length+legends.length||legends.some(([name])=>!previewByName[name]))throw Error('Missing or duplicate hero sprite')
const actions22=[['ยืน',0,6,6,2],['เดิน',6,8,10,2],['วิ่ง',14,8,14,3],['โจมตี',22,12,15,1],['สกิล',34,16,14,1],['ไม้ตาย',50,24,16,1]]
const profiles27={
// foot line, left and right boot, half width, arm hinge, swing, mobility, fabric, magic
Lark:[100,-10,15,6,16,41,1,1,1,'#85ffda'],
Brig:[103,-12,12,7,12,28,.45,.7,.4,'#ffc667'],
Yura:[0,0,0,0,16,40,1,.96,1,'#a2e8ff'],
Miel:[104,-6,10,5,13,34,.8,1.15,1,'#ffda5c'],
Nero:[102,-6,8,5,14,39,1,.95,.85,'#cda3ff'],
Kessa:[105,-9,16,6,14,39,1.1,1.1,1.15,'#ff9579'],
Doran:[101,-15,12,8,15,28,.58,.74,.28,'#88dfff'],
Vela:[104,-10,9,5,15,37,1,1,.94,'#a6ff73'],
Ravi:[106,-11,14,6,14,39,.9,1,.87,'#ffef95'],
Chime:[104,-10,17,5,12,39,.68,1.08,.9,'#ff9563'],
Solen:[100,-6,18,7,15,30,.96,.97,.98,'#ffce55'],
Thalya:[0,0,0,0,11,27,.58,.9,1.3,'#84f8ff'],
Eiden:[104,-10,9,6,17,42,1,.91,1.14,'#c19aff'],
Amara:[0,0,0,0,10,37,.65,1,1.28,'#ffbce4'],
Zereth:[102,-4,17,6,16,25,.68,.83,1.38,'#fa5978']}
function makeRig27(sheet,name,make){
 const [line,L,R,w,grip,hand,reach,agility,silk,ink]=profiles27[name],float=!line,heavy=agility<.85
 const {sin,cos,PI,round}=Math,tau=PI*2,clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)}
 const ctx=make(160,160).getContext('2d',{willReadFrequently:true})
 ctx.drawImage(sheet,0,0,160,160,0,0,160,160)
 const raw=ctx.getImageData(0,0,160,160),buf=raw.data,feet=[]
 for(const center of [L,R]){
  if(float)break
  const left=64+center-w,height=112-line
  let boot=make(w*2+1,height),bg=boot.getContext('2d')
  bg.putImageData(ctx.getImageData(left,line,w*2+1,height),0,0)
  for(let y=line;y<112;y++)for(let x=left;x<=left+2*w;x++)buf[(y*160+x)*4+3]=0
  feet.push(boot)
 }
 const body=make(160,160),b=body.getContext('2d'),dest=b.createImageData(160,160),out=dest.data
 const mask=new Float32Array(160*160*5)
 for(let y=10;y<134;y++)for(let x=4;x<145;x++){
  const k=(y*160+x)*5,side=x-64,above=112-y
  mask[k]=ease((above-4)/36)
  mask[k+1]=ease((side-grip+5)/16)*ease((above-7)/16)*ease((hand+17-above)/15)
  mask[k+2]=ease((-side-8)/20)*ease((above-4)/18)*ease((60-above)/20)
  mask[k+3]=ease((above-39)/14)
  mask[k+4]=ease((above-9)/16)*ease((38-above)/14)*ease((-side-1)/15)
 }
 function paint(g,m,u,entry=1,clock=u,slot=0){
 const cycle=tau*u,walk=m===1,run=m===2,move=walk||run,attack=m===3,spell=m===4,ult=m===5
 const pulse=(start,peak,end)=>ease((u-start)/(peak-start))*(1-ease((u-peak)/(end-peak)))
 const wind=m>=3?pulse(0,attack?.265:.29,attack?.47:.54):0,
 thrust=attack?pulse(.28,.52,1):spell?pulse(.31,.59,1):ult?pulse(.35,.62,1):0
 const gait=move?entry:0,stride=(run?14:9)*agility,step=sin(cycle)*gait
 // horizontal drive, lift, torso lean, reach, hand lift, follow-through, strike time
 const styles={
 Solen:[[12,2,6,7,2,2,.47],[4,13,-2,4,10,5,.59],[0,4,-2,1,5,1,.51]],
 Thalya:[[-3,7,-3,4,7,2,.52],[7,10,4,3,4,5,.6],[0,5,1,2,4,2,.46]],
 Eiden:[[2,3,3,5,5,2,.45],[-3,10,-4,1,12,4,.61],[1,3,1,3,5,3,.5]],
 Amara:[[1,5,-1,2,3,5,.48],[-2,14,-3,3,9,3,.6],[0,6,0,1,5,4,.53]],
 Zereth:[[7,5,5,4,2,4,.53],[12,9,6,5,-3,3,.6],[-2,1,-3,3,5,1,.46]]
 }
 const tune=styles[name]?.[slot%3]||[[5,3,3,4,4,2,.46],[2,7,-1,2,8,3,.58],[0,2,0,1,3,2,.47]][slot%3]
 let [drive,jump,lean,reachX,reachY,echo,peak]=tune
 if(attack&&styles[name]){drive=name==='Solen'||name==='Zereth'?8:1;jump*=.28;lean*=.65;reachY*=.4;reachX*=.65}
 const custom=spell||attack&&styles[name],hit=custom?pulse(peak-.22,peak,.94):0
 const sweep=custom?sin(2*cycle)*pulse(.05,.48,.98)*echo:0
 const lift=custom?jump*pulse(.18,peak-.09,.83):0
 const air=lift+(ult?pulse(.22,.53,.93)*(heavy?3:float?13:8):0)
 const breath=sin(clock*tau/2.25),hover=float?(1-cos(clock*tau/2.25))*1.6:0
 const bob=(run?3.3:1.95)*agility*gait*(.5-.5*cos(2*cycle))
 const shift=custom?drive*hit-3*wind+step*.85:agility*((attack?10:3)*thrust-3.3*wind)+step*.85
 const rise=air+hover-4.4*wind+bob+(spell?1.4:attack?-1.2:0)*thrust
 const pitch=custom?lean*hit-wind*3+sweep*.42:(run?5:2.3)*gait+agility*(thrust*(attack?5:1.5)-wind*3.6)
 const armX=custom?reachX*hit-2*wind+sweep*.6:(attack?6:2)*thrust-2*wind-step*(run?3.6:2.2)
 const armY=custom?reachY*hit+2*wind+sweep:(attack?2:8)*thrust-2*wind+sin(clock*3.65)*.85+step*1.3
 const lag=sin(clock*3.1-.9),coat=gait*(run?4:2)+2.6*thrust
 const motion=breath*1.35*(1-gait*.72)
 g.clearRect(0,0,160,160);g.imageSmoothingEnabled=true
 const anchorX=64+shift,anchorY=112-rise
 function dot(x,y,r,color){g.fillStyle=color;g.fillRect(round(x)-r,round(y)-r,r*2+1,r*2+1)}
 function spark(x,y,r){for(let n=-r;n<=r;n++){dot(x+n,y,0,ink);dot(x,y+n,0,ink)}dot(x,y,0,'#fffde3')}
 function arc(cx,cy,r,f,len,color){for(let j=0;j<len;j+=.75/r)dot(cx+r*cos(f+j),cy+r*sin(f+j),0,color)}
 if(ult){
 let a=pulse(.04,.47,.96);g.globalAlpha=a
 for(let j=0;j<10;j++){let f=cycle*.72+j*tau/10,r=26+20*a
 arc(anchorX,anchorY-36,r,f,.49,ink);spark(anchorX+r*cos(f),anchorY-36+r*sin(f),round(3*a))}
 g.globalAlpha=1}
 // Two-link leg solver. Feet roll heel to toe, then pass beneath the hips.
 for(let j=1;j>=0&&!float;j--){
  let phase=(u+j*.5+.045)%1,stance=phase<.5,k=stance?phase*2:phase*2-1
  let dx=stride*(stance?1-2*k:2*ease(k)-1),lift=stance?0:sin(PI*k)**2*(run?9:5)
  const offset=j?R:L,hip=anchorX+offset*.64,hy=anchorY-19
  let ankleX=64+offset*(1-gait*.79)+dx*gait+shift*(custom?(j?.92:.46):attack?(j?.84:.28):.85)
  let ankleY=108-air-lift*gait+(custom?hit*(j?-1:1)*1.6:0)
  let vx=ankleX-hip,vy=ankleY-hy,d=Math.max(1,Math.hypot(vx,vy)),bend=Math.sqrt(Math.max(0,10*10-d*d*.25))
  let kneeX=hip+vx*.5+bend*vy/d,kneeY=hy+vy*.5-bend*vx/d
  g.lineJoin=g.lineCap='round'
  for(let [width,color] of [[w*1.55,'#191128'],[w*1.07,heavy?'#745344':'#462841'],[1.4,'#c58b57']]){
   g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(hip,hy);g.lineTo(kneeX,kneeY);g.lineTo(ankleX,ankleY);g.stroke()
  }
  g.save();g.translate(ankleX,ankleY);g.rotate(gait*(stance?0:sin(PI*k)*(.32-.56*k)));g.drawImage(feet[j],-w,line-108);g.restore()
 }
 // Joint-weighted sampling, fixed face proportions, delayed hair and cloak.
 for(let y=14;y<127;y++){
 let wave=sin(clock*3.8-y*.094),fade=ease((112-y)/17)
 for(let x=6;x<142;x++){
 const p=y*160+x,k=p*5,upper=mask[k],a=mask[k+1]*reach,tail=mask[k+2]*silk,head=mask[k+3],near=mask[k+4]
 let xx=x-shift-pitch*upper-armX*a+tail*(coat+wave*1.65)+near*step*3.2-head*lag*.62
 let yy=y+rise*(float?1:.68+.32*fade)+motion*upper+armY*a+tail*(wave*1.8+coat)+head*.46*lag-near*(step*1.7+wind)+ (float?gait*sin(cycle*2+x*.16)*1.45*(1-upper):0)
 let ix=xx|0,iy=yy|0,q=(iy*160+ix)*4,z=p*4
 if(ix<0||ix>158||iy<0||iy>158||!(buf[q+3]|buf[q+7]|buf[q+643]|buf[q+647])){out[z+3]=0;continue}
 let fx=xx-ix,fy=yy-iy
 for(let l=0;l<4;l++,q++){
 let top=buf[q]+(buf[q+4]-buf[q])*fx,bt=buf[q+640]+(buf[q+644]-buf[q+640])*fx
 out[z+l]=top+(bt-top)*fy
 }
 }}
 b.putImageData(dest,0,0);g.drawImage(body,0,0)
 if(move){g.globalAlpha=gait*.8;for(let j=0;j<5;j++){let v=(u*2+j*.2)%1;dot(47-24*v,110-sin(v*PI)*(j+1),0,ink)}g.globalAlpha=1}
 if(m===5){
 let amp=pulse(.29,.58,.95),f=ease((u-.3)/.56)
 if(amp>0){
 g.globalAlpha=amp
 let cx=anchorX+27,cy=anchorY-32
 if(attack){let phi=-2.7+f*4.4;arc(cx,cy,28,phi-1.65,1.65,ink);arc(cx,cy,26,phi-1.2,1.2,'#fff8ca');spark(cx+28*cos(phi),cy+28*sin(phi),4)}
 else{
 let mx=102+f*28,my=cy-6*sin(f*PI),n=ult?8:5
 for(let j=0;j<n;j++){let t=cycle*1.5+j*tau/n,r=amp*(ult?22:14);spark(mx+r*cos(t),my+r*sin(t),j%2?2:3);arc(mx,my,r*.76,t,3/n,ink)}
 spark(mx,my,round(amp*7))
 }
 g.globalAlpha=1}
 }
 }
 return paint
}
const magic28={
Solen:['#ff5618','#ffde55','sun','มหาสุริยัน'],
Thalya:['#008def','#68fffc','tide','บัลลังก์มหาสมุทร'],
Eiden:['#8140ff','#ffabed','orbit','ดาราถล่มฟ้า'],
Amara:['#ff6ca5','#ffe29a','wings','บทเพลงแห่งแสงแรก'],
Zereth:['#c80f5b','#ff724b','eclipse','ราตรีสุริยคราส'],
Lark:['#00b696','#a5ffda','wind','จดหมายพันวายุ'],
Brig:['#c16920','#ffc356','gear','ขบวนรถข้ามเวลา'],
Yura:['#4885ff','#ccffff','ice','อักขระเหมันต์'],
Miel:['#ff8416','#fff68f','honey','รังผึ้งอำพัน'],
Nero:['#8931f8','#ff97f8','strings','ละครหุ่นเงา'],
Kessa:['#da2850','#ffd578','fan','ระบำจันทร์คู่'],
Doran:['#176bb7','#75eced','anchor','สมอผนึกทะเล'],
Vela:['#7123b0','#88ff8a','bloom','บุปผาพิษ'],
Ravi:['#df8e31','#85ffdf','sand','ทรายย้อนกาล'],
Chime:['#ef3459','#ffba6b','pulse','กลองสะเทือนฟ้า']}
function fx28(g,name,m,p,actor){
const [c,d,type]=magic28[name],ss=['sun','tide','orbit','wings','eclipse'].includes(type),u=m===5,
{PI,sin,cos,pow}=Math,T=PI*2,w='#fff7e0',dark='#0b0727'
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)},rand=n=>{let a=sin(n*127.1+3.58)*43925;return a-Math.floor(a)}
let charge=ease(p/.4),impact=u?.49:.42,t=clamp((p-impact)/(1-impact)),burst=1-(1-t)**3,
a=charge*(1-ease((p-.78)/.22)),lift=ease(p/.24)*(1-ease((p-.8)/.2)),flash=sin(PI*clamp(t*3)),power=ss?1:.82
g.save();g.translate(300,300)
function line(x,y,X,Y,col,width=1){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=col;g.lineWidth=width;g.stroke()}
function ring(x,y,r,ry,col,width=1,rot=0,start=0,end=T){g.beginPath();g.ellipse(x,y,r,ry,rot,start,end);g.strokeStyle=col;g.lineWidth=width;g.stroke()}
function glow(x,y,r,col,strength=1){if(r<1)return;g.save();g.globalAlpha*=clamp(strength);let z=g.createRadialGradient(x,y,0,x,y,r);z.addColorStop(0,col);z.addColorStop(.34,col+'89');z.addColorStop(1,col+'00');g.fillStyle=z;g.fillRect(x-r,y-r,r*2,r*2);g.restore()}
function star(x,y,r,col){g.fillStyle=col;g.beginPath();for(let k=0;k<8;k++){let v=k%2?r*.19:r,f=k*T/8;g.lineTo(x+cos(f)*v*.68,y+sin(f)*v)}g.closePath();g.fill()}
function disc(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,T);g.fill()}
function shard(x,y,ang,len,b,col){g.save();g.translate(x,y);g.rotate(ang);g.fillStyle=col;g.beginPath();g.moveTo(-len*.23,0);g.lineTo(0,-b);g.lineTo(len,0);g.lineTo(0,b);g.closePath();g.fill();line(0,0,len,0,w,1);g.restore()}
function bolt(x,y,X,Y,seed){let lx=x,ly=y;for(let k=1;k<=12;k++){let f=k/12,z=sin(PI*f)*(rand(k+seed+Math.floor(p*14)*80)-.5)*42,xx=x+(X-x)*f+z,yy=y+(Y-y)*f-z*.38;line(lx,ly,xx,yy,c,5);line(lx,ly,xx,yy,d,1.6);lx=xx;ly=yy}}
function slash(x,y,ang,r,sweep,col,thick){
 g.save();g.translate(x,y);g.rotate(ang);g.scale(1,.49)
 for(let l of [1,.42]){g.beginPath();g.arc(0,0,r,0,sweep);for(let k=36;k>=0;k--){let q=k/36,rr=r-Math.sin(q*PI)*thick*l;g.lineTo(cos(q*sweep)*rr,sin(q*sweep)*rr)}
 g.fillStyle=l===1?col:w;g.fill()}g.restore()
}
function seal(x,y,r,n,rot,col){
 ring(x,y,r,r,col,2);ring(x,y,r-6,r-6,col,.7)
 for(let j=0;j<n;j++){let f=rot+j*T/n,f2=f+T*(n===6?2:3)/n,rx=r*cos(f),ry=r*sin(f)
 line(x+rx,y+ry,x+r*cos(f2),y+r*sin(f2),col+'99',1)
 star(x+rx,y+ry,6,col)}
}
let bg=g.createRadialGradient(0,0,0,0,0,370);bg.addColorStop(0,'#100c28ff');bg.addColorStop(.63,'#0a0629ee');bg.addColorStop(1,'#120e2b00');g.fillStyle=bg;g.fillRect(-300,-300,600,600)
g.translate(sin(t*62)*flash*(ss?5:2),cos(t*47)*flash*3)
glow(0,-24,260,c,.35+.34*a)
for(let j=0;j<72;j++){let x=rand(j)*590-295,y=((rand(320+j)*600+600-p*90)%600)-300;star(x,y,rand(j+7)*2.5+.8,j%3?d:w)}
let foot=90+120*(1-lift)
for(let j=0;j<3;j++)ring(0,foot,92+29*j+burst*54,15+j*6+burst*10,j===1?d:c,1.7,0,p*6+j*2,p*6+j*2+5.4)
if(u){
 g.save();g.globalAlpha=clamp(a*1.4);g.scale(power,power);let r=104+charge*48+burst*56
 seal(0,-18,r,12,p*.87,d)
 for(let k=0;k<60;k++){let f=k*T/60-p*.5;line(cos(f)*(r+5),sin(f)*(r+5)-18,cos(f)*(r+(k%5?10:21)),sin(f)*(r+(k%5?10:21))-18,k%5?c:d,2)}
 if(type==='sun'||type==='eclipse'){
  let cy=-88,R=44+64*charge+burst*20
  glow(0,cy,R*2,c);for(let k=0;k<48;k++){let f=k*T/48+p*.65;shard(cos(f)*R,cy+sin(f)*R,f,(k%4?20:76)*(1+.4*sin(k+12*p)),k%4?3:9,k%3?c:d)}
  disc(0,cy,R,c);disc(0,cy,R-4,d);if(type==='sun'){glow(0,cy,R,w);ring(0,cy,R+8,R+8,w,2)}
  else{disc(-5,cy-3,R-5,'#090519');for(let j=0;j<7;j++){let f=j*T/7+.5*p;bolt(R*cos(f),cy+R*sin(f),278*cos(f),cy+270*sin(f),j*43)}}
 }else if(type==='orbit'){
 for(let j=0;j<5;j++){
 let f=p*.7+j*PI/5,angle=j*2+p*7,rx=r+37,ry=r*.39
 ring(0,-18,rx,ry,j%2?d:'#ac95ff',1.7,f)
 let x=cos(f)*cos(angle)*rx-sin(f)*sin(angle)*ry,y=-18+sin(f)*cos(angle)*rx+cos(f)*sin(angle)*ry
 glow(x,y,48,c);disc(x,y,13,d);disc(x+2,y+2,11,'#391760');ring(x,y,23,5,w,1.8,-.3);star(x-7,y-7,6,w)
 }
 }else if(type==='wings'){
 for(let side of [-1,1]){g.save();g.scale(side,1)
 for(let j=0;j<20;j++){let q=j/20,xx=55+q*60,yy=35-q*95,dx=176+99*q,dy=138-368*q-charge*20+18*sin(p*6)
 g.beginPath();g.moveTo(xx,yy);g.quadraticCurveTo(dx-38,dy+105,dx,dy);g.quadraticCurveTo(dx-46,dy+38,xx-20,yy-33);g.fillStyle=j%3===0?'#fff5d5':'#ffbfdc';g.fill();g.strokeStyle='#ff947f';g.stroke();line(xx,yy,dx,dy,d,1.8)}
 g.restore()}ring(0,-174,91,16,d,5);ring(0,-174,97,22,w,1)
 }else if(type==='tide'){
 for(let side of [-1,1]){g.save();g.scale(side,1)
 for(let j=0;j<23;j++){let o=j*4,f=p*9+j*.13;g.beginPath();g.moveTo(-105,147+o*.6);g.bezierCurveTo(288,206,325-o,-192+o,173-o*.4,-162+o+sin(f)*12);g.bezierCurveTo(90,-155+o,102,-62+o,163,-106+o);g.lineWidth=j%5?5:10;g.strokeStyle=j%5===0?d:j%2?'#1963da':'#22aeeb';g.stroke();star(182-o*.5+sin(f)*39,-170+o-cos(f)*22,5,w)}
 g.restore()}
 }else{
 for(let j=0;j<10;j++){
 let f=j*T/10+p*1.56,x=cos(f)*r,y=sin(f)*r-18
 switch(type){
 case 'wind':slash(0,0,f,r+18,1.55,d,12);shard(x,y,f+1,31,8,w);break
 case 'gear':shard(x,y,f,36,16,d);ring(x,y,14,14,w,3);break
 case 'ice':shard(x,y,f,74,17,'#86eaff');for(let k=-1;k<=1;k++)line(x-16*cos(k),y-16*sin(k),x+16*cos(k),y+16*sin(k),w,2);break
 case 'honey':seal(x,y,29,6,f,d);glow(x,y,29,d);break
 case 'strings':line(x,-300,x,y,d);shard(x,y,PI/2,26,14,c);disc(x-4,y,2,w);disc(x+4,y,2,w);break
 case 'fan':for(let k=-3;k<=3;k++)shard(x,y,f+k*.15,54,6,k%2?d:c);break
 case 'anchor':ring(x,y,21,11,d,5,f+1.5);line(x,y,x*1.42,y*1.42,w,3);break
 case 'bloom':glow(x,y,47,d);ring(x,y,10+8*sin(f*3),10+8*sin(f*3),d,2);shard(x,y,f,50,11,c);break
 case 'sand':line(x,y,-x,y,d);line(x,y,-x,-y,d,2);star(x,y,15,w);break
 case 'pulse':ring(0,0,32+j*19,32+j*19,j%2?c:d,2);star(x,y,12,w);break
 }}}
 g.restore()
}
g.save();g.globalCompositeOperation='lighter'
for(let j=0;j<(ss?104:52);j++){
 let f=rand(j+66)*T,r=(1-charge)*176+44+rand(j+12)*96+burst*176
 let x=r*cos(f),y=r*sin(f)-20
 g.globalAlpha=clamp((1-t)*(.4+rand(j+4)))
 line(x,y,x+cos(f)*(3+flash*52),y+sin(f)*(3+flash*52),j%3?c:d,1+rand(j+8)*2)
 if(j%6===0)star(x,y,3+flash*5,w)
}
g.restore()
let zoom=.56+lift*(ss?1.83:1.56)+flash*.23
g.imageSmoothingEnabled=false
for(let j=3;j>0;j--){g.globalAlpha=flash*.115;g.drawImage(actor,-64*zoom-j*13,foot-112*zoom,160*zoom,160*zoom)}
g.globalAlpha=1;g.drawImage(actor,-64*zoom,foot-112*zoom,160*zoom,160*zoom)
if(t>0){
 let sweep=sin(PI*clamp(t*1.35)),x=114+burst*54,y=-16
 g.save();g.globalAlpha=clamp(sweep*1.55)
 if(!u||type==='eclipse'||type==='wind'||type==='fan'){
 for(let k=0;k<(ss?4:2);k++){let rot=(k%2?-.57:.52)+k*.08
 slash(12+k*10,23-k*12,rot,136+burst*100-13*k,2.95*sweep+.03,k%2?d:c,ss?24:16)}
 }
 if(!u){
 if(type==='eclipse'||type==='strings'||type==='ice')bolt(24,1,210,-99,23)
 if(type==='orbit'||type==='gear'||type==='honey')seal(x,y,58,8,burst,d)
 if(type==='sun'||type==='wings'||type==='tide')for(let k=-3;k<=3;k++)shard(93,12,k*.24-.3,140*burst,7,k%2?d:c)
 }
 if(u&&ss){
 for(let j=0;j<7;j++){
 let q=clamp((t-j*.044)*2.1),xx=-211+j*70
 if(type==='orbit'||type==='sun'||type==='wings'){
 let px=xx+(type==='orbit'?120*(1-q):0),py=-311+q*465
 shard(px,py,type==='orbit'?-1.32:-PI/2,210,5+j%3*3,j%2?d:c);star(px,py,17,w)
 }else if(type==='tide'){shard(xx,196-190*q,-PI/2,180*q,14,d);star(xx,184-q*355,9,w)}
 else if(q<1)bolt(xx,-270,xx*.9,123,j*61)
 }}
 g.globalCompositeOperation='lighter';glow(x,y,110,c,sweep);star(x,y,30*sweep,w)
 ring(0,85,50+burst*238,12+burst*55,d,3)
 g.restore()
}
g.restore()
}
let miniTimer=0,play28=()=>{}
function miniHero(i){
 
 if(typeof ssrMotion!=='undefined'&&ssrMotion[i])return ssrMini(i)
 const box=$('spritePod')
 if(box.dataset.actor===String(i)&&isLegend(i))return
 cancelAnimationFrame(miniTimer);box.dataset.actor=i
 const name=gn(i),sheet=spriteByName.get(name),c=$('sprite22'),g=c.getContext('2d'),caption=$('move22')
 c.style.width=rareLike(i)?'':'calc(var(--sz)*2.12)'
 const fx=$('storm28'),fg=fx.getContext('2d'),high=i>=20&&i<25
 fx.hidden=true;box.classList.remove('casting28')
 const clips=actions22.map(row=>row.slice())
 if(isLegend(i)){clips[3][3]=12/(high?1.48:1.18);clips[5][3]=24/(high?3.2:2.35)}
 let demoSlot=0;clips[3][3]=12/1.12;clips[4][3]=16/(high?2.38:isLegend(i)?1.98:1.55);let mode=0,start=0,last=-100,rig=null,epoch=performance.now(),prev=-1
 function tick(now){
  if(!box.isConnected||box.dataset.actor!==String(i)||gi!==i||$('gallery').hidden||!sheet.naturalWidth)return
  if(!start)start=now
  let elapsed=(now-start)/1000
  if(mode===4&&rareLike(i)&&!chosen30.length)mode=isNormal(i)?0:5; if(!stillPortrait.matches&&elapsed>=clips[mode][2]*clips[mode][4]/clips[mode][3]){
    start=now;elapsed=0;mode=(mode+1)%(isNormal(i)?5:6);if(mode===4&&rareLike(i)&&!chosen30.length)mode=isNormal(i)?0:5;demoSlot=0;prev=-1
  }
  const [label,base,n,rate,cycles]=clips[mode],t=stillPortrait.matches?[0,.25,.5,.5,.56,.54][mode]:elapsed*rate/n
  let f=base+Math.floor(t*n)%n
  if(!document.hidden&&!panel.open&&(rig||mode===3||mode===4?now-last>=1000/48:prev!==f)){
   last=now;prev=f
   if(rig){
    let p=t%1,s=Math.min(1,t*3,(cycles-t)*3)
    let active=mode===5
    let beat=active?(p<.41?p*.79:p<.56?.324+(p-.41)*1.88:.606+(p-.56)*.894):p
    rig(g,mode,beat,s*s*(3-2*s),(now-epoch)/1000,mode===4?demoSlot:0)
    if(active){
     fx.hidden=false;fg.clearRect(0,0,600,600)
     const alpha=Math.min(1,p*9,(1-p)*8)
     fx.style.opacity=alpha
     box.classList.toggle('casting28',alpha>.48)
     fx28(fg,name,mode,p,c)
    }else if(!fx.hidden){fx.hidden=true;box.classList.remove('casting28')}
   }else{
    g.imageSmoothingEnabled=false;g.clearRect(0,0,160,160)
    if(mode===3||mode===4)bodyFrame29(g,i,f,64,112,1)
    else g.drawImage(sheet,(f%10)*160,Math.floor(f/10)*160,160,160,0,0,160,160)
   }
   if(mode===3||mode===4){
    fx.hidden=false;fx.style.opacity=Math.min(1,t*10,(1-t)*10)
    box.classList.toggle('casting28',t>.05&&t<.95)
    demo29(fg,i,mode,t,c,mode===3?-1:demoSlot)
   }else if(!rig){fx.hidden=true;box.classList.remove('casting28')}
   if(caption.textContent!==label)caption.textContent=label
   box.dataset.frame=f
  }
  if(!stillPortrait.matches)miniTimer=requestAnimationFrame(tick)
 }
 function jump(d){cancelAnimationFrame(miniTimer);let k=isNormal(i)?5:6;mode=(mode+d+k)%k;start=0;last=-100;prev=-1;tick(performance.now())}
 play28=(m,j=0)=>{demoSlot=j;jump(m-mode)};$('prev22').onclick=()=>jump(-1);$('next22').onclick=$('center22').onclick=()=>jump(1)
 $('center22').ariaLabel=name+' · เปลี่ยนท่าพิกเซล'
 g.clearRect(0,0,160,160)
 function init(){
 if(gi!==i||box.dataset.actor!==String(i)||!box.isConnected)return
 if(isLegend(i))rig=makeRig27(sheet,name,(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}))
 tick(performance.now())
 }
 if(sheet.naturalWidth)init();else sheet.addEventListener('load',init,{once:true})
}
let heroSizer,element25=-1,order25=0
function endGallery(){cancelAnimationFrame(miniTimer);stopPortrait();heroSizer?.disconnect();world.classList.remove('inside');world.removeAttribute('style');frame().document.body.classList.remove('compact');world.hidden=true;$('gallery').hidden=true}
const glyph25=j=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="'+[
'M4 5Q8 3 12 6Q16 3 20 5V20Q16 18 12 21Q8 18 4 20ZM12 6V20',
'M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z',
'M8 9a4 4 0 1 0 8 0a4 4 0 1 0-8 0M5 21a7 7 0 0 1 14 0M5 6a3 3 0 0 0 0 6M19 6a3 3 0 0 1 0 6M1 19Q1 15 5 15M23 19Q23 15 19 15',
'M12 2L20 5V11Q20 17 12 22Q4 17 4 11V5ZM12 7V16M8 11H16',
'M3 11L12 3L21 11M6 9V21H18V9M10 21V14H14V21',
'M10 3L7 6L3 7L2 11L5 13L8 12L10 15H14L16 12L19 13L22 11L21 7L17 6L14 3ZM6 11V20H18V11M12 16V20',
'M6 8A6 6 0 0 1 18 8V15L21 18H3L6 15ZM10 21H14',
'M13 2L5 14H11L10 22L19 9H13Z'
][j]+'"/></svg>'
function gallery(i=selected){
 panel.close();gf='ทั้งหมด';element25=-1;order25=0
 $('gallery').hidden=false
 $('gallery').innerHTML=`<header><button onclick="endGallery();Ency.open('hero',0,gi)" aria-label="กลับหน้าฮีโร่">‹</button><b>HEROES</b><span id=purse>◉　${coins.toLocaleString('en-US')}</span><button onclick="mail()" aria-label="จดหมาย">${glyph25(6)}</button><button onclick="endGallery();home()" aria-label="Lobby">${glyph25(4)}</button></header>
 <div id=commands></div><div id=identity></div>
 <div id=showcase><canvas id=portrait width=600 height=690></canvas><canvas id=storm28 width=600 height=600 hidden></canvas><div id=spritePod><button id=prev22 aria-label="ท่าก่อนหน้า">‹</button><button id=center22 title="แตะเพื่อเปลี่ยนท่า"><canvas id=sprite22 width=160 height=160></canvas><span id=move22></span></button><button id=next22 aria-label="ท่าถัดไป">›</button></div></div>
 <div id=folio></div>
 <aside><div id=bar25><select aria-label="กรองเกรด" onchange="gf=this.value;filter25()"><option value="ทั้งหมด">ทุกเกรด</option><option>Rare</option><option>SR</option><option>SSR</option></select><select aria-label="กรองธาตุ" onchange="element25=+this.value;filter25()"><option value="-1">ทุกธาตุ</option>${enames.map((n,k)=>'<option value="'+k+'">'+n+'</option>').join('')}</select><select aria-label="เรียงตาม" onchange="order25=+this.value;filter25()"><option value=0>ลำดับเดิม</option><option value=1>เกรดสูงสุด</option><option value=2>ดาวสูงสุด</option><option value=3>ชื่อ A–Z</option></select><button onclick="gallery(gi)">ล้างตัวกรอง</button><small id=total25></small></div>
 <div class=railWrap><button aria-label="เลื่อนซ้าย" onclick="slide25(-1)">‹</button><div id=rail></div><button aria-label="เลื่อนขวา" onclick="slide25(1)">›</button></div></aside>`
 $('rail').onwheel=e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();$('rail').scrollLeft+=e.deltaY}}
 railList();pickHero(i)
}
function slide25(d){$('rail').scrollBy({left:d*$('rail').clientWidth*.8,behavior:'smooth'})}
function filter25(){
 let ids=railList()
 if(ids.length)pickHero(ids.includes(gi)?gi:ids[0])
}
function railList(){
 let ids=[...Array.from({length:30},(_,i)=>i),...normalIds].filter(i=>(gf==='ทั้งหมด'||gg(i)===gf)&&(element25===-1||affinity[i]===element25))
 const grade=i=>['Normal','Rare','SR','SSR'].indexOf(gg(i)),stars=i=>rareLike(i)?H.starAt(i):-1
 if(order25)ids.sort((a,b)=>order25===1?grade(b)-grade(a):order25===2?stars(b)-stars(a):gn(a).localeCompare(gn(b)))
 $('total25').textContent=ids.length+' / '+(30+normalIds.length)+' ฮีโร่'
 $('rail').innerHTML=ids.map(i=>`<button data-id="${i}" aria-label="${gn(i)} ${gg(i)}" style="--rank:${ranks[gg(i)]}" onclick="pickHero(${i},rareLike(gi)?gt:0)"><canvas width=184 height=202></canvas><small>${gg(i)}</small><b>${gn(i)}</b>${stamp(affinity[i],18)}</button>`).join('')||'<p>ไม่พบฮีโร่ในตัวกรองนี้</p>'
 document.querySelectorAll('#rail button').forEach(b=>paintHero(b.firstChild,+b.dataset.id,true))
 return ids
}
function about25(){pop('heroBio',gn(gi),'<h3>'+(rareLike(gi)?lore[2*gi]:legends[gi-15][1])+'</h3><p>'+(rareLike(gi)?lore[2*gi+1]:legends[gi-15][5])+'</p>'+elementInfo(gi)+rules())}
function attach25(){
 let box=$('gearBox25');if(!box||world.hidden)return
 let r=box.getBoundingClientRect()
 Object.assign(world.style,{top:r.y+'px',left:r.x+'px',width:r.width+'px',height:r.height+'px'})
}
let moves25=[],chosen30=[]
function showMove25(j){
 document.querySelectorAll('#skills25 button').forEach((el,k)=>el.setAttribute('aria-pressed',k===j))
 let [n,d]=moves25[j];$('note25').innerHTML='<b>'+n+'</b>　'+d
}
function readSkills30(){return frame().loadout30().map(o=>({...o,key:!o.passive&&gi<15?skAt(gi,o.slot).fx:o.passive?['haste','stone','heart','wind','mark','sun','ward','leaf','guard','orbit','clock','veil','wave','pierce','burn','nova','pearl','hunt'][o.kind]||'ward':build29[o.kind]}))}
// linkBuild30, syncBagTab: studio.js เรียกผ่าน parent
function linkBuild30(i,z){
 if(!world.hidden){
 if(H.buildFor(i)!==z)H.chooseSet(i,z)
 if(!$('gallery').hidden&&gi===i)chosen30=readSkills30()
}
}
function syncBagTab(tab){
 if(world.hidden||$('gallery').hidden)return
 gt=tab===2||tab===3?tab:1
 document.querySelectorAll('#folio nav button').forEach((el,j)=>el.classList.toggle('on',j===gt))
}
function pickHero(i,t=0){
 let rare=rareLike(i),l=legends[i-15],e=affinity[i],state=rare?H.profile(i):null
 chosen30=rare?readSkills30():[]
 if(!rare)t=0
 gi=i;gt=t;heroSizer?.disconnect()
 if(rare)selected=i
 document.querySelectorAll('#rail button').forEach(b=>{let on=+b.dataset.id===i;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})
 document.querySelector('#rail .on')?.scrollIntoView({block:'nearest',inline:'nearest'})
 $('showcase').style.setProperty('--light',ecol[e]+'60');paintHero($('portrait'),i);miniHero(i)
 let team='endGallery();H.arrange('+Math.max(0,state?.pos??0)+')'
 $('commands').innerHTML=[[0,'ประวัติ','about25()'],[2,'จัดทีม',team],...(rare?[[1,'อัปดาว',state.pos>=0?team:"pop(\'upgrade\',gn(gi),\'<p>เพิ่มฮีโร่เข้าทีมก่อนอัปดาว</p>\'+\'<button onclick=H.arrange(0)>จัดทีม</button>\')"],[3,'ฝึกดวล','endGallery();fight(gi,'+state.b+')']]:[[7,'ธาตุ','about25()']])].map(([j,n,f])=>`<button onclick="${f}"><i>${glyph25(j)}</i>${n}</button>`).join('')
 $('identity').style.setProperty('--rank',ranks[gg(i)])
 $('identity').innerHTML=`<span id=grade25>✦　${gg(i)}　✦</span><div id=sign>${gn(i)}</div><strong>${rare?lore[2*i]:l[1]}</strong><div id=stars25>${rare?'★'.repeat(state.z)+'☆'.repeat(10-state.z):'ตัวอย่าง · ยังลงทีมไม่ได้'}</div><div class=role25>${emblem(e)}　${rare?frame().heroRole(i):l[2]}</div><p>${rare?lore[2*i+1]:l[5]}</p>`
 world.hidden=!t;world.classList.toggle('inside',!!t);frame().document.body.classList.toggle('compact',!!t)
 let tabs=rare?`<nav>${['ภาพรวม','สกิล','อุปกรณ์','คลัง'].map((v,j)=>`<button class="${t===j?'on':''}" onclick="pickHero(gi,${j})">${v}</button>`).join('')}</nav>`:''
 let pane=$('folio');pane.classList.toggle('editing',!!t);pane.scrollTop=0
 if(t){pane.innerHTML=tabs+'<div id=gearBox25></div>';frame().kit(i,state.b);frame().openLobbyBuild(i,[0,0,2,3][t]);frame().scrollTo(0,0);heroSizer=new ResizeObserver(attach25);heroSizer.observe($('gearBox25'));attach25();return}
 world.removeAttribute('style')
 let k=rare?frame().kit(i,state.b):null
 let stats=rare?[2,0,15,1,16,3,4,5].map((v,j)=>[`${frame().itemMeta.stat[v]}`,k.values[v].toLocaleString('en-US')+(v===4||v===5?'%':''),'♥✦✧⬡◈»✥✴'[j]]):[['สาย',l[2],'✦'],['พลังหลัก',l[3],'✧'],['ตำแหน่ง',l[4],'⬡'],['ธาตุ',enames[e],'◈'],['แพ้ทาง',enames[weakTo[e]],'▽']]
 moves25=[['โจมตีปกติ · '+labels29[normal29(i)],rare?'พลังพื้นฐาน '+k.base+' · ธาตุ'+enames[e]:'ธาตุ'+enames[e]],...(rare?chosen30.map(o=>[o.name+' · Lv.'+o.lv,o.desc]):[[l[6],l[7]+' · CD '+l[8]],[l[9],l[10]+' · CD '+l[11]],[l[12],l[13]]])]
 pane.innerHTML=(rare?`<div id=build25><span>★ ${state.z}/10　·　อุปกรณ์ ${frame().worn()}/6</span><div>${['A','B'].map((v,j)=>`<button class="${state.b===j?'on':''}" onclick="H.chooseSet(gi,${j});pickHero(gi)">Build ${v}</button>`).join(' ')}</div></div>`:'')+`<div id=stats25>${stats.map(([n,v,s])=>`<div><i>${s}</i>${n}<b>${v}</b></div>`).join('')}</div>${tabs}<div id=skills25>${moves25.map(([name],j)=>{let o=chosen30[j-1];return `<button title="${name}" onclick="showMove25(${j});play28(${j}?4:3,${j}-1)">${!j?'ปกติ':o?(o.passive?'ติดตัว':'กดใช้')+' Lv.'+o.lv:['','สกิล 1','สกิล 2','ติดตัว'][j]}${!j?spell(i,5,48,true):o?(i<15?(o.passive?pvPic(PV_OF[i][o.slot],48):skPic(i,o.slot,48)):spell(i,o.slot,48,true)):spell(i,j-1,48)}<small>${j?o?.name||name:'โจมตี'}</small></button>`}).join('')}</div><div id=note25></div>`
 if(!rare)pane.insertAdjacentHTML('afterbegin',ssrMotion[i]?`<div id=burst28><button onclick="play28(3)">▷ โจมตี</button><button onclick="play28(4)">◇ ${ssrMotion[i].skill}</button><button onclick="play28(5)">✦ ${ssrMotion[i].title}</button></div>`:`<div id=burst28><button onclick="play28(3)">▷ โจมตี</button><button onclick="play28(5)">✦ ${magic28[gn(i)][3]}</button></div>`)
 showMove25(moves25.length>1?1:0)
}
window.addEventListener('resize',attach25)

