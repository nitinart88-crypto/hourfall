// บอกเกมหลักว่าผ่านด่านหรือจบแมตช์ เพื่อรับกลีบเวลาและแก่นเวลา (js/garden.js → js/gem.js) · เปิดหน้านี้เดี่ยว ๆ จะไม่มีรางวัล
window.gardenWin = (mode, what) => { if (parent !== window) parent.postMessage({ t: 'garden:win', mode, what }, location.origin) }
{
  const el = document.createElement('div'); el.id = 'petGot'; el.hidden = true; el.setAttribute('role', 'status')
  const st = document.createElement('style'); st.textContent = '#petGot{position:fixed;left:50%;top:calc(22% + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:70;padding:7px 20px;border-radius:99px;border:2px solid #ffc6de;background:#2a1650f0;color:#fff;font:500 clamp(14px,2.1vh,22px)/1.4 Mitr,sans-serif;text-align:center;pointer-events:none;animation:petIn .35s}#petGot[hidden]{display:none}#petGot b{color:#ffb3d2}html.isPvp #petGot{left:auto;right:max(1.5%,env(safe-area-inset-right));top:calc(2% + env(safe-area-inset-top,0px));transform:none;animation:none}@keyframes petIn{from{opacity:0;transform:translate(-50%,14px)}}@media(prefers-reduced-motion:reduce){#petGot{animation:none}}'
  if (/pvp/.test(location.pathname)) document.documentElement.classList.add('isPvp'); document.head.append(st); document.body.append(el); let q = 0
  addEventListener('message', e => {
    if (e.source !== parent || e.origin !== location.origin || e.data?.t !== 'garden:got') return
    const d = e.data, got = [d.p ? 'กลีบเวลา +' + (d.p | 0) : '', d.c ? 'แก่นเวลา +' + (d.c | 0) : ''].filter(Boolean).join(' · ')
    el.textContent = got ? `${got} · วันนี้ ${d.today | 0}/${d.cap | 0}` : 'วันนี้รับกลีบเวลาครบแล้ว'; el.hidden = false; clearTimeout(q); q = setTimeout(() => el.hidden = true, 3600)
  })
}
