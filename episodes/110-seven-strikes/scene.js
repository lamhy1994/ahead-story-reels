// Seven Strikes (episode 110, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a mountain meadow in a national park on a summer afternoon, a log cabin (the shelter) near the camera,
// a fire lookout on the ridge far behind, and a storm rolling in over the ridge. On frame 0 a bolt is striking the park ranger in the open
// meadow while the picnickers run for the cabin; at 1.5 s a second bolt hits the lookout. You stand on your yellow blanket, your trade's sign
// beside you (LONG · 50x): at the turn a bolt hits the sign. The ranger walks his patrol through the years and is struck seven times
// (1942-1977). Everyone else goes inside; lightning lands only where people stay out. At "leverage" a tape runs across the meadow from the
// cabin to the storm's edge (5x, 10x, 25x, 50x) and you walk out to 50x, 2% from the storm. A 2% surge takes it all; you walk straight back
// out; then a month of days goes by and the storm reaches you on 15 of 30. At the end the storm passes and the evening light comes back.
import * as THREE from 'three';
import { SKIN, rng, GB, person, bushTree, hut, strut } from './kit.js';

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
const R = rng(20261230 + 110);
const OPEN = Object.assign({ words: 'record', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, WRD = OPEN.text === 'word' ? (TIM.word || null) : null;
const SH0 = (BAN || BRD || WRD) ? 160 : 0; let SH = SH0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                   // the second bolt: the fire lookout on the ridge
  seven1: wt(1, 'seven'), most1: wt(1, 'most'), rec1: wt(1, 'recorded'),
  turn: S(2) - 0.05, trades2: wt(2, 'trades'), struck2: wt(2, 'struck'), same2: wt(2, 'same'),
  why: S(3) - 0.05,
  b4: S(4) - 0.05, ranger4: wt(4, 'ranger'), storms4: wt(4, 'storms'), thirty4: wt(4, 'thirty'), years4: wt(4, 'years'),
  b5: S(5) - 0.05, unlucky5: wt(5, 'unlucky'), picks5: wt(5, 'picks'), stays5: wt(5, 'stays'),
  b6: S(6) - 0.05, trading6: wt(6, 'trading'), storm6: wt(6, 'storm'), move6: wt(6, 'move'), leverage6: wt(6, 'leverage'), far6: wt(6, 'far'), stand6: wt(6, 'stand'),
  b7: S(7) - 0.05, fifty7: wt(7, 'fifty'), pct7: wt(7, '2%'), takes7: wt(7, 'takes'), all7: wt(7, 'all'),
  rehook: S(8) - 0.05, walk8: wt(8, 'walk'), back8: wt(8, 'back'), cant8: wt(8, "can't"), twice8: wt(8, 'twice'),
  b9: S(9) - 0.05, coin9: wt(9, 'coin'), pct9a: wt(9, '3%'), comes9: wt(9, 'comes'), pct9b: wt(9, '2%'), half9: wt(9, 'half'), days9: wt(9, 'days'),
  b10: S(10) - 0.05, never10: wt(10, 'never'), field10: wt(10, 'field'), hit10: wt(10, 'hit'), every10: wt(10, 'every'),
  b11: S(11) - 0.05, fifty11: wt(11, 'fifty'), do11: wt(11, 'do'),
  b12: S(12) - 0.05, maybe1: wt(12, 'Maybe', 0), sky12: wt(12, 'sky'), maybe2: wt(12, 'Maybe', 1), walking12: wt(12, 'walking'),
  end: E(12),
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
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 70, 420);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.5, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.5, 0, 0.1, 300, 24, 0xFFE0A0, 44),
  BRIGHT: P(0x4A86C8, 0xB9CFE0, 0xF4DDB0, 0xE8D8BC, 0xFFDDA0, 3.3, 0xDCE4EC, 0xB89A6A, 1.55, 0, 0.05, 300, 30, 0xFFF0C8, 40),
  STORM: P(0x34445E, 0x66748C, 0xBFC0B8, 0x8E96A0, 0xFFE2BC, 2.8, 0xC8D4E4, 0x7A8A62, 1.65, 0, 0.2, 300, 30, 0xFFE8C0, 30),
};
// a sunny afternoon with the storm behind the ridge; dimmer while the storm sits over the meadow; the evening light comes back at the end
const SKY = [[0, 'BRIGHT'], [T.why, 'BRIGHT'], [T.b4 + 0.8, 'STORM'], [T.b12 - 0.2, 'STORM'], [T.b12 + 2.4, 'BRIGHT'], [DUR + 1, 'BRIGHT']];
const sky = {};
function skyAt(t) {
  let i = 0; while (i < SKY.length - 2 && t >= SKY[i + 1][0]) i++;
  const a = PRE[SKY[i][1]], b = PRE[SKY[i + 1][1]], u = sm(SKY[i][0], SKY[i + 1][0], t);
  for (const k in a) sky[k] = Array.isArray(a[k]) ? [lerp(a[k][0], b[k][0], u), lerp(a[k][1], b[k][1], u), lerp(a[k][2], b[k][2], u)] : lerp(a[k], b[k], u);
  return sky;
}
const domeG = new THREE.SphereGeometry(1900, 24, 14); domeG.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(domeG.attributes.position.count * 3), 3));
const dome = new THREE.Mesh(domeG, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false })); dome.renderOrder = -10; scene.add(dome);
function paintSky(s, fl) {
  const p = domeG.attributes.position, c = domeG.attributes.color, k = 0.16 * fl;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 1900; let r, g, b;
    if (y <= 0) { r = s.hor[0]; g = s.hor[1]; b = s.hor[2]; }
    else if (y < 0.25) { const u = y / 0.25; r = lerp(s.hor[0], s.mid[0], u); g = lerp(s.hor[1], s.mid[1], u); b = lerp(s.hor[2], s.mid[2], u); }
    else { const u = Math.min(1, (y - 0.25) / 0.6); r = lerp(s.mid[0], s.top[0], u); g = lerp(s.mid[1], s.top[1], u); b = lerp(s.mid[2], s.top[2], u); }
    c.setXYZ(i, lerp(r, 1, k), lerp(g, 1, k), lerp(b, 1, k));
  }
  c.needsUpdate = true;
}
function radial(inner, outer) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
const orbM = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false, depthWrite: false });
const orb = new THREE.Mesh(new THREE.CircleGeometry(1, 28), orbM); scene.add(orb);
const haloM = new THREE.MeshBasicMaterial({ map: radial('rgba(255,255,255,0.55)', 'rgba(255,255,255,0)'), transparent: true, fog: false, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending });
const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), haloM); scene.add(halo);

