// Sound: every effect in the game plays through one mixer (compressor + room reverb) so nothing clips and all sounds sit together.
// assets/sfx/pack.mp3 = all 75 sounds joined; `at` lists [byte start, length]. The same sounds also exist as single files for garden/.
// Volume follows the "เอฟเฟกต์" slider (sfx in core.js). Names ending _2, _3 are variations picked at random.
const SFX = {
  at: {"amb_sea":[0,120731],"atk_bash":[120731,10650],"atk_blade":[131381,7724],"atk_blade_2":[139105,7724],"atk_blade_3":[146829,8090],"atk_bow":[154919,8821],"atk_fist":[163740,6627],"atk_fist_2":[170367,6627],"atk_hammer":[176994,14307],"atk_magic":[191301,19061],"atk_twin":[210362,8455],"atk_twin_2":[218817,8090],"block":[226907,10284],"boss_roar":[237191,27996],"cast":[265187,23450],"coin":[288637,11381],"cutin":[300018,22718],"cutin_ult":[322736,26167],"defeat":[348903,36094],"enter":[384997,35310],"equip":[420307,9553],"finish":[429860,26429],"forge":[456289,27107],"go":[483396,17233],"hero_down":[500629,22353],"hit_heavy":[522982,9918],"hit_heavy_2":[532900,10650],"hit_heavy_3":[543550,9187],"hit_light":[552737,6261],"hit_light_2":[558998,5895],"hit_light_3":[564893,5895],"hit_magic":[570788,12844],"kill":[583632,17598],"levelup":[601230,26167],"mon_magic":[627397,19061],"mon_melee":[646458,8455],"reward":[654913,23815],"sk_blizzard":[678728,23555],"sk_break":[702283,13941],"sk_burn":[716224,21255],"sk_crush":[737479,21255],"sk_drain":[758734,21621],"sk_freeze":[780355,21987],"sk_front":[802342,20158],"sk_heal":[822500,25384],"sk_hit":[847884,12113],"sk_mend":[859997,24181],"sk_poison":[884178,20158],"sk_stun":[904336,18330],"sk_ward":[922666,23816],"sk_wave":[946482,20890],"squad_horn":[967372,30870],"step_monster":[998242,5530],"step_run_1":[1003772,2238],"step_run_2":[1006010,2238],"step_run_3":[1008248,2238],"step_run_4":[1010486,2238],"step_walk_1":[1012724,2604],"step_walk_2":[1015328,2604],"step_walk_3":[1017932,2604],"step_walk_4":[1020536,2604],"summon":[1023140,32176],"summon_rare":[1055316,30608],"tick":[1085924,4067],"turn":[1089991,12844],"ui_back":[1102835,6627],"ui_click":[1109462,4433],"ui_confirm":[1113895,16501],"ui_deny":[1130396,6261],"ui_hover":[1136657,4067],"ui_open":[1140724,9553],"ui_tab":[1150277,4798],"ui_toggle":[1155075,4433],"ult_hit":[1159508,25644],"win":[1185152,36616]},
  buffers: {}, raw: null, loading: null, last: {}, voices: 0, bus: null, loops: {},
}
// ชุดเสียงใหม่ (ใช้จริงตั้งแต่ 23 ธ.ค. 2026): ?next=0 กลับไปใช้ชุดเดิมบนเครื่องนั้น · รายชื่อเสียงอยู่ใน js/sfx-bank.js (สร้างโดย tools/sfx-build.py)
try { const q = location.search.match(/[?&]next=([01])/); if (q) localStorage.setItem('hf-next', q[1]); SFX.v2 = localStorage.getItem('hf-next') !== '0' && typeof SFX2 !== 'undefined' } catch { SFX.v2 = typeof SFX2 !== 'undefined' }
window.HFNEXT = !!SFX.v2 // เสียงใหม่ + บทสอนฉบับกระชับ
if (SFX.v2) SFX.packs = [1, 2].map(k => fetch(`assets/sfx/pack2-${k}.mp3?v=2`).then(r => r.arrayBuffer()).catch(() => null))
SFX.raw = SFX.v2 ? null : fetch('assets/sfx/pack.mp3?v=1').then(r => r.arrayBuffer()).catch(() => null)
function sfxBus() {
  if (SFX.bus) return SFX.bus
  const c = ctx.createDynamicsCompressor(), out = ctx.createGain(), send = ctx.createGain(), room = ctx.createConvolver()
  c.threshold.value = -15; c.knee.value = 12; c.ratio.value = 5; c.attack.value = .003; c.release.value = .16
  const n = Math.floor(ctx.sampleRate * .9), ir = ctx.createBuffer(2, n, ctx.sampleRate)
  for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let y = 0; for (let i = 0; i < n; i++) { y += (Math.random() * 2 - 1 - y) * .35; d[i] = y * Math.exp(-5.5 * i / n) } }
  room.buffer = ir; send.gain.value = SFX.v2 ? .05 : .16; out.gain.value = 1.05
  const soft = ctx.createGain(); soft.connect(c) // เสียงเล็กผ่าน soft: หรี่ลงชั่วครู่เมื่อมีเสียงใหญ่ (ชุดใหม่)
  c.connect(out).connect(ctx.destination); send.connect(room).connect(c)
  return SFX.bus = { c, send, soft }
}
function sfxLoad() {
  if (SFX.loading || !ctx) return
  if (SFX.v2) { SFX.loading = SFX.packs[0].then(() => Promise.all(Object.keys(SFX2.at).filter(n => /^(ui_|enter|step_run|hit_light|hit_heavy|hit_crit|coin|turn|go)/.test(n)).map(sfxDecode))); return }
  SFX.loading = SFX.raw.then(b => b && Promise.all(Object.entries(SFX.at).map(([n, [s, l]]) => ctx.decodeAudioData(b.slice(s, s + l)).then(x => (SFX.buffers[n] = x)).catch(() => {}))))
}
document.addEventListener('click', () => sfxLoad())
const sfxLevel = () => Math.min(1.5, sfx * 2.6)
// name: a sound, or 'step_walk' / 'step_run' for a random footstep. pan -1..1 places the sound left/right. wet = share sent to the room reverb.
// ---- ชุดใหม่ ----
// ถอดเสียงเมื่อใช้ครั้งแรกแล้วเก็บไว้ (ไม่เกิน 130 เสียง) เครื่องที่แรมน้อยไม่ต้องถอดทั้ง 200 กว่าเสียงพร้อมกัน
function sfxDecode(n) {
  const a = SFX2.at[n]; if (!a) return Promise.resolve(null)
  if (SFX.buffers[n]) return Promise.resolve(SFX.buffers[n])
  SFX.busy ||= {}
  return SFX.busy[n] ||= SFX.packs[a[0]].then(b => b && ctx.decodeAudioData(b.slice(a[1], a[1] + a[2]))).then(x => { delete SFX.busy[n]; if (!x) return null; SFX.buffers[n] = x; const k = Object.keys(SFX.buffers); if (k.length > 130) { const o = k.find(q => !/^(ui_|step_|hit_|amb_)/.test(q)); o && delete SFX.buffers[o] } return x }).catch(() => { delete SFX.busy[n]; return null })
}
const sfxEl = ['fire', 'wind', 'water', 'earth', 'light', 'dark'], sfxAlts = {}
// ใครกำลังออกท่า: กำหนดธาตุของเสียงร่าย เสียงเวท และเสียงกระแทกถัดไป
function sfxBy(u) { if (!SFX.v2 || !u) return; const e = u.foe ? beasts[u.i] : affinity[u.i]; SFX.by = { el: sfxEl[e], at: 0 }; for (const n of ['cast_', 'el_', 'atk_magic_']) sfxDecode(n + SFX.by.el) }
// ชื่อเสียงเดิม → เสียงตามธาตุ และชั้นเสียงเสริม
function sfxLayer(name) {
  const b = SFX.by, now = performance.now(), hot = b?.el && now - b.at < 2600
  if (b?.el) {
    if (name === 'cast') { b.at = now; return ['cast_' + b.el] }
    if (name === 'atk_magic' || name === 'mon_magic') { b.at = now; return ['atk_magic_' + b.el] }
    if (name === 'ult_hit') return ['ult_' + b.el]
    if (/^(atk_|mon_melee)/.test(name)) b.at = 0
    if (hot && name === 'hit_magic') return ['el_' + b.el]
    if (hot && name === 'hit_heavy') return [name, ['el_' + b.el, .62]]
    if (hot && name === 'hit_light') return [name, ['el_' + b.el, .4]]
  }
  return [name]
}
// แบบที่สุ่ม: ไม่ซ้ำกับครั้งก่อน · ปุ่มที่กดต่อกันเร็วๆ ไล่โน้ตขึ้นเป็นทำนอง
function sfxPick(name) {
  const L = sfxAlts[name] ||= ['', '_2', '_3', '_4', '_5'].filter(x => SFX2.at[name + x]), S = SFX.walk ||= {}, w = S[name] ||= { k: -1, t: 0 }, now = performance.now()
  if (!L.length) return null
  if (L.length === 5 && /^ui_(click|tab|hover)$/.test(name)) w.k = now - w.t < 1500 ? (w.k + 1) % 5 : 0
  else if (L.length > 1) { let k; do k = Math.floor(Math.random() * L.length); while (k === w.k); w.k = k } else w.k = 0
  w.t = now; return name + L[w.k]
}
// คริติคอล: จังหวะปิดท้ายได้เสียงใหญ่ พร้อมหรี่เพลงและเสียงอื่น · จังหวะย่อยที่ติดคริถี่ๆ ใช้เสียงสั้น
function sfxCrit(pan = 0, last = true) {
  if (!SFX.v2) return
  const now = performance.now()
  if (last && now - (SFX.critAt || 0) > 1300) { SFX.critAt = now; sfxPlay('hit_crit', { vol: 1.1, gap: 0, pan, vary: .015 }); sfxDuck(900, .3) } else sfxPlay('hit_critlite', { vol: .8, gap: 90, pan })
}
const sfxBig = /^(ult_|cutin|boss_roar|sk_crush|summon|win|defeat|hit_crit$)/
function sfxPlay2(name, { vol = 1, rate = 1, pan = 0, gap = 45, vary = .035, wet = 1 } = {}) {
  sfxLoad()
  if (name === 'step_walk' || name === 'step_run') { let k; do k = 1 + Math.floor(Math.random() * 4); while (k === SFX.foot); SFX.foot = k; name += '_' + k }
  const now = performance.now(); if (now - (SFX.last[name] || 0) < gap || SFX.voices > 26) return
  SFX.last[name] = now
  for (const q of sfxLayer(name)) {
    const [n, v] = Array.isArray(q) ? q : [q, 1], id = sfxPick(n); if (!id) continue
    const fire = buf => {
      if (!buf || performance.now() - now > 160) return
      const ui = n.startsWith('ui_'), big = sfxBig.test(n), src = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner(), bus = sfxBus(), t = ctx.currentTime
      src.buffer = buf; src.playbackRate.value = rate * (ui ? 1 : 1 + (Math.random() * 2 - 1) * vary)
      g.gain.value = sfxLevel() * vol * v * (ui || big ? 1 : .9 + Math.random() * .16) * (SFX.voices > 12 && !big ? .75 : 1); p.pan.value = Math.max(-1, Math.min(1, pan * (big ? .5 : 1)))
      src.connect(g).connect(p).connect(big ? bus.c : bus.soft); if (!ui) { const w = ctx.createGain(); w.gain.value = wet; p.connect(w).connect(bus.send) }
      if (big) { const s = bus.soft.gain; s.cancelScheduledValues(t); s.setTargetAtTime(n === 'hit_crit' ? .25 : .5, t, .015); s.setTargetAtTime(1, t + (n === 'hit_crit' ? .7 : .4), .25) }
      SFX.voices++; src.onended = () => SFX.voices--; src.start()
    }
    SFX.buffers[id] ? fire(SFX.buffers[id]) : sfxDecode(id).then(fire)
  }
}
function sfxPlay(name, { vol = 1, rate = 1, pan = 0, gap = 45, vary = .05, wet = 1 } = {}) {
  if (!sfx || !ctx) return
  if (SFX.v2) return sfxPlay2(name, arguments[1])
  sfxLoad()
  if (name === 'step_walk' || name === 'step_run') name += '_' + (1 + Math.floor(Math.random() * 4))
  const now = performance.now()
  if (now - (SFX.last[name] || 0) < gap || SFX.voices > 28) return
  const alt = ['', '_2', '_3'].filter(x => SFX.buffers[name + x]), buf = SFX.buffers[name + alt[Math.floor(Math.random() * alt.length)]]
  if (!buf) return
  SFX.last[name] = now
  const ui = name.startsWith('ui_'), src = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner(), bus = sfxBus()
  src.buffer = buf
  src.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * (ui ? .015 : vary))
  g.gain.value = sfxLevel() * vol
  p.pan.value = Math.max(-1, Math.min(1, pan))
  src.connect(g).connect(p).connect(bus.c); if (!ui) { const w = ctx.createGain(); w.gain.value = wet; p.connect(w).connect(bus.send) }
  SFX.voices++
  src.onended = () => SFX.voices--
  src.start()
}
// Looping background (sea, wind). Fades in and out; stops by itself when keep() turns false.
function sfxLoop(name, vol, keep) {
  sfxLoopStop(name); if (!sfx || !ctx) return
  const L = SFX.loops[name] = {}
  ;(SFX.v2 ? sfxDecode(name) : SFX.loading || Promise.resolve()).then(() => {
    if (SFX.loops[name] !== L || !SFX.buffers[name]) return
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = SFX.buffers[name]; s.loop = true
    g.gain.value = 0; g.gain.linearRampToValueAtTime(sfxLevel() * vol, ctx.currentTime + 1.5); s.connect(g).connect(sfxBus().c); s.start(); L.s = s; L.g = g
    L.t = setInterval(() => { if (!keep()) sfxLoopStop(name); else g.gain.setTargetAtTime(document.hidden || typeof paused === 'boolean' && paused ? 0 : sfxLevel() * vol, ctx.currentTime, .3) }, 400)
  })
}
function sfxLoopStop(name) { const L = SFX.loops[name]; delete SFX.loops[name]; if (!L?.s) return; clearInterval(L.t); L.g.gain.cancelScheduledValues(ctx.currentTime); L.g.gain.setTargetAtTime(0, ctx.currentTime, .25); L.s.stop(ctx.currentTime + 1.5) }
// Dip the music for a moment so a big sound can be heard, then bring it back to the player's level.
function sfxDuck(ms = 900, to = .35) {
  if (audio.paused) return
  const base = () => vol.value / 100; clearInterval(sfxDuck.t); const t0 = performance.now()
  sfxDuck.t = setInterval(() => { const t = performance.now() - t0, k = t < 80 ? 1 - (1 - to) * t / 80 : t < ms ? to : Math.min(1, to + (1 - to) * (t - ms) / 700); audio.volume = Math.max(0, Math.min(1, base() * k)); if (k >= 1 && t > ms) clearInterval(sfxDuck.t) }, 40)
}
// ---- Buttons: one listener for the whole page picks the sound from what the button does ----
const sfxBtn = 'button,[role=button],[onclick],select,summary,input[type=range],input[type=checkbox],a[href]'
function sfxKind(b) {
  const t = ((b.getAttribute('aria-label') || '') + ' ' + (b.textContent || '')).trim().slice(0, 60), c = ' ' + (typeof b.className === 'string' ? b.className : '') + ' '
  if (b.disabled || b.getAttribute('aria-disabled') === 'true') return 'ui_deny'
  if (SFX.v2 && (b.matches('.smGo,.tmBattle') || /^(เริ่มต่อสู้|เริ่มสู้|ท้าทาย|ท้าสู้|เริ่มฟาร์ม|BATTLE)/.test(t))) return 'ui_start'
  if (b.matches('select,input')) return 'ui_toggle'
  if (/ (hsk|hatk|hart) /.test(c)) return 'ui_tab'
  if (/^[‹✕❮⌂■]|ปิด|กลับ|ย้อน|ยกเลิก|ออกจาก|แผนที่|ถอย/.test(t) || /stBack|homeB/.test(c)) return 'ui_back'
  if (/ (gold|go|tmBattle|pullBtn) /.test(c) || /เริ่ม|ยืนยัน|ต่อสู้|ไปต่อ|ด่านถัดไป|รับ|บันทึก|สู้ต่อ/.test(t)) return 'ui_confirm'
  if (b.closest('nav,.tmTabs,.tmFilter,.bTabs,.chips,.roleTabs,.opts3') || b.hasAttribute('aria-pressed') || / (tab|pick|el|on) /.test(c)) return 'ui_tab'
  if (b.closest('#city,#lobby,.lob')) return 'ui_open'
  return 'ui_click'
}
function sfxUI(target) { const b = target?.closest?.(sfxBtn); if (b) sfxPlay(sfxKind(b), { vol: .9, gap: 30 }) }
function sfxHook(doc) {
  doc.addEventListener('click', e => sfxUI(e.target), true)
  doc.addEventListener('pointerdown', e => { const b = e.target.closest?.(sfxBtn); if (b?.disabled) sfxPlay('ui_deny', { gap: 200 }) }, true)
  let over = null
  doc.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const b = e.target.closest?.('button,[role=button]'); if (b && b !== over && !b.disabled) sfxPlay('ui_hover', { vol: .7, gap: 70 }); over = b }, true)
}
sfxHook(document)
const attackSounds = { blade: 'atk_blade', twin: 'atk_twin', bash: 'atk_bash', hammer: 'atk_hammer', fist: 'atk_fist', bow: 'atk_bow', magic: 'atk_magic' }
const skillSounds = { hit: 'sk_hit', break: 'sk_break', crush: 'sk_crush', stun: 'sk_stun', freeze: 'sk_freeze', blizzard: 'sk_blizzard', ward: 'sk_ward', front: 'sk_front',
  heal: 'sk_heal', mend: 'sk_mend', wave: 'sk_wave', drain: 'sk_drain', poison: 'sk_poison', burn: 'sk_burn', shield: 'sk_ward', speed: 'cast' }
