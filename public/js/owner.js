// ลิงก์ของเจ้าของเกม: ?warp=<รหัส> เปิดวาร์ปได้ทุกแมพในเครื่องนี้ · ?warp=off ปิด · ในไฟล์มีแค่ค่าแฮช ไม่มีรหัสจริง
{ const u = new URL(location.href), w = u.searchParams.get('warp')
  if (w) {
    u.searchParams.delete('warp'); history.replaceState(null, '', u)
    const say = t => { const e = document.createElement('div'); e.setAttribute('role', 'status'); e.textContent = t; e.style.cssText = 'position:fixed;z-index:2147483647;left:50%;top:18px;transform:translateX(-50%);padding:12px 26px;border-radius:24px;background:#12245cf5;border:2px solid #ffcf5c;color:#ffe9ad;font:600 18px/1.4 Kanit,sans-serif;white-space:nowrap'; document.body.append(e); setTimeout(() => e.remove(), 6000) }
    const go = async () => {
      if (w === 'off') { localStorage.removeItem('hf-warp'); return say('ปิดวาร์ปทุกแมพแล้ว') }
      const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(w)))].map(b => b.toString(16).padStart(2, '0')).join('')
      if (h !== '0874e814836825cf0a29355ea05778f8db8e6009afeaa02ecffb7175c5640596') return
      localStorage.setItem('hf-warp', h); say('เปิดวาร์ปทุกแมพแล้ว ในเครื่องนี้')
    }
    document.body ? go() : addEventListener('DOMContentLoaded', go)
  } }
