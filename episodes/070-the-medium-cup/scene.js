// The Medium Cup (episode 70, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a cinema's snack counter at night. Above the counter four display cups stand on a shelf (small, medium,
// large, giant) under a big screen. You order the medium; everyone in the line gets a medium too. At the turn a slider rail rises under the
// four cups (1x, 25x, 50x, 100x): the menu was a leverage slider all along. The small cup drops out of the menu and a quarter of the crowd
// sizes up; the knob slides to 25x, the medium; the lights go down and the screen shows the price; a 4% drop drains the medium cup; ten
// weeks on the screen, six of them hit the line; your own cup: a sip, then all of it. Night: the lobby empties, the knob still on 25x.
import * as THREE from 'three';
import { SKIN, rng, GB, person, sodaCup, popcornMachine, drinkFountain, stanchion, ropeGeo } from './kit.js';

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
const R = rng(20261370);
const OPEN = Object.assign({ words: 'scene', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                          // every cup in the line comes out a medium, one after another
  night: wt(1, 'night') - 0.05, order: wt(1, 'order') - 0.08, medium1: wt(1, 'medium', 0) - 0.08, whatever: wt(1, 'whatever') - 0.08, size1: wt(1, 'size') - 0.08, medium1b: wt(1, 'medium', 1) - 0.08, is1: wt(1, 'is') - 0.05,
  turn: S(2) - 0.05, same: wt(2, 'same') - 0.1, trade: wt(2, 'trade') - 0.12,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, skip: wt(4, 'skip') - 0.08, smallest: wt(4, 'smallest') - 0.1, biggest: wt(4, 'biggest') - 0.1, menu4: wt(4, 'menu') - 0.1, picks: wt(4, 'picks') - 0.08,
  b5: S(5) - 0.05, take: wt(5, 'Take') - 0.08, away: wt(5, 'away') - 0.08, below: wt(5, 'below') - 0.1, yours: wt(5, 'yours') - 0.1, nearly: wt(5, 'nearly') - 0.1, buyer: wt(5, 'buyer') - 0.1, four5: wt(5, 'four') - 0.1, sizes: wt(5, 'sizes') - 0.1, up5: wt(5, 'up') - 0.1,
  b6: S(6) - 0.05, leverage: wt(6, 'leverage') - 0.1, slider: wt(6, 'slider') - 0.1, hundred: wt(6, 'hundred') - 0.12,
  b7: S(7) - 0.05, n25a: wt(7, '25') - 0.1, feels: wt(7, 'feels') - 0.1, medium7: wt(7, 'medium') - 0.1,
  rehook: S(8) - 0.05, price8: wt(8, 'price') - 0.1, never8: wt(8, 'never') - 0.1, menu8: wt(8, 'menu') - 0.1,
  b9: S(9) - 0.05, n25b: wt(9, '25') - 0.1, n4a: wt(9, '4%') - 0.12, drop: wt(9, 'drop') - 0.1, takes: wt(9, 'takes') - 0.1, everything: wt(9, 'everything') - 0.1,
  b10: S(10) - 0.05, coin: wt(10, 'coin') - 0.1, n3: wt(10, '3%') - 0.1, does: wt(10, 'does') - 0.1, week: wt(10, 'week') - 0.1, six: wt(10, 'six') - 0.1, ten: wt(10, 'ten') - 0.1,
  b11: S(11) - 0.05, n4b: wt(11, '4%') - 0.1, drink: wt(11, 'drink') - 0.1, sip: wt(11, 'sip') - 0.12, at11: wt(11, 'At') - 0.05, n25c: wt(11, '25') - 0.1, whole: wt(11, 'whole') - 0.1, cup11: wt(11, 'cup') - 0.1,
  b12: S(12) - 0.05, maybe1: wt(12, 'Maybe', 0) - 0.1, chose: wt(12, 'chose') - 0.1, n25d: wt(12, '25') - 0.1, maybe2: wt(12, 'Maybe', 1) - 0.1, menu12: wt(12, 'menu') - 0.1, did: wt(12, 'did') - 0.1,
  end: E(12),
};
T.use = T.end + 0.3;
window.T = T;

// ───────────────────────── renderer, light (an indoor set: the sky presets only colour the light)
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 80, 400); scene.background = new THREE.Color(0x2A2030);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.3, 900);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 400; scene.add(sun, sun.target);
const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (fog, sunC, sunI, hemS, hemG, hemI, glow, bg) => ({ fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, glow, bg: hx(bg) });
const PRE = {
  LOBBY: P(0xF2E4CC, 0xFFF0D8, 3.2, 0xFFF4E4, 0xC9A47A, 1.75, 0, 0x3A2A3A),            // the lobby before the film: warm and bright
  WARM: P(0xEED6B4, 0xFFD8A8, 2.9, 0xF6DEC0, 0xB88A5A, 1.6, 0.15, 0x34253A),
  DIM: P(0x6A5A78, 0xB8A8E8, 1.55, 0x8A80C0, 0x4A3A4A, 1.05, 0.7, 0x1A1428),            // the lights go down: the film (the price) starts
  NIGHT: P(0x1C1A34, 0x8A9AE0, 1.25, 0x6A72C0, 0x2A2034, 1.0, 1, 0x0C0A18),
};
const SKY = [[0, 'LOBBY'], [T.b6, 'LOBBY'], [T.b7 + 0.8, 'WARM'], [T.rehook + 0.1, 'WARM'], [T.never8 + 0.3, 'DIM'], [T.b11 - 0.3, 'DIM'], [T.b11 + 0.6, 'WARM'], [T.b12 - 0.1, 'WARM'], [T.b12 + 1.6, 'NIGHT'], [DUR + 1, 'NIGHT']];
const sky = {};
function skyAt(t) {
  let i = 0; while (i < SKY.length - 2 && t >= SKY[i + 1][0]) i++;
  const a = PRE[SKY[i][1]], b = PRE[SKY[i + 1][1]], u = sm(SKY[i][0], SKY[i + 1][0], t);
  for (const k in a) sky[k] = Array.isArray(a[k]) ? [lerp(a[k][0], b[k][0], u), lerp(a[k][1], b[k][1], u), lerp(a[k][2], b[k][2], u)] : lerp(a[k], b[k], u);
  return sky;
}
function radial(inner, outer) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
const GLOWTX = radial('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)');
const glowSprite = (s, col = 0xFFE0A0) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWTX, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); sp.scale.setScalar(s); scene.add(sp); return sp; };

