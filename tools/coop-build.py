# สร้าง garden/coop.js และ coop.html จาก pvp.js / pvp.html (โหมดผจญภัยร่วมทีม)
import re,sys
G='/home/claude/hourfall/public/garden/'
s=open(G+'pvp-next.js').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c<n or (n==1 and c!=1): sys.exit(f'PATCH FAIL ({c}x): {a[:90]}')
    s=s.replace(a,b) if n!=1 else s.replace(a,b,1)

# ---------- Game ----------
rep("const SKo=(f,i)=>SKILL[f.h][i]","const SKo=(f,i)=>f.sk?SKILL[f.sk[i][0]][f.sk[i][1]]:SKILL[f.h][i]")
rep("CAST[f.h][A.i](f,A.g)}","(f.sk?CAST[f.sk[A.i][0]][f.sk[A.i][1]]:CAST[f.h][A.i])(f,A.g)}")
rep("function core(dt){const c=S.core;","function core(dt){if(S.co)return;const c=S.core;")
rep("ents(dt);core(dt);","ents(dt);core(dt);if(S.co)coTick(dt);")
rep("function die(o,by){if(o.res){o.res=false;o.hp=o.full*.15;o.inv=1;tell(o,2);return}",
    "function die(o,by){if(o.res){o.res=false;o.hp=o.full*.15;o.inv=1;tell(o,2);return}\n if(S.co&&o.mob!=null){coKill(o,by);return}")
rep(" const fst=!first;first=true;killed(o,by,fst,by.kl)}",
    " if(S.co&&o.team===0)coDown(o);const fst=!first;first=true;killed(o,by,fst,by.kl)}")
rep("if(fst){ban('ล้มคนแรก!',by.d.name+' เปิดศึก',by.team)}else if(by===S.me)",
    "if(S.co){if(o.team===0)ban(o.d.name+' ล้ม!',o.down?'รอเพื่อนชุบ':'ชีวิตเหลือ '+o.lv,1)}else if(fst){ban('ล้มคนแรก!',by.d.name+' เปิดศึก',by.team)}else if(by===S.me)")
rep("if(!H&&S.orbs.length){","if(!H&&f.mob==null&&S.orbs.length){")
rep("function ai(f,dt){f.dir=0;if(f.at)return;const E=foes(f);",
    "function ai(f,dt){f.dir=0;if(f.at)return;const E=foes(f);if(S.co&&coAi(f,E))return;")

