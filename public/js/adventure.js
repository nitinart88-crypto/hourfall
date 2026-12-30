// Adventure (H): campaign, star tower, auto mine, bridge raid, team, chests, items.
const H=(()=>{
const names=['นครเหนือเมฆ','หอคอยกาลเวลา','เหมืองเพลิงกาล'],labels=['01   /   CAMPAIGN','02   /   STAR TOWER','03   /   AUTO MINE'],diff=['Easy','Hard','นรก'],key='hf-expedition-1'
let s=normalizeAdventure(Save.load(key,v=>v&&typeof v==='object'&&!Array.isArray(v))),saved=true
// ช่องทีม 5 ช่อง (s.slots: 0..หน้า-1 = แถวหน้า ที่เหลือ = แถวหลัง, null = ว่าง) เว้นช่องได้ · s.team คือฮีโร่เรียงตามช่อง ตัวที่เพิ่มจากที่อื่นลงช่องว่างแรก
// ทีมเล็กไม่เกิน 3 ตัว (forms3) เก็บแยกจากทีมใหญ่: s.sm = กำลังใช้ทีมเล็ก, s.big / s.small = ทีมที่พักไว้ · ใช้ทุกโหมดจนจบบทที่ 3 และใช้กับบทที่ 1 ระดับง่ายเสมอ
// ช่องฮีโร่ในทีม: เริ่ม 3 ช่อง · จบบทที่ 3 เปิดช่องที่ 4 · จบบทที่ 4 เปิดช่องที่ 5 (ใช้กับทุกโหมดที่ใช้ทีมหลัก)
const slotN=()=>s.clear[0]>=120?5:s.clear[0]>=90?4:3
const newbie=()=>!!s.prog&&s.clear[0]<30,teamSize=()=>s.sm?formOf().size:slotN()
function syncSlots(){let N=teamSize(),a=Array.from({length:N},(_,k)=>s.slots?.[k]??null);a=a.map((h,k)=>s.team.includes(h)&&a.indexOf(h)===k?h:null);for(let h of s.team)if(!a.includes(h)&&a.includes(null))a[a.indexOf(null)]=h;s.slots=a;s.team=a.filter(h=>h!=null)}
// หน้าเมือง/จัดทีมจากเมือง ใช้ทีมตามความคืบหน้าเนื้อเรื่อง: ยังไม่จบบทที่ 1 = ทีมบทที่ 1 (ไม่เกิน 3) และปุ่ม BATTLE ไปด่านถัดไป · จบแล้ว = ทีม 5 ตัว
function lobbyCtx(){if(s.clear[0]<storyStages.length){prey=-1;m=0;d=0;n=Math.max(1,Math.min(storyStages.length,s.clear[0]+1));teamCtx(n<=30)}else{prey=-1;m=0;d=s.clear[1]<30?1:2;n=Math.max(1,Math.min(30,s.clear[d]+1));teamCtx(false)}}
function teamCtx(on){on=!!on||slotN()===3;if(on===!!s.sm)return
let cur={team:s.team.slice(),form:s.form,slots:s.slots.slice()},ok=t=>t&&Array.isArray(t.team)&&t.team.length&&t.team.every(i=>s.owned.includes(i))
if(on){s.big=cur;let t=ok(s.small)?s.small:null;if(!t){let tank=cur.team.find(i=>{try{return frame().heroRole(i)==='แทงก์'}catch{return false}})??cur.team[0],rest=cur.team.filter(i=>i!==tank).slice(0,2);t={team:[tank,...rest],form:Math.min(rest.length,2),slots:[tank,...rest]}}
s.sm=true;s.team=t.team.slice();s.form=t.form;s.slots=(t.slots||[]).slice()}
else{s.small=cur;s.sm=false;let t=ok(s.big)?s.big:{team:cur.team,form:0,slots:[]};s.team=t.team.slice();s.form=Math.min(3,t.form);s.slots=(t.slots||[]).slice()}
save()}
function save(){syncSlots();if(s.presets&&!s.sm)s.presets[s.preset||0]={team:s.team.slice(),form:s.form,slots:s.slots.slice()};if(s.bTeams?.[s.bTeam||0])s.bTeams[s.bTeam||0].team=s.bridge.slice();saved=Save.store(key,s)}
let m=0,d=0,n=1,b=0,r=null,speed=uxPrefs.speed,loop=false,auto=false,run=0
const lane=()=>m?m+2:d, cap=()=>m?[30,20,30][m]:d===0?storyStages.length:30, done=()=>s.clear[lane()],top=()=>Math.min(cap(),done()+1),stars=()=>Math.floor(s.clear[3]/5),boss=()=>n%5===0
const button=(t,f,c='',off=false)=>`<button class="${c}" onclick="H.${f}" ${off?'disabled':''}>${t}</button>`
const bag=()=>`<strong>แร่ ${s.ore}　◆ ผลึก ${s.gem}　ผงดาว ${s.dust}　✧ ดารา ${stars()}/4</strong>${saved?'':' <small>บันทึกได้เฉพาะรอบนี้</small>'}`
function show(title,html){r=null;pop('trip',title,'<section id=trip>'+html+'</section>');panel.scrollTop=0}
function forge(){let q=s.rank,c=6+2*q,g=1+Math.floor(q/3)
return `<div class="forge"><button onclick="H.atelier()">✦ ดูอุปกรณ์</button><header><b>แกนเวลา +${q} / 15</b>${bag()}</header>พลังโจมตีและสกิล +${q*8}%　 HP +${q*5+stars()*5}% <small>รวมตราดารา · มีผลกับทุกฮีโร่ทุกเส้นทาง</small><footer>${q>=15?'ถึงระดับสูงสุดแล้ว':'ใช้แร่ '+c+' และผลึก '+g+' · สำเร็จ 100%'}${button('ตีบวก','up()','gold',q>=15||s.ore<c||s.gem<g)}</footer></div>`}
function up(){let q=s.rank,c=6+2*q,g=1+Math.floor(q/3);if(q>=15||s.ore<c||s.gem<g)return;s.ore-=c;s.gem-=g;s.rank++;save();sfxPlay('forge');map()}
const floor=()=> (m?'ชั้น ':'ด่าน ')+n+(m===0&&prey<0?(storyBoss(n)?' · '+storyBoss(n).label:''):boss()?' · บอส':'')
function reward(){return m===2?'แร่ '+(3+Math.floor(n/3))+' · ผลึก '+(boss()?4:1):m===1&&boss()&&n>done()?'ตราดารา HP +5% ':'เหรียญ '+quoteGold((100+n*20)*(m?2:d+1))}
function map(i=m,j=d,l){m=i;d=j;n=l||top();prey=-1;if(m===0)return story();if(m===1)return towerPage();show(names[m]+'  ·  '+(m?'ไต่ชั้น':diff[d]),`<header>${button('‹ เส้นทาง','hub()')}${picker()}</header><div class="banner s${m}"><span>${labels[m]}</span><b>${floor()}</b>รางวัล · ${reward()} · ${heroName(s.focus)} ×${copies()}</div>
<header>${m===0?'<div class=row>'+diff.map((v,i)=>button(v,'map(0,'+i+')',i===d?'pick':'')).join('')+'</div>':m===1?'ผ่านทุก 5 ชั้นครั้งแรก รับตราดารา':button(loop?'↻ ฟาร์มซ้ำชั้นนี้':'↑ ไต่ชั้นอัตโนมัติ','repeat()','pick')}<strong>ผ่านแล้ว ${done()} / ${cap()}</strong></header>
<div class=route>${Array.from({length:cap()},(_,i)=>button((i<done()?'✓ ':'')+(i+1)+((i+1)%5?'':' ♛'),'map('+m+','+d+','+(i+1)+')',n===i+1?'gold':'',i>=top())).join('')}</div>
<footer><small>${['ปลดล็อกแยกแต่ละระดับ · ♛ บอสทุก 5 ด่าน','ตราดารา '+stars()+'/4 · เพิ่ม HP ถาวรในโหมดผจญภัย','แพ้แล้วฟาร์มชั้นก่อนหน้า · ทำงานเมื่อเปิดหน้าต่อสู้ไว้'][m]}</small>${button(m===2?'เริ่มฟาร์ม':'เริ่มต่อสู้','start()','gold')}</footer>${m===2?forge():''}`)}
// Story Mode (Hourfall-Story-01): chapter 1 "เมืองลอยฟ้า" has 30 stages per difficulty, shown 10 per map page.
// Every 5th stage is a MINI BOSS and every 10th a BOSS: the first enemy is that stage's monster, bigger and stronger (storyBoss).
// Stages 11-30 reuse the 10 stage pictures and map spots until their own art arrives (field art).
// Stage names, map spots, enemies (1-based monster numbers) and art come from the Story file; assets in assets/story/.
const storyStages=[{"id":"1-1","name":"ตลาดฟ้าคราม","x":15,"y":77,"type":"stage","enemies":[1],"art":"stage-1-1.webp"},{"id":"1-2","name":"ซุ้มประตูบุปผา","x":23,"y":45,"type":"stage","enemies":[1,1],"art":"stage-1-2.webp"},{"id":"1-3","name":"สะพานแห่งกาล","x":47,"y":51,"type":"stage","enemies":[1,1,1],"art":"stage-1-3.webp"},{"id":"1-4","name":"สวนลอยน้ำ","x":41,"y":71,"type":"stage","enemies":[2,2,2],"art":"stage-1-4.webp"},{"id":"1-5","name":"หุบผาธารา","x":58,"y":79,"type":"mini","enemies":[5,2,2],"art":"stage-1-5.webp"},{"id":"1-6","name":"ท่าเรือเหาะ","x":73,"y":66,"type":"stage","enemies":[3,3,6],"art":"stage-1-6.webp"},{"id":"1-7","name":"บันไดเมฆ","x":86,"y":49,"type":"stage","enemies":[6,6,6],"art":"stage-1-7.webp"},{"id":"1-8","name":"ลานน้ำพุหลวง","x":71,"y":37,"type":"stage","enemies":[7,7,8],"art":"stage-1-8.webp"},{"id":"1-9","name":"ประตูสุริยัน","x":57,"y":27,"type":"stage","enemies":[14,14,7],"art":"stage-1-9.webp"},{"id":"1-10","name":"วิหารแห่งกาล","x":83,"y":24,"type":"boss","enemies":[14,14,14,14],"art":"stage-1-10.webp"},{"id":"1-11","name":"ลานหอระฆัง","x":15,"y":77,"type":"stage","enemies":[8,8,8],"art":"stage-1-1.webp"},{"id":"1-12","name":"ทางเดินเฟือง","x":23,"y":45,"type":"stage","enemies":[9,8,8],"art":"stage-1-2.webp"},{"id":"1-13","name":"ตลาดน้ำยามเย็น","x":47,"y":51,"type":"stage","enemies":[10,10,10],"art":"stage-1-3.webp"},{"id":"1-14","name":"หอสมุดลอยฟ้า","x":41,"y":71,"type":"stage","enemies":[12,12,12],"art":"stage-1-4.webp"},{"id":"1-15","name":"ผาลมกรด","x":58,"y":79,"type":"mini","enemies":[4,10,10],"art":"stage-1-5.webp"},{"id":"1-16","name":"เรือนกระจกดารา","x":73,"y":66,"type":"stage","enemies":[13,13,12],"art":"stage-1-6.webp"},{"id":"1-17","name":"สะพานเชือกเมฆ","x":86,"y":49,"type":"stage","enemies":[11,11,11],"art":"stage-1-7.webp"},{"id":"1-18","name":"ลานเข็มทิศ","x":71,"y":37,"type":"stage","enemies":[11,11,13],"art":"stage-1-8.webp"},{"id":"1-19","name":"ซุ้มกุหลาบกาล","x":57,"y":27,"type":"stage","enemies":[14,14,11],"art":"stage-1-9.webp"},{"id":"1-20","name":"ปราการหอนาฬิกา","x":83,"y":24,"type":"boss","enemies":[15,11,11,11],"art":"stage-1-10.webp"},{"id":"1-21","name":"ท่าอากาศราตรี","x":15,"y":77,"type":"stage","enemies":[17,17,17],"art":"stage-1-1.webp"},{"id":"1-22","name":"ระเบียงจันทร์","x":23,"y":45,"type":"stage","enemies":[18,18,17],"art":"stage-1-2.webp"},{"id":"1-23","name":"ป่าละอองเวลา","x":47,"y":51,"type":"stage","enemies":[16,16,16],"art":"stage-1-3.webp"},{"id":"1-24","name":"บ่อน้ำพุเงิน","x":41,"y":71,"type":"stage","enemies":[16,16,18],"art":"stage-1-4.webp"},{"id":"1-25","name":"ถ้ำเฟืองหลับ","x":58,"y":79,"type":"mini","enemies":[19,16,16],"art":"stage-1-5.webp"},{"id":"1-26","name":"ลานรูปปั้นกริฟฟิน","x":73,"y":66,"type":"stage","enemies":[20,20,20],"art":"stage-1-6.webp"},{"id":"1-27","name":"ทางลาดแสงอรุณ","x":86,"y":49,"type":"stage","enemies":[19,19,20],"art":"stage-1-7.webp"},{"id":"1-28","name":"อุโมงค์ทราย","x":71,"y":37,"type":"stage","enemies":[20,20,17],"art":"stage-1-8.webp"},{"id":"1-29","name":"ประตูเที่ยงคืน","x":57,"y":27,"type":"stage","enemies":[19,19,19],"art":"stage-1-9.webp"},{"id":"1-30","name":"บัลลังก์เหนือเมฆ","x":83,"y":24,"type":"boss","enemies":[20,19,19,19],"art":"stage-1-10.webp"}]
// บทที่ 2 ทะเลเมฆเบื้องล่าง = ด่าน 31-60 (เฉพาะระดับง่าย) · มอนสเตอร์ใช้ของบทที่ 1 ไปก่อน รอภาพใหม่
storyStages.push(...[{"id":"2-1","name":"ลิฟต์โซ่ร้าง","type":"stage","enemies":[29,29,29,29],"art":"../vn/s11.webp"},{"id":"2-2","name":"ท่อทองแดงคราม","type":"stage","enemies":[29,29,26,26],"art":"../vn/s11.webp"},{"id":"2-3","name":"โรงจอดเรือเหาะ","type":"stage","enemies":[26,26,26,26],"art":"../vn/s12.webp"},{"id":"2-4","name":"ตลาดใต้ท้องเมือง","type":"stage","enemies":[27,27,27,27],"art":"../vn/s13.webp"},{"id":"2-5","name":"ลานเครนสนิม","type":"mini","enemies":[38,27,27,27],"art":"../vn/s12.webp"},{"id":"2-6","name":"ห้องเครื่องเรือกระเช้า","type":"stage","enemies":[28,28,28,28],"art":"../vn/s14.webp"},{"id":"2-7","name":"ทางเดินใบพัด","type":"stage","enemies":[28,28,29,29],"art":"../vn/s12.webp"},{"id":"2-8","name":"หอส่งสัญญาณ","type":"stage","enemies":[27,27,26,26],"art":"../vn/s13.webp"},{"id":"2-9","name":"ปากเหวเมฆ","type":"stage","enemies":[28,28,27,27],"art":"../vn/s15.webp"},{"id":"2-10","name":"ท่าเรือสุดท้าย","type":"boss","enemies":[37,27,27,27],"art":"../vn/s15.webp"},{"id":"2-11","name":"ผิวทะเลเมฆ","type":"stage","enemies":[31,31,31,31],"art":"../vn/s16.webp"},{"id":"2-12","name":"หาดฟองจันทร์","type":"stage","enemies":[30,30,30,30],"art":"../vn/s16.webp"},{"id":"2-13","name":"ซากเรือเงิน","type":"stage","enemies":[31,31,30,30],"art":"../vn/s17.webp"},{"id":"2-14","name":"ฝูงแมงกะพรุนแสง","type":"stage","enemies":[32,32,32,32],"art":"../vn/s16.webp"},{"id":"2-15","name":"แนวปะการังเมฆ","type":"mini","enemies":[36,32,32,32],"art":"../vn/s17.webp"},{"id":"2-16","name":"ประภาคารลอยน้ำ","type":"stage","enemies":[32,32,30,30],"art":"../vn/s16.webp"},{"id":"2-17","name":"บันไดวนประภาคาร","type":"stage","enemies":[30,30,28,28],"art":"../vn/s18.webp"},{"id":"2-18","name":"ห้องโคมยักษ์","type":"stage","enemies":[32,32,32,32],"art":"../vn/s18.webp"},{"id":"2-19","name":"วังน้ำวนเงิน","type":"stage","enemies":[31,31,32,32],"art":"../vn/s17.webp"},{"id":"2-20","name":"บัลลังก์แมงกะพรุน","type":"boss","enemies":[41,31,31,31],"art":"../vn/s16.webp"},{"id":"2-21","name":"ใต้ท้องเมฆ","type":"stage","enemies":[33,33,33,33],"art":"../vn/s19.webp"},{"id":"2-22","name":"ผาหินดำ","type":"stage","enemies":[34,34,34,34],"art":"../vn/s19.webp"},{"id":"2-23","name":"ธารลาวาเย็น","type":"stage","enemies":[33,33,34,34],"art":"../vn/s19.webp"},{"id":"2-24","name":"โซ่สมอยักษ์","type":"stage","enemies":[35,35,35,35],"art":"../vn/s19.webp"},{"id":"2-25","name":"เหมืองเฟืองแดง","type":"mini","enemies":[40,34,34,34],"art":"../vn/s19.webp"},{"id":"2-26","name":"โรงหล่อร้าง","type":"stage","enemies":[35,35,33,33],"art":"../vn/s20.webp"},{"id":"2-27","name":"สะพานถ่านหิน","type":"stage","enemies":[34,34,35,35],"art":"../vn/s20.webp"},{"id":"2-28","name":"ห้องตัดสมอ","type":"stage","enemies":[33,33,33,33],"art":"../vn/s20.webp"},{"id":"2-29","name":"ประตูเตาหลอม","type":"stage","enemies":[34,34,33,33],"art":"../vn/s20.webp"},{"id":"2-30","name":"ทั่งสมอออบซิเดียน","type":"boss","enemies":[39,35,35,35],"art":"../vn/s20.webp"}])
const CHAP=[['บทที่ 1','เมืองลอยฟ้า'],['บทที่ 2','ทะเลเมฆเบื้องล่าง']] // ภาพแผนที่: css/chapter1.css #hfp.sm.ch2
if(window.CH3){CHAP.push(...CH3.CHAPS);storyStages.push(...CH3.STAGES.map(([name,bg,enemies],q)=>({id:(3+Math.floor(q/30))+'-'+(q%30+1),name,type:q%10===9?'boss':q%5===4?'mini':'stage',enemies,art:'../vn/s'+bg+'.webp'})))}
// ฉากต่อสู้ Story Mode: ภาพเวทีมุมข้าง assets/story/arena/sNN.webp ตามเลขฉากของด่านใน STORY (ครบ s01-s20 บทที่ 1-2) · ฉากที่ไม่มีภาพใช้พื้นหลังต่อสู้เดิม
const ARENAS=new Set(Array.from({length:60},(_,k)=>k+1)),arenaOf=(n,rd)=>{if(m!==0||rd||typeof STORY==='undefined'||!STORY[n-1])return '';let k=STORY[n-1][1];return ARENAS.has(k)?String(k).padStart(2,'0'):''}
const isBossI=i=>i>=20&&i<25,isC2=i=>i>=25
const bigU=u=>!!u?.foe&&(isBossI(u.i)||(u.scale||1)>1.2)
// รวมศัตรูชนิดเดียวกันเป็นช่องเดียวพร้อมจำนวน · บอสตัวแรกแยกช่องเสมอ
const foeGroups=(l,boss)=>{let o=[];l.forEach((e,q)=>{let g=!(boss&&q===0)&&o.find(x=>x[0]===e&&!x[2]);g?g[1]++:o.push([e,1,boss&&q===0])});return o}
const storyBoss=n=>n%10===0?{hp:7+Math.min(n,90)/10,atk:1.75+Math.min(n,90)/40,scale:1.8,label:'บอส'}:n%5===0?{hp:2.5+Math.min(n,90)/10*.5+.25,atk:1.5,scale:1.4,label:'มินิบอส'}:null
const stEasy=n=>Math.round((n<3?800+n*110:n<=10?1900+n*55:n<=30?2700+n*48:n<=90?4150+(n-31)*25:n<=120?7200+(n-91)*27:n<=150?9800+(n-121)*31:10900+(n-151)*33)*(n%10===0?1.06:n%5===0?1.03:1)/10)*10 // พลังแนะนำของระดับง่าย (บท 1-3 ทีม 3 ตัว · บท 4 ทีม 4 · บท 5-6 ทีม 5)
const stArt=k=>'assets/story/'+k,stPower=Array.from({length:180},(_,j)=>{let n=j+1;return Math.round((1150+n*450)*(n%10===0?1.3:n%5===0?1.15:1)/100)*100})
const stIco={back:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5m6-7-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',home:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 12 3l9 8v10h-6v-6H9v6H3z" fill="currentColor"/></svg>',bolt:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="#ffd24a" stroke="#a86a00" stroke-width="1"/></svg>',lock:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',swords:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l9 9M20 4l-9 9M6 15l3 3M18 15l-3 3M4 20l3-3M20 20l-3-3" stroke="#ffd98a" stroke-width="2.2" stroke-linecap="round"/></svg>',pen:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l4-1 11-11-3-3L5 16zM14 6l3 3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>',arrowL:'‹',arrowR:'›'}
// ตำแหน่งวงด่าน 1–10 ของแต่ละหน้าในภาพแผนที่ (จุดกลางวง)
const smSpot=[[238,723],[444,723],[667,721],[905,713],[942,516],[736,507],[528,503],[321,490],[687,326],[971,320]]
// บทที่ 2 (map2 จาก HOURFALL-Story-Kit points.json ÷1.5)
// บทที่ 3-5: [ตำแหน่งวงด่าน, จุดบนเส้นทาง] สร้างโดย tools/maps-ch345.py
const smMaps={"3":[[[150,695],[312,722],[482,702],[655,722],[828,690],[962,590],[745,515],[470,535],[715,345],[962,318]],{"0":[[205,707],[256,716]],"1":[[369,717],[426,707]],"2":[[538,707],[598,718]],"3":[[711,718],[775,707]],"4":[[878,667],[921,642]],"5":[[918,560],[869,542],[818,528]],"6":[[688,516],[640,522],[591,530],[542,538]],"7":[[500,493],[536,462],[574,432],[613,405],[653,379]],"8":[[769,329],[817,322]]}],"4":[[[112,735],[285,722],[392,602],[560,628],[735,594],[900,655],[992,505],[800,470],[690,345],[962,292]],{"0":[[168,736],[230,734]],"1":[[323,685],[353,637]],"2":[[448,603],[504,619]],"3":[[615,618],[663,604]],"4":[[788,612],[831,636]],"5":[[941,622],[971,582]],"6":[[939,488],[889,485]],"7":[[755,441],[713,406]],"8":[[742,324],[790,315],[838,308]]}],"5":[[[130,728],[300,712],[470,732],[645,700],[828,690],[968,575],[775,525],[548,548],[700,372],[965,325]],{"0":[[186,721],[243,715]],"1":[[356,718],[414,728]],"2":[[526,725],[574,714]],"3":[[702,699],[755,701]],"4":[[877,665],[917,639]],"5":[[921,548],[868,536]],"6":[[718,529],[670,538],[621,548]],"7":[[565,502],[596,461],[631,425]],"8":[[752,353],[803,343],[855,336]]}],"6":[[[187,697],[525,658],[852,623],[971,472],[696,489],[437,489],[240,447],[436,337],[708,307],[975,284]],{"0":[[247,689],[291,692],[345,695],[399,684],[440,666],[470,659]],"1":[[578,655],[643,659],[710,658],[764,639],[802,623]],"2":[[903,612],[961,591],[1008,554],[1028,513],[1015,484]],"3":[[927,467],[879,474],[825,489],[744,485]],"4":[[648,486],[595,496],[541,498],[484,490]],"5":[[390,486],[338,484],[284,460]],"6":[[271,421],[291,391],[325,354],[389,338]],"7":[[484,334],[541,333],[602,321],[663,308]],"8":[[754,305],[812,308],[873,304],[930,290]]}]}
const smSpot2=[[237,716],[441,714],[661,720],[897,705],[947,511],[741,500],[533,494],[323,491],[689,322],[975,317]],mapA=()=>n<=30,smMap=()=>smMaps[Math.ceil(n/30)],smSpots=()=>mapA()?smSpot:smMap()?.[0]||smSpot2
function story(){teamCtx(d===0&&n<=30);if(d===0&&n>30&&!s.sm&&s.team.length<teamSize()){let add=s.owned.filter(i=>!s.team.includes(i)&&i<15).sort((x,y)=>heroLv(y)-heroLv(x)).slice(0,teamSize()-s.team.length);if(add.length){s.team.push(...add);syncSlots();save()}}SM.need(s.team);if(typeof UltFX!=='undefined')UltFX.need(s.team);MM.need(lineup(0,n,d));cutLoad(s.team);let A=storyStages,cur=Math.max(0,Math.min(A.length-1,n-1)),dn=done(),st={...A[cur],enemies:lineup(0,cur+1,d).map(e=>e+1)},locked=j=>j>=top(),pg=Math.floor(cur/10),o=pg*10,D=A.slice(o,o+10),c=Math.floor(cur/30),C=CHAP[c]||CHAP[0],cOpen=k=>k===0||d===0&&top()>k*30
// ภาพของผู้เล่น assets/story/map.webp (วงด่าน แผง และปุ่มเปล่า) · พิกัดทั้งหมดเป็นพิกเซลของภาพ 1672x941 ผ่าน px(x,y,w,h) · จอแนวตั้งตัดภาพเดียวกันเป็นแผนที่กับแผงขวา
let px=(x,y,w,h)=>`--x:${x};--y:${y};--w:${w};--h:${h}`,boss=storyBoss(cur+1),lead=s.team[0]
let nodes=D.map((a,q)=>{let j=o+q,[x,y]=smSpots()[q],big=q===9;return `<button class="smNode${big?' big':''}${j<dn?' done':''}${j===cur?' sel':''}${locked(j)?' lock':''}" style="${px(x,y,big?118:94,big?100:84)}" onclick="H.storyPick(${j+1})" aria-label="${a.id} ${a.name}${locked(j)?' · ยังล็อก':''}">${j===cur?`<span class=smPin data-i="${pinHero()}" aria-hidden=true><i style="${pinHero()<15?faceBox(pinHero()):''}">${pinHero()<15?'':pt(pinHero())}</i></span>`:big?`<span class=smMob><img class=smBossIco src="${stArt('boss-mark.webp')}" alt="บอส"></span>`:''}${a.type==='mini'?`<img class=smMini src="${stArt('boss.webp')}" alt="มินิบอส">`:''}<b>${a.id}</b>${locked(j)?`<em>${stIco.lock}</em>`:big?'':`<small>${j<dn?'★★★':'☆☆☆'}</small>`}</button>`}).join('')
let star=3*Math.max(0,Math.min(30,dn-c*30)),mx=q=>{let P=[[0,244],[30,435],[60,648],[90,843]],k=Math.min(2,Math.floor(q/30));return P[k][1]+(q-P[k][0])/30*(P[k+1][1]-P[k][1])}
let diffs=diff.map((v,i)=>`<button class="${i===d?'on':''}" aria-pressed="${i===d}" onclick="H.map(0,${i})">${i&&newbie()?stIco.lock:''}${['ง่าย','ยาก','นรก'][i]}</button>`).join(''),pages=[0,1,2].map(q=>{let Q=c*3+q,lk=Q*10>=top();return `<button class="${Q===pg?'on':''}" aria-pressed="${Q===pg}" onclick="H.storyPick(${Q===Math.floor((top()-1)/10)?top():Q*10+1})" ${lk?'disabled title="ผ่าน '+(A[Q*10-1]?.id||'')+' ก่อน"':''}>${lk?stIco.lock:''}${c+1}-${q*10+1} – ${c+1}-${q*10+10}</button>`}).join('')
let tile=(x,y,html,t,f='',cls='')=>`<button class="smTile ${cls}" style="${px(x,y,86,76)}" title="${t}" aria-label="${t}" ${f?`onclick="${f}"`:'tabindex=-1'}>${html}</button>`
show('Story Mode',`<div id=hfp class="p-story sm ch${c+1}"><header class="stTop smTop"><button class=stBack onclick="H.hub()" aria-label="กลับ">❮</button><strong>เนื้อเรื่อง</strong>${resBar()}</header>
<div class=smHead><button class=smHot style="${px(20,16,70,48)}" onclick="H.hub()" aria-label="กลับหน้าผจญภัย"></button><button class=smHot style="${px(1599,14,58,52)}" onclick="home()" aria-label="กลับเมือง"></button><b class="smT num" style="${px(1218,40,0,0)}">80/100</b><b class="smT num" style="${px(1386,40,0,0)}">${coins.toLocaleString('en-US')}</b><b class="smT num" style="${px(1535,40,0,0)}">${s.gem.toLocaleString('en-US')}</b></div>
<nav class="smPill diff">${diffs}</nav><nav class="smPill pages">${pages}</nav>
<section class=smMap><h1 class=smT style="${px(300,140,0,0)}">${C[0]}　${C[1]}</h1>${c>=5&&CH3.CLOCK?`<div class=smClock style="${px(596,140,0,0)}"><b>เหลือ ${CH3.CLOCK(cur+1)}</b><span title="ชนะบอสของแต่ละองก์เพื่อเก็บเศษ ประกอบครบตอนจบบทที่ 10">เศษอาวุธตื่นเวลา ${Math.floor(Math.max(0,done()-150)/10)}/15</span></div>`:''}${[[-1,34,'บทก่อนหน้า'],[1,512,'บทถัดไป']].map(([k,x,t])=>{let to=c+k,ok=CHAP[to]&&cOpen(to);return `<button class="smChap${ok?'':' off'}" style="${px(x,112,54,56)}" ${ok?`onclick="H.storyPick(${Math.min(top(),to*30+1)})"`:'disabled'} aria-label="${t}" title="${CHAP[to]?ok?CHAP[to][0]+' '+CHAP[to][1]:'ผ่าน '+A[to*30-1].id+' ก่อน'+(d?' · บทที่ 2 ขึ้นไปมีในระดับง่าย':''):'บทถัดไปกำลังมา'}"></button>`}).join('')}${nodes}<b class="smT smStar" style="${px(168,876,0,0)}">${star} / 90</b><div class=smTrack style="${px(244,877,600,13)}"><i style="width:${(mx(star)-244)/600*100}%"></i></div>${[30,60,90].map(q=>`<b class="smT smMark${star>=q?' ok':''}" style="${px(mx(q),898,0,0)}">${q}</b>`).join('')}${[30,60,90].map((q,k)=>{let got=starGot(c?d+'c'+(c+1):d)[k],ok=star>=q&&!got;return `<button class="smChest${ok?' ready':''}${got?' got':''}" style="${px(mx(q)-42,812,84,66)}" onclick="H.starBox(${k})" aria-label="กล่องดาว ${q}${got?' · รับแล้ว':ok?' · กดรับ':''}" title="${STAR_BOX[k].map(starTxt).join(' + ')}">${ok?'<em>กดรับ</em>':''}</button>`}).join('')}</section>
<aside class=smSide>${(k=>k>=0&&window.CH3?.CARD?.[k]?`<button class="smScene smCard" style="${px(1144,105,502,206)};background-image:url(${CH3.CARD[k]})${{103:';background-position:50% 29%',87:';background-position:50% 3%',99:';background-position:50% 21%',83:';background-position:50% 20%',85:';background-position:50% 20%',69:';background-position:50% 20%',55:';background-position:50% 31%',53:';background-position:50% 13%',54:';background-position:50% 24%',86:';background-position:50% 18%'}[k]||''}" onclick="H.bossCard(${k})" aria-label="ดูการ์ดบอส ${monsters[k]}"><span>ดูการ์ดบอส</span></button>`:'')(st.enemies[0]-1)}${st.type==='boss'||window.CH3?.CARD?.[st.enemies[0]-1]?'':`<img class=smScene src="${stArt(st.art)}" alt="${st.name}" style="${px(1144,105,502,206)}">`}${d===0&&window.Story?`<button class=smBook style="${px(st.type==='boss'?1170:1592,st.type==='boss'?270:112,46,46)}" onclick="Story.menu(${cur+1})" aria-label="ดูเนื้อเรื่อง" title="ดูเนื้อเรื่อง"></button>`:''}<h2 class="smT l" style="${px(1166,342,470,0)}">${st.id}　${st.name}</h2><span class="smT l smPow" style="${px(1202,399,0,0)}">พลังแนะนำ<b>${(d?Math.round(stPower[cur]*[1,2,4][d]*slotN()/50)*10:stEasy(cur+1)).toLocaleString('en-US')}</b></span>${st.type==='stage'?'':`<span class="smBoss ${st.type}" style="${px(st.type==='boss'?1498:1468,381,st.type==='boss'?135:165,38)}">${st.type==='boss'?'BOSS':'MINI BOSS'}<img src="${stArt('boss.webp')}" alt=""></span>`}
<b class="smT l" style="${px(1184,467,0,0)}">ศัตรู</b>${foeGroups(st.enemies,!!boss).map(([e,c,B],q,L)=>tile(1335+106*(q+3-L.length),437,mobArt(e)+(B?`<u>${boss.label}</u>`:'')+(c>1?`<em class=cnt>×${c}</em>`:''),monsters[e-1]+(c>1?` ×${c}`:'')+(B?` · ${boss.label} (ใหญ่ขึ้น · HP ×${boss.hp} · พลังโจมตี ×${boss.atk})`:''),window.CH3?.CARD?.[e-1]?`H.bossCard(${e-1})`:e<=25?`H.book(${e-1})`:'',B?'chief':'')).join('')}
<b class="smT l" style="${px(1184,560,0,0)}">รางวัล</b>${tile(1335+106*(3-Math.min(3,st.enemies.length+1)),530,`<img class=coin src="${stArt('gold.webp')}" alt="">`,'เหรียญ '+reward())}${st.enemies.slice(0,2).map((e,q)=>tile(1335+106*(q+3-Math.min(2,st.enemies.length)),530,icoDrop(e),dropNames[e-1])).join('')}
<b class="smT l" style="${px(1186,636,0,0)}">ทีมของคุณ</b><button class=smPen style="${px(1587,622,45,29)}" onclick="H.party()" aria-label="จัดทีม">${stIco.pen}</button>${Array.from({length:teamSize()},(_,k)=>{let i=s.team[k],P=px(1157+96.5*(k+(5-teamSize())/2),661,90,110);return i==null?`<button class="smSlot add" style="${P}" onclick="H.party()" aria-label="เพิ่มฮีโร่">+</button>`:`<button class=smSlot style="${P}" onclick="H.party()" aria-label="${heroName(i)}">${i<15?`<i style="${faceBox(i)}"></i>`:pt(i)}<span>${heroName(i)}</span></button>`}).join('')}
<button class="smGo go" style="${px(1156,800,478,90)}" onclick="H.start()" ${locked(cur)?'disabled':''}>${locked(cur)?'ยังล็อก · ผ่านด่านก่อนหน้า':'เริ่มต่อสู้ '+stIco.bolt+(6+d*2)}</button></aside></div>`)
storyHero()}
// กล่องดาวบนแผนที่: ครบ 30 / 60 / 90 ดาว (นับแยกตามระดับ) · k: coin gem t0 t1 t2 stone · เก็บใน s.starBox[d] = [0|1,0|1,0|1]
const STAR_BOX=[[['coin',1000],['t0',3]],[['gem',60],['t1',1]],[['t1',5]]],STAR_NAME={coin:'เหรียญ',gem:'ผลึก',t0:'ตั๋วแดง',t1:'ตั๋วเงิน (SR)',t2:'ตั๋วทอง',stone:'หินชำระ'}
const starTxt=([k,q])=>STAR_NAME[k]+' ×'+q.toLocaleString('en-US'),starGot=dd=>{if(!s.starBox||typeof s.starBox!=='object')s.starBox={};let v=s.starBox[dd];if(!Array.isArray(v)||v.length!==3)v=s.starBox[dd]=[0,0,0];return v}
function starBox(k){let c=m===0?Math.floor((n-1)/30):0,star=3*Math.max(0,Math.min(30,s.clear[d]-c*30)),q=[30,60,90][k],got=starGot(c?d+'c'+(c+1):d)
 if(got[k]){toast('รับกล่องนี้แล้ว');return}
 if(star<q){sfxPlay('ui_deny');toast(`ต้องมีดาว ${q} · ตอนนี้ ${star} · รางวัล ${STAR_BOX[k].map(starTxt).join(' + ')}`);return}
 STAR_BOX[k].forEach(([x,n])=>{if(x==='coin'){coins+=n;persist()}else if(x==='gem')s.gem+=n;else if(x==='stone')Gear.data().stone+=n;else s.tickets[+x[1]]+=n})
 got[k]=1;save();sfxPlay('coin');setTimeout(()=>sfxPlay('levelup',{vol:.6}),150);map(0,d,n);toast('ได้รับ '+STAR_BOX[k].map(starTxt).join(' · '))}
const storyDrop={1:'หยดน้ำผลึก',2:'กลีบกุหลาบกระต่าย',3:'ขนอรุณ',4:'เศษหน้ากากทอง',5:'กระดองไพลิน',6:'เฟืองทองโบราณ',7:'ขนเพลิงทับทิม',8:'กระดิ่งวิญญาณ',9:'กระดองศิลา',10:'แก่นพายุ',13:'เมือกดวงดาว',14:'เขี้ยวจันทรา',21:'มงกุฎอรุณ'}
// Team leader stands on the chosen stage: idle frames from the leader's sheet (feet at 64,111 in a 160 cell)
// กดด่านอื่นในหน้าเดียวกัน ฮีโร่เดินตามเส้นจุดทองไปหา (ด่านติดกัน = เดิน, ห่างตั้งแต่ 2 ช่อง = วิ่ง) · smTrail[k] = จุดบนเส้นทางระหว่างด่าน k กับด่านถัดไปในภาพ 1672x941
const smTrail={0:[[290,725],[395,725]],1:[[500,731],[545,734],[618,727]],2:[[718,727],[790,729],[856,722]],3:[[958,699],[1008,668],[1032,618],[1028,570],[996,540]],4:[[890,502],[836,491],[786,498]],5:[[688,508],[630,511],[578,507]],6:[[474,503],[424,493],[372,487]],b:[[541,452],[573,436],[587,400],[592,366],[614,346],[638,337]],8:[[740,321],[808,327],[882,316]]}
const smTrail2={"0":[[287,721],[338,722],[389,720]],"1":[[496,711],[550,710],[605,714]],"2":[[708,726],[756,728],[803,725],[850,717]],"3":[[922,661],[938,614],[947,564]],"4":[[898,502],[847,497],[795,496]],"5":[[689,507],[637,509],[585,504]],"6":[[483,481],[432,476],[378,480]],"7":[[357,450],[396,425],[440,411],[487,403],[537,394],[588,382],[639,359]],"8":[[738,331],[787,335],[835,336],[882,334],[929,327]]}
const smFeet=q=>[smSpots()[q][0],smSpots()[q][1]-(q===9?40:28)]
// เส้นทางจากวงด่าน p ไป q (1-8 เป็นทางตัน ทางขึ้น 1-9 แยกจาก 1-7)
function smRoute(p,q){if(!mapA()){let L=Array.from({length:Math.abs(q-p)+1},(_,k)=>p+k*Math.sign(q-p)),P=[smFeet(L[0])];L.slice(1).forEach((y,k)=>{let x=L[k],T=(smMap()?.[1]||smTrail2)[Math.min(x,y)];P.push(...(y>x?T:[...T].reverse()),smFeet(y))});return P}let up=k=>k>=8?[6,...(k===8?[8]:[8,9])]:null,list=p===q?[p]:p>=8&&q>=8?[p,q]:p>=8?[...up(p).reverse(),...(q===6?[]:q===7?[7]:Array.from({length:6-q},(_,k)=>5-k))]:q>=8?[...(p===7?[7]:Array.from({length:6-p},(_,k)=>p+k)),...up(q)]:Array.from({length:Math.abs(q-p)+1},(_,k)=>p+k*Math.sign(q-p))
let P=[smFeet(list[0])];list.slice(1).forEach((y,k)=>{let x=list[k],lo=Math.min(x,y),T=lo===6&&Math.max(x,y)===8?smTrail.b:smTrail[lo];P.push(...(y>x?T:[...T].reverse()),smFeet(y))});return P}
const smLen=P=>P.slice(1).reduce((t,p,k)=>t+Math.hypot(p[0]-P[k][0],p[1]-P[k][1]),0)
let smAt=null // ด่านที่ฮีโร่ยืนอยู่ล่าสุด {d, pg, q} และระหว่างเดิน {P: เส้นทาง, go: ระยะที่เดินแล้ว}
// หมุดปักแผนที่: กรอบหยดน้ำมีหน้าฮีโร่ (Kiran ถ้ามีในทีม) เลื่อนตามเส้นทางไปด่านที่เลือก
const pinHero=()=>s.team.includes(0)?0:s.team[0]??0
function storyHero(){clearInterval(storyHero.t);let c=document.querySelector('.p-story .smPin');if(!c)return;let g=null,i=+c.dataset.i,f=0,q=(n-1)%10,pg=Math.floor((n-1)/10),end=smFeet(q),P=null,go=0,last=performance.now(),flip=false,foot=0,far=smAt?Math.abs(smAt.q-q)>=2:false
if(smAt&&smAt.d===d&&smAt.pg===pg&&(smAt.q!==q||smAt.P)){if(smAt.P){ // เปลี่ยนใจกลางทาง: เดินต่อจากจุดที่อยู่ เลือกทางที่สั้นกว่า
let A=smAt.P,g0=smAt.go,t=0,k=0;while(k<A.length-2&&t+Math.hypot(A[k+1][0]-A[k][0],A[k+1][1]-A[k][1])<g0)t+=Math.hypot(A[k+1][0]-A[k][0],A[k+1][1]-A[k][1]),k++
let node=z=>smSpots().findIndex((_,j)=>smFeet(j)+''===z+''),back=[],fwd=[],x=k;for(;x>=0;x--){back.push(A[x]);if(node(A[x])>=0)break}for(x=k+1;x<A.length;x++){fwd.push(A[x]);if(node(A[x])>=0)break}
let R=[back,fwd].filter(w=>node(w[w.length-1])>=0).map(w=>[smAt.xy,...w,...smRoute(node(w[w.length-1]),q).slice(1)]).sort((a,b)=>smLen(a)-smLen(b));P=R[0]||smRoute(q,q);far=smLen(P)>300}else P=smRoute(smAt.q,q)}
smAt={d,pg,q,P,go:0,xy:P?P[0]:end}
let L=P?smLen(P):0,run=far,v=run?Math.max(430,L/2.6):230
// โมเดลใหม่: วาดตามความละเอียดจอจริง ไม่แตก (ระหว่างโหลดใช้ตัวเดิมไปก่อน)
const paint=act=>c.classList.toggle('mv',act!=='Idle')
const place=(x,y)=>{c.style.setProperty('--dx',x-end[0]);c.style.setProperty('--dy',y-end[1])}
const idle=()=>{let moved=c.classList.contains('mv');place(...end);smAt={d,pg,q,xy:end};paint('Idle');if(moved){c.classList.remove('land');void c.offsetWidth;c.classList.add('land')}}
const walk=now=>{if(!c.isConnected)return;go=Math.min(L,go+Math.min(80,now-last)/1000*v);last=now;let t=0,k=0,h;while(k<P.length-2&&t+(h=Math.hypot(P[k+1][0]-P[k][0],P[k+1][1]-P[k][1]))<go)t+=h,k++
h=Math.hypot(P[k+1][0]-P[k][0],P[k+1][1]-P[k][1])||1;let u=Math.min(1,(go-t)/h),x=P[k][0]+(P[k+1][0]-P[k][0])*u,y=P[k][1]+(P[k+1][1]-P[k][1])*u,dx=P[k+1][0]-P[k][0];if(Math.abs(dx)>3)flip=dx<0
place(x,y);smAt.go=go;smAt.xy=[x,y];paint(run?'Run':'Walk',now*.06);
if(go<L)requestAnimationFrame(walk);else idle()}
if(P&&L>1){place(...P[0]);paint(run?'Run':'Walk',0);requestAnimationFrame(x=>{last=x;walk(x)})}else idle()}
function storyPick(l){n=l;story()}
// ===== Pages from Hourfall-Preview (shared shell, adventure hub, team, results, forge, bestiary, tower, bridge) =====
// Same game systems as before; the old detailed screens stay one tap away (ข้อมูลฮีโร่, เลือกบอส/เซต).
const uiArt=k=>'assets/ui/'+k
const dropNames=["หยดน้ำผลึก","กลีบกุหลาบกระต่าย","ขนอรุณ","เศษหน้ากากทอง","กระดองไพลิน","เฟืองทองโบราณ","ขนเพลิงทับทิม","กระดิ่งวิญญาณ","กระดองศิลา","แก่นพายุ","ปีกจันทรา","หน้าคัมภีร์ต้องสาป","เมือกดวงดาว","เขี้ยวจันทรา","เศษวิญญาณ","ถ่านคุเพลิง","เหล็กในผลึก","เปลือกลาวา","เขาเหล็กดำ","แกนสว่านแร่","มงกุฎอรุณ","นาฬิกาทรายโครนอส","เกล็ดมังกรดารา","หัวใจเพลิงวัลคาร์","ขนคราสน็อกซ์"]
// Ore recipes (monster numbers are 1-based like the Preview file): 10 + 5 drops → 1 ore
const oreRecipes=[["แร่เพลิงโลหิต",{7:10,18:5}],["แร่ธาราผลึก",{1:10,5:5}],["แร่วายุ",{10:10,14:5}],["แร่ปฐพี",{9:10,19:5}],["แร่สุริยัน",{3:10,4:5}],["แร่รัตติกาล",{11:10,15:5}]]
const stockOf=k=>s.stock[k]||0
const icoDrop=(n,t=dropNames[n-1])=>`<i class="ico idrop" role=img aria-label="${t}" title="${t}" style="background-position:${(n-1)%5*25}% ${Math.floor((n-1)/5)*25}%"></i>`
const icoOre=(k,t=oreRecipes[k][0])=>`<i class="ico iore" role=img aria-label="${t}" title="${t}" style="background-position:${k%5*25}% ${Math.floor(k/5)*100}%"></i>`
// การ์ดภาพมอนสเตอร์ (assets/monsters/cards.webp · 10×2 ใบ ใบละ 1:2 · ลำดับ 0-19) · mobArt = ภาพสี่เหลี่ยมจัตุรัสตัดจากการ์ด บอส 20+ ยังใช้สไปรต์
const mcTop=[.5,.4,.3,.35,.45,.3,.4,.45,.45,.35,.3,.45,.2,.3,.3,.45,.35,.35,.4,.4]
// ไอคอนหน้ามอนสี่เหลี่ยม assets/monsters/icons.webp (5×4 ช่อง ลำดับ 0-19)
const mobArt=(n,t=monsters[n-1])=>n>41&&window.CH3?CH3.ico(n):n>=21&&n<=25?`<i class="mcard ico" role=img aria-label="${t}" title="${t}" style="background:url(assets/monsters/boss1/icons.webp?v=1) ${(n-21)/4*100}% 0/500% 100% no-repeat #0a1330"></i>`:n>=1&&n<=20?`<i class="mcard ico" role=img aria-label="${t}" title="${t}" style="background:url(assets/monsters/icons.webp?v=1) ${(n-1)%5/4*100}% ${(Math.floor((n-1)/5)/3*100).toFixed(2)}%/500% 400% no-repeat #0a1330"></i>`:n>=26&&n<=41?`<i class="mcard ico" role=img aria-label="${t}" title="${t}" style="background:url(assets/monsters/ch2/icons2.webp?v=3) ${(n-26)%5/4*100}% ${(Math.floor((n-26)/5)/3*100).toFixed(2)}%/500% 400% no-repeat #0a1330"></i>`:mobPic(n)
const mobCard=(n,t=monsters[n-1])=>n>=1&&n<=20?`<i class="mcard full" role=img aria-label="${t}" style="background-position:${(n-1)%10/9*100}% ${Math.floor((n-1)/10)*100}%"></i>`:''
const mobPic=(n,anim=false,t=monsters[n-1])=>n>41&&window.CH3?CH3.ico(n):n>=21&&n<=25?`<i class="mob b1${anim?' anim':''}" role=img aria-label="${t}" title="${t}" style="background-position-y:${(n-21)/4*100}%"></i>`:`<i class="mob${MM.has(n-1)?' hd':n<=20?' ch':''}${anim?' anim':''}" role=img aria-label="${t}" title="${t}" style="${!MM.has(n-1)&&n<=20?`background-position:${(n-1)%5*25}% ${(Math.floor((n-1)/5)/3*100).toFixed(2)}%`:`background-position-y:${MM.has(n-1)?MM.row(n-1)*100:(n-1)/24*100}%`}"></i>`
const heroWalk=i=>`<canvas class=hsp width=64 height=64 data-i="${i}" role=img aria-label="${heroName(i)}"></canvas>`
// Idle frames (0–5) cropped to the character (feet at 64,111 in each 160px cell), crisp pixels
function hsp(){clearInterval(hsp.t);let cs=[...document.querySelectorAll('#hfp canvas.hsp')],f=0;if(!cs.length)return
const tick=()=>{if(!cs[0].isConnected){clearInterval(hsp.t);return}cs.forEach(c=>{let p=pics[+c.dataset.i],g=c.getContext('2d');g.clearRect(0,0,64,64);g.imageSmoothingEnabled=false;if(p?.naturalWidth)g.drawImage(p,f%10*160+32,Math.floor(f/10)*160+50,64,64,0,0,64,64)});f=(f+1)%6}
tick();hsp.t=setInterval(tick,140)}
const pt=(i,cls='')=>`<i class="pt ${cls}" style="background-position:${i%10/9*100}% ${Math.floor(i/10)/4*100}%"></i>`
let prey=-1,recipeAt=0,mon=0,lastWin=null
const resBar=()=>`<span class=stRes>${icn('resources-energy','พลังงาน')}80/100 ${icn('resources-gold','เหรียญ')}${coins.toLocaleString('en-US')} ${icn('resources-diamond','ผลึก')}${s.gem.toLocaleString('en-US')}</span>`
// หน้าถูกวาดใหม่ทุกครั้งที่แตะ จึงจำตำแหน่งเลื่อนของรายชื่อฮีโร่ไว้ (ล้างเมื่อรายชื่อเปลี่ยน เช่น กดตัวกรอง)
const listOf={archive:'.agrid',team:'.lineup',bteam:'.bGrid'},listAt={}
function keepList(key){let el=listOf[key]&&document.querySelector('#hfp '+listOf[key]);if(!el)return
let sig=key==='archive'?[...el.children].map(c=>c.title).join('|'):el.childElementCount,o=listAt[key]
if(o?.sig===sig){el.scrollTop=o.y;el.scrollLeft=o.x}else o=listAt[key]={sig,x:0,y:0}
el.onscroll=keepList.now=()=>{if(!el.isConnected)return;o.x=el.scrollLeft;o.y=el.scrollTop}}
function shell(key,title,body,back='H.hub()',bg=key){keepList.now?.();keepList.now=null
show(title,`<div id=hfp class="p-${key}"><header class=stTop>${back?`<button class=stBack onclick="${back}" aria-label="ย้อนกลับ">❮</button>`:`<button class=stBack onclick="H.rail()" aria-label="เมนู">☰</button>`}<strong>${title}</strong><button class=stLogo onclick="H.hub()" aria-label="หน้าผจญภัย"><img src="${stArt('hourfall.webp')}" alt=HOURFALL></button>${resBar()}</header><section style="background-image:url('${uiArt('bg-'+bg+'.webp')}')"><div class=scene>${body.split('<!--ui-->')[0]}</div>${body.split('<!--ui-->')[1]||''}</section><div class=toast role=status hidden></div></div>`);hsp();keepList(key)}
function toast(t){let el=document.querySelector('#hfp .toast');if(!el)return;el.textContent=t;el.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>el.hidden=true,2400)}
function rail(){let r=document.querySelector('#hfp .rail');if(r)return r.remove();document.querySelector('#hfp').insertAdjacentHTML('beforeend',`<nav class="rail panel">${[['เนื้อเรื่อง','H.map(0)'],['หออัญเชิญ','H.summon()'],['ฮีโร่','H.openHero(-1)'],['จัดทีม','H.party()'],['หอคอยกาลเวลา','H.map(1)'],['สะพานนิรันดร์','H.bridge()'],['โรงตีเหล็ก','H.smelt()'],['สมุดมอนสเตอร์','H.book()'],['คลังอุปกรณ์','openBag()'],['เหมือง · ตีบวกแกนเวลา','H.map(2)'],['ดวลเงาเวลา',"peopleList('quest')"]].map(([t,f])=>`<button onclick="${f}">${t}</button>`).join('')}<button onclick="home()">กลับเมือง</button><button onclick="H.rail()">ปิดเมนู</button></nav>`)}
// Icon sheet from Hourfall-Preview (9 per row, 128px)
const icnNames='menu-city menu-heroes menu-adventure menu-bag menu-skills menu-summon menu-mail menu-settings menu-quests menu-shop stats-hp stats-atk stats-matk stats-def stats-spd stats-crit roles-tank roles-attack roles-support roles-mage roles-healer resources-energy resources-gold resources-diamond resources-ticket resources-shards resources-star slots-weapon slots-helmet slots-armor slots-cape slots-boots slots-accessory frames-normal frames-rare frames-sr frames-ssr badges-new badges-dot chests-bronze chests-purple chests-gold capes-red capes-green capes-violet'.split(' ')
// ไอคอนที่ซ้ำกับล็อบบี้ใช้ชุดวาดมือเดียวกัน (assets/ui/lob)
const icnPaint={'menu-city':'chapter1','menu-heroes':'heroes','menu-adventure':'adventure','menu-bag':'bag','menu-skills':'skills','menu-summon':'summon','menu-mail':'mail','menu-settings':'settings','menu-quests':'quest','menu-shop':'shop','resources-energy':'time','resources-gold':'gold','resources-diamond':'gem'}
const icn=(n,t='')=>{if(icnPaint[n])return `<i class="icn icp" role=img aria-label="${t||n}" style="--u:url(/assets/ui/lob/${icnPaint[n]}.webp?v=1)"></i>`;let k=icnNames.indexOf(n);return `<i class=icn role=img aria-label="${t||n}" style="background-position:${k%9/8*100}% ${Math.floor(k/9)/4*100}%"></i>`}
const dockKeys=[['city','เมือง','home()'],['heroes','ฮีโร่','H.hero(-1,"roster")'],['adventure','ผจญภัย','H.hub()'],['bag','กระเป๋า','openBag()'],['skills','สกิล','skillCodex()'],['summon','อัญเชิญ','H.soon("อัญเชิญ")'],['mail','จดหมาย','mail()'],['settings','ตั้งค่า','config()'],['quests','ภารกิจ','H.soon("ภารกิจ")'],['shop','ร้านค้า','shop()']]
const dock=on=>`<nav class=dock>${dockKeys.map(([k,t,f])=>`<button class="${k===on?'current':''}" onclick='${f}'>${icn('menu-'+k)}<span>${t}</span></button>`).join('')}</nav>`
function soon(t){toast(t+' · ยังไม่มีระบบ รอออกแบบ')}
// Hero page (Hourfall-Preview "ข้อมูลฮีโร่"): real stats, skills, stars and gear of the game
let hi=-1
const roleKeys={'โจมตี':'attack','แทงก์':'tank','จอมเวท':'mage','ฮีล':'healer','ซัพพอร์ต':'support'}
const gearSlots=[['อาวุธ','weapon'],['หมวก','helmet'],['เสื้อเกราะ','armor'],['รองเท้า','boots'],['แหวน','accessory'],['สร้อยคอ','accessory']]
const skillPic=(i,j)=>i<8?`<i class=skp role=img style="background-position:${j/2*100}% ${i/7*100}%"></i>`:spell(i,j,46)
const gearName=(t,k)=>Number.isInteger(t.art)?relicName(t.art):frame().itemMeta.sets[t.j]+' · '+frame().itemMeta.slot[k]
const gearPic=(t,k)=>`<img src="${itemArt(socketID(t,k))}" alt="">`
const gearLine=t=>t.v.map(([q,v])=>frame().itemMeta.stat[q]+' +'+v+'%').join(' · ')
function heroList(){return playableIds.filter(i=>s.owned.includes(i))}
function hero(i=hi,dlg='',arg=0){
let own=heroList();if(i<0||!own.includes(i))i=own.includes(hi)?hi:s.team[0]??own[0];hi=i
let f=frame(),z=s.builds[i]||0,k=f.kitQuiet(i,z),v=k.values,meta=f.itemMeta,worn=f.gearOf(i,z)||[],el=affinity[i]??0
let role=f.heroRole(i),star=s.stars[i],cost=costs[star],dupes=s.dupes[i]
let stats=[['hp','HP',v[2]],['atk','ATK',v[0]],['matk','MATK',v[15]],['def','DEF',v[1]],['spd','SPD',v[3]],['crit','CRI',v[4]+'%']].map(([c,t,x])=>`<div class=stat>${icn('stats-'+c)}<span>${t}</span><b>${typeof x==='number'?Math.round(x).toLocaleString('en-US'):x}</b></div>`).join('')
let dk=deck(i,k,1+s.rank*.08)
let skills=[...dk.map((v,j)=>[skImg(v,0),v.name,v.rest?'สะพาน':'สกิล '+(j+1)]),[skillPic(i,2),'ติดตัว','ติดตัว']].map(([pic,t,l])=>`<button class="skillBtn four" onclick="H.hero(${i},'skill')" title="${t}"><span class=spellpic>${pic}</span><small>${l}</small></button>`).join('')
let sets={};worn.forEach(t=>{if(t)sets[t.j]=(sets[t.j]||0)+1})
let pair=Object.entries(sets).filter(([,c])=>c>1).map(([j,c])=>`${meta.sets[j]} ×${c} · ${meta.stat[j]} +${meta.bonus[j]}%`).join(' · ')||'สวมชุดเดียวกัน 2 ชิ้นเพื่อรับโบนัส'
let G6=window.Gear?Gear.worn(i):[],gear=[0,1,2,4,3,5].map(q=>{let [t,ic]=gearSlots[q],G=G6[q];if(G)return `<button class="full ngs" onclick="Gear.open(${i},${q})" title="${Gear.name(G)} · ${Gear.line(G)}"><span class=gearPic>${Gear.pic(G)}</span><small>${t}</small></button>`;return `<button class=empty onclick="Gear.open(${i},${q})" title="${t}"><span class=gearPic>${icn('slots-'+ic)}<b>+</b></span><small>${t}</small></button>`}).join('')
if(window.Gear){let sb=Gear.setOf(G6);pair=sb.map(([z,c])=>`${Gear.badge(z,'sm')}เซต${Gear.RSET[z].n} ×${c}${c>=2?' · '+Gear.RSET[z].b.filter((_,j)=>c>=(j+1)*2).map(b=>b[2]+' +'+b[1]+'%').join(' · '):''}`).join('<br>')||'สวมชุดเซต Raid 2 ชิ้นขึ้นไปเพื่อรับโบนัส';worn=G6}
let at=own.indexOf(i),prev=own[(at-1+own.length)%own.length],next=own[(at+1)%own.length]
let layer=''
if(dlg==='roster')layer=`<h2>ฮีโร่ของฉัน · ${own.length}</h2><div class=heroes>${own.map(l=>`<button class="portrait${l===i?' on':''}${s.team.includes(l)?' used':''}" onclick="H.hero(${l})">${pt(l)}<span>${heroName(l)} ★${s.stars[l]}</span></button>`).join('')}</div>`
if(dlg==='skill')layer=`<h2>สกิล · ${heroName(i)}</h2>`+dk.map((x,j)=>`<div class=desc>${skImg(x,52)}<div><b style="color:${x.color}">${x.name}</b> · ${x.rest?'เฉพาะสะพาน':'สกิล '+(j+1)} Lv.${x.lv}　คูลดาวน์ ${x.cd} วิ<br><small>${x.note}${x.amount?' · ผล '+x.amount.toLocaleString('en-US'):''}</small></div></div>`).join('')+`<div class=desc>${skillPic(i,2)}<div><b>ติดตัว</b><br><small>${passive(i)}</small></div></div><small>พลังสกิล +${4*star}% · พลังติดตัว +${2*star}% จากดาว ★${star}</small><div class="row center">${[0,1].map(b=>`<button class="${z===b?'gold':''}" onclick="H.heroBuild(${i},${b});H.hero(${i},'skill')">Build ${b?'B':'A'}</button>`).join('')}<button onclick="openBuild(${z},${i})">ปรับสกิล (สตูดิโอ)</button></div>`
if(dlg==='gear'){let q=arg,cur=worn[q],list=[...H.availableGear(q).map(t=>({t,from:'relic'})),...f.bagItems().map((t,index)=>({t,from:'bag',index})).filter(c=>c.t.k===q)]
if(cur&&!list.some(c=>c.t===cur||Number.isInteger(cur.art)&&c.t.art===cur.art&&c.t.r===cur.r))list.unshift({t:cur,from:'worn'})
gearChoices=list
layer=`<h2>${gearSlots[q][0]}　·　${heroName(i)}</h2><small>เลือกเพื่อสวมใส่ หรือเลือกชิ้นเดิมเพื่อถอด</small><div class=choices>${list.length?list.map((c,n)=>{let on=cur&&(c.t===cur||Number.isInteger(cur.art)&&c.t.art===cur.art&&c.t.r===cur.r);return `<button class=desc onclick="H.wear(${q},${n})">${gearPic(c.t,q)}<div><b>${gearName(c.t,q)}</b> <small>${itemGrades[c.t.r]||''}</small><br><small>${gearLine(c.t)}</small><br><strong>${meta.sets[c.t.j]}　2 ชิ้น ${meta.stat[c.t.j]} +${meta.bonus[c.t.j]}%</strong></div><span>${on?'ถอด':'สวมใส่'}</span></button>`}).join(''):'<p class=note>ยังไม่มีอุปกรณ์ช่องนี้ · ได้จากบอสสะพานนิรันดร์</p>'}</div>`}
if(dlg==='star')layer=`<h2>${heroName(i)}　·　อัปดาว</h2><p>ดาว ${star} → ${star+1}　·　ใช้ตัวซ้ำ ${cost} ตัว จาก ${dupes} ตัว</p><small>พลังสกิล +${4*star}% → +${4*(star+1)}% · พลังติดตัว +${2*star}% → +${2*(star+1)}% · SP สกิล +${({SR:2,SSR:3}[window.gg?.(i)]||1)}</small><br><br><button class=go onclick="H.starUp(${i})">ยืนยัน</button>`
shell('hero','ข้อมูลฮีโร่',`<div class=figure><img src="${artURL(i)}" alt="${heroName(i)}"></div><div class=minihero>${heroWalk(i)}</div>${own.length>1?`<button class=prev onclick="H.hero(${prev})" aria-label="คนก่อน">❮</button><button class=next onclick="H.hero(${next})" aria-label="คนถัดไป">❯</button>`:''}<!--ui-->
<div class=heroLeft><div class=identity><div class=rarity>${(people[i].grade||'').toUpperCase().split('').join(' ')}</div><h1>${heroName(i).toUpperCase()}</h1><div class=subtitle>${people[i].title||''}</div><div class=classline>${icn('roles-'+(roleKeys[role]||'attack'))}${role}　·　ธาตุ${enames[el]}</div>
<div class=rating aria-label="${star} ดาว"><strong>${'★'.repeat(star)}</strong>${'☆'.repeat(10-star)}</div><div>ตัวซ้ำ ${dupes} <small>/ ${star<10?cost:'MAX'}</small></div></div>
${(()=>{let L=heroLv(i),need=lvNeed(L),x=s.xp[i]||0,c1=lvCost(i,1),c5=lvCost(i,5);return `<div class=lvbox><b>Lv.${L}<small> / ${LV_MAX}</small></b><span class=xpbar title="EXP ${x.toLocaleString('en-US')} / ${need.toLocaleString('en-US')}"><i style="width:${L>=LV_MAX?100:Math.round(x/need*100)}%"></i><u>${L>=LV_MAX?'MAX':x.toLocaleString('en-US')+' / '+need.toLocaleString('en-US')}</u></span><button class=go onclick="H.lvUp(${i},1)" ${L>=LV_MAX||coins<c1?'disabled':''}>${L>=LV_MAX?'MAX':'อัปเลเวล '+icn('resources-gold')+c1.toLocaleString('en-US')}</button><button onclick="H.lvUp(${i},5)" ${L>=LV_MAX||coins<c5?'disabled':''} title="อัป 5 เลเวล · เหรียญ ${c5.toLocaleString('en-US')}">+5</button></div>`})()}<div class=box>${stats}</div><div class=upgrade><button class=go onclick="H.hero(${i},'star')" ${star>=10||dupes<cost?'disabled':''}>${star>=10?'★ MAX':'อัปดาว ★'+(star+1)}</button><button onclick="H.summon()" title="ตัวซ้ำได้จากหออัญเชิญ">หาตัวซ้ำ · อัญเชิญ</button></div></div>
<div class=heroRight><div class=box><div class=subhead>สกิล <button onclick="H.hero(${i},'skill')">รายละเอียด ›</button></div><div class="row between">${skills}</div></div>
<div class="box gearbox"><div class=subhead>อุปกรณ์ <small>${worn.filter(Boolean).length} / 6</small></div><div class=loadout>${gear}</div><div class=pair>${pair}</div></div></div>
${dock('heroes')}${layer?`<div class=shade onclick="if(event.target===this)H.hero(${i})"><div class="panel overlay"><button class=close onclick="H.hero(${i})" aria-label="ปิด">×</button>${layer}</div></div>`:''}`,heroBack||'H.hub()');if(layer)document.querySelector('#hfp .overlay')?.scrollIntoView({block:'nearest'})}
let heroBack='',gearChoices=[]
function openHero(i,back){heroBack=back||'';hero(i)}
function wear(q,n){let c=gearChoices[n],i=hi,z=s.builds[i]||0,f=frame(),cur=(f.gearOf(i,z)||[])[q];if(!c)return
let same=cur&&(c.t===cur||Number.isInteger(cur.art)&&c.t.art===cur.art&&c.t.r===cur.r)
if(same)f.unwearSlot(i,z,q);else if(c.from==='bag')f.applyEquip(i,z,{picks:[{k:q,t:c.t,change:true,from:'bag',index:c.index}]});else f.wearRelic(i,z,c.t)
tone(3);hero(i);toast(same?'ถอดแล้ว':'✓ '+heroName(i)+' สวมใส่แล้ว')}
function starUp(i){let z=s.stars[i];if(z>=10||s.dupes[i]<costs[z])return;s.dupes[i]-=costs[z];s.stars[i]++;save();sfxPlay('levelup');hero(i);toast('★ '+heroName(i)+' ดาว '+s.stars[i]+' · SP สกิล +'+({SR:2,SSR:3}[window.gg?.(i)]||1))}
function focusHero(i){if(!s.owned.includes(i))return;s.focus=i;save();hero(i);toast('ชิ้นส่วนจากการชนะจะเป็นของ '+heroName(i))}
function heroBuild(i,z){s.builds[i]=z;save();hero(i)}
// Hero archive (lobby "Heroes"): every hero in the game — art, lore, element, role, base stats and skills
let arcAt=0,arcGrade='ทั้งหมด',arcEl=-1,arcMax=null
const arcIds=()=>[...Array.from({length:30},(_,i)=>i),...normalIds]
const arcRole=i=>rareLike(i)?frame().heroRole(i):legends[i-15][2]
function arcStats(i){try{let v=frame().kitQuiet(i,0).values;return [['hp','HP',v[2]],['atk','ATK',v[0]],['matk','MATK',v[15]],['def','DEF',v[1]],['spd','SPD',v[3]]]}catch(e){return null}}
// Skill list for any hero 0–49 (Rare/Normal from the battle deck, SR/SSR from the legend data): used by คลังฮีโร่ and หออัญเชิญ.
function heroSkills(i){if(!rareLike(i)){let L=legends[i-15];return [[6,7,8,'สกิล 1'],[9,10,11,'สกิล 2']].map(([a,b,c,t])=>`<div class=askill><i class="skp lg">${icn('menu-skills')}</i><div><b>${L[a]}</b><small>${t} · CD ${L[c]} · ${L[b]}</small></div></div>`).join('')+`<div class=askill><i class="skp lg">${icn('resources-star')}</i><div><b>ติดตัว · ${L[12]}</b><small>${L[13]}</small></div></div>`}
let dk=deck(i,frame().kitQuiet(i,0),1);return dk.map((x,j)=>`<div class=askill>${skImg(x,46)}<div><b style="color:${x.color}">${x.name}</b><small>${x.rest?'เฉพาะสะพาน':'สกิล '+(j+1)} · CD ${x.cd} วิ · ${x.note}</small></div></div>`).join('')+`<div class=askill>${skillPic(i,2)}<div><b>ติดตัว</b><small>${passive(i).replace('✦ ','')}</small></div></div>`}
function archive(i=arcAt,g=arcGrade,e=arcEl){arcAt=i;arcGrade=g;arcEl=e
if(!arcMax){arcMax=[0,0,0,0,0];playableIds.forEach(h=>{let st=arcStats(h);st&&st.forEach((x,k)=>arcMax[k]=Math.max(arcMax[k],x[2]))})}
let ids=arcIds().filter(h=>(g==='ทั้งหมด'||gg(h)===g)&&(e<0||affinity[h]===e))
let order=['SSR','SR','Rare','Normal'];ids.sort((a,b)=>order.indexOf(gg(a))-order.indexOf(gg(b))||s.owned.includes(b)-s.owned.includes(a))
let grade=gg(i),col=ranks[grade],el=affinity[i]??0,play=rareLike(i),own=s.owned.includes(i),role=arcRole(i)
let st=play?arcStats(i):null
let stats=st?st.map(([c,t,x],k)=>`<div class=abar>${icn('stats-'+c)}<span class=lab>${t}</span><span class=meter><b style="width:${Math.round(x/arcMax[k]*100)}%"></b></span><em>${Math.round(x).toLocaleString('en-US')}</em></div>`).join(''):''
let sk=''
if(!play){let L=legends[i-15];sk=[[6,7,8,'สกิล 1'],[9,10,11,'สกิล 2']].map(([a,b,c,t])=>`<div class=askill><i class="skp lg">${icn('menu-skills')}</i><div><b>${L[a]}</b><small>${t} · CD ${L[c]} · ${L[b]}</small></div></div>`).join('')+`<div class=askill><i class="skp lg">${icn('resources-star')}</i><div><b>ติดตัว · ${L[12]}</b><small>${L[13]}</small></div></div>`}
if(play){let dk=deck(i,frame().kitQuiet(i,0),1);sk=dk.map((x,j)=>`<div class=askill>${skImg(x,46)}<div><b style="color:${x.color}">${x.name}</b><small>${x.rest?'เฉพาะสะพาน':'สกิล '+(j+1)} · CD ${x.cd} วิ · ${x.note}</small></div></div>`).join('')+`<div class=askill>${skillPic(i,2)}<div><b>ติดตัว</b><small>${passive(i).replace('✦ ','')}</small></div></div>`}
let head=play?lore[2*i]:legends[i-15][1],bio=play?lore[2*i+1]:legends[i-15][5]
let status=!play?(hasHero(i)?`<span class="tag own">มีแล้ว · ตัวซ้ำ ${s.dupes[i]} · ลงสู้ได้เร็วๆ นี้</span>`:'<span class=tag>🔒 ยังไม่มี · อัญเชิญจากตู้จันทราเงิน / ตะวันทอง</span>'):own?`<span class="tag own">มีแล้ว · Lv.${heroLv(i)} · ★${s.stars[i]}</span>`:'<span class=tag>🔒 ยังไม่มี · อัญเชิญจากหออัญเชิญ</span>'
let cards=ids.map(h=>`<button class="acard${h===i?' on':''}${!hasHero(h)?' dim':''}" style="--rk:${ranks[gg(h)]}" onclick="H.archive(${h})" title="${gn(h)}">${pt(h)}<em>${gg(h)}</em><span>${gn(h)}</span>${stamp(affinity[h]??0,14)}</button>`).join('')
let chips=['ทั้งหมด','SSR','SR','Rare',...(NORMALS_ON?['Normal']:[])].map(x=>`<button class="${g===x?'on':''}" onclick="H.archive(${i},'${x}',${e})">${x}</button>`).join('')+'<span class=sep></span>'+enames.map((n,k)=>`<button class="el${e===k?' on':''}" onclick="H.archive(${i},'${g}',${e===k?-1:k})" title="ธาตุ${n}">${stamp(k,16)}</button>`).join('')
shell('archive','คลังฮีโร่',`<img class=figure src="${artURL(i)}" alt="${gn(i)}"><div class=nameplate style="--rk:${col}"><small>✦ ${grade.toUpperCase()} ✦</small><b>${gn(i)}</b></div><!--ui-->
<div class="panel alist"><div class=chips>${chips}</div><small>${ids.length} / ${arcIds().length} ฮีโร่ · มีแล้ว ${s.owned.length}</small><div class=agrid>${cards||'<p class=note>ไม่พบฮีโร่ในตัวกรองนี้</p>'}</div></div>
<div class="panel ainfo"><div class=ahead style="--rk:${col}"><div class=rarity>${grade.toUpperCase().split('').join(' ')}</div><h1>${gn(i).toUpperCase()}</h1><div class=subtitle>${head||''}</div><div class=classline>${icn('roles-'+(roleKeys[role]||'attack'))}${role}　·　${emblem(el)}</div>${status}</div>
${stats?`<div class=subhead>ค่าสถานะพื้นฐาน</div>${stats}`:''}${sk?`<div class=subhead>สกิล</div>${sk}`:''}${play?'':`<div class=subhead>ข้อมูล</div><div class=abar><span class=lab>พลังหลัก</span><em style="width:auto;margin-left:auto">${legends[i-15][3]}</em></div><div class=abar><span class=lab>ตำแหน่ง</span><em style="width:auto;margin-left:auto">แถว${legends[i-15][4]}</em></div><div class=abar><span class=lab>แพ้ทาง</span><em style="width:auto;margin-left:auto">${emblem(weakTo[el])}</em></div>`}<div class=subhead>ประวัติ</div><p class=bio>${bio||''}</p>
<div class="row center abtn">${play&&own?`<button class=go onclick="H.openHero(${i},'H.archive(${i})')">ข้อมูลฮีโร่</button>`:''}<button onclick="H.arcMotion(${i})">ท่าทาง · สกิลเคลื่อนไหว</button></div></div>`,'home()','hero')}
// ข้อมูลฮีโร่หนึ่งตัวสำหรับหน้าสารานุกรม (js/ency.js)
function encHero(i){if(!arcMax){arcMax=[0,0,0,0,0];playableIds.forEach(h=>{let st=arcStats(h);st&&st.forEach((x,k)=>arcMax[k]=Math.max(arcMax[k],x[2]))})}
let play=rareLike(i),L=legends[i-15],own=hasHero(i),st=play?arcStats(i):null
let sk=play?[...deck(i,frame().kitQuiet(i,0),1).map((x,j)=>[skImg(x,46),x.name,(x.rest?'เฉพาะสะพาน':'สกิล '+(j+1))+' · CD '+x.cd+' วิ',x.note]),[skillPic(i,2),'ติดตัว','',passive(i).replace('✦ ','')]]:[[6,7,8,'สกิล 1'],[9,10,11,'สกิล 2']].map(([a,b,c,t])=>[`<i class="skp lg">${icn('menu-skills')}</i>`,L[a],t+' · CD '+L[c],L[b]]).concat([[`<i class="skp lg">${icn('resources-star')}</i>`,L[12],'ติดตัว',L[13]]])
return {n:gn(i),g:gg(i),el:affinity[i]??0,role:arcRole(i),rk:roleKeys[arcRole(i)]||'attack',own,play,open:play&&s.owned.includes(i),lv:play&&own?heroLv(i):0,star:s.stars[i]||0,head:play?lore[2*i]:L[1],bio:play?lore[2*i+1]:L[5],art:artURL(i),st:st&&st.map(([c,t,x],k)=>[c,t,Math.round(x),Math.round(x/arcMax[k]*100)]),row:play?'':L[4],sk}}
const encList=()=>{let o=['SSR','SR','Rare','Normal'];return arcIds().map(i=>[i,gn(i),affinity[i]??0,gg(i),hasHero(i)]).sort((a,b)=>b[4]-a[4]||o.indexOf(a[3])-o.indexOf(b[3]))}
function arcMotion(i){selected=i;gallery(i)}
// Adventure hub
function hub(){teamCtx(false);prey=-1;b=frame().activeSlot();let SN=storyStages.length,sd=d||0;if(s.clear[sd]>=SN&&sd<2&&!newbie())sd++
let cl=Math.min(SN,s.clear[sd]||0),sn=Math.min(SN,cl+1),nx=storyStages[sn-1]||storyStages[0]
// การ์ดไปต่อ: ด่านถัดไปของระดับความยากที่เล่นอยู่ · สถิติใต้แต่ละโหมด (ชั้นสูงสุด ดาว ระลอกสูงสุด ชนะ Raid)
let bestWave=Math.max(0,...Object.values(s.road||{}).map(Number).filter(x=>x>=0)),rdOn=window.Raid?.isOpen(),rdWin=rdOn?(Raid.rd().win||[]).reduce((x,y)=>x+y,0):0
let rec={tower:s.clear[3]?`สูงสุด ชั้น ${s.clear[3]}/20`:'ยังไม่เริ่ม',story:`★ ${cl*3} / ${SN*3}`,bridge:bestWave?`สถิติ ระลอก ${bestWave}`:'ยังไม่เริ่ม'}
let cont=cl>=SN?`<b>ผ่านครบ ${SN} ด่าน</b><small>${diff[sd]} · ★ ${cl*3}</small>`:`<b>${nx.id} ${nx.name}</b><small>${sd?['','ยาก · ','นรก · '][sd]:''}${cl}/${SN} ด่าน · ★ ${cl*3}</small>`
// ภาพของผู้เล่น assets/ui/hub.webp (ป้ายเปล่า) · ข้อความวาดสดทับ พิกัดอิงภาพ 1672x941 · จอแนวตั้งตัดภาพเป็นชิ้นจากไฟล์เดียวกัน
let place=[['tower','H.map(1)','หอคอยกาลเวลา','ชั้น '+Math.min(20,s.clear[3]+1)],['story',`H.map(0,${sd},${sn})`,'เนื้อเรื่อง',nx.id],['bridge','H.bridge()','สะพานนิรันดร์','ระลอก '+wave()]]
let menu=[["openGarden()",'สวนเวลาลอยฟ้า',185],['H.openHero(-1)','ฮีโร่',386],['H.party()','จัดทีม',558],['H.smelt()','โรงตีเหล็ก',732],['H.book()','สมุดมอนสเตอร์',946],['Gear.open()','อุปกรณ์',1178]]
show('ผจญภัย',`<div id=hfp class="p-hub hb"><header class="stTop hbTop"><button class=stBack onclick="home()" aria-label="กลับเมือง">❮</button><strong>ผจญภัย</strong>${resBar()}</header>
<div class=hbRes><button class=hbMenu onclick="home()" aria-label="กลับเมือง"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5M11.5 5.5 5 12l6.5 6.5"/></svg></button><b class=lzE>80/100</b><b class=lzG>${coins.toLocaleString('en-US')}</b><b class=lzD>${s.gem.toLocaleString('en-US')}</b></div>
${place.map(([k,f,t,sub])=>`<button class="hbPlace ${k}" onclick="${f}"><span><b>${t}</b><small>${sub}</small><em class=hbRec>${rec[k]}</em></span></button>`).join('')}
<button class="hbRaid${rdOn?'':' lock'}" onclick="Raid.open()"><i></i><span><b>Raid Boss</b><small>${rdOn?'สิทธิ์ '+Raid.rd().tries+'/3 · ชนะ '+rdWin:'เปิดหลังจบบทที่ 1'}</small></span></button>
<button class=hbCont onclick="H.map(0,${sd},${sn})" aria-label="ไปต่อ ${nx.id} ${nx.name}"><img src="${stArt(nx.art)}" alt=""><span>${cont}</span></button>
<nav class=hbNav>${menu.map(([f,t,x])=>`<button onclick="${f}" style="--x:${x}"><i></i><span>${t}</span></button>`).join('')}</nav><button class="hbGo go" onclick="H.map(0,${sd},${sn})">ไปต่อ ›</button><div class=toast role=status hidden></div></div>`)}
// Team: pads by formation (front row lower, closer to the enemy), roster of owned heroes
function fightInfo(){if(prey>=0)return {id:'ล่า',name:monsters[prey],ids:lineup(0,n,d)}
if(m===1)return {id:'ชั้น '+n,name:'หอคอยกาลเวลา',ids:lineup(1,n,d)}
if(m===2)return {id:'ชั้น '+n,name:'เหมือง',ids:lineup(2,n,d)}
let st=storyStages[n-1];return {id:st?st.id:'ด่าน '+n,name:st?st.name:names[0],ids:lineup(0,n,d)}}
let teamUndo=null,tmRole=''
// หน้าจัดทีม (css/team.css): ไอคอนเส้น สีธาตุ และจุดเล็งหน้าฮีโร่ในการ์ด [ขยาย %, ตำแหน่งแนวนอน %]
const tmSvg=(d,f)=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="${f?'currentColor':'none'}" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`
const tmIcon={back:tmSvg('<path d="M20 12H5M11 5l-7 7 7 7" stroke-width="2.2"/>'),home:tmSvg('<path d="M12 3.5L2.8 12H6v8h4.2v-5.4h3.6V20H18v-8h3.2z"/>',1),left:tmSvg('<path d="M15 4l-7 8 7 8" stroke-width="2.4"/>'),right:tmSvg('<path d="M9 4l7 8-7 8" stroke-width="2.4"/>'),reset:tmSvg('<path d="M4.5 11a7.7 7.7 0 0 1 13.8-3.6L20 9.4M20 4.6v4.8h-4.8M19.5 13a7.7 7.7 0 0 1-13.8 3.6L4 14.6M4 19.4v-4.8h4.8" stroke-width="1.9"/>'),all:tmSvg('<path d="M3.5 3.5h7v7h-7zM13.5 3.5h7v7h-7zM3.5 13.5h7v7h-7zM13.5 13.5h7v7h-7z"/>'),tank:tmSvg('<path d="M12 2.5l8 2.8v6.2c0 5-3.4 8.3-8 10-4.6-1.7-8-5-8-10V5.3z"/><path d="M12 5.6l5 1.8v4.3c0 3.2-2 5.4-5 6.7z" fill="currentColor"/>'),attack:tmSvg('<path d="M3 3l3.4.8 10.8 10.8-2.6 2.6L3.8 6.4zM21 3l-3.4.8L6.8 14.6l2.6 2.6L20.2 6.4zM18.9 13l-5.9 5.9M5.1 13l5.9 5.9M16.6 16.6L20.8 21M7.4 16.6L3.2 21"/>'),mage:tmSvg('<path d="M3.5 20.5L13 11"  stroke-width="2.2"/><circle cx="16.3" cy="7.7" r="4.2"/><path d="M16.3 5.2l.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8z" fill="currentColor"/><path d="M16.3 1.6v1M22.4 7.7h-1M20.6 3.4l-.7.7M20.6 12l-.7-.7"/>'),healer:tmSvg('<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>'),support:tmSvg('<path d="M3 20c.4-9 5-15.4 18-16.6-.4 3-1.6 4.6-3.4 5.6 1 0 1.700 0 2.400-.3-.9 2.700-2.700 4-5 4.500.8.2 1.500.2 2.100 0-1.500 3-4.500 4.300-8.700 3.900C6.600 17 4.700 18 3 20z"/><path d="M6.500 15.500c2-3.500 5-6 9-7.500"/>')}
const tmElement=['#c98a3e','#3f8fe0','#3fb98f','#e0592f','#e2b94a','#8a4fd0'],tmFocus={0:[190,64],1:[185,69],2:[190,57],3:[190,62],6:[170,74],7:[190,64]}
// ภาพการ์ดเต็มช่อง assets/ui/team-cards.webp (10x5 ช่องตามหมายเลขฮีโร่) · ค่า = กรอบหน้าสำหรับรูปเล็ก [ซ้าย, บน, กว้าง] เป็นสัดส่วนของช่อง · ตัวที่ยังไม่มีใช้ภาพเดิม
const tmCards={0:[0.233,0.069,0.651],1:[0.247,0.063,0.632],2:[0.221,0.045,0.651],3:[0.241,0.047,0.69],4:[0.326,0.053,0.672],5:[0.191,0.047,0.671],6:[0.284,0.006,0.69],7:[0.217,0.136,0.652],8:[0.329,0.053,0.651],9:[0.225,0.03,0.671],10:[0.138,0.024,0.672],11:[0.142,0.03,0.671],12:[0.215,0.036,0.71],13:[0.247,0.047,0.672],14:[0.231,0.006,0.651]}
const tmFace=i=>{let c=tmCards[i];if(!c)return pt(i);let [x,y,w]=c,h=w*.6,X=(i%10+x)/(10-w)*100,Y=(Math.floor(i/10)+y)/(5-h)*100;return `<i class="pt card" style="background-size:${1000/w}% ${500/h}%;background-position:${X}% ${Y}%"></i>`}
function teamRole(k){tmRole=tmRole===k?'':k;party(pos)}
function teamScroll(d){let el=document.querySelector('#hfp .lineup');el?.scrollBy({left:d*el.clientWidth*.8,behavior:'smooth'})}
function teamPop(title,html){let box=document.querySelector('#hfp .tmPop');if(!box)return;box.hidden=false;box.onclick=e=>{if(e.target===box)box.hidden=true};box.innerHTML=`<div class=tmPane><header><h2>${title}</h2><button class=tmSq onclick="this.closest('.tmPop').hidden=true" aria-label="ปิด">×</button></header>${html}</div>`;box.querySelector('button').focus()}
function teamPlans(){teamPop('เลือกแผนทีม',`<div class="tmPlans${s.sm?' c1':''}">${formList().map((f,q)=>{let on=formOpen(q);return `<button class="${s.form===q?'on':''}${on?'':' lock'}" data-plan="${q}" onclick="H.setForm(${q})" ${on?'':'disabled'}>${s.sm?`<i class=tmB3 style="background-position-x:${(on?q:5)/6*100}%"></i>`:`<i class="tmBoard" style="background-position-x:${(f.front-1)/3*100}%"></i>`}<b>${f.name}</b><u>หน้า ${f.front}${(f.size||slotN())>f.front?' · หลัง '+((f.size||slotN())-f.front):''}</u><small>${on?f.info:'🔒 '+f.need}</small></button>`}).join('')}</div>`)}
function teamHelp(){teamPop('วิธีจัดทีม','<ul><li>แตะการ์ดที่อยากเปลี่ยน แล้วแตะฮีโร่จากแถบล่าง หรือลากฮีโร่มาวางบนการ์ด</li><li>วางช่องว่างไหนก็ได้ ตอนสู้จะยืนแถวหน้าหรือหลังตามช่องที่วาง</li><li>ฮีโร่ที่อยู่ในทีมแล้ว ลากไปช่องว่างเพื่อย้าย หรือลากไปทับตัวอื่นเพื่อสลับที่</li><li>แถวหน้าควรเป็นแทงก์ แถวหลังเหมาะกับจอมเวท ฮีล และซัพพอร์ต</li><li>'+(s.sm?'ครบทุกช่องของแผนแล้วโบนัสจะทำงาน':'ครบทุกช่องแล้วโบนัสของแผนจะทำงาน')+'</li><li>'+(slotN()===3?'ตอนนี้ลงได้ 3 ตัว · จบบทที่ 3 เปิดช่องที่ 4 · จบบทที่ 4 เปิดช่องที่ 5':s.sm?'บทที่ 1 ระดับง่ายลงได้ 3 ตัว ทีมนี้แยกจากทีมของโหมดอื่น':slotN()===4?'จบบทที่ 4 เปิดช่องฮีโร่ที่ 5 · หมายเลข 1 2 3 คือทีมที่บันทึกแยกกัน':'หมายเลข 1 2 3 คือทีมที่บันทึกไว้แยกกัน ระบบบันทึกให้เอง')+'</li></ul>')}
function party(j=0){if(slotN()===3)teamCtx(true);syncSlots();if(!document.querySelector('#hfp.p-team')){fromMap=$('vault')?'vault':document.querySelector('#hfp.p-story,#hfp.p-tower,#hfp.p-book,#hfp.p-victory')?true:fromMap;teamUndo={team:s.team.slice(),form:s.form,slots:s.slots.slice()}}
j=Math.max(0,Math.min(j,teamSize()-1));pos=j
let SZ=teamSize(),F=formOf().front,nb=SZ-F,info=fightInfo(),full=s.team.length===SZ,plan=formOf(),role=l=>frame().heroRole(l)
const sum=o=>Object.entries(o).map(([k,v])=>k+' +'+v+'%').join(' · ')
// ช่องการ์ด: แถวหลังอยู่ซ้าย (ลำดับ F..4) แถวหน้าอยู่ขวา (0..F-1)
const cell=l=>{let h=s.slots[l],on=l===j
if(h==null)return `<div class="tmCell"><button class="place empty${on?' chosen':''}" data-index="${l}" onclick="H.party(${l})" aria-label="ช่องว่าง แตะแล้วเลือกฮีโร่จากแถบล่าง"><i class=tmFrame></i><span class=tmPlus></span></button></div>`
let g=gg(h),[zoom,cx]=tmFocus[h]||(isNormal(h)?[165,58]:[195,66])
return `<div class="tmCell${on?' on':''}"><button class="place${on?' chosen':''}" data-index="${l}" data-member="${h}" onclick="H.party(${l})" aria-label="${heroName(h)} ${role(h)} เลเวล ${heroLv(h)}"><span class=tmArt style="--ec:${tmElement[affinity[h]??0]}">${tmCards[h]?`<i class=full style="background-position:${h%10/9*100}% ${Math.floor(h/10)/4*100}%"></i>`:`<i style="background-image:url('${artURL(h)}');background-size:${zoom}% auto;background-position:${cx}% ${isNormal(h)?0:1}%"></i>`}</span><i class=tmFrame style="background-position-x:${({Normal:0,Rare:1,SR:2,SSR:3}[g]??1)*25}%"></i><span class="tmKit tmRole">${tmIcon[roleKeys[role(h)]]||tmIcon.attack}</span><em class=tmLv>Lv.<b>${heroLv(h)}</b></em><b class=tmName>${heroName(h)}</b><span class=tmBase><u style="--rk:${ranks[g]}">${g==='Normal'?'N':g==='Rare'?'R':g}</u>${bStars(s.stars[h])}</span></button>${on?`<div class=tmAct><button onclick="H.openHero(${h},'H.party(${l})')">ข้อมูลฮีโร่</button><button class=out onclick="H.unteam(${l})" ${s.team.length<2?'disabled':''}>นำออก</button></div>`:''}</div>`}
const group=(name,th,o,n,from)=>!n?'':`<div class="tmGroup" style="--n:${n}"><div class="tmBuff${full?'':' off'}" title="${full?'โบนัสทำงาน':'โบนัสทำงานเมื่อทีมครบ '+SZ+' ตัว'}">${tmIcon[{ATK:'attack',MATK:'mage',SPD:'support'}[Object.keys(o)[0]]||'tank']}<span>${sum(o)}</span></div><h3 title="${th}"><span>${name}</span></h3><div class=tmCards>${Array.from({length:n},(_,k)=>cell(from+k)).join('')}</div></div>`
let owned=playableIds.filter(l=>s.owned.includes(l)),shown=owned.filter(l=>!tmRole||role(l)===tmRole)
let roster=shown.map(l=>`<button class="member${s.slots[j]===l?' chosen':''}${s.team.includes(l)?' in':''}" data-member="${l}" onclick="H.swap(${l})" title="${s.team.includes(l)?'สลับตำแหน่ง':'นำเข้าทีม'} · ${heroName(l)}">${tmFace(l)}<b>${heroName(l)}</b>${s.team.includes(l)?`<span>${s.slots.indexOf(l)<F?'หน้า':'หลัง'}</span>`:''}</button>`).join('')
let back=prey>=0?`H.book(${prey})`:fromMap==='vault'?'H.bridge()':fromMap?'H.back()':'H.hub()',board=f=>s.sm?`<i class=tmB3 style="background-position-x:${forms3.indexOf(f)/6*100}%"></i>`:`<i class="tmBoard" style="background-position-x:${(f.front-1)/3*100}%"></i>`
keepList.now?.();keepList.now=null;let top=document.querySelector('#hfp.p-team')?panel.scrollTop:0
show('จัดทีม',`<div id=hfp class="p-team${s.sm?' c1 f'+s.form:''}"><section>
<div class=tmTop><button class=tmSq onclick="${back}" aria-label="ย้อนกลับ" title="ย้อนกลับ">${tmIcon.back}</button><button class=tmSq onclick="home()" aria-label="กลับเมือง" title="กลับเมือง">${tmIcon.home}</button><button class="tmSq o" onclick="H.teamHelp()" aria-label="วิธีจัดทีม" title="วิธีจัดทีม">?</button></div>
<div class=tmTitle><h1><span>TEAM</span></h1><strong>POWER ${Math.round(teamPower()).toLocaleString('en-US')}</strong></div>
<div class=tmOath><i class="tmKit"></i><div><b>${plan.name}</b><span class="${full?'green':'red'}">${full?(SZ>1?'โบนัสแผนทำงานแล้ว':'ยังไม่มีโบนัส'):`เลือกอีก ${SZ-s.team.length} ตัวเพื่อเปิดโบนัส`}</span></div></div>
<div class="tmPane tmSet"><div class=tmTabs>${s.sm?`<em class=tmCh1>${slotN()===3?'🔒 ช่องที่ 4<br>จบบทที่ 3':'ทีมบทที่ 1'}</em>`:[0,1,2].map(k=>`<button class="${k===(s.preset||0)?'on':''}" onclick="H.preset(${k})" aria-label="ทีม ${k+1}">${k+1}</button>`).join('')}</div><div class=tmCount><span>${s.team.length} / ${SZ}</span>${!s.sm&&slotN()===4?'<small class=tmNext>🔒 ช่องที่ 5 · จบบทที่ 4</small>':''}</div><button class=tmReset onclick="H.resetTeam()" title="คืนทีมเป็นแบบตอนเปิดหน้านี้">${tmIcon.reset}RESET</button></div>
<div class="tmPane tmPlan">${board(plan)}<b>${plan.name}</b><button class="tmKit tmChange" onclick="H.teamPlans()" aria-label="เปลี่ยนแผน"></button></div>
<div class=tmField>${group('BACK ROW','แถวหลัง',plan.bs,nb,F)}${group('FRONT ROW','แถวหน้า',plan.fs,F,0)}</div>
<nav class=tmFilter>${[['','All','ทั้งหมด','all'],['แทงก์','Tank','แทงก์','tank'],['โจมตี','Attack','โจมตี','attack'],['จอมเวท','Mage','จอมเวท','mage'],['ฮีล','Heal','ฮีล','healer'],['ซัพพอร์ต','Support','ซัพพอร์ต','support']].map(([k,t,th,ic])=>`<button class="${tmRole===k?'on':''}" onclick="H.teamRole('${k}')" title="${th}" aria-pressed="${tmRole===k}">${tmIcon[ic]}${t}</button>`).join('')}</nav>
<button class="tmArr l" onclick="H.teamScroll(-1)" aria-label="เลื่อนซ้าย">${tmIcon.left}</button><div class=lineup>${roster||'<p>ยังไม่มีฮีโร่บทบาทนี้</p>'}</div><button class="tmArr r" onclick="H.teamScroll(1)" aria-label="เลื่อนขวา">${tmIcon.right}</button>
<div class=tmStage><span>${info.id}　${info.name}${m===0&&d?' · '+['','ยาก','นรก'][d]:''}</span>${info.ids.slice(0,3).map(e=>`<button onclick="H.book(${e})" title="${monsters[e]}" aria-label="${monsters[e]}">${mobArt(e+1)}</button>`).join('')}</div>
<button class="tmKit tmBattle" onclick="H.start()" aria-label="เริ่มต่อสู้"></button>
<div class=tmPop hidden></div></section><div class=toast role=status hidden></div></div>`);hsp();keepList('team');panel.scrollTop=top
teamDrag()}
function unteam(j){if(s.team.length<2||s.slots[j]==null)return;s.team=s.team.filter(h=>h!==s.slots[j]);save();party(j)}
function preset(k){if(![0,1,2].includes(k)||s.sm)return;save();s.preset=k;let p=s.presets[k];s.team=p.team.filter(i=>s.owned.includes(i));if(!s.team.length)s.team=[s.owned[0]];s.form=p.form;s.slots=p.slots;save();party(0)}
function resetTeam(){if(teamUndo){s.team=teamUndo.team.slice();s.form=teamUndo.form;s.slots=teamUndo.slots.slice();save()}party(0)}
// Drag a hero (from the roster or a slot) onto a slot
function teamDrag(){let root=document.querySelector('#hfp.p-team');if(!root||root.dataset.drag)return;root.dataset.drag=1;let drag=null
const at=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('#hfp .place')
const stop=()=>{if(!drag)return;drag.target?.classList.remove('over');drag.ghost?.remove();drag=null}
root.addEventListener('pointerdown',e=>{let src=e.target.closest('[data-member]');if(!src||e.button!==0||!e.isPrimary)return;drag={id:+src.dataset.member,x:e.clientX,y:e.clientY,p:e.pointerId}})
root.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.p)return
if(!drag.ghost){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;drag.ghost=document.createElement('div');drag.ghost.className='moving';drag.ghost.innerHTML=heroWalk(drag.id);root.append(drag.ghost);hsp()}
let r=root.getBoundingClientRect();drag.ghost.style.left=e.clientX-r.left+'px';drag.ghost.style.top=e.clientY-r.top+'px';drag.target?.classList.remove('over');drag.target=at(e);drag.target?.classList.add('over')})
root.addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.p)return;let dest=at(e),{ghost,id}=drag;stop();if(ghost&&dest){root.addEventListener('click',x=>{x.stopPropagation();x.preventDefault()},{capture:true,once:true});pos=+dest.dataset.index;swap(id)}})
root.addEventListener('pointercancel',stop)}
function setForm(q){if(!formList()[q]||!formOpen(q))return;s.form=q;save();party(pos)}
// Results page (story, tower, prey)
// Battle result (HOURFALL-Battle-Result): MVP portrait on the left · title + stars · heroes with animated EXP bars · items · buttons.
// No hero shards or heroes drop from battles; new heroes come from หออัญเชิญ.
// หน้าแพ้: ภาพของผู้เล่น assets/story/lose.webp ใช้ฉาก Kiran เสมอตามที่ผู้เล่นเลือก ไม่ขึ้นกับทีม · ตัวเลขและชื่อด่านเป็นข้อความจริง ปุ่มในภาพกดได้
function defeatPage(info){let back=prey>=0?`H.book(${prey})`:'H.map('+m+')',gear="bagView='auto';openBag()",name='KIRAN'
let stage=`${info.id||''}　${info.name||info.title}`,hot=(x,y,w,h,f,t,c='')=>`<button class="lzHot ${c}" style="left:${x/16.72}%;top:${y/9.41}%;width:${w/16.72}%;height:${h/9.41}%" onclick="${f}" aria-label="${t}"></button>`
show('ผลการต่อสู้',`<div id=hfp class=p-lose><div class=lzWide><b class=lzE>80/100</b><b class=lzG>${coins.toLocaleString('en-US')}</b><b class=lzD>${s.gem.toLocaleString('en-US')}</b><b class=lzStage>${stage}</b><b class=lzName>${name}</b>
${hot(28,14,58,58,back,'ย้อนกลับ')}${hot(690,2,290,76,'H.hub()','หน้าผจญภัย')}${hot(920,536,184,184,'H.party()','จัดทีม','round')}${hot(1202,536,184,184,gear,'สวมของอัตโนมัติ','round')}${hot(673,802,260,88,'H.party()','จัดทีม')}${hot(949,802,338,88,gear,'สวมของอัตโนมัติ')}${hot(1301,800,337,94,'H.start()','ลองอีกครั้ง','gold')}</div>
<div class=lzTall><header class=stTop><button class=stBack onclick="${back}" aria-label="ย้อนกลับ">❮</button><strong>ผลการต่อสู้</strong>${resBar()}</header><div class=lzTop><b>✦ ${name} ✦</b></div><div class=lzMid><b class=lzStage>${stage}</b></div><div class=lzBtn><button class=go onclick="H.start()">ลองอีกครั้ง</button><button onclick="H.party()">จัดทีม</button><button onclick="${gear}">สวมของอัตโนมัติ</button></div></div></div>`)}
function victory(win,info){lastWin={win,info};let i=s.team.find(h=>r?.team?.find(u=>u.i===h&&u.hp>0))??s.team[0]
if(!win)return defeatPage(info)
let items=win?[info.ticket!=null?{pic:ticketImg(info.ticket,'tk'),q:1,name:ticketNames[info.ticket],info:'ใช้อัญเชิญฮีโร่ที่หออัญเชิญ · '+machines[info.ticket].name,cls:'t'+info.ticket}:null,info.gold?{pic:`<img src="${stArt('gold.webp')}" alt="">`,q:info.gold,name:'เหรียญ',info:'ใช้อัปเลเวลฮีโร่ ซื้อของ และตีบวก',cls:'gold'}:null,
...Object.entries(info.drops).map(([k,c])=>({pic:icoDrop(+k),q:c,name:dropNames[k-1],info:'วัตถุดิบจาก '+(monsters[k-1]||'มอนสเตอร์')+' · ใช้หลอมอุปกรณ์ที่โรงตีเหล็ก',cls:'mat'})),
...(info.ng?.items||[]).map(t=>({pic:Gear.pic(t),q:1,name:Gear.name(t),info:Gear.line(t),cls:'ng'})),info.ng?.stone?{pic:Gear.stone,q:info.ng.stone,name:'หินชำระ',info:'ลบค่าติดลบของอาวุธหรือเกราะได้ 1 ค่า',cls:'ng'}:null,info.seal?{pic:`<img src="${itemArt(114)}" alt="">`,q:1,name:'ตราดารา',info:'HP ทั้งทีม +5% ถาวร',cls:'seal'}:null].filter(Boolean):[]
victory.items=items;victory.rows=info.rows||[]
winPage(info,items);setTimeout(resultPlay,250)}
// หน้าชนะ: ภาพของผู้เล่น assets/story/win.webp (กรอบเปล่า) ข้อความ หลอด EXP ไอเทม และป้ายปุ่มวาดสดทับ จึงคมทุกขนาดจอ · โครงเดียวกับหน้าแพ้
const wzIco={exp:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm0 3.500V13l3 2M5 3 2.500 5.500M19 3l2.500 2.500" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',again:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.500-4M4 13a8 8 0 0 0 14.500 4M5 3v4.500h4.500M19 21v-4.500h-4.500" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>'}
function winPage(info,items){let back=prey>=0?`H.book(${prey})`:'H.map('+m+')',rows=info.rows||[]
let [nf,nt]=prey>=0?[`H.book(${prey})`,'กลับสมุด']:m===1?(n<cap()?['H.next()','ชั้นถัดไป ›']:['H.map(1)','กลับหอคอย']):(n<cap()?[`H.map(0,${d},${n+1})`,'ด่านถัดไป ›']:['H.map(0)','กลับแผนที่'])
let stage=`${info.id||''}　${info.name||info.title}`,hot=(x,y,w,h,f,t)=>`<button class=lzHot style="left:${x/16.72}%;top:${y/9.41}%;width:${w/16.72}%;height:${h/9.41}%" onclick="${f}" aria-label="${t}"></button>`
let team=Array.from({length:Math.max(rows.length,teamSize())},(_,q)=>{let x=rows[q];if(!x)return `<button class="wzRow none" onclick="H.party()"><span class=wzFace>+</span><span class=wzName>ช่องว่าง<small>แตะเพื่อเพิ่มฮีโร่</small></span></button>`
return `<button class=wzRow onclick="H.resultInfo('hero',${q})"><span class=wzFace>${x.i<15?`<i style="${faceBox(x.i)}"></i>`:pt(x.i)}</span><span class=wzName>${heroName(x.i)}<small id=brL${q}>Lv.${x.l0}</small></span><span class=wzBar><span id=brV${q}>${x.x0} / ${lvNeed(x.l0)}</span><span class=wzTrack><i id=brG${q} style="width:${x.x0/lvNeed(x.l0)*100}%"></i></span></span><span id=brU${q} class=gain>+${info.exp}</span></button>`}).join('')
let loot=items.map((x,q)=>`<button class="wzItem ${x.cls}" onclick="H.resultInfo('item',${q})"><span class=wzTile>${x.pic}</span><span><b>${x.name}</b>×${x.q.toLocaleString('en-US')}</span></button>`).join('')||'<p>ไม่มีไอเทม</p>'
show('ผลการต่อสู้',`<div id=hfp class="p-victory p-win"><div class=wzArt><b class=lzE>80/100</b><b class=lzG>${coins.toLocaleString('en-US')}</b><b class=lzD>${s.gem.toLocaleString('en-US')}</b><b class=lzName>KIRAN</b>${hot(28,12,58,58,back,'ย้อนกลับ')}${hot(690,2,290,72,'H.hub()','หน้าผจญภัย')}</div>
<header class="stTop wzTop"><button class=stBack onclick="${back}" aria-label="ย้อนกลับ">❮</button><strong>ผลการต่อสู้</strong>${resBar()}</header><div class=wzHero><b>✦ KIRAN ✦</b></div><div class=wzTitle></div>
<b class=wzStage>${stage}</b><div class=wzTeam><header><b>ฮีโร่ที่ลงสนาม</b><span>+${info.exp} EXP ต่อคน</span></header>${team}</div>
<div class="wzLoot n${Math.min(5,items.length)}"><b class=wzHead>ไอเทมที่ได้รับ</b>${loot}</div>
<div class=wzBtns><button onclick="H.resultPlay()">${wzIco.exp}ดู EXP ซ้ำ</button><button onclick="H.start()">${wzIco.again}เล่นซ้ำ</button><button class=gold onclick="${nf}">${nt}</button></div><div class=brModal></div></div>`)}
// EXP bars fill from the old value; a level-up fills to the end, then restarts on the new level
let brRaf=0
function resultPlay(){cancelAnimationFrame(brRaf);let rows=victory.rows||[],t0=performance.now(),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
const frame=now=>{let done=true;rows.forEach((x,q)=>{let el=document.getElementById('brG'+q);if(!el)return
let p=reduce?1:Math.max(0,Math.min(1,(now-t0-120*q)/1400)),levels=x.l1-x.l0,pos=p*(levels+(x.x1/lvNeed(x.l1))-(x.x0/lvNeed(x.l0))),L=x.l0,f=x.x0/lvNeed(x.l0)+pos
while(f>=1&&L<x.l1){f-=1;L++}if(p<1)done=false;f=Math.min(1,Math.max(0,f))
el.style.width=f*100+'%';document.getElementById('brL'+q).textContent='Lv.'+L;document.getElementById('brV'+q).textContent=(L>=LV_MAX?'MAX':Math.round(f*lvNeed(L))+' / '+lvNeed(L))
let u=document.getElementById('brU'+q);if(L>x.l0){u.className='up';u.textContent='Lv.'+x.l0+' → '+L}else{u.className='gain';u.textContent='+'+(lastWin?.info?.exp||0)}})
if(!done)brRaf=requestAnimationFrame(frame)}
brRaf=requestAnimationFrame(frame)}
function resultInfo(kind,q){let box=document.querySelector('#hfp .brModal');if(!box)return;let body
if(kind==='hero'){let x=victory.rows[q];body=`<span class=big>${pt(x.i)}</span><h2>${heroName(x.i)}${x.l1>x.l0?' · เลเวลอัป':''}</h2><p>ก่อนสู้ Lv.${x.l0} · ${x.x0} / ${lvNeed(x.l0)} EXP<br><b>ได้รับ +${lastWin?.info?.exp||0} EXP</b><br>ตอนนี้ Lv.${x.l1} · ${x.l1>=LV_MAX?'MAX':x.x1+' / '+lvNeed(x.l1)+' EXP'}</p>`}
else{let x=victory.items[q];body=`<span class="big ${x.cls}">${x.pic}</span><h2>${x.name}</h2><p>${x.info}<br>ได้รับ ×${x.q.toLocaleString('en-US')}</p>`}
box.innerHTML=`<div class=dim onclick="if(event.target===this)this.parentElement.innerHTML=''"><div class=card>${body}<button class=go onclick="this.closest('.brModal').innerHTML=''">ปิด</button></div></div>`}
// Drops: every win gives one of each of the first two monster kinds (bosses drop too); a prey gives 2 of its monster
function lootDrops(ids){let got={},kinds=prey>=0?[prey,prey]:[...new Set(ids.filter(e=>e<25))].slice(0,2);for(let e of kinds){let k=e+1;s.stock[k]=(s.stock[k]||0)+1;got[k]=(got[k]||0)+1};return got}
// Forge: smelt ores from monster drops
function smelt(k=recipeAt){recipeAt=Math.max(0,Math.min(oreRecipes.length-1,+k||0));let [name,inputs]=oreRecipes[recipeAt],rows=Object.entries(inputs),miss=rows.find(([n,c])=>stockOf(n)<c)
shell('forge','โรงตีเหล็ก',`<div class=focus>${icoOre(recipeAt)}</div><!--ui--><div class="side panel column"><h2>${name}</h2>${rows.map(([n,c])=>`<button class="row ingredient" onclick="H.book(${n-1})">${icoDrop(+n)}<span>${dropNames[n-1]}<small>${monsters[n-1]}</small></span><b class="${stockOf(n)>=c?'green':'red'}">${stockOf(n)}/${c}</b></button>`).join('')}<small>มีแร่นี้แล้ว ${stockOf('m'+recipeAt)} ก้อน · เก็บในกระเป๋า หมวดวัตถุดิบ</small>
${miss?`<button class=go onclick="H.book(${miss[0]-1})">ไปหาวัตถุดิบ</button>`:'<button class=go onclick="H.craftOre()">หลอมแร่ ×1</button>'}${window.Gem?.isOpen()?`<button class=gmgo onclick="Gem.kind(${recipeAt});Gem.open('make',-1,-1,'H.smelt(${recipeAt})')">ทำอัญมณีจากแร่นี้</button>`:''}</div><footer><div class=scroll>${oreRecipes.map((o,q)=>`<button class="slot${q===recipeAt?' on':''}" onclick="H.smelt(${q})" title="${o[0]}">${icoOre(q)}${stockOf('m'+q)?'<span>'+stockOf('m'+q)+'</span>':''}</button>`).join('')}</div></footer>`)}
function craftOre(){let [name,inputs]=oreRecipes[recipeAt],rows=Object.entries(inputs);if(rows.some(([k,c])=>stockOf(k)<c))return;rows.forEach(([k,c])=>s.stock[k]-=c);s.stock['m'+recipeAt]=stockOf('m'+recipeAt)+1;save();sfxPlay('forge');smelt();toast('ได้รับ'+name+' ×1')}
// Bestiary: animated monster, its drop, prey it
function book(i=mon){i=+i;if(!Number.isInteger(i)||i<0||i>24)i=0;mon=i
let loc=['เนื้อเรื่อง','','','หอคอย','เหมือง'].map((u,l)=>{if(!u)return '';let f=Array.from({length:l===0?10:l===3?20:30},(_,x)=>x+1).filter(x=>lineup(l===0?0:l-2,x,0).includes(i));return f.length?u+' '+(l===0?f.map(x=>'1-'+x).join(', '):spans(f)):''}).filter(Boolean)
shell('book','สมุดมอนสเตอร์',`<div class="focus${i<20?' hasCard':''}">${mobCard(i+1)}${mobPic(i+1,true)}</div><!--ui--><div class="side panel"><small>${isBossI(i)?'BOSS':'No.'} ${i+1}</small><h2>${monsters[i]}</h2><small>${emblem(beasts[i])} ${moveset[i]}</small><p class=note>${effects[trait(i)]}</p><hr><div class="row center"><div class=slot>${icoDrop(i+1)}</div><span>${dropNames[i]}</span></div><p>มีแล้ว ${stockOf(i+1)} ชิ้น</p><small>${loc.join(' · ')||'ล่าได้จากปุ่มด้านล่าง'}</small>
<button class=go onclick="H.huntGo(${i})">ไปยังด่าน</button></div><footer><button onclick="H.book(${(i+24)%25})" aria-label="ก่อนหน้า">❮</button><div class=scroll>${monsters.map((t,e)=>`<button class="slot${e===i?' on':''}" onclick="H.book(${e})">${mobArt(e+1)}</button>`).join('')}</div><button onclick="H.book(${(i+1)%25})" aria-label="ถัดไป">❯</button></footer>`)
let el=document.querySelector('#hfp footer .slot.on');el?.scrollIntoView({inline:'center',block:'nearest'})}
const spans=f=>f.reduce((o,x)=>{let t=o[o.length-1];t&&t[1]===x-1?t[1]=x:o.push([x,x]);return o},[]).map(([a,b])=>a===b?a:a+'–'+b).join(', ')
function huntGo(i){teamCtx(false);prey=i;m=0;n=Math.max(1,s.clear[d]);party(0)}
// Tower
function towerPage(){teamCtx(false);let top1=top(),seal=Math.ceil(n/5)*5
shell('tower','หอคอยกาลเวลา',[1,0,-1].map((k,y)=>{let f=n+k;return f<1||f>cap()?'':`<button class="floor plaque${k?'':' on'}" style="top:${[18,50,81][y]}%" onclick="H.map(1,0,${f})" ${f>top1?'disabled':''}>${f%5===0?'♛ ':''}ชั้น ${f}${f>top1?' 🔒':''}</button>`}).join('')+`<div class=climber>${heroWalk(s.team[0])}</div><!--ui-->
<div class="side panel column"><h3>บอสชั้น ${seal}</h3><div class="row center"><div class=slot><img src="${itemArt(114)}" alt="ตราดารา"></div></div><strong>ตราดารา × ${stars()} / 4</strong><small>${reward()} · พิชิตแล้ว ${done()} / ${cap()}</small><button class=go onclick="H.party()">ท้าทาย</button></div>`)}
// Bridge front page (real-time bridge battle unchanged)
function bridgePage(){let w=wave(),ids=[20+vault,(vault*4+w*3)%20,(vault*4+w*3+1)%20],sum=g=>Object.entries(s.chests).filter(([k])=>+k.split('-')[1]===g).reduce((a,[,v])=>a+v,0)
shell('bridge','สะพานนิรันดร์',`${s.bridge.map((h,i)=>`<div class=unit style="left:${4+i*10}%;bottom:${20+(i%2)*7}%">${heroWalk(h)}</div>`).join('')}${ids.map((e,i)=>`<div class="unit foe" style="right:${3+i*11}%;bottom:${22+(i%2)*6}%">${mobPic(e+1,true)}</div>`).join('')}
<!--ui--><div class="wave panel">ระลอก ${(w-1)%20+1} / 20　·　สะพาน Lv.${Math.ceil(w/20)}<progress value="${(w-1)%20+1}" max=20></progress><small>${monsters[20+vault]} · ${difficulty[grade]} · เซต ${frame().itemMeta.sets[goal]}</small></div><footer>${[0,1,2,3].map(g=>`<button class=slot onclick="H.boxes()" title="กล่อง${boxNames[g]}"><img src="${itemArt(120+g)}" alt="กล่อง${boxNames[g]}"><span>${sum(g)}</span></button>`).join('')}<button onclick="H.vaultPage()">เลือกบอส / เซต</button><button onclick="bridgeFormation()">จัดทีม 4 ตัว</button><button class=go onclick="runBridge()">เริ่มฟาร์ม ▶</button></footer>`)}

let entry=false // true = ผู้เล่นกดเข้าด่าน → แสดงหน้าโหลดอย่างน้อย 1 วิ
function start(){let go=()=>{auto=m===2||uxPrefs.auto;run=0;entry=true;begin()};if(ch1()&&window.Story?.before(n,go))return;go()}
const monsters='วารีปีกแก้ว กระต่ายกุหลาบ กริฟฟินอรุณ หน้ากากสุริยัน ด้วงไพลิน นกฮูกลานทอง จิ้งจอกทับทิม กระดิ่งภูต เต่าวิหาร วายุวน ค้างคาวเสี้ยวจันทร์ คัมภีร์ต้องสาป แมงกะพรุนดาว หมาป่าจันทรา ผู้เก็บวิญญาณ อสูรถ่าน แมงป่องผลึก หอยภูเขาไฟ กระทิงเหล็ก ตุ่นหัวสว่าน อาเรล·ราชันอรุณ โครนอส·ยักษ์จักรกล เซเลส·มังกรดารา วัลคาร์·ศิลาหลอม น็อกซ์·วิหคคราส ปูเฟืองจักรกล งูท่อไอน้ำ เรือเหาะเวหา หนูไขลาน ผีเสื้อโคมทอง แมงกะพรุนจันทรา ม้าน้ำเมฆา ภูตหอยเรืออับปาง ด้วงเขาลาวา อิมป์ช่างตีเหล็ก ม้าน้ำเมฆาเงิน ปลาไหลกลไกเวหา โกเลมเครนทองแดง โกเลมเตาหลอมนาฬิกาทราย ด้วงเขาเฟืองลาวา ราชินีแมงกะพรุนจันทรา'.split(' ')
const moveset='ฝนหยดแก้ว หนามเกี่ยว ปีกพายุ แสงลวง เขาทะลวง กรงเล็บเวลา หางผลึก ระฆังสะท้อน กำแพงหิน ตาพายุ เขี้ยวจันทร์ ผนึกหมึก รัศมีดาว หอนจันทรา ดูดวิญญาณ ประกายถ่าน พิษทับทิม เกราะแมกมา พุ่งชน สว่านเพลิง ตะวันพิพากษา หยุดเข็มนาฬิกา ดาราถล่ม ป้อมลาวา คืนชีพกลางคราส ก้ามบดเฟือง ไอพิษแรงดันสูง ระเบิดเวหา กระแสไฟไขลาน ประกายเกสร ไข่มุกเยือกแข็ง เกลียวเมฆ โซ่สมอวิญญาณ เขาแยกปฐพี ค้อนตีประกาย หอกจันทร์เสี้ยว สายฟ้าข้ามขั้ว โซ่เกี่ยวเวลา ทั่งเพลิงผลาญ กงจักรภูผา โคมดาวตก'.split(' ')
if(window.CH3){monsters.push(...CH3.M.map(q=>q[0]));moveset.push(...CH3.M.map(q=>q[9]))}
const effects=['โจมตีแรงขึ้น 55%','โอกาส 55% เพิ่มคูลดาวน์สกิลแรก 4 วิ ก่อนหักต้านสถานะ','สร้างความเสียหายเพิ่ม 6% ของ HP สูงสุด และมีโอกาส 60% ทำให้เลือดไหล 2 รอบ','ลดดาเมจที่ได้รับครั้งถัดไป 40%','ฟื้น 9% ของ HP สูงสุด']
const trait=i=>i>=20?i-20:[4,1,0,2,3,1,0,2,3,4,0,1,3,2,4,0,2,3,1,4][i]
function foe(mode,lv,level){
if(lv%5===0)return (lv===20&&mode===1||lv===30&&mode===2||mode===0&&level===2&&lv===10)?24:mode===1?22:mode===2?23:lv===5?20:21
let idx=lv-1-Math.floor(lv/5)
return mode===0?(idx+level*3)%10:mode===1?10+idx%5:15+idx%5}
const atlas=new Image,tiles=[]
atlas.onload=()=>{let ys=[0,249,489,719,937,1254]
monsters.forEach((_,i)=>{if(isC2(i))return;if(i>=20&&typeof bossTile==='function'&&bossV3[i-20]?.body.naturalWidth){tiles[i]=bossTile(i-20);return}if(i<20&&tiles[i]?.retro)return;let j=i%5,k=Math.floor(i/5),xs=[[0,250,499,748,1001,1254],[0,248,499,746,1009,1254],[0,256,497,742,998,1254],[0,240,489,740,1003,1254],[0,249,497,742,997,1254]][k]
let c=document.createElement('canvas'),g=c.getContext('2d');c.width=xs[j+1]-xs[j];c.height=ys[k+1]-ys[k];g.drawImage(atlas,-xs[j],-ys[k]);let z=g.getImageData(0,0,c.width,c.height),v=z.data
for(let p=0;p<v.length;p+=4){let q=v[p+1]-Math.max(v[p],v[p+2]);if(q>55)v[p+3]=0;else if(q>0)v[p+1]-=q}
g.putImageData(z,0,0);tiles[i]=c})}
atlas.src='assets/monsters/atlas.png'
// Normal monster portraits from the Retro256 art (trimmed cells)
function retroTiles(){for(let i=0;i<20;i++){if(MM.ok(i)){tiles[i]=MM.tile[i];continue}let c=document.createElement('canvas');c.width=c.height=256;c.getContext('2d').drawImage(monRetro,i%5*MON_CELL,Math.floor(i/5)*MON_CELL,MON_CELL,MON_CELL,0,0,256,256);c.retro=1;tiles[i]=c}}
if(monRetro.naturalWidth)retroTiles();else monRetro.addEventListener('load',retroTiles,{once:true})
function face(i){return `<canvas class=face data-i=${i} width=48 height=48></canvas>`}
function picker(){return `<div class=row><small>ฮีโร่ ${s.owned.length}/${playableIds.length} · ${s.owned.length<playableIds.length?"อัญเชิญเพื่อนใหม่ที่หออัญเชิญ · ":""}สะสม ${heroName(s.focus)} ×${s.dupes[s.focus]}</small>${button('จัดทีม '+s.team.length+' / 5 · '+formOf().name,'party()','gold')}<small>${s.team.map(heroName).join(' · ')}</small></div>`}
let pos=0,fromMap=false
function swap(i){if(!s.owned.includes(i))return;syncSlots();let a=s.slots,old=a.indexOf(i),was=a[pos];if(old===pos)return party(pos);a[pos]=i;if(old>=0)a[old]=was;s.team=a.filter(h=>h!=null);save();party(pos)}
// Rare retro spell effects at the real target (back layer under the bodies, front layer over them)
function retroPose(g,a,snap,front){let o=a.pose;if(!o?.retro)return;let v=o.targets[0]||a.target;if(!v)return
let k=.25*snap(1.47*(heroFit[o.u.i]||1)),big=bigU(v)
retroFX(g,o.u.i,o.rm,o.q,o.x,o.y,v.x,v.y-(big?75:37),k,false,front)}
// บทที่ 1 ระดับง่าย ออกแบบให้ทีมไม่เกิน 3 ตัว: จำนวนศัตรูและพลังต่อด่าน (จำลองแล้วใน sim/ch1c.js) · บอส 1-30 คืออาเรล
const ch1=()=>m===0&&d===0&&prey<0,ch3K={63:.93,64:.94,65:.66,67:.98,68:.84,72:.86,74:.98,70:.48,75:.62,76:.76,77:.95,79:.95,80:.35,81:.95,82:.95,84:.92,85:.52,86:.88,87:.85,88:.85,89:.82,90:.33},ch45F={92:.82,94:.88,95:.82,96:.83,97:.85,99:.84,101:.86,102:.86,103:.74,104:1.1,108:.84,109:.88,117:1.1,121:.86,122:.78,123:.72,124:.86,131:1.06,140:.85,142:1.12,144:1.12,150:.78},ch6K={153:.52,154:.6,155:.35,156:.6,159:.6,160:.18,163:.62,165:.345,166:.52,168:.51,170:.17,174:.58,175:.335,177:.42,178:.5,179:.52,180:.15},ch45K=n=>{if(n>150)return ch6K[n]??.55;let t=(n-91)/59;return (ch45F[n]||1)*(n%10===0?.42-.08*t:n%5===0?.42-.04*t:.66-.2*t)},ch1K=n=>n>60?ch3K[n]??(n>90?ch45K(n):n%10===0?.4:n%5===0?.9:1.1):n>30?({35:1.1,39:1.25,42:1.2,40:.58,44:1.25,45:.85,50:.56,51:1.15,54:1.1,55:.75,56:1,58:1.05,59:1,60:.4}[n]??(n<=50?1.3:1.16)):({1:1.2,2:.6,3:1,4:1.25,5:.8,10:.34,15:.9,20:.45,25:.66,30:.5}[n])??(n<10?.92:n<15?1.35:n<20?1.15:n<25?.95:.92) // บทที่ 2: ด่านปกติแรงขึ้น บอสลดลง เพราะบอสโตตามเลขด่าน
function lineup(mode,lv,level){if(mode===0&&prey>=0)return prey>=20?[prey]:[prey,prey,prey];if(mode===0&&storyStages[lv-1]){return (lv===30?[21,19,19,19]:storyStages[lv-1].enemies).map(e=>e-1)}let e=foe(mode,lv,level),base=mode===1?10:mode===2?15:0,span=mode?5:10
return [e,...Array.from({length:e>=20?2:3},(_,i)=>base+((e>=20?lv:e-base)+i+1)%span)]}
const living=u=>u.hp>0,ready=u=>living(u)&&!u.done,weak=list=>list.filter(living).sort((x,y)=>x.hp/x.full-y.hp/y.full)[0]
// Team formations (team of up to 5): the first `front` members stand in front; f = front bonus, b = back bonus
// Formation plans (Hourfall-Story-Five): bonus only with a full team of 5; atk covers ATK and MATK
const forms=[{name:'ปราการเดี่ยว',front:1,info:'หน้า DEF +20% · หลัง ATK/MATK +5%',f:{def:.20},b:{atk:.05},fs:{DEF:20},bs:{ATK:5,MATK:5}},
{name:'แนวรบสมดุล',front:2,info:'หน้า DEF +10% · หลัง ATK/MATK +8%',f:{def:.10},b:{atk:.08},fs:{DEF:10},bs:{ATK:8,MATK:8}},
{name:'ทัพจู่โจม',front:3,info:'หน้า ATK/MATK +10% · หลัง SPD +6%',f:{atk:.10},b:{spd:.06},fs:{ATK:10,MATK:10},bs:{SPD:6},need:'จบบทที่ 3 (ทีม 4 ตัว)'},
{name:'วงล้อมคุ้มกัน',front:4,info:'หน้า HP +8% · หลัง ATK/MATK +18%',f:{hp:.08},b:{atk:.18},fs:{HP:8},bs:{ATK:18,MATK:18},need:'จบบทที่ 4 (ทีม 5 ตัว)'}]
// แผนทีมเล็กของบทที่ 1 (ไม่เกิน 3 ตัว) ปลดล็อกทีละแบบสำหรับผู้เล่นใหม่
const forms3=[{name:'เดี่ยว',front:1,size:1,info:'ลุยคนเดียว ยังไม่มีโบนัส',f:{},b:{},fs:{},bs:{}},
{name:'คู่หู',front:1,size:2,info:'หน้า DEF +10% · หลัง ATK/MATK +5%',f:{def:.10},b:{atk:.05},fs:{DEF:10},bs:{ATK:5,MATK:5},at:2,need:'พบ Mava ที่ 1-3'},
{name:'หัวหอก',front:1,size:3,info:'หน้า DEF +15% · หลัง ATK/MATK +6%',f:{def:.15},b:{atk:.06},fs:{DEF:15},bs:{ATK:6,MATK:6},at:10,need:'ผ่าน 1-10'},
{name:'คู่บุก',front:2,size:3,info:'หน้า ATK/MATK +8% · หลัง SPD +6%',f:{atk:.08},b:{spd:.06},fs:{ATK:8,MATK:8},bs:{SPD:6},at:15,need:'ผ่าน 1-15'},
{name:'สามประสาน',front:3,size:3,info:'หน้า HP +8%',f:{hp:.08},b:{},fs:{HP:8},bs:{},at:24,need:'ถึงด่าน 1-25'}]
const formList=()=>s.sm?forms3:forms,formOpen=q=>!s.sm?forms[q].front<slotN():!newbie()||(q===1?s.owned.length>1:s.clear[0]>=(forms3[q].at||0))
const formOf=()=>{let L=formList(),f=L[s.form]||L[0];return !s.sm&&f.front>=slotN()?L[slotN()-2]:f},frontOf=list=>{let f=list.filter(h=>h.front);return f.length?f:list},shapeOf=f=>f.front<teamSize()?'หน้า '+f.front+' · หลัง '+(teamSize()-f.front):'หน้า '+teamSize()
const spdOf=(a,h)=>h.spd*(1+BR.val(a,h,'spd')/100)*(1-BR.val(a,h,'hslow')/100),nextUp=a=>a.team.filter(ready).sort((x,y)=>spdOf(a,y)-spdOf(a,x)||x.j-y.j)[0]
// Stage spots: rows หน้า / หลัง follow the plan (1–4 heroes each), evenly spaced: heroes at x 420 (front) / 255 (back), monsters mirror at x 600 / 790.
const rowYs=k=>k<=1?[272]:k===2?[227,317]:k===3?[182,272,362]:[178,243,308,373]
const col=(k,x)=>rowYs(k).map((y,j)=>[k===4?x+(j%2?-34:22):x,y]) // แถว 4 ตัวยืนสลับฟันปลา
// Monsters: front row first (half the group, at most 3), the rest behind; a boss stands alone in front with its guards behind.
function foeSpots(n,lead){if(lead)return [[620,272],...col(Math.min(3,n-1),805)];let f=Math.min(3,Math.max(n-3,Math.ceil(n/2)));return [...col(f,600),...col(Math.min(3,n-f),790)]}
// Story / หอคอย / เหมือง: ตาราง 3 แถวตรงกันทั้งสองฝั่ง หน้า 3 หลัง 3 · 1 ตัว = แถวกลาง, 2 ตัว = แถวบนกับล่าง
// แผนที่มีแถวละ 4: ตัวที่ 4 ยืนแถวกลางในคอลัมน์ถัดไปด้านหลัง
const gridY=[236,318,400],gridHero=[405,260,115],gridFoe=[600,765]
const gridCol=(k,x)=>(k<=1?[1]:k===2?[0,2]:[0,1,2]).slice(0,k).map(q=>[x+(q===1&&k===3?(x<480?24:-24):0),gridY[q]]) // แถวกลางเยื้องออกหน้าเล็กน้อย ป้ายชื่อไม่ทับกัน
const gridTeam=(f,b)=>{let [A,B,C]=gridHero;return f>3?[...gridCol(3,A),[B,gridY[1]],...gridCol(b,C)]:b>3?[...gridCol(f,A),...gridCol(3,B),[C,gridY[1]]]:[...gridCol(f,A),...gridCol(b,B)]}
const gridFoes=(n,lead)=>{let [A,B]=gridFoe;if(lead)return [[A+15,gridY[1]],...gridCol(Math.min(3,n-1),B+25)];let f=Math.min(3,Math.ceil(n/2));return [...gridCol(f,A),...gridCol(Math.min(3,n-f),B)]}
const costs=[1,2,3,5,10,15,20,30,40,50],rates={freeze:40,stun:45,blizzard:22,poison:75,burn:70,break:70,crush:50}
function recruit(){let pool=playableIds.filter(i=>!s.owned.includes(i));if(!pool.length)return ''
// Normal heroes come three times as often as Rare ones; a team under 5 takes the newcomer at once
let bag=pool.flatMap(i=>isNormal(i)?[i,i,i]:[i]),id=bag[Math.floor(Math.random()*bag.length)];s.owned.push(id);if(s.team.length<5)s.team.push(id);if(s.bridge.length<4&&!s.bridge.includes(id))s.bridge.push(id);return ' · เพื่อนใหม่ '+heroName(id)+' ('+people[id].grade+')'}
const amp=i=>1+s.stars[i]*.04,passAmp=i=>1+s.stars[i]*.02
// Hero levels (Lv.1–80). Each level adds 2.5% HP/ATK/MATK/DEF/MDEF and 0.3% SPD (applied in studio stats() through window.heroLevel), so Lv.80 ≈ 3×.
// EXP: every hero in a won fight gets winExp(enemy level) (mini boss ×2, boss ×3); coins buy EXP 1:1 on the hero page.
const LV_MAX=80,lvNeed=L=>40+2*L*L,heroLv=i=>s.lv?.[i]||1,winExp=lv=>Math.round(25+8*lv)
window.heroLevel=heroLv
// Enemy level a fight is built for: foes grow 1.25% per level of it, half the hero growth, so levelling up still pays off.
const foeLv=()=>prey>=0?Math.min(80,Math.round((d*30+n)*.88)):Math.max(1,Math.min(80,m===0?Math.round((d*30+n)*.88):m===1?10+n*3:5+n*2)),foeK=L=>1+.0125*(L-1)
function gainExp(ids,x){let ups=[];for(let i of ids){if(heroLv(i)>=LV_MAX)continue;s.xp[i]+=x;let up=0;while(s.lv[i]<LV_MAX&&s.xp[i]>=lvNeed(s.lv[i])){s.xp[i]-=lvNeed(s.lv[i]);s.lv[i]++;up++}if(s.lv[i]>=LV_MAX)s.xp[i]=0;if(up)ups.push(heroName(i)+' Lv.'+s.lv[i])}return ups}
const lvCost=(i,k)=>{let c=0,L=heroLv(i),x=s.xp[i]||0;for(let q=0;q<k&&L<LV_MAX;q++){c+=lvNeed(L)-x;x=0;L++}return c}
function lvUp(i,k=1){if(!s.owned.includes(i))return;let c=lvCost(i,k);if(!c||coins<c)return;coins-=c;persist();let from=heroLv(i);gainExp([i],c);save();sfxPlay('levelup');hero(i);toast(heroName(i)+' Lv.'+from+' → Lv.'+heroLv(i)+' · ใช้เหรียญ '+c.toLocaleString('en-US'))}
function copies(){return boss()?3:1}

const pages=[
['เข็มทลายเกราะ break 175 2','หยุดเวลา stun 140 3','เสี้ยววินาที','โจมตีศัตรูเกราะแตกแรงขึ้น 30%'],
['ระฆังคุ้มภัย ward 145 3','เสียงสะเทือน stun 165 3','เกราะกังวาน','เริ่มศึกด้วยโล่ 15% HP ให้ตัวเอง'],
['พายุกระดาษ wave 115 3','ยันต์ผนึก freeze 150 3','พันพับ','ดาเมจหมู่แรงขึ้น 20%'],
['สายใยชีวิต heal 180 3','เย็บแสง mend 340 2','ด้ายทอง','ทุกรอบฟื้น HP ให้เพื่อนที่อ่อนแอสุด 6%'],
['พุ่งสายฟ้า stun 185 3','คลื่นเสียง crush 85 4','ออกตัวไว','โจมตีแรงขึ้น 35% ในรอบแรก'],
['กระจกเหมันต์ freeze 190 3','ปราการผลึก ward 135 3','เศษกระจก','โจมตีศัตรูแช่แข็งแรงขึ้น 40%'],
['ธรณีแยก crush 110 4','ค้อนอเมทิสต์ hit 290 2','ผิวหิน','รับดาเมจน้อยลง 20%'],
['ฝันกลางหิมะ blizzard 75 5','นิทราฟื้นใจ heal 145 3','ลมหายใจฝัน','ฟื้น HP ตัวเอง 8% ทุกรอบ'],
['คมเงา break 180 2','ฉากอำลา hit 255 3','ล่าเงา','ดาเมจเพิ่ม 40% เมื่อเป้าหมายมี HP ต่ำกว่า 50%'],
['ผีเสื้อพิษ poison 130 3','ปีกรัตติกาล drain 210 2','เกสรดำ','โจมตีเป้าหมายติดพิษแรงขึ้น 35%'],
['ตะวันระเบิด wave 135 3','เปลวสุริยะ burn 170 3','แสงรุ่งอรุณ','ทุกรอบฟื้น HP ให้แนวหน้า 4%'],
['กำแพงเคลื่อนที่ front 245 3','กระแทกโล่ stun 200 3','ฐานป้อม','เปิดศึกด้วยโล่ 10% HP ให้แนวหน้า'],
['โดรนเจาะเกราะ break 165 2','หน่วยซ่อมบำรุง heal 155 3','อะไหล่ฉุกเฉิน','มอบโล่ 7% HP ให้เพื่อนที่อ่อนแอสุดทุกรอบ'],
['ใบไม้ร่วง poison 155 3','ป่าคืนชีพ heal 170 3','รากแห่งชีวิต','ฮีลแรงขึ้น 25%'],
['ผนึกชะตา freeze 155 3','ย้อนกระแส drain 225 2','พลิกชะตา','รอดจากการล้มครั้งแรกด้วย HP 25%']]
normalPages.forEach((p,k)=>pages[NORMAL0+k]=p)
const kinds={
break:['⛓','ลดเกราะ ทำให้รับดาเมจเพิ่ม 30% ถึงจบรอบหน้า','#ff8d48'],
crush:['⛓','ทุกตัว ลดเกราะให้รับดาเมจเพิ่ม 30% ถึงจบรอบหน้า','#ff8d48'],
stun:['★','สตัน ข้ามการโจมตี 1 ครั้ง','#ffdf44'],
freeze:['❄','แช่แข็ง ข้ามการโจมตี 1 ครั้ง','#66ecff'],
blizzard:['❄','แช่แข็งทุกตัว ข้ามการโจมตี 1 ครั้ง','#66ecff'],
ward:['⬡','โล่ทั้งทีมจนหมดค่าโล่','#5adfff'],front:['⬡','โล่แนวหน้าจนหมดค่าโล่','#5adfff'],
heal:['✚','ฮีลทั้งทีม','#60ffab'],mend:['✚','ฮีลคนที่เหลือ HP สัดส่วนต่ำสุด','#60ffab'],
wave:['✦','โจมตีทุกตัว','#caa4ff'],hit:['✧','โจมตีเดี่ยว','#fff294'],
drain:['♥','ฟื้น HP ตนเอง 50% ของดาเมจที่ทำได้','#ff7aba'],
poison:['☠','พิษเพิ่มอีก 50% ของดาเมจแรก 2 รอบ','#acff50'],
burn:['♨','เผาเพิ่มอีก 50% ของดาเมจแรก 2 รอบ','#ff6438']}
// Skill cooldown in real seconds: stronger skills wait longer (6–30 s). Power over 100%, hitting everyone, crowd control,
// healing and shields each add time; the old round count adds 3 s per round. Cooldown reduction (CDR) cuts it. Range ≈ 15–30 s.
function cdSec(type,rate,rounds,cdr=0){let bonus={wave:8,blizzard:12,crush:9,stun:5,freeze:5,heal:7,mend:4,ward:7,front:4,drain:3,poison:2,burn:2,break:3,hit:0}[type]||0
return Math.round(Math.min(30,Math.max(6,1+Math.max(0,rate-100)*(['heal','mend','ward','front'].includes(type)?.03:.07)+bonus*1.4+rounds*3))*(1-cdr/100))}
// สกิล 3 อันที่เลือกใน Build ที่ใช้อยู่ (js/skillset.js) · k = ชุดค่าสถานะจาก frame().kit() · ดาวเพิ่มพลังสกิล
function deck(i,k,mult=1){let v=k.values,z=s.stars[i]
let list=i<15?k.list.map(o=>({...skAt(i,o.slot,o.lv,amp(i)),rest:!!o.rest})):(pages[i]||[]).slice(0,2).map((str,q)=>{let [name,type,rate,cd]=str.split(' ');return {...skOld(name,type,+rate,+cd,isMagicHero(i),amp(i)),slot:q,old:q}})
return list.map((o,q)=>{let n={a:0,m:15,d:1,h:2}[o.st];return {...o,q,hero:i,stars:z,base:o.cd,cd:+(o.cd*(1-v[10]/100)).toFixed(1),stat:{a:'ATK',m:'MATK',d:'DEF',h:'HP'}[o.st]||'',amount:n===undefined?0:Math.round(v[n]*o.r/100*mult*(o.heal?1+v[7]/100:o.shield?1+v[8]/100:o.multi?1+v[12]/100:1))}})}
// หน่วยฮีโร่สำหรับกติกากลาง: st = ค่าที่ใช้คิดดาเมจ, v = ค่าสถานะ 24 ช่อง, innate = ผลติดตัวเฉพาะตัว
function battler(i,k,mult,bo={},two=false){let v=k.values.slice(),p=passAmp(i),atk=1+(bo.atk||0),q=pas(i),dk=deck(i,k,mult);if(two)dk=dk.filter(v=>!v.rest).map((v,n)=>({...v,q:n})) // Story / หอคอย / เหมือง: 2 สกิล
if(q===2)v[12]+=20*p;if(q===13)v[7]+=25*p
return {v,st:{a:v[0]*mult*atk,m:v[15]*mult*atk,d:v[1]*mult*atk*(1+(bo.def||0)),h:v[2]},dv:(v[1]+v[16])/2*(1+(bo.def||0)),spd:Math.round((v[3]||0)*(1+(bo.spd||0))),resist:v[6],gem:window.Gem?Gem.fxOf(i):-1,incoming:Math.round(41000/(100+(v[1]+v[16])/2*(1+(bo.def||0)))),skills:dk,cd:dk.map(()=>0),acts:i<15?SM.plan(i,dk):[],buffs:[],ails:[],soft:q===6?.2*p:0,shield:0,passAmp:p,
innate:(u,f,a)=>1+((q===0&&BR.has(a,f,'ddef')?.3:0)+(q===4&&(a.early??a.turn===1)?.35:0)+(q===5&&f.stop==='freeze'?.4:0)+(q===8&&f.hp<f.full/2?.4:0)+(q===9&&BR.poisoned(f)?.35:0))*p}}
function passive(i){return '✦ '+pages[i][2]+' · '+pages[i][3].replace(/(\d+)%/g,(x,n)=>+(n*(pas(i)===8&&n==50?1:passAmp(i))).toFixed(2)+'%')}
function details(i,k){return '<div class="abilities">'+deck(i,k,1+s.rank*.08).map(v=>'<div><span style="float:left">'+skImg(v,49)+'</span><b style="color:'+v.color+'">'+v.name+'</b> · CD '+v.cd+' วิ<br>'+v.note+'</div>').join('')+'<div><span style="float:left">'+spell(i,2,49)+'</span><b>ติดตัว</b><br>'+passive(i)+'</div></div>'}
function restore(a,u,val,ward=false){
if(!u||!living(u))return
let q=Math.round(val);if(ward)u.shield+=q;else{q=Math.min(q,u.full-u.hp);u.hp+=q}
if(q)flash(a,u,(ward?'◆ ':'+')+q,ward?'#75eaff':'#81ffac',ward?'ward':'heal')}
function opening(a){a.origin=null;a.sk=null;BR.tidy(a);for(let h of a.team){if(a.turn>1)BR.heroTick(a,h);h.lost0=h.lost||0;h.lost=0;h.ex=h.kx=h.again=0}
if(a.raid&&s.clock[s.era]){
let p=powerTime(s.era)
if(s.era===0&&a.turn===2)a.team.filter(living).forEach(h=>restore(a,h,h.full*(4+p)/100))
if(s.era===1&&a.turn===1)a.team.filter(living).forEach(h=>restore(a,h,h.full*(5+p)/100,true))}
for(let h of a.team.filter(living)){a.origin=h.i;
let front=frontOf(a.team).filter(living),w=weak(a.team)
if(pas(h.i)===1&&a.turn===1)restore(a,h,.15*h.full*passAmp(h.i),true)
if(pas(h.i)===3)restore(a,w,.06*w.full*passAmp(h.i))
if(pas(h.i)===7)restore(a,h,.08*h.full*passAmp(h.i))
if(pas(h.i)===10)front.forEach(x=>restore(a,x,.04*x.full*passAmp(h.i)))
if(pas(h.i)===11&&a.turn===1)front.forEach(x=>restore(a,x,.1*x.full*passAmp(h.i),true))
if(pas(h.i)===12)restore(a,w,.07*w.full*passAmp(h.i),true)}}
// Basic attack hits by weapon: heavy (ค้อน, โล่, เวท) 1 hit 110% · balanced (ดาบ, ธนู, กลอง) 2 hits 55% · fast (ดาบคู่, หมัด) 3 hits 33%
const hitPlan=i=>{let w=normal29(i),[n,k]=['hammer','bash','magic'].includes(w)?[1,1.1]:['twin','fist'].includes(w)?[3,.33]:[2,.55],m=i<15?SM.act(i,'Attack').hits.length||1:n;return [m,n*k/m]}
// จำนวนครั้งที่สกิลโดนเป้าใน Story Mode
const skillHits=(u,j,v)=>v.support?1:Math.max(v.e.hits||1,SM.act(u.i,u.acts[j]).hits.length)
// ใช้ท่าจริง: v = สกิล (ไม่มี = โจมตีปกติ, k = ส่วนแบ่งต่อครั้ง) · list = เป้าที่เลือกไว้ตอนเริ่มท่า · part = จังหวะที่ k จาก n
function cast(a,u,list,v,part=null,k=1,dx=0){a.origin=u.i;a.seed=u.i*3+(v?.q??-1);a.dx=dx
if(v&&!u.foe&&a.nm&&!a.dawn&&typeof HeroFX!=='undefined'&&(!part||part.k===0||!v.support)){let key=HeroFX.pick(v.type,affinity[u.i],normal29(u.i),u.i,v.slot);if(key&&!(u.i===0&&v.type==='hit'))HeroFX.play(a,key,list.filter(x=>x&&x.hp>0),bigU)}
a.sk=v?{key:v.fx,color:v.color}:{key:normal29(u.i),color:ecol[affinity[u.i]]}
if(!v){let f=list[0],last=!part||part.k===part.n-1;BR.strike(a,u,f,BR.basicRate(u)*k,BR.mainStat(u),{});if(last){f.guard=false;BR.drones(a,u,living(f)?f:null)}}
else if(v.support)BR.support(a,u,v);else BR.attack(a,u,v,list,part)
a.sk=null;a.dx=0}
function skip(a,f){BR.foeTick(a,f);if(!f.hp)return true
if(f.stop){let t={freeze:'ตรึง',stun:'สตัน',sleep:'หลับ'}[f.stop];flash(a,f,t,kinds[f.stop==='stun'?'stun':'freeze'][2],f.stop==='sleep'?'':f.stop);f.stop=null;f.safe=a.turn+1;return true}return false}
function aura(g,h,t){
let x=h.x,y=h.y-39
g.save();g.translate(x,y)
{let now=performance.now();if(h.shield){if(!h.shB)h.shB=now;h.shE=0}else if(h.shB&&!h.shE)h.shE=now // โล่โดมรังผึ้ง (js/shieldfx.js): ก่อตัว ค้างตามโล่ วาบตอนโดน จางตอนหมด
if(h.shB){if(h.shE&&now-h.shE>450)h.shB=h.shE=0;else{let b=!h.foe&&SM.ok?.(h.i)&&SM.box(h.i),bh=b?Math.min(140,Math.max(66,-b[1]*.9)):bigU(h)?100:76,bw=bh*.66,cx=b?Math.max(-12,Math.min(12,b[0]+b[2]/2)):0;ShieldFX.draw(g,cx,40,bw,{h:bh*1.14+6,born:h.shB,endAt:h.shE,hitAt:h.shield||h.shE?h.hitAt:0,now,seed:h.j})}}}
if(h.stop==='freeze'){g.fillStyle='#43dfff88';g.strokeStyle='#eaffff';g.beginPath();g.moveTo(-39,38);for(let i=0;i<5;i++)g.lineTo(-40+i*16,-27-24*Math.sin(i*2)**2),g.lineTo(-30+i*16,5);g.lineTo(42,38);g.closePath();g.fill();g.stroke()}
if(h.stop==='sleep'){g.fillStyle='#d9c8ff';g.strokeStyle='#150a1f';g.lineWidth=3;g.font='bold 20px system-ui';for(let i=0;i<3;i++){let q=(t*.12+i/3)%1;g.globalAlpha=1-q;g.strokeText('z',14+i*9+q*8,-28-q*30);g.fillText('z',14+i*9+q*8,-28-q*30)}g.globalAlpha=1}
if(BR.val(r,h,'mirror')){g.strokeStyle='#c9ecff';g.lineWidth=3;g.beginPath();g.moveTo(34,-40);g.lineTo(52,-20);g.lineTo(52,22);g.lineTo(34,40);g.closePath();g.fillStyle='#a9dcff44';g.fill();g.stroke()}
if(h.stop==='stun'){g.fillStyle='#ffff47';g.font='26px system-ui';for(let i=0;i<3;i++)g.fillText('★',36*Math.sin(t+i*2.1),-32+10*Math.cos(t+i*2.1))}
g.restore()}
function burst(g,f,p){
 if(!f.type||f.type==='normal')return
 let key=f.type==='heal'&&f.origin===13?'leaf':f.type
 art29(g,key,p,f.u.x,f.u.y-(bigU(f.u)?60:37),bigU(f.u)?1.1:.91,f.color,f.seed??0)
}
const STORY_HP=.75 // เลือดศัตรูในเนื้อเรื่อง (ทุกระดับ ทั้งบอสและตัวปกติ) · 1 = เท่าเดิม
// เปิดช่องฮีโร่ใหม่: ใช้ทีมเดิมต่อโดยเหลือช่องว่างให้เลือก และดึงเลเวลตัวสำรองให้ต่ำกว่าทีมไม่เกิน 3
function slotOpen(){if(s.sm){s.small={team:s.team.slice(),form:s.form,slots:s.slots.slice()};s.sm=false;s.form=0;s.slots=s.team.slice()}
let L=Math.floor(s.team.reduce((t,i)=>t+heroLv(i),0)/s.team.length)-3;for(let i of s.owned)if(i<15&&heroLv(i)<L){s.lv[i]=L;s.xp[i]=0}}
let sizeK={3:[.75,.8],4:[.85,.9],5:[1,1]} // [เลือด, แรงตี] ของศัตรูตามจำนวนช่องฮีโร่
function begin(raid=null){lateImg.go(true);if(typeof UltFX!=='undefined')UltFX.need(s.team);
let mult=1+s.rank*.08,power=raid?([.8,1.34,2.05][raid.q]+Math.min(1.5,Math.floor((raid.w-1)/5)*.05)):[ [.78,1.24,1.85][d]+n*.065,.84+n*.086,.58+n*.067][m]
if(!raid||raid.rb!==undefined)teamCtx(!raid&&ch1()&&n<=30);let fm=s.team.length===teamSize()?formOf():{...formOf(),f:{},b:{}},fc=(syncSlots(),s.team.filter(i=>s.slots.indexOf(i)<fm.front).length),nm=!raid&&m===0,sp=!raid?gridTeam(fc,s.team.length-fc):[...col(fc,420),...col(s.team.length-fc,255)]
let team=s.team.map((i,j)=>{let k=frame().kit(i,s.builds[i]),v=k.values,front=j<fc,bo=front?fm.f:fm.b,atk=1+(bo.atk||0)
let hp=Math.round(k.hp*(1+.05*(s.rank+stars()))*(1+(bo.hp||0)))
let U=battler(i,k,mult,bo,!raid);U.st.h=hp;return {...U,i,j,front,hp,full:hp,x:sp[j][0],y:sp[j][1],lane:sp[j][1],base:Math.round(k.base*mult*atk)}})
power*=foeK(raid?Math.min(80,10+raid.w):foeLv())*(!raid&&ch1()?ch1K(n):1)
let small=!raid&&!ch1()&&s.team.length<3,ids=raid?raid.ids:lineup(m,n,d);if(small){ids=ids.slice(0,s.team.length+1);power*=.62+.12*s.team.length}
let fy=y=>Math.round(170+(y-200)*.9),sb=!raid&&m===0&&prey<0?storyBoss(n):null,foes=ids.map((i,j)=>{let big=sb&&j===0,arel=big&&isBossI(i)&&d>0,hp=Math.round((raid?(raid.leader?4700:650):arel?995*sb.hp*.6:isBossI(i)?2890:sb?(big?995*sb.hp:995):boss()?690:995)*power*(!raid&&m===0?STORY_HP:1)),[x,y]=raid?.leader?[700,272]:(raid?foeSpots:gridFoes)(ids.length,!raid&&(boss()||!!sb))[j];return {i,j,hp,full:hp,x,y,foe:true,front:false,lane:y,buffs:[],v:[],big:!!big||isBossI(i),D:big||isBossI(i)?140:100,...(big?{atk:sb.atk*(arel?.7:1),scale:isBossI(i)&&!MM.c2(i)?1.1:sb.scale,chief:sb.label}:isBossI(i)&&MM.c2(i)?{scale:1.7}:{})}})
// ด่านที่เดิมออกแบบให้ทีม 5 ตัว ปรับเลือดและแรงตีของศัตรูตามจำนวนช่องที่ผู้เล่นมี (sizeK)
if(!raid||raid.rb!==undefined){let D=ch1()&&!raid?(n<=30?0:n<=90?3:n<=120?4:5):slotN(),[kh,ka]=D?sizeK[D]:[1,1];if(kh!==1)foes.forEach(f=>{f.hp=f.full=Math.round(f.hp*kh);f.atk=(f.atk||1)*ka})}
foes.forEach(f=>f.front=f.x<(foes.some(q=>q.x<680)?680:999))
MM.need(foes.map(f=>f.i))
let a=r={raid,team,foes,L:1,get T(){return this.turn},rnd:Math.random,el:(u,f)=>u?multEl(affinity[u.i],beasts[f.i]):1,say:(u,t,c,type='',crit=false)=>battleSay(a,u,t,c,type,crit),stop:(f,k)=>{f.stop=k},actor:team[0],target:foes[0],turn:1,power,fx:[],tag:raid?'ระลอก '+raid.w:(m?'':diff[d]+' ')+floor(),pick:-1,lv:raid?Math.min(80,10+raid.w):foeLv()};a.actor=nextUp(a);paused=false;a.nm=true // ทุกโหมด (Story, หอคอย, เหมือง, Raid) ใช้โมเดลชุดใหม่ (js/story-models.js)
pop('trip',raid?.title?raid.title:raid?'สะพานนิรันดร์ · '+difficulty[raid.q]+' · ระลอก '+raid.w+' · '+(raid.leader?'บอส':(5-raid.w%5)+' ระลอกถึงบอส'):names[m]+' · '+(m?'':diff[d]+' · ')+floor(),`<section id=trip><div id=war class="s${raid?.rb!==undefined?4:raid?3:m}${arenaOf(n,raid)?' sv':''}" style="${arenaOf(n,raid)?`--sv:url(../assets/story/arena/s${arenaOf(n,raid)}.webp?v=2)`:''}"><canvas id=stage width=960 height=480></canvas>
<div id=hudTop><div class=hudStage><button onclick="H.pause()" aria-label="เมนู">${ico.menu}</button><b>${raid?.rb!==undefined?'RAID':raid?'W'+raid.w:prey>=0?'★':m===0?(storyStages[n-1]?.id||'1-'+n):'ชั้น '+n}</b><span>${raid?.title?raid.title:raid?'สะพานนิรันดร์':prey>=0?'ล่า'+monsters[prey]:m===0&&storyStages[n-1]?storyStages[n-1].name+' · '+['ง่าย','ยาก','นรก'][d]:names[m]+(m===0?' · '+diff[d]:'')}${raid?'':(m===0&&prey<0?(storyBoss(n)?' · '+storyBoss(n).label:''):boss()?' · บอส':'')}</span></div><div class=hudVs><b id=vsL></b><i class=vbar><i id=barL></i></i><b id=round></b><i class="vbar red"><i id=barR></i></i><b id=vsR></b></div><div class=hudR>${!raid&&m===2?button(loop?'↻ ซ้ำชั้นเดิม':'↑ ไต่ชั้น','mode(this)'):`<button onclick="H.toggle(this)" aria-pressed="${auto}">${ico.auto} อัตโนมัติ</button>`}<button class=spd onclick="H.fast(this)">×${speed}</button><button onclick="H.pause()" aria-label="หยุดชั่วคราว">${ico.pause}</button><button class=fs onclick="H.fullscreen()" aria-label="เต็มจอ">${ico.full}</button></div></div>
<div id=queue aria-label="คิวโจมตี"></div><div id=hudBottom><div id=skTip hidden></div><div id=cmd aria-live=polite></div><div id=hand></div></div>
<div id=pauseMenu hidden><div><b>หยุดชั่วคราว</b>${button('▶ สู้ต่อ','resume()','gold')}${`<button onclick="H.cutToggle(this)">ฉากคัตอินสกิล: ${cutOn()?'เปิด':'ปิด'}</button>`}${button(raid?.rb!==undefined?'■ ออกจาก Raid':raid?'■ ออกจากสะพาน':m===2?'■ หยุดฟาร์ม':'‹ กลับแผนที่','leave()')}<button onclick="H.leave(true)">⌂ กลับเมือง</button></div></div></div>
<div id=actions></div><footer><b id=report></b><small id=stock>${bag()}</small></footer><div id=trait></div></section>`)
$('stage').onclick=e=>{let box=e.target.getBoundingClientRect(),x=(e.clientX-box.left)*960/box.width,y=(e.clientY-box.top)*480/box.height
let u=[...team,...foes].filter(living).find(u=>Math.abs(u.x-x)<(bigU(u)?95:63)&&y<=u.y+12&&y>u.y-(bigU(u)?200:106))
if(!u||a.busy||auto||a.end)return;if(u.foe){let v=a.actor?.skills[a.pick];if(a.target===u&&a.actor&&ready(a.actor)&&skKind(a.pick>=0?v:null)==='atk'){act(a.pick);return}a.target=u;tone(1)}else if(ready(u))a.actor=u;ui(a,guide(a))}
panel.scrollTop=0
if(raid&&!a.nm){a.busy=true;a.walk=0;a.startAt=performance.now();a.duration=1950/speed;ui(a,'กำลังเดินข้ามสะพาน · ระลอก '+raid.w);draw(a)}
else if(a.nm)storyEnter(a)
else if(entry&&window.Loading){entry=false;a.busy=true;ui(a,'กำลังโหลด…');Loading.run([lateImg.all(),Promise.race([MM.need(a.foes.map(f=>f.i)),wait(8000)]),Promise.race([window.UltFX?UltFX.need(a.team.map(h=>h.i)):0,wait(12000)])],{min:1000,max:14000,scope:'battle',label:'กำลังเตรียมสนามรบ…'}).then(()=>{if(!live(a))return;a.busy=false;opening(a);ui(a,guide(a));draw(a);bot(a)})}
else{opening(a);ui(a,guide(a));draw(a);bot(a)}}
// รอโมเดลโหลด แล้วให้ทีมวิ่งเข้าฉาก
async function storyEnter(a){a.busy=true;a.wait=true;ui(a,'กำลังโหลดโมเดลฮีโร่…');draw(a);cutLoad(a.team.map(h=>h.i));await (window.Loading?Loading.run:(l=>Promise.all(l)))([nmCut(a.team.map(h=>h.i)),SM.need(a.team.map(h=>h.i)),Promise.race([MM.need(a.foes.map(f=>f.i)),wait(8000)]),Promise.race([window.UltFX?UltFX.need(a.team.map(h=>h.i)):0,wait(12000)])],entry?{min:1000,max:14000,scope:'battle',label:'กำลังเตรียมสนามรบ…'}:{delay:350,min:700,max:14000,scope:'battle',label:'กำลังเตรียมสนามรบ…'});entry=false;if(!live(a))return
a.wait=false;a.inAt=performance.now();a.inMs=650/speed;if(!a.raid&&m===0)sfxLoop('amb_sea',.5,()=>live(a)&&!a.end);sfxPlay(a.foes.some(f=>f.chief||isBossI(f.i))?'boss_roar':'go',{vol:.9});for(let q=0;q<4;q++)setTimeout(()=>live(a)&&sfxPlay('step_run',{vol:.6,gap:20,pan:-.3}),q*150/speed);ui(a,'เข้าสู่สนาม');await wait(650);if(!live(a))return;a.inAt=null;a.busy=false;opening(a);ui(a,guide(a));bot(a)}
// ข้อความจากกติกากลาง → ตัวเลขและเอฟเฟกต์บนสนาม
function battleSay(a,u,t,c,type,crit){let num=typeof t==='number',key=num&&u.foe&&a.sk&&!['poison','burn'].includes(type)?a.sk.key:['heal','ward','poison','burn','revive'].includes(type)?type:''
if(!num&&u.foe&&a.dx===undefined)a.dx=0
let same=a.fx.filter(f=>f.u===u&&f.word&&performance.now()-f.at<260).length
flash(a,u,t,c||a.sk?.color||'#ffe9a8',key,a.dx||0);let f=a.fx[a.fx.length-1];if(!num){f.word=true;f.dy=same*22}if(crit){f.crit=true;sfxCrit(panX(u.x??480),!a.hit||a.hit.k>=a.hit.n-1)}}
function live(a){return a===r&&panel.open&&view==='trip'&&!!$('stage')}
// Cooldowns run in real time (stop while paused, faster at ×2); the hand buttons update in place every frame.
function cdTick(a,now){let dt=a.cdAt?Math.min(.25,(now-a.cdAt)/1000):0;a.cdAt=now;if(paused||a.end||!dt)return;let opened=false
a.team.forEach((h,j)=>h.cd.forEach((c,q)=>{if(c<=0)return;let n=Math.max(0,c-dt*speed);h.cd[q]=n;if(!n)opened=true
let b=document.querySelector(`#hand .hcard:nth-child(${j+1}) .hsk2 .hsk:nth-of-type(${q+1})`);if(b){let w=Math.round(100-100*n/h.skills[q].cd),x=Math.ceil(n);if(b._p!==w)b.style.setProperty('--p',(b._p=w)+'%');if(b._x!==x){b._x=x;let u=b.querySelector('u');if(u)u.textContent=x}}}))
if(opened&&!a.busy)ui(a,guide(a));else if(opened)a.cdOpen=true;if(a.cdOpen&&!a.busy){a.cdOpen=false;ui(a,guide(a))}}
// ตัวเลขดาเมจ Story Mode: เด้งใหญ่แล้วหด ขอบหนา ไล่สี ครั้งสุดท้ายของชุดใหญ่กว่า และขึ้นจำนวน HIT พร้อมดาเมจรวม
const numFont='Kanit,"Arial Black","Noto Sans Thai",system-ui,sans-serif'
function bigText(g,str,x,y,size,top,bot,sc=1,rot=0){g.save();g.translate(x,y);g.rotate(rot);g.scale(sc,sc);g.font='italic 900 '+size+'px '+numFont;g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round'
g.lineWidth=size*.3;g.strokeStyle='#150a1f';g.strokeText(str,0,size*.05);g.lineWidth=size*.08;g.strokeStyle='#fffdf2';g.strokeText(str,0,0)
let q=g.createLinearGradient(0,-size*.75,0,size*.08);q.addColorStop(0,top);q.addColorStop(.3,top);q.addColorStop(1,bot);g.fillStyle=q;g.fillText(str,0,0);g.restore()}
function dmgText(g,f,p){let str=String(f.text),m=/^(\d+)(.*)$/.exec(str),foe=f.u.foe,fin=f.k===f.n-1,pop=p<.1?1.6-.68*(p/.1):p<.17?.92+.08*(p-.1)/.07:1,al=p>.76?1-(p-.76)/.24:1
let old=f._old||0;g.save();g.globalAlpha=Math.max(0,al)*(old?Math.max(0,1-(performance.now()-old)/260):1);let y0=f.u.y-(bigU(f.u)?120:foe?74:104),x0=Math.max(70,Math.min(890,f.u.x))
if(f.combo){let X=Math.min(870,x0+(f.combo.sum>9999?112:98)),y=Math.max(96,y0-2-p*8);bigText(g,f.combo.n+' HIT!',X,y,22,'#fff3a8','#ff9d2e',pop,-.08);bigText(g,'รวม '+f.combo.sum.toLocaleString('en-US'),X,y+18,14,'#ffffff','#ffd66b',Math.min(1.2,pop))}
else if(m&&foe){let sk=f.type||f.color!=='#fff4b0',sz=(f.ult?35:28)+(fin?(f.n>1||f.ult?9:5):0),side=f.n>1?(f.k%2?10:-7):0,y=Math.max(74,y0+40-Math.min(f.k,2)*14-(fin&&f.n>1?5:0)-12*Math.sqrt(p))
if(f.crit)bigText(g,'CRI',x0+side-4,y-sz*.82,13,'#fff','#ff5fa8',pop);bigText(g,(+m[1]).toLocaleString('en-US'),x0+side,y,sz+(f.crit?5:0),f.crit?'#fff7c2':fin?'#ffe436':'#fffbe6',f.crit?'#ff1f7a':fin?'#ff3208':'#ff9d1c',pop,(f.k%2?.05:-.05));if(m[2]&&fin)bigText(g,m[2].trim(),x0+side,y+16,13,'#fff','#c9d4ee')}
else{let hurt=/^[−-]/.test(str),heal=/^\+/.test(str),sh=/^◆/.test(str);bigText(g,str,x0+(f.dx||0),Math.max(66,y0+26-22*Math.sqrt(p)-(f.dy||0)),hurt?28:heal||sh?22:18,hurt?'#ffd0c2':heal?'#eaffd9':sh?'#e6fbff':'#ffffff',hurt?'#ff2b3d':heal?'#2fd36b':sh?'#36b8ff':f.color,pop)}
g.restore()}
// เงาใต้เท้า วาดครั้งเดียวแล้วใช้ซ้ำ
function footShade(dark){let k=dark?'d':'l';if(footShade[k])return footShade[k];let c=document.createElement('canvas');c.width=c.height=192;let g=c.getContext('2d');g.scale(2,2);let q=g.createRadialGradient(48,48,3,48,48,47)
q.addColorStop(0,dark?'#050311ed':'#27142fbc');q.addColorStop(.56,dark?'#0c081885':'#34223657');q.addColorStop(1,'#12091a00');g.fillStyle=q;g.fillRect(0,0,96,96);return footShade[k]=c}
function draw(a){if(!live(a))return;cdTick(a,performance.now())
let stageEl=$('stage'),{g,snap}=stageHiDPI(stageEl,960,480),now=performance.now(),t=now/150
if(a.walk!=null){
a.walk=Math.min(1,(now-a.startAt)/a.duration)
$('war').style.backgroundPosition=((1-a.raid.w-a.walk)*$('stage').clientWidth)+'px center'
if(a.walk>=1){a.walk=null;a.busy=false;opening(a);ui(a,guide(a));bot(a)}}
g.clearRect(0,0,960,480);g.imageSmoothingEnabled=false
function label(str,x,y,size,color){g.font='bold '+size+'px system-ui';g.fillStyle=color;g.textAlign='center';g.lineWidth=4;g.strokeStyle='#15172adb';g.strokeText(str,x,y);g.fillText(str,x,y)}
let dark=!a.raid&&m!==0
if(a.nm&&window.UI2){let q=UI2.shade||=(()=>{let q=g.createRadialGradient(480,300,150,480,270,620);q.addColorStop(0,'#0a103a00');q.addColorStop(.55,'#0a103a1f');q.addColorStop(1,'#060a24b0');return q})();g.fillStyle=q;g.fillRect(0,0,960,480)}else if(a.nm){let q=g.createLinearGradient(0,0,0,480);q.addColorStop(0,'#0a103a59');q.addColorStop(.45,'#140f3a4d');q.addColorStop(1,'#140f3a26');g.fillStyle=q;g.fillRect(0,0,960,480)} // ลดความสว่างฉากหลังให้ตัวละครเด่น
if(dark){
for(let z=0;z<26;z++){
let p=(now/(4500+z%6*500)+z*.083)%1
g.fillStyle=m===2?'#ffb44f':'#c7c5ff';g.globalAlpha=.68*Math.sin(p*Math.PI)
g.fillRect((z*83+15*Math.sin(p*5+z))%960,156-152*p,1+z%3,2+z%2)}
g.globalAlpha=1}
for(let h of a.nm?[...a.team,...a.foes]:a.foes.filter(f=>MM.ok(f.i))){if(h.seen!=null&&h.hp<h.seen){h.hitAt=now;if(!h.hp){h.deadAt=now;if(a.nm)sfxPlay(h.foe?'kill':'hero_down',{pan:panX(h.x),gap:60})}else h.deadAt=null}h.seen=h.hp}
if(a.pose?.nm&&a.pose.A==='Ultimate'){g.fillStyle='#0c083050';g.fillRect(0,0,960,480)}
const all=[...a.team,...a.foes].filter(u=>living(u)||(u.deadAt&&(u.foe?now-u.deadAt<(MM.ok(u.i)?1150:420):now-u.deadAt<2300&&SM.ok(u.i)))).map(u=>{
let pose=a.pose?.u===u?a.pose:null,x=pose?.x??u.x,y=pose?.y??u.y
if(a.walk!=null)x+=u.foe?500*(1-a.walk):-65*(1-a.walk)
if(a.inAt&&!u.foe)x-=420*(1-Math.min(1,(now-a.inAt)/a.inMs))
let scale=1,h=((u.foe&&u.i>=20)?165:78)*(u.foe?(monFit[u.i]||1)*(u.scale||1):1)
if(u.foe&&MM.ok(u.i))h=MM.top(u.i,u.scale||1)
return {u,pose,x,y,scale,h}}).sort((l,r)=>l.y-r.y)
retroPose(g,a,snap,false);if(a.pose?.nm)SM.layer(g,a.pose.u.i,a.pose.A,a.pose.t,a.pose.ox,a.pose.oy,SM.sz(a.pose.u.i),'Back')
for(let {u,pose,x,y,scale,h} of all){
let active=u===a.actor||u===a.target||!auto&&!a.busy&&a.aimed?.includes(u)
g.save();g.translate(x,y)
g.scale(h/78,h/78)
g.save();g.translate(dark?(x-480)*.018:3,bigU(u)?-3.5:-1);g.scale(1,.28)
g.drawImage(footShade(dark),-48,-48,96,96);g.scale(.72,.62);g.drawImage(footShade(true),-52,-50,96,96);g.restore() // ชั้นใน = เงาสัมผัสพื้นใต้เท้า ไม่ให้ดูลอย
if(active&&!a.end&&!pose&&a.walk==null){let c=u===a.actor?'#ffd25e':u.foe?'#ff4d5e':'#60ffab';g.fillStyle=c+'33';g.strokeStyle=c;g.lineWidth=2;let big=bigU(u);g.beginPath();g.ellipse(0,big?-4:-1,big?30:42,big?7:10,0,0,Math.PI*2);g.fill();g.stroke()}
g.restore()
if(u.foe&&MM.ok(u.i)){
let ht=u.hitAt?(now-u.hitAt)*.06:99,dt=u.deadAt&&!living(u)?(now-u.deadAt)*.084:-1,z=MM.sz(u.i,u.scale||1),A=dt>=0?'Death':pose?.mm?pose.A:ht<36&&!pose?'Hit':'Idle',tk=dt>=0?dt:pose?.mm?pose.t:A==='Hit'?ht:u.stop?0:now*.06+u.j*23,mv=A==='Idle'||A==='Run'?0:1
MM.body(g,u.i,A,tk,x,y,z,pose?.fl,mv)
if(MM.c2(u.i)&&(A==='Hit'||A==='Death'))MM.fx(g,u.i,tk,x,y,z,A)
if(ht<7&&dt<0){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.7*(1-ht/7);MM.body(g,u.i,A,tk,x,y,z,pose?.fl,mv);g.restore()}
}else if(u.foe){
let hk=a.nm&&u.hitAt?(now-u.hitAt)/190:9,dk=a.nm&&u.deadAt?(now-u.deadAt)/420:-1;g.save();if(hk<1)x+=15*Math.sin(hk*Math.PI)*(u.deadAt?1.6:1)+Math.sin(hk*26)*3*(1-hk);if(dk>=0){g.globalAlpha=Math.max(0,1-dk);x+=26*dk;y-=10*Math.sin(dk*3.1)}
let p=tiles[u.i],flying=[0,3,7,9,10,11,12,14,22,24].includes(u.i)
let lift=flying?7+Math.sin(t*.75+u.j)*3:a.walk!=null?Math.abs(Math.sin(t*4))*4:0
let mine=pose&&pose.u===u,clip=mine?(['magic','blade'].includes(pose.key)?'attack':'skill'):a.walk!=null?'walk':'idle'
if(!drawMonster(g,u.i,clip,mine?pose.p:monsterLoop(clip,performance.now()/1000,u.j*.37),x,y,u.i>=20?snap(h/132)*132:snap(h/96)*96)&&p){let w=h*p.width/p.height;g.drawImage(p,x-w/2,y-h*0.96-lift,w,h)}
if(hk<.55){g.globalCompositeOperation='lighter';g.globalAlpha*=.85*(1-hk/.55);drawMonster(g,u.i,clip,mine?pose.p:monsterLoop(clip,performance.now()/1000,u.j*.37),x,y,u.i>=20?snap(h/132)*132:snap(h/96)*96)}g.restore()
}else if(a.wait){}
else if(a.nm&&SM.ok(u.i)){let ht=u.hitAt?(now-u.hitAt)*.06:99,dt=u.deadAt?(now-u.deadAt)*.06:-1
g.save();if(dt>=0)g.globalAlpha=Math.max(0,Math.min(1,(138-dt)/30))
if(pose?.nm)SM.body(g,u.i,pose.A,pose.t,x,y,SM.sz(u.i),pose.fl);else if(dt>=0)SM.body(g,u.i,'Death',dt,x,y,SM.sz(u.i));else if(ht<36)SM.body(g,u.i,'Hit',ht,x,y,SM.sz(u.i));else SM.body(g,u.i,a.inAt?'Run':'Idle',now*.06+u.j*23,x,y,SM.sz(u.i))
g.restore();if(!pose&&dt<0)aura(g,u,t)
}else{
let p=pics[u.i],f=a.walk!=null?6+Math.floor(a.walk*24+u.j)%8:pose?.f??(Math.floor(t+u.j)%6)
let sc=snap(1.47*(heroFit[u.i]||1))
if(heroV36Ok(u.i)&&heroV36(g,u.i,pose?pose.clip:a.walk!=null?'walk':'idle',pose?pose.q:0,x,y,sc,now/1000,!pose?.moving));else if(pose)bodyFrame29(g,u.i,f,x,y,sc);else if(p.naturalWidth)g.drawImage(p,f%10*160,Math.floor(f/10)*160,160,160,Math.round(x-64*sc),Math.round(y-111*sc),160*sc,160*sc)}
if(!pose&&a.walk==null)aura(g,u,t)
}
if(a.pose){
 let {u,x,y,key,p,targets,seed}=a.pose
 if(a.pose.mm){if(a.pose.A==='Attack'||MM.c2(u.i))MM.fx(g,u.i,a.pose.t,x,y,MM.sz(u.i,u.scale||1),a.pose.A)}else if(a.pose.nm){let o=a.pose,M=SM.act(o.u.i,o.A),z=SM.sz(o.u.i);SM.layer(g,o.u.i,o.A,o.t,o.ox,o.oy,z,'Front');if(o.act)M.hits.forEach((h,k)=>{let X=o.ox+h[1]*z,Y=o.oy+Math.min(h[2],330)*z;if(!M.fx)SM.slash(g,X,Y,o.t-h[0],k,.62);SM.impact(g,X,Y,o.t-h[0],.38)})}else if(a.pose.retro)retroPose(g,a,snap,true);else for(let v of targets)cast29(g,['stun','freeze','blizzard','break','poison','burn','crush','seal','clock','sunder','drill','venom','bolt','slow','eclipse'].includes(key)?(range29(key)?'magic':'blade'):key,u.i,p,x+(u.foe?-18:18),y-(bigU(u)?80:39),v.x,v.y-(bigU(v)?75:37),1,seed,!!u.foe)
}
for(let {u,pose,x,y,h} of all){
if(pose||a.walk!=null||a.inAt||!living(u))continue
let by=Math.max(64,Math.round(y-(a.nm&&!u.foe&&SM.ok(u.i)?SM.top(u.i)+4:h)-(a.nm?11:14))),isActor=u===a.actor&&!a.end,isTarget=u===a.target&&!a.end
let el=u.foe?beasts[u.i]:affinity[u.i],name=u.foe?monsters[u.i]:heroName(u.i),tag=u.foe?'Lv.'+a.lv:'Lv.'+heroLv(u.i)
g.save();g.translate(Math.round(x),by);if(a.nm&&stageEl._cw>=860)g.scale(.82,.82);g.textAlign='left';g.textBaseline='alphabetic'
g.font='bold 13px system-ui';let nw=Math.min(88,g.measureText(name).width);g.font='bold 10px system-ui';let tw=g.measureText(tag).width,w=nw+tw+34,l=-w/2+8
if(window.UI2)UI2.plate(g,l,w,isActor,isTarget,u.foe);else{g.fillStyle='#0b1222e8';g.strokeStyle=isActor?'#ffd686':isTarget?'#ff6b6b':'#c9a36266';g.lineWidth=1.2;g.beginPath();g.roundRect(l,-14,w,25,7);g.fill();g.stroke()}
g.fillStyle=ecol[el];g.beginPath();g.arc(l,-1.5,12,0,Math.PI*2);g.fill();g.strokeStyle='#0b1222';g.lineWidth=2;g.stroke()
g.save();g.translate(l-7,-8.5);g.scale(14/24,14/24);g.fillStyle='#0b1222';g.fill(sig[el]);g.restore()
g.fillStyle='#fff';g.font='bold 13px system-ui';g.fillText(name,l+16,-2,88)
g.fillStyle='#ffd686';g.font='bold 10px system-ui';g.fillText(tag,l+19+nw,-2)
let bw=w-24;if(window.UI2)UI2.bar(g,l+16,2,bw,u);else{g.fillStyle='#00000099';g.fillRect(l+16,3,bw,4);g.fillStyle=u.foe?'#ff4d5e':'#3fe0a0';g.fillRect(l+16,3,bw*u.hp/u.full,4)}
if(u.shield){g.fillStyle='#78e8ff';g.fillRect(l+16,7.5,bw*Math.min(1,u.shield/u.full),2)}
let st=[u.foe?(u.safe>=a.turn?'กันหยุด':''):(u.shield?'◆'+u.shield:''),u.foe&&u.guard?'การ์ด':'',BR.poisoned(u)?'☠':'',BR.burning(u)?'♨':'',a.taunt?.u===u&&a.taunt.until>a.turn?'ล่อ':'',!u.foe&&u.stop?(u.stop==='freeze'?'แช่แข็ง':'สตัน'):'',...(u.ails||[]).map(x=>x.kind==='poison'?'☠':x.kind==='burn'?'♨':'เลือดไหล'),...BR.marks(a,u)].filter(Boolean).slice(0,4).join(' ')
let pv=a.actor?.skills[a.pick],pk=a.pick>=0?skKind(pv):'basic',manual=!auto&&!a.busy
if(isTarget&&manual&&(pk==='atk'||pk==='basic')){let bob=Math.sin(t*.8)*2.5,cy=-36+bob,R=13;g.save();g.shadowColor='#ff3b4e';g.shadowBlur=10
let gr=g.createRadialGradient(0,cy-4,2,0,cy,R);gr.addColorStop(0,pk==='basic'?'#ff8a8a':'#ffb36b');gr.addColorStop(1,pk==='basic'?'#c3182f':'#b5461a');g.fillStyle=gr;g.beginPath();g.arc(0,cy,R,0,Math.PI*2);g.fill();g.shadowBlur=0;g.lineWidth=2;g.strokeStyle='#fff3d6';g.stroke()
if(pk==='basic'){g.strokeStyle='#fff';g.lineCap='round';g.lineWidth=2.6;for(let sd of [-1,1]){g.beginPath();g.moveTo(-6*sd,cy+6);g.lineTo(6*sd,cy-6);g.stroke();g.lineWidth=2;g.beginPath();g.moveTo(-6*sd-3*sd,cy+3);g.lineTo(-6*sd+3*sd,cy+9);g.stroke();g.lineWidth=2.6}}
else{g.fillStyle='#fff';g.font='bold 14px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(pv?.icon||'✦',0,cy+1)}
g.beginPath();g.moveTo(-5,cy+R-1);g.lineTo(5,cy+R-1);g.lineTo(0,cy+R+6);g.closePath();g.fillStyle='#fff3d6';g.fill();g.restore()}
else if(isActor||isTarget){let bob=Math.sin(t*.8)*2;g.fillStyle=isActor?(pk==='heal'?'#60ffab':pk==='ward'?'#5adfff':'#ffd686'):'#ff5b6b';g.beginPath();g.moveTo(-7,-27+bob);g.lineTo(7,-27+bob);g.lineTo(0,-18+bob);g.closePath();g.fill()}
if(st){g.textAlign='center';g.font='bold 11px system-ui';g.lineWidth=3;g.strokeStyle='#0b1222';g.strokeText(st,0,isActor||isTarget?-31:-19);g.fillStyle=u.foe?'#ffd0a0':'#78e8ff';g.fillText(st,0,isActor||isTarget?-31:-19)}
g.restore()}
ShotFX.draw(g,a,now);if(typeof SlashFX!=='undefined')SlashFX.draw(g,a,now,speed);if(typeof HeroFX!=='undefined')HeroFX.draw(g,a,now,speed);if(typeof UltFX!=='undefined')UltFX.draw(g,a,now,speed);a.fx=a.fx.filter(f=>now-f.at<(a.nm?1050:740));for(let f of a.fx)if(now-f.at<740)burst(g,f,(now-f.at)/740)
if(a.nm){let last=new Map();for(let i=a.fx.length;i--;){let f=a.fx[i];if(f.combo||!/^\d/.test(f.text)||!f.u.foe)continue;if(last.has(f.u))f._old||=now;else last.set(f.u,f)}} // ตัวเลขชุดเก่าบนตัวเดียวกันจางออกเมื่อตัวใหม่ขึ้น ไม่ซ้อนกัน
if(a.nm)for(let f of a.fx)dmgText(g,f,(now-f.at)/1050);else for(let f of a.fx)label(f.text,f.u.x+(f.dx||0),f.u.y-48-(now-f.at)*.11-(f.dy||0),f.big?26:32,f.color)
if(a.wait)label('กำลังโหลดโมเดลฮีโร่…',480,250,22,'#fff3d6')
if(a.end&&a.nm)a.endAt??=now
if(!a.end||a.fx.length||now-(a.endAt||0)<2600)requestAnimationFrame(()=>draw(a))}
function guide(a){return heroName(a.actor.i)+' → '+monsters[a.target.i]+' · แตะศัตรูเพื่อเปลี่ยนเป้า'}
function select(j){if(!r.busy&&!auto&&!r.end&&ready(r.team[j])){r.actor=r.team[j];ui(r,guide(r))}}
// เขียนหน้าจอเฉพาะส่วนที่เปลี่ยนจริง
function put(id,html){let e=$(id);if(e._h===html)return false;e.innerHTML=e._h=html;return true}
function ui(a,msg){let u=a.actor,sum=(l,k)=>l.reduce((x,y)=>x+y[k],0)
$('round').textContent='รอบ '+a.turn;$('vsL').textContent=a.team.filter(living).length;$('vsR').textContent=a.foes.filter(living).length
$('barL').style.width=Math.round(100*sum(a.team,'hp')/sum(a.team,'full'))+'%';$('barR').style.width=Math.round(100*sum(a.foes,'hp')/sum(a.foes,'full'))+'%'
$('report').textContent=msg
if(put('queue',queue(a)))qfaces()
put('hand',a.team.map((h,j)=>card(a,h,j)).join(''))
put('cmd',command(a,msg))
{let v=!a.end&&!auto&&!a.busy&&a.actor?.skills[a.pick],t=$('skTip');if(t){t.hidden=!v;if(v)t.innerHTML=`<b style="color:${v.color}">${v.name}</b> Lv.${v.lv} · ${v.note} · CD ${v.cd} วิ`}}
$('trait').innerHTML=a.end?'':matchup(affinity[u.i],beasts[a.target.i])+'　'+spell(u.i,2,32)+passive(u.i)
{let v=a.actor?.skills[a.pick];a.aimed=!v||a.end?null:v.support?BR.allies(a,a.actor,v):+v.t?[a.target]:BR.targets(a,a.actor,a.target,v.t)}
$('actions').innerHTML=''}
// Battle HUD: one card per hero (portrait = normal attack, 2 skill icons with cooldown) and the attack queue
const artURL=i=>(isNormal(i)?normalArt[i]:i<15?rareArt[i]:legendHD[i-15])?.src||''
const sig=sigils.map(p=>new Path2D(p))
const ico={menu:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',auto:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.05-4.95M19 4v4h-4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>',full:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'}
// Battle card portraits (HOURFALL-Hero-Portraits-50): assets/ui/hero-cards.webp, 10x5 cells of 320x240 (4:3), cell = hero id 0-49.
// รูปหน้า 15 ตัว (ช่องละ 224px) สำหรับช่องเล็ก
const faceBox=i=>`background-image:url(assets/story/faces.webp?v=2);background-size:500% 300%;background-position:${i%5*25}% ${Math.floor(i/5)*50}%`
// Story Mode: รูปจากการ์ดชุดใหม่ ให้ตรงกับโมเดลในสนาม
const nmBox=(i,k,r)=>{let [x,y,w]=tmCards[i],W=Math.min(1,w*k),H=W*.6*r,X=Math.max(0,Math.min(1-W,x+w/2-W/2)),Y=Math.max(0,y+w*.3-H*.5);return `background-image:url(assets/ui/team-cards.webp?v=2);background-size:${1000/W}% ${500/H}%;background-position:${(i%10+X)/(10-W)*100}% ${(Math.floor(i/10)+Y)/(5-H)*100}%`}
// รูปในการ์ดล่างจอ: ตัดจากแผ่นการ์ด (3840×3200) เป็นภาพเล็กครั้งเดียว ไม่ให้เบราว์เซอร์ย่อแผ่นใหญ่ซ้ำทุกครั้งที่การ์ดเปลี่ยน
const nmPic={};let nmJob
function nmCut(l){l=l.filter(i=>tmCards[i]&&!nmPic[i]);if(!l.length)return nmJob;return nmJob=loadBitmap('assets/ui/team-cards.webp?v=2').then(async im=>{let cw=im.width/10,ch=im.height/5
for(let i of l){let [x,y,w]=tmCards[i],W=Math.min(1,w*1.45),H=W*.6*.75,X=Math.max(0,Math.min(1-W,x+w/2-W/2)),Y=Math.max(0,y+w*.3-H*.5),c=document.createElement('canvas');c.width=Math.round(W*cw);c.height=Math.round(H*ch);c.getContext('2d').drawImage(im,(i%10+X)*cw,(Math.floor(i/10)+Y)*ch,W*cw,H*ch,0,0,c.width,c.height)
let b=await new Promise(q=>c.toBlob(q,'image/webp',.92));if(b)nmPic[i]=URL.createObjectURL(b)}im.close?.()}).catch(()=>{})}
const cardPic=i=>r?.nm&&tmCards[i]?`<div class=pic style="${nmPic[i]?`background:url(${nmPic[i]}) 0 0/100% 100% no-repeat`:r.wait?'':nmBox(i,1.45,.75)}"></div>`:`<div class=pic style="background-position:${i%10*100/9}% ${Math.floor(i/10)*25}%"></div>`
// Skill look in the hand: attack skills (red ⚔ corner), heal (green ✚) and shield (cyan ⬡) are support skills and need no enemy target.
const skKind=v=>!v?.support?'atk':v.heal?'heal':v.shield?'ward':'buff',skGlyph={atk:'⚔',heal:'✚',ward:'⬡',buff:'▲'},skWord={atk:'สกิลโจมตี',heal:'สกิลฮีล',ward:'สกิลป้องกัน',buff:'สกิลบัฟ'}
function card(a,h,j){let on=h===a.actor&&!a.end,can=!a.busy&&!auto&&!a.end&&ready(h)
return `<div class="hcard${on?' on':''}${!h.hp?' down':h.done?' done':''}${h.front?' fr':''}"><button class=hart onclick="H.choose(${j})" ${can?'':'disabled'} style="--ec:${ecol[affinity[h.i]??0]}" aria-label="เลือก ${heroName(h.i)}">${cardPic(h.i)}<em>${h.front?'หน้า':'หลัง'}</em><b>${heroName(h.i)}${!h.hp?' · ล้ม':''}</b><i class=hbar><i style="width:${Math.round(100*h.hp/h.full)}%"></i></i></button><button class="hatk${on&&a.pick<0?' sel':''}" onclick="H.choose(${j})" ${can?'':'disabled'} title="โจมตีปกติ · ${labels29[normal29(h.i)]} ${hitPlan(h.i)[0]} hit · แตะศัตรูเพื่อเลือกเป้า" aria-label="โจมตีปกติ ${heroName(h.i)}">${icn('stats-atk')}</button><div class=hsk2>${h.skills.map((v,q)=>`<button class="hsk k-${skKind(v)}${on&&a.pick===q?' sel':''}${h.cd[q]?' cd':''}" onclick="H.pickSkill(${j},${q})" ${can&&!h.cd[q]?'':'disabled'} title="${skWord[skKind(v)]} · ${v.name} · ${v.note}" aria-label="${skWord[skKind(v)]} ${v.name}${h.cd[q]?' รอ '+Math.ceil(h.cd[q])+' วินาที':''}" style="--p:${h.cd[q]?Math.round(100-100*h.cd[q]/v.cd):100}%">${skImg(v,0)}<i class=sweep></i><s class=kd>${skKind(v)==='atk'?icn('stats-atk'):skKind(v)==='ward'?icn('stats-def'):skGlyph[skKind(v)]}</s>${h.cd[q]?'<u>'+Math.ceil(h.cd[q])+'</u>':''}</button>`).join('')}</div></div>`}
// กล่องคำสั่ง: รูปสกิลใหญ่ทางซ้าย (มุมล่างเป็นหน้าคนใช้) · ข้อความทางขวา
const cmdFace=i=>`<s class=fb style="${i<15?faceBox(i):''}">${i<15?'':pt(i)}</s>`
function cmdIcon(h,v,i,k){return `<span class="ci k-${k}">${h?(v?skImg(v,0):icn('stats-atk')):mobArt(i+1)}${h?cmdFace(i):''}</span>`}
function command(a,msg){let u=a.actor,v=u?.skills[a.pick],can=!a.busy&&!auto&&!a.end&&u&&ready(u)
if(a.end)return `<div class=cr><div class=top><b>จบการต่อสู้</b></div><p>${msg}</p></div>`
if(!can){let m=a.mv,tag=`<em class=au>${auto?'อัตโนมัติ':'กำลังต่อสู้'}</em>`
 if(!m||!u)return `<span class=ci>${u?cmdFace(u.i):''}</span><div class=cr><div class=top><b>${u?heroName(u.i):''}</b>${tag}</div><p>${msg}</p></div>`
 let k=m.h?(m.v?skKind(m.v):'basic'):'foe'
 return cmdIcon(m.h,m.v,m.i,k)+`<div class=cr><div class=top><b>${m.h?heroName(m.i):monsters[m.i]}</b>${tag}</div><p class=mvn>${m.name}</p>${m.to?`<small>➤ ${m.to}</small>`:'<small>&nbsp;</small>'}</div>`}
let k=v?skKind(v):'atk'
return cmdIcon(1,v,u.i,v?k:'basic')+`<div class=cr><div class=top><b>${heroName(u.i)}</b><span>➤ ${a.target?monsters[a.target.i]:''}</span></div><small><b class="kTag k-${v?k:'basic'}">${v?skWord[k]:'โจมตีปกติ'}</b> ${v?v.name+' · '+v.note:labels29[normal29(u.i)]+' · '+(([n,p])=>n===1?'1 hit '+Math.round(p*100)+'%':n+' hit · hit ละ '+Math.round(p*100)+'%')(hitPlan(u.i))}</small><button class=gold onclick="H.use()">ใช้คำสั่ง ›</button></div>`}
function choose(j){let h=r?.team?.[j];if(!h||r.busy||auto||r.end||!live(r)||!ready(h))return;if(r.actor===h&&r.pick<0){act(-1);return}r.actor=h;r.pick=-1;ui(r,guide(r))}
function pickSkill(j,q){let h=r?.team?.[j];if(!h||r.busy||auto||r.end||!live(r)||!ready(h)||h.cd[q])return;if(r.actor===h&&r.pick===q){act(q);return}r.actor=h;r.pick=q;ui(r,guide(r))}
function use(){if(!r||r.busy||auto||r.end||!live(r))return;let q=r.pick??-1;if(q>=0&&r.actor.cd[q])q=-1;act(q)}
let paused=false
function pause(){if(!r||!$('pauseMenu'))return;paused=true;$('pauseMenu').hidden=false}
function resume(){paused=false;if($('pauseMenu'))$('pauseMenu').hidden=true}
function leave(city){resume();if(city){home();return}if(r?.raid?.rb!==undefined)Raid.open();else if(r?.raid)vaultPage();else map(m,d,n)}
function fullscreen(){let d=document;if(d.fullscreenElement)d.exitFullscreen?.();else d.documentElement.requestFullscreen?.().catch(()=>{})}
function queue(a){if(a.end)return '';let hs=a.team.filter(ready).sort((x,y)=>(y===a.actor)-(x===a.actor)||spdOf(a,y)-spdOf(a,x)||x.j-y.j),fs=a.foes.filter(living)
return '<small>คิว</small>'+[...hs.map(h=>`<span class=qh title="${heroName(h.i)}" style="${a.nm&&h.i<15?faceBox(h.i):`background-image:url('${artURL(h.i)}')`}"></span>`),...fs.map(f=>`<span class=qf title="${monsters[f.i]}"><canvas class=mface data-m=${f.i} width=40 height=40></canvas></span>`)].slice(0,7).map((x,n)=>n?x:x.replace('<span class=','<span data-now class=')).join('')}
function qfaces(){document.querySelectorAll('.mface').forEach(c=>{let t=tiles[c.dataset.m];if(t?.width)c.getContext('2d').drawImage(t,t.width*.12,t.height*.1,t.width*.76,t.height*.7,0,0,40,40)})}
function tap(j,q){let h=r?.team?.[j];if(!h||r.busy||auto||r.end||!live(r)||!ready(h)||(q>=0&&h.cd[q]))return;r.actor=h;act(q)}
const wait=ms=>new Promise(resolve=>{let tick=()=>paused?setTimeout(tick,120):resolve();setTimeout(tick,ms/speed)})
function bot(a){clearTimeout(a.timer);if(!auto||a.busy||a.end)return;a.timer=setTimeout(()=>{if(!live(a)||!auto||a.busy||a.end)return;if(paused){bot(a);return}
let c=BR.choose(a,a.actor);a.target=c.e;let j=c.q
act(j)},220/speed)}
// กล้องสั่นตอนโดน · ปิดเองเมื่อผู้เล่นตั้งลดการเคลื่อนไหว
function shake(px){let w=$('war');if(!w?.animate||matchMedia('(prefers-reduced-motion:reduce)').matches)return;w.animate([[0,0],[-px,px*.5],[px*.8,-px*.6],[-px*.5,-px*.3],[px*.3,px*.2],[0,0]].map(([x,y])=>({transform:`translate(${x}px,${y}px)`})),{duration:90+px*18})}
// ฉากคัตอินตอนใช้สกิล: ภาพการ์ดของฮีโร่เต็มสนามพร้อมชื่อสกิล แตะเพื่อข้าม · ปิดได้ในเมนูหยุดชั่วคราว
const cutFace=[285,275,265,290,290,290,235,325,290,275,275,300,285,260,235]
async function cutIn(a,u,v,j){let war=$('war');if(!war)return;war.querySelector('.cutin')?.remove()
let A=u.acts[j],ult=A==='Ultimate',k=skKind(v),el=affinity[u.i],D=ult?1300:1050,i=u.i%5
war.insertAdjacentHTML('beforeend',`<div class="cutin${ult?' ult':''}" style="--sc:${v.color};--ec:${ecol[el]};--px:${i*25}%;--fy:${cutFace[u.i]/1024};--t:${1/speed}"><div class=cband><div class=cin><i class=cbg style="background-image:url(assets/story/cut-${Math.floor(u.i/5)}.webp)"></i><i class=cln></i><div class=cart><i style="background-image:url(assets/story/cut-${Math.floor(u.i/5)}.webp)"></i></div><div class=ctx><small><em>${enames[el]}</em>${ult?'ไม้ตาย':skWord[k]}</small><b>${v.name}</b><span>${heroName(u.i)} · Lv.${heroLv(u.i)}</span></div><i class=cfl></i></div><div class=cedge></div></div></div>`)
let box=war.querySelector('.cutin'),skip=false;box.onclick=e=>{e.stopPropagation();skip=true}
sfxPlay(ult?'cutin_ult':'cutin',{gap:0,vary:.01});sfxDuck(D/speed+500,.3)
let t=0,l=performance.now();while(t<D&&!skip&&live(a)){await new Promise(r=>setTimeout(r,16));let n=performance.now();if(!paused)t+=(n-l)*speed;l=n}
box.classList.add('out');setTimeout(()=>box.remove(),240/Math.max(1,speed))}
const cutLoad=l=>{new Set(l.filter(i=>i<15).map(i=>Math.floor(i/5))).forEach(k=>{if(!cutLoad[k])(cutLoad[k]=new Image()).src='assets/story/cut-'+k+'.webp'});document.fonts?.load('italic 900 40px Kanit','0123รวม')}
const cutOn=()=>uxPrefs.cutin!==false
function cutToggle(b){uxPrefs.cutin=!cutOn();savePrefs();b.textContent='ฉากคัตอินสกิล: '+(cutOn()?'เปิด':'ปิด')}
// ท่าชุดใหม่ใน Story Mode: ตัวตีไกล (ธนู/เวท) ยืนตีอยู่กับที่ · ตัวตีใกล้วิ่งเข้าระยะ → เล่นท่าเต็มพร้อมเอฟเฟกต์ → กลับที่ · onHit ถูกเรียก n ครั้งตรงจังหวะที่ท่าโดนเป้า
// สกิลหมู่ (ศัตรูทั้งหมด หรือทั้งแถว): กระโดดเข้ากลางกลุ่มแล้วฟัน · คืนจุดกลางของเป้า หรือ null ถ้าเป็นสกิลเป้าเดียว
function groupSpot(a,skill){if(!skill||skill.support||!['a','f','b'].includes(skill.t))return null;let up=x=>x.hp>0,L=skill.t==='a'?a.foes.filter(up):a.foes.filter(x=>up(x)&&!!x.front===(skill.t==='f'));if(!L.length)L=a.foes.filter(up);if(L.length<2)return null
return {x:L.reduce((s,f)=>s+f.x,0)/L.length,y:L.reduce((s,f)=>s+f.y,0)/L.length,front:L.some(bigU)}}
async function motionNM(a,u,v,j,n,onHit){let nmKey=normal29(u.i)
 let skill=u.skills[j],support=!!skill?.support,A=j<0?'Attack':u.acts[j],M=SM.act(u.i,A),z=SM.sz(u.i),p0=M.pos[0],H0=M.hits.map(h=>h[0])
 let ev=support||!H0.length?[Math.round(M.len*.5)]:H0.length>=n?H0.slice(-n):[...H0,...Array.from({length:n-H0.length},(_,k)=>H0[H0.length-1]+9*(k+1))]
 while(ev.length<n)ev.push(ev[ev.length-1]+9)
 let far=range29(nmKey),stay=support||far,reach=((M.hits[0]?.[1]??575)-p0[1])*z,G=far?null:groupSpot(a,skill),X=stay?u.x:G?G.x-40:v.x-reach-(bigU(v)?22:6),Y=stay?u.y:G?G.y:v.y,rate=(j<0?1.55:A==='Ultimate'?1.3:1.4)*60,cut=Math.min(M.len+20,Math.max(ev[ev.length-1]+(support?50:42),0))
 sfxBy(u);let snd=skill?skillSounds[skill.type]||'sk_hit':attackSound(nmKey),lead=(sfxLead[snd]||0)*rate*speed,sw=0,sh=0,stop=0,foot=0;if(skill)sfxPlay('cast',{vol:.75,pan:panX(u.x)})
 let last=performance.now(),step=async()=>{await new Promise(requestAnimationFrame);let now=performance.now(),d=Math.min(.1,(now-last)/1000)*speed;last=now;if(stop>0){stop-=d;return 0}return paused?0:d}
 let go=async(x0,y0,x1,y1,fl,leap=false)=>{let D=Math.hypot(x1-x0,y1-y0),T=Math.max(leap?.34:.16,D/1100),q=0,c=0;if(D<8)return;while(live(a)&&q<1){q=Math.min(1,q+(await step())/T);c=q*T*90;if(c-foot>=11||!foot){foot=c||.1;sfxPlay('step_run',{vol:.5,gap:40,pan:panX(x0+(x1-x0)*q)})}a.pose={u,nm:true,A:'Run',t:c,x:x0+(x1-x0)*q,y:y0+(y1-y0)*q-(leap?Math.sin(Math.PI*q)*Math.min(150,40+D*.25):0),ox:0,oy:0,fl,targets:[]}}}
 await go(u.x,u.y,X,Y,X<u.x-4,!!G);if(G&&live(a)){shake(4);sfxPlay('step_run',{vol:.8,pan:panX(X)})}
 let t=0,k=0,ox=X-p0[1]*z,oy=Y-378*z
 // อัลติ DAWN: เริ่มเอฟเฟกต์ให้จังหวะดาเมจแรกตรงกับเหตุการณ์ในภาพ (รอท่าเริ่มถ้าเอฟเฟกต์ต้องก่อตัวนานกว่า)
 let dawn=A==='Ultimate'&&!u.foe&&typeof UltFX!=='undefined'&&UltFX.has(u.i)
 if(dawn){let L=a.team.filter(living),tm=UltFX.D[u.i].w==='team',px0=tm?L.reduce((q,x)=>q+x.x,0)/Math.max(1,L.length):G?G.x:v.x,py0=tm?L.reduce((q,x)=>q+x.y,0)/Math.max(1,L.length)+30:(G?G.y:v.y)+4,S=tm?285:(G?.front||bigU(v)?340:300)
  let hitS=Math.max(0,(ev[0]-lead/speed*0))/rate,gap=hitS-UltFX.ev(u.i);UltFX.play(a,u.i,px0,py0,S,Math.max(0,gap)/speed*1000)
  if(gap<0){let w=0;while(live(a)&&w<-gap){w+=await step();a.pose={u,nm:true,act:true,A,t:0,x:G||far?X:ox+p0[1]*z,y:Y,ox:G||far?X-p0[1]*z:ox,oy,targets:[]}}}
  a.dawn=true}
 while(live(a)&&t<cut){t+=(await step())*rate;let p=SM.at(u.i,A,t);a.pose=G||far?{u,nm:true,act:true,A,t,x:X,y:Y,ox:X-p[1]*z,oy,targets:[]}:{u,nm:true,act:true,A,t,x:ox+p[1]*z,y:Y,ox,oy,targets:[]};while(sw<(skill?1:ev.length)&&t>=ev[sw]-lead){sfxPlay(snd,{vol:skill?1:.85,gap:0,pan:panX(v.x)});sw++}if(far&&j<0)while(sh<ev.length&&t>=ev[sh]-22){ShotFX.launch(a,affinity[u.i]??4,X+34,Y-62,v.x-(bigU(v)?34:12),v.y-(bigU(v)?80:52),22/(rate*speed)*1000);sh++}while(k<ev.length&&t>=ev[k]){a.hit={k,n:ev.length,ult:A==='Ultimate'};if(u.i===0&&!support&&!dawn&&typeof SlashFX!=='undefined')SlashFX.hit(a,v.x-6,v.y-(bigU(v)?78:50),k,bigU(v));onHit(k++);a.hit=null;if(!support){let fin=k===ev.length;stop=fin?(A==='Ultimate'?.11:.07):.035;shake(fin?(A==='Ultimate'?10:skill?6:4):2)}}}
 a.dawn=false;foot=0;if(live(a)){let p=SM.at(u.i,A,cut),bx=G?X:ox+p[1]*z;await go(bx,Y,u.x,u.y,u.x<bx,!!G)}
 a.pose=null}
// มอนสเตอร์โมเดลใหม่: วิ่งเข้าระยะ → ฟันตามจำนวนจังหวะของท่า (onHit ตรงจังหวะที่โดน) → วิ่งกลับที่
// มอนสเตอร์บทที่ 2: โจมตีปกติ / สกิล 1 / สกิล 2 / ไม้ตาย (บอสและมินิบอส) ตามรอบ · สถานะติดตอนโดนครั้งสุดท้ายของสกิล
const C2_STATUS=[['hbrk',15,2],['poison',4,2],['hslow',15,2],['stun',0,1],['hblind',15,1],['freeze',0,1],['hweak',12,2],['hseal',0,1],['burn',5,2],['hfire',15,2],
 ['hslow',20,2],['stun',0,1],['hbrk',20,2],['burn',6,2],['hbrk',25,2],['freeze',0,1]] // 35-40 บอส: ลดความเร็ว ช็อต ลดเกราะ เผาไหม้ เกราะแตก แช่แข็ง
if(window.CH3)C2_STATUS.push(...CH3.M.map(q=>q[10]))
async function c2Turn(a,f){let I=C2.info(f.i),big=!!f.chief,n=f.c2n=(f.c2n||0)+1
 let A=BR.has(a,f,'seal')?'Attack':big?(n%4===0?'Ultimate':n%4===2?'Skill':n%4===3?'Skill2':'Attack'):n%3===0?(n%6===0?'Skill2':'Skill'):'Attack'
 let h=BR.foeTarget(a,f),all=A==='Ultimate',list=all?a.team.filter(living):[h],name=A==='Attack'?'โจมตี':A==='Skill'?I.skill:A==='Skill2'?I.skill2:I.title
 a.mv={i:f.i,name,to:all?'ทีมเรา':heroName(h.i)};ui(a,monsters[f.i]+' · '+name+' → '+(all?'ทั้งทีม':heroName(h.i)))
 a.origin=null;if(A!=='Attack'){await skillCall(a,f,name);if(!live(a))return}
 let M=MM.act(f.i,A),W=M.w?.length?M.w:[100],pct=(M.pct||{Skill:130,Skill2:130,Ultimate:170}[!M.w&&A]||100)/100*(all?.45:1),[kind,v,turns]=C2_STATUS[f.i-25]
 let raw=x=>multEl(beasts[f.i],affinity[x.i])*x.incoming*(.38+.58*a.power)*(f.atk||1)*pct*(beasts[f.i]===3?1+BR.val(a,x,'hfire')/100:1)
 let over=new Set(),hitOn=(k=0,N=1)=>{for(const x of list){if(over.has(x)||!living(x)||!living(f))continue;let mir=BR.val(a,x,'mirror'),bond=BR.val(a,x,'bond'),r0=raw(x);BR.takeHit(a,f,x,mir?r0:r0*(W[k]??100/N)/100);if(mir||bond&&!BR.val(a,x,'bond'))over.add(x)}
  if(a.nm)sfxPlay(k===N-1?'hit_heavy':'hit_light',{vol:.75,pan:panX(h.x),gap:0})
  if(k===N-1&&A!=='Attack')for(const x of list)if(living(x))BR.heroAfflict(a,f,x,kind,I.chance??30,v,turns)}
 if(MM.ok(f.i))await motionMon(a,f,h,hitOn,A);else{await wait(300);hitOn(0,1)}
 if(!live(a))return
 for(const x of list)if(!x.hp&&pas(x.i)===14&&!x.saved){x.saved=true;x.hp=Math.round(x.full*.25*passAmp(x.i));flash(a,x,'พลิกชะตา','#c7a1ff','revive')}}
async function motionMon(a,u,v,onHit,A='Attack'){let z=MM.sz(u.i,u.scale||1),M=MM.act(u.i,A),X=Math.min(u.x,v.x+(MM.reach?.(u.i)??392)*z),Y=v.y,rate=96,[t,tEnd]=A==='Attack'?MM.span(u.i):[0,M.len],k=0,stop=0,foot=0,last=performance.now()
 let step=async()=>{await new Promise(requestAnimationFrame);let now=performance.now(),d=Math.min(.1,(now-last)/1000)*speed;last=now;if(stop>0){stop-=d;return 0}return paused?0:d}
 let go=async(x0,y0,x1,y1,fl)=>{let D=Math.hypot(x1-x0,y1-y0),T=Math.max(.16,D/1000),q=0;if(D<8)return;foot=0;while(live(a)&&q<1){q=Math.min(1,q+(await step())/T);if(q*T-foot>=.14||!foot){foot=q*T||.01;sfxPlay('step_monster',{vol:.4,gap:40,pan:panX(x0+(x1-x0)*q)})}a.pose={u,mm:true,A:'Run',t:q*T*75,x:x0+(x1-x0)*q,y:y0+(y1-y0)*q,fl,targets:[]}}}
 await go(u.x,u.y,X,Y,false);sfxBy(u);let snd=attackSound('blade',true),sw=0
 while(live(a)&&t<tEnd){t+=(await step())*rate;a.pose={u,mm:true,A,t,x:X,y:Y,targets:[]};while(sw<M.hits.length&&t>=M.hits[sw]-7){sfxPlay(snd,{vol:.75,gap:0,pan:panX(v.x)});sw++}while(k<M.hits.length&&t>=M.hits[k]){let fin=k===M.hits.length-1;onHit(k++,M.hits.length);stop=fin?.06:.03;shake(fin?5:2)}}
 if(live(a))await go(X,Y,u.x,u.y,true);a.pose=null}
async function motion(a,u,v,j,enemyMove=-1,list=[v]){
 let skill=u.skills?.[j],key=u.foe?(enemyMove<0?([0,2,3,7,9,11,12,14,22,24].includes(u.i)?'magic':'blade'):['hammer','slow','bolt','wave','drain'][enemyMove]):skill?skill.fx:normal29(u.i)
 let targets=list
 let ranged=range29(key)||skill?.all;let duration=(u.foe?510:j<0?640:890)/speed,start=performance.now()
 sfxBy(u);sfxMotion(u,skill,key,j,duration)
 while(live(a)){
 if(paused){let t0=performance.now();while(paused&&live(a))await new Promise(requestAnimationFrame);start+=performance.now()-t0}
 let p=Math.min(1,(performance.now()-start)/duration)
 let dash=ranged?0:Math.min(1,p/.31,(1-p)/.22)
 // V3.6 Normal heroes: which clip and how far through it (melee: the hit plays after the dash in)
 let clip=!ranged&&dash<.95&&p<.5?'run':j<0?'attack':'skill',q=ranged?p:Math.max(0,Math.min(1,(p-.22)/.6))
 // Rare retro: attack 22–32, skill 34–48, ultimate (2nd skill) 50–73, all timed on q
 let retro=u.i<15&&!u.foe,rm=j<0?2:retro&&u.acts[j]==='Ultimate'?4:3
 let f=retro?(rm===2?22+Math.min(10,Math.floor(q*11)):rm===4?50+Math.min(23,Math.floor(q*24)):34+Math.min(14,Math.floor(q*15))):j<0?22+Math.floor(p*11):34+Math.floor(p*15)
 if(!ranged&&dash<.95&&!(retro&&p>.5))f=14+Math.floor(p*13)%8
 let G=u.foe?null:groupSpot(a,skill),vx=G?G.x+30:v.x,vy=G?G.y:v.y;a.pose={u,clip,q,retro,rm,moving:!ranged,x:u.x+(vx-u.x+(u.foe?(bigU(u)?110:68):(bigU(v)?-105:-66)))*dash,y:u.y+(vy-u.y)*dash-(G?Math.sin(Math.PI*Math.min(1,p/.31))*70*(p<.31):0),f,p,key,targets,seed:u.i*3+j}
 if(p>=1)break
 await new Promise(requestAnimationFrame)
 }
 a.pose=null}
function flash(a,u,text,color='#fff4b0',type='',dx=0){if(!a.nm||!a.pose)sfxFlash(text,type);let hk=a.hit;a.fx.push({u,text,color,type,dx,k:hk?.k||0,n:hk?.n||1,ult:hk?.ult,origin:a.origin,seed:a.seed,at:performance.now()})}
// Skill name banner before every skill (heroes and monsters): slides in on the user's side, holds, then the move plays.
async function skillCall(a,u,name,color){let war=document.getElementById('war');if(!war||!name)return
war.querySelector('.skCall')?.remove();let foe=!!u.foe,who=foe?monsters[u.i]:heroName(u.i)
war.insertAdjacentHTML('beforeend',`<div class="skCall ${foe?'foe':'hero'}" style="--sc:${color||(foe?'#ff6b6b':'#ffd25c')}"><span class=pic>${foe?mobArt(u.i+1):cardPic(u.i)}</span><span class=txt><small>${who}${foe&&u.chief?' · '+u.chief:''}</small><b>${name}</b></span></div>`)
let el=war.querySelector('.skCall');await wait(820);if(el?.isConnected){el.classList.add('out');setTimeout(()=>el.remove(),260/Math.max(1,speed))}}
async function act(j){let a=r,u=a.actor,e=a.target
if(j>=0&&u&&BR.has(a,u,'hseal')){flash(a,u,'ผนึกสกิล','#ffb38a','');j=-1}
if(!live(a)||a.end||a.busy||!ready(u)||u.cd[j]>0||j>=u.skills.length||j< -1)return
a.busy=true;clearTimeout(a.timer);let v=u.skills[j],list=!v?[e]:v.support?BR.allies(a,u,v):BR.targets(a,u,e,v.t);if(v&&!v.support&&!list.includes(e))e=list[0]
a.mv={h:1,i:u.i,v,name:v?.name||'โจมตีปกติ',to:v?.support?'ทีมเรา':list.length>1?'ศัตรู '+list.length+' ตัว':e?monsters[e.i]:''};ui(a,heroName(u.i)+' · '+(v?.name||'โจมตี'))
if(v){await (a.nm&&u.i<15&&cutOn()?cutIn(a,u,v,j):skillCall(a,u,v.name,v.color));if(!live(a))return}
if(a.nm&&SM.ok(u.i)){let [hn,hp]=hitPlan(u.i),N=v?skillHits(u,j,v):hn,sum=0,foes=()=>a.foes.reduce((x,f)=>x+f.hp,0),ult=v&&u.acts[j]==='Ultimate';u.done=true;if(v)u.cd[j]=v.cd
await motionNM(a,u,e,j,N,q=>{let was=foes(),fin=q===N-1,P=panX(e.x)
if(v?.support){cast(a,u,list,v);return}
if(v)cast(a,u,list,v,{k:q,n:N});else{if(!e.hp){if(fin)BR.drones(a,u,null);return}cast(a,u,list,null,{k:q,n:N},hp)}
if(was===foes()&&!fin)return
sfxPlay(fin?(ult?'ult_hit':N>1||v?'hit_heavy':'hit_light'):'hit_light',{vol:fin?1:.85,gap:0,rate:fin?1:1+q*.07,pan:P})
sum+=was-foes();if(fin&&N>1&&sum>0)a.fx.push({u:e,text:'',color:'',type:'',combo:{n:N,sum:Math.round(sum)},at:performance.now()+90})})
if(!live(a))return}
else{await motion(a,u,e,j,-1,list);if(!live(a))return
tone(2);u.done=true;if(v)u.cd[j]=v.cd
if(v){sfxPlay('cast',{vol:.8});let N=v.support?1:v.e.hits||1;for(let q=0;q<N;q++){cast(a,u,list,v,{k:q,n:N},1,(q-(N-1)/2)*38);if(q<N-1)await wait(150);if(!live(a))return}}
else{let [hn,hp]=hitPlan(u.i),snd=attackSound(normal29(u.i));for(let q=0;q<hn&&e.hp;q++){sfxPlay(snd,{vol:.85,gap:0,rate:1+q*.06});cast(a,u,list,null,{k:q,n:hn},hp,(q-(hn-1)/2)*38);if(hn>1&&q===hn-1)a.fx.push({u:e,text:hn+' HIT',color:'#ffe08a',type:'',dx:0,dy:56,big:1,at:performance.now()});if(q<hn-1)await wait(170);if(!live(a))return}
if(hn===1)sfxPlay('hit_heavy',{vol:.6,gap:0})}}
await wait(a.nm?120:380);if(!live(a))return
if(!a.foes.some(living)){finish(a,true);return}
if(!a.target.hp)a.target=a.foes.find(living)
let more=BR.after(a,u);if(more&&a.nm)await wait(260);if(!live(a))return
if(!a.team.some(ready)){
for(let f of a.foes.filter(living)){if(!living(f))continue
if(skip(a,f)){a.mv={i:f.i,name:'ข้ามเทิร์น'};ui(a,monsters[f.i]+' · ข้ามเทิร์น');await wait(540);if(!live(a))return;if(!a.foes.some(living)){finish(a,true);return}continue}
if(isC2(f.i)){await c2Turn(a,f);if(!live(a))return;if(!a.foes.some(living)){finish(a,true);return}if(!a.team.some(living)){finish(a,false);return}continue}
let h=BR.foeTarget(a,f)
let id=a.turn%(isBossI(f.i)?2:3)===0&&!BR.has(a,f,'seal')?trait(f.i):-1
a.mv={i:f.i,name:id<0?'โจมตี':moveset[f.i],to:heroName(h.i)};ui(a,monsters[f.i]+' · '+(id<0?'โจมตี':moveset[f.i])+' → '+heroName(h.i))
a.origin=null;if(id>=0){await skillCall(a,f,moveset[f.i]);if(!live(a))return}
let raw=multEl(beasts[f.i],affinity[h.i])*(h.incoming*(.38+.58*a.power)*(isBossI(f.i)?1.55:1)*(f.atk||1)*(id===0?1.55:1)+(id===2?h.full*.06:0))
// โมเดลใหม่โดน 3 จังหวะ แบ่งดาเมจเท่ากัน รวมเท่าการโจมตี 1 ครั้งเดิม · กระจกหรือปมผูกพันทำงานแล้วจังหวะที่เหลือไม่ลง
let over=false,hitOn=(k=0,N=1)=>{if(over||!living(h)||!living(f))return;let mir=BR.val(a,h,'mirror'),bond=BR.val(a,h,'bond'),dmg=BR.takeHit(a,f,h,mir?raw:raw/N);if(mir||bond&&!BR.val(a,h,'bond'))over=true;if(a.nm)sfxPlay(dmg?(k===N-1?'hit_heavy':'hit_light'):'block',{vol:.75,pan:panX(h.x),gap:0})}
// บอสบทที่ 1 ชุด V4: เทิร์นสกิลวนท่า สกิล 1 → สกิล 2 → ไม้ตาย (ดาเมจเท่าเดิม เปลี่ยนแค่ท่า)
let A=id>=0&&isBossI(f.i)&&MM.c2(f.i)?['Skill','Skill2','Ultimate'][(f.sk=(f.sk||0)+1)%3===0?2:(f.sk%3)-1]:'Attack'
if(MM.ok(f.i))await motionMon(a,f,h,hitOn,A);else{await motion(a,f,h,-1,id);if(live(a))hitOn()}
if(!live(a))return
if(!h.hp&&pas(h.i)===14&&!h.saved){h.saved=true;h.hp=Math.round(h.full*.25*passAmp(h.i));flash(a,h,'พลิกชะตา','#c7a1ff','revive')}
if(id===1&&BR.foeAfflict(a,f,h,'slow',55)){h.cd[0]+=4;flash(a,h,'CD +4 วิ','#f7c876','slow')}
if(id===2)BR.foeAfflict(a,f,h,'bleed',60)
if(id===3){f.guard=true;flash(a,f,'ป้องกัน','#80ddff','guard')}
if(id===4)BR.restore(a,f,f.full*.09)
if(!a.foes.some(living)){finish(a,true);return}
if(!a.team.some(living)){finish(a,false);return}}
if(!a.target.hp)a.target=a.foes.find(living);a.turn++;opening(a);a.team.forEach(h=>{h.done=false;if(h.stop&&living(h)){flash(a,h,h.stop==='freeze'?'แช่แข็ง':'สตัน',h.stop==='freeze'?'#9fe6ff':'#ffe08a',h.stop==='freeze'?'freeze':'stun');h.done=true;h.stop=null}})}
a.actor=more&&ready(u)?u:nextUp(a);a.pick=-1;a.busy=false;ui(a,guide(a));if(!auto)sfxPlay('turn',{vol:.8});bot(a)}

function finish(a,win){a.end=true;a.busy=false;if(a.raid?.rb!==undefined){if(a.paid)return;a.paid=true;let o=Raid.done(a,win);ui(a,o.msg);$('actions').innerHTML=o.html;return}if(a.raid)return award(a,win);let msg='พ่ายแพ้ · ลองปรับ Build หรือตีบวกแกนเวลา'
let info={title:fightInfo().id+'　'+fightInfo().name,id:fightInfo().id,name:fightInfo().name,gold:0,drops:{},seal:false,msg:''}
if(win){run++;window.Quest?.ev('win');window.Quest?.ev(['story','tower','mine'][m]);info.drops=lootDrops(a.foes.map(f=>f.i));msg='ชนะ! +'+reward()+' · '+Object.entries(info.drops).map(([k,c])=>dropNames[k-1]+' ×'+c).join(' · ')
if(n>done()&&prey<0){let tk=m===0?(n%30===0?2:n%10===0?1:n%5===0?0:-1):m===1&&boss()?0:-1;if(tk>=0){msg+=ticketGain(tk);info.ticket=tk}}
if(m===2){s.ore+=3+Math.floor(n/3);s.gem+=boss()?4:1}
else if(m===1&&boss()&&n>done()){msg+=' · รับตราดาราแล้ว';info.seal=true}
else{info.gold=rewardGold((100+n*20)*(m?2:d+1))}
if(m===0&&prey<0)info.ng=window.Gear?.drop(n,n>s.clear[lane()],d);info.exp=winExp(a.lv)*(m===0&&prey<0&&storyBoss(n)?(n%10===0?3:2):1);let before=s.team.map(i=>[i,heroLv(i),s.xp[i]||0]);info.ups=gainExp(s.team,info.exp);info.rows=before.map(([i,l0,x0])=>({i,l0,x0,l1:heroLv(i),x1:s.xp[i]||0}));msg+=' · EXP +'+info.exp+(info.ups.length?' · เลเวลอัป '+info.ups.join(', '):'')
let had=slotN();s.clear[lane()]=Math.max(done(),n);if(slotN()>had)slotOpen();save();sfxPlay('win');sfxDuck(2800,.3);if(info.ups.length)setTimeout(()=>sfxPlay('levelup'),2100)}else{sfxPlay('defeat');sfxDuck(2600,.25)}
$('stock').innerHTML=bag();ui(a,msg)
if(m===2&&(win||n>1)){
if(!win){loop=true;$('report').textContent='แพ้ · กลับไปฟาร์มซ้ำชั้น '+(n-1)}
setTimeout(()=>{if(!live(a))return;if(!win)n--;else if(!loop&&n<cap())n++;begin()},1800/speed);return}
$('actions').innerHTML=''
info.msg=msg.replace(/^ชนะ! /,'');setTimeout(()=>{if(r!==a||!$('war'))return;let go=()=>victory(win,info);if(win&&ch1()&&window.Story?.after(n,go))return;go()},1100)}
const vaults=[[7,2,8],[1,10,3,4],[15,6,16,17],[0,13,14],[5,9,11,12]]
let vault=3,grade=0,goal=0,previous=null
for(let [key,val] of Object.entries(s.relics))for(let rank=0;rank<=val;rank++)s.drops[key+'-'+rank]=1
const has=(id,q)=>!!s.drops[id+'-'+q]
const pieces=j=>Array.from({length:6},(_,k)=>recipes.findIndex(row=>row[0]===j)*6+k)
const progress=(j,q)=>pieces(j).filter(id=>has(id,q)).length
const difficulty=['ปกติ','ยาก','นรก']
function hunt(j=goal,q=grade){vault=vaults.findIndex(a=>a.includes(j));goal=j;grade=q;vaultPage()}
function vaultPage(v=vault){
vault=v;if(!vaults[v].includes(goal))goal=vaults[v][0]
let meta=frame().itemMeta,foe=20+v
show('ดันพิเศษ · สะพานนิรันดร์',`<div id=vault><div class=gateBanner style="background-image:url(assets/bg/bridge-gate.webp)"><div><span>ดันพิเศษ</span><b>สะพานนิรันดร์</b><small>ฮีโร่ 4 ตัวเดินหน้าเอง · มอนสเตอร์บุกเข้ามาปะทะ · บอสทุก 5 ระลอก</small></div></div><header>${button('‹ Adventure','hub()')}${button('กล่องสะพาน ×'+boxCount(),'boxes()','gold')}${picker()}</header>
<div class=guards>${vaults.map((list,i)=>`<button onclick="H.vaultPage(${i})" class="${i===v?'pick':''}"><canvas width=220 height=236></canvas><b>${monsters[20+i].split('·')[0]}</b><small>${list.map(j=>meta.sets[j]).join(' · ')}</small></button>`).join('')}</div>
<header><b>${monsters[foe]}　·　${moveset[foe]}</b><small>ทุก 2 รอบ · ${effects[trait(foe)]}</small></header>
<div class=row>${itemGrades.map((g,i)=>button(difficulty[i]+' · '+g,'hunt('+goal+','+i+')',grade===i?'gold':'')).join('')}</div>
<p>เลือกเซตเป้าหมาย · ชนะบอสรับ 1 ชิ้นจากช่องที่ยังขาดในระดับนี้</p>
<div class=row>${vaults[v].map(j=>button(meta.sets[j]+' '+progress(j,grade)+'/6','hunt('+j+','+grade+')',goal===j?'pick':'')).join('')}</div>
<div class=prizes>${pieces(goal).map((id,k)=>`<button title="${relicName(id)}" onclick="H.atelier(${id},${grade})">${gearImage(id)}${has(id,grade)?'✓ ':''}${meta.slot[k]}</button>`).join('')}</div>
<footer><span>2 ชิ้น · ${meta.stat[goal]} +${meta.bonus[goal]}%　<small>${progress(goal,grade)===6?'ครบแล้ว · บอสให้ผงดาวเพิ่ม':'เข้าฟรี · บอสทุก 5 ระลอก'}</small></span><span class=row><button onclick="bridgeFormation()">จัดทีม 4 ตัว</button><button class=gold onclick="runBridge()">เริ่มระลอก ${wave()} ▶</button></span></footer><p class=bridgeLine>${bridgeLine()}</p><div class=row>${bag()}${button('ผงดาว 10 → ผลึก 2','exchange()','',s.dust<10)}</div><small>มอนทั่วไปให้แร่และผงดาว · ระลอกคู่เพิ่มผลึก · ฟื้นเต็มทุกระลอก · บันทึกแยกตามบอสและระดับ · เดินอัตโนมัติเมื่อเปิดหน้าสู้ไว้</small><p>${s.lastGear?'ล่าสุด · '+s.lastGear:''}</p></div>`)
document.querySelectorAll('.guards canvas').forEach((c,i)=>{if(tiles[20+i])c.getContext('2d').drawImage(tiles[20+i],0,0,220,236)})}
const jewels=['อดีต','ปัจจุบัน','อนาคต'],hues=['#b9d6ee','#7dd7ff','#d599ff','#ffe085'],boxNames=['ทองแดง','เงิน','ม่วง','ทอง']
const boxAt=w=>[Math.ceil(w/20),w%20===0?3:w%5===0?2:w%2===0?1:0]
const boxCount=()=>Object.values(s.chests).reduce((a,b)=>a+b,0)
function stash(w){let [lv,g]=boxAt(w),key=lv+'-'+g;s.chests[key]=(s.chests[key]||0)+1;return 'กล่อง'+boxNames[g]+' Lv.'+lv}
function inside(l,g){return ['หินหลอม → แร่ตีบวก '+(l+2),'หินกลั่น → ผลึก '+l,'เลือกหินกาลเวลา 1 ก้อน + ผงดาว '+l,'หินนิรันดร์ 1 ก้อน + ผงดาว '+(l*3)][g]}
function openChest(key,i=0){if(!s.chests[key]||!Number.isInteger(i)||i<0||i>2)return
let [l,g]=key.split('-').map(Number)
if(g===0)s.ore+=l+2
if(g===1)s.gem+=l
if(g===2){s.clock[i]++;s.era=i;s.dust+=l}
if(g===3){s.eternal++;s.dust+=3*l}
if(!--s.chests[key])delete s.chests[key]
save();tone(1);boxes(inside(l,g)+(g===2?' · เปิดใช้หิน'+jewels[i]:''))}
function powerTime(i){return Math.min(5,s.clock[i])+(s.clock[i]?Math.min(5,s.eternal):0)}
function switchTime(i){if(!s.clock[i])return;s.era=i;save();boxes()}
function boxes(msg=''){
let next=wave(),lv=Math.ceil(next/20)
show('ห้องนาฬิกา · กล่องสะพาน',`<header>${button('‹ กลับสะพาน','vaultPage()')}${bag()}</header>
<p>ชนะ 1 ระลอก รับ 1 กล่อง · ตอนนี้ Lv.${lv} ช่วง ${20*lv-19}–${20*lv} · สะสม ${boxCount()} กล่อง</p>
<div class=chestGrid>${boxNames.map((name,g)=>`<article style="--c:${hues[g]}"><b>◆ ${name}</b><p>${['เลขคี่ที่ไม่ใช่บอส','เลขคู่ที่ไม่ใช่บอส','บอส 5 / 10 / 15','บอส 20'][g]}</p>${inside(lv,g)}</article>`).join('')}</div>
<h3>หินกาลเวลา · เลือกใช้ 1 สายเฉพาะบนสะพาน</h3>
<div class=clocks>${jewels.map((name,i)=>{let p=powerTime(i);return `<article><b>${name} · มี ${s.clock[i]} ก้อน</b><p>${['ต้นรอบ 2 ฟื้น HP ทีม '+(4+p)+'%','เริ่มระลอกด้วยโล่ '+(5+p)+'% HP','ตั้งแต่รอบ 3 ดาเมจโจมตีเพิ่ม '+(6+2*p)+'%'][i]}</p>${button(!s.clock[i]?'รอปลดล็อก':s.era===i?'กำลังใช้':'เลือกใช้','switchTime('+i+')',s.clock[i]&&s.era===i?'pick':'',!s.clock[i]||s.era===i)}</article>`}).join('')}</div>
<small>หินแต่ละสายเสริมได้ 5 ขั้น · หินนิรันดร์ ${s.eternal} ก้อน ช่วยเสริมทุกสายที่มีอีกสูงสุด 5 ขั้น · ค่าที่แสดงเมื่อยังไม่มีหินคือค่าพื้นฐานที่ยังไม่ทำงาน</small>
<h3>กล่องที่สะสมไว้</h3><strong>${msg}</strong>
${Object.entries(s.chests).map(([key,count])=>{let [l,g]=key.split('-').map(Number);return `<footer class=forge><span style="color:${hues[g]}">${boxNames[g]} Lv.${l} ×${count} · ${inside(l,g)}</span><div class=row>${(g===2?jewels:['เปิดกล่อง']).map((name,i)=>button(name,"openChest('"+key+"',"+i+")")).join('')}</div></footer>`}).join('')||'<p>ยังไม่มีกล่องค้างเปิด</p>'}`)}

const roadKey=()=>vault+'-'+grade, wave=()=>(s.road[roadKey()]||0)+1
function exchange(){if(s.dust<10)return;s.dust-=10;s.gem+=2;save();vaultPage()}
function challenge(){auto=true;travel()}
function travel(){runBridge()}
// One wave of the Eternal Bridge for the real-time battle: the party of 4 and the monsters with their power.
function bridgeSetup(at){
let w=Number.isInteger(at)&&at>=1&&at<=wave()?at:wave(),leader=w%5===0,mult=1+s.rank*.08
let ids=leader?[20+vault]:Array.from({length:2+w%3},(_,j)=>(vault*4+w*3+j)%20)
let raid={w,leader,ids,j:goal,q:grade,key:roadKey()},power=[.8,1.34,2.05][grade]+Math.min(1.5,Math.floor((w-1)/5)*.05);power*=foeK(Math.min(80,10+w))
let team=s.bridge.map((i,pos)=>{let k=frame().kit(i,s.builds[i]),hp=Math.round(k.hp*(1+.05*(s.rank+stars())))
let U=battler(i,k,mult);U.st.h=hp;return {...U,i,pos,hp,full:hp,base:Math.round(k.base*mult)}})
return {raid,power,team,era:s.clock[s.era]?s.era:-1,timePower:powerTime(s.era),title:'สะพานนิรันดร์ · '+difficulty[grade]+' · ระลอก '+w+' · '+(leader?'บอส':(5-w%5)+' ระลอกถึงบอส'),bag:bag(),syn:bSyn(s.bridge),tsk:s.bTeams[s.bTeam||0]?.skill||0}}
function setBridge(list){if(Array.isArray(list)&&list.length===Math.min(4,s.owned.length)&&new Set(list).size===4&&list.every(i=>s.owned.includes(i))){s.bridge=list.slice();save()}}
// ---------- Summon (หออัญเชิญ, from HOURFALL-Summon): 3 machines, one ticket colour each ----------
// แดง: Normal 95 / Rare 5 · เงิน: Normal 94 / Rare 5 / SR 1 · ทอง: Normal 93.99 / Rare 5 / SR 1 / SSR 0.01 (percent).
// Inside a grade, half the picks go to that machine's featured heroes. A hero already owned turns into a duplicate (ตัวซ้ำ) for star-ups.
const machines=[{name:'ตู้นาฬิกาทราย',sub:'ตั๋วแดง · Normal – Rare',bg:'red',feat:[0,3],rates:[['Rare',5],['Normal',95]],gem:15,title:'ผู้พิทักษ์เวลา',wishTier:'Rare',wishUp:1},
{name:'ตู้จันทราเงิน',sub:'ตั๋วเงิน · ถึง SR',bg:'silver',feat:[17,15],rates:[['SR',1],['Rare',5],['Normal',94]],gem:50,title:'อักขระแห่งจันทรา',wishTier:'SR',wishUp:.5},
{name:'ตู้ตะวันทอง',sub:'ตั๋วทอง · ถึง SSR',bg:'gold',feat:[23,20],rates:[['SSR',.01],['SR',1],['Rare',5],['Normal',93.99]],gem:120,title:'แสงแรกแห่งกาล',wishTier:'SSR',wishUp:.04}]
// พัก Normal: ส่วนแบ่งของ Normal ไปอยู่ที่ Rare
if(!NORMALS_ON)for(let M of machines){let p=M.rates.pop()[1],q=M.rates[M.rates.length-1];q[1]=+(q[1]+p).toFixed(4);M.sub=M.sub.replace('Normal – Rare','ฮีโร่ Rare')}
const baseG=NORMALS_ON?'Normal':'Rare'
const ticketNames=['ตั๋วแดง','ตั๋วเงิน','ตั๋วทอง'],tColor=['#ff6b5a','#cfd8ea','#ffd25c']
const ticketImg=(k,cls='tk')=>`<i class="${cls}" style="background-position:${k*50}% 0" role=img aria-label="${ticketNames[k]}"></i>`
const gradePool=g=>g==='Normal'?normalIds.slice():g==='Rare'?Array.from({length:15},(_,i)=>i):Array.from({length:15},(_,i)=>15+i).filter(i=>gg(i)===g)
const hasHero=i=>i>=15&&i<30?s.legendOwned.includes(i):s.owned.includes(i)
let smK=0,smLast=null
// Want list: the chosen hero gets wishUp % on top (taken from Normal), e.g. ตู้นาฬิกาทราย: Rare 5% + เลือกไว้ 1% → Normal 94%
const rateTable=k=>{let M=machines[k],w=s.wish?.[k]??-1,up=w>=0?M.wishUp:0;return {w,up,rates:M.rates.map(([g,p])=>[g,g===baseG?+(p-up).toFixed(4):p])}}
function rollOne(k){let {w,up,rates}=rateTable(k),M=machines[k],r=Math.random()*100,g=baseG;if(w>=0&&r<up)return w;r-=up;for(let [gr,p] of rates){if(r<p){g=gr;break}r-=p}
let pool=gradePool(g),feat=M.feat.filter(i=>gg(i)===g);return feat.length&&Math.random()<.5?feat[Math.floor(Math.random()*feat.length)]:pool[Math.floor(Math.random()*pool.length)]}
function giveHero(i){if(hasHero(i)){s.dupes[i]+=1;return false}
if(i>=15&&i<30){s.legendOwned.push(i);return true}
s.owned.push(i);if(!s.sm&&s.team.length<slotN())s.team.push(i);if(s.bridge.length<4&&!s.bridge.includes(i))s.bridge.push(i);return true}
function pull(k,times){times=times===10?10:1;if(s.tickets[k]<times)return summon(k,'need');s.tickets[k]-=times;s.pulls[k]+=times
let got=Array.from({length:times},()=>{let i=rollOne(k);return {i,isNew:giveHero(i)}});save();sfxDuck(2200);sfxPlay('summon');if(got.some(x=>gg(x.i)!==baseG))setTimeout(()=>sfxPlay('summon_rare'),1150);smLast={k,got};summon(k,'result')}
function setWish(k,i){s.wish[k]=i;save();tone(1);toast(i>=0?'Want List · '+gn(i)+' +'+machines[k].wishUp+'%':'ล้าง Want List แล้ว');summon(k)}
function buyTicket(k,times){let c=machines[k].gem*times;if(s.gem<c)return toast('ผลึกไม่พอ · ต้องใช้ '+c);s.gem-=c;s.tickets[k]+=times;save();sfxPlay('coin');toast('แลก '+ticketNames[k]+' ×'+times+' · ใช้ผลึก '+c);summon(k)}
function summon(k=smK,view){smK=Math.max(0,Math.min(2,k));let M=machines[smK],t=s.tickets[smK],g=M.feat[0]
let nav=machines.map((x,j)=>`<button class="${j===smK?'on':''}" onclick="H.summon(${j})">${ticketImg(j)}<span><b>${x.name}</b><small>${x.sub}</small></span><em>×${s.tickets[j]}</em>${s.tickets[j]?'<u class=dot></u>':''}</button>`).join('')
let feat=M.feat.map(i=>`<button class=feat onclick="H.summon(${smK},'hero:${i}')" title="ดูสกิล ${gn(i)}"><span class=pic>${pt(i)}</span><span><b style="color:${ranks[gg(i)]}">${gg(i)} · ธาตุ${enames[affinity[i]??0]}</b><strong>${gn(i)}</strong><small>${hasHero(i)?'มีแล้ว · ตัวซ้ำ '+s.dupes[i]:'ยังไม่มี'}</small></span></button>`).join('')
let RT=rateTable(smK),rates=(RT.w>=0?`<span class=wishRate style="--c:${ranks[M.wishTier]}"><b>♡ ${gn(RT.w)}</b>+${RT.up}%</span>`:'')+RT.rates.map(([gr,p])=>`<span style="--c:${ranks[gr]}"><b>${gr}</b>${p}%</span>`).join('')
let modal=''
if(view==='result'&&smLast){let one=smLast.got.length===1;modal=`<div class=smBox><article class="${smLast.got.some(x=>['SR','SSR'].includes(gg(x.i)))?'goldHit':smLast.got.some(x=>gg(x.i)==='Rare')?'blueHit':''}"><div class=top><b>ผลการอัญเชิญ · ${machines[smLast.k].name}</b><button onclick="H.summon(${smK})">ปิด ✕</button></div><div class="grid${one?' one':''}">${smLast.got.map(({i,isNew},q)=>`<button class="card g-${gg(i)}" style="--c:${ranks[gg(i)]};animation-delay:${q*.09}s" onclick="H.smHero(${i})">${pt(i)}<em>${gg(i)}</em>${isNew?'<u class=new>ใหม่!</u>':'<u>ตัวซ้ำ +1</u>'}<strong>${gn(i)}</strong></button>`).join('')}</div><div class=row><button onclick="H.summonPull(${smK},1)" ${s.tickets[smK]<1?'disabled':''}>สุ่มอีก 1 ครั้ง</button><button class=go onclick="H.summonPull(${smK},10)" ${s.tickets[smK]<10?'disabled':''}>สุ่มอีก 10 ครั้ง</button></div></article></div>`}
if(view==='need')modal=`<div class=smBox><article class=small><div class=top><b>${ticketNames[smK]}ไม่พอ</b><button onclick="H.summon(${smK})">ปิด ✕</button></div><p>มี ${ticketNames[smK]} ${t} ใบ · แลกด้วยผลึกได้ ใบละ ${M.gem} (มีผลึก ${s.gem})</p><p class=note>ได้ตั๋วฟรีจาก: มินิบอสเนื้อเรื่อง (ตั๋วแดง) · บอสด่าน 10, 20 (ตั๋วเงิน) · บอสด่าน 30 (ตั๋วทอง) ผ่านครั้งแรกทุกความยาก · ชั้นบอสหอคอย และบอสสะพานนิรันดร์ (ตั๋วแดง)</p><div class=row><button onclick="H.buyTicket(${smK},1)" ${s.gem<M.gem?'disabled':''}>แลก 1 ใบ · ผลึก ${M.gem}</button><button class=go onclick="H.buyTicket(${smK},10)" ${s.gem<M.gem*10?'disabled':''}>แลก 10 ใบ · ผลึก ${M.gem*10}</button></div></article></div>`
if(typeof view==='string'&&view.startsWith('hero:'))modal=smHeroBox(+view.slice(5),`H.summon(${smK})`)
if(view==='wish'){let ids=gradePool(M.wishTier),cur=RT.w;modal=`<div class=smBox onclick="if(event.target===this)H.summon(${smK})"><article><div class=top><b>♡ Want List · ${M.name}</b><button onclick="H.summon(${smK})">ปิด ✕</button></div><p class=note>เลือกฮีโร่ ${M.wishTier} 1 ตัว · ตัวที่เลือกได้โอกาสออกเพิ่ม <b>+${M.wishUp}%</b> (หักจาก ${baseG}) · เปลี่ยนได้ตลอด · แตะ ⓘ เพื่อดูสกิล</p><div class="grid wishGrid">${ids.map(i=>`<div class="card wish${i===cur?' on':''} g-${gg(i)}" style="--c:${ranks[gg(i)]}" role=button tabindex=0 onclick="H.setWish(${smK},${i})">${pt(i)}<em>${gg(i)}</em>${i===cur?'<u class=new>♡ เลือกอยู่</u>':hasHero(i)?'<u>มีแล้ว</u>':''}<strong>${gn(i)}</strong><button class=info onclick="event.stopPropagation();H.summon(${smK},'hero:${i}')" aria-label="ดูสกิล ${gn(i)}">i</button></div>`).join('')}</div><div class=row>${cur>=0?`<button onclick="H.setWish(${smK},-1)">ล้างที่เลือก</button>`:''}</div></article></div>`}
if(view==='rates')modal=`<div class=smBox><article class=small><div class=top><b>อัตราการอัญเชิญ</b><button onclick="H.summon(${smK})">ปิด ✕</button></div>${machines.map((x,j)=>{let T=rateTable(j);return `<h4>${x.name}</h4><div class=rates>${T.w>=0?`<span class=wishRate style="--c:${ranks[x.wishTier]}"><b>♡ ${gn(T.w)}</b>+${T.up}%</span>`:''}${T.rates.map(([gr,p])=>`<span style="--c:${ranks[gr]}"><b>${gr}</b>${p}%</span>`).join('')}</div><p class=note>Want List: เลือก ${x.wishTier} 1 ตัว ได้โอกาสเพิ่ม +${x.wishUp}% (หักจาก ${baseG})</p>`}).join('')}<p class=note>ในแต่ละระดับ ครึ่งหนึ่งของการสุ่มจะออกเป็นฮีโร่เด่นของตู้นั้น · ได้ตัวที่มีอยู่แล้วจะกลายเป็นตัวซ้ำไว้อัปดาว · ผ่านด่านไม่ได้ฮีโร่แล้ว ฮีโร่ใหม่มาจากการอัญเชิญเท่านั้น</p></article></div>`
cancelAnimationFrame(smAnim);shell('summon','หออัญเชิญ',`<div class=dial></div><img class=guide src="${artURL(g)}" alt="${gn(g)}"><div class=guideName>✧ ${gn(g).toUpperCase()} ✧</div><!--ui-->
<nav class=smList><b>✦ เลือกตู้อัญเชิญ</b>${nav}</nav>
<div class=smMain><div class=banner style="background-image:url(assets/summon/bg-${M.bg}.webp)"><img src="${artURL(M.feat[1])}" alt=""><img src="${artURL(M.feat[0])}" alt=""><div><small>✦ ${M.name} ✦</small>${M.title}</div></div>
<div class=detail><div class=row><b>ฮีโร่เด่น</b><span class=rates>${rates}</span><button class="wishBtn${RT.w>=0?' on':''}" onclick="H.summon(${smK},'wish')">${RT.w>=0?`<span class=wpic>${pt(RT.w)}</span>`:'♡'} Want List${RT.w>=0?' · '+gn(RT.w):''}</button><button class=link onclick="H.summon(${smK},'rates')">อัตราทั้งหมด ›</button></div><div class=pair>${feat}</div></div></div>
<div class=smFoot><div class=have>${ticketImg(smK)}<span><b>${ticketNames[smK]} ×${t}</b><small>ผลึก ${s.gem} · แลก ${M.gem} / ใบ <button class=link onclick="H.summon(${smK},'need')">แลกตั๋ว ›</button></small></span></div><button class=pullBtn onclick="H.summonPull(${smK},1)">${ticketImg(smK)}<span>อัญเชิญ 1 ครั้ง<small>${ticketNames[smK]} ×1</small></span></button><button class="go pullBtn" onclick="H.summonPull(${smK},10)"><span class=tks>${ticketImg(smK)}${ticketImg(smK)}${ticketImg(smK)}</span><span>✧ อัญเชิญ 10 ครั้ง<small>${ticketNames[smK]} ×10</small></span></button></div>${modal}`,'home()','hero')}
// Hero viewer inside หออัญเชิญ: skills + the battle sprite playing its moves (ยืน/เดิน/วิ่ง/โจมตี/สกิล/ไม้ตาย), no page change.
let smAnim=0,smMode=0
const smRole=i=>rareLike(i)?frame().heroRole(i):legends[i-15][2]
function smHeroBox(i,close){let el=enames[affinity[i]??0],own=hasHero(i)
setTimeout(()=>smMotion(i,0),0)
return `<div class=smBox onclick="if(event.target===this)${close}"><article class=smHero><div class=top><b>${gn(i)} <small style="color:${ranks[gg(i)]}">${gg(i)}</small></b><button onclick="${close}">ปิด ✕</button></div><div class=body><div class=stagebox><canvas width=600 height=360></canvas><div class=moves><button onclick="H.smStep(-1)" aria-label="ท่าก่อน">❮</button><b class=mv>ยืน</b><button onclick="H.smStep(1)" aria-label="ท่าถัดไป">❯</button></div></div><div class=info><div class=meta><span style="color:${ranks[gg(i)]}">${gg(i)}</span> · ${smRole(i)} · ธาตุ${el} · ${own?'<em class=own>มีแล้ว · ตัวซ้ำ '+s.dupes[i]+'</em>':'<em>ยังไม่มี</em>'}</div><div class=sk>${heroSkills(i)}</div></div></div></article></div>`}
function smHero(i){let box=document.querySelector('#hfp .smBox');if(!box)return;let back=box.cloneNode(true);box.outerHTML=smHeroBox(i,`H.smBack()`);smHero.back=back}
function smBack(){cancelAnimationFrame(smAnim);let b=smHero.back,cur=document.querySelector('#hfp .smBox');if(b&&cur){cur.replaceWith(b);smHero.back=null}else summon(smK)}
function smStep(d){smMotion(smMotion.i,(smMode+d+6)%6)}
function smMotion(i,mode){cancelAnimationFrame(smAnim);smMotion.i=i;let c=document.querySelector('#hfp .smHero canvas');if(!c)return
let g=c.getContext('2d'),cap=document.querySelector('#hfp .smHero .mv'),M=typeof ssrMotion!=='undefined'?ssrMotion[i]:null,rare=i<15,keys=['idle','walk','run','attack','skill','ultimate'],names=['ยืน','เดิน','วิ่ง','โจมตี','สกิล','ไม้ตาย']
let count=M?.noUlt?5:6;smMode=Math.min(mode,count-1);let start=0
const R=[[0,6,8,3],[6,8,10,2],[14,8,12,2],[22,11,14,1],[34,15,14,1],[50,24,16,1]]
const X=260,Y=320
const tick=now=>{if(!c.isConnected)return;if(!start)start=now;let el=(now-start)/1000,clip,f,len,n,s0,fps,loops
if(rare){[s0,n,fps,loops]=R[smMode]}else if(M){[s0,n,fps]=M.clips[keys[smMode]];loops=smMode<3?3:1}else return
len=n/fps*loops;if(el>=len+(smMode>=3?.5:0)){smMode=(smMode+1)%count;start=now;el=0;if(rare)[s0,n,fps,loops]=R[smMode];else{[s0,n,fps]=M.clips[keys[smMode]];loops=smMode<3?3:1}}
let k=smMode<3?Math.floor(el*fps)%n:Math.min(n-1,Math.floor(el*fps));f=s0+k
g.clearRect(0,0,600,360);g.imageSmoothingEnabled=false
g.fillStyle='rgba(255,214,134,.18)';g.beginPath();g.ellipse(X,Y+4,70,16,0,0,Math.PI*2);g.fill()
if(rare){let t=Math.min(1,el*fps/n),S=3.1;try{if(smMode>=3)retroFX(g,i,smMode-1,t,X,Y,X+250,Y-60,.42*S/1.2,false,false)}catch(e){}
bodyFrame29(g,i,f,X,Y,S);try{if(smMode>=3)retroFX(g,i,smMode-1,t,X,Y,X+250,Y-60,.42*S/1.2,false,true)}catch(e){}}
else if(M.body.naturalWidth){let S=4.2,[ox,dy]=M.offsets[f]||[0,0],[ax,ay]=M.anchor,sx=f%10,sy=Math.floor(f/10)
g.drawImage(M.body,sx*64,sy*64,64,64,Math.round(X+(ox-ax)*S),Math.round(Y+(dy-ay)*S),64*S,64*S)
if(smMode>=3&&M.fx.naturalWidth)g.drawImage(M.fx,sx*304,sy*192,304,192,X-M.fxAnchor[0]*S,Y-M.fxAnchor[1]*S,304*S,192*S)}
if(cap&&cap.textContent!==names[smMode])cap.textContent=names[smMode]
smAnim=requestAnimationFrame(tick)}
smAnim=requestAnimationFrame(tick)}
// Free tickets for first clears (story mini boss / boss, tower boss floors) and bridge boss waves
function ticketGain(k,c=1){s.tickets[k]+=c;return ' · '+ticketNames[k]+' +'+c}
// ---------- Eternal Bridge team page (จัดทีม 4 ตัว): presets, recommended team, team buffs, team skill, gear, auto settings ----------
// Team buffs (Synergy) by the roles in the bridge team. Applied in the real-time bridge battle (js/bridge.js).
const bSynList=[{name:'โจมตี',need:['โจมตี'],text:'ดาเมจทั้งทีม +10%',ico:'stats-atk'},{name:'ป้องกัน',need:['แทงก์'],text:'รับดาเมจ −10%',ico:'stats-def'},{name:'ฟื้นฟู',need:['ฮีล','ซัพพอร์ต'],text:'ฮีลและโล่ +8%',ico:'stats-hp'},{name:'ร่ายไว',need:['จอมเวท'],text:'คูลดาวน์สกิล −8%',ico:'stats-matk'},{name:'ครบสาย',need:null,text:'HP ทั้งทีม +5% (มีครบ 4 สายด้านซ้าย)',ico:'stats-crit'}]
function bSyn(ids){let r=ids.map(i=>frame().heroRole(i)),has=x=>x.need.some(n=>r.includes(n)),on=bSynList.map(x=>x.need?has(x):bSynList.slice(0,4).every(has))
return {on,dmg:on[0]?1.1:1,taken:on[1]?.9:1,heal:on[2]?1.08:1,cd:on[3]?.92:1,hp:on[4]?1.05:1}}
// Team skills: one per preset, charges during the bridge battle and fires on its own (or by button when auto is off).
const bSkills=[{name:'วงแหวนเยียวยา',text:'ฟื้น HP ทั้งทีม 20% ของ HP สูงสุด',need:24,ico:'roles-healer'},{name:'โล่กาลเวลา',text:'ให้โล่ทั้งทีม 18% ของ HP สูงสุด',need:22,ico:'roles-tank'},{name:'เข็มเร่ง',text:'ทั้งทีมโจมตีเร็วขึ้นและแรงขึ้น 25% นาน 8 วินาที',need:30,ico:'resources-energy'}]
const bRoles=[['ทั้งหมด',null,''],['โจมตี',['โจมตี'],'roles-attack'],['ป้องกัน',['แทงก์'],'roles-tank'],['เวท',['จอมเวท'],'roles-mage'],['สนับสนุน',['ฮีล','ซัพพอร์ต'],'roles-healer']]
const bSorts=[['power','พลังสูงสุด'],['stars','ดาวสูงสุด'],['grade','ระดับฮีโร่'],['name','ชื่อ']]
const bGrades=['ทั้งหมด','Rare',...(NORMALS_ON?['Normal']:[])]
let bSel=0,bRole=0,bSort='power',bGrade=0,bCols=4
const bSvg={pen:'<svg viewBox="0 0 24 24"><path d="M4 20l1-5L16 4l4 4L9 19z" fill="currentColor"/></svg>',funnel:'<svg viewBox="0 0 24 24"><path d="M3 4h18l-7 8v7l-4 2v-9z" fill="currentColor"/></svg>',grid:'<svg viewBox="0 0 24 24"><path d="M3 3h5v5H3zM10 3h5v5h-5zM17 3h4v5h-4zM3 10h5v5H3zM10 10h5v5h-5zM17 10h4v5h-4zM3 17h5v4H3zM10 17h5v4h-5zM17 17h4v4h-4z" fill="currentColor"/></svg>',swap:'<svg viewBox="0 0 24 24"><path d="M4 8h13l-3-3M20 16H7l3 3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',cycle:'<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 0 1-14 5M4 12a8 8 0 0 1 14-5M18 3v4h-4M6 21v-4h4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'}
const bPower=i=>window.heroPower?.(i)||0
const bStars=n=>`<span class=bStar>${[1,2,3,4,5].map(k=>`<i class="${n>=5+k?'hi':n>=k?'on':''}">★</i>`).join('')}</span>`
const bRoleIco=i=>icn('roles-'+(roleKeys[frame().heroRole(i)]||'attack'))
function bteam(k=bSel){bSel=Math.max(0,Math.min(k,s.bridge.length-1))
let g={wave:wave(),grade},syn=bSyn(s.bridge),sk=bSkills[s.bTeams[s.bTeam].skill],total=s.bridge.reduce((a,i)=>a+bPower(i),0)
let list=playableIds.filter(i=>s.owned.includes(i)).filter(i=>!bRoles[bRole][1]||bRoles[bRole][1].includes(frame().heroRole(i))).filter(i=>!bGrade||people[i].grade===bGrades[bGrade])
let key={power:i=>-bPower(i),stars:i=>-s.stars[i]*1e6-bPower(i),grade:i=>(people[i].grade==='Rare'?0:1)*1e7-bPower(i),name:i=>0}[bSort]
list.sort((a,b)=>bSort==='name'?heroName(a).localeCompare(heroName(b)):key(a)-key(b))
let cards=list.map(i=>{let at=s.bridge.indexOf(i);return `<button class="bCard ${people[i].grade==='Rare'?'rare':'normal'}${at>=0?' in':''}" data-member="${i}" onclick="H.bPut(${i})" title="${heroName(i)} · ${frame().heroRole(i)}${at>=0?' · อยู่ในทีม ('+bridgeSlots[at]+')':''}" style="--rk:${ranks[gg(i)]}">${pt(i)}<em class=gr>${gg(i)}</em>${at>=0?'<em class=tick>✓</em>':stamp(affinity[i]??0,14)}<span class=foot><b class=nm>${heroName(i)}</b><span class=info><span class=role>${bRoleIco(i)}</span><b class=pw>⚔${bPower(i).toLocaleString('en-US')}</b></span>${bStars(s.stars[i])}</span></button>`}).join('')||'<p class=none>ไม่มีฮีโร่ในหมวดนี้</p>'
let slots=s.bridge.map((i,k)=>`<div class="bSlot${k===bSel?' sel':''}" data-index="${k}" data-member="${i}" onclick="H.bteam(${k})">${k===0?'<span class=crown>♛ หัวทีม</span>':''}<span class=pos>${bridgeSlots[k]}</span><i class=ring></i><span class=sprite>${heroWalk(i)}</span><button class=swap onclick="event.stopPropagation();H.bteam(${k})" aria-label="เปลี่ยนตัว${bridgeSlots[k]}">${bSvg.swap}</button><div class=plate><span class=role>${bRoleIco(i)}</span><b>⚔ ${bPower(i).toLocaleString('en-US')}</b>${bStars(s.stars[i])}</div><b class=name>${heroName(i)}</b></div>`).join('')
let chips=bSynList.map((x,q)=>`<span class="chip${syn.on[q]?' on':''}" title="${x.name} · ${x.text}${syn.on[q]?'':' · ยังไม่ทำงาน'}">${icn(x.ico)}<b>${x.name}</b><em>${x.text.replace(/ \(.*\)/,'')}</em></span>`).join('')
shell('bteam','สะพานนิรันดร์',`<!--ui--><div class=bHead><div class=ribbon><i class=lic></i><b>จัดทีม – สะพานนิรันดร์</b><button class=help onclick="H.bHelp()" aria-label="วิธีเล่น">?</button></div><small>เลือกฮีโร่ ${s.bridge.length} ตัว เพื่อท้าทายสะพานนิรันดร์ · ระลอก ${g.wave} · ${difficulty[g.grade]}</small></div>
<aside class=bPick><nav class=roleTabs>${bRoles.map(([t,,ic],q)=>`<button class="${q===bRole?'on':''}" onclick="H.bFilter('role',${q})">${ic?icn(ic):''}${t}</button>`).join('')}</nav><div class="bGrid c${bCols}">${cards}</div>
<footer>${NORMALS_ON?`<button onclick="H.bFilter('grade')">${bSvg.funnel}${bGrade?bGrades[bGrade]:'กรอง'}</button>`:''}<label class=sort><select onchange="H.bFilter('sort',this.value)" aria-label="เรียงลำดับ">${bSorts.map(([v,t])=>`<option value=${v} ${v===bSort?'selected':''}>${t}</option>`).join('')}</select></label><button class=sq onclick="H.bFilter('cols')" aria-label="เปลี่ยนขนาดช่อง">${bSvg.grid}</button></footer></aside>
<div class=bMain><div class=bTabs>${s.bTeams.map((t,q)=>`<button class="${q===s.bTeam?'on':''}" onclick="${q===s.bTeam?'H.bRename()':'H.bTeamGo('+q+')'}" title="${q===s.bTeam?'แตะเพื่อเปลี่ยนชื่อทีม':'ใช้ '+t.name}">${t.name}${q===s.bTeam?bSvg.pen:''}</button>`).join('')}${s.bTeams.length<5?`<button class=add onclick="H.bTeamAdd()" aria-label="เพิ่มทีม">+</button>`:''}<button class=rec onclick="H.bRecommend()"><span>♛</span>แนะนำทีม</button></div>
<div class=bStage>${slots}</div>
<div class=bStats><div class=bPower><small>พลังทีมรวม</small><b><i class=lic></i>${total.toLocaleString('en-US')}</b></div><div class=bSyn><div class=top><b>${icn('resources-star')}บัฟทีม (Synergy)</b><button onclick="H.bHelp('syn')" aria-label="บัฟทีมทำงานอย่างไร">i</button></div><div class=chips>${chips}</div></div></div>
<footer class=bFoot><button onclick="H.bSkillPick()">${icn(sk.ico)}<span><b>สกิลทีม</b><small>${sk.name}</small></span></button><button onclick="H.bGear()">${icn('slots-armor')}<span><b>อุปกรณ์แนะนำ</b><small>สวมของดีสุดทั้งทีม</small></span></button><button onclick="H.bAuto()">${bSvg.cycle}<span><b>ตั้งค่าอัตโนมัติ</b><small>${bridgeMode==='farm'?'ฟาร์มวนชั้นเดิม':bridgeMode==='next'?'ไปชั้นถัดไป':'จบแล้วกลับ Lobby'}</small></span></button><button class=go onclick="runBridge()">เริ่มท้าทาย ▶</button></footer></div><div class=bModalBox></div>`,'H.vaultPage()','bridge')
bDrag()}
function bPut(i){if(!s.owned.includes(i))return;let t=s.bridge.slice(),old=t.indexOf(i);if(old===bSel)return bteam();if(old>=0)t[old]=t[bSel];t[bSel]=i;s.bridge=t;save();sfxPlay('equip');bteam(old>=0?bSel:Math.min(t.length-1,bSel+1))}
function bFilter(kind,v){if(kind==='role')bRole=v;if(kind==='grade')bGrade=(bGrade+1)%bGrades.length;if(kind==='sort')bSort=v;if(kind==='cols')bCols=bCols===4?5:4;bteam()}
function bTeamGo(q){if(!s.bTeams[q])return;save();s.bTeam=q;let t=s.bTeams[q].team.filter(i=>s.owned.includes(i));for(let i of [...s.bridge,...s.owned])if(t.length<s.bridge.length&&!t.includes(i))t.push(i);s.bridge=t;save();bteam(0);toast('ใช้ '+s.bTeams[q].name)}
function bTeamAdd(){if(s.bTeams.length>=5)return;save();s.bTeams.push({name:'ทีม '+(s.bTeams.length+1),team:s.bridge.slice(),skill:s.bTeams[s.bTeam].skill});s.bTeam=s.bTeams.length-1;save();bteam(0);toast('เพิ่ม '+s.bTeams[s.bTeam].name+' · คัดลอกจากทีมเดิม')}
function bRename(){let t=s.bTeams[s.bTeam],n=prompt('ชื่อทีม (ไม่เกิน 12 ตัวอักษร)',t.name);if(n==null)return;n=n.trim().slice(0,12);if(!n)return;t.name=n;save();bteam()}
// แนะนำทีม: front = sturdiest tank, then keep one healer/support at the back, fill the rest by power (ranged heroes behind).
function bRecommend(){let own=playableIds.filter(i=>s.owned.includes(i)),r=i=>frame().heroRole(i),by=a=>a.slice().sort((x,y)=>bPower(y)-bPower(x)),n=s.bridge.length
let best=list=>by(own.filter(i=>list.includes(r(i))))[0],pick=[]
for(let need of [['แทงก์'],['ฮีล','ซัพพอร์ต'],['โจมตี'],['จอมเวท']]){let i=best(need);if(i!=null&&pick.length<n)pick.push(i)}
for(let i of by(own))if(pick.length<n&&!pick.includes(i))pick.push(i)
let rank=i=>r(i)==='แทงก์'?0:['ฮีล','ซัพพอร์ต'].includes(r(i))?3:meleeKeys.includes(normal29(i))?1:2
let t=pick.sort((x,y)=>rank(x)-rank(y)||bPower(y)-bPower(x));if(t.length<n)return
s.bridge=t;save();tone(3);bteam(0);toast('จัดทีมแนะนำแล้ว · บัฟ '+bSynList.filter((x,q)=>bSyn(t).on[q]).map(x=>x.name).join(' · '))}
function bModal(title,html){let box=document.querySelector('#hfp .bModalBox');if(!box)return;box.innerHTML=`<div class=bModal onclick="if(event.target===this)this.remove()"><div class=card><div class=top><b>${title}</b><button onclick="this.closest('.bModal').remove()" aria-label="ปิด">✕</button></div>${html}</div></div>`;if(matchMedia('(max-aspect-ratio:1/1)').matches)box.querySelector('.card').scrollIntoView({block:'center'})}
function bSkillPick(){let cur=s.bTeams[s.bTeam].skill;bModal('สกิลทีม · '+s.bTeams[s.bTeam].name,`<p class=note>เลือก 1 สกิล ชาร์จระหว่างต่อสู้ (เริ่มที่ครึ่งหลอด) แล้วใช้เองเมื่อถึงจังหวะ · ปิดใช้อัตโนมัติได้ใน "ตั้งค่าอัตโนมัติ"</p><div class=opts>${bSkills.map((k,q)=>`<button class="${q===cur?'on':''}" onclick="H.bSkillSet(${q})">${icn(k.ico)}<span><b>${k.name}</b><small>${k.text} · ชาร์จ ${k.need} วิ</small></span>${q===cur?'<em>✓ ใช้อยู่</em>':''}</button>`).join('')}</div>`)}
function bSkillSet(q){s.bTeams[s.bTeam].skill=q;save();bteam();toast('สกิลทีม · '+bSkills[q].name)}
function bGear(){if(window.Gear){let n=Gear.bestTeam(s.bridge);sfxPlay('equip');toast(n?'สวมอุปกรณ์ที่เหมาะที่สุดให้ทีมสะพาน '+n+' ชิ้น':'ทีมสะพานสวมชิ้นที่เหมาะที่สุดอยู่แล้ว');return}let f=frame(),rows=s.bridge.map(i=>{let relics=[0,1,2,3,4,5].flatMap(k=>H.availableGear(k)),p=f.planEquip(i,s.builds[i],-1,true,relics),n=p.picks.filter(x=>x.change).length,d=p.diff.map((v,q)=>v?`<span class="${v<0?'neg':''}">${p.stat[q]} ${v>0?'+':''}${v}</span>`:'').filter(Boolean).slice(0,4).join('');return {i,n,d}}),any=rows.some(r=>r.n)
bModal('อุปกรณ์แนะนำ · ทั้งทีม',`<p class=note>เลือกชิ้นที่ค่าดีที่สุดตามบทบาทของแต่ละตัว จากกระเป๋าและของบอสที่มี (Build ที่ใช้อยู่)</p><div class=gearRows>${rows.map(r=>`<div class="gr${r.n?'':' same'}"><span class=pic>${pt(r.i)}</span><span><b>${heroName(r.i)}</b><small>${r.n?'เปลี่ยน '+r.n+' ชิ้น':'ใส่ของดีสุดอยู่แล้ว'}</small></span><span class=diff>${r.d}</span></div>`).join('')}</div><div class=row><button onclick="H.openHero(${s.bridge[bSel]},'H.bteam(${bSel})')">ปรับเองทีละตัว</button><button class=go onclick="H.bGearApply()" ${any?'':'disabled'}>${any?'สวมทั้งทีม':'ใส่ครบแล้ว'}</button></div>`)}
function bGearApply(){let f=frame(),n=0;for(let i of s.bridge){let relics=[0,1,2,3,4,5].flatMap(k=>H.availableGear(k)),p=f.planEquip(i,s.builds[i],-1,true,relics);if(p.picks.some(x=>x.change))n+=f.applyEquip(i,s.builds[i],p)}sfxPlay('equip');bteam();toast(n?'สวมใหม่ '+n+' ชิ้น · พลังทีมอัปเดตแล้ว':'ไม่มีชิ้นที่ดีกว่า')}
function bAuto(){let mode=bridgeMode,auto=uxPrefs.bridgeTsk!==false
bModal('ตั้งค่าอัตโนมัติ',`<h4>เมื่อจบระลอก</h4><div class=opts3>${[['','กลับ Lobby'],['farm','ฟาร์มวนชั้นเดิม'],['next','ไปชั้นถัดไป']].map(([v,t])=>`<button class="${mode===v?'on':''}" onclick="setBridgeMode('${v}');H.bAuto();H.bRefreshFoot()">${t}</button>`).join('')}</div><h4>ความเร็ว</h4><div class=opts3>${[1,2].map(v=>`<button class="${bridgeSpeed===v?'on':''}" onclick="bridgeSpeed=${v};uxPrefs.bridgeSpeed=${v};savePrefs();H.bAuto()">×${v}</button>`).join('')}</div><h4>สกิลทีม</h4><div class=opts3><button class="${auto?'on':''}" onclick="uxPrefs.bridgeTsk=true;savePrefs();H.bAuto()">ใช้เองอัตโนมัติ</button><button class="${auto?'':'on'}" onclick="uxPrefs.bridgeTsk=false;savePrefs();H.bAuto()">กดเองในฉากต่อสู้</button></div>`)}
function bRefreshFoot(){let el=document.querySelector('#hfp .bFoot button:nth-child(3) small');if(el)el.textContent=bridgeMode==='farm'?'ฟาร์มวนชั้นเดิม':bridgeMode==='next'?'ไปชั้นถัดไป':'จบแล้วกลับ Lobby'}
function bHelp(w){bModal(w==='syn'?'บัฟทีม (Synergy)':'จัดทีมสะพานนิรันดร์',(w==='syn'?'':`<p class=note>ทีมสะพานมี ${s.bridge.length} ตัว เดินเรียงจาก หน้า → หลัง · ตัวหน้า (หัวทีม) รับดาเมจก่อน ตัวหลังยิงระยะไกลได้ปลอดภัยกว่า · มีได้สูงสุด 5 ทีม แตะชื่อทีมที่ใช้อยู่เพื่อเปลี่ยนชื่อ</p>`)+`<div class=synList>${bSynList.map(x=>`<div>${icn(x.ico)}<b>${x.name}</b><span>${x.need?'มีสาย '+x.need.join('/')+' อย่างน้อย 1 ตัว':'มีครบ 4 สายด้านบน'} → ${x.text.replace(/ \(.*\)/,'')}</span></div>`).join('')}</div>`)}
function bDrag(){let root=document.querySelector('#hfp.p-bteam');if(!root||root.dataset.drag)return;root.dataset.drag=1;let drag=null
const at=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('#hfp .bSlot')
const stop=()=>{if(!drag)return;drag.target?.classList.remove('over');drag.ghost?.remove();drag=null}
root.addEventListener('pointerdown',e=>{let src=e.target.closest('[data-member]');if(!src||e.target.closest('.swap')||e.button!==0||!e.isPrimary)return;drag={id:+src.dataset.member,x:e.clientX,y:e.clientY,p:e.pointerId}})
root.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.p)return
if(!drag.ghost){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;drag.ghost=document.createElement('div');drag.ghost.className='moving';drag.ghost.innerHTML=heroWalk(drag.id);root.append(drag.ghost);hsp()}
let r=root.getBoundingClientRect();drag.ghost.style.left=e.clientX-r.left+'px';drag.ghost.style.top=e.clientY-r.top+'px';drag.target?.classList.remove('over');drag.target=at(e);drag.target?.classList.add('over')})
root.addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.p)return;let d=drag,t=d.ghost&&at(e);stop();if(!t)return;e.preventDefault();root.addEventListener('click',x=>{x.stopPropagation();x.preventDefault()},{capture:true,once:true});bSel=+t.dataset.index;bPut(d.id)})
root.addEventListener('pointercancel',stop)}
// Rewards for one Eternal Bridge wave (used by the real-time bridge in bridge.js).
function raidSpoils(raid,win){
let {j,q,w,leader,key}=raid,id,msg='แพ้ · เก็บของที่ได้ก่อนหน้าไว้ ลองใหม่ที่ระลอก '+w
if(win){window.Quest?.ev('win');let gx=winExp(Math.min(80,10+w))*(leader?3:1),ups=gainExp(s.bridge,gx);let tkMsg=leader&&w>(s.road[key]||0)?ticketGain(0):'';
let ore=2+q+(leader?4:0),gem=leader?2:w%2===0?1:0,dust=leader?3:1
s.ore+=ore;s.gem+=gem;s.dust+=dust;s.road[key]=Math.max(s.road[key]||0,w)
msg='ผ่าน '+w+' · แร่ +'+ore+' · ผลึก +'+gem+' · ผงดาว +'+dust
msg+=' · EXP +'+gx+(ups.length?' · เลเวลอัป '+ups.join(', '):'')+tkMsg+' · '+stash(w)
if(window.Gear){let o=Gear.data().ore,a=1+q+(leader?2:0),b=leader?1+q:w%4===0?1:0,c=leader&&(q>0||Math.random()<.3)?1:0;o[0]+=a;o[1]+=b;o[2]+=c;msg+=' · แร่ตีบวก เล็ก +'+a+(b?' กลาง +'+b:'')+(c?' ใหญ่ +'+c:'')}
if(leader)tone(3)
save()}
return {msg,id}}
function award(a,win){
if(a.paid)return;a.paid=true
let {q}=a.raid,{msg,id}=raidSpoils(a.raid,win)
ui(a,msg);$('stock').innerHTML=bag()
$('actions').innerHTML=button('กลับวิหาร','vaultPage()')+(id!==undefined?button('ดูของที่ดรอป','atelier('+id+','+q+')','gold'):'')+button(win?'เดินต่อ':'สู้ใหม่','travel()')
if(win&&auto)setTimeout(()=>{if(live(a)&&auto)travel()},leader?4300:1200/speed)}