// ───────────────────────── the lobby: the counter along z (its front at x = 3), the back wall at x = 9, the lobby towards -x
const XW = 9.0, XC = 3.0, YS = 3.0, XS = 8.2;            // back wall, counter front, shelf top, the display cups' x
const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xE9DCC6 })); floor.receiveShadow = true; scene.add(floor);
const world = new GB();
for (let i = -12; i <= 6; i++) world.box(0.05, 0.012, 23, 0xD9C9AE, i * 1.5, 0.006, 0); for (let k = -7; k <= 7; k++) world.box(28, 0.012, 0.05, 0xD9C9AE, -3, 0.006, k * 1.5);    // floor tiles
world.box(13.5, 0.02, 7.4, 0x9A2430, -3.6, 0.012, 0.6); world.box(13.7, 0.018, 7.6, 0xD8B040, -3.6, 0.009, 0.6);                                                     // the red carpet of the queue
// walls: the back wall with a dark band for the menu and the screen, side walls with posters, a ceiling far up
world.box(0.5, 14, 23, 0xEDE3D2, XW + 0.25, 7, 0); world.box(0.12, 4.2, 13.4, 0x241C2C, XW - 0.02, 4.35, 0.3); world.box(0.14, 0.14, 13.6, 0xD8B040, XW - 0.05, 6.5, 0.3); world.box(0.14, 0.14, 13.6, 0xD8B040, XW - 0.05, 2.2, 0.3);
for (const sd of [-1, 1]) { world.box(30, 14, 0.5, 0xE6D9C4, -6, 7, sd * 11.5); world.box(30, 1.0, 0.56, 0x9A2430, -6, 0.5, sd * 11.5); world.box(30, 0.16, 0.6, 0xD8B040, -6, 1.05, sd * 11.5); }
const POSTER = [[0x2F5FA8, 0xF7C23A], [0xC8423A, 0xF2EEE2], [0x2FA39A, 0xE8508A], [0x7A4FA0, 0xF7C23A], [0xD9664A, 0x2A2E5A]];
for (let k = 0; k < 5; k++) for (const sd of [-1, 1]) {
  const x = -17 + k * 4.4, z = sd * (11.25 - 0.02), [c1, c2] = POSTER[(k + (sd > 0 ? 2 : 0)) % 5];
  world.box(2.5, 3.7, 0.08, 0xD8B040, x, 4.3, z); world.box(2.3, 3.5, 0.1, c1, x, 4.3, z); world.ball(0.6, 0, c2, x, 4.6, z - sd * 0.06, 1, 1, 0.2); world.box(1.6, 0.22, 0.12, c2, x, 3.2, z); world.box(1.1, 0.14, 0.12, 0xF6EFE2, x, 2.9, z);
}
// the doors to the halls (left wall), lit frames
for (const x of [-15, -9]) { world.box(2.6, 3.6, 0.1, 0x3A2A30, x, 1.8, -11.2); world.box(2.9, 0.2, 0.14, 0xD8B040, x, 3.7, -11.2); world.box(1.4, 0.4, 0.16, 0x9A2430, x, 4.2, -11.2); }
// the counter: red front panels with gold trim, a white top
world.box(1.3, 1.08, 13.2, 0xF4EFE6, XC + 0.65, 0.54, 0.3); world.box(0.06, 0.86, 13.0, 0xB8202A, XC - 0.02, 0.52, 0.3); world.box(0.08, 0.06, 13.2, 0xD8B040, XC - 0.03, 0.98, 0.3); world.box(1.42, 0.08, 13.4, 0xFBF8F2, XC + 0.66, 1.12, 0.3);
for (let k = 0; k < 6; k++) world.box(0.08, 0.86, 0.06, 0xD8B040, XC - 0.04, 0.52, -6.0 + k * 2.4 + 0.3);
world.box(1.4, 1.0, 13.0, 0xD9CFC0, 6.0, 0.5, 0.3); world.box(1.44, 0.06, 13.1, 0xF6F2EA, 6.0, 1.02, 0.3);                                                         // the back counter
for (const z of [-0.9, 2.1]) { world.box(0.5, 0.32, 0.5, 0x3A3F48, XC + 0.9, 1.32, z - 0.5); world.box(0.06, 0.26, 0.4, 0x8FDCFF, XC + 0.64, 1.36, z - 0.5); }  // tills
for (let k = 0; k < 6; k++) { const z = -5.6 + k * 0.32; world.cyl(0.13, 0.1, 0.3, 8, [0xC8302C, 0xF6EFE2][k % 2], XC + 1.0, 1.31, z); }                    // popcorn tubs on the counter
// the shelf for the display cups, its gold edge, and the menu board behind them
world.box(1.3, 0.16, 11.2, 0xF4EFE6, XS, YS - 0.08, 0.3); world.box(0.06, 0.18, 11.2, 0xD8B040, XS - 0.66, YS - 0.08, 0.3);
scene.add(world.mesh());
{ const pm = popcornMachine(); pm.position.set(6.0, 1.02, -4.6); pm.rotation.y = Math.PI; scene.add(pm); var CORN = pm.userData; var PMPOS = pm.position; }
{ const df = drinkFountain(); df.position.set(6.1, 1.02, 4.8); scene.add(df); }
// the queue ropes
{ const posts = [[-4.6, -2.4], [-1.6, -2.4], [1.4, -2.4], [-4.6, 0.6], [-1.6, 0.6], [1.4, 0.6], [-4.6, 3.6], [-1.6, 3.6], [1.4, 3.6]]; const rb = new GB();
  for (const [x, z] of posts) { const m = stanchion(); m.position.set(x, 0, z); scene.add(m); }
  for (const z of [-2.4, 0.6, 3.6]) for (const [a, b] of [[-4.6, -1.6], [-1.6, 1.4]]) rb.add(ropeGeo([a, z], [b, z]), 0xB8202A);
  scene.add(rb.mesh()); }
// ceiling lights (little lit discs; the ceiling itself faces down so a camera above it never sees it)
{ const c = new THREE.Mesh(new THREE.PlaneGeometry(40, 24).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x2A2230, side: THREE.FrontSide })); c.position.set(-6, 13.9, 0); scene.add(c); }

// ───────────────────────── the four display cups on the shelf (small, medium, large, giant), and the slider that rises under them
const CUPS = [{ k: 'S', h: 1.2, z: -2.4, lev: '1x' }, { k: 'M', h: 1.65, z: -0.95, lev: '25x' }, { k: 'L', h: 2.15, z: 0.85, lev: '50x' }, { k: 'XL', h: 3.0, z: 3.15, lev: '100x' }];
for (const c of CUPS) { c.g = sodaCup(c.h, { r: 0.26 * c.h + 0.12, opacity: 0.42 }); c.g.position.set(XS, YS, c.z); scene.add(c.g); c.glow = glowSprite(c.h * 2.4, 0xFFC86A); c.glow.position.set(XS - 0.4, YS + c.h * 0.55, c.z); }
const RAIL = { x: XS - 0.78, y: YS - 0.62, z0: CUPS[0].z - 0.8, z1: CUPS[3].z + 1.1 };
const railG = new THREE.Group(); scene.add(railG);
{ const b = new GB(); b.box(0.16, 0.36, RAIL.z1 - RAIL.z0, 0x14141E, RAIL.x, RAIL.y, (RAIL.z0 + RAIL.z1) / 2); b.box(0.18, 0.06, RAIL.z1 - RAIL.z0 + 0.12, 0xD8B040, RAIL.x - 0.01, RAIL.y + 0.2, (RAIL.z0 + RAIL.z1) / 2); b.box(0.18, 0.06, RAIL.z1 - RAIL.z0 + 0.12, 0xD8B040, RAIL.x - 0.01, RAIL.y - 0.2, (RAIL.z0 + RAIL.z1) / 2);
  for (const c of CUPS) b.box(0.2, 0.62, 0.09, 0xF6F2EA, RAIL.x - 0.03, RAIL.y - 0.1, c.z); railG.add(b.mesh()); }
