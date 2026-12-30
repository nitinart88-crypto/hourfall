{
const $=s=>document.querySelector(s),{surf,ropes,groundY,sy,inX,W,H,rng}=World
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a),fmt=n=>Math.round(n).toLocaleString('en-US')
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches
const NAMES=['วารีปีกแก้ว','กระต่ายกุหลาบ','กริฟฟินอรุณ','หน้ากากสุริยัน','ด้วงไพลิน','นกฮูกลานทอง','จิ้งจอกทับทิม','กระดิ่งภูต','เต่าวิหาร','วายุวน','ค้างคาวเสี้ยวจันทร์','คัมภีร์ต้องสาป','แมงกะพรุนดาว','หมาป่าจันทรา','ผู้เก็บวิญญาณ','อสูรถ่าน','แมงป่องผลึก','หอยภูเขาไฟ','กระทิงเหล็ก','ตุ่นหัวสว่าน']
const BOSS=['อาเรล · ราชันอรุณ','โครนอส · ยักษ์จักรกล','เซเลส · มังกรดารา','วัลคาร์ · ศิลาหลอม','น็อกซ์ · วิหคคราส']
const FLY=new Set([0,3,7,9,10,11,12])
const STAGES=[['ประตูซากุระ',[0,1,17],1],['ระเบียงหอระฆัง',[7,4,0],0],['ลานนกฮูก',[5,1,8],2],['สะพานทับทิม',[6,2,4],3],['ทะเลดาวหลังคา',[12,10,9],4],['หอสมุดต้องสาป',[11,3,14],1],['เตาหลอมเวลา',[15,18,16],3],['ยอดเข็มนาฬิกา',[13,19,14],4]]
const NEED=25,KEY='hourfall-platform-v1'
const SK=[{n:'เข็มผ่าเวลา',d:'ปล่อยเข็มนาฬิกาพุ่งทะลุศัตรูด้านหน้า 4 ครั้ง',mp:18,cd:5,m:.95},{n:'พุ่งข้ามวินาที',d:'พุ่งทะลุศัตรู ไม่รับดาเมจระหว่างพุ่ง',mp:14,cd:4,m:2.1},{n:'หยุดเวลา',d:'แช่แข็งศัตรูรอบตัว 2 วินาที แล้วระเบิด 5 ครั้ง',mp:45,cd:18,m:1.5}]
const fresh=()=>({lv:1,exp:0,gold:0,gem:0,stage:0,kills:0,up:[0,0,0],sk:[1,1,1],sp:0,p:[10,10],q:0,qk:0,won:0})
let S=fresh();try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.up)S={...S,...o}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
// อุปกรณ์สวน (gear.js) คิดทับค่าพื้นฐาน
let GR=GG.stat(0);const atk0=()=>18+S.lv*4+S.up[0]*5,mhp0=()=>420+S.lv*45+S.up[1]*60,crit0=()=>.12+S.up[2]*.015
const atk=()=>atk0()*(1+GR.atk/100),mhp=()=>Math.round(mhp0()*(1+GR.hp/100)+GR.hf),mmp=()=>150+S.lv*10+(GR.sp||0),crit=()=>crit0()+GR.cr/100,need=()=>GG.need(S.lv),power=()=>atk()*12+mhp()*.8+crit()*900+(S.sk[0]+S.sk[1]+S.sk[2])*40

// ---- โหลด ----
const IM={};let AC=null,buf={},raw={},mute=false
const SRC={punch:'atk_fist',slash:'atk_blade',heavy:'hit_heavy',light:'hit_light',step1:'step_run_1',step2:'step_run_2',stun:'sk_stun',heal:'sk_mend',down:'hero_down',roar:'boss_roar',mon:'mon_melee',ui:'ui_click',uic:'ui_confirm'}
const SFX='ui uic punch slash heavy light cast finish step1 step2 stun heal down go defeat tick roar mon'.split(' ')
// ชุดเสียงใหม่ (?next=0 ที่หน้าเกม = ชุดเดิม): ไฟล์ใน assets/sfx/2 หลายแบบต่อเสียง และเสียงเวทตามธาตุ
const NX=(()=>{try{return localStorage.getItem('hf-next')!=='0'}catch(e){return true}})();const SV={hit_light:3,atk_bash:3,atk_twin:3,atk_magic_dark:3,sk_mend:2,atk_hammer:3,atk_bow:3,atk_blade:3,atk_magic_wind:3,mon_melee:3,step_run_2:1,block:3,hit_heavy:3,atk_magic_water:3,atk_fist:3,sk_heal:2,ui_click:3,atk_magic_fire:3,sk_stun:2,ui_confirm:3,hero_down:2,sk_burn:2,atk_magic_light:3,sk_freeze:2,atk_magic:3,boss_roar:3,finish:1,sk_ward:2,cast_wind:2,cast_water:2,cast_light:2,cast_fire:2,go:2,sk_crush:2,cast:2,cast_dark:2,step_run_1:1,atk_magic_earth:3,cast_earth:2,tick:1,defeat:1};const SEL=['fire','wind','water','earth','light','dark']
const sfile=(n,ok)=>{if(!NX)return fetch('../assets/sfx/'+(SRC[n]||n)+'.mp3?v=2').then(r=>r.arrayBuffer()).then(b=>ok(n,b));const b=SRC[n]||n,L=[b,...(b==='atk_magic'||b==='cast'?SEL.map(e=>b+'_'+e):[])];return Promise.all(L.flatMap(q=>Array.from({length:SV[q]||1},(_,k)=>fetch('../assets/sfx/2/'+q+(k?'_'+(k+1):'')+'.mp3?v=2').then(r=>r.arrayBuffer()).then(x=>ok(n+q.slice(b.length)+(k?'_'+(k+1):''),x)))))}
let SLK={},SBUS;const svar=n=>{if(!NX)return n;const k=[n,n+'_2',n+'_3'].filter(x=>buf[x]);if(k.length<2)return n;let i;do i=Math.random()*k.length|0;while(i===SLK[n]);SLK[n]=i;return k[i]},sbus=()=>{if(!NX)return AC.destination;if(!SBUS){SBUS=AC.createDynamicsCompressor();SBUS.threshold.value=-14;SBUS.ratio.value=5;SBUS.attack.value=.003;SBUS.release.value=.15;SBUS.connect(AC.destination)}return SBUS}
const list=[['k','../assets/heroes/body-01-kiran-garden.webp?v=2'],['m','../assets/monsters/retro-v2.png'],['b','../assets/monsters/boss/retro-hd.png'],['far','img/far.webp'],['ic','../assets/ui/icons.webp']]
let got=0;const tot=list.length+SFX.length+1,tick=()=>{got++;const b=$('#play');if(got<tot)b.textContent='กำลังโหลด '+Math.round(got/tot*100)+'%';else{b.disabled=false;b.textContent='เริ่มเล่น'}}
let art
Promise.all(list.map(([k,u])=>new Promise(r=>{const i=new Image;i.onload=()=>{IM[k]=i;tick();r()};i.onerror=()=>{tick();r()};i.src=u}))).then(()=>{prep();art=World.build();tick();boot()})
SFX.forEach(n=>sfile(n,(n,b)=>{raw[n]=b;if(AC)AC.decodeAudioData(b.slice(0)).then(b=>buf[n]=b).catch(()=>{})}).catch(()=>{}).finally(tick))
function audio(){if(AC)return;try{AC=new(window.AudioContext||window.webkitAudioContext)();for(const n in raw)AC.decodeAudioData(raw[n].slice(0)).then(b=>buf[n]=b).catch(()=>{})}catch(e){}bgm()}
const bgm=()=>{const m=$('#bgm');m.volume=.28;if(mute||document.hidden)m.pause();else m.play().catch(()=>{})}
let lastS={};function snd(n,v=.5,r=1){if(!AC||mute||!buf[n])return;const t=AC.currentTime;if(t-(lastS[n]||-1)<.05)return;lastS[n]=t;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=buf[svar(n)];s.playbackRate.value=r*rnd(.95,1.05);g.gain.value=v;s.connect(g).connect(sbus());s.start()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.closest('#act'))snd(/เริ่ม|ยืนยัน|รับ|ไปต่อ/.test(b.textContent)?'uic':'ui',.45)},true)
const tint=(im,col)=>{const c=World.mk(im.width,im.height),g=c.getContext('2d');g.drawImage(im,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,c.width,c.height);return c}
let MB=[],BB=[]
function boxes(im,n,per){const c=World.mk(im.width,im.height),g=c.getContext('2d');g.drawImage(im,0,0);const o=[];for(let i=0;i<n;i++){const x0=i%per*256,y0=(i/per|0)*256,d=g.getImageData(x0,y0,256,256).data;let a=256,b=0,t=256,e=0;for(let y=0;y<256;y+=2)for(let x=0;x<256;x+=2)if(d[(y*256+x)*4+3]>100){a=Math.min(a,x);b=Math.max(b,x);t=Math.min(t,y);e=Math.max(e,y)}o.push({sx:x0+a,sy:y0+t,w:b-a+2,h:e-t+2})}return o}
function prep(){IM.kw={of:IM.k,c:'#fff'};IM.kg={of:IM.k,c:'#ffd76a'};IM.mw=tint(IM.m,'#fff');IM.mf=tint(IM.m,'#7fe3ff');IM.bw=tint(IM.b,'#fff');MB=boxes(IM.m,20,5);BB=boxes(IM.b,5,5)}

// ---- เส้นทางสำหรับโหมดออโต้ ----
const edges=surf.map(()=>[])
surf.forEach((s,i)=>{const seen=(t,to,x)=>edges[i].push({t,to,x})
 for(let x=s.x+14;x<=s.x+s.w-14;x+=12){const y=sy(i,x)
  let b1=-1,b2=-1,dn=-1
  surf.forEach((q,j)=>{if(j===i||!inX(j,x,12))return;const Y=sy(j,x),u=y-Y;if(u>8&&u<=88&&(b1<0||Y<sy(b1,x)))b1=j;if(u>8&&u<=152&&(b2<0||Y<sy(b2,x)))b2=j;if(u<-8&&(dn<0||Y<sy(dn,x)))dn=j})
  if(b1>=0&&b1===b2)seen('j',b1,x);else if(b2>=0)seen('jj',b2,x)
  if(b1>=0&&b1!==b2)seen('j',b1,x)
  if(dn>=0&&!s.ground)seen('d',dn,x)}})
