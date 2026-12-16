// The Green Zero (episode 77, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a casino hall under a glass roof, in daylight. At the roulette table you have chips on RED and on BLACK,
// the wheel is turning and the ball is running. It lands on red: red is paid, black is raked, you are back to nothing. At the turn the
// board behind the table becomes a trade (up or down?). "Here's why": the wheel from above, 37 pockets, one green zero; the ball drops into
// it and both your bets are raked. Then the board: trades up and down cancel out like red and black, and the fee in and the fee out
// bite every one (your zero). Rehook: a fee of a tenth of a percent, a tiny chip in your hand. Play for a 1% move: the wheel grows
// eight more green pockets, nine zeros. The players look at it and leave the table; you stay and take the trade on your phone.
// Golden, then sunset light through the glass; the croupier spins again.
import * as THREE from 'three';
import { SKIN, rng, GB, person, crowdGeos, palm } from './kit.js';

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
const OPEN = Object.assign({ words: 'wrong', text: 'captions', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                             // the ball lands on red: red paid, black raked
  red1: wt(1, 'red'), black1: wt(1, 'black'), same1: wt(1, 'same'), never1: wt(1, 'never'), win1: wt(1, 'win'),
  turn: S(2) - 0.05, same2: wt(2, 'same'), bet2: wt(2, 'bet'), trade2: wt(2, 'trade'),
  why: S(3) - 0.05,
  b4: S(4) - 0.05, one4: wt(4, 'one'), n37: wt(4, '37'), green4: wt(4, 'green'), zero4: wt(4, 'zero'), hits: wt(4, 'hits'), both4: wt(4, 'both'), lose4: wt(4, 'lose'),
  b5: S(5) - 0.05, guess: wt(5, 'guess'), up5: wt(5, 'up'), down5: wt(5, 'down'), wins5: wt(5, 'wins'), losses5: wt(5, 'losses'), cancel: wt(5, 'cancel'), red5: wt(5, 'red'), black5: wt(5, 'black'),
  b6: S(6) - 0.05, left6: wt(6, 'left'), zero6: wt(6, 'zero'), fee1: wt(6, 'fee', 0), in6: wt(6, 'in'), fee2: wt(6, 'fee', 1), out6: wt(6, 'out'),
  rehook: S(7) - 0.05, tenth: wt(7, 'tenth'), percent7: wt(7, 'percent'), feels: wt(7, 'feels'), nothing7: wt(7, 'nothing'),
  b8: S(8) - 0.05, play: wt(8, 'play'), pct1: wt(8, '1%'), move8: wt(8, 'move'), wheel8: wt(8, 'wheel'), nine8: wt(8, 'nine'), zeros8: wt(8, 'zeros'),
  b9: S(9) - 0.05, never9: wt(9, 'never'), wheel9: wt(9, 'wheel'), nine9: wt(9, 'nine'), zeros9: wt(9, 'zeros'), but9: wt(9, 'but'), take9: wt(9, 'take'), trade9: wt(9, 'trade'),
  b10: S(10) - 0.05, maybe1: wt(10, 'maybe', 0), luck: wt(10, 'luck'), maybe2: wt(10, 'maybe', 1), counted: wt(10, 'counted'), zeros10: wt(10, 'zeros'),
  end: E(10),
};
T.use = T.end + 0.3;
T.pay = T.beat2 + 0.42; T.rakeA = T.beat2 + 0.75; T.collect = T.never1 - 0.3;                  // spin A: red is paid, black is raked, you take your chips back
T.rebet = T.one4 + 0.05; T.rakeB = T.hits + 0.6;                                               // spin B: you cover both again; the zero takes both
T.grow0 = T.wheel8 + 0.12; T.growDt = (T.zeros8 + 0.15 - T.grow0) / 8;                         // eight more green pockets, one by one
T.leave = T.never9 + 0.15;                                                                      // the players leave the table
T.phone = T.but9 + 0.05;
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 60, 400);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.1, 3000);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.25; sun.shadow.camera.near = 1; sun.shadow.camera.far = 400; scene.add(sun, sun.target);
const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, glow, az, el, orb, orbS, win_) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, glow, az, el, orb: hx(orb), orbS, win: hx(win_) });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF4ECD2, 0xF2E8D6, 0xFFF1D6, 2.9, 0xFFF3E0, 0xC9926A, 2.0, 0, 35, 62, 0xFFF8E0, 38, 0xBFE4F7),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6D6A8, 0xFFC878, 2.7, 0xFFE2BE, 0xB07A50, 1.95, 0.35, 50, 46, 0xFFE0A0, 44, 0xFFD49A),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEEA27A, 0xFFA060, 2.4, 0xF2CFC8, 0x9A6A50, 1.9, 0.85, 62, 40, 0xFFB060, 56, 0xFFB27A),
};
// one afternoon under the glass: bright through the whole story, golden while the players leave, sunset on the last line
const SKY = [[0, 'DAY'], [T.never9 - 0.2, 'DAY'], [T.but9 + 0.4, 'GOLDEN'], [T.maybe1 - 0.2, 'GOLDEN'], [T.maybe2 + 1.6, 'SUNSET'], [DUR + 1, 'SUNSET']];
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
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return { cv, g: cv.getContext('2d'), tx }; }
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const ctext = (g, s, x, y, font, col, al = 'center') => { g.font = font; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };

// ───────────────────────── the hall: 36 x 30 m under a glass roof (x -18..18, z -14..16, roof at y 11)
const HX = 18, HZ0 = -14, HZ1 = 16, HH = 11;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x8E3440 })); floor.receiveShadow = true; scene.add(floor);
const hall = new GB(), hallNS = new GB();                                                       // hallNS: walls that cast no shadow (the sun comes in through the roof)
for (let x = -HX + 1.5; x < HX; x += 3) hall.box(0.08, 0.012, HZ1 - HZ0, 0xC99A4A, x, 0.006, (HZ0 + HZ1) / 2);          // a gold line pattern in the carpet
for (let z = HZ0 + 1.5; z < HZ1; z += 3) hall.box(2 * HX, 0.012, 0.08, 0xC99A4A, 0, 0.006, z);
for (let x = -HX + 3; x < HX; x += 3) for (let z = HZ0 + 3; z < HZ1; z += 3) hall.box(0.34, 0.014, 0.34, 0xD9B260, x, 0.007, z, 0, Math.PI / 4, 0);
hall.box(4.4, 0.02, 15, 0xA8404C, 0, 0.012, 6.5);                                                // a runner towards the table
// the back wall: cream, pilasters, tall arched windows, a gold frieze
hallNS.box(2 * HX, HH, 0.6, 0xF1E6CF, 0, HH / 2, HZ0 - 0.3); hallNS.box(2 * HX + 0.4, 0.6, 1.0, 0xE2D2B0, 0, HH - 0.3, HZ0 + 0.1); hallNS.box(2 * HX, 0.7, 0.8, 0xC9A24A, 0, 0.35, HZ0 + 0.1);
const WINS = [];
for (let x = -15; x <= 15; x += 5) { hallNS.box(0.7, HH - 0.6, 0.5, 0xFBF4E4, x - 2.5, (HH - 0.6) / 2, HZ0 + 0.1); WINS.push([x, HZ0 + 0.02]); }
hallNS.box(0.7, HH - 0.6, 0.5, 0xFBF4E4, 17.5, (HH - 0.6) / 2, HZ0 + 0.1);
// the side walls with arched windows, and the front wall
for (const sx of [-1, 1]) { hallNS.box(0.6, HH, HZ1 - HZ0, 0xF1E6CF, sx * (HX + 0.3), HH / 2, (HZ0 + HZ1) / 2); hallNS.box(1.0, 0.6, HZ1 - HZ0, 0xE2D2B0, sx * (HX - 0.1), HH - 0.3, (HZ0 + HZ1) / 2); hallNS.box(0.8, 0.7, HZ1 - HZ0, 0xC9A24A, sx * (HX - 0.1), 0.35, (HZ0 + HZ1) / 2);
  for (let z = HZ0 + 3; z < HZ1 - 1; z += 4.5) hallNS.box(0.5, HH - 0.6, 0.7, 0xFBF4E4, sx * (HX - 0.1), (HH - 0.6) / 2, z); }
