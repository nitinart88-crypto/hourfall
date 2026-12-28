// Hero data, legend previews, quests, shadow duel, lobby buttons.
let pics=people.map((p,i)=>{let a=new Image;a.src=artwork[i];return a})
const ranks={Normal:'#becbd9',Rare:'#76ceff',SR:'#d3a2ff',SSR:'#ffce66',UR:'#ff8899'}
function gradeBadge(i){const g=people[i].grade;return '<span class="hfGrade" style="display:inline-block;font:bold 11px/16px system-ui;letter-spacing:.5px;color:'+ranks[g]+';background:#0b1a2d;border:1px solid currentColor;padding:0 6px;border-radius:5px">'+g+'</span> '+emblem(affinity[i])}
const legends=[
['Lark','บุรุษไปรษณีย์แห่งวายุ','โจมตี','ATK','หลัง','ส่งจดหมายข้ามเกาะลอยฟ้า แม้ปลายทางจะเลือนหายไปจากแผนที่','จดหมายย้อนลม','โจมตี 155% แล้วสะท้อนไปยังศัตรูอีกตัว 80%',2,'ส่งด่วนเหนือเมฆ','โจมตี 210% มีโอกาส 65% ลดเกราะ 2 รอบ',3,'ตามกระแส','เมื่อเพื่อนทำให้ศัตรูเกราะแตก โจมตีเสริม 60% ได้ 1 ครั้งต่อรอบ'],
['Brig','นายสถานีขบวนสุดท้าย','แทงก์','ATK','หน้า','ยืนเฝ้าชานชาลานาฬิกาที่รถไฟจะมาถึงเพียงปีละครั้ง','กำแพงหัวรถจักร','ให้โล่แนวหน้า 13% ของ HP สูงสุดของ Brig นาน 2 รอบ',3,'ระฆังหยุดรถ','โจมตี 160% มีโอกาสสตัน 45% ข้าม 1 เทิร์น',3,'ตั๋วเที่ยวกลับ','ครั้งแรกที่โล่ของ Brig แตก ฟื้น HP ตัวเอง 15%'],
['Yura','ช่างเขียนอักขระหิมะ','จอมเวท','MATK','หลัง','หมึกของเธอทำให้วินาทีสุดท้ายก่อนฤดูหนาวกลายเป็นน้ำแข็ง','หมึกเหมันต์','โจมตี 180% มีโอกาสแช่แข็ง 40% ข้าม 1 เทิร์น',3,'ภาพเขียนหิมะ','โจมตีหมู่ 110% และเพิ่มอีก 50% ต่อเป้าหมายที่ถูกแช่แข็ง',3,'หมึกไม่แห้ง','เมื่อแช่แข็งสำเร็จ ได้โล่ 100% MATK นาน 2 รอบ'],
['Miel','ผู้ดูแลรังผึ้งอำพัน','ฮีล','MATK','หลัง','เลี้ยงผึ้งที่เก็บละอองเวลาไว้ในน้ำผึ้งเพื่อรักษานักเดินทาง','น้ำผึ้งหยดแรก','ฮีลเพื่อนที่มีสัดส่วน HP ต่ำสุด 260% และล้างพิษ',2,'เทศกาลดอกไม้','ฮีลทั้งทีม 120% ทันที และอีก 45% ต้นรอบถัดไป',4,'รังอุ่น','เมื่อฮีลเกิน HP เปลี่ยนส่วนเกินครึ่งหนึ่งเป็นโล่ 1 รอบ สูงสุด 10% HP ผู้รับ'],
['Nero','นักเชิดเงาโรงละครร้าง','ซัพพอร์ต','MATK','หลัง','ตามหาหุ่นตัวสุดท้ายที่ยังจดจำชื่อจริงของเขาได้','สายใยลวงตา','โจมตี 125% มีโอกาส 70% ลดพลังโจมตีเป้าหมาย 20% นาน 2 รอบ',2,'เวทีสลับเงา','ให้เพื่อนที่มีสัดส่วน HP ต่ำสุดหลบการโจมตีเดี่ยวครั้งถัดไปใน 2 รอบ',4,'เสียงปรบมือ','เมื่อเพื่อนหลบจากเวทีสลับเงา โจมตีผู้โจมตีกลับ 110%'],
['Solen','ผู้ถือดวงอาทิตย์ดวงสุดท้าย','โจมตี','ATK','หน้า','แบกแสงอาทิตย์ข้ามทวีปเพื่อให้เมืองที่ไร้รุ่งเช้าได้เห็นแสงอีกครั้ง','หมัดอรุณ','โจมตี 190% มีโอกาสเผาไหม้ 70% สร้างดาเมจ 55% ต่อรอบ 2 รอบ',2,'สุริยะดับเงา','โจมตีหมู่ 125% ศัตรูที่กำลังไหม้รับเพิ่ม 65%',4,'แสงแรก','ครั้งแรกที่โจมตีศัตรูติดไฟในแต่ละรอบ ฟื้น 6% ของ HP สูงสุดตนเอง'],
['Thalya','ราชินีมหาสมุทรนิรันดร์','แทงก์','MATK','หน้า','สาบานจะปกป้องนครใต้ทะเลที่ถูกคลื่นเวลาหยุดไว้','ปราการไข่มุก','ให้โล่ทั้งทีม 10% ของ HP สูงสุดของ Thalya นาน 2 รอบ',4,'คลื่นรับเคราะห์','รับดาเมจแทนแนวหลัง 35% เป็นเวลา 2 รอบ ลดส่วนที่รับแทนลง 25%',4,'มุกคืนแสง','เมื่อโล่ไข่มุกแตก ฮีลผู้ถือ 85% MATK ได้ 1 ครั้งต่อคนต่อโล่'],
['Eiden','นักดาราศาสตร์ผู้ลบดาว','จอมเวท','MATK','หลัง','ทุกครั้งที่ลบดาวจากแผนที่ เขาจะเห็นอนาคตอีกหนึ่งเส้นทาง','ตราวงโคจร','โจมตี 170% ประทับตราดาว 2 รอบให้เป้าหมาย 1 ตัว',2,'ฟ้าถล่ม','โจมตีหมู่ 130% ระเบิดตราดาวเพิ่ม 130% แล้วลบตรา',4,'ดาวบริวาร','เมื่อเพื่อนโจมตีเป้าหมายมีตรา ยิงดาวเสริม 45% สูงสุด 2 ครั้งต่อรอบ'],
['Amara','นักพิณผู้ปลุกอรุณ','ฮีล','MATK','หลัง','เก็บเสียงเพลงของเพื่อนร่วมทางไว้ในสายพิณแต่ละเส้น','ท่วงทำนองแรก','ฮีลทั้งทีม 150% และล้างพิษหรือไฟ 1 อย่างต่อคน',3,'บทเพลงหวนคืน','คืนชีพเพื่อนคนล่าสุดที่ล้มด้วย HP 25% ใช้ครั้งเดียว หากไม่มีคนล้มจะฮีลผู้บาดเจ็บหนักสุด 280% โดยเก็บสิทธิ์คืนชีพไว้',5,'เสียงสะท้อน','เมื่อเพื่อนล้มครั้งแรกในศึก ให้โล่ 100% MATK แก่เพื่อนที่เหลือ 1 รอบ'],
['Zereth','อัศวินคราสไร้บัลลังก์','ซัพพอร์ต','ATK','หน้า','ละทิ้งมงกุฎเพื่อผนึกเงาคราสไว้ในเกราะของตน','สุริยคราส','โจมตีหมู่ 95% มีโอกาสลดเกราะ 50% ต่อเป้าหมาย นาน 2 รอบ',4,'คำสัตย์จันทราดับ','โจมตี 195% ลบโล่ 1 ชั้นก่อนโจมตี และมีโอกาสสตัน 35% ข้าม 1 เทิร์น',3,'วงแหวนแตก','เมื่อศัตรูเกราะแตกถูกเพื่อนโจมตี ให้โล่ผู้โจมตี 65% ATK นาน 1 รอบ สูงสุด 2 ครั้งต่อรอบ']]
legends.push(
['Kessa','นางรำจันทร์คู่','โจมตี','ATK','หน้า','เธอรำตามจังหวะนาฬิกาเมืองท่า เพื่อส่งสัญญาณลับให้เรือที่หลงเวลา','พัดจันทร์แรม','โจมตีเป้าหมายเดียว 2 ครั้ง ครั้งละ 85% สะสมจังหวะรำ 1 ขั้น',2,'ราตรีเพ็ญ','โจมตี 195% แล้วใช้จังหวะรำทั้งหมด เพิ่มดาเมจ 45% ATK ต่อขั้น',3,'ก้าวรับลม','เมื่อเพื่อนโจมตีติดคริครั้งแรกของรอบ ได้จังหวะรำ 1 ขั้น สะสมได้สูงสุด 3 ขั้น'],
['Doran','ผู้เฝ้าสมอใต้สมุทร','แทงก์','ATK','หน้า','เขาเดินอยู่บนพื้นทะเลเพื่อตามหาสมอที่ตรึงเมืองลอยฟ้าไว้กับโลก','ทิ้งสมอ','โจมตี 150% มีโอกาส 65% ยั่วยุ 1 รอบ บังคับให้การโจมตีเดี่ยวเล็ง Doran',2,'ผนึกแรงดัน','ลดดาเมจที่ตนได้รับ 35% และสะท้อน 20% ของดาเมจที่เสียจริงนาน 2 รอบ ไม่สะท้อนดาเมจต่อเนื่อง',4,'ถังอากาศสำรอง','ครั้งแรกที่ HP เหลือต่ำกว่า 40% และยังยืนอยู่ ฟื้น 18% ของ HP สูงสุดและล้างไฟกับพิษ'],
['Vela','นักปรุงยาแห่งป่าเรืองแสง','จอมเวท','MATK','หลัง','เธอเพาะเห็ดจากเศษนาทีที่ผู้คนลืมทิ้งไว้ในป่า','ละอองมรกต','โจมตีหมู่ 90% มีโอกาส 55% ต่อเป้าหมายให้ติดพิษ 2 รอบ รอบละ 45% MATK',3,'กลั่นพิษ','โจมตีเดี่ยว 165% หากเป้าหมายติดพิษ ให้พิษทำงานทันทีอีก 1 ครั้งโดยไม่ลดระยะเวลา',2,'สปอร์หลงฤดู','เมื่อศัตรูติดพิษล้ม มีโอกาส 60% ส่งพิษ 1 รอบไปยังศัตรูที่ยังไม่ติดพิษ 1 ตัว สูงสุด 1 ครั้งต่อรอบ'],
['Ravi','แพทย์แห่งทรายย้อนกาล','ฮีล','MATK','หลัง','นาฬิกาทรายของเขาเก็บความทรงจำของร่างกายก่อนบาดเจ็บได้เพียงหนึ่งรอบ','ทรายคืนชีพจร','ฮีลเพื่อนที่มีสัดส่วน HP ต่ำสุด 180% แล้วฟื้นเพิ่ม 25% ของ HP ที่เสียในรอบก่อน สูงสุดอีก 100% MATK',2,'ม่านโอเอซิส','ฟื้น HP ทั้งทีม 85% เมื่อเริ่มรอบ นาน 2 รอบ และเพิ่มต้านสถานะ 15 จุดเปอร์เซ็นต์ระหว่างนั้น',4,'เม็ดทรายสุดท้าย','เมื่อฮีลเพื่อนที่มี HP ต่ำกว่า 30% จะเพิ่มพลังฮีลให้คนนั้น 30% ได้ 1 ครั้งต่อรอบ'],
['Chime','มือกลองขบวนดาวตก','ซัพพอร์ต','ATK','หลัง','เธอตีกลองนำขบวนกลับบ้านในคืนที่ดาวบนฟ้าหยุดเคลื่อน','จังหวะเปิดขบวน','เพิ่มโอกาสคริให้ทั้งทีม 12 จุดเปอร์เซ็นต์ นาน 2 รอบ',3,'เร่งทำนอง','โจมตีเดี่ยว 135% และลดคูลดาวน์สกิลที่ต้องรอนานที่สุดของเพื่อน 1 ท่าลง 1 รอบ ยกเว้นตัวเอง',4,'เสียงกลองประสาน','เมื่อเพื่อนโจมตีติดคริครบ 3 ครั้ง ยิงคลื่นเสียงใส่ศัตรูทั้งหมด 55% แล้วเริ่มนับใหม่ ทำงานได้ 1 ครั้งต่อรอบ'])
const gradeOf=i=>i>=5&&i<10?'SSR':'SR'
// SR/SSR portraits (HD cut-outs from Hourfall-SR-HD / Hourfall-SSR-HD), by legends index
const legendHD=legends.map(v=>{let im=new Image;im.src='assets/legends/art-'+v[0].toLowerCase()+'.webp?v=20261215';return im})
function legendArt(i,c){let im=legendHD[i],g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);if(!im?.naturalWidth)return
let k=Math.min(c.width/im.width,c.height/im.height);g.drawImage(im,(c.width-im.width*k)/2,c.height-im.height*k,im.width*k,im.height*k)}
function previewHero(i){
let [name,title,role,stat,row,story,t1,d1,c1,t2,d2,c2,t3,d3]=legends[i],grade=gradeOf(i)
$('legends').innerHTML=`<div class=legend style="--gem:${ranks[grade]}"><small>HOURFALL　/　${grade}　 •　 ตัวอย่างการออกแบบ ยังลงทีมไม่ได้</small><div class=portraits>${legends.map((v,j)=>gradeOf(j)===grade?`<button aria-pressed="${i===j}" onclick="previewHero(${j})"><canvas width=120 height=132 data-art=${j}></canvas>${v[0]}</button>`:'').join('')}</div><div class=legendBody><div><canvas width=380 height=480 data-art=${i}></canvas><h2>${name}</h2>${title}<p>${story}</p></div><section>${elementInfo(i+15)}<b>${grade}　·　${role}　·　${stat}　·　แนว${row}</b>${[[t1,d1,c1],[t2,d2,c2],[t3,d3]].map(([t,d,c],j)=>`<article><span style="float:left">${spell(i+15,j,51)}</span><small>${c?'กดใช้ '+(j+1)+'　·　CD '+c+' รอบ':'✦ ติดตัว'}</small><br><b>${t}</b><p>${d}</p></article>`).join('')}</section></div><small>ตัวเลขเป็นค่าตั้งต้นก่อนอัปดาวและคำนวณต้านสถานะ เปอร์เซ็นต์พลังอิง ${stat} เว้นแต่ระบุค่าอื่น</small></div>`
let paint=()=>document.querySelectorAll('[data-art]').forEach(c=>legendArt(+c.dataset.art,c));paint();legendHD.forEach(im=>{if(!im.complete)im.addEventListener('load',paint,{once:true})})}