ropes.forEach(r=>edges[r.b].push({t:'r',to:r.a,x:r.x,r}))
const distTo={};function dist(to){if(distTo[to])return distTo[to];const d=surf.map(()=>99);d[to]=0;for(let k=0;k<20;k++){let ch=0;edges.forEach((E,i)=>E.forEach(e=>{if(d[e.to]+1<d[i]){d[i]=d[e.to]+1;ch=1}}));if(!ch)break}return distTo[to]=d}

// ---- สถานะ ----
const P={x:260,y:700,vx:0,vy:0,f:1,s:0,rope:null,st:'idle',t:0,hp:1,mp:1,jumps:0,combo:0,ct:0,at:null,inv:0,hurt:0,dead:0,cd:[0,0,0],pcd:[0,0],drop:0,coy:0,sq:0,hitDone:0,regen:0,afk:0}
let mons=[],fx=[],nums=[],drops=[],ghosts=[],parts=[],shots=[],boss=null,time=0,shake=0,stop=0,run=false,paused=true,auto=false,cam={x:0,y:0},flash=0,freeze=0
const key={l:0,r:0,u:0,d:0,j:0,a:0},press={}
P.hp=mhp();P.mp=mmp()
const stg=()=>STAGES[S.stage%8],scale=()=>Math.pow(1.5,S.stage)
function spawn(first){const set=stg()[1],k=set[Math.random()*set.length|0];let i=0,n=0;do{i=Math.random()*surf.length|0;n++}while(n<12&&(mons.filter(m=>m.s===i).length>=(surf[i].ground?7:Math.max(1,surf[i].w/85|0))||(!first&&i===P.s)))
 const s=surf[i],x=rnd(s.x+30,s.x+s.w-30),hp=Math.round(52*scale()*(k%3===0?.85:1.1));mons.push({k,s:i,x,y:sy(i,x),f:Math.random()<.5?1:-1,hp,max:hp,t:rnd(0,9),w:rnd(0,3),mv:0,hit:0,kb:0,cd:rnd(0,2),ang:0,born:first?1:0,h:k===17||k===4||k===8?46:52,atk:0,die:0})}
function fill(){while(mons.length<26)spawn(1)}
function msg(a,b=''){const d=document.createElement('div');d.textContent=a;if(b){const s=document.createElement('small');s.textContent=b;d.append(s)}$('#msg').replaceChildren(d)}
let logN=[];function log(t){const d=document.createElement('div');d.textContent=t;const L=$('#log');L.append(d);while(L.children.length>4)L.firstChild.remove();setTimeout(()=>d.remove(),4000)}

// ---- การต่อสู้ ----
const QUEST=[['ล้มมอนสเตอร์ 15 ตัว',()=>S.qk,15],['อัปพลังโจมตี 2 ครั้ง',()=>S.up[0],2],['ไปให้ถึงเลเวล 4',()=>S.lv,4],['ชนะบอสด่านแรก',()=>S.won,1],['อัปสกิลใดก็ได้ถึง Lv.3',()=>Math.max(...S.sk),3],['ไปให้ถึงด่าน 4',()=>S.stage+1,4],['ไปให้ถึงเลเวล 15',()=>S.lv,15],['ชนะบอสครบ 8 ด่าน',()=>S.won,8]]
function num(x,y,v,c,crt){nums.push({x:x+rnd(-8,8),y,v:fmt(v),t:0,c,crt})}
function burst(x,y,n,col,sp=130){for(let i=0;i<n;i++){const a=rnd(0,6.28),q=rnd(.3,1)*sp;parts.push({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-40,t:0,l:rnd(.25,.6),c:col[i%col.length],s:rnd(1.5,4)})}}
function hurtMon(m,mul,kb=120,up=0,o={}){if(m.die)return;const c=Math.random()<crit(),v=Math.max(1,atk()*mul*rnd(.88,1.12)*(c?1.8+GR.cd/100:1)*GG.hit(GR,m.boss));m.hp-=v;if(GR.ls&&!P.dead)P.hp=Math.min(mhp(),P.hp+Math.min(v*GR.ls/100,mhp()*.03));m.hit=.16;m.ang=6;if(!m.boss){m.kb=Math.sign(m.x-P.x||P.f)*kb;m.f=m.x<P.x?1:-1}
 const hy=m.y-m.h*.55;num(m.x,m.y-m.h-6-(o.i||0)*13,v,c?2:1,c);fx.push({k:'hit',x:m.x+rnd(-9,9),y:hy+rnd(-9,9),t:0,l:.22,a:rnd(0,6),s:c?1.45:1})
 burst(m.x,hy,5,['#fff6c9','#ffd05c','#ff8fd0']);snd(c?'heavy':'light',c?.5:.38)
 if(m.hp<=0)kill(m)}
function kill(m){m.die=.001;m.vy=-150;if(m.boss)return winBoss(m)
 S.kills++;S.qk++;const e=Math.round(9*Math.pow(1.3,S.stage)*rnd(.9,1.1)),g=Math.round(7*Math.pow(1.35,S.stage)*rnd(.8,1.3));gain(e);log('ได้ EXP +'+e)
 for(let i=0;i<3;i++)drops.push({k:0,v:g/3,x:m.x,y:m.y-20,vx:rnd(-70,70),vy:rnd(-230,-150),t:0})
 {for(const d of GG.loot(m.k,Math.max(1,S.stage*3+1),0,GR,S.stage/8))if(d.t!=='coin'){const n=GG.take(d);if(n)log('ได้ '+n)}}
 const r=Math.random();if(r<.05)drops.push({k:1,v:1,x:m.x,y:m.y-20,vx:rnd(-50,50),vy:-240,t:0});else if(r<.13)drops.push({k:r<.1?2:3,v:1,x:m.x,y:m.y-20,vx:rnd(-50,50),vy:-240,t:0})
 burst(m.x,m.y-24,10,['#fff','#bfe9ff','#ffd3e6'],90);if(S.kills===NEED&&!boss){window.gardenWin?.('solo','stage');msg('บอสพร้อมแล้ว!','กดปุ่มท้าบอสด้านบน');snd('go',.6)}ui()}
function gain(e){e=Math.round(e*(1+GR.exp/100));S.exp+=e;let up=0;while(S.exp>=need()){S.exp-=need();S.lv++;S.sp++;up=1}if(up){save();P.hp=mhp();P.mp=mmp();fx.push({k:'lv',t:0,l:1.3});msg('เลเวล '+S.lv,'ได้แต้มสกิล 1 · แต้มสถานะ 5');snd('finish',.45)}}
const foes=()=>boss&&!boss.die?[...mons,boss]:mons
function area(x1,x2,y1,y2,n,fn){let a=foes().filter(m=>!m.die&&m.x+(m.boss?50:20)>x1&&m.x-(m.boss?50:20)<x2&&m.y>y1&&m.y-m.h<y2).sort((a,b)=>Math.abs(a.x-P.x)-Math.abs(b.x-P.x)).slice(0,n);a.forEach(fn);return a.length}
const ATK=[{d:.3,h:.1,m:1,r:74,n:3},{d:.3,h:.1,m:1.15,r:80,n:3},{d:.46,h:.2,m:1.75,r:98,n:5}]
function attack(){if(P.at||P.hurt>0||P.dead||P.rope)return;const c=P.ct>0?(P.combo+1)%3:0;P.combo=c;P.at={k:'a',c,t:0,d:ATK[c].d/(1+(GR.as||0)/100),done:0};if(key.l!==key.r)P.f=key.r?1:-1
 fx.push({k:'arc',c,f:P.f,t:0,l:ATK[c].d*.95,ox:P.x,oy:P.y});if(P.s>=0)P.vx=P.f*(c===2?190:95);else if(P.vy>0)P.vy=-60;snd(c===2?'slash':'punch',.4,1+c*.08)}
// สไลด์: พุ่งสั้น ๆ หลบดาเมจได้ช่วงต้น ยกเลิกท่าตีธรรมดาได้
const SLIDE=1.1;function slide(){if(P.sl>0||P.dead||P.rope||P.hurt>0||(P.at&&P.at.k!=='a'))return false;if(key.l!==key.r)P.f=key.r?1:-1;P.sl=SLIDE;P.at={k:'sl',t:0,d:.24,done:1};P.inv=Math.max(P.inv,.26);if(P.s<0)P.vy=Math.min(P.vy,0);snd('go',.3,1.2);burst(P.x-P.f*10,P.y-6,8,['#fff','#bfefff'],90);return true}
function skill(i){const k=SK[i];if(P.cd[i]>0||P.dead||P.rope||P.hurt>0||(P.at&&P.at.k!=='a'))return false;if(P.mp<k.mp){if(!auto)log('MP ไม่พอ');return false}
 P.mp-=k.mp;P.cd[i]=k.cd;const pw=k.m*(1+.18*(S.sk[i]-1));if(key.l!==key.r)P.f=key.r?1:-1
 if(i===0){P.at={k:'s1',t:0,d:.5,pw,done:0};snd('cast',.5)}
 if(i===1){P.at={k:'s2',t:0,d:.3,pw,done:0,hs:new Set};P.inv=.45;P.vy=0;P.rope=null;snd('slash',.5,.85);fx.push({k:'line',x:P.x,y:P.y-30,f:P.f,t:0,l:.4})}
 if(i===2){P.at={k:'s3',t:0,d:1.05,pw,done:0};P.inv=1.2;freeze=1.9;snd('stun',.6);flash=.5;fx.push({k:'dial',x:P.x,y:P.y-34,t:0,l:1.15});foes().forEach(m=>{if(Math.hypot(m.x-P.x,m.y-P.y)<250)m.fz=m.boss?1:2})}
 return true}
