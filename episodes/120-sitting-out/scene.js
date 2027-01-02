// Sitting Out (episode 120, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a casino floor in Las Vegas under a glass roof (the hall of episodes 77, 84 and 89), five blackjack tables,
// a dealer at each, players round the curves; you, amber with a ring, at the table in front. On frame 0 the dealers are already dealing
// (a card in the air at every table); on beat 2 every dealer rakes at once: the house wins. The MIT team: at the table behind, a counter in
// teal bets one chip and keeps count; two metres behind the empty seat their big player stands with a drink, sitting out. At the turn a big
// screen rises behind your dealer: your trades, most of them stamped SKIP. The shoe: cards leave it one by one into the discard tray while
// the screen shows what is left (small cards blue, big cards gold); the blue goes, the needle swings from HOUSE to PLAYER, one hand in five.
// Then the counter raises a hand, the big player steps in and stacks a tower of chips. Rehook: the camera rises over the whole floor, the
// screen shows a chart with no cards. Days that fit (one in five), sixty against forty-five, every day: forty-eight. They played one hand in
// five, you five days in five. Evening falls through the roof; at the end you step back from your table while the dealer deals on.
import * as THREE from 'three';
import { SKIN, rng, GB, person, crowdGeos, palm } from './kit.js';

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
const R = rng(20270102);
const OPEN = Object.assign({ words: 'names', text: 'word', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
// text: word (21 Dec 2026) -> one giant word (WORD in script.py) holds the band from frame 0 until the first sentence ends (T.wordOut), then lifts away
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, WRD = OPEN.text === 'word' ? (TIM.word || null) : null;
const SH0 = (BAN || BRD || WRD) ? 160 : 0; let SH = SH0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  hit: -0.12,                                                                 // frame 0: a hit card is in the air at every table (picture: action)
  beat2: 1.5,                                                                 // beat 2: every dealer rakes at once (the house wins)
  house: wt(1, 'house') - 0.1, bj: wt(1, 'blackjack') - 0.1,
  b2: S(2) - 0.05, mit: wt(2, 'MIT') - 0.1, won: wt(2, 'won') - 0.1, sitting: wt(2, 'sitting') - 0.1, hands2: wt(2, 'hands') - 0.1,
  turn: S(3) - 0.05, trades3: wt(3, 'trades') - 0.1, skip: wt(3, 'skip') - 0.1,
  why: S(4) - 0.05,
  b5: S(5) - 0.05, shuffled: wt(5, 'shuffled') - 0.1, dealt: wt(5, 'dealt') - 0.1, changes: wt(5, 'changes') - 0.1, rest: wt(5, 'rest') - 0.1,
  b6: S(6) - 0.05, small6: wt(6, 'small') - 0.1, gone: wt(6, 'gone') - 0.1, player: wt(6, 'player') - 0.1, edge6: wt(6, 'edge') - 0.1, one6: wt(6, 'one') - 0.1, five6: wt(6, 'five') - 0.1,
  b7: S(7) - 0.05, bet7: wt(7, 'bet') - 0.1, small7: wt(7, 'small') - 0.1, then7: wt(7, 'then', 0) - 0.1, big: wt(7, 'big') - 0.1,
  rehook: S(8) - 0.05, chart: wt(8, 'chart') - 0.1, count: wt(8, 'count') - 0.1,
  b9: S(9) - 0.05, days9: wt(9, 'days') - 0.1, fit: wt(9, 'fit') - 0.1, one9: wt(9, 'one') - 0.1,
  b10: S(10) - 0.05, sixty: wt(10, 'sixty') - 0.1, f45: wt(10, 'forty-five') - 0.1,
  b11: S(11) - 0.05, every: wt(11, 'every') - 0.1, f48: wt(11, 'forty-eight') - 0.1,
  b12: S(12) - 0.05, one12: wt(12, 'one') - 0.1, you12: wt(12, 'You') - 0.1, five12: wt(12, 'five', 1) - 0.1, days12: wt(12, 'days') - 0.1,
  b13: S(13) - 0.05, maybe1: wt(13, 'Maybe', 0) - 0.1, maybe2: wt(13, 'Maybe', 1) - 0.1, when: wt(13, 'when') - 0.1,
  end: E(13),                                                                 // the last word ends here; the rest is the hold on the last card
};
T.use = T.end + 0.3; T.step = T.maybe1 + 0.2;                                 // you step back from the table on the first "Maybe"
if (TIM.lesson && TIM.lesson.point) T.point = T.use + 1.0;                    // the pointer card: the amber foot of the last card opens 1 s after the check line (SKILL.md §0)
T.wordOut = E(1) + 0.1;                                                       // text: word -> the giant word lifts away when the first sentence ends
T.signal = T.small7 + 0.3; T.stepIn = T.signal + 0.2; T.seated = T.big - 0.05; // the counter's hand goes up; the big player steps in; the tower
const shAt = t => WRD ? SH0 * (1 - eio(seg(t, T.wordOut, T.wordOut + 0.45))) : SH0;
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 90, 620);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.3, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);
const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.3, 0xCFE8FF, 0xD2AE7C, 1.75, 0, 0, 236, 54, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.0, 0xE8D2B0, 0xC08A55, 1.55, 0, 0.15, 246, 30, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.4, 0xB89AC8, 0x8A5A44, 1.35, 0.12, 0.5, 256, 12, 0xFFB060, 50),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.5, 0x7A80C8, 0x4A3A50, 1.25, 0.55, 0.85, 252, 36, 0xFFF4D6, 30),
};
// a long afternoon on the floor: daylight through the roof, golden while the team plays, sunset over the sums, dusk when you step back
const SKY = [[0, 'DAY'], [T.b6, 'DAY'], [T.b7 + 1.2, 'GOLDEN'], [T.b10, 'GOLDEN'], [T.b11 + 1.5, 'SUNSET'], [T.b12 + 1.5, 'SUNSET'], [T.step + 2.0, 'DUSK'], [DUR + 1, 'DUSK']];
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
const starG = new THREE.BufferGeometry(); { const a = []; for (let i = 0; i < 500; i++) { const u = R(), th = R() * Math.PI * 2, y = 0.04 + 0.96 * u, r = Math.sqrt(1 - y * y); a.push(r * Math.cos(th) * 1700, y * 1700, r * Math.sin(th) * 1700); } starG.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); }
const starM = new THREE.PointsMaterial({ color: 0xffffff, size: 2.6, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false, toneMapped: false });
const stars = new THREE.Points(starG, starM); scene.add(stars);
function radial(inner, outer) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return { cv, g: cv.getContext('2d'), tx }; }
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const ctext = (g, s, x, y, font, col, al = 'center') => { g.font = font; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const orbM = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false, depthWrite: false });
const orb = new THREE.Mesh(new THREE.CircleGeometry(1, 28), orbM); scene.add(orb);

// ───────────────────────── the hall: 36 x 30 m under a glass roof (x -18..18, z -14..16, roof at y 11) (episodes 77, 84 and 89)
const HX = 18, HZ0 = -14, HZ1 = 16, HH = 11;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x8E3440 })); floor.receiveShadow = true; scene.add(floor);
const hall = new GB(), hallNS = new GB();
for (let x = -HX + 1.5; x < HX; x += 3) hall.box(0.08, 0.012, HZ1 - HZ0, 0xC99A4A, x, 0.006, (HZ0 + HZ1) / 2);
for (let z = HZ0 + 1.5; z < HZ1; z += 3) hall.box(2 * HX, 0.012, 0.08, 0xC99A4A, 0, 0.006, z);
for (let x = -HX + 3; x < HX; x += 3) for (let z = HZ0 + 3; z < HZ1; z += 3) hall.box(0.34, 0.014, 0.34, 0xD9B260, x, 0.007, z, 0, Math.PI / 4, 0);
hallNS.box(2 * HX, HH, 0.6, 0xF1E6CF, 0, HH / 2, HZ0 - 0.3); hallNS.box(2 * HX + 0.4, 0.6, 1.0, 0xE2D2B0, 0, HH - 0.3, HZ0 + 0.1); hallNS.box(2 * HX, 0.7, 0.8, 0xC9A24A, 0, 0.35, HZ0 + 0.1);
const WINS = [];
for (let x = -15; x <= 15; x += 5) { hallNS.box(0.7, HH - 0.6, 0.5, 0xFBF4E4, x - 2.5, (HH - 0.6) / 2, HZ0 + 0.1); WINS.push([x, HZ0 + 0.02]); }
hallNS.box(0.7, HH - 0.6, 0.5, 0xFBF4E4, 17.5, (HH - 0.6) / 2, HZ0 + 0.1);
for (const sx of [-1, 1]) { hallNS.box(0.6, HH, HZ1 - HZ0, 0xF1E6CF, sx * (HX + 0.3), HH / 2, (HZ0 + HZ1) / 2); hallNS.box(1.0, 0.6, HZ1 - HZ0, 0xE2D2B0, sx * (HX - 0.1), HH - 0.3, (HZ0 + HZ1) / 2); hallNS.box(0.8, 0.7, HZ1 - HZ0, 0xC9A24A, sx * (HX - 0.1), 0.35, (HZ0 + HZ1) / 2);
  for (let z = HZ0 + 3; z < HZ1 - 1; z += 4.5) hallNS.box(0.5, HH - 0.6, 0.7, 0xFBF4E4, sx * (HX - 0.1), (HH - 0.6) / 2, z); }
