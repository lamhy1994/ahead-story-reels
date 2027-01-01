// Signs Point to Yes — episode 118 (turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: an open-plan office on a high floor (no ceiling: a doll's-house view), from a bright afternoon to dusk.
// The Magic 8 Ball on your desk opens into its die (twenty answers: 10 yes, 5 no, 5 ask again). At the turn every screen in the office becomes a
// chart; then your chart, a video on your phone and the group chat on your laptop answer no, no, yes; they turn into coins; the tower across the
// street shows a hundred traders asking up to five coin-flip sources (97 end on a yes); back at your desk five shakes and five charts; dusk.
import * as THREE from 'three';
import { SKIN, rng, GB, person, tower, GLASS_M, WIN_LIT, CUP, BIGCOIN, GOLD } from './kit.js';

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
const hash = x => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const R = rng(20270102);
const OPEN = Object.assign({ words: 'secret', text: 'captions', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
// text: banner / board / word are kept from the engine (unused here: OPEN text = captions).
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, WRD = OPEN.text === 'word' ? (TIM.word || null) : null;
const SH0 = (BAN || BRD || WRD) ? 160 : 0; let SH = SH0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                                          // every coworker's ball answers at once
  hides: wt(1, 'hides') - 0.1, secret: wt(1, 'secret') - 0.1, twenty: wt(1, 'twenty') - 0.1, answers: wt(1, 'answers') - 0.1,
  turn: S(2) - 0.05, shake2: wt(2, 'shake') - 0.1, trade: wt(2, 'trade') - 0.1,                      // the turn: every screen becomes a chart
  how: S(3) - 0.05,
  b4: S(4) - 0.05, ten: wt(4, 'ten') - 0.1, yes4: wt(4, 'yes') - 0.1, five4: wt(4, 'five') - 0.1, no4: wt(4, 'no') - 0.1,
  b5: S(5) - 0.05, five5: wt(5, 'five') - 0.1, ask5: wt(5, 'ask') - 0.1, again: wt(5, 'again') - 0.1,
  b6: S(6) - 0.05, ends: wt(6, 'ends') - 0.1, yes6: wt(6, 'yes') - 0.1, two: wt(6, 'two') - 0.1, three6: wt(6, 'three') - 0.1,
  b7: S(7) - 0.05, chart: wt(7, 'chart') - 0.1, video: wt(7, 'video') - 0.1, chat: wt(7, 'group') - 0.1,
  b8: S(8) - 0.05, no8: wt(8, 'no') - 0.1, next: wt(8, 'next') - 0.1,
  rehook: S(9) - 0.05, first: wt(9, 'first') - 0.1, yes9: wt(9, 'yes') - 0.1, proof: wt(9, 'proof') - 0.1,
  b10: S(10) - 0.05, none: wt(10, 'none') - 0.1, thing: wt(10, 'thing') - 0.1,
  b11: S(11) - 0.05, five11: wt(11, 'five') - 0.1, yes11: wt(11, 'yes') - 0.1, n97: wt(11, 'ninety-seven') - 0.1, hundred: wt(11, 'hundred') - 0.1,
  b12: S(12) - 0.05, ball12: wt(12, 'ball') - 0.1, shake12: wt(12, 'shake') - 0.1, five12: wt(12, 'five') - 0.1, times12: wt(12, 'times') - 0.1,
  but12: wt(12, 'but') - 0.05, trust2: wt(12, 'trust', 1) - 0.1, fifth: wt(12, 'fifth') - 0.1, chart12: wt(12, 'chart') - 0.1,
  b13: S(13) - 0.05, maybe1: wt(13, 'maybe', 0) - 0.1, nothing: wt(13, 'nothing') - 0.1, maybe2: wt(13, 'maybe', 1) - 0.1, asking: wt(13, 'asking') - 0.1,
  end: E(13),                                                                                          // the last word ends here; the rest is the hold on the last card
};
T.use = T.end + 0.3;
if (TIM.lesson && TIM.lesson.point) T.point = T.use + 1.0;          // the pointer card: the amber foot of the last card opens 1 s after the check line (SKILL.md §0)
T.wordOut = E(1) + 0.1;
const shAt = t => WRD ? SH0 * (1 - eio(seg(t, T.wordOut, T.wordOut + 0.45))) : SH0;
T.my1 = 0.8; T.my2 = 3.35;                                           // your two answers in the hook: ASK AGAIN LATER, then SIGNS POINT TO YES
T.dieUp = T.b4 + 0.05; T.dieDown = T.b7 + 0.15;                      // the die rises out of the ball, and sinks back in
T.crane = T.thing + 0.55; T.wave0 = T.five11 + 0.05;                 // up to the tower across the street; the hundred searches start
T.back12 = T.b12 - 0.35;                                             // back down to your desk
T.dusk = T.b13 + 0.2;
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 140, 760);
const camera = new THREE.PerspectiveCamera(38, W / H, 0.2, 2600);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF4ECD2, 0xE4E6E2, 0xFFF1D6, 3.2, 0xCFE8FF, 0xD2AE7C, 1.8, 0, 0, 308, 52, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.0, 0xE8D2B0, 0xC08A55, 1.6, 0, 0.12, 292, 24, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9A58, 2.3, 0xA98AC0, 0x8A5A44, 1.35, 0.08, 0.45, 282, 9, 0xFFB060, 56),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.5, 0x5A62B0, 0x3A2A40, 1.2, 0.6, 0.85, 272, 30, 0xFFF4D6, 30),
};
// the office in the afternoon; golden light on the tower across the street while the hundred searches run; sunset, then dusk for the last line
const SKY = [[0, 'DAY'], [T.b10, 'DAY'], [T.b11 + 1.6, 'GOLDEN'], [T.b12 + 0.6, 'GOLDEN'], [T.b13 - 0.2, 'SUNSET'], [T.b13 + 2.0, 'DUSK'], [DUR + 1, 'DUSK']];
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

// ───────────────────────── the city: the street far below, our building, the skyline, and the tower across the street
const GROUND_Y = -80;
const ground = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x77837A })); ground.position.y = GROUND_Y; ground.receiveShadow = true; scene.add(ground);
const ours = tower(50, 79.4, 36, { rand: rng(11), color: 0xCFD5DA, glass: 0x4E6E8C, frame: 0xE6E9EC, bare: true, litP: 0.25 }); ours.position.set(0, GROUND_Y, 2); scene.add(ours);
const SKYL = [];
{ const rr = rng(4242);
  const spots = [];
  for (let i = 0; i < 16; i++) spots.push([-170 + i * 22 + (rr() - 0.5) * 8, -88 - rr() * 150]);                     // behind the tower across the street
  for (let i = 0; i < 9; i++) spots.push([-52 - rr() * 150, -40 + i * 17 + (rr() - 0.5) * 6]);                       // seen through the left windows
  for (let i = 0; i < 6; i++) spots.push([44 + rr() * 120, -70 + i * 22]);                                           // to the right
  for (const [x, z] of spots) { if (Math.abs(x) < 26 && z > -100) continue; const w = 14 + rr() * 14, d = 12 + rr() * 12, h = 62 + rr() * 95;
    const tw = tower(w, h, d, { rand: rr, color: [0xD9D3C6, 0xC7CED6, 0xB8C4CE, 0xE0D8CA][Math.floor(rr() * 4)], glass: [0x5E7F9A, 0x4A6A88, 0x6F8FA8][Math.floor(rr() * 3)], crown: rr() < 0.25, litP: 0.5 });
    tw.position.set(x, GROUND_Y, z); scene.add(tw); SKYL.push([x, z, w, d, GROUND_Y + h]); } }
// the tower across the street: its front face at z = -48; a hundred windows in ten rows of ten (each one a trader at a desk)
const OPP = { z: -48, w: 40, d: 22, top: 38 };
{ const b = new GB(), H0 = OPP.top - GROUND_Y, zc = OPP.z - OPP.d / 2;
  b.box(OPP.w, H0, OPP.d, 0x3E5470, 0, GROUND_Y + H0 / 2, zc); b.box(OPP.w + 0.6, 0.8, OPP.d + 0.6, 0xDDE2E8, 0, OPP.top + 0.4, zc);
  b.box(OPP.w * 0.5, 2.4, OPP.d * 0.5, 0xC9D0D8, 0, OPP.top + 2.0, zc);
  for (let y = GROUND_Y + 2; y < OPP.top; y += 2.9) b.box(OPP.w + 0.2, 0.34, 0.3, 0xC9D2DC, 0, y, OPP.z + 0.1);          // floor bands
  for (let x = -OPP.w / 2; x <= OPP.w / 2 + 0.01; x += 2.9) b.box(0.22, H0, 0.28, 0xB8C2CE, x, GROUND_Y + H0 / 2, OPP.z + 0.1);   // mullions
  const m = b.mesh(); scene.add(m); }