const railFill = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 1).translate(0, 0, 0.5), new THREE.MeshBasicMaterial({ color: 0xF7A600, toneMapped: false })); railFill.position.set(RAIL.x - 0.04, RAIL.y, RAIL.z0); railG.add(railFill);
const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.3, 20).rotateZ(Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xFFFFFF, emissive: 0xF7A600, emissiveIntensity: 0.45 })); railG.add(knob);
const knobGlow = glowSprite(1.5, 0xFFB43A);
// the big screen above: NOW SHOWING before the rehook, then the price (one week), then ten weeks
const SCR = { x: XW - 0.06, y: 9.3, z: 0.6, w: 7.6, h: 3.8 };
const scv = document.createElement('canvas'); scv.width = 1600; scv.height = 800; const sg = scv.getContext('2d');
const stx = new THREE.CanvasTexture(scv); stx.colorSpace = THREE.SRGBColorSpace;
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCR.w, SCR.h).rotateY(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: stx, toneMapped: false })); screen.position.set(SCR.x, SCR.y, SCR.z); scene.add(screen);
{ const b = new GB(); b.box(0.16, SCR.h + 0.36, 0.18, 0x1A1620, SCR.x + 0.02, SCR.y, SCR.z - SCR.w / 2 - 0.09); b.box(0.16, SCR.h + 0.36, 0.18, 0x1A1620, SCR.x + 0.02, SCR.y, SCR.z + SCR.w / 2 + 0.09); b.box(0.16, 0.18, SCR.w + 0.36, 0x1A1620, SCR.x + 0.02, SCR.y + SCR.h / 2 + 0.09, SCR.z); b.box(0.16, 0.18, SCR.w + 0.36, 0x1A1620, SCR.x + 0.02, SCR.y - SCR.h / 2 - 0.09, SCR.z); scene.add(b.mesh()); }
const screenGlow = glowSprite(11, 0x8FB4FF); screenGlow.position.set(SCR.x - 1.2, SCR.y, SCR.z);
// the prices: one week for the 4% drop, then ten weeks of a price that moves about 3% a day (no trend), six of which touch -4% (odds.py: 61%)
const NPT = 7 * 24;                                                       // hourly points in a week
function walk(seed) { const r = rng(seed); const a = [0]; for (let i = 1; i <= NPT; i++) { let g = 0; for (let k = 0; k < 6; k++) g += r(); a.push(a[i - 1] + (g - 3) * Math.sqrt(2) * 0.03 / Math.sqrt(24)); } return a.map(x => Math.exp(x) - 1); }
const firstHit = p => p.findIndex(v => v <= -0.04);
const WEEKS = []; { const hits = [], miss = []; for (let s = 1; hits.length < 6 || miss.length < 4; s++) { const p = walk(7000 + s), h = firstHit(p); if (h > 30 && hits.length < 6 && Math.min(...p) > -0.075) hits.push({ p, h }); else if (h < 0 && miss.length < 4 && Math.max(...p) < 0.06 && Math.min(...p) < -0.012) miss.push({ p, h: -1 }); }
  const order = [1, 0, 1, 1, 0, 1, 0, 1, 1, 0]; for (const o of order) WEEKS.push(o ? hits.shift() : miss.shift()); }
