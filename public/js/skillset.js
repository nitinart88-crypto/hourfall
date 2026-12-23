// ===== สกิลฮีโร่ Rare 15 ตัว + กติกาต่อสู้กลาง =====
// ใช้ร่วมกัน: studio.html (หน้าปรับแต่งสกิล), Story / หอคอย / เหมือง (js/adventure.js), สะพาน (js/bridge.js) และตัวจำลองสมดุล (Node)
// แก้ตัวเลขสกิลที่ SK_ROWS ที่เดียว ข้อความ ดาเมจ และ AI ตามไปเองทั้งหมด
// แถวสกิล: [ชื่อ, เป้า, ค่าที่ใช้ (a ATK, m MATK, d DEF, h HP), แรง %, คูลดาวน์วินาที, ชนิด (เสียง/สี), ผล, ข้อความ]
// เป้า: s เดี่ยว · l แนวเดียวกัน · f แถวหน้า · b แถวหลัง · 2/3/4 สุ่ม · a ทั้งหมด · t ทั้งทีม · F เพื่อนแถวหน้า · p เพื่อน 1 ตัว · m ตัวเอง
// ข้อความ: {r} แรง  {v} ค่าบัฟ/ดีบัฟ  {w} ค่าที่สอง  {c} โอกาส (โตตามเลเวล)
const SK_ROWS=[
[ // Kiran
['เข็มวินาที','s','a',205,30,'hit',{},'เดี่ยว {r}% ATK'],
['เสี้ยวศูนย์','s','a',185,26,'hit',{hits:3},'เดี่ยว 3 ครั้งรวม {r}% ATK · คิดคริแยกทุกครั้ง'],
['ก้าวข้ามวินาที','s','a',145,33,'hit',{v:30,self:['spd']},'เดี่ยว {r}% ATK · SPD ตัวเอง +{v}% 2 รอบ'],
['วนกลับ','s','a',162,32,'hit',{killAgain:1},'เดี่ยว {r}% ATK · ล้มเป้าได้ เล่นต่ออีกครั้ง (รอบละ 1 ครั้ง)'],
['ม่านหยุดเวลา','a','a',110,38,'stun',{c:20,stop:'stun'},'ศัตรูทั้งหมด {r}% ATK · โอกาสสตัน {c}%'], // สกิลหมู่ของ Kiran (เดิมแถวหน้า 90% CD 47)
['ชิงวินาที','s','a',162,30,'hit',{cdSelf:9},'เดี่ยว {r}% ATK · ลดคูลดาวน์สกิลอื่นของตัวเอง 9 วิ']],
[ // Mava
['ระฆังคุ้มครอง','t','d',68,59,'ward',{shield:1},'โล่ทั้งทีม {r}% DEF'],
['กำแพงกังวาน','m','h',11,51,'front',{shield:1,taunt:'a'},'ล่อศัตรูทุกตัวให้ตี Mava 1 รอบ · โล่ตัวเอง {r}% HP'],
['หมัดระฆัง','s','d',165,30,'break',{w:40,ifShield:1},'เดี่ยว {r}% DEF · แรงขึ้นอีก {w}% ถ้ามีโล่อยู่'],
['ระลอกกระแทก','f','d',110,42,'crush',{},'แถวหน้า {r}% DEF'],
['ตีระฆังปลุก','t','',0,63,'ward',{v:45,team:['def']},'บัฟ DEF และ MDEF ทั้งทีม +{v}% 2 รอบ'],
['เสียงกล่อม','a','',0,59,'blizzard',{v:28,foe:['datk']},'ศัตรูทุกตัว ATK −{v}% 2 รอบ']],
[ // Oren
['ฝนกระดาษ','4','m',90,42,'wave',{},'สุ่ม 4 ตัว ตัวละ {r}% MATK'],
['ปีกพันชั้น','l','m',125,36,'wave',{},'แนวเดียวกัน (หน้า+หลัง) {r}% MATK'],
['อักษรพันธนาการ','b','m',75,51,'freeze',{c:40,stop:'freeze'},'แถวหลัง {r}% MATK · โอกาสตรึง {c}%'],
['หมึกปิดผนึก','s','m',150,33,'break',{foe:['seal'],n:1},'เดี่ยว {r}% MATK · ผนึกท่าพิเศษ 1 รอบ'],
['กระเรียนส่งสาร','3','m',88,38,'wave',{cdSelf:8},'สุ่ม 3 ตัว ตัวละ {r}% MATK · ลดคูลดาวน์สกิลอื่นของตัวเอง 8 วิ'],
['ยันต์กระดาษ','a','m',55,54,'wave',{v:25,foe:['wave']},'ทั้งหมด {r}% MATK · แปะยันต์ให้รับดาเมจหมู่เพิ่ม {v}% 2 รอบ']],
[ // Lumi
['เย็บบาดแผล','p','m',170,30,'mend',{heal:1},'ฮีลเพื่อน HP ต่ำสุด {r}% MATK'],
['พรมชีวิต','t','m',95,51,'heal',{heal:1},'ฮีลทั้งทีม {r}% MATK'],
['เลาะปม','t','m',75,42,'heal',{heal:1,cleanse:9,team:['ward'],v:1},'ล้างสถานะทั้งทีม · กันสถานะครั้งถัดไป · ฮีล {r}% MATK'],
['เก็บตะเข็บ','s','m',120,30,'hit',{w:40,give:1},'เดี่ยว {r}% MATK · คืน HP {w}% ของดาเมจให้เพื่อน HP ต่ำสุด'],
['ผืนผ้าป้องกัน','t','m',80,59,'ward',{shield:1},'โล่ทั้งทีม {r}% MATK'],
['ปมผูกพัน','p','',0,68,'ward',{v:20,ally:['bond']},'ผูกเพื่อน 1 ตัว 2 รอบ · รอดตาย 1 ครั้ง เหลือ HP {v}%']],
[ // Tev
['เร่งสุดขีด','t','',0,63,'ward',{v:25,team:['spd']},'บัฟ SPD ทั้งทีม +{v}% 2 รอบ'],
['ส่งไม้ต่อ','p','',0,72,'ward',{baton:1},'เพื่อนที่โจมตีแรงสุด ได้เล่นอีกครั้งในรอบนี้'],
['พายุคู่','l','a',130,33,'wave',{},'แนวเดียวกัน (หน้า+หลัง) {r}% ATK'],
['วงล้อผ่าเมฆ','b','a',118,38,'wave',{},'แถวหลัง {r}% ATK'],
['แรงต้านอากาศ','f','a',65,42,'crush',{v:15,foe:['datk']},'แถวหน้า {r}% ATK · ATK เป้า −{v}% 2 รอบ'],
['วังวน','a','a',45,54,'blizzard',{c:20,stop:'freeze'},'ทั้งหมด {r}% ATK · โอกาสตรึง {c}%']],
[ // Veyra
['กระจกซ้อน','s','m',190,27,'hit',{hits:2},'เดี่ยว 2 ครั้งรวม {r}% MATK'],
['เงาตามตัว','b','m',115,41,'wave',{},'แถวหลัง {r}% MATK'],
['ฝนเศษแก้ว','a','m',75,47,'wave',{},'ทั้งหมด {r}% MATK'],
['ผิวกระจกร้าว','f','m',75,42,'crush',{v:30,foe:['dmdef']},'แถวหน้า {r}% MATK · ลด MDEF {v}% 2 รอบ'],
['ห้องกระจก','3','m',60,51,'freeze',{c:24,stop:'freeze'},'สุ่ม 3 ตัว ตัวละ {r}% MATK · โอกาสแช่แข็ง {c}%'],
['กระจกลวง','p','m',150,51,'ward',{mirror:1,pick:'front'},'ตั้งกระจกให้เพื่อนแถวหน้า · กันการโจมตี 1 ครั้ง และสะท้อน {r}% MATK']],
[ // Bron
['เปลือกอัญมณี','m','h',12,51,'front',{shield:1,w:60,boom:1},'โล่ตัวเอง {r}% HP · แตกแล้วระเบิดใส่แถวหน้า {w}% DEF'],
['กำแพงม่วง','F','d',95,54,'front',{shield:1},'โล่เพื่อนแถวหน้า {r}% DEF'],
['หมัดผลึก','s','d',150,30,'hit',{w:30,ifLow:1},'เดี่ยว {r}% DEF · แรงขึ้นอีก {w}% เมื่อ HP ตัวเองต่ำกว่าครึ่ง'],
['พื้นปริแตก','a','d',60,47,'crush',{},'ทั้งหมด {r}% DEF'],
['เขาผลึก','l','d',90,38,'break',{v:30,foe:['ddef']},'แนวเดียวกัน {r}% DEF · ลด DEF เป้า {v}% 2 รอบ'],
['สะเทือนขวัญ','f','d',60,51,'stun',{c:35,stop:'stun'},'แถวหน้า {r}% DEF · โอกาสสตัน {c}%']],
[ // Nima
['เพลงนิทรา','3','m',55,51,'blizzard',{c:28,stop:'sleep'},'สุ่ม 3 ตัว ตัวละ {r}% MATK · โอกาสหลับ {c}%'],
['หมอกฝัน','b','m',98,42,'wave',{v:30,foe:['accup']},'แถวหลัง {r}% MATK · เป้าติดสถานะง่ายขึ้น {v}% 2 รอบ'],
['พิษแมงกะพรุน','f','m',54,38,'poison',{dot:'poison'},'แถวหน้า ติดพิษ {r}% MATK ต่อรอบ 3 รอบ'],
['ปลุกผวา','s','m',165,30,'hit',{wake:1},'เดี่ยว {r}% MATK · เป้าที่หลับอยู่โดน 2 เท่าแล้วตื่น'],
['แสงปลอบโยน','t','',0,59,'ward',{v:32,team:['matk']},'บัฟ MATK ทั้งทีม +{v}% 2 รอบ'],
['ฟองฝัน','a','m',56,47,'wave',{w:60,ifAil:1},'ทั้งหมด {r}% MATK · ตัวที่ติดสถานะโดนแรงขึ้น {w}%']],
[ // Roux
['ก้าวซ้อน','s','a',180,26,'hit',{hits:3},'เดี่ยว 3 ครั้งรวม {r}% ATK'],
['จังหวะซ้ำ','s','a',60,42,'hit',{w:135,follow:1},'เดี่ยว {r}% ATK · เพื่อนที่แรงสุดโจมตีตามทันที {w}%'],
['เปิดฟลอร์','t','',0,63,'ward',{v:35,team:['crit']},'บัฟโอกาสคริทั้งทีม +{v}% 2 รอบ'],
['เร่งจังหวะ','t','',0,63,'ward',{v:70,team:['critd']},'บัฟ CRI DMG ทั้งทีม +{v}% 2 รอบ'],
['ริบบิ้นผูกวิญญาณ','s','a',155,32,'drain',{w:30,drain:1},'เดี่ยว {r}% ATK · ฟื้น HP {w}% ของดาเมจ'],
['ระบำดูดพลัง','f','a',95,42,'drain',{w:20,drain:1},'แถวหน้า {r}% ATK · ฟื้น HP {w}% ของดาเมจ']],
[ // Sile
['ปีกกระจก','b','m',130,41,'wave',{strip:1},'แถวหลัง {r}% MATK · ลบบัฟ 1 อย่าง'],
['รอยร้าววิญญาณ','s','m',120,33,'break',{v:35,foe:['dmdef','wound']},'เดี่ยว {r}% MATK · ลด MDEF {v}% และฟื้น HP ไม่ได้ 2 รอบ'],
['เกล็ดพิษ','4','m',30,42,'poison',{dot:'poison'},'สุ่ม 4 ตัว ติดพิษ {r}% MATK ต่อรอบ 3 รอบ'],
['ปีกนับพัน','a','m',55,44,'wave',{w:55,ifPoison:1},'ทั้งหมด {r}% MATK · ตัวที่ติดพิษโดนแรงขึ้น {w}%'],
['พรากวิญญาณ','s','m',150,32,'drain',{w:30,drain:1},'เดี่ยว {r}% MATK · ฟื้น HP {w}% ของดาเมจ'],
['แสงผ่านกระจก','l','m',125,36,'wave',{},'แนวเดียวกัน (หน้า+หลัง) {r}% MATK']],
[ // Ashen
['ดาวระเบิด','f','m',105,42,'wave',{},'แถวหน้า {r}% MATK'],
['เปลวสุริยะ','l','m',45,36,'burn',{dot:'burn'},'แนวเดียวกัน ติดไฟ {r}% MATK ต่อรอบ 3 รอบ'],
['ดาวพุ่งชน','s','m',185,30,'hit',{},'เดี่ยว {r}% MATK'],
['ดาวตกคู่','2','m',115,36,'wave',{},'สุ่ม 2 ตัว ตัวละ {r}% MATK'],
['ราชโองการ','m','',0,68,'ward',{v:45,self:['matk'],again:1},'MATK ตัวเอง +{v}% 2 รอบ · แล้วเล่นต่อทันที'],
['สุริยคราส','s','m',140,32,'burn',{ifBurn:1},'เดี่ยว {r}% MATK · เป้าที่ติดไฟโดนคริแน่นอน']],
[ // Tala
['กางป้อม','t','',0,63,'ward',{v:28,team:['taken']},'ทั้งทีมรับดาเมจ −{v}% 2 รอบ'],
['แผ่นเกราะ','p','h',14,38,'front',{shield:1},'โล่เพื่อน HP ต่ำสุด {r}% HP ของ Tala'],
['ซ่อมฉุกเฉิน','p','h',11,38,'mend',{heal:1},'ฮีลเพื่อน HP ต่ำสุด {r}% HP ของ Tala'],
['ล้างระบบ','m','h',12,42,'front',{shield:1,cleanse:9,taunt:'f'},'ล้างสถานะตัวเอง · โล่ {r}% HP · ล่อศัตรูแถวหน้า 1 รอบ'],
['กระดองพุ่ง','s','d',195,30,'hit',{},'เดี่ยว {r}% DEF'],
['บดเกราะ','s','d',135,33,'break',{v:40,foe:['ddef']},'เดี่ยว {r}% DEF · ลด DEF เป้า {v}% 2 รอบ']],
[ // Pico
['โฉบโจมตี','s','a',165,27,'hit',{hits:2},'เดี่ยว 2 ครั้งรวม {r}% ATK'],
['ปีกเฟืองคู่','3','a',80,38,'wave',{},'สุ่ม 3 ตัว ตัวละ {r}% ATK'],
['ปรับจูนอาวุธ','t','',0,63,'ward',{v:32,team:['atk']},'บัฟ ATK ทั้งทีม +{v}% 2 รอบ'],
['โดรนคุ้มกัน','p','',0,51,'ward',{v:50,ally:['drone'],pick:'best'},'เพื่อนที่แรงสุดได้โดรน 2 รอบ · ยิงตามทุกครั้งที่โจมตี {v}%'],
['สนามแม่เหล็ก','b','a',65,42,'crush',{v:30,foe:['ddef']},'แถวหลัง {r}% ATK · ลด DEF {v}% 2 รอบ'],
['รบกวนวงจร','s','a',135,33,'break',{strip:1,foe:['seal'],n:1},'เดี่ยว {r}% ATK · ลบ 1 บัฟ และผนึกท่าพิเศษ 1 รอบ']],
[ // Senna
['ใบไม้ฟื้นชีวิต','t','m',38,54,'heal',{regen:1},'ฟื้น HP ทั้งทีม {r}% MATK ต่อรอบ 3 รอบ'],
['น้ำค้างเช้า','p','m',88,33,'mend',{heal:1,two:1},'ฮีลเพื่อน HP ต่ำสุด 2 ตัว ตัวละ {r}% MATK'],
['พายุใบแปะก๊วย','3','m',104,36,'wave',{},'สุ่ม 3 ตัว ตัวละ {r}% MATK'],
['ละอองเกสร','a','m',36,47,'poison',{dot:'poison'},'ทั้งหมด ติดพิษ {r}% MATK ต่อรอบ 3 รอบ'],
['รากไม้พันธนาการ','f','m',85,51,'freeze',{c:40,stop:'freeze'},'แถวหน้า {r}% MATK · โอกาสตรึง {c}%'],
['ชำระผืนป่า','t','m',65,47,'heal',{heal:1,cleanse:1,v:25,team:['healup']},'ล้าง 1 สถานะทั้งทีม · ฮีล {r}% MATK · รับฮีลแรงขึ้น {v}% 2 รอบ']],
[ // Voss
['พลิกนาฬิกา','s','m',135,32,'hit',{extend:1},'เดี่ยว {r}% MATK · ยืดดีบัฟทุกอย่างบนเป้าอีก 1 รอบ'],
['ทรายหยุดนิ่ง','b','m',55,51,'freeze',{c:40,stop:'freeze'},'แถวหลัง {r}% MATK · โอกาสตรึง {c}%'],
['มอบวินาที','t','',0,42,'ward',{v:15,team:['spd'],cdTeam:15},'ลดคูลดาวน์ทุกสกิลของเพื่อนทั้งทีม 15 วิ · SPD +{v}% 2 รอบ'],
['ย้อนบาดแผล','p','',0,38,'mend',{w:40,rewind:1},'คืน HP ให้เพื่อน 1 ตัว {w}% ของที่เสียใน 2 รอบล่าสุด'],
['พายุทราย','f','m',52,38,'poison',{dot:'rust'},'แถวหน้า กัดกร่อน {r}% MATK ต่อรอบ 3 รอบ'],
['กาลเวลาผุกร่อน','a','m',40,51,'crush',{v:20,foe:['ddef','dmdef']},'ทั้งหมด {r}% MATK · ลด DEF และ MDEF {v}% 2 รอบ']]]
// ไอคอนชนิดสกิลของระบบเดิม (ใช้กับเอฟเฟกต์ในหน้าดวลและหน้าฮีโร่)
const SK_TYPE={hit:['✧','#fff294'],break:['⛓','#ff8d48'],crush:['⛓','#ff8d48'],stun:['★','#ffdf44'],freeze:['❄','#66ecff'],blizzard:['❄','#66ecff'],ward:['⬡','#5adfff'],front:['⬡','#5adfff'],heal:['✚','#60ffab'],mend:['✚','#60ffab'],wave:['✦','#caa4ff'],drain:['♥','#ff7aba'],poison:['☠','#acff50'],burn:['♨','#ff6438']}
const SK_FX={break:'sunder',front:'guard'}
const SK_TARGET={s:'เดี่ยว',l:'แนวเดียวกัน',f:'แถวหน้า',b:'แถวหลัง',2:'สุ่ม 2',3:'สุ่ม 3',4:'สุ่ม 4',a:'ทั้งหมด',t:'ทั้งทีม',F:'เพื่อนแถวหน้า',p:'เพื่อน',m:'ตัวเอง'}
const SK_SUPPORT='tFpm'
// Passive ชุดกลาง 24 แบบ: [ชื่อ, ช่องค่าสถานะ, หมวด, ค่า Lv.5, คำอธิบาย] · ลำดับ = ช่องใน assets/ui/skill-passive.webp
const PV=[['พลังกาย',0,'โจมตี',12,'ATK'],['พลังเวท',15,'โจมตี',12,'MATK'],['สายตาคม',4,'โจมตี',12,'โอกาสคริ'],['จุดตาย',5,'โจมตี',35,'CRI DMG'],['ทะลวงเกราะ',13,'โจมตี',26,'เจาะ DEF'],['ทะลวงเวท',17,'โจมตี',22,'เจาะ MDEF'],['คลื่นกระหน่ำ',12,'โจมตี',16,'ดาเมจหมู่'],['แผลลึก',14,'โจมตี',40,'ดาเมจต่อเนื่อง'],['ซ้ำเติม',18,'โจมตี',20,'แรงขึ้นใส่เป้าติดสถานะ'],['ปิดฉาก',19,'โจมตี',22,'แรงขึ้นใส่เป้า HP ต่ำกว่าครึ่ง'],['ดูดเลือด',11,'โจมตี',10,'ดูดเลือด'],['พลังชีวิต',2,'ป้องกัน',15,'HP'],
['เกราะหนา',1,'ป้องกัน',15,'DEF'],['ม่านเวท',16,'ป้องกัน',20,'MDEF'],['โล่แกร่ง',8,'ป้องกัน',25,'โล่แรง'],['ใจแกร่ง',6,'ป้องกัน',40,'ต้านสถานะ'],['กายเหล็ก',20,'ป้องกัน',12,'ลดดาเมจที่รับ'],['หนามสะท้อน',21,'ป้องกัน',30,'สะท้อนดาเมจ'],
['ฝีเท้าไว',3,'สนับสนุน',12,'SPD'],['เร่งสกิล',10,'สนับสนุน',15,'ลดคูลดาวน์'],['แม่นยำ',9,'สนับสนุน',25,'แม่นสถานะ'],['ผู้ส่งเสริม',22,'สนับสนุน',25,'บัฟแรงขึ้น'],['มือเยียวยา',7,'สนับสนุน',20,'ฮีลแรง'],['โล่เยียวยา',23,'สนับสนุน',40,'ฮีลเกินกลายเป็นโล่']]
const PV_OF=[[0,2,3,4,10,18],[4,11,12,14,15,17],[1,5,6,18,19,20],[1,13,14,18,22,23],[0,2,18,19,20,21],[2,3,5,6,19,20],[6,12,14,16,17,20],[1,7,8,19,20,21],[2,3,10,18,19,21],[1,6,7,9,10,18],[1,2,3,5,6,7],[4,11,12,14,16,22],[0,2,18,19,20,21],[1,6,7,20,22,23],[1,5,7,18,20,21]]
// Build เริ่มต้น A/B: ช่อง Active 3 ช่อง แล้วช่อง Passive 3 ช่อง (0–5)
const SK_BUILDS=[[[[0,4,5],[1,2,3]],[[1,2,3],[5,0,4]]],[[[0,1,4],[2,3,1]],[[1,2,3],[5,0,2]]],[[[0,1,5],[2,0,1]],[[2,3,4],[5,4,3]]],[[[0,1,2],[4,0,5]],[[4,5,3],[2,0,1]]],[[[0,1,4],[2,3,5]],[[2,3,5],[1,4,2]]],[[[0,1,3],[0,1,2]],[[2,4,5],[3,5,4]]],[[[0,1,5],[1,2,3]],[[2,3,4],[1,0,5]]],[[[0,3,5],[4,2,0]],[[1,2,4],[1,3,5]]],[[[1,2,3],[5,4,3]],[[0,4,5],[0,1,2]]],[[[1,2,3],[2,1,0]],[[0,4,5],[0,3,4]]],[[[0,1,5],[5,2,4]],[[2,3,4],[1,2,0]]],[[[0,1,2],[3,5,1]],[[3,4,5],[2,0,4]]],[[[2,3,5],[5,3,2]],[[0,1,4],[0,1,4]]],[[[0,1,5],[4,0,5]],[[2,3,4],[1,2,3]]],[[[1,2,3],[4,5,3]],[[0,4,5],[2,1,0]]]]
// Story / หอคอย / เหมืองใช้ Active ได้ 2 อัน · ลำดับในชุดแนะนำที่พักไว้ใช้เฉพาะสะพาน (เลือกจากผลจำลอง)
const SK_REST=[[2,1],[1,2],[2,1],[1,1],[1,1],[1,0],[2,1],[2,0],[2,1],[0,0],[0,0],[2,0],[1,0],[0,0],[0,0]]
const skGrow=(x,l)=>Math.round(x*(1+.09*(l-1))),skGrowV=(x,l)=>Math.round(x*(1+.07*(l-1))),skGrowC=(x,l)=>x+4*(l-1)
// สกิลหนึ่งใบที่เลเวล l: ตัวเลขจริงพร้อมข้อความ
function skAt(i,q,l=1,amp=1){let [name,t,st,r,cd,type,e,tx]=SK_ROWS[i][q],R=Math.round(skGrow(r,l)*amp),v=e.v?skGrowV(e.v,l):0,w=e.w?skGrowV(e.w,l):0,c=e.c?skGrowC(e.c,l):0
 if(e.team?.includes('ward'))v=1
 let support=SK_SUPPORT.includes(t),multi='lfb234a'.includes(t)
 return {hero:i,slot:q,lv:l,name,t,st,r:R,v,w,c,cd,type,e,support,multi,heal:!!(e.heal||e.regen||e.rewind),shield:!!(e.shield||e.mirror),fx:type==='hit'?(st==='m'?'hit':e.hits===3?'triple':'double'):SK_FX[type]||type,all:multi,icon:SK_TYPE[type][0],color:SK_TYPE[type][1],note:tx.replace(/\{(\w)\}/g,(x,k)=>({r:R,v,w,c})[k])}}
