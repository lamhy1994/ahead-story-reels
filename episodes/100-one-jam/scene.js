// One Jam — episode 100 (turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a new road out of town (x runs east along it) and the old road that winds north from the same junction.
// Frame 0: a jam on the new road (a lorry broken down at the front, drivers out of their cars, people on the pavements) and you, the amber
// car, already half way through a U-turn. At 1.5 s the lorry pulls away and the jam clears behind you. You join the queue on the old road.
// At the turn the new road's centre dashes rise into a chart that dips first and climbs after, with your U-turn at the dip. Ten drivers try
// the new road on their day one; three meet a jam and turn back. A barrier drops on the new road: never again. Your old road lights its days:
// lucky once, slow after (you find out); the new road behind the barrier stays "slow?" for ever. A chart panel: a strategy that wins 6 in 10
// falls behind at some point 2 times in 3, and quitting there throws the good ones away. At sunset the barrier lifts and you take the new road.
import * as THREE from 'three';
import { SKIN, MAT, rng, GB, person, bushTree, house, tower, lamp, car, WIN_LIT } from './kit.js';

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
const R = rng(20261227);
const OPEN = Object.assign({ words: 'command', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const SH = 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                // the second event: the lorry pulls away and the jam clears, just after you turned back
  road1: wt(1, 'road') - 0.1, jam1: wt(1, 'jam') - 0.1,
  turn: S(2) - 0.05, uturn: wt(2, 'U-turn') - 0.1, trading: wt(2, 'trading') - 0.1,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, faster4: wt(4, 'faster') - 0.1, seven: wt(4, 'seven') - 0.1, jams4: wt(4, 'jams') - 0.1, day4: wt(4, 'day') - 0.1, three4: wt(4, 'three') - 0.1, ten4: wt(4, 'ten', 1) - 0.1,
  b5: S(5) - 0.05, back5: wt(5, 'back') - 0.1, never5: wt(5, 'never') - 0.1, wrong5: wt(5, 'wrong') - 0.1,
  rehook: S(6) - 0.05, mistakes: wt(6, 'mistakes') - 0.1, fixed: wt(6, 'fixed') - 0.1, way6: wt(6, 'way') - 0.1,
  b7: S(7) - 0.05, slow7: wt(7, 'slow') - 0.1, fast7: wt(7, 'fast') - 0.1, find7: wt(7, 'find') - 0.1,
  b8: S(8) - 0.05, fast8: wt(8, 'fast') - 0.1, slow8: wt(8, 'slow') - 0.1, never8: wt(8, 'never') - 0.1, will8: wt(8, 'will') - 0.1,
  b9: S(9) - 0.05, strat9: wt(9, 'strategy') - 0.1, six: wt(9, 'six') - 0.1, falls: wt(9, 'falls') - 0.1, behind9: wt(9, 'behind') - 0.1, point9: wt(9, 'point') - 0.1, two9: wt(9, 'two') - 0.1, three9: wt(9, 'three') - 0.1,
  b10: S(10) - 0.05, quit: wt(10, 'Quit') - 0.1, throw10: wt(10, 'throw') - 0.1, good10: wt(10, 'good') - 0.1, away: wt(10, 'away') - 0.1,
  b11: S(11) - 0.05, jam11: wt(11, 'jam') - 0.1, slow11: wt(11, 'slow') - 0.1, one11: wt(11, 'One', 1) - 0.1, run11: wt(11, 'run') - 0.1, strat11: wt(11, 'strategy') - 0.1,
  b12: S(12) - 0.05, maybe1: wt(12, 'Maybe', 0) - 0.1, road12: wt(12, 'road') - 0.1, maybe2: wt(12, 'Maybe', 1) - 0.1, met: wt(12, 'met') - 0.1, day12: wt(12, 'day') - 0.1,
  end: E(12),
};
T.use = T.end + 0.3;
T.barDown = T.back5 + 0.05; T.barUp = T.maybe1 + 0.1;         // the barrier on the new road: down on "turn back", up on the first "maybe"
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 160, 900);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.5, 3000);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 900; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 238, 52, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.3, 0xE8D2B0, 0xC08A55, 1.6, 0, 0.1, 262, 30, 0xFFE0A0, 44),
  SUNSET: P(0x3A3F86, 0xE58A7A, 0xFFBE6E, 0xF2A877, 0xFFA060, 3.1, 0xC8A8C8, 0x9A6A50, 1.5, 0.05, 0.35, 268, 15, 0xFFB868, 50),
};
// one day on the roads: a bright morning when you turn back, golden while you sit on the old road, sunset when you try the new road again
const SKY = [[0, 'DAY'], [T.rehook - 0.2, 'DAY'], [T.b7 + 0.6, 'GOLDEN'], [T.b11 + 0.5, 'GOLDEN'], [T.b12 + 0.6, 'SUNSET'], [DUR + 1, 'SUNSET']];
const sky = {};
function skyAt(t) {
  let i = 0; while (i < SKY.length - 2 && t >= SKY[i + 1][0]) i++;
  const a = PRE[SKY[i][1]], b = PRE[SKY[i + 1][1]], u = sm(SKY[i][0], SKY[i + 1][0], t);
  for (const k in a) sky[k] = Array.isArray(a[k]) ? [lerp(a[k][0], b[k][0], u), lerp(a[k][1], b[k][1], u), lerp(a[k][2], b[k][2], u)] : lerp(a[k], b[k], u);
  return sky;
}
const domeG = new THREE.SphereGeometry(2400, 24, 14); domeG.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(domeG.attributes.position.count * 3), 3));
const dome = new THREE.Mesh(domeG, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false })); dome.renderOrder = -10; scene.add(dome);
function paintSky(s) {
  const p = domeG.attributes.position, c = domeG.attributes.color;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 2400; let r, g, b;
    if (y <= 0) { r = s.hor[0]; g = s.hor[1]; b = s.hor[2]; }
    else if (y < 0.25) { const u = y / 0.25; r = lerp(s.hor[0], s.mid[0], u); g = lerp(s.hor[1], s.mid[1], u); b = lerp(s.hor[2], s.mid[2], u); }
    else { const u = Math.min(1, (y - 0.25) / 0.6); r = lerp(s.mid[0], s.top[0], u); g = lerp(s.mid[1], s.top[1], u); b = lerp(s.mid[2], s.top[2], u); }
    c.setXYZ(i, r, g, b);
  }
  c.needsUpdate = true;
}
const starG = new THREE.BufferGeometry(); { const a = []; for (let i = 0; i < 500; i++) { const u = R(), th = R() * Math.PI * 2, y = 0.04 + 0.96 * u, r = Math.sqrt(1 - y * y); a.push(r * Math.cos(th) * 2200, y * 2200, r * Math.sin(th) * 2200); } starG.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); }
const starM = new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false, toneMapped: false });
const stars = new THREE.Points(starG, starM); scene.add(stars);
function radial(inner, outer) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
const GLOWTX = radial('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)');
const orbM = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false, depthWrite: false });
const orb = new THREE.Mesh(new THREE.CircleGeometry(1, 28), orbM); scene.add(orb);
const haloM = new THREE.MeshBasicMaterial({ map: radial('rgba(255,255,255,0.55)', 'rgba(255,255,255,0)'), transparent: true, fog: false, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending });
const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), haloM); scene.add(halo);

// ───────────────────────── paths (rounded corners) for the old road and for cars
function norm(v) { const l = Math.hypot(v[0], v[1]); return [v[0] / l, v[1] / l]; }
function buildPath(pts, r) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i], a = pts[i - 1], c = pts[i + 1], d0 = norm([p[0] - a[0], p[1] - a[1]]), d1 = norm([c[0] - p[0], c[1] - p[1]]);
    const A = [p[0] - d0[0] * r, p[1] - d0[1] * r], B = [p[0] + d1[0] * r, p[1] + d1[1] * r];
    for (let k = 0; k <= 12; k++) { const u = k / 12, w0 = (1 - u) * (1 - u), w1 = 2 * u * (1 - u), w2 = u * u; out.push([w0 * A[0] + w1 * p[0] + w2 * B[0], w0 * A[1] + w1 * p[1] + w2 * B[1]]); }
  }
  out.push(pts[pts.length - 1]);
  const cum = [0]; for (let i = 1; i < out.length; i++) cum.push(cum[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  return { pts: out, cum, len: cum[cum.length - 1] };
}
function along(path, s) {            // [x, z, heading] at distance s; heading h means direction (cos h, sin h) in (x, z)
  const { pts, cum } = path; s = Math.max(0, Math.min(path.len - 1e-6, s)); let lo = 0, hi = cum.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= s) lo = m; else hi = m; }
  const u = (s - cum[lo]) / (cum[hi] - cum[lo] || 1), a = pts[lo], b = pts[hi];
  return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[1] - a[1], b[0] - a[0])];
}
// traffic keeps left: the lane is the centre line moved to the left of the direction of travel, left = (dz, -dx)
const laneAt = (path, s, off = 2.2) => { const [x, z, h] = along(path, s); return [x + Math.sin(h) * off, z - Math.cos(h) * off, h]; };