# ส่วนเสริม Game: มอนสเตอร์ ด่าน ชีวิต ชุบ
CO=r'''
// ======== ผจญภัยร่วมทีม: ด่าน 10 ด่าน มอนสเตอร์ บอส ชีวิต 3 ครั้ง และการชุบ ========
const MNAME=['วารีปีกแก้ว','กระต่ายกุหลาบ','กริฟฟินอรุณ','หน้ากากสุริยัน','ด้วงไพลิน','นกฮูกลานทอง','จิ้งจอกทับทิม','กระดิ่งภูต','เต่าวิหาร','วายุวน','ค้างคาวเสี้ยวจันทร์','คัมภีร์ต้องสาป','แมงกะพรุนดาว','หมาป่าจันทรา','ผู้เก็บวิญญาณ','อสูรถ่าน','แมงป่องผลึก','หอยภูเขาไฟ','กระทิงเหล็ก','ตุ่นหัวสว่าน']
const BNAME=['อาเรล · ราชันอรุณ','โครนอส · ยักษ์จักรกล','เซเลส · มังกรดารา','วัลคาร์ · ศิลาหลอม','น็อกซ์ · วิหคคราส']
const MFLY=new Set([0,3,7,9,10,11,12])
// [ชื่อด่าน, มอนสเตอร์ที่ออก, จำนวนที่ต้องล้ม, บอส(-1 ไม่มี)]
const STAGE=[['ประตูซากุระ',[1,17,4],12,-1],['ระเบียงหอระฆัง',[7,4,5],14,-1],['ลานนกฮูก',[5,8,1],16,-1],['สะพานทับทิม',[6,2,18],18,-1],['ราชันอรุณ',[1,6,4],10,0],
 ['ทะเลดาวหลังคา',[12,10,9],20,-1],['หอสมุดต้องสาป',[11,3,14],22,-1],['เตาหลอมเวลา',[15,18,16],24,-1],['ป่าหมาป่าจันทรา',[13,19,6],26,-1],['ยอดเข็มนาฬิกา',[13,19,14],12,1]]
const BOSST=[1,6]
function coSetup(party,me,sk){const B=[0,1,2,3,4].map(i=>party[i%party.length]);setup(party,B.slice(0,5),me)
 const tpl=S.F.find(f=>f.team===1);S.F=S.F.filter(f=>f.team===0)
 for(let j=0;j<10;j++){const f={...tpl,j,i:5+j,team:1,dots:[],by:{},hist:[],swh:[],cd:[1e9,1e9,1e9],dead:1e9,mob:null,hp:1,full:1};S.F.push(f)}
 for(const f of S.F)if(f.team===0){f.lv=3;f.rv=0;f.down=0}
 if(S.me&&sk)S.me.sk=sk;S.len=1e9;S.co={st:0,kills:0,sp:1.5,spawned:0,clr:0,boss:null,won:0,lost:0,n:party.length};coStage(0)}
function coStage(i){const c=S.co;Object.assign(c,{st:i,kills:0,spawned:0,sp:2,clr:0,boss:null});const T=STAGE[i]
 if(T[3]>=0){c.boss=spawnMon(S.F.find(f=>f.team===1),T[3],true)}
 ban('ด่าน '+(i+1)+' · '+T[0],T[3]>=0?'บอส '+BNAME[T[3]]:'ล้มมอนสเตอร์ '+T[2]+' ตัว',-1);snd('go',.6)}
const pScale=()=>.55+.2*S.co.n
function spawnMon(f,k,boss){const st=S.co.st,lv=1+st*.3,ps=pScale(),fly=!boss&&MFLY.has(k),tp=boss?BOSST[k]??6:fly?2:0,H=HERO[tp]
 const hp=Math.round((boss?5200*(k?1.7:1):300)*lv*ps),atk=Math.round((boss?66:24)*(1+st*.16))
 const d={...H,name:boss?BNAME[k]:MNAME[k],hp,atk,pas:['','',''],r:boss?96:fly?230:52,as:boss?1.1:fly?1.5:1.25,hits:1,rg:fly?'r':'m',role:boss?0:1}
 Object.assign(f,{h:tp,d,mob:k,boss:!!boss,full:hp,hp,sh:0,dead:0,at:null,dots:[],st:0,fz:0,br:0,inv:.6,buff:0,slow:0,by:{},tg:null,plan:null,wp:null,fo:null,lk:null,dm:null,sw:0,hide:0,cn:0,fl:null,acd:.8+R(),cd:boss?[3,5,7]:[1e9,1e9,1e9],res:false,k:0,de:0,a:0,dmg:0,heal:0})
 let best=null,bd=-1;for(let n=0;n<14;n++){const i=R()*surf.length|0,q=surf[i],x=q.x+30+R()*Math.max(1,q.w-60),dm=Math.min(...S.F.filter(p=>p.team===0&&!p.dead).map(p=>Math.abs(p.x-x)+Math.abs(p.y-q.y)),9999);if(dm>bd){bd=dm;best=[i,x,q]}if(dm>520)break}
 if(boss){f.x=W*.72;f.y=groundY(f.x)-60}else{f.x=best[1];f.y=best[2].y-60}f.s=-1;f.ls=0;f.vx=0;f.vy=0;f.jumps=1;f.f=f.x>W/2?-1:1;born(f);ring(f.x,f.y-30,boss?120:50,boss?'#ff5a7a':'#c79bff',.5);return f}
function coKill(o,by){Object.assign(o,{hp:0,sh:0,dead:1e9,at:null,dots:[],fz:0,st:0,br:0,fo:null,lk:null,wp:null,sw:0,fl:null});by.k++;S.score[0]++;const c=S.co;if(!o.boss)c.kills++
 for(const f of S.F)if(f.team===0&&f!==by&&S.time-(o.by[f.h]??-9)<5)f.a++
 if(!S.quiet){ev(3,by.i,o.i,0,0);burst(o.x,o.y-30,o.boss?60:22,['#c79bff','#fff','#ffd05c'],o.boss?320:180);ring(o.x,o.y-30,o.boss?180:70,'#c79bff',.5);snd(o.boss?'down':'light',.5);S.shake=Math.max(S.shake,o.boss?10:2);if(o.boss)ban(o.d.name+' พ่ายแพ้!','',0)}}
function coDown(o){o.lv=Math.max(0,o.lv-1);if(o.lv<=0){o.down=1;o.dead=1e9;o.rv=0}}
function revive(p){Object.assign(p,{dead:0,down:0,hp:p.full*.45,inv:1.8,rv:0});born(p);ring(p.x,p.y-30,70,'#9dffb0',.6);snd('go',.5);ban(p.d.name+' กลับมาแล้ว!','',0)}
function coAi(f,E){if(f.mob!=null||f.ctl)return false;const d=S.F.find(p=>p.team===0&&p.down);if(!d)return false;if(E.some(e=>Math.abs(e.x-f.x)<200&&Math.abs(e.y-f.y)<70))return false;if(Math.abs(d.x-f.x)>40||Math.abs(d.y-f.y)>60){nav(f,d.ls||0,d.x);return true}return true}
function coTick(dt){const c=S.co,T=STAGE[c.st],P=S.F.filter(f=>f.team===0),M=S.F.filter(f=>f.team===1)
 for(const p of P)if(p.down){const h=P.some(q=>!q.dead&&Math.abs(q.x-p.x)<70&&Math.abs(q.y-p.y)<70);p.rv=h?p.rv+dt:Math.max(0,p.rv-dt*.5);if(p.rv>=3)revive(p)}
 if(c.clr>0){c.clr-=dt;if(c.clr<=0){if(c.st>=STAGE.length-1){c.won=1;S.phase='end';S.hook.end?.();return}for(const p of P){if(p.down)revive(p);p.hp=Math.min(p.full,p.hp+p.full*.5)}coStage(c.st+1)}return}
 if(P.every(p=>p.down)){c.lost=1;S.phase='end';if(!S.quiet)S.hook.end?.();return}
 const done=T[3]>=0?c.boss&&c.boss.dead:c.kills>=T[2]
 if(done){c.clr=3.2;for(const m of M)if(!m.dead){m.dead=1e9;burst(m.x,m.y-30,10,['#c79bff','#fff'],120)}ban('ผ่านด่าน '+(c.st+1)+'!',c.st>=STAGE.length-1?'':'ด่านต่อไปกำลังมา · ฟื้น HP',0);snd('finish',.6);return}
 const cap=Math.min(9,3+c.n+Math.floor(c.st/2)),alive=M.filter(m=>!m.dead).length;c.sp-=dt
 if(c.sp<=0&&alive<cap+(c.boss?1:0)&&(T[3]>=0||c.spawned<T[2])){const f=M.find(m=>m.dead&&m!==c.boss);if(f){spawnMon(f,T[1][R()*T[1].length|0],false);c.spawned++}c.sp=T[3]>=0?2.6:.9}}
'''
anchor="function setup(A,B,me,seed){"
i=s.index(anchor);s=s[:i]+CO+s[i:]
# export
m=re.search(r"return\{([^}]*)\}\s*\}\)\(\)\s*\n\s*// ---- VFX|return\{S,",s)
k=s.index("const VFX=(()=>{");j=s.rfind("return{",0,k)
s=s[:j+7]+"coSetup,STAGE,MNAME,BNAME,"+s[j+7:]

