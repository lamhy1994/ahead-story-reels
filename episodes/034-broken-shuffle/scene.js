// The Broken Shuffle — episode 34, turn format (SKILL.md §0). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video, a garden party in front of a big outdoor screen. The screen shows the playlist, and the picture changes meaning,
// not place: at the turn the playlist becomes a price chart, then a wall of 50 shuffled songs (clumps light up), then a coin draws the chart again.
import * as THREE from 'three';
import { SKIN, rng, GB, person, bushTree } from './kit.js';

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
const R = rng(20261201);
const OPEN = Object.assign({ words: 'scene', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: wt(1, 'same') - 0.02,                                   // the second event: the next song is the same singer again
  hit: wt(1, 'hit') - 0.05, singer: wt(1, 'singer') - 0.05, twice: wt(1, 'twice') - 0.05,
  turn: S(2) - 0.05, mistake: wt(2, 'mistake') - 0.1, trade: wt(2, 'trade') - 0.1,             // the turn: the playlist becomes a chart
  why: S(3) - 0.05,
  b4: S(4) - 0.05, broken: wt(4, 'broken') - 0.1, real: wt(4, 'real') - 0.08, clumps: wt(4, 'clumps') - 0.1,
  b5: S(5) - 0.05, hundred: wt(5, 'hundred') - 0.1, n98: wt(5, 'ninety-eight') - 0.1, repeat: wt(5, 'repeat') - 0.1,
  b6: S(6) - 0.05, complained: wt(6, 'complained') - 0.1, spotify: wt(6, 'spotify') - 0.1, less: wt(6, 'less') - 0.1,
  b7: S(7) - 0.05, coin: wt(7, 'coin') - 0.1, draw: wt(7, 'draw') - 0.1, chart: wt(7, 'chart') - 0.1,
  b8: S(8) - 0.05, trends: wt(8, 'trends') - 0.1, breaks: wt(8, 'breaks') - 0.1, looks: wt(8, 'real') - 0.1,
  rehook: S(9) - 0.05, five: wt(9, 'five') - 0.1, green: wt(9, 'green') - 0.1, proof: wt(9, 'proof') - 0.1,
  b10: S(10) - 0.05, isnt: wt(10, "isn't") - 0.1, hund10: wt(10, 'hundred') - 0.1, eight: wt(10, 'eight') - 0.1, ten: wt(10, 'ten') - 0.1,
  b11: S(11) - 0.05, broken11: wt(11, 'broken') - 0.1, chart11: wt(11, 'chart') - 0.1, trend11: wt(11, 'trend') - 0.1,
  b12: S(12) - 0.05, maybe1: wt(12, 'Maybe', 0) - 0.1, pattern: wt(12, 'pattern') - 0.1, maybe2: wt(12, 'Maybe', 1) - 0.1, song: wt(12, 'song') - 0.1, twice12: wt(12, 'twice') - 0.1,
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
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 90, 620);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.5, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  NIGHT: P(0x070B24, 0x141C4B, 0x30326A, 0x262A5E, 0xB4C2FF, 2.1, 0x5567C4, 0x3A3048, 1.55, 1, 1, 250, 42, 0xFFF4D6, 30),
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 216, 54, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.5, 0, 0.1, 226, 26, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.6, 0xA98AC0, 0x8A5A44, 1.2, 0.12, 0.5, 236, 10, 0xFFB060, 50),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.7, 0x5A62B0, 0x3A2A40, 1.15, 0.65, 0.85, 232, 36, 0xFFF4D6, 30),
};
// one afternoon in the garden: bright when the shuffle breaks, golden while the coin draws, dusk on the last line
const SKY = [[0, 'DAY'], [T.b7, 'DAY'], [T.rehook - 0.5, 'GOLDEN'], [T.b10 + 1.5, 'GOLDEN'], [T.b11 + 1.0, 'SUNSET'], [T.b12 + 0.4, 'SUNSET'], [T.maybe2 + 0.6, 'DUSK'], [DUR + 1, 'DUSK']];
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

// ───────────────────────── the garden: lawn, patio, fence, trees, two speaker stacks, string lights, and the big screen (its face at x = SX, facing -x)
const SX = 17.0, SZ = 5.4, SY0 = 2.0, SY1 = 11.4, SYC = (SY0 + SY1) / 2;     // the screen: z from -SZ to SZ, y from SY0 to SY1
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x7DBB63 })); floor.receiveShadow = true; scene.add(floor);
const world = new GB();
world.box(14, 0.06, 16, 0xE2D6BC, 6.2, 0.03, 0);                                                                  // the patio the party dances on
for (let i = -6; i <= 6; i++) world.box(0.05, 0.065, 16, 0xCFC2A4, 6.2 + i * 1.08, 0.035, 0);
for (let z = -26; z <= 26; z += 0.62) world.box(0.14, 1.75 + (Math.abs(Math.round(z / 0.62)) % 2) * 0.08, 0.5, 0xC99A63, 13.6, 0.9, z);   // fence
world.box(0.12, 0.12, 52, 0xA97C4A, 13.5, 0.55, 0); world.box(0.12, 0.12, 52, 0xA97C4A, 13.5, 1.45, 0);
// the screen on its stand
world.box(0.5, SY1 - SY0 + 0.7, 2 * SZ + 0.7, 0x2A2E38, SX + 0.3, SYC, 0); world.box(0.3, SY1 - SY0 + 0.25, 2 * SZ + 0.25, 0x1A2240, SX + 0.17, SYC, 0);
for (const zz of [-SZ + 0.8, SZ - 0.8]) { world.box(0.5, SY0 + 0.4, 0.5, 0x3A3F4A, SX + 0.4, (SY0 + 0.4) / 2, zz); world.box(2.6, 0.3, 1.2, 0x3A3F4A, SX + 0.4, 0.15, zz); }
// two speaker stacks either side of the screen
for (const sd of [-1, 1]) {
  const z = sd * 7.4, x = 11.8;
  world.box(1.3, 1.5, 1.7, 0x23262E, x, 0.75, z); world.box(1.2, 1.25, 1.5, 0x23262E, x, 2.12, z);
  world.cyl(0.55, 0.55, 0.06, 14, 0x3A3F4A, x - 0.66, 0.78, z, 0, 0, Math.PI / 2); world.cyl(0.42, 0.42, 0.06, 14, 0x3A3F4A, x - 0.61, 2.12, z, 0, 0, Math.PI / 2);
}
// DJ table with a laptop
world.box(1.0, 0.9, 2.6, 0xF2EEE2, 10.6, 0.45, 0); world.box(1.1, 0.08, 2.8, 0xD9C9A8, 10.6, 0.93, 0); world.box(0.5, 0.04, 0.7, 0x3A3F4A, 10.6, 0.99, -0.6); world.box(0.04, 0.42, 0.7, 0x3A3F4A, 10.83, 1.2, -0.6, 0, 0, 0.25);
// trees and hedges round the garden
const trees = []; for (const [x, z, h] of [[15.5, -12.5, 7.5], [15.8, 12.6, 8.2], [8.0, -16.0, 6.2], [7.0, 16.5, 6.8], [-4, -17.0, 7.0], [-6, 16.0, 6.0], [20.5, -9.5, 9.5], [20.8, 10.0, 9.0], [24, 0, 10.5]]) { const m = bushTree(h, R); m.position.set(x, 0, z); scene.add(m); trees.push([x, z, h]); }
for (let k = -11; k <= 11; k++) world.ball(0.9 + R() * 0.25, 1, k % 2 ? 0x3F8F57 : 0x4C9A62, 12.7, 0.55, k * 2.2, 1.1, 0.75, 1.1);     // hedge in front of the fence
// string lights: four poles, bulbs hanging between them
const POLES = [[-1.5, -7.6], [12.4, -9.6], [12.4, 9.6], [-1.5, 7.6]];
for (const [x, z] of POLES) world.cyl(0.08, 0.1, 4.6, 6, 0x6A5848, x, 2.3, z);
scene.add(world.mesh());
const bulbs = []; { const pairs = [[0, 1], [1, 2], [2, 3], [0, 2], [1, 3]];
  for (const [a, b] of pairs) { const [x0, z0] = POLES[a], [x1, z1] = POLES[b]; for (let k = 1; k < 12; k++) { const u = k / 12; bulbs.push([lerp(x0, x1, u), 4.5 - Math.sin(Math.PI * u) * 1.1, lerp(z0, z1, u)]); } } }
