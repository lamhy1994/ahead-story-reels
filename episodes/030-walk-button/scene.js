// The Button That Did Nothing — episode 30 (turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video, a crossing on a city avenue. You arrive just as the walk light goes red, and you press the button the whole way through.
// The picture changes meaning, not place: at the turn the billboard over the crossing becomes a price chart, the button turns out to have a loose wire,
// the signal cabinet opens on a timer dial, and at the very end the light turns green by itself, just as you press again.
import * as THREE from 'three';
import { SKIN, MAT, rng, GB, person, tower, lamp, bushTree, hand, WIN_LIT } from './kit.js';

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
const R = rng(20261129);
const OPEN = Object.assign({ words: 'whatif', text: 'captions', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  arrive: 0.7, red: 1.5,                                                          // you reach the button just as the walk light goes red (beat 2)
  button1: wt(1, 'button') - 0.05, you1: wt(1, 'you'), pressing1: wt(1, 'pressing'), nothing1: wt(1, 'nothing?'),
  turn: S(2) - 0.05, press2: wt(2, 'press') - 0.05, same: wt(2, 'same') - 0.1, trade: wt(2, 'trade') - 0.15,     // the turn: a jump to trading
  why: S(3) - 0.05, ny: wt(4, 'New') - 0.1, three: wt(4, 'three') - 0.1, four: wt(4, 'four') - 0.1, nothing: wt(4, 'nothing') - 0.15,
  lights: wt(5, 'lights') - 0.1, ran: wt(5, 'ran') - 0.05, timer: wt(5, 'timer') - 0.1,
  so: S(6) - 0.05, price: wt(6, 'price') - 0.1, light6: wt(6, 'light') - 0.1,
  tap: wt(7, 'tap') - 0.05, refresh: wt(7, 'refresh') - 0.05, move: wt(7, 'move') - 0.05, stop: wt(7, 'stop') - 0.05,
  then: S(8) - 0.05, moves: wt(8, 'moves') - 0.1, feels: wt(8, 'feels') - 0.1, moved: wt(8, 'moved') - 0.1,
  rehook: S(9) - 0.05, green: wt(9, 'green') - 0.1, pressed: wt(9, 'pressed') - 0.1, proof: wt(9, 'proof') - 0.15,
  isnt: wt(10, "isn't") - 0.1, study: wt(10, 'study') - 0.1, investors: wt(10, 'investors') - 0.1, online: wt(10, 'online') - 0.1, traded: wt(10, 'traded') - 0.1,
  fell: S(11) - 0.05, behind: wt(11, 'behind') - 0.1, market: wt(11, 'market') - 0.1, three2: wt(11, 'three') - 0.1, year: wt(11, 'year') - 0.1,
  ten1: wt(12, 'Ten', 0) - 0.05, sooner: wt(12, 'sooner') - 0.1, ten2: wt(12, 'Ten', 1) - 0.05, trades: wt(12, 'trades') - 0.1, either: wt(12, 'either') - 0.1,
  maybe1: wt(13, 'Maybe', 0) - 0.1, steering: wt(13, 'steering') - 0.1, maybe2: wt(13, 'Maybe', 1) - 0.1, pressE: wt(13, 'pressing') - 0.05, btnE: wt(13, 'button') - 0.05,
  end: E(13),
};
T.beat2 = T.red; T.carGo = T.red + 0.55; T.flip = T.trade + 0.05;
T.amber = T.pressE - 1.15; T.carRed = T.amber + 0.75; T.walk2 = T.btnE + 0.12; T.use = T.end + 0.3;
window.T = T;
// the signal plan: one fixed cycle. The walk before the video ended at T.red, the next one starts at T.walk2; walks last 10 s.
const WALK_LEN = 10, PERIOD = T.walk2 - (T.red - WALK_LEN);
const phaseOf = t => (((t - T.walk2) % PERIOD) + PERIOD) % PERIOD;         // 0 = the walk starts (12 o'clock on the dial)
const pedState = t => t < T.red ? 'flash' : t < T.walk2 ? 'stop' : 'walk';
const carState = t => t < T.carGo ? 'red' : t < T.amber ? 'green' : t < T.carRed ? 'amber' : 'red';
// your presses (the button sinks, the wait lamp lights; the walk light never cares)
const PRESS = [0.78, T.button1 + 0.02, T.red + 0.06, T.you1 + 0.1, T.pressing1 + 0.12, T.nothing1 + 0.05, T.press2 + 0.05, T.same + 0.25, T.why + 0.25, T.ny + 0.25, T.three + 0.35, T.four,
  T.tap + 0.03, T.refresh + 0.03, T.move + 0.05, T.stop + 0.12, T.moves - 0.2, T.green - 0.18, T.pressed + 0.02, T.investors + 0.2, T.online, T.traded + 0.05, T.traded + 0.42];
const TEN = []; for (let k = 0; k < 10; k++) TEN.push(T.ten1 + 0.08 + k * (T.sooner + 0.05 - T.ten1 - 0.08) / 9);
PRESS.push(...TEN, T.steering + 0.05, T.pressE + 0.02); PRESS.sort((a, b) => a - b);
const OPEN_BOX = [[T.four - 0.05, T.so + 0.6], [T.isnt - 0.05, T.study + 0.55]];        // the button's front plate swings open: the wire is loose

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 110, 520);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.5, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 900; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  NIGHT: P(0x070B24, 0x141C4B, 0x30326A, 0x262A5E, 0xB4C2FF, 2.0, 0x5567C4, 0x3A3048, 1.6, 1, 1, -30, 40, 0xFFF4D6, 30),
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, -22, 50, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.5, 0, 0.1, -30, 24, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.6, 0xA98AC0, 0x8A5A44, 1.25, 0.12, 0.5, -34, 10, 0xFFB060, 50),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.7, 0x5A62B0, 0x3A2A40, 1.2, 0.65, 0.85, -34, 34, 0xFFF4D6, 30),
};
// one afternoon at the crossing: bright when you arrive, golden while you press, night by the time the light finally changes
const SKY = [[0, 'DAY'], [T.then, 'DAY'], [T.rehook + 1.2, 'GOLDEN'], [T.study, 'GOLDEN'], [T.three2, 'SUNSET'], [T.sooner, 'SUNSET'], [T.maybe1 + 0.4, 'DUSK'], [T.maybe2 + 0.9, 'NIGHT'], [DUR + 1, 'NIGHT']];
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
const GLOWTX = radial('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)');
const glowSprite = (col, s) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWTX, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); sp.scale.setScalar(s); scene.add(sp); return sp; };

