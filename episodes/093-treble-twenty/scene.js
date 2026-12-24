// The Treble Twenty (episode 93, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: the garden of a pub, THE LUCKY DART, on Christmas Eve afternoon. A dartboard hangs in its open cabinet on
// the pub's back wall under a pergola strung with fairy lights; a Christmas tree, friends, two tables, the landlord carrying drinks. You
// (amber, a ring at your feet) stand at the oche. On frame 0 your dart is in the air: it lands in the 5; the treble 20 lights up (60, the
// biggest score); at 1.5 s your next dart thuds into the 1, right beside it (beat 2). The turn: a chart draws itself across the board, up
// through the 5 to a top in the treble 20 and down through the 1. Here's why: a dart aimed at the treble 20 lands a finger's width off,
// in the 1. The chart again: the top, and the drop right beside it. Your best guess of the top: ten little charts, half turn first.
// Rehook: a pro steps up and throws 180. A ring a finger's width round the treble 20. A beginner's darts spray over the board (about 10 a
// dart); darts at random cover it (almost 13). Your friends laugh at a beginner throwing for 60; then you aim at the top of the chart,
// and it turns just under your sell. Golden, then sunset light; the last card.
import * as THREE from 'three';
import { SKIN, MAT, rng, GB, person, bushTree } from './kit.js';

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
const R = rng(20261224);
const OPEN = Object.assign({ words: 'record', text: 'word', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
// text: word -> one giant word (WORD in script.py) holds the top band from frame 0 until the first sentence ends (T.wordOut), then lifts away;
// SH eases from 160 to 0 with it, so the captions and top labels slide back up (episode 85).
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, WRD = OPEN.text === 'word' ? (TIM.word || null) : null;
const SH0 = (BAN || BRD || WRD) ? 160 : 0; let SH = SH0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  biggest: wt(1, 'biggest') - 0.08, score1: wt(1, 'score') - 0.08, dartboard: wt(1, 'dartboard') - 0.08, between: wt(1, 'between') - 0.08, one1: wt(1, 'one') - 0.08, five1: wt(1, 'five.') - 0.08,
  turn: S(2) - 0.05, aim2: wt(2, 'aim') - 0.08, trade2: wt(2, 'trade.') - 0.08,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, miss: wt(4, 'Miss') - 0.08, t20a: wt(4, '20') - 0.08, finger4: wt(4, "finger's") - 0.08, width4: wt(4, 'width,') - 0.08, hit4: wt(4, 'hit') - 0.08, one4: wt(4, 'one.') - 0.08,
  b5: S(5) - 0.05, chart: wt(5, "chart's") - 0.08, top5: wt(5, 'top') - 0.08, same5: wt(5, 'same:') - 0.08, drop: wt(5, 'drop') - 0.08, beside: wt(5, 'beside') - 0.08,
  b6: S(6) - 0.05, guess: wt(6, 'guess') - 0.08, top6: wt(6, 'top,') - 0.08, half: wt(6, 'half') - 0.08, turns: wt(6, 'turns') - 0.08, first: wt(6, 'first.') - 0.08,
  rehook: S(7) - 0.05, pros: wt(7, 'pros') - 0.08, treble7: wt(7, 'treble') - 0.08, t20b: wt(7, '20.') - 0.08,
  b8: S(8) - 0.05, only: wt(8, 'only') - 0.08, pays: wt(8, 'pays') - 0.08, stray: wt(8, 'stray') - 0.08, finger8: wt(8, "finger's") - 0.08, width8: wt(8, 'width.') - 0.08,
  b9: S(9) - 0.05, beginner9: wt(9, 'beginner,') - 0.08, averages: wt(9, 'averages') - 0.08, ten: wt(9, '10') - 0.08, dart9: wt(9, 'dart.') - 0.08,
  b10: S(10) - 0.05, throw10: wt(10, 'Throw') - 0.08, random: wt(10, 'random,') - 0.08, almost: wt(10, 'almost') - 0.08, n13: wt(10, '13.') - 0.08,
  b11: S(11) - 0.05, laugh: wt(11, 'laugh') - 0.08, beginner11: wt(11, 'beginner') - 0.08, throwing: wt(11, 'throwing') - 0.08, n60: wt(11, '60.') - 0.08, then11: wt(11, 'Then') - 0.08, aim11: wt(11, 'aim') - 0.08, top11: wt(11, 'top.') - 0.08,
  b12: S(12) - 0.05, maybe1: wt(12, 'Maybe', 0) - 0.1, aim12: wt(12, 'aim.') - 0.08, maybe2: wt(12, 'Maybe', 1) - 0.1, target: wt(12, 'target.') - 0.08,
  end: E(12),
};
T.beat2 = 1.5;                                                        // your second dart thuds into the 1, right beside the treble 20
T.use = T.end + 0.3;
T.wordOut = E(1) + 0.1;                                               // text: word -> the giant word lifts away when the first sentence ends
const shAt = t => WRD ? SH0 * (1 - eio(seg(t, T.wordOut, T.wordOut + 0.45))) : SH0;
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 90, 520);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.1, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x3A8FD6, 0x9CCBEA, 0xF2E9D6, 0xE9E2D2, 0xFFF3DC, 3.3, 0xD6EAFF, 0xC8A880, 1.75, 0, 0.05, 24, 36, 0xFFF8E0, 34),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.0, 0xE8D2B0, 0xC08A55, 1.6, 0, 0.2, 32, 22, 0xFFE0A0, 42),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.5, 0xA98AC0, 0x8A5A44, 1.35, 0.1, 0.6, 40, 11, 0xFFB060, 50),
};
// one winter afternoon: bright through the darts and the charts, golden from the beginner's spray, sunset on the last two lines and the card
const SKY = [[0, 'DAY'], [T.b9, 'DAY'], [T.b10 + 0.5, 'GOLDEN'], [T.b11 + 1.5, 'GOLDEN'], [T.b12 - 0.2, 'SUNSET'], [DUR + 1, 'SUNSET']];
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
const glowSprite = (s, col = 0xFFE0A0) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWTX, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); sp.scale.setScalar(s); scene.add(sp); return sp; };
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return { cv, g: cv.getContext('2d'), tx }; }
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const ctext = (g, s, x, y, font, col, al = 'center') => { g.font = font; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };

// ───────────────────────── the dartboard: board millimetres (BDO, Tibshirani et al. App. A.1) scaled up K times, on the wall at BC, facing +z
const ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
const R_DB = 6.35, R_SB = 15.9, R_T1 = 99, R_T2 = 107, R_D1 = 162, R_D2 = 170, R_FACE = 232;
const K = 0.003, BC = [0, 2.0, 0.16];                                   // 1 board-mm = 3 mm of world: the board is a storybook 3x
const bw = (x, y, dz = 0.012) => [BC[0] + x * K, BC[1] + y * K, BC[2] + dz];   // board mm -> world
const segAng = i => (90 - 18 * i) * Math.PI / 180;                     // centre angle of the i-th number (counter-clockwise from +x)
const T20 = [0, 103];
const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xC9D2B4 })); ground.receiveShadow = true; scene.add(ground);
const st = new GB();
// the terrace: stone slabs from the wall to z 10, a lawn beyond
for (let i = -9; i <= 9; i++) for (let j = 0; j < 9; j++) st.box(1.18, 0.04, 1.18, (i + j) % 3 ? 0xE3DCCB : 0xD8D0BE, i * 1.2, 0.02, 0.62 + j * 1.2);
// the pub: a long two-storey building, its back wall at z = 0 (facing +z), cream render over a brick plinth, a slate roof
st.box(30, 7.0, 6, 0xF1E6D0, 0, 3.5, -3.0);
st.box(30, 0.9, 6.1, 0x9A5A44, 0, 0.45, -3.0);
st.box(31, 0.35, 6.6, 0x6A5A50, 0, 7.15, -3.0);
st.box(30.6, 0.3, 3.9, 0x4E5260, 0, 8.42, -1.45, 0.58, 0, 0); st.box(30.6, 0.3, 3.9, 0x454956, 0, 8.42, -4.55, -0.58, 0, 0);
for (const x of [-9.5, 9.5]) { st.box(1.0, 2.2, 1.0, 0x8A5A44, x, 9.6, -2.4); st.box(1.2, 0.25, 1.2, 0x6A4A3A, x, 10.75, -2.4); }   // chimneys
// windows (lit in the evening) and the back door with a wreath
const WINS = [[-7.6, 1.9], [-5.2, 1.9], [5.2, 1.9], [7.6, 1.9], [-7.6, 5.0], [-4.4, 5.0], [4.4, 5.0], [7.6, 5.0], [-11.5, 1.9], [11.5, 1.9], [-11.5, 5.0], [11.5, 5.0]];
for (const [x, y] of WINS) { st.box(1.6, 1.9, 0.12, 0xF6EFE2, x, y, 0.04); }
st.box(1.5, 2.5, 0.1, 0x2F5A3E, -3.0, 1.25, 0.05); st.box(1.75, 0.16, 0.2, 0xF6EFE2, -3.0, 2.6, 0.08);
// a little wooden canopy over the darts cabinet, two poles for the fairy lights
st.box(3.2, 0.12, 1.1, 0x7A5638, 0, 3.42, 0.55, 0.22, 0, 0); st.box(3.3, 0.16, 0.16, 0x6A4A32, 0, 3.3, 1.08);
for (const x of [-1.5, 1.5]) st.box(0.1, 0.1, 1.0, 0x6A4A32, x, 3.32, 0.55, 0.22, 0, 0);
for (const x of [-2.9, 2.9]) st.box(0.16, 3.2, 0.16, 0x7A5638, x, 1.6, 4.9);
// the oche (throwing line) and a mat
st.box(1.8, 0.03, 0.12, 0xF7F2E6, 0.3, 0.06, 3.2); st.box(1.9, 0.02, 3.4, 0x3E6A4E, 0.3, 0.045, 1.6);
// two picnic tables
for (const [x, z] of [[-2.5, 7.9], [2.5, 8.3]]) { st.box(2.0, 0.08, 0.9, 0x9A6E46, x, 0.76, z); for (const s of [-1, 1]) { st.box(2.0, 0.06, 0.3, 0x9A6E46, x, 0.45, z + s * 0.72); st.box(0.08, 0.76, 0.08, 0x7A5638, x - 0.85, 0.38, z + s * 0.32); st.box(0.08, 0.76, 0.08, 0x7A5638, x + 0.85, 0.38, z + s * 0.32); } }
// hedges round the garden, a low wall
st.box(0.9, 1.1, 16, 0x4F7A48, -10.5, 0.55, 8); st.box(0.9, 1.1, 16, 0x4F7A48, 10.5, 0.55, 8);
const stM = st.mesh(); scene.add(stM);
const winMat = new THREE.MeshLambertMaterial({ color: 0x55657A, emissive: 0xFFC86A, emissiveIntensity: 0.0 });
for (const [x, y] of WINS) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 1.66), winMat); m.position.set(x, y, 0.11); scene.add(m); }
{ const b = new GB(); for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; b.ball(0.12, 0, k % 3 ? 0x2E7A44 : 0x3E8A52, -3.0 + Math.cos(a) * 0.34, 1.75 + Math.sin(a) * 0.34, 0.14); } b.ball(0.08, 0, 0xD8282C, -3.0, 1.42, 0.2); scene.add(b.mesh()); }
for (const [x, z] of [[-8.2, 9.5], [8.4, 9.8], [-12.5, 3.0], [12.8, 3.5]]) { const m = bushTree(6.2, rng(9301 + Math.round(x))); m.position.set(x, 0, z); m.castShadow = true; scene.add(m); }

