// แผนที่โลกสวนเวลาลอยฟ้า: แมพตามช่วงเลเวล เล่นเดี่ยวได้และเห็นผู้เล่นอื่นออนไลน์ในแมพเดียวกัน
// ใช้ระบบต่อสู้และตัววาดของ coop.js (เปิดด้วย coop.html?map) · มอนสเตอร์ชุดเดียวกันทั้งแชนแนล: ผู้เล่นที่อยู่นานสุดเป็นคนเดินมอนสเตอร์ (เจ้าภาพ) หลุดแล้วคนถัดไปรับช่วง · ดาเมจทุกคนส่งยอดสะสมต่อมอนสเตอร์ จึงไม่หายและไม่นับซ้ำ
// ห้องออนไลน์: map-<แมพ>-<แชนแนล> · presence: n ชื่อ h ฮีโร่ l เลเวล q ปาร์ตี้ m การเคลื่อนไหว c แชตสำเร็จรูป v คำชวน
if(MAPM){const{S,Game,World,$,$$,tx,fc,si,artUrl,beep}=HFX,{surf,groundY,sy}=World;let W=World.W;World.onW(w=>W=w);const clamp=(v,a,b)=>v<a?a:v>b?b:v,vr=(a,b)=>a+Math.random()*(b-a),now=()=>performance.now()

// ---- แมพ: พื้น [x,y] · แท่น [x,y,กว้าง] · pads แท่นสปริง · z มอนสเตอร์ตามโซนซ้ายไปขวา ----
// แดน 15 แดน เลเวล 1-150 · แบบแปลนพื้น แท่น และฉากอยู่ใน stages.js · z มอนสเตอร์ประจำแดน 3 ชนิด · boss จ่าฝูงของห้องสุดท้าย
const RG=[
['ทุ่งซากุระแรกแย้ม','ทุ่งหญ้าหน้าสวน ลมอ่อนและมอนสเตอร์ใจดี เหมาะกับการเริ่มต้น',[1,55,70]],
['ลานหอระฆัง','หมู่หอระฆังที่ยังตีบอกเวลา เสียงกังวานปลุกกระดิ่งและเต่าวิหารให้ตื่น',[7,69,18]],
['ป่านกฮูกทอง','ป่าลึกใต้แสงโคม ต้นนาฬิกาทองเป็นรังของนกฮูกที่ไม่เคยหลับ',[5,71,56]],
['สะพานทับทิม','ท่าเรือเหนือเมฆ เครนและเรือเหาะที่ยังทำงานเองยามอัสดง',[58,72,25]],
['วิหารน้ำตกเวลา','วิหารขาวกลางม่านน้ำ มีมังกรน้ำยอมให้ขึ้นไปสู้บนหลัง',[0,9,62],50],
['เหมืองผลึกคราม','เหมืองลึกที่ผลึกโตเองทุกวินาที รถรางยังวิ่งวนไม่หยุด',[4,84,10],53],
['หอสมุดต้องสาป','ชั้นหนังสือสูงไม่รู้จบ หนังสือบางเล่มลอยได้ บางเล่มกัด',[11,29,14],51],
['ทะเลทรายนาฬิกาทราย','เนินทรายที่ไหลย้อนขึ้น และนาฬิกาทรายยักษ์กลางทะเลทราย',[31,75,78]],
['ทะเลดาวกลับหัว','ทะเลที่สะท้อนดาวจนไม่รู้ว่าฟ้าอยู่ด้านไหน',[12,60,35],22],
['ป้อมศิลาหลอม','ป้อมกลางลาวา สุดทางคือหลังมังกรศิลาของวัลคาร์',[16,19,17],23],
['ป่าหมาป่าจันทรา','ป่าหมอกที่ดาบเก่าปักอยู่ทั่ว เสียงหอนดังทุกคืนพระจันทร์เต็มดวง',[13,65,81],52],
['นครกลไกร้าง','เมืองจักรกลที่คนหายไปแล้ว แต่เครื่องจักรยังเดิน',[79,39,73],21],
['ปราสาทคราสทมิฬ','ปราสาทดำใต้สุริยคราสที่ไม่เคยจบ ที่รวมของมอนสเตอร์สีดำและเงา',[57,76,66],24],
['บัลลังก์อรุณ','พระราชวังหินอ่อนเหนือเมฆ บัลลังก์ยังรอเจ้าของ',[2,3,67],20],
['ใจกลางนาฬิกา','แกนนาฬิกาของโลก วงแหวนหมุนรอบมังกรกระจก',[40,77,49],54]].map(([n,d,z,boss],r)=>({n,d,z,boss,lo:r*10+1,hi:r*10+10}))
// แดนละ 5 แมพย่อย เลเวลห่างกันทีละนิด แมพสุดท้ายเป็นห้องจ่าฝูง · ตรงกับหน้าแผนที่ (wmap/index.html)
const STEP=[[0,3,[0,1]],[2,5,[1,2]],[4,7,[0,2]],[6,9,[1,2]],[9,9,[1,2]]]
// มอนของแต่ละแมพย่อย จัดเป็นพวกเดียวกัน เขียนโดย out/stage/addmon.py จาก habitat.py · ตรงกับ HX ใน wmap/index.html
const HAB=[[[1,55],[70,6,1],[1,55,70],[70,6,55],[6,1,70]],[[7,69],[18,69,7],[7,64,18],[69,64,7],[64,18]],[[5,71],[56,71,5],[8,56,71],[71,8,56],[8,5,56]],[[58,72],[25,27,72],[72,25,58],[27,58,25],[27,25]],[[0,9],[62,0,83],[26,9,62],[83,62,26],[62,83]],[[4,84],[84,10,4],[47,4,84],[10,47,4],[47,10]],[[11,29],[14,11,29],[30,29,14],[11,30,14],[30,14]],[[31,75],[75,78,31],[63,31,75],[78,63,75],[63,78]],[[12,60],[60,35,12],[34,12,35],[12,60,34],[35,34]],[[16,19],[19,17,16],[36,15,32],[59,36,17],[59,15,32]],[[13,65],[81,74,13],[65,13,81],[74,65,81],[13,74]],[[79,39],[73,79,82],[41,48,39],[82,41,73],[48,41]],[[57,76],[66,57,43],[61,76,68],[43,80,66],[38,68,80]],[[2,3],[67,46,2],[3,42,67],[2,46,42],[67,42]],[[40,77],[49,77,40],[44,40,49],[77,44,49],[49,44]]],LEAD={"0":17,"1":45,"2":37,"3":28,"7":33}
const M=STAGE.list.map(q=>{const g=RG[q.r],[a,b,z]=STEP[q.j];return{n:q.n,r:q.r,j:q.j,den:q.den?g.boss??LEAD[q.r]:null,lo:g.lo+a,hi:g.lo+b,bg:'../assets/vn/'+q.bg+'.webp',z:HAB[q.r][q.j],d:g.d,st:q,
  map:{W:q.W,pads:q.pads,ground:q.ground,surf:q.surf.map(([x,y,w])=>[x,y,w]),look:{grass:['#e9fb8e','#a9e455','#62c043','#2f8f45','#1c5f45'],bare:1,big:[],mix:['lamp'],top:['lamp'],seed:1,gap:9e9,tree:[0]}}}})
// ลิงก์ตรวจมอนสเตอร์ ?map&see=<เลข> : ทุกแมพเจอเฉพาะตัวนั้น แยกแชนแนล ไม่กระทบผู้เล่นอื่น
const SEE=[30,34,35,37,38,39,41,44,46,52,55,56,57,58,59,65,71,74,78,84,29,31,40,42,43,47,49,51,54,61,63,66,67,68,69,72,73,75,77,79,82,83,45,53,60,76,48,64,70,80,81,25,62,20,21,0,5,6,7,1,8,9,2,3,10,4,11,12,13,16,14,15,17,18,19].find(k=>+(/[?&]see=(\d+)/.exec(location.search)||[])[1]===k);if(SEE)M.forEach(m=>{if(m.den==null&&m.z?.length)m.z=[SEE]})
const mons=i=>[...new Set([...M[i].z,...(M[i].den!=null?[M[i].den]:[])])],slots=i=>{const m=M[i].map;if(M[i].st?.room)return 18;const a=m.W+m.surf.reduce((q,s)=>q+s[2],0)*.45;return Math.max(14,Math.min(SLOTS,Math.round(a/(m.W<4000?230:260))))}
// ---- เมืองนัดพบ: อยู่ท้ายรายการ ไม่มีมอนสเตอร์ · npc: k ภาพ x ตำแหน่ง do สิ่งที่ทำเมื่อคุย ----
const TW=3000,T=M.length,PORT=[2160,2480,2800],GY=700
// ฉากเมือง: ชิ้นภาพใน town/atlas.webp [x,y,w,h] · FT = ระยะจากฐานอาคารถึงแนวเท้า
const TA={palace:[0,0,1469,973],pave:[172,977,1349,27],strip:[0,0,1255,131,2],brick:[0,55,1255,76,2],pf0:[1259,0,298,110,2],pf1:[0,136,447,110,2],pf2:[451,136,733,110,2],gate:[0,1037,370,395],trees:[374,1037,378,442],cherry:[756,1037,208,141],pag:[968,1037,150,316],wall:[1122,1037,190,226],roof:[1316,1037,195,41],
 sh0:[0,0,571,540,1],sh1:[575,0,571,540,1],sh2:[0,544,571,540,1],sh3:[575,544,571,540,1],saku:[0,1088,343,321,1],tower:[347,1088,167,339,1],lant:[518,1088,200,318,1],lampp:[722,1088,214,336,1],lion:[940,1088,256,336,1],rail:[0,1431,323,200,1],fount:[327,1431,319,327,1],bench:[650,1431,332,192,1],flow:[986,1431,338,222,1],ban:[1328,1431,188,340,1]},FT=9,SS=.66,PS=.44,PX=1230,HS=.4
const GI={};for(const k of['gate-b','gate-g','swirl-b','swirl-g']){const i=new Image;i.onload=()=>GI[k]=i;i.src='frame/'+k+'.webp?v=1'}
const swirl=(g,k,rx,ry,T)=>{g.save();g.beginPath();g.ellipse(0,0,rx,ry,0,0,7);g.clip();g.scale(rx,ry);g.rotate(HFX.calm?0:-T*.9);g.imageSmoothingQuality='high';g.drawImage(GI[k],-1.04,-1.04,2.08,2.08);g.restore()}
let tim=null,tip=null,til=null,nim=null,vim=null,bim=null,tlm=null
const NP=[[0,0,221,329,104],[225,0,189,344,84],[418,0,201,330,108],[623,0,208,336,98]] // NPC [x,y,w,h,แกนเท้า]
// ร้าน [ภาพ,x] · ของตกแต่งหน้าลาน [ภาพ,x,ขนาด,กลับด้าน]
const SHOP=[['sh0',190],['sh1',460],['sh2',1690],['sh3',1930]],FX=742,PROPS=[['lant',36,.3],['lampp',325,.42],['lant',606,.3],['rail',900,.32],['ban',PX-228,.4],['flow',PX-150,.27],['lion',PX-84,.27],['lion',PX+84,.27,1],['flow',PX+150,.27,1],['ban',PX+228,.4],['lampp',1560,.42,1],['lant',1810,.3],['ban',2321,.4],['ban',2641,.4],['bench',2966,.32]]
// วาดชิ้นภาพ: ย่อภาพไว้ล่วงหน้าตามขนาดจอ แล้ววางตรงพิกเซลจอ เพื่อให้คมและไม่สั่น
const tc=new Map;let tz=0,tn=0
function piece(g,k,x,y,s,Z,fx){const[a,b,w,h,pr]=TA[k],im=pr===2?til:pr?tip:tim,W=w*s,H=h*s;if(tn<8){g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.translate(fx?x+W:x,y);if(fx)g.scale(-1,1);g.drawImage(im,a,b,w,h,0,0,W+.8,H);g.restore();return}
 const id=k+(fx?1:0)+s;let c=tc.get(id);if(!c){c=document.createElement('canvas');c.width=Math.ceil(W*Z)+1;c.height=Math.max(1,Math.round(H*Z));const q=c.getContext('2d');q.imageSmoothingEnabled=true;q.imageSmoothingQuality='high';if(fx){q.translate(c.width,0);q.scale(-1,1)}q.drawImage(im,a,b,w,h,0,0,c.width,c.height);tc.set(id,c)}
 const m=g.getTransform();g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.drawImage(c,Math.round(x*Z+m.e),Math.round(y*Z+m.f));g.restore()}
function scene(g,t,cx,cy,VW,VH,Z){if(!tim)return;if(Math.abs(Z-tz)>.0005){tz=Z;tn=0;tc.clear()}else tn++
 const B=GY-FT,on=(x,w)=>x<cx+VW&&x+w>cx,P=(k,x,y,s,f)=>{const w=TA[k][2]*s;if(on(x,w))piece(g,k,x,y,s,Z,f)},st=(k,x,up,f)=>P(k,x-TA[k][2]*SS/2,B-TA[k][3]*SS-up,SS,f),WH=226*SS,WW=190*SS
 // ต้นไม้และเจดีย์หลังกำแพง
 P('tower',325-167*.4,B-WH+10-339*.8,.8);st('pag',1810,WH-10,1);st('pag',2320,WH-10)
 st('trees',125,WH-12);st('trees',-125,WH-12,1);st('trees',TW-125,WH-12,1);st('trees',TW+125,WH-12)
 for(const[x,f]of[[270,0],[430,1],[700,0],[865,1],[1600,1],[1720,0],[1945,1],[2230,1],[2400,0],[2560,1],[2670,0]])P('saku',x-343*.27,B-WH+50-321*.54,.54,f)
 for(let i=-3;i*WW<TW+400;i++)P('wall',i*WW,B-WH,SS,i&1)
 // ปราสาท
 P('palace',PX-1469*PS/2,B-973*PS,PS)
 for(const x of PORT)st('gate',x+1,0)
 for(const[k,x]of SHOP)P(k,x-571*HS/2,B-540*HS,HS)
 P('saku',2990-343*.31,B-321*.62,.62)
 // พื้นลาน: แผ่นหินด้านบน ก้อนหินเรียงด้านล่าง
 const pw=1349*SS,ph=27*SS;for(let i=-1;i*pw<TW+400;i++)P('pave',i*pw,B,SS)
 const y0=B+ph-1,tq=.52,tw=1255*tq;for(let i=-1;i*tw<TW+400;i++)P('strip',i*tw,y0,tq);for(let r=0,y=y0+130*tq;y<cy+VH;r++,y+=75*tq)for(let i=-1;i*tw<TW+400;i++)P('brick',i*tw-(r%2)*163,y,tq)
 const G=g.createLinearGradient(0,y0,0,y0+190);G.addColorStop(0,'#1b143600');G.addColorStop(.3,'#1b143618');G.addColorStop(1,'#1b1436d0');g.fillStyle=G;g.fillRect(cx,y0,VW,Math.max(0,cy+VH-y0))
 P('fount',FX-319*.31,B+4-327*.62,.62);for(const[k,x,q,f]of PROPS)P(k,x-TA[k][2]*q/2,B+4-TA[k][3]*q,q,f)
 // ทางเดินหลังคากระเบื้อง (หลังคาปราสาทเหยียบได้ ไม่ต้องวาดซ้ำ)
 for(const[x,y,w,p]of M[T].map.surf)if(!p)P(w<150?'pf0':w<220?'pf1':'pf2',x-3,y-5,.45)
}
// หลังคาที่ยืนได้ทุกชั้น [x,y,กว้าง,1=มีภาพอยู่แล้วไม่ต้องวาดแผ่นกระเบื้อง]
const ROOF=[[PX-297,571,594,1],[PX-213,535,426,1],[PX-235,467,471,1],[PX-178,373,357,1],[PX-103,320,207,1], // ปราสาท: ชายคาและสันของแต่ละชั้น
 [0,546,PX-315,1],[PX+315,546,540,1],[2235,546,170,1],[2555,546,170,1],[2875,546,125,1], // สันกำแพงและชายคาร้านค้า
 ...SHOP.map(q=>[q[1]-48,510,96,1]), // สันหลังคาร้านค้า
 ...PORT.flatMap(x=>[[x-114,495,230,1],[x-59,445,120,1]]), // ประตูเมือง
 ...[1810,2320].flatMap(x=>[[x-41,525,82,1],[x-47,473,94,1],[x-40,446,80,1],[x-33,416,66,1]]),[260,481,130,1],[267,431,116,1],[275,386,100,1],[285,343,80,1], // เจดีย์
 [642,440,195],[1626,440,128],[1822,322,324]]
M.push({n:'เมืองอรุณกาล',town:1,lo:1,hi:300,bg:'town/thumb.webp',sky:'town/sky.webp',scene,z:[],d:'จุดนัดพบ ไม่มีมอนสเตอร์',far:'#3f9bf5',haze:'#d6e6ff',
 tone:[['#fff','#fff',0],['#fff','#fff',0],['#fff','#fff',0],['#fff','#fff',0]],
 map:{pads:[870,2400],ground:[[0,700],[1000,700],[2000,700],[3000,700]],
  surf:ROOF,
  look:{seed:31,grass:['#fffbe6','#f6e2b0','#dcb97a','#a9825a','#6b4f44'],tree:[1],big:[],gap:9e9,mix:['lamp'],top:['lamp'],bare:1}},
 npc:[{k:0,x:262,n:'ลุงช่างตีเหล็ก',a:'จัดของและตีบวก',t:['ของดีต้องตีบวก','เข้ามาดูของก่อนได้'],do:()=>window.MMO?MMO.open('bag'):$('#ms .g').click()},{k:1,x:532,n:'ช่างตัดเสื้อ',a:'เปลี่ยนชุดแฟชั่น',t:['วันนี้ใส่ปีกแบบไหนดี','หมวกใบใหม่มาแล้ว'],do:()=>window.MMO?.open('wing')},{k:2,x:1762,n:'สาวกิลด์',a:'หาปาร์ตี้และชวนเพื่อน',t:['ไปหลายคนได้ EXP มากขึ้น','ชวนเพื่อนมาสิ'],do:()=>panel('party')},{k:3,x:2002,n:'คนนำทาง',a:'ดูแผนที่และเปลี่ยนฮีโร่',t:['ประตูแมพอยู่ทางขวา','อยากไปที่ไหน'],do:()=>out()}]})
M[T].npc.push({k:4,x:1590,n:'Voss ครูสอนสกิล',a:'เรียนสกิลและ Passive',t:['อยากเก่งขึ้นไหม มาเรียนสกิลกับข้า','ลองท่าใหม่กับหุ่นซ้อมได้เลย'],do:()=>window.LEARN?.open()})
const DUM=[1340,1410,1480],TOWN=T,npcs=()=>M[cur]?.npc||[]
const mobHP=l=>170*(1+.0133*l)*(1+.02*l),mobATK=l=>20*(1+.028*l),SLOTS=44,ELITE=40,QN=25

// ---- เซฟของโหมดนี้ ----
const KEY='hf-garden-map';let D={};try{D=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
if(!D.w2){D.m=D.m>=0&&D.m<3?D.m*5:T;D.w2=3}else if(D.w2<3){D.m=D.m<15?D.m:T;D.w2=3}D={w2:3,m:M[D.m]?D.m:T,h:HERO[D.h]?D.h:0,q:clamp(D.q|0,0,QN-1),e:clamp(D.e|0,0,ELITE-1),ch:clamp(D.ch|0,0,9)};const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}}
let lv=GG.level(),sel=T,cur=-1,open=false;const WARP=(()=>{try{return localStorage.getItem('hf-warp')==='0874e814836825cf0a29355ea05778f8db8e6009afeaa02ecffb7175c5640596'}catch(e){return false}})(),can=i=>!M[i].soon&&(WARP||lv>=M[i].lo)
const nick=()=>HFX.Net.nick||'ผู้เล่น'

