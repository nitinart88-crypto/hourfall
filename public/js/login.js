// Login screen (art from the HOURFALL login design). Accounts need a server, so for now only guest play works;
// the sign-in buttons explain that, and the speaker and gear set sound and the opening song.
let loginSound = true, loginTimer = 0
function loginToast(text) {
  const box = $('loginToastBox'); box.textContent = text; box.classList.add('on')
  clearTimeout(loginTimer); loginTimer = setTimeout(() => box.classList.remove('on'), 2600)
}
function loginSoon(name) { loginToast('เข้าสู่ระบบด้วย ' + name + ' เร็ว ๆ นี้ · ตอนนี้กด "เล่นแบบผู้เยี่ยมชม" ได้เลย เซฟเก็บในเครื่องนี้') }
function loginNote(name) { loginToast(name + ' · จะเผยแพร่ก่อนเปิดให้บริการจริง') }
function loginMuteToggle() {
  loginSound = !loginSound
  const b = $('loginMute'); b.setAttribute('aria-pressed', !loginSound); b.ariaLabel = loginSound ? 'ปิดเสียง' : 'เปิดเสียง'
  loginToast(loginSound ? 'เปิดเสียงแล้ว' : 'ปิดเสียงแล้ว · เข้าเกมแบบเงียบ')
}

// ---- ภาษา: ธงกับชื่อภาษา กดแล้วเลือกจากรายการได้ทันที ----
const FLAG = {
  th: '<path fill="#f7f7fb" d="M0 0h24v24H0z"/><path fill="#d6303a" d="M0 0h24v4H0zm0 20h24v4H0z"/><path fill="#2b3578" d="M0 8h24v8H0z"/>',
  ko: '<path fill="#fbfbfe" d="M0 0h24v24H0z"/><g transform="rotate(-33 12 12)"><path fill="#d43344" d="M6.500 12a5.500 5.500 0 0 1 11 0z"/><path fill="#1f4c9c" d="M6.500 12a5.500 5.500 0 0 0 11 0z"/><circle cx="9.250" cy="12" r="2.750" fill="#d43344"/><circle cx="14.750" cy="12" r="2.750" fill="#1f4c9c"/></g><path stroke="#22252e" stroke-width="1" d="m3.600 7.800 2.700-3.700m-1.500 4.600 2.700-3.700m9 0 2.700 3.700m-1.500-4.600 2.700 3.700M3.600 16.200l2.700 3.700m-1.500-4.600 2.700 3.700m9 0 2.700-3.700m-1.500 4.600 2.700-3.700"/>',
  zh: '<path fill="#de2b2f" d="M0 0h24v24H0z"/><path fill="#ffdc3c" d="m8.600 6.200 1.300 3.800h4l-3.200 2.400 1.200 3.900-3.300-2.400-3.300 2.400 1.200-3.900L3.300 10h4zM15.500 4.800l1.600.5 1-1.300v1.700l1.600.5-1.600.6v1.700l-1-1.400-1.600.6.9-1.400zM18 9.300l1.300 1 1.400-.9-.6 1.600 1.300 1-1.600.1-.5 1.600-.6-1.600h-1.600l1.300-1zM17.300 14.800l1.400.8 1.100-1.200-.3 1.600 1.500.7-1.600.3-.2 1.600-.8-1.500-1.600.3 1.200-1.100z"/>'
}, flag = k => `<i class=lgFl aria-hidden=true><svg viewBox="0 0 24 24">${FLAG[k]}</svg></i>`
$('lgLang').innerHTML = flag(I18N.lang) + `<span translate=no>${I18N.LANGS[I18N.lang]}</span>`
function loginLang() {
  const b = $('lgLang'), old = document.querySelector('.lgMenu'), shut = () => { document.querySelector('.lgMenu')?.remove(); b.setAttribute('aria-expanded', false); removeEventListener('pointerdown', out, true); removeEventListener('keydown', esc, true) }
  function out(e) { if (!e.target.closest('.lgMenu,#lgLang')) shut() }
  function esc(e) { if (e.key === 'Escape') { shut(); b.focus() } }
  if (old) return shut()
  loginSettings.hidden = true
  const m = document.createElement('div'); m.className = 'lgMenu'; m.setAttribute('role', 'menu'); m.setAttribute('translate', 'no')
  m.innerHTML = Object.entries(I18N.LANGS).map(([k, n]) => `<button role=menuitemradio aria-checked="${k === I18N.lang}" lang="${k}" data-l="${k}">${flag(k)}<span>${n}</span></button>`).join('')
  m.onclick = e => { const l = e.target.closest('button')?.dataset.l; if (!l) return; if (l === I18N.lang) return shut(); I18N.set(l); const u = new URL(location.href); u.searchParams.delete('lang'); u.href === location.href ? location.reload() : location.replace(u) }
  b.after(m); b.setAttribute('aria-expanded', true); addEventListener('pointerdown', out, true); addEventListener('keydown', esc, true); m.querySelector('[aria-checked=true]').focus({ preventScroll: true })
}

