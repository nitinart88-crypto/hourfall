// Eternal Bridge (ดันพิเศษ · สะพานนิรันดร์): a real-time auto battle, not turn-based.
// 4 heroes in a line (หน้า, กลาง, หลัง, หลัง 2) walk right along the bridge; monsters walk in from the right and they clash.
// Wave setup and rewards come from the adventure module: H.bridgeSetup() and H.raidSpoils().
const bridgeSlots = ['หน้า', 'กลาง', 'หลัง', 'หลัง 2']
const bridgeBg = new Image(); bridgeBg.src = 'assets/bg/battle-bridge.webp'
let bridge = null, bridgeSpeed = uxPrefs.bridgeSpeed
// What happens after FINISH: 'farm' = replay the same wave, 'next' = go to the next wave, '' = back to the Lobby.
let bridgeMode = Save.load('hf-bridge-mode', v => ['farm', 'next', ''].includes(v)) ?? ''
function setBridgeMode(mode) {
  bridgeMode = mode
  Save.store('hf-bridge-mode', mode)
  document.querySelectorAll('[data-mode]').forEach(el => (el.checked = el.dataset.mode === mode))
}
const modeTicks = () => [['farm', 'ฟาร์มวนชั้นเดิม'], ['next', 'ไปชั้นถัดไป']].map(([m, label]) => `<label class=tick><input type=checkbox data-mode=${m} ${bridgeMode === m ? 'checked' : ''} onchange="setBridgeMode(this.checked?'${m}':'')"> ${label}</label>`).join('')

// ---------- Formation: the team page lives in the adventure module (H.bteam) ----------
function bridgeFormation(slot = 0) { H.bteam(slot) }

// ---------- Battle ----------
const meleeKeys = ['blade', 'twin', 'hammer', 'bash', 'fist']
// How hard one bridge stage is. Stage = wave number, grade = ปกติ / ยาก / นรก.
// Higher stages bring more squads, bigger squads, elites, and stronger ATK / DEF / HP / status resistance.
function bridgeLevel(raid) {
  const w = raid.w, q = raid.q, step = w - 1 + q * 6
  return {
    squads: Math.min(10, 7 + Math.floor((w - 1) / 6) + q),
    maxSize: Math.min(5, 3 + Math.floor((w - 1) / 4) + q),
    hp: 1 + .07 * step, atk: 1 + .05 * step,
    def: Math.min(45, 2 * step), resist: Math.min(60, 3 * step), speed: 1 + Math.min(.4, .02 * step),
    elite: Math.min(.6, .05 * (w - 1) + .15 * q),
  }
}
function bridgeSquads(raid, level) {
  const vault = H.bridgeGoal().vault, list = []
  for (let n = 0; n < level.squads; n++) {
    const size = 3 + Math.floor(Math.random() * (level.maxSize - 2))
    const ids = Array.from({ length: size }, (_, j) => (vault * 4 + raid.w * 3 + n * 2 + j) % 20)
    list.push({ ids, elite: Math.random() < level.elite ? Math.floor(Math.random() * size) : -1 })
  }
  if (raid.leader) list[list.length - 1] = { ids: [raid.ids[0], ...list[list.length - 1].ids.slice(0, 2)], elite: -1 }
  return list
}
// A squad walks onto the bridge together from the right edge of the screen.
function spawnSquad(b) {
  const sq = b.squads[b.next++], L = b.level
  MM.need(sq.ids)
  sq.ids.forEach((i, j) => {
    const boss = i >= 20, elite = j === sq.elite, hp = Math.round((boss ? 4700 * 2.2 : 650 * (elite ? 2.6 : 1)) * b.power * L.hp)
    b.foes.push({ i, j, foe: true, boss, elite, hp, full: hp, x: b.cam + 1000 + j * 58 + (boss ? 200 : 0), y: boss ? 420 : [340, 308, 366, 322, 352][j % 5],
      range: boss ? (monsterData[i].attack === 'ranged' ? 300 : 200) : monsterData[i].attack === 'ranged' ? 200 : 66, every: (boss ? 1.4 : 1.8) / L.speed, wait: .8 + j * .25,
      speed: (boss ? 38 : 50) * L.speed, key: [0, 2, 3, 7, 9, 11, 12, 14, 22, 24].includes(i) ? 'magic' : 'blade', anim: null, special: 6,
      atk: L.atk * (elite ? 1.5 : 1), def: L.def / 100, resist: L.resist, attacks: 0 })
  })
  b.lastSpawn = b.time
  sfxPlay(sq.ids.some(i => i >= 20) ? 'boss_roar' : 'squad_horn', { vol: .8, gap: 0 })
  $('bridgeReport').textContent = `ชุดที่ ${b.next}/${b.squads.length} บุกเข้ามา · ${sq.ids.length} ตัว` + (sq.elite >= 0 ? ' · มีตัวหัวหน้า' : '') + (sq.ids.some(i => i >= 20) ? ' · บอสมาแล้ว!' : '')
}
function bridgeLevelText(raid) {
  const L = bridgeLevel(raid)
  return `${L.squads} ชุด × 3–${L.maxSize} ตัว · HP ×${L.hp.toFixed(2)} · ATK ×${L.atk.toFixed(2)} · DEF ${L.def}% · ต้านสถานะ ${L.resist}%` + (L.elite ? ` · หัวหน้า ${Math.round(L.elite * 100)}%` : '')
}

