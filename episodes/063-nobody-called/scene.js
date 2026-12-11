// Nobody Called (episode 63, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: an open-air train platform on a sunny morning. Your phone buzzes and nobody called; at 1.5 s a wave of buzzes runs
// along the platform (two people in three). At the turn the departure board becomes a price chart; three hospital staff on the platform feel buzzes that
// never happened; a meter shows a bar set so low it never misses a call; a new high buzzes on the board and you pick up; a coin draws the chart and still
// makes three new monthly highs, which call you three times; at dusk everyone else boards the train, it leaves, and you are still waiting by the phone.
import * as THREE from 'three';
import { SKIN, rng, GB, person, tower, commuterCar, stationClock } from './kit.js';

// ───────────────────────── basics
const W = 1080, H = 1920, QP = new URLSearchParams(location.search);
const TIM = window.TIMING;
const S = i => TIM.sentences[i - 1].s, E = i => TIM.sentences[i - 1].e;
const strip = s => s.replace(/[.,?!:']/g, '').toLowerCase();
function wt(si, text, nth = 0) { const ws = TIM.words.filter(w => w.si === si && strip(w.t) === strip(text)); if (!ws[nth]) throw new Error('no word ' + si + ' ' + text); return ws[nth].s; }
const DUR = TIM.duration + 1.25; window.DUR = DUR;
const c01 = x => x < 0 ? 0 : x > 1 ? 1 : x, lerp = (a, b, u) => a + (b - a) * u;
const sm = (a, b, x) => { const u = c01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eo = x => 1 - Math.pow(1 - x, 3);
const back = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const seg = (t, a, b) => c01((t - a) / (b - a));
const win = (t, a, b, fi = .25, fo = .25) => Math.min(seg(t, a, a + fi), 1 - seg(t, b, b + fo));
const hash = x => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const R = rng(20261263);
const OPEN = Object.assign({ words: 'question', text: 'banner', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                   // a wave of buzzes runs along the platform (two people in three)
  you1: wt(1, 'you') - 0.05, phone1: wt(1, 'phone') - 0.1, buzz1: wt(1, 'buzz') - 0.1, nobody: wt(1, 'nobody') - 0.05, called1: wt(1, 'called') - 0.1,
  turn: S(2) - 0.05, buzz2: wt(2, 'buzz') - 0.1, trade2: wt(2, 'trade') - 0.1,   // the turn: the departure board becomes a price chart
  why: S(3) - 0.05,
  b4: S(4) - 0.05, hosp: wt(4, 'hospital') - 0.1, two: wt(4, 'two') - 0.1, three4: wt(4, 'three') - 0.1, staff: wt(4, 'staff') - 0.1, never4: wt(4, 'never') - 0.1, happened: wt(4, 'happened') - 0.1,
  b5: S(5) - 0.05, missing: wt(5, 'missing') - 0.1, call5: wt(5, 'call') - 0.1, rather: wt(5, 'rather') - 0.1, fake: wt(5, 'fake') - 0.1,
  b6: S(6) - 0.05, waiting6: wt(6, 'waiting') - 0.1, breakout: wt(6, 'breakout') - 0.1,
  b7: S(7) - 0.05, high7: wt(7, 'high') - 0.1, buzz7: wt(7, 'buzz') - 0.1,
  b8: S(8) - 0.05, pick8: wt(8, 'pick') - 0.1, buy: wt(8, 'buy') - 0.1,
  rehook: S(9) - 0.05, real: wt(9, 'real') - 0.1, chart9: wt(9, 'chart') - 0.1,
  b10: S(10) - 0.05, strange: wt(10, 'strange') - 0.1, coin10: wt(10, 'coin') - 0.1, draw: wt(10, 'draw') - 0.1,
  b11: S(11) - 0.05, new11: wt(11, 'new') - 0.1, high11: wt(11, 'high') - 0.1, three11: wt(11, 'three') - 0.1, month11: wt(11, 'month') - 0.1,
  b12: S(12) - 0.05, calls: wt(12, 'calls') - 0.1, three12: wt(12, 'three') - 0.1, times: wt(12, 'times') - 0.1, pick12: wt(12, 'pick') - 0.1, every12: wt(12, 'every') - 0.1,
  b13: S(13) - 0.05, maybe1: wt(13, 'Maybe', 0) - 0.1, never13: wt(13, 'never') - 0.1, maybe2: wt(13, 'Maybe', 1) - 0.1, waiting13: wt(13, 'waiting') - 0.1, phone13: wt(13, 'phone') - 0.05,
  end: E(13),
};
T.use = T.end + 0.3;
T.dep = T.b13 + 0.9;                                                            // the train leaves
window.T = T;

// the price chart on the board (made up): 38 days; days 6-35 top out at 0.62 (the one-month high), days 36 and 37 break it
const PRC = [0.30, 0.35, 0.32, 0.38, 0.43, 0.40, 0.46, 0.51, 0.48, 0.54, 0.62, 0.57, 0.52, 0.48, 0.51, 0.46, 0.49, 0.54, 0.51, 0.56, 0.53, 0.49, 0.46, 0.50, 0.55, 0.58, 0.55, 0.51, 0.54, 0.58, 0.56, 0.59, 0.57, 0.60, 0.58, 0.61, 0.67, 0.72];
const PR_HIGH = 0.62, PR_NEW = [36, 37];
// the coin's chart (odds.py, seed 14160): 60 days drawn by a coin; days 37, 44 and 54 are new 30-day highs, three in the second month
const CP = [100.0, 98.62, 97.77, 96.25, 95.46, 94.44, 95.04, 93.76, 94.38, 94.82, 95.65, 94.55, 93.08, 92.4, 92.98, 94.38, 95.93, 97.02, 98.15, 99.65, 98.42, 99.58, 99.1, 100.45, 101.87, 103.33, 102.26, 101.28, 100.12, 101.23, 100.34, 101.3, 99.75, 100.98, 101.96, 101.28, 102.71, 103.48, 102.1, 100.61, 101.08, 102.0, 100.97, 102.22, 103.61, 102.59, 102.09, 102.85, 101.47, 102.01, 102.5, 101.51, 102.14, 103.37, 104.62, 103.79, 102.53, 101.98, 100.57, 99.32, 100.58];
const CP_NEW = [37, 44, 54];
const C0 = T.strange, C1 = T.b11 + 0.15, CSTEP = 0.1;                            // days 0-30 drawn from C0 to C1; days 31-60 from C1, 0.1 s a day
const dayT = d => d <= 30 ? lerp(C0, C1 - 0.05, d / 30) : C1 + (d - 30) * CSTEP;
const CALLS = [T.calls, T.three12, T.times].map(x => x - 0.3);                   // the three calls fly from the board to you

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 120, 700);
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
// one day on the platform: bright morning while everyone waits, golden while the coin draws, sunset and night while you are still waiting
const SKY = [[0, 'DAY'], [T.b10 - 0.5, 'DAY'], [T.b11 + 0.5, 'GOLDEN'], [T.b12 + 0.4, 'GOLDEN'], [T.b13 + 0.4, 'SUNSET'], [T.b13 + 2.4, 'DUSK'], [T.end, 'NIGHT'], [DUR + 1, 'NIGHT']];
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

// ───────────────────────── the station (the camera mostly looks toward +x along the platform; +z, the track, is to the right of the frame)
const PH = 1.0;                                                                  // the platform's top
const PX0 = -32, PX1 = 34, PZ0 = -3.6, PZ1 = 3.0;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x9AA58C })); floor.receiveShadow = true; scene.add(floor);
const world = new GB();
world.box(PX1 - PX0, PH, PZ1 - PZ0, 0xD8D2C4, (PX0 + PX1) / 2, PH / 2, (PZ0 + PZ1) / 2);                        // the platform
world.box(PX1 - PX0, 0.02, 0.24, 0xF4F1EA, (PX0 + PX1) / 2, PH + 0.006, PZ1 - 0.12);                             // the white edge
world.box(PX1 - PX0, 0.02, 0.2, 0xF2C230, (PX0 + PX1) / 2, PH + 0.008, PZ1 - 0.62);                              // the yellow line
world.box(PX1 - PX0, 0.02, 0.32, 0xE8D9A8, (PX0 + PX1) / 2, PH + 0.007, PZ1 - 0.95);                             // the tactile strip
for (let x = PX0 + 4; x < PX1; x += 4) world.box(0.05, 0.015, PZ1 - PZ0 - 1.3, 0xC9C2B2, x, PH + 0.005, (PZ0 + PZ1) / 2 - 0.6);   // paving joints
world.box(PX1 - PX0, 0.25, 4.6, 0x8F877A, (PX0 + PX1) / 2 + 30, 0.12, 5.25);                                     // the track bed (longer, both ways)
world.box(PX1 - PX0 + 60, 0.25, 4.6, 0x8F877A, (PX0 + PX1) / 2, 0.12, 5.25);
for (let x = PX0 - 40; x < PX1 + 60; x += 0.9) world.box(0.28, 0.1, 2.5, 0x6A5848, x, 0.3, 5.25);                // sleepers
for (const z of [4.55, 5.95]) world.box(PX1 - PX0 + 100, 0.16, 0.12, 0xA8AEB8, (PX0 + PX1) / 2 + 10, 0.42, z); // rails
// the back wall with posters, and the platform sign
world.box(PX1 - PX0, 1.5, 0.3, 0xC9CCD2, (PX0 + PX1) / 2, PH + 0.75, PZ0 - 0.15);
const POSTERS = [[-20, 0x3B6FB8], [-11, 0xE8508A], [-2, 0x4CC38A], [7, 0xF2B134], [24, 0x7A4FA0]];
for (const [x, c] of POSTERS) { world.box(2.4, 1.1, 0.06, c, x, PH + 0.78, PZ0 + 0.03); world.box(1.6, 0.18, 0.07, 0xFFFDF5, x, PH + 0.95, PZ0 + 0.04); world.box(1.0, 0.12, 0.07, 0xFFFDF5, x - 0.3, PH + 0.65, PZ0 + 0.04); }
// benches, bins, a ticket machine
for (const x of [-14, -6, 2, 10]) { world.box(2.0, 0.08, 0.5, 0x8A5A3A, x, PH + 0.48, PZ0 + 0.55); world.box(2.0, 0.5, 0.08, 0x8A5A3A, x, PH + 0.78, PZ0 + 0.32); for (const s of [-0.85, 0.85]) world.box(0.08, 0.48, 0.45, 0x4A4E58, x + s, PH + 0.24, PZ0 + 0.55); }
for (const x of [-9.5, 13.5]) world.cyl(0.26, 0.24, 0.9, 10, 0x4A6A5A, x, PH + 0.45, PZ0 + 0.45);
world.box(0.9, 1.9, 0.7, 0xD8302C, -17.5, PH + 0.95, PZ0 + 0.55); world.box(0.06, 0.6, 0.5, 0x2B3A4A, -17.04, PH + 1.35, PZ0 + 0.55);
// the canopy posts (the roof is its own mesh: it casts no shadow, so the platform stays in the sun)
const CPX = [];
world.box(0.16, 3.0, 0.16, 0x5A5F66, 10.5, PH + 1.5, -3.05); world.box(0.12, 0.12, 0.9, 0x5A5F66, 10.5, PH + 2.95, -2.7);          // the clock's post
// lamp posts along the edge
const LAMPS = [-19, -7, 5, 29];
for (const x of LAMPS) { world.cyl(0.07, 0.09, 4.4, 6, 0x5A5F66, x, PH + 2.2, 2.1); world.box(0.9, 0.08, 0.1, 0x5A5F66, x, PH + 4.35, 1.8, 0, Math.PI / 2, 0); world.box(0.34, 0.16, 0.5, 0x4A4E54, x, PH + 4.28, 1.45); }
// the board (a departure board that becomes a chart) on two posts, facing -x
const BX = 17.0, BZ = -0.4, BY = PH + 4.9, BWm = 5.4, BHm = 4.8;
for (const z of [BZ - 2.4, BZ + 2.4]) world.box(0.26, BY - BHm / 2 - PH + 0.2, 0.26, 0x4A4E58, BX + 0.25, PH + (BY - BHm / 2 - PH) / 2, z);
world.box(0.34, BHm + 0.36, BWm + 0.36, 0x23262E, BX + 0.17, BY, BZ);
world.box(0.4, 0.3, BWm + 0.6, 0x18A39A, BX + 0.12, BY + BHm / 2 + 0.33, BZ);
scene.add(world.mesh());
// the city round the station: towers behind the wall and across the tracks
const CITY = [];
{ const cr = rng(6311);
  for (let k = 0; k < 16; k++) { const x = -40 + k * 8.5 + cr() * 3, z = -15 - cr() * 16, h = 10 + cr() * 26; CITY.push([x, z, 6 + cr() * 3, h, 6 + cr() * 3]); }
  for (let k = 0; k < 14; k++) { const x = -36 + k * 9.5 + cr() * 3, z = 16 + cr() * 18, h = 12 + cr() * 30; CITY.push([x, z, 6 + cr() * 3, h, 6 + cr() * 3]); }
  const cols = [0xD9D3C6, 0xC9B8A0, 0xB8C4CE, 0xE2D6C2, 0xA9B4BE];
  CITY.forEach(([x, z, w, h, d], i) => { const m = tower(w, h, d, { rand: cr, color: cols[i % cols.length], litP: 0.5 }); m.position.set(x, 0, z); scene.add(m); });
  const trees = new GB(); for (let k = 0; k < 22; k++) { const x = -40 + k * 6 + cr() * 2, z = (k % 2 ? 1 : -1) * (9 + cr() * 3), hh = 3 + cr() * 2; trees.cyl(0.16, 0.22, hh * 0.5, 6, 0x7A5A3A, x, hh * 0.25, z); trees.ball(hh * 0.32, 1, [0x4C9A3A, 0x5BAA45, 0x3F8A35][k % 3], x, hh * 0.72, z); }
  scene.add(trees.mesh()); }
