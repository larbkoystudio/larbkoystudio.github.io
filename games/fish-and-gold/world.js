// world.js — โมเดล low-poly ทั้งหมดและฉากคลอง (สร้างจากโค้ด ไม่มีไฟล์โมเดล)
// พิกัดในเกม: s = ระยะตามคลอง, x = ซ้ายขวาจากกลางคลอง, y = ความสูง (ผิวน้ำ = 0)
// พิกัดโลก three.js: (cx(s)+x, y, -s)
const W = {};
{
  const T = THREE, C = h => new T.Color(h);
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hash = (a, b) => rng(a * 7919 + b * 104729)();
  const smooth = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };

  const LEN = 60, ZONE = 800, BOSS = 2400, GATE = BOSS + 62;
  const cx = s => 12 * Math.sin(s * .008) + 8 * Math.sin(s * .0163 + 1);
  const slope = s => .096 * Math.cos(s * .008) + .1304 * Math.cos(s * .0163 + 1);
  const bed = x => -13 + 14.4 * smooth(9, 20, Math.abs(x));

  const time = { value: 0 };

  // ---------- ตัวต่อเรขาคณิต: รวมชิ้นส่วนเป็น mesh เดียว สีอยู่ที่ vertex ----------
  const proto = {};
  const P = (k, f) => { if (!proto[k]) { const g = f(); proto[k] = g.index ? g.toNonIndexed() : g; } return proto[k]; };
  const box = () => P('box', () => new T.BoxGeometry(1, 1, 1));
  const cyl = (n = 6, top = 1) => P('cyl' + n + top, () => new T.CylinderGeometry(top, 1, 1, n));
  const cone = (n = 5) => P('cone' + n, () => new T.ConeGeometry(1, 1, n));
  const ball = () => P('ball', () => new T.IcosahedronGeometry(1, 1));
  const rock = () => P('rock', () => new T.DodecahedronGeometry(1, 0));
  const disc = (n = 7) => P('disc' + n, () => new T.CircleGeometry(1, n).rotateX(-Math.PI / 2));

  class Builder {
    constructor(seed = 1) { this.p = []; this.c = []; this.w = []; this.r = rng(seed); }
    face(a, b, c, col, j = .07, sw = [0, 0, 0]) {
      const k = 1 + (this.r() - .5) * 2 * j;
      this.p.push(...a, ...b, ...c); this.w.push(...sw);
      for (let i = 0; i < 3; i++) this.c.push(col.r * k, col.g * k, col.b * k);
    }
    add(g, col, pos = [0, 0, 0], scl = [1, 1, 1], rot = [0, 0, 0], j = .07, sway = 0) {
      const m = new T.Matrix4().compose(new T.Vector3(...pos), new T.Quaternion().setFromEuler(new T.Euler(...rot)), new T.Vector3(...scl));
      const a = g.attributes.position, v = new T.Vector3(); col = col.isColor ? col : C(col);
      for (let i = 0; i < a.count; i += 3) {
        const q = [], sw = [];
        for (let k = 0; k < 3; k++) { v.fromBufferAttribute(a, i + k); sw.push(sway * (v.y + .5)); v.applyMatrix4(m); q.push([v.x, v.y, v.z]); }
        this.face(q[0], q[1], q[2], col, j, sw);
      }
      return this;
    }
    geo() {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
      g.setAttribute('sway', new T.Float32BufferAttribute(this.w, 1));
      g.computeVertexNormals(); return g;
    }
  }

  // ---------- วัสดุ ----------
  const worldMat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  worldMat.onBeforeCompile = s => {
    s.uniforms.uT = time;
    s.vertexShader = 'uniform float uT;attribute float sway;varying vec3 vWP;\n' + s.vertexShader.replace('#include <begin_vertex>',
      `#include <begin_vertex>
      vec4 wp0=modelMatrix*vec4(transformed,1.);
      transformed.x+=sin(uT*1.4+wp0.z*.35+wp0.y*.3)*sway; transformed.z+=cos(uT*1.1+wp0.x*.4)*sway*.6;
      vWP=(modelMatrix*vec4(transformed,1.)).xyz;`);
    s.fragmentShader = 'uniform float uT;varying vec3 vWP;\n' + s.fragmentShader.replace('#include <color_fragment>',
      `#include <color_fragment>
      if(vWP.y<-.3){ // ลายแสงแดดใต้น้ำ
        vec2 q=vWP.xz*.42+vec2(sin(vWP.z*.3+uT*.7),cos(vWP.x*.31+uT*.6))*.9;
        float k=abs(sin(q.x+uT*.5)+sin(q.y-uT*.4)+sin((q.x+q.y)*.7+uT*.6));
        diffuseColor.rgb*=1.+.75*smoothstep(.45,.0,k)*smoothstep(-16.,-1.,vWP.y);
      }`);
  };
  const plainMat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  const coinMat = new T.MeshLambertMaterial({ vertexColors: true, emissive: 0x7a4a00 });

  // ปลาแต่ละตัวใช้ material ของตัวเอง เพื่อให้ส่ายหางคนละจังหวะ
  function fishMat(len, amp) {
    const u = { value: Math.random() * 9 };
    const m = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
    m.userData.ph = u;
    m.onBeforeCompile = s => {
      s.uniforms.uPh = u; s.uniforms.uL = { value: len }; s.uniforms.uA = { value: amp };
      s.vertexShader = 'uniform float uPh,uL,uA;\n' + s.vertexShader.replace('#include <begin_vertex>',
        `#include <begin_vertex>
        float ww=clamp((position.z+uL*.25)/uL,0.,1.4);
        transformed.x+=sin(uPh-position.z*3.2/uL)*uA*ww*(.35+ww);`);
    };
    m.customProgramCacheKey = () => 'fish';
    return m;
  }

  // ---------- ปลา ----------
  // prof: [z, กว้าง, สูงบน, สูงล่าง] หัวอยู่ -z หางอยู่ +z
  function fishGeo(o) {
    const b = new Builder(o.seed || 3), n = 8, back = C(o.back), side = C(o.side), belly = C(o.belly), fin = C(o.fin);
    const pt = (r, k) => { const a = k / n * Math.PI * 2 + Math.PI / 8, y = Math.sin(a); return [Math.cos(a) * r[1], (y > 0 ? y * r[2] : y * r[3]) + (r[4] || 0), r[0]]; };
    for (let i = 0; i < o.prof.length - 1; i++) for (let k = 0; k < n; k++) {
      const A = o.prof[i], B = o.prof[i + 1], y = Math.sin((k + 1) / n * Math.PI * 2);
      let col = y > .5 ? back : y < -.5 ? belly : side;
      if (o.pat) { const q = o.pat(i, y); if (q) col = C(q); }
      const a = pt(A, k), c = pt(A, k + 1), d = pt(B, k), e = pt(B, k + 1);
      b.face(a, c, d, col); b.face(c, e, d, col);
    }
    for (const t of o.fins) {
      b.face(t[0], t[1], t[2], t[3] ? C(t[3]) : fin, .12);
      if (t[4]) b.face(...t.slice(0, 3).map(p => [-p[0], p[1], p[2]]), t[3] ? C(t[3]) : fin, .12);
    }
    const [ex, ey, ez, er] = o.eye;
    for (const sg of [-1, 1]) {
      b.add(ball(), o.eyeCol || '#fffdf0', [sg * ex, ey, ez], [er, er, er], [0, 0, 0], .02);
      b.add(ball(), '#16110f', [sg * (ex + er * .55), ey, ez - er * .3], [er * .62, er * .62, er * .62], [0, 0, 0], .02);
    }
    if (o.extra) o.extra(b);
    return b.geo();
  }
  const G = {
    gold: () => fishGeo({
      back: '#ff6a13', side: '#ff8f1f', belly: '#ffe2a0', fin: '#ff5a1c', seed: 5,
      prof: [[-1.1, .1, .1, .1], [-1, .3, .28, .26], [-.7, .5, .5, .44], [-.25, .62, .72, .66], [.25, .54, .66, .62], [.65, .3, .38, .34], [.95, .13, .2, .18]],
      eye: [.42, .16, -.72, .17],
      fins: [
        [[0, .66, -.3], [0, 1.25, .25], [0, .5, .6]], [[0, .66, -.3], [0, 1.05, -.12], [0, 1.25, .25], '#ffb02e'],
        [[.06, .1, .85], [.55, 1.05, 2.1], [.3, .1, 1.7], 0, 1], [[.06, .05, .85], [.3, .1, 1.7], [.62, -.75, 2.2], '#ff7a22', 1],
        [[.3, .1, 1.7], [.55, 1.05, 2.1], [.75, .35, 2.45], '#ffc35a', 1], [[.3, .1, 1.7], [.75, .1, 2.35], [.62, -.75, 2.2], '#ffc35a', 1],
        [[.45, -.25, -.35], [1.15, -.6, .3], [.45, -.42, .15], '#ffb02e', 1], [[.15, -.6, .1], [.35, -1.1, .7], [.12, -.5, .55], 0, 1]]
    }),
    tapien: () => fishGeo({ // ปลาตะเพียน
      back: '#7f9aa0', side: '#dfeae6', belly: '#fff', fin: '#e8683c', seed: 8,
      prof: [[-1.5, .06, .06, .06], [-1.15, .26, .4, .32], [-.6, .4, .85, .7], [0, .42, 1.02, .85], [.6, .3, .68, .58], [1.15, .1, .22, .2]],
      eye: [.27, .1, -1.05, .13], fins: [[[0, .95, -.2], [0, 1.65, .2], [0, .75, .55]], [[0, .05, 1.1], [0, .95, 2], [0, .1, 1.6]], [[0, .05, 1.1], [0, -.85, 2], [0, .1, 1.6]], [[0, -.75, .2], [0, -1.3, .65], [0, -.4, .8]], [[.35, -.3, -.6], [.75, -.7, 0], [.35, -.45, -.2], 0, 1]]
    }),
    duk: () => fishGeo({ // ปลาดุก
      back: '#3a3330', side: '#5b4f45', belly: '#c9b9a0', fin: '#2d2725', seed: 9,
      prof: [[-2, .5, .1, .1], [-1.9, .72, .22, .2], [-1.4, .85, .42, .4], [-.6, .66, .5, .55], [.4, .42, .42, .42], [1.4, .24, .32, .32], [2.2, .08, .2, .2]],
      eye: [.66, .26, -1.6, .11], eyeCol: '#ffd84a',
      fins: [[[0, .45, -.6], [0, .95, .2], [0, .35, 2]], [[0, -.4, .2], [0, -.85, .9], [0, -.25, 2]], [[0, .2, 2.1], [0, .5, 2.9], [0, -.45, 2.9]], [[.7, -.2, -1], [1.5, -.4, -.3], [.65, -.3, -.5], 0, 1],
      [[.5, .02, -1.95], [1.5, .15, -2.7], [.56, -.05, -1.9], '#8b7a66', 1], [[.3, -.1, -1.98], [.7, -.8, -2.7], [.38, -.14, -1.95], '#8b7a66', 1]]
    }),
    grai: () => fishGeo({ // ปลากราย
      back: '#6d7a86', side: '#b9c4c9', belly: '#dfe6e6', fin: '#5b6671', seed: 11,
      prof: [[-2.1, .08, .08, .1], [-1.7, .26, .26, .3], [-1.1, .36, .75, .6], [-.3, .34, .85, 1], [.7, .22, .5, .95], [1.7, .1, .24, .6], [2.6, .03, .08, .15]],
      pat: (i, y) => i > 2 && Math.abs(y) < .3 ? '#1f2830' : 0, eye: [.27, .08, -1.6, .12], eyeCol: '#ffcf4a',
      fins: [[[0, -.85, -.2], [0, -1.7, .8], [0, -.5, 1.8]], [[0, -.5, 1.8], [0, -1.7, .8], [0, -.5, 2.8]], [[0, .8, -.2], [0, 1.4, .2], [0, .7, .2]]]
    }),
    chon: () => fishGeo(snake('#2f3b2c', '#5d6b45', '#e0d6ac', '#26301f', 13)),
    fry: () => fishGeo(snake('#7a2f1c', '#c4522b', '#f0c98a', '#5c2214', 14)),
    boss: () => fishGeo({
      ...snake('#131c22', '#2b4148', '#d8c9a0', '#8c2417', 17), eyeCol: '#ffd21f',
      pat: (i, y) => y > -.5 && y < .5 && i > 2 ? (i % 2 ? '#0e1519' : '#b84a22') : 0,
      extra: b => {
        for (let i = 0; i < 6; i++) b.add(cone(4), '#8c2417', [0, .62 - i * .02, -.9 + i * .45], [.09, .42, .14], [.5, 0, 0]);
        for (const x of [-.36, -.18, 0, .18, .36]) b.add(cone(4), '#fff6dd', [x, -.1, -2.3 + Math.abs(x) * .5], [.05, .2, .05], [Math.PI, 0, 0], .02);
        b.add(cone(5), '#c9a227', [.2, .5, -1.5], [.1, .5, .1], [.6, 0, -.4]); b.add(cone(5), '#c9a227', [-.2, .5, -1.5], [.1, .5, .1], [.6, 0, .4]);
      }
    }),
    jaw: () => new Builder(4).add(cyl(6, .62), '#d8c9a0', [0, 0, -.42], [.5, .9, .17], [-Math.PI / 2, 0, 0])
      .add(cyl(6, .6), '#a5281c', [0, .07, -.42], [.4, .76, .13], [-Math.PI / 2, 0, 0])
      .add(cone(4), '#fff6dd', [.28, .2, -.68], [.05, .22, .05]).add(cone(4), '#fff6dd', [-.28, .2, -.68], [.05, .22, .05]).add(cone(4), '#fff6dd', [0, .2, -.82], [.05, .22, .05]).geo()
  };
  function snake(back, side, belly, fin, seed) { // ปลาช่อน / ชะโด
    return {
      back, side, belly, fin, seed,
      prof: [[-2.5, .26, .1, .06], [-2.3, .44, .24, .14], [-1.7, .56, .44, .4], [-1, .55, .56, .54], [0, .5, .56, .54], [1, .38, .46, .44], [1.9, .2, .32, .32], [2.4, .1, .22, .22]],
      pat: (i, y) => i > 1 && i % 2 && y > -.5 && y < .5 ? back : 0, eye: [.44, .24, -1.95, .13], eyeCol: '#ffd84a',
      fins: [[[0, .5, -1], [0, 1, -.3], [0, .5, .4]], [[0, .5, .2], [0, 1, .9], [0, .3, 2.1]], [[0, -.5, .1], [0, -.95, .9], [0, -.3, 2]],
      [[0, .2, 2.3], [0, .7, 3.2], [0, 0, 3.4]], [[0, -.2, 2.3], [0, 0, 3.4], [0, -.7, 3.2]], [[.5, -.2, -1.2], [1.25, -.45, -.4], [.5, -.35, -.7], 0, 1]]
    };
  }

  // ---------- ของกินและเหรียญ ----------
  const I = {
    pellet: () => new Builder(2).add(ball(), '#f26b4a', [0, 0, 0], [.3, .3, .3]).add(ball(), '#ff9a6b', [.3, .18, .1], [.17, .17, .17]).geo(),
    rice: () => new Builder(2).add(rock(), '#fff6df', [0, 0, 0], [.34, .28, .34]).add(rock(), '#ffe9b8', [.25, .12, 0], [.2, .18, .2]).geo(),
    shrimp: () => { const b = new Builder(2); for (let i = 0; i < 6; i++) b.add(ball(), i % 2 ? '#ff9e8a' : '#ffc4b0', [0, Math.sin(i * .55) * .3 - .1, i * .2 - .5], [.2 - i * .02, .2 - i * .02, .17]); return b.add(cone(4), '#ff7a66', [0, -.35, .62], [.2, .3, .07]).add(cone(3), '#ff7a66', [0, .05, -.95], [.04, .6, .04], [-1.3, 0, 0]).geo(); },
    minnow: () => fishGeo({ back: '#5a8f7a', side: '#e9f4c8', belly: '#fff', fin: '#ffe07a', prof: [[-.6, .04, .04, .04], [-.35, .14, .17, .15], [.05, .15, .2, .18], [.45, .04, .08, .07]], eye: [.12, .04, -.38, .06], fins: [[[0, 0, .4], [0, .28, .8], [0, 0, .65]], [[0, 0, .4], [0, -.28, .8], [0, 0, .65]]] }),
    coin: () => new Builder(2).add(cyl(10, 1), '#ffc93c', [0, 0, 0], [.48, .14, .48], [Math.PI / 2, 0, 0], .04).add(box(), '#fff0a8', [0, 0, 0], [.2, .2, .2], [0, 0, Math.PI / 4], .02).geo(),
    hook: () => { const b = new Builder(2); b.add(cyl(4, 1), '#f4f4ee', [0, 9, 0], [.025, 18, .025], [0, 0, 0], 0); for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI; b.add(box(), '#cfd6da', [Math.cos(a) * .42 + .42, -.35 - Math.sin(a) * .5, 0], [.12, .26, .12], [0, 0, -a]); } b.add(cone(4), '#cfd6da', [.84, -.1, 0], [.14, .34, .14]); for (let i = 0; i < 5; i++) b.add(ball(), '#e0507a', [.1 + i * .17, -.75 - Math.sin(i * 1.2) * .13, 0], [.16, .16, .16]); return b.geo(); }
  };

  // ---------- สิ่งของในฉาก ----------
  function house(b, x, s0, z, side, r) {
    const wall = ['#b9793f', '#9c5f35', '#4f9a94', '#d8a24a'][r() * 4 | 0], roof = ['#b8432a', '#8f3a2c', '#5b6d73'][r() * 3 | 0];
    const w = 7 + r() * 3, d = 8 + r() * 3, h = 3.4, y = 2.6;
    for (const i of [-1, 0, 1]) for (const k of [-1, 1]) b.add(cyl(5, 1), '#6b4a30', [x + k * w * .44, -2.5, z + i * d * .45], [.26, 12, .26]);
    b.add(box(), '#8a5d38', [x, y, z], [w + 2.4, .35, d + 2]); b.add(box(), wall, [x, y + h / 2, z], [w, h, d]);
    b.add(box(), '#3b2a22', [x - side * w / 2, y + 1.5, z + 1], [.12, 2.4, 1.5]); b.add(box(), '#ffe08a', [x - side * w / 2, y + 2, z - 2], [.14, 1.1, 1.4], [0, 0, 0], .02);
    const e = y + h, t = e + 3.4, X = w / 2 + 1.1, Z = d / 2 + 1, rc = C(roof), g = C(wall);
    b.face([x - X, e - .3, z - Z], [x - X, e - .3, z + Z], [x, t, z + Z], rc); b.face([x - X, e - .3, z - Z], [x, t, z + Z], [x, t, z - Z], rc);
    b.face([x + X, e - .3, z - Z], [x, t, z + Z], [x + X, e - .3, z + Z], rc); b.face([x + X, e - .3, z - Z], [x, t, z - Z], [x, t, z + Z], rc);
    for (const k of [-1, 1]) b.face([x - w / 2, e, z + k * d / 2], [x + w / 2, e, z + k * d / 2], [x, t - .4, z + k * d / 2], g);
    for (let i = 0; i < 5; i++) b.add(box(), '#8a5d38', [x - side * (w / 2 + 1.3 + i * .4), y - .3 - i * .7, z + 1], [.5, .14, 1.8]);
  }
  function palm(b, x, z, h, r) {
    let px = x, lean = (r() - .5) * .9;
    for (let i = 0; i < 6; i++) { b.add(cyl(5, .85), '#8d6a45', [px, 1 + h * (i + .5) / 6, z], [.34 - i * .03, h / 6 + .1, .34 - i * .03], [0, 0, -lean * .12]); px += lean * .5; }
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * 6.283 + r(), l = 3.6 + r(), c = Math.cos(a), s = Math.sin(a), y = 1 + h, g = C(i % 2 ? '#4f9a3c' : '#6bb344');
      const m = [px + c * l * .55, y + .8, z + s * l * .55], e = [px + c * l, y - 1.1, z + s * l], o = [-s * .55, 0, c * .55];
      b.face([px, y, z], [m[0] + o[0], m[1], m[2] + o[2]], [m[0] - o[0], m[1], m[2] - o[2]], g); b.face(e, [m[0] - o[0], m[1], m[2] - o[2]], [m[0] + o[0], m[1], m[2] + o[2]], g);
    }
    for (let i = 0; i < 3; i++) b.add(ball(), '#c98a2c', [px + Math.cos(i * 2) * .4, .7 + h, z + Math.sin(i * 2) * .4], [.32, .36, .32]);
  }
  function boat(b, x, z, yaw, r) {
    const c = Math.cos(yaw), s = Math.sin(yaw), R = (a, y, l) => [x + a * c + l * s, y, z - a * s + l * c];
    const st = [[-5.4, .1, 1.1], [-3.6, .95, .55], [0, 1.25, .45], [3.6, .95, .55], [5.4, .1, 1.1]], w = C('#7d4a28'), w2 = C('#a4683a');
    for (let i = 0; i < 4; i++) { const [l, a, t] = st[i], [m, e, u] = st[i + 1]; const k = t => t > 1 ? .2 : -.65;
      for (const g of [-1, 1]) { b.face(R(g * a, t, l), R(g * e, u, m), R(0, k(t), l), w); b.face(R(g * e, u, m), R(0, k(u), m), R(0, k(t), l), w2); } }
    const f = ['#ff8f1f', '#e2442b', '#ffd23c', '#7fbf3f', '#d9528a'];
    for (let i = 0; i < 9; i++) { const p = R((r() - .5) * 1.1, .5 + r() * .2, -2.8 + i * .6); b.add(ball(), f[r() * 5 | 0], p, [.36, .32, .36]); }
    const h = R(0, 1, 3.4); b.add(cyl(6, .6), '#39508f', h, [.5, 1.1, .5]); b.add(ball(), '#d99a6b', [h[0], h[1] + .85, h[2]], [.33, .36, .33]); b.add(cone(8), '#e9c77a', [h[0], h[1] + 1.25, h[2]], [.95, .5, .95]);
  }
  function weeds(b, x, y, z, R, r, red) {
    for (let i = 0; i < 26; i++) {
      const a = r() * 6.283, d = Math.sqrt(r()) * R, h = 4.5 + r() * 4, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
      b.add(cone(3), red ? ['#a8443a', '#c9654a'][i % 2] : ['#3f9b46', '#7cc04a', '#2c7d4a'][i % 3], [px, y + h / 2 - .2, pz], [.32, h, .13], [0, a, 0], .1, .55);
    }
  }
  function lotus(b, x, z, r) {
    for (let i = 0; i < 7; i++) {
      const a = r() * 6.283, d = r() * 4.5, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, q = 1 + r() * .8;
      b.add(disc(8), '#5fa844', [px, .1 + i * .012, pz], [q, 1, q], [0, r() * 6, 0]); b.add(cyl(3, 1), '#5b7d3a', [px, -4, pz], [.05, 8, .05]);
      if (i % 3 == 0) { for (let k = 0; k < 7; k++) { const t = k / 7 * 6.283; b.add(cone(4), k % 2 ? '#ff8ab5' : '#ffb7d0', [px + Math.cos(t) * .32, .75, pz + Math.sin(t) * .32], [.2, .85, .2], [Math.sin(t) * .5, 0, -Math.cos(t) * .5]); } b.add(ball(), '#ffd23c', [px, .65, pz], [.2, .2, .2]); }
    }
  }
  function jar(b, x, y, z, r) { // โอ่ง
    const k = .9 + r() * .7, t = (r() - .5) * 1.4, c = '#a4552f';
    b.add(cyl(8, 1.45), c, [x, y + .5 * k, z], [k * .7, k, k * .7], [t, 0, t]); b.add(cyl(8, .62), '#b9673a', [x, y + 1.45 * k, z + t * .7], [k, k * .9, k], [t, 0, t]);
  }
  function chedi(b, x, y, z, k, tilt) {
    const c = ['#9aa58c', '#b7b48f', '#8a9780'];
    [[2.6, .8], [2.1, .8], [1.7, .7]].forEach((q, i) => b.add(box(), c[i], [x, y + .4 + i * .78, z], [q[0] * 2 * k, q[1], q[0] * 2 * k], [tilt, .3, tilt]));
    b.add(cyl(8, .45), c[1], [x, y + 3.4, z], [1.6 * k, 2.4, 1.6 * k], [tilt, 0, tilt]); b.add(cone(8), '#d9b44a', [x + tilt * -3, y + 6, z + tilt * 3], [.62 * k, 3.4, .62 * k], [tilt, 0, tilt]);
  }

  // ---------- ช่วงคลอง ----------
  const XS = [-78, -50, -34, -25, -20, -17, -14, -11, -7, -2.5, 2.5, 7, 11, 14, 17, 20, 25, 34, 50, 78];
  const PAL = [
    { mud: '#9c8a5c', moss: '#77854a', bank: '#8d6f45', grass: '#7f9a4c', water: '#2e9c86', far: '#2b8f7c' },
    { mud: '#b08a52', moss: '#8a8a4a', bank: '#8a6242', grass: '#8d9a4e', water: '#27889a', far: '#267f8f' },
    { mud: '#5f7a72', moss: '#3f6b5f', bank: '#5a5f52', grass: '#6d9450', water: '#175a73', far: '#15536a' }
  ];
  const zoneOf = s => Math.max(0, Math.min(2, Math.floor(s / ZONE)));
  function chunk(ci) {
    const s0 = ci * LEN, r = rng(ci * 31 + 7), b = new Builder(ci + 5), zn = zoneOf(s0 + 1), pal = PAL[zn];
    const hides = [], posts = [], col = Object.fromEntries(Object.entries(pal).map(([k, v]) => [k, C(v)]));
    const rows = 11, dz = LEN / (rows - 1), V = [];
    for (let i = 0; i < rows; i++) V.push(XS.map((x, j) => {
      const s = s0 + i * dz, gi = ci * (rows - 1) + i, n = hash(gi, j) - .5, ax = Math.abs(x);
      return [cx(s) + x + (ax > 3 && ax < 60 ? n * 1.4 : 0), (ax > 21 ? 1.5 + n * 1.2 + (ax > 40 ? 1 : 0) : bed(x)) + n * (ax < 19 ? 1.1 : .5), -(i * dz)];
    }));
    for (let i = 0; i < rows - 1; i++) for (let j = 0; j < XS.length - 1; j++) {
      const m = Math.abs(XS[j] + XS[j + 1]) / 2, q = hash(ci * 50 + i, j + 90), c = m > 21 ? col.grass : m > 15 ? col.bank : q > .62 ? col.moss : col.mud;
      const a = V[i][j], e = V[i][j + 1], f = V[i + 1][j], g = V[i + 1][j + 1];
      b.face(a, e, f, c, .09); b.face(e, g, f, c, .09);
    }
    const at = (s, x) => [cx(s) + x, -(s - s0)];
    const arena = s0 >= BOSS - LEN;
    // ริมตลิ่ง
    for (const sd of [-1, 1]) {
      const hs = s0 + 14 + r() * 12;
      if (!arena && r() < (zn == 1 ? .95 : zn ? .25 : .7)) { const [x, z] = at(hs, sd * 21.5); house(b, x, s0, z, sd, r); }
      for (let i = 0; i < 3; i++) { const s = s0 + 30 + i * 11 + r() * 6, [x, z] = at(s, sd * (24 + r() * 16)); palm(b, x, z, 7 + r() * 5, r); }
      for (let i = 0; i < 6; i++) { const [x, z] = at(s0 + r() * LEN, sd * (22 + r() * 22)), k = 1 + r() * 1.6; b.add(rock(), r() > .5 ? '#5f9a3e' : '#7bb14a', [x, 2 + k * .4, z], [k * 1.2, k, k * 1.2], [r(), r(), 0]); }
    }
    // ใต้น้ำ
    for (let i = 0; i < 9; i++) { const x = (r() - .5) * 28, s = s0 + r() * LEN, k = .4 + r() * 1.3, [wx, z] = at(s, x); b.add(rock(), zn == 2 ? '#74877f' : '#93876b', [wx, bed(x) + k * .3, z], [k * 1.3, k, k], [r() * 3, r() * 3, 0]); }
    for (let i = 0; i < 12; i++) { const x = (r() - .5) * 30, s = s0 + r() * LEN, h = 1 + r() * 2, [wx, z] = at(s, x); for (let k = 0; k < 3; k++) b.add(cone(3), '#5fa04a', [wx + k * .35 - .35, bed(x) + h / 2, z], [.16, h * (1 - k * .2), .1], [0, k, 0], .1, .22); }
    const nh = arena ? 0 : ci == 0 ? 1 : 1 + (r() < .55 ? 1 : 0);
    for (let i = 0; i < nh; i++) { const x = (r() - .5) * 20, s = s0 + 12 + i * 28 + r() * 14, [wx, z] = at(s, x); weeds(b, wx, bed(x), z, 3.6, r, zn == 2); hides.push({ s, x, r: 4.4, top: bed(x) + 7.6 }); }
    if (r() < .75 && zn < 2) { const [x, z] = at(s0 + r() * LEN, (r() < .5 ? -1 : 1) * (10 + r() * 4)); lotus(b, x, z, r); }
    if (r() < .7) { const x = (r() - .5) * 20, [wx, z] = at(s0 + r() * LEN, x); jar(b, wx, bed(x), z, r); }
    if (zn == 1 && !arena) for (let i = 0; i < 3; i++) { const [x, z] = at(s0 + 8 + i * 19 + r() * 8, (r() - .5) * 26); boat(b, x, z, (r() - .5) * .8, r); }
    if (ci == 0) { const [x, z] = at(50, -7); boat(b, x, z, .25, r); lotus(b, cx(20) + 8, -20, r); lotus(b, cx(34) - 10, -34, r); }
    if (zn == 2 && !arena) {
      for (let i = 0; i < 2; i++) { const x = (r() - .5) * 22, s = s0 + 10 + i * 28 + r() * 10, [wx, z] = at(s, x), h = 6 + r() * 6; b.add(cyl(8, .9), '#a3a486', [wx, bed(x) + h / 2, z], [1, h, 1]); b.add(box(), '#b8b795', [wx, bed(x) + h, z], [2.7, .7, 2.7]); b.add(box(), '#8d937a', [wx, bed(x) + .4, z], [3, .9, 3]); posts.push({ s, x, r: 1.7, top: bed(x) + h + .6 }); }
      if (ci % 2) { const sd = r() < .5 ? -1 : 1, x = sd * 10, s = s0 + 40, [wx, z] = at(s, x); chedi(b, wx, bed(x), z, 1, (r() - .5) * .3); posts.push({ s, x, r: 2.6, top: bed(x) + 5 }); }
    }
    const m = new T.Mesh(b.geo(), worldMat); m.position.z = -s0; m.frustumCulled = false;
    return { mesh: m, hides, posts, ci };
  }

  // ---------- ประตูน้ำ ----------
  function gate() {
    const g = new T.Group(), b = new Builder(3), c = '#b9b5a2';
    for (const x of [-21, -7.5, 7.5, 21]) { b.add(box(), c, [x, -3, 0], [4, 24, 7]); b.add(box(), '#e2442b', [x, 4, 3.6], [3, 1, .3]); }
    b.add(box(), '#cfcab4', [0, 9.6, 0], [50, 2, 8]); b.add(box(), '#8d8a7c', [0, -13.4, 0], [48, 2.4, 9]);
    for (const x of [-14, 0, 14]) b.add(cyl(8, 1), '#4a5a5f', [x, 11.6, 0], [1, 2.4, 1]);
    g.add(new T.Mesh(b.geo(), worldMat));
    const d = new Builder(6);
    for (const x of [-14.2, 0, 14.2]) { d.add(box(), '#3f6d6a', [x, -4.6, 0], [11.4, 17, .9]); for (let i = 0; i < 5; i++) d.add(box(), '#2f5452', [x, -11 + i * 3.4, .7], [11.4, .6, .6]); }
    const doors = new T.Mesh(d.geo(), worldMat); g.add(doors);
    g.position.set(cx(GATE), 0, -GATE); g.rotation.y = -Math.atan(slope(GATE)); g.userData.doors = doors; return g;
  }

  // ---------- ผิวน้ำ ฟ้า ลำแสง ----------
  function water() {
    const g = new T.PlaneGeometry(190, 240, 42, 60).rotateX(-Math.PI / 2);
    const m = new T.MeshPhongMaterial({ color: '#4fc3ab', transparent: true, opacity: .55, side: T.DoubleSide, flatShading: true, shininess: 70, specular: '#ffd9a0', depthWrite: false });
    m.onBeforeCompile = s => {
      s.uniforms.uT = time;
      s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>',
        `#include <begin_vertex>
        vec4 w=modelMatrix*vec4(position,1.);
        transformed.y+=sin(w.x*.5+uT*1.2)*.16+sin(w.z*.42-uT*1.5)*.17+sin((w.x+w.z)*.9+uT)*.07;`);
    };
    const w = new T.Mesh(g, m); w.frustumCulled = false; w.renderOrder = 2; return w;
  }
  function sky() {
    const g = new T.SphereGeometry(400, 20, 14), a = g.attributes.position, c = [], lo = C('#ffe0a3'), mid = C('#ffb27a'), hi = C('#5fa9b8'), q = new T.Color();
    for (let i = 0; i < a.count; i++) { const h = a.getY(i) / 400; h < .16 ? q.copy(lo).lerp(mid, Math.max(0, h / .16)) : q.copy(mid).lerp(hi, Math.min(1, (h - .16) / .5)); c.push(q.r, q.g, q.b); }
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false })); m.renderOrder = -5;
    const sun = new T.Mesh(new T.CircleGeometry(30, 24), new T.MeshBasicMaterial({ color: '#fff3c4', fog: false, depthWrite: false })); sun.position.set(70, 62, -330); sun.lookAt(0, 0, 0); sun.renderOrder = -4; m.add(sun); return m;
  }
  function rays() {
    const g = new T.Group(), geo = new T.PlaneGeometry(2.4, 26), c = [];
    for (let i = 0; i < 4; i++) { const v = i < 2 ? 1 : 0; c.push(v, v, v); }
    geo.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    const m = new T.MeshBasicMaterial({ color: '#e8ffd0', vertexColors: true, transparent: true, opacity: .06, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false });
    for (let i = 0; i < 12; i++) { const q = new T.Mesh(geo, m); q.scale.x = .6 + (i * 37 % 10) / 7; q.rotation.z = .35; q.userData = { o: i * 11, x: (i * 53 % 34) - 17 }; g.add(q); }
    return g;
  }

  Object.assign(W, { C, rng, smooth, LEN, ZONE, BOSS, GATE, PAL, cx, slope, bed, time, G, I, fishMat, plainMat, coinMat, zoneOf, chunk, gate, water, sky, rays, Builder, ball, cone, rock });
}
