// Still in the Pipe — episode 44 (turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: the open-air showers at a resort pool. You turn your shower hotter and hotter; the hot water is still
// climbing the glass coil of pipe, so nothing happens, and then it all arrives at once and burns. The two people at the next showers just
// stand there in the same water. At the turn the pool board on the wall above turns into a price chart: you buy after the rise and sell
// after the drop, late each time, like the water. The light goes golden, then sunset; at the end you let go of the tap and it settles.
import * as THREE from 'three';
import { SKIN, rng, GB, person, palm, umbrella } from './kit.js';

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
const R = rng(20261244);
const OPEN = Object.assign({ words: 'scene', text: 'banner', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
// text: banner → the headline sits at y 205-430 for the whole video; everything else in the top band moves down by SH so nothing sits under it.
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                        // the second event: the hot water is seen climbing the coil
  turn1: wt(1, 'turn'), hot1: wt(1, 'hotter,', 0), hot2: wt(1, 'hotter,', 1), burns: wt(1, 'burns') - 0.1,
  b2: S(2) - 0.05, same: wt(2, 'same') - 0.1, money: wt(2, 'money') - 0.1,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, water4: wt(4, 'water') - 0.1, feel: wt(4, 'feel') - 0.1, left: wt(4, 'left') - 0.1, tap4: wt(4, 'tap') - 0.1, seconds: wt(4, 'seconds') - 0.1,
  b5: S(5) - 0.05, keep: wt(5, 'keep') - 0.1, turning5: wt(5, 'turning') - 0.1, arrives: wt(5, 'arrives') - 0.1, once: wt(5, 'once') - 0.1,
  b6: S(6) - 0.05, chart6: wt(6, 'chart') - 0.1, old: wt(6, 'old') - 0.1, too6: wt(6, 'too') - 0.1,
  b7: S(7) - 0.05, rise: wt(7, 'rise') - 0.1, buy: wt(7, 'buy') - 0.1, drop: wt(7, 'drop') - 0.1, sell: wt(7, 'sell') - 0.1,
  rehook: S(8) - 0.05, fast: wt(8, 'fast') - 0.1, right: wt(8, 'right') - 0.1,
  b9: S(9) - 0.05, late: wt(9, 'late') - 0.1,
  b10: S(10) - 0.05, study: wt(10, 'study') - 0.1, funds10: wt(10, 'funds') - 0.1, ten: wt(10, 'ten') - 0.1,
  b11: S(11) - 0.05, made: wt(11, 'made') - 0.1, n99: wt(11, '9.9%') - 0.1,
  b12: S(12) - 0.05, people: wt(12, 'people') - 0.1, n87: wt(12, '8.7%') - 0.1,
  b13: S(13) - 0.05, gap13: wt(13, 'gap') - 0.1, when: wt(13, 'when') - 0.1, bought: wt(13, 'bought') - 0.1, sold: wt(13, 'sold') - 0.1,
  b14: S(14) - 0.05, wilder: wt(14, 'wilder') - 0.1, bigger: wt(14, 'bigger') - 0.1,
  b15: S(15) - 0.05, same15: wt(15, 'Same', 0) - 0.1, funds15: wt(15, 'funds') - 0.1, only: wt(15, 'Only') - 0.1, hand: wt(15, 'hand') - 0.1, changed: wt(15, 'changed') - 0.1,
  b16: S(16) - 0.05, maybe1: wt(16, 'Maybe', 0) - 0.1, never: wt(16, 'never') - 0.1, hot16: wt(16, 'hot') - 0.1, maybe2: wt(16, 'Maybe', 1) - 0.1, turning16: wt(16, 'turning') - 0.1,
  end: E(16),
};
T.use = T.end + 0.3;
window.T = T;

// ───────────────────────── the water: your mixer's temperature changes in steps when you turn the tap; the head gets it DLY seconds later
const DLY = 1.8;                                                     // seconds of pipe (a drawing: real showers take "a few seconds")
const YT = [[-99, 22], [-0.9, 30], [T.turn1, 38], [T.hot1, 46], [T.hot2, 54],               // hook: turn, hotter, hotter: it arrives at 0.9, 2.1, 2.9 (burns), 3.6 s
  [T.hot2 + DLY + 0.35, 34], [T.hot2 + DLY + 0.95, 24], [T.hot2 + DLY + 1.55, 14],          // too hot: you turn it down, down, down: it freezes about 6.9 s
  [T.once - DLY - 1.85, 24], [T.once - DLY - 1.05, 34], [T.once - DLY - 0.3, 44], [T.once - DLY + 0.3, 54],   // still cold, you keep turning: it all arrives on "at once"
  [T.b6 + 0.0, 30], [T.b6 + 0.6, 20], [T.b6 + 1.2, 12],
  [T.fast - DLY - 1.0, 30], [T.fast - DLY - 0.4, 44], [T.fast - DLY + 0.3, 54],             // the rehook: burnt again while "reacting fast"
  [T.b9 + 0.1, 26], [T.b9 + 0.7, 16],
  [T.b11 - 1.3, 40], [T.b11 - 0.7, 52], [T.b12 - 0.9, 28], [T.b12 - 0.3, 16], [T.b13 - 0.8, 44], [T.b13 - 0.2, 54], [T.b14 - 0.4, 28], [T.b14 + 0.2, 16],
  [T.b15 - 0.4, 40], [T.hand - DLY - 0.1, 52],                                               // "only the hand on the tap changed": burnt once more
  [T.never - DLY - 0.1, 38]];                                                                // the last line: you stop turning, and it settles
const tin = t => { let v = YT[0][1]; for (const [tt, val] of YT) { if (t >= tt) v = val; else break; } return v; };
const thead = t => tin(t - DLY);
const JUMPS = YT.filter(([tt, v]) => v >= 50).map(([tt]) => tt + DLY);                    // too hot: you jump back
const COLDS = YT.filter(([tt, v]) => v <= 16).map(([tt]) => tt + DLY);                    // too cold: you shiver
const TC = [[10, 0x2F6FD8], [20, 0x4FA6F0], [30, 0x9AD8F7], [38, 0xFFE0B0], [46, 0xFF9A3C], [56, 0xE8402A]];
const _ca = new THREE.Color(), _cb = new THREE.Color();
function tcol(Tv, out) {
  if (Tv <= TC[0][0]) return out.setHex(TC[0][1]);
  for (let i = 0; i < TC.length - 1; i++) if (Tv <= TC[i + 1][0]) { const u = (Tv - TC[i][0]) / (TC[i + 1][0] - TC[i][0]); _ca.setHex(TC[i][1]); _cb.setHex(TC[i + 1][1]); return out.copy(_ca).lerp(_cb, u); }
  return out.setHex(TC[TC.length - 1][1]);
}

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 120, 700);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.3, 2600);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 800; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 25, 54, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.4, 0xE8D2B0, 0xC08A55, 1.75, 0, 0.1, 35, 26, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 3.0, 0xC8A0B8, 0x9A6A50, 1.5, 0.08, 0.45, 45, 11, 0xFFB060, 50),
};
// one afternoon at the pool: bright for the shower and the chart, golden for the study, sunset for the last line
const SKY = [[0, 'DAY'], [T.b10, 'DAY'], [T.b12 + 1.0, 'GOLDEN'], [T.b15, 'GOLDEN'], [T.maybe1 + 1.0, 'SUNSET'], [DUR + 1, 'SUNSET']];
const sky = {};
function skyAt(t) {
  let i = 0; while (i < SKY.length - 2 && t >= SKY[i + 1][0]) i++;
  const a = PRE[SKY[i][1]], b = PRE[SKY[i + 1][1]], u = sm(SKY[i][0], SKY[i + 1][0], t);
  for (const k in a) sky[k] = Array.isArray(a[k]) ? [lerp(a[k][0], b[k][0], u), lerp(a[k][1], b[k][1], u), lerp(a[k][2], b[k][2], u)] : lerp(a[k], b[k], u);
  return sky;
}
const domeG = new THREE.SphereGeometry(2000, 24, 14); domeG.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(domeG.attributes.position.count * 3), 3));
const dome = new THREE.Mesh(domeG, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false })); dome.renderOrder = -10; scene.add(dome);
function paintSky(s) {
  const p = domeG.attributes.position, c = domeG.attributes.color;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 2000; let r, g, b;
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

// ───────────────────────── the pool deck: the pool house along the back (facade at z = FAC), the showers in front of it, the pool towards the camera
const FAC = -4.9, ZP = -3.4;                                        // facade, shower posts
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x9DB27C })); floor.position.y = -1.56; floor.receiveShadow = true; scene.add(floor);
const world = new GB(), SOLIDS = [];
// the pool: a basin from z = 0 to 12.5, water a little below the deck; the deck goes round it
const PX0 = -10.5, PX1 = 10.5, PZ0 = 0.0, PZ1 = 12.5, WY = -0.22;
{ const DC = 0xEADFC8, zb = PZ0 - 0.5, zf = PZ1 + 0.5;
  world.box(120, 1.62, zb + 40, DC, 0, -0.75, (zb - 40) / 2);                                         // the deck behind the pool (the showers stand on it), thick, so the pool is a hole in it
  world.box(120, 1.62, 60 - zf, DC, 0, -0.75, (zf + 60) / 2);                                          // in front of it
  world.box(60 + PX0 - 0.5, 1.62, zf - zb, DC, (-60 + PX0 - 0.5) / 2, -0.75, (zb + zf) / 2);           // left and right of it
  world.box(60 - PX1 - 0.5, 1.62, zf - zb, DC, (60 + PX1 + 0.5) / 2, -0.75, (zb + zf) / 2);
  for (let x = -19.5; x <= 19.5; x += 1.5) world.box(0.04, 0.005, zb + 11, 0xD9CCB2, x, 0.065, (zb - 11) / 2);   // deck joints, behind the pool
  for (let z = -10.5; z < zb; z += 1.5) world.box(40, 0.005, 0.04, 0xD9CCB2, 0, 0.066, z);
  const TL = 0x3FA9D0; world.box(PX1 - PX0, 1.4, 0.1, TL, 0, -0.7, PZ0); world.box(PX1 - PX0, 1.4, 0.1, TL, 0, -0.7, PZ1); world.box(0.1, 1.4, PZ1 - PZ0, TL, PX0, -0.7, (PZ0 + PZ1) / 2); world.box(0.1, 1.4, PZ1 - PZ0, TL, PX1, -0.7, (PZ0 + PZ1) / 2);
  world.box(PX1 - PX0, 0.1, PZ1 - PZ0, 0x2F8FBF, 0, -1.4, (PZ0 + PZ1) / 2); }
