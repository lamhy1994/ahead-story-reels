// Picked for Luck (episode 115, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a wedding-chapel street in Las Vegas on 7-7-07, golden hour into neon night. The picture changes meaning,
// not place: at the turn the chapel's roadside sign flips from the date 7·7·07 to your sell order at 8,888, the casino's slot sign lands
// 7-7-7, the hearts and the orders come up as panels, and at the rehook the camera cranes up to the dark tower of the big firms that
// ignore the eights, where the coins go.
import * as THREE from 'three';
import { SKIN, MAT, rng, GB, person, palm, COIN, GOLD } from './kit.js';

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
const R = rng(20270101);
const OPEN = Object.assign({ words: 'record', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
// text: banner / board / word are kept from the engine (unused here: OPEN text = captions).
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, WRD = OPEN.text === 'word' ? (TIM.word || null) : null;
const SH0 = (BAN || BRD || WRD) ? 160 : 0; let SH = SH0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                                       // the second line of couples floods in
  busiest: wt(1, 'busiest'), wedding: wt(1, 'wedding'), ever: wt(1, 'ever'), s1: wt(1, 'seven', 0), s3: wt(1, 'seven', 2),
  turn: S(2) - 0.05, same: wt(2, 'same') - 0.1, trade: wt(2, 'trade') - 0.1,                         // the turn: the date becomes your order
  why: S(3) - 0.05,
  b4: S(4) - 0.05, luck: wt(4, 'luck:') - 0.1, three: wt(4, 'three') - 0.1, jackpot: wt(4, 'jackpot') - 0.1,
  b5: S(5) - 0.05, dutch: wt(5, 'dutch') - 0.1, special: wt(5, 'special') - 0.1, ended: wt(5, 'ended') - 0.1, often: wt(5, 'often') - 0.1,
  b6: S(6) - 0.05, taiwan: wt(6, 'taiwan') - 0.1, orders: wt(6, 'orders') - 0.1, eight: wt(6, 'eight') - 0.1, four: wt(6, 'four') - 0.1,
  rehook: S(7) - 0.05, firms: wt(7, 'firms') - 0.1, ignored: wt(7, 'ignored') - 0.1, money: wt(7, 'money') - 0.1, didnt: wt(7, "didn't") - 0.1,
  b8: S(8) - 0.05, unwatched: wt(8, 'unwatched') - 0.1, bought: wt(8, 'bought') - 0.1, wrong: wt(8, 'wrong') - 0.1,
  b9: S(9) - 0.05, superst: wt(9, 'superstitious') - 0.1, thousand: wt(9, 'thousand') - 0.1, year: wt(9, 'year') - 0.1,
  b10: S(10) - 0.05, smile: wt(10, 'smile') - 0.1, couple: wt(10, 'couple') - 0.1, sevens: wt(10, 'sevens') - 0.1, then: wt(10, 'then') - 0.08, price: wt(10, 'price') - 0.1, eights: wt(10, 'eights') - 0.1,
  b11: S(11) - 0.05, maybe1: wt(11, 'maybe', 0) - 0.1, never: wt(11, 'never') - 0.1, maybe2: wt(11, 'maybe', 1) - 0.1, letting: wt(11, 'letting') - 0.1,
  end: E(11),                                                                                       // the last word ends here; the rest is the hold on the last card
};
T.use = T.end + 0.3;
if (TIM.lesson && TIM.lesson.point) T.point = T.use + 1.0;          // the pointer card: the amber foot of the last card opens 1 s after the check line (SKILL.md §0)
T.wordOut = E(1) + 0.1;
const shAt = t => WRD ? SH0 * (1 - eio(seg(t, T.wordOut, T.wordOut + 0.45))) : SH0;
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 120, 700);
const camera = new THREE.PerspectiveCamera(40, W / H, 0.5, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  NIGHT: P(0x070B24, 0x141C4B, 0x3A2F6A, 0x262A5E, 0xB4C2FF, 1.9, 0x5567C4, 0x3A3048, 1.5, 1, 1, 200, 42, 0xFFF4D6, 30),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFD08A, 3.3, 0xE8D8BC, 0xC08A55, 1.65, 0, 0.05, 210, 30, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.5, 0xA98AC0, 0x8A5A44, 1.25, 0.12, 0.45, 222, 9, 0xFFB060, 50),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.7, 0x5A62B0, 0x3A2A40, 1.2, 0.65, 0.85, 210, 36, 0xFFF4D6, 30),
};
// golden hour on the street while the couples queue; sunset when the big firms come up; neon night for the last line
const SKY = [[0, 'GOLDEN'], [T.b6, 'GOLDEN'], [T.rehook + 1.4, 'SUNSET'], [T.b9, 'SUNSET'], [T.b10 + 1.2, 'DUSK'], [T.b11 + 0.3, 'DUSK'], [T.b11 + 2.0, 'NIGHT'], [DUR + 1, 'NIGHT']];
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
const GLOW = radial('rgba(255,255,255,0.85)', 'rgba(255,255,255,0)');
const glowSprite = (col, x, y, z, s) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); sp.position.set(x, y, z); sp.scale.setScalar(s); scene.add(sp); return sp; };

// ───────────────────────── the street: a strip of wedding chapels along x; the chapel's door faces +z, the camera works from the street (z > -4.5)
const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xD9C7A8 })); ground.receiveShadow = true; scene.add(ground);
const world = new GB();
world.box(400, 0.02, 9.0, 0x4A4C55, 0, 0.01, 0);                                                    // the road
for (let i = -40; i <= 40; i++) world.box(2.2, 0.025, 0.16, 0xF2E6C8, i * 5, 0.02, 0);                // centre dashes
world.box(400, 0.12, 5.2, 0xE8E0D0, 0, 0.06, -7.1); world.box(400, 0.14, 0.24, 0xBFB6A6, 0, 0.07, -4.5);   // chapel-side pavement and its kerb
world.box(400, 0.12, 5.0, 0xE8E0D0, 0, 0.06, 7.0); world.box(400, 0.14, 0.24, 0xBFB6A6, 0, 0.07, 4.5);     // the far pavement
for (let i = -60; i <= 60; i++) { world.box(0.05, 0.005, 5.2, 0xD6CCBA, i * 1.6, 0.125, -7.1); world.box(0.05, 0.005, 5.0, 0xD6CCBA, i * 1.6, 0.125, 7.0); }
// the red carpet from the door to the kerb
world.box(1.7, 0.05, 5.4, 0xC4213A, 0, 0.15, -7.3); world.box(1.84, 0.04, 5.5, 0xF2C14E, 0, 0.13, -7.3);
for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { world.cyl(0.05, 0.06, 0.9, 6, 0xE8C25A, s * 1.15, 0.55, -5.0 - k * 1.45); world.ball(0.09, 0, 0xF2D27A, s * 1.15, 1.02, -5.0 - k * 1.45); }   // rope posts
// the chapel: white walls, a pink gable roof, a steeple with a heart, arched windows, an awning over the door
const CHZ = -10.0;
world.box(8.4, 4.6, 7.2, 0xF8F4EC, 0, 2.3, CHZ - 3.6);
world.box(8.6, 0.3, 7.4, 0xE9DCCB, 0, 0.15, CHZ - 3.6);
{ const roof = new THREE.Shape(); roof.moveTo(-4.7, 0); roof.lineTo(4.7, 0); roof.lineTo(0, 2.7); roof.lineTo(-4.7, 0);
  const rg = new THREE.ExtrudeGeometry(roof, { depth: 7.8, bevelEnabled: false }); rg.translate(0, 4.6, CHZ - 7.5); world.add(rg, 0xF2A9B8); }