const NWX = 10, NWY = 10, WPX = 2.3, WPY = 2.3, WX0 = -(NWX - 1) / 2 * WPX, WY0 = 6.2;
const winMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1.9, 1.75, 0.3), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), NWX * NWY); winMesh.frustumCulled = false; scene.add(winMesh);
// each window: one search by one trader, asking up to 5 sources that know nothing, stopping at the first yes (odds.py: the same grid, 97 yes)
const GRID = 'Y Y Y Y NY NY NY NNY NY Y Y NY Y Y NY NNY NY Y Y Y NNY NNY Y NNY Y Y NNY Y NY NY NY Y NNY NY NNNNY Y NY Y Y Y Y Y Y Y Y Y Y NNNNN NY Y Y NY Y NNY NY NNNY Y NNNNN NY NNY Y NY Y NNY NNY Y NY Y NNNY Y Y NY Y NY Y NY NY NNY NNNY Y NY Y NY Y NY NNNNN NY NNY NY NNNNY Y Y Y Y NNY Y NNY NNNY Y Y'.split(' ');
if (GRID.length !== 100 || GRID.filter(s => s.endsWith('Y')).length !== 97) throw new Error('grid');
const WINS = GRID.map((s, i) => { const c = i % NWX, r = Math.floor(i / NWX); return { s, x: WX0 + c * WPX, y: WY0 + (NWY - 1 - r) * WPY, t0: T.wave0 + (Math.abs(c - 4.5) * 0.045 + r * 0.055), step: 0.36 }; });
const _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _c = new THREE.Color();
for (let i = 0; i < WINS.length; i++) { winMesh.setMatrixAt(i, _m4.makeTranslation(WINS[i].x, WINS[i].y, OPP.z + 0.2)); winMesh.setColorAt(i, _c.set(0x4A6280)); }
// one window at time t: 'idle', 'ask' (amber blink), 'no' (red), 'yes' (green, stays) or 'out' (five no: red, stays dim)
function winState(w, t) {
  if (t < w.t0) return ['idle', 0];
  const k = Math.floor((t - w.t0) / w.step), ph = (t - w.t0) / w.step - k;
  if (k >= w.s.length) return [w.s.endsWith('Y') ? 'yes' : 'out', 1];
  if (ph < 0.45) return ['ask', ph / 0.45];
  return [w.s[k] === 'Y' ? 'yes' : 'no', (ph - 0.45) / 0.55];
}

