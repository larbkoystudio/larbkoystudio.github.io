{
const $ = id => document.getElementById(id), touch = matchMedia('(pointer:coarse)').matches, SAVE = 'pa99-save';
const load = () => { try { return JSON.parse(localStorage.getItem(SAVE)); } catch { return null; } };
const store = () => { try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch {} };
let lowQ = false; try { lowQ = localStorage.getItem('pa99-q') === '0'; } catch {}

/* ---------- ไอคอน ---------- */
const I = {
  heart: 'M12 20S4 15 4 9a4 4 0 0 1 8-1.500a4 4 0 0 1 8 1.500c0 6-8 11-8 11z', food: 'M14 4c4 0 6 3 6 6s-3 5-6 5l-3 0-5 5-2-2 5-5 0-3c0-3 2-6 5-6z', drop: 'M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z', bolt: 'M13 3 5 13h6l-1 8 8-11h-6z',
  axe: 'M5 21 15 8M12 5c2-2 6-3 9-1 0 4-1 7-4 9-1-3-3-5-5-8z', hand: 'M7 12V6a1.500 1.500 0 0 1 3 0v5V4.500a1.500 1.500 0 0 1 3 0V11V6a1.500 1.500 0 0 1 3 0v7c1-2 3-2 3.500-1L17 18c-1 2-3 3-5 3-4 0-5-3-5-5z', run: 'M14 4.500a1 1 0 1 0 .1 0M8 9l4-2 3 4 4 1M12 7l-2 6 4 3v5M10 13l-2 4-4 1', torch: 'M8 3h8l-1 6H9zM9 9l1 12h4l1-12M12 13v2', bag: 'M7 9a5 5 0 0 1 10 0v11H7zM10 5V3h4v2M9 14h6v6', eye: 'M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12zM12 9a3 3 0 1 0 .1 0', snd: 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12', mute: 'M4 9v6h4l5 4V5L8 9zM17 10l4 4M21 10l-4 4', pause: 'M8 5v14M16 5v14', x: 'M6 6l12 12M18 6 6 18',
  fire: 'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-4 1-8z', wood: 'M4 15 17 6M7 19 20 10M17 6a2.500 2.500 0 0 1 3 4M4 15a2.500 2.500 0 0 0 3 4', stone: 'M4 16l3-8 7-2 6 6-2 6H6zM7 8l5 4 8 0M12 12l-1 6', bamboo: 'M9 21V3M14 21V3M9 8h5M9 15h5M14 10l5-3M9 12l-5-3', leaf: 'M4 20C4 10 10 4 20 4c0 10-6 16-16 16zM4 20 14 10', fruit: 'M12 8a6 6 0 1 0 .1 0M12 8c0-3 1-4 3-5M12 8v12', banana: 'M5 5c0 9 6 14 15 13-1 3-5 4-9 2C6 18 3 12 5 5z', tube: 'M8 3h8v18H8zM8 9h8M8 15h8', battery: 'M7 6h10v15H7zM10 3h4v3M12 10v6M9 13h6', med: 'M4 7h16v12H4zM9 7V4h6v3M12 10v6M9 13h6', spear: 'M4 20 16 8M14 6l6-2-2 6z', tent: 'M3 20 12 5l9 15zM12 5v15M12 12l-4 8', paw: 'M12 12c3 0 5 3 5 5s-2 3-5 2c-3 1-5 0-5-2s2-5 5-5zM6 9v1M10 5v2M14 5v2M18 9v1'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
for (const [b, n] of [['bAtk', 'axe'], ['bAct', 'hand'], ['bRun', 'run'], ['bLit', 'torch'], ['bBag', 'bag'], ['bView', 'eye'], ['bSnd', 'snd'], ['bPause', 'pause']]) $(b).innerHTML = ic(n);
document.querySelectorAll('.ib[data-close]').forEach(b => b.innerHTML = ic('x'));
$('keys').textContent = touch ? 'นิ้วซ้ายเดิน นิ้วขวาหันมุมกล้อง' : 'WASD เดิน · Shift วิ่ง · เมาส์หันและฟัน · E ใช้ของ · F ไฟฉาย · Tab เป้ · V มุมมอง';

const ITEM = {
  wood: ['ฟืน', 'wood'], stone: ['หิน', 'stone'], bamboo: ['ไม้ไผ่', 'bamboo'], leaf: ['ใบตอง', 'leaf'],
  fruit: ['มะขามป้อม', 'fruit', { food: 9, water: 7 }], banana: ['กล้วยป่า', 'banana', { food: 16 }], raw: ['เนื้อดิบ', 'food', { food: 12, sick: .6 }], meat: ['เนื้อย่าง', 'food', { food: 38, hp: 6 }],
  dirty: ['น้ำห้วย', 'drop', { water: 30, sick: .4 }], clean: ['น้ำต้มสุก', 'drop', { water: 45 }], tube: ['กระบอกเปล่า', 'tube'], battery: ['ถ่านไฟฉาย', 'battery', { batt: 60 }], med: ['ชุดปฐมพยาบาล', 'med', { hp: 55, cure: 1 }], torch: ['คบไฟ', 'fire', { torch: 1 }]
};
const RCP = [
  { k: 'clean', n: 'ต้มน้ำ', d: 'ฆ่าเชื้อก่อนดื่ม', c: { dirty: 1 }, fire: 1 }, { k: 'meat', n: 'ย่างเนื้อ', d: 'อิ่มนาน ไม่ปวดท้อง', c: { raw: 1 }, fire: 1 },
  { k: 'tube', n: 'กระบอกไม้ไผ่', d: 'ตักน้ำจากลำห้วย', c: { bamboo: 1 } }, { k: 'torch', n: 'คบไฟ', d: 'ให้แสงและไล่หมาใน', c: { wood: 1, leaf: 1 } },
  { k: 'spear', n: 'หอกไม้ไผ่', d: 'แทงไกลขึ้น แรงเป็นสองเท่า', c: { bamboo: 2, stone: 2 }, once: 1, ic: 'spear' }, { k: 'shelter', n: 'เพิงใบตอง', d: 'กันฝน และนอนข้ามคืนได้', c: { bamboo: 4, leaf: 6 }, once: 1, ic: 'tent' }];
const fresh = () => ({ v: 1, night: 0, t: .1, x: 0, z: 3.4, yaw: 0, hp: 100, food: 80, water: 75, en: 100, temp: 36.8, batt: 100, fuel: 45, sick: 0, torchT: 0, spear: false, shelter: false, rain: 0, goal: 0, kills: 0, inv: { wood: 1 } });
let S = fresh();
const GOALS = [
  ['เก็บกิ่งไม้หรือฟันต้นไม้ ให้มีฟืน 5 ท่อน', () => S.inv.wood >= 5], ['กลับไปเติมฟืนที่กองไฟ', () => S.fuel > 75], ['ฟันกอไผ่ แล้วเปิดเป้ทำกระบอกน้ำ', () => S.inv.tube || S.inv.dirty || S.inv.clean], ['ตามสัญลักษณ์หยดน้ำไปตักน้ำที่ลำห้วย', () => S.inv.dirty], ['ต้มน้ำข้างกองไฟ แล้วดื่ม', () => S.inv.clean],
  ['รอดคืนแรกให้ได้ อยู่ในวงแสงไฟ', () => S.night >= 1], ['สร้างเพิงใบตอง: ไผ่ 4 ใบตอง 6', () => S.shelter], ['ทำหอกไม้ไผ่ไว้ป้องกันตัว', () => S.spear], ['ค้นเป้ของนักเดินป่าที่หายไป', () => S.looted], ['คืนที่ 5 เสือจะออกล่า เตรียมฟืนให้พอ', () => S.night >= 5], ['เอาชีวิตรอดให้ครบ 99 คืน', () => false]];

/* ---------- ตั้งค่าฉาก ---------- */
const R = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' });
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(65, 1, .08, 112); scene.add(cam);
let maxPR = Math.min(devicePixelRatio || 1, lowQ ? 1 : touch ? 1.5 : 1.75), pr = maxPR;
const size = () => { const w = innerWidth, h = innerHeight; R.setPixelRatio(pr); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 74 : 62; cam.updateProjectionMatrix(); }; addEventListener('resize', size); size();

let man, vm, spot, torchL, beasts = [], loot = [], falls = [], first = false, mode = 'title', target = null, shake = 0, swing = 0, swung = false, walk = 0, spd = 0, moveYaw = 0, sleep = false, flash = 0, rainK = 0, wet = 0, spawned = false, light = false, hurtA = 0, why = '', bob = 0, camD = 3;
const P = V3(0, 0, 3.4), kb = V3(); let yaw = 0, pitch = -.08, running = false;
const input = { x: 0, y: 0, atk: false }, keys = {};
const isNight = () => S.t > .6, lit = () => S.fuel > 0, fireR = () => lit() ? 3.5 + S.fuel * .065 : 0, near0 = () => Math.hypot(P.x, P.z), add = (k, n) => { S.inv[k] = (S.inv[k] || 0) + n; if (S.inv[k] <= 0) delete S.inv[k]; };
function toast(t, big) { const d = document.createElement('div'); d.textContent = t; if (big) d.className = 'big'; const b = $('toast'); while (b.children.length > 3) b.firstChild.remove(); b.append(d); setTimeout(() => d.remove(), 3200); }
const gain = (k, n) => { add(k, n); toast(`+${n} ${ITEM[k][0]}`); };

function boot() {
  World.build(scene, lowQ); man = makeHuman(); scene.add(man.root);
  vm = new THREE.Group(); vm.ax = man.mkAxe(); vm.sp = man.mkSpear(); vm.sp.position.z = -.3; vm.add(vm.ax, vm.sp); vm.rotation.set(.9, Math.PI + .25, 0); cam.add(vm);
  spot = new THREE.SpotLight(0xf4f0dc, 0, 34, .42, .55, 1.5); spot.position.set(.15, -.15, 0); spot.target.position.set(0, -.05, -5); cam.add(spot, spot.target);
  torchL = new THREE.PointLight(0xff9040, 0, 15, 1.7); scene.add(torchL);
  const L = World.scatter(8, 6, { type: 'loot', camp: 28, half: 86, g: 1 }); for (const l of L) { l.obj = makeBag(); l.obj.position.set(l.x, groundY(l.x, l.z), l.z); l.obj.rotation.y = l.a; scene.add(l.obj); World.items.push(l); }
  $('go').disabled = false; $('go').textContent = 'เริ่มเกม'; const s = load(); if (s && s.v === 1) { $('cont').hidden = false; $('cont').textContent = `เล่นต่อ คืนที่ ${s.night + 1}`; }
  S.t = .66; S.fuel = 85; requestAnimationFrame(loop);
}
function begin(st) {
  S = { ...fresh(), ...st, inv: { ...(st ? st.inv : fresh().inv) } }; beasts.forEach(b => scene.remove(b.g)); beasts = []; World.items = World.items.filter(i => i.type !== 'carcass'); World.items.forEach(i => { if (i.gone) World.hide(i, false); i.used = false; i.back = 0; if (i.hp0) i.hp = i.hp0; });
  P.set(S.x, 0, S.z); yaw = S.yaw; pitch = -.08; sleep = false; spawned = isNight(); light = false; target = null; wet = rainK = 0; kb.set(0, 0, 0); World.shelter.visible = S.shelter; man.spear.visible = S.spear; man.axe.visible = !S.spear;
  daySpawn(); mode = 'play'; $('title').hidden = $('end').hidden = true; $('hud').hidden = false; $('dark').style.opacity = 0; Snd.start(); store(); if (isNight()) nightSpawn(); toast(S.night || S.t > .2 ? `คืนที่ ${S.night + 1}` : 'เช้าวันแรก', true);
}
function die() { mode = 'dead'; document.exitPointerLock?.(); Snd.growl(.3); $('hud').hidden = true; $('end').hidden = false; $('eT').textContent = 'ป่ากลืนคุณไปแล้ว'; $('eP').textContent = `${why} รอดมาได้ ${S.night} คืน`; const s = load(); $('eA').textContent = 'ลองใหม่จากเช้าล่าสุด'; $('eA').onclick = () => begin(dawn || (s && s.hp > 0 ? s : null)); }
function win() { mode = 'dead'; document.exitPointerLock?.(); $('hud').hidden = true; $('end').hidden = false; $('eT').textContent = 'รอดครบ 99 คืน'; $('eP').textContent = 'เสียงเฮลิคอปเตอร์ดังมาจากเหนือเรือนยอด ทีมกู้ภัยเห็นควันกองไฟของคุณแล้ว'; $('eA').textContent = 'อยู่ป่าต่อ'; $('eA').onclick = () => { $('end').hidden = true; $('hud').hidden = false; mode = 'play'; }; }
let dawn = null; const snap = () => { S.x = P.x; S.z = P.z; S.yaw = yaw; };

/* ---------- สัตว์ ---------- */
const STAT = { dhole: { hp: 3, v: 5.1, dmg: 9, name: 'หมาใน', r: .35 }, tiger: { hp: 14, v: 6.4, dmg: 27, name: 'เสือโคร่ง', r: .6 }, boar: { hp: 5, v: 5, dmg: 14, name: 'หมูป่า', r: .4, meat: 3 }, fowl: { hp: 1, v: 4.4, name: 'ไก่ป่า', r: .15, meat: 1 } };
function spawn(type, dmin, dmax) {
  let x, z, n = 0; do { const a = Math.random() * 6.28, d = lerp(dmin, dmax, Math.random()); x = P.x + Math.cos(a) * d; z = P.z + Math.sin(a) * d; } while ((Math.abs(x) > 100 || Math.abs(z) > 100 || riverD(x, z) < 6 || Math.hypot(x, z) < 13) && n++ < 40);
  const g = type === 'fowl' ? makeFowl() : makeBeast(type), b = { type, g, p: V3(x, 0, z), a: Math.random() * 6.28, hp: STAT[type].hp, st: 'idle', tm: 2 + Math.random() * 5, flee: 0, v: 0, ph: Math.random() * 6, side: Math.random() < .5 ? 1 : -1, wx: x, wz: z }; scene.add(g); beasts.push(b); return b;
}
function daySpawn() { const c = t => beasts.filter(b => b.type === t && !b.dead).length; for (let i = c('fowl'); i < 5; i++) spawn('fowl', 14, 45); for (let i = c('boar'); i < 2; i++) spawn('boar', 28, 60); }
function nightSpawn() { const n = S.night + 1, k = n === 1 ? 2 : Math.min(2 + Math.floor(n / 2), 7); for (let i = 0; i < k; i++) spawn('dhole', 34, 48).tm = 6 + i * 2 + Math.random() * 6; if (n % 5 === 0) { spawn('tiger', 45, 60).tm = 14; setTimeout(() => { Snd.growl(.5); toast('มีเสียงคำรามต่ำอยู่ในความมืด'); }, 6000); } Snd.howl(.12); }
function hurt(d, w) { S.hp -= d; hurtA = Math.min(1, hurtA + d / 28); shake = .35; why = w; Snd.hit(); sleep = false; }
function hitBeast(b, dmg) {
  b.hp -= dmg; Snd.hit(); b.flee = b.type === 'tiger' ? .5 : .9; b.st = 'stalk'; b.tm = 1.5 + Math.random() * 2; b.mad = 12; b.jolt = 1;
  if (b.hp <= 0) { b.dead = 1; S.kills++; const m = STAT[b.type].meat || (b.type === 'tiger' ? 0 : 1); if (m) World.items.push(b.item = { type: 'carcass', x: b.p.x, z: b.p.z, n: m, name: STAT[b.type].name, b }); else toast('เสือถอยหายเข้าไปในป่า'), b.gone = 1; } else if (b.type !== 'fowl') Snd.yelp();
}
function updBeast(b, dt) {
  const st = STAT[b.type], g = b.g;
  if (b.dead) { b.fall = Math.min(1, (b.fall || 0) + dt * 2.5); g.rotation.z = b.fall * 1.45; g.position.y = groundY(b.p.x, b.p.z) + b.fall * .12; return; }
  const dx = P.x - b.p.x, dz = P.z - b.p.z, d = Math.hypot(dx, dz) || 1, toP = Math.atan2(dx, dz); let want = b.a, v = 0; b.tm -= dt; b.flee -= dt; b.mad = (b.mad || 0) - dt;
  const hunter = b.type === 'dhole' || b.type === 'tiger', fr = fireR(), fd = Math.hypot(b.p.x, b.p.z);
  if (hunter) {
    const safe = near0() < fr + .5, ring = b.type === 'tiger' ? 13 : 9;
    if (!isNight()) { want = toP + Math.PI; v = 4; if (d > 50) b.gone = 1; }
    else if (b.flee > 0) { want = toP + Math.PI + b.side * .4; v = st.v; }
    else if (b.st === 'attack' && !safe) { want = toP; v = st.v; if (d < 1.25 + st.r) { hurt(st.dmg, `คุณถูก${st.name}ทำร้าย`); b.st = 'stalk'; b.flee = 1.3; b.tm = 3 + Math.random() * 4; kb.set(dx / d * 4, 0, dz / d * 4); Snd[b.type === 'tiger' ? 'growl' : 'bark'](.3); } if (b.tm < -7) { b.st = 'stalk'; b.tm = 3; } }
    else { // วนเวียนรอบเหยื่อ
      const R0 = safe ? fr + 4 - near0() * .3 + ring * .25 : ring; if (d > R0 + 3) { want = toP + b.side * .25; v = d > 25 ? 3.6 : 2.2; } else { want = toP + b.side * (d < R0 ? 1.9 : 1.3); v = 1.7; if (Math.random() < dt * .15) b.side *= -1; }
      if (b.tm < 0) { if (safe) { b.tm = 4; if (Math.random() < .4) Snd.bark(.05); } else if (d < 22) { b.st = 'attack'; b.tm = 0; Snd[b.type === 'tiger' ? 'growl' : 'bark'](.2); } }
      const inBeam = light && S.batt > 0 && d < 15 && Math.abs(Math.atan2(Math.sin(toP + Math.PI - (yaw + Math.PI)), Math.cos(toP + Math.PI - (yaw + Math.PI)))) < .3; if (inBeam || S.torchT > 0) b.tm += dt * (S.torchT > 0 ? .55 : .6);
    }
    if (fd < fr + 1.2) { want = Math.atan2(b.p.x, b.p.z); v = st.v; if (b.st === 'attack') { b.st = 'stalk'; b.tm = 3; } }
  } else if (b.type === 'boar' && b.mad > 0) { want = toP; v = b.flee > 0 ? 0 : st.v; if (d < 1.5) { hurt(st.dmg, 'คุณถูกหมูป่าขวิด'); b.flee = 1.4; kb.set(dx / d * 5, 0, dz / d * 5); } if (near0() < fr) b.mad = 0; }
  else if (b.type === 'fowl' && d < (spd > 3.5 ? 9 : 4.5)) { want = toP + Math.PI + b.side * .3; v = st.v; b.tm = 1; }
  else { if (b.tm < 0) { b.tm = 2 + Math.random() * 6; b.go = Math.random() < .6; b.a2 = Math.hypot(b.p.x - b.wx, b.p.z - b.wz) > 14 ? Math.atan2(b.wx - b.p.x, b.wz - b.p.z) : Math.random() * 6.28; } if (b.go) { want = b.a2; v = .7; } }
  const da = Math.atan2(Math.sin(want - b.a), Math.cos(want - b.a)); b.a += da * Math.min(1, dt * 6); b.v = lerp(b.v, v, Math.min(1, dt * 5));
  b.p.x += Math.sin(b.a) * b.v * dt; b.p.z += Math.cos(b.a) * b.v * dt; World.push(b.p, st.r); const y = groundY(b.p.x, b.p.z); if (y < WATER_Y - .2 && !hunter) { b.a += Math.PI; }
  g.position.set(b.p.x, Math.max(y, WATER_Y - .35), b.p.z); g.rotation.set(-(groundY(b.p.x + Math.sin(b.a) * .5, b.p.z + Math.cos(b.a) * .5) - y) * 1.2, b.a, 0, 'YXZ');
  const S0 = b.type === 'fowl' ? 14 : b.type === 'tiger' ? 2.4 : 4.2; b.ph += b.v * dt * S0; const am = clamp(b.v * .28, 0, .85), run = b.v > 3; g.legs.forEach((l, i) => { const o = g.legs.length < 4 ? i * Math.PI : run ? (i > 1 ? 2.4 : 0) + (i % 2) * .5 : (i % 2) * Math.PI + (i > 1 ? Math.PI * .5 : 0); l.rotation.x = -Math.sin(b.ph + o) * am; l.k.rotation.x = Math.max(0, Math.cos(b.ph + o)) * am * 1.1; });
  g.body.position.y = Math.abs(Math.sin(b.ph)) * am * .05; g.body.rotation.x = run ? Math.sin(b.ph) * .07 : b.type === 'fowl' && !b.go ? Math.max(0, Math.sin(uT.value * 2 + b.ph)) * .7 : 0; if (g.tail) g.tail.rotation.set(run ? .8 : .1, Math.sin(uT.value * 2 + b.side) * .3, 0);
  if (g.eyes) for (const e of g.eyes) e.material.opacity = isNight() && hunter ? .95 : 0;
}

/* ---------- หาเป้าหมายและโต้ตอบ ---------- */
const canFill = () => S.inv.tube;
function findTarget() {
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw); let best = null, bs = 1e9; const test = (o, x, z, r) => { const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz); if (d > r) return; const c = (dx * fx + dz * fz) / (d || 1); if (c < .15 && d > 1.1) return; const s = d * (1.7 - c); if (s < bs) { bs = s; best = o; } };
  for (const i of World.items) { if (i.gone || i.used) continue; const g = i.type === 'giant'; test(i, i.x, i.z, g ? 2.4 : i.type === 'bamboo' ? 2.9 : 2.3); }
  test({ type: 'fire', x: 0, z: 0 }, 0, 0, 2.6); if (S.shelter) test({ type: 'shelter' }, World.shelter.position.x, World.shelter.position.z, 2.8);
  if (!best && riverD(P.x, P.z) < 6.2) best = { type: 'water' }; target = best;
}
const VERB = { stick: 'เก็บกิ่งไม้', stone: 'เก็บหิน', fruit: 'เก็บมะขามป้อม', banana: 'ตัดกล้วยและใบตอง', loot: 'ค้นเป้', carcass: 'แล่เนื้อ', fire: 'เติมฟืน', shelter: 'นอน', water: 'น้ำห้วย', tree: 'ฟันต้นไม้', sapling: 'ฟันไม้เล็ก', bamboo: 'ฟันกอไผ่', giant: 'ต้นยางใหญ่ ขวานเล็กเกินไป' };
function act() {
  if (mode !== 'play' || sleep) { sleep = false; return; } const o = target; if (!o) return; swingPick = .3;
  switch (o.type) {
    case 'stick': gain('wood', 1); take(o, 1); break; case 'stone': gain('stone', 1); take(o, 2); break;
    case 'fruit': gain('fruit', 3); use(o); break; case 'banana': if (Math.random() < .6) gain('banana', 2); gain('leaf', 2); use(o); break;
    case 'loot': { S.looted = 1; const r = ['battery', 'med', 'battery', 'clean', 'meat'][Math.floor(Math.random() * 5)]; gain(r, 1); if (Math.random() < .5) gain(['wood', 'leaf', 'bamboo'][Math.floor(Math.random() * 3)], 2); take(o, 3); break; }
    case 'carcass': gain('raw', o.n); o.b.gone = 1; World.items.splice(World.items.indexOf(o), 1); break;
    case 'fire': if (S.inv.wood) { if (S.fuel > 97) { toast('ไฟแรงเต็มที่แล้ว'); break; } add('wood', -1); if (!lit()) toast('จุดไฟติดแล้ว'); S.fuel = Math.min(100, S.fuel + 14); Snd.hiss(500, .5, .5, .3); } else toast('ไม่มีฟืน ไปเก็บกิ่งไม้ก่อน'); return;
    case 'shelter': if (S.t < .55) toast('ยังไม่มืด นอนไม่หลับ'); else if (S.fuel < 40) toast('ไฟอ่อนเกินไป เติมฟืนก่อนนอน'); else { sleep = true; toast('หลับตาลง ฟังเสียงกองไฟ'); } return;
    case 'water': if (canFill()) { add('tube', -1); add('dirty', 1); toast('ตักน้ำแล้ว นำไปต้มที่กองไฟ'); Snd.drink(); } else { S.water = Math.min(100, S.water + 25); Snd.drink(); if (Math.random() < .3) { S.sick = 40; toast('ปวดท้อง น้ำดิบมีเชื้อโรค'); } else toast('ดื่มน้ำดิบ เสี่ยงท้องเสีย'); } return;
    default: attack(); return;
  } Snd.pick();
}
let swingPick = 0; const take = (o, n) => { World.hide(o, true); o.back = S.night + n; }, use = o => { o.used = true; o.back = S.night + 1; };
function attack() { if (swing > 0 || mode !== 'play' || sleep) return; swing = S.spear && !(target && /tree|sapling|bamboo/.test(target.type)) ? .5 : .62; swing0 = swing; swung = false; const sp = swing0 === .5; man.spear.visible = vm.sp.visible = sp; man.axe.visible = vm.ax.visible = !sp; Snd.swing(); }
let swing0 = 1;
function strike() {
  const sp = swing0 === .5, reach = sp ? 3 : 2.2, fx = -Math.sin(yaw), fz = -Math.cos(yaw); let hit = null, hd = 9;
  for (const b of beasts) { if (b.dead) continue; const dx = b.p.x - P.x, dz = b.p.z - P.z, d = Math.hypot(dx, dz); if (d < reach + STAT[b.type].r && (dx * fx + dz * fz) / d > .55 && d < hd) { hit = b; hd = d; } }
  if (hit) return hitBeast(hit, sp ? 2 : 1); const o = target; if (!o) return;
  if (o.type === 'giant') { Snd.chop(); return; }
  if (/tree|sapling|bamboo/.test(o.type)) {
    Snd.chop(); shake = Math.max(shake, .08); chips(o); S.en = Math.max(0, S.en - 2.5); if (--o.hp > 0) return;
    if (o.type === 'bamboo') { gain('bamboo', 3); o.hp = o.hp0; use(o); } else { gain('wood', o.type === 'tree' ? 5 : 2); fell(o); } target = null;
  }
}
const chipG = new THREE.BoxGeometry(.05, .015, .03), chipM = new THREE.MeshStandardMaterial({ color: 0xd9b27c }), bits = [];
function chips(o) { const d = Math.hypot(P.x - o.x, P.z - o.z) || 1; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(chipG, chipM); m.position.set(o.x + (P.x - o.x) / d * .25, P.y + 1, o.z + (P.z - o.z) / d * .25); scene.add(m); bits.push({ m, v: V3((P.x - o.x) / d * 2 + Math.random() * 3 - 1.5, 1.5 + Math.random() * 2, (P.z - o.z) / d * 2 + Math.random() * 3 - 1.5), t: .9 }); } }
function fell(o) { const M = o.refs[0].M.clone(); World.hide(o, true); o.back = S.night + 4; o.hp = o.hp0; const g = new THREE.Group(), h = new THREE.Group(); g.position.set(o.x, groundY(o.x, o.z), o.z); const a = Math.atan2(o.x - P.x, o.z - P.z); h.rotation.y = -a; g.rotation.y = a; const inn = new THREE.Group(); inn.add(h); g.add(inn); const mm = M.clone().setPosition(0, 0, 0); [World.barkMat, o.fmat].forEach((mt, i) => { const m = new THREE.Mesh(o.geo[i], mt); m.castShadow = true; m.matrixAutoUpdate = false; m.matrix.copy(mm); h.add(m); }); scene.add(g); falls.push({ g, inn, a: 0, w: .15, t: 0, big: o.type === 'tree' }); Snd.fall(); }