hallNS.box(2 * HX, HH, 0.6, 0xF1E6CF, 0, HH / 2, HZ1 + 0.3); hallNS.box(2 * HX, 0.7, 0.8, 0xC9A24A, 0, 0.35, HZ1 - 0.1);
for (let x = -15; x <= 15; x += 5) { hallNS.box(0.7, HH - 0.6, 0.5, 0xFBF4E4, x - 2.5, (HH - 0.6) / 2, HZ1 - 0.1); WINS.push([x, HZ1 - 0.02]); }
// the glass roof: a grid of gold bars (they cast thin shadows), a sheet of glass
for (let x = -HX; x <= HX; x += 3) hall.box(0.16, 0.26, HZ1 - HZ0, 0xD8B45A, x, HH + 0.13, (HZ0 + HZ1) / 2);
for (let z = HZ0; z <= HZ1; z += 3) hall.box(2 * HX, 0.22, 0.14, 0xD8B45A, 0, HH + 0.11, z);
const hallM = hall.mesh(); scene.add(hallM);
const hallNM = hallNS.mesh(); hallNM.castShadow = false; scene.add(hallNM);
const glass = new THREE.Mesh(new THREE.PlaneGeometry(2 * HX, HZ1 - HZ0).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xCFEFFF, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, fog: false })); glass.position.set(0, HH, (HZ0 + HZ1) / 2); scene.add(glass);
// window panes: the sky's colour, lit from outside
const paneM = new THREE.MeshBasicMaterial({ color: 0xBFE4F7, toneMapped: false, fog: false });
{ const pb = new GB(); for (const [x, z] of WINS) { pb.box(3.2, 6.2, 0.06, 0xFFFFFF, x, 4.2, z); pb.cyl(1.6, 1.6, 0.06, 16, 0xFFFFFF, x, 7.3, z, Math.PI / 2, 0, 0); }
  for (const sx of [-1, 1]) for (let z = HZ0 + 5.25; z < HZ1 - 2; z += 4.5) { pb.box(0.06, 6.2, 3.0, 0xFFFFFF, sx * (HX - 0.02), 4.2, z); pb.cyl(1.5, 1.5, 0.06, 16, 0xFFFFFF, sx * (HX - 0.02), 7.3, z, 0, 0, Math.PI / 2); }
  scene.add(new THREE.Mesh(pb.geo(), paneM)); }
{ const fb = new GB(); for (const [x, z] of WINS) { fb.box(0.12, 6.2, 0.1, 0xE2D2B0, x, 4.2, z + 0.04); fb.box(3.2, 0.12, 0.1, 0xE2D2B0, x, 4.2, z + 0.04); } scene.add(fb.mesh()); }
// chandeliers: gold rings of little lights, hanging from the roof
const LAMP_M = new THREE.MeshBasicMaterial({ color: 0xFFE9B8, toneMapped: false });
const CHAND = [[-7, -5], [6.5, -5], [-6, 6], [7, 6], [0, -10]];
{ const gb = new GB(), lb = new GB(); for (const [x, z] of CHAND) { gb.cyl(0.04, 0.04, 2.0, 5, 0xC9A24A, x, HH - 1.0, z); gb.cyl(1.2, 1.2, 0.12, 16, 0xD8B45A, x, 8.6, z); gb.cyl(0.7, 0.7, 0.1, 12, 0xD8B45A, x, 9.2, z); gb.cone(0.35, 0.8, 8, 0xD8B45A, x, 8.2, z);
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; lb.ball(0.13, 0, 0xFFFFFF, x + Math.cos(a) * 1.2, 8.78, z + Math.sin(a) * 1.2); } for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; lb.ball(0.1, 0, 0xFFFFFF, x + Math.cos(a) * 0.7, 9.35, z + Math.sin(a) * 0.7); } }
  const gm = gb.mesh(); gm.castShadow = false; scene.add(gm); scene.add(new THREE.Mesh(lb.geo(), LAMP_M)); }
const chGlow = CHAND.map(([x, z]) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(255,228,170,0.9)', 'rgba(255,228,170,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5 })); sp.position.set(x, 8.9, z); sp.scale.setScalar(5.5); scene.add(sp); return sp; });
const warm = new THREE.PointLight(0xFFD9A0, 0, 26, 1.2); warm.position.set(0.5, 7.5, 1.5); scene.add(warm);
// rows of slot machines along the side walls (screens lit), palms in gold planters, three more roulette tables with players
const SLOT_M = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
{ const sb = new GB(), sl = new GB(); for (const sx of [-1, 1]) for (let z = HZ0 + 2.2; z < HZ1 - 2; z += 1.25) { if (z > -3 && z < 3.5) continue; const x = sx * (HX - 1.2);
    sb.box(1.0, 1.9, 1.0, 0x3A2F4A, x, 0.95, z); sb.box(1.1, 0.25, 1.1, 0xC9A24A, x, 1.98, z); sb.box(0.5, 0.06, 0.9, 0x2A2236, x - sx * 0.55, 1.0, z);
    sl.box(0.06, 0.62, 0.72, [0x7FD3FF, 0xFF7AB0, 0xFFD27A, 0x8AF0B0][Math.abs(Math.round(z * 3)) % 4], x - sx * 0.52, 1.45, z); }
  scene.add(sb.mesh()); scene.add(new THREE.Mesh(sl.geo(), SLOT_M)); }
{ const pr = rng(7702), pb = new GB(); for (const [x, z] of [[-15.5, -11.5], [15.5, -11.5], [-15.5, 13], [15.5, 13]]) { pb.cyl(0.8, 0.6, 1.0, 10, 0xC9A24A, x, 0.5, z); const p = palm(5.2, pr); p.position.set(x, 0.95, z); scene.add(p); } scene.add(pb.mesh()); }
const TABLES2 = [[-8.5, -5.5], [8.5, -6.5], [-9.5, 5.5]];
{ const b = new GB(); for (const [cx, cz] of TABLES2) { b.box(3.4, 0.12, 1.5, 0x1E7A4A, cx, 0.88, cz); b.box(3.6, 0.1, 1.7, 0x5A3418, cx, 0.8, cz); b.cyl(0.5, 0.55, 0.22, 16, 0x5A3418, cx - 1.2, 0.98, cz); b.cyl(0.42, 0.42, 0.05, 16, 0xC8423A, cx - 1.2, 1.1, cz); for (const [dx, dz] of [[-1.4, -0.6], [1.4, -0.6], [-1.4, 0.6], [1.4, 0.6]]) b.box(0.14, 0.78, 0.14, 0x3E2412, cx + dx, 0.39, cz + dz); } scene.add(b.mesh()); }

// ───────────────────────── the roulette table: felt along x, the wheel at the -x end
const TY = 0.92, WX = -1.75, WR = 0.7;                                                     // table top height, wheel centre x, bowl radius
const tbl = new GB();
tbl.box(5.2, 0.14, 1.9, 0x5A3418, 0, TY - 0.08, 0); for (const z of [-0.93, 0.93]) tbl.box(5.3, 0.09, 0.14, 0x7A4A24, 0, TY + 0.02, z); for (const x of [-2.6, 2.6]) tbl.box(0.14, 0.09, 2.0, 0x7A4A24, x, TY + 0.02, 0);
for (const [x, z] of [[-2.3, -0.7], [-2.3, 0.7], [2.3, -0.7], [2.3, 0.7], [0.2, -0.7], [0.2, 0.7]]) tbl.box(0.16, TY - 0.14, 0.16, 0x4A2A14, x, (TY - 0.14) / 2, z);
tbl.box(4.8, 0.12, 1.5, 0x3E2412, 0, 0.18, 0);
tbl.cyl(WR + 0.1, WR + 0.14, 0.2, 40, 0x5A3418, WX, TY - 0.06, 0); tbl.cyl(WR + 0.02, WR + 0.02, 0.04, 40, 0x2A170A, WX, TY + 0.0, 0);
const tblM = tbl.mesh(); scene.add(tblM);
// the felt, with the betting layout drawn on it (x -0.8..2.4, z -0.72..0.72)
const FX0 = -0.8, FX1 = 2.4, FZ0 = -0.72, FZ1 = 0.72;
const FELT = canvasTex(1280, 576);
{ const g = FELT.g, w = 1280, h = 576; g.fillStyle = '#1E7A4A'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#F4EFE2'; g.lineWidth = 5;
  const gx0 = 90, gx1 = 1230, gy0 = 30, gy1 = 330, cw = (gx1 - gx0) / 12, ch = (gy1 - gy0) / 3;
  const REDS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
  for (let c = 0; c < 12; c++) for (let r = 0; r < 3; r++) { const n = c * 3 + (3 - r), x = gx0 + c * cw, y = gy0 + r * ch; g.strokeRect(x, y, cw, ch); g.fillStyle = REDS.has(n) ? '#D8302C' : '#16161C'; g.beginPath(); g.ellipse(x + cw / 2, y + ch / 2, cw * 0.36, ch * 0.36, 0, 0, 7); g.fill(); ctext(g, String(n), x + cw / 2, y + ch / 2 + 2, '800 40px Figtree', '#FFFFFF'); }
  g.strokeRect(20, gy0, gx0 - 20, gy1 - gy0); g.fillStyle = '#2E9A5E'; g.fillRect(24, gy0 + 4, gx0 - 28, gy1 - gy0 - 8); ctext(g, '0', 55, (gy0 + gy1) / 2, '800 44px Figtree', '#FFFFFF');
  const oy0 = 360, oy1 = 540, ow = (gx1 - gx0) / 6, LAB = ['1-18', 'EVEN', 'RED', 'BLACK', 'ODD', '19-36'];
  for (let i = 0; i < 6; i++) { const x = gx0 + i * ow; g.strokeRect(x, oy0, ow, oy1 - oy0);
    if (LAB[i] === 'RED' || LAB[i] === 'BLACK') { g.fillStyle = LAB[i] === 'RED' ? '#D8302C' : '#16161C'; g.beginPath(); g.moveTo(x + ow / 2, oy0 + 22); g.lineTo(x + ow - 28, (oy0 + oy1) / 2); g.lineTo(x + ow / 2, oy1 - 22); g.lineTo(x + 28, (oy0 + oy1) / 2); g.closePath(); g.fill(); g.stroke(); }
    else ctext(g, LAB[i], x + ow / 2, (oy0 + oy1) / 2, '800 40px Figtree', '#F4EFE2'); }
  FELT.tx.needsUpdate = true; }
