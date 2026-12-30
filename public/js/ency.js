// สารานุกรม: ปุ่มแถบล่างของเมือง (js/lobwide.js) → หน้าเต็มจอเลือกหมวด Heroes / Monsters / Equipment / World
// HERO เปิดคลังฮีโร่ (H.archive) · หมวดอื่นอยู่ในไฟล์นี้ · ข้อมูลและภาพ: out/stage/ency.py, ency2.py
window.Ency = (() => {
  const D = window.ENCY_D, ROMAN = i => 'No. ' + (i + 1)
  let tab = 'mon'; const sub = { mon: 1, eq: 0, map: 0 }, at = {}
  // ---- ภาพ ----
  const mon = k => `<i class=eyM style="background-position:${k % 10 / 9 * 100}% ${(k / 10 | 0) / 8 * 100}%"></i>`
  const SHEET = ['assets/gear/items.webp', , , , 'assets/gear/raidsets.webp', 'garden/gear/items.webp']
  const eq = e => { const [s, c, z] = e[3]; return `<i class=eyE style="background-image:url(${SHEET[s]});background-size:${s === 5 ? 900 : 600}% 300%;background-position:${c / (s === 5 ? 8 : 5) * 100}% ${z * 50}%"></i>` }
  const EQ = [0, 1, 2].map(g => D.E.filter(e => e[1] === g))
  const rows = l => l.map(([a, b]) => `<p class=eyR><span>${a}</span><b>${b}</b></p>`).join('')
  // ---- รายละเอียดด้านขวา ----
  function monSide(i) {
    if (!sub.mon) return `<div class="eyPic sq">${H.mobArt(i + 1)}</div><h3>${H.monsters[i]}</h3><p class=eyTag><span>${ROMAN(i)}</span>${i > 19 ? '<em>จ่าฝูง</em>' : ''}</p><h4>วัตถุดิบที่ดรอป</h4><p class=eyD>${H.icoDrop(i + 1)}<span>${H.dropName(i + 1)}</span></p><button class="gold eyGo" onclick="Ency.leave('mon');H.book(${i})">ดูข้อมูลเต็ม</button>`
    const [n, at_, boss, card, fav] = D.K[i], ms = at_.map(x => D.M[x]), reg = [...new Set(ms.map(m => m[1]))]
    return `<div class=eyPic>${mon(i)}</div><h3>${n}</h3><p class=eyTag><span>${ROMAN(i)}</span>${boss ? '<em>จ่าฝูง</em>' : ''}<span>Lv. ${[...new Set([Math.min(...ms.map(m => m[2])), Math.max(...ms.map(m => m[3]))])].join('–')}</span></p>
<h4>พบที่</h4>${reg.map(r => `<p class=eyW><b>${D.R[r]}</b>${ms.filter(m => m[1] === r).map(m => `<span>${m[0]}</span>`).join('')}</p>`).join('')}
<h4>การ์ดมอนสเตอร์</h4>${rows(card)}<h4>อุปกรณ์ที่ดรอปบ่อย</h4><p class=eyW>${fav.map(f => `<span>${f}</span>`).join('')}</p>`
  }
  function eqSide(e) {
    const g = e[1], [n, , slot, , main, from, ext] = e
    const head = `<div class="eyPic ${g === 1 ? 'raid' : ''}">${eq(e)}</div><h3>${n}</h3>`
    if (g === 2) return head + `<p class=eyTag>${slot.map(s => `<span>${s}</span>`).join('')}<em>${from}</em></p><h4>ค่าหลัก</h4>${rows([main])}${ext.length ? `<h4>มักดรอปจาก</h4><p class=eyF>${ext.map(k => `<button onclick="Ency.open('mon',1,${k})" aria-label="${D.K[k][0]}" title="${D.K[k][0]}">${mon(k)}</button>`).join('')}</p>` : ''}`
    return head + `<p class=eyTag><span>${slot}</span>${g ? '<em>เซตเรดบอส</em>' : `<em>${ext}</em>`}</p><h4>ค่าหลัก</h4><p class=eyR><span>${main}</span></p><h4>ได้จาก</h4><p class=eyW>${g ? `<b>${from}</b>` : `<span>เนื้อเรื่อง</span><span>${from}</span>`}</p>${g ? `<h4>โบนัสครบเซต</h4>${ext.map(([c, s, v]) => `<p class=eyR><i>${c} ชิ้น</i><span>${s}</span><b>${v}</b></p>`).join('')}` : ''}`
  }
  function mapSide(i) {
    const [n, r, lo, hi] = D.M[i], ks = D.K.map((k, j) => k[1].includes(i) ? j : -1).filter(j => j >= 0)
    return `<div class="eyPic map" style="background-image:url(${D.B[i]})"></div><h3>${n}</h3><p class=eyTag><span>${r == null ? 'เมืองปลอดภัย' : D.R[r]}</span>${r == null ? '' : `<span>Lv. ${lo === hi ? lo : lo + '–' + hi}</span>`}</p>${ks.length ? `<h4>มอนสเตอร์ที่พบ</h4><p class=eyF>${ks.map(k => `<button onclick="Ency.open('mon',1,${k})" aria-label="${D.K[k][0]}" title="${D.K[k][0]}">${mon(k)}</button>`).join('')}</p>` : ''}`
  }
  // ---- หน้าเต็มจอ: หน้าแรกเลือกหมวด → หน้ารายการ (หมวดย่อยซ้าย รายการกลาง รายละเอียดขวา) ----
  const CAT = [['hero', 'Heroes', 'ฮีโร่', () => 30], ['mon', 'Monsters', 'มอนสเตอร์', () => 25 + D.K.length], ['eq', 'Equipment', 'อุปกรณ์', () => D.E.length], ['map', 'World', 'แผนที่', () => D.M.length]]
  const MAPS = D.R.map((_, r) => D.M.map((m, i) => i).filter(i => D.M[i][1] === r)); MAPS.push(D.M.map((m, i) => i).filter(i => D.M[i][1] == null))
  const shot = i => `<i class=eyT style="background-position:${i % 10 / 9 * 100}% ${(i / 10 | 0) / 7 * 100}%"></i>`
  const TABS = { mon: [['เนื้อเรื่อง', () => H.monsters.slice(0, 25).map((n, i) => [n, H.mobArt(i + 1), i > 19])], ['สวนกาลเวลา', () => D.K.map((m, i) => [m[0], mon(i), m[2]])]], eq: [['เนื้อเรื่อง', 0], ['เรดบอส', 1], ['สวนกาลเวลา', 2]].map(([t, g]) => [t, () => EQ[g].map(e => [e[0], eq(e), 0])]), map: MAPS.map((l, r) => [D.R[r] || 'เมืองปลอดภัย', () => l.map(i => [D.M[i][0], shot(i), 0])]) }
  const key = () => tab + sub[tab], cur = () => at[key()] || 0, side = () => tab === 'mon' ? monSide(cur()) : tab === 'eq' ? eqSide(EQ[sub.eq][cur()]) : mapSide(MAPS[sub.map][cur()])
  const page = (back, label, title, small, body, right = '') => pop('encyF', 'สารานุกรม', `<div id=enc><header><button class=ecBk onclick="${back}" aria-label="${label}"></button><h2><b translate=no>${title}</b><span>${small}</span></h2>${right}</header>${body}</div>`)
  function home() {
    page('panel.close()', 'กลับเมือง', 'Encyclopedia', 'สารานุกรม', `<div class=ecH>${CAT.map(([k, en, th, n]) => `<button onclick="Ency.open('${k}')" style="background-image:url(assets/ui/enc-${k}.webp?v=1)"><b translate=no>${en}</b><span>${th}</span><small>${n()}</small></button>`).join('')}</div>`)
    bodyPanel.querySelector('.ecH button').focus({ preventScroll: true })
  }
  function open(t, s, i) {
    if (!t) return home()
    if (t === 'hero') { from = 'hero'; return H.archive() }
    const same = view === 'encyF' && tab === t && bodyPanel.querySelector('.ecL')?.scrollTop
    tab = t; if (s !== undefined) sub[t] = s; if (i !== undefined) at[key()] = i
    const L = TABS[t], list = L[sub[t]][1](), on = cur(), c = CAT.find(x => x[0] === t)
    page('Ency.open()', 'กลับหน้าสารานุกรม', c[1], c[2], `<div class="ecB ${t}"><nav class=ecL>${L.map(([n, f], k) => `<button aria-pressed="${k === sub[t]}" onclick="Ency.open('${t}',${k})"><span>${n}</span><small>${t === 'map' ? '' : f().length}</small></button>`).join('')}</nav><div class=eyG>${list.map(([n, pic, boss], k) => `<button class="${boss ? 'boss' : ''}" aria-pressed="${k === on}" onclick="Ency.pick(${k})" title="${n}">${pic}<span>${n}</span></button>`).join('')}</div><aside class=eyS>${side()}</aside></div>`,
      `<nav class=ecC>${CAT.map(([k, en, th]) => `<button aria-pressed="${k === t}" onclick="Ency.open('${k}')" title="${th}" translate=no>${en}</button>`).join('')}</nav>`)
    const b = bodyPanel.querySelector('.eyG [aria-pressed=true]'), g = b?.parentNode; if (b) g.scrollTop = b.offsetTop - g.clientHeight / 2 + b.offsetHeight / 2
    const l = bodyPanel.querySelector('.ecL'), q = l.querySelector('[aria-pressed=true]'); l.scrollTop = same ?? q.offsetTop - l.clientHeight / 2
    if (q.offsetTop < l.scrollTop || q.offsetTop + q.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = q.offsetTop - l.clientHeight / 2
  }
  function pick(k) { at[key()] = k; bodyPanel.querySelectorAll('.eyG button').forEach((b, j) => b.setAttribute('aria-pressed', j === k)); const s = bodyPanel.querySelector('.eyS'); s.innerHTML = side(); s.scrollTop = 0 }
  // เข้าหน้าอื่นจากสารานุกรม: ปุ่มกลับของหน้านั้นพากลับมาที่เดิม
  let from = ''
  const leave = t => { from = t }, PAGE = { mon: 'สมุดมอนสเตอร์', hero: 'คลังฮีโร่' }
  const p0 = window.pop
  window.pop = function (type, name) { const r = p0.apply(this, arguments); if (from) { if (name === PAGE[from]) { const b = bodyPanel.querySelector('.stBack,header button[aria-label^="กลับ"],header button[aria-label="ย้อนกลับ"]'); if (b) b.setAttribute('onclick', from === 'hero' ? 'Ency.open()' : `Ency.open('${from}')`) } else from = '' } return r }
  return { open, pick, leave, tap: home }
})()
