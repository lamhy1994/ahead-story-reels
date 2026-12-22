// It'll Even Out (episode 87, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a corner café, its counter under a giant chalkboard. You and your friend toss a coin for the coffees,
// and the board keeps the score. At the turn the chalk score becomes your trading account (the board turns navy); it goes back to chalk
// whenever the story is about the coffees again: ten years of daily tosses, a hundred accounts with no edge, a year of coffees, a year of trades.
// The day passes on the café as the story does: morning light, golden for the year of coffees, sunset and dusk on the last line.
import * as THREE from 'three';
import { SKIN, rng, GB, person, bushTree, lamp, house, TABLE_TOP, TABLE_LEG, TABLE_BASE, CUP_SAUCER, CAFE_CHAIR } from './kit.js';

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
const R = rng(20261222);
const OPEN = Object.assign({ words: 'quote', text: 'word', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
// text: word (21 Dec 2026) -> one giant word (WORD in script.py) holds the band from frame 0 until the first sentence ends (T.wordOut),
// then lifts away; SH eases from 160 to 0 with it, so the captions and top labels slide back up (episode 85).
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, WRD = OPEN.text === 'word' ? (TIM.word || null) : null;
const SH0 = (BAN || BRD || WRD) ? 160 : 0; let SH = SH0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                       // your friend catches the coin (tails) at 0.9; at 1.5 the board chalks up your tenth loss and the barista slides the coffees over
  even1: wt(1, 'even'), you1: wt(1, 'you'), losing1: wt(1, 'losing'), coin1: wt(1, 'coin'), coffee1: wt(1, 'coffee'), again1: wt(1, 'again'),
  turn: S(2) - 0.05, trading2: wt(2, 'trading'), account2: wt(2, 'account'), too2: wt(2, 'too'),
  why: S(3) - 0.05, why3: wt(3, 'why'), doesnt3: wt(3, "doesn't"),
  b4: S(4) - 0.05, never4: wt(4, 'never'), back4: wt(4, 'back'), each4: wt(4, 'each'), flip4: wt(4, 'flip'), where4: wt(4, 'where'),
  b5: S(5) - 0.05, flip5: wt(5, 'flip'), year5: wt(5, 'year'), half5: wt(5, 'half'), after5: wt(5, 'after'), june5: wt(5, 'june'), never5: wt(5, 'never'), evens5: wt(5, 'evens'),
  b6: S(6) - 0.05, edge6: wt(6, 'edge'), each6: wt(6, 'each'), trade6: wt(6, 'trade', 1), coin6: wt(6, 'coin'),
  rehook: S(7) - 0.05, back7: wt(7, 'back'), even7: wt(7, 'even'), once7: wt(7, 'once'), surely7: wt(7, 'surely'), comes7: wt(7, 'comes'),
  b8: S(8) - 0.05, hundred8: wt(8, 'hundred'), one8: wt(8, 'one'), four8: wt(8, 'four'), behind8: wt(8, 'behind'), whole8: wt(8, 'whole'), second8: wt(8, 'second'), half8: wt(8, 'half'),
  b9: S(9) - 0.05, flip9: wt(9, 'flip'), all9: wt(9, 'all'), year9: wt(9, 'year'), win9: wt(9, 'win'), coffee9: wt(9, 'coffee'),
  b10: S(10) - 0.05, trade10: wt(10, 'trade'), all10: wt(10, 'all'), year10: wt(10, 'year'), win10: wt(10, 'win'), bad10: wt(10, 'bad'), week10: wt(10, 'week'),
  b11: S(11) - 0.05, maybe1: wt(11, 'maybe', 0), never11: wt(11, 'never'), maybe2: wt(11, 'maybe', 1), even11b: wt(11, 'even', 1), started: wt(11, 'started'),
  end: E(11),
};
T.use = T.end + 0.3;
T.wordOut = E(1) + 0.1;                                                              // text: word -> the giant word lifts away when the first sentence ends
const shAt = t => WRD ? SH0 * (1 - eio(seg(t, T.wordOut, T.wordOut + 0.45))) : SH0;
T.catch0 = 0.9; T.pay = 2.05;                                                        // your friend catches the frame-0 toss; you hand over the money
T.toss6 = [T.each6 - 0.25, T.coin6 + 0.15]; T.toss9 = [T.flip9 - 0.2, T.year9 + 0.3];   // two more tosses: "each trade is that coin", "flip all year"
// the board: mode switches (a 0.35 s wipe each)
T.mAcct = T.trading2 - 0.12; T.mYears = T.b5 + 0.05; T.mTrade = T.b6 + 0.0; T.mGrid = T.b8 + 0.0; T.mCof = T.b9 + 0.05; T.mAcct2 = T.b10 + 0.0; T.mEnd = T.b11 + 0.5;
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
// the sun stands in front of the café (az 20-60: +z is the street side), so the facade is lit
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.3, 0xCFE8FF, 0xD2AE7C, 1.75, 0, 0, 22, 50, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.0, 0xE8D2B0, 0xC08A55, 1.55, 0, 0.1, 38, 24, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.5, 0xA98AC0, 0x8A5A44, 1.25, 0.12, 0.5, 52, 10, 0xFFB060, 50),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.6, 0x5A62B0, 0x3A2A40, 1.15, 0.65, 0.85, 48, 30, 0xFFF4D6, 30),
};
const SKY = [[0, 'DAY'], [T.b9 - 0.4, 'DAY'], [T.b9 + 1.2, 'GOLDEN'], [T.b11 - 0.2, 'GOLDEN'], [T.b11 + 1.6, 'SUNSET'], [T.end + 0.6, 'DUSK'], [DUR + 1, 'DUSK']];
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
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return { cv, g: cv.getContext('2d'), tx }; }
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const ctext = (g, s, x, y, font, col, al = 'center') => { g.font = font; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const orbM = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false, depthWrite: false });
const orb = new THREE.Mesh(new THREE.CircleGeometry(1, 28), orbM); scene.add(orb);
const haloM = new THREE.MeshBasicMaterial({ map: radial('rgba(255,255,255,0.55)', 'rgba(255,255,255,0)'), transparent: true, fog: false, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending });
const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), haloM); scene.add(halo);

