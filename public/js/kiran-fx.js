// เอฟเฟกต์ Kiran ใน Story Mode และสะพาน · ภาพวาดทีละเฟรมจาก assets/story/fx (สร้างด้วย stage/kiranfx.py)
// จุด 0,0 = จุดเท้าตอนเริ่มท่า · หน่วย = พิกเซลของแผ่นท่าทาง · back = ชั้นหลังตัวละคร
const KIRAN_FX = (() => {
  const TAU = Math.PI * 2, ease = p => 1 - (1 - p) ** 3, cl = v => v < 0 ? 0 : v > 1 ? 1 : v
  const CU = ['255,122,40', '255,206,130'], SI = ['60,170,255', '190,236,255']
  // ชื่อแผ่น: [กว้าง, สูง, จำนวนภาพ, คอลัมน์]
  const S = { 'slash-c': [400, 400, 9, 3], 'slash-s': [400, 400, 9, 3], 'ring-c': [400, 400, 5, 5], 'ring-s': [400, 400, 5, 5], 'hit-c': [300, 300, 6, 6], 'hit-s': [300, 300, 6, 6], lance: [720, 260, 8, 2], erupt: [480, 480, 9, 3], 'beam-c': [190, 560, 6, 6], 'beam-s': [190, 560, 6, 6], aura: [320, 420, 8, 4], wave: [400, 400, 6, 6], clock: [600, 600, 1, 1], hand: [110, 230, 1, 1] }
  const pic = {}, V = '?v=3', dir = window.KIRAN_FX_DIR || 'assets/story/fx/kiran-'
  const load = () => Promise.all(Object.keys(S).map(k => pic[k] ? 0 : new Promise(ok => { const i = pic[k] = new Image; i.onload = i.onerror = ok; i.src = dir + k + '.webp' + V })))
  // วาดภาพที่ p (0..1) ของแผ่น ให้กึ่งกลางอยู่จุดปัจจุบัน · glow = ซ้อนแสงบวก
  function spr(g, k, p, w, h, A = 1, glow = .4) {
    const c = S[k], i = pic[k]; if (!i?.naturalWidth || p < 0 || p >= 1 || A <= 0) return
    const f = Math.floor(p * c[2]), sx = f % c[3] * c[0], sy = (f / c[3] | 0) * c[1], a = g.globalAlpha
    g.globalAlpha = a * Math.min(1, A); g.drawImage(i, sx, sy, c[0], c[1], -w / 2, -h / 2, w, h)
    if (glow) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * Math.min(1, A) * glow; g.drawImage(i, sx, sy, c[0], c[1], -w / 2, -h / 2, w, h); g.globalCompositeOperation = 'source-over' }
    g.globalAlpha = a
  }
  const put = (g, x, y, r, sx, sy, f) => { g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(sx, sy); f(); g.restore() }
  // ภาพแสงฟุ้งที่เตรียมไว้ครั้งเดียว (วาดภาพเร็วกว่าไล่สีใหม่ทุกเฟรม)
  const pre = {}, disc = (k, n, f) => { if (!pre[k]) { const c = pre[k] = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n / 2) } return pre[k] }
  const radial = (g, r, l) => { const G = g.createRadialGradient(r, r, 0, r, r, r); l.forEach(([p, c]) => G.addColorStop(p, c)); g.fillStyle = G; g.fillRect(0, 0, r * 2, r * 2) }
  function glow(g, x, y, R, c, A) { if (A <= .02) return; const i = disc(c === CU ? 'gc' : 'gs', 128, (q, r) => radial(q, r, [[0, `rgba(${c[1]},.8)`], [.35, `rgba(${c[0]},.38)`], [1, `rgba(${c[0]},0)`]])), a = g.globalAlpha; g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * Math.min(1, A); g.drawImage(i, x - R, y - R, R * 2, R * 2); g.globalAlpha = a; g.globalCompositeOperation = 'source-over' }
  // รอยฟัน: e = จังหวะหลังเริ่มฟัน · กวาดจากมุม a0 ไป a1
  function slash(g, e, x, y, r, a0, a1, c, dur = 19) { const p = e / dur; if (p < 0 || p >= 1) return; const z = r / .47; glow(g, x + Math.cos((a0 + a1) / 2) * r * .7, y + Math.sin((a0 + a1) / 2) * r * .7, r * 1.05, c, .55 * cl(1 - p * 1.6)); put(g, x, y, (a0 + a1) / 2, 1.1, a1 > a0 ? .95 : -.95, () => spr(g, c === CU ? 'slash-c' : 'slash-s', p, z, z)) }
  function hit(g, e, x, y, z, c, rot = 0) { const p = e / 13; if (p < 0 || p >= 1) return; glow(g, x, y, z * .75, c, 1 - p); put(g, x, y, rot, 1, 1, () => spr(g, c === CU ? 'hit-c' : 'hit-s', p, z, z, 1, .6)) }
  // คมแสงปลายแหลมสองด้าน
  function beam(g, x, y, ang, L, w, c, p, A = 1) { if (p < 0 || p >= 1) return; const k = c === CU ? 'beam-c' : 'beam-s'; put(g, x, y, ang + Math.PI / 2, 1, 1, () => { g.save(); g.translate(0, -L / 2 + .5); spr(g, k, p, w, L, A); g.restore(); g.save(); g.scale(1, -1); g.translate(0, -L / 2 + .5); spr(g, k, p, w, L, A); g.restore() }) }
  function ring(g, s, T, x, y, R, sq, c, back, turn) { // วงฟันพันตัว: ครึ่งบนอยู่หลังตัว ครึ่งล่างอยู่หน้าตัว
    if (s <= 0 || s >= T) return; g.save(); g.translate(x, y); g.beginPath(); g.rect(-1500, back ? -1500 : 0, 3000, 1500); g.clip(); g.scale(1, sq); g.rotate(s * .62 + turn); const z = R / .47; spr(g, c === CU ? 'ring-c' : 'ring-s', cl((s - T * .55) / (T * .45)) * .99, z, z, cl(s / 3), .5); g.restore()
  }
  const wave = (g, e, x, y, R, sx, sy, T = 18) => { const p = e / T; if (p >= 0 && p < 1) put(g, x, y, 0, sx, sy, () => { const z = R * (.25 + .75 * ease(p)) / .48; spr(g, 'wave', p, z, z, 1, .5) }) }
  function sparks(g, e, x, y, n, dir, c, seed, pow = 1) { // สะเก็ดไฟพุ่งแล้วตก
    if (e < 0 || e > 24) return; const p = e / 24; g.save(); g.lineCap = 'round'
    for (let i = 0; i < n; i++) { const h = Math.sin(seed + i * 12.9898) * 43758.5, u = h - Math.floor(h), a = dir + (u - .5) * 2.5, v = (70 + 230 * ((u * 7.3) % 1)) * pow, d = v * ease(p), l = 30 * (1 - p) * pow, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d + 120 * p * p; for (const [w, k, q] of [[7, c[0], .35], [2.8, i % 3 ? c[1] : '255,255,255', 1]]) { g.strokeStyle = `rgba(${k},${(1 - p) * q})`; g.lineWidth = w * (1 - p * .7); g.beginPath(); g.moveTo(X, Y); g.lineTo(X - Math.cos(a) * l, Y - Math.sin(a) * l); g.stroke() } }
    g.restore()
  }
  function dust(g, e, x, k = 1) {
    if (e < 0 || e > 22) return; const p = e / 22, puff = disc('puff', 64, (q, r) => radial(q, r, [[0, 'rgba(232,222,236,1)'], [1, 'rgba(200,190,220,0)']])); g.save(); g.globalAlpha *= .5 * (1 - p)
    for (let i = 0; i < 9; i++) { const X = x - (i - 2) * 17 * k - 60 * ease(p) * k, Y = -8 - (i % 3) * 14 * ease(p), R = (15 + i % 4 * 5) * (.6 + p) * k; g.drawImage(puff, X - R, Y - R, R * 2, R * 2) }
    g.restore()
  }
  const hand = (g, R, a, long, A) => { const i = pic.hand; if (!i?.naturalWidth) return; g.save(); g.rotate(a); g.globalAlpha *= A; const k = R / 300; long ? g.drawImage(i, 0, 0, 44, 230, -22 * k, -214 * k, 44 * k, 244 * k) : g.drawImage(i, 50, 0, 56, 160, -28 * k, -148 * k, 56 * k, 170 * k); g.restore() }
  // นาฬิกาทองโบราณ: h, k = มุมเข็มยาว เข็มสั้น · lit = แสงคืนพลัง
  function clock(g, x, y, R, A, h, k, sq = 1, lit = .2, turn = 0) {
    if (A <= 0) return; g.save(); g.translate(x, y); g.scale(1, sq); g.globalAlpha *= A; g.save(); g.rotate(turn); spr(g, 'clock', 0, R * 2, R * 2, 1, lit); g.restore(); hand(g, R, k, 0, 1); hand(g, R, h, 1, 1); g.restore()
  }
  // เศษนาฬิกาแตก: แบ่งหน้าปัดเป็นชิ้น แล้วปล่อยให้กระเด็นและตก
  const SH = []; for (const [r0, r1, n, o] of [[0, .3, 5, .2], [.3, .64, 9, .5], [.64, 1, 13, .1]]) for (let i = 0; i < n; i++) { const j = q => Math.sin(q * 91.7 + o * 40) * .16, a = (i + o + j(i)) * TAU / n, b = (i + 1 + o + j((i + 1) % n)) * TAU / n, m = (a + b) / 2, r = (r0 + r1) / 2; SH.push({ P: [[a, r0], [a, r1], [m, r1 * (1 + .03 * j(i))], [b, r1], [b, r0]].map(([w, q]) => [Math.cos(w) * q, Math.sin(w) * q]), c: [Math.cos(m) * r, Math.sin(m) * r], v: .7 + .6 * Math.abs(j(i * 3 + 1)) * 6, w: j(i * 5 + 2) * 1.6 }) }
  function shatter(g, e, x, y, R, T = 38, sq = 1) {
    const i = pic.clock; if (e < 0 || e >= T || !i?.naturalWidth) return; const p = e / T, d = ease(p)
    for (const s of SH) { g.save(); g.globalAlpha *= cl((1 - p) * 2.2); g.translate(x + s.c[0] * R * (1 + d * s.v * 1.1), y + (s.c[1] * R * (1 + d * s.v * .9)) * sq + 420 * p * p); g.rotate(s.w * d * 4); g.scale(Math.cos(d * s.w * 9), 1); g.translate(-s.c[0] * R, -s.c[1] * R); g.beginPath(); s.P.forEach(q => g.lineTo(q[0] * R, q[1] * R)); g.closePath(); g.save(); g.clip(); g.drawImage(i, -R, -R, R * 2, R * 2); g.restore(); g.strokeStyle = `rgba(190,236,255,${.9 * (1 - p)})`; g.lineWidth = 3; g.stroke(); g.restore() }
  }
  const aura = (g, t, x, y, k, A) => put(g, x, y, 0, k, k, () => { g.translate(0, -210); spr(g, 'aura', t / 22 % 1, 320, 420, A * .9, .45) })
  function motes(g, t, x, y, R, A, n = 22) { // ละอองเวลาไหลเข้าหาจุด
    if (A <= 0) return; g.save(); g.globalCompositeOperation = 'lighter'
    for (let i = 0; i < n; i++) { const p = (t / 16 + i / n) % 1, w = i * 2.399 + p * 1.6, d = R * (1 - p) ** 1.3, X = x + Math.cos(w) * d, Y = y + Math.sin(w) * d, c = i % 2 ? CU : SI; g.strokeStyle = `rgba(${c[1]},${p * A})`; g.lineWidth = 1.5 + 3 * p; g.lineCap = 'round'; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(w - .5) * 24 * (1 - p), Y + Math.sin(w - .5) * 24 * (1 - p)); g.stroke() }
    g.restore()
  }
  function speed(g, u, x, y, n, L, ang = 0) { if (u <= 0 || u >= 20) return; for (let i = 0; i < n; i++) beam(g, x - (i * 71 % 230) + u * 9, y - i * (330 / n), ang, L * (.5 + (i * 37 % 10) / 14), 16, i % 2 ? SI : CU, cl(u / 20) * .99, .8) }
  function shards(g, e, x, R, F, n) { // เศษเวลาลอยค้างกลางอากาศ
    if (F <= 0) return; g.save(); g.translate(x, 0)
    for (let i = 0; i < n; i++) { const w = i * 2.399, d = 80 + (i * 61 % R), X = Math.cos(w) * d, Y = -20 - (i * 47 % 330) * ease(cl(e / 9)) - e * .3, z = 7 + i % 4 * 4, c = i % 3 ? SI : CU, k = Math.cos(e * .06 + i); g.globalAlpha = F * (.6 + .4 * (i % 2)); g.fillStyle = `rgb(${c[1]})`; g.beginPath(); g.moveTo(X, Y - z * 1.9); g.lineTo(X + z * .8 * k, Y); g.lineTo(X, Y + z * 1.9); g.fill(); g.fillStyle = `rgb(${c[0]})`; g.beginPath(); g.moveTo(X, Y - z * 1.9); g.lineTo(X - z * .8 * k, Y); g.lineTo(X, Y + z * 1.9); g.fill() }
    g.restore()
  }
  function crack(g, x, e, A, L0) { const K = ease(cl(e / 5)); g.save(); g.translate(x, 0); g.scale(1, .3); g.lineJoin = 'round'; g.lineCap = 'round'
    for (let i = 0; i < 13; i++) { const w = i * TAU / 13 + .3 * Math.sin(i * 7), L = L0 * (.6 + .5 * ((i * 37 % 10) / 10)) * K; for (const [lw, c, al] of [[22, '12,8,26', .75], [11, CU[0], .9], [4, '255,244,214', 1]]) { g.strokeStyle = `rgba(${c},${al * A})`; for (let j = 1; j < 5; j++) { const q = n => { const v = w + (n % 2 ? .13 : -.09) * (i % 2 ? 1 : -1); return [Math.cos(v) * (24 + L * n / 4), Math.sin(v) * (24 + L * n / 4)] }; g.lineWidth = lw * (1.15 - j * .22); g.beginPath(); g.moveTo(...q(j - 1)); g.lineTo(...q(j)); g.stroke() } } }
    g.restore() }
  function night(g, x, y, A, t) { // ฉากมืดพร้อมลำแสงหมุนหลังท่าไม้ตาย
    if (A <= 0) return
    const dark = disc('dark', 256, (q, r) => radial(q, r, [[0, 'rgba(26,24,84,.80)'], [.35, 'rgba(10,9,40,.90)'], [1, 'rgba(3,2,14,.95)']]))
    const rays = disc('rays', 512, (q, r) => { q.translate(r, r); for (let i = 0; i < 22; i++) { const w = i * TAU / 22 + .09 * Math.sin(i * 5), s = .012 + .022 * (i * 7 % 5) / 4, L = q.createRadialGradient(0, 0, r * .07, 0, 0, r); L.addColorStop(0, `rgba(${i % 2 ? CU[0] : SI[0]},${.10 + .10 * (i % 3 === 0)})`); L.addColorStop(1, `rgba(${SI[0]},0)`); q.fillStyle = L; q.beginPath(); q.moveTo(0, 0); q.lineTo(Math.cos(w - s) * r, Math.sin(w - s) * r); q.lineTo(Math.cos(w + s) * r, Math.sin(w + s) * r); q.fill() } })
    g.save(); g.globalAlpha *= A; g.fillStyle = 'rgba(3,2,14,.95)'; const R = 2200, B = 9000; g.fillRect(-B, -B, 2 * B, B + y - R); g.fillRect(-B, y + R, 2 * B, B); g.fillRect(-B, y - R, B + x - R, 2 * R); g.fillRect(x + R, y - R, B, 2 * R); g.drawImage(dark, x - R, y - R, 2 * R, 2 * R)
    g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.rotate(t * .006); g.drawImage(rays, -1700, -1700, 3400, 3400)
    g.restore()
  }
  const flash = (g, A) => { if (A > 0) { g.fillStyle = `rgba(255,250,236,${A})`; g.fillRect(-6000, -6000, 12000, 12000) } }

  // ---------- โจมตีปกติ: ฟันลง → ฟันงัดขึ้น → ไขว้ X ----------
  function attack(g, t, back) {
    const c = KIRAN_CLIP.Attack, [h1, h2, h3] = c.hits, e = t - h3
    if (back) { const A = cl((e + 9) / 8) * cl((20 - e) / 9); clock(g, 238, -228, 135 + 20 * ease(cl((e + 9) / 9)), e < 5 ? A : 0, cl((e + 9) / 9) * TAU, 0, 1, .4); shatter(g, e - 5, 238, -228, 155, 24); return }
    dust(g, t - c.at[4], -120)
    slash(g, t - h1 + 5, 84, -205, 235, -1.95, .95, CU); hit(g, t - h1, 275, -170, 250, CU); sparks(g, t - h1, 262, -160, 12, .3, CU, 1)
    slash(g, t - h2 + 5, 50, -225, 245, 1.15, -.95, SI); hit(g, t - h2, 262, -255, 250, SI, 1); sparks(g, t - h2, 240, -255, 12, -.7, SI, 5)
    dust(g, t - h3 + 5, -150); speed(g, e + 9, 60, -70, 6, 190)
    const p = (e + 1) / 17; beam(g, 238, -228, .72, 90 + 200 * ease(cl(p * 3)), 78, CU, p); beam(g, 238, -228, -.72, 90 + 200 * ease(cl(p * 3)), 78, SI, p); hit(g, e, 245, -228, 360, CU, .4); wave(g, e, 245, -228, 230, .45, 1)
    sparks(g, e, 250, -228, 18, 0, CU, 9, 1.2); sparks(g, e, 250, -228, 12, 0, SI, 14, 1.2)
  }
  // ---------- สกิล 1 เข็มวินาที ----------
  function second(g, t, back) {
    const c = KIRAN_CLIP.Skill1, h = c.hits[0], a = c.at[2], b = c.dash[0], e = t - h, q = cl((t - a) / (b - a)), Y = -172, A = cl((t - a) / 8) * cl((h + 4 - t) / 8)
    if (back) { clock(g, 10, -205, 205 * (.75 + .25 * ease(cl((t - a) / 12))), A, Math.PI / 2 * ease(q) + (q < 1 ? Math.sin(t * 1.3) * .03 : 0) + (1 - q) * -.2, -.6 + .3 * q, 1, .15 + .5 * q); aura(g, t, 0, 12, 1.12, cl((t - a) / 6) * cl((b + 3 - t) / 5)); return }
    if (t > a && t < b) { motes(g, t, 180, Y, 170, q); glow(g, 182, Y, 90 + 40 * q, CU, q); if (q > .7) put(g, 182, Y, t * .2, 1, 1, () => spr(g, 'hit-c', .02, 170 * (q - .5) * 2, 170 * (q - .5) * 2, 1, .6)) }
    dust(g, t - b, -120, 1.3); dust(g, t - b - 5, -190, 1.3); speed(g, t - b, -120, -50, 7, 220)
    const p = (e + 5) / 27; if (p >= 0 && p < 1) { glow(g, 300, Y, 330, CU, cl(1 - p * 1.4)); put(g, 425, Y, 0, 1.12, 1.15, () => spr(g, 'lance', p, 720, 260, 1, .45)) }
    wave(g, e + 1, 250, Y, 120, .34, 1, 15); wave(g, e - 1, 345, Y, 165, .34, 1, 17); wave(g, e - 4, 445, Y, 205, .34, 1, 18)
    hit(g, e, 320, Y, 430, CU, .2); sparks(g, e, 300, Y, 26, 0, CU, 21, 1.4); sparks(g, e, 300, Y, 16, 0, SI, 33, 1.3)
  }
  // ---------- สกิล 2 ม่านหยุดเวลา ----------
  function veil(g, t, back) {
    const c = KIRAN_CLIP.Skill2, [h1, h2, h3] = c.hits, a = c.at[1], b = c.at[2], e = t - h3, q = cl((t - a) / (b - a)), end = cl((c.len - 2 - t) / 14)
    const s = t - b, T = c.at[8] - b + 6
    ring(g, s, T, 0, -185, 250 + s * 2, .36, CU, back, 0); ring(g, s, T, 0, -145, 235 + s * 2, .36, SI, back, Math.PI)
    if (back) {
      const u = Math.min(t, h3) - a, R = e < 0 ? 165 + 60 * ease(q) : 225 + 210 * ease(cl(e / 9)); clock(g, 0, 0, R, cl((t - a) / 10) * end, u * u * .011, u * u * .001, .3, e < 0 ? .3 : .75, u * .01)
      if (e < 0) aura(g, t, 0, 14, 1.05 + .15 * q, cl((t - a) / 6) * cl((b + 2 - t) / 5)); wave(g, e, 0, 0, 480, 1, .3, 22); wave(g, e - 4, 0, 0, 620, 1, .3, 24); if (e >= 0) crack(g, 60, e, end, 210); return
    }
    if (t > a && t < b) { motes(g, t, 25, -170, 230, q, 26); const m = cl((q - .7) / .15) * cl((1 - q) / .12); beam(g, 28, -172, -.8, 130 * m + 1, 40, CU, .1, m); beam(g, 28, -172, .8, 130 * m + 1, 40, SI, .1, m) }
    dust(g, s, -60); hit(g, t - h1, 235, -170, 220, CU); hit(g, t - h2, -235, -170, 220, SI); hit(g, t - h2, 240, -160, 220, CU, 1); sparks(g, t - h1, 200, -170, 12, 0, CU, 3); sparks(g, t - h2, -200, -170, 12, Math.PI, SI, 8)
    if (e >= 0) { put(g, 62, 0, 0, 1, 1, () => { g.translate(0, -212); spr(g, 'erupt', e / 26, 530, 530, .95, .35) }); beam(g, 62, -10, Math.PI / 2, 120 + 330 * ease(cl(e / 4)), 90, SI, e / 20); glow(g, 62, -20, 300, SI, cl(1 - e / 14)); sparks(g, e, 62, -10, 22, -Math.PI / 2, CU, 41, 1.3); sparks(g, e, 62, -10, 16, -Math.PI / 2, SI, 52, 1.3); shards(g, e, 0, 300, cl(e / 6) * cl((c.len - 4 - t) / 12), 28); flash(g, .4 * cl(1 - e / 3)) }
  }
  // ---------- ไม้ตาย ----------
  function finale(g, t, back) {
    const c = KIRAN_CLIP.Ultimate, [h1, h2, h3, h4, h5] = c.hits, [mx, my] = KIRAN_MOVE(c, t), e = t - h5, LX = 252, cv = Math.max(0, c.len - 3 - t), s = t - 94
    if (back) night(g, 200, -260, cl((t - 8) / 18) * cl((c.len - 20 - t) / 20), t)
    ring(g, s, 20, mx, -185 - my, 255 + s * 3, .36, CU, back, 0); ring(g, s, 20, mx, -145 - my, 240 + s * 3, .36, SI, back, Math.PI)
    if (back) {
      const q = cl((t - 21) / 40), i = cl((t - 21) / 9)
      if (t < 64) { clock(g, 8, -235, 285 * (.7 + .3 * ease(cl((t - 21) / 13))), i, -14 * (1 - q) ** 2, -1.2 * (1 - q) ** 2, 1, .2 + .5 * q); clock(g, 0, 0, 170 + 80 * cl((t - 5) / 40), cl((t - 5) / 10), (t - 5) ** 2 * .006, t * .02, .3, .4, t * .012) } else { shatter(g, t - 64, 8, -235, 285, 34); wave(g, t - 64, 0, 0, 420, 1, .3) }
      aura(g, t, 0, 14, 1.1 + .25 * q, cl((t - 12) / 10) * cl((66 - t) / 5))
      const p = cl((t - 114) / 12), w = -10 * (1 - cl((t - 114) / 20)) ** 2; if (t > 114 && e < 0) clock(g, 205, -400, 370 * (.6 + .4 * ease(p)), p, w, w / 5, 1, .25 + .5 * cl((t - 128) / 6)); wave(g, t - 133, 205, -400, 560, 1, 1, 16)
      const y = (t - 137) / 15; beam(g, 178, -300, 1.28, 330 * ease(cl(y * 2.2)), 120, SI, y); beam(g, 236, -300, 1.28, 330 * ease(cl(y * 2.2)), 120, CU, y)
      if (e >= 0) { shatter(g, e, 205, -400, 370, 46); clock(g, LX, 0, 230 + 300 * ease(cl(e / 9)), cl(e / 3) * cl(cv / 14), 0, 0, .3, .8); crack(g, LX, e, cl(cv / 14), 330); for (let k = 0; k < 3; k++) wave(g, e - k * 4, LX, 0, 480 + k * 190, 1, .3, 24) }
      return
    }
    if (t > 21 && t < 56) { const q = cl((t - 21) / 14), X = t < 35 ? 50 : 100, Y = -408, b = t - 35; motes(g, t, X, Y, 230, q * cl((56 - t) / 8), 28); glow(g, X, Y, 80 + 60 * q, CU, q * cl((56 - t) / 10)); if (b >= 0) { hit(g, b, X, Y, 420, CU); wave(g, b, X, Y, 230, 1, 1, 16); beam(g, X, Y, Math.PI / 2, 60 + 260 * ease(cl(b / 4)), 60, CU, b / 18); beam(g, X, Y, 0, 60 + 170 * ease(cl(b / 4)), 46, SI, b / 18) } }
    for (let k = 0; k < 4; k++) dust(g, t - 63 - k, -140 + k * 75, 1.5)
    speed(g, t - 62, -20, -60, 9, 260, -.1)
    slash(g, t - h1 + 5, mx + 45, -200 - my, 285, 1.3, -1.45, CU, 21); hit(g, t - h1, 390, -210, 330, CU); sparks(g, t - h1, 350, -230, 18, -.9, CU, 1, 1.2)
    slash(g, t - h2 + 5, mx + 35, -205 - my, 280, -1.6, 1.0, SI, 20); hit(g, t - h2, 430, -300, 330, SI, 1); sparks(g, t - h2, 420, -300, 18, .5, SI, 6, 1.2)
    hit(g, t - h3, 440, -330, 300, CU, 2)
    const x = (t - h4 + 1) / 18; beam(g, 390, -345, .72, 110 + 290 * ease(cl(x * 3)), 110, CU, x); beam(g, 390, -345, -.72, 110 + 290 * ease(cl(x * 3)), 110, SI, x); hit(g, t - h4, 390, -345, 520, CU, .5); wave(g, t - h4, 390, -345, 330, .5, 1); sparks(g, t - h4, 385, -345, 24, 0, CU, 9, 1.5); sparks(g, t - h4, 385, -345, 16, 0, SI, 14, 1.5)
    if (t > 120 && t < 139) { const q = cl((t - 120) / 8) * cl((139 - t) / 3); for (const [X, Y, k] of [[mx - 92, -275 - my, SI], [mx + 112, -262 - my, CU]]) { motes(g, t, X, Y, 120, q, 12); glow(g, X, Y, 90, k, q); beam(g, X, Y, Math.PI / 2, 95 * q + 1, 34, k, .1, q); beam(g, X, Y, 0, 70 * q + 1, 28, k, .1, q) } }
    if (e >= 0) {
      glow(g, LX, -60, 520, CU, cl(1 - e / 18)); put(g, LX, 0, 0, 1, 1, () => { g.translate(0, -340); spr(g, 'erupt', e / 32, 850, 850, 1, .4) })
      const p = e / 26, L = 150 + 620 * ease(cl(e / 4)); beam(g, 226, -20, Math.PI / 2, L, 150, SI, p); beam(g, 292, -20, Math.PI / 2, L, 150, CU, p)
      sparks(g, e, LX, -14, 34, -Math.PI / 2, CU, 41, 1.9); sparks(g, e, LX, -14, 26, -Math.PI / 2, SI, 57, 1.8); dust(g, e, 120, 1.8); dust(g, e - 2, 420, 1.8); shards(g, e, LX, 420, cl(e / 6) * cl(cv / 14), 40); flash(g, .7 * cl(1 - e / 5))
    }
  }
  const run = (g, t, A, back) => { load(); (A === 'Ultimate' ? finale : A === 'Skill2' ? veil : A === 'Skill1' ? second : attack)(g, t, back) }
  run.load = load; return run
})()