// ───────────────────────── the street: an avenue along x (four lanes, z -6..6), the crossing at x -2.2..2.2, pavements, a plaza on your side, towers on the far side
const ROADW = 6.0, KERB = 6.15, PAVE = 12.5;
const ground = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xCFC6B4 })); ground.receiveShadow = true; scene.add(ground);
const world = new GB();
world.box(600, 0.04, ROADW * 2, 0x4D525E, 0, 0.02, 0);                                                        // asphalt
for (const s of [-1, 1]) { world.box(600, 0.22, 0.3, 0xBDB6A8, 0, 0.11, s * KERB); world.box(600, 0.16, PAVE - KERB - 0.15, 0xDCD5C6, 0, 0.08, s * (KERB + 0.15 + (PAVE - KERB - 0.15) / 2)); }
for (let x = -300; x <= 300; x += 3.0) for (const s of [-1, 1]) world.box(0.06, 0.02, PAVE - KERB - 0.4, 0xC9C1B0, x, 0.17, s * (KERB + 0.2 + (PAVE - KERB - 0.4) / 2));   // paving joints
for (const z of [-0.14, 0.14]) for (const [a, b] of [[-300, -4.2], [4.2, 300]]) world.box(b - a, 0.02, 0.12, 0xF2C230, (a + b) / 2, 0.045, z);           // the double yellow line
for (let x = -300; x < 300; x += 9) if (Math.abs(x + 1.5) > 6.2) for (const z of [-3.1, 3.1]) world.box(3.0, 0.02, 0.13, 0xF4F1EA, x + 1.5, 0.045, z);   // lane dashes
for (let z = -5.5; z <= 5.6; z += 1.1) world.box(4.2, 0.025, 0.55, 0xF4F1EA, 0, 0.05, z);                       // the crossing: continental stripes
world.box(0.45, 0.025, 5.7, 0xF4F1EA, -3.6, 0.05, 3.05); world.box(0.45, 0.025, 5.7, 0xF4F1EA, 3.6, 0.05, -3.05);   // stop lines
// your side: a small plaza behind the pavement (paving, trees, benches, a kiosk), then towers far back; the far side: towers on the pavement
world.box(120, 0.1, 22, 0xD8CFBC, 0, 0.05, PAVE + 11);
for (let x = -60; x <= 60; x += 4) world.box(0.06, 0.02, 22, 0xC9BFA6, x, 0.11, PAVE + 11);
for (const [x, z] of [[-7, 16.5], [9, 17], [-15, 21], [14.5, 22.5], [0, 27]]) { world.box(2.2, 0.45, 0.6, 0x8A5A34, x, 0.45, z); world.box(2.2, 0.5, 0.12, 0x8A5A34, x, 0.85, z + 0.3); }
world.box(2.6, 2.6, 2.6, 0x2F6FB8, -4.5, 1.3, 24.5); world.box(3.0, 0.3, 3.0, 0xC8423A, -4.5, 2.75, 24.5);        // a kiosk
scene.add(world.mesh());
const LAMP_GLOW = [];
for (let x = -64; x <= 64; x += 16) for (const s of [-1, 1]) { const m = lamp(6.4); m.position.set(x + (s > 0 ? 8 : 0), 0, s * (KERB + 0.55)); m.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; scene.add(m);
  LAMP_GLOW.push(glowSprite(0xFFD9A0, 4.6)); LAMP_GLOW[LAMP_GLOW.length - 1].position.set(x + (s > 0 ? 8 : 0), 6.25, s * (KERB + 0.55 - 1.25)); }
{ const tr = rng(5); for (const [x, z, h] of [[-11, 15.5, 5.5], [-20, 19, 6], [12, 15.8, 5.2], [21, 20, 6.4], [-27, 26, 6], [27, 27, 5.6], [6, 29, 6.2], [-9, 31, 5.8], [-36, 17, 6.5], [35, 18, 6.0]]) { const m = bushTree(h, tr); m.position.set(x, 0, z); scene.add(m); }
  for (const x of [-30, -18, 19, 31, 44, -44]) { const m = bushTree(5.4, tr); m.position.set(x, 0, -(KERB + 1.6)); scene.add(m); } }
const SOLIDS = [];                                                                // for camCheck: [x0, x1, z0, z1, y1, name]
{ const tr = rng(11), PAL = [[0xE8E1D2, 0x6F8FA8], [0xD9C9B0, 0x5E7F9A], [0xC9D3D9, 0x4E6E8A], [0xE3D0B8, 0x7A8F9F], [0xD6D9DD, 0x55708C], [0xEADFCF, 0x8AA0B2]];
  // the far side, along the pavement; the one across from you carries the billboard
  let x = -110; while (x < 110) { const w = 11 + tr() * 9, d = 14 + tr() * 6, h = 16 + tr() * 30, pal = PAL[Math.floor(tr() * PAL.length)];
    const cx = x + w / 2, hh = Math.abs(cx - 1) < 12 ? 24 : h; const ww = Math.abs(cx - 1) < 12 ? 22 : w; const ccx = Math.abs(cx - 1) < 12 ? 1 : cx;
    if (Math.abs(cx - 1) < 12 && x > -12) { x += 0.01; }
    const g = tower(ww, hh, d, { rand: tr, color: pal[0], glass: pal[1], floor: 3.4, litP: 0.55, lobby: true }); g.position.set(ccx, 0, -(PAVE + d / 2 + 0.1)); g.rotation.y = Math.PI; scene.add(g); SOLIDS.push([ccx - ww / 2, ccx + ww / 2, -(PAVE + d + 0.1), -(PAVE + 0.1), hh, 'tower']);
    x = Math.abs(cx - 1) < 12 ? Math.max(x + w, 12.5) : x + w + 0.6; }
  // far back on your side, beyond the plaza
  for (let k = 0; k < 9; k++) { const w = 14 + tr() * 10, d = 14, h = 20 + tr() * 30, pal = PAL[Math.floor(tr() * PAL.length)], cx = -80 + k * 20 + tr() * 4;
    const g = tower(w, h, d, { rand: tr, color: pal[0], glass: pal[1], floor: 3.4, litP: 0.55 }); g.position.set(cx, 0, PAVE + 22 + d / 2 + 2); scene.add(g); SOLIDS.push([cx - w / 2, cx + w / 2, PAVE + 24, PAVE + 24 + d, h, 'tower']); } }

