// Normal heroes (20, from Hourfall-V3.2): game ids 30–49, after the 15 Rare (0–14) and 15 SR/SSR previews (15–29).
// Their sprites were converted to the Rare sheet layouts (assets/normals/sheet-*, rbody-*), so the existing renderers draw them.
// This file adds them to every per-hero table, plus the first-time starter choice.
const NORMAL0 = 30
const normalHeroes = [{"key": "01-Rusk", "name": "Rusk", "element": "ดิน", "role": 1, "skill": "บ่วงสะพานผา"}, {"key": "02-Pippa", "name": "Pippa", "element": "ลม", "role": 0, "skill": "ว่าวฉวัดเฉวียน"}, {"key": "03-Kob", "name": "Kob", "element": "น้ำ", "role": 2, "skill": "พายคลื่น"}, {"key": "04-Tessa", "name": "Tessa", "element": "ไฟ", "role": 2, "skill": "เคลือบเพลิง"}, {"key": "05-Flint", "name": "Flint", "element": "มืด", "role": 4, "skill": "ม่านเขม่า"}, {"key": "06-Nell", "name": "Nell", "element": "แสง", "role": 3, "skill": "อบอุ่น"}, {"key": "07-Talen", "name": "Talen", "element": "ลม", "role": 0, "skill": "ตีเส้นฟ้า"}, {"key": "08-Brix", "name": "Brix", "element": "ไฟ", "role": 1, "skill": "อิฐเดือด"}, {"key": "09-Iva", "name": "Iva", "element": "ดิน", "role": 3, "skill": "กลีบดอกไม้"}, {"key": "10-Moss", "name": "Moss", "element": "มืด", "role": 0, "skill": "ย่างเงา"}, {"key": "11-Finch", "name": "Finch", "element": "น้ำ", "role": 4, "skill": "ชี้พิกัด"}, {"key": "12-Zinna", "name": "Zinna", "element": "ดิน", "role": 1, "skill": "ไม้ค้ำยัน"}, {"key": "13-Peke", "name": "Peke", "element": "น้ำ", "role": 0, "skill": "ก้ามคู่"}, {"key": "14-Syla", "name": "Syla", "element": "ลม", "role": 4, "skill": "ด้ายไหม"}, {"key": "15-Runo", "name": "Runo", "element": "แสง", "role": 2, "skill": "จุดแสง"}, {"key": "16-Rill", "name": "Rill", "element": "น้ำ", "role": 3, "skill": "หยดฝน"}, {"key": "17-Orsa", "name": "Orsa", "element": "ไฟ", "role": 0, "skill": "ถ่านแดง"}, {"key": "18-Nib", "name": "Nib", "element": "ดิน", "role": 3, "skill": "เมล็ดแรก"}, {"key": "19-Veska", "name": "Veska", "element": "มืด", "role": 2, "skill": "ยาสมุนไพร"}, {"key": "20-Tobin", "name": "Tobin", "element": "ลม", "role": 4, "skill": "เสียงเรียก"}]
const isNormal = i => i >= NORMAL0 && i < NORMAL0 + normalHeroes.length
const isLegend = i => i >= 15 && i < NORMAL0
const rareLike = i => i < 15 || isNormal(i) // playable heroes
const normalIds = NORMALS_ON ? normalHeroes.map((_, k) => NORMAL0 + k) : [] // ปิดไว้ใน js/save.js
const playableIds = [...normalIds, ...Array.from({ length: 15 }, (_, i) => i)]
const starterIds = [0, 1, 2, 3, 4] // Kiran, Mava, Oren, Lumi, Tev
const normalRoleNames = ['โจมตี', 'แทงก์', 'จอมเวท', 'ฮีล', 'ซัพพอร์ต']
// Battle passive: which Rare hero's passive rule each Normal uses (their text below matches it).
const normalPassive = [6, 4, 5, 2, 0, 3, 8, 11, 13, 7, 12, 1, 0, 5, 10, 14, 4, 7, 9, 11]
const pas = i => isNormal(i) ? normalPassive[i - NORMAL0] : i
const isMagicHero = i => isNormal(i) ? normalHeroes[i - NORMAL0].role >= 2 : [2, 3, 5, 7, 9, 10, 13, 14].includes(i)
const normalPages = [
  ['บ่วงสะพานผา front 230 3', 'ทุบสะพานหิน stun 180 3', 'ผิวหินผา', 'รับดาเมจน้อยลง 20%'],
  ['ว่าวฉวัดเฉวียน hit 250 2', 'ว่าวพันลม wave 110 3', 'ลมใต้ปีก', 'โจมตีแรงขึ้น 35% ในรอบแรก'],
  ['พายคลื่น wave 120 3', 'วังวนข้ามฟาก freeze 150 3', 'กระแสลึก', 'โจมตีศัตรูแช่แข็งแรงขึ้น 40%'],
  ['เคลือบเพลิง burn 165 3', 'แจกันระเบิด wave 125 3', 'ไฟเตา', 'ดาเมจหมู่แรงขึ้น 20%'],
  ['ม่านเขม่า break 160 2', 'ควันอำพราง ward 130 3', 'ปัดฝุ่นดำ', 'โจมตีศัตรูเกราะแตกแรงขึ้น 30%'],
  ['อบอุ่น heal 170 3', 'ขนมปังร้อน mend 320 2', 'มือแม่ครัว', 'ทุกรอบฟื้น HP ให้เพื่อนที่อ่อนแอสุด 6%'],
  ['ตีเส้นฟ้า break 175 2', 'เฉือนขอบฟ้า hit 260 3', 'ปลายคม', 'ดาเมจเพิ่ม 40% เมื่อเป้าหมายมี HP ต่ำกว่า 50%'],
  ['อิฐเดือด burn 150 3', 'กำแพงอิฐ front 235 3', 'ฐานป้อม', 'เปิดศึกด้วยโล่ 10% HP ให้แนวหน้า'],
  ['ทุ่งดอกไม้ heal 165 3', 'กลีบดอกไม้ mend 330 2', 'เกสรหอม', 'ฮีลแรงขึ้น 25%'],
  ['ย่างเงา hit 240 2', 'แทงเงา drain 200 2', 'เงาฟื้นตัว', 'ฟื้น HP ตัวเอง 8% ทุกรอบ'],
  ['ชี้พิกัด break 155 2', 'พายุเหนืออ่าว wave 105 3', 'ร่มฝนทีม', 'มอบโล่ 7% HP ให้เพื่อนที่อ่อนแอสุดทุกรอบ'],
  ['ไม้ค้ำยัน ward 140 3', 'สะเทือนอู่ crush 100 4', 'ไม้หนา', 'เริ่มศึกด้วยโล่ 15% HP ให้ตัวเอง'],
  ['ก้ามคู่ break 170 2', 'เปลือกพุ่ง hit 250 3', 'ก้ามคม', 'โจมตีศัตรูเกราะแตกแรงขึ้น 30%'],
  ['ด้ายไหม stun 160 3', 'ฝุ่นปีก blizzard 70 5', 'ปีกลวงตา', 'โจมตีศัตรูแช่แข็งแรงขึ้น 40%'],
  ['จุดแสง wave 125 3', 'โคมพันราตรี burn 165 3', 'แสงโคม', 'ทุกรอบฟื้น HP ให้แนวหน้า 4%'],
  ['มรสุมใบบัว heal 175 3', 'หยดฝน mend 320 2', 'ใบบัวคุ้มภัย', 'รอดจากการล้มครั้งแรกด้วย HP 25%'],
  ['ถ่านแดง drain 210 2', 'ประกายภูผา crush 95 4', 'เลือดร้อน', 'โจมตีแรงขึ้น 35% ในรอบแรก'],
  ['เมล็ดแรก mend 330 2', 'รากไม้โบราณ heal 165 3', 'ต้นอ่อน', 'ฟื้น HP ตัวเอง 8% ทุกรอบ'],
  ['ยาสมุนไพร poison 140 3', 'หมอกบุปผา blizzard 70 5', 'ดอกพิษ', 'โจมตีเป้าหมายติดพิษแรงขึ้น 35%'],
  ['เสียงเรียก stun 170 3', 'เพลงคุ้มภัย ward 140 3', 'เพลงป่า', 'เปิดศึกด้วยโล่ 10% HP ให้แนวหน้า']]
