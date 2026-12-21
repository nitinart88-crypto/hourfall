// Raid Boss (ดรอปชุดเซต) และโรงตีบวก (+1~+10 ด้วยแร่ตีบวกจากสะพานนิรันดร์)
// Raid: เปิดหลังจบบทที่ 1 (ผ่าน 1-30) · วันละ 3 สิทธิ์รวมทุกบอส ใช้สิทธิ์เมื่อชนะเท่านั้น · ชนะบอสแล้วกวาดได้
// ข้อมูลใน s.rd = {day, tries, win:[3], pity:[3]} · ของอยู่ใน Gear (js/gear.js)
const Raid = (() => {
  const OPEN = 30, TRIES = 3
  const BOSS = [ // ภาพบอสจาก assets/gear/raid-boss.webp (3 ช่อง) · id มอนสเตอร์บอส 22-24 · w = ความแรงเทียบระลอกสะพาน
    { id: 22, w: 36, aura: '#7fb5ff', em: '#2b5bd6' },
    { id: 23, w: 52, aura: '#ff9a4a', em: '#c4501c' },
    { id: 24, w: 68, aura: '#c79bff', em: '#6a2bd6' }]
  const RATE = [100, 100, 100, 100, 100, 80, 65, 50, 40, 30], ORE = ['แร่เล็ก', 'แร่กลาง', 'แร่ใหญ่']
  const cost = l => l < 5 ? [0, 1, 500] : l < 8 ? [1, 2, 1500] : [2, 3, 3000] // [ชนิดแร่, จำนวน, เหรียญ]
  const today = () => new Date().toLocaleDateString('en-CA')
  let pick = 0, fsel = 0, fflt = 'worn', said = ''

  function rd() {
    const s = H.st()
    if (!s.rd || typeof s.rd !== 'object') s.rd = { day: '', tries: TRIES, win: [0, 0, 0], pity: [0, 0, 0] }
    if (s.rd.day !== today()) { s.rd.day = today(); s.rd.tries = TRIES }
    return s.rd
  }
  const isOpen = () => H.st().clear[0] >= OPEN
  const unlocked = k => k === 0 || rd().win[k - 1] > 0
  const G = () => Gear, setName = k => G().RSET[k].n

  // ---------- หน้า Raid ----------
  function open(k = pick) {
    if (!isOpen()) { pop('soon', 'Raid Boss', `<div class=soon><b>🔒 จบบทที่ 1 (ผ่าน 1-30) เพื่อปลดล็อก</b><p>ตอนนี้ผ่านแล้ว ${H.st().clear[0]} ด่าน · Raid Boss ดรอปชุดเซต 6 ชิ้นที่มีโบนัสเมื่อใส่ครบ</p><button class=gold onclick="H.map(0)">ไปเนื้อเรื่อง</button></div>`); return }
    pick = unlocked(k) ? k : 0; draw()
  }
  function owned(k) { const s = new Set(G().data().items.filter(t => G().K[t.k].raid && t.z === k).map(t => G().K[t.k].sl)); return s }
  function draw(msg = '') {
    const r = rd(), k = pick, B = BOSS[k], S = G().RSET[k], got = owned(k), can = r.tries > 0
    const list = BOSS.map((b, i) => `<button class=rbc aria-pressed="${i === k}" onclick="Raid.open(${i})" ${unlocked(i) ? '' : 'disabled'}><span class=pic style="background-position:${i * 50}% 0"></span><span><b>${G().RSET[i].boss}</b><small>${G().badge(i, 'sm')}เซต${G().RSET[i].n} · ${G().RSET[i].role}</small><small>${r.win[i] ? `ชนะแล้ว ${r.win[i]} ครั้ง · มีครบ ${owned(i).size}/6 ช่อง` : 'ยังไม่เคยชนะ'}</small></span>${unlocked(i) ? '' : `<span class=lock>🔒 ชนะ ${G().RSET[i - 1].boss.split('·')[0]} ก่อน</span>`}</button>`).join('')
    pop('raid', 'Raid Boss', `<div id=rdp style="--aura:${B.aura}"><header><button class=sq onclick="Raid.back()" aria-label="ย้อนกลับ">❮</button><h2>Raid Boss</h2><span>สิทธิ์วันนี้ <b>${r.tries}/${TRIES}</b></span><button class=hb onclick="Gear.open()">🛡 อุปกรณ์</button><button class=hb onclick="Raid.forge()">⚒ ตีบวก</button></header>
<aside class=pn><h3>เลือกบอส</h3><div class=rbl>${list}</div><p class=rules>• วันละ ${TRIES} สิทธิ์รวมทุกบอส ใช้สิทธิ์เมื่อชนะเท่านั้น แพ้ไม่เสียสิทธิ์<br>• ชนะบอสครั้งแรกแล้วกด "กวาด" รับของได้ทันที<br>• ไม่ได้ชิ้นใหม่ 4 รอบติด รอบถัดไปได้ชิ้นที่ยังไม่มีแน่นอน<br>• ใช้ทีมเนื้อเรื่อง · จัดทีมได้ที่หน้า "จัดทีม"</p></aside>
<div class=stage style="background-position:${k * 50}% 0" role=img aria-label="${S.boss}"></div><div class=bname><b>${S.boss}</b><span>ดรอป เซต${S.n}</span></div>
<section class="pn info"><h3>${G().badge(k)}เซต${S.n} · ${S.role}</h3><div class=set>${G().SLOT.map((n, q) => `<i class="${got.has(q) ? 'has' : ''}" title="${n}${got.has(q) ? ' · มีแล้ว' : ''}"><b style="background-position:${q * 20}% ${k * 50}%"></b><small>${n}</small></i>`).join('')}</div>
<div class=bonus>${S.b.map((b, j) => `<p><b style="color:${S.col}">${(j + 1) * 2} ชิ้น</b>${b[2]} +${b[1]}%</p>`).join('')}</div>
<p class=drops>ชนะได้: <b>ชิ้นเซต 1 ชิ้น</b> (สุ่ม · บริสุทธิ์ 12%) · เหรียญ 1,500 · แร่กลาง ×1 · หินชำระ ×1</p>
<div class=act><button class=gold onclick="Raid.fight()" ${can ? '' : 'disabled'}>${can ? 'ท้าสู้' : 'สิทธิ์หมดแล้ว · พรุ่งนี้'}</button><button class=blue onclick="Raid.sweep()" ${can && r.win[k] ? '' : 'disabled'} title="${r.win[k] ? '' : 'ชนะบอสนี้ 1 ครั้งก่อน'}">กวาด ×1</button></div><div class=msg role=status>${msg}</div></section></div>`)
  }
  function fight() {
    const r = rd(), k = pick, B = BOSS[k]; if (!r.tries || !unlocked(k)) return draw()
    H.raidBegin({ rb: k, leader: true, ids: [B.id], w: B.w, q: 0, j: 0, key: 'raid' + k, title: 'Raid Boss · ' + G().RSET[k].boss })
  }
  // รางวัล: ชิ้นเซต 1 · เหรียญ · แร่กลาง · หินชำระ
  function spoils(k) {
    const r = rd(), g = G().data(), have = owned(k), free = [0, 1, 2, 3, 4, 5].filter(q => !have.has(q))
    let q; if (free.length && (r.pity[k] >= 4 || Math.random() < .5)) { q = free[Math.floor(Math.random() * free.length)]; r.pity[k] = 0 } else { q = Math.floor(Math.random() * 6); if (free.includes(q)) r.pity[k] = 0; else r.pity[k]++ }
    const t = G().raidPiece(k, q); r.tries--; r.win[k]++
    coins += 1500; try { persist() } catch {} g.ore[1]++; g.stone++
    window.Quest?.ev('win'); H.save(); sfxPlay?.('levelup')
    return t
  }
  const show = t => `ได้ ${G().name(t)} (${G().CON[t.con]}) · เหรียญ +1,500 · แร่กลาง +1 · หินชำระ +1`
  function sweep() { const r = rd(), k = pick; if (!r.tries || !r.win[k]) return; const t = spoils(k); draw('✓ กวาดสำเร็จ! ' + show(t)) }
  // เรียกจาก js/adventure.js finish เมื่อจบการต่อสู้ Raid
  function done(a, win) {
    const k = a.raid.rb
    if (!win) return { msg: 'แพ้ · ไม่เสียสิทธิ์ ลองเพิ่มเลเวล ตีบวกอุปกรณ์ หรือจัดทีมใหม่', html: `<button onclick="Raid.open(${k})">กลับ Raid</button><button class=gold onclick="Raid.open(${k});Raid.fight()">สู้ใหม่</button>` }
    const t = spoils(k)
    return { msg: 'ชนะ! ' + show(t), html: `<button onclick="Raid.open(${k})">กลับ Raid</button><button class=gold onclick="Gear.open(-1);Gear.pick(${t.id})">ดูของที่ได้</button>${rd().tries ? `<button onclick="Raid.open(${k});Raid.fight()">สู้อีกครั้ง</button>` : ''}` }
  }

  // ---------- โรงตีบวก ----------
  function forge(id) {
    const g = G().data(); if (id && G().by(id)) fsel = id
    if (!G().by(fsel)) { const w = Object.values(H.st().nw || {}).flat().find(x => x && G().by(x)); fsel = w || g.items[0]?.id || 0 }
    said = ''; fdraw()
  }
  function fdraw(fx = '') {
    const g = G().data(), t = G().by(fsel), L = g.items.filter(x => fflt === 'all' || G().who(x.id) >= 0).sort((a, b) => (b.lv | 0) - (a.lv | 0) || b.con - a.con || b.id - a.id)
    const cell = x => { const w = G().who(x.id); return `<button class="${x.id === fsel ? 'on' : ''}" onclick="Raid.fpick(${x.id})" title="${G().name(x)}">${G().pic(x)}${w >= 0 ? `<em>${heroName(w)}</em>` : ''}</button>` }
    let right = '<h3>ตีบวก</h3><p>ยังไม่มีอุปกรณ์ · ชนะด่านเนื้อเรื่องหรือ Raid เพื่อรับของ</p>'
    if (t) {
      const l = t.lv | 0, max = l >= 10, [o, n, gold] = cost(l), rate = max ? 0 : Math.min(100, RATE[l] + (t.pf | 0) * 10), now = G().all(t), nx = max ? null : G().all({ ...t, lv: l + 1 }), ok = !max && g.ore[o] >= n && coins >= gold
      const hint = l === 4 ? 'ถึง +5: ค่าลบที่แย่สุดลดลงครึ่ง' : l === 9 ? 'ถึง +10: ค่าลบอีก 1 ค่าลดลงครึ่ง' : ''
      right = `<h3>ตีบวก</h3><div class=nm><b>${G().name(t)}</b><small>${G().CON[t.con]} · ${G().SLOT[G().slot(t)]} · ${G().who(t.id) >= 0 ? 'สวมโดย ' + heroName(G().who(t.id)) : 'ยังไม่มีคนสวม'}</small></div>
<div class=cmp><div><small>ตอนนี้</small><b>+${l}</b><span>${now[0][0]} +${now[0][1]}%</span></div><i aria-hidden=true>➜</i><div class=to><small>${max ? 'สูงสุดแล้ว' : 'ถ้าสำเร็จ'}</small><b>${max ? 'MAX' : '+' + (l + 1)}</b><span>${max ? '—' : nx[0][0] + ' +' + nx[0][1] + '%'}</span></div></div>
<ul>${now.slice(1).map(([s, v], i) => `<li><span>${s}</span><b class=${v < 0 ? 'dn' : 'up'}>${v > 0 ? '+' : '−'}${Math.abs(v)}%${nx && nx[i + 1][1] !== v ? ` ➜ ${nx[i + 1][1] > 0 ? '+' : '−'}${Math.abs(nx[i + 1][1])}%` : ''}</b></li>`).join('')}</ul>
${max ? '<p class=up style="text-align:center">✦ ตีบวกสูงสุดแล้ว</p>' : `<div class=rate>โอกาสสำเร็จ <b class=${rate >= 80 ? 'up' : rate >= 50 ? '' : 'dn'}>${rate}%</b>${t.pf ? ` <small>(พลาดสะสม +${t.pf * 10}%)</small>` : ''}<div class=bar><i style="width:${rate}%"></i></div>${hint ? `<small class=hint>★ ${hint}</small>` : ''}</div>
<div class=cost><div><i class="ore o${o}"></i>${ORE[o]} ×${n}<small class=${g.ore[o] >= n ? 'up' : 'dn'}>มี ${g.ore[o]}</small></div><div><i class=coin></i>เหรียญ<small class=${coins >= gold ? 'up' : 'dn'}>${gold.toLocaleString('en-US')}</small></div></div>`}
<button class="gold hit" onclick="Raid.hit()" ${ok ? '' : 'disabled'}>${max ? 'สูงสุดแล้ว' : ok ? 'ตีบวก' : 'แร่หรือเหรียญไม่พอ'}</button><p class=safe>พลาดแล้วของไม่แตก บวกไม่ลด · เสียแค่แร่และเหรียญรอบนั้น<br>แร่ตีบวกได้จากสะพานนิรันดร์ทุกระลอก</p><div class=msg role=status>${said}</div>`
    }
    pop('forge', 'โรงตีบวก', `<div id=fgp><header><button class=sq onclick="Raid.fback()" aria-label="ย้อนกลับ">❮</button><h2>โรงตีบวก</h2><span>💠 ${ORE.map((n, i) => n + ' <b>' + g.ore[i] + '</b>').join(' · ')}</span><span><i class="icn icp" style="--u:url(/assets/ui/lob/gold.webp?v=1);width:1.2em"></i> <b>${coins.toLocaleString('en-US')}</b></span></header>
<aside class=pn><h3>เลือกอุปกรณ์</h3><nav>${[['worn', 'ที่สวมอยู่'], ['all', 'ทั้งหมด']].map(([k, v]) => `<button aria-pressed="${fflt === k}" onclick="Raid.ffilter('${k}')">${v}</button>`).join('')}</nav><div class=bag>${L.map(cell).join('') || '<p>ยังไม่มีของ</p>'}</div></aside>
<div class=anvil>${t ? G().pic(t, 'show') : ''}</div><div class=lvtag>${t ? '+' + (t.lv | 0) : ''}</div><div class=pips>${t ? Array.from({ length: 10 }, (_, i) => `<i class="${i < (t.lv | 0) ? 'on' : ''} ${i === 4 || i === 9 ? 'ms' : ''}"></i>`).join('') : ''}</div><div class="flash ${fx === 'ok' ? 'go' : ''}"></div>${fx ? `<div class="res ${fx}">${fx === 'ok' ? 'สำเร็จ! +' + (t.lv | 0) : 'พลาด… ครั้งหน้า +10%'}</div>` : ''}
<section class=pn>${right}</section></div>`)
  }
  function hit() {
    const g = G().data(), t = G().by(fsel); if (!t || (t.lv | 0) >= 10) return
    const l = t.lv | 0, [o, n, gold] = cost(l); if (g.ore[o] < n || coins < gold) return
    g.ore[o] -= n; coins -= gold; try { persist() } catch {}
    const ok = Math.random() * 100 < Math.min(100, RATE[l] + (t.pf | 0) * 10)
    if (ok) { t.lv = l + 1; t.pf = 0; said = `✓ ${G().name(t)} +${t.lv}`; sfxPlay?.('levelup') } else { t.pf = (t.pf | 0) + 1; said = 'พลาด · ของไม่เสียหาย โอกาสครั้งหน้าสูงขึ้น 10%'; sfxPlay?.('ui_deny') }
    H.save(); try { frame().render?.() } catch {} fdraw(ok ? 'ok' : 'no')
  }
  return {
    open, draw, fight, sweep, done, forge, hit, isOpen, rd,
    back() { H.hub() }, fback() { G().open(-1) },
    fpick(id) { fsel = id; said = ''; fdraw() }, ffilter(k) { fflt = k; fdraw() },
  }
})()
window.Raid = Raid
// โรงสร้างอุปกรณ์เก่า (ของสะพาน) ปิดแล้ว · ปุ่มเดิมพามาหน้าอุปกรณ์ใหม่
if (window.H) H.atelier = () => Gear.open(-1)
