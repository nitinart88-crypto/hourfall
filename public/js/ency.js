// สารานุกรม: ปุ่มแถบล่างของเมือง (js/lobwide.js) → เข้าหน้า Heroes ทันที สลับหมวดด้วยแท็บด้านบน (Monsters / Equipment / World)
// หน้าตาตามแบบ UI 4 หน้าของผู้ใช้ (30 ธ.ค.) · ข้อมูลฮีโร่จาก H.encHero ใน js/adventure.js · ข้อมูลและภาพ: out/stage/ency.py ency2.py encmon.py encui.py
window.Ency = (() => {
  const D = window.ENCY_D, U = 'assets/ui/enc/'
  // ---- ภาพ ----
  const cell = k => `<i class=eyM style="background-position:${k % 10 / 9 * 100}% ${(k / 10 | 0) / 8 * 100}%"></i>`
  const SHEET = ['assets/gear/items.webp', , , , 'assets/gear/raidsets.webp', 'garden/gear/items.webp']
  const eq = e => { const [s, c, z] = e[3]; return `<i class="eyE${s === 5 ? ' px' : ''}" style="background-image:url(${SHEET[s]});background-size:${s === 5 ? 900 : 600}% 300%;background-position:${c / (s === 5 ? 8 : 5) * 100}% ${z * 50}%"></i>` }
  const shot = i => `<i class=eyT style="background-position:${i % 10 / 9 * 100}% ${(i / 10 | 0) / 7 * 100}%"></i>`
  const ICO = ['t-hero', 't-mon', 't-eq', 't-map', 's-helm', 's-armor', 's-boots', 's-neck', 's-ring', 's-weapon', 's-cape', 'v-hp', 'v-atk', 'v-matk', 'v-def', 'v-spd']
  const ico = n => `<i class=ecI style="background-position:${ICO.indexOf(n) / 16 * 100}% 0"></i>`
  // ธาตุในเกม: ลำดับ affinity → ลำดับไอคอนใน el.webp (ลม น้ำ ไฟ ดิน แสง มืด)
  const ELN = typeof enames === 'undefined' ? [] : enames, ELI = ELN.map(n => ({ ลม: 0, น้ำ: 1, ไฟ: 2, ดิน: 3, แสง: 4, มืด: 5 })[n] ?? 4), elm = k => `<i class=ecEl style="background-position:${ELI[k] * 20}% 0" role=img aria-label="ธาตุ${ELN[k]}"></i>`
  // ---- รายการ ----
  const CAT = [['hero', 'Heroes', 'ฮีโร่', () => H.encList().length], ['mon', 'Monsters', 'มอนสเตอร์', () => 25 + D.K.length], ['eq', 'Equipment', 'อุปกรณ์', () => D.E.length], ['map', 'World', 'แผนที่', () => D.M.length]]
  const SLOT = [['s-weapon', 'อาวุธ', ['อาวุธ']], ['s-helm', 'หมวก', ['หมวก']], ['s-armor', 'เสื้อเกราะ', ['เสื้อเกราะ', 'ชุดเกราะ', 'เสื้อ']], ['s-boots', 'รองเท้า', ['รองเท้า']], ['s-neck', 'สร้อยคอ', ['สร้อยคอ', 'สร้อย']], ['s-ring', 'แหวน', ['แหวน', 'ประดับซ้าย', 'ประดับขวา']]]
  const EQS = SLOT.map(([, , l]) => D.E.map((e, i) => i).filter(i => [].concat(D.E[i][2]).some(x => l.includes(x))))
  // สีคุณภาพของเซต: ฟ้า ม่วง ทอง แดง
  const TINT = e => e[1] === 1 ? 'r' : ({ ตลาดฟ้า: 'b', หอระฆัง: 'p', บัลลังก์อรุณ: 'g', ทองแดง: 'b', จันทรา: 'p', ออบซิเดียน: 'g' })[e[1] ? e[5] : e[6]] || 'b'
  const MAPS = D.R.map((_, r) => D.M.map((m, i) => i).filter(i => D.M[i][1] === r)); MAPS.push(D.M.map((m, i) => i).filter(i => D.M[i][1] == null))
  const monsIn = i => D.K.map((k, j) => k[1].includes(i) ? j : -1).filter(j => j >= 0)
  const lv = (a, b) => 'Lv. ' + (a === b ? a : a + '–' + b), $e = q => bodyPanel.querySelector(q)
  const S = { hero: 0, el: -1, mon: 0, story: 0, eq: 0, slot: 0, reg: 0, map: 0, sk: 0, sort: 0, rev: false }
  // ---- กรอบหน้าเต็มจอ ----
  function page(t, body, bg = '') {
    const c = CAT.find(x => x[0] === t)
    pop('encyF', 'สารานุกรม', `<div id=enc class="u-${t || 'home'}">${bg}<header><button class=ecBk onclick="panel.close()" aria-label="กลับเมือง"></button><h2><b translate=no>${c ? c[1] : 'Encyclopedia'}</b><span>${c ? c[2] : 'สารานุกรม'}</span></h2>${t ? `<nav class=ecC>${CAT.map(([k, en, th]) => `<button aria-pressed="${k === t}" onclick="Ency.open('${k}')" title="${th}"><span>${ico('t-' + k)}<b translate=no>${en}</b></span></button>`).join('')}</nav>` : ''}</header>${body}</div>`)
  }
  const scene = (n, stage) => `<div class=ecBg style="background-image:url(${U}${n}.webp?v=1)"></div>${stage ? `<div class=ecSt><img class=ring src="${U}ring.webp?v=1" alt=""><img class=dais src="${U}dais.webp?v=1" alt=""><div class=ecBig></div></div>` : ''}`
  // เลื่อนรายการให้เห็นตัวที่เลือก
  const reveal = (q, x) => { const b = $e(q + ' [aria-pressed=true]'), p = b?.parentNode; if (!b) return; if (x) p.scrollLeft = b.offsetLeft - p.clientWidth / 2 + b.offsetWidth / 2; else p.scrollTop = b.offsetTop - p.clientHeight / 2 + b.offsetHeight / 2 }
  const press = (q, k) => bodyPanel.querySelectorAll(q).forEach(b => b.setAttribute('aria-pressed', b.dataset.k == k))
  // ---- Heroes ----
  function hero() {
    page('hero', `<button class=ecArt onclick="Ency.full()" aria-label="ดูภาพเต็ม"></button><aside class="ecP hp"></aside><div class=ecFil><button data-k=-1 onclick="Ency.el(-1)">ทั้งหมด</button>${ELN.map((n, k) => `<button data-k=${k} onclick="Ency.el(${k})" title="ธาตุ${n}" aria-label="ธาตุ${n}">${elm(k)}</button>`).join('')}<div class=ecSo><button class=so onclick="Ency.sort()" aria-haspopup=true aria-expanded=false></button><div class=ecSoM hidden></div></div></div><div class=ecStrip><button class="ar l" onclick="Ency.slide(-1)" aria-label="เลื่อนซ้าย"></button><div class=ecTr></div><button class="ar r" onclick="Ency.slide(1)" aria-label="เลื่อนขวา"></button></div>`, scene('bg-hero') + `<img class=ecRing src="${U}ring.webp?v=1" alt="">`)
    strip(); reveal('.ecTr', 1); heroSide()
  }
  // ภาพฮีโร่ชุดใหม่ครบ 30 ตัว (เลข 0–29): out/stage/enchero.py · ฮีโร่ที่เพิ่มทีหลังใช้ภาพเดิมของเกมไปก่อน
  const NEW = { has: i => i < 30 }, HV = '?v=17'
  // ฮีโร่ที่มีภาพแนวนอนเต็มจอแล้ว (h/w{เลข}.webp) ใช้แทนภาพตั้ง
  const WIDE = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29])
  const DROP = {1: 1.4, 3: 1.4, 8: 3.6, 10: 3.0, 13: 1.6, 14: 1.2, 15: 4.0, 19: 3.6, 25: 3.0, 27: 3.6, 28: 1.2, 29: 1.4, 22: 1.6, 23: 2.4, 24: -3.0} // เลื่อนภาพลง (หน่วย u) เมื่อหัวชนแถบบน
  const face = i => NEW.has(i) ? `<i class=ecFc style="background-position:${i / 29 * 100}% 0"></i>` : H.encPt(i)
  // เรียงรายชื่อ: ชื่อ, ตัวเปรียบเทียบ (ค่าเริ่ม = มากไปน้อย), ป้ายสองทิศ
  const RK = { SSR: 0, SR: 1, Rare: 2, Normal: 3 }
  const SORT = [['มีแล้วก่อน'], ['ระดับ', (a, b) => RK[a[3]] - RK[b[3]], 'SSR → Rare', 'Rare → SSR'], ['ธาตุ', (a, b) => ELI[a[2]] - ELI[b[2]]], ['ดาว', (a, b) => b[5] - a[5], '★10 → 0', '★0 → 10']]
  try { S.sort = SORT[+localStorage.getItem('hf-ency-sort')] ? +localStorage.getItem('hf-ency-sort') : 0 } catch {}
  function sortBar() {
    const [n, f, d, u] = SORT[S.sort]; $e('.so').innerHTML = `<span>เรียงตาม</span><b>${n}</b>${f ? `<i class="${S.rev ? 'up' : ''}"></i>` : ''}`
    $e('.ecSoM').innerHTML = SORT.map(([n, f, d, u], k) => `<button data-s=${k} aria-pressed="${k === S.sort}" onclick="Ency.sort(${k})"><b>${n}</b>${d ? `<small translate=no>${k === S.sort && S.rev ? u : d}</small>` : ''}${k === S.sort && f ? `<i class="${S.rev ? 'up' : ''}"></i>` : ''}</button>`).join('')
  }
  // ดาว 0–10: 5 ดวง ทอง = 1–5 ชมพู = 6–10
  const stars = n => `<span class=ecSs role=img aria-label="${n} ดาว">${[1, 2, 3, 4, 5].map(k => `<i class="${n >= 5 + k ? 'hi' : n >= k ? 'on' : ''}">★</i>`).join('')}</span>`
  function starBox(h) {
    if (!h.own) return ''
    const can = h.open && h.star < 10 && h.dup >= h.cost
    return `<div class=ecStar>${stars(h.star)}<small>${h.star >= 10 ? 'MAX' : `<span>ตัวซ้ำ</span> ${h.dup}/${h.cost}`}</small>${h.open && h.star < 10 ? can ? '<button class=can onclick="Ency.star(this)">เพิ่มดาว</button>' : '<button onclick="H.summon()">หาตัวซ้ำ</button>' : ''}</div>`
  }
  function strip() {
    const l = H.encList().filter(h => S.el < 0 || h[2] === S.el), f = SORT[S.sort][1]; press('.ecFil>button', S.el); sortBar()
    if (f) l.sort((a, b) => (S.sort === 3 ? b[4] - a[4] : 0) || f(a, b) * (S.rev ? -1 : 1) || RK[a[3]] - RK[b[3]] || b[4] - a[4])
    $e('.ecTr').innerHTML = l.map(([i, n, e, g, own, st]) => `<button data-k=${i} aria-pressed="${i === S.hero}" class="g-${g}${own ? '' : ' lock'}" onclick="Ency.hero(${i})" aria-label="${n}${own ? '' : ' · ยังไม่มี'}"><span>${face(i)}</span><em translate=no>${g}</em>${st > 0 ? `<u class="st${st > 5 ? ' hi' : ''}" translate=no>★${st}</u>` : ''}<b>${n}</b></button>`).join('')
  }
  function heroSide() {
    const h = H.encHero(S.hero); if (S.sk >= h.sk.length) S.sk = 0
    const nw = NEW.has(S.hero); $e('#enc').classList.toggle('nw', nw)
    const wd = WIDE.has(S.hero); $e('#enc').classList.toggle('wd', wd); $e('.ecArt').style.setProperty('--d', DROP[S.hero] || 0); if (wd) { $e('#enc').classList.remove('nw'); $e('.ecArt').innerHTML = `<img src="${U}h/w${S.hero}.webp${HV}" alt="${h.n}">` } else {
    const im = nw ? `${U}h/${S.hero}.webp${HV}` : h.art, sh = c => `<i class=${c}><i style="background-image:url(${im})"></i></i>`
    $e('.ecArt').innerHTML = nw ? sh('sl') + sh('sr') + sh('sc') : `<img src="${im}" alt="${h.n}">` }
    $e('.ecP').innerHTML = `<h3>${h.n}</h3><p class=ecSub>${h.head || ''}</p><div class=ecTag><span class="rar g-${h.g}" translate=no>${h.g}</span><span class=rol>${H.icn ? H.icn('roles-' + h.rk) : ''}${h.role}</span>${elm(h.el)}<span class=wk>แพ้ทาง ${elm(h.wk)}</span></div>${starBox(h)}
${h.st ? `<div class=ecStat>${h.st.map(([c, t, v, p]) => `<p>${ico('v-' + c)}<span>${t}</span><i><u style="width:${p}%"></u></i><b>${v.toLocaleString('en-US')}</b></p>`).join('')}</div>` : `<p class=ecBio>${h.bio || ''}</p>`}
<div class=ecSk>${h.sk.map(([p, n], k) => `<button data-k=${k} aria-pressed="${k === S.sk}" onclick="Ency.skill(${k})" title="${n}">${p}</button>`).join('')}</div><div class=ecSkT></div>
<div class=ecGo>${h.open ? `<button class=main onclick="H.openHero(${S.hero},'Ency.open(\\'hero\\')')">ข้อมูลฮีโร่</button>` : h.own ? '' : '<span>ยังไม่มี · อัญเชิญได้</span>'}<button onclick="H.arcMotion(${S.hero})">ดูท่าทาง</button></div>`
    skT(h)
  }
  function skT(h = H.encHero(S.hero)) { const [, n, a, t] = h.sk[S.sk]; $e('.ecSkT').innerHTML = `<b>${n}</b>${a ? `<small>${a}</small>` : ''}<p>${t}</p>` }
  // ---- Monsters ----
  function mon() {
    const l = S.story ? H.monsters.slice(0, 25).map((n, i) => [n, H.mobArt(i + 1), i > 19]) : D.K.map((m, i) => [m[0], cell(i), m[2]])
    page('mon', `<section class="ecP ls"><div class=ecSeg><button aria-pressed="${!S.story}" onclick="Ency.open('mon',1,0)">สวนกาลเวลา</button><button aria-pressed="${!!S.story}" onclick="Ency.open('mon',0,0)">เนื้อเรื่อง</button></div><div class=ecGr>${l.map(([n, p, boss], k) => `<button data-k=${k} class="${boss ? 'boss' : ''}" aria-pressed="${k === S.mon}" onclick="Ency.mon(${k})" title="${n}" aria-label="${n}">${p}</button>`).join('')}</div></section><aside class="ecP rt"></aside>`, scene('bg-mon', 1))
    reveal('.ecGr'); monSide()
  }
  function big(html) { const b = $e('.ecBig'); b.innerHTML = html; b.style.animation = 'none'; b.offsetWidth; b.style.animation = '' }
  function monSide() {
    const i = S.mon
    if (S.story) {
      big(`<img src="${U}m${i}.webp?v=1" alt="${H.monsters[i]}">`)
      $e('.ecP.rt').innerHTML = `<h3>${H.monsters[i]}</h3><div class=ecTag>${i > 19 ? '<span class=bos>จ่าฝูง</span>' : ''}<span class=lvl>No. ${i + 1}</span></div><h4>วัตถุดิบที่ดรอป</h4><p class=eyD>${H.icoDrop(i + 1)}<span>${H.dropName(i + 1)}</span></p><div class=ecGo><button class=main onclick="Ency.leave('mon');H.book(${i})">ดูข้อมูลเต็ม</button></div>`
      return
    }
    const [n, at, boss, card, fav] = D.K[i], ms = at.map(x => D.M[x])
    big(`<img src="${U}m${i}.webp?v=1" alt="${n}">`)
    $e('.ecP.rt').innerHTML = `<h3>${n}</h3><div class=ecTag>${boss ? '<span class=bos>จ่าฝูง</span>' : ''}<span class=lvl translate=no>${lv(Math.min(...ms.map(m => m[2])), Math.max(...ms.map(m => m[3])))}</span></div>
<h4>พบที่</h4><div class=ecPl>${at.map(x => `<button onclick="Ency.open('map',${D.M[x][1] ?? D.R.length},${x})">${shot(x)}<span>${D.M[x][0]}</span></button>`).join('')}</div>
<h4>การ์ดมอนสเตอร์</h4>${card.map(([a, b]) => `<p class=eyR><span>${a}</span><b>${b}</b></p>`).join('')}
<h4>อุปกรณ์ที่ดรอปบ่อย</h4><div class=ecDr>${fav.map(f => { const q = D.E.findIndex(e => e[1] === 2 && e[0] === f); return q < 0 ? '' : `<button onclick="Ency.gear(${q})" title="${f}">${eq(D.E[q])}<span>${f}</span></button>` }).join('')}</div>`
  }
  // ---- Equipment ----
  function equip() {
    const l = EQS[S.slot]; if (!l.includes(S.eq)) S.eq = l[0]
    page('eq', `<nav class=ecSl>${SLOT.map(([p, n], k) => `<button aria-pressed="${k === S.slot}" onclick="Ency.open('eq',${k})" title="${n}" aria-label="${n}">${ico(p)}</button>`).join('')}</nav><section class="ecP ls"><p class=ecCap>${SLOT[S.slot][1]}</p><div class=ecGr>${l.map(k => `<button data-k=${k} class="q-${TINT(D.E[k])}" aria-pressed="${k === S.eq}" onclick="Ency.eq(${k})" title="${D.E[k][0]}" aria-label="${D.E[k][0]}">${eq(D.E[k])}</button>`).join('')}</div></section><aside class="ecP rt"></aside>`, scene('bg-eq', 1))
    reveal('.ecGr'); eqSide()
  }
  const at0 = r => MAPS[r][MAPS[r].length - 1], WHERE = { ตลาดฟ้า: 'assets/vn/s01.webp', หอระฆัง: D.B[at0(1)], บัลลังก์อรุณ: D.B[at0(13)] }
  function eqSide() {
    const e = D.E[S.eq], [n, g, , , main, from, ext] = e, set = D.E.map((x, i) => i).filter(i => D.E[i][1] === g && (g ? D.E[i][5] === from : D.E[i][6] === ext))
    big(eq(e))
    $e('.ecP.rt').innerHTML = `<h3>${n}</h3><div class=ecTag><span class="rar q-${TINT(e)}">${g === 1 ? 'เรดบอส' : g ? from : ext}</span></div><p class=ecMain><span>${Array.isArray(main) ? main[0] : main}</span><b>${Array.isArray(main) ? main[1] : 'ค่าหลัก'}</b></p>
<h4>ชิ้นอื่นในเซต</h4><div class=ecSet>${set.map(k => `<button class="q-${TINT(D.E[k])}" aria-pressed="${k === S.eq}" onclick="Ency.gear(${k})" title="${D.E[k][0]}" aria-label="${D.E[k][0]}">${eq(D.E[k])}</button>`).join('')}</div>${g === 1 ? ext.map(([c, a, v]) => `<p class=eyR><i>${c} ชิ้น</i><span>${a}</span><b>${v}</b></p>`).join('') : ''}
<h4>ได้จาก</h4>${g === 2 ? ext.length ? `<div class=ecMs>${ext.slice(0, 8).map(k => `<button onclick="Ency.open('mon',1,${k})" title="${D.K[k][0]}" aria-label="${D.K[k][0]}">${cell(k)}</button>`).join('')}</div>` : '<p class=ecNo>สวนกาลเวลา</p>' : `<div class=ecLoc style="background-image:url(${g ? U + 'bg-mon.webp?v=1' : WHERE[ext]})"><span>${g ? from : `เนื้อเรื่อง · ${from}`}</span></div>`}`
  }
  // ---- World ----
  function world() {
    const l = MAPS[S.reg]; if (!l.includes(S.map)) S.map = l[0]
    page('map', `<nav class=ecTl>${MAPS.map((m, r) => { const t = D.R[r] || 'เมืองปลอดภัย'; return `<button aria-pressed="${r === S.reg}" onclick="Ency.open('map',${r})" aria-label="${t}"><span>${t}</span></button>` }).join('')}</nav><div class=ecW></div><div class=ecCards>${l.map(k => `<button data-k=${k} aria-pressed="${k === S.map}" onclick="Ency.map(${k})"><i>${shot(k)}</i><span>${D.M[k][0]}</span></button>`).join('')}</div>`, '<div class="ecBg w"></div>')
    mapSide()
  }
  function mapSide() {
    const i = S.map, [n, r, lo, hi] = D.M[i], ks = monsIn(i); $e('.ecBg').style.backgroundImage = `url(${D.B[i]})`
    $e('.ecW').innerHTML = `<p>${r == null ? '' : D.R[r]}</p><h3>${n}</h3><div class=ecTag><span class=lvl translate=no>${r == null ? '★' : lv(lo, hi)}</span></div>${ks.length ? `<div class=ecMs>${ks.map(k => `<button onclick="Ency.open('mon',1,${k})" title="${D.K[k][0]}" aria-label="${D.K[k][0]}">${cell(k)}</button>`).join('')}</div>` : ''}`
  }
  // open(หมวด, กลุ่มย่อย, ตัวที่เลือก) · กลุ่มย่อย: mon 1 = สวน 0 = เนื้อเรื่อง, eq = ช่องสวมใส่, map = ภูมิภาค
  function open(t, s, i) {
    if (!t || t === 'hero') { if (i !== undefined) { S.hero = i; S.sk = 0; S.el = -1 } return hero() }
    if (t === 'mon') { if (s !== undefined) S.story = +!s; if (i !== undefined) S.mon = i; return mon() }
    if (t === 'eq') { if (s !== undefined) S.slot = s; if (i !== undefined) S.eq = i; return equip() }
    if (s !== undefined) S.reg = s; if (i !== undefined) S.map = i; world()
  }
  const act = {
    sort(k) {
      const m = $e('.ecSoM'), show = v => { m.hidden = !v; $e('.so').setAttribute('aria-expanded', v) }
      if (k === undefined) { show(m.hidden); return }
      S.rev = k === S.sort && SORT[k][1] ? !S.rev : false; S.sort = k; try { localStorage.setItem('hf-ency-sort', k) } catch {}
      strip(); show(true); $e('.ecTr').scrollLeft = 0
    },
    // แตะครั้งแรกถามยืนยัน แตะอีกครั้งใช้ตัวซ้ำจริง
    star(b) {
      if (!b.classList.contains('ask')) { b.classList.add('ask'); b.textContent = 'ยืนยัน'; return }
      if (H.starUp(S.hero, true)) { const x = $e('.ecTr').scrollLeft; strip(); $e('.ecTr').scrollLeft = x; heroSide(); $e('.ecSs').classList.add('pop') }
    },
    full() { $e('#enc').classList.toggle('full') },
    hero(i) { S.hero = i; S.sk = 0; press('.ecTr button', i); heroSide() }, skill(k) { S.sk = k; press('.ecSk button', k); skT() }, el(k) { S.el = k; strip(); $e('.ecTr').scrollLeft = 0 },
    slide(d) { const t = $e('.ecTr'); t.scrollBy({ left: d * t.clientWidth * .7, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) },
    mon(k) { S.mon = k; press('.ecGr button', k); monSide() }, eq(k) { S.eq = k; press('.ecGr button', k); eqSide() }, map(k) { S.map = k; press('.ecCards button', k); mapSide() },
    gear(k) { const n = EQS.findIndex(l => l.includes(k)); if (view === 'encyF' && $e('.u-eq') && n === S.slot) act.eq(k), reveal('.ecGr'); else open('eq', n, k) }
  }
  // สมุดมอนสเตอร์เนื้อเรื่อง: ปุ่มกลับของหน้านั้นพากลับมาที่เดิม
  let from = ''
  const leave = t => { from = t }, PAGE = { mon: 'สมุดมอนสเตอร์' }
  const p0 = window.pop
  window.pop = function (type, name) { const r = p0.apply(this, arguments); if (from) { if (name === PAGE[from]) { const b = bodyPanel.querySelector('.stBack,header button[aria-label^="กลับ"],header button[aria-label="ย้อนกลับ"]'); if (b) b.setAttribute('onclick', `Ency.open('${from}')`) } else from = '' } return r }
  return { open, leave, tap: open, ...act }
})()
