// ฉากเนื้อเรื่องบทที่ 1 (บทอยู่ใน js/story-data.js · ภาพใน assets/vn/) เล่นในกล่อง <dialog id=vn> แยก DOM ด้วย shadow root จึงไม่ชนกับหน้าอื่น
// Story.before(n, go) = ฉากก่อนสู้ · Story.after(n, go) = ฉากหลังชนะ · คืน true ถ้ารับช่วงไปเล่นฉาก แล้วจะเรียก go() เมื่อจบ
const Story = (() => {
  const host = document.createElement('dialog'); host.id = 'vn'; host.setAttribute('aria-label', 'ฉากเนื้อเรื่อง')
  const root = host.attachShadow ? document.createElement('div') : null; host.append(root); document.body.append(host)
  const dom = root.attachShadow({ mode: 'open' }), $ = i => dom.getElementById(i)
  dom.innerHTML = `<style>
:host{--navy:#0a1330;--gold:#e9c57c;--ink:#f6efdc;--line:#b8934f;color-scheme:dark}
*{box-sizing:border-box;min-width:0}[hidden]{display:none!important}
#stage{color:var(--ink);font:16px/1.6 "Noto Sans Thai",Tahoma,sans-serif}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
button:focus-visible{outline:2px solid #ffe9ae;outline-offset:3px}
h1,h2,.serif{font-family:"Noto Serif Thai",Georgia,serif}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
/* เวที */
#stage{position:absolute;inset:0;overflow:hidden;container-type:size;background:#060b1c;user-select:none;-webkit-user-select:none;touch-action:pan-x pan-y}
#bg,#bg2{position:absolute;inset:-2%;background-size:cover;background-position:center 40%;transition:opacity .8s}
#bg{animation:drift 26s ease-in-out infinite alternate}
@keyframes drift{from{transform:scale(1)}to{transform:scale(1.045) translate(-.6%,-.5%)}}
#shade{position:absolute;inset:0;background:linear-gradient(transparent 52%,#060b1cb0)}
#stage.tilt #bg{animation:tilt 2.6s cubic-bezier(.3,0,.3,1) forwards}
@keyframes tilt{0%{transform:scale(1)}12%{transform:scale(1.02) translate(6px,-4px)}20%{transform:scale(1.02) translate(-6px,4px)}30%{transform:scale(1.02) translate(5px,3px)}100%{transform:scale(1.24) rotate(-5.5deg)}}
#flash{position:absolute;inset:0;background:radial-gradient(circle at 50% 35%,#fff6d8,#ffe29a80 45%,transparent 75%);opacity:0;pointer-events:none}
#flash.go{animation:fl 1.6s ease-out}@keyframes fl{0%{opacity:0}12%{opacity:1}100%{opacity:0}}
.who{position:absolute;bottom:20cqh;height:min(62cqh,66cqw);aspect-ratio:380/636;border-radius:12px;border:2px solid var(--line);outline:1px solid #060b1c;outline-offset:-4px;background-size:cover;background-position:center top;box-shadow:0 14px 40px #000a;transition:filter .3s,transform .35s,opacity .3s}
#wl{left:6cqw}#wr{right:6cqw}
.who.off{filter:brightness(.42) saturate(.7);transform:scale(.95);transform-origin:bottom}
.who.none{opacity:0;transform:translateY(24px)}
.who.ghost{display:grid;place-items:center;background:radial-gradient(circle at 50% 30%,#ffdf90,#8a5f2a 45%,#1a1b3c 78%);text-align:center}
.who.ghost::after{content:attr(data-n);font:700 22px/1.4 "Noto Serif Thai",serif;color:#fff3cf;text-shadow:0 2px 8px #000;padding:0 14px;white-space:pre-line}
/* ตัวละครยืน */
#wc{left:50%;translate:-50% 0}#sp{white-space:nowrap}
#stage.boss:not(.key) #shade{background:radial-gradient(ellipse 46% 62% at 50% 48%,#0a1030b8,#0a103070 60%,transparent),linear-gradient(transparent 52%,#060b1cb0)}#box.mid #sp{left:50%;right:auto;translate:-50% 0}
@media(max-width:700px){#stage.boss .who.off{opacity:0}}
#stage{isolation:isolate}#bg2,#bg,#shade{z-index:-2}.who.off{z-index:-1}
.who.vn{bottom:0;height:93cqh;aspect-ratio:788/1394;border:0;outline:0;border-radius:0;box-shadow:none;background-size:100% 100%}
#wl.vn{left:3cqw}#wr.vn{right:3cqw;scale:-1 1}.who.vn.off{transform:scale(.97)}
#mon{position:absolute;left:50%;bottom:27cqh;width:min(46cqh,52cqw);aspect-ratio:1;translate:-50% 0;background-size:800% 100%;animation:idle 1s steps(8) infinite,pop .5s cubic-bezier(.2,1.5,.4,1);filter:drop-shadow(0 10px 14px #000b)}
@keyframes idle{to{background-position:114.2857% 0}}@keyframes pop{from{scale:.4;opacity:0}}
#name{position:absolute;left:50%;top:3.2cqh;translate:-50% 0;padding:6px 26px;border-radius:99px;border:1px solid #b8934f88;background:#0a1330c9;font-size:15px;white-space:nowrap;color:#ffedc2}
#name b{color:var(--gold);margin-right:8px}
#tools{position:absolute;right:14px;top:12px;display:flex;gap:8px;z-index:5}
#tools button{min-width:44px;height:44px;padding:0 14px;border-radius:10px;border:1px solid #b8934f88;background:#0a1330d9;font-size:14px}
#tools button:hover{border-color:#ffe39c}#tools [aria-pressed=true]{background:#e9c57c;color:#1b1430}
#back{position:absolute;left:14px;top:12px;height:44px;padding:0 14px;border-radius:10px;border:1px solid #b8934f88;background:#0a1330d9;font-size:14px;z-index:5}
/* ภาพหลังชนะ: ตัวละครอยู่ในภาพแล้ว */
.key #bg{background-position:center top}.key.multi #name{opacity:0;transition:opacity .5s}
@container (max-aspect-ratio:1/1){.key #bg{background:#15235a no-repeat;background-size:auto 56cqh!important;background-position:center 100px!important}}
/* กล่องคำพูด */
#box{position:absolute;left:50%;bottom:3.2cqh;translate:-50% 0;width:min(94cqw,1180px);min-height:22cqh;padding:30px 44px 24px;border-radius:14px;background:linear-gradient(#111c49f2,#080f2bf5);border:1.5px solid var(--line);box-shadow:inset 0 0 0 4px #080f2b,inset 0 0 0 5px #b8934f66,0 12px 36px #000a}
#sp{position:absolute;left:34px;top:-23px;min-width:150px;text-align:center;padding:6px 26px;border-radius:9px;border:1.5px solid var(--line);background:linear-gradient(#22326c,#111b46);font:700 19px/1.5 "Noto Serif Thai",serif}
#box.right #sp{left:auto;right:34px}
#tx{margin:0;font-size:clamp(17px,2.6cqh,23px);line-height:1.65;text-wrap:pretty}
#box.narr #tx{text-align:center;font-family:"Noto Serif Thai",serif;color:#ffeec4}
#box.act #tx{text-align:center;color:#b9c9f3}
#nx{position:absolute;right:24px;bottom:14px;width:16px;height:16px;border:solid var(--gold);border-width:0 3px 3px 0;rotate:45deg;animation:bob .9s ease-in-out infinite alternate}@keyframes bob{to{transform:translate(4px,4px)}}
/* บทสั้น */
#stage.short #box{min-height:0;bottom:auto;top:40cqh;width:min(90cqw,720px);padding:18px 28px 18px 128px;min-height:112px;display:flex;align-items:center}
#stage.short #sp{left:118px;right:auto;top:-20px;font-size:17px;padding:4px 20px;min-width:120px}
#face{position:absolute;left:14px;top:50%;translate:0 -50%;width:98px;height:98px;border-radius:50%;border:3px solid var(--line);background-size:165%;background-position:50% 12%}
#stage.short #shade{background:#060b1c66}
/* ป้ายองก์ · ผลลัพธ์ */
.cover{position:absolute;inset:0;display:grid;place-items:center;z-index:4;background:#060b1ccc;padding:70px 18px 18px;overflow:auto;animation:in .5s}@keyframes in{from{opacity:0}}
#act{text-align:center;background:#060b1ce8}
#act small{display:block;font-size:18px;color:var(--gold)}#act h2{font-size:clamp(30px,6cqw,60px);line-height:1.3;margin:6px 0;color:#fff3d2}
#act hr{width:min(420px,70cqw);border:0;height:1px;background:linear-gradient(90deg,transparent,var(--gold),transparent);margin:14px auto}
.card{text-align:center;max-width:860px}.card h2{font-size:30px;line-height:1.3;margin:0 0 6px;color:#ffedc2}.card p{margin:4px 0;color:#d5dcf3}
.pick{display:flex;gap:18px;justify-content:center;margin:18px 0 6px}
.pick button{width:min(210px,28cqw);border-radius:12px;border:2px solid var(--line);overflow:hidden;background:#101b42;padding:0 0 10px;transition:transform .18s,box-shadow .18s}
.pick button:hover{transform:translateY(-6px);box-shadow:0 0 28px #ffd68680}
.pick i{display:block;aspect-ratio:380/500;background-size:cover;background-position:center top}.pick b{display:block;font:700 19px/1.6 "Noto Serif Thai",serif}.pick small{display:block;font-size:13px;line-height:1.4;padding:0 8px;color:#c6d0ef}
.new{height:min(44cqh,400px);aspect-ratio:380/636;margin:10px auto;border-radius:12px;border:2px solid #ffe39c;background-size:cover;box-shadow:0 0 60px #ffd686a0;animation:pop .6s cubic-bezier(.2,1.4,.4,1)}
.plan{display:inline-block;margin-top:12px;padding:12px 26px;border:1px solid var(--line);border-radius:12px;background:#111c49}
.plan b{color:var(--gold);font-size:18px}
.btn{margin:18px 5px 0;min-height:48px;padding:0 26px;border-radius:10px;border:1px solid #ffe39c;background:linear-gradient(#f3d68f,#c99846);color:#1e1430;font-weight:700}
.btn.q{background:#111c49;color:var(--ink);border-color:var(--line);font-weight:500}
#log{z-index:8;background:#060b1cf2;place-items:start center}
#log ol{list-style:none;margin:0;padding:0;width:min(760px,100%)}#log li{padding:9px 0;border-bottom:1px solid #2a3768}#log li b{display:block;font-size:14px}
@media(max-width:700px){.who{bottom:27cqh;height:46cqh}#wl{left:2cqw}#wr{right:2cqw}#box{padding:28px 20px 24px;min-height:25cqh}.who.vn{bottom:13cqh;height:min(62cqh,132cqw);-webkit-mask:linear-gradient(to top,transparent,#000 10%);mask:linear-gradient(to top,transparent,#000 10%)}#wl.vn{left:-2cqw}#wr.vn{right:-2cqw}#name{top:64px;font-size:13px}#sp{left:18px;font-size:17px;top:-21px}#box.right #sp{right:18px}#tools button,#back{padding:0 10px;font-size:13px}#stage.short #box{padding:18px 16px 16px 96px}#face{width:72px;height:72px;left:12px}#stage.short #sp{left:90px}}
@media(max-height:480px){#box{padding:20px 34px 14px;min-height:27cqh}#tx{font-size:16px}#sp{font-size:15px;top:-18px;padding:3px 18px}.who:not(.vn){bottom:16cqh}.card h2{font-size:22px}.pick{margin:8px 0 0}.pick button{width:min(130px,24cqw)}.btn{margin-top:8px}}
/* ชุด UI ฉากเนื้อเรื่อง */
#box{border:0;border-radius:0;background:none;box-shadow:none;isolation:isolate;padding:38px 62px 30px}
#box::before{content:"";position:absolute;inset:0;z-index:-1;border:36px solid transparent;border-image:url(assets/vn/ui-dialogue.webp) 100 fill/36px stretch;background:linear-gradient(#0c1638b0,#080f2bb0) padding-box;filter:drop-shadow(0 10px 22px #000a)}
#sp{height:48px;line-height:46px;padding:0 10px;min-width:176px;top:-25px;left:40px;border:0 solid transparent;border-width:0 26px 0 46px;border-radius:0;background:none;border-image:url(assets/vn/ui-name-left.webp) 0 70 0 125 fill/0 26px 0 46px stretch}
#box.right #sp{right:40px;border-width:0 46px 0 26px;border-image:url(assets/vn/ui-name-right.webp) 0 125 0 70 fill/0 46px 0 26px stretch}
#box.mid #sp{border-width:0 48px;border-image:url(assets/vn/ui-stage.webp) 0 165 fill/0 48px stretch}
#name{height:48px;line-height:46px;padding:0 8px;border:0 solid transparent;border-width:0 50px;border-radius:0;background:none;border-image:url(assets/vn/ui-stage.webp) 0 165 fill/0 50px stretch;font-family:"Noto Serif Thai",serif}
#nx{width:40px;height:40px;right:34px;bottom:20px;border:0;rotate:none;background:none center/contain no-repeat;animation-name:bob2}@keyframes bob2{to{transform:translateX(7px)}}
#tools{top:8px;gap:6px}
#tools button{min-width:60px;width:60px;height:auto;padding:0;border:0;background:none;font-size:12px;line-height:1.4;color:#fff3d2;text-shadow:0 1px 3px #000,0 0 6px #000}
#tools button i{display:block;width:50px;height:50px;margin:0 auto 1px;background:center/contain no-repeat;transition:transform .12s}
#bAuto i{background-image:none!important}#bLog i{background-image:none!important}#bSkip i{background-image:none!important}
#tools [aria-pressed=true]{background:none;color:var(--gold)}
#bAuto[aria-pressed=true] i,#bAuto:active i{background-image:none!important}#bLog[aria-pressed=true] i,#bLog:active i{background-image:none!important}#bSkip:active i{background-image:none!important}
#tools button:hover i{transform:scale(1.08)}#tools button:active i{transform:scale(.95)}
/* บทสั้น: --s คือสัดส่วนของกรอบ battle (สูง 220) */
#stage.short #box{--s:.68;width:min(90cqw,820px);height:calc(220px*var(--s));min-height:0;top:38cqh;padding:calc(14px*var(--s)) calc(70px*var(--s)) calc(30px*var(--s)) calc(262px*var(--s))}
#stage.short #box::before{inset:0;border:0;background:none;border-image:url(assets/vn/ui-battle.webp) 0 70 0 300 fill/0 calc(70px*var(--s)) 0 calc(300px*var(--s)) stretch}
#stage.short #face{left:calc(23px*var(--s));top:calc(27px*var(--s));translate:none;width:calc(166px*var(--s));height:calc(166px*var(--s));border:0;background-color:#0a1330}
#stage.short #sp{left:calc(250px*var(--s));top:-18px;height:42px;line-height:40px;min-width:150px}
#stage.short #nx{width:30px;height:30px;right:calc(44px*var(--s));bottom:calc(46px*var(--s))}
#stage.short #box.noface{height:auto;padding:34px 50px 30px;min-height:120px}
#stage.short #box.noface::before{border:30px solid transparent;border-image:url(assets/vn/ui-dialogue.webp) 100 fill/30px stretch;background:linear-gradient(#0c1638b0,#080f2bb0) padding-box}
#stage.short #box.noface #sp{left:40px}#stage.short #box.noface #nx{bottom:18px;right:26px}
/* ป้ายองก์ */
.ab{width:min(1200px,96cqw);aspect-ratio:1800/420;background:url(assets/vn/ui-act.webp) center/contain no-repeat;display:grid;place-items:center;animation:unroll .9s cubic-bezier(.2,.9,.3,1)}@keyframes unroll{from{clip-path:inset(0 50%);opacity:.4}to{clip-path:inset(0 0)}}
#act .ab h2{font-size:clamp(17px,4.3cqw,52px);margin:0;line-height:1}#act small{font-size:clamp(17px,2.4cqw,26px);margin-bottom:6px;font-family:"Noto Serif Thai",serif}
/* การ์ดเลือก */
.pick button,.new{position:relative;border:0;border-radius:0;overflow:visible;background:none;box-shadow:none;aspect-ratio:620/960;padding:0}
.pick button{width:min(250px,29cqw)}
.pick button i,.new i{position:absolute;inset:3.2% 5.5%;aspect-ratio:auto;border-radius:10px;background-size:cover;background-position:center top}
.pick button::after,.new::after{content:"";position:absolute;inset:0;background:url(assets/vn/ui-choice-normal.webp) center/100% 100%;pointer-events:none}
.pick button:hover{box-shadow:none}.pick button:hover::after,.pick button:focus-visible::after{background-image:url(assets/vn/ui-choice-hover.webp)}.pick button:active::after,.new::after{background-image:url(assets/vn/ui-choice-selected.webp)}
.pick button:focus-visible{outline:0}
.pick span{position:absolute;inset:auto 5.5% 3.2%;padding:44px 8px 16px;border-radius:0 0 10px 10px;background:linear-gradient(transparent,#070d26e6 45%)}
.re{vertical-align:middle;width:54px;height:54px;margin:18px 4px 0;background:none center/contain no-repeat}.re:hover{filter:brightness(1.2)}
@media(max-width:700px){#box{padding:32px 30px 26px}#sp,#box.right #sp{top:-24px;min-width:150px;font-size:17px}#sp{left:18px}#box.right #sp{right:18px}#box.mid #sp{left:50%;right:auto}#name{top:78px;height:42px;line-height:40px;border-width:0 44px;border-image-width:0 44px}#tools{right:8px}#tools button{width:52px;min-width:52px}#tools button i{width:44px;height:44px}#nx{width:32px;height:32px;right:22px;bottom:16px}
#stage.short #box{--s:.5}#stage.short #tx{font-size:15.5px;line-height:1.45}#stage.short #sp{left:112px;min-width:130px;font-size:15px;height:38px;line-height:36px;top:-20px}.pick{gap:6px}.pick span{padding:30px 4px 10px}.pick small{font-size:11px;padding:0}.pick b{font-size:16px}}
@media(max-height:480px){#box{padding:24px 46px 18px}#sp,#box.right #sp,#box.mid #sp{top:-22px;height:40px;line-height:38px}#tools button i{width:40px;height:40px}#name{height:38px;line-height:36px;font-size:13px}#nx{width:28px;height:28px;right:26px;bottom:14px}#stage.short #box{--s:.6}.pick button{width:min(130px,24cqw)}.pick span{padding:20px 4px 8px}.new{height:40cqh}}
/* เก็บรอยต่อและรายละเอียด */
#sp,#name{background:linear-gradient(#14295c,#0a1330 72%,#0d1a44) center/calc(100% + 6px) 82% no-repeat;background-origin:padding-box;background-clip:border-box}
#stage.short #box:not(.noface)::before{background:linear-gradient(#14295c,#0a1330 72%,#0d1a44) calc(296px*var(--s)) calc(26px*var(--s))/calc(100% - 362px*var(--s)) calc(156px*var(--s)) no-repeat}
#tools em{display:inline-block;font-style:normal;padding:0 7px;border-radius:99px;background:#0a1330cc;text-shadow:none}
#tools [aria-pressed=true] em{background:#e9c57c;color:#1b1430}
.btn,.re{vertical-align:middle}.re{margin-top:18px}
@media(max-width:700px){#stage.short #box:not(.noface){padding-right:calc(84px*var(--s))}#stage.short #box:not(.noface) #nx{width:24px;height:24px;right:calc(34px*var(--s));bottom:calc(34px*var(--s))}}
@media(max-height:480px){.cover{padding-top:50px}.new{height:34cqh;margin:4px auto}.plan{margin-top:4px;padding:5px 20px}.plan b{font-size:15px}.plan p{margin:0;font-size:13px}.btn{min-height:44px}.btn,.re{margin-top:6px}.re{width:46px;height:46px}}
#tools{align-items:flex-start}#tools em{white-space:nowrap}
@media(max-width:700px){#tools em{padding:0 4px;font-size:11.5px}#stage.short #box:not(.noface){padding-left:calc(242px*var(--s));padding-right:calc(62px*var(--s))}#stage.short #box:not(.noface) #nx{bottom:calc(26px*var(--s))}}
/* เข้าร่วมทีม: ประตูนาฬิกา (ภาพ 1600×2000 ช่องกลมกึ่งกลาง 800,989 รัศมี 507) */
.gate{position:relative;width:min(44cqh,430px,78cqw);aspect-ratio:4/5;margin:0 auto;isolation:isolate}
.gate>*{position:absolute}
.gate .lb{left:-27%;width:154%;top:49.45%;aspect-ratio:1;translate:0 -50%;background:url(assets/vn/ui-light-burst.webp) center/contain no-repeat;animation:lb 1.1s cubic-bezier(.1,.9,.3,1),spin 60s linear infinite}
@keyframes lb{from{scale:.1;opacity:0}40%{opacity:1}}@keyframes spin{to{rotate:360deg}}
.gate .fr{inset:0;background:url(assets/vn/ui-hero-gate.webp) center/contain no-repeat;animation:in .5s}
.gate .hl{left:18.3%;width:63.4%;bottom:25.1%;height:61%;overflow:hidden;border-radius:0 0 50% 50%/0 0 41.6% 41.6%}
.gate .hl i{position:absolute;inset:0;background:center top/auto 116% no-repeat;animation:rise .9s .25s cubic-bezier(.15,.9,.3,1) backwards}
.gate .hl.cd{top:24.1%;height:auto;bottom:25.1%;border-radius:50%}.gate .hl.cd i{background-size:cover;background-position:center 12%}
@keyframes rise{from{transform:translateY(40%);opacity:0}}
.gate .rb{left:4%;width:92%;top:77%;aspect-ratio:1200/220;background:url(assets/vn/ui-name-ribbon.webp) center/contain no-repeat;display:grid;place-items:center;font:700 clamp(19px,3.4cqh,30px)/1 "Noto Serif Thai",serif;animation:unroll .7s .6s cubic-bezier(.2,.9,.3,1) backwards;padding-bottom:1%}
.card.join h2{margin:0}
.plan{display:inline-flex;align-items:center;gap:16px;text-align:left;padding:12px 26px 12px 14px;max-width:min(560px,94cqw)}.plan img{width:84px;height:84px;flex:none;animation:pop .5s .9s cubic-bezier(.2,1.5,.4,1) backwards}.plan p{margin:2px 0 0;line-height:1.5}
@media(max-height:480px){.card.join{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:34px;align-items:center;text-align:left;max-width:700px}.card.join .gate{grid-row:1/4;width:min(60cqh,250px);margin:0 10px}.card.join h2{align-self:end}.card.join .rs{align-self:start}.plan img{width:60px;height:60px}}
#stage:has(#pop:not([hidden])) #name{visibility:hidden}
@media(max-height:480px){.gate .lb{left:-5%;width:110%}.card.join .gate{width:min(58cqh,240px)}}

/* แผ่นภาพรวมของเกม */
#tools i,.re,#nx{background-image:url(assets/vn/ui-btn.webp)!important;background-size:400% 200%!important;background-repeat:no-repeat!important}
#bAuto i{background-position:0 0!important}#bLog i{background-position:33.333% 0!important}#bSkip i{background-position:66.667% 0!important}.re{background-position:100% 0!important}#nx{background-position:100% 100%!important}
#bAuto[aria-pressed=true] i,#bAuto:active i{background-position:0 100%!important}#bLog[aria-pressed=true] i,#bLog:active i{background-position:33.333% 100%!important}#bSkip:active i{background-position:66.667% 100%!important}
.who.vn{background-size:200% 200%}
.plan .pi{width:84px;height:84px;flex:none;background:url(assets/vn/plans.webp) 0 0/700% 100%;animation:pop .5s .9s cubic-bezier(.2,1.5,.4,1) backwards}
.gate .hl i{background-size:200% 232%;background-position:0 0;inset:0 11%}.gate .hl.cd i{inset:0}
#mon{background-image:url(assets/monsters/hd/mob.webp?v=5);background-size:800% 2000%;animation:idle 1s steps(7) infinite,pop .5s cubic-bezier(.2,1.5,.4,1)}@keyframes idle{from{background-position-x:0}to{background-position-x:100%}}
#mon.still{width:min(66cqh,64cqw);background-repeat:no-repeat;background-position:50% 100%!important;transform-origin:50% 100%;animation:pop .5s cubic-bezier(.2,1.5,.4,1),sbr 3s .5s ease-in-out infinite}@keyframes sbr{50%{transform:scaleY(1.022)}}
#stage{position:fixed;inset:0}.dup{color:#b9c9f3;margin:6px 0 0}
@media(max-height:480px){.plan .pi{width:60px;height:60px}}
</style><section id="stage" class="short"><div id="bg2"></div><div id="bg"></div><div id="shade"></div><div id="flash"></div>
<div id="wc" class="who none"></div><div id="wl" class="who none"></div><div id="wr" class="who none"></div><div id="mon" hidden></div>
<div id="name"></div><div id="box"><div id="face" hidden></div><div id="sp"></div><p id="tx" aria-live="polite"></p><span id="nx"></span></div>
<div id="tools"><button id="bAuto" aria-pressed="false"><i></i><em>อัตโนมัติ</em></button><button id="bLog" aria-pressed="false"><i></i><em>ย้อนหลัง</em></button><button id="bSkip"><i></i><em>ข้าม</em></button></div>
<div id="act" class="cover" hidden></div><div id="pop" class="cover" hidden></div><div id="log" class="cover" hidden></div></section>`
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches
  const url = n => 'assets/vn/' + (typeof n === 'string' ? n : 's' + String(n).padStart(2, '0')) + '.webp' + (/^k\d/.test(n) ? '?v=2' : '')
  const HERO = { K: 0, M: 1, O: 2, L: 3, T: 4, N: 7, Q: 11, P: 12, E: 13, I: 9, V: 14, H: 10, Y: 5, B: 6, X: 8 }, MOOD = { n: '0 0', s: '100% 0', t: '100% 0', h: '0 100%', x: '0 100%', f: '0 100%', d: '100% 100%' }, ROW = 'KMNLTOPQU', NOPIC = 'WRD' // NOPIC ยังไม่มีภาพ: ไม่แสดงรูปและหน้า
  const PLAN = { 'คู่หู': 1, 'หัวหอก': 2, 'คู่บุก': 3, 'สามประสาน': 4 }
  let I = 0, phase = 0, at = 0, L = [], hist = [], left = '', right = '', token = 0, busy = 0, typing = null, timer = 0, auto = false, skipWait = null, cb = null, replay = false, got = {}
  const snd = (n, v = .5) => { try { sfxPlay(n, { vol: v }) } catch {} }
  const wait = ms => new Promise(r => { skipWait = r; setTimeout(r, ms) })
  const comp = () => 'OLT'.includes(H.st().comp || '') && H.st().comp ? H.st().comp : 'L', who = c => c === 'C' ? comp() : c
  const mood = m => typeof m === 'string' && MOOD[m] ? m : 'n'
  const ART = {} // ตัวละครที่ยังไม่มีภาพ 4 สีหน้า ใส่ภาพแทนที่นี่
  const load = n => { const i = new Image(); i.src = ART[n] || url(n); return i.decode ? i.decode().catch(() => {}) : Promise.resolve() }
  function setBg(n) { const u = url(n), b = $('bg'), b2 = $('bg2'); if (b.dataset.u === u) return; b2.style.backgroundImage = b.style.backgroundImage; b.dataset.u = u; b.style.transition = 'none'; b.style.opacity = 0; b.style.backgroundImage = `url(${u})`; void b.offsetWidth; b.style.transition = ''; b.style.opacity = 1 }
  function dress(id, c, m) {
    const e = $(id); e.style.aspectRatio = VN[c] ? VN[c] + '/1394' : ''
    if (ART[c]) { e.className = 'who vn'; e.style.backgroundImage = `url(${ART[c]})`; e.style.backgroundSize = '100% auto'; e.style.backgroundPosition = 'center top' }
    else if (VN[c]) { e.className = 'who vn'; e.style.backgroundSize = ''; e.style.backgroundImage = `url(assets/vn/${c}.webp?v=6)`; e.style.backgroundPosition = MOOD[mood(m)] }
    else { e.className = 'who'; e.style.backgroundSize = ''; e.style.backgroundImage = `url(assets/vn/${c}.webp?v=6)`; e.style.backgroundPosition = '' }
  }
  const people_ = l => new Set(l.flatMap(q => q[0] === '*' ? (typeof q[2] === 'string' ? [q[2][0]] : []) : CAST[who(q[0])] && !NOPIC.includes(q[0]) ? [who(q[0])] : []))

  async function show(n, p, done, again = false) {
    const me = ++token; busy = 0; clearTimeout(timer); clearInterval(typing); typing = null
    I = n - 1; phase = p; at = 0; cb = done; replay = again; got = {}
    const [nm, b, ln, o = {}] = STORY[I]; L = p ? o.after : ln; hist = []; left = right = ''
    $('stage').className = o.full ? '' : 'short'; for (const x of ['pop', 'log', 'act', 'mon', 'box']) $(x).hidden = true; for (const w of ['wl', 'wr', 'wc']) $(w).className = 'who none'
    $('bg').style.backgroundImage = $('bg2').style.backgroundImage = ''; $('bg').dataset.u = ''
    $('name').innerHTML = `<b>${Math.floor((n - 1) / 30) + 1}-${(n - 1) % 30 + 1}</b>${nm}${o.tag ? ' · ' + o.tag : ''}`
    if (!host.open) host.showModal(); document.documentElement.classList.add('vnOpen')
    const key = p ? o.key : o.pre
    // รอภาพฉากไม่เกิน 6 วินาที เน็ตช้าก็ยังเล่นต่อได้
    await Promise.race([Promise.all([load(b), key && load(key[0]), ...(key?.[3] || []).map(q => load(q[1])), ...(p && o.bg || []).map(q => load(q[1])), ...L.map(q => CH3.STILL?.[q[2]]).filter(Boolean).map(q => { const m = new Image(); m.src = q[0]; return m.decode().catch(() => 0) }), ...[...people_(L)].map(c => o.full ? load(c) : 0)]), new Promise(r => setTimeout(r, 6000))]); if (me !== token) return
    if (!key || 0 < key[1]) setBg(b)
    if (!p && I % 10 === 0) { const a = ACTS[I / 10]; $('act').innerHTML = `<div><small>${a[0]}</small><div class="ab"><h2>${a[1]}</h2></div></div>`; $('act').hidden = false; snd('tick', .6); busy = 1; await wait(2300); if (me !== token) return; $('act').hidden = true; busy = 0 }
    $('box').hidden = false; line()
  }
  function line() {
    const q = L[at]; if (!q) return done()
    const key = STORY[I][3]?.[phase ? 'key' : 'pre'], inKey = key && at >= key[1] && !(at >= key[4])
    if (!inKey && $('stage').classList.contains('key')) { $('stage').classList.remove('key'); setBg(STORY[I][1]) }
    if (!inKey && phase && STORY[I][3]?.bg) setBg(STORY[I][3].bg.filter(q => at >= q[0]).pop()?.[1] ?? STORY[I][1]) // เปลี่ยนฉากกลางบทจบ: bg:[[บรรทัด, ฉาก]]
    if (inKey && !$('stage').classList.contains('key')) { setBg(key[0]); $('stage').classList.add('key'); left = right = ''; $('wl').className = $('wr').className = $('wc').className = 'who none' }
    $('stage').classList.toggle('multi', !!(inKey && key[3])); if (inKey && key[3]) setBg(key[3].filter(q => at >= q[0]).pop()[1]) // ฉากจบหลายภาพ: [เริ่มที่บรรทัด, ภาพ]
    let [c, t, m] = q; c = who(c); const full = !$('stage').classList.contains('short'), talk = CAST[c], B = $('box')
    const ev = c === '*' && typeof m === 'string' ? m.split('-') : null, boss = 'SA'.includes(c) && full && !inKey
    if (ev || boss) { dress('wc', ev ? ev[0] : c, ev ? ev[1] : m); $('stage').classList.add('boss'); $('mon').hidden = true; if (ev) snd('boss_roar', .35) } else if (talk) $('wc').classList.toggle('off', $('stage').classList.contains('boss')); else $('wc').className = 'who none'
    B.className = c === '-' ? 'narr' : c === '*' ? 'act' : ''; $('sp').hidden = !talk; if (talk) { $('sp').textContent = talk[0]; $('sp').style.color = talk[1] }
    hist.push([talk ? talk[0] : '', talk ? talk[1] : '#b9c9f3', t])
    if (m === -1) { $('stage').classList.add('tilt'); $('flash').className = ''; void $('flash').offsetWidth; $('flash').className = 'go'; snd('sk_ward', .8) }
    else if (typeof m === 'number') { $('mon').hidden = false; const c2 = m >= 25; $('mon').style.backgroundImage = c2 ? `url(assets/monsters/ch2/${m > 40 ? `mob${CH3.sheet(m)}.webp?v=1` : 'mob2.webp?v=3'})` : ''; $('mon').style.backgroundSize = c2 ? '800% 1600%' : ''; $('mon').style.backgroundPositionY = (c2 ? (m > 40 ? CH3.row(m) : m - 25) / 15 : m / 19) * 100 + '%'; const q = CH3.STILL?.[m]; $('mon').classList.toggle('still', !!q); if (q) { $('mon').style.backgroundImage = `url(${q[0]})`; $('mon').style.backgroundSize = 'contain' } snd('boss_roar', .45) } else if (talk) $('mon').hidden = true
    const F = $('face'); F.hidden = full || !talk || NOPIC.includes(c); if (!full && F.hidden) B.classList.add('noface')
    if (!F.hidden) { const r = ROW.indexOf(c); if (r >= 0) { F.style.backgroundImage = 'url(assets/vn/faces.webp?v=6)'; F.style.backgroundSize = '400% 900%'; F.style.backgroundPosition = 'nshd'.indexOf(mood(m)) / 3 * 100 + '% ' + r / 8 * 100 + '%' } else { F.style.backgroundImage = `url(assets/vn/${c}.webp?v=6)`; F.style.backgroundSize = VN[c] ? '560% auto' : ''; F.style.backgroundPosition = VN[c] ? (f => Array.isArray(f) ? f[{ s: 1, t: 1, h: 2, x: 2, f: 2, d: 3 }[mood(m)] || 0] : f)(CH3.FACE[c]) : '' } }
    if (inKey) { if (talk && !key[2].includes(c)) { right = c; dress('wr', c, m); B.classList.add('right') } else $('wr').className = 'who none' }
    else if (boss) { $('wl').classList.toggle('off', !!left); $('wr').classList.toggle('off', !!right); B.classList.add('mid') }
    else if (full && talk && !NOPIC.includes(c)) {
      if (c === 'K') { left = 'K'; dress('wl', 'K', m) } else if (left === c) dress('wl', c, m); else if (right !== c || VN[c]) { right = c; dress('wr', c, m) }
      const isL = left === c; $('wl').classList.toggle('off', !isL && !!left); $('wr').classList.toggle('off', isL && !!right); if (!isL) B.classList.add('right')
    } else if (full) { $('wl').classList.toggle('off', !!left); $('wr').classList.toggle('off', !!right) }
    type(t)
  }
  function type(t) {
    t = I18N.t(t).replace(/ ๆ/g, '\u00a0ๆ'); clearInterval(typing); clearTimeout(timer); $('nx').hidden = true
    const g = window.Intl?.Segmenter ? [...new Intl.Segmenter('th', { granularity: 'grapheme' }).segment(t)].map(x => x.segment) : [...t]; let n = 0; const e = $('tx')
    const end = () => { clearInterval(typing); typing = null; e.textContent = t; $('nx').hidden = false; if (auto) timer = setTimeout(next, 1100 + g.length * 45) }
    if (still) return end(); typing = setInterval(() => { n++; e.textContent = g.slice(0, n).join(''); if (n >= g.length) end() }, 26); type.end = end
  }
  function next() { if (!host.open || !$('pop').hidden || !$('log').hidden) return; if (busy) { skipWait?.(); return } if (typing) { type.end(); return } snd('ui_click', .25); at++; line() }

  // ---------- จบฉาก: รับเพื่อน ปลดล็อกแผน แล้วไปต่อ ----------
  const box = (i, t, d) => `<div class="plan"><i class="pi" style="background-position:${i / 6 * 100}% 0"></i><div><b>${t}</b><p>${d}</p></div></div>`
  const extra = o => (o.plan ? box(PLAN[o.plan[0]], `ปลดล็อกแผน "${o.plan[0]}"`, `${o.plan[1]}<br>${o.plan[2]}`) : '') + (o.note ? box(6, ...o.note) : '')
  const gate = (c, o, res) => `<h2>เข้าร่วมทีม</h2><div class="gate"><div class="lb"></div><div class="fr"></div><div class="hl${VN[c] ? '' : ' cd'}"><i style="background-image:url(${ART[c] || `assets/vn/${c}.webp?v=6`});${VN[c] ? `width:${(VN[c] * 1.015 / 10.14).toFixed(1)}%;left:50%;right:auto;translate:-50% 0;background-position:${ART[c] ? 'center top;background-size:100% auto' : '100% 0'}` : ''}"></i></div><div class="rb" style="color:${CAST[c][1]}">${CAST[c][0]}</div></div><div class="rs">${res === 'dupe' ? `<p class="dup">มี ${CAST[c][0]} อยู่แล้ว ได้ตัวซ้ำ ×1 ไว้อัปดาว</p>` : ''}${extra(o)}<br><button class="btn" data-go="end">ไปต่อ</button></div>`
  function pop_(h, join) { $('pop').innerHTML = `<div class="card${join ? ' join' : ''}">${h}</div>`; $('pop').hidden = false; $('pop').scrollTop = 0; $('pop').querySelector('button')?.focus({ preventScroll: true }) }
  function done() {
    clearTimeout(timer); clearInterval(typing); typing = null; let o = STORY[I][3] || {}; at = L.length; $('box').hidden = true
    if (replay) return !phase && o.after && H.st().clear[0] > I ? pop_('<h2>จบฉากก่อนสู้</h2><button class="btn" data-go="after">ดูฉากหลังชนะ</button><button class="btn q" data-go="end">ปิด</button>') : close()
    const late = !!o.after, mine = late === !!phase // ของรางวัลของด่านที่มีฉากหลังชนะ ให้หลังชนะ
    if (!mine) return close()
    if (o.ask && !H.st().got?.[o.ask.id]) return pop_(`<h2>${o.ask.t}</h2><p>${o.ask.d}</p><div class="pick four">${[...o.ask.o].map(c => `<button data-a="${c}"><i style="background-image:url(assets/vn/${c}.webp?v=6);background-repeat:no-repeat;background-size:auto 210%;background-position:${(q => (50 * (q - .6) / (2 * q - .6)).toFixed(1))(VN[c] / 1394 * 1.05)}% 0"></i><span><b style="color:${CAST[c][1]}">${CAST[c][0]}</b></span></button>`).join('')}</div>`)
    if (o.sus) { const s = H.st(), k = o.sus, w = STORY.find(q => q[3]?.ask?.id === k)?.[3].ask; if (w && s.got?.[k] === 1) { s.got[k] = 3; s.gem += w.gem; H.save() }
      if (w && s.got?.[k]) o = { ...o, note: [o.note[0], (s.got[k] === 3 ? `คุณทายเงาปลอมถูก รับ ${w.gem} เพชร` : 'เงาปลอมหลอกคุณได้สำเร็จ ไว้แก้มือบทหน้า') + '<br>' + o.note[1]] } }
    if (o.choose && !H.st().got?.comp) { const R = { O: ['จอมเวท', 'โจมตีหมู่'], L: ['ฮีล', 'ฟื้น HP ให้ทั้งทีม'], T: ['ซัพพอร์ต', 'เร่งทีมให้ไว'] }
      return pop_(`<h2>เลือกเพื่อนร่วมทาง</h2><p>อีกสองคนจะอยู่ช่วยคนที่เพิ่งตื่นในเมือง</p><div class="pick">${[...'OLT'].map(c => `<button data-c="${c}"><i style="background-image:url(assets/vn/cards.webp);background-size:300% 100%;background-position:${'OLT'.indexOf(c) * 50}% 0"></i><span><b style="color:${CAST[c][1]}">${CAST[c][0]}</b><small>${R[c][0]}<br>${R[c][1]}</small></span></button>`).join('')}</div>`) }
    if (o.join) { const r = H.join(HERO[o.join]); if (r !== 'again') { snd('finish', .5); return pop_(gate(o.join, o, r), true) } }
    if (o.plan || o.note) { snd('finish', .5); return pop_((o.end ? (Array.isArray(o.end) ? `<h2>${o.end[0]}</h2><p>${o.end[1]}</p>` : '<h2>จบบทที่ 1</h2><p>ใต้ทะเลเมฆ มีสมออีกปลายรออยู่</p>') : '') + extra(o) + '<br><button class="btn" data-go="end">ไปต่อ</button>') }
    close()
  }
  function close() {
    token++; busy = 0; clearTimeout(timer); clearInterval(typing); typing = null; host.close(); document.documentElement.classList.remove('vnOpen')
    const s = H.st(), f = cb; cb = null; if (!replay) { s.seen[I + 1 + (phase ? 'b' : 'a')] = 1; H.save() } f?.()
  }
  $('pop').onclick = e => {
    const c = e.target.closest('[data-c]')?.dataset.c, a = e.target.closest('[data-a]')?.dataset.a, g = e.target.closest('[data-go]')?.dataset.go
    if (c) { const s = H.st(); s.comp = c; s.got = s.got || {}; s.got.comp = 1; const r = H.join(HERO[c]); snd('finish', .5); return pop_(gate(c, STORY[I][3], r === 'again' ? '' : r), true) }
    if (a) { const s = H.st(), w = STORY[I][3].ask; s.got = s.got || {}; s.got[w.id] = a === w.ok ? 1 : 2; H.save(); snd('ui_confirm', .4); return close() }
    if (g === 'after') return show(I + 1, 1, null, true); if (g === 'end') { snd('ui_confirm', .4); close() }
  }
  $('bAuto').onclick = () => { auto = !auto; $('bAuto').setAttribute('aria-pressed', auto); clearTimeout(timer); if (auto && !typing && !busy && $('pop').hidden) timer = setTimeout(next, 700) }
  $('bSkip').onclick = () => { if (!$('pop').hidden) return; if (busy) { skipWait?.(); return } if (!$('box').hidden) done() }
  const shut = () => { $('log').hidden = true; $('bLog').setAttribute('aria-pressed', false) }
  $('bLog').onclick = () => { clearTimeout(timer); $('log').innerHTML = '<ol>' + hist.map(h => `<li><b style="color:${h[1]}">${h[0]}</b>${h[2]}</li>`).join('') + '</ol>'; $('log').hidden = false; $('log').scrollTop = 1e6; $('bLog').setAttribute('aria-pressed', true) }
  $('log').onclick = shut
  $('stage').onclick = e => { if (e.target.closest('button,#pop,#log')) return; next() }
  // เบราว์เซอร์ปิดหน้าต่างเอง (ปุ่มย้อนกลับ Android กดซ้ำ): จบฉากให้ครบขั้นตอน ไม่ค้างกลางทาง
  host.addEventListener('close', () => { if (host.open) return; if (cb) close(); else document.documentElement.classList.remove('vnOpen') })
  host.addEventListener('cancel', e => { e.preventDefault(); $('log').hidden ? $('bSkip').onclick() : shut() })
  host.addEventListener('keydown', e => { if (e.composedPath()[0]?.closest?.('button')) return; if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); next() } })

  const seen = k => !!H.st().seen[k]
  return {
    show, next, open: () => host.open, skip: () => $('bSkip').onclick(), dom, waiting: () => !$('pop').hidden, go: () => $('pop').querySelector('[data-go=end]')?.click(),
    before(n, go) {
      if (!STORY[n - 1] || seen(n + 'a')) return false
      show(n, 0, () => {
        // ผู้เล่นใหม่: หลังได้เพื่อนหรือแผนใหม่ ให้จัดทีมก่อน · ที่ 1-5 ให้สวมอุปกรณ์ก่อน (บทสอนใน js/tutor.js)
        if (H.newbie() && (n === 3 || n === 25)) return H.party()
        if (H.newbie() && n === 5 && Gear.count()) return Gear.open(0, 0, 'H.map(0,0,5)')
        go()
      }); return true
    },
    after(n, go) { if (!STORY[n - 1]?.[3]?.after || seen(n + 'b')) return false; show(n, 1, go); return true },
    menu(n) { show(n, 0, null, true) },
  }
})()
window.Story = Story
