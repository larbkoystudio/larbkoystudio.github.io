// ปุ่ม "เต็มจอ" และ "ติดตั้ง" ของเกมที่ฝากไว้ในเว็บนี้ ใส่ก่อน </body> ของเกม วิธีใช้อยู่ใน README
//   data-title  ส่วนหน้าเริ่มที่จะวางปุ่มคู่ (ปุ่มจะหายไปพร้อมหน้าเริ่ม)
//   data-place  corner = มุมขวาบนของจอ (ค่าปกติ), inline = ต่อท้ายปุ่มที่มีอยู่
//   data-hud    ปุ่มในเกมที่จะวางปุ่มเต็มจอไว้ข้างหน้า ใช้หน้าตาเดียวกับปุ่มนั้น
//   data-hud-class    ใช้ class นี้แทนการลอกจากปุ่มข้าง ๆ
//   data-hud-install  ใส่เมื่อเกมไม่มีหน้าเริ่ม จะมีปุ่มติดตั้งในเกมด้วย
{
const me = document.currentScript, D = me.dataset, root = document.documentElement, nav = navigator, ua = nav.userAgent;
const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && nav.maxTouchPoints > 1), android = /Android/.test(ua);
const line = /\bLine\//i.test(ua), inApp = line || /FBAN|FBAV|FB_IAB|Instagram|TikTok|musical_ly|Bytedance/i.test(ua);
const request = root.requestFullscreen || root.webkitRequestFullscreen;
const canFull = !!request && !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
const mode = m => matchMedia(`(display-mode: ${m})`).matches;
const fullApp = mode('fullscreen') && !document.fullscreenElement, installed = fullApp || mode('standalone') || !!nav.standalone;
const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
let ask = null, done = installed;

const svg = d => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const ICON = { full: svg('M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5'), exit: svg('M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5'), get: svg('M12 4v11M7 11l5 5 5-5M5 20h14') };

document.head.insertAdjacentHTML('beforeend', `<style>
:where(.gaHud svg){width:24px;height:24px;display:block}
#gaBar{display:flex;gap:8px;pointer-events:auto}
#gaBar.ga-corner{position:fixed;z-index:40;top:max(12px,env(safe-area-inset-top));right:max(12px,env(safe-area-inset-right))}
#gaBar button,#gaDlg button,#gaDlg a{display:flex;align-items:center;justify-content:center;gap:7px;min-height:44px;margin:0;padding:6px 15px;border:0;border-radius:12px;background:#000000a6;color:#fff;font:inherit;font-weight:600;font-size:16px;line-height:1.3;box-shadow:none;text-shadow:none;text-decoration:none;cursor:pointer;white-space:nowrap;transform:none}
#gaBar svg{width:20px;height:20px;flex:none}
#gaBar button:focus-visible,#gaDlg :focus-visible{outline:3px solid #fff;outline-offset:2px}
#gaBar [hidden],.gaHud[hidden]{display:none!important}
#gaDlg{width:min(400px,calc(100vw - 32px));max-height:calc(100vh - 24px);overflow-y:auto;margin:auto;padding:20px 22px;border:0;border-radius:18px;background:#fff;color:#1c2530;font-size:17px;line-height:1.55;text-align:left;text-shadow:none;touch-action:pan-y}
#gaDlg::backdrop{background:#000a}
#gaDlg h2{margin:0 0 8px;font:inherit;font-weight:700;font-size:21px;color:inherit;-webkit-text-stroke:0;text-shadow:none}
#gaDlg p,#gaDlg ol{margin:0 0 10px;color:inherit;font-size:17px}#gaDlg ol{padding-left:1.4em}#gaDlg li{margin-bottom:4px}
#gaDlg div{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
#gaDlg button,#gaDlg a{background:#e4e8ec;color:#1c2530}#gaDlg a{background:#14663f;color:#fff}
#gaDlg :focus-visible{outline-color:#1b6fe0}
</style>`);

// กันการกดปุ่มของเราหลุดไปสั่งตัวละครในเกม และไม่ให้ปุ่มค้างโฟกัสจน Space กดซ้ำ
const shield = (e, types) => types.forEach(t => e.addEventListener(t, x => x.stopPropagation()));
const make = (html, label, fn) => {
  const b = document.createElement('button');
  b.type = 'button'; b.innerHTML = html; b.setAttribute('aria-label', label);
  shield(b, ['pointerdown', 'mousedown', 'touchstart', 'keydown']);
  b.onclick = e => { e.stopPropagation(); b.blur(); fn() };
  return b;
};

