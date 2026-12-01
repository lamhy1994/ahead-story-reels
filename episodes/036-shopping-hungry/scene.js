// Shopping Hungry — episode 36, turn format (SKILL.md §0). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video, a supermarket. You came in hungry for milk; at the second beat things you can't eat start flying off the
// shelves into your cart. The picture changes meaning, not place: at the turn the hanging aisle signs flip into red price charts, your thought
// bubble turns from milk into a loss, a sample table shows the binder-clip study (Xu, Schwarz and Wyer 2015), your cart doubles, the light
// turns to afternoon for the Chicago traders (Coval and Shumway 2005), and you race the giant cart to the exit, now signed "fastest way back".
import * as THREE from 'three';
import { SKIN, rng, GB, person, hand } from './kit.js';

// ───────────────────────── basics
const W = 1080, H = 1920, QP = new URLSearchParams(location.search);
const TIM = window.TIMING;
const S = i => TIM.sentences[i - 1].s, E = i => TIM.sentences[i - 1].e;
const strip = s => s.replace(/[.,?!:]/g, '').toLowerCase();
function wt(si, text, nth = 0) { const ws = TIM.words.filter(w => w.si === si && strip(w.t) === strip(text)); if (!ws[nth]) throw new Error('no word ' + si + ' ' + text); return ws[nth].s; }
const DUR = TIM.duration + 1.25; window.DUR = DUR;
const c01 = x => x < 0 ? 0 : x > 1 ? 1 : x, lerp = (a, b, u) => a + (b - a) * u;
const sm = (a, b, x) => { const u = c01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eo = x => 1 - Math.pow(1 - x, 3);
const back = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const seg = (t, a, b) => c01((t - a) / (b - a));
const win = (t, a, b, fi = .25, fo = .25) => Math.min(seg(t, a, a + fi), 1 - seg(t, b, b + fo));
const R = rng(20261236);
const OPEN = Object.assign({ words: 'you', text: 'captions', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  go: wt(1, 'go') - 0.05, hungry1: wt(1, 'hungry') - 0.05, milk1: wt(1, 'milk') - 0.05,
  beat2: wt(1, 'milk') + 0.4,                                                                     // the second event: your stomach growls and the shelves start emptying into your cart
  stuff: wt(1, 'stuff') - 0.05, cant: wt(1, "can't") - 0.05, eat: wt(1, 'eat') - 0.05,
  turn: S(2) - 0.05, same2: wt(2, 'same') - 0.08, losing: wt(2, 'losing') - 0.08, trade2: wt(2, 'trade') - 0.08,   // the turn: the aisle signs flip into red charts
  why: S(3) - 0.05,
  b4: S(4) - 0.05, study: wt(4, 'study') - 0.08, hungry4: wt(4, 'hungry') - 0.08, took: wt(4, 'took') - 0.08, seventy: wt(4, 'seventy') - 0.08, more4: wt(4, 'more') - 0.08, clips4: wt(4, 'clips') - 0.08,
  b5: S(5) - 0.05, like: wt(5, 'like') - 0.08, clips5: wt(5, 'clips') - 0.08, just5: wt(5, 'just') - 0.08, wanted: wt(5, 'wanted') - 0.08, more5: wt(5, 'more', 1) - 0.08,
  b6: S(6) - 0.05, loss6: wt(6, 'loss') - 0.08, same6: wt(6, 'same') - 0.08, hunger6: wt(6, 'hunger') - 0.08,
  b7: S(7) - 0.05, next7: wt(7, 'next') - 0.08, trade7: wt(7, 'trade') - 0.08, sooner: wt(7, 'sooner') - 0.08, bigger7: wt(7, 'bigger') - 0.08,
  b8: S(8) - 0.05, chicago: wt(8, "chicago's") - 0.08, pros: wt(8, 'pros') - 0.08, losing8: wt(8, 'losing') - 0.08, morning: wt(8, 'morning') - 0.08, riskier: wt(8, 'riskier') - 0.08, afternoon: wt(8, 'afternoon') - 0.08,
  rehook: S(9) - 0.05, bigger9: wt(9, 'bigger') - 0.08, feels: wt(9, 'feels') - 0.08, fastest: wt(9, 'fastest') - 0.08, way: wt(9, 'way') - 0.08, back9: wt(9, 'back') - 0.08,
  b10: S(10) - 0.05, isnt: wt(10, "isn't") - 0.08, same10: wt(10, 'same') - 0.08, odds: wt(10, 'odds') - 0.08, twice: wt(10, 'twice') - 0.08, size: wt(10, 'size') - 0.08,
  b11: S(11) - 0.05, down1: wt(11, 'down') - 0.08, hundred1: wt(11, 'hundred') - 0.08, risk: wt(11, 'risk') - 0.08, two: wt(11, 'two') - 0.08, miss: wt(11, 'miss') - 0.08, down2: wt(11, 'down', 1) - 0.08, three: wt(11, 'three') - 0.08,
  b12: S(12) - 0.05, hungry12: wt(12, 'hungry') - 0.08, grab1: wt(12, 'grab') - 0.08, clips12: wt(12, 'clips') - 0.08, after12: wt(12, 'after') - 0.08, loss12: wt(12, 'loss') - 0.08, grab2: wt(12, 'grab', 1) - 0.08, trades12: wt(12, 'trades') - 0.08,
  b13: S(13) - 0.05, maybe1: wt(13, 'maybe') - 0.1, want: wt(13, 'want') - 0.08, maybe2: wt(13, 'maybe', 1) - 0.1, just13: wt(13, 'just') - 0.08, hungry13: wt(13, 'hungry') - 0.08,
  end: E(13),
};
T.use = T.end + 0.3;
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 90, 620);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.5, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.75, 0, 0, 120, 58, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.5, 0, 0.1, 130, 28, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.6, 0xA98AC0, 0x8A5A44, 1.3, 0.1, 0.45, 140, 14, 0xFFB060, 50),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.8, 0x5A62B0, 0x3A2A40, 1.2, 0.6, 0.8, 136, 36, 0xFFF4D6, 30),
};
// one day at the shop: bright when you walk in hungry, afternoon for the Chicago traders, sunset at the checkout, dusk on the last line
const SKY = [[0, 'DAY'], [T.riskier - 0.3, 'DAY'], [T.afternoon + 0.9, 'GOLDEN'], [T.b11, 'GOLDEN'], [T.b12 + 0.4, 'SUNSET'], [T.b13 + 0.2, 'SUNSET'], [DUR + 6.0, 'DUSK']];
const sky = {};
function skyAt(t) {
  let i = 0; while (i < SKY.length - 2 && t >= SKY[i + 1][0]) i++;
  const a = PRE[SKY[i][1]], b = PRE[SKY[i + 1][1]], u = sm(SKY[i][0], SKY[i + 1][0], t);
  for (const k in a) sky[k] = Array.isArray(a[k]) ? [lerp(a[k][0], b[k][0], u), lerp(a[k][1], b[k][1], u), lerp(a[k][2], b[k][2], u)] : lerp(a[k], b[k], u);
  return sky;
}
const domeG = new THREE.SphereGeometry(1900, 24, 14); domeG.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(domeG.attributes.position.count * 3), 3));
const dome = new THREE.Mesh(domeG, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false })); dome.renderOrder = -10; scene.add(dome);
function paintSky(s) {
  const p = domeG.attributes.position, c = domeG.attributes.color;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 1900; let r, g, b;
    if (y <= 0) { r = s.hor[0]; g = s.hor[1]; b = s.hor[2]; }
    else if (y < 0.25) { const u = y / 0.25; r = lerp(s.hor[0], s.mid[0], u); g = lerp(s.hor[1], s.mid[1], u); b = lerp(s.hor[2], s.mid[2], u); }
    else { const u = Math.min(1, (y - 0.25) / 0.6); r = lerp(s.mid[0], s.top[0], u); g = lerp(s.mid[1], s.top[1], u); b = lerp(s.mid[2], s.top[2], u); }
    c.setXYZ(i, r, g, b);
  }
  c.needsUpdate = true;
}
const starG = new THREE.BufferGeometry(); { const a = []; for (let i = 0; i < 700; i++) { const u = R(), th = R() * Math.PI * 2, y = 0.04 + 0.96 * u, r = Math.sqrt(1 - y * y); a.push(r * Math.cos(th) * 1700, y * 1700, r * Math.sin(th) * 1700); } starG.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); }
const starM = new THREE.PointsMaterial({ color: 0xffffff, size: 2.6, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false, toneMapped: false });
const stars = new THREE.Points(starG, starM); scene.add(stars);
function radial(inner, outer) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
const orbM = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false, depthWrite: false });
const orb = new THREE.Mesh(new THREE.CircleGeometry(1, 28), orbM); scene.add(orb);
const haloM = new THREE.MeshBasicMaterial({ map: radial('rgba(255,255,255,0.55)', 'rgba(255,255,255,0)'), transparent: true, fog: false, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending });
const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), haloM); scene.add(halo);

