// Two Small Pizzas (episode 67, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: the terrace of a pizzeria on a golden evening. You have two small pizzas, the table next to you has one big
// one, and you're sure yours is more. At the turn the pizzeria's menu board becomes a price chart, then your money drawn as a pizza: every
// swing up and the same swing down takes a slice (1%, 4%, a quarter). At the end night falls and your own pizzas go slice by slice.
import * as THREE from 'three';
import { SKIN, rng, GB, M, person, bakery, umbrella, bunting } from './kit.js';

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
const hash = x => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const R = rng(20261212);
const OPEN = Object.assign({ words: 'scene', text: 'captions', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                   // your two pizzas land on your table
  sure: wt(1, 'sure') - 0.05, two1: wt(1, 'two') - 0.05, big1: wt(1, 'big') - 0.12,   // the big one lands next door on "big"
  turn: S(2) - 0.05, mistake: wt(2, 'mistake') - 0.1, trade2: wt(2, 'trade') - 0.1,      // the turn: the menu board becomes a price chart
  why: S(3) - 0.05,
  b4: S(4) - 0.05, inch18: wt(4, '18-inch') - 0.1, more4: wt(4, 'more') - 0.1, two4: wt(4, 'two') - 0.1, inch12: wt(4, '12-inch') - 0.1,
  b5: S(5) - 0.05, eye: wt(5, 'eye') - 0.1, width5: wt(5, 'width', 0) - 0.1, but5: wt(5, 'But') - 0.1, grows: wt(5, 'grows') - 0.1, times5: wt(5, 'times') - 0.1, width5b: wt(5, 'width', 2) - 0.1,
  b6: S(6) - 0.05, money: wt(6, 'Money') - 0.1, mult: wt(6, 'multiplies') - 0.1,
  b7: S(7) - 0.05, up7: wt(7, 'Up') - 0.1, down7: wt(7, 'down', 0) - 0.1, one7: wt(7, 'one') - 0.1,
  b8: S(8) - 0.05, n20: wt(8, '20') - 0.1, four8: wt(8, 'four') - 0.1,
  rehook: S(9) - 0.05, fall: wt(9, 'fall') - 0.1, bounce: wt(9, 'bounce') - 0.1, even: wt(9, 'even') - 0.1,
  b10: S(10) - 0.05, quarter: wt(10, 'quarter') - 0.1,
  b11: S(11) - 0.05, twice1: wt(11, 'Twice', 0) - 0.1, pizza11: wt(11, 'pizza') - 0.1, twice2: wt(11, 'Twice', 1) - 0.1, loss: wt(11, 'loss') - 0.1,
  b12: S(12) - 0.05, maybe1: wt(12, 'Maybe', 0) - 0.1, falling: wt(12, 'falling') - 0.1, maybe2: wt(12, 'Maybe', 1) - 0.1, swings: wt(12, 'swings') - 0.1,
  eating: wt(12, 'eating') - 0.1, slice1: wt(12, 'slice', 0) - 0.1, by: wt(12, 'by') - 0.1, slice2: wt(12, 'slice', 1) - 0.1,
  end: E(12),
};
T.use = T.end + 0.3;
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 110, 700);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.3, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  NIGHT: P(0x070B24, 0x141C4B, 0x30326A, 0x262A5E, 0xB4C2FF, 2.1, 0x5567C4, 0x3A3048, 1.55, 1, 1, 250, 42, 0xFFF4D6, 30),
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 236, 54, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.5, 0, 0.1, 246, 26, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.6, 0xA98AC0, 0x8A5A44, 1.2, 0.12, 0.5, 256, 10, 0xFFB060, 50),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.7, 0x5A62B0, 0x3A2A40, 1.15, 0.65, 0.85, 252, 36, 0xFFF4D6, 30),
};
// one evening: bright gold while the pizzas land, still gold through the swings, sunset at the hit, dusk for the last line (the lights come on)
const SKY = [[0, 'GOLDEN'], [T.b11 - 0.4, 'GOLDEN'], [T.b11 + 1.4, 'SUNSET'], [T.maybe1 - 0.2, 'SUNSET'], [T.maybe1 + 1.8, 'DUSK'], [DUR + 1, 'DUSK']];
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

// ───────────────────────── the square and the pizzeria (the camera mostly looks toward +x; +z is to the right of the frame)
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x86B45C })); floor.receiveShadow = true; scene.add(floor);
const world = new GB();
world.box(26, 0.04, 30, 0xD8C8A8, 3, 0.02, 0);                                                    // the paved square
for (let i = 0; i < 13; i++) world.box(0.05, 0.05, 30, 0xC6B48E, -9.5 + i * 2.1, 0.03, 0);
for (let i = 0; i < 14; i++) world.box(26, 0.05, 0.05, 0xC6B48E, 3, 0.03, -14 + i * 2.15);
// the pizzeria: kit's bakery (a dome oven, a counter, a striped awning), turned so its open front faces the terrace (-x)
const SHOP = bakery(); SHOP.position.set(9, 0, 0); SHOP.rotation.y = -Math.PI / 2; scene.add(SHOP);
const OVEN = [9.4, 0.55, -2.6];                                       // the oven mouth (faces -x)
world.box(0.2, 1.25, 6.4, 0x2A2E38, 5.98, 4.9, 0);                    // the sign board on the roof's front edge
world.box(0.3, 0.12, 6.6, 0xE0342C, 5.98, 5.58, 0); world.box(0.3, 0.12, 6.6, 0xE0342C, 5.98, 4.22, 0);
// tables: high round tables (you stand at them), the far ones with umbrellas
const TAB = { you: [1.4, 0.9, 0.74], next: [1.55, 2.75, 0.62], a: [-0.9, -2.4, 0.55], b: [3.4, -2.6, 0.55], c: [3.7, 4.2, 0.55], d: [-1.3, 4.3, 0.55] };
const TOPY = 1.02;
for (const [x, z, r] of Object.values(TAB)) { world.cyl(r, r, 0.06, 18, 0xF2EEE4, x, TOPY - 0.03, z); world.cyl(r + 0.02, r + 0.02, 0.03, 18, 0x9A6A3E, x, TOPY - 0.07, z); world.cyl(0.06, 0.08, TOPY - 0.08, 6, 0x4A4E58, x, (TOPY - 0.08) / 2, z); world.cyl(0.32, 0.36, 0.05, 10, 0x4A4E58, x, 0.03, z); }
for (const k of ['a', 'b', 'c', 'd']) { const [x, z] = TAB[k]; const u = umbrella(0.85, [0xE0342C, 0x2FA39A, 0xF7A600, 0x3B6FB8][['a', 'b', 'c', 'd'].indexOf(k)], 0xFBF6EC); u.position.set(x, 0, z); scene.add(u); }
// planters, a lamp post, crates of tomatoes by the door
for (const [x, z] of [[-3.2, -5.5], [-3.2, 6.2], [5.2, -5.2], [5.2, 5.4]]) { world.box(1.1, 0.6, 1.1, 0xB5603E, x, 0.3, z); for (let j = 0; j < 4; j++) world.ball(0.32 + R() * 0.12, 1, [0x4C9A3A, 0x5BAA45, 0x3F8A35][j % 3], x + (R() - 0.5) * 0.5, 0.75 + R() * 0.25, z + (R() - 0.5) * 0.5); }
for (const [x, z] of [[5.6, -3.6], [5.6, 3.8]]) { world.box(0.7, 0.45, 0.5, 0xA87848, x, 0.23, z); for (let j = 0; j < 6; j++) world.ball(0.09, 0, 0xD8352E, x - 0.22 + (j % 3) * 0.22, 0.5, z - 0.1 + Math.floor(j / 3) * 0.2); }
// the menu board on two posts, left of the shop (portrait, so it fills a phone frame); it becomes the price chart
const BX = 5.4, BY = 4.6, BZ = -6.9, BWm = 4.6, BHm = 5.2;
world.box(0.28, BHm + 0.36, BWm + 0.36, 0x3A2A1E, BX + 0.16, BY, BZ); for (const dz of [-1.9, 1.9]) world.box(0.26, BY - BHm / 2 + 0.2, 0.26, 0x4A3628, BX + 0.18, (BY - BHm / 2 + 0.2) / 2, BZ + dz);
world.box(0.42, 0.42, BWm + 0.7, 0xE0342C, BX + 0.1, BY + BHm / 2 + 0.36, BZ);
// trees behind the square
for (let k = 0; k < 18; k++) { const a = -1.15 + k * 0.135, rr = 28 + R() * 8, x = 8 + rr * Math.cos(a), z = rr * Math.sin(a) * 1.2, h = 5 + R() * 2.5;
  world.cyl(0.2, 0.3, h * 0.5, 6, 0x7A5A3A, x, h * 0.25, z); for (let j = 0; j < 3; j++) world.ball(h * (0.2 + R() * 0.06), 1, [0x4C9A3A, 0x5BAA45, 0x3F8A35][j], x + (R() - 0.5) * 1.5, h * (0.6 + R() * 0.2), z + (R() - 0.5) * 1.5); }
