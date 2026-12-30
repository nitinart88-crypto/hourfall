// เอฟเฟกต์ของ Senna: ลมหยกกับใบแปะก๊วยทอง · run = เอฟเฟกต์รอบตัว · run.shot = ของที่บินไปหาศัตรูและผลตรงเป้า
const SENNA_FX = (() => {
  const JA = ['60,220,120', '214,255,170'], GO = ['255,176,30', '255,236,150'], TAU = Math.PI * 2
  const { ease, load, spr, put, glow, slash, hit, beam, ring, wave, sparks, dust, clock, aura, motes, speed, crack, night, flash, cl } = makeFX('senna', JA, GO, { leaf: [96, 96, 2, 2], tornado: [300, 380, 8, 4], clock: [500, 500, 1, 1], tree: [720, 768, 1, 1] }, ['lance', 'erupt', 'hand'], ['16,66,52', '5,30,28', '2,10,12'])
  const rnd = n => { const h = Math.sin(n * 12.9898) * 43758.5; return h - Math.floor(h) }
  // ใบไม้พลิกตัว: k 0 = ทอง 1 = หยก
  function leaf(g, x, y, z, a, flip, k, A = 1) { if (A <= .02) return; g.save(); g.translate(x, y); g.rotate(a); g.scale(Math.cos(flip) || .05, 1); spr(g, 'leaf', k ? .6 : .1, z, z, A, .15); g.restore() }
  // ใบไม้วนรอบจุด: R = รัศมี · u = เวลา
  function swirl(g, u, x, y, R, H, n, A, back) { for (let i = 0; i < n; i++) { const w = u * (.09 + .04 * rnd(i)) + i * 2.399, d = R * (.6 + .5 * rnd(i + 9)), s = Math.sin(w); if ((s < 0) !== !!back) continue; leaf(g, x + Math.cos(w) * d, y + s * d * .3 - H * rnd(i + 3) - (u * 1.2 + i * 30) % 60, 30 + 26 * rnd(i + 5), w * 1.4, u * .16 + i, i % 3 === 0, A) } }
  // ใบไม้พุ่งไปข้างหน้าจากพัด
  function gust(g, e, x, y, n, L, A = 1) { if (e < 0 || e > 26) return; for (let i = 0; i < n; i++) { const d = rnd(i) * 6, p = cl((e - d) / 19); if (p <= 0 || p >= 1) continue; const q = 1 - (1 - p) ** 1.7; leaf(g, x + q * L * (.55 + .6 * rnd(i + 2)), y + (rnd(i + 4) - .5) * 190 * q + Math.sin(p * 7 + i) * 16, 30 + 28 * rnd(i + 6), e * .24 + i, e * .33 + i * 2, i % 3 === 0, A * cl((1 - p) * 3)) } }

  function attack(g, t, back) {
    const c = HERO_CLIPS[13].Attack, a = c.at[2], s = c.shot, e = t - s, q = cl((t - a) / 14)
    if (back) { swirl(g, t, 0, -60, 150, 220, 12, cl((t - a) / 8) * cl((s + 6 - t) / 8), true); return }
    swirl(g, t, 0, -60, 150, 220, 12, cl((t - a) / 8) * cl((s + 6 - t) / 8), false)
    glow(g, -70, -340, 110, JA, q * cl((s - t) / 4)); dust(g, e + 2, -90)
    slash(g, e + 5, 60, -215, 265, -1.9, .85, JA, 21); slash(g, e + 1, 70, -205, 215, -1.6, .95, GO, 20)
    gust(g, e, 190, -215, 16, 420); sparks(g, e, 270, -220, 14, 0, GO, 4)
  }
  function storm(g, t, back) {
    const c = HERO_CLIPS[13].Skill1, a = c.at[1], b = c.at[2], u = c.at[6], s = c.shot, e = t - s, q = cl((t - a) / (b - a)), end = cl((c.len - 4 - t) / 14), T = u - b + 4
    ring(g, t - b, T, 0, -150, 225 + (t - b) * 3, .34, JA, back, 0); ring(g, t - b, T, 0, -185, 200 + (t - b) * 3, .34, GO, back, Math.PI)
    if (back) {
      clock(g, 0, 0, (150 + 90 * ease(q)) * (1 + .12 * ease(cl(e / 8))), cl((t - a) / 8) * end, 0, 0, .3, .3 + .3 * q, t * .02)
      aura(g, t, 0, 14, 1.05 + .2 * q, cl((t - a) / 6) * cl((s - 2 - t) / 6)); swirl(g, t, 0, -50, 150 + 60 * q, 260, 26, cl((t - a) / 8) * end, true); wave(g, e, 0, 0, 430, 1, .3); return
    }
    swirl(g, t, 0, -50, 150 + 60 * q, 260, 26, cl((t - a) / 8) * end, false)
    if (t > a && t < b) motes(g, t, 118, -230, 200, q, 24)
    const r = t - u; if (r > 0 && r < 13) { glow(g, 75, -430, 170, GO, cl(r / 4) * cl((13 - r) / 4)); hit(g, r, 75, -430, 330, GO); beam(g, 75, -430, Math.PI / 2, 60 + 190 * ease(cl(r / 5)), 44, JA, r / 14) }
    dust(g, e, -110, 1.3); slash(g, e + 5, 60, -190, 330, -1.8, .75, JA, 24); slash(g, e + 2, 75, -185, 265, -1.6, .8, GO, 23)
    wave(g, e, 330, -190, 210, .36, 1, 16); gust(g, e, 230, -200, 30, 620); gust(g, e - 7, 230, -190, 18, 560); sparks(g, e, 320, -200, 22, 0, GO, 21, 1.3)
  }
  function bless(g, t, back) { // ฮีลเพื่อน: อธิษฐาน → กางพัด → วงแสงแปะก๊วย
    const c = HERO_CLIPS[13].Skill2, a = c.at[1], b = c.at[4], m = c.at[5], q = cl((t - a) / (b - a)), end = cl((c.len - 4 - t) / 16), e = t - b, h = ease(cl(e / 14))
    if (back) {
      clock(g, 0, 0, 160 + 80 * ease(q) + 40 * h, cl((t - a) / 10) * end, 0, 0, .3, .3 + .35 * q, t * .012)
      if (e > -2) { glow(g, 10, -250, 420, GO, h * end * .75); clock(g, 10, -250, 175 + 95 * h, h * end * .92, 0, 0, 1, .4, t * .016) }
      aura(g, t, 0, 14, 1.05 + .2 * q, cl((t - a) / 8) * cl((b + 4 - t) / 8)); swirl(g, t * .8, 0, -60, 190, 380, 26, cl((t - a) / 10) * end, true); wave(g, e, 0, 0, 480, 1, .3, 24); wave(g, t - m, 0, 0, 600, 1, .3, 26); return
    }
    swirl(g, t * .8, 0, -60, 190, 380, 26, cl((t - a) / 10) * end, false)
    if (t > a && t < b) { motes(g, t, 62, -245, 210, q, 26); glow(g, 62, -245, 60 + 80 * q, GO, q) }
    if (e >= 0) { hit(g, e, 95, -430, 420, GO); beam(g, 95, -430, Math.PI / 2, 80 + 300 * ease(cl(e / 5)), 56, JA, e / 20); sparks(g, e, 95, -420, 22, -Math.PI / 2, GO, 8, 1.2) }
    const f = t - b; if (f > 0) for (let i = 0; i < 22; i++) { const p = ((f + i * 5.5) % 60) / 60; leaf(g, (rnd(i) - .5) * 620 + Math.sin(p * 6 + i) * 34, -560 + p * 560, 30 + 24 * rnd(i + 2), p * 5 + i, p * 9 + i, i % 3 === 0, cl(f / 10) * end * cl(p * 6) * cl((1 - p) * 6)) }
  }
  // ใบไม้ร่วงทั่วสนาม
  function fall(g, f, n, W, A, wind = 0) { if (A <= 0) return; for (let i = 0; i < n; i++) { const p = ((f * (.7 + .6 * rnd(i + 3)) + i * 7.3) % 110) / 110; leaf(g, (rnd(i) - .5) * W + Math.sin(p * 7 + i) * 46 + wind * p, -900 + p * 1000, 34 + 30 * rnd(i + 2), p * 7 + i, p * 12 + i, i % 4 === 0, A * cl(p * 8) * cl((1 - p) * 8)) } }
  function tree(g, t, back) { // ไม้ตาย: ต้นแปะก๊วยแห่งชีวิต
    const c = HERO_CLIPS[13].Ultimate, [mx, my] = KIRAN_MOVE(c, t), k = c.at[1], r = c.at[4], L = c.at[8], S = c.at[10], D = c.at[14], s = c.shot, e = t - s, end = cl((c.len - 6 - t) / 18), G = ease(cl((t - r + 6) / 34)), q = cl((t - k) / (r - k))
    if (back) {
      night(g, 40, -330, cl((t - 6) / 20) * cl((c.len - 14 - t) / 22), t)
      if (t > r - 6) { // ต้นไม้งอก ส่ายเบา ๆ แล้วสลายเป็นใบไม้ตอนจบ
        const A = cl((t - r + 6) / 8) * cl((s + 24 - t) / 18), h = 1000 * (.12 + .88 * G) * (1 + .012 * Math.sin(t * .09)); glow(g, -30, -h * .62, 760 * G, GO, .5 * A); put(g, -30, 14, .012 * Math.sin(t * .06), 1, 1, () => { g.translate(0, -h / 2); spr(g, 'tree', 0, h * .94, h, A, .12 + .5 * cl((t - D + 10) / 12) * cl((s + 12 - t) / 10)) })
      }
      clock(g, 0, 0, 170 + 130 * ease(q) + 90 * ease(cl(e / 10)), cl((t - k) / 10) * end, 0, 0, .3, .3 + .4 * q, t * .014); aura(g, t, 0, 14, 1.1 + .3 * q, cl((t - k) / 8) * cl((L - t) / 6))
      if (t < r + 8) crack(g, 60, t - k - 6, cl((r + 8 - t) / 10) * cl((t - k) / 8), 170)
      for (const f of [r, r + 9, L]) wave(g, t - f, 0, 0, 560, 1, .3, 24); swirl(g, t, 0, -80, 230, 420, 30, cl((t - k) / 10) * end, true)
      ring(g, t - S, 22, mx, -150 - my, 260 + (t - S) * 3, .34, JA, true, 0); ring(g, t - S, 22, mx, -190 - my, 235 + (t - S) * 3, .34, GO, true, Math.PI)
      for (let i = 0; i < 3; i++) wave(g, e - i * 5, mx, 0, 520 + i * 200, 1, .3, 26); return
    }
    fall(g, t, 34, 1900, cl((t - r) / 16) * end); swirl(g, t, 0, -80, 230, 420, 30, cl((t - k) / 10) * end, false)
    if (t > k && t < r) { motes(g, t, 62, -20, 260, q, 30); glow(g, 62, -14, 90 + 90 * q, JA, q) }
    const o = t - r; if (o >= 0 && o < 22) { glow(g, 60, -30, 420, JA, cl(1 - o / 20)); hit(g, o, 150, -250, 330, GO); beam(g, 0, -10, Math.PI / 2, 120 + 420 * ease(cl(o / 6)), 110, JA, o / 22); sparks(g, o, 40, -10, 26, -Math.PI / 2, GO, 8, 1.6) }
    dust(g, t - L, -40, 1.3); ring(g, t - S, 22, mx, -150 - my, 260 + (t - S) * 3, .34, JA, false, 0); ring(g, t - S, 22, mx, -190 - my, 235 + (t - S) * 3, .34, GO, false, Math.PI)
    const a = c.at[13], w = t - a; if (w > 0 && t < D + 2) { const Q = cl(w / 9) * cl((D + 2 - t) / 3), X = mx + 62, Y = -my - 372; motes(g, t, X, Y, 260, Q, 34); glow(g, X, Y, 190, GO, Q); beam(g, X, Y, Math.PI / 2, 170 * Q + 1, 50, GO, .1, Q); beam(g, X, Y, 0, 130 * Q + 1, 40, JA, .1, Q); wave(g, w - 2, X, Y, 300, 1, 1, 16) }
    slash(g, t - D + 3, mx + 20, -170 - my, 400, -2.2, .9, JA, 25); slash(g, t - D, mx + 40, -160 - my, 320, -2, 1, GO, 24)
    if (e >= 0) { flash(g, .45 * cl(1 - e / 4)); hit(g, e, mx + 200, -240, 520, GO); hit(g, e - 3, mx + 230, -230, 360, JA, 1); wave(g, e, mx + 260, -230, 320, .4, 1, 18); wave(g, e - 4, mx + 380, -230, 420, .4, 1, 20); gust(g, e, mx + 200, -240, 44, 900); gust(g, e - 8, mx + 200, -240, 30, 820); gust(g, e - 16, mx + 200, -230, 24, 760); speed(g, e, mx + 250, -90, 9, 300); sparks(g, e, mx + 220, -230, 34, 0, GO, 21, 1.8); dust(g, e, 40, 1.6) }
  }
  // ---------- ของที่บินไปหาเป้า · หน่วยสนาม · p 0..1 = บิน · e = จังหวะ (60/วิ) หลังถึงเป้า ----------
  const run = (g, t, A, back) => { load(); (A === 'Ultimate' ? tree : A === 'Skill1' ? storm : A === 'Skill2' ? bless : attack)(g, t, back) }
  run.load = load
  run.fly = (g, o, p) => { // o: x0 y0 x1 y1 kind n
    const x = o.x0 + (o.x1 - o.x0) * p, y = o.y0 + (o.y1 - o.y0) * p - Math.sin(p * Math.PI) * (o.n % 2 ? 26 : 10), w = Math.atan2(o.y1 - o.y0, o.x1 - o.x0), c = o.n % 2 ? GO : JA; g.save(); g.translate(x, y); g.rotate(w); g.scale(.5, .5)
    glow(g, 0, 0, 110, c, .9); if (o.kind === 'Attack') put(g, -58, 0, 0, 1, o.n % 2 ? -1 : 1, () => spr(g, c === GO ? 'slash-s' : 'slash-c', .24, 290, 290, 1, .5))
    for (let i = 0; i < 9; i++) leaf(g, -20 - i * 26 + Math.sin(p * 20 + i) * 8, Math.sin(p * 13 + i * 1.9) * (14 + i * 4), 42 - i * 2, p * 14 + i, p * 17 + i, i % 3 === 0, 1 - i / 11); g.restore()
  }
  run.land = (g, o, e) => { // ผลตรงเป้า · จบแล้วคืนค่า false
    const T = o.kind === 'storm' ? 66 : o.kind === 'heal' ? 74 : 26; if (e >= T) return false; const z = o.big ? 1.5 : 1; g.save(); g.translate(o.x1, o.y1); g.scale(.5 * z, .5 * z)
    if (o.kind === 'storm') { // พายุหมุนครอบเป้า (จุด 0,0 = เท้าเป้า)
      const A = cl(e / 6) * cl((T - e) / 14), s = .55 + .45 * ease(cl(e / 10)); clock(g, 0, 0, 175 * s, A * .95, 0, 0, .3, .5, e * .05); swirl(g, e * 2.2, 0, -30, 165 * s, 300, 24, A, true)
      put(g, 0, 0, 0, s, s, () => { g.translate(0, -195); spr(g, 'tornado', e / 13 % 1, 330, 420, A, .3) }); swirl(g, e * 2.2, 0, -30, 165 * s, 300, 24, A, false); wave(g, e, 0, 0, 260, 1, .3); wave(g, e - 24, 0, 0, 300, 1, .3); for (const k of [0, 13, 26]) hit(g, e - k, k ? (k - 19) * 7 : 0, -150, 250, k === 13 ? GO : JA, k)
    } else if (o.kind === 'heal') { // วงฮีลใต้เท้าเพื่อน + ลำแสง + ใบไม้ลอยขึ้น
      const A = cl(e / 8) * cl((T - e) / 18); clock(g, 0, 0, 130 + 40 * ease(cl(e / 12)), A, 0, 0, .3, .6, e * .03); glow(g, 0, -150, 240, JA, A * .5); beam(g, 0, -190, Math.PI / 2, 230 * ease(cl(e / 10)) + 20, 150, JA, cl(e / T) * .5, A * .26)
      for (let i = 0; i < 20; i++) { const p = ((e * .9 + i * 6) % 64) / 64; leaf(g, Math.cos(i * 2.4 + p * 3) * (60 + 70 * rnd(i)), -p * 380, 30 + 20 * rnd(i + 1), p * 6 + i, p * 10 + i, i % 2, A * cl(p * 6) * cl((1 - p) * 4)) } wave(g, e, 0, 0, 240, 1, .3)
    } else { hit(g, e, 0, 0, 290, o.n % 2 ? GO : JA, o.n); wave(g, e, 0, 0, 130, .5, 1, 14); sparks(g, e, 0, 0, 14, 0, o.n % 2 ? GO : JA, 3 + o.n); for (let i = 0; i < 9; i++) { const w = i * 2.4, d = 95 * ease(cl(e / 20)); leaf(g, Math.cos(w) * d, Math.sin(w) * d + e * e * .07, 34, e * .2 + i, e * .3 + i, i % 3 === 0, cl((26 - e) / 12)) } }
    g.restore(); return true
  }
  return run
})()

// ฮีโร่ที่มีเอฟเฟกต์ของตัวเอง
const HERO_FX = { 0: KIRAN_FX, 13: SENNA_FX }
// ของที่บินไปหาเป้าในสนาม (ใช้ทั้ง Story และสะพาน) · ms = เวลาบิน
const HeroShot = (() => {
  const add = (a, hero, kind, x0, y0, x1, y1, ms, n = 0, big = false) => (a.hshots ||= []).push({ hero, kind, x0, y0, x1, y1, ms: Math.max(90, ms), n, big, at: performance.now() })
  function draw(g, a, now, sp = 1) { if (!a.hshots?.length) return; a.hshots = a.hshots.filter(o => { const f = HERO_FX[o.hero], q = now - o.at; if (q < 0) return true; if (q < o.ms) { if (o.kind !== 'storm' && o.kind !== 'heal') f.fly(g, o, q / o.ms); return true } return f.land(g, o, (q - o.ms) * .06 * sp) !== false }) }
  return { add, draw }
})()