// ───────────────────────── the shop: shelf rows along x (the milk fridges at the back, x = -16; the tills and the exit at the front, x = +10..15)
// Main aisle z -2.4..2.4 (you walk it at z = YZ). Shelf rows at z = ±3.0 and ±8.6, wall shelves at z = ±13.
const YZ = 0.45, GX0 = -11.5, GX1 = 6.0, GH = 2.0;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xE9DFCB })); floor.receiveShadow = true; scene.add(floor);
const world = new GB();
for (let i = -12; i <= 16; i++) world.box(0.06, 0.02, 30, 0xD9CDB4, i * 1.25, 0.01, 0);                                     // floor tiles
for (let i = -12; i <= 12; i++) world.box(37.5, 0.02, 0.06, 0xD9CDB4, 1.6, 0.01, i * 1.25);
world.box(37.5, 0.03, 30.5, 0xEFE7D6, 1.6, 0.004, 0);
const GOODS = [0xE4572E, 0xF2B134, 0x8FB339, 0x7A4FA0, 0x2FA39A, 0xD94F70, 0xF6EFE2, 0x3B6FB8, 0xF08A3C, 0x5E9E5A];
function gondola(z, L, x0, both = true) {
  world.box(L, GH, 1.0, 0xEDE5D2, x0 + L / 2, GH / 2, z); world.box(L + 0.1, 0.1, 1.1, 0xC9BFA6, x0 + L / 2, GH + 0.05, z);
  world.box(0.12, GH + 0.2, 1.1, 0xD7302E, x0 + 0.06, (GH + 0.2) / 2, z); world.box(0.12, GH + 0.2, 1.1, 0xD7302E, x0 + L - 0.06, (GH + 0.2) / 2, z);   // red end caps
  for (const sd of both ? [-1, 1] : [Math.sign(-z)]) for (let lv = 0; lv < 3; lv++) {
    world.box(L - 0.3, 0.05, 0.3, 0xC9BFA6, x0 + L / 2, 0.32 + lv * 0.6, z + sd * 0.55);
    for (let k = 0; k < (L - 0.6) / 0.42; k++) { const hgt = 0.22 + R() * 0.24; world.box(0.32, hgt, 0.22, GOODS[Math.floor(R() * GOODS.length)], x0 + 0.45 + k * 0.42, 0.35 + lv * 0.6 + hgt / 2, z + sd * 0.56); }
  }
}
for (const sd of [-1, 1]) { gondola(sd * 3.0, GX1 - GX0, GX0); gondola(sd * 8.6, GX1 - GX0, GX0); gondola(sd * 13.0, 24, -14.5, false); }
// the back: a wall of milk fridges, glass fronts, cartons inside
world.box(0.5, 4.6, 27, 0xE4DCCB, -16.6, 2.3, 0); world.box(0.6, 0.5, 27.2, 0x2F6FB8, -16.5, 4.35, 0);
for (let k = -12; k <= 12; k += 2) { world.box(1.0, 2.5, 1.9, 0xF4F7FA, -15.7, 1.25, k); world.box(0.06, 2.1, 1.7, 0x9FD6EE, -15.18, 1.3, k);
  for (let lv = 0; lv < 3; lv++) for (let j = -2; j <= 2; j++) { world.box(0.18, 0.3, 0.18, 0xFFFFFF, -15.35, 0.55 + lv * 0.62, k + j * 0.32); world.box(0.19, 0.06, 0.19, 0x2F6FB8, -15.35, 0.73 + lv * 0.62, k + j * 0.32); } }
// the front: three tills, the exit gate
const TILLS = [[-4.1, -5.4], [YZ, -0.85], [5.9, 4.6]];                                                   // [lane z, counter z]
for (const [lz, cz] of TILLS) {
  world.box(3.2, 0.95, 1.0, 0xF4F1EA, 11.1, 0.475, cz); world.box(3.24, 0.3, 1.04, 0x2F6FB8, 11.1, 0.2, cz);
  world.box(2.2, 0.06, 0.7, 0x2C2F35, 10.7, 0.98, cz); world.box(0.5, 0.42, 0.5, 0x3A3F48, 12.3, 1.17, cz); world.box(0.06, 0.3, 0.4, 0x8FDCFF, 12.03, 1.2, cz);
  world.cyl(0.07, 0.09, 2.2, 6, 0x8A8F96, 12.7, 1.1, cz);
}
scene.add(world.mesh());

// signs drawn on canvas: the aisle signs (flip to red charts at the turn), the milk sign, the exit sign (flips to "fastest way back")
function canvasSign(w, h, px = 128) { const cv = document.createElement('canvas'); cv.width = w * px; cv.height = h * px; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return { cv, g: cv.getContext('2d'), tx, st: null }; }
function drawWord(s, word, bg, fg, sub) {
  const { cv, g } = s; g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.height); g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 10; g.strokeRect(5, 5, cv.width - 10, cv.height - 10);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = cv.height * (sub ? 0.46 : 0.6); g.font = `800 ${fs}px Figtree`; const mw = g.measureText(word).width; if (mw > cv.width * 0.88) { fs *= cv.width * 0.88 / mw; g.font = `800 ${fs}px Figtree`; }
  g.fillText(word, cv.width / 2, cv.height * (sub ? 0.4 : 0.53)); if (sub) { g.font = `700 ${cv.height * 0.2}px Figtree`; g.fillText(sub, cv.width / 2, cv.height * 0.78); }
  s.tx.needsUpdate = true;
}
function drawChart(s, seed) {
  const { cv, g } = s, r = rng(seed); g.fillStyle = '#121624'; g.fillRect(0, 0, cv.width, cv.height); g.strokeStyle = '#3A4156'; g.lineWidth = 12; g.strokeRect(6, 6, cv.width - 12, cv.height - 12);
  g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 3; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(20, i * cv.height / 4); g.lineTo(cv.width - 20, i * cv.height / 4); g.stroke(); }
  let v = 0.25; const n = 11, bw = (cv.width - 80) / n;
  for (let i = 0; i < n; i++) { const up = i === 3 || i === 7 ? 1 : 0, d = (0.04 + r() * 0.06) * (up ? -0.7 : 1), v1 = Math.min(0.85, v + d); const y0 = cv.height * (0.12 + v * 0.8), y1 = cv.height * (0.12 + v1 * 0.8);
    g.fillStyle = up ? '#2FD27F' : '#FF5A4E'; g.fillRect(40 + i * bw + bw * 0.2, Math.min(y0, y1), bw * 0.6, Math.max(8, Math.abs(y1 - y0))); g.fillRect(40 + i * bw + bw * 0.47, Math.min(y0, y1) - 14, bw * 0.06, Math.abs(y1 - y0) + 28); v = v1; }
  s.tx.needsUpdate = true;
}
const SIGNS = [];
for (const [x, word] of [[3.4, 'SNACKS'], [-2.6, 'HOME'], [-8.6, 'DAIRY']]) {
  const s = canvasSign(3.2, 1.0), mat = new THREE.MeshBasicMaterial({ map: s.tx, toneMapped: false }), side = new THREE.MeshLambertMaterial({ color: 0x3A4156 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.0, 3.2), [mat, mat, side, side, side, side]); m.position.set(x, 4.6, 0); scene.add(m);
  const rods = new GB(); for (const z of [-1.2, 1.2]) rods.cyl(0.03, 0.03, 1.4, 4, 0x8A8F96, x, 5.8, z); scene.add(rods.mesh());
  SIGNS.push({ s, m, word, x, seed: Math.floor(x * 100 + 999) });
}
const milkSign = canvasSign(5, 1.2), milkM = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.2), new THREE.MeshBasicMaterial({ map: milkSign.tx, toneMapped: false })); milkM.rotation.y = Math.PI / 2; milkM.position.set(-16.2, 3.6, 0); scene.add(milkM);
const exitSign = canvasSign(4.0, 1.0), exitM = new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.0, 0.08), [...Array(4).fill(new THREE.MeshLambertMaterial({ color: 0x3A4156 })), new THREE.MeshBasicMaterial({ map: exitSign.tx, toneMapped: false }), new THREE.MeshBasicMaterial({ map: exitSign.tx, toneMapped: false })]);
const exitG = new THREE.Group(); exitM.position.set(7.2, 3.75, YZ); exitG.add(exitM); scene.add(exitG);   // a blade sign over the way to the tills (read from the side, edge-on from the front); it drops in at the rehook
{ const rods = new GB(); for (const x of [5.7, 8.7]) rods.cyl(0.03, 0.03, 2.4, 4, 0x8A8F96, x, 5.45, YZ); exitG.add(rods.mesh()); }