world.box(8.2, 2.5, 0.1, 0xFBF7F0, 0, 5.75, CHZ + 0.05);                                            // the gable front (the sign hangs on it)
world.box(1.5, 2.3, 1.5, 0xFBF7F0, 0, 8.3, CHZ - 1.3); world.cone(1.15, 2.9, 4, 0xF2A9B8, 0, 10.9, CHZ - 1.3, 0, Math.PI / 4, 0);
world.ball(0.32, 1, 0xE8243F, -0.2, 12.75, CHZ - 1.3); world.ball(0.32, 1, 0xE8243F, 0.2, 12.75, CHZ - 1.3); world.cone(0.42, 0.55, 4, 0xE8243F, 0, 12.4, CHZ - 1.3, Math.PI, Math.PI / 4, 0);   // the heart on top
world.box(2.1, 3.0, 0.2, 0xFBF7F0, 0, 1.5, CHZ + 0.08); world.box(1.6, 2.6, 0.16, 0x7A4A32, 0, 1.3, CHZ + 0.14); world.box(0.04, 2.5, 0.05, 0x4A2A1C, 0, 1.3, CHZ + 0.23);   // the door
for (const s of [-1, 1]) { world.box(1.1, 1.9, 0.12, 0xFBF7F0, s * 2.7, 2.3, CHZ + 0.08); world.box(0.8, 1.6, 0.1, 0x9FD3F0, s * 2.7, 2.25, CHZ + 0.12); world.box(0.05, 1.6, 0.04, 0xFBF7F0, s * 2.7, 2.25, CHZ + 0.18); world.box(0.8, 0.05, 0.04, 0xFBF7F0, s * 2.7, 2.4, CHZ + 0.18); }
world.box(3.4, 0.12, 2.2, 0xFFFFFF, 0, 3.15, CHZ + 1.0, -0.12, 0, 0); world.box(3.5, 0.3, 0.12, 0xF2A9B8, 0, 3.0, CHZ + 2.05);   // awning
for (const s of [-1, 1]) world.cyl(0.07, 0.07, 3.0, 6, 0xE8E0D0, s * 1.6, 1.5, CHZ + 2.0);
world.box(2.6, 0.3, 1.0, 0xE9DCCB, 0, 0.15, CHZ + 0.5);                                             // the step
// the roadside sign on its pole, left of the chapel (its face is a canvas, below)
const MQ = [-6.2, 6.6, -6.9];
world.cyl(0.18, 0.22, MQ[1] - 1.2, 8, 0x8A8F9A, MQ[0], (MQ[1] - 1.2) / 2, MQ[2]); world.box(5.0, 3.0, 0.5, 0x2A1838, MQ[0], MQ[1], MQ[2]); world.box(5.2, 0.25, 0.6, 0xF2C14E, MQ[0], MQ[1] + 1.62, MQ[2]); world.box(5.2, 0.25, 0.6, 0xF2C14E, MQ[0], MQ[1] - 1.62, MQ[2]);
world.cone(0.5, 0.9, 5, 0xF2C14E, MQ[0], MQ[1] + 2.25, MQ[2]);
// the casino on the left: deep red with gold trim; its slot sign is a canvas
const SL = [-18.5, 9.8, -11.6];
world.box(17, 17, 18, 0x7A2232, -18.5, 8.5, -21); world.box(17.4, 0.6, 18.4, 0xE8B84A, -18.5, 17.2, -21); world.box(17.4, 0.4, 0.3, 0xE8B84A, -18.5, 4.6, -11.9);
world.box(9.2, 5.6, 0.7, 0x241426, SL[0], SL[1], SL[2] - 0.2); world.box(9.6, 0.35, 0.9, 0xF2C14E, SL[0], SL[1] + 2.95, SL[2] - 0.2); world.box(9.6, 0.35, 0.9, 0xF2C14E, SL[0], SL[1] - 2.95, SL[2] - 0.2);
world.box(6, 0.2, 3.2, 0xF2C14E, -18.5, 3.6, -10.6); for (const s of [-1, 1]) world.cyl(0.12, 0.12, 3.6, 6, 0xE8B84A, -18.5 + s * 2.8, 1.8, -9.2);
world.box(3.0, 3.2, 0.2, 0x2A1A22, -18.5, 1.6, -11.85);
// the hotel on the right (cream, many windows), a souvenir shop between it and the chapel
world.box(14, 15, 12, 0xF0E2C6, 17, 7.5, -24); world.box(14.4, 0.5, 12.4, 0xD8C29A, 17, 15.25, -24);
world.box(5.0, 4.2, 6.0, 0x8FC7C8, 7.2, 2.1, -13.2); world.box(5.2, 0.4, 6.2, 0xF7E9C8, 7.2, 4.4, -13.2); world.box(5.0, 0.12, 1.8, 0xE8524A, 7.2, 2.9, -9.7, -0.25, 0, 0);
for (let k = 0; k < 5; k++) world.box(0.9, 0.12, 1.84, k % 2 ? 0xFFFFFF : 0xE8524A, 5.2 + k * 1.0, 2.92, -9.69, -0.25, 0, 0);
// the far side of the street (behind the camera most of the time): low shops, so the wide shots have a street on both sides
for (let i = 0; i < 10; i++) { const x = -45 + i * 10 + R() * 2, h = 4 + R() * 5; world.box(8.5, h, 8, [0xE8C9A0, 0xC9DDE0, 0xF0D8D8, 0xD8E8C8, 0xE8E0F0][i % 5], x, h / 2, 44); }
// the big firms' tower, far behind on the right: dark glass, cool light
const TW = [30, 0, -40], TWH = 58;
world.box(13, TWH, 13, 0x1A2638, TW[0], TWH / 2, TW[2]); world.box(13.6, 0.8, 13.6, 0x8FA8C8, TW[0], TWH + 0.4, TW[2]);
for (let k = 0; k < 17; k++) world.box(13.2, 0.18, 13.2, 0x3A5478, TW[0], 3 + k * 3.25, TW[2]);
// the skyline behind
for (let i = 0; i < 26; i++) { const x = -120 + i * 9.5 + R() * 3, h = 9 + R() * 22, z = -90 - R() * 50; if (Math.abs(x - TW[0]) < 12) continue; world.box(8 + R() * 6, h, 8 + R() * 6, [0xE6D2BC, 0xD6CCE0, 0xEAD8C6, 0xCCD8E2, 0xF0DCCC][i % 5], x, h / 2, z); }
// palms and street lamps
const PALMS = [];
for (let i = -6; i <= 7; i++) { const x = i * 8.5 - 1; if (Math.abs(x) < 6 || Math.abs(x - MQ[0]) < 2.6 || Math.abs(x - 10.5) < 2) continue; PALMS.push([x, -9.3]); }
for (let i = -8; i <= 8; i++) { const x = i * 8.5 + 3; if (Math.abs(x) < 34) continue; PALMS.push([x, 8.8]); }
for (const [x, z] of PALMS) { const m = palm(6.5 + R() * 1.5, R); m.position.set(x, 0, z); scene.add(m); }
for (let i = -5; i <= 5; i++) { const x = i * 12 + 4; world.cyl(0.08, 0.1, 5.2, 6, 0x5A5E68, x, 2.6, -4.9); world.box(1.2, 0.12, 0.2, 0x5A5E68, x + 0.55, 5.15, -4.9); world.box(0.5, 0.18, 0.34, 0xFFF2C8, x + 1.05, 5.05, -4.9); }
const worldM = world.mesh(); scene.add(worldM);
// windows that light up at dusk: the hotel, the skyline, the tower
const WIN = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 1.1, 0.12), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), 900); WIN.frustumCulled = false; scene.add(WIN);
const WINS = []; { const _m = new THREE.Matrix4(); let n = 0; const add = (x, y, z, ry, warm) => { if (n >= 900) return; _m.makeRotationY(ry); _m.setPosition(x, y, z); WIN.setMatrixAt(n, _m); WINS.push({ warm, ph: R() }); n++; };
  for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) add(17 - 5.6 + c * 2.25, 3.5 + r * 2.0, -17.92, 0, 1);
  for (let r = 0; r < 16; r++) for (let c = 0; c < 4; c++) add(TW[0] - 4.3 + c * 2.85, 4.5 + r * 3.25, TW[2] + 6.58, 0, 0);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) add(-18.5 - 6.6 + c * 2.64, 6.2 + r * 2.3 + (r > 1 ? 7 : 0), -11.95, 0, 1);
  WIN.count = n; }
const _c = new THREE.Color(), _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler();

