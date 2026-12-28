// Player-experience layer: real lobby HUD, "next goal" guide, red-dot badges, back/home navigation,
// a bottom tab bar in every panel, result cards after battles, feature unlocks and a rotate-screen hint.
// It only reads game state (H.uxState, frame().kitQuiet) and calls existing screens; it changes no rules.

// ---------- numbers shown to the player ----------
function heroPower(i, u = H.uxState()) {
  const k = frame().kitQuiet?.(i, u.builds[i])
  if (!k) return 0
  return Math.round((k.hp * .25 + k.base * 3) * (1 + .08 * u.rank) * (1 + .04 * u.stars[i]))
}
function teamPower(u = H.uxState()) { return u.team.reduce((sum, i) => sum + heroPower(i, u), 0) }
function accountLevel(u = H.uxState()) {
  const xp = u.clear.reduce((a, v) => a + v, 0) + u.road
  return { level: 1 + Math.floor(xp / 2), part: (xp % 2) / 2 }
}
const fmt = n => Math.round(n).toLocaleString('en-US')

// ---------- what the player should do next ----------
const bridgeOpenAt = 5 // Easy stages to clear before the Eternal Bridge opens
const bridgeAt = () => H.newbie() ? 15 : bridgeOpenAt // ผู้เล่นใหม่เปิดสะพานหลัง 1-15 (js/tutor.js GATES)
function bridgeUnlocked(u = H.uxState()) { return u.clear[0] >= bridgeAt() }
function nextGoal(u = H.uxState()) {
  if (H.needsStarter()) return { title: 'เริ่มเนื้อเรื่อง', sub: 'บทที่ 1 · วินาทีที่หายไป', go: () => starterScreen() }
  if (heroesDone.length >= 3 && !teamDone) return { title: 'รับรางวัลเควส', sub: '+1,500 เหรียญ', go: () => quest() }
  if (u.chests) return { title: `เปิดกล่อง ${u.chests} ใบ`, sub: 'ห้องนาฬิกา · ของจากสะพาน', go: () => H.boxes() }
  const star = u.team.find(i => u.stars[i] < 10 && u.dupes[i] >= u.costs[u.stars[i]])
  if (star !== undefined) return { title: 'อัปดาว ' + heroName(star), sub: `★${u.stars[star]} → ★${u.stars[star] + 1} · สกิลแรงขึ้น`, go: () => H.arrange(u.team.indexOf(star)) }
  const steps = [[0, 0, 0, H.newbie() ? 30 : 10, 'บทที่ 1 · ง่าย'], [1, 0, 1, 10, 'นครเหนือเมฆ · Hard'], [3, 1, 0, 20, 'หอคอยกาลเวลา'], [2, 0, 2, 10, 'นครเหนือเมฆ · นรก']]
  for (const [lane, mode, level, cap, label] of steps) {
    if (u.clear[lane] < cap) {
      if (bridgeUnlocked(u) && u.road < u.clear[0] && lane > 0) break
      const stage = u.clear[lane] + 1
      return { title: `ด่าน ${stage}${stage % 5 ? '' : ' · บอส'}`, sub: label, go: () => H.play(mode, level, stage) }
    }
  }
  return { title: `ระลอก ${u.road + 1}`, sub: 'สะพานนิรันดร์', go: () => H.vaultPage() }
}