// the station clock under the canopy (its hands run on), the platform sign
const CLK = stationClock(0.55); CLK.position.set(10.4, PH + 2.0, -2.3); scene.add(CLK);

// ───────────────────────── canvas helpers, the platform sign
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return { cv, g: cv.getContext('2d'), tx }; }
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const BWp = 720, BHp = 640;
const center = (g, s, y, font, col, x = BWp / 2) => { g.font = font; g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
function planeAt(tex, w, h, x, y, z, ry = -Math.PI / 2) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex.tx, toneMapped: false })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; }
const SIGN = canvasTex(1024, 200);
planeAt(SIGN, 3.2, 0.62, 13.0, PH + 1.05, PZ0 + 0.02, 0);
function drawSigns() { const g = SIGN.g; g.fillStyle = '#18A39A'; g.fillRect(0, 0, 1024, 200); g.fillStyle = '#FFFFFF'; g.fillRect(0, 168, 1024, 10);
  g.font = '900 96px Figtree'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#FFFFFF'; g.fillText('PLATFORM 2', 512, 88); SIGN.tx.needsUpdate = true; }
drawSigns();

// ───────────────────────── the board: departures, then a price chart, then a coin's chart, then departures again
const BOARD = canvasTex(BWp, BHp), BOARD_B = canvasTex(BWp, BHp);
planeAt(BOARD, BWm, BHm, BX - 0.01, BY, BZ);
const boardPt = (px, py) => [BX - 0.05, BY + (BHp / 2 - py) / BHp * BHm, BZ + (px - BWp / 2) / BWp * BWm];   // canvas point -> world (the board faces -x)
const ROWS = [['10:42', 'CENTRAL', 'ARRIVING'], ['10:46', 'AIRPORT', '4 MIN'], ['10:51', 'HARBOUR', '9 MIN'], ['10:55', 'NORTH PARK', '13 MIN']];
function departures(g, t, end = 0) {
  g.fillStyle = '#10142A'; g.fillRect(0, 0, BWp, BHp); g.fillStyle = '#18A39A'; g.fillRect(0, 0, BWp, 12);
  g.font = '800 50px Figtree'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#FFC84A'; g.fillText('DEPARTURES', 40, 72);
  g.font = '800 46px JBM'; g.textAlign = 'right'; g.fillStyle = '#FFFFFF'; g.fillText(end ? '18:59' : '10:41', 680, 72);
  const rows = end ? [['18:58', 'CENTRAL', 'DEPARTED'], ['—', '', ''], ['—', '', ''], ['—', '', '']] : ROWS;
  rows.forEach(([a, b, c], i) => { const y = 170 + i * 96; g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(28, y - 38, 664, 76);
    g.font = '800 40px JBM'; g.textAlign = 'left'; g.fillStyle = '#FFC84A'; g.fillText(a, 44, y + 2); g.fillText(b, 190, y + 2);
    const blink = i === 0 && !end ? 0.55 + 0.45 * (Math.sin(t * 7) > 0 ? 1 : 0) : 1; g.globalAlpha = blink; g.textAlign = 'right'; g.fillStyle = i === 0 ? '#3BE08E' : '#FFFFFF'; g.fillText(c, 676, y + 2); g.globalAlpha = 1; });
  g.font = '700 30px Inter'; g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.55)'; g.fillText('PLATFORM 2', BWp / 2, 590);
}
// the price chart (made up): candles; the dashed line is the one-month high; the new highs get a flag and a ring
const pY = c => 560 - (c - 0.25) / 0.55 * 380, pX = i => 46 + i * 14.6;
function ring(g, x, y, k, col = '247,166,0') { for (let j = 0; j < 3; j++) { const u = (k * 1.4 + j * 0.33) % 1; g.strokeStyle = `rgba(${col},${(0.9 * (1 - u)).toFixed(3)})`; g.lineWidth = 5; g.beginPath(); g.arc(x, y, 14 + u * 70, 0, 7); g.stroke(); } }
function flag(g, x, y, k, txt = 'NEW HIGH') { g.save(); g.translate(x, y - 46); g.scale(k, k); g.font = '800 24px Inter'; const w = g.measureText(txt).width + 26; g.fillStyle = '#F7A600'; rr(g, -w / 2, -21, w, 42, 10); g.fill(); g.beginPath(); g.moveTo(-9, 20); g.lineTo(9, 20); g.lineTo(0, 32); g.closePath(); g.fill(); g.fillStyle = '#1C1300'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 1); g.restore(); }
function priceChart(g, t, upto) {
  g.fillStyle = '#0E1426'; g.fillRect(0, 0, BWp, BHp); g.fillStyle = '#18A39A'; g.fillRect(0, 0, BWp, 12);
  center(g, 'PRICE', 64, '900 52px Figtree', '#FFC84A');
  g.strokeStyle = 'rgba(255,255,255,.1)'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(30, 190 + i * 110); g.lineTo(690, 190 + i * 110); g.stroke(); }
  const shown = []; for (let i = 0; i < PRC.length; i++) { const ti = i < 36 ? T.turn + 0.15 + (T.why - 0.35 - T.turn) * i / 36 : i === 36 ? T.high7 : T.buzz7; if (t >= ti) shown.push(i); }
  const n = Math.min(shown.length, upto);
  // the one-month high: a dashed line, brighter while you wait
  const hy = pY(PR_HIGH), wt6 = win(t, T.waiting6, T.b8, 0.3, 0.4);
  g.setLineDash([14, 10]); g.strokeStyle = `rgba(255,200,74,${(0.45 + 0.55 * wt6).toFixed(2)})`; g.lineWidth = 3 + 2 * wt6; g.beginPath(); g.moveTo(30, hy); g.lineTo(690, hy); g.stroke(); g.setLineDash([]);
  g.font = '800 22px Inter'; g.textAlign = 'left'; g.textBaseline = 'bottom'; g.fillStyle = `rgba(255,200,74,${(0.6 + 0.4 * wt6).toFixed(2)})`; g.fillText('ONE-MONTH HIGH', 34, hy - 8);
  for (let k = 0; k < n; k++) { const i = shown[k], o = i ? PRC[i - 1] : 0.27, c = PRC[i], x = pX(i), y0 = pY(o), y1 = pY(c), up = c >= o, nw = PR_NEW.includes(i);
    g.fillStyle = nw ? '#FFC84A' : up ? '#2FD27F' : '#FF5A4E'; g.fillRect(x - 1.5, Math.min(y0, y1) - 12, 3, Math.abs(y1 - y0) + 24); g.fillRect(x - 5.5, Math.min(y0, y1), 11, Math.max(5, Math.abs(y1 - y0))); }
  // the new highs: a ring (the buzz) and a flag
  PR_NEW.forEach((i, j) => { const t0 = j ? T.buzz7 : T.high7; if (t < t0 || n <= i) return; const x = pX(i), y = pY(PRC[i]);
    if (t < t0 + 1.3) ring(g, x, y, (t - t0) / 1.3); if (j === 1 || t < T.buzz7) flag(g, x - 10, y - 10, back(seg(t, t0, t0 + 0.25))); });
  if (t > T.buy) { const k = back(seg(t, T.buy, T.buy + 0.25)), x = pX(37), y = pY(PRC[37]); g.save(); g.translate(x - 40, y + 70); g.scale(k, k); g.fillStyle = '#3BE08E'; rr(g, -50, -20, 100, 40, 9); g.fill(); g.font = '800 24px Inter'; g.fillStyle = '#06281A'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('YOU ▲', 0, 1); g.restore(); }
  if (t > T.real - 0.05) { const k = back(seg(t, T.real - 0.05, T.real + 0.25)); g.save(); g.translate(400, 160); g.rotate(-0.12); g.scale(k, k); g.strokeStyle = '#3BE08E'; g.lineWidth = 6; rr(g, -92, -32, 184, 64, 10); g.stroke(); g.font = '900 40px Figtree'; g.fillStyle = '#3BE08E'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('REAL ✓', 0, 3); g.restore(); }
}
// the coin's chart (odds.py): 60 days; the dashed line follows the highest close of the 30 days before; three new highs in the second month
const cY = v => 540 - (v - 92) / 13.5 * 310, cX = d => 46 + d * 10.6;
function coinChart(g, t) {
  g.fillStyle = '#0E1426'; g.fillRect(0, 0, BWp, BHp); g.fillStyle = '#F7A600'; g.fillRect(0, 0, BWp, 12);
  center(g, "A COIN'S CHART", 62, '900 48px Figtree', '#FFC84A'); center(g, 'heads ▲  ·  tails ▼  ·  every day', 112, '700 26px Inter', 'rgba(255,255,255,.75)');
  let last = 0; for (let d = 0; d <= 60; d++) if (t >= dayT(d)) last = d;
  // the rolling one-month high (the highest close of the 30 days before each day), from day 31
  if (last > 30) { g.setLineDash([10, 9]); g.strokeStyle = 'rgba(255,200,74,.6)'; g.lineWidth = 3; g.beginPath();
    for (let d = 31; d <= last; d++) { const m = Math.max(...CP.slice(d - 30, d)), x = cX(d), y = cY(m); if (d === 31) g.moveTo(x - 5, y); else g.lineTo(x - 5, y); g.lineTo(x + 5, y); } g.stroke(); g.setLineDash([]); }
  g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = 'rgba(255,255,255,.45)'; g.beginPath(); for (let d = 0; d <= Math.min(last, 30); d++) { const x = cX(d), y = cY(CP[d]); d ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  if (last > 30) { g.strokeStyle = '#FFFFFF'; g.beginPath(); for (let d = 30; d <= last; d++) { const x = cX(d), y = cY(CP[d]); d > 30 ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  // the month: thirty days under the chart, the new highs lit
  if (t > C1 - 0.1) { g.font = '700 22px Inter'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,.7)'; g.fillText('ONE MONTH', cX(31) - 6, 556);
    for (let d = 31; d <= 60; d++) { if (t < dayT(d)) break; const x = cX(d) - 4.6, lit = CP_NEW.includes(d); g.fillStyle = lit ? '#F7A600' : 'rgba(255,255,255,.16)'; g.fillRect(x, 578, 8.6, 30); } }
  CP_NEW.forEach((d, j) => { const t0 = dayT(d); if (t < t0) return; const x = cX(d), y = cY(CP[d]), call = CALLS[j];
    const k = back(seg(t, t0, t0 + 0.25)); if (t < t0 + 1.2) ring(g, x, y, (t - t0) / 1.2); if (t > call && t < call + 1.0) ring(g, x, y, (t - call) / 1.0, '255,255,255');
    g.fillStyle = '#F7A600'; g.beginPath(); g.arc(x, y, 9 * k, 0, 7); g.fill();
    g.save(); g.translate(x, y - 40); g.scale(k, k); g.fillStyle = '#F7A600'; g.beginPath(); g.arc(0, 0, 22, 0, 7); g.fill(); g.beginPath(); g.moveTo(-8, 18); g.lineTo(8, 18); g.lineTo(0, 30); g.closePath(); g.fill();
    g.font = '900 30px Figtree'; g.fillStyle = '#1C1300'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(j + 1), 0, 2); g.restore();
    const lab = win(t, t0, CP_NEW[j + 1] ? dayT(CP_NEW[j + 1]) - 0.05 : T.b12 + 0.2, 0.1, 0.15); if (lab > 0.01) { g.globalAlpha = lab; flag(g, x, y - 22, k, 'NEW HIGH'); g.globalAlpha = 1; } });
}
const SEGS = [
  [-99, (g, t) => departures(g, t)],
  [T.turn + 0.1, (g, t) => priceChart(g, t, 99)],
  [T.b10 + 0.15, (g, t) => coinChart(g, t)],
  [T.b13 + 0.6, (g, t) => departures(g, t, 1)],
];
function drawBoard(t) {
  let i = 0; while (i < SEGS.length - 1 && t >= SEGS[i + 1][0]) i++;
  const k = i > 0 ? seg(t, SEGS[i][0], SEGS[i][0] + 0.35) : 1;
  if (k < 1) { SEGS[i - 1][1](BOARD.g, t); SEGS[i][1](BOARD_B.g, t); const g = BOARD.g; g.save(); g.beginPath(); g.rect(0, 0, BWp, BHp * k); g.clip(); g.drawImage(BOARD_B.cv, 0, 0); g.restore();   // a flip from the top down
    g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(0, BHp * k - 4, BWp, 8); }
  else SEGS[i][1](BOARD.g, t);
  BOARD.tx.needsUpdate = true;
}

// ───────────────────────── the train: three cars gliding in at frame 0, standing at the platform, leaving at dusk
const TRAIN = new THREE.Group(); const CARL = 16, CARG = 0.7;
for (let k = 0; k < 3; k++) { const m = commuterCar(CARL, { cab: k === 0 ? -1 : 0 }); m.position.x = k * (CARL + CARG) + CARL / 2 + 1.8; TRAIN.add(m); }
TRAIN.position.set(0, 0, 5.25); scene.add(TRAIN);
const XSTOP = -24, X0 = 6;
const trainFront = t => t < T.dep ? XSTOP + (X0 - XSTOP) * Math.pow(1 - c01(t / 4.4), 2) : XSTOP - 1.6 * Math.pow(t - T.dep, 2);

// ───────────────────────── the people: you, the crowd waiting along the platform, three hospital staff
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const PEOPLE = [];
function addPerson(x, z, tx, tz, o = {}) {
  const you = !!o.you, lady = !you && (o.lady ?? R() < 0.45);
  const m = you ? person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 })
    : person({ robe: o.robe ?? TOPS[Math.floor(R() * TOPS.length)], skin: SKIN[Math.floor(R() * SKIN.length)], dress: lady, hair: lady ? HAIR[Math.floor(R() * HAIR.length)] : undefined, short: lady ? undefined : HAIR[Math.floor(R() * HAIR.length)], s: 0.94 + R() * 0.1 });
  if (you) m.material = YOU_MAT;
  const g = new THREE.Group(); g.add(m); g.position.set(x, PH, z); g.rotation.y = Math.atan2(-(tz - z), tx - x); scene.add(g);
  const p = { g, x, z, you, ph: R() * 6.28, bz: [], up: [], grp: o.grp || 'crowd' };
  const ph = new GB(); ph.box(0.05, 0.3, 0.17, 0x22262E, 0, 0, 0); p.phone = ph.mesh(); p.phone.position.set(0.36, 1.32, -0.12); p.phone.rotation.z = -0.25; g.add(p.phone);
  const scr = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.24, 0.13), new THREE.MeshBasicMaterial({ color: 0x7FD3FF, toneMapped: false })); scr.position.set(0.03, 0.01, 0); p.phone.add(scr); p.scr = scr;
  p.phone.visible = false;
  PEOPLE.push(p); return p;
}
const YOU = addPerson(-2.9, -0.55, -7.0, 0.8, { you: 1 });
// the crowd (spots along the platform; facing the track or along it)
const SPOTS = [[-7.5, -3.0], [-12.5, 0.5], [-1.0, -1.9], [0.6, 1.4], [-2.2, 2.3], [7.6, 1.6], [9.4, -0.8], [11.0, 1.2], [12.6, -1.9], [14.2, 0.6], [19.5, 1.3], [21.0, -1.4], [22.6, 0.4], [24.5, -0.6], [-11.0, -0.6], [-12.6, 1.6], [26.8, 1.1], [5.6, 2.2]];
const CROWD = SPOTS.map(([x, z], i) => { const r = hash(i * 3.7); return addPerson(x, z, x + (r < 0.5 ? 2 : -0.5), z + (r < 0.5 ? 2.5 : 3.5), {}); });
// three hospital staff on their way to work (two in scrubs, one in a white coat)
const STAFF = [[2.6, -0.8, 0x5FB7B0, 0], [3.5, -0.1, 0x5FB7B0, 1], [3.6, -1.5, 0xF4F4F0, 0]].map(([x, z, c, lady], i) => addPerson(x, z, i === 0 ? 3.6 : i === 1 ? 2.8 : 2.8, i === 0 ? -0.6 : i === 1 ? -1.2 : -0.4, { robe: c, lady: !!lady, grp: 'staff' }));
// who buzzes when: you at 0.35 s; two in three of the crowd at 1.5 s (a wave from you outward); two of the three staff on "two in three"
YOU.bz = [0.35, T.buzz7, ...CALLS.map(c => c + 0.45)];
YOU.up = [[T.phone1, T.turn + 0.15], [T.pick8, T.rehook + 0.6], [T.pick12, DUR + 1]];
{ const order = CROWD.map((p, i) => [Math.hypot(p.x - YOU.x, p.z - YOU.z), i]).sort((a, b) => a[0] - b[0]);
  order.forEach(([d, i], k) => { const p = CROWD[i]; if (k % 3 === 2) return; const t0 = T.beat2 + Math.min(0.55, d * 0.02); p.bz = [t0]; p.up = [[t0 + 0.25, t0 + 2.0 + hash(i) * 0.4]]; }); }
