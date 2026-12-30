// การเดินของมอนสเตอร์ในสวนกาลเวลา (ทุกแมพ + ด่านร่วมทีม) รวมไว้ที่เดียว
//   GAIT / pace / cap  ความเร็วเดินที่ตรงกับก้าวในภาพ เท้าไม่ลื่น
//   gap                เว้นระยะไม่ให้ยืนทับกัน
//   wander             เดินเล่น
//   follow             เครื่องเพื่อน: เดินตามเจ้าภาพ
//   think              เจ้าภาพ: เห็นผู้เล่น → ไล่ → ตี → เลิกไล่แล้วกลับไปเดินเล่น
// ช่องของมอน f: dir ทิศที่อยากเดิน (±.42 เดินเล่น, ±.8 ไล่) · f หันหน้า · s แท่นที่ยืน · tk เป้าหมาย · ag เวลาที่ยังโกรธ
//   wd/wt ทิศและเวลาเดินเล่น · nb/nt เพื่อนที่ชิดอยู่ด้านไหน เมื่อไร · wq เวลาที่ต่อแถวรอ · gt ครั้งล่าสุดที่หันหลบ
const MonMove = (() => {
  const WALK = .42, RUN = .8
  const EDGE = 24            // ระยะเว้นจากขอบแท่น
  const GAP = 34, GAP_BIG = 52 // ระยะห่างระหว่างตัว ปกติ / มีตัวหัวหน้า
  const MAX_CHASE = 5        // เข้าหาเองพร้อมกันไม่เกินกี่ตัวต่อผู้เล่น (ตัวที่ถูกตีสวนได้ไม่จำกัด)
  const FLY = new Set([0, 3, 7, 9, 10, 11, 12, 26, 50])
  const rand = (a, b) => a + Math.random() * (b - a)

  // ความเร็วก้าวจริงของแต่ละตัว (หน่วยโลก/วิ ที่จังหวะปกติ) วัดจากเท้าในภาพ · เดินเล่นเร่ง 2.4 เท่า ไล่ตาม 3.6 เท่า
  const GAIT = {
    0: 24, 1: 11, 2: 5, 3: 20, 4: 12.5, 5: 5.6, 6: 4.3, 7: 24, 8: 4.5, 9: 26,
    10: 30, 11: 22, 12: 20, 13: 5, 14: 20, 15: 4.5, 16: 8, 17: 4.5, 18: 5.7, 19: 5,
    20: 6.1, 21: 14.4, 25: 10, 29: 10.2,
    30: 19.4, 31: 16, 34: 25.2, 35: 15.9, 37: 16.3, 38: 19.3, 39: 21.6,
    40: 18.1, 41: 8.5, 42: 30, 43: 16, 44: 17.6, 45: 14, 46: 16.2, 47: 11.9, 48: 10, 49: 12.2,
    51: 16.8, 52: 21.2, 53: 13.3, 54: 18.5, 55: 14.5, 56: 13.4, 57: 18.6, 58: 13.2, 59: 22.5,
    60: 30, 61: 24.6, 62: 10.1, 63: 16.9, 64: 10, 65: 24.7, 66: 26.2, 67: 11.1, 68: 23.8, 69: 20,
    70: 10, 71: 12, 72: 15.5, 73: 20, 74: 14.1, 75: 30, 76: 12.4, 77: 30, 78: 26.7, 79: 13.8,
    80: 22, 81: 34, 82: 22.8, 83: 13.6, 84: 18.9,
  }

  // ความเร็วขั้นต่ำ: มอนก้าวสั้นก็ต้องเดินและไล่ทัน (ช่วงที่เร็วกว่าก้าวใช้จังหวะกระโจน ใน monhd.js)
  function pace(f, run) {
    const u = GAIT[f.mob]
    if (!u) return run ? 120 : 66
    const least = run ? (f.elite ? 86 : 72) : f.elite ? 34 : 27
    return Math.max(u * (f.elite ? 1.8 : 1) * (run ? 3.6 : 2.4), least)
  }
  // จำกัดความเร็ว v ของมอนให้ไม่เกินก้าวในภาพ (ฮีโร่และบอสไม่จำกัด)
  function cap(f, v) {
    if (f.mob == null || f.boss || !GAIT[f.mob] || !f.dir) return v
    return Math.sign(v) * Math.min(Math.abs(v), pace(f, Math.abs(f.dir) > .6))
  }

  const range = f => { const q = World.surf[f.s]; return [Math.max(60, q.x + EDGE), Math.min(World.W - 60, q.x + q.w - EDGE)] }

  // ไม่ยืนทับกัน: คืนตัวคูณความเร็ว (0 หยุดรอ, 1 เดินปกติ) · ไม่ใช้แรงดัน เพราะจะไถลถอยหลัง
  function gap(f, dt) {
    const S = Game.S
    if (f.mob == null || f.boss || f.dum || f.s < 0 || f.at || f.fo || S.mp?.guest) return 1
    let n = null, d = 1e9
    for (const p of S.F) if (p !== f && p.mob != null && !p.dead && p.s === f.s) { const a = Math.abs(p.x - f.x); if (a < d) { d = a; n = p } }
    const need = n && (f.elite || n.elite) ? GAP_BIG : GAP
    if (d >= need * 1.4) { f.wq = 0; return 1 }
    const side = Math.sign(n.x - f.x) || (f.i > n.i ? -1 : 1)
    f.nb = side; f.nt = S.time
    if (d >= need) return 1

    if (Math.abs(f.dir) > .6) { // กำลังไล่: ต่อแถวตามความเร็วตัวหน้า · รอเกิน 1.2 วิ ให้เดินผ่านไปได้
      if (Math.sign(f.dir) !== side || f.wq > 1.2) return 1
      if (d < need * .6 && (n.at || f.i > n.i)) { f.wq = (f.wq || 0) + dt; return 0 }
      return n.at ? 1 : Math.min(1, .35 + Math.abs(n.vx) / 90)
    }
    // เดินเล่นเจอเพื่อน: หันหลังเดินหลบ · ไม่มีที่ให้หลบหรือเพิ่งหัน ให้ยืนก่อน
    if (f.tk || f.tg || Math.sign(f.dir) === -side || !f.dir && d > need * .6) return 1
    const [lo, hi] = range(f), room = side > 0 ? f.x - lo : hi - f.x
    if (room < 30 || S.time - (f.gt ?? -9) < 1.2) { f.dir = 0; return 1 }
    f.gt = S.time; f.wd = -side; f.wt = Math.max(f.wt || 0, .8 + Math.random() * .8); f.dir = -side * WALK
    return 1
  }

  function wander(f, dt) {
    const [lo, hi] = range(f)
    f.wt -= dt
    if (f.wt <= 0) {
      f.wt = rand(1, 3.2); f.wd = [-1, 1, 0, -1, 1][Math.random() * 5 | 0]
      if (f.wd === f.nb && Game.S.time - (f.nt ?? -9) < .6) f.wd = -f.wd // ไม่สุ่มเดินเข้าหาเพื่อนที่ชิดอยู่
    }
    if (f.x < lo || f.x > hi) { f.wd = f.x < lo ? 1 : -1; f.wt = Math.max(f.wt, 1) }
    f.dir = (f.wd || 0) * WALK
  }

  // n = ข่าวล่าสุดจากเจ้าภาพ {x, s, d ทิศ, v ความเร็ว, f หันหน้า, T เวลาที่ได้} · quiet = ms ที่ข่าวเงียบไป
  function follow(f, dt, n, now, quiet) {
    if (quiet > 450) return wander(f, dt)
    if (!n) return
    const run = n.v > 45; f.wd = n.d
    const age = Math.min(.4, (now - n.T) / 1000), e = n.x + n.d * pace(f, run) * age - f.x
    if (n.s === f.s) { f.x += e * Math.min(1, dt * (Math.abs(e) > 160 ? 20 : 5)); f.dir = n.d * (run ? RUN : WALK) }
    else { f.s = f.ls = n.s; f.x = n.x; f.y = World.sy(n.s, n.x) }
    if (n.f) f.f = n.f
  }

  // attack(f, o) เรียกเมื่อเป้าหมายอยู่ในระยะและพร้อมตี · idle(f, dt) เรียกตอนไม่มีเป้าหมาย (ฟื้นเลือด)
  function think(f, dt, { attack, idle }) {
    const S = Game.S, fly = f.d.rg === 'r', reachY = fly ? 150 : 46
    const P = S.F.filter(p => p.mob == null && !p.dead && !(p.hide > 0))
    f.ag -= dt
    if (f.tk && (!P.includes(f.tk) || Math.abs(f.tk.x - f.x) > 680)) f.tk = null
    if (!f.tk || f.ag <= 0) {
      const see = f.elite ? 340 : FLY.has(f.mob) ? 290 : 260, busy = p => S.F.reduce((k, o) => k + (o.tk === p && !o.dead), 0)
      f.tk = null; let b = 1e9
      for (const p of P) {
        const a = Math.abs(p.x - f.x)
        if (a < see && Math.abs(p.y - f.y) < 64 && a < b && (f.elite || p === f.tkl || busy(p) < MAX_CHASE)) { b = a; f.tk = p }
      }
      f.tkl = f.tk; if (f.tk) f.ag = 3
    }
    const o = f.tk
    if (!o) { idle(f, dt); return wander(f, dt) }
    f.cq = 0
    const dx = o.x - f.x, a = Math.abs(dx), dy = Math.abs(o.y - f.y)
    if (a < f.d.r && dy < reachY) {
      if (a > 10) f.f = dx < 0 ? -1 : 1 // ซ้อนกันพอดี: ไม่หันซ้ายขวารัว
      if (f.acd <= 0 && !(o.inv > 0)) return attack(f, o)
    }
    if (a > f.d.r * (fly ? .7 : .75) || o.s === f.s && a > 16 && dy >= reachY) f.dir = Math.sign(dx) * RUN
    const [lo, hi] = range(f)
    if (f.x < lo && f.dir < 0 || f.x > hi && f.dir > 0) f.dir = 0 // ถึงขอบแท่น: หยุดยืนมอง
  }
  return { GAIT, pace, cap, gap, wander, follow, think }
})()