// ---------- lobby HUD and guide ----------
function buildHud() {
  const add = (id, html, onclick) => {
    const el = document.createElement(onclick ? 'button' : 'div')
    el.id = id; el.innerHTML = html; if (onclick) el.onclick = onclick
    city.append(el); return el
  }
  add('hudLevel', '<b></b><i><u></u></i>')
  add('hudPower', '', () => H.arrange(0)).title = 'พลังรบทีม · แตะเพื่อจัดทีม'
  add('hudGem', '', () => openBag()).title = 'ผลึก · แตะเพื่อเปิดกระเป๋า'
  add('goal', '<small>ภารกิจถัดไป</small><b></b><span></span><em>▶ ไปต่อ</em>', () => nextGoal().go())
  for (const name of ['Heroes', 'Gear', 'Quests', 'Adventure']) {
    const el = city.querySelector(`button[aria-label="${name}"]`)
    if (el) el.insertAdjacentHTML('beforeend', '<i class=dot hidden></i>')
  }
}
function refreshLobby() {
  if (!$('hudLevel') || city.hidden) return
  const u = H.uxState(), lv = accountLevel(u), g = nextGoal(u)
  $('hudLevel').querySelector('b').textContent = 'Lv. ' + lv.level
  $('lobStage').textContent = H.storyNow(); $('lobChap').textContent = H.storyNow().match(/^(\d+)-/)?.[1] || 1
  $('hudLevel').querySelector('u').style.width = Math.round(lv.part * 100) + '%'
  $('hudPower').textContent = '⚔ ' + fmt(teamPower(u))
  $('hudGem').textContent = fmt(H.inv().gem)
  $('goal').querySelector('b').textContent = g.title
  $('goal').querySelector('span').textContent = g.sub
  const dot = (name, on) => { const d = city.querySelector(`button[aria-label="${name}"] .dot`); if (d) d.hidden = !on }
  dot('Quests', heroesDone.length >= 3 && !teamDone)
  dot('Heroes', u.team.some(i => u.stars[i] < 10 && u.dupes[i] >= u.costs[u.stars[i]]))
  if (Date.now() - (refreshLobby.gearAt || 0) > 20000) { refreshLobby.gearAt = Date.now(); refreshLobby.gear = betterGear(u) }
  dot('Gear', u.chests > 0 || refreshLobby.gear)
  dot('Adventure', bridgeUnlocked(u) && u.road === 0)
  dot('เรียก', u.tickets > 0)
}
// True when auto-equip would change something for a team member (checked once per lobby visit).
function betterGear(u) {
  try {
    const f = frame(), relics = [0, 1, 2, 3, 4, 5].flatMap(k => H.availableGear(k))
    return u.team.some(i => f.planEquip(i, u.builds[i], -1, true, relics).picks.some(p => p.change))
  } catch { return false }
}

// ---------- navigation: back, home, tabs ----------
const navStack = []
let navBusy = false
const navGroups = { home: [], heroes: ['gallery', 'arrange', 'duel'], skills: ['codex', 'build'], adventure: ['hub', 'map', 'battle', 'vault', 'bridge', 'formation', 'book', 'hunt', 'play'], bag: ['bag', 'atelier', 'boxes', 'gear'] }
function track(name, fn) {
  return function (...args) {
    if (!navBusy) {
      const entry = { name, run: () => fn.apply(this, args) }, top = navStack[navStack.length - 1]
      if (top && top.name === name) navStack[navStack.length - 1] = entry
      else navStack.push(entry)
      if (navStack.length > 24) navStack.shift()
    }
    const out = fn.apply(this, args)
    navChrome(name)
    return out
  }
}
function navBack() {
  navStack.pop()
  const prev = navStack[navStack.length - 1]
  if (!prev) return home()
  navBusy = true
  try { prev.run() } finally { navBusy = false }
  navChrome(prev.name)
}
// ปุ่มย้อนกลับของหน้าปรับแต่งสกิล: ปิดหน้านั้นก่อน แล้วกลับหน้าที่มา (ไม่มีหน้าก่อน = กลับเมือง)
function buildBack() {
  if (navStack.length < 2) return home()
  world.hidden = true; city.hidden = false; mini.hidden = false
  navBack()
}
function navChrome(name) {
  const back = $('navBack'); if (back) back.hidden = navStack.length < 2
  const group = Object.entries(navGroups).find(([, list]) => list.includes(name))?.[0]
  document.querySelectorAll('#tabbar button').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === group))
}
function wrapNavigation() {
  for (const [name, key] of [['hub', 'hub'], ['map', 'map'], ['vault', 'vaultPage'], ['atelier', 'atelier'], ['boxes', 'boxes'], ['book', 'book'], ['arrange', 'arrange'], ['battle', 'start'], ['play', 'play'], ['hunt', 'hunt']])
    H[key] = track(name, H[key])
  const gearOpen = Gear.open; Gear.open = track('gear', gearOpen)
  for (const [name, key] of [['bag', 'openBag'], ['codex', 'skillCodex'], ['formation', 'bridgeFormation'], ['bridge', 'runBridge'], ['quests', 'quest'], ['shop', 'shop'], ['mail', 'mail'], ['gallery', 'gallery'], ['build', 'openBuild'], ['duel', 'fight']])
    window[key] = track(name, window[key])
  const goHome = window.home
  window.home = (...a) => { navStack.length = 0; goHome(...a); H.ctxOff(); setTimeout(refreshLobby, 50) }
}
function buildPanelChrome() {
  const top = panel.querySelector('.row.spread')
  top.id = 'panelTop'
  top.innerHTML = '<button id=navBack onclick="navBack()" aria-label="กลับ" hidden>‹ กลับ</button><h2 id=ttl></h2><button id=navHome onclick="home()" aria-label="เมือง">⌂ เมือง</button>'
  const tabs = document.createElement('nav'); tabs.id = 'tabbar'
  tabs.innerHTML = [['home', '<i class="icn icp" style="--u:url(/assets/ui/lob/chapter1.webp?v=1)"></i>', 'เมือง', 'home()'], ['heroes', '<i class="icn icp" style="--u:url(/assets/ui/lob/heroes.webp?v=1)"></i>', 'ฮีโร่', "peopleList('hero')"], ['adventure', '<i class="icn icp" style="--u:url(/assets/ui/lob/adventure.webp?v=1)"></i>', 'ผจญภัย', 'H.hub()'], ['bag', '<i class="icn icp" style="--u:url(/assets/ui/lob/bag.webp?v=1)"></i>', 'กระเป๋า', 'openBag()'], ['skills', '<i class="icn icp" style="--u:url(/assets/ui/lob/skills.webp?v=1)"></i>', 'สกิล', 'skillCodex()']]
    .map(([k, icon, label, go]) => `<button data-tab=${k} onclick="${go}"><span>${icon}</span>${label}</button>`).join('')
  panel.append(tabs)
  panel.addEventListener('close', () => { if (!panel.open && world.hidden && $('gallery').hidden) navStack.length = 0 })
}