// ---- หน้าแผนที่โลก ----
const st=document.createElement('style');st.textContent=`#wm{--m:min(100vw/1500,100dvh/860);font-size:calc(28*var(--m));color:#fff6e0}#wm::before{background-image:url(../assets/vn/s06.webp)!important}#wm::after{content:"";position:absolute;inset:0;background:linear-gradient(#0f1a4a99,#0f1a4a66 40%,#0f1a4acc)}
#wm>div{position:absolute;z-index:1;left:50%;top:50%;width:calc(1460*var(--m));height:calc(830*var(--m));transform:translate(-50%,-50%)}#wm>div>*{position:absolute}
#wm h1{margin:0;left:calc(110*var(--m));top:calc(8*var(--m));font-size:calc(44*var(--m));line-height:1.6;color:#ffe9ad;text-shadow:0 2px 4px #0d0830}#wm .wx{left:0;top:0;width:calc(88*var(--m));height:calc(88*var(--m));border-radius:50%;background:#1b1436;border:calc(4*var(--m)) solid #ffcf5c;display:grid;place-items:center}#wm .wx .ic{--s:calc(62*var(--m))}
#wm .wl{right:0;top:calc(12*var(--m));display:flex;gap:calc(14*var(--m));align-items:center}#wm .wl input{font:inherit;font-size:max(16px,calc(28*var(--m)));width:calc(300*var(--m));height:calc(64*var(--m));padding:0 calc(18*var(--m));border-radius:calc(16*var(--m));border:calc(3*var(--m)) solid #7f6bd0;background:#120d33;color:#fff}#wm .wn.wc{position:static;margin:0;width:auto;height:calc(64*var(--m));padding:0 calc(24*var(--m));display:block;border-radius:calc(16*var(--m));border:calc(3*var(--m)) solid #7ff0c8;background:#14504a;font-weight:600;font-size:calc(28*var(--m));white-space:nowrap}#wm .wn.wc.on{border-color:#fff;background:#1f8a72;box-shadow:0 0 calc(18*var(--m)) #7ff0c8}#wm .wo{height:calc(64*var(--m));padding:0 calc(20*var(--m));border-radius:calc(16*var(--m));border:calc(3*var(--m)) solid #7f6bd0;background:#1b1436;white-space:nowrap}#wm .wl b{padding:calc(8*var(--m)) calc(22*var(--m));border-radius:calc(16*var(--m));background:#1b1436;border:calc(3*var(--m)) solid #ffcf5c;color:#ffcf5c;white-space:nowrap}
#wm .wg{left:0;top:calc(108*var(--m));width:calc(1010*var(--m));height:calc(590*var(--m));border-radius:calc(26*var(--m));background:#140f3ab8;border:calc(3*var(--m)) solid #7f6bd0}#wm .wg svg{position:absolute;inset:0;width:100%;height:100%}
#wm .wn{position:absolute;width:calc(190*var(--m));margin-left:calc(-95*var(--m));display:grid;justify-items:center;text-align:center;line-height:1.2;font-size:calc(23*var(--m))}#wm .wn i{display:block;width:calc(104*var(--m));height:calc(104*var(--m));border-radius:50%;background:center/cover;border:calc(5*var(--m)) solid #6b5aa8;box-shadow:0 calc(5*var(--m)) calc(12*var(--m)) #0008;margin-bottom:calc(5*var(--m))}#wm .wn small{color:#c9bdf0;font-size:calc(21*var(--m))}#wm .wn.can i{border-color:#ffcf5c}#wm .wn.no i{filter:grayscale(.85) brightness(.55)}#wm .wn.no b{color:#a99bd0}#wm .wn.on i{border-color:#fff;box-shadow:0 0 0 calc(6*var(--m)) #ffb52e,0 0 calc(30*var(--m)) #ffb52e}#wm .wn b{font-weight:600;text-shadow:0 2px 3px #000}
#wm .wd{right:0;top:calc(108*var(--m));width:calc(428*var(--m));height:calc(590*var(--m));border-radius:calc(26*var(--m));background:#140f3ae8;border:calc(3*var(--m)) solid #ffcf5c;overflow:hidden;display:flex;flex-direction:column}#wm .wd .wp{height:calc(52*var(--m));background:center/cover;flex:none}#wm .wd div.wt{padding:calc(12*var(--m)) calc(22*var(--m));display:grid;gap:calc(7*var(--m));align-content:start;flex:1}#wm .wd h2{margin:0;font-size:calc(36*var(--m));line-height:1.3;color:#ffe08a}#wm .wd p{margin:0;font-size:calc(24*var(--m));line-height:1.35;color:#ddd4f8}#wm .wd .wv{color:#7ff0c8;font-size:calc(27*var(--m))}#wm .wm_{display:flex;gap:calc(8*var(--m))}#wm .wm_ button{flex:1;padding:calc(3*var(--m)) 0;border-radius:calc(14*var(--m));border:calc(3*var(--m)) solid transparent;display:grid;justify-items:center;font-size:calc(19*var(--m));line-height:1.15;text-align:center;color:#cfc4ea}#wm .wm_ .on{border-color:#ffcf5c;background:#3a2c78}#wm .wm_ canvas{width:calc(56*var(--m));height:calc(56*var(--m))}#wm .dr_{background:#0d0a28;border-radius:calc(14*var(--m));padding:calc(6*var(--m)) calc(12*var(--m))}#wm .dr_ h3{margin:0 0 calc(2*var(--m));font-size:calc(20*var(--m));color:#ffe08a;font-weight:600}#wm .dr_ p{display:flex;align-items:center;gap:calc(8*var(--m));font-size:calc(19*var(--m));line-height:calc(26*var(--m));color:#e6defc}#wm .dr_ p span{flex:1;white-space:nowrap}#wm .dr_ b{color:#7ff0c8;font-weight:600}#wm .dr_ u{width:calc(25*var(--m));height:calc(25*var(--m));display:block;text-decoration:none;--mm:calc(25*var(--m))}#wm .dr_ .ggL{--w:var(--mm)!important}#wm .dr_ .ggi{--z:var(--mm)!important}
#wm .go{margin:0 calc(18*var(--m)) calc(16*var(--m));height:calc(84*var(--m));border-radius:calc(20*var(--m));background:linear-gradient(#ffd45a,#ff9d1c);color:#3a1c00;font-weight:600;font-size:calc(36*var(--m));flex:none}#wm .go:disabled{background:#4a3f7a;color:#b9addf;font-size:calc(27*var(--m))}
#wm .wh{left:0;right:0;bottom:0;height:calc(116*var(--m));display:flex;gap:calc(8*var(--m));align-items:center}#wm .wh .hh{padding:0;border-radius:calc(16*var(--m));overflow:hidden;border:calc(4*var(--m)) solid #6b5aa8;background:#3a2c6c;flex:none;width:calc(74*var(--m));height:calc(82*var(--m));display:grid;place-items:center}#wm .wh .hh .fc{--s:calc(84*var(--m))}#wm .wh .hh.on{border-color:#ffcf5c;box-shadow:0 0 calc(16*var(--m)) #ffb52e}#wm .wme{display:grid;line-height:1.3;margin-left:calc(10*var(--m))}#wm .wme b{font-size:calc(32*var(--m));font-weight:600;color:#ffe08a}#wm .wme small{font-size:calc(25*var(--m));color:#7ff0c8}#wm .wh .wb{margin-left:auto;height:calc(82*var(--m));padding:0 calc(16*var(--m));border-radius:calc(18*var(--m));border:calc(3*var(--m)) solid #7f6bd0;background:#1b1436;white-space:nowrap;font-size:calc(26*var(--m))}#wm .wh .wb+.wb{margin-left:0}
html.mp #sc,html.mp #core,html.mp #f0,html.mp #f1,html.mp #fd,html.mp #pg{display:none!important}
#mi{left:calc(108*var(--u));top:calc(24*var(--u));height:calc(150*var(--u));min-width:calc(560*var(--u));padding:calc(14*var(--u)) calc(30*var(--u));border-radius:calc(26*var(--u));background:#1b1436d9;border:calc(3*var(--u)) solid #ffcf5c;line-height:1.3;text-align:left;pointer-events:auto}#mi b{display:block;font-size:calc(46*var(--u));font-weight:600;color:#ffe08a;white-space:nowrap}#mi span{font-size:calc(34*var(--u));color:#7ff0c8;white-space:nowrap}#mi span.off{color:#ffb0a0}
#mq{left:50%;top:calc(24*var(--u));width:calc(620*var(--u));margin-left:calc(-310*var(--u));height:calc(92*var(--u));border-radius:calc(46*var(--u));background:#1b1436d9;border:calc(3*var(--u)) solid #7f6bd0;overflow:hidden;display:grid;place-items:center;font-size:calc(36*var(--u));white-space:nowrap}#mq i{position:absolute;left:0;top:0;bottom:0;background:#7a52d0aa}#mq span{position:relative}
#me{left:0;right:0;bottom:0;height:calc(40*var(--u));background:#0f0a26e6;border-top:calc(3*var(--u)) solid #ffcf5c;font-size:calc(28*var(--u));line-height:calc(38*var(--u));text-align:center}#me i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#c8f05a,#6fb52a)}#me span{position:relative;text-shadow:0 0 4px #000,0 0 4px #000}html.mp #hp{bottom:calc(60*var(--u));height:calc(142*var(--u))}html.mp #hp u{margin-bottom:calc(46*var(--u))}#msp{position:absolute;right:calc(40*var(--u));bottom:calc(20*var(--u));height:calc(40*var(--u));border-radius:calc(20*var(--u));border:calc(3*var(--u)) solid #8fd0ff;background:#0d1233;overflow:hidden;display:grid;place-items:center}#msp i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#7cc8ff,#2a6fe0)}#msp span{position:relative;font-size:calc(31*var(--u));line-height:1;color:#fff;text-shadow:0 0 calc(6*var(--u)) #0d1233,0 calc(3*var(--u)) 0 #0d1233}
#hud .ab .spc{position:absolute;inset:auto;right:calc(-6*var(--u));top:calc(-6*var(--u));width:calc(58*var(--u));margin:0;display:block;transform:none;height:calc(44*var(--u));padding:0;border-radius:calc(22*var(--u));background:#1d4fb0;border:calc(3*var(--u)) solid #8fd0ff;color:#fff;font-style:normal;font-size:calc(30*var(--u));line-height:calc(38*var(--u));text-align:center;z-index:2}html.mp .nosp>:not(.spc):not(kbd){filter:grayscale(1) brightness(.5)}html.mp #hud .nosp .spc{background:#5a2140;border-color:#ff8fa0}
#ms{right:calc(107*var(--u));top:calc(340*var(--u));display:grid;gap:calc(16*var(--u));justify-items:end}#ms button{height:calc(84*var(--u));min-width:calc(180*var(--u));padding:0 calc(28*var(--u));border-radius:calc(42*var(--u));background:#1b1436d9;border:calc(3*var(--u)) solid #7f6bd0;font-size:calc(36*var(--u));white-space:nowrap}html.mp #hud .bx#mm{top:calc(196*var(--u))}
#mg{left:50%;bottom:calc(230*var(--u));transform:translateX(-50%);height:calc(100*var(--u));padding:0 calc(44*var(--u));border-radius:calc(50*var(--u));background:linear-gradient(#5fe0ff,#2f86d8);color:#fff;border:calc(4*var(--u)) solid #fff;font-size:calc(42*var(--u));font-weight:600;white-space:nowrap;text-shadow:0 2px 3px #0d3a6a}#mg.no{background:#4a3f7a;border-color:#a99bd0}
#mz{right:calc(420*var(--u));top:calc(340*var(--u));width:calc(620*var(--u));max-height:calc(480*var(--u));overflow:auto;padding:calc(20*var(--u));border-radius:calc(26*var(--u));background:#1b1436f2;border:calc(3*var(--u)) solid #ffcf5c;font-size:calc(35*var(--u));display:grid;gap:calc(12*var(--u));pointer-events:auto;z-index:3}#mz .g{display:grid;grid-template-columns:1fr 1fr;gap:calc(10*var(--u))}#mz button{min-height:calc(76*var(--u));padding:0 calc(20*var(--u));border-radius:calc(18*var(--u));background:#352558;border:calc(2*var(--u)) solid #7f6bd0;white-space:nowrap}#mz p{margin:0;color:#cfc4ea;line-height:1.4}#mz .g button:nth-child(n+9){grid-column:1/-1}#mz .r{display:flex;align-items:center;gap:calc(14*var(--u))}#mz .r b{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#mz .r .fc{--s:calc(72*var(--u));border-radius:calc(14*var(--u))}#mz em{font-style:normal;color:#7ff0c8}
@media(orientation:portrait){#wm{--m:min(100vw/1500,100dvh/860)}#mi{left:calc(24*var(--u));top:calc(24*var(--u))}#mq{top:calc(196*var(--u))}#ms{right:calc(24*var(--u));top:calc(500*var(--u))}#mz{right:calc(24*var(--u));top:calc(720*var(--u))}#mg{bottom:calc(720*var(--u))}}`
document.head.append(st)
const wm=document.createElement('section');wm.className='scr';wm.id='wm';wm.hidden=true;$('#co').before(wm)
// หน้าแผนที่โลก/แผนที่ย่อยอยู่ใน wmap/index.html เปิดเป็นชั้นทับจอ ตัวละครยังอยู่ในแมพเดิมและยังเชื่อมต่ออยู่
let wf=null,wOn=false;const ex=()=>{sweep();if(HFX.embed)parent.postMessage('garden:exit',location.origin);else location.href='/'}
function wstate(){return{lv:GG.level(),all:WARP,here:cur>=0&&open?cur:D.m,town:T,inmap:open,nick:HFX.Net.nick||'ผู้เล่น',h:D.h,built:RG.length,name:HERO[D.h].name}}
function world(){lv=GG.level();if(!wf){wf=document.createElement('iframe');wf.id='wmf';wf.title='แผนที่โลก';wf.src='wmap/?v=13';wf.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:70;background:#0a1540';document.body.append(wf)}
 wf.hidden=false;wOn=true;if(open){HFX.clear();S.phase='pause'}wf.contentWindow?.WM?.open(wstate());wf.focus()}
function wshut(){if(!wf||!wOn)return;wf.hidden=true;wOn=false;if(open)S.phase='fight';window.focus()}
window.WMAP={state:wstate,go(i){if(!can(i))return;if(open&&cur===i){wshut();return}wshut();HFX.audio();go(i)},close(){if(open)wshut();else ex()},exit:ex,
 chars(){sweep();if(HFX.embed)parent.postMessage('garden:chars',location.origin);else location.href='char/?next=coop.html%3Fmap'},gear(){wshut();if(open)$('#ms .g').click();else HFX.gear(D.h,world)},solo(){sweep();location.href='adventure.html'},snd:k=>beep(k,.4)}

// ---- ลิงก์ชวนเพื่อน: ?map&j=<แมพ>-<แชนแนล>-<ปาร์ตี้> ----
let J=null;{const j=/[?&]j=(\d{1,2})-(\d{1,2})-([a-z0-9]{6})(?:&|$)/.exec(location.search);if(j&&M[j[1]-1]&&!M[j[1]-1].soon&&j[2]>0&&j[2]<=10){J={m:j[1]-1,ch:j[2]-1,c:j[3]};sel=J.m}}
const newCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>'abcdefghjkmnpqrstuvwxyz23456789'[x%31]).join('')
async function invite(){if(!P.c)setParty(newCode());auto_=false;const u=location.origin+'/garden/coop.html?map&j='+(cur+1)+'-'+(ch+1)+'-'+P.c;let ok=false;try{if(matchMedia('(pointer:coarse)').matches&&navigator.share){await navigator.share({title:'HOURFALL',text:'มาเล่นด้วยกันที่ '+M[cur].n,url:u});ok=true}else{await navigator.clipboard.writeText(u);ok=true}}catch(e){if(e.name==='AbortError')return}
 if(ok){panel('');Game.ban('ลิงก์พร้อมส่งแล้ว','เพื่อนกดลิงก์แล้วจะมาแชนแนล '+(ch+1)+' ปาร์ตี้เดียวกัน',-1)}else{const i=document.createElement('input');i.value=u;i.readOnly=true;i.setAttribute('aria-label','ลิงก์ชวนเพื่อน');i.style.cssText='font:inherit;width:100%;color:#fff;background:#120d33;border:0;padding:.4em';mz.append(i);i.select()}}
