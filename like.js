// ปุ่มหัวใจใต้เกม: likeButton(id, ชื่อเกม) นับเป็น event ชื่อ like-<id> ใน GoatCounter
// ยอดรวมขึ้นได้เพราะเปิด "allow using the visitor counter" ในหน้าตั้งค่า GoatCounter และอาจช้าได้ราว 4 ชั่วโมง
function likeButton(id, name) {
  const key = 'like-' + id, b = document.createElement('button');
  b.type = 'button'; b.className = 'btn like';
  let n = 0, on = false;
  try { on = !!localStorage.getItem(key) } catch {}
  const show = () => {
    const k = on ? Math.max(n, 1) : n;
    b.textContent = (on ? '❤️ ถูกใจแล้ว' : '🤍 ถูกใจ') + (k ? ' ' + k : '');
    b.disabled = on; b.setAttribute('aria-label', b.textContent + ' เกม ' + name);
  };
  show();
  fetch('https://larbkoystudio.goatcounter.com/counter/' + encodeURIComponent(key) + '.json')
    .then(r => r.ok ? r.json() : 0)
    .then(j => { if (j) { n += +String(j.count).replace(/\D/g, '') || 0; show() } }).catch(() => {});
  b.onclick = () => {
    if (!window.goatcounter?.count) { b.textContent = 'ส่งไม่สำเร็จ ลองใหม่อีกครั้ง'; return }
    goatcounter.count({ path: key, title: 'ถูกใจ ' + name, event: true });
    on = true; n++;
    try { localStorage.setItem(key, 1) } catch {}
    show();
  };
  return b;
}
