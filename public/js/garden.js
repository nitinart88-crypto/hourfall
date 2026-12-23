// สวนเวลาลอยฟ้า: แมพมุมมองด้านข้าง 3 โหมด (garden/coop.html, garden/pvp.html, garden/adventure.html?v=20261223g)
// เปิดเป็นชั้นเต็มจอทับเมือง ไม่แตะเซฟเดิมของเกม ตั้งชื่อแมพและโหมดได้ที่ GARDEN
const GARDEN = { name: 'สวนเวลาลอยฟ้า', modes: [
  { key: 'coop', file: 'garden/coop.html?v=20261223i', icon: 'adventure', title: 'ผจญภัยร่วมทีม', sub: '10 ด่าน 2 บอส', text: 'เลือกฮีโร่ จัดสกิล 3 อย่าง แล้วลุยคนเดียวหรือกับเพื่อนสูงสุด 5 คน' },
  { key: 'pvp', file: 'garden/pvp.html?v=20261223i', icon: 'pvp', title: 'PvP 5 ต่อ 5', sub: 'ศึกชิงเวลา', text: 'บังคับเองพร้อม 3 สกิล สู้กับ AI หรือเปิดห้องเล่นกับเพื่อน' },
  { key: 'adventure', file: 'garden/adventure.html?v=20261223i', icon: 'map', title: 'ตามรอยเวลา', sub: 'ผจญภัยเดี่ยว', text: 'บังคับ Kiran วิ่ง กระโดด ตีมอนสเตอร์ 8 ด่าน แล้วท้าบอส' }] }
{
  let resume = false, opener = null, cityWas = false, direct = false
  const box = document.createElement('div')
  box.id = 'garden'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', GARDEN.name)
  box.innerHTML = `<header><button class=gdBack>‹ กลับเมือง</button><h1><img src="garden/img/kit/map.png" alt="">${GARDEN.name}</h1></header>
    <div class=gdModes>${GARDEN.modes.map(m => `<button class="gdCard ${m.key}" data-mode=${m.key}><img src="garden/img/kit/${m.icon}.png" alt=""><span><b>${m.title}</b><i>${m.sub}</i><small>${m.text}</small></span><em>เข้าเล่น</em></button>`).join('')}</div>`
  document.body.append(box)
  let play = null
  const back = () => { try { play?.contentWindow?.gdClose?.() } catch {} play?.remove(); play = null; box.classList.remove('playing'); if (direct) { direct = false; return close() } box.querySelector('.gdCard')?.focus() }
  const close = () => { direct = false; back(); box.hidden = true; document.body.classList.remove('gardenOn'); city.hidden = cityWas; if (resume) startAudio(); resume = false; opener?.focus?.() }
  const run = m => {
    audio.pause(); play = document.createElement('iframe'); play.title = GARDEN.name + ' · ' + m.title; play.allow = 'autoplay; fullscreen'; play.src = m.file
    play.onload = () => play?.contentWindow?.focus(); box.append(play); box.classList.add('playing')
  }
  // openGarden('pvp') เข้าโหมดนั้นทันที และออกแล้วกลับล็อบบี้เลย
  window.openGarden = key => { opener = document.activeElement; resume = !audio.paused; if (panel.open) panel.close(); if (!world.hidden) { world.hidden = true; city.hidden = mini.hidden = false } cityWas = false; city.hidden = true; document.body.classList.add('gardenOn'); box.hidden = false; pet(); box.querySelector('.gdCard').focus(); const m = GARDEN.modes.find(q => q.key === key); if (m) { direct = true; run(m) } }
  box.querySelector('.gdBack').onclick = close
  box.querySelectorAll('.gdCard').forEach((b, i) => b.onclick = () => run(GARDEN.modes[i]))
  addEventListener('message', e => { if (play && e.source === play.contentWindow && e.data === 'garden:exit') back(); else if (play && e.source === play.contentWindow && e.origin === location.origin && e.data?.t === 'garden:win') { const r = Gem.earn(e.data.mode, e.data.what); if (r) { play.contentWindow.postMessage({ t: 'garden:got', ...r }, location.origin); pet() } } })
  const pet = () => { const g = Gem.data(); petal.innerHTML = `<svg width=24 height=24 viewBox="0 0 48 48" aria-hidden=true><path d="M24 45C7 34 5 15 17 5l7 6 7-6c12 10 10 29-7 40z" fill="#ff9fc8"/></svg>กลีบเวลาวันนี้ ${g.gp}/${Gem.CAP}` }, petal = document.createElement('p'); petal.className = 'gdPet'; box.append(petal)
  addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden && !play) close() })
  window.Garden = { get open() { return !box.hidden }, get playing() { return !!play }, back: () => play ? back() : close() }
  // ทางเข้า: ไอคอน Garden ในล็อบบี้ (js/lobby.js) และปุ่มในหน้า Adventure
  const hub = H.hub
  H.hub = (...a) => { const out = hub(...a), f = document.querySelector('#hfp footer, .p-hub footer, #bodyPanel footer'); if (f && !f.querySelector('.gdHub')) { const b = document.createElement('button'); b.className = 'gdHub'; b.textContent = GARDEN.name; b.onclick = openGarden; f.prepend(b) } return out }
}