// ---- เข้าแมพ ----
const img=u=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=u});let busy=false
async function go(i,side_=0){if(busy||!can(i))return;busy=true;const from=open?cur:-1;const L=$('#ld');L.hidden=false;tx(L.querySelector('span'),'กำลังเข้า '+M[i].n);await new Promise(r=>setTimeout(r,60))
 try{sweep();if(cur!==i){const m=M[i];if(m.scene&&!bim)[bim,tlm]=await Promise.all([img('frame/bub.webp'),img('frame/tail.webp')]);if(m.scene&&!tip)[tim,til,nim,tip]=await Promise.all(['atlas','tiles','npc','props'].map(n=>img('town/'+n+'.webp')));const[bgi]=await Promise.all([img(m.sky||m.bg),window.MH?.need(i===T?[]:mons(i))]);HFX.look(m,bgi);cur=i}if(i===T&&!vim)vim=await img('town/voss.webp');if(window.SK2)await SK2.ready(D.h);
  D.m=sel=i;denT=now()+2500;save();lv=GG.level();S.mp=mp;mp.safe=i===T;mp.room=M[i].st?.room||0;Game.mapSetup(D.h,i===T?DUM.length:slots(i));const me=S.me;GG.level();me.nick=HFX.Net.nick||'';me.x=i===T?from>=0&&from<T?(gates().find(g=>M[g.to].r===M[from].r)?.x??PORT[1])-vr(75,120):vr(930,1530):side_?W-vr(140,260):vr(140,260);me.y=groundY(me.x);me.f=side_||i===T&&from>=0?-1:1;me.inv=2;me.sp=spMax();if(i===T){DUM.forEach((x,j)=>{const f=S.F[j+1];Game.mapMon(f,{k:0,s:0,x,lv,elite:false,hp:Math.round(mobHP(lv)),atk:1});Object.assign(f,{dum:1,dn:0,ox:x,inv:0,f:1});f.d.name='หุ่นซ้อม'});try{if(sessionStorage.getItem('hf-at')){me.x=1545;me.f=1;sessionStorage.removeItem('hf-at')}}catch(e){}}window.LEARN?.sync();R_=i===T?[]:S.F.slice(1).map((f,j)=>({f,t:j*.12}));document.documentElement.classList.add('co','mp');open=true;hp0=0;const jo=J&&J.m===i?J:null;J=null;{const u=$('#hp u');requestAnimationFrame(()=>{$('#msp').style.width=u.offsetWidth+'px'})}if(jo){setParty(jo.c);join(jo.ch)}else SEE?join(9):join();HFX.enter();HFX.cam.x=me.x;VFX.reset();panel('')
  $('#mg').hidden=true;Game.ban(M[i].n,i===T?'จุดนัดพบ · ไม่มีมอนสเตอร์':M[i].den!=null?'ห้องจ่าฝูง · เลเวล '+M[i].hi:RG[M[i].r].n+' · เลเวล '+M[i].lo+'-'+M[i].hi,-1)}catch(e){console.error(e);world()}
 L.hidden=true;busy=false}
