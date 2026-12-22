# หมายเหตุ 23 ธ.ค. 2026: ผลของสคริปต์นี้อยู่ในเกมจริงแล้ว (garden/pvp.js, garden/coop.js) แก้ไฟล์จริงโดยตรง อย่ารันซ้ำ
# pvp.js -> pvp-next.js : สกิลชุดใหม่ (ตัวอย่าง) · Kiran ฟันเหนือเสียง · Mava คลื่นระฆัง · Roux มีดไกลขึ้น · ฟันใหญ่ · เสาธาตุสายเวท
import sys
G='/home/claude/hourfall/public/garden/'
s=open(G+'pvp.js').read()
def rep(a,b):
    global s
    if s.count(a)!=1: sys.exit(f'FAIL {s.count(a)}x: {a[:80]}')
    s=s.replace(a,b)
# --- Kiran ช่อง D ---
rep("{n:'รัวเข็มวินาที',cd:6,t:'คอมโบ',r:[95,50],s:'cast',d:'แทงรัว 4 ครั้งด้านหน้า ทุกครั้งที่โดนลดเวลารอของเข็มทลายเกราะ'}",
    "{n:'ฟันเหนือเสียง',cd:9,t:'พุ่งฟัน',q:1,r:[260,90],s:'cast',d:'พุ่งทะลุเป้าหมายไปมาแล้วฟัน 3 ครั้งรวดใน 1.5 วิ ทิ้งรอยเพลิงตามทาง ครั้งสุดท้ายระเบิดแสงแรงที่สุดและทำให้เกราะแตก'}")
rep("f=>{f.fl={n:4,t:0}}],","(f,o)=>{f.ss={n:3,t:0,o}}],")
rep("\n if(f.sw>0)for(const e of near(f,f.x,f.y-30,52))",
    "\n if(f.ss){const q=f.ss;q.t-=dt;if(q.t<=0){q.n--;q.t=.46;const o=q.o,last=q.n<=0,x0=f.x,y0=f.y;let tg=null\n   if(o&&!o.dead&&Math.abs(o.x-f.x)<340&&Math.abs(o.y-f.y)<140){const d=Math.sign(o.x-f.x)||f.f;blink(f,o.x+d*50,o.s,o.y);f.f=-d;tg=o}\n   add({k:44,fx:1,x:x0,y:y0-30,x2:f.x,y2:f.y-30,by:f,team:f.team,l:.34});add({k:45,fx:1,x:tg?tg.x:f.x+f.f*56,y:(tg?tg.y:f.y)-34,r:last?150:110,f:f.f,last:last?1:0,by:f,team:f.team,l:.4});snd('slash',f===S.me?.55:.2);if(last){S.shake=Math.max(S.shake,f===S.me?7:3);snd('heavy',f===S.me?.5:.2)}\n   for(const e of foes(f)){const cx=tg?tg.x:f.x+f.f*56;if(Math.abs(e.x-cx)<72&&Math.abs(e.y-f.y)<64){hurt(e,M(f,last?92:48),f,{kb:last?260:40});if(last&&!e.dead)e.br=3}}if(last)f.ss=null}}\n if(f.sw>0)for(const e of near(f,f.x,f.y-30,52))")
rep("hist:[],hp:0,sh:0,dead:RULE.dead,","hist:[],ss:null,hp:0,sh:0,dead:RULE.dead,")
# --- Mava ช่อง S: คลื่นระฆังวิ่งไกล ---
rep("{n:'เสียงสะเทือน',cd:7.5,t:'ผลัก',r:[150,55],s:'crush',d:'ตีระฆังส่งคลื่น ผลักศัตรูสองข้างกระเด็น ใช้ดันตกแท่นได้'}",
    "{n:'คลื่นระฆัง',cd:8.5,t:'คลื่นไกล',r:[320,60],s:'crush',d:'ตีระฆังส่งคลื่นเสียงวิ่งไปข้างหน้าไกล 320 ผลักศัตรูที่โดนกระเด็นและเดินช้า ใช้ดันตกแท่นได้'}")
rep("f=>{fx(17,f.x,f.y-20,170,f,.4);for(const e of foes(f))if(Math.abs(e.x-f.x)<170&&Math.abs(e.y-f.y)<60){hurt(e,M(f,150),f);push(e,(Math.sign(e.x-f.x)||f.f)*430,.36,-170)}}",
    "f=>{fx(17,f.x,f.y-20,90,f,.3);add({k:40,x:f.x+f.f*24,y:f.y,vx:f.f*560,vy:0,l:.6,by:f,team:f.team,hit:[],v:M(f,85)})}")
rep("for(const b of S.ents){b.t+=dt;if(b.fx)continue;const f=b.by,E=()=>foes(f);if(b.t>=b.l&&b.k!==11){b.off=1;continue}",
    "for(const b of S.ents){b.t+=dt;if(b.fx)continue;const f=b.by,E=()=>foes(f);if(b.t>=b.l&&b.k!==11){b.off=1;continue}\n  if(b.k===40){b.x+=b.vx*dt;for(const e of E())if(!b.hit.includes(e)&&e.inv<=0&&Math.abs(e.x-b.x)<30&&Math.abs(e.y-b.y)<62){b.hit.push(e);hurt(e,b.v,f);push(e,Math.sign(b.vx)*400,.32,-160);e.slow=1.6}continue}\n  if(b.k===41){if(!b.hit0&&b.t>=.34){b.hit0=1;add({k:42,fx:1,x:b.x,y:b.y,r:b.r,by:f,team:f.team,l:1.3})}continue}")
# --- Roux ช่อง D: มีดไกลขึ้น ---
rep("{n:'พัดมีดสั้น',cd:5.5,t:'ยิงกระจาย',r:[170,90],","{n:'พัดมีดสั้น',cd:6,t:'ยิงกระจาย',r:[270,90],")
rep("vx:Math.cos(a)*f.f*590,vy:Math.sin(a)*590,l:.36,","vx:Math.cos(a)*f.f*590,vy:Math.sin(a)*590,l:.5,")
# --- เสาธาตุสายเวท + ไฟ Ashen (ภาพล้วน) ---
rep("const CAST=[","const CAST0=[")
i=s.index("const CAST0=[");j=s.index("]]\n",i)+3
s=s[:j]+"\nconst CAST=CAST0;for(const[h,i]of[[2,0],[5,2],[9,1],[10,0]]){const g=CAST[h][i];CAST[h][i]=(f,o)=>{g(f,o);if(S.quiet)return;const t=o&&!o.dead&&o.x!==undefined?o:ghost(f);add({k:41,x:t.x,y:t.y,r:h===10?70:60,by:f,team:f.team,l:.4})}}\n"+s[j:]
# --- ฟันใหญ่ของตีธรรมดาสายประชิด ---
rep("if(A.n<h&&A.t>=A.p*A.d+A.n*.06){","if(A.n<h&&A.t>=A.p*A.d+A.n*.06){if(A.n===0&&front(f)&&f.mob==null&&!S.quiet)add({k:43,fx:1,x:f.x+f.f*36,y:f.y-36,r:f.d.role===0?80:70,f:f.f,by:f,team:f.team,l:.28});")
# --- VFX: วาดฟันใหญ่ และเสาธาตุ ---
rep(" if(b.k===17)boom(h,b.x,b.y,b.r,b.by);if(b.k===16)beam(b,s,o)",
    " if(b.k===17)boom(h,b.x,b.y,b.r,b.by);if(b.k===16)beam(b,s,o)\n if(b.k===45){const big=b.last;light(0,b.x,b.y,b.r*.75,big?.3:.2,o);star(0,b.x,b.y,b.r*.45,big?.26:.18,o);slash(0,b.x,b.y,b.r,b.f,.24,o);slash(3,b.x,b.y-6,b.r*.85,-b.f,.24,o);shock(3,b.x,b.y,b.r*(big?.7:.45),.3,o);emit(0,'spark',b.x,b.y,big?18:10,big?420:300,o);emit(3,'star',b.x,b.y,big?12:6,big?360:260,o);if(big){shock(0,b.x,b.y+30,b.r*1.05,.4,o);light(3,b.x,b.y,b.r*1.1,.3,o)}}\n if(b.k===43){slash(h,b.x,b.y,b.r,b.f,.26,o);slash(h,b.x+b.f*6,b.y-4,b.r*.72,b.f,.2,{...o,dim:(o.dim||0)+.25});light(h,b.x+b.f*20,b.y,b.r*.6,.18,o)}\n if(b.k===42){fxa({k:'shade',x:b.x,y:b.y-80,r:b.r*2.2,l:1,...o});light(h,b.x,b.y-30,b.r*2.4,.35,o);shock(h,b.x,b.y,b.r*2.2,.6,o);pillar(h,b.x,b.y,b.r*1.1,b.r*3.2,1.15,o);circle(h,b.x,b.y+1,b.r*1.5,1.2,o);emit(h,pick(TH[h][3]),b.x,b.y-30,18,360,{ang:-PI/2,arc:.7,...o});emit(h,'dust',b.x,b.y-6,12,260,{ang:-PI/2,arc:1.2,...o})}")
