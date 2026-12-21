// มือถือ: วางหน้าแบบจอคอม (meta viewport ใน <head> ของ index.html) และเล่นแนวนอนเท่านั้น (หน้า "หมุนโทรศัพท์" ใน css/scene.css)
// ไม่ขอเต็มจอผ่าน Fullscreen API: ตอนเต็มจอเบราว์เซอร์ไม่สนค่า viewport ทำให้หน้ากลับไปกว้างเท่าจอมือถือ
// อยากได้เต็มจอไม่มีแถบที่อยู่: เพิ่มเกมไว้ที่หน้าจอหลัก (manifest.webmanifest: display fullscreen, orientation landscape)
;(() => {
  if (!document.documentElement.classList.contains('phone')) return
  // ปุ่มเต็มจอในหน้าต่อสู้ ซ่อนบนมือถือ (เหตุผลเดียวกัน)
  document.documentElement.classList.add('noFs')
})()
