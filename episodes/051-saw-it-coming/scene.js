// Saw It Coming (episode 51, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video, a fan zone on a town square in front of a big square screen. The picture changes meaning, not place:
// the screen shows the match, then the chart you trade, then a year of coin flips; the fans' prediction cards flip when memory rewrites.
import * as THREE from 'three';
import { SKIN, rng, GB, person, house, bushTree, strut, BIGCOIN } from './kit.js';

// ───────────────────────── basics
const W = 1080, H = 1920, QP = new URLSearchParams(location.search);
const TIM = window.TIMING;
const S = i => TIM.sentences[i - 1].s, E = i => TIM.sentences[i - 1].e;
const strip = s => s.replace(/[.,?!]/g, '').toLowerCase();
function wt(si, text, nth = 0) { const ws = TIM.words.filter(w => w.si === si && strip(w.t) === strip(text)); if (!ws[nth]) throw new Error('no word ' + si + ' ' + text); return ws[nth].s; }
const DUR = TIM.duration + 1.25; window.DUR = DUR;
const c01 = x => x < 0 ? 0 : x > 1 ? 1 : x, lerp = (a, b, u) => a + (b - a) * u;
const sm = (a, b, x) => { const u = c01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eo = x => 1 - Math.pow(1 - x, 3);
const back = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const seg = (t, a, b) => c01((t - a) / (b - a));
const win = (t, a, b, fi = .25, fo = .25) => Math.min(seg(t, a, a + fi), 1 - seg(t, b, b + fo));
const R = rng(20261207);
const OPEN = Object.assign({ words: 'scene', text: 'banner', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
// text: banner → the headline sits at y 205-430 for the whole video; everything else in the top band moves down by SH so nothing sits under it.
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  whistle: wt(1, 'whistle') - 0.08,                                             // the screen: full time
  beat2: 1.5,                                                                   // the second event: the crowd goes up, confetti
  says: wt(1, 'says') - 0.05, saw: wt(1, 'saw') - 0.05, coming: wt(1, 'coming') - 0.05,
  turn: S(2) - 0.05, same: wt(2, 'same') - 0.1, chart: wt(2, 'chart') - 0.12, trade: wt(2, 'trade') - 0.1,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, ending4: wt(4, 'ending') - 0.1, memory: wt(4, 'memory') - 0.1, rewrites: wt(4, 'rewrites') - 0.1, expected: wt(4, 'expected') - 0.1,
  b5: S(5) - 0.05, study: wt(5, 'study') - 0.1, told: wt(5, 'told') - 0.1, four: wt(5, 'four') - 0.1, happened: wt(5, 'happened') - 0.1, likely: wt(5, 'likely') - 0.1,
  b6: S(6) - 0.05, never: wt(6, 'never') - 0.1, noticed: wt(6, 'noticed') - 0.1,
  b7: S(7) - 0.05, ending7: wt(7, 'ending') - 0.1, top7: wt(7, 'top') - 0.1, obvious7: wt(7, 'obvious') - 0.1,
  rehook: S(8) - 0.05, proof: wt(8, 'proof') - 0.1, next: wt(8, 'next') - 0.1,
  isnt: S(9) - 0.05,
  b10: S(10) - 0.05, coin: wt(10, 'coin') - 0.12, dozen: wt(10, 'dozen') - 0.1, highs: wt(10, 'highs') - 0.1,
  b11: S(11) - 0.05, only: wt(11, 'only') - 0.1, top11: wt(11, 'top') - 0.1, before: wt(11, 'before') - 0.1, drop11: wt(11, 'drop') - 0.1, alike: wt(11, 'alike') - 0.1,
  b12: S(12) - 0.05, winner: wt(12, 'winner') - 0.1, after2: wt(12, 'after', 1) - 0.1, top12: wt(12, 'top') - 0.1,
  b13: S(13) - 0.05, maybe1: wt(13, 'maybe', 0) - 0.1, missed: wt(13, 'missed') - 0.1, maybe2: wt(13, 'maybe', 1) - 0.1, afterwards: wt(13, 'afterwards') - 0.1,
  end: E(13),
};
T.use = T.end + 0.3; T.walk0 = T.coin + 0.25; T.walk1 = T.dozen + 0.55;          // the year of coin flips draws itself from "coin" to just after "dozen"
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
  NIGHT: P(0x070B24, 0x141C4B, 0x30326A, 0x262A5E, 0xB4C2FF, 2.1, 0x5567C4, 0x3A3048, 1.55, 1, 1, 250, 42, 0xFFF4D6, 30),
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 236, 54, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.5, 0, 0.1, 246, 26, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.6, 0xA98AC0, 0x8A5A44, 1.2, 0.12, 0.5, 256, 10, 0xFFB060, 50),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.7, 0x5A62B0, 0x3A2A40, 1.15, 0.65, 0.85, 252, 36, 0xFFF4D6, 30),
};
// the evening of the match: bright at the final whistle, golden while the charts come up, sunset on the coin flips, dusk on the last line
const SKY = [[0, 'DAY'], [T.b5, 'DAY'], [T.b7 + 1.0, 'GOLDEN'], [T.b10, 'GOLDEN'], [T.b11 + 1.5, 'SUNSET'], [T.b12 + 2.5, 'SUNSET'], [T.b13 + 0.8, 'DUSK'], [DUR + 1, 'DUSK']];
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
const GLOWTX = radial('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)');
const orbM = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false, depthWrite: false });
const orb = new THREE.Mesh(new THREE.CircleGeometry(1, 28), orbM); scene.add(orb);
const haloM = new THREE.MeshBasicMaterial({ map: radial('rgba(255,255,255,0.55)', 'rgba(255,255,255,0)'), transparent: true, fog: false, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending });
const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), haloM); scene.add(halo);

// ───────────────────────── the square: paving, the houses round it, trees, a food kiosk, barriers in front of the screen, string lights
const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xD9CCB4 })); ground.receiveShadow = true; scene.add(ground);
const world = new GB();
world.box(44, 0.02, 34, 0xCDBFA4, 4, 0.01, 0);                                                    // the square's own paving
for (let i = -11; i <= 13; i++) world.box(0.06, 0.03, 34, 0xBFAF92, i * 1.8 + 4, 0.02, 0);
for (let k = -9; k <= 9; k++) world.box(44, 0.03, 0.06, 0xBFAF92, 4, 0.02, k * 1.8);
// barriers in front of the screen, and two confetti cannons
{ const c = 0xC9CED6, d = 0x9AA2AE; for (let z = -11.0; z <= 11.01; z += 2.2) { world.box(0.06, 1.1, 0.06, c, 13.6, 0.55, z); world.box(0.5, 0.05, 0.06, d, 13.6, 0.03, z); }      // crowd barriers along the front
  world.box(0.06, 0.06, 22, c, 13.6, 1.08, 0); world.box(0.05, 0.05, 22, c, 13.6, 0.22, 0); for (let z = -10.8; z <= 10.8; z += 0.22) world.box(0.03, 0.84, 0.03, c, 13.6, 0.65, z); }
