// The Picture on the Box (episode 47, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a living room on a Saturday, roofless like a doll's house. You are building a flat-pack bookcase; the box
// against the wall shows the finished picture and "1 HOUR". It changes meaning, not place: at the turn a second box unfolds beside it, the
// box for your trade: its picture is a loss and three green steps back to even, "3 TRADES". The study's bars float over the room while
// the clock races; later the trade box's picture gets stamped "about 1 in 5", and the real way back draws across it: fifteen trades.
// Night falls; the bookcase is finished at last; the partner has fallen asleep with the instructions.
import * as THREE from 'three';
import { SKIN, MAT, rng, GB, person, bushTree, house, blackCat } from './kit.js';

// ───────────────────────── basics
const W = 1080, H = 1920, QP = new URLSearchParams(location.search);
const TIM = window.TIMING;
const S = i => TIM.sentences[i - 1].s, E = i => TIM.sentences[i - 1].e;
const strip = s => s.replace(/[.,?!:]/g, '').toLowerCase();
function wt(si, text, nth = 0) { const ws = TIM.words.filter(w => w.si === si && strip(w.t) === strip(text)); if (!ws[nth]) throw new Error('no word ' + si + ' ' + text); return ws[nth].s; }
const DUR = TIM.duration + 1.25; window.DUR = DUR;
const c01 = x => x < 0 ? 0 : x > 1 ? 1 : x, lerp = (a, b, u) => a + (b - a) * u;
const sm = (a, b, x) => { const u = c01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eo = x => 1 - Math.pow(1 - x, 3), ei = x => x * x * x;
const back = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const seg = (t, a, b) => c01((t - a) / (b - a));
const win = (t, a, b, fi = .25, fo = .25) => Math.min(seg(t, a, a + fi), 1 - seg(t, b, b + fo));
const R = rng(20261247);
const OPEN = Object.assign({ words: 'whatif', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                     // the second event: the side panel you just stood up falls flat
  flat: wt(1, 'flat-pack') - 0.05, shelf1: wt(1, 'shelf') - 0.05, hour: wt(1, 'hour?') - 0.05,
  turn: S(2) - 0.05, trades2: wt(2, 'trades') - 0.05, same2: wt(2, 'same') - 0.05,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, study: wt(4, 'study') - 0.05, students: wt(4, 'students') - 0.05, planned: wt(4, 'planned') - 0.05, t34: wt(4, 'thirty-four') - 0.05, thesis: wt(4, 'thesis') - 0.05,
  b5: S(5) - 0.05, took: wt(5, 'took') - 0.05, t56: wt(5, 'fifty-six') - 0.05, even5: wt(5, 'Even') - 0.05, worst: wt(5, 'worst-case') - 0.05, short: wt(5, 'short') - 0.05, average5: wt(5, 'average') - 0.05,
  b6: S(6) - 0.05, plan6: wt(6, 'plan') - 0.05, picture6: wt(6, 'picture') - 0.05, box6: wt(6, 'box') - 0.05,
  b7: S(7) - 0.05, loss: wt(7, 'loss') - 0.05, plan7: wt(7, 'plan') - 0.05, picture7: wt(7, 'picture') - 0.05, three7: wt(7, 'three') - 0.05, good7: wt(7, 'good') - 0.05, trades7: wt(7, 'trades') - 0.05, even7: wt(7, 'even') - 0.05,
  rehook: S(8) - 0.05, three8: wt(8, 'three') - 0.05, row8: wt(8, 'row') - 0.05, easy: wt(8, 'easy') - 0.05,
  b9: S(9) - 0.05, six: wt(9, 'six') - 0.05, ten9: wt(9, 'ten') - 0.05, happens: wt(9, 'happens') - 0.05, one9: wt(9, 'one') - 0.05, five9: wt(9, 'five') - 0.05,
  b10: S(10) - 0.05, average10: wt(10, 'average') - 0.05, back10: wt(10, 'back') - 0.05, fifteen: wt(10, 'fifteen') - 0.05, trades10: wt(10, 'trades') - 0.05,
  b11: S(11) - 0.05, builds: wt(11, 'builds') - 0.05, shelf11: wt(11, 'shelf') - 0.05, three11: wt(11, 'three') - 0.05, minutes: wt(11, 'minutes') - 0.05,
  b12: S(12) - 0.05, plan12: wt(12, 'plan') - 0.05, win12: wt(12, 'win') - 0.05, three12: wt(12, 'three') - 0.05, trades12: wt(12, 'trades') - 0.05,
  b13: S(13) - 0.05, maybe1: wt(13, 'Maybe', 0) - 0.05, behind: wt(13, 'behind') - 0.05, maybe2: wt(13, 'Maybe', 1) - 0.05, plan13: wt(13, 'plan') - 0.05, picture13: wt(13, 'picture') - 0.05, box13: wt(13, 'box') - 0.05,
  end: E(13),
};
T.use = T.end + 0.3;
T.thud = T.beat2 + 0.36;                                                          // the panel hits the floor
T.boxUp = T.trades2 - 0.12;                                                       // the trade box unfolds beside the shelf box
T.topOff = T.t56 + 0.1;                                                           // a setback: the top you just fitted drops off
T.screw = T.worst + 0.05;                                                         // the missing screw: the kid has it
// the plan on the trade box: three green steps, one on each of "three", "good", "trades"; "and you're even"
const STEP_T = [T.three7 + 0.02, T.good7 + 0.02, T.trades7 + 0.02];
// the real way back, drawn across the box: 15 trades (9 wins, 6 losses: 60%), even for the first time at trade 15 (odds.py)
const PATH = 'WLLWWLWLWWLWLWW';
const PATH_T = [...PATH].map((c, i) => T.b10 + 0.25 + i * (T.trades10 + 0.05 - T.b10 - 0.25) / 14);
// the strip: a strategy that wins 6 in 10 (dots), and three in a row right away: about 1 time in 5 (tiles)
const DOTS = 'WWLWLWWLWL', DOT_T = [...DOTS].map((c, i) => T.six + 0.05 + i * (T.ten9 + 0.25 - T.six - 0.05) / 9);
const TILE_T = [0, 1, 2, 3, 4].map(i => T.happens + i * 0.14);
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
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.3, 0xE6F0FF, 0xD2AE7C, 1.85, 0, 0, 38, 58, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xA9D2F0, 0xFFE2B0, 0xF6DDB0, 0xFFE0A8, 3.2, 0xEFE6CC, 0xC9A26A, 1.75, 0, 0.05, 50, 40, 0xFFE8B0, 42),
  SUNSET: P(0x3A4A8A, 0xE0907A, 0xFFB880, 0xF0AE8A, 0xFFA870, 2.8, 0xF2D2BC, 0xB08060, 1.6, 0.05, 0.3, 62, 16, 0xFFB060, 50),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.7, 0x6A72C0, 0x4A3A50, 1.35, 0.65, 0.85, 70, 30, 0xFFF4D6, 30),
  NIGHT: P(0x070B24, 0x141C4B, 0x30326A, 0x262A5E, 0xB4C2FF, 2.0, 0x6577D0, 0x4A4058, 1.6, 1, 1, 80, 42, 0xFFF4D6, 30),
};
// one long Saturday: bright when you open the box, golden by the study, sunset when you are back at the bookcase, night when it is done
const SKY = [[0, 'DAY'], [T.b5, 'DAY'], [T.b6 + 1.2, 'GOLDEN'], [T.b9 + 1, 'GOLDEN'], [T.b11 + 0.3, 'SUNSET'], [T.b12 + 0.8, 'SUNSET'], [T.b13 + 0.4, 'DUSK'], [T.b13 + 2.4, 'NIGHT'], [DUR + 1, 'NIGHT']];
const sky = {};
function skyAt(t) {
  let i = 0; while (i < SKY.length - 2 && t >= SKY[i + 1][0]) i++;
  const a = PRE[SKY[i][1]], b = PRE[SKY[i + 1][1]], u = sm(SKY[i][0], SKY[i + 1][0], t);
  for (const k in a) sky[k] = Array.isArray(a[k]) ? [lerp(a[k][0], b[k][0], u), lerp(a[k][1], b[k][1], u), lerp(a[k][2], b[k][2], u)] : lerp(a[k], b[k], u);
  sky.az += -50 * (1 - eo(seg(t, 0, T.turn)));                                    // the opening is a time-lapse: the sun (and every shadow) sweeps round while you work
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

// ───────────────────────── outside: the garden, the street, the neighbours
const lawn = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x86C25E })); lawn.position.y = -0.04; lawn.receiveShadow = true; scene.add(lawn);
const out = new GB();
out.box(160, 0.03, 5.5, 0x6E7178, 0, -0.02, 12.5); out.box(160, 0.05, 1.6, 0xD8D2C4, 0, 0.0, 9.0); out.box(160, 0.05, 1.6, 0xD8D2C4, 0, 0.0, 16.0);
for (let x = -78; x < 80; x += 6) out.box(2.4, 0.035, 0.22, 0xF4F0E4, x, 0.0, 12.5);
for (const x of [-9.5, 9.5]) out.box(0.14, 0.9, 20, 0xF4EEDF, x, 0.45, -2);
out.box(19.1, 0.9, 0.14, 0xF4EEDF, 0, 0.45, -12);
for (let i = 0; i < 80; i++) { const x = (R() - 0.5) * 60, z = -11 + R() * 19; if (Math.abs(x) < 4.6 && z > -5 && z < 4.2) continue; out.cone(0.12 + R() * 0.1, 0.35, 4, R() < 0.5 ? 0x6FAE4A : 0x9CD06E, x, 0.12, z); }
for (let i = 0; i < 30; i++) { const x = (R() - 0.5) * 18, z = -11.5 + R() * 5; out.ball(0.09, 0, [0xFFFFFF, 0xFFE24A, 0xF7A0C0][i % 3], x, 0.06, z); }
scene.add(out.mesh());
const NEIGH = [[-15, -1, 0xB8644A, 0x5A5E6C], [15, -1, 0xE2C9A0, 0x6B4A3A], [-15, 21, 0xC98A5E, 0x4F5566], [15, 21, 0x9FB4C8, 0x5A5E6C], [-31, -1, 0xD8B08A, 0x6B4A3A], [31, -1, 0xBFA58A, 0x4F5566]];
const neighWin = [];
for (const [x, z, col, roof] of NEIGH) { const m = house(8, 4.6, 7, { color: col, roof, rand: R, front: z > 10 ? -1 : 1 }); m.position.set(x, 0, z); scene.add(m); for (const w of m.userData.win) neighWin.push([x + w[0], w[1], z + w[2]]); }
const TREES = [[-6.5, -9.5, 5.8], [6.5, -9.0, 6.2], [-8.2, 6.0, 5.2], [8.4, 6.5, 5.6], [-22, -6, 6.4], [22, -6, 6.0], [-24, 9, 5.8], [24, 9, 6.2]];
for (const [x, z, h] of TREES) { const m = bushTree(h, R); m.position.set(x, 0, z); m.rotation.y = R() * 6.28; scene.add(m); }
// the neighbours' windows light up at night
const nwM = new THREE.MeshBasicMaterial({ color: 0xFFC46A, transparent: true, opacity: 0, toneMapped: false });
{ const g = new GB(); for (const [x, y, z] of neighWin) g.box(0.5, 0.8, 0.04, 0xFFFFFF, x, y, z); scene.add(new THREE.Mesh(g.geo(), nwM)); }