// ───────────────────────── the café: a two-storey corner building (facade at z = -6.2), the café at street level, a wooden terrace in front
const WZ = -6.2, CX0 = -6.8, CX1 = 0.6, CZ = -4.4, CH = 1.05;                         // facade; counter from CX0 to CX1 at depth CZ, height CH
const BX = -2.0, BY = 4.6, BZ = WZ + 0.13, BW = 5.2, BH = 4.4;                         // the big chalkboard over the counter (canvas 1040 x 880: 200 px a metre)
const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xD6CFBF })); ground.receiveShadow = true; scene.add(ground);
const wb = new GB(), wbNS = new GB();
// pavement slabs, the terrace deck (planks), the road in front
for (let i = -16; i < 14; i++) for (let k = 0; k < 4; k++) wb.box(1.96, 0.02, 1.96, (i + k) & 1 ? 0xDCD5C6 : 0xD2CBBB, i * 2 + 1, 0.01, k * 2);
wb.box(14.2, 0.06, 10.2, 0xB98B5E, -2.2, 0.03, -1.1); for (let z = -6.0; z < 4.0; z += 0.42) wb.box(14.2, 0.065, 0.03, 0x9A7048, -2.2, 0.035, z);
wb.box(80, 0.03, 7.0, 0x5E6168, 0, 0.015, 11.6); for (let x = -38; x < 40; x += 4) wb.box(2.0, 0.035, 0.18, 0xF2EEE2, x, 0.02, 11.6); wb.box(80, 0.12, 0.3, 0xBDB6A6, 0, 0.06, 8.0);
// the facade: cream render, a dark green shopfront band at street level, upper-floor windows, a cornice
wbNS.box(24, 10.4, 0.5, 0xF1E6D0, -1.5, 5.2, WZ - 0.25);
wb.box(9.4, 2.5, 0.12, 0x2F5E52, -3.1, 1.25, WZ + 0.06);                                // the wall behind the counter (dark green)
wb.box(24.2, 0.36, 0.7, 0xE2D4B8, -1.5, 10.25, WZ - 0.1); wb.box(24.2, 0.22, 0.6, 0xE2D4B8, -1.5, 7.62, WZ - 0.1);
for (const x of [-11.2, -9.3, -7.4, 2.6, 4.5, 6.4, 8.3]) { wb.box(1.2, 1.5, 0.1, 0xE8DCC4, x, 8.8, WZ + 0.02); wb.box(0.96, 1.26, 0.12, 0x3A4458, x, 8.8, WZ + 0.03); wb.box(1.4, 0.12, 0.3, 0xD8CBB0, x, 8.0, WZ + 0.1); }
for (const x of [-4.4, -2.6, -0.8]) { wb.box(1.2, 1.5, 0.1, 0xE8DCC4, x, 8.85, WZ + 0.02); wb.box(0.96, 1.26, 0.12, 0x3A4458, x, 8.85, WZ + 0.03); }
// the café door and a big window to the right of the counter, a menu panel and a window to the left
wb.box(1.5, 2.6, 0.14, 0xE8DCC4, 2.2, 1.3, WZ + 0.05); wb.box(1.2, 2.35, 0.16, 0x23413A, 2.2, 1.18, WZ + 0.06); wb.box(0.08, 0.5, 0.06, 0xE2B24A, 1.75, 1.15, WZ + 0.16);
wb.box(3.6, 2.4, 0.12, 0xE8DCC4, 5.1, 1.6, WZ + 0.05); wb.box(3.3, 2.1, 0.14, 0x9CC7D8, 5.1, 1.6, WZ + 0.06); wb.box(0.1, 2.1, 0.16, 0xE8DCC4, 5.1, 1.6, WZ + 0.07);
wb.box(3.0, 2.3, 0.12, 0xE8DCC4, -9.6, 1.55, WZ + 0.05); wb.box(2.7, 2.0, 0.14, 0x9CC7D8, -9.6, 1.55, WZ + 0.06);
// the counter: wood top, green front, a brass foot rail; the espresso machine, the till, a glass case of pastries, cups
wb.box(CX1 - CX0, 0.08, 1.06, 0x7A4A2A, (CX0 + CX1) / 2, CH, CZ); wb.box(CX1 - CX0 - 0.08, CH - 0.06, 0.96, 0x2F6F62, (CX0 + CX1) / 2, (CH - 0.06) / 2, CZ);
for (let x = CX0 + 0.5; x < CX1 - 0.2; x += 0.9) wb.box(0.06, CH - 0.2, 0.02, 0x3E8576, x, (CH - 0.06) / 2, CZ + 0.49);
wb.cyl(0.03, 0.03, CX1 - CX0 - 0.3, 6, 0xC9A23A, (CX0 + CX1) / 2, 0.22, CZ + 0.62, 0, 0, Math.PI / 2);
{ const x = -3.5, y = CH + 0.04; wb.box(0.95, 0.62, 0.55, 0xC9CED6, x, y + 0.31, CZ - 0.18); wb.box(0.97, 0.1, 0.57, 0x8A8F96, x, y + 0.62, CZ - 0.18); wb.box(0.7, 0.12, 0.05, 0x2A2E36, x, y + 0.42, CZ + 0.1);
  for (const dx of [-0.22, 0.22]) { wb.cyl(0.05, 0.05, 0.12, 8, 0x2A2E36, x + dx, y + 0.24, CZ + 0.14); wb.box(0.04, 0.03, 0.22, 0x2A2E36, x + dx, y + 0.24, CZ + 0.3); }
  for (let k = 0; k < 4; k++) wb.cyl(0.06, 0.05, 0.1, 8, 0xFAF6EE, x - 0.33 + k * 0.22, y + 0.73, CZ - 0.25); }
wb.box(0.42, 0.28, 0.4, 0x3A3F48, -0.1, CH + 0.18, CZ - 0.05); wb.box(0.36, 0.22, 0.04, 0x8FDCFF, -0.1, CH + 0.36, CZ + 0.13, -0.4, 0, 0);
wb.box(1.6, 0.55, 0.7, 0xCFEFFF, -5.6, CH + 0.3, CZ - 0.05); wb.box(1.64, 0.05, 0.74, 0x8A8F96, -5.6, CH + 0.58, CZ - 0.05);
{ const pc = [0xE8A23A, 0xC9762E, 0xF2D27A, 0xD9664A, 0xE8C46A, 0x9A6A44]; for (let k = 0; k < 6; k++) wb.ball(0.1, 0, pc[k], -6.15 + k * 0.22, CH + 0.16, CZ - 0.05 + (k % 2) * 0.12, 1.3, 0.7, 1); }
// shelves of cups and jars on the green wall, a chalk tray under the board
for (const y of [1.15, 1.75]) { wb.box(6.0, 0.06, 0.32, 0x7A4A2A, -2.6, y, WZ + 0.22); for (let k = 0; k < 13; k++) { const c = [0xFAF6EE, 0xE2B24A, 0xFAF6EE, 0xC8423A, 0x9CC7D8][k % 5]; wb.cyl(0.08, 0.07, 0.18, 8, c, -5.3 + k * 0.45, y + 0.12, WZ + 0.22); } }
wb.box(BW + 0.2, 0.08, 0.2, 0x7A4A2A, BX, BY - BH / 2 - 0.2, BZ + 0.08);
// the board frame (wood), and a pendant lamp row over the counter
wb.box(BW + 0.34, BH + 0.34, 0.14, 0x6B4428, BX, BY, BZ - 0.06);
for (const x of [-6.1, 1.25]) { wbNS.cyl(0.015, 0.015, 1.6, 4, 0x3A3E46, x, 6.4, CZ - 0.3); }
// terrace: planters with small trees at the corners
for (const [x, z] of [[-9.0, 3.6], [4.6, 3.6]]) { wb.box(1.2, 0.6, 1.2, 0x9A6A44, x, 0.3, z); }
const wbm = wb.mesh(); scene.add(wbm); const wbnm = wbNS.mesh(); wbnm.castShadow = false; scene.add(wbnm);
{ const tr = rng(87011); for (const [x, z] of [[-9.0, 3.6], [4.6, 3.6]]) { const b = bushTree(2.8, tr); b.position.set(x, 0.55, z); scene.add(b); }
  for (const [x, z] of [[-13.5, 7.0], [9.5, 7.0], [-24, 7.2], [20, 7.2]]) { const b = bushTree(4.4 + tr() * 1.0, tr); b.position.set(x, 0, z); scene.add(b); }
  for (const [x, w, h, c] of [[-19.5, 8, 9.5, 0xC97E5A], [14.5, 8, 8.6, 0x8FB7C9], [-28, 9, 11, 0xE0A65A], [23.5, 9, 10, 0xB8644A]]) { const m = house(w, h, 7, { color: c, rand: tr, front: 1, shop: true }); m.position.set(x, 0, -7.5); scene.add(m); }
  for (const x of [-7.5, 5.5]) { const l = lamp(5.6); l.position.set(x, 0, 7.4); l.rotation.y = Math.PI / 2; scene.add(l); } }
// the shop sign over the board
const SIGN = canvasTex(1040, 140);
const signM = new THREE.Mesh(new THREE.PlaneGeometry(BW + 0.3, 0.7), new THREE.MeshLambertMaterial({ map: SIGN.tx })); signM.position.set(BX, 7.22, WZ + 0.12); scene.add(signM);
const SIGN0 = canvasTex(1040, 140);                                              // the sign without its name: on the cover the first caption words sit on it
function drawSign() { { const g = SIGN0.g; g.fillStyle = '#23413A'; rrect(g, 0, 0, 1040, 140, 26); g.fill(); g.strokeStyle = '#E2B24A'; g.lineWidth = 8; rrect(g, 10, 10, 1020, 120, 20); g.stroke(); SIGN0.tx.needsUpdate = true; } const g = SIGN.g; g.fillStyle = '#23413A'; rrect(g, 0, 0, 1040, 140, 26); g.fill(); g.strokeStyle = '#E2B24A'; g.lineWidth = 8; rrect(g, 10, 10, 1020, 120, 20); g.stroke(); ctext(g, 'THE CORNER CUP', 520, 74, '900 82px Figtree', '#FFE7A8'); SIGN.tx.needsUpdate = true; }
const MENU = canvasTex(400, 480);
const menuM = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.8), new THREE.MeshLambertMaterial({ map: MENU.tx })); menuM.position.set(-6.0, 4.3, WZ + 0.1); scene.add(menuM);
function drawMenu() { const g = MENU.g; g.fillStyle = '#2A2E36'; g.fillRect(0, 0, 400, 480); g.strokeStyle = '#E2B24A'; g.lineWidth = 8; g.strokeRect(8, 8, 384, 464); ctext(g, 'COFFEE', 200, 66, '900 54px Figtree', '#FFE7A8');
  [['Espresso', '3'], ['Flat white', '4'], ['Latte', '4'], ['Mocha', '5'], ['Tea', '3']].forEach(([a, b], i) => { ctext(g, a, 34, 150 + i * 66, '700 36px Figtree', '#F4F0E2', 'left'); ctext(g, b, 366, 150 + i * 66, '800 36px JBM', '#FFC84A', 'right'); }); MENU.tx.needsUpdate = true; }