// the darts cabinet: a dark wood back, two open doors with chalkboards; the board on it; a lamp above
const cab = new GB();
cab.box(2.08, 2.08, 0.1, 0x4A2E1E, BC[0], BC[1], 0.08);
for (const s of [-1, 1]) { const hx2 = BC[0] + s * 1.04; cab.box(0.06, 2.08, 0.12, 0x5A3A26, hx2, BC[1], 0.12); }
cab.box(0.5, 0.06, 0.24, 0x3A3A3A, BC[0], BC[1] + 1.12, 0.3); cab.box(0.06, 0.06, 0.34, 0x3A3A3A, BC[0], BC[1] + 1.12, 0.14);
scene.add(cab.mesh());
const CHALK_L = canvasTex(512, 1024), CHALK_R = canvasTex(512, 1024);
const doors = [];
for (const [s, c] of [[-1, CHALK_L], [1, CHALK_R]]) {
  const g = new THREE.Group(); g.position.set(BC[0] + s * 1.04, BC[1], 0.12); g.rotation.y = s * 0.06; scene.add(g);
  const fr = new THREE.Mesh(new THREE.BoxGeometry(1.04, 2.08, 0.06), new THREE.MeshLambertMaterial({ color: 0x5A3A26 })); fr.position.set(s * 0.52, 0, 0); fr.castShadow = true; g.add(fr);
  const bd = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.9), new THREE.MeshBasicMaterial({ map: c.tx, toneMapped: false })); bd.position.set(s * 0.52, 0, 0.035); g.add(bd); doors.push(g);
}
const BOARD = canvasTex(2048, 2048);
const face = new THREE.Mesh(new THREE.CircleGeometry(R_FACE * K, 96), new THREE.MeshLambertMaterial({ map: BOARD.tx, emissive: 0xffffff, emissiveMap: BOARD.tx, emissiveIntensity: 0.18 }));
face.position.set(BC[0], BC[1], BC[2]); face.receiveShadow = true; scene.add(face);
const rim = new THREE.Mesh(new THREE.TorusGeometry(R_FACE * K, 0.018, 6, 64), new THREE.MeshLambertMaterial({ color: 0x2A2A2E })); rim.position.set(BC[0], BC[1], BC[2]); scene.add(rim);
const boardLamp = new THREE.SpotLight(0xFFF0D0, 0, 6, 0.6, 0.6, 1.2); boardLamp.position.set(BC[0], BC[1] + 1.05, 0.55); boardLamp.target.position.set(BC[0], BC[1], BC[2]); scene.add(boardLamp, boardLamp.target);
function drawBoard() {
  const g = BOARD.g, C = 1024, s = 1024 / R_FACE;
  g.fillStyle = '#16161A'; g.beginPath(); g.arc(C, C, 1024, 0, 7); g.fill();
  const wedge = (r0, r1, i, col) => { const a = segAng(i), a0 = -(a + Math.PI / 20), a1 = -(a - Math.PI / 20); g.beginPath(); g.arc(C, C, r1 * s, a0, a1); g.arc(C, C, r0 * s, a1, a0, true); g.closePath(); g.fillStyle = col; g.fill(); };
  for (let i = 0; i < 20; i++) { const dark = i % 2 === 0; const sc = dark ? '#1E1D1C' : '#EFE3C6', tc = dark ? '#C9302C' : '#1F8A4D';
    wedge(R_SB, R_T1, i, sc); wedge(R_T1, R_T2, i, tc); wedge(R_T2, R_D1, i, sc); wedge(R_D1, R_D2, i, tc); }
  g.fillStyle = '#1F8A4D'; g.beginPath(); g.arc(C, C, R_SB * s, 0, 7); g.fill(); g.fillStyle = '#C9302C'; g.beginPath(); g.arc(C, C, R_DB * s, 0, 7); g.fill();
  g.strokeStyle = 'rgba(200,205,212,.75)'; g.lineWidth = 3;
  for (const r of [R_DB, R_SB, R_T1, R_T2, R_D1, R_D2]) { g.beginPath(); g.arc(C, C, r * s, 0, 7); g.stroke(); }
  for (let i = 0; i < 20; i++) { const a = segAng(i) + Math.PI / 20; g.beginPath(); g.moveTo(C + Math.cos(a) * R_SB * s, C - Math.sin(a) * R_SB * s); g.lineTo(C + Math.cos(a) * R_D2 * s, C - Math.sin(a) * R_D2 * s); g.stroke(); }
  g.font = '800 128px Figtree'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#F4F1EA';
  for (let i = 0; i < 20; i++) { const a = segAng(i), r = 201 * s; g.save(); g.translate(C + Math.cos(a) * r, C - Math.sin(a) * r); g.fillText(String(ORDER[i]), 0, 6); g.restore(); }
  BOARD.tx.needsUpdate = true;
}
// highlights on the board: the treble 20 glow, the 1 and 5 segments, a ring a finger's width round the treble 20, an aim mark
const hiMat = (c, o = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, toneMapped: false });
const sector = (r0, r1, i, mat) => { const a = segAng(i); const m = new THREE.Mesh(new THREE.RingGeometry(r0 * K, r1 * K, 6, 1, a - Math.PI / 20, Math.PI / 10), mat); m.position.set(BC[0], BC[1], BC[2] + 0.004); m.renderOrder = 2; scene.add(m); return m; };
const t20Glow = sector(R_T1 - 1, R_T2 + 1, 0, hiMat(0xFFD24A)); t20Glow.material.blending = THREE.AdditiveBlending;
const seg1 = sector(R_SB, R_D2, 1, hiMat(0xF7A600)), seg5 = sector(R_SB, R_D2, 19, hiMat(0xF7A600));
const fRing = new THREE.Mesh(new THREE.RingGeometry(14.8 * K, 18.0 * K, 48), hiMat(0xF7A600)); fRing.position.set(...bw(...T20, 0.006)); fRing.renderOrder = 3; scene.add(fRing);
const aimG = new THREE.Group(); { const m = hiMat(0x38E0FF, 1); aimG.add(new THREE.Mesh(new THREE.RingGeometry(7 * K, 9.5 * K, 32), m)); for (const [w, h] of [[34, 2.4], [2.4, 34]]) aimG.add(new THREE.Mesh(new THREE.PlaneGeometry(w * K, h * K), m)); aimG.position.set(...bw(...T20, 0.008)); aimG.renderOrder = 4; scene.add(aimG); }
const bestGlow = new THREE.Mesh(new THREE.CircleGeometry(30 * K, 32), hiMat(0xF7A600)); bestGlow.position.set(...bw(-38, -18.5, 0.005)); bestGlow.material.blending = THREE.AdditiveBlending; scene.add(bestGlow);

