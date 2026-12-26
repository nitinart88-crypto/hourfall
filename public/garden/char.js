// ระบบตัวละครของสวนกาลเวลา: สูงสุด 6 ตัว เลเวลและของแยกกัน เงินและเพชรใช้ร่วมกัน
// ตัวที่กำลังเล่นใช้คีย์เซฟเดิมของสวน (LIVE) ตัวอื่นพับเก็บไว้ใน st ของตัวเอง · สลับตัว = เก็บของตัวเดิม แล้วเอาของตัวใหม่ออกมาวางที่คีย์เดิม
// ผู้เล่นเดิม: เซฟที่มีอยู่กลายเป็นของตัวละครตัวแรกโดยไม่ย้ายหรือแปลงอะไร
window.GChar = (() => {
  const KEY = 'hf-garden-chars', S = 'hourfall-platform-v1', G = 'hf-garden-gear', M = 'hf-garden-map', V = 'hourfall-pvp-v1', K = 'hf-garden-skill', LIVE = [S, G, M, K], MAX = 6, HEROES = 15
  const raw = k => { try { return localStorage.getItem(k) } catch { return null } }, json = k => { try { return JSON.parse(raw(k)) } catch { return null } }
  const put = (k, v) => v == null ? localStorage.removeItem(k) : localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v))
  const obj = s => { try { const o = typeof s === 'string' ? JSON.parse(s) : s; return o && typeof o === 'object' ? o : null } catch { return null } }
  const fresh = () => ({ lv: 1, exp: 0, gold: 0, gem: 0, stage: 0, kills: 0, up: [0, 0, 0], sk: [1, 1, 1], sp: 0, p: [10, 10], q: 0, qk: 0, won: 0 })
  const okC = c => c && Number.isInteger(c.h) && c.h >= 0 && c.h < HEROES && typeof c.n === 'string' && c.n
  function data() { const d = json(KEY), c = Array.isArray(d?.c) ? d.c.filter(okC).slice(0, MAX) : []; return { v: 1, c, on: Math.min(Math.max(0, d?.on | 0), Math.max(0, c.length - 1)), tu: d?.tu ? 1 : 0 } }
  const level = (d, i) => { const s = obj(i === d.on ? raw(S) : d.c[i].st?.[0]); return Math.max(1, Math.min(300, s?.lv | 0 || 1)) }
  const money = () => { const s = obj(raw(S)); return [Math.max(0, s?.gold || 0), Math.max(0, s?.gem || 0)] }
  // ชื่อและฮีโร่ของตัวที่เล่นอยู่ → ช่องที่แต่ละโหมดอ่านอยู่แล้ว
  function mark(c) {
    const m = obj(raw(M)) || {}; m.h = c.h; put(M, m)
    const v = obj(raw(V)) || {}; v.nick = c.n; const t = Array.isArray(v.team) && v.team.length === 5 ? v.team : [0, 3, 2, 4, 12]; if (!t.includes(c.h)) t[Math.max(0, t.indexOf(v.me))] = c.h; v.team = t; v.me = c.h; put(V, v)
  }
  // เขียนหลายคีย์ให้สำเร็จพร้อมกัน ถ้าที่เก็บเต็มกลางทางให้คืนค่าเดิมทั้งหมด
  function atomic(f) { const keep = [KEY, V, ...LIVE].map(k => [k, raw(k)]); try { f(); return true } catch (e) { console.warn('[GChar]', e); for (const [k] of keep) try { localStorage.removeItem(k) } catch {} ; for (const [k, v] of keep) if (v != null) try { localStorage.setItem(k, v) } catch {} ; return false } }
  function swap(d, i) { // d.c[d.on] = ตัวที่ของอยู่ในคีย์จริง
    if (i !== d.on) {
      const [gold, gem] = money(), out = d.c[d.on], into = d.c[i]; if (out) out.st = LIVE.map(raw)
      const st = into.st || [null, null, null], s = { ...fresh(), ...obj(st[0]), gold, gem }; delete into.st; d.on = i; put(KEY, d); put(G, st[1]); put(M, st[2]); put(K, st[3]); put(S, s)
    } else put(KEY, d)
    mark(d.c[i])
  }
  return {
    MAX, gold: () => money()[0],
    any: () => data().c.length > 0,
    // เคยเล่นสวนมาก่อนมีระบบตัวละคร
    old: () => !data().c.length && [S, G, M, V].some(k => raw(k) != null) && raw('hf-garden-wiped') == null,
    oldHero: () => { const h = obj(raw(M))?.h; return Number.isInteger(h) && h >= 0 && h < HEROES ? h : 0 }, oldNick: () => { const n = obj(raw(V))?.nick; return typeof n === 'string' ? n : '' }, oldLv: () => Math.max(1, obj(raw(S))?.lv | 0 || 1),
    list: () => { const d = data(); return { on: d.on, tu: d.tu, c: d.c.map((c, i) => ({ h: c.h, n: c.n, lv: level(d, i) })) } },
    hero: () => { const d = data(); return d.c[d.on]?.h ?? 0 }, name: () => { const d = data(); return d.c[d.on]?.n || '' },
    trained() { const d = data(); d.tu = 1; try { put(KEY, d) } catch {} },
    pick: i => { const d = data(); return !!d.c[i] && atomic(() => swap(d, i)) },
    create({ h, n }) {
      const d = data(); if (d.c.length >= MAX || !okC({ h, n })) return false
      return atomic(() => { const first = !d.c.length; d.c.push({ h, n }); if (first) { d.on = 0; put(KEY, d); mark(d.c[0]); localStorage.removeItem('hf-garden-wiped') } else swap(d, d.c.length - 1) })
    },
    remove(i) {
      const d = data(); if (!d.c[i]) return false
      return atomic(() => {
        if (d.c.length === 1) { const [gold, gem] = money(); d.c = []; d.on = 0; put(KEY, d); put(G, null); put(M, null); put(K, null); put(S, { ...fresh(), gold, gem }); put('hf-garden-wiped', '1'); return }
        if (i === d.on) swap(d, i ? 0 : 1); d.c.splice(i, 1); if (d.on > i) d.on--; put(KEY, d)
      })
    },
  }
})()
// เปิดหน้าเล่นของสวนตรงๆ (เช่นลิงก์ชวนเพื่อน) โดยยังไม่มีตัวละคร → ไปสร้างก่อนแล้วค่อยกลับมา
if (/\/garden\/(coop|pvp|adventure)(\.html)?$/.test(location.pathname) && !GChar.any() && parent === window) location.replace('char/?next=' + encodeURIComponent(location.pathname.split('/').pop() + location.search))

// ช่องชื่อในหน้าร่วมทีมและ PvP แสดงชื่อตัวละคร แก้ที่นั่นไม่ได้
addEventListener('DOMContentLoaded', () => { const k = document.getElementById('nk'), n = GChar.name(); if (k && n) { k.value = n; k.title = 'ชื่อตัวละคร' } })