function hurtP(v,x,m){if(P.inv>0||P.dead)return;if(Math.random()*100<(GR.ev||0)){P.inv=.4;log('หลบได้!');return}v=Math.max(1,Math.round(v*GG.cut(GR)*rnd(.9,1.1)));P.hp-=v;P.inv=1;P.hurt=.28;P.at=null;P.rope=null;P.vx=(P.x<x?-1:1)*150;P.vy=-160;P.s=-1;num(P.x,P.y-70,v,3);if(m&&!m.die&&GR.thn){const q=Math.max(1,v*GG.refl(GR));m.hp-=q;num(m.x,m.y-m.h-6,q,1);if(m.hp<=0)kill(m)}snd('mon',.45);shake=Math.max(shake,4)
 if(P.hp<=0){P.hp=0;P.dead=2.4;P.f=P.x<x?1:-1;snd('defeat',.6);msg('Kiran หมดแรง',boss?'กลับไปฝึกเพิ่มแล้วลองใหม่ได้':'กำลังลุกขึ้นใหม่');}}
function potion(i){if(P.pcd[i]>0||S.p[i]<=0||P.dead)return;const full=i?P.mp>=mmp():P.hp>=mhp();if(full)return;S.p[i]--;P.pcd[i]=3;if(i)P.mp=Math.min(mmp(),P.mp+mmp()*.5);else{const v=mhp()*.4;P.hp=Math.min(mhp(),P.hp+v);num(P.x,P.y-74,v,4)}snd('heal',.55);burst(P.x,P.y-30,12,i?['#79e2ff','#fff']:['#9dffb0','#fff'],80);ui()}

// ---- บอส ----
function startBoss(){if(boss||P.dead)return;if(S.kills<NEED){msg('ยังท้าไม่ได้','ล้มอีก '+(NEED-S.kills)+' ตัว');return}
 mons=[];drops.forEach(d=>d.t=9);const i=stg()[2],hp=Math.round(3600*Math.pow(1.5,S.stage));boss={boss:1,k:i,x:1240,y:700,s:0,f:-1,hp,max:hp,h:128,t:0,hit:0,ang:0,cd:2,act:null,left:75,in:1,die:0}
 P.x=940;P.y=groundY(940);P.s=0;P.rope=null;P.vx=0;P.f=1;P.hp=mhp();P.mp=mmp();snd('roar',.8);shake=8;msg(BOSS[i],'บอสด่าน '+(S.stage+1));ui()}
function endBoss(){boss=null;shots=[];S.kills=Math.min(S.kills,NEED);fill();ui()}
function winBoss(b){b.die=.001;shake=14;stop=.25;flash=.6;snd('finish',.7);shots=[];for(let i=0;i<26;i++)drops.push({k:i%9===8?1:0,v:i%9===8?3:14*Math.pow(1.35,S.stage),x:b.x+rnd(-30,30),y:b.y-60,vx:rnd(-190,190),vy:rnd(-380,-180),t:0});gain(Math.round(90*Math.pow(1.3,S.stage)));S.won=Math.max(S.won,S.stage+1);S.kills=0;window.gardenWin?.('solo','boss');GG.drop(S.stage/8,1);GG.dust(5)
 const last=S.stage===7;if(!last)S.stage++;msg(last?'ผ่านครบ 8 ด่านแล้ว!':'ชนะบอส!',last?'เล่นด่านสุดท้ายซ้ำได้เรื่อย ๆ':'ไปต่อ: '+stg()[0]);save()}
function bossAI(b,dt){b.t+=dt;b.hit=Math.max(0,b.hit-dt);b.in=Math.max(0,b.in-dt);if(b.die){b.die+=dt;if(b.die>2.2)endBoss();return}b.left-=dt;if(b.left<=0){msg('หมดเวลา','อัปพลังแล้วลองท้าใหม่');endBoss();return}
 if(b.fz>0){b.fz-=dt;return}const pw=26*Math.pow(1.31,S.stage),rage=b.hp<b.max*.45
 if(b.act){const a=b.act;a.t+=dt
  if(a.k==='slam'&&a.t>.75&&!a.done){a.done=1;shake=9;snd('heavy',.7,.7);for(const s of[-1,1])shots.push({k:'wave',x:b.x+s*40,y:0,vx:s*240,t:0,l:1.5,pw});if(Math.abs(P.x-b.x)<95&&P.y>b.y-95)hurtP(pw*1.3,b.x,b)}
  if(a.k==='rain'&&a.n<(rage?7:5)&&a.t>.35+a.n*.32){a.n++;shots.push({k:'hand',x:clamp(P.x+P.vx*.35+rnd(-26,26)*(a.n>1),20,W-20),y:0,t:0,l:1.25,pw})}
  if(a.k==='dash'&&a.t>.6){if(!a.s){a.s=1;snd('roar',.45,1.3)}b.x=clamp(b.x+b.f*430*dt,80,W-80);if(Math.abs(P.x-b.x)<62&&P.y>b.y-105)hurtP(pw*1.2,b.x,b)}
  if(a.t>a.d){b.act=null;b.cd=rage?.9:1.6}}
 else{b.f=P.x<b.x?-1:1;const d=Math.abs(P.x-b.x);if(d>70)b.x+=b.f*(rage?74:52)*dt;b.cd-=dt;if(b.cd<=0){const far=P.y<groundY(P.x)-60||d>280,r=Math.random();const k=far?(r<.75?'rain':'dash'):r<.5?'slam':r<.75?'dash':'rain';b.act={k,t:0,d:k==='slam'?1.25:k==='dash'?1.5:2.7,n:0}}}
 b.y=groundY(b.x)}

// ---- อัปเดต ----
function jump(){if(P.dead||P.hurt>0||(P.at&&P.at.k!=='a'))return;if(P.rope){P.rope=null;P.s=-1;P.jumps=1;P.vy=key.d?60:-300;P.vx=(key.r-key.l)*170;return}
 if(P.s>=0&&key.d&&!surf[P.s].ground){P.drop=P.s;P.s=-1;P.y+=2;P.vy=40;P.jumps=1;return}
 if(P.s>=0||P.coy>0){P.s=-1;P.coy=0;P.vy=-430;P.jumps=1;P.sq=.12;snd('step1',.3)}else if(P.jumps<2){P.jumps=2;P.vy=-395;fx.push({k:'ring',x:P.x,y:P.y,t:0,l:.35});snd('go',.2,1.4)}}