// ---------- after a turn-based battle ----------
// Item art for battle rewards. Put the file path here when the art arrives (e.g. coin: 'assets/items/coin.png');
// until then a drawn icon is used.
const REWARD_ART = new Proxy({ coin: 108, ore: 109, gem: 110, dust: 111, star: 114, dupe: 115 }, { get: (o, k) => k in o ? itemArt(o[k]) : undefined })
const rewardGlyph = {
  coin: '<circle cx=12 cy=12 r=9 fill="#ffcf5a" stroke="#a8761c" stroke-width=1.6/><circle cx=12 cy=12 r=5.5 fill="none" stroke="#a8761c" stroke-width=1.2/>',
  star: '<path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7-6.2-3.6-6.2 3.6 1.4-7L2 9.3l7-.8z" fill="#ffe27a" stroke="#b98a1f" stroke-width=1.2/>',
  ore: '<path d="M4 15l4-9 8-2 4 8-5 8H8z" fill="#9aa9c4" stroke="#4f5d78" stroke-width=1.4/>',
  gem: '<path d="M5 9l4-5h6l4 5-7 11z" fill="#7fe3ff" stroke="#2c86a8" stroke-width=1.4/>',
  sparkle: '<path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="#ffe9a6"/>'
}
let rewardCanvas = 0
function rewardChip(text) {
  const icon = key => REWARD_ART[key] ? `<img src="${REWARD_ART[key]}" alt="">` : `<svg viewBox="0 0 24 24" aria-hidden="true">${rewardGlyph[key] || rewardGlyph.sparkle}</svg>`
  const heroId = name => playableIds.find(i => heroName(i) === name)
  let m
  if ((m = text.match(/^เพื่อนใหม่ (\S+)/)) && heroId(m[1]) !== undefined) {
    const id = heroId(m[1]), k = rewardCanvas++
    return { canvas: k, html: `<li class="hero new"><canvas width=64 height=64></canvas><span>${text}</span></li>`, paint: c => paintFace(c, id) }
  }
  if ((m = text.match(/^(\S+) ×(\d+)$/)) && heroId(m[1]) !== undefined) {
    const id = heroId(m[1]), k = rewardCanvas++
    return { canvas: k, html: `<li class=hero><canvas width=64 height=64></canvas><span>ชิ้นส่วน ${text}</span></li>`, paint: c => paintFace(c, id) }
  }
  const key = /เหรียญ/.test(text) ? 'coin' : /ดารา/.test(text) ? 'star' : /แร่/.test(text) ? 'ore' : /ผลึก/.test(text) ? 'gem' : /ผงดาว/.test(text) ? 'dust' : 'sparkle'
  return { html: `<li>${icon(key)}<span>${text}</span></li>` }
}
// Hero head-and-shoulders from the idle frame, crisp pixels
function paintFace(c, id) {
  if (!c) return
  const g = c.getContext('2d'), draw = () => { g.imageSmoothingEnabled = false; g.clearRect(0, 0, 64, 64); bodyFrame29(g, id, 0, 32, 74, 1.25) }
  const img = body29[id]; if (img?.naturalWidth) draw(); else img?.addEventListener('load', draw, { once: true })
}
function resultCard(win, msg, canNext) {
  rewardCanvas = 0
  const war = $('war'); if (!war) return
  const parts = msg.replace(/^ชนะ! \+?/, '').split(' · ').filter(Boolean)
  const chips = parts.map(rewardChip)
  const card = document.createElement('div'); card.className = 'resultCard ' + (win ? 'win' : 'lose')
  card.innerHTML = win
    ? `<b>ชนะ!</b><ul class=rewards>${chips.map(c => c.html).join('')}</ul><div class=row>${canNext ? '<button class=gold onclick="H.next()">ไปต่อ →</button>' : ''}<button onclick="H.start()">เล่นซ้ำ</button><button onclick="H.back()">แผนที่</button></div>`
    : `<b>แพ้</b><p>ลองเพิ่มพลังทีมก่อน แล้วกลับมาใหม่</p><div class=row><button class=gold onclick="bagView='auto';openBag()">สวมของอัตโนมัติ</button><button onclick="skillCodex()">ดูสกิล</button><button onclick="H.start()">ลองใหม่</button></div>`
  war.append(card)
  if (win) chips.forEach((c, k) => c.paint?.(card.querySelectorAll('.rewards canvas')[c.canvas]))
}