// ───────────────────────── the billboard over the crossing (a canvas, redrawn every frame): a weather ad, then at the turn a price chart
const BB = { x: 1.0, y: 9.8, z: -(PAVE - 0.3), w: 9.6, h: 6.6 };
const bbCv = document.createElement('canvas'); bbCv.width = 1024; bbCv.height = 704; const bbG = bbCv.getContext('2d');
const bbTx = new THREE.CanvasTexture(bbCv); bbTx.colorSpace = THREE.SRGBColorSpace; bbTx.anisotropy = 4;
{ const b = new GB(); b.box(BB.w + 0.7, BB.h + 0.7, 0.4, 0x2A2E38, BB.x, BB.y, BB.z - 0.15); b.box(0.35, 2.2, 0.35, 0x5A5F66, BB.x - 3, BB.y - BB.h / 2 - 1.0, BB.z - 0.2); b.box(0.35, 2.2, 0.35, 0x5A5F66, BB.x + 3, BB.y - BB.h / 2 - 1.0, BB.z - 0.2); scene.add(b.mesh()); }
const bbM = new THREE.MeshBasicMaterial({ map: bbTx, toneMapped: false });
const bbScreen = new THREE.Mesh(new THREE.PlaneGeometry(BB.w, BB.h), bbM); bbScreen.position.set(BB.x, BB.y, BB.z + 0.07); scene.add(bbScreen);
const bbGlow = glowSprite(0x9FD0FF, 16); bbGlow.position.set(BB.x, BB.y, BB.z + 1.2);
// the price: a candle every 0.8 s from the flip, a few placed on purpose (just after a press: green; on "isn't": red), the rest a seeded random walk
const CTIMES = []; for (let t = T.flip - 11.7; t < DUR + 1; t += 0.8) CTIMES.push(t);
const FORCE = [[T.moves + 0.02, 1.7], [T.green + 0.05, 1.0], [T.pressed + 0.12, 0.9], [T.isnt + 0.12, -1.5]];
for (const [tf] of FORCE) { let bi = 0; CTIMES.forEach((c, i) => { if (Math.abs(c - tf) < Math.abs(CTIMES[bi] - tf)) bi = i; }); CTIMES[bi] = tf; }
CTIMES.sort((a, b) => a - b);
const CANDLES = []; { const pr = rng(31); let p = 100.4; for (const tc of CTIMES) { const f = FORCE.find(x => Math.abs(x[0] - tc) < 1e-6); let d = f ? f[1] : (pr() - 0.5) * 1.15 - (p - 100) * 0.12; const o = p, c = p + d; CANDLES.push({ t: tc, o, c, hi: Math.max(o, c) + 0.12 + pr() * 0.3, lo: Math.min(o, c) - 0.12 - pr() * 0.3 }); p = c; } }
const lastClose = t => { let c = 100.4; for (const k of CANDLES) { if (k.t > t) break; c = k.c; } return c; };
function drawBoard(t) {
  const g = bbG, Wc = 1024, Hc = 704, u = c01((t - (T.flip - 0.15)) / 0.4);
  // the ad (before the turn)
  if (u < 1) { const gr = g.createLinearGradient(0, 0, 0, Hc); gr.addColorStop(0, '#3FA0E8'); gr.addColorStop(1, '#BFE6FF'); g.fillStyle = gr; g.fillRect(0, 0, Wc, Hc);
    g.fillStyle = '#FFD84A'; g.beginPath(); g.arc(760, 250, 130, 0, Math.PI * 2); g.fill(); g.fillStyle = '#FFFFFF'; g.globalAlpha = 0.9; g.beginPath(); g.ellipse(560, 420, 210, 70, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(700, 400, 130, 80, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
    g.fillStyle = '#12304A'; g.font = '800 120px Figtree, Inter, sans-serif'; g.textBaseline = 'top'; g.fillText('SUNNY', 60, 70); g.font = '800 150px JBM, monospace'; g.fillText('24°', 60, 210); g.font = '700 44px Inter, sans-serif'; g.fillText('all week', 66, 390); }
  if (u <= 0) { bbTx.needsUpdate = true; return; }
  g.save(); g.beginPath(); g.rect(0, 0, Wc * eio(u), Hc); g.clip();
  g.fillStyle = '#101728'; g.fillRect(0, 0, Wc, Hc); g.strokeStyle = 'rgba(255,255,255,0.09)'; g.lineWidth = 3;
  for (let y = 150; y < Hc; y += 90) { g.beginPath(); g.moveTo(30, y); g.lineTo(Wc - 30, y); g.stroke(); }
  g.fillStyle = '#F7A600'; g.font = '800 64px Figtree, Inter, sans-serif'; g.textBaseline = 'top'; g.fillText('PRICE', 44, 30); g.fillStyle = 'rgba(255,255,255,0.55)'; g.font = '700 34px Inter, sans-serif'; g.fillText('LIVE', 270, 48);
  const PX = 66, X0 = 900, Y = p => 400 - (p - 100) * 74;
  const xOf = tau => X0 - (t - tau) * PX;
  // your presses: small amber marks along the bottom (they never line up with anything)
  for (const p of PRESS) if (p > T.flip && p <= t) { const x = xOf(p); if (x < 30) continue; g.fillStyle = '#F7A600'; g.globalAlpha = 0.95; g.beginPath(); g.moveTo(x, 640); g.lineTo(x - 13, 666); g.lineTo(x + 13, 666); g.closePath(); g.fill(); g.globalAlpha = 1; }
  // the stop you moved
  if (t > T.stop) { const lv = 100.4 - lerp(0.9, 1.9, eio(seg(t, T.stop, T.stop + 0.45))), y = Y(lv); g.strokeStyle = '#F7A600'; g.lineWidth = 5; g.setLineDash([22, 14]); g.beginPath(); g.moveTo(40, y); g.lineTo(X0 + 40, y); g.stroke(); g.setLineDash([]); g.fillStyle = '#F7A600'; g.font = '800 34px Inter, sans-serif'; g.fillText('STOP', X0 - 50, y + 8); }
  let last = null;
  for (const k of CANDLES) { if (k.t > t) break; const x = xOf(k.t), up = k.c >= k.o, sc = back(seg(t, k.t, k.t + 0.22)); if (x < 20) continue; last = k;
    g.fillStyle = up ? '#2FD27F' : '#FF5A4E'; const yo = Y(k.o), yc = lerp(yo, Y(k.c), sc); g.fillRect(x - 3, Y(k.hi), 6, Y(k.lo) - Y(k.hi)); g.fillRect(x - 19, Math.min(yo, yc), 38, Math.max(6, Math.abs(yc - yo))); }
  if (last) { const up = last.c >= last.o, x = xOf(last.t); g.fillStyle = up ? '#2FD27F' : '#FF5A4E'; g.font = '800 46px JBM, monospace'; g.fillText((up ? '▲ ' : '▼ ') + last.c.toFixed(2), Math.min(X0 - 120, x + 34), Y(last.c) - 26); }
  g.restore(); bbTx.needsUpdate = true;
}
// where a candle sits in the world (for the dots from your button)
const candleW = (t, k) => { const x = (900 - (t - k.t) * 66) / 1024, y = (400 - ((k.o + k.c) / 2 - 100) * 74) / 704; return [BB.x - BB.w / 2 + x * BB.w, BB.y + BB.h / 2 - y * BB.h, BB.z + 0.1]; };
const candleAt = tau => { let r = null; for (const k of CANDLES) { if (k.t > tau + 1e-6) break; r = k; } return r; };

// ───────────────────────── the signals: your pole (the button, a walk head facing the far side, the head for cars coming from -x),
// the far pole (the walk head you watch, facing you), a pole for cars coming from +x, and the cabinet with the timer
function iconTex(kind) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); g.fillStyle = '#05060A'; g.fillRect(0, 0, 128, 128);
  if (kind === 'hand') { g.fillStyle = '#FF7A2E'; g.beginPath(); g.roundRect(36, 58, 56, 50, 12); g.fill(); for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(37 + i * 14, 20 + (i === 0 || i === 3 ? 10 : 0), 11, 50, 5); g.fill(); } g.beginPath(); g.roundRect(84, 52, 26, 11, 5); g.fill(); }
  else { g.strokeStyle = g.fillStyle = '#F2F6FF'; g.lineCap = 'round'; g.lineWidth = 13; g.beginPath(); g.arc(66, 22, 12, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(64, 44); g.lineTo(58, 78); g.stroke(); g.beginPath(); g.moveTo(58, 78); g.lineTo(42, 110); g.stroke(); g.beginPath(); g.moveTo(58, 78); g.lineTo(76, 108); g.stroke(); g.beginPath(); g.moveTo(63, 50); g.lineTo(44, 70); g.stroke(); g.beginPath(); g.moveTo(63, 50); g.lineTo(82, 66); g.stroke(); }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
const HAND_TX = iconTex('hand'), WALK_TX = iconTex('walk');
const PEDS = [], CARHEADS = [];
function pedHead(x, y, z, ry) {
  const g = new THREE.Group(), b = new GB(); b.box(0.62, 1.42, 0.38, 0x23272F, 0, 0, 0); b.box(0.7, 0.08, 0.5, 0x23272F, 0, 0.74, 0.08); g.add(b.mesh());
  const hm = new THREE.MeshBasicMaterial({ map: HAND_TX, toneMapped: false }), wm = new THREE.MeshBasicMaterial({ map: WALK_TX, toneMapped: false });
  const hp = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.52), hm), wp = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.52), wm); hp.position.set(0, 0.33, 0.2); wp.position.set(0, -0.33, 0.2); g.add(hp, wp);
  g.position.set(x, y, z); g.rotation.y = ry; scene.add(g);
  const gh = glowSprite(0xFF8A3A, 2.0), gw = glowSprite(0xE8F0FF, 2.0); const P0 = new THREE.Vector3(0, 0.33, 0.5).applyEuler(g.rotation).add(g.position), P1 = new THREE.Vector3(0, -0.33, 0.5).applyEuler(g.rotation).add(g.position); gh.position.copy(P0); gw.position.copy(P1);
  const o = { g, hm, wm, gh, gw, pos: [x, y, z] }; PEDS.push(o); return o;
}
function carHead(x, y, z, ry) {
  const g = new THREE.Group(), b = new GB(); b.box(0.5, 1.4, 0.42, 0x23272F, 0, 0, 0); g.add(b.mesh());
  const ms = [0xFF3A2A, 0xFFB020, 0x2FE07F].map((c, i) => { const m = new THREE.MeshBasicMaterial({ color: c, toneMapped: false }); const d = new THREE.Mesh(new THREE.CircleGeometry(0.16, 14), m); d.position.set(0, 0.42 - i * 0.42, 0.22); g.add(d); return m; });
  g.position.set(x, y, z); g.rotation.y = ry; scene.add(g);
  const gl = [0, 1, 2].map(i => { const sp = glowSprite([0xFF3A2A, 0xFFB020, 0x2FE07F][i], 1.6); sp.position.copy(new THREE.Vector3(0, 0.42 - i * 0.42, 0.45).applyEuler(g.rotation).add(g.position)); return sp; });
  CARHEADS.push({ ms, gl }); }