# ---------- UI ----------
rep("['far','pvp/far.webp'],","['far','pvp/far.webp'],['m','../assets/monsters/retro-v2.png'],['b','../assets/monsters/boss/retro-hd.png'],")
rep("art=World.build();dusk();$('#ld').hidden=true;show('team');","art=World.build();dusk();coPrep();$('#ld').hidden=true;show('co');")
rep("for(const i of['team','room','find','vs','hud','res'])$('#'+i).hidden=i!==n;","for(const i of['team','room','find','vs','hud','res','co'])$('#'+i).hidden=i!==n;")
# รายชื่อทีมบน HUD: เฉพาะผู้เล่น
rep("for(const t of[0,1])$('#f'+t).innerHTML=S.F.filter(f=>f.team===t).map(","for(const t of[0,1])$('#f'+t).innerHTML=S.F.filter(f=>f.team===t&&f.mob===undefined).map(")
rep(" for(const f of S.F){f.el=$(`.tf[data-h=\"${f.h}\"]`);"," for(const f of S.F){if(f.team===1){f.el=document.createElement('div');f.el.innerHTML='<u><i></i><s></s></u><em></em>';f.e1=f.el.querySelector('i');f.e2=f.el.querySelector('s');f.em=f.el.querySelector('em');continue}f.el=$(`.tf[data-h=\"${f.h}\"]`);")
rep("const d=S.me.d;[0,1,2].forEach(i=>{const b=$('#b'+(i+1));b.firstElementChild.style.setProperty('--k',d.n*3+i);b.setAttribute('aria-label',SKILL[d.n][i].n)});",
    "const d=S.me.d,K=S.me.sk||[0,1,2].map(i=>[d.n,i]);[0,1,2].forEach(i=>{const b=$('#b'+(i+1));b.firstElementChild.style.setProperty('--k',K[i][0]*3+K[i][1]);b.setAttribute('aria-label',SKILL[K[i][0]][K[i][1]].n)});")