// the chart drawn across the board: up through the 5 to a top in the treble 20, then down through the 1 (board mm)
const CH_PTS = [[-200, -30], [-170, 5], [-150, -12], [-120, 30], [-98, 16], [-70, 58], [-52, 46], [-28, 82], [-12, 74], [0, 106], [12, 96], [22, 70], [34, 80], [52, 32], [66, 44], [90, -26], [108, -14], [140, -96], [185, -140]];
const PEAK = 9;
function catmull(pts, n = 8) { const out = []; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < n; k++) { const u = k / n, u2 = u * u, u3 = u2 * u; out.push([0, 1].map(j => 0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * u3))); } }
  out.push(pts[pts.length - 1]); return out; }
function ribbon(pts, wmm, col) {
  const pos = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * wmm / 2, ny = dx / L * wmm / 2;
    const q = [[a[0] + nx, a[1] + ny], [a[0] - nx, a[1] - ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny]].map(p => [p[0] * K, p[1] * K, 0]);
    pos.push(...q[0], ...q[1], ...q[2], ...q[2], ...q[1], ...q[3]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 1, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
  m.position.set(BC[0], BC[1], BC[2] + 0.02); m.renderOrder = 6; m.userData.n = pts.length - 1; scene.add(m); return m; }
const CS = catmull(CH_PTS), CPK = PEAK * 8;
const upHalo = ribbon(CS.slice(0, CPK + 1), 16, 0x0A0F1E), dnHalo = ribbon(CS.slice(CPK), 16, 0x0A0F1E);
const upLine = ribbon(CS.slice(0, CPK + 1), 8.5, 0x3BE07F), dnLine = ribbon(CS.slice(CPK), 8.5, 0xFF5A4E);
for (const m of [upHalo, dnHalo]) { m.material.opacity = 0.55; m.position.z -= 0.004; }
function drawChart(t0, t1, t2, o) {        // t0..t1 the rise to the top, t1..t2 the drop; o = opacity
  const u = seg(t, t0, t1), v = seg(t, t1, t2);
  for (const [m, f] of [[upLine, u], [upHalo, u], [dnLine, v], [dnHalo, v]]) { m.visible = o > 0.01 && f > 0; m.geometry.setDrawRange(0, 6 * Math.round(m.userData.n * f)); m.material.opacity = (m === upHalo || m === dnHalo ? 0.55 : 1) * o; }
}
let t = 0;                                                          // the frame's time (read by drawChart)
const sellBar = new THREE.Mesh(new THREE.PlaneGeometry(110 * K, 10 * K), hiMat(0xFFD24A)); sellBar.position.set(...bw(0, 122, 0.024)); sellBar.renderOrder = 7; scene.add(sellBar);

// ───────────────────────── darts: a tip at the origin, the flights toward +z; stuck darts point straight out of the board
function dartMesh(col = 0xF7A600) { const b = new GB(); b.cyl(0.004, 0.0, 0.05, 6, 0xC9CED6, 0, 0, 0.025, Math.PI / 2, 0, 0); b.cyl(0.016, 0.016, 0.11, 8, 0x8A8F96, 0, 0, 0.105, Math.PI / 2, 0, 0);
  b.cyl(0.007, 0.007, 0.12, 6, 0x2A2A2E, 0, 0, 0.215, Math.PI / 2, 0, 0); b.box(0.12, 0.004, 0.09, col, 0, 0, 0.3); b.box(0.004, 0.12, 0.09, col, 0, 0, 0.3);
  const m = b.mesh(); m.visible = false; scene.add(m); return m; }
const bez = (a, b, c, d, u) => { const v = 1 - u; return [0, 1, 2].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]); };
const DARTS = [];
function dart(o) { const d = Object.assign({ col: 0xF7A600, out: 1e9 }, o); d.m = dartMesh(d.col); d.to = bw(d.at[0], d.at[1], 0.0); DARTS.push(d); return d; }
// you stand at the oche; your hand is about here when you throw
const YOU = [0.42, 3.25], HAND = [0.62, 1.72, 2.9];
const D1 = dart({ t0: -0.42, t1: 0.3, from: HAND, at: [-38, 128], out: T.b4 - 0.3 });            // frame 0: in the air; lands in the 5
const D2 = dart({ t0: 1.02, t1: T.beat2, from: HAND, at: [34, 126], out: T.b4 - 0.3 });           // beat 2: the 1, right beside the treble 20
const D3 = dart({ t0: T.width4 - 0.05, t1: T.hit4 + 0.04, from: [0.3, 2.3, 2.6], at: [22, 110], out: T.b5 + 0.4 });   // a finger's width off: the 1
const PRO = [0.42, 3.25], PHAND = [0.62, 1.74, 2.9];
const PD = [[-5, 104], [5, 102], [0.5, 105.5]].map((at, k) => dart({ t0: T.pros + 0.15 + k * 0.5, t1: T.pros + 0.55 + k * 0.5, from: PHAND, at, col: 0x37C6FF, out: T.b9 + 0.2 }));
const D4 = dart({ t0: T.n60 - 0.35, t1: T.n60 + 0.05, from: [1.5, 1.72, 3.0], at: [-300, 255], col: 0x2FA39A, out: T.b12 + 0.3 });   // the laughed-at beginner's dart: into the cabinet
function dartAt(d, t) {     // [pos, dir, visible]
  if (t < d.t0 || t > d.out + 0.25) return null;
  if (t >= d.t1) return [d.to, [0, 0, 1], 1 - seg(t, d.out, d.out + 0.25)];
  const u = seg(t, d.t0, d.t1), a = d.from, b = d.to, c1 = [lerp(a[0], b[0], 0.33), lerp(a[1], b[1], 0.33) + 0.32, lerp(a[2], b[2], 0.33)], c2 = [lerp(a[0], b[0], 0.7), lerp(a[1], b[1], 0.7) + 0.16, lerp(a[2], b[2], 0.7)];
  const p = bez(a, c1, c2, b, u), q = bez(a, c1, c2, b, Math.min(1, u + 0.02)); const dir = [p[0] - q[0], p[1] - q[1], p[2] - q[2]]; const L = Math.hypot(...dir) || 1;
  return [p, dir.map(x => x / L), 1];
}
const _dq = new THREE.Quaternion(), _z = new THREE.Vector3(0, 0, 1), _dv = new THREE.Vector3();
// dots: a beginner's 60 darts aimed at the treble 20 (spread 60 mm, the figure behind Kendall's 10.2) and 60 landing at random on the board
const NDOT = 60;
function gauss(r) { const u = Math.max(1e-9, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
const SPRAY = [], RAND = []; { const r = rng(9302); for (let i = 0; i < NDOT; i++) { let x = 60 * gauss(r), y = 103 + 60 * gauss(r); SPRAY.push([x, y]); }
  const r2 = rng(9303); for (let i = 0; i < NDOT; i++) { const a = r2() * Math.PI * 2, d = R_D2 * Math.sqrt(r2()); RAND.push([d * Math.sin(a), d * Math.cos(a)]); } }
const PROD = []; { const r = rng(9306); for (let i = 0; i < 14; i++) PROD.push([8 * gauss(r), 103 + 8 * gauss(r)]); }
const dotG = new THREE.CircleGeometry(9.5 * K, 14);
const sprayM = new THREE.InstancedMesh(dotG, new THREE.MeshBasicMaterial({ color: 0xF7A600, toneMapped: false, transparent: true, depthWrite: false }), NDOT); sprayM.renderOrder = 5; sprayM.frustumCulled = false; scene.add(sprayM);
const randM = new THREE.InstancedMesh(dotG, new THREE.MeshBasicMaterial({ color: 0xFFFFFF, toneMapped: false, transparent: true, depthWrite: false }), NDOT); randM.renderOrder = 5; randM.frustumCulled = false; scene.add(randM);
const proM = new THREE.InstancedMesh(new THREE.CircleGeometry(5.5 * K, 12), new THREE.MeshBasicMaterial({ color: 0xFFFFFF, toneMapped: false, transparent: true, depthWrite: false }), 14); proM.renderOrder = 5; proM.frustumCulled = false; scene.add(proM);
const dotRim = new THREE.InstancedMesh(new THREE.CircleGeometry(13 * K, 14), new THREE.MeshBasicMaterial({ color: 0x0A0F1E, toneMapped: false, transparent: true, opacity: 0.8, depthWrite: false }), NDOT * 2); dotRim.renderOrder = 4; dotRim.frustumCulled = false; scene.add(dotRim);

// ───────────────────────── people
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
function fig(o, x, z, ry) { const g = new THREE.Group(); const p = person(o); g.add(p); g.position.set(x, 0, z); g.rotation.y = ry; g.userData = { p, ph: hash(x * 7 + z) * 6.28, x, z, ry }; scene.add(g); return g; }
function arm(sleeve, skin) { const g = new THREE.Group(); const b = new GB(); b.cyl(0.065, 0.075, 0.62, 6, sleeve, 0, -0.31, 0); b.ball(0.095, 0, skin, 0, -0.64, 0); const m = b.mesh(); g.add(m); return g; }
const you = fig({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }, YOU[0], YOU[1], Math.PI / 2 + 0.12); you.userData.p.material = YOU_MAT;
const youArm = arm(0xF7A600, SKIN[3]); youArm.position.set(0.02, 1.28, 0.28); you.add(youArm); youArm.children[0].material = YOU_MAT;
const f1 = fig({ robe: 0xC8423A, skin: SKIN[1], short: 0x4A3222 }, -1.15, 4.3, Math.PI / 2 - 0.45);
const f2 = fig({ robe: 0x2FA39A, skin: SKIN[4], short: 0xC98A3C }, 1.55, 4.6, Math.PI / 2 + 0.55);
const f2Arm = arm(0x2FA39A, SKIN[4]); f2Arm.position.set(0.02, 1.28, 0.28); f2.add(f2Arm);
const pro = fig({ robe: 0x1E2A5A, skin: SKIN[2], short: 0x1C1C22, shirt: 0xFF4FA3, collar: 0xFF4FA3 }, 3.6, 4.3, Math.PI / 2);
const proArm = arm(0x1E2A5A, SKIN[2]); proArm.position.set(0.02, 1.28, 0.28); pro.add(proArm);
const sitters = [fig({ robe: 0x7A4FA0, skin: SKIN[0], short: 0x1C1C22 }, -3.2, 7.2, 1.2), fig({ robe: 0x3B6FB8, skin: SKIN[3], dress: true, hair: 0x6B4A2E }, -1.8, 8.7, 1.9), fig({ robe: 0xD9664A, skin: SKIN[2], short: 0x9A9FA6 }, 1.7, 7.6, 1.4), fig({ robe: 0x4C9A62, skin: SKIN[1], hair: 0x2A1E16, dress: true }, 3.3, 9.1, 2.1)];
const landlord = fig({ robe: 0x2B2F3A, skin: SKIN[2], short: 0x6B4A2E, apron: true }, 2.2, 6.0, Math.PI);
const tray = new THREE.Group(); { const b = new GB(); b.cyl(0.26, 0.26, 0.03, 12, 0x8A8F96, 0, 0, 0); for (const [x, z] of [[-0.1, -0.08], [0.1, 0.06], [0.0, 0.12]]) { b.cyl(0.055, 0.05, 0.17, 8, 0xE8B23A, x, 0.1, z); b.cyl(0.056, 0.056, 0.035, 8, 0xFFF6E0, x, 0.2, z); } tray.add(b.mesh()); } landlord.add(tray); tray.position.set(0.38, 1.18, 0.0);
const LL = [[-0.6, 2.2, 6.0], [2.6, 1.2, 7.0], [3.3, 1.1, 7.3], [9.0, 1.1, 7.3]];
const ytag = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.72, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false })); scene.add(ytag);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 12, 1.3); scene.add(youLight);
// the Christmas tree in the corner, with baubles and a star
const tree = new THREE.Group(); { const b = new GB(); b.cyl(0.12, 0.14, 0.5, 6, 0x6A4A32, 0, 0.25, 0); b.cyl(0.45, 0.5, 0.45, 8, 0xA8402E, 0, 0.22, 0);
  for (let k = 0; k < 4; k++) b.cone(1.05 - k * 0.22, 1.1, 9, k % 2 ? 0x2E7A44 : 0x266E3C, 0, 0.95 + k * 0.62, 0); tree.add(b.mesh()); }