// ───────────────────────── the place. x east, z south. The new road (12 m) along z = 0: eastbound lane z -2.6 (north half), westbound z +2.6.
// The junction at x = 0. The old road leaves it northwards and winds away; its northbound lane is on its west side.
const ZE = -2.6, ZW = 2.6;
const ASP = 0x4F545E, PAVE = 0xDCD5C6, LINE = 0xF4F1EA;
const ground = new THREE.Mesh(new THREE.PlaneGeometry(5000, 5000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xA2C27C })); ground.receiveShadow = true; scene.add(ground);
const OLD = buildPath([[0, -6], [0, -34], [-18, -62], [-8, -96], [-36, -130], [-24, -170], [-54, -212], [-46, -268], [-78, -336], [-72, -430]], 14);
const world = new GB();
world.box(660, 0.06, 12, ASP, 240, 0.03, 0);                                                       // the new road, x -90 .. 570
for (const z of [-5.55, 5.55]) world.box(660, 0.02, 0.16, LINE, 240, 0.07, z);
world.box(82, 0.14, 3.6, PAVE, -48, 0.07, -8.0); world.box(552, 0.14, 3.6, PAVE, 290, 0.07, -8.0); world.box(660, 0.14, 3.6, PAVE, 240, 0.07, 8.0);   // pavements (a gap for the old road)
for (let x = -88; x < 568; x += 4.2) { if (x < -7 || x > 14) world.box(0.06, 0.02, 3.4, 0xC9C1B0, x, 0.145, -8.0); world.box(0.06, 0.02, 3.4, 0xC9C1B0, x, 0.145, 8.0); }
for (let k = 0; k < 7; k++) world.box(0.9, 0.02, 4.4, LINE, -10.5 + k * 1.05, 0.072, -2.9);        // a zebra crossing west of the junction (eastbound half)
for (let k = 0; k < 7; k++) world.box(0.9, 0.02, 4.4, LINE, -10.5 + k * 1.05, 0.072, 2.9);
scene.add(world.mesh());
// the old road: a ribbon along its path (a pale verge under the asphalt), and its centre dashes (below, with the new road's)
function ribbonGeo(path, half, y) {
  const Pp = path.pts, N = Pp.length, Lf = [], Rt = [];
  for (let i = 0; i < N; i++) { const a = Pp[Math.max(0, i - 1)], b = Pp[Math.min(N - 1, i + 1)], d = norm([b[0] - a[0], b[1] - a[1]]); Lf.push([Pp[i][0] + d[1] * half, Pp[i][1] - d[0] * half]); Rt.push([Pp[i][0] - d[1] * half, Pp[i][1] + d[0] * half]); }
  const pos = [];
  for (let i = 0; i < N - 1; i++) { const a = Lf[i], b = Rt[i], c = Rt[i + 1], e = Lf[i + 1]; pos.push(a[0], y, a[1], c[0], y, c[1], b[0], y, b[1], a[0], y, a[1], e[0], y, e[1], c[0], y, c[1]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
}
{ const v = new THREE.Mesh(ribbonGeo(OLD, 6.4, 0.035), new THREE.MeshLambertMaterial({ color: 0xD8CFB8, side: THREE.DoubleSide })); v.receiveShadow = true; scene.add(v);
  const a = new THREE.Mesh(ribbonGeo(OLD, 4.6, 0.05), new THREE.MeshLambertMaterial({ color: ASP, side: THREE.DoubleSide })); a.receiveShadow = true; scene.add(a); }
// houses on both sides of the new road (north row leaves the old road's mouth free), towers far to the south, trees, lamps
const SOLIDS = [];                                                     // [x0, x1, z0, z1, h] for the camera check
const HPAL = [0xB8644A, 0xC98556, 0xD9A45F, 0x9C6B5A, 0xE6D3B0, 0x8FA6B8, 0xC7B79A, 0xD98A6A];
{ const hr = rng(31);
  for (const side of [-1, 1]) for (let x = -86; x < 330; ) { const w = 8 + hr() * 4, h = 5.0 + hr() * 3.4, d = 9; if (side < 0 && x + w > -15 && x < 20) { x = 20; continue; }
    const m = house(w, h, d, { rand: hr, color: HPAL[Math.floor(hr() * HPAL.length)], front: side < 0 ? 1 : -1, shop: hr() < 0.45 }); m.position.set(x + w / 2, 0, side * 16.8); scene.add(m); SOLIDS.push([x, x + w, side * 16.8 - 4.5, side * 16.8 + 4.5, h + 3]); x += w + 1.4 + hr() * 1.2; }
  const TPAL = [[0xE8E1D2, 0x6F8FA8], [0xD9C9B0, 0x5E7F9A], [0xC9D3D9, 0x4E6E8A], [0xE3D0B8, 0x7A8F9F], [0xD6D9DD, 0x55708C]];
  const TW = (x, z, w, d, h) => { const pal = TPAL[Math.floor(hr() * TPAL.length)]; const g = tower(w, h, d, { rand: hr, color: pal[0], glass: pal[1], floor: 3.4, litP: 0.55 }); g.position.set(x, 0, z); scene.add(g); SOLIDS.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2, h + 4]); };
  for (let k = 0; k < 18; k++) TW(-120 + k * 24 + hr() * 6, 62 + hr() * 40, 13 + hr() * 8, 13 + hr() * 6, 18 + hr() * 34);
  for (let k = 0; k < 8; k++) TW(60 + k * 26 + hr() * 6, -60 - hr() * 30, 12 + hr() * 6, 12 + hr() * 6, 14 + hr() * 16); }
const LAMP_GLOW = [];
for (let x = -80; x < 320; x += 26) for (const zs of [-1, 1]) { if (zs < 0 && x > -12 && x < 16) continue;
  const m = lamp(6.2); m.position.set(x + (zs > 0 ? 13 : 0), 0, zs * 10.4); m.rotation.y = zs > 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(m);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWTX, color: 0xFFD9A0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); sp.position.set(x + (zs > 0 ? 13 : 0), 6.05, zs * 10.4 - zs * 1.25); sp.scale.setScalar(5); scene.add(sp); LAMP_GLOW.push(sp); }
{ const tr = rng(5);
  for (let k = 0; k < 46; k++) { const x = -84 + k * 9 + tr() * 3; if (x > -14 && x < 18) continue; const m = bushTree(4.0 + tr() * 2.4, tr); m.position.set(x, 0, -11.6 - tr() * 0.6); scene.add(m); }
  for (let k = 0; k < 46; k++) { const m = bushTree(4.0 + tr() * 2.4, tr); m.position.set(-84 + k * 9 + tr() * 3, 0, 11.8 + tr() * 0.6); scene.add(m); }
  for (let s = 14; s < 420; s += 7.5 + tr() * 5) for (const sd of [-1, 1]) { if (tr() < 0.35) continue; const [x, z, h] = along(OLD, s), off = sd * (8.5 + tr() * 6); const m = bushTree(4.2 + tr() * 2.6, tr); m.position.set(x + Math.sin(h) * off, 0, z - Math.cos(h) * off); scene.add(m); }
  for (let k = 0; k < 40; k++) { const x = -150 + tr() * 140, z = -40 - tr() * 260; if (Math.abs(x - along(OLD, Math.max(0, -z - 6))[0]) < 14) continue; const m = bushTree(4 + tr() * 3, tr); m.position.set(x, 0, z); scene.add(m); } }