/* ---------- HUD ---------- */
const ST = [['hp', 'heart', '#e2523a'], ['food', 'food', '#dba04a'], ['water', 'drop', '#6fb3cf'], ['en', 'bolt', '#9fbf5a']];
$('stats').innerHTML = ST.map(s => `<div class="st" id="s-${s[0]}">${ic(s[1])}<b><i style="--c:${s[2]}"></i></b></div>`).join('') + '<div id="temp"></div>';
const mk = [['fire', 'ค่าย'], ['drop', 'น้ำ'], ['bag', '']].map(([i, t]) => { const d = document.createElement('div'); d.innerHTML = ic(i) + '<span></span>'; d.t = t; $('comp').append(d); return d; });
function hud() {
  for (const [k] of ST) { const e = $('s-' + k); e.querySelector('i').style.width = S[k] + '%'; e.classList.toggle('low', S[k] < 25); }
  $('temp').textContent = `ตัว ${S.temp.toFixed(1)}°C${S.sick > 0 ? ' ปวดท้อง' : ''}`; $('temp').style.color = S.temp < 35.5 ? '#a9dcf2' : '';
  $('nt').textContent = isNight() ? `คืนที่ ${S.night + 1}/99` : `วันที่ ${S.night + 1}`; const h = (6 + S.t * (isNight() ? 0 : 20) + (isNight() ? 12 + (S.t - .6) * 30 : 0)) % 24, hh = Math.floor(h), mm = Math.floor((h % 1) * 6) * 10; $('ph').textContent = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')} น. ไฟ ${Math.ceil(S.fuel)}%`;
  const L = World.items.filter(i => i.type === 'loot' && !i.gone).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0], pos = [[0, 0], [riverX(P.z) + (P.x > riverX(P.z) ? 4 : -4), P.z], L && S.night + S.goal > 5 ? [L.x, L.z] : null];
  const used = []; mk.forEach((m, i) => { const q = pos[i]; if (!q) return void (m.style.display = 'none'); const dx = q[0] - P.x, dz = q[1] - P.z, d = Math.hypot(dx, dz); let a = Math.atan2(dx, -dz) + yaw; a = clamp(Math.atan2(Math.sin(a), Math.cos(a)), -1.25, 1.25); m.style.display = d < 3 ? 'none' : ''; m.style.transform = `translateX(calc(-50% + ${a * 88}px))`; m.lastChild.textContent = used.some(u => Math.abs(u - a) * 88 < 66) ? '' : `${m.t} ${Math.round(d)} ม.`; if (d >= 3) used.push(a); });
  while (S.goal < GOALS.length - 1 && GOALS[S.goal][1]()) S.goal++; $('goal').textContent = sleep ? 'กำลังหลับ แตะเพื่อตื่น' : GOALS[S.goal][0];
  const p = $('prompt'), o = target; p.hidden = !o || sleep; $('bAct').classList.toggle('hot', !!o && o.type !== 'giant'); if (o) { const chop = o.hp0; let t = o.type === 'water' ? (canFill() ? 'ตักน้ำใส่กระบอก' : 'ดื่มน้ำห้วย') : o.type === 'carcass' ? `แล่เนื้อ${o.name}` : o.type === 'fire' && !lit() ? 'จุดไฟใหม่' : VERB[o.type]; p.innerHTML = (touch || o.type === 'giant' ? '' : `<b>${chop ? 'คลิก' : 'E'}</b> `) + t + (chop && o.hp < o.hp0 ? `<u style="width:${o.hp / o.hp0 * 100}%"></u>` : ''); }
  $('bLit').classList.toggle('on', light); $('bRun').classList.toggle('on', running); $('hurt').style.opacity = clamp(hurtA + (S.hp < 25 ? .35 : 0), 0, 1); $('cold').style.opacity = clamp((35.8 - S.temp) / 1.5, 0, .9);
}
function bagUI() {
  const k = Object.keys(S.inv); $('inv').innerHTML = k.length ? k.map(i => `<button data-i="${i}" ${ITEM[i][2] ? 'data-use' : ''}>${ic(ITEM[i][1])}<b>${S.inv[i]}</b>${ITEM[i][0]}</button>`).join('') : '<p>ยังว่างเปล่า</p>';
  const nf = near0() < 4 && lit(); $('rcs').innerHTML = RCP.map((r, i) => { const have = Object.entries(r.c).every(([a, n]) => (S.inv[a] || 0) >= n), done = r.once && S[r.k], ok = have && !done && (!r.fire || nf); return `<div class="rc">${ic(r.ic || ITEM[r.k][1])}<div><b>${r.n}</b><small>${r.d}<br>ใช้ ${Object.entries(r.c).map(([a, n]) => `${ITEM[a][0]} ${S.inv[a] || 0}/${n}`).join(' · ')}${r.fire && !nf ? ' · ต้องอยู่ข้างกองไฟ' : ''}</small></div><button data-r="${i}" ${ok ? '' : 'disabled'}>${done ? 'มีแล้ว' : 'ทำ'}</button></div>`; }).join('');
}
$('inv').onclick = e => { const i = e.target.closest('button')?.dataset.i, u = i && ITEM[i][2]; if (!u) return; add(i, -1); if (u.food) { S.food = Math.min(100, S.food + u.food); Snd.eat(); } if (u.water) { S.water = Math.min(100, S.water + u.water); if (!u.food) Snd.drink(); } if (u.hp) S.hp = Math.min(100, S.hp + u.hp); if (u.batt) S.batt = Math.min(100, S.batt + u.batt); if (u.cure) S.sick = 0; if (u.torch) { S.torchT = 90; Snd.hiss(600, .5, .5, .3); toast('จุดคบไฟแล้ว อยู่ได้หนึ่งนาทีครึ่ง'); } if (i === 'dirty' || i === 'clean') add('tube', 1); if (u.sick && Math.random() < u.sick) { S.sick = 40; toast('ปวดท้อง ของดิบมีเชื้อโรค'); } bagUI(); hud(); };
$('rcs').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const r = RCP[b.dataset.r]; for (const [a, n] of Object.entries(r.c)) add(a, -n); if (r.once) { S[r.k] = true; if (r.k === 'shelter') { World.shelter.visible = true; toast('สร้างเพิงข้างกองไฟแล้ว'); } else { man.spear.visible = true; man.axe.visible = false; toast('ได้หอกไม้ไผ่'); } } else add(r.k, 1); Snd.chop(); bagUI(); hud(); };
const sheet = id => { if (mode !== 'play' && mode !== 'menu') return; const o = $(id).hidden; $('bag').hidden = $('pause').hidden = true; $(id).hidden = !o; mode = o ? 'menu' : 'play'; if (o) { document.exitPointerLock?.(); if (id === 'bag') bagUI(); input.x = input.y = 0; input.atk = false; } };
document.querySelectorAll('.sheet').forEach(s => s.addEventListener('click', e => { if (e.target === s || e.target.closest('[data-close]')) sheet(s.id); }));
document.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { try { localStorage.setItem('pa99-q', b.dataset.q); } catch {} lowQ = b.dataset.q === '0'; maxPR = pr = lowQ ? .85 : Math.min(devicePixelRatio, 1.75); World.rays.forEach(r => r.material.visible = !lowQ); World.sun.castShadow = true; size(); sheet('pause'); });
$('bHome').onclick = () => { snap(); store(); location.reload(); };
$('go').onclick = () => { dawn = null; begin(null); }; $('cont').onclick = () => begin(load()); $('eB').onclick = () => { dawn = null; begin(null); };