const normalLore = [
  ['คนงานสะพานผู้ไม่เคยปล่อยเชือก', 'Rusk ซ่อมสะพานหินของนครมาทั้งชีวิต เชือกขดบนบ่าคือสิ่งที่ดึงเพื่อนร่วมทางพ้นเหวมานับไม่ถ้วน'],
  ['เด็กทุ่งกับว่าวสีส้ม', 'Pippa อ่านลมได้ก่อนใบไม้ไหว ว่าวของเธอบินเฉือนศัตรูได้คมพอ ๆ กับใบมีด'],
  ['คนพายเรือข้ามฟาก', 'Kob รู้จักทุกวังวนของแม่น้ำ พายเพียงครั้งเดียวก็ปลุกคลื่นให้ซัดศัตรูได้'],
  ['ช่างปั้นแห่งเตาเซลาดอน', 'Tessa เคลือบไฟลงบนดินเผา แจกันทุกใบของเธอร้อนพอจะระเบิดกลางสนามรบ'],
  ['ช่างกวาดปล่องไฟยามราตรี', 'Flint ปัดเขม่าใส่ตาศัตรูแล้วหายไปในควัน เพื่อนในทีมจึงได้จังหวะโจมตีก่อน'],
  ['คุณยายแม่ครัวประจำเมือง', 'Nell อบขนมปังให้ทุกคนที่ผ่านมา กลิ่นอุ่น ๆ จากตะกร้าของเธอรักษาบาดแผลได้จริง'],
  ['นักวัดเส้นขอบฟ้า', 'Talen ใช้วงเวียนวัดระยะทุกการเคลื่อนไหว เมื่อเธอลากเส้น ศัตรูจะแยกเป็นสองฝั่ง'],
  ['ป้อมอิฐที่มีหัวใจเป็นเตาไฟ', 'Brix ถูกสร้างจากอิฐลาวา ไฟในอกไม่เคยดับ และยืนกันหน้าเพื่อนเสมอ'],
  ['คนเลี้ยงแกะแห่งทุ่งดอกไม้', 'Iva เก็บดอกไม้ที่ฟื้นแรงได้ใส่ตะกร้า กลีบของมันปิดบาดแผลได้ในพริบตา'],
  ['ผู้ย่างในเงาสนธยา', 'Moss เดินไม่มีเสียงและเลือกเป้าหมายที่อ่อนแรงที่สุดก่อนเสมอ'],
  ['นกทะเลผู้ชี้พิกัด', 'Finch เป่าแตรบอกตำแหน่งจุดอ่อนของศัตรู แล้วเรียกฝนพายุตามมา'],
  ['ช่างไม้แห่งอู่เรือ', 'Zinna แบกไม้กระดานหนักกว่าตัวเองได้สบาย ไม้ค้ำยันของเธอไม่เคยหัก'],
  ['ปูเสฉวนเปลือกแก้ว', 'Peke เก็บสมบัติไว้ในเปลือก และหนีบทุกอย่างที่คิดจะแย่งมัน'],
  ['ผีเสื้อราตรีผู้ทอไหม', 'Syla ทอด้ายไหมพันขาศัตรู ฝุ่นจากปีกของเธอทำให้ทั้งฝูงหลับใหล'],
  ['คนจุดโคมพันราตรี', 'Runo เดินจุดโคมทั่วเมืองทุกคืน แสงของเขาเผาสิ่งที่ซ่อนในความมืด'],
  ['กบแห่งบึงบัวมรสุม', 'Rill ถือใบบัวกันฝนให้เพื่อน หยดน้ำจากใบล้างพิษและแผลได้'],
  ['ช่างตีเหล็กแห่งภูผา', 'Orsa ตีเหล็กด้วยถ่านแดงจนประกายไฟกระจาย ทุกค้อนดูดพลังกลับเข้าตัว'],
  ['เมล็ดแรกของป่าโบราณ', 'Nib เพิ่งงอกได้ไม่นาน แต่รากของเขาเชื่อมกับต้นไม้ทุกต้นในป่า'],
  ['หมอยาแห่งหมอกบุปผา', 'Veska ปรุงยาจากดอกไม้ราตรี ยาบางขวดรักษา บางขวดทำให้หลับไม่ตื่น'],
  ['นักเป่าปี่แห่งป่าวายุ', 'Tobin เป่าปี่เรียกลมป่า เพลงของเขาเร่งฝีเท้าเพื่อนและคุ้มกันแนวหน้า']]