function runBridge(wave) {
  const setup = H.bridgeSetup(wave), { raid, power } = setup
  const front = 260
  const heroes = setup.team.map((u, pos) => {
    const key = normal29(u.i), melee = meleeKeys.includes(key)
    const hp = Math.round(u.full * setup.syn.hp)
    return { ...u, hp, full: hp, foe: false, x: front - pos * 62, y: [350, 312, 362, 322][pos], key, melee,
      range: melee ? 70 : 250 + (pos > 1 ? 30 : 0), every: Math.max(.8, 1.5 * 100 / Math.max(60, u.spd)), wait: .3 + pos * .2,
      cd: u.skills.map((v, j) => 2.5 + j * 2 + pos * .4), shield: 0, anim: null, saved: false, front: pos < 2 }
  })
  // โบนัสทีม: ฮีลและโล่แรงขึ้น
  heroes.forEach(h => { for (const q of [7, 8]) h.v[q] = (100 + h.v[q]) * setup.syn.heal - 100 })
  const level = bridgeLevel(raid), squads = bridgeSquads(raid, level)
  bridge = { setup, raid, power, heroes, foes: [], level, squads, next: 0, lastSpawn: -99, cam: 0, time: 0, fx: [], shots: [], vfx: {}, end: null, era: setup.era, p: setup.timePower, eraDone: [false, false, false], last: performance.now(), syn: setup.syn, tsk: { ...H.bSkills[setup.tsk], k: setup.tsk, charge: H.bSkills[setup.tsk].need / 2, until: 0 },
    // สะพานเป็นเวลาจริง: 1 รอบของสกิล = 5 วินาที (กติกากลางใน js/skillset.js)
    team: heroes, L: BR_ROUND, get T() { return this.time }, get early() { return this.time < 6 }, rnd: Math.random,
    el: (u, f) => u ? bridgeEdge(bridge, u, f) : 1, say: (u, t, c, type, crit) => bridgeSay(bridge, u, t, c, type, crit),
    stop: (f, kind) => { f.stop = kind; f.stopUntil = bridge.time + 2.2 }, baton: h => { h.cd = h.cd.map(c => Math.max(0, c - 6)); h.wait = 0 } }
  if (bridge.era === 1) heroes.forEach(h => (h.shield += Math.round(h.full * (5 + bridge.p) / 100)))
  heroes.forEach(h => { if (h.i === 1) h.shield += Math.round(.15 * h.full * h.passAmp); if (h.i === 11) heroes.slice(0, 2).forEach(x => (x.shield += Math.round(.1 * x.full * h.passAmp))) })
  pop('bridge', setup.title, `<section id=bridgeRun><div class=stageWrap><canvas id=bridgeStage width=960 height=450></canvas>
<div id=bridgeTop><button onclick="H.vaultPage()">■ ถอย</button><b id=bridgeClock></b><button id=tskBtn onclick="bridgeTeamSkill(bridge,true)"></button><div><button onclick="bridgeSpeed=bridgeSpeed===1?2:1;uxPrefs.bridgeSpeed=bridgeSpeed;savePrefs();this.textContent='×'+bridgeSpeed">×${bridgeSpeed}</button> ${modeTicks()}</div></div></div>
<div id=bridgeCards></div><footer><b id=bridgeReport>เดินข้ามสะพาน…</b><small id=bridgeStock>${setup.bag}</small></footer><div id=bridgeActions class=row></div></section>`)
  bridgeCards()
  requestAnimationFrame(bridgeFrame)
}

// ---------- ฮีโร่โมเดลชุดเดียวกับ Story Mode (js/story-models.js) ----------
// เป็นภาพอย่างเดียว: จังหวะดาเมจและค่าต่อสู้ยังมาจาก h.anim / b.shots เหมือนเดิม · ถ้าโมเดลยังโหลดไม่เสร็จใช้ภาพพิกเซลเดิมไปก่อน
const nmOk = h => h.i < 15 && typeof SM !== 'undefined' && SM.ok(h.i)
const vx = u => u.foe || !nmOk(u) ? u.x : u.x - u.pos * 26 // ตำแหน่งที่วาด: เว้นห่างกว่าตำแหน่งในกติกา เพราะโมเดลตัวกว้างกว่า
const NM_FPS = 105 // ความเร็วท่า (เฟรมต่อวินาที) ใกล้เคียง Story Mode
// เริ่มท่า A ให้เฟรมที่โดนครั้งแรกตรงกับ hit วินาทีหลังเริ่ม แล้วปล่อยให้ท่าเล่นต่อจนจบจังหวะ
function nmAct(b, h, A, hit) {
  const M = SM.act(h.i, A), H = M.hits, f0 = H.length ? H[0][0] : Math.round(M.len * .5)
  h.vis = { A, at: b.time, from: Math.max(0, f0 - hit * NM_FPS), end: Math.min(M.len, (H.length ? H[H.length - 1][0] : f0) + 40) }
}
const nmFrame = (h, T) => h.vis.from + (T - h.vis.at) * NM_FPS
function nmHero(g, b, h, x, y, T, walking) {
  const z = SM.sz(h.i), v = h.vis, t = v ? nmFrame(h, T) : 0
  if (!alive(h)) { h.deadT ??= T; const d = (T - h.deadT) * 60; g.save(); g.globalAlpha = Math.max(0, Math.min(1, (120 - d) / 30)); SM.body(g, h.i, 'Death', d, x, y, z); g.restore(); return }
  h.deadT = null
  if (v && t < v.end) {
    const ex = SM.act(h.i, v.A).ex; if (ex) x -= ex * z * Math.max(0, Math.min(1, (t - v.end + 18) / 18)) // ถอยกลับที่เดิมหลังท่าที่พุ่งไปข้างหน้า
    const p = SM.at(h.i, v.A, t), ox = x - p[1] * z, oy = y - 378 * z, M = SM.act(h.i, v.A)
    SM.layer(g, h.i, v.A, t, ox, oy, z, 'Back'); SM.body(g, h.i, v.A, t, x, y, z)
    h.over = () => { SM.layer(g, h.i, v.A, t, ox, oy, z, 'Front'); if (h.melee) M.hits.forEach((q, k) => { const X = ox + q[1] * z, Y = oy + Math.min(q[2], 330) * z; if (!M.own && !M.fx) SM.slash(g, X, Y, t - q[0], k, .55); SM.impact(g, X, Y, t - q[0], .34) }) }
    return
  }
  h.vis = null
  const e = (T - (h.hit ?? -9)) * 90
  if (e < 36) SM.body(g, h.i, 'Hit', e, x, y, z)
  else SM.body(g, h.i, walking ? h.running ? 'Run' : 'Walk' : 'Idle', T * 60 + h.pos * 17, x, y, z)
}