rep("Math.min(1,c/SKILL[m.h][i].cd)","Math.min(1,c/(m.sk?SKILL[m.sk[i][0]][m.sk[i][1]]:SKILL[m.h][i]).cd)")
rep("function hud(){const s=$$('#sc b'),l=Math.max(0,Math.ceil(S.len-S.time)),c=$('#sc span');tx(s[0],''+S.score[0]);tx(s[1],''+S.score[1]);tx(c,(l/60|0)+':'+String(l%60).padStart(2,'0'));c.classList.toggle('hot',l<=10)",
    "function hud(){const s=$$('#sc b'),l=Math.max(0,Math.ceil(S.len-S.time)),c=$('#sc span');if(S.co){const C=S.co,T=Game.STAGE[C.st];tx(s[0],(C.st+1)+'/10');tx(s[1],T[3]>=0?(C.boss&&!C.boss.dead?Math.ceil(C.boss.hp/C.boss.full*100)+'%':'0%'):Math.min(C.kills,T[2])+'/'+T[2]);tx(c,T[0]);c.classList.remove('hot')}else{tx(s[0],''+S.score[0]);tx(s[1],''+S.score[1]);tx(c,(l/60|0)+':'+String(l%60).padStart(2,'0'));c.classList.toggle('hot',l<=10)}")
rep("for(const f of S.F){f.el.classList.toggle('dd',!!f.dead);tx(f.em,f.dead?''+Math.ceil(f.dead):'');",
    "for(const f of S.F){f.el.classList.toggle('dd',!!f.dead);tx(f.em,S.co&&f.team===0?(f.down?'✚':'♥'.repeat(f.lv)):f.dead?''+Math.ceil(f.dead):'');")
