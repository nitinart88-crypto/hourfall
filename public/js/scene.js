// ทุกฉากเต็มจอและโหลดก่อนแสดง (css/scene.css)
// 1) ทุกครั้งที่เปิดหน้า (pop ใน js/core.js) รอภาพทั้งหมดของหน้านั้นโหลดเสร็จ ถ้าเกิน 150 ms ขึ้นหน้าโหลด (js/loading.js) ทับไว้ แล้วค่อยเฟดเข้า
//    หน้าที่โหลดไว้แล้วเปิดทันทีไม่เห็นหน้าโหลด · หน้าต่อสู้ (#war) มีหน้าโหลดของตัวเองอยู่แล้ว
// 2) ภาพพื้นหลังของหน้าเก็บใน --sbg ให้ css เบลอเติมขอบข้างจอ เมื่อจอกว้างกว่าภาพ
// 3) สวนเวลาลอยฟ้า (iframe) และหน้าฝึกฝน: ขึ้นหน้าโหลดจนกว่าหน้าในกรอบโหลดเสร็จ
const Scene = (() => {
  const SMALL = new Set(['soon', 'settings', 'lyrics', 'mail', 'daily', 'shop', 'list', 'tbook', 'fight', 'ency'])
  const urlsIn = v => [...(v || '').matchAll(/url\(["']?([^"')]+)["']?\)/g)].map(m => m[1])
  const NAME = { bag: 'กระเป๋า', gear: 'อุปกรณ์', raid: 'Raid Boss', forge: 'โรงตีเหล็ก', bridge: 'สะพานนิรันดร์', quests: 'ภารกิจ', codex: 'สกิล' }
  let seq = 0
  // ภาพทั้งหมดที่หน้าใช้: <img> และพื้นหลัง css (รวม ::before/::after ของกล่องหลัก)
  function assets(root) {
    const out = new Set(), els = [root, ...root.querySelectorAll('*')].slice(0, 2500)
    for (const e of els) {
      if (e.tagName === 'IMG' && e.src && !e.complete) out.add(e.src)
      if (e.tagName === 'CANVAS' || e.tagName === 'svg' || e.closest('svg')) continue
      const cs = getComputedStyle(e); if (cs.display === 'none') continue
      for (const u of urlsIn(cs.backgroundImage)) out.add(u)
    }
    for (const e of root.querySelectorAll('#hfp,#hfp section,#hfp .scene')) for (const p of ['::before', '::after']) for (const u of urlsIn(getComputedStyle(e, p).backgroundImage)) out.add(u)
    return [...out].filter(u => !u.startsWith('data:'))
  }
  // ภาพพื้นหลังหลักของหน้า (ใช้เบลอเติมขอบข้างจอ)
  function backdrop(root) {
    const pick = [root.querySelector('#hfp section'), root.querySelector('#hfp'), root.querySelector('#war'), root.querySelector('#story'), ...root.querySelectorAll('section,div')].filter(Boolean)
    for (const e of pick.slice(0, 40)) { const u = urlsIn(getComputedStyle(e).backgroundImage)[0]; if (u && e.getBoundingClientRect().width > innerWidth * .4) return `url("${u}")` }
    return 'none'
  }
  function ready(type, name) {
    const root = bodyPanel, id = ++seq
    window.Loading?.cancel('page', 'battle') // หน้าเก่าที่ยังโหลดค้าง ไม่ต้องรอแล้ว
    if (!SMALL.has(type) && !world.hidden && document.getElementById('gallery').hidden) { world.hidden = true; city.hidden = mini.hidden = false } // ออกจากหน้าฝึกฝนไปหน้าอื่น
    panel.classList.toggle('scSmall', SMALL.has(type))
    if (SMALL.has(type) || root.querySelector('#war')) { panel.classList.remove('scWait'); return }
    panel.style.setProperty('--sbg', backdrop(root))
    const list = assets(root); if (!list.length || !window.Loading) { panel.classList.remove('scWait'); return }
    panel.classList.add('scWait')
    Loading.run(list, { delay: 150, min: 450, max: 25000, scope: 'page', label: 'กำลังโหลด' + (name ? ' · ' + name : '') + '…' }).then(() => { if (id === seq) { panel.classList.remove('scWait'); root.classList.remove('scIn'); void root.offsetWidth; root.classList.add('scIn') } })
  }
  // ห่อ pop (js/core.js) · ทุกหน้าในกล่อง panel ผ่านตรงนี้
  const pop0 = window.pop
  window.pop = function (type, name, html) { const r = pop0.apply(this, arguments); try { ready(type, NAME[type] || name) } catch (e) { console.warn('scene', e) } return r }
  // สวนเวลาลอยฟ้า: iframe ใหม่ทุกครั้งที่เข้าโหมด
  const gd = document.getElementById('garden')
  if (gd) new MutationObserver(l => { for (const m of l) for (const n of m.removedNodes) if (n.tagName === 'IFRAME') window.Loading?.cancel('garden'); for (const m of l) for (const n of m.addedNodes) if (n.tagName === 'IFRAME' && window.Loading) Loading.run([new Promise(ok => { n.addEventListener('load', ok, { once: true }); setTimeout(ok, 20000) })], { delay: 0, min: 700, max: 20000, scope: 'garden', label: 'กำลังเข้าสวนเวลาลอยฟ้า…' }) }).observe(gd, { childList: true })
  // หน้าฝึกฝน (world iframe โหลดตั้งแต่เปิดเกม) · ถ้ายังไม่เสร็จ รอพร้อมหน้าโหลดแล้วค่อยเปิด
  const ob0 = window.openBuild
  if (ob0) window.openBuild = function (...a) {
    if (frame()?.openLobbyBuild) return ob0.apply(this, a)
    if (!window.Loading) return
    Loading.run([new Promise(ok => { const t = setInterval(() => { if (frame()?.openLobbyBuild) { clearInterval(t); ok() } }, 100); setTimeout(() => { clearInterval(t); ok() }, 20000) })], { delay: 0, min: 500, max: 20000, scope: 'page', label: 'กำลังโหลดหน้าฝึกฝน…' }).then(ok => ok && ob0.apply(this, a))
  }
  // ปิดหน้าต่างกลับเมืองระหว่างโหลด: เลิกโหลดของหน้านั้น หน้าโหลดจะไม่ค้างทับเมือง
  // (ยกเลิกทันทีที่สั่งปิด ไม่รอ event เพราะ event มาช้ากว่า อาจไปยกเลิกงานของหน้าถัดไป)
  let mine = false
  const drop = () => { seq++; panel.classList.remove('scWait'); window.Loading?.cancel('page', 'battle') }
  panel.close = function (...a) { if (this.open) { mine = true; drop() } return HTMLDialogElement.prototype.close.apply(this, a) }
  panel.addEventListener('close', () => { if (mine) { mine = false; return } if (!panel.open) drop() })
  return { ready, assets }
})()
