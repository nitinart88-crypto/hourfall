// เอฟเฟกต์ของ Veyra: กระจกเวลาบานใหญ่ ฝนเศษแก้ว · run.orb = เศษแก้วลอยข้างกระจกมือ
const VEYRA_FX = (() => {
  const VI = ['160,90,255', '232,214,255'], PK = ['255,80,180', '255,206,238'], TAU = Math.PI * 2
  const { ease, load, spr, put, glow, hit, beam, wave, sparks, dust, clock, aura, motes, crack, night, flash, cl } = makeFX('veyra', VI, PK, { mirror: [420, 620, 1, 1], shard: [200, 200, 4, 4], clock: [500, 500, 1, 1] }, ['slash-c', 'slash-s', 'ring-c', 'ring-s', 'hand'], ['60,20,92', '26,10,52', '9,4,24'])
  const rnd = n => { const h = Math.sin(n * 12.9898) * 43758.5; return h - Math.floor(h) }, smooth = p => p * p * (3 - 2 * p)
  // เศษแก้วหนึ่งชิ้น: z = ความยาว · a = ทิศปลายแหลม (0 = ชี้ลง) · flip = พลิกตัว
  const shard = (g, x, y, z, a, n = 0, A = 1, flip = 1, lit = .3) => { if (A > .02 && z > 1) put(g, x, y, a, flip, 1, () => spr(g, 'shard', ((n % 4 + 4) % 4 + .5) / 4, z, z, A, lit)) }
  // กระจกบานใหญ่: z = ความสูง · turn = มุมหมุนรอบแกนตั้ง
  function mirror(g, x, y, z, turn, A, rot = 0, lit = .12, u = 0) { if (A <= .02) return; const c = Math.cos(turn); put(g, x, y, rot, Math.abs(c) < .06 ? .06 : c, 1, () => { spr(g, 'mirror', 0, z * 420 / 620, z, A, lit); if (u) { const p = (u / 46 % 1 + 1) % 1; g.save(); g.beginPath(); g.ellipse(0, 0, z * .235, z * .35, 0, 0, TAU); g.clip(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= A * .55 * Math.sin(p * Math.PI); g.fillStyle = '#efe2ff'; const w = -z * .7 + p * z * 1.4; g.beginPath(); g.moveTo(w, -z * .4); g.lineTo(w + z * .13, -z * .4); g.lineTo(w - z * .15, z * .4); g.lineTo(w - z * .28, z * .4); g.fill(); g.restore() } }) }
  // กระจกแตก: เศษกระจายแล้วตก
  function smash(g, e, x, y, n, pow, T = 38, sd = 0) { if (e < 0 || e >= T) return; const p = e / T, A = cl((1 - p) * 2.3); for (let i = 0; i < n; i++) { const a = rnd(i + sd) * TAU, v = (90 + 340 * rnd(i * 3 + sd)) * pow; shard(g, x + Math.cos(a) * v * ease(p), y + Math.sin(a) * v * .85 * ease(p) + 380 * p * p - 40 * p, (24 + 52 * rnd(i * 7 + sd)) * (1 - .3 * p), a + e * (.1 + .25 * rnd(i)) * (i % 2 ? 1 : -1), i, A, Math.cos(e * .22 + i), .35) } }
  const erupt = (g, e, x, z, A = 1, T = 26) => put(g, x, 0, 0, 1, 1, () => { g.translate(0, -.4 * z); spr(g, 'erupt', e / T, z, z, A, .3) })
  // เศษแก้วโคจร: front = เฉพาะที่อยู่หน้าตัว
  function orbit(g, t, x, y, R, sq, n, z, A, front) { for (let i = 0; i < n; i++) { const w = t * .06 + i * TAU / n, s = Math.sin(w); if (front === undefined || s > 0 === front) shard(g, x + Math.cos(w) * R, y + s * R * sq + 12 * Math.sin(t * .1 + i * 2), z * (.8 + .2 * s) * (.8 + .4 * rnd(i)), .25 * Math.sin(t * .08 + i), i, A, .55 + .45 * Math.cos(t * .09 + i * 1.7)) } }
  const LT = { Attack: [[97, 312], [75, 318], [-71, 318], [143, 288], [176, 290], [174, 290], [111, 250], [104, 318]], Skill1: [[97, 312], [85, 217], [28, 243], [67, 363], [56, 404], [145, 122], [138, 126], [97, 312]], Skill2: [[97, 312], [75, 312], [82, 312], [45, 273], [26, 265], [48, 305], [45, 303], [100, 310]], Ultimate: [[97, 312], [82, 312], [57, 239], [90, 340], [117, 332], [151, 322], [88, 386], [115, 255], [78, 325], [88, 270], [54, 380], [180, 66], [-48, 245], [88, 285], [62, 305], [76, 305]] }
  const lens = (A, c, t) => { let f = 0; while (f < c.at.length - 1 && t >= c.at[f + 1]) f++; return LT[A][f] }

  function attack(g, t, back) {
    const c = HERO_CLIPS[5].Attack, a = c.at[1], s = c.shot, e = t - s, q = cl((t - a) / (s - a)), end = cl((c.len - 4 - t) / 12), [LX, LY] = lens('Attack', c, t)
    if (back) {
      clock(g, 0, 0, 120 + 70 * ease(q), cl((t - a) / 6) * end, 0, 0, .3, .35, t * .02); aura(g, t, 0, 10, 1.02, .75 * cl((t - a) / 6) * cl((s + 3 - t) / 6))
      const A = cl((t - a) / 8) * cl((s + 14 - t) / 10); for (const k of [-1, 1]) mirror(g, k * (150 + 40 * ease(q)), -300 - 20 * q, 250, k * (.9 - .5 * ease(q)) + (e > 0 ? k * e * .05 : 0), .85 * A, k * .1, .15, t + k * 9); orbit(g, t, 0, -240, 190, .3, 8, 52, q * cl((s + 2 - t) / 4), false); for (let k = 0; k < 2; k++) wave(g, e - k * 4, 0, 0, 260 + k * 130, 1, .3, 18); return
    }
    if (e < 0) { orbit(g, t, 0, -240, 190, .3, 8, 52, q * cl((s + 2 - t) / 4), true); if (q > 0) { motes(g, t, LX, -LY, 150, q, 16); glow(g, LX, -LY, 70 + 60 * q, VI, q) } }
    else {
      const X = 262, Y = -272, A = cl(e / 3) * cl((22 - e) / 8); glow(g, X, Y, 260, VI, cl(1 - e / 18)); mirror(g, X, Y, 330 * (.6 + .4 * ease(cl(e / 5))), .95 - .25 * cl(e / 8), A, 0, .25, e * 2 + 6); hit(g, e, X + 20, Y, 340, PK); wave(g, e, X + 30, Y, 190, .4, 1, 16); smash(g, e, X + 40, Y, 14, .8, 30, 3); sparks(g, e, X, Y, 18, 0, VI, 4, 1.2); dust(g, e, -120, 1)
    }
  }
  function rain(g, t, back) { // ฝนเศษแก้ว: กระจกยักษ์เปิดด้านหลัง ชูกระจกมือเรียกเศษแก้วขึ้นฟ้า แล้วฟาดลง
    const c = HERO_CLIPS[5].Skill1, T = c.at, a = T[1], b = T[3], s = c.shot, e = t - s, q = cl((t - a) / (s - a)), end = cl((c.len - 4 - t) / 14), [LX, LY] = lens('Skill1', c, t)
    if (back) {
      clock(g, 0, 0, 150 + 90 * ease(q) + 60 * ease(cl(e / 8)), cl((t - a) / 8) * end, 0, 0, .3, .3 + .4 * q, t * .014); aura(g, t, 0, 12, 1.05 + .2 * q, cl((t - a) / 6) * cl((s + 2 - t) / 5))
      const r = ease(cl((t - T[2]) / 16)), A = cl((t - T[2]) / 6) * cl((s + 5 - t) / 5); glow(g, 0, -330, 420 * r, VI, .6 * A); mirror(g, 0, -120 - 215 * r, 640 * (.55 + .45 * r), (1 - r) * 1.5, A, 0, .15 + .35 * cl((t - T[4]) / 10), t)
      for (const k of [-1, 1]) mirror(g, k * 265 * r, -330, 330 * r, k * .75, .9 * A * cl((t - T[3]) / 8), k * .12, .2, t + k * 13)
      if (e >= 0) { smash(g, e, 0, -340, 26, 1.1, 36, 9); for (let k = 0; k < 3; k++) wave(g, e - k * 4, 0, 0, 380 + k * 170, 1, .3, 24) } return
    }
    if (t < s) { if (t > a) { motes(g, t, LX, -LY, 180, q, 20); glow(g, LX, -LY, 70 + 90 * q, VI, .5 + .5 * q) } const w = cl((t - T[2]) / 10); orbit(g, t * 1.3, 0, -230 - 110 * cl((t - b) / 14), 210, .3, 10, 58, w * cl((T[4] + 4 - t) / 6), true) }
    if (t > T[4] && e < 0) for (let i = 0; i < 14; i++) { const p = cl((t - T[4] - rnd(i) * 5) / 9); if (p > 0 && p < 1) { const x = (rnd(i + 3) - .5) * 420, y = -200 - 760 * p * p - 120 * rnd(i + 5); shard(g, x, y, 56 + 34 * rnd(i), Math.PI, i, cl(p * 5) * cl((1 - p) * 4)) } } // เศษแก้วพุ่งขึ้นฟ้า
    if (e >= 0) { const X = 145, Y = -122; flash(g, .28 * cl(1 - e / 4)); hit(g, e, X, Y, 380, VI); hit(g, e - 2, X, Y, 260, PK, 1); wave(g, e, X + 40, Y, 200, .4, 1, 16); smash(g, e, X + 20, Y, 12, .8, 30, 21); sparks(g, e, X, Y, 24, -.2, PK, 9, 1.4); dust(g, e, -130, 1.5) }
  }
  function guard(g, t, back) { // กระจกลวง: วาดวงรอบกระจก ดึงกระจกบานใหญ่ออกมา แล้วผลักไปคุ้มครองเพื่อน
    const c = HERO_CLIPS[5].Skill2, T = c.at, a = T[1], m = T[5], e = t - m, q = cl((t - a) / (m - a)), end = cl((c.len - 6 - t) / 16), out = ease(cl(e / 12)), [LX, LY] = lens('Skill2', c, t)
    const p = cl((t - T[3]) / 20), k = smooth(p), x = LX + (215 - LX) * k + 260 * out, y = -LY + (LY - 250) * k, z = 60 + 340 * k + 70 * out, A = cl((t - T[3]) / 5) * cl((20 - e) / 10), turn = (1 - k) * TAU + .7 - .35 * out
    if (back) {
      clock(g, 0, 0, 150 + 90 * ease(q) + 60 * out, cl((t - a) / 10) * end, 0, 0, .3, .3 + .35 * q, -t * .014); aura(g, t, 0, 12, 1.05, cl((t - a) / 8) * cl((m + 8 - t) / 8)); glow(g, 0, -240, 380, VI, .45 * q * end); orbit(g, t, 0, -235, 200 + 200 * out, .3, 8, 50, cl((t - a) / 10) * cl((24 - e) / 12), false)
      for (const w of [-1, 1]) mirror(g, w * (175 + 60 * out), -330, 300 * ease(cl((t - T[4]) / 12)), w * .8, .8 * cl((t - T[4]) / 6) * end, w * .1, .15, t + w * 9); for (let i = 0; i < 3; i++) wave(g, e - i * 6, 0, 0, 420 + i * 140, 1, .3, 26); return
    }
    orbit(g, t, 0, -235, 200 + 200 * out, .3, 8, 50, cl((t - a) / 10) * cl((24 - e) / 12), true)
    if (t > a && t < T[3] + 6) { glow(g, LX, -LY, 80 + 40 * q, VI, 1); motes(g, t, LX, -LY, 150, q, 16)
      const w = cl((t - T[2]) / 14); if (w > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (const [lw, col, al] of [[16, VI[0], .35], [6, PK[1], .9], [2.5, '255,255,255', 1]]) { g.strokeStyle = `rgba(${col},${al * cl((T[3] + 6 - t) / 6)})`; g.lineWidth = lw; g.beginPath(); g.ellipse(LX, -LY, 62, 78, 0, -Math.PI / 2, -Math.PI / 2 + TAU * w); g.stroke() } g.restore() } }
    if (A > 0) { glow(g, x, y, z * .7, VI, .8 * A); mirror(g, x, y, z, turn, A, 0, .2 + .3 * cl(1 - Math.abs(e) / 6), t) }
    if (e >= 0) { flash(g, .22 * cl(1 - e / 4)); hit(g, e, 225, -255, 380, VI); hit(g, e - 2, 225, -255, 260, PK, 1); wave(g, e, 250, -255, 250, .45, 1, 18); sparks(g, e, 200, -255, 24, 0, PK, 8, 1.3); smash(g, e, 230, -255, 10, .8, 28, 13) }
  }
  // ไม้ตาย: เปิดโลกกระจก → กระจกเจ็ดบานล้อมหลัง → ลอยขึ้นปล่อยกระจกไปขังศัตรู → กำหมัดให้แตกพร้อมกัน
  function world(g, t, back) {
    const c = HERO_CLIPS[5].Ultimate, T = c.at, [mx, my] = KIRAN_MOVE(c, t), s = c.shot, e = t - s, end = cl((c.len - 6 - t) / 18), a = T[1], q = cl((t - a) / (T[4] - a)), up = t - T[8], [lx, ly] = lens('Ultimate', c, t), LX = mx + lx, LY = -my - ly, cx = mx * .8, cy = -330 - my * .8
    if (back) {
      night(g, 40, -360, cl((t - 6) / 18) * cl((c.len - 10 - t) / 20), t)
      clock(g, 0, 0, 170 + 140 * ease(q) + 90 * ease(cl(e / 10)), cl((t - a) / 10) * end, 0, 0, .3, .3 + .4 * q, t * .014); aura(g, t, mx, 14 - my, 1.05 + .25 * q, cl((t - a) / 8) * cl((s - t) / 8))
      for (const [w, R] of [[T[4], 600], [T[6], 520], [T[8], 460]]) wave(g, t - w, 0, 0, R, 1, .3, 24)
      const G = ease(cl((t - T[3]) / 22)), A = cl((t - T[3]) / 6) * cl((4 - e) / 5) // บานกลางยักษ์
      if (A > 0) {
        glow(g, cx, cy, 620 * G, VI, .6 * A)
        for (let i = 0; i < 6; i++) { const z = ease(cl((t - T[4] - i * 3) / 14)); if (z <= 0) continue; const w = -Math.PI / 2 + (i < 3 ? i - 3 : i - 2) * .52 + .05 * Math.sin(t * .04 + i), R = 455 * z, zz = (i === 2 || i === 3 ? 390 : i === 1 || i === 4 ? 340 : 280) * (.5 + .5 * z); mirror(g, cx + Math.cos(w) * R, cy + 40 + Math.sin(w) * R * .82, zz, (1 - z) * 4 + .35 * Math.sin(t * .05 + i), .95 * A, (w + Math.PI / 2) * .55, .12 + .3 * cl(1 - Math.abs(t - T[6] - i * 2) / 5), t + i * 8) }
        mirror(g, cx, cy, 720 * (.4 + .6 * G), (1 - G) * 2, A, 0, .12 + .3 * cl((t - T[9]) / 14), t)
      }
      orbit(g, t, mx, -240 - my, 260, .3, 12, 60, cl((t - a) / 10) * cl((s - t) / 5), false)
      if (e >= 0) { glow(g, cx, cy, 700, VI, cl(1 - e / 14)); smash(g, e, cx, cy, 46, 1.7, 44, 3); smash(g, e - 2, cx - 330, cy, 16, 1.1, 40, 60); smash(g, e - 2, cx + 330, cy, 16, 1.1, 40, 90); for (let k = 0; k < 3; k++) wave(g, e - k * 5, mx, 0, 460 + k * 170, 1, .3, 24) }
      return
    }
    orbit(g, t, mx, -240 - my, 260, .3, 12, 60, cl((t - a) / 10) * cl((s - t) / 5), true)
    if (t > a && e < 0) { const k = cl((t - T[3]) / 12); glow(g, LX, LY, 80 + 80 * k, VI, .7 + .3 * k); motes(g, t, LX, LY, 200 + 100 * k, q, 24) }
    if (t >= T[3] && t < T[4]) { glow(g, 22, -345, 46, PK, cl((t - T[3]) / 4)); beam(g, 22, -345, 0, 52, 11, PK, .1, cl((t - T[3]) / 4) * cl((T[4] - t) / 3)) } // ตาเรืองแสง
    const o = t - T[4]; if (o >= 0 && o < 22) { flash(g, .2 * cl(1 - o / 4)); hit(g, o, 117, -332, 360, PK); wave(g, o, 0, -260, 420, 1, 1, 18); sparks(g, o, 0, -260, 24, -Math.PI / 2, VI, 5, 1.5) }
    dust(g, up, -30, 1.3); const n = t - T[10] - 3; if (n >= 0 && n < 20) { hit(g, n, LX, LY, 340, VI); wave(g, n, LX, LY, 260, 1, 1, 16) }
    if (e >= 0) { const X = mx + 150, Y = -my - 283; flash(g, .5 * cl(1 - e / 5)); hit(g, e, X, Y, 480, PK); hit(g, e - 2, X, Y, 340, VI, 1); wave(g, e, X + 20, Y, 240, .45, 1, 16); wave(g, e - 4, X + 90, Y, 320, .45, 1, 18); smash(g, e, X + 30, Y, 18, 1.1, 34, 25); sparks(g, e, X, Y, 30, 0, PK, 21, 1.8) }
  }
  const run = (g, t, A, back) => { load(); (A === 'Attack' ? attack : A === 'Skill2' ? guard : A === 'Ultimate' ? world : rain)(g, t, back) }
  run.load = load; run.area = true; run.nova = true
  run.orb = (g, p, t, A) => { load(); const h = A === 'Hit' ? Math.sin(Math.PI * cl(t / 36)) : 0, D = A === 'Death'
    if (D) { for (let i = 0; i < 3; i++) { const u = cl((t - 3 - i * 4) / 15), f = -20 - (u >= 1 ? 16 * Math.abs(Math.sin(Math.PI * cl((t - 18 - i * 4) / 9))) * (t < 27 + i * 4) : 0), y = u < 1 ? -345 + 44 * i + (325 - 44 * i) * u * u : f; shard(g, 172 + 26 * i + 34 * u, y, 56 - 6 * i, u < 1 ? u * 4 : 1.5 + i, i, .95 * cl((58 - t) / 14)); if (u >= 1) sparks(g, t - 18 - i * 4, 206 + 26 * i, -14, 6, -Math.PI / 2, VI, i, .5) } return }
    if (h) { for (let i = 0; i < 3; i++) shard(g, 168 + 12 * i + (70 + 40 * i) * h, -345 + 44 * i - (30 - 40 * i) * h, 56 - 6 * i, -.35 + 5 * h * (i % 2 ? -1 : 1), i, .95); return }
    for (let i = 0; i < 3; i++) shard(g, 158 + 13 * i + 5 * Math.sin(t * .04 + i * 2), -352 + 50 * i + 7 * Math.sin(t * .055 + i * 1.8), 56 - 6 * i, -.35 + .18 * Math.sin(t * .05 + i), i, .95, .75 + .25 * Math.cos(t * .06 + i * 2)) }
  run.fly = (g, o, p) => { // ห่าเศษแก้วพุ่ง
    const x = o.x0 + (o.x1 - o.x0) * p, y = o.y0 + (o.y1 - o.y0) * p, w = Math.atan2(o.y1 - o.y0, o.x1 - o.x0); g.save(); g.translate(x, y); g.rotate(w); g.scale(.5, .5); glow(g, 0, 0, 140, VI, .9); put(g, -120, 0, 0, 1, 1, () => spr(g, 'lance', .2, 400 * (.5 + .5 * cl(p * 3)), 170, .8, .4))
    for (let i = 0; i < 9; i++) shard(g, 26 - i * 24, Math.sin(p * 14 + i * 2.1) * (10 + i * 5), i ? 62 - i * 3 : 104, -Math.PI / 2, i, 1, i ? .6 + .4 * Math.cos(p * 20 + i) : 1); g.restore()
  }
  run.land = (g, o, e) => {
    const T = o.kind === 'nova' ? 92 : o.kind === 'storm' ? 74 : o.kind === 'heal' ? 78 : 30; if (e >= T) return false; const z = o.big ? 1.5 : 1; g.save(); g.translate(o.x1, o.y1); g.scale(.5 * z, .5 * z)
    if (o.kind === 'nova') { // ห้องกระจก: หกบานล้อมศัตรู แสงสะท้อนไปมา บีบเข้า แล้วแตกเป็นผลึกแหลม
      const A = cl(e / 6) * cl((T - e) / 16), b = e - 38, sq = smooth(cl((e - 27) / 11)), R = 265 - 150 * sq, spin = e * .05 + 1.6 * sq
      const room = front => { if (b >= 0) return; for (let i = 0; i < 6; i++) { const w = spin + i * TAU / 6, sn = Math.sin(w); if (sn > 0 !== front) continue; const p = cl((e - i * 1.4) / 9), d = p * p, x = Math.cos(w) * R, y = -165 + sn * R * .3 - 760 * (1 - d); mirror(g, x, y, 330 * (1 + .12 * sn), Math.cos(w) * 1.05, cl(p * 5) * (front ? .8 : 1), 0, .12 + .5 * cl(1 - Math.abs((e - 14) % 12 - i * 2) / 2) * (e > 13), e + i * 7) } }
      clock(g, 0, 0, 215 * (.6 + .4 * ease(cl(e / 9))), A, 0, 0, .3, .6, e * .06); glow(g, 0, -150, 360, VI, .6 * A); room(false)
      if (e > 13 && b < 2) { const k = Math.floor((e - 13) / 3), u = ((e - 13) % 3) / 3; for (let j = 0; j < 3; j++) { const w = rnd(k * 3 + j) * TAU; beam(g, 0, -150 + 60 * (rnd(k + j * 5) - .5), w, 300 - 130 * sq, 46, j % 2 ? PK : VI, .08 + u * .3, .95) } hit(g, u * 8, 60 * (rnd(k) - .5), -150 + 70 * (rnd(k + 3) - .5), 230, k % 2 ? PK : VI, k) }
      room(true); if (e > 8 && e < 24) wave(g, e - 9, 0, 0, 340, 1, .3, 15)
      if (b >= 0) { // ผลึกแทงขึ้นจากพื้น
        flash(g, .34 * cl(1 - b / 4)); crack(g, 0, b, cl((T - e) / 14), 260); for (let i = 0; i < 3; i++) wave(g, b - i * 5, 0, 0, 440 + i * 130, 1, .3, 24); erupt(g, b, -140, 360); erupt(g, b - 2, 150, 360)
        const up = ease(cl(b / 7)), F = cl((30 - b) / 8); for (const [x, h, w, n] of [[-170, 300, -.42, 1], [170, 320, .42, 2], [-95, 410, -.2, 3], [100, 400, .22, 0], [0, 560, .02, 0]]) shard(g, x + Math.sin(w) * h * .42 * up, -h * .44 * up + 26, h * up, Math.PI + w, n, F, .8, .35)
        hit(g, b, 0, -170, 660, VI); hit(g, b - 2, 0, -170, 480, PK, 1); smash(g, b, 0, -190, 44, 1.35, 42, 7); smash(g, b - 24, 0, -200, 26, .9, 26, 70); sparks(g, b, 0, -160, 34, -Math.PI / 2, PK, 31, 1.9)
      }
    } else if (o.kind === 'storm') { // กระจกเปิดบนฟ้า เศษแก้วตกใส่ แล้วชิ้นยักษ์ปักลงแตก
      const A = cl(e / 6) * cl((T - e) / 14), b = e - 40; clock(g, 0, 0, 170 * (.6 + .4 * ease(cl(e / 9))), A * .95, 0, 0, .3, .45, e * .05); glow(g, 0, -90, 230, VI, .5 * A)
      const M = cl(e / 5) * cl((44 - e) / 8); glow(g, 0, -640, 260, VI, .7 * M); clock(g, 0, -640, 190 * ease(cl(e / 9)), M, 0, 0, .34, .5, -e * .06)
      for (let i = 0; i < 20; i++) { const d = 3 + i * 1.45, p = (e - d) / 8, x = (rnd(i + 2) - .5) * 300, y1 = -14 - 90 * rnd(i + 7); if (p > 0 && p < 1) { const q = p * p, y = -640 + (640 + y1) * q; put(g, x + 34 * (1 - q), y - 70, .06, .5, 1, () => spr(g, 'beam-c', .1, 60, 200, .5, .3)); shard(g, x + 34 * (1 - q), y, 74 + 40 * rnd(i), .06, i, cl(p * 5)) } const u = e - d - 8; if (u >= 0 && u < 14) { hit(g, u, x, y1, 170, i % 3 ? VI : PK, i); smash(g, u, x, y1, 4, .4, 15, i * 5) } }
      const p = cl((e - 29) / 11); if (p > 0 && b < 0) { const q = p * p; shard(g, 0, -760 + 590 * q, 420, 0, 0, cl(p * 5), 1, .4) }
      if (b >= 0) { flash(g, .2 * cl(1 - b / 3)); shard(g, 0, -170, 420, 0, 0, cl(1 - b / 5)); hit(g, b, 0, -120, 480, VI); hit(g, b - 2, 0, -120, 340, PK, 1); erupt(g, b, 0, 460); wave(g, b, 0, 0, 380, 1, .3, 20); wave(g, b - 5, 0, 0, 460, 1, .3, 22); smash(g, b, 0, -150, 26, 1, 34, 31); sparks(g, b, 0, -120, 26, -Math.PI / 2, PK, 5, 1.4); crack(g, 0, b, cl((T - e) / 12), 170) }
    } else if (o.kind === 'heal') { // กระจกลวง: บานกระจกหมุนรอบแล้วตั้งกันด้านหน้า
      const A = cl(e / 8) * cl((T - e) / 18), r = smooth(cl(e / 34)); clock(g, 0, 0, 130 + 34 * ease(cl(e / 12)), A, 0, 0, .3, .5, e * .03); aura(g, e, 0, 10, .85, .35 * A); wave(g, e, 0, 0, 240, 1, .3); wave(g, e - 34, 118, -120, 170, .5, 1, 18); orbit(g, e * 1.3, 0, -120, 140, .3, 6, 40, A)
      const w = -Math.PI * 1.5 + r * Math.PI * 1.5, x = Math.cos(w) * 118 * (r < 1 ? 1 : 1); glow(g, x, -125, 150, VI, .6 * A); mirror(g, x, -128, 290, .62 + (1 - r) * TAU, .92 * A, 0, .15 + .4 * cl(1 - Math.abs(e - 36) / 8), e); if (e >= 34) hit(g, e - 34, 118, -128, 260, PK)
    } else { hit(g, e, 0, 0, 330, VI, o.n); hit(g, e - 2, 0, 0, 230, PK, 1); wave(g, e, 0, 0, 160, .5, 1, 14); smash(g, e, 0, 0, 16, .75, 30, 3 + o.n * 7); sparks(g, e, 0, 0, 16, 0, VI, 3 + o.n, 1.1) }
    g.restore(); return true
  }
  return run
})()