world.box(PX1 - PX0 + 1.0, 0.09, 0.5, 0xFBF8F0, 0, 0.07, PZ0 - 0.25); world.box(PX1 - PX0 + 1.0, 0.09, 0.5, 0xFBF8F0, 0, 0.07, PZ1 + 0.25);   // coping
world.box(0.5, 0.09, PZ1 - PZ0 + 1.0, 0xFBF8F0, PX0 - 0.25, 0.07, (PZ0 + PZ1) / 2); world.box(0.5, 0.09, PZ1 - PZ0 + 1.0, 0xFBF8F0, PX1 + 0.25, 0.07, (PZ0 + PZ1) / 2);
for (let x = PX0 + 0.6; x < PX1; x += 1.4) world.box(0.5, 0.012, 0.18, 0x2C6E9E, x, 0.12, PZ0 - 0.25);   // depth tiles on the coping
const poolM = new THREE.MeshLambertMaterial({ color: 0x4FC2E4, emissive: 0x1E7FA8, emissiveIntensity: 0.25 });
const water = new THREE.Mesh(new THREE.PlaneGeometry(PX1 - PX0, PZ1 - PZ0).rotateX(-Math.PI / 2), poolM); water.position.set(0, WY, (PZ0 + PZ1) / 2); water.receiveShadow = true; scene.add(water);
// lane rope and a ladder
for (let x = PX0 + 0.3; x < PX1; x += 0.6) world.ball(0.09, 0, (Math.round((x - PX0) / 0.6)) % 2 ? 0xF2F2F2 : 0xD8402E, x, WY + 0.04, 6.8);
for (const dx of [-0.35, 0.35]) { world.cyl(0.04, 0.04, 1.1, 6, 0xC9CED6, 7.6 + dx, 0.45, PZ0 - 0.05); world.cyl(0.04, 0.04, 0.6, 6, 0xC9CED6, 7.6 + dx, 0.95, PZ0 - 0.32, Math.PI / 2, 0, 0); }
// the pool house: a tall middle (it carries the board) and two low wings with doors
world.box(8.8, 9.6, 6.0, 0xF3ECDF, 0, 4.8, FAC - 3.0); world.box(9.2, 0.4, 6.4, 0x2FA39A, 0, 9.8, FAC - 3.0);
SOLIDS.push([-4.4, 4.4, FAC - 6.0, FAC, 10.0]);
for (const s of [-1, 1]) {
  const cx = s * 10.4;
  world.box(12.0, 3.8, 6.0, 0xF6F1E6, cx, 1.9, FAC - 3.0); world.box(12.4, 0.35, 6.4, 0x2FA39A, cx, 3.95, FAC - 3.0);
  world.box(11.6, 0.5, 1.4, 0x2FA39A, cx, 3.2, FAC + 0.6, 0.25, 0, 0);                              // awning
  for (const dx of [-3.6, 0, 3.6]) { world.box(1.3, 2.3, 0.08, s * dx === 0 ? 0x2F6FB8 : 0x5E8FB0, cx + dx, 1.2, FAC + 0.05); world.box(1.5, 0.12, 0.12, 0xE0D6C2, cx + dx, 2.4, FAC + 0.08); }
  SOLIDS.push([cx - 6.0, cx + 6.0, FAC - 6.0, FAC, 4.2]);
}
// palms and planters
const PALMS = [[-13.8, -3.4, 6.5], [13.8, -3.4, 7.0], [-12.8, 15.5, 6.2], [12.6, 15.8, 6.8], [-17.5, 6.0, 7.2], [17.5, 5.0, 6.0]];
{ const rr = rng(4471); for (const [x, z, h] of PALMS) { const p = palm(h, rr); p.position.set(x, 0.05, z); scene.add(p); world.cyl(0.9, 0.8, 0.6, 8, 0xD9CCB2, x, 0.3, z); } }
// loungers and umbrellas on the left of the deck; a towel rack on the right
const LOUNGE = [[-12.6, -1.2], [-12.6, 1.6], [12.8, 0.0]];
for (const [x, z] of LOUNGE) { world.box(1.9, 0.12, 0.75, 0xFBF8F0, x, 0.42, z); world.box(0.7, 0.12, 0.75, 0xFBF8F0, x - 1.05, 0.7, z, 0, 0, -0.6); for (const dx of [-0.8, 0.8]) world.box(0.08, 0.38, 0.7, 0x9AA2AE, x + dx, 0.2, z); world.box(1.7, 0.03, 0.62, 0x2FA39A, x + 0.05, 0.5, z); }
{ const u1 = umbrella(1.5, 0x2FA39A, 0xFBF8F0); u1.position.set(-12.0, 0.05, 0.2); scene.add(u1); const u2 = umbrella(1.5, 0xF7A600, 0xFBF8F0); u2.position.set(13.4, 0.05, 1.8); scene.add(u2); }
// the lifeguard chair at the far side
world.box(0.1, 2.4, 0.1, 0xFBF8F0, 9.2, 1.2, 14.0); world.box(0.1, 2.4, 0.1, 0xFBF8F0, 10.2, 1.2, 14.0); world.box(0.1, 2.4, 0.1, 0xFBF8F0, 9.2, 1.2, 14.9); world.box(0.1, 2.4, 0.1, 0xFBF8F0, 10.2, 1.2, 14.9);
world.box(1.3, 0.12, 1.1, 0xD8402E, 9.7, 2.4, 14.45); world.box(1.3, 0.9, 0.1, 0xD8402E, 9.7, 2.9, 14.95);
scene.add(world.mesh());