const bulbG = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.11, 0), new THREE.MeshBasicMaterial({ color: 0xFFE6A8, toneMapped: false }), bulbs.length);
bulbs.forEach((p, i) => bulbG.setMatrixAt(i, new THREE.Matrix4().makeTranslation(p[0], p[1], p[2]))); scene.add(bulbG);
const glowTx = radial('rgba(255,214,140,0.9)', 'rgba(255,214,140,0)');
const bulbGlow = bulbs.map(p => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTx, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); sp.position.set(p[0], p[1], p[2]); sp.scale.setScalar(1.3); scene.add(sp); return sp; });
const wireM = new THREE.LineBasicMaterial({ color: 0x3A3330 }); { const pts = []; for (let i = 0; i < bulbs.length; i++) if (i % 11 !== 10) pts.push(new THREE.Vector3(...bulbs[i]), new THREE.Vector3(...bulbs[i + 1])); scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), wireM)); }
const screenGlow = new THREE.PointLight(0x9FC8FF, 0, 40, 1.2); screenGlow.position.set(SX - 6, SYC, 0); scene.add(screenGlow);

// ───────────────────────── singers (colours) and the shuffles (all made with seeded random numbers: real draws, not hand-placed)
const SING = [0xE8507A, 0xF08A3C, 0xF2C230, 0x9BCB3C, 0x2FB5A8, 0x4FA3E0, 0x3B5FC8, 0x7A4FB0, 0xC04FB0, 0x9A6A44].map(h => new THREE.Color(h));
const PINK = 0;
function shuffle(arr, rr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const SONGS = []; for (let s = 0; s < 10; s++) for (let k = 0; k < 5; k++) SONGS.push(s);     // 50 songs: 10 singers, 5 each
const repeats = order => { const r = []; for (let i = 0; i < order.length - 1; i++) if (SONGS[order[i]] === SONGS[order[i + 1]]) r.push(i); return r; };
// the wall: a fair shuffle with exactly four back-to-back pairs (the expected number) spread over the wall
let FAIR = null, fairSeed = 0;
for (let sd = 1; sd < 5000 && !FAIR; sd++) { const o = shuffle([...Array(50).keys()], rng(sd)), rp = repeats(o); if (rp.length === 4 && rp.every((x, i) => i === 0 || x - rp[i - 1] >= 6) && rp[0] >= 3 && rp[3] <= 45 && rp.every(x => x % 5 !== 4)) { FAIR = o; fairSeed = sd; } }
const FAIR_REP = repeats(FAIR);
// one hundred more fair shuffles for the counter: the first seed whose hundred shuffles give 98 with a repeat (the exact chance is 98.45%, odds.py)
let HUND = null, hundSeed = 0;
for (let sd = 1; sd < 3000 && !HUND; sd++) { const rr = rng(1000 + sd), hs = []; for (let k = 0; k < 100; k++) { const o = shuffle([...Array(50).keys()], rr); hs.push({ o, rep: repeats(o).length > 0 }); } if (hs.filter(h => h.rep).length === 98 && hs[99].rep) { HUND = hs; hundSeed = 1000 + sd; } }
// less random (Spotify, 2014): every singer spread out; built as rounds of all ten singers, each round in a new order with no repeat at the joins
const SPREAD = []; { const rr = rng(4242), used = SONGS.map(() => false); let prev = -1;
  for (let r = 0; r < 5; r++) { let ord; do { ord = shuffle([...Array(10).keys()], rr); } while (ord[0] === prev); for (const s of ord) { const i = SONGS.findIndex((x, k) => x === s && !used[k]); used[i] = true; SPREAD.push(i); } prev = ord[9]; } }
// the hook playlist: six rows, the first two by the same singer (pink)
const LIST = [PINK, PINK, 4, 2, 6, 1];
// the coin chart: 32 fair flips (heads = a green candle up, tails = a red one down); the first seed whose run trends up and holds a run of five or six heads in the middle
const CN = 32; let FLIPS = null, coinSeed = 0, RUN0 = 0;
for (let sd = 1; sd < 20000 && !FLIPS; sd++) { const rr = rng(7000 + sd), f = []; for (let k = 0; k < CN; k++) f.push(rr() < 0.5 ? 1 : 0);
  let best = 0, bs = 0, cur = 0, tl = 0, tmax = 0; for (let k = 0; k < CN; k++) { if (f[k]) { cur++; tl = 0; if (cur > best) { best = cur; bs = k - cur + 1; } } else { cur = 0; tl++; tmax = Math.max(tmax, tl); } }
  const sum = f.reduce((a, b) => a + (b ? 1 : -1), 0), firstHalf = f.slice(0, 14).reduce((a, b) => a + (b ? 1 : -1), 0);
  if (best === 5 && bs >= 15 && bs <= 21 && sum >= 6 && tmax <= 3 && firstHalf >= -1 && firstHalf <= 3) { FLIPS = f; coinSeed = 7000 + sd; RUN0 = bs; } }
const RUNLEN = (() => { let n = 0; while (FLIPS[RUN0 + n]) n++; return n; })();
const VAL = [0]; FLIPS.forEach(f => VAL.push(VAL[VAL.length - 1] + (f ? 1 : -1)));
const VMIN = Math.min(...VAL), VMAX = Math.max(...VAL), STEP = Math.min(0.5, 6.6 / (VMAX - VMIN + 1));
const vy = v => SY0 + 1.3 + (v - VMIN) * STEP;
// ten more runs of 100 flips for "eight times in ten": the first seed whose ten runs give exactly 8 with five heads in a row (the exact chance is 81%, odds.py)
let TENRUNS = null, tenSeed = 0;
for (let sd = 1; sd < 5000 && !TENRUNS; sd++) { const rr = rng(9000 + sd), runs = []; for (let r = 0; r < 10; r++) { const f = []; for (let k = 0; k < 100; k++) f.push(rr() < 0.5 ? 1 : 0); let cur = 0, at = -1; for (let k = 0; k < 100; k++) { cur = f[k] ? cur + 1 : 0; if (cur === 5 && at < 0) at = k - 4; } runs.push({ f, at }); } if (runs.filter(r => r.at >= 0).length === 8 && runs[0].at >= 0 && runs[1].at >= 0) { TENRUNS = runs; tenSeed = 9000 + sd; } }
window.SEEDS = { fairSeed, hundSeed, coinSeed, tenSeed, RUN0, RUNLEN, FAIR_REP };

// ───────────────────────── the screen's pieces: 50 tiles (a song each, its singer's colour, a white record on it), 6 title bars, 32 candles, the coin
const TILE_W = 1.72, TILE_H = 0.72;                                    // a tile in the wall (5 x 10); list tiles are bigger
const tileM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), 50); tileM.frustumCulled = false; scene.add(tileM);
const discM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 20).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true, opacity: 0.85 }), 50); discM.frustumCulled = false; scene.add(discM);
const holeM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 12).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x141826, toneMapped: false }), 50); holeM.frustumCulled = false; scene.add(holeM);
const barM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 1, 1), new THREE.MeshBasicMaterial({ color: 0x4A5478, toneMapped: false }), 24); barM.frustumCulled = false; scene.add(barM);
const ringM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), 12); ringM.frustumCulled = false; ringM.renderOrder = -1; scene.add(ringM);   // amber frames behind tiles (now playing, clumps)
const bodyM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), CN); bodyM.frustumCulled = false; scene.add(bodyM);
const wickM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), CN); wickM.frustumCulled = false; scene.add(wickM);
const nowFrame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1, 1), new THREE.MeshBasicMaterial({ color: 0xFFFFFF, toneMapped: false })); scene.add(nowFrame);
const coinG = new THREE.Group(); { const b = new GB(); b.cyl(1.0, 1.0, 0.2, 24, 0xF2B533, 0, 0, 0); b.cyl(0.78, 0.78, 0.24, 24, 0xFFD25A, 0, 0, 0); b.cyl(0.3, 0.3, 0.26, 12, 0xE09A20, 0, 0, 0); const m = new THREE.Mesh(b.geo(), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x8A5A00, emissiveIntensity: 0.5 })); m.rotation.z = Math.PI / 2; coinG.add(m); scene.add(coinG); }
const coinGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); scene.add(coinGlow);
const NOWC = new THREE.Color(0x3A4A7A), GREEN = new THREE.Color(0x2FD27F), RED = new THREE.Color(0xFF5A4E), AMB = new THREE.Color(0xF7A600);
const _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _c = new THREE.Color(), _e = new THREE.Euler();
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
// slots: list rows (6, big), wall cells (50, reading order: left to right, top to bottom), candles (32 across)
const listPos = k => ({ y: SY1 - 1.0 - k * 1.46, z: -SZ + 1.4, h: 1.2, w: 1.2 });
const wallPos = k => ({ y: SY1 - 0.62 - Math.floor(k / 5) * 0.9, z: -SZ + 1.08 + (k % 5) * 2.16, h: TILE_H, w: TILE_W });
const candleZ = k => -SZ + 0.75 + k * (2 * SZ - 1.5) / (CN - 1);
const splitListPos = k => ({ y: SY1 - 1.9 - k * 2.0, z: -SZ + 1.7, h: 1.7, w: 1.7 });
const tileStart = i => { const r = rng(300 + i); return { y: SY0 + 1 + r() * 10, z: (r() - 0.5) * 9, d: r() * 0.5 }; };

