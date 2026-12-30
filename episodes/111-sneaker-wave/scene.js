// The Sneaker Wave (episode 111, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a sandy beach on a summer day. The camera stands on the sand and looks out to sea. On frame 0 you are laying
// your towel down just past the dark wet line the highest wave has left, a family sits on their towels to your left, a kid runs along the water
// with a bucket, a couple sits under an umbrella behind you and a lifeguard watches from his tower. At 1.5 s a sneaker wave runs far past the
// others and soaks the family's towels. At the turn a stack of coins sits on your towel (your trade size). Twenty minutes of small waves go by
// (a clock), then one wave runs far past the rest and soaks you. The lifeguard watches for twenty minutes before he trusts the sea. Then the sand
// dries and becomes a ruler: the waves are your losing streaks (1, 2, 3, 4, 5 in a row). Twenty trades: the worst reaches 3, so you size up
// (a bigger towel, a taller stack). Two hundred trades: a wave of five soaks it all. At the end you sit high on the dry sand in golden light.
import * as THREE from 'three';
import { SKIN, rng, GB, person, umbrella, palm, GOLD } from './kit.js';

// ───────────────────────── basics
const W = 1080, H = 1920, QP = new URLSearchParams(location.search);
const TIM = window.TIMING;
const S = i => TIM.sentences[i - 1].s, E = i => TIM.sentences[i - 1].e;
const strip = s => s.replace(/[.,?!:“”"]/g, '').toLowerCase();
function wt(si, text, nth = 0) { const ws = TIM.words.filter(w => w.si === si && strip(w.t) === strip(text)); if (!ws[nth]) throw new Error('no word ' + si + ' ' + text); return ws[nth].s; }
const DUR = TIM.duration + 1.25; window.DUR = DUR;
const c01 = x => x < 0 ? 0 : x > 1 ? 1 : x, lerp = (a, b, u) => a + (b - a) * u;
const sm = (a, b, x) => { const u = c01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eo = x => 1 - Math.pow(1 - x, 3);
const back = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const seg = (t, a, b) => c01((t - a) / (b - a));
const win = (t, a, b, fi = .25, fo = .25) => Math.min(seg(t, a, a + fi), 1 - seg(t, b, b + fo));
const hash = x => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const R = rng(20261230 + 111);
const OPEN = Object.assign({ words: 'scene', text: 'captions', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, WRD = OPEN.text === 'word' ? (TIM.word || null) : null;
const SH0 = (BAN || BRD || WRD) ? 160 : 0; let SH = SH0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                   // a sneaker wave runs past the others and soaks the family's towels
  towel1: wt(1, 'towel'), highest1: wt(1, 'highest'), wave1: wt(1, 'wave'),
  turn: S(2) - 0.05, size2: wt(2, 'size'), trades2: wt(2, 'trades'), same2: wt(2, 'same'),
  why: S(3) - 0.05,
  b4: S(4) - 0.05, sea4: wt(4, 'sea'), small4: wt(4, 'small'), twenty4: wt(4, 'twenty'), minutes4: wt(4, 'minutes'), one4: wt(4, 'one'), far4: wt(4, 'far'), rest4: wt(4, 'rest'),
  b5: S(5) - 0.05, life5: wt(5, 'lifeguards'), watch5: wt(5, 'watch'), long5: wt(5, 'long'), trust5: wt(5, 'trust'),
  b6: S(6) - 0.05, trading6: wt(6, 'trading'), waves6: wt(6, 'waves'), losing6: wt(6, 'losing'), streaks6: wt(6, 'streaks'),
  rehook: S(7) - 0.05, twenty7: wt(7, 'twenty'), worst7: wt(7, 'worst'), three7: wt(7, 'three'), size7: wt(7, 'size'), up7: wt(7, 'up'),
  b8: S(8) - 0.05, strategy8: wt(8, 'strategy'), six8: wt(8, 'six'), ten8: wt(8, 'ten'),
  b9: S(9) - 0.05, two9: wt(9, 'two'), trades9: wt(9, 'trades'), loses9: wt(9, 'loses'), five9: wt(9, 'five'), row9: wt(9, 'row'), seven9: wt(9, 'seven'), ten9: wt(9, 'ten'),
  b10: S(10) - 0.05, never10: wt(10, 'never'), sea10: wt(10, 'sea'), twenty10: wt(10, 'twenty'), waves10: wt(10, 'waves'),
  b11: S(11) - 0.05, trust11: wt(11, 'trust'), twenty11: wt(11, 'twenty'), trades11: wt(11, 'trades'),
  b12: S(12) - 0.05, maybe1: wt(12, 'Maybe', 0), freak12: wt(12, 'freak'), maybe2: wt(12, 'Maybe', 1), watched12: wt(12, 'watched'),
  end: E(12),
};
T.use = T.end + 0.3;
if (TIM.lesson && TIM.lesson.point) T.point = T.use + 1.0;          // the pointer card: the amber foot of the last card opens 1 s after the check line (SKILL.md §0)
T.wordOut = E(1) + 0.1;
T.hit4 = T.far4 + 0.05;                                             // the sneaker wave reaches your towel
T.hit9 = T.five9 + 0.1;                                             // the wave of five reaches your sized-up towel
const shAt = t => WRD ? SH0 * (1 - eio(seg(t, T.wordOut, T.wordOut + 0.45))) : SH0;
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 90, 520);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.5, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  BEACH: P(0x3E86D0, 0x9CCBEA, 0xE6F0F2, 0xDCEAF0, 0xFFF0D2, 3.3, 0xDCE8F2, 0xC9A870, 1.6, 0, 0.05, 210, 38, 0xFFF6DC, 40),
  WARM: P(0x4682C6, 0xC6CCD6, 0xF6E2BC, 0xEEDCC0, 0xFFE2AE, 3.25, 0xE6DCCC, 0xC49A66, 1.55, 0, 0.08, 230, 28, 0xFFE8B8, 42),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.5, 0, 0.1, 250, 20, 0xFFE0A0, 44),
};
const SKY = [[0, 'BEACH'], [T.b8, 'BEACH'], [T.b10, 'WARM'], [T.b12 - 0.4, 'WARM'], [T.b12 + 1.8, 'GOLDEN'], [DUR + 1, 'GOLDEN']];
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
function radial(inner, outer) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
const orbM = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false, depthWrite: false });
const orb = new THREE.Mesh(new THREE.CircleGeometry(1, 28), orbM); scene.add(orb);
const haloM = new THREE.MeshBasicMaterial({ map: radial('rgba(255,255,255,0.55)', 'rgba(255,255,255,0)'), transparent: true, fog: false, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending });
const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), haloM); scene.add(halo);

