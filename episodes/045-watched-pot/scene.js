// The Watched Pot (episode 45, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a shared kitchen on a sunny day, roofless like a doll's house. It changes meaning, not place: you stare at
// the pot while the clock races; at the turn the kitchen TV becomes your money's chart, then a year of days (half of them red), then twelve
// years (one in three red); the two flatmates at the table become the two groups of traders; you put the phone down, walk away, and the pot boils.
import * as THREE from 'three';
import { SKIN, MAT, rng, GB, person, bushTree, house, CAFE_CHAIR } from './kit.js';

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
const R = rng(20261245);
const OPEN = Object.assign({ words: 'whatif', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                     // the second event: you lift the lid, a puff of steam, not boiling yet
  stare: wt(1, 'stare') - 0.05, pot1: wt(1, 'pot') - 0.05, forever: wt(1, 'forever') - 0.05, boil1: wt(1, 'boil') - 0.05,
  turn: S(2) - 0.05, money: wt(2, 'money') - 0.05, same2: wt(2, 'same') - 0.05, thing: wt(2, 'thing') - 0.05,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, test: wt(4, 'test') - 0.05, watching: wt(4, 'watching') - 0.05, four: wt(4, 'four') - 0.05, minutes: wt(4, 'minutes') - 0.05, longer: wt(4, 'longer') - 0.05,
  b5: S(5) - 0.05, time5: wt(5, 'time') - 0.05, feel: wt(5, 'feel') - 0.05, every5: wt(5, 'every') - 0.05, second5: wt(5, 'second') - 0.05,
  b6: S(6) - 0.05, money6: wt(6, 'money') - 0.05, every6: wt(6, 'every') - 0.05, day6: wt(6, 'day') - 0.05, down6: wt(6, 'down') - 0.05, half: wt(6, 'half') - 0.05, days: wt(6, 'days') - 0.05,
  rehook: S(7) - 0.05, checking: wt(7, 'checking') - 0.05, careful: wt(7, 'careful') - 0.05,
  b8: S(8) - 0.05, isnt: wt(8, "isn't") - 0.05, shows: wt(8, 'shows') - 0.05, losses: wt(8, 'losses') - 0.05,
  b9: S(9) - 0.05, once: wt(9, 'once') - 0.05, year9: wt(9, 'year') - 0.05, down9: wt(9, 'down') - 0.05, three: wt(9, 'three') - 0.05,
  b10: S(10) - 0.05, study: wt(10, 'study') - 0.05, traders: wt(10, 'traders') - 0.05, second10: wt(10, 'second') - 0.05, four10: wt(10, 'four') - 0.05, hours: wt(10, 'hours') - 0.05,
  b11: S(11) - 0.05, looked: wt(11, 'looked') - 0.05, less: wt(11, 'less') - 0.05, made: wt(11, 'made') - 0.05, pct: wt(11, '53%') - 0.05, more: wt(11, 'more') - 0.05,
  b12: S(12) - 0.05, boils: wt(12, 'boils') - 0.05, watched: wt(12, 'watched') - 0.05, not12: wt(12, 'not') - 0.05,
  b13: S(13) - 0.05, market: wt(13, 'market') - 0.05, moves: wt(13, 'moves') - 0.05, checked: wt(13, 'checked') - 0.05,
  b14: S(14) - 0.05, maybe1: wt(14, 'Maybe', 0) - 0.05, never: wt(14, 'never') - 0.05, slow: wt(14, 'slow') - 0.05, maybe2: wt(14, 'Maybe', 1) - 0.05, looking: wt(14, 'looking') - 0.05,
  end: E(14),
};
T.use = T.end + 0.3;
T.lidUp = T.beat2; T.lidDown = T.beat2 + 0.95;                                   // the first look under the lid
T.tvFlip = T.money + 0.05;                                                       // the TV turns into your money's chart
T.phoneDown = T.b10 + 0.15; T.walk0 = T.b10 + 0.55; T.walk1 = T.b11 + 0.2;        // you put the phone down and walk to the table
T.boil = T.boils - 0.1;                                                          // the pot boils, with nobody watching
const TICKS = []; for (let t = T.time5 + 0.1; t < T.b6 - 0.15; t += 0.43) TICKS.push(t);                       // "you feel every second": a tick you feel
const POPS = [['+0.4%', 1], ['−0.7%', 0], ['+0.2%', 1], ['−1.1%', 0], ['−0.3%', 0], ['+0.6%', 1], ['−0.5%', 0]].map(([s, up], i) => ({ s, up, t: T.checking + 0.05 + i * (T.isnt - 0.15 - T.checking) / 7 }));
const MORE = []; for (let k = 0; k < 9; k++) MORE.push({ t: T.shows + 0.05 + k * (T.losses + 0.35 - T.shows) / 9, s: ['−0.2%', '−0.9%', '−0.4%', '−1.3%', '−0.6%', '−0.1%', '−0.8%', '−0.5%', '−1.0%'][k] });  // after "isn't": only the losses keep coming
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 160, 900);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.3, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 900; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.3, 0xE6F0FF, 0xD2AE7C, 1.85, 38, 58, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xA9D2F0, 0xFFE2B0, 0xF6DDB0, 0xFFE0A8, 3.2, 0xEFE6CC, 0xC9A26A, 1.75, 50, 40, 0xFFE8B0, 42),
  SUNSET: P(0x3A5A9A, 0xE8A07A, 0xFFC88A, 0xF6C09A, 0xFFC080, 3.1, 0xFFE2C4, 0xC09060, 1.85, 62, 24, 0xFFC070, 50),
};
// one long afternoon at the stove: bright when you start staring, golden by the study, sunset when the pot has boiled
const SKY = [[0, 'DAY'], [T.b9, 'DAY'], [T.b11, 'GOLDEN'], [T.b13, 'GOLDEN'], [T.b14 + 2.5, 'SUNSET'], [DUR + 1, 'SUNSET']];
const sky = {};
function skyAt(t) {
  let i = 0; while (i < SKY.length - 2 && t >= SKY[i + 1][0]) i++;
  const a = PRE[SKY[i][1]], b = PRE[SKY[i + 1][1]], u = sm(SKY[i][0], SKY[i + 1][0], t);
  for (const k in a) sky[k] = Array.isArray(a[k]) ? [lerp(a[k][0], b[k][0], u), lerp(a[k][1], b[k][1], u), lerp(a[k][2], b[k][2], u)] : lerp(a[k], b[k], u);
  sky.az += -55 * (1 - eo(seg(t, 0, T.turn)));                                    // the opening is a time-lapse: the sun (and every shadow) sweeps round while you stare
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

// ───────────────────────── outside: the garden, the street, the neighbours
const lawn = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x86C25E })); lawn.position.y = -0.04; lawn.receiveShadow = true; scene.add(lawn);
const out = new GB();
out.box(160, 0.03, 5.5, 0x6E7178, 0, -0.02, 12.5); out.box(160, 0.05, 1.6, 0xD8D2C4, 0, 0.0, 9.0); out.box(160, 0.05, 1.6, 0xD8D2C4, 0, 0.0, 16.0);
for (let x = -78; x < 80; x += 6) out.box(2.4, 0.035, 0.22, 0xF4F0E4, x, 0.0, 12.5);
out.box(1.6, 0.06, 4.8, 0xD8D2C4, 5.4, 0.0, 5.6);                                                   // the path round to the side door
for (const x of [-9.5, 9.5]) out.box(0.14, 0.9, 20, 0xF4EEDF, x, 0.45, -2);
out.box(19.1, 0.9, 0.14, 0xF4EEDF, 0, 0.45, -12);
for (let i = 0; i < 80; i++) { const x = (R() - 0.5) * 60, z = -11 + R() * 19; if (Math.abs(x) < 4.6 && z > -5 && z < 4.2) continue; out.cone(0.12 + R() * 0.1, 0.35, 4, R() < 0.5 ? 0x6FAE4A : 0x9CD06E, x, 0.12, z); }
for (let i = 0; i < 30; i++) { const x = (R() - 0.5) * 18, z = -11.5 + R() * 5; out.ball(0.09, 0, [0xFFFFFF, 0xFFE24A, 0xF7A0C0][i % 3], x, 0.06, z); }
scene.add(out.mesh());
const NEIGH = [[-15, -1, 0xB8644A, 0x5A5E6C], [15, -1, 0xE2C9A0, 0x6B4A3A], [-15, 21, 0xC98A5E, 0x4F5566], [15, 21, 0x9FB4C8, 0x5A5E6C], [-31, -1, 0xD8B08A, 0x6B4A3A], [31, -1, 0xBFA58A, 0x4F5566]];
for (const [x, z, col, roof] of NEIGH) { const m = house(8, 4.6, 7, { color: col, roof, rand: R, front: z > 10 ? -1 : 1 }); m.position.set(x, 0, z); scene.add(m); }
const TREES = [[-6.5, -9.5, 5.8], [6.5, -9.0, 6.2], [-8.2, 6.0, 5.2], [8.4, 6.5, 5.6], [-22, -6, 6.4], [22, -6, 6.0], [-24, 9, 5.8], [24, 9, 6.2]];
for (const [x, z, h] of TREES) { const m = bushTree(h, R); m.position.set(x, 0, z); m.rotation.y = R() * 6.28; scene.add(m); }

