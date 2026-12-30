// Chance of Rain (episode 112, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a town square on a bright morning. A big screen on the town-hall front shows the forecast. On frame 0 the
// screen says RAIN, the sky is blue, and everybody crossing the square carries a closed umbrella, you (amber) among them; a family has a picnic
// on the lawn and people sit at the cafe. At 1.5 s everybody opens their umbrella at once, under the sun. At the turn the screen flips to a
// market forecast (BUY) and your money appears in your hand. Then the screen explains: a gauge leans to rain on purpose; a small dark cloud
// soaks the picnic and the family shakes their fists at the forecaster; twenty days of "20%" turn into nineteen dry days and one wet one. The
// screen becomes the analysts': a gauge leans to BUY, the optimist climbs to a better job; a big BUY lands over you (the rehook); the ratings
// wall shows one SELL in twenty. Back in the square: twenty days of umbrella, one day of rain; your coins fly up to the BUY. At the end you
// close your umbrella and look up in golden light.
import * as THREE from 'three';
import { SKIN, rng, GB, person, building, bushTree, lamp, umbrella, GOLD } from './kit.js';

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
const R = rng(20261231 + 112);
const OPEN = Object.assign({ words: 'scene', text: 'captions', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, WRD = OPEN.text === 'word' ? (TIM.word || null) : null;
const SH0 = (BAN || BRD || WRD) ? 160 : 0; let SH = SH0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                   // everybody opens their umbrella at once, under the sun
  umbrella1: wt(1, 'umbrella'), day1: wt(1, 'day'), drop1: wt(1, 'drop'), falls1: wt(1, 'falls'),
  turn: S(2) - 0.05, same2: wt(2, 'same'), money2: wt(2, 'money'),
  why: S(3) - 0.05,
  b4: S(4) - 0.05, lean4: wt(4, 'lean'), rain4: wt(4, 'rain'), purpose4: wt(4, 'purpose'),
  b5: S(5) - 0.05, dry5: wt(5, 'dry'), every5: wt(5, 'Everybody'), soaked5: wt(5, 'soaked'), picnic5: wt(5, 'picnic'),
  b6: S(6) - 0.05, channel6: wt(6, 'channel'), twenty6: wt(6, 'twenty', 0), percent6: wt(6, 'percent'), rained6: wt(6, 'rained'), one6: wt(6, 'one', 1), twenty6b: wt(6, 'twenty', 1),
  b7: S(7) - 0.05, analysts7: wt(7, 'analysts'), lean7: wt(7, 'lean'), same7: wt(7, 'same'),
  b8: S(8) - 0.05, optimists8: wt(8, 'Optimists'), better8: wt(8, 'better'), jobs8: wt(8, 'jobs'),
  rehook: S(9) - 0.05, expert9: wt(9, "expert's"), buy9: wt(9, 'buy'), proof9: wt(9, 'proof'),
  b10: S(10) - 0.05, isnt10: wt(10, "isn't"), sell10: wt(10, 'sell'), one10: wt(10, 'one'), twenty10: wt(10, 'twenty'),
  b11: S(11) - 0.05, twenty11: wt(11, 'Twenty'), umbrella11: wt(11, 'umbrella'), one11: wt(11, 'one'), rain11: wt(11, 'rain'),
  b12: S(12) - 0.05, buy12: wt(12, 'buy'), people12: wt(12, 'people'), sell12: wt(12, 'sell'), one12: wt(12, 'one'), twenty12: wt(12, 'twenty'),
  b13: S(13) - 0.05, maybe1: wt(13, 'Maybe', 0), never13: wt(13, 'never'), umbrella13: wt(13, 'umbrella'), maybe2: wt(13, 'Maybe', 1), blamed13: wt(13, 'blamed'),
  end: E(13),
};
T.use = T.end + 0.3;
if (TIM.lesson && TIM.lesson.point) T.point = T.use + 1.0;          // the pointer card: the amber foot of the last card opens 1 s after the check line (SKILL.md §0)
T.wordOut = E(1) + 0.1;
T.cloudIn = T.every5 - 0.35;                                         // the little rain cloud slides over the picnic
T.rainOn = T.every5 + 0.2; T.rainOff = T.picnic5 + 0.9;
T.flip = T.turn + 0.05;                                             // the screen flips from the weather to the market
T.toss = T.buy12 - 0.05;                                            // your coins fly up to the BUY
T.close = T.umbrella13 - 0.35;                                      // you close your umbrella
const shAt = t => WRD ? SH0 * (1 - eio(seg(t, T.wordOut, T.wordOut + 0.45))) : SH0;
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 80, 420);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.5, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  MORNING: P(0x3B84D2, 0x9CCBEA, 0xE8F1F4, 0xDDEAF0, 0xFFF2D8, 3.4, 0xDCE8F2, 0xB89C78, 1.7, 0, 0.05, 32, 44, 0xFFF6DC, 40),
  DAY: P(0x3F86CE, 0xA8CEE8, 0xEEF2EE, 0xE6EAE4, 0xFFEFD0, 3.4, 0xE2E6EA, 0xB8A07A, 1.7, 0, 0.06, 22, 48, 0xFFF4D8, 40),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.3, 0xE8D2B0, 0xC08A55, 1.6, 0, 0.1, -48, 22, 0xFFE0A0, 44),
};
const SKY = [[0, 'MORNING'], [T.b6, 'MORNING'], [T.b10, 'DAY'], [T.b13 - 0.4, 'DAY'], [T.b13 + 2.2, 'GOLDEN'], [DUR + 1, 'GOLDEN']];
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
// a few fair-weather clouds, high and far (none of them rains)
const fairC = [];
{ const mk = (x, y, z, s) => { const b = new GB(); for (let i = 0; i < 6; i++) b.ball(2.4 + R() * 2.2, 1, 0xFFFFFF, (i - 3) * 2.4 + R(), R() * 1.2, (R() - 0.5) * 2.5, 1, 0.55, 1); const m = new THREE.Mesh(b.geo(), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xFFFFFF, emissiveIntensity: 0.35, fog: false })); m.position.set(x, y, z); m.scale.setScalar(s); scene.add(m); fairC.push({ m, x }); };
  mk(-60, 48, -150, 1.4); mk(40, 56, -170, 1.6); mk(-10, 64, -210, 1.8); mk(90, 44, -120, 1.1); }

