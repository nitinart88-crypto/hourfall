// เอฟเฟกต์ของ Pico: นกฮูกจักรกล เฟืองทอง และไฟฟ้าสีมรกต · run.orb = นกฮูกบินข้างตัว
const PICO_FX = (() => {
  const GR = ['40,220,150', '190,255,215'], GO = ['255,180,50', '255,236,160'], TAU = Math.PI * 2, HOME = [182, -385]
  const { ease, load, spr, put, glow, slash, hit, beam, wave, sparks, dust, clock, aura, motes, speed, shards, crack, night, flash, cl } = makeFX('pico', GR, GO, { owl: [360, 330, 8, 4], gear: [420, 420, 1, 1], clock: [500, 500, 1, 1] }, ['ring-c', 'ring-s', 'hand'], ['14,54,50', '6,24,28', '2,8,12'])
  const rnd = n => { const h = Math.sin(n * 12.9898) * 43758.5; return h - Math.floor(h) }, lerp = (a, b, p) => a.map((v, i) => v + (b[i] - v) * p), smooth = p => p * p * (3 - 2 * p)
  // นกฮูก: f = ท่า 0-7 (-1 = กระพือปีกตามเวลา) · z = ความกว้างช่อง · face -1 = หันซ้าย
  function owl(g, x, y, z, f, t, A = 1, rot = 0, face = 1) { if (A <= 0) return; if (f < 0) f = Math.floor(((t % 20) + 20) % 20 / 5); put(g, x, y, rot, face, 1, () => spr(g, 'owl', (f + .5) / 8, z, z * 330 / 360, A, 0)) }
  const gear = (g, x, y, R, w, A = 1, lit = .15) => put(g, x, y, w, 1, 1, () => spr(g, 'gear', 0, R * 2, R * 2, A, lit))
  // สายฟ้า: เปลี่ยนรูปทุก 2 จังหวะ
  function bolt(g, x0, y0, x1, y1, sd, A = 1, w = 1) {
    if (A <= .02) return; const n = 7, L = Math.hypot(x1 - x0, y1 - y0), P = [[x0, y0]]; for (let i = 1; i < n; i++) { const p = i / n, j = (rnd(sd * 7.1 + i * 3.3) - .5) * L * .28; P.push([x0 + (x1 - x0) * p - (y1 - y0) / L * j, y0 + (y1 - y0) * p + (x1 - x0) / L * j]) } P.push([x1, y1])
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; g.lineCap = 'round'; for (const [q, c, a] of [[16, GR[0], .25], [7, GR[0], .8], [2.6, '255,255,255', 1]]) { g.strokeStyle = `rgba(${c},${a * A})`; g.lineWidth = q * w; g.beginPath(); P.forEach(q => g.lineTo(q[0], q[1])); g.stroke() } g.restore()
  }
  function arcs(g, t, x, y, R, n, A, w = 1) { const k = Math.floor(t / 2); for (let i = 0; i < n; i++) { const a = rnd(k * 3.7 + i * 11) * TAU, b = a + 1 + rnd(k + i * 5) * 1.6; bolt(g, x + Math.cos(a) * R, y + Math.sin(a) * R, x + Math.cos(b) * R * (.6 + .7 * rnd(k + i)), y + Math.sin(b) * R * (.6 + .7 * rnd(k + i)), k + i * 13, A, w) } }
  const erupt = (g, e, x, z, A = 1, T = 26) => put(g, x, 0, 0, 1, 1, () => { g.translate(0, -.4 * z); spr(g, 'erupt', e / T, z, z, A, .3) })
  // เศษน็อตและเฟืองเล็กกระเด็น
  function bits(g, e, x, y, n, sd, pow = 1) { if (e < 0 || e > 30) return; const p = e / 30; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (rnd(sd + i) - .5) * 3.4, v = (110 + 210 * rnd(sd + i * 3)) * pow; gear(g, x + Math.cos(a) * v * ease(p), y + Math.sin(a) * v * ease(p) + 330 * p * p, (9 + 13 * rnd(i + sd * 2)) * (1 - .4 * p), e * (.3 + .3 * rnd(i)), cl((1 - p) * 3), .1) } }

  function home(g, t, c, s) { // นกฮูกกลับมาข้างตัว
    const a = c.len - (c.hits.length > 1 ? 22 : 11), p = cl((t - a) / (c.len - a - 1)); if (p <= 0) return; const [x, y] = lerp([470, -640], HOME, ease(p)); owl(g, x, y, 173, p < .35 ? 7 : -1, t * 1.4, cl(p * 4), -.1 * (1 - p), p < .8 ? -1 : 1)
  }
  function attack(g, t, back) {
    const c = HERO_CLIPS[12].Attack, a = c.at[1], s = c.shot, e = t - s, q = cl((t - a) / (s - a)), end = cl((c.len - 4 - t) / 12)
    if (back) { clock(g, 0, 0, 120 + 60 * ease(q), cl((t - a) / 6) * end, 0, 0, .3, .3, t * .03); aura(g, t, 0, 10, 1, .6 * cl((t - a) / 6) * cl((s + 2 - t) / 6)); if (e >= 0) for (let k = 0; k < 2; k++) wave(g, e - k * 4, 0, 0, 240 + k * 120, 1, .3, 18); return }
    if (e < 0) { // บินวนเหนือหัว แล้วเล็งเป้า
      const w = smooth(q), th = -.25 - w * (TAU + .15), r = 1 - .1 * w, X = q <= 0 ? HOME[0] : 0 + Math.cos(th) * 190 * r, Y = q <= 0 ? HOME[1] : -432 + Math.sin(th) * -70 * r - 30 * w, [x, y] = q < .15 ? lerp(HOME, [X, Y], q / .15) : [X, Y]
      if (q > 0) { motes(g, t, x, y, 130, q * .8, 12); glow(g, x, y, 100, GR, .6 * q) } owl(g, x, y, 173 + 22 * w, t > s - 5 ? 4 : -1, t * 2, 1, 0, Math.sin(th) > 0 || q <= 0 || t > s - 5 ? 1 : -1)
    } else {
      const X = 226, Y = -258; glow(g, X, Y, 190, GR, cl(1 - e / 12)); hit(g, e, X, Y, 260, GO); wave(g, e, X + 20, Y, 130, .4, 1, 14); arcs(g, t, X, Y, 60, 3, cl(1 - e / 14)); sparks(g, e, X, Y, 16, 0, GO, 4, 1.1); dust(g, e, -120, 1)
      home(g, t, c, s)
    }
  }
  function gears(g, t, back) { // ปีกเฟืองคู่: ไขลานปลอกแขน เฟืองใหญ่หมุนด้านหลัง แล้วยิงออกไป
    const c = HERO_CLIPS[12].Skill1, a = c.at[1], b = c.at[3], s = c.shot, e = t - s, q = cl((t - a) / (s - a)), end = cl((c.len - 4 - t) / 14), spin = t < b ? (t - a) * .02 : (b - a) * .02 + ((t - b) ** 1.55) * .012
    if (back) {
      clock(g, 0, 0, 150 + 80 * ease(q) + 60 * ease(cl(e / 8)), cl((t - a) / 8) * end, 0, 0, .3, .3 + .4 * q, t * .014); aura(g, t, 0, 12, 1.05 + .2 * q, cl((t - a) / 6) * cl((s + 2 - t) / 5))
      const A = cl((t - a) / 8) * cl((s + 7 - t) / 7), z = ease(cl((t - a) / 16)), k = 1 + .5 * ease(cl(e / 7)); glow(g, 0, -250, 330, GR, .45 * A); gear(g, -20, -260, 172 * z * k, spin, A); gear(g, 178 * k, -392, 88 * z * k, -spin * 1.95 + .2, A); gear(g, -196 * k, -416, 74 * z * k, -spin * 2.3, A)
      if (t > b) arcs(g, t, -10, -270, 190, 4, A * cl((t - b) / 8), 1.2)
      for (let j = 0; j < 3; j++) wave(g, e - j * 4, 0, 0, 360 + j * 160, 1, .3, 24); return
    }
    if (t < s) { const w = cl((t - a) / 10), [x, y] = lerp(HOME, [205, -470], smooth(w)); owl(g, x, y, 173, -1, t * (1 + q)) } else home(g, t, c, s)
    if (t > c.at[2] && t < s) { const w = cl((t - c.at[2]) / 8), X = -18 - 18 * cl((t - b) / 6), Y = -216 + 38 * cl((t - b) / 6), f = t < c.at[4]; if (f) { glow(g, X, Y, 80 + 50 * w, GR, w); motes(g, t, X, Y, 170, w, 20); if (t > b) { sparks(g, (t - b) % 6 * 3, X + 22, Y, 9, -.6, GO, t / 6 | 0, .8); arcs(g, t, X, Y, 52, 3, 1) } } else { glow(g, -120, -262, 130, GR, 1); arcs(g, t, -120, -262, 70, 4, 1) } }
    if (e >= 0) { const X = 226, Y = -258; flash(g, .28 * cl(1 - e / 4)); glow(g, X, Y, 250, GR, cl(1 - e / 14)); hit(g, e, X, Y, 380, GR); hit(g, e - 2, X, Y, 260, GO, 1); wave(g, e, X + 20, Y, 190, .4, 1, 16); wave(g, e - 4, X + 90, Y, 230, .4, 1, 18); sparks(g, e, X, Y, 26, 0, GO, 9, 1.5); dust(g, e, -150, 1.6)
      for (let k = 0; k < 2; k++) { const p = (e - k * 3) / 15; if (p > 0 && p < 1) { const x = X + 800 * p * p + 40 * p, y = Y + (k ? 90 : -110) * Math.sin(p * Math.PI * .9); glow(g, x, y, 110, GR, cl((1 - p) * 4)); bolt(g, x - 40, y, x - 150 - 60 * p, y + 20 * (k ? 1 : -1), Math.floor(t / 2) + k * 5, cl((1 - p) * 4), 1.1); bolt(g, x - 40, y, x - 120, y - 24 * (k ? 1 : -1), Math.floor(t / 2) + k * 9, cl((1 - p) * 4), .7); gear(g, x, y, 62, e * .8 * (k ? -1 : 1), cl(p * 6) * cl((1 - p) * 4), .3) } } }
  }
  function tune(g, t, back) { // ปรับจูน: ส่องแว่น ประกอบเฟือง แล้วชูประแจปล่อยพลังให้ทีม
    const c = HERO_CLIPS[12].Skill2, T = c.at, a = T[1], m = T[5], e = t - m, q = cl((t - a) / (m - a)), end = cl((c.len - 6 - t) / 14), out = ease(cl(e / 12)), R = 215 - 60 * smooth(cl((t - T[3]) / 14)) + 250 * out
    // เฟืองเล็ก 6 ตัวโคจรรอบตัว ครึ่งหลังอยู่หลังตัว
    const ringG = front => { for (let k = 0; k < 6; k++) { const w = t * .055 + k * TAU / 6, s = Math.sin(w); if (s > 0 !== front) continue; const z = cl((t - a - k * 3) / 9) * cl((26 - e) / 12); if (z > 0) gear(g, Math.cos(w) * R, -225 - 95 * Math.sin(k * 2.1) - 130 * out + s * 46, (30 + 9 * (k % 3)) * ease(z) * (.85 + .15 * s), t * .11 * (k % 2 ? 1 : -1), z, .2) } }
    if (back) {
      clock(g, 0, 0, 150 + 90 * ease(q) + 60 * out, cl((t - a) / 10) * end, 0, 0, .3, .3 + .35 * q, -t * .014); aura(g, t, 0, 12, 1.05, cl((t - a) / 8) * cl((m + 6 - t) / 8)); glow(g, 0, -230, 380, GR, .45 * cl((t - a) / 12) * end)
      if (e >= 0) { const A = cl(e / 5) * cl((34 - e) / 12); g.save(); g.globalAlpha *= A; clock(g, 80, -455, 190 * out, .85, 0, 0, 1, .4, t * .03); g.restore(); for (let k = 0; k < 3; k++) wave(g, e - k * 6, 0, 0, 440 + k * 130, 1, .3, 26) }
      ringG(false); return
    }
    ringG(true)
    if (t > T[1] + 3 && t < T[4]) { const A = cl((t - T[1] - 3) / 5) * cl((T[4] - t) / 4), X = t < T[2] ? 74 : t < T[3] ? 76 : 62, Y = t < T[2] ? -302 : t < T[3] ? -262 : -292; glow(g, X, Y, 70, GR, A) } // แว่นเรืองแสง
    if (t >= T[2] && t < T[4]) { const w = t - T[2], X = t < T[3] ? 118 : 46, Y = t < T[3] ? -232 : -206; motes(g, t, X, Y, 170, cl(w / 8), 16); if (t >= T[3]) { sparks(g, (t - T[3]) % 6 * 3, X, Y, 11, -Math.PI / 2, GO, t / 6 | 0, .8); arcs(g, t, X, Y, 60, 3, 1) } glow(g, X, Y, 80, t < T[3] ? GR : GO, .8) }
    const w = smooth(cl((t - a) / 14)), th = t * .085, orbit = [Math.sin(th) * 150, -520 + Math.cos(th * 2) * 22], b = cl((t - T[6]) / 14), [x, y] = lerp(lerp(HOME, orbit, w), HOME, smooth(b)); owl(g, x, y, 173 + 14 * w * (1 - b), -1, t * 1.6, 1, 0, b > .5 || w < .5 || Math.cos(th) > 0 ? 1 : -1)
    if (e >= 0) { flash(g, .22 * cl(1 - e / 4)); hit(g, e, 80, -455, 460, GR); hit(g, e - 2, 80, -455, 320, GO, 1); wave(g, e, 80, -455, 300, 1, 1, 18); sparks(g, e, 80, -455, 28, -Math.PI / 2, GO, 8, 1.4); bits(g, e, 80, -440, 8, 3, .9); arcs(g, t, 80, -455, 100, 4, cl(1 - e / 20)) }
  }
  const run = (g, t, A, back) => { load(); (A === 'Attack' ? attack : A === 'Skill2' ? tune : gears)(g, t, back) }
  run.load = load; run.area = true
  run.orb = (g, p, t, A) => {
    load(); const b = 9 * Math.sin(t * .06)
    if (A === 'Hit') { const k = Math.sin(Math.PI * cl(t / 36)); owl(g, HOME[0] + 55 * k, HOME[1] - 70 * k, 173, t < 6 ? 6 : -1, t * 2.4, 1, .25 * k); return }
    if (A === 'Death') { // ตามลงมา แล้วหุบปีกเฝ้าอยู่ข้าง ๆ
      const q = smooth(cl((t - 8) / 42)), [x, y] = lerp(HOME, [262, -56], q), up = 70 * Math.sin(Math.PI * q); owl(g, x, y - up * (q < 1), 173, q >= 1 ? 4 : -1, t * 1.6, 1, 0, -1); return
    }
    owl(g, HOME[0] + 5 * Math.sin(t * .031), HOME[1] + b, 173, -1, t)
  }
  run.fly = (g, o, p) => { // นกฮูกพุ่งโฉบ
    const x = o.x0 + (o.x1 - o.x0) * p, y = o.y0 + (o.y1 - o.y0) * p - Math.sin(p * Math.PI) * 26, w = Math.atan2(o.y1 - o.y0, o.x1 - o.x0) + .35 * (p - .5); g.save(); g.translate(x, y); g.rotate(w); g.scale(.5, .5); glow(g, 0, 0, 130, GR, .9)
    put(g, -150, 0, 0, 1, .8, () => spr(g, 'lance', .2, 380 * (.5 + .5 * cl(p * 3)), 170, 1, .4)); owl(g, 0, 0, 178, 5, 0, 1, -.42); arcs(g, p * 40, -40, 0, 60, 2, .9); g.restore()
  }
  run.land = (g, o, e) => {
    const T = o.kind === 'storm' ? 70 : o.kind === 'heal' ? 78 : 32; if (e >= T) return false; const z = o.big ? 1.5 : 1; g.save(); g.translate(o.x1, o.y1); g.scale(.5 * z, .5 * z)
    if (o.kind === 'storm') { // เฟืองยักษ์สองตัวบดเข้าหากัน แล้วนกฮูกโฉบทะลุ
      const A = cl(e / 6) * cl((T - e) / 14), b = e - 36, p = ease(cl(e / 11)), X = 420 - 312 * p + (b > 0 ? 330 * ease(cl(b / 20)) : 5 * Math.sin(e * 2.3) * (e > 10)), al = cl(e / 4) * (b > 0 ? cl(1 - b / 18) : 1), w = e * .16 + (b > 0 ? b * .2 : 0)
      clock(g, 0, 0, 170 * (.6 + .4 * ease(cl(e / 9))), A * .95, 0, 0, .3, .45, e * .05); glow(g, 0, -110, 260, GR, .5 * A)
      gear(g, -X, -120 - (b > 0 ? 90 * cl(b / 20) : 0), 128, w, al, .2); gear(g, X, -120 - (b > 0 ? 90 * cl(b / 20) : 0), 128, -w + .22, al, .2)
      if (e > 9 && b < 0) { const k = (e - 9) % 7; hit(g, k * 1.8, 0, -120, 200, GO, e / 7 | 0); sparks(g, k * 2.4, 0, -120, 14, -Math.PI / 2, GO, e / 7 | 0, 1.2); arcs(g, e, 0, -120, 100, 4, 1, 1.3); wave(g, e - 10, 0, 0, 250, 1, .3, 20) }
      const d = (e - 27) / 18; if (d > 0 && d < 1) { const x = -430 + 860 * d, y = -400 + 330 * Math.sin(d * Math.PI); put(g, x, y, .9 * Math.cos(d * Math.PI), 1, 1, () => { spr(g, 'lance', .2, 340, 130, .8 * cl((1 - d) * 4), .4); owl(g, 50, 0, 170, d < .55 ? 5 : 7, 0, cl((1 - d) * 5), d < .55 ? -.42 : 0) }) }
      if (b >= 0) { flash(g, .18 * cl(1 - b / 3)); hit(g, b, 0, -130, 480, GR); hit(g, b - 2, 0, -130, 340, GO, 1); erupt(g, b, 0, 460); wave(g, b, 0, 0, 380, 1, .3, 20); wave(g, b - 5, 0, 0, 460, 1, .3, 22); bits(g, b, 0, -120, 9, 5, 1.1); sparks(g, b, 0, -120, 26, -Math.PI / 2, GR, 5, 1.4); arcs(g, e, 0, -130, 150, 5, cl(1 - b / 16), 1.3); crack(g, 0, b, cl((T - e) / 12), 150) }
    } else if (o.kind === 'heal') { // ปรับจูน: เฟืองวงรอบตัว นกฮูกบินส่องลงมา
      const A = cl(e / 8) * cl((T - e) / 18); clock(g, 0, 0, 130 + 34 * ease(cl(e / 12)), A, 0, 0, .3, .5, e * .03); aura(g, e, 0, 10, .85, .38 * A); wave(g, e, 0, 0, 240, 1, .3); wave(g, e - 16, 0, 0, 270, 1, .3)
      for (let k = 0; k < 4; k++) { const w = e * .07 + k * TAU / 4; gear(g, Math.cos(w) * 128, -110 - 60 * cl(e / 30) + Math.sin(w) * 34, 27 + 6 * Math.sin(w), e * .14 * (k % 2 ? 1 : -1), A * (.65 + .35 * Math.sin(w)), .2) }
      const x = 74 * Math.sin(e * .07), y = -372 + 60 * (1 - ease(cl(e / 14))); g.save(); g.globalCompositeOperation = 'lighter'; const G = g.createLinearGradient(0, y, 0, 0); G.addColorStop(0, `rgba(${GR[0]},${.55 * A})`); G.addColorStop(1, `rgba(${GR[0]},0)`); g.fillStyle = G; g.beginPath(); g.moveTo(x - 14, y + 20); g.lineTo(x + 14, y + 20); g.lineTo(110, 0); g.lineTo(-110, 0); g.fill(); g.restore(); glow(g, x, y, 70, GR, .8 * A); owl(g, x, y, 128, -1, e * 1.3, A, 0, Math.cos(e * .07) > 0 ? 1 : -1)
    } else { // กรงเล็บ
      for (let k = 0; k < 3; k++) slash(g, e - k * 1.6, -30 + k * 30, -10 + k * 12, 125, -2.1, .7, k === 1 ? GO : GR, 16); hit(g, e, 0, 0, 300, GR, o.n); hit(g, e - 2, 0, 0, 210, GO, 1); wave(g, e, 0, 0, 140, .5, 1, 14); sparks(g, e, 0, 0, 18, 0, GO, 3 + o.n, 1.1); arcs(g, e, 0, 0, 80, 3, cl(1 - e / 16)); bits(g, e, 0, 0, 4, 9, .7)
      const p = cl((e - 5) / 8), x = -30 + 60 * p, y = -50 - 420 * p * p; owl(g, x, y, 178, e < 6 ? 6 : 7, 0, cl((1 - p) * 2.5), e < 6 ? .1 : -.15)
    }
    g.restore(); return true
  }
  return run
})()