// ───────────────────────── the kitchen (no ceiling: a doll's house; the front, +z, is open)
const RX0 = -3.8, RX1 = 3.8, RZ0 = -4.2, RZ1 = 3.6, WH = 3.0, WT = 0.24;
const WALL = 0xF4E6CC, WALL2 = 0xE6D2AE, TILE1 = 0xF2EEE6, TILE2 = 0xD9D2C4;
const room = new GB();
for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) room.box(7.6 / 10 - 0.015, 0.08, 7.8 / 10 - 0.015, (i + j) % 2 ? TILE1 : TILE2, RX0 + (i + 0.5) * 0.76, 0.0, RZ0 + (j + 0.5) * 0.78);
room.box(8.1, 0.5, 8.2, 0xD9CFBF, 0, -0.26, -0.3);                                                     // the base of the house
const BZ = RZ0 - WT / 2;
// back wall with a window over the sink (x -3.4..-1.9, y 1.25..2.45)
room.box(0.4 + WT, WH, WT, WALL, (RX0 - WT + -3.4) / 2, WH / 2, BZ); room.box(1.9 + RX1 + WT, WH, WT, WALL, (-1.9 + RX1 + WT) / 2, WH / 2, BZ);
room.box(1.5, 1.25, WT, WALL, -2.65, 0.625, BZ); room.box(1.5, WH - 2.45, WT, WALL, -2.65, (WH + 2.45) / 2, BZ);
room.box(1.62, 0.1, 0.3, 0xFFFFFF, -2.65, 1.26, BZ + 0.05); room.box(1.62, 0.1, 0.3, 0xFFFFFF, -2.65, 2.45, BZ + 0.05); room.box(0.08, 1.2, 0.28, 0xFFFFFF, -2.65, 1.85, BZ + 0.05);
room.box(7.6 + 2 * WT, 0.12, WT + 0.08, WALL2, 0, WH, BZ);
// splashback tiles behind the counter
for (let i = 0; i < 22; i++) for (let j = 0; j < 2; j++) { const x = RX0 + 0.12 + i * 0.25; if (x > -3.45 && x < -1.85) continue; if (x > 1.55) continue; room.box(0.23, 0.18, 0.03, j % 2 ? 0xBFE0E6 : 0xD6ECEF, x, 1.02 + j * 0.2, RZ0 + 0.02); }
// left wall: shelves with jars
const LX = RX0 - WT / 2; room.box(WT, WH, 7.8 + WT, WALL, LX, WH / 2, (RZ0 + RZ1) / 2); room.box(WT + 0.08, 0.12, 7.9 + WT, WALL2, LX, WH, (RZ0 + RZ1) / 2);
for (const y of [1.55, 2.1]) room.box(0.34, 0.05, 1.8, 0x9A6A3E, RX0 + 0.17, y, -0.9);
for (let i = 0; i < 10; i++) room.cyl(0.08, 0.08, 0.22 + (i % 3) * 0.05, 8, [0xF2B134, 0xE4572E, 0x8FB339, 0xF6EFE2, 0xC8423A][i % 5], RX0 + 0.16, 1.58 + (i % 2) * 0.55 + 0.11, -1.7 + Math.floor(i / 2) * 0.38);
// right wall with the side door (z 0.6..2.2)
const RXW = RX1 + WT / 2;
room.box(WT, WH, 4.8 + WT, WALL, RXW, WH / 2, (RZ0 - WT + 0.6) / 2); room.box(WT, WH, 1.4, WALL, RXW, WH / 2, 2.9); room.box(WT, WH - 2.25, 1.6, WALL, RXW, (WH + 2.25) / 2, 1.4);
room.box(WT + 0.08, 0.12, 7.9 + WT, WALL2, RXW, WH, (RZ0 + RZ1) / 2);
room.box(0.06, 0.7, 1.0, 0x3A3F4E, RX1 - 0.04, 1.85, -1.6); room.box(0.07, 0.56, 0.86, 0xF2B134, RX1 - 0.06, 1.85, -1.6);     // a picture
// the counter along the back wall (x -3.6..1.6), the sink under the window, a chopping board
const CT = 0.92, CZ = RZ0 + 0.36;
room.box(5.2, CT - 0.06, 0.7, 0x5E7FA8, -1.0, (CT - 0.06) / 2, CZ); room.box(5.26, 0.06, 0.76, 0xEDE8DE, -1.0, CT - 0.03, CZ + 0.02);
for (let x = -3.3; x < 1.6; x += 0.65) room.box(0.03, CT - 0.2, 0.02, 0x46668E, x, (CT - 0.06) / 2, CZ + 0.36);
room.box(0.9, 0.04, 0.5, 0x8A929C, -2.65, CT + 0.005, CZ); room.box(0.8, 0.03, 0.42, 0x5A626C, -2.65, CT + 0.02, CZ);     // the sink
room.cyl(0.025, 0.025, 0.36, 6, 0xC9CED6, -2.65, CT + 0.18, CZ - 0.25); room.box(0.04, 0.04, 0.22, 0xC9CED6, -2.65, CT + 0.35, CZ - 0.15);
room.box(0.62, 0.035, 0.4, 0xC98A4E, -1.85, CT + 0.02, CZ + 0.05);                                    // chopping board
for (let i = 0; i < 6; i++) room.box(0.07, 0.035, 0.07, [0xE4572E, 0x8FB339][i % 2], -2.0 + i * 0.06, CT + 0.05, CZ + 0.02 + (i % 2) * 0.06);
room.cyl(0.12, 0.1, 0.24, 8, 0xC8423A, 0.95, CT + 0.12, CZ - 0.05); room.cyl(0.04, 0.04, 0.08, 6, 0xC8423A, 1.05, CT + 0.26, CZ - 0.05);   // a red kettle
room.box(0.3, 0.22, 0.2, 0xC9CED6, 0.45, CT + 0.11, CZ - 0.1);                                        // a toaster
room.cyl(0.13, 0.11, 0.22, 8, 0x3B6FB8, -0.2, CT + 0.11, CZ - 0.05); for (let i = 0; i < 6; i++) room.cone(0.06, 0.32 + R() * 0.15, 4, i % 2 ? 0x3F8F57 : 0x4C9A62, -0.2 + (R() - 0.5) * 0.14, CT + 0.36, CZ - 0.05 + (R() - 0.5) * 0.14);
// the fridge (x 2.0..3.5), its door hinged on the right (+x) edge
room.box(0.9, 2.1, 0.75, 0xEEF1F4, 3.05, 1.05, RZ0 + 0.4); room.box(0.86, 0.6, 0.04, 0xE4E8EC, 3.05, 0.4, RZ0 + 0.79); room.cyl(0.2, 0.22, 0.5, 8, 0x5A626C, 2.15, 0.25, RZ0 + 0.35);   // the fridge (x 2.6..3.5) and a bin
// the island with the hob (x -1.1..1.1, z -1.45..-0.55)
const IS = [0, -1.0], IT = 0.92;
room.box(2.2, IT - 0.06, 0.9, 0xF2E6CF, IS[0], (IT - 0.06) / 2, IS[1]); room.box(2.3, 0.07, 1.0, 0x3A3F4E, IS[0], IT - 0.035, IS[1]);
room.box(0.9, 0.012, 0.6, 0x14161C, IS[0] + 0.15, IT + 0.006, IS[1] + 0.05);                                     // black glass hob
// the dining table (front left) and two chairs
const TB = [-1.6, 1.75], TBH = 0.76;
room.box(2.0, 0.07, 1.1, 0xC98A4E, TB[0], TBH, TB[1]); for (const sx of [-1, 1]) for (const sz of [-1, 1]) room.box(0.07, TBH, 0.07, 0x8A5A34, TB[0] + sx * 0.92, TBH / 2, TB[1] + sz * 0.48);
room.box(1.0, 0.012, 0.36, 0xF4EFE6, TB[0], TBH + 0.04, TB[1]);                                          // a table runner
const roomMesh = room.mesh(); scene.add(roomMesh);
for (const [x, ry] of [[-3.05, 0], [-0.15, Math.PI]]) { const c = new THREE.Mesh(CAFE_CHAIR, MAT); c.scale.setScalar(1.5); c.position.set(x, 0, TB[1]); c.rotation.y = ry; c.castShadow = true; scene.add(c); }
const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.2), new THREE.MeshLambertMaterial({ color: 0xBFE3F2, transparent: true, opacity: 0.16, depthWrite: false })); glass.position.set(-2.65, 1.85, BZ); scene.add(glass);
const fridgeDoor = new THREE.Group(); { const b = new GB(); b.box(0.86, 1.36, 0.07, 0xF6F8FA, -0.43, 0, 0.035); b.box(0.05, 0.5, 0.06, 0xB8BEC8, -0.76, 0.1, 0.09); b.box(0.7, 0.06, 0.12, 0xE4572E, -0.43, -0.3, -0.04); b.box(0.7, 0.06, 0.12, 0x8FB339, -0.43, 0.1, -0.04); fridgeDoor.add(b.mesh()); }
fridgeDoor.position.set(3.5, 1.42, RZ0 + 0.78); scene.add(fridgeDoor);   // the main door, hinged on its right edge; rotation.y > 0 swings it out into the room
const hobGlow = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.37, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xFF5A2A, transparent: true, opacity: 0.85, toneMapped: false })); hobGlow.position.set(IS[0] + 0.15, IT + 0.014, IS[1] + 0.05); scene.add(hobGlow);

