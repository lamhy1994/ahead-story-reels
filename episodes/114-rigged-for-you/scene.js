// Rigged for You (episode 114, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a living room on game night. Four friends on the sofa and a beanbag in front of a big TV; you (amber) hold the
// controller. On frame 0 your archer's arrow is already in the air on the TV, with HIT CHANCE 90% over the monster; at 1.5 s it sails over the
// monster's head, MISS, the friends throw their arms up and the popcorn flies. At the turn the TV wipes to your trading screen (WIN RATE 90%, a
// red candle, RIGGED?). Then the TV explains: 90%, ten shots with one miss; players' complaints and a hidden dial the game makers turn towards
// you; one studio's rule (over 76%: auto-win, and never two misses in a row). Rehook: the room from the high corner, the dial snaps back to REAL
// ODDS. A setup that wins nine trades in ten; a hundred trades with two losses side by side (59.8%). The split screen: two misses in a row in the
// game, never; in the market, normal. At the end you lean back and put the controller down.
import * as THREE from 'three';
import { SKIN, rng, GB } from './kit.js';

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
const R = rng(20261231 + 114);
const OPEN = Object.assign({ words: 'scene', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, WRD = OPEN.text === 'word' ? (TIM.word || null) : null;
const SH0 = (BAN || BRD || WRD) ? 160 : 0; let SH = SH0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                   // the arrow sails over the monster: MISS, arms up, popcorn flies
  miss1: wt(1, 'miss'), easiest1: wt(1, 'easiest'), shot1: wt(1, 'shot'), game1: wt(1, 'game', 1),
  turn: S(2) - 0.05, same2: wt(2, 'same'), reason2: wt(2, 'reason'), trading2: wt(2, 'trading'), rigged2: wt(2, 'rigged'),
  why: S(3) - 0.05,
  b4: S(4) - 0.05, screen4: wt(4, 'screen'), ninety4: wt(4, 'ninety'), percent4: wt(4, 'percent'), one4: wt(4, 'one'), ten4: wt(4, 'ten'), misses4: wt(4, 'misses'),
  b5: S(5) - 0.05, players5: wt(5, 'players'), cheating5: wt(5, 'cheating'), so5: wt(5, 'so'), makers5: wt(5, 'makers'), quietly5: wt(5, 'quietly'), bend5: wt(5, 'bend'), odds5: wt(5, 'odds'),
  b6: S(6) - 0.05, studio6: wt(6, 'studio'), admitted6: wt(6, 'admitted'), above6: wt(6, 'above'), seventy6: wt(6, 'seventy-six'), percent6: wt(6, 'percent'), you6: wt(6, 'you'), never6: wt(6, 'never'), twice6: wt(6, 'twice'), row6: wt(6, 'row'),
  rehook: S(7) - 0.05, nobody7: wt(7, 'nobody'), bends7: wt(7, 'bends'), trade7: wt(7, 'trade'),
  b8: S(8) - 0.05, setup8: wt(8, 'setup'), wins8: wt(8, 'wins'), nine8: wt(8, 'nine'), ten8: wt(8, 'ten'),
  b9: S(9) - 0.05, hundred9: wt(9, 'hundred'), trades9: wt(9, 'trades'), loses9: wt(9, 'loses'), two9: wt(9, 'two'), row9: wt(9, 'row'), often9: wt(9, 'often'), not9: wt(9, 'not'),
  b10: S(10) - 0.05, game10: wt(10, 'game'), two10: wt(10, 'two'), never10: wt(10, 'never'), came10: wt(10, 'came'), market10: wt(10, 'market'), normal10: wt(10, 'normal'),
  b11: S(11) - 0.05, maybe1: wt(11, 'Maybe', 0), against11: wt(11, 'against'), maybe2: wt(11, 'Maybe', 1), games11: wt(11, 'games'), for11: wt(11, 'for'),
  end: E(11),
};
T.use = T.end + 0.3;
if (TIM.lesson && TIM.lesson.point) T.point = T.use + 1.0;          // the pointer card: the amber foot of the last card opens 1 s after the check line (SKILL.md §0)
T.wordOut = E(1) + 0.1;
T.flip = T.turn + 0.05;                                             // the TV wipes from the game to your trading screen
T.back = T.why + 0.05;                                              // ... and back to the game ("here's why")
T.flip2 = T.rehook + 0.05;                                          // ... and to the trade again on the rehook
T.down = T.games11 - 0.5;                                           // you put the controller down and lean back
const shAt = t => WRD ? SH0 * (1 - eio(seg(t, T.wordOut, T.wordOut + 0.45))) : SH0;
window.T = T;

// ───────────────────────── renderer, light (an indoor scene: the sky presets only set the light)
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 60, 400); scene.background = new THREE.Color(0x2A2E3A);
const camera = new THREE.PerspectiveCamera(50, W / H, 0.3, 400);          // a wider lens than outdoors: the room, the TV and the sofa row in one frame
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.05; sun.shadow.camera.near = 1; sun.shadow.camera.far = 120; scene.add(sun, sun.target);
const tvLight = new THREE.PointLight(0x9FD8FF, 6, 14, 1.4); tvLight.position.set(0, 2.2, -4.6); scene.add(tvLight);
const lampLight = new THREE.PointLight(0xFFC878, 5, 9, 1.6); lampLight.position.set(-5.6, 2.0, 1.2); scene.add(lampLight);
const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (fog, sunC, sunI, hemS, hemG, hemI, az, el) => ({ fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, az, el });
const PRE = {
  ROOM: P(0xF2E6D4, 0xFFF0D8, 2.7, 0xFFF4E4, 0xE0C8A6, 1.9, 24, 38),          // game night: warm lamps, a bright room
  TRADE: P(0xDDE2EA, 0xF4F1EA, 2.4, 0xE8EEF6, 0xCFC2B4, 1.75, 18, 40),        // the trading screens: a touch cooler
  END: P(0xF6E2C6, 0xFFE2B8, 2.7, 0xFFEEDC, 0xE2C49E, 1.95, 30, 34),
};
const SKY = [[0, 'ROOM'], [T.turn, 'ROOM'], [T.turn + 0.6, 'TRADE'], [T.back, 'TRADE'], [T.back + 0.6, 'ROOM'], [T.rehook, 'ROOM'], [T.rehook + 0.6, 'TRADE'], [T.b11 - 0.2, 'TRADE'], [T.b11 + 1.2, 'END'], [DUR + 1, 'END']];
const sky = {};
function skyAt(t) {
  let i = 0; while (i < SKY.length - 2 && t >= SKY[i + 1][0]) i++;
  const a = PRE[SKY[i][1]], b = PRE[SKY[i + 1][1]], u = sm(SKY[i][0], SKY[i + 1][0], t);
  for (const k in a) sky[k] = Array.isArray(a[k]) ? [lerp(a[k][0], b[k][0], u), lerp(a[k][1], b[k][1], u), lerp(a[k][2], b[k][2], u)] : lerp(a[k], b[k], u);
  return sky;
}

