// Bag (Gear button): everything farmed, by category, with dismantle → reroll stones, option reroll, and auto-equip by set.
// Gear = boss gear the player has unlocked (adventure drops) + old loose items kept in the Build Studio bag.
const bagCats = [['all', 'ทั้งหมด'], ['drop', 'วัตถุดิบ'], ['weapon', 'อาวุธ'], ['armor', 'ชุดและเครื่องประดับ'], ['ore', 'แร่'], ['stone', 'หินตีบวก'], ['gem', 'อัญมณี'], ['box', 'กล่อง']]
const boxLabels = ['ทองแดง', 'เงิน', 'ม่วง', 'ทอง'], boxHues = ['#c98a5a', '#c9d6e6', '#c08cff', '#ffd46a']
let bagCat = 'all', bagPick = '', bagArmed = '', bagMsg = '', bagLast = null, bagView = 'items'
let autoHero = -1, autoBuild = -1, autoSet = null, autoFill = true, autoPlan = null

// Small drawn icons for materials (no image files needed).
const matIcon = {
  ore: '<svg viewBox="0 0 48 48"><path d="M8 32 14 16 26 10 38 16 42 30 30 40 14 40Z" fill="#7b6a5e" stroke="#e8c79a" stroke-width="2"/><path d="M14 16 22 24 26 10M22 24 30 40M22 24 42 30" stroke="#3d322c" stroke-width="2" fill="none"/><circle cx="31" cy="22" r="3" fill="#ffd686"/><circle cx="16" cy="31" r="2" fill="#ffd686"/></svg>',
  dust: '<svg viewBox="0 0 48 48"><path d="M24 6 27 21 42 24 27 27 24 42 21 27 6 24 21 21Z" fill="#fff4c4" stroke="#ffd686" stroke-width="1.5"/><path d="M37 8 38.5 12 42 13 38.5 14 37 18 35.5 14 32 13 35.5 12Z M11 32 12 35 15 36 12 37 11 40 10 37 7 36 10 35Z" fill="#ffd686"/></svg>',
  gem: '<svg viewBox="0 0 48 48"><path d="M10 18 18 8H30L38 18 24 42Z" fill="#5fc8ff" stroke="#e7f8ff" stroke-width="2"/><path d="M10 18H38M18 8 24 18 30 8M24 18V42M18 18 24 42 30 18" stroke="#1d6aa8" stroke-width="1.5" fill="none"/></svg>',
  stone: '<svg viewBox="0 0 48 48"><path d="M24 4 41 14V34L24 44 7 34V14Z" fill="#7f4fc9" stroke="#e8d5ff" stroke-width="2"/><path d="M24 4V24M7 14 24 24 41 14M24 24V44" stroke="#4b2a85" stroke-width="1.5"/><circle cx="17" cy="20" r="2.4" fill="#fff"/><circle cx="31" cy="20" r="2.4" fill="#fff"/><circle cx="24" cy="33" r="2.4" fill="#ffd686"/></svg>',
  clock: c => `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="17" fill="${c}" stroke="#fff" stroke-width="2"/><circle cx="24" cy="24" r="12" fill="#0f1a30"/><path d="M24 15V24L31 28" stroke="${c}" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M24 3V7M24 41V45M3 24H7M41 24H45" stroke="#fff" stroke-width="2"/></svg>`,
  eternal: '<svg viewBox="0 0 48 48"><path d="M24 4 41 14V34L24 44 7 34V14Z" fill="#c98f1f" stroke="#fff1c4" stroke-width="2"/><path d="M15 24C15 18 22 18 24 24S33 30 33 24 26 18 24 24 15 30 15 24Z" stroke="#fff6d8" stroke-width="3" fill="none"/></svg>',
  box: c => `<svg viewBox="0 0 48 48"><path d="M7 18H41V40H7Z" fill="${c}" stroke="#fff" stroke-width="2"/><path d="M5 11H43V19H5Z" fill="${c}" stroke="#fff" stroke-width="2"/><path d="M20 11V40M28 11V40" stroke="#5a3d20" stroke-width="2"/><rect x="21" y="22" width="6" height="7" fill="#ffd686" stroke="#5a3d20"/></svg>`,
}