// ───────────────────────── the wall clock (its hands turn) and the TV (a canvas)
const CK = [1.05, 2.2, RZ0 + 0.06], CKR = 0.36;
{ const b = new GB(); b.cyl(CKR + 0.05, CKR + 0.05, 0.08, 32, 0x2A2E36, 0, 0, 0, Math.PI / 2, 0, 0); b.cyl(CKR, CKR, 0.09, 32, 0xFBF8F0, 0, 0, 0.005, Math.PI / 2, 0, 0);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; b.box(i % 3 ? 0.025 : 0.04, i % 3 ? 0.06 : 0.1, 0.02, 0x2A2E36, Math.sin(a) * CKR * 0.82, Math.cos(a) * CKR * 0.82, 0.055, 0, 0, -a); }
  const m = b.mesh(); m.position.set(...CK); scene.add(m); }
function hand(len, w, col, z) { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.015), new THREE.MeshBasicMaterial({ color: col })); m.position.y = len * 0.42; g.add(m); g.position.set(CK[0], CK[1], CK[2] + z); scene.add(g); return g; }
const hourH = hand(CKR * 0.55, 0.045, 0x1C1E24, 0.065), minH = hand(CKR * 0.85, 0.03, 0x1C1E24, 0.075), secH = hand(CKR * 0.9, 0.012, 0xD8352E, 0.085);
const ckGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(255,210,120,0.9)', 'rgba(255,210,120,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); ckGlow.position.set(CK[0], CK[1], CK[2] + 0.1); ckGlow.scale.setScalar(1.6); scene.add(ckGlow);
const TV = [-0.55, 1.95, RZ0 + 0.07], TVW = 1.9, TVH = 1.07;
{ const b = new GB(); b.box(TVW + 0.1, TVH + 0.1, 0.07, 0x1A1C22, TV[0], TV[1], RZ0 + 0.035); scene.add(b.mesh()); }
const tvcv = document.createElement('canvas'); tvcv.width = 1024; tvcv.height = 576; const tvx = tvcv.getContext('2d');
const tvtex = new THREE.CanvasTexture(tvcv); tvtex.colorSpace = THREE.SRGBColorSpace; tvtex.anisotropy = 4;
const screen = new THREE.Mesh(new THREE.PlaneGeometry(TVW, TVH), new THREE.MeshBasicMaterial({ map: tvtex, toneMapped: false })); screen.position.set(TV[0], TV[1], RZ0 + 0.075); scene.add(screen);
// a year of days (364: 26 columns x 14 rows), 178 of them down (49%: odds.py); twelve years, four of them down (one in three; odds.py says 34%)
const DAYS = (() => { const a = Array(364).fill(0), rr = rng(4549); let k = 0; while (k < 178) { const i = Math.floor(rr() * 364); if (!a[i]) { a[i] = 1; k++; } } return a; })();
const YEARS = [0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1];
const WALK = (() => { const rr = rng(77), v = [0]; for (let i = 1; i < 240; i++) v.push(v[i - 1] + (rr() - 0.5) * 1.0 + (i < 150 ? 0.03 : -0.06)); return v; })();      // today's wiggle
const LONG = (() => { const rr = rng(1012), v = [0]; for (let i = 1; i < 240; i++) v.push(v[i - 1] + (rr() - 0.47) * 1.6 + 0.1); return v; })();    // twelve years of the same market
function rr2(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
const RED = '#FF5A4E', GRN = '#2FD27F';
function line(g, v, n, x0, y0, w, h, col, lw) { let lo = Infinity, hi = -Infinity; for (const a of v) { lo = Math.min(lo, a); hi = Math.max(hi, a); } g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath();
  for (let i = 0; i < n; i++) { const x = x0 + i / (v.length - 1) * w, y = y0 + h - (v[i] - lo) / (hi - lo) * h; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); return [x0 + (n - 1) / (v.length - 1) * w, y0 + h - (v[n - 1] - lo) / (hi - lo) * h]; }
function drawTV(t) {
  const g = tvx, w = tvcv.width, h = tvcv.height;
  g.textBaseline = 'alphabetic';
  if (t < T.tvFlip) {                                                            // before the turn: the weather
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2F8FDA'); gr.addColorStop(1, '#A8D8F2'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#FFD24A'; g.beginPath(); g.arc(250, 270, 110, 0, 7); g.fill(); g.strokeStyle = '#FFD24A'; g.lineWidth = 14; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + t * 0.6; g.beginPath(); g.moveTo(250 + Math.cos(a) * 140, 270 + Math.sin(a) * 140); g.lineTo(250 + Math.cos(a) * 185, 270 + Math.sin(a) * 185); g.stroke(); }
    g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = "800 220px JBM"; g.fillText('24°', 470, 350); g.font = "700 46px Inter"; g.fillText('SUNNY ALL DAY', 480, 440);
  } else if (t < T.b6 + 0.1) {                                                   // the turn: your money, today
    g.fillStyle = '#0E1424'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 2; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(40, 100 + i * 75); g.lineTo(w - 40, 100 + i * 75); g.stroke(); }
    const n = Math.min(WALK.length, 130 + Math.floor((t - T.tvFlip) * 12)), down = true;
    const [px, py] = line(g, WALK, n, 60, 130, w - 140, 380, down ? RED : GRN, 9);
    g.fillStyle = down ? RED : GRN; g.beginPath(); g.arc(px, py, 14 + 4 * Math.sin(t * 8), 0, 7); g.fill();
    g.textAlign = 'left'; g.fillStyle = '#FFD27A'; g.font = "700 40px Inter"; g.fillText('YOUR MONEY · TODAY', 60, 80);
    g.textAlign = 'right'; g.fillStyle = down ? RED : GRN; g.font = "800 64px JBM"; g.fillText('−0.8%', w - 60, 84);
  } else if (t < T.b9 + 0.1) {                                                   // a year of days, checked every day
    g.fillStyle = '#0E1424'; g.fillRect(0, 0, w, h);
    const n = Math.floor(364 * c01((t - T.every6) / (T.days + 0.2 - T.every6))), cw = 34, ch = 27, x0 = (w - 26 * cw) / 2, y0 = 92; let reds = 0;
    for (let i = 0; i < 364; i++) { const c = Math.floor(i / 14), r = i % 14, x = x0 + c * cw, y = y0 + r * ch; if (i < n) { g.fillStyle = DAYS[i] ? RED : GRN; reds += DAYS[i]; } else g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x + 3, y + 3, cw - 6, ch - 6); }
    g.textAlign = 'left'; g.fillStyle = '#FFD27A'; g.font = "700 38px Inter"; g.fillText('ONE YEAR · CHECKED EVERY DAY', 46, 64);
    g.textAlign = 'right'; g.fillStyle = '#fff'; g.font = "800 44px JBM"; g.fillText(`${n} days`, w - 46, 64);
    const o = seg(t, T.half - 0.05, T.half + 0.25); if (o > 0) { g.globalAlpha = o; g.fillStyle = 'rgba(8,10,26,.92)'; rr2(g, 150, h - 150, w - 300, 110, 26); g.fill(); g.textAlign = 'center'; g.fillStyle = RED; g.font = "800 62px Figtree"; g.fillText(`down on ${Math.round(reds / Math.max(1, n) * 100)}% of days`, w / 2, h - 75); g.globalAlpha = 1; }
  } else if (t < T.b13 + 0.1) {                                                  // the same years, checked once a year
    g.fillStyle = '#0E1424'; g.fillRect(0, 0, w, h);
    const fade = 1 - seg(t, T.b9 + 0.1, T.once + 0.2);
    if (fade > 0) { g.globalAlpha = fade; const cw = 34, ch = 27, x0 = (w - 26 * cw) / 2, y0 = 92; for (let i = 0; i < 364; i++) { const c = Math.floor(i / 14), r = i % 14; g.fillStyle = DAYS[i] ? RED : GRN; g.fillRect(x0 + c * cw + 3, 92 + r * ch + 3, cw - 6, ch - 6); } g.globalAlpha = 1; }
    const tw = 140, th = 150, gx = (w - 6 * tw) / 2, gy = 120;
    YEARS.forEach((red, i) => { const ti = T.once + 0.1 + i * (T.year9 + 0.5 - T.once) / 12, u = seg(t, ti, ti + 0.25); if (u <= 0) return; const sc = back(u), c = i % 6, r = Math.floor(i / 6), cx = gx + c * tw + tw / 2, cy = gy + r * (th + 20) + th / 2;
      const hot = red && t > T.three - 0.05 ? 1 + 0.08 * Math.sin(Math.PI * seg(t, T.three - 0.05, T.three + 0.35)) : 1;
      g.fillStyle = red ? RED : GRN; rr2(g, cx - (tw - 16) / 2 * sc * hot, cy - (th - 16) / 2 * sc * hot, (tw - 16) * sc * hot, (th - 16) * sc * hot, 14); g.fill();
      g.fillStyle = 'rgba(8,10,26,.55)'; g.textAlign = 'center'; g.font = `800 ${Math.round(34 * sc)}px JBM`; g.fillText(`Y${i + 1}`, cx, cy + 12 * sc); });
    g.textAlign = 'left'; g.fillStyle = '#FFD27A'; g.font = "700 38px Inter"; g.fillText('THE SAME MONEY · CHECKED ONCE A YEAR', 46, 64);
    const o = seg(t, T.three - 0.1, T.three + 0.2); if (o > 0) { g.globalAlpha = o; g.fillStyle = 'rgba(8,10,26,.92)'; rr2(g, 150, h - 140, w - 300, 110, 26); g.fill(); g.textAlign = 'center'; g.fillStyle = '#FFC84A'; g.font = "800 58px Figtree"; g.fillText('down about 1 year in 3', w / 2, h - 65); g.globalAlpha = 1; }
  } else {                                                                       // the market, checked or not: the same line keeps drawing
    g.fillStyle = '#0E1424'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 2; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(40, 100 + i * 75); g.lineTo(w - 40, 100 + i * 75); g.stroke(); }
    const n = Math.max(2, Math.min(LONG.length, Math.floor(LONG.length * c01((t - T.b13 - 0.1) / 3.6))));
    const [px, py] = line(g, LONG, n, 60, 130, w - 140, 380, '#FFC84A', 8); g.fillStyle = '#FFC84A'; g.beginPath(); g.arc(px, py, 13, 0, 7); g.fill();
    g.textAlign = 'left'; g.fillStyle = '#FFD27A'; g.font = "700 40px Inter"; g.fillText('THE SAME MARKET · TWELVE YEARS', 60, 80);
  }
  tvtex.needsUpdate = true;
}