# ลูกไฟตก (k41) วาดเองก่อนกระแทก · ไม่ให้ ent() ทั่วไปวาด k>=40
rep("for(const b of S.ents)if((b.k<5||b.k>14&&b.k!==22)&&!VFX.ent(b)&&b.k!==15)ent(b)",
    "for(const b of S.ents)if(b.k<40&&(b.k<5||b.k>14&&b.k!==22)&&!VFX.ent(b)&&b.k!==15)ent(b)\n for(const b of S.ents){if(b.k===41&&b.t<.36){const p=Math.min(1,b.t/.34),M=[2,5,9,10].indexOf(b.by.h),c=['#ffe9b8','#9fe6ff','#c79bff','#ffb347'][M<0?3:M],x=b.x-150*(1-p)*(b.by.f||1),y=b.y-360*(1-p)-14;for(let i=1;i<6;i++)glo(x-(b.by.f||1)*-i*14*(1-p*.3),y-i*26,16-i*2,c,.45-i*.07);glo(x,y,26,c,.95);glo(x,y,12,'#ffffff',1)}\n  if(b.k===44){const a=1-b.t/b.l,dx=b.x2-b.x,L=Math.abs(dx)||1,d=Math.sign(dx)||1;g.save();g.globalCompositeOperation='lighter';for(const[w,c,al]of[[26,'#ff6a1f',.35],[14,'#ffb347',.6],[5,'#fff3c0',.95]]){const gr=g.createLinearGradient(b.x,0,b.x2,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,c);g.globalAlpha=a*al;g.strokeStyle=gr;g.lineWidth=w*a+1;g.lineCap='round';g.beginPath();g.moveTo(b.x,b.y);g.lineTo(b.x2,b.y2);g.stroke()}g.globalAlpha=a*.55;g.fillStyle='#ff8fd0';g.beginPath();g.ellipse((b.x+b.x2)/2,b.y2+30,L/2+20,5,0,0,7);g.fill();for(let i=0;i<6;i++){g.globalAlpha=a*.8;g.fillStyle=i%2?'#ffd05c':'#ff7ac8';g.fillRect(b.x+dx*Math.random(),b.y-18+Math.random()*36,10+Math.random()*24,2)}g.restore();g.globalAlpha=1}\n  if(b.k===40){const a=Math.min(1,(b.l-b.t)*4);for(let i=0;i<3;i++){g.globalAlpha=a*(.85-i*.25);g.strokeStyle=i?'#ffe3b0':'#fff7e0';g.lineWidth=5-i;g.beginPath();g.ellipse(b.x-Math.sign(b.vx)*i*16,b.y-34,16+i*6,40+i*8,0,Math.sign(b.vx)>0?-1.2:1.95,Math.sign(b.vx)>0?1.2:4.35);g.stroke()}g.globalAlpha=1}}")

# ======== สกิลเวอร์ 6 ท่า (สายกายภาพ) ========
rep("hist:[],ss:null,hp:0,sh:0,dead:RULE.dead,","hist:[],ss:null,sq:null,hp:0,sh:0,dead:RULE.dead,")
# ข้อความสกิล
rep("{n:'ฆ้องเรียกศึก',cd:8,t:'รวบ',r:[205,90],s:'crush',d:'ตีฆ้องดูดศัตรูรอบตัวเข้ามากองรวมกันและเดินช้า ต่อด้วยเสียงสะเทือนได้ทันที'}",
    "{n:'ระฆังสามกังวาน',cd:9.5,t:'คลื่นวงแหวน',r:[190,90],s:'crush',d:'ฟาดระฆังลงพื้น 3 ครั้ง คลื่นทองกว้างขึ้นทุกครั้งและทำให้ช้า ครั้งสุดท้ายระฆังยักษ์ตกครอบศัตรู ติดอยู่ 0.9 วิ'}")
rep("{n:'ธรณีแยก',cd:8.5,t:'กระโดดทุบ',q:1,r:[230,150],s:'crush',d:'กระโดดใส่เป้าหมายแล้วทุบพื้น รอบจุดตกเกราะแตกและเดินช้า'}",
    "{n:'ค้อนอุกกาบาต',cd:9.5,t:'ทุบจากฟ้า',q:1,r:[290,170],s:'crush',d:'กระโดดสูงพ้นจอ มีเงาเตือนจุดตก แล้วพุ่งทุบเหมือนอุกกาบาต ผลึกอเมทิสต์แทงขึ้นเป็นแนว เกราะแตกและเดินช้า'}")
rep("{n:'ฉากอำลา',cd:9.5,t:'ล่องหน',r:[0,0],s:'ward',self:1,d:'ล่องหน 2.6 วิ วิ่งเร็วขึ้น การโจมตีครั้งถัดไปแรงมาก'}",
    "{n:'ระบำร้อยมีด',cd:12,t:'ระบำ',q:1,r:[230,120],s:'cast',d:'หายตัวเป็นกลีบดอกไม้ โผล่แทงศัตรูรอบตัว 5 ครั้งจากหลายทิศ ระหว่างร่ายไม่โดนโจมตี จบด้วยกลีบดอกไม้ระเบิดทุกตัวที่โดน'}")
rep("{n:'กำแพงเคลื่อนที่',cd:8.5,t:'ชาร์จ',r:[170,50],s:'ward',d:'ยกโล่วิ่งชน ดันศัตรูไปข้างหน้าทั้งกลุ่ม และได้โล่'}",
    "{n:'กำแพงสามชั้น',cd:9,t:'พุ่งชน',r:[260,50],s:'ward',d:'ยกโล่พุ่งชนไกล ทิ้งภาพโล่ทอง 3 ชั้น ลากศัตรูติดไปด้วยแล้วระเบิดแสงรูปโล่ตอนจบ และได้โล่'}")
rep("{n:'พุ่งสายฟ้า',cd:7,t:'พุ่ง',r:[210,50],s:'cast',d:'พุ่งทะลุศัตรูเป็นสายฟ้า ใช้หนีหรือไล่ก็ได้'}",
    "{n:'สายฟ้าแปดทิศ',cd:9,t:'กระโดดสายฟ้า',q:1,r:[300,130],s:'cast',d:'กลายเป็นสายฟ้ากระโดดฟันศัตรูสูงสุด 4 ครั้งในพริบตา แล้วฟ้าผ่าลงทุกตัวที่โดนพร้อมกัน มึนสั้นๆ'}")
rep("{n:'ก้าวเพลิงถอย',cd:6.5,t:'ถอยหนี',r:[85,60],s:'burn',d:'ระเบิดไฟตรงที่ยืนแล้วกระโดดถอยหลัง ศัตรูที่โดนติดไฟ'}",
    "{n:'ดาบสุริยะแยกร่าง',cd:11,t:'แยกร่าง',q:1,r:[300,130],s:'burn',d:'แยกร่างเงาไฟ 3 ร่างพุ่งฟันเป้าหมายจาก 3 ทิศ ติดไฟ แล้วระเบิดเป็นเสาเพลิง'}")