function bagItemsAll() {
  const f = frame(), inv = H.inv(), meta = f.itemMeta, items = []
  for (const [id, q] of inv.drops) {
    const t = recipe(id, q)
    items.push({ key: 'r' + id + '-' + q, gear: true, relic: true, id, q, t, cat: t.k === 0 ? 'weapon' : 'armor', name: relicName(id), icon: gearImage(id), rarity: q })
  }
  f.bagItems().forEach((t, index) => items.push({ key: 'b' + index, gear: true, index, t, cat: t.k === 0 ? 'weapon' : 'armor', name: meta.slot[t.k] + ' · ' + meta.sets[t.j], icon: socketArt(t, t.k), rarity: t.r }))
  items.sort((a, c) => c.rarity - a.rarity || a.t.k - c.t.k || a.t.j - c.t.j)
  const mat = (key, cat, name, count, icon, note, actions = []) => count > 0 && items.push({ key, cat, name, count, icon, note, actions })
  mat('ore', 'ore', 'แร่ตีบวก', inv.ore, '<img src="'+itemArt(109)+'" alt="">', 'ใช้คู่กับผลึกที่โรงตีบวก เพิ่มพลังโจมตีและสกิลให้ทุกฮีโร่', [['ไปโรงตีบวก (เหมือง)', 'H.map(2)']])
  mat('dust', 'ore', 'ผงดาว', inv.dust, '<img src="'+itemArt(111)+'" alt="">', 'ได้จากมอนบนสะพานนิรันดร์ · แลก 10 ผง เป็นผลึก 2 ก้อน', [['แลกผงดาว 10 → ผลึก 2', 'H.exchange()', inv.dust < 10]])
  mat('gem', 'stone', 'ผลึก', inv.gem, '<img src="'+itemArt(110)+'" alt="">', 'หินตีบวกหลัก ใช้คู่กับแร่ที่โรงตีบวก', [['ไปโรงตีบวก (เหมือง)', 'H.map(2)']])
  mat('stones', 'stone', 'หินสุ่มออปชัน', inv.stones, matIcon.stone, 'ได้จากการย่อยอาวุธและชุด · ใช้สุ่มออปชันรองของอุปกรณ์ใหม่ (Rare 1 · Epic 2 · Legendary 3 ก้อนต่อครั้ง)', [['เลือกอุปกรณ์เพื่อสุ่มออปชัน', "bagCat='all';bagPick='';openBag()"]])
  ;['อดีต', 'ปัจจุบัน', 'อนาคต'].forEach((n, i) => mat('clock' + i, 'gem', 'หินกาลเวลา · ' + n, inv.clock[i], '<img src="'+itemArt(116 + i)+'" alt="">',
    ['ต้นรอบ 2 ฟื้น HP ทีมบนสะพาน', 'เริ่มระลอกด้วยโล่บนสะพาน', 'ตั้งแต่รอบ 3 ดาเมจเพิ่มบนสะพาน'][i] + ' · เสริมได้ 5 ขั้น' + (inv.era === i ? ' · กำลังใช้' : ''), [['ไปห้องนาฬิกา', 'H.boxes()']]))
  mat('eternal', 'gem', 'หินนิรันดร์', inv.eternal, '<img src="'+itemArt(119)+'" alt="">', 'เสริมหินกาลเวลาทุกสายที่มีอีกสูงสุด 5 ขั้น', [['ไปห้องนาฬิกา', 'H.boxes()']])
  // Monster drops and smelted ores (Forge)
  Object.entries(inv.stock || {}).forEach(([k, c]) => {
    if (/^m\d$/.test(k)) { const q = +k.slice(1); mat('ore' + k, 'drop', H.oreName(q), c, H.icoOre(q), 'หลอมจากวัตถุดิบมอนสเตอร์ที่โรงตีเหล็ก · ใช้กับกลีบเวลาจากสวนเวลาลอยฟ้าเพื่อทำอัญมณี', [['ทำอัญมณี', 'Gem.kind(' + q + ');Gem.open(\'make\')'], ['ไปโรงตีเหล็ก', 'H.smelt(' + q + ')']]) }
    else { const n = +k; mat('drop' + k, 'drop', H.dropName(n), c, H.icoDrop(n), 'ดรอปจาก' + H.monsters[n - 1] + ' · ใช้หลอมแร่ที่โรงตีเหล็ก', [['ดูในสมุดมอนสเตอร์', 'H.book(' + (n - 1) + ')'], ['ไปโรงตีเหล็ก', 'H.smelt()']]) }
  })
  for (const [k, n] of Object.entries(inv.chests)) {
    const [l, g] = k.split('-').map(Number)
    mat('box' + k, 'box', `กล่อง${boxLabels[g]} Lv.${l}`, n, '<img src="'+itemArt(120 + g)+'" alt="">', 'ได้จากการชนะระลอกบนสะพานนิรันดร์ · เปิดที่ห้องนาฬิกา', [['เปิดที่ห้องนาฬิกา', 'H.boxes()']])
  }
  return items
}

