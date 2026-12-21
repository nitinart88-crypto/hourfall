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
    "{n:'ฟันเหนือเสียง',cd:8,t:'พุ่งฟัน',q:1,r:[260,90],s:'cast',d:'พุ่งเข้าหาเป้าหมายแล้วฟันต่อเนื่อง 3 ครั้งใน 2 วิ ตามติดถ้าศัตรูหนี ครั้งสุดท้ายแรงที่สุดและทำให้เกราะแตก'}")
rep("f=>{f.fl={n:4,t:0}}],","(f,o)=>{f.ss={n:3,t:0,o}}],")
rep("\n if(f.sw>0)for(const e of near(f,f.x,f.y-30,52))",
    "\n if(f.ss){const q=f.ss;q.t-=dt;if(q.t<=0){q.n--;q.t=.62;const o=q.o;if(o&&!o.dead&&Math.abs(o.x-f.x)<320&&Math.abs(o.y-f.y)<130){if(Math.abs(o.x-f.x)>60){const b=o.x>f.x?-1:1;fx(16,f.x,f.y-34,2,f,.18,o.x,o.y-34);blink(f,o.x+b*44,o.s,o.y)}f.f=Math.sign(o.x-f.x)||f.f}\n   const last=q.n<=0;add({k:43,fx:1,x:f.x+f.f*40,y:f.y-36,r:last?104:84,f:f.f,by:f,team:f.team,l:.32});snd('slash',f===S.me?.5:.2)\n   for(const e of foes(f))if((e.x-f.x)*f.f>-20&&(e.x-f.x)*f.f<125&&Math.abs(e.y-f.y)<60){hurt(e,M(f,last?105:60),f,{kb:last?240:50});if(last&&!e.dead)e.br=3}if(last)f.ss=null}}\n if(f.sw>0)for(const e of near(f,f.x,f.y-30,52))")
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
    " if(b.k===17)boom(h,b.x,b.y,b.r,b.by);if(b.k===16)beam(b,s,o)\n if(b.k===43){slash(h,b.x,b.y,b.r,b.f,.26,o);slash(h,b.x+b.f*6,b.y-4,b.r*.72,b.f,.2,{...o,dim:(o.dim||0)+.25});light(h,b.x+b.f*20,b.y,b.r*.6,.18,o)}\n if(b.k===42){fxa({k:'shade',x:b.x,y:b.y-80,r:b.r*2.2,l:1,...o});light(h,b.x,b.y-30,b.r*2.4,.35,o);shock(h,b.x,b.y,b.r*2.2,.6,o);pillar(h,b.x,b.y,b.r*1.1,b.r*3.2,1.15,o);circle(h,b.x,b.y+1,b.r*1.5,1.2,o);emit(h,pick(TH[h][3]),b.x,b.y-30,18,360,{ang:-PI/2,arc:.7,...o});emit(h,'dust',b.x,b.y-6,12,260,{ang:-PI/2,arc:1.2,...o})}")
# ลูกไฟตก (k41) วาดเองก่อนกระแทก · ไม่ให้ ent() ทั่วไปวาด k>=40
rep("for(const b of S.ents)if((b.k<5||b.k>14&&b.k!==22)&&!VFX.ent(b)&&b.k!==15)ent(b)",
    "for(const b of S.ents)if(b.k<40&&(b.k<5||b.k>14&&b.k!==22)&&!VFX.ent(b)&&b.k!==15)ent(b)\n for(const b of S.ents){if(b.k===41&&b.t<.36){const p=Math.min(1,b.t/.34),M=[2,5,9,10].indexOf(b.by.h),c=['#ffe9b8','#9fe6ff','#c79bff','#ffb347'][M<0?3:M],x=b.x-150*(1-p)*(b.by.f||1),y=b.y-360*(1-p)-14;for(let i=1;i<6;i++)glo(x-(b.by.f||1)*-i*14*(1-p*.3),y-i*26,16-i*2,c,.45-i*.07);glo(x,y,26,c,.95);glo(x,y,12,'#ffffff',1)}\n  if(b.k===40){const a=Math.min(1,(b.l-b.t)*4);for(let i=0;i<3;i++){g.globalAlpha=a*(.85-i*.25);g.strokeStyle=i?'#ffe3b0':'#fff7e0';g.lineWidth=5-i;g.beginPath();g.ellipse(b.x-Math.sign(b.vx)*i*16,b.y-34,16+i*6,40+i*8,0,Math.sign(b.vx)>0?-1.2:1.95,Math.sign(b.vx)>0?1.2:4.35);g.stroke()}g.globalAlpha=1}}")
open(G+'pvp-next.js','w').write(s)
h=open(G+'pvp.html').read().replace('pvp.js?v=20261221b','pvp-next.js?v=1')
open(G+'pvp-next.html','w').write(h)
print('ok')