// ───────────────────────── the office: a floor slab (carpet), window walls at the back and on the left, no ceiling
const office = new GB();
office.box(46, 0.6, 32, 0xB7BCC3, 0, -0.3, 2);
for (let i = -11; i <= 11; i++) office.box(0.03, 0.012, 32, 0xAFB4BB, i * 2, 0.006, 2);
for (let j = -7; j <= 8; j++) office.box(46, 0.012, 0.03, 0xAFB4BB, 0, 0.006, j * 2 + 2);
for (const [z, d] of [[5.7, 1.5], [2.3, 1.1], [-0.75, 1.1], [-3.75, 1.1], [-6.75, 1.1]]) office.box(45, 0.016, d, 0xA3A9B2, 0, 0.009, z);      // aisles
const WALL_H = 3.9, ZB = -13.2, XL = -22.6;
office.box(46, 0.55, 0.35, 0xE3E5E8, 0, 0.275, ZB); office.box(46, 0.3, 0.42, 0x3A3F48, 0, WALL_H - 0.15, ZB);
for (let x = -23; x <= 23.01; x += 2.3) office.box(0.1, WALL_H, 0.22, 0x3A3F48, x, WALL_H / 2, ZB);
office.box(0.35, 0.55, 31.4, 0xE3E5E8, XL, 0.275, 2.5); office.box(0.42, 0.3, 31.4, 0x3A3F48, XL, WALL_H - 0.15, 2.5);
for (let z = ZB; z <= 18.01; z += 2.3) office.box(0.22, WALL_H, 0.1, 0x3A3F48, XL, WALL_H / 2, z);
for (const [x, z] of [[-16.5, -5.5], [16.5, -5.5], [-16.5, 9.5], [16.5, 9.5]]) office.box(0.7, WALL_H, 0.7, 0xF0EEEA, x, WALL_H / 2, z);   // columns
// the coffee bar on the left wall, a printer, a whiteboard, plants, a lounge in the front right corner
office.box(1.0, 1.0, 4.4, 0xE8E2D6, XL + 0.8, 0.5, 11.5); office.box(1.06, 0.06, 4.5, 0x5E4A3A, XL + 0.8, 1.02, 11.5);
office.box(0.5, 0.62, 0.5, 0x2E3238, XL + 0.75, 1.36, 10.6); office.box(0.08, 0.1, 0.2, 0xC8423A, XL + 1.02, 1.5, 10.6); office.box(0.42, 0.36, 0.42, 0xD9DBDF, XL + 0.75, 1.23, 12.4);
office.box(1.1, 1.0, 0.8, 0xDCDFE3, -19.2, 0.5, 1.2); office.box(0.9, 0.08, 0.5, 0x2E3238, -19.2, 1.04, 1.2); office.box(0.7, 0.04, 0.45, 0xF8F6F0, -19.2, 0.72, 1.62);
office.box(3.2, 1.8, 0.08, 0xF8F8F6, 18.5, 1.9, -11.6); office.box(3.3, 0.08, 0.14, 0x8A8F96, 18.5, 0.98, -11.55); for (const s of [-1, 1]) office.box(0.06, 2.0, 0.06, 0x8A8F96, 18.5 + s * 1.55, 1.0, -11.55);
office.box(1.6, 0.06, 0.02, 0x3B6FB8, 18.0, 2.3, -11.55); office.box(1.0, 0.06, 0.02, 0xC8423A, 18.3, 2.0, -11.55); office.box(2.0, 0.06, 0.02, 0x2FA39A, 18.6, 1.6, -11.55);
const PLANTS = [[-20.8, -11.8], [-10.2, -12.2], [-1.2, -12.2], [8.2, -12.2], [21.2, -12.0], [-20.8, -3.4], [-20.8, 5.2], [21.2, 4.6], [21.4, 13.6]];
for (const [x, z] of PLANTS) { office.cyl(0.3, 0.24, 0.62, 8, 0xE6DCC8, x, 0.31, z); office.ball(0.5, 1, 0x3F8A4E, x, 1.05, z, 1, 1.15, 1); office.ball(0.36, 1, 0x4FA35E, x + 0.15, 1.45, z - 0.1); }
office.box(1.0, 0.44, 3.0, 0x3E6B8A, 19.6, 0.22, 12.0); office.box(0.3, 0.9, 3.0, 0x3E6B8A, 20.0, 0.67, 12.0); office.box(0.9, 0.12, 2.8, 0x4F7FA0, 19.55, 0.5, 12.0);
office.cyl(0.55, 0.55, 0.06, 14, 0xF4EFE6, 17.9, 0.5, 12.0); office.cyl(0.06, 0.06, 0.48, 6, 0x4A4E58, 17.9, 0.24, 12.0);
// desks: three rows of five standing desks; everybody faces the windows (-z), so the camera sees the screens over their shoulders
const COLS = [-9, -6, -3, 0, 3, 6, 9], ROWS = [-8.5, -5.5, -2.5, 0.5, 3.5];
const DESK = []; for (const z of ROWS) for (const x of COLS) DESK.push({ x, z, mine: x === 0 && z === 3.5 });
const MYD = { x: 0, z: 3.5 };
const scrMats = [];
for (const d of DESK) {
  const wd = d.mine ? 2.7 : 2.1;
  office.box(wd, 0.07, 0.95, 0xF2F0EC, d.x, 1.0, d.z);
  for (const s of [-1, 1]) { office.box(0.08, 0.98, 0.08, 0x4A4E58, d.x + s * (wd / 2 - 0.1), 0.49, d.z); office.box(0.08, 0.04, 0.8, 0x4A4E58, d.x + s * (wd / 2 - 0.1), 0.02, d.z); }
  office.box(wd - 0.2, 0.5, 0.03, 0xD9DBDF, d.x, 0.7, d.z - 0.44);
  const mx = d.mine ? d.x - 0.2 : d.x - 0.45, mz = d.z - 0.3;
  office.box(1.06, 0.68, 0.06, 0x1E2229, mx, 1.6, mz); office.box(0.08, 0.3, 0.08, 0x3A3F48, mx, 1.2, mz - 0.03); office.box(0.38, 0.03, 0.26, 0x3A3F48, mx, 1.05, mz);
  if (!d.mine) { office.box(0.52, 0.03, 0.17, 0x2A2E36, d.x - 0.35, 1.05, d.z + 0.12); if (hash(d.x * 3.1 + d.z) < 0.5) office.cyl(0.055, 0.05, 0.12, 8, [0xFAF6EE, 0xC8423A, 0x3B6FB8][Math.floor(hash(d.x + d.z * 7) * 3)], d.x + 0.55, 1.1, d.z - 0.15); }
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.58), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
  scr.position.set(mx, 1.6, mz + 0.035); scene.add(scr); d.scr = scr; d.mx = mx; d.mz = mz;
  d.flip = d.mine ? 0 : (Math.abs(d.x) * 0.012 + (3.5 - d.z) * 0.02) + hash(d.x * 1.3 + d.z * 2.1) * 0.05;   // the turn runs out from your desk
  d.off = T.b13 + 0.5 + hash(d.x * 5.1 + d.z) * 2.6;                                                                  // dusk: screens go dark one by one
}
// your desk: a laptop (the group chat) on the left, your monitor (the chart), a phone on a stand (a video), the ball in front of you
const DEV = { laptop: [MYD.x - 1.0, 1.04, MYD.z - 0.12], monitor: [MYD.x - 0.2, 1.6, MYD.z - 0.3], phone: [MYD.x + 0.52, 1.04, MYD.z - 0.18] };
office.box(0.62, 0.03, 0.42, 0xB8BEC8, DEV.laptop[0], 1.055, DEV.laptop[2] + 0.05);
office.box(0.62, 0.42, 0.03, 0xB8BEC8, DEV.laptop[0], 1.27, DEV.laptop[2] - 0.19, -0.22, 0, 0);
office.box(0.2, 0.05, 0.16, 0x3A3F48, DEV.phone[0], 1.06, DEV.phone[2]); office.box(0.05, 0.24, 0.05, 0x3A3F48, DEV.phone[0], 1.16, DEV.phone[2] - 0.05, -0.3, 0, 0);
office.box(0.2, 0.36, 0.03, 0x22262E, DEV.phone[0], 1.33, DEV.phone[2] - 0.08, -0.25, 0, 0);
scene.add(office.mesh());
const glass = new GB(); glass.box(46, WALL_H - 0.85, 0.04, 0xffffff, 0, 0.55 + (WALL_H - 0.85) / 2, ZB); glass.box(0.04, WALL_H - 0.85, 31.4, 0xffffff, XL, 0.55 + (WALL_H - 0.85) / 2, 2.5);
const glassMesh = new THREE.Mesh(glass.geo(), GLASS_M); scene.add(glassMesh);
// screens: a spreadsheet before the turn, a chart after it (shared textures), your own three screens drawn per state
function cvTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return [cv, cv.getContext('2d'), tx]; }
const CANDLES = (() => { const rr = rng(77), a = []; let v = 0.5; for (let i = 0; i < 16; i++) { const d = (rr() - 0.47) * 0.16; a.push([v, v + d, Math.max(v, v + d) + rr() * 0.05, Math.min(v, v + d) - rr() * 0.05]); v = Math.min(0.85, Math.max(0.15, v + d)); } return a; })();
function drawChart(g, w, h, o = {}) {
  g.fillStyle = '#0D1226'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,255,255,0.10)'; g.lineWidth = Math.max(1, w / 256); for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(0, h * i / 5); g.lineTo(w, h * i / 5); g.stroke(); }
  const cs = o.candles || CANDLES, n = cs.length, cw = w / (n + 1);
  cs.forEach((c, i) => { const [op, cl, hi, lo] = c, up = cl >= op, x = cw * (i + 0.8), y = v => h * (0.92 - 0.84 * v); g.strokeStyle = g.fillStyle = up ? '#2FD27F' : '#FF5A4E'; g.lineWidth = Math.max(1, cw * 0.12); g.beginPath(); g.moveTo(x, y(hi)); g.lineTo(x, y(lo)); g.stroke(); const y0 = y(Math.max(op, cl)), y1 = y(Math.min(op, cl)); g.fillRect(x - cw * 0.3, y0, cw * 0.6, Math.max(2, y1 - y0)); });
  g.strokeStyle = '#F7A600'; g.lineWidth = Math.max(1.5, w / 160); g.beginPath(); cs.forEach((c, i) => { const x = cw * (i + 0.8), y = h * (0.92 - 0.84 * (c[0] + c[1]) / 2); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
}
function verdict(g, w, h, txt, col) { g.fillStyle = col === 'r' ? 'rgba(120,14,10,0.62)' : 'rgba(6,80,40,0.62)'; g.fillRect(0, 0, w, h); g.font = `900 ${Math.round(h * 0.5)}px Figtree`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = h * 0.04; g.strokeStyle = col === 'r' ? '#FF6B5B' : '#3BE08E'; g.fillStyle = '#ffffff'; g.fillText(txt, w / 2, h * 0.53); g.strokeRect(w * 0.18, h * 0.2, w * 0.64, h * 0.62); }
function noise(g, w, h, seed) { const rr = rng(seed); for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) { const v = 60 + Math.floor(rr() * 140); g.fillStyle = `rgb(${v},${v},${v + 8})`; g.fillRect(x, y, 4, 4); } }
const [sheetCv, sheetG, SHEET] = cvTex(256, 156);
{ const g = sheetG; g.fillStyle = '#F6F7F9'; g.fillRect(0, 0, 256, 156); g.fillStyle = '#3B6FB8'; g.fillRect(0, 0, 256, 18); for (let r = 0; r < 9; r++) for (let c = 0; c < 5; c++) { g.fillStyle = (r + c) % 7 === 0 ? '#CFE3C8' : '#E3E6EA'; g.fillRect(8 + c * 49, 26 + r * 14, 44, 10); } }
const [chartCv, chartG, CHART] = cvTex(256, 156); drawChart(chartG, 256, 156);
const OFFC = new THREE.Color(0x15181F);
// your three screens: the state decides what is drawn, and a screen is redrawn only when its state changes
const MY = {
  monitor: { tex: cvTex(384, 232), st: '' }, phone: { tex: cvTex(144, 256), st: '' }, laptop: { tex: cvTex(256, 172), st: '' },
};
const PAGES = [0, 1, 2, 3, 4].map(k => { const rr = rng(900 + k), a = []; let v = 0.35 + rr() * 0.3; for (let i = 0; i < 14; i++) { const d = (rr() - 0.5) * 0.17; a.push([v, v + d, Math.max(v, v + d) + rr() * 0.05, Math.min(v, v + d) - rr() * 0.05]); v = Math.min(0.85, Math.max(0.15, v + d)); } return a; });
function drawMy(key, st) {
  const D = MY[key]; if (D.st === st) return; D.st = st; const [cv, g, tx] = D.tex, w = cv.width, h = cv.height;
  const [kind, arg] = st.split(':');
  if (kind === 'off') { g.fillStyle = '#15181F'; g.fillRect(0, 0, w, h); }
  else if (kind === 'static') noise(g, w, h, 5 + (+arg || 0));
  else if (key === 'monitor') {
    if (kind === 'sheet') g.drawImage(sheetCv, 0, 0, w, h);
    else { const pg = kind === 'page' ? +arg : -1; drawChart(g, w, h, pg >= 0 ? { candles: PAGES[pg] } : {}); if (kind === 'no' || (kind === 'page' && pg < 4)) verdict(g, w, h, 'NO', 'r'); if (kind === 'page' && pg === 4) verdict(g, w, h, 'YES', 'g'); }
  } else if (key === 'phone') {
    g.fillStyle = '#101320'; g.fillRect(0, 0, w, h); g.fillStyle = '#263050'; g.fillRect(8, 30, w - 16, h * 0.42);
    g.fillStyle = '#FF4A4A'; g.beginPath(); g.moveTo(w * 0.42, 30 + h * 0.12); g.lineTo(w * 0.42, 30 + h * 0.3); g.lineTo(w * 0.6, 30 + h * 0.21); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(8, 36 + h * 0.42, w - 16, 5); g.fillStyle = '#FF4A4A'; g.fillRect(8, 36 + h * 0.42, (w - 16) * 0.38, 5);
    for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(8, h * 0.66 + i * 20, w * (0.5 + 0.3 * hash(i)), 10); }
    if (kind === 'no') verdict(g, w, h, 'NO', 'r');
  } else if (key === 'laptop') {
    g.fillStyle = '#F2F4F7'; g.fillRect(0, 0, w, h); g.fillStyle = '#2FA39A'; g.fillRect(0, 0, w, 20);
    const bub = (x, y, bw, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, bw, 22, 10); g.fill(); };
    bub(10, 30, 130, '#DDE1E7'); bub(w - 150, 60, 140, '#BFE8C8'); bub(10, 90, 110, '#DDE1E7'); bub(10, 120, 150, '#DDE1E7');
    if (kind === 'yes') verdict(g, w, h, 'YES', 'g');
  }
  tx.needsUpdate = true;
}
const myScr = {
  monitor: DESK.find(d => d.mine).scr,
  phone: (() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.31), new THREE.MeshBasicMaterial({ map: MY.phone.tex[2], toneMapped: false })); m.position.set(DEV.phone[0], 1.335, DEV.phone[2] - 0.06); m.rotation.x = -0.25; scene.add(m); return m; })(),
  laptop: (() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.37), new THREE.MeshBasicMaterial({ map: MY.laptop.tex[2], toneMapped: false })); m.position.set(DEV.laptop[0], 1.275, DEV.laptop[2] - 0.172); m.rotation.x = -0.22; scene.add(m); return m; })(),
};
myScr.monitor.material.map = MY.monitor.tex[2]; myScr.monitor.material.needsUpdate = true;