const feltM = new THREE.Mesh(new THREE.PlaneGeometry(FX1 - FX0, FZ1 - FZ0).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: FELT.tx })); feltM.position.set((FX0 + FX1) / 2, TY + 0.003, (FZ0 + FZ1) / 2); feltM.receiveShadow = true; scene.add(feltM);
const fp = (u, v) => [lerp(FX0, FX1, u / 1280), TY, lerp(FZ0, FZ1, v / 576)];          // felt canvas px -> world
const REDSPOT = fp(90 + 2.5 * 190, 450), BLACKSPOT = fp(90 + 3.5 * 190, 450);
const diaGlow = [REDSPOT, BLACKSPOT].map((p, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.42).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: radial(k ? 'rgba(255,255,255,0.8)' : 'rgba(255,90,70,0.95)', 'rgba(255,90,70,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0 })); m.position.set(p[0], TY + 0.01, p[2]); scene.add(m); return m; });

// the wheel: the rotor is a disc with the pockets painted on it (European order), so that green pockets can be added at the end
const EU = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const REDN = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
const RR = 0.6, R0 = 0.36, R1 = 0.585;                                                    // rotor radius, pocket ring
const ROT = canvasTex(1024, 1024);
const EXTRA_AFTER = [4, 9, 13, 18, 22, 27, 31, 35];                                         // where the eight added zeros go (after these base pockets)
const pocketA = i => i / 37 * Math.PI * 2;                                                  // base layout: pocket i is centred at angle i/37 of a turn
let rotKey = '';
function drawRotor(grow, hl) {                                                              // grow[k]: size of added zero k, 0..1; hl: glow of the zero
  const key = grow.map(x => x.toFixed(3)).join(',') + '|' + hl.toFixed(2); if (key === rotKey) return; rotKey = key;
  const g = ROT.g, c = 512, k = 512 / RR; g.clearRect(0, 0, 1024, 1024);
  g.fillStyle = '#3A2010'; g.beginPath(); g.arc(c, c, 512, 0, 7); g.fill();
  const list = []; EU.forEach((n, i) => { list.push({ n, w: 1, col: n === 0 ? '#1E9A50' : REDN.has(n) ? '#D8302C' : '#18181E', z0: n === 0 }); const e = EXTRA_AFTER.indexOf(i); if (e >= 0 && grow[e] > 0.001) list.push({ n: 0, w: grow[e], col: '#1E9A50', add: grow[e] }); });
  const Wt = list.reduce((s, p) => s + p.w, 0); let a = -(list[0].w / 2) / Wt * Math.PI * 2;
  for (const p of list) { const da = p.w / Wt * Math.PI * 2, a1 = a + da;
    g.beginPath(); g.arc(c, c, R1 * k, a, a1); g.arc(c, c, R0 * k, a1, a, true); g.closePath(); g.fillStyle = p.col; g.fill();
    if (p.z0 && hl > 0.01) { g.globalAlpha = hl; g.fillStyle = '#5BF08E'; g.fill(); g.globalAlpha = 1; }
    if (p.add) { g.globalAlpha = 0.6 * (1 - p.add) + 0.2; g.fillStyle = '#9BFFC0'; g.fill(); g.globalAlpha = 1; }
    g.strokeStyle = '#E2C27A'; g.lineWidth = 5; g.stroke();
    if (p.w > 0.45) { const am = (a + a1) / 2, rm = (R0 + R1) / 2 * k + 8; g.save(); g.translate(c + Math.cos(am) * rm, c + Math.sin(am) * rm); g.rotate(am + Math.PI / 2); ctext(g, String(p.n), 0, 0, `800 ${Math.round(30 * Math.min(1, p.w))}px Figtree`, '#FFFFFF'); g.restore(); }
    a = a1; }
  g.strokeStyle = '#C9A24A'; g.lineWidth = 10; g.beginPath(); g.arc(c, c, R1 * k + 4, 0, 7); g.stroke(); g.beginPath(); g.arc(c, c, R0 * k - 4, 0, 7); g.stroke();
  const gr = g.createRadialGradient(c, c, 20, c, c, R0 * k - 8); gr.addColorStop(0, '#B8823E'); gr.addColorStop(1, '#6A4020'); g.fillStyle = gr; g.beginPath(); g.arc(c, c, R0 * k - 8, 0, 7); g.fill();
  for (let i = 0; i < 4; i++) { const aa = i * Math.PI / 2; g.strokeStyle = '#E2C27A'; g.lineWidth = 8; g.beginPath(); g.moveTo(c + Math.cos(aa) * 70, c + Math.sin(aa) * 70); g.lineTo(c + Math.cos(aa) * (R0 * k - 20), c + Math.sin(aa) * (R0 * k - 20)); g.stroke(); }
  ROT.tx.needsUpdate = true;
}
const rotor = new THREE.Group(); rotor.position.set(WX, TY + 0.075, 0); scene.add(rotor);
{ const disc = new THREE.Mesh(new THREE.CircleGeometry(RR, 64).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: ROT.tx })); disc.receiveShadow = true; rotor.add(disc);
  const b = new GB(); b.cone(0.17, 0.17, 12, 0xC9A24A, 0, 0.085, 0); b.cyl(0.035, 0.035, 0.22, 6, 0xE2C27A, 0, 0.2, 0);
  for (const a of [0, Math.PI / 2, Math.PI, 1.5 * Math.PI]) b.cyl(0.02, 0.02, 0.26, 5, 0xE2C27A, Math.cos(a) * 0.12, 0.2, Math.sin(a) * 0.12, 0, -a, Math.PI / 2);
  b.cyl(RR + 0.012, RR + 0.012, 0.03, 48, 0x4A2A12, 0, -0.02, 0); rotor.add(b.mesh()); }
const rotA = t => 0.8 * t;                                                                  // the rotor turns slowly the whole time
const ballM = new THREE.Mesh(new THREE.IcosahedronGeometry(0.036, 1), new THREE.MeshBasicMaterial({ color: 0xFFFFFF, toneMapped: false })); scene.add(ballM);
const ballGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); ballGlow.scale.setScalar(0.24); scene.add(ballGlow);
// spins: [launch, start of the drop, pocket index in EU]; the ball sits in its pocket between spins. EU[1] is 32 (red), EU[0] the zero.
const SPINS = [[-2.4, T.beat2 - 0.45, 1], [T.why + 0.95, T.hits - 0.45, 0], [T.maybe1 - 0.1, DUR + 9, 6]];
const RUNR = 0.665, PKR = (R0 + R1) / 2;
function ballAt(t) {                                                                        // [x, y, z, in pocket 0..1]
  let s = SPINS[0]; for (const sp of SPINS) if (t >= sp[0]) s = sp;
  const [t0, td, pk] = s, tl = td + 0.45;
  const run = tt => 2.6 + 7.4 * (tt - t0) - 0.3 * Math.pow(tt - t0, 2);                      // the ball's angle while it runs (against the rotor)
  if (t < td) { const a = -run(Math.min(t, td)); return [WX + Math.cos(a) * RUNR, TY + 0.12, Math.sin(a) * RUNR, 0]; }
  const aRun = -run(td), aPk = rotA(tl) + pocketA(pk); let target = aPk; while (target > aRun) target -= Math.PI * 2; while (target < aRun - Math.PI * 2) target += Math.PI * 2;
  if (t < tl) { const u = seg(t, td, tl), a = lerp(aRun, target, eo(u)), r = lerp(RUNR, PKR, eio(u)); return [WX + Math.cos(a) * r, TY + 0.12 - 0.02 * u + 0.025 * Math.abs(Math.sin(u * 9)) * (1 - u), Math.sin(a) * r, u]; }
  const a = rotA(t) + pocketA(pk); return [WX + Math.cos(a) * PKR, TY + 0.105, Math.sin(a) * PKR, 1];
}
const zeroAt = t => { const a = rotA(t); return [WX + Math.cos(a) * PKR, TY + 0.1, Math.sin(a) * PKR]; };   // the green zero, in the world

// ───────────────────────── the board behind the table (a canvas on two posts, facing the table)
const SCX = -5.1, SCY = 3.4, SCZ = 0.0, SCW = 3.9, SCH = 2.925;                              // the board faces +x: its width runs along z
const boardG = new THREE.Group(); scene.add(boardG);
{ const b = new GB(); b.box(0.25, SCH + 0.4, SCW + 0.4, 0x23262E, SCX - 0.15, SCY, SCZ); for (const z of [SCZ - SCW / 2 + 0.5, SCZ + SCW / 2 - 0.5]) b.box(0.22, SCY - SCH / 2, 0.22, 0xC9A24A, SCX - 0.15, (SCY - SCH / 2) / 2, z); b.box(0.45, 0.28, SCW + 0.6, 0xC9A24A, SCX - 0.1, SCY + SCH / 2 + 0.26, SCZ); boardG.add(b.mesh()); }
const SCR = canvasTex(1024, 768);
const scrM = new THREE.MeshBasicMaterial({ map: SCR.tx, toneMapped: false, fog: false });
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCW, SCH), scrM); screen.rotation.y = Math.PI / 2; screen.position.set(SCX + 0.01, SCY, SCZ); boardG.add(screen);

