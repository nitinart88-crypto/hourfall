// ตั้งปุ่มเอง: คีย์บอร์ด (ทุกโหมดของสวน) + ลากย้ายปุ่มบนจอสัมผัส · จำในเครื่อง hf-keys / hf-pad
// วิธีทำงาน: แปลงปุ่มที่ผู้เล่นตั้งให้เป็นปุ่มเดิมของเกมก่อนถึงโค้ดเกม จึงต้องโหลดเป็นไฟล์แรกของหน้า · data-ui = หน้าหลัก เปิดหน้าตั้งค่าได้อย่างเดียว
;(() => {
  const me = document.currentScript, UI = me?.hasAttribute('data-ui'), KEY = 'hf-keys', PAD = 'hf-pad'
  const A = [['การเดิน', [['l', 'เดินซ้าย', 'ArrowLeft'], ['r', 'เดินขวา', 'ArrowRight'], ['u', 'ขึ้น · เข้าประตู', 'ArrowUp'], ['d', 'ลง · ลงจากแท่น', 'ArrowDown'], ['j', 'กระโดด', 'Space'], ['x', 'สไลด์', 'KeyX']]],
    ['ต่อสู้', [['a', 'โจมตี', 'KeyZ'], ['s1', 'สกิล 1', 'KeyA'], ['s2', 'สกิล 2', 'KeyS'], ['s3', 'สกิล 3', 'KeyD'], ['s4', 'สกิล 4 · ออโต้', 'KeyF'], ['q', 'ยาฟื้นพลัง', 'KeyQ'], ['e', 'ยาชุดที่ 2', 'KeyE']]],
    ['หน้าต่าง', [['c', 'ตัวละคร', 'KeyC'], ['i', 'กระเป๋า', 'KeyI'], ['k', 'หน้าสกิล', 'KeyK'], ['p', 'ปาร์ตี้', 'KeyP'], ['b', 'ปีก', 'KeyB'], ['m', 'แผนที่', 'KeyM'], ['o', 'การ์ด', 'KeyJ'], ['t', 'แชต', 'Enter']]]]
  const L = A.flatMap(g => g[1]), DEF = Object.fromEntries(L.map(x => [x[0], x[2]])), PRE = [['ลูกศร', {}], ['WASD', { l: 'KeyA', r: 'KeyD', u: 'KeyW', d: 'KeyS', a: 'KeyJ', x: 'KeyK', s1: 'KeyU', s2: 'KeyI', s3: 'KeyO', s4: 'KeyL', i: 'KeyB', k: 'KeyN', b: 'KeyV', o: 'KeyH' }], ['มือเดียวซ้าย', { l: 'KeyA', r: 'KeyD', u: 'KeyW', d: 'KeyS', a: 'KeyF', x: 'ShiftLeft', s1: 'KeyQ', s2: 'KeyE', s3: 'KeyR', s4: 'KeyT', q: 'KeyG', e: 'KeyH', k: 'KeyN', b: 'KeyV' }]]
  const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v && typeof v === 'object' ? v : d } catch { return d } }, write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch { return false } }
  let K, IN, SW
  const NAMES = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: 'Space', Enter: 'Enter', ShiftLeft: 'L Shift', ShiftRight: 'R Shift', Tab: 'Tab', CapsLock: 'Caps', Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backspace: 'Bksp' }
  const nm = c => NAMES[c] || c.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Num ')
  const OK = c => !!c && (/^(Key[A-Z]|Digit\d|Numpad\w+|Arrow\w+)$/.test(c) || c in NAMES)
  const same = o => L.every(x => K[x[0]] === ({ ...DEF, ...o })[x[0]])
  function load(o) {
    K = { ...DEF }; if (o) for (const x of L) if (OK(o[x[0]])) K[x[0]] = o[x[0]]
    if (new Set(Object.values(K)).size < L.length) K = { ...DEF } // ข้อมูลเสียหรือปุ่มซ้ำ: กลับค่าเริ่มต้น
    IN = {}; SW = new Set; for (const x of L) if (K[x[0]] !== x[2]) IN[K[x[0]]] = x[2]
    for (const x of L) if (!Object.values(K).includes(x[2])) SW.add(x[2]) // ปุ่มเดิมที่ถูกย้ายออกแล้ว
  }
  load(read(KEY, null))
  const typing = e => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || '') || e.target?.isContentEditable
  const mine = new WeakSet, down = new Map
  let box = null, wait = null, edit = null
  function on(e) {
    if (mine.has(e)) return
    if (box) { cap(e); return }
    if (UI || typing(e)) return
    // ปล่อยปุ่ม: ส่งตามตอนที่กด แม้ระหว่างนั้นจะเปลี่ยนการตั้งค่า จะได้ไม่เดินค้าง
    let to = e.type === 'keyup' && down.get(e.code) || (e.ctrlKey || e.metaKey || e.altKey ? null : IN[e.code]); if (e.type === 'keyup') down.delete(e.code)
    if (!to) { if (SW.has(e.code) && e.type === 'keydown' && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.code === 'Enter' && e.target?.tagName === 'BUTTON')) { e.stopImmediatePropagation(); e.preventDefault() } return }
    if (e.type === 'keydown') down.set(e.code, to)
    e.stopImmediatePropagation(); e.preventDefault()
    const n = new KeyboardEvent(e.type, { code: to, key: to === 'Space' ? ' ' : /^Key/.test(to) ? to.slice(3).toLowerCase() : to, repeat: e.repeat, bubbles: true, cancelable: true, composed: true }); mine.add(n); (e.target?.dispatchEvent ? e.target : document.body).dispatchEvent(n)
  }
  addEventListener('keydown', on, true); addEventListener('keyup', on, true); addEventListener('blur', () => down.clear())
  // ---- ป้ายปุ่มบนจอ ----
  const SHOW = { Z: 'KeyZ', X: 'KeyX', A: 'KeyA', S: 'KeyS', D: 'KeyD', F: 'KeyF', Q: 'KeyQ', E: 'KeyE', C: 'KeyC', I: 'KeyI', K: 'KeyK', P: 'KeyP', B: 'KeyB', M: 'KeyM', J: 'KeyJ', Space: 'Space', Enter: 'Enter', '←': 'ArrowLeft', '→': 'ArrowRight', '↑': 'ArrowUp', '↓': 'ArrowDown' }, byDef = c => nm(K[L.find(x => x[2] === c)?.[0]] || c)
  function label() {
    document.querySelectorAll('kbd').forEach(b => { const c = b.dataset.k || SHOW[b.textContent.trim()]; if (!c) return; b.dataset.k = c; const t = byDef(c); if (b.textContent !== t) { b.textContent = t; b.setAttribute('translate', 'no') } })
    const c = same({}); for (const [s, f] of [['#kh', () => `<span>เดิน</span> ${nm(K.l)} ${nm(K.r)} · <span>กระโดด</span> ${nm(K.j)} · <span>โจมตี</span> ${nm(K.a)} · <span>สไลด์</span> ${nm(K.x)}<br><span>สกิล</span> ${nm(K.s1)} ${nm(K.s2)} ${nm(K.s3)} · <span>ลงจากแท่น</span> ${nm(K.d)} + ${nm(K.j)}`]]) { const e = document.querySelector(s); if (!e) continue; if (e.dataset.o === undefined) { if (c) continue; e.dataset.o = e.innerHTML } e.innerHTML = c ? e.dataset.o : f() }
    const h = document.querySelector('#hint'); if (h && !c) h.hidden = true
  }
  // ---- ย้ายปุ่มบนจอ: เก็บระยะเลื่อนเป็นสัดส่วนของความสูงจอ แยกตามโหมด ----
  const mode = /adventure/.test(location.pathname) ? 'adv' : /pvp/.test(location.pathname) ? 'pvp' : 'map', SEL = mode === 'adv' ? '#pad,#act button,#pots button' : '#jy,#hud .ab'
  const touch = () => mode === 'adv' ? document.documentElement.classList.contains('touch') : !matchMedia('(hover:hover) and (pointer:fine)').matches
  let P = read(PAD, {})[mode] || {}
  const pid = e => e.id || e.className.replace(/\W+/g, '_') + [...e.parentNode.children].indexOf(e), els = () => [...document.querySelectorAll(SEL)].filter(e => e.getClientRects().length)
  function place() {
    for (const e of document.querySelectorAll(SEL)) {
      const p = P[pid(e)]; if (!p || !touch()) { if (e.dataset.mv) { e.style.translate = ''; delete e.dataset.mv } continue }
      e.dataset.mv = 1; e.style.translate = 'none'; const r = e.getBoundingClientRect(); if (!r.width) continue
      const s = r.width / e.offsetWidth || 1; let x = p[0] * innerHeight, y = p[1] * innerHeight // กันหลุดจอ
      x = Math.min(innerWidth - r.right - 2, Math.max(2 - r.left, x)); y = Math.min(innerHeight - r.bottom - 2, Math.max(2 - r.top, y)); e.style.translate = `${x / s}px ${y / s}px`
    }
  }
  function arrange(done) {
    const o = document.createElement('div'), old = structuredClone(P); o.id = 'kyE'; o.innerHTML = '<div class="tb"><b>ลากปุ่มไปไว้ตรงที่ถนัด</b><button data-r>คืนตำแหน่งเดิม</button><button data-x>ยกเลิก</button><button data-ok class="kyok">บันทึก</button></div>'; document.body.append(o); document.documentElement.classList.add('kyE'); edit = o
    const draw = () => { o.querySelectorAll('i').forEach(i => i.remove()); for (const e of els()) { const r = e.getBoundingClientRect(), i = document.createElement('i'); i.style.cssText = `left:${r.left - 3}px;top:${r.top - 3}px;width:${r.width + 6}px;height:${r.height + 6}px`; o.append(i) } }
    let g = null
    o.onpointerdown = e => { if (e.target.closest('button')) return; e.preventDefault(); let b = null, bd = 1e9; for (const q of els()) { const r = q.getBoundingClientRect(), d = Math.hypot(e.clientX - (r.left + r.right) / 2, e.clientY - (r.top + r.bottom) / 2) / r.width; if (d < .62 && d < bd) { bd = d; b = q } } if (!b) return; const p = P[pid(b)] || [0, 0]; g = { b, id: e.pointerId, x: e.clientX, y: e.clientY, p: [...p] }; try { o.setPointerCapture(e.pointerId) } catch {} }
    o.onpointermove = e => { if (!g || e.pointerId !== g.id) return; P[pid(g.b)] = [g.p[0] + (e.clientX - g.x) / innerHeight, g.p[1] + (e.clientY - g.y) / innerHeight]; place(); draw() }
    // เก็บตำแหน่งที่อยู่จริงหลังกันหลุดจอ
    o.onpointerup = o.onpointercancel = () => { if (!g) return; const e = g.b, r = e.getBoundingClientRect(), t = e.style.translate; e.style.translate = 'none'; const q = e.getBoundingClientRect(); e.style.translate = t; P[pid(e)] = [+((r.left - q.left) / innerHeight).toFixed(4), +((r.top - q.top) / innerHeight).toFixed(4)]; g = null; place(); draw() }
    const end = () => { removeEventListener('resize', draw); o.remove(); edit = null; document.documentElement.classList.remove('kyE'); done?.() }
    o.onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('r' in b.dataset) { P = {}; place(); draw() } else if ('x' in b.dataset) { P = old; place(); end() } else { const a = read(PAD, {}); a[mode] = P; if (!write(PAD, a)) alert('บันทึกไม่สำเร็จ'); end() } }
    addEventListener('resize', draw); place(); draw()
  }
  // ---- หน้าต่างตั้งปุ่ม ----
  const css = document.createElement('style'); css.textContent = `#ky{position:fixed;inset:0;z-index:2147483000;background:#0b0820d9;display:grid;place-items:center;grid-template-rows:100%;font-family:Mitr,sans-serif;color:#fff6e0;touch-action:manipulation}
#ky .w{width:min(92%,860px);max-height:92%;box-sizing:border-box;display:flex;flex-direction:column;background:linear-gradient(#2c2160,#1a1238);border:2px solid #e8b64c;border-radius:16px;box-shadow:0 14px 50px #000a,inset 0 0 0 3px #1a1238;overflow:hidden}
#ky header{display:flex;align-items:center;gap:8px;padding:9px 14px;border-bottom:1px solid #6a57a5;flex-wrap:wrap}#ky h2{margin:0;font:600 19px/1.3 Mitr,sans-serif;color:#ffe27a;flex:1 1 auto}
#ky button{font:500 14px/1.2 Mitr,sans-serif;color:#fff6e0;background:#1a1238;border:1.5px solid #7d6bb0;border-radius:9px;min-height:36px;padding:0 12px;cursor:pointer}#ky button:focus-visible{outline:3px solid #7fe0ff;outline-offset:2px}#ky .pr[aria-pressed=true]{border-color:#ffe27a;color:#ffe27a;background:#4a3a96}
#ky .b{overflow:auto;padding:8px 14px 12px;display:grid;grid-template-columns:repeat(3,1fr);gap:0 16px;overscroll-behavior:contain}#ky h3{margin:4px 0 3px;font:600 14px/1.4 Mitr,sans-serif;color:#b9e8ff}
#ky .r{display:flex;align-items:center;gap:8px;padding:3px 0;font-size:14px}#ky .r span{flex:1;min-width:0}#ky .r button{min-width:74px;min-height:34px;background:linear-gradient(#fff6e0,#e0cfa8);color:#1b1436;border-color:#1b1436;box-shadow:0 2px 0 #1b1436;font-weight:600}#ky .r button.wt{background:#ffe27a;animation:kyb .8s infinite alternate}@keyframes kyb{to{background:#ff9f6a}}@media(prefers-reduced-motion:reduce){#ky .r button.wt{animation:none}}
#ky footer{display:flex;gap:8px;align-items:center;padding:8px 14px;border-top:1px solid #6a57a5}#ky footer p{flex:1;margin:0;font-size:13px;line-height:1.35;color:#d9cff5}#ky .kyok{background:linear-gradient(#ffd66b,#e09a2c);color:#2a1a08;border-color:#ffe9a8;font-weight:600;min-width:92px}
@media(max-width:620px){#ky .b{grid-template-columns:1fr 1fr}}
#kyE{position:fixed;inset:0;z-index:2147483000;touch-action:none;background:#0b082055;font-family:Mitr,sans-serif}#kyE i{position:absolute;border:2px dashed #ffe27a;border-radius:18px;pointer-events:none;box-sizing:border-box}#kyE .tb{position:absolute;left:50%;top:8px;transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;gap:8px;align-items:center;background:#1a1238f2;border:2px solid #e8b64c;border-radius:12px;padding:8px 12px;color:#fff6e0;width:max-content;max-width:60vw;box-sizing:border-box}#kyE b{flex:1 0 100%;text-align:center;font:600 15px/1.3 Mitr,sans-serif}#kyE button{font:500 14px Mitr,sans-serif;min-height:40px;padding:0 14px;border-radius:9px;border:1.5px solid #7d6bb0;background:#2c2160;color:#fff6e0}#kyE .kyok{background:#e8b64c;color:#2a1a08;border-color:#ffe9a8}
html.kyE #mn,html.kyE dialog{opacity:0!important;pointer-events:none!important}.kyo{width:100%}`; document.head.append(css)
  const say = t => { const p = box?.querySelector('footer p'); if (p) p.textContent = t }, HELP = 'แตะช่องปุ่มแล้วกดคีย์ใหม่ · ถ้าซ้ำกับปุ่มอื่นจะสลับกันให้'
  function paint() { if (!box) return; box.querySelectorAll('.r button').forEach(b => { const w = wait === b.dataset.a; b.textContent = w ? 'กดปุ่ม…' : nm(K[b.dataset.a]); b.classList.toggle('wt', w); w ? b.removeAttribute('translate') : b.setAttribute('translate', 'no') }); box.querySelectorAll('.pr').forEach((b, i) => b.setAttribute('aria-pressed', same(PRE[i][1]))) }
  function keep(n) { load(n); if (!write(KEY, K)) say('บันทึกไม่สำเร็จ ปุ่มนี้จะใช้ได้จนกว่าจะปิดหน้า'); paint(); label() }
  function cap(e) {
    e.stopImmediatePropagation(); if (e.type !== 'keydown') return
    if (!wait) { if (e.code === 'Escape') { e.preventDefault(); close() } return } // Tab/Enter ใช้เลื่อนและกดปุ่มในหน้าต่างได้ตามปกติ
    e.preventDefault(); if (e.repeat) return; if (e.code === 'Escape') { wait = null; say(HELP); paint(); return }
    if (!OK(e.code)) { say('ปุ่มนี้ใช้ไม่ได้ ลองปุ่มอื่น'); return }
    const a = wait, o = L.find(x => x[0] !== a && K[x[0]] === e.code), n = { ...K, [a]: e.code }; if (o) n[o[0]] = K[a]; wait = null; say(o ? 'ปุ่มซ้ำ สลับกันให้แล้ว' : 'บันทึกแล้ว'); keep(n)
  }
  let back = null
  function close() { if (!box) return; box.remove(); box = null; wait = null; back?.focus?.({ preventScroll: true }) }
  function open() {
    if (box) return; back = document.activeElement; box = document.createElement('div'); box.id = 'ky'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'ตั้งค่าปุ่ม')
    box.innerHTML = `<div class="w"><header><h2>ตั้งค่าปุ่ม</h2>${PRE.map((p, i) => `<button class="pr" data-p="${i}">${p[0]}</button>`).join('')}</header><div class="b">${A.map(([h, l]) => `<div><h3>${h}</h3>${l.map(x => `<div class="r"><span>${x[1]}</span><button data-a="${x[0]}" aria-label="${x[1]}"></button></div>`).join('')}</div>`).join('')}</div><footer><p>${HELP}</p>${!UI && touch() ? '<button data-e>ย้ายปุ่มบนจอ</button>' : ''}<button class="kyok" data-c>เสร็จ</button></footer></div>`
    for (const t of ['pointerdown', 'pointerup', 'touchstart', 'mousedown']) box.addEventListener(t, e => e.stopPropagation())
    box.onclick = e => { e.stopPropagation(); if (e.target === box) return close(); const b = e.target.closest('button'); if (!b) return; if (b.dataset.a) { wait = wait === b.dataset.a ? null : b.dataset.a; say(wait ? 'กดคีย์ที่ต้องการ · Esc ยกเลิก' : HELP); paint() } else if (b.dataset.p) { wait = null; say('เปลี่ยนชุดปุ่มแล้ว'); keep(PRE[b.dataset.p][1]) } else if ('e' in b.dataset) { close(); arrange() } else close() }
    // dialog ที่เปิดแบบ modal อยู่ชั้นบนสุดเสมอ จึงต้องวางไว้ข้างใน
    ;(document.querySelector('dialog:modal') || document.body).append(box); paint(); box.querySelector('.kyok').focus({ preventScroll: true })
  }
  function btn(cls = '') { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = 'ตั้งค่าปุ่ม'; b.onclick = e => { e.stopPropagation(); open() }; return b }
  window.KEYS = { open, arrange, btn, get map() { return { ...K } }, name: nm }
  if (UI) return
  const go = () => {
    const m = document.querySelector('#mn #m5'); if (m) m.before(btn('bt s kyo'))
    if (touch() && m) { const b = btn('bt s kyo'); b.textContent = 'ย้ายปุ่มบนจอ'; b.onclick = e => { e.stopPropagation(); arrange() }; m.before(b) }
    label(); place(); let q = 0; const later = () => { cancelAnimationFrame(q); q = requestAnimationFrame(() => { place(); label() }) }
    addEventListener('resize', () => setTimeout(later, 60)); const h = document.querySelector('#hud'); if (h) new MutationObserver(later).observe(h, { attributes: true, attributeFilter: ['hidden'] }); new MutationObserver(later).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); for (const t of [300, 1200, 3000]) setTimeout(later, t)
  }
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', go) : go()
})()