# การร่าย
rep("[(f,o)=>{const T=.5,dx=clamp(o.x-f.x,-250,250),dy=clamp(o.y-f.y,-160,200);f.s=-1;f.jumps=2;f.vy=(dy-500*T*T)/T;f.fo={vx:dx/T,t:T,slam:1,v:M(f,135)};f.drop=-1}",
    "[(f,o)=>{const T=.8,dx=clamp(o.x-f.x,-300,300),dy=clamp(o.y-f.y,-160,200);f.s=-1;f.jumps=2;f.vy=(dy-500*T*T)/T;f.fo={vx:dx/T,t:T,slam:1,met:1,v:M(f,140)};f.drop=-1;if(!S.quiet)add({k:49,fx:1,x:f.x+dx,y:o.y,r:150,by:f,team:f.team,l:T})}")
rep("for(const e of near(f,f.x,f.y-30,100)){hurt(e,o.v,f,{area:1});e.br=4;e.slow=1.6}}",
    "for(const e of near(f,f.x,f.y-30,o.met?150:100)){hurt(e,o.v,f,{area:1});e.br=4;e.slow=1.6}if(o.met&&!S.quiet){add({k:48,fx:1,x:f.x,y:f.y,r:150,by:f,team:f.team,l:.9});S.shake=Math.max(S.shake,f===S.me?9:4)}}if(o.tw){for(const e of o.hit)if(!e.dead){hurt(e,M(f,55),f);push(e,Math.sign(o.vx)*360,.3,-180)}if(!S.quiet)add({k:45,fx:1,x:f.x+Math.sign(o.vx)*40,y:f.y-36,r:120,f:Math.sign(o.vx),last:1,p1:11,p2:11,by:f,team:f.team,l:.4})}")
rep("[f=>{shield(f,M(f,170),f);f.fo={vx:f.f*370,t:.62,ram:1,v:M(f,110),hit:[]}}",
    "[f=>{shield(f,M(f,150),f);f.fo={vx:f.f*540,t:.62,ram:1,tw:1,v:M(f,80),hit:[]}}")
rep("[f=>{f.fo={vx:f.f*760,t:.3,dash:1,v:M(f,140),hit:[]};f.jumps=0;f.inv=Math.max(f.inv,.18)}",
    "[(f,o)=>{f.sq={k:'chain',n:4,t:0,hit:[],o};f.inv=Math.max(f.inv,.5)}")
rep("f=>{fx(17,f.x,f.y-24,92,f,.5);for(const e of near(f,f.x,f.y-30,95)){hurt(e,M(f,140),f,{area:1});dot(e,f,16,0)}f.s=-1;f.vy=-270;f.jumps=1;f.fo={vx:-f.f*430,t:.34}}]",
    "(f,o)=>{f.sq={k:'clone',n:3,t:.05,o}}]")
rep("f=>{f.hide=2.6;f.dots=[];fx(17,f.x,f.y-30,60,f,.4)}","(f,o)=>{f.sq={k:'dance',n:5,t:0,m:[],o};f.inv=Math.max(f.inv,1.2);f.dots=[]}")
# Mava ช่อง 3: หาตัว CAST[1][2] แล้วแทน
i=s.index("const CAST0=[");row=s.index("\n",s.index("\n",i)+1)+1;j=s.index("\n",row)
r=s[row:j];k=r.rfind(",f=>{fx(17,f.x,f.y-26,205,f,.45);")
if k<0:sys.exit('mava cast not found')
s=s[:row]+r[:k]+",f=>{f.sq={k:'bell',n:3,t:0}}],"+s[j:]
# ลำดับท่า
rep("\n if(f.ss){","\n if(f.sq)seqTick(f,dt);\n if(f.ss){")
SEQ=r"""
function seqTick(f,dt){const q=f.sq;q.t-=dt;if(q.t>0)return;const Q=!S.quiet
 if(q.k==='bell'){const i=3-q.n,R=[115,150,190][i],last=q.n<=1;q.n--;q.t=.36;if(Q){add({k:46,fx:1,x:f.x,y:f.y,r:R,by:f,team:f.team,l:.5});snd('crush',f===S.me?.5:.2);S.shake=Math.max(S.shake,f===S.me?(last?8:4):2)}
  for(const e of near(f,f.x,f.y-30,R)){hurt(e,M(f,last?55:38),f,{area:1});e.slow=Math.max(e.slow,1.4);if(last){stun(e,.9);if(Q)add({k:47,fx:1,x:e.x,y:e.y,r:46,by:f,team:f.team,l:1})}}if(q.n<=0)f.sq=null;return}
 if(q.k==='dance'){q.n--;q.t=.2;const E=foes(f).filter(e=>!e.dead&&Math.abs(e.x-f.x)<250&&Math.abs(e.y-f.y)<140&&!(e.hide>0));if(!E.length){f.sq=null;return}
  const e=E[(4-q.n)%E.length],sd=q.n%2?1:-1,x0=f.x,y0=f.y;blink(f,e.x+sd*44,e.s,e.y);f.f=-sd;f.inv=Math.max(f.inv,.3);hurt(e,M(f,23),f);if(!q.m.includes(e))q.m.push(e)
  if(Q){add({k:44,fx:1,x:x0,y:y0-30,x2:f.x,y2:f.y-30,c:1,by:f,team:f.team,l:.3});add({k:45,fx:1,x:e.x,y:e.y-34,r:80,f:f.f,p1:8,p2:3,by:f,team:f.team,l:.3});snd('slash',f===S.me?.45:.18)}
  if(q.n<=0){for(const m of q.m)if(!m.dead){hurt(m,M(f,40),f);if(Q)add({k:45,fx:1,x:m.x,y:m.y-34,r:88,f:1,last:1,p1:3,p2:8,by:f,team:f.team,l:.45})}f.sq=null}return}
 if(q.k==='chain'){q.n--;q.t=.11;const E=foes(f).filter(e=>!e.dead&&!(e.hide>0)&&Math.hypot(e.x-f.x,e.y-f.y)<330);let e=E.filter(z=>!q.hit.includes(z)).sort((a,b)=>Math.hypot(a.x-f.x,a.y-f.y)-Math.hypot(b.x-f.x,b.y-f.y))[0]||E.find(z=>q.hit.includes(z))
  if(!e){f.sq=null;return}const sd=e.x>f.x?1:-1;if(Q)fx(16,f.x,f.y-34,1,f,.35,e.x,e.y-34);blink(f,e.x+sd*30,e.s,e.y);f.f=-sd;hurt(e,M(f,34),f);q.hit.push(e);if(Q)snd('magic',f===S.me?.4:.15)
  if(q.n<=0){for(const m of [...new Set(q.hit)])if(!m.dead){hurt(m,M(f,28),f,{area:1});stun(m,.35);if(Q)add({k:42,fx:1,x:m.x,y:m.y,r:36,by:f,team:f.team,l:.9})}if(Q)S.shake=Math.max(S.shake,f===S.me?6:2);f.sq=null}return}
 if(q.k==='clone'){let o=q.o;if(!o||o.dead||Math.abs(o.x-f.x)>360)o=q.o=foes(f).filter(e=>!e.dead&&Math.abs(e.x-f.x)<320&&Math.abs(e.y-f.y)<140).sort((a,b)=>Math.abs(a.x-f.x)-Math.abs(b.x-f.x))[0];if(!o){f.sq=null;return}
  const i=3-q.n,D=[[-1,0],[1,0],[0,-1]][i];q.n--;q.t=.18;if(Q){add({k:44,fx:1,x:o.x+D[0]*190,y:o.y-30+D[1]*210,x2:o.x,y2:o.y-30,by:f,team:f.team,l:.32});add({k:45,fx:1,x:o.x,y:o.y-34,r:90,f:D[0]||f.f,p1:10,p2:10,by:f,team:f.team,l:.3});snd('slash',f===S.me?.4:.15)}
  hurt(o,M(f,30),f);dot(o,f,10,0);if(q.n<=0){for(const e of near(f,o.x,o.y-30,95)){hurt(e,M(f,36),f,{area:1});dot(e,f,12,0)}if(Q)add({k:42,fx:1,x:o.x,y:o.y,r:62,by:f,team:f.team,l:1.2});f.sq=null}return}
 f.sq=null}
"""
i=s.index("function tickSt(f,dt){");s=s[:i]+SEQ+s[i:]
# AI: Roux ช่อง 2 / Ashen ช่อง 3
rep("case 17:go=me<.45&&thr||ad>90&&ad<330&&me>.5;break","case 17:go=inr&&(ad<200||late);break")
rep("case 100:case 102:","case 110:case 100:case 102:")
# เสาไฟของ Ashen ย้ายไปเปลวสุริยะ
rep("for(const[h,i]of[[2,0],[5,2],[9,1],[10,0]])","for(const[h,i]of[[2,0],[5,2],[9,1],[10,1]])")
# ภาพ: k45 ใช้สีตามพารามิเตอร์ · k44 สีชมพู · ของใหม่ k46-k50
rep("if(b.k===45){const big=b.last;light(0,","if(b.k===45){const big=b.last,P=b.p1??0,Q=b.p2??3;light(P,")
s=s.replace("star(0,b.x,b.y,b.r*.45,big?.26:.18,o);slash(0,b.x,b.y,b.r,b.f,.24,o);slash(3,b.x,b.y-6,b.r*.85,-b.f,.24,o);shock(3,","star(P,b.x,b.y,b.r*.45,big?.26:.18,o);slash(P,b.x,b.y,b.r,b.f,.24,o);slash(Q,b.x,b.y-6,b.r*.85,-b.f,.24,o);shock(Q,")
s=s.replace("emit(0,'spark',b.x,b.y,big?18:10,big?420:300,o);emit(3,'star',b.x,b.y,big?12:6,big?360:260,o);if(big){shock(0,b.x,b.y+30,b.r*1.05,.4,o);light(3,","emit(P,pick(TH[P][3]),b.x,b.y,big?18:10,big?420:300,o);emit(Q,pick(TH[Q][3]),b.x,b.y,big?12:6,big?360:260,o);if(big){shock(P,b.x,b.y+30,b.r*1.05,.4,o);light(Q,")
rep(" if(b.k===43){slash(h,"," if(b.k===46){shock(1,b.x,b.y-24,b.r,.45,o);light(1,b.x,b.y-30,b.r*.8,.25,o);circle(1,b.x,b.y+1,b.r*.85,.5,o);emit(1,'spark',b.x,b.y-10,10,300,{ang:-PI/2,arc:1.4,...o})}\n if(b.k===48){for(let i=-3;i<=3;i++)spikes(6,b.x+i*40,b.y,i?36:52,.85,o);shock(6,b.x,b.y-10,b.r*1.2,.5,o);emit(6,'rock',b.x,b.y-20,16,380,{ang:-PI/2,arc:1,...o});light(6,b.x,b.y-40,b.r,.35,o)}\n if(b.k===43){slash(h,")
rep("  if(b.k===44){const a=1-b.t/b.l,","  if(b.k===47){const a=Math.min(1,(b.l-b.t)*4),dy=Math.max(0,1-b.t/.18)*-160;g.save();g.translate(b.x,b.y+dy);g.globalAlpha=a*.85;g.fillStyle='#ffd05c55';g.strokeStyle='#ffe38a';g.lineWidth=4;g.beginPath();g.moveTo(-34,0);g.quadraticCurveTo(-34,-70,0,-76);g.quadraticCurveTo(34,-70,34,0);g.closePath();g.fill();g.stroke();g.fillStyle='#ffe38a';g.fillRect(-40,-4,80,7);g.beginPath();g.arc(0,-80,6,0,7);g.fill();g.restore();g.globalAlpha=1}\n  if(b.k===49){const p=b.t/b.l,r=b.r*(.45+.55*p);g.globalAlpha=.25+.45*p;g.fillStyle='#2a0f3a';g.beginPath();g.ellipse(b.x,b.y,r,r*.18,0,0,7);g.fill();g.strokeStyle='#c45cff';g.lineWidth=3;g.setLineDash([10,8]);g.beginPath();g.ellipse(b.x,b.y,b.r,b.r*.18,0,0,7);g.stroke();g.setLineDash([]);g.globalAlpha=1}\n  if(b.k===44){const a=1-b.t/b.l,")
rep("for(const[w,c,al]of[[26,'#ff6a1f',.35],[14,'#ffb347',.6],[5,'#fff3c0',.95]])","for(const[w,c,al]of(b.c?[[26,'#ff3f9e',.35],[14,'#ff9fd6',.6],[5,'#fff0fa',.95]]:[[26,'#ff6a1f',.35],[14,'#ffb347',.6],[5,'#fff3c0',.95]]))")
# Tala ภาพโล่ซ้อนระหว่างพุ่ง
rep("\n if(f.sq)seqTick(f,dt);","\n if(f.sq)seqTick(f,dt);if(f.fo&&f.fo.tw&&!S.quiet){f.fo.ti=(f.fo.ti||0)-dt;if(f.fo.ti<=0){f.fo.ti=.09;add({k:50,fx:1,x:f.x,y:f.y,f:Math.sign(f.fo.vx),by:f,team:f.team,l:.4})}}")
rep("  if(b.k===47){","  if(b.k===50){const a=1-b.t/b.l;g.globalAlpha=a*.6;g.fillStyle='#ffd05c33';g.strokeStyle='#ffe38a';g.lineWidth=3;g.beginPath();g.roundRect(b.x+b.f*18-14,b.y-74,28,66,10);g.fill();g.stroke();g.globalAlpha=1}\n  if(b.k===47){")