/* ---------- การควบคุม ---------- */
const look = $('look'); let jid = null, lid = null, lx = 0, ly = 0, jx = 0, jy = 0;
const turn = (dx, dy, k) => { yaw -= dx * k; pitch = clamp(pitch - dy * k, -1.2, .95); };
look.addEventListener('pointerdown', e => { if (mode !== 'play') return; if (sleep) { sleep = false; return; } if (e.pointerType === 'mouse') { if (document.pointerLockElement === look) { if (e.button === 0) input.atk = true; else act(); } else { try { const q = look.requestPointerLock(); q?.catch?.(() => {}); } catch {} lid = e.pointerId; lx = e.clientX; ly = e.clientY; } return; }
  look.setPointerCapture(e.pointerId); if (e.clientX < innerWidth * .45 && jid === null) { jid = e.pointerId; jx = e.clientX; jy = e.clientY; const j = $('joy').style; j.left = jx + 'px'; j.top = jy + 'px'; j.bottom = 'auto'; } else { lid = e.pointerId; lx = e.clientX; ly = e.clientY; } });
look.addEventListener('pointermove', e => { if (document.pointerLockElement === look) return turn(e.movementX, e.movementY, .0023); if (e.pointerId === jid) { let x = (e.clientX - jx) / 48, y = (e.clientY - jy) / 48; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } input.x = x; input.y = y; $('joy').firstElementChild.style.transform = `translate(${x * 42}px,${y * 42}px)`; } else if (e.pointerId === lid) { turn(e.clientX - lx, e.clientY - ly, e.pointerType === 'mouse' ? .004 : .0062); lx = e.clientX; ly = e.clientY; } });
const up = e => { if (e.pointerId === jid) { jid = null; input.x = input.y = 0; $('joy').firstElementChild.style.transform = ''; $('joy').removeAttribute('style'); if (!touch) $('joy').style.display = 'none'; } if (e.pointerId === lid) lid = null; if (e.pointerType === 'mouse') input.atk = false; };
addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('contextmenu', e => e.preventDefault());
const press = (id, f, g) => { $(id).addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); f(); }); if (g) for (const n of ['pointerup', 'pointercancel', 'pointerleave']) $(id).addEventListener(n, g); };
const toggleLight = () => { if (S.batt <= 0 && !light) return toast('ถ่านหมด หาถ่านจากเป้ที่ตกอยู่ในป่า'); light = !light; Snd.hiss(3000, 3, .02, .3); };
press('bAtk', () => { input.atk = true; attack(); }, () => input.atk = false); press('bAct', act); press('bRun', () => running = !running); press('bLit', toggleLight); $('bBag').onclick = () => sheet('bag'); $('bPause').onclick = () => sheet('pause'); $('bView').onclick = () => { first = !first; $('bView').classList.toggle('on', first); }; $('bSnd').onclick = () => { Snd.toggle(); $('bSnd').innerHTML = ic(Snd.on ? 'snd' : 'mute'); };
if (!touch) { $('joy').style.display = 'none'; for (const b of ['bAtk', 'bAct', 'bRun']) $(b).hidden = true; $('pad').style.height = '60px'; $('bLit').style.cssText = 'right:66px;bottom:0'; $('bBag').style.cssText = 'right:0;bottom:0'; }
addEventListener('keydown', e => { if (e.code === 'Tab') e.preventDefault(); if (e.repeat) return; keys[e.code] = 1; if (mode === 'menu' && /Tab|Escape|KeyI|KeyP/.test(e.code)) return sheet($('bag').hidden ? 'pause' : 'bag'); if (mode !== 'play') return; ({ KeyE: act, KeyF: toggleLight, KeyV: () => $('bView').click(), Tab: () => sheet('bag'), KeyI: () => sheet('bag'), KeyP: () => sheet('pause'), Space: attack })[e.code]?.(); });
addEventListener('keyup', e => keys[e.code] = 0); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; input.atk = false; });
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') { snap(); store(); sheet('pause'); } Snd.ctx?.[document.hidden ? 'suspend' : 'resume'](); });

