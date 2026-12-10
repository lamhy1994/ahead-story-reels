// Guess the Jar (episode 62, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a country fair on a sunny afternoon. Everyone round the jelly bean stall has a guess over their head, and you
// are sure yours wins. At the turn the fair's big guess board becomes a price chart; at the ox pen nearly 800 guesses average out to the ox's
// weight; the crowd's guesses fly into one price; your one win is pinned on you and falls off; and as night falls the board shows the jar.
import * as THREE from 'three';
import { SKIN, rng, GB, M, person, stall, tent, ferrisWheel, ox, bunting, beanJar } from './kit.js';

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
const hash = x => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const R = rng(20261211);
const OPEN = Object.assign({ words: 'scene', text: 'captions', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;
const fmt = n => Math.round(n).toLocaleString('en-US');

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                   // a wave of guesses pops over every head, the board fills with cards
  sure: wt(1, 'sure') - 0.05, win1: wt(1, 'win') - 0.05, jar1: wt(1, 'jar') - 0.1,
  turn: S(2) - 0.05, bet: wt(2, 'bet') - 0.1, trade2: wt(2, 'trade') - 0.1,      // the turn: the board becomes a price chart
  why: S(3) - 0.05,
  b4: S(4) - 0.05, fair4: wt(4, 'fair') - 0.1, n800: wt(4, '800') - 0.1, oxw: wt(4, "ox's") - 0.1, weight: wt(4, 'weight') - 0.1,
  b5: S(5) - 0.05, off: wt(5, 'off') - 0.1, avg: wt(5, 'average') - 0.1, right: wt(5, 'right') - 0.1, pound: wt(5, 'pound') - 0.1,
  b6: S(6) - 0.05, highs: wt(6, 'highs') - 0.1, lows: wt(6, 'lows') - 0.1, cancel: wt(6, 'cancelled') - 0.1,
  b7: S(7) - 0.05, price: wt(7, 'price') - 0.1, jar7: wt(7, 'jar') - 0.1, guesses7: wt(7, 'guesses') - 0.1, one7: wt(7, 'one') - 0.1,
  b8: S(8) - 0.05, guess8: wt(8, 'guess') - 0.1, against: wt(8, 'against') - 0.1,
  rehook: S(9) - 0.05, win9: wt(9, 'win') - 0.1, proof: wt(9, 'proof') - 0.1,
  isnt: S(10) - 0.05,
  b11: S(11) - 0.05, taiwan: wt(11, "Taiwan's") - 0.1, y15: wt(11, '15') - 0.1,
  b12: S(12) - 0.05, one12: wt(12, 'one') - 0.1, hundred: wt(12, 'hundred') - 0.1, beat12: wt(12, 'beat') - 0.1, fees: wt(12, 'fees') - 0.1,
  b13: S(13) - 0.05, rent: wt(13, 'rent') - 0.1, jar13: wt(13, 'jar') - 0.1, every13: wt(13, 'Every') - 0.1,
  b14: S(14) - 0.05, maybe1: wt(14, 'Maybe', 0) - 0.1, bad: wt(14, 'bad') - 0.1, maybe2: wt(14, 'Maybe', 1) - 0.1, good: wt(14, 'good') - 0.05,
  end: E(14),
};
T.use = T.end + 0.3;
window.T = T;

// the jar at our fair (made up, odds.py): 26 guesses round the stall and yours; the board's average is their real average
const JAR = 1140, YOUG = 1800;
const CROWD = [620, 1500, 980, 1450, 700, 2100, 1100, 860, 1300, 450, 1750, 940, 1220, 380, 1600, 1050, 1700, 760, 1380, 900, 1500, 560, 1250, 820, 1600, 1150];
const AVG = Math.round([...CROWD, YOUG].reduce((a, b) => a + b, 0) / (CROWD.length + 1));          // 1,164

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 110, 700);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.3, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  NIGHT: P(0x070B24, 0x141C4B, 0x30326A, 0x262A5E, 0xB4C2FF, 2.1, 0x5567C4, 0x3A3048, 1.55, 1, 1, 250, 42, 0xFFF4D6, 30),
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 236, 54, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.5, 0, 0.1, 246, 26, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.6, 0xA98AC0, 0x8A5A44, 1.2, 0.12, 0.5, 256, 10, 0xFFB060, 50),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.7, 0x5A62B0, 0x3A2A40, 1.15, 0.65, 0.85, 252, 36, 0xFFF4D6, 30),
};
// one afternoon at the fair: bright while the guesses go in, golden from the win that feels like proof, night when the jar is counted
const SKY = [[0, 'DAY'], [T.rehook - 0.5, 'DAY'], [T.isnt + 0.5, 'GOLDEN'], [T.b13 - 0.6, 'GOLDEN'], [T.b13 + 1.2, 'SUNSET'], [T.b14, 'SUNSET'], [T.b14 + 1.6, 'DUSK'], [T.good, 'NIGHT'], [DUR + 1, 'NIGHT']];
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