for (const z of [-7.2, 7.2]) { world.cyl(0.28, 0.32, 1.0, 8, 0x3A3F4A, 15.2, 0.5, z); world.cyl(0.2, 0.24, 1.3, 8, 0x5A5F6A, 15.0, 1.4, z, 0, 0, 0.5); }
// a food kiosk on the left of the square
world.box(3.4, 2.4, 2.4, 0xF3E9D6, -2, 1.2, -14.2); world.box(3.8, 0.3, 3.0, 0xD9664A, -2, 2.55, -14.0); world.box(3.0, 0.9, 0.1, 0x3A4458, -2, 1.6, -12.98); world.box(3.6, 0.12, 0.7, 0xE9DFC8, -2, 1.0, -12.75);
for (let k = 0; k < 6; k++) world.box(0.5, 0.5, 0.06, [0xF2B134, 0xE4572E, 0x8FB339][k % 3], -3.25 + k * 0.5, 2.2, -12.96);
scene.add(world.mesh());
// the houses that frame the square (fronts toward it) and trees
for (const [x, z, col, roof, f, w] of [[-16, -21, 0xB8644A, 0x4A4E5E, 1, 10], [-4, -21.5, 0xD9B48A, 0x5A3E36, 1, 9], [8, -21, 0x9FB4C8, 0x3E4656, 1, 10], [20, -20.5, 0xE6D2B0, 0x7A4A3A, 1, 9],
  [-16, 21, 0xC9A87A, 0x5A3E36, -1, 10], [-4, 21.5, 0xA8C0A0, 0x4A4E5E, -1, 9], [8, 21, 0xE0B8A0, 0x6A3E36, -1, 10], [20, 20.5, 0xB8C8D8, 0x4A4E5E, -1, 9]]) {
  const m = house(w, 8.2, 7, { color: col, roof, front: f, rand: rng(Math.round(x * 7 + z * 3 + 500)) }); m.position.set(x, 0, z); scene.add(m);
}
for (const [x, z, col] of [[-27, -9, 0xD9B48A], [-27, 2, 0xB8644A], [-27, 12, 0xA8C0A0]]) { const m = house(10, 9, 7, { color: col, roof: 0x4A4E5E, front: 1, rand: rng(Math.round(z * 11 + 77)) }); m.position.set(x, 0, z); m.rotation.y = Math.PI / 2; scene.add(m); }
for (const [x, z, h] of [[-12, -15.5, 5.6], [12, -16, 6.2], [-12, 16, 6.0], [12, 16.2, 5.8], [30, -12, 8], [30, 12, 8], [-20, -30, 8], [-20, 30, 8]]) { const m = bushTree(h, R); m.position.set(x, 0, z); scene.add(m); }
// string lights over the crowd: poles round the edge, bulbs along sagging lines
const BULBS = [];
{ const poles = [[-7, -9.6], [-7, 9.6], [12.4, -9.6], [12.4, 9.6], [2.7, -10.2], [2.7, 10.2]], pb = new GB();
  for (const [x, z] of poles) pb.cyl(0.07, 0.09, 5.0, 6, 0x6A5040, x, 2.5, z);
  scene.add(pb.mesh());
  const wire = new GB();
  for (const [a, b] of [[0, 4], [4, 2], [1, 5], [5, 3], [0, 5], [4, 3], [1, 4], [5, 2]]) { const A = poles[a], B = poles[b]; const n = Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / 1.1); let prev = [A[0], 4.95, A[1]];
    for (let k = 1; k <= n; k++) { const u = k / n, p = [lerp(A[0], B[0], u), 4.95 - Math.sin(Math.PI * u) * 0.9, lerp(A[1], B[1], u)]; strut(wire, prev, p, 0.018, 0x2A2420, 3); if (k < n) BULBS.push([p[0], p[1] - 0.12, p[2]]); prev = p; } }
  const wm = wire.mesh(); wm.castShadow = false; scene.add(wm); }
const bulbs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.075, 0), new THREE.MeshBasicMaterial({ color: 0xFFE6A8, toneMapped: false }), BULBS.length); { const m4 = new THREE.Matrix4(); BULBS.forEach((p, i) => bulbs.setMatrixAt(i, m4.makeTranslation(p[0], p[1], p[2]))); } scene.add(bulbs);
const bulbGlow = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: GLOWTX, color: 0xFFC870, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, toneMapped: false }), BULBS.length); scene.add(bulbGlow);

// ───────────────────────── the big square screen at the front (+x), facing the crowd. Its picture is a canvas drawn every frame.
const SX = 22, SY = 7.6, SW = 10.4, SHh = 10.4, CW = 1024, CHh = 1024;
{ const b = new GB(); b.box(1.0, SHh + 1.2, SW + 1.2, 0x161A26, SX + 0.55, SY, 0);                          // the screen's case
  for (const z of [-SW / 2 - 1.0, SW / 2 + 1.0]) { b.box(0.7, SY + SHh / 2 + 1.6, 0.7, 0x5A5F66, SX + 0.6, (SY + SHh / 2 + 1.6) / 2, z); b.box(2.4, 0.3, 1.6, 0x4A4E58, SX + 0.6, 0.15, z); }   // the truss legs
  b.box(0.8, 0.6, SW + 2.8, 0x5A5F66, SX + 0.6, SY + SHh / 2 + 1.3, 0);
  for (const z of [-SW / 2 - 2.6, SW / 2 + 2.6]) { b.box(1.4, 2.8, 1.4, 0x22252E, SX - 0.4, 1.4, z); b.cyl(0.4, 0.4, 0.1, 10, 0x3A3F4A, SX - 1.12, 1.9, z, 0, 0, Math.PI / 2); b.cyl(0.3, 0.3, 0.1, 10, 0x3A3F4A, SX - 1.12, 0.8, z, 0, 0, Math.PI / 2); }   // speakers
  scene.add(b.mesh()); }
