// ท่าเคลื่อนไหวจริงของ Kiran (มีดคู่ หันข้าง) ใน Story Mode · สร้างด้วย kiranrun.py / kiranatk.py จากแผ่นภาพของเจ้าของเกม
// ช่องภาพ: [x, y, กว้าง, สูง, ซ้ายจากจุดเท้า, บนจากจุดเท้า] · unit = พิกเซลภาพ → หน่วยโมเดล
// step = จังหวะเกม (60/วิ) ต่อ 1 ภาพ · at = จังหวะที่เริ่มแต่ละภาพ · hits = จังหวะที่โดน · dash = ระยะพุ่งตอนฟันปิดท้าย
const KIRAN_CLIP = {
  Idle: { src: 'assets/story/models/k-idle2.webp?v=1', unit: .605, step: 4, cells: [[0,0,377,405,-234,-400],[379,0,375,407,-232,-402],[756,0,374,409,-231,-404],[1132,0,374,411,-231,-406],[1508,0,373,413,-230,-408],[1883,0,374,416,-231,-411],[2259,0,374,418,-231,-413],[2635,0,375,421,-232,-416],[3012,0,378,423,-233,-418],[0,425,376,423,-232,-418],[378,425,377,423,-233,-418],[757,425,377,423,-233,-418],[1136,425,377,423,-233,-418],[1515,425,377,421,-233,-416],[1894,425,377,420,-233,-415],[2273,425,377,418,-233,-413],[2652,425,377,416,-233,-411],[3031,425,377,415,-234,-410],[0,850,378,413,-235,-408],[380,850,379,411,-236,-406],[761,850,380,410,-237,-405],[1143,850,379,407,-236,-402],[1524,850,378,404,-236,-399],[1904,850,378,402,-236,-397],[2284,850,378,399,-236,-394],[2664,850,379,400,-237,-395],[3045,850,380,402,-237,-397],[0,1265,381,403,-238,-398],[383,1265,382,404,-238,-399],[767,1265,380,404,-237,-399],[1149,1265,378,404,-235,-399],[1529,1265,377,405,-234,-400]] },
  Walk: { src: 'assets/story/models/k-walk.webp?v=1', unit: .605, step: 7, cells: [[0,0,362,422,-204,-417],[364,0,350,423,-203,-417],[716,0,321,423,-192,-417],[1039,0,323,423,-189,-418],[1364,0,345,423,-203,-418],[1711,0,318,422,-195,-417],[0,425,327,422,-190,-417],[329,425,323,423,-189,-418]] },
  Run: { src: 'assets/story/models/k-run.webp?v=1', unit: .617, step: 6, cells: [[0,0,409,417,-206,-416],[411,0,398,413,-203,-409],[811,0,386,414,-209,-409],[1199,0,421,354,-213,-417],[1622,0,405,406,-201,-410],[0,419,399,402,-202,-403],[401,419,396,410,-203,-410],[799,419,418,340,-209,-420]] },
  Hit: { src: 'assets/story/models/k-hit.webp?v=1', unit: .605, at: [0, 3, 14, 25], len: 36, cells: [[0,0,338,402,-215,-397],[340,0,398,400,-252,-395],[740,0,360,370,-217,-365],[1102,0,363,415,-229,-410]] },
  Death: { src: 'assets/story/models/k-death.webp?v=1', unit: .605, at: [0, 3, 9, 15, 22, 28, 34, 40], len: 96, cells: [[0,0,356,413,-199,-411],[358,0,349,379,-199,-377],[709,0,360,335,-204,-332],[1071,0,428,287,-229,-284],[1501,0,424,261,-225,-259],[0,415,437,212,-250,-210],[439,415,444,171,-259,-169],[885,415,470,129,-257,-126]] },
  Attack: { src: 'assets/story/models/k-attack2.webp?v=1', unit: .605, at: [0,4,8,13,19,28,31,34,43,47,51,55,59,62,65,74,80,89,92,95,98,112,118], len: 124, hits: [31,62,95], hx: 415, hy: [215, 170, 238], fx: 1, dash: [89, 95, 46], cells: [[0,0,387,415,-225,-410],[389,0,365,412,-208,-407],[756,0,373,403,-205,-398],[1131,0,365,422,-216,-417],[1498,0,417,405,-201,-400],[1917,0,413,388,-182,-383],[2332,0,469,381,-176,-375],[0,424,415,359,-170,-354],[417,424,411,399,-200,-394],[830,424,393,399,-200,-394],[1225,424,392,401,-198,-396],[1619,424,390,404,-194,-399],[2011,424,398,405,-187,-400],[2411,424,399,410,-184,-405],[0,836,411,417,-183,-412],[413,836,365,419,-199,-414],[780,836,400,415,-204,-410],[1182,836,411,418,-200,-413],[1595,836,400,412,-172,-407],[1997,836,405,417,-170,-412],[2404,836,410,408,-170,-403],[0,1257,378,420,-185,-415],[380,1257,377,420,-206,-415]] },
  Skill1: { src: 'assets/story/models/k-skill1.webp?v=1', unit: .61, at: [0,5,11,17,43,46,49,52,76,81,86,91,96,102], len: 107, hits: [52], hx: 505, hy: [272], fx: 1, dash: [43, 52, 90], ghost: 1, cells: [[0,0,378,413,-235,-408],[380,0,363,397,-235,-392],[745,0,349,385,-202,-380],[1096,0,375,375,-198,-370],[1473,0,379,386,-170,-381],[1854,0,426,387,-170,-382],[0,415,450,380,-170,-375],[452,415,459,372,-170,-367],[0,415,450,380,-170,-375],[1473,0,379,386,-170,-381],[1096,0,375,375,-198,-370],[745,0,349,385,-202,-380],[380,0,363,397,-235,-392],[0,0,378,413,-235,-408]] },
  Skill2: { src: 'assets/story/models/k-skill2.webp?v=1', unit: .605, at: [0,4,26,30,34,38,41,44,51,65,91], len: 99, hits: [34,44,53], hx: 480, hy: [240, 240, 300], fx: 1, cells: [[0,0,374,413,-212,-408],[376,0,342,356,-161,-351],[720,0,449,397,-182,-392],[1171,0,457,413,-221,-408],[0,415,493,363,-208,-358],[720,0,449,397,-182,-392],[1171,0,457,413,-221,-408],[0,415,493,363,-208,-358],[495,415,367,318,-210,-313],[864,415,368,352,-212,-347],[1234,415,371,413,-210,-407]] },
}