// ───────────────────────── the fairground (the camera mostly looks toward +x; +z is to the right of the frame)
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x7DB45A })); floor.receiveShadow = true; scene.add(floor);
const world = new GB();
// trodden paths of the fairground
world.box(16, 0.03, 15, 0xC9B98E, 2.0, 0.015, 0); world.box(14, 0.03, 4, 0xC9B98E, 3.0, 0.015, -8.5);
// the jelly bean stall: counter, striped awning, posts (its front faces -x)
const STX = 4.0;
world.box(1.0, 1.05, 3.4, 0xB07A4A, STX, 0.525, 0); world.box(1.15, 0.08, 3.6, 0xE8D7B4, STX - 0.03, 1.09, 0);
for (let k = 0; k < 7; k++) world.box(0.04, 0.9, 0.47, k % 2 ? 0xE0342C : 0xFBF6EC, STX - 0.51, 0.52, -1.42 + k * 0.473);
for (const x of [STX - 0.45, STX + 0.45]) for (const z of [-1.7, 1.7]) world.cyl(0.05, 0.06, 3.0, 6, 0xE8E2D4, x, 1.5, z);
for (let k = 0; k < 8; k++) world.box(1.5, 0.07, 0.46, k % 2 ? 0xE0342C : 0xFBF6EC, STX - 0.05, 3.12, -1.62 + k * 0.463, 0, 0, -0.32);
for (let k = 0; k < 8; k++) world.cone(0.23, 0.26, 3, k % 2 ? 0xE0342C : 0xFBF6EC, STX - 0.75, 2.78, -1.62 + k * 0.463, Math.PI, 0, 0);
// the ballot box for guess cards, on the counter
world.box(0.5, 0.42, 0.5, 0x3B6FB8, STX - 0.1, 1.34, 1.15); world.box(0.06, 0.02, 0.3, 0x14213A, STX - 0.1, 1.56, 1.15); world.box(0.52, 0.06, 0.52, 0xF2B134, STX - 0.1, 1.15, 1.15);
// the big guess board behind the stall (portrait, so it fills a phone frame) on two posts
const BX = 9.0, BY = 5.6, BWm = 5.2, BHm = 5.8;
world.box(0.3, BHm + 0.4, BWm + 0.4, 0x2A2E38, BX + 0.17, BY, 0); for (const z of [-2.3, 2.3]) world.box(0.3, BY, 0.3, 0x4A4E58, BX + 0.2, BY / 2, z);
world.box(0.5, 0.5, BWm + 0.8, 0xE0342C, BX + 0.1, BY + BHm / 2 + 0.4, 0);
// the ox pen on the left: fence, hay, a weighing platform
const OXX = 2.2, OXZ = -12.0;
for (let k = 0; k <= 6; k++) for (const [x, z] of [[OXX - 2.6 + k * 0.866, OXZ - 2.0], [OXX - 2.6 + k * 0.866, OXZ + 2.0]]) world.box(0.12, 1.15, 0.12, 0x9A6A3E, x, 0.575, z);
for (let k = 0; k <= 4; k++) for (const x of [OXX - 2.6, OXX + 2.6]) world.box(0.12, 1.15, 0.12, 0x9A6A3E, x, 0.575, OXZ - 2.0 + k);
for (const y of [0.45, 0.95]) { for (const z of [OXZ - 2.0, OXZ + 2.0]) world.box(5.2, 0.1, 0.06, 0xB8854E, OXX, y, z); world.box(0.06, 0.1, 4.0, 0xB8854E, OXX + 2.6, y, OXZ); }
world.box(0.06, 0.1, 1.4, 0xB8854E, OXX - 2.6, 0.95, OXZ - 1.3); world.box(0.06, 0.1, 1.4, 0xB8854E, OXX - 2.6, 0.95, OXZ + 1.3);
world.box(3.1, 0.14, 1.6, 0x8A8F96, OXX, 0.07, OXZ); world.box(0.5, 0.9, 0.4, 0x6A6E74, OXX - 1.9, 0.45, OXZ + 0.9);       // the platform and the scale's dial post
for (const [x, z] of [[OXX + 3.6, OXZ - 1.4], [OXX + 3.9, OXZ + 0.4], [OXX + 3.5, OXZ + 2.6]]) { world.cyl(0.55, 0.55, 0.7, 10, 0xE8C46A, x, 0.35, z, Math.PI / 2, 0, 0); }
// other stalls, tents, trees, poles with bunting
const STALLS = [[7.4, -6.6, 0x3FA7E0, 0xFBF6EC, [0xF7D24A, 0xE8508A]], [7.6, 6.8, 0x4CC38A, 0xFBF6EC, [0xE0342C, 0xFF8A2A]], [13.5, -3.6, 0xE8508A, 0xFBF6EC, [0x3FA7E0]], [13.2, 4.2, 0xF7D24A, 0xE0342C, [0x4CC38A]]];
for (const [x, z, c1, c2, g] of STALLS) { const m = stall(c1, c2, g); m.position.set(x, 0, z); m.rotation.y = -Math.PI / 2; scene.add(m); }
for (const [x, z, c] of [[17, -9, 0xE0342C], [18.5, 9.5, 0x3FA7E0], [-6, 11, 0xF7D24A], [-8, -15, 0x4CC38A]]) { const m = tent(c); m.position.set(x, 0, z); m.scale.setScalar(1.3); scene.add(m); }
for (let k = 0; k < 16; k++) { const a = -0.9 + k * 0.12, rr = 30 + R() * 8, x = 6 + rr * Math.cos(a), z = rr * Math.sin(a) * 1.3, h = 5 + R() * 2.5;
  world.cyl(0.2, 0.3, h * 0.5, 6, 0x7A5A3A, x, h * 0.25, z); for (let j = 0; j < 3; j++) world.ball(h * (0.2 + R() * 0.06), 1, [0x4C9A3A, 0x5BAA45, 0x3F8A35][j], x + (R() - 0.5) * 1.5, h * (0.6 + R() * 0.2), z + (R() - 0.5) * 1.5); }
const POLES = [[-1.6, -6.2], [-1.6, 6.2], [10.8, -6.2], [10.8, 6.2], [-1.8, -17.0], [6.4, -17.0]];
for (const [x, z] of POLES) world.cyl(0.08, 0.1, 5.4, 6, 0xE8E2D4, x, 2.7, z);
scene.add(world.mesh());
for (const [a, c] of [[[-1.6, 5.3, -6.2], [10.8, 5.3, -6.2]], [[-1.6, 5.3, 6.2], [10.8, 5.3, 6.2]], [[-1.6, 5.3, -6.2], [-1.6, 5.3, 6.2]], [[STX - 0.5, 3.0, -1.7], [-1.6, 5.1, -6.2]], [[STX - 0.5, 3.0, 1.7], [-1.6, 5.1, 6.2]], [[-1.8, 5.2, -17.0], [6.4, 5.2, -17.0]], [[-1.6, 5.2, -6.2], [-1.8, 5.2, -17.0]]])
  scene.add(bunting(a, c, 14, 0.55));
// the Ferris wheel behind the fair, turning from frame 0 (its wheel faces the camera)
const FW = ferrisWheel(11); FW.g.position.set(40, 0, 13); FW.g.rotation.y = Math.PI / 2; scene.add(FW.g);
// the giant jar on the counter
const JR = beanJar(0.55, 1.25); JR.position.set(STX - 0.05, 1.13, -0.05); scene.add(JR);
const JARTOP = [STX - 0.05, 2.6, -0.05];
const jarLight = new THREE.PointLight(0xFFE2A0, 0, 7, 1.4); jarLight.position.set(STX - 0.9, 2.0, -0.05); scene.add(jarLight);   // the jar glows on "just that good"
// floating balloons (moving from frame 0)
const BAL = [0xE4572E, 0xF2B134, 0x3B6FB8, 0xD94F70, 0x2FA39A, 0x7A4FA0];
const FLOAT = []; for (let k = 0; k < 10; k++) { const b = new GB(); b.ball(0.36, 1, BAL[k % 6], 0, 0, 0, 1, 1.18, 1); b.box(0.015, 0.9, 0.015, 0xEEEEEE, 0, -0.85, 0); const m = b.mesh(); scene.add(m);
  FLOAT.push({ m, x: -3 + R() * 16, z: (k % 2 ? 1 : -1) * (5 + R() * 8), y0: 1.0 + R() * 3.5, v: 0.5 + R() * 0.35, ph: R() * 6.28 }); }

