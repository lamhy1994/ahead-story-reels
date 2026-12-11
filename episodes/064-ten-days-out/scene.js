// Ten Days Out (episode 64, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a park by a lake on a sunny day. You plan a picnic; ten forecast tiles stand on posts in the lake, day 1 near the
// shore, day 10 far out, and the far ones keep flipping (at 1.5 s a storm cloud and lightning over day 10, and a gust takes the napkins). At the turn
// a price line runs from you over the tiles to a TARGET on the horizon. The tiles get their record (days 1-5 ticked, days 8-10 a coin flip); errors
// drop into piles, one block a day, until the pile under day 10 reaches its tile. The tiles become price days (±3% ... ±9%), a line of 355 more
// markers runs out to the target (365 days), the target flashes a chart and FACT; a coin hops along the first days; seven coins' year (a panel): one
// lands within 10%. Back at the picnic the far tile rains; at sunset the far tiles and the target fade into the haze.
import * as THREE from 'three';
import { SKIN, rng, GB, person, umbrella, dog, bushTree, cloud } from './kit.js';

// ───────────────────────── basics
const W = 1080, H = 1920, QP = new URLSearchParams(location.search);
const TIM = window.TIMING;
const S = i => TIM.sentences[i - 1].s, E = i => TIM.sentences[i - 1].e;
const strip = s => s.replace(/[.,?!:']/g, '').toLowerCase();
function wt(si, text, nth = 0) { const ws = TIM.words.filter(w => w.si === si && strip(w.t) === strip(text)); if (!ws[nth]) throw new Error('no word ' + si + ' ' + text); return ws[nth].s; }
const DUR = TIM.duration + 1.25; window.DUR = DUR;
const c01 = x => x < 0 ? 0 : x > 1 ? 1 : x, lerp = (a, b, u) => a + (b - a) * u;
const sm = (a, b, x) => { const u = c01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eo = x => 1 - Math.pow(1 - x, 3);
const back = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const seg = (t, a, b) => c01((t - a) / (b - a));
const win = (t, a, b, fi = .25, fo = .25) => Math.min(seg(t, a, a + fi), 1 - seg(t, b, b + fo));
const hash = x => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const R = rng(20261264);
const OPEN = Object.assign({ words: 'you', text: 'banner', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                   // a storm cloud and lightning over day 10; a gust takes the napkins
  picnic1: wt(1, 'picnic') - 0.1, ten1: wt(1, '10') - 0.1, forecast1: wt(1, 'forecast') - 0.1, changes: wt(1, 'changes') - 0.1, look: wt(1, 'look') - 0.1,
  turn: S(2) - 0.05, trust: wt(2, 'trust') - 0.1, same: wt(2, 'same') - 0.1, trade2: wt(2, 'trade') - 0.1,   // the turn: a price line runs out to a target
  why: S(3) - 0.05,
  b4: S(4) - 0.05, five: wt(4, 'five') - 0.1, nine: wt(4, 'nine') - 0.1, ten4: wt(4, '10') - 0.1, half: wt(4, 'half') - 0.1,
  b5: S(5) - 0.05, adds: wt(5, 'adds') - 0.1, small: wt(5, 'small') - 0.1, errors: wt(5, 'errors') - 0.1, pile: wt(5, 'pile') - 0.1,
  b6: S(6) - 0.05, price6: wt(6, 'price') - 0.1, target6: wt(6, 'target') - 0.1, year6: wt(6, 'year') - 0.1, n365: wt(6, '365') - 0.1, days6: wt(6, 'days') - 0.1,
  rehook: S(7) - 0.05, target7: wt(7, 'target') - 0.1, chart7: wt(7, 'chart') - 0.1, fact: wt(7, 'fact') - 0.1,
  b8: S(8) - 0.05, coin8: wt(8, 'coin') - 0.1, moves: wt(8, 'moves') - 0.1, pct3: wt(8, '3%') - 0.1, normal: wt(8, 'normal') - 0.1,
  b9: S(9) - 0.05, year9: wt(9, 'year') - 0.1, best: wt(9, 'best') - 0.1, target9: wt(9, 'target') - 0.1, lands: wt(9, 'lands') - 0.1, within: wt(9, 'within') - 0.1, pct10: wt(9, '10%') - 0.1, only: wt(9, 'only') - 0.1, one9: wt(9, 'one') - 0.1, seven: wt(9, 'seven') - 0.1,
  b10: S(10) - 0.05, picnic10: wt(10, 'picnic') - 0.1, ten10: wt(10, '10') - 0.1, but10: wt(10, 'but') - 0.1, year10: wt(10, 'year') - 0.1, one10: wt(10, 'one') - 0.1, price10: wt(10, 'price') - 0.1,
  b11: S(11) - 0.05, maybe1: wt(11, 'Maybe', 0) - 0.1, fooled: wt(11, 'fooled') - 0.1, maybe2: wt(11, 'Maybe', 1) - 0.1, see: wt(11, 'see') - 0.1, far: wt(11, 'far') - 0.1,
  end: E(11),
};
T.use = T.end + 0.3;
T.priceMode = T.b6 + 0.15;                                                      // the tiles turn into price days
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 140, 760);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.3, 2600);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF4ECD2, 0xE9E6D8, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 236, 54, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.1, 0xE8D2B0, 0xC08A55, 1.5, 0, 0.1, 214, 26, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9A58, 2.4, 0xA98AC0, 0x8A5A44, 1.25, 0.08, 0.35, 96, 7, 0xFFB060, 56),
};
// one afternoon in the park: bright while the forecast and the numbers play, golden back at the picnic, sunset over the lake at the end
const SKY = [[0, 'DAY'], [T.b10 - 0.6, 'DAY'], [T.b10 + 1.6, 'GOLDEN'], [T.b11 - 0.1, 'GOLDEN'], [T.b11 + 2.6, 'SUNSET'], [DUR + 1, 'SUNSET']];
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