const bridgeLive = b => b === bridge && panel.open && view === 'bridge' && !!$('bridgeStage')
const alive = u => u.hp > 0

function bridgeFrame(now) {
  const b = bridge
  if (!bridgeLive(b)) return
  const dt = Math.min(.05, (now - b.last) / 1000) * bridgeSpeed
  b.last = now
  if (!b.end) bridgeStep(b, dt)
  else if (!b.moved && now - b.endAt > 4200) { b.moved = true; bridgeAfter(b); return }
  bridgeDraw(b, now)
  if (Math.floor(b.time * 4) !== b.cardTick) { b.cardTick = Math.floor(b.time * 4); bridgeCards() }
  requestAnimationFrame(bridgeFrame)
}

const BR_ROUND = 5, BR_CD = .6 // สู้ต่อเนื่องไม่มีเทิร์น คูลดาวน์จึงเหลือ 60% ของค่าในหน้าสกิล
const foesNear = (b, h) => b.foes.filter(f => alive(f) && f.x - h.x < 420 && f.x > h.x - 40)
// ให้กติกากลางเห็นเฉพาะศัตรูที่อยู่ใกล้ พร้อมแบ่งแถวหน้า/หลังตามระยะ
function withNear(b, near, fn) {
  const all = b.foes, k = Math.min(3, Math.ceil(near.length / 2)); near.slice().sort((x, y) => x.x - y.x).forEach((f, n) => { f.front = n < k; f.lane = f.y })
  b.foes = near; try { return fn() } finally { b.foes = all }
}
function bridgeSay(b, u, text, color, type, crit) {
  const num = typeof text === 'number'
  if (num && u.foe) { u.hit = b.time; pop2(b, u, text.toLocaleString('en-US') + (crit ? '!' : ''), crit ? '#ff9ac8' : color || '#fff4b0', crit); return }
  if (/^−/.test(text)) { u.hit = b.time; pop2(b, u, text, '#ff9c92'); return }
  pop2(b, u, text, color || '#fff')
}
function heroHit(b, f, h, raw) {
  const up = h.hp > 0, done = BR.takeHit(b, f, h, raw * b.syn.taken)
  if (!done) sfxPlay('block', { vol: .6 })
  if (!h.hp && h.i === 14 && !h.saved) { h.saved = true; h.hp = Math.round(h.full * .25 * h.passAmp); pop2(b, h, 'พลิกชะตา', '#c7a1ff') }
  if (up && !h.hp) sfxPlay('hero_down', { gap: 0 })
}
function pop2(b, u, text, color, big = false) { b.fx.push({ x: vx(u), y: u.y - (u.boss ? 190 : 92), text, color, at: b.time, big }) }
function heal(b, u, amount, ward = false) {
  if (!alive(u)) return
  const q = Math.round(amount)
  if (ward) u.shield += q; else u.hp = Math.min(u.full, u.hp + q)
  pop2(b, u, (ward ? '◆+' : '+') + q, ward ? '#75eaff' : '#81ffac')
}

// ตัวคูณเฉพาะสะพาน: ธาตุ, DEF ของด่าน, โบนัสทีม, แกนเวลา, สกิลทีม (ผลติดตัวของฮีโร่อยู่ใน innate)
function bridgeEdge(b, h, f) {
  let k = multEl(affinity[h.i], beasts[f.i]) * (1 - (f.def || 0)) * b.syn.dmg
  if (b.era === 2 && b.time > 8) k *= 1 + (6 + 2 * b.p) / 100
  if (b.tsk.until > b.time) k *= 1.25
  return k
}

