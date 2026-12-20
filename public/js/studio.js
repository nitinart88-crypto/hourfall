// Build Studio: hero builds, skill levels, gear bag. Runs inside the lobby's iframe and talks to it via parent.*
const roster=[{"key":"01-Kiran","title":"Zero Hour"},{"key":"02-Mava","title":"Heaven’s Bell"},{"key":"03-Oren","title":"Thousand Fold"},{"key":"04-Lumi","title":"Stitch of Life"},{"key":"05-Tev","title":"Sonic Highway"},{"key":"06-Veyra","title":"Mirror Dimension"},{"key":"07-Bron","title":"Amethyst Collapse"},{"key":"08-Nima","title":"Endless Dream"},{"key":"09-Roux","title":"Phantom Encore"},{"key":"10-Sile","title":"Butterfly Funeral"},{"key":"11-Ashen","title":"Birth of the Sun"},{"key":"12-Tala","title":"Moving Fortress"},{"key":"13-Pico","title":"Mechanical Paradise"},{"key":"14-Senna","title":"Eternal Autumn"},{"key":"15-Voss","title":"Reverse Destiny"}], sprites=["assets/heroes/icon-01-kiran.png?v=retro1","assets/heroes/icon-02-mava.png?v=retro1","assets/heroes/icon-03-oren.png?v=retro1","assets/heroes/icon-04-lumi.png?v=retro1","assets/heroes/icon-05-tev.png?v=retro1","assets/heroes/icon-06-veyra.png?v=retro1","assets/heroes/icon-07-bron.png?v=retro1","assets/heroes/icon-08-nima.png?v=retro1","assets/heroes/icon-09-roux.png?v=retro1","assets/heroes/icon-10-sile.png?v=retro1","assets/heroes/icon-11-ashen.png?v=retro1","assets/heroes/icon-12-tala.png?v=retro1","assets/heroes/icon-13-pico.png?v=retro1","assets/heroes/icon-14-senna.png?v=retro1","assets/heroes/icon-15-voss.png?v=retro1"]
// Three paths per hero. Each path holds two actives and two passives.
const heroes=[
['คิรัน',0,'ผ่าสายฟ้า|เข็มวินาที:0|เสี้ยวศูนย์:1|จับจังหวะ:4|คมเวลา:5','เร่งเวลา|ก้าวข้ามวินาที:3|วนกลับ:6|ชีพจรไว:3|ลัดวงจรเวลา:10','ผู้พิทักษ์|ม่านหยุดเวลา:5|ชิงวินาที:8|เกราะนาฬิกา:8|ชีวิตที่สอง:11'],
['มาวา',1,'รับแทน|ระฆังคุ้มครอง:5|กำแพงกังวาน:10|โลหะศักดิ์สิทธิ์:1|เสียงสะท้อน:8','สวนกลับ|หมัดระฆัง:9|ระลอกกระแทก:2|แรงสั่น:0|รอยร้าว:13','ปกป้อง|ตีระฆังปลุก:7|เสียงกล่อม:4|ใจแน่วแน่:6|หัวใจผู้พิทักษ์:2'],
['โอเรน',2,'ฝูงกระเรียน|ฝนกระดาษ:2|ปีกพันชั้น:12|หมึกฟ้า:12|รอยพับคม:15','ผนึก|อักษรพันธนาการ:11|หมึกปิดผนึก:8|คาถาแม่นยำ:9|ลายมือไว:3','พยากรณ์|กระเรียนส่งสาร:6|ยันต์กระดาษ:5|กระดาษทบชั้น:8|อ่านล่วงหน้า:10'],
['ลูมิ',3,'เยียวยา|เย็บบาดแผล:4|พรมชีวิต:7|ด้ายทอง:7|มืออบอุ่น:15','ตัดคำสาป|เลาะปม:14|เก็บตะเข็บ:6|จิตสะอาด:16|ฝีเข็มเร็ว:3','ทอเกราะ|ผืนผ้าป้องกัน:5|ปมผูกพัน:10|เส้นใยแกร่ง:8|ทอชีวิต:2'],
['เทฟ',4,'นักแข่ง|เร่งสุดขีด:3|ส่งไม้ต่อ:6|ล้อพายุ:3|ทางลัด:10','ลมเฉือน|พายุคู่:1|วงล้อผ่าเมฆ:2|ลมคมกริบ:4|กระแสอัด:5','รบกวน|แรงต้านอากาศ:8|วังวน:11|ตาพายุ:9|ลื่นไหล:6'],
['เวย์รา',2,'เงาสะท้อน|กระจกซ้อน:12|เงาตามตัว:1|ภาพคู่:15|สะท้อนแสง:5','แตกสลาย|ฝนเศษแก้ว:2|ผิวกระจกร้าว:13|เจาะกระจก:17|พลังจันทร์:12','บิดมิติ|ห้องกระจก:11|กระจกลวง:5|มิติเสริม:8|เล่ห์จันทรา:9'],
['บรอน',1,'ผลึกพิทักษ์|เปลือกอัญมณี:10|กำแพงม่วง:5|ผิวแกร่ง:1|ผลึกซ้อน:8','ปะทุ|หมัดผลึก:9|พื้นปริแตก:2|แกนปะทุ:12|พลังอัด:0','ข่มขวัญ|เขาผลึก:13|สะเทือนขวัญ:11|เสียงคำราม:9|ยืนหยัด:2'],
['นีมา',2,'ฝันลึก|เพลงนิทรา:15|หมอกฝัน:8|ตะเกียงกล่อม:9|คืนยาว:10','ฝันร้าย|พิษแมงกะพรุน:16|ปลุกผวา:0|พิษฝัน:14|ราตรีมืด:15','ฝันดี|แสงปลอบโยน:7|ฟองฝัน:5|หลับสบาย:7|แสงคุ้มครอง:8'],
['รูซ์',4,'ระบำต่อเนื่อง|ก้าวซ้อน:1|จังหวะซ้ำ:12|จังหวะคม:4|เท้าไฟ:3','ผู้นำจังหวะ|เปิดฟลอร์:6|เร่งจังหวะ:3|จังหวะต่อเนื่อง:10|สมาธิ:6','ดูดกลืน|ริบบิ้นผูกวิญญาณ:17|ระบำดูดพลัง:0|จังหวะคืนชีพ:11|หมุนตัวแรง:5'],
['ไซล์',2,'ลบบัฟ|ปีกกระจก:18|รอยร้าววิญญาณ:13|ดวงตาพินิจ:15|บินฉวัดเฉวียน:3','ฝูงผีเสื้อ|เกล็ดพิษ:16|ปีกนับพัน:2|ฝุ่นพิษ:14|เกล็ดสะท้อน:12','รวบรวมชีวิต|พรากวิญญาณ:17|แสงผ่านกระจก:4|วิญญาณฟื้น:7|จุมพิตวิญญาณ:11'],
['แอชเชน',0,'ดวงอาทิตย์|ดาวระเบิด:2|เปลวสุริยะ:16|จุดดับ:14|ความร้อนสูง:12','วงโคจร|ดาวพุ่งชน:0|ดาวตกคู่:1|ดาวนำทาง:4|แรงโน้มถ่วง:5','จักรพรรดิ|ราชโองการ:6|สุริยคราส:13|อำนาจ:15|รัศมีราชัน:9'],
['ทาลา',1,'ป้อมปราการ|กางป้อม:5|แผ่นเกราะ:10|เหล็กกล้า:1|โครงเสริม:8','ช่างซ่อม|ซ่อมฉุกเฉิน:19|ล้างระบบ:20|ชุดซ่อม:7|กลไกสำรอง:2','กระแทก|กระดองพุ่ง:9|บดเกราะ:13|กำลังกล:0|แรงทะลวง:13'],
['พิโก',4,'นกกล|โฉบโจมตี:12|ปีกเฟืองคู่:1|เฟืองคม:4|เครื่องยนต์:0','หน่วยซ่อม|ซ่อมสนาม:4|โดรนคุ้มกัน:5|หล่อลื่น:7|ชิ้นส่วนเสริม:8','ก่อกวน|สนามแม่เหล็ก:8|รบกวนวงจร:18|สัญญาณแรง:9|แบตสำรอง:10'],
['เซนนา',3,'ฤดูผลิ|ใบไม้ฟื้นชีวิต:7|น้ำค้างเช้า:4|รากแก้ว:7|ดินอุดม:15','ฤดูร่วง|พายุใบแปะก๊วย:2|ละอองเกสร:16|ใบไม้คม:12|เกสรเข้มข้น:14','ป่าโบราณ|รากไม้พันธนาการ:11|ชำระผืนป่า:14|เถาวัลย์:9|เปลือกไม้:6'],
['วอส',4,'ย้อนเวลา|พลิกนาฬิกา:8|ทรายหยุดนิ่ง:11|ทรายละเอียด:9|อ่านอนาคต:3','ยืมเวลา|มอบวินาที:6|ย้อนบาดแผล:4|เข็มย้อน:15|คืนวัย:7','กัดกร่อน|พายุทราย:16|กาลเวลาผุกร่อน:13|ทรายกัดเซาะ:14|กาลทะลวง:17']]
const stat=['ATK','DEF','HP','SPD','โอกาสคริ','CRI DMG','ต้านสถานะ','ฮีลแรง','โล่แรง','แม่นสถานะ','ลดคูลดาวน์','ดูดเลือด','ดาเมจหมู่','เจาะ DEF','ดาเมจต่อเนื่อง','MATK','MDEF','เจาะ MDEF','แรงใส่เป้าติดสถานะ','แรงใส่เป้า HP ต่ำกว่าครึ่ง','ลดดาเมจที่รับ','สะท้อนดาเมจ','บัฟแรงขึ้น','ฮีลเกินเป็นโล่'] // 18–23 ได้จาก Passive เท่านั้น อุปกรณ์สุ่มได้เฉพาะ 0–17
const sets=['อสูรแดง','ป้อมเหล็ก','ต้นไม้โลก','ปีกลม','ตาเหยี่ยว','จันทร์เลือด','จิตนิ่ง','พรอรุณ','ผลึกหยก','ตราผนึก','เข็มเงิน','รัตติกาล','ดาวตก','รอยแยก','เพลิงนิรันดร์','แก่นดารา','ม่านจันทรา','รอยแยกมิติ'],bonus=[12,15,15,8,10,25,20,15,18,15,8,6,14,10,18,12,15,10],slot=['อาวุธ','หมวก','เสื้อเกราะ','รองเท้า','แหวน','สร้อยคอ'],zones=['หอคอยอรุณ','วิหารจันทรา','นครสุริยะ','หอเวทดารา'],pool=[[0,1,2,7,8],[4,5,6,9,11],[3,10,12,13,14],[15,16,17]]
const base=[[165,80,1400,104],[105,150,2050,85],[150,87,1340,102],[138,104,1500,98],[139,91,1450,122]]
// [ATK, MATK, MDEF, Active slots powered by magic; slot numbers start at 0]
const split=[
[165,108,78,[]],[105,105,112,[4,5]],[74,158,117,[0,1,2,3]],[68,148,131,[0,1,2]],[146,85,79,[]],
[79,163,109,[0,1,2,3,4]],[115,72,99,[]],[66,157,120,[0,1,2,3,4]],[148,128,92,[4]],[82,154,126,[0,1,2,3,4,5]],
[90,175,105,[0,1,2,3,5]],[114,75,108,[]],[143,133,96,[2,4,5]],[64,151,134,[0,1,2,3,4,5]],[80,152,119,[0,1,3,4,5]]]
const targets=[[100,100,'มอนสเตอร์'],[140,140,'บอส']]
let target=0
function scaling(hero,i,j){let k=skills[j][1];return k===0&&([4,7,14].includes(j)||split[hero][3].includes(i))?15:k}
function aim(){return '<div class="row box"><small>เป้าซ้อม</small><select aria-label="เป้าซ้อม" onchange="target=+this.value;render()">'+targets.map(([d,m,q],i)=>'<option value="'+i+'" '+(i===target?'selected':'')+'>'+q+' · DEF '+d+' / MDEF '+m+'</option>').join('')+'</select><small>กายภาพ → DEF　 เวท → MDEF</small></div>'}
const skills=[['เดี่ยว',0,185,17,2,''],['เดี่ยว 3 ครั้งรวม',0,165,16,2,''],['หมู่',0,96,10,3,''],['เดี่ยว',0,105,11,2,'เร่งเกจตัวเอง 25%'],['ฮีลเดี่ยว',0,170,20,2,''],['โล่ทีม',1,120,15,3,'นาน 2 เทิร์น'],['เร่งเกจเพื่อน',-1,25,5,3,''],['ฮีลทีม',0,85,11,3,''],['เดี่ยว',0,102,10,2,'ลดเกจ 25%'],['เดี่ยว',1,160,20,2,''],['โล่เดี่ยว',2,14,2,2,'นาน 2 เทิร์น'],['หมู่',0,65,8,3,'โอกาสตรึง 40% 1 เทิร์น'],['เดี่ยว 2 ครั้งรวม',0,155,18,2,'ครั้งที่ 2 เกิดท้ายเทิร์น'],['เดี่ยว',0,116,13,3,'ลด DEF 25% 2 เทิร์น'],['ฮีลเดี่ยว',0,105,13,2,'ล้าง 1 สถานะ'],['หมู่',0,52,8,4,'โอกาสหลับ 55% 1 เทิร์น'],['ต่อเนื่อง',0,55,8,3,'ต่อเทิร์น • 3 เทิร์น'],['เดี่ยว',0,142,15,3,'ฟื้น HP 30% ของดาเมจ'],['เดี่ยว',0,100,13,2,'ลบ 1 บัฟ'],['ฮีลเดี่ยว',2,12,2,2,''],['ฮีลเดี่ยว',2,8,1,2,'ล้าง 1 สถานะ']]
const $=x=>document.getElementById(x),fmt=(k,v)=>stat[k]+' +'+v+'%',tag=s=>'<span class="tag">'+s+'</span>',btn=(s,cmd,c='',dis=false)=>'<button class="'+c+'" onclick="'+cmd+'" '+(dis?'disabled':'')+'>'+s+'</button>',rand=n=>Math.floor(Math.random()*n),one=a=>a[rand(a.length)],storeKey='hourfall-build-2'
// Rare 15 ตัวใช้สกิลจาก js/skillset.js · [ชื่อ, ช่องค่าสถานะหรือชนิดเอฟเฟกต์, ป้ายเล็ก]
const skKindOf={hit:0,break:13,crush:13,stun:8,freeze:11,blizzard:15,ward:5,front:10,heal:7,mend:4,wave:2,drain:17,poison:16,burn:16},pvOf=Object.fromEntries(PV.map(p=>[p[1],p]))
function moves(h,p){if(h<15)return p?PV_OF[h].map(q=>[PV[q][0],PV[q][1],PV[q][2]]):SK_ROWS[h].map(r=>[r[0],skKindOf[r[5]],SK_TARGET[r[1]]]);return heroes[h].slice(2).flatMap(s=>{let a=s.split('|');return a.slice(p?3:1,p?5:3).map(x=>[x.split(':')[0],Number(x.split(':')[1]),a[0]])})}
function make(h,b,l=2){let ids=b?[2,3,5]:[0,1,4],set=h<15?SK_BUILDS[h][b]:[ids,ids],g=Array(6).fill(null);return {lv:set.map(a=>Array.from({length:6},(_,i)=>a.includes(i)?l:0)),g}}
// ---- Normal heroes (game ids 30–49) live at studio slots 15–34; the API wrappers at the end translate ids ----
;(()=>{
const N=[['รัสก์',1,'ศิลาผนึก|บ่วงสะพานผา:5|เชือกรั้งผา:10|ผิวหินผา:1|กล้ามเหล็ก:2','ทุบผา|ทุบสะพานหิน:9|หินถล่ม:11|เชือกทน:16|ไหล่แกร่ง:8','คนงานสะพาน|ดึงเพื่อนพ้น:6|ปะสะพาน:19|ฐานมั่น:6|ใจนิ่ง:3'],
['พิปปา',0,'สายว่าว|ว่าวฉวัดเฉวียน:1|ดิ่งเฉือน:0|ลมใต้ปีก:3|สายป่านคม:4','พายุว่าว|ว่าวพันลม:2|หางว่าวหวด:12|ลมหมุน:12|ตาไว:5','เด็กทุ่ง|วิ่งไล่ลม:3|ปล่อยสาย:8|ขาเบา:3|ลมหนุน:13'],
['ก็อบ',2,'คลื่นพาย|พายคลื่น:2|น้ำวนเชี่ยว:16|ใบพายแรง:15|กระแสลึก:12','คนข้ามฟาก|คลื่นตีกลับ:13|ซัดฝั่ง:8|ตาแม่น้ำ:9|เส้นทางน้ำ:17','แพไม้ไผ่|พักเรือ:4|น้ำนิ่ง:10|ไม้ไผ่ทน:2|หมวกงอบ:16'],
['เทสซา',2,'เตาเผา|เคลือบเพลิง:16|แจกันระเบิด:0|ไฟเตา:15|เคลือบหนา:14','ช่างปั้น|ดินเผาร้อน:2|ร้าวไฟ:13|มือนิ่ง:4|ลายคราม:5','เซลาดอน|น้ำเคลือบใส:10|ผนึกเตา:11|ความร้อนสูง:17|ทนไฟ:6'],
['ฟลินต์',4,'เขม่า|ม่านเขม่า:8|ปัดฝุ่นดำ:13|ปล่องสูง:3|มือดำ:9','แปรงปล่อง|แปรงหมุน:2|เร่งทีม:6|ขาไว:3|ลดคูล:10','ราตรี|ควันอำพราง:5|ฝุ่นตาบอด:15|เงาปล่อง:6|ถ่านคุ:2'],
['เนลล์',3,'อบอุ่น|อบอุ่น:7|ขนมปังร้อน:4|มือแม่ครัว:7|เตาอุ่น:2','งานเลี้ยง|ซุปเรียกแรง:14|แบ่งขนม:6|อิ่มท้อง:16|ผ้ากันเปื้อน:1','รุ่งอรุณ|ชาเช้า:20|แสงหน้าต่าง:5|ใจดี:10|ยายใจเย็น:6'],
['ทาเลน',0,'เส้นฟ้า|ตีเส้นฟ้า:0|วงเวียนหมุน:12|ปลายคม:13|มือมั่น:5','นักวัด|วัดระยะ:3|กางวงเวียน:2|แม่นยำ:4|ลมหลัง:3','ขอบฟ้า|เฉือนขอบฟ้า:17|เส้นตัด:8|เลือดนักเดินทาง:11|ปลายทาง:0'],
['บริกซ์',1,'อิฐเดือด|อิฐเดือด:9|เตาป้อม:10|อิฐหนา:1|ไฟในอก:2','ป้อมลาวา|หมัดอิฐ:17|ลาวาไหล:11|ทนร้อน:16|เตาไม่ดับ:6','ช่างเตา|กำแพงอิฐ:5|อุ่นเพื่อน:19|ปูนแน่น:8|ฐานป้อม:2'],
['อีวา',3,'บุปผา|กลีบดอกไม้:4|ทุ่งดอกไม้:7|เกสรหอม:7|รากลึก:2','คนเลี้ยงแกะ|ขนแกะนุ่ม:10|เขาแกะชน:8|ขนหนา:1|เดินทุ่ง:3','ผลิบาน|น้ำผึ้งดอกไม้:14|ช่อดอกบาน:6|ฤดูดี:10|ดินอุดม:16'],
['มอสส์',0,'ย่างเงา|ย่างเงา:3|แทงเงา:0|เท้าเงียบ:3|คมมืด:5','สนธยา|รอยเท้าลวง:12|ตัดลม:13|เงายาว:4|ขาไว:13','นักย่อง|ปล้นเงา:17|กระชากรองเท้า:8|ล่าเหยื่อ:11|ใจเย็น:0'],
['ฟินช์',4,'ชี้พิกัด|ชี้พิกัด:13|เป่าแตร:6|ตาแหลม:9|ปีกสั้น:3','นกทะเล|ดำน้ำจิก:0|ฝนพายุ:11|เสื้อกันฝน:16|ลมทะเล:10','อ่าวพายุ|พายุเหนืออ่าว:2|ร่มฝนทีม:5|ขนกันน้ำ:6|นำทาง:3'],
['ซินนา',1,'ไม้ค้ำยัน|ไม้ค้ำยัน:10|ตอกเสา:9|ไม้หนา:1|แขนช่าง:2','อู่เรือ|เหวี่ยงไม้กระดาน:2|สะเทือนอู่:11|ไม้สัก:16|ฐานเรือ:8','ช่างไม้|ซ่อมแซม:19|กำแพงไม้:5|มือแข็ง:6|เหงื่อช่าง:3'],
['เปเก้',0,'ก้ามคู่|ก้ามคู่:12|หนีบแน่น:13|ก้ามคม:5|กระดองแข็ง:1','เปลือกแก้ว|เปลือกพุ่ง:0|คลื่นเปลือก:2|เปลือกสวย:4|ทะเลลึก:13','ปูเสฉวน|หดเข้าเปลือก:10|ย้ายบ้าน:3|ขาเยอะ:3|เก็บสมบัติ:11'],
['ไซลา',4,'ด้ายไหม|ด้ายไหม:11|ใยพันขา:8|ไหมเหนียว:9|ปีกนุ่ม:3','ผีเสื้อราตรี|ฝุ่นปีก:15|ปีกพัดลม:6|ปีกลวงตา:6|บินเงียบ:10','ผืนฟ้า|ผ้าไหมคลุม:5|ลวดลายไหม:13|ทอผ้า:8|แสงจันทร์:2'],
['รูโน',2,'จุดแสง|จุดแสง:18|ระฆังเช้า:2|แสงโคม:15|ไส้ตะเกียง:17','คนจุดโคม|ไฟโคมไล่:16|โคมระเบิด:0|น้ำมันดี:14|มือจุดไฟ:4','พันราตรี|โคมนำทาง:6|แสงกั้น:10|ใจสว่าง:6|เดินกลางคืน:3'],
['ริลล์',3,'หยดฝน|หยดฝน:14|ฝนชุ่ม:7|ใบบัว:7|ผิวชื้น:16','มรสุม|ฝนล้างพิษ:20|ใบบัวกั้น:10|ฝนดี:10|กบเขียว:2','บึงบัว|กระโดดบัว:6|ลิ้นยาว:8|ขาสปริง:3|อุ้มน้ำ:1'],
['ออร์ซา',0,'ถ่านแดง|ถ่านแดง:17|ค้อนเหล็กร้อน:0|แขนช่างตีเหล็ก:0|ประกายไฟ:5','ภูผา|หินร้อนซัด:2|ประกายภูผา:12|ไฟเตาเหล็ก:12|ผิวด้าน:1','ช่างตีเหล็ก|ลับคม:3|ตีซ้ำ:13|เหล็กกล้า:13|เลือดร้อน:11'],
['นิบ',3,'เมล็ดแรก|เมล็ดแรก:4|รากรวมพลัง:7|เปลือกโอ๊ก:16|ต้นอ่อน:7','รากไม้|รากพันศัตรู:11|รากดูด:19|เติบโต:2|ร่มเงา:1','ป่าโบราณ|ใบไม้ปลอบ:14|ลมป่า:6|ฤดูใหม่:10|ดินดี:8'],
['เวสกา',2,'สมุนไพร|ยาสมุนไพร:15|พิษบุปผา:16|ดอกพิษ:14|ร่างงู:15','หมอกราตรี|หมอกดอกไม้:2|เลื้อยรัด:8|เกล็ดงู:16|ตางู:9','หมอยา|ยาถอนพิษ:14|เขี้ยวพิษ:13|ปรุงยา:17|ใจเย็น:6'],
['โทบิน',4,'เสียงเรียก|เสียงเรียก:6|ปี่เร่งจังหวะ:3|เพลงเร็ว:3|หูดี:10','เพลงป่า|เพลงกล่อม:15|ลมป่าโหม:2|ทำนองลึก:9|หมวกขนนก:6','คนแคระ|เพลงคุ้มภัย:5|เพลงฟื้นฟู:7|ใจร่าเริง:8|ขาเล็ก:2']]
// 80% of a Rare of the same role: [ATK, MATK, MDEF, magic-powered active slots]
const roleSplit=[[135,70,66,[]],[86,85,92,[]],[62,130,98,[0,1,2,3,4,5]],[58,120,105,[0,1,2,3,4,5]],[70,115,98,[0,1,2,3,4,5]]]
const EN=["Rusk", "Pippa", "Kob", "Tessa", "Flint", "Nell", "Talen", "Brix", "Iva", "Moss", "Finch", "Zinna", "Peke", "Syla", "Runo", "Rill", "Orsa", "Nib", "Veska", "Tobin"]
N.forEach((n,k)=>{const key=String(k+1).padStart(2,'0')+'-'+EN[k]
  heroes.push(n);split.push(roleSplit[n[1]]);roster.push({key,title:'',normal:true})
  sprites.push('assets/normals/rbody-'+key.toLowerCase()+'.png?v=retro1')})
})()
const isNormalSlot=s=>s>=15,toSlot=i=>i>=30?i-15:i,toGame=s=>s>=15?s+15:s
let fresh=()=>({version:3,builds:heroes.map((_,h)=>[make(h,0),make(h,1)]),bag:[]}),state=fresh(),h=0,b=0,tab=0,zone=0,filter=-1,pick=-1,order=-1
function validate(o){let int=(n,m)=>Number.isInteger(n)&&n>=0&&n<m,gear=t=>t&&int(t.k,6)&&int(t.j,sets.length)&&int(t.r,3)&&Array.isArray(t.v)&&t.v.length===t.r+2&&t.v.every(a=>Array.isArray(a)&&a.length===2&&int(a[0],18)&&int(a[1],101));return [1,2,3].includes(o.version)&&Array.isArray(o.bag)&&o.bag.length<=120&&o.bag.every(gear)&&Array.isArray(o.builds)&&[15,heroes.length].includes(o.builds.length)&&o.builds.every(d=>Array.isArray(d)&&d.length===2&&d.every(x=>Array.isArray(x.g)&&x.g.length===6&&x.g.every((g,i)=>g===null||gear(g)&&g.k===i)&&Array.isArray(x.lv)&&x.lv.length===2&&x.lv.every(l=>Array.isArray(l)&&l.length===6&&l.every(v=>int(v,6))&&l.filter(Boolean).length<=3)&&spent(x)<=42))}
try{let old=Save.load(storeKey,v=>v&&validate(v));if(old)state=old;
// ระบบสกิลใหม่ (เวอร์ชัน 3): Build ของ Rare เริ่มใหม่ด้วยชุดแนะนำ Lv.1 ได้ SP คืนครบ 12 · อุปกรณ์และคลังอยู่ครบ
if(state.version<3){Save.backup(storeKey,localStorage.getItem(storeKey));state.builds.slice(0,15).forEach((pair,i)=>pair.forEach((x,z)=>{x.lv=make(i,z,1).lv}));state.version=3;state.news=1}
for(let j=state.builds.length;j<heroes.length;j++)state.builds[j]=[make(j,0),make(j,1)]
// ระบบอุปกรณ์ใหม่: ของเก่าในคลังและที่สวมใน Build แปลงเป็นแร่ตีบวก (js/gear.js รับไปบวกให้) ครั้งเดียว
if(!state.gearGone){let r=[0,0,0],cnt=t=>{if(!t)return;r[0]++;if(t.r===1)r[1]++;if(t.r>=2)r[2]++};state.bag.forEach(cnt);state.bag=[];state.builds.forEach(p=>p.forEach(x=>{x.g.forEach(cnt);x.g=x.g.map(()=>null)}));state.gearGone=1
if(r[0]){try{const o=JSON.parse(localStorage.getItem('hf-gear-refund')||'[0,0,0]');localStorage.setItem('hf-gear-refund',JSON.stringify(o.map((v,i)=>v+r[i])))}catch{}}try{Save.store(storeKey,state)}catch{}}}catch(e){console.error('build save reset',e);state=fresh()}
// SP ต่อ Build: 12 + ดาว × (Rare 1 · SR 2 · SSR 3) — อัปดาวได้ SP เพิ่ม
function spMax(slot=h){try{const i=toGame(slot),g=parent.gg?.(i),z=parent.H?.starAt?.(i)||0;return 12+z*(g==='SSR'?3:g==='SR'?2:1)}catch{return 12}}
function spent(x){return x.lv.flat().reduce((s,n)=>s+Math.max(n-1,0),0)}
function build(){return state.builds[h][b]}
// ช่องที่สวมของชุดบทที่ 1 (js/gear.js) ใช้ค่าของชิ้นนั้นแทนของเดิมในช่อง 0 (อาวุธ) และ 2 (เสื้อเกราะ)
function ngAt(k){let w=parent.Gear?.worn?.(toGame(h));return w?w[k]||null:null}
function counts(x){return sets.map((_,j)=>x.g.filter((t,k)=>t?.j===j&&!ngAt(k)).length)}
function val(j,l){return Math.max(1,Math.round(pvOf[j][3]*(.2+l*.16)))}
function stats(x){let a=stat.map(()=>0);a[4]=10;a[5]=150;let p=moves(h,1);x.lv[1].forEach((l,i)=>{if(l)a[p[i][1]]+=val(p[i][1],l)});x.g.forEach((t,k)=>{let w=ngAt(k);(w?parent.Gear.stats(w):t?.v)?.forEach(([j,v])=>a[j]+=v)});counts(x).forEach((n,j)=>a[j]+=Math.floor(n/2)*bonus[j]);try{parent.Gear?.bonus?.(toGame(h))?.forEach(([j,v])=>a[j]+=v)}catch{};let [atk,matk,mdef]=split[h];let raw=[...base[heroes[h][1]]];raw[0]=atk;raw[15]=matk;raw[16]=mdef;if(isNormalSlot(h)){raw[1]=Math.round(raw[1]*.8);raw[2]=Math.round(raw[2]*.8);raw[3]-=2}{let L=(parent.heroLevel&&parent.heroLevel(h))||1,lm=1+.025*(L-1);for(let j of [0,1,2,15,16])raw[j]=Math.round(raw[j]*lm);raw[3]=Math.round(raw[3]*(1+.003*(L-1)))}raw.forEach((v,i)=>a[i]=Math.round(v*(1+a[i]/100)));for(let j of [4,6,10,13,17])a[j]=Math.min(a[j],j==10?40:100);return a}
// Active ที่ใช้เฉพาะสะพาน (Story / หอคอยใช้ 2 อัน): ที่ผู้เล่นเลือก → ชุดแนะนำ → ช่องท้ายสุด · -1 = เลือกไม่ถึง 3
function restOf(x){let on=[0,1,2,3,4,5].filter(i=>x.lv[0][i]);if(on.length<3)return -1;if(on.includes(x.rest))return x.rest
for(let z of h<15?[0,1]:[]){let l=SK_BUILDS[h][z][0];if(l.every(i=>on.includes(i)))return l[SK_REST[h][z]]}return on[2]}
function setRest(i){let x=build(),r=restOf(x);if(r<0)return;x.rest=i===r?[0,1,2,3,4,5].filter(q=>x.lv[0][q]&&q!==r)[1]:i;render();if(bsFull())bsToast(moves(h,0)[x.rest][0]+' ใช้เฉพาะสะพาน')}
function link(x,i){let a=i-i%2;return x.lv[0][i]?x.lv[1][a]+x.lv[1][a+1]:0}
// ตัวเลขสกิล Rare: ค่าจริงในการต่อสู้กับเป้าซ้อม (ยังไม่รวมธาตุ ดาว โรงตีบวก และแผนทีม)
function skScore(i,l,s){let v=skAt(h,i,l),cd=+(v.cd*(1-s[10]/100)).toFixed(1),k={a:0,m:15,d:1,h:2}[v.st],e=v.e,D=targets[target]?.[v.st==='m'?1:0]??100,p=s[v.st==='m'?17:13]
 let hit=k===undefined?0:s[k]*v.r/100,fac=(100+D)/(100+D*(1-p/100))*(v.multi?1+s[12]/100:1),crit=1+s[4]/100*(s[5]/100-1),B=1+s[22]/100
 let t=v.support?(e.heal?['ฟื้น HP',hit*(1+s[7]/100)]:e.regen?['ฟื้น HP/รอบ',hit*(1+s[7]/100)]:e.shield?['โล่',hit*(1+s[8]/100)]:e.mirror?['สะท้อน',hit*B]:e.rewind?['คืน HP ที่เสีย',v.w,'%']:e.cdTeam?['ลดคูลดาวน์',e.cdTeam,' วิ']:e.baton?['เพื่อนเล่นซ้ำ',1,' ครั้ง']:e.ally?.[0]==='bond'?['รอดด้วย HP',v.v,'%']:['บัฟ +',v.v*B,'%']):e.dot?['ดาเมจ/รอบ',hit*fac*(1+s[14]/100)]:hit?['ดาเมจเฉลี่ย',hit*fac*crit]:['ลด ATK',v.v*1,'%']
 return [v.note+' · CD '+cd+' วิ',t[0]+(t[0].endsWith('+')?'':' ')+Math.round(t[1])+(t[2]||'')]}
