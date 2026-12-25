// วิธีเล่นแบบสั้น ขึ้นครั้งแรกที่เข้า PvP และร่วมทีม · ดูซ้ำด้วยปุ่ม ?
(() => {
  try { if (localStorage.getItem('hf-next') === '0') return } catch {}
  const map = /[?&]map\b/.test(location.search), coop = /coop/.test(location.pathname), key = 'hf-how-' + (map ? 'map' : coop ? 'coop' : 'pvp'), touch = matchMedia('(pointer:coarse)').matches
  const ctl = touch ? 'จอยซ้ายเดิน · ปุ่มขวาโจมตี กระโดด สไลด์ และใช้สกิล · ดันจอยลงค้างแล้วกดกระโดดเพื่อลงจากเนิน' : 'ลูกศรเดิน · Space กระโดด · Z โจมตี · X สไลด์ · A S D สกิล · กดลงค้าง + Space โดดลงจากเนิน'
  const L = map
    ? [['ล่ามอนสเตอร์เก็บเลเวล', 'ยิ่งไปทางขวามอนสเตอร์ยิ่งเก่ง ครบ 25 ตัวได้รางวัล · สกิลใช้ SP ตีให้โดนเพื่อเติม SP'], ['เจอผู้เล่นอื่นในแมพ', 'แชตและชวนปาร์ตี้ได้ อยู่ด้วยกันได้ EXP เพิ่ม'], ['ปุ่มบังคับ', ctl + (touch ? ' · แตะปุ่มที่ประตูเพื่อเปลี่ยนแมพ' : ' · กดขึ้นที่ประตูเพื่อเปลี่ยนแมพ')]]
    : coop
    ? [['ผ่านให้ครบ 10 ด่าน', 'ล้มมอนสเตอร์ให้หมดเพื่อไปด่านต่อไป'], ['แต่ละคนมี 3 ชีวิต', 'หมดแล้วเพื่อนช่วยชุบได้ โดยยืนข้างกัน 3 วินาที'], ['ปุ่มบังคับ', ctl]]
    : [['ทำคะแนนให้มากกว่า', 'ล้มคู่ต่อสู้ได้ 1 คะแนน หมดเวลาใครมากกว่าชนะ'], ['ยึดหัวใจเวลา +2', 'แท่นกลางแผนที่เปิดเป็นช่วง ยืนคนเดียวบนแท่นเพื่อยึด'], ['ปุ่มบังคับ', ctl]]
  const css = document.createElement('style')
  css.textContent = `#how{position:fixed;inset:0;z-index:90;display:grid;place-items:center;background:#0b0820cc;padding:12px}#how[hidden]{display:none}
#how>div{width:min(560px,100%);max-height:100%;overflow:auto;box-sizing:border-box;padding:18px 20px;border:2px solid #ffd05c;border-radius:14px;background:#1b1436;color:#fff;font-size:16px;line-height:1.45}
#how h2{margin:0 0 10px;font-size:22px;color:#ffe08a;text-align:center}#how ol{margin:0;padding:0;list-style:none;display:grid;gap:8px}#how li{padding:9px 12px;border-radius:10px;background:#2a2150}#how li b{display:block;color:#ffd05c}
#how button{display:block;margin:14px auto 0;min-width:180px;min-height:46px;border:0;border-radius:10px;background:#ffb52e;color:#2b1a08;font:700 18px inherit;font-family:inherit;cursor:pointer}
#howq{position:fixed;left:${coop ? 45 : 28}vw;top:8px;z-index:60;width:44px;height:44px;border-radius:50%;border:2px solid #ffd05c;background:#1b1436e6;color:#ffe08a;font:700 20px sans-serif;cursor:pointer}`
  const el = document.createElement('div'); el.id = 'how'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'วิธีเล่น')
  el.innerHTML = `<div><h2>วิธีเล่น</h2><ol>${L.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('')}</ol><button>เริ่มเลย</button></div>`
  const q = document.createElement('button'); q.id = 'howq'; if (!coop) q.className = 'gq'; q.textContent = '?'; q.setAttribute('aria-label', 'วิธีเล่น'); q.onclick = () => { el.hidden = false }
  el.querySelector('button').onclick = () => { el.hidden = true; try { localStorage.setItem(key, '1') } catch {} }
  document.head.append(css); document.body.append(q, el)
  const team = document.getElementById('team'), on = () => !team || !team.hidden // ปุ่ม ? อยู่เฉพาะหน้าเลือกตัว ไม่บังสนาม
  setInterval(() => { q.hidden = !on(); q.style.display = on() ? '' : 'none' }, 400)
  let seen = false; try { seen = !!localStorage.getItem(key) } catch {}
  if (!seen) el.hidden = false
  if (map) setInterval(() => { const h = document.getElementById('hud'); if (h && !h.hidden) q.style.display = 'none' }, 200)
})()
