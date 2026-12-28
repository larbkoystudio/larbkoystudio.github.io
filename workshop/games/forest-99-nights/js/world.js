// โลกป่า: ภูมิประเทศ ต้นไม้ ท้องฟ้า น้ำ ไฟ ฝน — ทุกอย่างสร้างด้วยโค้ด ไม่มีไฟล์ภาพภายนอก
const HALF = 115, PLAY = 94, WATER_Y = -0.75;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
let seed = 9901;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const rr = (a, b) => a + rnd() * (b - a);

/* ---------- noise + พื้นดิน ---------- */
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v);
}
const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1 + 7, y * 2.1) * .28 + noise(x * 4.3, y * 4.3 + 3) * .17;
const riverX = z => 30 + Math.sin(z * .045) * 9;
const riverD = (x, z) => Math.abs(x - riverX(z));
function groundY(x, z) {
  let h = .5 + fbm(x * .028 + 40, z * .028 + 11) * 7.5 - 2.2;
  h = Math.max(h, .25 + fbm(x * .1, z * .1) * .8);
  h = lerp(.9, h, sstep(7, 22, Math.hypot(x, z)));
  h += (noise(x * .55, z * .55) - .5) * .22;
  return lerp(-1.75 + noise(x * .4, z * .4) * .3, h, sstep(1.6, 9, riverD(x, z)));
}

/* ---------- textures ---------- */
function canvas(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
function tex(c, rep, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4; return t;
}
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
function leaf(g, x, y, len, wid, rot, h, s, l) {
  g.save(); g.translate(x, y); g.rotate(rot);
  const gr = g.createLinearGradient(0, -wid, 0, wid);
  gr.addColorStop(0, hsl(h, s, l * 1.18)); gr.addColorStop(.49, hsl(h, s, l)); gr.addColorStop(.52, hsl(h, s, l * .72)); gr.addColorStop(1, hsl(h, s, l * .9));
  g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0);
  g.quadraticCurveTo(len * .35, -wid, len, 0); g.quadraticCurveTo(len * .35, wid, 0, 0); g.fill();
  g.strokeStyle = hsl(h, s * .7, l * 1.5, .5); g.lineWidth = Math.max(.6, wid * .07);
  g.beginPath(); g.moveTo(0, 0); g.lineTo(len * .95, 0); g.stroke(); g.restore();
}
const litterC = canvas(1024, 1024, (g, w) => {
  g.fillStyle = '#3d3122'; g.fillRect(0, 0, w, w);
  const wrap = (x, y, r, f) => { for (const ox of [0, -w, w]) for (const oy of [0, -w, w]) if (x + ox > -r && x + ox < w + r && y + oy > -r && y + oy < w + r) f(x + ox, y + oy); };
  for (let i = 0; i < 5000; i++) { g.fillStyle = hsl(rr(22, 45), rr(15, 35), rr(8, 28), .5); g.fillRect(rnd() * w, rnd() * w, rr(1, 5), rr(1, 5)); }
  for (let i = 0; i < 2300; i++) {
    const k = i / 2300, x = rnd() * w, y = rnd() * w, len = rr(18, 46), a = rnd() * 7, green = rnd() < .14;
    const h = green ? rr(65, 95) : rr(20, 42), s = rr(22, 48), l = (green ? rr(16, 26) : rr(14, 34)) * (.55 + .5 * k), wd = len * rr(.22, .4);
    wrap(x, y, 50, (X, Y) => leaf(g, X, Y, len, wd, a, h, s, l));
  }
  g.lineCap = 'round';
  for (let i = 0; i < 70; i++) { const x = rr(60, w - 60), y = rr(60, w - 60), a = rnd() * 7, L = rr(20, 60); g.strokeStyle = hsl(28, 25, rr(12, 30)); g.lineWidth = rr(2, 5); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
});
const barkC = canvas(256, 512, (g, w, h) => {
  g.fillStyle = '#5b5145'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1500; i++) {
    const x = rnd() * w, y = rnd() * h, L = rr(15, 90); g.strokeStyle = hsl(rr(24, 40), rr(8, 22), rr(12, 46), .4); g.lineWidth = rr(1, 4.5);
    for (const oy of [0, -h]) { g.beginPath(); g.moveTo(x, y + oy); g.bezierCurveTo(x + rr(-5, 5), y + oy + L * .3, x + rr(-5, 5), y + oy + L * .6, x + rr(-4, 4), y + oy + L); g.stroke(); }
  }
  for (let i = 0; i < 260; i++) { g.fillStyle = rnd() < .6 ? hsl(rr(70, 100), 28, rr(20, 34), .22) : hsl(60, 8, rr(50, 66), .18); g.beginPath(); g.ellipse(rnd() * w, rnd() * h, rr(4, 22), rr(4, 30), 0, 0, 7); g.fill(); }
});
function clusterC(h0, h1, l0, l1, L0, L1, n) {
  return canvas(512, 512, g => {
    g.lineCap = 'round'; const tips = [];
    for (let i = 0; i < 11; i++) {
      const a = i / 11 * 6.28 + rr(-.3, .3), R = rr(130, 215); g.strokeStyle = '#3b3322'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(256, 256); const ex = 256 + Math.cos(a) * R, ey = 256 + Math.sin(a) * R; g.quadraticCurveTo(256 + Math.cos(a + .3) * R * .5, 256 + Math.sin(a + .3) * R * .5, ex, ey); g.stroke();
      for (let k = .15; k <= 1; k += .085) tips.push([lerp(256, ex, k), lerp(256, ey, k), a]);
    }
    for (let i = 0; i < n; i++) { const t = tips[Math.floor(rnd() * tips.length)], len = rr(L0, L1), k = .6 + .5 * i / n; leaf(g, t[0], t[1], len, len * rr(.24, .36), t[2] + rr(-1.3, 1.3), rr(h0, h1), rr(32, 55), rr(l0, l1) * k); }
  });
}
const leafA = tex(clusterC(82, 112, 20, 36, 34, 62, 330)), leafB = tex(clusterC(70, 96, 22, 40, 24, 46, 460));
const fernT = tex(canvas(128, 512, g => {
  g.strokeStyle = '#5d6a2c'; g.lineWidth = 4; g.beginPath(); g.moveTo(64, 512); g.lineTo(64, 8); g.stroke();
  for (let y = 490; y > 10; y -= 11) { const w = 60 * Math.sin(clamp((512 - y) / 512, 0, 1) * Math.PI * .86 + .3); for (const s of [0, Math.PI]) leaf(g, 64, y, w, 7, s ? Math.PI + .35 : -.35, rr(85, 108), 45, rr(22, 34)); }
}));
const bananaT = tex(canvas(256, 1024, g => {
  const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, '#4c7a2a'); gr.addColorStop(.48, '#6f9c3c'); gr.addColorStop(.5, '#b7c777'); gr.addColorStop(.53, '#5d8a33'); gr.addColorStop(1, '#3f6c25');
  g.fillStyle = gr; g.beginPath(); g.moveTo(128, 1024); g.bezierCurveTo(-60, 800, -10, 200, 128, 0); g.bezierCurveTo(266, 200, 316, 800, 128, 1024); g.fill();
  g.lineWidth = 1.5; for (let y = 0; y < 1024; y += 7) { g.strokeStyle = hsl(85, 40, rr(18, 40), .35); g.beginPath(); g.moveTo(128, y + 24); g.lineTo(0, y - 8); g.moveTo(128, y + 24); g.lineTo(256, y - 8); g.stroke(); }
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 13; i++) { const y = rr(100, 900), s = rnd() < .5; g.beginPath(); g.moveTo(s ? 0 : 256, y); g.lineTo(s ? rr(70, 115) : rr(140, 185), y + 34); g.lineTo(s ? 0 : 256, y + rr(9, 22)); g.fill(); }
}));
const grassT = tex(canvas(256, 256, g => { for (let i = 0; i < 46; i++) { const x = rr(40, 216), t = x + rr(-60, 60), y = rr(10, 130), w = rr(3, 7); g.fillStyle = hsl(rr(68, 100), rr(28, 48), rr(18, 36)); g.beginPath(); g.moveTo(x - w, 256); g.quadraticCurveTo(x, 150, t, y); g.quadraticCurveTo(x + w, 160, x + w, 256); g.fill(); } }));
const bambooT = tex(canvas(64, 256, g => {
  const gr = g.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, '#5f7a34'); gr.addColorStop(.5, '#8a9d4a'); gr.addColorStop(1, '#5f7a34'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
  g.fillStyle = '#3e4c22'; g.fillRect(0, 0, 64, 5); g.fillStyle = '#c4c795'; g.fillRect(0, 5, 64, 7);
  for (let i = 0; i < 60; i++) { g.fillStyle = hsl(70, 25, rr(20, 50), .2); g.fillRect(rnd() * 64, rnd() * 256, 2, rr(20, 80)); }
}), true);
const glowT = tex(canvas(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }));
const clothC = canvas(128, 128, g => { g.fillStyle = '#ccc'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 128; i += 2) { g.fillStyle = `rgba(0,0,0,${rr(.02, .14)})`; g.fillRect(i, 0, 1, 128); g.fillRect(0, i, 128, 1); } for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(0,0,0,.05)`; g.beginPath(); g.ellipse(rnd() * 128, rnd() * 128, rr(4, 20), rr(3, 9), rnd() * 6, 0, 7); g.fill(); } });
const clothT = tex(clothC, true); clothT.repeat.set(2, 2);

/* ---------- ตัวช่วยสร้าง geometry ---------- */
class Geo {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
  quad(c, r, up, w, h, nf, col) {
    const b = this.p.length / 3;
    for (const [a, d, u, v] of [[-1, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [-1, 1, 0, 1]]) {
      const q = c.clone().addScaledVector(r, a * w / 2).addScaledVector(up, d * h / 2), n = nf(q);
      this.p.push(q.x, q.y, q.z); this.n.push(n.x, n.y, n.z); this.u.push(u, v); const k = col(q); this.c.push(k, k, k);
    }
    this.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  add(g, m) {
    const b = this.p.length / 3; if (m) g.applyMatrix4(m);
    this.p.push(...g.attributes.position.array); this.n.push(...g.attributes.normal.array); this.u.push(...g.attributes.uv.array);
    for (let i = 0; i < g.attributes.position.count; i++) this.c.push(1, 1, 1);
    for (const i of g.index.array) this.i.push(b + i); return this;
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); return g;
  }
}
// ผิวต่อเนื่องจากวงแหวน [x,y,z,rx,ry] — ใช้ทำลำต้น ตัวคน และตัวสัตว์
function loft(rings, axis = 'y', n = 12, rf, vs = 1) {
  const p = [], u = [], idx = []; let len = 0;
  rings.forEach((r, k) => {
    if (k) len += Math.hypot(r[0] - rings[k - 1][0], r[1] - rings[k - 1][1], r[2] - rings[k - 1][2]);
    for (let j = 0; j <= n; j++) {
      const a = j / n * Math.PI * 2, f = rf ? rf(a, r) : 1, c = Math.cos(a) * r[3] * f, s = Math.sin(a) * r[4] * f;
      axis === 'y' ? p.push(r[0] + c, r[1], r[2] - s) : p.push(r[0] + c, r[1] + s, r[2]); u.push(j / n * 2, len * vs);
    }
  });
  for (let k = 0; k < rings.length - 1; k++) for (let j = 0; j < n; j++) { const a = k * (n + 1) + j, b = a + n + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(idx); g.computeVertexNormals();
  const N = g.attributes.normal, v = V3();
  for (let k = 0; k < rings.length; k++) { const a = k * (n + 1), b = a + n; v.set(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); }
  return g;
}
const uT = { value: 0 }, uWind = { value: 1 };
function windy(mat, amt, soft) {
  mat.onBeforeCompile = s => {
    s.uniforms.uT = uT; s.uniforms.uWind = uWind;
    s.vertexShader = 'uniform float uT,uWind;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 ip=vec3(0.); 
      #ifdef USE_INSTANCING
      ip=instanceMatrix[3].xyz;
      #endif
      float wv=sin(uT*1.25+ip.x*.35+ip.z*.2+position.y*.5)+.45*sin(uT*3.1+position.x*2.+ip.z);
      transformed.x+=wv*uWind*${amt.toFixed(3)}*min(position.y,3.); transformed.z+=wv*uWind*${(amt * .6).toFixed(3)}*min(position.y,3.);`);
    if (soft) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal; if(length(vViewPosition)<1.9 && fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.99,78.23)))*43758.5)>smoothstep(.9,1.9,length(vViewPosition))) discard; // ใบไม้ชิดกล้องจางหาย');
  };
  mat.customProgramCacheKey = () => 'w' + amt + soft; return mat;
}
const foliage = (map, amt, color = 0xffffff) => windy(new THREE.MeshLambertMaterial({ map, alphaTest: .42, side: THREE.DoubleSide, vertexColors: true, color }), amt, true);
function crown(G, c, R, n, size, low = .45) {
  for (let i = 0; i < n; i++) {
    const a = rnd() * 6.283, e = Math.acos(rr(-.75, 1)), k = Math.pow(rnd(), .35);
    const q = V3(Math.sin(e) * Math.cos(a) * R.x * k, Math.cos(e) * R.y * k, Math.sin(e) * Math.sin(a) * R.z * k).add(c);
    const eu = new THREE.Euler(rr(-1.2, 1.2), rnd() * 6.28, rr(-.9, .9)), r = V3(1, 0, 0).applyEuler(eu), u = V3(0, 1, 0).applyEuler(eu), s = size * rr(.75, 1.3);
    G.quad(q, r, u, s, s, w => w.clone().sub(c).divide(R).add(V3(0, .55, 0)).normalize(), w => clamp(low + .32 * (w.y - c.y + R.y) / R.y + .15 * k, .3, 1.15));
  }
}
function tube(pts, r, n = 6, vs = .4) {
  const c = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(c, pts.length * 3, r, n); const uv = g.attributes.uv, L = c.getLength();
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i) * L * vs); return g;
}
function trunkGeo(H, r, but, bend, branches) {
  const rings = [], ph = rnd() * 6;
  for (let k = 0; k <= 9; k++) { const y = -.5 + Math.pow(k / 9, 1.5) * (H + .5), t = k / 9; rings.push([Math.sin(t * 2.2 + ph) * bend * t, y, Math.cos(t * 1.7 + ph) * bend * t, r * (1 - .62 * t), r * (1 - .62 * t)]); }
  const G = new Geo(); G.add(loft(rings, 'y', but ? 18 : 8, but ? (a, q) => 1 + but * Math.exp(-Math.max(q[1], 0) * 1.05) * Math.pow(.5 + .5 * Math.cos(a * 5 + ph), 2) : null, .35));
  for (const [y, len, up] of branches) { const a = rnd() * 6.28, t = clamp((y + .5) / (H + .5), 0, 1), k = Math.pow(t, 1 / 1.5), x = Math.sin(k * 2.2 + ph) * bend * k, z = Math.cos(k * 1.7 + ph) * bend * k; G.add(tube([V3(x, y, z), V3(x + Math.cos(a) * len * .5, y + up * .4, z + Math.sin(a) * len * .5), V3(x + Math.cos(a) * len, y + up, z + Math.sin(a) * len)], r * .24, 5)); }
  return G;
}

