// อุปกรณ์ 6 ช่อง: 0 อาวุธ · 1 หมวก · 2 เสื้อเกราะ · 3 รองเท้า · 4 แหวน · 5 สร้อย/ประดับ (ลำดับเดียวกับช่องใน js/studio.js)
// ค่าหลัก 1 ค่า + 3 ออปชันบวกหรือลบ (ร้าว 40% · สมดุล 54% · บริสุทธิ์ 6%) · ตีบวก +1~+10 (js/raid.js) เพิ่มค่าหลักขั้นละ 10%
// เนื้อเรื่องบท 1 ดรอปอาวุธ+เกราะ · บท 2-4 ตั้งค่าไว้แล้ว (CH) รอมีบทจริง · Raid Boss ดรอปชุดเซต 6 ชิ้น (src 1)
// เก็บใน s.ng = {items, stone, pity, id, cnt, ore:[เล็ก,กลาง,ใหญ่]} และ s.nw = {ฮีโร่: [6 ช่อง]} · ชิ้นหนึ่งสวมได้ทีละคน
const Gear = (() => {
  const ST = ['ATK', 'MATK', 'DEF', 'MDEF', 'HP', 'SPD', 'CRI'], KEY = { ATK: 0, DEF: 1, HP: 2, SPD: 3, CRI: 4, MATK: 15, MDEF: 16 }
  const CON = ['ร้าว', 'สมดุล', 'บริสุทธิ์'], SLOT = ['อาวุธ', 'หมวก', 'เสื้อเกราะ', 'รองเท้า', 'แหวน', 'สร้อยคอ']
  const SET = [
    { n: 'ตลาดฟ้า', r: '1-1 ถึง 1-10', m: 3, p: [2, 4], q: [1, 3], it: ['มีดเข็มตลาด', 'คทาโคมผ้า', 'ค้อนช่างฟ้า', 'เสื้อกั๊กคนส่งสาร', 'เกราะแผ่นทองเหลือง', 'ผ้าคลุมสีคราม'] },
    { n: 'หอระฆัง', r: '1-11 ถึง 1-20', m: 4, p: [3, 5], q: [2, 3], it: ['ดาบเข็มยาว', 'คทาลูกตุ้ม', 'ค้อนลิ้นระฆัง', 'ชุดนักปีนหอ', 'เกราะระฆังหล่อ', 'เสื้อคลุมผู้นับยาม'] },
    { n: 'บัลลังก์อรุณ', r: '1-21 ถึง 1-30', m: 5, p: [4, 6], q: [2, 4], it: ['ดาบแสงแรก', 'คทาดวงตะวัน', 'ค้อนองครักษ์', 'ชุดปีกรุ่งอรุณ', 'เกราะราชรักษ์', 'ผ้าคลุมแสงเช้า'] }]
  // ชนิดของ: n ชื่อ · sl ช่อง · mn ค่าหลัก · sh แผ่นภาพ (0 items 1 armour 2 bootsrings 3 access 4 raidsets) · c คอลัมน์ · ch บท
  const K = [
    ...['ดาบ/มีด', 'คทา', 'ค้อนโล่', 'เกราะเบา', 'เกราะหนัก', 'เสื้อคลุม'].map((n, c) => ({ n, sl: c < 3 ? 0 : 2, mn: ['ATK', 'MATK', 'DEF', 'SPD', 'HP', 'MDEF'][c], sh: 0, c, ch: 1 })),
    ...[['เสื้อกั๊ก', 2, 'SPD'], ['เกราะแผ่น', 2, 'HP'], ['ผ้าคลุม', 2, 'MDEF'], ['หมวกหนัง', 1, 'CRI'], ['หมวกเหล็ก', 1, 'DEF'], ['หมวกเวท', 1, 'MATK']].map(([n, sl, mn], c) => ({ n, sl, mn, sh: 1, c, ch: 2 })),
    ...[['รองเท้าปีก', 3, 'SPD'], ['รองเท้าเหล็ก', 3, 'DEF'], ['รองเท้าผ้าเวท', 3, 'MDEF']].map(([n, sl, mn], c) => ({ n, sl, mn, sh: 2, c, ch: 2 })),
    ...[['แหวนคม', 4, 'CRI'], ['แหวนพลัง', 4, 'ATK'], ['แหวนดารา', 4, 'MATK']].map(([n, sl, mn], c) => ({ n, sl, mn, sh: 2, c: c + 3, ch: 3 })),
    ...[['สร้อยหัวใจ', 5, 'HP'], ['ต่างหูจันทร์', 5, 'MDEF'], ['เข็มกลัดเวลา', 5, 'SPD']].map(([n, sl, mn], c) => ({ n, sl, mn, sh: 3, c, ch: 4 })),
    ...SLOT.map((n, sl) => ({ n, sl, mn: '', sh: 4, c: sl, raid: 1 }))]
  const RK = 21 // ชนิดชิ้นเซต Raid = RK + ช่อง
  // ชื่อขั้นของบท 2-4 และค่าตามขั้น (ยังไม่มีด่าน · ใช้เมื่อมีบทจริง)
  const CH = { 2: { t: ['ทองแดง', 'จันทรา', 'ออบซิเดียน'], m: [6, 7, 8] }, 3: { t: ['ทราย', 'ทองคราม', 'อรุณทอง'], m: [7, 8, 9] }, 4: { t: ['ดาวแรก', 'ดาวเงิน', 'ดาวราตรี'], m: [8, 9, 10] } }
  // ชุดเซต Raid: ค่าหลักแต่ละช่อง และโบนัส 2/4/6 ชิ้น (ดัชนีค่าใน js/studio.js stat)
  const RSET = [
    { n: 'มังกรดารา', boss: 'เซเลส·มังกรดารา', role: 'สายเวท', col: '#6fa8ff', mn: ['MATK', 'MDEF', 'HP', 'SPD', 'MATK', 'MDEF'], b: [[15, 8, 'MATK'], [10, 10, 'ลดคูลดาวน์'], [12, 20, 'ดาเมจหมู่']] },
    { n: 'ศิลาหลอม', boss: 'วัลคาร์·ศิลาหลอม', role: 'สายแทงก์ / ตีหนัก', col: '#ff8a3c', mn: ['ATK', 'DEF', 'HP', 'DEF', 'ATK', 'HP'], b: [[1, 8, 'DEF'], [2, 12, 'HP'], [21, 15, 'สะท้อนดาเมจ']] },
    { n: 'วิหคคราส', boss: 'น็อกซ์·วิหคคราส', role: 'สายนักฆ่า', col: '#b98cff', mn: ['ATK', 'CRI', 'HP', 'SPD', 'CRI', 'ATK'], b: [[4, 6, 'โอกาสคริ'], [3, 8, 'SPD'], [5, 25, 'CRI DMG']] }]
  const RV = { m: 11, p: [6, 9], q: [2, 4] }
  const DROP = .5, PURE = .06, CRACK = .40, PITY = 30, MAX = 240, OPEN = 4 // สวมได้เมื่อผ่าน 1-4 (ฉาก 1-5)
  const R = n => Math.floor(Math.random() * n), pick = a => a[R(a.length)]
  const half = (s, v) => s === 'CRI' || s === 'SPD' ? Math.max(1, Math.round(v / 2)) : v
  let cur = 0, sel = 0, flt = 'all', back = '', said = '', armed = ''

  // เซฟ: ซ่อมค่าที่หายไปทุกครั้งที่อ่าน
  function data() {
    const s = H.st()
    if (!s.ng || typeof s.ng !== 'object' || !Array.isArray(s.ng.items)) s.ng = { items: [], stone: 0, pity: 0, id: 1, cnt: [0, 0, 0] }
    if (!Array.isArray(s.ng.ore) || s.ng.ore.length !== 3) s.ng.ore = [0, 0, 0]
    if (!data.ok) {
      data.ok = true
      const good = t => t && Number.isInteger(t.id) && K[t.k] && t.z >= 0 && t.z < 3 && CON[t.con] && Array.isArray(t.main) && Array.isArray(t.op) && [t.main, ...t.op].every(o => Array.isArray(o) && o[0] in KEY && Number.isFinite(o[1]))
      s.ng.items = s.ng.items.filter(good); s.ng.stone = Math.max(0, s.ng.stone | 0); s.ng.pity = Math.max(0, s.ng.pity | 0)
      s.ng.id = Math.max(1, ...s.ng.items.map(t => t.id + 1), s.ng.id | 0); if (!Array.isArray(s.ng.cnt)) s.ng.cnt = [0, 0, 0]
      for (const t of s.ng.items) t.lv = Math.max(0, Math.min(10, t.lv | 0))
      convert(s)
    }
    if (data.ok && localStorage.getItem('hf-gear-refund')) convert(s)
    if (!s.nw || typeof s.nw !== 'object') s.nw = {}
    for (const h in s.nw) { const w = s.nw[h]; if (!Array.isArray(w)) s.nw[h] = [0, 0, 0, 0, 0, 0]; else if (w.length === 2) s.nw[h] = [w[0], 0, w[1], 0, 0, 0]; else if (w.length !== 6) s.nw[h] = [0, 1, 2, 3, 4, 5].map(i => w[i] | 0) }
    return s.ng
  }
  // ของเก่าจากสะพานนิรันดร์ (s.drops และของในสตูดิโอ) แปลงเป็นแร่ตีบวกครั้งเดียว
  function convert(s) {
    const g = s.ng; let n = 0, mid = 0, big = 0
    if (!s.oldGear && s.drops && typeof s.drops === 'object') {
      for (const k of Object.keys(s.drops)) { const q = +k.split('-')[1] || 0; n++; if (q === 1) mid++; if (q >= 2) big++ }
      s.drops = {}; s.relics = {}; s.rolls = {}; s.oldGear = 1
    }
    try { const r = JSON.parse(localStorage.getItem('hf-gear-refund') || 'null'); if (r) { n += r[0] | 0; mid += r[1] | 0; big += r[2] | 0; localStorage.removeItem('hf-gear-refund') } } catch {}
    if (n) { g.ore[0] += n * 3; g.ore[1] += mid; g.ore[2] += big; g.conv = (g.conv || 0) + n }
  }
  const by = id => data().items.find(t => t.id === id), slot = t => K[t.k].sl
  const worn = i => { if (!window.H?.st) return [null, null, null, null, null, null]; data(); return (H.st().nw[i] || [0, 0, 0, 0, 0, 0]).map(id => id ? by(id) || null : null) }
  const who = id => { const w = H.st().nw; const h = Object.keys(w).find(h => w[h].includes(id)); return h === undefined ? -1 : +h }
  // ค่าจริงหลังตีบวก: ค่าหลัก +10% ต่อขั้น · +5 ค่าลบที่แย่สุดลดครึ่ง · +10 ค่าลบอีก 1 ค่าลดครึ่ง
  const r1 = v => Math.round(v * 10) / 10
  const all = t => { const lv = t.lv | 0, neg = t.op.map((o, i) => [o[1], i]).filter(x => x[0] < 0).sort((a, b) => a[0] - b[0]).slice(0, lv >= 10 ? 2 : lv >= 5 ? 1 : 0).map(x => x[1]); return [[t.main[0], r1(t.main[1] * (1 + .1 * lv))], ...t.op.map(([s, v], i) => [s, neg.includes(i) ? r1(v / 2) : v])] }
  const stats = t => all(t).map(([s, v]) => [KEY[s], v])
  const sg = v => (v > 0 ? '+' : '−') + Math.abs(v), line = t => CON[t.con] + (t.lv ? ' · +' + t.lv : '') + ' · ' + all(t).map(([s, v]) => s + ' ' + sg(v) + '%').join(' · ')
  const name = t => { const k = K[t.k]; return k.ch === 1 ? SET[t.z].it[t.k] : k.raid ? (k.sl === 0 ? ['คทามังกรดารา', 'ค้อนศิลาหลอม', 'มีดคู่วิหคคราส'][t.z] : SLOT[k.sl].replace('เสื้อ', '') + RSET[t.z].n) : k.n + CH[k.ch].t[t.z] }
  const tier = t => { const k = K[t.k]; return k.ch === 1 ? 'ชุด' + SET[t.z].n : k.raid ? 'เซต' + RSET[t.z].n : 'บทที่ ' + k.ch + ' · ' + CH[k.ch].t[t.z] }
  const open_ = () => !H.newbie() || H.st().clear[0] >= OPEN

  function roll(z, k, con) {
    const D = K[k], S = D.raid ? RV : D.ch === 1 ? SET[z] : { m: CH[D.ch].m[z], p: [3 + D.ch - 1 + z, 5 + D.ch - 1 + z], q: [2, 3 + (z > 0)] }
    const main = D.raid ? RSET[z].mn[D.sl] : D.mn, used = [], op = [], plus = con + 1
    // ลบต้องเจ็บจริง: ไม่ลบค่าหลัก สายกายภาพไม่ลบ MATK สายเวทไม่ลบ ATK
    const bad = ST.filter(x => x !== main && !(main === 'ATK' && x === 'MATK') && !(main === 'MATK' && x === 'ATK'))
    for (let i = 0; i < 3; i++) {
      const pos = i < plus, t = pick((pos ? ST : bad).filter(x => !used.includes(x) && x !== main)), [a, b] = pos ? S.p : S.q
      used.push(t); let v = a + R(b - a + 1); if (pos && con === 0) v *= 1.5
      op.push([t, (pos ? 1 : -1) * half(t, Math.round(v))])
    }
    return { id: data().id++, z, k, con, main: [main, half(main, S.m)], op, lock: con === 2 || !!D.raid, c: 0, lv: 0 }
  }
  const conRoll = (g, pure = PURE) => { g.pity++; const r = Math.random(); let con = r < pure ? 2 : r < pure + CRACK ? 0 : 1; if (g.pity >= PITY) con = 2; if (con === 2) g.pity = 0; return con }
  // ชิ้นเซต Raid: set 0-2 · sl ช่อง · ใช้การันตีบริสุทธิ์ร่วมกัน (โอกาสบริสุทธิ์ 12%)
  const raidPiece = (set, sl) => add(roll(set, RK + sl, conRoll(data(), .12)))
  function add(t) {
    const g = data(); g.items.unshift(t); g.cnt[t.con]++
    if (g.items.length > MAX) { const j = g.items.findLastIndex(x => !x.lock && !x.gem && who(x.id) < 0); if (j > 0) g.items.splice(j, 1) }
    return t
  }
  // เรียกตอนชนะด่านเนื้อเรื่อง (js/adventure.js finish) · first = ผ่านครั้งแรก
  function drop(n, first, level) {
    // ด่าน 31-60 = บทที่ 2: เสื้อเกราะ หมวก รองเท้า (ชนิด 6-14) ขั้นตามช่วงด่าน
    const ch = Math.min(5, Math.ceil(n / 30)), g = data(), z = Math.min(2, Math.floor(((n - 1) % 30) / 10)), out = { items: [], stone: 0 }
    // ผู้เล่นใหม่: ของชุดแรกสำหรับบทสอน 1-2 ได้มีด 1-4 ได้เกราะ
    const gift = first && level === 0 && H.newbie() ? { 2: [0, 1], 4: [4, 1] }[n] : null
    if (gift) out.items.push(add(roll(z, ...gift)))
    else if (Math.random() < DROP) {
      out.items.push(add(roll(z, ch === 5 ? 15 + R(6) : ch === 4 ? 18 + R(3) : ch === 3 ? 15 + R(3) : ch === 2 ? 6 + R(9) : R(6), conRoll(g))))
    }
    if (n % 10 === 0 && (first || Math.random() < .35)) { g.stone++; out.stone = 1 }
    return out.items.length || out.stone ? out : null
  }

  // เกรด S-D: ผลรวมออปชันเทียบช่วงที่สุ่มได้ของชนิดนั้น (บวกเต็ม 3 ค่า = 100% · ลบหนักสุด = 0%) · CRI/SPD นับสองเท่าเพราะค่าสุ่มถูกหารครึ่ง
  function grade(t) {
    const D = K[t.k], S = D.raid ? RV : D.ch === 1 ? SET[t.z] : { p: [2 + D.ch + t.z, 4 + D.ch + t.z], q: [2, 3 + (t.z > 0)] }
    const v = t.op.reduce((a, [s, x]) => a + x * (s === 'CRI' || s === 'SPD' ? 2 : 1), 0), lo = S.p[0] * 1.5 - 2 * S.q[1], hi = 3 * S.p[1], r = (v - lo) / (hi - lo)
    return r >= .9 ? 'S' : r >= .7 ? 'A' : r >= .45 ? 'B' : r >= .2 ? 'C' : 'D'
  }
  // ---------- ภาพ ----------
  const pic = (t, cls = '') => { const k = K[t.k]; return `<i class="ngi c${t.con} ${k.raid ? 'rs' : ''} ${cls}" role=img aria-label="${name(t)} ${CON[t.con]}${t.lv ? ' +' + t.lv : ''}"><b class=s${k.sh} style="background-position:${k.c * 20}% ${t.z * 50}%"></b>${t.lv ? `<s class=lv>+${t.lv}</s>` : ''}<u class="gr ${grade(t)}">${grade(t)}</u>${window.Gem?.ok(t) ? Gem.pic(...t.gem) : ''}</i>` }
  const badge = (z, cls = '') => `<i class="rbadge ${cls}" role=img aria-label="ตราเซต${RSET[z].n}" style="background-position:${z * 50}% 0"></i>`
  const ico = (k, cls = '') => `<i class="ngx ${cls}" style="background-position:${k * 20}% 0"></i>`
  const stone = ico(5, 'big')

  // ---------- หน้าอาวุธและเกราะ ----------
  const sum = l => { const t = {}; for (const s of ST) t[s] = 0; for (const x of l) if (x) for (const [s, v] of all(x)) t[s] += v; return t }
  const cls = v => v > 0 ? 'up' : 'dn'
  const weight = i => { const k = frame().kitQuiet(i, 0)?.values || [], mg = (k[15] || 0) > (k[0] || 0), r = H.heroRole(i), w = { ATK: mg ? .1 : 3, MATK: mg ? 3 : .1, DEF: 1, MDEF: 1, HP: 1.2, SPD: 1.6, CRI: 1.8 }; if (r === 'แทงก์') Object.assign(w, { DEF: 3, MDEF: 2, HP: 2.6, CRI: .8 }); if (r === 'ฮีล' || r === 'ซัพพอร์ต') Object.assign(w, { SPD: 2.6, HP: 1.8, CRI: 1 }); return w }
  const score = (t, w) => all(t).reduce((a, [s, v]) => a + v * w[s], 0) + (window.Gem?.ok(t) ? 4 * t.gem[1] : 0)
  function open(i = cur, q = -1, from) {
    if (!open_()) { pop('soon', 'อุปกรณ์', `<div class=soon><b>🔒 เปิดที่ด่าน 1-5</b><p>ของที่เก็บได้ตอนนี้รออยู่ในกระเป๋าแล้ว ${data().items.length} ชิ้น · ถึงหุบผาธาราแล้วจะสวมได้</p><button class=gold onclick="H.map(0)">ไปเนื้อเรื่อง</button></div>`); return }
    const own = playableIds.filter(x => H.st().owned.includes(x)); cur = own.includes(i) ? i : own[0]
    if (from !== undefined) back = from; else if (document.querySelector('#hfp.p-hero')) back = `H.openHero(${cur})`; else if (document.querySelector('#hfp.p-story,#hfp.p-victory')) back = 'H.map(0)'; else if (!document.querySelector('#ngp')) back = 'home()'
    if (q >= 0) { flt = String(q); sel = worn(cur)[q]?.id || 0 }
    said = ''; armed = ''; draw()
  }
  function draw() {
    const g = data(), s = H.st(), own = playableIds.filter(x => s.owned.includes(x)), E = worn(cur), it = by(sel)
    const L = g.items.filter(t => flt === 'all' || (flt === '2' ? t.con === 2 : flt === 'r' ? K[t.k].raid : slot(t) === +flt)).sort((a, b) => (who(b.id) >= 0) - (who(a.id) >= 0) || b.con - a.con || (b.lv | 0) - (a.lv | 0) || b.z - a.z || b.id - a.id)
    const trash = g.items.filter(t => t.con === 0 && !t.lock && who(t.id) < 0 && !t.lv), keep = document.querySelector('#ngp .bag')?.scrollTop || 0
    const cell = t => { const w = who(t.id); return `<button class="${t.id === sel ? 'on' : ''}" data-id="${t.id}" onclick="Gear.pick(${t.id})" title="${name(t)} · ${line(t)}">${pic(t)}${ico(t.con, 'bd')}${t.lock ? '<u class=lk>🔒</u>' : ''}${w >= 0 ? `<em>${heroName(w)}</em>` : ''}</button>` }
    const t = sum(E), has = [...new Set(g.items.map(slot))], sb = setOf(E)
    pop('gear', 'อุปกรณ์', `<div id=ngp><header><button class=sq onclick="${back || 'home()'}" aria-label="ย้อนกลับ">❮</button><h2>อุปกรณ์</h2><span title="ได้จากบอส 1-10 1-20 1-30 · ลบค่าติดลบได้ 1 ค่า">${ico(5)}หินชำระ <b>${g.stone}</b></span><span title="ดรอปครบ ${PITY} ชิ้นโดยไม่ได้บริสุทธิ์ ชิ้นที่ ${PITY} เป็นบริสุทธิ์แน่นอน">${ico(2)}การันตีบริสุทธิ์ <b>${g.pity}/${PITY}</b></span><span title="แร่ตีบวก เล็ก · กลาง · ใหญ่ ได้จากสะพานนิรันดร์">💠 แร่ <b>${g.ore.join(' · ')}</b></span><button class=hb onclick="Raid.forge(${sel || 0})"><i class="icn icp" style="--u:url(/assets/ui/lob/forge.webp?v=1);width:1.2em"></i> ตีบวก</button><button class=hb onclick="Raid.open()">⚔ Raid Boss</button><button class=hb onclick="Gem.open('wear', ${cur}, ${it ? slot(it) : 0})">อัญมณี</button></header>
<section class="pn bg"><nav>${[['all', 'ทั้งหมด'], ...SLOT.map((n, q) => [String(q), n]).filter(([q]) => has.includes(+q) || E[+q]), ['r', 'ชุดเซต'], ['2', 'บริสุทธิ์']].map(([k, v]) => `<button aria-pressed="${flt === k}" onclick="Gear.filter('${k}')">${v}</button>`).join('')}<button class=r onclick="Gear.trash()" ${trash.length ? '' : 'disabled'}>${armed === 'all' ? `ยืนยันย่อย ${trash.length} ชิ้น` : `ย่อยของร้าว (${trash.length})`}</button></nav><div class=bag>${L.map(cell).join('') || `<p>${g.items.length ? 'ไม่มีของแบบนี้' : 'ยังไม่มีของ ชนะด่านเนื้อเรื่องมีโอกาสดรอป 50%'}</p>`}</div><small>${g.items.length}/${MAX} ชิ้น · เนื้อเรื่องบทที่ 1 ดรอปอาวุธและเสื้อเกราะ · บทที่ 2 ดรอปเสื้อเกราะ หมวก รองเท้า · ชุดเซตทุกช่องได้จาก Raid Boss ${g.conv ? `· ของเก่าจากสะพาน ${g.conv} ชิ้นแปลงเป็นแร่ตีบวกแล้ว` : ''}</small></section>
<section class="pn dt">${it ? detail(it, E) : '<h3>รายละเอียด</h3><p>แตะไอเทมเพื่อดูค่าบวกและลบ</p>'}<div class=msg role=status>${said}</div></section>
<section class="pn hr"><h3>${heroName(cur)}</h3><div class=hs>${own.map(h => `<button data-h="${h}" aria-pressed="${h === cur}" onclick="Gear.hero(${h})" aria-label="${heroName(h)}" style="background-image:url(assets/story/faces.webp?v=2);background-size:500% 300%;background-position:${h % 5 * 25}% ${Math.floor(h / 5) * 50}%"></button>`).join('')}</div>
<div class="doll d6">${E.map((x, q) => `<div>${x ? `<button onclick="Gear.pick(${x.id})">${pic(x)}${ico(x.con, 'bd')}</button>` : `<button class=x onclick="Gear.slotTap(${q})" aria-label="ช่อง${SLOT[q]}ว่าง">+</button>`}<small>${SLOT[q]}</small></div>`).join('')}</div>${sb.length ? `<div class=sbon>${sb.map(([z, c]) => `<p>${badge(z)}<span><b style="color:${RSET[z].col}">เซต${RSET[z].n} ×${c}</b>${RSET[z].b.map((b, j) => `<small class="${c >= (j + 1) * 2 ? 'on' : ''}">${(j + 1) * 2} ชิ้น · ${b[2]} +${b[1]}%</small>`).join('')}</span></p>`).join('')}</div>` : ''}<dl>${ST.map(k => `<dt>${k}</dt><dd class="${t[k] ? cls(t[k]) : ''}">${t[k] ? sg(r1(t[k])) + '%' : '0'}</dd>`).join('')}</dl>
<button class="gold best" onclick="Gear.best()">สวมชิ้นที่เหมาะที่สุด</button></section></div>`)
    const b = document.querySelector('#ngp .bag'); if (b) b.scrollTop = keep
  }
  function detail(it, E) {
    const w = who(it.id), old = E[slot(it)], g = data(); let cmp = ''
    if (old && old !== it) { const a = sum([it]), b = sum([old]), d = ST.map(s => [s, a[s] - b[s]]).filter(x => x[1]); cmp = `<p class=cmp>เทียบกับ ${name(old)} ที่ ${heroName(cur)} สวมอยู่: ${d.map(([s, v]) => `<span class=${cls(v)}>${s} ${sg(v)}</span>`).join(' · ') || 'เท่ากัน'}</p>` }
    return `<div class=hd>${pic(it, 'lg')}<div><h3 class=k${it.con}>${name(it)}${it.lv ? ' +' + it.lv : ''}</h3><small>${ico(it.con)}${CON[it.con]}${it.c ? ' · ชำระแล้ว' : ''} · ${SLOT[slot(it)]} · เกรด ${grade(it)}<br>${tier(it)}</small></div></div>
<ul><li>${ico(3)}${it.main[0]} <small>ค่าหลัก${it.lv ? ' (ตีบวก)' : ''}</small><b class=up>+${all(it)[0][1]}%</b></li>${all(it).slice(1).map(([s, v], i) => `<li>${ico(v > 0 ? 3 : 4)}${s}${v < 0 ? `<button class=ps onclick="Gear.purify(${i})" ${g.stone ? '' : 'disabled'} title="ใช้หินชำระ 1 ก้อน">${ico(5)}ชำระออก</button>` : ''}<b class=${cls(v)}>${sg(v)}%</b></li>`).join('')}</ul>${cmp}
${K[it.k].raid ? `<p class=sset>${badge(it.z)}เซต${RSET[it.z].n} · ${RSET[it.z].b.map((b, j) => (j + 1) * 2 + ' ชิ้น ' + b[2] + ' +' + b[1] + '%').join(' · ')}</p>` : ''}<p class=gso>${Gem.ok(it) ? Gem.pic(...it.gem) + `<span>${Gem.name(...it.gem)}<br>${Gem.desc(...it.gem)}</span>` : '<i></i><span>ช่องอัญมณีว่าง</span>'}${w >= 0 ? `<button onclick="Gem.open('wear', ${w}, ${slot(it)})">${Gem.ok(it) ? 'เปลี่ยน' : 'ฝัง'}</button>` : ''}</p><div class=ac><button class="gold wr" onclick="Gear.wear()">${w === cur ? 'ถอดออก' : 'ให้ ' + heroName(cur) + ' สวม'}</button><button onclick="Raid.forge(${it.id})"><i class="icn icp" style="--u:url(/assets/ui/lob/forge.webp?v=1);width:1.2em"></i> ตีบวก${it.lv ? ' (+' + it.lv + ')' : ''}</button><button onclick="Gear.lock()">${it.lock ? 'ปลดล็อก' : 'ล็อก'}</button><button onclick="Gear.scrap()" ${it.lock || w >= 0 ? 'disabled' : ''}>ย่อย</button></div>`
  }
  const done = (m, snd = 'ui_click') => { said = m; armed = ''; H.save(); sfxPlay(snd); try { frame().render?.() } catch {} draw() }
  const put = (h, q, id) => { const w = H.st().nw; for (const k in w) w[k] = w[k].map(x => x === id ? 0 : x); w[h] = w[h] || [0, 0, 0, 0, 0, 0]; w[h][q] = id }
  // เซตที่สวม: [[set, จำนวน]] · โบนัสเป็นค่าของ js/studio.js
  const setOf = E => { const c = [0, 0, 0]; for (const t of E) if (t && K[t.k].raid) c[t.z]++; return c.map((n, z) => [z, n]).filter(x => x[1] > 0) }
  const bonus = i => [...setOf(worn(i)).flatMap(([z, n]) => RSET[z].b.filter((_, j) => n >= (j + 1) * 2).map(b => [b[0], b[1]])), ...(window.Gem ? Gem.bonus(i) : [])]
  function bestOn(h) { const w = weight(h); let n = 0; for (const q of [0, 1, 2, 3, 4, 5]) { const l = data().items.filter(t => slot(t) === q && (who(t.id) < 0 || who(t.id) === h)).sort((a, b) => score(b, w) - score(a, w)); if (l[0] && who(l[0].id) !== h) { put(h, q, l[0].id); n++ } } return n }
  return {
    data, worn, stats, grade, drop, pic, stone, name, line, open, isOpen: open_, roll, add, count: () => data().items.length, SET, K, RSET, SLOT, CON, badge, raidPiece, bonus, setOf, tier, all, by, who, slot, ico, save: () => H.save(), redraw: () => document.querySelector('#ngp') && draw(), wornAll: worn,
    pick(id) { sel = id; said = ''; armed = ''; draw() }, filter(k) { flt = k; armed = ''; draw() }, hero(h) { cur = h; said = ''; draw() },
    slotTap(q) { flt = String(q); draw() },
    wear() { const t = by(sel); if (!t) return; if (who(sel) === cur) { H.st().nw[cur][slot(t)] = 0; return done('ถอดแล้ว', 'equip') } put(cur, slot(t), t.id); done(`✓ ${heroName(cur)} สวม ${name(t)} แล้ว`, 'equip') },
    lock() { const t = by(sel); if (t) { t.lock = !t.lock; done(t.lock ? 'ล็อกแล้ว ของชิ้นนี้จะไม่ถูกย่อย' : 'ปลดล็อกแล้ว') } },
    scrap() { const t = by(sel), g = data(); if (!t || t.lock || who(t.id) >= 0) return; const v = [1, 1, 3][t.con]; g.ore[0] += t.lv | 0; Gem.free(t); g.items = g.items.filter(x => x !== t); sel = 0; H.addStones(v); done(`ย่อย ${name(t)} แล้ว · หินสุ่มออปชัน +${v}`, 'forge') },
    trash() { const g = data(), l = g.items.filter(t => t.con === 0 && !t.lock && who(t.id) < 0); if (!l.length) return; if (armed !== 'all') { armed = 'all'; return draw() } l.forEach(Gem.free); g.items = g.items.filter(t => !l.includes(t)); if (!by(sel)) sel = 0; H.addStones(l.length); done(`ย่อย ${l.length} ชิ้น · หินสุ่มออปชัน +${l.length}`, 'forge') },
    purify(i) { const t = by(sel), g = data(); if (!t || !g.stone || !(t.op[i]?.[1] < 0)) return; g.stone--; const [s, v] = t.op.splice(i, 1)[0]; t.c = 1; done(`ลบ ${s} ${sg(v)}% ออกแล้ว`, 'levelup') },
    best() { const n = bestOn(cur); done(n ? `✓ ${heroName(cur)} สวมใหม่ ${n} ชิ้น` : 'สวมชิ้นที่เหมาะที่สุดอยู่แล้ว', 'equip') },
    bestTeam(list) { let n = 0; for (const h of list) n += bestOn(h); H.save(); return n },
  }
})()
window.Gear = Gear