function help() {
  document.getElementById('gaDlg')?.remove();
  const d = document.createElement('dialog'), url = location.origin + location.pathname;
  d.id = 'gaDlg'; d.setAttribute('aria-label', 'วิธีติดตั้งเกม');
  let h = '<h2>ติดตั้งลงมือถือ</h2>', link = '';
  if (inApp) {
    h += `<p>ตอนนี้เปิดอยู่ในแอปอื่น ต้องเปิดใน ${ios ? 'Safari' : 'Chrome'} ก่อนถึงจะติดตั้งได้</p>`;
    if (line) link = url + '?openExternalBrowser=1';
    else if (android) link = `intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;end`;
    else h += '<p>แตะเมนู ••• ที่มุมจอ แล้วเลือกเปิดในเบราว์เซอร์ หรือคัดลอกลิงก์ไปเปิดเอง</p>';
  } else if (ios) h += '<ol><li>แตะปุ่มแชร์ (สี่เหลี่ยมมีลูกศรชี้ขึ้น) ถ้าไม่เห็น ให้แตะ ••• ก่อน</li><li>เลือก "เพิ่มไปยังหน้าจอโฮม"</li><li>แตะ "เพิ่ม" แล้วเปิดเกมจากไอคอนบนหน้าจอ</li></ol><p>เปิดจากไอคอนแล้วจะเล่นได้เต็มจอ</p>';
  else h += '<ol><li>แตะเมนู ⋮ ที่มุมขวาบนของ Chrome</li><li>เลือก "เพิ่มลงในหน้าจอหลัก" หรือ "ติดตั้งแอป"</li><li>เปิดเกมจากไอคอนบนหน้าจอ</li></ol><p>ถ้าเคยติดตั้งแล้ว หาไอคอนเกมในเครื่องได้เลย</p>';
  d.innerHTML = h + '<div></div>';
  const row = d.lastChild;
  if (link) { const a = document.createElement('a'); a.href = link; a.textContent = `เปิดใน ${ios ? 'Safari' : 'Chrome'}`; row.append(a) }
  if (inApp) {
    const c = make('คัดลอกลิงก์', 'คัดลอกลิงก์', async () => { try { await nav.clipboard.writeText(url); c.textContent = 'คัดลอกแล้ว' } catch { prompt('คัดลอกลิงก์นี้', url) } });
    row.append(c);
  }
  row.append(make('ปิด', 'ปิด', () => d.close()));
  shield(d, ['pointerdown', 'pointerup', 'mousedown', 'touchstart', 'touchmove', 'keydown', 'wheel', 'click']);
  d.addEventListener('close', () => d.remove());
  document.body.append(d); d.showModal();
}
async function install() {
  if (!ask) return help();
  const a = ask; ask = null;
  a.prompt();
  const r = await a.userChoice.catch(() => 0);
  if (r?.outcome === 'accepted') done = true;
  paint();
}
function full() {
  if (!canFull) return help();
  if (isFull()) return (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  // Promise ถูกปฏิเสธได้ เช่นเปิดในหน้าเว็บอื่นที่ไม่อนุญาต
  try { request.call(root, { navigationUI: 'hide' })?.catch?.(() => {}) } catch {}
}

const fulls = [], gets = [];
const title = D.title && document.querySelector(D.title), near = D.hud && document.querySelector(D.hud);
if (title) {
  const bar = document.createElement('div'), f = make('', '', full), g = make(ICON.get + '<span>ติดตั้ง</span>', 'ติดตั้งเกมลงเครื่อง', install);
  bar.id = 'gaBar'; bar.className = 'ga-' + (D.place || 'corner'); bar.append(f, g); title.append(bar);
  f.dataset.text = 1; fulls.push(f); gets.push(g);
}
if (near) {
  const cls = (D.hudClass ?? near.className) + ' gaHud', f = make('', '', full);
  f.id = 'gaFull'; f.className = cls; near.before(f); fulls.push(f);
  if ('hudInstall' in D) { const g = make(ICON.get, 'ติดตั้งเกมลงเครื่อง', install); g.id = 'gaGet'; g.className = cls; near.before(g); gets.push(g) }
}
function paint() {
  const on = isFull();
  for (const b of fulls) {
    const t = on ? 'ออกจากเต็มจอ' : 'เล่นเต็มจอ';
    b.innerHTML = (on ? ICON.exit : ICON.full) + (b.dataset.text ? `<span>${on ? 'ย่อจอ' : 'เต็มจอ'}</span>` : '');
    b.setAttribute('aria-label', t); b.title = t;
    // แอปที่ติดตั้งแล้วเต็มจออยู่แล้ว ส่วน iPhone ไม่มีคำสั่งเต็มจอ จึงเหลือปุ่มที่หน้าเริ่มไว้บอกวิธี
    b.hidden = fullApp || (!canFull && (installed || !b.dataset.text));
  }
  for (const b of gets) b.hidden = done || !(ask || ios || android);
}
for (const t of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(t, paint);
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; done = installed; paint() });
addEventListener('appinstalled', () => { ask = null; done = true; paint() });
paint();

// เก็บไฟล์เกมไว้ในเครื่อง เปิดเล่นได้ตอนไม่มีเน็ต (sw.js) จำกัดเฉพาะโฟลเดอร์ของเกมนี้
if ('serviceWorker' in nav && isSecureContext) {
  const scope = new URL('./', location.href).pathname, first = !nav.serviceWorker.controller;
  addEventListener('load', async () => {
    try {
      await nav.serviceWorker.register(new URL('sw.js', me.src), { scope });
      if (!first) return;
      // เปิดครั้งแรก ไฟล์โหลดไปก่อน sw.js จะเริ่มทำงาน จึงเก็บย้อนหลังให้
      await document.fonts.ready;
      const box = await caches.open('game:' + scope);
      const urls = new Set([location.origin + location.pathname]);
      for (const { name } of performance.getEntriesByType('resource')) {
        const u = new URL(name);
        if (u.origin === location.origin) urls.add(u.origin + u.pathname);
        else if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.host)) urls.add(name);
      }
      await Promise.all([...urls].map(async u => { const r = await fetch(u); if (r.status === 200) await box.put(u, r) }).map(p => p.catch(() => {})));
    } catch (e) { console.warn('เก็บเกมไว้เล่นตอนไม่มีเน็ตไม่สำเร็จ', e) }
  });
}
}
