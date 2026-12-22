// UI 2 (ตัวอย่าง เปิดด้วย ?ui=2): การ์ดล็อบบี้วาดด้วยโค้ดแทนภาพตัด ตัวละครในกล่องร้านค้า/ตั้งค่า/รายวัน และช่องว่างในกระเป๋า
(()=>{if(!/[?&]ui=2/.test(location.search))return
  document.documentElement.classList.add('ui2')
  const l=document.createElement('link');l.rel='stylesheet';l.href='css/ui2.css?v=4';document.head.append(l)
  const P=(x,y,w,h)=>`left:${x/16.72}%;top:${y/9.41}%;width:${w/16.72}%;height:${h/9.41}%`,ic=n=>`assets/ui/lob/${n}.webp?v=1`,$=q=>document.querySelector(q)
  const BN=[['สะพาน','assets/ui/bg-bridge.webp'],['สวน','garden/pvp/far.webp'],['อัญเชิญ','assets/ui/bg-hero.webp'],['หอคอย','assets/ui/bg-tower.webp']]
  function lobby(){const L=$('#lobL'),R=$('#lobR');if(!L||!R)return
    if(!$('.u2pro')){const d=document.createElement('div');d.className='u2pro';d.innerHTML=`<img src="${ic('kiran')}" alt=""><b></b>`;d.querySelector('b').textContent=localStorage.getItem('hf-name')||'ผู้เฝ้าเข็มวินาที';L.prepend(d)
      R.insertAdjacentHTML('afterbegin',`<div class="u2card ch" style="${P(1262,250,388,122)};background-image:url(assets/story/map.webp?v=3)"><b></b><small></small><img src="${ic('kiran')}" alt=""></div><div class="u2card pvp" style="${P(1262,390,388,106)};background-image:url(garden/pvp/far.webp)"><b>PvP 5v5</b><small>ศึกชิงเวลา · เล่นกับเพื่อน</small><img src="${ic('pvp')}" alt=""></div><div class="u2med" style="${P(1292,512,156,166)}"><img src="${ic('heroes')}" alt=""><b>Heroes</b></div><div class="u2med" style="${P(1467,512,156,166)}"><img src="${ic('summon')}" alt=""><b>Summon</b></div>`)}
    const s=$('#lobStage')?.textContent.trim()||'',c=$('.u2card.ch'),n=s.match(/^(\d+)-/)?.[1]||1,b='Chapter '+n;if(c.children[0].textContent!==b)c.children[0].textContent=b;if(c.children[1].textContent!==s)c.children[1].textContent=s
    const B=$('#lobBanner');if(B){const lab=B.getAttribute('aria-label')||'',u=(BN.find(x=>lab.includes(x[0]))||BN[0])[1],v=`linear-gradient(90deg,#070d29e0,#070d2966 60%,#070d2911),url(${u})`;if(B.dataset.u!==u){B.dataset.u=u;B.style.backgroundImage=v}const st=B.querySelector('strong');if(st&&!st.textContent)st.textContent=lab}}
  lobby();setInterval(()=>{if(!$('#city')?.hidden)lobby()},500)
  // กล่องเล็ก
  const VN=t=>/พิโก|ร้าน/.test(t)?'P':/รายวัน/.test(t)?'L':/เสียง|ตั้งค่า/.test(t)?'N':''
  const body=$('#bodyPanel')
  function dress(){const p=$('#panel'),small=p.classList.contains('scSmall'),who=small?VN($('#ttl').textContent):'';p.classList.toggle('hasVn',!!who);let v=p.querySelector('.u2vn')
    if(!who)v?.remove();else{if(!v){v=document.createElement('i');v.className='u2vn';p.append(v)}if(v.dataset.w!==who){v.dataset.w=who;v.style.cssText=`background-image:url(assets/vn/${who}.webp);--ar:${{P:1376,L:1458,N:1422}[who]/2324}`}}
    const g=$('#bag .bagGrid');if(g&&!g.querySelector('.u2slot')&&!g.querySelector('.empty')){const n=g.childElementCount,want=Math.max(0,60-n);g.insertAdjacentHTML('beforeend','<i class="u2slot"></i>'.repeat(want))}
    const sd=$('#bag .bagSide'),pk=$('#bag .tile[aria-pressed=true]');if(sd&&pk&&!sd.querySelector('.u2art')){const a=pk.querySelector('img,.ico,i,svg');if(a){const d=document.createElement('div');d.className='u2art';d.append(a.cloneNode(true));sd.prepend(d)}}
    const h=$('#ngp .hs [aria-pressed=true]');if(h){const i=+h.dataset.h,r=$('#ngp .hr');r.style.setProperty('--hx',i%10/9*100+'%');r.style.setProperty('--hy',Math.floor(i/10)/4*100+'%')}
    // เปิดอุปกรณ์มาแล้วแสดงชิ้นแรกเลย (ยกเว้นตอนกำลังสอน)
    const f=$('#ngp .bag>button');if(f&&!$('#ngp .bag>button.on')&&!($('#tutor')&&!$('#tutor').hidden)&&!dress.b){dress.b=1;f.click();dress.b=0}}
  new MutationObserver(()=>requestAnimationFrame(dress)).observe(body,{childList:true,subtree:false});new MutationObserver(()=>requestAnimationFrame(dress)).observe($('#panel'),{attributes:true,attributeFilter:['class','open']})
})()