STAFF[0].bz = [T.two]; STAFF[0].up = [[T.two + 0.25, T.b5 + 0.4]]; STAFF[1].bz = [T.three4]; STAFF[1].up = [[T.three4 + 0.25, T.b5 + 0.4]];
const BOARDERS = [...CROWD, ...STAFF];
const NEAR2 = CROWD.filter(p => p.bz.length).sort((a, b) => Math.hypot(a.x - YOU.x, a.z - YOU.z) - Math.hypot(b.x - YOU.x, b.z - YOU.z)).slice(0, 2);                                          // at dusk they all get on the train
const boardT = p => T.maybe1 - 0.1 + (hash(p.x * 1.3 + p.z) * 0.5);
// your ring and glow
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false })); youRing.position.set(YOU.x, PH + 0.06, YOU.z); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 16, 1.3); youLight.position.set(YOU.x - 1.2, PH + 3.4, YOU.z + 0.5); scene.add(youLight);
const phoneLight = new THREE.PointLight(0x9FDcff, 0, 5, 1.5); scene.add(phoneLight);
const lampLights = LAMPS.map(x => { const l = new THREE.PointLight(0xFFD39A, 0, 14, 1.3); l.position.set(x, PH + 4.0, 1.4); scene.add(l); return l; });
const boardLight = new THREE.PointLight(0xFFE6B0, 0, 18, 1.2); boardLight.position.set(BX - 3, BY, BZ); scene.add(boardLight);
// the coin that draws the chart (over the board's left side)
const COIN = (() => { const b = new GB(); b.cyl(0.6, 0.6, 0.12, 28, 0xE8B23A, 0, 0, 0); b.cyl(0.48, 0.48, 0.14, 28, 0xF7C74A, 0, 0, 0); const m = b.mesh(); m.castShadow = false; scene.add(m); return m; })();