let rid=0,quality=0,wearer=s.team[0]
function atelier(id=rid,r=quality,hero=wearer,msg=''){
rid=id;quality=r;wearer=hero
let row=Math.floor(id/6),[j,col,who]=recipes[row],f=frame(),meta=f.itemMeta,t=recipe(id,r),b=s.builds[hero],{old,qty,diff}=f.compareRelic(hero,b,t)
let have=has(id,r),wearing=old?.art===id&&old.r===r
let image=gearImage
let cells=recipes.map(([key,color],y)=>Math.floor(y/6)!==Math.floor(row/6)?'':`<div style="--ink:${color}" class="lineup ${y===row?'chosen':''}"><span>${meta.sets[key]}<small>${meta.stat[key]} +${meta.bonus[key]}%</small></span>${meta.slot.map((slot,x)=>{let q=y*6+x;return `<button title="${relicName(q)}" aria-pressed="${id===q}" onclick="H.atelier(${q})">${image(q)}${has(q,r)?'<i>✓</i>':''}</button>`}).join('')}</div>`).join('')
show('ไอเทม  ·  คลังดันพิเศษ',`<div id=atelier style="--ink:${col}"><header><b>เหรียญ ${coins.toLocaleString('en-US')}　·　แร่ ${s.ore}　·　ผลึก ${s.gem}</b><div class=row><button onclick="H.map(2)">เหมือง</button><button onclick="H.hunt(${j},${r})">สะพานนิรันดร์</button></div></header>
<div class=bench><section><div class=row>${[0,1,2].map(z=>button("ชุด "+(z+1),"atelier("+z*36+")",Math.floor(id/36)===z?"pick":"")).join("")}</div><div class="lineup types"><span>เซต 2 ชิ้น</span>${meta.slot.map(x=>'<small>'+x+'</small>').join('')}</div>${cells}<p>✓ ${itemGrades[r]} ที่มีแล้ว ${recipes.reduce((sum,x)=>sum+progress(x[0],r),0)}/108</p></section>
<article><div class="relicTop">${image(id)}<div><small>${meta.slot[t.k]}　/　${meta.sets[j]}</small><h2>${relicName(id)}</h2>เหมาะกับ ${who}</div></div>
<div class=row>${itemGrades.map((v,q)=>button(v,'atelier('+id+','+q+')',q===r?'pick':'')).join('')}</div>
<div class=mods>${t.v.map(([key,v])=>'<b>'+meta.stat[key]+' +'+v+'%</b>').join('')}</div>
<p>ทุก 2 ชิ้นให้ ${meta.stat[j]} +${meta.bonus[j]}% · หลังใส่ ${qty}/6 ชิ้น</p>
<div class=row><select aria-label="ฮีโร่ที่จะสวมใส่" onchange="H.atelier(${id},${r},+this.value)">${s.owned.map(i=>'<option value='+i+(i===hero?' selected':'')+'>'+heroName(i)+'</option>').join('')}</select><b>Build ${b?'B':'A'}</b><button onclick="openBuild(2,${hero})">ดูชุด</button></div>
<p>แทนที่ ${old?(Number.isInteger(old.art)?relicName(old.art):meta.sets[old.j])+' · '+itemGrades[old.r]:'ช่องว่าง'}</p>
<div class=compareStats>${diff.map(v=>'<span style="color:'+(v.includes('+')?'#82efbf':'#ff9c92')+'">'+v+'</span>').join('　')||'ค่าสถานะเท่าเดิม'}</div>
<p>${have?'ปลดล็อกแล้ว · ใช้ได้ทุก Build':'ดรอปจาก '+monsters[20+vaults.findIndex(v=>v.includes(j))]+' · '+difficulty[r]}</p>
<button id=makeGear class=gold onclick="${have?'H.makeGear()':'H.hunt('+j+','+r+')'}" ${wearing?'disabled':''}>${wearing?'กำลังสวมใส่':have?'สวมใส่':'ไปล่าบอส'}</button>
<strong role=status>${msg}</strong></article></div>
<small>เฉพาะบอสบนสะพานนิรันดร์ · เลือกเซตก่อนเดินทาง · สวมซ้ำข้าม Build ได้จากหน้านี้</small></div>`)
}
function makeGear(){
if(!$('makeGear')||$('makeGear').disabled||!has(rid,quality))return
frame().wearRelic(wearer,s.builds[wearer],recipe(rid,quality));tone(3);atelier(rid,quality,wearer,'✓ '+heroName(wearer)+' สวมใส่แล้ว')}