// ───────────────────────── people: coworkers at their desks (facing the windows), four walking the aisles, two at the coffee bar, and you
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
const mkPerson = (rr, o = {}) => { const m = person(Object.assign({ robe: TOPS[Math.floor(rr() * TOPS.length)], skin: SKIN[Math.floor(rr() * SKIN.length)], short: HAIR[Math.floor(rr() * HAIR.length)], s: 0.94 + rr() * 0.1 }, o)); scene.add(m); return m; };
const rp = rng(118);
const CO = [];            // coworkers at desks
for (const d of DESK) { if (d.mine) continue; const g = mkPerson(rp); CO.push({ g, x: d.x + 0.5, z: d.z + 0.78, d, ph: rp() * 6.28, leave: d.off - 0.25 }); }
// the six coworkers whose balls answer at 1.5 s (beat 2): their answers are of the same kinds as the die's (four yes, one no, one ask again)
const BEAT = [[17, 'YES'], [9, 'MOST\nLIKELY'], [25, 'ASK AGAIN\nLATER'], [30, 'YES\nDEFINITELY'], [11, 'VERY\nDOUBTFUL'], [23, 'OUTLOOK\nGOOD']];
BEAT.forEach(([k], j) => { CO[k].beat = T.beat2 + j * 0.16; });
const WALK = [
  { x0: -20, z: 5.7, v: 1.15, dir: 1, cup: true }, { x0: 18, z: 2.3, v: 1.0, dir: -1, cup: false }, { x0: -17, z: -3.8, v: 0.95, dir: 1, cup: true }, { x0: 12.4, z: -11, v: 0.9, dir: 0, cup: false },
].map(w => Object.assign(w, { g: mkPerson(rp), ph: rp() * 6.28 }));
const cupG = new THREE.Mesh(CUP, new THREE.MeshLambertMaterial({ vertexColors: true })); const cups = WALK.filter(w => w.cup).map(() => { const m = cupG.clone(); m.scale.setScalar(1.3); scene.add(m); return m; });
const CHAT = [[XL + 1.9, 10.9, Math.PI], [XL + 2.0, 12.3, Math.PI]].map(([x, z, ry], i) => { const g = mkPerson(rp); g.position.set(x, 0, z); g.rotation.y = ry + (i ? 0.5 : -0.5); return { g, x, z, ph: rp() * 6 }; });
function walkPos(w, t) {          // wraps around the floor; walker 3 walks up and down the side aisle
  if (w.dir === 0) { const L = 24, u = ((t * w.v + 3) % (2 * L)); const z = u < L ? -11 + u : -11 + 2 * L - u; return [w.x0, z, u < L ? -Math.PI / 2 : Math.PI / 2]; }
  const L = 40, x = ((w.x0 + 20 + w.dir * t * w.v) % L + L) % L - 20; return [x, w.z, w.dir > 0 ? 0 : Math.PI];
}
// you: the amber one at the right end of your desk, the ball in your hand or in front of you
const YOU = { x: MYD.x + 1.0, z: MYD.z + 0.82 };
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const youG = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }); youG.material = YOU_MAT; youG.position.set(YOU.x, 0, YOU.z); youG.rotation.y = Math.PI / 2; scene.add(youG);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.78, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false })); youRing.position.set(YOU.x, 0.03, YOU.z); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 14, 1.3); youLight.position.set(YOU.x - 0.6, 3.2, YOU.z - 0.2); scene.add(youLight);
// the ball: dark, a blue window on one side with a little white triangle in it
const BALL_R = 0.17;
const ballG = new THREE.Group(); scene.add(ballG);
const ballMesh = new THREE.Mesh(new THREE.SphereGeometry(BALL_R, 28, 18), new THREE.MeshLambertMaterial({ color: 0x151A2C, emissive: 0x0A0E1C, emissiveIntensity: 0.5 })); ballMesh.castShadow = true; ballG.add(ballMesh);
const ballWin = new THREE.Mesh(new THREE.CircleGeometry(0.08, 24), new THREE.MeshBasicMaterial({ color: 0x2B4FD8, toneMapped: false })); ballWin.position.set(0, 0, BALL_R + 0.002); ballG.add(ballWin);
const ballTri = new THREE.Mesh(new THREE.CircleGeometry(0.05, 3), new THREE.MeshBasicMaterial({ color: 0xEAF0FF, toneMapped: false })); ballTri.position.set(0, -0.006, BALL_R + 0.004); ballTri.rotation.z = -Math.PI / 2; ballG.add(ballTri);
const ballGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(120,150,255,0.9)', 'rgba(120,150,255,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); ballGlow.scale.setScalar(1.2); ballG.add(ballGlow);
// your arm: a sleeve from the shoulder to the ball (a cylinder 1 long, stretched and turned each frame)
const armM = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.085, 1, 6).translate(0, 0.5, 0), new THREE.MeshLambertMaterial({ color: 0xF7A600, emissive: 0xF7A600, emissiveIntensity: 0.12 })); scene.add(armM);
const handM = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1, 0), new THREE.MeshLambertMaterial({ color: SKIN[3] })); scene.add(handM);
const BALL_S = 1.25;                                                  // the ball is drawn a little larger than life so it reads in the wide shots
const BALL_DESK = [MYD.x + 0.85, 1.04 + BALL_R * BALL_S, MYD.z + 0.18];
const SHOULDER = [YOU.x + 0.2, 1.24, YOU.z - 0.02];
// shakes: [t0, how many bounces]; the hook has two (then each answer shows), S12 has five
const SHAKES = [[-0.35, 3], [2.35, 3], [T.ball12 - 0.05, 1], [T.ball12 + 0.38, 1], [T.ball12 + 0.81, 1], [T.ball12 + 1.24, 1], [T.ball12 + 1.67, 1]];
function ballAt(t) {            // [x, y, z, held 0..1]
  const held = Math.max(win(t, -1, T.how - 0.2, 0.01, 0.45), win(t, T.b12 - 0.1, T.dusk + 0.6, 0.35, 0.6), win(t, T.b13 + 0.9, DUR + 1, 0.6, 0.01) * 0.85);
  const up = [YOU.x + 0.46, 1.98, YOU.z - 0.12];
  let x = lerp(BALL_DESK[0], up[0], held), y = lerp(BALL_DESK[1], up[1], held), z = lerp(BALL_DESK[2], up[2], held);
  for (const [t0, n] of SHAKES) { const u = (t - t0) / (0.2 * n); if (u > 0 && u < 1) y += Math.sin(u * Math.PI * 2 * n) * 0.1 * held; }
  return [x, y, z, held];
}

// ───────────────────────── the die: twenty faces, ten yes (green), five no (red), five ask again (amber); it rises out of the ball
const FACE = (() => { const a = 'YYYYYYYYYYNNNNNAAAAA'.split(''), rr = rng(8), o = a.map(c => [c, rr()]); o.sort((p, q) => p[1] - q[1]); return o.map(p => p[0]); })();
const dieGeo = new THREE.IcosahedronGeometry(1, 0).toNonIndexed(); const dieCol = new Float32Array(dieGeo.attributes.position.count * 3); dieGeo.setAttribute('color', new THREE.BufferAttribute(dieCol, 3));
const dieMesh = new THREE.Mesh(dieGeo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: 0x101830, emissiveIntensity: 1 })); scene.add(dieMesh);
const dieEdges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.004, 0)), new THREE.LineBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.75, toneMapped: false })); dieMesh.add(dieEdges);
const liquid = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 22), new THREE.MeshLambertMaterial({ color: 0x1B2A8A, transparent: true, opacity: 0.3, depthWrite: false, emissive: 0x0A1240 })); scene.add(liquid);
const DIE_C = [MYD.x + 0.1, 2.95, MYD.z - 0.35], DIE_R = 1.05;
const yesGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(80,255,150,0.95)', 'rgba(80,255,150,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); yesGlow.position.set(DEV.laptop[0], 1.32, DEV.laptop[2] - 0.05); yesGlow.scale.setScalar(1.6); scene.add(yesGlow);
const COLS_F = { Y: new THREE.Color(0x2FD27F), N: new THREE.Color(0xFF5A4E), A: new THREE.Color(0xF7A600), off: new THREE.Color(0x2E44C8), dim: new THREE.Color(0x5A5E70) };
// when each face lights: the ten yes on "ten ... yes", the five no on "five say no", the five ask-again on "ask again"
const FACE_T = (() => { const o = []; let y = 0, n = 0, a = 0; for (const c of FACE) { if (c === 'Y') o.push(T.ten + 0.05 + 0.095 * y++); else if (c === 'N') o.push(T.five4 + 0.05 + 0.12 * n++); else o.push(T.ask5 + 0.02 + 0.12 * a++); } return o; })();
function paintDie(t) {
  for (let f = 0; f < 20; f++) { const c = FACE[f], on = t >= FACE_T[f], k = on ? c1(t, FACE_T[f]) : 0; let col = on ? COLS_F[c] : COLS_F.off;
    if (c === 'A' && t > T.ends) col = _c.copy(COLS_F.A).lerp(COLS_F.dim, seg(t, T.ends, T.ends + 0.5));          // ask again only postpones the answer: it fades out of the count
    for (let v = 0; v < 3; v++) { const i = (f * 3 + v) * 3; dieCol[i] = lerp(col.r, 1, k * 0.6); dieCol[i + 1] = lerp(col.g, 1, k * 0.6); dieCol[i + 2] = lerp(col.b, 1, k * 0.6); } }
  dieGeo.attributes.color.needsUpdate = true;
}
const c1 = (t, t0) => 1 - seg(t, t0, t0 + 0.25);                   // a face flashes white as it lights, then settles to its colour