function out(){$('#mn').hidden=true;HFX.menu(false);world()}

// ---- มอนสเตอร์: เกิดกระจายตามแท่น เลเวลไล่จากซ้ายไปขวา ----
let R_=[],denT=0,hp0=0,quiet=0,MY=[],lastTick=0
// ยอดดาเมจต่อมอนสเตอร์ตัวนี้ (ช่อง+รุ่น): ของเรา / ของเพื่อนแต่ละคน
const mineOf=f=>MY[f.i]?.g===f.gen?MY[f.i].v:0,theirs=(o,f)=>{const q=o.d?.[f.i];return q&&q[0]===f.gen?q[1]:0},left=f=>{let h=f.full-f.base-mineOf(f);for(const o of gh.values())h-=theirs(o,f);return h}
const bank=f=>{const d=Math.ceil(f.hx-f.hp);if(d>0){MY[f.i]=MY[f.i]?.g===f.gen?MY[f.i]:{g:f.gen,v:0};MY[f.i].v+=d;f.hx=f.hp;f.ag=8;f.tk=S.me;f.cq=0;dirty=true}}
function put_(f,q){const E=q.elite;Game.mapMon(f,{k:q.k,s:q.s,x:q.x,lv:q.lv,elite:E,hp:Math.round(mobHP(q.lv)*(E?7:1)),atk:Math.round(mobATK(q.lv)*(E?1.8:1))});Object.assign(f,{gen:q.gen,base:q.base,hx:f.full,tk:null,cq:9,ac:0,na:null,zt:0});MY[f.i]=null;if(E)D.e=0}
function spawn(f,elite){const m=M[cur];let best=null,bd=-1;for(let n=0;n<12;n++){const s=Math.random()<.4?0:1+(Math.random()*(surf.length-1)|0),q=surf[s],x=s?q.x+30+Math.random()*(q.w-60):200+Math.random()*(W-400),y=sy(s,x);let d=Math.abs(x-S.me.x)+Math.abs(y-S.me.y);for(const o of S.F)if(o.mob!=null&&!o.dead)d=Math.min(d,(Math.abs(o.x-x)+Math.abs(o.y-y))*1.7);if(d>bd){bd=d;best=[s,x]}}
 const[s,x]=best,Z=m.z.length,z=m.st.room?Math.random()*Z|0:clamp(x/W*Z|0,0,Z-1),l=clamp(m.lo+(x/W*(m.hi-m.lo+1)|0),m.lo,m.hi),L=elite?m.hi:l
 put_(f,{gen:(f.gen||Math.random()*8000|0)%9999+1,k:elite&&m.den!=null?m.den:m.z[z],lv:L,elite,base:0,s,x})
 if(elite)Game.ban(m.den>19?'บอสปรากฏ!':'จ่าฝูงปรากฏ!',f.d.name.replace('จ่าฝูง ','')+' · ดรอปของดีกว่าปกติ',-1)}
// ---- ของบนพื้น: ของใครของมัน เห็นเฉพาะเจ้าของ เดินใกล้แล้วดูดเข้าตัว · ทิ้งไว้ 14 วิ จะลอยมาหาเอง ไม่มีของหาย ----
let G_=[];const lootIm=new Image,gearIm=new Image,cardIm=new Image;lootIm.src='gear/loot.png?v=1';gearIm.src='gear/items.webp?v=2';cardIm.src='gear/cards.webp?v=9'
function spill(o,L){L.forEach((d,i)=>{const n=L.length,s=Math.max(0,o.s<0?o.ls||0:o.s),q=surf[s],lo=s?q.x+14:40,hi=s?q.x+q.w-14:W-40,x=clamp(o.x+(i-(n-1)/2)*Math.min(30,170/n)+vr(-6,6),lo,hi);if(d.t==='item'){const t={k:d.f[Math.random()*2|0]};d.show=t.k}G_.push({d,x:o.x,y:o.y-24,x1:x,s,y1:sy(s,x),vy:-vr(230,310),t:-i*.035,f:0,p:Math.random()*6})});if(L.some(d=>d.t==='card')){Game.snd('finish',.6);Game.ring?.(o.x,o.y-30,120,'#ff8fc0',.6)}while(G_.length>90)grab(G_.shift())}
function grab(e){const d=e.d,n=GG.take(d);if(d.t==='coin')tally(d.n);else if(n){S.nums.push({x:S.me.x+vr(-10,10),y:S.me.y-70,v:n,c:9,col:d.t==='ore'?['#ffc79a','#a9d6ff','#ff9fb0'][d.k]:d.t==='card'?'#ffb0e0':'#9ff5e6',t:0,say:1,mine:1});window.MMO?.log('i','ได้รับ '+n)}if(d.t==='card'){Game.ban(n,'เปิดหน้าการ์ดเพื่อใส่ในอุปกรณ์',0);Game.snd('finish',.6)}}
let cn_=0,cT=0;const tally=n=>{cn_+=n;cT=.25}
const flush=()=>{if(cn_&&S.me){S.nums.push({x:S.me.x,y:S.me.y-96,v:'+'+HFX.fmt(cn_)+' เหรียญ',c:9,col:'#ffe27a',t:0,say:1,mine:1});cn_=0}}
function sweep(){for(const e of G_)GG.take(e.d);G_=[];cn_=0}
function fall(dt){const m=S.me;if(cT>0&&(cT-=dt)<=0)flush();if(!G_.length)return;let got='';G_=G_.filter(e=>{e.t+=dt;if(e.t<0)return true;if(e.f){e.f+=dt;const k=Math.min(1,e.f/.28),q=k*k;e.x=e.fx+(m.x-e.fx)*q;e.y=e.fy+(m.y-30-e.fy)*q-Math.sin(k*Math.PI)*26;if(k>=1){grab(e);got=e.d.t;return false}return true}
  if(!e.dn){const k=Math.min(1,e.t/.55);e.x+=(e.x1-e.x)*Math.min(1,dt*6);e.vy+=900*dt;e.y+=e.vy*dt;if(e.vy>0&&e.y>=e.y1){e.y=e.y1;if(e.vy>170){e.vy*=-.35}else{e.dn=1;e.x=e.x1}}if(e.t>1.6){e.dn=1;e.x=e.x1;e.y=e.y1}return true}
  if(!m.dead&&(e.t>14||e.t>.8&&Math.abs(e.x-m.x)<(e.d.t==='card'||e.d.t==='item'?62:92)&&Math.abs(e.y-m.y)<76)){e.f=.001;e.fx=e.x;e.fy=e.y}return true});if(got)beep(got==='coin'?'tick':'go',got==='coin'?.18:.3)}
function ground(g,T){for(const e of G_){if(e.t<0)continue;const d=e.d,c=d.t==='card',it=d.t==='item',z=c?30:it?30:d.t==='coin'?18:24,bob=e.dn&&!e.f?Math.sin(T*3+e.p)*2-2:0;g.save();g.translate(e.x,e.y+bob);g.globalAlpha=1
  if(e.dn&&!e.f){g.fillStyle='#1b143655';g.beginPath();g.ellipse(0,-bob+1,z*.42,3,0,0,7);g.fill()}
  if((c||it)&&!e.f){const h=c?150:64,w=c?20:12,L=g.createLinearGradient(0,-h,0,0),k=c?'255,143,200':'140,200,255',a=(c?.75:.45)+.12*Math.sin(T*4+e.p);L.addColorStop(0,`rgba(${k},0)`);L.addColorStop(1,`rgba(${k},${a})`);g.fillStyle=L;g.beginPath();g.moveTo(-w*.55,-h);g.lineTo(w*.55,-h);g.lineTo(w,0);g.lineTo(-w,0);g.fill()}
  g.imageSmoothingEnabled=!(d.t==='coin'||d.t==='ore'||d.t==='dust');g.imageSmoothingQuality='high'
  if(c&&cardIm.width)g.drawImage(cardIm,d.k%5*256,(d.k/5|0)*352,256,352,-z/2,-z*1.375,z,z*1.375);else if(it&&gearIm.width)g.drawImage(gearIm,d.show*192,0,192,192,-z/2-2,-z-2,z+4,z+4);else if(lootIm.width){const i=d.t==='coin'?(HFX.calm?0:(T*8+e.p|0)%4):d.t==='ore'?4+d.k:8;g.drawImage(lootIm,i*64,0,64,64,-z/2,-z,z,z)}
  g.restore()}}
