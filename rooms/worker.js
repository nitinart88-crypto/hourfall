// HOURFALL rooms: ห้องเรียลไทม์สำหรับ สวนเวลาลอยฟ้า (PvP เล่นกับเพื่อน / ผจญภัยร่วมทีม)
// แต่ละห้องคือ Durable Object หนึ่งตัว ผู้เล่นต่อ WebSocket ที่ /r/<ชื่อห้อง>
// ห้องทำหน้าที่ถ่ายทอด "presence" ของแต่ละคน (ข้อมูลที่ตั้งเอง ลบได้ด้วย null) ให้ทุกคนในห้องเห็นตรงกัน
const MAX = 24, ROOM = /^[a-z0-9-]{1,40}$/
export default {
  async fetch(req, env) {
    const u = new URL(req.url), m = u.pathname.match(/^\/r\/([^/]+)$/)
    if (u.pathname === '/' ) return new Response('hourfall rooms ok', { headers: { 'access-control-allow-origin': '*' } })
    if (!m || !ROOM.test(m[1])) return new Response('not found', { status: 404 })
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 })
    return env.ROOM.get(env.ROOM.idFromName(m[1])).fetch(req)
  }
}
export class Room {
  constructor(ctx) { this.ctx = ctx; this.P = new Map() }
  pres(ws) { const a = ws.deserializeAttachment() || {}; if (!this.P.has(a.id)) this.P.set(a.id, a.p || {}); return [a, this.P.get(a.id)] }
  list() { return this.ctx.getWebSockets().map(w => { const [a, p] = this.pres(w); return { id: a.id, p } }) }
  send(w, m) { try { w.send(m) } catch (e) {} }
  bcast(m, except) { const s = JSON.stringify(m); for (const w of this.ctx.getWebSockets()) if (w !== except) this.send(w, s) }
  async fetch(req) {
    if (this.ctx.getWebSockets().length >= MAX) return new Response('room full', { status: 429 })
    const [c, s] = Object.values(new WebSocketPair()), id = crypto.randomUUID().slice(0, 8)
    this.ctx.acceptWebSocket(s); s.serializeAttachment({ id, p: {} }); this.P.set(id, {})
    this.send(s, JSON.stringify({ t: 'hello', id, peers: this.list() }))
    this.bcast({ t: 'p', id, p: {} }, s)
    return new Response(null, { status: 101, webSocket: c })
  }
  async webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > 200000) return
    let m; try { m = JSON.parse(msg) } catch (e) { return }
    if (m.t === 'ping') return this.send(ws, '{"t":"pong"}')
    if (m.t !== 'p' || !m.p || typeof m.p !== 'object' || Array.isArray(m.p)) return
    const [a, p] = this.pres(ws)
    for (const k of Object.keys(m.p).slice(0, 32)) { if (m.p[k] === null) delete p[k]; else p[k] = m.p[k] }
    // ข้อมูลเล็กเก็บติด socket ไว้ด้วย เผื่อห้องหลับแล้วตื่น (attachment จำกัด ~2KB)
    const keep = {}; let n = 0
    for (const k in p) { const v = JSON.stringify(p[k]); if (n + v.length + k.length < 1800) { keep[k] = p[k]; n += v.length + k.length } }
    try { ws.serializeAttachment({ id: a.id, p: keep }) } catch (e) {}
    this.bcast({ t: 'p', id: a.id, p: m.p }, ws)
  }
  webSocketClose(ws) { const a = ws.deserializeAttachment() || {}; this.P.delete(a.id); this.bcast({ t: 'bye', id: a.id }, ws); try { ws.close() } catch (e) {} }
  webSocketError(ws) { this.webSocketClose(ws) }
}