// pendant lamps (their bulbs glow at dusk)
const LAMP_M = new THREE.MeshBasicMaterial({ color: 0xFFE9B8, toneMapped: false });
{ const lb = new GB(), sh = new GB(); for (const x of [-6.1, 1.25]) { sh.cone(0.3, 0.26, 10, 0x23413A, x, 5.55, CZ - 0.3); lb.ball(0.1, 0, 0xFFFFFF, x, 5.4, CZ - 0.3); }
  const sm2 = sh.mesh(); sm2.castShadow = false; scene.add(sm2); scene.add(new THREE.Mesh(lb.geo(), LAMP_M)); }
const warm = new THREE.PointLight(0xFFD9A0, 0, 14, 1.2); warm.position.set(-2.4, 3.2, -2.6); scene.add(warm);
const warm2 = new THREE.PointLight(0xFFD9A0, 0, 12, 1.2); warm2.position.set(-2.0, 2.2, 1.5); scene.add(warm2);

// ───────────────────────── the chalkboard (MeshBasic: it reads the same in every light)
const CB = canvasTex(1040, 880), g = CB.g;
const boardM = new THREE.MeshBasicMaterial({ map: CB.tx, toneMapped: false, fog: false });
const boardP = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), boardM); boardP.position.set(BX, BY, BZ + 0.02); scene.add(boardP);
const boardGlow = new THREE.PointLight(0xBFD8FF, 0, 9, 1.4); boardGlow.position.set(BX, BY, BZ + 1.6); scene.add(boardGlow);

// ───────────────────────── the walks (all deterministic): your coffee score, your account, ten years of tosses, a hundred accounts, a year of trades
const step = rr => rr() < 0.5 ? 1 : -1;
const walkFrom = (rr, n, s0 = 0) => { const a = [s0]; for (let i = 0; i < n; i++) a.push(a[i] + step(rr)); return a; };
const lastZero = w => { let k = 0; for (let i = 0; i < w.length; i++) if (w[i] === 0) k = i; return k; };
// the coffee score, your side: you lost 9 of the first 12 tosses (never level after the start), the frame-0 toss makes it 10 of 13
const COF = [0]; for (const d of [-1, -1, 1, -1, -1, 1, -1, -1, 1, -1, -1, -1, -1]) COF.push(COF[COF.length - 1] + d);   // ends at -7 after 13 tosses
// your account: the same first 13 steps, back to even exactly once (between trades 30 and 36), then behind for every trade after
const ACC = (() => { const rr = rng(87001);
  for (let tries = 0; tries < 400000; tries++) {
    const w = COF.slice(); for (let i = 13; i < 100; i++) w.push(w[i] + step(rr));
    let first = -1; for (let i = 14; i <= 100; i++) if (w[i] === 0) { first = i; break; }
    if (first < 30 || first > 36) continue;
    let ok = true; for (let i = first + 1; i <= 100; i++) if (w[i] >= 0) { ok = false; break; }
    if (!ok) continue;
    let mx = -99, mn = 99; for (let i = first + 4; i <= 100; i++) { mx = Math.max(mx, w[i]); mn = Math.min(mn, w[i]); }
    if (mx > -2 || mn < -15 || w[100] > -7 || w[100] < -13) continue;
    w.touch = first; return w; }
  throw new Error('no account walk'); })();
// ten years of daily tosses: five never level after June (the last tie by day 181), five level again later on (the last tie after day 240)
const YEARS = (() => { const rr = rng(87002), yes = [], no = [];
  while (yes.length < 5 || no.length < 5) { const w = walkFrom(rr, 365), lz = lastZero(w); let mx = 0; for (const v of w) mx = Math.max(mx, Math.abs(v));
    if (mx > 38) continue;
    if (lz <= 181) { let far = 0; for (let i = 220; i <= 365; i++) far += Math.abs(w[i]) >= 7 ? 1 : 0; if (far > 120 && yes.length < 5) yes.push(w); }
    else if (lz > 240 && no.length < 5) no.push(w); }
  const order = [0, 1, 0, 0, 1, 1, 0, 1, 1, 0];                                       // 1 = never level after June
  let a = 0, b = 0; return order.map(o => ({ w: o ? yes[a++] : no[b++], hit: !!o })); })();
// a hundred accounts of a hundred trades with no edge: exactly 25 behind at every trade from 51 to 100
const GRID = (() => { const rr = rng(87003), yes = [], no = [];
  while (yes.length < 25 || no.length < 75) { const w = walkFrom(rr, 100); let beh = true; for (let i = 51; i <= 100; i++) if (w[i] >= 0) { beh = false; break; }
    if (beh) { if (yes.length < 25) yes.push(w); } else if (no.length < 75) no.push(w); }
  const all = yes.map(w => ({ w, hit: true })).concat(no.map(w => ({ w, hit: false }))), sh = rng(87004);
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(sh() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  return all; })();
// a year of trading after a bad week: seven losses, then a coin with no edge that never gets back to even
const YR = (() => { const rr = rng(87005);
  for (let tries = 0; tries < 200000; tries++) { const w = [0]; for (let i = 0; i < 7; i++) w.push(w[i] - 1); for (let i = 7; i < 365; i++) w.push(w[i] + step(rr));
    let mx = -99, mn = 99; for (let i = 8; i <= 365; i++) { mx = Math.max(mx, w[i]); mn = Math.min(mn, w[i]); }
    if (mx <= -4 && mn >= -34 && w[365] <= -14) return w; }
  throw new Error('no year walk'); })();

// ───────────────────────── drawing the board
const CW = 1040, CHT = 880, CHALK = '#EEEBDD', CHALK2 = 'rgba(238,235,221,0.42)', GREENBG = '#22433A', NAVY = '#0B1024', AMBER = '#F7A600', REDC = '#FF5A4E', GRNC = '#3BE08E';
const SMUDGE = []; { const rr = rng(87009); for (let i = 0; i < 26; i++) SMUDGE.push([rr() * CW, rr() * CHT, 40 + rr() * 120, 0.015 + rr() * 0.03, rr() * 3]); }
function bg(kind) {
  if (kind === 'chalk') { g.fillStyle = GREENBG; g.fillRect(0, 0, CW, CHT); for (const [x, y, r, a, ro] of SMUDGE) { g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.ellipse(x, y, r, r * 0.45, ro, 0, 7); g.fill(); } }
  else { g.fillStyle = NAVY; g.fillRect(0, 0, CW, CHT); g.strokeStyle = 'rgba(120,150,220,0.08)'; g.lineWidth = 2; for (let x = 40; x < CW; x += 80) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, CHT); g.stroke(); } for (let y = 40; y < CHT; y += 80) { g.beginPath(); g.moveTo(0, y); g.lineTo(CW, y); g.stroke(); } }
}
const line = (x0, y0, x1, y1) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
function dashed(x0, y0, x1, y1, d = [18, 14]) { g.save(); g.setLineDash(d); line(x0, y0, x1, y1); g.restore(); }
// a walk w drawn in rect [x, y, w, h] with n steps across and values lo..hi; k = how many steps are drawn (fractional = growing)
function path(w, rc, n, lo, hi, k, col, lw, from = 0) {
  const X = i => rc[0] + rc[2] * i / n, Y = v => rc[1] + rc[3] * (hi - Math.max(lo, Math.min(hi, v))) / (hi - lo);
  const kk = Math.min(k, w.length - 1); if (kk <= from) return [X(from), Y(w[from])];
  g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); g.moveTo(X(from), Y(w[from]));
  const fl = Math.floor(kk); for (let i = from + 1; i <= fl; i++) g.lineTo(X(i), Y(w[i]));
  let tx = X(fl), ty = Y(w[fl]); if (kk > fl && fl + 1 < w.length) { const f = kk - fl; tx = lerp(X(fl), X(fl + 1), f); ty = lerp(Y(w[fl]), Y(w[fl + 1]), f); g.lineTo(tx, ty); }
  g.stroke(); return [tx, ty];
}
function tally(x0, y0, n, col) {                       // n marks (fractional: the last one is being drawn), groups of five with a strike
  g.strokeStyle = col; g.lineWidth = 9; g.lineCap = 'round';
  for (let i = 0; i < Math.ceil(n - 1e-6); i++) { const f = Math.min(1, n - i), gx = x0 + Math.floor(i / 5) * 150, k = i % 5;
    if (k < 4) line(gx + k * 24, y0, gx + k * 24, y0 + 78 * f); else line(gx - 16, y0 + 66, gx - 16 + 120 * f, y0 + 66 - 54 * f); }
}
function pill(s, x, y, font, fg, bgc, padX = 26, hgt = 64) { g.font = font; const w = g.measureText(s).width + padX * 2; g.fillStyle = bgc; rrect(g, x - w / 2, y - hgt / 2, w, hgt, hgt / 2); g.fill(); ctext(g, s, x, y + 2, font, fg); return w; }
function arrowHead(x, y, ang, sz, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x, y); g.lineTo(x - sz * Math.cos(ang - 0.45), y - sz * Math.sin(ang - 0.45)); g.lineTo(x - sz * Math.cos(ang + 0.45), y - sz * Math.sin(ang + 0.45)); g.closePath(); g.fill(); }
function coinIcon(x, y, r, spin) { const sx = Math.max(0.12, Math.abs(Math.cos(spin))); g.save(); g.translate(x, y); g.scale(sx, 1); const gr = g.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r); gr.addColorStop(0, '#FFE58A'); gr.addColorStop(1, '#D89A14'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.strokeStyle = '#A86E06'; g.lineWidth = 6; g.stroke(); g.restore(); }

