// ล็อบบี้จอกว้าง: ฉากหลัง city-lobby-wide.webp (ไม่มี UI) เต็มจอแบบ cover
// แบนเนอร์/โปรไฟล์/โลโก้ที่ตัดจากภาพอยู่ใน city-lobby-ui.webp ส่วนไอคอนเมนู แถบทรัพยากร จดหมาย ตั้งค่า ลูกศร จุดหน้า
// ใช้ไอคอนวาดมือชุด assets/ui/lob (HOURFALL-Painted-Icons) วางตามแบบ HOURFALL-Painted-Lobby
// ทุกอย่างวางในกล่องพิกัดภาพเดิม 1672x941 สองกล่อง: #lobL ชิดซ้ายจอ #lobR ชิดขวาจอ จุดตัวละคร/ตะเกียงอยู่ใน #lobArtIn
(()=>{const city=document.getElementById('city');if(!city)return
  const mk=id=>{const d=document.createElement('div');d.id=id;city.prepend(d);return d}
  const R=mk('lobR'),L=mk('lobL'),art=mk('lobArt'),artIn=document.createElement('div');artIn.id='lobArtIn';art.append(artIn)
  const at=(x,y,w,h)=>'left:'+x/16.72+'%;top:'+y/9.41+'%;width:'+w/16.72+'%;height:'+h/9.41+'%'
  const ic=n=>'assets/ui/lob/'+n+'.webp?v=1'
  const ART=new Set(['Kiran','Nima','Clock'])
  // [ปุ่ม(aria-label), ไอคอน, ป้าย, กรอบกด x,y,w,h, ชุด]
  const MENU=[['Quests','quest','Quest'],['Shop','shop','Shop'],['Tower','tower','Tower'],['Training','training','Training'],['Music','music','Music']].map((m,i)=>[...m,[18,167+i*103,210,96],'side'])
  const BOT=[['Team','team','Team',971],['Gear','bag','Bag',1088],['Skills','skills','Skills',1206],['Forge','forge','Forge',1316],['Garden','garden','Garden',1434],['Adventure','adventure','Adventure',1566]].map(([a,b,c,x])=>[a,b,c,a==='Adventure'?[x-66,752,132,176]:[x-56,772,112,156],'bot'+(a==='Adventure'?' adv':'')])
  const TOP=[['Mail','mail',null,[1470,22,66,66],'top'],['Settings','settings',null,[1576,20,68,70],'top']]
  const LAY=new Map([...MENU,...BOT,...TOP].map(r=>[r[0],r]))
  // แถบทรัพยากร: ไอคอนนาฬิกา/เหรียญ/อัญมณี + ปุ่มบวก ตัวเลขจริงคือ #lobEnergy #balance #hudGem ที่ย้ายมาวางทับ
  const RES=[['time',744,'Energy','lobEnergy'],['gold',982,'Gold','balance'],['gem',1221,null,'hudGem']],RW=218,RY=30,RH=52
  R.insertAdjacentHTML('beforeend',RES.map(([k,x])=>'<div class="lobRes" style="'+at(x,RY,RW,RH)+'"><img src="'+ic(k)+'" alt=""><img class=lobPlus src="'+ic('add')+'" alt=""></div>').join('')
    +'<div class=lobBotBg></div>')
  function lay(el){const lab=el.getAttribute('aria-label'),r=LAY.get(lab)
    if(r&&!el.dataset.lay){el.dataset.lay=1;const [,icon,text,[x,y,w,h],kind]=r;el.style.cssText=at(x,y,w,h);el.classList.add('lobIc');kind.split(' ').forEach(c=>el.classList.add(c))
      el.insertAdjacentHTML('beforeend','<img class=lobImg src="'+ic(icon)+'" alt="">'+(text?'<span class=lobLbl translate=no>'+text+'</span>':'')+(kind!=='top'?'<img class=lobDiv src="'+ic('divider')+'" alt="">':''))}
    const q=RES.find(z=>(lab&&z[2]===lab)||z[3]===el.id)
    if(q&&!el.dataset.lay){el.dataset.lay=1;const x=q[1];el.style.cssText=q[2]===lab?at(x,RY,RW,RH):at(x+56,RY,RW-104,RH);el.classList.add('lobResN')}
    if(el.classList.contains('lobArr')&&!el.dataset.lay){el.dataset.lay=1;const nx=el.getAttribute('aria-label').includes('ถัด');el.style.cssText=at(nx?1640:1186,142,32,58);el.innerHTML='<img class=lobImg src="'+ic(nx?'next':'prev')+'" alt="">'}}
  function place(el){if(!(el instanceof HTMLElement)||el.parentNode!==city||/^lob(L|R|Art)$/.test(el.id))return
    const cs=getComputedStyle(el);if(cs.position!=='absolute')return
    let x=parseFloat(el.style.left);if(!el.style.left.endsWith('%')){x=cs.left.endsWith('%')?parseFloat(cs.left):parseFloat(cs.left)/(city.clientWidth||1)*100}
    if(!isFinite(x))return
    const lab=el.getAttribute('aria-label')
    const toArt=ART.has(lab)||el.classList.contains('lobPetal')||(el.classList.contains('lobGlow')&&x<70)
    ;(toArt?artIn:x<50?L:R).append(el);lay(el)}
  const sweep=()=>{[...city.children].forEach(place);[...L.children,...R.children].forEach(lay)
    // ปุ่มรางวัลรายวัน (js/daily.js) ย้ายลงใต้เมนูซ้าย
    const d=L.querySelector('#lobDaily');if(d&&!d.dataset.lay){d.dataset.lay=1;d.style.cssText=at(26,694,150,66)}}
  sweep();new MutationObserver(sweep).observe(city,{childList:true})
  addEventListener('load',sweep)})()