// ───────────────────────── people
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
function cartMesh(rr, full) {
  const b = new GB(), fr = 0xB9C0CA;
  b.box(0.96, 0.05, 0.62, fr, 0, 0.62, 0); for (const z of [-0.3, 0.3]) b.box(0.96, 0.4, 0.04, fr, 0, 0.82, z); for (const x of [-0.47, 0.47]) b.box(0.04, 0.4, 0.62, fr, x, 0.82, 0);
  b.box(0.9, 0.04, 0.56, 0x8A8F96, 0, 0.3, 0);
  for (const x of [-0.42, 0.42]) for (const z of [-0.27, 0.27]) { b.box(0.05, 0.5, 0.05, 0x8A8F96, x, 0.36, z); b.cyl(0.08, 0.08, 0.07, 6, 0x2A2E36, x, 0.08, z, Math.PI / 2, 0, 0); }
  b.box(0.06, 0.06, 0.7, 0xD94F3A, -0.6, 1.12, 0); for (const z of [-0.3, 0.3]) b.box(0.16, 0.06, 0.05, 0x8A8F96, -0.53, 1.1, z);
  if (full) { const n = 2 + Math.floor(rr() * 3); for (let i = 0; i < n; i++) { const hgt = 0.2 + rr() * 0.24; b.box(0.2 + rr() * 0.1, hgt, 0.2 + rr() * 0.1, GOODS[Math.floor(rr() * GOODS.length)], -0.3 + i * 0.22, 0.86 + hgt / 2, (rr() - 0.5) * 0.3); } }
  return b.mesh();
}
function figure(o, sleeve, skin) {   // a person with one arm that can reach out (+z side of the body)
  const g = new THREE.Group(), body = person(o), arm = hand(sleeve, skin); arm.position.set(0.05, 1.12, 0.27); arm.rotation.x = Math.PI; arm.scale.set(1.4, 1.15, 1.4); g.add(body, arm); scene.add(g); return { g, body, arm };
}
// shoppers: each walks one aisle back and forth with a cart
const NPC = [];
const npcDef = [[5.8, 0.5, 5.5, 0.5, 'x', 7.0], [10.6, 1.0, 5.5, 0.7, 'x'], [-1.45, -0.8, 4.4, 0.7, 'x'], [1.55, -10.5, -4.5, 0.95, 'x'], [-1.55, -11, -5.6, 0.8, 'x'], [5.8, -9.5, -1.0, 1.1, 'x'], [-5.9, -9, 4.4, 0.85, 'x'], [10.8, -10, 4.5, 0.9, 'x'], [-10.9, -7, 5.0, 1.0, 'x'],
  [6.8, 4.6, 11.5, 0.9, 'z'], [6.6, -11.5, -4.8, 0.8, 'z'], [-10.6, -11.5, -4.2, 0.0, 'x']];
for (const [c, a, b, v, ax, ph0] of npcDef) {
  const f = figure({ robe: TOPS[Math.floor(R() * TOPS.length)], skin: SKIN[Math.floor(R() * SKIN.length)], short: HAIR[Math.floor(R() * HAIR.length)], s: 0.93 + R() * 0.12 }, 0x2B2F3A, SKIN[2]);
  const cart = cartMesh(R, true); cart.position.x = 1.02; f.g.add(cart);
  const rph = R() * 40; NPC.push({ ...f, c, a, b, v, ax, ph: ph0 ?? rph });
}
// two shoppers browsing the end caps at the front of the aisles (they make the cover a busy shop)
const BROWSE = [];
for (const [x, z, ry] of [[6.95, -3.0, Math.PI], [7.1, 4.3, Math.PI]]) { const f = figure({ robe: TOPS[Math.floor(R() * TOPS.length)], skin: SKIN[Math.floor(R() * SKIN.length)], short: HAIR[Math.floor(R() * HAIR.length)] }, 0x2B2F3A, SKIN[2]); f.g.position.set(x, 0, z); f.g.rotation.y = ry; BROWSE.push({ ...f, ph: R() * 6 }); }
// queueing at the other two tills, and the cashiers
const QUE = [];
for (const [lz, cz] of [TILLS[0], TILLS[2]]) for (let k = 0; k < 2; k++) { const f = figure({ robe: TOPS[Math.floor(R() * TOPS.length)], skin: SKIN[Math.floor(R() * SKIN.length)], short: HAIR[Math.floor(R() * HAIR.length)] }, 0x2B2F3A, SKIN[1]); const cart = cartMesh(R, true); cart.position.x = 1.02; f.g.add(cart); f.g.position.set(9.4 - k * 1.6, 0, lz); QUE.push({ ...f, x0: 9.4 - k * 1.6, ph: R() * 6 }); }
for (const [lz, cz] of TILLS) { const m = person({ robe: 0x2FA39A, skin: SKIN[Math.floor(R() * 5)], short: HAIR[Math.floor(R() * 6)], apron: true }); m.position.set(11.4, 0, cz - 0.95); m.rotation.y = -Math.PI / 2; scene.add(m); }
// the sample table (the binder-clip study): two shoppers, one hungry, one who just ate
const TBX = -2.6, TBZ = -1.15;
{ const b = new GB(); b.box(1.9, 0.08, 0.8, 0xFBF6EC, TBX, 0.92, TBZ); b.box(1.86, 0.84, 0.76, 0xC8423A, TBX, 0.46, TBZ); b.box(1.9, 0.12, 0.82, 0xFBF6EC, TBX, 0.84, TBZ);
  b.cyl(0.26, 0.2, 0.14, 10, 0xE9E1CE, TBX, 1.03, TBZ + 0.08); for (let i = 0; i < 9; i++) b.box(0.08, 0.05, 0.06, 0x23262E, TBX - 0.12 + (i % 3) * 0.1, 1.11 + Math.floor(i / 3) * 0.03, TBZ + 0.02 + (i % 2) * 0.1);
  scene.add(b.mesh()); }
const tbSign = canvasSign(1.8, 0.6), tbM = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.6), new THREE.MeshBasicMaterial({ map: tbSign.tx, toneMapped: false })); tbM.position.set(TBX, 0.5, TBZ + 0.42); scene.add(tbM);
const HUN = figure({ robe: 0x3B6FB8, skin: SKIN[1], short: HAIR[0] }, 0x3B6FB8, SKIN[1]); HUN.g.position.set(TBX - 0.55, 0, TBZ - 0.75); HUN.g.rotation.y = -Math.PI / 2;
const ATE = figure({ robe: 0x4C9A62, skin: SKIN[4], short: HAIR[3] }, 0x4C9A62, SKIN[4]); ATE.g.position.set(TBX + 0.55, 0, TBZ - 0.75); ATE.g.rotation.y = -Math.PI / 2;
const CLIPG = (() => { const b = new GB(); b.box(0.16, 0.09, 0.12, 0x23262E, 0, 0, 0); b.box(0.02, 0.1, 0.1, 0xC9CED6, -0.05, 0.08, 0, 0, 0, 0.3); b.box(0.02, 0.1, 0.1, 0xC9CED6, 0.05, 0.08, 0, 0, 0, -0.3); return b.geo(); })();
const CLIPM = new THREE.MeshLambertMaterial({ vertexColors: true });
const pileH = [], pileA = [];
for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(CLIPG, CLIPM); m.position.set(TBX - 0.55 + (i % 2) * 0.2 - 0.1, 1.01 + Math.floor(i / 2) * 0.12, TBZ - 0.18 + (i % 2) * 0.05); scene.add(m); pileH.push(m); }
for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(CLIPG, CLIPM); m.position.set(TBX + 0.55 + (i % 2) * 0.2 - 0.1, 1.01, TBZ - 0.18); scene.add(m); pileA.push(m); }
const CLIP_T = { h: [T.took + 0.05, T.seventy + 0.15, T.seventy + 0.45, T.more4 + 0.05], a: [T.seventy + 0.05, T.more4 - 0.15] };

