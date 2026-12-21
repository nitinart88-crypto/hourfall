// Skills codex (Skills button): every hero's skills with icon, what it does now and what it does at max level.
// Battle skills come from the adventure module (H.codexDeck), build-path skills from the Build Studio (codexBuild).
const roleNames = ['โจมตี', 'แทงก์', 'จอมเวท', 'ฮีล', 'ซัพพอร์ต']
let codexHero = 0, codexRole = 'ทั้งหมด'

function heroRoleName(i) { return rareLike(i) ? roleNames[frame().codexBuild(i, 0).role] : legends[i - 15][2] }
function heroLabel(i) { return rareLike(i) ? heroName(i) : legends[i - 15][0] }

// Portrait thumbnails come from the gallery's paintHero (full art for heroes, atlases for SR/SSR).
function paintPortraits(root) {
  root.querySelectorAll('canvas[data-pic]').forEach(c => paintHero(c, +c.dataset.pic, true))
}

// หน้า Skills เดิม (คลังสกิลทุกตัวละคร) ซ้ำกับหน้าฝึกฝน · ปุ่มสกิลทุกที่เปิดหน้าฝึกฝน (openBuild แท็บ 1) แทน
function skillCodex(i) { return openBuild(1, i ?? (typeof selected === 'number' ? selected : 0)) }
function skillCodexOld(i = codexHero) {
  codexHero = i
  const all = [...Array(30).keys(), ...normalIds]
  const shown = all.filter(j => codexRole === 'ทั้งหมด' || heroRoleName(j) === codexRole)
  if (!shown.includes(i) && shown.length) return skillCodexOld(shown[0])
  const owned = H.inv().owned
  const item = j => `<button aria-pressed="${j === i}" onclick="skillCodex(${j})"><canvas width=48 height=48 data-pic=${j}></canvas><span><b>${heroLabel(j)}</b><small>${heroRoleName(j)}${rareLike(j) ? ' · ★' + H.starAt(j) + (owned.includes(j) ? '' : ' · ยังไม่มี') : ''}</small></span></button>`
  const list = shown.filter(j => j < 15).map(item).join('') +
    (shown.some(isNormal) ? '<div class=sep>Normal</div>' + shown.filter(isNormal).map(item).join('') : '') +
    (shown.some(isLegend) ? '<div class=sep>SR / SSR · ตัวอย่าง</div>' + shown.filter(isLegend).map(item).join('') : '')
  pop('codex', 'Skills · คลังสกิลทุกตัวละคร', `<div id=codex>
<nav class=chips>${['ทั้งหมด', ...roleNames].map(r => `<button aria-pressed="${r === codexRole}" onclick="codexRole='${r}';skillCodex()">${r}</button>`).join('')}</nav>
<div class=cxBody><aside class=cxList>${list}</aside><section class=cxMain>${rareLike(i) ? codexHeroPage(i) : codexLegendPage(i)}</section></div></div>`)
  paintPortraits($('codex'))
  $('codex').querySelector('.cxList [aria-pressed=true]')?.scrollIntoView({ block: 'nearest' })
}

function codexHead(i, right) {
  return `<header class=cxHead><canvas width=240 height=240 data-pic=${i}></canvas>
<div><h2>${heroLabel(i)}</h2><div class=meta>${rareLike(i) ? gradeBadge(i) : `<b style="color:${ranks[gradeOf(i - 15)]}">${gradeOf(i - 15)}</b> ${emblem(affinity[i])}`}<span>${heroRoleName(i)}</span><span>${isNormal(i) ? '' : rareLike(i) ? people[i].title : legends[i - 15][1]}</span></div></div>${right}</header>`
}

