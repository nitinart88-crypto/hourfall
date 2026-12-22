// ปุ่มย้อนกลับของมือถือ/เบราว์เซอร์ และปุ่ม Esc: พากลับทีละหน้าในเกม แทนการออกจากเว็บหรือปิดหน้าต่างกลางคัน
// ทำงานโดยแทรกประวัติ 1 ช่อง (pushState) ตอนผู้เล่นแตะจอ พอกดย้อนกลับก็ใช้ช่องนั้นแทนการออกจากหน้าเว็บ
const Nav = (() => {
  let armed = false, sure = 0
  const arm = () => { if (!armed) { armed = true; history.pushState({ hf: 1 }, '') } }
  const tip = document.createElement('div'); tip.id = 'navTip'; tip.hidden = true; tip.setAttribute('role', 'status')
  tip.style.cssText = 'position:fixed;left:50%;bottom:9vh;transform:translateX(-50%);z-index:2147483600;padding:12px 24px;border-radius:99px;border:1px solid #e9c57c;background:#0a1330f2;color:#ffe9b0;font:600 17px "Noto Sans Thai",Tahoma,sans-serif;box-shadow:0 6px 24px #000a;pointer-events:none'
  function say(t) { tip.textContent = t; ([...document.querySelectorAll('dialog[open]')].pop() || document.body).append(tip); tip.hidden = false; clearTimeout(say.t); say.t = setTimeout(() => { tip.hidden = true }, 2400) }
  // ต้องกดซ้ำภายใน 2.5 วิ ก่อนออกจากสิ่งที่เสียความคืบหน้า
  const twice = t => { if (performance.now() - sure < 2500) { sure = 0; return true } sure = performance.now(); say(t); return false }
  const shown = e => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'
  const label = b => (b.getAttribute('aria-label') || '') + ' ' + b.textContent
  // คืน false = อยู่หน้าเมือง ไม่มีที่ให้ย้อนแล้ว
  function back() {
    if (!launch.hidden) return false
    if (Loading.busy('boot')) return true
    if (window.Story?.open()) { if (Story.waiting()) Story.go(); else if (twice('กดย้อนกลับอีกครั้งเพื่อข้ามฉากนี้')) Story.skip(); return true }
    if (!document.getElementById('questLayer').hidden) { Quest.close(); return true }
    if (window.Garden?.open) { if (!Garden.playing || twice('กดย้อนกลับอีกครั้งเพื่อออกจากโหมดนี้')) Garden.back(); return true }
    if (panel.open) {
      if (H.needsStarter()) return true
      const war = document.getElementById('war')
      if (war) {
        if (Loading.busy('battle')) { H.leave(); return true }
        const pm = document.getElementById('pauseMenu'), fr = !document.querySelector('#hfp')
        if (fr && pm && pm.hidden && !war.querySelector('.resultCard')) { H.pause(); return true }
        H.leave(); return true
      }
      const all = [...document.querySelectorAll('#bodyPanel button')].filter(b => !b.disabled && shown(b))
      const x = all.filter(b => b.closest('.shade,.overlay,[role=dialog],.pop') && /ปิด|×|✕/.test(label(b))).pop()
        || all.find(b => b.matches('.stBack,.back') || /^\s*(ย้อนกลับ|กลับ|‹|❮)/.test(label(b)))
      const nb = document.getElementById('navBack')
      if (x) x.click(); else if (nb && !nb.hidden) navBack(); else home()
      return true
    }
    if (!document.getElementById('gallery').hidden) { endGallery(); H.hub(); return true }
    if (!world.hidden) { buildBack(); return true }
    return false
  }
  addEventListener('pointerdown', arm, true); addEventListener('keydown', arm, true)
  addEventListener('popstate', () => { if (!armed) return; armed = false; let ok = true; try { ok = back() } catch (e) { console.warn('nav', e); home() } if (ok) arm(); else if (launch.hidden) say('กดย้อนกลับอีกครั้งเพื่อออกจากเกม') })
  panel.addEventListener('cancel', e => { if (e.target !== panel) return; e.preventDefault(); back() })
  // เบราว์เซอร์ปิดกล่องเอง: อย่างน้อยต้องเห็นเมือง ไม่ใช่จอว่าง
  panel.addEventListener('close', () => setTimeout(() => { if (!panel.open && world.hidden && city.hidden && !window.Garden?.open && document.getElementById('questLayer').hidden && document.getElementById('gallery').hidden) { city.hidden = mini.hidden = false } }, 60))
  return { back, say }
})()
window.Nav = Nav
