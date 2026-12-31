// เอฟเฟกต์ของ Voss: ทรายทองกับพลังสีเลือด · run = รอบตัว · run.fly / run.land = ของที่บินไปหาเป้าและผลตรงเป้า
const VOSS_FX = (() => {
  const BL = ['255,60,60', '255,190,150'], GO = ['255,180,50', '255,236,160'], TAU = Math.PI * 2
  const { ease, load, spr, put, glow, slash, hit, beam, wave, sparks, dust, clock, aura, motes, speed, shards, crack, flash, cl } = makeFX('voss', BL, GO, { glass: [300, 460, 1, 1], clock: [500, 500, 1, 1] }, ['ring-c', 'ring-s', 'hand'], ['70,14,34', '32,6,20', '12,2,8'])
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
  const run = (g, t, A, back) => { load(); (A === 'Skill1' ? slam : A === 'Skill2' ? gift : attack)(g, t, back) }
  run.load = load; run.area = true // สกิลโจมตีทุกใบใช้ผลเต็มตัวตรงเป้า
  run.fly = (g, o, p) => { // ดาวหางทราย
    const x = o.x0 + (o.x1 - o.x0) * p, y = o.y0 + (o.y1 - o.y0) * p - Math.sin(p * Math.PI) * 14, w = Math.atan2(o.y1 - o.y0, o.x1 - o.x0); g.save(); g.translate(x, y); g.rotate(w); g.scale(.5, .5); glow(g, 0, 0, 150, BL, 1)
    put(g, -130, 0, 0, 1, 1, () => spr(g, 'lance', .2, 380, 200, 1, .4)); glass(g, 0, 0, 104, p * 16, 1, .4); grains(g, 60, 1, i => [-30 - rnd(i) * 300 * Math.min(1, p * 3), (rnd(i + 4) - .5) * 100 * (.4 + rnd(i)), 5 + 5 * rnd(i + 2)]); g.restore()
  }
  run.land = (g, o, e) => {
    const T = o.kind === 'storm' ? 66 : o.kind === 'heal' ? 74 : 26; if (e >= T) return false; const z = o.big ? 1.5 : 1; g.save(); g.translate(o.x1, o.y1); g.scale(.5 * z, .5 * z)
    if (o.kind === 'storm') { // นาฬิกาทรายกดทับแล้วแตก + ทรายปะทุ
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