// the rects and scales each mode uses
const RC_T = [150, 470, 760, 330], N_T = 20, LO_T = -9, HI_T = 3;                    // the tally's little score line
const RC_A = [90, 190, 860, 560], N_A = 40, LO_A = -12, HI_A = 4;                     // your account, first look (S2-S4)
const RC_R = [90, 200, 880, 560], N_R = 100, LO_R = -15, HI_R = 5;                    // your account, a hundred trades (S6-S7)
const RC_Y = [90, 190, 880, 580], N_Y = 365, LO_Y = -36, HI_Y = 6;                    // a year of trades (S10-S11)
const accK = t => t < T.mAcct ? 13 : t < T.why3 ? lerp(13, 19, seg(t, T.mAcct + 0.3, T.why3)) : 19;     // steps of your account shown in the first look

function drawTally(t) {
  bg('chalk');
  ctext(g, 'COFFEE TOSS', CW / 2, 88, '900 84px Figtree', CHALK); ctext(g, 'LOSER PAYS', CW / 2, 158, '800 34px Inter', CHALK2);
  ctext(g, 'SAM', 86, 262, '900 50px Figtree', CHALK, 'left'); tally(250, 222, 3, CHALK);
  const nYou = 9 + seg(t, T.beat2, T.beat2 + 0.28); ctext(g, 'YOU', 86, 372, '900 50px Figtree', '#FFD27A', 'left'); tally(250, 332, nYou, '#FFD27A');
  // the score, your side, with the line where it would be level
  g.strokeStyle = CHALK2; g.lineWidth = 4; dashed(RC_T[0], RC_T[1] + RC_T[3] * HI_T / (HI_T - LO_T), RC_T[0] + RC_T[2], RC_T[1] + RC_T[3] * HI_T / (HI_T - LO_T));
  ctext(g, 'EVEN', RC_T[0] - 18, RC_T[1] + RC_T[3] * HI_T / (HI_T - LO_T), '800 30px Inter', CHALK2, 'right');
  const k = 12 + seg(t, T.beat2, T.beat2 + 0.3), tip = path(COF, RC_T, N_T, LO_T, HI_T, k, CHALK, 7);
  ctext(g, k >= 12.99 ? '−7' : '−6', tip[0] + 22, tip[1] + 6, '900 64px JBM', '#FFD27A', 'left');
}
function drawAcct(t) {                                                               // your account, first look: the same line, bigger
  bg('navy');
  ctext(g, 'YOUR ACCOUNT', CW / 2, 92, '900 76px Figtree', '#FFFFFF');
  const y0 = RC_A[1] + RC_A[3] * HI_A / (HI_A - LO_A); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 5; dashed(RC_A[0], y0, RC_A[0] + RC_A[2], y0);
  pill('START = EVEN', RC_A[0] + 150, y0 - 44, '800 30px Inter', '#0B1024', '#FFFFFF', 20, 50);
  const k = accK(t), tip = path(ACC, RC_A, N_A, LO_A, HI_A, k, AMBER, 10);
  g.fillStyle = AMBER; g.beginPath(); g.arc(tip[0], tip[1], 14, 0, 7); g.fill();
  // "back to even?": a dashed arrow from where you are up to the start line, crossed out on "doesn't"
  const a = win(t, T.why3 + 0.1, T.back4 + 0.35, 0.3, 0.3);
  if (a > 0.01) { g.globalAlpha = a; g.strokeStyle = '#FFFFFF'; g.lineWidth = 6; g.save(); g.setLineDash([16, 14]); g.beginPath(); g.moveTo(tip[0] + 10, tip[1] - 24); g.quadraticCurveTo(tip[0] + 190, tip[1] - 120, tip[0] + 220, y0 + 16); g.stroke(); g.restore();
    arrowHead(tip[0] + 222, y0 + 6, -1.35, 30, '#FFFFFF'); ctext(g, 'BACK TO EVEN?', tip[0] + 230, y0 - 62, '900 40px Figtree', '#FFFFFF');
    const x = pop(t, T.doesnt3); if (x > 0.01) { const cx = tip[0] + 160, cy = (tip[1] + y0) / 2 + 8, s = 70 * x; g.strokeStyle = REDC; g.lineWidth = 16; g.lineCap = 'round'; line(cx - s, cy - s, cx + s, cy + s); line(cx + s, cy - s, cx - s, cy + s);
      if (t > T.never4) ctext(g, 'NO PULL BACK', cx + 70, cy + 118, '900 44px Figtree', REDC); }
    g.globalAlpha = 1; }
  // each flip: a coin spins on the tip, then two arrows, 50% up and 50% down, from where you are
  const c = win(t, T.flip4 - 0.15, T.b5 + 0.2, 0.15, 0.25); if (c > 0.01) { g.globalAlpha = c; coinIcon(tip[0], tip[1] - 84, 54, (t - T.flip4) * 11); g.globalAlpha = 1; }
  const ar = win(t, T.where4 - 0.05, T.b5 + 0.2, 0.25, 0.25);
  if (ar > 0.01) { g.globalAlpha = ar; const L = 150 * eo(seg(t, T.where4 - 0.05, T.where4 + 0.35)); g.lineWidth = 9;
    g.strokeStyle = GRNC; line(tip[0] + 30, tip[1], tip[0] + 30 + L, tip[1] - L * 0.6); arrowHead(tip[0] + 30 + L, tip[1] - L * 0.6, -0.54, 32, GRNC);
    g.strokeStyle = REDC; line(tip[0] + 30, tip[1], tip[0] + 30 + L, tip[1] + L * 0.6); arrowHead(tip[0] + 30 + L, tip[1] + L * 0.6, 0.54, 32, REDC);
    ctext(g, '50%', tip[0] + 70 + L, tip[1] - L * 0.6 - 26, '900 50px JBM', GRNC, 'left'); ctext(g, '50%', tip[0] + 70 + L, tip[1] + L * 0.6 + 26, '900 50px JBM', REDC, 'left');
    ctext(g, 'FROM WHERE YOU ARE', CW / 2, 806, '800 36px Inter', 'rgba(255,255,255,0.85)'); g.globalAlpha = 1; }
}
function drawYears(t) {                                                              // ten years of coffee tosses, one a day
  bg('chalk');
  ctext(g, 'TEN YEARS OF COFFEE TOSSES', CW / 2, 66, '900 52px Figtree', CHALK); ctext(g, 'ONE TOSS A DAY', CW / 2, 118, '800 30px Inter', CHALK2);
  const x0 = 150, x1 = 1000, top = 160, hh = 62, xJ = x0 + (x1 - x0) * 181 / 365, hl = seg(t, T.half5, T.half5 + 0.3), jl = eo(seg(t, T.after5, T.june5 + 0.3)), gl = seg(t, T.never5, T.never5 + 0.4);
  YEARS.forEach((yr, i) => { const yy = top + i * hh, mid = yy + hh * 0.5, sc = (hh * 0.46) / 30, k = 365 * eo(seg(t, T.mYears + 0.15 + i * 0.07, T.mYears + 1.25 + i * 0.07));
    const dim = yr.hit ? 1 : 1 - 0.45 * hl;
    if (yr.hit && gl > 0) { g.fillStyle = `rgba(247,166,0,${0.28 * gl})`; g.fillRect(xJ, yy + 4, x1 - xJ, hh - 8); }
    if (yr.hit && hl > 0) { g.strokeStyle = `rgba(255,210,122,${hl})`; g.lineWidth = 4; g.strokeRect(x0 - 8, yy + 3, x1 - x0 + 16, hh - 6); }
    g.globalAlpha = dim; g.strokeStyle = 'rgba(238,235,221,0.6)'; g.lineWidth = 2.5; dashed(x0, mid, x1, mid, [8, 8]);
    ctext(g, 'YEAR ' + (i + 1), x0 - 18, mid, '800 22px Inter', CHALK2, 'right');
    path(yr.w, [x0, mid - 28, x1 - x0, 56], 365, -21, 21, k, yr.hit && gl > 0 ? '#FFD27A' : CHALK, 4.5);
    g.globalAlpha = 1; });
  const yb = top + 10 * hh + 26; ctext(g, 'JAN', x0, yb, '800 26px Inter', CHALK2); ctext(g, 'DEC', x1, yb, '800 26px Inter', CHALK2);
  if (jl > 0) { g.strokeStyle = '#FFD27A'; g.lineWidth = 6; line(xJ, top - 6, xJ, top - 6 + (10 * hh + 12) * jl); ctext(g, 'JULY', xJ, yb, '900 30px Inter', '#FFD27A'); }
  if (gl > 0) { g.globalAlpha = gl; pill('5 OF 10 YEARS: NO TIE AFTER JUNE', CW / 2, CHT - 44, '900 36px Figtree', '#1C1300', AMBER, 26, 62); g.globalAlpha = 1; }
}
// your account, a hundred trades: drawn trade by trade as the coin is tossed, back to even once, then behind
const tradeK = t => { const a = T.mTrade + 0.3, b = T.coin6 + 0.35, c = T.once7, d = T.surely7 + 0.1;
  return t < b ? lerp(0, ACC.touch - 6, seg(t, a, b)) : t < c ? lerp(ACC.touch - 6, ACC.touch, seg(t, T.back7 - 0.25, c)) : lerp(ACC.touch, 64, seg(t, c + 0.25, d)); };