// ───────────────────────── the living room (no ceiling: a doll's house; the front, +z, is open)
const RX0 = -3.8, RX1 = 3.8, RZ0 = -4.2, RZ1 = 3.6, WH = 3.0, WT = 0.24, FL = 0.06;     // FL: the top of the rug
const WALL = 0xF2E2C8, WALL2 = 0xE2CDA8;
const room = new GB();
for (let i = 0; i < 19; i++) room.box(0.4 - 0.012, 0.08, 7.8, [0xC9925A, 0xBF8850, 0xD29C62][i % 3], RX0 + (i + 0.5) * 0.4, 0.0, (RZ0 + RZ1) / 2);   // floorboards
room.box(8.1, 0.5, 8.2, 0xD9CFBF, 0, -0.26, -0.3);                                                     // the base of the house
const BZ = RZ0 - WT / 2;
// back wall with a big window (x -3.2..-1.5, y 0.95..2.45)
room.box(0.6 + WT, WH, WT, WALL, (RX0 - WT - 3.2) / 2, WH / 2, BZ); room.box(1.5 + RX1 + WT, WH, WT, WALL, (-1.5 + RX1 + WT) / 2, WH / 2, BZ);
room.box(1.7, 0.95, WT, WALL, -2.35, 0.475, BZ); room.box(1.7, WH - 2.45, WT, WALL, -2.35, (WH + 2.45) / 2, BZ);
room.box(1.82, 0.1, 0.32, 0xFFFFFF, -2.35, 0.96, BZ + 0.06); room.box(1.82, 0.1, 0.3, 0xFFFFFF, -2.35, 2.45, BZ + 0.05); room.box(0.08, 1.45, 0.28, 0xFFFFFF, -2.35, 1.7, BZ + 0.05);
room.box(0.4, 1.7, 0.08, 0xD9664A, -3.38, 1.6, RZ0 + 0.06); room.box(0.4, 1.7, 0.08, 0xD9664A, -1.32, 1.6, RZ0 + 0.06);      // curtains
room.box(7.6 + 2 * WT, 0.12, WT + 0.08, WALL2, 0, WH, BZ);
room.box(7.6, 0.14, 0.05, 0xFFFFFF, 0, 0.07, RZ0 + 0.025);                                                // skirting
// left wall, right wall (with a doorway z 0.4..1.6)
const LX = RX0 - WT / 2; room.box(WT, WH, 7.8 + WT, WALL, LX, WH / 2, (RZ0 + RZ1) / 2); room.box(WT + 0.08, 0.12, 7.9 + WT, WALL2, LX, WH, (RZ0 + RZ1) / 2);
const RXW = RX1 + WT / 2;
room.box(WT, WH, 4.6 + WT, WALL, RXW, WH / 2, (RZ0 - WT + 0.4) / 2); room.box(WT, WH, 2.0, WALL, RXW, WH / 2, 2.6); room.box(WT, WH - 2.2, 1.2, WALL, RXW, (WH + 2.2) / 2, 1.0);
room.box(WT + 0.08, 0.12, 7.9 + WT, WALL2, RXW, WH, (RZ0 + RZ1) / 2);
room.box(0.06, 0.8, 1.1, 0x3A3F4E, RX1 - 0.04, 1.8, -1.6); room.box(0.07, 0.66, 0.96, 0x8FB3D8, RX1 - 0.06, 1.8, -1.6); room.box(0.07, 0.3, 0.96, 0x6FA060, RX1 - 0.065, 1.6, -1.6);   // a picture
// the rug
room.box(3.8, 0.02, 3.6, 0xB8563E, -0.25, 0.05, -1.15); room.box(3.4, 0.022, 3.2, 0xD9784E, -0.25, 0.051, -1.15); room.box(3.0, 0.024, 2.8, 0xB8563E, -0.25, 0.052, -1.15);
// the sofa along the left wall (faces +x), a side table, the floor lamp
const SOF = [-3.2, -0.15];
room.box(0.95, 0.42, 2.4, 0x3E6B8A, SOF[0], 0.21, SOF[1]); room.box(0.85, 0.12, 2.2, 0x4F7FA0, SOF[0] + 0.03, 0.47, SOF[1]); room.box(0.28, 0.95, 2.4, 0x3E6B8A, SOF[0] - 0.36, 0.68, SOF[1]);
for (const s of [-1, 1]) room.box(0.95, 0.62, 0.22, 0x355E7C, SOF[0], 0.31, SOF[1] + s * 1.21);
room.box(0.42, 0.42, 0.12, 0xF2B134, SOF[0] - 0.12, 0.78, SOF[1] + 0.7, 0, 0, 0.25);                    // a cushion
room.box(0.5, 0.5, 0.5, 0x8A5A34, SOF[0] + 0.05, 0.25, 1.55); room.cyl(0.1, 0.12, 0.22, 8, 0xFAF6EE, SOF[0] + 0.05, 0.61, 1.55);   // side table, a mug
const LAMP = [-3.4, -2.55];
room.cyl(0.2, 0.24, 0.05, 10, 0x2A2E36, LAMP[0], 0.06, LAMP[1]); room.cyl(0.025, 0.025, 1.6, 6, 0x2A2E36, LAMP[0], 0.85, LAMP[1]);
// a plant in the corner by the doorway, a low cabinet by the right wall
room.cyl(0.24, 0.18, 0.42, 8, 0xE8E2D6, 3.35, 0.21, 2.0); for (let i = 0; i < 7; i++) room.cone(0.09, 0.9 + R() * 0.4, 4, i % 2 ? 0x3F8F57 : 0x4C9A62, 3.35 + (R() - 0.5) * 0.25, 0.85, 2.0 + (R() - 0.5) * 0.25, (R() - 0.5) * 0.4, 0, (R() - 0.5) * 0.4);
room.box(0.45, 0.6, 1.4, 0x8A5A34, RX1 - 0.25, 0.3, -0.4);
const roomMesh = room.mesh(); scene.add(roomMesh);
const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.5), new THREE.MeshLambertMaterial({ color: 0xBFE3F2, transparent: true, opacity: 0.16, depthWrite: false })); glass.position.set(-2.35, 1.7, BZ); scene.add(glass);
const shadeM = new THREE.MeshLambertMaterial({ color: 0xF6E7C4, emissive: 0xFFC46A, emissiveIntensity: 0 });
const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.32, 0.36, 10, 1, true), shadeM); shade.position.set(LAMP[0], 1.78, LAMP[1]); scene.add(shade);
const lampLight = new THREE.PointLight(0xFFC88A, 0, 9, 1.2); lampLight.position.set(LAMP[0] + 0.4, 1.9, LAMP[1] + 0.4); scene.add(lampLight);
const roomLight = new THREE.PointLight(0xFFD9A0, 0, 14, 1.1); roomLight.position.set(0.2, 3.6, -1.2); scene.add(roomLight);