// houses across the square (behind the shop, so the skyline is a town)
for (let k = 0; k < 7; k++) { const z = -15 + k * 5, h = 6 + (k % 3) * 1.6, col = [0xF2D7A6, 0xE8B98A, 0xF4E6CF, 0xD9A07A][k % 4]; world.box(4.4, h, 5, col, 17, h / 2, z); world.box(4.8, 0.4, 5.4, 0xB8584A, 17, h + 0.2, z);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) world.box(0.1, 0.9, 0.7, 0x3A4A6A, 14.75, 1.8 + j * 1.8, z - 1.1 + i * 2.2); }
// poles for the string lights
const POLES = [[-2.4, -4.0], [-2.4, 5.4]];
for (const [x, z] of POLES) world.cyl(0.06, 0.08, 4.0, 6, 0x4A4E58, x, 2.0, z);
scene.add(world.mesh());
for (const [a, c] of [[[5.5, 3.3, -4.2], [-2.4, 3.9, -4.0]], [[5.5, 3.3, 4.2], [-2.4, 3.9, 5.4]]]) scene.add(bunting(a, c, 14, 0.45));
// string-light bulbs (they glow at dusk), hung from the shop to the poles
const BULB_M = new THREE.MeshBasicMaterial({ color: 0xFFE7A8, toneMapped: false, fog: false });
{ const b = new GB(); const lines = [[[5.5, 3.75, -4.4], [-2.4, 4.0, -4.0]], [[5.5, 3.75, 4.4], [-2.4, 4.0, 5.4]]];
  for (const [a, c] of lines) for (let i = 0; i <= 12; i++) { const u = i / 12; b.ball(0.07, 0, 0xFFFFFF, lerp(a[0], c[0], u), lerp(a[1], c[1], u) - 0.35 * Math.sin(Math.PI * u), lerp(a[2], c[2], u)); }
  const m = new THREE.Mesh(b.geo(), BULB_M); scene.add(m); }

// ───────────────────────── the pizzas: eight slices each, so they can go one at a time at the end
const PZ = { crust: 0xE2A45A, sauce: 0xC8402E, cheese: 0xF6D27A, pep: 0xA8302A, basil: 0x3F8F3A, board: 0x9A6A3E };
function pizzaMesh(r, seed) {
  const g = new THREE.Group(), rr = rng(seed), slices = [];
  const wb = new GB(); wb.cyl(r + 0.04, r + 0.04, 0.025, 24, PZ.board, 0, 0.012, 0); wb.box(0.16, 0.02, 0.07, PZ.board, r + 0.1, 0.012, 0); g.add(wb.mesh());
  for (let k = 0; k < 8; k++) {
    const b = new GB(), a0 = k * Math.PI / 4, a1 = a0 + Math.PI / 4 - 0.012;
    b.add(new THREE.CylinderGeometry(r, r, 0.04, 6, 1, false, a0, a1 - a0), PZ.crust, M(0, 0.045, 0));
    b.add(new THREE.CylinderGeometry(r * 0.86, r * 0.86, 0.045, 6, 1, false, a0 + 0.02, a1 - a0 - 0.04), PZ.cheese, M(0, 0.05, 0));
    for (let j = 0; j < 2; j++) { const a = a0 + (0.2 + 0.6 * rr()) * (a1 - a0), d = r * (0.3 + 0.45 * rr()); b.cyl(r * 0.13, r * 0.13, 0.02, 8, PZ.pep, Math.sin(a) * d, 0.078, Math.cos(a) * d); }
    if (rr() < 0.6) { const a = a0 + 0.5 * (a1 - a0), d = r * 0.55; b.box(r * 0.12, 0.015, r * 0.07, PZ.basil, Math.sin(a) * d, 0.08, Math.cos(a) * d, 0, a, 0); }
    const m = b.mesh(); const pv = new THREE.Group(); pv.add(m); g.add(pv); slices.push(pv);
  }
  return { g, slices, r };
}
const RS = 0.25, RB = RS * 1.5;                                        // 12 and 18 inches, drawn at storybook size (ratio 1.5)
const [YTX, YTZ] = TAB.you, [NTX, NTZ] = TAB.next;
const MY = [pizzaMesh(RS, 671), pizzaMesh(RS, 672)];
MY[0].home = [YTX, TOPY, YTZ - 0.29]; MY[1].home = [YTX, TOPY, YTZ + 0.29];
const BIG = pizzaMesh(RB, 673); BIG.home = [NTX, TOPY, NTZ];
for (const p of [...MY, BIG]) scene.add(p.g);
const LAND = [T.beat2, T.beat2 + 0.14, T.big1];                         // when each lands (yours on 1.5 s, the big one on "big")
// pizzas on the other tables (already there, for life)
for (const [k, r, s] of [['a', 0.26, 674], ['b', 0.3, 675], ['c', 0.22, 676], ['d', 0.28, 677]]) { const p = pizzaMesh(r, s); p.g.position.set(TAB[k][0] + 0.05, TOPY, TAB[k][1]); scene.add(p.g); }
// the dough the chef spins, steam from the chimney
const DOUGH = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 16), new THREE.MeshLambertMaterial({ color: 0xF4E2B8 })); scene.add(DOUGH);
const STEAM = []; for (let k = 0; k < 7; k++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.4, 1), new THREE.MeshLambertMaterial({ color: 0xF4F2EE, transparent: true, opacity: 0.6 })); scene.add(m); STEAM.push({ m, ph: k / 7 }); }
const ovenLight = new THREE.PointLight(0xFF8A3A, 18, 9, 1.3); ovenLight.position.set(OVEN[0] - 1.2, 1.0, OVEN[2]); scene.add(ovenLight);
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.5), new THREE.MeshBasicMaterial({ color: 0xFF9A3A, toneMapped: false })); m.position.set(OVEN[0] - 0.95, 0.5, OVEN[2]); m.rotation.y = -Math.PI / 2; scene.add(m); }