# ======== ภาพตัวละครชุดใหม่ HD (ช่อง 256) : Mava Clockbell ========
rep("const L=[...HERO.map(h=>['h'+h.n,'../assets/heroes/body-'+String(h.n+1).padStart(2,'0')+'-'+h.id+'.png'])",
    "const HDB={14:'body-15-voss-hd.webp?v=1',13:'body-14-senna-hd.webp?v=1',12:'body-13-pico-hd.webp?v=1',10:'body-11-ashen-hd.webp?v=1',8:'body-09-roux-hd.webp?v=1',7:'body-08-nima-hd.webp?v=1',6:'body-07-bron-hd.webp?v=1',0:'body-01-kiran-hd.webp?v=1',2:'body-03-oren-hd.webp?v=1',3:'body-04-lumi-hd.webp?v=1',4:'body-05-tev-hd.webp?v=1',5:'body-06-veyra-hd.webp?v=1',1:'body-02-mava-hd.webp?v=1',11:'body-12-tala-hd.webp?v=1',9:'body-10-sile-hd.webp?v=2'},L=[...HERO.map(h=>['h'+h.n,'../assets/heroes/'+(HDB[h.n]||'body-'+String(h.n+1).padStart(2,'0')+'-'+h.id+'.png')])")
rep("function sprite(im,fr,x,y,f,sx=1,sy=1){g.save();g.translate(x,y);g.scale(f*sx,sy);g.drawImage(im,fr%10*96,(fr/10|0)*96,96,96,-48,-88,96,96);g.restore()}",
    "const TNT=document.createElement('canvas');TNT.width=TNT.height=256;const lite=(i,c)=>i.width>2000?{of:i,c,width:i.width}:tint(i,c) // ภาพ HD ย้อมสีทีละเฟรม ไม่เก็บสำเนาทั้งแผ่น\nfunction sprite(im,fr,x,y,f,sx=1,sy=1){if(!im)return;g.save();g.translate(x,y);g.scale(f*sx,sy);if(im.width>2000){if(im.of){const t=TNT,c=t.getContext('2d');c.globalCompositeOperation='source-over';c.clearRect(0,0,256,256);c.drawImage(im.of,fr%10*256,(fr/10|0)*256,256,256,0,0,256,256);c.globalCompositeOperation='source-in';c.fillStyle=im.c;c.fillRect(0,0,256,256)}const K=im===IM.h6||im===IM.h6w||im===IM.h6f?.3565:.31;g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';if(im.of)g.drawImage(TNT,-120*K,-240*K,256*K,256*K);else g.drawImage(im,fr%10*256,(fr/10|0)*256,256,256,-120*K,-240*K,256*K,256*K)}else g.drawImage(im,fr%10*96,(fr/10|0)*96,96,96,-48,-88,96,96);g.restore()}")