// ───────────────────────── the park and the lake (the camera mostly looks toward +x, out over the lake; +z is to the right of the frame)
const LX = 6.0;                                                                 // the shoreline (x); the lake runs to the horizon
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x8DBA5A })); floor.receiveShadow = true; scene.add(floor);
const lakeM = new THREE.MeshLambertMaterial({ color: 0x3E9ACB });
const lake = new THREE.Mesh(new THREE.PlaneGeometry(2600, 2000).rotateX(-Math.PI / 2), lakeM); lake.position.set(LX + 1300, 0.03, 0); lake.receiveShadow = true; scene.add(lake);
const world = new GB();
world.box(2.2, 0.06, 220, 0xE8D39A, LX - 0.6, 0.02, 0);                         // the sandy edge
world.box(1.6, 0.05, 220, 0xE2D4B4, LX - 2.9, 0.025, 0);                        // the footpath along the shore
for (let z = -100; z < 100; z += 3.1) world.box(0.06, 0.055, 0.05, 0xCDBF9E, LX - 2.9, 0.03, z);
// ripples on the water: a few light strokes
{ const wr = rng(6402); for (let k = 0; k < 140; k++) { const x = LX + 4 + wr() * 160, z = -60 + wr() * 130; world.box(1.2 + wr() * 2.4, 0.01, 0.07, 0x8CC8E8, x, 0.045, z, 0, (wr() - 0.5) * 0.3, 0); } }
// the picnic: a checked blanket, a basket, plates
const BX0 = 0, BZ0 = 0;
for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) world.box(0.65, 0.025, 0.66, (i + j) % 2 ? 0xF4F1EA : 0xD9443C, BX0 - 0.975 + i * 0.65, 0.03, BZ0 - 0.66 + j * 0.66);
world.box(0.62, 0.36, 0.42, 0xB07A44, BX0 + 0.35, 0.18, BZ0 - 0.45); world.box(0.66, 0.05, 0.46, 0x8A5A30, BX0 + 0.35, 0.37, BZ0 - 0.45);
world.cyl(0.03, 0.03, 0.5, 5, 0x8A5A30, BX0 + 0.12, 0.55, BZ0 - 0.45, 0, 0, Math.PI / 2 - 0.4); world.cyl(0.03, 0.03, 0.5, 5, 0x8A5A30, BX0 + 0.58, 0.55, BZ0 - 0.45, 0, 0, -Math.PI / 2 + 0.4);
for (const [x, z] of [[-0.55, 0.35], [0.0, 0.45], [-0.3, -0.2]]) { world.cyl(0.17, 0.15, 0.03, 12, 0xFFFFFF, BX0 + x, 0.05, BZ0 + z); world.ball(0.08, 0, [0xE8508A, 0x6FBF4A, 0xF2B134][Math.abs(Math.round(x * 10)) % 3], BX0 + x, 0.1, BZ0 + z); }
world.cyl(0.09, 0.09, 0.3, 8, 0x3B7AC8, BX0 + 0.8, 0.17, BZ0 + 0.55); world.cyl(0.05, 0.05, 0.08, 6, 0xF4F1EA, BX0 + 0.8, 0.36, BZ0 + 0.55);
// other blankets further back
for (const [x, z, c] of [[-9, 7, 0x3B6FB8], [-7, -9.5, 0x4CC38A], [-16, -2, 0xF2B134]]) world.box(2.2, 0.025, 1.7, c, x, 0.03, z);
// benches along the path
for (const z of [-14, 12, 24]) { world.box(0.5, 0.08, 1.9, 0x8A5A3A, LX - 4.4, 0.48, z); world.box(0.08, 0.45, 1.9, 0x8A5A3A, LX - 4.68, 0.75, z); for (const s of [-0.8, 0.8]) world.box(0.45, 0.46, 0.08, 0x4A4E58, LX - 4.4, 0.23, z + s); }
// a small jetty at the right
world.box(14, 0.25, 1.8, 0xA0784C, LX + 6.5, 0.35, 16); for (let x = LX + 0.5; x < LX + 14; x += 2.2) for (const s of [-0.8, 0.8]) world.cyl(0.12, 0.12, 0.9, 6, 0x7A5A38, x, 0.2, 16 + s);
scene.add(world.mesh());
// trees round the park, and hills on the far left shore
const TREES = [];
{ const tr = rng(6403);
  const spots = [[-14, -16], [-22, -12], [-11, -22], [-26, 2], [-20, 10], [-13, 17], [-24, 19], [-30, -8], [-8, 22], [-4, -19], [-18, -26], [-33, 13], [-2, 26], [-28, -20], [2, -24], [1, 21]];
  for (const [x, z] of spots) { const h = 5.5 + tr() * 3.5, m = bushTree(h, tr); m.position.set(x, 0, z); m.rotation.y = tr() * 6.28; scene.add(m); TREES.push([x, z, h]); } }
{ const hl = new GB(), hr = rng(6404);
  for (let k = 0; k < 9; k++) hl.ball(30 + hr() * 30, 1, [0x6FA04A, 0x7DAE55, 0x5E9142][k % 3], 120 + k * 70, -10, -230 - hr() * 60, 1.6, 0.42, 1);
  for (let k = 0; k < 7; k++) hl.ball(26 + hr() * 26, 1, [0x6FA04A, 0x7DAE55, 0x5E9142][k % 3], 160 + k * 80, -10, 260 + hr() * 60, 1.6, 0.36, 1);
  const m = hl.mesh(); m.castShadow = false; scene.add(m); }
// clouds over the lake
const CLOUDS = [];
{ const cr = rng(6405); for (let k = 0; k < 9; k++) { const m = cloud(cr); m.scale.setScalar(2.2 + cr() * 2.2); m.position.set(90 + cr() * 420, 55 + cr() * 50, -160 + cr() * 330); scene.add(m); CLOUDS.push([m, m.position.x, 0.6 + cr() * 0.8]); } }

// ───────────────────────── canvas helpers
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return { cv, g: cv.getContext('2d'), tx }; }
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const ctext = (g, s, x, y, font, col) => { g.font = font; g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };

// ───────────────────────── the forecast tiles: day 1 near the shore, day 10 far out on the lake
const NT = 10, C0 = [-14.1, 3.7, -1.79];                                        // two rows on the lake: days 1-5 near the shore, days 6-10 far out; every tile faces the frame-0 camera
const TL = [...Array(NT)].map((_, i) => { const k = i + 1, far = i >= 5, j = i % 5;
  return { k, far, x: far ? 70 : 18, z: (far ? 11.5 : 3.3) + (j - 2) * (far ? 4.6 : 2.0), s: far ? 3.8 : 1.7, y: far ? 6.4 : 2.25 }; });
const FACE = 0;
const TP = 256;
const postsB = new GB();
for (const L of TL) {
  postsB.cyl(0.14, 0.18, L.y - L.s / 2 + 0.1, 7, 0x6E747E, L.x, (L.y - L.s / 2 + 0.1) / 2, L.z);
  postsB.cyl(0.42, 0.5, 0.12, 9, 0x8A9098, L.x, 0.06, L.z);
}
scene.add(postsB.mesh());
const tileBack = new THREE.MeshLambertMaterial({ color: 0x23293A });
for (const L of TL) {
  L.tex = canvasTex(TP, TP); L.key = '';
  L.g = new THREE.Group(); L.g.position.set(L.x, L.y, L.z); L.g.rotation.y = Math.atan2(C0[0] - L.x, C0[2] - L.z); scene.add(L.g);
  const bk = new THREE.Mesh(new THREE.BoxGeometry(L.s + 0.24, L.s + 0.24, 0.16), tileBack); bk.position.z = -0.1; bk.castShadow = true; L.g.add(bk);
  L.face = new THREE.Mesh(new THREE.PlaneGeometry(L.s, L.s), new THREE.MeshBasicMaterial({ map: L.tex.tx, toneMapped: false })); L.g.add(L.face);
}
// weather icons drawn on a tile (centre cx, cy; size u)
function sunIcon(g, cx, cy, u) { g.strokeStyle = '#F7A600'; g.lineWidth = u * 0.07; g.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(cx + Math.cos(a) * u * 0.36, cy + Math.sin(a) * u * 0.36); g.lineTo(cx + Math.cos(a) * u * 0.5, cy + Math.sin(a) * u * 0.5); g.stroke(); }
  g.fillStyle = '#FFC03A'; g.beginPath(); g.arc(cx, cy, u * 0.27, 0, 7); g.fill(); }
function cloudShape(g, cx, cy, u, col) { g.fillStyle = col; g.beginPath(); g.arc(cx - u * 0.2, cy + u * 0.05, u * 0.17, 0, 7); g.arc(cx + u * 0.02, cy - u * 0.08, u * 0.24, 0, 7); g.arc(cx + u * 0.24, cy + u * 0.06, u * 0.16, 0, 7); g.fill(); rr(g, cx - u * 0.38, cy + u * 0.02, u * 0.78, u * 0.2, u * 0.1); g.fill(); }
function icon(g, kind, cx, cy, u) {
  if (kind === 'sun') sunIcon(g, cx, cy, u);
  else if (kind === 'part') { sunIcon(g, cx - u * 0.14, cy - u * 0.12, u * 0.8); cloudShape(g, cx + u * 0.08, cy + u * 0.1, u * 0.85, '#FFFFFF'); g.strokeStyle = 'rgba(30,40,60,.18)'; g.lineWidth = 2; }
  else if (kind === 'cloud') { cloudShape(g, cx, cy - u * 0.04, u, '#C9D2DE'); }
  else if (kind === 'rain') { cloudShape(g, cx, cy - u * 0.12, u, '#9AA6B6'); g.strokeStyle = '#3B8FE0'; g.lineWidth = u * 0.06; g.lineCap = 'round'; for (const dx of [-0.22, 0, 0.22]) { g.beginPath(); g.moveTo(cx + dx * u, cy + u * 0.2); g.lineTo(cx + dx * u - u * 0.06, cy + u * 0.38); g.stroke(); } }
  else if (kind === 'storm') { cloudShape(g, cx, cy - u * 0.14, u, '#5E6676'); g.fillStyle = '#FFD23A'; g.beginPath(); g.moveTo(cx + u * 0.02, cy + u * 0.02); g.lineTo(cx - u * 0.14, cy + u * 0.26); g.lineTo(cx - u * 0.01, cy + u * 0.26); g.lineTo(cx - u * 0.1, cy + u * 0.46); g.lineTo(cx + u * 0.16, cy + u * 0.18); g.lineTo(cx + u * 0.03, cy + u * 0.18); g.lineTo(cx + u * 0.12, cy + u * 0.02); g.closePath(); g.fill(); }
}
// a tile's weather over time: days 1-7 hold still; days 8-10 keep flipping (the far forecast changes every time you look)
const BASE = ['sun', 'sun', 'part', 'sun', 'sun', 'part', 'cloud', 'sun', 'part', 'sun'];
const EV = TL.map((L, i) => [[-99, BASE[i]]]);
{ const cyc = { 8: ['sun', 'cloud', 'part', 'rain'], 9: ['part', 'rain', 'sun', 'cloud'], 10: ['sun', 'rain', 'cloud', 'part'] };
  for (const k of [8, 9, 10]) { const per = k === 8 ? 1.15 : k === 9 ? 0.92 : 0.66; let n = 0; for (let t = 0.25 + (k - 8) * 0.2; t < T.beat2 - 0.05; t += per) EV[k - 1].push([t, cyc[k][n++ % 4]]); }
  EV[9].push([T.beat2, 'storm']); EV[8].push([T.beat2 + 0.12, 'rain']); EV[7].push([T.beat2 + 0.24, 'cloud']);
  EV[9].push([T.changes, 'sun']); EV[8].push([T.changes + 0.15, 'part']); EV[9].push([T.look, 'rain']); EV[7].push([T.look + 0.1, 'sun']);
  EV[9].push([T.trade2 + 0.4, 'cloud']); EV[8].push([T.why + 0.2, 'rain']);
  EV[9].push([T.ten10, 'rain']); EV[8].push([T.ten10 + 0.12, 'storm']); EV[7].push([T.ten10 + 0.24, 'cloud']); }