function land(i){P.s=i;P.jumps=0;P.vy=0;P.drop=-1;P.sq=-.1;snd('step2',.25);for(let k=0;k<5;k++)parts.push({x:P.x+rnd(-12,12),y:P.y-2,vx:rnd(-50,50),vy:rnd(-40,-8),t:0,l:.35,c:'#fff3da',s:3})}
function player(dt){
 for(let i=0;i<3;i++)P.cd[i]=Math.max(0,P.cd[i]-dt);for(let i=0;i<2;i++)P.pcd[i]=Math.max(0,P.pcd[i]-dt)
 P.inv=Math.max(0,P.inv-dt);P.hurt=Math.max(0,P.hurt-dt);P.coy-=dt;P.ct-=dt;P.sq*=Math.pow(.0005,dt);P.t+=dt
 if(P.dead){P.dead-=dt;if(P.dead<=0){P.dead=0;P.hp=mhp();P.mp=mmp();P.inv=2;if(boss)endBoss();P.x=260;P.y=groundY(260);P.s=0;ui()}}
 else{P.mp=Math.min(mmp(),P.mp+dt*mmp()*.028*(1+(GR.spr||0)/100));P.hp=Math.min(mhp(),P.hp+dt*mhp()*.006)}
 const dir=P.dead||P.hurt>0?0:key.r-key.l,A=P.at
 if(A){A.t+=dt
  if(A.k==='a'){const q=ATK[A.c];if(!A.done&&A.t>=q.h){A.done=1;const f=P.f,n=area(f>0?P.x-18:P.x-q.r,f>0?P.x+q.r:P.x+18,P.y-72,P.y+14,q.n,m=>{hurtMon(m,q.m,A.c===2?230:110);if(A.c===2)hurtMon(m,q.m*.55,230,0,{i:1})});if(n){stop=A.c===2?.07:.035;shake=Math.max(shake,A.c===2?4:1.5)}}}
  if(A.k==='s1'&&!A.done&&A.t>.18){A.done=1;shots.push({k:'needle',x:P.x+P.f*24,y:P.y-30,vx:P.f*430,t:0,l:.62,pw:A.pw,hs:new Map});snd('slash',.5)}
  if(A.k==='s2'){P.vx=P.f*640;P.vy=0;if((A.g=(A.g||0)-dt)<=0){A.g=.028;ghosts.push({x:P.x,y:P.y,f:P.f,fr:59,t:0})}area(P.x-34,P.x+34,P.y-74,P.y+12,12,m=>{if(!A.hs.has(m)){A.hs.add(m);hurtMon(m,A.pw*.5,60);hurtMon(m,A.pw*.5,60,0,{i:1});shake=3}})}
  if(A.k==='s3'&&A.done<5&&A.t>.45+A.done*.11){const i=A.done++;area(P.x-235,P.x+235,P.y-230,P.y+150,14,m=>hurtMon(m,A.pw,i===4?200:0,0,{i}));shake=7;snd('heavy',.5,.8+i*.07);if(i===4)flash=.35}
  if(A.t>=A.d){if(A.k==='s2'||A.k==='sl')P.vx=P.f*120;if(A.k==='a')P.ct=.4;P.at=null}}
 if(A&&A.k==='sl'){P.vx=P.f*560;if(P.s<0)P.vy=Math.min(P.vy,0);if((A.g=(A.g||0)-dt)<=0){A.g=.04;ghosts.push({x:P.x,y:P.y,f:P.f,fr:59,t:0})}}P.sl=Math.max(0,(P.sl||0)-dt)
 const fast=A&&P.at===A&&(A.k==='s2'?640:A.k==='sl'?560:0),busy=P.at&&(P.s>=0||P.at.k!=='a')
 // เชือก
 if(!P.rope&&!P.at&&!P.dead&&P.hurt<=0&&(key.u||key.d)){const r=ropes.find(r=>Math.abs(r.x-P.x)<14&&(key.u?P.y>r.top+6&&P.y-30<=r.bot+30:P.s===r.a));if(r&&!(key.d&&P.s>=0&&P.s!==r.a)){P.rope=r;P.x=r.x;P.vx=P.vy=0;P.s=-1;P.jumps=0;if(key.d)P.y=r.top+12}}
 if(P.rope){const r=P.rope,v=key.d-key.u;P.y+=v*125*dt;P.ph=(P.ph||0)+Math.abs(v)*dt;if(P.y<=r.top+2){P.y=r.top;P.rope=null;land(r.a)}else if(P.y>=r.bot+4){const y=sy(r.b,P.x);P.y=y;P.rope=null;land(r.b)}return}
 if(P.s>=0){const max=busy?0:dir*172*(1+(GR.mv||0)/100);P.vx+=(max-P.vx)*Math.min(1,dt*(busy?7:dir?13:16));if(fast)P.vx=P.f*fast
  P.x=clamp(P.x+P.vx*dt,14,W-14);if(!inX(P.s,P.x,-6)){P.s=-1;P.coy=.09;P.jumps=1;P.vy=0}else P.y=sy(P.s,P.x)}
 else{if(!fast){P.vx+=(dir*172*(1+(GR.mv||0)/100)-P.vx)*Math.min(1,dt*(P.hurt>0?1:6));P.vy=Math.min(520,P.vy+(P.vy<0&&!key.j&&P.jumps<2&&!auto?1500:1000)*dt)}
  if(fast)P.vx=P.f*fast;const oy=P.y,ox=P.x;P.x=clamp(P.x+P.vx*dt,14,W-14);P.y+=P.vy*dt
  if(P.vy>=0){let b=-1,by=1e9;surf.forEach((s,i)=>{if(s.ground||i===P.drop||!inX(i,P.x,-4))return;if(oy<=s.y+.5&&P.y>=s.y&&s.y<by){b=i;by=s.y}});const g=groundY(P.x);if(P.y>=g&&g<by){b=0;by=g}if(b>=0){P.y=by;land(b)}}}
 if(dir&&!P.at)P.f=dir
 if(P.s>=0&&Math.abs(P.vx)>90&&!P.at){P.stp=(P.stp||0)-dt;if(P.stp<=0){P.stp=.21;snd(Math.random()<.5?'step1':'step2',.13)}}
}
function mob(m,dt){m.t+=dt;m.born=Math.min(1,(m.born||0)+dt*2.5);m.hit=Math.max(0,m.hit-dt);m.ang=Math.max(0,m.ang-dt);if(m.die){m.die+=dt;m.y+=m.vy*dt;m.vy+=500*dt;m.x+=m.kb*.4*dt;return}
 if(m.fz>0){m.fz-=dt;return}
 const s=surf[m.s];m.x=clamp(m.x+m.kb*dt,s.x+16,s.x+s.w-16);m.kb*=Math.pow(.004,dt);m.cd-=dt
 const dx=P.x-m.x,same=P.s===m.s||Math.abs(P.y-m.y)<26;let v=0
 if(m.atk>0){m.atk-=dt;if(m.atk<.22&&!m.did){m.did=1;if(Math.abs(dx)<54&&Math.abs(P.y-m.y)<50)hurtP(13*Math.pow(1.3,S.stage),m.x,m)}if(m.atk<=0)m.cd=rnd(1.1,2)}
 else if(m.ang>0&&same&&!P.dead){if(Math.abs(dx)>8)m.f=dx>0?1:-1;if(Math.abs(dx)>34)v=62;else if(m.cd<=0&&m.hit<=0){m.atk=.5;m.did=0}}
 else{m.w-=dt;if(m.w<=0){m.w=rnd(1,3.4);m.mv=Math.random()<.65;if(Math.random()<.5)m.f*=-1}if(m.mv)v=26;if(Math.abs(dx)<22&&same&&!P.dead&&m.cd<=0){m.atk=.5;m.did=0}}
 if(v){const nx=m.x+m.f*v*dt;if(nx<s.x+18||nx>s.x+s.w-18){if(m.ang>0&&same)v=0;else m.f*=-1}else m.x=nx}m.vis=lerp(m.vis||0,v>0?1:0,dt*8);m.y=sy(m.s,m.x)}

// ---- ออโต้ ----
let T=null,tT=0,plan=null,stuck=0,lx=0
function ai(dt){key.l=key.r=key.u=key.d=key.a=0;if(P.dead)return
 if(P.hp<mhp()*.4)potion(0);if(P.mp<mmp()*.25)potion(1)
 tT-=dt;const F=foes().filter(m=>!m.die);if(!T||T.die||tT<=0||!F.includes(T)){tT=1.2;let b=1e9;const o=T;T=null;const cs=P.s<0?0:P.s;F.forEach(m=>{const c=dist(m.s)[cs]*230+Math.abs(m.x-P.x)*(m.s===cs?1:.5)+(m===o?-90:0);if(c<b){b=c;T=m}});}
 if(boss&&S.kills>=NEED&&!T)return
 const go=x=>{const d=x-P.x;if(Math.abs(d)<5)return true;d>0?key.r=1:key.l=1;return false}
 if(P.rope){P.y>P.rope.top&&(key.u=1);return}
 if(P.s<0){if(plan){if(plan.t==='jj'&&P.vy>-40&&P.jumps<2)jump();const t=surf[plan.to],gx=clamp(plan.x,t.x+12,t.x+t.w-12);if(Math.abs(P.x-gx)>8)go(gx)}return}
 // หลบเข็มบอส
 const h=shots.find(s=>s.k==='hand'&&s.t<.85&&Math.abs(s.x-P.x)<30);if(h){go(P.x+(P.x<h.x?-60:60));return}
 const wv=shots.find(s=>s.k==='wave'&&Math.abs(s.x-P.x)<58&&(P.x-s.x)*s.vx>0);if(wv&&P.s===0){jump();return}
 if(!T)return
 if(T.s===P.s){plan=null;const d=T.x-P.x,r=T.boss?84:52;if(P.at)return;if(Math.abs(d)>r){go(T.x);if(Math.abs(d)>150&&Math.abs(d)<230&&P.cd[1]<=0&&P.mp>50)skill(1);return}
  if(Math.sign(d)!==P.f&&Math.abs(d)>3)P.f=Math.sign(d)
  const near=F.filter(m=>Math.hypot(m.x-P.x,m.y-P.y)<225).length,line=F.filter(m=>Math.abs(m.y-P.y)<40&&(m.x-P.x)*P.f>0&&Math.abs(m.x-P.x)<240).length
  if(P.cd[2]<=0&&(near>=3||T.boss)&&skill(2))return;if(P.cd[0]<=0&&(line>=2||T.boss)&&skill(0))return;if(T.boss&&P.cd[1]<=0&&P.mp>70&&skill(1))return
  attack()}
 else if(!P.at){const D=dist(T.s);if(!plan||plan.from!==P.s||D[plan.to]!==D[P.s]-1){const E=edges[P.s].filter(e=>D[e.to]===D[P.s]-1);if(!E.length){plan=null;return}const e=E.reduce((a,b)=>Math.abs(b.x-P.x)+(b.t==='r'?40:0)<Math.abs(a.x-P.x)+(a.t==='r'?40:0)?b:a);plan={...e,from:P.s}}
  if(go(plan.x)){if(plan.t==='r'){if(Math.abs(P.vx)<60){P.x=plan.x;key.u=1}}else if(plan.t==='d'){key.d=1;jump();key.d=0}else jump()}}}

function update(dt){time+=dt;flash=Math.max(0,flash-dt*1.6);freeze=Math.max(0,freeze-dt);shake=Math.max(0,shake-dt*26)
 if(auto)ai(dt);else if(key.a)attack()
 player(dt);mons.forEach(m=>mob(m,dt));mons=mons.filter(m=>m.die<.55);if(boss)bossAI(boss,dt)
 if(!boss&&mons.length<26&&Math.random()<dt*3.2)spawn()
 for(const s of shots){s.t+=dt
  if(s.k==='needle'){s.x+=s.vx*dt;area(s.x-48,s.x+48,s.y-42,s.y+42,12,m=>{const h=s.hs.get(m)||{n:0,t:-1};if(h.n<4&&s.t-h.t>.07){h.n++;h.t=s.t;s.hs.set(m,h);hurtMon(m,s.pw,40,0,{i:h.n-1});shake=Math.max(shake,2)}})}
  if(s.k==='wave'){s.x+=s.vx*dt;s.y=groundY(s.x);if(Math.abs(P.x-s.x)<20&&P.y>s.y-24)hurtP(s.pw,s.x)}
  if(s.k==='hand'&&s.t>.85&&!s.done){s.done=1;shake=Math.max(shake,4);snd('heavy',.35);if(Math.abs(P.x-s.x)<24)hurtP(s.pw,s.x)}}
 shots=shots.filter(s=>s.t<s.l)
 for(const a of[fx,parts,ghosts,nums])for(const o of a)o.t+=dt
 for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=160*dt}
 fx=fx.filter(f=>f.t<f.l);parts=parts.filter(p=>p.t<p.l);ghosts=ghosts.filter(g=>g.t<.3);nums=nums.filter(n=>n.t<.95)
 for(const d of drops){d.t+=dt;if(d.t>.75){const dx=P.x-d.x,dy=P.y-26-d.y,q=Math.hypot(dx,dy),v=Math.min(q,(160+d.t*330)*dt);if(q<16){d.off=1;if(d.k===0)S.gold+=Math.max(1,Math.round(d.v*(1+GR.gold/100)));else if(d.k===1){S.gem+=d.v;log('ได้เพชร +'+d.v)}else{S.p[d.k-2]=Math.min(99,S.p[d.k-2]+1);log(d.k===2?'ได้ยาเลือด +1':'ได้ยามานา +1')}snd('tick',.22,d.k?1.5:1.1)}else{d.x+=dx/q*v;d.y+=dy/q*v}}else{const oy=d.y;d.vy+=620*dt;d.x=clamp(d.x+d.vx*dt,5,W-5);d.y+=d.vy*dt;let f=groundY(d.x);surf.forEach((s,i)=>{if(!s.ground&&inX(i,d.x)&&oy<=s.y+1&&s.y<f&&d.y>=s.y)f=s.y});if(d.y>f){d.y=f;d.vy*=-.4;d.vx*=.6}}}
 drops=drops.filter(d=>!d.off)
}