function openBag(msg = bagMsg) {
  bagMsg = ''
  if (bagView === 'auto') return autoEquipView()
  const inv = H.inv(), items = bagItemsAll(), f = frame()
  const shown = items.filter(it => bagCat === 'all' || it.cat === bagCat)
  if (!shown.some(it => it.key === bagPick)) bagPick = shown[0]?.key || ''
  const pick = items.find(it => it.key === bagPick)
  const count = c => items.filter(it => c === 'all' || it.cat === c).length
  const worn = it => it.gear ? f.wornBy(it.t) : []
  const tile = it => `<button class="tile ${it.gear ? 'r' + it.rarity : 'mat'}" aria-pressed="${it.key === bagPick}" title="${it.name}" onclick="bagPick='${it.key}';bagArmed='';openBag()">${it.icon}${it.gear ? `<span class=grade>${['R', 'E', 'L'][it.rarity]}</span>${worn(it).length ? '<span class=wear>สวม</span>' : ''}` : `<span class=qty>${it.count.toLocaleString('en-US')}</span>`}</button>`
  const spare = items.filter(it => it.gear && it.rarity === 0 && !worn(it).length)
  pop('bag', 'กระเป๋า · ของที่ฟาร์มมา', `<div id=bag>
<div class=bagTop><nav class=chips><button aria-pressed="true">กระเป๋า</button><button class=ngTab aria-pressed="false" onclick="Gear.open()">อาวุธและเกราะบทที่ 1 (${Gear.count()})</button><button aria-pressed="false" onclick="bagView='auto';openBag()">สวมอัตโนมัติตามเซ็ต</button></nav>
<div class=purse><span>เหรียญ ${coins.toLocaleString('en-US')}</span><span>แร่ ${inv.ore}</span><span>ผลึก ${inv.gem}</span><span>หินสุ่มออปชัน ${inv.stones}</span></div></div>
<div class=bagBody><nav class=bagCats>${bagCats.map(([c, n]) => `<button aria-pressed="${c === bagCat}" onclick="bagCat='${c}';bagPick='';openBag()">${n}<small>${count(c)}</small></button>`).join('')}</nav>
<div><div class=bagGrid>${shown.map(tile).join('') || `<div class=empty>ยังไม่มีของในหมวดนี้<br><small>อุปกรณ์เซ็ตดรอปจากบอสบนสะพานนิรันดร์ · แร่และผลึกจากเหมือง · อาวุธและเกราะบทที่ 1 อยู่แท็บด้านบน</small><br><br><button class=gold onclick="H.vaultPage()">ไปสะพานนิรันดร์</button></div>`}</div>
<div class=bagBulk>${spare.length && ['all', 'weapon', 'armor'].includes(bagCat) ? `ย่อยอุปกรณ์ Rare ที่ไม่มีใครสวม ${spare.length} ชิ้น → หินสุ่มออปชัน +${spare.length * inv.stoneValue[0]} ${bagArmed === 'bulk' ? '<button class=danger onclick="bagBulk()">ยืนยันย่อยทั้งหมด</button><button onclick="bagArmed=\'\';openBag()">ยกเลิก</button>' : '<button onclick="bagArmed=\'bulk\';openBag()">ย่อยทั้งหมด</button>'}` : ''}</div></div>
<aside class=bagSide>${pick ? (pick.gear ? gearSide(pick, worn(pick), inv) : matSide(pick)) : '<p class=note>เลือกของในกระเป๋าเพื่อดูรายละเอียด</p>'}<div class=msg role=status>${msg}</div></aside></div></div>`)
}