const POLE = new GB();
const BTN = [2.9, 1.1, 6.62 + 0.2];                                              // the front of the button
for (const [x, z] of [[2.9, 6.62], [2.9, -6.62], [-2.9, -6.62], [-2.9, 6.62]]) { POLE.cyl(0.09, 0.12, 4.6, 8, 0x8A8F96, x, 2.3, z); POLE.cyl(0.18, 0.2, 0.2, 8, 0x6A6F76, x, 0.1, z); }
scene.add(POLE.mesh());
const pedFar = pedHead(2.9, 3.35, -6.62 + 0.25, 0);                              // the one you watch (faces you)
pedHead(2.9, 3.35, 6.62 - 0.25, Math.PI);                                        // on your pole, for the people over there
pedHead(-2.9, 3.35, -6.62 + 0.25, 0); pedHead(-2.9, 3.35, 6.62 - 0.25, Math.PI);
carHead(2.9, 4.2, 6.62 - 0.05, -Math.PI / 2);                                    // for the cars coming from -x (they stop at x = -3.6 and look at this one)
carHead(-2.9, 4.2, -6.62 + 0.05, Math.PI / 2);
// the button box on your pole: a yellow box, a sign, the button (it sinks), the wait lamp; the front plate swings open on a hinge at its top
const boxG = new THREE.Group(); boxG.position.set(2.9, 1.12, 6.62 + 0.11); scene.add(boxG);
{ const b = new GB(); b.box(0.34, 0.5, 0.12, 0xE2B42A, 0, 0, 0); boxG.add(b.mesh()); }
const plate = new THREE.Group(); plate.position.set(0, 0.25, 0.065); boxG.add(plate);
{ const b = new GB(); b.box(0.36, 0.52, 0.04, 0xF2C230, 0, -0.26, 0.02); b.box(0.26, 0.14, 0.02, 0xFBF6E8, 0, -0.09, 0.045); b.cyl(0.085, 0.085, 0.03, 14, 0xB8BEC8, 0, -0.33, 0.05, Math.PI / 2, 0, 0); plate.add(b.mesh()); }
const btnCap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 14).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x23262E })); btnCap.position.set(0, -0.33, 0.08); plate.add(btnCap);
const waitM = new THREE.MeshBasicMaterial({ color: 0x5A1810, toneMapped: false }); const waitL = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.05), waitM); waitL.position.set(0, -0.48, 0.047); plate.add(waitL);
const waitGlow = glowSprite(0xFF5030, 0.7);
// the loose wire: out of the back of the button, down out of the box, a bare copper end
const wireG = new THREE.Group(); boxG.add(wireG);
{ const b = new GB(); const pts = [[0, -0.08, 0.02], [0.03, -0.24, 0.05], [0.07, -0.42, 0.09], [0.06, -0.6, 0.13], [0.02, -0.74, 0.16]];
  for (let i = 0; i < pts.length - 1; i++) { const a = new THREE.Vector3(...pts[i]), c = new THREE.Vector3(...pts[i + 1]), d = c.clone().sub(a), L = d.length(); const m = new THREE.Matrix4().compose(a.clone().add(c).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)); b.add(new THREE.CylinderGeometry(0.018, 0.018, L, 6), 0xC8282C, m); }
  b.cyl(0.012, 0.004, 0.06, 5, 0xE08A3A, 0.0, -0.78, 0.165); b.cyl(0.012, 0.004, 0.06, 5, 0xE08A3A, 0.035, -0.78, 0.16, 0, 0, 0.5); wireG.add(b.mesh()); }
const WIRE_END = new THREE.Vector3(2.92, 1.12 - 0.78, 6.62 + 0.11 + 0.17);
// the signal cabinet on your side: the door (on its +x face) opens on the timer
const CAB = [6.4, 0, 8.5];
{ const b = new GB(); b.box(0.75, 1.45, 1.05, 0x8E949C, CAB[0], 0.78, CAB[2]); b.box(0.8, 0.08, 1.1, 0x6E747C, CAB[0], 1.53, CAB[2]); b.box(0.9, 0.06, 1.2, 0xA9AEB5, CAB[0], 0.06, CAB[2]); scene.add(b.mesh()); }
const doorG = new THREE.Group(); doorG.position.set(CAB[0] + 0.38, 0.78, CAB[2] - 0.5); scene.add(doorG);
{ const b = new GB(); b.box(0.04, 1.36, 0.98, 0x9AA0A8, 0, 0, 0.49); b.box(0.06, 0.2, 0.06, 0x3A3F46, 0.04, 0.05, 0.9); doorG.add(b.mesh()); }
const dialCv = document.createElement('canvas'); dialCv.width = dialCv.height = 256; const dialG = dialCv.getContext('2d'); const dialTx = new THREE.CanvasTexture(dialCv); dialTx.colorSpace = THREE.SRGBColorSpace;
const dialPl = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshBasicMaterial({ map: dialTx, toneMapped: false })); dialPl.position.set(CAB[0] + 0.385, 0.95, CAB[2]); dialPl.rotation.y = Math.PI / 2; scene.add(dialPl);
const WEDGE = WALK_LEN / PERIOD * Math.PI * 2;
function drawDial(t) {
  const g = dialG, a = phaseOf(t) / PERIOD * Math.PI * 2; g.fillStyle = '#10131F'; g.fillRect(0, 0, 256, 256);
  g.lineWidth = 30; g.strokeStyle = '#FF5A4E'; g.beginPath(); g.arc(128, 128, 92, -Math.PI / 2 + WEDGE, -Math.PI / 2 + Math.PI * 2); g.stroke(); g.strokeStyle = '#2FD27F'; g.beginPath(); g.arc(128, 128, 92, -Math.PI / 2, -Math.PI / 2 + WEDGE); g.stroke();
  const left = T.walk2 - t; g.fillStyle = '#FFFFFF'; g.font = '800 34px JBM, monospace'; g.textAlign = 'center'; g.fillText(left > 0 ? Math.ceil(left) + ' s' : 'WALK', 128, 182); g.textAlign = 'left';
  g.strokeStyle = '#FFFFFF'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(a) * 86, 128 - Math.cos(a) * 86); g.stroke(); g.fillStyle = '#F7A600'; g.beginPath(); g.arc(128, 128, 13, 0, Math.PI * 2); g.fill();
  dialTx.needsUpdate = true;
}

// ───────────────────────── cars: four lanes, one simple car-following model, they stop for the red at the stop line (precomputed once)
const CAR_COL = [0x3B6FB8, 0xC8423A, 0x2FA39A, 0xE8E2D0, 0x5E6B7A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x2A2E3A, 0x9CC7D8, 0xB8383B, 0xF2EFE8, 0xF2B134];
const HEADM = new THREE.MeshBasicMaterial({ color: 0xFFF4D0, toneMapped: false });
function mkCar(col) {
  const g = new THREE.Group(), b = new GB(), dk = 0x262B33, L = 4.3;
  b.box(L, 0.66, 1.8, col, 0, 0.66, 0); b.box(L * 0.22, 0.1, 1.7, col, L * 0.33, 1.02, 0);
  b.box(0.1, 0.22, 1.82, dk, L / 2 + 0.02, 0.5, 0); b.box(0.1, 0.22, 1.82, dk, -L / 2 - 0.02, 0.5, 0);
  for (const x of [L * 0.31, -L * 0.31]) for (const z of [0.86, -0.86]) b.cyl(0.36, 0.36, 0.26, 10, 0x1E2226, x, 0.36, z, Math.PI / 2, 0, 0);
  b.box(2.0, 0.12, 1.62, col, -0.3, 1.72, 0); for (const x of [0.62, -1.22]) for (const z of [0.76, -0.76]) b.box(0.14, 0.72, 0.12, col, x, 1.34, z); b.box(0.08, 0.5, 1.5, 0xBFE3F2, 0.66, 1.33, 0, 0, 0, -0.35);
  g.add(b.mesh());
  const hl = new GB(); hl.box(0.05, 0.16, 0.36, 0xffffff, L / 2 + 0.06, 0.82, 0.6); hl.box(0.05, 0.16, 0.36, 0xffffff, L / 2 + 0.06, 0.82, -0.6); g.add(new THREE.Mesh(hl.geo(), HEADM));
  const tl = new GB(); tl.box(0.06, 0.2, 0.42, 0xffffff, -L / 2 - 0.08, 0.84, 0.6); tl.box(0.06, 0.2, 0.42, 0xffffff, -L / 2 - 0.08, 0.84, -0.6);
  const tm = new THREE.MeshBasicMaterial({ color: 0x5A1010, toneMapped: false }); g.add(new THREE.Mesh(tl.geo(), tm));
  const d = person({ robe: [0x3B6FB8, 0xE8E2D0, 0x2FA39A, 0x5E6B7A, 0xD94F70, 0x4C9A62][Math.floor(R() * 6)], skin: SKIN[Math.floor(R() * SKIN.length)], short: [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E][Math.floor(R() * 4)] }); d.scale.setScalar(0.9); d.position.set(-0.25, 0.08, 0.38); g.add(d);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWTX, color: 0xFF3020, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); glow.position.set(-L / 2 - 0.6, 0.9, 0); glow.scale.set(3.0, 1.9, 1); g.add(glow);
  g.userData = { tm, glow }; g.visible = false; scene.add(g); return g;
}
const LANES = [{ z: 3.05 - 1.5, dir: 1 }, { z: 3.05 + 1.45, dir: 1 }, { z: -3.05 + 1.5, dir: -1 }, { z: -3.05 - 1.45, dir: -1 }];
const STOP_S = -3.85, CARL = 4.3, GAP0 = 1.9, SDT = 1 / 60, ST0 = -30, ST1 = DUR + 1, S_IN = -115, S_OUT = 115;
const NST = Math.ceil((ST1 - ST0) / SDT) + 2;
const CARS = [];
{ const cr = rng(41);
  for (const L of LANES) { L.cars = []; let ts = ST0 + cr() * 2; while (ts < ST1 - 3) { L.cars.push({ L, t0: ts, vmax: 9.0 + cr() * 2.2, col: CAR_COL[Math.floor(cr() * CAR_COL.length)], s: S_IN, v: 0, on: false, done: false, S: new Float32Array(NST).fill(NaN), A: new Float32Array(NST) }); ts += 2.6 + cr() * 2.8; } }
  for (let k = 0; k < NST; k++) { const t = ST0 + k * SDT, ls = carState(t);
    for (const L of LANES) { let lead = null;
      for (const c of L.cars) {
        if (c.done) { lead = null; continue; }
        if (!c.on) { if (t < c.t0) break; if (lead && lead.s - S_IN < CARL + GAP0 + 3) break; c.on = true; c.s = S_IN; c.v = c.vmax * 0.9; }
        let gap = lead ? lead.s - c.s - CARL - GAP0 : 1e9;
        const front = c.s + CARL / 2;
        if (ls !== 'green' && front < STOP_S - 0.02) { const dist = STOP_S - front - 0.2; if (!(ls === 'amber' && dist < c.v * c.v / (2 * 3.2))) gap = Math.min(gap, dist); }
        const vt = Math.min(c.vmax, Math.sqrt(2 * 3.6 * Math.max(0, gap))), v0 = c.v;
        c.v = vt > c.v ? Math.min(vt, c.v + 2.4 * SDT) : Math.max(vt, c.v - 9 * SDT); c.s += c.v * SDT;
        c.S[k] = c.s; c.A[k] = (c.v - v0) / SDT;
        if (c.s > S_OUT) { c.done = true; c.S[k] = NaN; }
        lead = c;
      } } }
  for (const L of LANES) for (const c of L.cars) { let any = false; const k0 = Math.floor((-0.6 - ST0) / SDT); for (let k = k0; k < NST; k += 6) if (!isNaN(c.S[k])) { any = true; break; } if (any) { c.g = mkCar(c.col); CARS.push(c); } } }