function drawTrade(t) {
  bg('navy');
  ctext(g, '100 TRADES · NO EDGE', CW / 2, 78, '900 64px Figtree', '#FFFFFF');
  const sub = seg(t, T.coin6 - 0.1, T.coin6 + 0.2); if (sub > 0) { g.globalAlpha = sub; ctext(g, 'EVERY TRADE: A COIN TOSS', CW / 2, 140, '800 32px Inter', '#FFD27A'); g.globalAlpha = 1; }
  const y0 = RC_R[1] + RC_R[3] * HI_R / (HI_R - LO_R); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 5; dashed(RC_R[0], y0, RC_R[0] + RC_R[2], y0);
  pill('START = EVEN', RC_R[0] + 140, y0 - 42, '800 28px Inter', '#0B1024', '#FFFFFF', 18, 46);
  ctext(g, 'TRADE 1', RC_R[0], RC_R[1] + RC_R[3] + 34, '800 26px Inter', 'rgba(255,255,255,0.6)', 'left'); ctext(g, '100', RC_R[0] + RC_R[2], RC_R[1] + RC_R[3] + 34, '800 26px Inter', 'rgba(255,255,255,0.6)', 'right');
  const k = tradeK(t), tip = path(ACC, RC_R, N_R, LO_R, HI_R, k, AMBER, 9);
  g.fillStyle = AMBER; g.beginPath(); g.arc(tip[0], tip[1], 12, 0, 7); g.fill();
  // back to even, once
  const e = win(t, T.once7 - 0.05, T.b8 + 0.3, 0.12, 0.3); if (e > 0.01) { const X = RC_R[0] + RC_R[2] * ACC.touch / N_R, rr2 = 26 + 40 * seg(t, T.once7, T.once7 + 0.45);
    g.globalAlpha = e * (1 - 0.6 * seg(t, T.once7 + 0.3, T.once7 + 0.8)); g.strokeStyle = GRNC; g.lineWidth = 8; g.beginPath(); g.arc(X, y0, rr2, 0, 7); g.stroke(); g.globalAlpha = e;
    pill('EVEN!', X, y0 - 92, '900 44px Figtree', '#06281A', GRNC, 22, 66); g.globalAlpha = 1; }
  // "surely it comes back?": a dotted hope from where you are up to the start line
  const h = win(t, T.surely7 - 0.05, T.b8 + 0.25, 0.25, 0.25); if (h > 0.01) { g.globalAlpha = h; g.strokeStyle = '#FFD27A'; g.lineWidth = 7; g.save(); g.setLineDash([4, 16]); g.lineCap = 'round';
    g.beginPath(); g.moveTo(tip[0] + 14, tip[1] - 14); g.quadraticCurveTo(tip[0] + 150, tip[1] - 40, tip[0] + 170, y0 + 10); g.stroke(); g.restore();
    ctext(g, '?', tip[0] + 220, (tip[1] + y0) / 2 - 10, '900 150px Figtree', '#FFD27A'); g.globalAlpha = 1; }
}
// a hundred accounts with no edge
const GRID_POP = i => T.hundred8 - 0.05 + (Math.floor(i / 10) * 0.07 + (i % 10) * 0.012);
const GRID_RED = (() => { let k = 0; return GRID.map(c => c.hit ? T.four8 - 0.05 + (k++) * 0.022 : 99); })();
function drawGrid(t) {
  bg('navy');
  ctext(g, '100 ACCOUNTS · NO EDGE', CW / 2, 64, '900 58px Figtree', '#FFFFFF'); ctext(g, '100 TRADES EACH', CW / 2, 120, '800 30px Inter', 'rgba(255,255,255,0.7)');
  const x0 = 40, y0 = 160, cw = 96, ch = 64, gx = 0, beh = seg(t, T.behind8, T.behind8 + 0.4), dim = seg(t, T.four8 + 0.2, T.four8 + 0.6);
  GRID.forEach((c, i) => { const col = i % 10, row = Math.floor(i / 10), x = x0 + col * cw, y = y0 + row * ch, p = back(seg(t, GRID_POP(i), GRID_POP(i) + 0.25)); if (p <= 0.01) return;
    const red = t >= GRID_RED[i];
    g.save(); g.translate(x + cw / 2, y + ch / 2); g.scale(p, p); g.translate(-cw / 2, -ch / 2);
    g.fillStyle = red ? 'rgba(255,90,78,0.14)' : 'rgba(255,255,255,0.05)'; rrect(g, 4, 4, cw - 8, ch - 8, 8); g.fill();
    if (red && beh > 0) { g.fillStyle = `rgba(255,90,78,${0.42 * beh})`; g.fillRect(cw / 2, 6, cw / 2 - 6, ch - 12); }
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 1.5; line(8, ch / 2, cw - 8, ch / 2);
    g.globalAlpha = red ? 1 : 1 - 0.55 * dim; path(c.w, [8, 8, cw - 16, ch - 16], 100, -14, 14, 100, red ? '#FF7A6E' : '#9FB4E8', 2.2); g.globalAlpha = 1; g.restore(); });
  const lab = seg(t, T.second8 - 0.1, T.second8 + 0.25); if (lab > 0) { g.globalAlpha = lab; pill('1 IN 4: BEHIND THE WHOLE SECOND HALF', CW / 2, CHT - 40, '900 36px Figtree', '#FFFFFF', REDC, 26, 62); g.globalAlpha = 1; }
}
function drawCoffee2(t) {                                                            // a year of coffee tosses, for one coffee
  bg('chalk');
  ctext(g, 'COFFEE TOSS · ALL YEAR', CW / 2, 80, '900 64px Figtree', CHALK);
  const M = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'], x0 = 80, cw = 62, n = 365 * eo(seg(t, T.all9 - 0.05, T.year9 + 0.55));
  for (let m = 0; m < 12; m++) { const x = x0 + m * cw; ctext(g, M[m], x + 20, 168, '900 34px Figtree', CHALK2);
    const have = Math.max(0, Math.min(30, n - m * 30.4)); g.strokeStyle = CHALK; g.lineWidth = 4;
    for (let i = 0; i < Math.floor(have); i++) { const r = Math.floor(i / 5), k = i % 5, yy = 200 + r * 64; if (k < 4) line(x + k * 10, yy, x + k * 10, yy + 44); else line(x - 6, yy + 36, x + 40, yy + 8); } }
  const c = seg(t, T.coffee9 - 0.05, T.coffee9 + 0.3); if (c > 0) { g.globalAlpha = c; const cx = 870, cy = 660;
    g.strokeStyle = '#FFD27A'; g.lineWidth = 9; g.beginPath(); g.moveTo(cx - 70, cy - 60); g.lineTo(cx - 55, cy + 70); g.lineTo(cx + 55, cy + 70); g.lineTo(cx + 70, cy - 60); g.closePath(); g.stroke();
    g.beginPath(); g.arc(cx + 82, cy, 30, -1.2, 1.2); g.stroke(); for (const dx of [-26, 0, 26]) { g.beginPath(); g.moveTo(cx + dx, cy - 90); g.quadraticCurveTo(cx + dx + 16, cy - 115, cx + dx, cy - 140); g.stroke(); }
    pill('ALL YEAR FOR 1 COFFEE?', CW / 2, CHT - 70, '900 42px Figtree', '#1C1300', AMBER, 26, 70); g.globalAlpha = 1; }
}
function drawAcct2(t, end) {                                                         // a year of trades after one bad week (end: the line dims over 0.6 s as the start line takes over)
  const fe = end ? seg(t, T.mEnd, T.mEnd + 0.6) : 0;
  bg('navy');
  ctext(g, 'YOUR ACCOUNT · ALL YEAR', CW / 2, 84, '900 62px Figtree', '#FFFFFF');
  const y0 = RC_Y[1] + RC_Y[3] * HI_Y / (HI_Y - LO_Y), gw = end ? seg(t, T.even11b - 0.1, T.even11b + 0.4) : 0;
  g.strokeStyle = gw > 0 ? `rgba(255,${Math.round(255 - 45 * gw)},${Math.round(255 - 133 * gw)},1)` : 'rgba(255,255,255,0.8)'; g.lineWidth = 5 + 5 * gw; dashed(RC_Y[0], y0, RC_Y[0] + RC_Y[2], y0);
  if (gw > 0) { g.globalAlpha = gw; pill('EVEN = WHERE YOU STARTED', CW / 2, y0 - 56, '900 40px Figtree', '#1C1300', AMBER, 26, 66); g.globalAlpha = 1; }
  else pill('START = EVEN', RC_Y[0] + 140, y0 - 42, '800 28px Inter', '#0B1024', '#FFFFFF', 18, 46);
  const M = ['JAN', 'APR', 'JUL', 'OCT', 'DEC'], X = i => RC_Y[0] + RC_Y[2] * i / 365; [0, 90, 181, 273, 365].forEach((d, i) => ctext(g, M[i], X(d), RC_Y[1] + RC_Y[3] + 30, '800 24px Inter', 'rgba(255,255,255,0.6)'));
  const k = end ? 365 : lerp(7, 365, eo(seg(t, T.trade10 - 0.1, T.year10 + 0.6))), shownBad = end ? 1 : seg(t, T.b10, T.b10 + 0.3);
  if (shownBad > 0) { g.globalAlpha = (1 - 0.45 * fe) * shownBad; path(YR, RC_Y, N_Y, LO_Y, HI_Y, 7, REDC, 11); g.globalAlpha = 1; }
  g.globalAlpha = 1 - 0.45 * fe; const tip = path(YR, RC_Y, N_Y, LO_Y, HI_Y, k, AMBER, 6, 7); g.globalAlpha = 1;
  const b = end ? 1 : seg(t, T.bad10 - 0.05, T.bad10 + 0.25); if (b > 0) { g.globalAlpha = b * (1 - 0.4 * fe); const xb = X(3.5), yb = RC_Y[1] + RC_Y[3] * (HI_Y - YR[7]) / (HI_Y - LO_Y);
    pill('BAD WEEK', xb + 90, yb + 62, '900 34px Figtree', '#FFFFFF', REDC, 20, 54); g.globalAlpha = 1; }
  const s = (end ? 1 - fe : 1) * seg(t, T.week10 + 0.1, T.week10 + 0.4); if (s > 0) { g.globalAlpha = s; ctext(g, 'STILL WAITING FOR EVEN', 960, y0 - 40, '900 36px Figtree', '#FFD27A', 'right'); g.globalAlpha = 1; }
}
const MODES = [[-99, 'tally'], [T.mAcct, 'acct'], [T.mYears, 'years'], [T.mTrade, 'trade'], [T.mGrid, 'grid'], [T.mCof, 'coffee2'], [T.mAcct2, 'acct2'], [T.mEnd, 'end']];
function drawMode(m, t) { if (m === 'tally') drawTally(t); else if (m === 'acct') drawAcct(t); else if (m === 'years') drawYears(t); else if (m === 'trade') drawTrade(t); else if (m === 'grid') drawGrid(t); else if (m === 'coffee2') drawCoffee2(t); else if (m === 'acct2') drawAcct2(t, false); else drawAcct2(t, true); }
const WIPE = 0.36;
function drawBoard(t) {
  let i = 0; while (i < MODES.length - 1 && t >= MODES[i + 1][0]) i++;
  const [t0, m] = MODES[i], u = seg(t, t0, t0 + WIPE);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  if (i > 0 && u < 1 && m !== 'end') {                                                 // a wipe: the old picture, then the new one sliding in from the left with a bright edge
    drawMode(MODES[i - 1][1], t0); const x = CW * eio(u); g.save(); g.beginPath(); g.rect(0, 0, x, CHT); g.clip(); drawMode(m, t); g.restore();
    g.fillStyle = 'rgba(255,240,200,0.9)'; g.fillRect(x - 6, 0, 12, CHT);
  } else drawMode(m, t);
  CB.tx.needsUpdate = true;
}