// ───────────────────────── canvases: the chapel's neon, the roadside sign (date → your order), the casino's slot reels
function canvasPlane(w, h, cw, ch, x, y, z, ry = 0) {
  const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false, transparent: true })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m);
  return { cv, g: cv.getContext('2d'), tx, m };
}
const NEON = canvasPlane(6.0, 1.22, 1024, 208, 0, 5.45, CHZ + 0.38);
function drawNeon(t, night) {
  const g = NEON.g, w = 1024, h = 208; g.clearRect(0, 0, w, h);
  const fl = 0.85 + 0.15 * Math.sin(t * 7.1) * Math.sin(t * 2.3);
  g.font = "800 132px Figtree"; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(255,80,150,' + (0.55 + 0.45 * night) * fl + ')'; g.shadowBlur = 24 + 30 * night;
  g.lineWidth = 10; g.strokeStyle = '#FF4F9A'; g.strokeText('WEDDINGS', w / 2 - 50, h / 2 + 6);
  g.fillStyle = '#FFE3F0'; g.fillText('WEDDINGS', w / 2 - 50, h / 2 + 6);
  g.fillStyle = '#FF3B6E'; g.font = "800 120px Figtree"; g.fillText('♥', w - 105, h / 2 + 8);
  g.shadowBlur = 0; NEON.tx.needsUpdate = true;
}
const SIGN = canvasPlane(4.7, 2.7, 1024, 588, MQ[0], MQ[1], MQ[2] + 0.27);
// what the roadside sign says: the date until the turn; your order (SELL 8,888) after it; the date again for the couple at the end; your order again at "then"
const SIGN_PH = [[-9, 'date'], [T.same + 0.05, 'order'], [T.b10 - 0.3, 'date'], [T.then + 0.05, 'order']];
const signPh = t => { let p = SIGN_PH[0]; for (const q of SIGN_PH) if (t >= q[0]) p = q; return p; };
function drawSign(t, night) {
  const g = SIGN.g, w = 1024, h = 588; const [t0, ph] = signPh(t), wipe = seg(t, t0, t0 + 0.35);
  g.fillStyle = '#1C0F2A'; g.fillRect(0, 0, w, h);
  // bulbs round the edge, chasing
  const nb = 26; for (let side = 0; side < 4; side++) for (let k = 0; k < nb; k++) { const u = (k + 0.5) / nb; let x, y; if (side === 0) { x = u * w; y = 22; } else if (side === 1) { x = w - 22; y = u * h; } else if (side === 2) { x = w - u * w; y = h - 22; } else { x = 22; y = h - u * h; }
    const on = ((k + side * nb + Math.floor(t * 9)) % 3) === 0; g.fillStyle = on ? '#FFF2B0' : '#9A6A2A'; g.beginPath(); g.arc(x, y, on ? 11 : 8, 0, 6.283); g.fill(); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (ph === 'date') {
    g.fillStyle = '#FFD7EA'; g.font = "700 54px Inter"; g.fillText('WEDDINGS TODAY', w / 2, 120);
    g.shadowColor = '#FF4F9A'; g.shadowBlur = 30; g.fillStyle = '#FFFFFF'; g.font = "800 230px Figtree"; g.fillText('7·7·07', w / 2, 345); g.shadowBlur = 0;
  } else {
    g.fillStyle = '#FFE1A0'; g.font = "700 50px Inter"; g.fillText('YOUR SELL ORDER', w / 2, 112);
    g.shadowColor = '#F7A600'; g.shadowBlur = 34; g.fillStyle = '#FFC84A'; g.font = "800 220px JBM"; g.fillText('8,888', w / 2, 330); g.shadowBlur = 0;
    g.fillStyle = 'rgba(255,225,160,.75)'; g.font = "700 40px Inter"; g.fillText('PRICE PICKED FOR LUCK', w / 2, 500);
  }
  if (wipe > 0 && wipe < 1) { const x = wipe * (w + 240) - 120; const gr = g.createLinearGradient(x - 120, 0, x + 120, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,250,230,0.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - 120, 0, 240, h); }
  SIGN.tx.needsUpdate = true;
}
const SLOT = canvasPlane(8.6, 5.0, 1024, 596, SL[0], SL[1], SL[2] + 0.18);
const SYM = ['7', '🍒', 'BAR', '♦', '8', '★'];
// spins: [start, stop of reel 1, 2, 3, result]. Frame 0: already spinning; lands 7-7-7 at beat2; the turn lands 8-8-8; "three sevens" lands 7-7-7 with JACKPOT
const SPINS = [[-1.0, 1.05, 1.3, T.beat2 + 0.05, '777'], [T.same - 0.5, T.same + 0.1, T.same + 0.3, T.same + 0.5, '888'], [T.luck - 0.1, T.three + 0.05, T.three + 0.35, T.jackpot + 0.05, '777'], [T.b10 - 0.4, T.sevens - 0.3, T.sevens - 0.15, T.sevens, '777']];
function reelState(t) { let sp = SPINS[0]; for (const s of SPINS) if (t >= s[0]) sp = s; return sp; }
function drawSlot(t, night) {
  const g = SLOT.g, w = 1024, h = 596, sp = reelState(t);
  g.fillStyle = '#2A1030'; g.fillRect(0, 0, w, h);
  const land = t >= sp[3] ? t - sp[3] : -1, jack = sp[4] === '777' && land >= 0 && land < 2.6, flash = jack ? 0.5 + 0.5 * Math.sin(land * 18) : 0;
  // header
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = jack ? (flash > 0.5 ? '#FFF2B0' : '#FF4F9A') : '#F2C14E'; g.font = "800 92px Figtree"; g.shadowColor = '#FFB020'; g.shadowBlur = jack ? 40 : 16;
  g.fillText(jack ? '★ JACKPOT ★' : '★ SLOTS ★', w / 2, 86); g.shadowBlur = 0;
  for (let r = 0; r < 3; r++) {
    const x0 = 72 + r * 300, y0 = 168, rw = 280, rh = 360; g.fillStyle = '#FFF8EC'; g.fillRect(x0, y0, rw, rh);
    const stop = sp[1 + r], res = sp[4][r], spinning = t < stop;
    g.save(); g.beginPath(); g.rect(x0, y0, rw, rh); g.clip();
    if (spinning) { const off = (t * 9.5 + r * 0.37) % 1; for (let k = -1; k < 3; k++) { const s = SYM[(Math.floor(t * 9.5 + r * 2.1) + k + 60) % SYM.length]; const y = y0 + rh / 2 + (k - off) * 220; g.fillStyle = s === '7' || s === '8' ? '#E8243F' : '#2A1A3A'; g.font = s === 'BAR' ? "800 92px Figtree" : "800 180px Figtree"; g.fillText(s, x0 + rw / 2, y); }
      g.fillStyle = 'rgba(255,248,236,0.35)'; g.fillRect(x0, y0, rw, rh); }
    else { const bnc = Math.max(0, 1 - (t - stop) / 0.25) * 18 * Math.sin((t - stop) * 30); g.fillStyle = res === '8' ? '#F7A600' : '#E8243F'; g.font = "800 230px Figtree"; g.fillText(res, x0 + rw / 2, y0 + rh / 2 + 10 + bnc); }
    g.restore(); g.strokeStyle = '#F2C14E'; g.lineWidth = 8; g.strokeRect(x0, y0, rw, rh);
  }
  if (jack) { g.fillStyle = 'rgba(255,240,180,' + (0.25 * flash) + ')'; g.fillRect(0, 0, w, h); }
  // bulbs
  for (let k = 0; k < 30; k++) { const on = (k + Math.floor(t * 8)) % 2 === 0 || jack; g.fillStyle = on ? '#FFF2B0' : '#8A5A2A'; g.beginPath(); g.arc(20 + k * 34.5, h - 22, 9, 0, 6.283); g.fill(); }
  SLOT.tx.needsUpdate = true;
}

// ───────────────────────── people
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A6A3A, 0xC98A3C, 0xE0C080];
const SUITS = [0x23252E, 0x2E3442, 0x3A2E2A, 0x5A6A80, 0x2A3A5A, 0xD8D2C4];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.14 });
function bride(rr) { const g = new THREE.Group(); const p = person({ dress: true, robe: 0xFFFFFF, skin: SKIN[Math.floor(rr() * SKIN.length)], hair: HAIR[Math.floor(rr() * HAIR.length)], s: 0.94 + rr() * 0.08 }); g.add(p);
  const b = new GB(); b.box(0.06, 0.9, 0.5, 0xFDFBFF, -0.24, 1.25, 0, 0, 0, 0.12); b.ball(0.14, 0, [0xE8243F, 0xF7A600, 0xFF8FB8, 0xFFFFFF][Math.floor(rr() * 4)], 0.36, 0.92, 0.1); b.ball(0.09, 0, 0x4C9A62, 0.4, 0.86, 0.02); g.add(b.mesh()); return g; }