// ───────────────────────── people: players round the table, the croupier, onlookers at the other tables
function figure(o = {}) {
  const g = new THREE.Group(), top = o.robe;
  const body = person({ robe: top, skin: o.skin, short: o.short, hair: o.hair, shirt: o.shirt, tie: o.tie, s: o.s ?? 1.0 }); g.add(body);
  const arm = new THREE.Group(); { const b = new GB(); b.cyl(0.07, 0.08, 0.52, 6, top, 0, -0.26, 0); b.ball(0.085, 0, o.skin, 0, -0.52, 0); arm.add(b.mesh()); }
  arm.position.set(0.1, 1.18, o.left ? -0.27 : 0.27); arm.rotation.z = 0.15; g.add(arm);
  g.userData = { arm, body }; scene.add(g); return g;
}
const faceTo = (dx, dz) => Math.atan2(-dz, dx);
const HAIRS = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0x8A3A22];
const PL = [                                                                               // x, z, facing, top, skin, hair, chip colour
  [-0.45, 1.32, faceTo(0, -1), 0x3B6FB8, SKIN[2], 0x2A1E16, 0x3B8FE0],
  [2.1, 1.32, faceTo(0, -1), 0x2FA39A, SKIN[0], 0x1C1C22, 0x2FC46A],
  [3.0, -0.75, faceTo(-1, 0.4), 0x7A4FA0, SKIN[3], 0x9A9FA6, 0xE8508A],
  [2.45, -1.38, faceTo(-0.2, 1), 0xD9664A, SKIN[2], 0x4A3222, 0x9A6AE0],
  [0.2, -1.38, faceTo(0.2, 1), 0x23315E, SKIN[4], 0x6B4A2E, 0x5AD0E0],
];
const players = PL.map(([x, z, f, top, skin, hair, chip], i) => { const g = figure({ robe: top, skin, short: hair, s: 0.97 + (i % 3) * 0.03 }); g.position.set(x, 0, z); g.rotation.y = f; g.userData.chip = chip; g.userData.ph = i * 1.37; g.userData.home = [x, z, f]; return g; });
const croupier = figure({ robe: 0x1C1C22, skin: SKIN[1], short: 0x1C1C22, shirt: 0xFFFFFF, tie: 0x8A1C1C }); croupier.position.set(-1.45, 0, -1.4); croupier.rotation.y = faceTo(0, 1);
// you: amber top, a ring at your feet; a tiny chip and then a phone in your hand
const YOU0 = [0.85, 1.32];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const youG = figure({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, s: 1.0 }); youG.userData.body.material = YOU_MAT; youG.position.set(YOU0[0], 0, YOU0[1]); youG.rotation.y = faceTo(0, -1);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.72, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false })); scene.add(youRing);
const tinyChip = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 14), new THREE.MeshBasicMaterial({ color: 0xFFC84A, toneMapped: false })); tinyChip.position.set(0.06, -0.6, 0); tinyChip.rotation.z = Math.PI / 2; youG.userData.arm.add(tinyChip);
const tinyGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(255,210,120,0.9)', 'rgba(255,210,120,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); tinyGlow.scale.setScalar(0.32); tinyGlow.position.copy(tinyChip.position); youG.userData.arm.add(tinyGlow);
const phone = new THREE.Group(); { const b = new GB(); b.box(0.05, 0.3, 0.16, 0x22262E, 0, 0, 0); phone.add(b.mesh()); const s = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.25, 0.13), new THREE.MeshBasicMaterial({ color: 0x8FDCFF, toneMapped: false })); s.position.x = 0.028; phone.add(s); }
phone.position.set(0.08, -0.6, 0); phone.rotation.z = -1.2; youG.userData.arm.add(phone);
// onlookers round the other tables and along the slots
const CG = crowdGeos(); const LOOK = [];
{ const lr = rng(7705); for (const [cx, cz] of TABLES2) for (let k = 0; k < 6; k++) { const side = k < 3 ? 1 : -1, x = cx - 1.0 + (k % 3) * 1.1, z = cz + side * 1.25; LOOK.push({ x, z, f: faceTo(0, -side), top: [0x3B6FB8, 0xC8423A, 0x2FA39A, 0x7A4FA0, 0xE8E2D0, 0x23315E][k], skin: SKIN[Math.floor(lr() * 5)], hair: HAIRS[Math.floor(lr() * 6)], ph: lr() * 6 }); }
  for (const [x, z, f] of [[-15.4, -8, faceTo(-1, 0)], [-15.4, -6.7, faceTo(-1, 0)], [15.4, -9.2, faceTo(1, 0)], [15.4, 8.2, faceTo(1, 0)], [-15.4, 9.5, faceTo(-1, 0)], [15.4, -4.5, faceTo(1, 0)]]) LOOK.push({ x, z, f, top: [0xE0A23A, 0x4C9A62, 0xD94F70][LOOK.length % 3], skin: SKIN[Math.floor(lr() * 5)], hair: HAIRS[Math.floor(lr() * 6)], ph: lr() * 6 });
  for (const [x, z] of [[-3.4, 2.0], [-3.9, -1.9], [2.7, 2.4], [-0.6, 2.5], [1.1, -2.7]]) LOOK.push({ x, z, f: Math.atan2(-(0 - z), 0 - x), top: [0x9A9FA6, 0x3B6FB8, 0xE8E2D0, 0x4C9A62, 0xD94F70][LOOK.length % 5], skin: SKIN[Math.floor(lr() * 5)], hair: HAIRS[Math.floor(lr() * 6)], ph: lr() * 6, near: 1 }); }
const lkB = new THREE.InstancedMesh(CG.body, new THREE.MeshLambertMaterial({ vertexColors: true }), LOOK.length), lkH = new THREE.InstancedMesh(CG.head, new THREE.MeshLambertMaterial({ vertexColors: true }), LOOK.length), lkR = new THREE.InstancedMesh(CG.hair, new THREE.MeshLambertMaterial({ vertexColors: true }), LOOK.length);
{ const c = new THREE.Color(); LOOK.forEach((p, i) => { lkB.setColorAt(i, c.set(p.top)); lkH.setColorAt(i, c.set(p.skin)); lkR.setColorAt(i, c.set(p.hair)); }); }
for (const m of [lkB, lkH, lkR]) { m.frustumCulled = false; m.castShadow = true; scene.add(m); }
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _p4 = new THREE.Vector3(), _s4 = new THREE.Vector3(), _ax = new THREE.Vector3(0, 1, 0);
function updateLookers(t) {
  LOOK.forEach((p, i) => { const bob = 0.015 * Math.sin(t * 1.7 + p.ph), lv = p.near ? seg(t, T.leave + 0.6 + (i % 3) * 0.2, T.leave + 2.6 + (i % 3) * 0.2) : 0;     // the near onlookers drift off with the players
    _q4.setFromAxisAngle(_ax, p.f + 0.15 * Math.sin(t * 0.5 + p.ph) + (lv > 0 ? Math.PI : 0)); const dx = Math.cos(p.f + Math.PI) * 4 * eio(lv), dz = -Math.sin(p.f + Math.PI) * 4 * eio(lv), s = 1 - seg(lv, 0.75, 1);
    _p4.set(p.x + dx, 0, p.z + dz); _s4.setScalar(Math.max(0.0001, s)); _m4.compose(_p4, _q4, _s4); lkB.setMatrixAt(i, _m4);
    _p4.set(p.x + dx, (1.43 + bob) * s, p.z + dz); _m4.compose(_p4, _q4, _s4); lkH.setMatrixAt(i, _m4); lkR.setMatrixAt(i, _m4); });
  for (const m of [lkB, lkH, lkR]) m.instanceMatrix.needsUpdate = true;
}
// the players leave the table when the wheel has nine zeros: they turn and walk out, the near onlookers too
function leaveAt(i, t) { const t0 = T.leave + [0.0, 0.25, 0.45, 0.15, 0.35][i]; return seg(t, t0, t0 + 2.6); }

// ───────────────────────── chips: yours (amber) on RED and BLACK; everyone else's bets; the croupier's bank
const CHIP = []; const CHR = rng(7706);
const BANK = [-0.55, TY, -0.52];
const youStack = [YOU0[0], YOU0[1] - 0.68];
const pile = (base, k) => TY + 0.012 + k * 0.024;
// spin A: 2 on red, 2 on black (sliding at frame 0); red is paid 2, black is raked; you take the red back
for (let k = 0; k < 6; k++) CHIP.push({ col: 0xF7A600, kind: 'stack', x0: youStack[0], z0: youStack[1], y0: pile(0, k), out: k >= 2 ? null : null });
const A_RED = [], A_BLACK = [], A_PAY = [], B_RED = [], B_BLACK = [];
for (let k = 0; k < 2; k++) { A_RED.push(CHIP.push({ col: 0xF7A600, kind: 'bet', x0: youStack[0] + 0.12, z0: youStack[1], y0: pile(0, 6 + k), x1: REDSPOT[0], z1: REDSPOT[2], y1: pile(0, k), tb: -0.45 + k * 0.12, back: T.collect + k * 0.05 }) - 1);
  A_BLACK.push(CHIP.push({ col: 0xF7A600, kind: 'bet', x0: youStack[0] + 0.12, z0: youStack[1], y0: pile(0, 8 + k), x1: BLACKSPOT[0], z1: BLACKSPOT[2], y1: pile(0, k), tb: -0.2 + k * 0.12, rake: T.rakeA }) - 1);
  A_PAY.push(CHIP.push({ col: 0xF7A600, kind: 'bet', x0: BANK[0], z0: BANK[2], y0: pile(0, k), x1: REDSPOT[0] + 0.07, z1: REDSPOT[2] - 0.05, y1: pile(0, k), tb: T.pay + k * 0.08, back: T.collect + 0.1 + k * 0.05, hidden: 1 }) - 1); }