const scv = document.createElement('canvas'); scv.width = CW; scv.height = CHh; const sx = scv.getContext('2d');
const stex = new THREE.CanvasTexture(scv); stex.colorSpace = THREE.SRGBColorSpace; stex.anisotropy = 8;
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SW, SHh), new THREE.MeshBasicMaterial({ map: stex, toneMapped: false })); screen.position.set(SX - 0.02, SY, 0); screen.rotation.y = -Math.PI / 2; scene.add(screen);
const scrGlow = new THREE.Mesh(new THREE.PlaneGeometry(SW * 1.9, SHh * 1.9), new THREE.MeshBasicMaterial({ map: GLOWTX, color: 0x9FC4FF, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); scrGlow.position.set(SX + 0.4, SY, 0); scrGlow.rotation.y = -Math.PI / 2; scene.add(scrGlow);
const onScreen = (px, py) => [SX - 0.1, SY + SHh / 2 - py / CHh * SHh, -SW / 2 + px / CW * SW];      // a canvas point → the world

// the charts. CH1: the old chart (a rise, a clear top, the drop after it). WALK: a year of coin flips with exactly 12 new highs, its top 55-75% of the way in.
const CH1 = []; { const rr = rng(4242); let n = 90; for (let i = 0; i < n; i++) { const u = i / (n - 1), base = u < 0.64 ? 0.18 + 0.66 * Math.pow(u / 0.64, 1.25) : 0.84 - 0.55 * Math.pow((u - 0.64) / 0.36, 0.8); CH1.push(base + (rr() - 0.5) * 0.06 + (i === 57 ? 0.06 : 0)); } }
const PK1 = CH1.indexOf(Math.max(...CH1));
const FUT = []; { const rr = rng(99); for (let k = 0; k < 14; k++) { const p = []; let v = 0; for (let i = 0; i < 36; i++) { v += (rr() - 0.5) * 0.05 + (rr() < 0.5 ? -0.012 : 0.012); p.push(v); } FUT.push(p); } }
let WALK = null, HIGHS = [];
for (let seed = 1; seed < 20000 && !WALK; seed++) {
  const rr = rng(seed * 7919), w = [0]; let s = 0, hi = 0; const hs = [];
  for (let d = 1; d <= 365; d++) { s += rr() < 0.5 ? -1 : 1; w.push(s); if (s > hi) { hi = s; hs.push(d); } }
  const top = hs[hs.length - 1], mn = Math.min(...w);
  if (hs.length === 12 && top > 365 * 0.55 && top < 365 * 0.75 && w[365] <= 12 - 14 && mn > -14 && hs[0] < 20 && hs[5] < 150) { WALK = w; HIGHS = hs; }
}
if (!WALK) throw new Error('no coin-flip year found');
const WTOP = HIGHS[HIGHS.length - 1], WMIN = Math.min(...WALK), WMAX = 12;

// ───────────────────────── the crowd: rows facing the screen (+x). Some hold a prediction card (blue or red); some wave a flag.
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const BLU = 0x2F6FD8, RED = 0xD8423A, NEUT = [0xE8E2D0, 0x5E6B7A, 0x4C9A62, 0x7A4FA0, 0x2FA39A];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const YOU = { x: 7.6, z: 0.6, h: 1.75 };
const FANS = [];
{ const rr = rng(51);
  for (let r = 0; r < 8; r++) for (let c = 0; c < 12; c++) {
    const x = 11.0 - r * 1.55 + (rr() - 0.5) * 0.5, z = -7.4 + c * 1.35 + (r % 2) * 0.55 + (rr() - 0.5) * 0.4;
    if (Math.hypot(x - YOU.x, z - YOU.z) < 1.3 || (x > YOU.x - 0.5 && x < YOU.x + 5 && Math.abs(z - YOU.z) < 1.75) || rr() < 0.12 || Math.abs(z) > 8.4) continue;
    const team = rr() < 0.5 ? 'B' : rr() < 0.7 ? 'R' : 'N', s = 0.94 + rr() * 0.12;
    const o = { robe: team === 'B' ? BLU : team === 'R' ? RED : NEUT[Math.floor(rr() * NEUT.length)], skin: SKIN[Math.floor(rr() * SKIN.length)], short: HAIR[Math.floor(rr() * HAIR.length)], s };
    if (rr() < 0.4) { delete o.short; o.hair = HAIR[Math.floor(rr() * HAIR.length)]; }
    const m = person(o); m.position.set(x, 0, z); m.rotation.y = (rr() - 0.5) * 0.3; scene.add(m);
    FANS.push({ x, z, m, team, h: 1.75 * s, ph: rr() * 6.28, card: null, flag: null });
  }
}
// prediction cards (what each expected at kickoff): half blue, half red. The red ones flip to blue when memory rewrites.
const CARD_G = new THREE.BoxGeometry(0.05, 0.5, 0.72), STICK_G = new THREE.CylinderGeometry(0.025, 0.025, 1.0, 5);
const stickMat = new THREE.MeshLambertMaterial({ color: 0x8A6A4A });
function mkCard(f, col) { const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: col, toneMapped: false }); const st = new THREE.Mesh(STICK_G, stickMat); st.position.y = -0.55; const cd = new THREE.Mesh(CARD_G, mat); g.add(st, cd); g.position.set(f.x + 0.25, f.h + 0.85, f.z + 0.2); scene.add(g); return { g, cd, mat, red: col === RED }; }
{ const rr = rng(7); FANS.forEach((f, i) => { if (rr() < 0.3) f.card = mkCard(f, rr() < 0.5 ? BLU : RED); }); }
const REDC = FANS.filter(f => f.card && f.card.red).sort((a, b) => b.x - a.x || a.z - b.z);
REDC.forEach((f, k) => { f.tFlip = T.rewrites + 0.05 + k * Math.min(0.06, 0.9 / REDC.length); });
// flags: big team flags that wave
const FLAG_FANS = FANS.filter(f => !f.card && f.team === 'B').slice(0, 5).concat(FANS.filter(f => !f.card && f.team === 'R').slice(0, 2));
FLAG_FANS.forEach((f, k) => { const g = new THREE.Group(), b = new GB(); b.cyl(0.03, 0.03, 2.6, 5, 0x6A5040, 0, 1.3, 0); g.add(b.mesh()); const cloth = new GB(); cloth.box(0.05, 0.8, 1.3, f.team === 'B' ? BLU : RED, 0, 0, 0.66); cloth.box(0.06, 0.18, 1.3, 0xFFFFFF, 0, 0, 0.66); const cm = cloth.mesh(); cm.position.y = 2.2; g.add(cm); g.position.set(f.x + 0.3, f.h * 0.55, f.z); scene.add(g); f.flag = { g, cm, ph: k * 1.7 }; });
// you: amber, a ring on the paving, a red card (you expected the other side too)
YOU.m = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }); YOU.m.material = YOU_MAT; YOU.m.position.set(YOU.x, 0, YOU.z); scene.add(YOU.m);
YOU.card = mkCard({ x: YOU.x, z: YOU.z, h: 1.75 }, RED); YOU.tFlip = T.expected + 0.12;
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); youRing.position.set(YOU.x, 0.05, YOU.z); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 14, 1.3); youLight.position.set(YOU.x - 0.6, 3.6, YOU.z + 0.6); scene.add(youLight);
const head = f => [f.x, f.h + 0.25, f.z];
// confetti: blue and white paper shot over the crowd from the two cannons at the second beat
const NCF = 420, CF = [];
const confetti = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.3, 0.19), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, toneMapped: false }), NCF); confetti.frustumCulled = false; scene.add(confetti);
{ const rr = rng(1500); const col = new THREE.Color(); for (let i = 0; i < NCF; i++) { const zc = i % 2 ? 7.2 : -7.2; CF.push({ x0: 15.0, z0: zc, vx: -(4 + rr() * 7), vz: -Math.sign(zc) * (0.5 + rr() * 3.5) + (rr() - 0.5) * 2, vy: 12 + rr() * 6, t0: T.beat2 + rr() * 0.3, ph: rr() * 6.28, sp: 4 + rr() * 6 }); confetti.setColorAt(i, col.set([0x2F6FD8, 0xFFFFFF, 0x7FB2FF, 0xF7D046][i % 4])); } }
// the big coin that flips over the crowd on "coin flips"
const coin = new THREE.Mesh(BIGCOIN(1.3, 0.24), new THREE.MeshLambertMaterial({ color: 0xF7B500, emissive: 0xA86A00, emissiveIntensity: 0.55 })); coin.castShadow = true; scene.add(coin);