function groom(rr) { const g = new THREE.Group(); const c = SUITS[Math.floor(rr() * SUITS.length)]; g.add(person({ robe: c, skin: SKIN[Math.floor(rr() * SKIN.length)], short: HAIR[Math.floor(rr() * HAIR.length)], shirt: 0xFFFFFF, tie: c === 0xD8D2C4 ? 0x23252E : 0xE8243F, s: 0.98 + rr() * 0.1 })); return g; }
function guest(rr, robe) { const g = new THREE.Group(); g.add(person({ robe: robe ?? [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0xE8B84A, 0xD94F70][Math.floor(rr() * 8)], skin: SKIN[Math.floor(rr() * SKIN.length)], short: HAIR[Math.floor(rr() * HAIR.length)], s: 0.92 + rr() * 0.12 })); return g; }
const QZ = [-6.75, -7.6];                                                                       // the queue: bride on the kerb side, groom on the wall side
const Q0 = 2.3, QD = 1.55, DT = 1.9;                                                             // the front slot, the spacing, a couple goes in every DT s
const ADV = []; for (let t = 0.6; t < DUR + 2; t += DT) ADV.push(t);                             // the queue moves up one couple (0.7 s step)
const advAt = t => { let n = 0; for (const a of ADV) { if (t < a) break; n += eio(seg(t, a, a + 0.7)); } return n; };
const QUEUE = []; { const rr = rng(115); for (let k = 0; k < 40; k++) { const a = bride(rr), b = groom(rr); scene.add(a, b); QUEUE.push({ k, a, b, ph: rr() * 6.28 }); } }
// the second line that floods in from the limo at beat2 (it stays: the crowd has doubled)
const LIMO = [10.5, 0, -3.2];
const LINE2 = []; { const rr = rng(2115); for (let k = 0; k < 9; k++) { const a = bride(rr), b = groom(rr); scene.add(a, b); LINE2.push({ k, a, b, x: 3.4 + k * 1.5, t0: T.beat2 - 0.15 + k * 0.09, ph: rr() * 6.28 }); } }
// guests along the carpet, cheering
const GUESTS = []; { const rr = rng(77); for (const [x, z, ry] of [[-1.55, -6.0, 0], [-1.6, -7.6, 0], [-1.5, -8.9, 0.3], [1.55, -5.6, Math.PI], [1.6, -8.6, Math.PI - 0.3]]) { const g = guest(rr); g.position.set(x, 0.12, z); g.rotation.y = ry; scene.add(g); GUESTS.push({ g, x, z, ph: rr() * 6.28 }); } }
// newlyweds: a couple comes out of the door every ~3.1 s, walks the carpet to the kerb and turns away along the street
const WED_T = [-2.3, 0.8, 3.9, 7.0, 10.1, 13.2, 16.3, 19.4, 22.5, 25.6, 28.7, T.b10 - 0.2, T.b10 + 3.4, T.b11 + 2.0];
const WEDS = []; { const rr = rng(907); for (const t0 of WED_T) { const a = bride(rr), b = groom(rr); scene.add(a, b); WEDS.push({ t0, a, b }); } }
function wedPos(t0, t) {             // [x, z, visible, heading]: out of the door, down the carpet (2.6 s), then right along the kerb
  const u = t - t0; if (u < 0) return [0, CHZ + 0.4, 0, 0];
  if (u < 2.6) { const e = u / 2.6; return [0, lerp(CHZ + 0.4, -4.9, e), Math.min(1, u * 4), Math.PI / 2]; }
  const v = u - 2.6; return [v * 1.6, -4.9 + Math.min(0.0, 0), v < 7 ? 1 : 0, 0];
}
// you: the amber guest at the kerb, phone in hand
const YOU = [-2.5, 0.12, -5.3];
const youG = new THREE.Group(); { const p = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5, phone: true }); p.material = YOU_MAT; youG.add(p); } youG.position.set(...YOU); youG.rotation.y = -0.55; scene.add(youG);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false })); youRing.position.set(YOU[0], 0.15, YOU[2]); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 14, 1.3); youLight.position.set(YOU[0] + 0.4, 3.4, YOU[2] + 1.0); scene.add(youLight);
const phoneGlow = glowSprite(0xFFC84A, YOU[0] + 0.25, 1.45, YOU[2] + 0.3, 1.4);
const chapelLight = new THREE.PointLight(0xFFB0D0, 0, 22, 1.2); chapelLight.position.set(0, 4.2, -6.0); scene.add(chapelLight);
const signLight = new THREE.PointLight(0xFFC84A, 0, 14, 1.4); signLight.position.set(MQ[0], MQ[1] - 1.0, MQ[2] + 2.2); scene.add(signLight);
const slotGlow = glowSprite(0xFFD27A, SL[0], SL[1], SL[2] + 0.6, 16);
// the limo at the kerb (the second line gets out of it at beat2)
{ const b = new GB(); b.box(7.4, 0.9, 2.0, 0xF6F4F0, 0, 0.75, 0); b.box(5.6, 0.62, 1.86, 0x2A3440, -0.2, 1.48, 0); b.box(5.7, 0.06, 1.9, 0xF6F4F0, -0.2, 1.8, 0); for (const x of [-2.6, 2.4]) for (const z of [-0.95, 0.95]) b.cyl(0.36, 0.36, 0.26, 10, 0x1A1C20, x, 0.36, z, Math.PI / 2, 0, 0); b.box(0.1, 0.2, 1.6, 0xFFF2C8, 3.72, 0.85, 0); const m = b.mesh(); m.position.set(...LIMO); scene.add(m); }
// a taxi going by, now and then
const taxi = (() => { const b = new GB(); b.box(4.0, 0.8, 1.8, 0xF2C14E, 0, 0.7, 0); b.box(2.2, 0.6, 1.7, 0x2A3440, -0.2, 1.35, 0); b.box(0.7, 0.22, 0.4, 0xFFFFFF, -0.2, 1.75, 0); for (const x of [-1.3, 1.3]) for (const z of [-0.9, 0.9]) b.cyl(0.34, 0.34, 0.24, 10, 0x1A1C20, x, 0.34, z, Math.PI / 2, 0, 0); const m = b.mesh(); scene.add(m); return m; })();