// you: an amber shopper with a cart that fills up (and, at "bigger", doubles)
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const you = figure({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }, 0xF7A600, SKIN[3]); you.body.material = YOU_MAT; you.arm.material = YOU_MAT;
const yourCart = new THREE.Group(); yourCart.add(cartMesh(R, false)); you.g.add(yourCart); yourCart.position.x = 1.02;
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false })); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 15, 1.3); scene.add(youLight);
function youAt(t) {   // [x, z, facing (radians, 0 = +x)]
  let x, f = Math.PI;
  if (t < T.turn) x = lerp(5.9, 4.7, seg(t, -0.5, T.turn));
  else if (t < T.b6) x = lerp(4.7, 2.6, eio(seg(t, T.turn, T.b6)));
  else if (t < T.rehook + 0.1) x = lerp(2.6, 2.3, seg(t, T.b6, T.rehook + 0.1));
  else { x = lerp(2.3, 8.0, eio(seg(t, T.rehook + 0.55, T.fastest + 0.9))) + 0.5 * seg(t, T.b10, DUR); f = lerp(Math.PI, 0, eio(seg(t, T.rehook + 0.1, T.rehook + 0.6))); }
  return [x, YZ, f];
}
const cartScale = t => 1 + 0.95 * back(seg(t, T.bigger7 - 0.05, T.bigger7 + 0.4));
// things that fly into your cart: what you grab hungry (lamp, ball, cushion, plant, toaster, a pan, binder clips) and, at the end, clips and trades
const IT = {
  lamp: (() => { const b = new GB(); b.cyl(0.1, 0.12, 0.04, 8, 0x5A5F66, 0, 0.02, 0); b.cyl(0.02, 0.02, 0.42, 5, 0x5A5F66, 0, 0.23, 0); b.cone(0.2, 0.22, 8, 0xF2C14E, 0, 0.5, 0); return b.geo(); })(),
  ball: (() => { const b = new GB(); b.ball(0.17, 1, 0xE4572E, 0, 0.17, 0); b.box(0.36, 0.05, 0.05, 0xFBF6EC, 0, 0.17, 0); return b.geo(); })(),
  cushion: (() => { const b = new GB(); b.ball(0.24, 1, 0x7A4FA0, 0, 0.1, 0, 1.15, 0.42, 1); return b.geo(); })(),
  plant: (() => { const b = new GB(); b.cyl(0.11, 0.08, 0.17, 8, 0xC98556, 0, 0.085, 0); b.ball(0.16, 1, 0x4C9A62, 0, 0.27, 0); b.ball(0.1, 1, 0x3F8F57, 0.07, 0.38, 0.03); return b.geo(); })(),
  toaster: (() => { const b = new GB(); b.box(0.32, 0.22, 0.2, 0xC9CED6, 0, 0.11, 0); b.box(0.24, 0.02, 0.04, 0x2A2E36, 0, 0.22, -0.04); b.box(0.24, 0.02, 0.04, 0x2A2E36, 0, 0.22, 0.04); return b.geo(); })(),
  pan: (() => { const b = new GB(); b.cyl(0.18, 0.16, 0.05, 10, 0x2A2E36, 0, 0.03, 0); b.box(0.3, 0.03, 0.05, 0x2A2E36, 0.3, 0.05, 0); return b.geo(); })(),
  clips: (() => { const b = new GB(); b.box(0.24, 0.13, 0.18, 0x23262E, 0, 0.065, 0); b.box(0.2, 0.02, 0.12, 0xC9CED6, 0, 0.14, 0); return b.geo(); })(),
  red: (() => { const b = new GB(); b.box(0.3, 0.02, 0.2, 0xFF5A4E, 0, 0.01, 0); b.box(0.2, 0.025, 0.04, 0xFFFFFF, 0, 0.012, 0.04); return b.geo(); })(),
  green: (() => { const b = new GB(); b.box(0.3, 0.02, 0.2, 0x2FD27F, 0, 0.01, 0); b.box(0.2, 0.025, 0.04, 0xFFFFFF, 0, 0.012, 0.04); return b.geo(); })(),
};
const ITM = new THREE.MeshLambertMaterial({ vertexColors: true }), ITB = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
const FLY = [];
const flyItem = (kind, t0, from, slot, dur = 0.55, spin = 1) => { const m = new THREE.Mesh(IT[kind], kind === 'red' || kind === 'green' ? ITB : ITM); m.castShadow = true; scene.add(m); FLY.push({ kind, t0, t1: t0 + dur, from, slot, m, spin }); };
// the hungry grab (beat 2): seven things off the shelves on both sides, one after another
[['lamp', [4.6, 1.5, -2.45], [0.1, 0.86, -0.12]], ['ball', [3.9, 1.1, 2.45], [-0.25, 0.86, 0.12]], ['cushion', [5.2, 1.7, 2.45], [0.2, 0.9, 0.12]], ['plant', [4.2, 0.9, -2.45], [-0.3, 0.86, -0.15]],
 ['toaster', [3.6, 1.6, 2.45], [0.0, 1.06, 0.0]], ['pan', [4.9, 0.8, -2.45], [0.25, 1.1, -0.1]], ['clips', [3.3, 1.3, -2.45], [-0.2, 1.12, 0.1]]].forEach(([k, from, slot], i) => flyItem(k, T.beat2 + 0.05 + i * 0.27, from, slot));
// the end: clips off the rack by the till, then trades off the charts
for (let i = 0; i < 3; i++) flyItem('clips', T.grab1 - 0.45 + i * 0.2, [TBX - 0.1 + i * 0.1, 1.15, TBZ + 0.08], [-0.25 + i * 0.25, 1.32, -0.15 + i * 0.12], 0.8);   // from the sample table's bowl, right across the shop
for (let i = 0; i < 5; i++) flyItem(i % 2 ? 'green' : 'red', T.grab2 - 0.1 + i * 0.16, [4.0 - i * 1.1, 4.6, (i % 2 ? 1 : -1) * 0.8], [-0.3 + i * 0.15, 1.45 + i * 0.04, (i % 2 ? 0.1 : -0.1)], 0.7, 2);
const GRABS = FLY.filter(f => f.kind !== 'red' && f.kind !== 'green').map(f => f.t0);
const _wv = new THREE.Vector3();

