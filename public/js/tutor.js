// บทสอนผู้เล่นใหม่ ตั้งแต่ 1-1 จนจบบทที่ 1 · สอนทีละเรื่องตอนที่เรื่องนั้นปลดล็อก
// บทหนึ่งมีหลายขั้น: at = ปุ่มที่ชี้ (selector), say = คำพูด, go = ต้องแตะปุ่มนั้นจริงจึงไปต่อ (ไม่มี go = กดปุ่ม "เข้าใจแล้ว"), run = ทำเมื่อกดต่อ
// จำว่าเรียนแล้วใน s.tut · ดูซ้ำได้ที่สมุดบทสอน (Tutor.book) · ผู้เล่นเก่าไม่ถูกบังคับ
const Tutor = (() => {
  const q = s => document.querySelector(s), clear = () => H.st().clear[0], comp = () => ({ O: 2, L: 3, T: 4 })[H.st().comp] ?? 3
  // หน้าที่กำลังเปิดอยู่
  function page() {
    if (!launch.hidden) return 'login'
    if (window.Loading?.open) return 'login' // หน้าโหลดยังบังอยู่ ไม่สอนใต้หน้าโหลด
    { const r = $('rotate'); if (r && r.offsetWidth && getComputedStyle(r).display !== 'none') return 'login' }
    if (Story.open()) return 'vn'
    if (!world.hidden) return 'build'
    if (panel.open) { if (q('#war')) return 'war'; if (q('#ngp')) return 'gear'; if (q('#rdp')) return 'raid'; if (q('#fgp')) return 'plus'; if (q('#gmp')) return 'gem'; const f = q('#hfp'); if (f) return (f.className.match(/p-([a-z]+)/g) || ['p-x']).pop().slice(2); return 'panel' }
    return $('gallery').hidden ? 'city' : 'gallery'
  }
  const onMap = n => () => page() === 'story' && clear() >= n
  const LESSONS = [
    { id: 'fight', at: 0, t: 'การต่อสู้', d: 'ใช้สกิล โจมตีปกติ คูลดาวน์ และโหมดอัตโนมัติ', page: 'war', when: () => page() === 'war' && clear() === 0, open: () => { uxPrefs.auto = false; savePrefs(); H.play(0, 0, 1) }, loose: 2, steps: [
      { by: 'K', at: '#hand .hsk.k-atk', go: 1, say: 'เริ่มจากสกิลของฉันก่อน แตะไอคอนสกิลสีแดง' },
      { by: 'K', at: '#cmd .gold', go: 1, say: 'เลือกแล้วกดใช้คำสั่งได้เลย หรือจะแตะตัวมอนสเตอร์ก็ได้' },
      { by: 'K', at: '#hand .hatk', go: 1, say: 'ใช้แล้วสกิลต้องรอคูลดาวน์ ระหว่างรอให้แตะดาบเล็กตรงนี้เพื่อโจมตีปกติ' },
      { by: 'K', at: '#queue', say: 'แถวนี้บอกว่าใครได้ลงมือก่อน SPD สูงได้เล่นก่อน' },
      { by: 'K', at: '.hudR button[aria-pressed]', go: 1, say: 'ถ้าอยากให้สู้เอง กดอัตโนมัติ กดซ้ำเพื่อกลับมาคุมเองได้ตลอด' }] },
    { id: 'result', at: 1, t: 'รางวัลหลังชนะ', d: 'EXP เหรียญ วัตถุดิบ และอาวุธ', page: 'win', when: () => page() === 'win' && clear() === 1, loose: 0, steps: [
      { by: 'K', at: '.wzTeam', say: 'ทุกคนที่ลงสนามได้ EXP เลเวลสูงขึ้นค่าสถานะก็สูงขึ้น' },
      { by: 'K', at: '.wzLoot', say: 'นี่คือของที่ได้ แตะแต่ละชิ้นดูได้ว่าใช้ทำอะไร ด่านเนื้อเรื่องมีโอกาสครึ่งหนึ่งที่จะได้อาวุธหรือเกราะ' },
      { by: 'K', at: '.wzBtns .gold', go: 1, say: 'ไปด่านต่อไปกัน' }] },
    { id: 'skill', at: 1, t: 'ปรับแต่งสกิล (6 สกิลต่อฮีโร่)', d: 'สอนหน้าปรับแต่งสกิลทีละส่วน · เลือก อัป และบันทึก Build', page: 'story', when: () => page() === 'story' && clear() >= 1, open: () => { if (page() !== 'build') openBuild(0, 0) }, steps: [
      { by: 'K', nav: 1, say: 'ผ่านด่านแรกแล้ว ก่อนไปต่อ มาเรียนเรื่องที่สำคัญที่สุดของเกมนี้กัน · หน้าปรับแต่งสกิล', run: () => openBuild(0, 0) },
      { by: 'K', at: '#bsPop [data-ok]', go: 1, opt: 1, page: 'build', say: 'อ่านแล้วกดปิดได้เลย' },
      { by: 'K', big: 1, page: 'build', say: 'ในสนามเห็นแค่ 2 ท่า แต่ที่จริงเลือกได้เองว่าจะพกสกิลไหน และอัปอันไหนให้แรง', html: () => `<div class=bigSix><strong>ฮีโร่ 1 ตัว มี <em>6</em> สกิล</strong><div class=six>${[0, 1, 2, 3, 4, 5].map(q => skPic(0, q, 0)).join('')}</div><ul><li><b>Active 6</b> เลือกใช้ 3 · เนื้อเรื่อง 2 + สะพาน 1</li><li><b>Passive 6</b> เลือกใช้ 3 · ทำงานเองตลอด</li><li><b>Build A / B</b> เก็บได้ 2 ชุดต่อตัว</li></ul><p>จัดได้กว่า <em>400</em> แบบต่อฮีโร่ 1 ตัว</p></div>` },
      { by: 'K', at: '#bsTeam', opt: 1, page: 'build', say: 'แถบบนคือฮีโร่ที่มีอยู่ แตะเพื่อเปลี่ยนตัวที่จะปรับ ลูกศรซ้ายขวาเลื่อนดูตัวถัดไป' },
      { by: 'K', at: '#bsHero', page: 'build', say: 'ฝั่งซ้ายคือค่าสถานะของฉัน เปลี่ยนสกิลหรือ Passive แล้วตัวเลขเปลี่ยนตามทันที กด "ค่าอื่น" ดูค่าละเอียด' },
      { by: 'K', at: '#bsMain .r2', page: 'build', say: 'แท็บทั้ง 5 · Active สกิลกดใช้ · Passive ผลติดตัว · สวมใส่ อุปกรณ์ของ Build นี้ · คลัง อุปกรณ์ทั้งหมด · เทียบ A/B' },
      { by: 'K', at: '#bsMain .r3 .big', opt: 1, page: 'build', say: 'ธาตุของฉันคือแสง ตีธาตุมืดแรงขึ้น 20% · แถบข้าง ๆ คือวงธาตุทั้ง 6 ไว้ดูว่าใครชนะทางใคร' },
      { by: 'K', at: '#bsBody', page: 'build', say: 'นี่คือสกิล Active ทั้ง 6 ของฉัน หน้าละ 4 ใบ ใบที่มีเครื่องหมายถูกพื้นสีฟ้าคือที่ใช้อยู่' },
      { by: 'K', at: '#bsBody .c.sel', page: 'build', say: 'การ์ด 1 ใบบอก ชื่อ · ประเภท · เลเวล · ค่าตอนนี้ · CD และดาเมจเฉลี่ย ส่วนที่บอกว่า "ขั้นถัดไป" คือค่าที่จะได้ถ้าอัปอีก 1 เลเวล' },
      { by: 'K', at: '#bsMain .sp', page: 'build', say: 'ทุกคนเริ่มที่ 12 SP ไว้อัปเลเวล ทั้ง Active และ Passive ใช้กองเดียวกัน คืนแต้มได้ตลอด · อัปดาวฮีโร่ได้ SP เพิ่ม Rare +1 · SR +2 · SSR +3 ต่อดาว' },
      { by: 'K', at: '#bsBody .c.sel .pm button:last-child', go: 1, soft: 1, page: 'build', say: 'ลองกด +1 Lv. เลย ใช้ 1 SP ดาเมจกับโอกาสติดสถานะจะเพิ่ม' },
      { by: 'K', at: '#bsBody .c.sel .pm button:first-child', page: 'build', say: 'ปุ่ม − ลดเลเวลลง 1 และคืน SP 1 แต้ม' },
      { by: 'K', at: '#bsBody .c.sel .x', page: 'build', say: 'ปุ่มถอด เอาสกิลนี้ออกจากชุด SP ที่ใส่ไว้จะคืนทั้งหมด · ใช้ได้พร้อมกันแค่ 3 ใบ ถ้าครบต้องถอดก่อน' },
      { by: 'K', at: () => [...frame().document.querySelectorAll('#bsBody .c:not(.sel) button')].find(e => e.offsetWidth), opt: 1, page: 'build', say: 'การ์ดที่ยังไม่เลือกจะมีปุ่ม "เลือก" กดเพื่อเอาเข้าชุดแทนใบที่ถอดออก' },
      { by: 'K', at: '#bsFoot .pg', opt: 1, page: 'build', say: 'สกิลมี 6 ใบ ใช้ลูกศรหรือจุดตรงนี้พลิกไปดูอีก 2 ใบในหน้าถัดไป' },
      { by: 'K', at: '#bsFoot .eq', page: 'build', say: 'แถวล่างคือสกิลที่เลือกไว้ 2 ใบแรกใช้ในเนื้อเรื่องกับหอคอย ใบที่มีป้ายสะพานใช้เฉพาะสะพานนิรันดร์ แตะรูปเพื่อสลับ' },
      { by: 'K', at: '#bsMain .r3 select', opt: 1, page: 'build', say: 'เป้าซ้อมเปลี่ยนเป็นบอสได้ ตัวเลขดาเมจเฉลี่ยบนการ์ดจะคิดใหม่ ใช้เทียบว่าสกิลไหนแรงกว่ากับศัตรูแบบนั้น' },
      { by: 'K', at: '#bsMain .r2 button:nth-child(2)', go: 1, page: 'build', say: 'ต่อไปแตะแท็บ Passive' },
      { by: 'K', at: '#bsBody', page: 'build', say: 'Passive อีก 6 ใบ เป็นผลติดตัว ทำงานเองตลอดไม่ต้องกด เช่น ATK เพิ่ม โอกาสคริ เจาะ DEF · เลือกใช้ได้ 3 ใบ อัปด้วย SP กองเดียวกัน' },
      { by: 'K', at: '#bsMain .r3 .cnt', opt: 1, page: 'build', say: 'ตัวนับบอกว่าเลือกไปแล้วกี่ใบจาก 3 · ปุ่ม ? ข้าง ๆ เปิดกติกาแบบเต็ม' },
      { by: 'K', at: '#bsFoot .eq', page: 'build', say: 'แถวล่างของแท็บนี้คือ Passive ที่ติดตั้งอยู่' },
      { by: 'K', at: '#bsMain .r2 button:nth-child(3)', page: 'build', say: 'แท็บสวมใส่ จัดอุปกรณ์ให้ Build นี้โดยเฉพาะ · แท็บคลังดูอุปกรณ์ทั้งหมดที่มี' },
      { by: 'K', at: '#bsMain .r2 button:nth-child(5)', page: 'build', say: 'เทียบ A/B ดูตัวเลขสองชุดเทียบกัน ก่อนตัดสินใจเอาชุดไหนไปใช้' },
      { by: 'K', at: '#bsMain .r1 button:nth-child(2)', page: 'build', say: 'Build A กับ B เก็บได้สองชุด เช่น ชุดตีหมู่ไว้เคลียร์ด่าน กับชุดตีเดี่ยวไว้ล้มบอส · ทีมใช้ชุดที่เลือกไว้ตอนกดบันทึก' },
      { by: 'K', at: () => frame().document.querySelectorAll('#bsMain .r1 .sm')[0], page: 'build', say: 'คืนแต้ม คืน SP ทั้งหมดของ Build นี้ · คัดลอกไป B ก๊อปชุดนี้ไปอีกช่องเพื่อแก้ต่อ' },
      { by: 'K', at: '#bsTop [aria-label="ส่งออก Build"]', opt: 1, page: 'build', say: 'ส่งออก Build เก็บเป็นไฟล์ไว้หรือส่งให้เพื่อน · นำเข้า โหลดไฟล์ Build กลับมาใช้' },
      { by: 'K', at: '#bsFoot button[onclick="bsSave()"]', go: 1, soft: 1, page: 'build', say: 'จัดเสร็จแล้วกดบันทึก Build · ลืมเมื่อไรเปิดคู่มือนี้ได้ที่ปุ่ม "คู่มือ 6 สกิล" ข้างบน', run: () => { buildBack(); if (page() === 'city') H.map(0, 0) } }] },
    { id: 'map', at: 1, t: 'แผนที่เนื้อเรื่อง', d: 'เลือกด่าน ดูศัตรู และเริ่มสู้', page: 'story', when: () => page() === 'story' && clear() === 1, open: () => H.map(0, 0), steps: [
      { by: 'K', at: '.smNode.sel', say: 'ฉันยืนอยู่ที่ด่านที่จะเล่น แตะวงไหนที่ผ่านแล้วเพื่อกลับไปฟาร์มซ้ำได้' },
      { by: 'K', at: '.smBook', say: 'ปุ่มหนังสือไว้ดูเนื้อเรื่องของด่านนั้นอีกครั้ง' },
      { by: 'K', at: '.smGo', go: 1, say: 'พร้อมแล้วกดเริ่มต่อสู้' }] },
    { id: 'team', at: 2, t: 'การจัดทีม', d: 'แถวหน้า แถวหลัง แผนทีม และโบนัส', page: 'team', when: () => page() === 'team' && clear() === 2 && H.st().owned.includes(1), open: () => { H.map(0, 0); H.party() }, steps: [
      { by: 'M', at: '.tmField', say: 'ฝั่งขวาคือแถวหน้า ศัตรูจะตีแถวหน้าก่อน ฝั่งซ้ายคือแถวหลัง ปลอดภัยกว่า' },
      { by: 'M', at: '.tmChange', go: 1, say: 'ตอนนี้เรามีสองคนแล้ว แตะตรงนี้เพื่อเปลี่ยนแผนทีม' },
      { by: 'M', at: '.tmPlans [data-plan="1"]', go: 1, say: 'เลือกแผน "คู่หู" หน้า 1 หลัง 1' },
      { by: 'M', at: '.place[data-index="1"]', go: 1, say: 'แตะช่องแถวหลังก่อน' },
      { by: 'M', at: '.lineup [data-member="0"]', go: 1, say: 'แล้วแตะ Kiran จากแถบล่าง เขาตีแรงแต่ไม่ทน ให้อยู่หลังฉัน' },
      { by: 'M', at: '.place[data-index="0"]', go: 1, say: 'ต่อไปแตะช่องแถวหน้า' },
      { by: 'M', at: '.lineup [data-member="1"]', go: 1, say: 'ใส่ฉันลงไป ฉันเป็นแทงก์ ยิ่งอยู่หน้ายิ่งคุ้ม จะลากมาวางก็ได้เหมือนกัน' },
      { by: 'M', at: '.tmOath', say: 'วางครบทุกช่องแล้วโบนัสของแผนจะทำงาน หน้า DEF +10% หลัง ATK/MATK +5%' },
      { by: 'M', at: '.tmBattle', go: 1, say: 'จัดเสร็จแล้ว เริ่มสู้จากหน้านี้ได้เลย' }] },
    { id: 'level', at: 3, t: 'อัปเลเวลฮีโร่', d: 'ใช้เหรียญเพิ่มเลเวล', page: 'story', when: onMap(3), open: () => H.map(0, 0), steps: [
      { by: 'K', say: 'เหรียญที่ได้จากการสู้ใช้เพิ่มเลเวลได้ ไปดูหน้าฮีโร่กัน', run: () => H.openHero(0, 'H.map(0)') },
      { by: 'K', at: '.lvbox .go', go: 1, soft: 1, say: 'กดอัปเลเวล ทุกเลเวลเพิ่ม HP กับพลังโจมตี 2.5%' },
      { by: 'K', at: '.gearbox,.loadout', say: 'ช่องตรงนี้คืออุปกรณ์ 6 ช่อง ตอนนี้ยังล็อกอยู่ ถึง 1-5 แล้วจะสวมอาวุธกับเกราะได้' },
      { by: 'K', say: 'เลเวลของเพื่อนแต่ละคนแยกกัน ถ้าสู้ไม่ผ่าน ลองอัปแถวหน้าก่อน', run: () => H.map(0, 0) }] },
    { id: 'gear', at: 4, t: 'อาวุธและเกราะ', d: 'ค่าบวก ค่าลบ และการสวมใส่', page: 'gear', when: () => page() === 'gear' && clear() >= 4 && Gear.count() > 0, open: () => Gear.open(0, -1, 'H.map(0)'), steps: [
      { by: 'M', at: '#ngp .bag', say: 'ของทุกชิ้นมี 3 แบบ กรอบแตกคือร้าว กรอบเงินคือสมดุล กรอบทองคือบริสุทธิ์ที่บวกล้วนและหายากที่สุด' },
      { by: 'M', at: () => [...document.querySelectorAll('#ngp .bag button')].find(b => Gear.data().items.find(t => t.id === +b.dataset.id)?.k === 0) || q('#ngp .bag button'), go: 1, say: 'แตะดาบเล่มนี้ดูก่อน' },
      { by: 'M', at: '#ngp .dt ul', say: 'ลูกศรเขียวคือค่าที่ได้เพิ่ม ลูกศรแดงคือค่าที่เสียไป ดูให้ดีว่าคุ้มหรือเปล่า' },
      { by: 'M', at: '#ngp .wr', go: 1, soft: 1, say: 'ให้ Kiran สวมเลย' },
      { by: 'M', at: '#ngp .hs [data-h="1"]', go: 1, opt: 1, say: 'เลือกฉันบ้าง' },
      { by: 'M', at: '#ngp .best', go: 1, soft: 1, say: 'ปุ่มนี้เลือกชิ้นที่เหมาะที่สุดให้เอง ใช้ตอนของเยอะ ๆ ได้' },
      { by: 'M', at: '#ngp .sq', go: 1, say: 'พร้อมแล้ว กลับไปสู้กับเจ้าด้วงตัวนั้นกัน' }] },
    { id: 'spear', at: 10, t: 'แผน 3 ตัว', d: 'หัวหอก คู่บุก และสามประสาน', page: 'story', when: onMap(10), open: () => H.map(0, 0), steps: [
      { by: 'M', say: 'เรามีสามคนแล้ว ไปจัดทีมใหม่กัน', run: () => H.party() },
      { by: 'M', at: '.tmChange', go: 1, say: 'เปลี่ยนแผนอีกครั้ง' },
      { by: 'M', at: '.tmPlans [data-plan="2"]', go: 1, say: 'แผน "หัวหอก" หน้า 1 หลัง 2 ฉันรับหน้าไว้คนเดียวไหว' },
      { by: 'M', at: () => [...document.querySelectorAll('.place.empty')][0], go: 1, opt: 1, say: 'แตะช่องว่างแถวหลัง' },
      { by: 'M', at: () => q(`.lineup [data-member="${comp()}"]`), go: 1, opt: 1, say: 'ใส่เพื่อนใหม่ลงไป' },
      { by: 'M', at: '.tmOath', say: 'หลัง 1-15 จะได้แผน "คู่บุก" ที่ตีแรงแต่เสี่ยงกว่า และที่ 1-25 ได้ "สามประสาน" ที่ทนทั้งแถว เลือกให้เหมาะกับด่าน' }] },
    { id: 'pure', at: 10, t: 'หินชำระและของบริสุทธิ์', d: 'ลบค่าติดลบ และการันตีชิ้นที่ 30', page: 'story', when: () => page() === 'story' && clear() >= 11 && Gear.data().stone > 0, open: () => H.map(0, 0), steps: [
      { by: 'M', say: 'บอสให้หินชำระมาหนึ่งก้อน ไปดูหน้าอาวุธและเกราะกัน', run: () => Gear.open(1, -1, 'H.map(0)') },
      { by: 'M', at: '#ngp header span:nth-of-type(1)', say: 'หินชำระลบค่าสีแดงออกได้ 1 ค่า ใช้กับชิ้นที่ชอบจริง ๆ เพราะได้จากบอส 1-10 1-20 1-30 เท่านั้น' },
      { by: 'M', at: '#ngp header span:nth-of-type(2)', say: 'ของบริสุทธิ์มีโอกาส 6% ถ้าดรอปครบ 30 ชิ้นแล้วยังไม่ได้ ชิ้นที่ 30 เป็นบริสุทธิ์แน่นอน และล็อกให้เอง' },
      { by: 'M', at: '#ngp nav .r', say: 'ของร้าวที่ไม่ใช้ กดย่อยรวดเดียวได้ ชิ้นที่สวมหรือล็อกไว้จะไม่หาย', run: () => H.map(0, 0) }] },
    { id: 'element', at: 12, t: 'ธาตุ และหอคอย', d: 'ธาตุได้เปรียบ และโหมดหอคอยกาลเวลา', page: 'story', when: onMap(12), open: () => H.map(0, 0), steps: [
      { by: 'K', at: '.smTile:not(:empty)', say: 'ศัตรูมีธาตุ แตะรูปเพื่อดู ดิน ชนะ น้ำ · น้ำ ชนะ ไฟ · ไฟ ชนะ ลม · ลม ชนะ ดิน ส่วนแสงกับมืดแรงใส่กันเอง ตีถูกทางดาเมจ +20%' },
      { by: 'K', say: 'หอคอยกาลเวลาเปิดแล้วด้วย ทุก 5 ชั้นได้ตราดาราที่เพิ่ม HP ถาวร เข้าได้จากหน้าผจญภัย ว่าง ๆ ค่อยแวะไป' }] },
    { id: 'bridge', at: 15, t: 'สะพานนิรันดร์', d: 'แหล่งหมวก รองเท้า แหวน และสร้อย', page: 'story', when: onMap(15), open: () => H.map(0, 0), steps: [
      { by: 'M', say: 'ได้แผน "คู่บุก" แล้ว ใช้กับด่านที่อยากจบเร็ว' },
      { by: 'M', say: 'สะพานนิรันดร์ก็เปิดแล้ว บอสที่นั่นดรอปหมวก รองเท้า แหวน และสร้อย ใส่เซ็ตเดียวกัน 2 ชิ้นได้โบนัส ทีมนั้นลงได้ 4 ตัว' }] },
    { id: 'summon', at: 20, t: 'การสุ่มฮีโร่', d: 'ตั๋ว ตู้อัญเชิญ ตัวซ้ำ และ Want List', page: 'story', when: onMap(20), open: () => H.map(0, 0), steps: [
      { by: 'K', say: 'หออัญเชิญเปิดแล้ว เรามีตั๋วแดงพอสำหรับ 10 ครั้ง ไปหาเพื่อนใหม่กัน', run: () => H.summon(0) },
      { by: 'K', at: '.smList', say: 'มี 3 ตู้ ตั๋วแดงได้ Rare ตั๋วเงินมีโอกาสได้ SR ตั๋วทองมีโอกาสได้ SSR ตั๋วได้จากมินิบอสและบอสที่ผ่านครั้งแรก' },
      { by: 'K', at: '.wishBtn', say: 'Want List เลือกตัวที่อยากได้ 1 ตัว โอกาสออกจะเพิ่มขึ้น เปลี่ยนได้ตลอด' },
      { by: 'K', at: '.smFoot .go.pullBtn', go: 1, soft: 1, say: 'กดอัญเชิญ 10 ครั้งเลย' },
      { by: 'K', at: '.smBox .grid', opt: 1, say: 'ป้าย "ใหม่!" คือเพื่อนใหม่ ส่วนตัวซ้ำไม่เสียเปล่า เก็บไว้อัปดาว' },
      { by: 'K', say: 'ฮีโร่ที่อัญเชิญเริ่มที่เลเวล 1 อย่าลืมอัปก่อนลงสนาม และบทที่ 1 ยังลงได้ครั้งละ 3 ตัว', run: () => H.map(0, 0) }] },
    { id: 'star', at: 21, t: 'อัปดาว', d: 'ใช้ตัวซ้ำเพิ่มพลังสกิล และได้ SP เพิ่ม', page: 'story', when: onMap(21), open: () => H.map(0, 0), steps: [
      { by: 'N', say: 'ฮีโร่ซ้ำที่ได้จากหออัญเชิญไม่เสียเปล่า เอาไว้อัปดาว ไปดูกัน', run: () => H.openHero(starId() >= 0 ? starId() : 0, 'H.map(0)') },
      { by: 'N', at: '.upgrade', say: 'อัปดาวใช้ตัวซ้ำ ดาว 1 ใช้ 1 ตัว ดาว 2 ใช้ 2 ตัว แล้วเพิ่มขึ้นเรื่อย ๆ อัปได้ถึง 10 ดาว' },
      { by: 'N', big: 1, say: 'ยิ่งดาวเยอะ ยิ่งจัดสกิลได้แรงขึ้น', html: () => `<div class=bigSix><strong>อัปดาว 1 ดาว ได้ <em>SP</em> เพิ่ม</strong><ul><li><b>Rare</b> +1 SP ต่อดาว</li><li><b>SR</b> +2 SP ต่อดาว</li><li><b>SSR</b> +3 SP ต่อดาว</li><li><b>ทุกดาว</b> พลังสกิล +4%</li></ul><p>SP ที่ได้เพิ่มใช้ในหน้าปรับแต่งสกิลได้ทันที</p></div>` },
      { by: 'N', at: '.upgrade .go', go: 1, soft: 1, opt: 1, say: () => starId() >= 0 ? 'มีตัวซ้ำพอแล้ว ลองกดอัปดาวเลย' : 'ตอนนี้ยังไม่มีตัวซ้ำพอ ได้ตัวซ้ำจากหออัญเชิญเมื่อไรกลับมากดปุ่มนี้' },
      { by: 'N', at: '[onclick^="H.starUp"]', go: 1, opt: 1, say: 'ดูว่าดาวใหม่ได้อะไรบ้าง แล้วกดยืนยัน' },
      { by: 'N', say: 'ไปเติม SP ใหม่ในหน้าปรับแต่งสกิลได้เลย หรือจะเก็บไว้ทีหลังก็ได้', run: () => H.map(0, 0) }] },

    { id: 'tri', at: 24, t: 'แผนสามประสาน', d: 'ยืนแถวหน้าทั้งสามคน', page: 'team', when: () => page() === 'team' && clear() === 24, open: () => { H.map(0, 0); H.party() }, steps: [
      { by: 'M', at: '.tmChange', say: 'แผน "สามประสาน" ให้ทุกคนยืนหน้า HP +8% ดาเมจจะกระจายกันรับ ลองเปลี่ยนดู ถ้าไม่ชอบใช้แผนเดิมได้' },
      { by: 'M', at: '.tmBattle', say: 'พร้อมแล้วกดเริ่มสู้ตรงนี้' }] },
    { id: 'end', at: 30, t: 'หลังจบบทที่ 1', d: 'ระดับยาก และสิ่งที่ทำต่อ', page: 'story', veteran: 0, when: () => page() === 'story' && clear() >= 30, open: () => H.map(0, 0), steps: [
      { by: 'K', at: '.smPill.diff', say: 'จบบทที่ 1 แล้ว ระดับยากและนรกเปิดให้เล่น ช่องฮีโร่ที่ 4 เปิดเมื่อจบบทที่ 3 ช่องที่ 5 เมื่อจบบทที่ 4' },
      { by: 'M', say: 'เข้าระดับยาก หอคอย หรือสะพาน อย่าลืมจัดทีมให้เหมาะก่อน' },
      { by: 'N', say: 'ถ้าลืมเรื่องไหน เปิดสมุดบทสอนดูซ้ำได้ที่ปุ่มตั้งค่าในเมือง' }] },
  ]
  // ---------- บทสอนฉบับกระชับ (?next=0 = ฉบับเดิม) ----------
  // ฉบับเดิม 89 ขั้น บทสกิลบทเดียว 27 ขั้น · ฉบับนี้บทละไม่เกิน 7 ขั้น และเพิ่มหน้าที่ไม่เคยสอน (เมือง หอคอย สะพาน Raid ตีบวก)
  // บทเดิมของสกิลเก็บไว้เป็น "คู่มือสกิลแบบเต็ม" ในสมุดบทสอน เปิดเองเมื่ออยากดู
  if (window.HFNEXT) {
    const full = LESSONS.find(l => l.id === 'skill'), old = Object.fromEntries(LESSONS.map(l => [l.id, l]))
    const set = (id, o) => Object.assign(old[id], o)
    set('fight', { d: 'ใช้สกิล โจมตีปกติ และโหมดอัตโนมัติ', loose: 2, steps: [
      { by: 'K', at: '#hand .hsk.k-atk', go: 1, say: 'แตะสกิลสีแดงของฉัน' },
      { by: 'K', at: '#cmd .gold', go: 1, say: 'กดใช้คำสั่ง หรือแตะตัวมอนสเตอร์ก็ได้' },
      { by: 'K', at: '#hand .hatk', go: 1, say: 'สกิลต้องรอคูลดาวน์ ระหว่างรอแตะดาบนี้เพื่อโจมตีปกติ' },
      { by: 'K', at: '.hudR button[aria-pressed]', go: 1, say: 'อยากให้สู้เองก็กดอัตโนมัติ กดซ้ำเพื่อกลับมาคุมเอง' }] })
    set('result', { d: 'ของที่ได้และการไปต่อ', steps: [
      { by: 'K', at: '.wzLoot', say: 'นี่คือของที่ได้ แตะดูได้ว่าใช้ทำอะไร ทุกคนที่ลงสนามได้ EXP ด้วย' },
      { by: 'K', at: '.wzBtns .gold', go: 1, say: 'ไปด่านต่อไปกัน' }] })
    set('map', { d: 'เลือกด่านและเริ่มสู้', steps: [
      { by: 'K', at: '.smNode.sel', say: 'ฉันยืนอยู่ที่ด่านต่อไป แตะวงที่ผ่านแล้วเพื่อเล่นซ้ำได้' },
      { by: 'K', at: '.smGo', go: 1, say: 'พร้อมแล้วกดเริ่มต่อสู้' }] })
    set('team', { d: 'แถวหน้า แถวหลัง และแผนทีม', steps: [
      { by: 'M', at: '.tmChange', go: 1, say: 'มีสองคนแล้ว แตะเพื่อเปลี่ยนแผนทีม' },
      { by: 'M', at: '.tmPlans [data-plan="1"]', go: 1, say: 'เลือก "คู่หู" หน้า 1 หลัง 1' },
      { by: 'M', at: '.place[data-index="1"]', go: 1, say: 'แตะช่องแถวหลัง ฝั่งนี้ปลอดภัยกว่า' },
      { by: 'M', at: '.lineup [data-member="0"]', go: 1, say: 'ใส่ Kiran เขาตีแรงแต่ไม่ทน' },
      { by: 'M', at: '.place[data-index="0"]', go: 1, say: 'แล้วแตะช่องแถวหน้า ศัตรูตีแถวนี้ก่อน' },
      { by: 'M', at: '.lineup [data-member="1"]', go: 1, say: 'ใส่ฉัน ฉันเป็นแทงก์' },
      { by: 'M', at: '.tmBattle', go: 1, say: 'ครบแล้วโบนัสของแผนจะทำงาน เริ่มสู้ได้เลย' }] })
    set('level', { steps: [
      { by: 'K', say: 'เหรียญที่ได้ใช้เพิ่มเลเวลได้ ไปดูกัน', run: () => H.openHero(0, 'H.map(0)') },
      { by: 'K', at: '.lvbox .go', go: 1, soft: 1, say: 'กดอัปเลเวล HP กับพลังโจมตีเพิ่มทุกเลเวล' },
      { by: 'K', say: 'เลเวลแยกกันแต่ละคน ถ้าสู้ไม่ผ่าน ลองอัปแถวหน้าก่อน', run: () => H.map(0, 0) }] })
    set('gear', { steps: [
      old.gear.steps[1], { by: 'M', at: '#ngp .dt ul', say: 'ลูกศรเขียวคือค่าที่ได้ ลูกศรแดงคือค่าที่เสีย' }, old.gear.steps[3],
      { by: 'M', at: '#ngp .best', go: 1, soft: 1, say: 'ปุ่มนี้เลือกชิ้นที่ดีที่สุดให้เอง' }, { by: 'M', at: '#ngp .sq', go: 1, say: 'กลับไปสู้กันต่อ' }] })
    set('spear', { d: 'หัวหอก หน้า 1 หลัง 2', steps: [{ by: 'M', say: 'มีสามคนแล้ว ไปจัดทีมใหม่กัน', run: () => H.party() }, old.spear.steps[1], { by: 'M', at: '.tmPlans [data-plan="2"]', go: 1, say: '"หัวหอก" หน้า 1 หลัง 2 ฉันรับหน้าไหว' }, old.spear.steps[3], old.spear.steps[4]] })
    set('pure', { d: 'ลบค่าติดลบของอุปกรณ์', steps: [
      { by: 'M', say: 'บอสให้หินชำระมาหนึ่งก้อน ไปดูกัน', run: () => Gear.open(1, -1, 'H.map(0)') },
      { by: 'M', at: '#ngp header span:nth-of-type(1)', say: 'หินชำระลบค่าสีแดงได้ 1 ค่า ได้จากบอสเท่านั้น เก็บไว้ใช้กับชิ้นที่ชอบ' },
      { by: 'M', at: '#ngp nav .r', say: 'ของร้าวที่ไม่ใช้ กดย่อยรวดเดียวได้ ชิ้นที่สวมหรือล็อกไว้ไม่หาย', run: () => H.map(0, 0) }] })
    set('element', { t: 'ธาตุ', d: 'ตีธาตุที่แพ้ทาง ดาเมจ +20%', steps: [
      { by: 'K', at: '.smTile:not(:empty)', say: 'ดิน ชนะ น้ำ · น้ำ ชนะ ไฟ · ไฟ ชนะ ลม · ลม ชนะ ดิน · แสงกับมืดแรงใส่กันเอง ตีถูกทางแรงขึ้น 20%' }] })
    set('summon', { steps: [
      { by: 'K', say: 'หออัญเชิญเปิดแล้ว เรามีตั๋วแดงพอสำหรับ 10 ครั้ง', run: () => H.summon(0) },
      { by: 'K', at: '.smFoot .go.pullBtn', go: 1, soft: 1, say: 'กดอัญเชิญ 10 ครั้งเลย' },
      { by: 'K', at: '.smBox .grid', opt: 1, say: 'ป้าย "ใหม่!" คือเพื่อนใหม่ ตัวซ้ำเก็บไว้อัปดาว' },
      { by: 'K', say: 'ตัวใหม่เริ่มที่เลเวล 1 อย่าลืมอัปก่อนลงสนาม', run: () => H.map(0, 0) }] })
    set('star', { steps: [
      { by: 'N', say: 'ฮีโร่ตัวซ้ำเอาไว้อัปดาว ไปดูกัน', run: () => H.openHero(starId() >= 0 ? starId() : 0, 'H.map(0)') },
      { by: 'N', at: '.upgrade .go', go: 1, soft: 1, opt: 1, say: () => starId() >= 0 ? 'ตัวซ้ำพอแล้ว กดอัปดาวเลย สกิลแรงขึ้น และได้ SP เพิ่ม' : 'อัปดาวแล้วสกิลแรงขึ้น และได้ SP เพิ่ม ได้ตัวซ้ำพอเมื่อไรกลับมากดปุ่มนี้' },
      old.star.steps[4], { by: 'N', say: 'เอา SP ใหม่ไปใส่ในหน้าปรับแต่งสกิลได้เลย', run: () => H.map(0, 0) }] })
    set('tri', { steps: [{ by: 'M', at: '.tmChange', say: 'แผนใหม่ "สามประสาน" ยืนหน้าทั้งสามคน HP +8% ลองเปลี่ยนดูได้' }] })
    set('end', { steps: [
      { by: 'K', at: '.smPill.diff', say: 'จบบทที่ 1 แล้ว ระดับยากและนรกเปิดให้เล่น ลงสู้ได้ 3 ตัว ช่องที่ 4 เปิดเมื่อจบบทที่ 3' },
      { by: 'N', say: 'ลืมเรื่องไหน เปิดสมุดบทสอนได้ที่ปุ่มตั้งค่าในเมือง' }] })
    full.id = 'skillfull'; full.t = 'คู่มือสกิลแบบเต็ม'; full.d = 'ทุกปุ่มในหน้าปรับแต่งสกิล (27 ขั้น)'; full.when = () => false
    const S = full.steps, add = l => LESSONS.push(l), first = l => add({ any: 1, ...l })
    LESSONS.splice(LESSONS.indexOf(full), 0, { id: 'skill', at: 6, t: 'ปรับแต่งสกิล', d: 'ใช้ SP อัปสกิล และบันทึก Build', page: 'story', when: onMap(6), open: () => { if (page() !== 'build') openBuild(0, 0) }, steps: [
      { by: 'K', nav: 1, say: 'เรามีแต้มสกิล (SP) ที่ยังไม่ได้ใช้ ไปใส่กัน', run: () => openBuild(0, 0) }, S[1],
      { by: 'K', at: '#bsBody .c.sel', page: 'build', say: 'ใบที่มีเครื่องหมายถูกคือสกิลที่ใช้อยู่ มีให้เลือก 6 ใบ ใช้ได้ 3' },
      { by: 'K', at: '#bsBody .c.sel .pm button:last-child', go: 1, soft: 1, page: 'build', say: 'กด +1 Lv. ใช้ 1 SP คืนแต้มได้ตลอด ลองได้ไม่ต้องกลัวพลาด' },
      { by: 'K', at: '#bsMain .r2 button:nth-child(2)', go: 1, page: 'build', say: 'แท็บ Passive คือผลติดตัว ใช้ SP กองเดียวกัน' },
      { ...S[S.length - 1], say: 'ใส่ SP ที่เหลือตามใจ แล้วกดบันทึก Build' }] })
    old.bridge.when = () => false; LESSONS.splice(LESSONS.indexOf(old.bridge), 1)
    // หน้าที่เข้าครั้งแรก: สั้นๆ 1-3 ขั้น ขึ้นให้ผู้เล่นทุกคนที่ยังไม่เคยเห็น
    first({ id: 'v-city', at: 1, t: 'เมือง', d: 'ปุ่มหลักในหน้าเมือง', page: 'city', when: () => page() === 'city' && clear() >= 1 && clear() < 30, open: () => home(), steps: [
      { by: 'N', at: '.lobIc.adv', say: 'เข็มทิศพาไปเนื้อเรื่องและทุกโหมดต่อสู้', page: 'city' },
      { by: 'N', at: '#lobDaily', opt: 1, say: 'แวะรับของรายวันตรงนี้ได้ทุกวัน', page: 'city' },
      { by: 'N', at: '.lobIc.side', say: 'ภารกิจ ทำครบแล้วกลับมารับเหรียญกับผลึก', page: 'city' }] })
    for (const [q, at, nx] of [[4, 90, 'สี่'], [5, 120, 'ห้า']]) first({ id: 'slot' + q, at, t: 'ช่องฮีโร่ที่ ' + q, d: 'เลือกเพื่อนคนที่' + nx, page: 'story', when: () => page() === 'story' && clear() >= at && clear() < at + 5, open: () => H.map(0, 0), steps: [
      { by: 'M', say: `ช่องฮีโร่ที่ ${q} เปิดแล้ว ไปเลือกเพื่อนคนที่${nx}กัน`, run: () => H.party() },
      { by: 'M', at: () => document.querySelector('.place.empty') || document.querySelector('.tmField'), say: 'แตะการ์ดแล้วเลือกเพื่อนจากแถบล่าง ตัวสำรองเลเวลขึ้นมาใกล้ทีมแล้ว ครบทุกช่องโบนัสแผนจะทำงาน' }] })
    first({ id: 'v-tower', at: 12, t: 'หอคอยกาลเวลา', d: 'ไต่ชั้นรับตราดารา', page: 'tower', when: () => page() === 'tower', open: () => H.map(1, 0), steps: [
      { by: 'K', at: '#hfp.p-tower .go,#hfp.p-tower .gold', say: 'ไต่ทีละชั้น ทุก 5 ชั้นมีบอสและได้ตราดาราที่เพิ่ม HP ถาวร แพ้แล้วลองใหม่ได้' }] })
    first({ id: 'v-bridge', at: 15, t: 'สะพานนิรันดร์', d: 'หมวก รองเท้า แหวน และสร้อย', page: 'bridge', when: () => page() === 'bridge', open: () => H.bridge(), steps: [
      { by: 'M', at: () => [...document.querySelectorAll('#hfp button')].find(b => /เลือกบอส/.test(b.textContent)), opt: 1, say: 'เลือกบอสที่ดรอปชุดที่อยากได้ ใส่เซ็ตเดียวกันได้โบนัส' },
      { by: 'M', at: () => [...document.querySelectorAll('#hfp button')].find(b => /จัดทีม/.test(b.textContent)), opt: 1, say: 'ทีมสะพานลงได้ 4 ตัว แยกจากทีมเนื้อเรื่อง' },
      { by: 'M', at: () => [...document.querySelectorAll('#hfp button')].find(b => /เริ่มฟาร์ม/.test(b.textContent)), opt: 1, say: 'ทีมสู้เองทั้งหมด กดเริ่มแล้วดูได้เลย' }] })
    first({ id: 'v-raid', at: 30, t: 'Raid Boss', d: 'บอสประจำวันและเซตอุปกรณ์', page: 'raid', when: () => page() === 'raid', open: () => Raid.open(), steps: [
      { by: 'M', at: '#rdp .act button', say: 'ชนะได้วันละ 3 ครั้ง แพ้ไม่เสียสิทธิ์ ชนะแล้วได้ชิ้นส่วนเซตและเปิดบอสตัวถัดไป' }] })
    first({ id: 'v-gem', at: 4, t: 'อัญมณีกาลเวลา', d: 'แร่จากเนื้อเรื่อง + กลีบเวลาจากสวน', page: 'gem', when: () => page() === 'gem', open: () => Gem.open('make'), steps: [
      { by: 'M', at: '#gmp.make .nd', opt: 1, say: 'แร่หลอมจากของที่มอนสเตอร์ดรอป ส่วนกลีบเวลาได้จากสวนเวลาลอยฟ้าทุกโหมด' },
      { by: 'M', at: '#gmp nav', say: 'ทำเสร็จแล้วฝังในอุปกรณ์ ระดับ 3 มีเอฟเฟกต์พิเศษ ใส่ได้ตัวละ 1 เม็ด' }] })
    first({ id: 'v-plus', at: 30, t: 'โรงตีบวก', d: 'เพิ่มค่าอุปกรณ์ด้วยแร่', page: 'plus', when: () => page() === 'plus', open: () => Raid.forge(), steps: [
      { by: 'M', at: '#fgp .bag', say: 'เลือกชิ้นที่ใส่อยู่ก่อน' },
      { by: 'M', at: '#fgp .hit', say: 'ตีบวกใช้แร่กับเหรียญ พลาดแล้วของไม่หาย และครั้งหน้ามีโอกาสมากขึ้น' }] })
  }
  const starId = () => { const s = H.st(), c = H.uxState().costs; return s.owned.find(i => s.stars[i] < 10 && s.dupes[i] >= c[s.stars[i]]) ?? -1 }

  // ---------- กล่องบทสอน ----------
  const el = document.createElement('div'); el.id = 'tutor'; el.hidden = true
  el.innerHTML = '<i class=hole></i><div class=bub role=dialog aria-live=polite><i class=fc></i><div><b></b><p></p><div class=rw><button class="tNext gold">เข้าใจแล้ว</button><span class=tp></span><button class=tSkip>ข้ามเรื่องนี้</button></div></div></div>'
  document.body.append(el); const hole = el.querySelector('.hole'), bub = el.querySelector('.bub')
  const NAME = { K: ['Kiran', 0], M: ['Mava', 1], N: ['Nima', 2] }
  let gate = -1, gateId = '', cur = null, k = 0, lost = 0, forced = false, hold = 0, shown = -1, moved = null

  function find(st) {
    if (!st.at) return { none: 1 }
    const inner = !world.hidden, doc = inner ? frame().document : document
    const t = typeof st.at === 'function' ? st.at() : [...doc.querySelectorAll(st.at)].find(e => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && getComputedStyle(e).visibility !== 'hidden' })
    if (!t || (st.go && t.disabled && !st.soft)) return null
    const r = t.getBoundingClientRect(); if (r.width < 4) return null
    const o = inner ? world.getBoundingClientRect() : { left: 0, top: 0 }
    return { t, off: st.go && t.disabled, x: r.left + o.left, y: r.top + o.top, w: r.width, h: r.height }
  }
  const stepPage = st => st.page || null
  function place(f, st) {
    const home_ = panel.open ? panel : document.body; if (el.parentNode !== home_) home_.append(el)
    const W = innerWidth, Hh = innerHeight, pad = 6
    el.hidden = false; el.classList.toggle('free', !!f.none)
    const act = st.go && !f.off, sid = cur.id + k + (act ? 'a' : '')
    if (shown !== sid) {
      shown = sid; const [nm, row] = NAME[st.by || 'K']
      bub.querySelector('b').textContent = nm; bub.querySelector('.bigx')?.remove(); bub.querySelector('p').textContent = typeof st.say === 'function' ? st.say() : st.say; bub.classList.toggle('large', !!st.big); if (st.html) bub.querySelector('p').insertAdjacentHTML('beforebegin', `<div class=bigx>${st.html()}</div>`); bub.querySelector('.fc').style.backgroundPosition = (st.by === 'M' ? 33.333 : 33.333) + '% ' + row / 8 * 100 + '%'
      bub.querySelector('.tNext').hidden = !!act; bub.querySelector('.tNext').textContent = k === cur.steps.length - 1 ? 'เริ่มเลย' : 'เข้าใจแล้ว'
      bub.querySelector('.tp').textContent = (act ? 'แตะจุดที่สว่าง · ' : '') + (k + 1) + '/' + cur.steps.length
      bub.classList.remove('in'); void bub.offsetWidth; bub.classList.add('in'); sfxPlay('ui_open', { vol: .5 })
      if (f.t && (f.y < 0 || f.y + f.h > Hh)) f.t.scrollIntoView({ block: 'center', inline: 'nearest' })
      else if (f.t && (f.x < 0 || f.x + f.w > W)) f.t.scrollIntoView({ block: 'nearest', inline: 'center' })
    }
    if (f.none) { hole.style.cssText = `left:${W / 2}px;top:${Hh / 2}px;width:0;height:0`; bub.style.cssText = `left:${Math.max(8, (W - bub.offsetWidth) / 2)}px;top:${Math.max(8, (Hh - bub.offsetHeight) / 2)}px`; return }
    const x = Math.max(2, f.x - pad), y = Math.max(2, f.y - pad), w = Math.min(W - 4, f.x + f.w + pad) - x, h = Math.min(Hh - 4, f.y + f.h + pad) - y
    hole.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`
    // วางกล่องคำพูดในด้านที่ว่างที่สุด ไม่ทับปุ่มที่ชี้
    const bw = bub.offsetWidth, bh = bub.offsetHeight, g = 12, mid = v => Math.min(Math.max(8, v), W - bw - 8), opt = [
      [Hh - (y + h) - bh - g, mid(x + w / 2 - bw / 2), y + h + g], [y - bh - g, mid(x + w / 2 - bw / 2), y - bh - g],
      [W - (x + w) - bw - g, x + w + g, Math.min(Math.max(8, y + h / 2 - bh / 2), Hh - bh - 8)], [x - bw - g, x - bw - g, Math.min(Math.max(8, y + h / 2 - bh / 2), Hh - bh - 8)]]
    let b = opt.find(o => o[0] >= 0); if (!b) b = [0, mid(W / 2 - bw / 2), y + h / 2 > Hh / 2 ? 8 : Hh - bh - 8]
    bub.style.cssText = `left:${b[1]}px;top:${b[2]}px`
  }
  const hide = () => { el.hidden = true; shown = -1 }
  function finish(done = true) { if (cur && done) { H.st().tut[cur.id] = 1; H.save() } cur = null; forced = false; hide(); hold = Date.now() + 500 }
  function advance() { if (!cur) return; const st = cur.steps[k]; k++; lost = 0; shown = -1; el.hidden = true; hold = Date.now() + 260; const last = k >= cur.steps.length; if (last) finish(); if (st.run) st.run() }
  function begin(l, f = false) { cur = l; k = 0; lost = 0; forced = f; shown = -1 }
  function tick() {
    if (!window.H?.st || Date.now() < hold) return
    const p = page(); if (p === 'vn' || p === 'login') return hide()
    if (!cur) {
      const nb = H.newbie() || H.st().prog && !H.st().tut.end; if (!nb && !window.HFNEXT) return
      const l = LESSONS.find(l => !H.st().tut[l.id] && (nb || l.any) && l.when()); if (!l) return
      // ชุดใหม่: บนแผนที่เนื้อเรื่องสอนได้ทีละบทต่อหนึ่งด่านที่ผ่าน ไม่ต่อกันยาว
      if (window.HFNEXT && l.page === 'story') { if (gate === clear() && gateId !== l.id) return; gate = clear(); gateId = l.id }
      begin(l)
    }
    const st = cur.steps[k], f = find(st)
    if (f && (!f.none || okPage(p, st))) { lost = 0; return place(f, st) }
    hide(); lost += 1
    if (st.opt && lost > 4) { k++; lost = 0; if (k >= cur.steps.length) finish(); return }
    // ออกจากหน้าที่สอนไปแล้ว: เรียนเกินครึ่งถือว่าจบ ไม่งั้นพักไว้ก่อน ครั้งหน้าเริ่มใหม่
    if (lost > (p === 'war' ? 60 : 12) || (cur.page === 'war' && p !== 'war' && lost > 3)) finish(cur.loose !== undefined && k >= cur.loose)
  }
  const okPage = (p, st) => st.page ? p === st.page : !['war'].includes(p) || cur.page === 'war'
  const hit = e => { if (!cur || el.hidden) return; const st = cur.steps[k]; if (!st.go) return; const f = find(st); if (f?.t?.contains(e.target)) setTimeout(advance, 0) }
  document.addEventListener('click', hit, true)
  world.addEventListener('load', () => { try { frame().document.addEventListener('click', hit, true) } catch {} }); try { frame().document.addEventListener('click', hit, true) } catch {}
  bub.querySelector('.tNext').onclick = e => { e.stopPropagation(); sfxPlay('ui_confirm'); advance() }
  bub.querySelector('.tSkip').onclick = e => { e.stopPropagation(); finish() }
  setInterval(() => { if (!document.hidden) tick() }, 180); addEventListener('resize', () => { if (cur && !el.hidden) tick() })
  // ตามปุ่มที่ชี้เมื่อมันเลื่อน: ทำงานเฉพาะตอนกล่องบทสอนเปิดอยู่ (เดิมวนทุกเฟรมตลอดเกม)
  let following = false
  function follow() { if (!cur || el.hidden || document.hidden) { following = false; return } const f = find(cur.steps[k]); if (f && !f.none) { const s = [f.x, f.y, f.w].map(Math.round).join(); if (s !== moved) { moved = s; place(f, cur.steps[k]) } } requestAnimationFrame(follow) }
  new MutationObserver(() => { if (!el.hidden && !following) { following = true; requestAnimationFrame(follow) } }).observe(el, { attributes: true, attributeFilter: ['hidden'] })

  // ---------- เปิดโหมดทีละขั้นสำหรับผู้เล่นใหม่ ----------
  const GATES = { tower: [12, 'หอคอยกาลเวลา'], bridge: [15, 'สะพานนิรันดร์'], mine: [18, 'เหมืองเพลิงกาล'], summon: [20, 'หออัญเชิญ'], hard: [30, 'ระดับยากและนรก'], garden: [30, 'สวนกาลเวลา'] }
  const testOpen = g => { try { return g === 'summon' && localStorage.getItem('hf-test-summon') === '1' } catch { return false } } // ปุ่มทดสอบในตั้งค่า: เปิดหออัญเชิญเฉพาะเครื่องนี้
  const locked = g => g === 'garden' ? clear() < 30 && !GChar.any() && !GChar.old() : !testOpen(g) && H.newbie() && clear() < GATES[g][0]
  function testSummon() { try { const on = localStorage.getItem('hf-test-summon') === '1'; on ? localStorage.removeItem('hf-test-summon') : localStorage.setItem('hf-test-summon', '1'); if (!on) { const t = H.st().tickets; if (t && (t[0] | 0) < 10) { t[0] = 10; H.save() } } } catch {} ; window.config?.() }
  function wall(g) { const [n, t] = GATES[g]; sfxPlay('ui_deny'); pop('soon', t, `<div class=soon><b>🔒 ผ่าน 1-${n} เพื่อปลดล็อก</b><p>ตอนนี้ผ่านแล้ว ${clear()} ด่าน · เล่นเนื้อเรื่องต่ออีก ${n - clear()} ด่าน</p><button class=gold onclick="H.map(0)">ไปเนื้อเรื่อง</button></div>`) }
  { const map = H.map; H.map = (i, j, l) => i === 1 && locked('tower') ? wall('tower') : i === 2 && locked('mine') ? wall('mine') : i === 0 && j > 0 && locked('hard') ? wall('hard') : map(i, j, l)
    for (const [o, f, g] of [[H, 'summon', 'summon'], [H, 'bridge', 'bridge'], [H, 'vaultPage', 'bridge'], [window, 'runBridge', 'bridge'], [window, 'bridgeFormation', 'bridge'], [H, 'bteam', 'bridge']]) { const was = o[f]; if (was) o[f] = (...a) => locked(g) ? wall(g) : was(...a) } }

  // ---------- ผู้เล่นใหม่: เริ่มที่ฉาก 1-1 ทันที ----------
  window.starterScreen = () => { if (!H.needsStarter()) return; H.newGame(); uxPrefs.auto = false; savePrefs(); H.map(0, 0, 1); H.start() }

  // ---------- สมุดบทสอน และโหมดลองเป็นผู้เล่นใหม่ ----------
  const KEYS = ['chronos-city-v1', 'hf-expedition-1', 'hourfall-build-2', 'hf-prefs', 'hf-bridge-mode'], MAIN = 'hf-save-main', TRIAL = 'hf-save-trial'
  const grab = () => Object.fromEntries(KEYS.map(k => [k, localStorage.getItem(k)])), put = o => KEYS.forEach(k => o && o[k] != null ? localStorage.setItem(k, o[k]) : localStorage.removeItem(k))
  const trial = () => { try { return !!localStorage.getItem(MAIN) } catch { return false } }
  function swapSave(mode) {
    try {
      if (mode === 'new') { if (!trial()) localStorage.setItem(MAIN, JSON.stringify(grab())); put(null) }
      if (mode === 'main') { const o = JSON.parse(localStorage.getItem(MAIN)); localStorage.setItem(TRIAL, JSON.stringify(grab())); put(o); localStorage.removeItem(MAIN) }
      if (mode === 'resume') { const o = JSON.parse(localStorage.getItem(TRIAL)); localStorage.setItem(MAIN, JSON.stringify(grab())); put(o) }
      location.reload()
    } catch { pop('soon', 'สลับเซฟไม่ได้', '<div class=soon><p>เบราว์เซอร์นี้ไม่ให้เก็บข้อมูลเพิ่ม เซฟเดิมยังอยู่ครบ</p></div>') }
  }
  function settings() {
    const has = (() => { try { return !!localStorage.getItem(TRIAL) } catch { return false } })()
    return `<h3 style="margin-top:18px">บทสอนและเซฟ</h3><div class=row><button class=gold onclick="Tutor.book()">สมุดบทสอน</button><button onclick="Tutor.testSummon()">${testOpen('summon') ? '✓ หออัญเชิญเปิดอยู่ (ทดสอบ) · กดเพื่อปิด' : 'เปิดหออัญเชิญ (ทดสอบ)'}</button>${trial() ? `<button onclick="Tutor.swap('main')">กลับไปเซฟหลัก</button><button onclick="Tutor.swap('new')">เริ่มบทสอนใหม่ตั้งแต่ต้น</button>` : `<button onclick="Tutor.swap('new')">ลองเล่นแบบผู้เล่นใหม่</button>${has ? `<button onclick="Tutor.swap('resume')">เล่นเซฟทดลองต่อ</button>` : ''}`}</div><p><small>${trial() ? 'กำลังใช้เซฟทดลอง เซฟหลักของคุณเก็บไว้ครบ' : 'เซฟหลักจะถูกเก็บไว้ กลับมาเล่นต่อได้ทุกเมื่อจากหน้านี้'}</small></p>`
  }
  function book() {
    const n = clear(), nb = H.newbie()
    pop('tbook', 'สมุดบทสอน', `<div id=tbook><p>แตะเรื่องที่อยากดูซ้ำ เกมจะพาไปที่หน้านั้นแล้วสอนทีละขั้น</p><div class=tg>${[...LESSONS].filter(l => l.open).sort((a, b) => (a.id === 'skillfull') - (b.id === 'skillfull') || a.at - b.at).map(l => { const off = nb && n < l.at || l.id === 'star' && starId() < 0 || l.id === 'pure' && !Gear.data().stone && false; return `<button onclick="Tutor.replay('${l.id}')" ${off ? 'disabled' : ''}><b>${off ? '🔒 ' : H.st().tut[l.id] ? '✓ ' : ''}${l.t}</b><small>${nb && n < l.at ? 'ผ่าน 1-' + l.at + ' ก่อน' : l.d}</small></button>` }).join('')}</div></div>`)
  }
  function replay(id) { const l = LESSONS.find(x => x.id === id); if (!l) return; finish(false); l.open(); setTimeout(() => { begin(l, true); if (l.steps[0].nav && page() === l.steps[1]?.page) k = 1; hold = 0 }, 450) }
  return { book, replay, settings, testSummon, swap: swapSave, page, LESSONS, GATES, locked, wall, get cur() { return cur && [cur.id, k] }, stop: () => finish(false) }
})()
window.Tutor = Tutor