rep("return A.m===2?q(22,11,t):A.m===3||A.m===5?q(34,15,t):q(50,24,t)}","const bg=BIG[f.h];return A.m===2?q(22,11,t):(bg!==undefined?A.i!==bg:A.m===3||A.m===5)?q(34,15,t):q(50,24,t)}")
rep("IM[k+'w']=tint(i,'#fff');IM[k+'f']=tint(i,'#8fe9ff')","IM[k+'w']=lite(i,'#fff');IM[k+'f']=lite(i,'#8fe9ff')")
rep("function frm(f){","const BIG={1:2,11:0} // ท่าสกิลใหญ่ของภาพชุดใหม่: Mava ช่อง D, Tala ช่อง A\nfunction frm(f){")
rep("if(f.s<0)return f.vy<-60?57:f.vy<140?58:61;","if(f.s<0){const hd=IM['h'+f.h]?.width>2000;return f.vy<-60?(hd?74:57):f.vy<140?(hd?75:58):(hd?76:61)}")
rep("f.at={m:i+3,t:0,d:.62,p:.4,i,","f.at={m:i+3,t:0,d:f.h===1&&i===2?1.25:f.h===9&&i===1?.95:.62,p:f.h===1&&i===2?.12:f.h===9&&i===1?.45:.4,i,")
rep("const i=3-q.n,R=[115,150,190][i],last=q.n<=1;q.n--;q.t=.36;","const i=3-q.n,R=[115,150,190][i],last=q.n<=1;q.n--;q.t=.4;")

# ======== โหมดลองสกิล ========
TRYJS=r"""
// ======== โหมดลองสกิล: เลือกฮีโร่ ยืนตีหุ่น 3 ตัว ไม่ตาย คูลดาวน์ไว ========
const TRY={on:0,h:0,fast:1,move:0}
;(()=>{const st=document.createElement('style');st.textContent=`#tryp{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:#0b0820cc;font-family:Mitr,sans-serif}#tryp[hidden]{display:none}#tryp .tpb{display:flex;flex-direction:column;align-items:center;gap:18px;padding:26px 30px;border-radius:24px;background:#1d1640;border:3px solid #6b5aa8;color:#fff3d6;max-width:92vw}#tryp h2{margin:0;color:#ffd56b;font-size:28px}#tryp p{margin:0;color:#d9ceff;font-size:15px}#tryp .tpg{display:grid;grid-template-columns:repeat(8,1fr);gap:10px}#tryp .tpg button{display:flex;flex-direction:column;align-items:center;gap:4px;padding:6px;border-radius:14px;border:3px solid #6b5aa8;background:#231a4a;color:#fff;font:inherit;font-size:14px;cursor:pointer}#tryp .tpg button:hover{border-color:#ffd56b}#tryp .tpg .fc{--s:74px;position:static;margin:0;border-radius:10px}#tryb{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:40;display:flex;gap:8px;font-family:Mitr,sans-serif}#tryb[hidden]{display:none}#tryb button{padding:7px 14px;border-radius:20px;border:2px solid #ffd56b;background:#1d1640e6;color:#fff3d6;font:inherit;font-size:14px;cursor:pointer}#tryb button.off{border-color:#6b5aa8;color:#b9addf}#tryt{position:fixed;left:50%;top:92px;transform:translateX(-50%);z-index:40;padding:4px 16px;border-radius:14px;background:#1d1640d9;color:#ffd56b;font:15px Mitr,sans-serif}#tryt[hidden]{display:none}#trb{position:absolute;left:calc(960*var(--u));top:calc(20*var(--u));width:calc(400*var(--u));height:calc(120*var(--u));font-size:calc(42*var(--u))}`;document.head.append(st)
 const p=document.createElement('div');p.id='tryp';p.hidden=true;document.body.append(p)
 const b=document.createElement('div');b.id='tryb';b.hidden=true;b.innerHTML='<button data-a=h>เปลี่ยนฮีโร่</button><button data-a=f>คูลดาวน์ไว</button><button data-a=m class=off>หุ่นขยับ</button><button data-a=x>ออก</button>';document.body.append(b)
 const t=document.createElement('div');t.id='tryt';t.hidden=true;t.textContent='โหมดลองสกิล · กด A S D ใส่หุ่น';document.body.append(t)
 b.onclick=e=>{const a=e.target.dataset?.a;if(!a)return;beep('tick',.4);if(a==='h')tryPick();if(a==='f'){TRY.fast^=1;e.target.classList.toggle('off',!TRY.fast)}if(a==='m'){TRY.move^=1;e.target.classList.toggle('off',!TRY.move)}if(a==='x')tryExit()}
 const fr=$('#fr');if(fr){const tb=document.createElement('button');tb.id='trb';tb.className=fr.className;tb.innerHTML='<span>ลองสกิล</span>';fr.after(tb);tb.onclick=()=>{beep('tick',.4);tryPick()}}
 if(/[?&]try/.test(location.search))setTimeout(tryPick,1500)})()
function tryPick(){const el=$('#tryp');el.hidden=false;el.innerHTML=`<div class=tpb><h2>โหมดลองสกิล</h2><p>เลือกฮีโร่ แล้วลองสกิลใส่หุ่น 3 ตัว · ไม่มีใครตาย · หุ่นที่ล้มจะกลับมาเอง</p><div class=tpg>${ORD.map(h=>`<button data-h="${h}">${fc(h)}<b>${HERO[h].name}</b></button>`).join('')}</div><button class="bt s tpx">ปิด</button></div>`
 el.querySelectorAll('[data-h]').forEach(x=>x.onclick=()=>{beep('go',.5);el.hidden=true;tryGo(+x.dataset.h)});el.querySelector('.tpx').onclick=()=>{beep('tick',.4);el.hidden=true}}
function tryGo(h){audio();const o=ORD.filter(x=>x!==h);TRY.on=1;TRY.h=h;team=[h,...o.slice(0,4)];me=h;Game.setup(team,o.slice(4,9),h);const S=Game.S;S.len=1e9;S.core.t=1e9;S.phase='count';enter();show('hud');trySpot(true);$('#tryb').hidden=false;$('#tryt').hidden=false}
function tryExit(){TRY.on=0;$('#tryb').hidden=true;$('#tryt').hidden=true;S.phase='idle';show('team')}
function trySpot(all){const m=S.me;if(!m)return;const E=S.F.filter(f=>f.team!==m.team),side=m.x>W-500?-1:1;E.forEach((e,k)=>{if(k<3){if(all||e.dead){Object.assign(e,{dead:0,hp:e.full,sh:0,dots:[],st:0,fz:0,at:null,fo:null});e.x=clamp(m.x+side*(170+k*80),20,W-20);e.y=m.y-20;e.s=-1;e.vx=e.vy=0;e.f=-side}}else{e.x=W-30;e.dead=0;e.st=9}});for(const f of S.F)if(f.team===m.team&&f!==m){f.x=30;f.st=9;f.dead=0}}
setInterval(()=>{if(!TRY.on)return;if(scr!=='hud'){if(scr!=='hud'&&$('#tryp').hidden){TRY.on=0;$('#tryb').hidden=true;$('#tryt').hidden=true}return}const m=S.me;if(!m)return;S.len=S.time+599;m.hp=m.full;if(m.dead){m.dead=.01}
 if(TRY.fast)for(let i=0;i<3;i++)m.cd[i]=Math.min(m.cd[i],.6)
 for(const f of S.F)if(f!==m){if(f.team===m.team){f.st=Math.max(f.st,1);f.at=null}else{const k=S.F.filter(e=>e.team!==m.team).indexOf(f);if(k>=3){f.st=Math.max(f.st,1);f.at=null;f.x=W-30;continue}if(!TRY.move){f.st=Math.max(f.st,.4);f.at=null;f.fo=null;f.sq=null;f.ss=null;f.cd=[99,99,99]}if(f.dead)setTimeout(()=>trySpot(false),700)}}},60)
"""
e=s.rstrip();assert e.endswith('}');s=e[:-1]+TRYJS+'\n}\n'