// ───────────────────────── confetti (paper, fluttering down) and coins (to the big firms)
const NCF = 420, confetti = new THREE.InstancedMesh(new THREE.BoxGeometry(0.13, 0.015, 0.09), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), NCF); confetti.frustumCulled = false; scene.add(confetti);
const CCOL = [0xFF8FB8, 0xFFFFFF, 0xF7C84A, 0x8FD3FF, 0xE8243F, 0xFFD0E8];
// bursts: [t, x, y, z, count, spread]: over each couple as they come out, a big one at beat2 and on the jackpot
const BURSTS = []; for (const t0 of WED_T) BURSTS.push([t0 + 0.6, 0, 2.6, CHZ + 2.2, 34, 1.2]);
BURSTS.push([-0.35, 0, 2.8, -7.4, 40, 1.4], [T.beat2, 6.5, 3.0, -6.4, 60, 3.0], [T.jackpot, -16, 6.5, -9.5, 60, 4.0], [T.sevens + 0.1, 0, 3.0, -7.0, 40, 1.6]);
BURSTS.sort((a, b) => a[0] - b[0]);
const CF = []; { const rr = rng(4242); let n = 0; for (const b of BURSTS) for (let i = 0; i < b[4] && n < NCF; i++, n++) { const a = rr() * 6.283, sp = 0.6 + rr() * 1.6; CF.push({ b, vx: Math.cos(a) * sp * b[5] * 0.5, vz: Math.sin(a) * sp * b[5] * 0.5, vy: 1.6 + rr() * 2.4, ph: rr() * 6.28, sp: 4 + rr() * 8, dl: rr() * 0.25 }); confetti.setColorAt(n, _c.setHex(CCOL[n % CCOL.length])); } }
for (let i = 0; i < NCF; i++) confetti.setMatrixAt(i, _m4.makeScale(0, 0, 0));
const NCO = 110, coins = new THREE.InstancedMesh(COIN, GOLD, NCO); coins.frustumCulled = false; coins.castShadow = false; scene.add(coins);
// two streams: from the street up to the tower while the big firms make money (rehook), and from your phone while the number lands
const COINS = []; { const rr = rng(99); for (let i = 0; i < NCO; i++) { const second = i >= 60, t0 = second ? T.superst + (i - 60) * 0.065 : T.ignored + 0.1 + i * 0.055;
  const src = second ? [YOU[0] + 0.3, 1.5, YOU[2] + 0.2] : [-2 + rr() * 14, 1.4, -6.6 + rr() * 1.6]; COINS.push({ t0, src, d: 1.8 + rr() * 0.5, sp: rr() * 10, h: 4 + rr() * 6 }); } }
const COIN_DST = [TW[0] - 3, 30, TW[2] + 7.0];

