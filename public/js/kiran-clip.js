// ท่าเคลื่อนไหวจริงของ Kiran (มีดคู่ หันข้าง) ใน Story Mode · สร้างด้วย kiranrun.py / kiranatk.py จากแผ่นภาพของเจ้าของเกม
// ช่องภาพ: [x, y, กว้าง, สูง, ซ้ายจากจุดเท้า, บนจากจุดเท้า] · unit = พิกเซลภาพ → หน่วยโมเดล
// step = จังหวะเกม (60/วิ) ต่อ 1 ภาพ · at = จังหวะที่เริ่มแต่ละภาพ · hits = จังหวะที่โดน · dash = ระยะพุ่งตอนฟันปิดท้าย
const KIRAN_CLIP = {
  Idle: { src: 'assets/story/models/k-idle2.webp?v=1', unit: .605, step: 4, cells: [[0,0,377,405,-234,-400],[379,0,375,407,-232,-402],[756,0,374,409,-231,-404],[1132,0,374,411,-231,-406],[1508,0,373,413,-230,-408],[1883,0,374,416,-231,-411],[2259,0,374,418,-231,-413],[2635,0,375,421,-232,-416],[3012,0,378,423,-233,-418],[0,425,376,423,-232,-418],[378,425,377,423,-233,-418],[757,425,377,423,-233,-418],[1136,425,377,423,-233,-418],[1515,425,377,421,-233,-416],[1894,425,377,420,-233,-415],[2273,425,377,418,-233,-413],[2652,425,377,416,-233,-411],[3031,425,377,415,-234,-410],[0,850,378,413,-235,-408],[380,850,379,411,-236,-406],[761,850,380,410,-237,-405],[1143,850,379,407,-236,-402],[1524,850,378,404,-236,-399],[1904,850,378,402,-236,-397],[2284,850,378,399,-236,-394],[2664,850,379,400,-237,-395],[3045,850,380,402,-237,-397],[0,1265,381,403,-238,-398],[383,1265,382,404,-238,-399],[767,1265,380,404,-237,-399],[1149,1265,378,404,-235,-399],[1529,1265,377,405,-234,-400]] },
  Walk: { src: 'assets/story/models/k-walk.webp?v=1', unit: .605, step: 7, cells: [[0,0,362,422,-204,-417],[364,0,350,423,-203,-417],[716,0,321,423,-192,-417],[1039,0,323,423,-189,-418],[1364,0,345,423,-203,-418],[1711,0,318,422,-195,-417],[0,425,327,422,-190,-417],[329,425,323,423,-189,-418]] },
  Run: { src: 'assets/story/models/k-run.webp?v=1', unit: .617, step: 6, cells: [[0,0,409,417,-206,-416],[411,0,398,413,-203,-409],[811,0,386,414,-209,-409],[1199,0,421,354,-213,-417],[1622,0,405,406,-201,-410],[0,419,399,402,-202,-403],[401,419,396,410,-203,-410],[799,419,418,340,-209,-420]] },
  Attack: { src: 'assets/story/models/k-attack2.webp?v=1', unit: .605, at: [0,4,8,13,19,28,31,34,43,47,51,55,59,62,65,74,80,89,92,95,98,112,118], len: 124, hits: [31,62,95], dash: [89, 95, 46], cells: [[0,0,387,415,-225,-410],[389,0,365,412,-208,-407],[756,0,373,403,-205,-398],[1131,0,365,422,-216,-417],[1498,0,417,405,-201,-400],[1917,0,413,388,-182,-383],[2332,0,469,381,-176,-375],[0,424,415,359,-170,-354],[417,424,411,399,-200,-394],[830,424,393,399,-200,-394],[1225,424,392,401,-198,-396],[1619,424,390,404,-194,-399],[2011,424,398,405,-187,-400],[2411,424,399,410,-184,-405],[0,836,411,417,-183,-412],[413,836,365,419,-199,-414],[780,836,400,415,-204,-410],[1182,836,411,418,-200,-413],[1595,836,400,412,-172,-407],[1997,836,405,417,-170,-412],[2404,836,410,408,-170,-403],[0,1257,378,420,-185,-415],[380,1257,377,420,-206,-415]] },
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
  return function (g, t) {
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