// ───────────────────────── the beach: x runs along the shore, z = 0 is the waterline, -z is out to sea, +z up the sand to the dunes
const sand = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xEDD5A2 })); sand.receiveShadow = true; scene.add(sand);
const seaM = new THREE.MeshLambertMaterial({ color: 0x2E9AB8 });
const sea = new THREE.Mesh(new THREE.PlaneGeometry(3000, 1500).rotateX(-Math.PI / 2), seaM); sea.position.set(0, 0.03, -750 - 0.4); scene.add(sea);
const shallow = new THREE.Mesh(new THREE.PlaneGeometry(3000, 9).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x55C3CF })); shallow.position.set(0, 0.035, -4.9); scene.add(shallow);
const world = new GB();
for (let i = 0; i < 120; i++) { const x = (R() - 0.5) * 80, z = 9 + R() * 40, r = 0.6 + R() * 1.6; world.cyl(r, r, 0.02, 7, R() < 0.5 ? 0xE6CC96 : 0xF2DCAE, x, 0.012, z); }      // sand ripples
for (let i = 0; i < 14; i++) { const x = (R() - 0.5) * 60, z = 4 + R() * 30; world.ball(0.12 + R() * 0.12, 0, 0xF6EFE2, x, 0.04, z, 1.4, 0.5, 1); }               // shells
for (let i = 0; i < 22; i++) { const x = -60 + i * 6 + (R() - 0.5) * 3, r = 5 + R() * 3; world.ball(r, 1, i % 2 ? 0xE2C68C : 0xD8BA7E, x, -r * 0.45, 30 + R() * 4, 1.4, 0.6, 1); }  // dunes
for (let i = 0; i < 60; i++) { const x = (R() - 0.5) * 110, z = 28 + R() * 6; world.cone(0.12, 0.7, 3, i % 2 ? 0x7FA858 : 0x93B866, x, 1.2 + R() * 0.8, z); }          // dune grass
scene.add(world.mesh());
const palms = []; for (let i = 0; i < 9; i++) palms.push([-40 + i * 10 + (R() - 0.5) * 4, 34 + R() * 4, 7 + R() * 2]);
for (const [x, z, h] of palms) { const m = palm(h, R); m.position.set(x, 0, z); m.rotation.y = R() * 6.28; scene.add(m); }
// a boat far out and a buoy
{ const b = new GB(); b.box(4.2, 0.9, 1.6, 0xF6F4EE, 0, 0.45, 0); b.box(1.6, 0.9, 1.1, 0x3B6FB8, -0.4, 1.3, 0); b.cyl(0.05, 0.05, 3.2, 5, 0xE8E2D0, 0.6, 2.2, 0); const m = b.mesh(); m.position.set(-26, 0, -70); scene.add(m); }
{ const b = new GB(); b.cyl(0.35, 0.45, 0.7, 8, 0xE0342C, 0, 0.35, 0); b.cyl(0.36, 0.36, 0.16, 8, 0xF6F4EE, 0, 0.5, 0); const m = b.mesh(); m.position.set(9, 0, -22); scene.add(m); }