// ───────────────────────── people: the barista, the queue at the counter, people at the tables, people walking past
const HAIRS = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0x8A3A22];
const TOPS = [0x3B6FB8, 0xC8423A, 0x2FA39A, 0x7A4FA0, 0xE8E2D0, 0x23315E, 0x4C9A62, 0xD94F70, 0x5E6B7A, 0xE0A23A];
const faceTo = (dx, dz) => Math.atan2(-dz, dx);
function figure(o = {}) {
  const gr = new THREE.Group(), top = o.robe;
  const body = person({ robe: top, skin: o.skin, short: o.short, s: o.s ?? 1.0, apron: o.apron }); gr.add(body);
  const arm = new THREE.Group(); { const b = new GB(); b.cyl(0.07, 0.08, 0.52, 6, top, 0, -0.26, 0); b.ball(0.085, 0, o.skin, 0, -0.52, 0); arm.add(b.mesh()); }
  arm.position.set(0.1, 1.18, o.left ? -0.27 : 0.27); arm.rotation.z = 0.15; gr.add(arm);
  gr.userData = { arm, body }; scene.add(gr); return gr;
}
const YOU0 = [-1.25, -3.2], FR0 = [0.35, -3.1];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const youG = figure({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, left: true }); youG.userData.body.material = YOU_MAT; youG.position.set(YOU0[0], 0, YOU0[1]); youG.rotation.y = faceTo(1, 0.55);
const friendG = figure({ robe: 0x2FA39A, skin: SKIN[1], short: 0x1C1C22 }); friendG.position.set(FR0[0], 0, FR0[1]); friendG.rotation.y = faceTo(-1, 0.55);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.72, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false })); youRing.position.set(YOU0[0], 0.09, YOU0[1]); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 8, 1.3); youLight.position.set(YOU0[0], 2.6, YOU0[1] + 0.6); scene.add(youLight);
const barista = figure({ robe: 0x23413A, skin: SKIN[2], short: 0x2A1E16, apron: true }); barista.position.set(-1.95, 0, -5.15); barista.rotation.y = faceTo(0.15, 1);
const QUEUE = [[-3.1, -3.45, 0.2], [-4.25, -3.3, -0.1], [-5.45, -3.5, 0.15]].map(([x, z, f], k) => { const m = person({ robe: TOPS[(k * 3 + 1) % 10], skin: SKIN[(k * 2 + 1) % 5], short: HAIRS[(k + 2) % 6], s: 0.95 + k * 0.04 }); m.position.set(x, 0, z); m.rotation.y = faceTo(f, -1); scene.add(m); return m; });
// the tables: chairs, cups, people (seated figures sit 0.36 lower)
const TABLES = [[-6.0, -0.9, 2], [-2.8, 0.3, 2], [1.2, -0.6, 1], [-4.9, 2.4, 1], [-1.0, 2.8, 2], [2.6, 2.0, 1]];
const SEATED = [];
{ const tr = rng(87021), cb = new GB();
  TABLES.forEach(([x, z, np], ti) => { const top = new THREE.Mesh(TABLE_TOP, new THREE.MeshLambertMaterial({ vertexColors: true })), leg = new THREE.Mesh(TABLE_LEG, new THREE.MeshLambertMaterial({ vertexColors: true })), base = new THREE.Mesh(TABLE_BASE, new THREE.MeshLambertMaterial({ vertexColors: true }));
    top.position.set(x, 0.74, z); leg.position.set(x, 0, z); leg.scale.y = 0.7; base.position.set(x, 0, z); for (const m of [top, leg, base]) { m.castShadow = true; m.receiveShadow = true; scene.add(m); }
    for (let s = 0; s < 2; s++) { const ang = s ? Math.PI * 0.95 : -0.15 + ti * 0.3, cx = x + Math.cos(ang) * 0.82, cz = z - Math.sin(ang) * 0.82;
      const ch = new THREE.Mesh(CAFE_CHAIR, new THREE.MeshLambertMaterial({ vertexColors: true })); ch.position.set(cx, 0, cz); ch.rotation.y = faceTo(x - cx, z - cz); ch.castShadow = true; scene.add(ch);
      const cup = new THREE.Mesh(CUP_SAUCER, new THREE.MeshLambertMaterial({ vertexColors: true })); cup.position.set(x + Math.cos(ang) * 0.3, 0.745, z - Math.sin(ang) * 0.3); cup.scale.setScalar(1.6); scene.add(cup);
      if (s < np) { const m = person({ robe: TOPS[Math.floor(tr() * 10)], skin: SKIN[Math.floor(tr() * 5)], short: HAIRS[Math.floor(tr() * 6)] }); m.position.set(cx, -0.36, cz); m.rotation.y = faceTo(x - cx, z - cz); scene.add(m); SEATED.push({ m, ph: tr() * 6.28, f: m.rotation.y }); } } }); }