/* ---------- โลก ---------- */
const World = {
  items: [], grid: new Map(),
  build(scene, low) {
    this.scene = scene; this.low = low;
    this.sky(); this.terrain(); this.water(); this.forest(); this.camp(); this.fx();
  },
  key: (x, z) => Math.floor(x / 6) + ',' + Math.floor(z / 6),
  collide(o) { const k = this.key(o.x, o.z); (this.grid.get(k) || this.grid.set(k, []).get(k)).push(o); },
  near(x, z, f) { const a = Math.floor(x / 6), b = Math.floor(z / 6); for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) { const l = this.grid.get(i + ',' + j); if (l) for (const o of l) f(o); } },
  push(p, r) { this.near(p.x, p.z, o => { if (o.gone) return; const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz), m = r + o.r; if (d < m && d > 1e-4) { p.x += dx / d * (m - d); p.z += dz / d * (m - d); } }); },

  sky() {
    this.skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunC: { value: new THREE.Color() }, sd: { value: V3(0, 1, 0) }, night: { value: 0 }, uT };
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(105, 32, 18), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.skyU,
      vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 d;uniform vec3 top,hor,sunC,sd;uniform float night,uT;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,pow(y,.55));
      vec2 q=v.xz/(y+.18)*1.6+uT*.008;float cl=n(q)*.5+n(q*2.1)*.3+n(q*4.3)*.2;c=mix(c,mix(hor*1.15,vec3(.03,.04,.06),night*.7),smoothstep(.5,.85,cl)*.65*smoothstep(.02,.3,y));
      float s=max(dot(v,normalize(sd)),0.);c+=sunC*(pow(s,350.)*(night>.5?1.:2.)+pow(s,12.)*.18*(1.-night*.7));if(night>.5)c+=vec3(.8,.85,.9)*smoothstep(.9988,.9991,s);
      vec2 g=floor(v.xz/(y+.35)*150.);c+=step(.9965,h(g))*night*(.4+.6*h(g+7.))*smoothstep(.1,.5,y)*(1.-smoothstep(.45,.6,cl));
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` }));
    this.dome.frustumCulled = false; this.dome.renderOrder = -10; this.scene.add(this.dome);
    this.scene.fog = new THREE.FogExp2(0, .02);
    this.sun = new THREE.DirectionalLight(0xffffff, 3); this.sun.castShadow = true;
    const S = this.sun.shadow; S.mapSize.set(this.low ? 1024 : 2048, this.low ? 1024 : 2048); const c = S.camera; c.left = c.bottom = -30; c.right = c.top = 30; c.near = 1; c.far = 120; S.bias = -.0006; S.normalBias = .05;
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x000000, 1); this.scene.add(this.sun, this.sun.target, this.hemi);
  },
  terrain() {
    const N = 190, W = 300, g = new THREE.PlaneGeometry(W, W, N, N); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position, col = [], c = new THREE.Color(), uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), y = groundY(x, z); p.setY(i, y); uv.setXY(i, x / 3.4, z / 3.4);
      const m = fbm(x * .11 + 5, z * .11), d = riverD(x, z), cd = Math.hypot(x, z);
      c.setRGB(1, .96, .88).lerp(new THREE.Color(.62, .86, .42), sstep(.45, .7, m) * .85).multiplyScalar(.75 + .5 * noise(x * .35, z * .35));
      c.lerp(new THREE.Color(.62, .55, .44), sstep(8, 3, d) * .8); c.lerp(new THREE.Color(1.05, .86, .64), sstep(5, 1.5, cd) * .7);
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({ map: tex(litterC, true), bumpMap: tex(litterC, true, false), bumpScale: 3, vertexColors: true, roughness: .95 }); this.groundMat = m;
    const t = new THREE.Mesh(g, m); t.receiveShadow = true; this.scene.add(t);
  },
  water() {
    const p = [], idx = []; let k = 0;
    for (let z = -150; z <= 150; z += 3) { const x = riverX(z); p.push(x - 8, WATER_Y, z, x + 8, WATER_Y, z); if (z < 150) idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); k += 2; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx);
    this.waterU = { uT, hor: this.skyU.hor, top: this.skyU.top, sunC: this.skyU.sunC, sd: this.skyU.sd, fd: { value: .02 }, lum: { value: 1 }, fire: { value: 0 } };
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: this.waterU,
      vertexShader: 'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 w;uniform vec3 hor,top,sunC,sd;uniform float uT,fd,lum;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float H(vec2 p){return n(p*vec2(2.2,1.1)+vec2(0.,uT*1.3))*.6+n(p*vec2(5.,3.)+vec2(uT*.4,uT*2.))*.3+n(p*11.+vec2(0.,uT*2.6))*.12;}
      void main(){float e=.07,a=H(w.xz);vec3 N=normalize(vec3((a-H(w.xz+vec2(e,0.)))/e*.13,1.,(a-H(w.xz+vec2(0.,e)))/e*.13));
      vec3 v=cameraPosition-w;float D=length(v);v/=D;float f=.05+.95*pow(1.-max(dot(N,v),0.),4.);vec3 R=reflect(-v,N);
      vec3 sk=mix(hor,top,pow(max(R.y,0.),.6))*mix(.35,1.,n(R.xz*6.+w.xz*.1));vec3 c=mix(vec3(.045,.06,.03)*lum,sk*.8,f);
      c+=sunC*pow(max(dot(R,normalize(sd)),0.),120.)*1.2;c+=vec3(.5)*lum*smoothstep(.72,.85,a)*.25;
      float k=1.-exp(-fd*fd*D*D);gl_FragColor=vec4(mix(c,hor,k),max(.72+f*.3,k));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` })); m.frustumCulled = false; this.scene.add(m);
  },
  // วางสิ่งของโดยเว้นระยะ
  scatter(n, gap, o = {}) {
    const out = []; let tries = 0; const H = o.half || HALF;
    while (out.length < n && tries++ < n * 40) {
      const x = rr(-H, H), z = rr(-H, H), d = Math.hypot(x, z);
      if (d < (o.camp ?? 8) || riverD(x, z) < (o.river ?? 6.5) || (o.max && d > o.max)) continue;
      if (o.clump && fbm(x * .07 + o.clump, z * .07) < .5) continue;
      let ok = true; this.near(x, z, q => { if (Math.hypot(q.x - x, q.z - z) < gap + q.gap) ok = false; }); if (!ok) continue;
      const it = { x, z, r: o.r || 0, gap: o.g || 0, s: rr(o.s0 || .8, o.s1 || 1.2), a: rnd() * 6.283, type: o.type }; out.push(it); if (o.solid) this.collide(it);
    }
    return out;
  },
  inst(parts, list, opt = {}) {
    const cells = new Map(); for (const it of list) { const k = Math.floor((it.x + 116) / 58) + ',' + Math.floor((it.z + 116) / 58); (cells.get(k) || cells.set(k, []).get(k)).push(it); }
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), C = new THREE.Color();
    for (const l of cells.values()) for (const [geo, mat, cast] of parts) {
      const m = new THREE.InstancedMesh(geo, mat, l.length);
      l.forEach((it, i) => { E.set(it.tx || 0, it.a, it.tz || 0); M.compose(V3(it.x, groundY(it.x, it.z) + (opt.y || 0), it.z), Q.setFromEuler(E), V3(it.s, it.s * (it.sy || 1), it.s)); m.setMatrixAt(i, M); const v = .78 + hash(it.x, it.z) * .4; m.setColorAt(i, C.setRGB(v * (.95 + hash(it.z, it.x) * .15), v, v * .92)); (it.refs = it.refs || []).push({ m, i, M: M.clone() }); });
      m.castShadow = !!cast; m.receiveShadow = true; m.computeBoundingSphere(); this.scene.add(m);
    }
  },
  hide(it, h) { const Z = new THREE.Matrix4().makeScale(0, 0, 0); it.gone = h; for (const r of it.refs || []) { r.m.setMatrixAt(r.i, h ? Z : r.M); r.m.instanceMatrix.needsUpdate = true; } if (it.obj) it.obj.visible = !h; },

  forest() {
    const bark = this.barkMat = new THREE.MeshStandardMaterial({ map: tex(barkC, true), bumpMap: tex(barkC, true, false), bumpScale: 5, roughness: .95 });
    const fA = foliage(leafA, .016), fB = foliage(leafB, .02), fG = foliage(leafA, .03, 0xdfe8c8);
    const q = this.low ? .55 : 1;
    this.fol = {};
    const tree = (type, n, gap, o, H, r, but, bend, br, crowns, mat, vines) => {
      const lists = [[], []]; this.scatter(n, gap, { ...o, type, solid: true }).forEach(t => { t.hp = t.hp0 = o.hp; this.items.push(t); lists[rnd() < .5 ? 0 : 1].push(t); });
      lists.forEach(l => {
        const T = trunkGeo(H, r, but, bend, br);
        if (vines) for (let i = 0; i < 3; i++) { const a = rnd() * 6.28, R = r * rr(1.3, 2.4), b = a + rr(-.8, .8); T.add(tube([V3(Math.cos(a) * R * 1.6, -.2, Math.sin(a) * R * 1.6), V3(Math.cos(a) * R, 3, Math.sin(a) * R), V3(Math.cos(b) * r * .9, 8, Math.sin(b) * r * .9), V3(Math.cos(b) * r * 1.4, H * .8, Math.sin(b) * r * 1.4)], rr(.02, .05), 5)); }
        const F = new Geo(); for (const [c, R, k, s] of crowns()) crown(F, c, R, Math.round(k * (this.low ? .7 : 1)), s);
        const tg = T.build(), fg = F.build(); l.forEach(t => { t.geo = [tg, fg]; t.fmat = mat; t.H = H; });
        this.inst([[tg, bark, true], [fg, mat, true]], l);
      });
    };
    tree('giant', 150, 4, { r: .95, g: 2.2, camp: 10, s0: .8, s1: 1.25 }, 21, .55, 1.7, .8, [[14, 4, 2.5], [15.5, 4, 2], [17, 3.5, 2]],
      () => [[V3(0, 20, 0), V3(5, 2.8, 5), 44, 4], [V3(rr(-3, 3), 16.5, rr(-3, 3)), V3(3, 1.6, 3), 16, 3], [V3(0, 6, 0), V3(.6, 1.6, .6), 5, .9]], fA, true);
    tree('tree', 420, 1.7, { r: .2, g: 1.2, camp: 8, s0: .75, s1: 1.25, hp: 5 }, 9.5, .17, .5, .7, [[5.4, 1.6, 1.4], [6.6, 1.7, 1.2], [7.5, 1.3, 1]],
      () => [[V3(0, 8.6, 0), V3(2.6, 1.9, 2.6), 34, 2.1], [V3(rr(-1.3, 1.3), 6.6, rr(-1.3, 1.3)), V3(1.3, .8, 1.3), 9, 1.6]], fB);
    tree('sapling', 380, 1.2, { r: .09, g: .8, camp: 7.5, s0: .7, s1: 1.3, hp: 3 }, 3.8, .06, 0, .35, [[1.7, .8, .5], [2.4, .8, .5]],
      () => [[V3(0, 3.2, 0), V3(1.3, 1.2, 1.3), 22, 1.25], [V3(0, 1.9, 0), V3(.9, .5, .9), 6, .9]], fA);
    // ไผ่
    { const C = new Geo(), F = new Geo(); for (let i = 0; i < 15; i++) { const a = rnd() * 6.28, R = Math.sqrt(rnd()) * .8, x = Math.cos(a) * R, z = Math.sin(a) * R, L = rr(6, 9.5), b = rr(.9, 2.6), P = [V3(x, -.2, z), V3(x + Math.cos(a) * b * .15, L * .45, z + Math.sin(a) * b * .15), V3(x + Math.cos(a) * b, L, z + Math.sin(a) * b)]; C.add(tube(P, rr(.035, .055), 7, 2.4)); crown(F, P[2].clone().add(V3(0, -.7, 0)), V3(.9, 1.4, .9), 6, 1.3); }
      const l = this.scatter(52, 2, { type: 'bamboo', r: .8, g: 1.6, solid: true, camp: 9, half: 92, river: 7 }); l.forEach(t => { t.hp = t.hp0 = 3; this.items.push(t); });
      this.inst([[C.build(), windy(new THREE.MeshStandardMaterial({ map: bambooT, roughness: .5 }), .008), true], [F.build(), foliage(leafB, .012, 0xe6f0b8), true]], l); }
    // กล้วยป่า
    { const G = new Geo(), S = new Geo(); S.add(loft([[0, -.2, 0, .13, .13], [0, .8, 0, .1, .1], [0, 1.5, 0, .07, .07]], 'y', 8));
      for (let i = 0; i < 8; i++) { const a = i * 2.4 + rr(-.2, .2), L = rr(1.7, 2.5), up = rr(.7, 1.5), D = V3(Math.cos(a), 0, Math.sin(a)), R = V3(-D.z, 0, D.x), N = 7, base = G.p.length / 3;
        for (let k = 0; k <= N; k++) { const t = k / N, y = 1.4 + up * Math.sin(t * 2.3) * 1.1 - t * t * .9, c = D.clone().multiplyScalar(t * L * .85).setY(y); for (const s of [-1, 0, 1]) { const q = c.clone().addScaledVector(R, s * .34).add(V3(0, s ? .1 : 0, 0)), n = V3(D.x * .3, 1, D.z * .3).addScaledVector(R, s * .35).normalize(); G.p.push(q.x, q.y, q.z); G.n.push(n.x, n.y, n.z); G.u.push((s + 1) / 2, t); const v = .7 + t * .4; G.c.push(v, v, v); } if (k < N) { const b = base + k * 3; G.i.push(b, b + 1, b + 3, b + 1, b + 4, b + 3, b + 1, b + 2, b + 4, b + 2, b + 5, b + 4); } } }
      const l = this.scatter(130, 1, { type: 'banana', r: .15, g: .9, solid: true, camp: 8, half: 95, s0: .8, s1: 1.35 }); l.forEach(t => this.items.push(t));
      this.inst([[S.build(), windy(new THREE.MeshStandardMaterial({ map: bambooT, color: 0xc8d090, roughness: .8 }), .01), true], [G.build(), foliage(bananaT, .035), true]], l); }
    // พุ่มไม้ เฟิร์น หญ้า
    { const F = new Geo(); crown(F, V3(0, .55, 0), V3(.8, .6, .8), 13, .95, .35); this.inst([[F.build(), fG, !this.low]], this.scatter(Math.round(1250 * q), .35, { camp: 6.5, river: 5.2, s0: .6, s1: 1.7 })); }
    { const F = new Geo(); for (let i = 0; i < 8; i++) { const a = i * .785 + rr(-.2, .2), D = V3(Math.cos(a), 0, Math.sin(a)), R = V3(-D.z, 0, D.x), L = rr(.7, 1), b = F.p.length / 3; for (let k = 0; k <= 3; k++) { const t = k / 3, c = D.clone().multiplyScalar(t * L).setY(.05 + Math.sin(t * 2.5) * .5 * L); for (const s of [-1, 1]) { const q = c.clone().addScaledVector(R, s * .13), n = V3(D.x * .4, 1, D.z * .4).normalize(); F.p.push(q.x, q.y, q.z); F.n.push(n.x, n.y, n.z); F.u.push((s + 1) / 2, t); const v = .5 + t * .55; F.c.push(v, v, v); } if (k < 3) { const j = b + k * 2; F.i.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); } } }
      this.inst([[F.build(), foliage(fernT, .04), false]], this.scatter(Math.round(4200 * q), .05, { camp: 5, river: 4, s0: .6, s1: 1.7 })); }
    { const F = new Geo(); for (const a of [0, 1.05, 2.1]) F.quad(V3(0, .28, 0), V3(Math.cos(a), 0, Math.sin(a)), V3(0, 1, 0), .9, .6, () => V3(0, 1, 0), w => .55 + w.y * .9); this.inst([[F.build(), foliage(grassT, .06), false]], this.scatter(Math.round(9500 * q), 0, { camp: 3.4, river: 3.8, s0: .5, s1: 1.4 })); }
    // หิน
    const rockM = this.rockMat = new THREE.MeshStandardMaterial({ map: tex(barkC, true), color: 0xa9aaa4, roughness: .9, bumpMap: tex(barkC, true, false), bumpScale: 2 });
    const rock = (sq = .7) => { const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position, v = V3(), o = rr(0, 50); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = .72 + .5 * noise(v.x * 1.7 + o + v.z, v.y * 1.7 + v.z * 1.3 + o); p.setXYZ(i, v.x * k, v.y * k * sq, v.z * k); } const nn = p.clone(); g.computeVertexNormals(); const N = g.attributes.normal; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(nn, i).normalize(); N.setXYZ(i, lerp(N.getX(i), v.x, .6), lerp(N.getY(i), v.y, .6), lerp(N.getZ(i), v.z, .6)); } return g; };
    this.rockGeo = rock();
    this.inst([[rock(), rockM, true]], this.scatter(70, 1, { type: 'rock', r: .85, g: 1, solid: true, camp: 11, river: 3, s0: .6, s1: 1.6 }));
    { const l = []; for (let z = -110; z < 110; z += rr(.8, 2.2)) for (const s of [-1, 1]) { const x = riverX(z) + s * rr(3, 5.4); l.push({ x, z: z + rnd(), s: rr(.12, .55), a: rnd() * 6 }); } this.inst([[rock(.6), rockM, true]], l); }
    // ของเก็บได้บนพื้น
    { const l = this.scatter(60, .3, { type: 'stone', camp: 5, half: 90, river: 4, s0: .13, s1: .2 }); this.items.push(...l); this.inst([[rock(.6), new THREE.MeshStandardMaterial({ color: 0xb9b6ab, roughness: .8 }), true]], l, { y: .06 }); }
    { const S = new Geo(); S.add(tube([V3(-.55, .05, 0), V3(0, .09, .06), V3(.6, .05, -.02)], .035, 6)); S.add(tube([V3(.1, .08, .04), V3(.35, .12, .25)], .018, 5)); S.add(tube([V3(-.4, .05, .18), V3(.1, .07, .22), V3(.5, .05, .12)], .025, 6));
      const l = this.scatter(110, .3, { type: 'stick', camp: 4.5, half: 90, river: 4, s0: .8, s1: 1.2 }); this.items.push(...l); this.inst([[S.build(), new THREE.MeshStandardMaterial({ map: bark.map, color: 0xd9c3a2 }), true]], l); }
    // มะขามป้อม
    { const F = new Geo(); crown(F, V3(0, 1, 0), V3(.75, .8, .75), 18, .8); const B = new Geo(); for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, e = rr(.4, 2.2), g = new THREE.SphereGeometry(.045, 8, 6); g.translate(Math.sin(e) * Math.cos(a) * .85, 1 + Math.cos(e) * .8, Math.sin(e) * Math.sin(a) * .85); B.add(g); }
      const l = this.scatter(34, 1, { type: 'fruit', camp: 9, half: 88, r: .2, g: 1, solid: true }); this.items.push(...l); this.inst([[F.build(), fB, true]], l); l.forEach(t => t.refs = null); this.inst([[B.build(), new THREE.MeshStandardMaterial({ color: 0xc9d44e, roughness: .35, emissive: 0x2a3008 }), false]], l); }
    // ห้ามหายไปทั้งต้น: ไผ่ กล้วย มะขามป้อม เก็บแล้วแค่รอวันใหม่
  },
  camp() {
    const g = this.fire = new THREE.Group(), y = groundY(0, 0); g.position.y = y;
    for (let i = 0; i < 11; i++) { const m = new THREE.Mesh(this.rockGeo, this.rockMat), a = i / 11 * 6.28; m.position.set(Math.cos(a) * .72, .06, Math.sin(a) * .72); m.scale.setScalar(rr(.15, .21)); m.rotation.y = i * 2; m.castShadow = m.receiveShadow = true; g.add(m); }
    this.charMat = new THREE.MeshStandardMaterial({ map: this.barkMat.map, color: 0x4a3a30, emissive: 0xff4a08, emissiveIntensity: .4, emissiveMap: this.barkMat.map });
    for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.045, .06, .85, 8), this.charMat), a = i / 7 * 6.28; m.position.set(Math.cos(a) * .2, .22, Math.sin(a) * .2); m.rotation.set(-Math.sin(a) * .95, 0, Math.cos(a) * .95); m.castShadow = true; g.add(m); }
    this.flU = { uT, k: { value: 1 } };
    const fm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: this.flU,
      vertexShader: 'varying vec2 u;uniform float k;void main(){u=uv;vec3 p=position;p.y*=.35+k;p.x*=.6+k*.5;vec4 c=modelViewMatrix*vec4(0.,p.y,0.,1.);c.x+=p.x;gl_Position=projectionMatrix*c;}',
      fragmentShader: `varying vec2 u;uniform float uT,k;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float F(vec2 p){return n(p)*.5+n(p*2.1)*.3+n(p*4.2)*.2;}
      void main(){vec2 p=u;p.x=(p.x-.5)*2.;float q=F(vec2(p.x*2.2,p.y*2.6-uT*2.3));p.x+=(F(vec2(p.x*1.5+9.,p.y*2.-uT*1.7))-.5)*p.y*1.5;
      float w=.62*pow(1.-p.y,.75)*smoothstep(-.05,.18,p.y);float s=smoothstep(w,w*.15,abs(p.x))*smoothstep(1.,.25,p.y+q*.55);s*=smoothstep(.0,.08,k);
      vec3 c=mix(vec3(1.,.14,.01),vec3(1.,.5,.06),smoothstep(.15,.6,s));c=mix(c,vec3(1.,.86,.45),smoothstep(.65,1.,s));gl_FragColor=vec4(c*s*2.2,s);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
    this.flame = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.35).translate(0, .72, 0), fm); this.flame.frustumCulled = false; g.add(this.flame);
    this.fireL = new THREE.PointLight(0xff8a3a, 60, 26, 1.7); this.fireL.position.set(0, 1.1, 0); g.add(this.fireL);
    this.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: 0xff6a20, blending: THREE.AdditiveBlending, transparent: true, opacity: .3, depthWrite: false })); this.glow.position.y = .7; g.add(this.glow);
    // ท่อนซุงนั่ง
    for (const [x, z, a] of [[2.1, .3, 1.4], [-.8, 2, .3]]) { const m = new THREE.Mesh(loft([[0, 0, -.85, .2, .19], [0, 0, 0, .19, .19], [0, 0, .85, .18, .18]], 'z', 14, null, 1), this.barkMat); m.position.set(x, .13, z); m.rotation.y = a; m.castShadow = m.receiveShadow = true; g.add(m); const e = new THREE.Mesh(new THREE.CircleGeometry(.185, 16), new THREE.MeshStandardMaterial({ color: 0xa98a5f })); for (const s of [-1, 1]) { const c = e.clone(); c.position.z = s * .852; if (s < 0) c.rotation.y = Math.PI; m.add(c); } }
    this.scene.add(g);
    // เพิงใบตอง (ซ่อนไว้จนกว่าจะสร้าง)
    const s = this.shelter = new THREE.Group(), bm = new THREE.MeshStandardMaterial({ map: bambooT, color: 0xd8c98a, roughness: .6 }), pole = (a, b, r = .035) => { const m = new THREE.Mesh(tube([a, a.clone().lerp(b, .5), b], r, 7, 2.4), bm); m.castShadow = true; s.add(m); };
    for (const x of [-1.2, 1.2]) { pole(V3(x, -.2, .9), V3(x, 1.75, .9)); pole(V3(x, 1.75, .9), V3(x, .05, -1.1)); } pole(V3(-1.45, 1.75, .9), V3(1.45, 1.75, .9)); pole(V3(-1.4, .9, -.1), V3(1.4, .9, -.1));
    const F = new Geo(); for (let r = 0; r < 5; r++) for (let i = 0; i < 9; i++) { const t = r / 4.4, c = V3(-1.3 + i * .33 + rr(-.06, .06), lerp(.28, 1.72, t), lerp(-.95, .85, t)); F.quad(c.add(V3(0, .05 + r * .012, 0)), V3(1, rr(-.15, .15), 0), V3(rr(-.1, .1), .64, .77), .46, .85, () => V3(0, .77, -.64), () => rr(.6, .95)); }
    const rf = new THREE.Mesh(F.build(), new THREE.MeshLambertMaterial({ map: bananaT, alphaTest: .4, side: THREE.DoubleSide, vertexColors: true, color: 0xe0cf9a })); rf.castShadow = true; s.add(rf);
    const F2 = new Geo(); for (let i = 0; i < 12; i++) F2.quad(V3(-1 + i * .18, .07 + (i % 3) * .01, 0), V3(1, 0, rr(-.1, .1)), V3(0, 0, -1), .42, 1.6, () => V3(0, 1, 0), () => rr(.5, .8)); s.add(new THREE.Mesh(F2.build(), rf.material));
    s.position.set(-3.6, groundY(-3.6, -2.4), -2.4); s.rotation.y = .98; s.visible = false; this.scene.add(s);
  },
  fx() {
    // ลำแสงแดด
    this.rays = []; const rt = tex(canvas(64, 256, g => { const im = g.createImageData(64, 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 64; x++) { const i = (y * 64 + x) * 4, k = Math.pow(Math.sin(x / 63 * Math.PI), 2) * Math.pow(Math.sin(y / 255 * Math.PI), .8) * (.75 + .25 * Math.sin(x * .7)); im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = k * 255; } g.putImageData(im, 0, 0); }));
    this.rayMat = new THREE.MeshBasicMaterial({ map: rt, color: 0xffe2a8, transparent: true, opacity: .1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(rr(.8, 2.6), 17), this.rayMat); m.userData.o = [rr(0, 44), rr(0, 44)]; this.scene.add(m); this.rays.push(m); }
    // หมอกต่ำ
    this.mist = []; this.mistMat = new THREE.SpriteMaterial({ map: glowT, transparent: true, opacity: .1, depthWrite: false, fog: false });
    for (let i = 0; i < 16; i++) { const s = new THREE.Sprite(this.mistMat); s.scale.set(16, 4.5, 1); s.userData.o = [rr(0, 60), rr(0, 60)]; this.scene.add(s); this.mist.push(s); }
    // หิ่งห้อย / สะเก็ดไฟ / ฝน
    const pts = (n, size, color) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ map: glowT, size, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); p.frustumCulled = false; this.scene.add(p); return p; };
    this.flies = pts(70, .16, 0xd8ff6a); this.flyO = Array.from({ length: 70 }, () => [rr(0, 40), rr(.3, 2.4), rr(0, 40), rnd() * 6]);
    this.sparks = pts(40, .07, 0xffa040); this.spO = Array.from({ length: 40 }, () => [rnd(), rr(-.3, .3), rr(-.3, .3), rr(.4, .9)]);
    const R = 1100, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(R * 6), 3)); this.rainO = Array.from({ length: R }, () => [rr(-13, 13), rnd() * 14, rr(-13, 13), rr(.85, 1.2)]);
    this.rain = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xb8ccd8, transparent: true, opacity: .28, depthWrite: false })); this.rain.frustumCulled = false; this.rain.visible = false; this.scene.add(this.rain);
    // ควันกองไฟ
    this.smoke = Array.from({ length: 9 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: 0x8a8a88, transparent: true, depthWrite: false })); s.userData.k = i / 9; this.fire.add(s); return s; });
  },
  KEYS: [ // t, ฟ้าบน, ขอบฟ้า, สีแสง, แรงแสง, แสงฟุ้ง, หมอก
    [0, 0x46658c, 0xc99a78, 0xffa566, 1.6, .9, .026], [.07, 0x6a9cc4, 0xb4c2ac, 0xffdca6, 3.8, 1.5, .021], [.3, 0x5c98cc, 0xa9c2ae, 0xfff0d2, 5, 1.9, .016], [.48, 0x5a86b5, 0xc3b088, 0xffc47a, 4.2, 1.5, .017],
    [.57, 0x36446e, 0xb8684a, 0xff7c3c, 2, .85, .021], [.635, 0x0b1428, 0x182432, 0x86a8dc, .5, .42, .026], [.8, 0x060b18, 0x0d1720, 0x9cbcf0, .85, .36, .028], [.95, 0x0c152a, 0x1c2836, 0x90b0e4, .6, .42, .03], [1, 0x46658c, 0xc99a78, 0xffa566, 1.6, .9, .026]],
  update(dt, t, P, cam, st) {
    uT.value += dt; const time = uT.value;
    let i = 0; while (i < this.KEYS.length - 2 && t >= this.KEYS[i + 1][0]) i++;
    const A = this.KEYS[i], B = this.KEYS[i + 1], k = (t - A[0]) / (B[0] - A[0]), c = n => new THREE.Color(A[n]).lerp(new THREE.Color(B[n]), k), v = n => lerp(A[n], B[n], k);
    const night = t > .6, a = (night ? (t - .6) / .4 : t / .6) * Math.PI, wet = st.rainK, grey = new THREE.Color(night ? 0x0c1218 : 0x6f7d7c);
    const top = c(1).lerp(grey, wet * .8), hor = c(2).lerp(grey, wet * .75); if (st.flash > 0) { top.lerp(new THREE.Color(0xcfdcff), st.flash); hor.lerp(new THREE.Color(0xcfdcff), st.flash * .8); }
    this.skyU.top.value.copy(top); this.skyU.hor.value.copy(hor); this.skyU.night.value = sstep(.58, .66, t) * (1 - sstep(.95, 1, t));
    this.skyU.sd.value.set(Math.cos(a), Math.sin(a) * .95 + .06, .42).normalize();
    const str = v(4) * clamp(Math.sin(a) * 6, 0, 1) * (1 - wet * .75) + st.flash * 3; this.sun.color.copy(c(3)); this.sun.intensity = str; this.skyU.sunC.value.copy(c(3)).multiplyScalar(clamp(str / 4, 0, 1));
    const sx = Math.round(P.x), sz = Math.round(P.z); this.sun.target.position.set(sx, P.y, sz); this.sun.position.copy(this.skyU.sd.value).multiplyScalar(55).add(this.sun.target.position);
    this.hemi.color.copy(top).lerp(new THREE.Color(1, 1, 1), night ? .18 : .45); this.hemi.groundColor.copy(hor).multiplyScalar(.42); this.hemi.intensity = v(5) * (night ? 2.1 : 1.5) * (1 - wet * .2) + st.flash * 2;
    this.scene.fog.color.copy(hor).multiplyScalar(night ? 1 : .86); this.scene.fog.density = v(6) + wet * .008; this.waterU.fd.value = this.scene.fog.density; this.waterU.lum.value = night ? .15 : 1;
    this.groundMat.roughness = lerp(.95, .5, st.wet); this.barkMat.roughness = lerp(.95, .55, st.wet); uWind.value = 1 + wet * 2.2;
    this.dome.position.copy(cam.position);
    // ลำแสง
    const rk = night ? 0 : clamp(Math.sin(a) * 4, 0, 1) * (1 - wet) * (1 - .55 * Math.sin(a)); this.rayMat.opacity = .13 * rk; const sd = this.skyU.sd.value;
    const wrap = (o, p, L) => p - L / 2 + (((o - p + L / 2) % L) + L) % L;
    for (const m of this.rays) { m.visible = rk > .01; if (!m.visible) continue; const x = wrap(m.userData.o[0], P.x, 44), z = wrap(m.userData.o[1], P.z, 44); m.position.set(x, P.y + 6, z); const up = sd, f = cam.position.clone().sub(m.position), r = V3().crossVectors(up, f).normalize(), n = V3().crossVectors(r, up); m.matrixAutoUpdate = false; m.matrix.makeBasis(r, up, n).setPosition(m.position); m.matrixWorldNeedsUpdate = true; }
    this.mistMat.color.copy(hor).multiplyScalar(night ? 1.5 : 1); this.mistMat.opacity = night ? .16 : .13 * (1 - sstep(.05, .2, t)) + .05 + wet * .06;
    for (const s of this.mist) { const x = wrap(s.userData.o[0] + time * .35, P.x, 60), z = wrap(s.userData.o[1], P.z, 60); s.position.set(x, groundY(x, z) + 1, z); s.visible = s.position.distanceTo(cam.position) > 7; }
    // หิ่งห้อย
    const fk = this.skyU.night.value * (1 - wet); this.flies.visible = fk > .05; if (this.flies.visible) { const p = this.flies.geometry.attributes.position; this.flyO.forEach((o, j) => { const x = wrap(o[0] + Math.sin(time * .5 + o[3]) * 1.5, P.x, 40), z = wrap(o[2] + Math.cos(time * .4 + o[3] * 2) * 1.5, P.z, 40), on = Math.sin(time * 1.7 + o[3] * 5) > -.2; p.setXYZ(j, x, on ? groundY(x, z) + o[1] + Math.sin(time + o[3]) * .3 : -50, z); }); p.needsUpdate = true; this.flies.material.opacity = fk; }
    // กองไฟ
    const fu = st.fuel / 100, lit = st.fuel > 0; this.flU.k.value = lit ? .22 + fu * .85 : 0; const fl = .85 + .15 * Math.sin(time * 11) * Math.sin(time * 7.3) + .08 * Math.sin(time * 23);
    this.fireL.intensity = lit ? (14 + fu * 62) * fl * (night ? 1 : .55) : 0; this.fireL.position.set(Math.sin(time * 9) * .05, 1.1, Math.cos(time * 8) * .05); this.fireL.distance = 12 + fu * 18;
    this.glow.scale.setScalar((2 + fu * 3) * fl); this.glow.material.opacity = lit ? .3 : 0; this.charMat.emissiveIntensity = lit ? .5 * fl + .3 : 0;
    { const p = this.sparks.geometry.attributes.position; this.sparks.position.copy(this.fire.position); this.spO.forEach((o, j) => { o[0] += dt * o[3] * .7; if (o[0] > 1) o[0] = 0; p.setXYZ(j, o[1] * (1 + o[0] * 2) + Math.sin(o[0] * 9 + j) * .12, lit && j < 8 + fu * 32 ? .3 + o[0] * (1.4 + fu * 1.8) : -50, o[2] * (1 + o[0] * 2)); }); p.needsUpdate = true; }
    for (const s of this.smoke) { const u = s.userData; u.k = (u.k + dt * .13) % 1; s.position.set(Math.sin(u.k * 4 + time * .2) * .3 + u.k * .9, 1 + u.k * 5, u.k * .3); s.scale.setScalar(.5 + u.k * 2.6); s.material.opacity = lit ? .13 * Math.sin(u.k * Math.PI) * (night ? .5 : 1) : 0; }
    // ฝน
    this.rain.visible = wet > .05; if (this.rain.visible) { const p = this.rain.geometry.attributes.position, n = Math.floor(this.rainO.length * wet); this.rain.position.set(cam.position.x, cam.position.y - 6, cam.position.z); this.rainO.forEach((o, j) => { o[1] -= dt * 17 * o[3]; if (o[1] < 0) o[1] += 14; const y = j < n ? o[1] : -99; p.setXYZ(j * 2, o[0], y, o[2]); p.setXYZ(j * 2 + 1, o[0] + .03, y + .42, o[2]); }); p.needsUpdate = true; }
  }
};

/* ---------- ตัวคนและสัตว์ ---------- */
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; };
function makeHuman() {
  const M = (c, r = .9) => new THREE.MeshStandardMaterial({ color: c, map: clothT, bumpMap: clothT, bumpScale: 1.2, roughness: r });
  const shirt = M(0x7d7f55), pants = M(0x5a5240), skin = new THREE.MeshStandardMaterial({ color: 0xb07a55, roughness: .6 }), boot = M(0x3a2a1d, .7), pack = M(0x4b5a3c), strap = M(0x2c2a22), hat = M(0x8a7a55), hair = new THREE.MeshStandardMaterial({ color: 0x17120e, roughness: .7 });
  const root = new THREE.Group(), hips = new THREE.Group(); hips.position.y = .94; root.add(hips);
  hips.add(mesh(loft([[0, -.1, 0, .02, .02], [0, -.09, 0, .13, .1], [0, 0, 0, .168, .118], [0, .1, 0, .155, .11]], 'y', 16), pants));
  const chest = new THREE.Group(); chest.position.y = .06; hips.add(chest);
  chest.add(mesh(loft([[0, -.06, 0, .172, .125], [0, .04, 0, .16, .115], [0, .16, .005, .165, .12], [0, .3, .01, .19, .13], [0, .4, .005, .2, .122], [0, .465, 0, .165, .1], [0, .5, 0, .08, .075], [0, .53, 0, .065, .065]], 'y', 18, a => 1 + .025 * Math.sin(a * 5), 2), shirt));
  chest.add(mesh(loft([[0, -.035, 0, .175, .128], [0, 0, 0, .175, .128]], 'y', 16), strap));
  const head = new THREE.Group(); head.position.set(0, .55, .01); chest.add(head);
  head.add(mesh(loft([[0, -.06, -.005, .055, .058], [0, .02, 0, .056, .06], [0, .05, .015, .062, .078], [0, .09, .012, .074, .092], [0, .15, .005, .078, .1], [0, .21, -.002, .072, .094], [0, .255, -.004, .045, .06], [0, .268, -.004, .003, .003]], 'y', 16), skin));
  head.add(mesh(loft([[0, .06, -.03, .066, .07], [0, .12, -.018, .083, .09], [0, .2, -.012, .083, .096]], 'y', 14), hair));
  const nose = mesh(new THREE.SphereGeometry(.015, 8, 8), skin, 0, .115, .105); nose.scale.y = 1.5; head.add(nose);
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(.018, 8, 8), skin, s * .08, .12, 0); e.scale.set(.5, 1.5, 1); head.add(e); }
  head.add(mesh(loft([[0, .165, 0, .17, .185], [0, .185, 0, .13, .145], [0, .197, 0, .092, .112], [0, .25, 0, .086, .104], [0, .285, 0, .07, .085], [0, .295, 0, .002, .002]], 'y', 22, a => 1 + .03 * Math.sin(a * 3 + 1)), hat));
  hat.side = THREE.DoubleSide; head.add(mesh(loft([[0, .198, 0, .096, .116], [0, .216, 0, .094, .113]], 'y', 20), strap));
  // เป้
  const bp = new THREE.Group(); bp.position.set(0, .22, -.2); chest.add(bp); const box = (w, h, d, m, x, y, z, k = 4) => { const n = 20, g = loft([[0, -h / 2, 0, .01, .01], [0, -h / 2 + .012, 0, w * .42, d * .42], [0, -h / 2 + .05, 0, w / 2, d / 2], [0, h / 2 - .06, 0, w * .48, d * .48], [0, h / 2 - .01, 0, w * .38, d * .36], [0, h / 2, 0, .01, .01]], 'y', n, a => 1 / Math.pow(Math.pow(Math.abs(Math.cos(a)), k) + Math.pow(Math.abs(Math.sin(a)), k), 1 / k)); return mesh(g, m, x, y, z); };
  bp.add(box(.32, .46, .2, pack, 0, 0, 0), box(.22, .18, .09, pack, 0, -.09, -.12), box(.08, .24, .1, pack, -.19, -.06, 0), box(.08, .24, .1, pack, .19, -.06, 0));
  const roll = mesh(new THREE.CapsuleGeometry(.065, .32, 6, 14), M(0x9a6a3a), 0, .27, -.01); roll.rotation.z = Math.PI / 2; bp.add(roll);
  for (const s of [-1, 1]) chest.add(mesh(tube([V3(s * .1, .47, -.1), V3(s * .115, .49, .02), V3(s * .12, .36, .135), V3(s * .15, .12, .1), V3(s * .14, .06, -.1)], .017, 6), strap));
  const limb = (x, y, up, par, a, b, end) => { const j = new THREE.Group(); j.position.set(x, y, 0); par.add(j); j.add(a); const k = new THREE.Group(); k.position.y = -up; j.add(k); k.add(b, end); j.k = k; return j; };
  const arm = s => { const h = new THREE.Group(); h.add(mesh(loft([[0, .02, 0, .026, .02], [0, -.03, 0, .038, .024], [0, -.08, .004, .036, .024], [0, -.11, .01, .02, .02], [0, -.12, .01, .002, .002]], 'y', 10), skin)); h.position.y = -.26; const j = limb(s * .205, .42, .28, chest, mesh(loft([[0, .05, 0, .02, .02], [0, .03, 0, .05, .05], [0, -.05, 0, .06, .06], [0, -.16, 0, .05, .05], [0, -.28, 0, .044, .044]], 'y', 12, null, 2), shirt), mesh(loft([[0, .02, 0, .044, .044], [0, -.06, 0, .046, .046], [0, -.11, 0, .046, .046], [0, -.112, 0, .036, .036], [0, -.25, 0, .026, .024]], 'y', 12), skin), h); j.rotation.z = s * .1; j.hand = h; return j; };
  const leg = s => { const f = mesh(loft([[0, .04, -.075, .03, .04], [0, .05, -.04, .045, .055], [0, .05, .03, .046, .05], [0, .03, .1, .046, .034], [0, .02, .15, .036, .024], [0, .015, .175, .004, .004]], 'z', 12), boot); f.position.y = -.46; const b = new THREE.Group(); b.add(mesh(loft([[0, .02, 0, .064, .064], [0, -.1, -.01, .062, .064], [0, -.27, 0, .054, .056], [0, -.31, 0, .058, .06]], 'y', 12, a => 1 + .04 * Math.sin(a * 4), 2), pants), mesh(loft([[0, -.28, 0, .05, .054], [0, -.45, .0, .046, .054]], 'y', 12), boot)); return limb(s * .09, -.03, .43, hips, mesh(loft([[0, .06, 0, .075, .09], [0, -.05, 0, .088, .095], [0, -.25, 0, .072, .078], [0, -.43, 0, .064, .066]], 'y', 12, null, 2), pants), b, f); };
  const h = { root, hips, chest, head, aL: arm(1), aR: arm(-1), lL: leg(1), lR: leg(-1) };
  // ขวาน หอก คบไฟ
  const wood = new THREE.MeshStandardMaterial({ map: World.barkMat.map, color: 0xe0b98a, roughness: .7 }), steel = new THREE.MeshStandardMaterial({ color: 0xaab0b4, metalness: .75, roughness: .35 });
  const mkAxe = () => { const a = new THREE.Group(); a.add(mesh(loft([[0, 0, -.12, .013, .02], [0, 0, .1, .012, .017], [0, 0, .5, .013, .018]], 'z', 8), wood)); const sh = new THREE.Shape(); sh.moveTo(-.03, .03); sh.lineTo(.03, .03); sh.lineTo(.035, -.05); sh.quadraticCurveTo(.09, -.12, .085, -.14); sh.quadraticCurveTo(0, -.17, -.075, -.14); sh.quadraticCurveTo(-.045, -.07, -.03, -.04); const bl = mesh(new THREE.ExtrudeGeometry(sh, { depth: .022, bevelEnabled: true, bevelSize: .005, bevelThickness: .005, bevelSegments: 2 }), steel, .011, 0, .45); bl.rotation.y = -Math.PI / 2; a.add(bl); return a; };
  const mkSpear = () => { const a = new THREE.Group(); a.add(mesh(new THREE.CylinderGeometry(.016, .018, 1.7, 8).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ map: bambooT, color: 0xd8c98a }), 0, 0, .3)); a.add(mesh(new THREE.ConeGeometry(.03, .2, 6).rotateX(Math.PI / 2), steel, 0, 0, 1.22)); return a; };
  h.mkAxe = mkAxe; h.mkSpear = mkSpear; h.axe = mkAxe(); h.spear = mkSpear(); for (const o of [h.axe, h.spear]) { o.position.set(0, -.07, .015); h.aR.hand.add(o); } h.spear.visible = false;
  const tg = h.torch = new THREE.Group(); tg.add(mesh(new THREE.CylinderGeometry(.016, .02, .5, 8), wood, 0, .16, 0), mesh(new THREE.SphereGeometry(.05, 10, 8), World.charMat, 0, .42, 0)); const fs = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: 0xff8a30, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); fs.scale.set(.4, .6, 1); fs.position.y = .54; tg.add(fs); tg.position.set(0, -.07, .02); tg.visible = false; h.aL.hand.add(tg);
  return h;
}
const furT = (base, var_, stripes) => tex(canvas(256, 256, g => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { g.strokeStyle = `rgba(${rnd() < .5 ? '0,0,0' : var_},${rr(.05, .22)})`; g.lineWidth = 1; const x = rnd() * 256, y = rnd() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(-2, 2), y + rr(4, 12)); g.stroke(); } if (stripes) for (let k = 0; k < 9; k++) for (const o of [0, 128]) { const y = k * 29 + rr(-4, 4); g.fillStyle = 'rgba(18,10,6,.92)'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(o + 64, y); g.quadraticCurveTo(o + 64 + s * 30, y + rr(-8, 8), o + 64 + s * rr(48, 60), y + rr(-9, 9)); g.quadraticCurveTo(o + 64 + s * 28, y + rr(8, 14), o + 64, y + rr(5, 9)); g.fill(); } } }), true);
const FUR = {};
const SPEC = {
  dhole: { fur: ['#9a5428', '255,190,120'], s: 1.05, ear: .055, tail: 1, eye: 0xc8ff70, rings: [[0, .5, -.47, .02, .02], [0, .5, -.44, .08, .09], [0, .51, -.28, .11, .125], [0, .5, -.05, .105, .12], [0, .48, .2, .125, .165], [0, .54, .35, .1, .14], [0, .64, .47, .08, .1], [0, .7, .57, .085, .085], [0, .685, .67, .065, .065], [0, .655, .76, .038, .042], [0, .65, .85, .03, .032], [0, .65, .87, .004, .004]], leg: [.042, .024], hip: .45 },
  tiger: { fur: ['#c07428', '255,220,170', true], s: 1.95, ear: .045, tail: .8, eye: 0xffd050, rings: [[0, .47, -.52, .02, .02], [0, .47, -.48, .1, .11], [0, .48, -.3, .135, .15], [0, .46, -.02, .13, .145], [0, .46, .25, .15, .175], [0, .5, .4, .12, .145], [0, .56, .5, .1, .12], [0, .58, .58, .115, .11], [0, .575, .66, .1, .095], [0, .55, .74, .06, .06], [0, .545, .79, .045, .045], [0, .545, .805, .004, .004]], leg: [.062, .042], hip: .43 },
  boar: { fur: ['#3a3029', '190,165,140'], s: 1.05, ear: .06, tail: .25, eye: 0x331a10, rings: [[0, .46, -.5, .02, .02], [0, .46, -.46, .12, .13], [0, .48, -.25, .165, .19], [0, .49, .02, .17, .2], [0, .5, .25, .165, .21], [0, .47, .42, .13, .17], [0, .43, .55, .1, .125], [0, .38, .68, .07, .08], [0, .345, .8, .045, .048], [0, .34, .86, .042, .044], [0, .34, .865, .004, .004]], leg: [.05, .026], hip: .38 }
};
function makeBeast(type) {
  const S = SPEC[type], m = FUR[type] || (FUR[type] = new THREE.MeshStandardMaterial({ map: furT(...S.fur), roughness: .9 })), g = new THREE.Group(), b = new THREE.Group(); g.add(b); b.scale.setScalar(S.s);
  const body = new THREE.Group(); b.add(body); body.add(mesh(loft(S.rings, 'z', 18, null, 1.6), m)); const R = S.rings, hd = R[R.length - 5], dark = new THREE.MeshStandardMaterial({ color: 0x120d0a, roughness: .4 });
  for (const s of [-1, 1]) {
    const e = mesh(new THREE.ConeGeometry(S.ear * .75, S.ear * 1.9, 8), m, s * hd[3] * .75, hd[1] + hd[4] * 1.15, hd[2] - .03); e.scale.z = .45; e.rotation.z = -s * .25; body.add(e);
    const y = new THREE.Mesh(new THREE.SphereGeometry(.013, 8, 8), new THREE.MeshBasicMaterial({ color: S.eye })), q = R[R.length - 4]; y.position.set(s * q[3] * .82, q[1] + q[4] * .5, q[2] + .015); body.add(y);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: S.eye, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0, fog: false })); gl.scale.setScalar(.12); gl.position.copy(y.position).add(V3(s * .01, 0, .02)); body.add(gl); (g.eyes = g.eyes || []).push(gl);
    if (type === 'boar') { const t = mesh(new THREE.ConeGeometry(.01, .08, 6), new THREE.MeshStandardMaterial({ color: 0xe8dcc0 }), s * .045, .35, .79); t.rotation.z = -s * .5; body.add(t); }
  }
  body.add(mesh(new THREE.SphereGeometry(.024, 8, 8), dark, 0, R[R.length - 2][1] + .012, R[R.length - 2][2]));
  const T = S.tail, tl = new THREE.Group(); tl.position.set(0, R[1][1] + .05, R[1][2]); const tb = type === 'tiger' ? .022 : .05; tl.add(mesh(loft([[0, 0, 0, .02, .02], [0, -.06 * T, -.1 * T, tb * .8, tb * .8], [0, -.2 * T, -.2 * T, tb, tb], [0, -.32 * T, -.26 * T, tb * .8, tb * .8], [0, -.42 * T, -.27 * T, .003, .003]], 'y', 8), type === 'dhole' ? dark : m)); body.add(tl); g.tail = tl;
  g.legs = []; for (const [x, z] of [[1, .24], [-1, .24], [1, -.34], [-1, -.34]]) { const L = S.hip, j = new THREE.Group(); j.position.set(x * R[4][3] * .62, L, z); const [r, e] = S.leg; j.add(mesh(loft([[0, .06, 0, r * 1.3, r * 1.9], [0, -.05, 0, r * 1.2, r * 1.6], [0, -L * .5, z < 0 ? -.035 : 0, r * .7, r * .8]], 'y', 10), m)); const k = new THREE.Group(); k.position.set(0, -L * .5, z < 0 ? -.035 : 0); k.add(mesh(loft([[0, .03, 0, r * .7, r * .8], [0, -L * .3, .015, e, e], [0, -L * .46, .015, e, e], [0, -L * .5, .03, e * 1.3, e * 1.9], [0, -L * .5 - .001, .03, .003, .003]], 'y', 10), m)); j.add(k); j.k = k; body.add(j); g.legs.push(j); }
  g.body = body; g.type = type; return g;
}
function makeFowl() {
  const g = new THREE.Group(), b = new THREE.Group(); g.add(b); const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: .6 }), r = M(0x9c3d12), gold = M(0xd08a22), dk = M(0x12302a), red = M(0xc4201c);
  b.add(mesh(loft([[0, .27, -.16, .01, .01], [0, .27, -.13, .05, .05], [0, .25, -.03, .085, .09], [0, .25, .07, .075, .085], [0, .3, .13, .045, .06]], 'z', 12), r), mesh(loft([[0, .28, .1, .05, .05], [0, .35, .14, .035, .035], [0, .41, .16, .026, .028], [0, .45, .165, .02, .025], [0, .465, .165, .002, .002]], 'y', 10), gold));
  b.add(mesh(new THREE.SphereGeometry(.022, 8, 6).scale(.35, 1.2, 1.3), red, 0, .475, .165), mesh(new THREE.ConeGeometry(.01, .035, 6).rotateX(Math.PI / 2), gold, 0, .43, .205));
  for (let i = 0; i < 6; i++) { const f = mesh(tube([V3((i - 2.5) * .012, .28, -.12), V3((i - 2.5) * .02, .4 - i * .008, -.22), V3((i - 2.5) * .03, .33 - Math.abs(i - 2.5) * .03, -.36)], .014, 5), dk); b.add(f); }
  g.legs = [-1, 1].map(s => { const j = new THREE.Group(); j.position.set(s * .035, .19, .01); j.add(mesh(new THREE.CylinderGeometry(.007, .007, .19, 6), gold, 0, -.095, 0), mesh(new THREE.BoxGeometry(.035, .008, .06), gold, 0, -.186, .015)); b.add(j); j.k = new THREE.Group(); return j; }); g.body = b; g.type = 'fowl'; return g;
}
function makeBag() {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0xc2551c, map: clothT, roughness: .8 }), k = 4, sq = a => 1 / Math.pow(Math.pow(Math.abs(Math.cos(a)), k) + Math.pow(Math.abs(Math.sin(a)), k), 1 / k);
  g.add(mesh(loft([[0, 0, 0, .15, .1], [0, .05, 0, .19, .13], [0, .32, 0, .17, .12], [0, .42, 0, .1, .07], [0, .44, 0, .01, .01]], 'y', 18, sq), m), mesh(loft([[0, .05, .1, .11, .08], [0, .2, .1, .11, .08], [0, .23, .1, .02, .02]], 'y', 14, sq), m)); g.rotation.z = .25; const o = new THREE.Group(); o.add(g); return o;
}