// มอนทุกเลเวลเข้าหาเองเมื่อเห็นผู้เล่น · เข้าหาเองพร้อมกันไม่เกิน 5 ตัวต่อคน (ตัวที่ถูกตีสวนได้ไม่จำกัด)
const MFLY_=new Set([0,3,7,9,10,11,12,26,50]),crowd=p=>S.F.reduce((n,o)=>n+(o.tk===p&&!o.dead),0)
const mp={guest:false,
 tick(dt){const w=now();lastTick=w;host=isHost(w);mp.guest=!host;fall(dt);
  for(const o of gh.values())place(o,w);
  for(const r of R_){const f=r.f;if(f.dead){if(host){r.t-=dt;if(M[cur].den!=null&&r===R_[0]){if(w>denT)spawn(f,true);continue}if(r.t<=0){spawn(f,M[cur].den==null&&D.e>=ELITE&&!S.F.some(f=>f.elite&&!f.dead));r.t=vr(4,7)}}continue}
   if(f.mob==null)continue;bank(f)
   for(const o of gh.values()){const v=theirs(o,f),p=o.p_??={},q=p[f.i];if(q&&q[0]===f.gen){if(v>q[1]){S.nums.push({x:f.x+vr(-14,14),y:f.y-40,v:HFX.fmt(v-q[1]),c:0,t:0,mine:false});f.hit=.14;f.ag=8;f.tk=o.u;f.cq=0;q[1]=v}}else p[f.i]=[f.gen,v]}
   const h=left(f);if(h<=0){Game.coKill(f,mineOf(f)>0?S.me:[...gh.values()].find(o=>theirs(o,f)>0)?.u||S.me);continue}f.hp=f.hx=Math.min(f.full,h)}
  const m=S.me;if(m.hp<hp0-1)quiet=0;else quiet+=dt;if(cur===T&&!m.dead){m.hp=m.full;sp(30*dt)}if(!m.dead&&quiet>4&&m.hp<m.full)m.hp=Math.min(m.full,m.hp+m.full*.03*dt);hp0=m.hp;if(m.dead)m.sp=spMax();else sp(3*(1+(m.g?.spr||0)/100)*dt)},
 hit(){sp(5)},gain:v=>sp(v),
 dummy(g,f,fy,t){dumb(g,f,fy,t)},
 // เจ้าภาพ: ไล่คนที่ตีหรือเข้าใกล้ อยู่บนแท่นตัวเอง · เครื่องอื่นเดินตามเจ้าภาพ
 calm(f,dt){if(f.dum){f.dir=0;f.dn=Math.max(0,(f.dn||0)-dt);const e=f.ox-f.x;if(Math.abs(e)>1)f.x+=e*Math.min(1,dt*3);f.idl=f.hit>0?0:(f.idl||0)+dt;if(f.idl>3)f.hp=f.full;return true}if(f.s<0)return true;const q=surf[f.s],lo=Math.max(60,q.x+24),hi=Math.min(W-60,q.x+q.w-24)
  // สัญญาณเจ้าภาพขาดเกิน 0.45 วิ: เดินเล่นต่อเองไปก่อน · เกิน 1.2 วิ: คิดเองเต็มตัว (ไล่และตีคนบนเครื่องนี้)
  const walk=()=>{f.wt-=dt;if(f.wt<=0){f.wt=vr(1,3.2);f.wd=[-1,1,0,-1,1][Math.random()*5|0];if(f.wd===f.nb&&S.time-(f.nt??-9)<.6)f.wd=-f.wd}if(f.x<lo||f.x>hi){f.wd=f.x<lo?1:-1;f.wt=Math.max(f.wt,1)}f.dir=(f.wd||0)*.42;return true}
  if(!host&&(f.nq=f.na?now()-f.na.T:now()-(f.n0||=now()))<1200){const n=f.na;if(f.nq>450)return walk();if(n){const run=n.v>45;f.wd=n.d;const age=Math.min(.4,(now()-n.T)/1000),tx_=n.x+n.d*gaitS(f,run)*age,e=tx_-f.x;if(n.s===f.s){f.x+=e*Math.min(1,dt*(Math.abs(e)>160?20:5));f.dir=n.d*(run?.8:.42)}else{f.s=f.ls=n.s;f.x=n.x;f.y=sy(n.s,n.x)}if(n.f)f.f=n.f}return true}
  const P=S.F.filter(p=>p.mob==null&&!p.dead&&!(p.hide>0)),fly=f.d.rg==='r';f.ag-=dt;if(f.tk&&(!P.includes(f.tk)||Math.abs(f.tk.x-f.x)>680))f.tk=null
  if(!f.tk||f.ag<=0){f.tk=null;let b=1e9;for(const p of P){const a=Math.abs(p.x-f.x);if(a<(f.elite?340:MFLY_.has(f.mob)?290:260)&&Math.abs(p.y-f.y)<64&&a<b&&(f.elite||p===f.tkl||crowd(p)<5)){b=a;f.tk=p}}f.tkl=f.tk;if(f.tk)f.ag=3}
  const o=f.tk;if(o){f.cq=0;const dx=o.x-f.x,a=Math.abs(dx),dy=Math.abs(o.y-f.y);if(a<f.d.r&&dy<(fly?150:46)){if(a>10)f.f=dx<0?-1:1;if(f.acd<=0&&!(o.inv>0)){Game.attack(f,o);f.ac=(f.ac||0)+1;f.tid=o.pup?o.pid:room?.me()||'';return true}}
   if(a>f.d.r*(fly?.7:.75)||o.s===f.s&&a>16&&dy>=(fly?150:46))f.dir=Math.sign(dx)*.8;if(f.x<lo&&f.dir<0||f.x>hi&&f.dir>0)f.dir=0;return true}
  f.cq=(f.cq||0)+dt;if(f.cq>5&&f.hp<f.full){f.base-=Math.ceil(f.full*.25*dt);if(left(f)>f.full)f.base+=left(f)-f.full|0}
  return walk()},
 // เลเวลต่างกันมาก: ตีตัวสูงกว่าเบาลง ตัวสูงกว่าตีเราแรงขึ้น
 mod(o,by){if(o.mob!=null){const d=o.ml-lv;return(d>3?Math.max(.15,1-.07*(d-3)):1)*(o.elite?1+(by.g?.el||0)/100:1)}const d=by.ml-lv;return d>0?1+.06*d:d<-10?.6:1},
 // ใครช่วยตีเกิน 10% ได้ EXP เต็ม · เพื่อนปาร์ตี้ที่อยู่ใกล้ได้ครึ่งหนึ่ง
 kill(o){bank(o);dirty=true;if(o.elite)denT=now()+45000;const r=R_.find(r=>r.f===o);if(r)r.t=vr(3.5,6.5);const sh=mineOf(o)/o.full;let w=sh>=.1?1:sh*8;if(w<.5&&!S.me.dead&&Math.abs(o.x-S.me.x)<900&&[...gh.values()].some(p=>mate(p)&&theirs(p,o)>0))w=.5;if(w<=0)return;if(sh>0)sp(8);const d=lv-o.ml,g=GG.stat(S.me.h),n=party();let e=w*GG.mexp(o.ml)*(o.elite?12:1)*(d>12?.35:d>7?.7:1)*(1+g.exp/100)*(1+.02*n);give(e);S.nums.push({x:o.x,y:o.y-62,v:'EXP +'+Math.round(e),c:9,col:'#c8f05a',t:0,say:1,mine:1})
  if(sh<=0){save();return}D.e++;D.q++;spill(o,GG.loot(o.mob,o.ml,o.elite,g,clamp(M[cur].r*.2+M[cur].j*.04+(o.elite?.15:0),0,.95)))
  if(D.q>=QN){D.q=0;const q=GG.mexp(Math.min(lv,M[cur].hi))*12;GG.dust(4);give(q);Game.ban('ภารกิจแมพสำเร็จ!','EXP +'+Math.round(q)+' · ผงเวลา +4',0);Game.snd('finish',.5)}save()},
 down(){},cards(){},
 hud(){buffTick();const m=M[cur],n=gh.size;tx($('#mi b'),m.n);const s=$('#mi span'),on=net==='ok';tx(s,on?`แชนแนล ${ch+1} · ผู้เล่น ${n+1} คน`:net==='wait'?'กำลังเชื่อมต่อ…':'ออฟไลน์ · เล่นต่อได้ตามปกติ');s.classList.toggle('off',net==='off');const tw=cur===T;$('#mq i').style.width=tw?0:D.q/QN*100+'%';tx($('#mq span'),tw?'เขตปลอดภัย · พบปะเพื่อนและเตรียมตัว':`ภารกิจ ล้มมอนสเตอร์ ${D.q}/${QN}`)
  const[e,nd]=GG.progress();$('#me i').style.width=Math.min(1,e/nd)*100+'%';tx($('#me span'),`เลเวล ${lv} · EXP ${HFX.fmt(e)} / ${HFX.fmt(nd)}`);tx($('#hp>b'),HERO[S.me.h].name);{const v=S.me.sp,x=spMax();$('#msp i').style.width=v/x*100+'%';tx($('#msp span'),'SP '+(v|0)+' / '+x);const s4=!!(window.LEARN?.load?.()||[])[3];$('#b4').hidden=!s4;for(let i=0;i<(s4?4:3);i++){const b=$('#b'+(i+1));const c=window.SK2?SK2.spOf(S.me,i):Game.SPC[S.me.h][i];tx(b.querySelector('.spc'),''+c);b.classList.toggle('nosp',v<c&&!(i===0&&S.me.wp))}}tx($('#ms .p'),P.c?`ปาร์ตี้ ${party()+1}/5`:'ปาร์ตี้');const g=gate(),b=$('#mg');b.hidden=!g;if(g?.npc){b.classList.remove('no');tx(b,g.npc.a+(matchMedia('(pointer:coarse)').matches?'':' (กดขึ้น)'))}else if(g){const o=can(g.to);b.classList.toggle('no',!o);tx(b,M[g.to].soon?M[g.to].n+' · เร็วๆ นี้':o?'ไป '+M[g.to].n+(matchMedia('(pointer:coarse)').matches?'':' (กดขึ้น)'):M[g.to].n+' ต้องเลเวล '+M[g.to].lo)}},
 mini(mc,X,Y){for(const o of gh.values())if(o.x!==undefined){mc.beginPath();mc.arc(X(o.x),Y(o.y)-7,7,0,7);mc.fillStyle=mate(o)?'#7ff0c8':'#5fc8ff';mc.fill();mc.lineWidth=2.5;mc.strokeStyle='#fff';mc.stroke()}for(const n of npcs()){mc.fillStyle='#ffe27a';mc.beginPath();mc.arc(X(n.x),Y(groundY(n.x))-8,6,0,7);mc.fill()}for(const g of gates()){mc.fillStyle=g.to===T?'#ffcf5c':'#5fe9ff';mc.fillRect(X(g.x)-4,Y(groundY(g.x))-22,8,20)}},
 back(g,T_){const T=T_;if(npcs().length)town(g,T);for(const q of gates()){if(cur===TOWN){tgate(g,q,T_);continue}const x=q.x,y=groundY(x),o=can(q.to),c=q.to===TOWN?'#ffd873':o?'#5fe0ff':'#a99bd0';g.save();g.translate(x,y);const K=q.to===TOWN?'g':'b',ok=GI['gate-'+K]&&GI['swirl-'+K];if(ok){const z=.32;g.save();g.translate(0,-(533-266)*z+6);swirl(g,'swirl-'+K,101*z,157*z,T);if(!o){g.fillStyle='#10142ecc';g.beginPath();g.ellipse(0,0,101*z,157*z,0,0,7);g.fill()}g.restore();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(GI['gate-'+K],-161.5*z,-533*z+6,323*z,533*z)}else{const L=g.createRadialGradient(0,-58,4,0,-58,86);L.addColorStop(0,c+'aa');L.addColorStop(1,c+'00');g.fillStyle=L;g.fillRect(-90,-150,180,180);g.fillStyle='#1b1436';g.beginPath();g.ellipse(0,-58,42,62,0,0,7);g.fill();g.fillStyle=q.to===TOWN?'#c9822a':o?'#2f6fd8':'#4a3f7a';g.beginPath();g.ellipse(0,-58,33,53,0,0,7);g.fill();g.lineWidth=4;for(let i=0;i<3;i++){const a=(HFX.calm?0:T*2.2)+i*2.1;g.strokeStyle=i%2?'#ffffffcc':c;g.beginPath();g.ellipse(0,-58,10+i*8,18+i*12,a*.3,a,a+2.4);g.stroke()}g.strokeStyle='#ffcf5c';g.lineWidth=6;g.beginPath();g.ellipse(0,-58,38,58,0,0,7);g.stroke();for(let i=0;i<12;i++){const a=i*Math.PI/6;g.fillStyle='#fff6e0';g.fillRect(Math.cos(a)*38-2,-58+Math.sin(a)*58-2,4,4)}}
   const ty=ok?-172:-128;g.font='600 15px Mitr';g.textAlign='center';g.lineWidth=5;g.lineJoin='round';g.strokeStyle='#1b1436';const t=M[q.to].n;g.strokeText(t,0,ty);g.fillStyle=o?'#e8fbff':'#cfc4ea';g.fillText(t,0,ty);if(cur===TOWN&&!o){g.font='600 12px Mitr';const u='เลเวล '+M[q.to].lo+' ขึ้นไป';g.strokeText(u,0,ty-18);g.fillStyle='#ffb0a0';g.fillText(u,0,ty-18)}g.restore()}},
 ghosts(g,u,T){ground(g,T);for(const o of gh.values()){const f=o.u;if(!f||o.x===undefined)continue;f.x=o.x;f.y=o.y;f.s=o.s;const y=o.s>=0?o.y+1:groundY(o.x);g.fillStyle=mate(o)?'#7ff0c855':'#5fc8ff44';g.strokeStyle=mate(o)?'#7ff0c8':'#5fc8ff';g.lineWidth=2;g.beginPath();g.ellipse(o.x,y,24,6,0,0,7);g.fill();g.stroke()}},
 tag(g,f,x,top){if(!f.elite&&Math.abs(f.x-S.me.x)>300&&!(f.hp<f.full))return;const d=f.ml-lv;g.font=(f.elite?'600 14':'11.5')+'px Mitr';g.textAlign='center';g.lineJoin='round';g.lineWidth=4;g.strokeStyle='#1b1436';const t='Lv.'+f.ml+' '+f.d.name;g.strokeText(t,x,top-5);g.fillStyle=f.elite?'#ffcf5c':d>3?'#ff8a8a':d<-7?'#b9b0d8':'#fff';g.fillText(t,x,top-5)},
 plates(g,u,cx,VW,VH,T){g.textAlign='center';g.lineJoin='round';for(const o of gh.values()){if(o.x===undefined||o.x<cx-60||o.x>cx+VW+60)continue;const y=o.y-116;if(o.say&&o.sayT>now())bubble(g,o.x,y,SAY[o.say-1],u)}if(myT>now()&&S.me)bubble(g,S.me.x,S.me.y-116,SAY[my-1],u)}}