// ---- วาด ----
const camB=()=>700-VH*(PORT?.47:innerHeight<480?.655:.765)
const cv=$('#c'),g=cv.getContext('2d');let Z=2,VW=800,VH=420,DPR=1
let PORT=false;function size(){DPR=Math.min(3,devicePixelRatio||1);const w=innerWidth,h=innerHeight;PORT=h>w;VH=PORT?h*Math.max(340/w,470/h):clamp(h*.62,400,520);VW=w*VH/h;if(VW>1200){VW=1200;VH=1200*h/w}Z=clamp(Math.ceil(h*DPR/VH-.15),2,4);cv.width=Math.round(VW*Z);cv.height=Math.round(VH*Z)}
addEventListener('resize',size);size()
const petals=Array.from({length:calm?0:34},(_,i)=>({x:rnd(0,900),y:rnd(0,700),s:rnd(14,34),p:rnd(0,9),z:i%3}))
// Kiran ชุดเดียวกับ PvP และร่วมทีม (ช่องละ 256) · สีแฟลชย้อมทีละเฟรม ไม่เก็บสำเนาทั้งแผ่น
const TNT=document.createElement('canvas');TNT.width=TNT.height=256
function sprite(im,fr,x,y,f,sx=1,sy=1){if(!im)return;const K=.34,sX=fr%10*256,sY=(fr/10|0)*256;g.save();g.translate(x,y);g.scale(f*sx,sy);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
 if(im.of){const c=TNT.getContext('2d');c.globalCompositeOperation='source-over';c.clearRect(0,0,256,256);c.drawImage(im.of,sX,sY,256,256,0,0,256,256);c.globalCompositeOperation='source-in';c.fillStyle=im.c;c.fillRect(0,0,256,256);g.drawImage(TNT,-120*K,-240*K,256*K,256*K)}else g.drawImage(im,sX,sY,256,256,-120*K,-240*K,256*K,256*K);g.restore();g.imageSmoothingEnabled=false}
function frame(){const A=P.at,q=(a,n,t)=>a+Math.min(n-1,Math.floor(n*t))
 if(P.dead)return 76;if(P.rope)return Math.floor((P.ph||0)*5)&1?75:62;if(A){const t=A.t/A.d;if(A.k==='a')return A.c===2?q(57,8,t):A.c===1?q(40,6,t):q(24,7,t);if(A.k==='s1')return q(36,11,t);if(A.k==='s2'||A.k==='sl')return 59;return q(50,24,t)}
 if(P.hurt>0)return 76;if(P.s<0)return P.vy<-120?74:P.vy<60?75:76;if(Math.abs(P.vx)>30)return 14+Math.floor(P.t*13)%8;return Math.floor(P.t*6)%6}
function star(x,y,r,n,a,c){g.fillStyle=c;g.beginPath();for(let i=0;i<n*2;i++){const q=a+i*Math.PI/n,R=i%2?r*.34:r;g.lineTo(x+Math.cos(q)*R,y+Math.sin(q)*R)}g.closePath();g.fill()}
function cres(r,w,a0,a1,c){g.fillStyle=c;g.beginPath();const n=18;for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n);g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}for(let i=n;i>=0;i--){const t=i/n,a=lerp(a0,a1,t),R=r-w*Math.sin(Math.pow(t,1.5)*Math.PI*.98);g.lineTo(Math.cos(a)*R,Math.sin(a)*R)}g.fill()}
function clock(r,t,al){g.globalAlpha=al;g.strokeStyle='#ffd05c';g.lineWidth=3;for(const k of[1,.9,.5]){g.beginPath();g.arc(0,0,r*k,0,7);g.stroke();g.lineWidth=1.3}for(let i=0;i<60;i++){const a=i*Math.PI/30,k=i%5?.94:.8;g.lineWidth=i%5?1:3;g.beginPath();g.moveTo(Math.cos(a)*r*.98,Math.sin(a)*r*.98);g.lineTo(Math.cos(a)*r*k,Math.sin(a)*r*k);g.stroke()}
 g.fillStyle='#fff3c4';for(const[l,w,a]of[[.78,5,t*9],[.5,7,t*2.2+1]]){g.save();g.rotate(a);g.beginPath();g.moveTo(-w,0);g.lineTo(0,-r*l);g.lineTo(w,0);g.lineTo(0,r*.1);g.fill();g.restore()}}
function shape(im,b,x,y,hh,f,sx,sy,rot){const k=hh/Math.max(b.h,b.w*.86);g.save();g.translate(x,y);g.rotate(rot);g.scale(-f*sx,sy);g.imageSmoothingEnabled=k*Z<1;g.imageSmoothingQuality='high';g.drawImage(im,b.sx,b.sy,b.w,b.h,-b.w*k/2,-b.h*k,b.w*k,b.h*k);g.restore();g.imageSmoothingEnabled=false}
function shadow(x,y,w){g.fillStyle='#1b143640';g.beginPath();g.ellipse(x,y+1,w,4,0,0,7);g.fill()}
function drawMob(m){const b=MB[m.k],fly=FLY.has(m.k),fz=m.fz>0,t=fz?0:m.t,al=m.die?Math.max(0,1-m.die/.5):m.born;g.globalAlpha=al;if(!m.die)shadow(m.x,m.y,19)
 const hop=m.vis||0,ph=t*(fly?4:9),y=m.y-(fly?5+Math.sin(ph)*3:Math.abs(Math.sin(ph))*5*hop);let q=fly?Math.sin(ph)*.04:(hop?Math.sin(ph*2)*.06*hop:Math.sin(t*3)*.03),r=fly?0:Math.sin(ph)*.07*hop,x=m.x
 if(m.atk>0){const a=1-m.atk/.5;a<.55?(q=-.16*a,x-=m.f*8*a):(x+=m.f*16*Math.sin((a-.55)/.45*3.14),r=m.f*.16)}if(m.hit>0){x+=Math.sin(m.hit*110)*2;r=-m.f*.12}if(m.die){q=-.2;r+=m.die*2*Math.sign(m.kb||1)}
 const s=.55+.45*Math.min(1,m.born);shape(m.hit>.07&&!m.die?IM.mw:IM.m,b,x,y,m.h,m.f,(1-q)*s,(1+q)*s,r);if(fz){g.globalAlpha=.55;shape(IM.mf,b,x,y,m.h,m.f,1,1,0);g.globalAlpha=al}
 if(m.hp<m.max&&!m.die){const w=38;g.fillStyle='#1b1436';g.fillRect(m.x-w/2-1,m.y-m.h-11,w+2,6);g.fillStyle='#ff4d6d';g.fillRect(m.x-w/2,m.y-m.h-10,w*Math.max(0,m.hp/m.max),4);g.fillStyle='#ffb3c1';g.fillRect(m.x-w/2,m.y-m.h-10,w*Math.max(0,m.hp/m.max),1)}g.globalAlpha=1}
function drawBoss(b){const B=BB[b.k],a=b.act;g.globalAlpha=b.die?Math.max(0,1-b.die/1.6):1;shadow(b.x,b.y,58);let x=b.x,y=b.y,q=Math.sin(b.t*3)*.025,r=0;if(b.k===4||b.k===2)y-=10+Math.sin(b.t*3)*5;if(b.in>0)y-=b.in*b.in*320
 if(a){if(a.k==='slam'){const t=a.t/.75;if(t<1){q=.08*t;y-=Math.sin(t*3.14)*64}else q=-.14*(1-(a.t-.75)/.5)}if(a.k==='dash')r=a.t<.6?-b.f*.16:b.f*.14;if(a.k==='rain')q=Math.sin(a.t*22)*.02}
 if(b.die){x+=Math.sin(b.die*60)*4;if(Math.random()<.3)burst(b.x+rnd(-50,50),b.y-rnd(10,110),5,['#fff','#ffd05c'])}
 if(a&&a.k==='slam'&&a.t<.75||a&&a.k==='dash'&&a.t<.6){g.fillStyle='#ff2e4d55';const w=a.k==='slam'?95:260;g.fillRect(a.k==='slam'?b.x-w:b.f>0?b.x:b.x-w,b.y-5,a.k==='slam'?w*2:w,8)}
 shape(IM.b,B,x,y,b.h,b.f,1-q,1+q,r);if(b.hit>.1&&!b.die){g.globalAlpha=.45;shape(IM.bw,B,x,y,b.h,b.f,1-q,1+q,r)}g.globalAlpha=1}
