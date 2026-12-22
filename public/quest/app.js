// หน้าภารกิจ: ข้อมูลจริงจาก parent.Quest (js/quest.js) · ภาพจาก quest/art
const Q = parent.Quest, $ = s => document.querySelector(s), fmt = n => (n || 0).toLocaleString('en-US')
const names = ['รายวัน', 'รายสัปดาห์', 'ความสำเร็จ', 'เช็กอิน'], keys = ['coin', '109', '110'], currency = ['เหรียญ', 'แร่', 'ผลึก']
const icons = ['M12 3v18M3 12h18M6 6l12 12M6 18L18 6', 'M4 20L20 4M15 3l6 0v6M3 15l6 6M4 4l16 16M9 3H3v6M15 21l6-6', 'M12 2l8 6-2 10-6 4-6-4L4 8zM4 8l8 4 8-4M12 12v10', 'M4 21h16M7 21V9l5-7 5 7v12M10 21v-6h4v6M4 9h16', 'M12 2l3 7 7 2-7 3-3 8-3-8-7-3 7-2z', 'M3 5h18v6H3zM6 11l4 4v3H6v3h12v-3h-4v-3l4-4', 'M3 5h7l2 2 2-2h7v14h-7l-2 2-2-2H3zM12 7v14']
const img = k => `<img src="art/${k}.webp" alt="">`
const CK = { coin: ['coin', 'เหรียญ'], gem: ['110', 'ผลึก'], t0: ['tk0', 'ตั๋วแดง'], t1: ['tk1', 'ตั๋วเงิน'], t2: ['tk2', 'ตั๋วทอง'], stone: ['st', 'หินชำระ'] }
const ckImg = k => k[0] === 't' ? `<i class=tk style="background-position:${k[1] * 50}% 0"></i>` : k === 'stone' ? '<i class=st></i>' : img(CK[k][0])
let tab = 0
const reward = a => a.map((v, i) => v ? currency[i] + ' × ' + fmt(v) : '').filter(Boolean).join('　')
const items = a => a.map((v, i) => v ? `<div class=item style="--d:${i * .12}s"><span>${img(keys[i])}</span><b>× ${fmt(v)}</b><small>${currency[i]}</small></div>` : '').join('')
function pop(title, txt, label, act, gift, win) {
  const d = $('dialog'); d.className = win ? 'win' : ''; $('dialog h2').textContent = title; $('dialog p').textContent = txt || ''
  $('dialog .items').innerHTML = gift ? items(gift) : ''; $('dialog .items').hidden = !gift
  const y = $('dialog .gold'); y.hidden = !label; y.textContent = label || ''; y.onclick = () => { d.close(); act() }; d.showModal()
}
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2200) }
function help() { pop('สมุดภารกิจ', 'ทำภารกิจรายวันและรายสัปดาห์ให้ครบตามเปอร์เซ็นต์เพื่อเปิดหีบโบนัส\nรายวันเริ่มใหม่ทุกเที่ยงคืน · รายสัปดาห์เริ่มใหม่ทุกวันจันทร์\nความสำเร็จรับได้ครั้งเดียว\nปุ่ม "ไปทำ" พาไปหน้าที่ทำภารกิจนั้นได้ · "รับทั้งหมด" รวมรางวัลและหีบที่พร้อมรับในหมวดนี้') }
function got(sum) { if (sum && sum.some(Boolean)) { pop('ได้รับรางวัล', '', '', null, sum, 1) } draw() }
function act(i) { const t = Q.list(tab)[i]; if (Q.ready(t)) return got(Q.claim(tab, t.id)); if (t.lock) return toast('ปลดล็อกเมื่อผ่าน 1-' + t.lock); if (t.got) return; Q.go(t.id) }
function chest(i) { const b = Q.boxes(tab)[i]; if (b.ready) return got(Q.chest(tab, i)); pop('หีบ ' + b.at + '%', b.got ? 'รับรางวัลในหีบนี้แล้ว' : 'ทำภารกิจให้ครบ ' + b.at + '% เพื่อเปิดหีบ', '', null, b.gift) }
function checkIn() { if (!parent.Daily.can()) return; parent.Daily.claim(); setTimeout(() => { parent.panel.open && parent.panel.close(); draw(); toast('รับของเช็กอินวันนี้แล้ว') }, 900) }
function change(k) { tab = k; draw(); $('.list').scrollTop = 0 }
const tabDot = k => k === 3 ? !!parent.Daily?.can() : Q.list(k).some(Q.ready) || Q.boxes(k).some(b => b.ready)
function draw() {
  window.meteor?.go()
  const m = Q.money(); $('#money').innerHTML = m.map((n, i) => `<span title="${currency[i]}">${img(keys[i])}${fmt(n)}</span>`).join('')
  $('nav').innerHTML = names.map((n, i) => `<button aria-selected="${i === tab}" onclick="change(${i})">${n}${tabDot(i) ? '<i class=dot></i>' : ''}</button>`).join('')
  const L = $('.list'), sc = L.scrollTop
  if (tab === 3) {
    const c = Q.check(), base = c.can ? c.n : Math.max(0, c.n - 1), cur = base % 7
    $('.progress').innerHTML = `<div class=dial><b>${cur + (c.can ? 0 : 1)}/7</b></div><div class=status><span>เช็กอินรอบที่ ${Math.floor(base / 7) + 1}</span><b>${c.can ? 'วันนี้ยังไม่ได้รับ' : 'รับของวันนี้แล้ว'}</b></div>`
    L.className = 'list week'
    L.innerHTML = c.days.map((d, i) => { const done = i < cur || (i === cur && !c.can), now = i === cur && c.can; return `<button class="${now ? 'gold' : 'blue'}${done ? ' done' : ''}" onclick="checkIn()" ${now ? '' : 'disabled'}>วันที่ ${i + 1}${ckImg(d[0][0])}<small>${d.map(r => CK[r[0]][1] + ' ×' + fmt(r[1])).join(' + ')}</small>${done ? 'รับแล้ว' : now ? 'เช็กอิน' : 'ยังไม่ถึงวัน'}</button>` }).join('')
    $('footer').innerHTML = '<small>✦　เข้าเกมวันไหนก็รับได้วันละ 1 ช่อง ไม่ต้องเข้าติดกัน</small>' + (c.can ? '<button class="btn gold" onclick="checkIn()">เช็กอิน</button>' : '')
    return
  }
  const ts = Q.list(tab), on = ts.filter(t => !t.lock), cnt = on.filter(t => t.n >= t.total).length, pct = Q.pct(tab)
  $('.progress').innerHTML = `<div class=dial><b>${pct}%</b></div><div class=status><span>สำเร็จแล้ว</span><b>${cnt} / ${on.length} ภารกิจ</b></div>` + (tab > 1 ? '' : `<div class=track><div class=fill style="width:${pct}%"></div>${Q.boxes(tab).map((b, i) => `<button class="chest ${b.ready ? 'ready' : b.got ? 'taken' : ''}" style="left:${b.at}%" onclick="chest(${i})" aria-label="หีบ ${b.at}%${b.ready ? ' พร้อมรับ' : ''}">${b.ready ? '<i class=glow></i>' : ''}${img(120 + i)}${b.ready ? '<i class=dot></i>' : ''}<small>${b.got ? '✓ ' : ''}${b.at}%</small></button>`).join('')}</div>`)
  L.className = 'list'
  L.innerHTML = ts.map((t, i) => `<article class="${t.got ? 'done' : t.lock ? 'lock' : t.n >= t.total ? 'ready' : ''}"><div class=medal><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[t.icon]}"/></svg></div><div class=desc><strong>${t.name}</strong><div class=taskbar><div class=rail><div style="width:${t.n / t.total * 100}%"></div></div>${t.lock ? '🔒 ผ่าน 1-' + t.lock + ' ก่อน' : t.n + ' / ' + t.total}</div></div><div class=gift>${t.gift.map((v, k) => v ? `<span>${img(keys[k])}${fmt(v)}</span>` : '').join('')}</div><button class="btn ${Q.ready(t) ? 'gold' : 'blue'}" onclick="act(${i})" ${t.got ? 'disabled' : ''}>${t.got ? 'รับแล้ว' : Q.ready(t) ? 'รับรางวัล' : t.lock ? 'ล็อกอยู่' : t.id === 'login' ? 'เข้าทุกวัน' : 'ไปทำ'}</button></article>`).join('')
  L.scrollTop = sc
  const any = ts.some(Q.ready) || Q.boxes(tab).some(b => b.ready)
  $('footer').innerHTML = '<small>✦　' + ['เริ่มภารกิจใหม่ทุกวันเวลา 00.00 น.', 'เริ่มใหม่ทุกวันจันทร์', 'รับรางวัลแต่ละขั้นได้ครั้งเดียว'][tab] + '</small><button class="btn gold" onclick="got(Q.claim(tab))" ' + (any ? '' : 'disabled') + '>รับทั้งหมด</button>'
}
draw()
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('dialog').open) Q.close() })