function codexHeroPage(i) {
  const d = H.codexDeck(i), b = H.buildFor(i), x = frame().codexBuild(i, b)
  const stars = `<div class=cxStars>${'★'.repeat(d.z)}${'☆'.repeat(10 - d.z)}<small>ดาว ${d.z}/10 · พลังสกิล +${d.z * 4}% · สูงสุด +40%</small></div>`
  const battle = d.skills.map((v, j) => `<article class=cxCard>
<div class=top>${v.pic}<div><b>${v.name}</b><span class=kind style="color:${v.color}">${v.icon} ${v.word} · Lv.${v.lv} · CD ${v.cd} วิ</span></div></div>
<p>${v.note}</p>
<div class=lvl><span>ตอนนี้ ★${d.z}</span><b>${v.amount ? `${v.rateNow}% ${v.stat} · ≈ ${v.amount.toLocaleString('en-US')}` : 'ผลคงที่'}</b>
<div class=meter><i style="width:${d.z * 10}%"></i></div>
<span class=max>★10 สูงสุด</span><b class=max>${v.amount ? `${v.rateMax}% ${v.stat} · ≈ ${v.amountMax.toLocaleString('en-US')}` : 'ผลคงที่'}</b></div>
</article>`).join('') + `<article class=cxCard>
<div class=top>${spell(i, 2, 64)}<div><b>${d.passive.name}</b><span class=kind style="color:#7cebd0">✦ ติดตัว · ทำงานเอง</span></div></div>
<div class=lvl><span>ตอนนี้ ★${d.z}</span><b>${d.passive.now}</b><div class=meter><i style="width:${d.z * 10}%"></i></div>
<span class=max>★10 สูงสุด</span><b class=max>${d.passive.max}</b></div></article>`

  const on = a => a.lv ? `<span class=tagOn>ใช้อยู่ Lv.${a.lv}</span>` : ''
  const paths = x.rare ? `<div class=cxPath><header>Active 6 แบบ<small>เลือก 3</small></header>${x.actives.map(a => `<div class="cxRow ${a.lv ? 'on' : ''}">${skPic(i, a.slot, 44)}<div><b>${a.name}</b>${on(a)}<small>${a.target} · CD ${a.cd} วิ</small></div><div class=up>${a.note}<small><em>Lv.5</em> ${a.max}</small></div></div>`).join('')}</div>
<div class=cxPath><header>Passive 6 แบบ<small>เลือก 3</small></header>${x.passives.map(a => `<div class="cxRow ${a.lv ? 'on' : ''}">${pvPic(a.icon, 44)}<div><b>${a.name}</b>${on(a)}<small>สาย${a.cat}</small></div><div class=up>Lv.1 ${a.stat} +${a.from}% → <em>Lv.5 ${a.stat} +${a.to}%</em></div></div>`).join('')}</div>` : x.paths.map((name, p) => {
    const rows = [...x.actives.filter(a => Math.floor(a.slot / 2) === p).map(a => `<div class="cxRow ${a.lv ? 'on' : ''}">${spell(i, a.slot, 42, true)}<div><b>${a.name}</b>${a.lv ? `<span class=tagOn>ใช้อยู่ Lv.${a.lv}</span>` : ''}<small>Active · ${a.kind} · CD ${a.cd}${a.note ? ' · ' + a.note : ''}</small></div>
<div class=up>Lv.1 ${a.from}% ${a.stat} → <em>Lv.5 ${a.to}% ${a.stat}</em><small>${a.max}${a.lv ? ' (ตอนนี้ ' + a.now.split(' ').pop() + ')' : ''}</small></div></div>`),
      ...x.passives.filter(a => Math.floor(a.slot / 2) === p).map(a => `<div class="cxRow ${a.lv ? 'on' : ''}">${spell(i, a.slot, 42, true)}<div><b>${a.name}</b>${a.lv ? `<span class=tagOn>ใช้อยู่ Lv.${a.lv}</span>` : ''}<small>Passive · เพิ่มค่าสถานะ</small></div>
<div class=up>Lv.1 ${a.stat} +${a.from}% → <em>Lv.5 ${a.stat} +${a.to}%</em></div></div>`)]
    return `<div class=cxPath><header>${name}<small>สาย ${p + 1}</small></header>${rows.join('')}</div>`
  }).join('')

  return codexHead(i, stars) + `
<h3>สกิลที่ใช้สู้อยู่ <small>มาจาก Build ${b ? 'B' : 'A'} · Story กับหอคอยใช้ 2 อัน สะพานใช้ครบ 3 · อัปดาวด้วยตัวซ้ำ</small></h3>
<div class=cxCards>${battle}</div>
<h3>สกิลทั้งหมด <small>เลือก Active 3 + Passive 3 · ใช้ SP อัป Lv.1–5 · Passive ชื่อเดียวกันให้ผลเดียวกันทุกตัว</small></h3>
<div class=cxPaths>${paths}</div>
<div class=cxActions><button class=gold onclick="openBuild(0,${i})">อัปสกิล Build</button><button onclick="autoHero=${i};autoBuild=H.buildFor(${i});autoSet=null;bagView='auto';openBag()">อุปกรณ์ · สวมอัตโนมัติ</button><button onclick="gallery(${i})">หน้าฮีโร่</button><button onclick="H.arrange(Math.max(0,H.currentTeam().indexOf(${i})))">อัปดาว / จัดทีม</button></div>
<p class=cxNote>ตัวเลข ≈ คำนวณจากค่าสถานะ Build ปัจจุบันและโรงตีบวก +${d.rank} · ★10 คิดจากค่าสถานะเท่าเดิม</p>`
}

function codexLegendPage(i) {
  const [, , , stat, row, story, t1, d1, c1, t2, d2, c2, t3, d3] = legends[i - 15]
  const cards = [[t1, d1, c1], [t2, d2, c2], [t3, d3]].map(([t, desc, cd], j) => `<article class=cxCard>
<div class=top>${spell(i, j, 64)}<div><b>${t}</b><span class=kind style="color:${j === 2 ? '#7cebd0' : '#ffd686'}">${j === 2 ? '✦ ติดตัว' : 'Active' + (cd ? ' · CD ' + cd : '')}</span></div></div><p>${desc}</p></article>`).join('')
  return codexHead(i, `<div class=cxStars><small>${stat} · แถว${row}</small></div>`) + `
<h3>สกิล <small>ตัวละครตัวอย่าง · ยังไม่มีระบบอัปเลเวล</small></h3><div class=cxCards>${cards}</div><p class=cxNote>${story}</p>`
}