function bridgeStep(b, dt) {
  b.time += dt
  const H4 = b.heroes.filter(alive), F = b.foes.filter(alive)
  b.tsk.charge = Math.min(b.tsk.need, b.tsk.charge + dt)
  if (uxPrefs.bridgeTsk !== false && b.tsk.charge >= b.tsk.need && H4.length) bridgeTeamSkill(b)
  // time stones and per-4-second passives
  if (b.era === 0 && !b.eraDone[0] && b.time > 8) { b.eraDone[0] = true; H4.forEach(h => heal(b, h, h.full * (4 + b.p) / 100)) }
  const tick = Math.floor(b.time / 4) !== Math.floor((b.time - dt) / 4)
  if (tick) for (const h of H4) {
    const weakest = H4.slice().sort((x, y) => x.hp / x.full - y.hp / y.full)[0]
    if (h.i === 3) heal(b, weakest, .06 * weakest.full * h.passAmp)
    if (h.i === 7) heal(b, h, .08 * h.full * h.passAmp)
    if (h.i === 10) H4.slice(0, 2).forEach(x => heal(b, x, .04 * x.full * h.passAmp))
    if (h.i === 12) heal(b, weakest, .07 * weakest.full * h.passAmp, true)
  }
  // ทุก 1 วินาที: พิษ ไฟ กัดกร่อน ฟื้นต่อเนื่อง เลือดไหล · ทุก 5 วินาที: เริ่มนับ HP ที่เสียรอบใหม่
  const sec = n => Math.floor(b.time / n) !== Math.floor((b.time - dt) / n)
  if (sec(1)) { BR.tidy(b); F.forEach(f => BR.foeTick(b, f, 1 / BR_ROUND)); H4.forEach(h => BR.heroTick(b, h, 1 / BR_ROUND)) }
  if (sec(BR_ROUND)) H4.forEach(h => { h.lost0 = h.lost || 0; h.lost = 0; h.kx = 0 })
  for (const f of F) if (f.stop && f.stopUntil <= b.time) { f.stop = null; f.safe = b.time + 4 }
  // heroes: keep formation, walk until an enemy is in range, then fight
  const lead = H4[0]
  H4.forEach((h, n) => {
    const target = F.filter(f => f.x > h.x - 40).sort((x, y) => x.x - y.x)[0]
    const dist = target ? target.x - h.x - (target.boss ? 70 : 0) : Infinity // bosses are wide: stop at their edge
    const engaged = target && dist < 420
    const spot = lead ? lead.x - n * (engaged && h.melee ? 16 : 62) : h.x
    // walk with the party; run to catch up or to charge in as a melee hero (with footsteps)
    const running = h.running = (n > 0 && h.x < spot - 40) || (engaged && h.melee && dist > h.range)
    if (dist > h.range && (n === 0 || h.x < spot - 4)) {
      const step = (running ? 130 : 64) * dt
      h.x += step; h.stride = (h.stride || 0) + step
      if (h.stride > (running ? 42 : 30)) { h.stride = 0; sfxPlay(running ? 'step_run' : 'step_walk', { vol: running ? .9 : .7, gap: 70, pan: panAt(b, h.x) }) }
    }
    if (n > 0 && h.x > spot) h.x = Math.max(spot, h.x - 64 * dt)
    h.wait -= dt * (b.tsk.until > b.time ? 1.25 : 1) * (1 + BR.val(b, h, 'spd') / 100)
    h.cd = h.cd.map(c => Math.max(0, c - dt))
    if (h.anim && b.time - h.anim.at > h.anim.len) h.anim = null
    if (h.anim) return
    // สกิลที่พร้อม: เลือกอันที่คุ้มสุดกับสถานการณ์ตอนนี้ (AI ตัวเดียวกับโหมดอัตโนมัติ)
    const near = foesNear(b, h)
    if (near.length && dist <= Math.max(h.range, 260) && h.cd.some(c => c <= 0)) {
      const c = withNear(b, near, () => BR.choose(b, h))
      if (c.q >= 0) { const v = h.skills[c.q], list = withNear(b, near, () => v.support ? BR.allies(b, h, v) : BR.targets(b, h, c.e, v.t)); h.cd[c.q] = v.cd * BR_CD * b.syn.cd; castSkill(b, h, c.q, list); return }
    }
    if (target && dist <= h.range && h.wait <= 0) {
      h.wait = h.every
      h.anim = { at: b.time, len: .55, key: h.key, target, skill: false }
      if (nmOk(h)) { nmAct(b, h, 'Attack', .33); if (!h.melee && HERO_CLIPS[h.i]) HeroShot.add(b.vfx, h.i, 'Attack', vx(h) + 40, h.y - 62, target.x - (target.boss ? 20 : 6), target.y - (target.boss ? 80 : 52), 330 / bridgeSpeed, 0, !!target.boss); else if (!h.melee) ShotFX.launch(b.vfx, affinity[h.i] ?? 4, vx(h) + 30, h.y - 62, target.x - (target.boss ? 34 : 12), target.y - (target.boss ? 95 : 46), 330 / bridgeSpeed) }
      sfxBy(h); sfxPlay(attackSound(h.key), { vol: .8, pan: panAt(b, h.x) })
      b.shots.push({ from: h, to: target, at: b.time, len: .55, key: h.key, nm: nmOk(h), sound: impactSound(h.key), hit: () => { if (alive(target)) BR.strike(b, h, target, BR.basicRate(h) * (.92 + Math.random() * .16), BR.mainStat(h), {}); target.guard = false; BR.drones(b, h, alive(target) ? target : null) } })
    }
  })
  // monsters: run in from afar, walk the last stretch, fight the nearest hero, use their special skill every few attacks
  for (const f of F) {
    if (f.anim && b.time - f.anim.at > f.anim.len) f.anim = null
    if (f.stop && f.stopUntil > b.time) continue
    const target = b.taunt && b.taunt.until > b.time && alive(b.taunt.u) ? b.taunt.u : H4.filter(h => alive(h) && h.x < f.x + 40).sort((x, y) => y.x - x.x)[0] || H4.find(alive)
    if (!target) break
    const dist = f.x - target.x
    const reach = f.range + (f.range < 100 ? f.j * 18 : 0) // melee squad members queue up instead of stacking
    f.moving = false
    if (dist > reach) {
      if (!f.anim) {
        f.running = dist > 320; f.moving = true
        f.x -= f.speed * (f.running ? 1.6 : 1) * dt
        b.mstep = (b.mstep || 0) - dt
        if (b.mstep <= 0) { b.mstep = .6; sfxPlay('step_monster', { vol: .35, pan: panAt(b, f.x) }) }
      }
      continue
    }
    f.wait -= dt
    if (f.wait > 0 || f.anim) continue
    f.wait = f.every
    const info = monsterData[f.i], special = ++f.attacks % info.interval === 0 && !BR.has(b, f, 'seal')
    f.anim = { at: b.time, len: special ? 1 : .55, skill: special }
    sfxBy(f); sfxPlay(special ? (f.boss ? 'boss_roar' : 'cast') : attackSound(f.key, true), { vol: special ? .9 : .55, gap: 120, pan: panAt(b, f.x) })
    if (special) pop2(b, f, info.skill, '#ff8f7a', true)
    const self = special && (info.kind === 'restore' || info.kind === 'guard')
    const victims = special && f.boss && !self ? H4 : [target]
    b.shots.push({ from: f, to: self ? f : target, at: b.time, len: f.anim.len, foe: true, skill: special, monster: true,
      sound: special ? (f.boss ? 'sk_wave' : 'hit_heavy') : f.boss ? 'hit_heavy' : 'hit_light', hit: () => monsterHit(b, f, victims, special, info) })
  }
  // resolve hits when the swing or projectile lands
  b.shots = b.shots.filter(s => { if (b.time - s.at < s.len * .6) return true; if (!s.done) { s.done = true; if (alive(s.from) || s.from.foe) { s.hit(); if (s.sound) sfxPlay(s.sound, { vol: s.foe ? .7 : .85, pan: panAt(b, s.to.x) }) } } return b.time - s.at < s.len })
  b.fx = b.fx.filter(x => b.time - x.at < 1.1)
  // camera follows the front hero
  if (lead) b.cam += (Math.max(0, lead.x - 330) - b.cam) * Math.min(1, dt * 3)
  if (b.next < b.squads.length && (b.time > 1.2 && (F.length <= 1 || b.time - b.lastSpawn > 14))) spawnSquad(b)
  b.foes = b.foes.filter(f => alive(f) || b.time - (f.hit || 0) < (MM.ok(f.i) ? 1.15 : .5))
  if (!F.length && b.next >= b.squads.length && b.time > 2) bridgeFinish(b, true)
  else if (!H4.length) bridgeFinish(b, false)
}

