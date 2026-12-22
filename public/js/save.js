// Save system shared by the lobby and the Build Studio.
// Every save slot goes through Save.load / Save.store, so a damaged or outdated save never stops the game:
// it is copied to "<key>.backup" and the game starts that slot fresh.
//
// Save slots:
//   chronos-city-v1   lobby: gold, daily gold cap, quest flags
//   hf-expedition-1   adventure: team, stars, clears, ore/gems, chests, relic drops, reroll stones   (see normalizeAdventure)
//   hourfall-build-2  Build Studio: skill levels and gear for builds A/B, gear bag  (validated in studio.js)
//   hf-prefs          auto battle, battle speed, bridge speed, guide on/off
//   hf-bridge-mode    Eternal Bridge: what happens after FINISH ('farm', 'next' or '' = Lobby)
//   hf-epoch          last game reset applied on this device (see RESET_EPOCH)

const Save = {
  load(key, isValid) {
    let raw
    try { raw = localStorage.getItem(key) } catch { return null }
    if (raw == null) return null
    try {
      const value = JSON.parse(raw)
      if (!isValid || isValid(value)) return value
    } catch {}
    Save.backup(key, raw)
    return null
  },
  backup(key, raw) {
    try {
      localStorage.setItem(key + '.backup', raw)
      console.warn(`[HOURFALL] save "${key}" could not be read; a copy was kept in "${key}.backup"`)
    } catch {}
  },
  store(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true } catch { return false }
  },
  // Day number in the player's own time zone, used for daily limits.
  today() {
    return Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000)
  },
}

// Game reset: when RESET_EPOCH changes, every save slot is cleared once on each device,
// so all players start again from the tutorial and the starter choice.
// 2026-12-18: เริ่มใหม่ทุกคนที่เลเวล 1 พร้อมเนื้อเรื่องบทที่ 1 และบทสอน · เซฟก่อนรีเซ็ตเก็บไว้ที่ 'hf-save-before-reset' (ยังไม่มีปุ่มกู้คืน)
const RESET_EPOCH = '2026-12-18-chapter1'
try {
  if (localStorage.getItem('hf-epoch') !== RESET_EPOCH) {
    const keys = ['chronos-city-v1', 'hf-expedition-1', 'hourfall-build-2', 'hf-prefs', 'hf-bridge-mode']
    try { if (localStorage.getItem('hf-expedition-1')) localStorage.setItem('hf-save-before-reset', JSON.stringify(Object.fromEntries(keys.map(k => [k, localStorage.getItem(k)])))) } catch {}
    for (const k of keys)
      for (const key of [k, k + '.backup']) localStorage.removeItem(key)
    for (const k of ['hf-save-main', 'hf-save-trial']) localStorage.removeItem(k)
    localStorage.setItem('hf-epoch', RESET_EPOCH)
  }
} catch {}

// ฮีโร่ Normal (30–49) พักออกจากเกมชั่วคราว · เปลี่ยนเป็น true เพื่อเอากลับ (ต้องใส่ไฟล์ assets/normals/v36 กลับด้วย) ของที่ผู้เล่นเคยมีเก็บไว้ใน s.benchNormals
const NORMALS_ON = false
function benchNormals(s) {
  const off = v => Number.isInteger(v) && v >= 30 && v < 50, keep = a => Array.isArray(a) ? a.filter(v => !off(v)) : a
  if (NORMALS_ON) { if (Array.isArray(s.benchNormals) && Array.isArray(s.owned)) { s.owned = [...new Set([...s.owned, ...s.benchNormals.filter(off)])]; delete s.benchNormals } return }
  const had = [...(Array.isArray(s.owned) ? s.owned : []), ...(Array.isArray(s.team) ? s.team : [])].filter(off)
  if (!had.length) return
  s.benchNormals = [...new Set([...(Array.isArray(s.benchNormals) ? s.benchNormals : []), ...had])]
  const size = s.team?.length || 1
  s.owned = keep(s.owned) || []; s.team = keep(s.team) || []
  for (const i of s.owned) if (s.team.length < size && !s.team.includes(i)) s.team.push(i)
  s.bridge = keep(s.bridge); if (Array.isArray(s.slots)) s.slots = s.slots.map(v => off(v) ? null : v)
  for (const l of [s.presets, s.bTeams]) if (Array.isArray(l)) for (const p of l) if (p) { p.team = keep(p.team); if (Array.isArray(p.slots)) p.slots = p.slots.map(v => off(v) ? null : v) }
  if (off(s.focus)) s.focus = s.team[0]
  // มีแต่ Normal: ให้เลือกฮีโร่ Rare ตัวแรกใหม่
  if (!s.team.length) { s.team = [0]; s.owned = [0]; s.slots = []; s.focus = 0; s.starter = false }
}

