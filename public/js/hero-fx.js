// ฮีโร่ที่มีเอฟเฟกต์ของตัวเอง
const HERO_FX = { 0: KIRAN_FX, 2: OREN_FX, 5: VEYRA_FX, 9: SILE_FX, 10: ASHEN_FX, 12: PICO_FX, 13: SENNA_FX, 14: VOSS_FX }
// ของที่บินไปหาเป้าในสนาม (ใช้ทั้ง Story และสะพาน) · ms = เวลาบิน
const HeroShot = (() => {
  const add = (a, hero, kind, x0, y0, x1, y1, ms, n = 0, big = false) => (a.hshots ||= []).push({ hero, kind, x0, y0, x1, y1, ms: Math.max(90, ms), n, big, at: performance.now() })
  function draw(g, a, now, sp = 1) { if (!a.hshots?.length) return; a.hshots = a.hshots.filter(o => { const f = HERO_FX[o.hero], q = now - o.at; if (q < 0) return true; if (q < o.ms) { if (!['storm', 'nova', 'heal'].includes(o.kind)) f.fly(g, o, q / o.ms); return true } return f.land(g, o, (q - o.ms) * .06 * sp) !== false }) }
  return { add, draw }
})()