// ───────────────────────── the meadow: -z is out toward the storm and the ridge, +z is in toward the cabin (the shelter)
const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x7DB257 })); ground.receiveShadow = true; scene.add(ground);
const world = new GB();
for (let i = 0; i < 160; i++) { const x = (R() - 0.5) * 90, z = (R() - 0.5) * 120 - 10, r = 1.2 + R() * 3.2; world.cyl(r, r, 0.02, 7, R() < 0.5 ? 0x74A851 : 0x88BC5E, x, 0.012, z); }      // grass patches
for (let i = 0; i < 70; i++) { const x = (R() - 0.5) * 40, z = (R() - 0.5) * 50 - 4; world.cone(0.09, 0.32, 4, [0xF6EFE2, 0xF7D24A, 0xE8508A][i % 3], x, 0.16, z); }      // flowers
for (let k = 0; k < 26; k++) world.box(1.4, 0.03, 0.9, 0xC9B48A, -3.6 + Math.sin(k * 0.5) * 1.6, 0.02, 10.5 - k * 1.25);          // the dirt path from the cabin out into the meadow
// the ridge far behind, with the fire lookout on top
for (let i = 0; i < 16; i++) { const x = -90 + i * 12 + (R() - 0.5) * 6, r = 14 + R() * 10; world.ball(r, 1, i % 2 ? 0x587C64 : 0x4E7259, x, -r * 0.35, -78 - R() * 14, 1.25, 0.95, 0.8); }
for (let i = 0; i < 12; i++) { const x = -70 + i * 13 + (R() - 0.5) * 5, r = 9 + R() * 6; world.ball(r, 1, 0x6A8E6E, x, -r * 0.45, -60 - R() * 6, 1.3, 0.8, 0.7); }
const TOWER = [8, 17.4, -70];
{ const tx = TOWER[0], tz = TOWER[2], y0 = 7.5, y1 = 14.4, wd = 0x7A5A3A;
  for (const [dx, dz] of [[-1.3, -1.3], [1.3, -1.3], [1.3, 1.3], [-1.3, 1.3]]) strut(world, [tx + dx * 1.6, y0, tz + dz * 1.6], [tx + dx * 0.9, y1, tz + dz * 0.9], 0.14, wd, 5);
  for (const yy of [12, 15.2]) { const s = 1.3 * (1.6 - 0.7 * (yy - y0) / (y1 - y0)); world.box(s * 2, 0.16, 0.16, wd, tx, yy, tz - s); world.box(s * 2, 0.16, 0.16, wd, tx, yy, tz + s); world.box(0.16, 0.16, s * 2, wd, tx - s, yy, tz); world.box(0.16, 0.16, s * 2, wd, tx + s, yy, tz); }
  world.box(3.2, 0.3, 3.2, 0x5A4430, tx, y1, tz); world.box(2.6, 1.8, 2.6, 0xD8CDB4, tx, y1 + 1.05, tz); world.box(2.7, 0.7, 2.7, 0x3A4A5A, tx, y1 + 1.25, tz); world.cone(2.4, 1.1, 4, 0x6A3A2E, tx, y1 + 2.5, tz, 0, Math.PI / 4, 0); }
// the forest round the meadow (kept out of the camera's way)
const trees = [];
for (let i = 0; i < 34; i++) { const side = i % 2 ? 1 : -1, x = side * (13 + R() * 9), z = -34 + (i >> 1) * 3.4 + (R() - 0.5) * 2; trees.push([x, z, 4.5 + R() * 2.5]); }
for (let i = 0; i < 18; i++) trees.push([-26 + i * 3.2 + (R() - 0.5) * 2, -40 - R() * 6, 5 + R() * 2.5]);
for (let i = 0; i < 7; i++) trees.push([-21 + i * 2.0 + (R() - 0.5), 23 + R() * 3, 4.5 + R() * 2]);
scene.add(world.mesh());
for (const [x, z, h] of trees) { const m = bushTree(h, R); m.position.set(x, 0, z); m.rotation.y = R() * 6.28; scene.add(m); }
// the cabin: the shelter everyone runs to (its door faces the meadow); its windows light up once people are in
const CAB = [-5.5, 0, 12.5];
const cabin = hut(4.4, 3.6, { wall: 0x8A5A3A, roof: 0x3E4E3E, stone: 0x8A8478, ph: 0.6, wh: 2.1 }); cabin.position.set(...CAB); cabin.rotation.y = Math.PI; scene.add(cabin);
const DOOR = [CAB[0], 0, CAB[2] - 2.6];
const winM = new THREE.MeshBasicMaterial({ color: 0x3A3020, toneMapped: false });
for (const dx of [-1.45, 1.45]) for (const sz of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.7, 0.08), winM); m.position.set(CAB[0] + dx, 1.85, CAB[2] + sz * 1.86); scene.add(m); }      // front and back windows
for (const sz of [-0.8, 0.8]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.7, 0.7), winM); m.position.set(CAB[0] - 2.26, 1.85, CAB[2] + sz); scene.add(m); }
const cabLight = new THREE.PointLight(0xFFC46A, 0, 12, 1.4); cabLight.position.set(CAB[0], 2.2, CAB[2] - 3.2); scene.add(cabLight);

// ───────────────────────── the tape across the meadow (it rises at "leverage"): how far out you stand = the move that takes it all
const ZE = -14, UM = 0.9, XR = 3.0;                    // the storm's edge on a calm day; metres per 1% of price; the tape's line
const zLev = L => ZE + UM * 100 / L;                   // 50x: 2% from the edge -> z -12.2
const LEVS = [5, 10, 25, 50];
const tapeG = new THREE.Group();
{ const b = new GB(); b.box(0.16, 0.05, 30, 0xFFF4D6, XR, 0.03, ZE + 15); for (let p = 1; p <= 26; p++) b.box(p % 5 ? 0.45 : 0.9, 0.06, 0.07, 0xFFF4D6, XR, 0.035, ZE + UM * p);
  for (const L of LEVS) { const z = zLev(L); b.cyl(0.06, 0.07, 1.6, 6, 0xE8E2D0, XR + 0.6, 0.8, z); b.box(0.04, 0.5, 0.7, L === 50 ? 0xF7A600 : 0xFFFFFF, XR + 0.6, 1.4, z + 0.35); }
  const m = b.mesh(); tapeG.add(m); scene.add(tapeG); }

// ───────────────────────── people
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.14 });
const youG = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }); youG.material = YOU_MAT; scene.add(youG);
const ranger = person({ robe: 0x667548, skin: SKIN[2], cowboy: 0xA8844E, band: 0x4A3A22, badge: true }); scene.add(ranger);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); scene.add(youRing);
// blankets: yours (yellow), and the two the others left behind
const blank = new GB();
blank.box(2.2, 0.04, 1.7, 0xF2C230, 2.4, 0.03, -2.1); blank.box(0.5, 0.36, 0.34, 0xA8743E, 1.7, 0.2, -1.8);
blank.box(2.0, 0.04, 1.6, 0xD8423A, -3.0, 0.03, -3.8); for (let i = 0; i < 4; i++) blank.box(0.12, 0.045, 1.6, 0xF6EFE2, -3.75 + i * 0.5, 0.032, -3.8); blank.box(0.55, 0.42, 0.38, 0xA8743E, -2.6, 0.22, -3.4);
blank.box(1.9, 0.04, 1.5, 0x3B6FB8, 3.6, 0.03, -4.6);
scene.add(blank.mesh());
// your trade, on a sign by your blanket
const SIGN = [3.3, 0, -3.1];
const signG = new THREE.Group(); { const b = new GB(); b.cyl(0.05, 0.06, 1.5, 6, 0x7A5A3A, 0, 0.75, 0); b.box(0.9, 0.55, 0.06, 0xFFFDF5, 0, 1.45, 0.05); const m = b.mesh(); signG.add(m); signG.position.set(...SIGN); scene.add(signG); }
const signBurn = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.57, 0.04), new THREE.MeshBasicMaterial({ color: 0x1A1410, transparent: true, opacity: 0 })); signBurn.position.set(SIGN[0], 1.45, SIGN[2] + 0.09); scene.add(signBurn);
// the picnickers: already running for the cabin on frame 0
const RUN = [[0.2, -6.6, -0.5, 0.0], [1.2, -5.6, -0.45, 0.15], [0.6, -5.0, -0.4, 0.05], [-0.6, -7.0, -0.55, 0.3]];   // x, z at start, start time, delay at the door
const runners = RUN.map(([x, z], i) => { const m = person({ robe: [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0][i], skin: SKIN[(i * 2 + 1) % 5], short: [0x2A1E16, 0x6B4A2E, 0x1C1C22, 0x9A9FA6][i], s: i === 2 ? 0.7 : 0.95 + 0.05 * (i % 2) }); scene.add(m); return m; });
function runnerAt(i, t) {
  const [x0, z0, t0, dl] = RUN[i], sp = i === 2 ? 3.0 : 3.5, dx = DOOR[0] + (i - 1.5) * 0.35 - x0, dz = DOOR[2] - z0, L = Math.hypot(dx, dz), tA = t0 + L / sp;
  if (t < tA) { const u = c01((t - t0) / (tA - t0)); return { x: x0 + dx * u, z: z0 + dz * u, o: 1, mv: 1, a: Math.atan2(-dz, dx) }; }
  const v = seg(t, tA + dl, tA + dl + 0.5); return { x: DOOR[0] + (i - 1.5) * 0.35 * (1 - v), z: DOOR[2] + 1.0 * v, o: 1 - v, mv: 0.4, a: Math.atan2(-1, 0) };
}
const T_IN = Math.max(...RUN.map((r, i) => { const [x0, z0, t0, dl] = r, L = Math.hypot(DOOR[0] - x0, DOOR[2] - z0); return t0 + L / (i === 2 ? 3.0 : 3.5) + dl + 0.5; }));