// เอฟเฟกต์คอมโบ: วาดทับตัวละคร จุด 0,0 = จุดเท้า หน่วย = พิกเซลของแผ่นภาพ
const KIRAN_FX = (() => {
  const COPPER = ['255,122,40', '255,206,130'], SILVER = ['60,170,255', '190,236,255'], TAU = Math.PI * 2
  const ease = p => 1 - (1 - p) ** 3, cl = v => v < 0 ? 0 : v > 1 ? 1 : v
  // รอยฟันรูปเสี้ยว: e = จังหวะหลังเริ่มฟัน · กวาดจากมุม a0 ไป a1 แล้วจางจากหาง
  function arc(g, e, x, y, r, a0, a1, w, [c, core], sq = 1) {
    if (e < 0 || e > 17) return
    const head = ease(cl(e / 5)), tail = ease(cl((e - 4) / 13)) * .8, A = cl((17 - e) / 9), s = a0 + (a1 - a0) * tail, d = (a1 - a0) * (head - tail), N = 22
    if (Math.abs(d) < .04) return
    w *= Math.min(1, .25 + Math.abs(d) / 1.9)
    g.save(); g.translate(x, y); g.scale(1, sq); g.globalCompositeOperation = 'lighter'
    for (const [k, col, al, off] of [[1.9, c, .28, 6], [1, c, .85, 0], [.5, core, .8, -2], [.13, '255,255,255', 1, -3]]) {
      g.fillStyle = `rgba(${col},${al * A})`; g.beginPath()
      for (let i = 0; i <= N; i++) { const q = i / N, t = s + d * q; g.lineTo(Math.cos(t) * (r + off + w * k * .35 * Math.sin(Math.PI * q ** 1.5)), Math.sin(t) * (r + off + w * k * .35 * Math.sin(Math.PI * q ** 1.5))) }
      for (let i = N; i >= 0; i--) { const q = i / N, t = s + d * q, R = r + off - w * k * Math.sin(Math.PI * q ** 1.5); g.lineTo(Math.cos(t) * R, Math.sin(t) * R) }
      g.fill()
    }
    g.restore()
  }
  // เส้นแสงปลายแหลมสองด้าน
  function streak(g, x, y, ang, L, w, [c, core], A) {
    g.save(); g.translate(x, y); g.rotate(ang); g.globalCompositeOperation = 'lighter'
    for (const [k, col, al] of [[2.4, c, .25], [1, c, .9], [.3, '255,255,255', .95]]) { g.fillStyle = `rgba(${k < .5 ? col : k === 1 ? core : col},${al * A})`; g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(0, -w * k, L, 0); g.quadraticCurveTo(0, w * k, -L, 0); g.fill() }
    g.restore()
  }
  function sparks(g, e, x, y, n, dir, [c, core], seed) {
    if (e < 0 || e > 18) return
    const p = e / 18; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'
    for (let i = 0; i < n; i++) { const h = Math.sin(seed + i * 12.9898) * 43758.5, u = h - Math.floor(h), a = dir + (u - .5) * 2.2, v = 60 + 150 * ((u * 7.3) % 1), d = v * ease(p), l = 22 * (1 - p); g.strokeStyle = `rgba(${i % 3 ? core : c},${1 - p})`; g.lineWidth = 3.4 * (1 - p) + .6; g.beginPath(); g.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d + 50 * p * p); g.lineTo(x + Math.cos(a) * (d + l), y + Math.sin(a) * (d + l) + 50 * p * p); g.stroke() }
    g.restore()
  }
  // หน้าปัดนาฬิกาตอนฟันปิดท้าย
  function dial(g, e, x, y) {
    if (e < -7 || e > 24) return
    const i = ease(cl((e + 7) / 8)), A = i * cl((24 - e) / 12), R = 118 * (.7 + .3 * i) + Math.max(0, e) * 1.3
    g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,205,110,${.8 * A})`; g.lineWidth = 3.5; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, R * .84, 0, TAU); g.stroke()
    for (let k = 0; k < 12; k++) { const a = k * TAU / 12, m = k % 3 ? .9 : .78; g.lineWidth = k % 3 ? 2 : 4.5; g.beginPath(); g.moveTo(Math.cos(a) * R * m, Math.sin(a) * R * m); g.lineTo(Math.cos(a) * R * .97, Math.sin(a) * R * .97); g.stroke() }
    g.restore()
  }
  function dust(g, e, x) {
    if (e < 0 || e > 20) return
    const p = e / 20; g.save(); for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(226,220,240,${.34 * (1 - p)})`; g.beginPath(); g.ellipse(x - i * 13 - 46 * ease(p), -7 - (i % 3) * 7 * ease(p), (9 + i * 1.6) * (.6 + p), (6 + i) * (.6 + p), 0, 0, TAU); g.fill() }
    g.restore()
  }
  // สกิล 1 เข็มวินาที: หน้าปัดหลังตัว เข็มกวาดมาชี้ศัตรู → พุ่งแทงเป็นลำแสง
  function second(g, t) {
    const c = KIRAN_CLIP.Skill1, h = c.hits[0], a = c.at[2], b = c.dash[0], e = t - h, q = cl((t - a) / (b - a)), Y = -172
    const A = cl((t - a) / 8) * cl((h + 8 - t) / 10)
    if (A > 0) {
      const R = 172 * (.8 + .2 * ease(cl((t - a) / 14))), hand = -Math.PI / 2 + Math.PI / 2 * ease(q) + (q >= 1 ? 0 : Math.sin(t * 1.2) * .02), X = 18, Z = -205
      g.save(); g.globalCompositeOperation = 'lighter'; g.translate(X, Z); g.strokeStyle = `rgba(255,196,92,${.75 * A})`; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, R * .88, 0, TAU); g.stroke()
      for (let k = 0; k < 60; k++) { const w = k * TAU / 60 - Math.PI / 2, on = w <= hand + .01, big = k % 5 === 0; g.strokeStyle = on ? `rgba(255,240,200,${A})` : `rgba(255,190,90,${.4 * A})`; g.lineWidth = big ? 4 : 1.6; const m = big ? .8 : .9; g.beginPath(); g.moveTo(Math.cos(w) * R * m, Math.sin(w) * R * m); g.lineTo(Math.cos(w) * R * .97, Math.sin(w) * R * .97); g.stroke() }
      g.restore(); streak(g, X + Math.cos(hand) * R * .46, Z + Math.sin(hand) * R * .46, hand, R * .56, 7, COPPER, A)
    }
    if (t > a && t < b) { // รวมพลังเข้าปลายมีด
      g.save(); g.globalCompositeOperation = 'lighter'
      for (let i = 0; i < 16; i++) { const p = ((t - a) / 15 + i / 16) % 1, w = i * 2.399, d = 120 * (1 - p) ** 1.4; g.fillStyle = `rgba(${i % 2 ? COPPER[1] : SILVER[1]},${p * q})`; g.beginPath(); g.arc(178 + Math.cos(w) * d, Y + Math.sin(w) * d * .8, 1.5 + 2.6 * p, 0, TAU); g.fill() }
      const G = g.createRadialGradient(182, Y, 0, 182, Y, 34 + 26 * q); G.addColorStop(0, `rgba(255,250,230,${.9 * q})`); G.addColorStop(.35, `rgba(255,190,90,${.5 * q})`); G.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = G; g.beginPath(); g.arc(182, Y, 62, 0, TAU); g.fill(); g.restore()
    }
    dust(g, t - b, -120); dust(g, t - b - 5, -190)
    const u = e + 4; if (u >= 0 && u < 26) { // ลำแสงแทง
      const L = 60 + 240 * ease(cl(u / 5)), B = cl((26 - u) / 16), w = 3 + 17 * B, cx = 120 + L * .92
      streak(g, cx, Y, 0, L, w, COPPER, B); streak(g, cx - 10, Y - 27, 0, L * .85, w * .5, COPPER, B); streak(g, cx - 10, Y + 23, 0, L * .85, w * .5, SILVER, B); for (let i = 0; i < 5; i++) streak(g, -170 - (i % 3) * 46 + u * 5, -70 - i * 52, 0, 62 + (i % 2) * 30, 2.2, i % 2 ? SILVER : COPPER, B * .6)
      g.save(); g.globalCompositeOperation = 'lighter'
      for (let k = 0; k < 3; k++) { const p = cl((u - 3 - k * 2.5) / 14); if (p <= 0 || p >= 1) continue; g.strokeStyle = `rgba(${k % 2 ? SILVER[1] : COPPER[1]},${.9 * (1 - p)})`; g.lineWidth = 6 * (1 - p) + 1; g.beginPath(); g.ellipse(250 + k * 72, Y, 10 + 22 * ease(p), 24 + 78 * ease(p), 0, 0, TAU); g.stroke() }
      g.restore()
    }
    sparks(g, e, 285, Y, 22, 0, COPPER, 21); sparks(g, e, 285, Y, 14, 0, SILVER, 33)
  }
  // สกิล 2 ม่านหยุดเวลา: รวมเวลา → หมุนฟันรอบตัว 2 รอบ → ปักมีดลงพื้น นาฬิกาแผ่ออกแล้วเข็มหยุดนิ่ง
  function ring(g, x, y, R, sq, a0, w, [c, core], A, back) { // วงฟันรอบตัว: หัวสว่าง หางจาง · ครึ่งบนอยู่หลังตัว ครึ่งล่างอยู่หน้าตัว
    g.save(); g.translate(x, y); g.beginPath(); g.rect(-900, back ? -900 : 0, 1800, 900); g.clip(); g.scale(1, sq); g.globalCompositeOperation = 'lighter'
    const N = 40, L = 4.3
    for (const [k, col, al] of [[1.7, c, .22], [1, c, .7], [.45, core, .85], [.14, '255,255,255', 1]]) { g.fillStyle = `rgba(${col},${al * A})`; g.beginPath()
      for (let i = 0; i <= N; i++) { const q = i / N, u = a0 - L * (1 - q); g.lineTo(Math.cos(u) * (R + w * k * .3 * q ** 1.6 * Math.min(1, Math.sqrt((1 - q) / .22))), Math.sin(u) * (R + w * k * .3 * q ** 1.6 * Math.min(1, Math.sqrt((1 - q) / .22)))) }
      for (let i = N; i >= 0; i--) { const q = i / N, u = a0 - L * (1 - q), z = R - w * k * q ** 1.6 * Math.min(1, Math.sqrt((1 - q) / .22)); g.lineTo(Math.cos(u) * z, Math.sin(u) * z) }
      g.fill() }
    g.restore()
  }
  function floorClock(g, R, A, hand, lit) { // หน้าปัดบนพื้น
    g.save(); g.scale(1, .3); g.globalCompositeOperation = 'lighter'
    const G = g.createRadialGradient(0, 0, R * .2, 0, 0, R); G.addColorStop(0, `rgba(80,170,255,${.10 * A})`); G.addColorStop(.85, `rgba(80,170,255,${.26 * A})`); G.addColorStop(1, 'rgba(80,170,255,0)'); g.fillStyle = G; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill()
    g.strokeStyle = `rgba(255,205,110,${.9 * A})`; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, R * .96, 0, TAU); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R * .74, 0, TAU); g.stroke()
    for (let k = 0; k < 60; k++) { const w = k * TAU / 60, big = k % 5 === 0; g.strokeStyle = `rgba(${big ? '255,240,200' : SILVER[1]},${(big ? 1 : .5) * A})`; g.lineWidth = big ? 9 : 3; const m = big ? .78 : .86; g.beginPath(); g.moveTo(Math.cos(w) * R * m, Math.sin(w) * R * m); g.lineTo(Math.cos(w) * R * .93, Math.sin(w) * R * .93); g.stroke() }
    for (const [w, l, th] of [[hand, .72, 11], [hand / 12 - 1.1, .46, 16]]) { g.save(); g.rotate(w); g.fillStyle = `rgba(${lit ? '255,250,235' : COPPER[1]},${A})`; g.beginPath(); g.moveTo(-R * .08, 0); g.lineTo(R * .1, -th); g.lineTo(R * l, 0); g.lineTo(R * .1, th); g.fill(); g.restore() }
    g.restore()
  }
  function veil(g, t, back) {
    const c = KIRAN_CLIP.Skill2, [h1, h2, h3] = c.hits, a = c.at[1], b = c.at[2], e = t - h3, q = cl((t - a) / (b - a))
    const A = cl((t - a) / 10) * cl((c.len - 2 - t) / 14)
    if (back && A > 0) { // เข็มหมุนเร็วขึ้นเรื่อย ๆ แล้วหยุดสนิทตอนปักมีด
      const u = Math.min(t, h3) - a, R = e < 0 ? 130 + 60 * ease(q) : 190 + 190 * ease(cl(e / 9)); floorClock(g, R, A * (e < 0 ? .6 : 1), u * u * .011 - 1.57, e >= 0)
    }
    if (!back && t > a && t < b) { g.save(); g.globalCompositeOperation = 'lighter'
      for (let i = 0; i < 20; i++) { const p = ((t - a) / 14 + i / 20) % 1, w = i * 2.399, d = 210 * (1 - p) ** 1.3; g.fillStyle = `rgba(${i % 2 ? COPPER[1] : SILVER[1]},${p * q})`; g.beginPath(); g.arc(20 + Math.cos(w) * d, -165 + Math.sin(w) * d * .7, 1.6 + 2.6 * p, 0, TAU); g.fill() }
      g.restore(); if (q > .75) { const m = Math.sin((q - .75) * 4 * Math.PI); streak(g, 28, -172, -.8, 90 * m, 7, COPPER, m); streak(g, 28, -172, .8, 90 * m, 7, SILVER, m) } }
    const s = t - b, T = c.at[8] - b + 6; if (s > 0 && s < T) { const B = cl(s / 4) * cl((T - s) / 9), w = s * .56, R = 205 + s * 2.2; ring(g, 0, -178, R, .34, w, 46, COPPER, B, back); ring(g, 0, -150, R * .94, .34, w + Math.PI, 40, SILVER, B, back) }
    if (back) { if (e >= 0) for (let k = 0; k < 3; k++) { const p = cl((e - k * 3) / 20); if (p <= 0 || p >= 1) continue; g.save(); g.scale(1, .3); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(${k % 2 ? COPPER[1] : SILVER[1]},${.9 * (1 - p)})`; g.lineWidth = 16 * (1 - p) + 2; g.beginPath(); g.arc(0, 0, 60 + 400 * ease(p), 0, TAU); g.stroke(); g.restore() }
      return }
    dust(g, t - b, -60); sparks(g, t - h1, 200, -170, 9, 0, COPPER, 3); sparks(g, t - h2, -200, -170, 9, Math.PI, SILVER, 8); sparks(g, t - h2, 210, -170, 9, 0, COPPER, 12)
    if (e >= 0) {
      const B = cl((22 - e) / 18); if (B > 0) { streak(g, 62, -120, Math.PI / 2, 60 + 130 * ease(cl(e / 4)), 3 + 13 * B, COPPER, B); sparks(g, e, 62, -10, 22, -Math.PI / 2, COPPER, 41); sparks(g, e, 62, -10, 14, -Math.PI / 2, SILVER, 52) }
      const F = cl(e / 6) * cl((c.len - 4 - t) / 12); if (F > 0) { g.save(); g.globalCompositeOperation = 'lighter' // เศษเวลาลอยค้างกลางอากาศ
        for (let i = 0; i < 26; i++) { const w = i * 2.399, d = 90 + (i * 61 % 270), x = Math.cos(w) * d, y = -30 - (i * 47 % 230) * ease(cl(e / 10)), z = 5 + i % 4 * 2.4; g.fillStyle = `rgba(${i % 3 ? SILVER[1] : COPPER[1]},${(.45 + .4 * (i % 2)) * F})`; g.beginPath(); g.moveTo(x, y - z * 1.7); g.lineTo(x + z * .7, y); g.lineTo(x, y + z * 1.7); g.lineTo(x - z * .7, y); g.fill() }
        g.restore() }
    }
  }
  return function (g, t, A, back) {
    if (A === 'Skill2') return veil(g, t, back)
    if (back) return
    if (A === 'Skill1') return second(g, t)
    const [h1, h2, h3] = KIRAN_CLIP.Attack.hits
    dust(g, t - KIRAN_CLIP.Attack.at[4], -150)
    arc(g, t - h1 + 3, 84, -205, 212, -1.95, .95, 46, COPPER)
    sparks(g, t - h1, 262, -160, 11, .3, COPPER, 1)
    arc(g, t - h2 + 4, 40, -225, 226, 1.15, -.95, 44, SILVER)
    sparks(g, t - h2, 240, -255, 11, -.7, SILVER, 5)
    dust(g, t - h3 + 5, -170)
    dial(g, t - h3, 238, -228)
    const e = t - h3 + 1; if (e >= 0 && e < 18) { const L = 70 + 135 * ease(cl(e / 4)), A = cl((18 - e) / 11), w = 14 * A + 2; streak(g, 238, -228, .72, L, w, COPPER, A); streak(g, 238, -228, -.72, L, w, SILVER, A) }
    sparks(g, t - h3, 250, -228, 20, 0, COPPER, 9); sparks(g, t - h3, 250, -228, 12, 0, SILVER, 14)
  }
})()