// ───────────────────────── the waves. Each wave: arrival time ta, run-up r0 (along most of the shore), and a bump to r1 around xc (width w).
// The swash (the thin sheet of water running up the sand), its foam edge, and the dark wet sand left by the highest wave so far.
const ZL = L => 1.0 + 1.3333 * L;                                   // the ruler (from "losing streaks"): how far up the sand a streak of L losses reaches
const STRIP = 'wLLwwwwLLLwLwwwLwLwLwwLwwLwwLLwwwwLwLwwLwwwwwwLLLLwwLLwwwwLwwLwwwwwLwwwLwwwLwwwwwLwLwLwwLLwwLwwwwLLLwwwLLLwwwLwLLwwLwLwLLwwwLLwLwwwLwLLLLwwLLwwwLwwLLLLLwLwwwwLLwLwwLwwwwLwwwLLLLwwwwwLwwwLwwwwwwLwLwwLL';   // odds.py, seed 12
const RUNS = []; { let i = 0; while (i < 200) { if (STRIP[i] === 'L') { let j = i; while (j < 200 && STRIP[j] === 'L') j++; RUNS.push({ i, L: j - i }); i = j; } else i++; } }
const WV = [];
const YX = 1.4;                                                     // your spot along the shore
function wave(ta, r0, o = {}) { WV.push(Object.assign({ ta, r0, r1: r0, xc: 0, w: 1, ep: ta < T.b6 - 0.6 ? 0 : 1, rise: 0.9, fall: 1.9 }, o)); }
// epoch 0: the real sea. Small waves; the family's sneaker wave at 1.5 s; twenty minutes of small waves (a time-lapse); then yours.
for (const [ta, r] of [[-1.6, 3.6], [0.15, 4.1], [2.4, 3.4], [4.3, 4.3], [6.3, 3.2]]) wave(ta, r + 0.25 * Math.sin(ta * 3));
wave(T.beat2 - 0.42, 3.9, { r1: 9.8, xc: -2.8, w: 1.7, big: 1, rise: 1.0, fall: 2.4 });
{ const t0 = T.small4 - 0.2, t1 = T.one4 - 0.75; let k = 0; for (let t = t0; t < t1; t += 0.42, k++) wave(t, 1.9 + 2.6 * hash(k * 1.7 + 0.3), { rise: 0.32, fall: 0.62, lapse: 1 }); }
wave(T.far4 - 0.85, 9.0, { r1: 14.5, xc: YX, w: 6.5, big: 2, rise: 1.0, fall: 2.8 });
for (let t = T.b5 + 0.15, k = 0; t < T.b6 - 0.7; t += 2.1, k++) wave(t, 2.6 + 1.2 * hash(k * 2.9));
// epoch 1: the waves are your losing streaks. The first 20 trades, then 200 (the strip, odds.py seed 12).
wave(T.waves6 - 0.55, ZL(1)); wave(T.losing6 - 0.35, ZL(2)); wave(T.streaks6 + 0.2, ZL(1));
const R20 = RUNS.filter(r => r.i < 20), tS7a = T.twenty7 - 0.1, tS7b = T.three7 + 0.05;
const trT = i => i < 20 ? lerp(tS7a, tS7b, i / 19) : lerp(T.two9 - 0.05, T.five9 + 0.02, (i - 20) / (RUNS.find(r => r.L === 5).i + 4 - 20));   // when trade i lands
for (const r of R20) wave(trT(r.i + r.L - 1) - 0.6, ZL(r.L) + 0.05, { rise: 0.6, fall: 0.9, run: r });
const R200 = RUNS.filter(r => r.i >= 20 && r.i <= RUNS.find(q => q.L === 5).i);
for (const r of R200) wave(trT(r.i + r.L - 1) - (r.L === 5 ? 0.85 : 0.35), ZL(r.L) + (r.L === 5 ? 0.35 : 0.05), { rise: r.L === 5 ? 0.85 : 0.3, fall: r.L === 5 ? 2.2 : 0.5, run: r, big: r.L === 5 ? 3 : 0 });
for (let t = T.six8 - 0.3, k = 0; t < T.two9 - 0.5; t += 0.9, k++) wave(t, ZL(1) * (0.7 + 0.3 * hash(k)), { rise: 0.5, fall: 0.8 });
for (let t = T.seven9 + 0.6, k = 0; t < DUR + 2; t += 2.2, k++) wave(t, 2.2 + 1.0 * hash(k * 1.3 + 9), { rise: 0.9, fall: 1.9 });
const reachAt = (w, x) => w.r0 + (w.r1 - w.r0) * Math.exp(-Math.pow((x - w.xc) / w.w, 2));
const extAt = (w, t) => { const u = t - w.ta; if (u < 0 || u > w.rise + w.fall) return -1; return u < w.rise ? eo(u / w.rise) : 1 - sm(0, 1, (u - w.rise) / w.fall); };
// the wet line: the highest run-up so far in this epoch (epoch 1 starts from dry sand at the ruler's zero)
const WET0 = x => 5.0 + 0.22 * Math.sin(x * 0.7 + 1) + 0.12 * Math.sin(x * 1.9);
function wetAt(x, t, ep) {
  let z = ep === 0 ? WET0(x) : ZL(0) - 0.3;
  for (const w of WV) { if (w.ep !== ep || t < w.ta) continue; const u = Math.min(1, (t - w.ta) / w.rise); z = Math.max(z, reachAt(w, x) * eo(u) - 0.15); }
  return z;
}
const NX = 140, X0 = -40, X1 = 40;
function stripGeo() { const g = new THREE.BufferGeometry(), p = new Float32Array((NX + 1) * 2 * 3), idx = []; for (let i = 0; i < NX; i++) { const a = i * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, b, c, b, d, c); } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const nn = new Float32Array(p.length); for (let i = 1; i < nn.length; i += 3) nn[i] = 1; g.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); g.setIndex(idx); return g; }
function setStrip(g, y, zb, zf) { const p = g.attributes.position.array; for (let i = 0; i <= NX; i++) { const x = X0 + (X1 - X0) * i / NX; p[i * 6] = x; p[i * 6 + 1] = y; p[i * 6 + 2] = zb(x, i); p[i * 6 + 3] = x; p[i * 6 + 4] = y; p[i * 6 + 5] = zf(x, i); } g.attributes.position.needsUpdate = true; g.computeBoundingSphere(); }
const wetG0 = stripGeo(), wetG1 = stripGeo(), swashG = stripGeo(), foamG = stripGeo();
const wetM0 = new THREE.MeshLambertMaterial({ color: 0xC4A06A, transparent: true, opacity: 1, side: THREE.DoubleSide }), wetM1 = wetM0.clone();
const wet0 = new THREE.Mesh(wetG0, wetM0), wet1 = new THREE.Mesh(wetG1, wetM1); wet0.receiveShadow = wet1.receiveShadow = true; scene.add(wet0, wet1);
const swashM = new THREE.MeshLambertMaterial({ color: 0x8ED8E4, transparent: true, opacity: 0.82, side: THREE.DoubleSide, depthWrite: false });
const foamM = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
const swash = new THREE.Mesh(swashG, swashM), foam = new THREE.Mesh(foamG, foamM); swash.renderOrder = 2; foam.renderOrder = 3; scene.add(swash, foam);
const lineM = new THREE.MeshBasicMaterial({ color: 0x8A6A3E, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });
const wetLineG = stripGeo(), wetLine = new THREE.Mesh(wetLineG, lineM); wetLine.renderOrder = 1; scene.add(wetLine);
// crests rolling in toward the shore: one white line for each wave, in the 6 s before it arrives
const crestM = new THREE.MeshBasicMaterial({ color: 0xF4FBFC, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false });
const crests = WV.map(w => { const m = new THREE.Mesh(new THREE.BoxGeometry(120, 0.12, w.big ? 1.1 : 0.55), crestM.clone()); m.visible = false; scene.add(m); return m; });
const frontZ = new Float32Array(NX + 1), wetZ0 = new Float32Array(NX + 1), wetZ1 = new Float32Array(NX + 1);
function updateSea(t) {
  frontZ.fill(-0.5);
  for (const w of WV) { const e = extAt(w, t); if (e < 0) continue; for (let i = 0; i <= NX; i++) { const x = X0 + (X1 - X0) * i / NX, z = reachAt(w, x) * e; if (z > frontZ[i]) frontZ[i] = z; } }
  const ep = t < T.b6 ? 0 : 1, dry = sm(T.b6 - 0.35, T.b6 + 0.35, t);
  for (let i = 0; i <= NX; i++) { const x = X0 + (X1 - X0) * i / NX; wetZ0[i] = wetAt(x, Math.min(t, T.b6), 0); wetZ1[i] = wetAt(x, t, 1); }
  setStrip(wetG0, 0.012, () => -0.6, (x, i) => wetZ0[i]); wetM0.opacity = 1 - dry; wet0.visible = dry < 0.99;
  setStrip(wetG1, 0.014, () => -0.6, (x, i) => wetZ1[i]); wetM1.opacity = dry; wet1.visible = dry > 0.01;
  setStrip(wetLineG, 0.018, (x, i) => (ep ? wetZ1[i] : wetZ0[i]) - 0.08, (x, i) => (ep ? wetZ1[i] : wetZ0[i]) + 0.08); lineM.opacity = 0.55 * (ep ? dry : 1 - dry) + 0.1;
  setStrip(swashG, 0.05, () => -0.7, (x, i) => frontZ[i]);
  const bigOn = WV.reduce((a, w) => w.big >= 2 && extAt(w, t) > 0 ? Math.max(a, extAt(w, t)) : a, 0);
  setStrip(foamG, 0.065, (x, i) => frontZ[i] - 0.32 - 1.1 * bigOn, (x, i) => frontZ[i] + 0.06);
  foamM.opacity = 0.95; swashM.color.setRGB(lerp(0.56, 0.9, bigOn), lerp(0.85, 0.97, bigOn), lerp(0.89, 1.0, bigOn)); swashM.opacity = 0.82 + 0.12 * bigOn;
  WV.forEach((w, k) => { const u = (t - (w.ta - 6)) / 6, m = crests[k]; m.visible = u > 0 && u < 1.03; if (!m.visible) return; m.position.set(0, 0.07, lerp(-26, -0.6, eio(Math.min(1, u)))); m.material.opacity = 0.85 * Math.min(1, u * 4); m.scale.y = 1 + (w.big ? 2.2 : 0) * u; });
}
// the ruler on the sand (from "losing streaks"): a dashed line for each streak length
const rulerG = new THREE.Group(); scene.add(rulerG); const rulerL = [];
for (let L = 1; L <= 5; L++) { const b = new GB(); for (let x = YX - 2.9; x < YX + 3.7; x += 0.55) b.box(0.34, 0.03, 0.09, L === 5 ? 0xFF5A4E : 0xFFFFFF, x, 0.075, ZL(L)); const m = new THREE.Mesh(b.geo(), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, transparent: true, opacity: 0 })); rulerG.add(m); rulerL.push(m); }
const frontAt = x => { const f = (x - X0) / (X1 - X0) * NX, i = Math.max(0, Math.min(NX - 1, Math.floor(f))); return lerp(frontZ[i], frontZ[i + 1], f - i); };