tree.position.set(-2.25, 0, 1.75); tree.scale.setScalar(0.82); scene.add(tree);
const BAUB = []; { const r = rng(9304), cols = [0xE0342C, 0xF7D24A, 0x3FA7E0, 0xE8508A, 0xF6F3EC]; for (let i = 0; i < 18; i++) { const h = 0.8 + r() * 2.2, rad = (1.05 - (h - 0.8) / 2.6 * 0.95) * 0.86, a = r() * 6.28; const m = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshLambertMaterial({ color: cols[i % 5], emissive: cols[i % 5], emissiveIntensity: 0.3 })); m.position.set(-2.25 + (Math.cos(a) * rad) * 0.82, h * 0.82, 1.75 + (Math.sin(a) * rad) * 0.82); scene.add(m); BAUB.push(m); } }
const starShape = (() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.1 : 0.24; const x = Math.cos(a) * r, y = Math.sin(a) * r; if (i) s.lineTo(x, y); else s.moveTo(x, y); } s.closePath(); return s; })();
const treeStar = new THREE.Mesh(new THREE.ExtrudeGeometry(starShape, { depth: 0.05, bevelEnabled: false }), new THREE.MeshLambertMaterial({ color: 0xFFC83A, emissive: 0xC88A00, emissiveIntensity: 0.9 })); treeStar.position.set(-2.25, 3.45 * 0.82, 1.77); scene.add(treeStar);
// fairy lights along both pergola beams and across the garden
const FL = []; { const lines = [[[-2.9, 3.75, 0.15], [-9.5, 3.75, 0.15]], [[2.9, 3.75, 0.15], [9.5, 3.75, 0.15]], [[-2.9, 3.75, 0.15], [-2.9, 3.2, 4.9]], [[2.9, 3.75, 0.15], [2.9, 3.2, 4.9]], [[-2.9, 3.2, 4.9], [-9.8, 2.6, 8.5]], [[2.9, 3.2, 4.9], [9.8, 2.6, 9.0]]];
  const cols = [0xFFE08A, 0xFF8A6A, 0x8AD8FF, 0xFFE08A, 0xB8FF9A];
  for (const [a, c] of lines) { const n = 16; for (let i = 0; i <= n; i++) { const u = i / n; const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), new THREE.MeshBasicMaterial({ color: cols[i % 5], toneMapped: false })); m.position.set(lerp(a[0], c[0], u), lerp(a[1], c[1], u) - 0.28 * Math.sin(Math.PI * u), lerp(a[2], c[2], u)); scene.add(m); FL.push({ m, c: new THREE.Color(cols[i % 5]), ph: hash(FL.length * 1.7) * 6.28 }); } } }