// ───────────────────────── the square: x across, z towards the camera; the town hall with its big screen stands at the back (front at z = -12)
const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xCFC6B4 })); ground.receiveShadow = true; scene.add(ground);
const world = new GB();
world.box(40, 0.04, 30, 0xDDD5C5, 0, 0.02, -1);                                                         // the paved square
for (let x = -20; x <= 20; x += 2.5) world.box(0.06, 0.05, 30, 0xC8BFAE, x, 0.025, -1);              // paving joints
for (let z = -16; z <= 14; z += 2.5) world.box(40, 0.05, 0.06, 0xC8BFAE, 0, 0.026, z);
world.box(7.2, 0.08, 8.4, 0x6FAE58, 9.6, 0.045, -1.2); world.box(7.5, 0.1, 0.25, 0xBDB4A2, 9.6, 0.05, 3.05); world.box(0.25, 0.1, 8.6, 0xBDB4A2, 5.9, 0.05, -1.2);   // the lawn and its kerb
for (let i = 0; i < 70; i++) world.cone(0.05, 0.22, 3, i % 2 ? 0x5E9C4A : 0x7DBA62, 6.4 + R() * 6.5, 0.16, -5.0 + R() * 7.6);         // grass tufts
world.cyl(2.2, 2.4, 0.5, 18, 0xBFB6A4, -7.4, 0.25, -7.4); world.cyl(1.9, 1.9, 0.52, 18, 0x7CC4D8, -7.4, 0.27, -7.4); world.cyl(0.25, 0.32, 1.5, 8, 0xBFB6A4, -7.4, 0.9, -7.4); world.cyl(0.6, 0.3, 0.25, 10, 0xBFB6A4, -7.4, 1.7, -7.4);   // a fountain
for (const [x, z] of [[-11, 6], [11.5, 6.5], [-12.5, -3], [12.6, -6.5]]) world.box(2.2, 0.45, 0.6, 0x8A6A4A, x, 0.45, z);              // benches
scene.add(world.mesh());
const hall = building(17, 10.5, 8, { front: 1, color: 0xEAD9BF, roof: 0x8A5A44, rand: R }); hall.position.set(0, 0, -16); scene.add(hall);
{ const b = new GB(); b.box(9.1, 5.7, 0.4, 0x1C2230, 0, 5.9, -11.75); b.box(9.4, 0.3, 0.6, 0x3A4252, 0, 2.95, -11.7); b.box(0.3, 2.9, 0.3, 0x3A4252, -4.2, 1.45, -11.6); b.box(0.3, 2.9, 0.3, 0x3A4252, 4.2, 1.45, -11.6);
  b.box(3.2, 0.6, 0.3, 0xC9A86A, 0, 9.5, -11.8); const m = b.mesh(); scene.add(m); }   // the screen's frame, legs and the clock plate
const BCV = document.createElement('canvas'); BCV.width = 1024; BCV.height = 620; const bx = BCV.getContext('2d');
const BTX = new THREE.CanvasTexture(BCV); BTX.colorSpace = THREE.SRGBColorSpace; BTX.anisotropy = 4;
const screen = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 5.2), new THREE.MeshBasicMaterial({ map: BTX, toneMapped: false })); screen.position.set(0, 5.9, -11.52); scene.add(screen);
const SCR = [0, 5.9, -11.5];
for (const [x, z, w, h, d, c, rf, ry] of [[-15, -15, 10, 10, 8, 0xE6C9A8, 0x7A4A3A, 0], [15.5, -15, 10, 11, 8, 0xD8E0E6, 0x5A6A7A, 0], [-24, -6, 9, 8, 10, 0xF0E2C8, 0x8A5A44, Math.PI / 2], [24.5, -5, 9, 9, 10, 0xE4D2C0, 0x6A4A3A, -Math.PI / 2], [-6, -30, 12, 19, 9, 0xD8D0C4, 0x6A6A72, 0], [10, -32, 12, 22, 9, 0xE2DCD2, 0x5A5A62, 0], [-22, -26, 10, 15, 9, 0xE8D8C2, 0x7A5A4A, 0]]) {
  const m = building(w, h, d, { front: 1, color: c, roof: rf, rand: R, awning: R() < 0.5 ? 0xD8423A : 0x2FA39A }); m.position.set(x, 0, z); m.rotation.y = ry; scene.add(m); }
const trees = [[-6.2, -10.2], [6.4, -10.4], [-9.5, -2.5], [14.4, 1.0], [12.8, -6.2], [-13, 7], [15.5, 8], [-11.5, -9.5]];
for (const [x, z] of trees) { const m = bushTree(4.4 + R() * 1.4, R); m.position.set(x, 0, z); scene.add(m); }
for (const [x, z, r] of [[-4.6, -9.6, 0], [4.6, -9.6, Math.PI], [-8.6, 3.5, 0]]) { const m = lamp(5.2); m.position.set(x, 0, z); m.rotation.y = r; scene.add(m); }
// the cafe: three tables under parasols, two people sitting
const cafe = [[-3.3, -2.6, 0x2FA39A], [-1.5, -3.9, 0xD8423A], [-3.9, -5.1, 0xF2B233]];
{ const b = new GB(); for (const [x, z] of cafe) { b.cyl(0.5, 0.5, 0.05, 12, 0xF4EFE6, x, 0.76, z); b.cyl(0.05, 0.05, 0.75, 6, 0x4A4E58, x, 0.38, z); for (const s of [-1, 1]) b.box(0.42, 0.06, 0.42, 0x3E6B8A, x + s * 0.72, 0.45, z); } scene.add(b.mesh()); }
for (const [x, z, c] of cafe) { const m = umbrella(0.62, c, 0xF6EFE2); m.position.set(x, 0, z); scene.add(m); }
const sitters = [[-4.0, -2.6, 0x7A4FA0, 2, 0], [-0.8, -3.9, 0xF6EFE2, 4, Math.PI]].map(([x, z, c, k, a]) => { const m = person({ robe: c, skin: SKIN[k], short: 0x2A1E16 }); m.position.set(x, 0, z); m.rotation.y = a; m.scale.set(1, 0.78, 1); scene.add(m); return m; });

// ───────────────────────── umbrellas you hold: closed (furled, tip down at your side) and open (over your head)
function umbOpenGeo(c1, c2, r = 0.66) { const b = new GB(); for (let k = 0; k < 8; k++) b.add(new THREE.ConeGeometry(r, 0.3, 2, 1, false, k * Math.PI / 4, Math.PI / 4), k % 2 ? c2 : c1, new THREE.Matrix4()); b.ball(0.04, 0, 0x3A2E24, 0, 0.17, 0); b.cyl(0.016, 0.016, 1.0, 5, 0x3A2E24, 0, -0.45, 0); return b.geo(); }
function umbShutGeo(c1) { const b = new GB(); b.cone(0.075, 0.78, 6, c1, 0, 0.42, 0, Math.PI, 0, 0); b.cyl(0.012, 0.012, 0.16, 4, 0x3A2E24, 0, -0.02, 0); b.cyl(0.016, 0.016, 0.32, 5, 0x3A2E24, 0, 0.92, 0); b.add(new THREE.TorusGeometry(0.06, 0.016, 4, 8, Math.PI), 0x3A2E24, new THREE.Matrix4().makeTranslation(0.06, 1.08, 0)); return b.geo(); }
const UMAT = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
function holder(p, c1, c2, sc = 1) {                                // a person group with an umbrella that opens; facing +x like every kit figure
  const g = new THREE.Group(); g.add(p);
  const op = new THREE.Mesh(umbOpenGeo(c1, c2), UMAT); op.position.set(0.2, 2.12, 0.18); op.castShadow = true; g.add(op);
  const sh = new THREE.Mesh(umbShutGeo(c1), UMAT); sh.position.set(0.05, 0.0, 0.42); sh.castShadow = true; g.add(sh);
  g.scale.setScalar(sc); scene.add(g); return { g, op, sh, p };
}
function setUmb(h, k) {                                             // k: 0 shut ... 1 open (back-eased by the caller)
  const s = Math.max(0.001, k); h.op.visible = k > 0.02; h.sh.visible = k < 0.1;
  h.op.scale.set(lerp(0.12, 1, s), lerp(2.3, 1, Math.min(1, s)), lerp(0.12, 1, s)); h.op.position.y = 2.12 - 0.25 * (1 - Math.min(1, s));
}
// walkers crossing the square (each opens at beat 2, a little apart)
const WK = [[-0.9, 4.2, -1, 0.35, 0x3B6FB8, 1, 0xE0342C, 0xF6EFE2], [-2.6, 3.0, 1, 0.30, 0xE8508A, 3, 0x2FA39A, 0xF6EFE2], [3.2, -1.8, -1, 0.45, 0x4C9A62, 2, 0x3B4A9A, 0xF7D24A], [-1.4, -3.6, 1, 0.40, 0xD9664A, 0, 0x7A4FA0, 0xF6EFE2],
  [2.4, -5.6, -1, 0.5, 0x2F6FB8, 4, 0xF6EFE2, 0xE0342C], [-3.2, -7.6, 1, 0.45, 0xF6EFE2, 1, 0x1C2230, 0x5A6A8A], [5.0, -8.8, -1, 0.40, 0x7A4FA0, 3, 0xE07A2B, 0xF6EFE2],
  [15.5, -1.8, -1, 0.48, 0xB8383B, 2, 0x3FA7E0, 0xF6EFE2], [-12.5, -3.6, 1, 0.42, 0x2FA39A, 4, 0xF7D24A, 0x3B4A9A], [-14.0, -5.6, 1, 0.48, 0xE09A2B, 1, 0xE8508A, 0xF6EFE2], [14.5, -7.6, -1, 0.42, 0x3B4A9A, 3, 0x4CC38A, 0xF6EFE2]];