const normalBase = ['bash', 'bow', 'magic', 'magic', 'hammer', 'magic', 'blade', 'fist', 'magic', 'blade', 'bow', 'hammer', 'fist', 'magic', 'magic', 'magic', 'hammer', 'magic', 'magic', 'drum']
const normalTheme = ['anchor front ward', 'wind fan hunt', 'wave freeze drain', 'burn sun crush', 'weaken veil haste', 'heal mend dawn', 'pierce twin wind', 'stone front burn', 'leaf mend heal', 'hunt sunder eclipse',
  'mark wave ward', 'stone guard repair', 'twin pearl wave', 'strings dream veil', 'sun dawn seal', 'cleanse leaf mend', 'burn hammer crush', 'leaf spores revive', 'poison spores dream', 'rhythm haste drum']
const roleSpells = ['012', '325', '103', '452', '215']
const normalArt = []

normalHeroes.forEach((n, k) => {
  const i = NORMAL0 + k, file = n.key.toLowerCase()
  people[i] = { key: n.key, title: '', grade: 'Normal' }
  const sheet = new Image(); if (NORMALS_ON) sheet.src = 'assets/normals/sheet-' + file + '.png?v=retro1'; pics[i] = sheet
  const body = new Image(); if (NORMALS_ON) body.src = 'assets/normals/rbody-' + file + '.png?v=retro1'; body29[i] = body
  const art = new Image(); if (NORMALS_ON) art.src = 'assets/normals/art-' + file + '.png'; normalArt[i] = art
  affinity[i] = enames.indexOf(n.element)
  spellMap[i] = roleSpells[n.role]
  base29[i] = normalBase[k]
  theme29[i] = normalTheme[k].split(' ')
})

// ฮีโร่ตัวแรก: ผู้เล่นใหม่เริ่มกับ Kiran ในเนื้อเรื่องบทที่ 1 (starterScreen อยู่ใน js/tutor.js · หน้าเลือก 5 ตัวแบบเดิมเอาออกแล้ว)
function starterScreen() {}