// ดาวตกนอกหน้าต่างทรงกลมในภาพพื้นหลัง (ภาพ 1672x941 · หน้าต่างศูนย์กลาง 428,376 รัศมี 262)
window.meteor = (() => {
  const c = $('#sky'), g = c.getContext('2d'), IW = 1672, IH = 941, CX = 428, CY = 376, R = 262
  let W = 0, H = 0, k = 1, stars = [], dots = [], next = 0
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  function fit() {
    const cs = getComputedStyle(document.body), vw = innerWidth, vh = innerHeight
    const sz = cs.backgroundSize, sc = sz === 'cover' ? Math.max(vw / IW, vh / IH) : vh / IH
    const px = parseFloat(cs.backgroundPositionX) / 100, py = parseFloat(cs.backgroundPositionY) / 100 || .5
    const ox = (vw - IW * sc) * (isNaN(px) ? .5 : px), oy = (vh - IH * sc) * py
    k = R * sc; W = H = Math.round(k * 2); const dpr = Math.min(2, devicePixelRatio || 1)
    c.width = W * dpr; c.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0)
    Object.assign(c.style, { left: ox + (CX - R) * sc + 'px', top: oy + (CY - R) * sc + 'px', width: W + 'px', height: H + 'px' })
    dots = Array.from({ length: 26 }, () => ({ x: Math.random() * W, y: Math.random() * H * .62, r: .5 + Math.random() * 1.1, p: Math.random() * 6.3 }))
  }
  function spawn(t) {
    const a = (148 + Math.random() * 18) * Math.PI / 180, v = k * (1.1 + Math.random() * .7)
    stars.push({ x: W * (.35 + Math.random() * .7), y: H * (-.05 + Math.random() * .3), vx: Math.cos(a) * v, vy: Math.sin(a) * v, len: k * (.32 + Math.random() * .25), t0: t, life: .9 + Math.random() * .5 })
    next = t + 1 + Math.random() * 2.2
  }
  function frame(ms) {
    const t = ms / 1000; g.clearRect(0, 0, W, H)
    for (const d of dots) { g.globalAlpha = .35 + .45 * Math.sin(t * 1.7 + d.p) ** 2; g.fillStyle = '#e9f4ff'; g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.fill() }
    g.globalAlpha = 1
    if (!still.matches && W > 0 && k > 0 && t > next) spawn(t)
    stars = stars.filter(s => {
      const u = (t - s.t0) / s.life; if (u >= 1) return false
      const x = s.x + s.vx * (t - s.t0), y = s.y + s.vy * (t - s.t0), sp = Math.hypot(s.vx, s.vy) || 1, tx = x - s.vx / sp * s.len, ty = y - s.vy / sp * s.len
      const fade = Math.sin(Math.PI * u), gr = g.createLinearGradient(x, y, tx, ty)
      gr.addColorStop(0, `rgba(255,255,255,${fade})`); gr.addColorStop(.25, `rgba(170,235,255,${fade * .7})`); gr.addColorStop(1, 'rgba(120,180,255,0)')
      g.strokeStyle = gr; g.lineWidth = Math.max(1.5, k * .012); g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(tx, ty); g.stroke()
      g.fillStyle = `rgba(255,255,255,${fade})`; g.shadowColor = '#bff3ff'; g.shadowBlur = k * .05; g.beginPath(); g.arc(x, y, Math.max(1.4, k * .009), 0, 7); g.fill(); g.shadowBlur = 0
      return true
    })
    if (!document.hidden && !parent.document.getElementById('questLayer')?.hidden) requestAnimationFrame(frame); else run = 0
  }
  let run = 0
  const go = () => { if (!run) { run = 1; requestAnimationFrame(frame) } }
  fit(); addEventListener('resize', fit); document.addEventListener('visibilitychange', go)
  go(); return { go, fit }
})()