const walkers = WK.map(([x0, z, dir, sp, c, k, u1, u2], i) => Object.assign(holder(person({ robe: c, skin: SKIN[k], short: 0x2A1E16 }), u1, u2), { x0, z, dir, sp, ph: i * 1.3, t0: T.beat2 - 0.06 + 0.07 * ((i * 5) % 8) }));
// the picnic on the lawn: a blanket, a basket, a family of three sitting; a little rain cloud soaks them
const PIC = [9.2, 0, -0.4];
const blanket = (() => { const b = new GB(); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) b.box(0.4, 0.03, 0.4, (i + j) % 2 ? 0xF6EFE2 : 0xD8423A, -1.0 + i * 0.4, 0.0, -0.6 + j * 0.4); b.box(0.5, 0.32, 0.34, 0xB8864A, 0.6, 0.16, 0.1); b.box(0.52, 0.04, 0.36, 0x8A6236, 0.6, 0.34, 0.1); return b.mesh(); })();
blanket.position.set(PIC[0], 0.1, PIC[2]); scene.add(blanket);
const picWetM = new THREE.MeshBasicMaterial({ color: 0x14202A, transparent: true, opacity: 0, depthWrite: false });
const picWet = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8).rotateX(-Math.PI / 2), picWetM); picWet.position.set(PIC[0] - 0.1, 0.135, PIC[2] - 0.1); scene.add(picWet);
const picnickers = [[-0.75, 0.55, 0x3B6FB8, 1, 1], [0.15, 0.75, 0xE8508A, 3, 0.95], [-0.35, -0.55, 0xF7D24A, 2, 0.62]].map(([dx, dz, c, k, s]) => { const m = person({ robe: c, skin: SKIN[k], short: 0x2A1E16 }); scene.add(m); return { m, dx, dz, s }; });
const A_PCAM = Math.atan2(-0.9, -0.44), A_PSCR = Math.atan2(-(SCR[2] - PIC[2]), SCR[0] - PIC[0]);
const rainCloud = (() => { const b = new GB(); for (let i = 0; i < 7; i++) b.ball(0.7 + hash(i) * 0.5, 1, 0x7C8494, (i - 3) * 0.55, hash(i * 3) * 0.3, (hash(i * 7) - 0.5) * 0.9, 1, 0.7, 1); return new THREE.Mesh(b.geo(), new THREE.MeshLambertMaterial({ vertexColors: true })); })(); scene.add(rainCloud);
const DROP = new THREE.BoxGeometry(0.025, 0.42, 0.025), dropM = new THREE.MeshBasicMaterial({ color: 0xA8D8F2, transparent: true, opacity: 0.85 });
const drops = []; for (let k = 0; k < 70; k++) { const m = new THREE.Mesh(DROP, dropM); m.visible = false; scene.add(m); drops.push({ m, a: hash(k * 1.7) * 6.283, r: Math.sqrt(hash(k * 2.3)) * 1.1, ph: hash(k * 9.1) }); }
// you: amber, an amber umbrella, and from the turn your money in your other hand
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.14 });
const youP = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }); youP.material = YOU_MAT;
const you = holder(youP, 0xF7A600, 0xFFF4D6, 1.0);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); scene.add(youRing);
const COIN = new THREE.CylinderGeometry(0.2, 0.2, 0.07, 16), coins = [];
for (let k = 0; k < 7; k++) { const m = new THREE.Mesh(COIN, GOLD); m.castShadow = true; m.visible = false; scene.add(m); coins.push(m); }
const Y0 = [2.1, 0.7], Y1 = [0.9, 1.8];                            // you walk from Y0 to Y1 in the first 3.8 s, then stand
function youAt(t) {
  const u = eio(seg(t, -0.6, 3.8)), x = lerp(Y0[0], Y1[0], u), z = lerp(Y0[1], Y1[1], u), walking = t < 3.8;
  const aWalk = Math.atan2(-(Y1[1] - Y0[1]), Y1[0] - Y0[0]), aCam = -Math.PI / 2 + 0.35, aBoard = Math.PI / 2 - 0.12;
  const toBoard = Math.max(win(t, T.why + 0.1, T.rehook - 0.1, 0.4, 0.4), win(t, T.b10 + 0.1, T.b11 - 0.1, 0.4, 0.4), win(t, T.toss - 0.3, T.toss + 1.3, 0.3, 0.4));
  let a = walking ? lerp(aWalk, aCam, seg(t, 3.2, 3.9)) : lerp(aCam, aBoard, eio(toBoard));
  const look = sm(T.never13, T.never13 + 0.8, t);                  // at the end you look up at the sky
  return { x, z, a, mv: walking ? 1 : 0, hop: 0, look };
}

