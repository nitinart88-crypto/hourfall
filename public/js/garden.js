// สวนเวลาลอยฟ้า: แมพมุมมองด้านข้าง 3 โหมด (garden/coop.html, garden/pvp.html, garden/adventure.html?v=20261226b)
// เปิดเป็นชั้นเต็มจอทับเมือง ไม่แตะเซฟเดิมของเกม ตั้งชื่อแมพและโหมดได้ที่ GARDEN
const GARDEN = { name: 'สวนเวลาลอยฟ้า', modes: [
  { key: 'coop', file: 'garden/coop.html?v=20261227g', icon: 'adventure', title: 'ผจญภัยร่วมทีม', sub: '10 ด่าน 2 บอส', text: 'เล่นได้ 1–5 คน' },
  { key: 'pvp', file: 'garden/pvp.html?v=20261227g', icon: 'pvp', title: 'PvP 5 ต่อ 5', sub: 'ศึกชิงเวลา', text: 'สู้กับ AI หรือเพื่อน' },
  { key: 'adventure', file: 'garden/coop.html?map&v=20261227g', icon: 'map', title: 'แผนที่สวนกาลเวลา', sub: 'เลเวล 1-150', text: 'เจอผู้เล่นอื่นในแมพ' }] }
{
  let resume = false, opener = null, cityWas = false, direct = false
  const box = document.createElement('div')
  box.id = 'garden'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', GARDEN.name)
  box.innerHTML = `<i class="gdS l"></i><i class="gdS r"></i><header><i class=bl></i><i class=br></i><i class=bc></i><button class=gdBack aria-label="กลับเมือง"></button><h1>${GARDEN.name}</h1></header>
    <div class=gdModes>${GARDEN.modes.map(m => `<button class="gdCard ${m.key}" data-mode=${m.key}><b>${m.title}</b><small>${m.sub} · ${m.text}</small><em>เข้าเล่น</em></button>`).join('')}</div>`
  document.body.append(box)
  let play = null
  const back = () => { try { play?.contentWindow?.gdClose?.() } catch {} play?.remove(); play = null; box.classList.remove('playing'); if (direct) { direct = false; return close() } box.querySelector('.gdCard')?.focus() }
  const close = () => { direct = false; back(); box.hidden = true; document.body.classList.remove('gardenOn'); city.hidden = cityWas; if (resume) startAudio(); resume = false; opener?.focus?.() }
  // หน้าตัวละคร (garden/char/): สร้างครั้งแรก หรือเลือกตัวก่อนเข้าแผนที่ เสร็จแล้วไปโหมด next
  let next = null
  const chars = m => { next = m || null; run({ title: 'ตัวละคร', file: 'garden/char/?v=2' }) }
  const enter = m => !GChar.any() || m.key === 'adventure' ? chars(m) : run(m)
  const run = m => {
    play?.remove()
    audio.pause(); play = document.createElement('iframe'); play.title = GARDEN.name + ' · ' + m.title; play.allow = 'autoplay; fullscreen'; play.src = m.file
    play.onload = () => play?.contentWindow?.focus(); box.append(play); box.classList.add('playing')
  }
  // openGarden('pvp') เข้าโหมดนั้นทันที และออกแล้วกลับล็อบบี้เลย
  window.openGarden = key => { key = typeof key === 'string' ? key : ''; if (window.Tutor?.locked('garden')) return Tutor.wall('garden'); opener = document.activeElement; resume = !audio.paused; if (panel.open) panel.close(); if (!world.hidden) { world.hidden = true; city.hidden = mini.hidden = false } cityWas = false; city.hidden = true; document.body.classList.add('gardenOn'); box.hidden = false; pet(); box.querySelector('.gdCard').focus(); const m = GARDEN.modes.find(q => q.key === key); if (m) { direct = true; enter(m) } else if (!GChar.any()) chars() }
  box.querySelector('.gdBack').onclick = close
  box.querySelectorAll('.gdCard').forEach((b, i) => b.onclick = () => enter(GARDEN.modes[i]))
  addEventListener('message', e => { if (play && e.source === play.contentWindow && e.origin === location.origin && e.data === 'garden:chars') chars(GARDEN.modes[2]); else if (play && e.source === play.contentWindow && e.origin === location.origin && e.data === 'garden:go') { if (next) run(next); else back() } else if (play && e.source === play.contentWindow && e.data === 'garden:exit') back(); else if (play && e.source === play.contentWindow && e.origin === location.origin && e.data?.t === 'garden:win') { const r = Gem.earn(e.data.mode, e.data.what); if (r) { play.contentWindow.postMessage({ t: 'garden:got', ...r }, location.origin); pet() } } })
  const pet = () => { const g = Gem.data(); petal.innerHTML = `<svg width=24 height=24 viewBox="0 0 48 48" aria-hidden=true><path d="M24 45C7 34 5 15 17 5l7 6 7-6c12 10 10 29-7 40z" fill="#ff9fc8"/></svg>กลีบเวลาวันนี้ ${g.gp}/${Gem.CAP}` }, petal = document.createElement('p'); petal.className = 'gdPet'; box.append(petal)
  addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden && !play) close() })
  // จบบทที่ 1 แล้วกลับถึงเมืองครั้งแรก: คนนำทางพาเข้าประตูสวนเอง (ครั้งเดียว ปิดแล้วเข้าเองได้จากไอคอนสวน)
  const SEEN = 'hf-garden-gate', seen = () => { try { return localStorage.getItem(SEEN) } catch { return 1 } }
  const gate = setInterval(() => { if (seen() || GChar.any()) return clearInterval(gate); if (Tutor.page() !== 'city' || Tutor.cur || !box.hidden || H.st().clear[0] < 30 || document.querySelector('dialog[open]')) return; try { localStorage.setItem(SEEN, '1') } catch {} clearInterval(gate); openGarden('adventure') }, 1500)
  window.Garden = { get open() { return !box.hidden }, get playing() { return !!play }, back: () => play ? back() : close() }
  // ทางเข้า: ไอคอน Garden ในล็อบบี้ (js/lobby.js) และปุ่มในหน้า Adventure
  const hub = H.hub
  H.hub = (...a) => { const out = hub(...a), f = document.querySelector('#hfp footer, .p-hub footer, #bodyPanel footer'); if (f && !f.querySelector('.gdHub')) { const b = document.createElement('button'); b.className = 'gdHub'; b.textContent = GARDEN.name; b.onclick = openGarden; f.prepend(b) } return out }
}