hallNS.box(2 * HX, HH, 0.6, 0xF1E6CF, 0, HH / 2, HZ1 + 0.3); hallNS.box(2 * HX, 0.7, 0.8, 0xC9A24A, 0, 0.35, HZ1 - 0.1);
for (let x = -15; x <= 15; x += 5) { hallNS.box(0.7, HH - 0.6, 0.5, 0xFBF4E4, x - 2.5, (HH - 0.6) / 2, HZ1 - 0.1); WINS.push([x, HZ1 - 0.02]); }
for (let x = -HX; x <= HX; x += 3) hall.box(0.16, 0.26, HZ1 - HZ0, 0xD8B45A, x, HH + 0.13, (HZ0 + HZ1) / 2);
for (let z = HZ0; z <= HZ1; z += 3) hall.box(2 * HX, 0.22, 0.14, 0xD8B45A, 0, HH + 0.11, z);
scene.add(hall.mesh());
{ const m = hallNS.mesh(); m.castShadow = false; scene.add(m); }
const glass = new THREE.Mesh(new THREE.PlaneGeometry(2 * HX, HZ1 - HZ0).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xCFEFFF, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, fog: false })); glass.position.set(0, HH, (HZ0 + HZ1) / 2); scene.add(glass);
const paneM = new THREE.MeshBasicMaterial({ color: 0xBFE4F7, toneMapped: false, fog: false });
{ const pb = new GB(); for (const [x, z] of WINS) { pb.box(3.2, 6.2, 0.06, 0xFFFFFF, x, 4.2, z); pb.cyl(1.6, 1.6, 0.06, 16, 0xFFFFFF, x, 7.3, z, Math.PI / 2, 0, 0); }
  for (const sx of [-1, 1]) for (let z = HZ0 + 5.25; z < HZ1 - 2; z += 4.5) { pb.box(0.06, 6.2, 3.0, 0xFFFFFF, sx * (HX - 0.02), 4.2, z); pb.cyl(1.5, 1.5, 0.06, 16, 0xFFFFFF, sx * (HX - 0.02), 7.3, z, 0, 0, Math.PI / 2); }
  scene.add(new THREE.Mesh(pb.geo(), paneM)); }
const LAMP_M = new THREE.MeshBasicMaterial({ color: 0xFFE9B8, toneMapped: false });
const CHAND = [[-8, -7.5], [8, -7.5], [-9, 3.5], [9, 3.5], [0, -11]];
{ const gb = new GB(), lb = new GB(); for (const [x, z] of CHAND) { gb.cyl(0.04, 0.04, 2.0, 5, 0xC9A24A, x, HH - 1.0, z); gb.cyl(1.2, 1.2, 0.12, 16, 0xD8B45A, x, 8.6, z); gb.cyl(0.7, 0.7, 0.1, 12, 0xD8B45A, x, 9.2, z); gb.cone(0.35, 0.8, 8, 0xD8B45A, x, 8.2, z);
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; lb.ball(0.13, 0, 0xFFFFFF, x + Math.cos(a) * 1.2, 8.78, z + Math.sin(a) * 1.2); } for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; lb.ball(0.1, 0, 0xFFFFFF, x + Math.cos(a) * 0.7, 9.35, z + Math.sin(a) * 0.7); } }
  const gm = gb.mesh(); gm.castShadow = false; scene.add(gm); scene.add(new THREE.Mesh(lb.geo(), LAMP_M)); }
const chGlow = CHAND.map(([x, z]) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(255,228,170,0.9)', 'rgba(255,228,170,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5 })); sp.position.set(x, 8.9, z); sp.scale.setScalar(5.5); scene.add(sp); return sp; });
const warm = new THREE.PointLight(0xFFD9A0, 0, 30, 1.2); warm.position.set(-1.5, 7.5, -1.0); scene.add(warm);
// rows of slot machines along the side walls and the back wall (screens lit), palms in gold planters
const SLOT_M = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
{ const sb = new GB(), sl = new GB(); for (const sx of [-1, 1]) for (let z = HZ0 + 2.2; z < HZ1 - 2; z += 1.25) { const x = sx * (HX - 1.2);
    sb.box(1.0, 1.9, 1.0, 0x3A2F4A, x, 0.95, z); sb.box(1.1, 0.25, 1.1, 0xC9A24A, x, 1.98, z); sb.box(0.5, 0.06, 0.9, 0x2A2236, x - sx * 0.55, 1.0, z);
    sl.box(0.06, 0.62, 0.72, [0x7FD3FF, 0xFF7AB0, 0xFFD27A, 0x8AF0B0][Math.abs(Math.round(z * 3)) % 4], x - sx * 0.52, 1.45, z); }
  for (let x = 2.5; x < HX - 3; x += 1.25) { const z = HZ0 + 1.2; sb.box(1.0, 1.9, 1.0, 0x3A2F4A, x, 0.95, z); sb.box(1.1, 0.25, 1.1, 0xC9A24A, x, 1.98, z); sl.box(0.72, 0.62, 0.06, [0x7FD3FF, 0xFF7AB0, 0xFFD27A, 0x8AF0B0][Math.abs(Math.round(x * 3)) % 4], x, 1.45, z + 0.52); }
  scene.add(sb.mesh()); scene.add(new THREE.Mesh(sl.geo(), SLOT_M)); }
{ const pr = rng(12002), pb = new GB(); for (const [x, z] of [[-15.5, -11.5], [15.5, -11.5], [-15.5, 13], [15.5, 13]]) { pb.cyl(0.8, 0.6, 1.0, 10, 0xC9A24A, x, 0.5, z); const p = palm(5.2, pr); p.position.set(x, 0.95, z); scene.add(p); } scene.add(pb.mesh()); }
// the cocktail bar at the back left (a counter, a shelf of bottles, stools)
{ const b = new GB(); b.box(6.0, 1.1, 0.8, 0x5A3418, -11.5, 0.55, -10.6); b.box(6.2, 0.08, 1.0, 0x2A1A12, -11.5, 1.14, -10.6); b.box(6.0, 2.4, 0.4, 0x3E2412, -11.5, 1.2, -13.4);
  for (let k = 0; k < 22; k++) { const x = -14.2 + k * 0.26; b.box(0.12, 0.32 + (k % 3) * 0.06, 0.12, [0x3FA06A, 0xB8383B, 0xE0A23A, 0x7FD3FF, 0xF4EFE6][k % 5], x, 2.55, -13.2); b.box(0.12, 0.28, 0.12, [0xE0A23A, 0x3FA06A, 0xB8383B][k % 3], x, 1.9, -13.2); }
  for (const x of [-13.6, -12.0, -10.4, -8.8]) { b.cyl(0.2, 0.2, 0.06, 10, 0xB8383B, x, 0.78, -9.9); b.cyl(0.04, 0.04, 0.76, 5, 0xC9A24A, x, 0.38, -9.9); }
  scene.add(b.mesh()); }

// ───────────────────────── blackjack tables: a half-moon, the straight edge (dealer side) at local z = CZL, the curve towards local +z
const CZL = -0.75, RT = 1.75, FY = 0.905;
const seatAt = (deg, r) => [Math.sin(deg * Math.PI / 180) * r, CZL + Math.cos(deg * Math.PI / 180) * r];
const SEATS = [-64, -32, 0, 32, 64];
const FELT = canvasTex(1024, 1024);
{ const g = FELT.g; g.fillStyle = '#1E7A4A'; g.fillRect(0, 0, 1024, 1024);
  const arcText = (s, rad, font, col, span) => { g.save(); g.font = font; g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; const n = s.length; for (let k = 0; k < n; k++) { const a = Math.PI / 2 + span / 2 - (k + 0.5) / n * span; g.save(); g.translate(512 + Math.cos(a) * rad, 512 + Math.sin(a) * rad); g.rotate(a - Math.PI / 2); g.fillText(s[k], 0, 0); g.restore(); } g.restore(); };
  arcText('BLACKJACK PAYS 3 TO 2', 300, '900 40px Figtree', '#F7D27A', 1.25);
  arcText('DEALER MUST DRAW TO 16 AND STAND ON ALL 17s', 222, '800 22px Figtree', 'rgba(255,255,255,.85)', 1.75);
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 4; g.beginPath(); g.arc(512, 512, 268, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  for (const d of SEATS) { const a = Math.PI / 2 - d * Math.PI / 180, x = 512 + Math.cos(a) * 1.42 / RT * 512, y = 512 + Math.sin(a) * 1.42 / RT * 512; g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, 34, 0, 7); g.stroke(); }
  FELT.tx.needsUpdate = true; }
const feltM = new THREE.MeshLambertMaterial({ map: FELT.tx });
const tableGeo = (() => { const b = new GB();
  b.add(new THREE.CylinderGeometry(RT + 0.05, RT + 0.05, 0.12, 40, 1, false, -Math.PI / 2, Math.PI), 0x5A3418, new THREE.Matrix4().makeTranslation(0, 0.82, CZL));
  b.add(new THREE.TorusGeometry(RT, 0.085, 8, 40, Math.PI), 0x2A1A12, new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(0, 0.9, CZL));
  b.box(2 * RT + 0.25, 0.16, 0.36, 0x3E2412, 0, 0.84, CZL - 0.16);
  b.box(1.5, 0.72, 0.5, 0x3E2412, 0, 0.38, CZL + 0.35); b.box(2.6, 0.08, 0.9, 0x2A1A12, 0, 0.04, CZL + 0.4);
  b.box(1.3, 0.06, 0.24, 0x2A1A12, 0, FY + 0.02, CZL + 0.02);
  b.box(0.2, 0.12, 0.32, 0x3A2A1E, 0.82, FY + 0.06, CZL + 0.18, 0, -0.3, 0.1); b.box(0.15, 0.015, 0.06, 0xF4EFE6, 0.84, FY + 0.12, CZL + 0.32, 0, -0.3, 0.1);   // the card shoe
  b.box(0.22, 0.05, 0.3, 0x3A2A1E, -0.84, FY + 0.03, CZL + 0.16, 0, 0.3, 0);                                                                                     // the discard tray
  b.box(0.2, 0.5, 0.06, 0xC9A24A, 0.9, FY + 0.25, CZL - 0.3); b.box(0.42, 0.3, 0.04, 0x12131C, 0.9, FY + 0.6, CZL - 0.3);                                    // the table-limit sign
  return b.geo(); })();