// ───────────────────────── towels, the umbrella, the tower
const TW = (b, x, z, w, d, c1, c2) => { b.box(w, 0.04, d, c1, x, 0.03, z); for (let k = 0; k < 3; k++) b.box(w + 0.01, 0.045, d * 0.08, c2, x, 0.032, z - d * 0.3 + k * d * 0.3); };
const towelsG = new GB();
TW(towelsG, -2.6, 6.9, 0.9, 1.7, 0xD8423A, 0xF6EFE2); TW(towelsG, -3.6, 7.1, 0.9, 1.7, 0x3B6FB8, 0xF6EFE2); towelsG.box(0.5, 0.36, 0.34, 0x2FA39A, -3.1, 0.2, 8.0);
TW(towelsG, -6.4, 11.0, 1.8, 1.6, 0x7A4FA0, 0xF7D24A);
const famTowels = towelsG.mesh(); scene.add(famTowels);
const famWetM = new THREE.MeshBasicMaterial({ color: 0x14202A, transparent: true, opacity: 0, depthWrite: false });
const famWet = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.0).rotateX(-Math.PI / 2), famWetM); famWet.position.set(-3.1, 0.06, 7.0); scene.add(famWet);
const umb = umbrella(1.25, 0xE0342C, 0xF6EFE2); umb.position.set(-6.7, 0, 10.4); umb.rotation.z = 0.08; scene.add(umb);
// your towel (amber stripes): being laid on frame 0; the coins on it are your trade size
const YT0 = [YX, 6.5];
const youTowel = new THREE.Group(); { const b = new GB(); TW(b, 0, 0, 1.0, 1.75, 0xF7A600, 0xFFF4D6); youTowel.add(b.mesh()); youTowel.position.set(YT0[0], 0, YT0[1]); scene.add(youTowel); }
const yTowelWetM = new THREE.MeshBasicMaterial({ color: 0x1A2430, transparent: true, opacity: 0, depthWrite: false });
const yTowelWet = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 1.77).rotateX(-Math.PI / 2), yTowelWetM); yTowelWet.position.y = 0.06; youTowel.add(yTowelWet);
const bag = (() => { const b = new GB(); b.box(0.5, 0.34, 0.3, 0x3B4A9A, 0, 0.17, 0); b.box(0.52, 0.06, 0.32, 0x2A3470, 0, 0.36, 0); return b.mesh(); })(); bag.position.set(YX + 0.75, 0, 7.6); scene.add(bag);
const COIN = new THREE.CylinderGeometry(0.15, 0.15, 0.05, 14), coins = [];
for (let k = 0; k < 16; k++) { const m = new THREE.Mesh(COIN, GOLD); m.castShadow = true; m.visible = false; scene.add(m); coins.push(m); }
// the lifeguard tower (right of the camera on the sand)
const TOW = [9.6, 0, 13.6];
{ const b = new GB(), wd = 0xF2EEE2, tx = TOW[0], tz = TOW[2];
  for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b.box(0.16, 2.5, 0.16, 0xD8D2C2, tx + dx * 1.05, 1.25, tz + dz * 1.05);
  b.box(2.6, 0.18, 2.6, 0xC9C2B0, tx, 2.5, tz); b.box(2.2, 1.5, 1.8, 0xE0342C, tx, 3.35, tz + 0.25); b.box(2.5, 0.16, 2.3, wd, tx, 4.16, tz + 0.2); b.box(2.24, 0.5, 0.06, 0x2A3440, tx, 3.5, tz - 0.66);
  for (let k = 0; k < 6; k++) b.box(0.9, 0.06, 0.28, wd, tx - 0.4, 0.35 + k * 0.38, tz + 1.4 + k * 0.32);   // the ramp
  b.cyl(0.04, 0.04, 2.2, 5, 0xE8E2D0, tx + 1.2, 5.2, tz + 1.0); b.box(0.06, 0.5, 0.8, 0xE0342C, tx + 1.2, 6.0, tz + 1.4);   // flag
  b.box(1.5, 0.6, 0.06, 0xFFFDF5, tx, 1.7, tz - 1.12);                                                                  // the sign board
  const m = b.mesh(); scene.add(m); }

// ───────────────────────── people
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.14 });
const youG = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }); youG.material = YOU_MAT; scene.add(youG);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); scene.add(youRing);
const fam = [{ x: -3.25, z: 8.3, s: 1, c: 0x3B6FB8, k: 1 }, { x: -2.15, z: 8.35, s: 0.96, c: 0xE8508A, k: 3 }, { x: -2.7, z: 7.5, s: 0.66, c: 0x4CC38A, k: 2 }].map(f => { const m = person({ robe: f.c, skin: SKIN[f.k], short: 0x2A1E16 }); m.scale.setScalar(f.s); scene.add(m); return Object.assign(f, { m }); });
const couple = [[-7.1, 11.3, 0xF6EFE2, 4], [-6.0, 11.45, 0x2FA39A, 0]].map(([x, z, c, k]) => { const m = person({ robe: c, skin: SKIN[k], short: 0x3A2A1E }); m.position.set(x, 0, z); m.rotation.y = Math.PI / 2; m.scale.set(1, 0.72, 1); scene.add(m); return m; });
const kid = person({ robe: 0xF7D24A, skin: SKIN[2], short: 0x2A1E16, s: 0.62 }); scene.add(kid);
const bucket = (() => { const b = new GB(); b.cyl(0.13, 0.1, 0.22, 8, 0xE0342C, 0, 0.11, 0); return b.mesh(); })(); scene.add(bucket);
const guard = person({ robe: 0xE0342C, skin: SKIN[1], short: 0x2A1E16 }); guard.position.set(TOW[0] + 0.3, 2.59, TOW[2] - 0.9); guard.rotation.y = Math.PI / 2; scene.add(guard);
const binoc = (() => { const b = new GB(); b.box(0.12, 0.12, 0.3, 0x1C1C22, 0, 0, 0); b.cyl(0.06, 0.06, 0.16, 8, 0x1C1C22, 0.0, 0, -0.08, Math.PI / 2, 0, 0); return b.mesh(); })(); scene.add(binoc);
const walkers = [[-19.5, 3.0, 0x7A4FA0, 0], [21.0, 4.2, 0xD9664A, 2], [-24, 8.6, 0x2F6FB8, 4], [26.0, 8.2, 0xF6EFE2, 1]].map(([x, z, c, k], i) => { const m = person({ robe: c, skin: SKIN[k], short: 0x3A2A1E, s: 0.95 }); scene.add(m); return { m, x, z, ph: i * 1.3, dir: i % 2 ? -1 : 1 }; });
// gulls
const gullG = (() => { const b = new GB(); b.box(0.5, 0.04, 0.12, 0xFFFFFF, -0.22, 0, 0, 0, 0, 0.35); b.box(0.5, 0.04, 0.12, 0xFFFFFF, 0.22, 0, 0, 0, 0, -0.35); return b.geo(); })();
const gulls = [0, 1, 2, 3].map(i => { const m = new THREE.Mesh(gullG, new THREE.MeshBasicMaterial({ color: 0xFFFFFF, toneMapped: false, side: THREE.DoubleSide })); scene.add(m); return { m, ph: i * 1.7, y: 7 + i * 1.3, z: -2 - i * 3, sp: 2.2 + i * 0.4, x0: -18 + i * 9 }; });

// you: laying the towel on frame 0; lying on it through the twenty minutes; up and back when the wave comes; back at your towel for the trades;
// a bigger towel at "size up"; back again when the wave of five comes; at the end you sit high on the dry sand
const yStand = [YX, 7.85];
function youAt(t) {
  if (t < T.small4 - 0.1) { const bend = win(t, -1, 1.15, 0.01, 0.4); return { x: yStand[0], z: yStand[1], a: Math.PI / 2, mv: 0, hop: 0, bend }; }
  if (t < T.hit4) { const u = seg(t, T.small4 - 0.1, T.small4 + 0.35); return { x: YX + 0.08, z: lerp(yStand[1], YT0[1] - 0.6, u), a: -Math.PI / 2, mv: 0, hop: 0, lie: eio(u), bend: 0 }; }
  if (t < T.b6 - 0.7) { const u = seg(t, T.hit4, T.hit4 + 1.0); return { x: YX + 0.3 * u, z: lerp(YT0[1] - 0.6, 13.6, eo(u)), a: -Math.PI / 2, mv: u < 1 ? 1 : 0, hop: Math.sin(Math.PI * seg(t, T.hit4, T.hit4 + 0.45)) * 0.55, lie: 1 - seg(t, T.hit4, T.hit4 + 0.25), bend: 0 }; }
  if (t < T.b6 + 0.3) { const u = eio(seg(t, T.b6 - 0.7, T.b6 + 0.3)); return { x: lerp(YX + 0.3, yStand[0], u), z: lerp(13.6, yStand[1] + 0.9, u), a: Math.PI / 2, mv: 1, hop: 0 }; }
  if (t < T.hit9) return { x: yStand[0], z: yStand[1] + 0.9, a: Math.PI / 2, mv: 0, hop: 0 };
  if (t < T.b12 - 0.2) { const u = seg(t, T.hit9, T.hit9 + 0.9); return { x: yStand[0], z: lerp(yStand[1] + 0.9, 12.2, eo(u)), a: Math.PI / 2, mv: u < 1 ? 1 : 0, hop: Math.sin(Math.PI * seg(t, T.hit9, T.hit9 + 0.4)) * 0.5 }; }
  return { x: yStand[0] - 0.4, z: 13.2, a: Math.PI / 2, mv: 0, hop: 0, sit: sm(T.b12 - 0.2, T.b12 + 0.5, t) };
}
function famAt(f, t) {                                            // the family jumps up and back when their sneaker wave comes
  const u = seg(t, T.beat2 + 0.1, T.beat2 + 1.0);
  return { x: f.x + 0.2 * eo(u), z: f.z + 2.2 * eo(u), a: Math.PI / 2, mv: u > 0 && u < 1 ? 1 : 0, hop: Math.sin(Math.PI * seg(t, T.beat2 + 0.05, T.beat2 + 0.4)) * 0.4 };
}