// ───────────────────────── canvas helpers, the stall's sign, the ox pen's sign
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return { cv, g: cv.getContext('2d'), tx }; }
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const BWp = 720, BHp = 800;
const center = (g, s, y, font, col, x = BWp / 2) => { g.font = font; g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
function planeAt(tex, w, h, x, y, z, ry = -Math.PI / 2) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex.tx, toneMapped: false })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; }
const SIGN = canvasTex(1024, 220), OXSIGN = canvasTex(512, 200);
planeAt(SIGN, 3.5, 0.75, STX - 0.92, 3.62, 0);
{ const b = new GB(); b.box(0.12, 1.2, 0.1, 0x6A4A2E, OXX - 2.75, 1.2, OXZ + 2.05); b.box(0.12, 1.2, 0.1, 0x6A4A2E, OXX - 2.75, 1.2, OXZ + 0.55); scene.add(b.mesh()); }
planeAt(OXSIGN, 1.9, 0.75, OXX - 2.85, 1.75, OXZ + 1.3);
function drawSigns() {
  { const g = SIGN.g; g.fillStyle = '#FFF6E0'; g.fillRect(0, 0, 1024, 220); g.fillStyle = '#E0342C'; g.fillRect(0, 0, 1024, 16); g.fillRect(0, 204, 1024, 16);
    g.font = '900 92px Figtree'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1C2A4A'; g.fillText('GUESS THE BEANS', 512, 92); g.font = '800 46px Figtree'; g.fillStyle = '#E0342C'; g.fillText('★  WIN THE JAR  ★', 512, 166); SIGN.tx.needsUpdate = true; }
  { const g = OXSIGN.g; g.fillStyle = '#F4E9CF'; g.fillRect(0, 0, 512, 200); g.strokeStyle = '#6A4A2E'; g.lineWidth = 12; g.strokeRect(6, 6, 500, 188);
    g.font = '900 62px Figtree'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3A2A1A'; g.fillText('GUESS MY', 256, 66); g.fillText('WEIGHT', 256, 138); OXSIGN.tx.needsUpdate = true; }
}
drawSigns();

// ───────────────────────── the big board: the guesses, then a price chart, then the crowd's guesses going into one price, then the jar counted
const BOARD = canvasTex(BWp, BHp), BOARD_B = canvasTex(BWp, BHp);
planeAt(BOARD, BWm, BHm, BX - 0.01, BY, 0);
const CARD_POS = CROWD.map((g, i) => [40 + (i % 4) * 165, 196 + Math.floor(i / 4) * 74]);
const CARD_T = CROWD.map((g, i) => i < 7 ? -1 : T.beat2 + 0.05 + (i - 7) * 0.035);
function guessBoard(g, t) {
  g.fillStyle = '#1C2A4A'; g.fillRect(0, 0, BWp, BHp); g.fillStyle = '#F7A600'; g.fillRect(0, 0, BWp, 12);
  center(g, 'THE GUESSES', 80, '900 66px Figtree', '#FFC84A'); center(g, 'how many beans in the jar?', 140, '700 32px Inter', 'rgba(255,255,255,.75)');
  CROWD.forEach((v, i) => { const t0 = CARD_T[i]; if (t > -0.5 && t < t0) return; const k = t0 < 0 ? 1 : back(seg(t, t0, t0 + 0.22)), [x, y] = CARD_POS[i];
    g.save(); g.translate(x + 75, y + 30); g.rotate((hash(i * 3.1) - 0.5) * 0.12); g.scale(k, k); g.fillStyle = '#FFFDF5'; rr(g, -75, -30, 150, 60, 10); g.fill();
    g.font = '800 40px JBM'; g.fillStyle = '#1C2A4A'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(fmt(v), 0, 3); g.restore(); });
  if (t > T.sure) { const k = back(seg(t, T.sure, T.sure + 0.25)); g.save(); g.translate(BWp / 2, 750); g.scale(k, k); g.fillStyle = '#F7A600'; rr(g, -150, -34, 300, 68, 14); g.fill();
    g.font = '800 40px JBM'; g.fillStyle = '#1C1300'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`YOU ${fmt(YOUG)}`, 0, 3); g.restore(); }
}
// the price chart (an example, no coin): 22 candles; the last price is where everyone's guesses meet
const CND = (() => { const cl = [0.30, 0.36, 0.33, 0.42, 0.48, 0.44, 0.52, 0.60, 0.55, 0.49, 0.57, 0.66, 0.62, 0.71, 0.64, 0.56, 0.60, 0.68, 0.75, 0.70, 0.61, 0.66]; return cl.map((c, i) => [i ? cl[i - 1] : 0.26, c]); })();
const LASTY = 700 - CND[CND.length - 1][1] * 500;
function chart(g, t, upto, tag) {
  g.fillStyle = '#0E1426'; g.fillRect(0, 0, BWp, BHp); center(g, 'PRICE', 72, '900 60px Figtree', '#FFC84A');
  g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(36, 220 + i * 120); g.lineTo(560, 220 + i * 120); g.stroke(); }
  const n = Math.max(1, Math.floor(upto * CND.length));
  CND.slice(0, n).forEach(([o, c], i) => { const x = 52 + i * 23.5, y0 = 700 - o * 500, y1 = 700 - c * 500, up = c >= o; g.fillStyle = up ? '#2FD27F' : '#FF5A4E';
    g.fillRect(x - 2, Math.min(y0, y1) - 16, 4, Math.abs(y1 - y0) + 32); g.fillRect(x - 9, Math.min(y0, y1), 18, Math.max(6, Math.abs(y1 - y0))); });
  if (tag > 0) {                                                                     // the price tag at the last candle, pulsing as the guesses arrive
    const y = LASTY, pul = 1 + 0.08 * tag * Math.max(0, Math.sin(t * 14)) * win(t, T.jar7, T.one7 + 0.4, 0.1, 0.2);
    g.setLineDash([12, 10]); g.strokeStyle = 'rgba(255,200,74,.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(36, y); g.lineTo(560, y); g.stroke(); g.setLineDash([]);
    g.save(); g.translate(636, y); g.scale(pul, pul); g.fillStyle = '#F7A600'; rr(g, -76, -34, 152, 68, 14); g.fill(); g.font = '800 30px Inter'; g.fillStyle = '#1C1300'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PRICE', 0, 2); g.restore();
    // dots for the arrived guesses, gathered round the tag
    const nIn = Math.floor(CROWD.length * seg(t, T.jar7 + 0.3, T.one7 + 0.35));
    for (let i = 0; i < nIn; i++) { const a = i * 2.4, r = 52 + (i % 3) * 10; g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(636 + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.7, 6, 0, 7); g.fill(); }
    center(g, "everyone's guesses, in one number", 128, '700 30px Inter', 'rgba(255,255,255,.85)');
    if (t > T.guess8) { const k = back(seg(t, T.guess8, T.guess8 + 0.3)), yy = y - 205;                 // your one guess, against everyone's
      g.setLineDash([12, 10]); g.strokeStyle = 'rgba(247,166,0,.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(36, yy); g.lineTo(560, yy); g.stroke(); g.setLineDash([]);
      g.save(); g.translate(636, yy); g.scale(k, k); g.fillStyle = '#FFFDF5'; rr(g, -76, -34, 152, 68, 14); g.fill(); g.lineWidth = 6; g.strokeStyle = '#F7A600'; g.stroke(); g.font = '800 30px Inter'; g.fillStyle = '#1C1300'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('YOU', 0, 2); g.restore();
      if (t > T.against) { const k2 = back(seg(t, T.against, T.against + 0.3)); g.save(); g.translate(636, y - 102); g.scale(k2, k2); center(g, 'vs', 0, '900 46px Figtree', '#FFFFFF', 0); g.restore(); } }
  }
}
// the jar counted (made up, odds.py): the jar, everyone's average, your guess
function reveal(g, t) {
  g.fillStyle = '#1C2A4A'; g.fillRect(0, 0, BWp, BHp); g.fillStyle = '#F7A600'; g.fillRect(0, 0, BWp, 12);
  center(g, 'THE JAR, COUNTED', 82, '900 58px Figtree', '#FFC84A');
  const rows = [['the jar', JAR, '#FFFFFF', T.b13 + 0.15], ["everyone's average", AVG, '#3BE08E', T.rent - 0.05], ['your guess', YOUG, '#FF6B5B', T.jar13]];
  rows.forEach(([l, v, col, t0], i) => { if (t < t0) return; const k = back(seg(t, t0, t0 + 0.25)), y = 250 + i * 190;
    g.save(); g.translate(BWp / 2, y); g.scale(k, k); g.fillStyle = i === 1 ? 'rgba(59,224,142,.14)' : i === 2 ? 'rgba(255,107,91,.12)' : 'rgba(255,255,255,.08)'; rr(g, -320, -78, 640, 156, 22); g.fill();
    center(g, l.toUpperCase(), -40, '700 30px Inter', 'rgba(255,255,255,.8)', 0); center(g, fmt(v), 28, '800 80px JBM', col, 0);
    if (i === 1) center(g, '✓', 28, '900 70px Figtree', '#3BE08E', 260); if (i === 2) center(g, '✗', 28, '900 70px Figtree', '#FF6B5B', 260); g.restore(); });
}
const SEGS = [
  [-99, (g, t) => guessBoard(g, t)],
  [T.turn + 0.12, (g, t) => chart(g, t, 0.2 + 0.8 * eo(seg(t, T.bet, T.why - 0.2)), 0)],
  [T.price, (g, t) => chart(g, t, 1, 1)],
  [T.b13 - 0.15, (g, t) => reveal(g, t)],
  [T.b14 + 0.9, (g, t) => { g.fillStyle = '#141C36'; g.fillRect(0, 0, BWp, BHp); center(g, '★  FAIR DAY  ★', 120, '900 54px Figtree', 'rgba(255,200,74,.55)'); }],
];
function drawBoard(t) {
  let i = 0; while (i < SEGS.length - 1 && t >= SEGS[i + 1][0]) i++;
  const k = i > 0 ? seg(t, SEGS[i][0], SEGS[i][0] + 0.35) : 1;
  if (k < 1) { SEGS[i - 1][1](BOARD.g, t); SEGS[i][1](BOARD_B.g, t); BOARD.g.globalAlpha = k; BOARD.g.drawImage(BOARD_B.cv, 0, 0); BOARD.g.globalAlpha = 1; }
  else SEGS[i][1](BOARD.g, t);
  BOARD.tx.needsUpdate = true;
}