// สกิลของฮีโร่ที่พักอยู่ (Normal) ยังใช้ข้อมูลเดิม แปลงให้เล่นกับกติกาใหม่ได้
function skOld(name,type,rate,cd,magic,amp=1){let t={wave:'a',blizzard:'a',crush:'a',heal:'t',ward:'t',front:'F',mend:'p'}[type]||'s',st=magic?'m':'a',support=SK_SUPPORT.includes(t),heal=['heal','mend'].includes(type),shield=['ward','front'].includes(type)
 let e=heal?{heal:1}:shield?{shield:1}:['stun','freeze','blizzard'].includes(type)?{stop:type==='stun'?'stun':'freeze'}:['break','crush'].includes(type)?{foe:['ddef','dmdef']}:['poison','burn'].includes(type)?{dot:type}:type==='drain'?{drain:1}:{},dot=!!e.dot,R=Math.round(rate*amp*(dot?.4:1)),c={stun:45,freeze:40,blizzard:22}[type]||0
 return {slot:0,lv:1,name,t,st,r:R,v:30,w:50,c,cd:14+cd*6,type,e,support,multi:t==='a',heal,shield,fx:SK_FX[type]||type,all:t==='a',icon:SK_TYPE[type][0],color:SK_TYPE[type][1],note:SK_TARGET[t]+' '+R+'% '+(magic?'MATK':'ATK')}}