// ───────────────────────── camera path (spherical keys around a target; `dn` = degrees below the middle of the frame where the target sits)
const youTg = (dx = 0, dy = 0, dz = 0) => t => { const p = youAt(t); return [p[0] + dx, dy, p[1] + dz]; };
const CAM = [
  { t: 0, tg: [4.8, 1.0, 2.2], d: 18.5, az: 158, el: 50, dn: 3 },                                                   // frame 0: the whole aisle from behind you, the milk at the far end
  { t: T.beat2 - 0.1, tg: [4.6, 1.0, 1.6], d: 16, az: 154, el: 48, dn: 3, mv: 1 },                              // a slow push in
  { t: T.stuff + 0.05, tg: youTg(-0.9, 1.1, 0), d: 9.8, az: 40, el: 28, dn: 0, mv: 3 },                       // "stuff": over your shoulder into the cart as it fills
  { t: T.eat + 0.3, tg: youTg(-0.9, 1.1, 0), d: 9.2, az: 48, el: 27, dn: 0 },
  { t: T.same2 + 0.05, tg: [4.2, 2.6, YZ], d: 12.5, az: 90, el: -1, dn: 1.5, mv: 3 },                               // the turn: the aisle signs ahead
  { t: T.trade2 + 0.2, tg: [3.8, 2.6, YZ], d: 12.2, az: 91, el: -1, dn: 1.5 },
  { t: T.why + 0.55, tg: [TBX, 1.2, TBZ], d: 12.5, az: 42, el: 33, dn: -2.5, mv: 1 },                           // "here's why": over to the sample table
  { t: T.hungry4 + 0.1, tg: [TBX, 1.25, TBZ], d: 8.6, az: 28, el: 24, dn: -4, mv: 3 },                           // the study: two shoppers and a bowl of clips
  { t: T.clips4, tg: [TBX - 0.1, 1.25, TBZ], d: 8.0, az: 22, el: 23, dn: -4 },
  { t: T.like + 0.05, tg: [TBX + 0.1, 1.3, TBZ], d: 7.4, az: 8, el: 22, dn: -4.5, mv: 3 },
  { t: T.more5, tg: [TBX - 0.2, 1.3, TBZ], d: 7.0, az: 2, el: 22, dn: -4.5 },
  { t: T.loss6 + 0.05, tg: youTg(0, 1.5, 0), d: 7.6, az: 128, el: 15, dn: 0, mv: 3 },                            // a loss leaves the same hunger: close on you
  { t: T.hunger6 + 0.3, tg: youTg(0, 1.5, 0), d: 6.8, az: 124, el: 15, dn: 0 },
  { t: T.trade7 + 0.2, tg: youTg(-0.8, 1.2, 0), d: 12.5, az: 118, el: 26, dn: -3.5, mv: 1 },                     // your next trade: sooner, bigger (the cart doubles)
  { t: T.bigger7 + 0.6, tg: youTg(-0.9, 1.4, 0), d: 13.5, az: 116, el: 26, dn: -3.5 },
  { t: T.pros + 0.4, tg: [-1.5, 0, 0.5], d: 41, az: 98, el: 56, dn: -6.5, mv: 1 },                               // Chicago's pros: high over the shop as the afternoon comes
  { t: T.afternoon + 0.6, tg: [-1.5, 0, 0.5], d: 39, az: 104, el: 53, dn: -6.5 },
  { t: T.bigger9 + 0.2, tg: youTg(2.2, 1.8, 0), d: 14.5, az: -24, el: 40, dn: 1, mv: 3 },                        // rehook: behind you as you race the giant cart to the exit
  { t: T.fastest + 0.2, tg: youTg(2.0, 1.8, 0), d: 14, az: -27, el: 40, dn: 1 },
  { t: T.back9 + 0.4, tg: youTg(1.6, 1.8, 0), d: 14, az: -29, el: 40, dn: 1 },
  { t: T.isnt + 0.15, tg: [9.0, 1.5, YZ], d: 15.5, az: -20, el: 36, dn: -5, mv: 3 },                             // it isn't: at the till, numbers below
  { t: T.b11 + 0.6, tg: [9.0, 1.4, YZ], d: 16.5, az: -15, el: 38, dn: -5, mv: 1 },
  { t: T.three + 0.6, tg: [9.0, 1.4, YZ], d: 17, az: -11, el: 39, dn: -5 },
  { t: T.hungry12 + 0.15, tg: youTg(1.4, 1.5, 0), d: 11.5, az: 200, el: 28, dn: 0, mv: 3 },                        // hungry, you grab clips
  { t: T.after12 + 0.2, tg: youTg(1.2, 1.8, 0), d: 12.2, az: 210, el: 29, dn: 0, mv: 1 },                         // after a loss, you grab trades
  { t: T.trades12 + 0.6, tg: youTg(1.0, 1.8, 0), d: 12.6, az: 214, el: 30, dn: 0 },
  { t: T.maybe1 + 1.0, tg: [-3.0, 0.5, YZ], d: 33, az: 84, el: 40, dn: 1.5, mv: 1 },                               // the last line: up over the shop at dusk, the milk still at the back
  { t: DUR + 0.4, tg: [-4.0, 0.5, YZ], d: 37, az: 82, el: 44, dn: 1.5 },
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const d = lerp(a.d, b.d, u), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.012 * d, Math.sin(t * 1.3 + 1) * 0.008 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 1.2), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, labels, boards, the last card)
const milkSvg = '<svg viewBox="0 0 24 34" width="34" height="48"><path d="M5 9 L12 2 L19 9 L19 32 L5 32 Z" fill="#FFFFFF" stroke="#2F6FB8" stroke-width="2"/><path d="M5 9 L19 9 L19 15 L5 15 Z" fill="#2F6FB8"/></svg>';
const clipSvg = '<svg viewBox="0 0 30 26" width="56" height="49"><rect x="3" y="10" width="24" height="14" rx="3" fill="#E9EDF3"/><path d="M9 11 L6 2 M21 11 L24 2 M6 2 L24 2" stroke="#FFC84A" stroke-width="2.6" fill="none"/></svg>';
const dieSvg = '<svg viewBox="0 0 40 40" width="66" height="66"><rect x="3" y="3" width="34" height="34" rx="8" fill="#FFFDF5"/><circle cx="12" cy="12" r="3.6" fill="#12131C"/><circle cx="20" cy="20" r="3.6" fill="#12131C"/><circle cx="28" cy="28" r="3.6" fill="#12131C"/></svg>';
document.head.insertAdjacentHTML('beforeend', `<style>
.bub{display:flex;align-items:center;gap:12px;font:800 34px/1 'Figtree',sans-serif;color:#12131C;background:#FFFDF5;padding:10px 22px 10px 14px;border-radius:26px;box-shadow:0 8px 22px rgba(5,7,20,.4);}
.bub:after{content:'';position:absolute;left:44px;bottom:-16px;width:16px;height:16px;border-radius:50%;background:#FFFDF5;}
.bub .lo{display:none;font:800 44px/1 'JBM',monospace;letter-spacing:-1px;color:#E8392C;padding:6px 4px;}
.bub.loss svg,.bub.loss .mk{display:none;} .bub.loss .lo{display:block;}
.tag.gr{color:#06261A;background:#3BE08E;border-color:#3BE08E;}
.tag.red{color:#fff;background:#E8392C;border-color:#E8392C;}
.grr{font:900 40px/1 'Fraunces',serif;letter-spacing:.02em;color:#12131C;background:#FFE27A;padding:10px 20px 8px;border-radius:18px;box-shadow:0 8px 22px rgba(5,7,20,.4);}
.cb{width:920px;box-sizing:border-box;padding:24px 34px 22px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.cb .t{font:700 22px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#FFD27A;}
.cb .rw{display:flex;align-items:center;height:78px;margin-top:10px;}
.cb .rw .k{width:200px;text-align:left;font:700 30px/1.05 'Figtree',sans-serif;color:#fff;}
.cb .rw .ic{flex:1;display:flex;align-items:center;gap:10px;}
.cb .rw .ic svg{opacity:0;}
.cb .rw .ic svg.on{opacity:1;}
.cb .rw .ic svg.part{opacity:1;clip-path:inset(0 70% 0 0);}
.cb .rw b{width:140px;text-align:right;font:800 58px/1 'JBM',monospace;letter-spacing:-2px;color:#FFC84A;}
.cb .rw.a b{color:#C9D8FF;}
.cb .pc{display:inline-block;margin-top:14px;font:800 52px/1 'JBM',monospace;letter-spacing:-1px;color:#1C1300;background:#F7A600;padding:10px 24px 8px;border-radius:16px;}
.cb .lk{margin-top:16px;font:700 30px/1.2 'Figtree',sans-serif;color:#fff;}
.cb .lk em{font-style:normal;color:#FFC84A;}
.cb .src{margin-top:14px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);}
.tl{width:900px;box-sizing:border-box;padding:24px 30px 26px;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.tl .t{text-align:center;font:700 22px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#FFD27A;}
.tl .tr{position:relative;height:200px;margin-top:12px;}
.tl .ax{position:absolute;left:10px;right:10px;bottom:34px;height:4px;background:rgba(255,255,255,.35);border-radius:2px;}
.tl .bk{position:absolute;bottom:38px;width:70px;border-radius:10px 10px 4px 4px;background:#9FB6E8;}
.tl .bk.r{background:#FF5A4E;}
.tl .bk.n{background:#F7A600;box-shadow:0 0 24px rgba(247,166,0,.7);}
.tl .bk span{position:absolute;left:50%;top:-34px;transform:translateX(-50%);font:800 24px/1 'JBM',monospace;color:#fff;white-space:nowrap;}
.tl .bk.r span{color:#FF8A7E;}
.tl .lb{position:absolute;bottom:0;font:700 19px/1 'Inter',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.6);transform:translateX(-50%);}
.tl .gap{position:absolute;bottom:35px;height:6px;border-radius:3px;background:#FFC84A;}
.tl .gl{position:absolute;bottom:-2px;transform:translateX(-50%);font:800 24px/1 'Inter',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#FFC84A;white-space:nowrap;}
.tl .bk.n span{color:#FFC84A;font-size:30px;top:-40px;}
.ch{width:900px;box-sizing:border-box;padding:24px 34px 22px;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.ch .t{text-align:center;font:700 22px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#FFD27A;}
.ch .rw{display:flex;align-items:center;height:92px;margin-top:8px;}
.ch .rw .k{width:250px;font:700 32px/1 'Figtree',sans-serif;color:#fff;}
.ch .rw .k i{font-style:normal;margin-right:12px;}
.ch .rw .v{flex:1;font:800 34px/1 'Figtree',sans-serif;}
.ch .rw.m .v{color:#FF8A7E;}
.ch .rw.p .v{color:#FFC84A;}
.ch .bar{display:inline-block;height:30px;vertical-align:middle;margin-left:16px;border-radius:8px;background:#F7A600;}
.ch .bar0{display:inline-block;height:30px;vertical-align:middle;margin-left:16px;border-radius:8px;background:rgba(255,255,255,.25);width:120px;}
.ch .src{margin-top:12px;text-align:center;font:500 19px/1 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);}
.od{width:900px;box-sizing:border-box;padding:24px 34px 24px;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.od .t{text-align:center;font:700 22px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#FFD27A;}
.od .hd{display:flex;margin-top:16px;font:700 22px/1 'Inter',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.65);}
.od .hd span{flex:1;text-align:center;} .od .hd span:first-child{flex:0 0 150px;}
.od .rw{display:flex;align-items:center;height:96px;margin-top:6px;}
.od .rw .k{flex:0 0 150px;font:700 30px/1 'Figtree',sans-serif;color:#fff;}
.od .rw .c{flex:1;display:flex;align-items:center;justify-content:center;gap:14px;}
.od .rw .eq{font:800 40px/1 'Figtree',sans-serif;color:#3BE08E;}
.od .sz{height:40px;border-radius:10px;background:#9FB6E8;}
.od .sz.n{background:#F7A600;box-shadow:0 0 20px rgba(247,166,0,.6);}
.od .x2{font:800 46px/1 'JBM',monospace;color:#FFC84A;}
.lg{width:900px;box-sizing:border-box;padding:24px 34px 26px;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.lg .t{text-align:center;font:700 22px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#FFD27A;}
.lg .rw{display:flex;align-items:center;height:84px;margin-top:6px;}
.lg .rw .k{flex:0 0 330px;font:700 32px/1 'Figtree',sans-serif;color:#fff;}
.lg .rw .bt{position:relative;flex:1;height:44px;}
.lg .rw .bt i{position:absolute;left:0;top:0;height:44px;border-radius:10px;}
.lg .rw b{flex:0 0 150px;text-align:right;font:800 50px/1 'JBM',monospace;letter-spacing:-2px;}
.lg .rw.r b{color:#FF8A7E;} .lg .rw.r i{background:#FF5A4E;}
.lg .rw.a b{color:#FFC84A;} .lg .rw.a i{background:#F7A600;}
.lg .rw.big b{font-size:64px;color:#FF5A4E;}
.lg .f{margin-top:14px;text-align:center;font:800 34px/1 'Figtree',sans-serif;color:#FF8A7E;}
.lg .src{margin-top:12px;text-align:center;font:500 19px/1 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);}
</style>`);
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
const YMIN = SH ? 700 : 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));
const chunks = [];
{
  let clause = []; let si = 0;
  const flush = () => { const n = clause.length; if (!n) return; const k = Math.ceil(n / 3); let i = 0; for (let c = 0; c < k; c++) { const size = Math.ceil((n - i) / (k - c)); chunks.push({ ws: clause.slice(i, i + size) }); i += size; } clause = []; };
  for (const w of TIM.words) { if (w.si !== si) { flush(); si = w.si; } clause.push(w); if (/[.,?!:]$/.test(w.t)) flush(); }
  flush();
  chunks.forEach(c => { c.s = c.ws[0].s - 0.07; c.e = c.ws[c.ws.length - 1].e; });
  chunks[0].s = -1;
  chunks.forEach((c, i) => { const nx = chunks[i + 1]; c.hide = nx ? Math.min(nx.s, c.e + 0.5) : c.e + 0.8; });
}
const capEl = document.getElementById('cap'); let capIdx = -2; if (SH) capEl.style.top = (300 + SH) + 'px';
function updateCaption(t) {
  let idx = -1; for (let i = 0; i < chunks.length; i++) if (t >= chunks[i].s && t < chunks[i].hide) { idx = i; break; }
  if (idx !== capIdx) { capIdx = idx; capEl.innerHTML = idx < 0 ? '' : chunks[idx].ws.map(w => `<span class="w${w.kw ? ' kw' : ''}">${w.t.replace(/&/g, '&amp;')}</span>`).join(''); }
  if (idx < 0) return;
  const c = chunks[idx], spans = capEl.children, cover = idx === 0 && t < c.ws[0].s - 0.05;
  c.ws.forEach((w, i) => { const nx = c.ws[i + 1]; const st = cover ? 'cur' : t < w.s - 0.05 ? 'fut' : (nx && t >= nx.s - 0.05) ? 'said' : 'cur'; const cl = 'w' + (w.kw ? ' kw' : '') + (st === 'cur' ? '' : ' ' + st); if (spans[i].className !== cl) spans[i].className = cl; });
}
const mark = l => l.replace(/\*([^*]+)\*/g, '<em>$1</em>');
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const youTag = mk('tag am', 'you'), bub = mk('bub', milkSvg + '<span class="mk">milk</span><span class="lo">−$100</span>'), grr = mk('grr', 'grrr…'), noMilk = mk('tag red', 'milk? ✗');
const chipB = mk('chip', 'a loss · the same hunger'), chipC = mk('chip am', 'feels like the fastest way back');
const cbEl = mk('cb', `<div class="t">free binder clips · how many do you take?</div>` +
  `<div class="rw h"><span class="k">hungry</span><span class="ic">${clipSvg.repeat(4)}</span><b>3.9</b></div>` +
  `<div class="rw a"><span class="k">just ate</span><span class="ic">${clipSvg.repeat(3)}</span><b>2.3</b></div>` +
  `<div class="pc">+70%</div><div class="lk">liked them: <em>about the same</em></div><div class="src">students, 4 hours without food · Xu, Schwarz &amp; Wyer, PNAS 2015</div>`);