function monsterHit(b, f, victims, special, info) {
  if (special && info.kind === 'restore') { BR.restore(b, f, f.full * info.percent / 100); return }
  if (special && info.kind === 'guard') { f.guard = true; f.guardK = info.percent / 100; pop2(b, f, 'การ์ด −' + info.percent + '%', '#b9d6ff'); return }
  for (const h of victims) {
    let raw = multEl(beasts[f.i], affinity[h.i]) * h.incoming * (.38 + .58 * b.power) * (f.boss ? 1.55 : 1) * f.atk * .5 * (.9 + Math.random() * .2)
    if (special && info.kind === 'power') raw *= 1 + info.percent / 100
    if (special && info.kind === 'bonusHP') raw += h.full * info.percent / 100
    if (special && f.boss && victims.length > 1) raw *= .45
    heroHit(b, f, h, raw)
    if (special && info.kind === 'bonusHP') BR.foeAfflict(b, f, h, 'bleed', 60)
    if (special && info.kind === 'delay' && alive(h) && BR.foeAfflict(b, f, h, 'slow', info.percent)) {
      h.cd[0] += 4; pop2(b, h, 'คูลดาวน์ +4 วิ', '#c7a1ff')
    }
  }
}
function castSkill(b, h, j, list) {
  const v = h.skills[j], target = list[0]
  h.anim = { at: b.time, len: .9, key: v.fx, target, skill: true, j }
  const nm = nmOk(h)
  if (nm) nmAct(b, h, h.acts[j] || 'Skill1', .54)
  sfxBy(h); sfxPlay('cast', { vol: .7, pan: panAt(b, h.x) })
  b.fx.push({ x: vx(h), y: h.y - 120, text: v.name, color: v.color, at: b.time, big: true })
  $('bridgeReport').textContent = heroName(h.i) + ' · ' + v.name + ' · ' + v.note
  b.shots.push({ from: h, to: target || h, at: b.time, len: .9, key: v.fx, nm, skill: true, sound: skillSounds[v.type] || 'sk_hit', support: v.support, targets: list, hit: () => {
    if (nm) { const key = HeroFX.pick(v.type, affinity[h.i], normal29(h.i), h.i, v.slot); const own = HERO_CLIPS[h.i] && (v.support ? 'heal' : (typeof HERO_FX[h.i].area === 'string' && HERO_FX[h.i].area !== h.acts[j] && h.acts[j] !== 'Ultimate' ? h.acts[j] : (v.type === 'wave' || HERO_FX[h.i].area) && (h.acts[j] === 'Ultimate' && HERO_FX[h.i].nova ? 'nova' : 'storm'))); if (own) list.forEach((x, q) => x && x.hp > 0 && HeroShot.add(b.vfx, h.i, own, vx(x), x.y, vx(x), x.y + 4, 90 + q * 80, q, !!x.boss)); else if (key && !(h.i === 0 && v.type === 'hit')) HeroFX.play(b.vfx, key, list.filter(x => x && x.hp > 0).map(x => ({ foe: x.foe, boss: x.boss, x: vx(x), y: x.y })), x => !!x.boss) }
    if (v.support) BR.support(b, h, v)
    else { const n = v.e.hits || 1; for (let k = 0; k < n; k++) BR.attack(b, h, v, list, { k, n }) }
    if (h.again) { h.again = 0; h.wait = 0; h.cd = h.cd.map((c, q) => q === j ? c : Math.max(0, c - 4)) } // เล่นต่อ = พร้อมโจมตีทันที
  } })
}

