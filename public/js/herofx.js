// เอฟเฟกต์สกิลฮีโร่จากชุด HOURFALL Motion-21 (ภาพจากผู้เล่น) · assets/fx/hero-fx.webp = 14 เอฟเฟกต์ รวม 244 เฟรม ช่องละ 176px 23 คอลัมน์ 25 fps
// เลือกเอฟเฟกต์จากชนิดสกิล (SK_TYPE) และธาตุของฮีโร่ · พื้น = วางจุดฐานที่เท้าเป้า · ตัว = วางกลางลำตัว
const HeroFX=(()=>{
  const C=176,COLS=23,FPS=25,cells=[]
  // ตัดทุกเฟรมเป็นภาพย่อยแยกตอนโหลด (นอกเธรดหลัก) · วาดจากแผ่นใหญ่ตรง ๆ ทำให้เกมกระตุกตอนใช้สกิล
  loadBitmap('assets/fx/hero-fx.webp?v=2').then(im=>Promise.all(Array.from({length:244},(_,n)=>createImageBitmap(im,n%COLS*C,Math.floor(n/COLS)*C,C,C).then(b=>{cells[n]=b},()=>{cells[n]=cropCell(im,n%COLS*C,Math.floor(n/COLS)*C,C,C)}))).then(()=>im.close?.())).catch(()=>{})
  // [เฟรมแรก, จำนวนเฟรม, จุดฐานในช่อง (0-1) ถ้าเป็นเอฟเฟกต์บนพื้น, ขนาด]
  const E={Lightning:[0,12,.86,1.2],PinkBeacon:[12,24,.74,1.15],Explosion:[36,16,0,1.15],Portal:[52,24,0,1],GoldenBeacon:[76,24,.72,1.15],MagicCircle:[100,24,.56,1.2],
    Splash:[124,16,.8,1.1],IceSpikes:[140,16,.8,1.15],EarthSpikes:[156,16,.84,1.2],Smoke:[172,16,0,1.1],DustRing:[188,16,.78,1.2],ImpactRing:[204,12,0,1],StarHit:[216,12,0,1],DustPuffs:[228,16,0,1.1]}
  // ธาตุ 0 ดิน 1 น้ำ 2 ลม 3 ไฟ 4 แสง 5 มืด → เอฟเฟกต์ของสกิลโจมตีหลายเป้า (wave)
  const WAVE=['EarthSpikes','Splash','DustPuffs','Explosion','StarHit','Portal']
  const BLUNT=['bash','hammer']
  // แก้รายสกิลที่ชนิดสกิลกับภาพไม่เข้ากัน · 'ฮีโร่-ช่องสกิล'
  const OVR={'4-4':'DustRing','5-3':'ImpactRing','12-4':'Lightning','13-4':'EarthSpikes','14-1':'DustRing','14-5':'Portal'}
  function pick(type,el,basic,hero,slot){const o=OVR[hero+'-'+slot];if(o)return o
    switch(type){
      case 'hit':return BLUNT.includes(basic)?'ImpactRing':'StarHit'
      case 'break':return 'ImpactRing'
      case 'crush':return 'EarthSpikes'
      case 'stun':return 'Lightning'
      case 'freeze':return 'IceSpikes'
      case 'blizzard':return 'MagicCircle'
      case 'wave':return WAVE[el]||'StarHit'
      case 'drain':return 'Portal'
      case 'poison':return 'Smoke'
      case 'burn':return 'Explosion'
      case 'ward':return 'GoldenBeacon'
      case 'front':return 'DustRing'
      case 'heal':case 'mend':return 'PinkBeacon'}
    return ''}
  // list = เป้าทั้งหมดของจังหวะนี้ · big(u) = เป้าตัวใหญ่
  function play(a,key,list,big){const e=E[key];if(!e)return;const now=performance.now()
    list.forEach((u,q)=>{const B=big(u)?1.35:1,sz=128*e[3]*B;(a.hfx||=[]).push({e,x:u.x+(u.foe?-4:4),y:e[2]?u.y+4:u.y-(big(u)?78:50),sz,at:now+q*45})})}
  function draw(g,a,now,sp=1){if(!a.hfx?.length)return
    a.hfx=a.hfx.filter(o=>{const f=Math.floor((now-o.at)/1000*FPS*sp);if(f>=o.e[1])return false;const b=cells[o.e[0]+f];if(f<0||!b)return true
      const ay=o.e[2]||.5
      g.save();g.imageSmoothingEnabled=true;g.drawImage(b,o.x-o.sz/2,o.y-o.sz*ay,o.sz,o.sz);g.restore();return true})}
  return {pick,play,draw,E}
})()