# วาด: คนล้ม / มอนสเตอร์
rep("for(const f of S.F)if(f.dead){const y=floor(f);","for(const f of S.F)if(f.dead&&f.mob==null&&f.down){const y=floor(f);g.globalAlpha=.4;sprite(IM['h'+f.h],0,f.x,y,f.f);g.globalAlpha=1;g.strokeStyle='#1b1436';g.lineWidth=7;g.beginPath();g.arc(f.x,y-34,22,0,7);g.stroke();g.strokeStyle='#9dffb0';g.lineWidth=4;g.beginPath();g.arc(f.x,y-34,22,-1.57,-1.57+6.283*Math.min(1,f.rv/3));g.stroke();g.fillStyle='#9dffb0';g.font='20px \"Lilita One\",Mitr';g.textAlign='center';g.fillText('✚',f.x,y-27)}else if(f.dead&&f.mob==null){const y=floor(f);")
rep("for(const f of ord){const k='h'+f.h,fr=frm(f);","for(const f of ord){if(f.mob!=null){drawMon(f,floor(f));continue}const k='h'+f.h,fr=frm(f);")
UI=r'''
// ======== ผจญภัยร่วมทีม: มอนสเตอร์ (ภาพพิกเซลชุดเดียวกับโหมดผจญภัย) ========
let MB=[],BB=[]
function boxes(im,n,per){const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const q=c.getContext('2d');q.drawImage(im,0,0);const o=[];for(let i=0;i<n;i++){const x0=i%per*256,y0=(i/per|0)*256,d=q.getImageData(x0,y0,256,256).data;let a=256,b=0,t=256,e=0;for(let y=0;y<256;y+=2)for(let x=0;x<256;x+=2)if(d[(y*256+x)*4+3]>100){a=Math.min(a,x);b=Math.max(b,x);t=Math.min(t,y);e=Math.max(e,y)}o.push({sx:x0+a,sy:y0+t,w:b-a+2,h:e-t+2})}return o}
function coPrep(){if(IM.m){IM.mw=tint(IM.m,'#fff');IM.mf=tint(IM.m,'#8fe9ff');MB=boxes(IM.m,20,5)}if(IM.b){IM.bw=tint(IM.b,'#fff');BB=boxes(IM.b,5,5)}}
function shape(im,b,x,y,hh,f,sx,sy,rot){if(!im||!b)return;const k=hh/Math.max(b.h,b.w*.86);g.save();g.translate(x,y);g.rotate(rot);g.scale(-f*sx,sy);g.drawImage(im,b.sx,b.sy,b.w,b.h,-b.w*k/2,-b.h*k,b.w*k,b.h*k);g.restore()}
function drawMon(f,fy){const B=f.boss,b=B?BB[f.mob]:MB[f.mob],im=B?IM.b:IM.m,fly=!B&&f.d.rg==='r',hh=B?170:fly?50:56,t=f.t;let x=f.x,y=f.y,q=Math.sin(t*(fly?4:7))*.04,r=0
 g.fillStyle='#1b143640';g.beginPath();g.ellipse(f.x,fy,B?60:20,B?7:4,0,0,7);g.fill()
 if(fly)y-=12+Math.sin(t*4)*4;else if(Math.abs(f.vx)>20)y-=Math.abs(Math.sin(t*9))*4
 const A=f.at;if(A){const a=Math.min(1,A.t/A.d);a<.45?(q=-.14*a/.45,x-=f.f*6*a):(x+=f.f*(B?26:14)*Math.sin((a-.45)/.55*3.14),r=f.f*.14)}
 if(f.hit>0)x+=Math.sin(f.hit*110)*2
 g.globalAlpha=f.inv>0?.6:1;shape(im,b,x,y,hh,f.f,1-q,1+q,r);if(f.hit>.05){g.globalAlpha=.5;shape(B?IM.bw:IM.mw,b,x,y,hh,f.f,1-q,1+q,r)}if(f.fz>0){g.globalAlpha=.55;shape(IM.mf,b,x,y,hh,f.f,1,1,0)}g.globalAlpha=1
 const w=B?120:40,top=y-hh-(B?16:10);g.fillStyle='#1b1436';g.fillRect(x-w/2-1,top-1,w+2,B?9:6);g.fillStyle=B?'#ff3d6a':'#ff6d8a';g.fillRect(x-w/2,top,w*Math.max(0,f.hp/f.full),B?7:4)
 if(B){g.font='15px Mitr,sans-serif';g.textAlign='center';g.fillStyle='#fff';g.strokeStyle='#1b1436';g.lineWidth=4;g.strokeText(f.d.name,x,top-6);g.fillText(f.d.name,x,top-6)}}

// ======== ผจญภัยร่วมทีม: หน้าเลือกฮีโร่ ดราฟสกิล และผลลัพธ์ ========
const CO={n:3,me:0,pool:[],pick:[]}
function coShow(step){CO.step=step;const b=$('#co .cb')
 if(step==='hero'){b.innerHTML=`<h2>เลือกฮีโร่ของคุณ</h2><div class="cg">${ORD.map(h=>`<button class="ch ${h===CO.me?'on':''}" data-h="${h}">${fc(h)}<b>${HERO[h].name}</b></button>`).join('')}</div>
  <div class="cn"><span>ขนาดทีม (ตัวอย่าง: เพื่อนร่วมทีมเป็น AI)</span>${[3,4,5].map(n=>`<button class="cz ${n===CO.n?'on':''}" data-n="${n}">${n} คน</button>`).join('')}</div><button class="bt cgo">ต่อไป · ดราฟสกิล</button>`
  b.querySelectorAll('.ch').forEach(e=>e.onclick=()=>{beep('tick',.4);CO.me=+e.dataset.h;coShow('hero')});b.querySelectorAll('.cz').forEach(e=>e.onclick=()=>{beep('tick',.4);CO.n=+e.dataset.n;coShow('hero')})
  b.querySelector('.cgo').onclick=()=>{beep('go',.5);const all=[];for(let h=0;h<15;h++)for(let i=0;i<3;i++)all.push([h,i]);CO.pool=shufl(all).slice(0,6);CO.pick=[];coShow('draft')}}
 if(step==='draft'){const kn=['A','S','D'];b.innerHTML=`<h2>ดราฟสกิล · เลือก 3 จาก 6</h2><p class="ct">ลำดับที่เลือกคือปุ่ม A S D · สกิลมาจากฮีโร่ทั้ง 15 ตัว</p><div class="cd">${CO.pool.map(([h,i],k)=>{const sk=SKILL[h][i],p=CO.pick.findIndex(x=>x===k);return`<button class="ck ${p>=0?'on':''}" data-k="${k}"><i class="si" style="--k:${h*3+i}"></i><b>${sk.n}</b><small>${HERO[h].name} · ${sk.t} · CD ${sk.cd} วิ</small><span>${sk.d}</span>${p>=0?`<kbd>${kn[p]}</kbd>`:''}</button>`}).join('')}</div>
  <div class="cbt"><button class="bt s cbk">ย้อนกลับ</button><button class="bt cgo" ${CO.pick.length<3?'disabled':''}>เริ่มผจญภัย · 10 ด่าน</button></div>`
  b.querySelectorAll('.ck').forEach(e=>e.onclick=()=>{const k=+e.dataset.k,p=CO.pick.indexOf(k);if(p>=0)CO.pick.splice(p,1);else if(CO.pick.length<3)CO.pick.push(k);beep('tick',.4);coShow('draft')})
  b.querySelector('.cbk').onclick=()=>{beep('tick',.4);coShow('hero')};b.querySelector('.cgo').onclick=()=>{if(CO.pick.length<3)return;beep('go',.6);coGo()}}}
const shufl=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1])
function coGo(){audio();document.documentElement.classList.add('co');const others=shufl(ORD.filter(h=>h!==CO.me)),party=[CO.me,...others.slice(0,CO.n-1)];team=party;me=CO.me
 Game.coSetup(party,CO.me,CO.pick.map(k=>CO.pool[k]));S.phase='count';enter()}
function coEnd(){beep('finish',.8);hud();clear();const C=S.co;S.hook.ban(C.won?'ชนะครบ 10 ด่าน!':'ทีมล้มหมดแล้ว','',-1);setTimeout(()=>{if(scr!=='hud')return;const b=$('#co .cb');show('co');
 b.innerHTML=`<h2>${C.won?'ผจญภัยสำเร็จ!':'ผจญภัยจบที่ด่าน '+(C.st+1)}</h2><p class="ct">${C.won?'ทีมผ่านครบทั้ง 10 ด่าน':'ด่าน '+(C.st+1)+' · '+Game.STAGE[C.st][0]}</p><div class="cr">${S.F.filter(f=>f.team===0).map(f=>`<div>${fc(f.h)}<b>${f.d.name}${f===S.me?' (คุณ)':''}</b><span>ล้มมอนสเตอร์ ${f.k} · ดาเมจ ${fmt(f.dmg)} · ฮีล+โล่ ${fmt(f.heal)}</span></div>`).join('')}</div><div class="cbt"><button class="bt s cbk">เลือกฮีโร่ใหม่</button><button class="bt cgo">เล่นอีกครั้ง (สกิลเดิม)</button></div>`
 b.querySelector('.cbk').onclick=()=>{beep('tick',.4);coShow('hero')};b.querySelector('.cgo').onclick=()=>{beep('go',.6);coGo()}},1800)}
S.hook.end=()=>{if(S.co)coEnd()}
for(const b of $$('#co .home,#m4'))b.onclick=()=>{$('#mn').hidden=true;hold=false;if(embed)parent.postMessage('garden:exit',location.origin);else{S.phase='idle';coShow('hero');show('co')}}
coShow('hero')
'''
k=s.rfind('})()')  # จบไฟล์? ใส่ก่อนปิดบล็อก UI
# บล็อก UI ปิดด้วย '}' ตัวสุดท้ายของไฟล์
e=s.rstrip()
assert e.endswith('}'),e[-50:]
s=e[:-1]+UI+'\n}\n'
open(G+'coop.js','w').write(s)