// the ranger: struck on frame 0, then his patrol through the years (seven strikes), then he stands at the side and watches the storm
const RG0 = [0.9, -8.2];
const PATH = [[0.9, -8.2], [-2.4, -11.2], [-5.4, -7.4], [-1.6, -4.6], [3.8, -6.4], [6.2, -10.6], [2.4, -13.2], [-2.2, -10.0], [-4.6, -7.6]];
const RGS = [-4.6, -7.6];
function pathAt(u) { const n = PATH.length - 1, f = c01(u) * n, i = Math.min(n - 1, Math.floor(f)), k = f - i; const a = PATH[i], b = PATH[i + 1]; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), Math.atan2(-(b[1] - a[1]), b[0] - a[0])]; }
const PAT0 = T.b4 + 0.05, PAT1 = T.years4 + 0.75;
function rangerAt(t) {
  if (t < PAT0) return { x: RG0[0], z: RG0[1], a: -Math.PI / 2 - 0.3, mv: 0 };
  if (t < PAT1) { const p = pathAt((t - PAT0) / (PAT1 - PAT0)); return { x: p[0], z: p[1], a: p[2], mv: 1 }; }
  if (t < T.b9) return { x: RGS[0], z: RGS[1], a: Math.PI / 2 - 0.4, mv: 0 };
  const u = seg(t, T.b9, T.b9 + 3.6), dx = DOOR[0] - RGS[0], dz = DOOR[2] - RGS[1];
  return { x: RGS[0] + dx * u, z: RGS[1] + dz * u, a: Math.atan2(-dz, dx), mv: u < 1 ? 1 : 0, o: 1 - seg(t, T.b9 + 3.6, T.b9 + 4.0) };
}
// you: on your blanket facing the storm; out to 50x at "leverage"; knocked back at "takes it all"; straight back out
const YB0 = [2.4, -2.5], Y50 = [XR, zLev(50)], YKO = [XR - 0.3, zLev(50) + 3.0];
const yT = { go0: T.leverage6 - 0.1, go1: T.stand6 + 0.1, ko0: T.takes7 + 0.02, ko1: T.takes7 + 0.55, back0: T.walk8 - 0.05, back1: T.back8 + 0.55 };
function youAt(t) {
  if (t < yT.go0) return { x: YB0[0], z: YB0[1], a: Math.PI / 2, mv: 0, hop: 0 };
  if (t < yT.go1) { const u = eio(seg(t, yT.go0, yT.go1)); return { x: lerp(YB0[0], Y50[0], u), z: lerp(YB0[1], Y50[1], u), a: Math.atan2(-(Y50[1] - YB0[1]), Y50[0] - YB0[0]), mv: 1, hop: 0 }; }
  if (t < yT.ko0) return { x: Y50[0], z: Y50[1], a: Math.PI / 2, mv: 0, hop: 0 };
  if (t < yT.ko1) { const u = seg(t, yT.ko0, yT.ko1); return { x: lerp(Y50[0], YKO[0], eo(u)), z: lerp(Y50[1], YKO[1], eo(u)), a: Math.PI / 2, mv: 0, hop: Math.sin(Math.PI * u) * 0.9 }; }
  if (t < yT.back0) return { x: YKO[0], z: YKO[1], a: Math.PI / 2, mv: 0, hop: 0 };
  if (t < yT.back1) { const u = eio(seg(t, yT.back0, yT.back1)); return { x: lerp(YKO[0], Y50[0], u), z: lerp(YKO[1], Y50[1], u), a: Math.PI / 2, mv: 1, hop: 0 }; }
  const turn = eio(seg(t, T.walking12 - 0.2, T.walking12 + 0.9));
  return { x: Y50[0], z: Y50[1], a: lerp(Math.PI / 2, -Math.PI / 2 + 0.5, turn), mv: 0, hop: 0 };
}

// ───────────────────────── the storm: its edge Z_F(t) (rain and cloud deck beyond it), surges = a day's move
const MONTH = 'X....XXX.X.XX.X.XXX..X.X.X..X.';             // odds.py, seed 61: the days a 2% move came at you (X)
const DAYS = []; { const t0 = T.coin9 - 0.05, t1 = T.half9 + 0.1, dt = (t1 - t0) / 30; for (let d = 0; d < 30; d++) { const x = MONTH[d] === 'X'; DAYS.push({ t: t0 + d * dt + dt * 0.5, x, m: x ? 2.25 + 1.6 * hash(d * 3.1) : 0.5 + 1.2 * hash(d * 5.7), dt }); } }
const FIELD = []; { const t0 = T.never10 - 0.05, t1 = T.every10 + 0.6, dt = (t1 - t0) / 10; for (let k = 0; k < 10; k++) FIELD.push({ t: t0 + k * dt + dt * 0.5, x: k % 2 === 0 }); }
const SURGES = [{ t: T.move6 - 0.25, m: 4.2, w: 0.9 }, { t: T.takes7 + 0.0, m: 2.7, w: 0.55 }, ...DAYS.map(d => ({ t: d.t, m: d.m, w: d.dt * 1.7 })),
  ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => ({ t: T.fifty11 - 0.6 + k * 0.42, m: MONTH[k] === 'X' ? 2.6 : 1.2, w: 0.38 }))];
function edgeAt(t) {
  // before the turn into trading the storm drifts in over the meadow; then it sits at its calm edge and surges; at the end it leaves
  if (t < T.b6) { const a = lerp(-4.5, 1.5, sm(0, T.why, t)), b = lerp(a, -3.0, sm(T.why, T.b4 + 1.2, t)), c = lerp(b, 3.5, sm(T.b5, T.picks5, t)); return c; }
  let z = lerp(3.5, ZE, sm(T.b6, T.storm6 + 0.3, t));
  for (const s of SURGES) { const u = (t - s.t) / s.w; if (u > -0.5 && u < 0.5) z = Math.max(z, ZE + UM * s.m * Math.cos(Math.PI * u)); }
  return lerp(z, -70, sm(T.b12, T.b12 + 3.4, t));
}
// the cloud deck: a band of dark puffs from the edge back over the ridge
const cloudG = new THREE.Group(); scene.add(cloudG);
{ const b = new GB(), rr = rng(4110); for (let i = 0; i < 70; i++) { const zz = -rr() * 90 - 1, xx = (rr() - 0.5) * 110, r = 5 + rr() * 7; b.ball(r, 1, rr() < 0.5 ? 0x4C566A : 0x5C6678, xx, 20 + rr() * 4 - zz * 0.07, zz - r * 0.4, 1.3, 0.5, 1.1); }
  for (let i = 0; i < 40; i++) { const zz = -rr() * 80 - 3, xx = (rr() - 0.5) * 100, r = 4 + rr() * 5; b.ball(r, 1, 0x3A4254, xx, 18 + rr() * 1.5 - zz * 0.07, zz, 1.4, 0.36, 1.2); }
  const m = new THREE.Mesh(b.geo(), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x1A2030, emissiveIntensity: 0.4 })); m.castShadow = false; cloudG.add(m); }