// ───────────────────────── the centre dashes: every dash is a day on that road (white; green when that day was quick, red when it jammed)
const DASH_G = new THREE.BoxGeometry(3.0, 0.05, 0.28);
const NEW_N = 70, NEWX = k => 16 + 6 * k;                              // new road dashes at x 16 .. 430 (east of the junction)
const OLD_N = 48, OLDS = k => 15 + 5.5 * k;                              // old road dashes along its path from 12 m
const dashM = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
const dashI = new THREE.InstancedMesh(DASH_G, dashM, NEW_N + OLD_N + 12); dashI.frustumCulled = false; scene.add(dashI);
const _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _c = new THREE.Color(), _e = new THREE.Euler();
const DASH = [];
for (let k = 0; k < 12; k++) DASH.push({ x: -86 + k * 6, z: 0, h: 0, road: 'west', k });      // the new road west of the junction (never lit)
for (let k = 0; k < NEW_N; k++) DASH.push({ x: NEWX(k), z: 0, h: 0, road: 'new', k });
for (let k = 0; k < OLD_N; k++) { const [x, z, h] = along(OLD, OLDS(k)); DASH.push({ x, z, h, road: 'old', k }); }
const GREEN = new THREE.Color(0x2FD27F), RED = new THREE.Color(0xFF5A4E), WHITE = new THREE.Color(0xF4F1EA), AMB = new THREE.Color(0xF7A600);
// new road: S4 lights ten days (7 quick, 3 jammed); S5 onwards (behind the barrier) every day lights green, one after another
const DAYS10 = 'GRGGRGGRGG';                                           // ten days on a road that is quicker seven days in ten
// old road: your days on it. S7: day one was quick (green), then the jams (red) light one after another
const OLDDAYS = 'GRRGRRRRGRRR';
const OLDLIT = k => k < OLDDAYS.length ? [k === 0 ? T.slow7 : T.fast7 + 0.3 + (k - 1) * 0.1, OLDDAYS[k]] : [999, 'G'];
function updateDashes(t) {
  const flowGreen = seg(t, T.b5, T.b5 + 0.4);
  DASH.forEach((d, i) => {
    _p.set(d.x, 0.075, d.z); _q.setFromEuler(_e.set(0, -d.h, 0)); let sc = 1; _c.copy(WHITE);
    if (d.road === 'new') {
      let col = null, tl = 0;
      const t4 = T.seven + 0.12 + d.k * 0.07; if (d.k < 10 && t >= t4 && t < T.b5 + 0.2) { tl = t4; col = DAYS10[d.k] === 'G' ? GREEN : RED; }
      const tg = T.never5 - 0.6 + d.k * 0.05; if (t >= tg) { tl = tg; col = GREEN; }
      if (col) { _c.copy(WHITE).lerp(col, seg(t, tl, tl + 0.25)); sc = 1 + 0.6 * win(t, tl, tl + 0.35, 0.08, 0.2); }
      if (d.x > 22 && d.x < 70) sc *= 1 - win(t, T.uturn - 0.1, T.b4 + 0.2, 0.3, 0.4);    // the chart at the turn grows out of the road here
    } else if (d.road === 'old') {
      const [tl, cc] = OLDLIT(d.k);
      if (t >= tl) { const u = seg(t, tl, tl + 0.25); _c.copy(WHITE).lerp(cc === 'G' ? GREEN : RED, u); sc = 1 + 0.6 * win(t, tl, tl + 0.35, 0.08, 0.2); }
    }
    _s.set(sc, 1 + (sc - 1) * 2, sc);
    dashI.setMatrixAt(i, _m4.compose(_p, _q, _s)); dashI.setColorAt(i, _c);
  });
  dashI.instanceMatrix.needsUpdate = true; dashI.instanceColor.needsUpdate = true;
}

// ───────────────────────── the chart at the turn: the new road's dashes rise into candles. It dips first (the jam: your U-turn is at the
// dip), then climbs: the road was fine after the day you turned back.
const NC = 14, CSTEP = [-1, -1, -1, 1, 1, -1, 1, 1, 1, -1, 1, 1, 1, 1];
const CX = k => 26 + 3.0 * k, CY0 = 10.5, CH = 2.0;
const candleI = new THREE.InstancedMesh(new THREE.BoxGeometry(1.7, 1, 1.1), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), NC * 2); candleI.frustumCulled = false; scene.add(candleI);
const CUM = [0]; for (const s of CSTEP) CUM.push(CUM[CUM.length - 1] + s);
const cLineI = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.32, 0.32), new THREE.MeshBasicMaterial({ color: 0xFFFFFF, toneMapped: false }), NC); cLineI.frustumCulled = false; scene.add(cLineI);
function updateCandles(t) {
  const out = 1 - seg(t, T.b4 + 0.05, T.b4 + 0.6), on = t > T.uturn - 0.15 && out > 0.001;
  candleI.visible = on; cLineI.visible = on; if (!on) return;
  for (let k = 0; k < NC; k++) {
    const t0 = T.uturn - 0.1 + k * 0.075, u = back(seg(t, t0, t0 + 0.34)) * out, y0 = CY0 + CUM[k] * CH, y1 = CY0 + CUM[k + 1] * CH, up = CSTEP[k] > 0;
    const yc = lerp(0.1, (y0 + y1) / 2, eo(seg(t, t0, t0 + 0.45))), hgt = Math.max(0.02, Math.abs(y1 - y0) * u);
    _p.set(CX(k), yc, 0); _s.set(Math.max(0.01, u), hgt, Math.max(0.01, u)); candleI.setMatrixAt(k, _m4.compose(_p, _q.identity(), _s)); candleI.setColorAt(k, up ? GREEN : RED);
    _s.set(0.18 * Math.max(0.01, u), hgt + 1.3 * u, 0.25 * Math.max(0.01, u)); candleI.setMatrixAt(NC + k, _m4.compose(_p, _q.identity(), _s)); candleI.setColorAt(NC + k, up ? GREEN : RED);
  }
  candleI.instanceMatrix.needsUpdate = true; candleI.instanceColor.needsUpdate = true;
  for (let k = 0; k < NC; k++) {   // the line joins the closes, one segment after each candle lands
    const t0 = T.uturn + 0.15 + k * 0.075, u = seg(t, t0, t0 + 0.25) * out, xa = CX(k) - 1.5, xb = CX(k) + 1.5, ya = CY0 + (k ? (CUM[k] + CUM[k - 1]) / 2 : CUM[0]) * CH, yb = CY0 + (CUM[k + 1] + CUM[k]) / 2 * CH;
    const L = Math.hypot(xb - xa, yb - ya) * u; _p.set(lerp(xa, (xa + xb) / 2, 1), lerp(ya, (ya + yb) / 2, 1), 0.9); _q.setFromEuler(_e.set(0, 0, Math.atan2(yb - ya, xb - xa))); _s.set(Math.max(0.01, L), u > 0 ? 1 : 0.01, u > 0 ? 1 : 0.01);
    cLineI.setMatrixAt(k, _m4.compose(_p, _q, _s)); }
  cLineI.instanceMatrix.needsUpdate = true; _q.identity();
}

// ───────────────────────── the barrier on the new road (eastbound lane, just past the junction): a post on the north kerb and a boom
const BX = 9.0;
const barPost = new GB(); barPost.box(0.7, 1.3, 0.7, 0xE8E4DA, BX, 0.65, -6.6); barPost.box(0.74, 0.22, 0.74, 0xC8423A, BX, 1.2, -6.6); scene.add(barPost.mesh());
const boom = new THREE.Group(); boom.position.set(BX, 1.05, -6.6); scene.add(boom);
{ const b = new GB(); for (let k = 0; k < 8; k++) b.box(0.34, 0.34, 0.82, k % 2 ? 0xF4F1EA : 0xD8302C, 0, 0, 0.45 + k * 0.82); b.cyl(0.62, 0.62, 0.12, 16, 0xD8302C, 0, 0.75, 3.3, 0, 0, Math.PI / 2); b.box(0.14, 0.24, 0.86, 0xF4F1EA, 0.04, 0.75, 3.3); const m = b.mesh(); boom.add(m); }
const barAng = t => { const dn = eio(seg(t, T.barDown, T.barDown + 0.55)), upk = eio(seg(t, T.barUp, T.barUp + 0.7)); const a = Math.PI / 2 * (1 - dn) + Math.PI / 2 * upk; return a; };   // 0: across the lane; pi/2: straight up
// a red glow at the barrier while it is down
const barGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWTX, color: 0xFF5A4E, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); barGlow.position.set(BX, 1.4, -3.4); barGlow.scale.setScalar(7); scene.add(barGlow);