// ───────────────────────── the screen's picture
const F = (w, s, f = 'Figtree') => `${w} ${s}px ${f}`;
function rrect(x, y, w, h, r) { sx.beginPath(); sx.moveTo(x + r, y); sx.arcTo(x + w, y, x + w, y + h, r); sx.arcTo(x + w, y + h, x, y + h, r); sx.arcTo(x, y + h, x, y, r); sx.arcTo(x, y, x + w, y, r); sx.closePath(); }
function pitch(t, x0, w, full) {       // the match from above, on the left part of the screen (x0, width w), with the scoreboard
  const y0 = 0, h = CHh; sx.save(); sx.beginPath(); sx.rect(x0, y0, w, h); sx.clip();
  for (let k = 0; k < 10; k++) { sx.fillStyle = k % 2 ? '#3E9A4E' : '#47A857'; sx.fillRect(x0, y0 + k * h / 10, w, h / 10 + 1); }
  sx.strokeStyle = 'rgba(255,255,255,0.85)'; sx.lineWidth = 6; const m = 60, px = x0 + m, pw = w - 2 * m, py = 120, ph = h - 180;
  sx.strokeRect(px, py, pw, ph); sx.beginPath(); sx.moveTo(px, py + ph / 2); sx.lineTo(px + pw, py + ph / 2); sx.stroke(); sx.beginPath(); sx.arc(px + pw / 2, py + ph / 2, Math.min(pw, ph) * 0.13, 0, 7); sx.stroke();
  sx.strokeRect(px + pw * 0.25, py, pw * 0.5, ph * 0.14); sx.strokeRect(px + pw * 0.25, py + ph * 0.86, pw * 0.5, ph * 0.14);
  const stop = t > T.whistle ? T.whistle : t, jump = t > T.beat2 ? Math.abs(Math.sin((t - T.beat2) * 9)) * 10 * Math.max(0, 1 - (t - T.beat2) / 4) : 0;
  for (let k = 0; k < 22; k++) { const bl = k < 11, a = k * 2.399, rx = px + pw * (0.15 + 0.7 * ((k * 0.618) % 1)), ry = py + ph * (bl ? 0.25 + 0.5 * ((k * 0.37) % 1) : 0.2 + 0.6 * ((k * 0.53) % 1));
    const xx = rx + Math.sin(stop * 1.3 + a) * 26, yy = ry + Math.cos(stop * 1.1 + a) * 20 - (bl ? jump : 0);
    sx.fillStyle = bl ? '#2F6FD8' : '#D8423A'; sx.beginPath(); sx.arc(xx, yy, 17, 0, 7); sx.fill(); sx.strokeStyle = '#fff'; sx.lineWidth = 3; sx.stroke(); }
  { const bx = px + pw * 0.5 + Math.sin(stop * 2.2) * pw * 0.3, by = py + ph * (0.5 + Math.cos(stop * 1.7) * 0.3); sx.fillStyle = '#fff'; sx.beginPath(); sx.arc(bx, by, 10, 0, 7); sx.fill(); }
  sx.restore();
  // scoreboard, top left
  sx.fillStyle = 'rgba(10,14,30,0.92)'; rrect(x0 + 24, 22, Math.min(w - 48, 470), 76, 16); sx.fill();
  sx.font = F(800, 46, 'JBM'); sx.textBaseline = 'middle'; sx.fillStyle = '#7FB2FF'; sx.fillText('BLU', x0 + 46, 61); sx.fillStyle = '#fff'; sx.fillText('2-1', x0 + 160, 61); sx.fillStyle = '#FF8A80'; sx.fillText('RED', x0 + 270, 61);
  if (w > 600) { sx.fillStyle = t > T.whistle ? '#F7A600' : '#fff'; sx.font = F(800, 36, 'JBM'); sx.fillText(t > T.whistle ? 'FT' : '90:00', x0 + 392, 62); }
  if (full > 0.01) {     // FULL TIME, big
    sx.globalAlpha = full; sx.fillStyle = 'rgba(10,14,30,0.88)'; sx.fillRect(x0, CHh * 0.5, w, CHh * 0.28);
    sx.textAlign = 'center'; sx.fillStyle = '#F7A600'; sx.font = F(900, w > 600 ? 92 : 64); sx.fillText('FULL TIME', x0 + w / 2, CHh * 0.58);
    sx.fillStyle = '#fff'; sx.font = F(800, w > 600 ? 84 : 58, 'JBM'); sx.fillText('BLU 2-1 RED', x0 + w / 2, CHh * 0.695); sx.textAlign = 'left'; sx.globalAlpha = 1;
  }
}
function chartBg(x0, w, title) { sx.fillStyle = '#0D1322'; sx.fillRect(x0, 0, w, CHh); sx.strokeStyle = 'rgba(255,255,255,0.07)'; sx.lineWidth = 2; for (let k = 1; k < 8; k++) { sx.beginPath(); sx.moveTo(x0, k * CHh / 8); sx.lineTo(x0 + w, k * CHh / 8); sx.stroke(); }
  if (title) { sx.fillStyle = 'rgba(255,255,255,0.7)'; sx.font = F(800, 40, 'Inter'); sx.textBaseline = 'middle'; sx.fillText(title, x0 + 40, 70); } }
const CHX = (i, n, x0, w) => x0 + 60 + i / (n - 1) * (w - 120);
const CH1Y = v => CHh * 0.88 - v * CHh * 0.7;
function line(pts, col, lw, upto = 1e9) { sx.strokeStyle = col; sx.lineWidth = lw; sx.lineJoin = 'round'; sx.lineCap = 'round'; sx.beginPath(); pts.forEach(([x, y], i) => { if (i > upto) return; i ? sx.lineTo(x, y) : sx.moveTo(x, y); }); sx.stroke(); }
function flag(x, y, col, txt, sc = 1) { sx.strokeStyle = col; sx.lineWidth = 5 * sc; sx.beginPath(); sx.moveTo(x, y); sx.lineTo(x, y - 74 * sc); sx.stroke(); sx.fillStyle = col; rrect(x, y - 74 * sc, (txt ? 30 + txt.length * 27 : 40) * sc, 40 * sc, 8 * sc); sx.fill();
  if (txt) { sx.fillStyle = col === '#F7A600' ? '#1C1300' : '#0D1322'; sx.font = F(900, 32 * sc, 'JBM'); sx.textBaseline = 'middle'; sx.fillText(txt, x + 14 * sc, y - 54 * sc); } }
