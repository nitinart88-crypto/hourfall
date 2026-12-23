// อุปกรณ์สวนกาลเวลา · แยกจาก Story ทั้งหมด · มีผลในผจญภัยเดี่ยวและร่วมทีม ไม่มีผลใน PvP
// เก็บในเครื่อง: hf-garden-gear = {v, id, dust, items:[{id,k,t,lv,m,op:[[ค่า,จำนวน]],n}], wear:{ฮีโร่:[8 ช่อง]}}
const GG=(()=>{
const KEY='hf-garden-gear',MAX=120,LV=10
const TIER=['ทองแดง','จันทรา','ออบซิเดียน'],TC=['#e09a62','#8fc7ff','#ff6b7d']
const SLOT=['อาวุธ','หมวก','ชุดเกราะ','เสื้อ','สร้อย','ประดับซ้าย','ประดับขวา','รองเท้า']
// ค่า: n ชื่อ · u หน่วย · b จำนวนของค่าเสริมต่อขั้น · cap เพดานรวม
const ST={atk:{n:'พลังโจมตี',u:'%',b:[3,5,8],cap:80},def:{n:'DEF',u:'',b:[6,11,18],cap:250},dr:{n:'ลดดาเมจ',u:'%',b:[1,1.5,2.5],cap:30},cr:{n:'คริติคอล',u:'%',b:[1,2,3],cap:40},cd:{n:'คริดาเมจ',u:'%',b:[4,7,11],cap:120},hp:{n:'HP',u:'%',b:[2,4,6],cap:70},hf:{n:'HP',u:'',b:[35,65,110],cap:1500}},SK=Object.keys(ST)
// ชนิด: n ชื่อ · s ช่องที่ใส่ได้ · m ค่าหลัก · v จำนวนต่อขั้น · c คอลัมน์ภาพ
const K=[{n:'ดาบนาฬิกา',s:[0],m:'atk',v:[8,14,22]},{n:'หมวกอัศวิน',s:[1],m:'def',v:[12,20,32]},{n:'เกราะอัศวิน',s:[2],m:'def',v:[18,32,50]},{n:'เสื้อกั๊ก',s:[3],m:'hp',v:[6,10,16]},{n:'รองเท้าปีก',s:[7],m:'dr',v:[2,3,5]},{n:'สร้อยหัวใจเวลา',s:[4],m:'hf',v:[100,180,300]},{n:'แหวนทับทิม',s:[5,6],m:'cr',v:[3,5,8]},{n:'แหวนดารา',s:[5,6],m:'cd',v:[10,18,28]}]
const N='Kiran Mava Oren Lumi Tev Veyra Bron Nima Roux Sile Ashen Tala Pico Senna Voss'.split(' ')
const r1=v=>Math.round(v*10)/10,R=n=>Math.random()*n|0
let D=null
const okI=t=>t&&Number.isInteger(t.id)&&K[t.k]&&t.t>=0&&t.t<3&&Array.isArray(t.op)&&t.op.every(o=>Array.isArray(o)&&ST[o[0]]&&Number.isFinite(o[1]))
function load(){let d=null;try{d=JSON.parse(localStorage.getItem(KEY))}catch(e){}
 D={v:1,id:1,dust:0,items:[],wear:{}};if(d&&Array.isArray(d.items)){D.items=d.items.filter(okI).slice(0,400);D.dust=Math.max(0,d.dust|0);for(const t of D.items)t.lv=Math.max(0,Math.min(LV,t.lv|0));D.id=Math.max(d.id|0,1,...D.items.map(t=>t.id+1));const used=new Set;for(let h=0;h<15;h++)if(Array.isArray(d.wear?.[h]))D.wear[h]=SLOT.map((_,s)=>{const t=by(d.wear[h][s]);if(!t||used.has(t.id)||!K[t.k].s.includes(s))return 0;used.add(t.id);return t.id})}
 else{const a=make(0,0);D.wear[0]=[a.id,0,0,0,0,0,0,0];a.n=0;save()}}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}}
