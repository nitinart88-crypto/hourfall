// อุปกรณ์และค่าสถานะสวนกาลเวลา · แยกจาก Story ทั้งหมด · มีผลในผจญภัยเดี่ยวและร่วมทีม ไม่มีผลใน PvP
// เก็บในเครื่อง: hf-garden-gear = {v, id, dust, wear:{ฮีโร่:[8 ช่อง]}, ap:{ฮีโร่:[STR,AGI,VIT,INT,DEX,LUK]},
//   items:[{id, k ชนิด, t ขั้น, lv ตีบวก, op:[[ค่าสถานะ,จำนวน]], p:{g เกรด, l:[[ค่า,จำนวน]×3]}, n ของใหม่}]}
const GG=(()=>{
const KEY='hf-garden-gear',SOLO='hourfall-platform-v1',MAX=120,LV=10
const TIER=['ทองแดง','จันทรา','ออบซิเดียน'],TC=['#e09a62','#8fc7ff','#ff6b7d']
const SLOT=['อาวุธ','หมวก','ชุดเกราะ','เสื้อ','สร้อย','ประดับซ้าย','ประดับขวา','รองเท้า']
const GR=['แรร์','เอพิก','ยูนีค','เลเจนดารี'],GC=['#7cc0ff','#cf98ff','#ffcf4f','#86ff8f']
// ค่าสถานะทั้งหมด: n ชื่อ · u หน่วย · cap เพดานรวม · f ออปชันแฝงตามเกรด (ไม่มี = ไม่ออกในออปชันแฝง)
const ST={str:{n:'STR',u:'',cap:2000},agi:{n:'AGI',u:'',cap:2000},vit:{n:'VIT',u:'',cap:2000},int:{n:'INT',u:'',cap:2000},dex:{n:'DEX',u:'',cap:2000},luk:{n:'LUK',u:'',cap:2000},
 strp:{n:'STR',u:'%',cap:150,f:[3,6,9,12]},agip:{n:'AGI',u:'%',cap:150,f:[3,6,9,12]},vitp:{n:'VIT',u:'%',cap:150,f:[3,6,9,12]},dexp:{n:'DEX',u:'%',cap:150,f:[3,6,9,12]},intp:{n:'INT',u:'%',cap:150,f:[3,6,9,12]},lukp:{n:'LUK',u:'%',cap:150,f:[3,6,9,12]},all:{n:'ค่าหลักทุกอย่าง',u:'%',cap:120,f:[2,4,6,9]},
 atk:{n:'พลังโจมตี',u:'%',cap:120,f:[3,6,9,12]},fd:{n:'ดาเมจสุดท้าย',u:'%',cap:40,f:[1,2,3,5]},boss:{n:'ดาเมจบอส',u:'%',cap:200,f:[8,15,25,35]},mob:{n:'ดาเมจมอนสเตอร์',u:'%',cap:120,f:[4,7,10,15]},ied:{n:'เจาะเกราะบอส',u:'%',cap:100,f:[8,15,25,35]},
 cr:{n:'คริติคอล',u:'%',cap:60,f:[2,4,6,9]},cd:{n:'คริดาเมจ',u:'%',cap:200,f:[4,8,12,18]},hf:{n:'HP',u:'',cap:4500},hp:{n:'HP',u:'%',cap:120,f:[3,6,9,12]},def:{n:'DEF',u:'',cap:400},dr:{n:'ลดดาเมจ',u:'%',cap:40,f:[1,1.5,2.5,4]},ls:{n:'ดูดเลือด',u:'%',cap:6,f:[.3,.5,.8,1.2]},
 exp:{n:'EXP',u:'%',cap:100,f:[4,7,10,15]},gold:{n:'ทอง',u:'%',cap:150,f:[6,10,15,22]},drop:{n:'โอกาสดรอป',u:'%',cap:150,f:[5,9,14,20]},sp:{n:'SP สูงสุด',u:'',cap:200,f:[4,8,12,18]},
 as:{n:'ความเร็วโจมตี',u:'%',cap:35},mv:{n:'ความเร็วเดิน',u:'%',cap:20},ev:{n:'หลบหลีก',u:'%',cap:20},spr:{n:'ฟื้น SP',u:'%',cap:150}},SK=Object.keys(ST),MA=['str','agi','vit','int','dex','luk']
// ค่าหลักแต่ละตัวให้อะไรกับทุกฮีโร่ ต่อ 1 แต้ม · ฮีโร่ที่ใช้ค่านั้นเป็นค่าหลัก (★) ได้พลังโจมตีเพิ่มอีกก้อนใน calc
const GIVE=[[['pw',.05],['mob',.02]],[['as',.03],['mv',.015],['ev',.015]],[['hf',3],['def',.22]],[['sp',.1],['spr',.12]],[['cd',.05],['ied',.03]],[['cr',.025],['drop',.04],['gold',.04]]]
const SAY=['พลังโจมตี · ตีมอนฯ แรง','ตีเร็ว · เดินเร็ว · หลบหลีก','HP · DEF','SP สูงสุด · ฟื้น SP','คริดาเมจ · เจาะเกราะบอส','คริติคอล · ดรอป · ทอง']
const INTS=new Set([...MA,'hf','def','sp'])
// ค่าบวกตรงบนไอเทม ต่อขั้น
const FLAT={str:[6,12,20],agi:[6,12,20],vit:[6,12,20],int:[6,12,20],dex:[6,12,20],luk:[6,12,20],hf:[35,65,110],def:[6,11,18]},FK=Object.keys(FLAT)
// ออปชันแฝงที่ออกได้ตามช่อง
const PM=['strp','agip','vitp','intp','dexp','lukp','all'],PW=[...PM,'atk','boss','ied','fd','mob','cr'],PA=[...PM,'hp','dr','ls','mob'],PC=[...PM,'cr','cd','exp','gold','drop','atk','sp']
// ชนิด: n ชื่อ · s ช่องที่ใส่ได้ · m ค่าหลัก · v จำนวนต่อขั้น · P กลุ่มออปชันแฝง
const K=[{n:'ดาบนาฬิกา',s:[0],m:'atk',v:[8,14,22],P:PW},{n:'หมวกอัศวิน',s:[1],m:'def',v:[12,20,32],P:PA},{n:'เกราะอัศวิน',s:[2],m:'def',v:[18,32,50],P:PA},{n:'เสื้อกั๊ก',s:[3],m:'hp',v:[6,10,16],P:PA},{n:'รองเท้าปีก',s:[7],m:'dr',v:[2,3,5],P:[...PA,'exp','drop']},{n:'สร้อยหัวใจเวลา',s:[4],m:'hf',v:[100,180,300],P:PC},{n:'แหวนทับทิม',s:[5,6],m:'cr',v:[3,5,8],P:PC},{n:'แหวนดารา',s:[5,6],m:'cd',v:[10,18,28],P:PC}]
// โบนัสครบเซต (ขั้นเดียวกัน 3 / 5 / 8 ชิ้น)
const SET=[[['hp',4],['atk',4],['fd',3]],[['hp',7],['boss',12],['fd',6]],[['hp',10],['boss',20],['fd',10]]],SN=[3,5,8]
const N='Kiran Mava Oren Lumi Tev Veyra Bron Nima Roux Sile Ashen Tala Pico Senna Voss'.split(' ')
// ค่าหลัก/ค่ารองของแต่ละตัว (0 STR 1 AGI 2 VIT 3 INT 4 DEX 5 LUK)
const MS=[[1,5],[0,2],[3,4],[3,2],[1,4],[3,5],[0,2],[3,4],[5,1],[3,5],[0,4],[0,2],[4,1],[3,2],[3,1]],BASE=[20,5,5]
const r1=v=>Math.round(v*10)/10,R=n=>Math.random()*n|0
let D=null
const okL=l=>Array.isArray(l)&&l.every(o=>Array.isArray(o)&&ST[o[0]]&&Number.isFinite(o[1])),okI=t=>t&&Number.isInteger(t.id)&&K[t.k]&&t.t>=0&&t.t<3&&okL(t.op)
function load(){let d=null;try{d=JSON.parse(localStorage.getItem(KEY))}catch(e){}
 D={v:3,id:1,dust:0,items:[],wear:{},ap:{}};if(d&&Array.isArray(d.items)){D.items=d.items.filter(okI).slice(0,400);D.dust=Math.max(0,d.dust|0);for(const t of D.items){t.lv=Math.max(0,Math.min(LV,t.lv|0));if(!t.p||!(t.p.g>=0&&t.p.g<4)||!okL(t.p.l))t.p=roll(t.k,0)}D.id=Math.max(d.id|0,1,...D.items.map(t=>t.id+1));const used=new Set;for(let h=0;h<15;h++){if(Array.isArray(d.wear?.[h]))D.wear[h]=SLOT.map((_,s)=>{const t=by(d.wear[h][s]);if(!t||used.has(t.id)||!K[t.k].s.includes(s))return 0;used.add(t.id);return t.id});if(d.v>=3&&Array.isArray(d.ap?.[h]))D.ap[h]=MA.map((_,i)=>Math.max(0,d.ap[h][i]|0))}
  // เซฟเก่ามี 4 ค่า: คืนแต้มทั้งหมดให้ลงใหม่
  if(!(d.v>=3)){if(Object.values(d.ap||{}).some(a=>Array.isArray(a)&&a.some(x=>x>0)))D.back=1;save()}else if(d.back)D.back=1}
 else{const a=make(0,0);D.wear[0]=[a.id,0,0,0,0,0,0,0];a.n=0;save()}}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}}
