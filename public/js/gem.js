// อัญมณีกาลเวลา: เชื่อมเนื้อเรื่อง (แร่หลอมจากวัตถุดิบมอนสเตอร์) กับสวนเวลาลอยฟ้า (กลีบเวลา แก่นเวลา)
// เก็บใน s.gm = {p กลีบ, c แก่น, b {'ชนิด-ระดับ': จำนวน}, d วัน, gp กลีบที่ได้วันนี้, gc แก่นที่ได้วันนี้} · เม็ดที่ฝังอยู่ใน item.gem = [ชนิด, ระดับ]
// ค่าพลังเข้าทาง Gear.bonus → js/studio.js stats · เอฟเฟกต์ระดับ 3 ทำงานใน BR (js/skillset.js) จาก u.gem · PvP และร่วมทีมในสวนไม่ใช้ค่านี้
const Gem = (() => {
  const CAP = 100, CORE = 4, COST = [0, 20, 40, 80], FEE = [0, 500, 1500, 3000], VAL = [0, 3, 5, 5]
  const EARN = { solo: { stage: [5, 0], boss: [15, 0] }, coop: { stage: [5, 0], boss: [5, 1] }, pvp: { win: [10, 0], lose: [5, 0] } }
  // ลำดับเดียวกับ oreRecipes · j = ดัชนีค่าใน js/studio.js
  const K = [
    { n: 'เพลิงโลหิต', s: 'ATK', j: 0, c: ['#ffd0a0', '#ff5a2c', '#8e1220'], fx: 'โดนครบ 3 ครั้ง ครั้งต่อไประเบิดไฟ เพิ่มดาเมจ 25%' },
    { n: 'ธาราผลึก', s: 'HP', j: 2, c: ['#d6f6ff', '#2f9dff', '#123c9c'], fx: 'HP ต่ำกว่า 30% ฟื้น HP 12% ใช้ได้ 1 ครั้งต่อศึก' },
    { n: 'วายุ', s: 'SPD', j: 3, c: ['#eafff8', '#38dcb4', '#0f6b66'], fx: 'ใช้สกิลแล้ว SPD +15% นาน 1 รอบ มีโอกาสเล่นซ้ำมากขึ้น' },
    { n: 'ปฐพี', s: 'DEF', j: 1, c: ['#f0ffb0', '#8cc42e', '#3c5c14'], fx: 'สะท้อนดาเมจที่โดน 25% กลับใส่ศัตรู' },
    { n: 'สุริยัน', s: 'MATK', j: 15, c: ['#fff6c4', '#ffbe26', '#a85a08'], fx: 'สกิลโจมตีทำให้ศัตรูติดไฟ 3 รอบ รวม 18% ของดาเมจสกิล' },
    { n: 'รัตติกาล', s: 'CRI', j: 4, c: ['#f0d2ff', '#a044f0', '#3d1380'], fx: 'ติดคริแล้วลดคูลดาวน์สกิล 2 วิ รอบละ 1 ครั้ง (สะพาน 0.6 วิ)' }]
  let tab = 'make', kind = 0, lv = 1, hero = 0, sl = 0, said = '', fx = 0, back = '', gid = 0
  const $n = n => Math.round(n).toLocaleString('en-US'), val = (k, l) => VAL[l] / (k === 2 || k === 5 ? 2 : 1)
  const desc = (k, l) => `${K[k].s} +${val(k, l)}%${l === 3 ? ' · ' + K[k].fx : ''}`, name = (k, l) => `${K[k].n} ระดับ ${l}`

  function data() {
    const s = H.st(), n = v => Math.max(0, v | 0)
    if (!s.gm || typeof s.gm !== 'object') s.gm = { p: 0, c: 0, b: {}, d: 0, gp: 0, gc: 0 }
    const g = s.gm; g.p = n(g.p); g.c = n(g.c); if (!g.b || typeof g.b !== 'object') g.b = {}
    if (g.d !== Save.today()) { g.d = Save.today(); g.gp = 0; g.gc = 0 }
    return g
  }
  const cnt = (k, l) => data().b[k + '-' + l] | 0, addg = (k, l, n = 1) => { const b = data().b, v = (b[k + '-' + l] | 0) + n; if (v > 0) b[k + '-' + l] = v; else delete b[k + '-' + l] }
  const ok = t => Array.isArray(t?.gem) && K[t.gem[0]] && t.gem[1] >= 1 && t.gem[1] <= 3
  // เอฟเฟกต์ทำงานได้ฮีโร่ละ 1 เม็ด: ช่องแรกที่มีระดับ 3
  const live = i => Gear.worn(i).findIndex(t => ok(t) && t.gem[1] === 3)
  const fxOf = i => { try { const q = live(i); return q < 0 ? -1 : Gear.worn(i)[q].gem[0] } catch { return -1 } }
  const bonus = i => { const out = []; for (const t of Gear.worn(i)) if (ok(t)) out.push([K[t.gem[0]].j, val(...t.gem)]); if (fxOf(i) === 3) out.push([21, 25]); return out }

  // รับของจากสวน (js/garden.js) · คืนจำนวนที่ได้จริงหลังเพดานรายวัน
  function earn(mode, what) {
    const e = EARN[mode]?.[what]; if (!e) return null
    const g = data(), p = Math.min(e[0], CAP - g.gp), c = Math.min(e[1], CORE - g.gc); g.p += p; g.gp += p; g.c += c; g.gc += c; H.save()
    return { p, c, today: g.gp, cap: CAP, full: g.gp >= CAP }
  }

  // ---------- ภาพชั่วคราว (รอภาพจริง) ----------
  function pic(k, l, cls = '') {
    const [a, b, c] = K[k].c, i = 'gm' + gid++, P = l === 1 ? { o: '50,16 72,46 50,86 28,46', f: ['50,16 72,46 50,46', '50,16 50,46 28,46', '28,46 50,46 50,86', '50,46 72,46 50,86'] } : { o: '50,14 81,32 81,68 50,86 19,68 19,32', f: ['50,14 81,32 63,42 50,34', '50,14 50,34 37,42 19,32', '19,32 37,42 37,58 19,68', '81,32 81,68 63,58 63,42', '19,68 37,58 50,66 50,86', '81,68 50,86 50,66 63,58'] }, O = [.33, 0, .2, .25, .34, .4]
    return `<svg class="gmi ${cls}" viewBox="0 0 100 100" role="img" aria-label="${name(k, l)}"><defs><linearGradient id="${i}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>${l === 3 ? `<circle cx="50" cy="50" r="44" fill="#1a1244" stroke="#8a5312" stroke-width="9"/><circle cx="50" cy="50" r="44" fill="none" stroke="#ffd57a" stroke-width="5"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(j => `<path d="M50 3v8" stroke="#fff1c2" stroke-width="${j % 3 ? 2 : 4}" transform="rotate(${j * 30} 50 50)"/>`).join('')}` : ''}<g transform="${l === 3 ? 'translate(12 12) scale(.76)' : ''}"><polygon points="${P.o}" fill="url(#${i})" stroke="#160d36" stroke-width="5" stroke-linejoin="round"/>${P.f.map((p, j) => `<polygon points="${p}" fill="${j === (l === 1 ? 1 : 1) ? '#fff' : c}" opacity="${j === 1 ? .32 : O[j]}"/>`).join('')}<path d="M${l === 1 ? '42 38l6-10' : '30 38l14-9'}" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g></svg>`
  }
  const PET = '<svg class=gmr viewBox="0 0 48 48" aria-hidden="true"><path d="M24 45C7 34 5 15 17 5l7 6 7-6c12 10 10 29-7 40z" fill="#ff9fc8" stroke="#8a2f62" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 41V18M24 28l-6-5M24 28l6-5" stroke="#fff0f7" stroke-width="2" stroke-linecap="round" fill="none"/></svg>'
  const COR = '<svg class=gmr viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="#17426a" stroke="#ffd57a" stroke-width="4"/><circle cx="24" cy="24" r="12" fill="#6ff0ff"/><path d="M24 15v9l6 5" stroke="#0b2c4d" stroke-width="3.4" fill="none" stroke-linecap="round"/></svg>'
  const GOLD = '<i class="icn icp" style="--u:url(/assets/ui/lob/gold.webp?v=1);width:1.3em"></i>'

  // ---------- หน้าอัญมณี ----------
  const row = (p, t, d, h, w, go) => `<div class="nd ${h >= w ? 'y' : 'n'}">${p}<span><b>${t}</b><small>${d}</small></span><em>${h}/${w}</em>${h < w ? `<button onclick="${go[1]}">${go[0]}</button>` : ''}</div>`
  function make_() {
    const g = data(), s = H.st(), k = kind, l = lv, r = []
    if (l === 1) r.push([H.icoOre(k), H.oreName(k), 'หลอมจากวัตถุดิบในเนื้อเรื่อง', s.stock['m' + k] | 0, 1, ['ไปหลอมแร่', `H.smelt(${k})`]])
    else r.push([pic(k, l - 1), name(k, l - 1), 'รวม 2 เม็ดเป็นเม็ดเดียว', cnt(k, l - 1), 2, [`ทำระดับ ${l - 1}`, `Gem.lv(${l - 1})`]])
    r.push([PET, 'กลีบเวลา', `สวนเวลาลอยฟ้าทุกโหมด · วันนี้ได้แล้ว ${g.gp}/${CAP}`, g.p, COST[l], ['ไปสวนเวลา', 'openGarden()']])
    if (l === 3) r.push([COR, 'แก่นเวลา', 'บอสด่าน 5 และ 10 ในผจญภัยร่วมทีม', g.c, 1, ['ไปร่วมทีม', "openGarden('coop')"]])
    const can = r.every(x => x[3] >= x[4])
    return `<aside class=pn><h3>เลือกชนิด</h3><div class=kd>${K.map((x, i) => `<button aria-pressed="${i === k}" onclick="Gem.kind(${i})">${pic(i, 2)}<span><b>${x.n}</b><small>เพิ่ม ${x.s}</small></span><em>${[1, 2, 3].map(j => cnt(i, j)).reduce((a, b) => a + b)}</em></button>`).join('')}</div></aside>
<div class=cen><h3>อัญมณี${name(k, l)}</h3><div class="big ${fx ? 'pop' : ''}">${pic(k, l)}</div><div class=lvs>${[1, 2, 3].map(j => `<button aria-pressed="${j === l}" onclick="Gem.lv(${j})">ระดับ ${j}${cnt(k, j) ? ` ×${cnt(k, j)}` : ''}</button>`).join('')}</div><p>${desc(k, l)}</p></div>
<section class=pn><h3>ส่วนผสม</h3>${r.map(x => row(...x)).join('')}<button class="gold mk" onclick="Gem.make()" ${can ? '' : 'disabled'}>${can ? 'หลอมอัญมณี' : 'ของยังไม่ครบ'}</button><div class=msg role=status>${said}</div></section>`
  }
  function wear_() {
    const g = data(), s = H.st(), own = playableIds.filter(x => s.owned.includes(x)); if (!own.includes(hero)) hero = own[0]
    const E = Gear.worn(hero), it = E[sl], a = live(hero), T = {}
    for (const t of E) if (ok(t)) T[t.gem[0]] = (T[t.gem[0]] || 0) + val(...t.gem)
    const cell = q => { const t = E[q]; return `<button class="${q === sl ? 'on' : ''}" onclick="Gem.slot(${q})">${t ? Gear.pic(t) : '<i class=em>+</i>'}<small>${Gear.SLOT[q]}</small></button>` }
    const L = Object.keys(g.b).map(x => x.split('-').map(Number)).filter(x => K[x[0]] && cnt(...x) > 0).sort((x, y) => y[1] - x[1] || x[0] - y[0])
    return `<aside class=pn><h3>เลือกฮีโร่</h3><div class=hs>${own.map(h => `<button aria-pressed="${h === hero}" onclick="Gem.hero(${h})" aria-label="${heroName(h)}" style="background-position:${h % 5 * 25}% ${Math.floor(h / 5) * 50}%"></button>`).join('')}</div><h3>โบนัสรวม</h3><dl>${K.map((x, i) => `<dt>${x.s}</dt><dd class="${T[i] ? 'up' : ''}">+${T[i] || 0}%</dd>`).join('')}</dl><p class=efx>${a >= 0 ? `<b>เอฟเฟกต์ที่ทำงาน</b>${K[E[a].gem[0]].fx}` : 'ฝังระดับ 3 เพื่อรับเอฟเฟกต์ ทำงานได้ฮีโร่ละ 1 เม็ด'}</p></aside>
<div class="cen doll"><div>${[0, 1, 2].map(cell).join('')}</div><img src="assets/heroes/art-${String(hero + 1).padStart(2, '0')}-${heroName(hero).toLowerCase()}.webp" alt="${heroName(hero)}"><div>${[3, 4, 5].map(cell).join('')}</div></div>
<section class=pn>${it ? `<h3>${Gear.name(it)}</h3>${ok(it) ? `<div class="nd y">${pic(...it.gem)}<span><b>${name(...it.gem)}</b><small>${desc(...it.gem)}</small></span><button onclick="Gem.take()">ถอด ${GOLD}${$n(FEE[it.gem[1]])}</button></div>` : '<p>ช่องว่าง แตะอัญมณีเพื่อฝัง</p>'}<div class=gb>${L.map(([k, l]) => `<button onclick="Gem.put(${k},${l})" title="${desc(k, l)}">${pic(k, l)}<small>${K[k].s} ระดับ ${l}<br>×${cnt(k, l)}</small></button>`).join('') || '<p>ยังไม่มีอัญมณี</p>'}</div>` : `<h3>${Gear.SLOT[sl]}</h3><p>ช่องนี้ยังไม่ได้สวมอุปกรณ์ ต้องสวมก่อนจึงฝังได้</p><button class=gold onclick="Gear.open(${hero},${sl},'Gem.open()')">ไปเลือกอุปกรณ์</button>`}<div class=msg role=status>${said}</div></section>`
  }
  function draw() {
    const g = data(), y = document.querySelector('#gmp .gb')?.scrollTop || 0
    pop('gem', 'อัญมณีกาลเวลา', `<div id=gmp class="${tab}"><header><button class=sq onclick="Gem.back()" aria-label="ย้อนกลับ">❮</button><h2>อัญมณีกาลเวลา</h2><nav>${[['make', 'หลอม'], ['wear', 'ฝังในอุปกรณ์']].map(([k, t]) => `<button aria-pressed="${tab === k}" onclick="Gem.tab('${k}')">${t}</button>`).join('')}</nav><span title="กลีบเวลา">${PET}<b>${$n(g.p)}</b></span><span title="แก่นเวลา">${COR}<b>${$n(g.c)}</b></span><span title="เหรียญ">${GOLD}<b>${$n(coins)}</b></span></header>${tab === 'make' ? make_() : wear_()}</div>`)
    const b = document.querySelector('#gmp .gb'); if (b) b.scrollTop = y; fx = 0
  }
  const say = (t, snd) => { said = t; H.save(); if (snd) sfxPlay(snd); try { frame().render?.() } catch {} draw() }
  return {
    data, earn, bonus, fxOf, pic, desc, name, K, ok, CAP, add: addg, isOpen: () => Gear.isOpen(),
    open(t, h, q, from) {
      if (!Gear.isOpen()) { Gear.open(); return }
      if (from !== undefined) back = from; else if (document.querySelector('#hfp.p-forge')) back = `H.smelt(${kind})`; else if (document.querySelector('#ngp')) back = 'Gear.open(-1)'; else if (!document.querySelector('#gmp')) back = back && t === undefined ? back : 'home()'
      if (t) tab = t; if (h >= 0) hero = h; if (q >= 0) sl = q; said = ''; draw()
    },
    back() { const b = back || 'home()'; back = ''; (0, eval)(b) },
    tab(t) { tab = t; said = ''; draw() }, kind(k) { kind = k; said = ''; if (document.querySelector('#gmp')) draw() }, lv(l) { lv = l; said = ''; draw() }, hero(h) { hero = h; said = ''; draw() }, slot(q) { sl = q; said = ''; draw() },
    make() {
      const g = data(), s = H.st(), k = kind, l = lv
      if (g.p < COST[l] || (l === 1 ? (s.stock['m' + k] | 0) < 1 : cnt(k, l - 1) < 2) || (l === 3 && g.c < 1)) return
      g.p -= COST[l]; if (l === 1) s.stock['m' + k]--; else addg(k, l - 1, -2); if (l === 3) g.c--
      addg(k, l); fx = 1; say(`ได้${name(k, l)} แล้ว ไปฝังในอุปกรณ์ได้เลย`, 'forge')
    },
    put(k, l) {
      const E = Gear.worn(hero), it = E[sl]; if (!it || cnt(k, l) < 1) return
      if (l === 3) { const q = E.findIndex((t, j) => j !== sl && ok(t) && t.gem[1] === 3); if (q >= 0) return say(`ใส่ระดับ 3 ได้ตัวละ 1 เม็ด ตอนนี้อยู่ที่${Gear.SLOT[q]}`, 'ui_deny') }
      const o = ok(it) ? it.gem : null; if (o) { const f = FEE[o[1]]; if (coins < f) return say(`ต้องใช้ ${$n(f)} เหรียญถอดเม็ดเดิมก่อน`, 'ui_deny'); coins -= f; persist(); addg(...o) }
      addg(k, l, -1); it.gem = [k, l]; say(`ฝัง${name(k, l)} แล้ว${o ? ` · เม็ดเดิมกลับเข้ากระเป๋า เสีย ${$n(FEE[o[1]])} เหรียญ` : ''}`, 'equip')
    },
    take() { const it = Gear.worn(hero)[sl]; if (!ok(it)) return; const f = FEE[it.gem[1]]; if (coins < f) return say('เหรียญไม่พอ', 'ui_deny'); coins -= f; persist(); addg(...it.gem); delete it.gem; say(`ถอดแล้ว เสีย ${$n(f)} เหรียญ`, 'equip') },
    // ใช้จาก js/gear.js เมื่อย่อยอุปกรณ์ที่มีอัญมณี: คืนเม็ดให้ฟรี
    free(t) { if (ok(t)) { addg(...t.gem); delete t.gem; return true } return false },
  }
})()
window.Gem = Gem
