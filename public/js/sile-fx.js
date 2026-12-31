// เอฟเฟกต์ของ Sile: ผีเสื้อกระจกสี ละอองพิษม่วงกับเขียวมินต์ · run.orb = ผีเสื้อเกาะปลายนิ้ว
const SILE_FX = (() => {
  const VI = ['196,70,250', '248,214,255'], MI = ['50,220,180', '206,255,240'], TAU = Math.PI * 2
  const { ease, load, spr, put, glow, slash, hit, wave, sparks, dust, clock, aura, motes, crack, night, flash, cl } = makeFX('sile', VI, MI, { fly: [303, 411, 8, 4], wing: [440, 840, 1, 1], clock: [500, 500, 1, 1] }, ['ring-c', 'ring-s', 'hand', 'beam-c', 'beam-s'], ['58,16,84', '26,8,48', '9,4,22'])
  const rnd = n => { const h = Math.sin(n * 12.9898) * 43758.5; return h - Math.floor(h) }, smooth = p => p * p * (3 - 2 * p), lerp = (a, b, p) => a.map((v, i) => v + (b[i] - v) * p)
  // ผีเสื้อ: จุดยึด = อก · f = ภาพ 0-7 (-1 = กระพือปีกตามเวลา) · z = ความกว้างช่องภาพ · face -1 = หันซ้าย
  function fly(g, x, y, z, f, t, A = 1, rot = 0, face = 1, lit = .12) { if (A <= .02 || z < 2) return; if (f < 0) f = Math.floor(((t % 16) + 16) % 16 / 4); const k = z / 303; put(g, x, y, rot, face, 1, () => { g.translate(-84 * k, -36 * k); spr(g, 'fly', (f + .5) / 8, z, z * 411 / 303, A, lit) }) }
  // เกาะนิ้ว: หุบกางปีกช้า ๆ (ไม่ใช้ภาพปีกลง เพราะจะบังนิ้ว)
  const REST = [0, 0, 0, 3, 1, 1, 3, 0], Z = 118
  const perch = (g, x, y, t, sp = 1) => fly(g, x + 26, y - 13, Z, REST[Math.floor(((t * sp / 9) % 8 + 8) % 8)], 0)
  // ปีกยักษ์สองข้างด้านหลัง: open 0 = พับ 1 = กาง · h = ความสูงปีก
  function wings(g, x, y, h, open, A, lit = .18) { if (A <= .02) return; const w = h * 440 / 840, o = .06 + .94 * open; for (const k of [-1, 1]) put(g, x, y, k * (-.32 + .32 * open), k * o, 1, () => { g.translate(w / 2, h * 20 / 840); spr(g, 'wing', 0, w, h, A, lit) }) }
  // ก้อนควันพิษ (สีทึบ เห็นชัดบนฉากสว่าง)
  const pf = {}, puff = (g, x, y, R, k, A) => { if (A <= .02) return; const c = k ? '30,150,124' : '128,36,176'; if (!pf[k]) { const e = pf[k] = document.createElement('canvas'); e.width = e.height = 128; const q = e.getContext('2d'), G = q.createRadialGradient(58, 54, 0, 64, 64, 64); G.addColorStop(0, k ? 'rgba(74,206,170,.72)' : 'rgba(178,84,226,.72)'); G.addColorStop(.4, `rgba(${c},.58)`); G.addColorStop(.75, `rgba(${c},.28)`); G.addColorStop(1, `rgba(${c},0)`); q.fillStyle = G; q.fillRect(0, 0, 128, 128) } const a = g.globalAlpha; g.globalAlpha = a * cl(A); g.drawImage(pf[k], x - R, y - R, R * 2, R * 2); g.globalAlpha = a }
  function cloud(g, e, x, y, R, n, A, sd = 0, T = 60) { if (e < 0 || e >= T) return; const p = e / T; for (let i = 0; i < n; i++) { const a = rnd(i + sd) * TAU + e * .012 * (i % 2 ? 1 : -1), d = R * (.15 + .85 * rnd(i * 3 + sd)) * ease(cl(p * 2.2)); puff(g, x + Math.cos(a) * d, y + Math.sin(a) * d * .5 - 60 * p * rnd(i + 9), R * (.34 + .3 * rnd(i * 5 + sd)) * (.55 + .6 * ease(p)), i % 3 === 0 ? 1 : 0, A * cl(p * 10) * cl((1 - p) * 1.7)) } }
  // ละอองพิษ: หมอกม่วงมินต์ลอยขึ้นช้า ๆ
  function mist(g, e, x, y, R, n, A, sd = 0, T = 44) { if (e < 0 || e >= T || A <= 0) return; const p = e / T; for (let i = 0; i < n; i++) { const a = rnd(i + sd) * TAU, d = R * (.25 + .75 * rnd(i * 3 + sd)) * ease(cl(p * 1.5)); glow(g, x + Math.cos(a) * d, y + Math.sin(a) * d * .6 - 70 * p * rnd(i + 9), R * (.32 + .3 * rnd(i * 5 + sd)) * (.6 + .6 * p), i % 2 ? MI : VI, A * .55 * cl(p * 8) * cl((1 - p) * 1.8)) } }
  // ฝุ่นปีก: เกล็ดเล็กร่วงแกว่ง
  function scales(g, e, x, y, R, n, sd, T = 46) { if (e < 0 || e >= T) return; const p = e / T; g.save(); for (let i = 0; i < n; i++) { const a = rnd(i + sd) * TAU, d = R * (.3 + .9 * rnd(i * 7 + sd)) * ease(cl(p * 2)), X = x + Math.cos(a) * d + 12 * Math.sin(e * .16 + i), Y = y + Math.sin(a) * d * .8 + 95 * p * p, w = (3 + 5 * rnd(i * 3)) * (1 - .5 * p), k = Math.abs(Math.cos(e * .2 + i * 2)); g.globalAlpha = cl((1 - p) * 2); g.fillStyle = `rgb(${(i % 3 ? VI : MI)[1]})`; g.beginPath(); g.moveTo(X, Y - w * 1.6); g.lineTo(X + w * (.25 + k), Y); g.lineTo(X, Y + w * 1.6); g.lineTo(X - w * (.25 + k), Y); g.fill() } g.restore() }
  // ฝูงผีเสื้อเล็กแตกกระจายบินขึ้น
  function scatter(g, e, x, y, n, pow, sd = 0, T = 40, z = 58) { if (e < 0 || e >= T) return; const p = e / T, q = ease(p); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + ((i + .5) / n - .5) * 4.4 + (rnd(i + sd) - .5) * .4, d = (150 + 170 * rnd(i * 3 + sd)) * pow * q, c = Math.cos(a), X = x + c * d + 16 * Math.sin(e * .24 + i * 2), Y = y + Math.sin(a) * d - 90 * p * p; fly(g, X, Y, z * (.7 + .6 * rnd(i * 5 + sd)) * (1 - .25 * p), -1, e * 1.9 + i * 3, cl((1 - p) * 2.4), -.35 * c * (c < 0 ? -1 : 1), c < 0 ? -1 : 1, .25) } }

  // ปลายนิ้วของแต่ละภาพในท่าโจมตี
  const TIP = [[110, -279], [50, -300], [-14, -288], [186, -248], [222, -248], [214, -248], [130, -160], [104, -280]]
  const at = (c, t) => { let f = 0; while (f < c.at.length - 1 && t >= c.at[f + 1]) f++; return f }
  function attack(g, t, back) {
    const c = HERO_CLIPS[9].Attack, a = c.at[1], s = c.shot, e = t - s, q = cl((t - a) / (s - a)), end = cl((c.len - 4 - t) / 12), [TX, TY] = TIP[at(c, t)]
    // ฝูงผีเสื้อเล็กบินวนรอบตัว ครึ่งหลังอยู่หลังตัว แล้วรวมที่ปลายนิ้ว
    const swarm = front => { if (e >= 0) return; for (let k = 0; k < 7; k++) { const z = cl((t - a - k * 1.6) / 6); if (z <= 0) continue; const w = -.4 + k * TAU / 7 - t * .17, sn = Math.sin(w), j = smooth(cl((t - s + 9) / 8)); if (sn > 0 !== front) continue; const R = 175 - 20 * q, [x, y] = lerp([Math.cos(w) * R, -205 - 75 * Math.sin(k * 2.3) + sn * 46], [200, -258], j); fly(g, x, y, (52 + 12 * (k % 3)) * z * (1 - .35 * j), -1, t * 1.8 + k * 3, z, 0, sn > 0 ? -1 : 1, .25) } }
    if (back) {
      clock(g, 0, 0, 120 + 70 * ease(q), cl((t - a) / 6) * end, 0, 0, .3, .32, t * .02); aura(g, t, 0, 10, 1.02, .7 * cl((t - a) / 6) * cl((s + 3 - t) / 6)); glow(g, 0, -230, 260, VI, .4 * q * cl((s + 8 - t) / 8)); swarm(false)
      for (let k = 0; k < 2; k++) wave(g, e - k * 4, 0, 0, 250 + k * 130, 1, .3, 18); return
    }
    if (e < 0) {
      // ผีเสื้อตัวหลักผละจากนิ้ว วนหน้าเหนือหัว แล้วมาเล็งข้างหน้า
      const w = smooth(q), th = .15 - w * (TAU + .15), [x, y] = q <= 0 ? [136, -292] : lerp([136, -292], [Math.cos(th) * 165 + 20 * w, -452 + Math.sin(th) * -40 + 172 * smooth(cl((q - .72) / .28))], cl(q * 6))
      swarm(true); if (q > 0) { motes(g, t, TX, TY, 130, q, 14); glow(g, TX, TY, 46 + 55 * q, VI, q); glow(g, x, y, 95, MI, .5 * q) }
      fly(g, x, y, Z * (1 + .3 * w), t > s - 5 ? 4 : q <= 0 ? 0 : -1, t * 1.7, 1, q <= 0 ? 0 : -.12, q <= 0 || Math.sin(th) < 0 || t > s - 7 ? 1 : -1)
    } else {
      const X = 236, Y = -250; glow(g, X, Y, 150, VI, .8 * cl(1 - e / 11)); hit(g, e, X, Y, 270, VI); hit(g, e - 2, X, Y, 180, MI, 1); wave(g, e, X + 20, Y, 140, .4, 1, 15); sparks(g, e, X, Y, 16, 0, MI, 4, 1.1); mist(g, e, X, Y, 95, 6, 1, 3, 30); scales(g, e, X - 10, Y, 120, 16, 5, 32); dust(g, e, -120, 1)
      const b = cl((t - s - 16) / (c.len - s - 18)); if (b > 0) { const [x, y] = lerp([330, -470], [136, -292], smooth(b)); fly(g, x + 22 * Math.sin(b * 9), y, Z, b > .96 ? 0 : -1, t * 1.6, cl(b * 5), -.1 * (1 - b), b < .82 ? -1 : 1); scales(g, (t - s - 16) * 1.6, x, y, 40, 6, 8, 40) }
    }
  }
  // ปีกนับพัน: ห่อตัวด้วยผ้าคลุม ฝูงผีเสื้อมารวม แล้วกางปีกยักษ์ปล่อยทั้งฝูง
  function thousand(g, t, back) {
    const c = HERO_CLIPS[9].Skill1, T = c.at, a = T[1], w = T[2], o = T[4], s = c.shot, e = t - s, q = cl((t - a) / (o - a)), end = cl((c.len - 4 - t) / 14), u = t - o
    // ฝูงหมุนเข้าหาตัว แล้วแตกออกตอนกางปีก
    const swarm = front => { if (t < a || u > 14) return; for (let k = 0; k < 16; k++) { const z = cl((t - a - k * .9) / 7); if (z <= 0) continue; const W = k * 2.399 - t * (.1 + .05 * (k % 3)), sn = Math.sin(W); if (sn > 0 !== front) continue; const R = 330 - 215 * smooth(q) + (u > 0 ? 330 * ease(cl(u / 14)) : 0); fly(g, Math.cos(W) * R, -70 - 300 * rnd(k) + sn * 40, 50 + 22 * rnd(k + 3), -1, t * 2 + k * 3, z * (u > 0 ? cl(1 - u / 14) : 1), 0, sn > 0 ? -1 : 1, .25) } }
    if (back) {
      clock(g, 0, 0, 150 + 90 * ease(q) + 70 * ease(cl(u / 8)), cl((t - a) / 8) * end, 0, 0, .3, .3 + .4 * q, t * .016); aura(g, t, 0, 12, 1.05 + .2 * q, cl((t - a) / 6) * cl((s + 2 - t) / 5)); glow(g, 0, -230, 360, VI, .5 * q * cl((s + 12 - t) / 10))
      if (u > -3) { const op = u < 0 ? .04 : ease(cl(u / 7)) * (1 - .55 * Math.sin(Math.PI * cl((e + 2) / 9))), A = cl((u + 3) / 4) * cl((s + 26 - t) / 14); wings(g, 0, -262, 760, op, A, .25) }
      swarm(false); for (const f of [o, s]) for (let k = 0; k < 2; k++) wave(g, t - f - k * 5, 0, 0, 360 + k * 170, 1, .3, 24); scales(g, u, 0, -290, 330, 46, 3, 60); return
    }
    swarm(true)
    if (t < o) { const p = cl((t - a) / 12), [x, y] = lerp([136, -292], [20, -520], smooth(p)); fly(g, x, y, Z, t < a ? 0 : -1, t * 1.6, cl((o - t) / 5), 0, 1); if (t > w) { const k = cl((t - w) / 12); motes(g, t, 0, -200, 260, k, 22); glow(g, 0, -190, 150, MI, .55 * k) } }
    if (u >= 0 && e < 0) { flash(g, .16 * cl(1 - u / 4)); glow(g, 0, -250, 220, VI, cl(1 - u / 9)); sparks(g, u, 0, -250, 22, -Math.PI / 2, MI, 5, 1.5) }
    if (e >= 0) {
      const X = 218, Y = -262; flash(g, .2 * cl(1 - e / 4)); glow(g, X, Y, 190, VI, .85 * cl(1 - e / 13)); hit(g, e, X, Y, 340, VI); hit(g, e - 2, X, Y, 230, MI, 1); wave(g, e, X + 20, Y, 180, .4, 1, 16); wave(g, e - 5, X + 80, Y, 220, .4, 1, 18); cloud(g, e, X + 40, Y, 110, 7, .7, 2, 34); dust(g, e, -150, 1.5)
      for (let k = 0; k < 22; k++) { const p = (e - k * .9) / 24; if (p <= 0 || p >= 1) continue; const y = Y + (rnd(k) - .5) * 300 * Math.sin(Math.PI * Math.min(1, p * .8)) + 16 * Math.sin(e * .4 + k); fly(g, X - 40 + 900 * p ** 1.35, y, 56 + 50 * rnd(k + 4), p < .35 ? 5 : -1, e * 2.4 + k * 3, cl(p * 8) * cl((1 - p) * 4), 0, 1, .25) }
      const b = cl((e - 26) / (c.len - s - 29)); if (b > 0) { const [x, y] = lerp([300, -500], [136, -292], smooth(b)); fly(g, x + 20 * Math.sin(b * 9), y, Z, b > .96 ? 0 : -1, t * 1.6, cl(b * 5), 0, b < .8 ? -1 : 1) }
    }
  }
  // เกล็ดพิษ: เปิดขวดนาฬิกาทราย เทผงพิษลงฝ่ามือ แล้วเป่าใส่ศัตรู
  const PALM = [[110, -285], [0, -165], [112, -262], [92, -274], [136, -262], [130, -260], [60, -315], [106, -282]]
  function venom(g, t, back) {
    const c = HERO_CLIPS[9].Skill2, T = c.at, a = T[1], s = c.shot, e = t - s, q = cl((t - a) / (s - a)), end = cl((c.len - 4 - t) / 14), f = at(c, t), [X, Y] = PALM[f]
    if (back) { clock(g, 0, 0, 135 + 80 * ease(q), cl((t - a) / 8) * end, 0, 0, .3, .3 + .3 * q, -t * .015); aura(g, t, 0, 10, 1.02, .75 * cl((t - a) / 8) * cl((s + 22 - t) / 14)); glow(g, 40, -230, 280, MI, .4 * q * end); for (let k = 0; k < 2; k++) wave(g, e - k * 5, 0, 0, 280 + k * 140, 1, .3, 22); return }
    const b = cl((t - T[6]) / (c.len - T[6] - 3)), up = smooth(cl((t - a) / 12)), h = [30 + 42 * Math.sin(t * .07), -486 + 14 * Math.sin(t * .13)], [bx, by] = lerp(lerp([136, -292], h, up), [136, -292], smooth(b)); fly(g, bx, by, Z, (t < a || b > .96) ? 0 : -1, t * 1.3, 1, 0, b > 0 || Math.cos(t * .07) > 0 || up < 1 ? 1 : -1); if (t > a && b <= 0) scales(g, t % 40, bx, by, 34, 7, 4, 40)
    if (f === 1) { const p = cl((t - a) / 6); glow(g, X, Y, 90, MI, p); motes(g, t, X, Y, 130, p, 14); for (let i = 0; i < 6; i++) { const w = ((t - a) / 12 + i / 6) % 1; puff(g, lerp([X, Y], [118, -270], w)[0], lerp([X, Y], [118, -270], w)[1] - 60 * Math.sin(w * Math.PI), 13 + 8 * w, i % 2, p * Math.sin(w * Math.PI)) } }
    if (f === 2 || f === 3) { const p = cl((t - T[2]) / 14), R = 26 + 26 * p; for (let i = 0; i < 6; i++) { const w = i * TAU / 6 + t * .2; puff(g, X + Math.cos(w) * R * .6, Y - 22 - 10 * p + Math.sin(w) * R * .34, R * .75, i % 3 === 0 ? 1 : 0, .9) } glow(g, X, Y - 26, 70 + 40 * p, VI, .8); motes(g, t, X, Y - 26, 150, p, 14) }
    if (e >= 0) { // ลมหายใจพิษเป็นกรวย
      const on = cl((s + 26 - t) / 8); glow(g, X + 20, Y - 6, 110, VI, .7 * on)
      for (let i = 0; i < 62; i++) { const p = (e - i * .51) / 26; if (p <= 0 || p >= 1) continue; const v = (rnd(i) - .5) * 2, x = X + 26 + 640 * p ** .85, y = Y - 8 + v * 150 * p + 10 * Math.sin(e * .3 + i); puff(g, x, y, 20 + 88 * p, i % 3 === 0 ? 1 : 0, .75 * cl(p * 7) * cl((1 - p) * 1.8)) }
      for (let i = 0; i < 9; i++) { const p = (e - 2 - i * 2.4) / 24; if (p > 0 && p < 1) fly(g, X + 30 + 640 * p, Y + (rnd(i + 3) - .5) * 220 * p + 14 * Math.sin(e * .4 + i), 50 + 20 * rnd(i), -1, e * 2.2 + i * 3, cl(p * 7) * cl((1 - p) * 4), 0, 1, .25) }
      for (let k = 0; k < 3; k++) scales(g, e - k * 8, X + 130 + k * 90, Y, 120, 16, 9 + k, 40)
    }
    if (f === 6) { const p = cl(1 - (t - T[6]) / 12); glow(g, X, Y, 60, MI, p); hit(g, t - T[6] - 2, X, Y, 90, MI) }
  }
  // พายุปีกนับพันที่ตัวศัตรู: ฝูงหมุนรัดเป็นเกลียว ปีกยักษ์กางแล้วระเบิด
  function storm(g, o, e) {
    const T = 72; if (e >= T) return false; const z = o.big ? 1.5 : 1, b = e - 28, A = cl(e / 6) * cl((T - e) / 16); g.save(); g.translate(o.x1, o.y1); g.scale(.5 * z, .5 * z)
    clock(g, 0, 0, 200 * (.6 + .4 * ease(cl(e / 9))), A, 0, 0, .3, .5, e * .05); glow(g, 0, -130, 300, VI, .5 * A)
    if (b > -7) wings(g, 0, -150, 440, ease(cl((b + 7) / 9)), cl((b + 7) / 4) * cl((22 - b) / 12) * .9, .2)
    const ring = front => { for (let k = 0; k < 20; k++) { const v = cl((e - k * .4) / 6) * (b > 0 ? cl(1 - b / 16) : 1); if (v <= 0) continue; const w = k * 2.399 + e * .3, sn = Math.sin(w); if (sn > 0 !== front) continue; const h = k / 20, R = 95 + 95 * h + (b > 0 ? 300 * ease(cl(b / 16)) : 20 * Math.sin(e * .2 + k)); fly(g, Math.cos(w) * R, -14 - 330 * h + sn * 30, 50 + 22 * rnd(k), -1, e * 2.4 + k * 3, v, 0, sn > 0 ? -1 : 1, .25) } }
    ring(false); cloud(g, e, 0, -100, 170, 9, .55, 4, T)
    for (const [n, u] of [e, e - 14].entries()) { slash(g, u, 0, -120, 170, n ? 2.4 : -2.3, n ? -.7 : .8, n ? MI : VI, 16); hit(g, u, n ? 30 : -20, -120, 270, n ? MI : VI, n); sparks(g, u, 0, -120, 14, -Math.PI / 2, MI, n + 2, 1.1) }
    ring(true)
    if (b >= 0) { flash(g, .18 * cl(1 - b / 3)); put(g, 0, 0, 0, 1, 1, () => { g.translate(0, -.4 * 470); spr(g, 'erupt', b / 26, 470, 470, 1, .3) }); hit(g, b, 0, -135, 470, VI); hit(g, b - 2, 0, -135, 320, MI, 1); for (let k = 0; k < 2; k++) wave(g, b - k * 5, 0, 0, 380 + k * 120, 1, .3, 22); scatter(g, b, 0, -140, 11, 1.3, 21, 42, 74); scales(g, b, 0, -140, 260, 40, 8, 44); sparks(g, b, 0, -130, 24, -Math.PI / 2, MI, 5, 1.5) }
    g.restore(); return true
  }
  function toxic(g, o, e) { // กลุ่มควันพิษเกาะตัว ผีเสื้อกางปีกทับ
    const T = 64; if (e >= T) return false; const z = o.big ? 1.5 : 1; g.save(); g.translate(o.x1, o.y1); g.scale(.5 * z, .5 * z); cloud(g, e, 0, 20, 185, 26, .8, 3 + o.n * 7, T); hit(g, e, 0, 0, 260, MI, o.n); wave(g, e, 0, 0, 160, .7, 1, 15)
    for (let i = 0; i < 9; i++) { const p = ((e - i * 5) / 26); if (p > 0 && p < 1) { const x = (rnd(i + o.n) - .5) * 230, y = 70 - 200 * p, r = 6 + 11 * rnd(i * 3); g.strokeStyle = `rgba(${MI[1]},${.9 * (1 - p)})`; g.fillStyle = `rgba(${VI[0]},${.35 * (1 - p)})`; g.lineWidth = 2.5; g.beginPath(); g.arc(x + 8 * Math.sin(e * .2 + i), y, r * (.6 + .6 * p), 0, TAU); g.fill(); g.stroke() } } // ฟองพิษ
    scales(g, e, 0, 0, 190, 24, 5 + o.n, T); scatter(g, e - 3, 0, 0, 5, .9, 31 + o.n * 4, 44); g.restore(); return true
  }
  // เศษกระจกสี: ชิ้นสามเหลี่ยมไล่สี พลิกตัวแล้วตก
  const GL = [['#ffd9ff', '#c04cf2'], ['#d8fff2', '#2fc8a4'], ['#e6d9ff', '#7c4cf0'], ['#ffe9a8', '#e89a24']]
  function smash(g, e, x, y, n, pow, sd = 0, T = 44, z = 34) { if (e < 0 || e >= T) return; const p = e / T, A = cl((1 - p) * 2.2); g.save(); g.lineJoin = 'round'; for (let i = 0; i < n; i++) { const a = rnd(i + sd) * TAU, v = (90 + 330 * rnd(i * 3 + sd)) * pow * ease(p), r = z * (.45 + .9 * rnd(i * 7 + sd)) * (1 - .25 * p), w = a + e * (.09 + .2 * rnd(i)) * (i % 2 ? 1 : -1), k = Math.cos(e * .2 + i * 1.3), c = GL[i % 9 === 8 ? 3 : i % 3]; g.save(); g.translate(x + Math.cos(a) * v, y + Math.sin(a) * v * .85 + 330 * p * p); g.rotate(w); g.scale(Math.abs(k) < .12 ? .12 : k, 1); g.globalAlpha = A; const G = g.createLinearGradient(-r, -r, r, r); G.addColorStop(0, c[0]); G.addColorStop(1, c[1]); g.fillStyle = G; g.strokeStyle = '#2a0a3c'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -r); g.lineTo(r * (.55 + .3 * rnd(i + 5)), r * .5); g.lineTo(-r * (.4 + .4 * rnd(i + 8)), r * .75); g.closePath(); g.stroke(); g.fill(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.6; g.stroke(); g.restore() } g.restore() }
  // ลูกกลมผีเสื้อ: ฝูงหมุนเป็นทรงกลม · front = ครึ่งหน้า
  function sphere(g, t, x, y, R, n, z, A, front) { for (let k = 0; k < n; k++) { const h = 1 - 2 * (k + .5) / n, w = k * 2.399 + t * (.13 + .03 * (k % 3)), sn = Math.sin(w), r = Math.sqrt(1 - h * h); if (sn > 0 !== front) continue; fly(g, x + Math.cos(w) * r * R, y + h * R * .95 + sn * r * R * .2, z * (.8 + .25 * sn) * (.85 + .4 * rnd(k)), -1, t * 2.2 + k * 3, A, 0, sn > 0 ? -1 : 1, .22) } }
  // ไม้ตาย พิธีศพผีเสื้อ: ถอดแว่น ดักแด้แสง กางปีกพันบาน ลอยเรียกฝูงเป็นลูกกลม แล้วกำมือบดให้แตก
  function funeral(g, t, back) {
    const c = HERO_CLIPS[9].Ultimate, T = c.at, [mx, my] = KIRAN_MOVE(c, t), s = c.shot, e = t - s, end = cl((c.len - 6 - t) / 18), co = cl((t - T[4]) / 10), o = t - T[6], up = t - T[8], gone = cl((T[13] + 10 - t) / 14)
    if (back) {
      night(g, 40, -340, cl((t - T[1]) / 20) * cl((c.len - 10 - t) / 22), t)
      if (t > T[3]) { const A = cl((t - T[3]) / 14) * gone, R = 300 + 60 * ease(cl(o / 12)); glow(g, 0, -300, 640, VI, .5 * A); g.save(); g.globalAlpha *= A * .92; clock(g, mx * .5, -330, R, 1, 0, 0, 1, .3 + .25 * cl(o / 10), t * .008); g.restore() }
      clock(g, 0, 0, 160 + 120 * ease(cl((t - T[1]) / 30)) + 80 * ease(cl(o / 10)), cl((t - T[1]) / 10) * end, 0, 0, .3, .3 + .3 * co, t * .013); aura(g, t, mx, 12 - my, 1.1, .8 * cl((t - T[1]) / 8) * cl((s + 6 - t) / 8))
      for (const f of [T[4] + 4, T[6], T[8], s]) for (let k = 0; k < 2; k++) wave(g, t - f - k * 5, f === s ? mx : 0, 0, 400 + k * 190, 1, .3, 26)
      if (t < T[6]) sphere(g, t, 0, -215, 330 - 165 * smooth(cl((t - T[2]) / (T[5] - T[2]))), 26, 58, cl((t - T[2]) / 16), false)
      if (o > -3) { const flap = up < 0 ? 1 : .80 + .20 * Math.cos(up * .16), op = o < 0 ? .04 : ease(cl(o / 9)) * flap * (e > 0 && e < 9 ? 1 - .45 * Math.sin(Math.PI * e / 9) : 1); wings(g, mx, -my - 262, 1010, op, cl((o + 3) / 4) * gone, .3); scales(g, o, 0, -300, 460, 60, 3, 70) }
      if (up > 0) scales(g, up % 50, mx, -my - 120, 260, 22, 6, 50)
      return
    }
    if (t < T[6]) { sphere(g, t, 0, -215, 330 - 165 * smooth(cl((t - T[2]) / (T[5] - T[2]))), 26, 58, cl((t - T[2]) / 16), true); const p = cl((t - T[1]) / 16), [x, y] = lerp([136, -292], [10, -520], smooth(p)); fly(g, x, y, Z, t < T[1] ? 0 : -1, t * 1.5) }
    if (t > T[1] + 4 && t < T[2]) { glow(g, 58, -298, 60, MI, 1); hit(g, t - T[1] - 5, 58, -298, 110, MI) }
    if (t >= T[3] && t < T[4]) { const k = t - T[3]; glow(g, 46, -318, 70, VI, cl(k / 3)); hit(g, k, 46, -318, 170, VI) } // ตาวาบ
    if (co > 0 && t < T[6]) { glow(g, 0, -220, 210 + 40 * co, MI, .5 * co); motes(g, t, 0, -220, 330, co, 28) }
    if (o >= 0 && o < 26) { flash(g, .32 * cl(1 - o / 5)); glow(g, 0, -260, 320, VI, cl(1 - o / 12)); hit(g, o, 0, -260, 460, VI); hit(g, o - 2, 0, -260, 320, MI, 1); scatter(g, o, 0, -240, 14, 1.7, 41, 30, 66); sparks(g, o, 0, -260, 30, -Math.PI / 2, MI, 5, 1.9) }
    dust(g, t - T[8], 0, 1.5)
    const BX = mx + 130, BY = -my - 500
    if (t >= T[9] && e < 4) { // ลูกกลมผีเสื้อเหนือมือ
      const q = ease(cl((t - T[9]) / (T[11] - T[9]))), w = smooth(cl((t - T[11]) / (s + 3 - T[11]))), x = BX + 420 * w * w, y = BY + 210 * w, A = cl((4 - e) / 5); glow(g, x, y, 260 * q, VI, .8 * A); glow(g, x, y, 130 * q, MI, A); for (let i = 0; i < 6; i++) puff(g, x + Math.cos(i + t * .1) * 60 * q, y + Math.sin(i * 2 + t * .08) * 50 * q, 80 * q, i % 3 === 0 ? 1 : 0, .55 * A); sphere(g, t * 1.4, x, y, 150 * q, 34, 56, A, false); sphere(g, t * 1.4, x, y, 150 * q, 34, 56, A, true); motes(g, t, x, y, 330, q * A, 26) }
    if (e >= 0) { const X = mx + 172, Y = -my - 238; flash(g, .42 * cl(1 - e / 5)); glow(g, X, Y, 230, VI, cl(1 - e / 14)); hit(g, e, X, Y, 460, VI); hit(g, e - 2, X, Y, 320, MI, 1); wave(g, e, X, Y, 230, .8, 1, 18); sparks(g, e, X, Y, 28, 0, MI, 21, 1.8); smash(g, e, X, Y, 16, 1, 7, 40, 26); scales(g, e, X, Y, 230, 30, 9, 44); cloud(g, e, X + 60, Y, 120, 8, .6, 3, 36) }
    const b = cl((t - T[14]) / (c.len - T[14] - 3)); if (b > 0) { const [x, y] = lerp([330, -520], [136, -292], smooth(b)); fly(g, x + 20 * Math.sin(b * 9), y, Z, b > .96 ? 0 : -1, t * 1.6, cl(b * 5), 0, b < .8 ? -1 : 1) }
  }
  function nova(g, o, e) { // ฝูงห่อเป็นรังไหม ปีกยักษ์หุบทับ แล้วกระจกแตกทั้งก้อน
    const T = 92; if (e >= T) return false; const z = o.big ? 1.5 : 1, b = e - 28, A = cl(e / 5) * cl((T - e) / 18), q = smooth(cl(e / 16)); g.save(); g.translate(o.x1, o.y1); g.scale(.5 * z, .5 * z)
    clock(g, 0, 0, 225 * (.6 + .4 * ease(cl(e / 9))), A, 0, 0, .3, .5, e * .05); glow(g, 0, -140, 350, VI, .55 * A)
    const S = f => { if (b < 0) sphere(g, e * 1.6, 0, -135, 330 - 195 * q, 40, 60, cl(e / 5), f) }; S(false)
    if (b < 0) { cloud(g, e, 0, -130, 120, 9, .7, 4, 60); glow(g, 0, -135, 90 + 90 * q, MI, .8 * q); for (const [k, u] of [e, e - 14].entries()) { hit(g, u, k ? 40 : -40, -130, 280, k ? MI : VI, k); slash(g, u, 0, -130, 185, k ? 2.4 : -2.3, k ? -.7 : .8, k ? MI : VI, 16); smash(g, u, 0, -130, 6, .7, 5 + k * 9, 26, 22) } }
    S(true)
    if (e > 10 && b < 4) { const w = e - 10; wings(g, 0, -140, 560, w < 9 ? ease(w / 9) : 1 - .86 * smooth(cl((w - 9) / 9)), cl(w / 4) * cl((4 - b) / 4) * .92, .25) }
    if (b >= 0) {
      flash(g, .34 * cl(1 - b / 4)); crack(g, 0, b, cl((T - e) / 16), 260); for (const [x, h, d] of [[-150, 380, 2], [150, 380, 2], [0, 620, 0]]) put(g, x, 0, 0, 1, 1, () => { g.translate(0, -.4 * h); spr(g, 'erupt', (b - d) / 26, h, h, 1, .3) })
      hit(g, b, 0, -140, 640, VI); hit(g, b - 2, 0, -140, 450, MI, 1); for (let k = 0; k < 3; k++) wave(g, b - k * 5, 0, 0, 430 + k * 130, 1, .3, 24); smash(g, b, 0, -140, 34, 1.45, 17, 54, 40); scatter(g, b, 0, -140, 16, 1.7, 23, 56, 72); scales(g, b, 0, -140, 330, 54, 8, 60); sparks(g, b, 0, -130, 34, -Math.PI / 2, MI, 31, 1.9)
      const p = b / 58; if (p < 1) { fly(g, 20 * Math.sin(b * .12), -170 - 330 * ease(p), 230, b % 24 < 12 ? 0 : 3, 0, .75 * cl(b / 8) * cl((1 - p) * 2), 0, 1, .7); glow(g, 0, -170 - 330 * ease(p), 150, MI, .6 * cl((1 - p) * 2)) } // วิญญาณผีเสื้อลอยขึ้น
    }
    g.restore(); return true
  }
  const run = (g, t, A, back) => { load(); (A === 'Skill1' ? thousand : A === 'Skill2' ? venom : A === 'Ultimate' ? funeral : attack)(g, t, back) }
  run.load = load; run.area = 'Skill1'; run.hex = true; run.nova = true // hex = สกิล 2 เป็นสายโจมตี
  run.orb = (g, p, t, A) => { load(); perch(g, p[0], -p[1], t, A === 'Idle' ? 1 : 1.8) }
  // ผีเสื้อพุ่งนำ ฝูงเล็กตามเป็นเกลียว ทิ้งละอองพิษไว้ข้างหลัง
  run.fly = (g, o, p) => {
    if (o.kind === 'Skill2') { for (let i = 0; i < 9; i++) { const u = p - i * .045; if (u > 0) puff(g, o.x0 + (o.x1 - o.x0) * u + 5 * Math.sin(i * 3), o.y0 + (o.y1 - o.y0) * u + 9 * Math.sin(p * 9 + i * 2), 14 + 13 * u - i, i % 3 === 1 ? 1 : 0, .8 * (1 - i / 11)) } for (let i = 0; i < 3; i++) { const u = p - .03 - i * .06; if (u > 0) fly(g, o.x0 + (o.x1 - o.x0) * u, o.y0 + (o.y1 - o.y0) * u + (i - 1) * 16, 38, -1, p * 60 + i * 4, 1, 0, 1, .3) } return }
    const dx = o.x1 - o.x0, dy = o.y1 - o.y0, L = Math.hypot(dx, dy) || 1, pos = (u, side = 0) => { const v = side * Math.sin(u * Math.PI * 2.4) * 22 * Math.sin(Math.PI * cl(u)); return [o.x0 + dx * u - dy / L * v, o.y0 + dy * u - Math.sin(u * Math.PI) * 24 + dx / L * v] }, w = Math.atan2(dy, dx) + .3 * (p - .5), t = p * 34
    for (let i = 1; i < 7; i++) { const u = p - i * .05; if (u > 0) { const [x, y] = pos(u); glow(g, x, y, 26 + i * 3, i % 2 ? MI : VI, .5 * (1 - i / 7)) } }
    for (let i = 0; i < 4; i++) { const u = p - .05 - i * .045; if (u > 0) { const [x, y] = pos(u, i % 2 ? 1 : -1); fly(g, x, y, 34, -1, t * 2 + i * 3, 1, w, 1, .3) } }
    const [x, y] = pos(p); g.save(); g.translate(x, y); g.rotate(w); g.scale(.5, .5); put(g, -130, 0, 0, 1, .7, () => spr(g, 'lance', .2, 340 * (.5 + .5 * cl(p * 3)), 150, .9, .4)); glow(g, 0, 0, 110, VI, .8); fly(g, 24, 0, 172, 5, 0, 1, 0, 1, .2); g.restore()
  }
  run.land = (g, o, e) => {
    if (o.kind === 'nova') return nova(g, o, e); if (o.kind === 'storm') return storm(g, o, e); if (o.kind === 'Skill2') return toxic(g, o, e)
    const T = 46; if (e >= T) return false; const z = o.big ? 1.5 : 1, up = ['storm', 'nova', 'heal'].includes(o.kind) ? -110 : 0; g.save(); g.translate(o.x1, o.y1); g.scale(.5 * z, .5 * z); g.translate(0, up)
    glow(g, 0, 0, 180, VI, .7 * cl(1 - e / 20)); mist(g, e, 0, 10, 150, 9, 1, o.n * 5, T); wave(g, e, 0, 0, 165, .6, 1, 15); slash(g, e, 0, 0, 130, -2.2, .7, VI, 15); slash(g, e - 2, 0, 0, 120, 2.3, -.6, MI, 15); hit(g, e, 0, 0, 310, VI, o.n); hit(g, e - 2, 0, 0, 215, MI, 1)
    { const A = cl(e / 2) * cl((17 - e) / 8); fly(g, 34, 8, 205 * (.75 + .25 * ease(cl(e / 5))) * (1 + .012 * e), 6, 0, A, 0, 1, .35) } // กางปีกเต็มตอนโดน
    sparks(g, e, 0, 0, 16, 0, MI, 3 + o.n, 1.1); scales(g, e, 0, 0, 170, 22, 7 + o.n, T); scatter(g, e - 5, 0, 0, 7, 1, 11 + o.n * 4, 40)
    g.restore(); return true
  }
  return run
})()