function carAt(c, t) { const f = Math.max(0, Math.min(NST - 1.001, (t - ST0) / SDT)), k = Math.floor(f), u = f - k, a = c.S[k], b = c.S[k + 1]; if (isNaN(a) || isNaN(b)) return null; return { s: a + (b - a) * u, a: c.A[k], v: (b - a) / SDT }; }

// ───────────────────────── people: a path of [t, x, z] points; they face where they walk, or `face` (radians, the model looks along +x) when they stand
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
const PEOPLE = [];
const faceTo = (dx, dz) => Math.atan2(-dz, dx);
function addP(path, face, o = {}) { const pr = rng(PEOPLE.length * 13 + 7); const m = o.mesh || person({ robe: TOPS[Math.floor(pr() * TOPS.length)], skin: SKIN[Math.floor(pr() * SKIN.length)], short: HAIR[Math.floor(pr() * HAIR.length)], s: 0.92 + pr() * 0.14 }); if (!o.mesh) scene.add(m); const p = { m, path, face, ph: pr() * 6.28, fade: o.fade ?? true }; PEOPLE.push(p); return p; }
function pathAt(p, t) {
  const P = p.path; let i = 0; while (i < P.length - 2 && t > P[i + 1][0]) i++;
  const a = P[i], b = P[i + 1] || a, u = b === a ? 0 : c01((t - a[0]) / (b[0] - a[0])), x = lerp(a[1], b[1], u), z = lerp(a[2], b[2], u);
  const dx = b[1] - a[1], dz = b[2] - a[2], moving = t > a[0] && t < b[0] && Math.hypot(dx, dz) > 0.05;
  const vis = p.fade ? Math.min(seg(t, P[0][0], P[0][0] + 0.4), 1 - seg(t, P[P.length - 1][0] - 0.4, P[P.length - 1][0])) : 1;
  return { x, z, moving, rot: moving ? faceTo(dx, dz) : p.face, vis };
}
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const youM = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }); youM.material = YOU_MAT; scene.add(youM);
const YOU_SPOT = [3.55, 7.55];
const you = addP([[-3.0, 8.6, 9.3], [T.arrive, YOU_SPOT[0], YOU_SPOT[1]], [T.walk2 + 0.35, YOU_SPOT[0], YOU_SPOT[1]], [T.walk2 + 1.0, 2.0, 6.3], [T.walk2 + 1.0 + 12.6 / 1.7, 1.6, -6.3]], faceTo(-0.62, -0.78), { mesh: youM, fade: false });
const arm = hand(0xF7A600, SKIN[3]); arm.material = YOU_MAT; scene.add(arm);
// at frame 0 the walk is ending: five people still on the crossing, hurrying to the kerb before the cars go
for (const [x, z0, dir, v, out] of [[-1.3, 3.0, 1, 2.1, -1], [0.6, 4.3, 1, 1.8, 1], [1.5, 1.0, 1, 2.6, 1], [-0.4, -3.3, -1, 2.0, -1], [1.0, -4.9, -1, 1.6, 1]]) {
  const tk = (KERB + 0.25 - Math.abs(z0)) / v, zk = dir * (KERB + 0.25), z2 = dir * (KERB + 2.6 + (x + 2) * 0.3);
  addP([[-2, x, z0 - dir * v * 2], [tk, x, zk], [tk + 1.3, x + out * 0.6, z2], [tk + 1.3 + 13 / 1.4, x + out * 13, z2 + dir * 0.4]], dir > 0 ? faceTo(0, 1) : faceTo(0, -1));
}
// people who gather to wait (your side, then the far side); everyone crosses on the walk at the end
const WAITN = [[-0.6, 7.2, 5.6], [0.6, 7.5, 8.2], [-1.6, 7.7, 11.0], [1.4, 7.1, 14.5], [-0.2, 8.0, 19.0], [-2.3, 7.3, 25.5], [0.9, 8.1, 31.0]];
const WAITF = [[1.9, -7.3, 0.6], [0.8, -7.8, 3.3], [-0.5, -7.2, 6.0], [-1.6, -8.0, 10.5], [2.5, -8.5, 16.0], [-0.2, -8.9, 23.0], [1.2, -9.4, 30.0], [-1.2, -9.6, 36.0]];
WAITN.forEach(([x, z, ta], k) => { const from = -1, x0 = x + from * 15, tg = T.walk2 + 0.25 + k * 0.12, zz = -(KERB + 2.4 + k * 0.3);
  addP([[ta - 6, x0, z + 2.2], [ta - 1.2, x - 1.6, z + 2.0], [ta, x, z], [tg, x, z], [tg + 0.8, x - 0.2, KERB - 0.2], [tg + 0.8 + 13.5 / 1.6, x - 0.4, zz], [tg + 0.8 + 13.5 / 1.6 + 8, x - 0.4 + from * 10, zz]], faceTo(-0.15, -1)); });
WAITF.forEach(([x, z, ta], k) => { const from = k % 2 ? -1 : 1, x0 = x + from * 15, tg = T.walk2 + 0.2 + k * 0.1, zz = KERB + 2.4 + k * 0.3;
  addP([[ta - 6, x0, z - 1.4], [ta, x, z], [tg, x, z], [tg + 0.8, x + 0.2, -KERB + 0.2], [tg + 0.8 + 13.5 / 1.6, x + 0.4, zz], [tg + 0.8 + 13.5 / 1.6 + 8, x + 0.4 + from * 10, zz]], faceTo(0.15, 1)); });