const CH1P = (x0, w) => CH1.map((v, i) => [CHX(i, CH1.length, x0, w), CH1Y(v)]);
function oldChart(t, x0, w, o = {}) {       // the old chart: drawn, its ending in red, the top flagged
  chartBg(x0, w, o.title ?? 'AN OLD CHART'); const p = CH1P(x0, w), n = Math.floor(c01(o.draw ?? 1) * (p.length - 1));
  line(p.slice(0, PK1 + 1), '#E9F1FF', 9, n); if (n > PK1) line(p.slice(PK1), o.red ? '#FF5A4E' : '#E9F1FF', o.red ? 12 : 9, n - PK1);
  if (o.top > 0.01) { sx.globalAlpha = o.top; const [x, y] = p[PK1]; sx.fillStyle = 'rgba(247,166,0,0.25)'; sx.beginPath(); sx.arc(x, y, 40 + 16 * (o.pulse || 0), 0, 7); sx.fill(); flag(x, y - 18, '#F7A600', 'TOP', 1.25); sx.globalAlpha = 1; }
  return p;
}
function coinYear(t, x0, w, o = {}) {        // a year of coin flips: the walk draws itself, every new high gets a flag
  chartBg(x0, w, o.title ?? 'A YEAR OF COIN FLIPS'); const n = Math.floor(c01(o.draw ?? 1) * 365), ys = v => CHh * 0.84 - (v - WMIN) / (WMAX - WMIN) * CHh * 0.6;
  const p = WALK.map((v, i) => [x0 + 50 + i / 365 * (w - 100), ys(v)]);
  line(p.slice(0, WTOP + 1), '#E9F1FF', 5, n); if (n > WTOP) line(p.slice(WTOP), o.red ? '#FF5A4E' : '#E9F1FF', o.red ? 7 : 5, n - WTOP);
  let cnt = 0; HIGHS.forEach((d, k) => { if (d > n) return; cnt++; const top = k === HIGHS.length - 1 && o.top > 0.5, blink = o.alike ? 0.6 + 0.4 * Math.abs(Math.sin(t * 6 + k)) : 1; const [x, y] = p[d];
    sx.globalAlpha = blink; flag(x, y - 6, top ? '#F7A600' : '#FFFFFF', top ? 'TOP' : (w > 600 ? String(k + 1) : ''), w > 600 ? 0.8 : 0.6); sx.globalAlpha = 1; });
  if (o.cover > 0.001) { const cx = lerp(x0 + w, p[WTOP][0] + 24, eo(o.cover)); sx.fillStyle = '#05070F'; sx.fillRect(cx, 110, x0 + w - cx, CHh - 110); sx.fillStyle = 'rgba(255,255,255,0.8)'; sx.font = F(900, 120); sx.textAlign = 'center'; sx.textBaseline = 'middle'; if (x0 + w - cx > 160) sx.fillText('?', (cx + x0 + w) / 2, CHh * 0.5); sx.textAlign = 'left'; }
  if (w > 600) { sx.fillStyle = '#0D1322'; rrect(x0 + w - 360, 30, 330, 84, 16); sx.fill(); sx.fillStyle = '#FFC84A'; sx.font = F(800, 34, 'Inter'); sx.textBaseline = 'middle'; sx.fillText('NEW HIGHS', x0 + w - 336, 72); sx.font = F(900, 64, 'JBM'); sx.fillText(String(cnt), x0 + w - 120, 74); }
  if (o.coin > 0.01) { const a = t * 14, cx = x0 + w - 520, cy = 72; sx.globalAlpha = o.coin; sx.fillStyle = '#F7B500'; sx.beginPath(); sx.ellipse(cx, cy, 34 * Math.abs(Math.cos(a)) + 3, 34, 0, 0, 7); sx.fill(); sx.globalAlpha = 1; }
  return p;
}
function drawScreen(t) {
  sx.textBaseline = 'middle'; sx.textAlign = 'left';
  const full = t < T.whistle ? 0 : seg(t, T.whistle, T.whistle + 0.18) * (0.75 + 0.25 * (Math.floor(t * 6) % 2 ? 1 : 0.8));
  if (t < T.chart) { pitch(t, 0, CW, full); return; }
  if (t < T.b4) {                                    // the turn: the chart wipes in over the match from the right
    const u = eo(seg(t, T.chart, T.chart + 0.45)), cut = CW * (1 - u); pitch(t, 0, CW, 1);
    sx.save(); sx.beginPath(); sx.rect(cut, 0, CW - cut, CHh); sx.clip(); oldChart(t, 0, CW, { draw: seg(t, T.chart + 0.15, T.trade + 0.5), title: 'THE CHART YOU TRADE' }); sx.restore(); return;
  }
  if (t < T.b7) { pitch(t, 0, CW, 1); return; }      // "once you know the ending": the result again
  if (t < T.rehook) { oldChart(t, 0, CW, { red: t > T.ending7, top: seg(t, T.top7, T.top7 + 0.25), pulse: Math.abs(Math.sin((t - T.obvious7) * 5)) * (t > T.obvious7 ? 1 : 0) }); return; }
  if (t < T.b10) {                                   // rehook: the old chart shrinks left; the right half is the next one, unknown
    const u = eo(seg(t, T.rehook, T.rehook + 0.6)), w = lerp(CW, CW * 0.56, u); oldChart(t, 0, w, { red: true, top: 1, title: 'OLD' });
    if (u > 0.01) { const x0 = w; sx.fillStyle = '#070A14'; sx.fillRect(x0, 0, CW - x0, CHh); sx.strokeStyle = 'rgba(255,255,255,0.35)'; sx.setLineDash([16, 14]); sx.lineWidth = 4; sx.beginPath(); sx.moveTo(x0 + 2, 120); sx.lineTo(x0 + 2, CHh - 60); sx.stroke(); sx.setLineDash([]);
      sx.fillStyle = 'rgba(255,255,255,0.7)'; sx.font = F(800, 40, 'Inter'); sx.fillText('NEXT', x0 + 40, 70);
      const p = CH1P(0, w), [lx, ly] = p[p.length - 1];
      if (t < T.isnt) { sx.globalAlpha = u * (0.6 + 0.4 * Math.abs(Math.sin(t * 3))); sx.fillStyle = '#fff'; sx.font = F(900, 200); sx.textAlign = 'center'; sx.fillText('?', x0 + (CW - x0) / 2, CHh * 0.48); sx.textAlign = 'left'; sx.globalAlpha = 1; }
      else { const k = seg(t, T.isnt + 0.05, T.isnt + 0.7); FUT.forEach((f, j) => { const pts = f.map((v, i) => [lx + (i + 1) / f.length * (CW - lx - 40), ly - v * CHh]); line([[lx, ly]].concat(pts), j % 3 ? 'rgba(200,210,230,0.55)' : 'rgba(255,255,255,0.85)', 4, Math.floor(k * f.length)); }); }
    } return;
  }
  if (t < T.b12) {                                   // a year of coin flips
    coinYear(t, 0, CW, { draw: seg(t, T.walk0, T.walk1), coin: win(t, T.b10, T.walk1, 0.2, 0.3), top: seg(t, T.top11, T.top11 + 0.1), red: t > T.top11, cover: seg(t, T.before, T.before + 0.5), alike: t > T.drop11 }); return;
  }
  if (t < T.b13 + 0.6) {                             // after the whistle / after the drop: both at once
    pitch(t, 0, CW / 2, 1); coinYear(t, CW / 2, CW / 2, { title: 'AFTER THE DROP', top: 1, red: true });
    sx.fillStyle = '#0D1322'; sx.fillRect(CW / 2 - 4, 0, 8, CHh); return;
  }
  oldChart(t, 0, CW, { red: true, top: 1, title: 'BEFORE YOU TRUST IT' });     // the check: cover the right half
  { const u = eo(seg(t, T.b13 + 0.9, T.b13 + 1.6)), cx = lerp(CW, CW / 2, u); sx.fillStyle = '#05070F'; sx.fillRect(cx, 110, CW - cx, CHh - 110); if (u > 0.6) { sx.globalAlpha = c01((u - 0.6) / 0.4); sx.fillStyle = 'rgba(255,255,255,0.85)'; sx.font = F(900, 170); sx.textAlign = 'center'; sx.fillText('?', CW * 0.75, CHh * 0.5); sx.textAlign = 'left'; sx.globalAlpha = 1; } }
}

