// ห้องออนไลน์ของสวนเวลาลอยฟ้า: ต่อ WebSocket ไปที่ worker hourfall-rooms (Durable Object หนึ่งตัวต่อหนึ่งห้อง)
// ให้หน้าตาเหมือน room API เดิม (peers / onPeers / onConnection / presence) โค้ดเกมจึงใช้ได้โดยไม่ต้องแก้
// presence คือข้อมูลของแต่ละคนที่ทุกคนในห้องเห็น · ตั้งค่าเป็น null เพื่อลบคีย์
window.HFRoom = (() => {
  const BASE = 'wss://hourfall-rooms.nitinart88.workers.dev/r/'
  function room(name) {
    let ws = null, me = null, P = new Map(), mine = {}, conn = false, dead = false, retry = 0, pl = [], cl = [], el = [], queued = false, ping = 0
    const list = () => [...P].map(([id, p]) => ({ peer: id, by: null, kind: 'viewer', sameTab: id === me, presence: p }))
    let prev = new Set()
    const emit = () => { if (queued) return; queued = true; queueMicrotask(() => { queued = false; const peers = list(), now = new Set(peers.map(x => x.peer)), joined = peers.filter(x => !prev.has(x.peer)), left = [...prev].filter(id => !now.has(id)).map(id => ({ peer: id })); prev = now; const c = { peers, joined, left }; for (const f of pl) try { f(c) } catch (e) { console.error(e) } }) }
    const setC = v => { if (conn === v) return; conn = v; for (const f of cl) try { f(v) } catch (e) { console.error(e) } }
    const merge = (q, d) => { for (const k in d) { if (d[k] === null) delete q[k]; else q[k] = d[k] } return q }
    function open() {
      if (dead) return
      try { ws = new WebSocket(BASE + name) } catch (e) { return later() }
      ws.onmessage = e => {
        let m; try { m = JSON.parse(e.data) } catch (x) { return }
        if (m.t === 'hello') {
          me = m.id; retry = 0; P = new Map(m.peers.map(x => [x.id, x.p || {}])); P.set(me, { ...mine })
          if (Object.keys(mine).length) ws.send(JSON.stringify({ t: 'p', p: mine }))
          setC(true); emit()
        } else if (m.t === 'p') { P.set(m.id, merge(P.get(m.id) || {}, m.p || {})); emit() }
        else if (m.t === 'bye') { P.delete(m.id); emit() }
      }
      ws.onclose = () => { ws = null; me = null; P.clear(); setC(false); emit(); later() }
      ws.onerror = () => { }
    }
    function later() { if (dead) return; setTimeout(open, Math.min(8000, 400 * 2 ** retry++)) }
    ping = setInterval(() => { if (ws && ws.readyState === 1) ws.send('{"t":"ping"}') }, 25000)
    open()
    return {
      peers: list,
      onPeers(f, err) { pl.push(f); if (err) el.push(err); return () => { pl = pl.filter(x => x !== f) } },
      onConnection(f, err) { cl.push(f); if (conn) queueMicrotask(() => f(true)); return () => { cl = cl.filter(x => x !== f) } },
      presence(o) {
        merge(mine, o || {}); if (me) P.set(me, { ...mine })
        if (ws && ws.readyState === 1 && me) ws.send(JSON.stringify({ t: 'p', p: o }))
        emit(); return Promise.resolve()
      },
      me: () => me,
      close() { dead = true; clearInterval(ping); try { ws && ws.close() } catch (e) { } }
    }
  }
  const open = {}
  return { use: (k, name) => k === 'room' ? Promise.resolve(open[name || 'pvp'] ||= room(name || 'pvp')) : Promise.resolve(null), room }
})()