// After FINISH and the 3-2-1 countdown: farm, next wave, or back to the Lobby. A lost wave is retried when a box is ticked.
function bridgeAfter(b) {
  sfxPlay('go', { gap: 0 })
  runBridge.auto = true // ไประลอกต่อเอง: ไม่ต้องขึ้นหน้าโหลด
  if (bridgeMode === 'farm' || (bridgeMode === 'next' && b.end === 'lose')) runBridge(b.raid.w)
  else if (bridgeMode === 'next') runBridge()
  else home()
  runBridge.auto = false
}
const nextLabel = b => bridgeMode === 'farm' || (bridgeMode === 'next' && b.end === 'lose') ? 'ฟาร์มระลอก ' + b.raid.w + ' อีกครั้ง' : bridgeMode === 'next' ? 'ไประลอก ' + (b.raid.w + 1) : 'กลับ Lobby'
function bridgeFinish(b, win) {
  b.end = win ? 'win' : 'lose'
  const { msg, id } = H.raidSpoils(b.raid, win)
  $('bridgeReport').textContent = (win ? 'ชนะ! ' : '') + msg
  $('bridgeStock').innerHTML = H.bridgeSetup().bag
  $('bridgeActions').innerHTML = `<button onclick="H.vaultPage()">กลับสะพาน</button><button onclick="bridgeFormation()">จัดทีม</button>${id !== undefined ? `<button class=gold onclick="H.atelier(${id},${b.raid.q})">ดูของที่ดรอป</button>` : ''}<button onclick="runBridge(${b.raid.w})">ฟาร์มชั้นนี้อีกครั้ง</button>${win ? '<button class=gold onclick="runBridge()">ไปชั้นถัดไป</button>' : ''}`
  b.endAt = performance.now()
  sfxPlay(win ? 'finish' : 'defeat', { gap: 0 })
}