// ───────────────────────── the pot, its lid, the water, the bubbles, the steam
const POT = [IS[0] + 0.15, IT + 0.012, IS[1] + 0.05], PR = 0.3, PH = 0.34;
{ const b = new GB(); b.cyl(PR, PR * 0.96, PH, 24, 0xB8BEC8, 0, PH / 2, 0); b.cyl(PR + 0.012, PR + 0.012, 0.03, 24, 0xD8DCE2, 0, PH - 0.015, 0);
  for (const s of [-1, 1]) b.box(0.14, 0.035, 0.06, 0x2A2E36, s * (PR + 0.06), PH - 0.06, 0);
  const m = b.mesh(); m.position.set(...POT); scene.add(m); }
const water = new THREE.Mesh(new THREE.CircleGeometry(PR * 0.94, 24).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x9CC9E8 })); water.position.set(POT[0], POT[1] + PH - 0.07, POT[2]); scene.add(water);
const lid = new THREE.Group(); { const b = new GB(); b.cyl(PR + 0.02, PR + 0.03, 0.03, 24, 0xC9CED6, 0, 0.015, 0); b.cyl(PR * 0.5, PR + 0.02, 0.05, 24, 0xD8DCE2, 0, 0.05, 0); b.cyl(0.04, 0.05, 0.06, 8, 0x2A2E36, 0, 0.1, 0); b.ball(0.055, 1, 0x2A2E36, 0, 0.14, 0, 1.3, 0.6, 1.3); lid.add(b.mesh()); }
scene.add(lid);
const BUB = []; { const m = new THREE.MeshLambertMaterial({ color: 0xF4FBFF, emissive: 0x8AB8D8, emissiveIntensity: 0.25 }); const rq = rng(5); for (let i = 0; i < 16; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), m); scene.add(b); const a = rq() * 6.28, r = Math.sqrt(rq()) * PR * 0.8; BUB.push({ m: b, x: Math.cos(a) * r, z: Math.sin(a) * r, ph: rq(), rate: 1.6 + rq() * 1.4, s: 0.03 + rq() * 0.03 }); } }
const STEAM_TX = radial('rgba(255,255,255,0.75)', 'rgba(255,255,255,0)');
const STEAM = []; { const rq = rng(9); for (let i = 0; i < 18; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: STEAM_TX, transparent: true, depthWrite: false, opacity: 0 })); scene.add(sp); STEAM.push({ sp, ph: rq(), rate: 0.35 + rq() * 0.25, dx: 0.15 + rq() * 0.5, dz: (rq() - 0.5) * 0.4, sw: rq() * 6.28 }); } }
function lidAt(t) {                                                              // [y lift, tilt, x shift]: on; lifted for a look at the start; rattling and ajar once it boils
  const look = win(t, T.lidUp, T.lidDown, 0.16, 0.22), boilU = seg(t, T.boil, T.boil + 0.35);
  const rattle = t > T.boil ? 0.02 * Math.max(0, Math.sin(t * 31)) * (1 - 0.6 * seg(t, T.b14, T.b14 + 2)) : 0;
  return [0.34 * eo(look) + 0.16 * back(boilU) + rattle, -0.5 * eo(look) - 0.42 * boilU, 0.06 * look + 0.12 * boilU];
}
const steamLevel = t => 0.32 + 0.9 * win(t, T.lidUp + 0.05, T.lidDown + 0.4, 0.1, 0.5) + 1.25 * seg(t, T.boil, T.boil + 0.5);

