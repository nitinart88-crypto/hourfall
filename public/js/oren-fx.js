// เอฟเฟกต์ของ Oren: กระเรียนกระดาษฟ้า ยันต์ดาวเข็มทิศ วงผนึกทอง · run.orb = กระเรียนลอยเหนือฝ่ามือ
const OREN_FX = (() => {
  const CY = ['40,150,255', '200,240,255'], GO = ['255,176,40', '255,236,170'], TAU = Math.PI * 2
  const { ease, load, spr, put, glow, slash, hit, wave, sparks, dust, clock, aura, motes, crack, night, flash, cl } = makeFX('oren', CY, GO, { fly: [341, 362, 8, 4], card: [130, 230, 1, 1], clock: [500, 500, 1, 1] }, ['ring-c', 'ring-s', 'hand', 'beam-c', 'beam-s'], ['16,40,92', '8,18,52', '3,7,24'])
  const rnd = n => { const h = Math.sin(n * 12.9898) * 43758.5; return h - Math.floor(h) }, smooth = p => p * p * (3 - 2 * p), lerp = (a, b, p) => a.map((v, i) => v + (b[i] - v) * p), DIVE = .59
  // กระเรียน: จุดยึด = กลางตัว · f = ภาพ 0-7 (-1 = กระพือปีก) · ภาพ 5 = พุ่ง หัวเอียงลง DIVE
  function crane(g, x, y, z, f, t, A = 1, rot = 0, face = 1, lit = .1) { if (A <= .02 || z < 2) return; if (f < 0) f = Math.floor(((t % 20) + 20) % 20 / 5); const k = z / 341; put(g, x, y, rot, face, 1, () => { g.translate(-15.5 * k, 4 * k); spr(g, 'fly', (f + .5) / 8, z, z * 362 / 341, A, lit) }) }
  const dart = (g, x, y, z, w, A = 1, lit = .15) => crane(g, x, y, z, 5, 0, A, w - DIVE, 1, lit) // พุ่งไปทางมุม w
  // ยันต์: z = ความสูง · flip = พลิกตัว
  const card = (g, x, y, z, a, A = 1, flip = 1, lit = .1) => { if (A > .02 && z > 1) put(g, x, y, a, Math.abs(flip) < .08 ? .08 : flip, 1, () => spr(g, 'card', 0, z * 130 / 230, z, A, lit)) }
  // ยันต์ปลิวกระจายแล้วร่อนลง
  function flutter(g, e, x, y, n, pow, sd = 0, T = 46, z = 52) { if (e < 0 || e >= T) return; const p = e / T; for (let i = 0; i < n; i++) { const a = (i + .5) / n * TAU + rnd(i + sd), v = (120 + 190 * rnd(i * 3 + sd)) * pow * ease(cl(p * 1.6)); card(g, x + Math.cos(a) * v + 22 * Math.sin(e * .16 + i), y + Math.sin(a) * v * .8 + 150 * p * p, z * (.7 + .5 * rnd(i * 5)), a + e * .05 * (i % 2 ? 1 : -1), cl((1 - p) * 2.4), Math.cos(e * .2 + i * 1.7)) } }
  // วงผนึกดาว
  const seal = (g, x, y, R, sq, A, turn, sy = 1) => { if (A <= 0) return; g.save(); g.translate(x, y); g.scale(sq, 1); clock(g, 0, 0, R, A, 0, 0, sy, .4, turn); g.restore() }
  function star(g, e, x, y, z, c, T = 16) { // ประกายดาวแปดแฉก
    const p = e / T; if (p < 0 || p >= 1) return; const R = z * (.35 + .65 * ease(p)), A = cl((1 - p) * 1.6); g.save(); g.translate(x, y); g.rotate(p * .5); g.globalCompositeOperation = 'lighter'; for (const [r, q, o, k] of [[R, .10, 0, c[0]], [R * .62, .13, TAU / 8, c[0]], [R * .8, .045, 0, '255,255,255']]) { g.fillStyle = `rgba(${k},${A})`; g.beginPath(); for (let i = 0; i < 8; i++) { const a = o + i * TAU / 8, d = i % 2 ? r * q : r; g.lineTo(Math.cos(a) * d, Math.sin(a) * d) } g.fill() } g.restore()
  }
  const erupt = (g, e, x, z, A = 1, T = 26) => put(g, x, 0, 0, 1, 1, () => { g.translate(0, -.4 * z); spr(g, 'erupt', e / T, z, z, A, .3) })
  const Z = 98, HOME = [118, -296], BOOK = [-62, -262]
  const back2 = (g, t, c, from) => { const b = cl((t - from) / (c.len - from - 2)); if (b <= 0) return; const [x, y] = lerp([330, -500], HOME, smooth(b)); crane(g, x + 20 * Math.sin(b * 8), y, Z, -1, t * 1.3, cl(b * 5), 0, b < .8 ? -1 : 1) }

  const HAND = { Attack: [[112, -252], [42, -248], [-68, -268], [150, -246], [206, -250], [206, -250], [110, -204], [126, -258]], Skill1: [[118, -254], [44, -236], [70, -262], [82, -376], [96, -398], [190, -94], [186, -100], [126, -258]], Skill2: [[126, -254], [50, -308], [150, -314], [125, -134], [172, -268], [160, -262], [92, -242], [126, -254]] }
  const at = (c, t) => { let f = 0; while (f < c.at.length - 1 && t >= c.at[f + 1]) f++; return f }
  function attack(g, t, back) {
    const c = HERO_CLIPS[2].Attack, a = c.at[1], s = c.shot, e = t - s, q = cl((t - a) / (s - a)), end = cl((c.len - 4 - t) / 12), [HX, HY] = HAND.Attack[at(c, t)]
    // ยันต์ 6 ใบปลิวจากหนังสือ วนรอบตัว แล้วเรียงเป็นวงหน้าฝ่ามือ
    const cards = front => { if (t < a || e > 12) return; for (let k = 0; k < 6; k++) { const z = cl((t - a - k * 1.7) / 7); if (z <= 0) continue; const w = 2.4 + k * TAU / 6 + (t - a) * .16, sn = Math.sin(w), j = smooth(cl((t - s + 8) / 8)); if ((j > .5 ? true : sn > 0) !== front) continue; const v = k * TAU / 6 + t * .12, O = lerp(BOOK, [Math.cos(w) * 175, -232 + sn * 50], smooth(z)), [x, y] = lerp(O, [250 + Math.cos(v) * 34, -252 + Math.sin(v) * 112], j); card(g, x, y, 78 * (.5 + .5 * z), j * 0 + .2 * Math.sin(t * .1 + k) * (1 - j), z * cl((12 - e) / 8), (1 - j) * Math.cos(t * .13 + k) + j * .55, .15) } }
    if (back) {
      clock(g, 0, 0, 120 + 70 * ease(q), cl((t - a) / 6) * end, 0, 0, .3, .32, t * .02); aura(g, t, 0, 10, 1, .7 * cl((t - a) / 6) * cl((s + 3 - t) / 6)); if (t > a) glow(g, BOOK[0], BOOK[1], 120, GO, .8 * cl((t - a) / 5) * cl((s + 4 - t) / 6)); cards(false); for (let k = 0; k < 2; k++) wave(g, e - k * 4, 0, 0, 250 + k * 130, 1, .3, 18); return
    }
    if (e < 0) {
      const w = smooth(q), th = .1 - w * (TAU + .1), [x, y] = q <= 0 ? HOME : lerp(HOME, [Math.cos(th) * 170 + 14 * w, -462 + Math.sin(th) * -44 + 176 * smooth(cl((q - .72) / .28))], cl(q * 6)); if (q > 0) { motes(g, t, HX, HY, 130, q, 14); glow(g, HX, HY, 44 + 50 * q, CY, q); glow(g, x, y, 90, CY, .5 * q) }
      crane(g, x, y, Z * (1 + .35 * w), t > s - 5 ? 4 : -1, t * 1.6, 1, 0, q <= 0 || Math.sin(th) < 0 || t > s - 7 ? 1 : -1); cards(true)
    } else {
      const X = 250, Y = -252, A = cl(e / 2) * cl((20 - e) / 9); glow(g, X, Y, 150, CY, .8 * cl(1 - e / 12)); seal(g, X, Y, 128 * (.7 + .3 * ease(cl(e / 5))), .36, A, e * .06); cards(true); hit(g, e, X, Y, 260, CY); star(g, e, X + 10, Y, 210, GO); wave(g, e, X + 24, Y, 140, .4, 1, 15); sparks(g, e, X, Y, 16, 0, GO, 4, 1.1); flutter(g, e - 6, X, Y, 6, .6, 5, 34, 44); dust(g, e, -130, 1); back2(g, t, c, s + 16)
    }
  }
  // ฝนกระดาษ: หน้าหนังสือพับเป็นกระเรียนบินขึ้นฟ้า วงผนึกเปิด แล้วกดฝ่ามือสั่งฝูงถล่ม
  function rain(g, t, back) {
    const c = HERO_CLIPS[2].Skill1, T = c.at, a = T[1], s = c.shot, e = t - s, q = cl((t - a) / (s - a)), end = cl((c.len - 4 - t) / 14), sky = cl((t - T[3]) / 12), f = at(c, t), [HX, HY] = HAND.Skill1[f], SKY = [70, -650]
    const fold = front => { for (let k = 0; k < 16; k++) { const p = (t - a - 4 - k * 1.9) / 26; if (p <= 0 || p >= 1 || e >= 0 || k % 2 === +front) continue; const B = t < T[3] ? [30, -200] : [0, -190], w = k * 2.2 + p * 5, R = 40 + 150 * Math.sin(p * Math.PI), y = B[1] + (SKY[1] - B[1]) * p, x = B[0] + (SKY[0] - B[0]) * p + Math.cos(w) * R; if (p < .28) card(g, x, y, 46, w, cl(p * 9), Math.cos(t * .3 + k)); else crane(g, x, y, 62 + 26 * rnd(k), p < .34 ? 4 : -1, t * 2 + k * 3, cl((1 - p) * 5), -.25, Math.sin(w) < 0 ? 1 : -1, .2) } }
    if (back) {
      clock(g, 0, 0, 150 + 90 * ease(q) + 50 * ease(cl(e / 8)), cl((t - a) / 8) * end, 0, 0, .3, .3 + .3 * q, t * .014); aura(g, t, 0, 12, 1.05 + .15 * q, cl((t - a) / 6) * cl((s + 2 - t) / 5))
      const A = sky * cl((16 - e) / 12); glow(g, SKY[0], SKY[1], 420 * ease(sky), CY, .6 * A); seal(g, SKY[0], SKY[1], 270 * ease(sky), 1, A, -t * .02, .42); fold(false)
      if (t > T[4] && e < 0) { const p = cl((t - T[4]) / 10); crane(g, SKY[0], SKY[1] - 10, 520 * smooth(p), -1, t * .8, p, 0, 1, .2) }
      for (let k = 0; k < 3; k++) wave(g, e - k * 5, 0, 0, 340 + k * 160, 1, .3, 24); return
    }
    if (t < T[2]) { const p = smooth(cl((t - a) / 14)), [x, y] = lerp(HOME, [120, -470], p); crane(g, x, y, Z, -1, t * 1.4) } else if (e < 0) { const p = cl((t - T[2]) / 16), [x, y] = lerp([120, -470], SKY, smooth(p)); crane(g, x, y, Z, -1, t * 1.8, cl((1 - p) * 5)) }
    if (t > a && t < T[3]) { glow(g, 30, -195, 130, GO, cl((t - a) / 6)); motes(g, t, 30, -200, 170, cl((t - a) / 8), 14) } fold(true)
    if (t >= T[3] && e < 0) { const p = cl((t - T[3]) / 8); glow(g, HX, HY, 60 + 50 * p, CY, p); motes(g, t, HX, HY, 170, p, 18); star(g, t - T[4], HX, HY, 190, GO) }
    if (e >= 0) {
      const X = 200, Y = -60; flash(g, .2 * cl(1 - e / 4)); glow(g, X, Y, 170, CY, .8 * cl(1 - e / 12)); hit(g, e, X, Y, 320, CY); star(g, e, X, Y - 10, 260, GO); wave(g, e, X, 0, 260, 1, .3, 20); erupt(g, e, X + 20, 300); sparks(g, e, X, Y, 22, -Math.PI / 2, GO, 7, 1.4); flutter(g, e, X, Y - 20, 8, .9, 3, 40, 50); dust(g, e, 60, 1.6)
      for (let k = 0; k < 13; k++) { const p = (e - k * 1.1) / 17, z = k ? 90 + 60 * rnd(k) : 380; if (p <= 0 || p >= 1) continue; const x0 = SKY[0] + (rnd(k) - .5) * 330, y0 = SKY[1] - 40 + 90 * rnd(k + 2), x = x0 + 820 * p ** 1.3, y = y0 + 470 * p ** 1.3; g.save(); g.translate(x, y); g.rotate(.52); spr(g, 'lance', .2, z * 1.9, z * .7, .55 * cl((1 - p) * 4), .3); g.restore(); dart(g, x, y, z, .52, cl(p * 8) * cl((1 - p) * 4)) }
      back2(g, t, c, s + 24)
    }
  }
  // โซ่ทองจากจุดหนึ่งไปอีกจุด · p = ความยาวที่ยืดออก
  function chain(g, x0, y0, x1, y1, p, A) { if (p <= 0 || A <= 0) return; const X = x0 + (x1 - x0) * p, Y = y0 + (y1 - y0) * p; g.save(); g.globalAlpha *= A; g.lineCap = 'round'; for (const [w, c, d] of [[15, '#1a1408', [13, 15]], [9, '#f0ac2c', [13, 15]], [3.4, '#fff3c4', [13, 15]], [6, '#1a1408', [1, 27]], [3.4, '#d08c1c', [1, 27]]]) { g.lineWidth = w; g.strokeStyle = c; g.setLineDash(d); g.lineDashOffset = d[0] === 1 ? -20 : 0; g.beginPath(); g.moveTo(x0, y0); g.lineTo(X, Y); g.stroke() } g.restore() }
  // เส้นหมึกแสง: วาดตามรายการจุด หางเรียว
  function ink(g, P, w, A) { if (P.length < 2 || A <= 0) return; g.save(); g.lineCap = g.lineJoin = 'round'; for (const [k, c, a] of [[2.4, CY[0], .3], [1, GO[0], .95], [.42, '255,253,240', 1]]) for (let i = 1; i < P.length; i++) { g.strokeStyle = `rgba(${c},${a * A})`; g.lineWidth = w * k * (.25 + .75 * i / P.length); g.beginPath(); g.moveTo(...P[i - 1]); g.lineTo(...P[i]); g.stroke() } g.restore() }
  // อักษรผนึก: สองนิ้วเขียนวงผนึกกลางอากาศ แล้วประทับด้วยฝ่ามือ
  function write(g, t, back) {
    const c = HERO_CLIPS[2].Skill2, T = c.at, a = T[1], w0 = T[2], s = c.shot, e = t - s, q = cl((t - a) / (s - a)), end = cl((c.len - 4 - t) / 12), f = at(c, t), [HX, HY] = HAND.Skill2[f], X = 262, Y = -256, R = 122, SQ = .5
    if (back) {
      clock(g, 0, 0, 135 + 80 * ease(q), cl((t - a) / 8) * end, 0, 0, .3, .3 + .3 * q, t * .015); aura(g, t, 0, 10, 1, .75 * cl((t - a) / 8) * cl((s + 3 - t) / 6)); glow(g, 60, -240, 270, CY, .4 * q * end)
      for (let k = 0; k < 6; k++) { const z = cl((t - a - 2 * k) / 8) * cl((s + 18 - t) / 10), w = k * TAU / 6 + t * .05; card(g, Math.cos(w) * 205, -250 + Math.sin(w) * 60, 78, .1 * Math.sin(t * .1 + k), z, .3 + .7 * Math.abs(Math.cos(w * .5)), .15) } for (let k = 0; k < 2; k++) wave(g, e - k * 5, 0, 0, 280 + k * 140, 1, .3, 20); return
    }
    { const up = smooth(cl((t - a) / 12)), b = smooth(cl((t - T[6]) / 14)), [x, y] = lerp(lerp(HOME, [10 + 30 * Math.sin(t * .06), -492 + 10 * Math.sin(t * .11)], up), HOME, b); crane(g, x, y, Z, -1, t * 1.2, 1, 0, b > 0 || up < 1 || Math.cos(t * .06) > 0 ? 1 : -1) }
    if (f === 1) { const p = cl((t - a) / 6); glow(g, 56, -312, 60, CY, p); star(g, t - a - 4, 60, -316, 90, CY, 12) }
    const u = cl((t - w0) / (s - w0)), V = i => { const th = -TAU / 4 + i * 3 * TAU / 8; return [X + Math.cos(th) * R * SQ, Y + Math.sin(th) * R] }, gone = cl((7 - e) / 7)
    if (u > 0 && gone > 0) { // วงกลมก่อน แล้วลากดาวแปดแฉก
      const C = [], n = Math.ceil(44 * cl(u / .45)); for (let i = 0; i <= n; i++) { const th = -TAU / 4 + i / 44 * TAU; C.push([X + Math.cos(th) * R * 1.12 * SQ, Y + Math.sin(th) * R * 1.12]) } ink(g, C, 9, gone)
      const v = cl((u - .35) / .6) * 8, D = []; for (let i = 0; i <= Math.min(8, Math.floor(v)); i++) D.push(V(i)); if (v < 8 && v > 0) D.push(lerp(V(Math.floor(v)), V(Math.floor(v) + 1), v % 1)); ink(g, D, 8, gone); const pen = D.length > 1 ? D[D.length - 1] : C[C.length - 1]
      if (e < 0) { ink(g, [[HX, HY], lerp([HX, HY], pen, .5), pen], 6, .8); glow(g, pen[0], pen[1], 60, GO, 1); glow(g, HX, HY, 48, GO, .9); sparks(g, (t - w0) % 8 * 2.4, pen[0], pen[1], 8, Math.PI / 2, GO, t / 8 | 0, .5); motes(g, t, X, Y, 190, u, 14) }
    }
    if (e >= 0) { const A = cl(e / 2) * cl((18 - e) / 9), x = X + 90 * smooth(cl(e / 16)); glow(g, X, Y, 170, GO, .8 * cl(1 - e / 12)); seal(g, x, Y, 150 * (1.25 - .25 * ease(cl(e / 5))), .5, A, e * .08); hit(g, e, X, Y, 290, CY); star(g, e, X, Y, 280, GO, 18); wave(g, e, X + 20, Y, 170, .5, 1, 16); wave(g, e - 5, X + 60, Y, 200, .5, 1, 18); sparks(g, e, X, Y, 20, 0, GO, 6, 1.3); flutter(g, e - 3, X, Y, 6, .7, 15, 34, 48); dust(g, e, -120, 1) }
    if (f === 6) { const k = t - T[6]; glow(g, HX, HY, 80, GO, cl(1 - k / 12)); star(g, k, HX + 6, HY, 130, GO, 14) }
  }
  // ท้องฟ้าดาวกับเส้นกลุ่มดาว
  const SKYP = [[-620, -560], [-470, -700], [-330, -590], [-180, -760], [20, -700], [210, -790], [370, -660], [540, -730], [680, -560], [-560, -330], [-420, -420], [430, -430], [590, -340], [-300, -880], [120, -930], [470, -900]], SKYL = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [9, 10], [10, 2], [11, 12], [11, 6], [3, 13], [5, 14], [7, 15]]
  function heaven(g, t, k, A) { if (A <= .02) return; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.globalAlpha *= A; SKYL.forEach(([a, b], i) => { const p = cl(k * 1.8 - i * .055); if (p <= 0) return; const P = SKYP[a], Q = lerp(P, SKYP[b], p); g.strokeStyle = `rgba(${CY[0]},.55)`; g.lineWidth = 5; g.beginPath(); g.moveTo(...P); g.lineTo(...Q); g.stroke(); g.strokeStyle = `rgba(${CY[1]},.8)`; g.lineWidth = 1.6; g.stroke() }); SKYP.forEach(([x, y], i) => { const r = (15 + 13 * rnd(i)) * cl(k * 3 - i * .06) * (.8 + .25 * Math.sin(t * .12 + i * 2)); g.fillStyle = `rgba(${GO[1]},1)`; g.beginPath(); for (let j = 0; j < 8; j++) { const a = j * TAU / 8, d = j % 2 ? r * .22 : r; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d) } g.fill() }); g.restore() }
  // วงแหวนยันต์หลายชั้นหมุนรอบจุด · front = ครึ่งหน้า
  function rings(g, t, x, y, R, h, n, z, A, front, open = 0) { for (let L = 0; L < 3; L++) for (let k = 0; k < n; k++) { const w = k * TAU / n + L * .5 + t * (L % 2 ? -.055 : .065), sn = Math.sin(w); if (sn > 0 !== front) continue; card(g, x + Math.cos(w) * R * (1 - .1 * L), y - h * (L - 1) + sn * R * .24, z * (.85 + .2 * sn), .08 * Math.sin(t * .1 + k), open && front ? A * cl((Math.abs(Math.cos(w)) - .5) * 5) : A, .3 + .7 * Math.abs(sn), .16) } }
  // ฝูงกระเรียนไหลเป็นเกลียวจากจุดหนึ่งไปอีกจุด
  function flock(g, u, A0, B0, n, gap, life, R, z, A = 1, sd = 0) { for (let k = 0; k < n; k++) { const p = (u - k * gap) / life; if (p <= 0 || p >= 1) continue; const w = k * 2.1 + p * 6 + sd, r = R * Math.sin(p * Math.PI) * (.5 + .7 * rnd(k + sd)), [x, y] = lerp(A0, B0, p); crane(g, x + Math.cos(w) * r, y + Math.sin(w) * r * .45, z * (.6 + .6 * rnd(k * 3 + sd)) * (.5 + .5 * cl(p * 4)), -1, u * 2 + k * 3, A * cl(p * 8) * cl((1 - p) * 4), -.2, Math.sin(w) < 0 ? 1 : -1, .2) } }
  // ไม้ตาย พันกระเรียน: ปิดตำรา เปิดคัมภีร์ดาว ลอยเรียกกระเรียนยักษ์ แล้วประทับผนึกสุดท้าย
  const BK = [[-62, -262], [-15, -235], [90, -268], [32, -240], [58, -262], [150, -296], [-113, -352], [-15, -198], [-65, -258], [-140, -252], [-40, -355], [-17, -228], [-90, -280], [-52, -290], [12, -245], [-62, -262]]
  function thousand(g, t, back) {
    const c = HERO_CLIPS[2].Ultimate, T = c.at, [mx, my] = KIRAN_MOVE(c, t), s = c.shot, e = t - s, f = at(c, t), [bx, by] = [mx + BK[f][0], BK[f][1] - my], end = cl((c.len - 6 - t) / 18), o = t - T[4], up = t - T[8], gone = cl((T[13] + 8 - t) / 14), G = t - T[9], CX = mx - 10, CY0 = -my - 330
    if (back) {
      night(g, 40, -340, cl((t - T[1]) / 20) * cl((c.len - 10 - t) / 22), t); heaven(g, t, cl((t - T[2]) / 60), cl((t - T[2]) / 12) * cl((c.len - 14 - t) / 20))
      if (o > 0) { const k = ease(cl(o / 16)); glow(g, 0, -300, 600, CY, .5 * k * gone); g.save(); g.globalAlpha *= .9 * gone; clock(g, mx * .5, -330, 330 * k, 1, 0, 0, 1, .3 + .2 * cl(up / 10), -t * .009); g.restore() }
      clock(g, 0, 0, 160 + 120 * ease(cl((t - T[1]) / 30)) + 80 * ease(cl(o / 10)), cl((t - T[1]) / 10) * end, 0, 0, .3, .35, t * .013); aura(g, t, mx, 12 - my, 1.1, .8 * cl((t - T[1]) / 8) * cl((s + 6 - t) / 8))
      for (const v of [T[4], T[6], T[8], s]) for (let k = 0; k < 2; k++) wave(g, t - v - k * 5, v === s ? mx : 0, 0, 400 + k * 190, 1, .3, 26)
      if (G > 0) { const p = ease(cl(G / 16)), fly = cl((e + 2) / 12), y = CY0 - 60 - 24 * Math.sin(t * .09); if (fly < 1) crane(g, CX + 20 + 900 * fly * fly, y - 60 * fly, 300 + 470 * p, fly > 0 ? 7 : -1, t * .55, cl(G / 6) * cl((1 - fly) * 2.5), 0, 1, .28); glow(g, CX, y, 420 * p, CY, .45 * gone) } // กระเรียนยักษ์กางปีกด้านหลัง
      if (o > 0 && t < s + 6) rings(g, t, mx, -my - 215, 260 - 150 * (1 - ease(cl(o / 12))), 135, 7, 78, cl(o / 6) * cl((s + 6 - t) / 8), false)
      return
    }
    { const p = smooth(cl((t - T[1]) / 18)), b = cl((t - T[14]) / (c.len - T[14] - 3)); if (t < T[4]) { const [x, y] = lerp(HOME, [0, -520], p); crane(g, x, y, Z, -1, t * 1.3, cl((T[4] - t) / 5)) } if (b > 0) { const [x, y] = lerp([330, -520], HOME, smooth(b)); crane(g, x + 20 * Math.sin(b * 8), y, Z, -1, t * 1.4, cl(b * 5), 0, b < .8 ? -1 : 1) } }
    if (f >= 1 && f <= 3) { const p = cl((t - T[1]) / 30); glow(g, bx, by, 60 + 110 * p, GO, .5 + .5 * p); motes(g, t, bx, by, 260, p, 24); if (f === 3) star(g, t - T[3], 52, -318, 120, CY, 12) }
    if (o >= 0 && o < 24) { flash(g, .32 * cl(1 - o / 5)); hit(g, o, 58, -262, 420, GO); star(g, o, 58, -262, 460, CY, 22); sparks(g, o, 58, -262, 30, -Math.PI / 2, GO, 5, 1.9); flutter(g, o, 58, -262, 16, 1.7, 21, 24, 62) }
    if (o > 0 && t < s + 6) rings(g, t, mx, -my - 215, 260 - 150 * (1 - ease(cl(o / 12))), 135, 7, 78, cl(o / 6) * cl((s + 6 - t) / 8), true, 1)
    if (o > 0 && e < 0) { glow(g, bx, by - 14, 95, GO, .9); flock(g, t - T[5], [bx, by - 20], [mx + 60, -my - 760], 34, 2.1, 34, 210, 84, 1, 3) } // กระเรียนบินออกจากคัมภีร์ไม่ขาดสาย
    dust(g, t - T[8], 0, 1.5)
    const k = t - T[11]; if (k >= 0 && e < 0) { const p = cl(k / 9); star(g, k, mx + 70, -my - 275, 150, GO, 16); glow(g, mx + 70, -my - 275, 70, GO, p); seal(g, mx + 270, -my - 210, 170 * ease(p), .42, p, t * .05) }
    if (e >= 0) {
      const X = mx + 215, Y = -my - 170, A = cl((22 - e) / 10); flash(g, .42 * cl(1 - e / 5)); glow(g, X, Y, 230, CY, cl(1 - e / 14)); seal(g, X + 55 + 120 * smooth(cl(e / 20)), Y - 30, 190 + 40 * ease(cl(e / 6)), .42, A, e * .09); hit(g, e, X, Y, 440, CY); star(g, e, X, Y, 460, GO, 22); wave(g, e, X, Y, 230, .7, 1, 18); wave(g, e - 5, X + 70, Y, 260, .7, 1, 18); sparks(g, e, X, Y, 28, 0, GO, 21, 1.8); flutter(g, e, X, Y, 12, 1.1, 31, 40, 58)
      for (let n = 0; n < 18; n++) { const p = (e - n * .9) / 18; if (p <= 0 || p >= 1) continue; const z = 90 + 80 * rnd(n), x = X - 60 + 860 * p ** 1.25, y = Y - 250 * (rnd(n + 2) - .4) + 150 * p; g.save(); g.translate(x, y); g.rotate(.16); g.translate(-z * .5, 0); spr(g, 'lance', .2, z * 1.9, z * .65, .55 * cl((1 - p) * 4), .3); g.restore(); dart(g, x, y, z, .16, cl(p * 8) * cl((1 - p) * 4)) }
    }
  }
  function nova(g, o, e) { // กรงยันต์สามชั้น ฝูงกระเรียนพุ่งจากทุกทิศ แล้วกระเรียนยักษ์ดิ่งลงระเบิดเป็นดาว
    const T = 92; if (e >= T) return false; const z = o.big ? 1.5 : 1, b = e - 28, A = cl(e / 5) * cl((T - e) / 18); g.save(); g.translate(o.x1, o.y1); g.scale(.5 * z, .5 * z)
    clock(g, 0, 0, 235 * (.6 + .4 * ease(cl(e / 9))), A, 0, 0, .3, .5, e * .04); glow(g, 0, -140, 330, CY, .5 * A); const SY = -660, sk = cl(e / 6) * cl((38 - e) / 8); glow(g, 0, SY, 320, CY, .5 * sk); seal(g, 0, SY, 250 * ease(cl(e / 9)), 1, sk, -e * .05, .42)
    const R = b < 0 ? 330 - 150 * smooth(cl(e / 20)) : 180 + 420 * ease(cl(b / 18)), ra = cl(e / 6) * (b > 0 ? cl(1 - b / 18) : 1); rings(g, e * 1.7, 0, -140, R, 105, 6, 82, ra, false)
    for (let k = 0; k < 22; k++) { const u = e - k * 1.15 + 5, p = u / 9, w = k * 2.399, X = (rnd(k) - .5) * 130, Y = -130 + (rnd(k + 6) - .5) * 170, x0 = X + Math.cos(w) * 560, y0 = Y - Math.abs(Math.sin(w)) * 480 - 40, q = Math.atan2(Y - y0, X - x0); if (p > 0 && p < 1) { const x = x0 + (X - x0) * p * p, y = y0 + (Y - y0) * p * p, m = Math.cos(q) < 0; g.save(); g.translate(x, y); g.rotate(q); g.translate(-70, 0); spr(g, 'lance', .2, 250, 90, .8, .4); g.restore(); if (m) put(g, x, y, 0, -1, 1, () => dart(g, 0, 0, 124, Math.PI - q, cl(p * 6))); else dart(g, x, y, 124, q, cl(p * 6)) } if (u >= 9 && b < 0) { hit(g, u - 9, X, Y, 200, k % 2 ? GO : CY, k); if (k % 2) star(g, u - 9, X, Y, 150, GO, 12) } }
    rings(g, e * 1.7, 0, -140, R, 105, 6, 82, ra, true)
    if (b > -10 && b < 0) { const p = (b + 10) / 10; put(g, 0, SY * (1 - p * p) - 150 * p * p, 0, 1, 1, () => { g.save(); g.rotate(Math.PI / 2); g.translate(-160, 0); spr(g, 'lance', .2, 620, 260, .8, .4); g.restore(); dart(g, 0, 0, 440, Math.PI / 2, cl(p * 5)) }) }
    if (b >= 0) {
      flash(g, .36 * cl(1 - b / 4)); { const L = cl(1 - b / 22); g.save(); g.globalCompositeOperation = 'lighter'; for (const [w, a] of [[230, .22], [120, .4], [46, .9]]) { const H = g.createLinearGradient(-w * L, 0, w * L, 0); H.addColorStop(0, `rgba(${CY[0]},0)`); H.addColorStop(.5, `rgba(${CY[1]},${a * L})`); H.addColorStop(1, `rgba(${CY[0]},0)`); g.fillStyle = H; g.fillRect(-w * L, -1500, 2 * w * L, 1500) } g.restore() } // ลำแสงดาว
      crack(g, 0, b, cl((T - e) / 16), 260); for (const [x, h, d] of [[-150, 380, 2], [150, 380, 2], [0, 620, 0]]) erupt(g, b - d, x, h); hit(g, b, 0, -140, 640, CY); star(g, b, 0, -140, 640, GO, 28); star(g, b - 3, 0, -140, 420, CY, 24); for (let k = 0; k < 3; k++) wave(g, b - k * 5, 0, 0, 430 + k * 130, 1, .3, 24)
      const p = cl((b - 16) / 26); if (p < 1) crane(g, 60 * p, -170 - 560 * p * p, 400, b < 16 ? 6 : -1, b * 1.3, cl(b / 2) * cl((1 - p) * 2.2), 0, 1, .25); flutter(g, b, 0, -140, 24, 1.8, 9, 56, 72); sparks(g, b, 0, -130, 36, -Math.PI / 2, GO, 31, 2); flock(g, b - 4, [0, -140], [0, -900], 14, 1.6, 34, 260, 90, 1, 9)
    }
    g.restore(); return true
  }
  const run = (g, t, A, back) => { load(); (A === 'Skill1' ? rain : A === 'Skill2' ? write : A === 'Ultimate' ? thousand : attack)(g, t, back) }
  run.load = load; run.area = 'Skill1'; run.hex = true; run.nova = true
  run.orb = (g, p, t) => { load(); crane(g, p[0] + 1, -p[1] - 40 - 7 * Math.sin(t * .06), Z, -1, t * .62) }
  run.fly = (g, o, p) => { // กระเรียนพุ่งนำ ยันต์ตามเป็นสาย
    const dx = o.x1 - o.x0, dy = o.y1 - o.y0, w = Math.atan2(dy, dx) + .3 * (p - .5), pos = u => [o.x0 + dx * u, o.y0 + dy * u - Math.sin(u * Math.PI) * 24]
    if (o.kind === 'Skill2') { const [x, y] = pos(p); g.save(); g.translate(x, y); g.scale(.5, .5); put(g, -120, 0, w, 1, .8, () => spr(g, 'lance', .2, 330, 170, .85, .4)); glow(g, 0, 0, 130, GO, .7); seal(g, 0, 0, 92, .62, 1, p * 5); for (let i = 0; i < 4; i++) { const a = p * 9 + i * TAU / 4; card(g, Math.cos(a) * 74, Math.sin(a) * 118, 56, 0, 1, .6, .15) } g.restore(); return }
    for (let i = 0; i < 5; i++) { const u = p - .07 - i * .05; if (u > 0) { const [x, y] = pos(u); card(g, x, y + 10 * Math.sin(u * 20 + i * 2), 25, w + Math.PI / 2, 1 - i * .14, Math.cos(p * 18 + i), .2) } }
    const [x, y] = pos(p); g.save(); g.translate(x, y); g.rotate(w); g.scale(.5, .5); put(g, -130, 0, 0, 1, .7, () => spr(g, 'lance', .2, 340 * (.5 + .5 * cl(p * 3)), 150, .9, .4)); glow(g, 0, 0, 110, CY, .75); dart(g, 16, 0, 178, 0); g.restore()
  }
  function storm(g, o, e) { // ฝูงกระเรียนดิ่งจากวงผนึกบนฟ้า ปิดท้ายด้วยกระเรียนยักษ์
    const T = 72; if (e >= T) return false; const z = o.big ? 1.5 : 1, b = e - 28, A = cl(e / 5) * cl((T - e) / 16); g.save(); g.translate(o.x1, o.y1); g.scale(.5 * z, .5 * z)
    clock(g, 0, 0, 205 * (.6 + .4 * ease(cl(e / 9))), A, 0, 0, .3, .5, e * .04); glow(g, 0, -120, 270, CY, .45 * A)
    const S = [-250, -560], s = cl(e / 6) * cl((40 - e) / 10); glow(g, S[0], S[1], 260, CY, .5 * s); seal(g, S[0], S[1], 190 * ease(cl(e / 8)), 1, s, -e * .04, .42)
    const ring = front => { for (let k = 0; k < 8; k++) { const w = e * .1 + k * TAU / 8, sn = Math.sin(w); if (sn > 0 !== front) continue; const R = 190 + (b > 0 ? 330 * ease(cl(b / 18)) : 0); card(g, Math.cos(w) * R, -110 + sn * 46, 74, .1 * Math.sin(e * .1 + k), cl((e - k) / 6) * (b > 0 ? cl(1 - b / 18) : 1), .35 + .65 * Math.abs(Math.cos(w * .5 + .6)), .12) } }; ring(false)
    for (let k = 0; k < 9; k++) { const u = e - k * 2.9 + 5, p = u / 8, X = (rnd(k * 3) - .5) * 210, Y = -50 - 130 * rnd(k + 6), x0 = X + S[0] * 1.05, y0 = Y + S[1] * .95, w = Math.atan2(Y - y0, X - x0); if (p > 0 && p < 1) { const x = x0 + (X - x0) * p * p, y = y0 + (Y - y0) * p * p; g.save(); g.translate(x, y); g.rotate(w); g.translate(-70, 0); spr(g, 'lance', .2, 250, 90, .8, .4); g.restore(); dart(g, x, y, 128, w, cl(p * 6)) } if (u >= 8) { hit(g, u - 8, X, Y, 190, k % 2 ? GO : CY, k); star(g, u - 8, X, Y, 130, GO, 12) } }
    ring(true)
    if (b > -9 && b < 0) { const p = (b + 9) / 9, w = Math.atan2(-S[1], -S[0]) - .1; dart(g, S[0] * 1.3 * (1 - p * p), S[1] * 1.25 * (1 - p * p) - 130, 340, w, cl(p * 5)) }
    if (b >= 0) { const p = cl((b - 12) / 16); flash(g, .2 * cl(1 - b / 3)); crack(g, 0, b, cl((T - e) / 14), 190); erupt(g, b, 0, 480); hit(g, b, 0, -130, 460, CY); star(g, b, 0, -130, 420, GO, 20); for (let k = 0; k < 2; k++) wave(g, b - k * 5, 0, 0, 380 + k * 120, 1, .3, 22); if (p < 1) crane(g, 40 * p, -140 - 420 * p * p, 310, b < 12 ? 6 : -1, b * 1.5, cl((1 - p) * 2.5)); flutter(g, b, 0, -130, 14, 1.3, 9, 44, 64); sparks(g, b, 0, -120, 26, -Math.PI / 2, GO, 5, 1.6) }
    g.restore(); return true
  }
  function bind(g, o, e) { // วงผนึกบีบเข้าหาตัว ยันต์สี่ทิศตรึงด้วยโซ่ทอง
    const T = o.n ? 20 : 66; if (e >= T) return false; const z = o.big ? 1.5 : 1, A = cl(e / 3) * cl((T - e) / 14), k = ease(cl(e / 10)), L = e - 14; g.save(); g.translate(o.x1, o.y1); g.scale(.5 * z, .5 * z)
    if (o.n) { hit(g, e, 0, 0, 250, GO, 2); star(g, e, 0, 0, 300, CY, 18); wave(g, e, 0, 0, 180, 1, 1, 15); sparks(g, e, 0, 0, 14, 0, CY, 8, 1.1); g.restore(); return true }
    glow(g, 0, 0, 210, CY, .5 * A); seal(g, 0, 0, 260 - 118 * k, 1, .62 * A, e * .05); hit(g, e, 0, 0, 270, CY); star(g, e, 0, 0, 230, GO)
    for (let i = 0; i < 4; i++) { const w = TAU / 8 + i * TAU / 4, r = 330 - 172 * k + (L > 0 ? 7 * Math.exp(-L / 5) * Math.sin(L * 1.6) : 0), x = Math.cos(w) * r, y = Math.sin(w) * r * .82; chain(g, x, y, 0, 0, cl((e - 5) / 8), A); card(g, x, y, 98, 0, A, 1, .12); if (e > 6) star(g, e - 9 - i, x, y, 90, GO, 12) }
    if (L >= 0) { glow(g, 0, 0, 90, GO, cl(1 - L / 14)); star(g, L, 0, 0, 300, GO, 20); wave(g, L, 0, 0, 170, 1, 1, 15); sparks(g, L, 0, 0, 18, -Math.PI / 2, GO, 5, 1.2) }
    { const p = cl((e - 12) / 8); if (p > 0) card(g, 0, 0, 104 + 60 * (1 - p), 0, A * p, 1, .15) }
    g.restore(); return true
  }
  run.land = (g, o, e) => {
    if (o.kind === 'nova') return nova(g, o, e); if (o.kind === 'storm') return storm(g, o, e); if (o.kind === 'Skill2') return bind(g, o, e)
    const T = 46; if (e >= T) return false; const z = o.big ? 1.5 : 1; g.save(); g.translate(o.x1, o.y1 - (o.kind === 'heal' ? 55 : 0)); g.scale(.5 * z, .5 * z)
    glow(g, 0, 0, 175, CY, .7 * cl(1 - e / 18)); seal(g, 0, 0, 140 * (.6 + .4 * ease(cl(e / 5))), 1, .9 * cl(e / 2) * cl((24 - e) / 12), e * .05); slash(g, e, 0, 0, 130, -2.2, .7, CY, 15); hit(g, e, 0, 0, 300, CY, o.n); star(g, e, 0, 0, 260, GO, 18); wave(g, e, 0, 0, 160, .6, 1, 15)
    { const p = cl((e - 8) / 13); crane(g, 6 + 30 * p, -6 - 230 * p * p, 235, 6, 0, cl(e / 2) * cl((1 - p) * 2.2), 0, 1, .2) }
    sparks(g, e, 0, 0, 16, 0, GO, 3 + o.n, 1.1); flutter(g, e - 1, 0, 0, 8, .95, 11 + o.n * 4, 44, 54); g.restore(); return true
  }
  return run
})()