// spin B: you cover both again; the zero takes both
for (let k = 0; k < 2; k++) { B_RED.push(CHIP.push({ col: 0xF7A600, kind: 'bet', x0: youStack[0] + 0.12, z0: youStack[1], y0: pile(0, 2 + k), x1: REDSPOT[0], z1: REDSPOT[2], y1: pile(0, k), tb: T.rebet + k * 0.1, rake: T.rakeB, hidden: 1 }) - 1);
  B_BLACK.push(CHIP.push({ col: 0xF7A600, kind: 'bet', x0: youStack[0] + 0.12, z0: youStack[1], y0: pile(0, 4 + k), x1: BLACKSPOT[0], z1: BLACKSPOT[2], y1: pile(0, k), tb: T.rebet + 0.2 + k * 0.1, rake: T.rakeB, hidden: 1 }) - 1); }
// the other players: a stack each and two bets on the layout, raked by the zero
const spotOf = (x, z) => { const zz = z > 0.5 ? FZ1 - 0.1 : z < -0.5 ? FZ0 + 0.1 : z, xx = x > 2.5 ? FX1 - 0.12 : x; return [Math.max(FX0 + 0.12, Math.min(FX1 - 0.1, xx)), Math.max(FZ0 + 0.08, Math.min(FZ1 - 0.08, zz))]; };
PL.forEach(([x, z, , , , , col], pi) => { const [sx, sz] = spotOf(x, z);
  for (let k = 0; k < 4; k++) CHIP.push({ col, kind: 'stack', x0: sx, z0: sz, y0: pile(0, k) });
  for (let b = 0; b < 2; b++) { const tx = lerp(FX0 + 0.3, FX1 - 0.25, CHR()), tz = lerp(FZ0 + 0.12, FZ1 - 0.3, CHR()); for (let k = 0; k < 2; k++) CHIP.push({ col, kind: 'bet', x0: sx + 0.1, z0: sz, y0: pile(0, 4 + k), x1: tx, z1: tz, y1: pile(0, k), tb: -3 + CHR(), rake: T.rakeB + 0.05 * pi }); } });