const stoneValue=[1,2,4],rerollCost=[1,2,3]
function inv(){return {stock:{...s.stock},ore:s.ore,gem:s.gem,dust:s.dust,stones:s.stones,clock:s.clock.slice(),eternal:s.eternal,era:s.era,chests:{...s.chests},
 drops:Object.keys(s.drops).filter(k=>s.drops[k]).map(k=>k.split('-').map(Number)),owned:s.owned.slice(),team:s.team.slice(),builds:s.builds.slice(),stoneValue,rerollCost}}
function takeDrop(id,q){if(!has(id,q))return 0;delete s.drops[id+'-'+q];delete s.rolls[id+'-'+q];for(let [key,val] of Object.entries(s.relics))if(key==String(id)&&val>=q)delete s.relics[key]
 s.stones+=stoneValue[q];save();return stoneValue[q]}
function spendStones(n){if(!Number.isInteger(n)||n<0||s.stones<n)return false;s.stones-=n;save();return true}
function addStones(n){s.stones+=n;save()}
function setRoll(id,q,subs){if(!has(id,q))return false;s.rolls[id+'-'+q]=subs;save();return true}
function codexDeck(i){let k=frame().kit(i,s.builds[i]),mult=1+s.rank*.08,z=s.stars[i],now=deck(i,k,mult),grow=(1+10*.04)/amp(i)
 return {z,rank:s.rank,skills:now.map(v=>({...v,pic:skImg(v,64),word:skWord[skKind(v)]+(v.rest?' · เฉพาะสะพาน':''),rateNow:v.r,rateMax:Math.round(v.r*grow),amountMax:Math.round(v.amount*grow)})),
 passive:{name:pages[i][2],now:passive(i).split(' · ').slice(1).join(' · '),max:pages[i][3].replace(/(\d+)%/g,(x,n)=>+(n*(pas(i)===8&&n==50?1:1.2)).toFixed(2)+'%')},owned:s.owned.includes(i)}}