const by=id=>id?D.items.find(t=>t.id===id)||null:null,wear=h=>D.wear[h]??=[0,0,0,0,0,0,0,0]
const who=id=>{for(const h in D.wear)if(D.wear[h].includes(id))return+h;return-1}
// ---- เลเวลสวน: ใช้เลเวลเดียวกับผจญภัยเดี่ยว ทุกฮีโร่ได้ 5 แต้มต่อเลเวลไปลงเองแยกกัน ----
const solo=()=>{try{const o=JSON.parse(localStorage.getItem(SOLO));return o&&o.up?o:null}catch(e){return null}},level=()=>Math.max(1,Math.min(300,solo()?.lv|0||1))
const ap=h=>D.ap[h]??=[0,0,0,0,0,0],apMax=()=>level()*5,apLeft=h=>Math.max(0,apMax()-ap(h).reduce((a,b)=>a+b,0))
// EXP ที่มอนสเตอร์เลเวล L ให้ และ EXP ที่ต้องใช้ขึ้นเลเวล (เล่นถึง 150 ได้จริง)
const mexp=l=>8+2*l+.06*l*l,need=l=>Math.round((6+2.6*l+.03*l*l)*mexp(l))
function exp(n){const o=solo()||{lv:1,exp:0,gold:0,gem:0,stage:0,kills:0,up:[0,0,0],sk:[1,1,1],sp:0,p:[10,10],q:0,qk:0,won:0};let up=0;o.exp+=Math.round(n);while(o.lv<300&&o.exp>=need(o.lv)){o.exp-=need(o.lv);o.lv++;o.sp++;up++}try{localStorage.setItem(SOLO,JSON.stringify(o))}catch(e){}return up?o.lv:0}
// ---- ไอเทม ----
const val=(s,v)=>INTS.has(s)?Math.round(v):r1(v)
function roll(k,g){const P=K[k].P,l=[];for(let i=0;i<3;i++){const q=i&&Math.random()<.7?Math.max(0,g-1):g,s=P[R(P.length)];l.push([s,ST[s].f[q]])}return{g,l}}
const DG=[88,10,1.8,.2];function make(k,t,g){if(g===undefined){let r=Math.random()*100;g=0;while(g<3&&(r-=DG[g])>=0)g++}
 const it={id:D.id++,k,t,lv:0,op:[],p:roll(k,g),n:1},P=FK.filter(s=>s!==K[k].m);for(let i=0;i<=t+1;i++){const s=P.splice(R(P.length),1)[0];it.op.push([s,val(s,FLAT[s][t]*(.8+Math.random()*.4))])}D.items.push(it);return it}