const FLIPS = EV.flatMap(ev => ev.slice(1).map(e => e[0])).sort((a, b) => a - b);
const evAt = (i, t) => { let e = EV[i][0]; for (const x of EV[i]) if (t >= x[0]) e = x; return e; };
// the price side (from S6): the spread a day grows with the square root of the days (3% a day: odds.py)
const SPREAD = TL.map(L => Math.round(3 * Math.sqrt(L.k)));
function drawTile(L, t) {
  const i = L.k - 1, price = t >= T.priceMode + i * 0.06 && t < T.b10 + 0.2, ev = evAt(i, t);
  const badge = price ? '' : (t >= T.nine && t < T.b5 + 0.4 && L.k <= 5) ? 'ok' : (t >= T.half && t < T.b6 && L.k >= 8) ? 'half' : '';
  const key = price ? 'p' + L.k : ev[1] + '|' + badge;
  if (key === L.key) return; L.key = key;
  const g = L.tex.g; g.clearRect(0, 0, TP, TP);
  g.fillStyle = price ? '#141A30' : '#FBFAF6'; rr(g, 4, 4, TP - 8, TP - 8, 26); g.fill();
  g.fillStyle = price ? '#F7A600' : '#2A3550'; rr(g, 4, 4, TP - 8, 58, 26); g.fill(); g.fillRect(4, 36, TP - 8, 26);
  ctext(g, 'DAY ' + L.k, TP / 2, 35, '900 40px Figtree', price ? '#1C1300' : '#FFFFFF');
  if (price) {
    // a price day: one candle and its spread (± a day's moves, piled up to this day)
    const sp = SPREAD[i], hh = 18 + sp * 8.5;
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 6; g.beginPath(); g.moveTo(TP / 2, 150 - hh / 2); g.lineTo(TP / 2, 150 + hh / 2); g.stroke();
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(TP / 2 - 22, 150 + s * hh / 2); g.lineTo(TP / 2 + 22, 150 + s * hh / 2); g.stroke(); }
    g.fillStyle = '#2FD27F'; g.fillRect(TP / 2 - 13, 136, 26, 28);
    ctext(g, '±' + sp + '%', TP / 2, 222, '800 40px JBM', '#FFC84A');
  } else {
    icon(g, ev[1], TP / 2, 150, 150);
    if (badge === 'ok') { g.fillStyle = '#2FB86A'; g.beginPath(); g.arc(TP - 44, TP - 44, 30, 0, 7); g.fill(); g.strokeStyle = '#FFFFFF'; g.lineWidth = 8; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(TP - 58, TP - 45); g.lineTo(TP - 48, TP - 34); g.lineTo(TP - 30, TP - 56); g.stroke(); }
    if (badge === 'half') { g.fillStyle = '#F06A4A'; g.beginPath(); g.arc(TP - 44, TP - 44, 30, 0, 7); g.fill(); ctext(g, '?', TP - 44, TP - 42, '900 44px Figtree', '#FFFFFF'); }
  }
  L.tex.tx.needsUpdate = true;
}
// the storm cloud over day 10 (beat 2) and its lightning
const STORM = (() => { const b = new GB(); for (let k = 0; k < 6; k++) b.ball(2.2 + (k % 3) * 0.7, 1, 0x6A7282, (k - 2.5) * 2.1, (k % 2) * 0.8, (k % 3 - 1) * 1.2, 1, 0.62, 1); const m = new THREE.Mesh(b.geo(), new THREE.MeshLambertMaterial({ vertexColors: true })); m.position.set(TL[9].x + 12, TL[9].y + 2.4, TL[9].z + 2.5); scene.add(m); return m; })();
const BOLT = (() => { const b = new GB(); const pts = [[0, 0], [-1.2, -2.6], [0.4, -2.8], [-0.9, -6.2]]; for (let k = 0; k < 3; k++) { const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], L = Math.hypot(x1 - x0, y1 - y0); b.box(0.32, L, 0.32, 0xFFFFFF, (x0 + x1) / 2, (y0 + y1) / 2, 0, 0, 0, Math.atan2(x0 - x1, y1 - y0)); }
  const m = new THREE.Mesh(b.geo(), new THREE.MeshBasicMaterial({ color: 0xFFF2A0, toneMapped: false, fog: false })); m.position.set(TL[9].x + 12, TL[9].y + 1.2, TL[9].z + 4.2); m.rotation.y = -Math.PI / 2; scene.add(m); return m; })();
const flashL = new THREE.PointLight(0xFFF6D0, 0, 80, 1.2); flashL.position.set(TL[9].x, TL[9].y + 6, TL[9].z); scene.add(flashL);
const BOLTS = [T.beat2 + 0.05, T.beat2 + 0.32, T.look + 0.05, T.ten10 + 0.1];
// errors piling up under every tile (S5): day k gets k blocks, one a day; the pile under day 10 reaches its tile
const PILES = [];
{ const bg = new THREE.BoxGeometry(1, 1, 1), mats = [new THREE.MeshLambertMaterial({ color: 0x8A94A2 }), new THREE.MeshLambertMaterial({ color: 0x6F7987 }), new THREE.MeshLambertMaterial({ color: 0xA3ABB6 })], er = rng(6409);
  for (const L of TL) { const n = Math.max(1, Math.round(0.4 * L.k * L.k)), cs = L.s * (0.13 + 0.009 * L.k);
    for (let j = 0; j < n; j++) { const m = new THREE.Mesh(bg, mats[j % 3]); m.castShadow = false; const td = T.adds + 0.05 + (L.k - 1) * 0.2 + j * (0.75 / n);
      const lx = (er() - 0.5) * L.s * 0.92, ly = (er() - 0.5) * L.s * 0.92; m.position.set(lx, ly, 0.1 + cs * 0.3 + er() * 0.05); m.rotation.set((er() - 0.5) * 0.5, (er() - 0.5) * 0.5, er() * 1.5); m.scale.setScalar(cs); m.visible = false; L.g.add(m); PILES.push({ m, td, cs, L }); } } }
const DROPS = PILES.map(p => p.td);