// Christmas Eve snow over the garden for the last lines (it starts as the light turns to sunset)
const NSN = 700, snow = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.04, 0), new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.92, toneMapped: false, depthWrite: false }), NSN); snow.frustumCulled = false; snow.visible = false; scene.add(snow);
const SN = []; { const r = rng(9307); for (let i = 0; i < NSN; i++) SN.push({ x: -6 + 12 * r(), z: 0.6 + 8.9 * r(), y0: 9.5 * r(), v: 0.55 + 0.5 * r(), a: r() * 6.28, w: 0.6 + r() }); }
// the pub sign over the door
const SIGN = canvasTex(1024, 256);
const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.15), new THREE.MeshBasicMaterial({ map: SIGN.tx, toneMapped: false })); sign.position.set(-6.3, 3.3, 0.12); sign.scale.setScalar(0.8); scene.add(sign);   // on the wall to the left, out of the way of the captions
function drawCanvases() {
  drawBoard();
  { const g = SIGN.g; g.fillStyle = '#1E3A2A'; rr(g, 6, 6, 1012, 244, 30); g.fill(); g.strokeStyle = '#E8C46A'; g.lineWidth = 10; rr(g, 18, 18, 988, 220, 24); g.stroke(); ctext(g, 'THE LUCKY DART', 512, 132, '900 112px Fraunces', '#F4D48A'); SIGN.tx.needsUpdate = true; }
  for (const [c, lines] of [[CHALK_L, [['DARTS', 120, '800 92px Figtree'], ['tonight', 230, '700 70px Figtree'], ['★', 360, '700 90px Figtree'], ['Christmas', 500, '700 66px Figtree'], ['Eve', 590, '700 66px Figtree'], ['501', 790, '800 120px Figtree']]], [CHALK_R, [['YOU', 110, '800 80px Figtree'], ['501', 230, '700 80px Figtree'], ['496', 340, '700 80px Figtree'], ['495', 450, '700 80px Figtree'], ['MULLED', 700, '800 64px Figtree'], ['WINE', 790, '800 64px Figtree']]]]) {
    const g = c.g; g.fillStyle = '#20282A'; g.fillRect(0, 0, 512, 1024); g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 40; i++) g.fillRect(hash(i) * 512, hash(i + 9) * 1024, 60, 3);
    for (const [s, y, f] of lines) ctext(g, s, 256, y, f, 'rgba(240,240,232,.88)'); if (c === CHALK_R) { g.strokeStyle = 'rgba(240,240,232,.7)'; g.lineWidth = 5; for (const y of [230, 340]) { g.beginPath(); g.moveTo(180, y); g.lineTo(332, y); g.stroke(); } }
    c.tx.needsUpdate = true; }
}

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame the target sits)
const BT = bw(...T20, 0.0);
const CAM = [
  { t: 0, tg: [0.15, 1.9, 2.6], d: 14.0, az: 4, el: 13, dn: 2.0 },                                         // frame 0: the garden, the board, you at the oche
  { t: 1.4, tg: [0.12, 1.95, 2.3], d: 12.6, az: 3.5, el: 12, dn: 1.8 },                                     // slowly pushing in (picture: place)
  { t: T.between + 0.2, tg: [0, 2.0, 0.9], d: 8.6, az: 3, el: 5, dn: 1.2, mv: 1 },                           // closer: the 1 and the 5 either side of the 20
  { t: T.turn - 0.05, tg: [0, 2.0, 0.6], d: 7.6, az: 2, el: 4, dn: 0.8 },
  { t: T.trade2 + 0.2, tg: [0, 2.02, 0.3], d: 4.5, az: 0, el: 2, dn: 0.2, mv: 1 },                           // the turn: the chart across the board
  { t: T.b4 - 0.05, tg: [0, 2.02, 0.3], d: 4.3, az: -1, el: 2, dn: 0.2 },
  { t: T.t20a + 0.35, tg: [BT[0] + 0.03, BT[1] - 0.03, BT[2]], d: 1.9, az: 0, el: 1, dn: 0, mv: 1 },         // close on the treble 20
  { t: T.one4 + 0.35, tg: [BT[0] + 0.07, BT[1] - 0.03, BT[2]], d: 1.85, az: 2, el: 1, dn: 0 },
  { t: T.top5 + 0.15, tg: [0, 2.02, 0.3], d: 4.5, az: 0, el: 2, dn: 0.2, mv: 1 },                            // the chart: the top and the drop
  { t: T.b6 - 0.05, tg: [0, 2.02, 0.3], d: 4.4, az: 1, el: 2, dn: 0.2 },
  { t: T.guess + 0.3, tg: [0, 2.0, 0.3], d: 7.7, az: 2, el: 3, dn: -2.6, mv: 1 },                            // the board up top, ten little charts below
  { t: T.rehook - 0.05, tg: [0, 2.0, 0.3], d: 7.8, az: 3, el: 3, dn: -2.6 },
  { t: T.pros + 0.25, tg: [0.0, 1.75, 2.0], d: 8.6, az: 22, el: 7, dn: 2.2, mv: 1 },                         // rehook: the pro steps up to the oche
  { t: T.treble7 - 0.1, tg: [0.0, 1.85, 1.5], d: 7.4, az: 18, el: 5, dn: 1.4 },
  { t: T.t20b + 0.3, tg: [BT[0], BT[1] - 0.06, BT[2]], d: 2.5, az: 2, el: 1, dn: 0, mv: 1 },                  // 180
  { t: T.width8, tg: [BT[0], BT[1] - 0.05, BT[2]], d: 2.3, az: 0, el: 1, dn: 0 },                             // a finger's width
  { t: T.averages, tg: [0, 2.0, 0.3], d: 7.4, az: 0, el: 2, dn: -2.6, mv: 1 },                               // the beginner's spray, the averages below
  { t: T.b11 - 0.05, tg: [0, 2.0, 0.3], d: 7.5, az: -1, el: 2, dn: -2.6 },
  { t: T.laugh + 0.45, tg: [0.15, 1.6, 3.2], d: 10.4, az: -6, el: 11, dn: 2.2, mv: 1 },                         // your friends laugh at a beginner
  { t: T.then11 - 0.05, tg: [0.15, 1.6, 3.1], d: 10.0, az: -4, el: 11, dn: 2.2 },
  { t: T.top11 + 0.1, tg: [0.2, 1.95, 1.5], d: 6.4, az: 18, el: 6, dn: 0.8, mv: 1 },                          // then you aim at the top
  { t: T.maybe1 + 0.6, tg: [0.15, 1.75, 2.4], d: 14.0, az: 4, el: 10, dn: 8.0, mv: 1 },                       // the garden under the last card
  { t: DUR + 0.4, tg: [0.15, 1.75, 2.4], d: 13.2, az: 3.5, el: 10, dn: 8.0 },
];
{ const OV = QP.get('cam0'); if (OV) { const [x, y, z, d, az, el, dn] = OV.split(',').map(Number); Object.assign(CAM[0], { tg: [x, y, z], d, az, el, dn }); } }
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, tt) => typeof k.tg === 'function' ? k.tg(tt) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(tt) {
  let i = 0; while (i < CAM.length - 2 && tt >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(tt, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u);
  const ta = tgOf(a, tt), tb = tgOf(b, tt), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const d = lerp(a.d, b.d, u), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(tt * 0.9) * 0.010 * d, Math.sin(tt * 1.3 + 1) * 0.007 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 0.9), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, the word, labels, panels, the last card)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
const projB = (x, y, dz = 0.03) => proj(...bw(x, y, dz));
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null, brdEl = null, wrdEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl && e !== brdEl && e !== wrdEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }      // screen positions are written as if there were no word
let YMIN = SH ? 700 : 540;                                                     // updated every frame with SH (text: word lifts it)
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);   // a label pinned to a point in the world
const pop = (tt, t0, d = 0.32) => tt < t0 ? 0 : 0.82 + 0.18 * back(seg(tt, t0, t0 + d));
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
const capEl = document.getElementById('cap'); let capIdx = -2, capTop = -1;
function updateCaption(tt) {
  const ct = Math.round(300 + SH); if (ct !== capTop) { capTop = ct; capEl.style.top = ct + 'px'; }
  let idx = -1; for (let i = 0; i < chunks.length; i++) if (tt >= chunks[i].s && tt < chunks[i].hide) { idx = i; break; }
  if (idx !== capIdx) { capIdx = idx; capEl.innerHTML = idx < 0 ? '' : chunks[idx].ws.map(w => `<span class="w${w.kw ? ' kw' : ''}">${w.t.replace(/&/g, '&amp;')}</span>`).join(''); }
  if (idx < 0) return;
  const c = chunks[idx], spans = capEl.children, cover = idx === 0 && tt < c.ws[0].s - 0.05;
  c.ws.forEach((w, i) => { const nx = c.ws[i + 1]; const stt = cover ? 'cur' : tt < w.s - 0.05 ? 'fut' : (nx && tt >= nx.s - 0.05) ? 'said' : 'cur'; const cl = 'w' + (w.kw ? ' kw' : '') + (stt === 'cur' ? '' : ' ' + stt); if (spans[i].className !== cl) spans[i].className = cl; });
}
const mark = l => l.replace(/\*([^*]+)\*/g, '<em>$1</em>');
// ── the word (OPEN text = word, 21 Dec 2026): one giant word at y 215-420 from frame 0; it lifts away when the first sentence ends (T.wordOut).
if (WRD) { const stl = document.createElement('style'); stl.textContent = `
.wrd{z-index:7;}
.wrd span{display:block;font:800 210px/1 'Figtree',sans-serif;letter-spacing:-6px;white-space:nowrap;}
.wrd .o{position:absolute;left:0;top:0;color:#12131C;-webkit-text-stroke:26px #12131C;text-shadow:0 14px 0 #12131C,0 24px 46px rgba(5,7,20,.6);}
.wrd .f{position:relative;color:#FFFFFF;}
.wrd em{font-style:normal;color:#F7A600;}
`; document.head.appendChild(stl);
  wrdEl = mk('wrd', `<span class="o">${WRD.text.replace(/&/g, '&amp;')}</span><span class="f">${WRD.text.replace(/&/g, '&amp;').replace(/([?!]+)$/, '<em>$1</em>')}</span>`); }
{ const stl = document.createElement('style'); stl.textContent = `
.tag.gr{color:#06210F;background:#3BE07F;border-color:#3BE07F;}
.tag.rd{color:#fff;background:#E8453C;border-color:#E8453C;}
.tag.big{font:800 46px/1 'Figtree',sans-serif;letter-spacing:.02em;padding:12px 22px 10px;border-radius:16px;}
.pts{z-index:3;font:900 92px/1 'Fraunces',serif;color:#FFE9B0;text-shadow:0 0 26px rgba(247,166,0,.75),0 5px 0 rgba(5,7,20,.6);}
.pts.rd{color:#FF8A7E;text-shadow:0 0 26px rgba(255,90,70,.7),0 5px 0 rgba(5,7,20,.6);}
.hit{z-index:3;font:900 150px/1 'Fraunces',serif;color:#FFE9B0;text-shadow:0 0 40px rgba(55,198,255,.8),0 6px 0 rgba(5,7,20,.6);}
.pn{width:920px;box-sizing:border-box;padding:24px 26px 20px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:30px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.pn .t{font:700 22px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#FFD27A;}
.pn .g{margin-top:14px;display:grid;grid-template-columns:repeat(5,1fr);gap:10px;}
.pn .g svg{width:100%;height:108px;display:block;background:rgba(255,255,255,.05);border-radius:14px;}
.pn .f{margin-top:14px;font:700 34px/1.15 'Figtree',sans-serif;color:#fff;}
.pn .f b{font:800 40px/1 'JBM',monospace;color:#FF7A6E;margin:0 4px;}
.pn .src{margin-top:8px;font:500 18px/1 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);}
.av{width:900px;box-sizing:border-box;padding:24px 34px 20px;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:30px;box-shadow:0 18px 50px rgba(5,7,20,.5);text-align:center;}
.av .t{font:700 22px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#FFD27A;}
.av .r{margin-top:16px;display:flex;align-items:center;gap:16px;}
.av .r span{width:300px;text-align:right;font:700 30px/1.1 'Figtree',sans-serif;color:#fff;white-space:normal;}
.av .r i{display:block;height:40px;border-radius:10px;background:#F7A600;box-shadow:0 0 16px rgba(247,166,0,.5);}
.av .r.w i{background:#F2F2EC;box-shadow:0 0 16px rgba(255,255,255,.4);}
.av .r b{font:800 58px/1 'JBM',monospace;color:#FFC84A;min-width:150px;text-align:left;}
.av .r.w b{color:#fff;}
.av .src{margin-top:14px;font:500 18px/1 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);}
.ha{z-index:3;font:800 44px/1 'Figtree',sans-serif;color:#1C1300;background:#FFF6DC;padding:10px 18px;border-radius:22px;box-shadow:0 8px 20px rgba(5,7,20,.4);}
`; document.head.appendChild(stl); }
const chip = mk('chip', ''), chipA = mk('chip am', '');
const youTag = mk('tag', 'you');
const t60 = mk('tag am big', '60 · treble 20'), tag1 = mk('tag big', '1'), tag5 = mk('tag big', '5');
const pts5 = mk('pts', '5'), pts1 = mk('pts rd', '1');
const topTag = mk('tag gr', 'top'), dropTag = mk('tag rd', 'drop ▼');
const fingerTag = mk('tag am', 'a finger’s width'), aimTag = mk('tag', 'aim: treble 20'), oneTag = mk('pts rd', '1');
const proTag = mk('tag', 'pro'), hit180 = mk('hit', '180'), rehookChip = mk('chip am', 'the pros aim here');
const onlyTag = mk('tag am', 'only if you stray less than this');
const sellTag = mk('tag', 'your sell'), turnTag = mk('tag rd', 'turned first');
const ha1 = mk('ha', 'ha!'), ha2 = mk('ha', 'ha ha'), b60 = mk('tag', '60?');
// ten little charts: your sell sits at your best guess of the top; five tops reach it, five turn first
const MINI = []; { const r = rng(9305), reach = [1, 0, 0, 1, 0, 1, 1, 0, 1, 0];
  for (let k = 0; k < 10; k++) { const hit = reach[k], top = hit ? 18 + r() * 10 : 46 + r() * 12, px = 70 + r() * 30, pts = [[6, 92 - r() * 8]];
    for (let x = 20; x < px; x += 14) pts.push([x, lerp(pts[0][1], top, (x - 6) / (px - 6)) + (r() - 0.5) * 14]); pts.push([px, top]);
    for (let x = px + 14; x <= 150; x += 14) pts.push([x, lerp(top, 96, (x - px) / (150 - px)) + (r() - 0.5) * 12]);
    MINI.push({ hit, top, px, pts }); } }