// ───────────────────────── people
const SIT_Y = -0.38;
const ang = (dx, dz) => Math.atan2(-dz, dx);                                    // rotation.y that faces a model (facing +x) along (dx, dz)
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0xC98A3C];
const A = person({ robe: 0x2FA39A, skin: SKIN[1], short: HAIR[0] }); A.position.set(-2.65, 0, RZ0 + 1.08); A.rotation.y = ang(0, -1); scene.add(A);   // at the sink
const B = person({ robe: 0x7A4FA0, skin: SKIN[4], short: HAIR[3] }); B.position.set(2.85, 0, RZ0 + 1.45); B.rotation.y = ang(0, -1); scene.add(B);    // at the fridge
const Cp = person({ robe: 0xD9664A, skin: SKIN[0], short: HAIR[2] }); scene.add(Cp);                                                                       // comes in with the shopping; later "every second"
const D = person({ robe: 0x3B6FB8, skin: SKIN[2], short: HAIR[4] }); D.position.set(-3.05 + 0.1, SIT_Y, TB[1]); D.rotation.y = ang(1, 0); scene.add(D); // reading at the table; later "every four hours"
const C_SEAT = [-0.15 - 0.1, TB[1]], C0 = [4.6, 1.35];
function cAt(t) { const u = seg(t, -1.2, 2.8), e = eo(u), x = lerp(C0[0], C_SEAT[0], e), z = lerp(C0[1], C_SEAT[1], e), walk = u > 0 && u < 1 ? 1 : 0, sit = eio(seg(t, 2.8, 3.25));
  return [x, lerp(0, SIT_Y, sit) + walk * Math.abs(Math.sin(t * 11)) * 0.08, z, u < 1 ? ang(C_SEAT[0] - C0[0], C_SEAT[1] - C0[1]) : ang(-1, 0)]; }
const bagM = (() => { const b = new GB(); b.box(0.34, 0.36, 0.22, 0xE9DCC0, 0, 0.18, 0); b.box(0.36, 0.06, 0.24, 0xC9B890, 0, 0.36, 0); b.ball(0.08, 0, 0x8FB339, 0.06, 0.42, 0); b.cyl(0.03, 0.03, 0.2, 5, 0xF2B134, -0.08, 0.44, 0.02, 0, 0, 0.4); return b.mesh(); })(); scene.add(bagM);
const paper = new THREE.Group(); { const b = new GB(); b.box(0.02, 0.36, 0.5, 0xF4F1EA, 0, 0, 0); for (let i = 0; i < 5; i++) b.box(0.025, 0.02, 0.36, 0x9AA2AE, 0, 0.12 - i * 0.06, 0); paper.add(b.mesh()); } paper.position.set(D.position.x + 0.42, 1.0, TB[1]); paper.rotation.z = -0.35; scene.add(paper);
// you: behind the island, facing the pot (and the camera); later you put the phone down and walk to the table
const YOU0 = [IS[0] - 0.4, IS[1] - 0.95];
const YPATH = [[IS[0] - 0.4, IS[1] - 0.95], [1.55, IS[1] - 0.95], [1.55, 0.35], [-0.55, 0.95]];
function youAt(t) {                                                              // [x, y, z, rotY, walking]
  const u = seg(t, T.walk0, T.walk1); if (u <= 0) return [YPATH[0][0], 0, YPATH[0][1], ang(0, 1), 0];
  const L = [0]; for (let i = 1; i < YPATH.length; i++) L.push(L[i - 1] + Math.hypot(YPATH[i][0] - YPATH[i - 1][0], YPATH[i][1] - YPATH[i - 1][1]));
  const d = eio(u) * L[L.length - 1]; let i = 1; while (i < L.length - 1 && d > L[i]) i++;
  const a = YPATH[i - 1], b = YPATH[i], v = (d - L[i - 1]) / (L[i] - L[i - 1]), x = lerp(a[0], b[0], v), z = lerp(a[1], b[1], v);
  const ry = u < 1 ? ang(b[0] - a[0], b[1] - a[1]) : ang(-0.6, 1); return [x, (u < 1 ? Math.abs(Math.sin(t * 10)) * 0.07 : 0), z, ry, u < 1 ? 1 : 0];
}
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.14 });
const youG = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }); youG.material = YOU_MAT; scene.add(youG);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.72, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); scene.add(youRing);
// phones: yours (from the turn), the two traders' at the table (C's lights up every second; D's lies face down)
function phoneMesh() { const g = new THREE.Group(), body = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.012, 0.19), new THREE.MeshLambertMaterial({ color: 0x1A1C22 })), scr = new THREE.Mesh(new THREE.PlaneGeometry(0.086, 0.17).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x223044, toneMapped: false })); scr.position.y = 0.007; g.add(body, scr); g.userData.scr = scr; scene.add(g); return g; }
const myPhone = phoneMesh(), cPhone = phoneMesh(), dPhone = phoneMesh();
myPhone.scale.setScalar(1.6); cPhone.scale.setScalar(1.6); dPhone.scale.setScalar(1.6);
const phoneGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); phoneGlow.scale.setScalar(0.9); scene.add(phoneGlow);
const cGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); cGlow.scale.setScalar(0.8); scene.add(cGlow);
// the two traders' profits as stacks of coins on the table: the four-hour stack is 53% taller
const STACK_G = (() => { const b = new GB(); for (let i = 0; i < 24; i++) b.cyl(0.15, 0.15, 0.02, 14, i % 2 ? 0xF2B134 : 0xE09A2B, 0, 0.011 + i * 0.022, 0); return b.geo(); })();
const stackMat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x8A5600, emissiveIntensity: 0.3 });
const stackC = new THREE.Mesh(STACK_G, stackMat), stackD = new THREE.Mesh(STACK_G, stackMat); stackC.castShadow = stackD.castShadow = true; scene.add(stackC, stackD);
const STK_C = [TB[0] + 0.55, TBH + 0.035, TB[1] + 0.05], STK_D = [TB[0] - 0.55, TBH + 0.035, TB[1] + 0.05];