// ───────────────────────── the target on the horizon, the price line, the 365 days
const XT = 300, ZT = 40, TGW = 36, TGH = 21, TGY = 26;
const TGT = canvasTex(720, 420);
const tgtG = new THREE.Group(); tgtG.position.set(XT, TGY, ZT); tgtG.rotation.y = -100 * Math.PI / 180; scene.add(tgtG);
const tgtM = new THREE.MeshBasicMaterial({ map: TGT.tx, toneMapped: false, fog: false, transparent: true });
tgtG.add(new THREE.Mesh(new THREE.PlaneGeometry(TGW, TGH), tgtM));
const tgtPostM = new THREE.MeshBasicMaterial({ color: 0x2A3142, fog: false, transparent: true });
for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.9, TGY - TGH / 2 + 0.5, 0.9), tgtPostM); p.position.set(s * TGW * 0.32, -(TGY - TGH / 2 + 0.5) / 2 - TGH / 2 + 0.25, -0.5); tgtG.add(p); }
tgtG.visible = false;
let tgtKey = '';
function drawTarget(t) {
  const draw = c01((t - T.chart7) / 0.9), stamp = t >= T.fact - 0.05, key = Math.round(draw * 20) + '|' + stamp;
  if (key === tgtKey) return; tgtKey = key;
  const g = TGT.g, w = 720, h = 420; g.clearRect(0, 0, w, h);
  g.fillStyle = '#121830'; rr(g, 4, 4, w - 8, h - 8, 34); g.fill(); g.strokeStyle = '#F7A600'; g.lineWidth = 8; rr(g, 4, 4, w - 8, h - 8, 34); g.stroke();
  ctext(g, 'PRICE TARGET', w / 2, 58, '900 54px Figtree', '#FFC84A'); ctext(g, 'A YEAR FROM NOW', w / 2, 108, '700 28px Inter', 'rgba(255,255,255,.7)');
  // a confident chart: up and to the right, to the flag
  const pts = [[60, 340], [130, 318], [190, 330], [260, 290], [330, 300], [400, 250], [470, 262], [540, 205], [610, 170]];
  g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 3; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(50, 200 + i * 60); g.lineTo(670, 200 + i * 60); g.stroke(); }
  if (draw > 0) { const n = draw * (pts.length - 1); g.strokeStyle = '#2FD27F'; g.lineWidth = 12; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); g.moveTo(...pts[0]);
    for (let i = 1; i <= Math.floor(n); i++) g.lineTo(...pts[i]); const f = n - Math.floor(n); if (f > 0 && Math.floor(n) < pts.length - 1) { const a = pts[Math.floor(n)], b = pts[Math.floor(n) + 1]; g.lineTo(lerp(a[0], b[0], f), lerp(a[1], b[1], f)); } g.stroke(); }
  // the flag at the target
  g.fillStyle = '#F7A600'; g.fillRect(606, 120, 8, 56); g.beginPath(); g.moveTo(614, 120); g.lineTo(668, 136); g.lineTo(614, 152); g.closePath(); g.fill();
  if (stamp) { g.save(); g.translate(250, 210); g.rotate(-0.14); g.strokeStyle = '#2FD27F'; g.lineWidth = 9; rr(g, -122, -44, 244, 88, 14); g.stroke(); ctext(g, 'FACT ✓', 0, 4, '900 58px Figtree', '#2FD27F'); g.restore(); }
  TGT.tx.needsUpdate = true;
}
// the price line: from you, over the ten tiles, out to the target
const NEARC = [18, 2.25, 3.3], FARC = [70, 6.4, 11.5];
const PLP = [new THREE.Vector3(1.9, 2.5, 0.9), new THREE.Vector3(9, 3.9, 2.0), new THREE.Vector3(NEARC[0], 4.3, NEARC[2]), new THREE.Vector3(32, 5.6, 6.0), new THREE.Vector3(46, 7.8, 7.6), new THREE.Vector3(FARC[0], 9.6, FARC[2])];
{ const pr = rng(6406); for (let k = 1; k <= 7; k++) { const u = k / 7; PLP.push(new THREE.Vector3(lerp(FARC[0], XT - 8, u), lerp(9.6, TGY - 6, u) + (pr() - 0.5) * 5, lerp(FARC[2], ZT, u) - 26 * Math.sin(Math.PI * u))); } }
const PL_SEG = 420, PL_RAD = 8;
const plGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(PLP), PL_SEG, 0.2, PL_RAD, false);
const plM = new THREE.MeshBasicMaterial({ color: 0xF7A600, toneMapped: false, fog: false, transparent: true });
const priceLine = new THREE.Mesh(plGeo, plM); priceLine.frustumCulled = false; scene.add(priceLine);
const PL_TIME = [T.turn + 0.25, T.trade2 + 0.35];
// days 11-365: a line of small markers from day 10 out to the target, rising one after another (S6)
const NM = 355, MK = [];
const mkM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 1, 0.9), new THREE.MeshBasicMaterial({ color: 0xFFF0C8, toneMapped: false, fog: false, transparent: true }), NM);
{ const q = new THREE.Matrix4(); for (let i = 0; i < NM; i++) { const u = (i + 1) / (NM + 1), x = lerp(FARC[0] + 6, XT - 7, u), z = lerp(FARC[2], ZT, u) - 26 * Math.sin(Math.PI * u), h = 2 + 4 * u; MK.push([x, z, h]); q.compose(new THREE.Vector3(x, h / 2, z), new THREE.Quaternion(), new THREE.Vector3(1 + u * 1.6, h, 1 + u * 1.6)); mkM.setMatrixAt(i, q); } }
mkM.count = 0; mkM.frustumCulled = false; scene.add(mkM);        // never culled: an InstancedMesh keeps the bounding sphere of the first frame it was drawn, which differed between render workers
const MK_TIME = [T.n365 - 0.25, T.days6 + 0.35];

// ───────────────────────── the people: you, a friend on the blanket, a couple and a jogger on the path, a child with a kite, a dog
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const PEOPLE = [];
function addPerson(x, z, ry, o = {}) {
  const you = !!o.you, lady = !you && (o.lady ?? R() < 0.45);
  const m = you ? person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 })
    : person({ robe: o.robe ?? TOPS[Math.floor(R() * TOPS.length)], skin: SKIN[Math.floor(R() * SKIN.length)], dress: lady, hair: lady ? HAIR[Math.floor(R() * HAIR.length)] : undefined, short: lady ? undefined : HAIR[Math.floor(R() * HAIR.length)], s: o.s ?? (0.94 + R() * 0.1) });
  if (you) m.material = YOU_MAT;
  const g = new THREE.Group(); g.add(m); g.position.set(x, o.y ?? 0, z); g.rotation.y = ry; scene.add(g);
  const p = { g, x, z, y: o.y ?? 0, ry, you, ph: R() * 6.28, walk: o.walk || null, sit: !!o.sit };
  if (o.phone) { const ph = new GB(); ph.box(0.05, 0.3, 0.17, 0x22262E, 0, 0, 0); p.phone = ph.mesh(); p.phone.position.set(0.36, 1.3, -0.1); p.phone.rotation.z = -0.25; g.add(p.phone);
    const scr = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.24, 0.13), new THREE.MeshBasicMaterial({ color: 0x7FD3FF, toneMapped: false })); scr.position.set(0.03, 0.01, 0); p.phone.add(scr); p.scr = scr; }
  PEOPLE.push(p); return p;
}
const YOU = addPerson(1.55, 0.95, -0.1, { you: 1, phone: 1 });
const FRIEND = addPerson(-0.35, 0.05, 0.15, { y: -0.4, sit: 1, robe: 0x2FA39A, lady: true });
const COUPLE = [addPerson(LX - 3.15, 4.4, Math.PI / 2, { walk: [-0.8, 4.4], robe: 0x3B6FB8 }), addPerson(LX - 2.65, 5.0, Math.PI / 2, { walk: [-0.8, 5.0], robe: 0xE8E2D0, lady: true })];
const JOGGER = addPerson(LX - 2.75, -5.2, -Math.PI / 2, { walk: [2.2, -5.2], robe: 0xD94F70 });
const KID = addPerson(3.0, -1.0, -0.3, { s: 0.68, robe: 0xF2B134 });
const BACKP = [addPerson(-9.2, 7.4, 0.3, { y: -0.4, sit: 1 }), addPerson(-8.4, 6.6, 0.9, { y: -0.4, sit: 1 }), addPerson(-7.0, -9.2, -0.6), addPerson(-15.5, -2.4, 0.1, { y: -0.4, sit: 1 })];
const WALKERS = [...COUPLE, JOGGER];
// the dog runs round the child; the kite flies over the water
const DOG = dog(0xB07A4E); scene.add(DOG);
const KITE = (() => { const g = new THREE.Group();
  const sh = new THREE.Shape(); sh.moveTo(0, 1.1); sh.lineTo(0.75, 0); sh.lineTo(0, -1.5); sh.lineTo(-0.75, 0); sh.closePath();
  const k1 = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshLambertMaterial({ color: 0xE8508A, side: THREE.DoubleSide })); g.add(k1);
  const sh2 = new THREE.Shape(); sh2.moveTo(0, 1.1); sh2.lineTo(0.75, 0); sh2.lineTo(0, 0); sh2.closePath();
  const k2 = new THREE.Mesh(new THREE.ShapeGeometry(sh2), new THREE.MeshLambertMaterial({ color: 0xF7D24A, side: THREE.DoubleSide })); k2.position.z = 0.01; g.add(k2);
  for (let i = 0; i < 4; i++) { const bw = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.2), new THREE.MeshLambertMaterial({ color: [0x3FA7E0, 0xF7D24A][i % 2], side: THREE.DoubleSide })); bw.position.set(0, -1.9 - i * 0.55, 0); bw.rotation.z = 0.5; g.add(bw); }
  g.visible = false; scene.add(g); return g; })();