// passers-by on both pavements
{ const wr = rng(23); for (let k = 0; k < 14; k++) { const side = k % 2 ? 1 : -1, z = side * (KERB + 4.2 + wr() * 1.8), v = (wr() < 0.5 ? -1 : 1) * (1.25 + wr() * 0.4), x0 = -26 + wr() * 52;
  addP([[-4, x0 - v * 4, z], [DUR + 2, x0 + v * (DUR + 2), z]], 0, { fade: false }); } }
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.78, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false })); youRing.renderOrder = 2; scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 14, 1.3); scene.add(youLight);
// your arm: from the left shoulder to the button; raised round every press, a short jab on it
const raiseAt = t => PRESS.reduce((a, p) => Math.max(a, win(t, p - 0.32, p + 0.38, 0.2, 0.28)), 0);
const jab = u => u < -0.1 || u > 0.17 ? 0 : u < 0 ? (u + 0.1) / 0.1 : 1 - u / 0.17;
const jabAt = t => PRESS.reduce((a, p) => Math.max(a, jab(t - p)), 0);
const openAt = t => OPEN_BOX.reduce((a, [a0, b0]) => Math.max(a, win(t, a0, b0, 0.35, 0.4)), 0);
const _q1 = new THREE.Quaternion(), _y = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3(), _sh = new THREE.Vector3();

// ───────────────────────── camera path (spherical keys around a target; `dn` = degrees below the middle of the frame where the target sits)
const BTNV = [BTN[0], BTN[1], BTN[2]];
const CAM = [
  { t: 0, tg: [2.9, 0.6, 2.6], d: 33, az: -12, el: 28, dn: 3 },                                  // frame 0: the whole crossing in sun, the last walkers, you hurrying in from the right
  { t: T.red + 0.2, tg: [2.9, 0.6, 3.0], d: 29.5, az: -14, el: 26, dn: 3 },
  { t: T.pressing1 + 0.3, tg: [3.1, 1.3, 5.6], d: 13.5, az: -26, el: 13, dn: 4, mv: 1 },         // closer: you at the button, the red hand across the road
  { t: T.press2 + 0.25, tg: BTNV, d: 5.0, az: -38, el: 11, dn: 2, mv: 3 },                       // "you press the same button": the button
  { t: T.same, tg: BTNV, d: 4.8, az: -40, el: 11, dn: 2 },
  { t: T.trade + 0.5, tg: [1.2, 8.6, -11.0], d: 29, az: -6, el: 3, dn: 0, mv: 1 },               // "... when you trade": up to the billboard as it turns into a price chart (slow: no whip)
  { t: T.ny, tg: BTNV, d: 4.3, az: -34, el: 10, dn: 1, mv: 1 },                                 // "here's why": down to the button
  { t: T.nothing - 0.15, tg: BTNV, d: 3.9, az: -30, el: 9, dn: 1 },
  { t: T.nothing + 0.55, tg: [2.9, 0.78, 6.8], d: 3.6, az: -36, el: 15, dn: 2, mv: 3 },          // "did nothing": the plate swings open, the wire hangs loose
  { t: T.lights - 0.05, tg: [2.9, 0.8, 6.8], d: 3.5, az: -38, el: 15, dn: 2 },
  { t: T.ran + 0.35, tg: [CAB[0] + 0.2, 1.0, CAB[2]], d: 5.6, az: 76, el: 12, dn: 3, mv: 1 },    // "the lights ran on a timer": the cabinet opens on the dial
  { t: T.timer + 0.25, tg: [CAB[0] + 0.2, 1.0, CAB[2]], d: 5.3, az: 73, el: 12, dn: 3 },
  { t: T.price + 0.55, tg: [1.8, 6.6, -9.4], d: 33, az: -5, el: 4, dn: 0, mv: 1 },                // "the price is the light": the red hand and the chart, one above the other
  { t: T.tap - 0.25, tg: [1.8, 6.7, -9.4], d: 32, az: -6, el: 4, dn: 0 },
  { t: T.tap + 0.35, tg: [2.3, 4.0, -4.0], d: 30, az: 4, el: -1, dn: 0, mv: 3 },               // you in front, pressing; the chart over the road
  { t: T.then, tg: [2.3, 4.1, -4.0], d: 29, az: 3, el: -1, dn: 0 },
  { t: T.feels, tg: [2.1, 4.6, -4.6], d: 30.5, az: 3, el: -1, dn: 0, mv: 1 },                   // "it feels like you moved it": dots from your button to the green candle
  { t: T.rehook - 0.05, tg: [2.1, 4.6, -4.6], d: 30, az: 3, el: -1, dn: 0 },
  { t: T.rehook + 0.55, tg: [1.0, 9.6, -11.5], d: 31, az: -2, el: -2, dn: 0, mv: 3 },            // rehook: in on the chart as it goes green, the dots coming up from your button
  { t: T.pressed + 0.4, tg: [1.0, 9.6, -11.5], d: 30, az: -1.5, el: -2, dn: 0 },
  { t: T.proof + 0.35, tg: [1.0, 9.5, -11.5], d: 29.5, az: -1, el: -2, dn: 0 },
  { t: T.isnt + 0.35, tg: [2.9, 0.8, 6.8], d: 3.6, az: -36, el: 15, dn: 2, mv: 3 },              // "it isn't": the loose wire again
  { t: T.study + 0.4, tg: [2.9, 0.8, 6.8], d: 3.4, az: -40, el: 15, dn: 2 },
  { t: T.investors + 0.7, tg: [1.0, 0.5, 0.5], d: 44, az: -24, el: 46, dn: -6, mv: 1 },          // a study of investors: up over the crossing, the waiting crowd on both sides
  { t: T.fell, tg: [1.0, 0.5, 0.5], d: 42, az: -28, el: 47, dn: -6 },
  { t: T.year, tg: [1.0, 0.5, 0.2], d: 40, az: -22, el: 45, dn: -6 },
  { t: T.ten1 + 0.45, tg: [3.1, 1.1, 7.0], d: 6.8, az: -55, el: 24, dn: 8, mv: 1 },             // ten presses: you, the button; the dial on screen
  { t: T.either + 0.3, tg: [3.1, 1.1, 7.0], d: 6.3, az: -60, el: 24, dn: 8 },
  { t: T.maybe1 + 1.2, tg: [2.4, 1.2, 4.2], d: 21, az: -22, el: 22, dn: 9, mv: 1 },              // dusk: you, still pressing; the light changes by itself
  { t: DUR + 0.4, tg: [2.2, 1.0, 3.0], d: 26, az: -18, el: 25, dn: 9 },
];
const val = (v, t) => typeof v === 'function' ? v(t) : v;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u);
  const ta = val(a.tg, t), tb = val(b.tg, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  let aza = val(a.az, t), azb = val(b.az, t); while (azb - aza > 180) azb -= 360; while (azb - aza < -180) azb += 360;
  const d = lerp(val(a.d, t), val(b.d, t), u), az = lerp(aza, azb, u) * Math.PI / 180, el = lerp(val(a.el, t), val(b.el, t), u) * Math.PI / 180;
  const dn = lerp(a.dn ?? 4, b.dn ?? 4, u) * Math.PI / 180, up = Math.sin(el) - Math.cos(el) * Math.tan(el - dn);
  const wob = [Math.sin(t * 0.9) * 0.006 * d, Math.sin(t * 1.3 + 1) * 0.004 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 0.9), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.near = Math.max(0.2, Math.min(4, d * 0.04)); camera.updateProjectionMatrix();
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, chips, labels, boards, the last card)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
const YMIN = SH ? 700 : 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => { const hw = (e.offsetWidth || 200) * sc / 2 + 36; place(e, Math.min(W - 130 - hw, Math.max(hw, p[0])), Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc); };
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
const chip = mk('chip', ''), chipA = mk('chip am', 'the same button · when you trade');
const youTag = mk('tag am', 'you'), missTag = mk('tag grey', 'red · just missed it'), wireTag = mk('tag grey', 'not connected'), timerTag = mk('tag am', 'the timer');
const priceTag = mk('tag gr', 'the price'), lightTag = mk('tag grey', 'the light'), pressTag = mk('tag am', ''), didTag = mk('tag am', 'you did that?');
const rehookChip = mk('chip am', 'green · right after you pressed');
const b34 = mk('board', '<div class="t">New York · walk buttons, 2004</div><div class="row"><b>3</b>in<b>4</b></div><div class="btns"><i></i><i></i><i></i><i></i></div><div class="src">did nothing · 2,500+ of 3,250 (city figures)</div>');
const b34i = [...b34.querySelectorAll('.btns i')];
const dialEl = mk('dial', '<div class="c"><div class="h"></div><div class="hub"></div><div class="l"></div></div><div class="k">on a timer</div>');
const dialH = dialEl.querySelector('.h'), dialL = dialEl.querySelector('.l'), dialK = dialEl.querySelector('.k');
const studyEl = mk('strip study', '<div class="t">a study of <b>1,607</b> investors · 1990s</div><div class="ph"><span class="p0">phone</span><span class="ar">→</span><span class="p1">online</span><span class="mo">traded <b>more</b></span></div>' +
  '<svg class="ln" width="760" height="230" viewBox="0 0 760 230"><line x1="40" y1="200" x2="600" y2="40" class="mk"/><line x1="40" y1="200" x2="600" y2="110" class="th"/><line x1="640" y1="44" x2="640" y2="106" class="gp"/><text x="560" y="34" class="lm" text-anchor="end">the market</text><text x="590" y="150" class="lt" text-anchor="end">them, online</text></svg>' +
  '<div class="f"><b>3%+</b> a year behind the market</div><div class="src">Barber and Odean, Review of Financial Studies, 2002</div>');