const by=id=>id?D.items.find(t=>t.id===id)||null:null,wear=h=>D.wear[h]??=[0,0,0,0,0,0,0,0]
const who=id=>{for(const h in D.wear)if(D.wear[h].includes(id))return+h;return-1}
function make(k,t){const it={id:D.id++,k,t,lv:0,op:[],n:1},P=SK.filter(s=>s!==K[k].m);for(let i=0;i<=t;i++){const s=P.splice(R(P.length),1)[0],b=ST[s].b[t]*(.8+Math.random()*.4);it.op.push([s,s==='hf'||s==='def'?Math.round(b):r1(b)])}D.items.push(it);return it}
const main=(t,lv=t.lv)=>{const v=K[t.k].v[t.t]*(1+.05*lv);return K[t.k].m==='hf'||K[t.k].m==='def'?Math.round(v):r1(v)}
const lines=t=>[[K[t.k].m,main(t)],...t.op]
const name=t=>K[t.k].n+TIER[t.t],fv=(s,v)=>(v>0?'+':'')+v+ST[s].u
const sum=(ids)=>{const o={};for(const s of SK)o[s]=0;for(const id of ids){const t=by(id);if(t)for(const[s,v]of lines(t))o[s]+=v}for(const s of SK)o[s]=r1(Math.min(ST[s].cap,o[s]));return o}
const stat=h=>sum(wear(h))
// ดาเมจที่เหลือหลังหัก DEF และลดดาเมจ
const cut=g=>g?300/(300+g.def)*(1-g.dr/100):1
const pack=h=>{load();const g=stat(h);return SK.map(s=>g[s])}
const read=a=>{if(!Array.isArray(a)||a.length!==SK.length)return null;const o={};SK.forEach((s,i)=>{const v=+a[i];o[s]=v>0?Math.min(ST[s].cap,v):0});return o}
// ---- ดรอป ----  p ความคืบหน้า 0-1 ของโหมดนั้น
const ODDS=[[100,0,0],[70,30,0],[35,60,5],[10,65,25]]
function drop(p,boss){load();const o=ODDS[Math.min(3,(p*3.99|0)+(boss?1:0))];let r=Math.random()*100,t=0;while(t<2&&(r-=o[t])>=0)t++;const got=make(R(K.length),t);let full=false;if(D.items.length>MAX){full=true;D.items.pop();D.dust+=[3,8,20][t]}save();toast(got,full);return got}
const dust=n=>{load();D.dust+=n;save()}
function toast(t,full){const e=document.createElement('div');e.className='ggT';e.setAttribute('role','status');e.innerHTML=`<i class="ggi" style="${pos(t)}"></i><span><b style="color:${TC[t.t]}">${name(t)}</b>${full?'กระเป๋าเต็ม แปลงเป็นผงเวลาแล้ว':'ได้อุปกรณ์ใหม่ · '+ST[K[t.k].m].n+' '+fv(K[t.k].m,main(t))}</span>`;document.querySelectorAll('.ggT').forEach(x=>x.remove());document.body.append(e);setTimeout(()=>e.remove(),3400)}
const cost=t=>(t.lv+1)*[2,4,8][t.t],scrap=t=>{let c=[3,8,20][t.t];for(let i=0;i<t.lv;i++)c+=Math.floor((i+1)*[2,4,8][t.t]/2);return c}
const pos=t=>`--c:${t.k};--r:${t.t}`
// ---- หน้าจอ ----
let el=null,h=0,sl=0,sel=0,tab='stat',arm='',opt={},said=''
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
#gg .gtb{position:absolute;left:1036px;top:292px;display:flex;gap:10px}#gg .gtb button{padding:6px 22px;border:4px solid #6a57a5;background:#2f2360;font-weight:600;font-size:21px}#gg .gtb .on{border-color:#ffe27a;background:#5a3a90;color:#ffe27a}
#gg .gbx{position:absolute;left:1036px;top:356px;width:588px;height:330px;overflow:auto;scrollbar-width:thin;scrollbar-color:#8a74d0 #2a2050}#gg .ggr{display:grid;grid-template-columns:repeat(5,104px);gap:12px}#gg .ggr .gsl{position:relative;width:104px;height:104px;border-width:16px;border-image-width:16px}#gg .ggr .ggi{--z:84px;inset:-6px}#gg .ggr em{font-size:18px;right:-11px;bottom:-13px}#gg .ggr s{position:absolute;left:-12px;bottom:-12px;width:38px;height:38px;border:3px solid #1b1436;background:#4a3a86 url(gear/heroes.webp?v=1) -20px calc(var(--h)*-64px - 1px)/384px auto;image-rendering:pixelated}
#gg .ghl{position:absolute;left:44px;top:824px;display:flex;gap:18.6px}#gg .ghc{width:88px;height:88px;border:16px solid;border-image:url(gear/slot.png) 5 fill/16px;image-rendering:pixelated;position:relative;flex:none}#gg .ghc.on{border-image-source:url(gear/sloton.png)}#gg .ghc i{position:absolute;inset:-12px;overflow:hidden;background:url(gear/heroes.webp?v=1) -28px calc(var(--h)*-128px - 28px)/768px auto}
#gg .gdu{position:absolute;right:20px;top:14px;height:74px;display:flex;align-items:center;gap:12px;padding:0 22px;border:5px solid #f0b030;outline:4px solid #1b1436;background:#261c4a;font-size:24px}
@media(prefers-reduced-motion:reduce){#gg .ghe{animation:none}}`
const fit=()=>{const w=el?.querySelector('.w');if(!w)return;const s=Math.min(innerWidth/1672,innerHeight/941);w.style.transform=`scale(${s}) translate(-50%,-50%)`}
const D7='<svg width="26" height="30" viewBox="0 0 9 10" shape-rendering="crispEdges"><path d="M1 0h7v1H1zM1 9h7v1H1zM2 1h5v2H6v1H5v2h1v1h1v2H2V7h1V6h1V4H3V3H2z" fill="#ffd45c"/><path d="M3 2h3v1H5v1H4V3H3zM4 6h1v1h1v1H3V7h1z" fill="#7ff0e0"/></svg>'
function open(hero=0,o={}){load();opt=o;h=hero;sl=0;sel=0;tab='stat';arm=said='';if(!document.getElementById('ggcss')){const s=document.createElement('style');s.id='ggcss';s.textContent=css;document.head.append(s)}
 if(!el){el=document.createElement('div');el.id='gg';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','อุปกรณ์สวนกาลเวลา');document.body.append(el);el.onclick=click}draw();fit();el.querySelector('[data-a=x]').focus({preventScroll:true})}
function close(){if(!el)return;el.remove();el=null;opt.done?.()}
addEventListener('resize',fit);addEventListener('keydown',e=>{if(el){if(e.key==='Escape')close();e.stopImmediatePropagation()}},true)
const icon=(t,cls='',at='',st='')=>`<button class="gsl ${cls}" ${at} style="${st}" aria-label="${t?name(t)+(t.lv?' +'+t.lv:''):'ช่องว่าง'}">${t?`<i class="ggi" style="${pos(t)}"></i>${t.lv?`<em>+${t.lv}</em>`:''}${t.n?'<u></u>':''}`:''}</button>`
const GH=[0,1,2,3,5,6,7,4]
function draw(){const W=wear(h),cur=by(W[sl]),pick=by(sel),it=pick||cur,base=opt.base?.(h),now=stat(h);let alt=null
 if(pick&&pick!==cur){const w=[...W];w[sl]=pick.id;alt=sum(w)}
 const slots=SLOT.map((n,i)=>{const t=by(W[i]),x=i<4?62:806,y=124+(i%4)*164;return(t?icon(t,i===sl?'on':'',`data-s="${i}"`,`left:${x}px;top:${y}px`):`<button class="gsl no ${i===sl?'on':''}" data-s="${i}" aria-label="${n} ว่าง" style="left:${x}px;top:${y}px"><i class="ggi" style="--c:${GH[i]};--r:1"></i></button>`)+`<div class="gnm" style="left:${x-14}px;top:${y+130}px">${n}</div>`}).join('')
 const hd=it?`<div style="display:flex;gap:22px;align-items:center">${icon({...it,n:0},'on','tabindex="-1"','position:relative;flex:none')}<div style="min-width:0"><b class="y" style="font-size:28px;color:${TC[it.t]}">${name(it)}${it.lv?' +'+it.lv:''}</b><p style="font-size:21px;line-height:1.4">${lines(it).map(([s,v],i)=>`<span style="white-space:nowrap;margin-right:14px${i?';color:#cfc4f5':''}">${ST[s].n} <span class="g">${fv(s,v)}</span></span>`).join(' ')}</p></div></div>`:`<div style="height:132px;display:grid;align-content:center"><b class="y" style="font-size:28px">ช่อง${SLOT[sl]} ว่าง</b><p class="c">เลือกชิ้นจากกระเป๋าด้านล่างเพื่อสวม</p></div>`
 const L=D.items.filter(t=>K[t.k].s.includes(sl)).sort((a,b)=>b.t-a.t||b.lv-a.lv||b.id-a.id)
 const row=(n,a,b,u='')=>`<div class="r"><span>${n}</span><b>${a}${u}${b!==undefined&&b!==a?` <span class="${b>a?'g':'bad'}">▸ ${b}${u}</span>`:''}</b></div>`,q=(g,f)=>g?f(g):undefined
 const red=g=>r1((1-cut(g))*100),B=base||{atk:100,hp:1000,cr:12,cd:150},F=g=>[Math.round(B.atk*(1+g.atk/100)),Math.round(B.hp*(1+g.hp/100)+g.hf),g.def,red(g),r1(B.cr+g.cr),r1(B.cd+g.cd)],a=F(now),b=alt?F(alt):[]
 const body=tab==='stat'?['พลังโจมตี','HP','DEF','ลดดาเมจรวม','คริติคอล','คริดาเมจ'].map((n,i)=>row(n,a[i],b[i],i>2?'%':'')).join('')+'<p class="c" style="margin-top:8px;font-size:17px">มีผลในผจญภัยเดี่ยวและร่วมทีม · ไม่มีผลใน PvP</p>':L.length?`<div class="ggr">${L.map(t=>{const w=who(t.id);return icon(t,t===it?'on':'',`data-i="${t.id}"`).replace('</button>',w>=0?`<s style="--h:${w}"></s></button>`:'</button>')}).join('')}</div>`:`<p class="c">ยังไม่มีของช่องนี้ · ดรอปจากมอนสเตอร์และบอสในสวน</p>`
 const w=it?who(it.id):-1,on=it&&W[sl]===it.id,c=it?cost(it):0
 const st=el.querySelector('.gbx')?.scrollTop||0
 el.innerHTML=`<div class="bg"></div><div class="w"><div class="gf" style="left:20px;top:104px;width:960px;height:690px"></div><div class="gst"></div><div class="gf" style="left:222px;top:120px;width:556px;height:656px;border-image-source:url(gear/stagef.png)"></div><div class="gsd"></div><div class="ghe" style="--h:${h}"></div>${slots}
 <div class="gf" style="left:390px;top:690px;width:220px;height:66px;border-image-source:url(gear/title.png)"></div><div class="gnm y" style="left:390px;top:700px;width:220px;font-size:32px">${N[h]}</div>
 <div class="gf" style="left:1000px;top:104px;width:652px;height:690px"></div><div style="position:absolute;left:1036px;top:138px;width:580px">${hd}</div>
 <div class="gtb"><button data-t="stat" class="${tab==='stat'?'on':''}">ค่ารวม</button><button data-t="bag" class="${tab==='bag'?'on':''}">${SLOT[sl]}ในกระเป๋า ${L.length}</button></div><div class="gbx">${body}</div>
 <div class="gbs">${it?`<button class="b" data-a="${on?'off':'wear'}">${on?'ถอด':w>=0?'ย้ายมาสวม':'สวม'}</button><button class="b t" data-a="up" ${it.lv>=LV||D.dust<c?'disabled':''}>${it.lv>=LV?'สูงสุดแล้ว':'ตีบวก '+c}</button><button class="b p" data-a="scrap" ${w>=0?'disabled':''}>${arm==='scrap'+it.id?'ยืนยันย่อย':'ย่อย +'+scrap(it)}</button>`:''}</div>
 <div class="gf" style="left:20px;top:804px;width:1632px;height:128px"></div><div class="ghl">${N.map((n,i)=>`<button class="ghc ${i===h?'on':''}" data-h="${i}" aria-label="${n}"><i style="--h:${i}"></i></button>`).join('')}</div>
 <div class="gf" style="left:496px;top:10px;width:680px;height:86px;border-image-source:url(gear/title.png)"></div><div class="y" style="position:absolute;left:496px;top:10px;width:680px;height:86px;display:grid;place-items:center;font-size:36px;text-shadow:0 4px #1b1436">อุปกรณ์สวนกาลเวลา</div>
 <button class="gsl" data-a="x" aria-label="ย้อนกลับ" style="left:20px;top:10px;width:86px;height:86px"><svg viewBox="0 0 9 9" shape-rendering="crispEdges" style="position:absolute;inset:-6px;width:58px"><path d="M4 1h1v2h3v3H5v2H4V7H3V6H2V5H1V4h1V3h1V2h1z" fill="#ffe27a"/></svg></button>
 <div class="gdu" title="ผงเวลา ได้จากการย่อยของและล้มมอนสเตอร์">${D7}<span>ผงเวลา <b class="y">${D.dust}</b></span></div></div>`;fit();const x=el.querySelector('.gbx');if(x)x.scrollTop=st}
function click(e){const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;opt.snd?.(d.a==='up'?'finish':'ui');const W=wear(h),cur=by(W[sl]),it=by(sel)||cur
 if(d.a==='x')return close()
 if(d.a!=='scrap')arm=''
 if(d.h){h=+d.h;sel=0}
 else if(d.s){const s=+d.s;tab=s===sl&&tab==='bag'?'stat':'bag';sl=s;sel=0}
 else if(d.t)tab=d.t
 else if(d.i){sel=+d.i;const t=by(sel);if(t)t.n=0;save()}
 else if(d.a==='wear'&&it){const w=who(it.id);if(w>=0)D.wear[w]=D.wear[w].map(x=>x===it.id?0:x);wear(h)[sl]=it.id;it.n=0;sel=0;save()}
 else if(d.a==='off'){W[sl]=0;sel=0;save()}
 else if(d.a==='up'&&it&&it.lv<LV&&D.dust>=cost(it)){D.dust-=cost(it);it.lv++;save()}
 else if(d.a==='scrap'&&it&&who(it.id)<0){if(arm!=='scrap'+it.id)arm='scrap'+it.id;else{D.dust+=scrap(it);D.items=D.items.filter(t=>t!==it);sel=0;arm='';save()}}
 draw()}
load()
{const s=document.createElement('style');s.id='ggcss';s.textContent=css;document.head.append(s)}
return{open,close,stat:x=>{load();return stat(x)},pack,read,cut,drop,dust,get isOpen(){return!!el},get data(){return D},make,save,fresh:()=>D.items.some(t=>t.n)}
})()
