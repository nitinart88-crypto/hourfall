// Rare heroes · Retro motion (from Hourfall-Rare-Retro-Motion)
// Bodies are baked into assets/heroes/body-XX (96px cells, feet at 48,88) and sheet-XX (160px cells, feet at 64,111)
// with the same frame layout as before: 0–5 idle, 6–13 walk, 14–21 run, 22–32 attack, 34–48 skill, 50–73 ultimate.
// The spell effects are drawn live by retroFX() so they reach the real target in battle.
const retroFX = (() => {
  const { PI, sin, cos, max, min } = Math, T = 2 * PI
  const elements = ['#ffed80', '#ffac5a', '#70ffbf', '#ffed80', '#70ffbf', '#d0b0ff', '#ffac5a', '#68ceff', '#ff8fc8', '#d398ff', '#ff7951', '#ffac5a', '#ff7951', '#70ffbf', '#d398ff']
  const small = 'clock shield fold heal wheel mirror shard snow ribbon wing sun shield gear leaf glass'.split(' ')
  const big = 'clock bell fold heal wheel mirror shard snow ribbon wing sun shield gear leaf glass'.split(' ')
  const tints = '#ffd047 #ffcf58 #61dfff #67ffae #6ff0e0 #c9a2ff #cd7aff #9abaff #ff7dbd #9efa6e #ff9138 #ffdb70 #ffb456 #9aff7e #5effe6'.split(' ')
  const casters = [2, 3, 5, 7, 9, 10, 13, 14]
  const cl = x => min(1, max(0, x)), ease = x => cl(x) ** 2 * (3 - 2 * cl(x)), pulse = (t, a, b, c, d) => ease((t - a) / (b - a)) * (1 - ease((t - c) / (d - c)))
  let g
  function line(points, col, w = 2) { g.beginPath(); for (const [x, y] of points) g.lineTo(x, y); g.strokeStyle = col; g.lineWidth = w; g.stroke() }
  function circ(x, y, r, col, w = 1, s = 0, e = T) { g.beginPath(); g.arc(x, y, Math.max(0, r), s, e); g.strokeStyle = col; g.lineWidth = w; g.stroke() }
  function glow(x, y, r, col) { if (r <= 0) return; const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, col); f.addColorStop(1, 'transparent'); g.fillStyle = f; g.fillRect(x - r, y - r, 2 * r, 2 * r) }
  function star(x, y, r, h = 4, col = '#fff6ca') { g.fillStyle = col; g.beginPath(); for (let j = 0; j < 2 * h; j++) { const k = PI * j / h, s = j % 2 ? r * .32 : r; g.lineTo(x + s * cos(k), y + s * sin(k)) } g.fill() }
  function dial(x, y, r, t, alpha) {
    g.save(); g.translate(x, y); g.globalAlpha *= alpha; glow(0, 0, r * 1.3, '#ffc24d89'); for (const z of [1, .94, .76, .26]) circ(0, 0, z * r, '#ffe291', z == 1 ? 3 : 1)
    for (let i = 0; i < 60; i++) { g.rotate(T / 60); line([[0, -r * .94], [0, -r * (i % 5 ? .89 : .76)]], '#fff3bf', i % 5 ? 1 : 3) }
    for (const j of [t, t * .32 + 1.7]) line([[0, 0], [r * .7 * sin(j), -r * .7 * cos(j)]], '#fffbd5', 4)
    g.restore()
  }
  function sign(x, y, s, k, color, rot = 0) {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.fillStyle = color; g.lineCap = 'round'
    if (k === 'heal') { g.fillRect(-5, -16, 10, 32); g.fillRect(-16, -5, 32, 10) }
    else if (k === 'shield') { line([[-17, -13], [0, -20], [17, -13], [14, 6], [0, 20], [-14, 6], [-17, -13]], color, 3); star(0, -1, 12) }
    else if (k === 'snow') { for (let j = 0; j < 6; j++) { g.rotate(PI / 3); line([[0, 0], [0, -20]], color); line([[-5, -14], [0, -9], [5, -14]], color) } }
    else if (k === 'leaf' || k === 'wing') { for (const j of k === 'wing' ? [-1, 1] : [1]) { g.beginPath(); g.ellipse(8 * j, -6, 6, 14, .74 * j, 0, T); g.fill(); if (k === 'wing') { g.beginPath(); g.ellipse(6 * j, 6, 4, 9, -.8 * j, 0, T); g.fill() } } line([[-6, 8], [9, -8]], '#fffdea', 1) }
    else if (k === 'fold') { line([[-18, -11], [-2, -2], [12, -16], [7, 0], [20, 2], [0, 10], [-18, -11]], color, 3); line([[0, 10], [-2, -2]], color) }
    else if (k === 'blade') { line([[-14, 16], [-6, -6], [16, -19], [8, 0], [-14, 16]], color, 4); line([[-15, 1], [1, 16]], '#ffe6c6', 3) }
    else if (k === 'gear') { circ(0, 0, 12, color, 5); for (let i = 0; i < 8; i++) { g.rotate(PI / 4); g.fillRect(-2, -19, 4, 6) } }
    else if (k === 'glass') { line([[-12, -17], [12, -17], [-12, 17], [12, 17], [-12, -17]], color, 3); star(0, 0, 7) }
    else if (k === 'wheel') { for (let i = 0; i < 3; i++) { g.rotate(T / 3); g.fillStyle = '#ffb52e'; g.beginPath(); g.moveTo(5, -11); g.quadraticCurveTo(16, -23, 2, -20); g.quadraticCurveTo(-9, -17, -8, -8); g.fill() } g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(0, 0, 11, 0, T); g.fill(); circ(0, 0, 11, '#ffc845', 4); line([[0, -7], [0, 0], [5, 2]], '#5a3a10', 2) }
    else if (k === 'mirror') { line([[-9, -14], [6, -20], [14, 2], [-2, 19], [-9, -14]], color, 3); g.globalAlpha *= .45; g.fill(); g.globalAlpha /= .45; line([[-4, -8], [5, -12]], '#ffffff', 2); line([[-1, 2], [7, -2]], '#ffffff', 2) }
    else if (k === 'ribbon') { for (const [w, c] of [[8, color], [2.5, '#fff0f8']]) { g.beginPath(); g.moveTo(-19, 10); g.bezierCurveTo(-8, -26, 4, 26, 19, -10); g.strokeStyle = c; g.lineWidth = w; g.stroke() } }
    else if (k === 'bolt') { line([[9, -18], [-9, 1], [7, 0], [-10, 19]], color, 5) }
    else if (k === 'bell') { line([[-16, 10], [-11, 2], [-9, -10], [0, -16], [9, -10], [11, 2], [16, 10], [-16, 10]], color, 3); circ(0, 13, 3, color, 3) }
    else if (k === 'shard') { line([[0, -25], [11, 1], [0, 17], [-11, 1], [0, -25], [0, 17]], color, 3) }
    else if (k === 'sun') { star(0, 0, 25, 10, color); circ(0, 0, 11, '#fffcd0', 4) }
    else star(0, 0, 19, 5, color)
    g.restore()
  }
  // Heroes 1–14 (preview magicFX). x,y: hero feet; cx,cy: target centre (all in preview units)
  function magic(n, t, m, x, y, cx, cy, front) {
    const ult = m == 4, atk = m == 2, cast = m == 3, target = ult ? .59 : cast ? .52 : .425, kind = (ult ? big : small)[n], color = atk ? elements[n] : tints[n], v = pulse(t, .09, .32, target + .04, .94), z = cl((t - target + .02) / .33), def = ['heal', 'shield'].includes(kind) && !atk, mid = (x + cx) / 2
    if (!v || m == 1) return
    g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = v
    if (!front && !atk) {
      const radius = (ult ? 140 : 94) * v
      g.translate(x, y - 5); g.scale(1, .23); circ(0, 0, radius, color, 4); circ(0, 0, radius * .8, color, 2)
      for (let k = 0; k < 12; k++) star(radius * cos(k * T / 12 + t * 7), radius * sin(k * T / 12 + t * 7), 7, 4, color)
      g.restore(); g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = v
      if (ult) {
        glow(mid, cy - 32, 219, color + '52'); for (let i = 0; i < 3; i++) circ(mid, cy - 25, 105 + i * 27, color, 2, t * 7 + i * 2, t * 7 + i * 2 + 3)
        for (let k = 0; k < 9; k++) sign(mid + 161 * cos(k * T / 9 + t * 3), cy - 25 + 149 * sin(k * T / 9 + t * 3), .75, kind, color, k * .65 + t)
      }
    }
    if (front) {
      const u = ease((t - (target - .19)) / .19), sx = x + 82, sy = y - 98, px = sx + (cx - sx) * u, py = sy + (cy - sy) * u - 34 * sin(u * PI)
      if (atk && !casters.includes(n)) {
        const a = cl((t - .27) / .27)
        g.globalAlpha *= sin(a * PI); for (let k = 0; k < 8; k++) circ(cx - 94, cy + 14, 88 + k, color, 3, -3 + a * 3.4 + k * .06, -1.35 + a * 3.4 + k * .06)
        if (n === 4) for (let k = 0; k < 4; k++) line([[x - 150, y - 63 + k * 12], [x - 26, y - 48 + k * 10]], color, 2)
        g.globalAlpha = v
      } else if (!def && t < target + .06) { glow(px, py, 54, color); sign(px, py, atk ? .79 : 1.22, atk ? 'spark' : kind, color, t * 4) }
      if (def) { for (let j = -1; j < 2; j++) { const fx = x + 140 * j, fy = y - 47 - 22 * cl(t * 1.1) - j * j * 24; sign(fx, fy, 1.6 + v * .5, kind, color); if (kind === 'shield') circ(fx, fy, 56, color, 2) } }
      if (!atk) {
        const count = ult ? 16 : 8
        for (let j = 0; j < count; j++) {
          const a = j * T / count + 3 * t, r = (ult ? 100 : 69) * (1 + z * .71) * v; let bx = cx + r * cos(a), by = cy + r * sin(a)
          if (['leaf', 'heal', 'snow', 'wing'].includes(kind)) { bx = def ? x - 134 + (73 * j) % 268 : cx - 108 + (43 * j) % 216; by = cy - 125 + ((j * 53 + (kind === 'heal' ? -1 : 1) * t * 317 + 400) % 225) }
          if (kind === 'shard') { by = cy + 108 - 80 * v * (1 + .44 * sin(j)); bx = cx - 102 + 202 * j / count }
          if (kind === 'wheel' || kind === 'fold') { bx = x + 50 + (j * 36 + t * 440) % (cx - x + 30); by = cy - 17 + 43 * sin(j * 4) }
          if (kind === 'bell') circ(cx, cy, 20 + ((t * 220 + 30 * j) % 120), color, 1)
          sign(bx, by, .36 + .42 * v, kind, color, kind === 'heal' || kind === 'shield' || kind === 'shard' ? 0 : .62 * sin(j + t * 6))
        }
        if (!def) sign(cx, cy, (ult ? 3.5 : 2.1) * v, kind, color, kind === 'gear' || kind === 'sun' ? t * 6 : 0)
      }
      if (z > 0 && !def) {
        g.globalAlpha = (1 - z) ** 1.6; glow(cx, cy, ult ? 108 : 52, color + 'ab'); circ(cx, cy, 7 + z * (ult ? 158 : 84), color, 4)
        for (let j = 0; j < (ult ? 34 : 14); j++) { const a = j * 2.4, r = (55 + (j * 23) % 113) * Math.sqrt(z); star(cx + r * cos(a), cy + r * sin(a), 4 + j % 5, 4, color) }
      }
    }
    g.restore()
  }
  // Kiran (hero 0): clock dial, slashes and impact from the preview's own draw()
  function kiran(t, m, x, y, cx, cy, front) {
    const ult = m == 4, cast = m == 3, mid = (x + cx) / 2 - 36
    g.save(); g.globalCompositeOperation = 'source-over'
    if (!front) {
      const v = cast ? pulse(t, .25, .46, .73, .96) : ult ? pulse(t, .04, .35, .71, .95) : 0
      if (v > 0) {
        const dx = cast ? cx - 19 : mid, dy = cast ? cy + 3 : cy - 20
        dial(dx, dy, (cast ? 110 : 182) * (.6 + .4 * v), cast ? min(t, .52) * 19 : t * 15, v * .88)
        for (let j = 0; j < 35; j++) { const r = 55 + (j * 17) % 142, k = j * 37 + (cast ? min(t, .52) : t) * 3; glow(dx + r * cos(k), cy - 14 + r * sin(k), j % 5 + 2, 'rgba(255,216,93,' + v + ')') }
      }
    } else if (m >= 2) {
      if (ult) for (let j = 0; j < 3; j++) {
        const u = cl((t - .34 - j * .10) / .14)
        if (u > 0 && u < 1) { g.save(); g.globalAlpha = sin(u * PI) * .88; g.translate(cx + 7, cy - 33 + j * 19); g.rotate(j % 2 ? -.75 : .67); const l = -145 + 195 * u; line([[l - 105, 0], [l + 104, 0]], j == 1 ? '#84dbff' : '#ffb344', 7); line([[l - 72, 0], [l + 105, 0]], '#fffce0', 3); g.restore() }
      }
      const p = cast ? .52 : ult ? .59 : .425, q = cl((t - p + .13) / .20), power = pulse(t, p - .13, p - .035, p + .02, p + .23)
      g.globalAlpha = power
      if (!cast) {
        g.save(); g.translate(ult ? cx - 50 : cx - 125, cy + 16); g.rotate(-.38); g.scale(1, .75)
        for (let j = 0; j < 22; j++) { const f = q - j * .027; if (f < 0) continue; circ(0, 0, ult ? 165 : 117, j < 5 ? '#fffbd8' : '#ffb535', 12 * (1 - j / 22), -2.15 + f * 3.1, -1.96 + f * 3.1) }
        g.restore()
      }
      if (cast) line([[x + 92, y - 110], [cx - 19, cy + 3]], '#ffdf7e', 3)
      const r = cl((t - p) / .28), hx = ult ? cx + 9 : cast ? cx - 19 : cx - 27, hy = cast ? cy + 3 : cy + 14
      glow(hx, hy, 69 * power + .01, '#ffcf62')
      if (t >= p) {
        g.globalAlpha = (1 - r) ** 1.6
        for (let j = 0; j < (ult ? 56 : 22); j++) { const k = j * 2.4, rr = (35 + j % 9 * 11) * (ult ? 2 : 1) * Math.sqrt(r); line([[hx + rr * cos(k), hy + rr * sin(k)], [hx + rr * 1.22 * cos(k), hy + rr * 1.22 * sin(k)]], j % 2 ? '#ffc55d' : '#fff7ce', j % 3 + 1) }
        circ(hx, hy, 4 + r * (ult ? 205 : 123), '#ffe196', 4 * (1 - r) + .1)
        if (ult) { for (const s of [-1, 1]) line([[hx - 175, hy + 166 * s], [hx + 175, hy - 166 * s]], '#fff1ac', 8 * (1 - r) + .1); glow(hx, hy, 145, '#ffcd7388') }
      }
    }
    g.restore()
  }
  // ctx, hero 0–14, mode 2 attack / 3 skill / 4 ultimate, t 0..1, hero feet (hx,hy), target centre (tx,ty),
  // k = canvas px per preview unit, flip for heroes facing left, front = draw the layer in front of bodies
  return function (ctx, n, m, t, hx, hy, tx, ty, k, flip, front) {
    if (!(n >= 0 && n < 15) || m < 2) return
    g = ctx; g.save(); g.translate(hx, hy); g.scale(flip ? -k : k, k)
    const cx = (flip ? hx - tx : tx - hx) / k, cy = (ty - hy) / k
    if (n) magic(n, t, m, 0, 0, cx, cy, front); else kiran(t, m, 0, 0, cx, cy, front)
    g.restore()
  }
})()
const retroCasters = [2, 3, 5, 7, 9, 10, 13, 14]