// people walking past on the pavement
const WALK = [{ a: -15, b: 11, z: 5.6, v: 1.1, o: 0.05, top: 0x3B6FB8 }, { a: 11, b: -15, z: 6.5, v: 0.9, o: 0.45, top: 0xD9664A }, { a: -15, b: 11, z: 6.9, v: 0.8, o: 0.75, top: 0xE8E2D0 }, { a: 11, b: -15, z: 5.3, v: 1.0, o: 0.2, top: 0x4C9A62 }];
WALK.forEach((p, i) => { p.m = person({ robe: p.top, skin: SKIN[(i * 2 + 3) % 5], short: HAIRS[(i + 1) % 6] }); scene.add(p.m); });
function updatePeople(t) {
  WALK.forEach((p, i) => { const L = Math.abs(p.b - p.a), u = ((t * p.v / L + p.o) % 1 + 1) % 1, x = lerp(p.a, p.b, u); p.m.position.set(x, 0.04 * Math.abs(Math.sin(t * 7 + i)), p.z); p.m.rotation.y = p.b > p.a ? 0 : Math.PI; });
  SEATED.forEach(s => { s.m.rotation.y = s.f + 0.1 * Math.sin(t * 0.5 + s.ph); s.m.position.y = -0.36 + 0.012 * Math.sin(t * 1.7 + s.ph); });
  QUEUE.forEach((m, k) => { m.position.y = 0.01 * Math.sin(t * 1.4 + k); });
  barista.position.x = -1.95 + 0.25 * Math.sin(t * 0.6) * (t > T.beat2 + 0.6 ? 1 : 0) + (t < T.beat2 ? 0 : 0.35 * eo(seg(t, T.beat2, T.beat2 + 0.4)) - 0.35 * seg(t, T.beat2 + 0.6, T.beat2 + 1.4));
}