// ───────────────────────── the broken-down lorry at the front of the jam (frame 0), hazards blinking; it pulls away at beat 2
function lorryMesh() { const b = new GB(); b.box(6.6, 3.1, 2.5, 0xF2EEE4, -1.4, 2.1, 0); b.box(6.64, 0.3, 2.54, 0x2F6FB8, -1.4, 1.2, 0); b.box(2.2, 2.4, 2.4, 0x2F6FB8, 3.1, 1.75, 0); b.box(0.9, 1.0, 2.3, 0x26303A, 3.75, 2.15, 0, 0, 0, 0.25);
  b.box(1.0, 0.9, 2.42, 0x2F6FB8, 4.25, 1.05, 0, 0, 0, 0); for (const x of [3.3, -0.6, -3.6]) for (const z of [1.05, -1.05]) b.cyl(0.52, 0.52, 0.34, 12, 0x1E2226, x, 0.52, z, Math.PI / 2, 0, 0);
  b.box(1.1, 0.12, 2.0, 0x2F6FB8, 4.2, 2.6, 0, 0, 0, -0.9); return b.mesh(); }               // the cab's bonnet, propped open
const lorry = lorryMesh(); scene.add(lorry);
const hazM = new THREE.MeshBasicMaterial({ color: 0xFFB43A, toneMapped: false });
const haz = new THREE.Group(); for (const [x, z] of [[4.8, 0.95], [4.8, -0.95], [-4.75, 0.95], [-4.75, -0.95]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.24, 0.34), hazM); m.position.set(x, 0.95, z); haz.add(m); } lorry.add(haz);
const LORRY_X0 = 86;
// ───────────────────────── cars
const CAR_COLS = [0xE8E4DA, 0x3B6FB8, 0xC8423A, 0x2FA39A, 0x5E6B7A, 0xF2F0EA, 0x7A4FA0, 0x4C9A62, 0x2A2E36, 0xD9A45F, 0x9FB4C8, 0xB8383B];
const mkCar = col => { const m = car(col); scene.add(m); return m; };
const setCar = (m, x, z, h, vis = 1) => { m.visible = vis > 0.01; if (!m.visible) return; m.position.set(x, 0, z); m.rotation.y = -h; m.scale.setScalar(vis); };
// the jam (frame 0): eight cars queued behind the lorry. At beat 2 the lorry goes, then the cars in turn from the front.
const QUEUE = []; for (let i = 0; i < 8; i++) QUEUE.push({ m: mkCar(CAR_COLS[(i * 5 + 1) % CAR_COLS.length]), x0: 23 + i * 7.4, go: T.beat2 + 0.25 + (7 - i) * 0.24 });
const driveX = (x0, go, t, a = 2.8, v = 13) => { const tau = Math.max(0, t - go), ta = v / a; return x0 + (tau < ta ? 0.5 * a * tau * tau : 0.5 * a * ta * ta + v * (tau - ta)); };
// drivers out of their cars at the jam: they get back in as it clears
const OUTSIDE = [{ car: 2, dz: -2.6 }, { car: 5, dz: -2.6 }, { car: -1, dz: -2.9 }].map((o, i) => { const p = person({ robe: [0xD9664A, 0x3B4A9A, 0x2F6FB8][i], skin: SKIN[[1, 3, 2][i]], short: [0x2A1E16, 0x1C1C22, 0x4A3222][i] }); scene.add(p); return Object.assign(o, { p }); });
// people on the pavements
const WALK = []; { const wr = rng(17); for (let i = 0; i < 14; i++) { const side = i % 2 ? 1 : -1, p = person({ robe: [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0xE8E2D0, 0x5E6B7A][i % 8], skin: SKIN[Math.floor(wr() * 5)], short: [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E][i % 4], s: 0.94 + wr() * 0.1 }); scene.add(p); WALK.push({ p, side, x0: -30 + wr() * 120, v: (wr() < 0.5 ? -1 : 1) * (1.1 + wr() * 0.4), ph: wr() * 6.28, z: side * (7.3 + wr() * 1.4) }); } }
// westbound traffic now and then (never near your U-turn)
const WEST = [0, 1, 2, 3, 4, 5].map(i => ({ m: mkCar(CAR_COLS[(i * 3 + 4) % CAR_COLS.length]), t0: [5.2, 9.4, 14.6, 21.0, 30.5, 37.0][i] }));
// S4: ten drivers try the new road on their day one; the ones whose day one jams (days 3, 7 and 10) turn back
const TEN = []; const TV = 15; for (let i = 0; i < 10; i++) TEN.push({ m: mkCar(CAR_COLS[(i * 7 + 3) % CAR_COLS.length]), t0: T.day4 + 0.35 - (32 + 34) / TV - 0.47 + i * 0.47, turner: DAYS10[i] === 'R', xt: 32 });
const R_U = 2.6;
function tenPos(d, t) {        // enters the eastbound lane at x -34; a turner makes a U-turn at xt and drives back west
  const v = TV, s = (t - d.t0) * v, x0 = -34;
  if (s < 0) return null;
  const L1 = d.xt - x0, L2 = Math.PI * R_U;
  if (!d.turner || s < L1) { const x = x0 + s; return [x, ZE, 0, c01(s / 5) * c01((300 - x) / 30)]; }
  if (s < L1 + L2) { const th = -Math.PI / 2 + (s - L1) / R_U; return [d.xt + R_U * Math.cos(th), R_U * Math.sin(th), th + Math.PI / 2, 1]; }
  const x = d.xt - (s - L1 - L2); return [x, ZW, Math.PI, c01((x + 60) / 12)];
}
// the flowing new road behind the barrier (S5 onwards): cars that took it, every day
const FLOW = []; for (let i = 0; i < 9; i++) FLOW.push({ m: mkCar(CAR_COLS[(i * 5 + 2) % CAR_COLS.length]), t0: T.b5 + 0.2 + i * 1.15 });
const flowPos = (d, t) => { const x = 22 + (t - d.t0) * 12; return t < d.t0 ? null : [x, ZE, 0, c01((x - 22) / 6) * c01((420 - x) / 40)]; };
// the old road's queue (its cars creep along; you sit at its back)
const OQ = []; for (let i = 0; i < 6; i++) OQ.push({ m: mkCar(CAR_COLS[(i * 7 + 6) % CAR_COLS.length]), k: i });
// ───────────────────────── you: the amber car. U-turn at x 14 (already under way on frame 0), back to the junction, right onto the old road,
// into its queue. At sunset: a U-turn out of the queue, south to the junction, left onto the new road, east. Both trips are polylines that
// you drive along with a smooth speed (tables, so every frame is deterministic).
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.1 });
const youCar = car(0xF7A600); youCar.material = YOU_MAT; scene.add(youCar);
const youRing = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false, depthWrite: false })); scene.add(youRing);
const XC = 14, RA = 8, XS = RA - 2.2;                                   // your first U-turn's centre; the right turn onto the old road (radius 8)
function polyPath(pts) { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, cum, len: cum[cum.length - 1] }; }
const P1 = []; for (let k = 0; k <= 16; k++) { const th = -Math.PI / 2 + Math.PI * k / 16; P1.push([XC + R_U * Math.cos(th), R_U * Math.sin(th)]); }
for (let k = 1; k <= 12; k++) { const ph = Math.PI / 2 + Math.PI / 2 * k / 12; P1.push([XS + RA * Math.cos(ph), ZW - RA + RA * Math.sin(ph) * -1 * -1 - 0 ]); }
// (the quarter turn: from (XS, ZW) heading west to (-2.2, ZW - RA) heading north, centre (XS, ZW - RA))
P1.splice(17); for (let k = 0; k <= 12; k++) { const ph = Math.PI / 2 + Math.PI / 2 * k / 12; P1.push([XS + RA * Math.cos(ph), (ZW - RA) + RA * Math.sin(ph)]); }
const OFF0 = (() => { const q = polyPath(P1); return q.len; })();
for (let s = 0; s <= 40; s += 1.5) { const [x, z] = laneAt(OLD, s); P1.push([x, z]); }
const YP1 = polyPath(P1);
const QS0 = 16, QGAP = 6.6, QSTOP = QS0 - QGAP;                        // the old road's queue starts 16 m in; you stop one gap behind it
const creep = t => 0.8 * sm(8.5, 10.5, t) + 0.8 * sm(19.5, 21.5, t) + 0.8 * sm(29.5, 31.5, t);
const DT = 1 / 120, TAB0 = -1;
function speedTable(vf, t0, t1) { const n = Math.ceil((t1 - t0) / DT) + 2, a = new Float64Array(n); let s = 0; for (let i = 0; i < n; i++) { a[i] = s; s += vf(t0 + i * DT) * DT; } return a; }
const tabAt = (a, t0, t) => { const f = Math.max(0, Math.min(a.length - 1.001, (t - t0) / DT)), i = Math.floor(f); return lerp(a[i], a[i + 1], f - i); };
// first trip: 4.7 m/s round the U-turn (half way round on frame 0), up to 8.5 back to the junction, slowing into the queue
const STOP1 = OFF0 + QSTOP;
const V1 = t => t < 1.0 ? 4.7 : t < 1.8 ? lerp(4.7, 8.5, sm(1.0, 1.8, t)) : 8.5;
const TAB1 = speedTable(V1, TAB0, 12);
const s1Free = t => (t + 0.75) * 4.7 - 0 + (tabAt(TAB1, TAB0, t) - tabAt(TAB1, TAB0, -0.75) - (t + 0.75) * 4.7);
const tArrive = (() => { for (let t = 0; t < 12; t += DT) if (s1Free(t) >= STOP1 - 9) return t; return 6; })();     // where the braking starts
function youS1(t) { const sf = s1Free(t); if (t <= tArrive) return sf; const s0 = s1Free(tArrive), u = seg(t, tArrive, tArrive + 2.1); return Math.min(s0 + 9 * (1 - (1 - u) * (1 - u)), STOP1) + creep(t); }
// second trip (sunset): out of the queue, south, left onto the new road, east
const tGo = T.barUp + 0.25;
const QEND = QSTOP + creep(tGo), [qx, qz] = laneAt(OLD, QEND);
const P2 = []; for (let k = 0; k <= 14; k++) { const th = Math.PI + Math.PI * k / 14; P2.push([qx + 2.2 + 2.2 * Math.cos(th), qz + 2.2 * Math.sin(th)]); }
const ZS = -6.6, RL = 4; for (let k = 0; k <= 12; k++) { const th = Math.PI - Math.PI / 2 * k / 12; P2.push([2.2 + RL + RL * Math.cos(th), ZS + RL * Math.sin(th)]); }
for (let x = 2.2 + RL + 4; x < 330; x += 4) P2.push([x, ZE]);
const YP2 = polyPath(P2);
const V2 = t => t < tGo ? 0 : lerp(0, 5.5, sm(tGo, tGo + 0.9, t)) + lerp(0, 7.5, sm(tGo + 2.4, tGo + 4.4, t));
const TAB2 = speedTable(V2, tGo - 0.1, DUR + 1);
function youAt(t) {      // [x, z, heading]
  if (t < tGo) { const s = youS1(t), [x, z, h] = along(YP1, s); if (s >= YP1.len - 0.5) return [x, z, -Math.PI / 2]; return [x, z, h]; }
  const s = tabAt(TAB2, tGo - 0.1, t), [x, z, h] = along(YP2, Math.max(0.01, s)); return [x, z, s < 0.05 ? -Math.PI / 2 : h];
}
window.youAt = youAt;