// ───────────────────────── canvas helpers, the shop sign
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return { cv, g: cv.getContext('2d'), tx }; }
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const BWp = 720, BHp = 814;
const center = (g, s, y, font, col, x = BWp / 2) => { g.font = font; g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
function planeAt(tex, w, h, x, y, z, ry = -Math.PI / 2) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex.tx, toneMapped: false })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; }
const SIGN = canvasTex(1280, 240);
const signPlane = planeAt(SIGN, 6.1, 1.14, 5.86, 4.9, 0);
function drawSigns() {
  const g = SIGN.g; g.fillStyle = '#1F2430'; g.fillRect(0, 0, 1280, 240);
  g.font = '900 150px Fraunces'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#FFD27A'; g.fillText('PIZZA', 640, 112);
  g.font = '800 34px Figtree'; g.fillStyle = '#FF8A6A'; g.fillText('★  WOOD-FIRED  ★', 640, 205); SIGN.tx.needsUpdate = true;
}
drawSigns();

// ───────────────────────── the board: the menu, then a price chart, then your money as a pizza through three swings
const BOARD = canvasTex(BWp, BHp), BOARD_B = canvasTex(BWp, BHp);
planeAt(BOARD, BWm, BHm * BHp / BHp, BX - 0.01, BY, BZ);
function pizza2d(g, cx, cy, r, gone = 0, fly = 0, flyA = 0, glow = 0) {      // your money as a pizza; `gone` = share missing (cut from 12 o'clock, clockwise)
  const a0 = -Math.PI / 2, aGone = gone * Math.PI * 2;
  const draw = (from, to, dx, dy, alpha) => { if (to - from < 0.002) return; g.save(); g.globalAlpha = alpha; g.translate(dx, dy);
    g.fillStyle = '#E2A45A'; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r, from, to); g.closePath(); g.fill();
    g.fillStyle = '#F6D27A'; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r * 0.84, from + 0.02, to - 0.02); g.closePath(); g.fill();
    for (let k = 0; k < 14; k++) { const a = a0 + (k / 14) * Math.PI * 2 + 0.2, d = r * (0.32 + 0.4 * hash(k * 1.7)); if (a < from || a > to) continue; g.fillStyle = '#A8302A'; g.beginPath(); g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * 0.1, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(120,60,20,.45)'; g.lineWidth = 3; for (let k = 0; k < 8; k++) { const a = a0 + k * Math.PI / 4; if (a <= from + 0.001 || a >= to - 0.001) continue; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.stroke(); }
    g.restore(); };
  if (glow > 0) { g.save(); g.globalAlpha = glow; g.fillStyle = 'rgba(255,200,74,.35)'; g.beginPath(); g.arc(cx, cy, r * 1.18, 0, 7); g.fill(); g.restore(); }
  draw(a0 + aGone, a0 + Math.PI * 2, 0, 0, 1);
  if (fly > 0 && fly < 1 && gone > 0) { const mid = a0 + aGone / 2, k = eo(fly); draw(a0, a0 + aGone, Math.cos(mid) * r * 1.6 * k + 0, Math.sin(mid) * r * 1.6 * k + r * 1.4 * k * k, 1 - fly); }
  else if (gone > 0 && fly <= 0) draw(a0, a0 + aGone, 0, 0, 1);
  if (gone > 0 && fly >= 1) { g.save(); g.setLineDash([10, 8]); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r, a0, a0 + aGone); g.closePath(); g.stroke(); g.restore(); }
}
function menu(g, t) {
  g.fillStyle = '#1F3A2E'; g.fillRect(0, 0, BWp, BHp); g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 6; g.strokeRect(18, 18, BWp - 36, BHp - 36);
  center(g, 'MENU', 92, '900 84px Fraunces', '#FFE9B8'); center(g, '— pizza night —', 160, '700 34px Figtree', 'rgba(255,255,255,.75)');
  // small and large, drawn to scale (12 and 18 inches)
  const row = (y, r, name, size) => { g.fillStyle = '#E2A45A'; g.beginPath(); g.arc(180, y, r, 0, 7); g.fill(); g.fillStyle = '#F6D27A'; g.beginPath(); g.arc(180, y, r * 0.84, 0, 7); g.fill();
    for (let k = 0; k < 6; k++) { const a = k * 1.05 + 0.3, d = r * 0.5; g.fillStyle = '#A8302A'; g.beginPath(); g.arc(180 + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.11, 0, 7); g.fill(); }
    g.font = '800 54px Figtree'; g.fillStyle = '#FFFFFF'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(name, 330, y - 26); g.font = '800 56px JBM'; g.fillStyle = '#FFC84A'; g.fillText(size, 330, y + 36); };
  row(330, 80, 'SMALL', '12″'); row(580, 120, 'LARGE', '18″');
  center(g, '★ wood-fired ★', 760, '700 30px Figtree', 'rgba(255,255,255,.55)');
}
const CND = (() => { const cl = [0.30, 0.36, 0.33, 0.42, 0.48, 0.44, 0.52, 0.60, 0.55, 0.49, 0.57, 0.66, 0.62, 0.71, 0.64, 0.56, 0.60, 0.68, 0.75, 0.70, 0.61, 0.66]; return cl.map((c, i) => [i ? cl[i - 1] : 0.26, c]); })();
function chart(g, t, upto) {
  g.fillStyle = '#0E1426'; g.fillRect(0, 0, BWp, BHp); center(g, 'PRICE', 78, '900 64px Figtree', '#FFC84A');
  g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(36, 230 + i * 120); g.lineTo(684, 230 + i * 120); g.stroke(); }
  const n = Math.max(1, Math.floor(upto * CND.length));
  CND.slice(0, n).forEach(([o, c], i) => { const x = 60 + i * 28.5, y0 = 720 - o * 520, y1 = 720 - c * 520, up = c >= o; g.fillStyle = up ? '#2FD27F' : '#FF5A4E';
    g.fillRect(x - 2, Math.min(y0, y1) - 16, 4, Math.abs(y1 - y0) + 32); g.fillRect(x - 10, Math.min(y0, y1), 20, Math.max(6, Math.abs(y1 - y0))); });
}
// the swings: [start, peak or trough, end] in % of 100, the slice they take, and when each step happens
const SW = [
  { pts: [100, 110, 99], gone: 0.01, ta: () => T.up7, tb: () => T.down7, tc: () => T.one7, lab: ['+10%', '−10%'], res: '−1%' },
  { pts: [100, 120, 96], gone: 0.04, ta: () => T.n20 - 0.05, tb: () => T.n20 + 0.45, tc: () => T.four8, lab: ['+20%', '−20%'], res: '−4%' },
  { pts: [100, 50, 75], gone: 0.25, ta: () => T.fall, tb: () => T.bounce, tc: () => T.quarter, lab: ['−50%', '+50%'], res: '−25%' },
];
function swing(g, t, k) {
  const s = SW[k], ta = s.ta(), tb = s.tb(), tc = s.tc();
  g.fillStyle = '#0E1426'; g.fillRect(0, 0, BWp, BHp);
  center(g, 'YOUR MONEY', 64, '900 52px Figtree', '#FFC84A');
  // the line: from 100 to the turn to the end (y: 100 at 300, scale 3.2 px per %)
  const Y = v => (k === 2 ? 270 : 350) - (v - 100) * (k === 2 ? 3.0 : 5.2), xs = [90, 360, 630];
  g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 2; g.setLineDash([10, 10]); g.beginPath(); g.moveTo(50, Y(100)); g.lineTo(680, Y(100)); g.stroke(); g.setLineDash([]);
  center(g, 'start', Y(100) - 22, '700 24px Inter', 'rgba(255,255,255,.5)', 76);
  const u1 = eio(seg(t, ta, ta + 0.55)), u2 = eio(seg(t, tb, tb + 0.55));
  const p1 = [lerp(xs[0], xs[1], u1), lerp(Y(s.pts[0]), Y(s.pts[1]), u1)], p2 = [lerp(xs[1], xs[2], u2), lerp(Y(s.pts[1]), Y(s.pts[2]), u2)];
  g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = s.pts[1] > 100 ? '#2FD27F' : '#FF5A4E'; g.beginPath(); g.moveTo(xs[0], Y(s.pts[0])); g.lineTo(p1[0], p1[1]); g.stroke();
  if (u2 > 0) { g.strokeStyle = s.pts[2] < s.pts[1] ? '#FF5A4E' : '#2FD27F'; g.beginPath(); g.moveTo(xs[1], Y(s.pts[1])); g.lineTo(p2[0], p2[1]); g.stroke(); }
  g.fillStyle = '#fff'; g.beginPath(); g.arc(u2 > 0 ? p2[0] : p1[0], u2 > 0 ? p2[1] : p1[1], 11, 0, 7); g.fill();
  const tag = (s2, x, y, col, k2) => { if (k2 <= 0) return; g.save(); g.translate(x, y); g.scale(back(k2), back(k2)); g.fillStyle = col; rr(g, -78, -32, 156, 64, 14); g.fill(); g.font = '800 38px JBM'; g.fillStyle = '#0E1426'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s2, 0, 3); g.restore(); };
  tag(s.lab[0], xs[1], Y(s.pts[1]) + (s.pts[1] > 100 ? -52 : 52), s.pts[1] > 100 ? '#2FD27F' : '#FF5A4E', seg(t, ta + 0.3, ta + 0.6));
  tag(s.lab[1], xs[2] - 30, Y(s.pts[2]) + (s.pts[2] < s.pts[1] ? 56 : -56), s.pts[2] < s.pts[1] ? '#FF5A4E' : '#2FD27F', seg(t, tb + 0.3, tb + 0.6));
  // "even?" while the bounce comes back (the rehook)
  if (k === 2 && t > T.bounce + 0.45 && t < T.quarter + 0.1) { const kk = seg(t, T.bounce + 0.45, T.bounce + 0.75); g.save(); g.translate(560, 170); g.rotate(-0.12); g.scale(back(kk), back(kk)); g.strokeStyle = '#FFC84A'; g.lineWidth = 7; rr(g, -110, -44, 220, 88, 16); g.stroke(); g.font = '900 52px Figtree'; g.fillStyle = '#FFC84A'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('EVEN?', 0, 4); g.restore(); }
  // your money as a pizza, a slice taken on the result
  const gone = t >= tc ? s.gone : 0, fly = t >= tc ? seg(t, tc + 0.05, tc + 0.85) : 0, cy = 650;
  pizza2d(g, 360, cy, 114, gone, fly);
  if (t >= tc) { const kk = seg(t, tc, tc + 0.3); g.save(); g.translate(600, cy - 70); g.scale(back(kk), back(kk)); g.fillStyle = '#FFC84A'; rr(g, -92, -42, 184, 84, 18); g.fill(); g.font = '800 50px JBM'; g.fillStyle = '#1C1300'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s.res, 0, 4); g.restore(); }
  center(g, k === 0 ? 'up 10%, then down 10%' : k === 1 ? 'up 20%, then down 20%' : 'down 50%, then up 50%', 793, '700 30px Inter', 'rgba(255,255,255,.75)');
}
function dusk(g, t) { g.fillStyle = '#0E1426'; g.fillRect(0, 0, BWp, BHp); center(g, 'YOUR MONEY', 64, '900 52px Figtree', 'rgba(255,200,74,.7)'); pizza2d(g, 360, 420, 190, 0.25, 1); center(g, '−25%', 700, '800 64px JBM', 'rgba(255,200,74,.8)'); }
const SEGS = [
  [-99, (g, t) => menu(g, t)],
  [T.turn + 0.12, (g, t) => chart(g, t, 0.2 + 0.8 * eo(seg(t, T.mistake, T.why - 0.2)))],
  [T.money, (g, t) => swing(g, t, 0)],
  [T.b8 - 0.02, (g, t) => swing(g, t, 1)],
  [T.rehook, (g, t) => swing(g, t, 2)],
  [T.b11 + 0.6, (g, t) => dusk(g, t)],
];
function drawBoard(t) {
  let i = 0; while (i < SEGS.length - 1 && t >= SEGS[i + 1][0]) i++;
  const k = i > 0 ? seg(t, SEGS[i][0], SEGS[i][0] + 0.3) : 1;
  if (k < 1) { SEGS[i - 1][1](BOARD.g, t); SEGS[i][1](BOARD_B.g, t); BOARD.g.globalAlpha = k; BOARD.g.drawImage(BOARD_B.cv, 0, 0); BOARD.g.globalAlpha = 1; }
  else SEGS[i][1](BOARD.g, t);
  BOARD.tx.needsUpdate = true;
}