// ───────────────────────── the showers: three posts, each with a glass coil of pipe between the tap and the head
const POSTS = [-2.6, 0, 2.6];                                       // you are at the middle one
const HEADOFF = [0.7, -0.06, 0.62];                                 // the head, from the top of the post
const YOUI = 1;
const HY = 3.0;
function coilCurve(x) {
  const pts = [new THREE.Vector3(x + 0.02, 1.12, ZP + 0.16), new THREE.Vector3(x + 0.18, 1.2, ZP + 0.12)];
  const turns = 5, y0 = 1.28, y1 = 2.72, n = turns * 18;
  for (let i = 0; i <= n; i++) { const u = i / n, a = -Math.PI / 2 + u * turns * 2 * Math.PI; pts.push(new THREE.Vector3(x + 0.3 * Math.cos(a), lerp(y0, y1, u), ZP + 0.3 * Math.sin(a))); }
  pts.push(new THREE.Vector3(x, 2.92, ZP), new THREE.Vector3(x + 0.05, HY + 0.02, ZP + 0.1), new THREE.Vector3(x + HEADOFF[0] * 0.5, HY + 0.03, ZP + HEADOFF[2] * 0.5), new THREE.Vector3(x + HEADOFF[0], HY + HEADOFF[1] + 0.04, ZP + HEADOFF[2]));
  return new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.2);
}
const glassM = new THREE.MeshLambertMaterial({ color: 0xDFF4FF, transparent: true, opacity: 0.28, depthWrite: false });
const warmTubeM = new THREE.MeshBasicMaterial({ color: 0xFFD7A4, transparent: true, opacity: 0.82, toneMapped: false });
const showers = POSTS.map((x, i) => {
  const b = new GB();
  b.cyl(0.065, 0.075, HY, 8, 0xB8BEC8, x, HY / 2, ZP); b.box(0.6, 0.06, 0.6, 0x9AA2AE, x, 0.06, ZP); b.cyl(0.6, 0.6, 0.02, 16, 0xC9CED6, x + HEADOFF[0], 0.075, ZP + HEADOFF[2]);   // post, base, drain plate
  b.cyl(0.16, 0.12, 0.08, 12, 0xC9CED6, x + HEADOFF[0], HY + HEADOFF[1] - 0.04, ZP + HEADOFF[2]); b.cyl(0.12, 0.12, 0.012, 12, 0x6A707C, x + HEADOFF[0], HY + HEADOFF[1] - 0.085, ZP + HEADOFF[2]);   // the head
  b.box(0.2, 0.3, 0.06, 0x12141C, x, 1.62, ZP + 0.08);                                               // the little display on the post
  b.cyl(0.13, 0.13, 0.05, 14, 0xE8E2D6, x, 1.12, ZP + 0.08, Math.PI / 2, 0, 0);                       // the tap's dial
  const m = b.mesh(); scene.add(m);
  const curve = coilCurve(x);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 360, 0.082, 8, false), i === YOUI ? glassM : warmTubeM); scene.add(tube);
  const knob = new THREE.Group(); const kb = new GB(); kb.box(0.05, 0.22, 0.05, 0x2A2E36, 0, 0.06, 0); kb.ball(0.035, 0, 0xD8402E, 0, 0.17, 0.0); kb.cyl(0.05, 0.05, 0.06, 8, 0x2A2E36, 0, 0, 0); knob.add(kb.mesh()); knob.position.set(x, 1.12, ZP + 0.12); knob.rotation.x = Math.PI / 2; scene.add(knob);
  const hd = new THREE.Vector3(x + HEADOFF[0], HY + HEADOFF[1] - 0.09, ZP + HEADOFF[2]);
  SOLIDS.push([x - 0.35, x + 0.35, ZP - 0.35, ZP + 0.35, HY + 0.2]);
  return { x, curve, knob, hd, tube };
});
// the water inside your coil: small glowing beads along the pipe, coloured by when they left the tap
const NB = 170, beadG = new THREE.SphereGeometry(0.072, 8, 6);
const beads = new THREE.InstancedMesh(beadG, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), NB); beads.frustumCulled = false; scene.add(beads);
const BEADP = []; { const cv = showers[YOUI].curve; for (let i = 0; i < NB; i++) BEADP.push(cv.getPointAt(i / (NB - 1))); }
// the spray from each head: short streaks falling, coloured by the water that is arriving
const NSP = 130, sprayG = new THREE.BoxGeometry(0.03, 0.16, 0.03);
const SPR = POSTS.map((_, i) => { const m = new THREE.InstancedMesh(sprayG, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true, opacity: 0.85 }), NSP); m.frustumCulled = false; scene.add(m); return m; });
const SPRD = []; { const rr = rng(808); for (let k = 0; k < NSP; k++) { const a = rr() * Math.PI * 2, r = Math.sqrt(rr()); SPRD.push([Math.cos(a) * r, Math.sin(a) * r, rr(), 0.8 + rr() * 0.4]); } }
// steam over your shower when it is too hot, and a few cold sparkles when it is too cold
const NST = 46, steam = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.3, 1), new THREE.MeshLambertMaterial({ color: 0xFFFFFF, emissive: 0xFFF2E8, emissiveIntensity: 0.35, transparent: true, opacity: 0.62, depthWrite: false }), NST); steam.frustumCulled = false; scene.add(steam);
const STD = []; { const rr = rng(909); for (let k = 0; k < NST; k++) STD.push([rr() * 2 - 1, rr() * 2 - 1, rr(), 0.7 + rr() * 0.6]); }
const NIC = 26, ice = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.06, 0), new THREE.MeshBasicMaterial({ color: 0xDDF4FF, toneMapped: false }), NIC); ice.frustumCulled = false; scene.add(ice);
const ICD = []; { const rr = rng(919); for (let k = 0; k < NIC; k++) ICD.push([rr() * 2 - 1, rr(), rr() * 2 - 1, rr() * 6.28]); }
// glints on the pool
const NGL = 40, glints = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.01, 0.06), new THREE.MeshBasicMaterial({ color: 0xE8FAFF, toneMapped: false, transparent: true, opacity: 0.75 }), NGL); glints.frustumCulled = false; scene.add(glints);
const GLD = []; { const rr = rng(77); for (let k = 0; k < NGL; k++) GLD.push([lerp(PX0 + 0.5, PX1 - 0.5, rr()), lerp(PZ0 + 0.5, PZ1 - 0.5, rr()), rr() * 6.28, 0.4 + rr() * 0.8]); }