function gradeBar(){return '<nav id=gradeBar>'+['ทั้งหมด',...Object.keys(ranks)].map((g,i)=>'<button aria-pressed="'+(!i)+'" style="--ink:'+(ranks[g]||'#ffe6ae')+'" onclick="filterHeroes('+i+')">'+g+' '+(i===3?'10 · พรีวิว':i===4?'5 · พรีวิว':people.filter(p=>!i||p.grade===g).length)+'</button>').join('')+'</nav><div id=legends></div><p id=noGrade hidden></p>'}
function filterHeroes(j){let g=Object.keys(ranks)[j-1],count=0
document.querySelectorAll('#gradeBar button').forEach((b,i)=>b.setAttribute('aria-pressed',i===j))
document.querySelectorAll('#bodyPanel .list button').forEach((b,i)=>{b.hidden=!!j&&people[i].grade!==g;if(!b.hidden)count++})
$('legends').innerHTML='';if(j===3||j===4){previewHero(j===3?10:5);count=5}$('noGrade').hidden=count>0;$('noGrade').textContent='ยังไม่มีฮีโร่เกรด '+g}
function peopleList(kind){if(kind==='hero')return H.archive();let title={hero:'Heroes · เลือกตัวละคร',story:'Guild · บทเพลงนักเดินทาง',quest:'Adventure · เลือกผู้ท้าชิง'}[kind];pop('list',title,'<p>'+({hero:'กดเพื่อจัดสกิลและอุปกรณ์',story:'เลือกคนที่อยากฟังเรื่องราว • เมื่อเลือกเพลงประจำเมือง จะสลับไปฟังดาวนำทาง',quest:'ดวล 1 ต่อ 1 กับเงาแห่งเวลา • ชนะรับสูงสุด 500 เหรียญ · รวมด่าน 1,200/วัน'}[kind])+'</p>'+(kind==='hero'?gradeBar()+rules():rules())+'<div class=list>'+people.map((q,i)=>'<button'+(q.grade==='Normal'&&!NORMALS_ON?' hidden':'')+' onclick="'+({hero:'openBuild(0,'+i+')',story:'story('+i+')',quest:'fight('+i+',frame().activeSlot())'}[kind])+'"><canvas width=64 height=64></canvas><span>'+heroName(i)+'<br>'+gradeBadge(i)+'</span>'+(heroesDone.includes(i)?' ✓':'')+'</button>').join('')+'</div>');document.querySelectorAll('.list canvas').forEach((c,i)=>{if(!pics[i])return;let fn=()=>c.getContext('2d').drawImage(pics[i],32,50,64,64,0,0,64,64);if(pics[i].naturalWidth)fn();else pics[i].onload=fn})}
function story(i){lyrics()}
function quest(){pop('quests','Quests · ผู้พิชิตเงาเวลา','<h3>ชนะด้วยตัวละครต่างกัน '+heroesDone.length+' / 15</h3><p>ชนะด้วยตัวละคร 3 คน รับเพิ่ม 1,500 เหรียญ</p><button '+(heroesDone.length<3||teamDone?'disabled':'')+' onclick="teamDone=true;coins+=1500;persist();quest()">'+(teamDone?'รับแล้ว':'รับรางวัล')+'</button> <button onclick="peopleList(\'quest\')">เลือกผู้ท้าชิง</button>')}
function mail(){pop('mail','จดหมายจากลูมิ','<div class=ltr><p>เมืองลอยฟ้าได้ยินเสียงนาฬิกาอีกครั้ง ลองแตะวงแหวนกลางเมืองดูสิ เงาของพวกเรารออยู่ที่นั่น</p><i>ลูมิ</i></div><button '+(claimed?'disabled':'')+' onclick="claimed=true;coins+=1000;persist();mail()">'+(claimed?'รับแล้ว':'รับ 1,000 เหรียญ')+'</button>')}
function shop(){pop('shop','พิโก · จุดแลกวัตถุดิบ','<div class=stl><div class=aw>พิโก · จุดแลกวัตถุดิบ</div><div class=gs><button class=gd onclick="H.vaultPage()"><img src="'+itemArt(110)+'" alt=""><b>ดันพิเศษ</b></button><button class=gd onclick="H.atelier()"><img src="'+itemArt(4)+'" alt=""><b>ดูอุปกรณ์</b></button><p>อุปกรณ์ดรอปจากบอสสะพานเท่านั้น · เปิดวิหารเพื่อแลกผงดาวเป็นผลึก</p></div></div>')}
function fight(i,b){selected=i;let kit=frame().kit(i,b),enemy=(i+5)%15
match={i,enemy,b,kit,hp:kit.hp,foe:1350,turn:1,cd:[0,0,0],done:false,busy:false};pop('fight','เงาแห่งเวลา · '+heroName(i),'');battleUI(isNormal(i)?'เลือกท่าโจมตี':'เลือกท่าโจมตี • ใช้ท่าไม้ตายได้ตั้งแต่เทิร์น 3')}
function battleUI(log){let m=match,{i,enemy,kit}=m
bodyPanel.innerHTML=matchup(affinity[i],affinity[enemy])+'<div id=hp><div>'+heroName(i)+' '+m.hp+'/'+kit.hp+'<meter max="'+kit.hp+'" value="'+m.hp+'"></meter></div><div class=right>Shadow '+heroName(enemy)+' '+m.foe+'/1350<meter max=1350 value="'+m.foe+'"></meter></div></div><canvas id=arena width=280 height=116></canvas><p>เทิร์น '+m.turn+' · Build '+(m.b?'B':'A')+' · '+log+'</p><div class=row>'+(m.done?'<button onclick="fight('+i+','+m.b+')">เล่นอีกครั้ง</button><button onclick="peopleList(\'quest\')">เปลี่ยนตัว</button>':'<button onclick="act(-1)">โจมตี</button>'+kit.list.map((v,j)=>'<button '+(m.cd[j]?'disabled':'')+' onclick="act('+j+')">'+(i<15?skPic(i,v.slot,37):spell(i,v.slot,37,true))+v.name+' '+(m.cd[j]?'⌛'+m.cd[j]:v.amount)+'</button>').join('')+(isNormal(i)?'':'<button class=gold '+(m.turn<3||m.used?'disabled':'')+' onclick="act(3)">'+spell(i,2,37)+people[i].title+'</button>'))+'</div><p><small>ด่านทดลองใช้ค่าพลังจาก Build · คิดผลดาเมจ ฮีล และโล่แบบย่อ ไม่มีสถานะต่อเนื่อง</small></p><div class=row><button onclick="openBuild(0)">จัด Build</button><button onclick="fight('+i+','+(1-m.b)+')">เริ่มใหม่ด้วย Build '+(m.b?'A':'B')+'</button></div>'
paint(m,0,0)}
function paint(m,f,e,move){
 let c=$('arena');if(!c)return;let g=c.getContext('2d');g.clearRect(0,0,280,116);g.imageSmoothingEnabled=false
 let left=64,right=216
 if(move&&!range29(move.key)){let dash=Math.min(1,move.p/.33,(1-move.p)/.2)*101;if(move.rev)right-=dash;else left+=dash}
 for(let x of [left,right]){g.fillStyle='#070d2788';g.beginPath();g.ellipse(x,99,25,6,0,0,7);g.fill()}
 if(f>=50)g.drawImage(pics[m.i],f%10*160,Math.floor(f/10)*160,160,160,0,-14,160,160)
 else bodyFrame29(g,m.i,f,left,98,1)
 g.save();g.translate(right,0);g.scale(-1,1);bodyFrame29(g,m.enemy,e,0,98,1);g.restore()
 if(move){let {rev,p,key,seed}=move
 cast29(g,key,rev?m.enemy:m.i,p,rev?right-10:left+10,70,rev?left:support29.has(key)?left:right,70,.72,seed)}
}
async function act(j){let m=match;if(!m||m.done||m.busy||(j===3&&isNormal(m.i)))return;m.busy=true;let v=m.kit.list[j],ult=j===3,shield=0,amount=ult?m.kit.base*3:j<0?m.kit.base:v.amount
if(!v||v.type==='hit')amount=Math.round(amount*multEl(affinity[m.i],affinity[m.enemy]));if(ult)m.used=true
if(v&&!ult)sfxPlay('cast',{vol:.7});else sfxPlay(ult?'sk_wave':attackSound(normal29(m.i)))
for(let z=0;z<(ult?24:12);z++){if(match!==m||view!=='fight')return;paint(m,(ult?50:j<0?22:34)+z,0,ult?null:{key:j<0?normal29(m.i):v.fx||build29[v.kind],seed:m.i*6+(v?.slot||0),p:z/11});await new Promise(r=>setTimeout(r,ult?40:56))}
sfxPlay(ult?'hit_heavy':v?skillSounds[v.type]||'sk_hit':impactSound(normal29(m.i)));let note='ทำดาเมจ '+amount
if(v?.type==='heal'){m.hp=Math.min(m.kit.hp,m.hp+amount);note='ฟื้น HP '+amount}
else if(v?.type==='shield'){shield=amount;note='รับโล่ '+shield}
else if(v?.type==='speed'){shield=999;note='ได้เทิร์นเพิ่ม'}
else m.foe=Math.max(0,m.foe-amount)
m.cd=m.cd.map(n=>Math.max(0,n-1));if(v)m.cd[j]=v.cd-1
if(m.foe>0){sfxPlay(attackSound(base29[m.enemy]),{vol:.8});setTimeout(()=>sfxPlay(impactSound(base29[m.enemy]),{vol:.8}),300)
for(let z=0;z<12;z++){if(match!==m||view!=='fight')return;paint(m,0,22+z,{key:base29[m.enemy],seed:m.enemy,p:z/11,rev:true});await new Promise(r=>setTimeout(r,43))}let dmg=Math.max(0,Math.round(m.kit.incoming*multEl(affinity[m.enemy],affinity[m.i]))-shield);m.hp=Math.max(0,m.hp-dmg);note+=' · เสีย HP '+dmg}
if(match!==m||view!=='fight')return
if(!m.foe){m.done=true;note='ชนะ! +'+rewardGold(500)+' เหรียญ · เพดานรวม 1,200 ต่อวัน';if(!heroesDone.includes(m.i))heroesDone.push(m.i);persist();sfxPlay('win');tone(3)}else if(!m.hp){m.done=true;note='พ่ายแพ้ · ลองปรับสกิลอีกครั้ง'}else m.turn++
m.busy=false;battleUI(note)}
// ล็อบบี้: ภาพ assets/bg/city-lobby.webp (1672x941) มีปุ่มและป้ายวาดอยู่ในภาพแล้ว ที่นี่วางพื้นที่กด ตัวเลขจริง แบนเนอร์ และแสง
// พิกัดเป็นพิกเซลของภาพ [ชื่อ, ชื่อไทย, x, y, กว้าง, สูง, สิ่งที่เปิด, รูปทรง]  ชื่ออังกฤษใช้ผูกจุดแดงใน js/ux.js
const lobAt=(x,y,w,h)=>'left:'+x/16.72+'%;top:'+y/9.41+'%;width:'+w/16.72+'%;height:'+h/9.41+'%'
const lobPvp=()=>openGarden('pvp')
const lobMenu=[
['Quests','ภารกิจ',24,174,160,90,()=>quest()],['Shop','ร้านค้า',24,270,160,90,()=>shop()],['Tower','หอคอยกาลเวลา',24,366,160,92,()=>H.map(1)],['Training','ฝึกฝน · จัดสกิล',24,462,164,86,()=>openBuild(1)],['Music','เพลง',24,556,160,82,()=>lyrics()],
['Profile','โปรไฟล์ · ฮีโร่ของคุณ',30,18,272,56,()=>peopleList('hero')],['Energy','พลังงาน',890,27,192,43,()=>comingSoon('พลังงาน','ตอนนี้ลงด่านได้ไม่จำกัด ยังไม่ใช้พลังงาน')],['Gold','เหรียญ · ร้านค้า',1094,27,188,43,()=>shop()],['Mail','จดหมาย',1506,22,68,54,()=>mail()],['Settings','ตั้งค่าเสียง',1590,20,60,56,()=>config()],
['Chapter','เนื้อเรื่อง',1262,256,386,128,()=>H.map(0)],['PvP','ศึกชิงเวลา PvP 5 ต่อ 5',1274,398,376,102,lobPvp],['Heroes','คลังฮีโร่',1292,516,156,162,()=>peopleList('hero'),'o'],['เรียก','หออัญเชิญ',1467,516,156,162,()=>H.summon(),'o'],
['Team','จัดทีม',1044,796,88,110,()=>H.arrange(0)],['Gear','กระเป๋า',1146,796,84,110,()=>openBag()],['Skills','สกิล',1246,796,78,110,()=>skillCodex()],['Forge','โรงตีเหล็ก',1334,796,84,110,()=>H.smelt()],['Garden','สวนเวลาลอยฟ้า',1430,792,86,114,()=>openGarden()],['Adventure','ผจญภัย',1530,762,118,146,()=>H.hub()],
['Clock','วงแหวนกาลเวลา · ผจญภัย',1118,166,90,90,()=>H.hub(),'o'],['Kiran','Kiran',250,80,230,420,()=>H.archive(0),'q'],['Nima','Nima',650,230,190,420,()=>H.archive(7),'q']]
for(const [en,th,x,y,w,h,fn,shape] of lobMenu){const el=document.createElement('button');el.className='lobHit '+(shape||'');el.setAttribute('aria-label',en);el.title=th;el.style.cssText=lobAt(x,y,w,h);el.onclick=fn;city.append(el)
if(en==='เรียก')el.innerHTML='<i class=dot hidden></i>'}
// แถบบนและป้ายบท
city.append(balance)
city.insertAdjacentHTML('beforeend','<b id=lobEnergy>80/100</b><b id=lobStage></b><b id=lobChap style="left:86.6%;top:31.5%">1</b>')
// แบนเนอร์ 4 หน้า: หน้าแรกคือภาพที่วาดไว้ หน้าอื่นใช้ภาพที่เกมมีอยู่แล้ว
const lobSlides=[['สะพานนิรันดร์','',null,()=>H.bridge()],['สวนเวลาลอยฟ้า','ผจญภัย · PvP 5 ต่อ 5','garden/pvp/bg.webp',()=>openGarden()],['หออัญเชิญ','เรียกเพื่อนใหม่เข้าทีม','assets/summon/bg-gold.webp',()=>H.summon()],['หอคอยกาลเวลา','ไต่ 20 ชั้น ชิงดารา','assets/ui/bg-tower.webp',()=>H.map(1)]]
let lobSlide=0,lobTurn=Date.now()
city.insertAdjacentHTML('beforeend','<button id=lobBanner class=lobHit style="'+lobAt(1249,125,387,101)+'"><em hidden><strong></strong><small></small></em></button><button class="lobHit lobArr" aria-label="แบนเนอร์ก่อนหน้า" style="'+lobAt(1212,150,34,48)+'"></button><button class="lobHit lobArr" aria-label="แบนเนอร์ถัดไป" style="'+lobAt(1638,150,32,48)+'"></button><div id=lobDots style="'+lobAt(1376,236,118,22)+'">'+lobSlides.map((q,i)=>'<button aria-label="แบนเนอร์ '+(i+1)+' '+q[0]+'"></button>').join('')+'</div>')
function showSlide(i){lobSlide=(i+lobSlides.length)%lobSlides.length;lobTurn=Date.now();const [t,sub,img,go]=lobSlides[lobSlide],b=$('lobBanner'),em=b.querySelector('em');b.setAttribute('aria-label',t);b.title=t;b.onclick=go;em.hidden=!img;em.style.backgroundImage=img?'linear-gradient(90deg,#120a36e8,#120a3699 45%,#120a3600 80%),url('+img+')':'';em.querySelector('strong').textContent=t;em.querySelector('small').textContent=sub;document.querySelectorAll('#lobDots button').forEach((d,k)=>d.setAttribute('aria-current',k===lobSlide))}
document.querySelectorAll('.lobArr').forEach((b,k)=>b.onclick=()=>showSlide(lobSlide+(k?1:-1)));document.querySelectorAll('#lobDots button').forEach((b,k)=>b.onclick=()=>showSlide(k));showSlide(0)
setInterval(()=>{if(!city.hidden&&!document.hidden&&!panel.open&&launch.hidden&&Date.now()-lobTurn>7000&&!city.querySelector('#lobBanner:hover,#lobBanner:focus-visible')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)showSlide(lobSlide+1)},1000)
// แสงตะเกียง เข็มทิศ และกลีบดอกไม้
city.insertAdjacentHTML('beforeend',[[198,712,150,'#ffcf6a'],[1018,650,170,'#63d8ff'],[1586,834,150,'#ffc45a']].map(([x,y,r,c],k)=>'<div class=lobGlow style="'+lobAt(x-r/2,y-r/2,r,r)+';--c:'+c+';animation-delay:-'+k*1.3+'s"></div>').join('')+Array.from({length:14},()=>'<div class=lobPetal style="left:'+(Math.random()*105-8)+'%;--s:'+(.5+Math.random()*.6)+';animation-duration:'+(11+Math.random()*9)+'s;animation-delay:-'+Math.random()*20+'s"></div>').join(''))
// จอเล็ก: ปุ่มไทยขนาดนิ้วแตะ ใต้ภาพ
for(const en of ['Adventure','Garden','PvP','Chapter','Heroes','เรียก','Team','Gear','Skills','Forge','Tower','Quests','Shop','Training','Mail','Music']){const q=lobMenu.find(m=>m[0]===en),b=document.createElement('button');b.textContent=q[1].split(' · ')[0].replace(' PvP 5 ต่อ 5','');b.onclick=q[6];mini.append(b)}