# ---------- พลังเข็มนาฬิกา: ตีปกติมีจำนวนครั้ง ใกล้ 4 ไกล 3 ครั้งสุดท้ายแรงพิเศษ แล้วต้องเติม ----------
rep("function control(f){","const MAG=f=>f.mob!=null?0:front(f)?4:3,RELOAD=f=>front(f)?.7:1,LAST=f=>front(f)?LASTM:LASTR,LASTM=2,LASTR=2\nfunction ammo(f,dt){const m=MAG(f);if(!m)return;f.mg??=m;f.mi=(f.mi||0)+dt;if(f.rl>0){f.rl-=dt;if(f.rl<=0){f.rl=0;f.mg=m;if(f===S.me)snd('tick',.45)}}else if(f.mg<m&&f.mi>1.5){f.mg=m;if(f===S.me)snd('tick',.3)}}\nfunction control(f){")
rep("if(I.atk&&f.acd<=0){const o=aim(","if(I.atk&&f.acd<=0&&!(f.rl>0)){const o=aim(")
rep("if(f.hst>0)f.at.d*=.7;if(f.s>=0&&front(f))f.vx=f.f*60;","if(f.hst>0)f.at.d*=.7;const mm=MAG(f);if(mm){f.mg=(f.mg??mm)-1;f.mi=0;if(f.mg<=0){f.mg=0;f.at.last=1;f.rl=f.rm=f.at.d+RELOAD(f)*(f.hst>0?.55:1);if(f===S.me)snd('heavy',.3)}}if(f.s>=0&&front(f))f.vx=f.f*60;")
rep("if(inR&&f.acd<=0&&o.inv<=0){attack(f,o);return}","if(inR&&f.acd<=0&&!(f.rl>0)&&o.inv<=0){attack(f,o);return}")
rep("hurt(A.o,f.d.atk*f.d.bw*1.1/h*(A.n===1?stealthHit(f):1),f,{})","hurt(A.o,f.d.atk*f.d.bw*1.1/h*(A.last?LAST(f):1)*(A.n===1?stealthHit(f):1),f,A.last&&A.n===h&&front(f)?{kb:220}:{})")
rep("r:f.d.role===0?80:70,f:f.f","r:(f.d.role===0?80:70)*(A.last?1.35:1),f:f.f")
rep("function use(f,i,o){const s=SKo(f,i);f.cd[i]=s.cd;","function use(f,i,o){const s=SKo(f,i);f.cd[i]=s.cd;if(f.rl>0)f.rl=Math.max(.05,f.rl-.5);else if(f.mg<MAG(f))f.mg++;")
rep("for(const k of['inv','br','buff','acd','imm'])f[k]-=dt;","for(const k of['inv','br','buff','acd','imm'])f[k]-=dt;ammo(f,dt);")
rep("f.dead=0;f.hp=f.full;f.inv=1.5;","f.dead=0;f.hp=f.full;f.inv=1.5;f.mg=undefined;f.rl=0;")
rep("return{num,tell,","return{MAG,ammo,num,tell,")
# ห้องเพื่อน: ส่งจำนวนครั้งและเวลาเติมไปด้วย
rep("f.tp,f.lk?f.lk.o.i:-1].join()","f.tp,f.lk?f.lk.o.i:-1,f.mg??9,Math.max(0,Math.ceil((f.rl||0)*20))].join()")
rep("ack tp lk'.split(' ')","ack tp lk mg rl'.split(' ')")
rep("tp:[0,1e6],lk:[-1,9]}","tp:[0,1e6],lk:[-1,9],mg:[0,9],rl:[0,60]}")
rep("f.lk=p.lk>=0&&S.F[p.lk]?","if(!pred||f.mi>.6){const w=pred?late:p,m=Game.MAG(f);f.mg=Math.min(m,w.mg);f.rl=w.rl/20;f.rm=Math.max(f.rl,f.rl>0?f.rm||0:0)}f.lk=p.lk>=0&&S.F[p.lk]?")
rep("if(S.phase!=='fight')return;f.acd-=dt;","if(S.phase!=='fight')return;f.acd-=dt;Game.ammo(f,dt);")
# หน้าจอ: วงรอบปุ่มตี และวงเติมที่เท้าของทุกคน
rep(" {const b=$('#bd'),c=Math.max(0,m.dc);"," {const b=$('#ba'),n=Game.MAG(m),r=m.rl>0,q=r?1-m.rl/(m.rm||1):0,k=r?'r'+(q*40|0):(m.mg??n)+'/'+n;let w=b.querySelector('.mgr');if(!w){w=document.createElement('i');w.className='mgr';b.append(w)}if(w.k!==k){w.k=k;const G=360/n,left=m.mg??n;w.style.background=r?`conic-gradient(#5fe9ff ${q*360}deg,#1b1436 0)`:'conic-gradient('+Array.from({length:n},(_,i)=>`#0000 ${i*G}deg ${i*G+7}deg,${i<left?left===1?'#ff5a3c':'#ffcf5c':'#3a2f66'} ${i*G+7}deg ${(i+1)*G-7}deg,#0000 ${(i+1)*G-7}deg ${(i+1)*G}deg`).join()+')'}b.classList.toggle('rel',r);b.classList.toggle('big',!r&&(m.mg??n)===1)}\n {const b=$('#bd'),c=Math.max(0,m.dc);")
rep("  status(f)\n","  status(f)\n  if(f.rl>0&&!f.dead&&f.mob==null&&!(f.hide>0&&f.team!==S.me?.team)){const y=floor(f),q=1-f.rl/(f.rm||1);g.lineWidth=5;g.strokeStyle='#1b1436';g.beginPath();g.ellipse(f.x,y,33,10,0,0,7);g.stroke();g.lineWidth=3;g.strokeStyle='#5fe9ff';g.beginPath();g.ellipse(f.x,y,33,10,0,-Math.PI/2,-Math.PI/2+Math.PI*2*q);g.stroke()}\n")

e=s.rstrip();assert e.endswith("}");s=e[:-1]+"""
;(()=>{const st=document.createElement('style');st.textContent=`#ba .mgr{position:absolute;inset:calc(-24*var(--u));border-radius:50%;-webkit-mask:radial-gradient(closest-side,#0000 88%,#000 89%);mask:radial-gradient(closest-side,#0000 88%,#000 89%);pointer-events:none}#ba.rel .ic{opacity:.4;filter:grayscale(1)}#ba.big{border-color:#ff5a3c;box-shadow:0 0 calc(34*var(--u)) #ff7a3c}`;document.head.append(st);const k=document.querySelector('#kh');if(k)k.innerHTML+='<br>ตีปกติ ใกล้ 4 ครั้ง ไกล 3 ครั้ง · ครั้งสุดท้ายแรงพิเศษ แล้วต้องรอเติม'})();
}
"""