// ประตูเมือง: แสงวนหน้าปัดนาฬิกาในช่องประตู และป้ายชื่อแมพ
function tgate(g,q,t){const o=can(q.to),c=o?'#5fe0ff':'#a99bd0',x=q.x+1,b=GY-FT,l=x+(131-185)*SS,w=104*SS,y=b-(395-177)*SS,h=117*SS,mx=l+w/2,my=y+h/2,k=HFX.calm?0:t;g.save();g.beginPath();g.rect(l,y,w,h);g.clip();g.fillStyle=o?'#123a8c':'#2a2150';g.fillRect(l,y,w,h);const L=g.createRadialGradient(mx,my,2,mx,my,h*.62);L.addColorStop(0,o?'#e8fdff':'#cfc4ea');L.addColorStop(.35,c+'cc');L.addColorStop(1,c+'00');g.fillStyle=L;g.fillRect(l,y,w,h);if(GI['swirl-b']){g.save();g.translate(mx,my);swirl(g,'swirl-b',w*.72,h*.72,t);if(!o){g.fillStyle='#10142ecc';g.fillRect(-w,-h,w*2,h*2)}g.restore()}else{g.lineWidth=3.5;g.lineCap='round';for(let i=0;i<4;i++){const a=k*(1.8-i*.25)+i*1.7;g.strokeStyle=i%2?'#ffffffcc':c;g.beginPath();g.ellipse(mx,my,7+i*8,9+i*9,0,a,a+2.3);g.stroke()}g.fillStyle='#fff6e0';for(let i=0;i<12;i++){const a=i*Math.PI/6+k*.3;g.fillRect(mx+Math.cos(a)*27-1.5,my+Math.sin(a)*32-1.5,3,3)}}g.restore()
 g.save();if(S.me&&Math.abs(S.me.x-x)<115&&S.me.y<510)g.globalAlpha=.25;g.textAlign='center';g.lineJoin='round';const n=RG[M[q.to].r].n,u='เลเวล '+M[q.to].lo+(o?'-'+RG[M[q.to].r].hi:' ขึ้นไป');g.font='600 15px Mitr';const W_=Math.max(g.measureText(n).width,60)+30,Y=b-395*SS-14;g.fillStyle='#1b1436';g.beginPath();g.roundRect(x-W_/2-3,Y-39,W_+6,46,9);g.fill();g.fillStyle='#e8b23c';g.beginPath();g.roundRect(x-W_/2,Y-36,W_,40,7);g.fill();g.fillStyle=o?'#1f2c6c':'#3a315e';g.beginPath();g.roundRect(x-W_/2+3,Y-33,W_-6,34,5);g.fill();g.fillStyle=o?'#fff3c8':'#cfc4ea';g.fillText(n,x,Y-16);g.font='600 11.5px Mitr';g.fillStyle=o?'#8ff0ff':'#ffb0a0';g.fillText(u,x,Y-3);g.restore()}