// ───────────────────────── the wall clock (its hands race)
const CK = [0.85, 2.3, RZ0 + 0.06], CKR = 0.4;
{ const b = new GB(); b.cyl(CKR + 0.05, CKR + 0.05, 0.08, 32, 0x2A2E36, 0, 0, 0, Math.PI / 2, 0, 0); b.cyl(CKR, CKR, 0.09, 32, 0xFBF8F0, 0, 0, 0.005, Math.PI / 2, 0, 0);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; b.box(i % 3 ? 0.025 : 0.045, i % 3 ? 0.06 : 0.11, 0.02, 0x2A2E36, Math.sin(a) * CKR * 0.82, Math.cos(a) * CKR * 0.82, 0.055, 0, 0, -a); }
  const m = b.mesh(); m.position.set(...CK); scene.add(m); }
function clockHand(len, w, col, z) { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.015), new THREE.MeshBasicMaterial({ color: col })); m.position.y = len * 0.42; g.add(m); g.position.set(CK[0], CK[1], CK[2] + z); scene.add(g); return g; }
const hourH = clockHand(CKR * 0.55, 0.05, 0x1C1E24, 0.065), minH = clockHand(CKR * 0.85, 0.032, 0x1C1E24, 0.075);
// the time on the clock: 14:10 on frame 0, an hour gone by "An hour?", nearly four by the turn; then golden hours; nearly ten at night
const CLOCK_K = [[0, 14 + 10 / 60], [T.hour + 0.3, 15 + 12 / 60], [T.turn + 0.6, 15 + 55 / 60], [T.b6, 16 + 50 / 60], [T.b11, 19 + 5 / 60], [T.b13, 21 + 15 / 60], [DUR, 21 + 50 / 60]];
function clockAt(t) { let i = 0; while (i < CLOCK_K.length - 2 && t >= CLOCK_K[i + 1][0]) i++; const [a, va] = CLOCK_K[i], [b, vb] = CLOCK_K[i + 1]; return lerp(va, vb, c01((t - a) / (b - a))); }
const hhmm = h => { const H = Math.floor(h), m = Math.floor((h - H) * 60); return `${((H + 11) % 12) + 1}:${String(m).padStart(2, '0')}`; };

// ───────────────────────── the two boxes against the back wall: the bookcase's box (always) and, from the turn, the box for your trade
const BOXW = 1.1, BOXH = 1.9, BOXD = 0.22, BOXZ = RZ0 + 0.03 + BOXD / 2 + 0.06;
const SBX = 1.6, TBX = 2.9;                                                        // shelf box, trade box (x)
function boxMesh() { const b = new GB(); b.box(BOXW, BOXH, BOXD, 0xC9A06A, 0, BOXH / 2, 0); b.box(BOXW + 0.01, 0.06, BOXD + 0.01, 0xB08A55, 0, BOXH - 0.25, 0); b.box(BOXW + 0.01, 0.06, BOXD + 0.01, 0xB08A55, 0, 0.25, 0); return b.mesh(); }
function printCanvas() { const cv = document.createElement('canvas'); cv.width = 520; cv.height = 920; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return { cv, g: cv.getContext('2d'), tx }; }
const PW = 1.02, PHh = 1.8;
const shelfBox = new THREE.Group(); shelfBox.add(boxMesh()); const SP = printCanvas();
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(PW, PHh), new THREE.MeshBasicMaterial({ map: SP.tx, toneMapped: false })); m.position.set(0, BOXH / 2, BOXD / 2 + 0.004); shelfBox.add(m); shelfBox.userData.print = m; }
shelfBox.position.set(SBX, 0, BOXZ); shelfBox.rotation.x = -0.06; scene.add(shelfBox);
const tradeBox = new THREE.Group(); tradeBox.add(boxMesh()); const TP = printCanvas();
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(PW, PHh), new THREE.MeshBasicMaterial({ map: TP.tx, toneMapped: false })); m.position.set(0, BOXH / 2, BOXD / 2 + 0.004); tradeBox.add(m); tradeBox.userData.print = m; }
tradeBox.position.set(TBX, 0, BOXZ); tradeBox.rotation.x = -0.06; scene.add(tradeBox);
const printPt = (bx, u, v) => [bx + (u - 0.5) * PW, BOXH / 2 + (0.5 - v) * PHh * Math.cos(0.06), BOXZ + BOXD / 2 + 0.01 - (0.5 - v) * PHh * Math.sin(0.06)];   // a point on a box print (u, v in 0..1 from the top left)
const boxGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(255,220,150,0.95)', 'rgba(255,220,150,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); boxGlow.scale.set(2.4, 3.2, 1); scene.add(boxGlow);