// ───────────────────────── the party: seven dancers and you
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
const DANCERS = [[5.6, -3.6, 0.6], [5.3, 3.1, -0.4], [7.6, 0.9, 2.6], [3.4, 2.8, 1.2], [8.2, -2.4, -2.2], [6.2, 4.4, 2.0], [2.0, 3.4, -1.0], [9.0, 3.4, 0.2]].map(([x, z, ry], i) => {
  const rr = rng(50 + i), m = person({ robe: TOPS[(i * 3 + 1) % TOPS.length], skin: SKIN[(i * 2 + 1) % SKIN.length], short: HAIR[i % HAIR.length], s: 0.95 + rr() * 0.1 });
  scene.add(m); return { m, x, z, ry, ph: rr() * 6.28, amp: 0.7 + rr() * 0.6 };
});
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const youM = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5, phone: true }); youM.material = YOU_MAT; scene.add(youM);
const YOU = [3.0, -0.7];
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false })); youRing.position.set(YOU[0], 0.08, YOU[1]); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 15, 1.3); youLight.position.set(YOU[0] - 0.4, 3.4, YOU[1]); scene.add(youLight);
const phoneGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(140,210,255,0.9)', 'rgba(140,210,255,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); scene.add(phoneGlow);
const BEAT = 60 / 104;
const dancing = t => 1 - win(t, T.beat2 + 0.15, T.why + 0.2, 0.25, 0.5) * 0.92 - win(t, T.rehook, T.b11 - 0.2, 0.4, 0.6) * 0.7;   // they stop when the same singer comes on, and again while the coin draws

