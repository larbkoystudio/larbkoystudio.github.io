// เล่นเกมได้ตอนไม่มีเน็ต ลงทะเบียนโดย game-app.js แยกทีละโฟลเดอร์เกม ไม่ยุ่งกับหน้าอื่นของเว็บ
// มีเน็ต = โหลดไฟล์ล่าสุดเสมอ แล้วเก็บสำเนา / ไม่มีเน็ต = ใช้สำเนา จึงแก้เกมแล้ว push ได้ตามปกติ
const BOX = 'game:' + new URL(registration.scope).pathname;
addEventListener('install', () => skipWaiting());
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url), font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.host);
  if (q.method !== 'GET' || !(font || u.origin === location.origin)) return;
  const key = font ? q.url : u.origin + u.pathname;
  const saved = async () => (await caches.open(BOX)).match(key, { ignoreVary: true });
  const load = async () => {
    const r = await fetch(q);
    if (r.status === 200) { const copy = r.clone(); e.waitUntil(caches.open(BOX).then(c => c.put(key, copy)).catch(() => {})) }
    return r;
  };
  e.respondWith(font ? saved().then(r => r || load()) : load().catch(async err => { const r = await saved(); if (r) return r; throw err }));
});