// ───────────────────────── the coin (a sprite: it spins as it flies), the coffees, your money
const COIN_TX = (() => { const c = canvasTex(256, 256), gg = c.g; const gr = gg.createRadialGradient(110, 100, 20, 128, 128, 124); gr.addColorStop(0, '#FFE58A'); gr.addColorStop(1, '#D89A14'); gg.fillStyle = gr; gg.beginPath(); gg.arc(128, 128, 120, 0, 7); gg.fill(); gg.strokeStyle = '#A86E06'; gg.lineWidth = 10; gg.stroke(); gg.strokeStyle = 'rgba(255,255,255,0.55)'; gg.lineWidth = 6; gg.beginPath(); gg.arc(128, 128, 88, 0, 7); gg.stroke(); c.tx.needsUpdate = true; return c.tx; })();
const COIN_SM = new THREE.SpriteMaterial({ map: COIN_TX, transparent: true, depthWrite: false });
const tossCoin = new THREE.Sprite(COIN_SM); scene.add(tossCoin);
const coinGlint = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(255,236,170,0.9)', 'rgba(255,236,170,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(coinGlint);
const HAND_FR = [FR0[0] - 0.42, 1.2, FR0[1] + 0.22];                                  // your friend's hand, raised a little
const TOSSES = [[-0.5, T.catch0], T.toss6, T.toss9];
function updateCoin(t) {
  let on = null; for (const [a, b] of TOSSES) if (t >= a - 0.25 && t <= b + 0.4) on = [a, b];
  if (!on) { tossCoin.visible = coinGlint.visible = false; return; }
  const [a, b] = on, u = seg(t, a, b), hgt = 1.8, y = t < a ? HAND_FR[1] : t > b ? HAND_FR[1] - 0.02 : HAND_FR[1] + hgt * 4 * u * (1 - u);
  tossCoin.visible = coinGlint.visible = true; tossCoin.position.set(HAND_FR[0], y, HAND_FR[2]);
  const spin = t > a && t < b ? Math.abs(Math.cos(u * Math.PI * 9)) : 1, cs = a < 0 ? 0.5 : 0.32; tossCoin.scale.set(cs * Math.max(0.1, spin), cs, 1);
  coinGlint.position.copy(tossCoin.position); coinGlint.scale.setScalar((a < 0 ? 0.9 : 0.55) + 0.2 * Math.sin(t * 20)); coinGlint.material.opacity = t > a && t < b ? 0.8 : 0.35;
  const arm = friendG.userData.arm, up = Math.max(win(t, a - 0.25, a + 0.05, 0.2, 0.25), win(t, b - 0.2, b + 0.3, 0.15, 0.3)); arm.rotation.z = 0.15 + 1.25 * up;
}
const CUPS = [0, 1].map(k => { const m = new THREE.Mesh(CUP_SAUCER, new THREE.MeshLambertMaterial({ vertexColors: true })); m.scale.setScalar(2.4); m.castShadow = true; scene.add(m); return m; });
const MONEY = [0, 1].map(() => { const s = new THREE.Sprite(COIN_SM); s.scale.setScalar(0.14); scene.add(s); return s; });
function updateCounter(t) {
  CUPS.forEach((m, k) => { const u = eio(seg(t, T.beat2 + k * 0.12, T.beat2 + 0.55 + k * 0.12)); m.position.set(lerp(-2.1 + k * 0.3, -0.95 + k * 0.42, u), CH + 0.045, lerp(CZ - 0.25, CZ + 0.28, u)); });
  MONEY.forEach((s, k) => { const a = T.pay + k * 0.14, u = seg(t, a, a + 0.42); s.visible = t > a - 0.05 && t < a + 0.6; s.position.set(lerp(YOU0[0] + 0.32, -0.12, u), lerp(1.2, CH + 0.4, u) + 0.35 * Math.sin(Math.PI * u), lerp(YOU0[1] - 0.05, CZ + 0.05, u)); });
  const arm = youG.userData.arm; arm.rotation.z = 0.15 + 1.0 * win(t, T.pay - 0.25, T.pay + 0.55, 0.2, 0.3) + 0.9 * win(t, T.coffee9 - 0.4, T.b10 + 0.2, 0.3, 0.3);
  youG.userData.body.rotation.z = -0.06 * win(t, T.catch0, T.pay + 0.6, 0.15, 0.4);   // a small slump when the coin comes down tails
}

// ───────────────────────── camera path (spherical keys around a target; `dn` = degrees the target sits below the middle of the frame)
const CAM = [
  { t: 0, tg: [-1.3, 2.5, -3.9], d: 18.5, az: 13, el: 9, dn: 6.2 },                                   // frame 0: the café, the board above, the coin in the air
  { t: 1.4, tg: [-1.2, 2.4, -3.9], d: 17.0, az: 10, el: 9, dn: 6.0, mv: 1 },
  { t: T.coin1 - 0.1, tg: [-0.5, 1.35, -3.3], d: 9.4, az: 24, el: 9, dn: 3.5, mv: 3 },                // "losing the coin toss": you and your friend, the money, the coffees
  { t: T.again1 + 0.4, tg: [-0.45, 1.4, -3.3], d: 8.8, az: 28, el: 9, dn: 3.5 },
  { t: T.trading2 + 0.05, tg: [BX, BY - 0.15, BZ], d: 15.6, az: 4, el: 3, dn: 1.2, mv: 3 },            // the turn: up to the board as it becomes your account
  { t: T.why, tg: [BX, BY - 0.1, BZ], d: 15.0, az: 2, el: 3, dn: 1.2 },
  { t: T.doesnt3 + 0.25, tg: [BX - 0.25, BY - 0.25, BZ], d: 12.6, az: 0, el: 2, dn: 0.8, mv: 3 },       // "back to even?" crossed out
  { t: T.back4 + 0.2, tg: [BX - 0.2, BY - 0.3, BZ], d: 12.2, az: -2, el: 2, dn: 0.8 },
  { t: T.flip4 + 0.1, tg: [BX - 0.15, BY - 0.35, BZ], d: 12.8, az: -3, el: 2, dn: 0.8, mv: 3 },          // each flip: the coin on the tip, 50/50
  { t: T.mYears + 0.05, tg: [BX, BY - 0.1, BZ], d: 15.8, az: -1, el: 3, dn: 1.2, mv: 3 },              // ten years of tosses
  { t: T.half5, tg: [BX, BY - 0.1, BZ], d: 15.3, az: 1, el: 3, dn: 1.2 },
  { t: T.june5 + 0.2, tg: [BX + 0.15, BY - 0.15, BZ], d: 14.6, az: 3, el: 3, dn: 1.2, mv: 1 },
  { t: T.mTrade + 0.35, tg: [-1.1, 3.4, -4.6], d: 19.5, az: 8, el: 6, dn: 2.2, mv: 3 },                // pull back: the board over your friend's hand
  { t: T.coin6 + 0.35, tg: [-1.2, 3.5, -4.6], d: 18.8, az: 6, el: 6, dn: 2.2 },
  { t: T.once7 - 0.3, tg: [BX - 0.35, BY - 0.15, BZ], d: 13.2, az: 0, el: 2, dn: 0.6, mv: 3 },          // rehook: back to even, once
  { t: T.surely7 + 0.7, tg: [BX - 0.15, BY - 0.25, BZ], d: 13.6, az: 2, el: 2, dn: 0.6, mv: 1 },
  { t: T.hundred8 + 0.15, tg: [BX, BY - 0.1, BZ], d: 15.8, az: -3, el: 3, dn: 1.2, mv: 3 },            // a hundred accounts
  { t: T.four8 + 0.3, tg: [BX, BY - 0.1, BZ], d: 15.2, az: -1, el: 3, dn: 1.2 },
  { t: T.half8 + 0.2, tg: [BX, BY - 0.1, BZ], d: 14.8, az: 1, el: 3, dn: 1.2, mv: 1 },
  { t: T.b9 + 0.75, tg: [-0.5, 1.45, -3.3], d: 10.0, az: 22, el: 10, dn: 3.5, mv: 3 },                  // back at the counter, golden light: your friend tosses again
  { t: T.coffee9 - 0.2, tg: [-0.55, 1.5, -3.35], d: 9.4, az: 18, el: 10, dn: 3.5 },
  { t: T.b10 + 0.75, tg: [BX, BY - 0.1, BZ], d: 15.6, az: 2, el: 3, dn: 1.2, mv: 3 },                  // a year of trades
  { t: T.week10 + 0.5, tg: [BX, BY - 0.1, BZ], d: 15.0, az: 0, el: 3, dn: 1.2 },
  { t: T.b11 + 1.2, tg: [-1.6, 2.9, -3.8], d: 23.0, az: 9, el: 9, dn: 2.2, mv: 1 },                    // the whole café at sunset under the last card
  { t: DUR + 0.4, tg: [-1.6, 2.9, -3.8], d: 24.2, az: 11, el: 10, dn: 2.2 },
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

// ───────────────────────── overlay (captions, the word, labels, the last card)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null, brdEl = null, wrdEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl && e !== brdEl && e !== wrdEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
let YMIN = SH ? 700 : 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));
const chunks = [];
{
  let clause = []; let si = 0;
  const flush = () => { const n = clause.length; if (!n) return; const k = Math.ceil(n / 3); let i = 0; for (let c = 0; c < k; c++) { const size = Math.ceil((n - i) / (k - c)); chunks.push({ ws: clause.slice(i, i + size) }); i += size; } clause = []; };
  for (const w of TIM.words) { if (w.si !== si) { flush(); si = w.si; } clause.push(w); if (/[.,?!:”]$/.test(w.t)) flush(); }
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
// ── the word (OPEN text = word, 21 Dec 2026): one giant word at y 215-420 from frame 0; it lifts away when the first sentence ends (T.wordOut).
if (WRD) { const st = document.createElement('style'); st.textContent = `
.wrd{z-index:7;}
.wrd span{display:block;font:800 210px/1 'Figtree',sans-serif;letter-spacing:-6px;white-space:nowrap;}
.wrd .o{position:absolute;left:0;top:0;color:#12131C;-webkit-text-stroke:26px #12131C;text-shadow:0 14px 0 #12131C,0 24px 46px rgba(5,7,20,.6);}
.wrd .f{position:relative;color:#FFFFFF;}
.wrd em{font-style:normal;color:#F7A600;}
`; document.head.appendChild(st);
  wrdEl = mk('wrd', `<span class="o">${WRD.text.replace(/&/g, '&amp;')}</span><span class="f">${WRD.text.replace(/&/g, '&amp;').replace(/([?!]+)$/, '<em>$1</em>')}</span>`); }
const youTag = mk('tag am', 'you'), frTag = mk('tag', 'your friend');
const chip = mk('chip', ''), chipA = mk('chip am', 'same thing · your trading account');
const rehookChip = mk('chip am', 'back to even · once');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (wrdEl) { const w = wrdEl.querySelector('.f').offsetWidth; if (w > 960) wrdEl.querySelectorAll('span').forEach(s => { s.style.fontSize = (210 * 960 / w).toFixed(1) + 'px'; }); }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'A fair coin, every toss independent; exact sums (the arcsine law): no tie after June in 49.8% of years;\nbehind at every trade from 51 to 100 in 25.3% of no-edge runs (no fees). An illustration of chance, not advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };

function updateUI(t) {
  SH = shAt(t); YMIN = SH0 ? 540 + 160 * SH / SH0 : 540;
  updateCaption(t);
  if (wrdEl) { const u = seg(t, T.wordOut, T.wordOut + 0.42); place(wrdEl, W / 2, 318 - 150 * eio(u), 1 - u, 1 - 0.32 * eio(u)); }
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  // you and your friend
  const atCounter = Math.max(win(t, -1, T.trading2 - 0.3, 0.01, 0.25), win(t, T.b9 + 0.6, T.b10 + 0.2, 0.25, 0.25), win(t, T.b11 + 1.4, DUR + 1, 0.3, 0.1));
  putW(youTag, proj(YOU0[0], 2.25, YOU0[1]), atCounter, 1);
  putW(frTag, proj(FR0[0], 2.25, FR0[1]), Math.min(atCounter, win(t, -1, T.coin1 + 0.6, 0.01, 0.25)), 1);
  put(chipA, W / 2, 472, win(t, T.trading2 + 0.1, T.why3 - 0.1, 0.2, 0.2), pop(t, T.trading2 + 0.1));
  // chips (one line that says where we are)
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of []) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  put(rehookChip, W / 2, 412, win(t, T.once7 + 0.05, T.b8 - 0.1, 0.18, 0.2), pop(t, T.once7 + 0.05));
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 940, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  updatePeople(t); updateCoin(t); updateCounter(t); drawBoard(t); { const mp = t < 2.6 ? SIGN0.tx : SIGN.tx; if (signM.material.map !== mp) { signM.material.map = mp; signM.material.needsUpdate = true; } }
  youRing.scale.setScalar(1.15 + 0.08 * Math.sin(t * 5)); YOU_MAT.emissiveIntensity = 0.12 + 0.5 * night; youLight.intensity = 10 * night;
  warm.intensity = 3 + 22 * night; warm2.intensity = 18 * night; LAMP_M.color.setRGB(1, lerp(0.86, 0.92, night), lerp(0.62, 0.72, night)); boardGlow.intensity = 6 + 10 * night;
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
  const boxes = [[-14, 11, WZ - 0.6, WZ + 0.3, 0, 10.6, 'facade'], [CX0, CX1, CZ - 0.55, CZ + 0.55, 0, CH + 0.8, 'counter'], [BX - BW / 2 - 0.2, BX + BW / 2 + 0.2, BZ - 0.2, BZ + 0.3, BY - BH / 2 - 0.3, BY + BH / 2 + 0.2, 'board'],
    [YOU0[0] - 0.4, YOU0[0] + 0.4, YOU0[1] - 0.4, YOU0[1] + 0.4, 0, 1.9, 'you'], [FR0[0] - 0.4, FR0[0] + 0.4, FR0[1] - 0.4, FR0[1] + 0.4, 0, 1.9, 'friend']];
  for (const [x, z] of TABLES) boxes.push([x - 1.2, x + 1.2, z - 1.2, z + 1.2, 0, 1.4, 'table']);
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
// cues for the soundtrack
const tradeTicks = []; { let last = 0; for (let f = 0; f < DUR * 30; f++) { const t = f / 30; if (t < T.mTrade || t > T.b8) continue; const k = Math.floor(tradeK(t)); if (k > last) { for (let j = last + 1; j <= k; j++) tradeTicks.push([r3(t), ACC[j] - ACC[j - 1]]); last = k; } } }
const yearsPops = YEARS.map((y, i) => r3(T.mYears + 0.15 + i * 0.07));
window.CUES = { T, DUR, open: OPEN, arm: 'N', tosses: TOSSES.map(x => x.map(r3)), modes: MODES.slice(1).map(m => [r3(m[0]), m[1]]), trade: tradeTicks, years: yearsPops,
  grid: GRID.map((c, i) => r3(GRID_POP(i))).filter((x, i) => i % 4 === 0), red: GRID_RED.filter(x => x < 90).map(r3), touch: ACC.touch, sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 210px Figtree', '900 84px Figtree', '900 52px Figtree', '800 30px JBM', '900 64px JBM', '800 118px JBM', '700 22px Inter', '800 34px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '800 58px JBM', '800 22px Inter', '700 19px Inter'].map(f => document.fonts.load(f)))).then(() => { drawSign(); drawMenu(); fitHook(); renderAt(0); window.__ready = true; });