// ───────────────────────── the coins: at "none of them knows a thing" each source becomes a coin flip
const coinGeo = BIGCOIN(0.26, 0.06);
const COINS = [['laptop', -1.0, 1.3, 3.62, 0.62], ['monitor', -0.2, 1.6, 3.5, 0.95], ['phone', 0.52, 1.34, 3.6, 0.42]].map(([k, x, y, z, r], i) => { const m = new THREE.Mesh(coinGeo, GOLD); m.castShadow = true; scene.add(m); return { m, x, y, z, r, t0: T.none + 0.05 + i * 0.16 }; });

// ───────────────────────── camera path (spherical keys around a target; `dn` puts the target that many degrees below the middle of the frame)
const youTg = (dx = 0, dy = 0, dz = 0) => [YOU.x + dx, dy, YOU.z + dz];
const CAM = [
  { t: 0, tg: [0.2, 0.9, -0.8], d: 21, az: 13, el: 37, dn: 3 },                                          // frame 0: the office from above, rows of desks, you front right with the ball up
  { t: 1.35, tg: [0.3, 0.9, -0.4], d: 19.5, az: 11, el: 35, dn: 3, mv: 1 },
  { t: T.answers - 1.1, tg: [0.5, 1.0, 0.4], d: 17.5, az: 10, el: 32, dn: 3 },                           // every ball in the office has answered
  { t: T.answers + 0.75, tg: youTg(0.05, 1.55, -0.25), d: 6.6, az: 66, el: 18, dn: 4, mv: 1 },           // you, from the side: SIGNS POINT TO YES
  { t: T.trade - 0.8, tg: youTg(0.05, 1.55, -0.25), d: 6.3, az: 63, el: 18, dn: 4 },
  { t: T.trade + 0.95, tg: [0.55, 1.4, 2.2], d: 13.5, az: 55, el: 27, dn: 3, mv: 1 },                       // "trade": pull back from you, every screen a chart
  { t: T.ten + 1.4, tg: [DIE_C[0], DIE_C[1] - 0.1, DIE_C[2]], d: 9.0, az: 22, el: 7, dn: -2, mv: 1 },    // "here's how": in to your desk as the die rises out of the ball; its board under it
  { t: T.b6, tg: [DIE_C[0], DIE_C[1] - 0.1, DIE_C[2]], d: 8.6, az: -5, el: 5, dn: -2 },
  { t: T.b7 - 0.05, tg: [DIE_C[0], DIE_C[1] - 0.1, DIE_C[2]], d: 8.4, az: -11, el: 5, dn: -2 },
  { t: T.b7 + 0.7, tg: [MYD.x - 0.05, 1.25, MYD.z - 0.05], d: 8.4, az: -5, el: 23, dn: 7, mv: 1 },       // your desk: laptop, chart, phone, you
  { t: T.b8, tg: [MYD.x - 0.05, 1.25, MYD.z - 0.05], d: 8.1, az: -7, el: 23, dn: 7 },
  { t: T.rehook, tg: [MYD.x - 0.05, 1.25, MYD.z - 0.05], d: 7.9, az: -8, el: 23, dn: 7 },
  { t: T.proof + 0.25, tg: [MYD.x + 0.1, 1.35, MYD.z + 0.1], d: 7.2, az: -2, el: 20, dn: 7, mv: 3 },     // the yes: it feels like proof
  { t: T.b10 + 0.3, tg: [MYD.x - 0.15, 1.45, MYD.z - 0.1], d: 6.3, az: -6, el: 16, dn: 5, mv: 1 },       // the coins
  { t: T.crane - 0.35, tg: [MYD.x - 0.15, 1.45, MYD.z - 0.1], d: 6.6, az: -7, el: 16, dn: 5 },
  { t: T.wave0 + 0.75, tg: [0, WY0 + 11.5, OPP.z], d: 88, az: 0, el: 5, dn: -2.5, mv: 1 },               // one long crane back and up: the tower across the street
  { t: T.hundred - 0.6, tg: [0, WY0 + 11.5, OPP.z], d: 84, az: -1.5, el: 5, dn: -2.5 },
  { t: T.b12 + 1.6, tg: [MYD.x + 0.8, 1.35, MYD.z + 0.25], d: 6.8, az: 12, el: 19, dn: 9, mv: 1 },      // back down at your desk: five shakes, five charts
  { t: T.but12, tg: [MYD.x + 0.65, 1.35, MYD.z + 0.25], d: 6.6, az: 8, el: 19, dn: 9 },
  { t: T.b13 - 0.05, tg: [MYD.x + 0.55, 1.35, MYD.z + 0.25], d: 6.5, az: 6, el: 19, dn: 9 },
  { t: T.b13 + 1.6, tg: [MYD.x + 0.5, 0.6, MYD.z - 0.5], d: 17, az: 12, el: 34, dn: 13, mv: 1 },          // dusk: the office empties round you
  { t: DUR + 0.4, tg: [MYD.x + 0.5, 0.6, MYD.z - 0.5], d: 19.5, az: 15, el: 36, dn: 13 },
];
for (let i = 1; i < CAM.length; i++) if (CAM[i].t <= CAM[i - 1].t) throw new Error('camera keys out of order at ' + i);
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u * (3 - 2 * u); else if (b.mv === 3) u = 1 - (1 - u) * (1 - u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const d = lerp(a.d, b.d, u), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.010 * d, Math.sin(t * 1.3 + 1) * 0.007 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 1.2), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, labels, panels)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null, brdEl = null, wrdEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl && e !== brdEl && e !== wrdEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }      // screen positions are written as if there were no banner
let YMIN = SH ? 700 : 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);   // a label pinned to a point in the world (never under the captions)
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));
const chunks = [];
{
  let clause = []; let si = 0;
  const flush = () => { const n = clause.length; if (!n) return; const k = Math.ceil(n / 3); let i = 0; for (let c = 0; c < k; c++) { const size = Math.ceil((n - i) / (k - c)); chunks.push({ ws: clause.slice(i, i + size) }); i += size; } clause = []; };
  for (const w of TIM.words) { if (w.si !== si) { flush(); si = w.si; } clause.push(w); if (/[.,?!:]$/.test(w.t)) flush(); }
  flush();
  chunks.forEach(c => { c.s = c.ws[0].s - 0.07; c.e = c.ws[c.ws.length - 1].e; });
  chunks[0].s = -1;                                              // the first words are on the cover frame
  chunks.forEach(c => { const j = Math.round(c.s / 8) * 8; if (j > 0 && Math.abs(c.s - j) < 0.03) c.s = j - 0.1; });     // a caption that would change right on a 240-frame segment join moves 3 frames earlier (qa.py reads a change there as a join that jumps)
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
// this episode's own pieces: the answer triangles, the device labels with their stamps, the die board, the two rows of five
{ const st = document.createElement('style'); st.textContent = `
.tri{z-index:4;width:236px;height:142px;}
.tri .o{position:absolute;left:-12px;right:-12px;top:-8px;bottom:-14px;background:#0B0E22;clip-path:polygon(0 0,100% 0,50% 100%);}
.tri .b{position:absolute;inset:0;background:#2446C8;clip-path:polygon(0 0,100% 0,50% 100%);}
.tri span{position:absolute;left:0;right:0;top:17px;text-align:center;font:800 27px/1.02 'Figtree',sans-serif;color:#fff;white-space:pre;letter-spacing:.02em;}
.tri.me .o{background:#F7A600;}
.dv{z-index:3;text-align:center;}
.dv .l{display:inline-block;font:700 21px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#fff;background:rgba(8,10,26,.8);border:1.5px solid rgba(255,255,255,.45);padding:11px 16px 10px;border-radius:12px;}
.dv .s{display:block;width:max-content;margin:10px auto 0;font:900 46px/1 'Figtree',sans-serif;letter-spacing:.05em;padding:8px 18px 5px;border:5px solid currentColor;border-radius:14px;opacity:0;transform:rotate(-8deg);}
.dv .s.no{color:#FF6B5B;background:rgba(44,8,8,.82);} .dv .s.yes{color:#3BE08E;background:rgba(4,40,22,.84);}
.dieb{width:880px;box-sizing:border-box;padding:26px 30px 24px;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:30px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.dieb .t{text-align:center;font:700 22px/1 'Inter',sans-serif;letter-spacing:.3em;text-transform:uppercase;color:#FFD27A;}
.dieb .r{display:flex;align-items:center;margin-top:16px;opacity:.18;}
.dieb .r b{width:84px;font:800 54px/1 'JBM',monospace;letter-spacing:-2px;color:#fff;text-align:right;margin-right:22px;}
.dieb .r .g{flex:none;width:520px;}
.dieb .r i{display:inline-block;width:40px;height:30px;margin:0 6px 0 0;clip-path:polygon(0 0,100% 0,50% 100%);background:rgba(255,255,255,.14);}
.dieb .r em{font-style:normal;font:800 30px/1 'Figtree',sans-serif;letter-spacing:.04em;color:#fff;}
.dieb .r.y i.on{background:#2FD27F;} .dieb .r.n i.on{background:#FF5A4E;} .dieb .r.a i.on{background:#F7A600;}
.dieb .r.y em{color:#3BE08E;} .dieb .r.n em{color:#FF6B5B;} .dieb .r.a em{color:#FFC84A;}
.dieb .f{margin-top:20px;padding-top:18px;border-top:2px solid rgba(255,225,160,.3);text-align:center;font:700 30px/1.2 'Figtree',sans-serif;color:#fff;opacity:0;}
.dieb .f b{font:800 44px/1 'JBM',monospace;color:#3BE08E;margin:0 6px;vertical-align:-3px;}
.dieb .f .p{display:inline-block;margin-left:16px;vertical-align:-5px;}
.dieb .f .p i{display:inline-block;width:30px;height:30px;margin:0 5px;border-radius:50%;border:3px solid rgba(255,255,255,.7);box-sizing:border-box;}
.dieb .f .p i.g{background:#2FD27F;border-color:#2FD27F;} .dieb .f .p i.r{background:#FF5A4E;border-color:#FF5A4E;}
.strip.two.mine .f{color:#fff;} .strip.two.mine .f b{color:#FFC84A;}
.strip.two.mine .d i{width:64px;height:64px;}
.strip.two.mine .d i.y{background:#2FD27F;border-color:#2FD27F;} .strip.two.mine .d i.n{background:#FF5A4E;border-color:#FF5A4E;} .strip.two.mine .d i.a{background:#7A7E90;border-color:#7A7E90;box-shadow:none;}
.board .row .yes{display:inline-block;margin-left:14px;font:900 50px/1 'Figtree',sans-serif;color:#06281A;background:#3BE08E;padding:6px 16px 4px;border-radius:12px;vertical-align:4px;}
`; document.head.appendChild(st); }
const triEl = (txt, me) => mk('tri' + (me ? ' me' : ''), `<div class="o"></div><div class="b"></div><span>${txt}</span>`);
const subChip = !BAN && !BRD && !WRD && TIM.sub ? mk('chip', TIM.sub) : null;
const youTag = mk('tag am', 'you');
const myA = triEl('ASK AGAIN\nLATER', true), myB = triEl('SIGNS POINT\nTO YES', true);
const coTri = BEAT.map(([k, s]) => triEl(s, false));
const chipA = mk('chip am', 'same thing · every trade');
const dieB = mk('dieb', '<div class="t">20 answers · one die</div>' +
  [['y', 10, 'YES'], ['n', 5, 'NO'], ['a', 5, 'ASK AGAIN']].map(([c, n, s]) => `<div class="r ${c}"><b>${n}</b><span class="g">${'<i></i>'.repeat(n)}</span><em>${s}</em></div>`).join('') +
  '<div class="f">asked again when it says so: yes<b>2</b>times in<b>3</b><span class="p"><i></i><i></i><i></i></span></div>');
const dieRows = [...dieB.querySelectorAll('.r')], dieTris = dieRows.map(r => [...r.querySelectorAll('i')]), dieF = dieB.querySelector('.f'), dieP = [...dieB.querySelectorAll('.f .p i')];
const dvEl = k => mk('dv', `<div class="l">${{ laptop: 'the group chat', monitor: 'the chart', phone: 'a video' }[k]}</div><div class="s ${k === 'laptop' ? 'yes' : 'no'}">${k === 'laptop' ? 'YES' : 'NO'}</div>`);
const DV = { laptop: dvEl('laptop'), monitor: dvEl('monitor'), phone: dvEl('phone') };
const DVS = { laptop: DV.laptop.querySelector('.s'), monitor: DV.monitor.querySelector('.s'), phone: DV.phone.querySelector('.s') };
const rehookChip = mk('chip am', 'it feels like proof');
const coinChip = mk('chip', 'each one <b>·</b> a coin flip');
const towerTag = mk('tag am', '100 traders · same habit');
const tallB = mk('board', '<div class="t">100 traders · up to 5 asks each</div><div class="row"><b>97</b>in 100 hear<span class="yes">YES</span></div><div class="src">when every answer is a coin flip · exact odds 31 in 32</div>');
const rowsEl = mk('strip two mine', '<div class="rw"><span>a toy · 5 shakes</span><div class="d">' + '<i></i>'.repeat(5) + '</div></div><div class="rw"><span>a trade · 5 charts</span><div class="d">' + '<i></i>'.repeat(5) + '</div></div><div class="f">same odds: a yes <b>31</b> times in <b>32</b></div>');
const rRows = [...rowsEl.querySelectorAll('.d')].map(d => [...d.children]), rF = rowsEl.querySelector('.f');
const SHAKE_ANS = ['a', 'n', 'a', 'n', 'y'], CHART_ANS = ['n', 'n', 'n', 'n', 'y'];
const SHAKE_T = SHAKES.slice(2).map(s => s[0] + 0.2), PAGE_T = [0, 1, 2, 3, 4].map(k => T.trust2 - 0.1 + k * (T.chart12 + 0.15 - (T.trust2 - 0.1)) / 4);
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '') + (LS.point ? `<div class="p"><div><b>${LS.point[0]}</b><span>${LS.point[1]}</span></div></div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null, lPt = lcard ? lcard.querySelector('.p') : null;
let PT_H = 0;                                                         // the pointer foot's full height, measured once the fonts are in
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px';
    if (lPt) { const b = lPt.querySelector('b'), sp = lPt.querySelector('span'); if (b.scrollWidth > 820) b.style.fontSize = (46 * 820 / b.scrollWidth).toFixed(1) + 'px'; if (sp.scrollWidth > 820) sp.style.fontSize = (31 * 820 / sp.scrollWidth).toFixed(1) + 'px'; PT_H = lPt.firstChild.offsetHeight; lPt.style.height = '0px'; } }
}
const foot = document.getElementById('foot');
foot.textContent = 'The die: 10 yes, 5 no, 5 ask again (Wikipedia, Mental Floss). Exact odds; each source a coin flip.\nAn illustration of how chance works, not a trading rule. Not financial advice.';
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

function updateUI(t) {
  SH = shAt(t); YMIN = SH0 ? 540 + 160 * SH / SH0 : 540;
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.7, 0.01, 0.3), 1);
  const bp = ballAt(t);
  putW(youTag, proj(YOU.x, 2.35, YOU.z), win(t, -1, T.answers + 0.2, 0.01, 0.2), 1);
  // your two answers in the hook, and the six that pop round the office at 1.5 s
  putW(myA, proj(bp[0], bp[1] + 0.55, bp[2]), win(t, T.my1, T.my2 - 0.45, 0.08, 0.2), pop(t, T.my1) * 0.86);
  putW(myB, proj(bp[0], bp[1] + 0.55, bp[2]), win(t, T.my2, T.trade + 0.3, 0.08, 0.25), pop(t, T.my2) * (1 + 0.06 * win(t, T.my2, T.my2 + 0.3, 0.05, 0.2)));
  BEAT.forEach(([k], j) => { const c = CO[k]; putW(coTri[j], proj(c.x, 2.55, c.z), win(t, c.beat, T.answers + 0.35, 0.06, 0.3), pop(t, c.beat) * 0.8); });
  put(chipA, W / 2, 472, win(t, T.trade + 0.05, T.how + 0.5, 0.2, 0.2), pop(t, T.trade + 0.05));
  // the die board: three rows fill as the faces light, then "2 in 3"
  { const o = win(t, T.ten - 0.15, T.b7 + 0.1, 0.25, 0.3);
    const rowOn = [T.ten - 0.1, T.five4 - 0.05, T.ask5 - 0.08];
    dieRows.forEach((r, k) => { r.style.opacity = (0.18 + 0.82 * seg(t, rowOn[k], rowOn[k] + 0.25)).toFixed(2); });
    let idx = [0, 0, 0]; FACE.forEach((c, f) => { const row = c === 'Y' ? 0 : c === 'N' ? 1 : 2, i = idx[row]++; setCls(dieTris[row][i], t >= FACE_T[f] ? 'on' : ''); });
    dieRows[2].style.filter = t > T.ends ? `saturate(${(1 - 0.8 * seg(t, T.ends, T.ends + 0.5)).toFixed(2)})` : '';
    dieF.style.opacity = seg(t, T.b6 + 0.1, T.b6 + 0.4).toFixed(2);
    const PT = [T.yes6, T.two + 0.05, T.three6 + 0.05]; dieP.forEach((e, i) => setCls(e, t < PT[i] ? '' : i < 2 ? 'g' : 'r'));
    put(dieB, W / 2, 1330, o, pop(t, T.ten - 0.15)); }
  // your three sources, each with its answer
  { const lbl = (k, p, t0, st, y) => { putW(DV[k], proj(p[0], y, p[2]), win(t, t0, T.crane + 0.2, 0.2, 0.25), pop(t, t0)); const u = seg(t, st, st + 0.22); DVS[k].style.opacity = u.toFixed(2); DVS[k].style.transform = `rotate(-8deg) scale(${(1.6 - 0.6 * eo(u)).toFixed(3)})`; };
    lbl('laptop', DEV.laptop, T.chat, T.yes9, 1.74); lbl('monitor', DEV.monitor, T.chart, T.no8 + 0.05, 2.06); lbl('phone', DEV.phone, T.video, T.next + 0.35, 1.74); }
  put(rehookChip, W / 2, 412, win(t, T.proof - 0.1, T.b10 + 0.1, 0.18, 0.2), pop(t, T.proof - 0.1));
  put(coinChip, W / 2, 472, win(t, T.none + 0.35, T.crane + 0.3, 0.2, 0.25), pop(t, T.none + 0.35));
  // the tower across the street
  putW(towerTag, proj(0, WY0 + 29, OPP.z), win(t, T.wave0 + 0.2, T.n97 - 0.2, 0.2, 0.2), pop(t, T.wave0 + 0.2));
  put(tallB, W / 2, 1420, win(t, T.n97 - 0.1, T.b12 + 0.35, 0.2, 0.25), pop(t, T.n97 - 0.1) * (1 + 0.05 * win(t, T.n97 + 0.1, T.n97 + 0.4, 0.08, 0.2)));
  // five shakes of a toy, five charts of a trade
  { const o = win(t, T.ball12 - 0.25, T.b13 - 0.1, 0.22, 0.25);
    rRows[0].forEach((e, i) => setCls(e, t < SHAKE_T[i] ? '' : SHAKE_ANS[i])); rRows[1].forEach((e, i) => setCls(e, t < PAGE_T[i] ? '' : CHART_ANS[i]));
    rF.style.opacity = seg(t, T.chart12 + 0.3, T.chart12 + 0.6).toFixed(2); place(rowsEl, W / 2, 760, o, pop(t, T.ball12 - 0.25)); }
  // the last card
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`;
    if (lPt) { const q = eo(seg(t, T.point, T.point + 0.4)); lPt.style.height = (PT_H * q).toFixed(1) + 'px'; lPt.style.marginTop = (30 * q).toFixed(1) + 'px'; lPt.style.marginBottom = (-40 * q).toFixed(1) + 'px'; lPt.firstChild.style.opacity = seg(t, T.point + 0.12, T.point + 0.45).toFixed(3); }   // the pointer card: the amber foot opens under the check line
    put(lcard, W / 2, 900, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
const tmpV = new THREE.Vector3(), upY = new THREE.Vector3(0, 1, 0);
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  WIN_LIT.emissiveIntensity = 0.9 * night;

  // screens: a spreadsheet until the turn, then a chart (it runs out from your desk); dark at dusk, one by one
  for (const d of DESK) { if (d.mine) continue; const m = d.scr.material, tf = T.trade + d.flip;
    const off = t > d.off, map = off ? null : (t < tf ? SHEET : CHART); if (m.map !== map) { m.map = map; m.needsUpdate = true; }
    const fl = win(t, tf, tf + 0.18, 0.04, 0.14); if (off) m.color.copy(OFFC); else m.color.setRGB(1 + 0.6 * fl, 1 + 0.6 * fl, 1 + 0.6 * fl); }
  // yours
  { const page = PAGE_T.reduce((a, pt, i) => t >= pt ? i : a, -1);
    drawMy('monitor', t < T.trade ? 'sheet' : t < T.chart - 0.05 ? 'chart' : t < T.no8 + 0.05 ? 'chart' : t < T.none + 0.05 ? 'no' : t < T.crane + 0.4 ? 'static:' + Math.floor(t * 12) % 3 : t < T.trust2 - 0.1 ? 'chart' : page >= 0 && t < T.b13 + 0.9 ? 'page:' + page : t < DUR ? 'chart' : 'chart');
    drawMy('phone', t < T.video - 0.05 ? 'off' : t < T.next + 0.35 ? 'video' : t < T.none + 0.2 ? 'no' : t < T.crane + 0.4 ? 'static:' + (Math.floor(t * 12) + 1) % 3 : 'off');
    drawMy('laptop', t < T.chat - 0.05 ? 'off' : t < T.yes9 ? 'chat' : t < T.none + 0.35 ? 'yes' : t < T.crane + 0.4 ? 'static:' + (Math.floor(t * 12) + 2) % 3 : 'off');
    const lit = k => { const m = myScr[k].material, st = MY[k].st, f = st.startsWith('page') ? win(t, PAGE_T[Math.max(0, +st.split(':')[1])], PAGE_T[Math.max(0, +st.split(':')[1])] + 0.15, 0.03, 0.12) : 0; m.color.setRGB(1 + 0.5 * f, 1 + 0.5 * f, 1 + 0.5 * f); };
    lit('monitor'); lit('phone'); lit('laptop'); }

  // coworkers at their desks (typing, a little bob); at dusk they leave
  for (const c of CO) { const gone = seg(t, c.leave, c.leave + 0.6); c.g.visible = gone < 0.99; if (!c.g.visible) continue;
    const typing = Math.abs(Math.sin(t * 6 + c.ph)) * 0.02, lift = c.beat ? win(t, c.beat - 0.1, T.answers + 0.3, 0.12, 0.3) : 0;
    c.g.position.set(c.x - 1.6 * eio(gone), typing + 0.05 * lift, c.z + 1.2 * eio(gone)); c.g.rotation.y = Math.PI / 2 + 1.2 * gone; c.g.scale.setScalar((1 - gone) * (c.g.userData.s0 ?? (c.g.userData.s0 = c.g.scale.x))); c.g.rotation.z = -0.06 * lift; }
  WALK.forEach((w, i) => { const [x, z, ry] = walkPos(w, t), dusk = seg(t, T.b13 + 0.3 + i * 0.35, T.b13 + 0.9 + i * 0.35); w.g.visible = dusk < 0.99; w.g.position.set(x, Math.abs(Math.sin(t * 7 + w.ph)) * 0.08, z); w.g.rotation.y = ry; w.g.rotation.z = -0.05; w.g.scale.setScalar(1 - dusk); });
  { let ci = 0; WALK.forEach(w => { if (!w.cup) return; const m = cups[ci++]; m.visible = w.g.visible; const a = w.g.rotation.y; m.position.set(w.g.position.x + Math.cos(a) * 0.42 - Math.sin(a) * 0.2, 1.18 + w.g.position.y, w.g.position.z - Math.sin(a) * 0.42 - Math.cos(a) * 0.2); m.scale.setScalar(1.3 * (1 - (1 - w.g.scale.x))); }); }
  CHAT.forEach((c, i) => { const gone = seg(t, T.b13 + 0.6 + i * 0.4, T.b13 + 1.2 + i * 0.4); c.g.visible = gone < 0.99; c.g.position.y = Math.abs(Math.sin(t * 2.2 + c.ph)) * 0.03; c.g.scale.setScalar(1 - gone); });

  // you and the ball
  const bp = ballAt(t), held = bp[3];
  youG.rotation.y = Math.PI / 2 + 0.35 * win(t, T.next - 0.2, T.rehook + 0.2, 0.3, 0.3) - 0.25 * win(t, T.b8 - 0.1, T.next - 0.3, 0.3, 0.3);      // you turn to ask the next one
  const hop = win(t, T.yes9, T.yes9 + 0.45, 0.08, 0.3); youG.position.y = 0.12 * Math.sin(Math.PI * seg(t, T.yes9, T.yes9 + 0.42));
  youG.scale.set(1 + 0.06 * hop, 1 - 0.05 * hop + 0.05 * hop, 1 + 0.06 * hop);
  YOU_MAT.emissiveIntensity = 0.12 + 0.5 * night; youLight.intensity = 22 * night; armM.material.emissiveIntensity = YOU_MAT.emissiveIntensity;
  youRing.scale.setScalar(1.0 + 0.08 * Math.sin(t * 5)); youRing.material.opacity = 0.85 * (1 - 0.6 * win(t, T.dieUp, T.dieDown, 0.3, 0.3));
  const dieOn = win(t, T.dieUp, T.dieDown + 0.4, 0.5, 0.5), inBall = 1 - seg(t, T.dieUp, T.dieUp + 0.55);
  ballG.visible = true; ballG.position.set(bp[0], bp[1] + youG.position.y * held, bp[2]);
  ballG.rotation.set(held * 0.3 - 0.4 * (1 - held) + Math.sin(t * 3) * 0.05 * held, -0.5 + 0.5 * held + Math.sin(t * 1.7) * 0.06, 0);
  ballG.scale.setScalar(BALL_S * (1 + 0.2 * win(t, T.how + 0.2, T.dieUp + 0.2, 0.3, 0.3)));
  ballGlow.material.opacity = 0.9 * win(t, T.how + 0.3, T.dieUp + 0.5, 0.3, 0.4) + 0.5 * night * held;
  { const sh = SHOULDER, v = tmpV.set(bp[0] - sh[0], bp[1] + youG.position.y - sh[1] - 0.06, bp[2] - sh[2]), L = v.length(); armM.visible = held > 0.02; handM.visible = armM.visible;
    armM.position.set(sh[0], sh[1] + youG.position.y, sh[2]); armM.quaternion.setFromUnitVectors(upY, v.clone().normalize()); armM.scale.set(1, Math.max(0.01, L * held), 1);
    handM.position.set(lerp(sh[0], bp[0], held), lerp(sh[1] + youG.position.y, bp[1] + youG.position.y - 0.12, held), lerp(sh[2], bp[2], held)); }
  // the die and its blue liquid
  dieMesh.visible = liquid.visible = dieOn > 0.001;
  if (dieMesh.visible) {
    const grow = eo(seg(t, T.dieUp, T.dieUp + 0.8)), sink = eio(seg(t, T.dieDown, T.dieDown + 0.55)), k = grow * (1 - sink);
    const cx = lerp(BALL_DESK[0], DIE_C[0], k), cy = lerp(BALL_DESK[1], DIE_C[1], k) + Math.sin(t * 1.6) * 0.05 * k, cz = lerp(BALL_DESK[2], DIE_C[2], k);
    dieMesh.position.set(cx, cy, cz); dieMesh.scale.setScalar(Math.max(0.02, DIE_R * k));
    dieMesh.rotation.set(0.45 + t * 0.31, t * 0.52, 0.2 + t * 0.12);
    liquid.position.set(cx, cy, cz); liquid.scale.setScalar(Math.max(0.02, DIE_R * 1.45 * k)); liquid.material.opacity = 0.34 * (1 - seg(t, T.ten + 0.1, T.ten + 0.9)) * (1 - sink) + 0.06 * k;
    paintDie(t);
  }
  yesGlow.material.opacity = 0.85 * win(t, T.yes9, T.none + 0.1, 0.1, 0.4) * (0.75 + 0.25 * Math.sin(t * 9)); yesGlow.scale.setScalar(1.5 + 0.5 * win(t, T.proof - 0.1, T.proof + 0.5, 0.1, 0.4));
  // the coins
  for (const c of COINS) { const on = win(t, c.t0, T.crane + 0.5, 0.3, 0.3); c.m.visible = on > 0.01; if (!c.m.visible) continue; c.m.position.set(c.x, c.y + 0.06 * Math.sin(Math.PI * seg(t, c.t0, c.t0 + 0.5)) + Math.sin(t * 3 + c.x) * 0.015, c.z); c.m.rotation.set(Math.PI / 2 + (t - c.t0) * 9.5, 0.35, 0); c.m.scale.setScalar(on * c.r); }
  // the tower across the street: a hundred searches
  for (let i = 0; i < WINS.length; i++) { const [st, u] = winState(WINS[i], t), g = st === 'ask' ? 0.6 + 0.4 * Math.sin(u * Math.PI) : 1;
    if (st === 'idle') _c.set(night > 0.5 ? 0x8A7A50 : 0x4A6280); else if (st === 'ask') _c.setRGB(0.97 * g, 0.65 * g, 0.0); else if (st === 'no') _c.setRGB(1.0, 0.33, 0.28); else if (st === 'yes') _c.setRGB(0.18, 0.86, 0.5); else _c.setRGB(0.75, 0.22, 0.2);
    if (t > T.b13) _c.lerp(new THREE.Color(0x8A7A50), 0.6 * seg(t, T.b13, T.b13 + 2)); winMesh.setColorAt(i, _c); }
  winMesh.instanceColor.needsUpdate = true;

  setCamera(t);
  dome.position.copy(camera.position); stars.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(150, Math.max(14, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 340, camTg.y + sd[1] * 340, camTg.z + sd[2] * 340);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[-23.3, 23.3, ZB - 0.3, ZB + 0.3, -1, WALL_H + 0.2, 'back windows'], [XL - 0.3, XL + 0.3, ZB, 18.3, -1, WALL_H + 0.2, 'left windows'], [-24, 24, -14.5, 18.5, -90, 0.05, 'floor / building'],
    [-OPP.w / 2, OPP.w / 2, OPP.z - OPP.d, OPP.z, GROUND_Y, OPP.top + 3.5, 'tower opposite']];
  for (const d of DESK) boxes.push([d.x - 1.4, d.x + 1.4, d.z - 0.55, d.z + 0.5, 0, 1.95, 'desk ' + d.x + ',' + d.z]);
  for (const c of CO) boxes.push([c.x - 0.4, c.x + 0.4, c.z - 0.4, c.z + 0.4, 0, 1.8, 'coworker']);
  boxes.push([YOU.x - 0.45, YOU.x + 0.45, YOU.z - 0.45, YOU.z + 0.45, 0, 1.85, 'you']);
  for (const [x, z] of [[-16.5, -5.5], [16.5, -5.5], [-16.5, 9.5], [16.5, 9.5]]) boxes.push([x - 0.4, x + 0.4, z - 0.4, z + 0.4, 0, WALL_H, 'column']);
  for (const [x, z, w, d, top] of SKYL) boxes.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2, GROUND_Y, top + 3, 'skyline']);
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', sent: TIM.sentences.map(s => s.s),
  shakes: SHAKES.map(([t0, n]) => [r3(t0), n]), beat: BEAT.map(([k]) => r3(CO[k].beat)), my: [T.my1, T.my2].map(r3),
  flips: DESK.filter(d => !d.mine).map(d => r3(T.trade + d.flip)).sort((a, b) => a - b), faces: FACE.map((c, f) => [r3(FACE_T[f]), c]).sort((a, b) => a[0] - b[0]),
  pips: [T.yes6, T.two + 0.05, T.three6 + 0.05].map(r3), devices: [T.chart, T.video, T.chat].map(r3), stamps: [[r3(T.no8 + 0.05), 'N'], [r3(T.next + 0.35), 'N'], [r3(T.yes9), 'Y']],
  coins: COINS.map(c => r3(c.t0)), wins: WINS.map(w => { const out = []; for (let k = 0; k < w.s.length; k++) out.push([r3(w.t0 + k * w.step), w.s[k]]); return out; }).flat().sort((a, b) => a[0] - b[0]),
  shakeAns: SHAKE_T.map((t, i) => [r3(t), SHAKE_ANS[i]]), pages: PAGE_T.map((t, i) => [r3(t), CHART_ANS[i]]), offs: DESK.filter(d => !d.mine).map(d => r3(d.off)).sort((a, b) => a - b) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 27px Figtree', '900 46px Figtree', '800 30px Figtree', '800 54px JBM', '800 44px JBM', '800 30px JBM', '800 118px JBM', '700 22px Inter', '700 21px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '900 50px Figtree', '800 46px Figtree', '700 31px Figtree', '700 23px Inter', '500 19px Inter'].map(f => document.fonts.load(f)))).then(() => {
  ['Figtree'].forEach(() => {}); fitHook(); renderAt(0); window.__ready = true; });