function gearSide(it, worn, inv) {
  const meta = frame().itemMeta, t = it.t, cost = inv.rerollCost[t.r], value = inv.stoneValue[t.r]
  const line = ([q, v], i) => `<div class="${i === 0 ? 'main' : bagLast && bagLast.key === it.key && !bagLast.old.some(o => o[0] === q && o[1] === v) ? 'new' : ''}"><span>${meta.stat[q]}</span><b>+${v}%</b></div>`
  const who = worn.map(([i, z]) => heroName(i) + ' ' + (z ? 'B' : 'A')).join(', ')
  return `<div class=hero><div class="tile r${t.r}">${it.icon}</div><div><h4>${it.name}</h4><small style="color:${['#9dcfff', '#e0a5ff', '#ffcd70'][t.r]}">${itemGrades[t.r]}</small> · <small>${meta.slot[t.k]}</small><br><small>เซ็ต ${meta.sets[t.j]} · 2 ชิ้น ${meta.stat[t.j]} +${meta.bonus[t.j]}%</small></div></div>
<div class=opts>${t.v.map(line).join('')}</div>
<p class=note>${worn.length ? 'สวมอยู่: ' + who : 'ยังไม่มีใครสวม'}${it.relic ? ' · ของจากบอสใส่ได้หลายตัวพร้อมกัน' : ''}</p>
<div class=act>
<button class=gold onclick="bagReroll('${it.key}')" ${inv.stones < cost ? 'disabled' : ''}>สุ่มออปชันรองใหม่ · ใช้หิน ${cost} (มี ${inv.stones})</button>
${bagArmed === it.key ? `<button class=danger onclick="bagDismantle('${it.key}')">ยืนยันย่อย${worn.length ? ' และถอดจาก ' + worn.length + ' Build' : ''}</button><button onclick="bagArmed='';openBag()">ยกเลิก</button>`
    : `<button onclick="bagArmed='${it.key}';openBag()">ย่อย → หินสุ่มออปชัน +${value}</button>`}
${it.relic ? `<button onclick="H.atelier(${it.id},${it.q})">สวมให้ฮีโร่ / ดูแหล่งดรอป</button>` : ''}
</div><p class=note>ออปชันหลัก (บรรทัดแรก) คงเดิมเสมอ · สุ่มเฉพาะออปชันรอง${it.relic ? ' · ถ้าย่อยแล้วบอสจะดรอปชิ้นนี้ได้อีก' : ''}</p>`
}

function matSide(it) {
  return `<div class=hero><div class="tile mat">${it.icon}</div><div><h4>${it.name}</h4><b style="color:var(--gold)">× ${it.count.toLocaleString('en-US')}</b></div></div>
<p class=note>${it.note}</p><div class=act>${it.actions.map(([label, cmd, off]) => `<button onclick="${cmd}" ${off ? 'disabled' : ''}>${label}</button>`).join('')}</div>`
}

function bagFind(key) { return bagItemsAll().find(it => it.key === key) }