// rain: thin streaks falling behind the edge
const NR = 1400, rainM = new THREE.MeshBasicMaterial({ color: 0xD2DCEC, transparent: true, opacity: 0.5, toneMapped: false, depthWrite: false });
const rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 1.1, 0.035), rainM, NR); rain.frustumCulled = false; scene.add(rain);
const RAIN = []; for (let i = 0; i < NR; i++) RAIN.push({ x: (R() - 0.5) * 50, dz: -R() * 70 - 0.3, p: R() });
const _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler(0.12, 0, 0.05);
_q.setFromEuler(_e);
// the storm's edge made visible: a dark rain curtain standing at the edge, and the shadow on the grass beyond it
const curtTx = (() => { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 256; const g = cv.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(62,72,92,0.95)'); gr.addColorStop(0.6, 'rgba(112,124,146,0.8)'); gr.addColorStop(1, 'rgba(170,182,200,0.5)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
  const rr = rng(9110); g.strokeStyle = 'rgba(225,232,245,0.55)'; g.lineWidth = 1.5; for (let i = 0; i < 70; i++) { const x = rr() * 128, y = rr() * 256, L = 20 + rr() * 50; g.beginPath(); g.moveTo(x, y); g.lineTo(x + L * 0.08, y + L); g.stroke(); }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(14, 1); return tx; })();
const curtM = new THREE.MeshBasicMaterial({ map: curtTx, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide });
const curtain = new THREE.Mesh(new THREE.PlaneGeometry(90, 19), curtM); curtain.position.y = 9.5; scene.add(curtain);
const shadeM = new THREE.MeshBasicMaterial({ color: 0x0A1020, transparent: true, opacity: 0.25, depthWrite: false });
const edgeM = new THREE.MeshBasicMaterial({ color: 0xD8E6FF, transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
const edgeLine = new THREE.Mesh(new THREE.PlaneGeometry(70, 0.28).rotateX(-Math.PI / 2), edgeM); edgeLine.position.y = 0.06; scene.add(edgeLine);
const shade = new THREE.Mesh(new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), shadeM); shade.position.y = 0.04; scene.add(shade);

// ───────────────────────── lightning: a list of strikes, each a zigzag from the cloud base to its point, a glow and a flash
const coreM = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, toneMapped: false, transparent: true, fog: false });
const glowM = new THREE.MeshBasicMaterial({ color: 0xB8CCFF, toneMapped: false, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
const flashTx = radial('rgba(230,238,255,0.95)', 'rgba(230,238,255,0)');
const STR = [];
function addStrike(t, x, y, z, o = {}) { STR.push(Object.assign({ t, x, y, z, top: 18.5, w: 1, g: 0.6, seed: 7 + STR.length * 31 }, o)); }
function boltMeshes(s) {
  const rr = rng(s.seed), h = s.top - s.y, n = 10, pts = [[0, h, 0]]; let x = 0, z = 0;
  for (let i = 1; i <= n; i++) { const k = i === n ? 0 : 1, sp = 2.6 * Math.min(1, (n - i) / 2.5) * (h / 26); x = k ? x * 0.4 + (rr() - 0.5) * sp : 0; z = k ? z * 0.4 + (rr() - 0.5) * sp : 0; pts.push([x, h * (1 - i / n) * (k ? 1 : 0), z]); }
  const c = new GB(), g = new GB();
  for (let i = 0; i < n; i++) { strut(c, pts[i], pts[i + 1], 0.06 * s.w, 0xFFFFFF, 4); strut(g, pts[i], pts[i + 1], 0.2 * s.w, 0xFFFFFF, 5); }
  for (const bi of [2, 4, 6]) { const a = pts[bi], L = h / n * 1.4, e = [a[0] + (rr() - 0.5) * L * 1.6, a[1] - L, a[2] + (rr() - 0.5) * L * 1.6], f = [e[0] + (rr() - 0.5) * L, e[1] - L * 0.7, e[2] + (rr() - 0.5) * L]; strut(c, a, e, 0.05 * s.w, 0xFFFFFF, 4); strut(c, e, f, 0.04 * s.w, 0xFFFFFF, 4); strut(g, a, e, 0.22 * s.w, 0xFFFFFF, 4); }
  const cm = new THREE.Mesh(c.geo(), coreM.clone()), gm = new THREE.Mesh(g.geo(), glowM.clone()); cm.position.set(s.x, s.y, s.z); gm.position.set(s.x, s.y, s.z); cm.visible = gm.visible = false; scene.add(cm, gm);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: flashTx, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false })); sp.position.set(s.x, s.y + 0.4, s.z); sp.scale.setScalar(3.2 * s.w); scene.add(sp);
  s.cm = cm; s.gm = gm; s.sp = sp;
}
const flick = u => u < 0 ? 0 : u < 0.07 ? 1 : u < 0.11 ? 0.2 : u < 0.24 ? 0.95 : u < 0.42 ? 0.95 * (1 - (u - 0.24) / 0.18) : 0;
// the hook: the ranger on frame 0, the lookout at 1.5 s, two more over the meadow
addStrike(-0.12, RG0[0], 1.95, RG0[1], { w: 1.25, g: 0.7 });
addStrike(T.beat2 - 0.05, TOWER[0], TOWER[1], TOWER[2], { top: 22.5, w: 3.6, g: 0.55 });
addStrike(2.75, 9.5, 0, -26, { w: 1.1, g: 0.25 }); addStrike(3.55, -8, 0, -21, { w: 1.1, g: 0.25 });
// the turn: your trade's sign
addStrike(T.struck2 - 0.05, SIGN[0], 1.75, SIGN[2], { w: 1.15, g: 0.7 });
// the ranger's patrol: seven strikes over the years
const YRS = [1942, 1969, 1970, 1972, 1973, 1976, 1977];
const YT = YRS.map((y, i) => PAT0 + 0.28 + i * (PAT1 - PAT0 - 0.75) / 6);
YT.forEach(t => { const r = rangerAt(t); addStrike(t, r.x, 1.95, r.z, { w: 1.05, g: 0.35, follow: 1 }); });
// "doesn't pick the unlucky": strikes over the open meadow; "whoever stays out": near the ranger and near you
[[T.unlucky5 - 0.35, 7.5, -9], [T.unlucky5 + 0.15, -7, -11], [T.unlucky5 + 0.6, 5, -15]].forEach(([t, x, z]) => addStrike(t, x, 0, z, { w: 1.05, g: 0.3 }));
addStrike(T.stays5 - 0.1, RGS[0] + 1.2, 0, RGS[1] - 0.6, { w: 1.1, g: 0.4 }); addStrike(T.stays5 + 0.4, YB0[0] + 1.4, 0, YB0[1] - 1.2, { w: 1.1, g: 0.4 });
// S6-S11: the day's move reaches you (2% = 50x)
const youTop = 1.95;
addStrike(T.takes7 + 0.08, Y50[0], youTop, Y50[1], { w: 1.2, g: 0.6 });
DAYS.forEach(d => { if (d.x) addStrike(d.t + 0.01, Y50[0], youTop, Y50[1], { w: 0.9, g: 0.12 }); });
FIELD.forEach((f, k) => { if (f.x) addStrike(f.t, -6.2 + (k % 3) * 1.9, 0, -9.4 - (k % 4) * 0.8, { w: 1.3, g: 0.28 }); });
for (let k = 0; k < 10; k++) if (MONTH[k] === 'X') addStrike(T.fifty11 - 0.6 + k * 0.42 + 0.02, Y50[0], youTop, Y50[1], { w: 1.0, g: 0.18 });
STR.forEach(boltMeshes);
const strikeLight = new THREE.PointLight(0xDDE6FF, 0, 34, 1.2); scene.add(strikeLight);
const hitOn = (t, x, z, r = 0.8) => STR.reduce((a, s) => Math.hypot(s.x - x, s.z - z) < r ? Math.max(a, flick(t - s.t)) : a, 0);