// ───────────────────────── camera path (spherical keys around a target; `dn`: degrees below the middle of the frame where the target sits)
const YT = [YOU.x + 0.3, PH + 1.15, YOU.z];
const BT = [BX, BY, BZ];
const STT = [3.2, PH + 1.0, -0.8];
const CAM = [
  { t: 0, tg: [2.0, PH + 1.2, -0.3], d: 19, az: -100, el: 6.5, dn: 3.4 },                           // frame 0: the platform in the sun, the train gliding in, you in front
  { t: 1.45, tg: [1.6, PH + 1.2, -0.3], d: 17.6, az: -100.5, el: 6.8, dn: 3.4, mv: 1 },
  { t: T.nobody - 0.05, tg: [1.0, PH + 1.2, -0.3], d: 16.2, az: -101.5, el: 7, dn: 3.4 },
  { t: T.called1 + 0.35, tg: YT, d: 9.2, az: -110, el: 11, dn: 4.5, mv: 3 },                        // you and your blank phone: nobody called
  { t: T.turn + 0.05, tg: YT, d: 8.8, az: -108, el: 11, dn: 4.5 },
  { t: T.turn + 1.3, tg: BT, d: 19.5, az: -95, el: 5, dn: 0.7, mv: 1 },                            // the turn: the board is a price chart
  { t: T.why, tg: BT, d: 18.8, az: -94, el: 5, dn: 0.7 },
  { t: T.why + 1.2, tg: STT, d: 12.5, az: -97, el: 15, dn: 11.5, mv: 1 },                          // the three hospital staff; the panel above them
  { t: T.happened + 0.3, tg: STT, d: 11.8, az: -95, el: 15, dn: 11.5 },
  { t: T.b5 + 0.9, tg: [0.6, PH + 1.2, 0.0], d: 19, az: -104, el: 15, dn: 9.5, mv: 1 },             // the meter above, the platform below
  { t: T.b6 - 0.1, tg: [1.0, PH + 1.2, 0.0], d: 18.2, az: -103, el: 15, dn: 9.5 },
  { t: T.b6 + 1.0, tg: [BX - 4, BY - 1.2, 0.0], d: 23, az: -97, el: 6, dn: 2.2, mv: 1 },            // waiting under the board
  { t: T.b8 - 0.05, tg: [BX - 4, BY - 1.2, 0.0], d: 22, az: -97, el: 6, dn: 2.2 },
  { t: T.pick8 + 0.3, tg: YT, d: 7.8, az: -112, el: 12, dn: 4.0, mv: 3 },                          // you pick up
  { t: T.rehook - 0.05, tg: YT, d: 7.4, az: -110, el: 12, dn: 4.0 },
  { t: T.rehook + 1.2, tg: BT, d: 22.5, az: -101, el: 8, dn: 1.4, mv: 1 },                         // rehook: the new high is real, it's on the chart
  { t: T.chart9 + 0.1, tg: BT, d: 20.5, az: -97, el: 6, dn: 0.9 },
  { t: T.b10 + 0.7, tg: [BX, BY + 0.5, BZ], d: 22, az: -95, el: 5, dn: 0.6, mv: 1 },                // the coin over the board
  { t: T.b11 + 0.3, tg: BT, d: 19.6, az: -95, el: 5, dn: 0.8, mv: 1 },
  { t: T.b12 - 0.05, tg: BT, d: 19.2, az: -95, el: 5, dn: 0.8 },
  { t: T.b12 + 1.0, tg: [BX - 9, PH + 2.0, 0.0], d: 26, az: -104, el: 8, dn: 3.0, mv: 1 },          // the calls fly from the board to you
  { t: T.every12 + 0.2, tg: [YOU.x + 2.5, PH + 1.4, YOU.z], d: 14, az: -108, el: 9, dn: 3.5, mv: 1 },
  { t: T.b13 + 0.5, tg: [YOU.x + 0.5, PH + 0.9, YOU.z], d: 10.5, az: -113, el: 11, dn: 9.5, mv: 1 }, // dusk: the others board, the train leaves, you are still waiting
  { t: DUR + 0.4, tg: [YOU.x + 0.5, PH + 0.9, YOU.z], d: 12, az: -110, el: 12, dn: 9.5 },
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
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], PH + 1.2), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, labels, panels)
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
.bz{width:86px;height:86px;border-radius:24px;background:#fff;border:3px solid rgba(20,24,40,.16);box-shadow:0 8px 20px rgba(5,7,20,.3);display:flex;align-items:center;justify-content:center;}
.bz::after{content:'';position:absolute;left:50%;bottom:-13px;margin-left:-11px;border:11px solid transparent;border-bottom:0;border-top:14px solid #fff;}
.bz.you{border:4px solid #F7A600;box-shadow:0 0 0 4px rgba(247,166,0,.35),0 10px 24px rgba(5,7,20,.35);}
.bz svg{overflow:visible;}
.nc{font:800 22px/1 'Inter',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#5A6070;background:#fff;border:2px solid rgba(20,24,40,.14);padding:10px 14px 9px;border-radius:12px;box-shadow:0 8px 20px rgba(5,7,20,.3);}
.nc.you{color:#1C1300;background:#FFE7B0;border-color:#F7A600;}
.pnl{width:920px;box-sizing:border-box;padding:28px 40px 24px;text-align:center;background:rgba(8,10,26,.96);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.pnl .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#FFD27A;}
.pnl .big1{margin-top:16px;font:800 96px/1 'JBM',monospace;letter-spacing:-3px;color:#FFC84A;}
.pnl .f{margin-top:12px;font:700 34px/1.2 'Figtree',sans-serif;color:#fff;} .pnl .f i{font-style:normal;color:#FF8A80;}
.pnl .ph{display:flex;justify-content:center;gap:44px;margin-top:20px;}
.pnl .ph svg{overflow:visible;}
.pnl svg.m{display:block;margin:16px auto 0;overflow:visible;}
.pnl .lg{display:flex;justify-content:center;gap:30px;margin-top:12px;font:700 25px/1 'Inter',sans-serif;letter-spacing:.06em;color:rgba(255,255,255,.85);} .pnl .lg b{color:#3BE08E;} .pnl .lg i{font-style:normal;color:#FFC84A;}
.pnl .src{margin-top:16px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);}
.tkt{font:800 26px/1 'Inter',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#06281A;background:#3BE08E;border:2px solid #3BE08E;padding:12px 18px 11px;border-radius:12px;box-shadow:0 8px 24px rgba(5,7,20,.4);}
.tkt.am{color:#1C1300;background:#F7A600;border-color:#F7A600;}
.bigt{text-align:center;padding:18px 34px 16px;background:rgba(8,10,26,.88);border:2.5px solid #F7A600;border-radius:28px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.bigt .v{font:800 80px/1 'JBM',monospace;letter-spacing:-2px;color:#FFC84A;} .bigt .v small{font:700 40px/1 'Figtree',sans-serif;letter-spacing:0;color:#fff;margin-left:14px;}
.bigt .s{margin-top:10px;font:600 22px/1 'Inter',sans-serif;letter-spacing:.06em;color:rgba(255,255,255,.7);}
.callf{width:64px;height:64px;border-radius:50%;background:#F7A600;box-shadow:0 0 0 8px rgba(247,166,0,.3),0 0 30px rgba(247,166,0,.9);display:flex;align-items:center;justify-content:center;}
` }));
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }      // screen positions are written as if there were no banner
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
banEl = BAN ? mk('ban', (BAN.sub ? `<div class="s">${BAN.sub}</div>` : '') + `<div class="n">${BAN.lines.map(mark).join('\n')}</div>`) : null;
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', 'same buzz · your trades');
const youTag = mk('tag am', 'you');
// a phone with vibration arcs (the buzz), drawn in SVG
const PHONE_SVG = (arcs, col = '#1C2A4A') => `<svg width="56" height="56" viewBox="-28 -28 56 56"><rect x="-11" y="-19" width="22" height="38" rx="5" fill="${col}"/><rect x="-7.5" y="-14" width="15" height="26" rx="2" fill="#8FD8FF"/>`
  + (arcs ? `<path d="M-17,-9 A13,13 0 0 0 -17,9 M-23,-14 A19,19 0 0 0 -23,14 M17,-9 A13,13 0 0 1 17,9 M23,-14 A19,19 0 0 1 23,14" fill="none" stroke="#F7A600" stroke-width="3.5" stroke-linecap="round"/>` : '') + `</svg>`;
PEOPLE.forEach(p => { if (p.bz.length || p.you) { p.el = mk('bz' + (p.you ? ' you' : ''), PHONE_SVG(true)); p.nc = mk('nc' + (p.you ? ' you' : ''), p.you ? 'nobody called' : 'no call'); } });
// the panel on "two in three staff": three phones, two buzz
const staffP = mk('pnl', `<div class="t">a hospital in the US · 2010</div><div class="big1">2 in 3</div><div class="f">staff felt buzzes <i>that never happened</i></div>`
  + `<div class="ph">${[0, 1, 2].map(() => `<span>${PHONE_SVG(true, '#E8ECF2')}</span>`).join('')}</div><div class="src">Rothberg et al., BMJ 2010 · 115 of 169 asked (68%)</div>`);
const sBig = staffP.querySelector('.big1'), sF = staffP.querySelector('.f'), sFi = staffP.querySelector('.f i'), sPh = [...staffP.querySelectorAll('.ph span')], sSrc = staffP.querySelector('.src');
// the meter on "your brain hates missing a call": small twitches, one real buzz, and the bar for "it's buzzing" dropping until twitches cross it
const MN = (() => { const r = rng(6331), out = []; for (let i = 0; i <= 80; i++) { const x = -390 + i * 9.75; let y = (r() - 0.5) * 34 + Math.sin(i * 0.9) * 8; if (i === 52) y = -88; if (i === 51 || i === 53) y = -40; out.push([x, y]); } return out; })();
const meterP = mk('pnl', `<div class="t">your brain's bar for “it's buzzing”</div>`
  + `<svg class="m" width="820" height="190" viewBox="-410 -100 820 190"><polyline fill="none" stroke="rgba(255,255,255,.75)" stroke-width="4" stroke-linejoin="round" points="${MN.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}"/>`
  + `<line class="bar" x1="-400" x2="400" y1="0" y2="0" stroke="#F7A600" stroke-width="5" stroke-dasharray="16 10"/>`
  + MN.map(() => `<circle r="9" fill="#F7A600" opacity="0"/>`).join('') + `<text class="rl" x="232" y="-90" fill="#3BE08E" font-family="Inter" font-weight="800" font-size="22">a real call</text></svg>`
  + `<div class="lg"><span>bar low: <b>no missed calls</b></span><span><i>fake buzzes</i> too</span></div><div class="src">signal detection · Stafford, BBC Future 2013 · Rothberg et al., BMJ 2010</div>`);
const mBar = meterP.querySelector('.bar'), mDots = [...meterP.querySelectorAll('circle')], mLg = meterP.querySelector('.lg'), mRl = meterP.querySelector('.rl'), mSrc = meterP.querySelector('.src');
const rehookChip = mk('chip am', 'feels like proof');
const buyT = mk('tkt', 'pick up · buy ▲');
const threeT = mk('bigt', `<div class="v">3 days<small>a month</small></div><div class="s">new monthly highs from a coin · about 1 day in 10</div>`);
const callEls = CALLS.map(() => mk('callf', PHONE_SVG(false, '#1C1300')));
const pickT = mk('tkt am', 'picked up 3 of 3');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = "Phantom buzzes: Rothberg et al., BMJ 2010; Stafford, BBC Future 2013. Coin chart: our maths (odds.py),\na new 30-day high on 10.3% of days. The station, the people and the charts are made up. Not advice.";
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };
const setHTML = (e, s) => { if (e.innerHTML !== s) e.innerHTML = s; };

// buzz state of a person at t: [buzz icon opacity, shake, the "no call" tag's opacity]
function buzzState(p, t) {
  let o = 0, sh = 0, t0 = -9;
  for (const b of p.bz) { const w = win(t, b, b + 0.75, 0.08, 0.25); if (w > o) { o = w; t0 = b; } if (t >= b && t < b + 0.55) sh = 1 - (t - b) / 0.55; }
  let nc = 0;
  if (p.you) nc = win(t, T.nobody, T.turn - 0.1, 0.15, 0.25);
  else if (p.grp === 'staff') nc = p.bz.length ? win(t, T.never4, T.b5 + 0.2, 0.15, 0.25) : 0;
  return [o, sh, nc, t0];
}
function updateUI(t) {
  updateCaption(t);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  // the buzz icons over heads, and the "no call" tags
  for (const p of PEOPLE) {
    if (!p.el) continue;
    const [o, sh, nc, t0] = buzzState(p, t), gone = p.gone ? 0 : 1;
    const pp = proj(p.x, PH + 2.08, p.z), dist = camera.position.distanceTo(_v.set(p.x, PH + 2.0, p.z));
    let sc = Math.min(1.2, Math.max(0.55, 14 / dist)), vis = o * (pp[2] ? 1 : 0) * gone;
    vis *= pp[1] < 600 ? 0 : c01((pp[1] - 600) / 60);
    if (vis > 0.002) { place(p.el, pp[0] + 7 * Math.sin(t * 70) * sh, pp[1], vis, sc * pop(t, t0, 0.25), '-50%', '-100%'); p.el.style.transform += ` rotate(${(9 * Math.sin(t * 55) * sh).toFixed(1)}deg)`; }
    else place(p.el, 0, 0, 0);
    const nv = nc * (pp[2] ? 1 : 0) * gone * (pp[1] < 600 ? 0 : 1);
    if (nv > 0.002) place(p.nc, pp[0], pp[1] - (o > 0.05 ? 0 : 0), nv * (1 - o), sc, '-50%', '-100%'); else place(p.nc, 0, 0, 0);
  }
  { const p = proj(YOU.x, PH + 2.02, YOU.z); putW(youTag, p, Math.max(win(t, -1, T.you1 + 0.05, 0.01, 0.15), win(t, T.b6 + 0.3, T.pick8 - 0.2, 0.25, 0.2), win(t, T.b12 + 0.6, T.every12 - 0.1, 0.25, 0.2)), 1); }
  put(chipA, W / 2, 472, win(t, T.buzz2, T.why - 0.1, 0.2, 0.2), pop(t, T.buzz2));
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.waiting6, T.b8 - 0.1, 'waiting for the breakout']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setHTML(chip, ct); put(chip, W / 2, 472, co, cp);
  // the hospital staff panel
  { const o = win(t, T.hosp, T.b5 - 0.1, 0.25, 0.25);
    sBig.style.opacity = seg(t, T.two - 0.05, T.two + 0.2).toFixed(2); sF.style.opacity = seg(t, T.staff - 0.1, T.staff + 0.2).toFixed(2); sFi.style.opacity = seg(t, T.never4 - 0.1, T.never4 + 0.15).toFixed(2); sSrc.style.opacity = seg(t, T.hosp, T.hosp + 0.4).toFixed(2);
    sPh.forEach((e, i) => { const tb = i === 0 ? T.two : i === 1 ? T.three4 : 99, buzz = t >= tb, shk = t >= tb && t < tb + 0.6 ? 1 - (t - tb) / 0.6 : 0;
      e.style.opacity = (seg(t, T.hosp + i * 0.08, T.hosp + 0.25 + i * 0.08) * (buzz || t < T.three4 + 0.3 ? 1 : 0.45)).toFixed(2); e.querySelector('path').style.opacity = buzz ? '1' : '0';
      e.style.transform = `rotate(${(10 * Math.sin(t * 55) * shk).toFixed(1)}deg)`; });
    put(staffP, W / 2, 560, o, pop(t, T.hosp), '-50%', '0%'); }
  // the meter
  { const o = win(t, T.b5, T.b6 - 0.1, 0.25, 0.25), drop = eio(seg(t, T.missing, T.call5 + 0.5)), by = lerp(-68, 4, drop);
    mBar.setAttribute('y1', by.toFixed(1)); mBar.setAttribute('y2', by.toFixed(1));
    MN.forEach(([x, y], i) => { const c = mDots[i]; c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1)); const over = y < by, real = i === 52;
      const tf = real ? T.missing + 0.3 : T.fake + (i % 9) * 0.04; c.setAttribute('fill', real ? '#3BE08E' : '#F7A600'); c.setAttribute('opacity', over && t > tf ? (real ? 1 : seg(t, tf, tf + 0.12)).toFixed(2) : '0'); });
    mRl.setAttribute('opacity', seg(t, T.missing + 0.3, T.missing + 0.5).toFixed(2)); mLg.style.opacity = seg(t, T.rather - 0.1, T.rather + 0.3).toFixed(2); mSrc.style.opacity = seg(t, T.b5 + 0.2, T.b5 + 0.6).toFixed(2);
    put(meterP, W / 2, 620, o, pop(t, T.b5), '-50%', '0%'); }
  // you pick up: buy
  { const p = proj(YOU.x + 0.2, PH + 2.85, YOU.z - 0.4); putW(buyT, p, win(t, T.buy - 0.05, T.rehook + 0.35, 0.18, 0.3), pop(t, T.buy - 0.05), 700); }
  put(rehookChip, W / 2, 412, win(t, T.real - 0.25, T.b10 - 0.1, 0.18, 0.2), pop(t, T.real - 0.25));
  // three days a month, under the board
  put(threeT, W / 2, 1480, win(t, T.three11 - 0.05, T.b12 + 0.5, 0.2, 0.3), pop(t, T.three11 - 0.05));
  // the calls fly from the board's three flags to you
  { const yp = proj(YOU.x, PH + 1.6, YOU.z);
    CALLS.forEach((c, j) => { const d = CP_NEW[j], bp = proj(...boardPt(cX(d), cY(CP[d]))), u = seg(t, c, c + 0.45), o = t > c && t < c + 0.5 ? 1 : 0;
      place(callEls[j], lerp(bp[0], yp[0], eio(u)), lerp(bp[1], yp[1], eio(u)) - 120 * Math.sin(Math.PI * u), o, 0.8 + 0.4 * Math.sin(Math.PI * u)); }); }
  { const p = proj(YOU.x + 0.2, PH + 2.85, YOU.z - 0.4); putW(pickT, p, win(t, T.every12 - 0.05, T.b13 - 0.05, 0.18, 0.3), pop(t, T.every12 - 0.05), 700); }
  // the end
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 760, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
const _q = new THREE.Vector3();
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  // the train
  { const f = trainFront(t); TRAIN.position.x = f; }
  // people: a little life; phones come up after a buzz; at dusk the others walk to the train and get on
  for (const p of PEOPLE) {
    let x = p.x, z = p.z; p.gone = false;
    if (!p.you && BOARDERS.includes(p)) { const tb = boardT(p), u = seg(t, tb, tb + 0.9); if (u > 0) { z = lerp(p.z, 3.6, eio(u)); x = p.x + (hash(p.z) - 0.5) * 1.2 * u; } if (u >= 1 || t > T.dep - 0.05) p.gone = true; }
    p.g.visible = !p.gone; p.g.position.set(x, PH + Math.abs(Math.sin(t * 2.2 + p.ph)) * 0.025, z);
    p.g.children[0].rotation.z = -0.04 * Math.sin(t * 1.6 + p.ph);
    let up = 0; for (const [a, b] of p.up) up = Math.max(up, win(t, a, b, 0.22, 0.25));
    p.phone.visible = up > 0.01; p.phone.position.y = lerp(0.82, 1.32, up); p.phone.position.x = lerp(0.2, 0.36, up);
  }
  YOU_MAT.emissiveIntensity = 0.12 + 0.5 * night; youLight.intensity = 22 * night;
  YOU.scr.material.color.setRGB(0.5 + 0.5 * night, 0.85, 1);
  YOU.phone.getWorldPosition(_q); phoneLight.position.set(_q.x - 0.3, _q.y + 0.1, _q.z); phoneLight.intensity = (YOU.phone.visible ? 1 : 0) * (2 + 10 * night);
  for (const l of lampLights) l.intensity = 26 * night; boardLight.intensity = 10 * night;
  youRing.scale.setScalar(1.2 + 0.08 * Math.sin(t * 5));
  // the clock's hands run on (a day goes by)
  { const hr = 10.68 + 8.3 * seg(t, T.b10, T.end); CLK.userData.min.rotation.x = -((hr % 1) * Math.PI * 2); CLK.userData.hour.rotation.x = -(hr / 12 * Math.PI * 2); }
  // the coin flips over the board while it draws
  { const o = win(t, T.strange + 0.1, C1 + 30 * CSTEP + 0.4, 0.3, 0.4); COIN.visible = o > 0.01; COIN.scale.setScalar(Math.max(0.001, o) * pop(t, T.strange + 0.1, 0.3));
    COIN.position.set(BX - 1.1, BY + BHm / 2 + 0.1 + 0.25 * Math.abs(Math.sin(t * 9)), BZ + 2.35); COIN.rotation.set(t * 15, 0, Math.PI / 2); }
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
  const boxes = [[BX - 0.2, BX + 0.5, BZ - 3.0, BZ + 3.0, 0, BY + BHm / 2 + 0.6, 'board'], [PX0, PX1, PZ0 - 0.4, PZ0, 0, PH + 1.5, 'wall'], [-60, 120, 3.7, 6.8, 0, 4.0, 'train / track']];
  for (const p of PEOPLE) boxes.push([p.x - 0.35, p.x + 0.35, p.z - 0.35, p.z + 0.35, 0, PH + 1.9, p.you ? 'you' : 'passenger']);
  for (const x of CPX) boxes.push([x - 0.2, x + 0.2, -2.9, -2.5, 0, PH + 4.5, 'canopy post']);
  for (const x of LAMPS) boxes.push([x - 0.15, x + 0.15, 1.9, 2.3, 0, PH + 4.5, 'lamp']);
  boxes.push([10.3, 10.7, -3.2, -2.0, 0, PH + 3.2, 'clock post']);
  for (const [x, z, w, h, d] of CITY) boxes.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2, 0, h + 1, 'tower']);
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
window.CUES = { T, DUR, open: OPEN, arm: 'N',
  wave: CROWD.filter(p => p.bz.length).map(p => r3(p.bz[0])).sort((a, b) => a - b),
  youbz: YOU.bz.map(r3), calls: CALLS.map(r3),
  newhi: CP_NEW.map(d => r3(dayT(d))), days: [...Array(61).keys()].map(d => r3(dayT(d))),
  board: [T.turn + 0.1, T.b10 + 0.15, T.b13 + 0.6].map(r3), dep: r3(T.dep),
  sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '900 92px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '800 30px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree'].map(f => document.fonts.load(f)))).then(() => { drawSigns(); fitHook(); renderAt(0); window.__ready = true; });