function bagDismantle(key) {
  const it = bagFind(key)
  if (!it?.gear) return
  let got
  if (it.relic) { got = H.takeDrop(it.id, it.q); frame().dropRelic(it.id, it.q) }
  else { frame().dismantleBag(it.index); got = H.inv().stoneValue[it.t.r]; H.addStones(got) }
  bagArmed = ''; bagPick = ''; sfxPlay('forge')
  openBag(`ย่อย ${it.name} แล้ว · หินสุ่มออปชัน +${got}`)
}

function bagBulk() {
  const f = frame(), list = bagItemsAll().filter(it => it.gear && it.rarity === 0 && !f.wornBy(it.t).length)
  let got = 0
  for (const it of list.filter(x => x.relic)) { got += H.takeDrop(it.id, it.q) }
  const loose = list.filter(x => !x.relic).sort((a, c) => c.index - a.index)
  for (const it of loose) { f.dismantleBag(it.index); got += H.inv().stoneValue[0] }
  if (loose.length) H.addStones(loose.length * H.inv().stoneValue[0])
  bagArmed = ''; bagPick = ''; sfxPlay('forge')
  openBag(`ย่อย ${list.length} ชิ้น · หินสุ่มออปชัน +${got}`)
}

// New sub-options: same count as before, never the main stat, values within the grade's range.
function rollSubs(t) {
  const meta = frame().itemMeta, main = t.v[0][0], pool = meta.stat.map((_, q) => q).filter(q => q !== main), subs = []
  const [lo, hi] = [[.10, .18], [.14, .22], [.18, .26]][t.r]
  while (subs.length < t.v.length - 1) {
    const q = pool.splice(Math.floor(Math.random() * pool.length), 1)[0]
    subs.push([q, Math.max(1, Math.round(meta.bonus[q] * (lo + Math.random() * (hi - lo))))])
  }
  return subs
}

function bagReroll(key) {
  const it = bagFind(key), inv = H.inv()
  if (!it?.gear || !H.spendStones(inv.rerollCost[it.t.r])) return
  const subs = rollSubs(it.t)
  bagLast = { key, old: it.t.v.slice(1) }
  if (it.relic) { H.setRoll(it.id, it.q, subs); frame().refreshRelic(recipe(it.id, it.q)) }
  else frame().rerollBag(it.index, subs)
  sfxPlay('forge', { rate: 1.12 })
  openBag('สุ่มออปชันใหม่แล้ว · ค่าที่เปลี่ยนเป็นสีเขียว')
}