// ---------- Drawing ----------
function bridgeDraw(b, now) {
  const c = $('bridgeStage'), { g, snap } = stageHiDPI(c, 960, 450), t = now / 150
  g.imageSmoothingEnabled = false
  if (bridgeBg.naturalWidth) {
    const w = 450 * bridgeBg.naturalWidth / bridgeBg.naturalHeight, off = -(b.cam * .9 % w)
    for (let x = off; x < 960; x += w) g.drawImage(bridgeBg, x, 0, w + 1, 450)
  } else { g.fillStyle = '#8fc6ff'; g.fillRect(0, 0, 960, 450) }
  const sx = x => x - b.cam
  const T = b.time + (b.end ? (now - b.endAt) / 1000 : 0) // ตัวสุดท้ายล้มจนจบท่าแม้ศึกจบแล้ว
  const units = [...b.heroes, ...b.foes].filter(u => alive(u) || (!u.foe && nmOk(u) ? T - (u.deadT ?? T) < 2 : u.foe && MM.ok(u.i) ? T - (u.hit || 0) < 1.15 : b.time - (u.hit || 0) < .4)).sort((x, y) => x.y - y.y)
  for (const u of units) {
    const x = sx(vx(u)), y = u.y
    if (x < -120 || x > 1100) continue
    // ground shadow
    g.fillStyle = '#27142f55'; g.beginPath(); g.ellipse(x + 4, y + 2, u.boss ? 70 : 32, u.boss ? 13 : 8, 0, 0, Math.PI * 2); g.fill()
    const flash = b.time - (u.hit || -9) < .12
    if (u.foe) {
      const h = (u.boss ? 210 : u.elite ? 130 : 100) * (monFit[u.i] || 1), stopped = u.stop && u.stopUntil > b.time
      const clip = u.anim ? (u.anim.skill ? 'skill' : 'attack') : u.moving && !stopped ? (u.running ? 'run' : 'walk') : 'idle'
      const p = u.anim ? Math.min(1, (b.time - u.anim.at) / u.anim.len) : stopped ? 0 : monsterLoop(clip, b.time, u.j * .37)
      // โมเดลใหม่: ท่าล้มและท่าโดนตีจากไฟล์ท่า
      const react = !MM.ok(u.i) ? '' : !alive(u) ? 'Death' : !u.anim && T - (u.hit || -9) < .5 ? 'Hit' : ''
      g.globalAlpha = alive(u) || react ? 1 : .4; if (flash) g.filter = 'brightness(2)'
      if (react) MM.body(g, u.i, react, (T - u.hit) * (react === 'Death' ? 84 : 72), x, y, MM.sz(u.i, h / (78 * monFit[u.i]) * (u.i >= 20 && u.i < 25 ? .7 : 1)), false, 1)
      else if (!drawMonster(g, u.i, clip, p, x, y, u.i >= 20 ? snap(h / 132) * 132 : snap(h / 96) * 96)) { const t0 = H.tiles[u.i]; if (t0) { const w = h * t0.width / t0.height; g.drawImage(t0, x - w / 2, y - h * .96, w, h) } }
      g.filter = 'none'; g.globalAlpha = 1
      if (u.elite && alive(u)) { g.font = 'bold 12px system-ui'; g.fillStyle = '#ff8f7a'; g.textAlign = 'center'; g.fillText('หัวหน้า', x, y - h - 22) }
      if (u.stop && u.stopUntil > b.time) { g.font = '22px system-ui'; g.fillStyle = u.stop === 'stun' ? '#ffff47' : '#9ff4ff'; g.textAlign = 'center'; g.fillText(u.stop === 'stun' ? '★' : u.stop === 'sleep' ? '💤' : '❄', x, y - h - 4) }
    } else if (nmOk(u)) {
      u.over = null
      nmHero(g, b, u, x, y, T, !b.end && b.foes.filter(alive).every(f => f.x - u.x > u.range))
      if (alive(u) && u.shield > 0) { const q = SM.box(u.i); g.strokeStyle = '#91ebffaa'; g.lineWidth = 2; g.beginPath(); g.ellipse(x + (q[0] + q[2] / 2) * .5, y - SM.top(u.i) / 2, 42, SM.top(u.i) / 2 + 12, 0, 0, Math.PI * 2); g.stroke() }
    } else {
      const sc = snap(1.55 * (heroFit[u.i] || 1)), a = u.anim
      // V3.6 Normal heroes: smooth 24–60 fps clips with their own effects
      if (heroV36Ok(u.i)) {
        const p = a ? Math.min(1, (b.time - a.at) / a.len) : 0, dash = a && u.melee && !a.skill ? Math.sin(p * Math.PI) * 30 : 0
        const walking = !a && b.heroes.indexOf(u) >= 0 && !b.end && b.foes.filter(alive).every(f => f.x - u.x > u.range)
        if (flash) g.filter = 'brightness(1.8)'; g.globalAlpha = alive(u) ? 1 : .35
        heroV36(g, u.i, a ? (a.skill ? 'skill' : 'attack') : walking ? 'walk' : 'idle', p, x + dash, y, sc, b.time + u.pos * .37, !dash)
        g.filter = 'none'; g.globalAlpha = 1
      } else if (a) { const p = Math.min(1, (b.time - a.at) / a.len), f = a.skill ? 34 + Math.floor(p * 15) : 22 + Math.floor(p * 11), dash = u.melee && !a.skill ? Math.sin(p * Math.PI) * 30 : 0; bodyFrame29(g, u.i, f, x + dash, y, sc) }
      else {
        const pic = pics[u.i], walking = b.heroes.indexOf(u) >= 0 && !b.end && (b.foes.filter(alive).every(f => f.x - u.x > u.range))
        const f = walking ? 6 + Math.floor(t * .9 + u.pos) % 8 : Math.floor(t * .6 + u.pos) % 6
        if (pic.naturalWidth) { if (flash) g.filter = 'brightness(1.8)'; g.globalAlpha = alive(u) ? 1 : .35; g.drawImage(pic, f % 10 * 160, Math.floor(f / 10) * 160, 160, 160, Math.round(x - 64 * sc), Math.round(y - 111 * sc), 160 * sc, 160 * sc); g.filter = 'none'; g.globalAlpha = 1 }
      }
      if (u.shield > 0) { g.strokeStyle = '#91ebffaa'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y - 38, 34, 46, 0, 0, Math.PI * 2); g.stroke() }
    }
    if (alive(u) && u.boss) bossBar(g, u)
    else if (alive(u)) hpBar(g, x, y - (u.foe ? (u.elite ? 140 : 112) : nmOk(u) ? SM.top(u.i) + 16 : 124), u.foe ? 64 : 56, u)
  }
  // swings, projectiles and skill effects
  for (const u of b.heroes) if (alive(u) && nmOk(u) && u.vis) u.over?.()
  g.save(); g.translate(-b.cam, 0); ShotFX.draw(g, b.vfx, now); HeroShot.draw(g, b.vfx, now, bridgeSpeed); HeroFX.draw(g, b.vfx, now, bridgeSpeed); g.restore()
  for (const s of b.shots) {
    if (s.nm) continue
    const p = Math.min(1, (b.time - s.at) / s.len), f = s.from, to = s.to
    const fx = sx(f.x), fy = f.y - (f.boss ? 95 : 46)
    const size = f.boss ? 1.3 : s.skill ? 1.2 : .9
    if (s.monster) { const tx = sx(s.to.x), ty = s.to.y - (s.to.boss ? 95 : 46); MonsterMotion.fx(g, f.i, p, fx - (f.boss ? 35 : 14), fy, tx, ty, f.boss ? 1.4 : 1, !s.skill); continue }
    if (s.support) for (const v of s.targets) art29(g, s.key, p, sx(v.x), v.y - 40, .8, ecol[affinity[f.i]], f.i)
    else for (const v of s.targets || [to]) cast29(g, s.key, f.i, p, fx + (f.foe ? -10 : 10), fy, sx(v.x), v.y - (v.boss ? 95 : 40), size, f.i * 3, !!f.foe)
  }
  // floating numbers and names
  g.textAlign = 'center'
  for (const x of b.fx) {
    const p = (b.time - x.at) / 1.1
    g.globalAlpha = Math.min(1, (1 - p) * 3)
    g.font = 'bold ' + (x.big ? 20 : 17) + 'px system-ui'
    g.lineWidth = 4; g.strokeStyle = '#15172ae0'; const w = g.measureText(x.text).width / 2 + 8, X = Math.max(w, sx(x.x)); g.strokeText(x.text, X, x.y - p * 34); g.fillStyle = x.color; g.fillText(x.text, X, x.y - p * 34)
  }
  g.globalAlpha = 1
  const left = b.foes.filter(alive).length
  $('bridgeClock').textContent = `${Math.floor(b.time)} วิ · ชุด ${b.next}/${b.squads.length} · มอนบนสะพาน ${left}` + (b.end ? (b.end === 'win' ? ' · ชนะ' : ' · แพ้') : '')
  if (b.end) finishScene(g, b, now)
}
// The boss is too tall for a bar over its head, so its HP shows across the top of the stage.
function bossBar(g, u) {
  const w = 520, x = 480 - w / 2, y = 74
  g.fillStyle = '#0b1323e0'; g.fillRect(x - 3, y - 3, w + 6, 16)
  g.fillStyle = '#ff6f61'; g.fillRect(x, y, w * u.hp / u.full, 10)
  g.font = 'bold 14px system-ui'; g.textAlign = 'center'; g.fillStyle = '#ffe3a7'; g.lineWidth = 4; g.strokeStyle = '#15172a'
  const label = 'บอส · ' + monsterData[u.i].name + '  ' + u.hp.toLocaleString('en-US') + ' / ' + u.full.toLocaleString('en-US')
  g.strokeText(label, 480, y - 7); g.fillText(label, 480, y - 7)
}
function hpBar(g, x, y, w, u) {
  g.fillStyle = '#0b1323d9'; g.fillRect(x - w / 2 - 1, y - 1, w + 2, 8)
  g.fillStyle = u.foe ? '#ff6f61' : '#61e39a'; g.fillRect(x - w / 2, y, w * u.hp / u.full, 6)
  if (u.shield > 0) { g.fillStyle = '#78e8ff'; g.fillRect(x - w / 2, y + 6, w * Math.min(1, u.shield / u.full), 2) }
}
function bridgeCards() {
  const b = bridge; if (!b || !$('bridgeCards')) return
  const t = b.tsk, btn = $('tskBtn')
  if (btn) { const ready = t.charge >= t.need; btn.disabled = !ready || !!b.end; btn.className = ready ? 'ready' : ''; btn.style.setProperty('--p', Math.round(100 * t.charge / t.need) + '%'); btn.textContent = '✦ ' + t.name + (t.until > b.time ? ' · ทำงาน' : ready ? (uxPrefs.bridgeTsk === false ? ' · กดใช้' : ' · พร้อม') : ' ' + Math.round(100 * t.charge / t.need) + '%') }
  $('bridgeCards').innerHTML = b.heroes.map((h, n) => `<div class="hcard ${alive(h) ? '' : 'down'}"><small>${bridgeSlots[n]}</small><b>${heroName(h.i)}</b>
<i><u style="width:${100 * h.hp / h.full}%"></u></i><span>${h.hp}/${h.full}${h.shield ? ' ◆' + h.shield : ''}</span>
<div class=sk>${h.skills.map((v, j) => `<em title="${v.name}" style="--c:${v.color};--p:${Math.round(100 - 100 * h.cd[j] / (v.cd * BR_CD * b.syn.cd))}%" class="${h.cd[j] > 0 ? 'cd' : 'rdy'}">${skImg(v,0)}${h.cd[j] > 0 ? '<u>' + Math.ceil(h.cd[j]) + '</u>' : ''}</em>`).join('')}</div></div>`).join('')
}
// Team skill (สกิลทีม): fires on its own when charged and useful, or by the button (manual mode, or any time once charged).
function bridgeTeamSkill(b, manual = false) {
  const t = b?.tsk, H4 = b?.heroes.filter(alive) || [], F = b?.foes.filter(alive) || []
  if (!t || b.end || t.charge < t.need || !H4.length) return
  const lead = H4[0], near = F.some(f => f.x - lead.x < 420)
  if (!manual && (t.k === 0 ? !H4.some(h => h.hp < h.full * .7) : !near)) return
  t.charge = 0
  if (t.k === 0) H4.forEach(h => heal(b, h, h.full * .2 * b.syn.heal))
  if (t.k === 1) H4.forEach(h => heal(b, h, h.full * .18 * b.syn.heal, true))
  if (t.k === 2) { t.until = b.time + 8; H4.forEach(h => pop2(b, h, 'เร่ง!', '#ffe066')) }
  b.fx.push({ x: lead.x, y: lead.y - 150, text: '✦ ' + t.name, color: '#ffd686', at: b.time, big: true })
  sfxPlay('cast', { vol: .9 })
  $('bridgeReport').textContent = 'สกิลทีม · ' + t.name + ' · ' + t.text
}
function bridgeLine() {
  const g = H.bridgeGoal()
  return 'ทีมสะพาน · ' + H.bridgeTeam().map((i, k) => bridgeSlots[k] + ' ' + heroName(i)).join(' · ') + '<br>ระลอก ' + g.wave + ' · ' + bridgeLevelText({ w: g.wave, q: g.grade })
}