// ───────────────────────── camera path (spherical keys around a target; dn puts the subject below the middle of the frame, under the captions)
const TVTG = [TV[0], TV[1] - 0.02, TV[2]];
const CAM = [
  { t: 0, tg: [0.1, 0.9, -0.4], d: 18.0, az: 9, el: 30, dn: 3.2 },                                     // frame 0: the kitchen in the sun, everyone busy, you staring at the pot
  { t: 1.3, tg: [0.0, 1.0, -1.0], d: 13.0, az: 4, el: 28, dn: 4, mv: 1 },
  { t: T.beat2 + 0.4, tg: [-0.12, 1.2, -1.4], d: 7.4, az: -8, el: 25, dn: 4.6, mv: 3 },                  // you lift the lid: not yet
  { t: T.forever + 0.35, tg: [0.1, 1.4, -1.8], d: 6.4, az: -14, el: 22, dn: 5, mv: 3 },                 // "forever": you, the pot, the racing clock behind you
  { t: T.turn, tg: [0.1, 1.4, -1.8], d: 6.0, az: -15, el: 22, dn: 5 },
  { t: T.money + 0.3, tg: TVTG, d: 6.4, az: 3, el: 7, dn: 2.6, mv: 3 },                                 // the turn: the TV is your money now
  { t: T.thing - 0.05, tg: TVTG, d: 6.2, az: 2, el: 7, dn: 2.6 },
  { t: T.why + 0.45, tg: [-1.0, 0.95, 0.35], d: 14.5, az: 14, el: 30, dn: 3.8, mv: 1 },                 // "here's why": you at the pot, the two at the table
  { t: T.longer + 0.2, tg: [-0.95, 0.95, 0.25], d: 13.8, az: 12, el: 29, dn: 3.8 },
  { t: T.b5 + 0.4, tg: [0.2, 1.6, -2.3], d: 5.2, az: -22, el: 14, dn: 4.6, mv: 3 },                     // "watch the time": you and the clock
  { t: T.b6 - 0.05, tg: [0.2, 1.62, -2.35], d: 4.8, az: -24, el: 14, dn: 4.6 },
  { t: T.b6 + 0.4, tg: TVTG, d: 6.0, az: 0, el: 5, dn: 2.3, mv: 3 },                                    // a year of days on the TV
  { t: T.rehook - 0.05, tg: TVTG, d: 5.8, az: -1, el: 5, dn: 2.3 },
  { t: T.rehook + 0.35, tg: [-0.4, 1.3, -1.95], d: 3.4, az: 38, el: 9, dn: 4.2, mv: 3 },               // the rehook: you, side on, checking and checking
  { t: T.losses + 0.2, tg: [-0.4, 1.3, -1.95], d: 3.8, az: 32, el: 10, dn: 4.2 },
  { t: T.b9 + 0.4, tg: TVTG, d: 6.0, az: -2, el: 5, dn: 2.3, mv: 3 },                                    // the same money, once a year
  { t: T.b10 - 0.05, tg: TVTG, d: 5.8, az: -3, el: 5, dn: 2.3 },
  { t: T.b10 + 0.45, tg: [-1.55, 0.95, 1.75], d: 11.2, az: 6, el: 27, dn: 3.6, mv: 3 },                   // the study: the two at the table
  { t: T.hours + 0.2, tg: [-1.55, 0.95, 1.75], d: 10.8, az: 4, el: 27, dn: 3.6 },
  { t: T.more + 0.3, tg: [-1.55, 1.0, 1.75], d: 10.4, az: 2, el: 28, dn: 3.4 },
  { t: T.b12 + 0.35, tg: [0.15, 1.15, -0.9], d: 5.0, az: -8, el: 27, dn: 3.4, mv: 3 },                    // the pot boils, nobody watching
  { t: T.b13 - 0.05, tg: [0.15, 1.15, -0.9], d: 4.7, az: -10, el: 27, dn: 3.4 },
  { t: T.b13 + 0.4, tg: [-0.2, 1.5, -2.6], d: 7.5, az: 6, el: 12, dn: 2.8, mv: 3 },                       // the TV keeps drawing; your phone lies face down
  { t: T.b14 - 0.05, tg: [-0.2, 1.5, -2.6], d: 7.2, az: 5, el: 12, dn: 2.8 },
  { t: T.b14 + 1.1, tg: [-0.3, 0.6, -0.2], d: 15.5, az: 11, el: 38, dn: 6.2, mv: 1 },                    // the last line: up and back, the whole kitchen at sunset
  { t: DUR + 0.4, tg: [-0.3, 0.6, -0.2], d: 19.5, az: 21, el: 44, dn: 6.2 },
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const ld = lerp(Math.log(a.d), Math.log(b.d), u), d = Math.exp(ld), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.012 * d, Math.sin(t * 1.3 + 1) * 0.008 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 0.9), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, labels)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
const YMIN = SH ? 700 : 540;
const inF = p => p[2] && p[0] > 40 && p[0] < W - 40 && p[1] > 380 && p[1] < 1600;
function putW(e, p, o, sc = 1, ymin = YMIN, ymax = 1560) {                                          // a label pinned to a point in the world (never under the captions, never off the edge)
  const y = Math.min(ymax, Math.max(ymin, p[1])), hw = (e.offsetWidth || 300) * sc / 2 + 26, xr = W - hw - (y > 1000 ? 110 : 0);
  place(e, Math.min(xr, Math.max(hw, p[0])), y, p[2] ? o : 0, sc); }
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
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
.timer{font:800 52px/1 'JBM',monospace;color:#fff;background:rgba(8,10,26,.82);border:2.5px solid rgba(255,225,160,.7);padding:12px 22px 12px;border-radius:18px;box-shadow:0 10px 30px rgba(5,7,20,.45);}
.timer small{display:block;font:700 18px/1 'Inter',sans-serif;letter-spacing:.24em;text-transform:uppercase;color:#FFD27A;margin-bottom:8px;}
.timer.am{color:#1C1300;background:#F7A600;border-color:#F7A600;} .timer.am small{color:#3A2800;}
.pop{font:800 40px/1 'JBM',monospace;padding:9px 16px 10px;border-radius:14px;box-shadow:0 8px 22px rgba(5,7,20,.45);}
.pop.up{color:#0B2A18;background:#2FD27F;} .pop.dn{color:#fff;background:#E5483C;}
.ticks{font:700 22px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#fff;background:rgba(8,10,26,.8);border:2px solid rgba(255,225,160,.55);padding:14px 20px;border-radius:16px;text-align:center;}
.ticks i{display:inline-block;width:22px;height:22px;border-radius:50%;margin:12px 5px 0;border:3px solid rgba(255,255,255,.75);box-sizing:border-box;}
.ticks i.on{background:#F7A600;border-color:#F7A600;box-shadow:0 0 12px rgba(247,166,0,.9);}
.big53{font:800 96px/1 'JBM',monospace;letter-spacing:-3px;color:#1C1300;background:#F7A600;padding:10px 26px 12px;border-radius:24px;box-shadow:0 14px 40px rgba(5,7,20,.55);}
` }));
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', 'same thing · your money');
const youTag = mk('tag am', 'you'), lidTag = mk('tag grey', 'not yet'), timer = mk('timer', '<small>waiting</small><span>0:00</span>'), timerV = timer.querySelector('span');
const watchTag = mk('tag am', 'watching the pot'), notTag = mk('tag', 'not watching'), clk = mk('timer am', '<small>on the clock</small><span>0:00</span>'), clkV = clk.querySelector('span');
const ticksEl = mk('ticks', 'every second, felt<br>' + '<i></i>'.repeat(TICKS.length)), tickPips = [...ticksEl.querySelectorAll('i')];
const rehookChip = mk('chip am', 'it feels careful');
const pops = POPS.map(p => mk('pop ' + (p.up ? 'up' : 'dn'), p.s)), mores = MORE.map(p => mk('pop dn', p.s)), lossTag = mk('tag', 'losses seen · <b>more</b>');
const cTag = mk('tag', 'prices every <b>second</b>'), dTag = mk('tag am', 'prices every <b>4</b> hours'), c100 = mk('tag', 'profit'), d53 = mk('big53', '+53%');
const boilTag = mk('tag am', 'boiling · nobody watching'), checkTag = mk('tag', 'your phone · face down'), mktTag = mk('tag am', 'checked or not');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Watched pot: Cahoon & Edmonds 1980; Zakay 2012. Traders: Larson, List & Metcalfe, NBER 2016.\nDown days and years: our odds for a fund averaging 8% a year with 16% swings. Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setHTML = (e, s) => { if (e.__h !== s) { e.innerHTML = s; e.__h = s; } };
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.6, 0.01, 0.3), 1);
  const y = youAt(t);
  // you; the timer that races while you stare; the first look under the lid
  { const p = proj(y[0], 2.15 + y[1], y[2]); putW(youTag, p, inF(p) ? Math.max(win(t, -1, T.beat2 + 0.2, 0.01, 0.2), win(t, T.b5 + 0.4, T.b6 - 0.1, 0.25, 0.2), win(t, T.walk0 + 0.2, T.more, 0.25, 0.2), win(t, T.b14 + 0.8, DUR + 1, 0.3, 0.2)) : 0, 1); }
  { const p = proj(POT[0] + 0.85, POT[1] + 0.55, POT[2]); setTxt(timerV, mmss(6 * 60 + 12 + Math.max(0, t) * 105)); putW(timer, p, win(t, -1, T.turn + 0.1, 0.01, 0.25), 1); }
  putW(lidTag, proj(POT[0] + 0.75, POT[1] + 0.25, POT[2]), win(t, T.lidUp + 0.2, T.lidDown + 0.5, 0.12, 0.25), pop(t, T.lidUp + 0.2));
  put(chipA, W / 2, 472, win(t, T.money + 0.05, T.why - 0.05, 0.2, 0.2), pop(t, T.money + 0.05));
  // chips (one line that says where we are)
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.b4 + 0.05, T.b5 - 0.1, 'one test · a pot of water'], [T.b6 + 0.2, T.rehook - 0.15, 'checked every day · one year'], [T.b9 + 0.2, T.b10 - 0.1, 'the same year · checked once'], [T.b10 + 0.15, T.b12 - 0.1, 'one study · professional traders'], [T.b12 + 0.2, T.b13 - 0.1, 'watched or not'], [T.b13 + 0.2, T.b14 - 0.1, 'the same market']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  // the test: you watching, the two at the table not; four minutes on the clock; it felt longer to the one watching
  { const o = win(t, T.watching, T.b5 - 0.15, 0.15, 0.2); setHTML(watchTag, t >= T.longer ? 'watching · <b>felt longer</b>' : 'watching the pot');
    putW(watchTag, proj(y[0], 2.2, y[2]), o, pop(t, T.watching) * (1 + 0.1 * win(t, T.longer, T.longer + 0.3, 0.05, 0.2)));
    putW(notTag, proj((C_SEAT[0] + D.position.x) / 2, 1.75, TB[1]), win(t, T.watching + 0.15, T.b5 - 0.15, 0.15, 0.2), pop(t, T.watching + 0.15));
    setTxt(clkV, mmss(240 * c01((t - T.four) / (T.minutes + 0.45 - T.four)))); putW(clk, proj(CK[0] + 0.1, CK[1] + 0.75, CK[2]), win(t, T.four - 0.15, T.b5 - 0.15, 0.15, 0.2), pop(t, T.four - 0.15)); }
  // "you feel every second": a pip lights for every tick
  { const o = win(t, T.time5 - 0.05, T.b6 + 0.05, 0.2, 0.2); tickPips.forEach((e, i) => { const c = t >= TICKS[i] ? 'on' : ''; if (e.className !== c) e.className = c; }); put(ticksEl, 790, 1010, o, pop(t, T.time5 - 0.05)); }
  // the rehook: you check and check; after "isn't" only the losses keep coming
  put(rehookChip, W / 2, 412, win(t, T.checking, T.isnt, 0.18, 0.2), pop(t, T.checking));
  { const SLOT = []; for (const yy of [590, 700, 810]) for (const xx of [170, 355, 540, 725, 910]) SLOT.push([xx + (yy === 700 ? 40 : 0), yy]);   // a band above your head, under the captions and the chip
    const PS = [0, 7, 3, 11, 5, 9, 2], MS = [6, 13, 1, 10, 4, 14, 8, 12, 0];
    POPS.forEach((p, i) => { const keep = p.up ? T.isnt : T.b9 - 0.1; put(pops[i], SLOT[PS[i]][0], SLOT[PS[i]][1], win(t, p.t, keep, 0.1, 0.2), pop(t, p.t) * (p.up ? 1 - 0.3 * seg(t, T.isnt - 0.1, T.isnt + 0.1) : 1)); });
    MORE.forEach((p, i) => { const k = MS[i], o = k === 0 ? 0.0 : 1; put(mores[i], SLOT[k][0] + (k === 0 ? 0 : 0), SLOT[k][1] + (PS.includes(k) ? 48 : 0), win(t, p.t, T.b9 - 0.1, 0.1, 0.2) * o, pop(t, p.t)); });
    put(lossTag, 790, 1240, win(t, T.losses, T.b9 - 0.05, 0.15, 0.2), pop(t, T.losses)); }
  // the study: prices every second vs every four hours; profit; +53%
  { const pc = proj(C_SEAT[0], 1.85, TB[1]), pd = proj(D.position.x - 0.1, 2.05, TB[1]);
    putW(cTag, pc, win(t, T.second10 - 0.1, T.more + 0.3, 0.15, 0.2), pop(t, T.second10 - 0.1)); putW(dTag, pd, win(t, T.four10 - 0.1, T.more + 0.3, 0.15, 0.2), pop(t, T.four10 - 0.1));
    const hC = stackH(t, 0), hD = stackH(t, 1);
    putW(c100, proj(STK_C[0], STK_C[1] + hC + 0.18, STK_C[2]), win(t, T.made + 0.2, T.more + 0.3, 0.15, 0.2), pop(t, T.made + 0.2));
    putW(d53, proj(STK_D[0] + 0.25, STK_D[1] + hD + 0.32, STK_D[2]), win(t, T.pct, T.more + 0.3, 0.12, 0.2), pop(t, T.pct, 0.4) * (1 + 0.12 * win(t, T.pct + 0.1, T.pct + 0.45, 0.05, 0.25))); }
  // the pot boils with nobody watching; your phone face down; the market keeps moving
  putW(boilTag, proj(POT[0], POT[1] + 1.0, POT[2]), win(t, T.boils + 0.1, T.b13, 0.15, 0.2), pop(t, T.boils + 0.1));
  putW(checkTag, proj(PHONE_DOWN[0], PHONE_DOWN[1] + 0.35, PHONE_DOWN[2]), win(t, T.checked - 0.1, T.b14 + 0.2, 0.15, 0.2), pop(t, T.checked - 0.1));
  putW(mktTag, proj(TV[0], TV[1] + 0.75, TV[2]), win(t, T.market, T.b14 + 0.2, 0.15, 0.2), pop(t, T.market));
  // the last card
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 905, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}
const STK_H = 24 * 0.022;
function stackH(t, k) { const u = eo(seg(t, T.made - 0.05, T.more + 0.2)); return STK_H * (k ? 1.53 : 1.0) * u; }
const PHONE_DOWN = [-0.62, IT + 0.012, IS[1] + 0.12];

// ───────────────────────── one frame
let tvLast = -1;
function renderAt(t) {
  const s = skyAt(t);
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  drawTV(t);
  // the clock: it races while you stare (a time-lapse), then keeps real time; four minutes go by on "four minutes"; on "every second" it ticks hard
  { const lapse = 1.9 * Math.min(t, T.turn), mins = 14 + lapse * 60 * 0.62 + 4 * eio(seg(t, T.four, T.minutes + 0.45)) + Math.max(0, t - T.turn) / 60;
    minH.rotation.z = -mins / 60 * Math.PI * 2; hourH.rotation.z = -(2 + mins / 60) / 12 * Math.PI * 2;
    let sec; if (t < T.turn) sec = t * 60 * 1.3; else { sec = Math.floor(t); for (const tk of TICKS) if (t >= tk) sec += 1; } secH.rotation.z = -sec / 60 * Math.PI * 2;
    let g = 0; for (const tk of TICKS) g = Math.max(g, win(t, tk, tk + 0.18, 0.03, 0.15)); ckGlow.material.opacity = 0.75 * g; }
  // A chops, B at the fridge, C comes in with the shopping and sits down, D reads
  { A.position.y = 0.02 * Math.abs(Math.sin(t * 8)); A.rotation.z = 0.03 * Math.sin(t * 8);
    const open = Math.max(win(t, -1, 2.6, 0.01, 0.5), win(t, T.b9 + 0.3, T.b9 + 2.6, 0.4, 0.5)); fridgeDoor.rotation.y = 1.75 * eio(open); B.rotation.z = -0.1 * open; B.position.z = RZ0 + 1.45 + 0.15 * open;
    const c = cAt(t); Cp.position.set(c[0], c[1], c[2]); Cp.rotation.y = c[3];
    const carry = t < 3.0; bagM.position.set(carry ? c[0] - 0.1 : TB[0] + 0.55, carry ? 0.62 + c[1] : TBH + 0.035, carry ? c[2] + 0.35 : TB[1] - 0.32); bagM.rotation.y = carry ? c[3] : 0.3;
    D.rotation.z = 0.03 * Math.sin(t * 1.2); paper.rotation.y = 0.15 * Math.sin(t * 0.7) + (t > 0.9 && t < 1.3 ? Math.sin(seg(t, 0.9, 1.3) * Math.PI) * 0.8 : 0); paper.visible = t < T.b10 - 0.2; }
  // you: staring at the pot (leaning in), the lid, the phone, the walk to the table
  { const y = youAt(t), lean = 1 - seg(t, T.money - 0.2, T.money + 0.3);
    youG.position.set(y[0], y[1], y[2]); youG.rotation.y = y[3]; youG.rotation.z = -0.16 * lean * (1 - y[4]) + 0.03 * Math.sin(t * 1.7) + (t > T.lidUp && t < T.lidDown + 0.3 ? -0.08 : 0);
    youRing.position.set(y[0], 0.075, y[2]); youRing.scale.setScalar(1 + 0.06 * Math.sin(t * 5));
    const l = lidAt(t); lid.position.set(POT[0] + l[2], POT[1] + PH + 0.005 + l[0], POT[2]); lid.rotation.set(0, 0, l[1]);
    // your phone: in your hand from the turn; it flashes red or green with every check; face down on the island before you walk away
    const has = t >= T.money - 0.1, down = t >= T.phoneDown;
    myPhone.visible = has; const ry = youAt(t);
    if (!down) { const fx = Math.cos(-ry[3]), fz = Math.sin(-ry[3]); myPhone.position.set(ry[0] + fx * 0.42 + 0.12 * fz, 1.22 + 0.04 * Math.sin(t * 2), ry[2] + fz * 0.42 - 0.12 * fx); myPhone.rotation.set(-0.9 * fz, 0, 0.9 * fx); }
    else { myPhone.position.set(...PHONE_DOWN); myPhone.rotation.set(Math.PI, 0.3, 0); }
    let flash = 0, col = 0x223044;
    if (has && !down) { col = 0x3E5A80; for (const p of POPS) if (t >= p.t && t < p.t + 0.3) { flash = 1 - (t - p.t) / 0.3; col = p.up ? 0x2FD27F : 0xFF5A4E; } for (const p of MORE) if (t >= p.t && t < p.t + 0.25) { flash = 1 - (t - p.t) / 0.25; col = 0xFF5A4E; }
      if (t > T.tvFlip && t < T.b4) { flash = Math.max(flash, 0.5); col = 0xFF5A4E; } }
    myPhone.userData.scr.material.color.setHex(col); phoneGlow.position.copy(myPhone.position).y += 0.05; phoneGlow.material.opacity = 0.8 * flash; phoneGlow.material.color.setHex(col); }
  // the traders: C's phone lights up every second, D's lies face down; their stacks grow
  { const on = t > T.b10 - 0.2; cPhone.visible = on; dPhone.visible = on;
    cPhone.position.set(C_SEAT[0] - 0.42, 1.1, TB[1] + 0.05); cPhone.rotation.set(0, 0, -0.9);
    dPhone.position.set(D.position.x + 0.6, TBH + 0.05, TB[1] - 0.1); dPhone.rotation.set(Math.PI, 0.4, 0);
    const k = Math.floor(t * 4), blink = on && t > T.traders ? (k % 2 ? 1 : 0.35) : 0, up = Math.sin(k * 12.9898) > 0;
    cPhone.userData.scr.material.color.setHex(blink ? (up ? 0x2FD27F : 0xFF5A4E) : 0x223044); cGlow.position.set(cPhone.position.x, cPhone.position.y + 0.08, cPhone.position.z); cGlow.material.opacity = 0.7 * blink; cGlow.material.color.setHex(up ? 0x2FD27F : 0xFF5A4E);
    Cp.rotation.z = t > T.traders && t < T.b12 ? 0.05 * Math.sin(t * 9) : Cp.rotation.z;
    const hC = stackH(t, 0), hD = stackH(t, 1); stackC.visible = hC > 0.003; stackD.visible = hD > 0.003;
    stackC.position.set(...STK_C); stackD.position.set(...STK_D); stackC.scale.set(1, Math.max(0.001, hC / STK_H), 1); stackD.scale.set(1, Math.max(0.001, hD / STK_H), 1); }
  // the water, the bubbles (only once it boils), the steam
  { const boil = seg(t, T.boil, T.boil + 0.4);
    BUB.forEach(b => { const u = (t * b.rate + b.ph) % 1, on = boil > 0.01; b.m.visible = on; if (!on) return; b.m.position.set(POT[0] + b.x, water.position.y + 0.02 + 0.05 * Math.sin(u * Math.PI), POT[2] + b.z); b.m.scale.setScalar(b.s * boil * (0.6 + 0.8 * Math.sin(u * Math.PI))); });
    water.material.color.setHex(boil > 0.5 ? 0xC8E4F4 : 0x9CC9E8);
    const lv = steamLevel(t), l = lidAt(t);
    STEAM.forEach((p, i) => { const u = (t * p.rate + p.ph) % 1, y0 = POT[1] + PH + 0.08 + l[0]; p.sp.position.set(POT[0] + p.dx * u * (1 + lv) + 0.06 * Math.sin(t * 1.3 + p.sw), y0 + u * (0.8 + 0.3 * lv), POT[2] + p.dz * u);
      p.sp.scale.setScalar(0.22 + u * (0.45 + 0.35 * lv)); p.sp.material.opacity = Math.min(0.85, 0.42 * lv) * Math.sin(Math.PI * u) * (i < 7 || lv > 0.6 ? 1 : 0); });
    hobGlow.material.opacity = 0.65 + 0.2 * Math.sin(t * 3); }

  setCamera(t);
  dome.position.copy(camera.position);
  orb.visible = s.orbS > 0.5; halo.visible = orb.visible;
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(170, Math.max(12, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 400, camTg.y + sd[1] * 400, camTg.z + sd[2] * 400);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[RX0 - WT - 0.1, RX0, RZ0 - WT, RZ1, 0, WH, 'left wall'], [RX1, RX1 + WT + 0.1, RZ0 - WT, RZ1, 0, WH, 'right wall'], [RX0 - WT, RX1 + WT, RZ0 - WT - 0.1, RZ0, 0, WH, 'back wall'],
    [-3.6, 1.6, RZ0, RZ0 + 0.75, 0, 1.3, 'counter'], [2.6, 3.5, RZ0, RZ0 + 0.8, 0, 2.1, 'fridge'], [-1.15, 1.15, IS[1] - 0.5, IS[1] + 0.5, 0, 1.4, 'island and pot'],
    [TB[0] - 1.0, TB[0] + 1.0, TB[1] - 0.55, TB[1] + 0.55, 0, 1.0, 'table'], [-0.9, 0.1, IS[1] - 1.3, IS[1] - 0.6, 0, 1.9, 'you'], [-3.2, -2.1, RZ0 + 0.7, RZ0 + 1.4, 0, 1.9, 'A'], [2.3, 3.2, RZ0 + 1.1, RZ0 + 1.9, 0, 1.9, 'B']];
  for (const [x, z, h] of TREES) boxes.push([x - h * 0.4, x + h * 0.4, z - h * 0.4, z + h * 0.4, 0, h * 1.05, 'tree']);
  for (const [x, z] of NEIGH) boxes.push([x - 4.3, x + 4.3, z - 3.8, z + 3.8, 0, 7.5, 'house']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (c.x > x0 - 0.3 && c.x < x1 + 0.3 && c.z > z0 - 0.3 && c.z < z1 + 0.3 && c.y > y0 - 0.3 && c.y < y1 + 0.3) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', ticks: TICKS.map(r3), pops: POPS.map(p => [r3(p.t), p.up]), more: MORE.map(p => r3(p.t)), sent: TIM.sentences.map(s => s.s),
  years: YEARS.map((red, i) => [r3(T.once + 0.1 + i * (T.year9 + 0.5 - T.once) / 12), red]), blinks: (() => { const a = []; for (let k = Math.ceil(T.traders * 4); k < Math.floor((T.b12 - 0.2) * 4); k += 2) a.push(r3(k / 4)); return a; })() };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '700 40px Inter', '800 62px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