// ---------- features opened step by step ----------
function lockBridgeGate() {
  const gate = $('raidGate'); if (!gate) return
  const u = H.uxState()
  if (bridgeUnlocked(u)) return
  gate.classList.add('locked')
  gate.onclick = e => { e.preventDefault(); e.stopPropagation() }
  gate.querySelector('em').textContent = `🔒 ผ่าน 1-${bridgeAt()} เพื่อปลดล็อก (${u.clear[0]}/${bridgeAt()})`
}
function comingSoon(title, text) { pop('soon', title, `<div class=soon><b>เร็ว ๆ นี้</b><p>${text}</p><button class=gold onclick="home()">กลับเมือง</button></div>`) }

// ---------- start-up ----------
{
  buildHud(); buildPanelChrome(); wrapNavigation()
  // New players pick their first hero before any adventure.
  for (const key of ['hub', 'map', 'play', 'start', 'vaultPage']) { const f = H[key]; H[key] = (...a) => H.needsStarter() ? starterScreen() : f(...a) }
  for (const key of ['runBridge', 'bridgeFormation']) { const f = window[key]; window[key] = (...a) => H.needsStarter() ? starterScreen() : f(...a) }
  const enterGame = window.enter; window.enter = (...a) => { enterGame(...a); const go = () => { if (H.needsStarter()) starterScreen() }; window.Loading ? Loading.boot().then(go) : setTimeout(go, 300) }
  // Hub gets the lock after it draws; vault entry is guarded too.
  const hub = H.hub; H.hub = (...a) => { const out = hub(...a); lockBridgeGate(); return out }
  const vault = H.vaultPage; H.vaultPage = (...a) => bridgeUnlocked() ? vault(...a) : H.hub()
  // One way into items: the dock's ✦ button and the Guild sign.
  $('items').onclick = () => openBag()
  const guild = city.querySelector('button[aria-label="Guild"]'); if (guild) guild.onclick = () => comingSoon('Guild · กิลด์', 'ระบบกิลด์กำลังสร้าง · ระหว่างนี้ฟังเพลงได้ที่ ♫ เนื้อเพลง ด้านบน')
  const ready = () => { if (frame().kitQuiet) refreshLobby(); else setTimeout(ready, 200) }
  ready()
  setInterval(() => { if (!panel.open && !city.hidden && !document.hidden) refreshLobby() }, 4000)
  // หน้าหมุนจอย้ายไป index.html (#rotate) + css/scene.css · บังคับแนวนอนบนมือถือ ไม่มีปุ่มเล่นแนวตั้งต่อแล้ว
}
// หยุดกลีบดอกไม้และแสงในหน้าเมืองระหว่างเปิดหน้าต่าง (ฉากต่อสู้ไม่ต้องวาดเมืองซ้ำข้างหลัง)
new MutationObserver(() => document.documentElement.classList.toggle('dlgOpen', panel.open)).observe(panel, { attributes: true, attributeFilter: ['open'] })
