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
  // ไม้ตาย: move = เส้นทางพุ่งและลอยตัว [จังหวะ, ไปข้างหน้า, สูงจากพื้น] หน่วยพิกเซลภาพ
  Ultimate: { src: 'assets/story/models/k-ult.webp?v=1', unit: .605, at: [0,5,21,35,51,63,71,79,86,94,98,101,105,120,138,145,161,187], len: 196, hits: [72, 87, 99, 107, 146], hx: 500, hy: [250, 210, 210, 220, 290], fx: 1, move: [[0,0,0],[63,0,0],[71,150,22],[79,190,95],[88,200,150],[104,205,165],[120,202,182],[130,192,218],[138,195,218],[145,235,0]], cells: [[0,0,362,413,-196,-412],[364,0,253,415,-142,-414],[619,0,285,415,-157,-414],[906,0,354,415,-178,-414],[1262,0,408,299,-143,-297],[1672,0,448,308,-215,-306],[0,417,360,408,-175,-407],[362,417,285,371,-170,-369],[649,417,314,396,-146,-394],[965,417,406,362,-196,-361],[649,417,314,396,-146,-394],[965,417,406,362,-196,-361],[1373,417,260,365,-132,-364],[1635,417,249,341,-131,-339],[1886,417,364,393,-221,-392],[0,827,301,348,-191,-336],[303,827,307,362,-194,-351],[612,827,355,414,-192,-412]] },
}
const KIRAN_MOVE = (c, t) => {
  const M = c.move; if (!M) return [0, 0]
  let i = 0; while (i < M.length - 1 && M[i + 1][0] <= t) i++
  const a = M[i], b = M[i + 1]; if (!b) return [a[1], a[2]]
  const q = Math.max(0, (t - a[0]) / (b[0] - a[0])); return [a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q]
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
  // หน้าปัดยักษ์หลังตัว: h = เข็มยาว เข็มสั้น (เรเดียน 0 = 12 นาฬิกา)
  function face(g, x, y, R, A, h, k2) {
    if (A <= 0) return
    g.save(); g.translate(x, y); const G = g.createRadialGradient(0, 0, 0, 0, 0, R); G.addColorStop(0, `rgba(14,16,48,${.5 * A})`); G.addColorStop(.9, `rgba(24,44,104,${.42 * A})`); G.addColorStop(1, 'rgba(24,44,104,0)'); g.fillStyle = G; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.globalCompositeOperation = 'lighter'
    for (const [q, w, c, al] of [[1, 5, COPPER[1], .95], [.955, 1.6, COPPER[1], .7], [.76, 2.4, SILVER[1], .7], [.3, 2, COPPER[1], .6]]) { g.strokeStyle = `rgba(${c},${al * A})`; g.lineWidth = w; g.beginPath(); g.arc(0, 0, R * q, 0, TAU); g.stroke() }
    for (let i = 0; i < 60; i++) { const w = i * TAU / 60, big = i % 5 === 0; g.save(); g.rotate(w); g.fillStyle = `rgba(${big ? '255,240,200' : SILVER[1]},${(big ? .95 : .45) * A})`; if (big) { g.beginPath(); g.moveTo(0, -R * .93); g.lineTo(R * .02, -R * .86); g.lineTo(0, -R * .79); g.lineTo(-R * .02, -R * .86); g.fill() } else g.fillRect(-1, -R * .93, 2, R * .05); g.restore() }
    for (const [w, l, th] of [[h, .8, .028], [k2, .52, .042]]) { g.save(); g.rotate(w); g.fillStyle = `rgba(255,244,214,${A})`; g.beginPath(); g.moveTo(0, R * .1); g.lineTo(R * th, -R * .1); g.lineTo(0, -R * l); g.lineTo(-R * th, -R * .1); g.fill(); g.restore() }
    g.restore()
  }
  function star(g, x, y, r, A) { if (A <= 0) return; streak(g, x, y, 0, r, 5 * A + 1, COPPER, A); streak(g, x, y, Math.PI / 2, r * 1.3, 5 * A + 1, COPPER, A); streak(g, x, y, .78, r * .5, 3 * A, SILVER, A); streak(g, x, y, -.78, r * .5, 3 * A, SILVER, A) }
  // ไม้ตาย: รวมพลัง → พุ่งฟันงัดขึ้นฟ้า → คอมโบกลางอากาศ → หยุดเวลาบนยอด → ทิ้งตัวปักมีดคู่
  function finale(g, t, back) {
    const c = KIRAN_CLIP.Ultimate, [h1, h2, h3, h4, h5] = c.hits, [mx, my] = KIRAN_MOVE(c, t), e = t - h5, LX = 252, cv = Math.max(0, c.len - 3 - t)
    if (back) {
      const q = cl((t - 21) / 42), out = cl((t - 63) / 14)
      if (t > 21 && out < 1) face(g, 8, -215, 225 * (.75 + .25 * ease(cl((t - 21) / 12))) * (1 + .5 * ease(out)), cl((t - 21) / 9) * (1 - out), -14 * (1 - q) ** 2, -1.2 * (1 - q) ** 2)
      if (t > 5 && t < 78) floorClock(g, 130 + 80 * cl((t - 5) / 40), cl((t - 5) / 10) * cl((78 - t) / 12) * .8, (t - 5) ** 2 * .006, false)
      const p = cl((t - 116) / 14), z = cl((h5 + 12 - t) / 12); if (t > 116 && z > 0) face(g, 200, -400, 285 * (.7 + .3 * ease(p)) * (1 + .35 * (1 - z)), p * z, -10 * (1 - cl((t - 116) / 20)) ** 2, -2 * (1 - cl((t - 116) / 20)) ** 2)
      const s = t - 94; if (s > 0 && s < 18) { const B = cl(s / 3) * cl((18 - s) / 7); ring(g, mx, -178 - my, 215 + s * 3, .34, s * .8, 50, COPPER, B, true); ring(g, mx, -150 - my, 205 + s * 3, .34, s * .8 + Math.PI, 44, SILVER, B, true) }
      if (e >= 0) {
        g.save(); g.translate(LX, 0); floorClock(g, 200 + 260 * ease(cl(e / 9)), cl(e / 3) * cl(cv / 14), -1.57, true)
        for (let k = 0; k < 4; k++) { const u = cl((e - k * 3) / 22); if (u <= 0 || u >= 1) continue; g.save(); g.scale(1, .3); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(${k % 2 ? COPPER[1] : SILVER[1]},${.95 * (1 - u)})`; g.lineWidth = 24 * (1 - u) + 2; g.beginPath(); g.arc(0, 0, 60 + 560 * ease(u), 0, TAU); g.stroke(); g.restore() }
        const K = ease(cl(e / 5)), A = cl(cv / 14); g.scale(1, .3); g.lineJoin = 'round' // รอยร้าวเรืองแสง
        for (let i = 0; i < 11; i++) { const w = i * TAU / 11 + .3 * Math.sin(i * 7), L = (190 + 150 * ((i * 37 % 10) / 10)) * K; for (const [lw, col, al] of [[13, '14,10,30', .7], [5, COPPER[0], .8], [2, '255,240,210', .95]]) { g.strokeStyle = `rgba(${col},${al * A})`; g.lineWidth = lw; g.beginPath(); g.moveTo(Math.cos(w) * 26, Math.sin(w) * 26); for (let j = 1; j < 5; j++) { const v = w + (j % 2 ? .13 : -.09) * (i % 2 ? 1 : -1); g.lineTo(Math.cos(v) * L * j / 4, Math.sin(v) * L * j / 4) } g.stroke() } }
        g.restore()
      }
      return
    }
    // รวมพลังที่ปลายมีดชูฟ้า
    if (t > 21 && t < 52) { const q = cl((t - 21) / 14), X = t < 35 ? 50 : 100, Y = -408; g.save(); g.globalCompositeOperation = 'lighter'
      for (let i = 0; i < 18; i++) { const p = ((t - 21) / 13 + i / 18) % 1, w = i * 2.399, d = 190 * (1 - p) ** 1.4; g.fillStyle = `rgba(${i % 2 ? COPPER[1] : SILVER[1]},${p * q})`; g.beginPath(); g.arc(X + Math.cos(w) * d, Y + Math.sin(w) * d, 1.5 + 2.8 * p, 0, TAU); g.fill() }
      g.restore(); const b = t - 35; star(g, X, Y, b < 0 ? 26 + 16 * q : 60 + 80 * ease(cl(b / 4)), b < 0 ? q * .7 : cl((17 - b) / 13)); if (b >= 0 && b < 14) { g.save(); g.globalCompositeOperation = 'lighter'; const p = b / 14; g.strokeStyle = `rgba(${COPPER[1]},${1 - p})`; g.lineWidth = 6 * (1 - p) + 1; g.beginPath(); g.arc(X, Y, 20 + 130 * ease(p), 0, TAU); g.stroke(); g.restore() } }
    dust(g, t - 63, -110); dust(g, t - 65, -30); dust(g, t - 67, 60)
    const v = t - 62; if (v > 0 && v < 20) for (let i = 0; i < 8; i++) streak(g, -60 + i % 4 * 55 + v * 8, -60 - i * 38, -.12, (80 + i % 3 * 40) * cl(v / 4), 3, i % 2 ? SILVER : COPPER, cl((20 - v) / 12) * .8)
    arc(g, t - h1 + 4, mx + 40, -190 - my, 232, 1.25, -1.45, 56, COPPER); sparks(g, t - h1, 340, -230, 14, -.9, COPPER, 1)
    arc(g, t - h2 + 4, mx + 30, -200 - my, 226, -1.6, 1.0, 52, SILVER); sparks(g, t - h2, 420, -300, 14, .5, SILVER, 6)
    const s = t - 94; if (s > 0 && s < 18) { const B = cl(s / 3) * cl((18 - s) / 7); ring(g, mx, -178 - my, 215 + s * 3, .34, s * .8, 50, COPPER, B); ring(g, mx, -150 - my, 205 + s * 3, .34, s * .8 + Math.PI, 44, SILVER, B) }
    sparks(g, t - h3, 430, -330, 12, 0, COPPER, 3)
    dial(g, t - h4, 385, -345); const x = t - h4 + 1; if (x >= 0 && x < 18) { const L = 90 + 170 * ease(cl(x / 4)), B = cl((18 - x) / 11), w = 17 * B + 2; streak(g, 385, -345, .72, L, w, COPPER, B); streak(g, 385, -345, -.72, L, w, SILVER, B) }
    sparks(g, t - h4, 385, -345, 20, 0, COPPER, 9); sparks(g, t - h4, 385, -345, 12, 0, SILVER, 14)
    if (t > 122 && t < 139) { const q = cl((t - 122) / 8) * cl((139 - t) / 4); star(g, mx - 92, -275 - my, 80 * q, q); star(g, mx + 112, -262 - my, 80 * q, q) }
    // ทิ้งตัว: หางแสงคู่
    const y = t - 138; if (y > 0 && y < 12) { const B = cl((12 - y) / 6), L = 300 * ease(cl(y / 6)); streak(g, 178, -L * .98, 1.28, L, 20 * B + 2, SILVER, B); streak(g, 232, -L * .98, 1.28, L, 20 * B + 2, COPPER, B) }
    if (e >= 0) {
      const B = cl((24 - e) / 20); if (B > 0) { g.save(); g.globalCompositeOperation = 'lighter'; const G = g.createRadialGradient(LX, -40, 0, LX, -40, 260); G.addColorStop(0, `rgba(255,246,220,${.85 * B * cl((10 - e) / 8)})`); G.addColorStop(.3, `rgba(255,170,80,${.5 * B})`); G.addColorStop(1, 'rgba(60,120,255,0)'); g.fillStyle = G; g.fillRect(LX - 260, -300, 520, 400); g.restore()
        streak(g, 233, -180, Math.PI / 2, 120 + 260 * ease(cl(e / 4)), 4 + 20 * B, SILVER, B); streak(g, 288, -180, Math.PI / 2, 120 + 260 * ease(cl(e / 4)), 4 + 20 * B, COPPER, B) }
      for (const [n, k, sd] of [[26, COPPER, 41], [20, SILVER, 57]]) sparks(g, e, LX, -14, n, -Math.PI / 2, k, sd); dust(g, e, 180); dust(g, e - 2, 90)
      const F = cl(e / 6) * cl(cv / 14); if (F > 0) { g.save(); g.translate(LX, 0); g.globalCompositeOperation = 'lighter'
        for (let i = 0; i < 34; i++) { const w = i * 2.399, d = 90 + (i * 61 % 360), X = Math.cos(w) * d, Y = -20 - (i * 47 % 330) * ease(cl(e / 9)) - e * .25, z = 6 + i % 4 * 3; g.fillStyle = `rgba(${i % 3 ? SILVER[1] : COPPER[1]},${(.45 + .4 * (i % 2)) * F})`; g.beginPath(); g.moveTo(X, Y - z * 1.8); g.lineTo(X + z * .7, Y); g.lineTo(X, Y + z * 1.8); g.lineTo(X - z * .7, Y); g.fill() }
        g.restore() }
    }
  }
  return function (g, t, A, back) {
    if (A === 'Ultimate') return finale(g, t, back)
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