for (let k = 0; k < 14; k++) CHIP.push({ col: [0xE8508A, 0x3B8FE0, 0xF2F2F2, 0x2FC46A][k % 4], kind: 'stack', x0: BANK[0] + (k % 4) * 0.13 - 0.2, z0: BANK[2] - 0.1, y0: pile(0, Math.floor(k / 4)) });
const chips = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.07, 0.022, 14), new THREE.MeshLambertMaterial({ vertexColors: false }), CHIP.length);
{ const c = new THREE.Color(); CHIP.forEach((ch, i) => chips.setColorAt(i, c.set(ch.col))); } chips.castShadow = true; chips.frustumCulled = false; scene.add(chips);
function chipPos(ch, t) {
  if (ch.kind === 'stack') return [ch.x0, ch.y0, ch.z0, 1];
  if (t < ch.tb) return [ch.x0, ch.y0, ch.z0, ch.hidden ? 0 : 1];
  const u = eio(seg(t, ch.tb, ch.tb + 0.42)); let p = [lerp(ch.x0, ch.x1, u), lerp(ch.y0, ch.y1, u) + Math.sin(Math.PI * u) * 0.12, lerp(ch.z0, ch.z1, u), ch.hidden ? Math.min(1, seg(t, ch.tb, ch.tb + 0.08) + 0.0001) : 1];
  if (ch.rake && t > ch.rake) { const v = eio(seg(t, ch.rake, ch.rake + 0.6)); p = [lerp(p[0], BANK[0], v), p[1], lerp(p[2], BANK[2], v), 1 - seg(t, ch.rake + 0.45, ch.rake + 0.6)]; }
  if (ch.back && t > ch.back) { const v = eio(seg(t, ch.back, ch.back + 0.5)); p = [lerp(p[0], youStack[0] + 0.12, v), p[1] + Math.sin(Math.PI * v) * 0.1, lerp(p[2], youStack[1], v), 1 - seg(t, ch.back + 0.4, ch.back + 0.5)]; }
  return p;
}
function updateChips(t) {
  for (let i = 0; i < CHIP.length; i++) { const p = chipPos(CHIP[i], t); _p4.set(p[0], p[1], p[2]); _s4.setScalar(Math.max(0.0001, p[3])); _m4.compose(_p4, _q4.identity(), _s4); chips.setMatrixAt(i, _m4); }
  chips.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── the board's pictures
const TR = [1, -1, 1, 1, -1, -1, 1, -1, -1, 1];                                              // ten trades: five up, five down; together they cancel out
const TRT = TR.map((_, i) => T.up5 - 0.05 + i * (T.black5 + 0.1 - T.up5) / 9);                 // each one lands on the board during "guess up or down ... like red and black"
const FEET = TR.map((_, i) => T.fee1 - 0.05 + i * (T.out6 + 0.2 - T.fee1) / 9);                // the fees bite each trade, in and out
function drawScreen(t) {
  const g = SCR.g, w = 1024, h = 768;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  const mLast = t < T.same2 - 0.45, mTrade = !mLast && t < T.b5 - 0.1, mTr = t >= T.b5 - 0.1 && t < T.play - 0.1, mMove = t >= T.play - 0.1;
  g.fillStyle = mLast ? '#2C3A62' : '#0B1024'; g.fillRect(0, 0, w, h);
  if (mLast) {                                                                              // the last number, and your two bets
    ctext(g, 'LAST NUMBER', 300, 70, '800 40px Inter', '#FFD27A');
    const landed = t >= T.beat2, pp = landed ? back(c01((t - T.beat2) / 0.3)) : 1;
    g.fillStyle = landed ? '#E8392E' : '#1C2340'; g.beginPath(); g.arc(300, 330, 170 * pp, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 8; g.stroke();
    ctext(g, landed ? '32' : '?', 300, 335, '900 170px JBM', '#FFFFFF'); ctext(g, landed ? 'RED' : 'spinning…', 300, 570, '900 60px Figtree', landed ? '#FF8A80' : 'rgba(255,255,255,0.6)');
    ctext(g, 'YOUR BETS', 760, 70, '800 40px Inter', '#FFD27A');
    rr(g, 600, 140, 330, 120, 22); g.fillStyle = '#D8302C'; g.fill(); ctext(g, 'RED', 690, 200, '900 52px Figtree', '#FFFFFF'); rr(g, 600, 290, 330, 120, 22); g.fillStyle = '#16161C'; g.fill(); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 3; g.stroke(); ctext(g, 'BLACK', 705, 350, '900 52px Figtree', '#FFFFFF');
    const p = c01((t - T.pay) / 0.3), r = c01((t - T.rakeA) / 0.3);
    if (p > 0) { g.globalAlpha = p; ctext(g, '+2', 870, 200, '900 60px JBM', '#3BE08E'); } if (r > 0) { g.globalAlpha = r; ctext(g, '−2', 870, 350, '900 60px JBM', '#FF6B5B'); } g.globalAlpha = 1;
    const z = c01((t - T.never1 + 0.1) / 0.3); if (z > 0) { g.globalAlpha = z; rr(g, 600, 450, 330, 170, 30); g.fillStyle = '#F7A600'; g.fill(); ctext(g, 'YOU', 765, 500, '800 34px Inter', '#1C1300'); ctext(g, '0', 765, 570, '900 96px JBM', '#1C1300'); g.globalAlpha = 1; }
  }
  if (mTrade) {                                                                             // the turn: the board becomes a trade (up or down?)
    ctext(g, 'YOUR TRADE', w / 2, 70, '800 44px Inter', '#FFD27A');
    const ups = [0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0]; let y = 400; const n = Math.min(12, Math.floor(c01((t - T.same2 + 0.2) / 1.1) * 12.0001));
    for (let i = 0; i < n; i++) { const up = ups[i], y1 = y + (up ? -40 : 40); g.fillStyle = up ? '#2FD27F' : '#FF5A4E'; g.fillRect(118 + i * 60 - 3, Math.min(y, y1) - 14, 6, Math.abs(y1 - y) + 28); g.fillRect(118 + i * 60 - 19, Math.min(y, y1), 38, Math.abs(y1 - y)); y = y1; }
    const q = c01((t - T.trade2 - 0.1) / 0.3); if (q > 0) { g.globalAlpha = q; rr(g, 140, 560, 330, 120, 26); g.fillStyle = '#2FD27F'; g.fill(); ctext(g, '▲ UP?', 305, 620, '900 58px Figtree', '#06281A'); rr(g, 554, 560, 330, 120, 26); g.fillStyle = '#FF5A4E'; g.fill(); ctext(g, '▼ DOWN?', 719, 620, '900 58px Figtree', '#2A0A06'); g.globalAlpha = 1; }
    if (t > T.why + 0.2) { const a = c01((t - T.why - 0.2) / 0.3); g.globalAlpha = a * 0.9; g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h); g.globalAlpha = a; ctext(g, '?', w / 2, h / 2 + 20, '900 360px Fraunces', '#FFC84A'); g.globalAlpha = 1; }
  }
  if (mTr) {                                                                                // ten trades up and down: they cancel out; then the fees bite every one
    const fees = t >= T.fee1 - 0.1;
    ctext(g, fees ? 'TEN TRADES · AFTER FEES' : 'TEN TRADES · UP OR DOWN', w / 2, 62, '800 40px Inter', '#FFD27A');
    const y0 = 330, sc = 120, x0 = 120, dx = 86; let cum = 0, cumF = 0; const pts = [[x0 - 40, y0]], ptsF = [[x0 - 40, y0]];
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 3; g.setLineDash([12, 10]); g.beginPath(); g.moveTo(60, y0); g.lineTo(w - 60, y0); g.stroke(); g.setLineDash([]);
    ctext(g, '0', 40, y0, '800 34px JBM', 'rgba(255,255,255,0.6)');
    TR.forEach((up, i) => { if (t < TRT[i]) return; const a = c01((t - TRT[i]) / 0.18), x = x0 + i * dx, yb = up > 0 ? y0 - sc * a : y0;
      g.fillStyle = up > 0 ? '#2FD27F' : '#FF5A4E'; g.fillRect(x - 26, up > 0 ? y0 - sc * a : y0, 52, sc * a);
      const f = c01((t - FEET[i]) / 0.2); if (f > 0) { g.fillStyle = '#FFC84A'; g.fillRect(x - 26, up > 0 ? y0 - sc * a : y0 + sc * a - 0, 52, 22 * f); g.fillRect(x - 26, up > 0 ? y0 - 22 * f : y0, 52, 22 * f); }
      cum += up; cumF += up - 0.2 * f; pts.push([x, y0 - cum * 46]); ptsF.push([x, y0 - cumF * 46]); });
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
    if (fees) { g.strokeStyle = '#FFC84A'; g.lineWidth = 9; g.beginPath(); ptsF.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
      const e = c01((t - FEET[9] - 0.15) / 0.3); if (e > 0) { const [lx, ly] = ptsF[ptsF.length - 1]; g.globalAlpha = e; ctext(g, '−2%', lx + 8, ly + 44, '900 50px JBM', '#FFC84A', 'center'); g.globalAlpha = 1; } }
    const c1 = c01((t - T.cancel) / 0.3); if (c1 > 0) { g.globalAlpha = c1 * (fees ? 0.45 : 1); ctext(g, 'wins and losses: 0', w / 2, 560, '900 62px Figtree', '#FFFFFF'); g.globalAlpha = 1; }
    if (fees) { const c2 = c01((t - T.in6) / 0.3); g.globalAlpha = c2; ctext(g, 'fee in + fee out, every trade', w / 2, 650, '900 54px Figtree', '#FFC84A'); g.globalAlpha = 1;
      const c3 = c01((t - T.out6 - 0.2) / 0.3); if (c3 > 0) { g.globalAlpha = c3; rr(g, w - 290, 380, 250, 120, 24); g.fillStyle = '#F7A600'; g.fill(); ctext(g, 'your zero', w - 165, 440, '900 42px Figtree', '#1C1300'); g.globalAlpha = 1; } }
  }
  if (mMove) {                                                                              // play for a 1% move: what is left after the fees
    ctext(g, 'PLAY FOR A 1% MOVE', w / 2, 64, '800 42px Inter', '#FFD27A');
    const a1 = c01((t - T.pct1) / 0.3), a2 = c01((t - T.move8) / 0.3);
    g.globalAlpha = a1; rr(g, 70, 140, 884, 150, 28); g.fillStyle = 'rgba(47,210,127,0.16)'; g.fill(); ctext(g, 'WIN', 110, 215, '900 50px Figtree', '#3BE08E', 'left'); ctext(g, '+1% − 0.2%', 290, 215, '800 50px JBM', '#FFFFFF', 'left'); ctext(g, '= +0.8%', 945, 215, '900 56px JBM', '#3BE08E', 'right');
    g.globalAlpha = a2; rr(g, 70, 320, 884, 150, 28); g.fillStyle = 'rgba(255,90,78,0.16)'; g.fill(); ctext(g, 'LOSE', 110, 395, '900 50px Figtree', '#FF6B5B', 'left'); ctext(g, '−1% − 0.2%', 290, 395, '800 50px JBM', '#FFFFFF', 'left'); ctext(g, '= −1.2%', 945, 395, '900 56px JBM', '#FF6B5B', 'right'); g.globalAlpha = 1;
    const a3 = c01((t - T.nine8) / 0.3); if (a3 > 0) { g.globalAlpha = a3; rr(g, 150, 520, 724, 170, 36); g.fillStyle = '#1E9A50'; g.fill(); ctext(g, '= 9 GREEN ZEROS', w / 2, 605, '900 72px Figtree', '#FFFFFF'); g.globalAlpha = 1; }
  }
  SCR.tx.needsUpdate = true;
}

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame)
const youPos = () => [YOU0[0], 0, YOU0[1]];
const youTg = (dy = 1.2) => () => { const p = youPos(); return [p[0], p[1] + dy, p[2]]; };
const SC = (dz = 0, d = 8.2, az = 90, el = 6, dn = 0.5) => ({ tg: [SCX, SCY, SCZ + dz], d, az, el, dn });                 // the board, from down the table
const WH = (d = 3.2, az = 90, el = 82, dn = 1) => ({ tg: [WX, TY + 0.1, 0], d, az, el, dn });                           // the wheel, from above
const CAM = [
  { t: 0, tg: [-0.2, 1.0, 0.3], d: 11.8, az: 34, el: 32, dn: 5 },                                // frame 0: the hall under the glass, the table, you on red and black
  { t: 1.35, tg: [-0.1, 1.0, 0.3], d: 9.9, az: 40, el: 34, dn: 5, mv: 1 },
  { t: T.beat2 + 0.55, tg: [0.85, 0.95, 0.55], d: 5.2, az: 62, el: 47, dn: 7, mv: 4 },            // beat 2: red is paid, black is raked
  { t: T.never1 - 0.35, tg: [0.85, 0.95, 0.55], d: 4.9, az: 66, el: 47, dn: 7 },
  { t: T.win1 + 0.2, tg: [0.75, 1.1, 0.85], d: 5.9, az: 58, el: 38, dn: 7, mv: 4 },               // "never win": you, back to nothing
  { t: T.same2 - 0.75, tg: [0.75, 1.1, 0.85], d: 6.2, az: 54, el: 38, dn: 7 },
  { t: T.same2 + 0.15, ...SC(0, 12.8, 86, 7, 1.5), mv: 4 },                                            // the turn: the board becomes a trade
  { t: T.why - 0.05, ...SC(0, 12.4, 88, 7, 1.5) },
  { t: T.why + 0.95, tg: [-0.4, 0.95, 0.0], d: 9.2, az: 70, el: 64, dn: 3, mv: 4 },               // "here's why": up over the table
  { t: T.one4 + 0.05, tg: [-0.8, 0.95, 0.0], d: 8.4, az: 72, el: 66, dn: 3 },
  { t: T.n37 + 0.25, ...WH(3.3, 70, 80, 1), mv: 4 },                                               // 37 pockets: the wheel from above
  { t: T.hits - 0.3, ...WH(3.0, 90, 82, 1) },
  { t: T.hits + 0.25, ...WH(2.6, 98, 84, 1), mv: 1 },                                              // the ball drops into the zero
  { t: T.both4 + 0.3, tg: [0.85, 0.95, 0.3], d: 5.2, az: 55, el: 52, dn: 5, mv: 4 },             // both bets lose: the rake
  { t: T.b5 - 0.45, tg: [0.85, 0.95, 0.3], d: 4.9, az: 50, el: 52, dn: 5 },
  { t: T.up5 + 0.2, ...SC(0, 12.8, 84, 7, 1.5), mv: 4 },                                             // ten trades up and down
  { t: T.cancel, ...SC(0, 12.4, 86, 7, 1.5) },
  { t: T.red5 + 0.15, tg: [-1.4, 1.5, 0.3], d: 9.4, az: 72, el: 25, dn: 0.5, mv: 4 },             // "like red and black": the diamonds in front, the board above
  { t: T.b6 - 0.1, tg: [-1.5, 1.5, 0.3], d: 9.0, az: 74, el: 25, dn: 0.5 },
  { t: T.zero6 + 0.2, ...SC(0, 12.8, 90, 7, 1.5), mv: 4 },                                           // your zero: the fees bite every trade
  { t: T.rehook - 0.35, ...SC(0, 12.4, 92, 7, 1.5) },
  { t: T.tenth - 0.05, tg: [YOU0[0], 1.4, YOU0[1] - 0.27], d: 4.3, az: 162, el: 14, dn: 5, mv: 4 },      // rehook: a tenth of a percent, a tiny chip in your hand
  { t: T.nothing7 + 0.1, tg: [YOU0[0], 1.45, YOU0[1] - 0.27], d: 3.7, az: 164, el: 12, dn: 5 },
  { t: T.pct1 + 0.3, ...SC(0, 12.8, 84, 7, 1.5), mv: 4 },                                              // play for 1%: win +0.8, lose -1.2
  { t: T.wheel8 - 0.55, ...SC(0, 12.4, 86, 7, 1.5) },
  { t: T.wheel8 + 0.55, ...WH(3.5, 80, 82, 2), mv: 4 },                                             // the wheel grows eight more zeros
  { t: T.zeros8 + 0.6, ...WH(3.3, 95, 84, 2) },
  { t: T.never9 + 0.9, tg: [-0.4, 1.0, 0.0], d: 12.0, az: 72, el: 46, dn: 5, mv: 4 },             // "you'd never bet on it": the players leave the table
  { t: T.but9 - 0.15, tg: [-0.2, 1.0, 0.1], d: 12.8, az: 76, el: 44, dn: 5 },
  { t: T.take9 + 0.25, tg: [YOU0[0], 1.35, YOU0[1] - 0.27], d: 4.9, az: 156, el: 14, dn: 5, mv: 4 },     // "but you'd take that trade": you and your phone
  { t: T.maybe1 - 0.05, tg: [YOU0[0], 1.35, YOU0[1] - 0.27], d: 4.5, az: 158, el: 14, dn: 5 },
  { t: T.maybe1 + 1.4, tg: [-0.6, 1.3, 0.4], d: 10.5, az: 86, el: 20, dn: 9.5, mv: 1 },           // golden, then sunset: you alone at the table
  { t: DUR + 0.4, tg: [-0.8, 1.3, 0.4], d: 12.6, az: 84, el: 20, dn: 9.5, mv: 1 },
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u); else if (b.mv === 4) u = u * u * (3 - 2 * u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const d = lerp(a.d, b.d, u), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.005 * d, Math.sin(t * 1.3 + 1) * 0.004 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.min(HH - 0.6, Math.max(tg[1] + d * Math.sin(el) + wob[1], 0.6)), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, chips, labels, the strip, the last card)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
{ const st = document.createElement('style'); st.textContent = `
.tag.gr{color:#06281A;background:#3BE08E;border-color:#3BE08E;}
.tag.rd{color:#fff;background:#E8392E;border-color:#E8392E;}
.tag.big{font:800 34px/1 'Figtree',sans-serif;letter-spacing:.02em;text-transform:none;padding:14px 22px 13px;border-radius:18px;}
.tag.big b{font:900 44px/1 'JBM',monospace;color:#1C1300;margin:0 6px 0 0;vertical-align:-4px;}
.tag.gr.big b{color:#06281A;margin:0 0 0 8px;} .tag.rd.big b{color:#fff;margin:0 0 0 8px;} #ui .tag.rd.big b:first-child{margin:0 8px 0 0;}
.tag.zg{color:#fff;background:#1E9A50;border-color:#5BF08E;}
.tag.zg b{color:#fff;}
`; document.head.appendChild(st); }
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
const YMIN = SH ? 700 : 560;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 150) / 780) * 780 + 150, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));
const chunks = [];
{
  let clause = []; let si = 0;
  const flush = () => { const n = clause.length; if (!n) return; const k = Math.ceil(n / 3); let i = 0; for (let c = 0; c < k; c++) { const size = Math.ceil((n - i) / (k - c)); chunks.push({ ws: clause.slice(i, i + size) }); i += size; } clause = []; };
  for (const w of TIM.words) { if (w.si !== si) { flush(); si = w.si; } clause.push(w); if (/[.,?!:][”"]?$/.test(w.t)) flush(); }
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
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', 'the same bet · when you trade');
const youTag = mk('tag am', 'you'), redTag = mk('tag gr big', 'red <b>+2</b>'), blackTag = mk('tag rd big', 'black <b>−2</b>'), zeroYou = mk('tag am big', '<b>0</b>you, after both');
const landTag = mk('tag rd big', '<b>32</b>red'), zeroTag = mk('tag zg big', '<b>0</b>1 pocket in 37'), lostTag = mk('tag rd big', 'both bets <b>−2</b><b>−2</b>');
const countTag = mk('tag zg big', '<b>1</b>zero'), tinyTag = mk('tag am big', '<b>0.1%</b>a fee'), phoneTag = mk('tag zg big', '<b>9</b>zeros · your trade');
const rehookChip = mk('chip am', 'a tenth of a percent?');
const oddsEl = mk('strip', '<div class="t">a <b>1%</b> move · <b>0.1%</b> fee in · <b>0.1%</b> out</div><div class="f">to break even, win <b>60</b> trades in <b>100</b></div><div class="src">the casino’s wheel: 1 zero · this one: 9 · our sums, a price with no trend</div>');
const oddsF = oddsEl.querySelector('.f'), oddsSrc = oddsEl.querySelector('.src');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
  for (const e of [oddsEl]) for (const f of e.querySelectorAll('.f, .t, .src')) if (f.scrollWidth > 860) f.style.fontSize = (parseFloat(getComputedStyle(f).fontSize) * 860 / f.scrollWidth).toFixed(1) + 'px';
}
const foot = document.getElementById('foot');
foot.textContent = 'Single-zero roulette: 37 pockets, house edge 2.7% (DataGenetics, HowStuffWorks, Caesars).\nOur sums: 1% target and stop, 0.1% fee each way, no trend: about 9 zeros. Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const youTurn = t => eio(seg(t, T.maybe1 + 0.2, T.maybe1 + 1.2));                              // at the end you turn round, phone in hand
const grownN = t => { let n = 1; for (let k = 0; k < 8; k++) if (t >= T.grow0 + k * T.growDt + 0.1) n++; return n; };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.7, 0.01, 0.3), 1);
  const yp = youPos();
  putW(youTag, proj(yp[0], 2.12, yp[2]), Math.max(win(t, -1, T.beat2 + 0.3, 0.01, 0.2), win(t, T.but9 + 0.2, T.maybe1 - 0.1, 0.2, 0.2)), 1);
  putW(redTag, proj(REDSPOT[0], TY + 0.35, REDSPOT[2]), win(t, T.pay + 0.25, T.win1 + 0.3, 0.15, 0.2), pop(t, T.pay + 0.25));
  putW(blackTag, proj(BLACKSPOT[0] + 0.1, TY + 0.35, BLACKSPOT[2]), win(t, T.rakeA + 0.25, T.win1 + 0.3, 0.15, 0.2), pop(t, T.rakeA + 0.25));
  { const bb = ballAt(t); putW(landTag, proj(bb[0], TY + 0.45, bb[2]), win(t, T.beat2 - 0.02, T.never1 - 0.2, 0.12, 0.25), pop(t, T.beat2 - 0.02), 600, 1300); }
  putW(zeroYou, proj(youStack[0], TY + 0.5, youStack[1]), win(t, T.never1 - 0.05, T.same2, 0.15, 0.2), pop(t, T.never1 - 0.05));
  put(chipA, W / 2, 472, win(t, T.same2 - 0.1, T.why - 0.05, 0.2, 0.2), pop(t, T.same2 - 0.1));
  { const z = zeroAt(t); putW(zeroTag, proj(z[0], z[1] + 0.12, z[2]), win(t, T.green4 - 0.05, T.hits - 0.1, 0.18, 0.18), pop(t, T.green4 - 0.05), 700, 1250); }
  putW(lostTag, proj(lerp(REDSPOT[0], BLACKSPOT[0], 0.5), TY + 0.4, REDSPOT[2]), win(t, T.both4 + 0.35, T.b5 - 0.1, 0.15, 0.2), pop(t, T.both4 + 0.35));
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.n37 - 0.1, T.green4 - 0.15, '37 pockets · 1 green'], [T.hits + 0.1, T.both4 + 0.2, 'the zero'], [T.up5, T.b6 - 0.15, 'up or down · they cancel out'], [T.zero6 - 0.1, T.rehook - 0.15, 'what’s left · the fees'], [T.pct1 + 0.05, T.wheel8 + 0.3, '1% move · 0.1% fee each way']]) { const oo = win(t, a, b, 0.2, 0.2); if (oo > co) { co = oo; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  put(rehookChip, W / 2, 412, win(t, T.tenth - 0.1, T.play - 0.15, 0.18, 0.2), pop(t, T.tenth - 0.1));
  { const p = new THREE.Vector3(); tinyChip.getWorldPosition(p); putW(tinyTag, proj(p.x, p.y + 0.16, p.z), win(t, T.percent7 - 0.1, T.play - 0.1, 0.18, 0.2), pop(t, T.percent7 - 0.1) * (1 - 0.25 * seg(t, T.feels, T.nothing7 + 0.3)), 600, 1300); }
  { const n = grownN(t); countTag.innerHTML = `<b>${n}</b>${n === 1 ? 'zero' : 'zeros'}`; putW(countTag, proj(WX, TY + 0.5, 0.75), win(t, T.grow0 - 0.15, T.never9 + 0.6, 0.15, 0.25), pop(t, T.grow0 - 0.15) * (1 + 0.1 * win(t, T.zeros8 - 0.05, T.zeros8 + 0.3, 0.06, 0.2)), 700, 1300); }
  { const oo = win(t, T.zeros9 - 0.05, T.maybe1 - 0.2, 0.22, 0.25); oddsF.style.opacity = seg(t, T.zeros9 + 0.15, T.zeros9 + 0.45).toFixed(2); oddsSrc.style.opacity = seg(t, T.but9, T.but9 + 0.3).toFixed(2); put(oddsEl, W / 2, 660, oo, pop(t, T.zeros9 - 0.05)); }
  { const p = new THREE.Vector3(); phone.getWorldPosition(p); const q = proj(p.x, p.y + 0.32, p.z); q[0] = Math.min(760, Math.max(320, q[0])); putW(phoneTag, q, win(t, T.take9 + 0.3, T.maybe1 - 0.1, 0.18, 0.2), pop(t, T.take9 + 0.3), 600, 1150); }
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 940, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function reach(t, ph, t0, t1) { return win(t, t0, t1, 0.18, 0.3) * (0.85 + 0.15 * Math.sin(t * 6 + ph)); }
function renderAt(t) {
  const s = skyAt(t), glow = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]); paneM.color.setRGB(...s.win);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  setCamera(t);
  drawScreen(t);
  { const up = back(seg(t, T.same2 - 0.45, T.same2 + 0.25)) * (1 - eio(seg(t, T.maybe1 - 0.3, T.maybe1 + 1.0))); boardG.visible = up > 0.001; boardG.position.y = -(1 - up) * 6.6; }
  // the wheel: the zero glows when it is named; eight more green pockets grow in when the trade is played for 1%
  const grow = Array.from({ length: 8 }, (_, k) => eo(seg(t, T.grow0 + k * T.growDt, T.grow0 + k * T.growDt + 0.32)));
  drawRotor(grow, Math.max(win(t, T.green4 - 0.1, T.hits + 1.2, 0.2, 0.4), 0.55 * win(t, T.zero6 - 0.1, T.rehook, 0.2, 0.3)));
  rotor.rotation.y = -rotA(t);
  const b = ballAt(t); ballM.position.set(b[0], b[1], b[2]); ballGlow.position.set(b[0], b[1] + 0.01, b[2]); ballGlow.material.opacity = 0.55 + 0.25 * (1 - b[3]);
  // chips, and the red and black diamonds glowing when they are named
  updateChips(t);
  diaGlow[0].material.opacity = 0.6 * Math.max(win(t, T.red1 - 0.1, T.black1 + 0.2, 0.15, 0.3), win(t, T.pay, T.win1, 0.2, 0.3), win(t, T.red5 - 0.1, T.black5 + 0.3, 0.12, 0.3));
  diaGlow[1].material.opacity = 0.5 * Math.max(win(t, T.black1 - 0.1, T.same1 + 0.2, 0.15, 0.3), win(t, T.black5 - 0.1, T.b6, 0.12, 0.3));
  // players: lean in at the start, groan at the zero, then turn and leave the table
  players.forEach((p, i) => { const ph = p.userData.ph, [hx0, hz0, hf] = p.userData.home, r = Math.max(reach(t, ph, -1, 0.5 + i * 0.1), reach(t, ph, T.rebet - 0.2 + i * 0.1, T.rebet + 0.6 + i * 0.1)), groan = win(t, T.hits, T.hits + 1.4, 0.1, 0.4), lv = leaveAt(i, t);
    const dir = Math.atan2(hz0, hx0 - 0.3), dist = 7 * eio(lv);
    p.position.set(hx0 + Math.cos(dir) * dist, 0.03 * Math.abs(Math.sin(t * (lv > 0 ? 7 : 2) + ph)) * (1 - r), hz0 + Math.sin(dir) * dist);
    p.rotation.y = lv > 0 ? lerp(hf, faceTo(Math.cos(dir), Math.sin(dir)), c01(lv * 4)) : hf;
    p.scale.setScalar(Math.max(0.0001, 1 - seg(lv, 0.8, 1)));
    p.userData.arm.rotation.z = 0.15 + 1.3 * r + 0.25 * Math.sin(t * (lv > 0 ? 7 : 1.3) + ph) * (lv > 0 ? 1 : 0.2); p.userData.body.rotation.z = -0.08 * r + 0.06 * groan; });
  croupier.userData.arm.rotation.z = 0.15 + 1.1 * Math.max(win(t, T.pay - 0.15, T.pay + 0.5, 0.12, 0.25), win(t, T.rakeA - 0.1, T.rakeA + 0.6, 0.12, 0.3), win(t, T.rakeB - 0.1, T.rakeB + 0.7, 0.15, 0.3)) + 0.9 * win(t, SPINS[1][0] - 0.3, SPINS[1][0] + 0.3, 0.1, 0.2) + 0.9 * win(t, SPINS[2][0] - 0.3, SPINS[2][0] + 0.3, 0.1, 0.2);
  croupier.position.x = -1.45 + 0.35 * Math.max(win(t, T.rakeA, T.rakeA + 0.6, 0.2, 0.4), win(t, T.rakeB, T.rakeB + 0.7, 0.2, 0.4));
  // you: bets at the start, the tiny chip held up for the rehook, the phone at the end
  const yt = youTurn(t), tiny = win(t, T.tenth - 0.2, T.play + 0.1, 0.25, 0.3), ph = win(t, T.phone, DUR + 1, 0.3, 0.1), yr = Math.max(reach(t, 0.4, -1, 0.45), reach(t, 0.4, T.rebet - 0.25, T.rebet + 0.55), reach(t, 1.1, T.collect - 0.1, T.collect + 0.6));
  youG.position.set(YOU0[0], 0.02 * Math.abs(Math.sin(t * 2.2)) * (1 - yr), YOU0[1]); youG.rotation.y = lerp(faceTo(0, -1), faceTo(1, 0.15), yt);
  youG.userData.arm.rotation.z = 0.15 + 1.3 * yr + 2.15 * tiny + 1.75 * ph; tinyChip.rotation.z = youG.userData.arm.rotation.z + Math.PI / 2; phone.rotation.z = -youG.userData.arm.rotation.z;
  tinyChip.scale.setScalar(Math.max(0.0001, tiny)); tinyGlow.material.opacity = 0.9 * tiny; phone.scale.setScalar(Math.max(0.0001, ph));
  YOU_MAT.emissiveIntensity = 0.12 + 0.4 * glow;
  youRing.position.set(YOU0[0], 0.03, YOU0[1]); youRing.scale.setScalar(1.1 + 0.07 * Math.sin(t * 5));
  updateLookers(t);
  chGlow.forEach(g => g.material.opacity = 0.35 + 0.45 * glow); LAMP_M.color.setRGB(1, 0.92, 0.75 - 0.1 * glow); warm.intensity = 30 * glow;
  scrM.color.setScalar(1 - 0.12 * glow);
  dome.position.copy(camera.position);
  const S2 = Math.min(26, Math.max(9, camD * 0.95));
  sun.target.position.set(0.5, 0, -0.5); sun.position.set(0.5 + sd[0] * 160, sd[1] * 160, -0.5 + sd[2] * 160);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[-2.7, 2.7, -1.0, 1.0, 0, TY + 0.3, 'table'], [SCX - 0.5, SCX + 0.3, SCZ - SCW / 2 - 0.3, SCZ + SCW / 2 + 0.3, 0, SCY + SCH / 2 + 0.5, 'board'],
    [-HX - 1, HX + 1, HZ0 - 1, HZ0 + 0.4, 0, HH + 1, 'back wall'], [-HX - 1, HX + 1, HZ1 - 0.4, HZ1 + 1, 0, HH + 1, 'front wall'], [-HX - 1, -HX + 1.8, HZ0, HZ1, 0, HH + 1, 'left wall'], [HX - 1.8, HX + 1, HZ0, HZ1, 0, HH + 1, 'right wall'], [-HX, HX, HZ0, HZ1, HH - 0.5, HH + 1, 'roof']];
  for (const p of [...PL, [YOU0[0], YOU0[1]], [-1.45, -1.4]]) boxes.push([p[0] - 0.4, p[0] + 0.4, p[1] - 0.4, p[1] + 0.4, 0, 1.95, 'person']);
  for (const [cx, cz] of CHAND) boxes.push([cx - 1.4, cx + 1.4, cz - 1.4, cz + 1.4, 7.8, HH, 'chandelier']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (c.x > x0 - 0.2 && c.x < x1 + 0.2 && c.z > z0 - 0.2 && c.z < z1 + 0.2 && c.y > y0 - 0.2 && c.y < y1 + 0.2) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', spins: SPINS.map(s => [r3(s[0]), r3(s[1] + 0.45)]),
  betsA: [...A_RED, ...A_BLACK].map(i => r3(CHIP[i].tb + 0.38)), pay: A_PAY.map(i => r3(CHIP[i].tb + 0.38)), betsB: [...B_RED, ...B_BLACK].map(i => r3(CHIP[i].tb + 0.38)),
  rakes: [r3(T.rakeA), r3(T.rakeB)], collect: r3(T.collect), trades: TRT.map((t, i) => [r3(t), TR[i]]), fees: FEET.map(r3), grow: Array.from({ length: 8 }, (_, k) => r3(T.grow0 + k * T.growDt)),
  leave: [0, 1, 2, 3, 4].map(i => r3(T.leave + [0.0, 0.25, 0.45, 0.15, 0.35][i])), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '900 72px Figtree', '900 62px Figtree', '900 58px Figtree', '900 60px Figtree', '900 54px Figtree', '900 52px Figtree', '900 50px Figtree', '900 42px Figtree', '800 40px Figtree', '800 30px Figtree', '800 34px Figtree', '900 170px JBM', '900 96px JBM', '900 60px JBM', '900 58px JBM', '800 54px JBM', '800 34px JBM', '800 36px JBM', '900 44px JBM', '800 30px JBM', '800 44px Inter', '800 42px Inter', '800 40px Inter', '800 34px Inter', '700 22px Inter', '700 23px Inter', '500 18px Inter', '500 19px Inter', '900 360px Fraunces', '900 80px Fraunces', '700 38px Figtree', '700 31px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