/* ---------- วงรอบเกม ---------- */
let saveT = 0, findT = 0, stepP = 0;
function tick(dt) {
  const cs = sleep ? 9 : 1, old = S.t; S.t += dt * cs / 200 * (isNight() ? 1 : 1);
  if (old < .6 && S.t >= .6) { spawned = true; nightSpawn(); toast(`คืนที่ ${S.night + 1}`, true); toast('อยู่ใกล้กองไฟไว้'); }
  if (S.t >= 1) { S.t = 0; S.night++; sleep = false; for (const i of World.items) if (i.back && i.back <= S.night) { i.back = 0; i.used = false; if (i.gone) World.hide(i, false); } daySpawn(); toast(`รอดแล้ว ${S.night} คืน`, true); snap(); store(); dawn = JSON.parse(JSON.stringify(S)); if (S.night === 99) return win(); }
  // ฝน
  if (S.rain > 0) S.rain -= dt * Math.min(cs, 3); else if (Math.random() < dt * .0035 && S.night + S.t > .35) { S.rain = 35 + Math.random() * 35; toast('ฝนกำลังมา'); }
  rainK = clamp(rainK + (S.rain > 0 ? dt : -dt) * .25, 0, 1); if (rainK > .8 && Math.random() < dt * .05) { flash = 1; Snd.thunder(); } flash = Math.max(0, flash - dt * 4);
  const nf = near0(), roof = S.shelter && Math.hypot(P.x - World.shelter.position.x, P.z - World.shelter.position.z) < 2.2; wet = clamp(wet + (rainK > .3 && !roof ? dt * .05 : -dt * (nf < 4 && lit() ? .08 : .015)), 0, 1);
  // ร่างกาย
  const sk = S.sick > 0 ? 2 : 1, q = sleep ? 3 : 1; S.sick = Math.max(0, S.sick - dt * q); S.food = Math.max(0, S.food - dt * .17 * q); S.water = Math.max(0, S.water - dt * .25 * sk * q);
  let tt = isNight() ? 34 : 37.2; tt -= wet * 1.8; if (lit() && nf < 6) tt = Math.max(tt, 37); if (S.torchT > 0) tt += .8; S.temp += (tt - S.temp) * dt * (tt > S.temp ? .05 : .012) * (sleep ? 2 : 1);
  let dm = 0; if (S.food <= 0) { dm += .9; why = 'คุณหมดแรงเพราะขาดอาหาร'; } if (S.water <= 0) { dm += 1.4; why = 'คุณขาดน้ำ'; } if (S.temp < 35) { dm += 1.2; why = 'คุณตัวเย็นเกินไป'; } if (S.sick > 0) dm += .25; if (dm) S.hp -= dm * dt; else if (S.food > 45 && S.water > 45) S.hp = Math.min(100, S.hp + dt * .7 * q);
  S.fuel = Math.max(0, S.fuel - dt * (isNight() ? .5 : .2) * (1 + rainK * 1.1) * (sleep ? 3.2 : 1)); if (sleep && S.fuel < 8) { sleep = false; toast('ไฟกำลังจะดับ!'); }
  if (light) { S.batt -= dt * .4; if (S.batt <= 0) { S.batt = 0; light = false; toast('ถ่านไฟฉายหมด'); } } S.torchT = Math.max(0, S.torchT - dt * (1 + rainK));
  // เดิน
  let ix = input.x + (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0), iy = input.y + (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0); const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; } if (sleep) ix = iy = 0;
  const wantRun = (running || keys.ShiftLeft || keys.ShiftRight) && l > .5 && S.en > 2, inW = groundY(P.x, P.z) < WATER_Y - .15, V = (wantRun ? 5.7 : 2.9) * (inW ? .55 : 1) * (S.temp < 35.3 ? .8 : 1) * (swing > 0 ? .55 : 1);
  S.en = clamp(S.en + dt * (wantRun ? -9 : S.food > 10 ? 11 : 5), 0, 100); if (S.en <= 2) running = false;
  const cx = Math.cos(yaw), sx = Math.sin(yaw), vx = (ix * cx + iy * sx) * V, vz = (-ix * sx + iy * cx) * V; P.x += (vx + kb.x) * dt; P.z += (vz + kb.z) * dt; kb.multiplyScalar(Math.exp(-dt * 5));
  World.push(P, .28); if (lit() || 1) { const d = near0(); if (d < 1.15) { P.x *= 1.15 / (d || .1); P.z *= 1.15 / (d || .1); } } if (Math.abs(P.x) > PLAY || Math.abs(P.z) > PLAY) { P.x = clamp(P.x, -PLAY, PLAY); P.z = clamp(P.z, -PLAY, PLAY); if (Math.random() < dt) toast('ป่าทึบเกินไป เดินต่อไม่ได้'); }
  spd = Math.hypot(vx, vz); if (spd > .3) moveYaw = Math.atan2(vx, vz); walk += spd * dt * (wantRun ? 2.1 : 2.6); if (walk - stepP > Math.PI) { stepP = walk; Snd.step(inW); }
  if (input.atk) attack(); if (swing > 0) { swing -= dt; if (!swung && swing < swing0 * .5) { swung = true; strike(); } }
  if ((findT -= dt) < 0) { findT = .1; findTarget(); hud(); }
  for (const b of beasts) updBeast(b, dt); beasts = beasts.filter(b => { if (b.gone) { scene.remove(b.g); return false; } return true; });
  if ((saveT += dt) > 5) { saveT = 0; snap(); store(); } $('dark').style.opacity = sleep ? .72 : 0;
  if (S.hp <= 0) { S.hp = 0; sleep = false; $('dark').style.opacity = 0; die(); }
}
function pose(dt) {
  P.y = lerp(P.y, groundY(P.x, P.z), Math.min(1, dt * 14)); const m = man, r = clamp(spd / 5.7, 0, 1), k = spd > .2 ? .32 + r * .5 : 0, s = Math.sin(walk), c = Math.cos(walk), br = Math.sin(uT.value * 1.6) * .012;
  pose.k = lerp(pose.k || 0, k, Math.min(1, dt * 9)); const K = pose.k, face = spd > .3 && swing <= 0 ? moveYaw : yaw + Math.PI; pose.a = pose.a ?? face; const da = Math.atan2(Math.sin(face - pose.a), Math.cos(face - pose.a)); pose.a += da * Math.min(1, dt * 10);
  m.root.position.copy(P); m.root.rotation.y = pose.a; m.hips.position.y = .94 - K * .05 + Math.abs(c) * K * .06; m.hips.rotation.y = s * K * .15; m.chest.rotation.set(.04 + r * .16 + br, -s * K * .28, 0); m.head.rotation.set(-r * .1 - pitch * .35, s * K * .12, 0);
  m.lL.rotation.x = -s * K * 1.05; m.lR.rotation.x = s * K * 1.05; m.lL.k.rotation.x = .06 + Math.max(0, c) * K * 1.7; m.lR.k.rotation.x = .06 + Math.max(0, -c) * K * 1.7;
  m.aL.rotation.x = s * K * .95; m.aR.rotation.x = -s * K * .7 - .12; m.aL.k.rotation.x = -.22 - r * 1.05; m.aR.k.rotation.x = -.35 - r * .7;
  if (S.torchT > 0) { m.aL.rotation.x = -.75; m.aL.k.rotation.x = -.85; } m.torch.visible = S.torchT > 0; m.torch.rotation.x = 1.3;
  vm.visible = first; m.root.visible = !first; let sw = 0; if (swing > 0) { const t = 1 - swing / swing0; if (swing0 === .5) { sw = Math.sin(t * Math.PI); m.aR.rotation.x = -1.1 - sw * .5; m.aR.k.rotation.x = -1.2 + sw * 1.1; m.chest.rotation.y = -.3 + sw * .6; } else { const e = t < .4 ? t / .4 : 1 - (t - .4) / .22; sw = clamp(e, -.4, 1); if (t > .62) sw = lerp(-.4, 0, (t - .62) / .38); m.aR.rotation.x = -.7 - sw * 1.7; m.aR.k.rotation.x = -.5 - Math.max(0, sw) * .9; m.aL.rotation.x = -.6 - sw * 1.2; m.chest.rotation.y = sw * .45; m.chest.rotation.x = .1 - sw * .12 + (sw < 0 ? .25 : 0); } }
  else if (swingPick > 0) { swingPick -= dt; m.chest.rotation.x = .75; m.aR.rotation.x = -.9; }
  // กล้อง
  const e = V3(Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)), sh = shake * .16; shake = Math.max(0, shake - dt * 1.3); hurtA = Math.max(0, hurtA - dt * 1.1); const jx = (Math.random() - .5) * sh, jy = (Math.random() - .5) * sh;
  if (first) { cam.position.set(P.x + jx, P.y + 1.62 + Math.abs(c) * K * .06 + jy, P.z); vm.position.set(.3 + s * K * .02, -.34 + Math.abs(c) * K * .03 - (swing0 !== .5 ? 0 : 0), -.42 - (swing0 === .5 ? sw * .4 : 0)); vm.rotation.x = swing > 0 && swing0 !== .5 ? -.75 - sw * .8 : -.55; if (swing0 === .5) vm.rotation.x = -.15; }
  else { const rx = Math.cos(yaw), rz = -Math.sin(yaw), T = V3(P.x + rx * .42, P.y + 1.55, P.z + rz * .42); let D = 2.7; for (let q = .6; q <= 2.7; q += .3) { const x = T.x + e.x * q, z = T.z + e.z * q; if (T.y + e.y * q < groundY(x, z) + .25) { D = Math.min(D, Math.max(.6, q - .3)); break; } let blk = false; World.near(x, z, o => { if (!o.gone && o.r > .15 && Math.hypot(o.x - x, o.z - z) < o.r + .12) blk = true; }); if (blk) { D = Math.min(D, Math.max(.7, q - .35)); break; } } camD = lerp(camD, D, Math.min(1, dt * (D < camD ? 14 : 4))); cam.position.set(T.x + e.x * camD + jx, T.y + e.y * camD + jy, T.z + e.z * camD); }
  cam.rotation.set(pitch, yaw, 0, 'YXZ');
  spot.intensity = light ? 95 * (S.batt < 12 && Math.random() < .12 ? .2 : 1) : 0; torchL.intensity = S.torchT > 0 ? 24 + Math.sin(uT.value * 13) * 3 + Math.sin(uT.value * 29) * 2 : 0; torchL.position.set(P.x + e.x * -.5, P.y + 1.8, P.z + e.z * -.5);
}
function props(dt) {
  for (const f of falls) { f.t += dt; if (f.a < 1.5) { f.w += dt * (1.1 + f.a * 3.2); f.a = Math.min(1.5, f.a + f.w * dt); f.inn.rotation.x = f.a; if (f.a >= 1.5) { Snd.thud(); shake = f.big ? .5 : .2; f.t = 0; } } else if (f.t > 3) { f.g.position.y -= dt * .5; if (f.t > 5) { scene.remove(f.g); f.done = 1; } } } falls = falls.filter(f => !f.done);
  for (let i = bits.length; i--;) { const b = bits[i]; b.t -= dt; b.v.y -= 9.8 * dt; b.m.position.addScaledVector(b.v, dt); b.m.rotation.x += dt * 9; if (b.t < 0) { scene.remove(b.m); bits.splice(i, 1); } }
}
let last = 0, acc = 0, fr = 0;
function frame(dt) {
  if (mode === 'title') { const a = uT.value * .05 + .6; P.set(1.1, groundY(1.1, -1.5), -1.5); pose.a = -.6; man.root.position.copy(P); man.root.rotation.y = -.6; vm.visible = false; World.update(dt, S.t, P, cam, { fuel: S.fuel, rainK: 0, wet: 0, flash: 0 }); const pr2 = innerWidth < innerHeight ? 5.2 : 4.6; cam.position.set(Math.sin(a) * pr2, groundY(0, 0) + 1.25, Math.cos(a) * pr2); cam.lookAt(0, groundY(0, 0) + 1.35, 0); }
  else { if (mode === 'play') { tick(dt); } if (mode !== 'menu') { pose(dt); props(dt); } World.update(mode === 'menu' ? 0 : dt, S.t, P, cam, { fuel: S.fuel, rainK, wet, flash }); Snd.amb(dt, { night: isNight(), rain: rainK, river: clamp(1 - riverD(P.x, P.z) / 24, 0, 1), fire: lit() ? clamp(1 - near0() / 11, 0, 1) : 0 }); }
  R.render(scene, cam);
}
function loop(t) {
  if (game.hold) return; requestAnimationFrame(loop); const ms = t - last; last = t; frame(Math.min(ms / 1000, .05));
  // ปรับความละเอียดอัตโนมัติตามเครื่อง
  if (ms < 250) { acc += ms; if (++fr >= 50) { const m = acc / fr; acc = fr = 0; if (m > 30 && pr > .6) { pr = Math.max(.6, pr * .85); size(); } else if (m < 17.5 && pr < maxPR) { pr = Math.min(maxPR, pr * 1.08); size(); } } }
}
const game = window.game = { frame, get S() { return S; }, P, look(y, p) { yaw = y; pitch = p; }, begin, get beasts() { return beasts; }, spawn, R, cam, act, attack, get target() { return target; }, view(f) { first = f; }, light(f) { light = f; }, hold: false };
setTimeout(boot, 60);
}
