// เอฟเฟกต์ของ Kiran ทุกท่า · เครื่องมืออยู่ใน fx-kit.js
const KIRAN_FX = (() => {
  const CU = ['255,122,40', '255,206,130'], SI = ['60,170,255', '190,236,255'], TAU = Math.PI * 2
  const { ease, load, spr, put, glow, slash, hit, beam, ring, wave, sparks, dust, clock, shatter, aura, motes, speed, shards, crack, night, flash, cl } = makeFX('kiran', CU, SI)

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
