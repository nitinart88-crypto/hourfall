// หน้าโหลด: ภาพสุ่ม 1 ใน 3 (assets/loading/) + คำแนะนำ + หลอดโหลดตามไฟล์ที่โหลดเสร็จจริง
// Loading.run(งาน[], {min, delay, max, scope}) → Promise<true ถ้าจบเอง, false ถ้าถูกยกเลิก> · max = รอนานสุดกี่ ms แล้วไปต่อเลย · scope ใช้กับ Loading.cancel(scope)
// กดออกจากหน้าระหว่างโหลด งานของหน้านั้นต้องถูกยกเลิก (js/scene.js, js/nav.js) ไม่อย่างนั้นหน้าโหลดจะค้างทับหน้าใหม่
// เดิม · งาน = Promise หรือ path ของภาพ · ใช้ตอนกดเข้าเกม และตอนเข้าศึกที่ต้องรอโหลดโมเดล (เกิน delay ms)
// วางตัวเองในกล่อง <dialog> ที่เปิดอยู่บนสุด (หน้าต่างแบบ modal บังของนอกกล่อง)
const Loading = (() => {
  const ART = [['kiran', '72% 30%'], ['market', '50% 45%'], ['nima', '30% 55%']]
  // ภาพจิ๋วเบลอ ใช้รองระหว่างภาพจริงยังโหลดไม่เสร็จ (ไม่ให้เห็นจอดำ)
  const TINY = {'kiran':'UklGRnABAABXRUJQVlA4IGQBAADwBwCdASooABcAPrVMnkunJCKhqqoA4BaJaACD5Imo/7dU/oHgCfBHVrgJUD3JjzCY61V/67btF/cTckXrY0Ie/EEo1H/69cgA/uyBbEa9ZoVh10wkcOqvkj1s0mkbObptXEqVC6iY03XMbRjg+CX7cRApX8/AnEsQrNk1YF17+6Vy/xc3NJoxNLcx/MuwQV/gULykY3foOrWTRSSY07YKLGZg7uOVN/SUZLelzRrv6GCkpWF8Mh3PGnLp48vywmpiFWj9850xn8nj9jxtFcohXqd23sgD4CqsLVCeudEQ9CIdXXiKsL4ILeS5JQfqeRq2z7esktsxhXwlO37umSi80RUqQL9UkwMU8istwQ4y3aoRi3le9oiOAu8IfEdTWxhWYCTEmaNZwMRToAmBeQOMLtDDg2CuPMG+VsykXhx1LCr6gdtDIN5YqpkOROzr5p+1lnvhgjNNj+FnEScTg73q1fLAAA==','market':'UklGRqYBAABXRUJQVlA4IJoBAABQCQCdASooABcAPrVOoEwnJCMiKqgA4BaJbACdM4T/ryc8BtvPEz9bfTAN57X4K3dAB7oiRdllccSy77wxFWJ6StQRGuz821kyqvgpV/tDzV8q0AD2noKWb6iAQ+INKpEFlF12TP2y31tKm25Y5XAjaLStrGzfM1mQ56uyHvrVic+V+gAM15d0H25OtrUwwk3Hg50miwKICuiAassvYCqWtyZY9s/PZrH3JT5trH6Epn5pQi/TRTAlyouVjoqUUVLMYZUsgm5G9xoD3eXQkdFD7ZDVCydxKQRmo6J3NegmI7wM+uKwl/icmi+gTx3yAz3bMOQqu3kqOwj29txQ3gul8EkdDxMY7o4IKGrSGBg6Yjsb3WDhclySOj31W9YcuzvOXWvEg5iwqyeb/4YTHbTO+E6mm6cMW4ePSjw/Pf6CumGKHXIrpZ/OoTgInMyU+rxJ98Kdrm3NwAJ44d3pGfOtTtFfwf+Nu88vj4RpmMZqAy+/UQqJGCP7dbEztYJQCpZ9kzqY0CcwCODpgXJnM1jmEwHWZQF04GAAAA==','nima':'UklGRloBAABXRUJQVlA4IE4BAABwBwCdASooABcAPrVMnkunJCKhqqoA4BaJbACxHzQ/+8AgwJUD3kktyyvb9gB+2FgueFk1/2/d7nZo/a3wjgHSKIpmxgD+S/U8qVuUdDRZzb711WHAn5tEiv7pAFGInz0B53wbOVUESwY0vQWm3YrD07rRA2Ot7bGM0RikXyQW0Dmgk8RWo+zAQFKhUvqs9F+5l8JG5l7R+O5f00hNLr2uN2w0p7uR7KGZRLG7rbTlsGPZ0LwEZ+4hly5cgCc1G1t1k1n2qEWTi/1B7R/BAmePPlHYzbLAnaiHzSOh944B4U2oa76/nbcarOZBUqxw3sDCx0xUi9QvZPJQblXjQp1imcSvif6NcyfSUtt9LG+Zpuf42rMewJDKeSvZ2GJg29RAE+Hj99WXIccwRPtnTlO2786Rg1diWcofWQRsqP2Mt+abU/yEAHKauUOMgAAA'}
  const TIPS = [
    'แถวหน้าโดนศัตรูตีก่อน วางตัวที่ทนที่สุดไว้ข้างหน้า',
    'ตีถูกธาตุ ดาเมจ +20% · แตะรูปศัตรูบนแผนที่เพื่อดูธาตุ',
    'อาวุธกรอบทองคือของบริสุทธิ์ มีแต่ค่าบวก ไม่มีค่าติดลบ',
    'ดรอปอาวุธหรือเกราะครบ 30 ชิ้น ชิ้นที่ 30 เป็นของบริสุทธิ์แน่นอน',
    'หินชำระลบค่าสีแดงออกได้ 1 ค่า ได้จากบอส 1-10 1-20 1-30',
    'SP คืนได้ตลอด ลองเซ็ตสกิลได้โดยไม่เสียอะไร',
    'ม่านหยุดเวลาของ Kiran ตีศัตรูทุกตัวพร้อมกัน',
    'เข้าเกมวันไหนก็รับรางวัลรายวันได้ ไม่ต้องเข้าติดกัน',
    'ฉากเนื้อเรื่องดูซ้ำได้จากปุ่มหนังสือบนแผนที่',
    'ลืมวิธีเล่นเรื่องไหน เปิดสมุดบทสอนได้ที่ปุ่มตั้งค่า',
    'ฮีโร่ซ้ำจากหออัญเชิญไม่เสียเปล่า เก็บไว้อัปดาว',
  ]
  const el = document.createElement('div'); el.id = 'hfLoad'; el.hidden = true; el.setAttribute('role', 'status')
  el.innerHTML = '<i class=lBg></i><div class=lLow><div class=lTip><b>เคล็ดลับ</b><span></span></div><div class=lRow><i class=lClock aria-hidden=true></i><div class=lBar><i></i></div><em>0%</em></div><small class=lWhat></small></div><button class=lExit hidden>‹ ย้อนกลับ</button>'
  document.body.append(el)
  const exit = el.querySelector('.lExit'); let exitAt = 0 // เน็ตช้าเกิน 3 วิ: มีปุ่มออก ไม่ต้องติดอยู่หน้าโหลด
  exit.onclick = () => { exit.hidden = true; window.Nav?.back(); cancel('page', 'battle', 'garden') }
  const bar = el.querySelector('.lBar i'), pct = el.querySelector('em'), tip = el.querySelector('.lTip span'), what = el.querySelector('.lWhat')
  let art = Math.floor(Math.random() * ART.length), tipAt = Math.floor(Math.random() * TIPS.length), shown = 0, want = 0, timer = 0, gen = 0
  const runs = new Set(), busy = () => [...runs].some(q => q.opened)
  const img = src => new Promise(ok => { const i = new Image(); i.fetchPriority = 'high'; i.onload = () => (i.decode ? i.decode() : Promise.resolve()).catch(() => {}).then(ok); i.onerror = ok; i.src = src })
  const home = () => { const d = [...document.querySelectorAll('dialog[open]')].pop() || document.body; if (el.parentNode !== d) d.append(el) }
  function nextTip() { tipAt = (tipAt + 1) % TIPS.length; tip.textContent = TIPS[tipAt] }
  function open(label) {
    gen++; exit.hidden = true; exitAt = performance.now() + 3000
    const [k, pos] = ART[art = (art + 1) % ART.length]
    el.querySelector('.lBg').style.cssText = `background-image:url(assets/loading/${k}.webp?v=1),url(data:image/webp;base64,${TINY[k]});background-position:${pos}`
    what.textContent = label || ''; shown = want = 0; draw(); nextTip(); home(); el.hidden = false; el.classList.remove('out')
    clearInterval(timer); timer = setInterval(() => { home(); if (exit.hidden && performance.now() > exitAt && [...runs].some(q => q.opened && q.scope && q.scope !== 'boot')) exit.hidden = false; if (Math.random() < .06) nextTip() }, 200)
  }
  function draw() { bar.style.width = shown + '%'; pct.textContent = Math.round(shown) + '%' }
  ;(function tick() { if (!el.hidden && shown < want) { shown = Math.min(want, shown + Math.max(.6, (want - shown) * .12)); draw() } requestAnimationFrame(tick) })()
  function close(fast) { want = 100; const g = ++gen; setTimeout(() => { if (g !== gen) return; el.classList.add('out'); setTimeout(() => { if (g === gen) { el.hidden = true; clearInterval(timer) } }, fast ? 160 : 380) }, fast ? 0 : 260) }
  async function run(list, { min = 900, delay = 0, max = 15000, label = '', scope = '' } = {}) {
    const tasks = list.filter(Boolean).map(t => typeof t === 'string' ? img(t) : Promise.resolve(t).catch(() => {}))
    let done = 0, t0 = performance.now(), stop
    const stopped = new Promise(ok => { stop = ok }), q = { scope, opened: false, dead: false, cancel() { q.dead = true; stop() } }; runs.add(q)
    const go = () => { if (q.opened || q.dead) return; q.opened = true; open(label); t0 = performance.now() }
    const late = delay ? setTimeout(go, delay) : (go(), 0), cap = setTimeout(stop, max)
    tasks.forEach(t => t.then(() => { done++; if (q.opened && !q.dead) want = Math.max(want, 8 + 84 * done / tasks.length) }))
    await Promise.race([Promise.all(tasks), stopped]); clearTimeout(late); clearTimeout(cap)
    if (q.opened && !q.dead) { const left = min - (performance.now() - t0); if (left > 0) { want = 92; await Promise.race([new Promise(r => setTimeout(r, left)), new Promise(r => { const c = q.cancel; q.cancel = () => { c(); r() } })]) } }
    runs.delete(q); if (q.opened && !busy()) close(q.dead)
    return !q.dead
  }
  // ยกเลิกงานโหลดของหน้าที่ออกไปแล้ว
  const cancel = (...scopes) => { for (const q of [...runs]) if (scopes.includes(q.scope)) q.cancel() }
  // ตอนกดเข้าเกม: ภาพหน้าแรกที่จะเห็น เสียง ฟอนต์ และรูปไอเทม (ผู้เล่นใหม่โหลดฉาก 1-1 ด้วย)
  const chMap = () => { let c = 1; try { c = Math.min(window.CH3 ? 6 : 2, Math.floor(H.st().clear[0] / 30) + 1) } catch {} return ['', 'assets/story/map.webp?v=3', 'assets/story/map2.webp?v=9', ...[3, 4, 5, 6].map(k => `assets/story/map${k}.webp?v=2`)][c] }
  function boot() {
    let fresh = false; try { fresh = H.needsStarter() } catch {}
    return run([itemArt.load(), window.SFX?.loading, document.fonts?.ready, 'assets/bg/city-lobby-wide.webp?v=1', window.I18N && I18N.lang !== 'th' ? 'assets/bg/city-lobby-ui-' + I18N.lang + '.webp?v=2' : 'assets/bg/city-lobby-ui.webp?v=6', 'assets/monsters/cards.webp',
      ...(fresh ? [] : [I18N.lang === 'th' ? 'assets/ui/hub.webp?v=4' : `assets/ui/hub-${I18N.lang}.webp`]),
      ...(fresh ? ['assets/vn/s01.webp', 'assets/vn/K.webp', 'assets/vn/ui-dialogue.webp', 'assets/vn/ui-act.webp'] : [I18N.lang === 'th' ? chMap() : chMap().replace(/\.webp.*/, `-${I18N.lang}.webp`)])], { min: 1800, max: 12000, scope: 'boot', label: fresh ? 'กำลังเปิดบทที่ 1 · วินาทีที่หายไป' : 'กำลังเข้าสู่นครเหนือเมฆ' })
  }
  // สะพานนิรันดร์: ทุกครั้งที่ผู้เล่นกดเข้า ขึ้นหน้าโหลดอย่างน้อย 1 วิ (ไประลอกต่อเองไม่ต้อง)
  { const was = window.runBridge; if (was) { window.runBridge = (...a) => { if (window.runBridge.auto || was.auto) return was(...a); return run([lateImg.all(), SM.need(H.bridgeTeam()), 'assets/bg/battle-bridge.webp'], { min: 1000, max: 8000, scope: 'page', label: 'กำลังไปสะพานนิรันดร์…' }).then(ok => ok && was(...a)) } } }
  // โหลดภาพหน้าโหลดไว้ตั้งแต่หน้าล็อกอิน
  setTimeout(() => ART.forEach(([k]) => img(`assets/loading/${k}.webp?v=1`)), 1200)
  return { run, boot, img, cancel, busy: scope => [...runs].some(q => q.scope === scope), get open() { return !el.hidden } }
})()
window.Loading = Loading