const ONE = (() => { const a = []; for (let i = 0; i <= NPT; i++) { const u = i / NPT; a.push(0.006 * Math.sin(u * 19) + 0.004 * Math.sin(u * 47 + 1) + 0.01 * u - (u > 0.55 ? 0.052 * eo(c01((u - 0.55) / 0.08)) : 0)); } return a; })();
function drawScreen(t, night) {
  const g = sg, w = scv.width, h = scv.height;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  if (t < T.rehook + 0.45) {                                              // NOW SHOWING: an abstract film poster that slowly drifts
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#2A1C4A'); gr.addColorStop(1, '#7A2A3A'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 7; k++) { g.fillStyle = ['#F7C23A', '#E8508A', '#3FA7E0', '#4CC38A'][k % 4]; g.globalAlpha = 0.18; g.beginPath(); g.arc((k * 260 + t * 40) % (w + 300) - 150, 400 + 220 * Math.sin(k * 1.7 + t * 0.5), 120 + 40 * (k % 3), 0, 7); g.fill(); }
    const f = seg(t, T.rehook - 0.15, T.rehook + 0.45); if (f > 0) { g.fillStyle = `rgba(4,6,16,${f})`; g.fillRect(0, 0, w, h); }
    stx.needsUpdate = true; return;
  }
  g.fillStyle = '#070A18'; g.fillRect(0, 0, w, h);
  const ten = seg(t, T.b10 - 0.2, T.b10 + 0.3);
  if (ten < 1) {                                                         // one week: the price wanders, then drops 4% on "4%"
    g.globalAlpha = 1 - ten;
    const x0 = 90, x1 = w - 90, y0 = 120, y1 = h - 70, lo = -0.07, hi = 0.03, Y = v => y0 + (hi - v) / (hi - lo) * (y1 - y0);
    g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 3; for (const v of [0, -0.04]) { g.beginPath(); g.moveTo(x0, Y(v)); g.lineTo(x1, Y(v)); g.stroke(); }
    g.setLineDash([22, 16]); g.strokeStyle = 'rgba(255,90,78,0.85)'; g.lineWidth = 5; g.beginPath(); g.moveTo(x0, Y(-0.04)); g.lineTo(x1, Y(-0.04)); g.stroke(); g.setLineDash([]);
    g.font = '800 64px JBM, monospace'; g.fillStyle = '#FF7A6B'; g.textAlign = 'right'; g.fillText('-4%', x1 - 8, Y(-0.04) + 70);
    const shown = c01((t - T.rehook - 0.1) / (T.n4a + 0.5 - T.rehook - 0.1)) * (0.55 + 0.08) + seg(t, T.n4a + 0.5, T.everything + 0.4) * 0.37;
    const n = Math.max(2, Math.floor(shown * NPT)); g.lineWidth = 9; g.lineJoin = 'round'; g.lineCap = 'round';
    let hitAt = -1; for (let i = 0; i <= n; i++) if (ONE[i] <= -0.04) { hitAt = i; break; }
    g.strokeStyle = '#F7A600'; g.shadowColor = 'rgba(247,166,0,0.8)'; g.shadowBlur = 18; g.beginPath(); for (let i = 0; i <= n; i++) { const x = x0 + i / NPT * (x1 - x0), y = Y(ONE[i]); i ? g.lineTo(x, y) : g.moveTo(x, y); if (hitAt > 0 && i === hitAt) { g.stroke(); g.strokeStyle = '#FF5A4E'; g.shadowColor = 'rgba(255,90,78,0.9)'; g.beginPath(); g.moveTo(x, y); } } g.stroke(); g.shadowBlur = 0;
    const xe = x0 + n / NPT * (x1 - x0), ye = Y(ONE[n]); g.fillStyle = '#fff'; g.beginPath(); g.arc(xe, ye, 13, 0, 7); g.fill();
    g.font = '700 44px Inter, sans-serif'; g.fillStyle = 'rgba(255,225,160,0.85)'; g.textAlign = 'left'; g.fillText('PRICE · ONE WEEK', x0, 74);
  }
  if (ten > 0) {                                                         // ten weeks, two rows of five; six touch the red line
    g.globalAlpha = ten;
    const gx = 18, gy = 24, ox = 24, oy = 24, pw = (w - 2 * ox - 4 * gx) / 5, ph = (h - 2 * oy - gy) / 2;
    const tStart = T.does - 0.3, tStep = (T.six + 0.2 - tStart) / 10;
    WEEKS.forEach((wk, k) => {
      const cx = ox + (k % 5) * (pw + gx), cy = oy + Math.floor(k / 5) * (ph + gy), lo = -0.08, hi = 0.06, Y = v => cy + 20 + (hi - v) / (hi - lo) * (ph - 40);
      const u = c01((t - (T.b10 + 0.2 + k * 0.08)) / 1.1), done = t > tStart + k * tStep, hit = wk.h > 0;
      g.fillStyle = done && hit ? 'rgba(255,90,78,0.16)' : 'rgba(255,255,255,0.05)'; g.fillRect(cx, cy, pw, ph);
      g.strokeStyle = done ? (hit ? '#FF5A4E' : 'rgba(247,166,0,0.7)') : 'rgba(255,255,255,0.18)'; g.lineWidth = done ? 5 : 3; g.strokeRect(cx, cy, pw, ph);
      g.setLineDash([12, 10]); g.strokeStyle = 'rgba(255,90,78,0.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx + 8, Y(-0.04)); g.lineTo(cx + pw - 8, Y(-0.04)); g.stroke(); g.setLineDash([]);
      const n = Math.max(2, Math.floor((done ? 1 : u * 0.6) * NPT)); g.lineWidth = 7; g.strokeStyle = done && hit ? '#FF5A4E' : '#F7A600'; g.beginPath();
      for (let i = 0; i <= n; i++) { const x = cx + 8 + i / NPT * (pw - 16), y = Y(Math.max(lo, Math.min(hi, wk.p[i]))); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
      if (done && hit) { const xh = cx + 8 + wk.h / NPT * (pw - 16); g.fillStyle = '#fff'; g.beginPath(); g.arc(xh, Y(-0.04), 9, 0, 7); g.fill(); g.font = '800 60px Figtree, sans-serif'; g.fillStyle = '#FF7A6B'; g.textAlign = 'right'; g.fillText('✕', cx + pw - 14, cy + 62); }
      g.font = '700 30px Inter, sans-serif'; g.fillStyle = 'rgba(255,255,255,0.6)'; g.textAlign = 'left'; g.fillText('WEEK ' + (k + 1), cx + 14, cy + ph - 16);
    });
  }
  g.globalAlpha = 1; stx.needsUpdate = true;
}

// ───────────────────────── people
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
function figure(rr, o = {}) {           // a person with a forearm and a cup (the cup sits in front of them, at the right hand)
  const g = new THREE.Group(); const top = o.robe ?? TOPS[Math.floor(rr() * TOPS.length)];
  const p = person({ robe: top, skin: o.skin ?? SKIN[Math.floor(rr() * SKIN.length)], short: o.short ?? HAIR[Math.floor(rr() * HAIR.length)], shirt: o.shirt, apron: o.apron, s: o.s ?? (0.94 + rr() * 0.1) });
  if (o.mat) p.material = o.mat; g.add(p);
  const arm = new THREE.Group(); { const b = new GB(); b.cyl(0.07, 0.08, 0.5, 6, top, 0, -0.25, 0); b.ball(0.085, 0, o.skin ?? 0x8D5E3F, 0, -0.5, 0); const m = b.mesh(); if (o.mat) m.material = o.mat; arm.add(m); }
  arm.position.set(0.12, 1.18, 0.27); arm.rotation.z = 1.25; g.add(arm);
  g.userData = { arm, ph: rr() * 6.28, cups: {} };
  scene.add(g); return g;
}
const holdCup = (f, h, level = 1) => { const c = sodaCup(h, { r: 0.11 * (h / 0.36) + 0.02, opacity: 0.5 }); c.position.set(0.5, 0.86, 0.27); c.userData.set(level); f.add(c); return c; };
// cashiers behind the counter (facing -x)
const CASH = [-0.9, 2.1].map((z, i) => { const f = figure(R, { robe: 0xB8202A, apron: true, s: 1.0 }); f.position.set(XC + 2.0, 0, z); f.rotation.y = Math.PI; return f; });
// you, at the counter in the left line, and the line behind you
const YOU0 = [XC - 0.62, -0.9];
const youG = figure(R, { robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5, mat: YOU_MAT, s: 1.0 });
const youCup = holdCup(youG, 0.46); youCup.visible = false;
const handCup = sodaCup(0.46, { r: 0.16, opacity: 0.5 }); scene.add(handCup);              // the medium on its way from the till to your hand (frame 0)
const LINE = [], CROWD = [], WALK = [];
for (let k = 0; k < 4; k++) { const f = figure(R); f.position.set(YOU0[0] - 1.15 * (k + 1), 0, YOU0[1] + (R() - 0.5) * 0.25); f.userData.cupT = T.beat2 + 0.12 * k; f.userData.cup = holdCup(f, 0.46); LINE.push(f); }
for (let k = 0; k < 4; k++) { const f = figure(R); f.position.set(XC - 0.62 - 1.15 * k, 0, 2.1 + (R() - 0.5) * 0.25); f.userData.cupT = T.beat2 + 0.06 + 0.12 * k; f.userData.cup = holdCup(f, 0.46); LINE.push(f); }
// the crowd in the lobby, every one with a medium; four of them size up when the small cup leaves the menu
const CROWD_POS = [[-5.9, -3.7], [-7.2, -2.2], [-6.0, 3.9], [-8.6, -3.9], [-9.4, 0.4], [-7.6, 2.4], [-10.8, -2.3], [-11.6, 2.9], [-9.0, 4.3], [-12.6, -0.6], [-13.8, -3.3], [-14.2, 1.8], [-6.5, 0.3]];
const UPS = [1, 4, 8, 11];                                                    // 4 of 13 (the study: 23%; "nearly one in four")
CROWD_POS.forEach(([x, z], k) => { const f = figure(R); f.position.set(x, 0, z); f.rotation.y = (k % 2 ? 1 : -1) * Math.PI / 2 + (R() - 0.5) * 0.9; f.userData.cupT = T.beat2 + 0.5 + 0.07 * k; f.userData.cup = holdCup(f, 0.46); if (UPS.includes(k)) f.userData.big = holdCup(f, 0.66); CROWD.push(f); });
// people crossing the lobby (something always moves)
for (const [z, x0, sp, ph] of [[-8.6, 2, -1.1, 0], [9.0, -16, 1.0, 3], [-9.8, -16, 0.9, 11], [9.8, 1, -1.2, 7]]) { const f = figure(R); f.userData.walk = { z, x0, sp, ph }; WALK.push(f); }
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 14, 1.3); scene.add(youLight);
// where you stand: at the counter until S4, then you walk into the lobby and turn to face it
const YP = [YOU0, [2.2, -3.4], [-2.2, -4.6]];
const L1 = Math.hypot(YP[1][0] - YP[0][0], YP[1][1] - YP[0][1]), L2 = Math.hypot(YP[2][0] - YP[1][0], YP[2][1] - YP[1][1]);
const RY1 = Math.atan2(-(YP[1][1] - YP[0][1]), YP[1][0] - YP[0][0]), RY2 = Math.atan2(-(YP[2][1] - YP[1][1]), YP[2][0] - YP[1][0]), RYEND = 2.6;
function youAt(t) {                                                       // [x, z, rotation.y, walking]
  const a = T.b4 + 0.45, b = T.b4 + 3.3, u = eio(seg(t, a, b)), d = u * (L1 + L2);
  let x, z; if (d < L1) { const v = d / L1; x = lerp(YP[0][0], YP[1][0], v); z = lerp(YP[0][1], YP[1][1], v); } else { const v = (d - L1) / L2; x = lerp(YP[1][0], YP[2][0], v); z = lerp(YP[1][1], YP[2][1], v); }
  let ry = lerp(0, RY1, eio(seg(t, a - 0.35, a + 0.15)));
  if (d >= L1 * 0.8) ry = lerp(RY1, RY2, eio(c01((d - L1 * 0.8) / (L1 * 0.2 + 0.6))));
  if (t > b - 0.2) ry = lerp(RY2, RYEND, eio(seg(t, b - 0.2, b + 0.4)));
  return [x, z, ry, u > 0 && u < 1 ? 1 : 0];
}
const youTg = (dx = 0, dy = 0, dz = 0) => t => { const p = youAt(t); return [p[0] + dx, dy, p[1] + dz]; };
const exitT = (k) => T.b12 + 0.3 + 0.12 * k;                                  // night: everybody goes in to the film

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame)
const CAM = [
  { t: 0, tg: [1.9, 2.0, 0.25], d: 21, az: -80, el: 22, dn: 4 },                                     // frame 0: the counter, the cups on the shelf, the two lines, you being handed the medium
  { t: 1.15, tg: [1.4, 1.9, 0.1], d: 19.5, az: -78, el: 22, dn: 4, mv: 1 },
  { t: T.beat2 + 0.4, tg: [0.0, 1.1, 0.6], d: 12.5, az: -62, el: 24, dn: 4, mv: 4 },               // beat 2: down the lines, every cup a medium
  { t: T.whatever + 0.05, tg: [-0.3, 1.1, 0.55], d: 12.2, az: -61, el: 24, dn: 4 },
  { t: T.size1 + 0.55, tg: [XS - 0.6, 3.9, 0.6], d: 23, az: -88, el: 7, dn: 1.5, mv: 4 },          // "whatever size": the shelf; the four cups grow
  { t: T.turn, tg: [XS - 0.6, 3.9, 0.6], d: 22, az: -89, el: 7, dn: 1.5 },
  { t: T.same + 0.2, tg: [XS - 0.6, 3.3, 0.6], d: 20.5, az: -90, el: 6, dn: 1.5, mv: 3 },             // the turn: the slider rises under the cups
  { t: T.why - 0.25, tg: [XS - 0.6, 3.3, 0.6], d: 19.9, az: -91, el: 6, dn: 1.5 },
  { t: T.why + 0.65, tg: [-3.4, 0.6, 0.0], d: 31, az: -90, el: 44, dn: 3, mv: 4 },                    // "here's why": above the lobby, a medium in every hand
  { t: T.b4 - 0.1, tg: [-3.4, 0.6, 0.2], d: 29.8, az: -91, el: 43, dn: 3 },
  { t: T.smallest + 0.2, tg: [XS - 0.6, 3.6, 0.1], d: 21, az: -92, el: 6, dn: 1.5, mv: 4 },           // the smallest ...
  { t: T.biggest - 0.05, tg: [XS - 0.6, 3.6, 0.6], d: 21, az: -90, el: 6, dn: 1.5 },
  { t: T.biggest + 0.3, tg: [XS - 0.6, 3.7, 1.1], d: 21.5, az: -88, el: 6, dn: 1.5, mv: 3 },          // ... and the biggest
  { t: T.menu4 - 0.1, tg: [XS - 0.6, 3.7, 0.9], d: 21.5, az: -88, el: 6, dn: 1.5 },
  { t: T.menu4 + 0.3, tg: [XS - 0.6, 3.5, -0.6], d: 15, az: -92, el: 6, dn: 1.5, mv: 3 },              // the menu picks: the medium
  { t: T.b5, tg: [XS - 0.6, 3.5, -0.7], d: 14.5, az: -93, el: 6, dn: 1.5 },
  { t: T.take + 0.3, tg: [XS - 0.6, 3.2, -1.2], d: 14, az: -95, el: 6, dn: 1.5, mv: 3 },              // the small cup leaves the menu
  { t: T.nearly - 0.45, tg: [XS - 0.6, 3.2, -1.1], d: 13.7, az: -95, el: 6, dn: 1.5 },
  { t: T.nearly + 0.5, tg: [-9.6, 0.8, 0.4], d: 19.5, az: -80, el: 32, dn: 7, mv: 4 },              // the crowd: four of them size up (the board sits above)
  { t: T.b6 - 0.25, tg: [-9.6, 0.8, 0.6], d: 18.7, az: -83, el: 32, dn: 7 },
  { t: T.b6 + 0.6, tg: [XS - 0.6, 3.5, 0.35], d: 21.5, az: -89, el: 5, dn: 1.5, mv: 4 },                 // the slider lights up to 100x
  { t: T.hundred + 0.2, tg: [XS - 0.6, 3.5, 0.55], d: 21, az: -88, el: 5, dn: 1.5 },
  { t: T.n25a + 0.2, tg: [XS - 0.6, 3.2, -0.6], d: 14.5, az: -93, el: 5, dn: 1.5, mv: 3 },             // the knob slides to 25x, the medium
  { t: T.rehook - 0.15, tg: [XS - 0.6, 3.3, -0.6], d: 14.05, az: -94, el: 5, dn: 1.5 },
  { t: T.rehook + 0.85, tg: [XS - 0.4, 7.2, 0.6], d: 21, az: -90, el: 3, dn: 0.5, mv: 4 },             // rehook: the lights go down, the screen shows the price
  { t: T.b9 - 0.05, tg: [XS - 0.4, 7.2, 0.6], d: 20.5, az: -90, el: 3, dn: 0.5 },
  { t: T.n4a + 0.6, tg: [XS - 0.4, 6.8, 0.0], d: 21, az: -91, el: 4, dn: 0.5, mv: 1 },
  { t: T.everything - 0.05, tg: [XS - 0.6, 3.9, -0.8], d: 13.5, az: -93, el: 4, dn: 4.5, mv: 3 },          // "everything": the medium drains
  { t: T.b10 - 0.1, tg: [XS - 0.6, 3.9, -0.8], d: 13, az: -94, el: 4, dn: 4.5 },
  { t: T.b10 + 0.5, tg: [XS - 0.4, 8.6, 0.6], d: 19.5, az: -90, el: 2, dn: -1.5, mv: 3 },             // ten weeks on the screen
  { t: T.b11 - 0.25, tg: [XS - 0.4, 8.6, 0.6], d: 18.8, az: -90, el: 2, dn: -1.5 },
  { t: T.b11 + 0.55, tg: youTg(-0.1, 1.2, 0), d: 6.6, az: -140, el: 9, dn: 4, mv: 3 },               // your own cup: a sip ...
  { t: T.at11, tg: youTg(-0.1, 1.2, 0), d: 6.0, az: -144, el: 9, dn: 4 },
  { t: T.whole + 0.25, tg: youTg(-0.1, 1.1, 0), d: 5.4, az: -148, el: 9, dn: 4, mv: 3 },             // ... then the whole cup
  { t: T.b12 - 0.05, tg: youTg(-0.1, 1.1, 0), d: 5.2, az: -150, el: 9, dn: 4 },
  { t: T.b12 + 0.45, tg: [-1.4, 1.6, -3.4], d: 11, az: -112, el: 14, dn: 4, mv: 1 },
  { t: T.b12 + 1.3, tg: [1.6, 2.2, -2.4], d: 24, az: -86, el: 22, dn: 4.5, mv: 1 },                  // night: the lobby empties; you, the cups, the knob on 25x
  { t: DUR + 0.4, tg: [1.4, 2.4, -2.5], d: 21.5, az: -88, el: 21, dn: 5.5 },
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u); else if (b.mv === 4) u = u * u * (3 - 2 * u);   // 4: smoothstep, a gentle start and stop for the long moves
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const d = lerp(a.d, b.d, u), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.008 * d, Math.sin(t * 1.3 + 1) * 0.006 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 1.2), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, chips, labels, boards)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
{ const st = document.createElement('style'); st.textContent = `
.dots .g i.u{background:#F7A600;border-color:#F7A600;box-shadow:0 0 10px rgba(247,166,0,.8);}
.dots .g i.m{background:rgba(255,255,255,.28);border-color:rgba(255,255,255,.4);}
.tag.red{color:#fff;background:#E0342C;border-color:#E0342C;}
.tag.lev{font:800 32px/1 'JBM',monospace;letter-spacing:0;padding:9px 14px 8px;text-transform:none;}
.board.bars{width:820px;} .board.bars .br .w{width:230px;} .board.bars .bar{width:360px;} .strip.wk{width:820px;}
.board.bars .bar i.full{background:#F7A600;} .board.bars .br + .br .bar i{background:#F7A600;}
.board.bars .bar i.zero{background:#FF5A4E;}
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
banEl = BAN ? mk('ban', (BAN.sub ? `<div class="s">${BAN.sub}</div>` : '') + `<div class="n">${BAN.lines.map(mark).join('\n')}</div>`) : null;
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', 'same thing · when you trade');
const youTag = mk('tag am', 'you'), medTag = mk('tag am', 'medium');
const cupTags = CUPS.map(c => mk('tag lg', c.k === 'XL' ? 'giant' : c.k === 'S' ? 'small' : c.k === 'M' ? 'medium' : 'large'));
const levTags = CUPS.map(c => mk('tag lev', c.lev));
const skipTags = [mk('tag red', '✕ skip'), mk('tag red', '✕ skip')];
const nowTag = mk('tag am', 'yours · now the smallest');
const upTags = UPS.map(() => mk('tag gr', '▲ sized up'));
const dotsEl = mk('dots', '<div class="t">their cup became the <b>smallest</b></div><div class="g">' + '<i></i>'.repeat(100) + '</div><div class="f"><span><b>23%</b> sized up</span></div><div class="src">102 people · Sharpe, Staelin &amp; Huber, J. Consumer Research 2008</div>');
const dotI = [...dotsEl.querySelectorAll('.g i')], dotF = dotsEl.querySelector('.f'), dotSrc = dotsEl.querySelector('.src');
const UPDOT = []; { const rr = rng(2370); while (UPDOT.length < 23) { const k = Math.floor(rr() * 100); if (!UPDOT.includes(k)) UPDOT.push(k); } }
const feelTag = mk('tag am lg', '<b>25x</b> · feels like a medium'), hundredTag = mk('tag red lg', '<b>100x</b>');
const rehookChip = mk('chip am', 'the price never reads the menu');
const mathEl = mk('board', '<div class="t">at 25x, a 4% drop</div><div class="row"><b>4%</b>×<b>25</b></div><div class="d">= 100% of what you put in</div>');
const weekEl = mk('strip wk', '<div class="t">a coin that moves <b>3%</b> a day · <b>25x</b></div><div class="f">−4% within a week: <b>6</b> weeks in <b>10</b></div><div class="src">our model: no trend, watched all week</div>');
const barsEl = mk('board bars', '<div class="t">−4%</div><div class="br"><div class="w">your drink</div><div class="bar"><i class="full"></i></div><div class="g">96%</div></div><div class="br"><div class="w">at <b>25x</b></div><div class="bar"><i class="full"></i></div><div class="g">0%</div></div>');
const barI = [...barsEl.querySelectorAll('.bar i')], barG = [...barsEl.querySelectorAll('.g')];
const sipTag = mk('tag lg', '4% · <b>a sip</b>'), wholeTag = mk('tag red lg', '25x · <b>the whole cup</b>');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
  for (const e of [weekEl]) { const f = e.querySelector('.f'); if (f.scrollWidth > 860) f.style.fontSize = (31 * 860 / f.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Drinks: Sharpe, Staelin & Huber, J. Consumer Research 2008 (an online study of 304 adults). Leverage: 25 × 4% = 100% of the margin, before fees.\nOdds: our model of a price with no trend that moves about 3% a day. An illustration, not a trading rule. Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.7, 0.01, 0.3), 1);
  const y = youAt(t);
  putW(youTag, proj(y[0], 2.25, y[1]), Math.max(win(t, -1, T.whatever + 0.05, 0.01, 0.2), win(t, T.b4 + 0.6, T.b4 + 3.4, 0.2, 0.2), win(t, T.b12 + 1.3, DUR + 1, 0.3, 0.1)), 1);
  putW(medTag, proj(y[0] + 0.55, 1.5, y[1] + 0.3), win(t, 0.75, T.whatever + 0.05, 0.15, 0.2), pop(t, 0.75));
  // the display cups: their names, then the levels on the slider
  CUPS.forEach((c, i) => {
    const gs = c.g.scale.y, top = proj(XS - 0.4, YS + c.h * gs + 0.55, c.z);
    putW(cupTags[i], top, Math.max(win(t, T.whatever + 0.3, T.same - 0.05, 0.2, 0.2), i === 1 ? win(t, T.menu4, T.b5 + 0.2, 0.2, 0.2) : 0) * (c.k === 'S' && t > T.take ? 0 : 1), pop(t, T.whatever + 0.3 + i * 0.07), 560, 1500);
    const lv = proj(RAIL.x - 0.1, RAIL.y - 0.62, c.z), onS = lv[0] > 70 && lv[0] < W - 70 ? 1 : 0, rise = seg(t, T.same + 0.1 + i * 0.12, T.same + 0.35 + i * 0.12);
    putW(levTags[i], lv, Math.max(win(t, T.same + 0.1 + i * 0.12, T.why + 0.15, 0.12, 0.2), win(t, T.b6 + 0.4 + i * 0.25, T.rehook + 0.6, 0.15, 0.25), i === 1 ? win(t, T.everything, T.b10 + 0.1, 0.2, 0.2) : 0) * onS, Math.max(pop(t, T.same + 0.1 + i * 0.12), pop(t, T.b6 + 0.4 + i * 0.25)) * (1 + 0.12 * win(t, i === 1 ? T.n25a : 99, (i === 1 ? T.n25a : 99) + 0.4, 0.08, 0.2)), 560, 1500);
  });
  // skip the smallest and the biggest
  { const ps = proj(XS - 0.6, YS + CUPS[0].h * 0.55, CUPS[0].z), pb = proj(XS - 0.6, YS + CUPS[3].h * 0.55, CUPS[3].z);
    putW(skipTags[0], ps, win(t, T.smallest, T.b5 + 0.1, 0.15, 0.2), pop(t, T.smallest)); putW(skipTags[1], pb, win(t, T.biggest, T.b5 + 0.1, 0.15, 0.2), pop(t, T.biggest)); }
  putW(nowTag, proj(XS - 0.5, YS + CUPS[1].h + 0.75, CUPS[1].z), win(t, T.yours, T.nearly + 0.25, 0.15, 0.2), pop(t, T.yours));
  // the crowd: four size up
  UPS.forEach((k, j) => { const f = CROWD[k]; putW(upTags[j], proj(f.position.x, 2.35, f.position.z), win(t, T.four5 - 0.15 + j * 0.16, T.b6 - 0.05, 0.15, 0.2), pop(t, T.four5 - 0.15 + j * 0.16)); });
  { const o = win(t, T.nearly - 0.05, T.b6 - 0.05, 0.25, 0.25), n = Math.floor(c01((t - T.buyer) / 0.9) * 23.001);
    dotI.forEach((e, i) => setCls(e, UPDOT.indexOf(i) >= 0 && UPDOT.indexOf(i) < n ? 'u' : 'm')); dotF.style.opacity = seg(t, T.four5, T.four5 + 0.3).toFixed(2); dotSrc.style.opacity = seg(t, T.sizes, T.sizes + 0.3).toFixed(2);
    put(dotsEl, W / 2, 790, o, pop(t, T.nearly - 0.05)); }
  // the slider: 100x, then 25x feels like a medium
  putW(hundredTag, proj(XS - 0.6, YS + CUPS[3].h + 0.9, CUPS[3].z), win(t, T.hundred, T.n25a + 0.1, 0.15, 0.2), pop(t, T.hundred));
  putW(feelTag, proj(XS - 0.6, YS + CUPS[1].h + 0.95, CUPS[1].z), win(t, T.feels - 0.05, T.rehook + 0.3, 0.2, 0.25), pop(t, T.feels - 0.05));
  put(chipA, W / 2, 472, win(t, T.same - 0.05, T.why - 0.05, 0.2, 0.2), pop(t, T.same - 0.05));
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.smallest - 0.1, T.menu4 + 0.6, 'you skip both ends'], [T.menu4 + 0.6, T.b5 - 0.1, 'the menu picks your size'], [T.take - 0.05, T.nearly - 0.2, 'take away the small cup'], [T.leverage, T.n25a - 0.15, 'your leverage slider'], [T.b9 + 0.1, T.n4a - 0.15, '25x'], [T.b12 + 1.4, DUR + 1, 'cinema night · the knob still on 25x']]) { const o = win(t, a, b, 0.2, 0.2); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co * (t > T.maybe1 ? 0 : 1), cp);
  put(rehookChip, W / 2, 412, win(t, T.price8, T.b9 + 0.25, 0.18, 0.2), pop(t, T.price8));
  // 4% x 25 = everything
  { const o = win(t, T.takes - 0.1, T.b10 - 0.1, 0.22, 0.25); put(mathEl, W / 2, 700, o, pop(t, T.takes - 0.1)); mathEl.querySelector('.d').style.opacity = seg(t, T.everything, T.everything + 0.3).toFixed(2); }
  // ten weeks
  { const o = win(t, T.coin, T.b11 - 0.15, 0.22, 0.25); weekEl.querySelector('.f').style.opacity = seg(t, T.six, T.six + 0.3).toFixed(2); weekEl.querySelector('.src').style.opacity = seg(t, T.ten, T.ten + 0.3).toFixed(2); put(weekEl, W / 2, 1290, o, pop(t, T.coin)); }
  // a sip, then the whole cup
  { const o = win(t, T.n4b - 0.05, T.b12 - 0.1, 0.22, 0.25), a = eo(seg(t, T.sip, T.sip + 0.5)), b = eo(seg(t, T.whole, T.whole + 0.35));
    barI[0].style.width = (100 - 4 * a).toFixed(1) + '%'; barI[1].style.width = (100 - 100 * b).toFixed(1) + '%'; barG[0].style.opacity = a.toFixed(2); barG[1].style.opacity = b.toFixed(2);
    put(barsEl, W / 2, 1290, o, pop(t, T.n4b - 0.05)); }
  { const p = youCup.getWorldPosition(new THREE.Vector3()); putW(sipTag, proj(p.x, p.y + 0.75, p.z), win(t, T.sip, T.at11 + 0.2, 0.15, 0.2), pop(t, T.sip), 700); putW(wholeTag, proj(p.x, p.y + 0.75, p.z), win(t, T.whole, T.b12 - 0.05, 0.15, 0.2), pop(t, T.whole), 700); }
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 940, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
const _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3();
function cupLevelOfDisplay(i, t) { if (i === 1) return 1 - eo(seg(t, T.everything, T.everything + 0.55)) + eo(seg(t, T.b12 + 0.4, T.b12 + 1.6)) * 0; return 1; }
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  scene.background.setRGB(...s.bg); scene.fog.color.setRGB(...s.fog);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const sd = [-0.49, 0.81, -0.33];
  // the display cups: they grow on "whatever size", come back at the turn; the small one leaves on "take away" and returns for the slider
  const grow = 1 + 0.22 * eio(seg(t, T.whatever, T.size1 + 0.5)) * (1 - eio(seg(t, T.turn - 0.1, T.same + 0.2)));
  CUPS.forEach((c, i) => {
    let sc = grow, y = YS;
    if (i === 0) { const gone = eio(seg(t, T.take + 0.05, T.away + 0.45)) * (1 - back(seg(t, T.b6 + 0.1, T.b6 + 0.55))); sc *= Math.max(0.001, 1 - gone); y = YS - 0.25 * gone; c.g.visible = gone < 0.98; }
    c.g.scale.setScalar(sc); c.g.position.y = y;
    const lit = i === 1 ? Math.max(win(t, T.medium1, T.whatever + 0.4, 0.15, 0.3), win(t, T.menu4, T.b5 + 0.4, 0.2, 0.3), win(t, T.n25a, T.everything + 0.2, 0.2, 0.3), win(t, T.b12 + 1.2, DUR + 1, 0.4, 0.1) * 0.7) : i === 3 ? win(t, T.hundred - 0.05, T.n25a + 0.2, 0.15, 0.3) : 0;
    const skip = (i === 0 ? win(t, T.smallest, T.b5 + 0.2, 0.15, 0.3) : i === 3 ? win(t, T.biggest, T.b5 + 0.2, 0.15, 0.3) : 0);
    c.g.userData.body.color.setRGB(lerp(0.95, 0.55, skip), lerp(0.97, 0.56, skip), lerp(0.98, 0.6, skip));
    c.glow.material.opacity = (0.25 + 0.5 * night) * lit; c.glow.position.y = y + c.h * sc * 0.55;
    c.g.userData.set(cupLevelOfDisplay(i, t));
    const drained = i === 1 ? seg(t, T.everything, T.everything + 0.55) : 0; c.g.userData.sodaMat.color.setRGB(lerp(0.42, 0.3, drained), lerp(0.2, 0.3, drained), lerp(0.09, 0.32, drained));
  });
  // the slider rail rises at the turn; it fills to 100x on "hundred"; the knob sits on 1x, slides to 25x on "25"
  { const up = back(seg(t, T.same - 0.05, T.same + 0.45)); railG.visible = t > T.same - 0.06; railG.position.y = -(1 - up) * 1.6; railG.scale.set(1, Math.max(0.01, up), 1);
    const fill = t < T.leverage ? 0.0 : eio(seg(t, T.leverage, T.hundred + 0.15)) * (1 - eio(seg(t, T.n25a - 0.05, T.n25a + 0.45)) * 0.72);
    railFill.scale.z = Math.max(0.001, fill * (RAIL.z1 - RAIL.z0)); railFill.material.color.setRGB(1, lerp(0.65, 0.35, win(t, T.hundred, T.n25a, 0.1, 0.3)), lerp(0, 0.3, win(t, T.hundred, T.n25a, 0.1, 0.3)));
    const kz = lerp(CUPS[0].z, CUPS[1].z, eio(seg(t, T.n25a - 0.1, T.n25a + 0.5))); knob.position.set(RAIL.x - 0.1, RAIL.y, kz);
    knobGlow.position.set(RAIL.x - 0.4, RAIL.y + railG.position.y, kz); knobGlow.material.opacity = railG.visible ? (0.12 + 0.3 * night) * (0.5 + 0.5 * win(t, T.n25a, T.feels + 0.6, 0.1, 0.4)) : 0; }
  drawScreen(t, night); screenGlow.material.opacity = 0.18 + 0.35 * night;
  // popcorn: kernels bounce in the glass case
  { const [hw, y0, y1] = CORN.box; for (let i = 0; i < 60; i++) { const ph = (i * 0.618) % 1, sp = 0.9 + (i % 7) * 0.13, u = (t * sp + ph) % 1, x = Math.sin(i * 12.9) * hw * 0.9, z = Math.cos(i * 7.7) * hw * 0.85, yy = y0 + 0.08 + (y1 - y0 - 0.15) * 4 * u * (1 - u) * (0.5 + 0.5 * ((i * 37) % 10) / 10); _p.set(x, yy, z); _q.setFromAxisAngle(_s.set(0, 1, 0), i + t * 3); wall_m(i, _p, _q); } CORN.corn.instanceMatrix.needsUpdate = true; }
  // the medium on its way to you (frame 0), you, the cashiers
  { const u = eio(seg(t, -0.5, 0.62)); handCup.visible = t < 0.62; handCup.position.set(lerp(XC + 1.45, XC - 0.1, u), 0.98 + 0.55 * Math.sin(Math.PI * u), lerp(-0.9, -0.85, u)); handCup.rotation.z = 0.3 * Math.sin(Math.PI * u); youCup.visible = t >= 0.62; }
  const y = youAt(t);
  youG.position.set(y[0], Math.abs(Math.sin(t * 8)) * 0.06 * y[3], y[1]); youG.rotation.y = y[2];
  const sipU = win(t, T.sip - 0.25, T.at11 + 0.1, 0.25, 0.3);
  youG.userData.arm.rotation.z = 1.25 + 0.75 * sipU; youCup.position.set(0.5 - 0.06 * sipU, 0.86 + 0.4 * sipU, 0.27 - 0.06 * sipU);
  youCup.userData.set(1 - 0.04 * eo(seg(t, T.sip, T.sip + 0.4)) - 0.96 * eo(seg(t, T.whole, T.whole + 0.35)));
  { const g = seg(t, T.whole, T.whole + 0.35); youCup.userData.body.color.setRGB(lerp(0.95, 1.0, g), lerp(0.97, 0.55, g), lerp(0.98, 0.5, g)); }
  youRing.position.set(y[0] + 0.1, 0.05, y[1]); youRing.scale.setScalar(1.2 + 0.08 * Math.sin(t * 5)); youRing.material.opacity = 0.9;
  YOU_MAT.emissiveIntensity = 0.12 + 0.55 * night; youLight.position.set(y[0] - 0.6, 3.2, y[1]); youLight.intensity = 20 * night;
  CASH.forEach((f, k) => { f.position.y = 0; f.userData.arm.rotation.z = 1.25 + 0.5 * (k === 0 ? win(t, -1, 0.55, 0.1, 0.25) : 0.5 + 0.5 * Math.sin(t * 2 + k)); });
  // the lines and the crowd: cups pop into every hand at beat 2; four in the crowd size up; at night everyone goes in to the film
  const allP = [...LINE, ...CROWD];
  allP.forEach((f, k) => {
    const ud = f.userData, c = ud.cup, a = back(seg(t, ud.cupT, ud.cupT + 0.3));
    c.visible = a > 0.01; c.scale.setScalar(Math.max(0.01, a));
    if (ud.big) { const up = back(seg(t, T.four5 - 0.15 + UPS.indexOf(CROWD.indexOf(f)) * 0.16, T.four5 + 0.15 + UPS.indexOf(CROWD.indexOf(f)) * 0.16)); ud.big.visible = up > 0.01; ud.big.scale.setScalar(Math.max(0.01, up)); c.visible = c.visible && up < 0.5; }
    const ex = seg(t, exitT(k % 9), exitT(k % 9) + 3.4);
    if (!ud.home) ud.home = [f.position.x, f.position.z, f.rotation.y];
    const [hx0, hz0, hr0] = ud.home, pts = k < LINE.length ? [[hx0, hz0], [-6.2, hz0], [-9, -10.8]] : [[hx0, hz0], [-9, -10.8]];
    const sl = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); sl.push(L); tot += L; }
    let dd = eio(ex) * tot, si = 0; while (si < sl.length - 1 && dd > sl[si]) { dd -= sl[si]; si++; }
    const vv = sl[si] ? Math.min(1, dd / sl[si]) : 0;
    f.position.set(lerp(pts[si][0], pts[si + 1][0], vv), Math.abs(Math.sin(t * 8 + ud.ph)) * 0.06 * (ex > 0 && ex < 1 ? 1 : 0), lerp(pts[si][1], pts[si + 1][1], vv));
    f.rotation.y = ex > 0 ? Math.atan2(-(pts[si + 1][1] - pts[si][1]), pts[si + 1][0] - pts[si][0]) : hr0 + 0.08 * Math.sin(t * 0.7 + ud.ph);
    f.visible = ex < 0.97; f.userData.arm.rotation.z = 1.25 + 0.15 * Math.sin(t * 1.3 + ud.ph);
  });
  WALK.forEach(f => { const w = f.userData.walk, x = w.x0 + ((t * w.sp + w.ph) % 20 + 20) % 20 * Math.sign(w.sp) * 0 + ((w.sp > 0 ? 1 : -1) * (((t + w.ph) * Math.abs(w.sp)) % 20)); f.position.set(x, Math.abs(Math.sin(t * 8 + w.ph)) * 0.07, w.z); f.rotation.y = w.sp > 0 ? 0 : Math.PI; f.visible = t < T.b12 + 0.6 && x > -18 && x < XC - 0.8; });

  setCamera(t);
  const S2 = Math.min(60, Math.max(14, camD * 0.9));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 120, camTg.y + sd[1] * 120, camTg.z + sd[2] * 120);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
function wall_m(i, p, q) { _m4.compose(p, q, _s.set(1, 1, 1)); CORN.corn.setMatrixAt(i, _m4); }
window.camCheck = () => {
  const boxes = [[XW - 0.1, XW + 0.8, -12, 12, 0, 14, 'back wall'], [XC - 0.1, XC + 1.4, -6.5, 7, 0, 1.2, 'counter'], [5.2, 6.8, -6.5, 7, 0, 2.2, 'back counter'], [XS - 0.7, XS + 0.7, -4.5, 5.5, YS - 0.2, YS + 4.6, 'display cups'], [-20, 9, 11.2, 12, 0, 14, 'wall +z'], [-20, 9, -12, -11.2, 0, 14, 'wall -z']];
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', beat2: [...LINE, ...CROWD].map(f => r3(f.userData.cupT)).sort((a, b) => a - b), ups: UPS.map((k, j) => r3(T.four5 - 0.15 + j * 0.16)),
  weeks: WEEKS.map((w, k) => [r3(T.does - 0.3 + k * (T.six + 0.2 - T.does + 0.3) / 10), w.h > 0 ? 1 : 0]), ticks: CUPS.map((c, i) => r3(T.same + 0.1 + i * 0.12)), dots: r3(T.buyer), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '800 96px Figtree', '700 38px Inter', '800 40px JBM'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