function score(j,l,s,x,i){if(h<15)return skScore(i,l,s);let [kind,k,baseV,inc,cd,note]=skills[j],boost=link(x,i)*2,v=Math.round((baseV+inc*(l-1))*(1+boost/100)),cool=Math.max(1,Math.round(cd*(1-s[10]/100))),heal=kind.startsWith('ฮีล'),guard=kind.startsWith('โล่'),dot=j==16
k=scaling(h,i,j)
let magic=k===15, damage=!heal&&!guard&&k>=0,def=targets[target][magic?1:0],pierce=s[magic?17:13],factor=damage?100/(100+def*(1-pierce/100)):1
let v2=k<0?v:Math.round(v*s[k]/100*factor*(heal?1+s[7]/100:guard?1+s[8]/100:dot?1+s[14]/100:(1+s[4]/100*(s[5]/100-1))*(kind=='หมู่'?1+s[12]/100:1)))
return [(damage?(magic?'เวท · ':'กายภาพ · '):'')+kind+' '+v+'% '+(k<0?'':stat[k])+' · CD '+cool+' เทิร์น'+(note?' · '+note:'')+(boost?' · เสริมสาย +'+boost+'%':''),(k<0?'เกจ':heal?'ฟื้น HP':guard?'โล่':dot?'ดาเมจ/เทิร์น':'ดาเมจเฉลี่ย')+' '+v2+(k<0?'%':'')]}
function change(p,i,l){let x=build(),list=x.lv[p],old=list[i];if(l<0||l>5||!old&&list.filter(Boolean).length>=3||spent(x)+Math.max(0,l-1)-Math.max(0,old-1)>spMax())return;list[i]=l;render()}
function saveLocal(){try{Save.store(storeKey,state);$('msg').textContent='บันทึกในเบราว์เซอร์แล้ว • ส่งออก Build เพื่อเก็บไฟล์สำรอง'}catch{$('msg').textContent='บันทึกอัตโนมัติไม่ได้ กรุณาส่งออก Build ก่อนปิดหน้า';return false}}
function skillsView(p,x,s){let list=x.lv[p],full=list.filter(Boolean).length>=3
return parent.elementInfo(toGame(h))+parent.rules()+'<p class=sub>เลือก '+list.filter(Boolean).length+'/3 • Story กับหอคอยใช้ Active 2 อัน อันที่ 3 ใช้เฉพาะสะพาน • ถอดสกิลเพื่อรับ SP คืน</p><div class=grid>'+moves(h,p).map(([name,j,path],i)=>{let l=list[i],z=l||1,v=p?[fmt(j,val(j,z)),z<5?'ขั้นถัดไป '+fmt(j,val(j,z+1)):'เต็มระดับ']:score(j,z,s,x,i)
return '<div class="panel '+(l?'selected':'')+'"><div class="row between"><small>'+path+(!p&&l&&restOf(x)>=0?(i===restOf(x)?' · <em>เฉพาะสะพาน</em>':' · Story และสะพาน'):'')+'</small><strong>'+(l?'Lv.'+l:'ยังไม่เลือก')+'</strong></div><h3>'+(h<15?(p?pvPic(PV_OF[h][i],44):skPic(h,i,44)):parent.spell(toGame(h),i,44,true))+name+'</h3><div class=desc>'+v[0]+'<br><em>'+v[1]+'</em></div><div class="row between">'+btn(l?'ถอด':'เลือก','change('+p+','+i+','+(l?0:1)+')','mini',!l&&full)+(l?'<span>'+btn('−','change('+p+','+i+','+(l-1)+')','mini',l<2)+' '+btn('+ 1 Lv.','change('+p+','+i+','+(l+1)+')','mini',l===5||spent(x)>=spMax())+'</span>'+(!p&&restOf(x)>=0?btn(i===restOf(x)?'ใช้ใน Story':'พักไว้ใช้สะพาน','setRest('+i+')','mini'):''):'')+'</div></div>'}).join('')+'</div>'}
function gearText(t){return parent.relicLabel(t)+'<strong>'+sets[t.j]+'</strong> <small style="color:'+['#88c7ff','#c8a3ff','#ffce74'][t.r]+'">'+['Rare','Epic','Legendary'][t.r]+'</small><p>'+fmt(...t.v[0])+'</p><small>'+t.v.slice(1).map(q=>fmt(...q)).join(' · ')+'</small>'}
let socketKey=0
function browseType(k){
 filter=k;order=pick=-1;tab=3
 if(k>=0)socketKey=k
 render();scrollTo(0,0)
}
function backToGear(){tab=2;pick=-1;render();scrollTo(0,0)}
function ownedItems(){
 let rows=[]
 for(let k=0;k<6;k++){
  if(filter>=0&&filter!==k)continue
  for(let t of parent.H.availableGear(k))rows.push({t,index:-1})
 }
 state.bag.forEach((t,index)=>{if(filter<0||filter===t.k)rows.push({t,index})})
 return rows.filter(({t})=>order<0||order===t.j).sort((a,b)=>b.t.r-a.t.r||a.t.k-b.t.k||a.t.j-b.t.j)
}
function wearFromBag(i){
 const row=ownedItems()[i];if(!row)return
 const {t,index}=row
 if(filter!==-1&&t.k!==filter)return
 let x=build(),old=x.g[t.k]
 if(index>=0)state.bag.splice(index,1)
 keep(old);x.g[t.k]=t;socketKey=t.k;backToGear()
}
function bagView(x,s){
 let items=ownedItems(),old=filter<0?null:x.g[filter]
 let names=['Rare','Epic','Legendary'],colors=['#9dcfff','#e0a5ff','#ffcd70']
 function line(t){
 let label=Number.isInteger(t.art)?parent.relicName(t.art):slot[t.k]+' · '+sets[t.j]
 return `<div class="lootLine"><div class="lootArt" style="border-color:${colors[t.r]}">${parent.socketArt(t,t.k)}</div><div><b>${label}</b><br><small style="color:${colors[t.r]}">${names[t.r]}</small> · ${sets[t.j]}<br><strong>${fmt(...t.v[0])}</strong><br><small>${t.v.slice(1).map(v=>fmt(...v)).join(' · ')}</small></div></div>`
 }
 return `<div id="pouch"><div class="row between"><button onclick="backToGear()">‹ อุปกรณ์</button><strong>กระเป๋า · ${filter<0?'ทุกประเภท':slot[filter]} (${items.length})</strong></div>
 <div class="filters">${[slot,sets].map((ar,j)=>`<select aria-label="${j?'เซ็ต':'ประเภท'}" onchange="${j?'order=+this.value;render()':'browseType(+this.value)'}"><option value="-1">${j?'ทุกเซ็ต':'ทุกประเภท'}</option>${ar.map((v,k)=>`<option value="${k}" ${(j?order:filter)===k?'selected':''}>${v}</option>`).join('')}</select>`).join('')}</div>
 ${old?`<div class="loot worn"><div class="row between"><em>กำลังสวมใส่</em><button onclick="takeoff(${filter})">ถอด</button></div>${line(old)}</div>`:''}
 ${items.map(({t},i)=>{
 let current=x.g[t.k],same=Number.isInteger(t.art)&&t.art===current?.art&&t.r===current.r
 if(same&&old)return ''
 let g=x.g.slice();g[t.k]=t
 return `<div class="loot" data-type="${t.k}">${line(t)}<div class="row between"><small>เซ็ต 2 ชิ้น · ${fmt(t.j,bonus[t.j])}</small>${same?'<em>สวมอยู่</em>':btn('สวมใส่','wearFromBag('+i+')','on wear')}</div>${same?'':'<div class="change">ผลเมื่อใส่　'+delta(stats({...x,g}),s)+'</div>'}</div>`
 }).join('')||`<div class="emptyLoot">${order>=0?'ไม่มีชิ้นอื่นในเซ็ตนี้':old?'ไม่มีชิ้นอื่นในช่องนี้':'ยังไม่มี'+(filter<0?'อุปกรณ์':slot[filter])+'ในกระเป๋า'}<br><small>ฟาร์มอุปกรณ์จากบอสบนสะพานนิรันดร์</small></div>`}
 <button onclick="parent.H.atelier(${parent.socketID(null,Math.max(0,filter))},0,h)">ดูแหล่งดรอป</button></div>`
}
function gearView(x){
 let k=socketKey,t=x.g[k],a=counts(x),colors=['#87caff','#da9aff','#ffca66'],worn=x.g.filter(Boolean).length
 let pair=a.map((n,j)=>n?`<p>${sets[j]} · ${n} ชิ้น　${n>=2?'<em>'+fmt(j,bonus[j]*Math.floor(n/2))+'</em>':'<small>อีก 1 ชิ้นรับ '+fmt(j,bonus[j])+'</small>'}</p>`:'').join('')
 return `<div class="row between socketHead"><strong>สวมใส่ ${worn} / 6</strong><small>แตะช่องเพื่อเปิดกระเป๋า</small></div>
 <div class=socketGrid>${x.g.map((v,j)=>`<button style="--edge:${v?colors[v.r]:'#556b8b'}" class="socket ${v?'':'vacant'} ${j===k?'chosen':''}" aria-pressed="${j===k}" aria-label="${slot[j]} ${v?sets[v.j]:'ว่าง'}" onclick="browseType(${j})">
 ${v?'<small>'+['Rare','Epic','Legendary'][v.r]+'</small>':''}${parent.socketArt(v,j)}<b>${slot[j]}</b></button>`).join('')}</div>
 <div class=slotInfo><div class="row between"><strong>${slot[k]} · ${t?sets[t.j]:'ยังไม่ได้สวมใส่'}</strong>${t?btn('ถอด','takeoff('+k+')','mini'):''}</div>
 ${t?gearText(t):''}
 <button class=mini onclick="parent.H.atelier(${parent.socketID(t,k)},${t?.r??0},h)">ดูไอเทมและแหล่งดรอป</button></div>
 <div class=setInfo><strong>โบนัสเซ็ต 2 ชิ้น</strong>${pair||'<p>ใส่เซ็ตเดียวกันทุก 2 ชิ้นเพื่อรับโบนัส</p>'}
 <details><summary>ดูทั้ง 18 เซ็ต</summary>${sets.map((name,j)=>'<p>'+name+' · '+fmt(j,bonus[j])+' × '+Math.floor(a[j]/2)+'</p>').join('')}</details></div>`
}
function keep(t){if(!t||Number.isInteger(t.art))return;state.bag.unshift(t);state.bag=state.bag.slice(0,120)}
function takeoff(k){keep(build().g[k]);build().g[k]=null;pick=-1;render()}
function delta(a,c){return a.map((v,i)=>{let d=v-c[i];return !d?'':'<span class="tag '+(d<0?'neg':'')+'">'+stat[i]+' '+(d>0?'+':'')+d+(i>3&&i!==15&&i!==16?'%':'')+'</span>'}).join('')||'เท่ากัน'}
function compare(x,s){let y=state.builds[h][1-b];return '<div class=box>ผลต่าง '+(b?'B − A':'A − B')+'<p>'+delta(s,stats(y))+'</p></div><div class=grid>'+state.builds[h].map((obj,j)=>'<div class="panel '+(j===b?'selected':'')+'"><h2>Build '+(j?'B':'A')+'</h2>'+[0,1].map(p=>'<h3 class=line>'+(p?'Passive':'Active')+'</h3>'+moves(h,p).map(([nm,k],i)=>{let l=obj.lv[p][i];return l?'<p>'+nm+' · Lv.'+l+'<br><em>'+(p?fmt(k,val(k,l)):score(k,l,stats(obj),obj,i).join('<br>'))+'</em></p>':''}).join('')).join('')+'<h3 class=line>เซ็ต</h3>'+buffs(obj)+'</div>').join('')+'</div>'}
function buffs(x){return counts(x).map((n,j)=>n>=2?tag(sets[j]+' ×'+Math.floor(n/2)+' · '+fmt(j,bonus[j]*Math.floor(n/2))):'').join('')||'<small>ยังไม่ครบ 2 ชิ้น</small>'}
window.loadout30=()=>{
 let x=build(),s=stats(x)
 return [0,1].flatMap(p=>moves(h,p).flatMap(([name,kind,path],slot)=>{
 let lv=x.lv[p][slot]
 return lv?[{name,kind,slot,lv,passive:!!p,desc:path+' · '+(p?fmt(kind,val(kind,lv)):score(kind,lv,s,x,slot).join(' · '))}]:[]
 }))
}
function render(){
 if(parent!==window)parent.linkBuild30?.(h,b)
document.body.classList.toggle('full',bsFull());if(bsFull()){bsRender();saveLocal();return}

if(document.body.classList.contains("compact"))parent.syncBagTab(tab)

let x=build(),s=stats(x),sp=spent(x)
document.querySelectorAll('#team button').forEach((el,i)=>el.classList.toggle('on',i===h))
$('card').innerHTML='<div class=badge>'+(isNormalSlot(h)?'NORMAL':['DAWN','DUSK','ECLIPSE'][Math.floor(h/5)])+'　/　'+['STRIKER','GUARDIAN','MAGE','HEALER','SUPPORT'][heroes[h][1]]+'</div><h2>'+parent.gradeBadge(toGame(h))+' '+roster[h].key.slice(3)+' · '+heroes[h][0]+'</h2>'+(isNormalSlot(h)?'':'<small>Ultimate · '+roster[h].title+'</small>')+'<div class="stats line">'+[0,15,1,16,2,3,4,5,13,17,6,9,7,8,10,11,12,14].map(i=>'<div class=stat><small>'+stat[i]+'</small><b style="color:'+([15,16,17].includes(i)?'#cbaaff':[0,1,13].includes(i)?'#ffcc83':'inherit')+'">'+s[i]+(i<4||i===15||i===16?'':'%')+'</b></div>').join('')+'</div><h3 class=line>โบนัสเซ็ต</h3>'+buffs(x)
$('controls').innerHTML='<div class="row between"><div class=row>'+[0,1].map(j=>btn('Build '+(j?'B':'A'),'b='+j+';if(document.body.className)parent.H.chooseSet(toGame(h),b);pick=-1;render()',b===j?'on':'')).join('')+'</div><strong>เหลือ '+(spMax()-sp)+' / '+spMax()+' SP</strong>'+btn('คืนแต้ม','refund()','mini')+btn('คัดลอกไป '+(b?'A':'B'),'copyBuild()','mini')+'</div><div class=bar><div style="width:'+100*sp/12+'%"></div></div><nav>'+['Active','Passive','สวมใส่','คลัง','เทียบ A/B'].map((s,i)=>btn(s,'tab='+i+';pick=-1;render()',tab===i?'on':'')).join('')+'</nav>'
$('content').innerHTML=([0,4].includes(tab)?aim():'')+(tab<2?skillsView(tab,x,s):tab===2?gearView(x):tab===3?bagView(x,s):compare(x,s))
saveLocal()}
function copyBuild(){if(confirm('คัดลอกสกิลและของที่ใส่ทับ Build '+(b?'A':'B')+' ของตัวนี้?')){state.builds[h][1-b]=JSON.parse(JSON.stringify(build()));b=1-b;pick=-1;render()}}
function refund(){build().lv=build().lv.map(a=>a.map(z=>z?1:0));render()}
$('save').onclick=()=>{let url=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='Hourfall-Builds-v3.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)}
$('fileIn').onchange=async e=>{let file=e.target.files[0];if(!file)return;try{let v=JSON.parse(await file.text());if(!validate(v))throw Error();if(v.version<3)throw Error('old');let put=()=>{state.builds.forEach((pair,i)=>pair.forEach((x,j)=>{let o=v.builds[i]?.[j];if(o){x.lv=o.lv;x.rest=o.rest}}));pick=-1;render()};if(bsFull())bsAsk('นำเข้า Build','<p>นำเข้าเฉพาะสกิล A/B ของทุกฮีโร่ อุปกรณ์และคลังปัจจุบันยังอยู่ครบ</p>',()=>{put();bsToast('นำเข้า Build แล้ว')},'นำเข้า');else if(confirm('นำเข้าเฉพาะสกิล A/B โดยเก็บอุปกรณ์และคลังปัจจุบันไว้?'))put()}catch(err){let why=err?.message==='old'?'ไฟล์นี้มาจากระบบสกิลเดิม ใช้กับสกิลชุดใหม่ไม่ได้':'ไฟล์ Build ไม่ถูกต้อง';bsFull()?bsAsk('นำเข้าไม่ได้','<p>'+why+'</p>'):alert(why)}e.target.value=''}
let images=roster.map(({key},j)=>{let img=new Image(),c=document.createElement('canvas'),el=document.createElement('button');c.width=c.height=64;el.append(c,key.slice(3));$('team').append(el);el.onclick=()=>{h=j;pick=-1;render()};img.onload=()=>c.getContext('2d').drawImage(img,0,0,64,64,0,0,64,64);if(j<15||NORMALS_ON)img.src=sprites[j];else el.hidden=true;return img})
let ctx=$('art').getContext('2d')
function animate(now){ctx.clearRect(0,0,160,122);ctx.fillStyle='#121b3088';ctx.beginPath();ctx.ellipse(80,106,40,6,0,0,Math.PI*2);ctx.fill();if(images[h].naturalWidth)ctx.drawImage(images[h],Math.floor(now*.006)%6*64,0,64,64,24,0,112,112);requestAnimationFrame(animate)}
// The parent's later scripts (lobby.js: gradeBadge) may still be loading on a cold start: wait for them before the first render
ctx.imageSmoothingEnabled=false;(function first(){typeof parent.gradeBadge==='function'?render():setTimeout(first,40)})();requestAnimationFrame(animate)
window.openLobbyBuild=(i,j)=>{bsOpen=!document.body.classList.contains('compact');bsPage=0;if(typeof bsOwned==='function'&&!bsOwned(i))i=heroes.findIndex((_,k)=>k<15&&bsOwned(k));if(i<0)i=0;h=i;tab=j;pick=-1;render()}
window.setNames=sets
window.kit=(i,z)=>{h=i;b=z;target=0;let x=build(),s=stats(x),list=[];moves(h,0).forEach(([name,j],q)=>{let l=x.lv[0][q];if(!l)return
 if(h<15){let v=skAt(h,q,l),k={a:0,m:15,d:1,h:2}[v.st],n=k===undefined?0:Math.round(s[k]*v.r/100*(v.heal?1+s[7]/100:v.shield?1+s[8]/100:1));list.push({name,slot:q,lv:l,rest:q===restOf(x),kind:j,fx:v.fx,cd:Math.max(2,Math.round(v.cd/9)),amount:n||Math.round(s[2]*.15),type:v.heal?'heal':v.support||!n?'shield':'hit'});return}
 let [a,v]=score(j,l,s,x,q);list.push({name,slot:q,lv:l,kind:j,cd:+a.match(/CD (\d+)/)[1],amount:parseInt(v.split(' ').pop()),type:v.startsWith('ฟื้น')?'heal':v.startsWith('โล่')?'shield':v.startsWith('เกจ')?'speed':'hit'})});return {values:s,hp:s[2],base:Math.round(Math.max(s[0],s[15])*(1+s[4]*(s[5]-100)/10000)*1.12),incoming:Math.round(41000/(100+(s[1]+s[16])/2)),list}}
parent.sfxHook?.(document)
window.activeSlot=()=>b

window.itemMeta={stat:stat.slice(0,18),slot,sets,bonus}
window.compareRelic=(i,z,t)=>{h=i;b=z;let x=build(),g=x.g.slice(),old=g[t.k],before=stats(x)
g[t.k]=t;let after=stats({...x,g})
return {old,qty:counts({...x,g})[t.j],diff:after.map((v,q)=>v===before[q]?'':stat[q]+' '+(v>before[q]?'+':'')+(v-before[q])).filter(Boolean)}}
window.wearRelic=(i,z,t)=>{h=i;b=z;let x=build();keep(x.g[t.k]);x.g[t.k]=t;filter=order=pick=-1;render()}
;window.main29=(i,z)=>state.builds[i]?.[z]?.g[0]?.art;window.heroRole=i=>['โจมตี','แทงก์','จอมเวท','ฮีล','ซัพพอร์ต'][heroes[i][1]]
window.worn=()=>build().g.filter(Boolean).length

// ---- Bridge for the lobby's Skills codex, Bag and auto-equip ----
// These read or change one hero's build without leaving the studio pointed at another hero.
function asHero(i, z, fn) { const keepH = h, keepB = b; h = i; b = z; try { return fn() } finally { h = keepH; b = keepB } }
const sameItem = (a, t) => a && t && Number.isInteger(t.art) ? a.art === t.art && a.r === t.r : a === t
// Data for the Skills codex: the three build paths with Lv.1 and Lv.5 values.
window.codexBuild = (i, z) => asHero(i, z, () => {
  const x = build(), s = stats(x)
  if (i < 15) return { role: heroes[i][1], rare: true,
    actives: SK_ROWS[i].map((r, q) => { const l = x.lv[0][q]; return { name: r[0], slot: q, target: SK_TARGET[r[1]], lv: l, note: skAt(i, q, l || 1).note, max: skAt(i, q, 5).note, cd: +(r[4] * (1 - s[10] / 100)).toFixed(1), now: l ? score(0, l, s, x, q)[1] : '' } }),
    passives: PV_OF[i].map((p, q) => ({ name: PV[p][0], icon: p, cat: PV[p][2], slot: q, stat: PV[p][4], lv: x.lv[1][q], from: val(PV[p][1], 1), to: val(PV[p][1], 5) })) }
  return { role: heroes[i][1], paths: heroes[i].slice(2).map(p => p.split('|')[0]),
    actives: moves(i, 0).map(([name, j, path], q) => {
      const [kind, , baseV, inc, cd, note] = skills[j], k = scaling(i, q, j)
      return { name, path, slot: q, kind, note, cd, lv: x.lv[0][q], from: baseV, to: baseV + inc * 4,
        stat: k < 0 ? 'เกจ' : stat[k], now: x.lv[0][q] ? score(j, x.lv[0][q], s, x, q)[1] : '', max: score(j, 5, s, x, q)[1] }
    }),
    passives: moves(i, 1).map(([name, j, path], q) => ({ name, path, slot: q, stat: stat[j], lv: x.lv[1][q], from: val(j, 1), to: val(j, 5) })) }
})
window.bagItems = () => state.bag.slice()
// Which hero builds are wearing this item (boss gear can be worn by many heroes at once).
window.wornBy = t => state.builds.flatMap((pair, i) => pair.flatMap((x, z) => sameItem(x.g[t.k], t) ? [[toGame(i), z]] : []))
window.dropRelic = (id, r) => { state.builds.forEach(pair => pair.forEach(x => x.g.forEach((t, k) => { if (t && t.art === id && t.r === r) x.g[k] = null }))); render() }
window.refreshRelic = t => { state.builds.forEach(pair => pair.forEach(x => { if (sameItem(x.g[t.k], t)) x.g[t.k] = t })); render() }
window.dismantleBag = index => { const [t] = state.bag.splice(index, 1); render(); return t }
window.rerollBag = (index, subs) => { const t = state.bag[index]; if (!t) return; t.v = [t.v[0], ...subs]; render() }
// Auto-equip: weights per role decide which options matter; the chosen set is filled first.
const roleWeights = [
  { 0: 3, 4: 2, 5: 1.5, 13: 2, 3: 1, 11: 1, 12: 1, 2: .5 },
  { 1: 3, 2: 3, 16: 2.5, 6: 2, 8: 2, 3: .8 },
  { 15: 3, 4: 2, 5: 1.5, 17: 2, 12: 1.5, 3: 1, 14: 1, 9: 1 },
  { 15: 2, 7: 3, 2: 2, 3: 1.5, 10: 2, 8: 1 },
  { 3: 3, 9: 2.5, 10: 2.5, 2: 1.5, 6: 1.5, 8: 1 },
]
function weightsFor(i) {
  const w = { ...roleWeights[heroes[i][1]] }, magic = split[i][1] > split[i][0]
  if (magic && w[0]) { w[15] = Math.max(w[15] || 0, w[0]); w[17] = Math.max(w[17] || 0, w[13] || 0); delete w[0]; delete w[13] }
  if (!magic && w[15] && heroes[i][1] !== 3) { w[0] = w[15]; delete w[15] }
  return w
}
window.recommendSets = i => Object.entries(weightsFor(i)).sort((a, c) => c[1] - a[1]).slice(0, 3).map(([j]) => +j)
const itemScore = (t, w) => t.v.reduce((sum, [q, v]) => sum + v * (w[q] || .2), 0) + t.r * 3
// relics: boss gear the player owns (from the lobby). Returns the plan without changing anything.
window.planEquip = (i, z, setJ, fill, relics) => asHero(i, z, () => {
  const x = build(), w = weightsFor(i), before = stats(x), g = x.g.slice(), used = new Set(), picks = []
  for (let k = 0; k < 6; k++) {
    const pool = [...relics.filter(t => t.k === k).map(t => ({ t, from: 'relic' })),
      ...state.bag.map((t, index) => ({ t, from: 'bag', index })).filter(c => c.t.k === k && !used.has(c.index)),
      ...(x.g[k] ? [{ t: x.g[k], from: 'worn' }] : [])]
    const inSet = pool.filter(c => setJ < 0 || c.t.j === setJ), list = inSet.length ? inSet : fill ? pool : []
    const best = list.sort((a, c) => itemScore(c.t, w) - itemScore(a.t, w))[0]
    const change = !!best && best.from !== 'worn' && !sameItem(x.g[k], best.t)
    if (change) { g[k] = best.t; if (best.from === 'bag') used.add(best.index) }
    picks.push({ k, t: change ? best.t : x.g[k], change, from: change ? best.from : 'worn', index: best?.index })
  }
  const after = stats({ ...x, g })
  return { picks, sets: counts({ ...x, g }), diff: after.map((v, q) => v - before[q]), stat }
})
window.applyEquip = (i, z, plan) => {
  const changed = asHero(i, z, () => {
    const x = build(), bagPicks = plan.picks.filter(p => p.change && p.from === 'bag').map(p => state.bag[p.index])
    for (const p of plan.picks) if (p.change) { keep(x.g[p.k]); x.g[p.k] = p.t }
    state.bag = state.bag.filter(t => !bagPicks.includes(t))
    return plan.picks.filter(p => p.change).length
  })
  render()
  return changed
}
// Hero page: the 6 worn items of one build (null = empty), and taking one off (loose items go back to the bag).
window.gearOf = (i, z) => asHero(i, z, () => build().g.slice(0, 6))
window.unwearSlot = (i, z, k) => { asHero(i, z, () => { const x = build(); keep(x.g[k]); x.g[k] = null }); render() }
// Read a hero's kit (stats, skills) without changing which hero/build/target the studio has open.
window.kitQuiet = (i, z) => { const keep = [h, b, target]; try { return window.kit(i, z) } finally { [h, b, target] = keep } }

// Game ids → studio slots for every entry point that takes a hero (Normal heroes: game 30–49 = slot 15–34).
for (const k of ['kit', 'compareRelic', 'wearRelic', 'main29', 'heroRole', 'codexBuild', 'recommendSets', 'planEquip', 'applyEquip', 'openLobbyBuild', 'gearOf', 'unwearSlot']) {
  const f = window[k]; window[k] = (i, ...rest) => f(toSlot(i), ...rest)
}