const stEls = { ph: studyEl.querySelector('.ph'), mo: studyEl.querySelector('.mo'), p1: studyEl.querySelector('.p1'), ln: studyEl.querySelector('.ln'), mk: studyEl.querySelector('.mk'), th: studyEl.querySelector('.th'), gp: studyEl.querySelector('.gp'), lm: studyEl.querySelector('.lm'), lt: studyEl.querySelector('.lt'), f: studyEl.querySelector('.f'), src: studyEl.querySelector('.src') };
const tenEl = mk('strip two', '<div class="rw"><span>10 presses · the light</span><div class="d">' + '<i></i>'.repeat(10) + '</div></div><div class="rw"><span>10 trades · the price</span><div class="d">' + '<i></i>'.repeat(10) + '</div></div><div class="f">green still comes <b>on the timer</b></div>');
const tRows = [...tenEl.querySelectorAll('.d')].map(d => [...d.children]), tF = tenEl.querySelector('.f');
const DOTS = []; for (let k = 0; k < 14; k++) DOTS.push(mk('fdot', ''));
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'New York: 2,500+ of 3,250 walk buttons did nothing (city figures, New York Times, 27 Feb 2004).\nStudy: Barber and Odean, 2002. The street, the timer and the chart are drawn. Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.7, 0.01, 0.3), 1);
  const y = pathAt(you, t);
  putW(youTag, proj(y.x, 2.25, y.z), Math.max(win(t, -1, T.press2 - 0.2, 0.01, 0.2), win(t, T.tap + 0.25, T.then + 0.4, 0.2, 0.2), win(t, T.maybe1 + 0.9, DUR + 1, 0.3, 0.1)), 1);
  putW(missTag, proj(pedFar.pos[0], pedFar.pos[1] + 1.25, pedFar.pos[2]), win(t, T.red + 0.15, T.press2 - 0.35, 0.18, 0.2), pop(t, T.red + 0.15));
  putW(wireTag, proj(WIRE_END.x + 0.05, WIRE_END.y - 0.12, WIRE_END.z), Math.max(win(t, T.nothing, T.lights + 0.1, 0.18, 0.2), win(t, T.isnt + 0.4, T.study + 0.5, 0.18, 0.2)), pop(t, T.nothing) * (t > T.isnt ? pop(t, T.isnt + 0.4) : 1));
  putW(timerTag, proj(CAB[0] + 0.4, 1.95, CAB[2]), win(t, T.ran + 0.1, T.so - 0.05, 0.2, 0.2), pop(t, T.ran + 0.1));
  putW(priceTag, proj(BB.x, BB.y + BB.h / 2 + 1.0, BB.z), win(t, T.price, T.tap - 0.25, 0.18, 0.2), pop(t, T.price));
  putW(lightTag, proj(pedFar.pos[0], pedFar.pos[1] - 1.25, pedFar.pos[2]), win(t, T.light6, T.tap - 0.25, 0.18, 0.2), pop(t, T.light6));
  { let s = '', t0 = 0; for (const [a, txt] of [[T.tap, 'tap'], [T.refresh, 'refresh'], [T.move, 'move stop']]) if (t >= a) { s = txt; t0 = a; } setTxt(pressTag, s); putW(pressTag, proj(BTN[0] - 0.2, BTN[1] + 0.85, BTN[2]), s ? win(t, T.tap, T.then - 0.1, 0.1, 0.2) : 0, pop(t, t0, 0.22)); }
  put(chipA, W / 2, 472, win(t, T.same + 0.1, T.why - 0.1, 0.2, 0.2), pop(t, T.same + 0.1));
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.ran + 0.2, T.so - 0.1, 'the lights · on a timer'], [T.price, T.tap - 0.25, 'the price · is the light'], [T.isnt, T.study - 0.15, 'it isn’t · the wire is loose'], [T.ten2 - 0.1, T.maybe1 - 0.2, 'same timer · same price']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  // "three crossing buttons in four did nothing"
  { const o = win(t, T.three - 0.1, T.nothing + 0.25, 0.25, 0.25); b34i.forEach((e, i) => setCls(e, t < T.three + 0.1 + i * 0.22 ? '' : i < 3 ? 'x' : 'on')); put(b34, W / 2, 1320, o, pop(t, T.three - 0.1)); }
  // the timer dial (the hand never jumps when you press)
  { const a = phaseOf(t) / PERIOD * 360, left = T.walk2 - t; dialH.style.transform = `rotate(${a.toFixed(1)}deg)`; setTxt(dialL, left > 0 ? `${Math.ceil(left)} s` : 'WALK');
    const o = Math.max(win(t, T.isnt + 0.1, T.study + 0.4, 0.2, 0.25), win(t, T.ten1, T.maybe1 - 0.2, 0.25, 0.25), win(t, T.pressE - 1.1, DUR + 1, 0.3, 0.1));
    let x = W / 2, yy = 1200, sc = 1; if (t > T.isnt - 0.5 && t < T.study + 1) { x = 290; yy = 1120; sc = 0.78; } else if (t > T.ten1 - 0.5 && t < T.maybe1) { x = 250; yy = 1270; sc = 0.6; } else if (t > T.maybe1) { x = 300; yy = 1360; sc = 0.62; }
    setTxt(dialK, t > T.walk2 ? 'walk · on the timer' : 'on a timer'); put(dialEl, x, yy, o, sc * pop(t, T.ran + 0.15)); }
  putW(didTag, (() => { const k = candleAt(T.moves + 0.1); return k ? proj(...candleW(t, k)).map((v, i) => i === 1 ? v - 115 : v) : [0, 0, false]; })(), win(t, T.feels, T.rehook - 0.1, 0.2, 0.2), pop(t, T.feels));
  put(rehookChip, W / 2, 412, win(t, T.green, T.proof + 0.5, 0.18, 0.2), pop(t, T.green));
  // dots: from your button to the candle that went green
  { const o = Math.max(win(t, T.feels - 0.05, T.rehook - 0.05, 0.25, 0.25), win(t, T.green + 0.1, T.pressed + 0.9, 0.2, 0.2)); const k = candleAt(t < T.rehook ? T.moves + 0.1 : t < T.pressed ? T.green + 0.1 : T.pressed + 0.2);
    const a = proj(...BTNV), b = k ? proj(...candleW(t, k)) : a; DOTS.forEach((e, i) => { const u = ((i / DOTS.length) + t * 0.6) % 1; place(e, lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(Math.PI * u) * 120, o * (a[2] && b[2] ? 1 : 0) * Math.sin(Math.PI * u) ** 0.5, 1); }); }
  // the study: phone to online, traded more, the gap to the market
  { const o = win(t, T.study - 0.05, T.ten1 - 0.25, 0.25, 0.25); stEls.p1.style.opacity = seg(t, T.online, T.online + 0.3).toFixed(2); stEls.mo.style.opacity = seg(t, T.traded, T.traded + 0.3).toFixed(2);
    const L1 = eio(seg(t, T.behind - 0.1, T.behind + 1.0)); for (const [e, x2, y2] of [[stEls.mk, 600, 40], [stEls.th, 600, 110]]) { e.setAttribute('x2', (40 + (x2 - 40) * L1).toFixed(1)); e.setAttribute('y2', (200 + (y2 - 200) * L1).toFixed(1)); }
    stEls.ln.style.opacity = seg(t, T.behind - 0.1, T.behind + 0.2).toFixed(2); stEls.lm.style.opacity = stEls.lt.style.opacity = seg(t, T.market, T.market + 0.3).toFixed(2); stEls.gp.style.opacity = seg(t, T.three2, T.three2 + 0.3).toFixed(2);
    stEls.f.style.opacity = seg(t, T.three2, T.three2 + 0.3).toFixed(2); stEls.src.style.opacity = seg(t, T.year, T.year + 0.3).toFixed(2); put(studyEl, W / 2, 1180, o, pop(t, T.study - 0.05)); }
  // ten presses, ten trades
  { const o = win(t, T.ten1 - 0.1, T.maybe1 - 0.2, 0.22, 0.25), n1 = TEN.filter(p => p <= t).length, n2 = Math.min(10, Math.floor(c01((t - T.ten2) / (T.either - T.ten2)) * 10.001));
    tRows[0].forEach((e, i) => setCls(e, i < n1 ? 'a' : '')); tRows[1].forEach((e, i) => setCls(e, i < n2 ? 'r' : '')); tF.style.opacity = seg(t, T.sooner, T.sooner + 0.3).toFixed(2);
    tF.innerHTML = t < T.either ? 'green still comes <b>on the timer</b>' : 'the price still moves <b>on its own</b>'; put(tenEl, W / 2, 900, o, pop(t, T.ten1 - 0.1)); }
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 930, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01; WIN_LIT.emissiveIntensity = Math.max(0, night * 1.05);
  HEADM.color.setRGB(lerp(0.85, 1, night), lerp(0.82, 0.97, night), lerp(0.7, 0.85, night));
  for (const sp of LAMP_GLOW) sp.material.opacity = 0.9 * night;
  // the lights
  const ps = pedState(t), handOn = ps === 'stop' || (ps === 'flash' && Math.floor((t + 10) * 2) % 2 === 0), walkOn = ps === 'walk';
  for (const p of PEDS) { p.hm.color.setScalar(handOn ? 1 : 0.13); p.wm.color.setScalar(walkOn ? 1 : 0.13); p.gh.material.opacity = handOn ? 0.35 + 0.5 * night : 0; p.gw.material.opacity = walkOn ? 0.45 + 0.5 * night : 0; }
  const cs = carState(t), on = cs === 'red' ? 0 : cs === 'amber' ? 1 : 2;
  for (const h of CARHEADS) h.ms.forEach((m, i) => { m.color.setScalar(i === on ? 1 : 0.16); h.gl[i].material.opacity = i === on ? 0.35 + 0.5 * night : 0; });
  // cars
  for (const c of CARS) { const st = carAt(c, t), g = c.g; if (!st || Math.abs(st.s) > 112) { g.visible = false; continue; } g.visible = true; const d = c.L.dir; g.position.set(d * st.s, 0, c.L.z); g.rotation.y = d > 0 ? 0 : Math.PI;
    const br = Math.max(c01(-st.a / 2.4), st.v < 0.4 ? 0.8 : 0), k = Math.max(br, 0.18 + 0.42 * night); g.userData.tm.color.setRGB(lerp(0.35, 1.0, k), lerp(0.05, 0.1, k), lerp(0.05, 0.08, k)); g.userData.glow.material.opacity = c01(br * (0.5 + 0.6 * night) + night * 0.25); }
  // people
  for (const p of PEOPLE) { const q = pathAt(p, t); p.m.visible = q.vis > 0.01; if (!p.m.visible) continue; p.m.position.set(q.x, q.moving ? Math.abs(Math.sin(t * 8 + p.ph)) * 0.06 : 0, q.z); p.m.rotation.y = q.rot; p.m.rotation.z = q.moving ? Math.sin(t * 8 + p.ph) * 0.035 : 0; if (p.m !== youM) p.m.scale.setScalar((0.92 + 0.0 * p.ph) * q.vis + 0.0001); }
  { const q = pathAt(you, t); youRing.position.set(q.x, 0.2, q.z); youRing.scale.setScalar(1 + 0.06 * Math.sin(t * 5)); YOU_MAT.emissiveIntensity = 0.12 + 0.45 * night; youLight.position.set(q.x + 0.3, 3.4, q.z + 0.6); youLight.intensity = 22 * night;
    // the arm: from the left shoulder, toward the button when pressing
    const r = raiseAt(t), j = jabAt(t); _sh.set(0.02, 1.2, -0.25).applyAxisAngle(_y, q.rot).add(new THREE.Vector3(q.x, 0, q.z));
    const tgt = new THREE.Vector3(BTN[0], BTN[1] - 0.22 + 0.25 * (1 - r), BTN[2] + 0.02 + 0.18 * (1 - j)), rest = _sh.clone().add(new THREE.Vector3(0.05, -1, 0.02));
    _d.copy(rest).lerp(tgt, r).sub(_sh); const L = _d.length(); _d.normalize(); _q1.setFromUnitVectors(_y, _d); arm.position.copy(_sh); arm.quaternion.copy(_q1); arm.scale.set(1, lerp(0.75, Math.min(1.15, L / 0.92), r), 1); arm.visible = t < T.walk2 + 0.3; }
  // the button: it sinks on a press, the wait lamp lights; the plate swings open on its hinge (the loose wire)
  { const j = jabAt(t); btnCap.position.z = 0.08 - 0.03 * j; const lit = PRESS.some(p => t >= p && t < p + 1.3) && ps !== 'walk'; waitM.color.setRGB(lit ? 1 : 0.35, lit ? 0.32 : 0.1, lit ? 0.18 : 0.06);
    const wp = new THREE.Vector3(0, -0.48, 0.06); plate.localToWorld(wp); waitGlow.position.copy(wp); waitGlow.material.opacity = lit ? 0.55 : 0;
    const op = openAt(t); plate.rotation.x = -1.35 * eio(op); wireG.visible = op > 0.02 || t > T.nothing; wireG.position.set(0, 0.04 * Math.sin(t * 3.1), 0); wireG.rotation.z = 0.12 * Math.sin(t * 2.3); }
  // the cabinet door and the dial
  { const o = eio(seg(t, T.lights - 0.1, T.ran + 0.4)); doorG.rotation.y = -1.9 * o; dialPl.visible = o > 0.05; if (dialPl.visible) drawDial(t); }
  drawBoard(t); bbGlow.material.opacity = (t > T.flip ? 0.12 : 0.05) + 0.4 * night;

  setCamera(t);
  dome.position.copy(camera.position); stars.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(70, Math.max(10, camD * 0.9));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 300, camTg.y + sd[1] * 300, camTg.z + sd[2] * 300);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = SOLIDS.map(([x0, x1, z0, z1, y1, nm]) => [x0, x1, z0, z1, 0, y1, nm]);
  for (const [x, z] of [[2.9, 6.62], [2.9, -6.62], [-2.9, -6.62], [-2.9, 6.62]]) boxes.push([x - 0.25, x + 0.25, z - 0.4, z + 0.4, 0, 4.7, 'pole']);
  boxes.push([CAB[0] - 0.4, CAB[0] + 0.4, CAB[2] - 0.55, CAB[2] + 0.55, 0, 1.6, 'cabinet'], [BB.x - BB.w / 2 - 0.4, BB.x + BB.w / 2 + 0.4, BB.z - 0.5, BB.z + 0.3, BB.y - BB.h / 2 - 2.2, BB.y + BB.h / 2 + 0.4, 'billboard'], [-4.5, -3.5, 23, 26, 0, 3, 'kiosk']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (c.x > x0 - 0.5 && c.x < x1 + 0.5 && c.z > z0 - 0.5 && c.z < z1 + 0.5 && c.y > y0 - 0.5 && c.y < y1 + 0.5) { hit = nm; break; }
    if (!hit) for (const cc of CARS) { const st = carAt(cc, t); if (st && Math.abs(c.x - cc.L.dir * st.s) < 2.8 && Math.abs(c.z - cc.L.z) < 1.4 && c.y < 2.2) { hit = 'car'; break; } }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', presses: PRESS.map(r3), candles: CANDLES.filter(k => k.t < DUR).map(k => [r3(k.t), k.c >= k.o ? 1 : 0]), ten: TEN.map(r3), red: r3(T.red), carGo: r3(T.carGo), amber: r3(T.amber), carRed: r3(T.carRed), walk2: r3(T.walk2),
  opens: OPEN_BOX.map(([a]) => r3(a + 0.1)), door: r3(T.lights), flip: r3(T.flip), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '800 120px Figtree', '800 150px JBM', '700 44px Inter'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