# ---------- ห้องเพื่อน: ลิงก์เชิญ เข้าห้องเอง ต่อใหม่เมื่อหลุด และส่งเอฟเฟกต์สกิลใหม่ให้ครบ ----------
rep("CL.use('room')","CL.use('room','pvp-next')")
rep("u:S.ents.slice(-34).map(b=>[","u:S.ents.slice(-34).map(b=>b.k>=40?[b.k,b.team,b.x|0,b.y|0,b.t*20|0,Math.ceil(b.l*20),(b.k===44?b.x2:b.k===40?b.vx:b.r)|0,(b.k===44?b.y2:b.f)|0,b.k===45?(b.last?256:0)+(b.p1??0)*16+(b.p2??3):b.c?1:0,b.by.i,b.id].join():[")
rep("k=int(v[0],0,22),b={","k=int(v[0],0,60),b={")
rep("if(Game.PR(b)){b.vx=v[6];b.vy=v[7]}","if(k>=40){b.fx=1;b.f=v[7];if(k===44){b.x2=v[6];b.y2=v[7];b.c=v[8]}else if(k===40){b.vx=v[6];b.vy=0;b.r=0}else if(k===45){b.last=v[8]>>8&1;b.p1=v[8]>>4&15;b.p2=v[8]&15}}else if(Game.PR(b)){b.vx=v[6];b.vy=v[7]}")
rep(">3350)e.shift()",">12000)e.shift()")
rep("(f.fo&&!f.fo.dd||f.fe>0?2048:0)","(f.fo&&!f.fo.dd||f.fe>0||f.ss||f.sq?2048:0)")
rep("k:int(r.k,0,1e9)||0,sl}}","k:int(r.k,0,1e9)||0,c:typeof r.c==='string'&&/^[a-z0-9]{4,12}$/.test(r.c)?r.c:'',e:int(r.e,0,1e15)||0,sl}}")
rep("put({r:{v:1,st:r.st,","put({r:{v:1,c:N.code,e:N.ep,st:r.st,")
rep("function open(){my=mine();if(!my)return;","""const JC=(()=>{try{const c=new URLSearchParams(location.search).get('room')||'';return/^[a-z0-9]{4,12}$/.test(c)?c:''}catch(e){return''}})()
N.jc=JC;N.code=(()=>{let c='';try{c=sessionStorage.getItem('hf-room')||''}catch(e){}if(!/^[a-z0-9]{6}$/.test(c)){c=Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>'abcdefghjkmnpqrstuvwxyz23456789'[x%31]).join('');try{sessionStorage.setItem('hf-room',c)}catch(e){}}return c})()
N.link=()=>location.origin+location.pathname+'?room='+N.code
const byCode=c=>{let b=null,m=-1;for(const p of peers()){if(p.sameTab||p.kind!=='viewer')continue;const r=readRoom(p);if(r&&r.c===c&&r.e>m){m=r.e;b=p.peer}}return b}
function auto(){if(!N.jc||N.role||N.state!=='ok')return;const p=byCode(N.jc);if(p){N.jc='';join(p)}}
// ต่อใหม่ได้หมายเลขใหม่: เจ้าของห้องประกาศห้องเดิม เพื่อนขอช่องเดิมคืน
function again(){const id=mine();if(!id||id===my||!N.role)return;const old=my;my=id;if(N.role==='host'){N.host=id;N.ep=Date.now();for(const x of N.room.sl)if(x.p===old)x.p=id;for(const x of N.room.sl)if(x.p&&x.p!==id&&seen[x.p])seen[x.p].t=now();pub()}else reask(old)}
function reask(old){const h=N.room.sl[N.slot]?.h??A().me(),s=N.slot;if(N.on){N.on=false;S.remote=false;S.phase='idle'}done.play=0;N.slot=-1;joinT=now();gone=0;put({r:null,g:null,to:N.host,w:{q:++wq,s,h,o:old||0},i:inp})}
function open(){my=mine();if(!my)return;N.jc='';N.ep=Date.now();""")
rep("s.q=q.w.q;apply(","s.q=q.w.q;{const o=q.w.o,z=typeof o==='string'&&o!==my?L.findIndex(x=>x.p===o):-1;if(z>=0){const c=L.findIndex(x=>x.p===p.peer);if(c>=0&&c!==z)free(c);L[z].p=p.peer;if(N.on)hook(S.F[z],p.peer)}}apply(")
rep("if(c)put({n:N.nick||null});draw()}","if(c){put({n:N.nick||null});again()}draw()}")
rep("if(!r){if(!gone)gone=now();return}","if(!r){if(!gone)gone=now();return}")
rep("function guestPeers(){const q=peer(N.host)","function guestPeers(){const nh=N.room?.c&&byCode(N.room.c);if(nh&&nh!==N.host){N.host=nh;reask();return}const q=peer(N.host)")
rep("if(s>=0)N.slot=s\n","if(s>=0){if(N.on&&s!==N.slot)done.play=0;N.slot=s}\n")
rep("now()-gone>6000){leave(","now()-gone>25000){leave(")
rep("if(q||t-(seen[p]?.t||0)>4000)","if(q&&t-(seen[p]?.t||0)>3000||t-(seen[p]?.t||0)>8000)")
rep("if(N.role==='host')hostPeers();else if(N.role==='guest')guestPeers();","auto();if(N.role==='host')hostPeers();else if(N.role==='guest')guestPeers();")
rep("$('#mk').disabled=!ok;","if(Net.jc&&!note)tx($('#rst'),Net.state==='ok'?'กำลังหาห้องของเพื่อน… ให้เพื่อนเปิดหน้าห้องค้างไว้':'กำลังเชื่อมต่อ…');$('#mk').disabled=!ok;")
rep("$('#rstart').hidden=$('#rbal').hidden=Net.role!=='host'","$('#rstart').hidden=$('#rbal').hidden=Net.role!=='host';{const v=$('#ivb');if(v)v.hidden=Net.role!=='host';const w=$('#ivn');if(w)w.hidden=Net.role!=='guest'}")
e=s.rstrip();assert e.endswith("}");s=e[:-1]+"""
;(()=>{const st=document.createElement('style');st.textContent=`#ivb{left:calc(1673*var(--u));top:calc(36*var(--u));width:calc(620*var(--u));height:calc(116*var(--u));font-size:calc(42*var(--u));position:absolute}#ivb[hidden],#ivn[hidden]{display:none}#ivn{position:absolute;left:calc(1743*var(--u));top:calc(50*var(--u));width:calc(550*var(--u));box-sizing:border-box;font:max(16px,calc(38*var(--u))) Mitr,sans-serif;padding:calc(12*var(--u)) calc(24*var(--u));border-radius:calc(20*var(--u));border:calc(4*var(--u)) solid #ffcf5c;background:#0f0a26;color:#fff}@media(max-aspect-ratio:1/1){#ivb{left:calc(230*var(--u));top:calc(1900*var(--u))}}#ivl{position:fixed;inset:0;z-index:70;display:grid;place-items:center;background:#0b0820cc;font-family:Mitr,sans-serif;color:#fff3d6}#ivl div{background:#1d1640;border:3px solid #6b5aa8;border-radius:20px;padding:22px;width:min(560px,90vw);display:grid;gap:12px;text-align:center}#ivl input{font:16px monospace;padding:12px;border-radius:10px;border:2px solid #6b5aa8;background:#0f0a26;color:#fff;width:100%;box-sizing:border-box}#ivl button{font:inherit;padding:10px;border-radius:10px;background:#ffcf5c;color:#1b1436;border:0;cursor:pointer}`;document.head.append(st)
 const b=document.createElement('button');b.id='ivb';b.className='bt';b.hidden=true;b.textContent='ส่งลิงก์ชวนเพื่อน';$('#rm').append(b);{const w=document.createElement('input');w.id='ivn';w.maxLength=12;w.placeholder='ใส่ชื่อของคุณ';w.autocomplete='off';w.setAttribute('aria-label','ชื่อที่เพื่อนเห็น');w.hidden=true;w.value=Net.nick;w.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')w.blur()};w.onblur=()=>{w.value=$('#nk').value=Net.setNick(w.value);save();drawRoom()};$('#rm').append(w)}
 const box=u=>{const d=document.createElement('div');d.id='ivl';d.innerHTML='<div><b>ลิงก์ชวนเพื่อน</b><input readonly><button>ปิด</button></div>';const i=d.querySelector('input');i.value=u;d.querySelector('button').onclick=()=>d.remove();document.body.append(d);i.focus();i.select()}
 let tm=0;const done=()=>{b.textContent='คัดลอกลิงก์แล้ว';clearTimeout(tm);tm=setTimeout(()=>b.textContent='ส่งลิงก์ชวนเพื่อน',2500)}
 b.onclick=async()=>{beep('tick',.4);const u=Net.link();if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title:'HOURFALL PvP',text:'มาเล่น HOURFALL PvP ด้วยกัน',url:u});return}catch(e){if(e.name==='AbortError')return}}try{await navigator.clipboard.writeText(u);done()}catch(e){box(u)}}
 $('#inv').innerHTML='<b>ชวนเพื่อน</b><span>1. กด “สร้างห้อง”</span><span>2. กด “ส่งลิงก์ชวนเพื่อน” แล้วส่งให้เพื่อน</span><span>3. เพื่อนเปิดลิงก์ จะเข้าห้องของคุณเอง</span>'
 if(Net.jc){let n=0;const iv=setInterval(()=>{if(scr==='team'||++n>100){clearInterval(iv);show('room')}},100)}})();
}
"""

