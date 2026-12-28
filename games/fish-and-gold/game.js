// game.js — กติกา การควบคุม ศัตรู สกิล บอส HUD และเสียง
{
  const T = THREE, $ = id => document.getElementById(id), { cx, slope, bed, BOSS, GATE, ZONE, LEN } = W;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, rnd = (a, b) => a + Math.random() * (b - a);
  const damp = (k, dt) => 1 - Math.exp(-k * dt);
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // ================= ค่าที่ปรับสมดุลเกมได้ =================
  const TUNE = {
    drift: 10, slow: 3.5, dashSpeed: 30, dashTime: .38, hearts: 4,
    need: l => Math.round(6 + l * 9 + l * l * 1.9),                       // XP ที่ต้องใช้ต่อเลเวล
    dashDmg: l => 2 + Math.floor(l / 3),
    healEvery: 24, reroll: 15, bossHp: 165
  };
  const ZONES = [['คลองบ้านสวน', 'กินให้โตไว้ก่อน'], ['ตลาดน้ำ', 'ของกินเยอะ แต่ระวังเบ็ด'], ['คลองเก่าใต้เมือง', 'ที่อยู่ของปลาใหญ่'], ['ประตูน้ำ', 'พญาชะโดรออยู่']];
  // กินได้เมื่อเลเวลเราไม่ต่ำกว่า lv
  const KIND = {
    tapien: { name: 'ปลาตะเพียน', lv: 3, hp: 3, r: 1.1, xp: 6, v: 4, len: 3, amp: .22, scale: 1 },
    duk: { name: 'ปลาดุก', lv: 5, hp: 5, r: 1.4, xp: 10, v: 5, hunt: 14.5, turn: 1.9, sight: 34, len: 4.6, amp: .4, scale: 1.15, low: 1 },
    grai: { name: 'ปลากราย', lv: 7, hp: 7, r: 1.6, xp: 14, v: 5, hunt: 16.5, turn: 1.7, sight: 40, len: 4.8, amp: .35, scale: 1.4 },
    chon: { name: 'ปลาช่อน', lv: 9, hp: 10, r: 1.8, xp: 22, v: 5, hunt: 18.5, turn: 1.5, sight: 44, len: 5.6, amp: .5, scale: 1.7 },
    fry: { name: 'ลูกชะโด', lv: 4, hp: 2, r: 1, xp: 5, v: 7, hunt: 9, turn: 1.6, sight: 99, len: 5.6, amp: .5, scale: .62, heal: 5 }
  };
  const FOOD = { pellet: [1, 1], rice: [1, 1], shrimp: [2, 2], minnow: [2, 2] }; // [xp, อิ่ม]
  const ic = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const SKILL = {
    dash: ['หางพายุ', ['พุ่งได้ถี่ขึ้น คูลดาวน์เหลือ 1.6 วิ', 'คูลดาวน์เหลือ 1.2 วิ และกัดแรงขึ้น', 'คูลดาวน์เหลือ 0.85 วิ และกัดแรงขึ้นอีก'], ic('<path d="M3 12h11M3 7h7M3 17h7M13 5l7 7-7 7"/>')],
    scale: ['เกล็ดทองคำ', ['หัวใจเพิ่ม 1 ดวง และเติมเต็ม', 'หัวใจเพิ่มอีก 1 ดวง และเติมเต็ม', 'หัวใจเพิ่มอีก 1 ดวง และเติมเต็ม'], ic('<path d="M12 20s-8-4.6-8-10.4C4 6.500 6.300 5 8.300 5c1.700 0 3 1 3.700 2.300C12.700 6 14 5 15.700 5 17.700 5 20 6.500 20 9.600 20 15.400 12 20 12 20zM12 10v5M9.500 12.500h5"/>')],
    suck: ['ปากดูด', ['ดูดของกินและเหรียญเข้าหาตัว', 'ระยะดูดกว้างขึ้น', 'ระยะดูดกว้างมาก'], ic('<circle cx="7" cy="12" r="4"/><path d="M14 8c2 1 2 7 0 8M18 5c4 3 4 11 0 14"/>')],
    bubble: ['ฟองระเบิด', ['ยิงฟองใส่ปลาใหญ่ใกล้ตัวเองทุก 1.6 วิ', 'ยิงถี่ขึ้น ทุก 1.1 วิ', 'ยิงครั้งละสองฟอง'], ic('<circle cx="9" cy="14" r="6"/><circle cx="18" cy="6" r="3"/><path d="M6.500 12.500A3 3 0 019 11"/>')],
    shock: ['ครีบไฟฟ้า', ['ปล่อยไฟฟ้ารอบตัวทุก 6 วิ ปลาใหญ่จะชะงัก', 'รัศมีกว้างและแรงขึ้น', 'ปล่อยถี่ขึ้น ทุก 3.5 วิ'], ic('<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>')],
    swift: ['ครีบไว', ['เลี้ยวหลบไวขึ้น 20%', 'เลี้ยวหลบไวขึ้น 40%', 'เลี้ยวหลบไวขึ้น 60%'], ic('<path d="M3 17c5 0 5-10 10-10h8M17 3l4 4-4 4"/>')],
    shield: ['โล่ฟองอากาศ', ['กันการโจมตีได้ 1 ครั้ง ฟื้นใน 16 วิ', 'ฟื้นใน 11 วิ', 'ฟื้นใน 7 วิ'], ic('<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>')],
    school: ['ฝูงลูกปลาทอง', ['ลูกปลา 2 ตัวว่ายวนรอบตัว คอยกัดศัตรู', 'ลูกปลา 3 ตัว', 'ลูกปลา 5 ตัว'], ic('<path d="M3 9c3-4 7-4 9 0-2 4-6 4-9 0zM12 9l3-2v4zM10 17c3-3 6-3 8 0-2 3-5 3-8 0zM18 17l3-2v4z"/>')],
    luck: ['ทองนำโชค', ['ได้ทองเพิ่มเป็น 2 เท่า', 'เก็บครบ 25 ทอง ฟื้น 1 หัวใจ', 'ได้ทอง 3 เท่า'], ic('<circle cx="12" cy="12" r="9"/><path d="M12 7l1.500 3.500L17 12l-3.500 1.500L12 17l-1.500-3.500L7 12l3.500-1.500z"/>')]
  };

  // ================= ฉาก =================
  let ren;
  try { ren = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); }
  catch (e) { $('play').textContent = 'เบราว์เซอร์นี้เปิดภาพ 3 มิติไม่ได้'; throw e; }
  document.body.prepend(ren.domElement);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(62, 1, .1, 460);
  scene.fog = new T.Fog('#2e9c86', 14, 120); scene.background = new T.Color('#2e9c86');
  const hemi = new T.HemisphereLight('#eafff0', '#6f7a4a', .78), sunL = new T.DirectionalLight('#ffe9b8', .72); sunL.position.set(30, 60, 25); scene.add(hemi, sunL);
  const water = W.water(), sky = W.sky(), rays = W.rays(), gate = W.gate(); scene.add(water, sky, rays, gate);

  const inst = {}, ICAP = 260;
  for (const k in W.I) { const m = new T.InstancedMesh(W.I[k](), k == 'coin' ? W.coinMat : W.plainMat, ICAP); m.frustumCulled = false; m.count = 0; inst[k] = m; scene.add(m); }
  const unit = new W.Builder(1).add(W.ball(), '#ffffff', [0, 0, 0], [1, 1, 1], [0, 0, 0], .03).geo();
  const PCAP = 320, pMesh = new T.InstancedMesh(unit, new T.MeshBasicMaterial({ transparent: true, opacity: .85 }), PCAP); pMesh.frustumCulled = false; pMesh.setColorAt(0, new T.Color()); scene.add(pMesh);
  const geoCache = {}; const fishG = k => geoCache[k] || (geoCache[k] = W.G[k]());
  const mkFish = (k, len, amp, scale) => { const m = new T.Mesh(fishG(k), W.fishMat(len, amp)); m.scale.setScalar(scale); m.rotation.order = 'YXZ'; return m; };

  const hero = mkFish('gold', 2.4, .34, 1); scene.add(hero);
  const bub = new T.Mesh(new T.IcosahedronGeometry(1.75, 1), new T.MeshPhongMaterial({ color: '#d9fff4', transparent: true, opacity: .25, flatShading: true, shininess: 90, depthWrite: false })); hero.add(bub);
  const shade = new T.Mesh(new T.CircleGeometry(1, 10).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#0a2a22', transparent: true, opacity: .32, depthWrite: false })); scene.add(shade);
  const ring = new T.Mesh(new T.IcosahedronGeometry(1, 2), new T.MeshBasicMaterial({ color: '#fff27a', wireframe: true, transparent: true, opacity: 0, depthWrite: false })); scene.add(ring);
  const mates = Array.from({ length: 5 }, () => { const m = mkFish('gold', 2.4, .4, .32); scene.add(m); return m; });

  const boss = { g: new T.Group(), on: false };
  { boss.m = mkFish('boss', 5.6, .55, 3.6); boss.jaw = new T.Mesh(W.G.jaw(), W.plainMat); boss.jaw.position.set(0, -.2, -1.55); boss.m.add(boss.jaw); boss.g.add(boss.m); scene.add(boss.g); boss.g.visible = false; }
  const lane = new T.Mesh(new T.CylinderGeometry(2.4, 2.4, 26, 10, 1, true).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: '#ff3b1f', transparent: true, opacity: .28, side: T.DoubleSide, depthWrite: false, fog: false })); lane.visible = false; scene.add(lane);
  const stars = new T.Group(); for (let i = 0; i < 5; i++) { const m = new T.Mesh(new T.OctahedronGeometry(.4), new T.MeshBasicMaterial({ color: '#ffe14a', fog: false })); m.position.set(Math.cos(i * 1.257) * 2.6, 0, Math.sin(i * 1.257) * 2.6); stars.add(m); } scene.add(stars);

  const tagTex = {}; // ป้ายเลเวลเหนือหัวปลา
  function tagMat(lv, safe) {
    const k = lv + (safe ? 'g' : 'r'); if (tagTex[k]) return tagTex[k];
    const c = document.createElement('canvas'); c.width = 128; c.height = 56; const x = c.getContext('2d');
    x.fillStyle = safe ? '#2f9e4f' : '#d8361d'; x.beginPath(); x.roundRect ? x.roundRect(3, 3, 122, 50, 16) : x.rect(3, 3, 122, 50); x.fill();
    x.fillStyle = '#fff'; x.font = '600 34px Mitr,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Lv ' + lv, 64, 30);
    return tagTex[k] = new T.SpriteMaterial({ map: new T.CanvasTexture(c), fog: false, depthWrite: false, transparent: true });
  }
  const barkMat = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#ffdf3c'; x.strokeStyle = '#7a1408'; x.lineWidth = 8; x.font = '700 60px Mitr,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeText('!', 32, 34); x.fillText('!', 32, 34); return new T.SpriteMaterial({ map: new T.CanvasTexture(c), fog: false, depthTest: false, transparent: true }); })();

  // ================= สถานะเกม =================
  let state = 'title', chunks = new Map(), items = [], foes = [], shots = [], parts = [], seen = {}, shake = 0, tAll = 0, slowmo = 1, muted = false;
  const p = {}, inp = { x: 0, y: 0, slow: false, dash: false };
  const store = { get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  let cp = null;
  const sk = k => p.sk[k] || 0;
  const saveCp = z => { cp = { z, lv: p.lv, xp: p.xp, gold: p.gold, sk: { ...p.sk }, maxHp: p.maxHp, time: p.time, ate: p.ate }; store.set('fishgold.cp', cp); };

  function begin(from) {
    for (const f of foes) scene.remove(f.m); foes = []; items = []; shots.forEach(s => scene.remove(s.m)); shots = []; parts = [];
    for (const c of chunks.values()) { scene.remove(c.mesh); c.mesh.geometry.dispose(); } chunks.clear();
    const d = from || { z: 0, lv: 1, xp: 0, gold: 0, sk: {}, maxHp: TUNE.hearts, time: 0, ate: 0 };
    Object.assign(p, { hits: 0, s: Math.max(4, d.z * ZONE - (d.z == 3 ? 45 : 0)), x: 0, y: -6, vx: 0, vy: 0, vs: TUNE.drift, lv: d.lv, xp: d.xp, gold: d.gold, sk: { ...d.sk }, maxHp: d.maxHp, hp: d.maxHp, time: d.time, ate: d.ate, full: 0, cd: 0, dash: 0, inv: 2, hid: 0, bubT: 1, shT: 3, shield: 1, shieldT: 0, pend: 0, zone: -1, luck: 0, roll: 0, hitSet: new Set(), camS: 0 });
    p.camS = p.s - 10; boss.on = false; boss.g.visible = false; boss.dead = false; lane.visible = false; gate.userData.doors.position.y = 0; $('bossbar').hidden = true;
    state = 'play'; show(); hud(true); need(p.s); if (!from) hint(touch ? 'ลากนิ้วบนจอเพื่อว่าย' : 'ขยับเมาส์ หรือใช้ WASD เพื่อว่าย', 5, 'move');
  }

  // ---------- สร้าง/ลบช่วงคลองตามตำแหน่ง ----------
  function need(s, bare) {
    const a = Math.floor((s - 24) / LEN), z = Math.floor((s + 150) / LEN);
    for (const [k, c] of chunks) if (k < a || k > z) { scene.remove(c.mesh); c.mesh.geometry.dispose(); chunks.delete(k); }
    for (let i = Math.max(-1, a); i <= z; i++) if (!chunks.has(i)) { const c = W.chunk(i); chunks.set(i, c); scene.add(c.mesh); if (!bare && i >= 0) fill(i); }
  }
  const put = (k, s, x, y, o) => { const q = { k, s, x: clamp(x, -14, 14), y: 0, ph: rnd(0, 6), ...o }; q.y = clamp(y, bed(q.x) + .9, -1); items.push(q); };
  function fill(ci) {
    const s0 = ci * LEN, zn = W.zoneOf(s0 + 1), S = () => s0 + rnd(4, LEN - 2);
    if (s0 >= BOSS - 30) return;
    for (let i = 0; i < [7, 7, 6][zn]; i++) {
      const s = S(), x = rnd(-12, 12), y = rnd(-11, -2), k = zn == 1 && Math.random() < .6 ? 'rice' : Math.random() < .28 ? 'shrimp' : 'pellet';
      for (let j = 0; j < (k == 'shrimp' ? 3 : 5); j++) put(k, s + rnd(-2.2, 2.2), x + rnd(-1.8, 1.8), y + rnd(-1.3, 1.3), { sink: k == 'rice' ? .25 : 0 });
    }
    for (let i = 0; i < 2; i++) { const s = S(), x = rnd(-11, 11), y = rnd(-10, -3); for (let j = 0; j < 4; j++) put('minnow', s + rnd(-2, 2), x + rnd(-2, 2), y + rnd(-1, 1), { yaw: Math.PI }); }
    if (ci > 0) { const s = S(), x = rnd(-9, 9), y = rnd(-9, -4), a = rnd(-.5, .5), h = rnd(-3, 3); for (let j = 0; j < 8; j++) put('coin', s + j * 1.7, x + a * j, y + Math.sin(j / 7 * Math.PI) * h); }
    if (zn == 1) for (let i = 0; i < 2; i++) put('hook', S(), rnd(-12, 12), rnd(-9, -3));
    if (zn == 2 && Math.random() < .5) put('hook', S(), rnd(-12, 12), rnd(-9, -3));
    const odds = [{ tapien: ci > 1 ? 1.2 : 0, duk: ci > 3 ? 1 : 0, chon: ci > 7 ? .4 : 0 }, { tapien: 1.7, duk: 1.4, grai: .7, chon: .5 }, { tapien: 1.6, duk: 1.5, grai: 1.2, chon: 1 }][zn];
    for (const k in odds) for (let n = odds[k]; n > 0; n--) if (Math.random() < n) spawn(k, S(), rnd(-11, 11), KIND[k].low ? -10.5 : rnd(-10, -3));
  }
  function spawn(k, s, x, y) {
    const d = KIND[k], m = mkFish(k, d.len, d.amp, d.scale), tag = new T.Sprite(tagMat(d.lv, p.lv >= d.lv)), bark = new T.Sprite(barkMat);
    tag.scale.set(1.5 / d.scale * 1.15, .66 / d.scale * 1.15, 1); tag.position.y = 1.6 + .35 / d.scale; bark.scale.setScalar(2 / d.scale); bark.position.y = 3; bark.visible = false; m.add(tag, bark); scene.add(m);
    const f = { k, d, m, tag, bark, s, x, y, vs: -d.v, vx: 0, vy: 0, hp: d.hp, mode: 'roam', t: rnd(0, 5), hunt: 0, rest: 0, stun: 0, hitT: 0 }; foes.push(f); return f;
  }

  // ---------- อนุภาค ----------
  const PC = new T.Color();
  function burst(s, x, y, n, col, sp = 5, size = .16, life = .7) { for (let i = 0; i < n && parts.length < PCAP; i++) { const a = rnd(0, 6.28), u = rnd(-1, 1), q = Math.sqrt(1 - u * u) * sp * rnd(.4, 1); parts.push({ s, x, y, vs: Math.cos(a) * q, vx: Math.sin(a) * q, vy: u * sp * .7, t: life * rnd(.6, 1.2), l: life, z: size * rnd(.6, 1.4), c: col, up: 1.5 }); } }

  // ================= เสียง =================
  let ac, master, beat = 0, nextB = 0;
  function audio() { if (ac) { ac.resume && ac.resume(); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = muted ? 0 : .5; master.connect(ac.destination); } catch (e) { ac = null; } }
  function tone(f, d = .12, type = 'sine', v = .2, to = 0, at = 0) { if (!ac || muted) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(master); o.start(t); o.stop(t + d + .02); }
  const sfx = { eat: () => tone(rnd(420, 520), .09, 'sine', .22, 860), big: () => { tone(180, .22, 'triangle', .35, 520); tone(700, .15, 'sine', .15, 1200, .08); }, coin: () => { tone(1180, .07, 'square', .05); tone(1760, .16, 'square', .05, 0, .06); }, dash: () => tone(240, .25, 'sawtooth', .07, 70), hurt: () => { tone(200, .3, 'square', .14, 60); }, hit: () => tone(130, .12, 'square', .16, 60), up: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .25, 'triangle', .18, 0, i * .08)), alert: () => { tone(330, .12, 'square', .09); tone(330, .16, 'square', .09, 0, .16); }, zap: () => tone(900, .2, 'sawtooth', .07, 120), roar: () => { tone(90, .8, 'sawtooth', .25, 38); tone(60, .9, 'square', .12, 30); } };
  const MEL = [0, 2, 4, 3, 2, -1, 1, 2, 4, 5, 4, 2, 1, 0, 1, -1], SC = [262, 294, 330, 392, 440, 523, 587];
  function music() { // ทำนองห้าเสียงแบบระนาด
    if (!ac || muted || (state != 'play' && state != 'pick')) return; const t = ac.currentTime; if (nextB < t) nextB = t + .05;
    while (nextB < t + .25) { const n = MEL[beat % 16], hot = boss.on && !boss.dead, st = hot ? .16 : .24; if (n >= 0 && (hot || beat % 32 < 24)) { tone(SC[n] * (beat % 32 > 15 ? 1 : 1), .28, 'triangle', .055, 0, nextB - t); } if (beat % 4 == 0) tone(hot ? [65, 65, 78, 73][(beat >> 2) % 4] : [131, 98, 110, 98][(beat >> 2) % 4], .5, 'sine', .11, 0, nextB - t); beat++; nextB += st; }
  }

  // ================= HUD =================
  const HEART = on => `<svg viewBox="0 0 24 24"><path d="M12 21S3 15.500 3 9.200C3 6 5.400 4 7.800 4c1.900 0 3.400 1 4.200 2.500C12.800 5 14.300 4 16.200 4 18.600 4 21 6 21 9.200 21 15.500 12 21 12 21z" fill="${on ? '#f2452e' : '#0b3b3cb3'}" stroke="#fff" stroke-width="1.600"/></svg>`;
  let hs = '';
  function hud(all) {
    const k = [p.hp, p.maxHp, p.lv, p.xp, p.gold, JSON.stringify(p.sk)].join(); if (k == hs && !all) return; hs = k;
    $('hearts').innerHTML = Array.from({ length: p.maxHp }, (_, i) => HEART(i < p.hp)).join('');
    $('xpI').style.transform = `scaleX(${clamp(p.xp / TUNE.need(p.lv), 0, 1)})`; $('xpT').textContent = `เลเวล ${p.lv}`; $('gold').textContent = p.gold;
    $('sk').innerHTML = Object.entries(p.sk).map(([a, n]) => `<span title="${SKILL[a][0]}">${SKILL[a][2]}<em>${n}</em></span>`).join('');
  }
  let hintT = 0;
  function hint(t, d = 3.5, once) { if (once) { if (seen[once]) return; seen[once] = 1; } $('hint').textContent = t; $('hint').style.opacity = 1; hintT = d; }
  let zoneTm = 0;
  function banner(a, b) { $('zoneT').textContent = a; $('zoneS').textContent = b; $('zone').style.opacity = 1; zoneTm = 3; }
  function show() { $('title').hidden = state != 'title'; $('hud').hidden = state == 'title'; $('pick').hidden = state != 'pick'; $('menu').hidden = !['pause', 'dead', 'won'].includes(state); if (state != 'play') $('hint').style.opacity = 0; $('zone').hidden = state != 'play'; document.body.style.cursor = state == 'play' && !touch ? 'crosshair' : ''; }
  const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  function menu(st, t, d, a) { state = st; $('menuT').textContent = t; $('menuP').textContent = d; $('menuA').textContent = a; $('menuB').hidden = st == 'won'; $('stats').innerHTML = [[p.lv, 'เลเวล'], [p.gold, 'ทอง'], [p.ate, 'กินไปแล้ว'], [clock(p.time), 'เวลา']].map(q => `<div><b>${q[0]}</b><span>${q[1]}</span></div>`).join(''); show(); $('menuA').focus({ preventScroll: true }); }

  // ---------- เลเวลอัพ ----------
  let offer = [];
  function openPick() {
    const pool = Object.keys(SKILL).filter(k => sk(k) < 3); if (!pool.length) { p.pend = 0; p.gold += 20; return; }
    offer = []; while (offer.length < 3 && pool.length) offer.push(pool.splice(Math.random() * pool.length | 0, 1)[0]);
    state = 'pick'; $('pickT').textContent = `เลเวล ${p.lv - p.pend + 1}!`;
    $('cards').innerHTML = offer.map(k => { const n = sk(k); return `<button data-k="${k}">${SKILL[k][2]}<h3>${SKILL[k][0]}</h3><small>${n ? `อัปเป็นขั้น ${n + 1}` : 'สกิลใหม่'}</small><p>${SKILL[k][1][n]}</p></button>`; }).join('');
    const r = $('reroll'); r.textContent = `สุ่มใหม่ ใช้ ${TUNE.reroll} ทอง (มี ${p.gold})`; r.disabled = p.gold < TUNE.reroll; r.style.opacity = r.disabled ? .5 : 1; show();
  }
  function choose(k) { if (state != 'pick' || !offer.includes(k)) return; p.sk[k] = sk(k) + 1; if (k == 'scale') { p.maxHp++; p.hp = p.maxHp; } if (k == 'shield') { p.shield = 1; } p.pend--; p.inv = Math.max(p.inv, 1.2); state = 'play'; if (p.pend > 0) openPick(); show(); hud(true); }
  function gain(xp) { p.xp += xp; while (p.xp >= TUNE.need(p.lv)) { p.xp -= TUNE.need(p.lv); p.lv++; p.pend++; p.hp = Math.min(p.maxHp, p.hp + 1); burst(p.s, p.x, p.y, 26, '#ffd84a', 8, .2, 1); sfx.up(); for (const f of foes) f.tag.material = tagMat(f.d.lv, p.lv >= f.d.lv); } }
  function feed(n) { p.full += n; if (p.full >= TUNE.healEvery) { p.full -= TUNE.healEvery; if (p.hp < p.maxHp) { p.hp++; burst(p.s, p.x, p.y, 10, '#ff6a5a', 4); } } }

  function hurt(why) {
    if (p.inv > 0 || p.dash > 0 || boss.dead) return false;
    if (sk('shield') && p.shield) { p.shield = 0; p.shieldT = [16, 11, 7][sk('shield') - 1]; p.inv = 1; burst(p.s, p.x, p.y, 22, '#d9fff4', 8); sfx.zap(); return true; }
    p.hp--; p.hits = (p.hits || 0) + 1; p.inv = 1.7; shake = 1; $('hurt').style.opacity = .8; sfx.hurt(); burst(p.s, p.x, p.y, 14, '#ff8f1f', 6);
    if (p.hp <= 0) menu('dead', why == 'boss' ? 'พญาชะโดชนะ' : 'โดนกินซะแล้ว', 'กลับไปเริ่มที่ต้นด่านล่าสุด เลเวลและสกิลจากตอนนั้นยังอยู่', 'ลองอีกครั้ง'); return true;
  }
  function eatFoe(f) { f.dead = 1; p.ate++; gain(f.d.xp); feed(f.d.heal || 4); p.gold += 2; burst(f.s, f.x, f.y, 18, '#ffe9b0', 6, .22); sfx.big(); }
  function hitFoe(f, n) { f.hp -= n; f.hitT = .15; burst(f.s, f.x, f.y, 7, '#fff3c9', 5); sfx.hit(); if (f.hp <= 0) eatFoe(f); }
  const dist = (a, b) => Math.hypot(a.s - b.s, a.x - b.x, a.y - b.y);

  // ================= อัปเดตหลัก =================
  function update(dt) {
    p.time += dt; const L = sk;
    const inBoss = boss.on;
    // --- ปลาทองของเรา ---
    p.inv -= dt; p.cd -= dt; const swift = 1 + .2 * L('swift');
    if (inp.dash && p.cd <= 0) { p.dash = TUNE.dashTime; p.cd = [2, 1.6, 1.2, .85][L('dash')]; p.hitSet.clear(); sfx.dash(); burst(p.s - 1, p.x, p.y, 12, '#e6fff6', 4); }
    inp.dash = false;
    const mag = Math.max(1, Math.hypot(inp.x, inp.y)); let tx = inp.x / mag * 13 * swift, ty = inp.y / mag * 11 * swift;
    if (p.dash > 0) { // พุ่งแล้วช่วยเล็งเป้าใกล้ ๆ ให้นิดหน่อย
      p.dash -= dt; let best = null, bd = 8; const cand = foes.slice(); if (inBoss && !boss.dead) cand.push(boss);
      for (const f of cand) { const ds = f.s - p.s, dl = Math.hypot(f.x - p.x, f.y - p.y); if (ds > -1 && ds < 22 && dl < bd) { bd = dl; best = f; } }
      if (best) { tx += (best.x - p.x) * 6; ty += (best.y - p.y) * 6; }
      if (Math.random() < .7) burst(p.s - 1, p.x, p.y, 1, '#e6fff6', 1.5);
    }
    if (inBoss && boss.st == 'suck' && !boss.dead) { const k = boss.t > .5 ? 7.5 : 0, d = Math.hypot(boss.x - p.x, boss.y - p.y) || 1; if (d < 13) { tx += (boss.x - p.x) / d * k; ty += (boss.y - p.y) / d * k; } }
    p.vx = lerp(p.vx, tx, damp(7 * swift, dt)); p.vy = lerp(p.vy, ty, damp(7 * swift, dt));
    let sp = inp.slow ? TUNE.slow : TUNE.drift;
    if (inBoss) { const home = BOSS - (inp.slow ? 6 : 0) + (boss.st == 'suck' && Math.hypot(boss.x - p.x, boss.y - p.y) < 5 ? 14 : 0); sp = clamp((home - p.s) * 2.2, -16, 16); if (boss.dead) sp = boss.t > 2.2 ? 15 : 0; }
    if (p.dash > 0) sp = Math.max(sp, 0) + TUNE.dashSpeed;
    p.vs = lerp(p.vs, sp, damp(p.dash > 0 ? 20 : 5, dt)); p.s += p.vs * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (inBoss && !boss.dead) p.s = Math.min(p.s, GATE - 8);
    p.x = clamp(p.x, -15, 15); p.y = clamp(p.y, bed(p.x) + 1, -.8);
    let hid = false;
    for (const c of chunks.values()) {
      for (const h of c.hides) if (Math.hypot(h.s - p.s, h.x - p.x) < h.r && p.y < h.top) hid = true;
      for (const q of c.posts) { const a = p.s - q.s, b = p.x - q.x, d = Math.hypot(a, b), R = q.r + .7; if (d < R && p.y < q.top) { p.x = clamp(q.x + (Math.abs(b) < .1 ? 1 : Math.sign(b)) * Math.sqrt(Math.max(0, R * R - a * a)), -15, 15); } }
    }
    p.hid = hid ? p.hid + dt : 0;
    // --- โซนและด่าน ---
    const zi = p.s >= BOSS - 45 ? 3 : W.zoneOf(p.s);
    if (zi != p.zone) { p.zone = zi; if (!cp || cp.z != zi || zi == 0) saveCp(zi); banner(...ZONES[zi]); if (zi) sfx.up(); }
    if (!boss.on && p.s >= BOSS - 2) startBoss();
    if (p.s > 60) hint('กินของกินเพื่อเก็บ XP พอเลเวลอัพจะได้เลือกสกิล', 5, 'eat');
    if (p.s > 150) hint('ป้ายเขียวกินได้ ป้ายแดงต้องหนี หรือพุ่งกัดให้แม่น', 5, 'tag');
    need(p.s);

    // --- ของกิน เหรียญ เบ็ด ---
    const pull = [0, 5, 7.5, 10.5][L('suck')], size = 1.25 + p.lv * .04;
    for (const q of items) {
      const ds = q.s - p.s; if (ds < -16) { q.dead = 1; continue; } if (ds > 60) continue;
      const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(ds, dx, dy);
      if (q.sink) { q.y -= q.sink * dt; if (q.y < bed(q.x) + .5) q.sink = 0; }
      if (q.k == 'minnow') { const run = d < 7 ? 6 : 1.2; q.s += (d < 7 ? Math.max(ds, .5) / d * run : -run * .5) * dt; q.x = clamp(q.x + (d < 7 ? dx / d * run : Math.sin(tAll + q.ph)) * dt, -14, 14); q.y = clamp(q.y + (d < 7 ? dy / d * run * .6 : 0) * dt, bed(q.x) + .6, -.8); q.yaw = d < 7 ? 0 : Math.PI; }
      if (q.k == 'hook') { if (d < 1.35) { if (p.dash > 0) { q.dead = 1; gain(5); feed(4); sfx.eat(); hint('พุ่งฉกเหยื่อได้! +5 XP', 2.5); burst(q.s, q.x, q.y, 10, '#e0507a'); } else if (hurt('hook')) { q.dead = 1; hint('ติดเบ็ด! ถ้าอยากได้เหยื่อต้องพุ่งฉก', 4, 'hook'); } } continue; }
      if (pull && d < pull) { const v = 17 * dt / Math.max(d, .5); q.s -= ds * v; q.x -= dx * v; q.y -= dy * v; }
      if (d < size + (q.k == 'coin' ? .35 : 0)) {
        q.dead = 1;
        if (q.k == 'coin') { const n = [1, 2, 2, 3][L('luck')]; p.gold += n; if (L('luck') > 1) { p.luck += n; if (p.luck >= 25) { p.luck -= 25; p.hp = Math.min(p.maxHp, p.hp + 1); } } sfx.coin(); burst(q.s, q.x, q.y, 4, '#ffd84a', 3); }
        else { p.ate++; gain(FOOD[q.k][0]); feed(FOOD[q.k][1]); sfx.eat(); burst(q.s, q.x, q.y, 4, '#ffe0c0', 3, .12); }
      }
    }
    items = items.filter(q => !q.dead);

    // --- ปลาตัวอื่น ---
    let back = null;
    for (const f of foes) {
      const d = f.d, ds = p.s - f.s, dx = p.x - f.x, dy = p.y - f.y, D = Math.hypot(ds, dx, dy) || 1; f.t += dt; f.hitT -= dt; f.rest -= dt; f.stun -= dt;
      if (ds > 45 || (ds > 26 && f.mode == 'roam')) { f.dead = 1; continue; }
      const eat = p.lv >= d.lv; let ts = -d.v, vx = Math.sin(f.t * .7) * 2, vy = Math.sin(f.t * .5 + 2) * .8, tn = 1.5;
      if (f.stun > 0) { ts = vx = 0; vy = .4; tn = 4; }
      else if (d.hunt && !eat || f.k == 'fry') {
        if (f.mode == 'roam' && f.rest <= 0 && D < d.sight && ds < 6 && Math.hypot(dx, dy) < 15 && p.hid < .25) { f.mode = 'hunt'; f.hunt = 7; if (f.k != 'fry') { sfx.alert(); hint(`${d.name}เห็นเราแล้ว! พุ่งหนี หรือหลบเข้ากอสาหร่าย`, 4, 'hunt' + f.k); } }
        if (f.mode == 'hunt') { f.hunt -= dt; if (f.hunt <= 0 || (p.hid > .25 && f.k != 'fry')) { f.mode = 'roam'; f.rest = 4; } const v = d.hunt; ts = ds / D * v + (boss.on ? 0 : ds > 0 ? TUNE.drift * .12 : 0); vx = dx / D * v; vy = dy / D * v; tn = d.turn; if (ds > 1 && f.k != 'fry') back = back && back.s > f.s ? back : f; }
      } else if (eat && D < 9) { ts = -ds / D * d.v * 1.5; vx = -dx / D * d.v; vy = -dy / D * 2; }
      const k = damp(tn, dt); f.vs = lerp(f.vs, ts, k); f.vx = lerp(f.vx, vx, k); f.vy = lerp(f.vy, vy, k);
      f.s += f.vs * dt; f.x = clamp(f.x + f.vx * dt, -14, 14); f.y = clamp(f.y + f.vy * dt, bed(f.x) + d.r * .8, -1.2);
      f.bark.visible = f.mode == 'hunt' && f.k != 'fry'; f.tag.visible = !f.bark.visible;
      const R = d.r + .7 + p.lv * .03 + (p.dash > 0 ? .9 : 0);
      if (D < R) {
        if (eat) eatFoe(f);
        else if (p.dash > 0) { if (!p.hitSet.has(f)) { p.hitSet.add(f); f.stun = 1.3; hitFoe(f, TUNE.dashDmg(p.lv) + L('dash')); } }
        else if (d.hunt && f.stun <= 0 && p.hid < .25) { if (hurt('fish')) { f.mode = 'roam'; f.rest = 3; f.vs = -8; } }
      }
    }
    $('behind').hidden = !back; if (back) $('behind').style.left = clamp(50 + (back.x - p.x) * 2.5, 12, 84) + '%';

    // --- สกิลอัตโนมัติ ---
    const targets = () => { const a = foes.filter(f => !f.dead && (p.lv < f.d.lv || f.k == 'fry') && f.d.hunt && dist(f, p) < 26); if (boss.on && !boss.dead && boss.st != 'gone') a.push(boss); return a.sort((a, b) => dist(a, p) - dist(b, p)); };
    if (L('bubble')) { p.bubT -= dt; if (p.bubT <= 0) { const t = targets(); if (t.length) { p.bubT = L('bubble') > 1 ? 1.1 : 1.6; for (let i = 0; i < (L('bubble') > 2 ? 2 : 1); i++) shoot('bub', p.s + 1, p.x + i * 1.2 - .3, p.y + .4, 14, 0, 0, t[i % t.length]); tone(500, .1, 'sine', .1, 900); } } }
    if (L('shock')) { p.shT -= dt; if (p.shT <= 0) { const R = L('shock') > 1 ? 13 : 9, t = targets().filter(f => dist(f, p) < R + (f == boss ? 6 : 0)); if (t.length) { p.shT = L('shock') > 2 ? 3.5 : 6; ring.userData = { t: .45, R }; sfx.zap(); for (const f of t) f == boss ? hitBoss(2 + L('shock')) : (f.stun = 2, hitFoe(f, 1 + L('shock'))); } } }
    if (L('shield') && !p.shield) { p.shieldT -= dt; if (p.shieldT <= 0) p.shield = 1; }
    const nm = [0, 2, 3, 5][L('school')]; mates.forEach((m, i) => {
      m.visible = i < nm; if (i >= nm) return; const a = tAll * 2.6 + i / nm * 6.283, q = m.userData; q.s = p.s + Math.cos(a) * 3.2; q.x = p.x + Math.sin(a) * 3.2; q.y = p.y + Math.sin(a * 1.7) * .9; q.cd = (q.cd || 0) - dt; place(m, q.s, q.x, q.y, Math.cos(a), 0, -Math.sin(a)); m.material.userData.ph.value += dt * 14;
      if (q.cd <= 0) for (const f of targets()) if (dist(f, q) < (f == boss ? 4 : f.d.r + 1.6)) { q.cd = .8; f == boss ? hitBoss(1) : hitFoe(f, 1); break; }
    });
    foes = foes.filter(f => { if (f.dead) { scene.remove(f.m); f.m.material.dispose(); } return !f.dead; });

    // --- กระสุน ---
    for (const q of shots) {
      q.t -= dt; if (q.k == 'bub' && q.to && !q.to.dead) { const o = q.to, d = dist(o, q) || 1; q.vs = lerp(q.vs, (o.s - q.s) / d * 24, damp(5, dt)); q.vx = lerp(q.vx, (o.x - q.x) / d * 24, damp(5, dt)); q.vy = lerp(q.vy, (o.y - q.y) / d * 24, damp(5, dt)); if (d < (o == boss ? 3.4 : o.d.r + .8)) { q.t = 0; burst(q.s, q.x, q.y, 9, '#d9fff4', 5); o == boss ? hitBoss(2) : hitFoe(o, 2); } }
      q.s += q.vs * dt; q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.k == 'mud' && dist(q, p) < 1.55) { if (p.dash > 0 || hurt('boss')) { q.t = 0; burst(q.s, q.x, q.y, 10, '#8a6a3c', 5); } }
      if (q.t <= 0) scene.remove(q.m);
    }
    shots = shots.filter(q => q.t > 0);
    if (boss.on) upBoss(dt);
    if (p.pend > 0 && state == 'play' && !boss.dead) openPick();
  }
  const shotMat = { bub: new T.MeshPhongMaterial({ color: '#c9fff0', transparent: true, opacity: .7, flatShading: true }), mud: new T.MeshLambertMaterial({ color: '#8a3a78', emissive: '#3c0d38' }) };
  function shoot(k, s, x, y, vs, vx, vy, to) { const m = new T.Mesh(unit, shotMat[k]); m.scale.setScalar(k == 'bub' ? .5 : .95); scene.add(m); shots.push({ k, m, s, x, y, vs, vx, vy, to, t: 4.5 }); }

  // ================= บอส: พญาชะโด =================
  const MOVES = ['charge', 'spit', 'suck', 'charge', 'summon', 'spit'];
  function startBoss() { Object.assign(boss, { on: true, dead: false, s: BOSS + 55, x: 0, y: -6, hp: TUNE.bossHp, max: TUNE.bossHp, st: 'intro', t: 0, i: 0, n: 0, hitT: 0, jawA: 0, vx: 0, vy: 0, rage: false }); boss.g.visible = true; $('bossbar').hidden = false; foes.forEach(f => f.dead = 1); sfx.roar(); hint('ว่ายให้ตรงตัวบอสแล้วพุ่งกัด หลบเมื่อเห็นแนวสีแดง', 6, 'boss'); }
  function set(st) { boss.st = st; boss.t = 0; boss.n = 0; }
  function hitBoss(n) {
    if (boss.dead || boss.st == 'intro' || boss.st == 'gone') return; if (boss.st == 'stun') n *= 2; boss.hp -= n; boss.hitT = .14; burst(boss.s - 6, boss.x, boss.y, 10, '#ffd9a0', 7, .22); sfx.hit();
    if (!boss.rage && boss.hp < boss.max / 2) { boss.rage = true; sfx.roar(); shake = 1; hint('พญาชะโดโกรธแล้ว!', 3); }
    if (boss.hp <= 0) { boss.dead = true; boss.t = 0; boss.hp = 0; lane.visible = false; shots.forEach(q => q.t = 0); foes.forEach(f => f.dead = 1); sfx.roar(); shake = 1.4; p.inv = 99; p.gold += 100; $('hint').style.opacity = 0; }
  }
  function upBoss(dt) {
    const b = boss; b.t += dt; b.hitT -= dt; const q = b.rage ? 1.3 : 1; let ds = b.s - BOSS, jaw = .12, face = -1;
    const go = (s, x, y, k) => { const a = damp(k, dt); b.s = lerp(b.s, BOSS + s, a); b.x = lerp(b.x, x, a); b.y = lerp(b.y, clamp(y, -9.5, -3.2), a); };
    if (b.dead) {
      b.y = lerp(b.y, 1.5, damp(.5, dt)); b.s += 2 * dt; b.m.rotation.z = lerp(b.m.rotation.z, Math.PI, damp(1, dt));
      if (Math.random() < .5) burst(b.s + rnd(-6, 6), b.x + rnd(-2, 2), b.y, 3, Math.random() < .5 ? '#ffd84a' : '#d9fff4', 6, .3, 1.4);
      gate.userData.doors.position.y = Math.min(19, Math.max(0, b.t - 1) * 9); if (b.t > 2) { inp.x = clamp(-p.x * .3, -1, 1); inp.y = clamp((-6 - p.y) * .3, -1, 1); }
      if (b.t > 7.5 && state == 'play') { const old = store.get('fishgold.best'); if (!old || p.time < old) store.set('fishgold.best', p.time); cp = null; store.set('fishgold.cp', null); sfx.up(); menu('won', 'เจ้าคลองตัวใหม่', `โค่นพญาชะโดได้แล้ว ประตูน้ำเปิด ปลาทองออกสู่แม่น้ำ${old ? ` · สถิติเดิม ${clock(old)}` : ''}`, 'เล่นอีกรอบ'); }
    } else if (b.st == 'intro') { go(18, 0, -6, 1.5); jaw = b.t > 1 && b.t < 2.2 ? .9 : .1; if (b.t > 2.8) set('hover'); }
    else if (b.st == 'hover') { go(15 + Math.sin(b.t * 2) * 1.5, p.x * .6 + Math.sin(tAll * 1.1) * 4, p.y * .6 - 1.6 + Math.sin(tAll * .9) * 2, 1.4); if (b.t > 2.3 / q) set(MOVES[b.i++ % MOVES.length]); }
    else if (b.st == 'charge') { // เล็ง -> พุ่งตามแนวแดง
      const aim = 1.25 / q; if (b.t < aim) { go(26, p.x, p.y, b.t < aim * .75 ? 5 : 0); jaw = .5; lane.visible = true; lane.position.set(cx(BOSS) + b.x, b.y, -(BOSS + 11)); lane.rotation.y = 0; lane.material.opacity = .15 + .2 * Math.abs(Math.sin(b.t * 14)); }
      else { if (!b.n) { b.n = 1; sfx.roar(); } lane.visible = false; jaw = .9; b.s -= 62 * q * dt; if (ds < -28) { set('gone'); shake = .6; } }
    } else if (b.st == 'gone') { if (b.t < .9) { b.s = BOSS + 55; b.x = clamp(-b.x * .5, -8, 8); b.y = -6; } else { go(13, 0, -6, 2.4); if (ds < 17) { set('stun'); hint('บอสหมดแรง กัดตอนนี้แรงสองเท่า!', 3); } } }
    else if (b.st == 'stun') { go(12.5, b.x, b.y, 1); jaw = .35; if (b.t > 3.4) set('hover'); }
    else if (b.st == 'spit') { // พ่นโคลน
      go(18, Math.sin(b.t * 1.6) * 7, -6, 2); jaw = .55 + .3 * Math.sin(b.t * 14); const gap = .62 / q; if (b.t > .7 && b.t - .7 > b.n * gap) { b.n++; const s = b.s - 8, d = Math.hypot(p.s - s, p.x - b.x, p.y - b.y), v = 17 * q; for (const a of b.rage ? [-7, -3.5, 0, 3.5, 7] : [-5, 0, 5]) shoot('mud', s, b.x, b.y, (p.s - s) / d * v, (p.x - b.x) / d * v + a, (p.y - b.y) / d * v + (b.n % 2 ? a * .3 : -a * .3)); tone(140, .15, 'square', .1, 70); } if (b.n > 4) set('hover');
    } else if (b.st == 'suck') { go(15, b.x, b.y, 1.5); jaw = 1.05; if (b.t < .1) hint('มันกำลังดูด! ว่ายหนีออกด้านข้าง', 2.5); if (parts.length < 260) for (let i = 0; i < 2; i++) { const a = rnd(0, 6.28), r = rnd(3, 9), s = b.s - 24; parts.push({ s, x: b.x + Math.cos(a) * r, y: clamp(b.y + Math.sin(a) * r, -12, -.5), vs: 22, vx: -Math.cos(a) * r * 1.2, vy: -Math.sin(a) * r * 1.2, t: .75, l: .75, z: .13, c: '#d9fff4', up: 0 }); } if (b.t > 3.6) set('hover'); }
    else if (b.st == 'summon') { go(24, 0, -6, 2); jaw = .8; if (b.t > .6 && b.n < (b.rage ? 5 : 4)) { b.n++; b.t = .35; const f = spawn('fry', b.s - 6, b.x + rnd(-5, 5), b.y + rnd(-3, 3)); f.mode = 'hunt'; f.hunt = 9; if (b.n == 1) hint('ลูกชะโดกินได้ ช่วยเติมหัวใจ', 3, 'fry'); } if (b.t > 1.8) set('hover'); }
    if (!b.dead && b.st != 'gone') { // ลำตัวยาว เช็คสามจุด
      let D = 99; for (const o of [-6, -2.5, 1.5]) D = Math.min(D, Math.hypot(b.s + o - p.s, b.x - p.x, b.y - p.y));
      if (p.dash > 0 && D < 4 && !p.hitSet.has(b)) { p.hitSet.add(b); hitBoss(TUNE.dashDmg(p.lv) + sk('dash')); p.dash = 0; p.vs = -14; p.inv = Math.max(p.inv, .6); }
      else if (D < 2.7) hurt('boss');
    }
    b.jawA = lerp(b.jawA, jaw, damp(10, dt)); b.jaw.rotation.x = -b.jawA * .8;
    const fast = b.st == 'charge' ? 16 : 5; b.m.material.userData.ph.value += dt * fast * q;
    b.m.material.emissive.set(b.hitT > 0 ? '#ff9a7a' : b.rage ? '#3a0a04' : '#000000');
    const y0 = b.st == 'stun' ? Math.sin(b.t * 7) * .25 : clamp((p.x - b.x) * -.03, -.4, .4); b.m.rotation.y = Math.PI + y0; b.m.position.set(cx(b.s) + b.x, b.y, -b.s);
    stars.visible = b.st == 'stun' && !b.dead; stars.position.set(cx(b.s) + b.x, b.y + 3.2, -b.s + 5); stars.rotation.y += dt * 4;
    $('bossI').style.transform = `scaleX(${b.hp / b.max})`;
  }

  // ================= วาด =================
  const V = new T.Vector3(), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), S3 = new T.Vector3();
  function place(m, s, x, y, vs, vy, vx, roll = 0) { m.position.set(cx(s) + x, y, -s); m.rotation.set(clamp(Math.atan2(vy, Math.hypot(vs, vx)), -.8, .8), Math.atan2(-(vx + vs * slope(s)), vs), roll); }
  const cFog = new T.Color(), look = new T.Vector3(), cpos = new T.Vector3();
  function sync(dt) {
    tAll += dt; W.time.value = tAll; const title = state == 'title';
    if (title) {
      // ปลาทองกระโดดเหนือน้ำบนหน้าแรก
      const u = (tAll % 3.4) / 3.4, a = u * 2 - .5, s = 21 + u * 9, y = a > 0 && a < 1 ? Math.sin(a * Math.PI) * 4.6 - .6 : -.9; const vy = a > 0 && a < 1 ? Math.cos(a * Math.PI) * 9 : 0;
      const wide = cam.aspect > 1; hero.scale.setScalar(1.55); hero.visible = true; place(hero, s, wide ? 5 : 1, y, 5, vy, 1.5); hero.rotation.y -= .9; hero.material.userData.ph.value += dt * 12; bub.visible = false; mates.forEach(m => m.visible = false); shade.visible = false;
      if (Math.abs(a) < .03 || Math.abs(a - 1) < .03) burst(s, (wide ? 5 : 1), 0, 5, '#eafff6', 5, .2, .7);
      cam.position.set(cx(6) + Math.sin(tAll * .2) * 1.2 - 1, 6.2, -6 + (wide ? 0 : 7)); cam.lookAt(cx(40) + 1, wide ? 3 : 1.5, -46); cFog.set('#ffcf95'); scene.fog.near = 60; scene.fog.far = 210;
      water.material.opacity = .8; sky.visible = true; rays.visible = false; ring.visible = stars.visible = false; need(20, true);
    } else {
      const big = .82 + p.lv * .035; hero.scale.setScalar(big); hero.visible = p.inv <= 0 || p.inv > 20 || Math.floor(p.inv * 12) % 2 == 0 || p.dash > 0;
      p.roll = lerp(p.roll || 0, clamp(-p.vx * .05, -.6, .6), damp(8, dt)); place(hero, p.s, p.x, p.y, Math.max(8, p.vs), p.vy * .8, p.vx * .8, p.roll); hero.material.userData.ph.value += dt * (p.dash > 0 ? 34 : 9 + Math.abs(p.vx) * .5);
      hero.material.emissive.setRGB(.012 * Math.min(p.lv, 14), .006 * Math.min(p.lv, 14), 0); bub.visible = !!sk('shield') && !!p.shield;
      shade.visible = true; const by = bed(p.x) + .75; shade.position.set(cx(p.s) + p.x, by, -p.s); shade.scale.setScalar(big * clamp(1.5 - (p.y - by) * .05, .7, 1.5));
      const D = 9 + p.lv * .2 + (cam.aspect < 1 ? 3 : 0) + (boss.on ? 3 : 0); p.camS = lerp(p.camS, p.s - D, damp(7, dt)); p.camS = clamp(p.camS, p.s - D - 5, p.s - D + 3);
      const tall = cam.aspect < 1, X = p.x * (tall ? .93 : .82); cpos.set(cx(p.camS) + X, clamp(p.y * .85 + 1.7 + (boss.on ? 2.2 : 0), bed(X) + 1.6, -1), -p.camS); cam.position.copy(cpos);
      const ls = p.camS + D + 16; look.set(cx(ls) + p.x * (tall ? .93 : .86), p.y * .92 + (boss.on ? .9 : .1), -ls); if (shake > 0 && !calm) { shake -= dt * 2; cam.position.x += Math.sin(tAll * 60) * shake * .3; cam.position.y += Math.cos(tAll * 53) * shake * .22; } cam.lookAt(look);
      cam.position.y = Math.min(cam.position.y, -.7);
      const z = p.s / ZONE, i = clamp(Math.floor(z), 0, 2), k = W.smooth(.9, 1, z - i); cFog.set(W.PAL[i].water); if (i < 2) cFog.lerp(PC.set(W.PAL[i + 1].water), k); if (boss.rage && !boss.dead) cFog.lerp(PC.set('#5a2a3a'), .4); if (boss.dead) cFog.lerp(PC.set('#f2b84a'), clamp((boss.t - 1) / 3, 0, .85));
      scene.fog.near = 10; scene.fog.far = i == 2 ? 100 : 118; water.material.opacity = .5; sky.visible = false; rays.visible = true;
      const ce = -cam.position.z; rays.children.forEach(m => { const o = m.userData, s = ce + 10 + ((o.o - ce) % 132 + 132) % 132; m.position.set(cx(s) + o.x, -10, -s); m.scale.y = 1; });
      if (ring.userData.t > 0) { ring.userData.t -= dt; const k = 1 - ring.userData.t / .45; ring.visible = true; ring.position.copy(hero.position); ring.scale.setScalar(1 + k * ring.userData.R); ring.material.opacity = .7 * (1 - k); } else ring.visible = false;
      if (!boss.on) stars.visible = false; else boss.g.visible = true;
    }
    if (title || state == 'dead') scene.fog.color.copy(cFog); else scene.fog.color.lerp(cFog, damp(4, dt)); scene.background.copy(scene.fog.color);
    water.position.set(cx(-cam.position.z + 60), 0, Math.round((cam.position.z - 95) / 4) * 4); sky.position.set(cam.position.x, 0, cam.position.z); gate.visible = p.s > BOSS - 160 && !title;
    for (const f of foes) { place(f.m, f.s, f.x, f.y, f.vs, f.vy, f.vx); f.m.material.userData.ph.value += dt * (f.mode == 'hunt' ? 15 : 6); f.m.material.emissive.set(f.hitT > 0 ? '#ff8a6a' : f.stun > 0 ? '#5a5a10' : '#000'); }
    for (const q of shots) { q.m.position.set(cx(q.s) + q.x, q.y, -q.s); q.m.rotation.x += dt * 4; }
    for (const k in inst) inst[k].count = 0;
    if (!title) for (const q of items) { if (q.s > p.s + 125) continue; const m = inst[q.k]; if (m.count >= ICAP) continue; const bob = q.k == 'hook' ? 0 : Math.sin(tAll * 2 + q.ph) * .12; E.set(0, q.k == 'coin' ? tAll * 3 + q.s * .3 : q.k == 'hook' ? 0 : q.k == 'minnow' ? q.yaw + Math.sin(tAll * 16 + q.ph) * .3 : q.ph + tAll, 0); M.compose(V.set(cx(q.s) + q.x, q.y + bob, -q.s), Q.setFromEuler(E), S3.setScalar(q.k == 'coin' ? 1.05 : 1.1)); m.setMatrixAt(m.count++, M); }
    for (const k in inst) inst[k].instanceMatrix.needsUpdate = true;
    if (!title && Math.random() < .25 && parts.length < 200) parts.push({ s: p.s + rnd(5, 40), x: rnd(-13, 13), y: rnd(-12, -3), vs: 1, vx: 0, vy: 1.2, t: 2.5, l: 2.5, z: .09, c: '#d9fff0', up: .4 });
    Q.identity(); let n = 0; for (const q of parts) { q.t -= dt; q.s += q.vs * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (title ? -9 : q.up) * dt; if (!title) { q.vs *= 1 - dt; q.vx *= 1 - dt; } if (q.t > 0 && n < PCAP) { M.compose(V.set(cx(q.s) + q.x, q.y, -q.s), Q, S3.setScalar(q.z * Math.min(1, q.t / q.l * 2))); pMesh.setMatrixAt(n, M); pMesh.setColorAt(n++, PC.set(q.c)); } }
    parts = parts.filter(q => q.t > 0); pMesh.count = n; pMesh.instanceMatrix.needsUpdate = true; pMesh.instanceColor.needsUpdate = true;
  }

  // ================= การควบคุม =================
  const keys = {}, mouse = { x: 0, y: 0, on: false, slow: false }; let touch = matchMedia('(pointer:coarse)').matches, stick = null;
  const isKey = (...c) => c.some(k => keys[k]);
  function read() {
    if (boss.on && boss.dead) { inp.slow = false; return; }
    let x = (isKey('KeyD', 'ArrowRight') ? 1 : 0) - (isKey('KeyA', 'ArrowLeft') ? 1 : 0), y = (isKey('KeyW', 'ArrowUp') ? 1 : 0) - (isKey('KeyS', 'ArrowDown') ? 1 : 0);
    if (x || y) mouse.on = false;
    else if (stick) { x = stick.x; y = stick.y; }
    else if (mouse.on) { V.copy(hero.position).project(cam); const dx = (mouse.x - V.x) * Math.max(1, cam.aspect) * 2.4, dy = (mouse.y - V.y) * 2.8, d = Math.hypot(dx, dy); if (d > .12) { x = clamp(dx, -1, 1); y = clamp(dy, -1, 1); } }
    inp.x = x; inp.y = y; inp.slow = isKey('ShiftLeft', 'ShiftRight') || mouse.slow;
  }
  addEventListener('keydown', e => {
    if (e.repeat && e.code != 'Tab') { if (/Arrow|Space/.test(e.code) && state == 'play') e.preventDefault(); return; } keys[e.code] = true;
    if (state == 'play') { if (e.code == 'Space') { inp.dash = true; e.preventDefault(); } if (/Arrow/.test(e.code)) e.preventDefault(); if (e.code == 'KeyP' || e.code == 'Escape') pause(); }
    else if (state == 'pause' && (e.code == 'KeyP' || e.code == 'Escape')) resume();
    else if (state == 'pick') { const i = ['Digit1', 'Digit2', 'Digit3'].indexOf(e.code); if (i >= 0 && offer[i]) choose(offer[i]); }
    if (e.code == 'KeyM') mute();
  });
  addEventListener('keyup', e => keys[e.code] = false);
  const cv = ren.domElement;
  addEventListener('pointermove', e => { if (e.pointerType == 'mouse') { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = 1 - e.clientY / innerHeight * 2; mouse.on = true; } else if (stick && e.pointerId == stick.id) { const dx = (e.clientX - stick.ox) / 46, dy = (stick.oy - e.clientY) / 46, d = Math.max(1, Math.hypot(dx, dy)); stick.x = dx / d; stick.y = dy / d; $('stick').firstElementChild.style.transform = `translate(${stick.x * 42}px,${-stick.y * 42}px)`; } });
  cv.addEventListener('pointerdown', e => { if (state != 'play') return; if (e.pointerType == 'mouse') { if (e.button == 2) mouse.slow = true; else inp.dash = true; } else if (!stick) { stick = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: 0, y: 0 }; const s = $('stick'); s.hidden = false; s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; s.firstElementChild.style.transform = ''; } });
  const up = e => { if (e.pointerType == 'mouse') mouse.slow = false; else if (stick && e.pointerId == stick.id) { stick = null; $('stick').hidden = true; } };
  addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('contextmenu', e => e.preventDefault());
  $('dashPc').addEventListener('pointerdown', e => { e.preventDefault(); inp.dash = true; });
  $('slow').addEventListener('pointerdown', e => { e.preventDefault(); mouse.slow = true; }); for (const k of ['pointerup', 'pointercancel', 'pointerleave']) $('slow').addEventListener(k, () => mouse.slow = false);
  function pause() { if (state == 'play' && !(boss.on && boss.dead)) menu('pause', 'พักเกม', 'น้ำหยุดไหลรออยู่', 'เล่นต่อ'); }
  function resume() { state = 'play'; show(); }
  function mute() { muted = !muted; if (master) master.gain.value = muted ? 0 : .5; $('sndw').style.display = muted ? 'none' : ''; }
  $('pause').onclick = pause; $('mute').onclick = mute;
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; mouse.slow = false; pause(); }); document.addEventListener('visibilitychange', () => document.hidden && pause());
  $('play').onclick = () => { audio(); begin(); }; $('cont').onclick = () => { audio(); begin(cp); };
  $('menuA').onclick = () => { audio(); state == 'pause' ? resume() : begin(state == 'dead' ? cp : null); }; $('menuB').onclick = () => { audio(); begin(); };
  $('cards').onclick = e => { const b = e.target.closest('button'); if (b) choose(b.dataset.k); };
  $('reroll').onclick = () => { if (p.gold >= TUNE.reroll) { p.gold -= TUNE.reroll; openPick(); hud(true); } };

  // ================= ลูปเกม =================
  let pr = Math.min(devicePixelRatio || 1, 1.75), slowN = 0;
  function size() { const w = innerWidth, h = innerHeight; ren.setPixelRatio(pr); ren.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 80 : 60; cam.updateProjectionMatrix(); }
  addEventListener('resize', size); size();
  function step(dt) {
    if (state == 'play') { read(); update(dt); hud(); $('hide').hidden = !(p.hid > .25); $('dashPc').style.setProperty('--p', 100 * (1 - clamp(p.cd / [2, 1.6, 1.2, .85][sk('dash')], 0, 1)) + '%'); $('me').style.left = clamp(p.s / BOSS * 100, 0, 100) + '%'; }
    if (hintT > 0 && (hintT -= dt) <= 0) $('hint').style.opacity = 0; if (zoneTm > 0 && (zoneTm -= dt) <= 0) $('zone').style.opacity = 0;
    const h = $('hurt'), o = +h.style.opacity || 0; if (o > 0) h.style.opacity = Math.max(0, o - dt * 2);
    sync(state == 'pause' ? 0 : state == 'pick' ? dt * .15 : dt); music();
  }
  let last = 0, live = true;
  function frame(t) {
    if (!live) return; requestAnimationFrame(frame); const raw = (t - last) / 1000 || .016; last = t; step(Math.min(raw, .05)); ren.render(scene, cam);
    if (raw > .028 && raw < .5) { if (++slowN > 50 && pr > .8) { pr = Math.max(.75, pr * .8); slowN = 0; size(); } } else slowN = Math.max(0, slowN - .5); // เครื่องช้าให้ลดความละเอียดเอง
  }
  function boot(d) {
    cp = d && d.cp || store.get('fishgold.cp'); if (cp && (cp.z > 0 || cp.lv > 1)) { $('cont').hidden = false; $('cont').textContent = `เล่นต่อจาก${ZONES[cp.z][0]}`; }
    $('keysPc').hidden = touch; $('keysTouch').hidden = !touch; $('play').disabled = false; $('play').textContent = 'ลงคลอง'; show(); requestAnimationFrame(frame);
  }
  window.fishgold = { p, boss, inp, TUNE, step, begin, choose, get state() { return state; }, get offer() { return offer; }, get foes() { return foes; }, get items() { return items; }, get shots() { return shots; }, keys, stop: () => live = false, render: () => ren.render(scene, cam), startAt: (z, lv, s) => begin({ z, lv, xp: 0, gold: 40, sk: s || {}, maxHp: 5, time: 0, ate: 0 }) };
  const hot = window.claude && window.claude.hot; hot && hot.snapshot && hot.snapshot(() => ({ cp }));
  hot && hot.ready ? hot.ready(boot) : boot(hot && hot.data || {});
}