// หุ่นซ้อมในเมือง: เสาไม้ลำตัวฟาง โยกเมื่อโดนตี ล้มแล้วลุกเอง
function dumb(g,f,fy,t){const x=f.x,y=f.y+1-(f.lift||0),h=f.hit>0?f.hit/.14:0,d=f.dn>0?Math.sin(Math.min(1,(1-f.dn)*5)*1.57)*Math.min(1,f.dn*4):0,r=Math.sin(t*34)*.09*h+d*1.25;g.fillStyle='#1b143644';g.beginPath();g.ellipse(x,fy,24,5,0,0,7);g.fill()
 const B=(c,x,y,w,h,r=2)=>{g.fillStyle='#24140c';g.beginPath();g.roundRect(x-2,y-2,w+4,h+4,r+2);g.fill();g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
 g.save();g.translate(x,y);B('#6d4526',-17,-7,34,6,3);g.rotate(r);B('#8a5a30',-4,-24,8,20);B('#a87642',-30,-47,60,7,3);B('#d9b066',-15,-54,30,33,7);g.fillStyle='#b98a3e';for(let i=0;i<5;i++)g.fillRect(-13+i*6,-52,1.6,29);g.fillStyle='#8c2f2a';g.fillRect(-15,-34,30,4);g.fillRect(-15,-47,30,3)
 for(const[q,c]of[[8.5,'#f7ecd0'],[6,'#c8402f'],[3.2,'#f7ecd0']]){g.fillStyle=c;g.beginPath();g.arc(0,-40,q,0,7);g.fill()}B('#e6c37c',-10,-74,20,18,8);g.fillStyle='#8c2f2a';g.fillRect(-10,-62,20,3);g.fillStyle='#24140c';g.fillRect(1,-69,2.4,4);g.fillRect(6,-69,2.4,4)
 if(h>.2){g.globalAlpha=.4*h;g.fillStyle='#fff';g.fillRect(-15,-54,30,33);g.globalAlpha=1}if(f.fz2>0){g.globalAlpha=.4;g.fillStyle='#9fe4ff';g.beginPath();g.roundRect(-17,-76,34,56,8);g.fill();g.globalAlpha=1}g.restore()
 const T_=y-86;g.fillStyle='#1b1436';g.fillRect(x-21,T_-1,42,6);g.fillStyle='#ff6d8a';g.fillRect(x-20,T_,40*Math.max(0,f.hp/f.full),4);g.font='600 11.5px Mitr';g.textAlign='center';g.lineJoin='round';g.lineWidth=4;g.strokeStyle='#1b1436';const n=f.dn>0?'ล้มแล้ว!':'หุ่นซ้อม';g.strokeText(n,x,T_-5);g.fillStyle=f.dn>0?'#ffe27a':'#fff';g.fillText(n,x,T_-5)}
// ภาพเคลื่อนไหวในเมือง: ธงราว น้ำพุ และ NPC (หันหาผู้เล่นที่เดินมาใกล้)
function town(g,t){const c=HFX.calm;g.save();const B=GY-FT,fl=(x,y,r,c,a)=>{const G=g.createRadialGradient(x,y,1,x,y,r);G.addColorStop(0,c);G.addColorStop(1,c.slice(0,7)+'00');g.globalAlpha=a;g.fillStyle=G;g.fillRect(x-r,y-r,r*2,r*2)}
 g.globalCompositeOperation='lighter';const k=c?0:t;fl(190+(212-285)*HS,B-150*HS,44,'#ff8a2a',.34+.1*Math.sin(k*9)+.06*Math.sin(k*23));for(const x of[(150-285)*HS,(422-285)*HS])fl(1690+x,B-255*HS,30,'#ff6a3a',.3+.05*Math.sin(k*2.2+x))
 for(const[n,x,q,f]of PROPS)if(n==='lampp')fl(x+(f?-1:1)*(162-107)*q,B+4-203*q,40,'#ff7a3a',.32+.05*Math.sin(k*2+x));else if(n==='lant')fl(x,B+4-182*q,26,'#ffd060',.4+.06*Math.sin(k*2.6+x))
 g.globalCompositeOperation='source-over'
 const fs=.62,fx=FX-319*fs/2,fy=B+4-327*fs;for(const[X,Y,w,h]of[[72,128,24,104],[128,156,64,94],[228,128,24,104]])for(let i=0;i<w/5;i++){const p=((c?.4:t*1.3)+i*.37+X*.01)%1;g.globalAlpha=.75*Math.sin(p*Math.PI);g.fillStyle='#f2ffff';g.fillRect(fx+(X+i*5+1)*fs,fy+(Y+h*p*.86)*fs,1.6,7)}
 for(let i=0;i<9;i++){const p=((c?.3:t*.9)+i*.29)%1,x=fx+[84,160,240][i%3]*fs+((i*7)%11-5)*1.6;g.globalAlpha=.8*(1-p);g.strokeStyle='#e8ffff';g.lineWidth=1.3;g.beginPath();g.ellipse(x,fy+[232,248,232][i%3]*fs,2+p*9,.8+p*2.4,0,0,7);g.stroke()}g.globalAlpha=1
 for(const[ni,n]of npcs().entries()){const b=NP[n.k]||[(c?0:Math.floor(t*6)%10)*256,0,256,240,120],im=n.k===4?vim:nim;if(!im)break;const y=groundY(n.x),me=S.me,near=me&&Math.abs(me.x-n.x)<60&&me.s===0,q=78/336,f=me&&me.x<n.x?-1:1,br=c?0:Math.sin(t*2.4+n.x)*.02
  g.fillStyle='#1b143644';g.beginPath();g.ellipse(n.x,y+1,30,6,0,0,7);g.fill();g.save();g.translate(n.x,y+2);g.scale(f*(1-br*.6),1+br*.6);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';{const z=n.k===4?.38:q;g.drawImage(im,b[0],b[1],b[2],b[3],-b[4]*z,-b[3]*z,b[2]*z,b[3]*z)}g.restore();if(n.k===3){g.save();g.globalCompositeOperation='lighter';fl(n.x+f*(182-98)*q,y+2-118*q,26,'#ffb040',.42+.06*Math.sin((c?0:t)*3));g.restore()}
  g.textAlign='center';g.lineJoin='round';g.font='600 13px Mitr';g.lineWidth=4.5;g.strokeStyle='#1b1436';g.strokeText(n.n,n.x,y+18);g.fillStyle='#ffe27a';g.fillText(n.n,n.x,y+18)
  const k=t/4+ni;if(near||(k|0)%4===0)nbub(g,n.x,y-(near?120:88),near?n.a:n.t[(k/4|0)%n.t.length]);else{const j=c?0:Math.sin(t*3)*3;g.fillStyle='#ffcf5c';g.strokeStyle='#1b1436';g.lineWidth=2.5;g.beginPath();g.moveTo(n.x,y-86+j);g.lineTo(n.x+8,y-98+j);g.lineTo(n.x-8,y-98+j);g.closePath();g.stroke();g.fill()}}g.restore()}
// กล่องคำพูด NPC: กรอบกรมท่าขอบทอง ขยายตามข้อความ
function nbub(g,x,y,t){if(!bim)return bubble(g,x,y,t,.72);g.save();g.font='600 11px Mitr';g.textAlign='center';const k=.19,c=62*k,w=Math.max(46,g.measureText(t).width+26),h=27,X=x-w/2,Y=y-h;g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';for(const[sy,sh,dy,dh]of[[0,62,Y,c],[62,60,Y+c,h-2*c],[122,62,Y+h-c,c]])for(const[sx,sw,dx,dw]of[[0,62,X,c],[66,72,X+c,w-2*c],[142,62,X+w-c,c]])g.drawImage(bim,sx,sy,sw,sh,dx,dy,dw+.3,dh+.3);g.drawImage(tlm,0,0,56,58,x-28*k,Y+h-18*k,56*k,58*k);g.fillStyle='#ffeec0';g.fillText(t,x,Y+h/2+4);g.restore()}
const bubble=(g,x,y,t,u)=>{g.font=`600 ${13*u}px Mitr`;const w=g.measureText(t).width+20*u,h=24*u;g.fillStyle='#fff';g.strokeStyle='#1b1436';g.lineWidth=2.5*u;g.beginPath();g.roundRect(x-w/2,y-h,w,h,9*u);g.fill();g.stroke();g.beginPath();g.moveTo(x-5*u,y-1);g.lineTo(x,y+7*u);g.lineTo(x+5*u,y-1);g.fill();g.fillStyle='#2a1f4e';g.fillText(t,x,y-h*.3)}
// SP: สูงสุด 100 + INT และอุปกรณ์ · ตีโดน +5 ล้มมอนสเตอร์ +8 ฟื้นเอง 3/วิ (INT เร่งให้เร็วขึ้น) เลเวลอัพเต็ม
const spMax=()=>100+(S.me.g?.sp||0),sp=v=>{const m=S.me;m.sp=clamp((m.sp||0)+v,0,spMax())}
function give(e){const u=GG.exp(e);if(u){lv=u;GG.close?.();const h=S.me.h,p=S.me.hp/S.me.full;Game.gearUp(S.me,GG.stat(h));S.me.hp=S.me.full*Math.max(p,.6);S.me.sp=spMax();Game.ban('เลเวล '+u+'!',M.some(m=>m.lo===u&&!m.soon)?'เปิดแมพใหม่แล้ว':'ได้แต้มสถานะ 5','up');Game.snd('finish',.5);VFX&&Game.burst(S.me.x,S.me.y-30,30,['#ffe27a','#fff','#c8f05a'],240);put({l:lv})}}

// ---- บัฟปาร์ตี้: มีเพื่อนในปาร์ตี้อยู่แมพเดียวกัน แต่ละสายอาชีพให้ค่าทั้งกลุ่ม (นับสายละ 1 ครั้ง รวมตัวเราด้วย) ----
const CLS=[1,0,2,3,1,2,0,4,4,2,2,0,4,3,4],PB=[['แนวหน้า','dr',2,'ลดดาเมจ +2%'],['จู่โจม','cr',1,'คริติคอล +1%'],['จอมเวท','pw',1,'ATK/MATK +1%'],['สนับสนุน','sp',25,'SP +25'],['พลิกแพลง','mv',3,'เดินเร็ว +3%']]
const buffs=()=>{if(!S.me||!P.c)return[];const s=new Set;for(const o of gh.values())if(mate(o))s.add(CLS[o.h]);if(!s.size)return[];s.add(CLS[S.me.h]);return[...s].sort()}
{const st0=GG.stat;GG.stat=h=>{const g=st0(h);if(open&&h===S.me?.h)for(const i of buffs())for(const k of PB[i][1]==='pw'?['pw','atk','matk']:[PB[i][1]])g[k]=Math.round(((g[k]||0)+PB[i][2])*10)/10;return g}}
let bK='';function buffTick(){const k=buffs().join();if(k===bK)return;bK=k;const m=S.me,p=m.hp/m.full;Game.gearUp(m,GG.stat(m.h));m.hp=m.full*p;m.sp=Math.min(m.sp||0,spMax());if(k)Game.ban('บัฟปาร์ตี้',buffs().map(i=>PB[i][3]).join(' · '),0)}
// ---- ประตูไปแมพข้าง ๆ ----
const near=()=>clamp((lv-1)/10|0,1,RG.length-2),gates=()=>cur===T?PORT.map((x,i)=>({x,to:(near()-1+i)*5,b:0})):[...(cur>0?[{x:70,to:cur-1,b:1},{x:345,to:T,b:0}]:[{x:70,to:T,b:0}]),...(cur<T-1?[{x:W-70,to:cur+1,b:0}]:[])]
const gate=()=>{if(!S.me||S.me.dead||S.me.s!==0)return null;const x=S.me.x,n=npcs().find(n=>Math.abs(x-n.x)<60);return n?{npc:n}:gates().find(g=>Math.abs(x-g.x)<60)||null}
function pass(){const g=open&&gate();if(!g)return;if(g.npc){beep('tick',.4);g.npc.do();return}if(can(g.to)){beep('go',.5);go(g.to,g.b)}else beep('tick',.4)}
addEventListener('keydown',e=>{if(!open||HFX.scr!=='hud'||e.repeat)return;if(e.code==='ArrowUp'){e.preventDefault();pass()}if(e.code==='Enter'){e.preventDefault();panel(pn==='chat'?'':'chat')}})

// ---- ออนไลน์ ----
const SAY=['สวัสดี!','ไปด้วยกันไหม','ช่วยด้วย!','ขอบคุณนะ','เก่งมาก!','รอแป๊บนึง','ทางนี้!','ฮ่าๆๆ',...['ทุ่งซากุระ','ลานหอระฆัง','ป่านกฮูกทอง'].map(n=>'หาเพื่อนไป'+n)],MAXP=18
let host=true,hostId='',hostT=0,jt=0,dirty=false,lastB=0,lastD=0,live=false
let room=null,net='off',ch=0,auto_=true,tried=0,connT=0,gh=new Map(),my=0,myT=0,seq=1+(Math.random()*1e6|0),lastS='',lastT=0,actN=0,actA=null
const P={c:'',inv:null,no:{}};try{const c=sessionStorage.getItem('hf-party');if(/^[a-z0-9]{6}$/.test(c))P.c=c}catch(e){}
const setParty=c=>{P.c=c;try{c?sessionStorage.setItem('hf-party',c):sessionStorage.removeItem('hf-party')}catch(e){}put({q:c||null});if(pn)panel(pn)}
const mate=o=>!!P.c&&o.q===P.c,party=()=>{let n=0;for(const o of gh.values())if(mate(o))n++;return Math.min(4,n)}
let HB=0;const hbN=()=>S.me?.g?.hb||0   // พลังฮีลตาม MATK ส่งให้เพื่อนเมื่อเปลี่ยน
const put=o=>{if(room)room.presence(o).catch?.(()=>{})}
const int=(v,a,b)=>Number.isFinite(v)?clamp(Math.round(v),a,b):a
function part(){if(room){room.close();room=null}for(const o of gh.values())bye(o);gh.clear();if(S.mp)Game.pupSync([]);net='off';jt=0;live=false}
// เจ้าภาพ = คนที่พร้อมและเข้ามาก่อนสุด · เงียบเกิน 1.2 วิถือว่าหลุด
const active=()=>open&&!document.hidden&&S.phase==='fight'&&HFX.scr==='hud'
function isHost(w){if(net!=='ok'||!gh.size)return true;let b=jt?[jt,room.me()||'~']:null,id=jt?'me':'';for(const o of gh.values()){if(!o.w||o.bad)continue;if(!b||o.w<b[0]||o.w===b[0]&&o.id<b[1]){b=[o.w,o.id];id=o.id}}
 if(id!==hostId){hostId=id;hostT=w}if(id&&id!=='me'){const o=gh.get(id);if(o&&w-Math.max(hostT,o.bT||0)>1200){o.bad=1;return host}}return id==='me'||!id&&!jt&&host}
// คนออก: ดาเมจที่เขาทำไว้ยังอยู่กับมอนสเตอร์
function bye(o){for(const r of R_){const v=theirs(o,r.f);if(v)r.f.base+=v}}
const packB=()=>R_.map(({f})=>[f.gen||0,f.mob??0,f.ml||1,(f.elite?1:0)|(f.dead?2:0),f.base|0,f.x|0,Math.max(0,f.s),f.dead?0:Math.sign(Math.abs(f.vx)<8?0:f.vx),f.f>0?1:-1,f.ac||0,f.tid||'']).join(';')
function readB(o,str){if(typeof str!=='string'||str.length>3000)return;o.b_=str;o.bT=now();o.bad=0;if(jt&&(isHost(now())||hostId!==o.id))return;const L=str.split(';');if(L.length!==R_.length)return
 L.forEach((t,j)=>{const v=t.split(','),n=v.slice(0,10).map(Number);if(v.length!==11||n.some(x=>!Number.isFinite(x)))return;const f=R_[j].f,[gen,k,ml,fl,base,x,s,d,fc_,ac]=n;if(!mons(cur).includes(k)||!surf[s])return;const X=clamp(x,16,W-16)
  if(fl&2){if(f.gen===gen&&!f.dead&&f.mob!=null&&(f.zt=(f.zt||0)+1)>4){f.dead=1e9;f.at=null}else if(f.gen!==gen){f.gen=gen;f.dead=1e9}return}
  if(f.gen!==gen||f.mob==null||f.dead&&left({...f,base})>0&&(f.zt=(f.zt||0)+1)>7){const keep=f.gen===gen?MY[f.i]:null;put_(f,{gen,k,lv:clamp(ml,1,M[cur].hi),elite:!!(fl&1),base,s,x:X});if(keep)MY[f.i]=keep;f.ac=ac}
  if(f.dead)return;f.base=base;f.zt=0;{const p=f.na,t=now(),g=p?t-p.T:0;f.na={x:X,s,d:Math.sign(d),f:fc_<0?-1:1,T:t,v:p&&p.s===s&&g>60&&g<900?Math.abs(X-p.x)/g*1000:0};f.n0=0}
  if(ac!==f.ac){f.ac=ac;const g=v[10]===room.me()?S.me:gh.get(v[10])?.u;if(g&&!g.dead&&!(f.st>0||f.fz>0))Game.attack(f,g)}})}
// ปุ่มพัก แท็บถูกซ่อน หรือเครื่องค้าง: ส่งต่อหน้าที่เจ้าภาพให้คนอื่น
function duty(t){const a=active();if(net!=='ok')return;if(a&&live&&jt&&t-lastTick>2500&&gh.size){jt=0;live=false}if(a===live&&(!a||jt))return;live=a;if(!a){jt=0;put({w:null});return}
 const H=[...gh.values()].filter(o=>o.w&&!o.bad&&o.b_);jt=0;if(H.length){H.sort((a,b)=>a.w-b.w);readB(H[0],H[0].b_)}jt=Date.now();put({w:jt})}
document.addEventListener('visibilitychange',()=>duty(now()))
// เปิดเกมใหม่เริ่มที่แชนแนล 1 เสมอ ทุกคนจะได้เจอกัน (เต็มแล้วค่อยเลื่อน) · เดินข้ามแมพอยู่แชนแนลเดิม
let first=true;function join(c){part();ch=c??(first?0:D.ch);first=false;auto_=c===undefined;connect()}
function connect(){net='wait';connT=now();gh.clear();lastS='';const r=room=HFRoom.room('maph-'+(cur+1)+'-'+(ch+1))
 r.onConnection(v=>{if(r!==room)return;if(v){net='ok';tried=0;jt=0;live=false;if(!SEE)D.ch=ch;save();put({z:window.LEARN?.code()||null,n:HFX.Net.nick||null,h:S.me?.h??D.h,l:lv,k:HB=hbN(),y:WG.code(),q:P.c||null,m:pose(),c:null,v:null,w:null,b:null,d:null})}else if(net!=='wait'){net='wait';connT=now()}});r.onPeers(c=>{if(r===room)peers(c)})}
function hop(){part();ch=(ch+1)%10;connect()}
function peers({peers:L}){if(auto_&&L.length>MAXP&&tried<9){tried++;hop();return}const seen=new Set;let fresh=false,re=false
 for(const p of L){if(p.sameTab)continue;const q=p.presence;if(!q||typeof q!=='object'||!Array.isArray(q.m)||seen.size>=24)continue;seen.add(p.peer);let o=gh.get(p.peer);if(!o){o={id:p.peer,b:[],t:Math.random()*5,f:1,vx:0,vy:0,s:0,at:null,cs:Array.isArray(q.c)?q.c[1]:0,vs:Array.isArray(q.v)?q.v[2]:0};gh.set(p.peer,o);fresh=true}
  {const h=HERO[q.h]?q.h:0;if(!o.u||o.h!==h){o.u=Game.mkPup(h);o.u.pid=p.peer;re=true}o.h=h}o.l=int(q.l,1,300);o.u.lv_=o.l;o.u.hb=int(q.k,0,120);o.u.ld=window.LEARN?.read(q.z);o.u.wing=WG.read(q.y,o.h);o.u.gls=GL.read(q.y,o.h);o.u.aur=AU.read(q.y,o.h);o.u.hat=HT.read(q.y,o.h);o.w=Number.isFinite(q.w)&&q.w>0?q.w:0
  if(q.d!==o.ld){o.ld=q.d;const d={};if(Array.isArray(q.d))for(const e of q.d.slice(0,SLOTS))if(Array.isArray(e)&&Number.isInteger(e[0])&&e[0]>0&&e[0]<=SLOTS&&Number.isFinite(e[1])&&e[2]>=0&&e[2]<1e7)d[e[0]]=[e[1],Math.round(e[2])];o.d=d}
  if(q.b&&q.b!==o.b_)readB(o,q.b);o.n=HFX.Net.nameOf({presence:{n:typeof q.n==='string'?q.n:''}});o.u.nick=o.n;o.q=typeof q.q==='string'&&/^[a-z0-9]{6}$/.test(q.q)?q.q:''
  if(q.m!==o.lm){o.lm=q.m;const v=q.m.map(Number);o.b.push({T:now(),x:int(v[0],0,W),y:int(v[1],-4000,1200),s:int(v[2],-1,surf.length-1),vx:int(v[3],-900,900),vy:int(v[4],-900,900),f:v[5]>0?1:-1,a:int(v[6],0,6),k:int(v[7],0,1e6),d:v[8]?1:0,hp:int(v[9]??100,0,100)});if(o.b.length>8)o.b.shift()}
  if(Array.isArray(q.c)&&q.c[1]!==o.cs){o.cs=q.c[1];const k=int(q.c[0],0,SAY.length);if(k){o.say=k;o.sayT=now()+3500;window.MMO?.log('c',(o.n||'เพื่อน')+': '+SAY[k-1])}}
  if(Array.isArray(q.v)&&q.v[2]!==o.vs){o.vs=q.v[2];if(q.v[0]===room.me()&&/^[a-z0-9]{6}$/.test(q.v[1])&&q.v[1]!==P.c&&!(P.no[p.peer]>now())){P.inv={id:p.peer,n:o.n,c:q.v[1]};beep('go',.4);panel('inv')}}}
 for(const[k,o]of gh)if(!seen.has(k)){bye(o);gh.delete(k);re=true}if(re&&S.mp)Game.pupSync([...gh.values()].map(o=>o.u));if(fresh)lastS=''}
// ตำแหน่งคนอื่น: เล่นย้อนหลัง 0.2 วิแล้วไล่ระหว่างจุดที่ได้รับ
function place(o,w){const dt=Math.min(.1,(w-(o.lt||w))/1000);o.lt=w;o.t+=dt;const B=o.b;if(!B.length)return;const T=w-200;let a=B[0],b=null;for(const q of B)if(q.T<=T)a=q;else{b=q;break}
 let x,y;if(b&&b!==a&&T>=a.T&&Math.hypot(b.x-a.x,b.y-a.y)<420){const gap=Math.min(b.T-a.T,450),k=clamp(1-(b.T-T)/gap,0,1);x=a.x+(b.x-a.x)*k;y=a.y+(b.y-a.y)*k}else{const e=clamp((T-a.T)/1000,0,.45);x=a.x+a.vx*e;y=a.s<0?Math.min(a.y+a.vy*e+500*e*e,groundY(a.x)):a.y}
 x=clamp(x,16,W-16);if(a.s>=0&&(!b||b.s===a.s)&&surf[a.s])y=sy(a.s,x);if(o.x===undefined||Math.hypot(o.x-x,o.y-y)>300){o.x=x;o.y=y}else{const k=1-Math.pow(.0001,dt);o.x+=(x-o.x)*k;o.y+=(y-o.y)*k}
 o.s=a.s;o.vx=a.vx;o.vy=a.vy;o.f=a.f;o.dead=a.d;const f=o.u;if(!f)return;if(o.dead)f.dead=1e9;else if(f.dead){f.dead=0;f.at=null}Object.assign(f,{x:o.x,y:o.y,s:o.s,ls:o.s<0?f.ls:o.s,vx:a.vx,vy:a.vy,jumps:o.s<0?1:0,st:0,fz:0});if(!f.at)f.f=a.f;f.hp=Math.max(1,f.full*a.hp/100);if(a.k!==o.k){if(o.k!==undefined&&a.a>1){f.f=a.f;Game.pupAct(f,a.a)}o.k=a.k}}
function pose(){const m=S.me;if(!m)return[150,700,0,0,0,1,0,0,0,100];return[m.x|0,m.y|0,m.s,Math.abs(m.vx)<12?0:m.vx|0,m.s<0?m.vy|0:0,m.f>0?1:0,m.at?m.at.m===9?3+(m.at.i|0):m.at.m:0,actN,m.dead?1:0,Math.ceil(m.hp/m.full*100)]}
// ส่งเมื่อท่าทางเปลี่ยน ยืนนิ่งไม่ส่ง และไม่ส่งเลยถ้าไม่มีคนอื่นในแมพ (ประหยัดโควตาเซิร์ฟเวอร์)
function send(){if(!open)return;const t=now();if(net==='wait'&&t-connT>12000)net='off';if(net!=='ok'||!S.me)return;const m=S.me;if(m.at&&m.at!==actA)actN++;actA=m.at;duty(t);if(!gh.size){lastS='';return}
 if(host&&jt&&R_.length&&t-lastB>200&&active()){lastB=t;put({b:packB()})}if(dirty&&t-lastD>90){dirty=false;lastD=t;const L=[];for(const{f}of R_){const v=mineOf(f);if(v)L.push([f.i,f.gen,v])}put({d:L.length?L:null})}
 if(HB!==hbN())put({k:HB=hbN()})
 const p=pose(),sig=[p[2],Math.sign(p[3]),p[5],actN,p[8],Math.ceil(p[9]/10)].join(),mv=p[3]||p[2]<0,gap=sig!==lastS?90:mv?p[2]<0?130:260:1e9;if(t-lastT<gap)return;lastT=t;lastS=sig;put({m:p})}
setInterval(send,45)

// ---- ปุ่มและแผงในแมพ ----
const add=(t,id,h)=>{const e=document.createElement(t);e.id=id;e.innerHTML=h;$('#hud').append(e);return e}
add('button','mi','<b></b><span></span>').onclick=()=>panel(pn==='ch'?'':'ch');add('div','mq','<i></i><span></span>');add('div','me','<i></i><span></span>');add('div','ms','<button class="c">แชต</button><button class="p">ปาร์ตี้</button><button class="g">อุปกรณ์</button>')
add('button','mg','').onclick=pass;{const u=document.createElement('div');u.id='msp';u.innerHTML='<i></i><span></span>';$('#hp').append(u);{const b=document.createElement('button');b.className='ab';b.id='b4';b.hidden=true;b.innerHTML='<i class="si"></i><em class="n"></em><kbd>F</kbd>';$('#b3').after(b);HFX.press('#b4',()=>HFX.doSkill(3))}for(let i=0;i<4;i++){const c=document.createElement('em');c.className='spc mpo';$('#b'+(i+1)).append(c)}}
const mz=add('div','mz','');mz.hidden=true;for(const e of['msp','mi','mq','me','ms','mg','mz'])$('#'+e).classList.add('mpo')
{const s=document.createElement('style');s.textContent='html:not(.mp) .mpo,html:not(.mp) #b4,#b4[hidden]{display:none!important}#b4{--n:6;--w:calc(152*var(--u));right:calc(536*var(--u));bottom:calc(330*var(--u))}@media not all and (hover:hover) and (pointer:fine){#b4{--w:calc(160*var(--u));right:calc(500*var(--u));bottom:calc(408*var(--u))}}';document.head.append(s)}
let pn='';$('#ms .c').onclick=()=>panel(pn==='chat'?'':'chat');$('#ms .p').onclick=()=>panel(pn==='party'?'':'party');$('#ms .g').onclick=()=>{HFX.clear();S.phase='pause';HFX.gear(S.me.h,()=>{S.phase='fight';lv=GG.level();const p=S.me.hp/S.me.full;Game.gearUp(S.me,GG.stat(S.me.h));S.me.hp=S.me.full*p})}
function panel(k){pn=k;mz.hidden=!k;mz.replaceChildren();if(!k)return;const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e},btn=(x,f)=>{const b=el('button','',x);b.onclick=()=>{beep('tick',.4);f()};return b}
 if(k==='chat'){const g=el('div','g');SAY.forEach((t,i)=>g.append(btn(t,()=>{my=i+1;myT=now()+3500;put({c:[i+1,++seq]});panel('')})));mz.append(g)}
 if(k==='ch'){mz.append(el('p','','เลือกแชนแนล (เพื่อนต้องอยู่แชนแนลเดียวกันจึงเห็นกัน)'));const g=el('div','g');for(let i=0;i<6;i++){const b=btn('แชนแนล '+(i+1)+(i===ch?' ✓':''),()=>{tried=0;join(i);panel('')});if(i===ch)b.className='on';g.append(b)};mz.append(g);if(cur!==T)mz.append(btn('กลับเมือง',()=>{panel('');go(T)}));mz.append(btn('กลับหน้าแผนที่',out))}
 if(k==='party'){mz.append(el('p','',P.c?'อยู่ปาร์ตี้แล้ว · EXP +2% ต่อเพื่อน 1 คนในแมพ':'ชวนคนในแมพมาปาร์ตี้ · EXP +2% ต่อเพื่อน 1 คน'));{const b=buffs();mz.append(el('p','',b.length?'บัฟตอนนี้: '+b.map(i=>PB[i][3]).join(' · '):'แต่ละสายอาชีพในปาร์ตี้ให้บัฟทั้งกลุ่ม: '+PB.map(q=>q[0]+' '+q[3]).join(' · ')))}mz.append(btn('ส่งลิงก์ชวนเพื่อน',invite));const L=[...gh.values()].filter(o=>o.x!==undefined);if(!L.length)mz.append(el('p','','ตอนนี้ยังไม่มีผู้เล่นอื่นในแชนแนลนี้'))
  for(const o of L.slice(0,20)){const r=el('div','r'+(mate(o)?' in':''));r.innerHTML=fc(o.h);r.append(el('b','','Lv.'+o.l+' '+o.n));r.append(mate(o)?el('em','','ในปาร์ตี้'):btn('ชวน',()=>{if(party()>=4)return;if(!P.c)setParty(newCode());put({v:[o.id,P.c,++seq]});panel('');Game.ban('ส่งคำชวนแล้ว','รอ '+o.n+' ตอบรับ',-1)}));mz.append(r)}if(P.c)mz.append(btn('ออกจากปาร์ตี้',()=>{setParty('');panel('')}))}
 if(k==='inv'&&P.inv){const v=P.inv;mz.append(el('p','',v.n+' ชวนคุณเข้าปาร์ตี้'));const g=el('div','g');g.append(btn('เข้าร่วม',()=>{setParty(v.c);panel('');Game.ban('เข้าปาร์ตี้แล้ว','EXP +2% ต่อเพื่อน 1 คน',0)}),btn('ไม่เป็นไร',()=>{P.no[v.id]=now()+30000;panel('')}));mz.append(g)}}
$('#m4').onclick=()=>{part();ex()};$('#m4').textContent='ออกจากสวน';addEventListener('pagehide',()=>{sweep();part()});window.gdClose=part
WG.onset=()=>put({y:WG.code()});window.MMO_={mode:'map',sheet:h=>HFX.IM['h'+h],hero:()=>S.me?.h,lv:()=>lv,nick:()=>HFX.Net.nick||'',base:h=>({atk:HERO[h].atk,hp:HERO[h].hp,cr:12,cd:150}),live:()=>open&&HFX.scr==='hud'&&$('#mn').hidden,snd:k=>beep(k,.4),menu:()=>HFX.menu(true),
 apply(){lv=GG.level();const p=S.me.hp/S.me.full;Game.gearUp(S.me,GG.stat(S.me.h));S.me.hp=S.me.full*p},map(){out()},cards(){GG.next='card';$('#ms .g').onclick()},party(){panel(pn==='party'?'':'party')},
 skills:()=>(window.LEARN?.load?.()?.[3]?[0,1,2,3]:[0,1,2]).map(i=>{const L=window.LEARN?.slot(i);if(L)return{...L,k:'ASDF'[i]};const k=SKILL[S.me.h][i];return{n:k.n,k:'ASD'[i],c:Game.SPC[S.me.h][i]+' SP',d:k.d,ic:si(S.me.h,i)}}),
 say:{list:SAY,send(i){my=i+1;myT=now()+3500;put({c:[i+1,++seq]})}},title:()=>[M[cur].n,net==='ok'?`แชนแนล ${ch+1} · ผู้เล่น ${gh.size+1} คน`:net==='wait'?'กำลังเชื่อมต่อ…':'ออฟไลน์ · เล่นต่อได้'],
 quest:()=>({q:cur===T?[['เขตปลอดภัย · พบปะเพื่อน']]:[['ล้มมอนสเตอร์',D.q,QN],M[cur]?.den!=null?['จ่าฝูงประจำห้อง']:['จ่าฝูงใกล้ปรากฏ',D.e,ELITE]],p:[...gh.values()].filter(mate).map(o=>[o.n,'Lv.'+o.l])})}
const boot=()=>{const i=J&&can(J.m)?J.m:SEE?M.reduce((a,m,k)=>m.den==null&&k!==T&&!m.soon&&can(k)?k:a,0):can(D.m)?D.m:T;go(i)};HFX.lv=()=>lv;S.hook.boot=boot;if(S.ready)boot()
window.LEARN?.init({S,hero:()=>S.me?.h??D.h,lv:()=>lv,snd:k=>beep(k,.45),pause(v){if(v){HFX.clear();S.phase='pause'}else S.phase='fight'},apply(){const p=S.me.hp/S.me.full;Game.gearUp(S.me,GG.stat(S.me.h));S.me.hp=S.me.full*p;S.me.rd=null},wear(){put({z:LEARN.code()||null})}})
window.MAPS={put_,M,D,go,out,get gh(){return gh},get net(){return net},get ch(){return ch},get lv(){return lv},set lv(v){lv=v},gates,world,spawn,panel,left,mineOf,get host(){return host},get jt(){return jt}}
}