const cbH = [...cbEl.querySelectorAll('.rw.h svg')], cbA = [...cbEl.querySelectorAll('.rw.a svg')], cbHv = cbEl.querySelector('.rw.h b'), cbAv = cbEl.querySelector('.rw.a b'), cbPc = cbEl.querySelector('.pc'), cbLk = cbEl.querySelector('.lk'), cbSrc = cbEl.querySelector('.src');
const tlEl = mk('tl', `<div class="t">your trades</div><div class="tr"><div class="ax"></div>` +
  `<div class="bk" style="left:30px;height:60px"></div><div class="bk" style="left:170px;height:60px"></div><div class="bk" style="left:310px;height:60px"></div>` +
  `<div class="bk r" style="left:450px;height:60px"><span>−$100</span></div><div class="bk n" style="left:730px;height:60px"><span></span></div>` +
  `<div class="gap"></div><div class="gl"></div></div>`);
const tlN = tlEl.querySelector('.bk.n'), tlGap = tlEl.querySelector('.gap'), tlGl = tlEl.querySelector('.gl'), tlBk = [...tlEl.querySelectorAll('.bk')];
const chEl = mk('ch', `<div class="t">Chicago futures traders</div>` +
  `<div class="rw m"><span class="k"><i>☀</i>morning</span><span class="v">lost money ▼</span></div>` +
  `<div class="rw p"><span class="k"><i>◐</i>afternoon</span><span class="v">more risk ▲<span class="bar0"></span><span class="bar"></span></span></div>` +
  `<div class="src">Coval &amp; Shumway, Journal of Finance 2005</div>`);
const chM = chEl.querySelector('.rw.m'), chP = chEl.querySelector('.rw.p'), chBar = chEl.querySelector('.bar'), chSrc = chEl.querySelector('.src');
const odEl = mk('od', `<div class="t">your next trade</div><div class="hd"><span></span><span>after a win</span><span>after a loss</span></div>` +
  `<div class="rw o"><span class="k">odds</span><span class="c">${dieSvg}</span><span class="eq">=</span><span class="c">${dieSvg}</span></div>` +
  `<div class="rw s"><span class="k">size</span><span class="c"><i class="sz" style="width:110px"></i></span><span class="eq" style="opacity:0">=</span><span class="c"><i class="sz n"></i><span class="x2">×2</span></span></div>`);
const odO = odEl.querySelector('.rw.o'), odS = odEl.querySelector('.rw.s'), odN = odEl.querySelector('.sz.n'), odX = odEl.querySelector('.x2');
const lgEl = mk('lg', `<div class="t">win it back fast</div>` +
  `<div class="rw r r1"><span class="k">down</span><span class="bt"><i></i></span><b>−$100</b></div>` +
  `<div class="rw a r2"><span class="k">risk, to win it back</span><span class="bt"><i></i></span><b>$200</b></div>` +
  `<div class="rw r big r3"><span class="k">miss: now down</span><span class="bt"><i></i></span><b>−$300</b></div>` +
  `<div class="f">3× the hole · same odds</div><div class="src">an example: a trade that risks what it can win</div>`);