const TDEF = [
  { x: 0.0, z: 1.6, ry: 0, seats: ['p', 'p', 'you', 'p', 'p'], P: 7.4 },                  // 0 yours
  { x: -2.8, z: -5.0, ry: 0.2, seats: ['p', 'spot', 'p', 'big', 'p'], P: 7.9 },          // 1 the MIT counter; seat 3 waits for the big player
  { x: 3.3, z: -5.7, ry: -0.25, seats: ['p', 'p', 'e', 'p', 'p'], P: 7.0 },                // 2
  { x: -6.6, z: 5.0, ry: 0.6, seats: ['e', 'p', 'p', 'p', 'e'], P: 8.3 },                // 3
  { x: 6.8, z: 4.8, ry: -0.6, seats: ['p', 'e', 'p', 'p', 'p'], P: 7.7 },                // 4
];
const TB = TDEF.map((d, k) => { const g = new THREE.Group(); g.position.set(d.x, 0, d.z); g.rotation.y = d.ry; scene.add(g);
  const m = new THREE.Mesh(tableGeo, new THREE.MeshLambertMaterial({ vertexColors: true })); m.castShadow = true; m.receiveShadow = true; g.add(m);
  const f = new THREE.Mesh(new THREE.CircleGeometry(RT - 0.02, 48, Math.PI, Math.PI).rotateX(-Math.PI / 2), feltM); f.position.set(0, FY, CZL); f.receiveShadow = true; g.add(f);
  g.updateMatrixWorld(); return Object.assign({ g, k }, d); });
const toW = (tb, lx, lz) => { const c = Math.cos(tb.ry), s = Math.sin(tb.ry); return [tb.x + lx * c + lz * s, tb.z - lx * s + lz * c]; };
const dirW = (tb, lx, lz) => { const c = Math.cos(tb.ry), s = Math.sin(tb.ry); return [lx * c + lz * s, -lx * s + lz * c]; };
const faceTo = (dx, dz) => Math.atan2(-dz, dx);

// ───────────────────────── cards (two-sided, lying on the felt; the face towards the players)
const CW = 0.13, CH2 = 0.185;
function faceTex(rank, suit) { const c = canvasTex(128, 182), g = c.g; rr(g, 2, 2, 124, 178, 12); g.fillStyle = '#FBF8F2'; g.fill(); g.strokeStyle = '#C9C2B4'; g.lineWidth = 3; g.stroke();
  const red = suit === '♥' || suit === '♦', col = red ? '#D8213A' : '#1C1C22'; ctext(g, rank, 34, 34, '900 44px Figtree', col); ctext(g, suit, 34, 72, '900 30px Figtree', col); ctext(g, suit, 70, 120, '900 76px Figtree', col); c.tx.needsUpdate = true; return c.tx; }
const BACK_TX = (() => { const c = canvasTex(128, 182), g = c.g; rr(g, 2, 2, 124, 178, 12); g.fillStyle = '#FBF8F2'; g.fill(); rr(g, 10, 10, 108, 162, 8); g.fillStyle = '#B8283A'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 3; for (let k = -10; k < 20; k++) { g.beginPath(); g.moveTo(10 + k * 14, 10); g.lineTo(10 + k * 14 + 162, 172); g.stroke(); g.beginPath(); g.moveTo(118 - k * 14, 10); g.lineTo(118 - k * 14 - 162, 172); g.stroke(); } c.tx.needsUpdate = true; return c.tx; })();
const CARDG = new THREE.PlaneGeometry(CW, CH2).rotateX(-Math.PI / 2), BACKG = new THREE.PlaneGeometry(CW, CH2).rotateX(Math.PI / 2);
const backM = new THREE.MeshLambertMaterial({ map: BACK_TX });
const FACES = []; { const ranks = ['A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3', '2'], suits = ['♠', '♥', '♦', '♣']; for (let i = 0; i < 20; i++) FACES.push(new THREE.MeshLambertMaterial({ map: faceTex(ranks[(i * 5) % 13], suits[i % 4]) })); }
function card(parent, fi) { const g = new THREE.Group(); const f = new THREE.Mesh(CARDG, FACES[fi % FACES.length]); const b = new THREE.Mesh(BACKG, backM); b.position.y = -0.001; g.add(f, b); g.visible = false; parent.add(g); return g; }
const SHOE = [0.78, FY + 0.2, CZL + 0.18], TRAY = [-0.84, FY + 0.06, CZL + 0.16];
const seatCard = (deg, j) => { const [x, z] = seatAt(deg, 1.08); const a = -deg * Math.PI / 180; return [x + Math.cos(a) * (-0.05 + j * 0.075), FY + 0.003 + j * 0.002, z - Math.sin(a) * (-0.05 + j * 0.075) - j * 0.015]; };
const dlrCard = j => [-0.16 + j * 0.15, FY + 0.003 + j * 0.002, CZL + 0.42];
function flyCard(c, t, t0, t1, to, faceUp = true) {
  if (t < t0) { c.visible = false; return; }
  c.visible = true; const u = seg(t, t0, t1), e = eio(u);
  c.position.set(lerp(SHOE[0], to[0], e), lerp(SHOE[1], to[1], e) + 0.3 * Math.sin(Math.PI * u), lerp(SHOE[2], to[2], e));
  c.rotation.set(0, (1 - e) * 2.2, faceUp ? 0.35 * Math.sin(Math.PI * u) : Math.PI);
}
// the hands: every table deals a round, a hit, the dealer turns his card, rakes, and the next round. The first rake at every table lands on beat 2.
const RAKE_U = 5.2, HIT_U = T.hit - (T.beat2 - RAKE_U), FLIP_U = 4.25;
const seatActive = (tb, s, t) => { const w = tb.seats[s]; if (w === 'e') return false; if (w === 'big') return t > T.seated + 0.3; if (w === 'you') return t < T.step - 2.5; return true; };
TB.forEach(tb => {
  tb.hands = []; const h0 = T.beat2 + 0.05 * tb.k - RAKE_U;
  for (let h = h0, n = 0; h < DUR + 1; h += tb.P, n++) { if (tb.k === 0 && h > T.why - 5.5 && h < T.b7 - 0.5) continue; tb.hands.push({ h, n }); }
  if (tb.k === 0) { const last = tb.hands[tb.hands.length - 1]; }
  tb.cards = []; for (let s = 0; s < 5; s++) tb.cards.push([card(tb.g, tb.k * 7 + s * 3), card(tb.g, tb.k * 7 + s * 3 + 1), card(tb.g, tb.k * 7 + s * 3 + 2)]);
  tb.dcards = [card(tb.g, tb.k * 3 + 11), card(tb.g, tb.k * 3 + 12), card(tb.g, tb.k * 3 + 13)];
});
const DEAL = [];                                                              // [time, table] of every card that leaves a shoe (for the sound)
function handAt(tb, t) { let cur = null; for (const hd of tb.hands) { if (hd.h <= t) cur = hd; else break; } return cur; }
function updateCards(t) {
  for (const tb of TB) {
    const hd = handAt(tb, t); for (const cs of tb.cards) for (const c of cs) c.visible = false; for (const c of tb.dcards) c.visible = false;
    if (!hd) continue; const u = t - hd.h;
    const act = [0, 1, 2, 3, 4].filter(s => seatActive(tb, s, hd.h + 0.5));
    const step = 0.2, nr = act.length + 1;
    const gath = u > RAKE_U;
    act.forEach((s, i) => { for (let j = 0; j < 2; j++) { const t0 = hd.h + (j * nr + i) * step, c = tb.cards[s][j], to = seatCard(SEATS[s], j); flyCard(c, t, t0, t0 + 0.3, to);
        if (gath) { const v = eio(seg(u, RAKE_U + 0.05, RAKE_U + 0.5)); c.position.set(lerp(to[0], TRAY[0], v), lerp(to[1], TRAY[1], v) + 0.1 * Math.sin(Math.PI * v), lerp(to[2], TRAY[2], v)); c.rotation.set(0, 0, v > 0.5 ? Math.PI : 0); c.visible = v < 0.98; } } });
    for (let j = 0; j < 2; j++) { const t0 = hd.h + (j * nr + act.length) * step, c = tb.dcards[j], to = dlrCard(j); flyCard(c, t, t0, t0 + 0.3, to, j === 0);
      if (j === 1 && u > FLIP_U) { const v = eio(seg(u, FLIP_U, FLIP_U + 0.28)); c.visible = true; c.position.set(to[0], to[1] + 0.12 * Math.sin(Math.PI * v), to[2]); c.rotation.set(0, 0, Math.PI * (1 - v)); }
      if (gath) { const v = eio(seg(u, RAKE_U + 0.05, RAKE_U + 0.5)); c.position.set(lerp(to[0], TRAY[0], v), to[1], lerp(to[2], TRAY[2], v)); c.visible = v < 0.98; } }
    // the hit: one player takes a third card
    const hs = act.length ? act[(hd.n + tb.k) % act.length] : -1;
    if (hs >= 0) { const c = tb.cards[hs][2], to = seatCard(SEATS[hs], 2), t0 = hd.h + HIT_U; flyCard(c, t, t0, t0 + 0.3, to);
      if (gath) { const v = eio(seg(u, RAKE_U + 0.05, RAKE_U + 0.5)); c.position.set(lerp(to[0], TRAY[0], v), to[1], lerp(to[2], TRAY[2], v)); c.visible = v < 0.98; } }
  }
}
// the shoe close-up at your table: cards leave the shoe one by one into the tray ("each card dealt changes the rest")
const BURST = []; { const n = 12, a = T.b5 + 0.3, b = T.dealt - 0.1; for (let i = 0; i < n; i++) BURST.push({ t0: a + (b - a) * i / (n - 1), c: card(TB[0].g, 3 + i), fi: i }); }
const trayPile = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1, 0.19), new THREE.MeshLambertMaterial({ color: 0xF1ECE2 })); TB[0].g.add(trayPile); trayPile.position.set(TRAY[0], FY + 0.05, TRAY[2]); trayPile.rotation.y = 0.3;
function updateBurst(t) {
  for (const b of BURST) { if (t < b.t0 || t > T.b7 + 0.2) { b.c.visible = false; continue; } const u = seg(t, b.t0, b.t0 + 0.42), e = eio(u);
    b.c.visible = u < 1; const mid = [0.0, FY + 0.35, CZL + 0.55];
    const p = u < 0.5 ? [lerp(SHOE[0], mid[0], eio(u * 2)), lerp(SHOE[1], mid[1], eio(u * 2)), lerp(SHOE[2], mid[2], eio(u * 2))] : [lerp(mid[0], TRAY[0], eio(u * 2 - 1)), lerp(mid[1], TRAY[1] + 0.02, eio(u * 2 - 1)), lerp(mid[2], TRAY[2], eio(u * 2 - 1))];
    b.c.position.set(p[0], p[1], p[2]); b.c.rotation.set(0.25 * Math.sin(Math.PI * u), 2.0 * (1 - e), Math.PI * c01(u * 2 - 0.6) * 0); }
  const n = BURST.filter(b => t > b.t0 + 0.42).length, base = 0.012 + 0.004 * n + (t > T.b6 ? 0.02 : 0);
  trayPile.scale.y = base; trayPile.position.y = FY + 0.03 + base / 2;
}