// ---- Living login art: only three things move — the scarf (shader, mask1 red), falling sakura and distant shooting stars ----
;(() => {
  const art = document.querySelector('.loginArt'), still = art?.querySelector('img')
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const canvas = document.createElement('canvas'), gl = !calm && canvas.getContext('webgl', { premultipliedAlpha: false })
  if (art && gl) {
    canvas.className = 'loginLive'; canvas.width = 1672; canvas.height = 941; canvas.setAttribute('aria-hidden', 'true')
    const fx = document.createElement('canvas'); fx.className = 'loginLive'; fx.width = 1672; fx.height = 941; fx.setAttribute('aria-hidden', 'true')
    const vs = 'attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}'
    const fs = `precision mediump float;varying vec2 uv;uniform sampler2D img,m1;uniform float t;
    void main(){
      // only the scarf moves: a wave runs from the neck to the tip and grows along the cloth
      float s=texture2D(m1,uv).r,k=max(0.,.718-uv.x);
      vec2 d=s*vec2(.004*sin(t*4.6-k*24.)+.0015*sin(t*9.3-k*47.), .011*sin(t*4.6-k*24.+.8)+.004*sin(t*7.7-k*39.));
      gl_FragColor=vec4(texture2D(img,uv-d).rgb,1.);
    }`
    const sh = (k, src) => { const o = gl.createShader(k); gl.shaderSource(o, src); gl.compileShader(o); return o }
    const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog); gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const textures = [still.getAttribute('src'), 'assets/bg/login-mask1.png?v=2']
    let loaded = 0
    textures.forEach((src, k) => {
      const im = new Image(); im.onload = () => {
        gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im)
        for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v)
        gl.uniform1i(gl.getUniformLocation(prog, ['img', 'm1'][k]), k)
        if (++loaded === 2) { still.after(canvas, fx); requestAnimationFrame(liveFrame) }
      }; im.src = src
    })
    // sakura with depth (far = small, slow, faint) and distant shooting stars
    const g2 = fx.getContext('2d'), rnd = n => Math.random() * n
    const pinks = ['#ffd3e2', '#ffc2d6', '#ffe6ef', '#f9b4cb']
    const sakura = Array.from({ length: 46 }, () => newPetal(true))
    function newPetal(anywhere) {
      const z = .35 + Math.random() * .65
      return { x: 660 + rnd(1060), y: anywhere ? rnd(941) : -20 - rnd(120), z, s: 4 + z * 8, v: 14 + z * 34, sway: 10 + z * 22, w: rnd(6.28), spin: .6 + rnd(1.6), c: pinks[Math.floor(rnd(4))], flower: Math.random() < .14 }
    }
    let meteors = [], nextMeteor = 1.5
    function petal(p) {
      g2.save(); g2.translate(p.x, p.y); g2.rotate(p.w * p.spin); g2.scale(1, .55 + .45 * Math.sin(p.w * 1.7))
      g2.globalAlpha = .45 + .5 * p.z; g2.fillStyle = p.c
      if (p.flower) for (let i = 0; i < 5; i++) { g2.rotate(1.2566); g2.beginPath(); g2.ellipse(0, -p.s * .55, p.s * .32, p.s * .55, 0, 0, 7); g2.fill() }
      else { g2.beginPath(); g2.moveTo(0, -p.s); g2.quadraticCurveTo(p.s * .9, -p.s * .2, 0, p.s); g2.quadraticCurveTo(-p.s * .9, -p.s * .2, 0, -p.s); g2.fill()
        g2.fillStyle = '#ff9fbd'; g2.globalAlpha *= .5; g2.beginPath(); g2.ellipse(0, -p.s * .75, p.s * .18, p.s * .22, 0, 0, 7); g2.fill() }
      g2.restore()
    }
    let last = 0
    function liveFrame(now) {
      if (launch.hidden) return
      const t = now / 1000, dt = Math.min(.05, (now - last) / 1000 || 0); last = now
      gl.viewport(0, 0, 1672, 941); gl.uniform1f(gl.getUniformLocation(prog, 't'), t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      g2.clearRect(0, 0, 1672, 941)
      // a shooting star far away every few seconds, travelling down-left like the painted ones
      if ((nextMeteor -= dt) <= 0) { nextMeteor = 2.5 + rnd(4.5); meteors.push({ x: 640 + rnd(290), y: 15 + rnd(110), life: 0, len: 50 + rnd(70), speed: 380 + rnd(260) }) }
      meteors = meteors.filter(m => (m.life += dt) < .9)
      for (const m of meteors) {
        const k = m.life / .9, x = m.x - m.speed * m.life * .87, y = m.y + m.speed * m.life * .5, a = Math.sin(Math.PI * k)
        const gr = g2.createLinearGradient(x, y, x + m.len * .87, y - m.len * .5); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.25, '#cfe9ffcc'); gr.addColorStop(1, '#cfe9ff00')
        g2.globalAlpha = a * .9; g2.strokeStyle = gr; g2.lineWidth = 1.6; g2.lineCap = 'round'; g2.beginPath(); g2.moveTo(x, y); g2.lineTo(x + m.len * .87, y - m.len * .5); g2.stroke()
        g2.fillStyle = '#ffffff'; g2.beginPath(); g2.arc(x, y, 1.6, 0, 7); g2.fill()
      }
      for (let i = 0; i < sakura.length; i++) {
        const p = sakura[i]; p.w += dt * 1.4
        p.y += p.v * dt; p.x += (-16 * p.z + Math.sin(p.w) * p.sway * .06) * dt * 2.2
        if (p.y > 955 || p.x < 645) sakura[i] = newPetal(false); else petal(p)
      }
      g2.globalAlpha = 1
      requestAnimationFrame(liveFrame)
    }
  }
})()
