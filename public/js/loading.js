// หน้าโหลด: ภาพสุ่ม 1 ใน 3 (assets/loading/) + คำแนะนำ + หลอดโหลดตามไฟล์ที่โหลดเสร็จจริง
// Loading.run(งาน[], {min, delay}) → Promise · งาน = Promise หรือ path ของภาพ · ใช้ตอนกดเข้าเกม และตอนเข้าศึกที่ต้องรอโหลดโมเดล (เกิน delay ms)
// วางตัวเองในกล่อง <dialog> ที่เปิดอยู่บนสุด (หน้าต่างแบบ modal บังของนอกกล่อง)
const Loading = (() => {
  const ART = [['kiran', '72% 30%'], ['market', '50% 45%'], ['nima', '30% 55%']]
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
  el.innerHTML = '<i class=lBg></i><div class=lLow><div class=lTip><b>เคล็ดลับ</b><span></span></div><div class=lRow><i class=lClock aria-hidden=true></i><div class=lBar><i></i></div><em>0%</em></div><small class=lWhat></small></div>'
  document.body.append(el)
  const bar = el.querySelector('.lBar i'), pct = el.querySelector('em'), tip = el.querySelector('.lTip span'), what = el.querySelector('.lWhat')
  let art = Math.floor(Math.random() * ART.length), tipAt = Math.floor(Math.random() * TIPS.length), shown = 0, want = 0, jobs = 0, timer = 0
  const img = src => new Promise(ok => { const i = new Image(); i.onload = () => (i.decode ? i.decode() : Promise.resolve()).catch(() => {}).then(ok); i.onerror = ok; i.src = src })
  const home = () => { const d = [...document.querySelectorAll('dialog[open]')].pop() || document.body; if (el.parentNode !== d) d.append(el) }
  function nextTip() { tipAt = (tipAt + 1) % TIPS.length; tip.textContent = TIPS[tipAt] }
  function open(label) {
    const [k, pos] = ART[art = (art + 1) % ART.length]
    el.querySelector('.lBg').style.cssText = `background-image:url(assets/loading/${k}.webp?v=1);background-position:${pos}`
    what.textContent = label || ''; shown = want = 0; draw(); nextTip(); home(); el.hidden = false; el.classList.remove('out')
    clearInterval(timer); timer = setInterval(() => { home(); if (Math.random() < .06) nextTip() }, 200)
  }
  function draw() { bar.style.width = shown + '%'; pct.textContent = Math.round(shown) + '%' }
  ;(function tick() { if (!el.hidden && shown < want) { shown = Math.min(want, shown + Math.max(.6, (want - shown) * .12)); draw() } requestAnimationFrame(tick) })()
  function close() { want = 100; setTimeout(() => { el.classList.add('out'); setTimeout(() => { if (!jobs) { el.hidden = true; clearInterval(timer) } }, 380) }, 260) }
  async function run(list, { min = 900, delay = 0, label = '' } = {}) {
    const tasks = list.filter(Boolean).map(t => typeof t === 'string' ? img(t) : Promise.resolve(t).catch(() => {}))
    let done = 0, opened = false, t0 = performance.now(); jobs++
    const go = () => { if (opened) return; opened = true; open(label); t0 = performance.now() }
    const late = delay ? setTimeout(go, delay) : (go(), 0)
    tasks.forEach(t => t.then(() => { done++; if (opened) want = Math.max(want, 8 + 84 * done / tasks.length) }))
    await Promise.all(tasks); clearTimeout(late); jobs--
    if (!opened) return
    const left = min - (performance.now() - t0); if (left > 0) { want = 92; await new Promise(r => setTimeout(r, left)) }
    if (!jobs) close()
  }
  // ตอนกดเข้าเกม: ภาพหน้าแรกที่จะเห็น เสียง ฟอนต์ และรูปไอเทม (ผู้เล่นใหม่โหลดฉาก 1-1 ด้วย)
  function boot() {
    let fresh = false; try { fresh = H.needsStarter() } catch {}
    return run([itemArt.load(), window.SFX?.loading, document.fonts?.ready, 'assets/bg/city-lobby-wide.webp?v=1', 'assets/bg/city-lobby-ui.webp?v=4', 'assets/monsters/cards.webp',
      ...(fresh ? ['assets/vn/s01.webp', 'assets/vn/K.webp', 'assets/vn/ui-dialogue.webp', 'assets/vn/ui-act.webp'] : ['assets/story/map.webp?v=3'])], { min: 1800, label: fresh ? 'กำลังเปิดบทที่ 1 · วินาทีที่หายไป' : 'กำลังเข้าสู่นครเหนือเมฆ' })
  }
  // สะพานนิรันดร์: ทุกครั้งที่ผู้เล่นกดเข้า ขึ้นหน้าโหลดอย่างน้อย 1 วิ (ไประลอกต่อเองไม่ต้อง)
  { const was = window.runBridge; if (was) { window.runBridge = (...a) => { if (window.runBridge.auto || was.auto) return was(...a); return run([lateImg.all(), 'assets/bg/battle-bridge.webp'], { min: 1000, label: 'กำลังไปสะพานนิรันดร์…' }).then(() => was(...a)) } } }
  return { run, boot, img, get open() { return !el.hidden } }
})()
window.Loading = Loading