const kiteStr = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.8 })); kiteStr.visible = false; scene.add(kiteStr);
// the parasol by the blanket (it tilts in the gust), and four napkins that fly off
const PARASOL = umbrella(1.0, 0xF2B134, 0xF6EFE2); PARASOL.position.set(-7.5, 0, 9.5); scene.add(PARASOL);
const NAPK = [...Array(4)].map((_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), new THREE.MeshLambertMaterial({ color: 0xFFFFFF, side: THREE.DoubleSide })); m.castShadow = true; scene.add(m); return { m, x: BX0 - 0.6 + i * 0.3, z: BZ0 + 0.2 - i * 0.2, k: i }; });
// your ring and glow
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false })); youRing.position.set(YOU.x, 0.07, YOU.z); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 16, 1.3); youLight.position.set(YOU.x - 1.2, 3.4, YOU.z + 0.5); scene.add(youLight);
// the coin that hops along the first days (S8): you -> day 1 ... day 5, a small wobble up or down each day
const COIN = (() => { const b = new GB(); b.cyl(0.9, 0.9, 0.18, 28, 0xE8B23A, 0, 0, 0); b.cyl(0.7, 0.7, 0.2, 28, 0xF7C74A, 0, 0, 0); const m = b.mesh(); m.castShadow = true; scene.add(m); return m; })();
const HOPS = [[YOU.x + 0.3, 2.6, YOU.z]]; { const hr = rng(6407); for (let i = 0; i < 5; i++) { const L = TL[i]; HOPS.push([L.x, L.y + L.s / 2 + 1.25 + (hr() - 0.5) * 0.9, L.z]); } }
const HOP_T = [T.coin8 - 0.1, ...[1, 2, 3, 4, 5].map(i => T.coin8 + 0.1 + i * 0.52)];