// ---------- Auto-equip by set ----------
function autoEquipView(msg = '') {
  const f = frame(), inv = H.inv(), meta = f.itemMeta
  const heroesList = [...inv.team, ...inv.owned.filter(i => !inv.team.includes(i))]
  if (!heroesList.includes(autoHero)) autoHero = heroesList[0]
  if (autoBuild < 0) autoBuild = H.buildFor(autoHero)
  const rec = f.recommendSets(autoHero)
  const relics = [0, 1, 2, 3, 4, 5].flatMap(k => H.availableGear(k)), loose = f.bagItems()
  const owned = j => new Set([...relics, ...loose].filter(t => t.j === j).map(t => t.k)).size
  if (autoSet === null) autoSet = rec.find(j => owned(j)) ?? -1
  const plan = f.planEquip(autoHero, autoBuild, autoSet, autoFill, relics)
  autoPlan = plan
  const name = t => !t ? 'ว่าง' : Number.isInteger(t.art) ? relicName(t.art) : meta.sets[t.j]
  const icon = (t, k) => socketArt(t, k)
  const changes = plan.picks.filter(p => p.change).length
  const setLine = plan.sets.map((n, j) => n >= 2 ? `${meta.sets[j]} ×${Math.floor(n / 2)} · ${meta.stat[j]} +${meta.bonus[j] * Math.floor(n / 2)}%` : '').filter(Boolean).join('<br>')
  const deltas = plan.diff.map((v, q) => v ? `<span class="${v < 0 ? 'neg' : ''}">${meta.stat[q]} ${v > 0 ? '+' : ''}${v}${q > 3 && q !== 15 && q !== 16 ? '%' : ''}</span>` : '').join('')
  pop('bag', 'สวมอัตโนมัติ · เลือกเซ็ตแล้วกดปุ่มเดียว', `<div id=bag>
<div class=bagTop><nav class=chips><button aria-pressed="false" onclick="bagView='items';openBag()">กระเป๋า</button><button aria-pressed="true">สวมอัตโนมัติตามเซ็ต</button></nav>
<div class=chips>${[0, 1].map(z => `<button aria-pressed="${z === autoBuild}" onclick="autoBuild=${z};autoEquipView()">Build ${z ? 'B' : 'A'}</button>`).join('')}</div></div>
<h3>1. เลือกฮีโร่ <small>${heroName(autoHero)} · ${heroRoleName(autoHero)}</small></h3>
<div class=heroPick>${heroesList.map(i => `<button aria-pressed="${i === autoHero}" onclick="autoHero=${i};autoBuild=H.buildFor(${i});autoSet=null;autoEquipView()"><canvas width=48 height=48 data-pic=${i}></canvas>${heroName(i)}</button>`).join('')}</div>
<div class=autoGrid><section>
<h3>2. เลือกเซ็ต <small>ใส่เซ็ตเดียวกันทุก 2 ชิ้นได้โบนัส · ป้าย "แนะนำ" เลือกตามบทบาทของ ${heroName(autoHero)}</small></h3>
<div class=setGrid><button aria-pressed="${autoSet === -1}" onclick="autoSet=-1;autoEquipView()"><b>ไม่สนเซ็ต</b><small>เลือกชิ้นที่ค่าดีที่สุดทุกช่อง</small></button>
${meta.sets.map((n, j) => `<button class="${rec.includes(j) ? 'rec' : ''}" aria-pressed="${autoSet === j}" onclick="autoSet=${j};autoEquipView()" ${owned(j) ? '' : 'disabled'}><b>${n}</b><small>2 ชิ้น · ${meta.stat[j]} +${meta.bonus[j]}%</small><small>มี ${owned(j)}/6 ช่อง</small></button>`).join('')}</div>
<label class=switch><input type=checkbox ${autoFill ? 'checked' : ''} onchange="autoFill=this.checked;autoEquipView()"> ช่องที่ไม่มีของเซ็ตนี้ ให้ใส่ชิ้นที่ดีที่สุดแทน</label>
</section><aside class=bagSide>
<h4>3. ตรวจก่อนสวม</h4>
<div class=plan>${plan.picks.map(p => `<div class="slot ${p.change ? 'changed' : ''}"><div class="tile ${p.t ? 'r' + p.t.r : 'mat'}">${icon(p.t, p.k)}</div><small>${meta.slot[p.k]}</small><b>${name(p.t)}</b></div>`).join('')}</div>
<p class=note>${setLine || 'ยังไม่ได้โบนัสเซ็ต'}</p>
<div class=deltas>${deltas || '<small>ค่าสถานะเท่าเดิม</small>'}</div>
<button class=gold onclick="autoApply()" ${changes ? '' : 'disabled'}>${changes ? `สวมทั้งหมด · เปลี่ยน ${changes} ชิ้น` : 'ใส่ชุดนี้อยู่แล้ว'}</button>
<button onclick="openBuild(2,${autoHero})">ปรับเองทีละช่อง</button><button onclick="skillCodex(${autoHero})">ดูสกิลของ ${heroName(autoHero)}</button>
<div class=msg role=status>${msg}</div></aside></div></div>`)
  paintPortraits($('bag'))
  $('bag').querySelector('.heroPick [aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}

function autoApply() {
  const n = frame().applyEquip(autoHero, autoBuild, autoPlan)
  sfxPlay('equip')
  autoEquipView(`✓ ${heroName(autoHero)} Build ${autoBuild ? 'B' : 'A'} สวมใหม่ ${n} ชิ้น`)
}