# ---------- หน้าต่างข้อมูลฮีโร่: บทบาท ค่าพลัง สกิล A S D และสกิลติดตัว (ใช้ร่วมกับโหมดตะลุยด่าน) ----------
rep("function show(n){scr=n;","function show(n){scr=n;$('#hinf')?.remove();")
rep("$('#rh_').innerHTML=ORD.map(","{const q=my??0;$('#rhi').innerHTML=`<span>${HERO[q].name} · ${RN[HERO[q].role]}</span>${[0,1,2].map(i=>si(q,i)).join('')}<b>ดูสกิล</b>`}$('#rh_').innerHTML=ORD.map(")
e=s.rstrip();assert e.endswith("}");s=e[:-1]+"""
// opt.use(h) เลือกตัวนี้ · opt.taken(h) มีคนเลือกแล้ว · opt.draft โหมดที่ดราฟสกิลแยก
function heroInfo(h,opt={}){$('#hinf')?.remove();const o=document.createElement('div');o.id='hinf';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');const cur=opt.cur?opt.cur():-1
 const draw=()=>{const d=HERO[h],m=d.rg==='m',tk=opt.taken?.(h),row=(ic_,k,n,sub,t)=>`<div class="hr">${ic_}<div><b>${k?`<kbd>${k}</kbd>`:''}${n}</b><small>${sub}</small><p>${t}</p></div></div>`
  o.innerHTML=`<div class="hx"><button class="hc_" aria-label="ปิด">×</button><div class="hs_">${ORD.map(x=>`<button data-h="${x}" class="${x===h?'on':''} ${opt.taken?.(x)?'tk':''}" aria-label="${HERO[x].name}">${fc(x)}</button>`).join('')}</div>
  <div class="hm"><div class="hl">${fc(h)}<h3>${d.name}</h3><em>${RN[d.role]}</em><dl><dt>HP</dt><dd>${fmt(d.hp)}</dd><dt>พลังโจมตี</dt><dd>${d.atk}</dd><dt>ระยะตี</dt><dd>${m?'ประชิด':'ไกล'}</dd><dt>ตีก่อนเติม</dt><dd>${m?4:3} ครั้ง</dd></dl></div>
  <div class="hk">${opt.draft?'<p class="hd_">โหมดนี้ดราฟสกิล A S D เอง ชุดนี้ใช้เมื่อไม่ได้ดราฟ ส่วนสกิลติดตัวได้เสมอ</p>':''}${row(ic(13),'',d.pas[0],'สกิลติดตัว · ทำงานเอง',d.pas[2])}${SKILL[h].map((k,i)=>row(si(h,i),'ASD'[i],k.n,k.t+' · คูลดาวน์ '+k.cd+' วิ',k.d)).join('')}</div></div>
  ${opt.use?`<button class="hu" ${tk||h===cur?'disabled':''}>${tk?'มีคนเลือกแล้ว':h===cur?'กำลังใช้ตัวนี้':'เลือก '+d.name}</button>`:''}</div>`
  o.querySelectorAll('.hs_ button').forEach(b=>b.onclick=()=>{beep('tick',.4);h=+b.dataset.h;draw()});o.querySelector('.hc_').onclick=()=>o.remove();const u=o.querySelector('.hu');if(u)u.onclick=()=>{beep('go',.4);o.remove();opt.use(h)}
  o.querySelector('.hs_ .on')?.scrollIntoView({inline:'center',block:'nearest'})}
 o.onclick=e=>{if(e.target===o)o.remove()};document.body.append(o);draw();o.querySelector('.hc_').focus({preventScroll:true})}
addEventListener('keydown',e=>{if(e.key==='Escape')$('#hinf')?.remove()})
{const st=document.createElement('style');st.textContent=`#rhi{position:absolute;left:calc(24*var(--u));right:calc(24*var(--u));top:calc(12*var(--u));height:calc(64*var(--u));display:flex;align-items:center;gap:calc(8*var(--u));padding:0 calc(10*var(--u)) 0 calc(20*var(--u));border-radius:calc(20*var(--u));border:calc(3*var(--u)) solid #ffcf5c;background:#3a2a6a;color:#fff6e0;font-size:calc(30*var(--u));white-space:nowrap}#rhi span{flex:1;text-align:left;overflow:hidden;text-overflow:ellipsis}#rhi .si{--s:calc(46*var(--u))}#rhi b{background:#ffcf5c;color:#1b1436;border-radius:calc(14*var(--u));padding:calc(2*var(--u)) calc(18*var(--u));font-weight:600}
#hinf{position:fixed;inset:0;z-index:65;display:grid;place-items:center;background:#0b0820cc;font-family:Mitr,sans-serif;color:#fff3d6}#hinf .hx{position:relative;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;width:min(940px,96vw);max-height:96dvh;padding:12px 16px 14px;border-radius:20px;background:#1d1640;border:3px solid #6b5aa8}#hinf button{font:inherit;color:inherit;cursor:pointer}
#hinf .hc_{position:absolute;right:8px;top:8px;width:40px;height:40px;border-radius:50%;border:2px solid #6b5aa8;background:#231a4a;font-size:24px;line-height:1;z-index:1}#hinf .hs_{display:flex;gap:6px;overflow-x:auto;margin-right:46px;padding:3px;flex:none;scrollbar-width:none}#hinf .hs_ button{flex:none;padding:0;border:2px solid #6b5aa8;border-radius:10px;overflow:hidden;background:#3a2c6c}#hinf .hs_ .on{border-color:#ffcf5c;box-shadow:0 0 0 2px #ffcf5c}#hinf .hs_ .tk{opacity:.4}#hinf .hs_ .fc{--s:clamp(38px,5.2vw,48px)}
#hinf .hm{display:grid;grid-template-columns:clamp(130px,22%,190px) 1fr;gap:16px;min-height:0;overflow:auto}#hinf .hl{display:flex;flex-direction:column;align-items:center;gap:3px;text-align:center}#hinf .hl .fc{--s:clamp(84px,21dvh,170px);border-radius:14px;border:2px solid #ffcf5c}#hinf h3{margin:4px 0 0;font-size:22px;line-height:1.1;color:#ffcf5c}#hinf .hl em{font-style:normal;color:#9af0c9;font-size:14px}#hinf dl{display:grid;grid-template-columns:auto auto;gap:1px 12px;margin:4px 0 0;font-size:13px;width:100%}#hinf dt{color:#bcb0e6;text-align:left}#hinf dd{margin:0;text-align:right}
#hinf .hk{display:flex;flex-direction:column;gap:7px}#hinf .hr{display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:center;padding:7px 12px 7px 8px;border-radius:14px;background:#2a1f52}#hinf .hr .si,#hinf .hr .ic{--s:48px}#hinf .hr b{font-size:16px;font-weight:600;color:#ffe9a8;margin-right:8px}#hinf .hr small{font-size:12.5px;color:#9af0c9}#hinf .hr p{margin:1px 0 0;font-size:14px;line-height:1.4;color:#f3edff}#hinf kbd{display:inline-grid;place-items:center;width:20px;height:20px;margin-right:6px;border-radius:50%;background:#ffcf5c;color:#1b1436;font:700 13px Mitr}#hinf .hd_{margin:0;font-size:13px;color:#ffd9a0}
#hinf .hu{flex:none;align-self:center;min-width:240px;padding:8px 24px;border:0;border-radius:14px;background:#ffcf5c;color:#1b1436;font-size:17px;font-weight:600}#hinf .hu:disabled{background:#4a3f78;color:#cfc4ea;cursor:default}@media(max-height:450px){#hinf .hx{gap:6px;padding:7px 14px 8px;width:97vw;max-height:99dvh}#hinf .hs_ .fc{--s:32px}#hinf .hc_{width:34px;height:34px;top:6px;font-size:20px}#hinf .hk{gap:5px}#hinf .hr{padding:3px 10px 4px 7px}#hinf .hr .si,#hinf .hr .ic{--s:42px}#hinf .hr p{font-size:13px;line-height:1.32}#hinf .hr b{font-size:15px}#hinf .hu{padding:4px 24px;font-size:15px}#hinf h3{font-size:19px}}@media(max-width:560px){#hinf .hm{grid-template-columns:1fr}#hinf dl{max-width:220px}}`;document.head.append(st)
 const b=document.createElement('button');b.id='rhi';b.setAttribute('aria-label','ดูข้อมูลและสกิลของฮีโร่');$('#rhp p').replaceWith(b);const mine=()=>Net.room?.sl.find(x=>x.p===Net.myId())?.h??0;b.onclick=()=>{beep('tick',.4);heroInfo(mine(),{cur:mine,taken:h=>!!Net.room?.sl.some(x=>x.h===h&&x.p&&x.p!==Net.myId()),use:Net.room?.st==='lobby'?h=>{Net.ask(-1,h);drawRoom()}:null})}}
}
"""

open(G+'pvp-next.js','w').write(s)
h=open(G+'pvp.html').read().replace('pvp.js?v=20261221b','pvp-next.js?v=20261222z')
open(G+'pvp-next.html','w').write(h)
print('ok')