// ───────────────────────── camera path (spherical keys around a target; dn = degrees the target sits below the middle of the frame)
// The first 10 seconds change picture about every 1.5 s: a quick move (mv 3) on a word.
const yTg = (dx = 0, dy = 0, dz = 0) => t => { const p = youAt(t); return [p.x + dx, dy + p.hop * 0.5, p.z + dz]; };
const rTg = (dx = 0, dy = 0, dz = 0) => t => { const p = rangerAt(t); return [p.x + dx, dy, p.z + dz]; };
const CAM = [
  { t: 0, tg: [1.4, 1.6, -5.6], d: 15.6, az: 8, el: 9, dn: 5 },                                        // frame 0: the meadow, the ranger in the open, the storm and the ridge behind, you in front
  { t: 1.2, tg: [1.3, 1.8, -6.2], d: 14.6, az: 6, el: 8.5, dn: 5, mv: 1 },
  { t: T.beat2 + 0.15, tg: [5.5, 9, -34], d: 46, az: 8, el: 6, dn: 4, mv: 3 },                       // the lookout on the ridge takes the second bolt
  { t: T.most1 - 0.15, tg: [5.0, 8, -32], d: 44, az: 7, el: 6, dn: 4 },
  { t: T.most1 + 0.3, tg: rTg(0, 1.5, 0), d: 9.5, az: -10, el: 7, dn: 3, mv: 3 },                      // "the most ever recorded": the ranger, close (after 1.5 s)
  { t: T.turn - 0.15, tg: rTg(0, 1.5, 0), d: 8.8, az: -4, el: 7, dn: 3 },
  { t: T.trades2 + 0.15, tg: [SIGN[0] - 0.5, 1.3, SIGN[2]], d: 7.2, az: 16, el: 9, dn: 4, mv: 3 },       // the turn: your trade's sign, by you
  { t: T.same2, tg: [SIGN[0] - 0.5, 1.3, SIGN[2]], d: 6.8, az: 12, el: 9, dn: 4 },
  { t: T.why + 0.45, tg: [-1, 0, -3], d: 42, az: 0, el: 52, dn: 5, mv: 3 },                           // "here's why": straight over the meadow, the cabin, the storm
  { t: T.b4, tg: [-1, 0, -4], d: 40, az: 2, el: 50, dn: 5 },
  { t: T.ranger4 + 0.3, tg: rTg(0, 1.2, 0), d: 13, az: 30, el: 14, dn: 1, mv: 3 },                    // the ranger on patrol, struck again and again over the years
  { t: T.thirty4, tg: rTg(0, 1.2, 0), d: 12.0, az: 42, el: 15, dn: 1 },
  { t: PAT1 - 0.2, tg: rTg(0, 1.2, 0), d: 12.5, az: 22, el: 15, dn: 1 },
  { t: T.b5 + 0.35, tg: [-1, 1.5, -4], d: 38, az: -4, el: 20, dn: 3, mv: 3 },                           // everyone else inside; lightning lands only out in the open
  { t: T.picks5, tg: [-1, 1.5, -4.5], d: 36, az: -5, el: 19, dn: 3 },
  { t: T.stays5 + 0.2, tg: [-1.5, 0.8, -5], d: 30, az: -8, el: 26, dn: 4, mv: 3 },                    // "whoever stays out": the ranger and you
  { t: T.b6 + 0.25, tg: [-1.5, 0.8, -5.5], d: 29, az: -9, el: 26, dn: 4 },
  { t: T.storm6 + 0.4, tg: [XR - 1, 0, -6], d: 40, az: -22, el: 34, dn: 3, mv: 3 },                   // the tape from the cabin to the storm's edge
  { t: T.leverage6, tg: [XR - 1, 0, -6.5], d: 39, az: -24, el: 34, dn: 3 },
  { t: T.stand6 + 0.3, tg: [XR - 0.5, 0, -9], d: 33, az: -30, el: 30, dn: 3, mv: 1 },
  { t: T.fifty7 + 0.1, tg: [XR, 1.2, Y50[1] + 0.3], d: 14, az: -58, el: 14, dn: 3, mv: 3 },          // you at 50x, 2% from the edge
  { t: T.takes7 - 0.05, tg: [XR, 1.2, Y50[1] + 0.3], d: 13.2, az: -62, el: 14, dn: 3 },
  { t: T.rehook + 0.3, tg: yTg(0, 1.3, 1.5), d: 9.5, az: 12, el: 8, dn: 3, mv: 3 },                   // rehook: over your shoulder as you walk straight back out
  { t: T.twice8, tg: yTg(0, 1.6, -1.0), d: 10.5, az: 6, el: 7, dn: 2.5 },
  { t: T.b9 + 0.5, tg: [XR - 1.5, 0.5, -10.5], d: 30, az: -34, el: 32, dn: 2, mv: 3 },                // a month of days: the storm reaches you on half of them
  { t: T.days9 + 0.2, tg: [XR - 1.5, 0.5, -10.5], d: 28, az: -40, el: 31, dn: 2 },
  { t: T.never10 + 0.3, tg: [-4, 1.5, -10], d: 26, az: -12, el: 19, dn: 1, mv: 3 },                     // the empty field out in the storm: nobody stands there
  { t: T.every10 + 0.4, tg: [-4, 1.5, -10.5], d: 25, az: -10, el: 19, dn: 1 },
  { t: T.fifty11 + 0.15, tg: [XR, 1.3, Y50[1]], d: 15, az: -50, el: 12, dn: 2.5, mv: 3 },            // ... and you, out at 50x
  { t: T.b12 - 0.1, tg: [XR, 1.3, Y50[1]], d: 14, az: -44, el: 13, dn: 2.5 },
  { t: T.b12 + 2.2, tg: [1.5, 0.8, -19], d: 30, az: -14, el: 24, dn: 0, mv: 1 },                         // the storm passes; the evening light
  { t: DUR + 0.4, tg: [1.5, 0.8, -19], d: 32, az: -9, el: 25, dn: 0 },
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
.pile .f{margin-top:18px;font:800 92px/1 'JBM',monospace;color:#FFC84A;letter-spacing:-3px;}
.pile .f small{font:700 34px/1 'Figtree',sans-serif;letter-spacing:0;color:#fff;margin-left:10px;}
.pile .l{margin-top:14px;font:700 34px/1.2 'Figtree',sans-serif;color:#fff;white-space:nowrap;}
.pile .l b{font:800 40px/1 'JBM',monospace;color:#FFC84A;}
.pile .src{margin-top:14px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.06em;color:rgba(255,255,255,.62);}
.yrs .pp{margin-top:20px;line-height:0;white-space:nowrap;}
.yrs .pp i{display:inline-block;position:relative;width:102px;height:96px;margin:0 4px;border-radius:16px;background:rgba(255,255,255,.07);border:2px solid rgba(255,255,255,.2);box-sizing:border-box;font:800 22px/1 'JBM',monospace;font-style:normal;color:rgba(255,255,255,.45);}
.yrs .pp i::before{content:'';position:absolute;left:50%;top:12px;width:22px;height:40px;margin-left:-11px;background:rgba(255,255,255,.25);clip-path:polygon(55% 0,0 58%,42% 58%,30% 100%,100% 38%,58% 38%,80% 0);}
.yrs .pp i span{position:absolute;left:0;right:0;bottom:12px;}
.yrs .pp i.on{background:#F7A600;border-color:#F7A600;color:#1C1300;box-shadow:0 0 22px rgba(247,166,0,.75);}
.yrs .pp i.on::before{background:#1C1300;}
.yrs .pp i.hl{box-shadow:0 0 0 4px #fff,0 0 26px rgba(247,166,0,.95);}
.cal .g{display:grid;grid-template-columns:repeat(10,62px);gap:10px;justify-content:center;margin-top:20px;}
.cal .g i{display:block;width:62px;height:52px;border-radius:12px;background:rgba(255,255,255,.07);border:2px solid rgba(255,255,255,.2);box-sizing:border-box;font:800 20px/48px 'JBM',monospace;font-style:normal;color:rgba(255,255,255,.4);}
.cal .g i.c{background:rgba(120,170,230,.18);border-color:rgba(160,200,255,.4);color:rgba(220,235,255,.8);}
.cal .g i.x{background:#FF5A4E;border-color:#FF5A4E;color:#fff;box-shadow:0 0 14px rgba(255,90,78,.7);}
.cal .g i.n{box-shadow:0 0 0 4px #fff;}
.cal .rs{display:grid;margin-top:18px;}
.cal .rs > div{grid-area:1/1;}
.rows{width:960px;box-sizing:border-box;padding:24px 26px 22px;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.rows .rw{display:flex;align-items:center;gap:12px;margin:8px 0;}
.rows .rw span{width:250px;flex:none;text-align:left;font:700 25px/1.15 'Inter',sans-serif;color:#FFD27A;white-space:normal;}
.rows .d{line-height:0;white-space:nowrap;}
.rows .d i{display:inline-block;width:40px;height:40px;border-radius:11px;margin:3px 3px;background:rgba(255,255,255,.07);border:2.5px solid rgba(255,255,255,.22);box-sizing:border-box;vertical-align:middle;}
.rows .d i.r{background:#FF5A4E;border-color:#FF5A4E;box-shadow:0 0 12px rgba(255,90,78,.6);}
.rows .d i.c{background:rgba(120,170,230,.18);border-color:rgba(160,200,255,.4);}
.rows .v{flex:none;margin-left:6px;font:800 23px/1.1 'Inter',sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#fff;white-space:normal;width:120px;text-align:center;padding:8px 6px;border-radius:12px;background:rgba(255,255,255,.1);}
.rows .v.in{background:#3FAE6A;}
.rows .v.out{background:#F7A600;color:#1C1300;}
.brk{height:0;border-top:4px dashed #FFC84A;}
.brk b{position:absolute;left:50%;top:-70px;transform:translateX(-50%);font:800 48px/1 'JBM',monospace;color:#1C1300;background:#FFC84A;padding:8px 14px 6px;border-radius:12px;box-shadow:0 8px 22px rgba(5,7,20,.5);}
.tag.rd{color:#fff;background:#E0342C;border-color:#E0342C;}
.tag.wh{color:#12131C;background:#FFFDF5;border-color:#FFFDF5;}
.tag.wh b{color:#12131C;}
.tag.lg{font-size:27px;padding:13px 20px 12px;border-radius:14px;}
.tag.lg b{font-size:36px;}
`; document.head.appendChild(st); }
const subChip = !BAN && !BRD && !WRD && TIM.sub ? mk('chip', TIM.sub) : null;
const youTag = mk('tag am', 'you'), rTag = mk('tag am lg', 'struck <b>7</b>×'), signTag = mk('tag wh lg', 'long · <b>50x</b>');
const turnChip = mk('chip am', 'your trades · struck the same way');
const towerTag = mk('tag grey', 'fire lookout');
const yrsEl = mk('pile yrs', '<div class="t">one park ranger · Shenandoah</div><div class="pp">' + YRS.map(y => `<i><span>${y}</span></i>`).join('') + '</div><div class="l">a ranger there from 1936 · <b>30+</b> years outdoors</div><div class="src">Guinness World Records · most lightning strikes survived</div>');
const yrsP = [...yrsEl.querySelectorAll('.pp i')], yrsL = yrsEl.querySelector('.l'), yrsSrc = yrsEl.querySelector('.src');
const oddsEl = mk('pile', '<div class="t">being struck · a whole lifetime</div><div class="f">1 in 15,300</div><div class="l">most people · they go inside</div><div class="src">NWS · averages for 2009–2018</div>');
const oddsL = oddsEl.querySelector('.l');
const inTag = mk('tag grey', 'inside · safe'), outTag = mk('tag am', 'still outside');
const stormChip = mk('chip', 'the storm · the day’s move'), levChip = mk('chip am', 'leverage · how far out you stand');
const edgeTag = mk('tag grey', 'a day’s move');
const levTags = LEVS.map(L => mk('tag ' + (L === 50 ? 'am' : 'wh'), `<b>${L}x</b>`));
const cabTag = mk('tag grey', 'shelter · 1x');
const brk = mk('brk', '<b>2%</b>'); brk.style.transformOrigin = '0 0';
const allChip = mk('chip am', '50x · a 2% move takes it all');
const liqTag = mk('tag rd lg', 'liquidated');
const rehookChip = mk('chip am', 'it can’t strike twice');
const calEl = mk('pile cal', '<div class="t">50x · an example coin · 30 days</div><div class="g">' + [...MONTH].map((c, d) => `<i>${d + 1}</i>`).join('') + '</div><div class="rs"><div class="l a">reached you on <b>0</b> days</div><div class="l b">reached you on <b>15</b> of <b>30</b> days</div></div><div class="f">1 day in 2</div><div class="src">moves 3% a day · no trend · exact odds 50% · our example</div>');
const calD = [...calEl.querySelectorAll('.g i')], calA = calEl.querySelector('.rs .a'), calAB = calA.querySelector('b'), calB = calEl.querySelector('.rs .b'), calF = calEl.querySelector('.f'), calSrc = calEl.querySelector('.src');
const rowsEl = mk('rows', '<div class="rw"><span>a field hit every other day</span><div class="d">' + '<i></i>'.repeat(10) + '</div><div class="v in">you go inside</div></div><div class="rw"><span>50x · reached half the days</span><div class="d">' + '<i></i>'.repeat(10) + '</div><div class="v out">you stay out</div></div>');
const rowRw = [...rowsEl.querySelectorAll('.rw')], rowD = [...rowsEl.querySelectorAll('.d')].map(d => [...d.children]), rowV = [...rowsEl.querySelectorAll('.v')];
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '') + (LS.point ? `<div class="p"><div><b>${LS.point[0]}</b><span>${LS.point[1]}</span></div></div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null, lPt = lcard ? lcard.querySelector('.p') : null;
let PT_H = 0;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px';
    if (lPt) { const b = lPt.querySelector('b'), sp = lPt.querySelector('span'); if (b.scrollWidth > 820) b.style.fontSize = (46 * 820 / b.scrollWidth).toFixed(1) + 'px'; if (sp.scrollWidth > 820) sp.style.fontSize = (31 * 820 / sp.scrollWidth).toFixed(1) + 'px'; PT_H = lPt.firstChild.offsetHeight; lPt.style.height = '0px'; } }
  for (const e of [yrsEl, oddsEl, calEl]) for (const q of ['.t', '.l', '.src']) for (const x of e.querySelectorAll(q)) if (x.scrollWidth > 860) x.style.fontSize = (parseFloat(getComputedStyle(x).fontSize) * 860 / x.scrollWidth).toFixed(1) + 'px';
}
const foot = document.getElementById('foot');
foot.textContent = '7 strikes, 1942–1977: Guinness World Records. Lifetime odds 1 in 15,300: NWS (2009–2018).\nExample coin: 3% a day, no trend: 2% against you within a day on 50% of days. Not advice.';
const setCls = (e, c) => { if (e.className !== c) e.className = c; };
const setHTML = (e, s) => { if (e.innerHTML !== s) e.innerHTML = s; };

function updateUI(t) {
  SH = shAt(t); YMIN = SH0 ? 540 + 160 * SH / SH0 : 540;
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, T.rec1 - 0.1, 0.01, 0.3), 1);
  const y = youAt(t), r = rangerAt(t);
  // you, the ranger (struck seven times), your trade's sign
  putW(youTag, proj(y.x, 2.25 + y.hop, y.z), Math.max(win(t, -1, T.trades2 - 0.1, 0.01, 0.2), win(t, T.picks5, T.storm6, 0.25, 0.2), win(t, T.leverage6 + 0.2, T.fifty7 - 0.2, 0.2, 0.2), win(t, T.walk8 - 0.1, T.b9 + 0.3, 0.2, 0.2), win(t, T.b11, T.b12 - 0.2, 0.2, 0.2)), 1);
  { const nY = YT.reduce((n, tt) => n + (t >= tt ? 1 : 0), 0), during = t >= PAT0 && t < PAT1 + 0.3;
    setHTML(rTag, during ? (nY ? `struck <b>${nY}</b>× · ${YRS[nY - 1]}` : 'on patrol') : 'struck <b>7</b>×');
    putW(rTag, proj(r.x, 2.4, r.z), Math.max(win(t, -1, T.turn - 0.05, 0.01, 0.2), win(t, T.ranger4, PAT1 + 0.25, 0.2, 0.25)), t < 1 ? 1 : pop(t, -1) * (1 + 0.1 * YT.reduce((a, tt) => Math.max(a, win(t, tt, tt + 0.25, 0.05, 0.2)), 0))); }
  { const burnt = t > T.struck2 + 0.05; setHTML(signTag, burnt ? 'liquidated' : 'long · <b>50x</b>'); setCls(signTag, 'abs tag lg ' + (burnt ? 'rd' : 'wh'));
    putW(signTag, proj(SIGN[0], 2.25, SIGN[2]), win(t, T.trades2 - 0.15, T.why + 0.2, 0.15, 0.2), burnt ? 1 + 0.12 * win(t, T.struck2 + 0.05, T.struck2 + 0.4, 0.05, 0.25) : pop(t, T.trades2 - 0.15)); }
  put(turnChip, W / 2, 472, win(t, T.trades2 + 0.05, T.why + 0.1, 0.2, 0.2), pop(t, T.trades2 + 0.05));
  putW(towerTag, proj(TOWER[0], TOWER[1] + 2.6, TOWER[2]), win(t, T.beat2 + 0.25, T.most1 + 0.1, 0.2, 0.2), pop(t, T.beat2 + 0.25));
  // the seven strikes, year by year
  { const o = win(t, T.ranger4 - 0.1, T.b5 + 0.15, 0.22, 0.25);
    yrsP.forEach((e, i) => setCls(e, t >= YT[i] ? 'on' + (t < YT[i] + 0.35 ? ' hl' : '') : ''));
    yrsL.style.opacity = seg(t, T.thirty4 - 0.3, T.thirty4).toFixed(2); yrsSrc.style.opacity = seg(t, T.years4, T.years4 + 0.3).toFixed(2);
    put(yrsEl, W / 2, 1380, o, pop(t, T.ranger4 - 0.1)); }
  // lifetime odds; inside and out
  { const o = win(t, T.unlucky5 - 0.25, T.b6 + 0.1, 0.22, 0.25); oddsL.textContent = t < T.picks5 ? 'most people · they go inside' : 'the ranger · outside every day';
    oddsL.style.opacity = (t < T.picks5 ? seg(t, T.unlucky5, T.unlucky5 + 0.3) : seg(t, T.picks5, T.picks5 + 0.25)).toFixed(2); put(oddsEl, W / 2, 760, o, pop(t, T.unlucky5 - 0.25)); }
  putW(inTag, proj(CAB[0], 4.6, CAB[2] - 1.5), win(t, T.unlucky5, T.storm6, 0.2, 0.2), pop(t, T.unlucky5));
  putW(outTag, proj(r.x, 2.5, r.z), win(t, T.picks5 + 0.1, T.storm6, 0.2, 0.2), pop(t, T.picks5 + 0.1));
  // the storm is the day's move; leverage is how far out you stand
  put(stormChip, W / 2, 472, win(t, T.storm6 - 0.05, T.leverage6 - 0.1, 0.2, 0.2), pop(t, T.storm6 - 0.05));
  put(levChip, W / 2, 472, win(t, T.leverage6, T.b7 - 0.1, 0.2, 0.2), pop(t, T.leverage6));
  const ez = edgeAt(t);
  putW(edgeTag, proj(XR - 3.2, 3.0, ez - 0.2), win(t, T.storm6 + 0.1, T.leverage6 + 0.1, 0.2, 0.2), pop(t, T.storm6 + 0.1));
  LEVS.forEach((L, k) => { const t0 = T.leverage6 + 0.15 + k * 0.3; putW(levTags[k], proj(XR + 1.3, 1.9, zLev(L)), Math.max(win(t, t0, T.b7 - 0.05, 0.15, 0.2), L === 50 ? win(t, T.b9 + 0.3, T.days9 + 0.6, 0.2, 0.2) : 0), pop(t, t0)); });
  putW(cabTag, proj(CAB[0], 4.8, CAB[2] - 1), win(t, T.leverage6 + 0.1, T.b7 - 0.05, 0.2, 0.2), pop(t, T.leverage6 + 0.1));
  // 50x: 2% from the edge
  { const o = win(t, T.pct7 - 0.1, T.takes7 - 0.05, 0.15, 0.15), a = proj(XR, 0.15, Y50[1]), b = proj(XR, 0.15, ZE);
    if (o > 0.01 && a[2] && b[2]) { const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; brk.style.width = len.toFixed(1) + 'px'; brk.style.opacity = o.toFixed(3); brk.style.transform = `translate(${a[0].toFixed(1)}px,${a[1].toFixed(1)}px) rotate(${ang.toFixed(2)}deg)`; brk.firstChild.style.transform = `translateX(-50%) rotate(${(-ang).toFixed(2)}deg)`; } else brk.style.opacity = 0; }
  put(allChip, W / 2, 472, win(t, T.fifty7 - 0.05, T.rehook - 0.1, 0.2, 0.2), pop(t, T.fifty7 - 0.05));
  putW(liqTag, proj(y.x, 2.4 + y.hop, y.z), Math.max(win(t, T.takes7 + 0.1, T.walk8 - 0.1, 0.12, 0.2), 0), pop(t, T.takes7 + 0.1) * (1 + 0.1 * win(t, T.takes7 + 0.1, T.takes7 + 0.4, 0.05, 0.2)));
  put(rehookChip, W / 2, 412, win(t, T.cant8 - 0.1, T.b9 + 0.1, 0.18, 0.2), pop(t, T.cant8 - 0.1));
  // a month at 50x
  { const o = win(t, T.coin9 - 0.2, T.b10 - 0.05, 0.22, 0.25); let n = 0;
    calD.forEach((e, d) => { const D = DAYS[d], on = t >= D.t - D.dt * 0.5; if (on && D.x) n++; setCls(e, !on ? '' : (D.x ? 'x' : 'c') + (t < D.t + D.dt * 0.5 && on ? ' n' : '')); });
    calAB.textContent = n; const fin = seg(t, T.half9 - 0.05, T.half9 + 0.25); calA.style.opacity = (seg(t, T.coin9, T.coin9 + 0.25) * (1 - fin)).toFixed(2); calB.style.opacity = fin.toFixed(2);
    calF.style.opacity = seg(t, T.half9, T.half9 + 0.3).toFixed(2); calF.style.transform = `scale(${(0.8 + 0.2 * back(seg(t, T.half9, T.half9 + 0.35))).toFixed(3)})`; calSrc.style.opacity = seg(t, T.half9 + 0.3, T.half9 + 0.6).toFixed(2);
    put(calEl, W / 2, 1290, o, pop(t, T.coin9 - 0.2)); }
  // a field hit every other day, and 50x
  { const o = win(t, T.never10 - 0.15, T.b12 - 0.15, 0.22, 0.25), n1 = FIELD.reduce((a, f) => a + (t >= f.t - 0.05 ? 1 : 0), 0), n2 = Math.floor(c01((t - T.fifty11 + 0.6) / 4.2) * 10.001);
    rowD[0].forEach((e, i) => setCls(e, i < n1 ? (FIELD[i].x ? 'r' : 'c') : '')); rowD[1].forEach((e, i) => setCls(e, i < n2 ? (MONTH[i] === 'X' ? 'r' : 'c') : ''));
    rowRw[1].style.opacity = seg(t, T.b11 - 0.1, T.b11 + 0.2).toFixed(2); rowV[0].style.opacity = seg(t, T.every10 + 0.1, T.every10 + 0.4).toFixed(2); rowV[1].style.opacity = seg(t, T.do11 - 0.1, T.do11 + 0.2).toFixed(2);
    place(rowsEl, W / 2, 720, o, pop(t, T.never10 - 0.15)); }
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`;
    if (lPt) { const q = eo(seg(t, T.point, T.point + 0.4)); lPt.style.height = (PT_H * q).toFixed(1) + 'px'; lPt.style.marginTop = (30 * q).toFixed(1) + 'px'; lPt.style.marginBottom = (-40 * q).toFixed(1) + 'px'; lPt.firstChild.style.opacity = seg(t, T.point + 0.12, T.point + 0.45).toFixed(3); }
    put(lcard, W / 2, 900, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function poseWalker(m, p, t, ph, sc = 1) { m.position.set(p.x, (p.mv ? Math.abs(Math.sin(t * 9 + ph)) * 0.08 * p.mv : 0) + (p.hop || 0), p.z); m.rotation.set(0, p.a, p.mv ? -0.08 * p.mv : 0); m.scale.setScalar(sc); }
function renderAt(t) {
  const s = skyAt(t);
  // lightning first: the flash brightens the sky and the light (the strikes on the ranger's patrol stay on him while he walks)
  let fl = 0, best = null, bv = 0; const rp = rangerAt(t);
  for (const st of STR) if (st.follow && flick(t - st.t) > 0) { st.x = rp.x; st.z = rp.z; st.cm.position.set(rp.x, st.y, rp.z); st.gm.position.set(rp.x, st.y, rp.z); st.sp.position.set(rp.x, st.y + 0.4, rp.z); }
  for (const st of STR) { const f = flick(t - st.t); st.cm.visible = st.gm.visible = f > 0.01; st.sp.material.opacity = 0.55 * f; if (f > 0.01) { st.cm.material.opacity = f; st.gm.material.opacity = 0.45 * f; if (f * st.w > bv) { bv = f * st.w; best = st; } fl = Math.max(fl, f * st.g); } }
  paintSky(s, fl); scene.fog.color.setRGB(lerp(s.fog[0], 1, 0.2 * fl), lerp(s.fog[1], 1, 0.2 * fl), lerp(s.fog[2], 1, 0.2 * fl));
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI + 0.5 * fl;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  if (best) { strikeLight.position.set(best.x, best.y + 1.5, best.z); strikeLight.intensity = 22 * bv; } else strikeLight.intensity = 0;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];

  // the storm: the cloud deck and the rain sit behind the edge
  const ez = edgeAt(t);
  cloudG.position.z = ez + 3;
  { const cOn = lerp(0.1, 0.5, sm(T.b6 - 0.4, T.storm6 + 0.3, t)) * (1 - sm(T.b12 + 0.3, T.b12 + 2.6, t)); curtain.position.z = ez; curtM.opacity = Math.min(1, cOn * 1.5); shade.position.z = ez - 45; shadeM.opacity = 0.42 * cOn / 0.5; edgeLine.position.z = ez + 0.1; edgeM.opacity = 0.9 * c01((cOn - 0.12) / 0.38); }
  for (let i = 0; i < NR; i++) { const d = RAIN[i], yy = 24 - ((t * 19 + d.p * 24) % 24), zz = ez + d.dz; _p.set(d.x + 0.6 * (yy / 24), yy, zz); _s.set(1, zz < -75 ? 0 : 1, 1); rain.setMatrixAt(i, _m4.compose(_p, _q, _s)); }
  rain.instanceMatrix.needsUpdate = true; rainM.opacity = 0.5 * (1 - 0.8 * sm(T.b12 + 0.5, T.b12 + 3, t));

  // people
  RUN.forEach((_, i) => { const p = runnerAt(i, t); runners[i].visible = p.o > 0.02; poseWalker(runners[i], p, t, i * 1.7, (i === 2 ? 0.7 : 0.95 + 0.05 * (i % 2)) * (0.6 + 0.4 * p.o)); });
  { const p = rangerAt(t), hit = hitOn(t, p.x, p.z), o = p.o ?? 1; poseWalker(ranger, p, t, 0.6); ranger.visible = o > 0.02; ranger.scale.set((1 + 0.06 * hit) * (0.6 + 0.4 * o), (1 - 0.05 * hit) * (0.6 + 0.4 * o), (1 + 0.06 * hit) * (0.6 + 0.4 * o)); }
  { const p = youAt(t), hit = hitOn(t, p.x, p.z), cower = Math.max(win(t, T.struck2 - 0.05, T.why, 0.08, 0.4), hit);
    poseWalker(youG, p, t, 2.2); youG.scale.set(1 + 0.05 * cower, 1 - 0.08 * cower, 1 + 0.05 * cower);
    youRing.position.set(p.x + 0.05, 0.05, p.z); youRing.scale.setScalar(1.15 + 0.08 * Math.sin(t * 5) + 0.25 * hit); youRing.material.color.setRGB(1, lerp(0.65, 0.3, hit), lerp(0, 0.25, hit));
    YOU_MAT.emissiveIntensity = 0.14 + 0.3 * (1 - s.sunI / 3.3) + 0.8 * hit; }
  // the sign burns at the turn; the cabin windows light once everyone is in
  signBurn.material.opacity = 0.85 * seg(t, T.struck2, T.struck2 + 0.25); signG.visible = signBurn.visible = t < T.leverage6;
  { const lit = seg(t, T_IN - 0.4, T_IN + 0.3); winM.color.setRGB(lerp(0.23, 1.0, lit), lerp(0.19, 0.78, lit), lerp(0.13, 0.42, lit)); cabLight.intensity = 10 * lit; }
  // the tape rises at "leverage"
  { const up = back(seg(t, T.storm6 - 0.1, T.storm6 + 0.5)); tapeG.visible = t > T.storm6 - 0.1 && t < T.b12 + 3.2; tapeG.position.y = -(1 - up) * 1.5; tapeG.scale.y = Math.max(0.01, up); }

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
  const boxes = [[CAB[0] - 3.5, CAB[0] + 3.5, CAB[2] - 3, CAB[2] + 3, 0, 6, 'cabin'], [TOWER[0] - 3, TOWER[0] + 3, TOWER[2] - 3, TOWER[2] + 3, 0, 24, 'lookout']];
  for (const [x, z, h] of trees) boxes.push([x - 1.4, x + 1.4, z - 1.4, z + 1.4, 0, h + 1, 'tree']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (c.x > x0 - 0.7 && c.x < x1 + 0.7 && c.z > z0 - 0.7 && c.z < z1 + 0.7 && c.y > y0 - 0.7 && c.y < y1 + 0.7) { hit = nm; break; }
    if (!hit) for (const [nm, p] of [['you', youAt(t)], ['ranger', rangerAt(t)]]) if (Math.hypot(c.x - p.x, c.z - p.z) < 1.2 && c.y < 2.6) { hit = nm; break; }
    if (!hit && c.y > 16 && c.z < edgeAt(t) + 3 - 2) hit = 'cloud deck';
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', strikes: STR.map(s => [r3(s.t), r3(s.w), r3(s.g)]), surges: SURGES.map(s => r3(s.t)), days: DAYS.map(d => [r3(d.t), d.x ? 1 : 0]), field: FIELD.map(f => [r3(f.t), f.x ? 1 : 0]),
  yrs: YT.map(r3), inside: r3(T_IN), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '800 58px JBM', '800 92px JBM', '800 22px Inter', '700 19px Inter', '700 25px Inter', '800 23px Inter', '700 34px Figtree', '800 40px JBM', '800 38px JBM', '800 46px Figtree', '700 31px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