// ───────────────────────── chips: bets on every circle, the racks, the counter's single chip, the big player's tower
const CHIPG = new THREE.CylinderGeometry(0.046, 0.046, 0.016, 14);
const CHIP_SLOTS = []; TB.forEach(tb => { tb.rack0 = CHIP_SLOTS.length; for (let i = 0; i < 18; i++) CHIP_SLOTS.push({ tb, kind: 'rack', i }); tb.bet0 = []; for (let s = 0; s < 5; s++) { tb.bet0.push(CHIP_SLOTS.length); const n = tb.seats[s] === 'big' ? 22 : tb.seats[s] === 'spot' ? 1 : 3; for (let i = 0; i < n; i++) CHIP_SLOTS.push({ tb, kind: 'bet', s, i }); tb['n' + s] = n; } });
const chips = new THREE.InstancedMesh(CHIPG, new THREE.MeshLambertMaterial({ color: 0xffffff }), CHIP_SLOTS.length); chips.castShadow = true; chips.frustumCulled = false; scene.add(chips);
{ const c = new THREE.Color(); CHIP_SLOTS.forEach((sl, i) => { if (sl.kind === 'rack') c.set([0xC8423A, 0x2F8A4A, 0x1C1C22, 0x3B6FB8, 0xE8E2D0, 0x7A4FA0][Math.floor(sl.i / 3)]); else if (sl.tb.seats[sl.s] === 'big') c.set(sl.i % 2 ? 0x1C1C22 : 0xE2B24A); else if (sl.tb.seats[sl.s] === 'you') c.set(sl.i % 2 ? 0xF4EFE6 : 0xF7A600); else c.set([0xC8423A, 0x2F8A4A, 0x3B6FB8, 0x7A4FA0, 0xE8E2D0][(sl.s + sl.tb.k) % 5]); chips.setColorAt(i, c); }); }
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _p4 = new THREE.Vector3(), _s4 = new THREE.Vector3(), _ax = new THREE.Vector3(0, 1, 0), _v3 = new THREE.Vector3();
function chipAt(i, tb, x, y, z, s = 1) { _v3.set(x, y, z).applyMatrix4(tb.g.matrixWorld); _s4.setScalar(Math.max(0.0001, s)); _m4.compose(_v3, _q4.identity(), _s4); chips.setMatrixAt(i, _m4); }
const RAKES = [];                                                             // [time, table] of every rake (sound)
function updateChips(t) {
  for (const tb of TB) {
    for (let i = 0; i < 18; i++) chipAt(tb.rack0 + i, tb, -0.42 + Math.floor(i / 3) * 0.17, FY + 0.05 + (i % 3) * 0.012, CZL + 0.02, 0.75);
    const hd = handAt(tb, t), u = hd ? t - hd.h : 99, rack = [0.0, FY + 0.06, CZL + 0.05];
    for (let s = 0; s < 5; s++) { const w = tb.seats[s], n = tb['n' + s], [bx, bz] = seatAt(SEATS[s], 1.42);
      for (let i = 0; i < n; i++) { let on = seatActive(tb, s, t) ? 1 : 0, sl = 0;
        if (w === 'big') { on = t < T.seated ? 0 : seg(t, T.big + i * 0.028, T.big + 0.06 + i * 0.028); }       // the tower, chip by chip on "big"
        else if (hd) { sl = eio(seg(u, RAKE_U, RAKE_U + 0.5)); on *= sl >= 1 ? 0 : 1; if (hd.n > 0) on *= seg(u, 0, 0.25); }
        if (w === 'you' && t > T.step) on = 0;
        const x = lerp(bx, rack[0], sl), z = lerp(bz, rack[2], sl), y = FY + 0.008 + i * 0.016 + 0.08 * Math.sin(Math.PI * sl);
        chipAt(tb.bet0[s] + i, tb, x, y, z, on); } }
  }
  chips.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── the big screen behind your dealer (rises at the turn)
const SCX = 0, SCY = 3.95, SCZ = -0.55, SCW = 3.6, SCH = 3.0;
const boardG = new THREE.Group(); scene.add(boardG);
{ const b = new GB(); b.box(SCW + 0.36, SCH + 0.36, 0.22, 0x23262E, SCX, SCY, SCZ - 0.13); for (const x of [SCX - SCW / 2 + 0.4, SCX + SCW / 2 - 0.4]) b.box(0.2, SCY - SCH / 2, 0.2, 0xC9A24A, x, (SCY - SCH / 2) / 2, SCZ - 0.15); b.box(SCW + 0.6, 0.26, 0.42, 0xC9A24A, SCX, SCY + SCH / 2 + 0.24, SCZ - 0.1); const m = b.mesh(); m.castShadow = false; boardG.add(m); }
const BRDC = canvasTex(960, 800);
const brdScreen = new THREE.Mesh(new THREE.PlaneGeometry(SCW, SCH), new THREE.MeshBasicMaterial({ map: BRDC.tx, toneMapped: false, fog: false })); brdScreen.position.set(SCX, SCY, SCZ - 0.01); boardG.add(brdScreen);
function stamp(g, s, x, y, col, txt, a, rot = -0.08, w = 460, fs = 60) { if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.scale(0.8 + 0.2 * a, 0.8 + 0.2 * a); rr(g, -w / 2, -52, w, 104, 22); g.fillStyle = col; g.fill(); ctext(g, s, 0, 2, `900 ${fs}px Figtree`, txt); g.restore(); }
// the shoe on the screen: 52 slots in the proportions of a deck (20 small cards 2-6, 12 middle 7-9, 20 big 10-A), shuffled once
const SHOE_SEQ = (() => { const a = [...Array(20).fill(0), ...Array(12).fill(1), ...Array(20).fill(2)], r = rng(120); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
const GONE_S5 = (() => { const r = rng(121), idx = []; SHOE_SEQ.forEach((v, i) => { if (v === 0 ? r() < 0.55 : v === 1 ? r() < 0.2 : r() < 0.12) idx.push(i); }); return idx; })();     // dealt during "changes the rest"
const GONE_S6 = (() => { const r = rng(122), idx = []; SHOE_SEQ.forEach((v, i) => { if (!GONE_S5.includes(i) && (v === 0 ? r() < 0.75 : v === 1 ? r() < 0.15 : false)) idx.push(i); }); return idx; })();   // "the small ones are gone"
const SKIPS = (() => { const r = rng(123), keep = new Set(); while (keep.size < 4) keep.add(Math.floor(r() * 20)); return keep; })();        // 4 of your 20 trades are hands they'd play
const DAYS_FIT = new Set([2, 8, 11, 17]);                                     // one day in five fits the setup (20 market days)
const CANDLES = (() => { const r = rng(124), out = []; let v = 0; for (let k = 0; k < 26; k++) { const o = v; v += (r() - 0.48) * 1.2; out.push([o, v, Math.max(o, v) + r() * 0.5, Math.min(o, v) - r() * 0.5]); } return out; })();
function drawBoard(t) {
  const g = BRDC.g, w = 960, h = 800; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.setLineDash([]);
  g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h);
  const mode = t < T.why + 0.2 ? 'trades' : t < T.b6 - 0.1 ? 'shoe' : t < T.b7 - 0.1 ? 'edge' : t < T.rehook - 0.1 ? 'bets' : t < T.b9 - 0.1 ? 'chart' : t < T.b10 - 0.1 ? 'days' : t < T.b11 - 0.1 ? 'bars' : t < T.b12 - 0.1 ? 'mix' : 'compare';
  if (mode === 'trades') {                                                    // your trades: most of them stamped SKIP
    ctext(g, 'YOUR TRADES', 480, 62, '900 48px Figtree', '#FFD27A');
    for (let i = 0; i < 20; i++) { const col = i % 5, row = Math.floor(i / 5), x = 110 + col * 185, y = 130 + row * 150, a = seg(t, T.turn + 0.15 + i * 0.045, T.turn + 0.3 + i * 0.045); if (a <= 0) continue;
      const sk = !SKIPS.has(i) && t > T.skip + (i % 7) * 0.03; g.globalAlpha = a; rr(g, x, y, 150, 120, 16); g.fillStyle = sk ? 'rgba(255,255,255,.1)' : 'rgba(247,166,0,.9)'; g.fill();
      ctext(g, '#' + (i + 1), x + 75, y + 40, '800 30px JBM', sk ? 'rgba(255,255,255,.45)' : '#1C1300'); ctext(g, sk ? 'SKIP' : 'PLAY', x + 75, y + 86, '900 30px Figtree', sk ? '#FF6B5B' : '#1C1300'); }
    g.globalAlpha = seg(t, T.skip + 0.2, T.skip + 0.5); ctext(g, '16 of 20: hands they would sit out', 480, 750, '800 34px Figtree', 'rgba(255,255,255,.88)'); g.globalAlpha = 1;
  } else if (mode === 'shoe' || mode === 'edge') {                            // what is left in the shoe
    ctext(g, 'CARDS LEFT IN THE SHOE', 480, 58, '900 44px Figtree', '#FFD27A');
    const gone = i => (t > T.dealt && GONE_S5.indexOf(i) >= 0 && t > T.dealt + GONE_S5.indexOf(i) * 0.09) || (t > T.small6 && GONE_S6.indexOf(i) >= 0 && t > T.small6 + GONE_S6.indexOf(i) * 0.05);
    for (let i = 0; i < 52; i++) { const col = i % 13, row = Math.floor(i / 13), x = 78 + col * 63, y = 110 + row * 82, gv = gone(i), v = SHOE_SEQ[i];
      rr(g, x, y, 52, 70, 8); g.fillStyle = gv ? 'rgba(255,255,255,.06)' : v === 0 ? '#4C8DFF' : v === 1 ? '#9AA2AE' : '#F7B500'; g.fill(); if (!gv) ctext(g, v === 0 ? '2-6' : v === 1 ? '7-9' : '10-A', x + 26, y + 36, '800 17px Inter', v === 2 ? '#1C1300' : '#0B1024'); }
    const left = [0, 1, 2].map(v => SHOE_SEQ.filter((x, i) => x === v && !gone(i)).length);
    ctext(g, `small ${left[0]}`, 200, 470, '900 40px Figtree', '#7FB0FF'); ctext(g, `big ${left[2]}`, 760, 470, '900 40px Figtree', '#FFC84A');
    if (mode === 'shoe') { g.globalAlpha = seg(t, T.shuffled, T.shuffled + 0.3); ctext(g, 'not shuffled after each hand', 480, 560, '800 36px Figtree', 'rgba(255,255,255,.85)'); g.globalAlpha = seg(t, T.changes, T.changes + 0.3); ctext(g, 'every card dealt changes what is left', 480, 620, '800 34px Figtree', '#FFFFFF'); g.globalAlpha = 1; }
    else {                                                                    // the needle: HOUSE to PLAYER; one hand in five
      const sw = eio(seg(t, T.player - 0.05, T.edge6 + 0.3)), cx = 480, cy = 700;
      g.lineWidth = 16; g.lineCap = 'round'; g.strokeStyle = '#FF5A4E'; g.beginPath(); g.arc(cx, cy, 150, Math.PI, Math.PI * 1.5); g.stroke(); g.strokeStyle = '#2FD27F'; g.beginPath(); g.arc(cx, cy, 150, Math.PI * 1.5, Math.PI * 2); g.stroke();
      const a = Math.PI * (1.15 + 0.7 * sw); g.strokeStyle = '#FFFFFF'; g.lineWidth = 10; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 130, cy + Math.sin(a) * 130); g.stroke();
      ctext(g, 'HOUSE', cx - 250, cy - 20, '900 34px Figtree', '#FF6B5B'); ctext(g, 'PLAYER', cx + 255, cy - 20, '900 34px Figtree', '#3BE08E');
      const o = seg(t, T.one6 - 0.05, T.one6 + 0.25); if (o > 0) { g.globalAlpha = o; for (let k = 0; k < 5; k++) { const x = 160 + k * 160, lit = k === 2 && t > T.five6 - 0.05; rr(g, x - 52, 515, 104, 70, 14); g.fillStyle = lit ? '#2FD27F' : 'rgba(255,255,255,.12)'; g.fill(); ctext(g, lit ? 'EDGE' : 'house', x, 551, '900 26px Figtree', lit ? '#06281A' : 'rgba(255,255,255,.55)'); } g.globalAlpha = 1; }
      g.globalAlpha = seg(t, T.five6, T.five6 + 0.3); ctext(g, 'about 1 hand in 5', 480, 612, '900 40px Figtree', '#FFFFFF'); g.globalAlpha = 1;
    }
    ctext(g, 'six decks, dealt to 75% · Hi-Lo count · odds.py', 480, 778, '600 22px Inter', 'rgba(255,255,255,.55)');
  } else if (mode === 'bets') {                                               // small, small, small, small ... then big
    ctext(g, 'THE MIT TEAM', 480, 62, '900 48px Figtree', '#FFD27A');
    for (let k = 0; k < 5; k++) { const x = 130 + k * 175, big = k === 4, a = big ? seg(t, T.big - 0.05, T.big + 0.25) : seg(t, T.small7 - 0.1 + k * 0.12, T.small7 + 0.1 + k * 0.12);
      g.globalAlpha = 0.35 + 0.65 * a; const n = big ? Math.round(12 * a) : 1; for (let i = 0; i < Math.max(1, n); i++) { g.fillStyle = big ? (i % 2 ? '#1C1C22' : '#E2B24A') : '#4C8DFF'; rr(g, x - 50, 560 - i * 30, 100, 26, 12); g.fill(); }
      ctext(g, big ? 'BIG' : 'small', x, 620, '900 32px Figtree', big ? '#FFC84A' : 'rgba(255,255,255,.7)'); ctext(g, big ? 'count high' : 'count low', x, 668, '700 24px Inter', 'rgba(255,255,255,.6)'); }
    g.globalAlpha = 1; ctext(g, 'bet small until the count turns · then big', 480, 750, '800 32px Figtree', 'rgba(255,255,255,.85)');
  } else if (mode === 'chart') {                                              // a chart: no cards to count
    ctext(g, 'A CHART', 480, 62, '900 48px Figtree', '#FFD27A'); const n = CANDLES.length, up = eo(seg(t, T.rehook + 0.05, T.chart + 0.7));
    for (let k = 0; k < Math.floor(n * up); k++) { const [o, c, hi, lo] = CANDLES[k], x = 90 + k * 30, Y = v => 420 - v * 60; g.strokeStyle = c >= o ? '#2FD27F' : '#FF5A4E'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 9, Y(hi)); g.lineTo(x + 9, Y(lo)); g.stroke(); g.fillStyle = g.strokeStyle; g.fillRect(x, Math.min(Y(o), Y(c)), 18, Math.max(4, Math.abs(Y(o) - Y(c)))); }
    const q = seg(t, T.count - 0.05, T.count + 0.25); if (q > 0) { g.globalAlpha = q; rr(g, 330, 560, 300, 160, 30); g.fillStyle = 'rgba(255,255,255,.12)'; g.fill(); ctext(g, '?', 480, 640, '900 130px Figtree', '#FFC84A'); g.globalAlpha = 1; }
    ctext(g, 'no cards to count', 480, 760, '800 32px Figtree', 'rgba(255,255,255,.75)');
  } else if (mode === 'days') {                                               // 20 market days; one in five fits your setup
    ctext(g, "YOUR SETUP'S DAYS", 480, 62, '900 46px Figtree', '#FFD27A'); const DN = ['M', 'T', 'W', 'T', 'F'];
    for (let i = 0; i < 20; i++) { const col = i % 5, row = Math.floor(i / 5), x = 110 + col * 160, y = 120 + row * 130, a = seg(t, T.days9 - 0.1 + i * 0.03, T.days9 + 0.1 + i * 0.03), fit = DAYS_FIT.has(i) && t > T.fit;
      g.globalAlpha = a; rr(g, x, y, 130, 106, 16); g.fillStyle = fit ? '#2FD27F' : 'rgba(255,255,255,.1)'; g.fill(); ctext(g, DN[col], x + 65, y + 38, '800 30px Figtree', fit ? '#06281A' : 'rgba(255,255,255,.5)'); if (fit) ctext(g, 'FITS', x + 65, y + 78, '900 26px Figtree', '#06281A'); }
    g.globalAlpha = seg(t, T.one9, T.one9 + 0.3); ctext(g, 'about 1 day in 5', 480, 700, '900 48px Figtree', '#FFFFFF'); g.globalAlpha = 1; ctext(g, 'example', 480, 770, '600 24px Inter', 'rgba(255,255,255,.55)');
  } else if (mode === 'bars' || mode === 'mix') {                             // 60 in 100 on the days that fit, 45 on the rest; every day: 48
    ctext(g, mode === 'bars' ? 'WINS IN 100 TRADES' : 'EVERY DAY', 480, 62, '900 46px Figtree', '#FFD27A');
    const rows = mode === 'bars' ? [['days that fit', 60, '#2FD27F', T.sixty], ['the rest', 45, '#FF7A5E', T.f45]] : [['days that fit · 1 in 5', 60, 'rgba(47,210,127,.45)', -9], ['the rest · 4 in 5', 45, 'rgba(255,122,94,.45)', -9], ['every day', 48, '#FF5A4E', T.f48]];
    rows.forEach(([lab, v, col, t0], k) => { const y = mode === 'bars' ? 190 + k * 220 : 140 + k * 175, a = t0 < 0 ? 1 : eo(seg(t, t0 - 0.05, t0 + 0.45)), big = mode === 'mix' && k === 2;
      ctext(g, lab, 80, y, `800 ${big ? 40 : 34}px Figtree`, big ? '#FFFFFF' : 'rgba(255,255,255,.8)', 'left'); rr(g, 80, y + 32, 800, big ? 86 : 64, 14); g.fillStyle = 'rgba(255,255,255,.08)'; g.fill();
      if (a > 0) { rr(g, 80, y + 32, 800 * v / 100 * a, big ? 86 : 64, 14); g.fillStyle = col; g.fill(); ctext(g, String(Math.round(v * a)), 80 + 800 * v / 100 * a - 18, y + 32 + (big ? 43 : 32), `900 ${big ? 56 : 44}px JBM`, '#0B1024', 'right'); }
      g.strokeStyle = 'rgba(255,255,255,.6)'; g.setLineDash([10, 8]); g.lineWidth = 3; g.beginPath(); g.moveTo(480, y + 24); g.lineTo(480, y + 32 + (big ? 94 : 72)); g.stroke(); g.setLineDash([]); });
    if (mode === 'mix') { stamp(g, 'A LOSING GAME', 480, 700, '#FF5A4E', '#fff', seg(t, T.f48 + 0.35, T.f48 + 0.6), -0.05, 560, 52); }
    else ctext(g, '50 = even · same-size wins and losses · example', 480, 760, '600 24px Inter', 'rgba(255,255,255,.6)');
  } else {                                                                    // they played one hand in five; you, five days in five
    ctext(g, 'ONE IN FIVE', 480, 62, '900 48px Figtree', '#FFD27A');
    const rows = [['MIT · hands played', k => k === 2, T.one12, '#2FD27F'], ['you · days traded', () => true, T.five12, '#F7A600']];
    rows.forEach(([lab, on, t0, col], r) => { const y = 180 + r * 270; ctext(g, lab, 480, y, '800 38px Figtree', '#FFFFFF');
      for (let k = 0; k < 5; k++) { const x = 160 + k * 160, lit = on(k) && t > t0 + (r ? k * 0.1 : 0); rr(g, x - 58, y + 50, 116, 116, 24); g.fillStyle = lit ? col : 'rgba(255,255,255,.1)'; g.fill(); ctext(g, lit ? '●' : '○', x, y + 110, '900 54px Figtree', lit ? '#0B1024' : 'rgba(255,255,255,.4)'); } });
    ctext(g, 'odds.py · an example, not a real strategy', 480, 770, '600 24px Inter', 'rgba(255,255,255,.55)');
  }
  BRDC.tx.needsUpdate = true;
}