// ───────────────────────── the people: the crowd at the jar (26 guesses), the people at the ox pen, you
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const PEOPLE = [];
function addPerson(x, z, tx, tz, o = {}) {
  const you = !!o.you, lady = !you && R() < 0.45;
  const m = you ? person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 })
    : person({ robe: TOPS[Math.floor(R() * TOPS.length)], skin: SKIN[Math.floor(R() * SKIN.length)], dress: lady, hair: lady ? HAIR[Math.floor(R() * HAIR.length)] : undefined, short: lady ? undefined : HAIR[Math.floor(R() * HAIR.length)], s: 0.94 + R() * 0.1 });
  if (you) m.material = YOU_MAT;
  const g = new THREE.Group(); g.add(m); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-(tz - z), tx - x); scene.add(g);
  const p = { g, x, z, you, ph: R() * 6.28, guess: o.guess ?? 0, tb: o.tb ?? 99, grp: o.grp || 'jar' };
  const card = new GB(); card.box(0.03, 0.2, 0.28, 0xFFFDF5, 0.36, 1.18, 0.14, 0, 0, -0.25); p.card = card.mesh(); g.add(p.card);
  const ph = new GB(); ph.box(0.05, 0.3, 0.17, 0x22262E, 0.36, 1.32, -0.12, 0, 0, -0.25); p.phone = ph.mesh(); g.add(p.phone);
  const scr = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.24, 0.13), new THREE.MeshBasicMaterial({ color: 0x7FD3FF, toneMapped: false })); scr.position.set(0.39, 1.33, -0.12); scr.rotation.z = -0.25; g.add(scr); p.scr = scr;
  p.phone.visible = scr.visible = false; p.card.visible = !!o.card;
  PEOPLE.push(p); return p;
}
const YOU = addPerson(2.45, 0.95, STX, 0.2, { you: 1, card: 1 });
// the crowd round the stall, in loose rows (their guesses are CROWD, in order); a few bubbles are up on frame 0, the rest pop at 1.5 s
{ const spots = []; const rows = [[2.3, 7], [3.5, 9], [4.8, 7], [6.0, 3]];
  rows.forEach(([r, n], ri) => { for (let j = 0; j < n; j++) { const a = Math.PI + (j - (n - 1) / 2) * (ri === 3 ? 0.36 : 1.95 / n) + (hash(ri * 9 + j) - 0.5) * 0.12; spots.push([STX + r * Math.cos(a), r * Math.sin(a) * 1.25]); } });
  const sel = spots.filter(([x, z]) => Math.hypot(x - YOU.x, z - YOU.z) > 1.0).slice(0, CROWD.length);
  sel.forEach(([x, z], i) => { const r = hash(i * 7.31); addPerson(x, z, STX, z * 0.3, { guess: CROWD[i], card: r < 0.6, tb: r < 0.25 ? -1 : r < 0.42 ? 0.35 + r * 1.6 : T.beat2 + (r - 0.42) / 0.58 * 0.55 }); }); }
const JARP = PEOPLE.filter(p => !p.you && p.grp === 'jar');
// people at the ox pen (a few guesses in pounds over their heads when "most were off")
const OXG = [1050, 1320, 1140, 1260, 1090, 1230, 1170, 1300, 1110];
const OXP = OXG.map((v, i) => { const side = i % 3, x = side === 0 ? OXX + 3.3 : OXX - 2.0 + (i * 0.95) % 4.4, z = side === 0 ? OXZ - 1.6 + i * 0.42 : side === 1 ? OXZ - 2.75 : OXZ + 2.75;
  return addPerson(x, z, OXX, OXZ, { guess: v, grp: 'ox', card: true }); });