// ───────────────────────── camera path (spherical keys around a target; `dn` = how many degrees under the middle of the frame the target sits)
const CAM = [
  { t: 0, tg: [9.2, 4.4, -1.4], d: 33, az: -73, el: 10, dn: 1.0 },                                     // frame 0: the whole party, the screen behind, tiles flying (shuffle)
  { t: 1.25, tg: [10.2, 5.0, -1.6], d: 30, az: -75, el: 9, dn: 1.2, mv: 1 },
  { t: T.beat2 + 0.12, tg: [SX, SY1 - 2.6, -2.4], d: 19, az: -84, el: 4, dn: 2, mv: 3 },                // beat 2: the same singer again, close on the list
  { t: T.twice + 0.5, tg: [SX, SY1 - 2.7, -2.3], d: 18.3, az: -85, el: 4, dn: 2 },
  { t: T.turn + 0.35, tg: [SX - 4, SYC, 0], d: 33, az: -90, el: 6, dn: 2, mv: 3 },                     // the turn: the list becomes a chart over the party
  { t: T.trade + 0.3, tg: [SX - 4, SYC + 0.1, 0], d: 32, az: -91, el: 6, dn: 2 },
  { t: T.why + 0.45, tg: [SX, SYC + 0.2, 0], d: 32.5, az: -90, el: 3, dn: 1.5, mv: 3 },                 // here's why: the wall of fifty songs
  { t: T.real, tg: [SX, SYC + 0.2, 0], d: 31.5, az: -91, el: 3, dn: 1.5 },
  { t: T.clumps + 0.3, tg: [SX, SYC, 0.1], d: 30.5, az: -89, el: 3, dn: 1.2, mv: 1 },
  { t: T.b5 + 0.3, tg: [SX, SYC, 0.1], d: 30, az: -90, el: 3, dn: 1.2 },
  { t: T.n98 + 0.2, tg: [SX - 8, SYC - 2, 0], d: 34, az: -84, el: 8, dn: 2.5, mv: 3 },                  // 98 in 100: pull back over the dancers
  { t: T.b6 - 0.05, tg: [SX - 9, SYC - 2.6, -0.4], d: 30, az: -80, el: 9, dn: 3 },
  { t: T.complained + 0.3, tg: [8.6, 4.2, 0.4], d: 19.5, az: -63, el: 11, dn: 2, mv: 3 },                // people complained: down among the dancers
  { t: T.spotify - 0.2, tg: [8.9, 4.4, 0.3], d: 19, az: -66, el: 11, dn: 2 },
  { t: T.spotify + 1.1, tg: [SX, SYC + 0.2, 0], d: 32, az: -90, el: 3, dn: 1.5, mv: 1 },              // less random: the wall sorts itself out
  { t: T.b7 + 0.1, tg: [SX, SYC + 0.2, 0], d: 31, az: -91, el: 3, dn: 1.5 },
  { t: T.coin + 0.35, tg: [SX - 1, SYC + 0.4, -0.6], d: 33, az: -94, el: 4, dn: 1.8, mv: 3 },           // a coin draws a price chart
  { t: T.trends, tg: [SX - 1, SYC + 0.4, -0.4], d: 32, az: -92, el: 4, dn: 1.8 },
  { t: T.breaks + 0.2, tg: [SX - 1, SYC + 0.5, 0.2], d: 30.5, az: -88, el: 4, dn: 1.8, mv: 1 },
  { t: T.rehook - 0.05, tg: [SX - 1, SYC + 0.5, 0.2], d: 30, az: -87, el: 4, dn: 1.8 },
  { t: T.green + 0.25, tg: () => runCenter(-0.4), d: 11, az: -96, el: 3, dn: 1.5, mv: 3 },              // rehook: five green candles, close
  { t: T.proof + 0.2, tg: () => runCenter(-0.4), d: 10, az: -94, el: 3, dn: 1.5 },
  { t: T.isnt + 0.45, tg: [SX - 9, SYC - 1, 0.4], d: 34, az: -84, el: 9, dn: 2.5, mv: 3 },              // eight in ten: pull back over the garden
  { t: T.ten + 0.3, tg: [SX - 9, SYC - 1.2, 0.4], d: 32.5, az: -82, el: 9, dn: 2.5 },
  { t: T.b11 + 0.5, tg: [11.0, 5.0, -0.2], d: 31, az: -75, el: 9, dn: 2.2, mv: 3 },                     // on shuffle / on a chart: you in front, the screen split behind
  { t: T.trend11 + 0.2, tg: [11.2, 5.1, 0.0], d: 30, az: -77, el: 9, dn: 2.2 },
  { t: T.b12 + 0.5, tg: [9.0, 4.4, -0.6], d: 29, az: -66, el: 11, dn: 2.6, mv: 1 },                     // dusk, the last line
  { t: DUR + 0.4, tg: [8.6, 4.2, -0.8], d: 27, az: -62, el: 11, dn: 2.6 },
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
function runCenter(dz = 0) { const k = RUN0 + RUNLEN / 2 - 0.5, v = (VAL[RUN0] + VAL[RUN0 + RUNLEN]) / 2; return [SX, vy(v), lerp(candleZ(Math.floor(k)), candleZ(Math.ceil(k)), k % 1) + dz]; }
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
document.head.insertAdjacentHTML('beforeend', `<style>
.bub{font:800 30px/1 'Figtree',sans-serif;color:#12131C;background:#FFFDF5;padding:14px 20px 13px;border-radius:22px;box-shadow:0 8px 22px rgba(5,7,20,.4);}
.bub:after{content:'';position:absolute;left:50%;bottom:-14px;margin-left:-10px;border:10px solid transparent;border-top:12px solid #FFFDF5;border-bottom:0;}
.stamp{font:900 64px/1 'Fraunces',serif;letter-spacing:.02em;color:#FF5A4E;border:6px solid #FF5A4E;border-radius:18px;padding:12px 26px 10px;background:rgba(8,10,26,.55);text-transform:uppercase;}
.stamp.am{color:#FFC84A;border-color:#FFC84A;}
.stamp.gr{color:#3BE08E;border-color:#3BE08E;}
.dots{width:900px;box-sizing:border-box;padding:28px 0 24px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.dots .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#FFD27A;}
.dots .g{margin:22px auto 0;width:560px;line-height:0;}
.dots .g i{display:inline-block;width:42px;height:42px;margin:7px;border-radius:50%;background:rgba(255,255,255,.08);border:2.5px solid rgba(255,255,255,.2);box-sizing:border-box;}
.dots .g i.a{background:#F7A600;border-color:#F7A600;}
.dots .g i.n{background:transparent;border:3px dashed rgba(255,255,255,.75);}
.dots .f{margin-top:20px;font:600 34px/1 'Figtree',sans-serif;color:#fff;}
.dots .f b{font:800 76px/1 'JBM',monospace;letter-spacing:-3px;color:#FFC84A;vertical-align:-14px;margin:0 10px;}
.dots .src{margin-top:16px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);}
.runs{width:900px;box-sizing:border-box;padding:26px 0 22px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.runs .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#FFD27A;}
.runs .rw{display:flex;align-items:center;justify-content:center;gap:16px;margin-top:9px;}
.runs .rw:first-of-type{margin-top:18px;}
.runs .rw .k{width:64px;text-align:right;font:700 20px/1 'Inter',sans-serif;color:rgba(255,255,255,.55);}
.runs .rw svg{display:block;overflow:visible;}
.runs .rw .m{width:44px;height:44px;border-radius:50%;box-sizing:border-box;border:3px solid rgba(255,255,255,.25);}
.runs .rw .m.y{background:#3BE08E;border-color:#3BE08E;}
.runs .f{margin-top:16px;font:600 34px/1 'Figtree',sans-serif;color:#fff;}
.runs .f b{font:800 76px/1 'JBM',monospace;letter-spacing:-3px;color:#FFC84A;vertical-align:-14px;margin:0 10px;}
.runs .src{margin-top:12px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);}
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
const youTag = mk('tag am', 'you'), nowTag = mk('tag', '▶ now playing'), againTag = mk('tag am', 'same singer · <b>again</b>');
const chipA = mk('chip am', 'same mistake · when you trade'), chip = mk('chip', '');
const notBroken = mk('stamp gr', 'not broken'), lessStamp = mk('stamp am', 'less random');
const clumpTags = FAIR_REP.map(() => mk('tag am', 'clump'));
const bub1 = mk('bub', 'not random!'), bub2 = mk('bub', 'is it broken?');
const quote = mk('quote', '<div class="q">“They don’t like<br><em>perfect randomness</em>.”</div><div class="s">Spotify engineers, 2014</div>');
const dotsEl = mk('dots', `<div class="t">100 fair shuffles · 50 songs · 10 singers</div><div class="g">${'<i></i>'.repeat(100)}</div><div class="f">a repeat in<b>98</b>of 100</div><div class="src">exact odds: 98.45% · grey ring = no repeat</div>`);
const dotI = [...dotsEl.querySelectorAll('.g i')], dotF = dotsEl.querySelector('.f'), dotSrc = dotsEl.querySelector('.src');
const coinTag = mk('tag', 'heads <b>▲</b> · tails <b>▼</b>'), trendTag = mk('tag gr', 'trend ↗'), breakTag = mk('tag gr', 'breakout!'), realChip = mk('chip am', 'drawn by a coin');
const rehookChip = mk('chip am', 'five green in a row'), runRing = mk('tag gr', 'proof?');
// eight runs of 100 flips in ten hold five heads in a row: each row a tiny chart, its run of five marked
const RW = 560, RH = 34;
const runsEl = mk('runs', `<div class="t">10 runs of 100 coin flips</div>` + TENRUNS.map((r, i) => {
  let v = 0, mn = 0, mx = 0; const vs = [0]; r.f.forEach(f => { v += f ? 1 : -1; vs.push(v); mn = Math.min(mn, v); mx = Math.max(mx, v); });
  const X = k => (k * RW / 100).toFixed(1), Y = val => (RH - (val - mn) / Math.max(1, mx - mn) * RH).toFixed(1);
  const pts = vs.map((val, k) => X(k) + ',' + Y(val)).join(' ');
  const hl = r.at >= 0 ? vs.slice(r.at, r.at + 6).map((val, k) => X(r.at + k) + ',' + Y(val)).join(' ') : '';
  return `<div class="rw"><span class="k">${i + 1}</span><svg width="${RW}" height="${RH}"><polyline points="${pts}" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="3" stroke-linejoin="round"/>${hl ? `<polyline class="h" points="${hl}" fill="none" stroke="#3BE08E" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" style="opacity:0"/>` : ''}</svg><span class="m"></span></div>`;
}).join('') + `<div class="f">five heads in a row:<b>8</b>in 10</div><div class="src">exact odds for 100 fair flips: 81%</div>`);
const runRows = [...runsEl.querySelectorAll('.rw')], runF = runsEl.querySelector('.f'), runSrc = runsEl.querySelector('.src');
const brokenTag = mk('stamp', 'broken?'), trendStamp = mk('stamp gr', 'trend?');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Shuffle: 50 songs, 10 singers, 5 each; a fair shuffle puts one singer back to back 98.45% of the time (exact).\nCoin: 100 fair flips hold 5 heads in a row 81% of the time (exact). Charts drawn by simulated coin flips.\nSpotify Engineering, “How to shuffle songs?”, 28 Feb 2014. An illustration of chance, not financial advice.';
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

// which tile shows at the top of the hook list; the now-playing frame jumps from row 0 to row 1 (the same singer) at beat 2
const nowRow = t => (t < T.beat2 ? 0 : 1);
function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.6 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.9, 0.01, 0.3), 1);
  // you
  putW(youTag, proj(YOU[0], 2.2, YOU[1]), Math.max(win(t, -1, T.beat2 - 0.3, 0.01, 0.15), win(t, T.complained, T.spotify + 0.5, 0.2, 0.2)), 1);
  // the hook list: now playing, and the same singer again
  { const r = listPos(nowRow(t)), p = proj(SX - 0.3, r.y + 0.95, r.z + 2.6); putW(nowTag, p, win(t, 0.55, T.turn, 0.2, 0.2), pop(t, 0.55)); }
  { const r = listPos(1), p = proj(SX - 0.3, r.y, r.z + 3.9); putW(againTag, p, win(t, T.beat2 + 0.1, T.turn + 0.1, 0.12, 0.2), pop(t, T.beat2 + 0.1) * (1 + 0.06 * win(t, T.twice, T.twice + 0.3, 0.08, 0.2))); }
  put(chipA, W / 2, 472, win(t, T.mistake - 0.05, T.why - 0.05, 0.18, 0.2), pop(t, T.mistake - 0.05));
  // here's why: not broken; the clumps light up one by one
  put(notBroken, W / 2, 1470, win(t, T.broken + 0.05, T.real + 0.6, 0.12, 0.2), pop(t, T.broken + 0.05) * 1.0, '-50%', '-50%');
  notBroken.style.rotate = '-6deg';
  FAIR_REP.forEach((k, j) => { const t0 = T.clumps - 0.25 + j * 0.22, a = wallPos(k), b = wallPos(k + 1), p = proj(SX - 0.3, (a.y + b.y) / 2 + 0.72, (a.z + b.z) / 2); putW(clumpTags[j], p, win(t, t0, T.b5 + 0.25, 0.12, 0.2), pop(t, t0) * 0.95, 560, 1500); });
  // 98 in 100
  { const o = win(t, T.hundred - 0.05, T.b6 - 0.1, 0.22, 0.25), n = Math.floor(c01((t - T.hundred) / (T.n98 + 0.2 - T.hundred)) * 100.001);
    dotI.forEach((e, i) => setCls(e, i >= n ? '' : HUND[i].rep ? 'a' : 'n')); dotF.style.opacity = seg(t, T.n98 + 0.05, T.n98 + 0.3).toFixed(2); dotSrc.style.opacity = seg(t, T.repeat, T.repeat + 0.3).toFixed(2);
    put(dotsEl, W / 2, 1090, o, pop(t, T.hundred - 0.05)); }
  // people complained; Spotify made it less random
  { const d = DANCERS[6], e = DANCERS[4]; putW(bub1, proj(d.x, 2.75, d.z), win(t, T.complained - 0.05, T.spotify - 0.15, 0.15, 0.2), pop(t, T.complained - 0.05), 600, 1480); putW(bub2, proj(e.x, 2.75, e.z), win(t, T.complained + 0.3, T.spotify - 0.1, 0.15, 0.2), pop(t, T.complained + 0.3), 600, 1480); }
  put(quote, W / 2, 1430, win(t, T.spotify + 0.15, T.b7 + 0.2, 0.2, 0.25), pop(t, T.spotify + 0.15));
  put(lessStamp, W / 2, 640, win(t, T.less + 0.05, T.b7 + 0.1, 0.12, 0.2), pop(t, T.less + 0.05)); lessStamp.style.rotate = '-5deg';
  // a coin draws a price chart
  { const p = proj(COIN[0], COIN[1] + 1.55, COIN[2]); putW(coinTag, p, win(t, T.coin + 0.15, T.rehook - 0.2, 0.2, 0.2), pop(t, T.coin + 0.15), 560, 1500); }
  { const k = Math.max(3, RUN0 - 6), p = proj(SX - 0.3, vy(Math.max(...VAL.slice(k, k + 4))) + 1.2, candleZ(k + 1)); putW(trendTag, p, win(t, T.trends, T.rehook - 0.1, 0.15, 0.2), pop(t, T.trends), 560, 1500); }
  { const k = RUN0 + RUNLEN - 1, p = proj(SX - 0.3, vy(VAL[k + 1]) + 1.05, candleZ(k)); putW(breakTag, p, win(t, T.breaks + 0.15, T.rehook - 0.1, 0.15, 0.2), pop(t, T.breaks + 0.15), 560, 1500); }
  put(realChip, W / 2, 472, win(t, T.looks - 0.05, T.rehook - 0.1, 0.18, 0.2), pop(t, T.looks - 0.05));
  put(rehookChip, W / 2, 472, win(t, T.five, T.b10 - 0.1, 0.18, 0.2), pop(t, T.five));
  { const c = runCenter(0), p = proj(c[0] - 0.3, c[1] + RUNLEN * STEP * 0.5 + 1.0, c[2]); putW(runRing, p, win(t, T.proof - 0.05, T.b10 + 0.1, 0.12, 0.2), pop(t, T.proof - 0.05) * 1.1, 600, 1500); }
  // eight in ten
  { const o = win(t, T.hund10 - 0.1, T.b11 - 0.05, 0.22, 0.25);
    runRows.forEach((rw, i) => { const t0 = T.hund10 + 0.1 + i * 0.12, on = t >= t0, r = TENRUNS[i]; rw.style.opacity = on ? 1 : 0.15; const h = rw.querySelector('.h'); if (h) h.style.opacity = t >= t0 + 0.25 ? 1 : 0; setCls(rw.querySelector('.m'), 'm' + (r.at >= 0 && t >= t0 + 0.25 ? ' y' : '')); });
    runF.style.opacity = seg(t, T.eight, T.eight + 0.25).toFixed(2); runSrc.style.opacity = seg(t, T.ten, T.ten + 0.3).toFixed(2);
    put(runsEl, W / 2, 1020, o, pop(t, T.hund10 - 0.1)); }
  // the hit: the same clump, two names
  { const a = splitListPos(0), b = splitListPos(1), p = proj(SX - 0.3, (a.y + b.y) / 2, a.z + 1.6); putW(brokenTag, p, win(t, T.broken11 - 0.05, T.b12 + 0.2, 0.12, 0.25), pop(t, T.broken11 - 0.05) * 0.8, 560, 1500); brokenTag.style.rotate = '-7deg'; }
  { const c = splitRunCenter(), p = proj(SX - 0.3, splitVy(VAL[RUN0]) - 0.9, c[2] + 0.6); putW(trendStamp, p, win(t, T.trend11 - 0.05, T.b12 + 0.2, 0.12, 0.25), pop(t, T.trend11 - 0.05) * 0.8, 560, 1500); trendStamp.style.rotate = '6deg'; }
  // the last card
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 960, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── the screen, frame by frame
const COIN = [SX - 2.5, SY1 - 1.4, -SZ + 2.5];
const RESH = [];          // the wall's quick reshuffles while the counter runs: show the shuffle the counter has reached
// split layout (the hit): the hook's list on the left, the green run on the right, both the same clump
const SPLIT_C0 = RUN0 - 2, SPLIT_N = RUNLEN + 4;
const splitCandleZ = j => -0.4 + j * (SZ - 1.0) / (SPLIT_N - 1);
function splitRunCenter() { const v = (VAL[RUN0] + VAL[RUN0 + RUNLEN]) / 2; return [SX, splitVy(v), splitCandleZ(2 + RUNLEN / 2 - 0.5)]; }
const SV0 = VAL[SPLIT_C0], SV1 = Math.max(...VAL.slice(SPLIT_C0, SPLIT_C0 + SPLIT_N + 1));
const splitVy = v => SY0 + 1.6 + (v - Math.min(...VAL.slice(SPLIT_C0, SPLIT_C0 + SPLIT_N + 1))) * 0.8;
function setTile(i, y, z, w, h, col, sc, rotX = 0) {
  if (sc <= 0.001) { tileM.setMatrixAt(i, ZERO); discM.setMatrixAt(i, ZERO); holeM.setMatrixAt(i, ZERO); return; }
  _q.setFromEuler(_e.set(rotX, 0, 0)); _p.set(SX - 0.12, y, z); _s.set(1, h * sc, w * sc); tileM.setMatrixAt(i, _m4.compose(_p, _q, _s)); tileM.setColorAt(i, col);
  const dr = Math.min(w, h) * 0.62 * sc; _p.set(SX - 0.22, y, z); _s.set(1, dr, dr); discM.setMatrixAt(i, _m4.compose(_p, _q, _s));
  _p.set(SX - 0.25, y, z); _s.set(1, dr * 0.28, dr * 0.28); holeM.setMatrixAt(i, _m4.compose(_p, _q, _s));
}
function setCandle(k, z, v0, v1, col, sc, wz = 0.2, yf = vy) {
  if (sc <= 0.001) { bodyM.setMatrixAt(k, ZERO); wickM.setMatrixAt(k, ZERO); return; }
  const y0 = yf(v0), y1 = yf(v1), mid = (y0 + y1) / 2, hh = Math.max(0.16, Math.abs(y1 - y0) * 0.92);
  _q.identity(); _p.set(SX - 0.2, mid, z); _s.set(1, hh * sc, wz * sc); bodyM.setMatrixAt(k, _m4.compose(_p, _q, _s)); bodyM.setColorAt(k, col);
  _p.set(SX - 0.17, mid, z); _s.set(1, (hh + Math.max(0.3, hh * 0.3)) * sc, 0.05 * sc / 0.2 * wz * 0.6 + 0.04); wickM.setMatrixAt(k, _m4.compose(_p, _q, _s)); wickM.setColorAt(k, col);
}
function setRing(j, y, z, w, h, sc, col = AMB, dx = 0) { if (sc <= 0.001) { ringM.setMatrixAt(j, ZERO); return; } _q.identity(); _p.set(SX - 0.07 + dx, y, z); _s.set(1, h * sc, w * sc); ringM.setMatrixAt(j, _m4.compose(_p, _q, _s)); ringM.setColorAt(j, col); }
function setBar(j, y, z, w, h, sc) { if (sc <= 0.001) { barM.setMatrixAt(j, ZERO); return; } _q.identity(); _p.set(SX - 0.1, y, z); _s.set(1, h * sc, w * sc); barM.setMatrixAt(j, _m4.compose(_p, _q, _s)); }
const coinShown = t => win(t, T.b7 + 0.1, T.rehook - 0.15, 0.35, 0.35);
const drawT = k => T.coin + 0.15 + k * (T.looks - 0.25 - T.coin - 0.15) / (CN - 1);          // the coin lands candle k
const turnT = k => T.turn + 0.25 + k * 0.035;                                               // at the turn the chart pops in quickly
function updateScreen(t) {
  // ── tiles
  const listOn = t < T.turn + 0.45 ? 1 : 0, listOut = seg(t, T.turn + 0.05, T.turn + 0.4);
  const wallIn = k => seg(t, T.why + 0.05 + (k % 5) * 0.03 + Math.floor(k / 5) * 0.045, T.why + 0.4 + (k % 5) * 0.03 + Math.floor(k / 5) * 0.045);
  const wallOut = k => seg(t, T.b7 + 0.05 + (49 - k) * 0.008, T.b7 + 0.35 + (49 - k) * 0.008);
  const endIn = seg(t, T.b12 + 0.3, T.b12 + 0.8);
  // the reshuffles during "a hundred fair shuffles": the wall shows the shuffle the counter has reached
  const nh = Math.floor(c01((t - T.hundred) / (T.n98 + 0.2 - T.hundred)) * 100.001);
  const reshOrder = (t >= T.hundred && t < T.repeat + 0.35) ? HUND[Math.max(0, Math.min(99, nh - 1))].o : null;
  const sortU = eio(seg(t, T.spotify + 0.35, T.spotify + 1.15));                                 // the wall sorting itself out (less random)
  const fairSlot = [], spreadSlot = []; FAIR.forEach((song, k) => fairSlot[song] = k); SPREAD.forEach((song, k) => spreadSlot[song] = k);
  for (let i = 0; i < 50; i++) {
    let y = 0, z = 0, w = 1, h = 1, sc = 0, col = SING[SONGS[i]], rx = 0;
    if (i < 6 && (listOn || t < T.turn + 0.45)) {                                            // the hook list (instances 0-5 stand for its rows)
      const r = listPos(i), st = tileStart(i), u = eo(seg(t, -0.75 + st.d, 0.65 + st.d * 0.8));
      y = lerp(st.y, r.y, u); z = lerp(st.z, r.z, u); w = r.w; h = r.h; rx = (1 - u) * 5 * (i % 2 ? 1 : -1); sc = 1 - listOut; col = SING[LIST[i]];
      if (i === nowRow(t)) sc *= 1 + 0.07 * Math.sin(t * 8) * (t > 0.6 ? 1 : 0);
    }
    if (t >= T.why && t < T.b7 + 0.9) {                                                         // the wall of fifty
      const slotFair = fairSlot[i], slotSpread = spreadSlot[i];
      let a = wallPos(slotFair); const b = wallPos(slotSpread);
      if (reshOrder) { const k = reshOrder.indexOf(i); a = wallPos(k); }
      const ui = wallIn(slotFair), uo = wallOut(slotSpread);
      y = lerp(a.y, b.y, sortU) + (1 - eo(ui)) * -6 + uo * -8 * uo; z = lerp(a.z, b.z, sortU); w = a.w; h = a.h; sc = eo(ui) * (1 - uo); col = SING[SONGS[i]];
      if (sortU > 0 && sortU < 1) y += Math.sin(Math.PI * sortU) * 0.6 * ((i % 3) - 1);
      if (reshOrder) sc *= 0.96 + 0.04 * Math.sin(t * 40 + i);
      // clumps pulse
      if (!reshOrder && sortU === 0) { const k = slotFair; if (FAIR_REP.some(x => x === k || x + 1 === k)) sc *= 1 + 0.06 * win(t, T.clumps - 0.3, T.b5 + 0.2, 0.2, 0.2); }
    }
    if (t >= T.b11 - 0.2 && t < T.b12 + 0.5 && i >= 6 && i < 9) {                              // the hit: the hook's list on the left half (pink, pink, teal)
      const j = i - 6, r = splitListPos(j), u = eo(seg(t, T.b11 + 0.05 + j * 0.08, T.b11 + 0.45 + j * 0.08)), uo = seg(t, T.b12 + 0.15, T.b12 + 0.45);
      y = r.y; z = r.z - (1 - u) * 3; w = r.w; h = r.h; sc = u * (1 - uo); col = SING[LIST[j]];
    }
    if (t >= T.b12 + 0.2 && i >= 10 && i < 16) {                                               // the end: the hook list again, the same song twice
      const j = i - 10, r = listPos(j), u = eo(seg(t, T.b12 + 0.3 + j * 0.06, T.b12 + 0.75 + j * 0.06));
      y = r.y + (1 - u) * 1.5; z = r.z; w = r.w; h = r.h; sc = u; col = SING[LIST[j]];
      if (j === (t < T.song ? 0 : 1)) sc *= 1 + 0.06 * Math.sin(t * 8);
    }
    setTile(i, y, z, w, h, col, sc, rx);
  }
  tileM.instanceMatrix.needsUpdate = true; if (tileM.instanceColor) tileM.instanceColor.needsUpdate = true; discM.instanceMatrix.needsUpdate = true; holeM.instanceMatrix.needsUpdate = true;
  // title bars beside the list rows (start and end)
  for (let j = 0; j < 12; j++) { const row = j % 6, r = listPos(row), start = j < 6; const u = start ? eo(seg(t, 0.2 + row * 0.07, 0.6 + row * 0.07)) * (1 - listOut) : eo(seg(t, T.b12 + 0.45 + row * 0.06, T.b12 + 0.9 + row * 0.06));
    setBar(j, r.y + 0.2, r.z + 3.6, 5.2, 0.3, u); setBar(j + 12, r.y - 0.25, r.z + 2.4, 2.8, 0.2, u * 0.8); }
  barM.instanceMatrix.needsUpdate = true;
  // amber frames: now playing (list), the same-singer pair, the clumps on the wall, the split pair
  let jr = 0; for (let j = 0; j < 12; j++) setRing(j, 0, 0, 0, 0, 0);
  if (t < T.turn + 0.45) { const r = listPos(nowRow(t)), pa = listPos(0), pb = listPos(1), pair = win(t, T.beat2 + 0.05, T.turn + 0.1, 0.12, 0.2);
    setRing(jr++, r.y, r.z + 2.62, 7.0, 1.42, (1 - listOut) * seg(t, 0.5, 0.8), NOWC, 0.04);
    setRing(jr++, (pa.y + pb.y) / 2, pa.z, 1.52, pa.y - pb.y + 1.52, pair * (1 - listOut)); }
  if (t > T.clumps - 0.4 && t < T.b5 + 0.5 && !reshOrder) FAIR_REP.forEach((k, j) => { const a = wallPos(k), b = wallPos(k + 1), u = win(t, T.clumps - 0.25 + j * 0.22, T.b5 + 0.25, 0.12, 0.2);
    setRing(jr++, (a.y + b.y) / 2, (a.z + b.z) / 2, Math.abs(b.z - a.z) + a.w + 0.3, Math.abs(b.y - a.y) + a.h + 0.3, u); });
  if (t >= T.b11 - 0.2 && t < T.b12 + 0.5) { const a = splitListPos(0), b = splitListPos(1), u = win(t, T.b11 + 0.4, T.b12 + 0.2, 0.15, 0.25);
    setRing(jr++, (a.y + b.y) / 2, a.z, a.w + 0.32, a.y - b.y + a.h + 0.32, u);
    const c = splitRunCenter(), lo = splitVy(VAL[RUN0]), hi = splitVy(VAL[RUN0 + RUNLEN]); setRing(jr++, (lo + hi) / 2, c[2], RUNLEN * (SZ - 1.0) / (SPLIT_N - 1) + 0.5, hi - lo + 1.3, win(t, T.chart11 + 0.1, T.b12 + 0.2, 0.15, 0.25), NOWC, 0.04); }
  if (t >= T.b12 + 0.3) { const pa = listPos(0), pb = listPos(1), u = seg(t, T.song - 0.1, T.song + 0.2); setRing(jr++, (pa.y + pb.y) / 2, pa.z, 1.52, pa.y - pb.y + 1.52, u); }
  ringM.instanceMatrix.needsUpdate = true; if (ringM.instanceColor) ringM.instanceColor.needsUpdate = true;
  // now-playing glow frame (white) for the end list
  nowFrame.visible = false;
  // ── candles: the turn's quick chart, the coin's chart, the green run up close, the split
  const turnOut = seg(t, T.why - 0.05, T.why + 0.25);
  for (let k = 0; k < CN; k++) {
    let sc = 0, z = candleZ(k), col = FLIPS[k] ? GREEN : RED, yf = vy, wz = 0.2;
    if (t >= T.turn && t < T.why + 0.3) sc = back(seg(t, turnT(k), turnT(k) + 0.18)) * (1 - turnOut);
    if (t >= T.coin && t < T.b11 + 0.3) { sc = back(seg(t, drawT(k), drawT(k) + 0.16)) * (1 - seg(t, T.b11 - 0.15, T.b11 + 0.2));
      const inRun = k >= RUN0 && k < RUN0 + RUNLEN; if (inRun && t > T.green) { const u = win(t, T.green + (k - RUN0) * 0.12, T.b10 + 0.1, 0.1, 0.25); col = _c.copy(GREEN).lerp(new THREE.Color(0xB8FFD6), 0.5 * u).clone(); sc *= 1 + 0.12 * u; } else if (t > T.green && t < T.b10 + 0.3) col = _c.copy(col).lerp(new THREE.Color(0x30364A), 0.55 * win(t, T.green, T.b10 + 0.1, 0.3, 0.3)).clone(); }
    if (t >= T.b11 - 0.2 && t < T.b12 + 0.5 && k >= SPLIT_C0 && k < SPLIT_C0 + SPLIT_N) { const j = k - SPLIT_C0, u = eo(seg(t, T.b11 + 0.2 + j * 0.05, T.b11 + 0.55 + j * 0.05)), uo = seg(t, T.b12 + 0.15, T.b12 + 0.45); sc = u * (1 - uo); z = splitCandleZ(j); yf = splitVy; wz = 0.46; }
    setCandle(k, z, VAL[k], VAL[k + 1], col, sc, wz, yf);
  }
  bodyM.instanceMatrix.needsUpdate = true; if (bodyM.instanceColor) bodyM.instanceColor.needsUpdate = true; wickM.instanceMatrix.needsUpdate = true; if (wickM.instanceColor) wickM.instanceColor.needsUpdate = true;
  // ── the coin: spins, and flashes green or red as each candle lands
  { const o = coinShown(t); coinG.visible = o > 0.01; const sc = back(c01(o)) * 1.15; coinG.scale.setScalar(Math.max(0.001, sc)); coinG.position.set(COIN[0], COIN[1] + Math.abs(Math.sin(t * 9)) * 0.35, COIN[2]); coinG.rotation.set(0, 0, t * 21);
    let last = -1; for (let k = 0; k < CN; k++) if (t >= drawT(k)) last = k; const fl = last >= 0 && t < T.looks ? 1 - c01((t - drawT(last)) / 0.09) : 0;
    coinGlow.position.set(COIN[0] - 0.5, COIN[1], COIN[2]); coinGlow.scale.setScalar(3.6); coinGlow.material.opacity = 0.75 * fl * o; if (last >= 0) coinGlow.material.color.copy(FLIPS[last] ? GREEN : RED); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  // the party
  const dn = dancing(t);
  DANCERS.forEach((d, i) => {
    const b = Math.abs(Math.sin(Math.PI * (t + d.ph) / BEAT)), look = 1 - dn;
    const turnTo = Math.atan2(-(0 - d.z), SX - d.x) * 0;         // facing the screen is rotation.y = 0 (the figure faces +x)
    d.m.position.set(d.x + Math.sin(t * 1.3 + d.ph) * 0.12 * dn, b * 0.16 * dn * d.amp, d.z + Math.cos(t * 1.1 + d.ph) * 0.1 * dn);
    d.m.rotation.set(0, lerp(d.ry + Math.sin(t * 2.2 + d.ph) * 0.35, turnTo, look * 0.85), (Math.sin(Math.PI * (t + d.ph) / BEAT) * 0.09 * dn) + (i % 3 === 0 ? -0.22 : i % 3 === 1 ? 0.16 : 0) * win(t, T.beat2 + 0.1, T.why, 0.25, 0.4));
    d.m.scale.setScalar(1 + 0.03 * b * dn);
  });
  { const b = Math.abs(Math.sin(Math.PI * (t + 0.2) / BEAT)); youM.position.set(YOU[0], b * 0.06 * dn, YOU[1]); youM.rotation.set(0, -0.15 + 0.06 * Math.sin(t * 1.7), 0); }
  youRing.scale.setScalar(1.25 + 0.08 * Math.sin(t * 5));
  YOU_MAT.emissiveIntensity = 0.12 + 0.5 * night; youLight.intensity = 26 * night;
  phoneGlow.position.set(YOU[0] + 0.37, 1.43, YOU[1] + 0.2); phoneGlow.scale.setScalar(1.1); phoneGlow.material.opacity = 0.25 + 0.6 * night;
  bulbGlow.forEach((g, i) => g.material.opacity = (0.08 + 0.8 * night) * (0.85 + 0.15 * Math.sin(t * 3 + i)));
  screenGlow.intensity = 6 + 30 * night;
  updateScreen(t);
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
  const boxes = [[SX - 0.3, SX + 0.7, -SZ - 0.5, SZ + 0.5, 0, SY1 + 0.5, 'screen'], [12.0, 13.9, -26, 26, 0, 1.9, 'fence'], [10.0, 11.2, -1.5, 1.5, 0, 1.4, 'table']];
  for (const sd of [-1, 1]) boxes.push([11.1, 12.5, sd * 7.4 - 0.9, sd * 7.4 + 0.9, 0, 2.8, 'speaker']);
  for (const [x, z, h] of trees) boxes.push([x - h * 0.35, x + h * 0.35, z - h * 0.35, z + h * 0.35, 0, h * 1.05, 'tree']);
  for (const d of DANCERS) boxes.push([d.x - 0.5, d.x + 0.5, d.z - 0.5, d.z + 0.5, 0, 2.0, 'dancer']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (c.x > x0 - 0.7 && c.x < x1 + 0.7 && c.z > z0 - 0.7 && c.z < z1 + 0.7 && c.y > y0 - 0.7 && c.y < y1 + 0.7) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
window.setKey = (i, o) => { Object.assign(CAM[i], o); const k = CAM[i]; if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); } };
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', BEAT, draws: [...Array(CN).keys()].map(k => [r3(drawT(k)), FLIPS[k]]), turns: [...Array(CN).keys()].map(k => r3(turnT(k))), clumps: FAIR_REP.map((k, j) => r3(T.clumps - 0.25 + j * 0.22)),
  tenrows: TENRUNS.map((r, i) => [r3(T.hund10 + 0.1 + i * 0.12 + 0.25), r.at >= 0 ? 1 : 0]), seeds: window.SEEDS, sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '700 44px Fraunces'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