// ───────────────────────── camera path (spherical keys around a target; dn = degrees the target sits below the middle of the frame)
const yTg = (dx = 0, dy = 0, dz = 0) => t => { const p = youAt(t); return [p.x + dx, dy, p.z + dz]; };
const CAM = [
  { t: 0, tg: [-1.0, 0.9, 6.3], d: 18.5, az: 2, el: 27, dn: 6 },                                     // frame 0: the beach and the sea, you laying your towel, the family, the kid, the tower
  { t: 1.2, tg: [-1.1, 0.9, 6.2], d: 17.6, az: 1, el: 26.5, dn: 6, mv: 1 },
  { t: T.beat2 + 0.2, tg: [-2.6, 0.8, 7.0], d: 11.5, az: -14, el: 20, dn: 5, mv: 3 },                // the family's towels: a wave runs far past the others
  { t: T.turn - 0.1, tg: [-2.4, 0.8, 7.6], d: 10.8, az: -10, el: 20, dn: 5 },
  { t: T.trades2 + 0.1, tg: [YX, 0.7, 6.9], d: 7.0, az: 160, el: 30, dn: 4, mv: 3 },            // the turn: the coins on your towel
  { t: T.same2 + 0.2, tg: [YX, 0.7, 6.9], d: 6.6, az: 166, el: 31, dn: 4 },
  { t: T.why + 0.4, tg: [0, 0, 4.5], d: 34, az: 4, el: 58, dn: 6, mv: 3 },                            // "here's why": high over the beach, the wet line, the waves
  { t: T.small4 + 0.2, tg: [0.5, 0, 5], d: 30, az: 8, el: 52, dn: 6, mv: 1 },
  { t: T.one4 - 0.1, tg: [YX - 0.3, 0.5, 6.2], d: 21, az: 20, el: 30, dn: 5, mv: 1 },                  // twenty minutes go by
  { t: T.far4 + 0.2, tg: yTg(-0.4, 0.8, -1.6), d: 13, az: 24, el: 20, dn: 2, mv: 3 },                // one wave runs far past the rest: low, from the side
  { t: T.rest4 + 0.3, tg: yTg(-0.4, 0.8, -1.8), d: 13.5, az: 28, el: 20, dn: 2 },
  { t: T.life5 + 0.15, tg: [TOW[0] + 0.3, 3.7, TOW[2] - 0.9], d: 7.0, az: -142, el: 8, dn: 2, mv: 3 },  // the lifeguard watches the sea
  { t: T.trust5 + 0.3, tg: [TOW[0] - 0.6, 3.0, TOW[2] - 1.6], d: 13.5, az: -122, el: 13, dn: 3, mv: 1 },
  { t: T.waves6 + 0.1, tg: [YX + 0.2, 0, 4.6], d: 20, az: 18, el: 50, dn: 5, mv: 3 },                // the sand becomes a ruler: the waves are your losing streaks
  { t: T.streaks6 + 0.3, tg: [YX + 0.2, 0, 4.8], d: 19, az: 20, el: 48, dn: 5 },
  { t: T.twenty7 + 0.2, tg: [YX + 0.2, 0.3, 5.6], d: 15, az: 16, el: 30, dn: 4, mv: 3 },             // rehook: twenty trades, the worst reaches 3
  { t: T.size7 + 0.2, tg: [YX + 0.2, 0.3, 6.6], d: 12, az: 10, el: 32, dn: 4, mv: 1 },               // ... so you size up
  { t: T.b8 + 0.4, tg: [YX, 0.3, 6.2], d: 20, az: -14, el: 38, dn: -7, mv: 3 },                        // a strategy that wins six in ten
  { t: T.two9 + 0.2, tg: [YX, 0.3, 6.2], d: 18, az: -22, el: 34, dn: -7, mv: 1 },
  { t: T.five9 - 0.2, tg: [YX, 0.4, 6.8], d: 14, az: -34, el: 26, dn: -7, mv: 1 },                     // the wave of five
  { t: T.seven9 + 0.2, tg: [YX, 0.4, 7.2], d: 15, az: -38, el: 26, dn: -7 },
  { t: T.never10 + 0.2, tg: [TOW[0] - 1.0, 2.4, TOW[2] - 2.0], d: 15, az: 24, el: 14, dn: 3, mv: 3 },  // you'd never trust the sea after twenty waves
  { t: T.waves10 + 0.4, tg: [TOW[0] - 1.4, 2.2, TOW[2] - 2.4], d: 15, az: 18, el: 14, dn: 3 },
  { t: T.trust11 + 0.2, tg: yTg(0, 0.9, -1.2), d: 9.5, az: 165, el: 20, dn: 3, mv: 3 },            // but you trust a strategy after twenty trades
  { t: T.b12 - 0.1, tg: yTg(0, 0.9, -1.4), d: 9.0, az: 170, el: 20, dn: 3 },
  { t: T.b12 + 2.2, tg: [0.5, 0.9, 7.5], d: 22, az: 4, el: 26, dn: 2, mv: 1 },                       // golden light: you sit high on the dry sand and watch
  { t: DUR + 0.4, tg: [0.5, 0.9, 7.5], d: 23.5, az: 2, el: 26, dn: 2 },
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
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null, brdEl = null, wrdEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl && e !== brdEl && e !== wrdEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
let YMIN = SH ? 700 : 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] && p[0] > 40 && p[0] < W - 40 && p[1] > 120 && p[1] < H - 120 ? o : 0, sc);   // hidden when its point is off the frame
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
const capEl = document.getElementById('cap'); let capIdx = -2, capTop = -1;
function updateCaption(t) {
  const ct = Math.round(300 + SH); if (ct !== capTop) { capTop = ct; capEl.style.top = ct + 'px'; }
  let idx = -1; for (let i = 0; i < chunks.length; i++) if (t >= chunks[i].s && t < chunks[i].hide) { idx = i; break; }
  if (idx !== capIdx) { capIdx = idx; capEl.innerHTML = idx < 0 ? '' : chunks[idx].ws.map(w => `<span class="w${w.kw ? ' kw' : ''}">${w.t.replace(/&/g, '&amp;')}</span>`).join(''); }
  if (idx < 0) return;
  const c = chunks[idx], spans = capEl.children, cover = idx === 0 && t < c.ws[0].s - 0.05;
  c.ws.forEach((w, i) => { const nx = c.ws[i + 1]; const st = cover ? 'cur' : t < w.s - 0.05 ? 'fut' : (nx && t >= nx.s - 0.05) ? 'said' : 'cur'; const cl = 'w' + (w.kw ? ' kw' : '') + (st === 'cur' ? '' : ' ' + st); if (spans[i].className !== cl) spans[i].className = cl; });
}
const mark = l => l.replace(/\*([^*]+)\*/g, '<em>$1</em>');
{ const st = document.createElement('style'); st.textContent = `
.pile{width:900px;box-sizing:border-box;padding:26px 0 24px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.pile .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#FFD27A;}
.pile .f{margin-top:16px;font:800 92px/1 'JBM',monospace;color:#FFC84A;letter-spacing:-3px;}
.pile .f small{font:700 34px/1 'Figtree',sans-serif;letter-spacing:0;color:#fff;margin-left:10px;}
.pile .l{margin-top:14px;font:700 34px/1.2 'Figtree',sans-serif;color:#fff;white-space:nowrap;}
.pile .l b{font:800 40px/1 'JBM',monospace;color:#FFC84A;}
.pile .src{margin-top:14px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.06em;color:rgba(255,255,255,.62);}
.clk .f{font-size:110px;}
.sq{line-height:0;white-space:nowrap;margin-top:18px;}
.sq i{display:inline-block;width:34px;height:34px;border-radius:8px;margin:0 3px;background:rgba(120,190,230,.22);border:2px solid rgba(160,210,255,.45);box-sizing:border-box;vertical-align:middle;}
.sq i.l{background:#FF5A4E;border-color:#FF5A4E;}
.sq i.o{opacity:.12;}
.sq i.hl{box-shadow:0 0 0 4px #fff,0 0 18px rgba(255,90,78,.9);}
.g200{display:grid;grid-template-columns:repeat(20,32px);gap:5px 6px;justify-content:center;margin-top:16px;}
.g200 i{display:block;width:32px;height:15px;border-radius:4px;background:rgba(255,255,255,.06);border:1.5px solid rgba(255,255,255,.14);box-sizing:border-box;}
.g200 i.w{background:rgba(120,190,230,.3);border-color:rgba(160,210,255,.4);}
.g200 i.l{background:#FF5A4E;border-color:#FF5A4E;}
.g200 i.hl{background:#FFC84A;border-color:#FFF;box-shadow:0 0 12px rgba(255,200,74,.95);}
.pr{display:flex;justify-content:center;gap:26px;margin-top:16px;}
.pr > div{width:380px;padding:14px 0 12px;border-radius:20px;background:rgba(255,255,255,.07);border:2px solid rgba(255,255,255,.18);}
.pr .k{font:700 22px/1.1 'Inter',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#FFD27A;}
.pr .v{margin-top:8px;font:800 56px/1 'JBM',monospace;color:#fff;}
.pr .on{background:rgba(247,166,0,.2);border-color:#F7A600;}
.pr .on .v{color:#FFC84A;}
.rows{width:960px;box-sizing:border-box;padding:24px 26px 22px;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.rows .rw{display:flex;align-items:center;gap:14px;margin:10px 0;}
.rows .rw span{width:250px;flex:none;text-align:left;font:700 26px/1.15 'Inter',sans-serif;color:#FFD27A;white-space:normal;}
.rows .d{flex:1;font:800 44px/1 'JBM',monospace;color:#fff;text-align:left;}
.rows .d small{font:700 26px/1 'Figtree',sans-serif;color:rgba(255,255,255,.75);margin-left:8px;}
.rows .v{flex:none;margin-left:6px;font:800 23px/1.1 'Inter',sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#fff;white-space:normal;width:150px;text-align:center;padding:10px 6px;border-radius:12px;background:rgba(255,255,255,.1);}
.rows .v.in{background:#3FAE6A;}
.rows .v.out{background:#F7A600;color:#1C1300;}
.rl{font:800 22px/1 'Inter',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#fff;background:rgba(8,10,26,.62);padding:8px 12px 7px;border-radius:10px;border:1.5px solid rgba(255,255,255,.35);}
.rl.on{background:#FF5A4E;border-color:#FF5A4E;}
.rl.w{background:#F7A600;color:#1C1300;border-color:#F7A600;}
.tag.rd{color:#fff;background:#E0342C;border-color:#E0342C;}
.tag.wh{color:#12131C;background:#FFFDF5;border-color:#FFFDF5;}
.tag.wh b{color:#12131C;}
.tag.lg{font-size:27px;padding:13px 20px 12px;border-radius:14px;}
.tag.lg b{font-size:36px;}
`; document.head.appendChild(st); }
const subChip = !BAN && !BRD && !WRD && TIM.sub ? mk('chip', TIM.sub) : null;
const youTag = mk('tag am', 'you'), famTag = mk('tag rd lg', 'soaked'), wetTag = mk('tag grey', 'highest wave so far');
const sizeTag = mk('tag am lg', 'your trade size'), turnChip = mk('chip am', 'your trades · sized the same way');
const clkEl = mk('pile clk', '<div class="t">watching the sea</div><div class="f">0:00</div><div class="l">small waves · then <b>one</b> runs far up the sand</div><div class="src">NWS · sneaker waves can come after 10–20 min of small ones</div>');
const clkF = clkEl.querySelector('.f'), clkL = clkEl.querySelector('.l'), clkSrc = clkEl.querySelector('.src');
const sneakTag = mk('tag rd lg', 'sneaker wave · <b>150</b> ft up the beach');
const guardTag = mk('tag wh lg', 'watch <b>20</b> min first'), guardChip = mk('chip', 'lifeguards · watch twenty minutes · NWS');
const ruleChip = mk('chip am', 'the waves · your losing streaks');
const RL = [1, 2, 3, 4, 5].map(L => mk('rl', L === 1 ? '1 loss' : `${L} in a row`));
const s20El = mk('pile', '<div class="t">your first 20 trades · our example</div><div class="sq">' + [...STRIP.slice(0, 20)].map(c => `<i class="${c === 'L' ? 'l' : ''}"></i>`).join('') + '</div><div class="l">worst streak so far · <b>3</b> in a row</div>');
const s20Q = [...s20El.querySelectorAll('.sq i')], s20L = s20El.querySelector('.l');
const upTag = mk('tag am lg', 'size <b>×2</b>');
const s200El = mk('pile', '<div class="t">a strategy that wins 6 in 10 · 200 trades</div><div class="g200">' + [...STRIP].map(() => '<i></i>').join('') + '</div><div class="pr"><div><div class="k">within 20 trades</div><div class="v">1 in 10</div></div><div class="on"><div class="k">within 200 trades</div><div class="v">7 in 10</div></div></div><div class="l"><b>5</b> losses in a row · exact odds <b>71%</b></div><div class="src">trades independent · our example strip · odds.py</div>');
const g200 = [...s200El.querySelectorAll('.g200 i')], s200P = [...s200El.querySelectorAll('.pr > div')], s200L = s200El.querySelector('.l'), s200Src = s200El.querySelector('.src'), s200T = s200El.querySelector('.t');
const FIVE = RUNS.find(r => r.L === 5);
const hitTag = mk('tag rd lg', '<b>5</b> in a row'), sixChip = mk('chip am', 'a strategy · wins 6 trades in 10');
const rowsEl = mk('rows', '<div class="rw"><span>the sea</span><div class="d">20<small>waves</small></div><div class="v in">you wait</div></div><div class="rw"><span>a strategy</span><div class="d">20<small>trades</small></div><div class="v out">you size up</div></div>');
const rowRw = [...rowsEl.querySelectorAll('.rw')], rowV = [...rowsEl.querySelectorAll('.v')];
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '') + (LS.point ? `<div class="p"><div><b>${LS.point[0]}</b><span>${LS.point[1]}</span></div></div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null, lPt = lcard ? lcard.querySelector('.p') : null;
let PT_H = 0;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px';
    if (lPt) { const b = lPt.querySelector('b'), sp = lPt.querySelector('span'); if (b.scrollWidth > 820) b.style.fontSize = (46 * 820 / b.scrollWidth).toFixed(1) + 'px'; if (sp.scrollWidth > 820) sp.style.fontSize = (31 * 820 / sp.scrollWidth).toFixed(1) + 'px'; PT_H = lPt.firstChild.offsetHeight; lPt.style.height = '0px'; } }
  for (const e of [clkEl, s20El, s200El]) for (const q of ['.t', '.l', '.src']) for (const x of e.querySelectorAll(q)) if (x.scrollWidth > 860) x.style.fontSize = (parseFloat(getComputedStyle(x).fontSize) * 860 / x.scrollWidth).toFixed(1) + 'px';
}
const foot = document.getElementById('foot');
foot.textContent = 'Sneaker waves: 10–20 min of small waves, then one 150 ft (45 m) up the beach: NWS.\nExample strategy, 6 wins in 10, trades independent: 5 losses in a row within 200 trades 71% (ours). Not advice.';
const setCls = (e, c) => { if (e.className !== c) e.className = c; };
const setHTML = (e, s) => { if (e.innerHTML !== s) e.innerHTML = s; };

function updateUI(t) {
  SH = shAt(t); YMIN = SH0 ? 540 + 160 * SH / SH0 : 540;
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, T.wave1 + 0.2, 0.01, 0.3), 1);
  const y = youAt(t);
  putW(youTag, proj(y.x, 2.3 + y.hop, y.z), Math.max(win(t, -1, T.trades2 - 0.15, 0.01, 0.2), win(t, T.hit4 + 0.3, T.b5, 0.2, 0.2), win(t, T.rehook, T.size7 - 0.1, 0.2, 0.2), win(t, T.trust11 - 0.1, T.b12 - 0.1, 0.2, 0.2)), 1);
  putW(wetTag, proj(YX - 1.2, 0.3, WET0(YX - 1.2)), win(t, -1, T.beat2 + 0.05, 0.01, 0.15), 1);
  putW(famTag, proj(-2.8, 2.4, 9.2), win(t, T.beat2 + 0.35, T.turn + 0.1, 0.15, 0.2), pop(t, T.beat2 + 0.35));
  putW(sizeTag, proj(YX, 1.0, YT0[1]), win(t, T.size2 - 0.1, T.why + 0.15, 0.15, 0.2), pop(t, T.size2 - 0.1));
  put(turnChip, W / 2, 472, win(t, T.trades2 + 0.05, T.why + 0.1, 0.2, 0.2), pop(t, T.trades2 + 0.05));
  // twenty minutes of small waves, then one far past the rest
  { const o = win(t, T.small4 - 0.25, T.far4 + 0.2, 0.22, 0.25), mins = Math.min(20, Math.floor(20 * seg(t, T.small4, T.one4 - 0.7)));
    setHTML(clkF, mins + ':00'); clkL.style.opacity = seg(t, T.one4 - 0.2, T.one4 + 0.1).toFixed(2); clkSrc.style.opacity = seg(t, T.minutes4, T.minutes4 + 0.3).toFixed(2);
    put(clkEl, W / 2, 1290, o, pop(t, T.small4 - 0.25)); }
  putW(sneakTag, proj(YX - 0.5, 1.6, Math.max(8, frontAt(YX - 0.5))), win(t, T.far4 + 0.1, T.b5 + 0.2, 0.15, 0.2), pop(t, T.far4 + 0.1));
  // the lifeguard
  putW(guardTag, proj(TOW[0], 1.7, TOW[2] - 1.15), Math.max(win(t, T.watch5 - 0.1, T.b6 - 0.1, 0.18, 0.2), win(t, T.never10 + 0.1, T.b11, 0.2, 0.2)), pop(t, T.watch5 - 0.1));
  put(guardChip, W / 2, 472, win(t, T.life5, T.b6 - 0.1, 0.2, 0.2), pop(t, T.life5));
  // the ruler: the waves are your losing streaks
  put(ruleChip, W / 2, 472, win(t, T.waves6 - 0.05, T.rehook, 0.2, 0.2), pop(t, T.waves6 - 0.05));
  { const wl = wetAt(YX, t, 1);
    RL.forEach((e, k) => { const L = k + 1, t0 = T.waves6 + k * 0.22, top = Math.max(...WV.filter(w => w.ep === 1 && w.run && t >= w.ta + w.rise * 0.8).map(w => w.run.L), 0);
      setCls(e, 'abs rl' + (t > T.b6 && wl >= ZL(L) - 0.2 && L === Math.min(5, Math.max(1, top)) ? ' on' : ''));
      putW(e, proj(YX - 3.5, 0.1, ZL(L)), win(t, t0, T.b10 - 0.2, 0.2, 0.25), pop(t, t0), YMIN, 1700); }); }
  // twenty trades: the worst reaches 3
  { const o = win(t, T.twenty7 - 0.2, T.b8 + 0.1, 0.2, 0.25); s20Q.forEach((e, i) => { const on = t >= trT(i) - 0.05; setCls(e, (STRIP[i] === 'L' ? 'l' : '') + (on ? '' : ' o') + (on && STRIP[i] === 'L' && i >= 7 && i <= 9 ? ' hl' : '')); });
    s20L.style.opacity = seg(t, T.worst7, T.worst7 + 0.3).toFixed(2); put(s20El, W / 2, 1300, o, pop(t, T.twenty7 - 0.2)); }
  putW(upTag, proj(YX, 1.4, YT0[1] + 0.8), win(t, T.size7 + 0.05, T.b8 + 0.4, 0.15, 0.2), pop(t, T.size7 + 0.05));
  // two hundred trades
  { const o = win(t, T.strategy8 - 0.2, T.b10 - 0.05, 0.22, 0.25);
    g200.forEach((e, i) => { const on = i < 20 ? t >= T.strategy8 - 0.2 : t >= trT(i) - 0.03; const hl = i >= FIVE.i && i < FIVE.i + 5 && t >= T.hit9 - 0.15; setCls(e, !on ? '' : hl ? 'hl' : STRIP[i] === 'L' ? 'l' : 'w'); });
    s200P[0].style.opacity = seg(t, T.loses9, T.loses9 + 0.3).toFixed(2); s200P[1].style.opacity = seg(t, T.seven9 - 0.1, T.seven9 + 0.2).toFixed(2); s200P[1].style.transform = `scale(${(0.85 + 0.15 * back(seg(t, T.seven9 - 0.1, T.seven9 + 0.3))).toFixed(3)})`;
    s200L.style.opacity = seg(t, T.ten9, T.ten9 + 0.3).toFixed(2); s200Src.style.opacity = seg(t, T.ten9 + 0.2, T.ten9 + 0.5).toFixed(2);
    put(s200El, W / 2, 1250, o, pop(t, T.strategy8 - 0.2)); }
  put(sixChip, W / 2, 472, win(t, T.six8 - 0.1, T.two9 - 0.1, 0.18, 0.2), pop(t, T.six8 - 0.1));
  putW(hitTag, proj(YX, 1.3, ZL(5) + 0.4), win(t, T.hit9, T.b10 - 0.1, 0.12, 0.2), pop(t, T.hit9) * (1 + 0.1 * win(t, T.hit9, T.hit9 + 0.3, 0.05, 0.2)));
  // twenty waves, twenty trades
  { const o = win(t, T.never10 - 0.15, T.b12 - 0.15, 0.22, 0.25);
    rowRw[1].style.opacity = seg(t, T.b11 - 0.1, T.b11 + 0.2).toFixed(2); rowV[0].style.opacity = seg(t, T.waves10 - 0.1, T.waves10 + 0.2).toFixed(2); rowV[1].style.opacity = seg(t, T.trades11 - 0.1, T.trades11 + 0.2).toFixed(2);
    place(rowsEl, W / 2, 740, o, pop(t, T.never10 - 0.15)); }
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`;
    if (lPt) { const q = eo(seg(t, T.point, T.point + 0.4)); lPt.style.height = (PT_H * q).toFixed(1) + 'px'; lPt.style.marginTop = (30 * q).toFixed(1) + 'px'; lPt.style.marginBottom = (-40 * q).toFixed(1) + 'px'; lPt.firstChild.style.opacity = seg(t, T.point + 0.12, T.point + 0.45).toFixed(3); }
    put(lcard, W / 2, 880, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function poseWalker(m, p, t, ph, sc = 1) { m.position.set(p.x, (p.mv ? Math.abs(Math.sin(t * 9 + ph)) * 0.08 * p.mv : 0) + (p.hop || 0), p.z); m.rotation.set(0, p.a, p.mv ? -0.08 * p.mv : 0); m.scale.setScalar(sc); }
function stack(n, x, z, t0, wash, t) {                              // a stack of n coins on your towel; washed toward the sea from `wash`
  const out = c01((t - wash) / 1.2);
  coins.forEach((m, k) => { if (k >= n || t < t0) { if (k >= n) return; m.visible = false; return; } m.visible = true; const drop = c01((t - t0 - k * 0.04) / 0.18);
    m.position.set(x + (hash(k * 3.1) - 0.5) * 0.05 - out * (0.4 + hash(k) * 1.2) * 0.3, 0.06 + k * 0.055 * (1 - out) + (1 - drop) * 0.6, z - out * (1.5 + hash(k * 7.7) * 2.5)); m.rotation.set(out * 1.2 * hash(k), 0, out * 0.9); });
}
function renderAt(t) {
  const s = skyAt(t);
  paintSky(s); scene.fog.color.setRGB(...s.fog);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  updateSea(t);

  // your towel: laid on frame 0 (it unrolls); soaked by the sneaker wave; a fresh one for the trades; twice the size at "size up"; soaked by the wave of five
  { const lay = eo(seg(t, -0.6, 1.0)), big = 1 + 0.75 * back(seg(t, T.size7, T.size7 + 0.45)) * (t > T.size7 ? 1 : 0), ep1 = t >= T.b6;
    youTowel.scale.set(big, 1, (0.35 + 0.65 * lay) * big); youTowel.position.set(YT0[0], 0, YT0[1] + (big - 1) * 0.55 + (1 - lay) * 0.55);
    const soak = ep1 ? seg(t, T.hit9 - 0.1, T.hit9 + 0.4) : seg(t, T.hit4 - 0.1, T.hit4 + 0.4) * (1 - seg(t, T.b6 - 0.4, T.b6));
    yTowelWetM.opacity = 0.45 * soak; }
  if (t < T.b6) stack(6, YX - 0.15, YT0[1] - 0.2, T.size2 - 0.05, T.hit4, t); else if (t < T.size7) stack(6, YX - 0.15, YT0[1] - 0.2, T.b6 + 0.2, 1e9, t); else stack(14, YX - 0.15, YT0[1] - 0.05, T.size7 + 0.05, T.hit9, t);
  bag.position.set(YX + 0.75 + (t > T.size7 ? 0.45 : 0), 0, 7.6 + (t > T.size7 ? 0.7 : 0));
  famWetM.opacity = 0.3 * seg(t, T.beat2 + 0.0, T.beat2 + 0.5) * (1 - seg(t, T.b6 - 0.4, T.b6));
  rulerL.forEach((m, k) => { m.material.opacity = 0.85 * win(t, T.waves6 + k * 0.22, T.b10 - 0.2, 0.25, 0.3); m.visible = m.material.opacity > 0.01; });
  // people
  { const p = youAt(t); poseWalker(youG, p, t, 2.2);
    if (p.lie) { youG.rotation.set(0, p.a, -1.5 * p.lie); youG.position.y = 0.26 * p.lie + (p.hop || 0); }
    else if (p.bend) youG.rotation.set(0, p.a, -0.55 * p.bend);
    if (p.sit) { youG.scale.set(1, 1 - 0.3 * p.sit, 1); }
    youRing.position.set(p.x + 0.05, 0.08, p.z + (p.lie ? 0.85 * p.lie : 0)); youRing.scale.setScalar(1.15 + 0.08 * Math.sin(t * 5)); youRing.visible = true;
    YOU_MAT.emissiveIntensity = 0.16 + 0.2 * (1 - s.sunI / 3.3); }
  fam.forEach((f, i) => poseWalker(f.m, famAt(f, t), t, i * 1.1, f.s));
  { const u = seg(t, -0.2, 3.0), x = lerp(-1.6, 3.4, u), z = 2.3 + 0.2 * Math.sin(t * 2), mv = t < 3.0 ? 1 : 0; poseWalker(kid, { x, z, a: mv ? 0 : Math.PI / 2, mv }, t, 0.4, 0.62); bucket.position.set(x + 0.05, 0.42 + (mv ? Math.abs(Math.sin(t * 9)) * 0.05 : 0), z + 0.28); }
  { const ga = Math.PI / 2 + 0.38 * Math.sin(t * 1.5) * win(t, T.b5 - 0.3, T.b6, 0.3, 0.3); guard.rotation.y = ga; binoc.position.set(guard.position.x + Math.cos(ga) * 0.32, guard.position.y + 1.43, guard.position.z - Math.sin(ga) * 0.32); binoc.rotation.y = ga; } binoc.visible = t > T.b5 - 0.2 || t < T.turn;
  walkers.forEach(w => { const x = w.x + w.dir * ((t * 0.9) % 30) - (w.dir > 0 ? 0 : 0); poseWalker(w.m, { x: w.x + w.dir * t * 0.22, z: w.z, a: w.dir > 0 ? 0 : Math.PI, mv: 0.6 }, t, w.ph, 0.95); });
  gulls.forEach(g => { g.m.position.set(g.x0 + ((t * g.sp + g.ph * 5) % 40) - 20, g.y + Math.sin(t * 1.3 + g.ph) * 0.4, g.z); g.m.rotation.set(0, 0, Math.sin(t * 8 + g.ph) * 0.35); g.m.scale.setScalar(1.6); });

  setCamera(t);
  dome.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(150, Math.max(18, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 340, camTg.y + sd[1] * 340, camTg.z + sd[2] * 340);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[TOW[0] - 1.5, TOW[0] + 1.5, TOW[2] - 1.5, TOW[2] + 2.8, 0, 6.5, 'tower'], [-6.7 - 2.1, -6.7 + 2.1, 10.4 - 2.1, 10.4 + 2.1, 1.8, 3.6, 'umbrella']];
  for (const [x, z, h] of palms) boxes.push([x - 1.6, x + 1.6, z - 1.6, z + 1.6, 0, h + 1, 'palm']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (c.x > x0 - 0.7 && c.x < x1 + 0.7 && c.z > z0 - 0.7 && c.z < z1 + 0.7 && c.y > y0 - 0.7 && c.y < y1 + 0.7) { hit = nm; break; }
    if (!hit) { const p = youAt(t); if (Math.hypot(c.x - p.x, c.z - p.z) < 1.2 && c.y < 2.6) hit = 'you'; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', waves: WV.map(w => [r3(w.ta + w.rise * 0.5), r3(Math.max(w.r0, w.r1)), w.big || 0, w.lapse ? 1 : 0, w.run ? w.run.L : 0]),
  trades: [...Array(200).keys()].map(i => [r3(trT(i)), STRIP[i] === 'L' ? 1 : 0]), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '800 58px JBM', '800 92px JBM', '800 110px JBM', '800 22px Inter', '700 19px Inter', '700 26px Inter', '800 23px Inter', '700 34px Figtree', '800 40px JBM', '800 44px JBM', '800 64px JBM', '800 36px JBM', '800 46px Figtree', '700 31px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