// ───────────────────────── the living room: x across, z towards the camera; the TV wall at the back (z = -6), the sofa at z = 1.65
const RX = 7.0, RZ0 = -6.0, RZ1 = 9.6, RH = 4.4;                    // room bounds (inside)
const shell = new GB();
shell.box(2 * RX + 0.4, 0.1, RZ1 - RZ0 + 0.4, 0xB98A5E, 0, -0.05, (RZ0 + RZ1) / 2);                                   // the floor
for (let x = -RX + 0.45; x < RX; x += 0.45) shell.box(0.025, 0.012, RZ1 - RZ0, 0x9A6F48, x, 0.004, (RZ0 + RZ1) / 2);  // plank joints
shell.box(2 * RX + 0.4, RH, 0.2, 0xEFE1CB, 0, RH / 2, RZ0 - 0.1);                                                     // the TV wall
shell.box(0.2, RH, RZ1 - RZ0 + 0.4, 0xE6D2B6, -RX - 0.1, RH / 2, (RZ0 + RZ1) / 2);                                    // left wall
shell.box(0.2, RH, RZ1 - RZ0 + 0.4, 0xE9D7BE, RX + 0.1, RH / 2, (RZ0 + RZ1) / 2);                                     // right wall (the window)
shell.box(2 * RX + 0.4, RH, 0.2, 0xEADCC4, 0, RH / 2, RZ1 + 0.1);                                                     // the wall behind the sofa
shell.box(2 * RX + 0.4, 0.2, RZ1 - RZ0 + 0.4, 0xF6F0E6, 0, RH + 0.1, (RZ0 + RZ1) / 2);                                // ceiling
for (const [x, z, w, d] of [[0, RZ0 + 0.04, 2 * RX, 0.08], [0, RZ1 - 0.04, 2 * RX, 0.08], [-RX + 0.04, (RZ0 + RZ1) / 2, 0.08, RZ1 - RZ0], [RX - 0.04, (RZ0 + RZ1) / 2, 0.08, RZ1 - RZ0]]) shell.box(w, 0.16, d, 0x7A5A44, x, 0.08, z);   // skirting
shell.box(2 * RX, 0.06, 0.06, 0xD8C4A6, 0, 3.3, RZ0 + 0.04);                                                          // picture rail
const shellM = shell.mesh(); shellM.castShadow = false; shellM.receiveShadow = true; scene.add(shellM);
// the window on the right wall: an evening sky with the city's lights (a canvas)
const WCV = document.createElement('canvas'); WCV.width = 512; WCV.height = 380; { const g = WCV.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 380); gr.addColorStop(0, '#1B2A5C'); gr.addColorStop(0.7, '#5A5C9A'); gr.addColorStop(1, '#E59A72'); g.fillStyle = gr; g.fillRect(0, 0, 512, 380);
  g.fillStyle = '#FFF6DA'; g.beginPath(); g.arc(380, 80, 26, 0, 6.283); g.fill(); for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.3 + 0.5 * hash(i)) + ')'; g.fillRect(hash(i * 3) * 512, hash(i * 7) * 170, 2, 2); }
  for (let i = 0; i < 14; i++) { const bw = 26 + hash(i * 5) * 40, bh = 70 + hash(i * 11) * 170, bxp = i * 38 - 10; g.fillStyle = '#20243A'; g.fillRect(bxp, 380 - bh, bw, bh); for (let k = 0; k < 18; k++) if (hash(i * 31 + k) > 0.5) { g.fillStyle = '#FFD27A'; g.fillRect(bxp + 4 + (k % 3) * 8, 380 - bh + 8 + Math.floor(k / 3) * 12, 4, 6); } } }
const WTX = new THREE.CanvasTexture(WCV); WTX.colorSpace = THREE.SRGBColorSpace;
const winPane = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.5), new THREE.MeshBasicMaterial({ map: WTX, toneMapped: false })); winPane.position.set(RX - 0.03, 2.15, -1.9); winPane.rotation.y = -Math.PI / 2; scene.add(winPane);
const furn = new GB();
furn.box(0.1, 2.7, 0.12, 0x6B4A36, RX - 0.06, 2.15, -3.65); furn.box(0.1, 2.7, 0.12, 0x6B4A36, RX - 0.06, 2.15, -0.15); furn.box(0.1, 0.12, 3.6, 0x6B4A36, RX - 0.06, 3.46, -1.9); furn.box(0.1, 0.12, 3.6, 0x6B4A36, RX - 0.06, 0.86, -1.9); furn.box(0.1, 2.5, 0.06, 0x6B4A36, RX - 0.06, 2.15, -1.9);
furn.box(0.16, 3.3, 0.75, 0xB8484A, RX - 0.15, 1.95, -4.25); furn.box(0.16, 3.3, 0.75, 0xB8484A, RX - 0.15, 1.95, 0.45);                       // curtains
// the TV wall: the screen in its frame, the cabinet, the console, two speakers, a bookshelf, a plant, two pictures
furn.box(4.75, 2.8, 0.14, 0x15171C, 0, 2.25, RZ0 + 0.09);
furn.box(4.3, 0.56, 0.55, 0x6B4A36, 0, 0.28, RZ0 + 0.32); furn.box(4.34, 0.05, 0.58, 0x8A6448, 0, 0.58, RZ0 + 0.32); furn.box(0.02, 0.4, 0.01, 0x4A3224, -0.7, 0.28, RZ0 + 0.6); furn.box(0.02, 0.4, 0.01, 0x4A3224, 0.7, 0.28, RZ0 + 0.6);
furn.box(0.55, 0.09, 0.36, 0xF2F2F2, 1.25, 0.65, RZ0 + 0.35); furn.box(0.06, 0.02, 0.02, 0x3FA7E0, 1.05, 0.66, RZ0 + 0.53);
for (const s of [-1, 1]) { furn.box(0.5, 1.5, 0.42, 0x2A2C33, s * 2.85, 0.75, RZ0 + 0.3); furn.cyl(0.14, 0.14, 0.03, 12, 0x15171C, s * 2.85, 1.15, RZ0 + 0.52, Math.PI / 2, 0, 0); furn.cyl(0.09, 0.09, 0.03, 12, 0x15171C, s * 2.85, 0.6, RZ0 + 0.52, Math.PI / 2, 0, 0); }
furn.box(1.9, 2.9, 0.04, 0x6B4A36, -5.3, 1.45, RZ0 + 0.03); furn.box(0.05, 2.9, 0.42, 0x8A6448, -6.22, 1.45, RZ0 + 0.22); furn.box(0.05, 2.9, 0.42, 0x8A6448, -4.38, 1.45, RZ0 + 0.22); furn.box(1.9, 0.05, 0.42, 0x8A6448, -5.3, 2.9, RZ0 + 0.22); for (let r = 0; r < 4; r++) { furn.box(1.8, 0.05, 0.4, 0x6B4A36, -5.3, 0.25 + r * 0.72, RZ0 + 0.24);
  for (let k = 0; k < 9; k++) if (hash(r * 13 + k) > 0.25) furn.box(0.13, 0.42 + hash(r * 7 + k) * 0.18, 0.3, [0xD8423A, 0x3B6FB8, 0xF2B233, 0x2FA39A, 0x7A4FA0, 0xF6EFE2][(r * 9 + k) % 6], -6.05 + k * 0.18, 0.5 + r * 0.72 + 0.05, RZ0 + 0.26); }
furn.cyl(0.32, 0.26, 0.6, 10, 0xE8DCC8, 4.7, 0.3, RZ0 + 0.6); for (let i = 0; i < 9; i++) furn.cone(0.12, 1.2 + hash(i) * 0.5, 4, i % 2 ? 0x4C9A62 : 0x5FB06E, 4.7 + (hash(i * 3) - 0.5) * 0.5, 1.15 + hash(i * 5) * 0.3, RZ0 + 0.6 + (hash(i * 7) - 0.5) * 0.5, (hash(i * 9) - 0.5) * 0.6, 0, (hash(i * 11) - 0.5) * 0.6);
for (const [z, c1, c2] of [[-2.6, 0xF2B233, 0x3B6FB8], [0.9, 0x2FA39A, 0xE8508A]]) { furn.box(0.06, 1.0, 1.3, 0x3A2A20, -RX + 0.04, 2.4, z); furn.box(0.04, 0.82, 1.12, 0xF6EFE2, -RX + 0.08, 2.4, z); furn.ball(0.28, 1, c1, -RX + 0.1, 2.5, z - 0.15, 0.2, 1, 1); furn.box(0.03, 0.3, 0.5, c2, -RX + 0.11, 2.2, z + 0.2); }
// the rug, the coffee table (a popcorn bowl, two drinks, a spare controller), the floor lamp
furn.box(6.6, 0.02, 4.8, 0x3F6E8A, 0, 0.012, -0.9); furn.box(6.0, 0.024, 4.2, 0x5A8AA6, 0, 0.014, -0.9);
furn.box(2.3, 0.1, 0.95, 0x8A6448, 0, 0.45, -1.7); for (const [x, z] of [[-1.05, -2.08], [1.05, -2.08], [-1.05, -1.32], [1.05, -1.32]]) furn.box(0.08, 0.42, 0.08, 0x6B4A36, x, 0.21, z);
furn.cyl(0.3, 0.2, 0.22, 12, 0xD8423A, -0.5, 0.61, -1.7); furn.cyl(0.305, 0.305, 0.04, 12, 0xF6EFE2, -0.5, 0.7, -1.7);
for (let i = 0; i < 26; i++) { const a = hash(i * 2.1) * 6.283, r = Math.sqrt(hash(i * 3.3)) * 0.24; furn.ball(0.055, 0, i % 3 ? 0xFFF4D6 : 0xF7D27A, -0.5 + Math.cos(a) * r, 0.74 + hash(i * 5.7) * 0.06, -1.7 + Math.sin(a) * r); }
furn.cyl(0.07, 0.06, 0.26, 8, 0x3FA7E0, 0.45, 0.63, -1.55); furn.cyl(0.07, 0.06, 0.26, 8, 0xE07A2B, 0.7, 0.63, -1.85); furn.box(0.32, 0.06, 0.16, 0x22262E, 0.15, 0.53, -1.95, 0, 0.4, 0);
furn.cyl(0.25, 0.28, 0.05, 12, 0x3A3A40, -5.6, 0.03, 1.2); furn.cyl(0.03, 0.03, 1.8, 6, 0x3A3A40, -5.6, 0.95, 1.2); furn.cone(0.42, 0.45, 12, 0xF4D9A0, -5.6, 1.95, 1.2);
// the sofa (facing the TV) and the beanbag
const SOFA_Z = 0.9;
furn.box(4.3, 0.42, 1.1, 0x5A93A8, 0, 0.21, SOFA_Z); for (const x of [-1.38, 0, 1.38]) furn.box(1.34, 0.18, 0.98, 0x74ADC0, x, 0.51, SOFA_Z - 0.04);
furn.box(4.3, 0.6, 0.3, 0x5A93A8, 0, 0.72, SOFA_Z + 0.42); for (const x of [-1.38, 0, 1.38]) furn.box(1.3, 0.42, 0.18, 0x74ADC0, x, 0.84, SOFA_Z + 0.24, -0.12, 0, 0);
for (const s of [-1, 1]) furn.box(0.32, 0.7, 1.1, 0x4F8498, s * 2.3, 0.35, SOFA_Z);
furn.box(0.5, 0.1, 0.5, 0xF2B233, -1.95, 0.66, SOFA_Z + 0.1, 0.2, 0.3, 0.2);                                          // a cushion
furn.ball(0.62, 1, 0xE07A2B, 2.78, 0.34, -0.48, 1, 0.58, 1);                                                           // beanbag
scene.add(furn.mesh());