# ---------- HTML ----------
h=open(G+'pvp.html').read()
import re as _r;h=_r.sub(r'<script src="pvp\.js\?v=[0-9a-z]+"></script>','<script src="coop.js?v=20261222g"></script>',h)
h=re.sub(r'<title>[^<]*</title>','<title>ผจญภัยร่วมทีม · สวนเวลาลอยฟ้า</title>',h)
sec='''<section class="scr dk" id="co" hidden><div class="st"><div class="hd"><button class="rb home" aria-label="กลับหน้าหลัก"><i class="ic" style="--i:5;--s:calc(84*var(--u))"></i></button>ผจญภัยร่วมทีม · ตามรอยเวลา</div><div class="cb"></div></div></section>
'''
h=h.replace('<section class="scr" id="mn" hidden>',sec+'<section class="scr" id="mn" hidden>')
css='''<style>
#co .cb{position:absolute;left:calc(140*var(--u));right:calc(140*var(--u));top:calc(170*var(--u));bottom:calc(60*var(--u));display:flex;flex-direction:column;align-items:center;gap:calc(22*var(--u));color:#fff3d6;font-family:Mitr,sans-serif;overflow:auto}
#co h2{margin:0;font-size:calc(58*var(--u));color:#ffd56b;text-shadow:0 calc(4*var(--u)) 0 #1b1436}
#co .ct{margin:0;font-size:calc(30*var(--u));color:#e7dcff}
#co .cg{display:grid;grid-template-columns:repeat(8,1fr);gap:calc(14*var(--u))}
#co .ch{position:relative;display:flex;flex-direction:column;align-items:center;gap:calc(6*var(--u));padding:calc(10*var(--u));border:calc(4*var(--u)) solid #6b5aa8;border-radius:calc(22*var(--u));background:#231a4a;color:#fff;font:inherit;font-size:calc(26*var(--u));cursor:pointer}
#co .ch .fc{--s:calc(140*var(--u));position:static;margin:0;border-radius:calc(16*var(--u))}
#co .ch.on{border-color:#ffd56b;box-shadow:0 0 0 calc(4*var(--u)) #ffd56b66,0 0 calc(30*var(--u)) #ffd56b88;background:#3a2a6a}
#co .cn{display:flex;align-items:center;gap:calc(16*var(--u));font-size:calc(28*var(--u))}
#co .cz{padding:calc(10*var(--u)) calc(26*var(--u));border-radius:calc(40*var(--u));border:calc(3*var(--u)) solid #6b5aa8;background:#231a4a;color:#fff;font:inherit;cursor:pointer}#co .cz.on{border-color:#ffd56b;color:#ffd56b}
#co .cd{display:grid;grid-template-columns:repeat(3,1fr);gap:calc(20*var(--u));width:100%}
#co .ck{position:relative;display:grid;grid-template-columns:auto 1fr;grid-template-rows:auto auto 1fr;column-gap:calc(18*var(--u));padding:calc(18*var(--u));text-align:left;border:calc(4*var(--u)) solid #6b5aa8;border-radius:calc(24*var(--u));background:#231a4a;color:#fff;font:inherit;cursor:pointer}
#co .ck .si{--s:calc(110*var(--u));grid-row:1/4}#co .ck b{font-size:calc(34*var(--u));color:#ffe9a8}#co .ck small{font-size:calc(22*var(--u));color:#bcb0e6}#co .ck span{font-size:calc(22*var(--u));line-height:1.35;color:#f0e9ff}
#co .ck.on{border-color:#ffd56b;background:#3a2a6a;box-shadow:0 0 calc(26*var(--u)) #ffd56b77}
#co .ck kbd{position:absolute;right:calc(14*var(--u));top:calc(12*var(--u));width:calc(54*var(--u));height:calc(54*var(--u));display:grid;place-items:center;border-radius:50%;background:#ffd56b;color:#1b1436;font:700 calc(30*var(--u)) 'Lilita One',Mitr}
#co .bt{min-width:calc(420*var(--u))}#co .bt[disabled]{filter:grayscale(1) brightness(.7)}
#co .cr{display:flex;flex-direction:column;gap:calc(12*var(--u));width:70%}#co .cr>div{display:grid;grid-template-columns:auto auto 1fr;align-items:center;gap:calc(20*var(--u));padding:calc(10*var(--u)) calc(20*var(--u));border-radius:calc(18*var(--u));background:#231a4a;font-size:calc(26*var(--u))}#co .cr .fc{--s:calc(80*var(--u));position:static;margin:0}
#co .cb>div:last-of-type+button,#co .cb button.bt{flex:none}
#hud #f1{display:none}
.fc{background-image:url(pvp/faces-card.webp?v=1)!important}
#co .cbt{display:flex;gap:calc(30*var(--u));justify-content:center}
html.co #core,html.co #sc span{font-size:calc(30*var(--u))!important}html.co #core{display:none!important}html.co #sc span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:calc(260*var(--u))}
</style>'''
h=h.replace('</head>',css+'</head>')
open(G+'coop.html','w').write(h)
print('ok',len(s))