// ───────────────────────── camera path (spherical keys around a target; dn = degrees the target sits below the middle of the frame)
const youTg = (dx = 0, dy = 0.8, dz = 0) => t => { const p = youAt(t); return [p[0] + dx, dy, p[1] + dz]; };
const CAM = [
  { t: 0, tg: [32, 0, -1], d: 67, az: -85, el: 23, dn: 0 },                                             // frame 0: you mid U-turn, the jam ahead, the lorry, the pavements
  { t: 1.4, tg: [36, 0, -1], d: 66, az: -86, el: 22, dn: 0 },
  { t: T.jam1, tg: [42, 0, -1], d: 66, az: -88, el: 21, dn: 0, mv: 1 },                                  // the jam clears behind you
  { t: T.turn, tg: [42, 5, -1], d: 66, az: -60, el: 22, dn: 0, mv: 1 },
  { t: T.uturn + 0.25, tg: [45, 10, -1], d: 74, az: -26, el: 23, dn: 0, mv: 3 },                          // the turn: the chart from high in the south, your U-turn at its dip
  { t: T.why - 0.05, tg: [46, 10, -1], d: 76, az: -28, el: 23, dn: 0 },
  { t: T.why + 0.55, tg: [4, 0, -22], d: 112, az: -118, el: 56, dn: 0, mv: 3 },                          // "here's why": both roads from high in the west
  { t: T.b4 + 0.1, tg: [6, 0, -20], d: 106, az: -114, el: 55, dn: 0 },
  { t: T.seven + 0.4, tg: [26, 0, -4], d: 64, az: -104, el: 31, dn: 8, mv: 3 },                          // ten drivers try it (the strip sits above)
  { t: T.three4, tg: [28, 0, -2], d: 58, az: -104, el: 30, dn: 8 },
  { t: T.ten4 + 0.5, tg: [26, 0, -2], d: 55, az: -106, el: 29, dn: 8 },
  { t: T.back5 + 0.35, tg: [6, 1, -8], d: 43, az: -137, el: 16, dn: 0, mv: 3 },                           // the barrier drops behind you; beyond it the road keeps turning green
  { t: T.wrong5, tg: [8, 1, -7], d: 45, az: -133, el: 16, dn: 0 },
  { t: T.rehook + 0.9, tg: [2, 0, -30], d: 150, az: -155, el: 63, dn: 4, mv: 1 },                         // rehook: high over both roads
  { t: T.b7 - 0.1, tg: [0, 0, -32], d: 146, az: -158, el: 62, dn: 4 },
  { t: T.b7 + 0.55, tg: [-6, 1, -40], d: 46, az: 6, el: 14, dn: -5, mv: 3 },                            // behind you: the old road ahead lights its days
  { t: T.find7, tg: [-8, 1, -44], d: 46, az: 4, el: 14, dn: -5 },
  { t: T.b8 + 0.45, tg: [24, 1.2, -5], d: 50, az: -75, el: 13, dn: 4, mv: 3 },                           // the new road behind the barrier, for ever "slow?"
  { t: T.will8, tg: [28, 1.2, -5], d: 52, az: -77, el: 13, dn: 4 },
  { t: T.b9 + 0.5, tg: [2, 0, -13], d: 60, az: -50, el: 30, dn: 7, mv: 3 },                               // the panel sits high; you, the barrier and the new road under it
  { t: T.b10, tg: [3, 0, -12], d: 58, az: -54, el: 30, dn: 7 },
  { t: T.b11 + 0.3, tg: [2, 0, -12], d: 54, az: -62, el: 27, dn: 7, mv: 1 },                              // golden: one jam, one bad run
  { t: T.b12 - 0.1, tg: [3, 0, -11], d: 53, az: -66, el: 27, dn: 7 },
  { t: T.b12 + 1.4, tg: youTg(0, 0.8, 0), d: 40, az: -100, el: 24, dn: 8, mv: 1 },                        // the barrier lifts; you take the new road, under the card
  { t: DUR + 0.4, tg: youTg(2, 0.8, 0), d: 38, az: -96, el: 22, dn: 8 },
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const d = lerp(a.d, b.d, u), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.010 * d, Math.sin(t * 1.3 + 1) * 0.007 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 1.6), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, labels, panels)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
const put = place;
const YMIN = 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);   // a label pinned to a point in the world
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
const capEl = document.getElementById('cap'); let capIdx = -2;
function updateCaption(t) {
  let idx = -1; for (let i = 0; i < chunks.length; i++) if (t >= chunks[i].s && t < chunks[i].hide) { idx = i; break; }
  if (idx !== capIdx) { capIdx = idx; capEl.innerHTML = idx < 0 ? '' : chunks[idx].ws.map(w => `<span class="w${w.kw ? ' kw' : ''}">${w.t.replace(/&/g, '&amp;')}</span>`).join(''); }
  if (idx < 0) return;
  const c = chunks[idx], spans = capEl.children, cover = idx === 0 && t < c.ws[0].s - 0.05;
  c.ws.forEach((w, i) => { const nx = c.ws[i + 1]; const st = cover ? 'cur' : t < w.s - 0.05 ? 'fut' : (nx && t >= nx.s - 0.05) ? 'said' : 'cur'; const cl = 'w' + (w.kw ? ' kw' : '') + (st === 'cur' ? '' : ' ' + st); if (spans[i].className !== cl) spans[i].className = cl; });
}
const mark = l => l.replace(/\*([^*]+)\*/g, '<em>$1</em>');
{ const st = document.createElement('style'); st.textContent = `
.tag.gr{color:#0E2A1A;background:#2FD27F;border-color:#2FD27F;} .tag.rd{color:#fff;background:#E5483D;border-color:#E5483D;}
.tag s{text-decoration-thickness:4px;text-decoration-color:#FF6B5B;}
.days{width:900px;box-sizing:border-box;padding:24px 0 22px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.days .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#FFD27A;} .days .t b{font:800 30px/1 'JBM',monospace;letter-spacing:0;color:#fff;margin:0 3px;vertical-align:-2px;}
.days .d{margin-top:18px;line-height:0;} .days .d i{display:inline-block;width:62px;height:62px;border-radius:16px;margin:5px 6px;background:rgba(255,255,255,.07);border:2.5px solid rgba(255,255,255,.22);box-sizing:border-box;position:relative;}
.days .d i.g{background:#2FD27F;border-color:#2FD27F;} .days .d i.r{background:#FF5A4E;border-color:#FF5A4E;} .days .d i.dim{opacity:.28;} .days .d i.hl{box-shadow:0 0 0 5px #fff,0 0 26px rgba(255,90,78,.95);}
.days .d i em{position:absolute;left:0;right:0;top:-30px;font:800 17px/1 'Inter',sans-serif;font-style:normal;letter-spacing:.06em;color:rgba(255,255,255,.7);}
.days .f{margin-top:16px;font:700 31px/1.2 'Figtree',sans-serif;color:#fff;} .days .f b{font:800 38px/1 'JBM',monospace;color:#FF8A80;margin:0 4px;}
.days .row2{margin-top:6px;font:700 22px/1 'Inter',sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#FFD27A;}
.lines{width:900px;box-sizing:border-box;padding:24px 26px 20px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.lines .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#FFD27A;} .lines .t b{font:800 30px/1 'JBM',monospace;letter-spacing:0;color:#fff;margin:0 3px;vertical-align:-2px;}
.lines svg{display:block;margin:10px auto 0;overflow:visible;}
.lines .zero{stroke:rgba(255,255,255,.55);stroke-width:3;stroke-dasharray:10 8;} .lines .zl{font:700 20px 'Inter',sans-serif;fill:rgba(255,255,255,.7);letter-spacing:.1em;}
.lines .ln{fill:none;stroke-width:7;stroke-linejoin:round;stroke-linecap:round;} .lines .ghost{fill:none;stroke:rgba(255,255,255,.32);stroke-width:6;stroke-dasharray:4 10;stroke-linecap:round;}
.lines .dip{fill:#FF5A4E;stroke:#fff;stroke-width:4;} .lines .qt{font:800 22px 'Inter',sans-serif;fill:#F7A600;letter-spacing:.08em;}
.lines .f{margin-top:12px;font:700 31px/1.2 'Figtree',sans-serif;color:#fff;} .lines .f b{font:800 38px/1 'JBM',monospace;color:#FFC84A;margin:0 4px;}
.lines .src{margin-top:10px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);}
.two2{width:900px;box-sizing:border-box;padding:24px 0 22px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.two2 .rw span{display:block;font:700 23px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#FFD27A;} .two2 .rw + .rw{margin-top:22px;}
.two2 .d{margin-top:12px;line-height:0;} .two2 .d i{display:inline-block;width:52px;height:52px;border-radius:14px;margin:4px 6px;background:rgba(255,255,255,.07);border:2.5px solid rgba(255,255,255,.22);box-sizing:border-box;}
.two2 .d.sm i{width:30px;height:30px;border-radius:9px;margin:3px 3px;} .two2 .d i.g{background:#2FD27F;border-color:#2FD27F;} .two2 .d i.r{background:#FF5A4E;border-color:#FF5A4E;}
.two2 .f{margin-top:16px;font:700 31px/1.2 'Figtree',sans-serif;color:#fff;} .two2 .f b{color:#FFC84A;}
.two2 .d i.x{background:transparent;border-style:dashed;border-color:rgba(255,255,255,.35);} .two2 .rw .f{margin-top:10px;font-size:28px;} .two2 .r1 .f b{color:#FF8A80;} .two2 .r2 .f b{color:#3BE08E;}
`; document.head.appendChild(st); }
const subChip = TIM.sub ? mk('chip', TIM.sub) : null;
const youTag = mk('tag am', 'you');
const jamTag = mk('tag rd', 'broken down'), clearTag = mk('tag gr', 'cleared ✓');
const outTag = mk('tag grey', 'what’s going on?');
const chipA = mk('chip am', 'that U-turn · in trading'), uTag = mk('tag am', 'your U-turn'), afterTag = mk('tag gr', 'the road after');
const newTag = mk('tag', 'new road'), oldTag = mk('tag', 'old road');
// S4: ten days on a road that is quicker seven days in ten; then ten drivers' day one
const daysEl = mk('days', '<div class="t">a road faster <b>7</b> days in <b>10</b></div><div class="d">' + [...DAYS10].map((c, i) => `<i data-c="${c}"><em>${i === 0 ? 'day 1' : ''}</em></i>`).join('') + '</div><div class="f"></div>');
const dI = [...daysEl.querySelectorAll('.d i')], dF = daysEl.querySelector('.f'), dT = daysEl.querySelector('.t');
const turnTags = [0, 1, 2].map(() => mk('tag rd', 'jam · day one ✗'));
// S5: the barrier
const barTag = mk('tag rd', 'never again'), dayChip = mk('chip', '');
const rehookChip = mk('chip am', 'mistakes get fixed one way');
// S7-S8: what you think of each road
const oldThink = mk('tag gr', 'fast? ✓'), oldFound = mk('tag rd', 'slow · found out');
const newThink = mk('tag rd', 'slow?'), newNever = mk('tag grey', 'never tested again');
const ROAD2 = mk('two2', '<div class="rw r1"><span>old road · you kept driving it</span><div class="d">' + [...'GRRGRRRR'].map(c => `<i data-c="${c}"></i>`).join('') + '</div><div class="f">found out: <b>slow</b></div></div>'
  + '<div class="rw r2"><span>new road · one jam, then never again</span><div class="d">' + [...'RXXXXXXX'].map(c => `<i data-c="${c}"></i>`).join('') + '</div><div class="f">never found out it was <b>fast</b></div></div>');