// ───────────────────────── the people: you, the family with the big pizza, the other tables, the waiter, the chef, a passer-by
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const PEOPLE = [];
function addPerson(x, z, tx, tz, o = {}) {
  const you = !!o.you, lady = !you && R() < 0.45;
  const m = you ? person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 })
    : o.chef ? person({ robe: 0xFBF8F2, skin: SKIN[2], toque: 1, apron: 1 })
    : o.waiter ? person({ robe: 0x2A2E38, skin: SKIN[1], short: 0x1C1C22, apron: 1 })
    : person({ robe: TOPS[Math.floor(R() * TOPS.length)], skin: SKIN[Math.floor(R() * SKIN.length)], dress: lady, hair: lady ? HAIR[Math.floor(R() * HAIR.length)] : undefined, short: lady ? undefined : HAIR[Math.floor(R() * HAIR.length)], s: o.s ?? (0.94 + R() * 0.1) });
  if (you) m.material = YOU_MAT;
  const g = new THREE.Group(); g.add(m); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-(tz - z), tx - x); scene.add(g);
  const p = { g, x, z, you, ph: R() * 6.28 }; PEOPLE.push(p); return p;
}
const YOU = addPerson(YTX - 0.95, YTZ - 0.25, YTX, YTZ, { you: 1 });
const FAM = [addPerson(NTX - 0.85, NTZ + 0.55, NTX, NTZ), addPerson(NTX + 0.4, NTZ + 0.85, NTX, NTZ), addPerson(NTX + 0.88, NTZ - 0.2, NTX, NTZ, { s: 0.72 })];
for (const [k, n] of [['a', 2], ['b', 2], ['c', 1], ['d', 2]]) { const [x, z] = TAB[k]; for (let j = 0; j < n; j++) { const a = (k === 'b' ? 2.4 : 0.6) + j * 2.6; addPerson(x + Math.cos(a) * 0.85, z + Math.sin(a) * 0.85, x, z); } }
const CHEF = addPerson(8.45, 0.1, 6.0, 0.1, { chef: 1 });
const WAITER = addPerson(5.0, 0.2, 2.0, 0.2, { waiter: 1 });
const TRAY = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 14), new THREE.MeshLambertMaterial({ color: 0xC9CED6 })); scene.add(TRAY);
const walker = addPerson(-3.6, -8, -3.6, 8, {});
const walkerAt = t => [-3.4 + 0.12 * Math.sin(t * 0.6), -9 + t * 1.05];
// the waiter: brings your two pizzas (they land on 1.5 s), then the big one next door (on "big"), then goes back in
const WP = [[0, 4.6, 0.15], [1.3, YTX + 0.85, YTZ - 0.05], [1.75, YTX + 0.85, YTZ - 0.05], [T.big1 - 0.15, NTX + 0.95, NTZ - 0.85], [T.big1 + 0.5, NTX + 0.95, NTZ - 0.85], [T.big1 + 3.2, 5.6, -1.2], [99, 5.6, -1.2]];
const waiterAt = t => { let i = 0; while (i < WP.length - 2 && t >= WP[i + 1][0]) i++; const a = WP[i], b = WP[i + 1], u = sm(a[0], b[0], t); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), Math.hypot(b[1] - a[1], b[2] - a[2]) > 0.05 && u > 0 && u < 1, Math.atan2(-(b[2] - a[2]), b[1] - a[1])]; };
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false })); youRing.position.set(YOU.x, 0.06, YOU.z); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 16, 1.3); youLight.position.set(YOU.x - 1.2, 3.4, YOU.z + 0.5); scene.add(youLight);
const termLight = new THREE.PointLight(0xFFC27A, 0, 40, 1.2); termLight.position.set(1.5, 4.5, 1.0); scene.add(termLight);
const boardLight = new THREE.PointLight(0xFFE6B0, 0, 18, 1.2); boardLight.position.set(BX - 3, BY, BZ); scene.add(boardLight);