// ───────────────────────── camera path (spherical keys around a target; dn = degrees the target sits below the middle of the frame)
const yTg = (dx = 0, dy = 0, dz = 0) => t => { const p = youAt(t); return [p.x + dx, dy, p.z + dz]; };
const SCRT = [0, 5.9, -11.5];
const CAM = [
  { t: 0, tg: [0.9, 1.0, 1.2], d: 18.5, az: 6, el: 2, dn: 8 },                                        // frame 0: eye level in the square, the screen saying RAIN, everybody with an umbrella
  { t: 1.3, tg: [0.9, 1.0, 1.4], d: 17.4, az: 5, el: 2.2, dn: 8.2, mv: 1 },
  { t: T.beat2 + 0.9, tg: [0.9, 1.0, 1.6], d: 15.8, az: 2, el: 2.6, dn: 8.4, mv: 3 },                 // everybody opens their umbrella, under the sun
  { t: T.turn - 0.1, tg: [0.9, 1.0, 1.7], d: 15.0, az: 4, el: 2.6, dn: 8.4 },
  { t: T.money2 + 0.1, tg: yTg(-0.2, 1.0, 0), d: 10.0, az: 6, el: 1.5, dn: 5.5, mv: 3 },              // the turn: your money, the screen flips to BUY behind you
  { t: T.why - 0.05, tg: yTg(-0.2, 1.0, 0), d: 9.6, az: 8, el: 1.5, dn: 5.5 },
  { t: T.why + 0.75, tg: SCRT, d: 28, az: 0, el: 1.5, dn: 0, mv: 3 },                                  // "here's why": up to the screen
  { t: T.purpose4 + 0.4, tg: SCRT, d: 26.5, az: 2, el: 1.5, dn: 0, mv: 1 },
  { t: T.b5 - 0.05, tg: SCRT, d: 26.2, az: 2, el: 1.5, dn: 0 },
  { t: T.b5 + 0.75, tg: [PIC[0] - 0.1, 1.2, PIC[2]], d: 11.5, az: -28, el: 8, dn: 3, mv: 3 },       // the picnic: a dry day
  { t: T.dry5 + 0.2, tg: [PIC[0] - 0.1, 1.25, PIC[2]], d: 11.2, az: -29, el: 8, dn: 3 },
  { t: T.every5 + 0.4, tg: [PIC[0] - 0.2, 1.6, PIC[2]], d: 12.0, az: -25, el: 7, dn: 2, mv: 1 },       // the little cloud: a soaked picnic, everyone up and facing the screen
  { t: T.picnic5 + 0.5, tg: [PIC[0] - 0.3, 1.7, PIC[2] - 0.2], d: 12.6, az: -21, el: 7, dn: 2 },
  { t: T.twenty6 - 0.1, tg: SCRT, d: 27.5, az: -2, el: 2, dn: -3.7, mv: 3 },                          // the screen: 20%, then twenty days (the panel below it)
  { t: T.twenty6b + 0.4, tg: SCRT, d: 26.5, az: 2, el: 2, dn: -3.7, mv: 1 },
  { t: T.lean7 + 0.1, tg: SCRT, d: 26, az: -2, el: 1.5, dn: 0, mv: 3 },                               // the analysts: the gauge leans to BUY
  { t: T.jobs8 + 0.3, tg: [0, 6.1, -11.5], d: 24.5, az: 2, el: 1.5, dn: 0, mv: 1 },                   // the optimist climbs to a better job
  { t: T.buy9 + 0.1, tg: yTg(0, 1.2, 0), d: 9.0, az: 6, el: 1, dn: 4, mv: 3 },                         // rehook: an expert's BUY, over you, the screen's BUY behind
  { t: T.b10 - 0.1, tg: yTg(0, 1.2, 0), d: 8.4, az: 3, el: 1, dn: 4 },
  { t: T.sell10 + 0.1, tg: SCRT, d: 27.5, az: -2, el: 2, dn: -3.7, mv: 3 },                           // the ratings: one sell in twenty (the panel below the screen)
  { t: T.twenty10 + 0.6, tg: SCRT, d: 26.5, az: 2, el: 2, dn: -3.7, mv: 1 },
  { t: T.twenty11 + 0.4, tg: yTg(-0.4, 1.0, 0), d: 16.5, az: -1, el: 3, dn: 3, mv: 3 },               // back in the square: twenty days of umbrella
  { t: T.b12 + 0.1, tg: yTg(-0.4, 1.0, 0), d: 16.0, az: -2, el: 3, dn: 3 },
  { t: T.toss + 0.6, tg: yTg(-0.4, 1.0, 0), d: 15.5, az: 0, el: 3, dn: 3, mv: 1 },                    // your coins fly up to the BUY
  { t: T.b13 - 0.05, tg: yTg(-0.4, 1.0, 0), d: 15.0, az: 2, el: 3, dn: 3 },
  { t: T.b13 + 1.6, tg: yTg(0, 1.2, 0), d: 12, az: 14, el: 10, dn: 9, mv: 1 },                        // the end: you close your umbrella and look up
  { t: DUR + 0.4, tg: yTg(0, 1.2, 0), d: 13, az: 10, el: 10, dn: 9 },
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

// ───────────────────────── the big screen (a canvas, redrawn every frame)
const RATS = 'BBHBBBHBHBBSHBBHBHBH';                                        // 20 tiles: 12 buy, 7 hold, 1 sell (59.6%, 35.7%, 4.7% of 13,599 ratings, rounded to twentieths)
const DAYS = [...Array(20).keys()].map(i => i === 12 ? 'R' : 'D');           // twenty days of "20%": nineteen dry, one wet
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function txt(c, s, x, y, font, col, al = 'center') { c.font = font; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function cloudIcon(c, x, y, s, col) { c.fillStyle = col; for (const [dx, dy, r] of [[-0.5, 0.1, 0.42], [0, -0.18, 0.55], [0.55, 0.05, 0.45], [0.05, 0.25, 0.42]]) { c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, 6.283); c.fill(); } }
function sunIcon(c, x, y, s) { c.fillStyle = '#FFC84A'; c.beginPath(); c.arc(x, y, s * 0.42, 0, 6.283); c.fill(); c.strokeStyle = '#FFC84A'; c.lineWidth = s * 0.09; c.lineCap = 'round'; for (let k = 0; k < 8; k++) { const a = k * 0.785; c.beginPath(); c.moveTo(x + Math.cos(a) * s * 0.58, y + Math.sin(a) * s * 0.58); c.lineTo(x + Math.cos(a) * s * 0.8, y + Math.sin(a) * s * 0.8); c.stroke(); } }
function dropsIcon(c, x, y, s, t, n = 3) { c.fillStyle = '#5FB4FF'; for (let k = 0; k < n; k++) { const dx = (k - (n - 1) / 2) * s * 0.42, dy = ((t * 1.6 + k * 0.37) % 1) * s * 0.5; c.beginPath(); c.ellipse(x + dx, y + dy, s * 0.07, s * 0.13, 0, 0, 6.283); c.fill(); } }
function presenter(c, x, y, s, suit, point, smile = 0) {          // a plain figure on the screen (nobody real): head, body, one arm pointing
  c.fillStyle = suit; rr(c, x - s * 0.34, y - s * 0.1, s * 0.68, s * 0.9, s * 0.22); c.fill();
  c.fillStyle = '#C99466'; c.beginPath(); c.arc(x, y - s * 0.38, s * 0.24, 0, 6.283); c.fill();
  c.fillStyle = '#2A1E16'; c.beginPath(); c.arc(x - s * 0.03, y - s * 0.5, s * 0.22, Math.PI, 6.283); c.fill();
  c.strokeStyle = '#2A1E16'; c.lineWidth = s * 0.04; c.beginPath(); c.arc(x + s * 0.04, y - s * 0.34, s * 0.1, 0.25 * Math.PI * smile, Math.PI - 0.25 * Math.PI * smile * 0); c.stroke();
  c.strokeStyle = suit; c.lineWidth = s * 0.16; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + s * 0.25, y + s * 0.05); c.lineTo(x + s * (0.25 + 0.5 * Math.cos(point)), y + s * (0.05 - 0.5 * Math.sin(point))); c.stroke();
}
function gauge(c, x, y, R, lean, L, Rt, colL, colR, t) {           // lean: -1 (all left) ... +1 (all right)
  c.lineWidth = R * 0.2; c.lineCap = 'butt';
  for (let k = 0; k < 24; k++) { const a0 = Math.PI + k / 24 * Math.PI, a1 = a0 + Math.PI / 24 + 0.004; c.strokeStyle = k < 12 ? colL : colR; c.globalAlpha = 0.35 + 0.65 * Math.abs(k - 11.5) / 11.5; c.beginPath(); c.arc(x, y, R, a0, a1); c.stroke(); }
  c.globalAlpha = 1; const a = -Math.PI / 2 + lean * Math.PI * 0.42;
  c.strokeStyle = '#FFFFFF'; c.lineWidth = R * 0.07; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * R * 0.92, y + Math.sin(a) * R * 0.92); c.stroke();
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(x, y, R * 0.09, 0, 6.283); c.fill();
  txt(c, L, x - R, y + R * 0.32, '800 40px Figtree', colL); txt(c, Rt, x + R, y + R * 0.32, '800 40px Figtree', colR);
}
function stamp(c, s, x, y, col, k, rot = -0.18) { if (k <= 0) return; c.save(); c.translate(x, y); c.rotate(rot); const z = 1 + 0.6 * (1 - Math.min(1, k)); c.scale(z, z); c.globalAlpha = Math.min(1, k * 1.4); c.strokeStyle = col; c.lineWidth = 8; c.font = '900 64px Figtree'; const w = c.measureText(s).width + 48; rr(c, -w / 2, -46, w, 92, 14); c.stroke(); txt(c, s, 0, 2, '900 64px Figtree', col); c.restore(); c.globalAlpha = 1; }
function head(c, s, col = '#9FB4D8') { c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(0, 0, 1024, 92); txt(c, s, 40, 48, '800 38px Inter', col, 'left'); c.fillStyle = '#F7A600'; c.fillRect(0, 90, 1024, 5); }
function board(t) {
  const c = bx; c.globalAlpha = 1; c.fillStyle = '#0E1630'; c.fillRect(0, 0, 1024, 620);
  const ph = t < T.flip ? 'A' : t < T.b4 - 0.1 ? 'B' : t < T.b5 - 0.1 ? 'C' : t < T.b6 - 0.1 ? 'D' : t < T.b7 - 0.1 ? 'E' : t < T.rehook - 0.1 ? 'F' : t < T.b10 - 0.1 ? 'G' : t < T.b11 - 0.1 ? 'H' : t < T.b12 - 0.05 ? 'E2' : t < T.b13 - 0.1 ? 'H2' : 'A2';
  if (ph === 'B' && t < T.flip + 0.4) {                             // the flip to the market forecast: a bright bar wipes across (no full-screen flash)
    const x = 1024 * eio(seg(t, T.flip, T.flip + 0.4)); drawPh('A', t);
    c.save(); c.beginPath(); c.rect(0, 0, x, 620); c.clip(); c.fillStyle = '#0E1630'; c.fillRect(0, 0, 1024, 620); drawPh('B', t); c.restore();
    c.fillStyle = 'rgba(255,255,255,0.85)'; c.fillRect(x - 12, 0, 24, 620);
  } else drawPh(ph, t);
  BTX.needsUpdate = true;
}
function drawPh(ph, t) {
  const c = bx;
  if (ph === 'A' || ph === 'D' || ph === 'A2') {
    head(c, 'TODAY · THE FORECAST');
    presenter(c, 190, 360, 300, '#3B6FB8', 0.35);
    cloudIcon(c, 640, 250, 150, '#8E98AC'); dropsIcon(c, 640, 335, 150, t, 4);
    txt(c, 'RAIN', 650, 470, '900 150px Figtree', '#FFFFFF');
    if (ph === 'D') { const k = seg(t, T.every5 + 0.2, T.every5 + 0.5); if (k > 0) { c.globalAlpha = k; for (const [x, y, r] of [[860, 170, 0.2], [930, 260, -0.15], [880, 360, 0.1]]) { c.save(); c.translate(x, y); c.rotate(r); rr(c, -60, -36, 120, 72, 18); c.fillStyle = '#FF5A4E'; c.fill(); txt(c, '!!', 0, 2, '900 54px Figtree', '#FFFFFF'); c.restore(); } c.globalAlpha = 1; } }
  } else if (ph === 'B') {
    head(c, 'MARKETS · THE FORECAST', '#9FE0B8');
    const k = 1;
    c.save(); c.globalAlpha = k; c.fillStyle = '#3BE08E'; c.beginPath(); c.moveTo(250, 470); c.lineTo(250, 300); c.lineTo(180, 300); c.lineTo(310, 160); c.lineTo(440, 300); c.lineTo(370, 300); c.lineTo(370, 470); c.closePath(); c.fill();
    txt(c, 'BUY', 700, 330, '900 190px Figtree', '#3BE08E'); c.restore();
    c.strokeStyle = 'rgba(59,224,142,0.55)'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i <= 40; i++) { const x = 520 + i * 11, y = 520 - i * 2.2 - 18 * Math.sin(i * 0.7) * (1 - i / 50); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
  } else if (ph === 'C') {
    head(c, 'TODAY · THE FORECAST');
    presenter(c, 150, 380, 250, '#3B6FB8', 0.2);
    const lean = 0.85 * eio(seg(t, T.lean4 - 0.1, T.lean4 + 0.6));
    gauge(c, 620, 420, 230, lean, 'DRY', 'RAIN', '#FFC84A', '#5FB4FF', t);
    sunIcon(c, 390, 200, 80); cloudIcon(c, 850, 200, 62, '#8E98AC');
    stamp(c, 'ON PURPOSE', 640, 545, '#FF5A4E', seg(t, T.purpose4 - 0.05, T.purpose4 + 0.25), -0.08);
  } else if (ph === 'E' || ph === 'E2') {
    head(c, 'SAID: 20% CHANCE OF RAIN');
    const flipAt = i => ph === 'E2' ? -1 : T.rained6 - 0.15 + i * 0.035;
    if (ph === 'E') { const k = 1 - seg(t, T.twenty6 - 0.35, T.twenty6 - 0.05); if (k > 0) { c.globalAlpha = k; cloudIcon(c, 300, 330, 120, '#8E98AC'); dropsIcon(c, 300, 400, 120, t, 3); txt(c, '20%', 640, 350, '900 220px Figtree', '#FFFFFF'); c.globalAlpha = 1; } }
    for (let i = 0; i < 20; i++) {
      const col = i % 10, row = Math.floor(i / 10), x = 72 + col * 92, y = 170 + row * 170, appear = ph === 'E2' ? 1 : seg(t, T.twenty6 - 0.2 + i * 0.03, T.twenty6 + i * 0.03);
      if (appear <= 0) continue; c.globalAlpha = appear;
      const done = t >= flipAt(i); rr(c, x, y, 80, 140, 14); c.fillStyle = done ? (DAYS[i] === 'R' ? '#1E5C9A' : '#2A3550') : '#24304A'; c.fill();
      if (!done) txt(c, '20%', x + 40, y + 70, '800 30px JBM', '#9FB4D8');
      else if (DAYS[i] === 'R') { cloudIcon(c, x + 40, y + 52, 40, '#B8C4D8'); dropsIcon(c, x + 40, y + 82, 50, t, 3); }
      else sunIcon(c, x + 40, y + 70, 52);
      c.globalAlpha = 1;
    }
    const k = ph === 'E2' ? 1 : seg(t, T.one6 - 0.1, T.one6 + 0.25); if (k > 0) { c.globalAlpha = k; txt(c, 'RAINED: 1 DAY IN 20', 512, 560, '900 52px Figtree', '#FFC84A'); c.globalAlpha = 1; }
  } else if (ph === 'F') {
    head(c, 'ANALYSTS · THE RATINGS', '#9FE0B8');
    if (t < T.b8 - 0.05) {
      presenter(c, 150, 380, 250, '#2A3440', 0.2);
      const lean = 0.85 * eio(seg(t, T.lean7 - 0.1, T.lean7 + 0.6));
      gauge(c, 620, 420, 230, lean, 'SELL', 'BUY', '#FF5A4E', '#3BE08E', t);
    } else {
      const u = eio(seg(t, T.optimists8, T.jobs8 + 0.2));
      c.fillStyle = '#24304A'; for (let k = 0; k < 4; k++) { rr(c, 110 + k * 150, 470 - k * 70, 170, 70 + k * 70, 8); c.fill(); }
      c.fillStyle = '#FFC84A'; rr(c, 770, 190, 220, 80, 16); c.fill(); txt(c, 'BETTER JOB', 880, 231, '900 36px Figtree', '#1C1300');
      const px = lerp(195, 645, u), py = lerp(366, 156, u) - Math.abs(Math.sin(u * Math.PI * 3)) * 18;
      presenter(c, px, py, 130, '#2A3440', 1.2, 1);
      c.fillStyle = '#3BE08E'; rr(c, px - 150, py - 30, 96, 50, 10); c.fill(); txt(c, 'BUY', px - 102, py - 4, '900 32px Figtree', '#06281A');
      txt(c, 'OPTIMISTS GET THE BETTER JOBS', 512, 575, '800 34px Inter', '#FFFFFF');
    }
  } else if (ph === 'G') {
    head(c, 'ANALYSTS · THE RATINGS', '#9FE0B8');
    const k = back(seg(t, T.buy9 - 0.1, T.buy9 + 0.25)), p = 1 + 0.03 * Math.sin(t * 9);
    c.save(); c.translate(512, 350); c.scale(k * p, k * p); txt(c, 'BUY', 0, 0, '900 300px Figtree', '#3BE08E'); c.restore();
  } else if (ph === 'H' || ph === 'H2') {
    head(c, 'ANALYSTS · 20 RATINGS', '#9FE0B8');
    for (let i = 0; i < 20; i++) {
      const col = i % 5, row = Math.floor(i / 5), x = 92 + col * 172, y = 120 + row * 104, ap = ph === 'H2' ? 1 : seg(t, T.b10 + i * 0.045, T.b10 + 0.15 + i * 0.045);
      if (ap <= 0) continue; const r = RATS[i], hl = r === 'S' && t >= T.sell10 - 0.05;
      c.globalAlpha = ap; rr(c, x, y, 152, 88, 14); c.fillStyle = r === 'B' ? '#1F7A4C' : r === 'H' ? '#3A4560' : '#D8352E'; c.fill();
      if (hl) { c.strokeStyle = '#FFFFFF'; c.lineWidth = 6 + 3 * Math.sin(t * 10); rr(c, x - 6, y - 6, 164, 100, 18); c.stroke(); }
      txt(c, r === 'B' ? 'BUY' : r === 'H' ? 'HOLD' : 'SELL', x + 76, y + 46, '900 40px Figtree', '#FFFFFF'); c.globalAlpha = 1;
    }
    const k = ph === 'H2' ? 1 : seg(t, T.one10 - 0.1, T.one10 + 0.25); if (k > 0) { c.globalAlpha = k; txt(c, 'SELL: ABOUT 1 IN 20', 512, 575, '900 48px Figtree', '#FF8A80'); c.globalAlpha = 1; }
  }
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
.pile .l{margin-top:14px;font:700 34px/1.2 'Figtree',sans-serif;color:#fff;white-space:nowrap;}
.pile .l b{font:800 40px/1 'JBM',monospace;color:#FFC84A;}
.pile .src{margin-top:14px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.06em;color:rgba(255,255,255,.62);}
.sq{line-height:0;white-space:nowrap;margin-top:18px;}
.sq i{display:inline-block;width:34px;height:34px;border-radius:8px;margin:0 3px;background:rgba(160,180,210,.18);border:2px solid rgba(160,190,230,.35);box-sizing:border-box;vertical-align:middle;}
.sq i.d{background:#FFC84A;border-color:#FFC84A;}
.sq i.r{background:#3F8FE0;border-color:#9FD0FF;box-shadow:0 0 0 4px #fff,0 0 18px rgba(80,160,255,.9);}
.rt{display:grid;grid-template-columns:repeat(10,72px);gap:8px;justify-content:center;margin-top:18px;}
.rt i{display:block;height:44px;border-radius:9px;font:800 17px/44px 'Inter',sans-serif;font-style:normal;letter-spacing:.04em;color:#fff;background:rgba(255,255,255,.06);opacity:.15;}
.rt i.on{opacity:1;}
.rt i.B{background:#1F7A4C;} .rt i.H{background:#3A4560;} .rt i.S{background:#D8352E;}
.rt i.hl{box-shadow:0 0 0 4px #fff,0 0 18px rgba(255,90,78,.95);}
.pr{display:flex;justify-content:center;gap:18px;margin-top:16px;}
.pr > div{width:262px;padding:12px 0 10px;border-radius:18px;background:rgba(255,255,255,.07);border:2px solid rgba(255,255,255,.18);}
.pr .k{font:700 21px/1.1 'Inter',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#FFD27A;}
.pr .v{margin-top:8px;font:800 50px/1 'JBM',monospace;color:#fff;}
.pr .b .v{color:#6BF0A8;} .pr .s{background:rgba(216,53,46,.25);border-color:#FF5A4E;} .pr .s .v{color:#FF8A80;}
.rows{width:960px;box-sizing:border-box;padding:24px 26px 22px;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.rows .rw{display:flex;align-items:center;gap:14px;margin:10px 0;}
.rows .rw span{width:230px;flex:none;text-align:left;font:700 26px/1.15 'Inter',sans-serif;color:#FFD27A;white-space:normal;}
.rows .d{flex:1;font:800 44px/1 'JBM',monospace;color:#fff;text-align:left;white-space:nowrap;}
.rows .d small{font:700 26px/1 'Figtree',sans-serif;color:rgba(255,255,255,.75);margin-left:8px;}
.rows .v{flex:none;margin-left:6px;font:800 23px/1.1 'Inter',sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#fff;white-space:normal;width:170px;text-align:center;padding:10px 6px;border-radius:12px;background:rgba(255,255,255,.1);}
.rows .v.in{background:#3F8FE0;}
.rows .v.out{background:#F7A600;color:#1C1300;}
.tag.rd{color:#fff;background:#E0342C;border-color:#E0342C;}
.tag.wh{color:#12131C;background:#FFFDF5;border-color:#FFFDF5;}
.tag.wh b{color:#12131C;}
.tag.gr b{color:#06281A;}
.tag.xl{font-size:34px;padding:16px 26px 15px;border-radius:16px;}
.tag.xl b{font-size:46px;}
`; document.head.appendChild(st); }
const subChip = !BAN && !BRD && !WRD && TIM.sub ? mk('chip', TIM.sub) : null;
const youTag = mk('tag am', 'you'), dropTag = mk('tag grey lg', 'rain so far · <b>0</b> drops'), allTag = mk('tag wh lg', 'everybody · under the sun');
const moneyTag = mk('tag am lg', 'your money'), tossTag = mk('tag am lg', 'your money · on their buy'), turnChip = mk('chip am', 'your money · the same kind of forecast');
const biasChip = mk('chip', 'forecasters · the wet bias');
const dryTag = mk('tag wh lg', 'dry day · <b>0</b> complaints'), soakTag = mk('tag rd lg', 'soaked picnic · <b>!!!</b>');
const daysEl = mk('pile', '<div class="t">said: 20% chance of rain · 20 days</div><div class="sq">' + DAYS.map(() => '<i></i>').join('') + '</div><div class="l">it rained <b>5.5%</b> of the time · about <b>1</b> in <b>20</b></div><div class="src">The Weather Channel · same-day forecasts 2004–06 · Bickel &amp; Kim 2008</div>');
const daysQ = [...daysEl.querySelectorAll('.sq i')], daysL = daysEl.querySelector('.l'), daysSrc = daysEl.querySelector('.src');
const anaChip = mk('chip am', 'analysts · the same lean');
const jobChip = mk('chip', 'optimists · better jobs · Hong &amp; Kubik 2003');
const buyTag = mk('tag gr xl', 'an expert says <b>BUY</b>');
const ratEl = mk('pile', '<div class="t">13,599 analyst ratings · S&amp;P 500 stocks</div><div class="rt">' + [...RATS].map(r => `<i class="${r}">${r === 'B' ? 'BUY' : r === 'H' ? 'HOLD' : 'SELL'}</i>`).join('') + '</div><div class="pr"><div class="b"><div class="k">buy</div><div class="v">59.6%</div></div><div><div class="k">hold</div><div class="v">35.7%</div></div><div class="s"><div class="k">sell</div><div class="v">4.7%</div></div></div><div class="src">FactSet · 18 Dec 2026 · shown here as 20</div>');
const ratQ = [...ratEl.querySelectorAll('.rt i')], ratP = [...ratEl.querySelectorAll('.pr > div')], ratSrc = ratEl.querySelector('.src');
const rowsEl = mk('rows', '<div class="rw"><span>the forecast</span><div class="d">20<small>days of umbrella</small></div><div class="v in">1 day of rain</div></div><div class="rw"><span>the analysts</span><div class="d">20<small>ratings</small></div><div class="v out">1 sell · you buy</div></div>');
const rowRw = [...rowsEl.querySelectorAll('.rw')], rowV = [...rowsEl.querySelectorAll('.v')], rowD = [...rowsEl.querySelectorAll('.d')];
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '') + (LS.point ? `<div class="p"><div><b>${LS.point[0]}</b><span>${LS.point[1]}</span></div></div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null, lPt = lcard ? lcard.querySelector('.p') : null;
let PT_H = 0;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px';
    if (lPt) { const b = lPt.querySelector('b'), sp = lPt.querySelector('span'); if (b.scrollWidth > 820) b.style.fontSize = (46 * 820 / b.scrollWidth).toFixed(1) + 'px'; if (sp.scrollWidth > 820) sp.style.fontSize = (31 * 820 / sp.scrollWidth).toFixed(1) + 'px'; PT_H = lPt.firstChild.offsetHeight; lPt.style.height = '0px'; } }
  for (const e of [daysEl, ratEl]) for (const q of ['.t', '.l', '.src']) for (const x of e.querySelectorAll(q)) if (x.scrollWidth > 860) x.style.fontSize = (parseFloat(getComputedStyle(x).fontSize) * 860 / x.scrollWidth).toFixed(1) + 'px';
  for (const x of rowD) if (x.scrollWidth > x.clientWidth + 2) x.style.fontSize = (44 * x.clientWidth / x.scrollWidth).toFixed(1) + 'px';
}
const foot = document.getElementById('foot');
foot.textContent = "The Weather Channel's same-day 20% chance of rain: it rained 5.5% of the time (Bickel & Kim 2008, 2004–06).\nAnalyst ratings, S&P 500 stocks: 59.6% Buy, 35.7% Hold, 4.7% Sell (FactSet, 18 Dec 2026). Not advice.";
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

function updateUI(t) {
  SH = shAt(t); YMIN = SH0 ? 540 + 160 * SH / SH0 : 540;
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, T.umbrella1 + 0.9, 0.01, 0.3), 1);
  const y = youAt(t);
  putW(youTag, proj(y.x, 2.62, y.z), Math.max(win(t, -1, T.money2 - 0.25, 0.01, 0.2), win(t, T.twenty11 + 0.3, T.toss - 0.1, 0.2, 0.2), win(t, T.b13 + 0.2, T.maybe1 + 0.2, 0.2, 0.2)), 1);
  put(allTag, W / 2, 548, win(t, T.beat2 + 0.25, T.drop1 - 0.15, 0.15, 0.2), pop(t, T.beat2 + 0.25));
  put(dropTag, W / 2, 548, win(t, T.drop1 - 0.1, T.turn + 0.05, 0.15, 0.2), pop(t, T.drop1 - 0.1));
  putW(moneyTag, proj(y.x + 0.25, 1.75, y.z + 0.25), win(t, T.money2 - 0.1, T.why + 0.2, 0.15, 0.2), pop(t, T.money2 - 0.1));
  { const f = seg(t, T.toss, T.toss + 0.95); putW(tossTag, proj(lerp(y.x, SCR[0], f), lerp(1.6, SCR[1], f) + Math.sin(Math.PI * f) * 3.2 + 0.8, lerp(y.z, SCR[2], f)), win(t, T.toss + 0.05, T.toss + 1.25, 0.12, 0.25), pop(t, T.toss + 0.05)); }
  put(turnChip, W / 2, 472, win(t, T.same2, T.why + 0.1, 0.2, 0.2), pop(t, T.same2));
  put(biasChip, W / 2, 472, win(t, T.lean4 - 0.1, T.b5 + 0.1, 0.2, 0.2), pop(t, T.lean4 - 0.1));
  putW(dryTag, proj(PIC[0] - 0.2, 2.2, PIC[2]), win(t, T.dry5 - 0.15, T.every5 - 0.05, 0.15, 0.15), pop(t, T.dry5 - 0.15));
  putW(soakTag, proj(PIC[0] - 0.3, 2.6, PIC[2]), win(t, T.soaked5 - 0.4, T.b6 - 0.1, 0.15, 0.2), pop(t, T.soaked5 - 0.4));
  // twenty days of "20%"
  { const o = win(t, T.twenty6 - 0.15, T.b7 - 0.15, 0.22, 0.25); daysQ.forEach((e, i) => { const on = t >= T.rained6 - 0.15 + i * 0.035; setCls(e, on ? (DAYS[i] === 'R' ? 'r' : 'd') : ''); });
    daysL.style.opacity = seg(t, T.one6 - 0.1, T.one6 + 0.2).toFixed(2); daysSrc.style.opacity = seg(t, T.channel6, T.channel6 + 0.3).toFixed(2);
    put(daysEl, W / 2, 1300, o, pop(t, T.twenty6 - 0.15)); }
  put(anaChip, W / 2, 472, win(t, T.analysts7 - 0.1, T.b8 - 0.05, 0.2, 0.2), pop(t, T.analysts7 - 0.1));
  put(jobChip, W / 2, 472, win(t, T.optimists8 - 0.05, T.rehook - 0.05, 0.2, 0.2), pop(t, T.optimists8 - 0.05));
  putW(buyTag, proj(y.x, 2.95, y.z), win(t, T.buy9 - 0.08, T.b10 - 0.1, 0.12, 0.2), pop(t, T.buy9 - 0.08) * (1 + 0.08 * win(t, T.buy9, T.buy9 + 0.3, 0.05, 0.2)));
  // the ratings: one sell in twenty
  { const o = win(t, T.b10 - 0.1, T.b11 - 0.15, 0.22, 0.25); ratQ.forEach((e, i) => { const on = t >= T.b10 + i * 0.045, hl = RATS[i] === 'S' && t >= T.sell10 - 0.05; setCls(e, RATS[i] + (on ? ' on' : '') + (hl ? ' hl' : '')); });
    ratP[0].style.opacity = ratP[1].style.opacity = seg(t, T.b10 + 0.8, T.b10 + 1.1).toFixed(2); ratP[2].style.opacity = seg(t, T.sell10 - 0.05, T.sell10 + 0.2).toFixed(2); ratP[2].style.transform = `scale(${(0.85 + 0.15 * back(seg(t, T.sell10 - 0.05, T.sell10 + 0.3))).toFixed(3)})`;
    ratSrc.style.opacity = seg(t, T.one10, T.one10 + 0.3).toFixed(2);
    put(ratEl, W / 2, 1290, o, pop(t, T.b10 - 0.1)); }
  // twenty days of umbrella, one day of rain; twenty ratings, one sell
  { const o = win(t, T.b11 - 0.15, T.b13 - 0.15, 0.22, 0.25);
    rowRw[1].style.opacity = seg(t, T.b12 - 0.1, T.b12 + 0.2).toFixed(2); rowV[0].style.opacity = seg(t, T.one11 - 0.1, T.one11 + 0.2).toFixed(2); rowV[1].style.opacity = seg(t, T.sell12 - 0.1, T.sell12 + 0.2).toFixed(2);
    place(rowsEl, W / 2, 1365, o, pop(t, T.b11 - 0.15)); }
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`;
    if (lPt) { const q = eo(seg(t, T.point, T.point + 0.4)); lPt.style.height = (PT_H * q).toFixed(1) + 'px'; lPt.style.marginTop = (30 * q).toFixed(1) + 'px'; lPt.style.marginBottom = (-40 * q).toFixed(1) + 'px'; lPt.firstChild.style.opacity = seg(t, T.point + 0.12, T.point + 0.45).toFixed(3); }
    put(lcard, W / 2, 880, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function poseWalker(m, p, t, ph, sc = 1) { m.position.set(p.x, (p.mv ? Math.abs(Math.sin(t * 9 + ph)) * 0.08 * p.mv : 0) + (p.hop || 0), p.z); m.rotation.set(0, p.a, p.mv ? -0.08 * p.mv : 0); m.scale.setScalar(sc); }
function renderAt(t) {
  const s = skyAt(t);
  paintSky(s); scene.fog.color.setRGB(...s.fog);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  fairC.forEach((c, i) => { c.m.position.x = c.x + t * (0.5 + i * 0.15); });
  board(t);
  // the walkers: everybody opens their umbrella at beat 2, a little apart
  walkers.forEach((w, i) => { const x = w.x0 + w.dir * w.sp * t; poseWalker(w.g, { x, z: w.z + 0.15 * Math.sin(t * 0.4 + i), a: w.dir > 0 ? 0 : Math.PI, mv: 1 }, t, w.ph); setUmb(w, back(seg(t, w.t0, w.t0 + 0.32))); });
  // you: walking in, umbrella open at beat 2 (a beat after the first ones), shut again at the end
  { const p = youAt(t); poseWalker(you.g, p, t, 2.2);
    const k = back(seg(t, T.beat2 + 0.12, T.beat2 + 0.44)) * (1 - eio(seg(t, T.close, T.close + 0.5))); setUmb(you, Math.max(0, k));
    you.p.rotation.set(0, 0, 0.0); you.op.rotation.z = 0.12 * p.look;
    youRing.position.set(p.x + 0.05, 0.08, p.z); youRing.scale.setScalar(1.15 + 0.08 * Math.sin(t * 5)); YOU_MAT.emissiveIntensity = 0.16 + 0.2 * (1 - s.sunI / 3.3);
    // your money: a small stack of coins in your other hand from "money"; it flies up to the BUY on "buy" (sentence 12)
    const ca = Math.cos(p.a), sa = Math.sin(p.a), hx0 = p.x + 0.28 * ca - 0.34 * sa, hz0 = p.z - 0.28 * sa - 0.34 * ca;    // local (0.28, -, -0.34): the hand away from the umbrella
    coins.forEach((m, k) => { const t0 = T.money2 - 0.2 + k * 0.04; if (t < t0) { m.visible = false; return; } m.visible = true;
      const drop = c01((t - t0) / 0.18), fly = eio(seg(t, T.toss + k * 0.07, T.toss + 0.95 + k * 0.07)), hand = [hx0, 1.0 + k * 0.074 + (1 - drop) * 0.4, hz0];
      const tgt = [SCR[0] + (k - 3) * 0.5, SCR[1] - 0.6, SCR[2] + 0.4];
      m.position.set(lerp(hand[0], tgt[0], fly), lerp(hand[1], tgt[1], fly) + Math.sin(Math.PI * fly) * 3.2, lerp(hand[2], tgt[2], fly)); m.rotation.set(fly * 4 * hash(k), 0, fly * 3); m.scale.setScalar(1 + 1.6 * Math.sin(Math.PI * Math.min(1, fly * 1.4)));
      m.visible = fly < 0.98; }); }
  // the picnic: sitting; the little cloud soaks them and they jump up and shake their fists at the screen
  { const up = seg(t, T.every5 + 0.1, T.every5 + 0.5) * (1 - seg(t, T.b6 + 1.5, T.b6 + 2.2));
    picnickers.forEach((q, i) => { const hop = Math.abs(Math.sin((t - T.every5) * 7 + i)) * 0.18 * up * (t < T.b6 + 0.5 ? 1 : 0);
      q.m.position.set(PIC[0] + q.dx, 0.12 + hop, PIC[2] + q.dz); q.m.rotation.set(0, lerp(A_PCAM, A_PSCR, up), 0); q.m.scale.set(q.s, q.s * lerp(0.72, 1, up), q.s); });
    const cx = lerp(PIC[0] + 14, PIC[0], eio(seg(t, T.cloudIn, T.rainOn))) + lerp(0, 16, eio(seg(t, T.rainOff + 0.2, T.rainOff + 2.2)));
    rainCloud.position.set(cx, 3.5, PIC[2] + 0.2); rainCloud.scale.setScalar(0.56); rainCloud.visible = t > T.cloudIn - 0.1 && t < T.rainOff + 2.4;
    const rain = win(t, T.rainOn, T.rainOff, 0.15, 0.4);
    drops.forEach(d => { d.m.visible = rain > 0.02; if (!d.m.visible) return; const y = 3.1 - ((t * 8.5 + d.ph * 3.1) % 3.1); d.m.position.set(cx + Math.cos(d.a) * d.r, y, PIC[2] + 0.2 + Math.sin(d.a) * d.r * 0.8); });
    dropM.opacity = 0.85 * rain; picWetM.opacity = 0.35 * seg(t, T.every5 + 0.2, T.soaked5 + 0.2) * (1 - seg(t, T.b7, T.b7 + 1.0)); }
  sitters.forEach((m, i) => { m.rotation.y = (i ? Math.PI : 0) + 0.15 * Math.sin(t * 0.7 + i); });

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
  const boxes = [[-8.5, 8.5, -20, -11.4, 0, 14.6, 'town hall'], [-5.6, 5.6, -12.2, -11.2, 0, 11.9, 'screen'], [-4.8, -0.2, -8.6, -3.8, 0, 2.0, 'fountain']];
  for (const [x, z] of trees) boxes.push([x - 1.8, x + 1.8, z - 1.8, z + 1.8, 0, 6.5, 'tree']);
  for (const [x, z] of cafe) boxes.push([x - 1.1, x + 1.1, z - 1.1, z + 1.1, 0, 2.2, 'cafe']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (c.x > x0 - 0.7 && c.x < x1 + 0.7 && c.z > z0 - 0.7 && c.z < z1 + 0.7 && c.y > y0 - 0.7 && c.y < y1 + 0.7) { hit = nm; break; }
    if (!hit) { const p = youAt(t); if (Math.hypot(c.x - p.x, c.z - p.z) < 1.2 && c.y < 2.8) hit = 'you'; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', opens: walkers.map(w => r3(w.t0)), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '800 58px JBM', '800 92px JBM', '800 22px Inter', '700 19px Inter', '700 26px Inter', '800 23px Inter', '700 34px Figtree', '800 40px JBM', '800 44px JBM', '800 50px JBM', '800 36px JBM', '800 46px Figtree', '700 31px Figtree', '900 64px Figtree', '900 150px Figtree', '800 38px Inter', '800 34px Inter', '800 17px Inter', '700 21px Inter', '800 40px Figtree', '900 52px Figtree', '900 44px Figtree', '900 36px Figtree', '900 40px Figtree', '900 48px Figtree', '900 300px Figtree', '900 190px Figtree', '900 54px Figtree', '900 220px Figtree', '900 32px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