// ───────────────────────── the board on the pool house: the pool's temperatures until the turn, then a price chart
const BX = 0, BY = 6.55, BZ = FAC + 0.08, BW = 6.6, BH = 3.7;
{ const b = new GB(); b.box(BW + 0.4, BH + 0.4, 0.25, 0x2A2E36, BX, BY, BZ - 0.12); scene.add(b.mesh()); }
const bcv = document.createElement('canvas'); bcv.width = 1056; bcv.height = 592; const bx = bcv.getContext('2d');
const btex = new THREE.CanvasTexture(bcv); btex.colorSpace = THREE.SRGBColorSpace; btex.anisotropy = 8;
const boardP = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), new THREE.MeshBasicMaterial({ map: btex, toneMapped: false })); boardP.position.set(BX, BY, BZ + 0.02); scene.add(boardP);
// the price: a drawing (up, then down, then up again); you buy just after the top and sell just after the bottom
const NPR = 121, PR = [];
{ const r = rng(4404); let n = 0; for (let i = 0; i < NPR; i++) { const x = i / (NPR - 1); n = n * 0.55 + (r() - 0.5) * 0.07; PR.push(0.5 + 0.34 * Math.sin(2 * Math.PI * (x - 0.25) / 0.6) + n); } }
const XR0 = 0.1, XTOP = 0.4, XBOT = 0.7, XBUY = 0.47, XSELL = 0.77;
const iOf = x => Math.round(x * (NPR - 1));
const CM = { l: 70, r: 70, t: 60, b: 74 };
const cxp = x => CM.l + x * (bcv.width - CM.l - CM.r), cyp = y => bcv.height - CM.b - y * (bcv.height - CM.t - CM.b);
const bw = (x, y) => [BX - BW / 2 + BW * cxp(x) / bcv.width, BY + BH / 2 - BH * cyp(y) / bcv.height, BZ + 0.05];   // a chart point in the world
const prAt = x => PR[iOf(x)];
function strokeSeg(x0, x1, col, w, glow = 0) {
  const i0 = iOf(x0), i1 = iOf(x1); if (i1 <= i0) return;
  bx.save(); bx.strokeStyle = col; bx.lineWidth = w; bx.lineJoin = 'round'; bx.lineCap = 'round'; if (glow) { bx.shadowColor = col; bx.shadowBlur = glow; }
  bx.beginPath(); for (let i = i0; i <= i1; i++) { const X = cxp(i / (NPR - 1)), Y = cyp(PR[i]); if (i === i0) bx.moveTo(X, Y); else bx.lineTo(X, Y); } bx.stroke(); bx.restore();
}
function drawnX(t) {                                                 // how much of the line is drawn: at the turn the whole line draws once
  if (t < T.same) return 0; return eio(seg(t, T.same, T.money + 0.1));
}
function boardDraw(t) {
  const g = bx, Wc = bcv.width, Hc = bcv.height;
  const chart = t >= T.same - 0.2, k = seg(t, T.same - 0.2, T.same + 0.1);
  g.fillStyle = '#0E1426'; g.fillRect(0, 0, Wc, Hc);
  if (!chart || k < 1) {                                             // the pool's board: water and air temperatures
    g.save(); g.globalAlpha = 1 - k; g.fillStyle = '#123A5C'; g.fillRect(0, 0, Wc, Hc);
    g.fillStyle = '#7FD3FF'; g.font = "700 46px Inter"; g.textAlign = 'center'; g.fillText('P O O L', Wc * 0.28, 150); g.fillText('A I R', Wc * 0.72, 150);
    g.fillStyle = '#FFFFFF'; g.font = "800 190px JBM"; g.fillText('28°', Wc * 0.28, 360); g.fillText('32°', Wc * 0.72, 360);
    g.fillStyle = '#4FC2E4'; for (let i = 0; i < 3; i++) { g.beginPath(); for (let x = 0; x <= 360; x += 6) { const X = Wc * 0.28 - 180 + x, Y = 440 + i * 34 + 8 * Math.sin(x / 26 + t * 3 + i); if (x === 0) g.moveTo(X, Y); else g.lineTo(X, Y); } g.lineWidth = 6; g.strokeStyle = '#4FC2E4'; g.stroke(); }
    g.restore();
    if (!chart) { btex.needsUpdate = true; return; }
  }
  g.save(); g.globalAlpha = k;
  g.strokeStyle = 'rgba(255,255,255,0.07)'; g.lineWidth = 2; for (let i = 1; i < 5; i++) { const Y = CM.t + i * (Hc - CM.t - CM.b) / 5; g.beginPath(); g.moveTo(CM.l, Y); g.lineTo(Wc - CM.r, Y); g.stroke(); }
  // the line, drawn once at the turn; later its rise and its drop light up
  const D = drawnX(t);
  strokeSeg(0, D, '#FFFFFF', 7);
  const rU = seg(t, T.rise, T.rise + 0.45) * (1 - seg(t, T.b10 - 0.3, T.b10)), dU = seg(t, T.drop, T.drop + 0.45) * (1 - seg(t, T.b10 - 0.3, T.b10));
  if (rU > 0) { g.globalAlpha = k * rU; strokeSeg(XR0, Math.min(XTOP, XR0 + (XTOP - XR0) * eo(rU)), '#3BE08E', 13, 18); g.globalAlpha = k; }
  if (dU > 0) { g.globalAlpha = k * dU; strokeSeg(XTOP, Math.min(XBOT, XTOP + (XBOT - XTOP) * eo(dU)), '#FF6B5E', 13, 18); g.globalAlpha = k; }
  // "late": the stretch between the turn of the line and your pin
  const lU = seg(t, T.late - 0.05, T.late + 0.35) * (1 - seg(t, T.b10 - 0.3, T.b10));
  if (lU > 0) { g.globalAlpha = k * lU; strokeSeg(XTOP, XBUY, '#F7A600', 17, 24); strokeSeg(XBOT, XSELL, '#F7A600', 17, 24); g.globalAlpha = k; }
  // "old water": everything left of now already happened; a marker at now
  const oU = win(t, T.old - 0.05, T.b7 + 0.4, 0.3, 0.4);
  if (oU > 0) { g.save(); g.globalAlpha = k * oU; const gr = g.createLinearGradient(CM.l, 0, Wc - CM.r, 0); gr.addColorStop(0, 'rgba(127,200,255,0.30)'); gr.addColorStop(1, 'rgba(127,200,255,0.0)'); g.fillStyle = gr; g.fillRect(CM.l, CM.t - 20, Wc - CM.l - CM.r, Hc - CM.t - CM.b + 30);
    g.setLineDash([14, 12]); g.strokeStyle = '#FFE7A8'; g.lineWidth = 5; g.beginPath(); g.moveTo(cxp(1) + 6, CM.t - 30); g.lineTo(cxp(1) + 6, Hc - CM.b + 20); g.stroke(); g.restore(); }
  // your pins: buy just after the top, sell just after the bottom
  const pins = [[XBUY, t >= T.money ? (t < T.why + 0.3 ? 1 : 0) : 0, T.money], [XSELL, t >= T.money + 0.25 ? (t < T.why + 0.3 ? 1 : 0) : 0, T.money + 0.25]];
  const pb = t >= T.buy ? 1 : 0, ps = t >= T.sell ? 1 : 0;
  for (const [x, on0, t0] of pins) {
    const on2 = x === XBUY ? pb : ps, t2 = x === XBUY ? T.buy : T.sell;
    const on = Math.max(on0, on2 * (t < T.b10 ? 1 : 0)); if (!on) continue;
    const tt = on2 && t >= t2 ? t2 : t0, sc = back(seg(t, tt, tt + 0.3));
    const X = cxp(x), Y = cyp(prAt(x));
    g.save(); g.fillStyle = '#F7A600'; g.shadowColor = '#F7A600'; g.shadowBlur = 20; g.beginPath(); g.arc(X, Y, 19 * sc, 0, 6.29); g.fill(); g.restore();
    g.save(); g.strokeStyle = '#F7A600'; g.lineWidth = 4; g.globalAlpha = k * 0.8; g.beginPath(); g.arc(X, Y, 30 * sc * (1 + 0.12 * Math.sin(t * 5)), 0, 6.29); g.stroke(); g.restore();
  }
  g.restore();
  btex.needsUpdate = true;
}

// ───────────────────────── people: you, the two at the next showers, swimmers, sunbathers, the lifeguard, someone walking by
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const SUITS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0x5E6B7A, 0xD94F70];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.14 });
const mkP = (rr, o = {}) => { const bare = rr() < 0.5; const m = person(Object.assign(bare ? { bare: true, robe: SUITS[Math.floor(rr() * SUITS.length)] } : { robe: SUITS[Math.floor(rr() * SUITS.length)] }, { skin: SKIN[Math.floor(rr() * SKIN.length)], short: HAIR[Math.floor(rr() * HAIR.length)], s: 0.93 + rr() * 0.1 }, o)); m.castShadow = true; m.userData.s0 = m.scale.x; scene.add(m); return m; };
const you = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16 }); you.material = YOU_MAT; you.castShadow = true; scene.add(you);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.7, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); scene.add(youRing);
const SPOT = i => [POSTS[i] + HEADOFF[0], ZP + HEADOFF[2] + 0.05];
function youAt(t) {                                                  // [x, y, z, lean, shiver]
  let dz = 0, dy = 0, lean = 0;
  for (const ta of JUMPS) { const u = t - ta; if (u >= 0 && u < 1.6) { dz += 0.95 * (u < 0.3 ? eo(u / 0.3) : 1 - eio(seg(u, 0.75, 1.6))); dy += 0.3 * Math.sin(Math.PI * c01(u / 0.32)); } }
  for (const [tt] of YT) { const u = t - tt; if (u > -0.3 && u < 0.4) lean = Math.max(lean, win(u, -0.3, 0.2, 0.15, 0.2)); }
  const th = thead(t), sh = th <= 18 ? c01((19 - th) / 5) : 0;
  const sp = SPOT(YOUI);
  return [sp[0] - 0.18 * lean + sh * 0.035 * Math.sin(t * 63), dy, sp[1] + dz + sh * 0.02 * Math.sin(t * 51 + 1), lean, sh];
}
const NB2 = [mkP(rng(11), { bare: true, robe: 0x3B6FB8, short: 0x1C1C22, skin: SKIN[1] }), mkP(rng(12), { bare: false, robe: 0x2FA39A, short: undefined, hair: 0x6B4A2E, skin: SKIN[4] })];
const SWIM = [[-2.6, 1.9, 0.35, 0.0], [2.6, 3.0, -0.28, 1.7], [-0.2, 4.4, 0.22, 3.1], [5.4, 2.2, -0.3, 4.2], [-6.0, 3.6, 0.25, 2.2]].map(([x, z, v, ph], i) => ({ m: mkP(rng(30 + i)), x, z, v, ph }));
const SUNB = LOUNGE.map(([x, z], i) => { const m = mkP(rng(50 + i)); m.rotation.z = -Math.PI / 2 + 0.35; m.rotation.y = 0; m.position.set(x - 0.75, 0.62, z); return m; });
const guard = person({ robe: 0xD8402E, skin: SKIN[2], short: 0x2A1E16 }); guard.castShadow = true; guard.position.set(9.7, 2.46, 14.45); guard.rotation.y = -Math.PI / 2; scene.add(guard);
const WALKER = { m: mkP(rng(71), { bare: false, robe: 0xF6EFE2, hair: 0xC98A3C }), z: -0.55, x0: -16, v: 0.75 };