// ───────────────────────── camera path (spherical keys around a target; dn puts the subject that many degrees below the middle of the frame)
const youTg = (dx = 0, dy = 1.1, dz = 0) => [YOU.x + dx, dy, YOU.z + dz];
const SCR = [SX, SY, 0];
const CAM = [
  { t: 0, tg: [14, 4.5, 0.3], d: 42, az: -100, el: 9.5, dn: 1 },                                       // frame 0: the whole fan zone from behind the crowd, the screen ahead
  { t: 1.3, tg: [13, 4.2, 0.3], d: 37, az: -99, el: 10, dn: 1, mv: 1 },
  { t: T.says - 0.1, tg: [11, 3.4, 0.3], d: 31, az: -96, el: 13, dn: 1.5, mv: 3 },                      // the crowd goes up; the bubbles
  { t: T.turn - 0.05, tg: [10.5, 3.2, 0.4], d: 28.5, az: -94, el: 14, dn: 1.5 },
  { t: T.turn + 0.45, tg: youTg(0.6, 1.2, 0), d: 11, az: -112, el: 46, dn: 3, mv: 3 },                    // "You do the same thing": you, from above
  { t: T.chart - 0.15, tg: youTg(0.6, 1.2, 0), d: 10.4, az: -108, el: 44, dn: 3 },
  { t: T.chart + 0.45, tg: [SX - 5, SY - 1.2, 0], d: 38, az: -98, el: 8, dn: 2, mv: 3 },                 // "every chart": the screen turns into a chart
  { t: T.why - 0.1, tg: [SX - 5, SY - 1.2, 0], d: 36, az: -96, el: 8, dn: 2 },
  { t: T.why + 0.45, tg: [6.5, 1.2, 0], d: 25, az: -62, el: 52, dn: 3, mv: 3 },                           // "here's why": high over the crowd
  { t: T.ending4, tg: [6.5, 1.2, 0], d: 24, az: -45, el: 52, dn: 3 },
  { t: T.rewrites + 0.3, tg: [9.5, 2.2, 0.3], d: 15, az: 40, el: 32, dn: 2, mv: 1 },                      // the cards, from the front, as they flip
  { t: T.expected + 0.5, tg: youTg(0, 2.0, 0), d: 10.5, az: 40, el: 30, dn: 3, mv: 1 },                  // ... and yours
  { t: T.b5 + 0.1, tg: youTg(0, 2.0, 0), d: 10.0, az: 38, el: 30, dn: 3 },
  { t: T.study + 0.4, tg: [6, 0.8, 0], d: 32, az: 80, el: 62, dn: 2, mv: 1 },                             // the study: the crowd far below the board
  { t: T.noticed + 0.3, tg: [6, 0.8, 0], d: 30, az: 150, el: 60, dn: 2 },
  { t: T.b7 + 0.55, tg: [SX - 3, SY - 1.4, 0], d: 34, az: 258, el: 7, dn: 2, mv: 1 },                    // the old chart: its ending
  { t: T.top7 + 0.2, tg: onScreen(CHX(PK1, 90, 0, CW), CH1Y(CH1[PK1])), d: 15, az: 264, el: 4, dn: 1, mv: 3 },   // the top, close
  { t: T.rehook - 0.1, tg: onScreen(CHX(PK1, 90, 0, CW), CH1Y(CH1[PK1])), d: 14, az: 266, el: 4, dn: 1 },
  { t: T.rehook + 0.6, tg: [13, 4.6, 0.4], d: 22, az: 262, el: 9, dn: 6, mv: 1 },                        // rehook: behind you, the next one is a blank
  { t: T.isnt - 0.05, tg: [14, 4.8, 0.4], d: 21, az: 264, el: 9, dn: 6 },
  { t: T.isnt + 0.4, tg: [SX - 2, SY - 0.9, 0], d: 32, az: 266, el: 5, dn: 1.5, mv: 3 },                  // "it isn't": every way it could go
  { t: T.b10 - 0.05, tg: [SX - 2, SY - 0.9, 0], d: 31, az: 268, el: 5, dn: 1.5 },
  { t: T.coin + 0.3, tg: [15, 6, 0], d: 30, az: 246, el: 10, dn: 2, mv: 3 },                              // the coin over the crowd, the year drawing itself
  { t: T.highs, tg: [18, 6.8, 0], d: 32, az: 250, el: 7, dn: 2, mv: 1 },
  { t: T.only - 0.05, tg: [SX - 2, SY - 0.9, 0], d: 31, az: 264, el: 5, dn: 1.5, mv: 1 },
  { t: T.before + 0.2, tg: [SX - 2, SY - 0.9, 0], d: 29, az: 267, el: 5, dn: 1.5 },
  { t: T.b12 + 0.5, tg: [12, 3.8, 0], d: 36, az: 252, el: 14, dn: 3, mv: 1 },                             // back in the crowd: after the whistle, after the drop
  { t: T.top12 + 0.3, tg: [12, 3.8, 0], d: 34, az: 256, el: 14, dn: 3 },
  { t: T.b13 + 0.15, tg: [9, 2.0, 0.4], d: 22, az: 178, el: 52, dn: 3, mv: 1 },                          // up over the crowd ...
  { t: T.b13 + 1.0, tg: youTg(0, 1.0, 0), d: 12.5, az: 94, el: 30, dn: 9, mv: 3 },                        // ... and down to you at dusk, from the front
  { t: DUR + 0.4, tg: youTg(0, 1.0, 0), d: 11, az: 99, el: 28, dn: 9 },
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

// ───────────────────────── overlay (captions, banner, labels)
const css = document.createElement('style');
css.textContent = `.bub{position:absolute;font:800 34px/1 'Figtree',sans-serif;color:#141826;background:#fff;padding:14px 22px 13px;border-radius:24px;box-shadow:0 10px 28px rgba(5,7,20,.35);white-space:nowrap}
.bub::after{content:'';position:absolute;left:50%;bottom:-13px;margin-left:-12px;border:13px solid transparent;border-top-color:#fff;border-bottom:0}
.bub.am{background:#F7A600;color:#1C1300}.bub.am::after{border-top-color:#F7A600}
.board.st .sub2{margin-top:16px;font:600 32px/1.2 'Figtree',sans-serif;color:#fff}.board.st .sub2 b{font:800 40px/1 'JBM',monospace;color:#FFC84A;margin:0 4px}
.board.st .ends{margin-top:26px;line-height:0}.board.st .ends i{position:relative;display:inline-block;width:124px;height:124px;margin:0 11px;border-radius:20px;background:rgba(255,255,255,.12);border:2px solid rgba(255,255,255,.3);font:800 62px/124px 'JBM',monospace;font-style:normal;color:#fff;transition:none}
.board.st .ends i.hp{background:#F7A600;border-color:#F7A600;color:#1C1300}
.board.st .ends i em{position:absolute;left:50%;top:136px;transform:translateX(-50%);font:800 20px/1 'Inter',sans-serif;letter-spacing:.14em;font-style:normal;color:#FFC84A;white-space:nowrap}
.board.st .arr{margin-top:54px;font:800 36px/1 'Figtree',sans-serif;color:#3BE08E}.board.st .nv{margin-top:18px;font:700 30px/1.2 'Figtree',sans-serif;color:#C9CFDA}`;
document.head.appendChild(css);
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }      // screen positions are written as if there were no banner
const YMIN = SH ? 700 : 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);   // a label pinned to a point in the world (never under the banner or the captions)
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));
const chunks = [];
{
  let clause = []; let si = 0;
  const flush = () => { const n = clause.length; if (!n) return; const k = Math.ceil(n / 3); let i = 0; for (let c = 0; c < k; c++) { const size = Math.ceil((n - i) / (k - c)); chunks.push({ ws: clause.slice(i, i + size) }); i += size; } clause = []; };
  for (const w of TIM.words) { if (w.si !== si) { flush(); si = w.si; } clause.push(w); if (/[.,?!:]$/.test(w.t)) flush(); }
  flush();
  chunks.forEach(c => { c.s = c.ws[0].s - 0.07; c.e = c.ws[c.ws.length - 1].e; });
  chunks[0].s = -1;                                              // the first words are on the cover frame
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
const chip = mk('chip', ''), chipA = mk('chip am', 'same thing · every chart you trade');
const youTag = mk('tag am', 'you'), youToo = mk('tag am', 'you too');
// what the fans say after the whistle (S1) and again after the drop (S12)
const SAY1 = ['Knew it!', 'Called it!', 'So obvious', 'Saw it coming', 'Told you!'], SAY12a = ['Knew it!', 'Obvious!', 'Called it!'], SAY12b = ['Obvious top!', 'Knew it!', 'So clear'];
const byFront = FANS.filter(f => f.x > 4 && Math.abs(f.z) < 6).sort((a, b) => (b.x - a.x) || (a.z - b.z));
const pick = (arr, n, off) => Array.from({ length: n }, (_, k) => arr[(off + k * 3) % arr.length]);
const B1 = pick(byFront, 5, 1).map((f, k) => ({ f, e: mk('bub', SAY1[k]), t0: [T.says, T.says + 0.25, T.saw, T.saw + 0.25, T.coming + 0.1][k] }));
const B12 = pick(byFront, 3, 4).map((f, k) => ({ f, e: mk('bub', SAY12a[k]), t0: T.winner - 0.25 + k * 0.2 })).concat(pick(byFront, 3, 9).map((f, k) => ({ f, e: mk('bub am', SAY12b[k]), t0: T.top12 - 0.25 + k * 0.2 })));
const study = mk('board st', '<div class="t">a classic study</div><div class="sub2">a page of history · <b>4</b> possible endings</div><div class="ends"><i>A</i><i>B<em></em></i><i>C</i><i>D</i></div><div class="arr">▲ rated more likely</div><div class="nv">and most never noticed the change</div><div class="src">Fischhoff 1975 · people told which ending happened</div>');
const stEnds = [...study.querySelectorAll('.ends i')], stEm = study.querySelector('.ends em'), stArr = study.querySelector('.arr'), stNv = study.querySelector('.nv'), stSrc = study.querySelector('.src');
const obvTag = mk('tag am', 'obvious'), endTag = mk('tag', 'the ending'), rehookChip = mk('chip am', 'it feels like proof'), nextTag = mk('tag grey', 'the next one?');
const coinTag = mk('tag', 'heads ▲ · tails ▼ · 365 days'), topTag = mk('tag am', 'only one is the top'), alikeTag = mk('tag grey', 'before the drop · which one?');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Fischhoff 1975: told which of four endings happened, people rated it more likely and were largely unaware of it.\nCoin-flip year: 365 daily up-or-down steps, median 12 new highs (our odds). An illustration, not advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.7, 0.01, 0.3), 1);
  putW(youTag, proj(YOU.x, 2.55, YOU.z), Math.max(win(t, -1, T.says - 0.2, 0.01, 0.2), win(t, T.turn + 0.2, T.chart + 0.1, 0.2, 0.2), win(t, T.rehook + 0.5, T.isnt, 0.25, 0.2), win(t, T.b13 + 1.2, DUR + 1, 0.3, 0.3)), 1);
  B1.concat(B12).forEach(b => putW(b.e, proj(b.f.x, b.f.h + 1.25, b.f.z), win(t, b.t0, (b.t0 < T.turn ? T.turn - 0.1 : b.t0 > T.top12 - 0.5 ? T.b13 - 0.1 : T.top12 - 0.35), 0.12, 0.2), pop(t, b.t0)));
  put(chipA, W / 2, 472, win(t, T.same, T.why - 0.1, 0.2, 0.2), pop(t, T.same));                 // the turn, on screen as it is said
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.b4, T.rewrites - 0.1, 'what they expected at kickoff'], [T.rewrites, T.b5 - 0.1, 'what they remember expecting'], [T.chart7 ?? T.b7 + 0.3, T.top7 - 0.15, 'an old chart · you can see the end'], [T.coin, T.only - 0.2, 'a year of coin flips'], [T.b12 + 0.1, T.b13 - 0.2, 'after the whistle · after the drop']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  putW(youToo, proj(YOU.x + 0.25, YOU.card ? 3.95 : 3.2, YOU.z + 0.2), win(t, YOU.tFlip + 0.15, T.b5 + 0.4, 0.15, 0.2), pop(t, YOU.tFlip + 0.15));
  // the study: four endings, one stamped, rated more likely, nobody noticed
  { const o = win(t, T.study - 0.15, T.b7 + 0.1, 0.25, 0.25); stEnds.forEach((e, i) => setCls(e, i === 1 && t > T.happened ? 'hp' : ''));
    stEm.textContent = t > T.happened ? 'happened' : ''; stArr.style.opacity = seg(t, T.likely, T.likely + 0.3).toFixed(2); stNv.style.opacity = seg(t, T.never, T.never + 0.3).toFixed(2); stSrc.style.opacity = seg(t, T.told, T.told + 0.3).toFixed(2);
    stEnds.forEach((e, i) => { e.style.opacity = (0.25 + 0.75 * seg(t, T.four - 0.1 + i * 0.08, T.four + 0.1 + i * 0.08)).toFixed(2); });
    put(study, W / 2, 1060, o, pop(t, T.study - 0.15) * (1 + 0.04 * win(t, T.happened, T.happened + 0.3, 0.06, 0.2))); }
  // the old chart: its ending, its top, obvious
  { const pk = onScreen(CHX(PK1, 90, 0, CW), CH1Y(CH1[PK1]) - 120); putW(obvTag, proj(...pk), win(t, T.obvious7, T.rehook - 0.1, 0.15, 0.2), pop(t, T.obvious7));
    const en = onScreen(CW * 0.86, CH1Y(CH1[80]) + 70); putW(endTag, proj(...en), win(t, T.ending7, T.top7 - 0.1, 0.15, 0.2), pop(t, T.ending7)); }
  put(rehookChip, W / 2, 412, win(t, T.proof, T.isnt - 0.05, 0.18, 0.2), pop(t, T.proof));
  { const nx = onScreen(CW * 0.78, CHh * 0.2); putW(nextTag, proj(...nx), win(t, T.next, T.isnt + 0.1, 0.15, 0.2), pop(t, T.next)); }
  // a year of coin flips
  put(coinTag, W / 2, 1530, win(t, T.walk0, T.only - 0.2, 0.2, 0.2), pop(t, T.walk0));
  { const p = onScreen(50 + WTOP / 365 * (CW - 100), CHh * 0.84 - (12 - WMIN) / (WMAX - WMIN) * CHh * 0.6 - 140); putW(topTag, proj(...p), win(t, T.top11, T.before - 0.1, 0.15, 0.2), pop(t, T.top11)); }
  put(alikeTag, W / 2, 1530, win(t, T.drop11 + 0.1, T.b12 - 0.1, 0.2, 0.2), pop(t, T.drop11 + 0.1));
  // the last card
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 1040, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;

  // the crowd: everyone sways; at the second beat the blue side jumps; when the whistle and the drop come back (S12) they cheer again
  const cheer = Math.max(Math.max(0, 1 - Math.abs(t - T.beat2 - 1.0) / 1.6) * (t > T.beat2 ? 1 : 0), 0.6 * win(t, T.winner - 0.2, T.winner + 1.2, 0.2, 0.5));
  for (const f of FANS) {
    const jump = f.team === 'B' ? Math.abs(Math.sin(t * 7.5 + f.ph)) * 0.42 * cheer : 0, sway = Math.sin(t * 2.2 + f.ph) * 0.05;
    f.m.position.y = jump; f.m.rotation.z = sway; f.m.rotation.x = f.team === 'R' ? 0.12 * cheer : 0;
    if (f.card) { const c = f.card, base = [f.x + 0.25, f.h + 0.85 + jump, f.z + 0.2];
      let sc = 1; if (f.tFlip != null) { const u = seg(t, f.tFlip, f.tFlip + 0.32); sc = Math.abs(Math.cos(u * Math.PI)); c.mat.color.setHex(u >= 0.5 ? BLU : RED); }
      c.g.position.set(base[0], base[1] + Math.abs(Math.sin(t * 4 + f.ph)) * 0.12, base[2]); c.g.scale.set(1, 1, Math.max(0.02, sc)); c.g.rotation.x = Math.sin(t * 3 + f.ph) * 0.12; }
    if (f.flag) { f.flag.g.position.y = f.h * 0.55 + jump; f.flag.cm.rotation.y = Math.sin(t * 3.2 + f.flag.ph) * 0.45; f.flag.cm.rotation.x = Math.sin(t * 2.1 + f.flag.ph) * 0.08; }
  }
  { const c = YOU.card, u = seg(t, YOU.tFlip, YOU.tFlip + 0.32); c.mat.color.setHex(u >= 0.5 ? BLU : RED); c.g.scale.set(1, 1, Math.max(0.02, Math.abs(Math.cos(u * Math.PI)))); c.g.position.set(YOU.x + 0.25, 2.6 + Math.abs(Math.sin(t * 3.3)) * 0.06, YOU.z + 0.2);
    const low = seg(t, T.b5, T.b5 + 0.4); c.g.visible = low < 1; c.g.position.y -= low * 1.2; }
  YOU.m.rotation.z = Math.sin(t * 1.9) * 0.03;
  youRing.scale.setScalar(1.25 + 0.08 * Math.sin(t * 5)); YOU_MAT.emissiveIntensity = 0.12 + 0.5 * night; youLight.intensity = 22 * night;
  // confetti
  for (let i = 0; i < NCF; i++) { const c = CF[i], u = t - c.t0; if (u < 0 || u > 4.2) { confetti.setMatrixAt(i, _m4.makeScale(0, 0, 0)); continue; }
    const k = 1.5, g = 6.5, ex = (1 - Math.exp(-k * u)) / k, x = c.x0 + c.vx * ex * 1.5, z = c.z0 + c.vz * ex * 1.5 + Math.sin(u * c.sp + c.ph) * 0.3;
    const yy = Math.max(0.05, 1.6 + (c.vy + g / k) * ex - g / k * u);
    _e.set(u * c.sp, u * c.sp * 0.7 + c.ph, 0); _q.setFromEuler(_e); _p.set(x, yy, z); confetti.setMatrixAt(i, _m4.compose(_p, _q, _s)); }
  confetti.instanceMatrix.needsUpdate = true;
  // the coin
  { const o = win(t, T.coin - 0.25, T.highs + 0.3, 0.2, 0.3); coin.visible = o > 0.01; if (coin.visible) { const u = seg(t, T.coin - 0.25, T.highs + 0.6); coin.position.set(9.5, 4.2 + Math.sin(u * Math.PI) * 5.2, -1.0); coin.rotation.set(0, 0.5, t * 11); coin.scale.setScalar(o); } }
  // the string lights glow as dusk falls; the screen glows
  bulbGlow.material.opacity = 0.12 + 0.5 * night; { BULBS.forEach((p, i) => { _p.set(p[0], p[1], p[2]); _q.copy(camera.quaternion); const dc = camera.position.distanceTo(_p); _s.setScalar((0.45 + 0.35 * night) * c01((dc - 2.5) / 6)); bulbGlow.setMatrixAt(i, _m4.compose(_p, _q, _s)); }); _s.set(1, 1, 1); bulbGlow.instanceMatrix.needsUpdate = true; }
  scrGlow.material.opacity = 0.12 + 0.45 * night;

  drawScreen(t); stex.needsUpdate = true;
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
  const boxes = [[SX - 0.1, SX + 1.2, -SW / 2 - 1.5, SW / 2 + 1.5, 0, SY + SHh / 2 + 1.7, 'screen'], [13.3, 13.9, -11.1, 11.1, 0, 1.2, 'barriers'], [-3.8, -0.2, -15.5, -12.6, 0, 2.8, 'kiosk']];
  for (const x of [-16, -4, 8, 20]) boxes.push([x - 5.5, x + 5.5, -25.5, -17, 0, 11.5, 'houses -z'], [x - 5.5, x + 5.5, 17, 25.5, 0, 11.5, 'houses +z']);
  boxes.push([-12, 12.2, -9, 9, 0, 2.2, 'crowd']);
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', flips: REDC.map(f => r3(f.tFlip)).concat([r3(YOU.tFlip)]), bubbles: B1.concat(B12).map(b => r3(b.t0)),
  highs: HIGHS.map(d => r3(T.walk0 + d / 365 * (T.walk1 - T.walk0))), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '900 92px Figtree', '800 46px JBM', '800 40px Inter', '900 64px JBM'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