function rr2(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
const RED = '#E5483C', GRN = '#23B26A', AMB = '#F7A600', INK = '#1E1A14';
function cardboard(g, w, h) {
  g.fillStyle = '#D2A86E'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(120,80,30,.13)'; g.lineWidth = 2; for (let y = 6; y < h; y += 9) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 3); g.stroke(); }
  g.fillStyle = '#FBF7EE'; rr2(g, 26, 26, w - 52, 600, 22); g.fill();
}
function badge(g, w, h, text, t, hot = 0, struck = 0, under = '') {
  const y0 = 666, bh = 170; g.save(); g.translate(w / 2, y0 + bh / 2); g.scale(1 + 0.08 * hot, 1 + 0.08 * hot); g.translate(-w / 2, -(y0 + bh / 2));
  g.fillStyle = hot > 0.02 ? `rgba(247,166,0,${0.9})` : '#FBF7EE'; rr2(g, 40, y0, w - 80, bh, 30); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  // a clock icon
  g.beginPath(); g.arc(112, y0 + bh / 2, 44, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.lineWidth = 7; g.beginPath(); g.moveTo(112, y0 + bh / 2); g.lineTo(112, y0 + bh / 2 - 28); g.moveTo(112, y0 + bh / 2); g.lineTo(134, y0 + bh / 2 + 8); g.stroke();
  g.fillStyle = INK; g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = "800 76px Figtree"; g.fillText(text, 178, y0 + bh / 2 + 4);
  if (struck > 0) { g.strokeStyle = RED; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(170, y0 + bh / 2 + 4); g.lineTo(170 + (w - 250) * struck, y0 + bh / 2 + 4); g.stroke(); }
  g.restore();
  if (under) { g.fillStyle = INK; g.textAlign = 'center'; g.font = "800 40px Figtree"; g.fillText(under, w / 2, y0 + bh + 44); }
}
function drawShelfPrint(t) {
  const { g, cv, tx } = SP, w = cv.width, h = cv.height; cardboard(g, w, h);
  // the finished bookcase, as drawn on the box: everything fits
  const x0 = 150, y0 = 70, bw = 220, bh = 470;
  g.fillStyle = '#F1E4CC'; g.fillRect(x0, y0, bw, bh); g.lineWidth = 9; g.strokeStyle = INK; g.strokeRect(x0, y0, bw, bh);
  for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(x0, y0 + k * bh / 4); g.lineTo(x0 + bw, y0 + k * bh / 4); g.stroke(); }
  const BOOK = ['#3B6FB8', '#C8423A', '#2FA39A', '#F2B134', '#7A4FA0', '#4C9A62'];
  for (let k = 0; k < 4; k++) { let x = x0 + 14; const yb = y0 + (k + 1) * bh / 4 - 6; for (let j = 0; j < 6 && x < x0 + bw - 30; j++) { const bwid = 18 + ((k * 7 + j * 5) % 3) * 6, bhh = 70 + ((k + j) % 3) * 14; if (k === 1 && j > 2) break; g.fillStyle = BOOK[(k + j * 2) % 6]; g.fillRect(x, yb - bhh, bwid, bhh); g.lineWidth = 3; g.strokeRect(x, yb - bhh, bwid, bhh); x += bwid + 4; } }
  g.fillStyle = '#4C9A62'; g.beginPath(); g.arc(x0 + bw - 48, y0 + bh / 4 + 30 + bh / 4 - 92, 26, 0, 7); g.fill(); g.fillStyle = '#C8423A'; g.fillRect(x0 + bw - 66, y0 + bh / 2 - 46, 36, 40);
  // a happy little builder, done
  g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.arc(96, 420, 20, 0, 7); g.stroke(); g.beginPath(); g.moveTo(96, 440); g.lineTo(96, 500); g.moveTo(96, 500); g.lineTo(76, 540); g.moveTo(96, 500); g.lineTo(116, 540); g.moveTo(96, 455); g.lineTo(70, 430); g.moveTo(96, 455); g.lineTo(124, 432); g.stroke();
  g.fillStyle = INK; g.font = "800 30px Inter"; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText('× 1', 66, 590);
  g.fillStyle = 'rgba(30,26,20,.75)'; g.font = "700 26px Inter"; g.textAlign = 'right'; g.fillText('BOOKCASE · EASY', w - 50, 590);
  badge(g, w, h, '1 HOUR', t, win(t, T.hour, T.turn - 0.1, 0.08, 0.3) + win(t, T.box6, T.b7, 0.1, 0.3) + win(t, T.minutes - 0.2, T.b12, 0.1, 0.3), seg(t, T.three11, T.minutes + 0.35));
  tx.needsUpdate = true;
}
// the trade box: a loss, then the plan (three green steps back to even), "3 TRADES"; later "about 1 in 5", then the real way back (15 trades)
const LV = lv => 170 + (-lv) * 82;                                                // y on the print for a level (0 = even, -3 = three trades down)
function drawTradePrint(t) {
  const { g, cv, tx } = TP, w = cv.width, h = cv.height; cardboard(g, w, h);
  g.textBaseline = 'alphabetic';
  // axes and the "even" line
  g.strokeStyle = 'rgba(30,26,20,.18)'; g.lineWidth = 3; for (let lv = -4; lv <= 0; lv++) { g.beginPath(); g.moveTo(56, LV(lv)); g.lineTo(w - 50, LV(lv)); g.stroke(); }
  const evenHot = win(t, T.even7, T.rehook, 0.1, 0.4) + win(t, PATH_T[14], T.b11, 0.1, 0.5);
  g.setLineDash([16, 12]); g.strokeStyle = evenHot > 0.05 ? AMB : INK; g.lineWidth = 6 + 4 * evenHot; g.beginPath(); g.moveTo(56, LV(0)); g.lineTo(w - 50, LV(0)); g.stroke(); g.setLineDash([]);
  g.fillStyle = INK; g.font = "800 30px Inter"; g.textAlign = 'right'; g.fillText('EVEN', w - 52, LV(0) - 16);
  // the columns: before the real path, the loss and three plan steps are spread out; then everything squeezes into 16 columns
  const sq = eio(seg(t, T.b10 - 0.1, T.b10 + 0.45));
  const colX = i => lerp(150 + i * 88, 112 + i * 23.5, sq);                        // i = 0..2 the plan's steps; the real path uses the 16-column scale
  // the loss: a red fall from even to three trades down
  const lossHot = win(t, T.loss, T.plan7 + 0.1, 0.08, 0.3);
  g.strokeStyle = RED; g.lineWidth = 12 + 6 * lossHot; g.lineCap = 'round'; g.beginPath(); g.moveTo(66, LV(0)); g.lineTo(lerp(100, 82, sq), LV(-3)); g.stroke();
  if (sq < 0.99) { g.globalAlpha = 1 - sq; g.fillStyle = RED; g.font = "800 34px Inter"; g.textAlign = 'left'; g.fillText('a loss', 108, LV(-1.5) + 14); g.globalAlpha = 1; }
  // the plan: three green steps up (dashed: the picture), each pops in on its word; before b7 they are already printed
  for (let i = 0; i < 3; i++) {
    const shown = t < T.b7 ? 1 : back(seg(t, STEP_T[i], STEP_T[i] + 0.25)), x = colX(i), y1 = LV(-3 + i), y2 = LV(-2 + i), bwid = lerp(56, 16, sq);
    if (shown <= 0.01) continue; const hot = t >= T.b7 ? win(t, STEP_T[i], STEP_T[i] + 0.5, 0.05, 0.3) : 0;
    g.fillStyle = GRN; g.globalAlpha = sq > 0.5 ? 0.45 : 1; g.fillRect(x - bwid / 2, y2 + (y1 - y2) * (1 - shown), bwid, (y1 - y2) * shown); g.globalAlpha = 1;
    if (hot > 0) { g.strokeStyle = '#fff'; g.lineWidth = 6 * hot; g.strokeRect(x - bwid / 2, y2, bwid, y1 - y2); }
    if (sq < 0.5) { g.strokeStyle = AMB; g.lineWidth = 6; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(x - bwid / 2 - 30 + (i === 0 ? 0 : 0), y1); g.lineTo(x - bwid / 2, y1); g.stroke(); g.setLineDash([]); }
  }
  if (sq < 0.99) { g.globalAlpha = 1 - sq; g.fillStyle = GRN; g.font = "800 34px Inter"; g.textAlign = 'center'; g.fillText('3 good trades', colX(1), LV(-3) + 62); g.globalAlpha = 1; }
  // "about 1 in 5": a stamp across the plan
  { const s = seg(t, T.one9 - 0.05, T.one9 + 0.18); if (s > 0) { const sc = lerp(1.6, 1, eo(s)), a = Math.min(1, s * 2) * (1 - 0.65 * seg(t, T.b10, T.b10 + 0.4));
    g.save(); g.globalAlpha = a; g.translate(w / 2 + 10, 300); g.rotate(-0.2); g.scale(sc, sc); g.strokeStyle = RED; g.lineWidth = 9; rr2(g, -190, -58, 380, 116, 18); g.stroke(); g.fillStyle = RED; g.textAlign = 'center'; g.font = "800 56px Figtree"; g.fillText('ABOUT 1 IN 5', 0, 20); g.restore(); } }
  // the real way back: 15 trades, green up, red down
  { let lv = -3; for (let i = 0; i < PATH.length; i++) { const u = seg(t, PATH_T[i], PATH_T[i] + 0.12); if (u <= 0) break; const up = PATH[i] === 'W', nv = lv + (up ? 1 : -1), x = 112 + (i + 1) * 23.5 + 23.5 * 0, y1 = LV(lv), y2 = LV(nv), bw = 17;
      g.fillStyle = up ? GRN : RED; const top = Math.min(y1, y2), hh = Math.abs(y2 - y1); g.fillRect(x - bw / 2, up ? y1 - hh * u : y1, bw, hh * u); lv = nv; }
    const n = PATH_T.filter(x => t >= x).length;
    if (n > 0 && t < T.b11 + 0.5) { g.fillStyle = INK; g.font = "800 36px JBM"; g.textAlign = 'left'; g.fillText(`trade ${n}`, 62, 600); }
    if (t >= PATH_T[14] + 0.1) { const a = seg(t, PATH_T[14] + 0.1, PATH_T[14] + 0.35); g.globalAlpha = a; g.fillStyle = AMB; rr2(g, w - 230, LV(0) + 14, 182, 56, 14); g.fill(); g.fillStyle = INK; g.font = "800 32px Inter"; g.textAlign = 'center'; g.fillText('EVEN ✓', w - 139, LV(0) + 54); g.globalAlpha = 1; } }
  // the box's promise, and later its correction
  const hot = win(t, T.boxUp + 0.3, T.why, 0.1, 0.3) + win(t, T.trades7, T.rehook, 0.08, 0.3) + win(t, T.three12, T.b13, 0.08, 0.3);
  badge(g, w, h, '3 TRADES', t, hot, seg(t, T.fifteen, T.fifteen + 0.35) * (1 - seg(t, T.b12, T.b12 + 0.3)), t > T.fifteen && t < T.b12 + 0.2 ? '15 on average' : '');
  tx.needsUpdate = true;
}

// ───────────────────────── the bookcase you are building: eight parts, each either in its place or lying on the rug
// It stands turned a little toward the sofa (BROT), so the camera sees its front and its right side; the right side is the panel you lift first.
const BO = [-0.55, 0, -2.45], BROT = -0.55;                                       // where the bookcase stands, and its turn about y
const BW = 0.92, BHt = 1.9, BD = 0.34, TH = 0.035;
const WOOD = 0xF1E4CC, BACKC = 0xB89A72;
const buildG = new THREE.Group(); buildG.position.set(...BO); buildG.rotation.y = BROT; scene.add(buildG); buildG.updateMatrixWorld();
const BQinv = buildG.quaternion.clone().invert();
const toLocal = w => { const v = new THREE.Vector3(...w).sub(new THREE.Vector3(...BO)).applyQuaternion(BQinv); return [v.x, v.y, v.z]; };
const toWorld = l => { const v = new THREE.Vector3(...l).applyQuaternion(buildG.quaternion).add(new THREE.Vector3(...BO)); return [v.x, v.y, v.z]; };
function slab(w, h, d, col) { const b = new GB(); b.box(w, h, d, col, 0, 0, 0); return b.mesh(); }
const PARTS = [
  { k: 'R', s: [TH, BHt, BD], f: [(BW - TH) / 2, BHt / 2, 0], hinge: 1 },
  { k: 'L', s: [TH, BHt, BD], f: [-(BW - TH) / 2, BHt / 2, 0], fl: [-1.75, FL + TH / 2, -0.95], fr: [0, 0.35, Math.PI / 2] },
  { k: 'bottom', s: [BW - 2 * TH, TH, BD], f: [0, 0.07, 0], fl: [1.8, FL + TH / 2, -2.25], fr: [0, 0.3, 0] },
  { k: 'top', s: [BW - 2 * TH, TH, BD], f: [0, BHt - TH / 2, 0], fl: [-0.2, FL + TH / 2, -1.75], fr: [0, -0.5, 0] },
  { k: 's1', s: [BW - 2 * TH, 0.03, BD - 0.02], f: [0, 0.55, 0.01], fl: [1.8, FL + 2.5 * TH, -2.25], fr: [0, 0.36, 0] },
  { k: 's2', s: [BW - 2 * TH, 0.03, BD - 0.02], f: [0, 1.0, 0.01], fl: [1.8, FL + 3.5 * TH, -2.25], fr: [0, 0.18, 0] },
  { k: 's3', s: [BW - 2 * TH, 0.03, BD - 0.02], f: [0, 1.45, 0.01], fl: [1.8, FL + 4.5 * TH, -2.25], fr: [0, 0.27, 0] },
  { k: 'back', s: [BW, BHt, 0.012], f: [0, BHt / 2, -BD / 2 - 0.006], fl: [-2.05, FL + 0.006, -0.35], fr: [-Math.PI / 2, 0, 0.05] },
];
// when each part goes in (u = 1) or comes out again (u = 0): the setbacks are the dips
const PK = {
  R: [[-1, 0.7], [1.05, 1], [T.beat2, 1], [T.thud, 0], [T.why - 0.6, 0], [T.why + 0.55, 1]],
  L: [[T.b4 + 0.2, 0], [T.b4 + 1.3, 1]],
  bottom: [[T.thesis - 0.2, 0], [T.thesis + 0.6, 1]],
  top: [[T.took - 0.5, 0], [T.took + 0.2, 1], [T.topOff, 1], [T.topOff + 0.42, 0], [T.b6 - 0.4, 0], [T.b6 + 0.4, 1]],
  s1: [[T.short - 0.1, 0], [T.short + 0.6, 1]],
  s2: [[T.b11 + 0.2, 0], [T.b11 + 0.9, 1]],
  s3: [[T.minutes, 0], [T.minutes + 0.7, 1]],
  back: [[T.maybe1 + 0.1, 0], [T.maybe1 + 1.0, 1]],
};
function uAt(k, t) { const a = PK[k]; if (t <= a[0][0]) return a[0][1]; for (let i = 1; i < a.length; i++) if (t < a[i][0]) { const [t0, v0] = a[i - 1], [t1, v1] = a[i]; const x = c01((t - t0) / (t1 - t0)); return lerp(v0, v1, v1 < v0 ? ei(x) : eio(x)); } return a[a.length - 1][1]; }
const _q1 = new THREE.Quaternion(), _e = new THREE.Euler();
for (const p of PARTS) { p.m = slab(...p.s, p.k === 'back' ? BACKC : WOOD); buildG.add(p.m); if (p.fl) { p.lf = toLocal(p.fl); p.q0 = BQinv.clone().multiply(new THREE.Quaternion().setFromEuler(_e.set(...p.fr))); } }
function placeParts(t) {
  for (const p of PARTS) {
    const u = uAt(p.k, t);
    if (p.hinge) {                                                              // the right side stands up and falls down about its bottom outer edge (toward +x, local)
      const sd = p.hinge; let th = (1 - u) * Math.PI / 2; if (t > T.thud && t < T.thud + 0.35) th -= 0.07 * Math.sin(Math.PI * seg(t, T.thud, T.thud + 0.35));   // a little bounce on the floor
      const cx = sd * (-TH / 2 * Math.cos(th) + BHt / 2 * Math.sin(th)), cy = TH / 2 * Math.sin(th) + BHt / 2 * Math.cos(th);
      p.m.position.set(sd * BW / 2 + cx, FL * Math.sin(th) + cy, 0); p.m.rotation.set(0, 0, -sd * th); continue;
    }
    const f = p.f, arc = Math.sin(Math.PI * u) * (p.k === 'back' ? 0.9 : 0.55) * (uAt(p.k, t + 0.05) < u ? 0.25 : 1);
    p.m.position.set(lerp(p.lf[0], f[0], u), lerp(p.lf[1], f[1], u) + arc, lerp(p.lf[2], f[2], u));
    p.m.quaternion.copy(p.q0).slerp(_q1.identity(), u);
  }
}
// screws and an Allen key on the rug; one screw the kid has
const SCREW_G = (() => { const b = new GB(); b.cyl(0.014, 0.014, 0.07, 6, 0xC9CED6, 0, 0.035, 0); b.cyl(0.03, 0.03, 0.012, 8, 0xB8BEC8, 0, 0.074, 0); return b.geo(); })();
const SCREWS = []; { const rq = rng(4747); for (let i = 0; i < 22; i++) { const m = new THREE.Mesh(SCREW_G, MAT); const a = rq() * 6.28, r = 0.12 + rq() * 0.6; m.userData = { x: -0.25 + Math.cos(a) * r, z: -0.7 + Math.sin(a) * r * 0.6, ry: rq() * 6.28, ph: rq() }; scene.add(m); SCREWS.push(m); } }
const keyM = (() => { const b = new GB(); b.box(0.16, 0.022, 0.022, 0x3A3F48, 0.08, 0, 0); b.box(0.022, 0.022, 0.06, 0x3A3F48, 0, 0, 0.03); const m = b.mesh(); m.position.set(-0.75, FL + 0.012, -0.95); m.rotation.y = 0.6; return m; })(); scene.add(keyM);
const bagM = (() => { const b = new GB(); b.box(0.24, 0.05, 0.18, 0xE6EEF4, 0, 0.025, 0); return b.mesh(); })(); bagM.position.set(0.15, FL, -0.45); scene.add(bagM);
const kidScrew = new THREE.Mesh(SCREW_G, new THREE.MeshLambertMaterial({ color: 0xFFE9B0, emissive: 0xF7A600, emissiveIntensity: 0.5 })); kidScrew.scale.setScalar(2.6); scene.add(kidScrew);

// ───────────────────────── people and the cat
const SIT_Y = -0.38;
const ang = (dx, dz) => Math.atan2(-dz, dx);                                    // rotation.y that faces a model (facing +x) along (dx, dz)
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0xC98A3C];
const Pp = person({ robe: 0x2FA39A, skin: SKIN[1], short: HAIR[3] }); Pp.position.set(SOF[0] + 0.1, SIT_Y + 0.08, SOF[1] - 0.25); Pp.rotation.y = ang(1, 0.15); scene.add(Pp);   // on the sofa with the instructions
const sheet = new THREE.Group(); { const b = new GB(); b.box(0.012, 0.44, 0.62, 0xFBFAF6, 0, 0, 0); for (let i = 0; i < 3; i++) { b.box(0.016, 0.12, 0.16, 0x9AA2AE, 0, 0.1, -0.2 + i * 0.2); b.box(0.016, 0.02, 0.16, 0x5A626C, 0, -0.08, -0.2 + i * 0.2); } b.box(0.017, 0.05, 0.05, 0xC8423A, 0, 0.18, 0.25); sheet.add(b.mesh()); } scene.add(sheet);
const Kd = person({ robe: 0xC8423A, skin: SKIN[2], short: HAIR[0], s: 0.6 }); scene.add(Kd);                                                                   // the kid, on the rug
const KID = [1.45, -0.35];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.14 });
const youG = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }); youG.material = YOU_MAT; scene.add(youG);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.66, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); scene.add(youRing);
// where you are: holding up the left side; jumping back as it falls; round the bookcase as the parts go in; over to the boxes; back; done
const SPOT = { lift: toWorld([0.98, 0, -0.12]), hop: toWorld([1.05, 0, -0.85]), left: toWorld([-0.95, 0, 0.5]), front: toWorld([0.05, 0, 0.85]), box: [1.72, 0, -2.62], end: [0.65, 0, -1.2] };
const YK = [
  [-1, SPOT.lift[0], SPOT.lift[2], 'f'], [T.beat2 - 0.12, SPOT.lift[0], SPOT.lift[2], 'f'], [T.thud - 0.04, SPOT.hop[0], SPOT.hop[2], 'f'], [T.why - 0.75, SPOT.hop[0], SPOT.hop[2], 'f'], [T.why - 0.25, SPOT.lift[0], SPOT.lift[2], 'f'],
  [T.b4 + 0.05, SPOT.lift[0], SPOT.lift[2], 'f'], [T.b4 + 0.75, SPOT.left[0], SPOT.left[2], 'l'], [T.thesis - 0.3, SPOT.left[0], SPOT.left[2], 'l'], [T.thesis + 0.25, SPOT.front[0], SPOT.front[2], 'b'], [T.short + 0.8, SPOT.front[0], SPOT.front[2], 'b'],
  [T.b7 - 0.15, SPOT.front[0], SPOT.front[2], 'b'], [T.b7 + 1.2, SPOT.box[0], SPOT.box[2], 'x'], [T.b11 - 0.2, SPOT.box[0], SPOT.box[2], 'x'], [T.b11 + 0.8, SPOT.front[0], SPOT.front[2], 'b'], [T.b13 - 0.2, SPOT.front[0], SPOT.front[2], 'b'],
  [T.maybe1 + 1.3, SPOT.end[0], SPOT.end[2], 'd'], [DUR + 1, SPOT.end[0], SPOT.end[2], 'd'],
];
const toBO = sp => [BO[0] - sp[0], BO[2] - sp[2]];
const PANEL = toWorld([0.45, 0, 0]);
const FACE = { f: [PANEL[0] - SPOT.lift[0], PANEL[2] - SPOT.lift[2]], l: toBO(SPOT.left), b: toBO(SPOT.front), x: [0.55, -1], d: toBO(SPOT.end) };   // which way you face at each spot
function youAt(t) {                                                              // [x, y, z, rotY, walking]
  let i = 0; while (i < YK.length - 2 && t >= YK[i + 1][0]) i++;
  const a = YK[i], b = YK[i + 1], u = c01((t - a[0]) / (b[0] - a[0])), moving = (a[1] !== b[1] || a[2] !== b[2]) && u > 0 && u < 1;
  const e = eio(u), x = lerp(a[1], b[1], e), z = lerp(a[2], b[2], e);
  const fa = FACE[moving ? b[3] : (u >= 1 ? b[3] : a[3])]; let ry = ang(fa[0], fa[1]);
  if (moving) ry = ang(b[1] - a[1], b[2] - a[2]);
  return [x, moving ? Math.abs(Math.sin(t * 11)) * 0.07 : 0, z, ry, moving ? 1 : 0];
}
const cat = blackCat(); cat.scale.setScalar(1.1); scene.add(cat);
function catAt(t) { const u = seg(t, -0.6, 3.0), x = lerp(-2.5, 0.75, eio(u)), z = lerp(0.35, -0.45, eio(u)); const jump = t > T.thud && t < T.thud + 0.5 ? 0.45 * Math.sin(Math.PI * seg(t, T.thud, T.thud + 0.5)) : 0; return [x, jump, z, u > 0 && u < 1]; }