// ───────────────────────── people: dealers, players, you, the counter, the big player, a bartender, onlookers, people passing
function figure(o = {}) {
  const g = new THREE.Group(), top = o.robe;
  const body = person({ robe: top, skin: o.skin, short: o.short, hair: o.hair, shirt: o.shirt, tie: o.tie, s: o.s ?? 1.0 }); g.add(body);
  const arm = new THREE.Group(); { const b = new GB(); b.cyl(0.07, 0.08, 0.52, 6, o.sleeve ?? top, 0, -0.26, 0); b.ball(0.085, 0, o.skin, 0, -0.52, 0); arm.add(b.mesh()); }
  arm.position.set(0.1, 1.18, o.left ? -0.27 : 0.27); arm.rotation.z = 0.15; g.add(arm);
  g.userData = { arm, body }; scene.add(g); return g;
}
const HAIRS = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0x8A3A22];
const TOPS = [0x3B6FB8, 0x7A4FA0, 0xD9664A, 0x4C9A62, 0xE8E2D0, 0x23315E, 0xC8423A, 0x5E6B7A, 0xD94F70];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
let youG = null, spotter = null, bigP = null; const PEOPLE = [];
const pr = rng(12010);
TB.forEach(tb => {
  const [dx, dz] = toW(tb, 0, CZL - 0.5), [fx, fz] = dirW(tb, 0, 1);
  const d = figure({ robe: 0x1C1C22, skin: SKIN[(tb.k + 1) % 5], short: 0x1C1C22, shirt: 0xFFFFFF, tie: 0xB8383B, sleeve: 0xF4EFE6, s: 1.02 }); d.position.set(dx, 0, dz); d.rotation.y = faceTo(fx, fz); tb.dealer = d;
  tb.seats.forEach((w, s) => { if (w === 'e') return; const [lx, lz] = seatAt(SEATS[s], 2.2), [x, z] = toW(tb, lx, lz), [cx, cz] = toW(tb, 0, CZL), f = faceTo(cx - x, cz - z);
    let o;
    if (w === 'you') o = { robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, left: true };
    else if (w === 'spot') o = { robe: 0x2FA39A, skin: SKIN[2], short: 0x1C1C22, shirt: 0xFFFFFF, left: true };
    else if (w === 'big') o = { robe: 0x23262E, skin: SKIN[1], short: 0x2A1E16, shirt: 0xFFFFFF, tie: 0xE2B24A, s: 1.04, left: true };
    else o = { robe: TOPS[Math.floor(pr() * TOPS.length)], skin: SKIN[Math.floor(pr() * 5)], short: HAIRS[Math.floor(pr() * 6)], s: 0.96 + pr() * 0.07, left: true };
    const g = figure(o); g.position.set(x, 0, z); g.rotation.y = f; g.userData.seat = [x, z, f]; g.userData.ph = pr() * 6;
    if (w === 'you') { g.userData.body.material = YOU_MAT; youG = g; } else if (w === 'spot') spotter = g; else if (w === 'big') bigP = g; else PEOPLE.push(g); });
});
// the big player waits two metres behind his empty seat, a glass in his hand, until the counter's hand goes up
{ const tb = TB[1], s = 3, [ox, oz] = dirW(tb, Math.sin(SEATS[s] * Math.PI / 180), Math.cos(SEATS[s] * Math.PI / 180)); const [x, z] = bigP.userData.seat; bigP.userData.wait = [x + ox * 1.8, z + oz * 1.8];
  const gl = new GB(); gl.cyl(0.05, 0.04, 0.14, 8, 0xCFEFFF, 0, 0, 0); gl.cyl(0.045, 0.045, 0.05, 8, 0xE2A23A, 0, -0.03, 0); const glass2 = gl.mesh(); glass2.position.set(0, -0.55, 0); bigP.userData.arm.add(glass2); bigP.userData.glass = glass2; }
