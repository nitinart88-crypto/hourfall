// Lobby core: audio, panels, gold, item recipes, elements, rules.
const $=id=>document.getElementById(id),frame=()=>world.contentWindow,heroName=i=>people[i].key.slice(3)
let album=0,sfx=.24,ctx,idx=-1,view='',selected=0,match=null,heroesDone=[],coins=1000,claimed=false,teamDone=false,daily={day:-1,n:0}
{let p=Save.load('chronos-city-v1',v=>v&&typeof v==='object'&&!Array.isArray(v));if(p){
 if(Array.isArray(p.heroesDone))heroesDone=p.heroesDone.filter(i=>Number.isInteger(i)&&i>=0&&i<15)
 if(Number.isFinite(p.coins)&&p.coins>=0)coins=Math.floor(p.coins)
 claimed=p.claimed===true;teamDone=p.teamDone===true
 if(p.daily&&Number.isInteger(p.daily.day)&&Number.isFinite(p.daily.n))daily={day:p.daily.day,n:p.daily.n}}}
function quoteGold(n){let today=Save.today();if(today>daily.day)daily={day:today,n:0};return Math.min(n,Math.max(0,1200-daily.n))}
function rewardGold(n){let g=quoteGold(n);coins+=g;daily.n+=g;persist();return g}
function balanceNow(){balance.textContent=coins.toLocaleString("en-US")}balanceNow();function persist(){balanceNow();Save.store('chronos-city-v1',{heroesDone,coins,claimed,teamDone,daily})}
let audio=new Audio();audio.loop=true;audio.volume=.6
let options=music.map((m,z)=>'<option value="'+z+'">'+m.lang+' · '+m.title+'</option>').join('')
tracks.innerHTML=startSong.innerHTML=options
// เสียงเหตุการณ์ทั่วไป: 0 ปุ่ม · 1 ยืนยัน · 2 โจมตี · 3 รางวัล (ไฟล์เสียงและปุ่มทั้งหน้าอยู่ใน js/sfx.js)
function tone(k=0){if(k===2)return;sfxPlay(['ui_click','ui_confirm','','reward'][k]||'ui_click',{gap:k?120:30})}
function enter(sound){launch.hidden=true;itemArt.load();setTimeout(()=>lateImg.go(),2500);ctx=new AudioContext();ctx.resume();if(!sound)sfx=0;choose(+startSong.value,sound);sfxLoad();SFX.loading.then(()=>{sfxPlay('enter');sfxDuck(2200,.4)})}
function startAudio(){audio.play().catch(e=>{if(e.name!=='AbortError')caption.textContent='แตะ ▶ เพื่อเล่นเพลง'})}
function choose(i,go=true){if(album===i&&audio.getAttribute('src')){if(go&&audio.paused)startAudio();return}album=i;idx=-1;tracks.value=i;audio.src=music[i].src;if(go)startAudio();updateSong()}
tracks.onchange=()=>choose(+tracks.value);vol.oninput=()=>audio.volume=vol.value/100
function toggleMusic(){if(audio.paused)startAudio();else audio.pause()}
audio.onplay=()=>play.textContent='Ⅱ';audio.onpause=()=>{if(audio.paused)play.textContent='▶'}
function updateSong(){let m=music[album],pos=m.cues.findLastIndex(c=>c[0]<=audio.currentTime);caption.textContent='♫　'+(m.cues[pos]?.[1]||m.title+'　·　'+m.lang);if((view==='lyrics'||view==='settings')&&panel.open&&$('scrub')){const D=audio.duration||180,T=audio.currentTime||0;$('scrub').max=D;$('scrub').value=T;$('scrub').parentNode.style.setProperty('--v',T/D);$('muTime').textContent=clock(T)+' / '+clock(D);if(pos!==idx){document.querySelectorAll('.songs button').forEach((el,j)=>el.classList.toggle('now',pos===j));let cur=$('ly'+pos);if(cur)cur.scrollIntoView({block:'nearest'})}}idx=pos}
audio.ontimeupdate=updateSong
function pop(type,name,html){view=type;ttl.textContent=name;bodyPanel.innerHTML=html;if(!panel.open)panel.showModal()}
function seekLine(j){audio.currentTime=music[album].cues[j][0]+.01;startAudio();updateSong()}
// หน้าเพลง (css/win.css): ซ้ายการ์ดเพลง 3 ใบ ขวาเครื่องเล่น · โหมดตั้งค่า = ระดับเสียง · โหมดเนื้อเพลง = คำร้องตามเวลา
const rangeBar=(attrs,v,max)=>'<span class=wRng style="--v:'+(max?v/max:0)+'"><input type=range '+attrs+' value="'+v+'"></span>'
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
function musicPage(on,right){let m=music[album],go=j=>'choose('+j+');'+on+'()'
return '<div class="mu '+on+'"><div class=muL>'+music.map((q,i)=>'<button class="muCard'+(i===album?' on':'')+'" aria-pressed='+(i===album)+' onclick="'+go(i)+'"><i class="cv c'+i+'"></i><b>'+q.title.replace(', ',',<br>')+'</b><small>'+q.lang+'</small></button>').join('')+'</div><div class=muR><div class=muBar><button class="wR prev" aria-label="ก่อนหน้า" onclick="'+go((album+music.length-1)%music.length)+'"></button><button class="wR play" aria-label="เล่น / หยุด" onclick="toggleMusic()"></button><button class="wR next" aria-label="ถัดไป" onclick="'+go((album+1)%music.length)+'"></button><div class=muT><b>'+m.title+'</b>'+rangeBar('id=scrub min=0 step=.1 max='+(audio.duration||180)+' aria-label="ตำแหน่งเพลง" oninput="audio.currentTime=this.value"',audio.currentTime||0,audio.duration||180)+'<small id=muTime translate=no></small></div></div>'+right+'</div></div>'}
function lyrics(){let m=music[album],keep=view==='lyrics';pop('lyrics','♫ เนื้อเพลง',musicPage('lyrics','<div class=songs>'+m.cues.map(([t,l],j)=>'<button id="ly'+j+'" onclick="seekLine('+j+')">'+l+'</button>').join('')+(m.cues.length?'':'<p>ยังไม่มีคำร้องเกาหลีในเกม</p>')+'</div><div class="row muFoot"><button onclick="config()">⚙ เสียง</button><small>'+(album===1?'คำร้องจีนและเวลาโดยประมาณ · แตะเพื่อฟังท่อนนั้น':album===2?'MiracleB · ยังไม่มีคำร้องเกาหลีในเกม':'MiracleB · แตะบรรทัดเพื่อไปที่ท่อนนั้น')+'</small></div>'));idx=-2;updateSong()}
function config(){pop('settings','เสียงในเมือง',musicPage('config','<div class=muVol><label>เพลงประกอบ'+rangeBar('min=0 max=100 aria-label="เพลง" oninput="audio.volume=this.value/100;vol.value=this.value"',Math.round(audio.volume*100),100)+'</label><label>เอฟเฟกต์'+rangeBar('min=0 max=100 aria-label="เสียงเอฟเฟกต์" oninput="sfx=this.value/100" onchange="tone(1)"',Math.round(sfx*100),100)+'</label></div><div class=row><button onclick="lyrics()">♫ เนื้อเพลง</button><button onclick="KEYS.open()">ตั้งค่าปุ่ม · สวนกาลเวลา</button></div>'+(window.Tutor?Tutor.settings():'')));updateSong()}
addEventListener('input',e=>{const p=e.target.parentNode;if(p?.classList?.contains('wRng'))p.style.setProperty('--v',(e.target.value-e.target.min)/(e.target.max-e.target.min))},true)
for(const e of['play','pause'])audio.addEventListener(e,()=>panel.classList.toggle('playing',!audio.paused))
// Item pictures: itemArt(n) is in js/item-art.js
const recipes=[
[0,'#ff8580','Kiran · Tev','ลูกแก้วเพลิงอสูร|มงกุฎเขาแดง|เกราะโลหิตเดือด|ย่างก้าวลาวา|แหวนหัวใจอสูร|จี้เพลิงคำราม',[4,5,2,1,6,12]],
[15,'#d5a7ff','Oren · Veyra','ตำราพันดาว|หมวกผู้ทำนาย|เสื้อคลุมทางช้างเผือก|รองเท้าข้ามฟ้า|แหวนเนบิวลา|จี้ดาวเหนือ',[12,9,2,16,10,6]],
[1,'#9dc9ff','Mava · Bron','โล่ประตูฟ้า|หมวกองครักษ์|เกราะปราการเมฆ|รองเท้าทัพเหล็ก|แหวนคำสัตย์|จี้ตราปราสาท',[8,2,16,6,0,4]],
[7,'#86f3b2','Lumi · Senna','คทาดอกอรุณ|มาลาพฤกษา|ชุดผู้เยียวยา|ก้าวแรกฤดูใบไม้ผลิ|แหวนหยาดน้ำค้าง|จี้ใบไม้แรก',[15,10,2,6,16,1]],
[5,'#ffce68','Kiran · Roux','จันทร์เสี้ยวทอง|รัดเกลาปีกจันทร์|เกราะเกล็ดจันทรา|รองเท้าตามจันทร์|แหวนอำพันคราส|จี้จันทร์ข้างแรม',[4,0,2,1,4,0]],
[6,'#80efff','Tala · Mava','โคมเหมันต์|มงกุฎเกล็ดหิมะ|ผ้าคลุมหิมะนิรันดร์|รองเท้าธารน้ำแข็ง|แหวนทะเลหมอก|จี้ผลึกหิมะ',[16,1,2,8,10,15]]]
const itemGrades=['Rare','Epic','Legendary']
const moreSets=['ต้นไม้โลก','ปีกลม','ตาเหยี่ยว','ผลึกหยก','ตราผนึก','เข็มเงิน','รัตติกาล','ดาวตก','รอยแยก','เพลิงนิรันดร์','ม่านจันทรา','รอยแยกมิติ']
;[2,3,4,8,9,10,11,12,13,14,16,17].forEach((j,z)=>recipes.push([j,recipes[z%6][1],'ทุกสายตาม Build',['แก่น','มงกุฎ','ชุด','รองเท้า','แหวน','จี้'].map(v=>v+moreSets[z]).join('|'),[2,6,1,10,4,16]]))
function socketID(t,k){return t?(t.art??(recipes.findIndex(a=>a[0]===t.j)*6+k)):[18,1,14,3,28,5][k]}
function socketArt(t,k){return gearImage(socketID(t,k)).replace(/alt="[^"]*"/,'alt=""')}
function gearImage(id){return '<img src="'+itemArt(id)+'" alt="'+relicName(id)+'">'}
// iconURL, relicLabel: หน้าอุปกรณ์ใน studio.js เรียกผ่าน parent
function iconURL(id){return Number.isInteger(id)&&id>=0&&id<108?itemArt(id):''}
function relicName(id){return recipes[Math.floor(id/6)][3].split('|')[id%6]}
function relicLabel(t){if(!Number.isInteger(t.art)||t.art<0||t.art>=108)return ''
return '<div><img style="vertical-align:middle;width:44px;margin-right:6px" src="'+iconURL(t.art)+'">'+relicName(t.art)+'</div>'}
function recipe(id,r){
const [j,,,,sub]=recipes[Math.floor(id/6)],k=id%6,meta=frame().itemMeta
let keys=[...new Set([j,sub[k],...[ [2,4],[6,16],[1,2],[10,6],[4,5],[16,2] ][k],2,1,6,16])].slice(0,r+2)
let v=keys.map((q,l)=>[q,Math.max(1,Math.round(meta.bonus[q]*(l===0?[.36,.47,.60][r]:[.14,.18,.22][r])))]),rolled=window.H?.rolled(id,r)
if(rolled)v=[v[0],...rolled]
return {k,j,r,art:id,v}}

const enames=['ดิน','น้ำ','ลม','ไฟ','แสง','มืด'],ecol=['#ffa957','#68ceff','#70ffbf','#ff7951','#ffed80','#d398ff']
const affinity=[4,0,2,4,2,1,0,1,5,5,3,0,3,2,5,2,0,1,4,5,3,1,5,4,5,2,1,0,0,3]
const beasts=[1,0,2,3,1,4,3,5,0,2,5,5,1,2,5,3,0,3,0,0,4,0,1,3,5,0,1,2,4,4,1,2,5,3,3,2,2,0,3,3,1] // 25-34 = มอนบทที่ 2 · 35-40 = บอสบทที่ 2
if(window.CH3)beasts.push(...CH3.M.map(q=>q[3]))
const beats=[1,3,0,2,5,4],weakTo=[2,0,3,1,5,4]
function multEl(x,y){return beats[x]===y?1.2:beats[y]===x?.85:1}
const spellMap=['012','325','103','452','215','032','013','245','035','410','124','310','253','043','215','015','315','021','425','235','014','315','315','542','123','015','135','024','543','512']
const sheet='assets/ui/element-icons.png'
const sigils=['M1 17L8 4L12 10L15 6L22 17Z M6 19H19V21H6Z','M12 1Q18 9 20 14A8 8 0 1 1 4 14Q6 9 12 1','M2 8H14C19 8 16 2 13 6L11 4C18 -3 24 11 14 11H2ZM1 13H18C26 13 22 24 16 20L17 17Q21 19 20 16H1Z','M12 1Q23 10 20 17Q18 22 13 22Q17 17 11 12Q12 16 9 17Q7 20 10 22Q0 20 5 8L8 12Q13 7 12 1','M12 0L15 9L24 12L15 15L12 24L9 15L0 12L9 9Z','M16 2A10 10 0 1 0 22 15A9 9 0 0 1 16 2']
function stamp(e,n=17){return `<svg class="sigil" aria-label="ธาตุ${enames[e]}" viewBox="0 0 24 24" style="box-sizing:border-box;vertical-align:middle;width:${n}px;height:${n}px;padding:1px;background:#090e1c;border:1px solid ${ecol[e]};border-radius:3px;flex:none"><path fill="${ecol[e]}" d="${sigils[e]}"/></svg>`}
function emblem(e){return `<span style="white-space:nowrap;color:${ecol[e]};font-size:13px">${stamp(e)} ${enames[e]}</span>`}
function spell(i,j,n=46,build=false){
let e=affinity[i],x=build?j%6:+spellMap[i][j%3]
return `<span class="spell" title="ธาตุ${enames[e]}" style="box-sizing:border-box;position:relative;display:inline-block;flex:none;vertical-align:middle;width:${n}px;height:${n}px;margin:2px 7px 3px 0;border-radius:7px;border:1px solid ${ecol[e]};background:url('${sheet}') ${x*20}% ${e*20}% / 600% 600%;box-shadow:0 2px 4px #0008"><span style="position:absolute;bottom:-3px;right:-3px;line-height:0">${stamp(e,Math.max(14,Math.round(n*.39)))}</span></span>`}
function matchup(x,y){let v=multEl(x,y);return emblem(x)+' → '+emblem(y)+' <b style="color:'+(v>1?'#87ffba':v<1?'#ff987e':'#ccd8ed')+'">'+(v>1?'+20%':v<1?'−15%':'ปกติ')+'</b>'}
function elementInfo(i){let e=affinity[i];return '<div style="margin:6px 0;font-size:14px">'+emblem(e)+'　โจมตีแรงขึ้น 20% ต่อ '+emblem(beats[e])+'　แพ้ทาง '+emblem(weakTo[e])+'</div>'}
function rules(){return '<details style="background:#101c33;padding:8px 12px;border:1px solid #425575;border-radius:9px;margin:6px 0"><summary style="cursor:pointer;color:#ffdf99">คู่มือธาตุ　'+enames.map((_,e)=>stamp(e,21)).join(' ')+'</summary><p>'+[0,1,3,2,0].map(emblem).join(' → ')+'　　 '+emblem(4)+' ⇄ '+emblem(5)+'</p>โจมตีตามลูกศร +20% ย้อนลูกศร −15% แสงกับมืดโจมตีกัน +20% ทั้งคู่ ธาตุอื่นดาเมจปกติ ฮีล โล่ และโอกาสติดสถานะคงเดิม</details>'}

window.buildData={affinity,enames,ecol,beats} // ให้หน้าปรับแต่งสกิลใน iframe อ่าน
world.src='studio.html?v=20261227b'
function home(){if(!$("gallery").hidden)endGallery();panel.close();world.hidden=true;city.hidden=false;mini.hidden=false;match=null}
function openBuild(j=0,i=selected){if(!$("gallery").hidden)endGallery();if(!frame().openLobbyBuild)return;selected=i;panel.close();city.hidden=mini.hidden=true;world.hidden=false;frame().kit(i,H.buildFor(i));frame().openLobbyBuild(i,j);world.contentWindow.scrollTo(0,0)}
panel.onclose=()=>{if(!panel.open){view='';match=null}}