const LINE_Y = 38;
const P6 = mk('pn', '<div class="t">your sell · at your best guess of the top</div><div class="g">' + MINI.map((m, k) =>
  `<svg viewBox="0 0 156 108"><line x1="2" y1="${LINE_Y}" x2="154" y2="${LINE_Y}" stroke="#FFD27A" stroke-width="3" stroke-dasharray="7 6"/><polyline points="${m.pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${m.hit ? '#3BE07F' : '#FF6B5B'}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" style="opacity:0"/><text x="${m.px}" y="${m.hit ? 24 : 30}" font-family="Figtree" font-weight="800" font-size="30" text-anchor="middle" fill="${m.hit ? '#3BE07F' : '#FF6B5B'}" style="opacity:0">${m.hit ? '✓' : '✗'}</text></svg>`).join('') +
  '</div><div class="f">turned before your sell: <b>0</b> of 10</div><div class="src">a best guess is as likely too high as too low · worked example (odds.py)</div>');
const miniLines = [...P6.querySelectorAll('polyline')], miniMarks = [...P6.querySelectorAll('text')], p6f = P6.querySelector('.f');
const PAV = mk('av', '<div class="t">points a dart · a beginner’s aim</div>' +
  '<div class="r"><span>aim at the treble 20</span><i></i><b>0.0</b></div>' +
  '<div class="r w"><span>throw at random</span><i></i><b>0.0</b></div>' +
  '<div class="src">Tibshirani, Price &amp; Taylor, JRSS A 2011 · Kendall, The Conversation 2016</div>');
const avRows = [...PAV.querySelectorAll('.r')], avBar = avRows.map(r => r.querySelector('i')), avNum = avRows.map(r => r.querySelector('b'));
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (wrdEl) { const w = wrdEl.querySelector('.f').offsetWidth; if (w > 960) wrdEl.querySelectorAll('span').forEach(s => { s.style.fontSize = (210 * 960 / w).toFixed(1) + 'px'; }); }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
  for (const e of [P6.querySelector('.src'), PAV.querySelector('.src')]) if (e.scrollWidth > 840) e.style.fontSize = (18 * 840 / e.scrollWidth).toFixed(1) + 'px';
}
const foot = document.getElementById('foot');
foot.textContent = "Darts: Tibshirani, Price & Taylor, JRSS A 2011; Kendall, The Conversation 2016 (a beginner = darts\nspread about 6 cm). Chart: a worked example, a best guess is a coin flip (odds.py). Not financial advice.";
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };

function updateUI(tt) {
  SH = shAt(tt); YMIN = SH0 ? 540 + 160 * SH / SH0 : 540;
  updateCaption(tt);
  if (wrdEl) { const u = seg(tt, T.wordOut, T.wordOut + 0.42); place(wrdEl, W / 2, 318 - 150 * eio(u), 1 - u, 1 - 0.32 * eio(u)); }
  foot.style.opacity = (0.9 * seg(tt, 0.8, 1.4) * (1 - 0.5 * seg(tt, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  const yp = you.position;
  putW(youTag, proj(yp.x, 1.05, yp.z + 0.35), Math.max(win(tt, -1, T.between, 0.01, 0.2), win(tt, T.maybe1 + 0.5, DUR + 1, 0.3, 0.1)), 1);
  // the cover: the 5, the treble 20 (the biggest score), the 1 (beat 2), then the 1 and the 5 either side of the 20
  putW(pts5, projB(-60, 150), win(tt, 0.3, T.beat2 - 0.1, 0.08, 0.15), pop(tt, 0.3));
  putW(t60, projB(0, 268), win(tt, T.biggest, T.one1 - 0.15, 0.15, 0.2), pop(tt, T.biggest));
  putW(pts1, projB(70, 150), win(tt, T.beat2, T.between, 0.06, 0.25), pop(tt, T.beat2));
  putW(tag1, projB(66, 200), win(tt, T.one1, T.turn + 0.2, 0.12, 0.25), pop(tt, T.one1));
  putW(tag5, projB(-66, 200), win(tt, T.five1, T.turn + 0.2, 0.12, 0.25), pop(tt, T.five1));
  // the turn
  setTxt(chipA, tt < T.b6 ? 'every time you trade' : 'your best guess of the top');
  put(chipA, W / 2, 472, Math.max(win(tt, T.aim2, T.why + 0.4, 0.2, 0.25), win(tt, T.guess, T.rehook - 0.1, 0.2, 0.2)), pop(tt, tt < T.b6 ? T.aim2 : T.guess));
  putW(topTag, projB(0, 150), Math.max(win(tt, T.trade2 - 0.25, T.why + 0.5, 0.2, 0.25), win(tt, T.top5, T.b6 + 0.1, 0.2, 0.25)), pop(tt, tt < T.b5 ? T.trade2 - 0.25 : T.top5));
  putW(dropTag, projB(118, -40), Math.max(win(tt, T.trade2 + 0.35, T.why + 0.5, 0.2, 0.25), win(tt, T.drop, T.b6 + 0.1, 0.2, 0.25)), pop(tt, tt < T.b5 ? T.trade2 + 0.35 : T.drop));
  // here's why: aim at the treble 20, a finger's width off, the 1
  putW(aimTag, projB(0, 168), win(tt, T.miss, T.finger4, 0.2, 0.2), pop(tt, T.miss));
  putW(fingerTag, projB(12, 76), win(tt, T.finger4, T.hit4 + 0.1, 0.2, 0.2), pop(tt, T.finger4));
  putW(oneTag, projB(30, 140), win(tt, T.hit4 + 0.04, T.b5 - 0.05, 0.08, 0.25), pop(tt, T.hit4 + 0.04));
  // ten little charts
  { const o = win(tt, T.guess - 0.1, T.rehook - 0.05, 0.25, 0.25); let nTurned = 0;
    miniLines.forEach((e, k) => { const t0 = T.guess + 0.1 + k * 0.08; e.style.opacity = seg(tt, t0, t0 + 0.2).toFixed(2); });
    miniMarks.forEach((e, k) => { const t0 = T.half + k * 0.12; const on = tt >= t0; e.style.opacity = on ? '1' : '0'; if (on && !MINI[k].hit) nTurned++; });
    const fh = tt >= T.first ? 'half the time, it <b>turns first</b>' : `turned before your sell: <b>${nTurned}</b> of 10`; if (p6f.innerHTML !== fh) p6f.innerHTML = fh;
    put(P6, W / 2, 1300, o, pop(tt, T.guess - 0.1)); }
  // rehook: the pro, 180, a finger's width
  putW(proTag, proj(pro.position.x, 1.25, pro.position.z + 0.3), win(tt, T.pros - 0.2, T.treble7 + 0.2, 0.2, 0.2), pop(tt, T.pros - 0.2));
  put(rehookChip, W / 2, 412, win(tt, T.pros, T.b8 - 0.05, 0.18, 0.2), pop(tt, T.pros));
  putW(hit180, projB(0, 205), win(tt, T.t20b + 0.05, T.only, 0.1, 0.25), pop(tt, T.t20b + 0.05, 0.4));
  putW(onlyTag, projB(0, 68), win(tt, T.only, T.b9 - 0.1, 0.2, 0.2), pop(tt, T.only));
  // the averages: a beginner's aim at the treble 20 against throwing at random
  { const o = win(tt, T.beginner9, T.b11 - 0.05, 0.25, 0.25), a = eo(seg(tt, T.averages, T.ten + 0.15)), b = eo(seg(tt, T.random, T.n13 + 0.15));
    setTxt(avNum[0], (10.2 * a).toFixed(1)); setTxt(avNum[1], (12.8 * b).toFixed(1));
    avBar[0].style.width = (330 * 10.2 / 12.8 * a + 4).toFixed(0) + 'px'; avBar[1].style.width = (330 * b + 4).toFixed(0) + 'px'; avRows[1].style.opacity = seg(tt, T.throw10 - 0.1, T.throw10 + 0.2).toFixed(2);
    put(PAV, W / 2, 1300, o, pop(tt, T.beginner9) * (1 + 0.05 * win(tt, T.n13, T.n13 + 0.3, 0.08, 0.2))); }
  // the laugh, then you aim at the top
  putW(ha1, proj(f1.position.x, 2.45, f1.position.z), win(tt, T.laugh, T.then11, 0.12, 0.2), pop(tt, T.laugh));
  putW(ha2, proj(landlord.position.x, 2.5, landlord.position.z), win(tt, T.laugh + 0.25, T.then11, 0.12, 0.2), pop(tt, T.laugh + 0.25));
  putW(b60, proj(f2.position.x, 2.35, f2.position.z), win(tt, T.beginner11, T.then11 - 0.1, 0.15, 0.2), pop(tt, T.beginner11));
  putW(sellTag, projB(-150, 122), win(tt, T.aim11, T.b12 - 0.1, 0.15, 0.2), pop(tt, T.aim11));
  putW(turnTag, projB(118, -40), win(tt, T.top11 + 0.3, T.b12, 0.15, 0.2), pop(tt, T.top11 + 0.3));
  if (lcard) { lL2.style.opacity = seg(tt, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(tt, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 800, seg(tt, T.maybe1, T.maybe1 + 0.3), pop(tt, T.maybe1)); }
}

// ───────────────────────── one frame
const throwPose = (tt, t0) => { const a = seg(tt, t0 - 0.35, t0 - 0.05), b = seg(tt, t0 - 0.05, t0 + 0.12), c = seg(tt, t0 + 0.12, t0 + 0.6); return -1.2 * eio(a) * (1 - eo(b)) + 1.9 * eo(b) * (1 - eio(c)) + (b > 0 ? 0 : 0); };
function renderAt(tt) {
  t = tt;
  const s = skyAt(tt), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  winMat.emissiveIntensity = 0.15 + 0.9 * night; boardLamp.intensity = 6 + 10 * night;
  FL.forEach((f, i) => { const k = 0.65 + 0.35 * Math.sin(tt * 2.2 + f.ph); f.m.material.color.copy(f.c).multiplyScalar(0.55 + 0.45 * k + 0.6 * night); });
  BAUB.forEach((m, i) => { m.material.emissiveIntensity = 0.25 + 0.5 * night + 0.2 * Math.sin(tt * 3 + i); });
  treeStar.rotation.y = 0.3 * Math.sin(tt * 0.9);

  // you: a throw on frame 0, the throw at beat 2, the throw a finger's width off (seen on the board), standing aside for the pro, the aim at the top
  { let x = YOU[0], z = YOU[1]; const aside = win(tt, T.pros - 0.6, T.b9 + 0.5, 0.5, 0.6); x = lerp(YOU[0], -1.0, eio(aside)); z = lerp(YOU[1], 3.85, eio(aside));
    you.position.set(x, 0, z); you.rotation.y = Math.PI / 2 + 0.12 - 0.55 * eio(aside);
    const thr = Math.min(1, throwPose(tt, -0.42 + 0.42) + 0, 1), a1 = throwPose(tt, D1.t0 + 0.0), a2 = throwPose(tt, D2.t0);
    const aimUp = win(tt, T.aim11 - 0.2, T.maybe1 + 0.3, 0.3, 0.5);
    youArm.rotation.z = 0.25 + (tt < 0.5 ? 1.75 * (1 - seg(tt, -0.1, 0.45)) : 0) + a2 + 1.55 * eio(aimUp) - 0.3 * seg(tt, T.maybe2, T.maybe2 + 0.6) * aimUp;
    you.rotation.z = 0.03 * Math.sin(tt * 1.3); const cheer = win(tt, T.biggest, T.biggest + 0.6, 0.1, 0.3);
    you.position.y = 0.06 * Math.abs(Math.sin((tt - T.biggest) * 9)) * cheer;
    ytag.position.set(x, 0.05, z); ytag.scale.setScalar(1.25 + 0.08 * Math.sin(tt * 5));
    YOU_MAT.emissiveIntensity = 0.14 + 0.45 * night; youLight.position.set(x + 0.3, 3.0, z + 0.8); youLight.intensity = 14 * night; }
  // friends: wince at beat 2, cheer for the pro, laugh at the beginner; the teal friend throws wild at "60"
  { const wince = win(tt, T.beat2, T.beat2 + 0.8, 0.05, 0.3), cheer = win(tt, T.t20b, T.t20b + 1.2, 0.1, 0.4), laugh = win(tt, T.laugh, T.then11 + 0.2, 0.1, 0.3);
    for (const [g, k] of [[f1, 0], [f2, 1]]) { const ph = g.userData.ph; g.position.y = 0.09 * Math.abs(Math.sin(tt * 10 + ph)) * Math.max(cheer, laugh * (k ? 0.2 : 1));
      g.rotation.z = -0.18 * wince + 0.12 * laugh * Math.sin(tt * 14 + ph) * (k ? 0.2 : 1); g.rotation.y = g.userData.ry + 0.25 * Math.sin(tt * 0.7 + ph) * 0.4; }
    const f2throw = throwPose(tt, D4.t0); f2Arm.rotation.z = 0.25 + f2throw * 1.1;
    { const d = eio(seg(tt, T.b4, T.b4 + 1.6)), w = eio(win(tt, T.b11 - 0.9, T.then11 - 0.1, 0.8, 0.7)); f2.position.x = lerp(lerp(1.55, 2.4, d), 1.3, w); f2.position.z = lerp(lerp(4.6, 5.0, d), 3.35, w);
      const l = eio(win(tt, T.b11 - 1.0, T.then11 + 0.2, 0.8, 0.6)); f1.position.x = lerp(lerp(-1.15, -1.9, d), -1.05, l); f1.position.z = lerp(lerp(4.3, 4.6, d), 4.5, l); } }
  // the pro walks in, throws three, steps back
  { const inn = win(tt, T.rehook - 0.5, T.b9 + 0.2, 0.75, 0.9); pro.position.set(lerp(3.2, PRO[0], eio(inn)), 0, lerp(4.4, PRO[1], eio(inn))); pro.visible = inn > 0.001;
    pro.rotation.y = Math.PI / 2 + (inn < 1 && tt < T.pros ? -0.9 * (1 - inn) : 0) + (tt > T.b9 ? 0.9 * seg(tt, T.b9, T.b9 + 0.6) : 0);
    proArm.rotation.z = 0.25 + PD.reduce((acc, d) => acc + throwPose(tt, d.t0), 0); }
  // the landlord carries drinks along the garden
  { const p = (() => { if (tt <= LL[0][0]) return [LL[0][1], LL[0][2], 1]; for (let i = 0; i < LL.length - 1; i++) { const a = LL[i], b = LL[i + 1]; if (tt <= b[0]) { const u = (tt - a[0]) / (b[0] - a[0]); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), 1]; } } return [LL[LL.length - 1][1], LL[LL.length - 1][2], 0]; })();
    const back2 = seg(tt, T.b11 - 1.4, T.laugh - 0.1); const lx = lerp(p[0], -0.6, back2), lz = lerp(p[1], 5.6, back2);
    landlord.position.set(lx, p[2] && back2 < 0.99 ? Math.abs(Math.sin(tt * 9)) * 0.06 : 0, lz); landlord.rotation.y = back2 > 0.5 ? 1.7 : (tt < 3.4 ? Math.PI - 0.4 : 2.2); }
  sitters.forEach((g, i) => { g.rotation.z = 0.03 * Math.sin(tt * 1.4 + i); g.position.y = 0.04 * Math.abs(Math.sin(tt * 3 + i)) * win(tt, T.t20b, T.t20b + 1, 0.1, 0.4); });

  // the board: the treble 20 glow, the 1 and 5, the aim mark, the finger ring, the best spot (lower left of the bull)
  { const g20 = Math.max(win(tt, T.biggest, T.beat2 - 0.1, 0.12, 0.3) * (0.55 + 0.25 * Math.sin(tt * 9)), 0.65 * win(tt, T.t20a, T.width4, 0.15, 0.25), 0.7 * win(tt, T.t20b - 0.1, T.only + 0.4, 0.1, 0.3));
    t20Glow.material.opacity = g20;
    seg1.material.opacity = 0.62 * Math.max(win(tt, T.one1, T.turn + 0.1, 0.06, 0.3), win(tt, T.beat2, T.beat2 + 0.5, 0.04, 0.3), win(tt, T.hit4 + 0.04, T.hit4 + 0.7, 0.04, 0.3));
    seg5.material.opacity = 0.62 * Math.max(win(tt, T.five1, T.turn + 0.1, 0.06, 0.3), win(tt, 0.3, 0.8, 0.04, 0.3));
    const ao = win(tt, T.miss, T.hit4 + 0.4, 0.15, 0.25); aimG.visible = ao > 0.01; aimG.children.forEach(m => { m.material.opacity = ao; }); aimG.scale.setScalar(1 + 0.12 * Math.sin(tt * 6));
    fRing.material.opacity = Math.max(0.9 * win(tt, T.finger4, T.hit4 + 0.3, 0.15, 0.25), 0.95 * win(tt, T.only, T.b9 + 0.1, 0.15, 0.3)); fRing.scale.setScalar(1 + 0.06 * Math.sin(tt * 5));
    bestGlow.material.opacity = 0.5 * win(tt, T.target, DUR + 1, 0.4, 0.1) * (0.8 + 0.2 * Math.sin(tt * 4)); }
  // the chart across the board: at the turn, again on "a chart's top", and when you aim at the top
  { const o1 = win(tt, T.aim2 - 0.1, T.why + 0.6, 0.1, 0.35), o2 = win(tt, T.chart - 0.1, T.b6 + 0.2, 0.1, 0.35), o3 = win(tt, T.then11 - 0.05, T.b12 + 0.1, 0.1, 0.35);
    if (o1 > 0.01) drawChart(T.aim2 - 0.05, T.trade2 - 0.1, T.trade2 + 0.55, o1);
    else if (o2 > 0.01) drawChart(T.chart - 0.05, T.top5 + 0.05, T.drop + 0.35, o2);
    else if (o3 > 0.01) drawChart(T.then11 + 0.05, T.top11, T.top11 + 0.55, o3);
    else drawChart(0, 1, 2, 0);
    const so = win(tt, T.aim11, T.b12 + 0.1, 0.15, 0.3); sellBar.visible = so > 0.01; sellBar.material.opacity = so * (0.75 + 0.25 * Math.sin(tt * 8)); }
  // darts
  for (const d of DARTS) { const p = dartAt(d, tt); d.m.visible = !!p; if (!p) continue; d.m.position.set(...p[0]); _dv.set(...p[1]); _dq.setFromUnitVectors(_z, _dv); d.m.quaternion.copy(_dq); d.m.scale.setScalar(Math.max(0.001, 1.2 * p[2])); }
  // dots: the beginner's spray, then darts at random
  { const so = win(tt, T.beginner9 - 0.05, T.b11 - 0.1, 0.1, 0.3), ro = win(tt, T.random - 0.05, T.b11 - 0.1, 0.1, 0.3); let nr = 0;
    SPRAY.forEach((p, i) => { const t0 = T.beginner9 + i * (T.ten - T.beginner9 + 0.2) / NDOT, a = back(seg(tt, t0, t0 + 0.22)) * so * (1 - 0.55 * ro); const v = bw(p[0], p[1], 0.03);
      _m4.compose(_p.set(...v), _q.identity(), _s.setScalar(Math.max(0.0001, a))); sprayM.setMatrixAt(i, _m4); dotRim.setMatrixAt(nr++, _m4.compose(_p.set(v[0], v[1], v[2] - 0.002), _q.identity(), _s.setScalar(Math.max(0.0001, a)))); });
    RAND.forEach((p, i) => { const t0 = T.random + i * (T.n13 - T.random + 0.2) / NDOT, a = back(seg(tt, t0, t0 + 0.22)) * ro; const v = bw(p[0], p[1], 0.031);
      _m4.compose(_p.set(...v), _q.identity(), _s.setScalar(Math.max(0.0001, a))); randM.setMatrixAt(i, _m4); dotRim.setMatrixAt(nr++, _m4.compose(_p.set(v[0], v[1], v[2] - 0.002), _q.identity(), _s.setScalar(Math.max(0.0001, a)))); });
    const po = win(tt, T.stray - 0.1, T.b9 + 0.2, 0.1, 0.3); PROD.forEach((p, i) => { const t0 = T.stray + i * 0.07, a = back(seg(tt, t0, t0 + 0.2)) * po; _m4.compose(_p.set(...bw(p[0], p[1], 0.032)), _q.identity(), _s.setScalar(Math.max(0.0001, a))); proM.setMatrixAt(i, _m4); });
    proM.visible = po > 0.005; proM.instanceMatrix.needsUpdate = true;
    sprayM.visible = so > 0.005; randM.visible = ro > 0.005; dotRim.visible = so > 0.005;
    sprayM.instanceMatrix.needsUpdate = true; randM.instanceMatrix.needsUpdate = true; dotRim.instanceMatrix.needsUpdate = true; }

  { const so = seg(tt, T.b12 - 0.7, T.b12 + 0.8); snow.visible = so > 0.001;
    if (snow.visible) { SN.forEach((f, i) => { const y = 9.5 - ((f.y0 + f.v * (tt - T.b12 + 0.7)) % 9.5); _m4.compose(_p.set(f.x + 0.25 * Math.sin(tt * f.w + f.a), y, f.z + 0.2 * Math.cos(tt * 0.7 * f.w + f.a)), _q.identity(), _s.setScalar(so)); snow.setMatrixAt(i, _m4); }); snow.instanceMatrix.needsUpdate = true; } }
  setCamera(tt);
  dome.position.copy(camera.position); stars.position.copy(camera.position);
  const S2 = Math.min(60, Math.max(10, camD * 0.9));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 120, camTg.y + sd[1] * 120, camTg.z + sd[2] * 120);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(tt);
}
const _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3();
window.camCheck = () => {
  const boxes = [[-15, 15, -6.2, 0.05, 0, 11, 'pub wall'], [-1.1, 1.1, 0.0, 0.4, 0.9, 3.1, 'cabinet'], [-3.2, -1.3, 0.8, 2.7, 0, 3.0, 'tree']];
  for (const x of [-2.9, 2.9]) boxes.push([x - 0.15, x + 0.15, 4.75, 5.05, 0, 3.3, 'pole']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const tt = f / 30; setCamera(tt); const c = camera.position; let hit = null;
    const bx = boxes.slice(); for (const g of [you, f1, f2, pro, landlord, ...sitters]) if (g.visible !== false) bx.push([g.position.x - 0.35, g.position.x + 0.35, g.position.z - 0.35, g.position.z + 0.35, 0, 1.9, 'person']);
    for (const [x0, x1, z0, z1, y0, y1, nm] of bx) if (c.x > x0 - 0.3 && c.x < x1 + 0.3 && c.z > z0 - 0.3 && c.z < z1 + 0.3 && c.y > y0 - 0.3 && c.y < y1 + 0.3) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N',
  darts: DARTS.map(d => [r3(d.t0), r3(d.t1)]),
  spray: SPRAY.map((p, i) => r3(T.beginner9 + i * (T.ten - T.beginner9 + 0.2) / NDOT)).filter((x, i) => i % 6 === 0),
  rand: RAND.map((p, i) => r3(T.random + i * (T.n13 - T.random + 0.2) / NDOT)).filter((x, i) => i % 6 === 0),
  minis: MINI.map((m, k) => [r3(T.half + k * 0.12), m.hit]),
  sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 210px Figtree', '900 96px Figtree', '800 128px Figtree', '800 92px Figtree', '700 70px Figtree', '700 66px Figtree', '800 120px Figtree', '800 80px Figtree', '700 80px Figtree', '800 64px Figtree', '900 112px Fraunces', '900 92px Fraunces', '900 150px Fraunces', '900 80px Fraunces', '700 22px Inter', '500 18px Inter', '700 21px Inter', '700 24px Inter', '800 46px Figtree', '800 44px Figtree', '700 34px Figtree', '800 40px JBM', '800 58px JBM', '700 30px Figtree', '800 30px Figtree', '700 38px Figtree'].map(f => document.fonts.load(f)))).then(() => { drawCanvases(); fitHook(); renderAt(0); window.__ready = true; });