const main=(t,lv=t.lv)=>val(K[t.k].m,K[t.k].v[t.t]*(1+.05*lv)),flat=t=>t.op.map(([s,v])=>[s,val(s,v*(1+.05*t.lv))])
const lines=t=>[[K[t.k].m,main(t)],...flat(t),...t.p.l]
const name=t=>K[t.k].n+TIER[t.t],fv=(s,v)=>(v>0?'+':'')+v+ST[s].u
const sets=ids=>{const c=[0,0,0];for(const id of ids){const t=by(id);if(t)c[t.t]++}return c}
// รวมทุกแหล่งเป็นค่าสถานะ แล้วแปลงค่าหลักเป็นค่าต่อสู้
function calc(h,ids,a=ap(h)){const o={};for(const s of SK)o[s]=0;for(const id of ids){const t=by(id);if(t)for(const[s,v]of lines(t))o[s]+=v}
 sets(ids).forEach((c,t)=>SN.forEach((n,i)=>{if(c>=n)o[SET[t][i][0]]+=SET[t][i][1]}))
 const[m,q]=MS[h],lim=apMax();let left=lim;const x=MA.map((s,i)=>{const p=Math.min(left,a[i]);left-=p;return Math.round((BASE[i===m?0:1]+p+o[s])*(1+(o[s+'p']+o.all)/100))})
 MA.forEach((s,i)=>o[s]=x[i]);let ex=0;x.forEach((v,i)=>{const n=v-(i===m?20:5);for(const[s,k]of GIVE[i])if(s==='pw')ex+=n*k/100;else o[s]+=n*k})
 const pw=1+(4*(x[m]-20)+(x[q]-5))/1500+ex;o.raw=o.atk;o.atk=((1+Math.min(ST.atk.cap,o.atk)/100)*pw*(1+Math.min(ST.fd.cap,o.fd)/100)-1)*100
 for(const s of SK)if(s!=='atk'&&!MA.includes(s))o[s]=Math.max(0,val(s,Math.min(ST[s].cap,o[s])));o.atk=r1(Math.max(0,Math.min(600,o.atk)));return o}