// ───────────────────────── camera path (spherical keys around a target; `dn` puts the subject that many degrees below the middle of the frame)
// The first 10 seconds change picture about every 1.5 s: a quick move (mv 3) on a word.
const CX = POSTS[YOUI], HD = showers[YOUI].hd;
const CAM = [
  { t: 0, tg: [0.35, 1.2, -1.4], d: 24, az: -12, el: 24, dn: -1.0 },                                    // frame 0: the showers, three people under them, the pool in front, you turning the tap
  { t: T.beat2 - 0.05, tg: [0.35, 1.25, -1.6], d: 21.5, az: -14, el: 22, dn: -0.5 },
  { t: T.beat2 + 0.35, tg: [CX + 0.15, 1.85, ZP + 0.3], d: 8.6, az: -36, el: 9, dn: 1.2, mv: 3 },      // beat 2: the hot water climbing your coil
  { t: T.burns - 0.15, tg: [CX + 0.3, 2.05, ZP + 0.4], d: 8.0, az: -28, el: 8, dn: 1.2 },
  { t: T.burns + 0.35, tg: [CX + 0.45, 2.15, ZP + 0.55], d: 8.6, az: -14, el: 10, dn: 1.5, mv: 3 },   // it burns: steam, you jump back
  { t: T.same - 0.1, tg: [CX + 0.45, 2.15, ZP + 0.6], d: 9.2, az: -10, el: 10, dn: 1.5 },
  { t: T.same + 0.55, tg: [BX, BY, BZ], d: 22.5, az: 2, el: 4, dn: -1.6, mv: 3 },                     // the turn: up to the board, a price chart
  { t: T.why - 0.05, tg: [BX, BY, BZ], d: 22.0, az: 4, el: 4, dn: -1.6 },
  { t: T.why + 0.75, tg: [CX + 0.2, 1.9, ZP + 0.25], d: 6.6, az: -34, el: 8, dn: 0.8, mv: 3 },        // "here's why": the coil, tap to head
  { t: T.seconds + 0.2, tg: [CX + 0.2, 1.95, ZP + 0.25], d: 6.2, az: -28, el: 8, dn: 0.8 },
  { t: T.keep + 0.1, tg: [CX + 0.35, 1.9, ZP + 0.4], d: 8.4, az: -20, el: 9, dn: 1.0, mv: 1 },        // you keep turning; the turns stack up in the pipe
  { t: T.once - 0.35, tg: [CX + 0.5, 2.2, ZP + 0.55], d: 7.4, az: -12, el: 8, dn: 1.0 },
  { t: T.once + 0.45, tg: [CX + 0.5, 2.1, ZP + 0.7], d: 9.0, az: -8, el: 10, dn: 1.4, mv: 3 },        // all at once: it burns again
  { t: T.chart6 + 0.6, tg: [BX, BY, BZ], d: 22.5, az: -3, el: 4, dn: -1.6, mv: 3 },                   // "a chart is old water too"
  { t: T.b7 + 0.2, tg: [BX, BY, BZ], d: 22.0, az: -1, el: 4, dn: -1.6 },
  { t: T.rehook - 0.05, tg: [BX + 0.2, BY, BZ], d: 21.0, az: 4, el: 4, dn: -1.6 },
  { t: T.rehook + 0.6, tg: [CX + 0.45, 1.7, ZP + 0.6], d: 10.5, az: 16, el: 10, dn: 2.0, mv: 3 },     // rehook: you, reacting fast, burnt again
  { t: T.b9 - 0.1, tg: [CX + 0.45, 1.75, ZP + 0.6], d: 9.6, az: 10, el: 10, dn: 2.0 },
  { t: T.b9 + 0.55, tg: [BX, BY, BZ], d: 22.0, az: 2, el: 4, dn: -1.6, mv: 3 },                       // "it's reacting late"
  { t: T.b10 + 0.1, tg: [BX, BY, BZ], d: 22.0, az: 0, el: 4, dn: -1.6 },
  { t: T.b10 + 1.4, tg: [0.4, 1.4, -2.2], d: 27, az: 26, el: 24, dn: -3.0, mv: 1 },                   // the study: high over the deck (the panel sits under it)
  { t: T.b13, tg: [0.4, 1.4, -2.2], d: 25, az: 12, el: 23, dn: -3.0 },
  { t: T.b15 - 0.2, tg: [0.4, 1.4, -2.2], d: 24, az: -4, el: 22, dn: -3.0 },
  { t: T.b15 + 0.6, tg: [0.35, 1.45, -2.6], d: 14.5, az: -10, el: 10, dn: 3.0, mv: 1 },               // back at the showers: same water, same funds
  { t: T.hand - 0.1, tg: [CX + 0.3, 1.5, ZP + 0.4], d: 10.5, az: -18, el: 10, dn: 2.5 },
  { t: T.maybe1 + 0.9, tg: [0.35, 1.4, -2.6], d: 21, az: 22, el: 16, dn: 9.0, mv: 1 },               // the last card: wide, sunset, the water settles
  { t: DUR + 0.4, tg: [0.35, 1.4, -2.6], d: 20, az: 28, el: 15, dn: 9.0 },
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const d = lerp(a.d, b.d, u), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.01 * d, Math.sin(t * 1.3 + 1) * 0.007 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 1.2), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, banner, labels)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
const projV = (v, dy = 0) => proj(v[0] ?? v.x, (v[1] ?? v.y) + dy, v[2] ?? v.z);
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }      // screen positions are written as if there were no banner
const YMIN = SH ? 700 : 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);   // a label pinned to a point in the world (never under the banner or the captions)
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));
// a caption change that would land exactly on a render-segment join (every 8 s) happens two frames earlier instead, so the join stays seamless (qa.py)
const sj = x => { const k = Math.round(x / 8); return k > 0 && x > k * 8 - 1 / 30 && x <= k * 8 + 0.02 ? k * 8 - 0.07 : x; };
const chunks = [];
{
  let clause = []; let si = 0;
  const flush = () => { const n = clause.length; if (!n) return; const k = Math.ceil(n / 3); let i = 0; for (let c = 0; c < k; c++) { const size = Math.ceil((n - i) / (k - c)); chunks.push({ ws: clause.slice(i, i + size) }); i += size; } clause = []; };
  for (const w of TIM.words) { if (w.si !== si) { flush(); si = w.si; } clause.push(w); if (/[.,?!:]$/.test(w.t)) flush(); }
  flush();
  chunks.forEach(c => { c.s = sj(c.ws[0].s - 0.07); c.e = c.ws[c.ws.length - 1].e; });
  chunks[0].s = -1;                                              // the first words are on the cover frame
  chunks.forEach((c, i) => { const nx = chunks[i + 1]; c.hide = nx ? Math.min(nx.s, c.e + 0.5) : c.e + 0.8; });
}
const capEl = document.getElementById('cap'); let capIdx = -2; if (SH) capEl.style.top = (300 + SH) + 'px';
function updateCaption(t) {
  let idx = -1; for (let i = 0; i < chunks.length; i++) if (t >= chunks[i].s && t < chunks[i].hide) { idx = i; break; }
  if (idx !== capIdx) { capIdx = idx; capEl.innerHTML = idx < 0 ? '' : chunks[idx].ws.map(w => `<span class="w${w.kw ? ' kw' : ''}">${w.t.replace(/&/g, '&amp;')}</span>`).join(''); }
  if (idx < 0) return;
  const c = chunks[idx], spans = capEl.children, cover = idx === 0 && t < c.ws[0].s - 0.05;
  c.ws.forEach((w, i) => { const nx = c.ws[i + 1]; const st = cover ? 'cur' : t < sj(w.s - 0.05) ? 'fut' : (nx && t >= sj(nx.s - 0.05)) ? 'said' : 'cur'; const cl = 'w' + (w.kw ? ' kw' : '') + (st === 'cur' ? '' : ' ' + st); if (spans[i].className !== cl) spans[i].className = cl; });
}
const mark = l => l.replace(/\*([^*]+)\*/g, '<em>$1</em>');
banEl = BAN ? mk('ban', (BAN.sub ? `<div class="s">${BAN.sub}</div>` : '') + `<div class="n">${BAN.lines.map(mark).join('\n')}</div>`) : null;
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
.tag.disp{font:800 30px/1 'JBM',monospace;letter-spacing:.02em;text-transform:none;background:#12141C;border-color:#12141C;color:#FFE0B0;padding:9px 12px 8px;}
.tag.disp.hot{color:#FF7A55;}
.tag.disp.cold{color:#8FD0FF;}
.tag.disp.ok{color:#3BE08E;}
.tag.disp small{font:700 16px/1 'Inter',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.6);margin-right:8px;vertical-align:4px;}
.tag.red{color:#fff;background:#D8402E;border-color:#D8402E;}
.tag.blue{color:#06203A;background:#8FD0FF;border-color:#8FD0FF;}
.tag.plus{font:800 34px/1 'JBM',monospace;letter-spacing:0;padding:6px 14px 5px;border-radius:12px;}
.fp{width:920px;box-sizing:border-box;padding:28px 40px 30px;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);white-space:normal;}
.fp .t{text-align:center;font:700 23px/1 'Inter',sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#FFD27A;}
.fp .t b{font:800 30px/1 'JBM',monospace;letter-spacing:0;color:#fff;margin:0 3px;vertical-align:-2px;}
.fp .src{text-align:center;margin-top:10px;font:500 20px/1 'Inter',sans-serif;color:rgba(255,255,255,.62);letter-spacing:.03em;}
.fp .pg{position:relative;}
.fp .yr{position:relative;margin:16px auto 0;width:760px;height:34px;}
.fp .yr .yt{position:absolute;left:0;top:13px;width:640px;height:8px;border-radius:4px;background:rgba(255,255,255,.12);}
.fp .yr .yt i{position:absolute;left:0;top:0;bottom:0;width:100%;border-radius:4px;background:#FFC84A;transform-origin:left;}
.fp .yr span{position:absolute;right:0;top:0;font:800 32px/1 'JBM',monospace;color:#FFC84A;}
.fp .r{position:relative;margin-top:24px;height:98px;}
.fp .r .l{font:700 31px/1 'Figtree',sans-serif;color:#fff;}
.fp .r .tr{position:absolute;left:0;top:46px;width:640px;height:44px;border-radius:10px;background:rgba(255,255,255,.08);}
.fp .r .bar{position:absolute;left:0;top:0;height:44px;border-radius:10px;background:#3BE08E;}
.fp .r .bar.p{background:#8FD0FF;}
.fp .r .bar.a{background:#F7A600;}
.fp .r .gap{position:absolute;top:-4px;height:52px;border-radius:0 12px 12px 0;background:repeating-linear-gradient(135deg,#F7A600 0 11px,#B87800 11px 22px);box-shadow:0 0 18px rgba(247,166,0,.7);}
.fp .r .v{position:absolute;right:0;top:38px;font:800 54px/1 'JBM',monospace;color:#fff;}
.fp .r .v small{font:700 20px/1 'Inter',sans-serif;letter-spacing:.06em;color:rgba(255,255,255,.7);margin-left:6px;}
.fp .g{margin-top:22px;text-align:center;font:700 33px/1.25 'Figtree',sans-serif;color:#fff;}
.fp .g b{font:800 40px/1 'JBM',monospace;color:#FFC84A;margin:0 4px;}
`}));
const youTag = mk('tag am', 'you');
const dispEl = POSTS.map(() => mk('tag disp', '22°'));
const hotTag = mk('tag red', 'hot water · on its way'), feelTag = mk('tag am', 'the water you feel'), tapTag = mk('tag grey', 'the tap · right now'), pipeTag = mk('tag grey', 'seconds of pipe');
const stackTag = mk('tag am', 'your turns · still in the pipe'), onceTag = mk('tag red', 'all at once');
const PLUS = YT.map(([tt, v], i) => ({ t: tt, up: i > 0 ? v > YT[i - 1][1] : true, e: mk('tag plus ' + (i > 0 && v < YT[i - 1][1] ? 'blue' : 'am'), i > 0 && v < YT[i - 1][1] ? '−' : '+') }));
const chipA = mk('chip am', 'same thing · with your money');
const buyTag = mk('tag am', 'you buy'), sellTag = mk('tag am', 'you sell');
const nowTag = mk('tag am', 'now'), pastTag = mk('tag grey', 'all of this · already happened');
const riseTag = mk('tag gr', 'a rise'), dropTag = mk('tag red', 'a drop');
const rehookChip = mk('chip am', 'it feels fast');
const sameA = mk('tag gr', 'same water'), sameB = mk('tag gr', 'same water'), handTag = mk('tag am', 'the hand on the tap');
// the study: what US funds made, what the people in them made, and the gap by how wild the fund was
const fp = mk('fp', `<div class="t">US funds · <b>10</b> years to Dec 2025</div><div class="src">Morningstar, Mind the Gap 2026</div>
<div class="yr"><div class="yt"><i></i></div><span>2016</span></div><div class="pg p1"><div class="r ra"><div class="l">the funds</div><div class="tr"><div class="bar" style="width:${(9.9 / 10.6 * 100).toFixed(2)}%"></div></div><div class="v">9.9%<small>a year</small></div></div>
<div class="r rb"><div class="l">the people in them</div><div class="tr"><div class="bar p" style="width:${(8.7 / 10.6 * 100).toFixed(2)}%"></div><div class="gap" style="left:${(8.7 / 10.6 * 100).toFixed(2)}%;width:${(1.2 / 10.6 * 100).toFixed(2)}%"></div></div><div class="v">8.7%<small>a year</small></div></div></div>
<div class="pg p2"><div class="r rc"><div class="l">calmest fifth of funds</div><div class="tr"><div class="bar a" style="width:${(0.4 / 2.3 * 100).toFixed(2)}%"></div></div><div class="v">0.4<small>pts a year</small></div></div>
<div class="r rd"><div class="l">wildest fifth</div><div class="tr"><div class="bar a" style="width:${(2.1 / 2.3 * 100).toFixed(2)}%"></div></div><div class="v">2.1<small>pts a year</small></div></div></div>
<div class="g"></div>`);
const fpT = fp.querySelector('.t'), fpP1 = fp.querySelector('.p1'), fpP2 = fp.querySelector('.p2'), fpG = fp.querySelector('.g'), fpRa = fp.querySelector('.ra'), fpRb = fp.querySelector('.rb'), fpGap = fp.querySelector('.gap'), fpRc = fp.querySelector('.rc'), fpRd = fp.querySelector('.rd');
const fpBars = [...fp.querySelectorAll('.bar')], fpYr = fp.querySelector('.yr'), fpYi = fp.querySelector('.yr i'), fpYs = fp.querySelector('.yr span');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Water takes a few seconds to reach you (Budd, Plus 2021; Morecroft 2007). Coil and chart: drawings.\nUS funds and ETFs, 10 years to Dec 2025: Morningstar, Mind the Gap 2026. Not financial advice.';
const setTxt = (e, s) => { if (e.innerHTML !== s) e.innerHTML = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  const y = youAt(t), sh = showers[YOUI];
  // you, and the three displays (what each person feels right now)
  putW(youTag, proj(y[0], 2.15 + y[1], y[2]), Math.max(win(t, -1, T.beat2 - 0.05, 0.01, 0.15), win(t, T.b15 + 0.6, T.maybe1 - 0.1, 0.25, 0.25)), 1);
  POSTS.forEach((x, i) => {
    const Tv = i === YOUI ? Math.round(thead(t)) : 38, e = dispEl[i];
    setTxt(e, `${Tv}°`); setCls(e, 'abs tag disp ' + (Tv >= 44 ? 'hot' : Tv <= 26 ? 'cold' : 'ok'));
    const near = i === YOUI ? 1 : (t < T.beat2 || (t > T.b15 + 0.3 && t < T.maybe1)) ? 1 : 0;
    const o = near * Math.max(win(t, -1, T.same + 0.2, 0.01, 0.2), win(t, T.why + 0.6, T.chart6 + 0.4, 0.2, 0.2), win(t, T.rehook + 0.5, T.b9 + 0.3, 0.2, 0.2), win(t, T.b15 + 0.5, T.maybe1 + 0.2, 0.25, 0.3));
    putW(e, proj(x, 1.62, ZP + 0.12), o, i === YOUI ? 1 + 0.1 * Math.max(0, Math.sin(t * 9)) * (Tv >= 50 || Tv <= 16 ? 1 : 0) : 0.9, 640);
  });
  // the hook: the hot water on its way, the turns of the tap
  putW(hotTag, projV(BEADP[Math.round(NB * 0.62)], 0.15), win(t, T.beat2, T.burns - 0.1, 0.15, 0.2), pop(t, T.beat2));
  PLUS.forEach((p, i) => { const show = (t < T.same) || (t > T.b4 && t < T.chart6) || (t > T.b15 && t < T.maybe1); const o = show ? win(t, p.t, p.t + 0.55, 0.06, 0.2) : 0; const pp = proj(CX + 0.05, 1.42 + 0.35 * seg(t, p.t, p.t + 0.6), ZP + 0.2); putW(p.e, pp, o, pop(t, p.t, 0.2), 640); });
  // the turn
  put(chipA, W / 2, 1230, win(t, T.money - 0.05, T.why - 0.05, 0.2, 0.2), pop(t, T.money - 0.05));
  // the coil, tap to head
  putW(feelTag, proj(sh.hd.x, sh.hd.y + 0.35, sh.hd.z), win(t, T.feel, T.b5 - 0.1, 0.15, 0.2), pop(t, T.feel));
  putW(tapTag, proj(CX - 0.15, 0.92, ZP + 0.2), win(t, T.tap4, T.b5 - 0.1, 0.15, 0.2), pop(t, T.tap4));
  putW(pipeTag, projV(BEADP[Math.round(NB * 0.45)].clone().add(new THREE.Vector3(-0.55, 0, 0))), win(t, T.seconds, T.b5 - 0.1, 0.15, 0.2), pop(t, T.seconds));
  putW(stackTag, proj(CX + 0.35, 3.35, ZP + 0.2), win(t, T.turning5, T.arrives + 0.2, 0.15, 0.2), pop(t, T.turning5));
  putW(onceTag, proj(sh.hd.x + 0.2, sh.hd.y + 0.55, sh.hd.z), win(t, T.once, T.b6 + 0.1, 0.12, 0.2), pop(t, T.once));
  // the chart
  putW(buyTag, proj(...bw(XBUY, prAt(XBUY) + 0.14)), Math.max(win(t, T.money, T.why + 0.2, 0.12, 0.2), win(t, T.buy, T.rehook + 0.1, 0.12, 0.2), win(t, T.b9 + 0.45, T.b10 - 0.2, 0.15, 0.25)), pop(t, t < T.b6 ? T.money : t < T.late ? T.buy : T.late));
  putW(sellTag, proj(...bw(XSELL, prAt(XSELL) - 0.15)), Math.max(win(t, T.money + 0.25, T.why + 0.2, 0.12, 0.2), win(t, T.sell, T.rehook + 0.1, 0.12, 0.2), win(t, T.b9 + 0.45, T.b10 - 0.2, 0.15, 0.25)), pop(t, t < T.b6 ? T.money + 0.25 : t < T.late + 0.15 ? T.sell : T.late + 0.15));
  putW(nowTag, proj(...bw(1.0, 1.02)), win(t, T.old, T.b7 + 0.3, 0.15, 0.25), pop(t, T.old));
  putW(pastTag, proj(...bw(0.45, -0.05)), win(t, T.old + 0.1, T.b7 + 0.3, 0.15, 0.25), pop(t, T.old + 0.1));
  putW(riseTag, proj(...bw(0.2, prAt(0.27) + 0.13)), win(t, T.rise, T.rehook - 0.1, 0.15, 0.25), pop(t, T.rise));
  putW(dropTag, proj(...bw(0.62, prAt(0.55) + 0.1)), win(t, T.drop, T.rehook - 0.1, 0.15, 0.25), pop(t, T.drop));
  setTxt(buyTag, t >= T.late ? 'you buy · <b>late</b>' : 'you buy'); setTxt(sellTag, t >= T.late + 0.15 ? 'you sell · <b>late</b>' : 'you sell');
  put(rehookChip, W / 2, 412, win(t, T.fast - 0.2, T.b9 + 0.2, 0.18, 0.2), pop(t, T.fast - 0.2));
  // the study
  { const o = win(t, T.study - 0.1, T.b15 - 0.1, 0.25, 0.3), p2 = seg(t, T.wilder - 0.1, T.wilder + 0.25);
    { const u = seg(t, T.study, T.ten + 0.7); fpYi.style.transform = `scaleX(${u.toFixed(3)})`; setTxt(fpYs, String(2016 + Math.min(9, Math.floor(u * 10)))); fpYr.style.opacity = (1 - 0.6 * seg(t, T.made, T.made + 0.4)).toFixed(2); }
    fpRa.style.opacity = (0.45 + 0.55 * seg(t, T.made, T.made + 0.3)).toFixed(2); fpRb.style.opacity = (0.45 + 0.55 * seg(t, T.people, T.people + 0.3)).toFixed(2); fpRa.querySelector('.v').style.opacity = seg(t, T.n99, T.n99 + 0.3).toFixed(2); fpRb.querySelector('.v').style.opacity = seg(t, T.n87, T.n87 + 0.3).toFixed(2);
    fpBars[0].style.transform = `scaleX(${eo(seg(t, T.made, T.n99 + 0.6)).toFixed(3)})`; fpBars[0].style.transformOrigin = 'left';
    fpBars[1].style.transform = `scaleX(${eo(seg(t, T.people, T.n87 + 0.6)).toFixed(3)})`; fpBars[1].style.transformOrigin = 'left';
    fpGap.style.opacity = seg(t, T.n87 + 0.7, T.n87 + 1.0).toFixed(2); fpGap.style.transform = `scaleY(${(1 + 0.12 * win(t, T.gap13, T.sold + 0.4, 0.15, 0.3)).toFixed(3)})`;
    fpP1.style.display = p2 < 0.5 ? 'block' : 'none'; fpP2.style.display = p2 >= 0.5 ? 'block' : 'none';
    fpRc.style.opacity = seg(t, T.wilder - 0.3, T.wilder).toFixed(2); fpRd.style.opacity = (0.45 + 0.55 * seg(t, T.bigger - 0.1, T.bigger + 0.2)).toFixed(2);
    fpBars[2].style.transform = `scaleX(${eo(seg(t, T.wilder, T.wilder + 0.6)).toFixed(3)})`; fpBars[2].style.transformOrigin = 'left';
    fpBars[3].style.transform = `scaleX(${eo(seg(t, T.bigger, T.bigger + 0.6)).toFixed(3)})`; fpBars[3].style.transformOrigin = 'left';
    setTxt(fpT, p2 < 0.5 ? 'US funds · <b>10</b> years to Dec 2025' : 'the gap, by how wild the fund was');
    setTxt(fpG, t < T.gap13 ? 'a gap of <b>1.2</b> points a year · about <b>12%</b> of the gain' : p2 < 0.5 ? 'the gap: <b>when</b> they bought and sold' : 'the wilder the fund, the <b>bigger</b> the gap');
    fpG.style.opacity = (t < T.gap13 ? seg(t, T.n87 + 0.8, T.n87 + 1.1) : 1).toFixed(2);
    put(fp, W / 2, 1235, o, pop(t, T.study - 0.1)); }
  // back at the showers
  putW(sameA, proj(POSTS[0] + HEADOFF[0], 2.35, ZP + HEADOFF[2]), win(t, T.same15, T.maybe1 - 0.1, 0.2, 0.25), pop(t, T.same15));
  putW(sameB, proj(POSTS[2] + HEADOFF[0], 2.35, ZP + HEADOFF[2]), win(t, T.same15 + 0.15, T.maybe1 - 0.1, 0.2, 0.25), pop(t, T.same15 + 0.15));
  putW(handTag, proj(CX - 0.1, 0.8, ZP + 0.25), win(t, T.hand, T.maybe1 - 0.1, 0.15, 0.25), pop(t, T.hand));
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 900, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
const _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _c = new THREE.Color(), _e = new THREE.Euler();
function placePerson(m, x, y, z, t, ph, face = null, vis = 1) {
  m.visible = vis > 0.01; if (!m.visible) return; m.position.set(x, y, z); m.scale.setScalar((m.userData.s0 ?? 1) * Math.max(0.001, vis));
  if (face != null) m.rotation.y = face;
}
function sprayAt(i, t) {
  const m = SPR[i], hd = showers[i].hd, L = 0.62;
  for (let k = 0; k < NSP; k++) {
    const [dx, dz, ph, sp] = SPRD[k]; const age = ((t / L + ph) % 1 + 1) % 1 * L, te = t - age;
    const Tv = i === YOUI ? thead(te) : 38;
    const r = 0.06 + 0.5 * age / L * sp;
    _p.set(hd.x + dx * r, hd.y - (1.6 * age + 4.9 * age * age), hd.z + dz * r);
    if (_p.y < 0.12) _s.setScalar(0); else _s.set(1, 1 + 0.6 * age / L, 1);
    m.setMatrixAt(k, _m4.compose(_p, _q.identity(), _s)); tcol(Tv, _c); if (i !== YOUI) _c.lerp(new THREE.Color(0xE6F6FF), 0.45); m.setColorAt(k, _c);
  }
  m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
}
function renderAt(t) {
  const s = skyAt(t);
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  // the water in your coil: each bead shows the water that left the tap DLY * (its place along the pipe) seconds ago
  for (let i = 0; i < NB; i++) { const u = i / (NB - 1), Tv = tin(t - DLY * u); tcol(Tv, _c); beads.setColorAt(i, _c); const pulse = 1 + 0.25 * Math.max(0, Math.sin(t * 8 - u * 14)) * (Tv >= 44 ? 1 : 0); _s.setScalar(pulse); beads.setMatrixAt(i, _m4.compose(BEADP[i], _q.identity(), _s)); }
  beads.instanceMatrix.needsUpdate = true; if (beads.instanceColor) beads.instanceColor.needsUpdate = true;
  // the taps turn with your hand
  { const kn = showers[YOUI].knob, target = (tin(t) - 22) / 32 * Math.PI * 0.9; kn.rotation.z = -target; }
  POSTS.forEach((_, i) => sprayAt(i, t));
  // steam when the water arriving is too hot: puffs rise from the head and from you
  { const hd = showers[YOUI].hd, y0 = youAt(t); for (let k = 0; k < NST; k++) { const [dx, dz, ph, sp] = STD[k], Pd = 1.1, age = ((t / Pd + ph) % 1 + 1) % 1 * Pd, tb = t - age, Tv = thead(tb), h = c01((Tv - 41) / 8);
      const a = age / Pd; _p.set(lerp(hd.x, y0[0], 0.35) + dx * (0.25 + 0.9 * a) * sp, lerp(1.6, 3.2, a) + 0.5 * (ph - 0.5), lerp(hd.z, y0[2], 0.35) + dz * (0.25 + 0.9 * a) * sp);
      const sc = h * (0.3 + 0.85 * a) * (1 - sm(0.6, 1, a)) * sp; _s.setScalar(Math.max(0.0001, sc)); steam.setMatrixAt(k, _m4.compose(_p, _q.identity(), _s)); }
    steam.instanceMatrix.needsUpdate = true; }
  // cold sparkles when the water arriving is too cold
  { const y0 = youAt(t), cold = c01((20 - thead(t)) / 6); for (let k = 0; k < NIC; k++) { const [dx, dy, dz, ph] = ICD[k]; _p.set(y0[0] + dx * 0.6, 0.5 + dy * 1.7, y0[2] + dz * 0.5); _s.setScalar(Math.max(0.0001, cold * (0.6 + 0.6 * Math.sin(t * 7 + ph)))); _e.set(t * 2 + ph, t * 3, 0); _q.setFromEuler(_e); ice.setMatrixAt(k, _m4.compose(_p, _q, _s)); } ice.instanceMatrix.needsUpdate = true; _q.identity(); }
  // glints on the pool
  for (let k = 0; k < NGL; k++) { const [x, z, ph, sp] = GLD[k]; const v = Math.max(0, Math.sin(t * 2.2 * sp + ph)); _p.set(x + 0.4 * Math.sin(t * 0.5 + ph), WY + 0.01, z); _s.set(v, 1, 1); glints.setMatrixAt(k, _m4.compose(_p, _q.identity(), _s.set(Math.max(0.0001, v), 1, 1))); }
  glints.instanceMatrix.needsUpdate = true;
  // you
  const y = youAt(t);
  placePerson(you, y[0], 0.04 + y[1], y[2], t, 0.3, -Math.PI / 2 + 0.25 + 0.4 * y[3]);
  you.rotation.z = 0.08 * y[3]; you.rotation.x = -0.05 * y[3];
  youRing.position.set(y[0], 0.08, y[2]); youRing.scale.setScalar(1.0 + 0.06 * Math.sin(t * 5)); youRing.visible = true;
  YOU_MAT.emissiveIntensity = 0.14 + 0.25 * (s.glow || 0);
  // the two at the next showers: same water, they just stand in it
  NB2.forEach((m, i) => { const sp = SPOT(i === 0 ? 0 : 2); placePerson(m, sp[0] + 0.03 * Math.sin(t * 0.8 + i), 0.04, sp[1], t, i, -Math.PI / 2 + (i ? -0.3 : 0.35) + 0.1 * Math.sin(t * 0.6 + i * 2)); });
  // swimmers, the walker
  SWIM.forEach((w, i) => { const x = w.x + 1.3 * Math.sin(t * w.v + w.ph), z = w.z + 0.4 * Math.cos(t * w.v * 0.7 + w.ph); placePerson(w.m, x, WY - 1.26 + 0.06 * Math.sin(t * 3 + i), z, t, i, Math.cos(t * w.v + w.ph) * Math.sign(w.v) > 0 ? 0 : Math.PI); });
  { const x = WALKER.x0 + WALKER.v * t; placePerson(WALKER.m, x, 0.04 + Math.abs(Math.sin(t * 8)) * 0.06, WALKER.z, t, 0, 0, x < 14 ? 1 : 0); }
  boardDraw(t);
  setCamera(t);
  dome.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(150, Math.max(14, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 340, camTg.y + sd[1] * 340, camTg.z + sd[2] * 340);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = SOLIDS.map(([x0, x1, z0, z1, h]) => [x0, x1, z0, z1, 0, h, 'solid']); boxes.push([BX - BW / 2 - 0.5, BX + BW / 2 + 0.5, BZ - 0.6, BZ + 0.6, BY - BH / 2 - 0.5, BY + BH / 2 + 0.5, 'board']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (c.x > x0 - 0.5 && c.x < x1 + 0.5 && c.z > z0 - 0.5 && c.z < z1 + 0.5 && c.y > y0 - 0.5 && c.y < y1 + 0.5) { hit = nm; break; }
    if (!hit && c.x > PX0 && c.x < PX1 && c.z > PZ0 && c.z < PZ1 && c.y < 0.4) hit = 'pool';
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', turns: YT.slice(1).map(([tt, v], i) => [r3(tt), v > YT[i][1] ? 1 : 0]).filter(([tt]) => tt > -0.5 && tt < DUR),
  arrivals: YT.slice(1).map(([tt, v]) => [r3(tt + DLY), v]).filter(([tt]) => tt > 0 && tt < DUR), jumps: JUMPS.map(r3).filter(x => x > 0 && x < DUR), colds: COLDS.map(r3).filter(x => x > 0 && x < DUR), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 190px JBM', '700 46px Inter', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