const skIcon=(i,q)=>`background-image:url(assets/ui/skill-active.webp);background-size:600% 1500%;background-position:${q*20}% ${(i/14*100).toFixed(3)}%`
const skPic=(i,q,n=46)=>`<i class=skI role=img style="${n?`width:${n}px;height:${n}px;`:''}${skIcon(i,q)}"></i>`
const skImg=(v,n=46)=>v.hero<15?skPic(v.hero,v.slot,n):spell(v.hero,v.old||0,n||46)
const pvPic=(p,n=46)=>`<i class=skI role=img style="${n?`width:${n}px;height:${n}px;`:''}${pvIcon(p)}"></i>`
const pvIcon=p=>`background-image:url(assets/ui/skill-passive.webp);background-size:600% 400%;background-position:${p%6*20}% ${(Math.floor(p/6)/3*100).toFixed(3)}%`

// ---------- กติกาต่อสู้ ----------
// a (สนาม): {team, foes, T (เวลาปัจจุบัน: เลขรอบ หรือวินาทีบนสะพาน), L (ความยาว 1 รอบ), say(u,ข้อความ,สี,ชนิด,คริ), el(u,f) ตัวคูณธาตุ, rnd(), taunt}
// u (ฮีโร่): {i, st:{a,m,d,h}, v (ค่าสถานะ 24 ช่อง), skills, cd, hp, full, shield, spd, front, lane, buffs:[], innate(u,f) ตัวคูณติดตัว}
const BR=(()=>{
const live=u=>u&&u.hp>0,rows={ddef:'ลด DEF',dmdef:'ลด MDEF',datk:'ATK ลด',seal:'ผนึกท่า',wound:'ฟื้นไม่ได้',wave:'ยันต์',accup:'หมอกฝัน'}
const val=(a,u,k)=>(u.buffs||[]).reduce((m,b)=>b.k===k&&b.until>a.T?Math.max(m,b.v):m,0)
const has=(a,u,k)=>(u.buffs||[]).some(b=>b.k===k&&b.until>a.T)
function add(a,u,k,v,n){u.buffs??=[];let until=a.T+n*a.L,o=u.buffs.find(b=>b.k===k&&b.until>a.T);if(o){if(v>=o.v){o.v=v;o.until=Math.max(o.until,until)}else if(v===o.v)o.until=until}else u.buffs.push({k,v,until})}
const tidy=a=>[...a.team,...a.foes].forEach(u=>{if(u.buffs)u.buffs=u.buffs.filter(b=>b.until>a.T)})
const stat=(a,u,k)=>(u.st[k]||0)*(1+(k==='a'?val(a,u,'atk'):k==='m'?val(a,u,'matk'):k==='d'?val(a,u,'def'):0)/100)*(k==='a'||k==='m'?1-val(a,u,'hweak')/100:1)
const ail=(a,f)=>!!(f.stop||f.dots?.length||(f.buffs||[]).some(b=>rows[b.k]&&b.until>a.T))
const poisoned=f=>!!f.dots?.some(d=>d.kind==='poison'||d.kind==='rust'),burning=f=>!!f.dots?.some(d=>d.kind==='burn')
const weak=l=>l.filter(live).sort((x,y)=>x.hp/x.full-y.hp/y.full)[0]
const power=(a,u)=>Math.max(stat(a,u,'a'),stat(a,u,'m'))*(1+Math.min(100,u.v[4])/100*(u.v[5]/100-1))
const best=(a,u)=>a.team.filter(h=>live(h)&&h!==u).sort((x,y)=>power(a,y)-power(a,x))[0]
const row=(a,f)=>{let l=a.foes.filter(x=>live(x)&&!!x.front===f);return l.length?l:a.foes.filter(live)}
// เป้าของสกิล · e = เป้าที่ผู้เล่นเลือก
function targets(a,u,e,t){let F=a.foes.filter(live);if(!F.length)return []
 if(!live(e))e=F[0]
 if(t==='s')return [e];if(t==='a')return F;if(t==='f')return row(a,true);if(t==='b')return row(a,false)
 if(t==='l'){let o=F.filter(x=>!!x.front!==!!e.front).sort((x,y)=>Math.abs(x.lane-e.lane)-Math.abs(y.lane-e.lane))[0];return o?[e,o]:[e]}
 let rest=F.filter(x=>x!==e);for(let i=rest.length-1;i>0;i--){let j=Math.floor(a.rnd()*(i+1));[rest[i],rest[j]]=[rest[j],rest[i]]}
 return [e,...rest].slice(0,+t)}
function allies(a,u,s){let T=a.team.filter(live),e=s.e
 if(s.t==='t')return T;if(s.t==='m')return [u];if(s.t==='F'){let l=T.filter(h=>h.front);return l.length?l:T}
 if(e.baton||e.pick==='best'){let b=best(a,u);return [b||u]}
 if(e.pick==='front'){let l=T.filter(h=>h.front);return [weak(l.length?l:T)]}
 if(e.rewind)return [T.slice().sort((x,y)=>lost(y)-lost(x))[0]]
 if(e.ally?.includes('bond')){let l=T.filter(h=>!has(a,h,'bond'));return [weak(l.length?l:T)]}
 let l=T.slice().sort((x,y)=>x.hp/x.full-y.hp/y.full);return l.slice(0,e.two?2:1)}
const lost=h=>(h.lost||0)+(h.lost0||0)
// ตัวคูณเกราะ: ศัตรูทุกตัวมี DEF/MDEF 100 (บอส 140) คิดเป็นค่าตั้งต้น ×1 · เจาะเกราะและดีบัฟลดเกราะจึงเพิ่มดาเมจจริง
function armour(a,u,f,mag){let D=f.D||100,red=Math.min(80,val(a,f,mag?'dmdef':'ddef'))/100,p=Math.min(80,u.v[mag?17:13]||0)/100;return (100+D)/(100+D*(1-red)*(1-p))}
function factor(a,u,f,st,multi){return a.el(u,f)*(u.innate?u.innate(u,f,a):1)*armour(a,u,f,st==='m')*(multi?(1+(u.v[12]||0)/100)*(1+val(a,f,'wave')/100):1)*(ail(a,f)?1+(u.v[18]||0)/100:1)*(f.hp<f.full/2?1+(u.v[19]||0)/100:1)*(f.guard?1-(f.guardK||.4):1)*(a.boost||1)}
const critK=(a,u)=>[Math.min(100,(u.v[4]||0)+val(a,u,'crit')),((u.v[5]||150)+val(a,u,'critd'))/100]
// ดาเมจ 1 ครั้งใส่ศัตรู
function hurtFoe(a,u,f,raw,color,type,crit){let d=Math.max(1,Math.round(raw));if(f.hp<=0)return 0;f.hp=Math.max(0,f.hp-d);a.say(f,d,color,type,crit);return d}
function strike(a,u,f,rate,st,o={}){if(!u.foe&&has(a,u,'hblind')&&a.rnd()*100<val(a,u,'hblind')){a.say(f,'พลาด','#dfe3ee','');return 0}let [cp,cm]=critK(a,u),crit=o.force||a.rnd()*100<cp,d=stat(a,u,st)*rate/100*factor(a,u,f,st,o.multi)*(crit?cm:1)*(o.k||1),n=hurtFoe(a,u,f,d,o.color,o.type,crit);if(u.gem>=0&&n)gemHit(a,u,f,d,crit);if(u.v[11]&&n)restore(a,u,n*u.v[11]/100,u,true);return n}
// อัญมณีระดับ 3 (js/gem.js): 0 ไฟทุกครั้งที่ 4 · 5 คริลดคูลดาวน์ · 1 ฟื้นเมื่อ HP ต่ำ (takeHit) · 2 สกิลเพิ่ม SPD · 4 สกิลติดไฟ (gemSkill) · 3 สะท้อนเป็นค่า v[21]
function gemHit(a,u,f,d,crit){if(u.gem===0){u.gn=(u.gn||0)+1;if(u.gn%4===0&&live(f))hurtFoe(a,u,f,d*.25,'#ff8a3c','burn')}
 else if(u.gem===5&&crit&&!(u.gt>a.T)&&u.cd.some(c=>c>0)){u.gt=a.T+a.L*.999;{let q=a.L>1?.6:2;u.cd=u.cd.map(c=>Math.max(0,c-q));a.say(u,'CD −'+q+' วิ','#d9a8ff','')}}}
function gemSkill(a,u,hit){if(u.gem===2){add(a,u,'spd',15,1)}
 else if(u.gem===4&&hit)for(let [f,sum] of hit)if(live(f)&&sum>0){let d=Math.max(1,Math.round(sum*.06)),o=f.dots?.find(x=>x.kind==='burn');f.dots??=[];if(o){o.dmg=Math.max(o.dmg,d);o.left=Math.max(o.left,3)}else f.dots.push({kind:'burn',dmg:d,left:3})}}
function restore(a,h,val0,src,quiet){if(!live(h))return 0;if(h.foe&&has(a,h,'wound')){a.say(h,'ฟื้นไม่ได้','#c9a0ff','');return 0}
 let q=Math.round(val0*(quiet?1:1+(src?.v?.[7]||0)/100)*(1+val(a,h,'healup')/100)),get=Math.min(q,h.full-h.hp);h.hp+=get;if(get>0)a.say(h,'+'+get,'#81ffac',quiet?'':'heal')
 let over=q-get;if(!quiet&&over>0&&src?.v?.[23])guard(a,h,over*src.v[23]/100);return get}
function guard(a,h,val0,src){if(!live(h))return 0;let q=Math.min(Math.round(val0*(1+(src?.v?.[8]||0)/100)),Math.max(0,Math.round(h.full*.6)-(h.shield||0)));if(q>0){h.shield=(h.shield||0)+q;a.say(h,'◆'+q,'#75eaff','ward')}return q}
// โอกาสติดสถานะ: หยุดการเล่นใช้ค่าในสกิล ดีบัฟอื่น 85% · แม่นยำคูณเพิ่ม · บอสต้านได้ครึ่งหนึ่ง
function lands(a,u,f,c,stop){if(stop&&(f.stop||f.safe>=a.T))return false;let p=c*(1+(u.v[9]||0)/100)*(1+val(a,f,'accup')/100);p=f.big?p*(stop?.4:.75):p;return a.rnd()*100<Math.min(stop?75:97,p*(1-(f.resist||0)/100))}
const stopName={stun:'สตัน',freeze:'ตรึง',sleep:'หลับ'}
// ใช้ผลของสกิลกับศัตรู 1 ตัวหลังโดนครั้งสุดท้าย
function afflict(a,u,f,s,dealt){let e=s.e,B=1+(u.v[22]||0)/100
 if(!live(f))return
 if(e.stop){if(lands(a,u,f,s.c,true)){a.stop?a.stop(f,e.stop):f.stop=e.stop;a.say(f,stopName[e.stop],SK_TYPE.freeze[1],'')}else if(f.safe<a.T||!f.safe)a.say(f,'ต้าน','#eee','')}
 for(let k of e.foe||[])if(lands(a,u,f,85)){add(a,f,k,s.v||1,e.n||2);a.say(f,rows[k],'#ffb38a','')}else a.say(f,'ต้าน','#eee','')
 if(e.dot&&lands(a,u,f,85)){let d=Math.round(stat(a,u,s.st)*s.r/100*factor(a,u,f,s.st,s.multi)*(1+(u.v[14]||0)/100)),o=f.dots?.find(x=>x.kind===e.dot);f.dots??=[];if(o){o.dmg=Math.max(o.dmg,d);o.left=3}else f.dots.push({kind:e.dot,dmg:d,left:3})}
 if(e.extend){(f.buffs||[]).forEach(b=>{if(rows[b.k]&&b.until>a.T)b.until+=a.L});f.dots?.forEach(d=>d.left++)}}
// ใช้สกิลโจมตี: part = จังหวะที่ k จาก n (Story Mode โดนตามท่าจริง) · list = เป้าที่เลือกไว้ตั้งแต่เริ่มท่า
function attack(a,u,s,list,part){let last=!part||part.k===part.n-1,cut=part?part.n:1,e=s.e,sum=0,T=list.filter(live)
 if(!part||part.k===0){if(e.strip)T.forEach(f=>{if(f.guard){f.guard=false;a.say(f,'ลบบัฟ','#ffe9a8','')}})}
 for(let f of T){let k=1,force=false
  if(s.r&&!e.dot){
   if(e.ifShield&&u.shield>0)k*=1+s.w/100;if(e.ifLow&&u.hp<u.full/2)k*=1+s.w/100;if(e.ifAil&&ail(a,f))k*=1+s.w/100;if(e.ifPoison&&poisoned(f))k*=1+s.w/100
   if(e.wake&&f.stop==='sleep'){k*=2;if(last){f.stop=null;f.safe=a.T}}
   if(e.ifBurn&&burning(f))force=true
   let n=strike(a,u,f,s.r/cut,s.st,{multi:s.multi,k,force,color:s.color,type:s.type==='burn'?'':s.type});sum+=n;if(u.gem===4){if(!part||part.k===0&&!(u.gm?.has(f)))(u.gm??=new Map()).set(f,0);u.gm?.set(f,(u.gm.get(f)||0)+n)}
   if(e.drain)restore(a,u,n*s.w/100,u,true);if(e.give)restore(a,weak(a.team),n*s.w/100,u)}
  if(last){f.guard=false;afflict(a,u,f,s)}}
 if(last){finishSkill(a,u,s,list);if(u.gem>=0){gemSkill(a,u,u.gm);u.gm=null}}
 return sum}
// ผลข้างเคียงของผู้ใช้หลังจบท่า
function finishSkill(a,u,s,list){let e=s.e,B=1+(u.v[22]||0)/100
 for(let k of e.self||[])add(a,u,k,Math.round(s.v*B),2)
 if(e.cdSelf)u.cd=u.cd.map((c,q)=>q===s.q?c:Math.max(0,c-e.cdSelf))
 if(e.killAgain&&list?.some(f=>f.hp<=0)&&!u.kx){u.kx=1;u.again=1}
 if(e.again)u.again=1
 if(e.follow){let h=best(a,u),f=live(list?.[0])?list[0]:a.foes.find(live);if(h&&f){a.say(h,'ตามจังหวะ!','#ffd686','');strike(a,h,f,s.w,h.st.m>h.st.a?'m':'a',{color:s.color,type:'hit'})}}
 drones(a,u,live(list?.[0])?list[0]:null)}
function drones(a,u,f){let v=val(a,u,'drone');f=f||a.foes.find(live);if(v&&f)strike(a,u,f,v,u.st.m>u.st.a?'m':'a',{color:'#ffb066',type:'hit'})}
// สกิลช่วยทีม
function support(a,u,s){let L=allies(a,u,s),e=s.e,B=1+(u.v[22]||0)/100,amount=stat(a,u,s.st)*s.r/100
 for(let h of L){if(!h)continue
  if(e.cleanse){let bad=(h.ails||[]);h.ails=bad.slice(e.cleanse);if(bad.length)a.say(h,'ล้างสถานะ','#b9ffd9','heal')}
  if(e.heal)restore(a,h,amount,u)
  if(e.regen)add(a,h,'regen',Math.round(amount*(1+(u.v[7]||0)/100)),4)
  if(e.rewind)restore(a,h,lost(h)*s.w/100,u)
  if(e.shield){guard(a,h,amount,u);if(e.boom)h.boom=Math.round(stat(a,u,'d')*s.w/100)}
  for(let k of [...(e.team||[]),...(e.ally||[]),...(s.t==='m'?e.self||[]:[])]){let v=['ward','bond'].includes(k)?s.v:Math.round(s.v*B);add(a,h,k,v,2);a.say(h,({atk:'ATK ↑',matk:'MATK ↑',def:'DEF ↑',spd:'SPD ↑',crit:'คริ ↑',critd:'CRI DMG ↑',taken:'รับดาเมจ ↓',ward:'กันสถานะ',bond:'ผูกพัน',drone:'โดรน',healup:'รับฮีล ↑'})[k]||k,'#ffe08a','')}
  if(e.mirror){add(a,h,'mirror',Math.round(amount*B),2);a.say(h,'กระจก','#9fd8ff','ward')}
  if(e.cdTeam&&h!==u)h.cd=h.cd.map(c=>Math.max(0,c-e.cdTeam))
  if(e.baton&&h!==u)a.baton?a.baton(h):h.done?h.done=false:h.again=1}
 if(u.gem===2)gemSkill(a,u)
 if(e.taunt)a.taunt={u,until:a.T+a.L,front:e.taunt==='f'}
 if(e.again)u.again=1
 if(e.cdSelf)u.cd=u.cd.map((c,q)=>q===s.q?c:Math.max(0,c-e.cdSelf))}
// ศัตรูเลือกเป้า
function foeTarget(a,f){let t=a.taunt;if(t&&t.until>a.T&&live(t.u)&&(!t.front||f.front))return t.u
 let fr=a.team.filter(h=>live(h)&&h.front),pool=fr.length?fr:a.team.filter(live);return pool[(Math.floor(a.T/a.L)+f.j)%pool.length]}
// ฮีโร่รับดาเมจ (raw = ก่อนหักเกราะของฮีโร่ทุกอย่างที่เหลือ) · คืนค่าดาเมจที่เสียจริง
function takeHit(a,f,h,raw){
 raw*=(1-val(a,f,'datk')/100)*(1+val(a,h,'hbrk')/100)
 let m=val(a,h,'mirror');if(m){h.buffs=h.buffs.filter(b=>b.k!=='mirror');a.say(h,'สะท้อน!','#9fd8ff','ward');if(live(f))hurtFoe(a,h,f,m,'#9fd8ff','hit');return 0}
 raw*=(100+h.dv)/(100+h.dv*(1+val(a,h,'def')/100))*(1-Math.min(60,val(a,h,'taken')+(h.v[20]||0))/100)*(1-(h.soft||0));raw=Math.max(1,Math.round(raw))
 let had=h.shield||0,d=Math.max(0,raw-had);h.shield=Math.max(0,had-raw);h.hp=Math.max(0,h.hp-d);h.lost=(h.lost||0)+d
 a.say(h,d?'−'+d:'กันได้',d?'#ff9684':'#9fe4ff','',false)
 if(h.v[21]&&live(f))hurtFoe(a,h,f,raw*h.v[21]/100,'#d5dcea','')
 if(had&&!h.shield&&h.boom){let b=h.boom;h.boom=0;a.say(h,'ระเบิดผลึก!','#e3a6ff','');row(a,true).forEach(x=>hurtFoe(a,h,x,b,'#e3a6ff','wave'))}
 if(!h.hp){let b=val(a,h,'bond');if(b){h.buffs=h.buffs.filter(x=>x.k!=='bond');h.hp=Math.round(h.full*b/100);a.say(h,'ปมผูกพัน','#ffe08a','revive')}}
 if(h.gem===1&&!h.gu&&live(h)&&h.hp<h.full*.3){h.gu=1;restore(a,h,h.full*.12,null)}
 return d}
// สถานะที่มอนสเตอร์ใส่ฮีโร่ (ท่าพิเศษ): เลือดไหล, คูลดาวน์ช้า
function foeAfflict(a,f,h,kind,c){if(!live(h))return false;if(has(a,h,'ward')){h.buffs=h.buffs.filter(b=>b.k!=='ward');a.say(h,'กันสถานะ','#b9ffd9','ward');return false}
 if(a.rnd()*100>=c*(1-Math.min(90,h.v[6]||0)/100)){a.say(h,'ต้าน','#eee','');return false}
 if(kind==='bleed'){(h.ails??=[]).push({kind,dmg:Math.round(h.full*.03),left:2});a.say(h,'เลือดไหล','#ff8a8a','')}
 return true}
// สถานะจากมอนสเตอร์บทที่ 2 ใส่ฮีโร่ · kind: hbrk hslow hblind hweak hseal hfire (บัฟลบ v% n รอบ) · poison burn (v% HP สูงสุดต่อรอบ n รอบ) · stun freeze (ข้ามเทิร์น 1 รอบ)
const H_LABEL={hbrk:'DEF ลด',hslow:'SPD ลด',hblind:'ตาพร่า',hweak:'ATK ลด',hseal:'ผนึกสกิล',hfire:'ต้านไฟลด',poison:'ติดพิษ',burn:'ติดไฟ',stun:'สตัน',freeze:'แช่แข็ง'}
function heroAfflict(a,f,h,kind,c,v,n){if(!live(h))return false;if(has(a,h,'ward')){h.buffs=h.buffs.filter(b=>b.k!=='ward');a.say(h,'กันสถานะ','#b9ffd9','ward');return false}
 if(a.rnd()*100>=c*(1-Math.min(90,h.v[6]||0)/100))return false
 if(kind==='stun'||kind==='freeze'){if(h.stop||!a.team.some(x=>x!==h&&live(x)&&!x.stop))return false;h.stop=kind}
 else if(kind==='poison'||kind==='burn'){h.ails??=[];let d=Math.max(1,Math.round(h.full*v/100)),o=h.ails.find(x=>x.kind===kind);if(o){o.dmg=Math.max(o.dmg,d);o.left=n}else h.ails.push({kind,dmg:d,left:n})}
 else add(a,h,kind,v,n)
 a.say(h,H_LABEL[kind]||kind,kind==='poison'?'#a6f07a':kind==='burn'?'#ffad5c':'#ffb38a','');return true}
// ต้นรอบของฮีโร่: ฟื้นต่อเนื่อง เลือดไหล และบันทึก HP ที่เสีย
function heroTick(a,h,share=1){if(!live(h))return;let g=val(a,h,'regen');if(g)restore(a,h,g*share,null)
 if(h.ails?.length){let d=Math.round(h.ails.reduce((t,x)=>t+x.dmg,0)*share);h.hp=Math.max(1,h.hp-d);a.say(h,'−'+d,'#ff8a8a','');h.ails=h.ails.filter(x=>(x.left-=share)>1e-6)}}
function foeTick(a,f,share=1){if(!f.dots?.length||!live(f))return;for(let d of f.dots){hurtFoe(a,null,f,d.dmg*share,d.kind==='burn'?SK_TYPE.burn[1]:d.kind==='rust'?'#e2c06a':SK_TYPE.poison[1],d.kind==='burn'?'burn':'poison');d.left-=share}f.dots=f.dots.filter(d=>d.left>1e-6)}
// SPD เกิน 100: ทุก 1 = โอกาสเล่นซ้ำ 0.6% สูงสุด 45% (รอบละ 1 ครั้ง)
const swift=(a,h)=>Math.max(0,Math.min(45,(h.spd*(1+val(a,h,'spd')/100)-100)*.6))
// หลังฮีโร่เล่นจบ: คืน true ถ้าได้เล่นต่อ
function after(a,u){if(u.again){u.again=0;u.done=false;a.say(u,'เล่นต่อ!','#ffe08a','');return true}if(!u.ex&&a.rnd()*100<swift(a,u)){u.ex=1;u.done=false;a.say(u,'เล่นซ้ำ!','#9ff4ff','');return true}return false}
// ---------- AI (โหมดอัตโนมัติ สะพาน และตัวจำลอง) ----------
function guess(a,u,f,rate,st,multi){let [cp,cm]=critK(a,u);return stat(a,u,st)*rate/100*factor(a,u,f,st,multi)*(1+cp/100*(cm-1))}
const worth=(x,f)=>Math.min(x,f.hp)*(1+(x>=f.hp?.35:0))
function judge(a,u,s,e){let T=a.team.filter(live),F=a.foes.filter(live),E=s.e,B=1+(u.v[22]||0)/100,base=T.map(h=>power(a,h)*1.35),sum=base.reduce((x,y)=>x+y,0),need=(h,m)=>m*(h.hp<h.full*.35?2.6:h.hp<h.full*.6?1.6:.7)
 let foeHp=F.reduce((x,f)=>x+f.hp,0),long=Math.min(1,foeHp/(sum*1.6||1)) // ใกล้จบแล้วไม่ต้องบัฟ
 if(!s.support){let n=+s.t||0,list=s.t==='s'||s.t==='l'||n?targets({...a,rnd:()=>.5},u,e,s.t):targets(a,u,e,s.t),z=0
  for(let f of list){let k=1;if(E.ifShield&&u.shield>0)k+=s.w/100;if(E.ifLow&&u.hp<u.full/2)k+=s.w/100;if(E.ifAil&&ail(a,f))k+=s.w/100;if(E.ifPoison&&poisoned(f))k+=s.w/100;if(E.wake&&f.stop==='sleep')k*=2
   if(E.dot)z+=f.dots?.some(d=>d.kind===E.dot)?0:Math.min(f.hp,guess(a,u,f,s.r,s.st,s.multi)*(1+(u.v[14]||0)/100)/(1+critK(a,u)[0]/100*(critK(a,u)[1]-1))*3)*.85
   else if(s.r){let g=guess(a,u,f,s.r,s.st,s.multi)*k;if(E.ifBurn&&burning(f))g*=critK(a,u)[1]/(1+critK(a,u)[0]/100*(critK(a,u)[1]-1));z+=worth(g,f)}
   if(E.stop&&!f.stop&&!(f.safe>=a.T))z+=s.c/100*(f.big?.4:1)*(f.big?420:200)*(E.stop==='sleep'&&u.skills.some(x=>x.e.wake)?1.5:1)
   for(let k2 of E.foe||[])if(!has(a,f,k2))z+=({ddef:sum*.5,dmdef:sum*.5,datk:620,seal:(f.big?90:40),wound:10,wave:sum*.35,accup:60}[k2]||0)*(s.v||20)/100/Math.max(1,k2==='datk'?1:F.length*.5)*long}
  if(E.self)z+=u.st.a*.25;if(E.cdSelf)z+=power(a,u)*.25;if(E.drain)z+=need(u,Math.min(u.full-u.hp,z*s.w/100))*.8;if(E.give){let w=weak(T);z+=need(w,Math.min(w.full-w.hp,z*s.w/100))}
  if(E.killAgain&&!u.kx&&guess(a,u,e,s.r,s.st)>=e.hp)z+=power(a,u);if(E.follow){let b=best(a,u);if(b)z+=worth(guess(a,b,e,s.w,b.st.m>b.st.a?'m':'a'),e)}if(E.extend)z+=((e.dots||[]).reduce((x,d)=>x+d.dmg,0))
  return z}
 let L=allies(a,u,s),amt=stat(a,u,s.st)*s.r/100,z=0
 for(let h of L){if(!h)continue
  if(E.heal)z+=need(h,Math.min(h.full-h.hp,amt*(1+(u.v[7]||0)/100))+(u.v[23]?amt*u.v[23]/100*.4:0))
  if(E.regen)z+=has(a,h,'regen')?0:need(h,Math.min(h.full-h.hp+h.full*.12,amt*3))*.9
  if(E.rewind)z+=need(h,Math.min(h.full-h.hp,lost(h)*s.w/100))
  if(E.shield)z+=(h.shield>h.full*.15?.15:h.front?1:.35)*amt*(1+(u.v[8]||0)/100)*.8*long
  if(E.mirror)z+=has(a,h,'mirror')?0:(180+amt)*long
  if(E.cleanse&&h.ails?.length)z+=h.ails.reduce((x,d)=>x+d.dmg*d.left,0)*1.5
  for(let k of [...(E.team||[]),...(E.ally||[]),...(E.self||[])])if(!has(a,h,k)){let p=power(a,h)*1.35,phys=h.st.a>=h.st.m
   z+=({atk:phys?p*1.5:p*.1,matk:phys?p*.1:p*1.5,crit:p*.75*Math.max(.5,(h.v[5]/100-1)*1.6),critd:p*1.4*Math.min(100,h.v[4]+val(a,h,'crit'))/100,spd:p*1.2,taken:h.front?620:90,def:h.front?330:40,drone:p*200/100*1.2,bond:h.hp<h.full*.4?900:250,healup:20,ward:12}[k]||0)*(['bond','ward'].includes(k)?1:s.v*B/100)*long}}
 if(E.taunt){let hurtF=T.some(h=>h!==u&&h.front&&h.hp<h.full*.5);z+=(hurtF?260:60)*(u.hp>u.full*.4?1:.2)+(u.v[21]?F.length*25:0)}
 if(E.cdTeam)z+=T.reduce((x,h)=>x+(h===u?0:h.cd.filter(c=>c>0).reduce((y,c)=>y+Math.min(4,c),0)/16*power(a,h)*1),0)
 if(E.baton){let h=L[0];if(h&&h!==u)z+=power(a,h)*1.7}
 if(E.again)z+=power(a,u)*1.6
 return z}
// เลือกท่าที่คุ้มสุด: {q: ช่องสกิล หรือ -1 โจมตีปกติ, e: เป้า}
function choose(a,u,basic=112){let F=a.foes.filter(live),st=mainStat(u),out={q:-1,e:F[0],z:-1}
 for(let f of F){let z=worth(guess(a,u,f,basic*(st==='d'?.72:1),st),f)*(f.big?1.04:1);if(z>out.z)out={q:-1,e:f,z}}
 u.skills.forEach((s,q)=>{if(u.cd[q]>0||has(a,u,'hseal'))return;for(let f of s.support||'afb'.includes(s.t)?[out.e]:F){let z=judge(a,u,s,f);if(z>out.z*1.02)out={q,e:f,z}}});return out}
const mainStat=u=>u.st.d*.72>Math.max(u.st.a,u.st.m)?'d':u.st.m>u.st.a?'m':'a'
const basicRate=u=>112*(mainStat(u)==='d'?.72:1)
const shortOf={atk:'ATK↑',matk:'MATK↑',def:'DEF↑',spd:'SPD↑',crit:'คริ↑',critd:'CRI DMG↑',taken:'ลดรับ',ward:'กันสถานะ',bond:'ผูกพัน',drone:'โดรน',healup:'ฮีล↑',mirror:'กระจก',regen:'ฟื้น',ddef:'DEF↓',dmdef:'MDEF↓',datk:'ATK↓',seal:'ผนึก',wound:'ห้ามฟื้น',wave:'ยันต์',accup:'หมอก',hbrk:'DEF↓',hslow:'SPD↓',hblind:'ตาพร่า',hweak:'ATK↓',hseal:'ผนึกสกิล',hfire:'ต้านไฟ↓'}
const marks=(a,u)=>[...new Set((u.buffs||[]).filter(b=>b.until>a.T).map(b=>shortOf[b.k]))]
return {heroAfflict,H_LABEL,marks,hurtFoe,afflict,live,val,has,add,tidy,stat,ail,poisoned,burning,weak,best,power,targets,allies,armour,factor,strike,restore,guard,attack,support,foeTarget,takeHit,foeAfflict,heroTick,foeTick,swift,after,choose,judge,mainStat,basicRate,drones,rows,lost}})()
if(typeof module!=='undefined')module.exports={SK_REST,skOld,SK_ROWS,PV,PV_OF,SK_BUILDS,skAt,BR,SK_TARGET}