// ───────────────────────── camera path (spherical keys around a target; `dn`: degrees below the middle of the frame where the target sits)
const BT = [BX, BY + 0.2, BZ];
const TT = [(YTX + NTX) / 2 + 0.05, TOPY, (YTZ + NTZ) / 2];          // between your table and the big pizza
const YM = [(YOU.x + YTX) / 2, 1.0, (YOU.z + YTZ) / 2];          // between you and your table
const CAM = [
  { t: 0, tg: [2.5, 1.2, 1.1], d: 19.5, az: -101, el: 24, dn: 5 },                                 // frame 0: the terrace and the pizzeria, people at every table
  { t: 1.45, tg: [2.3, 1.15, 1.3], d: 17.5, az: -100, el: 25, dn: 5.5, mv: 1 },
  { t: T.big1 + 0.1, tg: [1.9, 1.1, 1.6], d: 13.5, az: -99, el: 27, dn: 7 },
  { t: T.turn + 0.05, tg: [1.7, 1.25, 1.6], d: 9.0, az: -100, el: 30, dn: 10.5, mv: 1 },          // your two, their one
  { t: T.turn + 1.35, tg: BT, d: 17.5, az: -98, el: 8, dn: 1.5, mv: 1 },                          // the turn: the menu board is a price chart
  { t: T.why, tg: BT, d: 16.8, az: -97, el: 8, dn: 1.5 },
  { t: T.why + 1.15, tg: TT, d: 8.9, az: -97, el: 50, dn: 5.5, mv: 1 },                            // down over the tables: your two against their one
  { t: T.b5, tg: TT, d: 8.6, az: -96, el: 53, dn: 5.5 },
  { t: T.b6 - 0.55, tg: [TT[0], TT[1], TT[2] + 0.05], d: 8.4, az: -95, el: 55, dn: 5.5 },
  { t: T.b6 + 0.3, tg: [3.4, 2.4, -2.4], d: 15.5, az: -99, el: 30, dn: 4, mv: 2 },                // up over the square: the board comes in on the left
  { t: T.b6 + 1.15, tg: BT, d: 15.2, az: -97, el: 7, dn: 1.0, mv: 3 },                             // your money on the board
  { t: T.rehook, tg: BT, d: 14.2, az: -96, el: 7, dn: 1.0 },
  { t: T.rehook + 0.9, tg: [BX, BY + 0.6, BZ], d: 10.8, az: -84, el: 15, dn: 1.0, mv: 1 },           // rehook: the music stops, the camera swings in low and close on the crash
  { t: T.bounce + 0.4, tg: [BX, BY + 0.5, BZ], d: 10.2, az: -86, el: 13, dn: 1.0 },
  { t: T.b10 + 0.15, tg: BT, d: 13.4, az: -97, el: 6, dn: 0.5, mv: 3 },                             // a quarter gone
  { t: T.b11 - 0.15, tg: BT, d: 13.0, az: -97, el: 6, dn: 0.5 },
  { t: T.b11 + 1.0, tg: YM, d: 7.6, az: -124, el: 25, dn: 8.5, mv: 1 },                              // the hit: you (turning to us) and your table, the panel above
  { t: T.b12, tg: YM, d: 7.2, az: -122, el: 26, dn: 8.5 },
  { t: T.b12 + 1.3, tg: [YM[0] + 0.1, YM[1], YM[2] + 0.05], d: 6.5, az: -120, el: 30, dn: 10, mv: 1 },   // dusk: you and your pizzas, slice by slice, the card above
  { t: DUR + 0.4, tg: [YM[0] + 0.1, YM[1], YM[2] + 0.05], d: 6.2, az: -118, el: 31, dn: 10 },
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

// ───────────────────────── overlay (captions, labels, panels)
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
.bub{box-sizing:border-box;text-align:center;font:800 40px/1 'JBM',monospace;letter-spacing:-1px;color:#1C2A4A;background:#fff;border:4px solid #F7A600;padding:12px 18px 10px;border-radius:18px;box-shadow:0 0 0 4px rgba(247,166,0,.35),0 10px 24px rgba(5,7,20,.35);}
.bub::after{content:'';position:absolute;left:50%;bottom:-13px;margin-left:-11px;border:11px solid transparent;border-bottom:0;border-top:14px solid #F7A600;}
.bub .ok{font:900 34px/1 'Figtree',sans-serif;color:#2FA36A;margin-left:8px;vertical-align:2px;} .bub .no{font:900 34px/1 'Figtree',sans-serif;color:#E2473C;margin-left:8px;vertical-align:2px;}
.bub small{display:block;margin:6px auto 0;width:max-content;font:800 16px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#1C1300;background:#F7A600;border-radius:8px;padding:5px 8px 4px;}
.sz{font:800 32px/1 'JBM',monospace;color:#1C2A4A;background:#FFFDF5;border:3px solid rgba(20,24,40,.25);padding:9px 14px 7px;border-radius:12px;box-shadow:0 8px 20px rgba(5,7,20,.3);}
.sz.big{background:#FFC84A;border-color:#F7A600;color:#1C1300;}
.pnl{width:920px;box-sizing:border-box;padding:26px 36px 22px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.pnl .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#FFD27A;}
.pnl svg{display:block;margin:14px auto 0;overflow:visible;}
.pnl .src{margin-top:12px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);}
.hit{width:920px;box-sizing:border-box;padding:24px 34px 22px;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.hit .r{display:grid;grid-template-columns:300px 80px 1fr;align-items:center;column-gap:10px;padding:10px 0;}
.hit .r + .r{border-top:2px solid rgba(255,225,160,.25);}
.hit .r svg{display:block;overflow:visible;}
.hit .r .ar{font:900 54px/1 'Figtree',sans-serif;color:rgba(255,255,255,.7);text-align:center;}
.hit .r .w{font:800 30px/1.1 'Figtree',sans-serif;color:#fff;text-align:left;} .hit .r .w b{display:block;font:800 66px/1 'JBM',monospace;color:#FFC84A;margin-top:6px;}
.hit .r .w b.red{color:#FF6B5B;}
.big{font:800 120px/1 'JBM',monospace;letter-spacing:-3px;color:#FFC84A;text-shadow:0 0 30px rgba(5,7,20,.85),0 6px 0 rgba(5,7,20,.6);}
` }));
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
  chunks.forEach(c => { c.s = c.ws[0].s - 0.12; c.e = c.ws[c.ws.length - 1].e; });     // 0.12 s early, so no caption changes on a segment join (32.0 s)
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
banEl = BAN ? mk('ban', (BAN.sub ? `<div class="s">${BAN.sub}</div>` : '') + `<div class="n">${BAN.lines.map(mark).join('\n')}</div>`) : null;
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', 'same mistake · your trades');
const youTag = mk('tag am', 'you');
const youBub = mk('bub', '');
const SZ = [mk('sz', '2 × 12″'), mk('sz big', '18″')];
// the pizza panel: two 12-inch against one 18-inch, in square inches; then the width (x1.5) and the pizza (x2.25)
const pzP = mk('pnl', `<div class="t">pizza, in square inches</div>`
  + `<svg width="820" height="330" viewBox="-410 -175 820 350">`
  + `<g class="sm"><circle cx="-275" cy="-6" r="80" fill="#E2A45A"/><circle cx="-275" cy="-6" r="67" fill="#F6D27A"/><circle cx="-105" cy="-6" r="80" fill="#E2A45A"/><circle cx="-105" cy="-6" r="67" fill="#F6D27A"/>`
  + `<text x="-190" y="-108" fill="#fff" font-family="Figtree" font-weight="800" font-size="34" text-anchor="middle">two 12″</text>`
  + `<text class="n1" x="-190" y="132" fill="#FFFFFF" font-family="JBM" font-weight="800" font-size="50" text-anchor="middle">226</text></g>`
  + `<g class="bg"><circle cx="200" cy="-6" r="120" fill="#E2A45A"/><circle cx="200" cy="-6" r="101" fill="#F6D27A"/>`
  + `<text x="200" y="-148" fill="#FFC84A" font-family="Figtree" font-weight="800" font-size="34" text-anchor="middle">one 18″</text>`
  + `<text class="n2" x="200" y="160" fill="#3BE08E" font-family="JBM" font-weight="800" font-size="50" text-anchor="middle">254 ✓</text></g>`
  + `<g class="wd" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"><line x1="-355" y1="-6" x2="-195" y2="-6"/><line x1="80" y1="-6" x2="320" y2="-6"/><path d="M-343,-16 L-355,-6 L-343,4 M-207,-16 L-195,-6 L-207,4 M92,-16 L80,-6 L92,4 M308,-16 L320,-6 L308,4" fill="none"/></g>`
  + `<g class="wl"><rect x="130" y="-62" width="140" height="44" rx="10" fill="#1C2A4A"/><text x="200" y="-30" fill="#FFFFFF" font-family="JBM" font-weight="800" font-size="30" text-anchor="middle">×1.5 wide</text></g>`
  + `<g class="ar"><clipPath id="cb"><circle cx="200" cy="-6" r="101"/></clipPath><g clip-path="url(#cb)">` + [...Array(81).keys()].map(i => `<rect x="${(99 + (i % 9) * 22.5).toFixed(1)}" y="${(-107 + Math.floor(i / 9) * 22.5).toFixed(1)}" width="19" height="19" rx="3" fill="#FFC84A" opacity="0" class="q"/>`).join('') + `</g>`
  + `<rect x="120" y="16" width="160" height="48" rx="10" fill="#F7A600"/><text x="200" y="50" fill="#1C1300" font-family="JBM" font-weight="800" font-size="31" text-anchor="middle">×2.25 pizza</text></g>`
  + `</svg><div class="src">square inches: area = π × radius² · eyes judge by width: Krider, Raghubir &amp; Krishna, Marketing Science 2001</div>`);
const pzSm = pzP.querySelector('.sm'), pzBg = pzP.querySelector('.bg'), pzN1 = pzP.querySelector('.n1'), pzN2 = pzP.querySelector('.n2'), pzWd = pzP.querySelector('.wd'), pzWl = pzP.querySelector('.wl'), pzAr = pzP.querySelector('.ar'), pzQ = [...pzP.querySelectorAll('.q')], pzT = pzP.querySelector('.t');
// the hit: twice the width, four times the pizza; twice the swing, four times the loss
const tiles = (n, s, col, x0, y0) => { let h = ''; const k = Math.round(Math.sqrt(n)); for (let i = 0; i < n; i++) h += `<rect x="${x0 + (i % k) * s}" y="${y0 + Math.floor(i / k) * s}" width="${s - 6}" height="${s - 6}" rx="6" fill="${col}"/>`; return h; };
const hitP = mk('hit', `<div class="r ra"><svg width="300" height="150" viewBox="0 0 300 150"><circle cx="60" cy="90" r="34" fill="#E2A45A"/><circle cx="60" cy="90" r="28" fill="#F6D27A"/><circle cx="205" cy="75" r="68" fill="#E2A45A"/><circle cx="205" cy="75" r="57" fill="#F6D27A"/></svg><div class="ar">→</div><div class="w">twice the width<b>4× pizza</b></div></div>`
  + `<div class="r rb"><svg width="300" height="150" viewBox="0 0 300 150">${tiles(1, 46, '#FF6B5B', 34, 70)}<text x="57" y="140" fill="#fff" font-family="JBM" font-weight="800" font-size="24" text-anchor="middle">±10%</text>${tiles(4, 46, '#FF6B5B', 168, 24)}<text x="214" y="140" fill="#fff" font-family="JBM" font-weight="800" font-size="24" text-anchor="middle">±20%</text></svg><div class="ar">→</div><div class="w">twice the swing<b class="red">4× loss</b></div></div>`);
const hitA = hitP.querySelector('.ra'), hitB = hitP.querySelector('.rb');
const rehookChip = mk('chip am', 'feels like proof');
const bigQ = mk('big', '−25%');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = "Pizza: area = π × radius²; 254 vs 226 sq in (Mental Floss, Cambridge Mathematics, 2019); eyes judge size by width\n(Krider, Raghubir & Krishna, Marketing Science 2001). Swings: our arithmetic, fees left out. The chart is made up. Not advice.";
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setHTML = (e, s) => { if (e.innerHTML !== s) e.innerHTML = s; };
const op = (e, o) => { const s = o.toFixed(3); if (e.style.opacity !== s) e.style.opacity = s; };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.7, 0.01, 0.3), 1);
  { const p = proj(YOU.x, 2.0, YOU.z); putW(youTag, p, win(t, -1, T.sure - 0.05, 0.01, 0.15), 1); }
  // your bubble: sure two beat one, crossed out when the numbers land
  { const p = proj(YOU.x, 2.4, YOU.z), o = win(t, T.sure, T.turn + 0.3, 0.2, 0.25);
    setHTML(youBub, `2 &gt; 1<span class="${t < T.more4 + 0.3 ? 'ok' : 'no'}">${t < T.more4 + 0.3 ? '✓' : '✗'}</span><small>you</small>`);
    const dist = camera.position.distanceTo(_v.set(YOU.x, 2.0, YOU.z)), sc = Math.min(1.2, Math.max(0.7, 13 / dist)) * pop(t, T.sure, 0.3);
    place(youBub, c01((p[0] - 170) / 740) * 740 + 170, Math.min(1500, Math.max(YMIN, p[1])), p[2] ? o : 0, sc, '-50%', '-100%'); }
  // size tags over the three pizzas (from when they land until the money comes in)
  [[YTX + 0.1, YTZ, LAND[1] + 0.1, 0.32], [NTX, NTZ, LAND[2] + 0.12, 0.5]].forEach(([x, z, t0, hy], i) => { const p = proj(x, TOPY + hy, z);
    const o = win(t, t0, T.money - 0.2, 0.15, 0.3) * (t > T.turn + 0.5 && t < T.why + 0.9 ? 0 : 1);
    putW(SZ[i], p, o, pop(t, t0, 0.3) * Math.min(0.85, Math.max(0.6, 8 / camera.position.distanceTo(_v.set(x, 1, z)))), YMIN, 1580); });
  put(chipA, W / 2, 472, win(t, T.mistake, T.why - 0.05, 0.2, 0.2), pop(t, T.mistake));
  // chips (one line that says where we are)
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.money, T.rehook - 0.15, 'your money · up and down'], [T.b11 + 0.1, T.maybe1 - 0.2, 'pizza · <b>width × width</b> · loss · <b>swing × swing</b>']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setHTML(chip, ct); put(chip, W / 2, 472, co, cp);
  // the pizza panel
  { const o = win(t, T.inch18 - 0.05, T.b6 - 0.1, 0.25, 0.25);
    op(pzBg, seg(t, T.inch18 - 0.05, T.inch18 + 0.25)); op(pzSm, seg(t, T.inch12 - 0.15, T.inch12 + 0.15));
    setTxt(pzN1, Math.round(226 * eo(seg(t, T.inch12, T.inch12 + 0.6))) + ' in²'); setTxt(pzN2, Math.round(254 * eo(seg(t, T.inch18 + 0.1, T.inch18 + 0.8))) + ' in²' + (t > T.more4 + 0.2 ? ' ✓' : ''));
    op(pzWd, seg(t, T.width5 - 0.1, T.width5 + 0.2)); op(pzWl, win(t, T.width5 + 0.05, T.times5 - 0.1, 0.2, 0.2));
    const qa = seg(t, T.times5 - 0.05, T.width5b + 0.5); op(pzAr, seg(t, T.times5 - 0.15, T.times5));
    pzQ.forEach((q, i) => { const s2 = (qa * 81 > i ? 0.95 : 0).toFixed(2); if (q.getAttribute('opacity') !== s2) q.setAttribute('opacity', s2); });
    setTxt(pzT, t < T.b5 ? 'pizza, in square inches' : 'your eye reads the width');
    put(pzP, W / 2, 560, o, pop(t, T.inch18 - 0.05), '-50%', '0%'); }
  // the rehook chip, the quarter
  put(rehookChip, W / 2, 412, win(t, T.even - 0.3, T.b10 + 0.3, 0.18, 0.2), pop(t, T.even - 0.3));
  { const p = proj(BX - 0.3, BY + 1.6, BZ + 0.9); putW(bigQ, p, win(t, T.quarter + 0.05, T.b11 - 0.25, 0.15, 0.2), pop(t, T.quarter + 0.05, 0.35), 620); }
  // the hit
  { const o = win(t, T.twice1 - 0.05, T.maybe1 - 0.1, 0.25, 0.25); op(hitA, seg(t, T.twice1 - 0.05, T.twice1 + 0.25)); op(hitB, seg(t, T.twice2 - 0.05, T.twice2 + 0.25));
    put(hitP, W / 2, 620, o, pop(t, T.twice1 - 0.05), '-50%', '0%'); }
  // the end
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 760, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
const EAT = [T.eating, T.slice1, T.by, T.slice2, T.slice2 + 0.35, T.slice2 + 0.7];     // your slices go, one by one, on the last words
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  // people: a little life
  for (const p of PEOPLE) {
    if (p === walker || p === WAITER) continue;
    p.g.position.y = Math.abs(Math.sin(t * 2.2 + p.ph)) * 0.025;
    p.g.children[0].rotation.z = -0.04 * Math.sin(t * 1.6 + p.ph);
  }
  { const [wx, wz] = walkerAt(t); walker.g.position.set(wx, Math.abs(Math.sin(t * 8)) * 0.06, wz); walker.g.rotation.y = -Math.PI / 2; walker.g.visible = wz < 10; }
  { const [x, z, moving, ry] = waiterAt(t); WAITER.g.position.set(x, moving ? Math.abs(Math.sin(t * 9)) * 0.06 : 0, z); WAITER.g.rotation.y = moving ? ry : Math.atan2(-(YTZ - z), YTX - x);
    TRAY.position.set(x + 0.3 * Math.cos(-WAITER.g.rotation.y), 1.62, z + 0.3 * Math.sin(-WAITER.g.rotation.y)); TRAY.visible = t < T.big1 + 0.05; }
  { const a0 = Math.atan2(-(YTZ - YOU.z), YTX - YOU.x) + 0.2 * Math.sin(t * 0.8), a1 = Math.atan2(-(-0.53), -0.85), k = eio(seg(t, T.b11 + 0.3, T.b11 + 1.3));   // you turn to face us for the ending
    YOU.g.rotation.y = lerp(a0, a1 > a0 + Math.PI ? a1 - 2 * Math.PI : a1 < a0 - Math.PI ? a1 + 2 * Math.PI : a1, k); }
  YOU_MAT.emissiveIntensity = 0.12 + 0.5 * night; youLight.intensity = 22 * night; termLight.intensity = 34 * night; boardLight.intensity = 10 * night;
  BULB_M.color.setRGB(1, 0.82 + 0.08 * night, 0.5 + 0.2 * night).multiplyScalar(0.75 + 0.6 * night);
  youRing.scale.setScalar(1.2 + 0.08 * Math.sin(t * 5));
  // the pizzas land (from above, with a little bounce); at the end yours go slice by slice
  [MY[0], MY[1], BIG].forEach((pz, i) => { const t0 = LAND[i], u = seg(t, t0 - 0.28, t0); pz.g.visible = t > t0 - 0.28;
    const bo = t > t0 ? 0.06 * Math.max(0, Math.sin((t - t0) * 18)) * Math.exp(-(t - t0) * 7) : 0;
    pz.g.position.set(pz.home[0], pz.home[1] + (1 - u * u) * 1.1 + bo, pz.home[2]); pz.g.rotation.y = 0.3 * i; });
  MY.forEach((pz, j) => pz.slices.forEach((sl, k) => { const i = k * 2 + j, te = i < EAT.length ? EAT[Math.min(i, EAT.length - 1)] : 99, u = seg(t, te, te + 0.4);
    sl.visible = u < 1; const a = k * Math.PI / 4 + Math.PI / 8; sl.position.set(Math.sin(a) * 0.5 * u, 0.6 * Math.sin(Math.PI * u), Math.cos(a) * 0.5 * u); sl.scale.setScalar(1 - 0.6 * u); }));
  // the chef spins and tosses the dough; steam from the chimney
  { const toss = (t * 0.9) % 1, up = toss < 0.45 ? Math.sin(Math.PI * toss / 0.45) * 0.9 : 0; DOUGH.position.set(CHEF.x - 0.35, 2.2 + up, CHEF.z); DOUGH.rotation.set(0.15 * Math.sin(t * 3), t * 9, 0.1 * Math.cos(t * 4)); }
  for (const p of STEAM) { const u = ((t * 0.25 + p.ph) % 1); p.m.position.set(9.8 - u * 0.8, 6.8 + u * 4.5, -3.1 + Math.sin(u * 6 + p.ph * 9) * 0.5); p.m.scale.setScalar(0.5 + u * 1.6); p.m.material.opacity = 0.55 * (1 - u); }
  ovenLight.intensity = 16 + 4 * Math.sin(t * 7) + 3 * Math.sin(t * 11.3);
  drawBoard(t);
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
  const boxes = [[5.9, 12.2, -4.7, 4.7, 0, 6.8, 'pizzeria'], [BX - 0.1, BX + 0.5, BZ - 2.6, BZ + 2.6, 0, BY + BHm / 2 + 0.7, 'board']];
  for (const [x, z, r] of Object.values(TAB)) boxes.push([x - r, x + r, z - r, z + r, 0, 2.9, 'table']);
  for (const p of PEOPLE) if (p !== walker && p !== WAITER) boxes.push([p.x - 0.35, p.x + 0.35, p.z - 0.35, p.z + 0.35, 0, 1.9, p.you ? 'you' : 'person']);
  for (const [x, z] of POLES) boxes.push([x - 0.15, x + 0.15, z - 0.15, z + 0.15, 0, 4.1, 'pole']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (c.x > x0 - 0.7 && c.x < x1 + 0.7 && c.z > z0 - 0.7 && c.z < z1 + 0.7 && c.y > y0 - 0.7 && c.y < y1 + 0.7) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', land: LAND.map(r3), eat: EAT.map(r3),
  toss: [...Array(Math.ceil(DUR * 0.9)).keys()].map(i => r3(i / 0.9 + 0.45 / 0.9)).filter(x => x < T.turn),
  tiles: [...Array(81).keys()].map(i => r3(T.times5 - 0.05 + (i / 81) * (T.width5b + 0.55 - T.times5))).filter((x, i) => i % 9 === 0),
  sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '900 92px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '800 30px Inter', '500 18px Inter', '900 80px Fraunces', '900 150px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree'].map(f => document.fonts.load(f)))).then(() => { drawSigns(); fitHook(); renderAt(0); window.__ready = true; });