// ───────────────────────── camera path (spherical keys around a target; dn puts the subject below the middle of the frame, under the captions)
const SBP = [SBX, 1.0, BOXZ], TBP = [TBX, 1.0, BOXZ];
const CAM = [
  { t: 0, tg: [-0.45, 0.75, -1.3], d: 20.5, az: 10, el: 34, dn: 3.4 },                                  // frame 0: the whole room in the sun: you lift the side, the partner reads, the kid, the cat, the box
  { t: 1.3, tg: [0.2, 0.9, -2.1], d: 12.8, az: 6, el: 27, dn: 3.8, mv: 1 },
  { t: T.thud + 0.25, tg: [0.45, 0.95, -2.4], d: 11.6, az: 6, el: 25, dn: 3.6, mv: 3 },                    // the side falls flat; you jump back
  { t: T.hour - 0.2, tg: [0.8, 1.0, -2.8], d: 10.8, az: 6, el: 21, dn: 3.4, mv: 1 },                       // "an hour?": the box says 1 hour, the clock says otherwise
  { t: T.turn - 0.05, tg: [1.0, 1.05, -3.0], d: 10.2, az: 5, el: 19, dn: 3.2 },
  { t: T.boxUp + 0.45, tg: [2.25, 1.0, BOXZ], d: 7.4, az: -2, el: 10, dn: 2.6, mv: 3 },                   // the turn: a second box unfolds beside the first
  { t: T.why - 0.1, tg: [2.25, 1.0, BOXZ], d: 7.0, az: -3, el: 10, dn: 2.6 },
  { t: T.why + 0.5, tg: [-0.4, 0.8, -1.5], d: 13.5, az: 12, el: 36, dn: 7.0, mv: 1 },                      // "here's why": back up over the room; the study's bars float above it
  { t: T.t56, tg: [-0.4, 0.8, -1.6], d: 12.8, az: 9, el: 35, dn: 7.0 },
  { t: T.short + 0.3, tg: [-0.2, 0.85, -1.7], d: 11.4, az: 4, el: 33, dn: 6.6, mv: 1 },
  { t: T.b6 + 0.15, tg: [-0.2, 0.85, -1.8], d: 11.0, az: 2, el: 32, dn: 6.0 },
  { t: T.picture6 + 0.15, tg: SBP, d: 5.2, az: 6, el: 8, dn: 1.3, mv: 3 },                                // "the picture on the box"
  { t: T.b7 - 0.05, tg: SBP, d: 4.9, az: 4, el: 8, dn: 1.3 },
  { t: T.b7 + 0.45, tg: TBP, d: 5.2, az: -4, el: 8, dn: 1.3, mv: 3 },                                    // "after a loss": the trade box
  { t: T.even7 + 0.2, tg: TBP, d: 5.0, az: -6, el: 8, dn: 1.3 },
  { t: T.rehook + 0.35, tg: [TBX, 1.15, BOXZ], d: 3.7, az: -8, el: -10, dn: 0.4, mv: 3 },     // the rehook: low, beside you, looking up at three easy steps
  { t: T.b9 - 0.05, tg: [TBX, 1.15, BOXZ], d: 3.9, az: -10, el: -9, dn: 0.4 },
  { t: T.b9 + 0.5, tg: [2.3, 0.95, -3.3], d: 9.6, az: -2, el: 12, dn: 5.0, mv: 3 },                  // six in ten; one time in five: the strip above, the stamp on the box
  { t: T.five9 + 0.3, tg: [2.3, 0.95, -3.3], d: 9.2, az: -3, el: 12, dn: 5.0 },
  { t: T.b10 + 0.4, tg: TBP, d: 5.1, az: -3, el: 8, dn: 1.3, mv: 3 },                                    // the real way back draws across the box
  { t: T.b11 - 0.1, tg: TBP, d: 4.9, az: -4, el: 8, dn: 1.3 },
  { t: T.b11 + 0.9, tg: [0.4, 0.9, -2.3], d: 9.6, az: 10, el: 22, dn: 3.0, mv: 1 },                       // back to the bookcase at sunset: still not done
  { t: T.b12 - 0.05, tg: [0.4, 0.9, -2.3], d: 9.2, az: 8, el: 22, dn: 3.0 },
  { t: T.b12 + 0.6, tg: [1.4, 1.0, -2.9], d: 8.6, az: 4, el: 16, dn: 2.2, mv: 3 },                        // the two boxes: three minutes, three trades
  { t: T.b13 - 0.05, tg: [1.4, 1.0, -2.9], d: 8.4, az: 3, el: 16, dn: 2.2 },
  { t: T.b13 + 1.2, tg: [-0.3, 0.7, -1.4], d: 15.0, az: 11, el: 40, dn: 6.4, mv: 1 },                      // the last line: up and back, the whole room at night, the bookcase done
  { t: DUR + 0.4, tg: [-0.3, 0.7, -1.4], d: 18.0, az: 18, el: 45, dn: 6.4 },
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
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 0.6), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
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
.timer{font:800 46px/1 'JBM',monospace;color:#fff;background:rgba(8,10,26,.82);border:2.5px solid rgba(255,225,160,.7);padding:12px 20px 12px;border-radius:18px;box-shadow:0 10px 30px rgba(5,7,20,.45);text-align:center;}
.timer small{display:block;font:700 17px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#FFD27A;margin-bottom:8px;}
.timer.red{border-color:#FF5A4E;} .timer.red span{color:#FF8A80;}
.pair2{width:880px;box-sizing:border-box;padding:22px 30px 20px;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:30px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.pair2 .rw{display:flex;align-items:center;justify-content:space-between;font:700 36px/1.1 'Figtree',sans-serif;color:#fff;padding:12px 6px;}
.pair2 .rw + .rw{border-top:2px solid rgba(255,225,160,.25);}
.pair2 .rw b{font:800 46px/1 'JBM',monospace;color:#FFC84A;margin:0 6px;}
.pair2 .v{font:800 26px/1 'Inter',sans-serif;letter-spacing:.14em;text-transform:uppercase;padding:10px 16px;border-radius:12px;}
.pair2 .v.no{color:#fff;background:#E5483C;} .pair2 .v.yes{color:#1C1300;background:#F7A600;}
.strip.p5 .d i{width:64px;height:64px;}
.chip.am b{color:#1C1300;}
` }));
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', 'same thing · when you trade');
const youTag = mk('tag am', 'you'), timer = mk('timer', '<small>planned 1:00 · so far</small><span>0:10</span>'), timerV = timer.querySelector('span');
const hourTag = mk('tag am', 'the box says <b>1</b> hour'), boxTag = mk('tag', 'the box for your trade'), screwTag = mk('tag am', 'the missing screw'), topTag = mk('tag grey', 'it fell off');
const study = mk('board bars', '<div class="t">one study · students and their thesis</div>' +
  '<div class="br"><span class="w">planned</span><div class="bar"><i></i></div><span class="g">34</span></div>' +
  '<div class="br"><span class="w">took</span><div class="bar"><i></i></div><span class="g">56</span></div>' +
  '<div class="br"><span class="w">worst case</span><div class="bar"><i></i></div><span class="g">49</span></div>' +
  '<div class="d">even the worst case: too short</div><div class="src">average days · 33 students · Buehler, Griffin &amp; Ross, 1994</div>');
const sBars = [...study.querySelectorAll('.bar i')], sG = [...study.querySelectorAll('.g')], sD = study.querySelector('.d'), sRows = [...study.querySelectorAll('.br')];
sBars[2].style.background = 'repeating-linear-gradient(90deg,#9AA2B8 0 14px,rgba(154,162,184,.35) 14px 22px)';
const picTag = mk('chip am', 'the picture · everything fits'), lossTag = mk('chip', 'a loss · <b>3</b> trades down'), evenTag = mk('chip am', 'and you’re even');
const rehookChip = mk('chip am', 'it sounds easy');
const stripEl = mk('strip p5', '<div class="t">a strategy that wins <b>6</b> trades in <b>10</b></div><div class="d dd">' + [...DOTS].map(c => `<i data-c="${c}"></i>`).join('') + '</div>' +
  '<div class="t" style="margin-top:22px">3 wins in a row, right away</div><div class="d tt">' + '<i></i>'.repeat(5) + '</div><div class="f">about <b>1</b> time in <b>5</b></div><div class="src">exact odds: 21.6% · wins and losses the same size</div>');
const sDots = [...stripEl.querySelectorAll('.dd i')], sTiles = [...stripEl.querySelectorAll('.tt i')], sF = stripEl.querySelector('.f'), sSrc = stripEl.querySelector('.src');
const wayTag = mk('chip am', 'the way back · <b>15</b> on average');
const pairEl = mk('pair2', '<div class="rw"><span>a shelf in <b>3</b> minutes</span><span class="v no">nobody</span></div><div class="rw"><span>a loss back in <b>3</b> trades</span><span class="v yes">your plan</span></div>');
const pRows = [...pairEl.querySelectorAll('.rw')];
const doneTag = mk('tag am', 'done at last'), sleepTag = mk('tag grey', 'z z z');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Thesis times: Buehler, Griffin & Ross 1994 (averages, 33 students). Trades: our exact odds for a strategy\nthat wins 6 trades in 10, same-size wins and losses, independent trades. An illustration, not advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setHTML = (e, s) => { if (e.__h !== s) { e.innerHTML = s; e.__h = s; } };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.6, 0.01, 0.3), 1);
  const y = youAt(t);
  { const p = proj(y[0], 2.1 + y[1], y[2]); putW(youTag, p, inF(p) ? Math.max(win(t, -1, T.hour - 0.2, 0.01, 0.2), win(t, T.why + 0.6, T.study + 0.6, 0.25, 0.2), win(t, T.rehook + 0.4, T.b9 + 0.2, 0.2, 0.2), win(t, T.b11 + 0.9, T.b12 + 0.2, 0.25, 0.2), win(t, T.b13 + 1.2, DUR + 1, 0.3, 0.2)) : 0, 1); }
  // the timer: an hour planned; it races past the hour on "An hour?"
  { const so = clockAt(t) - (14 + 0 / 60), red = so > 1.0; setTxt(timerV, `${Math.floor(so)}:${String(Math.floor((so % 1) * 60)).padStart(2, '0')}`); setCls(timer, 'abs timer' + (red ? ' red' : ''));
    const p = proj(CK[0], CK[1] + 0.78, CK[2]); putW(timer, p, Math.max(win(t, -1, T.turn - 0.1, 0.01, 0.25), win(t, T.b11 + 0.9, T.b12 + 0.1, 0.25, 0.2)), (t > T.hour && t < T.hour + 0.4 ? 1 + 0.1 * Math.sin(Math.PI * seg(t, T.hour, T.hour + 0.4)) : 1)); }
  putW(hourTag, proj(...printPt(SBX, 0.5, 0.78)), win(t, T.hour - 0.05, T.turn - 0.05, 0.15, 0.2), pop(t, T.hour - 0.05));
  // the turn: the trade box unfolds
  put(chipA, W / 2, 472, win(t, T.same2 - 0.05, T.why + 0.2, 0.2, 0.2), pop(t, T.same2 - 0.05));
  putW(boxTag, proj(...printPt(TBX, 0.5, -0.08)), win(t, T.boxUp + 0.35, T.why + 0.2, 0.18, 0.2), pop(t, T.boxUp + 0.35));
  // chips (one line that says where we are)
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.picture7 - 0.05, T.three7 - 0.15, 'the same picture · after a loss'], [T.b10 + 0.1, T.fifteen - 0.2, 'the real way back'], [T.b11 + 0.15, T.b13 - 0.1, 'still building']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  // the study: planned 34 days, took 56, even the worst case (49) too short
  { const o = win(t, T.study - 0.1, T.b6 - 0.3, 0.25, 0.3);
    const wv = [34 * eo(seg(t, T.t34 - 0.1, T.t34 + 0.5)), 56 * eo(seg(t, T.t56 - 0.15, T.t56 + 0.55)), 48.6 * eo(seg(t, T.worst, T.worst + 0.6))];
    sBars.forEach((e, i) => { e.style.width = (wv[i] / 60 * 100).toFixed(1) + '%'; }); sG.forEach((e, i) => { e.style.opacity = (wv[i] > 1 ? 1 : 0).toString(); });
    sRows[1].style.opacity = seg(t, T.took - 0.2, T.took + 0.1).toFixed(2); sRows[2].style.opacity = seg(t, T.even5, T.even5 + 0.3).toFixed(2);
    sD.style.opacity = seg(t, T.short, T.short + 0.3).toFixed(2);
    put(study, W / 2, 650, o, pop(t, T.study - 0.1)); }
  putW(topTag, proj(-0.2, 0.55, -1.75), win(t, T.topOff + 0.25, T.even5 + 0.3, 0.12, 0.2), pop(t, T.topOff + 0.25), 920, 1500);
  { const k = kidAt(t); putW(screwTag, proj(k[0] + 0.05, 1.55, k[2]), win(t, T.screw + 0.1, T.b6, 0.12, 0.2), pop(t, T.screw + 0.1), 920, 1500); }
  // the picture on the box; the loss; even
  put(picTag, W / 2, 472, win(t, T.picture6 - 0.05, T.b7 - 0.05, 0.15, 0.2), pop(t, T.picture6 - 0.05));
  put(lossTag, W / 2, 472, win(t, T.loss, T.picture7 - 0.2, 0.15, 0.2), pop(t, T.loss));
  put(evenTag, W / 2, 472, win(t, T.even7, T.rehook - 0.05, 0.12, 0.2), pop(t, T.even7));
  put(rehookChip, W / 2, 412, win(t, T.three8, T.easy + 0.6, 0.18, 0.2), pop(t, T.three8));
  // six in ten; three in a row right away: about one time in five
  { const o = win(t, T.six - 0.15, T.b10 + 0.1, 0.22, 0.25);
    sDots.forEach((e, i) => setCls(e, t < DOT_T[i] ? '' : DOTS[i] === 'W' ? 'g' : 'r'));
    sTiles.forEach((e, i) => setCls(e, t < TILE_T[i] ? '' : i === 0 && t > T.one9 - 0.05 ? 'a' : 'x'));
    sF.style.opacity = seg(t, T.one9 - 0.05, T.one9 + 0.25).toFixed(2); sSrc.style.opacity = seg(t, T.five9 + 0.1, T.five9 + 0.4).toFixed(2);
    put(stripEl, W / 2, 690, o, pop(t, T.six - 0.15)); }
  put(wayTag, W / 2, 472, win(t, T.fifteen - 0.05, T.b11 + 0.1, 0.15, 0.2), pop(t, T.fifteen - 0.05));
  // three minutes, three trades
  { const o = win(t, T.three11 - 0.15, T.b13 + 0.05, 0.2, 0.25); pRows[1].style.opacity = seg(t, T.plan12, T.plan12 + 0.3).toFixed(2); put(pairEl, W / 2, 735, o, pop(t, T.three11 - 0.15)); }
  // done at last; the partner asleep
  putW(doneTag, proj(BO[0], 2.35, BO[2]), win(t, T.maybe1 + 1.1, DUR + 1, 0.25, 0.2), pop(t, T.maybe1 + 1.1), 1, 1060);
  putW(sleepTag, proj(Pp.position.x + 0.1, 1.75, Pp.position.z), win(t, T.b13 + 0.8, DUR + 1, 0.3, 0.2), 1, 1, 1060);
  // the last card
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 760, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}
function kidAt(t) { const hop = t > T.screw && t < T.screw + 0.6 ? 0.22 * Math.sin(Math.PI * seg(t, T.screw, T.screw + 0.6)) : 0.04 * Math.abs(Math.sin(t * 6)) * (t < T.b13 ? 1 : 0); return [KID[0], SIT_Y * 0.6 + hop, KID[1]]; }

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  nwM.opacity = 0.95 * night; shadeM.emissiveIntensity = 0.9 * night; lampLight.intensity = 9 * night; roomLight.intensity = 14 * night;
  // the clock
  { const h = clockAt(t); minH.rotation.z = -(h % 1) * Math.PI * 2; hourH.rotation.z = -(h % 12) / 12 * Math.PI * 2; }
  // the boxes
  drawShelfPrint(t); drawTradePrint(t);
  { const u = seg(t, T.boxUp, T.boxUp + 0.55); tradeBox.visible = u > 0.001; tradeBox.scale.set(1, Math.max(0.001, back(u)), 1); }
  { const g = Math.max(win(t, T.picture6, T.b7, 0.15, 0.3), 0.6 * win(t, T.hour, T.turn, 0.1, 0.3)), gt = Math.max(win(t, T.boxUp + 0.2, T.why, 0.1, 0.3), 0.7 * win(t, T.three12, T.b13, 0.1, 0.3));
    const tgt = gt > g ? TBX : SBX; boxGlow.position.set(tgt, 1.0, BOXZ - 0.25); boxGlow.material.opacity = 0.55 * Math.max(g, gt); }
  // the bookcase
  placeParts(t);
  SCREWS.forEach((m, i) => { const d = m.userData, b = t > T.thud && t < T.thud + 0.4 ? 0.12 * Math.sin(Math.PI * seg(t, T.thud + d.ph * 0.08, T.thud + 0.3 + d.ph * 0.08)) : 0; m.position.set(d.x, FL + Math.max(0, b), d.z); m.rotation.set(Math.PI / 2, d.ry, 0); });
  // the kid, the screw, the partner and the sheet
  { const k = kidAt(t); Kd.position.set(k[0], k[1], k[2]); Kd.rotation.y = ang(-0.6, 1) + 0.25 * Math.sin(t * 0.8); Kd.rotation.z = t > T.b13 + 0.6 ? -0.35 * seg(t, T.b13 + 0.6, T.b13 + 1.6) : 0;
    const held = t > T.screw - 0.05 && t < T.b6 + 0.1; kidScrew.visible = held || t < T.screw; kidScrew.position.set(k[0] + (held ? 0.05 : 0.35), held ? 1.25 + k[1] : FL + 0.02, k[2] + (held ? 0.2 : 0.15)); kidScrew.rotation.set(held ? 0 : Math.PI / 2, t * 2, held ? 0.4 * Math.sin(t * 9) : 0);
    if (t > T.b6 + 0.1) kidScrew.visible = false; }
  { const flip = win(t, T.why - 0.2, T.worst, 0.35, 0.35), asleep = seg(t, T.b13 + 0.4, T.b13 + 1.8);
    Pp.rotation.z = -0.05 + 0.03 * Math.sin(t * 1.1) - 0.32 * asleep; Pp.position.x = SOF[0] + 0.1 - 0.12 * asleep;
    sheet.position.set(SOF[0] + 0.62 - 0.25 * asleep, 1.02 - 0.42 * asleep, SOF[1] - 0.25); sheet.rotation.set(Math.PI * eio(flip) + 0.08 * Math.sin(t * 0.9), 0.25, -0.25 - 1.0 * asleep); }
  // you
  { const y = youAt(t), lift = t < T.thud ? 1 : 0, startle = win(t, T.beat2 + 0.05, T.thud + 0.4, 0.08, 0.3);
    youG.position.set(y[0], y[1] + 0.12 * startle, y[2]); youG.rotation.y = y[3]; youG.rotation.z = 0.04 * Math.sin(t * 1.7) + (y[4] ? 0 : 0.06 * Math.sin(t * 3.1)) * (1 - lift) + 0.18 * startle;
    youRing.position.set(y[0], FL + 0.012, y[2]); youRing.scale.setScalar(1 + 0.06 * Math.sin(t * 5)); youRing.material.opacity = 0.9; YOU_MAT.emissiveIntensity = 0.14 + 0.45 * night; }
  // the cat
  { const c = catAt(t); cat.position.set(c[0], c[1], c[2]); cat.rotation.y = ang(3.25, -0.8); cat.userData.legs.forEach((l, i) => { l.rotation.z = c[3] ? 0.5 * Math.sin(t * 12 + i * Math.PI / 2 + (i % 2) * Math.PI) : 0; }); cat.scale.y = 1.1 * (t > T.b13 + 0.5 ? 1 - 0.3 * seg(t, T.b13 + 0.5, T.b13 + 1.3) : 1); }

  setCamera(t);
  dome.position.copy(camera.position); stars.position.copy(camera.position);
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
    [SBX - BOXW / 2, SBX + BOXW / 2, RZ0, BOXZ + BOXD / 2, 0, BOXH, 'shelf box'], [TBX - BOXW / 2, TBX + BOXW / 2, RZ0, BOXZ + BOXD / 2, 0, BOXH, 'trade box'],
    [BO[0] - 0.6, BO[0] + 0.6, BO[2] - 0.5, BO[2] + 0.5, 0, BHt, 'bookcase'], [SOF[0] - 0.5, SOF[0] + 0.5, SOF[1] - 1.3, SOF[1] + 1.3, 0, 1.6, 'sofa'], [2.0, 2.5, -3.0, -2.5, 0, 1.9, 'you at the boxes']];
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', steps: STEP_T.map(r3), path: PATH_T.map((t, i) => [r3(t), PATH[i] === 'W']), dots: DOT_T.map((t, i) => [r3(t), DOTS[i] === 'W']), tiles: TILE_T.map(r3), sent: TIM.sentences.map(s => s.s),
  parts: Object.fromEntries(Object.entries(PK).map(([k, a]) => [k, a.map(([tt, v]) => [r3(tt), v])])) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '700 40px Inter', '800 62px Figtree', '800 76px Figtree', '800 36px JBM', '800 30px Inter', '700 26px Inter', '800 34px Inter', '800 56px Figtree', '800 40px Figtree', '800 46px JBM'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