function draw(){
 const tx=clamp(P.x+P.f*34-VW/2,0,Math.max(0,W-VW)),cb=camB(),ty=Math.min(cb,Math.max(Math.min(0,cb),P.y-30-VH*.5));cam.x=VW>W?(W-VW)/2:lerp(cam.x,tx,.09);cam.y=lerp(cam.y,ty,.085)
 const sh=calm?0:shake,cx=cam.x+rnd(-sh,sh)*.5,cy=cam.y+rnd(-sh,sh)*.5
 g.setTransform(Z,0,0,Z,0,0);g.imageSmoothingEnabled=true
 const fx0=cx/Math.max(1,W-VW),fy=clamp(cy/Math.max(1,camB()),0,1),fs=Math.max(VH*.94/322,VW*1.16/782),fw=782*fs,fh=322*fs
 const sky=g.createLinearGradient(0,0,0,VH);sky.addColorStop(0,'#48bdf2');sky.addColorStop(.6,'#cdeafd');sky.addColorStop(1,'#eef8ff');g.fillStyle=sky;g.fillRect(0,0,VW,VH)
 g.drawImage(IM.far,-(fw-VW)*clamp(fx0,0,1),-fy*VH*.12-Math.max(0,fh-VH)*fy*.6,fw,fh)
 const hz=g.createLinearGradient(0,VH*.4,0,VH);hz.addColorStop(0,'#e6f5ff00');hz.addColorStop(1,'#eaf6ffd8');g.fillStyle=hz;g.fillRect(0,VH*.4,VW,VH*.6)
 g.imageSmoothingEnabled=false
 art.clouds.forEach((c,i)=>{for(let k=0;k<2;k++){const sp=.25+i*.07,w=VW+c.width+180;let x=((i*340+k*w/2+time*(calm?0:5+i*3)-cx*sp)%w+w)%w-c.width;g.globalAlpha=.88;g.drawImage(c,Math.round(x),Math.round(VH*.62+i*26+(1-fy)*60+k*18))}});g.globalAlpha=1
 g.setTransform(Z,0,0,Z,-Math.round(cx*Z),-Math.round(cy*Z))
 const deco=b=>{for(const[im,x,y,gr]of art.decor)if(gr===b&&x<cx+VW&&x+im.width>cx)g.drawImage(im,x,y)}
 deco(true);g.drawImage(art.ground,0,art.gy);surf.forEach((s,i)=>{if(!s.ground&&s.x<cx+VW&&s.x+s.w>cx)g.drawImage(art.isle[i],s.x,s.y-4)})
 for(const r of ropes){if(r.x<cx-9||r.x>cx+VW+9)continue;for(let y=r.top-2;y<r.bot+2;y+=4){g.fillStyle='#4d2f2a';g.fillRect(r.x-3,y,6,4);g.fillStyle=(y/4|0)%2?'#d79a55':'#f3c77f';g.fillRect(r.x-2,y,4,3)}g.fillStyle='#4d2f2a';g.fillRect(r.x-7,r.top-3,14,6);g.fillStyle='#ffd05c';g.fillRect(r.x-6,r.top-2,12,3)}
 deco(false)
 if(freeze>0){g.fillStyle=`rgba(40,28,110,${Math.min(.42,freeze*.6)})`;g.fillRect(cx-9,cy-9,VW+18,VH+18)}
 fx.forEach(f=>{if(f.k==='dial'){const t=f.t/f.l;g.save();g.translate(f.x,f.y);g.globalCompositeOperation='lighter';clock(235*Math.min(1,t*4.5),t,Math.min(1,(1-t)*3)*.85);g.restore()}})
 mons.forEach(drawMob);if(boss)drawBoss(boss)
 for(const G of ghosts){g.globalAlpha=.5*(1-G.t/.3);sprite(IM.kg,G.fr,G.x,G.y,G.f)}g.globalAlpha=1
 if(!P.rope)shadow(P.x,P.s>=0?P.y:surf.reduce((a,s,i)=>!s.ground&&inX(i,P.x)&&s.y>=P.y&&s.y<a?s.y:a,groundY(P.x)),17)
 const fr=frame(),sq=P.sq;if(!(P.inv>0&&P.hurt<=0&&!P.at&&!P.dead&&Math.floor(time*16)&1)){if(P.dead){g.save();g.translate(P.x,P.y-4);g.rotate(-P.f*Math.min(1.5,(2.4-P.dead)*6));g.translate(-P.x,-P.y);sprite(IM.k,0,P.x,P.y,P.f);g.restore()}else{if(!P.rope)AU.back(g,P,AU.of(0),P.x,P.y,P.f,.34,P.at&&/^s\d/.test(P.at.k),P.vx);if(!P.rope)WG.draw(g,P,WG.of(0),0,fr,P.x,P.y,P.f,.34,P.at?P.at.k==='a'?2:P.at.k==='sl'?1:3:P.s<0?P.vy<60?4:5:undefined,P.vx,P.vy,P.at?P.at.t/P.at.d:0);sprite(P.hurt>.18?IM.kw:IM.k,fr,P.x-(P.rope?14*P.f:0),P.y,P.f,1-sq,1+sq);if(GL.of(0)||HT.of(0)){g.save();g.translate(P.x-(P.rope?14*P.f:0),P.y);g.scale(1-sq,1+sq);GL.draw(g,GL.of(0),0,fr,0,0,P.f,.34);HT.draw(g,HT.of(0),0,fr,0,0,P.f,.34);g.restore()}if(!P.rope)AU.front(g,P,AU.of(0),P.x,P.y)}}
 for(const s of shots){g.save()
  if(s.k==='needle'){const t=s.t/s.l;g.translate(s.x,s.y);g.scale(Math.sign(s.vx),1);g.globalAlpha=Math.min(1,(1-t)*4);g.fillStyle='#1b1436';g.beginPath();[-46,0,-10,-15,62,0,-10,15].forEach((v,i,a)=>i%2||g.lineTo(v,a[i+1]));g.fill();g.fillStyle='#ffb52e';g.beginPath();[-42,0,-9,-12,57,0,-9,12].forEach((v,i,a)=>i%2||g.lineTo(v,a[i+1]));g.fill();g.fillStyle='#fff6c9';g.beginPath();[-30,0,-8,-6,50,0].forEach((v,i,a)=>i%2||g.lineTo(v,a[i+1]));g.fill();g.strokeStyle='#ffd05c';g.lineWidth=4;g.beginPath();g.arc(-30,0,13,0,7);g.stroke();g.globalCompositeOperation='lighter';g.globalAlpha*=.5;for(let i=0;i<4;i++){g.fillStyle='#ffd05c';g.fillRect(-120+i*9,-13+i*8,70,2)}}
  if(s.k==='wave'){g.globalAlpha=Math.min(1,(s.l-s.t)*3);g.translate(s.x,s.y);for(let i=0;i<4;i++){const h=26-i*6;g.fillStyle=['#fff','#ffe27a','#ff9b2f','#e0284e'][i];g.beginPath();const o=-Math.sign(s.vx)*i*11;g.moveTo(o-9,2);g.lineTo(o+Math.sign(s.vx)*5,-h-Math.sin(s.t*30+i)*4);g.lineTo(o+9,2);g.fill()}}
  if(s.k==='hand'){const t=s.t,gy=groundY(s.x);if(t<.85){g.globalAlpha=.25+.25*Math.sin(t*26);g.fillStyle='#ff2e4d';g.fillRect(s.x-20,cy,40,gy-cy)}const y=t<.6?gy-470:lerp(gy-470,gy,Math.min(1,(t-.6)/.25));g.globalAlpha=t>.6?Math.min(1,(1.25-t)*4):t/.6*.7;g.translate(s.x,y);g.fillStyle='#1b1436';star(0,-104,17,4,.78,'#1b1436');g.beginPath();g.moveTo(-14,-92);g.lineTo(0,5);g.lineTo(14,-92);g.lineTo(0,-112);g.fill();g.fillStyle='#ffb52e';g.beginPath();g.moveTo(-10,-90);g.lineTo(0,-4);g.lineTo(10,-90);g.lineTo(0,-106);g.fill();g.fillStyle='#fff6c9';g.beginPath();g.moveTo(-5,-89);g.lineTo(-1,-18);g.lineTo(1,-89);g.fill()}
  g.restore()}
 for(const f of fx){const t=f.t/f.l;g.save()
  if(f.k==='arc'){g.translate(P.x+f.f*8,P.y-31);g.scale(f.f,1);const e=1-Math.pow(1-Math.min(1,t*1.9),3),al=Math.min(1,(1-t)*2.2),R=[68,74,94][f.c];let a0,a1;if(f.c===0){a0=-1.9;a1=lerp(-1.9,.95,e)}else if(f.c===1){a0=1.6;a1=lerp(1.6,-1.2,e)}else{a0=-2.5;a1=lerp(-2.5,1.35,e)}g.globalAlpha=al;g.scale(1,f.c===1?.62:.8);cres(R+3,f.c===2?38:27,a0,a1,'#c2581a');cres(R,f.c===2?33:22,a0,a1,'#ffb52e');cres(R-1,f.c===2?18:11,a0,a1,'#fffbe0');const h=a1;g.translate(Math.cos(h)*(R-8),Math.sin(h)*(R-8));star(0,0,f.c===2?17:11,4,t*9,'#fff')}
  if(f.k==='hit'){g.translate(f.x,f.y);g.scale(f.s,f.s);const s=.5+Math.sin(Math.min(1,t*1.5)*3.14)*.8;g.globalAlpha=Math.min(1,(1-t)*2);star(0,0,27*s,8,f.a,'#ff7fd0');star(0,0,22*s,8,f.a+.2,'#ffd05c');star(0,0,15*s,6,f.a,'#fff')}
  if(f.k==='ring'){g.globalAlpha=1-t;g.strokeStyle='#fff6c9';g.lineWidth=3*(1-t)+1;g.beginPath();g.ellipse(f.x,f.y,10+26*t,4+6*t,0,0,7);g.stroke()}
  if(f.k==='line'){g.globalCompositeOperation='lighter';g.globalAlpha=1-t;const x=Math.min(f.x,P.x),w=Math.abs(P.x-f.x);g.fillStyle='#ffb52e';g.fillRect(x,f.y-12*(1-t),w,24*(1-t));g.fillStyle='#fff';g.fillRect(x,f.y-4*(1-t),w,8*(1-t))}
  if(f.k==='lv'){g.translate(P.x,P.y);g.globalCompositeOperation='lighter';g.globalAlpha=Math.sin(t*3.14);const l=g.createLinearGradient(0,-170,0,0);l.addColorStop(0,'#ffd05c00');l.addColorStop(1,'#ffd05ccc');g.fillStyle=l;g.fillRect(-32,-170,64,170);for(let i=0;i<9;i++)star(Math.sin(i*2.4)*30,-((t*190+i*27)%165),5,4,t*5+i,'#fff6c9')}
  g.restore()}
 for(const p of parts){g.globalAlpha=1-p.t/p.l;g.fillStyle=p.c;g.fillRect(p.x-p.s/2,p.y-p.s/2,p.s,p.s)}g.globalAlpha=1
 for(const d of drops){const[i,j,s]=d.k===0?[4,2,14]:d.k===1?[5,2,16]:[0,0,0];if(s){const w=d.k===0?Math.abs(Math.cos(d.t*6))*.8+.2:1;g.imageSmoothingEnabled=true;g.drawImage(IM.ic,i*128,j*128,128,128,d.x-s*w/2,d.y-s,s*w,s);g.imageSmoothingEnabled=false}else{g.fillStyle='#1b1436';g.fillRect(d.x-6,d.y-14,12,14);g.fillStyle=d.k===2?'#f0335a':'#1d9be8';g.fillRect(d.x-5,d.y-9,10,8);g.fillStyle='#fff';g.fillRect(d.x-3,d.y-8,2,5);g.fillStyle='#f3c77f';g.fillRect(d.x-3,d.y-13,6,3)}}
 g.textAlign='center';g.lineJoin='round'
 for(const n of nums){const t=n.t,s=(n.crt?30:n.c===3?21:22)*(t<.1?1.5-t*5:1),y=n.y-34*Math.min(1,t*2.2);g.globalAlpha=Math.min(1,(.95-t)*4);g.font=`${s}px "Lilita One",Mitr`;const L=g.createLinearGradient(0,y-s*.75,0,y),C=[0,['#fff27a','#ff8a1f'],['#ffd84a','#f02c1c'],['#e9b6ff','#9a32e0'],['#d9ffb0','#3fb950']][n.c];L.addColorStop(0,C[0]);L.addColorStop(1,C[1]);g.strokeStyle='#3a0f1c';g.lineWidth=6.5;g.strokeText(n.v,n.x,y);g.strokeStyle='#fff';g.lineWidth=3.2;g.strokeText(n.v,n.x,y);g.fillStyle=L;g.fillText(n.v,n.x,y)}
 g.globalAlpha=1;if(!P.dead){g.font='500 11px Mitr';g.strokeStyle='#1b1436';g.lineWidth=3.5;g.strokeText('Kiran',P.x,P.y+14);g.fillStyle='#fff6e0';g.fillText('Kiran',P.x,P.y+14)}
 g.setTransform(Z,0,0,Z,0,0)
 for(const p of petals){const k=.6+p.z*.3;let x=((p.x-time*p.s-cx*k)%(VW+30)+VW+30)%(VW+30)-15,y=((p.y+time*p.s*.8-cy*k)%(VH+30)+VH+30)%(VH+30)-15;g.fillStyle=p.z?'#ffb7d6':'#ff8fc0';const w=2+Math.abs(Math.sin(time*2+p.p))*3;g.fillRect(x|0,y|0,w,3)}
 if(flash>0){g.fillStyle=`rgba(255,250,225,${Math.min(.6,flash)})`;g.fillRect(0,0,VW,VH)}
}

