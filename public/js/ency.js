// สารานุกรม: ปุ่มแถบล่างของเมือง (js/lobwide.js) → เมนูเลือก HERO / MONSTER / EQUIPMENT
// HERO เปิดคลังฮีโร่ (H.archive) · MONSTER และ EQUIPMENT เป็นหน้าต่างกรอบทองของไฟล์นี้ · ข้อมูลจาก js/ency-data.js (out/stage/ency.py)
window.Ency = (() => {
  const D = window.ENCY_D, ROMAN = i => 'No. ' + (i + 1)
  let tab = 'mon', sub = { mon: 1, eq: 0 }, at = { mon0: 0, mon1: 0, eq0: 0, eq1: 0, eq2: 0 }, box = null, shut = 0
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
  // ---- หน้าต่าง ----
  const TABS = { mon: [['เนื้อเรื่อง', () => H.monsters.slice(0, 25).map((n, i) => [n, H.mobArt(i + 1), i > 19])], ['สวนกาลเวลา', () => D.K.map((m, i) => [m[0], mon(i), m[2]])]], eq: [['เนื้อเรื่อง', 0], ['เรดบอส', 1], ['สวนกาลเวลา', 2]].map(([t, g]) => [t, () => EQ[g].map(e => [e[0], eq(e), 0])]) }
  const key = () => tab + sub[tab], side = () => tab === 'mon' ? monSide(at[key()]) : eqSide(EQ[sub.eq][at[key()]])
  function open(t = tab, s, i) {
    tab = t; if (s !== undefined) sub[t] = s; if (i !== undefined) at[key()] = i
    menu(false)
    const L = TABS[t], list = L[sub[t]][1](), on = at[key()]
    pop('ency', t === 'mon' ? 'สารานุกรมมอนสเตอร์' : 'สารานุกรมอุปกรณ์', `<div id=ency><nav>${L.map(([n, f], k) => `<button aria-pressed="${k === sub[t]}" onclick="Ency.open('${t}',${k})"><span>${n}</span><small>${f().length}</small></button>`).join('')}</nav><div class=eyB><div class=eyG>${list.map(([n, pic, boss], k) => `<button class="${boss ? 'boss' : ''}" aria-pressed="${k === on}" onclick="Ency.pick(${k})" title="${n}">${pic}<span>${n}</span></button>`).join('')}</div><aside class=eyS>${side()}</aside></div></div>`)
    const b = bodyPanel.querySelector('.eyG [aria-pressed=true]'), g = b?.parentNode; if (b) g.scrollTop = b.offsetTop - g.clientHeight / 2 + b.offsetHeight / 2
  }
  function pick(k) { at[key()] = k; bodyPanel.querySelectorAll('.eyG button').forEach((b, j) => b.setAttribute('aria-pressed', j === k)); const s = bodyPanel.querySelector('.eyS'); s.innerHTML = side(); s.scrollTop = 0 }
  // เข้าหน้าอื่นจากสารานุกรม: ปุ่มกลับของหน้านั้นพากลับมาที่เดิม
  let from = ''
  const leave = t => { from = t; menu(false) }, PAGE = { mon: 'สมุดมอนสเตอร์' }
  const p0 = window.pop
  window.pop = function (type, name) { const r = p0.apply(this, arguments); if (from) { if (name === PAGE[from]) { const b = bodyPanel.querySelector('.stBack,header button[aria-label^="กลับ"],header button[aria-label="ย้อนกลับ"]'); if (b) b.setAttribute('onclick', `Ency.open('${from}')`) } else from = '' } return r }
  // ---- เมนูเลือกหมวด: ชี้เมาส์หรือแตะปุ่ม ----
  const btn = () => document.querySelector('#city button[aria-label="Codex"]')
  function menu(show) {
    clearTimeout(shut); const b = btn(); if (!b) return
    if (show === undefined) show = !box || box.hidden
    if (show && !box) {
      box = document.createElement('div'); box.id = 'encyPop'; box.setAttribute('role', 'menu')
      box.innerHTML = [['hero', 'HERO', 'ฮีโร่', '<img src="assets/ui/lob/ic-hero.webp?v=1" alt="">'], ['mon', 'MONSTER', 'มอนสเตอร์', '<img src="assets/ui/lob/ic-monster.webp?v=1" alt="">'], ['eq', 'EQUIPMENT', 'อุปกรณ์', '<img src="assets/ui/lob/ic-equip.webp?v=1" alt="">']].map(([k, n, t, pic]) => `<button role=menuitem data-k=${k}>${pic}<b>${n}</b><small>${t}</small></button>`).join('')
      box.onclick = e => { const k = e.target.closest('button')?.dataset.k; if (!k) return; menu(false); k === 'hero' ? H.archive() : open(k) }
      b.parentNode.append(box); hover(box)
    }
    if (box) box.hidden = !show; b.setAttribute('aria-expanded', !!show)
  }
  const later = () => { clearTimeout(shut); shut = setTimeout(() => menu(false), 260) }
  let opened = 0
  function hover(el) { el.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; if (!box || box.hidden) opened = Date.now(); menu(true) }); el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') later() }) }
  function tap() { if (Date.now() - opened < 500 && box && !box.hidden) return; menu() } // ชี้แล้วคลิกทันที: ไม่ปิดเมนูที่เพิ่งเปิด
  addEventListener('pointerdown', e => { if (box && !box.hidden && !e.target.closest?.('#encyPop,button[aria-label="Codex"]')) menu(false) }, true)
  addEventListener('keydown', e => { if (e.key === 'Escape' && box && !box.hidden) { menu(false); btn()?.focus() } })
  const b = btn(); if (b) { b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-expanded', 'false'); hover(b) }
  return { open, pick, leave, menu, tap }
})()