// Sound for a swing or shot. Monsters use growl/dark-magic sounds; their special moves reuse skill sounds.
function attackSound(key, foe = false) {
  if (foe) return { hammer: 'atk_hammer', slow: 'sk_freeze', bolt: 'sk_stun', wave: 'sk_wave', drain: 'sk_drain', magic: 'mon_magic' }[key] || 'mon_melee'
  return attackSounds[key] || 'atk_magic'
}
const impactSound = key => ['hammer', 'bash', 'fist'].includes(key) ? 'hit_heavy' : ['magic', 'bow'].includes(key) ? 'hit_magic' : 'hit_light'

// เวลา (วินาที) ก่อนถึงจังหวะกระแทกในไฟล์เสียง ใช้เริ่มเสียงล่วงหน้าให้ตรงกับภาพ
const sfxLead = { atk_blade: .085, atk_twin: .05, atk_bash: .09, atk_hammer: .13, atk_fist: .055, atk_bow: .21, atk_magic: .24, sk_freeze: .28, sk_blizzard: .4, sk_break: .11, sk_burn: .3, sk_crush: .2, sk_stun: .05, sk_wave: .28, sk_hit: .13, sk_drain: .12, sk_poison: .1, sk_ward: .16, sk_front: .04 }
if (SFX.v2) Object.assign(sfxLead, SFX2.lead)
const panX = x => Math.max(-.6, Math.min(.6, (x / 960 - .5) * 1.3))
// Turn-based battles (campaign, tower, mine): swing/cast at the start, the skill's own sound when it lands.
function sfxMotion(u, skill, key, j, duration) {
  if (skill) { sfxPlay('cast', { vol: .7 }); setTimeout(() => sfxPlay(skillSounds[skill.type] || 'sk_hit'), duration * .5) }
  else sfxPlay(attackSound(key, u.foe), { vol: u.foe ? .8 : 1 })
}
function sfxFlash(text, type) {
  if (/^\d/.test(String(text)) && !['heal', 'ward'].includes(type)) sfxPlay(type === 'poison' || type === 'burn' ? 'hit_magic' : 'hit_light', { vol: .7 })
}