const stat=h=>calc(h,wear(h))
// ดาเมจที่เหลือหลังหัก DEF และลดดาเมจ · ดาเมจที่ทำใส่บอส/มอนสเตอร์ (บอสมีเกราะ 25% ปรับฐานให้คนไม่มีของได้ดาเมจเท่าเดิม)
const cut=g=>g?300/(300+g.def)*(1-g.dr/100):1,hit=(g,boss)=>!g?1:boss?(1+g.boss/100)*(1-.25*(1-g.ied/100))/.75:1+g.mob/100
// ค่าที่ส่งให้เจ้าของห้อง (เฉพาะที่มีผลในศึก)
const PK={atk:600,def:400,dr:40,cr:60,cd:200,hp:120,hf:4500,boss:200,mob:120,ied:100,ls:6,as:35,mv:20,ev:20},PN=Object.keys(PK)
const pack=h=>{load();const g=stat(h);return PN.map(s=>g[s])}
const read=a=>{if(!Array.isArray(a)||a.length!==PN.length)return null;const o={};PN.forEach((s,i)=>{const v=+a[i];o[s]=v>0?Math.min(PK[s],v):0});return o}
// ---- ดรอป ----  p ความคืบหน้า 0-1 ของโหมดนั้น
const ODDS=[[100,0,0],[70,30,0],[35,60,5],[10,65,25]]
function drop(p,boss){load();const o=ODDS[Math.min(3,(p*3.99|0)+(boss?1:0))];let r=Math.random()*100,t=0;while(t<2&&(r-=o[t])>=0)t++;const got=make(R(K.length),t);let full=false;if(D.items.length>MAX){full=true;D.items.pop();D.dust+=[3,8,20][t]}save();toast(got,full);return got}
const dust=n=>{load();D.dust+=n;save()}
function toast(t,full){const e=document.createElement('div');e.className='ggT';e.setAttribute('role','status');e.innerHTML=`<i class="ggi" style="${pos(t)}"></i><span><b style="color:${TC[t.t]}">${name(t)}</b><span style="color:${GC[t.p.g]}">${GR[t.p.g]}</span> · ${full?'กระเป๋าเต็ม แปลงเป็นผงเวลาแล้ว':ST[K[t.k].m].n+' '+fv(K[t.k].m,main(t))}</span>`;document.querySelectorAll('.ggT').forEach(x=>x.remove());document.body.append(e);setTimeout(()=>e.remove(),3400)}
const cost=t=>(t.lv+1)*[2,4,8][t.t],scrap=t=>{let c=[3,8,20][t.t]+[0,5,20,60][t.p.g];for(let i=0;i<t.lv;i++)c+=Math.floor((i+1)*[2,4,8][t.t]/2);return c}
// สุ่มออปชันแฝงใหม่: มีโอกาสเลื่อนเกรด ไม่มีทางตกเกรด
const RC=[6,12,24,40],UPG=[10,4,1.2,0]
function reroll(t){const g=t.p.g,up=Math.random()*100<UPG[g];t.p=roll(t.k,g+(up?1:0));return up}
const pos=t=>`--c:${t.k};--r:${t.t}`
// ---- หน้าจอ ----
let el=null,h=0,sl=0,sel=0,tab='item',arm='',opt={},said=''
const css=`.ggT{position:fixed;left:50%;top:15%;transform:translateX(-50%);z-index:95;display:flex;align-items:center;gap:12px;padding:8px 20px 8px 10px;border:3px solid #f0b030;outline:3px solid #1b1436;background:#261c4af2;color:#fff;font:500 16px/1.35 Mitr,sans-serif;pointer-events:none;animation:ggin .3s}.ggT b{display:block;font-size:18px}.ggT .ggi{--z:52px;position:relative;flex:none}@keyframes ggin{from{opacity:0;transform:translate(-50%,16px)}}
.ggi{display:block;width:var(--z);height:var(--z);background:url(gear/items.webp?v=1) calc(var(--c)*-1*var(--z)) calc(var(--r)*-1*var(--z))/calc(var(--z)*8) calc(var(--z)*3)}
#gg{position:fixed;inset:0;z-index:80;overflow:hidden;background:#1b1436;color:#fff;font:500 22px/1.35 Mitr,sans-serif}#gg *{box-sizing:border-box;margin:0}#gg button{font:inherit;color:inherit;background:none;padding:0;cursor:pointer}#gg button:focus-visible{outline:4px solid #fff;outline-offset:2px}
#gg .bg{position:absolute;inset:-2px;background:url(gear/bg.png) center/cover;image-rendering:pixelated;filter:brightness(.62)}#gg .w{position:absolute;left:50%;top:50%;width:1672px;height:941px;transform-origin:0 0}
#gg .gf{position:absolute;border:28px solid;border-image:url(gear/panel.png) 7 fill/28px;image-rendering:pixelated;pointer-events:none}
#gg .gsl{position:absolute;width:132px;height:132px;border:20px solid;border-image:url(gear/slotg.png) 5 fill/20px;image-rendering:pixelated}#gg .gsl.on{border-image-source:url(gear/sloton.png)}#gg .gsl.no{border-image-source:url(gear/slot.png)}
#gg .gsl .ggi{--z:108px;position:absolute;inset:-8px;image-rendering:auto}#gg .gsl.no .ggi{opacity:.16;filter:grayscale(1)}#gg .gsl em{position:absolute;right:-13px;bottom:-15px;font:600 21px Mitr;color:#ffe27a}#gg .gsl u{position:absolute;left:-14px;top:-14px;width:18px;height:18px;background:#ff5f96;border:3px solid #1b1436}
#gg em,#gg .gnm{text-shadow:2px 0 #1b1436,-2px 0 #1b1436,0 2px #1b1436,0 -2px #1b1436}#gg .gnm{position:absolute;width:160px;text-align:center;font-weight:600;font-size:21px}
#gg .gst{position:absolute;left:230px;top:128px;width:540px;height:640px;background:url(gear/stage.webp?v=1) center bottom/540px auto}#gg .ghe{position:absolute;left:244px;top:180px;width:512px;height:512px;background:url(gear/heroes.webp?v=1) 0 calc(var(--h)*-512px)/3072px auto;image-rendering:pixelated;animation:ggid 1s steps(6) infinite}@keyframes ggid{to{background-position-x:-3072px}}
#gg .gsd{position:absolute;left:385px;top:652px;width:230px;height:20px;background:#1b143677;clip-path:polygon(8% 0,92% 0,92% 20%,100% 20%,100% 80%,92% 80%,92% 100%,8% 100%,8% 80%,0 80%,0 20%,8% 20%)}
#gg .y{color:#ffe27a;font-weight:600}#gg .g{color:#8dff9a}#gg .bad{color:#ff9fb8}#gg .c{color:#cfc4f5}
#gg .r{display:flex;justify-content:space-between;padding:6px 2px;border-bottom:4px solid #3d2f70;font-size:22px}#gg .r b{font-weight:600}
#gg .b{border:20px solid;border-image:url(gear/btn.png) 5 fill/20px;image-rendering:pixelated;height:70px;font-weight:600;font-size:25px;color:#4a1f00;line-height:30px;white-space:nowrap}#gg .b.t{filter:hue-rotate(125deg) saturate(.8)}#gg .b.p{filter:hue-rotate(230deg) saturate(.75) brightness(1.1)}#gg .b[disabled]{filter:grayscale(1) brightness(.75);cursor:default}#gg .gbs{position:absolute;left:1036px;top:700px;width:580px;display:flex;gap:14px}#gg .gbs .b{flex:1}
#gg .gtb{position:absolute;left:1036px;top:292px;display:flex;gap:10px}#gg .pt{border:4px solid var(--g);background:#1e153e;padding:10px 16px;margin-bottom:10px}#gg .pt b{color:var(--g);font-weight:600}#gg .pt p{font-size:22px;line-height:1.45}#gg .s2{display:grid;grid-template-columns:1fr 1fr;column-gap:26px}#gg .s2 .r{font-size:18.5px;padding:4px 2px;border-bottom-width:3px}#gg .ap{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:8px}#gg .ap div{border:4px solid #6a57a5;background:#2f2360;text-align:center;padding:4px 0 6px;font-size:19px}#gg .ap .m{border-color:#ffe27a}#gg .ap b{font-size:25px;font-weight:600;margin-left:9px;color:#ffe27a}#gg .ap small{display:block;font-size:15px;line-height:1.25;color:#cfc4f5;padding:0 2px 5px;white-space:nowrap}#gg .ap button{width:58px;margin:0 3px;height:40px;background:#ffa02c;color:#4a1f00;border:3px solid #1b1436;font-weight:600;font-size:24px;line-height:30px}#gg .ap button[disabled]{background:#5a4d85;color:#9a8fc4}
#gg .gtb button{padding:6px 18px;border:4px solid #6a57a5;background:#2f2360;font-weight:600;font-size:21px}#gg .gtb .on{border-color:#ffe27a;background:#5a3a90;color:#ffe27a}
#gg .gbx{position:absolute;left:1036px;top:356px;width:588px;height:330px;overflow:auto;scrollbar-width:thin;scrollbar-color:#8a74d0 #2a2050}#gg .ggr{display:grid;grid-template-columns:repeat(5,104px);gap:12px}#gg .ggr .gsl{position:relative;width:104px;height:104px;border-width:16px;border-image-width:16px}#gg .ggr .ggi{--z:84px;inset:-6px}#gg .ggr em{font-size:18px;right:-11px;bottom:-13px}#gg .ggr s{position:absolute;left:-12px;bottom:-12px;width:38px;height:38px;border:3px solid #1b1436;background:#4a3a86 url(gear/heroes.webp?v=1) -20px calc(var(--h)*-64px - 1px)/384px auto;image-rendering:pixelated}
#gg .ghl{position:absolute;left:44px;top:824px;display:flex;gap:18.6px}#gg .ghc{width:88px;height:88px;border:16px solid;border-image:url(gear/slot.png) 5 fill/16px;image-rendering:pixelated;position:relative;flex:none}#gg .ghc.on{border-image-source:url(gear/sloton.png)}#gg .ghc i{position:absolute;inset:-12px;overflow:hidden;background:url(gear/heroes.webp?v=1) -28px calc(var(--h)*-128px - 28px)/768px auto}
#gg .ggr q{position:absolute;right:-12px;top:-12px;width:16px;height:16px;border:3px solid #1b1436}#gg .ggr q::before,#gg .ggr q::after{content:none}#gg .dt{font-style:normal;background:#ff5f96;color:#fff;padding:0 9px}#gg .gpw{position:absolute;left:236px;top:132px;width:528px;text-align:center;padding:4px 0 6px;background:#1b1436c4;font-size:23px}#gg .gpw b{font-weight:600;color:#ffe27a;font-size:27px}#gg .gpw b.g{color:#8dff9a}#gg .gpw b.bad{color:#ff9fb8}
/* จอมือถือ: ตัวหนังสือใหญ่ขึ้น รายการเลื่อนได้ */#gg.sm .s2{display:block}#gg.sm .s2 .r{font-size:27px;padding:6px 2px}#gg.sm .pt b,#gg.sm .pt p{font-size:28px}#gg.sm .gbx .c,#gg.sm .gbx p:not(.pt p){font-size:24px!important}#gg.sm .gtb button{font-size:26px;padding:5px 14px}#gg.sm .b{font-size:30px}#gg.sm .ap div{font-size:25px}#gg.sm .ap b{font-size:29px}#gg.sm .gnm{font-size:25px}#gg.sm .ap small{font-size:20px;white-space:normal;min-height:50px}#gg.sm .ap button{width:76px;height:52px}#gg.sm .ggr{grid-template-columns:repeat(4,128px)}#gg.sm .ggr .gsl{width:128px;height:128px}#gg.sm .ggr .ggi{--z:108px}
#gg .gdu{position:absolute;right:20px;top:14px;height:74px;display:flex;align-items:center;gap:12px;padding:0 22px;border:5px solid #f0b030;outline:4px solid #1b1436;background:#261c4a;font-size:24px}
@media(prefers-reduced-motion:reduce){#gg .ghe{animation:none}}`
const fit=()=>{const w=el?.querySelector('.w');if(!w)return;const s=Math.min(innerWidth/1672,innerHeight/941);w.style.transform=`scale(${s}) translate(-50%,-50%)`;el.classList.toggle('sm',s<.55)}
const D7='<svg width="26" height="30" viewBox="0 0 9 10" shape-rendering="crispEdges"><path d="M1 0h7v1H1zM1 9h7v1H1zM2 1h5v2H6v1H5v2h1v1h1v2H2V7h1V6h1V4H3V3H2z" fill="#ffd45c"/><path d="M3 2h3v1H5v1H4V3H3zM4 6h1v1h1v1H3V7h1z" fill="#7ff0e0"/></svg>'
function open(hero=0,o={}){load();opt=o;h=hero;sl=0;sel=0;tab='item';arm=said='';if(!document.getElementById('ggcss')){const s=document.createElement('style');s.id='ggcss';s.textContent=css;document.head.append(s)}
 if(!el){el=document.createElement('div');el.id='gg';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','อุปกรณ์สวนกาลเวลา');document.body.append(el);el.onclick=click}draw();fit();el.querySelector('[data-a=x]').focus({preventScroll:true})}
function close(){if(!el)return;el.remove();el=null;opt.done?.()}
addEventListener('resize',fit);addEventListener('keydown',e=>{if(el){if(e.key==='Escape')close();e.stopImmediatePropagation()}},true)
const icon=(t,cls='',at='',st='')=>`<button class="gsl ${cls}" ${at} style="${st}" aria-label="${t?name(t)+(t.lv?' +'+t.lv:''):'ช่องว่าง'}">${t?`<i class="ggi" style="${pos(t)}"></i>${t.lv?`<em>+${t.lv}</em>`:''}${t.n?'<u></u>':''}`:''}</button>`
const GH=[0,1,2,3,5,6,7,4]
function pow(h,g){const B=opt.base?.(h)||{atk:100,hp:1000,cr:12,cd:150},c=Math.min(100,B.cr+g.cr)/100,A=B.atk*(1+g.atk/100)*(1+c*(B.cd+g.cd-100)/100)*(hit(g,1)+hit(g,0))/2;return Math.round(A*18*(1+g.as/200)+(B.hp*(1+g.hp/100)+g.hf)/cut(g)/(1-g.ev/100)*1.2)}
const F=n=>n.toLocaleString('en-US')
function draw(){const W=wear(h),cur=by(W[sl]),pick=by(sel),it=pick||cur,now=stat(h),A=ap(h),left=apLeft(h),mi=MS[h];let alt=null
 if(pick&&pick!==cur&&who(pick.id)!==h){const w=[...W];w[sl]=pick.id;alt=calc(h,w)}
 const slots=SLOT.map((n,i)=>{const t=by(W[i]),x=i<4?62:806,y=124+(i%4)*164;return(t?icon(t,i===sl?'on':'',`data-s="${i}"`,`left:${x}px;top:${y}px`):`<button class="gsl no ${i===sl?'on':''}" data-s="${i}" aria-label="${n} ว่าง" style="left:${x}px;top:${y}px"><i class="ggi" style="--c:${GH[i]};--r:1"></i></button>`)+`<div class="gnm" style="left:${x-14}px;top:${y+130}px${t?';color:'+GC[t.p.g]:''}">${n}</div>`}).join('')
 const P0=pow(h,now),P1=alt?pow(h,alt):0
 const hd=it?`<div style="display:flex;gap:22px;align-items:center">${icon({...it,n:0},'on','tabindex="-1"','position:relative;flex:none')}<div style="min-width:0"><b class="y" style="font-size:27px;color:${TC[it.t]}">${name(it)}${it.lv?' +'+it.lv:''}</b><p style="font-size:20px;line-height:1.4">${[[K[it.k].m,main(it)],...flat(it)].map(([s,v],i)=>`<span style="white-space:nowrap;margin-right:12px${i?';color:#cfc4f5':''}">${ST[s].n} <span class="g">${fv(s,v)}</span></span>`).join(' ')}</p></div></div>`:`<div style="height:132px;display:grid;align-content:center"><b class="y" style="font-size:28px">ช่อง${SLOT[sl]} ว่าง</b><p class="c">เปิดกระเป๋าแล้วเลือกชิ้นที่จะสวม</p></div>`
 const L=D.items.filter(t=>K[t.k].s.includes(sl)).sort((a,b)=>b.t-a.t||b.p.g-a.p.g||b.lv-a.lv||b.id-a.id)
 const B=opt.base?.(h)||{atk:100,hp:1000,cr:12,cd:150},row=(n,a,b,u='')=>`<div class="r"><span>${n}</span><b>${a}${u}${b!==undefined&&b!==a?` <span class="${b>a?'g':'bad'}">▸${b}${u}</span>`:''}</b></div>`
 const Q=g=>[['พลังโจมตี',Math.round(B.atk*(1+g.atk/100))],['HP',Math.round(B.hp*(1+g.hp/100)+g.hf)],['คริติคอล',r1(B.cr+g.cr),'%'],['คริดาเมจ',r1(B.cd+g.cd),'%'],['DEF',g.def],['ลดดาเมจรวม',r1((1-cut(g))*100),'%'],['ดาเมจบอส',g.boss,'%'],['เจาะเกราะบอส',g.ied,'%'],['ดาเมจมอนสเตอร์',g.mob,'%'],['ดาเมจสุดท้าย',g.fd,'%'],['ความเร็วโจมตี',g.as,'%'],['ความเร็วเดิน',g.mv,'%'],['หลบหลีก',g.ev,'%'],['ดูดเลือด',g.ls,'%'],['SP สูงสุด',100+g.sp],['ฟื้น SP',g.spr,'%'],['EXP',g.exp,'%'],['ทอง',g.gold,'%'],['โอกาสดรอป',g.drop,'%']],q0=Q(now),q1=alt?Q(alt):[]
 const sc=sets(W),sb=sc.map((c,t)=>c>=2?`<p style="font-size:18px;color:${TC[t]}">เซต${TIER[t]} ${c}/8 <span class="c">${SN.map((n,i)=>`<span style="${c>=n?'color:#8dff9a':'opacity:.6'}">${n} ชิ้น ${ST[SET[t][i][0]].n} ${fv(...SET[t][i])}</span>`).join(' · ')}</span></p>`:'').join('')
 const body=tab==='stat'?`${D.back?'<p class="g" style="font-size:19px;margin-bottom:8px">ระบบค่าสถานะใหม่ 6 ค่า · คืนแต้มเดิมให้ลงใหม่ทั้งหมดแล้ว</p>':''}<div class="ap">${MA.map((s,i)=>`<div class="${i===mi[0]?'m':''}">${ST[s].n}${i===mi[0]?' ★':i===mi[1]?' ☆':''}<b>${F(now[s])}${alt&&alt[s]!==now[s]?`<span class="${alt[s]>now[s]?'g':'bad'}" style="font-size:18px"> ▸${F(alt[s])}</span>`:''}</b><small>${SAY[i]}</small><button data-p="${i}" ${left?'':'disabled'} aria-label="เพิ่ม ${ST[s].n}">+1</button><button data-p="${i}" data-n="10" ${left?'':'disabled'} aria-label="เพิ่ม ${ST[s].n} 10">+10</button></div>`).join('')}</div><p class="c" style="font-size:17px;margin-bottom:8px">★ ค่าหลักของ ${N[h]} เพิ่มพลังโจมตีมากสุด · ☆ ค่ารอง</p><div class="s2">${q0.map((x,i)=>row(x[0],x[1],q1[i]?.[1],x[2])).join('')}</div>`
  :tab==='bag'?(L.length?`<div class="ggr">${L.map(t=>{const w=who(t.id);return icon(t,t===it?'on':'',`data-i="${t.id}"`).replace('</button>',`<q style="background:${GC[t.p.g]}"></q>${w>=0?`<s style="--h:${w}"></s>`:''}</button>`)}).join('')}</div>`:`<p class="c">ยังไม่มีของช่องนี้ · ดรอปจากมอนสเตอร์และบอสในสวน</p>`)
  :it?`<div class="pt" style="--g:${GC[it.p.g]}"><b>ออปชันแฝง · ${GR[it.p.g]}</b>${it.p.l.map(([s,v])=>`<p>${ST[s].n} <span class="g">${fv(s,v)}</span></p>`).join('')}</div>${said?`<p class="g" style="font-size:19px">${said}</p>`:it.p.g<3?`<p class="c" style="font-size:18px">สุ่มใหม่มีโอกาสเลื่อนเป็น${GR[it.p.g+1]} ${UPG[it.p.g]}% · เกรดไม่มีวันตก</p>`:''}${sb}`:`<p class="c">ช่องนี้ยังไม่มีของ</p>${sb}`
 const w=it?who(it.id):-1,on=it&&W[sl]===it.id,c=it?cost(it):0,rc=it?RC[it.p.g]:0,st=el.querySelector('.gbx')?.scrollTop||0,ot=el.dataset.t
 const bt=tab==='stat'?`<button class="b" data-a="auto" ${left?'':'disabled'}>ลงแต้มที่ ${ST[MA[mi[0]]].n}</button><button class="b p" data-a="zero" ${A.some(x=>x)?'':'disabled'}>รีเซ็ตแต้ม</button>`:!it?'':tab==='item'?`<button class="b t" data-a="up" ${it.lv>=LV||D.dust<c?'disabled':''}>${it.lv>=LV?'ตีบวกสูงสุด':'ตีบวก '+c}</button><button class="b p" data-a="roll" ${D.dust<rc?'disabled':''}>สุ่มออปชัน ${rc}</button>`:`<button class="b" data-a="${on?'off':'wear'}">${on?'ถอด':w>=0?'ย้ายมาสวม':'สวม'}</button><button class="b p" data-a="scrap" ${w>=0?'disabled':''}>${arm==='scrap'+it.id?'ยืนยันย่อย':'ย่อย +'+scrap(it)}</button>`
 el.dataset.t=tab
 el.innerHTML=`<div class="bg"></div><div class="w"><div class="gf" style="left:20px;top:104px;width:960px;height:690px"></div><div class="gst"></div><div class="gf" style="left:222px;top:120px;width:556px;height:656px;border-image-source:url(gear/stagef.png)"></div><div class="gsd"></div><div class="ghe" style="--h:${h}"></div>${slots}
 <div class="gpw"><span>พลังรวม</span> <b>${F(P0)}</b>${alt?`<b class="${P1>=P0?'g':'bad'}"> ▸ ${F(P1)}</b>`:''}</div>
 <div class="gf" style="left:350px;top:690px;width:300px;height:66px;border-image-source:url(gear/title.png)"></div><div class="gnm y" style="left:350px;top:701px;width:300px;font-size:29px">${N[h]} <span style="font-size:22px;color:#fff">Lv.${level()}</span></div>
 <div class="gf" style="left:1000px;top:104px;width:652px;height:690px"></div><div style="position:absolute;left:1036px;top:138px;width:580px">${hd}</div>
 <div class="gtb"><button data-t="item" class="${tab==='item'?'on':''}">ออปชัน</button><button data-t="bag" class="${tab==='bag'?'on':''}">กระเป๋า ${L.length}</button><button data-t="stat" class="${tab==='stat'?'on':''}">ค่าสถานะ${left?` <i class="dt">${left}</i>`:''}</button></div><div class="gbx">${body}</div>
 <div class="gbs">${bt}</div>
 <div class="gf" style="left:20px;top:804px;width:1632px;height:128px"></div><div class="ghl">${N.map((n,i)=>`<button class="ghc ${i===h?'on':''}" data-h="${i}" aria-label="${n}"><i style="--h:${i}"></i></button>`).join('')}</div>
 <div class="gf" style="left:496px;top:10px;width:680px;height:86px;border-image-source:url(gear/title.png)"></div><div class="y" style="position:absolute;left:496px;top:10px;width:680px;height:86px;display:grid;place-items:center;font-size:36px;text-shadow:0 4px #1b1436">อุปกรณ์สวนกาลเวลา</div>
 <button class="gsl" data-a="x" aria-label="ย้อนกลับ" style="left:20px;top:10px;width:86px;height:86px"><svg viewBox="0 0 9 9" shape-rendering="crispEdges" style="position:absolute;inset:-6px;width:58px"><path d="M4 1h1v2h3v3H5v2H4V7H3V6H2V5H1V4h1V3h1V2h1z" fill="#ffe27a"/></svg></button>
 <div class="gdu" title="ผงเวลา ได้จากการย่อยของและล้มมอนสเตอร์">${D7}<span>ผงเวลา <b class="y">${F(D.dust)}</b></span></div></div>`;fit();const x=el.querySelector('.gbx');if(x&&ot===tab)x.scrollTop=st}
function click(e){const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;opt.snd?.(d.a==='up'||d.a==='roll'?'finish':'ui');const W=wear(h),cur=by(W[sl]),it=by(sel)||cur,had=arm;said='';arm=''
 if(d.a==='x')return close()
 if(d.h){h=+d.h;sel=0}
 else if(d.s){const s=+d.s;if(!by(W[s]))tab='bag';else if(tab==='bag'&&s===sl)tab='item';sl=s;sel=0}
 else if(d.t)tab=d.t
 else if(d.i){sel=+d.i;const t=by(sel);if(t)t.n=0;save()}
 else if(d.p){if(apLeft(h)){ap(h)[+d.p]+=Math.min(apLeft(h),+d.n||(e.shiftKey?10:1));delete D.back;save()}}
 else if(d.a==='auto'){ap(h)[MS[h][0]]+=apLeft(h);delete D.back;save()}
 else if(d.a==='zero'){D.ap[h]=[0,0,0,0,0,0];save()}
 else if(d.a==='wear'&&it){const w=who(it.id);if(w>=0)D.wear[w]=D.wear[w].map(x=>x===it.id?0:x);wear(h)[sl]=it.id;it.n=0;sel=0;save()}
 else if(d.a==='off'){W[sl]=0;sel=0;save()}
 else if(d.a==='up'&&it&&it.lv<LV&&D.dust>=cost(it)){D.dust-=cost(it);it.lv++;save()}
 else if(d.a==='roll'&&it&&D.dust>=RC[it.p.g]){D.dust-=RC[it.p.g];if(reroll(it))said='เลื่อนเกรดเป็น'+GR[it.p.g]+'แล้ว!';save()}
 else if(d.a==='scrap'&&it&&who(it.id)<0){if(had!=='scrap'+it.id)arm='scrap'+it.id;else{D.dust+=scrap(it);D.items=D.items.filter(t=>t!==it);sel=0;save()}}
 draw()}
load()
{const s=document.createElement('style');s.id='ggcss';s.textContent=css;document.head.append(s)}
return{x:{SLOT,K,ST,MA,SAY,GC,GR,TC,N,MS,RC,name,main,flat,fv,pos,by,who,wear,ap,apLeft,calc,pow,cost,scrap,reroll,save,base:o=>{if(!el)opt=o}},open,close,stat:x=>{load();return stat(x)},pack,read,cut,hit,exp,need,mexp,progress:()=>{const o=solo();return[o?.exp||0,need(level())]},level,drop,dust,get isOpen(){return!!el},get data(){return D},make,save,fresh:()=>D.items.some(t=>t.n)}
})()