const bartender = figure({ robe: 0xFFFFFF, skin: SKIN[2], short: 0x4A3222, shirt: 0x1C1C22, tie: 0x1C1C22 }); bartender.position.set(-11.0, 0, -11.6); bartender.rotation.y = faceTo(0, 1);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.72, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false })); scene.add(youRing);
const spotRing = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.62, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x3BE0C8, transparent: true, opacity: 0, toneMapped: false, depthWrite: false })); scene.add(spotRing);
// onlookers at the slots and by the bar; people walking the aisles (instanced)
const CG = crowdGeos(); const LOOK = [];
{ const lr = rng(12011); for (const [x, z, f] of [[-15.6, -8.6, faceTo(-1, 0)], [-15.6, -6.1, faceTo(-1, 0)], [-15.6, 0.2, faceTo(-1, 0)], [-15.6, 6.4, faceTo(-1, 0)], [15.6, -9.0, faceTo(1, 0)], [15.6, -2.6, faceTo(1, 0)], [15.6, 1.2, faceTo(1, 0)], [15.6, 8.8, faceTo(1, 0)], [5.0, -12.0, faceTo(0, -1)], [8.75, -12.0, faceTo(0, -1)], [12.5, -12.0, faceTo(0, -1)], [-13.6, -9.5, faceTo(0, -1)], [-10.4, -9.4, faceTo(0, -1)], [-8.8, -9.5, faceTo(-0.2, -1)]]) LOOK.push({ x, z, f, top: TOPS[LOOK.length % TOPS.length], skin: SKIN[Math.floor(lr() * 5)], hair: HAIRS[Math.floor(lr() * 6)], ph: lr() * 6 }); }
const WALK = [{ x0: -12, x1: 12, z: 0.4 - 2.6, t0: -7.0, sp: 1.15, top: 0xC8423A }, { x0: 11, x1: -11, z: -1.2 + 9.4 - 8.2, t0: -3.0, sp: 1.0, top: 0x2FA39A }, { x0: -11, x1: 11, z: 10.5, t0: 2.0, sp: 1.1, top: 0x3B6FB8 }, { x0: 12, x1: -12, z: -8.6, t0: -5.0, sp: 1.2, top: 0xE8E2D0 }];
const NW = WALK.length;
const lkB = new THREE.InstancedMesh(CG.body, new THREE.MeshLambertMaterial({ vertexColors: true }), LOOK.length + NW), lkH = new THREE.InstancedMesh(CG.head, new THREE.MeshLambertMaterial({ vertexColors: true }), LOOK.length + NW), lkR = new THREE.InstancedMesh(CG.hair, new THREE.MeshLambertMaterial({ vertexColors: true }), LOOK.length + NW);
{ const c = new THREE.Color(); LOOK.forEach((p, i) => { lkB.setColorAt(i, c.set(p.top)); lkH.setColorAt(i, c.set(p.skin)); lkR.setColorAt(i, c.set(p.hair)); }); WALK.forEach((p, k) => { const i = LOOK.length + k; lkB.setColorAt(i, c.set(p.top)); lkH.setColorAt(i, c.set(SKIN[k + 1])); lkR.setColorAt(i, c.set(HAIRS[k])); }); }
for (const m of [lkB, lkH, lkR]) { m.frustumCulled = false; m.castShadow = true; scene.add(m); }
function walkerPos(p, t) { const len = Math.abs(p.x1 - p.x0), u = (t - p.t0) * p.sp, k = ((u % (2 * len)) + 2 * len) % (2 * len), fwd = k < len, x = fwd ? lerp(p.x0, p.x1, k / len) : lerp(p.x1, p.x0, (k - len) / len); return [x, p.z, fwd ? Math.sign(p.x1 - p.x0) : -Math.sign(p.x1 - p.x0)]; }
function updateLookers(t) {
  LOOK.forEach((p, i) => { const bob = 0.015 * Math.sin(t * 1.7 + p.ph); _q4.setFromAxisAngle(_ax, p.f + 0.15 * Math.sin(t * 0.5 + p.ph)); _s4.setScalar(1);
    _p4.set(p.x, 0, p.z); _m4.compose(_p4, _q4, _s4); lkB.setMatrixAt(i, _m4); _p4.set(p.x, 1.43 + bob, p.z); _m4.compose(_p4, _q4, _s4); lkH.setMatrixAt(i, _m4); lkR.setMatrixAt(i, _m4); });
  WALK.forEach((p, k) => { const i = LOOK.length + k, [x, z, dir] = walkerPos(p, t); _q4.setFromAxisAngle(_ax, faceTo(dir, 0)); _s4.setScalar(1);
    const bob = 0.03 * Math.abs(Math.sin(t * 7 + k)); _p4.set(x, bob, z); _m4.compose(_p4, _q4, _s4); lkB.setMatrixAt(i, _m4); _p4.set(x, 1.43 + bob, z); _m4.compose(_p4, _q4, _s4); lkH.setMatrixAt(i, _m4); lkR.setMatrixAt(i, _m4); });
  for (const m of [lkB, lkH, lkR]) m.instanceMatrix.needsUpdate = true;
}
// where the big player is: waiting, then two steps in to his seat
function bigPos(t) { const [wx, wz] = bigP.userData.wait, [sx, sz, f] = bigP.userData.seat, u = eio(seg(t, T.stepIn, T.seated)), a0 = faceTo(sx - wx, sz - wz) + 0.9; let d = f - a0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return [lerp(wx, sx, u), lerp(wz, sz, u), a0 + d * u, u]; }
function youPos(t) { const [sx, sz, f] = youG.userData.seat, [cx, cz] = toW(TB[0], 0, CZL), dx = sx - cx, dz = sz - cz, L = Math.hypot(dx, dz), u = eio(seg(t, T.step, T.step + 1.3)); return [sx + dx / L * 1.3 * u + 0.5 * u, sz + dz / L * 1.3 * u, f + 0.4 * u]; }

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame)
const YS = youG.userData.seat, TC1 = toW(TB[1], 0, CZL + 0.6), SH1 = toW(TB[0], 0.78, CZL + 0.18), BPs = bigP.userData.seat, BPw = bigP.userData.wait;
const BOARD = (d = 12.0, az = 0, el = 6, dn = 1.5) => ({ tg: [SCX, SCY - 0.2, SCZ], d, az, el, dn });
const COMP = (d = 14.0, az = 4, el = 4, dn = 1.2) => ({ tg: [0, 3.45, -0.3], d, az, el, dn });
const SPOTP = spotter.userData.seat, MIDT1 = [(SPOTP[0] + BPs[0]) / 2, (SPOTP[1] + BPs[1]) / 2], AZF = TB[1].ry * 180 / Math.PI;   // AZF: table 1 seen from its players' side
const SHM = toW(TB[0], 0.0, CZL + 0.75);
const CAM = [
  { t: 0, tg: [0.0, 0.5, 0.0], d: 14.0, az: 6, el: 41, dn: 2 },                                           // frame 0: the floor, three tables, you at the front one
  { t: 1.45, tg: [0.0, 0.6, 0.4], d: 13.0, az: 3, el: 41, dn: 2, mv: 1 },                                 // beat 2: every dealer rakes
  { t: T.b2 + 0.1, tg: [0.0, 0.6, 0.5], d: 12.6, az: 2, el: 41, dn: 2 },
  { t: T.mit + 0.35, tg: [MIDT1[0] - 0.2, 0.9, MIDT1[1] + 0.2], d: 8.0, az: AZF - 25, el: 46, dn: 3, mv: 1 },     // table 1 from the front left: the counter, one chip
  { t: T.sitting + 0.15, tg: [(BPw[0] + BPs[0]) / 2, 1.0, (BPw[1] + BPs[1]) / 2], d: 7.2, az: AZF - 15, el: 42, dn: 3, mv: 1 },   // ... and the big player behind his empty seat
  { t: T.hands2 - 0.25, tg: [(BPw[0] + BPs[0]) / 2, 1.0, (BPw[1] + BPs[1]) / 2], d: 7.0, az: AZF - 12, el: 41, dn: 3 },
  { t: T.turn + 0.3, ...COMP(14.4, 6, 5, 1.2), mv: 1 },                                                     // the turn: back to your table as the screen rises behind your dealer
  { t: T.skip - 0.1, ...COMP(13.6, 3, 5, 1.2) },
  { t: T.why + 0.5, tg: [SHM[0], FY + 0.15, SHM[1]], d: 5.6, az: 6, el: 57, dn: 2, mv: 1 },                   // "here's why": down over the shoe and the tray
  { t: T.dealt - 0.1, tg: [SHM[0] - 0.05, FY + 0.15, SHM[1]], d: 5.2, az: -5, el: 59, dn: 2 },
  { t: T.changes + 0.4, ...BOARD(12.2, 2, 6, 1.4), mv: 1 },                                                  // the screen: what is left, the needle
  { t: T.five6 + 0.3, ...BOARD(11.8, -3, 6, 1.4) },
  { t: T.b7 + 0.55, tg: [MIDT1[0], 0.9, MIDT1[1] + 0.2], d: 7.4, az: AZF - 90, el: 50, dn: 3, mv: 1 },   // the counter bets small ... the big player steps in
  { t: T.big + 0.35, tg: [BPs[0] - 0.3, 0.9, BPs[1] - 0.2], d: 5.9, az: AZF - 82, el: 48, dn: 3, mv: 1 },
  { t: T.rehook + 0.15, tg: [BPs[0] - 0.3, 0.9, BPs[1] - 0.2], d: 6.0, az: AZF - 80, el: 48, dn: 3 },
  { t: T.rehook + 1.35, tg: [-0.6, 1.2, -3.0], d: 17.0, az: 12, el: 29, dn: 3, mv: 1 },                     // rehook: back over the floor, the chart on the screen
  { t: T.b9 - 0.05, tg: [-0.5, 1.4, -2.6], d: 16.2, az: 9, el: 28, dn: 3 },
  { t: T.b9 + 0.6, ...BOARD(12.3, -5, 6, 1.4), mv: 1 },                                                      // the days that fit
  { t: T.b10 + 0.2, ...BOARD(12.0, 3, 6, 1.4), mv: 1 },                                                      // sixty against forty-five
  { t: T.b11 + 0.2, ...BOARD(11.7, -2, 6, 1.4), mv: 1 },                                                     // every day: forty-eight
  { t: T.b12 + 0.6, ...COMP(14.2, 8, 5, 1.2), mv: 1 },                                                       // one in five against five in five, you below
  { t: T.b13 - 0.05, ...COMP(13.8, 5, 5, 1.2) },
  { t: T.step + 0.9, tg: [YS[0] + 0.5, 1.0, YS[1] + 0.9], d: 10.5, az: 20, el: 24, dn: 8.5, mv: 1 },           // you step back; the dealer deals on
  { t: DUR + 0.4, tg: [YS[0] + 0.6, 1.0, YS[1] + 0.9], d: 12.8, az: 24, el: 27, dn: 8.5 },
];
for (let i = 1; i < CAM.length; i++) if (!(CAM[i].t > CAM[i - 1].t)) throw new Error('camera keys out of order at ' + i);
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const d = lerp(a.d, b.d, u), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.008 * d, Math.sin(t * 1.3 + 1) * 0.005 * d];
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
  for (const w of TIM.words) { if (w.si !== si) { flush(); si = w.si; } clause.push(w); if (/[.,?!:]$/.test(w.t)) flush(); }
  flush();
  chunks.forEach(c => { c.s = c.ws[0].s - 0.07; c.e = c.ws[c.ws.length - 1].e; });
  chunks[0].s = -1;                                              // the first words are on the cover frame
  chunks.forEach(c => { const j = Math.round(c.s / 8) * 8; if (j > 0 && Math.abs(c.s - j) < 0.03) c.s = j - 0.1; });     // a caption that would change right on a 240-frame segment join moves 3 frames earlier (episode 115)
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
banEl = BAN ? mk('ban', (BAN.sub ? `<div class="s">${BAN.sub}</div>` : '') + `<div class="n">${BAN.lines.map(mark).join('\n')}</div>`) : null;
// ── the word (OPEN text = word, 21 Dec 2026): one giant word at y 215-420 from frame 0; it lifts away when the first sentence ends (T.wordOut).
if (WRD) { const st = document.createElement('style'); st.textContent = `
.wrd{z-index:7;}
.wrd span{display:block;font:800 210px/1 'Figtree',sans-serif;letter-spacing:-6px;white-space:nowrap;}
.wrd .o{position:absolute;left:0;top:0;color:#12131C;-webkit-text-stroke:26px #12131C;text-shadow:0 14px 0 #12131C,0 24px 46px rgba(5,7,20,.6);}
.wrd .f{position:relative;color:#FFFFFF;}
.wrd em{font-style:normal;color:#F7A600;}
`; document.head.appendChild(st);
  wrdEl = mk('wrd', `<span class="o">${WRD.text.replace(/&/g, '&amp;')}</span><span class="f">${WRD.text.replace(/&/g, '&amp;').replace(/([?!]+)$/, '<em>$1</em>')}</span>`); }
