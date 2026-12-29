// ภาษาของเกม: ไทย (ต้นฉบับ) เกาหลี จีนตัวย่อ
// โค้ดเกมเขียนข้อความไทยตามเดิม ไฟล์นี้แปลตอนแสดงผล: หน้าเว็บ (textContent, innerHTML, ป้ายปุ่ม) และตัวหนังสือในฉาก (canvas)
// พจนานุกรมอยู่ที่ i18n/ko.js และ i18n/zh.js สร้างจากเครื่องมือ อย่าแก้มือ · ข้อความที่ยังไม่แปลดูได้ที่ I18N.miss
window.I18N = (() => {
  const KEY = 'hf-lang', LANGS = { th: 'ไทย', ko: '한국어', zh: '简体中文' }, me = document.currentScript, BASE = me.src.replace(/i18n\.js.*$/, ''), V = (me.src.match(/v=(\w+)/) || [])[1] || ''
  let saved = null; try { saved = localStorage.getItem(KEY) } catch {}
  const ask = new URLSearchParams(location.search).get('lang'); if (LANGS[ask] && ask !== saved) { saved = ask; try { localStorage.setItem(KEY, ask) } catch {} }
  const lang = LANGS[saved] ? saved : 'th', miss = new Set, THAI = /[\u0E00-\u0E7F]/, RX = /[\u0E00-\u0E7F]|\b(?:Passive|Active|Build|Raid|Heroes|Quests|Guild|Adventure|Story|Lobby|STORY MODE)\b/,
    // คำอังกฤษที่เป็นป้ายในเกม (ตรงทั้งข้อความ) และชื่อฮีโร่: เกาหลีเป็นเกาหลีล้วน จีนเป็นจีนล้วน
    EN = Object.assign(Object.create(null), { ko: {"Quest": "퀘스트", "Shop": "상점", "Tower": "시간의 탑", "Training": "훈련", "Music": "음악", "Team": "팀", "TEAM": "팀", "Ency.": "백과사전", "Bag": "가방", "Skills": "스킬", "Forge": "대장간", "Garden": "시간 정원", "Adventure": "모험", "RESET": "초기화", "BACK ROW": "후열", "MIDDLE ROW": "중열", "MID ROW": "중열", "FRONT ROW": "전열", "All": "전체", "Tank": "탱커", "Attack": "공격", "Mage": "마법사", "Heal": "치유", "Support": "지원", "Rare": "레어", "RARE": "레어", "✦ RARE ✦": "✦ 레어 ✦", "♡ Want List": "♡ 위시리스트", "♥ Want List": "♥ 위시리스트", "Want List": "위시리스트", "CHAPTER": "챕터"}, zh: {"Quest": "任务", "Shop": "商店", "Tower": "时光之塔", "Training": "训练", "Music": "音乐", "Team": "编队", "TEAM": "编队", "Ency.": "图鉴", "Bag": "背包", "Skills": "技能", "Forge": "锻造坊", "Garden": "时光花园", "Adventure": "冒险", "RESET": "重置", "BACK ROW": "后排", "MIDDLE ROW": "中排", "MID ROW": "中排", "FRONT ROW": "前排", "All": "全部", "Tank": "坦克", "Attack": "攻击", "Mage": "法师", "Heal": "治疗", "Support": "辅助", "Rare": "稀有", "RARE": "稀有", "✦ RARE ✦": "✦ 稀有 ✦", "♡ Want List": "♡ 心愿单", "♥ Want List": "♥ 心愿单", "Want List": "心愿单", "CHAPTER": "章节"} }[lang]), NM = { ko: {"Kiran": "키란", "Mava": "마바", "Oren": "오렌", "Lumi": "루미", "Tev": "테브", "Veyra": "베이라", "Bron": "브론", "Nima": "니마", "Roux": "루", "Sile": "실", "Ashen": "애션", "Tala": "탈라", "Pico": "피코", "Senna": "세나", "Voss": "뵈스", "Solen": "솔렌", "Thalya": "탈리아", "Eiden": "에이든", "Amara": "아마라", "Zereth": "제레스", "Lark": "라크", "Brig": "브리그", "Yura": "유라", "Miel": "미엘", "Nero": "네로", "Kessa": "케사", "Doran": "도란", "Vela": "벨라", "Ravi": "라비", "Chime": "차임", "Rare": "레어", "Auto mine": "자동 채굴"}, zh: {"Kiran": "基兰", "Mava": "玛瓦", "Oren": "奥伦", "Lumi": "露米", "Tev": "泰夫", "Veyra": "薇伊拉", "Bron": "布隆", "Nima": "妮曼", "Roux": "璐珂", "Sile": "赛尔", "Ashen": "艾申", "Tala": "塔拉", "Pico": "皮可", "Senna": "赛娜", "Voss": "沃斯", "Solen": "索伦", "Thalya": "塔莉娅", "Eiden": "艾登", "Amara": "阿玛拉", "Zereth": "泽雷斯", "Lark": "拉克", "Brig": "布里格", "Yura": "尤拉", "Miel": "蜜尔", "Nero": "尼禄", "Kessa": "凯莎", "Doran": "多兰", "Vela": "维拉", "Ravi": "拉维", "Chime": "琪梦", "Rare": "稀有", "Auto mine": "自动采矿"} }[lang] || {},
    NR = new RegExp('(?<![A-Za-z])(?:' + (Object.keys(NM).flatMap(n => [n, n.toUpperCase()]).join('|') || '~~') + ')(?![A-Za-z])', 'g'), TH = { test: s => RX.test(s) || lang !== 'th' && (s.length < 24 && s.trim() in EN || /^POWER [\d,]+$/.test(s.trim()) || s.search(NR) >= 0) }, own = new Set, E = document.documentElement
  const X = { lang, saved: !!LANGS[saved], LANGS, miss, t: s => s, keep: n => n, set(l) { try { localStorage.setItem(KEY, l) } catch {} } , BASE, V }
  // ตัวหนังสือของหน้าเลือกภาษา ใช้ได้ทุกภาษาพร้อมกัน
  const css = document.createElement('style'); css.textContent = `@font-face{font-family:HFLang;font-weight:700;src:url(${BASE}lang.woff2?v=${V})}`; document.head.append(css)
  if (lang === 'th') return X
  E.lang = lang === 'zh' ? 'zh-CN' : 'ko'; E.classList.add('L-' + lang)
  // ฟอนต์: เติมอักษรเกาหลี/จีนเข้าในชื่อฟอนต์เดิม จึงไม่ต้องแก้หน้าไหน
  const RNG = 'U+1100-11FF,U+2018-201D,U+2026,U+3000-30FF,U+3130-318F,U+3400-9FFF,U+AC00-D7AF,U+FF00-FFEF', W = (me.dataset.w || '500,600').split(',')
  const face = (f, w) => `@font-face{font-family:"${f}";font-weight:${w};font-display:swap;src:url(${BASE}${lang}-${w < 600 ? 500 : 700}.woff2?v=${V});unicode-range:${RNG}}`
  css.textContent += W.map(w => face('Mitr', w)).join('') + [400, 500, 600, 700].map(w => face('Noto Sans Thai', w)).join('') + [400, 700].map(w => face('Noto Serif Thai', w)).join('') + [600, 700].map(w => face('Kanit', w)).join('') + (lang === 'ko' ? 'body{word-break:keep-all}:root{--you:"나"}' : ':root{--you:"你"}')
  for (const w of W) document.fonts.load(`${w} 16px Mitr`, lang === 'ko' ? '가나' : '等级').catch(() => {})
  document.write(`<script src="${BASE}${lang}.js?v=${V}"><\/script>`)
  if ('main' in me.dataset) document.write(`<script src="${BASE}${lang}-main.js?v=${V}"><\/script>`)
  // ชื่อที่ผู้เล่นตั้งเองไม่แปล
  try { for (const c of JSON.parse(localStorage.getItem('hf-garden-chars'))?.c || []) own.add(c.n) } catch {}
  X.keep = n => { if (n && TH.test(n) && !own.has(n)) { own.add(n); memo.delete(n) } return n }
  let D = null, P = null; const memo = new Map
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  function boot() {
    D = window.I18N_DICT || {}; P = []
    for (const k in D) if (k.includes('{}')) { const bits = k.split('{}'); P.push({ num: /^(บทที่|ด่าน|ชั้น|เลเวล|รอบ|ระลอก|องก์|วันที่) \{\}$/.test(k), dot: k.includes(' · '), re: new RegExp('^' + bits.map(esc).join('([\\s\\S]*?)') + '$'), key: bits.reduce((a, b) => b.length > a.length ? b : a, ''), n: bits.join('').length, to: D[k] }) }
    P.sort((a, b) => b.n - a.n)
  }
  const fill = (to, g) => { let i = 0; return to.replace(/\{(\d?)\}/g, (m, d) => g[d === '' ? i++ : +d] ?? '') }
  // คืนคำแปล หรือ null ถ้ายังแปลไม่ได้ครบ
  function core(s, deep) {
    const a = s.match(/^\s*/)[0], z = s.length > a.length ? s.match(/\s*$/)[0] : '', b = s.slice(a.length, s.length - z.length)
    if (!TH.test(b)) return s
    const hit = D[b]; if (hit !== undefined) return a + hit + z
    if (own.has(b) || !THAI.test(b)) return s
    if (deep > 5) return null
    // ข้อความที่มีตัวคั่น · : ใช้แม่แบบที่มีตัวคั่นเหมือนกันก่อน ไม่อย่างนั้นแยกท่อน แล้วค่อยใช้แม่แบบทั่วไป
    const dot = b.includes(' · ')
    for (const pass of dot ? [1, 0] : [0]) {
      if (dot && !pass) { let ok = true; const r = b.split(' · ').map(x => { const y = core(x, deep + 1); if (y === null) ok = false; return y }); if (ok) return a + r.join(' · ') + z }
      for (const p of P) if ((!pass || p.dot) && b.includes(p.key)) { const m = p.re.exec(b); if (!m || p.num && /\s/.test(m[1])) continue; let ok = true; const g = m.slice(1).map(q => { const r = core(q, deep + 1); if (r === null) ok = false; return r }); if (ok) return a + fill(p.to, g) + z }
    }
    // ข้อความที่ต่อกันหลายท่อน: แยกตามตัวคั่นแล้วแปลทีละท่อน
    for (const sep of [/(\n)/, /(\s·\s)/, /(\s?[:：]\s)/, /([()（）“”"])/, /(\s\/\s|\s\+\s|, )/, /( {2,})/, /([+\-–]?[\d,.]+%?)/, /( )/]) { const q = b.split(sep); if (q.length < 2) continue; let ok = true; const r = q.map((x, i) => { if (i % 2 || !x) return x; const y = core(x, deep + 1); if (y === null) ok = false; return y }); if (ok) return a + r.join('') + z }
    return glue(b) === null ? null : a + glue(b) + z
  }
  // ท่อนที่ต่อกันโดยไม่มีตัวคั่น: ต่อจากคำในพจนานุกรมให้ครบทั้งข้อความ ถ้าเหลือไทยแม้ท่อนเดียวถือว่าแปลไม่ได้
  function glue(b) {
    if (b.length > 300) return null
    const best = new Array(b.length + 1); best[b.length] = ['', 0]
    for (let i = b.length - 1; i >= 0; i--) {
      if (!TH.test(b[i]) && best[i + 1]) best[i] = [b[i] + best[i + 1][0], best[i + 1][1]]
      for (let j = Math.min(b.length, i + 160); j > i + 1; j--) { const k = b.slice(i, j), v = D[k] ?? (own.has(k) ? k : undefined); if (v !== undefined && best[j] && (!best[i] || best[j][1] + 1 < best[i][1] || !TH.test(b[i]) && k.length > 3)) best[i] = [v + best[j][0], best[j][1] + 1] }
    }
    return best[0] ? best[0][0] : null
  }
  // ชื่อฮีโร่ในข้อความ: เกาหลีปรับคำช่วยตามตัวสะกด จีนตัดช่องว่างรอบชื่อ
  const JO = [['은', '는'], ['이', '가'], ['을', '를'], ['과', '와'], ['으로', '로'], ['이랑', '랑'], ['아', '야']]
  function names(r) {
    if (r.search(NR) < 0) return r
    if (lang === 'zh') return r.replace(NR, m => '\u0001' + NM[m[0] + m.slice(1).toLowerCase()] + '\u0001').replace(/(?<=[\u3400-\u9fff，。！？：；、」”]) ?\u0001/g, '').replace(/\u0001 ?(?=[\u3400-\u9fff，。！？：；、「“])/g, '').replace(/\u0001/g, '')
    return r.replace(new RegExp(NR.source + '(은|는|이랑|랑|이|가|을|를|과|와|으로|로)?(?![가-힣])', 'g'), (m, j) => { const n = j ? m.slice(0, -j.length) : m, k = NM[n[0] + n.slice(1).toLowerCase()], b = (k.charCodeAt(k.length - 1) - 44032) % 28, q = j && JO.find(p => p.includes(j)); return k + (q ? q[(b && !(j.endsWith('로') && b === 8)) ? 0 : 1] : '') }).replace(NR, n => NM[n[0] + n.slice(1).toLowerCase()])
  }
  function t(s) {
    if (typeof s !== 'string' || !TH.test(s)) return s
    if (!D) { if (!window.I18N_DICT) return s; boot() }
    let r = memo.get(s); if (r !== undefined) return r
    if (own.has(s)) return s
    { const q = s.trim(); if (q in EN) return s.replace(q, () => EN[q]); if (/^POWER [\d,]+$/.test(q)) return s.replace('POWER', lang === 'ko' ? '전투력' : '战力') }
    r = RX.test(s) ? core(s, 0) : s; if (r === null || THAI.test(r) && ![...own].some(n => THAI.test(n) && r.includes(n))) { miss.add(s); r = r ?? s }
    r = names(r)
    if (memo.size > 4000) memo.clear(); memo.set(s, r); return r
  }
  X.t = t
  // ---- หน้าเว็บ ---- ต้นฉบับไทยเก็บไว้ โค้ดที่อ่าน textContent กลับมาเทียบจึงยังได้ข้อความเดิม
  const src = new WeakMap, SKIP = /^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/, AT = ['aria-label', 'title', 'placeholder', 'alt']
  const text = n => { const v = n.data; if (!TH.test(v) || SKIP.test(n.parentNode?.nodeName) || n.parentNode?.closest?.('[translate=no]')) return; const r = t(v); if (r !== v) { src.set(n, [v, r]); n.data = r } }
  // aria-label ใน #city เป็นกุญแจที่ lobwide/ux/quest/ui2 ใช้หาปุ่ม จึงไม่แปล (title ยังแปล)
  const attr = e => { for (const a of AT) { if (a === 'aria-label' && e.closest?.('#city')) continue; const v = e.getAttribute?.(a); if (v && TH.test(v)) { const r = t(v); if (r !== v) e.setAttribute(a, r) } } }
  const walk = n => { if (n.nodeType === 3) return text(n); if (n.nodeType !== 1 && n.nodeType !== 9 && n.nodeType !== 11 || SKIP.test(n.nodeName)) return; if (n.nodeType === 1) attr(n); const w = document.createTreeWalker(n, 5); let q; while (q = w.nextNode()) q.nodeType === 3 ? text(q) : attr(q) }
  const tc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent')
  Object.defineProperty(Element.prototype, 'textContent', { configurable: true, enumerable: true,
    get() { const c = this.firstChild; if (c && c.nodeType === 3 && !c.nextSibling) { const o = src.get(c); if (o && o[1] === c.data) return o[0] } return tc.get.call(this) },
    set(v) { tc.set.call(this, v); const c = this.firstChild; if (c && typeof v === 'string' && TH.test(v)) text(c) } })
  const mo = new MutationObserver(L => { for (const m of L) if (m.type === 'childList') m.addedNodes.forEach(walk); else if (m.type === 'attributes') attr(m.target); else text(m.target) });
  const watch = r => mo.observe(r, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: AT }); watch(document)
  // ฉากเนื้อเรื่องอยู่ใน shadow root ต้องเฝ้าแยก
  const roots = X.roots = [], as = Element.prototype.attachShadow; Element.prototype.attachShadow = function (o) { const r = as.call(this, o); roots.push(r); watch(r); return r }
  document.addEventListener('DOMContentLoaded', () => { walk(document); roots.forEach(walk); document.title = t(document.title) })
  // ---- ตัวหนังสือในฉาก ----
  for (const C of [window.CanvasRenderingContext2D, window.OffscreenCanvasRenderingContext2D]) if (C) for (const f of ['fillText', 'strokeText', 'measureText']) { const o = C.prototype[f]; C.prototype[f] = function (s, ...a) { return o.call(this, t(s), ...a) } }
  if (navigator.share) { const o = navigator.share.bind(navigator); try { navigator.share = d => o({ ...d, title: t(d?.title), text: t(d?.text) }) } catch {} }
  return X
})()
// ---- หน้าเลือกภาษาเต็มจอ ---- เปิดเองครั้งแรก และเปิดซ้ำได้จากปุ่มภาษา
I18N.choose = first => {
  if (document.getElementById('hfLang')) return
  const X = I18N, U = X.BASE + '../assets/bg/', d = document.createElement('div'); d.id = 'hfLang'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Language'); d.setAttribute('translate', 'no')
  d.innerHTML = `<style>#hfLang{position:fixed;inset:0;z-index:2147483000;background:#0b1224 url(${U}login-blur.webp) center/cover;display:grid;place-items:center;overflow:hidden}
#hfLang>div{position:relative;aspect-ratio:1672/941;width:min(100vw,calc(100vh*1672/941));width:min(100vw,calc(100dvh*1672/941));background:url(${U}login-lang.webp?v=${X.V}) center/100% 100%;container-type:inline-size;color:#fff6df;font-family:HFLang,sans-serif;font-weight:700}
@media(min-aspect-ratio:1672/941){#hfLang>div{-webkit-mask:linear-gradient(90deg,#0000,#000 4%,#000 96%,#0000);mask:linear-gradient(90deg,#0000,#000 4%,#000 96%,#0000)}}
#hfLang p{position:absolute;margin:0;left:3%;width:34.2%;top:33.5%;text-align:center;font-size:1.75cqw;line-height:1.3;color:#ffe9b8}
#hfLang button{all:unset;box-sizing:border-box;position:absolute;left:5.6%;width:29.4%;height:13.2%;display:flex;align-items:center;justify-content:center;gap:1.2cqw;font-size:2.5cqw;cursor:pointer;border-radius:.9cqw;border:.13cqw solid #cfe0ffb0;background:linear-gradient(#22407ecc,#142a5ecc);box-shadow:inset 0 .1cqw 0 #ffffff30,0 .3cqw .9cqw #0006;text-shadow:0 .12cqw .3cqw #000a;transition:filter .15s,transform .15s}
#hfLang button:hover{filter:brightness(1.2)}#hfLang button:active{transform:scale(.985)}#hfLang button:focus-visible{outline:.25cqw solid #fff;outline-offset:.2cqw}
#hfLang button.on{border-color:#ffdf8e;background:linear-gradient(#12a08f,#04695f);box-shadow:inset 0 0 1.4cqw #7dfff080,0 0 1cqw #2ee8cf70}
#hfLang button:nth-of-type(1){top:43.5%}#hfLang button:nth-of-type(2){top:59.3%}#hfLang button:nth-of-type(3){top:75.1%}</style><div><p>เลือกภาษา · 언어 선택 · 选择语言</p>${Object.keys(X.LANGS).map(k => `<button type="button" data-l="${k}"${k === X.lang && !first ? ' class="on" aria-pressed="true"' : ''} lang="${k}">${X.LANGS[k]}</button>`).join('')}</div>`
  d.onclick = e => { const b = e.target.closest('button'); if (!b) return; const l = b.dataset.l; X.set(l); if (l === X.lang) return d.remove(); const u = new URL(location.href); u.searchParams.delete('lang'); if (u.href !== location.href) location.replace(u); else location.reload() }
  for (const n of ['keydown', 'pointerdown', 'touchstart']) d.addEventListener(n, e => { e.stopPropagation(); if (e.key === 'Escape' && !first) d.remove() })
  document.body.append(d); d.tabIndex = -1; d.style.outline = 'none'; d.focus({ preventScroll: true })
}
// ครั้งแรกที่เปิดเกม (หน้าหลัก หรือลิงก์ชวนเพื่อนตรงเข้าสวน) ถามภาษาก่อน
if (!I18N.saved && parent === window && !document.currentScript.dataset.quiet) addEventListener('DOMContentLoaded', () => I18N.choose(true))