function uxState(){return {tickets:(s.tickets||[0,0,0]).reduce((a,v)=>a+v,0),clear:s.clear.slice(),road:Math.max(0,...Object.values(s.road).map(Number).filter(Number.isFinite)),chests:Object.values(s.chests).reduce((a,v)=>a+v,0),
 stars:s.stars.slice(),dupes:s.dupes.slice(),costs:costs.slice(),team:s.team.slice(),rank:s.rank,builds:s.builds.slice()}}
// Start a campaign stage directly (used by the lobby's "next goal" button).
function play(mode,level,stage){map(mode,level,stage);start()}
return {bossCard(k){const q=CH3.M[k-CH3.BASE],o=document.createElement('div');o.id='bossCard';o.setAttribute('role','dialog');o.setAttribute('aria-label','การ์ดบอส '+q[0]);o.innerHTML=`<figure><img src="${CH3.CARD[k]}" alt="${q[0]}"><figcaption><b>${q[0]}</b><small>${q[1]}</small><ul>${[7,8,9].map((j,i)=>`<li><i>${['สกิล','สกิล','ท่าใหญ่'][i]}</i>${q[j]}</li>`).join('')}</ul></figcaption><button aria-label="ปิดการ์ด">✕</button></figure>`;const off=()=>{o.remove();removeEventListener('keydown',key,true)},key=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();off()}};o.onclick=e=>{if(!e.target.closest('figure')||e.target.closest('button'))off()};addEventListener('keydown',key,true);document.querySelector('#hfp').append(o);o.querySelector('button').focus();sfxPlay('boss_roar',{vol:.5})},raidBegin:x=>{m=0;prey=-1;begin(x)},raidPower:()=>teamPower?.(),starBox,cutToggle,teamRole,teamScroll,teamPlans,teamHelp,storyNow(){let q=storyStages[Math.min(storyStages.length-1,s.clear[0])];return q?q.id+'  '+q.name:''},resultPlay,resultInfo,_roll:rollOne,setWish,smHero,smBack,smStep,summon,summonPull:pull,buyTicket,lvUp,heroLv,bteam,bPut,bFilter,bTeamGo,bTeamAdd,bRename,bRecommend,bSkillPick,bSkillSet,bGear,bGearApply,bAuto,bRefreshFoot,bHelp,bSyn,bSkills,needsStarter:()=>!s.starter,st:()=>s,ctxOff:lobbyCtx,newbie,formOpen,heroRole:i=>frame().heroRole(i),
newGame(){if(s.starter)return;s.starter=true;s.prog=1;s.tickets=[10,0,0];s.owned=[0];s.team=[0];s.form=0;s.slots=[0];s.bridge=[0];s.focus=0;s.sm=true;s.presets?.forEach(p=>{p.team=[0];p.slots=[]});save()},
// ฮีโร่จากเนื้อเรื่อง: ตัวใหม่เริ่มที่เลเวลสูงสุดของทีม · มีอยู่แล้วได้ตัวซ้ำ 1
join(i){s.got=s.got||{};if(s.got[i])return 'again';s.got[i]=1;if(s.owned.includes(i)){s.dupes[i]++;save();return 'dupe'}
s.lv[i]=Math.max(1,s.lv[i]||1,s.clear[0]>=150?Math.floor(s.team.reduce((t,k)=>t+heroLv(k),0)/s.team.length)-3:1);s.owned.push(i);if(s.bridge.length<4)s.bridge.push(i);save();return 'new'}/* เพื่อนจากเนื้อเรื่องเริ่ม Lv.1 */,chooseStarter:i=>{if(!starterIds.includes(i)||s.starter)return;s.owned=[i];s.team=[i];s.slots=[];s.bridge=[i];s.focus=i;s.presets?.forEach(p=>{p.team=[i];p.slots=[]});s.starter=true;s.lv[i]=Math.max(s.lv[i],...(s.benchNormals||[]).map(q=>s.lv[q]||1));save()},uxState,play,bridgeSetup,raidSpoils,setBridge,bridgeTeam:()=>s.bridge.slice(),bridgeGoal:()=>({vault,goal,grade,wave:wave()}),inv,takeDrop,spendStones,addStones,setRoll,rolled:(id,q)=>s.rolls[id+'-'+q]||null,codexDeck,save,buildFor:i=>s.builds[i],skillName:(i,j)=>pages[i][j].split(' ')[0],starAt:i=>s.stars[i],availableGear(k){return recipes.flatMap((row,y)=>[2,1,0].filter(q=>has(y*6+k,q)).map(q=>recipe(y*6+k,q)))},chooseSet(i,j){s.builds[i]=j;save()},profile(i){let b=s.builds[i],k=frame().kit(i,b);return {b,z:s.stars[i],pos:s.team.indexOf(i),moves:[...deck(i,k,1+s.rank*.08).map(v=>[v.name,v.note+' · CD '+v.cd+' วิ']),[pages[i][2],passive(i).split(' · ').slice(1).join(' · ')]]}},currentTeam:()=>s.team.slice(),arrange:j=>{lobbyCtx();syncSlots();let h=s.team[j];party(h==null?0:s.slots.indexOf(h));fromMap="city"},boxes,openChest,switchTime,vaultPage,hunt,challenge,travel,exchange,atelier,makeGear,party,archive,arcMotion,unteam,preset,resetTeam,hero,openHero,encHero,encList,encPt:pt,wear,starUp,focusHero,heroBuild,soon,icn,swap,select,tap,setForm,oreName:q=>oreRecipes[q]?.[0]||'แร่',dropName:n=>dropNames[n-1]||'',icoOre:q=>icoOre(q),icoDrop:n=>icoDrop(n),hub,book,smelt,craftOre,huntGo,rail,bridge:bridgePage,storyPick,start,choose,pickSkill,use,pause,resume,leave,fullscreen,accept:()=>fromMap==='city'?home():fromMap==='vault'?vaultPage():fromMap?map(m,d,n):hub(),buildAt:z=>{s.builds[s.team[pos]]=z;save();party(pos)},edit:()=>openBuild(2,s.team[pos]),tiles,monsters,mobArt,moveset,effects,trait,hub,map,book,act,start,up,slot:i=>{b=i;frame().kit(selected,b)},back:()=>map(m,d,n),next:()=>{n++;start()},forge:()=>map(2),repeat:()=>{loop=!loop;map(m,d,n)},mode:el=>{loop=!loop;el.textContent=loop?'↻ ซ้ำชั้นเดิม':'↑ ไต่ชั้น'},fast:el=>{speed=speed%3+1;uxPrefs.speed=speed;savePrefs();el.textContent='×'+speed},toggle:el=>{if(r.end)return;auto=!auto;if(!r.raid&&m!==2){uxPrefs.auto=auto;savePrefs()}el.setAttribute('aria-pressed',auto);ui(r,guide(r));bot(r)}}
})()

window.H=H
