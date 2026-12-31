// เอฟเฟกต์ของ Voss: ทรายทองกับพลังสีเลือด · run = รอบตัว · run.fly / run.land = ของที่บินไปหาเป้าและผลตรงเป้า
const VOSS_FX = (() => {
  const BL = ['255,60,60', '255,190,150'], GO = ['255,180,50', '255,236,160'], TAU = Math.PI * 2
  const { ease, load, spr, put, glow, slash, hit, beam, wave, sparks, dust, clock, aura, motes, speed, shards, crack, night, flash, cl } = makeFX('voss', BL, GO, { glass: [300, 460, 1, 1], clock: [500, 500, 1, 1] }, ['ring-c', 'ring-s', 'hand'], ['70,14,34', '32,6,20', '12,2,8'])
  const rnd = n => { const h = Math.sin(n * 12.9898) * 43758.5; return h - Math.floor(h) }
  // เม็ดทราย (วาดเป็นกลุ่มสีเดียวเพื่อความเร็ว)
  function grains(g, n, A, f) { if (A <= .02) return; g.save(); g.globalAlpha *= A; for (const c of [0, 1, 2]) { g.fillStyle = ['#ffd45e', '#fff3c4', '#c9822a'][c]; g.beginPath(); for (let i = c; i < n; i += 3) { const [x, y, z] = f(i); if (z > .2) g.rect(x - z / 2, y - z / 2, z, z) } g.fill() } g.restore() }
  // ทรายหมุนรอบตัว ลอยขึ้น
  const whirl = (g, u, x, y, R, H, n, A, back) => grains(g, n, A, i => { const p = ((u * (.8 + .5 * rnd(i)) + i * 3.7) % 60) / 60, w = u * .1 + i * 2.399 + p * 3, s = Math.sin(w), d = R * (.55 + .5 * rnd(i + 9)) * (1 - .35 * p); return [x + Math.cos(w) * d, y + s * d * .3 - H * p, (s < 0) === !!back ? (4 + 5 * rnd(i + 5)) * Math.min(1, (1 - p) * 4, p * 8) : 0] })
  // นาฬิกาทราย: z = ความสูง · a = มุมพลิก
  const glass = (g, x, y, z, a, A, lit = .15) => { if (A > 0) put(g, x, y, a, 1, 1, () => spr(g, 'glass', 0, z * 300 / 460, z, A, lit)) }
  const pour = (g, u, x, y, H, n, A, w = 10) => grains(g, n, A, i => { const p = ((u * 1.6 + i * 2.3) % 40) / 40; return [x + (rnd(i) - .5) * w * (1 + 3 * p), y + H * p * p, 4 + 5 * rnd(i + 2)] })
  const erupt = (g, e, x, z, A = 1, T = 26) => put(g, x, 0, 0, 1, 1, () => { g.translate(0, -.4 * z); spr(g, 'erupt', e / T, z, z, A, .3) })

  function attack(g, t, back) {
    const c = HERO_CLIPS[14].Attack, a = c.at[1], s = c.shot, e = t - s, q = cl((t - a) / (c.at[3] - a)), end = cl((c.len - 4 - t) / 12)
    if (back) { aura(g, t, 0, 12, 1.02, .8 * cl((t - a) / 6) * cl((s + 2 - t) / 6)); whirl(g, t, 0, 0, 150, 260, 60, q * end, true); return }
    whirl(g, t, 0, 0, 150, 260, 60, q * end, false); if (t < s - 3) { motes(g, t, 0, -135, 150, q, 16); glow(g, 0, -135, 60 + 60 * q, GO, q) }
    slash(g, e + 3, 40, -190, 250, 1.35, -.55, BL, 21); slash(g, e + 1, 50, -190, 205, 1.25, -.45, GO, 20); glow(g, 250, -200, 190, GO, cl(1 - e / 14) * cl((e + 3) / 3)); hit(g, e, 262, -200, 300, GO); wave(g, e, 280, -200, 150, .4, 1, 15); sparks(g, e, 270, -200, 18, 0, GO, 4, 1.1); dust(g, e + 2, -110)
  }
  function slam(g, t, back) {
    const c = HERO_CLIPS[14].Skill1, a = c.at[1], b = c.at[3], s = c.shot, e = t - s, q = cl((t - a) / (b - a)), end = cl((c.len - 4 - t) / 14)
    if (back) {
      clock(g, 0, 0, 140 + 80 * ease(q) + 60 * ease(cl(e / 8)), cl((t - a) / 8) * end, 0, 0, .3, .25 + .35 * q, t * .014); aura(g, t, 0, 14, 1.05 + .25 * q, cl((t - a) / 6) * cl((s - t) / 4))
      const A = cl((t - a) / 10) * cl((s + 10 - t) / 10); glow(g, -10, -300, 330, BL, .7 * A); glass(g, -10, -285 - 14 * q, 430 * (.75 + .25 * ease(cl((t - a) / 14))) * (1 + .3 * cl(e / 10)), Math.sin(t * .5) * .012 * q, .85 * A, .12 + .4 * q)
      whirl(g, t, 0, 0, 190, 420, 90, q * end, true); for (let k = 0; k < 3; k++) wave(g, e - k * 4, 10, 0, 420 + k * 190, 1, .3, 24); if (e >= 0) { crack(g, 10, e, end, 300); erupt(g, e, -90, 330, .9); erupt(g, e - 2, 120, 380, .9) } return
    }
    whirl(g, t, 0, 0, 190, 420, 90, q * end, false)
    if (t > a && t < b) { motes(g, t, 170, -318, 170, q, 22); glow(g, 170, -318, 70 + 70 * q, GO, q); beam(g, 170, -318, Math.PI / 2, 110 * q + 1, 40, GO, .1, cl((q - .6) / .3)); glow(g, -150, -300, 90, BL, q) }
    if (e >= 0) { flash(g, .4 * cl(1 - e / 4)); hit(g, e, 8, -20, 360, BL); sparks(g, e, 8, -14, 28, -Math.PI / 2, GO, 41, 1.6); sparks(g, e, 8, -14, 18, -Math.PI / 2, BL, 57, 1.5); dust(g, e, -60, 1.7); dust(g, e - 1, 180, 1.7)
      for (let k = 0; k < 5; k++) erupt(g, e - 2 - k * 2.6, 270 + k * 150, 250 + k * 34, 1, 22) } // แผ่นดินแยกวิ่งไปหาศัตรู
  }
  function gift(g, t, back) { // ช่วยทีม: พลิกนาฬิกาทราย
    const c = HERO_CLIPS[14].Skill2, a = c.at[1], b = c.at[3], m = c.at[5], q = cl((t - a) / (b - a)), end = cl((c.len - 4 - t) / 16), e = t - m, F = Math.PI * (r => r < .5 ? 4 * r ** 3 : 1 - (2 - 2 * r) ** 3 / 2)(cl((t - b) / (m - b + 4)))
    if (back) {
      clock(g, 0, 0, 150 + 90 * ease(q) + 50 * ease(cl(e / 12)), cl((t - a) / 10) * end, 0, 0, .3, .3 + .3 * q, -t * .014)
      const A = cl((t - a) / 10) * end; glow(g, -5, -330, 420, GO, .8 * A); glass(g, -5, -315, 520 * (.7 + .3 * ease(q)), F, .95 * A, .15 + .35 * cl(e / 6)); aura(g, t, 0, 14, 1.05, cl((t - a) / 8) * cl((m - t) / 8))
      wave(g, e, 0, 0, 480, 1, .3, 24); wave(g, e - 8, 0, 0, 640, 1, .3, 26); whirl(g, t, 0, 0, 220, 520, 110, A, true); return
    }
    whirl(g, t, 0, 0, 220, 520, 110, cl((t - a) / 10) * end, false); if (t < m) { motes(g, t, 72, -230, 170, q, 18); glow(g, 72, -230, 60 + 60 * q, GO, q) }
    if (e >= 0) { hit(g, e, 87, -400, 420, GO); beam(g, 87, -480, Math.PI / 2, 60 + 170 * ease(cl(e / 5)), 50, GO, e / 22); beam(g, 87, -400, 0, 60 + 160 * ease(cl(e / 5)), 40, BL, e / 20); sparks(g, e, 87, -400, 24, -Math.PI / 2, GO, 8, 1.3); grains(g, 120, cl(e / 8) * end, i => { const p = ((e + i * 1.7) % 50) / 50; return [(rnd(i) - .5) * 760 + 30 * Math.sin(p * 6 + i), -600 + 600 * p, (4 + 6 * rnd(i + 3)) * Math.min(1, p * 6, (1 - p) * 6)] }) }
  }
  // เศษแก้วและชิ้นกรอบทองกระเด็น
  function frags(g, e, x, y, n, pow, T = 40, sd = 0) {
    if (e < 0 || e >= T) return; const p = e / T, A = cl((1 - p) * 2.2)
    for (let i = 0; i < n; i++) { const a = rnd(i + sd) * TAU, v = (120 + 380 * rnd(i * 3 + sd)) * pow, z = (14 + 30 * rnd(i * 7 + sd)) * (1 - .35 * p), X = x + Math.cos(a) * v * ease(p), Y = y + Math.sin(a) * v * .8 * ease(p) + 420 * p * p - 60 * p, au = i % 4 === 0
      put(g, X, Y, a + e * (.12 + .3 * rnd(i)) * (i % 2 ? 1 : -1), Math.cos(e * .25 + i), 1, () => { g.globalAlpha *= A; g.beginPath(); if (au) g.rect(-z * .25, -z, z * .5, z * 2); else { g.moveTo(0, -z); g.lineTo(z * .75, z * .35); g.lineTo(-z * .5, z * .8); g.closePath() } g.fillStyle = au ? '#e8a52c' : 'rgba(255,226,206,.55)'; g.fill(); g.lineWidth = au ? 4 : 2.5; g.strokeStyle = au ? '#4a1c08' : 'rgba(255,255,255,.95)'; g.stroke() }) }
  }
  // ไม้ตาย: ปลุกนาฬิกาทรายยักษ์ → พลิกเวลา → กระโดดยกขึ้นฟ้า แล้วทุบลงให้แตก
  function doom(g, t, back) {
    const c = HERO_CLIPS[14].Ultimate, T = c.at, [mx, my] = KIRAN_MOVE(c, t), s = c.shot, e = t - s, end = cl((c.len - 6 - t) / 18), a = T[1], q = cl((t - a) / (T[4] - a)), up = t - T[8]
    const lan = [[136, 224], [100, 90], [140, 90], [128, 195], [136, 224], [119, 293], [-259, 195], [-138, 122], [140, 205], [118, 300], [92, 297], [160, 60], [143, 55], [143, 55], [150, 130], [128, 224]]; let f = 0; while (f < T.length - 1 && t >= T[f + 1]) f++
    const LX = mx + lan[f][0], LY = -my - lan[f][1]
    if (back) {
      night(g, 40, -360, cl((t - 6) / 18) * cl((c.len - 10 - t) / 20), t)
      clock(g, 0, 0, 170 + 140 * ease(q) + 90 * ease(cl(e / 10)), cl((t - a) / 10) * end, 0, 0, .3, .3 + .4 * q, t * .014); aura(g, t, mx, 14 - my, 1.1 + .3 * q, cl((t - a) / 8) * cl((s - t) / 8))
      for (const [w, R] of [[T[3], 560], [T[5] + 8, 640], [T[8], 480]]) wave(g, t - w, 0, 0, R, 1, .3, 24)
      const r = ease(cl((t - T[2]) / 24)) // นาฬิกาทรายยักษ์ผุดขึ้น พลิกตอนชูตะเกียง แล้วลอยตามขึ้นฟ้า
      if (t > T[2] && e < 0) {
        const w = cl((t - T[5]) / 18), fl = Math.PI * (w < .5 ? 4 * w ** 3 : 1 - (2 - 2 * w) ** 3 / 2), h = cl(up / 26), hs = h * h * (3 - 2 * h), fall = cl((t - T[11]) / 6), z = 700 + 130 * hs, y = -350 + (1 - r) * 560 - 300 * hs + 330 * fall * fall, A = cl((t - T[2]) / 6)
        g.save(); g.beginPath(); g.rect(-3000, -4000, 6000, up > 0 ? 9000 : 4004); g.clip(); glow(g, mx * .8, y, 620 * r, BL, .55 * A); glow(g, mx * .8, y, 420 * r, GO, .5 * A)
        g.save(); g.globalAlpha *= .8 * A * cl((t - T[5]) / 10); clock(g, mx * .8, y, 430, 1, 0, 0, 1, .4, -t * .015); g.restore()
        glass(g, mx * .8 + 120 * fall, y, z, fl + .5 * fall, .97 * A, .1 + .25 * cl((t - T[6]) / 10)); g.restore()
      }
      whirl(g, t, 0, 0, 260, 620, 130, cl((t - a) / 10) * end, true)
      if (e >= 0) { crack(g, mx + 145, e, end, 300); erupt(g, e, mx - 30, 340, .95); erupt(g, e - 3, mx + 320, 330, .95); for (let k = 0; k < 3; k++) wave(g, e - k * 5, mx + 145, 0, 420 + k * 180, 1, .3, 24) }
      return
    }
    whirl(g, t, 0, 0, 260, 620, 130, cl((t - a) / 10) * end, false)
    const o = t - T[3]; if (o >= 0 && o < 22) { hit(g, o, -20, -230, 420, BL); sparks(g, o, -40, -240, 24, Math.PI, BL, 5, 1.5); dust(g, o, -130, 1.5) } // สะบัดผ้าคลุม
    if (t >= T[4] && t < T[5]) { glow(g, 38, -352, 60, GO, cl((t - T[4]) / 4)); beam(g, 38, -352, 0, 60, 14, GO, .1, cl((t - T[4]) / 4) * cl((T[5] - t) / 4)) } // ตาเรืองแสง
    if (t > a && e < 0) { const P = cl((t - T[3]) / 12); glow(g, LX, LY, 90 + 90 * P, GO, .6 + .4 * P); if (t > T[4]) motes(g, t, LX, LY, 200 + 120 * cl(up / 20), 1, 24) }
    const n = t - T[5] - 9; if (n >= 0 && n < 22) { hit(g, n, 119, -293, 340, GO); wave(g, n, 119, -293, 240, 1, 1, 16) }
    dust(g, up, -30, 1.6)
    if (e >= 0) {
      const X = mx + 145; flash(g, .5 * cl(1 - e / 5)); hit(g, e, X, -60, 560, GO); hit(g, e - 2, X, -60, 400, BL, 1); frags(g, e, X + 60, -190, 34, 1.25, 38, 5); sparks(g, e, X, -30, 34, -Math.PI / 2, GO, 21, 1.9); sparks(g, e - 2, X, -30, 24, -Math.PI / 2, BL, 33, 1.7); dust(g, e, mx, 1.9)
      // คลื่นทรายวิ่งไปหาศัตรู
      for (let k = 0; k < 6; k++) erupt(g, e - 1 - k * 2.4, X + 150 + k * 140, 280 + k * 34, 1, 22); grains(g, 150, cl((34 - e) / 12), i => { const p = cl((e - rnd(i) * 7) / 24); return [X + 950 * ease(p) * (.3 + .7 * rnd(i + 2)), -10 - 260 * rnd(i + 5) * Math.sin(p * Math.PI) - 20 * rnd(i), (6 + 8 * rnd(i + 3)) * Math.min(1, p * 6, (1 - p) * 5)] })
    }
  }
  const run = (g, t, A, back) => { load(); (A === 'Skill1' ? slam : A === 'Skill2' ? gift : A === 'Ultimate' ? doom : attack)(g, t, back) }
  run.load = load; run.area = true; run.nova = true // สกิลโจมตีทุกใบใช้ผลเต็มตัวตรงเป้า
  run.fly = (g, o, p) => { // ดาวหางทราย
    const x = o.x0 + (o.x1 - o.x0) * p, y = o.y0 + (o.y1 - o.y0) * p - Math.sin(p * Math.PI) * 14, w = Math.atan2(o.y1 - o.y0, o.x1 - o.x0); g.save(); g.translate(x, y); g.rotate(w); g.scale(.5, .5); glow(g, 0, 0, 150, BL, 1)
    put(g, -130, 0, 0, 1, 1, () => spr(g, 'lance', .2, 380, 200, 1, .4)); glass(g, 0, 0, 104, p * 16, 1, .4); grains(g, 60, 1, i => [-30 - rnd(i) * 300 * Math.min(1, p * 3), (rnd(i + 4) - .5) * 100 * (.4 + rnd(i)), 5 + 5 * rnd(i + 2)]); g.restore()
  }
  run.land = (g, o, e) => {
    const T = o.kind === 'nova' ? 92 : o.kind === 'storm' ? 66 : o.kind === 'heal' ? 74 : 26; if (e >= T) return false; const z = o.big ? 1.5 : 1; g.save(); g.translate(o.x1, o.y1); g.scale(.5 * z, .5 * z)
    if (o.kind === 'nova') { // นาฬิกาทรายยักษ์ครอบศัตรู ทรายไหลจนหมดเวลา แล้วแตกละเอียด
      const A = cl(e / 6) * cl((T - e) / 16), d = cl(e / 10), w = d * d, k = e - 10, b = e - 38, tick = b < 0 && k > 0 ? 3.5 * Math.sin(e * 2.4) * cl((e - 24) / 12) : 0; clock(g, 0, 0, 215 * (.6 + .4 * ease(cl(e / 9))), A, 0, 0, .3, .6, -e * .06); glow(g, 0, -170, 340, b > -10 ? BL : GO, .6 * A)
      whirl(g, e * 1.7, 0, 0, 200, 460, 90, A, true)
      if (b < 0) { const y = -215 - 820 * (1 - w); glass(g, tick, y, 470, 0, .9 * cl(e / 3), .1 + .5 * cl((e - 26) / 12)); if (k > 0) { pour(g, e, 0, -215, 190, 60, 1, 16); grains(g, 90, 1, i => { const p = cl(k / 26), q = rnd(i + 3); return [(rnd(i) - .5) * 220 * (1 - .5 * q), -22 - 120 * p * q, 6 + 5 * rnd(i + 8)] }) } }
      if (k >= 0) { hit(g, k, 0, -20, 380, GO); wave(g, k, 0, 0, 340, 1, .3, 20); erupt(g, k, -160, 260, .9); erupt(g, k, 160, 260, .9); dust(g, k, 0, 1.6) }
      for (const q of [20, 27, 33]) wave(g, e - q, 0, -215, 260, 1, 1, 12) // เวลาเดินถอยหลัง
      if (b >= 0) { flash(g, .32 * cl(1 - b / 4)); crack(g, 0, b, cl((T - e) / 14), 270); for (let i = 0; i < 3; i++) wave(g, b - i * 5, 0, 0, 440 + i * 130, 1, .3, 24); erupt(g, b, -150, 380); erupt(g, b - 2, 150, 380); erupt(g, b, 0, 620); hit(g, b, 0, -200, 660, BL); hit(g, b - 2, 0, -200, 480, GO, 1); frags(g, b, 0, -210, 44, 1.15, 42, 11); sparks(g, b, 0, -180, 34, -Math.PI / 2, GO, 31, 1.9); grains(g, 130, cl((T - e) / 14), i => { const p = cl(b / 40), r = rnd(i) * TAU, v = (120 + 330 * rnd(i + 2)) * ease(p); return [Math.cos(r) * v, -200 + Math.sin(r) * v * .8 + 330 * p * p * (.6 + rnd(i + 4)), (6 + 7 * rnd(i + 6)) * (1 - p * .7)] }) }
      whirl(g, e * 1.7, 0, 0, 200, 460, 90, A, false)
    } else if (o.kind === 'storm') { // นาฬิกาทรายกดทับแล้วแตก + ทรายปะทุ
      const A = cl(e / 6) * cl((T - e) / 14), q = cl(e / 22), k = e - 26; clock(g, 0, 0, 170 * (.6 + .4 * ease(cl(e / 9))), A * .95, 0, 0, .3, .45, -e * .05); whirl(g, e * 1.6, 0, 0, 170, 380, 80, A, true); erupt(g, e, 0, 330); erupt(g, e - 13, -40, 300); wave(g, e, 0, 0, 260, 1, .3)
      if (k < 0) { glow(g, 0, -430, 200, GO, .7 * cl(e / 6)); glass(g, 0, -470 + 250 * q ** 3, 260, Math.PI * ease(q), cl(e / 5), .3); pour(g, e, 0, -340 + 250 * q ** 3, 320, 40, cl(e / 5)) } else { hit(g, k, 0, -170, 420, GO); hit(g, k - 2, 0, -150, 300, BL, 1); erupt(g, k, 0, 470); wave(g, k, 0, 0, 360, 1, .3, 20); sparks(g, k, 0, -170, 26, -Math.PI / 2, GO, 5, 1.2); shards(g, k, 0, 170, cl(k / 4) * cl((T - e) / 14), 18) }
      whirl(g, e * 1.6, 0, 0, 170, 380, 80, A, false)
    } else if (o.kind === 'heal') { // มอบเวลา: นาฬิกาทรายพลิกเหนือหัว
      const A = cl(e / 8) * cl((T - e) / 18), r = cl((e - 8) / 20); clock(g, 0, 0, 130 + 30 * ease(cl(e / 12)), A, 0, 0, .3, .5, -e * .03); glow(g, 0, -160, 230, GO, .5 * A); whirl(g, e * 1.3, 0, 0, 125, 360, 70, A, true); glass(g, 0, -345, 112, Math.PI * ease(r), A, .3); pour(g, e, 0, -290, 280, 46, A * r, 60); wave(g, e, 0, 0, 230, 1, .3); whirl(g, e * 1.3, 0, 0, 125, 360, 70, A, false)
    } else { hit(g, e, 0, 0, 320, BL, o.n); hit(g, e - 2, 0, 0, 230, GO, 1); wave(g, e, 0, 0, 140, .5, 1, 14); sparks(g, e, 0, 0, 18, 0, GO, 3 + o.n); grains(g, 50, cl((26 - e) / 12), i => { const w = i * 2.4, d = (50 + 90 * rnd(i)) * ease(cl(e / 20)); return [Math.cos(w) * d, Math.sin(w) * d + e * e * .1, 5 + 5 * rnd(i + 1)] }) }
    g.restore(); return true
  }
  return run
})()