// ---- หน้าจอ ----
const txt=(s,v)=>{const e=$(s);if(e.textContent!==v)e.textContent=v}
const cost=i=>Math.round([25,22,40][i]*Math.pow(1.28,S.up[i]))
function ui(){txt('#lv','Lv.'+S.lv);txt('#pow',fmt(power()));txt('#gold',fmt(S.gold));txt('#gem',fmt(S.gem));txt('#sn','ด่าน '+(S.stage+1)+'/8 '+stg()[0]);txt('#st',Math.min(S.kills,NEED)+' / '+NEED);$('#sb').style.width=Math.min(1,S.kills/NEED)*100+'%'
 txt('#go',S.kills>=NEED?'ท้าบอส':'ล้มอีก '+(NEED-S.kills)+' ตัว');$('#go').classList.toggle('ready',S.kills>=NEED);$('#farm').hidden=!!boss;$('#boss').hidden=!boss
 if(boss){txt('#bn',BOSS[boss.k]);$('#bb').style.width=Math.max(0,boss.hp/boss.max)*100+'%';txt('#bt',fmt(Math.max(0,boss.hp))+' / '+fmt(boss.max));txt('#bc','เหลือ '+Math.max(0,Math.ceil(boss.left))+' วินาที')}
 const b=(s,v,m)=>{$(s+' i').style.width=clamp(v/m,0,1)*100+'%';txt(s+' em',fmt(v)+'/'+fmt(m))};b('#hpb',P.hp,mhp());b('#mpb',P.mp,mmp());$('#exp i').style.width=S.exp/need()*100+'%'
 txt('#p1 span',''+S.p[0]);txt('#p2 span',''+S.p[1])
 SK.forEach((k,i)=>{const e=$('#s'+(i+1));e.querySelector('i').style.setProperty('--p',1-P.cd[i]/k.cd);const v=P.cd[i]>0?''+Math.ceil(P.cd[i]):'';const t=e.querySelector('b');if(t.textContent!==v)t.textContent=v;e.classList.toggle('wait',!!v)})
 $('#tGear').classList.toggle('dot',GG.fresh());$('#slide').classList.toggle('wait',P.sl>0)
 $('#tChar').classList.toggle('dot',[0,1,2].some(i=>S.gold>=cost(i)));$('#tSkill').classList.toggle('dot',S.sp>0)
 const q=QUEST[S.q];if(q){const v=q[1](),d=v>=q[2];txt('#qt',d?'ภารกิจสำเร็จ':'ภารกิจ '+(S.q+1));txt('#qd',d?'แตะเพื่อรับเพชร 20':q[0]+' '+Math.min(v,q[2])+'/'+q[2]);$('#quest').classList.toggle('done',d)}else $('#quest').hidden=true}
$('#quest').onclick=()=>{const q=QUEST[S.q];if(q&&q[1]()>=q[2]){S.q++;S.gem+=20;S.p[0]+=3;S.p[1]+=3;snd('finish',.4);log('รับเพชร 20 และยาอย่างละ 3 ขวด');ui();save()}}
let view='';const dlg=$('#dlg')
const ico=i=>$('#s'+(i+1)+' img').outerHTML
function panel(v){view=v;let h='';if(v==='char'){const R=[['พลังโจมตี',fmt(atk()),'+5','--x:2;--y:1'],['HP สูงสุด',fmt(mhp()),'+60','--x:1;--y:1'],['โอกาสคริติคอล',(crit()*100).toFixed(1)+'%','+1.5%','--x:6;--y:1']]
 txt('#dt','ตัวละคร');h=`<div id="hero"><img src="../assets/heroes/art-01-kiran.webp?v=k2" alt=""><div><h2>Kiran</h2><p>ระดับ Rare · เลเวล ${S.lv}</p><p>พลังรวม ${fmt(power())}</p><p>EXP ${fmt(S.exp)} / ${fmt(need())}</p><p>ทอง ${fmt(S.gold)}</p></div></div>`+R.map((r,i)=>{const m=i===2&&S.up[2]>=30;return`<div class="row"><i class="ic" style="${r[3]}"></i><div><b>${r[0]} ${r[1]}</b><small>ครั้งถัดไป ${r[2]} · อัปแล้ว ${S.up[i]} ครั้ง</small></div><button class="buy" data-u="${i}" ${m||S.gold<cost(i)?'disabled':''}>${m?'เต็มแล้ว':'อัปเกรด<br>'+fmt(cost(i))+' ทอง'}</button></div>`}).join('')}
 if(v==='skill'){txt('#dt','สกิล · เหลือ '+S.sp+' แต้ม');h=SK.map((k,i)=>`<div class="row">${ico(i)}<div><b>${k.n} Lv.${S.sk[i]}</b><small>${k.d}<br>ดาเมจ ${Math.round(k.m*(1+.18*(S.sk[i]-1))*100)}%${i===1?'':' ต่อครั้ง'} · MP ${k.mp} · คูลดาวน์ ${k.cd} วิ</small></div><button class="buy" data-s="${i}" ${S.sp<1||S.sk[i]>=10?'disabled':''}>${S.sk[i]>=10?'เต็มแล้ว':'อัปสกิล<br>1 แต้ม'}</button></div>`).join('')}
 if(v==='help'){txt('#dt','วิธีเล่น');const tc=document.documentElement.classList.contains('touch');h=(tc?`<dl><dt>วงกลมซ้าย</dt><dd>เดิน · ดันขึ้นหรือลงเพื่อปีนเชือก</dd><dt>ลูกศรเขียว</dt><dd>กระโดด แตะซ้ำกลางอากาศเพื่อกระโดดสองชั้น</dd><dt>ดาบ</dt><dd>โจมตี กดค้างเพื่อต่อคอมโบ</dd><dt>รองเท้าปีก</dt><dd>สไลด์หลบไปข้างหน้า</dd><dt>ดันลง + กระโดด</dt><dd>ลงจากแพลตฟอร์ม</dd><dt>เล่นออโต้</dt><dd>ให้ Kiran สู้เอง</dd></dl>`:`<dl><dt>← →</dt><dd>เดิน วิ่ง</dd><dt>Space</dt><dd>กระโดด กดซ้ำกลางอากาศเพื่อกระโดดสองชั้น</dd><dt>↑ ↓</dt><dd>ปีนเชือก · กด ↓ ค้าง + Space เพื่อโดดลงจากเนิน</dd><dt>Z</dt><dd>โจมตี กดค้างเพื่อต่อคอมโบ 3 จังหวะ</dd><dt>X</dt><dd>สไลด์ พุ่งหลบไปข้างหน้า</dd><dt>A S D</dt><dd>${SK.map(k=>k.n).join(' · ')}</dd><dt>Q E</dt><dd>ดื่มยาเลือด · ยามานา</dd><dt>F</dt><dd>เปิดหรือปิดเล่นออโต้</dd></dl>`)+`<p style="font-size:14.5px">เกมบันทึกเองในเบราว์เซอร์เครื่องนี้ ความคืบหน้าโหมดนี้แยกจากโหมดอื่น</p><button class="buy" id="reset" style="background:#c93a55;box-shadow:0 3px 0 #8a2238">เริ่มเล่นใหม่ตั้งแต่ต้น</button>`}
 $('#db').innerHTML=h;if(v==='help'&&window.BTNSIZE?.touch())$('#db').prepend(BTNSIZE.row());if(v==='help'&&window.KEYS){const d=document.createElement('div');d.className='bzr';d.append(KEYS.btn());if(BTNSIZE?.touch()){const b=KEYS.btn();b.textContent='ย้ายปุ่มบนจอ';b.onclick=e=>{e.stopPropagation();dlg.close();paused=true;KEYS.arrange(()=>{paused=false})};d.append(b)}$('#db').prepend(d)};if(!dlg.open)dlg.showModal();paused=true;Object.keys(key).forEach(k=>key[k]=0)}