const lgR = [1, 2, 3].map(k => lgEl.querySelector('.r' + k)), lgI = lgR.map(r => r.querySelector('i')), lgF = lgEl.querySelector('.f'), lgSrc = lgEl.querySelector('.src');
const hit1 = mk('tag am', 'hungry → clips'), hit2 = mk('tag red', 'after a loss → trades');
const milkTag = mk('tag', 'the milk · still on the shelf');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Xu, Schwarz and Wyer, PNAS 2015: hungry students took 3.93 binder clips, students who had just eaten 2.31\n(+70%, our arithmetic) and liked them no more. Coval and Shumway 2005: Chicago futures traders took\nabove-average afternoon risk after morning losses. $100/$200 is an example. Drawn. Not financial advice.';
const setCls = (e, c) => { if (e.className !== c) e.className = c; };
const headOf = (g, dy = 2.3) => proj(g.position.x, g.position.y + dy, g.position.z);
const onScr = q => q[2] && q[0] > 60 && q[0] < 1020 && q[1] > 200 && q[1] < 1700 ? 1 : 0;
function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.6 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.9, 0.01, 0.3), 1);
  // you, your milk, the growl, no milk
  { const q = headOf(you.g, 2.25); putW(youTag, q, onScr(q) * Math.max(win(t, -1, T.stuff - 0.1, 0.01, 0.2), win(t, T.rehook + 0.3, T.fastest, 0.2, 0.2)), 1); }
  { const loss = t >= T.losing + 0.15; setCls(bub, 'abs bub' + (loss ? ' loss' : '')); const o = Math.max(win(t, -1, T.stuff - 0.05, 0.01, 0.2), win(t, T.losing - 0.05, T.why - 0.1, 0.12, 0.2), win(t, T.loss6 - 0.05, T.next7 + 0.1, 0.15, 0.25));
    const q = headOf(you.g, 2.3); putW(bub, [q[0] + 70, q[1] - 40, q[2]], o * onScr(q), (loss ? pop(t, T.losing + 0.15) : 1) * (1 + 0.1 * win(t, T.losing + 0.12, T.losing + 0.4, 0.06, 0.2)), 560, 1480); }
  { const q = proj(you.g.position.x, 1.0, you.g.position.z); putW(grr, [q[0] - 150, q[1], q[2]], onScr(q) * Math.max(win(t, T.beat2 - 0.1, T.stuff - 0.15, 0.08, 0.2), win(t, T.same6 - 0.1, T.next7, 0.1, 0.2)), pop(t, T.beat2 - 0.1) * (1 + 0.06 * Math.sin(t * 40) * win(t, T.beat2 - 0.1, T.beat2 + 0.5, 0.05, 0.1)), 560, 1480); }
  { const p = yourCart.localToWorld(_wv.set(0, 1.5, 0)); putW(noMilk, proj(p.x, p.y, p.z), win(t, T.cant - 0.05, T.turn + 0.35, 0.12, 0.2), pop(t, T.cant - 0.05), 560, 1480); }
  // the binder-clip study
  { const o = win(t, T.hungry4 - 0.1, T.b6 - 0.1, 0.25, 0.25);
    cbH.forEach((e, i) => e.setAttribute('class', t >= CLIP_T.h[i] ? (i === 3 ? 'part' : 'on') : '')); cbH[3].style.clipPath = t >= CLIP_T.h[3] ? 'inset(0 10% 0 0)' : '';
    cbA.forEach((e, i) => e.setAttribute('class', i < 2 ? (t >= CLIP_T.a[i] ? 'on' : '') : (t >= CLIP_T.a[1] + 0.25 ? 'part' : '')));
    cbHv.style.opacity = seg(t, CLIP_T.h[3], CLIP_T.h[3] + 0.2).toFixed(2); cbAv.style.opacity = seg(t, CLIP_T.a[1] + 0.2, CLIP_T.a[1] + 0.4).toFixed(2);
    cbPc.style.opacity = seg(t, T.more4, T.more4 + 0.2).toFixed(2); cbPc.style.transform = `scale(${(t < T.more4 ? 0.8 : pop(t, T.more4) * (1 + 0.12 * win(t, T.wanted, T.wanted + 0.3, 0.08, 0.25))).toFixed(3)})`;
    cbLk.style.opacity = seg(t, T.like - 0.05, T.like + 0.2).toFixed(2); cbSrc.style.opacity = seg(t, T.clips4, T.clips4 + 0.3).toFixed(2);
    put(cbEl, W / 2, 1265, o, pop(t, T.hungry4 - 0.1)); }
  put(chipB, W / 2, 472, win(t, T.loss6 - 0.05, T.b7 - 0.1, 0.18, 0.2), pop(t, T.loss6 - 0.05));
  // your trades: the next one comes sooner, and bigger
  { const o = win(t, T.next7 - 0.15, T.b8 - 0.05, 0.22, 0.25), sn = eio(seg(t, T.sooner, T.sooner + 0.45)), bg = back(seg(t, T.bigger7 - 0.05, T.bigger7 + 0.35));
    const x = lerp(730, 560, sn); tlN.style.left = x.toFixed(0) + 'px'; tlN.style.height = (60 + 60 * bg).toFixed(0) + 'px'; tlN.style.width = (70 + 48 * bg).toFixed(0) + 'px'; tlN.style.opacity = seg(t, T.next7 - 0.05, T.next7 + 0.2).toFixed(2);
    tlBk.forEach((e, i) => { if (i < 4) e.style.opacity = seg(t, T.next7 - 0.15 + i * 0.06, T.next7 + 0.05 + i * 0.06).toFixed(2); });
    tlGap.style.left = '520px'; tlGap.style.width = (x - 520).toFixed(0) + 'px'; tlGap.style.opacity = (win(t, T.sooner - 0.1, T.bigger7 + 1.4, 0.15, 0.3)).toFixed(2);
    tlGl.style.left = ((520 + x) / 2).toFixed(0) + 'px'; tlGl.textContent = 'sooner'; tlGl.style.opacity = seg(t, T.sooner, T.sooner + 0.2).toFixed(2); tlN.firstChild.textContent = t >= T.bigger7 - 0.05 ? '×2' : '';
    put(tlEl, W / 2, 1260, o, pop(t, T.next7 - 0.15)); }
  // Chicago's pros: a losing morning, a riskier afternoon
  { const o = win(t, T.chicago - 0.1, T.rehook - 0.1, 0.25, 0.25);
    chM.style.opacity = seg(t, T.losing8 - 0.05, T.losing8 + 0.2).toFixed(2); chP.style.opacity = seg(t, T.riskier - 0.05, T.riskier + 0.2).toFixed(2);
    chBar.style.width = (120 + 110 * eo(seg(t, T.riskier + 0.1, T.afternoon + 0.5))).toFixed(0) + 'px'; chSrc.style.opacity = seg(t, T.pros, T.pros + 0.3).toFixed(2);
    put(chEl, W / 2, 1250, o, pop(t, T.chicago - 0.1)); }
  put(chipC, W / 2, 412, win(t, T.feels - 0.05, T.b10 - 0.05, 0.18, 0.2), pop(t, T.feels - 0.05));
  // it isn't: same odds, twice the size
  { const o = win(t, T.isnt - 0.05, T.b11 - 0.05, 0.22, 0.22);
    odO.style.opacity = seg(t, T.same10 - 0.05, T.same10 + 0.2).toFixed(2); odS.style.opacity = seg(t, T.twice - 0.1, T.twice + 0.15).toFixed(2);
    odN.style.width = (110 + 110 * back(seg(t, T.twice, T.twice + 0.35))).toFixed(0) + 'px'; odX.style.opacity = seg(t, T.twice + 0.2, T.twice + 0.4).toFixed(2);
    put(odEl, W / 2, 1250, o, pop(t, T.isnt - 0.05)); }
  // down a hundred, risk two hundred, miss: down three hundred
  { const o = win(t, T.down1 - 0.1, T.b12 - 0.1, 0.22, 0.25), B = 300 / 300;
    lgR[0].style.opacity = seg(t, T.down1 - 0.05, T.down1 + 0.15).toFixed(2); lgR[1].style.opacity = seg(t, T.risk - 0.05, T.risk + 0.15).toFixed(2); lgR[2].style.opacity = seg(t, T.miss - 0.05, T.miss + 0.15).toFixed(2);
    lgI[0].style.width = (100 * eo(seg(t, T.hundred1, T.hundred1 + 0.35)) * B).toFixed(0) + 'px'; lgI[1].style.width = (200 * eo(seg(t, T.two, T.two + 0.4)) * B).toFixed(0) + 'px';
    lgI[2].style.width = (lerp(100, 300, eo(seg(t, T.three, T.three + 0.45))) * B * c01((t - T.miss) * 5)).toFixed(0) + 'px'; lgR[2].querySelector('b').textContent = t < T.three - 0.05 ? '' : '−$300';
    lgF.style.opacity = seg(t, T.three + 0.4, T.three + 0.6).toFixed(2); lgSrc.style.opacity = seg(t, T.risk, T.risk + 0.3).toFixed(2);
    put(lgEl, W / 2, 1250, o, pop(t, T.down1 - 0.1)); }
  // hungry, you grab clips; after a loss, you grab trades
  { const p = yourCart.localToWorld(_wv.set(0, 1.9, 0)), q = proj(p.x, p.y, p.z);
    putW(hit1, [q[0] - 120, q[1] - 60, q[2]], win(t, T.hungry12 - 0.05, T.after12 - 0.05, 0.15, 0.2), pop(t, T.hungry12 - 0.05), 560, 1480);
    putW(hit2, [q[0] - 120, q[1] - 60, q[2]], win(t, T.after12 - 0.05, T.b13 - 0.1, 0.15, 0.25), pop(t, T.after12 - 0.05), 560, 1480); }
  { const q = proj(-15.2, 2.9, YZ); putW(milkTag, q, win(t, T.maybe1 + 0.6, DUR + 1, 0.3, 0.3), pop(t, T.maybe1 + 0.6) * 0.92, 560, 720); }
  // the last card
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 1000, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
let signState = '';
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  // the aisle signs: words, flipped into red charts at the turn ("losing"), back to words on "hungry" at the end, charts again on "after a loss"
  const charts = (t >= T.losing && t < T.hungry12) || t >= T.after12;
  SIGNS.forEach((g, i) => { const flips = [T.losing - 0.25 + i * 0.08, T.hungry12 - 0.25 + i * 0.06, T.after12 - 0.25 + i * 0.06]; let sc = 1;
    for (const f of flips) if (t >= f && t < f + 0.5) sc = Math.abs(Math.cos(Math.PI * seg(t, f, f + 0.5)));
    const want = (t >= flips[0] + 0.25 && t < flips[1] + 0.25) || t >= flips[2] + 0.25 ? 'c' : 'w'; if (g.st !== want) { g.st = want; want === 'c' ? drawChart(g.s, g.seed) : drawWord(g.s, g.word, '#FFFDF5', '#12131C'); }
    g.m.scale.z = Math.max(0.03, sc); g.m.rotation.z = 0.03 * Math.sin(t * 1.3 + i); });
  { const want = t >= T.feels ? 'b' : 'e'; if (exitSign.st !== want) { exitSign.st = want; want === 'b' ? drawWord(exitSign, 'FASTEST WAY BACK →', '#F7A600', '#12131C') : drawWord(exitSign, 'EXIT →', '#2FA36A', '#FFFFFF'); }
    exitG.position.y = 6.5 * (1 - back(seg(t, T.bigger9 - 0.35, T.bigger9 + 0.25))); exitG.visible = t > T.bigger9 - 0.4;
    exitM.scale.x = Math.max(0.03, t >= T.feels - 0.25 && t < T.feels + 0.25 ? Math.abs(Math.cos(Math.PI * seg(t, T.feels - 0.25, T.feels + 0.25))) : 1); }
  // shoppers
  for (const n of NPC) { if (n.v === 0) { n.g.position.set(n.a, 0, n.c); n.g.rotation.y = 0; continue; }
    const L = n.b - n.a, ph = ((t * n.v + n.ph) % (2 * L) + 2 * L) % (2 * L), fw = ph < L, pos = fw ? n.a + ph : n.b - (ph - L), turnU = Math.min(ph, Math.abs(ph - L), 2 * L - ph);
    if (n.ax === 'x') { n.g.position.set(pos, Math.abs(Math.sin(t * 7 + n.ph)) * 0.04, n.c); n.g.rotation.y = fw ? 0 : Math.PI; }
    else { n.g.position.set(n.c, Math.abs(Math.sin(t * 7 + n.ph)) * 0.04, pos); n.g.rotation.y = fw ? -Math.PI / 2 : Math.PI / 2; }
    n.arm.rotation.x = Math.PI - 0.15 * Math.sin(t * 3 + n.ph); }
  for (const b of BROWSE) { b.arm.rotation.x = Math.PI - 0.9 * Math.max(0, Math.sin(t * 1.3 + b.ph)); b.g.rotation.z = 0.03 * Math.sin(t * 0.9 + b.ph); }
  for (const q of QUE) { q.g.position.x = q.x0 + 0.25 * Math.sin(t * 0.3 + q.ph); q.g.rotation.y = 0; }
  // the sample table: clips appear in front of each shopper as they take them; the hungry one keeps reaching
  pileH.forEach((m, i) => { const u = seg(t, CLIP_T.h[i], CLIP_T.h[i] + 0.25); m.visible = u > 0; m.scale.setScalar(Math.max(0.01, back(u))); });
  pileA.forEach((m, i) => { const u = seg(t, CLIP_T.a[i], CLIP_T.a[i] + 0.25); m.visible = u > 0; m.scale.setScalar(Math.max(0.01, back(u))); });
  { const reach = (ts, tt) => ts.reduce((a, x) => Math.max(a, win(tt, x - 0.25, x + 0.05, 0.15, 0.25)), 0);
    HUN.arm.rotation.x = Math.PI - 1.3 * Math.max(reach(CLIP_T.h, t), reach([T.wanted + 0.1, T.more5 + 0.2], t)); ATE.arm.rotation.x = Math.PI - 1.3 * reach(CLIP_T.a, t);
    HUN.g.rotation.z = 0.06 * Math.sin(t * 2); ATE.g.rotation.z = 0.02 * Math.sin(t * 1.5 + 1); }
  { const st = t < T.study ? 'tb0' : 'tb1'; if (tbSign.st !== st) { tbSign.st = st; drawWord(tbSign, 'FREE CLIPS', '#FBF6EC', '#C8423A', 'take some'); } }
  if (milkSign.st !== 'm') { milkSign.st = 'm'; drawWord(milkSign, 'MILK', '#2F6FB8', '#FFFFFF'); }
  // you
  const y = youAt(t), y2 = youAt(t - 0.05), v = Math.abs(y[0] - y2[0]) / 0.05;
  you.g.position.set(y[0], Math.abs(Math.sin(t * 8)) * 0.05 * c01(v / 1.0), y[1]); you.g.rotation.set(0, y[2], -0.06 * c01(v / 3));
  yourCart.scale.setScalar(cartScale(t));
  { const r = GRABS.reduce((a, x) => Math.max(a, win(t, x - 0.18, x + 0.08, 0.1, 0.2)), 0); you.arm.rotation.x = Math.PI - 1.45 * r - 0.1 * Math.sin(t * 3); }
  youRing.position.set(y[0], 0.04, y[1]); youRing.scale.setScalar(1.25 + 0.08 * Math.sin(t * 5));
  YOU_MAT.emissiveIntensity = 0.12 + 0.5 * night; youLight.position.set(y[0], 3.6, y[1] + 0.4); youLight.intensity = 26 * night;
  // flying things: from the shelf to a slot in your cart, then they ride along
  you.g.updateMatrixWorld(true);
  for (const f of FLY) { if (t < f.t0) { f.m.visible = false; continue; } f.m.visible = true; const dst = yourCart.localToWorld(_wv.set(...f.slot)).clone(), u = seg(t, f.t0, f.t1), e = eio(u);
    const sc = cartScale(t);
    if (u < 1) { f.m.position.set(lerp(f.from[0], dst.x, e), lerp(f.from[1], dst.y, e) + Math.sin(Math.PI * u) * 1.4, lerp(f.from[2], dst.z, e)); f.m.rotation.set(u * 5 * f.spin, u * 3, u * 2 * f.spin); f.m.scale.setScalar(lerp(1, sc, e)); }
    else { f.m.position.copy(dst); f.m.rotation.set(0, y[2] + 0.4 * ((f.slot[0] * 7) % 1), 0.15 * Math.sin(f.slot[2] * 9)); f.m.scale.setScalar(sc * (1 + 0.15 * win(t, f.t1, f.t1 + 0.2, 0.05, 0.15))); } }
  setCamera(t);
  dome.position.copy(camera.position); stars.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(150, Math.max(18, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 340, camTg.y + sd[1] * 340, camTg.z + sd[2] * 340);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[-17, -14.9, -14, 14, 0, 4.7, 'fridges'], [9.3, 12.9, -6.0, 5.2, 0, 1.6, 'tills'], [5.1, 9.3, YZ - 0.3, YZ + 0.3, 3.2, 6.7, 'exit sign', T.bigger9 - 0.4], [TBX - 1.0, TBX + 1.0, TBZ - 1.3, TBZ + 0.5, 0, 2.0, 'table']];
  for (const z of [-13, -8.6, -3, 3, 8.6, 13]) boxes.push([GX0 - 3, GX1, z - 0.6, z + 0.6, 0, GH + 0.6, 'shelf']);
  for (const g of SIGNS) boxes.push([g.x - 0.3, g.x + 0.3, -1.7, 1.7, 4.0, 6.6, 'sign']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm, tmin] of boxes) if ((tmin == null || t >= tmin) && c.x > x0 - 0.7 && c.x < x1 + 0.7 && c.z > z0 - 0.7 && c.z < z1 + 0.7 && c.y > y0 - 0.7 && c.y < y1 + 0.7) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
window.setKey = (i, o) => { Object.assign(CAM[i], o); const k = CAM[i]; if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); } };
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', land: FLY.filter(f => f.kind !== 'red' && f.kind !== 'green').map(f => r3(f.t1)), tickets: FLY.filter(f => f.kind === 'red' || f.kind === 'green').map(f => r3(f.t1)),
  launch: FLY.map(f => r3(f.t0)), clipsH: CLIP_T.h.map(r3), clipsA: CLIP_T.a.map(r3), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
