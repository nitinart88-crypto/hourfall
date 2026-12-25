// กันหน้าจอซูมบนมือถือตอนแตะรัวหรือใช้สองนิ้ว · ยังเลื่อนหน้าและพิมพ์ในช่องข้อความได้ตามปกติ · โหลดใน <head>
(() => {
  const m = document.querySelector('meta[name=viewport]')
  if (m) m.content = 'width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1,user-scalable=no' + (/viewport-fit=cover/.test(m.content) ? ',viewport-fit=cover' : '')
  const s = document.createElement('style')
  s.textContent = ':where(*){touch-action:pan-x pan-y}:where(html){-webkit-text-size-adjust:100%;text-size-adjust:100%}'
  document.head.prepend(s)
  // iPhone / iPad ไม่ทำตาม viewport เสมอ จึงต้องกันเอง
  if (!('ongesturestart' in window)) return
  const no = e => { if (e.cancelable) e.preventDefault() }, o = { passive: false, capture: true }
  for (const k of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(k, no, o)
  document.addEventListener('touchmove', e => { if (e.touches.length > 1) no(e) }, o)
  document.addEventListener('dblclick', no, o)
  let last = 0; const at = new Map
  document.addEventListener('touchstart', e => { for (const t of e.changedTouches) at.set(t.identifier, [t.clientX, t.clientY]) }, { passive: true, capture: true })
  document.addEventListener('touchcancel', e => { for (const t of e.changedTouches) at.delete(t.identifier) }, { passive: true, capture: true })
  document.addEventListener('touchend', e => {
    const t = e.changedTouches[0], p = at.get(t.identifier), quick = e.timeStamp - last < 400; last = e.timeStamp
    for (const c of e.changedTouches) at.delete(c.identifier)
    if (!quick || !e.cancelable || e.target.closest?.('input,textarea,select,[contenteditable]')) return
    e.preventDefault()
    // การกันซูมทำให้ click หาย จึงส่ง click แทน ปุ่มที่กดรัวยังทำงานครบทุกครั้ง
    if (p && Math.hypot(t.clientX - p[0], t.clientY - p[1]) < 12) e.target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, detail: 1, clientX: t.clientX, clientY: t.clientY }))
  }, { passive: false })
})()