$('#db').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.u){const i=+b.dataset.u,c=cost(i);if(S.gold>=c){S.gold-=c;S.up[i]++;if(i===1)P.hp+=60;snd('finish',.3,1.3)}}if(b.dataset.s){const i=+b.dataset.s;if(S.sp>0){S.sp--;S.sk[i]++;snd('cast',.4)}}
 if(b.id==='reset'){if(b.dataset.ok){S=fresh();P.hp=mhp();P.mp=mmp();P.x=260;P.y=700;P.s=0;P.rope=null;P.at=null;P.vx=P.vy=0;boss=null;mons=[];drops=[];shots=[];fill();save();ui();$('#quest').hidden=false;dlg.close()}else{b.dataset.ok=1;b.textContent='กดอีกครั้งเพื่อลบข้อมูลเดิม'}return}
 ui();save();panel(view)}
dlg.addEventListener('close',()=>{paused=!run||GG.isOpen});$('#dx').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
GG.purse={get:()=>Math.floor(S.gold),add(n){S.gold=Math.max(0,S.gold+n);save()}}
const openGear=()=>{save();paused=true;Object.keys(key).forEach(k=>key[k]=0);GG.open(0,{snd:n=>snd(n==='finish'?'finish':'ui',.35),base:()=>({atk:atk0(),hp:mhp0(),cr:crit0()*100,cd:180}),done(){const r=P.hp/mhp();GR=GG.stat(0);P.hp=Math.min(mhp(),r*mhp());paused=!run;ui()}})};$('#tGear').onclick=openGear
$('#tChar').onclick=()=>panel('char');$('#tSkill').onclick=()=>panel('skill');$('#menu').onclick=()=>panel('help');$('#go').onclick=startBoss
$('#snd').onclick=()=>{mute=!mute;$('#snd').classList.toggle('off',mute);bgm()}
const leave=()=>{save();$('#bgm').pause();parent.postMessage('garden:exit',location.origin)};if(parent===window)$('#exit').hidden=true;else{$('#exit').onclick=leave;$('#leave').onclick=leave}
const setAuto=v=>{auto=v;plan=null;T=null;Object.keys(key).forEach(k=>key[k]=0);$('#auto').classList.toggle('on',v);$('#auto').setAttribute('aria-pressed',v);txt('#auto span',v?'ออโต้ เปิด':'เล่นออโต้')};$('#auto').onclick=()=>setAuto(!auto)
const KM={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',Space:'j',KeyZ:'a'}
addEventListener('keydown',e=>{if(!run||dlg.open||GG.isOpen||e.ctrlKey||e.metaKey)return;const k=KM[e.code];if(k){e.preventDefault();if(auto)setAuto(false);if(!key[k]){key[k]=1;if(k==='j')jump();if(k==='a')attack()}return}if(e.repeat)return
 const i={KeyA:0,KeyS:1,KeyD:2,Digit1:0,Digit2:1,Digit3:2}[e.code];if(i>=0)skill(i);if(e.code==='KeyX'){man();slide()}if(e.code==='KeyQ')potion(0);if(e.code==='KeyE')potion(1);if(e.code==='KeyF')setAuto(!auto)})
addEventListener('keyup',e=>{const k=KM[e.code];if(k)key[k]=0})
addEventListener('blur',()=>{if(!auto)Object.keys(key).forEach(k=>key[k]=0)})
const hold=(s,dn,up)=>{const e=$(s);e.addEventListener('pointerdown',v=>{v.preventDefault();try{e.setPointerCapture(v.pointerId)}catch(x){}e.classList.add('dn');dn()});for(const t of['pointerup','pointercancel','lostpointercapture'])e.addEventListener(t,()=>{e.classList.remove('dn');up&&up()})}
const man=()=>{if(auto)setAuto(false)}
hold('#jump',()=>{man();key.j=1;jump()},()=>key.j=0);hold('#slide',()=>{man();slide()});hold('#hit',()=>{man();key.a=1;attack()},()=>key.a=0);[0,1,2].forEach(i=>hold('#s'+(i+1),()=>skill(i)));hold('#p1',()=>potion(0));hold('#p2',()=>potion(1))
const pad=$('#pad'),nub=$('#pad i');let pid=null
const pm=e=>{if(e.pointerId!==pid)return;const r=pad.getBoundingClientRect(),R=r.width/2;let x=(e.clientX-r.left-R)/R,y=(e.clientY-r.top-R)/R;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}{const n=pad.offsetWidth*.275;nub.style.transform=`translate(${x*n}px,${y*n}px)`};key.l=x<-.28?1:0;key.r=x>.28?1:0;key.u=y<-.5?1:0;key.d=y>.5?1:0}
pad.addEventListener('pointerdown',e=>{man();pid=e.pointerId;try{pad.setPointerCapture(pid)}catch(x){}pm(e)});pad.addEventListener('pointermove',pm);for(const t of['pointerup','pointercancel'])pad.addEventListener(t,()=>{pid=null;nub.style.transform='';if(!auto)key.l=key.r=key.u=key.d=0})
const touch=()=>{document.documentElement.classList.add('touch');$('#hint').textContent='วงกลมซ้ายเดิน · ปุ่มขวาโจมตี กระโดด และสไลด์'}
$('#hint').textContent='← → เดิน · Space กระโดด · Z โจมตี · X สไลด์ · A S D สกิล · F ออโต้';if(matchMedia('(pointer:coarse)').matches)touch();else addEventListener('touchstart',touch,{once:true})
document.addEventListener('contextmenu',e=>e.preventDefault())
document.addEventListener('visibilitychange',()=>{bgm2();last=performance.now()});const bgm2=()=>{if(run)bgm()}
for(const s of['#me','#stage','#top','#mid','#pots','#act','#log','#exp'])$(s).style.visibility='hidden'
$('#play').onclick=()=>{audio();run=true;paused=false;$('#start').remove();for(const s of['#me','#stage','#top','#mid','#pots','#act','#log','#exp'])$(s).style.visibility='';msg('สวนเวลาลอยฟ้า','ด่าน '+(S.stage+1)+' · '+stg()[0]);ui()}
let last=0,acc=0,ut=0,sv=0
function boot(){fill();P.y=groundY(P.x);cam.x=clamp(P.x-VW/2,0,W);cam.y=camB();last=performance.now();requestAnimationFrame(loop)}
function loop(n){requestAnimationFrame(loop);let dt=Math.min(.1,(n-last)/1000);last=n;if(document.hidden)return
 if(!paused){if(stop>0)stop-=dt;else{acc+=dt;while(acc>=1/60){update(1/60);acc-=1/60}}ut+=dt;if(ut>.1){ut=0;ui()}sv+=dt;if(sv>5){sv=0;save()}}else if(!run){time+=dt;P.t+=dt;mons.forEach(m=>mob(m,dt))}
 draw()}
window.HF={P,S:()=>S,key,update,jump,skill,attack,startBoss,setAuto,draw,ui,edges,surf,set:o=>Object.assign(S,o),get boss(){return boss},get mons(){return mons},plan:()=>plan,T:()=>T}
window.MMO_={mode:'adv',sheet:()=>IM.k,hero:()=>0,lv:()=>S.lv,nick:()=>'Kiran',sub:()=>'พลัง '+fmt(power()),name:()=>'Kiran',base:()=>({atk:atk0(),hp:mhp0(),cr:crit0()*100,cd:180}),live:()=>run&&!dlg.open&&!GG.isOpen,snd:n=>snd(n==='finish'?'finish':'ui',.35),cards(){GG.next='card';openGear()},menu:()=>panel('help'),prog:()=>[S.exp,GG.need(S.lv)],
 apply(){const r=P.hp/mhp();GR=GG.stat(0);P.hp=Math.min(mhp(),r*mhp());ui()},skills:()=>SK.map((k,i)=>({n:k.n,k:'ASD'[i],c:'Lv.'+S.sk[i]+' · '+k.mp+' MP',d:k.d,ic:document.querySelector('#s'+(i+1)+' .ki').outerHTML})),title:()=>['ด่าน '+(S.stage+1)+' '+stg()[0],'ผจญภัยเดี่ยว'],
 mini(g,w,h){const a=w/W,b=h/(H+40);g.fillStyle='#7d6bb0';for(const q of surf)if(q.w)g.fillRect(q.x*a,sy(surf.indexOf(q),q.x+q.w/2)*b,q.w*a,5);g.fillStyle='#ff8c9e';for(const m of mons)g.fillRect(m.x*a-3,m.y*b-9,7,7);if(boss){g.fillStyle='#ff4d5e';g.fillRect(boss.x*a-7,boss.y*b-16,14,14)}g.fillStyle='#ffe27a';g.beginPath();g.arc(P.x*a,P.y*b-7,7,0,7);g.fill()}}
new MutationObserver(l=>l.forEach(m=>m.addedNodes.forEach(n=>window.MMO?.log(/EXP/.test(n.textContent)?'x':/ได้/.test(n.textContent)?'i':'s',n.textContent)))).observe($('#log'),{childList:true})
}