// ───────────────────────── camera path (spherical keys around a target; `dn`: degrees below the middle of the frame where the target sits)
const YT = [YOU.x, 1.35, YOU.z];
const MID = [TL[4].x, TL[4].y, TL[4].z];
const CAM = [
  { t: 0, tg: [3.5, 1.2, 1.0], d: 18, az: -99, el: 8, dn: 4.0 },                                    // frame 0: the picnic in the sun; days 1-5 near, days 6-10 far out, the far ones flipping
  { t: 1.45, tg: [3.9, 1.25, 1.1], d: 17.0, az: -99.6, el: 8, dn: 4.0, mv: 1 },
  { t: T.forecast1 + 0.1, tg: [50, 6.0, 12.5], d: 60, az: -101, el: 5.6, dn: 1.2, mv: 1 },            // the far row: day 10 keeps flipping
  { t: T.changes + 0.6, tg: [52, 6.0, 13], d: 58, az: -101.5, el: 5.6, dn: 1.2 },
  { t: T.look + 0.25, tg: [TL[8].x, TL[8].y, TL[8].z], d: 34, az: -103, el: 2.5, dn: 0.6, mv: 1 },      // days 8-10, close: day 10 flips again
  { t: T.turn + 0.15, tg: [TL[8].x, TL[8].y, TL[8].z], d: 32.5, az: -103.5, el: 2.5, dn: 0.6 },
  { t: T.turn + 1.75, tg: [XT, TGY, ZT], d: 330, az: -96, el: 1.2, dn: -4.2, mv: 1 },                  // the turn: a price line runs out to a target on the horizon
  { t: T.why - 0.05, tg: [XT, TGY, ZT], d: 322, az: -96, el: 1.2, dn: -4.2 },
  { t: T.why + 1.1, tg: [20, 3.0, 5.4], d: 34, az: -100, el: 6.5, dn: 2.6, mv: 1 },                    // both rows: the near days ticked, the far days a coin flip
  { t: T.half + 0.5, tg: [21, 3.0, 5.6], d: 33, az: -100.5, el: 6.5, dn: 2.6 },
  { t: T.adds + 0.15, tg: [30, 3.6, 6.5], d: 40, az: -101, el: 6, dn: 2.0, mv: 1 },                     // errors pile up, most on the far days
  { t: T.pile + 0.4, tg: [31, 3.6, 6.7], d: 39, az: -101.5, el: 6, dn: 2.0 },
  { t: T.n365 - 0.3, tg: [XT, TGY, ZT], d: 340, az: -97, el: 2.0, dn: -4.0, mv: 1 },                    // a year: 365 days out to the target
  { t: T.days6 + 0.4, tg: [XT, TGY, ZT], d: 332, az: -97, el: 2.0, dn: -4.0 },
  { t: T.rehook + 0.9, tg: [XT, TGY, ZT], d: 150, az: -100, el: 3.5, dn: -0.6, mv: 1 },                 // rehook: the target, with a chart; FACT
  { t: T.fact + 0.3, tg: [XT, TGY, ZT], d: 140, az: -100, el: 3.5, dn: -0.6 },
  { t: T.coin8 + 0.2, tg: [11, 3.0, 2.6], d: 20, az: -113, el: 9, dn: 2.6, mv: 1 },                    // a coin hops along the first days
  { t: T.normal + 0.5, tg: [16, 3.3, 5.0], d: 19, az: -117, el: 9, dn: 2.6, mv: 1 },
  { t: T.year9 + 0.6, tg: [150, 10, 26], d: 200, az: -100, el: 11, dn: -9, mv: 1 },                    // a year out: the panel over the lake
  { t: T.seven + 0.2, tg: [164, 10, 28], d: 184, az: -100.8, el: 11.4, dn: -9 },
  { t: T.b10 + 1.0, tg: [3.5, 1.2, 1.0], d: 18, az: -99, el: 8, dn: 4.0, mv: 1 },                      // back at the picnic, the way it began: day 10 rains; a year on one price
  { t: T.price10 + 0.2, tg: [3.9, 1.25, 1.1], d: 17.2, az: -99.4, el: 8, dn: 4.0 },
  { t: T.maybe2, tg: [5, 1.6, 1.3], d: 19, az: -99, el: 9, dn: 4.6, mv: 1 },                          // sunset: you look out; the far days fade into the haze
  { t: DUR + 0.4, tg: [5.6, 1.7, 1.4], d: 18.6, az: -98.6, el: 9.3, dn: 4.6 },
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
.pnl{width:940px;box-sizing:border-box;padding:28px 34px 24px;text-align:center;background:rgba(8,10,26,.95);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.pnl .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#FFD27A;}
.pnl svg.fan{display:block;margin:14px auto 0;overflow:visible;}
.pnl .row{display:flex;align-items:baseline;justify-content:center;gap:22px;margin-top:6px;}
.pnl .big1{font:800 104px/1 'JBM',monospace;letter-spacing:-3px;color:#FFC84A;}
.pnl .f{font:700 34px/1.2 'Figtree',sans-serif;color:#fff;text-align:left;}
.pnl .src{margin-top:14px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);}
.rec{font:800 30px/1 'Figtree',sans-serif;color:#fff;background:rgba(8,10,26,.86);border:2.5px solid #2FB86A;padding:14px 22px 13px;border-radius:16px;box-shadow:0 10px 28px rgba(5,7,20,.45);text-align:center;}
.rec small{display:block;margin-bottom:7px;font:700 19px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:rgba(255,255,255,.7);}
.rec b{font:800 44px/1 'JBM',monospace;color:#3BE08E;letter-spacing:-1px;}
.rec.bad{border-color:#F06A4A;} .rec.bad b{color:#FF8A6B;}
.tkt{font:800 26px/1 'Inter',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#1C1300;background:#F7A600;border:2px solid #F7A600;padding:12px 18px 11px;border-radius:12px;box-shadow:0 8px 24px rgba(5,7,20,.4);}
.tkt.dk{color:#fff;background:rgba(8,10,26,.84);border-color:rgba(255,225,160,.6);}
.tkt b{font:800 30px/1 'JBM',monospace;letter-spacing:0;}
` }));
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }      // screen positions are written as if there were no banner
const YMIN = SH ? 700 : 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));
const chunks = [];
{
  let clause = []; let si = 0;
  const flush = () => { const n = clause.length; if (!n) return; const k = Math.ceil(n / 3); let i = 0; for (let c = 0; c < k; c++) { const size = Math.ceil((n - i) / (k - c)); chunks.push({ ws: clause.slice(i, i + size) }); i += size; } clause = []; };
  for (const w of TIM.words) { if (w.si !== si) { flush(); si = w.si; } clause.push(w); if (/[.,?!:]$/.test(w.t)) flush(); }
  flush();
  chunks.forEach(c => { c.s = c.ws[0].s - 0.09; c.e = c.ws[c.ws.length - 1].e; });
  chunks[0].s = -1;
  chunks.forEach((c, i) => { const nx = chunks[i + 1]; c.hide = nx ? Math.min(nx.s, c.e + 0.5) : c.e + 0.8; });
}
const capEl = document.getElementById('cap'); let capIdx = -2; if (SH) capEl.style.top = (300 + SH) + 'px';
function updateCaption(t) {
  let idx = -1; for (let i = 0; i < chunks.length; i++) if (t >= chunks[i].s && t < chunks[i].hide) { idx = i; break; }
  if (idx !== capIdx) { capIdx = idx; capEl.innerHTML = idx < 0 ? '' : chunks[idx].ws.map(w => `<span class="w${w.kw ? ' kw' : ''}">${w.t.replace(/&/g, '&amp;')}</span>`).join(''); }
  if (idx < 0) return;
  const c = chunks[idx], spans = capEl.children, cover = idx === 0 && t < c.ws[0].s - 0.05;
  c.ws.forEach((w, i) => { const nx = c.ws[i + 1]; const st = cover ? 'cur' : t < w.s - 0.09 ? 'fut' : (nx && t >= nx.s - 0.05) ? 'said' : 'cur'; const cl = 'w' + (w.kw ? ' kw' : '') + (st === 'cur' ? '' : ' ' + st); if (spans[i].className !== cl) spans[i].className = cl; });
}
const mark = l => l.replace(/\*([^*]+)\*/g, '<em>$1</em>');
banEl = BAN ? mk('ban', (BAN.sub ? `<div class="s">${BAN.sub}</div>` : '') + `<div class="n">${BAN.lines.map(mark).join('\n')}</div>`) : null;
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', 'same forecast · your trades');
const youTag = mk('tag am', 'you');
const tenTag = mk('tag', 'day 10');
const rec5 = mk('rec', '<small>5 days out · right</small><b>9 in 10</b>'), rec10 = mk('rec bad', '<small>10 days out · right</small><b>½</b>');
const pileTag = mk('tkt dk', 'small errors · every day');
const daysTag = mk('tkt', '<b>365</b> days'), yearTag = mk('tag am', 'a year');
const rehookChip = mk('chip am', 'feels like a fact');
const coinTag = mk('tkt', '<b>±3%</b> a day');
const oneTag = mk('tkt', 'a year · <b>1</b> price');
// the panel on S9: seven coins, the same 3% a day, a year; the best target and its ±10% band; one lands in it
const FAN = (() => { const fr = rng(6408), ends = [0.839, 0.454, 0.21, 0, -0.21, -0.454, -0.839], N = 64, out = [];
  ends.forEach((e, i) => { let w = 0; const ws = [0]; for (let j = 1; j <= N; j++) { w += (fr() + fr() + fr() - 1.5) * 2 * 0.573 / Math.sqrt(N); ws.push(w); }
    out.push(ws.map((v, j) => v - (j / N) * (ws[N] - e))); }); return out; })();
const FX = j => 20 + j / 64 * 700, FY = v => 190 - v * 128;
const fanP = mk('pnl', `<div class="t">7 coins · each moves about 3% a day · one year</div>`
  + `<svg class="fan" width="860" height="380" viewBox="0 0 860 380">`
  + `<line x1="20" y1="190" x2="740" y2="190" stroke="rgba(255,255,255,.18)" stroke-width="2" stroke-dasharray="8 8"/>`
  + `<rect class="band" x="690" y="${FY(0.0953).toFixed(1)}" width="80" height="${(FY(-0.1054) - FY(0.0953)).toFixed(1)}" rx="6" fill="rgba(247,166,0,.28)" stroke="#F7A600" stroke-width="3"/>`
  + FAN.map((p, i) => `<path class="pth" pathLength="1" d="M${p.map((v, j) => FX(j).toFixed(1) + ',' + FY(v).toFixed(1)).join(' L')}" fill="none" stroke="${i === 3 ? '#FFC84A' : 'rgba(255,255,255,.62)'}" stroke-width="${i === 3 ? 6 : 4}" stroke-linejoin="round" stroke-dasharray="1" stroke-dashoffset="1"/>`).join('')
  + FAN.map((p, i) => `<circle class="end" cx="${FX(64).toFixed(1)}" cy="${FY(p[64]).toFixed(1)}" r="12" fill="${i === 3 ? '#F7A600' : '#9AA3B2'}" opacity="0"/>`).join('')
  + `<circle class="scan" cx="${FX(64).toFixed(1)}" cy="0" r="17" fill="none" stroke="#FFFFFF" stroke-width="3" opacity="0"/>`
  + `<circle class="ring" cx="${FX(64).toFixed(1)}" cy="${FY(0).toFixed(1)}" r="20" fill="none" stroke="#F7A600" stroke-width="4" opacity="0"/>`
  + `<text class="bl" x="782" y="${(FY(0) + 8).toFixed(1)}" fill="#FFC84A" font-family="JBM" font-weight="800" font-size="26">±10%</text>`
  + `<text class="tl" x="782" y="${(FY(0) - 30).toFixed(1)}" fill="#fff" font-family="Inter" font-weight="800" font-size="20" letter-spacing="2">TARGET</text>`
  + `<text x="20" y="372" fill="rgba(255,255,255,.7)" font-family="Inter" font-weight="700" font-size="22" letter-spacing="3">TODAY</text><text x="740" y="372" fill="rgba(255,255,255,.7)" font-family="Inter" font-weight="700" font-size="22" letter-spacing="3" text-anchor="end">A YEAR</text></svg>`
  + `<div class="row"><span class="big1">1 in 7</span><span class="f">lands within 10%<br>of the best target</span></div>`
  + `<div class="src">our maths (odds.py): 3% a day, no trend · exact 13.9%</div>`);
const fScan = fanP.querySelector('.scan'), fPaths = [...fanP.querySelectorAll('.pth')], fEnds = [...fanP.querySelectorAll('.end')], fRing = fanP.querySelector('.ring'), fBand = fanP.querySelector('.band'), fBl = fanP.querySelector('.bl'), fTl = fanP.querySelector('.tl'), fRow = fanP.querySelector('.row'), fSrc = fanP.querySelector('.src');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = "Forecasts: NOAA (5 days right about 90%, 10 days about half); Lorenz 1961 (APS News, MIT Tech Review). Target:\nour maths (odds.py), a coin moving 3% a day, no trend. The park, the people and the charts are made up. Not advice.";
const setHTML = (e, s) => { if (e.innerHTML !== s) e.innerHTML = s; };

function updateUI(t) {
  updateCaption(t);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  { const p = proj(YOU.x, 2.0, YOU.z); putW(youTag, p, Math.max(win(t, -1, T.ten1, 0.01, 0.2), win(t, T.look - 0.2, T.turn + 0.3, 0.2, 0.2), win(t, T.b10 + 0.6, T.but10, 0.25, 0.2)), 1); }
  { const L = TL[9], p = proj(L.x, L.y + L.s / 2 + 0.9, L.z), on = p[0] > 80 && p[0] < 1000 && p[1] > 600 && p[1] < 1500 ? 1 : 0; putW(tenTag, p, on * Math.max(win(t, T.ten1, T.look - 0.3, 0.2, 0.2), win(t, T.ten10 - 0.05, T.but10 + 0.2, 0.2, 0.2)), 1, 700); }
  put(chipA, W / 2, 472, win(t, T.same, T.why - 0.1, 0.2, 0.2), pop(t, T.same));
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.why + 0.1, T.b4 + 0.2, 'the tiles: day 1 to day 10'], [T.year6 - 0.1, T.n365 - 0.25, 'a price target · a year out'], [T.b8 + 0.1, T.coin8 + 0.2, 'say, a coin']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setHTML(chip, ct); put(chip, W / 2, 472, co, cp);
  // the tiles' record (S4)
  { const L = TL[4], p = proj(L.x, L.y - L.s / 2 - 0.7, L.z); putW(rec5, p, win(t, T.nine - 0.05, T.b5 + 0.3, 0.2, 0.25), pop(t, T.nine - 0.05), 700); }
  { const L = TL[9], p = proj(L.x, L.y - L.s / 2 - 1.2, L.z); putW(rec10, p, win(t, T.half - 0.05, T.b5 + 0.3, 0.2, 0.25), pop(t, T.half - 0.05), 700); }
  { const p = proj(FARC[0], FARC[1] + 3.4, FARC[2]); putW(pileTag, p, win(t, T.small - 0.1, T.b6 - 0.05, 0.2, 0.25), pop(t, T.small - 0.1), 700); }
  // 365 days and the target
  { const u = seg(t, MK_TIME[0], MK_TIME[1]), i = Math.min(NM - 1, Math.floor(u * NM)), m = MK[i], p = proj(m[0], m[2] + 3.5, m[1]); putW(daysTag, p, win(t, T.n365 - 0.15, T.rehook + 0.2, 0.2, 0.25), pop(t, T.n365 - 0.15), 700); }
  { const p = proj(XT, TGY + TGH / 2 + 3, ZT); putW(yearTag, p, win(t, T.year6, T.rehook + 0.3, 0.2, 0.25), pop(t, T.year6), 700); }
  put(rehookChip, W / 2, 412, win(t, T.chart7 - 0.15, T.b8 - 0.1, 0.18, 0.2), pop(t, T.chart7 - 0.15));
  // the coin's moves
  { const p = proj(COIN.position.x, COIN.position.y + 1.6, COIN.position.z); putW(coinTag, p, win(t, T.pct3 - 0.1, T.b9 - 0.05, 0.2, 0.25), pop(t, T.pct3 - 0.1), 700); }
  // the fan panel
  { const o = win(t, T.year9 - 0.05, T.b10 + 0.15, 0.25, 0.3);
    fPaths.forEach((e, i) => { const u = eo(seg(t, T.year9 + 0.15 + i * 0.05, T.lands - 0.05 + i * 0.03)); e.setAttribute('stroke-dashoffset', (1 - u).toFixed(4)); e.style.opacity = (i === 3 || t < T.only ? 1 : 0.55).toFixed(2); });
    const su = seg(t, T.pct10 + 0.1, T.only - 0.05), sy = lerp(FY(0.839), FY(-0.839), su);
    fScan.setAttribute('cy', sy.toFixed(1)); fScan.setAttribute('opacity', (su > 0 && su < 1 ? 0.9 : 0).toFixed(2));
    fEnds.forEach((e, i) => { e.setAttribute('opacity', (seg(t, T.lands + 0.05 + i * 0.03, T.lands + 0.2 + i * 0.03) * (i === 3 || t < T.only ? 1 : 0.6)).toFixed(2));
      const near = su > 0 && su < 1 ? c01(1 - Math.abs(FY(FAN[i][64]) - sy) / 26) : 0; e.setAttribute('r', (12 + 6 * near).toFixed(1)); });
    fBand.style.opacity = seg(t, T.target9 - 0.05, T.target9 + 0.2).toFixed(2); fTl.setAttribute('opacity', seg(t, T.target9, T.target9 + 0.2).toFixed(2)); fBl.setAttribute('opacity', seg(t, T.pct10 - 0.05, T.pct10 + 0.2).toFixed(2));
    { const k = seg(t, T.one9 - 0.05, T.one9 + 0.9); fRing.setAttribute('opacity', (t > T.one9 - 0.05 ? 1 - 0.6 * ((k * 2) % 1) : 0).toFixed(2)); fRing.setAttribute('r', (16 + 14 * ((k * 2) % 1)).toFixed(1)); }
    fRow.style.opacity = seg(t, T.one9 - 0.05, T.one9 + 0.2).toFixed(2); fRow.style.transform = `scale(${pop(t, T.one9 - 0.05).toFixed(3)})`; fSrc.style.opacity = seg(t, T.year9 + 0.2, T.year9 + 0.6).toFixed(2);
    put(fanP, W / 2, 560, o, pop(t, T.year9 - 0.05), '-50%', '0%'); }
  { const p = proj(YOU.x, 2.3, YOU.z); putW(oneTag, p, win(t, T.year10 - 0.1, T.maybe1 - 0.1, 0.2, 0.25), pop(t, T.year10 - 0.1), 700); }
  // the end
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 760, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
const _q = new THREE.Vector3();
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  lakeM.color.setRGB(lerp(0.243, 0.42, night * 1.6), lerp(0.604, 0.42, night * 1.6), lerp(0.796, 0.62, night * 1.6));
  // the tiles: draw, flip when the weather changes
  for (const L of TL) {
    drawTile(L, t);
    let sq = 1; for (const e of EV[L.k - 1]) { const d = Math.abs(t - e[0]); if (e[0] > 0 && d < 0.14) sq = Math.min(sq, d / 0.14); }
    if (t >= T.priceMode + (L.k - 1) * 0.06 - 0.14 && t < T.priceMode + (L.k - 1) * 0.06 + 0.14) sq = Math.min(sq, Math.abs(t - T.priceMode - (L.k - 1) * 0.06) / 0.14);
    if (Math.abs(t - T.b10 - 0.2) < 0.14) sq = Math.min(sq, Math.abs(t - T.b10 - 0.2) / 0.14);
    L.g.scale.set(Math.max(0.02, sq), 1, 1);
    const fade = 1 - 0.75 * seg(t, T.maybe1 + (L.k - 1) * 0.12, T.far + 0.3 + (L.k - 1) * 0.12) * c01((L.k - 4) / 6);
    L.face.material.opacity = fade; L.face.material.transparent = fade < 0.999;
  }
  // the storm cloud and lightning over day 10
  { const o = win(t, T.beat2 - 0.1, T.changes, 0.25, 0.5), o2 = win(t, T.look - 0.1, T.why, 0.2, 0.5), o3 = win(t, T.ten10 - 0.1, T.maybe1, 0.2, 0.6), sc = Math.max(o, o2, o3);
    STORM.visible = sc > 0.01; STORM.scale.setScalar(Math.max(0.01, sc * 0.7)); STORM.position.x = TL[9].x + 12 + Math.sin(t * 0.7) * 0.8;
    let fl = 0; for (const b of BOLTS) if (t >= b && t < b + 0.16) fl = 1; BOLT.visible = fl > 0 && sc > 0.5; flashL.intensity = fl * 60; }
  // the piles of errors
  for (const p of PILES) { const u = seg(t, p.td, p.td + 0.18), gone = seg(t, T.priceMode - 0.3, T.priceMode); p.m.visible = t >= p.td && gone < 1; const k = Math.max(0.001, p.cs * back(u) * (1 - gone)); p.m.scale.set(k, k, k * 0.35); }
  // the price line, the markers, the target
  { const u = seg(t, PL_TIME[0], PL_TIME[1]); plGeo.setDrawRange(0, Math.floor(eio(u) * PL_SEG) * PL_RAD * 6); priceLine.visible = u > 0;
    plM.opacity = (0.95 - 0.83 * win(t, T.why + 0.3, T.b6, 0.4, 0.4)) * (1 - seg(t, T.b8 - 0.2, T.b8 + 0.3)); priceLine.visible = u > 0 && t < T.b8 + 0.35; }
  mkM.count = Math.floor(eio(seg(t, MK_TIME[0], MK_TIME[1])) * NM); mkM.material.opacity = 1 - seg(t, T.b10, T.b10 + 0.8); mkM.visible = mkM.count > 0 && mkM.material.opacity > 0.01;
  { const show = t >= PL_TIME[1] - 0.5; tgtG.visible = show; const k = show ? back(seg(t, PL_TIME[1] - 0.5, PL_TIME[1] - 0.1)) : 0, kr = 1 + 0.18 * win(t, T.chart7 - 0.1, T.b8, 0.4, 0.5);
    tgtG.scale.setScalar(Math.max(0.01, k * kr)); drawTarget(t); const fo = Math.max(1 - win(t, T.why + 0.6, T.b6 - 0.2, 0.4, 0.4) - win(t, T.b8, T.b10 + 0.4, 0.4, 0.6), 0) + 0 * 0; const fe = t > T.b10 ? 0 : fo; tgtM.opacity = fe; tgtPostM.opacity = fe; tgtG.visible = tgtG.visible && fe > 0.01; }
  // people: a little life; walkers walk; your phone is up while you check the forecast
  for (const p of PEOPLE) {
    let x = p.x, z = p.z;
    if (p.walk) { z = p.walk[1] + p.walk[0] * t; }
    p.g.position.set(x, p.y + (p.walk ? Math.abs(Math.sin(t * (p === JOGGER ? 9 : 5.5) + p.ph)) * (p === JOGGER ? 0.09 : 0.04) : Math.abs(Math.sin(t * 2.2 + p.ph)) * 0.02), z);
    p.g.children[0].rotation.z = p.walk ? 0.06 * Math.sin(t * 5.5 + p.ph) : -0.04 * Math.sin(t * 1.6 + p.ph);
  }
  if (YOU.phone) { const up = Math.max(win(t, -1, T.turn + 0.2, 0.01, 0.3), win(t, T.b10 + 0.3, DUR + 1, 0.3, 0.3)); YOU.phone.position.y = lerp(0.86, 1.32, up); YOU.phone.position.x = lerp(0.22, 0.36, up); YOU.phone.visible = true; }
  KID.g.rotation.y = -0.5 + 0.25 * Math.sin(t * 0.8);
  // the dog runs round the child
  { const a = t * 1.9; DOG.position.set(KID.x + 0.4 + 1.7 * Math.cos(a), Math.abs(Math.sin(t * 9)) * 0.06, KID.z + 1.7 * Math.sin(a)); DOG.rotation.y = -a - Math.PI / 2 + Math.PI; }
  // the kite (it dips in the gust)
  { const g = win(t, T.beat2 - 0.05, T.beat2 + 1.3, 0.15, 0.6), kx = 13 + 1.6 * Math.sin(t * 0.7), ky = 13 + 1.2 * Math.sin(t * 1.1) - 4 * g, kz = -2.5 + 1.2 * Math.cos(t * 0.6) + 3 * g;
    KITE.position.set(kx, ky, kz); KITE.rotation.set(0, -Math.PI / 2 + 0.4, 0.25 * Math.sin(t * 1.7) + 0.9 * g * Math.sin(t * 14));
    const a = kiteStr.geometry.attributes.position; a.setXYZ(0, KID.x + 0.25, 1.05, KID.z + 0.2); a.setXYZ(1, kx, ky - 0.4, kz); a.needsUpdate = true; }
  // the gust: the parasol rocks, the napkins fly off toward the lake
  { const g = win(t, T.beat2 - 0.05, T.beat2 + 1.6, 0.1, 0.8); PARASOL.rotation.set(0.28 * g * Math.sin(t * 9), 0, -0.22 * g + 0.02 * Math.sin(t * 1.3));
    for (const n of NAPK) { const u = seg(t, T.beat2 + n.k * 0.07, T.beat2 + 2.6 + n.k * 0.07); n.m.position.set(n.x + 9 * u + 1.2 * n.k * u, 0.06 + 3.2 * Math.sin(Math.PI * Math.min(1, u * 1.2)) * (1 - 0.2 * n.k), n.z - 2.5 * u * (n.k % 2 ? 1 : -0.6)); n.m.rotation.set(-Math.PI / 2 + u * 9 * (1 + n.k * 0.3), u * 5, u * 7); n.m.visible = u < 0.98; } }
  // the coin hops along the first days
  { const o = win(t, HOP_T[0], T.b9 + 0.1, 0.15, 0.3); COIN.visible = o > 0.01; COIN.scale.setScalar(Math.max(0.01, o));
    let i = 0; while (i < HOP_T.length - 2 && t >= HOP_T[i + 1]) i++; const a = HOPS[i], b = HOPS[i + 1], u = seg(t, HOP_T[i], HOP_T[i + 1]);
    COIN.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u) + 2.2 * Math.sin(Math.PI * u), lerp(a[2], b[2], u)); COIN.rotation.set(Math.PI / 2, t * 4, 0); }
  // clouds drift
  for (const [m, x0, sp] of CLOUDS) m.position.x = x0 - t * sp;
  YOU_MAT.emissiveIntensity = 0.12 + 0.4 * night; youLight.intensity = 10 * night;
  youRing.scale.setScalar(1.2 + 0.08 * Math.sin(t * 5));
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
  const boxes = [];
  for (const L of TL) { boxes.push([L.x - L.s / 2 - 0.2, L.x + L.s / 2 + 0.2, L.z - L.s / 2 - 0.2, L.z + L.s / 2 + 0.2, L.y - L.s / 2 - 0.2, L.y + L.s / 2 + 0.2, 'tile ' + L.k]); boxes.push([L.x - 0.6, L.x + 0.6, L.z - 0.6, L.z + 0.6, 0, L.y, 'post ' + L.k]); }
  for (const p of PEOPLE) if (!p.walk) boxes.push([p.x - 0.35, p.x + 0.35, p.z - 0.35, p.z + 0.35, 0, 1.9, p.you ? 'you' : 'person']);
  for (const [x, z, h] of TREES) boxes.push([x - 2.2, x + 2.2, z - 2.2, z + 2.2, 0, h + 1, 'tree']);
  boxes.push([XT - TGW / 2 - 1, XT + TGW / 2 + 1, ZT - TGW / 2 - 1, ZT + TGW / 2 + 1, 0, TGY + TGH / 2 + 1, 'target']);
  boxes.push([PARASOL.position.x - 1.7, PARASOL.position.x + 1.7, PARASOL.position.z - 1.7, PARASOL.position.z + 1.7, 0, 3.2, 'parasol']);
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
  flips: FLIPS.filter(x => x > 0 && x < DUR).map(r3), bolts: BOLTS.map(r3), drops: DROPS.map(r3), hops: HOP_T.slice(1).map(r3),
  line: PL_TIME.map(r3), markers: MK_TIME.map(r3), price: r3(T.priceMode),
  sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '900 92px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '800 30px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '900 40px Figtree', '800 40px JBM'].map(f => document.fonts.load(f)))).then(() => { for (const L of TL) L.key = ''; tgtKey = ''; fitHook(); renderAt(0); window.__ready = true; });