const r2rows = [...ROAD2.querySelectorAll('.rw')], r2tiles = [...ROAD2.querySelectorAll('.d')].map(d => [...d.children]), r2f = [...ROAD2.querySelectorAll('.f')];
// S9-S10: three strategies that each win 6 trades in 10 (equal wins and losses); two of them fall behind zero at some point
const RUNS = ['LWLLWWWLWWWWLWWWLWWW', 'WWWLWLLLLWWWWLWWWWWL', 'WLWWWLWWLWWLWWWLWWLW'];   // 13-14 wins in 20 each; the first dips below zero at trade 1, the second at trade 9, the third never
const LW = 760, LH = 300, LX = 10, LY = 30;
const ptsOf = r => { let s = 0; const p = [[0, 0]]; [...r].forEach((c, i) => { s += c === 'W' ? 1 : -1; p.push([i + 1, s]); }); return p; };
const RP = RUNS.map(ptsOf), YMAX = 9, YMINV = -3;
const sx = i => LX + i / 20 * LW, sy = v => LY + (YMAX - v) / (YMAX - YMINV) * LH;
const firstDip = p => p.findIndex(q => q[1] < 0);
const LCOL = ['#3BE08E', '#7FD3FF', '#FFC84A'];
const linesEl = mk('lines', `<div class="t">a strategy that wins <b>6</b> trades in <b>10</b></div><svg width="${LW + 20}" height="${LH + 60}" viewBox="0 0 ${LW + 20} ${LH + 60}">
<line class="zero" x1="${LX}" y1="${sy(0)}" x2="${LX + LW}" y2="${sy(0)}"/><text class="zl" x="${LX + LW - 4}" y="${sy(0) + 30}" text-anchor="end">EVEN</text>
${RP.map((p, k) => `<polyline class="ghost" data-k="${k}" points=""/>`).join('')}
${RP.map((p, k) => `<polyline class="ln" data-k="${k}" stroke="${LCOL[k]}" points=""/>`).join('')}
${RP.map((p, k) => { const j = firstDip(p); return j < 0 ? '' : `<circle class="dip" data-k="${k}" cx="${sx(p[j][0])}" cy="${sy(p[j][1])}" r="13"/><text class="qt" data-k="${k}" x="${sx(p[j][0])}" y="${sy(p[j][1]) + 46}" text-anchor="middle">QUIT?</text>`; }).join('')}
</svg><div class="f"></div><div class="src">20 trades each · exact odds for independent trades, equal wins and losses</div>`);
const lnEls = [...linesEl.querySelectorAll('polyline.ln')], ghEls = [...linesEl.querySelectorAll('polyline.ghost')], dipEls = [...linesEl.querySelectorAll('circle.dip')], qtEls = [...linesEl.querySelectorAll('text.qt')], lF = linesEl.querySelector('.f'), lSrc = linesEl.querySelector('.src');
// S11: one jam in ten days; one bad run in twenty trades
const twoEl = mk('two2', '<div class="rw"><span>one jam · in 10 days</span><div class="d">' + [...'GGGGGRGGGG'].map(c => `<i data-c="${c}"></i>`).join('') + '</div></div><div class="rw"><span>one bad run · in 20 trades</span><div class="d sm">' + [...RUNS[0]].map(c => `<i data-c="${c === 'W' ? 'G' : 'R'}"></i>`).join('') + '</div></div><div class="f">still a <b>good</b> road · still a <b>good</b> strategy</div>');
const twoRows = [...twoEl.querySelectorAll('.d')].map(d => [...d.children]), twoF = twoEl.querySelector('.f');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Exact odds for independent days and trades, equal wins and losses · hot stove effect: Denrell & March 2001\nAn illustration of how chance works, not a trading rule. Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };
const setPts = (el, p, n) => { const k = Math.max(0, Math.min(p.length - 1, n)), fl = Math.floor(k), fr = k - fl, q = p.slice(0, fl + 1).map(v => [sx(v[0]), sy(v[1])]);
  if (fr > 0 && fl + 1 < p.length) q.push([sx(lerp(p[fl][0], p[fl + 1][0], fr)), sy(lerp(p[fl][1], p[fl + 1][1], fr))]); const s = q.map(v => v[0].toFixed(1) + ',' + v[1].toFixed(1)).join(' '); if (el.getAttribute('points') !== s) el.setAttribute('points', s); };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.7, 0.01, 0.3), 1);
  const y = youAt(t);
  // you, all the way through (hidden while a tag of yours says something else)
  const youO = Math.max(win(t, -1, T.uturn - 0.2, 0.01, 0.2), win(t, T.uturn + 0.6, T.b4 + 0.2, 0.2, 0.2), win(t, T.ten4, T.b7 + 0.6, 0.2, 0.2), win(t, T.b9 + 0.6, T.b12 + 0.2, 0.3, 0.2), win(t, T.b12 + 1.6, DUR + 1, 0.3, 0.1) * (1 - seg(t, T.maybe1 - 0.1, T.maybe1 + 0.2)) );
  { const p = proj(y[0], 2.9, y[1]), on = p[0] > 60 && p[0] < W - 60 && p[1] > 380 && p[1] < 1600; putW(youTag, p, on ? youO : 0, 1); }
  // the jam, and the moment it clears
  putW(jamTag, proj(LORRY_X0 + 1, 4.6, 0), win(t, -1, T.beat2 + 0.05, 0.01, 0.12), 1);
  putW(clearTag, proj(lorry.position.x, 4.6, ZE), win(t, T.beat2 + 0.12, T.turn + 0.1, 0.12, 0.25), pop(t, T.beat2 + 0.12));
  putW(outTag, proj(QUEUE[2].x0 + 1.2, 2.9, -5.3), win(t, -1, T.beat2 - 0.1, 0.01, 0.2), 1);
  // the turn
  put(chipA, W / 2, 472, win(t, T.uturn - 0.05, T.why + 0.2, 0.2, 0.2), pop(t, T.uturn - 0.05));
  putW(uTag, proj(CX(2), CY0 + CUM[3] * CH - 2.6, 0), win(t, T.uturn + 0.45, T.b4 + 0.1, 0.2, 0.2), pop(t, T.uturn + 0.45));
  putW(afterTag, proj(CX(12), CY0 + CUM[13] * CH + 2.6, 0), win(t, T.trading + 0.2, T.b4 + 0.1, 0.2, 0.2), pop(t, T.trading + 0.2));
  // "here's why": which road is which
  putW(newTag, proj(t < T.b4 ? 46 : 52, 1.5, 0), Math.max(win(t, T.why + 0.3, T.seven, 0.2, 0.2), win(t, T.rehook + 0.6, T.b7 + 0.2, 0.2, 0.2)), pop(t, T.why + 0.3));
  { const [ox, oz] = along(OLD, 70); putW(oldTag, proj(ox, 1.5, oz), Math.max(win(t, T.why + 0.4, T.seven, 0.2, 0.2), win(t, T.rehook + 0.6, T.b7 + 0.2, 0.2, 0.2)), pop(t, T.why + 0.4)); }
  // S4: ten days, then ten drivers' day one
  { const o = win(t, T.seven - 0.05, T.back5 + 0.55, 0.22, 0.25), dayPh = t >= T.day4;
    { const h = dayPh ? '<b>10</b> drivers · their day <b>1</b>' : 'a road faster <b>7</b> days in <b>10</b>'; if (dT.innerHTML !== h) dT.innerHTML = h; }
    dI.forEach((e, i) => { const c = e.dataset.c, lit = t >= T.seven + 0.12 + i * 0.07; let cl = lit ? (c === 'G' ? 'g' : 'r') : '';
      if (dayPh) { const hit = t >= TEN[i].t0 + (TEN[i].xt + 34) / TV - 0.2; cl = c === 'G' ? 'g' + (hit ? '' : ' dim') : 'r' + (hit ? ' hl' : ' dim'); }
      setCls(e, cl); e.firstChild.textContent = dayPh ? '' : (i === 0 ? 'day 1' : ''); });
    const nTurned = TEN.filter(d => d.turner && t >= d.t0 + (d.xt + 34) / TV).length;
    dF.innerHTML = !dayPh ? '' : `turn back on day one: <b>${nTurned}</b> in <b>10</b>`; dF.style.opacity = dayPh ? 1 : 0;
    put(daysEl, W / 2, 700, o, pop(t, T.seven - 0.05)); }
  TEN.filter(d => d.turner).forEach((d, j) => { const p = tenPos(d, t), tu = d.t0 + (d.xt - (-34)) / 13; if (!p) return place(turnTags[j], 0, 0, 0); putW(turnTags[j], proj(p[0], 3.2, p[1]), win(t, tu - 0.05, tu + 1.25, 0.12, 0.25), pop(t, tu - 0.05), 940); });
  // S5: the barrier, and the days behind it
  putW(barTag, proj(BX, 3.3, -6.6), Math.max(win(t, T.barDown + 0.2, T.rehook + 0.3, 0.15, 0.2)), pop(t, T.barDown + 0.2));
  { const n = Math.max(2, Math.min(60, 2 + Math.floor((t - T.never5) / 0.055))); setTxt(dayChip, t < T.never5 ? 'the road you left' : `the road you left · day ${n}`); put(dayChip, W / 2, 472, win(t, T.back5 + 0.3, T.rehook - 0.15, 0.2, 0.2), 1); }
  put(rehookChip, W / 2, 412, win(t, T.mistakes, T.b7 - 0.05, 0.18, 0.2), pop(t, T.mistakes));
  // S7: you on the old road: fast? then found out
  { const o = win(t, T.b7 - 0.05, T.b9 - 0.1, 0.22, 0.25);
    r2tiles[0].forEach((e, k) => { const tl = OLDLIT(k)[0]; setCls(e, t >= tl ? (e.dataset.c === 'G' ? 'g' : 'r') : ''); });
    r2tiles[1].forEach((e, k) => { const tl = k === 0 ? T.fast8 : T.slow8 + (k - 1) * 0.07; setCls(e, t >= tl ? (e.dataset.c === 'R' ? 'r' : 'x') : ''); });
    r2rows[1].style.opacity = seg(t, T.b8 - 0.05, T.b8 + 0.25).toFixed(2); r2f[0].style.opacity = seg(t, T.find7, T.find7 + 0.25).toFixed(2); r2f[1].style.opacity = seg(t, T.never8, T.never8 + 0.25).toFixed(2);
    put(ROAD2, W / 2, 700, o, pop(t, T.b7 - 0.05)); }
  putW(oldFound, proj(y[0], 3.3, y[1]), win(t, T.find7 + 0.05, T.b8 + 0.4, 0.12, 0.2), pop(t, T.find7 + 0.05) * (1 + 0.08 * win(t, T.find7 + 0.05, T.find7 + 0.35, 0.05, 0.2)), 700);
  // S8: the new road behind the barrier: "slow?" for ever
  putW(newThink, proj(BX + 14, 3.2, ZE), win(t, T.slow8 - 0.1, T.b9 + 0.2, 0.15, 0.2), pop(t, T.slow8 - 0.1), 700);
  // S9-S10: the three strategies
  { const o = win(t, T.strat9 - 0.05, T.b11 + 0.05, 0.25, 0.25), drawn = 20 * eio(seg(t, T.six, T.point9 + 0.2)), quitPh = t >= T.quit;
    RP.forEach((p, k) => { const j = firstDip(p), cut = quitPh && j >= 0 ? j : 20; setPts(lnEls[k], p, Math.min(drawn, cut)); setPts(ghEls[k], p.slice(j >= 0 ? j : 20), quitPh && j >= 0 ? 20 * seg(t, T.quit + 0.05, T.throw10 + 0.4) : 0);
      lnEls[k].style.opacity = quitPh && j < 0 ? 0.45 : 1; });
    dipEls.forEach((e, i) => { const k = +e.dataset.k, j = firstDip(RP[k]); e.style.opacity = (drawn >= j ? seg(t, T.behind9, T.behind9 + 0.25) : 0).toFixed(2); });
    qtEls.forEach(e => { e.style.opacity = seg(t, T.quit, T.quit + 0.2).toFixed(2); });
    lF.innerHTML = t < T.quit ? 'behind at some point: <b>2</b> in <b>3</b>' : 'quit there, and miss <b>everything</b> after';
    lF.style.opacity = (t < T.quit ? seg(t, T.two9, T.two9 + 0.3) : 1).toFixed(2); lSrc.style.opacity = seg(t, T.three9, T.three9 + 0.3).toFixed(2);
    put(linesEl, W / 2, 760, o, pop(t, T.strat9 - 0.05)); }
  // S11: one jam, one bad run
  { const o = win(t, T.b11 - 0.05, T.b12 + 0.1, 0.22, 0.25), n1 = Math.floor(c01((t - T.b11) / 0.9) * 10.001), n2 = Math.floor(c01((t - T.one11) / 1.0) * 20.001);
    twoRows[0].forEach((e, i) => setCls(e, i < n1 ? (e.dataset.c === 'G' ? 'g' : 'r') : '')); twoRows[1].forEach((e, i) => setCls(e, i < n2 ? (e.dataset.c === 'G' ? 'g' : 'r') : ''));
    twoF.style.opacity = seg(t, T.strat11, T.strat11 + 0.3).toFixed(2); put(twoEl, W / 2, 720, o, pop(t, T.b11 - 0.05)); }
  // the last card
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 900, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01; WIN_LIT.emissiveIntensity = Math.max(0, night * 1.05);
  for (const sp of LAMP_GLOW) sp.material.opacity = 0.9 * night;

  // the lorry: hazards until beat 2, then it pulls away
  { const x = driveX(LORRY_X0, T.beat2, t, 2.2, 13); lorry.position.set(x, 0, ZE); lorry.visible = x < 470; hazM.color.setRGB(...(t < T.beat2 && Math.floor(t * 3.2) % 2 === 0 ? [1, 0.7, 0.23] : [0.25, 0.18, 0.08])); }
  QUEUE.forEach(q => { const x = driveX(q.x0, q.go, t); setCar(q.m, x, ZE, 0, c01((470 - x) / 30)); });
  OUTSIDE.forEach((o, i) => { const cx = o.car < 0 ? LORRY_X0 + 3.8 : QUEUE[o.car].x0, go = o.car < 0 ? T.beat2 : QUEUE[o.car].go, back2 = seg(t, go - 0.55, go - 0.05);
    const x = cx + 0.6 - back2 * 0.6, z = ZE + o.dz * (1 - back2); o.p.visible = back2 < 0.98; o.p.position.set(x, 0, z); o.p.rotation.y = i === 2 ? Math.PI * 0.85 : -0.1 + Math.sin(t * 2 + i) * 0.15; o.p.scale.setScalar(1 - 0.9 * back2); });
  WALK.forEach(w => { let x = w.x0 + w.v * t; x = -40 + ((x + 40) % 160 + 160) % 160; w.p.position.set(x, Math.abs(Math.sin(t * 6 + w.ph)) * 0.06, w.z); w.p.rotation.y = w.v > 0 ? 0 : Math.PI; });
  WEST.forEach(d => { const x = 300 - (t - d.t0) * 12; setCar(d.m, x, ZW, Math.PI, t > d.t0 && x > -90 ? c01((x + 90) / 10) * c01((300 - x) / 6) : 0); });
  TEN.forEach(d => { const p = tenPos(d, t); if (!p) return setCar(d.m, 0, 0, 0, 0); setCar(d.m, p[0], p[1], p[2], p[3]); });
  FLOW.forEach(d => { const p = flowPos(d, t); if (!p) return setCar(d.m, 0, 0, 0, 0); setCar(d.m, p[0], p[1], p[2], p[3]); });
  OQ.forEach(q => { const [x, z, h] = laneAt(OLD, QS0 + q.k * QGAP + creep(t)); setCar(q.m, x, z, h, 1); });
  // you
  { const y = youAt(t), y2 = youAt(t - 0.05); setCar(youCar, y[0], y[1], y[2], 1); youCar.rotation.z = 0;
    youRing.position.set(y[0], 0.09, y[1]); youRing.scale.setScalar(1 + 0.06 * Math.sin(t * 5)); youRing.material.opacity = 0.8;
    YOU_MAT.emissiveIntensity = 0.1 + 0.45 * night; }
  boom.rotation.x = -barAng(t); barGlow.material.opacity = 0.75 * win(t, T.barDown + 0.3, T.barUp, 0.3, 0.3) * (0.75 + 0.25 * Math.sin(t * 5));
  updateDashes(t); updateCandles(t);

  setCamera(t);
  dome.position.copy(camera.position); stars.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(180, Math.max(24, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 400, camTg.y + sd[1] * 400, camTg.z + sd[2] * 400);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = SOLIDS.map(b => [b[0], b[1], b[2], b[3], 0, b[4], 'building']);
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
const tenTurns = TEN.filter(d => d.turner).map(d => r3(d.t0 + (d.xt + 34) / TV));
window.CUES = { T, DUR, open: OPEN, arm: 'N', tenIn: TEN.map(d => r3(d.t0 + 34 / TV)), tenTurns, queueGo: QUEUE.map(q => r3(q.go)), days10: [...DAYS10].map((c, i) => [r3(T.seven + 0.12 + i * 0.07), c]),
  oldDays: [...OLDDAYS].map((c, k) => [r3(OLDLIT(k)[0]), c]), flowIn: FLOW.map(d => r3(d.t0)), candles: CSTEP.map((s, k) => [r3(T.uturn - 0.1 + k * 0.075), s]), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 38px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 31px Figtree', '600 34px Figtree', '800 22px Inter', '700 23px Inter', '800 17px Inter'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