// All adventure fields and their defaults live here. Unknown fields are kept as they are.
function normalizeAdventure(o) {
  const s = o && typeof o === 'object' && !Array.isArray(o) ? { ...o } : {}
  const list = (a, n, max) => Array.isArray(a) && a.length === n && a.every(v => Number.isInteger(v) && v >= 0 && v <= max)
  const amount = v => (Number.isFinite(v) && v >= 0 ? v : 0)
  const table = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {})

  if (!list(s.clear, 5, 1000)) s.clear = [0, 0, 0, 0, 0]
  for (const k of ['ore', 'gem', 'dust', 'eternal']) s[k] = amount(s[k])
  s.rank = Math.min(15, Math.floor(amount(s.rank)))
  // Heroes: Rare 0–14 and Normal 30–49 are playable; per-hero tables hold 50 slots (15–29 are SR/SSR previews).
  const fresh = !Array.isArray(s.team)
  benchNormals(s)
  // ทีมเล็กของบทที่ 1 (js/adventure.js teamCtx): ผู้เล่นเก่าโหลดเกมแล้วกลับไปใช้ทีมใหญ่เสมอ
  s.seen = table(s.seen); s.tut = table(s.tut); s.got = table(s.got)
  if (s.sm && !(s.prog && s.clear[0] < 30)) { if (Array.isArray(s.team)) s.small = { team: s.team, form: s.form, slots: s.slots }; if (s.big && Array.isArray(s.big.team)) { s.team = s.big.team; s.form = s.big.form; s.slots = s.big.slots } else if (![0, 1, 2, 3].includes(s.form)) s.form = 0; s.sm = false }
  const hero = v => Number.isInteger(v) && (v < 15 || (NORMALS_ON && v >= 30 && v < 50)) && v >= 0
  const heroes = a => Array.isArray(a) && a.every(hero)
  const table50 = (a, max) => { const ok = Array.isArray(a) && (a.length === 15 || a.length === 50) && a.every(v => Number.isInteger(v) && v >= 0 && v <= max); const t = ok ? a.slice() : []; while (t.length < 50) t.push(0); return t }
  s.starter = fresh ? false : s.starter !== false
  // Team of up to 5 (was 6): a 6th member drops back to the reserve (still owned)
  if (Array.isArray(s.team) && s.team.length > 5) s.team = s.team.slice(0, 5)
  if (!heroes(s.team) || s.team.length < 1 || s.team.length > 5 || new Set(s.team).size !== s.team.length) s.team = fresh ? [NORMALS_ON ? 30 : 0] : [0, 1, 2, 3, 4]
  // Formation plans: front 1–4 (old "front 5" becomes front 4)
  if (s.form === 4 && !s.sm) s.form = 3
  if (![0, 1, 2, 3, 4].includes(s.form)) s.form = 0
  s.builds = table50(s.builds, 1)
  s.stars = table50(s.stars, 10)
  s.dupes = table50(s.dupes, 1e9)
  if (!hero(s.focus)) s.focus = s.team[0]
  if (!heroes(s.owned) || !s.owned.length)
    s.owned = fresh ? [...s.team] : Array.from({ length: s.clear.some(Boolean) || s.team.some(i => i >= 6) ? 15 : 6 }, (_, i) => i)
  s.owned = [...new Set([...s.owned, ...s.team])]
  // Team presets ทีม 1–3: each keeps its own heroes and plan; the active one mirrors s.team / s.form
  if (![0, 1, 2].includes(s.preset)) s.preset = 0
  const okTeam = t => heroes(t) && t.length >= 1 && t.length <= 5 && new Set(t).size === t.length && t.every(i => s.owned.includes(i))
  s.presets = [0, 1, 2].map(k => { const p = Array.isArray(s.presets) ? s.presets[k] : null; return p && okTeam(p.team) && [0, 1, 2, 3].includes(p.form) ? { team: p.team.slice(), form: p.form, slots: p.slots } : { team: s.team.slice(), form: s.form } })
  if (!Array.isArray(s.slots)) s.slots = []
  s.presets[s.preset] = { team: s.team.slice(), form: s.form, slots: s.slots.slice() }
  // Eternal Bridge party: up to 4 heroes in order หน้า, กลาง, หลัง, หลัง 2
  if (!heroes(s.bridge) || s.bridge.length !== Math.min(4, s.owned.length) || new Set(s.bridge).size !== s.bridge.length || !s.bridge.every(i => s.owned.includes(i)))
    s.bridge = [...s.team, ...s.owned.filter(i => !s.team.includes(i))].slice(0, 4)
  // Summon (หออัญเชิญ): tickets [แดง, เงิน, ทอง], pulls made per machine, SR/SSR heroes 15–29 obtained (kept apart until they can fight).
  if (!list(s.tickets, 3, 1e6)) s.tickets = [0, 0, 0]
  if (!list(s.pulls, 3, 1e9)) s.pulls = [0, 0, 0]
  s.legendOwned = Array.isArray(s.legendOwned) ? [...new Set(s.legendOwned.filter(v => Number.isInteger(v) && v >= 15 && v < 30))] : []
  // Want list: one hero per machine from its top tier (แดง = Rare, เงิน = SR, ทอง = SSR), -1 = none
  const wishOk = [v => Number.isInteger(v) && v >= 0 && v < 15, v => [15, 16, 17, 18, 19, 25, 26, 27, 28, 29].includes(v), v => Number.isInteger(v) && v >= 20 && v < 25]
  s.wish = [0, 1, 2].map(k => Array.isArray(s.wish) && wishOk[k](s.wish[k]) ? s.wish[k] : -1)
  if (s.ticketGift !== true) { s.tickets[0] += 10; s.ticketGift = true }
  // TEST ONLY: the guest (test) account gets 1000 of each ticket once. Remove this line before a real launch.
  if (s.testTickets !== true) { s.tickets = s.tickets.map(v => v + 1000); s.testTickets = true }
  // Hero levels (Lv.1–80) and EXP toward the next level, per hero id 0–49. Older saves start owned heroes at a level that fits their story progress.
  const lvStart = Math.min(40, 1 + s.clear[0] + 2 * s.clear[1] + 3 * s.clear[2])
  if (!list(s.lv, 50, 80)) s.lv = Array.from({ length: 50 }, (_, i) => s.owned.includes(i) ? lvStart : 1)
  s.lv = s.lv.map(v => Math.max(1, Math.min(80, Math.floor(v) || 1)))
  if (!list(s.xp, 50, 1e7)) s.xp = Array(50).fill(0)
  s.xp = s.xp.map((v, i) => s.lv[i] >= 80 ? 0 : Math.max(0, Math.floor(v) || 0))
  // Eternal Bridge team presets (ทีม 1–5): name, heroes in bridge order, team skill 0–2. The active one mirrors s.bridge.
  const okBridge = t => heroes(t) && t.length === s.bridge.length && new Set(t).size === t.length && t.every(i => s.owned.includes(i))
  const bt = Array.isArray(s.bTeams) && s.bTeams.length ? s.bTeams.slice(0, 5) : [0, 1, 2]
  s.bTeams = bt.map((p, k) => ({ name: typeof p?.name === 'string' && p.name.trim() ? p.name.trim().slice(0, 12) : 'ทีม ' + (k + 1), team: okBridge(p?.team) ? p.team.slice() : s.bridge.slice(), skill: [0, 1, 2].includes(p?.skill) ? p.skill : 0 }))
  if (!Number.isInteger(s.bTeam) || s.bTeam < 0 || s.bTeam >= s.bTeams.length) s.bTeam = 0
  s.bTeams[s.bTeam].team = s.bridge.slice()
  s.relics = table(s.relics)
  s.drops = table(s.drops)
  s.chests = table(s.chests)
  s.road = table(s.road)
  s.rolls = table(s.rolls) // rerolled sub-options of boss gear, key "<itemId>-<grade>"
  s.stones = Math.floor(amount(s.stones)) // หินสุ่มออปชัน from dismantling gear
  if (!list(s.clock, 3, 1e9)) s.clock = [0, 0, 0]
  if (![0, 1, 2].includes(s.era)) s.era = 0
  // Monster drops (keys 1–25) and smelted ores (keys m0–m5) from the forge
  s.stock = Object.fromEntries(Object.entries(table(s.stock)).filter(([k, v]) => /^(\d{1,2}|m\d)$/.test(k) && Number.isInteger(v) && v >= 0))
  return s
}

