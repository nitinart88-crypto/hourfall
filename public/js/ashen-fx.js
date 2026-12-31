// เอฟเฟกต์ของ Ashen: ดวงอาทิตย์เหนือมือ ดาวตก และเพลิงระเบิด · run.orb = ดวงอาทิตย์ตอนยืนและเดิน
const ASHEN_FX = (() => {
  const SU = ['255,120,30', '255,214,120'], GO = ['255,180,50', '255,236,160'], TAU = Math.PI * 2
  const { ease, load, spr, put, glow, hit, beam, wave, sparks, dust, clock, aura, motes, speed, crack, night, flash, cl } = makeFX('ashen', SU, GO, { sun: [220, 220, 16, 8], meteor: [230, 480, 6, 6], boom: [440, 440, 9, 3], clock: [500, 500, 1, 1] }, ['slash-c', 'slash-s', 'ring-c', 'ring-s', 'hand'], ['96,34,14', '40,10,10', '14,4,8'])
  const rnd = n => { const h = Math.sin(n * 12.9898) * 43758.5; return h - Math.floor(h) }
  // วงแหวนทองรอบดวงอาทิตย์ ครึ่งหลังวาดก่อน ครึ่งหน้าวาดทับ
  function rim(g, R, u, front, A) { g.save(); g.globalAlpha *= A; g.lineCap = 'round'; for (const [a, k, s] of [[-.32, 1.75, 1], [.5, 2.05, -1]]) { g.save(); g.rotate(a + .06 * Math.sin(u * .05 * s)); g.scale(1, .3); for (const [w, c] of [[.17, '#6b2a08'], [.10, '#ffc24a'], [.04, '#fff6cf']]) { g.strokeStyle = c; g.lineWidth = R * w; g.beginPath(); g.arc(0, 0, R * k, front ? .08 : Math.PI + .08, front ? Math.PI - .08 : TAU - .08); g.stroke() } const q = (u * .07 * s % TAU + TAU) % TAU; if (q < Math.PI === !!front) { g.fillStyle = '#fff3c0'; g.beginPath(); g.ellipse(Math.cos(q) * R * k, Math.sin(q) * R * k, R * .13, R * .4, 0, 0, 7); g.fill() } g.restore() } g.restore() }
  function sun(g, x, y, R, u, A = 1, ring = 1) { // R = รัศมีลูก
    if (A <= 0 || R < 1) return; glow(g, x, y, R * 2.7, SU, .6 * A); g.save(); g.translate(x, y); if (ring) rim(g, R, u, false, A * ring); const z = R / .27; spr(g, 'sun', (u / 56 % 1 + 1) % 1, z, z, A, .22); if (ring) rim(g, R, u, true, A * ring); g.restore()
  }
  // ถ่านไฟลอยขึ้น
  function embers(g, u, x, y, W, H, n, A) { if (A <= .02) return; g.save(); g.globalCompositeOperation = 'lighter'; for (const c of [0, 1]) { g.fillStyle = `rgba(${SU[c]},${A})`; g.beginPath(); for (let i = c; i < n; i += 2) { const p = ((u * (.7 + .6 * rnd(i)) + i * 5.3) % 46) / 46, z = (3 + 5 * rnd(i + 5)) * Math.min(1, p * 8) * (1 - p), X = x + (rnd(i + 2) - .5) * W + 14 * Math.sin(p * 7 + i), Y = y - H * p; g.moveTo(X, Y - z * 1.5); g.lineTo(X + z, Y); g.lineTo(X, Y + z * 1.5); g.lineTo(X - z, Y) } g.fill() } g.restore() }
  // ดาวตก: หัวอยู่ที่ x,y · a = ทิศที่พุ่ง · z = ความยาวหาง
  const meteor = (g, x, y, a, z, u, A = 1) => put(g, x, y, a - Math.PI / 2, 1, 1, () => { glow(g, 0, 0, z * .34, SU, .8 * A); g.translate(0, -.356 * z); spr(g, 'meteor', (u / 14 % 1 + 1) % 1, z * 230 / 480, z, A, .35) })
  const boom = (g, e, x, y, z, T = 24, rot = 0) => { const p = e / T; if (p < 0 || p >= 1) return; glow(g, x, y, z * .8, SU, cl(1 - p * 1.5)); put(g, x, y, rot, 1, 1, () => spr(g, 'boom', p, z, z, 1, .3)) }
  const erupt = (g, e, x, z, A = 1, T = 26) => put(g, x, 0, 0, 1, 1, () => { g.translate(0, -.4 * z); spr(g, 'erupt', e / T, z, z, A, .3) })
  const path = (at, P, t) => { let k = 0; while (k < P.length - 1 && t >= at[k + 1]) k++; const n = Math.min(P.length - 1, k + 1), u = at[k + 1] > at[k] ? cl((t - at[k] - (at[k + 1] - at[k]) * .35) / ((at[k + 1] - at[k]) * .65)) : 0, s = u * u * (3 - 2 * u); return P[k].map((v, i) => v + (P[n][i] - v) * s) }
  const PA = [[118, -312, 26], [82, -250, 30], [196, -292, 50], [216, -288, 60], [262, -262, 66]] // ทางเดินดวงอาทิตย์ตอนโจมตี

  function attack(g, t, back) {
    const c = HERO_CLIPS[10].Attack, a = c.at[1], s = c.shot, e = t - s, q = cl((t - a) / (s - a)), end = cl((c.len - 4 - t) / 12)
    if (back) { aura(g, t, 0, 10, 1.05, .85 * cl((t - a) / 6) * cl((s + 4 - t) / 6)); clock(g, 0, 0, 110 + 70 * ease(q), cl((t - a) / 6) * end, 0, 0, .3, .35, t * .03); if (e >= 0) for (let k = 0; k < 2; k++) wave(g, e - k * 3, 0, 0, 260 + k * 130, 1, .3, 18); return }
    embers(g, t, 0, 0, 260, 330, 26, q * end)
    if (e < 0) { const [x, y, R] = path(c.at, PA, t); if (q > 0) motes(g, t, x, y, 170, q, 20); sun(g, x, y, R * (1 + .05 * Math.sin(t * .9) * q), t * (1 + q), 1, 1) }
    else { glow(g, 262, -262, 230, SU, cl(1 - e / 14)); hit(g, e, 262, -262, 330, SU); wave(g, e, 280, -262, 170, .38, 1, 15); wave(g, e - 3, 330, -262, 120, .38, 1, 15); sparks(g, e, 262, -262, 24, 0, SU, 4, 1.3); dust(g, e, -110, 1.1); const b = cl((t - c.at[6]) / 9); if (b) sun(g, 128, -300 + 20 * (1 - b), 26 * ease(b), t, b, b) }
  }
  function storm(g, t, back) { // เรียกดาวตก: ตะวันใหญ่ขึ้นด้านหลัง แล้วดึงฟ้าลงมา
    const c = HERO_CLIPS[10].Skill1, a = c.at[1], b = c.at[4], s = c.shot, e = t - s, q = cl((t - a) / (b - a)), end = cl((c.len - 4 - t) / 14)
    if (back) {
      clock(g, 0, 0, 150 + 90 * ease(q) + 60 * ease(cl(e / 8)), cl((t - a) / 8) * end, 0, 0, .3, .3 + .4 * q, t * .02); aura(g, t, 0, 12, 1.05 + .2 * q, cl((t - a) / 6) * cl((s + 2 - t) / 5))
      const A = cl((t - a) / 8) * cl((s + 12 - t) / 10), y = -120 - 260 * ease(cl((t - a) / (b - a + 4))); glow(g, 0, y, 380, SU, .5 * A); g.save(); g.globalAlpha *= A; clock(g, 0, y, 215 * ease(q), .8, 0, 0, 1, .35, -t * .012); g.restore(); sun(g, 0, y, 74 + 62 * ease(q) + 12 * cl((t - b) / 8), t, A, 0)
      for (let k = 0; k < 3; k++) wave(g, e - k * 4, 0, 0, 380 + k * 170, 1, .3, 24); if (e >= 0) { erupt(g, e, -150, 280, .9); erupt(g, e - 2, 130, 320, .9) } return
    }
    embers(g, t, 0, 0, 420, 520, 46, cl((t - a) / 8) * end)
    if (t < a + 6) sun(g, 118, -312 - 60 * cl((t - a) / 6), 26, t, cl(1 - (t - a) / 6)) // ลูกเล็กลอยขึ้นไปรวม
    if (t > c.at[3] - 4 && t < s) { const k = cl((t - c.at[3] + 4) / 8); if (t < b) { glow(g, -178, -398, 90, SU, k); glow(g, 114, -398, 90, SU, k); motes(g, t, -178, -398, 110, k, 10); motes(g, t, 114, -398, 110, k, 10) } else { glow(g, -86, -430, 110, GO, 1); glow(g, 52, -430, 110, GO, 1); motes(g, t, -86, -430, 120, 1, 12); motes(g, t, 52, -430, 120, 1, 12) } }
    if (e >= 0) { flash(g, .32 * cl(1 - e / 4)); hit(g, e, 95, -165, 280, SU); sparks(g, e, 60, -165, 26, -.4, SU, 9, 1.4); dust(g, e, -120, 1.4); dust(g, e, 150, 1.4)
      for (let k = 0; k < 6; k++) { const u = e - 1 - k * 3.4, p = u / 13, d = [0, 210, -120, 120, -210, 40][k]; if (p > 0 && p < 1) meteor(g, -300 - d * .53 + 820 * p, -600 + d * .85 + 510 * p, .556, [250, 190, 300, 220, 260, 320][k], t + k * 3, cl(p * 6) * cl((1 - p) * 5)) } }
    const z = cl((t - c.at[7]) / 7); if (z) sun(g, 118, -312, 26 * ease(z), t, z, z)
  }
  // ไม้ตาย: ก่อดวงอาทิตย์ในฝ่ามือ → ชูขึ้นฟ้าจนเป็นตะวันยักษ์ → ทิ้งลงใส่ศัตรู · [จังหวะที่, x, ความสูง, รัศมี]
  const NV = [[0, 118, 312, 26], [1, 40, 262, 12], [2, 33, 258, 28], [3, 35, 264, 46], [4, 60, 345, 58], [5, -12, 480, 105], [6, -20, 520, 130], [7, 0, 480, 140], [8, 0, 500, 170], [9, 0, 440, 225], [10, 0, 460, 255], [11, 10, 470, 262], [12, 30, 470, 262]]
  function hurl(g, e, t, mx, my) { // ตะวันยักษ์พุ่งไปข้างหน้า
    const p = e / 20, w = p * p, X = mx + 30 + 760 * w, Y = -my - 470 + 330 * w, r = 262 * (1 - .45 * p); if (p < 1) { const A = cl((1 - p) * 4); put(g, X, Y, .42 - Math.PI / 2, 1.3, 1, () => { g.translate(0, -r * 1.9); spr(g, 'meteor', p * 1.9 % 1, r * 2.6, r * 5.2, .8 * A, .3) }); sun(g, X, Y, r, t, A, 0) }
  }
  function nova(g, t, back) {
    const c = HERO_CLIPS[10].Ultimate, T = c.at, [mx, my] = KIRAN_MOVE(c, t), s = c.shot, e = t - s, k = T[1], up = T[8], L = T[13], end = cl((c.len - 6 - t) / 18), q = cl((t - k) / (T[4] - k)), Q = cl((t - T[4]) / (T[10] - T[4]))
    let n = 0; while (n < NV.length - 2 && t >= T[NV[n + 1][0]]) n++
    const a = NV[n], b = NV[n + 1], u0 = cl((t - T[a[0]]) / (T[b[0]] - T[a[0]])), u = u0 * u0 * (3 - 2 * u0), [x, y, R] = [1, 2, 3].map(j => a[j] + (b[j] - a[j]) * u), beat = 1 + .025 * Math.sin(t * .7) * cl(q), big = t >= T[5]
    if (back) {
      night(g, 40, -360, cl((t - 6) / 20) * cl((c.len - 12 - t) / 22), t)
      clock(g, 0, 0, 160 + 110 * ease(q) + 110 * Q, cl((t - k) / 10) * end, 0, 0, .3, .3 + .4 * q, t * .014); aura(g, t, mx, 10 - my, 1.1 + .25 * Q, cl((t - k) / 8) * cl((s + 6 - t) / 8))
      for (const f of [T[4], T[7] + 6]) wave(g, t - f, 0, 0, 520, 1, .3, 24); embers(g, t, 0, 0, 620, 760, 50, cl((t - k) / 12) * end)
      if (big && e < 0) { const X = mx + x, Y = -my - y; glow(g, X, Y, R * 2.4, SU, .5); g.save(); g.globalAlpha *= cl((t - T[8]) / 14); clock(g, X, Y, R * 1.62, .85, 0, 0, 1, .4, t * .012); clock(g, X, Y, R * 1.30, .5, 0, 0, 1, .3, -t * .02); g.restore(); sun(g, X, Y, R * beat, t * .7, 1, cl((T[8] - t) / 10)); }
      if (e >= 0 && e < 6) hurl(g, e, t, mx, my)
      if (t >= L) { const w = t - L; erupt(g, w, mx - 150, 260, .9); erupt(g, w - 2, mx + 190, 300, .9); wave(g, w, mx + 40, 0, 480, 1, .3, 24); crack(g, mx + 60, w, end, 200) }
      return
    }
    embers(g, t + 20, 0, 40, 520, 620, 26, cl((t - k) / 12) * end)
    if (!big) { if (t > k) motes(g, t, x, -y, 220 + 60 * q, q, 26); sun(g, x, -y, R * beat, t * (1 + q), 1, 1); if (t > T[3]) { sparks(g, (t - T[3]) % 9 * 2, x, -y, 8, -Math.PI / 2, SU, t / 9 | 0, .8) } }
    const o = t - T[5]; if (o >= 0 && o < 22) { hit(g, o, -12, -430, 420, GO); wave(g, o, -12, -430, 300, 1, 1, 18); sparks(g, o, -12, -430, 24, -Math.PI / 2, SU, 7, 1.4) }
    if (t >= up) dust(g, t - up, -30, 1.5)
    if (t > T[7] && e < 0) { const w = cl((t - T[7]) / 10) * cl(-e / 4); motes(g, t, mx + x, -my - y, 460, w, 34) }
    if (e >= 0 && e < 22) { flash(g, .4 * cl(1 - e / 4)); if (e >= 6) hurl(g, e, t, mx, my); speed(g, e, mx + 200, -my - 120, 9, 320, .42); hit(g, e, mx + 215, -my - 150, 330, GO); wave(g, e, mx + 240, -my - 160, 230, .5, 1, 16) }
    if (t >= L) { const w = t - L; hit(g, w, mx + 205, -14, 260, SU); sparks(g, w, mx + 120, -14, 22, -Math.PI / 2, SU, 12, 1.3); dust(g, w, mx, 1.6) }
    const z = cl((t - T[15] + 4) / 9); if (z) sun(g, mx + 126, -312, 26 * ease(z), t, z, z)
  }
  function decree(g, t, back) { // ราชโองการ: หลอมดวงอาทิตย์เข้าอก แล้วตะวันขึ้นเป็นมงกุฎด้านหลัง
    const c = HERO_CLIPS[10].Skill2, T = c.at, a = T[1], m = T[5], e = t - m, end = cl((c.len - 6 - t) / 16), q = cl((t - a) / (m - a)), out = ease(cl(e / 14)), beat = Math.max(0, Math.sin((t - T[2]) * .45)) ** 3
    if (back) {
      clock(g, 0, 0, 140 + 100 * ease(q) + 70 * out, cl((t - a) / 10) * end, 0, 0, .3, .3 + .35 * q, t * .014); glow(g, 0, -230, 360 + 120 * out, SU, .45 * q * end); aura(g, t, 0, 12, 1 + .3 * cl((t - T[4]) / 8), cl((t - T[2]) / 10) * end)
      if (e >= -4) { // มงกุฎตะวัน
        const A = cl((e + 4) / 6) * cl((c.len - 12 - t) / 12), y = -200 - 150 * out, R = 150 * out; glow(g, 0, y, 400 * out, GO, .55 * A)
        g.save(); g.globalAlpha *= A; g.translate(0, y); g.rotate(t * .012); for (let i = 0; i < 16; i++) { g.rotate(TAU / 16); const L = (i % 2 ? 1.62 : 2.05) * R * (1 + .04 * Math.sin(t * .3 + i)), w = (i % 2 ? .10 : .15) * R; for (const [k, col] of [[1.25, '#5a2206'], [1, '#ffb63a'], [.45, '#fff2bd']]) { g.fillStyle = col; g.beginPath(); g.moveTo(-w * k, -1.12 * R); g.lineTo(0, -L - (k > 1 ? 7 : 0)); g.lineTo(w * k, -1.12 * R); g.fill() } } g.restore()
        g.save(); g.globalAlpha *= A; clock(g, 0, y, R * 1.22, 1, 0, 0, 1, .4, -t * .015); g.restore(); sun(g, 0, y, R * .78, t, A, 0); for (let k = 0; k < 3; k++) wave(g, e - k * 6, 0, 0, 420 + k * 140, 1, .3, 26)
      }
      return
    }
    embers(g, t, 0, 0, 330 + 160 * out, 420 + 120 * out, 40, cl((t - a) / 10) * end)
    const p = cl((t - a) / 9), h = p * p * (3 - 2 * p), S = 1 - cl((t - T[2]) / 8) // ลูกเล็กลอยเข้าหาอก
    if (t < T[2] + 8) sun(g, 118 - 92 * h, -312 + 62 * h, 26 * (.35 + .65 * S), t * 2, 1, 1 - h)
    if (t >= T[2] && t < T[4]) { motes(g, t, 22, -246, 190, cl((t - T[2]) / 8), 20); glow(g, 22, -246, 90 + 70 * beat, SU, .55 + .45 * beat); for (const f of [0, 14]) wave(g, t - T[2] - f - 3, 22, -246, 150, 1, 1, 14) }
    const o = t - T[4]; if (o >= 0 && o < 24) { hit(g, o, 22, -246, 300, GO); wave(g, o, 0, -210, 320, 1, 1, 18); sparks(g, o, -60, -220, 22, Math.PI, SU, 5, 1.4); dust(g, o, -120, 1.3) }
    if (e >= 0) { flash(g, .25 * cl(1 - e / 4)); hit(g, e, 128, -425, 360, GO); hit(g, e - 2, 128, -425, 250, SU, 1); sparks(g, e, 128, -425, 26, -Math.PI / 2, SU, 8, 1.4); glow(g, 128, -430, 90, GO, cl(1 - e / 26)) }
    const z = cl((t - T[7]) / 7); if (z) sun(g, 126, -312, 26 * ease(z), t, z, z)
  }
  const run = (g, t, A, back) => { load(); (A === 'Attack' ? attack : A === 'Skill2' ? decree : A === 'Ultimate' ? nova : storm)(g, t, back) }
  run.load = load; run.area = true; run.nova = true // ไม้ตายมีผลตรงเป้าของตัวเอง
// ดวงอาทิตย์ตามมือ · โดนตี: กระเด็นจากมือแล้วกลับมา · ล้ม: ตกพื้น กลิ้ง แล้วดับ
  run.orb = (g, p, t, A) => {
    load(); if (A === 'Hit') { const k = Math.sin(Math.PI * cl((t - 2) / 34)); sun(g, 118 + 95 * k, -312 - 26 * k + 40 * k * k, 26 - 8 * k, t * 2); sparks(g, t - 3, 150, -300, 10, -.4, SU, 6, .7); return }
    if (A === 'Death') { const q = cl(t / 22), r = cl((t - 22) / 30), b = Math.abs(Math.sin(Math.PI * cl((t - 22) / 14))) * 34 * (t < 36), R = 26 * (1 - .55 * r), f = cl((62 - t) / 16); if (f <= 0) return; sun(g, 118 + 70 * q + 60 * ease(r), -312 + (312 - 24) * q * q - b + (26 - R) * .9, R, t * 2, f, 1 - q); if (t > 22) { sparks(g, t - 22, 188, -14, 12, -Math.PI / 2, SU, 8, .7); embers(g, t, 230, -10, 60, 130, 12, f * cl((t - 22) / 6)) } return }
    sun(g, p[0] + 8, -p[1] - 42 - 5 * Math.sin(t * .045), 26, t)
  }
  run.fly = (g, o, p) => { // ดวงอาทิตย์พุ่งพร้อมหางเพลิง
    const x = o.x0 + (o.x1 - o.x0) * p, y = o.y0 + (o.y1 - o.y0) * p - Math.sin(p * Math.PI) * 10, w = Math.atan2(o.y1 - o.y0, o.x1 - o.x0); g.save(); g.translate(x, y); g.scale(.5, .5); put(g, 0, 0, w - Math.PI / 2, 1.25, 1, () => { const z = 330 * (.6 + .4 * cl(p * 3)); g.translate(0, -.356 * z); spr(g, 'meteor', p * 2 % 1, z * 230 / 480, z, 1, .45) }); sun(g, 0, 0, 50, p * 60, 1, 0); g.restore()
  }
  run.land = (g, o, e) => {
    const T = o.kind === 'nova' ? 84 : o.kind === 'storm' ? 70 : o.kind === 'heal' ? 74 : 28; if (e >= T) return false; const z = o.big ? 1.5 : 1; g.save(); g.translate(o.x1, o.y1); g.scale(.5 * z, .5 * z)
    if (o.kind === 'nova') { // ตะวันยักษ์ร่วงทับ ยุบตัว แล้วระเบิด
      const A = cl(e / 6) * cl((T - e) / 16), p = cl(e / 14), w = p * p, k = e - 14, sh = cl(k / 6); clock(g, 0, 0, 200 * (.6 + .4 * ease(cl(e / 9))), A, 0, 0, .3, .6, e * .05); glow(g, 0, -90, 380, SU, .6 * A)
      if (k < 7) { const R = 135 * (1 - .8 * sh * sh), X = -520 * (1 - w), Y = -110 - 760 * (1 - w); if (k < 0) put(g, X, Y, .97 - Math.PI / 2, 1.3, 1, () => { g.translate(0, -R * 1.9); spr(g, 'meteor', e / 14 % 1, R * 2.6, R * 5.2, .85, .3) }); sun(g, X, Y, R, e * 2, cl(e / 4), 0); if (k >= 0) motes(g, e * 2, 0, -110, 300, 1, 30) }
      if (k >= 0) { crack(g, 0, k, cl((T - e) / 14), 260); wave(g, k, 0, 0, 300, 1, .3, 18) }
      const b = k - 6; if (b >= 0) { flash(g, .3 * cl(1 - b / 4)); for (let i = 0; i < 3; i++) wave(g, b - i * 5, 0, 0, 440 + i * 130, 1, .3, 24); erupt(g, b, -150, 380); erupt(g, b - 2, 150, 380); erupt(g, b, 0, 620); boom(g, b, 0, -150, 760, 34); boom(g, b - 5, -170, -90, 340, 24, 1); boom(g, b - 12, 110, -330, 440, 26, 2.4); hit(g, b, 0, -130, 620, GO); sparks(g, b, 0, -120, 34, -Math.PI / 2, SU, 31, 1.9); sparks(g, b - 4, 0, -100, 24, -Math.PI / 2, GO, 47, 1.5) }
      embers(g, e * 1.3, 0, 0, 340, 480, 46, cl((e - 14) / 8) * cl((T - e) / 16))
    } else if (o.kind === 'storm') { // ดาวตกสามลูก ลูกสุดท้ายใหญ่สุด
      const A = cl(e / 6) * cl((T - e) / 14); clock(g, 0, 0, 170 * (.6 + .4 * ease(cl(e / 9))), A * .95, 0, 0, .3, .5, e * .05); glow(g, 0, -60, 220, SU, .5 * A)
      const D = [[2, -50, 210, 250], [13, 55, 230, 270], [24, 0, 400, 520]]
      D.forEach(([d, X, m, b], k) => { const p = (e - d) / 11, h = k === 2 ? -70 : -40, u = e - d - 11; if (p > 0 && p < 1) meteor(g, X - 330 * (1 - p), h - 620 * (1 - p), 1.08, m, e + k * 4, cl(p * 5)); if (u >= 0) { wave(g, u, X, 0, k === 2 ? 380 : 220, 1, .3, 20); erupt(g, u, X, k === 2 ? 470 : 280); boom(g, u, X, h - 30, b, k === 2 ? 30 : 22, k * 2.1); hit(g, u, X, h - 20, b * .8, GO, k); sparks(g, u, X, h, k === 2 ? 28 : 14, -Math.PI / 2, SU, 5 + k * 9, k === 2 ? 1.5 : 1); if (k === 2) { flash(g, .22 * cl(1 - u / 3)); crack(g, 0, u, cl((T - e) / 12), 170) } } })
      embers(g, e * 1.4, 0, 0, 260, 380, 34, cl((e - 12) / 8) * cl((T - e) / 14))
    } else if (o.kind === 'heal') { // พลังตะวันแผ่ใต้เท้า + ลูกตะวันเล็กสามลูกโคจร
      const A = cl(e / 8) * cl((T - e) / 18); clock(g, 0, 0, 130 + 40 * ease(cl(e / 12)), A, 0, 0, .3, .5, e * .03); aura(g, e, 0, 10, .85, .3 * A); for (let k = 0; k < 3; k++) wave(g, e - k * 14, 0, 0, 240 + k * 25, 1, .3); embers(g, e, 0, 0, 240, 420, 36, A)
      for (let k = 0; k < 3; k++) { const w = e * .09 + k * TAU / 3, s = Math.sin(w); sun(g, Math.cos(w) * 128, -90 - 90 * cl(e / 50) + s * 34, 15 + 4 * s, e + k * 9, A * (.7 + .3 * s), 0) }
    } else { boom(g, e, 0, 0, 330, 26, o.n); hit(g, e, 0, 0, 340, GO, o.n); wave(g, e, 0, 0, 170, .5, 1, 14); wave(g, e - 3, 0, 0, 220, .5, 1, 16); sparks(g, e, 0, 0, 24, 0, SU, 3 + o.n, 1.2); embers(g, e * 1.5, 0, 60, 200, 220, 20, cl((28 - e) / 12)) }
    g.restore(); return true
  }
  return run
})()