// ───────────────────────── the TV screen (a canvas, redrawn every frame)
const BW = 1024, BH = 580;
const BCV = document.createElement('canvas'); BCV.width = BW; BCV.height = BH; const bx = BCV.getContext('2d');
const BTX = new THREE.CanvasTexture(BCV); BTX.colorSpace = THREE.SRGBColorSpace; BTX.anisotropy = 4;
const TVC = [0, 2.25, RZ0 + 0.17];
const screen = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 2.55), new THREE.MeshBasicMaterial({ map: BTX, toneMapped: false })); screen.position.set(...TVC); scene.add(screen);

// ───────────────────────── the people: seated figures facing the TV (-z), arms on shoulder pivots
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.16 });
function sitter(o) {
  const g = new THREE.Group(), lean = new THREE.Group(); g.add(lean);
  const sy = o.seat ?? 0.6, robe = o.robe, skin = o.skin, legs = o.legs ?? 0x2E3A55, mat = o.mat;
  const b = new GB();
  b.cyl(0.21, 0.34, 0.64, 8, robe, 0, sy + 0.32, 0.04);
  if (o.hood) b.ball(0.3, 1, robe, 0, sy + 0.66, 0.16, 1.1, 0.5, 0.9);
  b.ball(0.27, 1, skin, 0, sy + 0.9, 0);
  b.ball(0.285, 1, o.hair ?? 0x2A1E16, 0, sy + 1.0, 0.06, 1.0, 0.66, 0.98);
  if (o.bun) b.ball(0.13, 1, o.hair, 0, sy + 1.18, 0.17);
  const bm = b.mesh(mat); lean.add(bm);
  const lg = new GB(); lg.box(0.46, 0.2, 0.56, legs, 0, sy + 0.03, -0.28); lg.box(0.42, sy - 0.05, 0.18, legs, 0, (sy - 0.05) / 2, -0.56); lg.box(0.44, 0.11, 0.3, 0xF6EFE2, 0, 0.055, -0.62); g.add(lg.mesh());
  const arms = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 0.34, sy + 0.56, 0.02); const a = new GB(); a.box(0.14, 0.52, 0.15, robe, 0, -0.26, 0); a.ball(0.085, 0, skin, 0, -0.55, 0); p.add(a.mesh(mat)); lean.add(p); return p; });
  scene.add(g); return { g, lean, arms, sy };
}
const SEATS = [
  { x: -1.12, z: SOFA_Z, robe: 0x3B6FB8, skin: SKIN[1], hair: 0x2A1E16, hood: 1 },                         // friend A: blue hoodie
  { x: -0.14, z: SOFA_Z, robe: 0xF7A600, skin: SKIN[3], hair: 0x2A1E16, you: 1 },                         // you: amber
  { x: 0.86, z: SOFA_Z, robe: 0xE8508A, skin: SKIN[4], hair: 0x5A3A22, bun: 1 },                           // friend B: pink
  { x: 2.78, z: -0.42, seat: 0.48, robe: 0x4C9A62, skin: SKIN[0], hair: 0x1A1410, rot: 0.41 },            // friend C: green, on the beanbag
];
const people = SEATS.map(o => { const p = sitter({ ...o, mat: o.you ? YOU_MAT : undefined }); if (o.z === SOFA_Z) o.z = SOFA_Z - 0.15; p.g.position.set(o.x, 0, o.z); p.g.rotation.y = o.rot || 0; return Object.assign(p, o); });
const you = people[1], fA = people[0], fB = people[2], fC = people[3];
const pad = (() => { const b = new GB(); b.box(0.36, 0.08, 0.17, 0x22262E, 0, 0, 0); b.box(0.1, 0.07, 0.16, 0x22262E, -0.15, -0.03, 0.06, 0, 0, 0.3); b.box(0.1, 0.07, 0.16, 0x22262E, 0.15, -0.03, 0.06, 0, 0, -0.3); b.box(0.05, 0.02, 0.05, 0xE0342C, 0.08, 0.05, -0.02); b.box(0.05, 0.02, 0.05, 0x3FA7E0, 0.12, 0.05, 0.02); const m = b.mesh(); scene.add(m); return m; })();
// popcorn that flies out of the bowl at the miss
const PC = new THREE.IcosahedronGeometry(0.06, 0), pcM = new THREE.MeshLambertMaterial({ color: 0xFFF4D6, emissive: 0x6A5A30, emissiveIntensity: 0.3 });
const pops = []; for (let k = 0; k < 34; k++) { const m = new THREE.Mesh(PC, pcM); m.visible = false; scene.add(m); pops.push({ m, vx: (hash(k * 1.3) - 0.5) * 2.6, vz: (hash(k * 2.7) - 0.5) * 2.0 + 0.6, vy: 3.2 + hash(k * 4.1) * 2.2, t0: T.beat2 + 0.04 + hash(k * 6.1) * 0.12 }); }