// Player preferences remembered between visits (hf-prefs): battle auto, battle speed, bridge speed, tutorial seen.
const uxPrefs = Object.assign({ auto: true, speed: 2, bridgeSpeed: 1, coach: true },
  Save.load('hf-prefs', v => v && typeof v === 'object' && !Array.isArray(v)) || {})
function savePrefs() { Save.store('hf-prefs', uxPrefs) }

// ภาพสไปรต์ชุดเก่าที่หน้าเข้าเกมยังไม่ใช้ (ฮีโร่ Rare/SR/SSR บอส มอนสเตอร์ชุด chibi): เดิมโหลดทั้งหมด ~40 ไฟล์ก่อนกดเข้าเกม
// lateImg(src) คืน Image ที่ยังไม่ตั้ง src · lateImg.go() เริ่มโหลดทีละ 3 ไฟล์ (เรียกหลังเข้าเกม) · lateImg.go(true) โหลดที่เหลือทันที (ก่อนเริ่มสู้)
const lateImg = (() => {
  const q = [], busy = new Set(), MAX = 3; let on = false
  const pump = rush => { if (!rush && q.length && window.Loading?.busy('page')) { setTimeout(() => pump(), 800); return } while (q.length && (rush || busy.size < MAX)) { const im = q.shift(); busy.add(im); const done = () => { busy.delete(im); if (on) pump() }; im.addEventListener('load', done, { once: true }); im.addEventListener('error', done, { once: true }); im.src = im._src } }
  const all = []
  const f = src => { const im = new Image(); im._src = src; im._p = new Promise(ok => { im.addEventListener('load', ok, { once: true }); im.addEventListener('error', ok, { once: true }) }); q.push(im); all.push(im); if (on) pump(); return im }
  f.go = (rush = false) => { on = true; pump(rush) }
  f.all = () => { f.go(true); return Promise.all(all.map(i => i._p)) } // รอจนโหลดครบทุกภาพ (ใช้กับหน้าโหลดก่อนเข้าด่าน)
  return f
})()
