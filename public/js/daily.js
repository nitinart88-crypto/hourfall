// รางวัลเข้าเกมรายวัน: 7 วันต่อรอบ วนใหม่เมื่อครบ · รับได้วันละครั้ง (นับวันตามเวลาเครื่องผู้เล่น)
// ไม่ต้องเข้าติดกัน: เข้าวันไหนก็รับช่องถัดไป · เก็บใน s.login = { last: วันที่รับล่าสุด, n: รับไปแล้วกี่ครั้ง }
// เปิดเองครั้งแรกที่เห็นหน้าเมืองในวันนั้น · เปิดเองได้ที่ปุ่ม "รายวัน" ในเมือง
const Daily = (() => {
  // k: coin เหรียญ · gem ผลึก · t0/t1/t2 ตั๋วแดง/เงิน/ทอง · stone หินชำระ
  const DAYS = [[['coin', 500]], [['t0', 2]], [['gem', 30]], [['coin', 1000]], [['t1', 1]], [['stone', 1]], [['t2', 1], ['t0', 5]]]
  const NAME = { coin: 'เหรียญ', gem: 'ผลึก', t0: 'ตั๋วแดง', t1: 'ตั๋วเงิน', t2: 'ตั๋วทอง', stone: 'หินชำระ' }
  const st = () => { const s = H.st(); if (!s.login || typeof s.login !== 'object' || !Number.isInteger(s.login.n)) s.login = { last: -1, n: 0 }; return s.login }
  const can = () => { try { return !!H.st().starter && st().last !== Save.today() } catch { return false } }
  const slot = () => st().n % 7
  const pic = k => k[0] === 't' ? `<i class=dlTk style="background-position:${k[1] * 50}% 0"></i>`
    : k === 'stone' ? Gear.stone : `<img src="${itemArt(k === 'coin' ? 108 : 110)}" alt="">`
  function give([k, q]) {
    const s = H.st()
    if (k === 'coin') { coins += q; persist() }
    else if (k === 'gem') s.gem += q
    else if (k === 'stone') Gear.data().stone += q
    else s.tickets[+k[1]] += q
  }
  let shown = -1
  function open() {
    if (!world.hidden || !$('gallery').hidden) home() // มาจากหน้าปรับแต่งสกิลหรือคลังฮีโร่: ปิดก่อน ไม่ให้สองหน้าซ้อนกัน
    shown = Save.today()
    // รับวันนี้แล้ว: โชว์รอบเดิมจนถึงช่องที่เพิ่งรับ (ครบ 7 ช่องก็ยังเห็นครบทั้งรอบ)
    const L = st(), ok = can(), base = ok ? L.n : Math.max(0, L.n - 1), cur = base % 7, round = Math.floor(base / 7) + 1
    const cell = (d, j) => {
      const got = j < cur || (j === cur && !ok), now = j === cur && ok
      return `<div class="dlDay${j === 6 ? ' big' : ''}${got ? ' got' : ''}${now ? ' now' : ''}" style="--i:${j}"><b>วันที่ ${j + 1}</b><div class=dlPics>${d.map(r => `<span>${pic(r[0])}<u>×${r[1].toLocaleString('en-US')}</u></span>`).join('')}</div><small>${d.map(r => NAME[r[0]]).join(' + ')}</small>${got ? '<em class=dlOk>รับแล้ว</em>' : ''}</div>`
    }
    const left = () => { const t = new Date(), m = 24 * 60 - (t.getHours() * 60 + t.getMinutes()); return Math.floor(m / 60) + ' ชม. ' + (m % 60) + ' นาที' }
    pop('daily', 'รางวัลเข้าเกมรายวัน', `<div id=daily><p class=dlHead>เข้าเกมวันไหนก็รับได้วันละ 1 ช่อง ไม่ต้องเข้าติดกัน · รอบที่ ${round}</p><div class=dlGrid>${DAYS.map(cell).join('')}</div>
      <div class=dlFoot>${ok ? `<button class=gold onclick="Daily.claim()">รับของวันที่ ${cur + 1}</button>` : `<button disabled>รับของวันนี้แล้ว</button><small>ช่องถัดไปรับได้ในอีก ${left()}</small>`}</div></div>`)
  }
  function claim() {
    if (!can()) return open()
    const L = st(), j = slot(), d = DAYS[j]
    d.forEach(give); L.last = Save.today(); L.n++; H.save(); refreshLobby?.()
    sfxPlay('coin'); setTimeout(() => sfxPlay('levelup', { vol: .6 }), 160)
    open()
    const box = document.querySelector(`#daily .dlDay:nth-child(${j + 1})`); box?.classList.add('pop')
    const f = document.querySelector('#daily .dlFoot small'); if (f) f.textContent = 'ได้รับ ' + d.map(r => NAME[r[0]] + ' ×' + r[1].toLocaleString('en-US')).join(' · ') + ' · พรุ่งนี้มาใหม่นะ'
    dot()
  }
  // ปุ่มในเมือง + จุดแดงเมื่อรับได้
  const btn = document.createElement('button'); btn.id = 'lobDaily'; btn.className = 'lobHit'; btn.title = 'รางวัลเข้าเกมรายวัน'; btn.setAttribute('aria-label', 'รางวัลรายวัน')
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2-4-6-4-6-1.5S10 7 12 7c2 0 6 1 6-1.5S14 3 12 7"/></svg><span>รายวัน</span><i class=dot hidden></i>'
  btn.style.cssText = lobAt(24, 650, 160, 78); btn.onclick = open; city.append(btn)
  const m = document.createElement('button'); m.textContent = 'รายวัน'; m.onclick = open; mini.prepend(m)
  function dot() { const on = can(); btn.querySelector('.dot').hidden = !on; btn.classList.toggle('ready', on) }
  // เปิดเองวันละครั้งเมื่อเห็นหน้าเมือง (ไม่แทรกตอนดูฉากเนื้อเรื่องหรือหน้าต่างอื่น)
  setInterval(() => {
    if (document.hidden || !launch.hidden) return
    dot()
    if (can() && shown !== Save.today() && !city.hidden && !panel.open && world.hidden && !(window.Story && Story.open())) open()
  }, 1500)
  return { open, claim, can, DAYS }
})()
window.Daily = Daily