const OX = ox(); OX.position.set(OXX + 0.1, 0.14, OXZ); OX.rotation.y = -Math.PI / 2; scene.add(OX);
// the ox's guess box and the cards flying into it
{ const b = new GB(); b.box(0.5, 0.5, 0.5, 0x3B6FB8, OXX + 2.95, 0.9, OXZ + 0.2); b.box(0.06, 0.02, 0.3, 0x14213A, OXX + 2.95, 1.16, OXZ + 0.2); b.box(0.2, 0.65, 0.2, 0x6A4A2E, OXX + 2.95, 0.33, OXZ + 0.2); scene.add(b.mesh()); }
const OXBOX = [OXX + 2.95, 1.2, OXZ + 0.2];
const CARDS = []; { const cr = rng(6212); for (let k = 0; k < 40; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.2, 0.28), new THREE.MeshLambertMaterial({ color: 0xFFFDF5 })); m.visible = false; scene.add(m);
  const p = OXP[k % OXP.length]; CARDS.push({ m, p, t0: T.n800 - 0.2 + k * (T.weight + 0.5 - T.n800) / 40, spin: cr() * 6, h: 1.0 + cr() * 0.8 }); } }
// a walker crossing the fair (moving from frame 0)
const walker = addPerson(-2, -3, -2, 3, { });
const walkerAt = t => [-1.0 + 0.15 * Math.sin(t * 0.6), -7.5 + t * 1.15];
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false })); youRing.position.set(YOU.x, 0.06, YOU.z); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 16, 1.3); youLight.position.set(YOU.x - 1.2, 3.4, YOU.z + 0.5); scene.add(youLight);
const fairLight = new THREE.PointLight(0xFFC27A, 0, 40, 1.2); fairLight.position.set(3, 6.5, 0); scene.add(fairLight);
const boardLight = new THREE.PointLight(0xFFE6B0, 0, 18, 1.2); boardLight.position.set(BX - 3, BY, 0); scene.add(boardLight);
// the rosette pinned on you at the rehook (it falls on "It isn't")
const ROS = canvasTex(160, 220); { const g = ROS.g; g.translate(80, 80);
  for (let i = 0; i < 18; i++) { g.rotate(Math.PI / 9); g.fillStyle = i % 2 ? '#2F6FD8' : '#4A8AF0'; g.beginPath(); g.ellipse(0, -52, 14, 26, 0, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fill(); g.font = '900 38px Figtree'; g.fillStyle = '#2F6FD8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('1st', 0, 2);
  g.fillStyle = '#2F6FD8'; g.fillRect(-34, 70, 26, 66); g.fillRect(8, 70, 26, 66); ROS.tx.needsUpdate = true; }
const rosette = new THREE.Sprite(new THREE.SpriteMaterial({ map: ROS.tx, transparent: true, depthWrite: false, toneMapped: false })); scene.add(rosette);

// ───────────────────────── camera path (spherical keys around a target; `dn`: degrees below the middle of the frame where the target sits)
const YT = [YOU.x, 1.4, YOU.z];
const BT = [BX, BY + 0.4, 0];
const CAM = [
  { t: 0, tg: [3.4, 1.7, -0.6], d: 24, az: -104, el: 21, dn: 9 },                                // frame 0: the whole fair, the stall, the board, the wheel turning
  { t: 1.45, tg: [3.4, 1.65, -0.4], d: 21.5, az: -103, el: 20, dn: 9, mv: 1 },
  { t: T.jar1 - 0.3, tg: [3.4, 1.6, -0.2], d: 20.5, az: -102.5, el: 19.5, dn: 9 },
  { t: T.jar1 + 0.75, tg: [YOU.x + 0.9, 1.5, YOU.z - 0.2], d: 8.4, az: -110, el: 17, dn: 6, mv: 3 },     // you, your card, the jar
  { t: T.turn + 0.05, tg: [YOU.x + 0.95, 1.5, YOU.z - 0.2], d: 7.8, az: -107, el: 17, dn: 6 },
  { t: T.turn + 1.45, tg: BT, d: 19.5, az: -94, el: 9, dn: 1.5, mv: 1 },                           // the turn: the board is a price chart
  { t: T.why, tg: BT, d: 18.6, az: -93, el: 9, dn: 1.5 },
  { t: T.why + 1.25, tg: [OXX + 0.1, 1.2, OXZ + 0.2], d: 13.2, az: -97, el: 16, dn: 7, mv: 1 },     // the ox pen, the ox side on
  { t: T.weight, tg: [OXX + 0.1, 1.2, OXZ + 0.2], d: 12.0, az: -94, el: 16, dn: 7 },
  { t: T.off + 0.7, tg: [OXX + 0.3, 0.8, OXZ + 0.2], d: 14.5, az: -99, el: 27, dn: 11.5, mv: 1 },     // up over the pen, the panel above it
  { t: T.b7 - 0.05, tg: [OXX + 0.3, 0.8, OXZ + 0.2], d: 13.8, az: -97, el: 28, dn: 11.5 },
  { t: T.b7 + 1.25, tg: [6.2, 3.4, 0.7], d: 16, az: -98, el: 9, dn: 2, mv: 1 },                    // the crowd and the board: the guesses fly into one price
  { t: T.one7 + 0.3, tg: [6.4, 3.6, 0.7], d: 15, az: -97, el: 9, dn: 2 },
  { t: T.b8 + 1.1, tg: [7.6, 6.3, 1.3], d: 14.5, az: -97, el: 6, dn: 0, mv: 1 },                   // the board: your guess against everyone's
  { t: T.rehook, tg: [7.7, 6.3, 1.3], d: 13.8, az: -97, el: 6, dn: 0 },
  { t: T.rehook + 1.1, tg: [YOU.x - 0.1, 1.2, YOU.z], d: 6.8, az: -100, el: 22, dn: 6.5, mv: 1 },    // rehook: the win pinned on you
  { t: T.b11 - 0.05, tg: [YOU.x - 0.1, 1.2, YOU.z], d: 6.4, az: -102, el: 22, dn: 6.5 },
  { t: T.b11 + 1.2, tg: [2.6, 0.4, -0.5], d: 27, az: -99, el: 42, dn: 12, mv: 1 },                   // high over the fair: the day traders
  { t: T.fees + 0.1, tg: [2.8, 0.4, -0.4], d: 25.5, az: -97, el: 41, dn: 12 },
  { t: T.b13 + 1.05, tg: [BX - 1.0, BY - 0.2, 0], d: 17.5, az: -95, el: 9, dn: 1.5, mv: 1 },          // the jar counted, on the board
  { t: T.every13 - 0.1, tg: [BX - 1.2, BY - 0.3, 0], d: 16.8, az: -96, el: 9, dn: 1.5 },
  { t: T.every13 + 0.55, tg: [YOU.x + 0.3, 1.3, YOU.z], d: 6.4, az: -103, el: 19, dn: 4.5, mv: 3 },   // ... and every trade is one
  { t: T.b14, tg: [YOU.x + 0.3, 1.3, YOU.z], d: 6.6, az: -103, el: 19, dn: 4.5 },
  { t: T.b14 + 1.3, tg: [YOU.x + 0.3, 1.1, YOU.z - 0.3], d: 7.0, az: -104, el: 21, dn: 10.5, mv: 1 },  // night: the card above, you and the jar under it
  { t: DUR + 0.4, tg: [YOU.x + 0.3, 1.1, YOU.z - 0.3], d: 7.6, az: -101, el: 22, dn: 10.5 },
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
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
.bub{box-sizing:border-box;text-align:center;font:800 38px/1 'JBM',monospace;letter-spacing:-1px;color:#1C2A4A;background:#fff;border:3px solid rgba(20,24,40,.18);padding:11px 16px 9px;border-radius:18px;box-shadow:0 8px 20px rgba(5,7,20,.28);}
.bub::after{content:'';position:absolute;left:50%;bottom:-13px;margin-left:-11px;border:11px solid transparent;border-bottom:0;border-top:14px solid #fff;}
.bub.off{color:#E2473C;}
.bub.you{border:4px solid #F7A600;color:#1C1300;box-shadow:0 0 0 4px rgba(247,166,0,.35),0 10px 24px rgba(5,7,20,.35);}
.bub.you .ok{font:900 30px/1 'Figtree',sans-serif;color:#2FA36A;margin-left:6px;vertical-align:4px;}
.bub.you small{display:block;margin:6px auto 0;width:max-content;font:800 16px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#1C1300;background:#F7A600;border-radius:8px;padding:5px 8px 4px;}
.pnl{width:920px;box-sizing:border-box;padding:28px 40px 24px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.pnl .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#FFD27A;}
.pnl .cnt{margin-top:16px;font:700 34px/1 'Figtree',sans-serif;color:#fff;} .pnl .cnt b{font:800 56px/1 'JBM',monospace;color:#FFC84A;margin-right:10px;vertical-align:-6px;}
.pnl svg{display:block;margin:18px auto 0;overflow:visible;}
.pnl .rw{display:grid;grid-template-columns:1fr 1fr;align-items:center;margin-top:14px;column-gap:18px;}
.pnl .rw .l{text-align:right;font:700 25px/1 'Inter',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.85);}
.pnl .rw .v{text-align:left;font:800 58px/1 'JBM',monospace;letter-spacing:-1px;color:#FFC84A;} .pnl .rw .v.w{color:#fff;}
.pnl .rw .v i{font-style:normal;font:900 46px/1 'Figtree',sans-serif;color:#3BE08E;margin-left:14px;}
.pnl .src{margin-top:16px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);}
.grd{width:900px;box-sizing:border-box;padding:28px 0 24px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.grd .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#FFD27A;}
.grd .d{width:470px;margin:20px auto 0;line-height:0;white-space:normal;}
.grd .d i{display:inline-block;width:35px;height:35px;border-radius:50%;margin:5px 5px;box-sizing:border-box;background:rgba(255,255,255,.1);border:2.5px solid rgba(255,255,255,.28);}
.grd .d i.on{background:#8A93A8;border-color:#8A93A8;}
.grd .d i.dim{background:rgba(255,255,255,.07);border-color:rgba(255,255,255,.16);}
.grd .d i.half{background:linear-gradient(90deg,#F7A600 50%,rgba(255,255,255,.08) 50%);border-color:#F7A600;box-shadow:0 0 16px rgba(247,166,0,.8);}
.grd .f{margin-top:18px;font:700 30px/1.2 'Figtree',sans-serif;color:#fff;} .grd .f i{font-style:normal;color:#FF8A80;}
.grd .big1{margin-top:10px;font:800 50px/1 'JBM',monospace;letter-spacing:-1px;color:#FFC84A;}
.grd .src{margin-top:12px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);}
.tkt{font:800 26px/1 'Inter',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#06281A;background:#3BE08E;border:2px solid #3BE08E;padding:12px 18px 11px;border-radius:12px;box-shadow:0 8px 24px rgba(5,7,20,.4);}
.tkt.trade{color:#1C1300;background:#F7A600;border-color:#F7A600;}
.vs{font:900 44px/1 'Figtree',sans-serif;color:#fff;text-shadow:0 0 18px rgba(5,7,20,.9),0 3px 0 rgba(5,7,20,.6);}
` }));
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
const YMIN = SH ? 700 : 540;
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
const chip = mk('chip', ''), chipA = mk('chip am', 'same bet · your trades');
const youTag = mk('tag am', 'you');
PEOPLE.forEach(p => { if (p.guess || p.you) { p.el = mk('bub' + (p.you ? ' you' : ''), ''); p.cur = ''; } });
// the ox panel: nearly 800 guesses, their average, the ox; the highs and lows meet in the middle
const OXDOTS = (() => { const r = rng(6213), out = []; for (let i = 0; i < 34; i++) { const z = (i + 0.5) / 34, q = z < 0.5 ? -Math.pow(1 - 2 * z, 0.8) : Math.pow(2 * z - 1, 0.8); out.push({ x: q * 330 * (q < 0 ? 1.15 : 0.95), y: (r() - 0.5) * 52 }); } return out; })();
const oxP = mk('pnl', `<div class="t">a fair in England · reported by Galton, 1907</div><div class="cnt"><b>0</b>guesses of the ox's weight</div>`
  + `<svg width="820" height="96" viewBox="-410 -48 820 96"><line x1="-380" x2="380" y1="0" y2="0" stroke="rgba(255,255,255,.25)" stroke-width="3"/>`
  + OXDOTS.map(() => `<circle r="9"/>`).join('') + `<line class="mid" x1="0" x2="0" y1="-44" y2="44" stroke="#3BE08E" stroke-width="6" stroke-linecap="round"/></svg>`
  + `<div class="rw ra"><span class="l">their average</span><b class="v">1,197 lb</b></div><div class="rw rb"><span class="l">the ox</span><b class="v w">1,197 lb<i>✓</i></b></div>`
  + `<div class="src">Galton, Nature 1907 · re-checked by Wallis, Statistical Science 2014</div>`);
const oxCnt = oxP.querySelector('.cnt b'), oxDots = [...oxP.querySelectorAll('circle')], oxMid = oxP.querySelector('.mid'), oxRA = oxP.querySelector('.ra'), oxRB = oxP.querySelector('.rb'), oxTick = oxP.querySelector('.rb i'), oxSvg = oxP.querySelector('svg'), oxSrc = oxP.querySelector('.src');
// the day traders: 100 dots, fewer than one of them lit
const grd = mk('grd', `<div class="t">day traders in Taiwan · 1992–2006</div><div class="d">` + '<i></i>'.repeat(100) + `</div><div class="f">beat the market reliably, <i>after fees</i></div><div class="big1">fewer than 1 in 100</div><div class="src">Barber, Lee, Liu &amp; Odean, Journal of Financial Markets 2014</div>`);
const gDots = [...grd.querySelectorAll('.d i')], gF = grd.querySelector('.f'), gFi = grd.querySelector('.f i'), gBig = grd.querySelector('.big1'), gSrc = grd.querySelector('.src');
const rehookChip = mk('chip am', 'feels like proof');
const winT = mk('tkt', '+ win ▴'), tradeT = mk('tkt trade', 'trade = jar guess');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = "Ox: Galton, Nature 1907; Wallis, Statistical Science 2014 (787 guesses). Day traders: Barber, Lee, Liu\n& Odean, J. Financial Markets 2014. The fair, the jar, the chart and the guesses shown are made up. Not advice.";
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };
const setHTML = (e, s) => { if (e.innerHTML !== s) e.innerHTML = s; };

// where the board's price tag is on screen (the guesses fly into it)
const TAG3 = () => { const zl = (636 - BWp / 2) / BWp * BWm, yl = (BHp / 2 - LASTY) / BHp * BHm; return [BX - 0.05, BY + yl, zl]; };
// when each bubble is up, and what it says: [opacity, html, class, popTime, screen override]
function bubble(p, t) {
  if (p.you) {
    const o = Math.max(win(t, T.sure, T.why - 0.1, 0.2, 0.3), win(t, T.guess8 - 0.2, T.rehook + 0.3, 0.2, 0.3), win(t, T.jar13 - 0.1, DUR + 1, 0.2, 0.2));
    const t0 = t < T.why ? T.sure : t < T.rehook + 0.4 ? T.guess8 - 0.2 : T.jar13 - 0.1;
    return [o, `${fmt(YOUG)}<span class="ok">${t < T.why ? '✓' : ''}</span><small>you</small>`, 'bub you', t0];
  }
  if (p.grp === 'ox') { const o = win(t, T.off - 0.15 + OXP.indexOf(p) * 0.05, T.b7 - 0.2, 0.15, 0.3); return [o, `${fmt(p.guess)}`, 'bub off', T.off - 0.15 + OXP.indexOf(p) * 0.05]; }
  const hook = win(t, p.tb, T.why - 0.1, 0.12, 0.3);
  const fly = win(t, T.b7 + 0.3, T.jar7 + 0.4 + JARP.indexOf(p) * 0.06 + 0.6, 0.2, 0.15);
  return [Math.max(hook, fly), `${fmt(p.guess)}`, 'bub', t < T.why ? p.tb : T.b7 + 0.3];
}

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.7, 0.01, 0.3), 1);
  // the guess bubbles over heads (hidden when they would sit under the captions); at "a price is that jar" the crowd's fly into the board's price
  const tag = proj(...TAG3());
  for (const p of PEOPLE) {
    if (!p.el) continue;
    const [o, html, cls, t0] = bubble(p, t); const pp = proj(p.x, p.you ? 2.04 : 2.4, p.z), dist = camera.position.distanceTo(_v.set(p.x, 2.2, p.z));
    let x = pp[0], y = pp[1], sc = Math.min(1.25, Math.max(0.6, 13 / dist)) * pop(t, t0, 0.3), vis = o * (pp[2] ? 1 : 0);
    if (!p.you && p.grp === 'jar' && t > T.jar7 - 0.2) { const k = eio(seg(t, T.jar7 + JARP.indexOf(p) * 0.06, T.jar7 + JARP.indexOf(p) * 0.06 + 0.7)); x = lerp(x, tag[0], k); y = lerp(y, tag[1], k); sc *= 1 - 0.6 * k * k; }
    vis *= y < 520 ? 0 : c01((y - 520) / 60);
    if (vis <= 0.002) { place(p.el, 0, 0, 0); continue; }
    if (p.cur !== html) { p.cur = html; p.el.innerHTML = html; }
    setCls(p.el, 'abs ' + cls);
    place(p.el, x, y, vis, sc, '-50%', '-100%');
  }
  { const p = proj(YOU.x, 2.0, YOU.z); putW(youTag, p, win(t, -1, T.sure - 0.05, 0.01, 0.15), 1); }
  put(chipA, W / 2, 472, win(t, T.bet, T.why - 0.1, 0.2, 0.2), pop(t, T.bet));
  // chips (one line that says where we are)
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.price, T.b8 - 0.15, "the price · everyone's guesses"], [T.guess8, T.rehook - 0.15, "your guess <b>vs</b> everyone's"]]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setHTML(chip, ct); put(chip, W / 2, 472, co, cp);
  // the ox panel
  { const o = win(t, T.n800 - 0.05, T.b7 - 0.1, 0.25, 0.25);
    setTxt(oxCnt, fmt(787 * eo(seg(t, T.n800, T.weight + 0.35))));
    const show = seg(t, T.off - 0.05, T.off + 0.35), merge = eio(seg(t, T.highs, T.cancel + 0.45));
    oxSvg.style.opacity = show.toFixed(2); oxSvg.style.display = t > T.off - 0.05 ? 'block' : 'none'; oxRA.style.display = t > T.avg - 0.05 ? 'grid' : 'none'; oxRB.style.display = t > T.pound - 0.1 ? 'grid' : 'none';
    OXDOTS.forEach((d, i) => { const c = oxDots[i], x = d.x * (1 - merge), y = d.y * (1 - 0.7 * merge); c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1));
      c.setAttribute('fill', merge > 0.95 ? '#3BE08E' : d.x < 0 ? '#5EA8FF' : '#FF6B5B'); c.setAttribute('opacity', (seg(t, T.off - 0.05 + i * 0.012, T.off + 0.2 + i * 0.012) * (1 - 0.6 * seg(t, T.cancel + 0.4, T.cancel + 0.7))).toFixed(2)); });
    oxMid.setAttribute('opacity', seg(t, T.avg - 0.1, T.avg + 0.2).toFixed(2));
    oxRA.style.opacity = seg(t, T.avg - 0.05, T.avg + 0.2).toFixed(2); oxRB.style.opacity = seg(t, T.pound - 0.1, T.pound + 0.15).toFixed(2); oxTick.style.opacity = seg(t, T.pound + 0.15, T.pound + 0.35).toFixed(2);
    oxSrc.style.opacity = seg(t, T.n800, T.n800 + 0.4).toFixed(2);
    put(oxP, W / 2, 640, o, pop(t, T.n800 - 0.05), '-50%', '0%'); }
  // rehook: + win, the chip
  { const p = proj(YOU.x - 0.2, 2.35, YOU.z + 0.5); putW(winT, p, win(t, T.win9, T.isnt + 0.25, 0.18, 0.3), pop(t, T.win9), 640); }
  put(rehookChip, W / 2, 412, win(t, T.proof - 0.25, T.b11 - 0.1, 0.18, 0.2), pop(t, T.proof - 0.25));
  // your guess against everyone's: a "vs" between your bubble and the crowd
  // the day traders
  { const o = win(t, T.b11 + 0.35, T.b13 - 0.1, 0.25, 0.25);
    gDots.forEach((e, i) => { const tf = T.b11 + 0.4 + i * 0.022, lit = t >= tf; let c = lit ? 'on' : ''; if (t >= T.one12 + 0.25) c = i === 44 ? (t >= T.hundred + 0.1 ? 'half' : 'on') : 'dim'; setCls(e, c); });
    gDots[44].style.transform = t >= T.hundred + 0.1 ? `scale(${(1 + 0.35 * Math.max(0, Math.sin((t - T.hundred) * 5)) * (1 - seg(t, T.fees + 0.6, T.fees + 1.2))).toFixed(3)})` : '';
    gBig.style.opacity = seg(t, T.one12 - 0.1, T.one12 + 0.25).toFixed(2); gF.style.opacity = seg(t, T.beat12 - 0.1, T.beat12 + 0.2).toFixed(2); gFi.style.opacity = seg(t, T.fees - 0.25, T.fees).toFixed(2); gSrc.style.opacity = seg(t, T.taiwan, T.taiwan + 0.4).toFixed(2);
    put(grd, W / 2, 900, o, pop(t, T.b11 + 0.35)); }
  // every trade is one (your phone lights up)
  { const p = proj(YOU.x - 0.2, 1.5, YOU.z - 0.9); putW(tradeT, p, win(t, T.every13 + 0.2, T.b14 - 0.05, 0.18, 0.25), pop(t, T.every13 + 0.2), 700); }
  // the end
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 760, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  // people: a little life; cards in hands at the jar, phones at the end
  for (const p of PEOPLE) {
    if (p === walker) continue;
    p.g.position.y = Math.abs(Math.sin(t * 2.2 + p.ph)) * 0.025;
    p.g.children[0].rotation.z = -0.04 * Math.sin(t * 1.6 + p.ph);
  }
  { const [wx, wz] = walkerAt(t); walker.g.position.set(wx, Math.abs(Math.sin(t * 8)) * 0.06, wz); walker.g.rotation.y = -Math.PI / 2; walker.g.visible = wz < 9; }
  YOU.card.visible = t < T.every13 + 0.1; YOU.phone.visible = YOU.scr.visible = t > T.every13 + 0.1; YOU.scr.material.color.setRGB(0.5 + 0.5 * night, 0.83, 1);
  YOU.g.rotation.y = Math.PI + 0.25 * Math.sin(t * 0.8) * (1 - win(t, T.rehook, T.b11, 0.3, 0.3)) - 0.5 * win(t, T.b8 + 0.3, T.rehook, 0.4, 0.4);
  YOU_MAT.emissiveIntensity = 0.12 + 0.5 * night; youLight.intensity = 22 * night; fairLight.intensity = 30 * night; boardLight.intensity = 10 * night;
  youRing.scale.setScalar(1.2 + 0.08 * Math.sin(t * 5)); jarLight.intensity = 16 * seg(t, T.good - 0.1, T.good + 0.5) * (0.85 + 0.15 * Math.sin(t * 6));
  FW.wheel.rotation.z = t * 0.16; for (const c of FW.cars) c.rotation.z = -t * 0.16;
  for (const b of FLOAT) { const r = (b.v * (t + 4) + b.ph) % 14, y = b.y0 + r; b.m.position.set(b.x + 0.4 * Math.sin(t * 0.8 + b.ph), y, b.z + 0.3 * Math.cos(t * 0.6 + b.ph)); b.m.scale.setScalar(Math.max(0.001, c01(r / 0.8))); b.m.visible = y < 13.5; }
  // the ox breathes and turns its head a little; the cards fly into the box
  OX.position.y = 0.14 + 0.012 * Math.sin(t * 2.4); OX.rotation.y = -Math.PI / 2 + 0.04 * Math.sin(t * 0.7);
  for (const c of CARDS) { const u = (t - c.t0) / 0.75; c.m.visible = u > 0 && u < 1; if (!c.m.visible) continue;
    const a = [c.p.x, 1.4, c.p.z], b = OXBOX; c.m.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u) + c.h * Math.sin(Math.PI * u), lerp(a[2], b[2], u)); c.m.rotation.set(c.spin + u * 4, u * 3, 0.4); }
  // the rosette: pinned on you at "win", falls on "It isn't"
  { const on = seg(t, T.win9 + 0.1, T.win9 + 0.35), fall = seg(t, T.isnt + 0.05, T.isnt + 0.85), vis = on * (1 - seg(t, T.isnt + 0.6, T.isnt + 0.95));
    rosette.visible = vis > 0.01; rosette.material.opacity = vis; rosette.position.set(YOU.x - 0.33, 1.25 - 1.1 * fall * fall, YOU.z + 0.12 + 0.2 * fall); rosette.material.rotation = 0.9 * fall; rosette.scale.set(0.34 * pop(t, T.win9 + 0.1, 0.35), 0.47 * pop(t, T.win9 + 0.1, 0.35), 1); }
  drawBoard(t);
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
  const boxes = [[STX - 0.6, STX + 0.6, -1.9, 1.9, 0, 3.5, 'stall'], [BX - 0.1, BX + 0.5, -3.0, 3.0, 0, BY + BHm / 2 + 0.7, 'board'], [OXX - 2.7, OXX + 2.7, OXZ - 2.1, OXZ + 2.1, 0, 1.9, 'ox pen']];
  for (const [x, z] of STALLS) boxes.push([x - 0.7, x + 0.7, z - 1.5, z + 1.5, 0, 2.8, 'stall']);
  for (const p of PEOPLE) if (p !== walker) boxes.push([p.x - 0.35, p.x + 0.35, p.z - 0.35, p.z + 0.35, 0, 1.9, p.you ? 'you' : 'fairgoer']);
  for (const [x, z] of POLES) boxes.push([x - 0.15, x + 0.15, z - 0.15, z + 0.15, 0, 5.5, 'pole']);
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
window.CUES = { T, DUR, open: OPEN, arm: 'N',
  pops: JARP.filter(p => p.tb > 0 && p.tb < 5).map(p => r3(p.tb)).sort((a, b) => a - b),
  cards: CROWD.map((v, i) => CARD_T[i]).filter(t => t > 0).map(r3),
  oxcards: CARDS.map(c => r3(c.t0 + 0.75)),
  oxpops: OXP.map((p, i) => r3(T.off - 0.15 + i * 0.05)),
  fly: JARP.map((p, i) => r3(T.jar7 + i * 0.06 + 0.7)),
  dots: [...Array(100).keys()].map(i => r3(T.b11 + 0.4 + i * 0.022)),
  sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '900 92px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '800 30px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree'].map(f => document.fonts.load(f)))).then(() => { drawSigns(); fitHook(); renderAt(0); window.__ready = true; });
