// ล็อบบี้จอกว้าง: ฉากหลัง city-lobby-wide.webp (ไม่มี UI) เต็มจอแบบ cover
// UI ที่ตัดจากภาพ (city-lobby-ui.webp) และปุ่ม/ตัวเลขทั้งหมดวางในกล่องพิกัดภาพเดิม 1672x941 สองกล่อง
// กล่องซ้ายชิดขอบซ้าย กล่องขวาชิดขอบขวา จึงอยู่มุมจอเสมอ ส่วนจุดที่ผูกกับตัวละคร/ตะเกียงอยู่ในกล่องฉาก (#lobArtIn)
(()=>{const city=document.getElementById('city');if(!city)return
  const mk=(id,p)=>{const d=document.createElement('div');d.id=id;(p||city).prepend(d);return d}
  const R=mk('lobR'),L=mk('lobL'),art=mk('lobArt'),artIn=document.createElement('div');artIn.id='lobArtIn';art.append(artIn)
  // แถบทรัพยากร (เวลา/เหรียญ/อัญมณี) วาดเอง ตัวเลขจริงอยู่ใน #lobEnergy #balance #hudGem ที่วางทับ
  R.insertAdjacentHTML('beforeend',[['time',890],['gold',1094],['gem',1296]].map(([k,x],i)=>'<div class="lobRes" style="left:'+x/16.72+'%;top:'+25/9.41+'%;width:'+[190,188,186][i]/16.72+'%;height:'+46/9.41+'%"><img src="assets/ui/res/'+k+'.webp?v=1" alt=""><b class=lobPlus></b></div>').join(''))
  const ART=new Set(['Kiran','Nima','Clock'])
  // ป้ายเมนูซ้ายเป็นตัวหนังสือจริง (ภาพตัดตัวหนังสือบนพื้นดอกไม้ไม่คม)
  const LBL={Quests:'Quest',Shop:'Shop',Tower:'Tower',Training:'Training',Music:'Music',Team:'Team',Gear:'Bag',Skills:'Skills',Forge:'Forge',Garden:'Garden',Adventure:'Adventure'},BOT=new Set(['Team','Gear','Skills','Forge','Garden','Adventure'])
  function place(el){if(!(el instanceof HTMLElement)||el.parentNode!==city||/^lob(L|R|Art)$/.test(el.id))return
    const cs=getComputedStyle(el);if(cs.position!=='absolute')return
    let x=parseFloat(el.style.left);if(!el.style.left.endsWith('%')){x=cs.left.endsWith('%')?parseFloat(cs.left):parseFloat(cs.left)/(city.clientWidth||1)*100}
    if(!isFinite(x))return
    const lab=el.getAttribute('aria-label')
    if(LBL[lab]&&!el.querySelector('.lobLbl'))el.insertAdjacentHTML('beforeend','<span class="lobLbl'+(BOT.has(lab)?' bot':'')+(lab==='Adventure'?' adv':'')+'">'+LBL[lab]+'</span>')
    const toArt=ART.has(lab)||el.classList.contains('lobPetal')||(el.classList.contains('lobGlow')&&x<70)
    ;(toArt?artIn:x<50?L:R).append(el)}
  const sweep=()=>[...city.children].forEach(place)
  sweep();new MutationObserver(sweep).observe(city,{childList:true})
  addEventListener('load',sweep)})()