// ───────────────────────── camera path (spherical keys around a target; dn = degrees the target sits below the middle of the frame)
const SOFA = [-0.1, 1.3, SOFA_Z];
const CAM = [
  { t: 0, tg: TVC, d: 13.4, az: 4, el: 6.5, dn: -3.6 },                                                       // frame 0: behind the sofa, the TV with the arrow in the air, everyone leaning in
  { t: 1.3, tg: TVC, d: 12.9, az: 3, el: 6.3, dn: -3.6, mv: 1 },
  { t: T.beat2 + 0.8, tg: TVC, d: 12.5, az: 1.5, el: 6.3, dn: -3.6, mv: 3 },                                 // MISS: arms up, popcorn
  { t: T.turn - 0.1, tg: TVC, d: 12.3, az: 1, el: 6.1, dn: -3.4 },
  { t: T.trading2 + 0.25, tg: TVC, d: 10.0, az: -3, el: 2, dn: 0, mv: 3 },                                  // the turn: into the TV as it wipes to your trade
  { t: T.why - 0.05, tg: TVC, d: 9.8, az: -2, el: 2, dn: 0 },
  { t: T.why + 0.7, tg: TVC, d: 8.8, az: 0, el: 3, dn: 0, mv: 3 },                                           // here's why: the TV fills the frame
  { t: T.b5 - 0.05, tg: TVC, d: 8.6, az: 1.5, el: 3, dn: 0, mv: 1 },
  { t: (T.b5 + T.cheating5) / 2, tg: [-0.3, 0.7, -1.5], d: 3.4, az: 92, el: 28, dn: 0, mv: 2 },                    // (the whip passes through the middle of the room, clear of the walls)
  { t: T.cheating5 + 0.05, tg: SOFA, d: 5.9, az: 166, el: 14, dn: 3, mv: 3 },                               // the friends shout at the TV: CHEATING!
  { t: T.so5 + 0.1, tg: SOFA, d: 5.7, az: 170, el: 14, dn: 3 },
  { t: (T.so5 + T.makers5) / 2 + 0.2, tg: [-0.3, 0.7, -1.5], d: 3.4, az: 92, el: 28, dn: 0, mv: 2 },
  { t: T.makers5 + 0.35, tg: TVC, d: 9.0, az: -2, el: 3, dn: 0, mv: 3 },                                     // the hidden dial
  { t: T.b6 - 0.05, tg: TVC, d: 8.7, az: 1, el: 3, dn: 0, mv: 1 },
  { t: T.row6 + 0.5, tg: TVC, d: 8.4, az: 2, el: 3, dn: 0, mv: 1 },
  { t: T.rehook + 0.6, tg: [0, 1.5, -2.0], d: 10.4, az: -28, el: 12, dn: 3, mv: 3 },                          // rehook: the whole room from the high corner
  { t: T.b8 - 0.05, tg: [0, 1.5, -2.0], d: 10.1, az: -24, el: 12, dn: 3 },
  { t: T.wins8 + 0.1, tg: TVC, d: 8.8, az: 2, el: 3, dn: 0, mv: 3 },                                         // nine trades in ten
  { t: T.b9 + 0.1, tg: TVC, d: 8.6, az: 0, el: 3, dn: 0, mv: 1 },
  { t: T.two9 + 0.2, tg: TVC, d: 8.1, az: -1, el: 3, dn: 0, mv: 1 },                                         // two losses side by side
  { t: T.often9 - 0.15, tg: TVC, d: 9.9, az: 0, el: 1.5, dn: -5.5, mv: 3 },                                  // room for the panel below
  { t: T.b10 - 0.05, tg: TVC, d: 10.0, az: 1, el: 1.5, dn: -5.5 },
  { t: T.b10 + 0.7, tg: TVC, d: 11.0, az: 3, el: 2, dn: -6.5, mv: 3 },                                      // the split screen, the two rows below
  { t: T.b11 - 0.1, tg: TVC, d: 11.2, az: 4, el: 2, dn: -6.5 },
  { t: T.b11 + 1.5, tg: TVC, d: 12.6, az: 5, el: 6.5, dn: -11, mv: 1 },                            // the end: behind the sofa, warm, you lean back
  { t: DUR + 0.4, tg: TVC, d: 12.9, az: 4, el: 6.5, dn: -11 },
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  let azA = a.az, azB = b.az; if (Math.abs(azB - azA) > 180) azB += azB < azA ? 360 : -360;
  const d = lerp(a.d, b.d, u), az = lerp(azA, azB, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const shake = t > T.beat2 ? 0.05 * Math.exp(-(t - T.beat2) / 0.18) : 0;
  const wob = [Math.sin(t * 0.9) * 0.006 * d + shake * Math.sin(t * 61), Math.sin(t * 1.3 + 1) * 0.004 * d + shake * Math.sin(t * 47)];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 0.6), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── the TV's pictures
const MISSI = 6;                                                               // ten shots at 90%: one miss (the seventh)
const REDS = [7, 18, 26, 39, 44, 57, 58, 71, 83, 95];                          // a hundred trades at nine in ten: ten losses, one pair side by side (57, 58)
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function txt(c, s, x, y, font, col, al = 'center') { c.font = font; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function stamp(c, s, x, y, col, k, rot = -0.12, size = 64) { if (k <= 0) return; c.save(); c.translate(x, y); c.rotate(rot); const z = 1 + 0.6 * (1 - Math.min(1, k)); c.scale(z, z); c.globalAlpha = Math.min(1, k * 1.4); c.strokeStyle = col; c.lineWidth = 8; c.font = `900 ${size}px Figtree`; const w = c.measureText(s).width + 48; rr(c, -w / 2, -size * 0.72, w, size * 1.44, 14); c.fillStyle = 'rgba(10,12,24,0.55)'; c.fill(); c.stroke(); txt(c, s, 0, 2, `900 ${size}px Figtree`, col); c.restore(); c.globalAlpha = 1; }
function head(c, s, col = '#9FB4D8') { c.fillStyle = 'rgba(255,255,255,0.07)'; c.fillRect(0, 0, BW, 84); txt(c, s, 34, 44, '800 36px Inter', col, 'left'); c.fillStyle = '#F7A600'; c.fillRect(0, 82, BW, 5); }
function field(c) {                                                          // the game's battlefield: a dusk sky band and a grass board in perspective
  const gr = c.createLinearGradient(0, 0, 0, 230); gr.addColorStop(0, '#2B2466'); gr.addColorStop(1, '#C46A8A'); c.fillStyle = gr; c.fillRect(0, 0, BW, 230);
  c.fillStyle = '#3E2E5A'; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(i * 130 - 40, 230); c.lineTo(i * 130 + 30, 150 + hash(i) * 40); c.lineTo(i * 130 + 110, 230); c.fill(); }
  const g2 = c.createLinearGradient(0, 230, 0, BH); g2.addColorStop(0, '#3D8A4E'); g2.addColorStop(1, '#6CC46A'); c.fillStyle = g2; c.fillRect(0, 230, BW, BH - 230);
  c.strokeStyle = 'rgba(20,60,30,0.35)'; c.lineWidth = 2; for (let k = 0; k < 7; k++) { const y = 230 + Math.pow(k / 6, 1.6) * 350; c.beginPath(); c.moveTo(0, y); c.lineTo(BW, y); c.stroke(); }
  for (let k = -6; k <= 6; k++) { c.beginPath(); c.moveTo(512 + k * 60, 230); c.lineTo(512 + k * 260, BH); c.stroke(); }
}
function archer(c, x, y, s, draw = 1) {                                      // your archer (a plain made-up figure)
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(0, 70, 46, 12, 0, 0, 6.283); c.fill();
  c.fillStyle = '#2F5FB0'; c.beginPath(); c.moveTo(-34, 70); c.lineTo(-22, -10); c.lineTo(22, -10); c.lineTo(30, 70); c.closePath(); c.fill();
  c.fillStyle = '#F7A600'; c.fillRect(-24, 18, 48, 10);
  c.fillStyle = '#C99466'; c.beginPath(); c.arc(0, -32, 22, 0, 6.283); c.fill();
  c.fillStyle = '#2F5FB0'; c.beginPath(); c.arc(-4, -38, 25, Math.PI * 0.95, Math.PI * 2.1); c.fill();
  c.strokeStyle = '#7A4A26'; c.lineWidth = 7; c.beginPath(); c.arc(30, 2, 52, -1.25, 1.25); c.stroke();
  c.strokeStyle = '#EDE6D6'; c.lineWidth = 2; c.beginPath(); c.moveTo(30 + 52 * Math.cos(-1.25), 2 + 52 * Math.sin(-1.25)); c.lineTo(30 - 14 * draw, 2); c.lineTo(30 + 52 * Math.cos(1.25), 2 + 52 * Math.sin(1.25)); c.stroke();
  c.restore();
}
function slime(c, x, y, s, t, mood = 0) {                                    // the monster: a green blob; mood 1 = laughing
  const q = 1 + 0.05 * Math.sin(t * 6) + 0.08 * mood * Math.abs(Math.sin(t * 14));
  c.save(); c.translate(x, y); c.scale(s * q, s / q);
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(0, 78, 100, 18, 0, 0, 6.283); c.fill();
  c.fillStyle = '#7AD64A'; c.beginPath(); c.moveTo(-104, 76); c.bezierCurveTo(-118, -60, 118, -60, 104, 76); c.closePath(); c.fill();
  c.fillStyle = '#A8EE7A'; c.beginPath(); c.ellipse(-36, -2, 22, 14, -0.5, 0, 6.283); c.fill();
  for (const ex of [-30, 30]) { c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(ex, 8, 19, 0, 6.283); c.fill(); c.fillStyle = '#12131C'; c.beginPath(); c.arc(ex - 4, 10, 9, 0, 6.283); c.fill(); }
  c.fillStyle = '#1E3A14'; c.beginPath(); if (mood > 0.5) { c.arc(0, 40, 26, 0, Math.PI); c.fill(); } else { c.ellipse(0, 44, 18, 6, 0, 0, 6.283); c.fill(); }
  c.restore();
}
function badge(c, x, y, s, col, lab = 'HIT CHANCE') { c.save(); c.translate(x, y); rr(c, -105, -62, 210, 124, 22); c.fillStyle = 'rgba(10,12,24,0.82)'; c.fill(); c.lineWidth = 6; c.strokeStyle = col; c.stroke(); txt(c, lab, 0, -36, '800 22px Inter', '#CFE0FF'); txt(c, s, 0, 18, '900 70px Figtree', '#FFFFFF'); c.restore(); }
function arrowAt(c, x, y, ang, s = 1) { c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s); c.strokeStyle = '#F6EFE2'; c.lineWidth = 5; c.beginPath(); c.moveTo(-46, 0); c.lineTo(20, 0); c.stroke(); c.fillStyle = '#C8CCD6'; c.beginPath(); c.moveTo(34, 0); c.lineTo(18, -9); c.lineTo(18, 9); c.closePath(); c.fill(); c.fillStyle = '#E0342C'; c.beginPath(); c.moveTo(-46, 0); c.lineTo(-58, -9); c.lineTo(-40, 0); c.lineTo(-58, 9); c.closePath(); c.fill(); c.restore(); }
function horseshoe(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = '#FFC84A'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 26, 0.2 * Math.PI, 0.8 * Math.PI, true); c.stroke(); c.restore(); }
function shotTile(c, x, y, w, h, hit, k, lock = 0) {
  if (k <= 0) return; c.globalAlpha = Math.min(1, k); rr(c, x, y, w, h, 12); c.fillStyle = hit ? '#1F7A4C' : '#D8352E'; c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 3; c.beginPath(); c.arc(x + w / 2, y + h * 0.38, w * 0.22, 0, 6.283); c.stroke(); c.beginPath(); c.arc(x + w / 2, y + h * 0.38, w * 0.08, 0, 6.283); c.fillStyle = '#FFFFFF'; c.fill();
  txt(c, hit ? 'HIT' : 'MISS', x + w / 2, y + h * 0.8, `900 ${Math.round(w * 0.27)}px Figtree`, '#FFFFFF');
  if (lock) { c.fillStyle = '#FFC84A'; rr(c, x + w - 34, y - 10, 40, 34, 8); c.fill(); txt(c, 'AUTO', x + w - 14, y + 7, '900 13px Inter', '#1C1300'); }
  c.globalAlpha = 1;
}
function gauge(c, x, y, Rr, lean, L, Rt, colL, colR) {                       // lean: -1 (all left) ... +1 (all right)
  c.lineWidth = Rr * 0.2; c.lineCap = 'butt';
  for (let k = 0; k < 24; k++) { const a0 = Math.PI + k / 24 * Math.PI, a1 = a0 + Math.PI / 24 + 0.004; c.strokeStyle = k < 12 ? colL : colR; c.globalAlpha = 0.35 + 0.65 * Math.abs(k - 11.5) / 11.5; c.beginPath(); c.arc(x, y, Rr, a0, a1); c.stroke(); }
  c.globalAlpha = 1; const a = -Math.PI / 2 + lean * Math.PI * 0.42;
  c.strokeStyle = '#FFFFFF'; c.lineWidth = Rr * 0.07; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * Rr * 0.92, y + Math.sin(a) * Rr * 0.92); c.stroke();
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(x, y, Rr * 0.09, 0, 6.283); c.fill();
  txt(c, L, x - Rr, y + Rr * 0.3, '800 38px Figtree', colL); txt(c, Rt, x + Rr, y + Rr * 0.3, '800 38px Figtree', colR);
}
function candles(c, x0, y0, w, h, vals, reds, t, dim = 1) {                 // a plain candle chart: vals are closes, reds the indices drawn red
  const n = vals.length, cw = w / n, mn = Math.min(...vals) - 3, mx = Math.max(...vals) + 3, Y = v => y0 + h - (v - mn) / (mx - mn) * h;
  c.globalAlpha = dim; c.strokeStyle = 'rgba(160,180,210,0.15)'; c.lineWidth = 2; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(x0, y0 + k * h / 4); c.lineTo(x0 + w, y0 + k * h / 4); c.stroke(); }
  for (let i = 0; i < n; i++) { const o = i ? vals[i - 1] : vals[0] - 2, cl = vals[i], red = reds.includes(i), up = !red, col = up ? '#3BE08E' : '#FF5A4E', xx = x0 + i * cw + cw * 0.18, top = Y(Math.max(o, cl)), bot = Y(Math.min(o, cl));
    c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(xx + cw * 0.32, top - 10); c.lineTo(xx + cw * 0.32, bot + 10); c.stroke(); c.fillStyle = col; c.fillRect(xx, top, cw * 0.64, Math.max(6, bot - top)); }
  c.globalAlpha = 1;
}
const UPV = [10, 12, 11, 14, 16, 15, 18, 20, 19, 22, 24, 23, 26, 28];
function gameScene(c, t, o = {}) {                                           // the battlefield with your archer and the monster
  field(c);
  txt(c, 'YOUR TURN', 30, 32, '900 30px Figtree', '#FFFFFF', 'left'); c.fillStyle = '#12131C'; rr(c, 30, 56, 220, 16, 8); c.fill(); c.fillStyle = '#3BE08E'; rr(c, 30, 56, 190, 16, 8); c.fill();
  c.fillStyle = '#12131C'; rr(c, BW - 250, 56, 220, 16, 8); c.fill(); c.fillStyle = '#FF5A4E'; rr(c, BW - 250, 56, (o.hp ?? 1) * 220, 16, 8); c.fill(); txt(c, 'BOSS', BW - 30, 32, '900 30px Figtree', '#FFFFFF', 'right');
  archer(c, 215, 410, 1.15, o.draw ?? 0.2);
  slime(c, 790, 400, 1.15, t, o.mood ?? 0);
  if (o.badge !== false) badge(c, 790, 150, o.pct ?? '90%', o.badgeCol ?? '#3BE08E');
}
function board(t) {
  const PH = [[-9, 'G0'], [T.flip, 'M0'], [T.back, 'G1'], [T.b5 - 0.1, 'G2'], [T.b6 - 0.1, 'G3'], [T.flip2, 'M1'], [T.b8 - 0.1, 'M2'], [T.b9 - 0.1, 'M3'], [T.b10 - 0.1, 'S'], [T.b11 - 0.1, 'G4']];
  let i = 0; while (i < PH.length - 1 && t >= PH[i + 1][0]) i++;
  const c = bx; c.globalAlpha = 1; c.fillStyle = '#0E1630'; c.fillRect(0, 0, BW, BH);
  const t0 = PH[i][0], WD = 0.4;
  if (i > 0 && t < t0 + WD) {                                                 // every change of picture on the TV is a wipe (a bright bar), never a cut
    const x = BW * eio(seg(t, t0, t0 + WD)); drawPh(PH[i - 1][1], t);
    c.save(); c.beginPath(); c.rect(0, 0, x, BH); c.clip(); c.fillStyle = '#0E1630'; c.fillRect(0, 0, BW, BH); drawPh(PH[i][1], t); c.restore();
    c.fillStyle = 'rgba(255,255,255,0.85)'; c.fillRect(x - 10, 0, 20, BH);
  } else drawPh(PH[i][1], t);
  BTX.needsUpdate = true;
  return PH[i][1];
}
function drawPh(ph, t) {
  const c = bx;
  if (ph === 'G0') {                                                          // the arrow is already in the air on frame 0; at beat 2 it sails over: MISS
    const missK = seg(t, T.beat2 - 0.05, T.beat2 + 0.2);
    gameScene(c, t, { draw: 0.1, mood: missK, badgeCol: missK > 0 ? '#FF5A4E' : '#3BE08E' });
    const u = (t + 0.55) / 2.2; if (u < 1.05) { const x = 290 + 820 * u, y = 372 - 300 * u + 70 * u * u, ang = Math.atan2(-300 + 140 * u, 820); arrowAt(c, x, y, ang, 1.2); }
    if (t < T.beat2) { c.setLineDash([10, 12]); c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 4; c.beginPath(); c.moveTo(300, 380); c.lineTo(760, 390); c.stroke(); c.setLineDash([]); }
    stamp(c, 'MISS', 790, 300, '#FF5A4E', missK, -0.14, 96);
    if (missK > 0) { c.globalAlpha = missK; txt(c, 'HA', 935, 255 - 10 * Math.abs(Math.sin(t * 12)), '900 44px Figtree', '#FFFFFF'); txt(c, 'HA', 980, 310, '900 34px Figtree', '#FFFFFF'); c.globalAlpha = 1; }
  } else if (ph === 'M0') {                                                   // your trading screen: win rate 90%, then a red candle
    head(c, 'YOUR TRADE · WIN RATE 90%', '#9FE0B8');
    const red = t >= T.rigged2 - 0.25; candles(c, 60, 120, 900, 400, red ? [...UPV, 9] : UPV, red ? [UPV.length] : [], t);
    stamp(c, 'RIGGED?', 640, 330, '#FF5A4E', seg(t, T.rigged2 - 0.05, T.rigged2 + 0.25), -0.1, 92);
  } else if (ph === 'G1') {                                                   // the screen said 90%; ten shots, one misses
    gameScene(c, t, { badge: false, mood: 0 }); c.fillStyle = 'rgba(8,10,26,0.72)'; c.fillRect(0, 0, BW, BH);
    head(c, 'THE SCREEN SAID: 90% TO HIT');
    const big = back(seg(t, T.ninety4 - 0.15, T.ninety4 + 0.2)), up = eio(seg(t, T.one4 - 0.2, T.one4 + 0.25));
    if (big > 0) { c.save(); c.translate(512, lerp(320, 168, up)); const z = lerp(1, 0.48, up) * big; c.scale(z, z); txt(c, '90%', 0, 0, '900 230px Figtree', '#3BE08E'); c.restore(); }
    for (let i = 0; i < 10; i++) { const k = seg(t, T.one4 + i * 0.08, T.one4 + 0.12 + i * 0.08), x = 37 + i * 96, y = 280; shotTile(c, x, y, 86, 120, i !== MISSI, k);
      if (i === MISSI && t >= T.misses4 - 0.1) { c.strokeStyle = '#FFFFFF'; c.lineWidth = 6 + 3 * Math.sin(t * 10); rr(c, x - 7, y - 7, 100, 134, 16); c.stroke(); } }
    const k = seg(t, T.misses4 - 0.1, T.misses4 + 0.25); if (k > 0) { c.globalAlpha = k; txt(c, '1 SHOT IN 10 STILL MISSES', 512, 490, '900 50px Figtree', '#FFC84A'); c.globalAlpha = 1; }
  } else if (ph === 'G2') {                                                   // players call it cheating; game makers turn a hidden dial
    if (t < T.so5 - 0.05) {
      gameScene(c, t, { badgeCol: '#FF5A4E', mood: 1 }); c.fillStyle = 'rgba(8,10,26,0.55)'; c.fillRect(0, 0, BW, BH);
      head(c, 'PLAYERS SAY', '#FFB4A8');
      const B = [['RIGGED!!', 250, 230, -0.12], ['CHEATING!', 700, 200, 0.1], ['90% MY FOOT', 330, 420, 0.08], ['THIS GAME IS BROKEN', 690, 440, -0.06]];
      B.forEach(([s, x, y, r], k) => { const q = back(seg(t, T.cheating5 - 0.35 + k * 0.13, T.cheating5 - 0.1 + k * 0.13)); if (q <= 0) return; c.save(); c.translate(x, y); c.rotate(r); c.scale(q, q); c.font = '900 50px Figtree'; const w = c.measureText(s).width + 50; rr(c, -w / 2, -42, w, 84, 26); c.fillStyle = '#FFFFFF'; c.fill(); c.beginPath(); c.moveTo(-20, 38); c.lineTo(-44, 70); c.lineTo(6, 40); c.fill(); txt(c, s, 0, 2, '900 50px Figtree', '#D8352E'); c.restore(); });
    } else {
      head(c, 'GAME MAKERS · BEHIND THE SCREEN');
      const lean = 0.8 * eio(seg(t, T.bend5 - 0.1, T.bend5 + 0.55));
      gauge(c, 512, 440, 250, lean, 'REAL ODDS', 'YOUR WAY', '#9FB4D8', '#3BE08E');
      txt(c, 'THE HIDDEN DIAL', 512, 150, '900 46px Figtree', '#FFFFFF');
      stamp(c, 'QUIETLY', 810, 250, '#FFC84A', seg(t, T.quietly5 - 0.05, T.quietly5 + 0.25), 0.12, 54);
    }
  } else if (ph === 'G3') {                                                   // one studio's rule: over 76% you win, and never two misses in a row
    head(c, 'ONE STUDIO, ON STAGE (2026)');
    const bx0 = 92, bw = 840, by = 150, mk = seg(t, T.seventy6 - 0.1, T.seventy6 + 0.25), fill = eio(seg(t, T.percent6 - 0.15, T.percent6 + 0.45));
    rr(c, bx0, by, bw, 54, 27); c.fillStyle = '#24304A'; c.fill();
    if (fill > 0) { c.save(); rr(c, bx0, by, bw, 54, 27); c.clip(); c.fillStyle = '#1F9A5C'; c.fillRect(bx0 + bw * 0.76, by, bw * 0.24 * fill, 54); c.restore(); txt(c, 'AUTO-WIN', bx0 + bw * 0.88, by + 28, '900 26px Inter', '#FFFFFF'); }
    for (const [p, s] of [[0, '0%'], [1, '100%']]) txt(c, s, bx0 + bw * p, by + 86, '700 26px Inter', '#9FB4D8');
    if (mk > 0) { c.globalAlpha = mk; c.fillStyle = '#FFC84A'; c.fillRect(bx0 + bw * 0.76 - 4, by - 18, 8, 90); txt(c, '76%', bx0 + bw * 0.76, by + 96, '900 40px Figtree', '#FFC84A'); c.globalAlpha = 1; }
    const SEQ = [1, 1, 1, 0, 1, 1, 1, 1], LK = [0, 0, 0, 0, 1, 1, 1, 0];
    txt(c, 'SHOTS OVER 76%', 512, 288, '800 28px Inter', '#CFE0FF');
    SEQ.forEach((h, i) => { const k = seg(t, T.you6 - 0.1 + i * 0.13, T.you6 + 0.05 + i * 0.13); shotTile(c, 52 + i * 118, 318, 104, 136, h, k, LK[i] && t >= T.never6); });
    stamp(c, 'TWO MISSES IN A ROW: NEVER', 512, 520, '#FFC84A', seg(t, T.twice6 - 0.05, T.twice6 + 0.25), -0.04, 46);
  } else if (ph === 'M1') {                                                   // the rehook: nobody bends a trade
    head(c, 'YOUR TRADE', '#9FE0B8'); candles(c, 60, 110, 900, 420, [...UPV, 25, 27, 24], [UPV.length, UPV.length + 2], t, 0.25);
    const lean = 0.8 * (1 - back(seg(t, T.bends7 - 0.15, T.bends7 + 0.35)));
    gauge(c, 512, 440, 250, Math.max(0, lean), 'REAL ODDS', 'YOUR WAY', '#9FB4D8', '#3BE08E');
    stamp(c, 'NOBODY BENDS A TRADE', 512, 160, '#FFFFFF', seg(t, T.trade7 - 0.1, T.trade7 + 0.2), -0.04, 56);
  } else if (ph === 'M2') {                                                   // a setup that wins nine trades in ten
    head(c, 'A SETUP THAT WINS 9 TRADES IN 10', '#9FE0B8');
    for (let i = 0; i < 10; i++) { const k = seg(t, T.setup8 - 0.1 + i * 0.07, T.setup8 + 0.05 + i * 0.07), x = 37 + i * 96, y = 150; if (k <= 0) continue; c.globalAlpha = k; const red = i === 3; rr(c, x, y, 86, 150, 12); c.fillStyle = red ? '#D8352E' : '#1F7A4C'; c.fill();
      c.fillStyle = '#FFFFFF'; c.fillRect(x + 36, y + 30, 14, 56); c.fillRect(x + 41, y + 18, 4, 80); txt(c, red ? 'LOSS' : 'WIN', x + 43, y + 122, '900 24px Figtree', '#FFFFFF'); c.globalAlpha = 1; }
    const q = back(seg(t, T.nine8 - 0.1, T.nine8 + 0.25)); if (q > 0) { c.save(); c.translate(512, 420); c.scale(q, q); txt(c, '9 IN 10', 0, 0, '900 140px Figtree', '#3BE08E'); c.restore(); }
  } else if (ph === 'M3') {                                                   // a hundred trades: ten losses, two side by side
    head(c, '100 TRADES · WINS 9 IN 10', '#9FE0B8');
    const cols = 20, cw = 47, chh = 76, x0 = 42, y0 = 112;
    for (let i = 0; i < 100; i++) { const k = seg(t, T.hundred9 - 0.1 + i * 0.011, T.hundred9 + i * 0.011), x = x0 + (i % cols) * cw, y = y0 + Math.floor(i / cols) * (chh + 8); if (k <= 0) continue;
      const red = REDS.includes(i); c.globalAlpha = k; rr(c, x, y, cw - 6, chh, 7); c.fillStyle = red ? '#E0342C' : '#1F7A4C'; c.fill(); c.globalAlpha = 1; }
    const hl = seg(t, T.two9 - 0.1, T.two9 + 0.2); if (hl > 0) { const i = 57, x = x0 + (i % cols) * cw, y = y0 + Math.floor(i / cols) * (chh + 8); c.globalAlpha = hl; c.strokeStyle = '#FFFFFF'; c.lineWidth = 7 + 3 * Math.sin(t * 10); rr(c, x - 8, y - 8, 2 * cw + 10, chh + 16, 12); c.stroke();
      c.fillStyle = '#FFFFFF'; rr(c, x - 60, y + chh + 14, 2 * cw + 110, 50, 12); c.fill(); txt(c, '2 IN A ROW', x + cw - 3, y + chh + 40, '900 30px Figtree', '#D8352E'); c.globalAlpha = 1; }
  } else if (ph === 'S') {                                                    // the split screen: the game (never) and the market (normal)
    c.save(); c.beginPath(); c.rect(0, 0, 508, BH); c.clip(); c.translate(-200, 40); c.scale(0.92, 0.92); gameScene(c, t, { badge: false }); c.restore();
    c.fillStyle = 'rgba(8,10,26,0.55)'; c.fillRect(0, 0, 508, BH);
    c.fillStyle = '#0E1630'; c.fillRect(516, 0, 508, BH); candles(c, 560, 150, 420, 300, [10, 12, 14, 13, 11, 13, 15, 17], [3, 4], t);
    c.fillStyle = '#FFFFFF'; c.fillRect(508, 0, 8, BH);
    txt(c, 'THE GAME', 254, 44, '900 40px Figtree', '#FFFFFF'); txt(c, 'THE MARKET', 770, 44, '900 40px Figtree', '#FFFFFF');
    txt(c, '2 MISSES IN A ROW', 254, 110, '800 30px Inter', '#CFE0FF'); txt(c, '2 LOSSES IN A ROW', 770, 110, '800 30px Inter', '#CFE0FF');
    stamp(c, 'NEVER', 254, 330, '#FFC84A', seg(t, T.never10 - 0.05, T.never10 + 0.25), -0.08, 84);
    stamp(c, 'NORMAL', 770, 500, '#FFFFFF', seg(t, T.normal10 - 0.1, T.normal10 + 0.2), -0.05, 70);
  } else if (ph === 'G4') {                                                   // the end: back to the game, the shot lands, a little luck on it
    const sh = T.games11 - 0.6, u = seg(t, sh, sh + 0.7), hit = t >= sh + 0.7;
    gameScene(c, t, { draw: u > 0 && !hit ? 1 : 0.2, mood: 0, hp: hit ? 0.35 : 1, badgeCol: '#3BE08E' });
    if (u > 0 && !hit) arrowAt(c, lerp(290, 760, u), lerp(372, 390, u) - Math.sin(Math.PI * u) * 60, 0.05, 1.2);
    if (hit) { const q = back(seg(t, sh + 0.7, sh + 1.0)); stamp(c, 'HIT', 560, 160, '#3BE08E', q, -0.1, 90); horseshoe(c, 380, 140, 1.4 * q); c.globalAlpha = c01(q); txt(c, '+ LUCK', 380, 210, '900 34px Figtree', '#FFC84A'); c.globalAlpha = 1; }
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
.pile .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#FFD27A;}
.pile .f{margin-top:14px;font:800 118px/1 'JBM',monospace;color:#FFC84A;letter-spacing:-4px;}
.pile .l{margin-top:12px;font:700 36px/1.2 'Figtree',sans-serif;color:#fff;white-space:nowrap;}
.pile .l b{font:800 42px/1 'JBM',monospace;color:#FF8A80;}
.pile .src{margin-top:14px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.06em;color:rgba(255,255,255,.62);}
.rows{width:960px;box-sizing:border-box;padding:24px 26px 22px;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.rows .rw{display:flex;align-items:center;gap:14px;margin:10px 0;}
.rows .rw span{width:230px;flex:none;text-align:left;font:700 26px/1.15 'Inter',sans-serif;color:#FFD27A;white-space:normal;}
.rows .d{flex:1;font:800 34px/1.1 'Figtree',sans-serif;color:#fff;text-align:left;white-space:nowrap;}
.rows .v{flex:none;margin-left:6px;font:800 25px/1.1 'Inter',sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#fff;white-space:normal;width:210px;text-align:center;padding:12px 6px;border-radius:12px;background:rgba(255,255,255,.1);}
.rows .v.in{background:#3F8FE0;}
.rows .v.out{background:#F7A600;color:#1C1300;}
.tag.rd{color:#fff;background:#E0342C;border-color:#E0342C;}
.tag.wh{color:#12131C;background:#FFFDF5;border-color:#FFFDF5;}
.tag.wh b{color:#12131C;}
.tag.xl{font-size:34px;padding:16px 26px 15px;border-radius:16px;}
.tag.xl b{font-size:46px;}
`; document.head.appendChild(st); }
const subChip = !BAN && !BRD && !WRD && TIM.sub ? mk('chip', TIM.sub) : null;
const youTag = mk('tag am', 'you');
const noWay = mk('tag rd lg', 'no way!'), ninetyQ = mk('tag wh lg', '<b>90%</b>?!');
const turnChip = mk('chip am', 'your trades · the same feeling');
const shoutA = mk('tag rd lg', 'cheating!'), shoutB = mk('tag rd lg', 'rigged!');
const dialChip = mk('chip', 'game makers · the odds behind the screen');
const studioChip = mk('chip', 'one studio · its own directors · GDC 2026');
const rehookTag = mk('tag wh xl', 'nobody bends <b>a trade</b>');
const gridEl = mk('pile', '<div class="t">a setup that wins 9 trades in 10 · 100 trades</div><div class="f">59.8%</div><div class="l">chance of <b>2</b> losses in a row</div><div class="src">our own sums · independent trades</div>');
const gridF = gridEl.querySelector('.f'), gridL = gridEl.querySelector('.l'), gridSrc = gridEl.querySelector('.src');
const rowsEl = mk('rows', '<div class="rw"><span>the game · above 76%</span><div class="d">2 misses in a row</div><div class="v in">never</div></div><div class="rw"><span>the market · wins 9 in 10</span><div class="d">2 losses in a row</div><div class="v out">59.8% in 100 trades</div></div>');
const rowRw = [...rowsEl.querySelectorAll('.rw')], rowV = [...rowsEl.querySelectorAll('.v')], rowD = [...rowsEl.querySelectorAll('.d')];
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '') + (LS.point ? `<div class="p"><div><b>${LS.point[0]}</b><span>${LS.point[1]}</span></div></div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null, lPt = lcard ? lcard.querySelector('.p') : null;
let PT_H = 0;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px';
    if (lPt) { const b = lPt.querySelector('b'), sp = lPt.querySelector('span'); if (b.scrollWidth > 820) b.style.fontSize = (46 * 820 / b.scrollWidth).toFixed(1) + 'px'; if (sp.scrollWidth > 820) sp.style.fontSize = (31 * 820 / sp.scrollWidth).toFixed(1) + 'px'; PT_H = lPt.firstChild.offsetHeight; lPt.style.height = '0px'; } }
  for (const q of ['.t', '.l', '.src']) for (const x of gridEl.querySelectorAll(q)) if (x.scrollWidth > 860) x.style.fontSize = (parseFloat(getComputedStyle(x).fontSize) * 860 / x.scrollWidth).toFixed(1) + 'px';
  for (const x of rowD) if (x.scrollWidth > x.clientWidth + 2) x.style.fontSize = (34 * x.clientWidth / x.scrollWidth).toFixed(1) + 'px';
}
const foot = document.getElementById('foot');
foot.textContent = "Games: Dispatch's directors at GDC 2026 (PC Gamer, GamesRadar, 11 Mar 2026); Sid Meier at GDC 2010.\n59.8%: our own sums for a setup that wins 9 trades in 10, independent trades. Not advice.";
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

function updateUI(t) {
  SH = shAt(t); YMIN = SH0 ? 540 + 160 * SH / SH0 : 540;
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, T.shot1 + 0.9, 0.01, 0.3), 1);
  const yp = you.g.position;
  putW(youTag, proj(yp.x, 2.05, yp.z), Math.max(win(t, -1, T.turn + 0.2, 0.01, 0.2), win(t, T.rehook + 0.4, T.b8 + 0.4, 0.2, 0.2), win(t, T.b11 + 1.2, T.maybe1 + 0.6, 0.2, 0.2)), 1);
  putW(noWay, proj(fA.g.position.x - 0.1, 2.45, fA.g.position.z), win(t, T.beat2 + 0.12, T.turn - 0.05, 0.12, 0.2), pop(t, T.beat2 + 0.12));
  putW(ninetyQ, proj(fB.g.position.x + 0.25, 2.55, fB.g.position.z), win(t, T.beat2 + 0.3, T.turn - 0.05, 0.12, 0.2), pop(t, T.beat2 + 0.3));
  put(turnChip, W / 2, 472, win(t, T.same2, T.why + 0.1, 0.2, 0.2), pop(t, T.same2));
  putW(shoutA, proj(fA.g.position.x, 2.35, fA.g.position.z), win(t, T.cheating5 - 0.15, T.makers5 + 0.2, 0.12, 0.2), pop(t, T.cheating5 - 0.15));
  putW(shoutB, proj(fB.g.position.x, 2.45, fB.g.position.z), win(t, T.cheating5 + 0.05, T.makers5 + 0.2, 0.12, 0.2), pop(t, T.cheating5 + 0.05));
  put(dialChip, W / 2, 472, win(t, T.makers5 + 0.2, T.b6 + 0.05, 0.2, 0.2), pop(t, T.makers5 + 0.2));
  put(studioChip, W / 2, 472, win(t, T.studio6 - 0.1, T.rehook, 0.2, 0.2), pop(t, T.studio6 - 0.1));
  put(rehookTag, W / 2, 560, win(t, T.nobody7 - 0.05, T.b8 + 0.2, 0.12, 0.25), pop(t, T.nobody7 - 0.05) * (1 + 0.06 * win(t, T.trade7, T.trade7 + 0.3, 0.05, 0.2)));
  // a hundred trades: the chance of two losses in a row
  { const o = win(t, T.often9 - 0.3, T.b10 - 0.1, 0.22, 0.25); gridF.style.transform = `scale(${(0.8 + 0.2 * back(seg(t, T.often9 - 0.3, T.often9 + 0.05))).toFixed(3)})`;
    gridL.style.opacity = seg(t, T.often9 - 0.1, T.often9 + 0.2).toFixed(2); gridSrc.style.opacity = seg(t, T.not9, T.not9 + 0.3).toFixed(2);
    put(gridEl, W / 2, 1330, o, pop(t, T.often9 - 0.3)); }
  // the game against the market
  { const o = win(t, T.b10 - 0.1, T.b11 - 0.15, 0.22, 0.25);
    rowRw[1].style.opacity = seg(t, T.market10 - 0.1, T.market10 + 0.2).toFixed(2); rowV[0].style.opacity = seg(t, T.never10 - 0.1, T.never10 + 0.2).toFixed(2); rowV[1].style.opacity = seg(t, T.normal10 - 0.15, T.normal10 + 0.15).toFixed(2);
    place(rowsEl, W / 2, 1380, o, pop(t, T.b10 - 0.1)); }
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`;
    if (lPt) { const q = eo(seg(t, T.point, T.point + 0.4)); lPt.style.height = (PT_H * q).toFixed(1) + 'px'; lPt.style.marginTop = (30 * q).toFixed(1) + 'px'; lPt.style.marginBottom = (-40 * q).toFixed(1) + 'px'; lPt.firstChild.style.opacity = seg(t, T.point + 0.12, T.point + 0.45).toFixed(3); }
    put(lcard, W / 2, 880, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
const HANG = 0.25, HOLD = 1.15, UP = 2.75;
function arms(p, l, r, spreadL = 0, spreadR = 0) { p.arms[0].rotation.set(l, 0, -spreadL); p.arms[1].rotation.set(r, 0, spreadR); }
function renderAt(t) {
  const s = skyAt(t);
  scene.fog.color.setRGB(...s.fog);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  const ph = board(t);
  // the TV's glow on the room: green-blue for the game, red on the miss, cool for the trades
  { const missF = win(t, T.beat2 - 0.02, T.beat2 + 0.5, 0.05, 0.6), tr = ph[0] === 'M' || ph === 'S';
    tvLight.color.setRGB(lerp(tr ? 0.6 : 0.62, 1.0, missF), lerp(tr ? 0.95 : 0.85, 0.3, missF), lerp(tr ? 0.8 : 1.0, 0.3, missF)); tvLight.intensity = 6 + 6 * missF; }
  // the people: lean in on frame 0, arms up at the miss, shout at "cheating", turn to you on the rehook, relax at the end
  const missUp = win(t, T.beat2 + 0.02, T.turn + 0.1, 0.18, 0.5), shout = win(t, T.cheating5 - 0.2, T.makers5 + 0.3, 0.15, 0.4), turnTo = win(t, T.rehook + 0.1, T.b8 + 0.6, 0.35, 0.5), relax = sm(T.down, T.down + 0.8, t);
  const leanIn = 0.16 * (1 - seg(t, T.beat2, T.beat2 + 0.25)) + 0.05;
  for (const p of people) { p.lean.rotation.x = -leanIn * (p.you ? 1.2 : 1) + (p.you ? 0.2 * missUp * 0.6 : 0.08 * missUp) + (p.you ? 0.14 * relax : 0); }
  arms(fA, lerp(HANG, UP, Math.max(missUp, shout)), lerp(HANG, UP, Math.max(missUp, shout * 0.7)), 0.35 * Math.max(missUp, shout), 0.35 * missUp);
  arms(fB, lerp(HANG + 0.4, UP, missUp), lerp(HANG + 0.4, UP - 0.4, Math.max(missUp, shout)), 0.3 * missUp, 0.3 * Math.max(missUp, shout));
  arms(fC, lerp(HANG, UP - 0.3, missUp), lerp(HANG, UP - 0.3, missUp + 0.6 * relax), 0.25 * missUp, 0.25 * (missUp + relax));
  arms(you, lerp(HOLD, 0.7, relax) - 0.25 * missUp, lerp(HOLD, 0.7, relax) - 0.25 * missUp, 0.08, 0.08);
  fA.g.rotation.y = 0.45 * turnTo + 0.06 * Math.sin(t * 0.8); fB.g.rotation.y = -0.45 * turnTo - 0.05 * Math.sin(t * 0.7 + 1); fC.g.rotation.y = 0.41 - 0.35 * turnTo;
  for (const p of people) { const bob = (p.you ? 0 : 0.03 * relax * Math.abs(Math.sin(t * 9 + p.x))) + 0.04 * missUp * Math.abs(Math.sin(t * 11 + p.x * 3)); p.g.position.y = bob; }
  // the controller in your hands (it drops to your lap at the end)
  { const p = you, la = p.lean.rotation.x, a = p.arms[0].rotation.x, hy = p.sy + 0.56 - 0.56 * Math.cos(a), hz = 0.02 - 0.56 * Math.sin(a), ca = Math.cos(la), sa = Math.sin(la);
    pad.position.set(p.x, hy * ca - hz * sa + 0.03, p.z + hy * sa + hz * ca); pad.rotation.set(la - 0.35 + 0.3 * relax, 0, 0); YOU_MAT.emissiveIntensity = 0.18 + 0.04 * Math.sin(t * 4); }
  // popcorn flies out of the bowl at the miss
  pops.forEach(q => { const dt = t - q.t0; if (dt < 0 || dt > 1.6) { q.m.visible = false; return; } const y = 0.76 + q.vy * dt - 4.9 * dt * dt; q.m.visible = y > 0.06; q.m.position.set(-0.5 + q.vx * dt, Math.max(0.06, y), -1.7 + q.vz * dt); q.m.rotation.set(dt * 9, dt * 7, 0); });

  setCamera(t);
  const S2 = Math.min(30, Math.max(10, camD * 0.9));
  sun.target.position.set(0, 0.8, -1); sun.position.set(sd[0] * 40, sd[1] * 40, sd[2] * 40 - 1);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[-2.5, 2.5, SOFA_Z - 0.6, SOFA_Z + 0.6, 0, 1.4, 'sofa'], [-1.2, 1.2, -2.2, -1.2, 0, 0.6, 'table'], [-2.5, 2.5, RZ0, RZ0 + 0.6, 0, 3.7, 'tv wall'], [-6.3, -4.3, RZ0, RZ0 + 0.5, 0, 2.95, 'shelf'], [2.1, 3.45, -1.15, 0.2, 0, 1.6, 'beanbag'], [-6.0, -5.2, 0.8, 1.6, 0, 2.2, 'lamp']];
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    if (c.x < -RX + 0.35 || c.x > RX - 0.35 || c.z < RZ0 + 0.35 || c.z > RZ1 - 0.35 || c.y > RH - 0.25 || c.y < 0.3) hit = 'room walls';
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (!hit && c.x > x0 - 0.4 && c.x < x1 + 0.4 && c.z > z0 - 0.4 && c.z < z1 + 0.4 && c.y > y0 - 0.4 && c.y < y1 + 0.4) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', pops: pops.map(q => r3(q.t0)), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '800 58px JBM', '800 92px JBM', '800 22px Inter', '700 19px Inter', '700 26px Inter', '800 23px Inter', '700 34px Figtree', '800 40px JBM', '800 42px JBM', '800 44px JBM', '800 50px JBM', '800 36px JBM', '800 46px Figtree', '700 31px Figtree', '900 64px Figtree', '800 38px Inter', '800 36px Inter', '800 34px Figtree', '800 34px Inter', '800 28px Inter', '800 30px Inter', '800 25px Inter', '800 17px Inter', '700 21px Inter', '700 23px Inter', '700 36px Figtree', '800 38px Figtree', '900 52px Figtree', '900 44px Figtree', '900 46px Figtree', '900 30px Figtree', '900 40px Figtree', '900 50px Figtree', '900 54px Figtree', '900 56px Figtree', '900 70px Figtree', '900 84px Figtree', '900 90px Figtree', '900 92px Figtree', '900 96px Figtree', '900 140px Figtree', '900 230px Figtree', '900 24px Figtree', '900 34px Figtree', '900 26px Inter', '900 13px Inter', '700 24px Inter'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
