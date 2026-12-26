// ขนาดปุ่มสัมผัส 4 ระดับ ผู้เล่นเลือกเองในเมนู · จำไว้ในเครื่อง (hf-garden-btn) · ใช้ทุกโหมดของสวน
;(() => {
  const E = document.documentElement, $ = s => document.querySelector(s), pad = $('#jy') || $('#pad'), adv = !$('#jy')
  if (!pad) return
  // ปุ่มเปลี่ยนภาษาในเมนู
  const lang = () => { const d = document.createElement('div'); d.className = 'bzr lng'; d.innerHTML = `<span>ภาษา</span><button type="button" translate="no">${I18N.LANGS[I18N.lang]}</button>`; d.lastChild.onclick = e => { e.stopPropagation(); I18N.choose() }; return d }
  const touch = () => adv ? E.classList.contains('touch') : !matchMedia('(hover:hover) and (pointer:fine)').matches
  const KEY = 'hf-garden-btn', NAME = ['เล็ก', 'กลาง', 'ใหญ่', 'ใหญ่มาก'], K = [1, 1.2, 1.35, 1.5]
  let lv = 3; try { const v = +localStorage.getItem(KEY); if (v >= 1 && v <= 4) lv = v | 0 } catch {}
  const st = document.createElement('style')
  // โหมดร่วมทีม PvP แมพ: ขยายหน่วย --u เฉพาะปุ่ม ตำแหน่งจึงขยายจากมุมจอตามไปด้วย
  st.textContent = `html{--uu:var(--u)}@media not all and (hover:hover) and (pointer:fine){#hud .ab,#hud #jy{--u:calc(var(--uu)*var(--bz,1))}}
html.touch #act{transform:scale(var(--bs,1))!important;transform-origin:100% 100%}html.touch #pad{transform:scale(var(--ps,1));transform-origin:0 100%}
.bzr{display:flex;align-items:center;gap:6px;width:100%;box-sizing:border-box}.bzr>span{flex:none;font-weight:600}.bzr button{flex:1 1 auto;min-width:0;min-height:var(--bh,44px);padding:0 4px;border:2px solid #7d6bb0;border-radius:10px;background:#1a1238;color:#fff6e0;font:600 var(--bf,15px)/1.1 Mitr,sans-serif;white-space:nowrap;cursor:pointer}.bzr button[aria-pressed=true]{border-color:#ffe27a;background:#4a3a96;color:#ffe27a}`
  // เมนูหยุดพัก: จอเตี้ยเลื่อนดูได้ และบนจอสัมผัสไม่ต้องบอกปุ่มคีย์บอร์ด
  if (!adv) st.textContent += `#mn{overflow-y:auto}#mn>div{margin:auto}@media(max-height:480px){#mn>div{gap:calc(11*var(--u));padding-top:calc(44*var(--u));padding-bottom:calc(44*var(--u))}#mn .bt{height:calc(92*var(--u))}#mn h2{margin:0}}@media not all and (hover:hover) and (pointer:fine){#mn>div>p{display:none}}`
  document.head.append(st)
  // แถบ HP กลางจอ: ย่อและเลื่อนให้อยู่ระหว่างจอยกับปุ่มเสมอ
  function fit() {
    const el = adv ? $('#mid') : $('#hp'); if (!el) return
    el.style.scale = el.style.translate = ''; if (!touch()) return
    const box = [...document.querySelectorAll(adv ? '#act button' : '#hud .ab')].map(e => e.getBoundingClientRect()).filter(r => r.width), j = pad.getBoundingClientRect(); let r = el.getBoundingClientRect(); if (!box.length || !j.width || !r.width) return
    const near = box.filter(b => b.bottom > r.top - 4 && b.top < r.bottom + 4), a = j.bottom > r.top && j.top < r.bottom ? j.right + 8 : 8, b = Math.min(innerWidth - 8, ...near.map(q => q.left - 8)); if (r.left >= a && r.right <= b) return
    const bot = r.bottom; if (r.width > b - a) el.style.scale = Math.max(.5, (b - a) / r.width); r = el.getBoundingClientRect()
    el.style.translate = `${(a + b) / 2 - (r.left + r.right) / 2}px ${bot - r.bottom}px`
  }
  function apply() {
    E.style.setProperty('--bz', K[lv - 1])
    if (adv) { const s = Math.min(1.1, Math.max(.74, .78 * innerHeight / 390)); E.style.setProperty('--bs', s * K[lv - 1]); E.style.setProperty('--ps', s * K[lv - 1] * 157 / (pad.offsetWidth || 157)) }
    document.querySelectorAll('.bzr button').forEach((b, i) => b.setAttribute('aria-pressed', i % 4 === lv - 1)); fit()
  }
  function row() {
    const d = document.createElement('div'); d.className = 'bzr'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'ขนาดปุ่มควบคุม')
    d.innerHTML = '<span>ขนาดปุ่ม</span>' + NAME.map((n, i) => `<button type="button" aria-pressed="${i === lv - 1}">${n}</button>`).join('')
    d.querySelectorAll('button').forEach((b, i) => b.onclick = e => { e.stopPropagation(); lv = i + 1; try { localStorage.setItem(KEY, lv) } catch {} apply() }); return d
  }
  if (!adv) { const p = $('#mn .pan'), m = $('#m5'); if (p) { const g = lang(); g.style.cssText = 'font-size:calc(33*var(--u));--bf:calc(33*var(--u));--bh:calc(76*var(--u))'; m.before(g) } if (p && touch()) { const d = row(); d.style.cssText = 'font-size:calc(33*var(--u));--bf:calc(33*var(--u));--bh:calc(96*var(--u))'; m.before(d) } }
  window.BTNSIZE = { row, lang, touch, apply }
  let q = 0; const later = () => { cancelAnimationFrame(q); q = requestAnimationFrame(apply) }
  addEventListener('resize', later); apply()
  // ปุ่มโผล่ตอนเริ่มเล่น จึงจัดแถบ HP อีกครั้ง
  new MutationObserver(later).observe($('#hud') || document.body, { attributes: true, attributeFilter: ['hidden'] }); if (adv) { new MutationObserver(later).observe(E, { attributes: true, attributeFilter: ['class'] }); $('#play')?.addEventListener('click', () => setTimeout(later, 60)) }
})()