// ───────────────────────── camera path (spherical keys around a target; `dn` puts the subject that many degrees below the middle of the frame)
// The first 10 seconds change picture about every 1.5 s: a quick move (mv 3) on a word.
const youTg = (dx = 0, dy = 0, dz = 0) => [YOU[0] + dx, dy, YOU[2] + dz];
const CAM = [
  { t: 0, tg: [-1.4, 3.6, -7.8], d: 33, az: -14, el: 8, dn: 3 },                                        // frame 0: the chapel, the carpet, the newlyweds under confetti, the queue, the sign, you at the kerb
  { t: 1.25, tg: [-0.9, 3.4, -7.8], d: 31, az: -13, el: 8, dn: 3 },
  { t: T.beat2 + 0.45, tg: [7.4, 1.8, -6.2], d: 21, az: -4, el: 8, dn: 6, mv: 3 },                     // beat2: the second line floods in from the limo
  { t: T.ever - 0.2, tg: [7.9, 1.8, -6.2], d: 20, az: -2, el: 8, dn: 6 },
  { t: T.ever + 0.35, tg: [0.2, 2.4, -8.0], d: 17, az: 12, el: 7, dn: 4, mv: 3 },                       // "seven, seven": the door, a couple comes out under confetti
  { t: T.same - 0.15, tg: [0.0, 2.4, -7.9], d: 16, az: 10, el: 7, dn: 4 },
  { t: T.same + 0.3, tg: [-5.1, 6.6, -6.4], d: 20, az: -6, el: 2, dn: 3.5, mv: 3 },                     // the turn: the sign flips to your order, you below it
  { t: T.why - 0.1, tg: [-5.0, 6.6, -6.4], d: 19.2, az: -8, el: 2, dn: 3.5 },
  { t: T.why + 0.4, tg: [-1.0, 0.5, -7.4], d: 38, az: -14, el: 38, dn: 4, mv: 3 },                       // "here's why": up over the street
  { t: T.luck - 0.15, tg: [-1.0, 0.5, -7.4], d: 36, az: -16, el: 37, dn: 4 },
  { t: T.luck + 0.35, tg: [SL[0], SL[1] - 0.6, SL[2]], d: 25, az: 12, el: 3, dn: 4, mv: 3 },              // "three sevens, like a jackpot": the whole slot sign
  { t: T.b5 - 0.1, tg: [SL[0] + 0.4, SL[1] - 0.6, SL[2]], d: 23.5, az: 14, el: 3, dn: 4 },
  { t: T.b5 + 0.35, tg: [6.0, 1.0, -7.0], d: 13, az: 30, el: 5, dn: 18, mv: 3 },                        // the hearts: the queue from low down (the panel sits above them)
  { t: T.b6 - 0.15, tg: [7.6, 1.0, -7.0], d: 12.5, az: 28, el: 5, dn: 18 },
  { t: T.b6 + 0.35, tg: [-2.0, 1.0, -6.2], d: 14, az: -14, el: 10, dn: 14, mv: 3 },                     // the orders: you and the sign from the front (the panel sits above)
  { t: T.rehook - 0.15, tg: [-2.0, 1.0, -6.2], d: 13.2, az: -19, el: 10, dn: 14 },
  { t: T.rehook + 0.9, tg: [11, 27, -24], d: 104, az: -14, el: 10, dn: -1, mv: 1 },                        // rehook: crane up, the whole strip and the big firms' tower, the coins going up
  { t: T.b8 - 0.1, tg: [12, 27, -24], d: 100, az: -12, el: 9, dn: -1 },
  { t: T.b8 + 0.5, tg: [-2.2, 1.2, -5.8], d: 10.5, az: -8, el: 6, dn: 7, mv: 3 },                        // "their orders sat unwatched": you from the street, the ticket waiting
  { t: T.b9 - 0.1, tg: [-2.2, 1.2, -5.8], d: 9.8, az: -14, el: 6, dn: 7 },
  { t: T.b9 + 0.45, tg: [10, 9, -18], d: 52, az: -22, el: 7, dn: -2, mv: 3 },                           // the number: coins out of your phone, up into the tower
  { t: T.b10 - 0.15, tg: [11, 10, -19], d: 50, az: -20, el: 7, dn: -2 },
  { t: T.b10 + 0.35, tg: [0.2, 1.6, -7.6], d: 17, az: 12, el: 7, dn: 10, mv: 3 },                       // "a couple picking a date for its sevens": the door (the panel sits above)
  { t: T.then - 0.12, tg: [0.0, 1.6, -7.5], d: 16, az: 10, el: 7, dn: 10 },
  { t: T.then + 0.3, tg: [-4.6, 4.2, -6.4], d: 21, az: -8, el: 3, dn: 7, mv: 3 },                       // "then you pick a price for its eights": the sign, your order again
  { t: T.b11 - 0.1, tg: [-4.5, 4.2, -6.4], d: 20, az: -10, el: 3, dn: 7 },
  { t: T.b11 + 1.2, tg: [-1.2, 1.2, -6.8], d: 24, az: -20, el: 10, dn: 14, mv: 1 },                      // night: the neon street, you at the kerb, the last card above
  { t: DUR + 0.4, tg: [-1.4, 1.2, -6.8], d: 27, az: -24, el: 12, dn: 14 },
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

// ───────────────────────── overlay (captions, labels, panels)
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
  chunks[0].s = -1;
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
banEl = BAN ? mk('ban', (BAN.sub ? `<div class="s">${BAN.sub}</div>` : '') + `<div class="n">${BAN.lines.map(mark).join('\n')}</div>`) : null;
// panels of this episode
{ const st = document.createElement('style'); st.textContent = `
.hp{width:920px;box-sizing:border-box;padding:24px 26px 20px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.hp .t{font:700 22px/1.2 'Inter',sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#FFD27A;}
.hp .cols{display:flex;justify-content:center;gap:34px;margin-top:16px;}
.hp .col .h{font:800 26px/1 'Figtree',sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#fff;margin-bottom:10px;}
.hp .col.sp .h{color:#FF8FB8;}
.hp .grid{display:grid;grid-template-columns:repeat(10,34px);gap:3px;}
.hp .grid svg{width:34px;height:31px;display:block;}
.hp .grid svg path{fill:rgba(255,143,184,.9);transition:none;}
.hp .grid svg.br path{fill:#5A5F70;}
.hp .grid svg.br line{stroke:#FF5A6E;stroke-width:3;}
.hp .col .v{margin-top:10px;font:800 44px/1 'JBM',monospace;color:#FFC84A;}
.hp .col .v small{font:700 22px/1 'Inter',sans-serif;color:rgba(255,255,255,.7);letter-spacing:.04em;margin-left:8px;}
.hp .src{margin-top:14px;font:500 19px/1.3 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);white-space:normal;}
.ob{width:900px;box-sizing:border-box;padding:28px 34px 24px;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.ob .t{text-align:center;font:700 22px/1.25 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#FFD27A;white-space:normal;}
.ob .row{display:flex;align-items:center;gap:20px;margin-top:22px;}
.ob .row .k{width:210px;font:800 34px/1 'Figtree',sans-serif;color:#fff;}
.ob .row .k b{font:800 46px/1 'JBM',monospace;margin-left:6px;}
.ob .row.e .k b{color:#FFC84A;} .ob .row.f .k b{color:#8FB0D8;}
.ob .row .bar{flex:1;height:46px;border-radius:14px;background:rgba(255,255,255,.07);position:relative;overflow:hidden;}
.ob .row .bar i{position:absolute;left:0;top:0;bottom:0;border-radius:14px;}
.ob .row.e .bar i{background:#F7A600;box-shadow:0 0 18px rgba(247,166,0,.6);} .ob .row.f .bar i{background:#5A78A8;}
.ob .row .v{width:150px;text-align:right;font:800 44px/1 'JBM',monospace;color:#fff;}
.ob .src{margin-top:18px;text-align:center;font:500 19px/1.3 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);white-space:normal;}
.tk{width:330px;box-sizing:border-box;padding:18px 22px 16px;background:#FFF8EC;border-radius:18px;box-shadow:0 14px 40px rgba(5,7,20,.5);color:#1C1300;text-align:left;}
.tk .a{font:700 19px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#8A6A3A;}
.tk .p{margin-top:8px;font:800 64px/1 'JBM',monospace;letter-spacing:-2px;color:#1C1300;}
.tk .c{margin-top:10px;font:700 22px/1.1 'Figtree',sans-serif;color:#5A4A2A;}
.tk.st{background:#C9C4BA;} .tk.st .p{color:#6A6458;}
.tk .stamp{position:absolute;right:-18px;top:26px;transform:rotate(-14deg);font:900 40px/1 'Inter',sans-serif;letter-spacing:.12em;color:#E8243F;border:5px solid #E8243F;border-radius:10px;padding:6px 12px 4px;background:rgba(255,248,236,.85);}
.mb{width:860px;box-sizing:border-box;padding:28px 30px 26px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.mb .t{font:700 22px/1.25 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#FFD27A;white-space:normal;}
.mb .v{margin-top:16px;font:800 132px/1 'JBM',monospace;letter-spacing:-5px;color:#FF6B5B;text-shadow:0 0 34px rgba(255,90,70,.45);}
.mb .l{margin-top:12px;font:700 32px/1.2 'Figtree',sans-serif;color:#fff;}
.mb .src{margin-top:14px;font:500 19px/1.3 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);white-space:normal;}
.hit{width:900px;box-sizing:border-box;padding:24px 30px 22px;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.hit .r{display:flex;align-items:center;gap:22px;padding:14px 6px;}
.hit .r + .r{border-top:2px solid rgba(255,225,160,.25);}
.hit .r .n{min-width:290px;font:800 64px/1 'JBM',monospace;letter-spacing:-2px;color:#FF8FB8;}
.hit .r.y .n{color:#FFC84A;}
.hit .r .s{font:700 34px/1.15 'Figtree',sans-serif;color:#fff;white-space:normal;}
`; document.head.appendChild(st); }
const subChip = !BAN && !BRD && !WRD && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', 'same thing · when you trade');
const youTag = mk('tag am', 'you'), lineTag = mk('tag', 'the line <b>doubles</b>'), luckTag = mk('tag am', 'lucky <b>7 7 7</b>'), firmTag = mk('tag grey', 'big firms · no lean to <b>8</b>'), orderTag = mk('tag am', 'your order · <b>8,888</b>');
const HEART = '<svg viewBox="0 0 34 31"><path d="M17 30 C 6 21 1 15 1 9 C 1 4 5 1 9.5 1 C 13 1 15.5 3 17 6 C 18.5 3 21 1 24.5 1 C 29 1 33 4 33 9 C 33 15 28 21 17 30 Z"/><line x1="17" y1="5" x2="14" y2="14" opacity="0"/><line x1="14" y1="14" x2="19" y2="20" opacity="0"/></svg>';
const heartsEl = mk('hp', '<div class="t">marriages ended by the 9th anniversary · out of 100</div><div class="cols"><div class="col sp"><div class="h">special dates</div><div class="grid">' + HEART.repeat(100) + '</div><div class="v">19<small>in 100</small></div></div><div class="col"><div class="h">ordinary dates</div><div class="grid">' + HEART.repeat(100) + '</div><div class="v">16<small>in 100</small></div></div></div><div class="src">same-number dates like 9·9·99 · 1.1 million Dutch marriages, 1999–2013 · Kabátek & Ribar 2018</div>');
const HG = [...heartsEl.querySelectorAll('.grid')].map(g => [...g.children]); const HV = [...heartsEl.querySelectorAll('.col .v')];
const BROKEN = [19, 16].map((n, k) => { const rr = rng(31 + k), idx = []; while (idx.length < n) { const i = Math.floor(rr() * 100); if (!idx.includes(i)) idx.push(i); } return idx; });
const ordersEl = mk('ob', '<div class="t">limit orders by ordinary traders · Taiwan index futures · by the price’s last digit</div><div class="row e"><div class="k">ends in<b>8</b></div><div class="bar"><i></i></div><div class="v">9.8%</div></div><div class="row f"><div class="k">ends in<b>4</b></div><div class="bar"><i></i></div><div class="v">6.3%</div></div><div class="src">about 108 million orders, 2003–08 · lucky 8, unlucky 4 · Bhattacharya, Kuo, Lin & Zhao 2018</div>');
const OBARS = [...ordersEl.querySelectorAll('.bar i')], OROWS = [...ordersEl.querySelectorAll('.row')];
const ticketEl = mk('tk', '<div class="a">sell · limit</div><div class="p">8,888</div><div class="c">open for 3 days · not watched</div><div class="stamp">STALE</div>'); ticketEl.style.position = 'absolute';
const tkStamp = ticketEl.querySelector('.stamp'), tkC = ticketEl.querySelector('.c');
const moneyEl = mk('mb', '<div class="t">the most superstitious fifth of ordinary traders · against the least</div><div class="v">−$3,200</div><div class="l">more lost a year</div><div class="src">105,341 Taiwan dollars a year, about US$3,200 · Taiwan index futures, 2003–08</div>');
const hitEl = mk('hit', '<div class="r"><div class="n">7·7·07</div><div class="s">a date picked<br>for its sevens</div></div><div class="r y"><div class="n">8,888</div><div class="s">a price picked<br>for its eights</div></div>');
const HITR = [...hitEl.querySelectorAll('.r')];
const rehookChip = mk('chip am', 'they took the other side');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '') + (LS.point ? `<div class="p"><div><b>${LS.point[0]}</b><span>${LS.point[1]}</span></div></div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null, lPt = lcard ? lcard.querySelector('.p') : null;
let PT_H = 0;                                                         // the pointer foot's full height, measured once the fonts are in
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px';
    if (lPt) { const b = lPt.querySelector('b'), sp = lPt.querySelector('span'); if (b.scrollWidth > 820) b.style.fontSize = (46 * 820 / b.scrollWidth).toFixed(1) + 'px'; if (sp.scrollWidth > 820) sp.style.fontSize = (31 * 820 / sp.scrollWidth).toFixed(1) + 'px'; PT_H = lPt.firstChild.offsetHeight; lPt.style.height = '0px'; } }
}
const foot = document.getElementById('foot');
foot.textContent = 'Las Vegas: FOX5 2026, NBC 2007. Divorces: Kabátek & Ribar, J. Popul. Econ. 2018 (Netherlands, 1999-2013).\nOrders and losses: Bhattacharya, Kuo, Lin & Zhao, Management Science 2018 (Taiwan, 2003-08). Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

function updateUI(t) {
  SH = shAt(t); YMIN = SH0 ? 540 + 160 * SH / SH0 : 540;
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.7, 0.01, 0.3), 1);
  // you, the second line, the sign's new meaning
  putW(youTag, proj(YOU[0], 2.35, YOU[2]), Math.max(win(t, -1, T.ever + 0.2, 0.01, 0.2), win(t, T.same + 0.35, T.why, 0.2, 0.15), win(t, T.b8 + 0.6, T.b9 - 0.1, 0.2, 0.15), win(t, T.b11 + 1.3, T.maybe1 - 0.1, 0.3, 0.3)), 1);
  putW(lineTag, proj(9.5, 2.9, -5.6), win(t, T.beat2 + 0.4, T.ever + 0.15, 0.2, 0.15), pop(t, T.beat2 + 0.4));
  putW(orderTag, proj(MQ[0], MQ[1] - 2.2, MQ[2] + 0.4), Math.max(win(t, T.trade, T.why, 0.18, 0.15), win(t, T.price, T.b11 - 0.1, 0.18, 0.2)), Math.max(pop(t, T.trade), t > T.then ? pop(t, T.price) : 0));
  put(chipA, W / 2, 472, win(t, T.same + 0.1, T.why - 0.05, 0.2, 0.2), pop(t, T.same + 0.1));
  putW(luckTag, proj(SL[0], SL[1] - 3.6, SL[2] + 0.5), win(t, T.three + 0.4, T.b5 - 0.1, 0.18, 0.15), pop(t, T.three + 0.4));
  // chips (one line that says where we are)
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.b5 + 0.1, T.ended - 0.1, 'Netherlands · 1.1 million weddings'], [T.taiwan + 0.05, T.orders + 0.6, 'Taiwan · 108 million orders'], [T.unwatched + 0.4, T.b9 - 0.15, 'bought on the wrong days'], [T.letting - 0.6, T.maybe1 + 0.0, '']]) { if (!s) continue; const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  // the hearts: 100 marriages each side; the ones that ended turn grey with a crack
  { const o = win(t, T.dutch - 0.05, T.b6 - 0.12, 0.25, 0.22);
    if (o > 0) { [0, 1].forEach(k => { const order = BROKEN[k]; HG[k].forEach((e, i) => { const j = order.indexOf(i), tb = T.ended + 0.05 + (j >= 0 ? j * 0.055 : 99), br = t >= tb; e.classList.toggle('br', br); if (br && !e.dataset.c) { e.dataset.c = 1; e.querySelectorAll('line').forEach(l => l.setAttribute('opacity', '1')); } if (!br && e.dataset.c) { delete e.dataset.c; e.querySelectorAll('line').forEach(l => l.setAttribute('opacity', '0')); } e.style.opacity = c01((t - T.dutch - (i % 10) * 0.012 - Math.floor(i / 10) * 0.02) / 0.2).toFixed(2); }); HV[k].style.opacity = seg(t, T.often, T.often + 0.3).toFixed(2); }); }
    put(heartsEl, W / 2, 900, o, pop(t, T.dutch - 0.05)); }
  // the orders: 9.8% at 8 against 6.3% at 4
  { const o = win(t, T.taiwan - 0.05, T.rehook + 0.15, 0.25, 0.22), u8 = eo(seg(t, T.eight, T.eight + 0.5)), u4 = eo(seg(t, T.four, T.four + 0.5));
    OBARS[0].style.width = (u8 * 9.8 / 11 * 100).toFixed(1) + '%'; OBARS[1].style.width = (u4 * 6.3 / 11 * 100).toFixed(1) + '%';
    OROWS[0].style.opacity = (0.35 + 0.65 * seg(t, T.eight - 0.1, T.eight + 0.15)).toFixed(2); OROWS[1].style.opacity = (0.35 + 0.65 * seg(t, T.four - 0.1, T.four + 0.15)).toFixed(2);
    put(ordersEl, W / 2, 860, o, pop(t, T.taiwan - 0.05)); }
  // the rehook: the big firms' tower and the coins going up to it
  putW(firmTag, proj(TW[0] - 9, TWH - 5, TW[2] + 6.5), win(t, T.firms + 0.5, T.b8 - 0.1, 0.2, 0.2), pop(t, T.firms + 0.5), 1, 560);
  put(rehookChip, W / 2, 412, win(t, T.money, T.b8 - 0.05, 0.18, 0.2), pop(t, T.money));
  // your order, left sitting
  { const o = win(t, T.b8 + 0.45, T.b9 + 0.25, 0.22, 0.2), st = t >= T.unwatched + 0.25; setCls(ticketEl, 'abs tk' + (st ? ' st' : '')); tkStamp.style.opacity = st ? 1 : 0; tkStamp.style.transform = `rotate(-14deg) scale(${(st ? pop(t, T.unwatched + 0.25) * (1 + 0.25 * (1 - seg(t, T.unwatched + 0.25, T.unwatched + 0.5))) : 1).toFixed(3)})`;
    const p = proj(YOU[0] + 0.3, 2.9, YOU[2] + 0.4); place(ticketEl, Math.min(860, Math.max(220, p[0] + 170)), Math.min(1420, Math.max(760, p[1] - 60)), o, pop(t, T.b8 + 0.45)); }
  // the number
  { const o = win(t, T.superst - 0.05, T.b10 - 0.12, 0.25, 0.22); put(moneyEl, W / 2, 860, o, pop(t, T.superst - 0.05) * (1 + 0.05 * win(t, T.thousand, T.thousand + 0.35, 0.08, 0.2))); }
  // the hit: the same luck on both sides
  { const o = win(t, T.couple - 0.1, T.b11 - 0.15, 0.25, 0.22); HITR[0].style.opacity = (0.3 + 0.7 * seg(t, T.couple - 0.1, T.couple + 0.2)).toFixed(2); HITR[1].style.opacity = (0.3 + 0.7 * seg(t, T.then, T.then + 0.3)).toFixed(2); put(hitEl, W / 2, 650, o, pop(t, T.couple - 0.1)); }
  // the last card
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`;
    if (lPt) { const q = eo(seg(t, T.point, T.point + 0.4)); lPt.style.height = (PT_H * q).toFixed(1) + 'px'; lPt.style.marginTop = (30 * q).toFixed(1) + 'px'; lPt.style.marginBottom = (-40 * q).toFixed(1) + 'px'; lPt.firstChild.style.opacity = seg(t, T.point + 0.12, T.point + 0.45).toFixed(3); }   // the pointer card: the amber foot opens under the check line
    put(lcard, W / 2, 940, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function setPerson(g, x, z, ry, vis, bob = 0, sc = 1) { g.visible = vis > 0.01; if (!g.visible) return; g.position.set(x, 0.12 + bob, z); g.rotation.y = ry; g.scale.setScalar(Math.max(0.001, sc * Math.min(1, vis))); }
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  // the queue: a couple goes in every DT s and everyone steps up
  const A = advAt(t);
  for (const q of QUEUE) { const sl = q.k - A; let x, z, vis = 1, ry = Math.PI; const walking = Math.abs(sl - Math.round(sl)) > 0.02;
    if (sl >= 0) { x = Q0 + sl * QD; } else if (sl > -1.6) { const u = c01(-sl / 1.6); x = lerp(Q0, 0.5, u); vis = 1 - seg(-sl, 1.2, 1.6); }
    else { q.a.visible = q.b.visible = false; continue; }
    if (x > 40) { q.a.visible = q.b.visible = false; continue; }
    const bob = walking ? Math.abs(Math.sin(t * 9 + q.ph)) * 0.06 : 0;
    if (sl >= 0) { setPerson(q.a, x, QZ[0], ry, vis, bob); setPerson(q.b, x + 0.08, QZ[1], ry, vis, bob); }
    else { const u = c01(-sl / 1.6), zz = lerp(QZ[0], CHZ + 0.6, u); setPerson(q.a, x, zz + 0.4, Math.PI / 2 + 0.6, vis, bob); setPerson(q.b, x + 0.55, zz - 0.2, Math.PI / 2 + 0.6, vis, bob); } }
  for (const q of LINE2) { const u = seg(t, q.t0, q.t0 + 0.55), x = lerp(LIMO[0] - 1.5, q.x, eo(u)), z = lerp(-3.4, -5.25, eo(u)); setPerson(q.a, x, z, Math.PI, u < 0.02 ? 0 : 1, u < 1 ? Math.abs(Math.sin(t * 10 + q.ph)) * 0.08 : 0); setPerson(q.b, x + 0.1, z - 0.62, Math.PI, u < 0.02 ? 0 : 1, u < 1 ? Math.abs(Math.sin(t * 10 + q.ph + 1)) * 0.08 : 0); }
  for (const gg of GUESTS) { const cheer = Math.max(...WED_T.map(w => win(t, w + 0.3, w + 2.6, 0.2, 0.4))); gg.g.position.y = 0.12 + Math.abs(Math.sin(t * 8 + gg.ph)) * 0.12 * cheer; }
  for (const w of WEDS) { const [x, z, v, hd] = wedPos(w.t0, t); const bob = v ? Math.abs(Math.sin(t * 8.5 + w.t0)) * 0.05 : 0; setPerson(w.a, x - 0.35, z, hd === 0 ? 0 : -Math.PI / 2, v, bob); setPerson(w.b, x + 0.35, z, hd === 0 ? 0 : -Math.PI / 2, v, bob); }
  // you: you look up at the sign at the turn, at the couples while your order sits, and at your phone at the end
  { const look = t < T.same ? -0.55 : t < T.why ? lerp(-0.55, -2.2, eo(seg(t, T.same, T.same + 0.5))) : t < T.b8 ? -0.55 : t < T.b9 ? lerp(-0.55, 0.4, eo(seg(t, T.b8, T.b8 + 0.6))) : t < T.then ? -0.55 : t < T.b11 ? lerp(-0.55, -2.2, eo(seg(t, T.then, T.then + 0.5))) : -0.55;
    youG.rotation.y = look; youG.position.y = YOU[1] + Math.abs(Math.sin(t * 7)) * 0.05 * win(t, T.beat2, T.beat2 + 1.5, 0.2, 0.5); }
  youRing.scale.setScalar(1.25 + 0.08 * Math.sin(t * 5)); YOU_MAT.emissiveIntensity = 0.14 + 0.5 * night; youLight.intensity = 22 * night;
  phoneGlow.material.opacity = 0.25 + 0.55 * Math.max(night, win(t, T.same, T.why, 0.2, 0.3), win(t, T.superst, T.b10, 0.2, 0.3), win(t, T.then, DUR, 0.2, 0.3));
  chapelLight.intensity = 30 * night; signLight.intensity = 8 + 22 * night; slotGlow.material.opacity = 0.15 + 0.45 * night + 0.5 * Math.max(win(t, T.beat2, T.beat2 + 1.2, 0.05, 0.6), win(t, T.jackpot, T.jackpot + 1.6, 0.05, 0.6));
  // the taxi
  { const u = ((t * 9 + 40) % 140) - 70; taxi.position.set(-u, 0, 2.2); taxi.rotation.y = Math.PI; }
  // confetti
  for (let i = 0; i < CF.length; i++) { const c = CF[i], b = c.b, tt = t - b[0] - c.dl; if (tt < 0 || tt > 9) { confetti.setMatrixAt(i, _m4.makeScale(0, 0, 0)); continue; }
    const fall = Math.min(tt, 1.0), x = b[1] + c.vx * fall + Math.sin(tt * 3 + c.ph) * 0.25 * c01(tt - 0.3), z = b[3] + c.vz * fall + Math.cos(tt * 2.5 + c.ph) * 0.2 * c01(tt - 0.3);
    let y = b[2] + c.vy * fall - 3.2 * fall * fall; if (tt > 1) y = b[2] + c.vy - 3.2 - (tt - 1) * 1.1; const ground = y <= 0.17; if (ground) y = 0.17;
    confetti.setMatrixAt(i, _m4.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(ground ? 0 : c.sp * tt, ground ? c.ph : c.sp * tt * 0.7, ground ? 0 : c.sp * tt * 0.4)), _s.set(1, 1, 1))); }
  confetti.instanceMatrix.needsUpdate = true;
  // coins: up to the tower
  for (let i = 0; i < NCO; i++) { const c = COINS[i], u = (t - c.t0) / c.d; if (u < 0 || u > 1) { coins.setMatrixAt(i, _m4.makeScale(0, 0, 0)); continue; }
    const e = eio(u), mx = lerp(c.src[0], COIN_DST[0], 0.5), my = Math.max(c.src[1], COIN_DST[1]) + c.h, mz = lerp(c.src[2], COIN_DST[2], 0.5);
    const x = (1 - e) * (1 - e) * c.src[0] + 2 * (1 - e) * e * mx + e * e * COIN_DST[0], y = (1 - e) * (1 - e) * c.src[1] + 2 * (1 - e) * e * my + e * e * COIN_DST[1], z = (1 - e) * (1 - e) * c.src[2] + 2 * (1 - e) * e * mz + e * e * COIN_DST[2];
    const sc = (u < 0.08 ? u / 0.08 : u > 0.92 ? (1 - u) / 0.08 : 1) * (3.0 + 5 * e);
    coins.setMatrixAt(i, _m4.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(c.sp * u * 6, 0, Math.PI / 2 + c.sp)), _s.set(sc, sc, sc))); }
  coins.instanceMatrix.needsUpdate = true;
  // windows light up as it gets dark
  for (let i = 0; i < WIN.count; i++) { const w = WINS[i], on = night > 0.05 && hash(i * 3.1) < 0.35 + 0.55 * night; const k = on ? (0.45 + 0.55 * night) : 0.0; if (w.warm) _c.setRGB(lerp(0.55, 1.0, k), lerp(0.6, 0.85, k), lerp(0.68, 0.55, k)); else _c.setRGB(lerp(0.25, 0.75, k), lerp(0.32, 0.86, k), lerp(0.42, 1.0, k)); WIN.setColorAt(i, _c); }
  WIN.instanceColor.needsUpdate = true;
  drawNeon(t, night); drawSign(t, night); drawSlot(t, night);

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
  const boxes = [[-4.3, 4.3, CHZ - 7.4, CHZ + 0.2, 0, 13, 'chapel'], [-27, -10, -30, -11.4, 0, 18, 'casino'], [10, 24, -30, -18, 0, 16, 'hotel'], [4.6, 9.8, -16.3, -10.1, 0, 4.8, 'shop'], [TW[0] - 6.5, TW[0] + 6.5, TW[2] - 6.5, TW[2] + 6.5, 0, TWH + 1, 'tower'], [MQ[0] - 2.6, MQ[0] + 2.6, MQ[2] - 0.3, MQ[2] + 0.3, 5, 8.3, 'sign'], [LIMO[0] - 3.8, LIMO[0] + 3.8, LIMO[2] - 1.1, LIMO[2] + 1.1, 0, 2, 'limo'], [-50, 50, 39.5, 48.5, 0, 9.5, 'far shops']];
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', adv: ADV.filter(a => a < DUR).map(r3), weds: WED_T.map(r3), bursts: BURSTS.map(b => [r3(b[0]), b[4]]), spins: SPINS.map(s => [r3(s[0]), r3(s[1]), r3(s[2]), r3(s[3]), s[4]]), line2: LINE2.map(q => r3(q.t0)),
  breaks: [0, 1].map(k => BROKEN[k].map((_, j) => r3(T.ended + 0.05 + j * 0.055))), coins: COINS.map(c => r3(c.t0 + c.d)), sign: SIGN_PH.slice(1).map(p => r3(p[0])), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 210px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '800 58px JBM', '800 22px Inter', '700 19px Inter', '800 132px Figtree', '800 230px Figtree', '800 220px JBM', '700 54px Inter', '800 64px JBM', '900 40px Inter', '800 44px JBM', '800 26px Figtree', '800 34px Figtree', '800 46px JBM', '800 132px JBM'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
