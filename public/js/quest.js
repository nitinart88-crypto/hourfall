// ภารกิจ (หน้าสมุดภารกิจ quest/index.html เปิดเป็นชั้นเต็มจอทับเมือง)
// รายวัน (รีเซ็ตเที่ยงคืน) · รายสัปดาห์ (รีเซ็ตวันจันทร์) · ความสำเร็จ (ครั้งเดียว) · เช็กอิน = รางวัลรายวันใน js/daily.js
// นับความคืบหน้าด้วย Quest.ev(ชนิด, จำนวน) · เก็บใน s.quest ของเซฟผจญภัย · รางวัล [เหรียญ, แร่, ผลึก]
const Quest = (() => {
  // [id, ชื่อ, เป้า, รางวัล, ไอคอน, ปลดล็อกเมื่อผ่าน 1-x]
  const DAY = [
    ['login', 'เข้าสู่เกม', 1, [300, 0, 2], 0],
    ['win', 'ชนะการต่อสู้ 3 ครั้ง', 3, [500, 2, 0], 1],
    ['story', 'ผ่านด่านเนื้อเรื่อง 2 ครั้ง', 2, [400, 0, 3], 6],
    ['level', 'อัปเลเวลฮีโร่ 3 ระดับ', 3, [300, 0, 2], 4],
    ['check', 'รับรางวัลเช็กอินวันนี้', 1, [200, 0, 2], 5],
    ['tower', 'ผ่านหอคอยกาลเวลา 1 ชั้น', 1, [400, 0, 3], 3, 12],
    ['summon', 'อัญเชิญฮีโร่ 1 ครั้ง', 1, [0, 0, 10], 4, 20],
  ]
  const WEEK = [
    ['login', 'เข้าเกม 5 วัน', 5, [1000, 0, 5], 0],
    ['win', 'ชนะการต่อสู้ 20 ครั้ง', 20, [1200, 5, 0], 1],
    ['story', 'ผ่านด่านเนื้อเรื่อง 10 ครั้ง', 10, [1000, 0, 10], 6],
    ['level', 'อัปเลเวลฮีโร่ 15 ระดับ', 15, [800, 3, 0], 4],
    ['tower', 'ผ่านหอคอยกาลเวลา 5 ชั้น', 5, [900, 0, 8], 3, 12],
    ['summon', 'อัญเชิญฮีโร่ 5 ครั้ง', 5, [0, 0, 30], 4, 20],
  ]
  // ความสำเร็จ: ค่าความคืบหน้าอ่านจากเซฟ
  const ACH = [
    ['c10', 'ผ่านบทที่ 1 ถึง 1-10', 10, [1000, 0, 10], 6, 0, s => s.clear[0]],
    ['c20', 'ผ่านบทที่ 1 ถึง 1-20', 20, [2000, 0, 20], 6, 0, s => s.clear[0]],
    ['c30', 'จบบทที่ 1 (ผ่าน 1-30)', 30, [3000, 0, 30], 6, 0, s => s.clear[0]],
    ['h5', 'มีฮีโร่ 5 ตัว', 5, [1000, 0, 10], 4, 0, s => s.owned.length],
    ['h10', 'มีฮีโร่ 10 ตัว', 10, [2000, 0, 20], 4, 0, s => s.owned.length],
    ['w50', 'ชนะการต่อสู้รวม 50 ครั้ง', 50, [1500, 5, 0], 1, 0, (s, q) => q.tot.win || 0],
    ['w100', 'ชนะการต่อสู้รวม 100 ครั้ง', 100, [3000, 10, 0], 1, 0, (s, q) => q.tot.win || 0],
    ['t10', 'พิชิตหอคอยชั้นที่ 10', 10, [1500, 0, 15], 3, 12, s => s.clear[3]],
  ]
  const BOX = { d: [[200, 0, 2], [300, 1, 3], [400, 1, 5], [600, 2, 10]], w: [[800, 2, 5], [1200, 3, 8], [1600, 4, 12], [2500, 6, 25]] }
  const today = () => Save.today(), week = () => Math.floor((today() + 3) / 7) // สัปดาห์เริ่มวันจันทร์
  function st() {
    const s = H.st(); let q = s.quest
    if (!q || typeof q !== 'object') q = s.quest = {}
    q.tot ||= {}; q.ach ||= {}
    if (q.d !== today()) { q.d = today(); q.dc = {}; q.dg = {}; q.db = [] }
    if (q.w !== week()) { q.w = week(); q.wc = {}; q.wg = {}; q.wb = [] }
    q.dc ||= {}; q.dg ||= {}; q.db ||= []; q.wc ||= {}; q.wg ||= {}; q.wb ||= []
    return q
  }
  const open_ = t => !t[5] || !(window.Tutor?.locked) || !H.newbie() || H.st().clear[0] >= t[5]
  // นับความคืบหน้า
  function ev(k, n = 1) {
    try {
      const q = st(); q.dc[k] = (q.dc[k] || 0) + n; q.wc[k] = (q.wc[k] || 0) + n; q.tot[k] = (q.tot[k] || 0) + n; H.save(); dot()
    } catch {}
  }
  function login() { const q = st(); if (!q.dc.login) { q.dc.login = 1; q.wc.login = (q.wc.login || 0) + 1; H.save() } }
  // รายการของแท็บ: {id,name,n,total,gift,icon,lock,got}
  function list(tab) {
    const s = H.st(), q = st()
    if (tab === 0) return DAY.map(t => ({ id: t[0], name: t[1], n: Math.min(t[2], q.dc[t[0]] || 0), total: t[2], gift: t[3], icon: t[4], lock: open_(t) ? 0 : t[5], got: !!q.dg[t[0]] }))
    if (tab === 1) return WEEK.map(t => ({ id: t[0], name: t[1], n: Math.min(t[2], q.wc[t[0]] || 0), total: t[2], gift: t[3], icon: t[4], lock: open_(t) ? 0 : t[5], got: !!q.wg[t[0]] }))
    return ACH.map(t => ({ id: t[0], name: t[1], n: Math.min(t[2], t[6](s, q) || 0), total: t[2], gift: t[3], icon: t[4], lock: open_(t) ? 0 : t[5], got: !!q.ach[t[0]] }))
  }
  const ready = t => !t.lock && !t.got && t.n >= t.total
  function pct(tab) { const l = list(tab).filter(t => !t.lock); return l.length ? Math.floor(100 * l.filter(t => t.n >= t.total).length / l.length) : 0 }
  function boxes(tab) { if (tab > 1) return []; const q = st(), got = tab ? q.wb : q.db, p = pct(tab); return BOX[tab ? 'w' : 'd'].map((g, i) => ({ at: 25 * (i + 1), gift: g, got: !!got[i], ready: p >= 25 * (i + 1) && !got[i] })) }
  function pay(g) { if (g[0]) { coins += g[0]; persist() } const s = H.st(); if (g[1]) s.ore += g[1]; if (g[2]) s.gem += g[2] }
  // รับรางวัล: tab, รายการ id (null = ทั้งหมดที่พร้อม) · คืนผลรวมที่ได้
  function claim(tab, id = null) {
    const q = st(), sum = [0, 0, 0], add = g => g.forEach((v, i) => sum[i] += v)
    for (const t of list(tab)) if (ready(t) && (id === null || id === t.id)) { add(t.gift); (tab === 0 ? q.dg : tab === 1 ? q.wg : q.ach)[t.id] = 1 }
    if (id === null) boxes(tab).forEach((b, i) => { if (b.ready) { add(b.gift); (tab ? q.wb : q.db)[i] = 1 } })
    pay(sum); H.save(); dot(); if (sum.some(Boolean)) sfxPlay('coin'); return sum
  }
  function chest(tab, i) { const b = boxes(tab)[i]; if (!b?.ready) return null; const q = st(); (tab ? q.wb : q.db)[i] = 1; pay(b.gift); H.save(); dot(); sfxPlay('coin'); return b.gift }
  const any = () => [0, 1, 2].some(t => list(t).some(ready) || boxes(t).some(b => b.ready)) || window.Daily?.can()
  function dot() { const b = document.querySelector('#city button.lobHit[aria-label="Quests"]'); if (!b) return; let d = b.querySelector('.dot'); if (!d) { d = document.createElement('i'); d.className = 'dot'; b.append(d) } d.hidden = !any() }
  // ไปทำ: พาไปหน้าที่ทำภารกิจนั้นได้
  const GO = { win: () => H.map(0, 0), story: () => H.map(0, 0), level: () => H.openHero(0), check: () => Daily.open(), tower: () => H.map(1), summon: () => H.summon(0), login: () => {} }
  // ---------- ชั้นเต็มจอ ----------
  const box = document.createElement('div'); box.id = 'questLayer'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'ภารกิจ'); document.body.append(box)
  let fr = null, cityWas = false
  function open() { if (panel.open) panel.close(); cityWas = city.hidden; box.hidden = false; if (!fr) { fr = document.createElement('iframe'); fr.title = 'ภารกิจ'; fr.src = 'quest/index.html?v=4'; box.append(fr) } else fr.contentWindow?.draw?.() }
  function close() { box.hidden = true; city.hidden = cityWas; dot() }
  function go(id) { close(); (GO[id] || (() => {}))() }
  // เริ่มนับ: เข้าเกม · อัญเชิญ · อัปเลเวล · เช็กอิน
  { const e = window.enter; window.enter = (...a) => { e(...a); setTimeout(() => { try { if (H.st().starter) login(); dot() } catch {} }, 1500) } }
  { const p = H.summonPull; H.summonPull = (k, t) => { const before = H.st().pulls.reduce((a, b) => a + b, 0); const r = p(k, t); const n = H.st().pulls.reduce((a, b) => a + b, 0) - before; if (n > 0) ev('summon', n); return r } }
  { const u = H.lvUp; H.lvUp = (i, k) => { const before = H.heroLv(i); const r = u(i, k); const n = H.heroLv(i) - before; if (n > 0) ev('level', n); return r } }
  if (window.Daily) { const c = Daily.claim; Daily.claim = (...a) => { const could = Daily.can(); const r = c(...a); if (could && !Daily.can()) ev('check'); return r } }
  setInterval(() => { if (!city.hidden && launch.hidden) { try { if (H.st().starter) login() } catch {} dot() } }, 5000)
  return { ev, list, pct, boxes, claim, chest, open, close, go, ready, any, money: () => [coins, H.st().ore, H.st().gem], check: () => window.Daily ? { days: Daily.DAYS, n: H.st().login?.n || 0, can: Daily.can() } : null }
})()
window.Quest = Quest
window.quest = () => Quest.open()