const subChip = !BAN && !BRD && !WRD && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', 'your trades');
const youTag = mk('tag am', 'you'), houseTag = mk('tag grey', 'the house'), spotTag = mk('tag', 'MIT · counting'), bigTag = mk('tag am', 'big player · sitting out');
const signalTag = mk('tag', 'count high · signal'), towerTag = mk('tag am', 'BIG');
const shoeTag = mk('tag', 'the shoe'), trayTag = mk('tag grey', 'cards dealt');
const rehookChip = mk('chip am', 'no cards to count?');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '') + (LS.point ? `<div class="p"><div><b>${LS.point[0]}</b><span>${LS.point[1]}</span></div></div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null, lPt = lcard ? lcard.querySelector('.p') : null;
let PT_H = 0;                                                         // the pointer foot's full height, measured once the fonts are in
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (wrdEl) { const w = wrdEl.querySelector('.f').offsetWidth; if (w > 960) wrdEl.querySelectorAll('span').forEach(s => { s.style.fontSize = (210 * 960 / w).toFixed(1) + 'px'; }); }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px';
    if (lPt) { const b = lPt.querySelector('b'), sp = lPt.querySelector('span'); if (b.scrollWidth > 820) b.style.fontSize = (46 * 820 / b.scrollWidth).toFixed(1) + 'px'; if (sp.scrollWidth > 820) sp.style.fontSize = (31 * 820 / sp.scrollWidth).toFixed(1) + 'px'; PT_H = lPt.firstChild.offsetHeight; lPt.style.height = '0px'; } }
}
const foot = document.getElementById('foot');
foot.textContent = 'House edge about 0.5% with basic strategy. A count good enough to bet big: 10-35% of hands (Wikipedia),\nabout 1 in 5 in our six-deck simulation. The setup (60 and 45 wins in 100) is an example. Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };

function updateUI(t) {
  SH = shAt(t); YMIN = SH0 ? 540 + 160 * SH / SH0 : 540;
  updateCaption(t);
  if (wrdEl) { const u = seg(t, T.wordOut, T.wordOut + 0.42); place(wrdEl, W / 2, 318 - 150 * eio(u), 1 - u, 1 - 0.32 * eio(u)); }
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.6 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.7, 0.01, 0.3), 1);
  const yp = youPos(t), bp = bigPos(t);
  putW(youTag, proj(yp[0], 2.2, yp[1]), Math.max(win(t, -1, T.b2 + 0.2, 0.01, 0.2), win(t, T.turn + 0.6, T.why + 0.2, 0.2, 0.15), win(t, T.b12 + 0.8, T.maybe1 - 0.1, 0.25, 0.2), win(t, T.step + 0.8, DUR + 1, 0.3, 0.1)), 1);
  { const [x, z] = toW(TB[0], 0, CZL - 0.5); putW(houseTag, proj(x, 2.3, z), win(t, T.beat2 - 0.05, T.b2 + 0.1, 0.18, 0.2), pop(t, T.beat2 - 0.05)); }
  { const [x, z] = spotter.userData.seat; putW(spotTag, proj(x, 2.25, z), Math.max(win(t, T.mit + 0.1, T.turn - 0.1, 0.2, 0.15), win(t, T.b7 + 0.5, T.signal - 0.05, 0.2, 0.1)), pop(t, T.mit + 0.1)); putW(signalTag, proj(x, 2.45, z), win(t, T.signal, T.rehook, 0.15, 0.2), pop(t, T.signal)); }
  putW(bigTag, proj(bp[0], 2.3, bp[1]), Math.max(win(t, T.sitting + 0.1, T.turn - 0.1, 0.2, 0.15), win(t, T.b7 + 0.6, T.stepIn, 0.2, 0.15)), pop(t, T.sitting + 0.1));
  { const [bx, bz] = toW(TB[1], ...seatAt(SEATS[3], 1.42)); putW(towerTag, proj(bx, FY + 0.75, bz), win(t, T.big + 0.35, T.rehook + 0.1, 0.15, 0.2), pop(t, T.big + 0.35)); }
  { const [x, z] = toW(TB[0], 0.78, CZL + 0.18); putW(shoeTag, proj(x, FY + 0.45, z), win(t, T.why + 0.5, T.changes, 0.2, 0.2), pop(t, T.why + 0.5)); }
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.wordOut + 0.35, T.turn - 0.15, 'Las Vegas · the MIT team · 1980s-90s'], [T.b6 + 0.2, T.b7 - 0.2, 'the count turns'], [T.b9 + 0.2, T.b10 - 0.15, 'your setup · an example']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  put(rehookChip, W / 2, 412, win(t, T.chart, T.b9 - 0.1, 0.18, 0.2), pop(t, T.chart));
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`;
    if (lPt) { const q = eo(seg(t, T.point, T.point + 0.4)); lPt.style.height = (PT_H * q).toFixed(1) + 'px'; lPt.style.marginTop = (30 * q).toFixed(1) + 'px'; lPt.style.marginBottom = (-40 * q).toFixed(1) + 'px'; lPt.firstChild.style.opacity = seg(t, T.point + 0.12, T.point + 0.45).toFixed(3); }
    put(lcard, W / 2, 900, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  warm.intensity = 30 + 160 * night; chGlow.forEach(g => { g.material.opacity = 0.45 + 0.45 * night; });
  updateCards(t); updateBurst(t); updateChips(t); updateLookers(t);
  // the dealers' arms: a rake on beat 2 and on every rake; players sway; the counter's hand goes up on the signal
  for (const tb of TB) { const hd = handAt(tb, t), u = hd ? t - hd.h : 99, rk = win(u, RAKE_U - 0.1, RAKE_U + 0.5, 0.12, 0.2); tb.dealer.userData.arm.rotation.z = 0.15 + 1.1 * rk; tb.dealer.userData.arm.rotation.x = -0.4 * rk; }
  PEOPLE.forEach(p => { p.rotation.y = p.userData.seat[2] + 0.06 * Math.sin(t * 0.8 + p.userData.ph); p.userData.arm.rotation.z = 0.15 + 0.25 * Math.max(0, Math.sin(t * 0.9 + p.userData.ph * 2)) ** 6; });
  { const a = win(t, T.signal, T.big + 0.4, 0.15, 0.3); spotter.userData.arm.rotation.z = 0.15 + 2.5 * a; spotter.userData.arm.rotation.x = 0.0; spotRing.material.opacity = 0.85 * Math.max(win(t, T.mit, T.turn - 0.1, 0.2, 0.2), win(t, T.b7 + 0.4, T.rehook + 0.8, 0.2, 0.3)); const [x, z] = spotter.userData.seat; spotRing.position.set(x, 0.05, z); spotRing.scale.setScalar(1 + 0.06 * Math.sin(t * 5)); }
  { const bp = bigPos(t); bigP.position.set(bp[0], Math.abs(Math.sin(t * 8)) * 0.04 * (bp[3] > 0.02 && bp[3] < 0.98 ? 1 : 0), bp[1]); bigP.rotation.y = bp[2]; const wave = win(t, T.seated, T.big + 0.5, 0.1, 0.2); bigP.userData.arm.rotation.z = (bp[3] < 0.5 ? 0.9 : 0.15) + 0.9 * wave; bigP.userData.glass.visible = bp[3] < 0.6; }
  { const yp = youPos(t); youG.position.set(yp[0], 0, yp[1]); youG.rotation.y = yp[2]; youG.userData.arm.rotation.z = 0.15 + 0.5 * win(t, T.every, T.f48 + 0.6, 0.15, 0.3) * Math.max(0, Math.sin((t - T.every) * 6)); YOU_MAT.emissiveIntensity = 0.12 + 0.4 * night;
    youRing.position.set(yp[0], 0.05, yp[1]); youRing.scale.setScalar(1.15 + 0.08 * Math.sin(t * 5)); }
  // the screen rises at the turn
  { const up = back(seg(t, T.turn - 0.05, T.turn + 0.5)); boardG.visible = t > T.turn - 0.05; boardG.position.y = -(1 - up) * 6.0; if (boardG.visible) drawBoard(t); }
  setCamera(t);
  dome.position.copy(camera.position); stars.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  const S2 = Math.min(60, Math.max(14, camD * 1.1));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 240, camTg.y + sd[1] * 240, camTg.z + sd[2] * 240);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[-HX - 1, -HX + 1.8, HZ0, HZ1, 0, HH, 'west wall and slots'], [HX - 1.8, HX + 1, HZ0, HZ1, 0, HH, 'east wall and slots'], [-HX, HX, HZ0 - 1, HZ0 + 1.8, 0, HH, 'back wall'], [-HX, HX, HZ1 - 0.6, HZ1 + 1, 0, HH, 'front wall'], [-HX, HX, HZ0, HZ1, HH - 0.5, HH + 1, 'roof'],
    [-14.6, -8.4, -13.8, -9.6, 0, 3, 'bar'], [SCX - SCW / 2 - 0.3, SCX + SCW / 2 + 0.3, SCZ - 0.5, SCZ + 0.2, 0, SCY + SCH / 2 + 0.5, 'screen']];
  for (const [x, z] of CHAND) boxes.push([x - 1.3, x + 1.3, z - 1.3, z + 1.3, 8.0, HH, 'chandelier']);
  for (const tb of TB) { const [cx, cz] = toW(tb, 0, CZL + 0.4); boxes.push([cx - 2.0, cx + 2.0, cz - 1.6, cz + 1.6, 0, 1.2, 'table ' + tb.k]); const [dx, dz] = toW(tb, 0, CZL - 0.5); boxes.push([dx - 0.4, dx + 0.4, dz - 0.4, dz + 0.4, 0, 2.0, 'dealer ' + tb.k]); }
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (c.x > x0 - 0.5 && c.x < x1 + 0.5 && c.z > z0 - 0.5 && c.z < z1 + 0.5 && c.y > y0 - 0.5 && c.y < y1 + 0.5) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
{ for (const tb of TB) for (const hd of tb.hands) { const act = [0, 1, 2, 3, 4].filter(s => seatActive(tb, s, hd.h + 0.5)).length, nr = act + 1; for (let j = 0; j < 2 * nr; j++) { const t0 = hd.h + j * 0.2; if (t0 > 0 && t0 < DUR) DEAL.push([r3(t0), tb.k]); } if (hd.h + HIT_U > 0 && hd.h + HIT_U < DUR) DEAL.push([r3(hd.h + HIT_U), tb.k]); if (hd.h + RAKE_U > 0 && hd.h + RAKE_U < DUR) RAKES.push([r3(hd.h + RAKE_U), tb.k]); } }
window.CUES = { T, DUR, open: OPEN, arm: 'N', deals: DEAL.sort((a, b) => a[0] - b[0]), rakes: RAKES.sort((a, b) => a[0] - b[0]), burst: BURST.map(b => r3(b.t0)), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 210px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '800 58px JBM', '800 22px Inter', '700 19px Inter', '900 48px Figtree', '800 17px Inter'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