// End scene: big FINISH, then a 3-2-1 countdown that says where the game goes next.
function finishScene(g, b, now) {
  const t = (now - b.endAt) / 1000, pop = Math.min(1, t / .35), win = b.end === 'win'
  g.save()
  g.fillStyle = `rgba(6,10,24,${.55 * pop})`; g.fillRect(0, 0, 960, 450)
  g.textAlign = 'center'; g.textBaseline = 'middle'
  g.translate(480, 175); g.scale(.6 + .4 * pop + .04 * Math.sin(t * 6) * (t < 1), .6 + .4 * pop)
  const grad = g.createLinearGradient(0, -60, 0, 60)
  grad.addColorStop(0, win ? '#fff6d0' : '#ffd0c8'); grad.addColorStop(.5, win ? '#ffd686' : '#ff9c92'); grad.addColorStop(1, win ? '#c98f1f' : '#b8434f')
  g.font = 'italic 900 128px Georgia'; g.lineWidth = 10; g.strokeStyle = '#1a1030'; g.shadowColor = win ? '#ffcf5a' : '#ff6f61'; g.shadowBlur = 30
  g.strokeText('FINISH', 0, 0); g.fillStyle = grad; g.fillText('FINISH', 0, 0)
  g.restore()
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = pop
  g.font = 'bold 22px system-ui'; g.fillStyle = win ? '#ffe9b4' : '#ffc0b8'
  g.fillText(win ? 'ผ่านระลอก ' + b.raid.w : 'ทีมพ่ายแพ้ที่ระลอก ' + b.raid.w, 480, 262)
  const left = Math.ceil(4.2 - t)
  if (t > 1.2 && left > 0 && left <= 3 && b.tick !== left) { b.tick = left; sfxPlay('tick', { gap: 0 }) }
  if (t > 1.2 && left > 0 && left <= 3) {
    const k = 1 - ((4.2 - t) % 1)
    g.globalAlpha = Math.min(1, 1.6 - k)
    g.font = `900 ${70 + 30 * (1 - k)}px Georgia`; g.fillStyle = '#ffffff'; g.lineWidth = 6; g.strokeStyle = '#1a1030'
    g.strokeText(String(left), 480, 340); g.fillText(String(left), 480, 340)
  }
  g.globalAlpha = pop; g.font = 'bold 18px system-ui'; g.fillStyle = '#9ff4ff'
  g.fillText(nextLabel(b), 480, 405)
  g.restore()
}

const panAt = (b, x) => (x - b.cam - 480) / 700
