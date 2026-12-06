// Everyone Else Is Winning (episode 50, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video, a garden party on a Saturday afternoon. The picture changes meaning, not place: glowing threads show who
// knows whom (yours are few), at the turn the guests hold up their winning trades, a feed rises behind the house and fills with wins,
// and at dusk the camera finds the people who stayed home and the trades nobody posted.
import * as THREE from 'three';
import { SKIN, MAT, rng, GB, person, house, bushTree, footballGeo, strut } from './kit.js';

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
const R = rng(20261207);
const OPEN = Object.assign({ words: 'scene', text: 'banner', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                   // the second event: the threads of who knows whom light up
  friend: wt(1, 'friend') - 0.05, knows: wt(1, 'knows') - 0.05, more: wt(1, 'more') - 0.05, you1: wt(1, 'you') - 0.05,
  turn: S(2) - 0.05, same: wt(2, 'same') - 0.1, trader: wt(2, 'trader') - 0.12, you2: wt(2, 'you') - 0.05, win2: wt(2, 'win') - 0.1,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, fifty1: wt(4, 'fifty', 0) - 0.1, turns: wt(4, 'turns') - 0.1, fifty2: wt(4, 'fifty', 1) - 0.1, lists: wt(4, 'lists') - 0.1,
  b5: S(5) - 0.05, popular: wt(5, 'popular') - 0.1, counted: wt(5, 'counted') - 0.1, again1: wt(5, 'again', 0) - 0.08, again2: wt(5, 'again', 1) - 0.08,
  fb: S(6) - 0.05, facebook: wt(6, 'facebook') - 0.1, nine: wt(6, 'nine') - 0.1, ten6: wt(6, 'ten') - 0.1, fewer: wt(6, 'fewer') - 0.1,
  b7: S(7) - 0.05, feed: wt(7, 'feed') - 0.1, winners: wt(7, 'winners') - 0.1, post: wt(7, 'post') - 0.1, losers: wt(7, 'losers') - 0.1, quiet: wt(7, 'quiet') - 0.1,
  rehook: S(8) - 0.05, full: wt(8, 'full') - 0.1, wins8: wt(8, 'wins') - 0.1, proof: wt(8, 'proof') - 0.1, behind8: wt(8, 'behind') - 0.1,
  isnt: S(9) - 0.05,
  b10: S(10) - 0.05, friend10: wt(10, 'friend') - 0.1, five10: wt(10, 'five') - 0.1, ten10: wt(10, 'ten') - 0.1,
  b11: S(11) - 0.05, all: wt(11, 'all') - 0.1, ten11: wt(11, 'ten') - 0.1, his: wt(11, 'his') - 0.1, just: wt(11, 'just') - 0.1, wins11: wt(11, 'wins') - 0.1,
  b12: S(12) - 0.05, stayed: wt(12, 'stayed') - 0.1, home: wt(12, 'home') - 0.1, feed12: wt(12, 'feed') - 0.1, lost: wt(12, 'lost') - 0.1,
  b13: S(13) - 0.05, maybe1: wt(13, 'Maybe', 0) - 0.1, behind13: wt(13, 'behind') - 0.1, maybe2: wt(13, 'Maybe', 1) - 0.1, only: wt(13, 'only') - 0.1,
  end: E(13),
};
T.use = T.end + 0.3;
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 110, 640);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.5, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 236, 54, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.5, 0, 0.1, 246, 26, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.6, 0xA98AC0, 0x8A5A44, 1.25, 0.12, 0.5, 256, 10, 0xFFB060, 50),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.8, 0x5A62B0, 0x3A2A40, 1.2, 0.6, 0.85, 252, 36, 0xFFF4D6, 30),
};
// one long afternoon: bright when you walk in, golden while the feed fills, sunset on the rehook, dusk when the camera finds who stayed home
const SKY = [[0, 'DAY'], [T.fb, 'DAY'], [T.b7 + 1.5, 'GOLDEN'], [T.rehook + 1.0, 'GOLDEN'], [T.b10 + 0.5, 'SUNSET'], [T.b12 - 0.4, 'SUNSET'], [T.b12 + 1.6, 'DUSK'], [DUR + 1, 'DUSK']];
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
const starG = new THREE.BufferGeometry(); { const a = []; for (let i = 0; i < 600; i++) { const u = R(), th = R() * Math.PI * 2, y = 0.04 + 0.96 * u, r = Math.sqrt(1 - y * y); a.push(r * Math.cos(th) * 1700, y * 1700, r * Math.sin(th) * 1700); } starG.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); }
const starM = new THREE.PointsMaterial({ color: 0xffffff, size: 2.6, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false, toneMapped: false });
const stars = new THREE.Points(starG, starM); scene.add(stars);
function radial(inner, outer) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
const orbM = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false, depthWrite: false });
const orb = new THREE.Mesh(new THREE.CircleGeometry(1, 28), orbM); scene.add(orb);
const haloM = new THREE.MeshBasicMaterial({ map: radial('rgba(255,255,255,0.55)', 'rgba(255,255,255,0)'), transparent: true, fog: false, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending });
const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), haloM); scene.add(halo);
const GLOWTX = radial('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)');

// ───────────────────────── the garden: lawn, picket fence, the house behind the party (+x), neighbours' houses on both sides, trees,
// string lights, a grill with smoke, a drinks table, balloons at the gate (-x)
const lawn = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x7DBE5E })); lawn.receiveShadow = true; scene.add(lawn);
const world = new GB();
world.box(30, 0.02, 26, 0x8CCB68, 0, 0.01, 0);                                             // the garden's own lawn, a shade lighter
world.box(7, 0.03, 2.2, 0xD9C9A6, -17, 0.015, 0.4); world.box(1.8, 0.03, 1.8, 0xE6D8BE, 9.5, 0.02, -6.2);   // the path to the gate, the grill's paving
for (let i = -30; i < 30; i++) world.box(0.5, 0.03, 1.1, 0x7EB35E, i * 3 + 1, 0.016, 15.5 + (i % 2) * 0.4);   // a mown stripe beyond the fence
// picket fence round the garden (gate gap at x = -14, z -1.2..2)
const FX = 14, FZ = 12;
const picket = (x, z, rotY) => { world.box(0.12, 1.15, 0.16, 0xF7F4EC, x, 0.58, z, 0, rotY, 0); world.box(0.12, 0.14, 0.16, 0xF7F4EC, x, 1.2, z, 0.785, rotY, 0); };
for (let x = -FX; x <= FX + 0.01; x += 0.5) { picket(x, -FZ, 0); picket(x, FZ, 0); }
for (let z = -FZ; z <= FZ + 0.01; z += 0.5) { if (z > -1.4 && z < 2.2) continue; picket(-FX, z, Math.PI / 2); picket(FX, z, Math.PI / 2); }
for (const [x0, x1, z] of [[-FX, FX, -FZ], [-FX, FX, FZ]]) for (const y of [0.35, 0.9]) world.box(x1 - x0, 0.1, 0.06, 0xEDE8DC, (x0 + x1) / 2, y, z + 0.1);
for (const x of [-FX, FX]) for (const [z0, z1] of [[-FZ, -1.4], [2.2, FZ]]) for (const y of [0.35, 0.9]) world.box(0.06, 0.1, z1 - z0, 0xEDE8DC, x + 0.1, y, (z0 + z1) / 2);
world.box(0.3, 1.6, 0.3, 0xF7F4EC, -FX, 0.8, -1.5); world.box(0.3, 1.6, 0.3, 0xF7F4EC, -FX, 0.8, 2.3);        // gate posts
// drinks table and a grill
world.box(1.2, 0.08, 3.4, 0xF4EFE6, 9.4, 0.92, 4.4); for (const dz of [-1.5, 1.5]) for (const dx of [-0.5, 0.5]) world.box(0.07, 0.9, 0.07, 0x8A8F96, 9.4 + dx, 0.45, 4.4 + dz);
{ const rr = rng(5); for (let k = 0; k < 9; k++) world.cyl(0.07, 0.06, 0.24, 6, [0xE4572E, 0xF2B134, 0x2FA39A, 0xD94F70, 0x3B6FB8][k % 5], 9.3 + (rr() - 0.5) * 0.6, 1.08, 3.0 + k * 0.33); world.cyl(0.32, 0.26, 0.28, 10, 0xF6EFE2, 9.4, 1.1, 5.6); }
world.box(1.2, 0.5, 0.7, 0x2C2F35, 9.5, 0.95, -6.2); world.box(1.26, 0.06, 0.76, 0x4A4E58, 9.5, 1.22, -6.2); for (const dx of [-0.5, 0.5]) for (const dz of [-0.28, 0.28]) world.box(0.06, 0.7, 0.06, 0x2C2F35, 9.5 + dx, 0.35, -6.2 + dz);
for (let k = 0; k < 4; k++) world.box(0.5, 0.06, 0.12, 0x8A4A2A, 9.5 + (k - 1.5) * 0.24, 1.27, -6.2, 0, 0.5, 0);
// trees in the garden and outside
const TREES = [[-11.5, -9.5, 5.5], [-24, 8, 6.2], [11.8, -10.6, 6.8], [-20, -17, 7], [-22, 16, 8], [20, 17, 7.5], [24, -16, 7], [-30, 2, 9], [40, -12, 8], [3, -31, 9], [-6, 31, 8.5]];
const TRUNKS = [];
for (const [x, z, h] of TREES) { const m = bushTree(h, R); m.position.set(x, 0, z); scene.add(m); TRUNKS.push([x, z]); }
scene.add(world.mesh());
// the house behind the party (front toward the garden, -x) and the neighbours, who stay home (front toward the garden)
const homes = [];
{ const m = house(12, 7.4, 8, { color: 0xE6D2B0, roof: 0x7A4A3A, trim: 0xFAF4E8, rand: rng(11) }); m.position.set(20, 0, 0.5); m.rotation.y = -Math.PI / 2; scene.add(m); homes.push({ m, x: 20, z: 0.5, rotY: -Math.PI / 2, main: true }); }
for (const [x, z, col, roof, f] of [[-6, -24, 0xB8644A, 0x4A4E5E, 1], [7, -24.5, 0xD9B48A, 0x5A3E36, 1], [20, -23, 0x9FB4C8, 0x3E4656, 1], [-6, 25, 0xC9A87A, 0x5A3E36, -1], [8, 25.5, 0xA8C0A0, 0x4A4E5E, -1]]) {
  const m = house(9, 6.2, 7, { color: col, roof, front: f, rand: rng(Math.round(x * 7 + z)) }); m.position.set(x, 0, z); scene.add(m); homes.push({ m, x, z, rotY: 0, f });
}
// lit windows (they glow at dusk) and, in the neighbours' windows, somebody at home
const HAIR0 = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6];
const winMat = new THREE.MeshBasicMaterial({ color: 0xFFD98A, toneMapped: false, transparent: true, opacity: 0 });
const silMat = new THREE.MeshBasicMaterial({ color: 0x2A2234, toneMapped: false, transparent: true, opacity: 0 });
const winG = new GB(), silG = new GB(), STAYED = [];
for (const h of homes) {
  const c = Math.cos(h.rotY), s = Math.sin(h.rotY), rr = rng(Math.round(h.x * 3 + h.z * 5) + 99);
  h.m.userData.win.forEach(([wx, wy, wz], k) => {
    const X = h.x + wx * c + wz * s, Z = h.z - wx * s + wz * c;
    winG.box(0.58, 0.88, 0.04, 0xFFFFFF, X, wy, Z, 0, h.rotY, 0);
    if (!h.main && (k === 0 || rr() < 0.35)) { const zz = Z - (h.f || 1) * 0.04; silG.ball(0.16, 1, 0xFFFFFF, X, wy + 0.12, zz, 1, 1.1, 0.4); silG.box(0.44, 0.3, 0.05, 0xFFFFFF, X, wy - 0.3, zz); if (k === 0) STAYED.push([X, wy + 0.9, Z]); }
  });
}
STAYED.length = 0; const PORCH = [];
for (const [hx_, hz_, ph] of [[-6, -24, 1], [7, -24.5, 2], [20, -23, 3]]) { const m = person({ robe: [0x5E6B7A, 0x7A4FA0, 0x3B4A9A][ph - 1], skin: SKIN[ph], short: HAIR0[ph] }); m.position.set(hx_ + 2.2, 0, hz_ + 4.6); m.rotation.y = -Math.PI / 2; scene.add(m); STAYED.push([hx_ + 2.2, 2.35, hz_ + 4.6]); const L = new THREE.PointLight(0xFFC27A, 0, 9, 1.4); L.position.set(hx_ + 2.6, 2.6, hz_ + 5.6); scene.add(L); PORCH.push(L); }
const winMesh = new THREE.Mesh(winG.geo(), winMat), silMesh = new THREE.Mesh(silG.geo(), silMat); winMesh.renderOrder = 2; silMesh.renderOrder = 3; scene.add(winMesh, silMesh);
// string lights over the party: poles at the corners, bulbs along sagging lines
const BULBS = [];
{ const poles = [[-6.5, -8], [-6.5, 8.5], [10.5, -8], [10.5, 8.5], [2, -8.8], [2, 9.2]], pb = new GB();
  for (const [x, z] of poles) { pb.cyl(0.07, 0.09, 4.2, 6, 0x6A5040, x, 2.1, z); }
  scene.add(pb.mesh());
  const lines = [[0, 4], [4, 2], [1, 5], [5, 3], [0, 1], [2, 3], [4, 5], [0, 5], [1, 4]];
  const wire = new GB();
  for (const [a, b] of lines) { const A = poles[a], B = poles[b]; const n = Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / 1.1); let prev = [A[0], 4.15, A[1]];
    for (let k = 1; k <= n; k++) { const u = k / n, p = [lerp(A[0], B[0], u), 4.15 - Math.sin(Math.PI * u) * 0.9, lerp(A[1], B[1], u)]; strut(wire, prev, p, 0.018, 0x2A2420, 3); if (k < n) BULBS.push([p[0], p[1] - 0.12, p[2]]); prev = p; } }
  const wm = wire.mesh(); wm.castShadow = false; scene.add(wm); }
const bulbM = new THREE.MeshBasicMaterial({ color: 0xFFE6A8, toneMapped: false });
const bulbs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.075, 0), bulbM, BULBS.length); { const m4 = new THREE.Matrix4(); BULBS.forEach((p, i) => { bulbs.setMatrixAt(i, m4.makeTranslation(p[0], p[1], p[2])); }); } scene.add(bulbs);
const bulbGlow = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: GLOWTX, color: 0xFFC870, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, toneMapped: false }), BULBS.length); scene.add(bulbGlow);
// balloons at the gate (they bob)
const balloons = []; { const cols = [0xF7A600, 0xD94F70, 0x3B6FB8, 0x2FA39A, 0xE4572E]; for (let k = 0; k < 5; k++) { const g = new THREE.Group(), b = new GB(); b.ball(0.42, 1, cols[k], 0, 0, 0, 1, 1.18, 1); b.cyl(0.01, 0.01, 1.9, 3, 0xFFFFFF, 0, -1.4, 0); g.add(b.mesh()); g.position.set(-14.1 + (k % 2) * 0.35, 2.6 + (k % 3) * 0.35, 2.5 + k * 0.2); g.userData.ph = k * 1.3; scene.add(g); balloons.push(g); } }
// smoke from the grill
const smoke = []; for (let k = 0; k < 7; k++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 1), new THREE.MeshLambertMaterial({ color: 0xF2EFEA, transparent: true, opacity: 0.6, depthWrite: false })); scene.add(m); smoke.push(m); }

// ───────────────────────── the guests. Clusters chat in rings; you walk in from the gate. Your three friends each stand in a bigger ring;
// the popular one stands in the biggest. win: true holds up a winning trade at the turn, false a losing one (raised only when the losers go quiet).
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
const G = [];
const guest = (id, x, z, o = {}) => { const g = Object.assign({ id, x, z, face: 0, win: null }, o); G.push(g); return g; };
const ring = (cx, cz, r, n, a0, pre, o = {}) => { const out = []; for (let k = 0; k < n; k++) { const a = a0 + k * Math.PI * 2 / n; out.push(guest(pre + k, cx + Math.cos(a) * r, cz + Math.sin(a) * r, Object.assign({ face: Math.atan2(cz - (cz + Math.sin(a) * r), cx - (cx + Math.cos(a) * r)) }, o))); } return out; };
const CL = { A: [1.4, 4.4, 1.7], B: [3.4, -2.8, 1.55], C: [6.8, 1.1, 2.0], D: [-0.6, -6.0, 1.35] };
const A = ring(CL.A[0], CL.A[1], CL.A[2], 6, Math.PI * 1.08, 'A'), B = ring(CL.B[0], CL.B[1], CL.B[2], 5, Math.PI * 0.95, 'B'), C = ring(CL.C[0], CL.C[1], CL.C[2], 7, Math.PI * 1.0, 'C'), D = ring(CL.D[0], CL.D[1], CL.D[2], 4, Math.PI * 0.8, 'D');
const F1 = A[0], F2 = B[0], F3 = D[0], POP = C[0];
F1.friend = 1; F2.friend = 2; F3.friend = 3; POP.pop = 1;
const KID1 = guest('K1', -6.6, 4.4, { face: Math.atan2(1.3, 3.4), kid: 1 }), KID2 = guest('K2', -3.2, 5.7, { face: Math.atan2(-1.3, -3.4), kid: 1 });
const GRILL = guest('GR', 8.4, -6.2, { face: 0, apron: 1 }), TABLE = guest('TB', 8.3, 3.4, { face: 0 });
const DAN = [guest('N1', -9.6, -6.2, { face: 0.3, dance: 1 }), guest('N2', -8.4, -5.4, { face: Math.PI + 0.3, dance: 1 }), guest('N3', -10.4, 5.4, { face: -0.4, dance: 1 })];
// winners and losers (what each would show of their last trade)
for (const g of [F1, F2, F3, POP, A[2], A[4], B[2], C[2], C[3], C[5], D[2], TABLE, DAN[0]]) g.win = true;
for (const g of [A[3], B[3], C[4], D[1], GRILL, DAN[1]]) g.win = false;
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
for (const g of G) {
  const rr = rng(g.id.charCodeAt(0) * 31 + g.id.charCodeAt(1));
  const o = { robe: TOPS[Math.floor(rr() * TOPS.length)], skin: SKIN[Math.floor(rr() * SKIN.length)], short: HAIR[Math.floor(rr() * HAIR.length)], s: g.kid ? 0.68 : 0.94 + rr() * 0.12, apron: !!g.apron };
  if (rr() < 0.45 && !g.kid) { delete o.short; o.hair = HAIR[Math.floor(rr() * HAIR.length)]; }
  if (g.pop) { o.robe = 0x2FA39A; o.s = 1.06; }
  g.m = person(o); g.m.rotation.y = -g.face; g.m.position.set(g.x, 0, g.z); scene.add(g.m); g.ph = rr() * 6.28; g.h = 1.75 * o.s;
}
// you: amber, a ring on the grass, walking in from the gate on frame 0
const YOU = { id: 'Y', x: -3.6, z: 0.3, face: 0, h: 1.75 };
YOU.m = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }); YOU.m.material = YOU_MAT; scene.add(YOU.m);
const YW0 = [-6.9, 0.8], YW1 = [YOU.x, YOU.z], YARR = 1.35;                             // you arrive just before the threads light (beat 2)
const youPos = t => { const u = eio(seg(t, -0.35, YARR)); return [lerp(YW0[0], YW1[0], u), lerp(YW0[1], YW1[1], u), seg(t, -0.35, YARR)]; };
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 14, 1.3); scene.add(youLight);
// the ball the kids toss
const ball = new THREE.Mesh(footballGeo(0.22), MAT); ball.castShadow = true; scene.add(ball);

// ───────────────────────── threads: who knows whom (arched tubes that grow along their length)
const head = g => [g.x, (g.h ?? 1.75) + 0.12, g.z];
function tube(a, b, lift, r, color, op = 0.9) {
  const mid = new THREE.Vector3((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + lift, (a[2] + b[2]) / 2);
  const cv = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), mid, new THREE.Vector3(...b));
  const geo = new THREE.TubeGeometry(cv, 16, r, 4, false), mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, toneMapped: false, depthWrite: false });
  const m = new THREE.Mesh(geo, mat); m.renderOrder = 4; m.userData = { n: geo.index.count, op }; scene.add(m); return m;
}
const grow = (m, u, o = 1) => { m.visible = u > 0.004 && o > 0.004; if (!m.visible) return; m.geometry.setDrawRange(0, Math.ceil(u * 16) * 24); m.material.opacity = m.userData.op * o; };
const AMB = 0xFFB21E, WHITE = 0xF4F8FF, MINT = 0x7DF2C8;
const TH = [];
const link = (a, b, t0, col = WHITE, lift = 0.7, r = 0.035) => { const th = { a, b, t0, m: tube(head(a), head(b), lift, r, col, col === AMB ? 0.95 : 0.8) }; TH.push(th); return th; };
const YT = [F1, F2, F3].map((f, k) => link(YOU, f, T.beat2 + k * 0.08, AMB, 0.9, 0.06));
const FT = [];
{ let t = T.beat2 + 0.3;
  for (const [f, mates] of [[F1, A.slice(1)], [F2, B.slice(1)], [F3, D.slice(1)]]) { for (const m of mates) { FT.push(link(f, m, t)); t += 0.045; } }
  FT.push(link(F1, F2, t)); FT.push(link(F3, KID1, t + 0.05, WHITE, 1.2));
  t += 0.12; for (const m of C.slice(1)) { FT.push(link(POP, m, t)); t += 0.04; }
  for (const [x, y] of [[A[1], A[2]], [B[1], B[2]], [C[2], C[3]], [D[1], D[2]], [A[3], A[4]], [C[5], C[6]]]) { FT.push(link(x, y, t, WHITE, 0.45, 0.03)); t += 0.03; }
}
const PT = [F1, F2, F3].map((f, k) => link(f, POP, T.beat2 + 1.15 + k * 0.06, WHITE, 1.3));     // each of your friends knows the popular one
const PX = [A[2], B[1], D[2], GRILL, TABLE, KID2, DAN[0], DAN[2], A[5]].map((g, k) => link(POP, g, T.beat2 + 1.35 + k * 0.04, WHITE, 1.6, 0.03));
// "fifty friends": threads that shoot out from the popular one over the fences, to friends all over the neighbourhood
const FAR = [], farDots = new GB();
{ const rr = rng(50); for (let k = 0; k < 50; k++) { const a = k / 50 * Math.PI * 2 + rr() * 0.1, d = 24 + rr() * 22, p = [POP.x + Math.cos(a) * d, 0.9 + rr() * 2.4, POP.z + Math.sin(a) * d]; FAR.push({ p, t0: T.fifty1 + 0.02 * k + rr() * 0.12, m: tube(head(POP), p, 3 + rr() * 5, 0.05, MINT, 0.85) }); farDots.ball(0.5, 1, 0xFFFFFF, p[0], p[1], p[2]); } }
const farDotM = new THREE.Mesh(farDots.geo(), new THREE.MeshBasicMaterial({ color: MINT, transparent: true, opacity: 0, toneMapped: false })); scene.add(farDotM);

// ───────────────────────── trades on sticks: a phone-shaped card with a green ▲ (a win) or a red ▼ (a loss); plain shapes, no real app
function card(winning, s = 1) {
  const g = new THREE.Group(), b = new GB();
  b.cyl(0.025, 0.025, 0.9, 5, 0x8A6A4A, 0, -0.6, 0);                                               // the stick
  b.box(0.06, 1.0 * s, 0.62 * s, 0x1A1D26, 0, 0, 0);                                                // frame
  b.box(0.065, 0.86 * s, 0.52 * s, winning ? 0x2FD27F : 0xFF5A4E, 0.005, 0, 0);                   // screen
  b.add(new THREE.ConeGeometry(0.17 * s, 0.26 * s, 3), 0xFFFFFF, new THREE.Matrix4().makeTranslation(0.04, 0.08 * s, 0).multiply(new THREE.Matrix4().makeRotationZ(winning ? 0 : Math.PI)).multiply(new THREE.Matrix4().makeScale(1, 1, 0.25)));
  b.box(0.07, 0.07 * s, 0.34 * s, 0xFFFFFF, 0.035, -0.24 * s, 0);                                   // a line of text
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, transparent: true, opacity: 1 });
  const m = new THREE.Mesh(b.geo(), mat); g.add(m); g.userData.mat = mat; scene.add(g); g.visible = false; return g;
}
const greyMat = new THREE.MeshBasicMaterial({ color: 0x6A6E7A, toneMapped: false, transparent: true });
const WINNERS = G.filter(g => g.win === true), LOSERS = G.filter(g => g.win === false);
WINNERS.forEach((g, k) => { g.card = card(true); g.tUp = T.trader + 0.04 * k; });
LOSERS.forEach((g, k) => { g.card = card(false); g.tUp = T.losers + 0.06 * k; });
YOU.card = card(false); YOU.tUp = T.you2;
// the cards that fly up into the feed when "winners post"
const FLY = WINNERS.filter(g => !g.friend).slice(0, 7).concat([F1, F2]);
FLY.forEach((g, k) => { g.tRe = T.feed - 0.2 + k * 0.03; g.tFly = T.feed + 0.35 + k * 0.17; g.tLand = g.tFly + 0.75; });
const CARD_DOWN = T.why + 0.45;

// ───────────────────────── the feed: a tall board that rises behind the house and fills with winning posts (plain shapes, no real app)
const FDX = 13, FDY = 1.8, FDW = 12, FDH = 14, NSLOT = 5, SLOT = FDH / NSLOT;     // a big screen at the back of the garden
const feed = new THREE.Group(); scene.add(feed);
{ const b = new GB(); b.box(0.8, FDH + 1.6, FDW + 1.6, 0x161A26, 0, FDH / 2, 0); b.box(0.1, FDH + 1.2, FDW + 1.2, 0x4A5066, 0.42, FDH / 2, 0); b.box(0.84, FDH, FDW, 0xEEF0F4, -0.03, FDH / 2, 0); b.box(0.86, 1.0, FDW, 0xFFFFFF, -0.05, FDH + 0.1, 0);
  b.cyl(0.5, 0.5, 0.2, 12, 0x161A26, -0.4, FDH + 0.35, 0, 0, 0, Math.PI / 2);
  b.box(0.5, 1.9, 0.5, 0x5A5F66, 0.5, -0.95, -4.5); b.box(0.5, 1.9, 0.5, 0x5A5F66, 0.5, -0.95, 4.5); b.box(2.2, 0.2, 1.4, 0x5A5F66, 0.5, -1.8, -4.5); b.box(2.2, 0.2, 1.4, 0x5A5F66, 0.5, -1.8, 4.5); feed.add(new THREE.Mesh(b.geo(), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }))); }
feed.position.set(FDX, FDY, 0);
const FEEDCARDS = [];
function postGeo(seed) { const rr = rng(seed), b = new GB(), w = FDW - 1.2, h = SLOT - 0.45;
  b.box(0.2, h, w, 0xFFFFFF, 0, 0, 0); b.box(0.22, h, 0.12, 0xD8DCE4, 0, 0, w / 2);
  b.ball(0.62, 1, [0xF7A600, 0xD94F70, 0x3B6FB8, 0x2FA39A, 0x7A4FA0][Math.floor(rr() * 5)], -0.18, 0.35, -w / 2 + 1.0, 0.5, 1, 1);
  b.box(0.24, 0.3, 2.6 + rr() * 2, 0x8A90A0, -0.05, 0.62, -w / 2 + 2.0 + 1.6); b.box(0.24, 0.24, 2.2 + rr() * 1.5, 0xC9CED8, -0.05, 0.05, -w / 2 + 2.0 + 1.3);
  b.box(0.26, 1.35, 4.2, 0x2FD27F, -0.06, -0.15, w / 2 - 2.6);
  b.add(new THREE.ConeGeometry(0.42, 0.58, 3), 0xFFFFFF, new THREE.Matrix4().makeTranslation(-0.22, -0.1, w / 2 - 3.9).multiply(new THREE.Matrix4().makeScale(1, 1, 0.4)));
  b.box(0.28, 0.26, 2.0, 0xFFFFFF, -0.08, -0.15, w / 2 - 2.2); return b.geo(); }
const feedMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
// arrival times: the flying cards, then a flood from the friends outside on the rehook ("a feed full of wins")
const ARR = FLY.map(g => g.tLand).concat(Array.from({ length: 12 }, (_, k) => T.full + 0.05 + k * 0.16)).sort((a, b) => a - b);
ARR.forEach((t0, k) => { const m = new THREE.Mesh(postGeo(k + 3), feedMat); m.position.set(-0.6, 0, 0); feed.add(m); FEEDCARDS.push({ m, t0 }); });
// the pile behind the feed: posts nobody made (red, greyed)
const pile = new THREE.Group(); { const b = new GB(), rr = rng(77); for (let k = 0; k < 46; k++) { const red = rr() < 0.75, x = FDX + 1.3 + rr() * 1.8, z = 7.6 + rr() * 3.0; b.box(0.62, 0.16, 1.0, red ? 0xE8463E : 0x8A8E9A, x, 0.1 + (1 - Math.min(1, Math.hypot(x - FDX - 2.2, z - 9.1) / 1.9)) * 1.5 * rr() + k * 0.01, z, 0, rr() * 3, (rr() - 0.5) * 0.4); } pile.add(new THREE.Mesh(b.geo(), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }))); } scene.add(pile);

// ───────────────────────── camera path (spherical keys around a target; dn puts the subject that many degrees below the middle of the frame)
const yHead = (g, dy = 0) => t => { const p = g === YOU ? youPos(t) : [g.x, g.z]; return [p[0], 1.1 + dy, p[1]]; };
const CAM = [
  { t: 0, tg: [-3.0, 0.9, 1.0], d: 23.5, az: -100, el: 25, dn: 1.5 },                                // frame 0: the garden party, you walking in from the gate
  { t: 1.3, tg: [-2.5, 1.0, 0.8], d: 22, az: -97, el: 24, dn: 1.5, mv: 1 },
  { t: T.beat2 + 0.2, tg: [-2.0, 1.0, 0.6], d: 21.5, az: -95, el: 24, dn: 1.5 },                       // beat 2: the threads light up
  { t: T.friend + 0.15, tg: [-1.6, 1.2, 2.2], d: 13.5, az: -112, el: 14, dn: 4, mv: 3 },            // "every friend": you and your first friend's ring
  { t: T.knows - 0.1, tg: [-1.4, 1.2, 2.0], d: 13.0, az: -110, el: 14, dn: 4 },
  { t: T.knows + 0.25, tg: [-0.4, 1.3, -0.5], d: 21, az: -90, el: 18, dn: 2, mv: 3 },              // "knows more people": the counts over your three friends
  { t: T.you1 - 0.1, tg: [-0.6, 1.3, -0.5], d: 20.4, az: -90, el: 18, dn: 2 },
  { t: T.you1 + 0.25, tg: yHead(YOU), d: 9.0, az: -95, el: 12, dn: 7, mv: 3 },                      // "than you": you, with your three
  { t: T.turn - 0.05, tg: yHead(YOU), d: 8.6, az: -99, el: 12, dn: 7 },
  { t: T.trader + 0.1, tg: [0.4, 2.2, 0.2], d: 21, az: -94, el: 12, dn: 2, mv: 3 },                 // the turn: the guests hold up their trades
  { t: T.win2 - 0.1, tg: [1.0, 2.3, 0.4], d: 18.5, az: -97, el: 10, dn: 2 },
  { t: T.why + 0.2, tg: [POP.x, 1.4, POP.z], d: 12.5, az: -86, el: 14, dn: 5, mv: 3 },             // "here's why": the popular one
  { t: T.fifty1 - 0.05, tg: [POP.x, 1.4, POP.z], d: 12, az: -88, el: 15, dn: 5 },
  { t: T.fifty1 + 1.0, tg: [POP.x, 0, POP.z], d: 64, az: -92, el: 52, dn: 4, mv: 1 },               // "fifty friends": up high, the threads cross the fences
  { t: T.lists, tg: [POP.x, 0, POP.z], d: 70, az: -95, el: 55, dn: 3 },
  { t: T.b5 + 0.5, tg: [0.6, 1.2, -0.4], d: 20.5, az: -92, el: 26, dn: 5, mv: 1 },                 // "counted again and again": you, your friends, the popular one
  { t: T.again2 + 0.4, tg: [1.0, 1.2, -0.4], d: 19.5, az: -90, el: 25, dn: 5 },
  { t: T.facebook + 0.4, tg: [1.5, 0.5, 0.5], d: 40, az: -96, el: 34, dn: 1, mv: 1 },                // "on Facebook": the whole party under the study's board
  { t: T.fewer + 0.4, tg: [2.0, 0.5, 0.5], d: 37, az: -93, el: 32, dn: 1 },
  { t: T.feed + 0.8, tg: [6, 6.5, 0], d: 34, az: -95, el: 11, dn: 2, mv: 1 },                       // "in your feed": a big screen rises at the back of the garden
  { t: T.post + 0.4, tg: [7, 6.5, 0.3], d: 31, az: -97, el: 11, dn: 2 },
  { t: T.losers + 0.25, tg: [B[3].x, 1.6, B[3].z], d: 8.5, az: -62, el: 26, dn: 5, mv: 3 },          // "losers go quiet": a red card, put away
  { t: T.quiet + 0.45, tg: [B[3].x, 1.6, B[3].z], d: 8.2, az: -65, el: 26, dn: 5 },
  { t: T.rehook + 0.75, tg: [13, 6.5, 0.3], d: 23.6, az: -88.3, el: -13, dn: 0, mv: 1 },              // rehook: you, from behind, under a screen full of wins
  { t: T.behind8 + 0.2, tg: [13, 6.5, 0.3], d: 22.6, az: -88.8, el: -13.4, dn: 0 },
  { t: T.isnt + 0.25, tg: yHead(YOU, 0.2), d: 7.0, az: -96, el: 9, dn: 9, mv: 3 },                  // "it isn't": you, close
  { t: T.b10 + 0.5, tg: [YOU.x + 1.6, 1.2, YOU.z + 1.4], d: 12, az: -112, el: 11, dn: 13, mv: 1 },  // you and a friend under the two rows
  { t: T.b11 + 1.8, tg: [YOU.x + 1.6, 1.2, YOU.z + 1.4], d: 11, az: -106, el: 11, dn: 13 },
  { t: T.b12 - 0.1, tg: [YOU.x + 1.6, 1.2, YOU.z + 1.4], d: 10.6, az: -104, el: 11, dn: 13 },
  { t: T.b12 + 0.9, tg: [2.7, 1.5, -19.6], d: 36, az: -8, el: 12, dn: 2, mv: 1 },                     // "who stayed home": over the fence, the neighbours' windows
  { t: T.stayed + 0.3, tg: [2.7, 1.5, -19.6], d: 34.5, az: -10, el: 12, dn: 2 },
  { t: T.lost + 0.2, tg: [14.6, 0.8, 9.0], d: 14, az: -55, el: 28, dn: 3, mv: 1 },             // "the feed hides who lost": behind the screen, the pile
  { t: T.lost + 0.55, tg: [14.6, 0.8, 9.0], d: 13.6, az: -58, el: 28, dn: 3 },
  { t: T.maybe1 + 0.95, tg: yHead(YOU), d: 13, az: -100, el: 17, dn: 12, mv: 1 },                    // "maybe you're not behind": you, at dusk
  { t: DUR + 0.4, tg: yHead(YOU), d: 11.8, az: -106, el: 17, dn: 12 },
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

// ───────────────────────── overlay (captions, banner, labels)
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
const chip = mk('chip', ''), chipA = mk('chip am', 'same reason · your trading feed');
const youTag = mk('tag am lg', 'you · <b>3</b>'), fTags = [F1, F2, F3].map(f => mk('tag lg', `<b>${{ 1: 8, 2: 7, 3: 6 }[f.friend]}</b> friends`));
const popTag = mk('tag gr lg', 'the popular one'), cntTag = mk('tag am lg', 'counted <b>×1</b>');
// fifty friend lists, every one with the popular one in it
const listsEl = mk('lists', '<div class="t">his name is in <b>50</b> friend lists</div><div class="g">' + '<i><s></s><s></s><s></s><u></u></i>'.repeat(50) + '</div>');
const listIs = [...listsEl.querySelectorAll('.g i')];
const fbEl = mk('board fbb', '<div class="t">Facebook · May 2011 · 721 million people</div><div class="row"><b>9</b>in<b>10</b></div><div class="y pips">' + '<i></i>'.repeat(10) + '</div><div class="src2">had fewer friends than their friends</div><div class="src">92.7% below their friends’ average · Ugander et al. 2011</div>');
const fbPips = [...fbEl.querySelectorAll('.pips i')], fbS2 = fbEl.querySelector('.src2'), fbSrc = fbEl.querySelector('.src');
const postTag = mk('tag gr', 'winners post'), quietTag = mk('tag grey', 'losers go quiet');
const rehookChip = mk('chip am', 'a feed full of wins'), youRed = mk('tag am', 'you · your loss');
// two rows of ten trades: the same record, what you see of each
const PAT = 'GRGGRRGRGR';
const rowsEl = mk('strip two sq', '<div class="rw"><span>you · all <b>10</b> trades</span><div class="d">' + [...PAT].map(() => '<i></i>').join('') + '</div></div><div class="rw"><span>your friend · what he posts</span><div class="d">' + [...PAT].map(() => '<i></i>').join('') + '</div></div><div class="f">same record: <b>5</b> wins in <b>10</b></div>');
const rows = [...rowsEl.querySelectorAll('.d')].map(d => [...d.children]), rowsF = rowsEl.querySelector('.f');
const SQT = [...PAT].map((c, i) => T.five10 + 0.1 + i * (T.ten10 + 0.35 - T.five10 - 0.1) / 9);
const HIDE = [...PAT].map((c, i) => c === 'R' ? T.just + 0.1 + [...PAT].slice(0, i).filter(x => x === 'R').length * 0.12 : null);
const homeTags = [0, 1].map(() => mk('tag grey', 'stayed home')), lostTag = mk('tag grey', 'lost · never posted');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Facebook, May 2011: 92.7% of 721M users had fewer friends than their friends’ average (Ugander et al.).\nPosting: Sui & Wang, Review of Finance 2025. Five wins in ten is an example. Not financial advice.';
const setTxt = (e, s) => { if (e.innerHTML !== s) e.innerHTML = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  const y = youPos(t);
  // you and your friends' counts
  putW(youTag, proj(y[0], 2.75, y[1]), Math.max(win(t, T.you1, T.turn + 0.3, 0.15, 0.2), win(t, T.b5 + 0.4, T.counted - 0.1, 0.2, 0.2)), pop(t, T.you1));
  [F1, F2, F3].forEach((f, k) => putW(fTags[k], proj(f.x, 2.85, f.z), Math.max(win(t, T.knows + k * 0.18, T.turn + 0.1, 0.15, 0.2), win(t, T.b5 + 0.45 + k * 0.1, T.counted - 0.1, 0.2, 0.2)), pop(t, T.knows + k * 0.18)));
  put(chipA, W / 2, 472, win(t, T.same, T.why + 0.2, 0.2, 0.2), pop(t, T.same));
  putW(popTag, proj(POP.x, 2.9, POP.z), win(t, T.why + 0.15, T.fifty1 + 0.6, 0.2, 0.25), pop(t, T.why + 0.15));
  // fifty lists
  { const o = win(t, T.turns, T.b5 + 0.25, 0.22, 0.25); listIs.forEach((e, i) => setCls(e, t >= T.fifty2 + 0.05 + i * 0.016 ? 'on' : '')); put(listsEl, W / 2, 1060, o, pop(t, T.turns)); }
  // counted again and again
  { const n = t >= T.again2 ? 3 : t >= T.again1 ? 2 : t >= T.counted ? 1 : 0; if (n) setTxt(cntTag, `counted <b>×${n}</b>`);
    putW(cntTag, proj(POP.x, 2.95, POP.z), win(t, T.counted, T.fb + 0.1, 0.15, 0.2), pop(t, T.counted) * (1 + 0.1 * Math.max(win(t, T.again1, T.again1 + 0.25, 0.06, 0.18), win(t, T.again2, T.again2 + 0.25, 0.06, 0.18)))); }
  // the study: nine in ten
  { const o = win(t, T.facebook, T.b7 + 0.1, 0.22, 0.25); fbPips.forEach((e, i) => setCls(e, i < 9 && t >= T.nine + 0.05 + i * 0.075 ? 'on' : t >= T.ten6 + 0.2 && i === 9 ? 'lo' : ''));
    fbS2.style.opacity = seg(t, T.fewer, T.fewer + 0.3).toFixed(2); fbSrc.style.opacity = seg(t, T.fewer + 0.6, T.fewer + 0.9).toFixed(2); put(fbEl, W / 2, 1040, o, pop(t, T.facebook)); }
  // winners post, losers go quiet
  { const g = FLY[1]; putW(postTag, proj(g.x, 3.6, g.z), win(t, T.winners, T.losers - 0.1, 0.15, 0.2), pop(t, T.winners)); }
  putW(quietTag, proj(B[3].x, 3.4, B[3].z), win(t, T.losers + 0.2, T.rehook - 0.05, 0.15, 0.2), pop(t, T.losers + 0.2));
  put(rehookChip, W / 2, 412, win(t, T.full, T.isnt + 0.1, 0.18, 0.2), pop(t, T.full));
  putW(youRed, proj(y[0], 3.3, y[1]), win(t, T.behind8 - 0.05, T.isnt + 0.9, 0.15, 0.2), pop(t, T.behind8 - 0.05), 1, 700, 1500);
  // two rows of ten
  { const o = win(t, T.b10 + 0.1, T.b12 - 0.05, 0.22, 0.25);
    rows.forEach((r, ri) => r.forEach((e, i) => { const on = t >= SQT[i], c = PAT[i] === 'G' ? 'g' : 'r'; let cl = on ? c : ''; if (ri === 0 && on && t >= T.all && t < T.his) cl += ' hl'; if (ri === 1 && HIDE[i] != null && t >= HIDE[i]) cl = 'x'; setCls(e, cl); }));
    setTxt(rowsF, t < T.just + 0.6 ? 'same record: <b>5</b> wins in <b>10</b>' : 'you see: yours <b>5</b> in <b>10</b> · his <b>5</b> in <b>5</b>');
    rowsF.style.opacity = (t < T.just + 0.6 ? seg(t, T.ten10 + 0.35, T.ten10 + 0.6) : seg(t, T.wins11, T.wins11 + 0.25)).toFixed(2);
    put(rowsEl, W / 2, 900, o, pop(t, T.b10 + 0.1)); }
  STAYED.slice(0, 2).forEach((p, k) => putW(homeTags[k], proj(p[0], p[1], p[2]), win(t, T.stayed + k * 0.2, T.feed12 + 0.2, 0.15, 0.2), pop(t, T.stayed + k * 0.2), 1, 700, 1450));
  putW(lostTag, proj(FDX + 2.2, 2.6, 9.1), win(t, T.lost, T.maybe1 + 0.2, 0.15, 0.2), pop(t, T.lost), 1, 700, 1450);
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 920, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _bv = new THREE.Vector3(), _bs = new THREE.Vector3(), _q0 = new THREE.Quaternion();
function cardAt(g, t, base, h) {          // a card held up over a guest's head; faces the camera around y
  const c = g.card; if (!c) return;
  let show = 0, pos = [base[0], h, base[1]], greyed = 0;
  if (g === YOU) show = t < CARD_DOWN + 0.3 ? (t >= g.tUp ? pop(t, g.tUp) * (1 - seg(t, CARD_DOWN, CARD_DOWN + 0.3)) : 0) : t >= T.behind8 - 0.35 && t < T.b10 + 0.3 ? pop(t, T.behind8 - 0.35) * (1 - seg(t, T.b10, T.b10 + 0.3)) : 0;
  else if (g.win === true) {
    show = t < CARD_DOWN + 0.3 ? (t >= g.tUp ? pop(t, g.tUp) * (1 - seg(t, CARD_DOWN, CARD_DOWN + 0.3)) : 0) : g.tRe != null && t >= g.tRe ? pop(t, g.tRe) : 0;
    if (g.tFly && t >= g.tFly) { const u = seg(t, g.tFly, g.tLand), e = eio(u), top = [FDX - 1, FDY + FDH - SLOT / 2, 0];
      pos = [lerp(base[0], top[0], e), lerp(h, top[1], e) + Math.sin(Math.PI * u) * 3.5, lerp(base[1], top[2], e)]; show *= 1 - seg(t, g.tLand - 0.12, g.tLand); }
  } else if (g.win === false) { show = t >= g.tUp ? pop(t, g.tUp) * (1 - seg(t, T.quiet + 0.25, T.quiet + 0.75)) : 0; greyed = seg(t, T.quiet - 0.1, T.quiet + 0.25); pos[1] = h - 0.55 - 0.9 * seg(t, T.quiet + 0.2, T.quiet + 0.75); }
  c.visible = show > 0.01; if (!c.visible) return;
  c.position.set(pos[0], pos[1], pos[2]); c.scale.setScalar(show * (g === YOU ? 1.05 : 1));
  c.rotation.set(0, Math.atan2(camera.position.x - pos[0], camera.position.z - pos[2]) - Math.PI / 2, 0);
  c.children[0].material = greyed > 0.5 ? greyMat : c.userData.mat;
}
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  setCamera(t);
  // guests: they chat (a small bob and a turn of the head), dancers sway, the kids toss a ball; losers drop their heads when they go quiet
  for (const g of G) {
    const ph = g.ph, chat = Math.sin(t * 3.1 + ph);
    let yb = Math.max(0, chat) * 0.05, rz = 0, ry = -g.face + Math.sin(t * 0.9 + ph) * 0.18;
    if (g.dance) { yb = Math.abs(Math.sin(t * 5.2 + ph)) * 0.22; rz = Math.sin(t * 2.6 + ph) * 0.14; ry += Math.sin(t * 1.3 + ph) * 0.6; }
    if (g.kid) { yb = Math.abs(Math.sin(t * 6 + ph)) * 0.12; }
    if (g.win === false) rz += -0.22 * seg(t, T.quiet, T.quiet + 0.4);
    g.m.position.set(g.x, yb, g.z); g.m.rotation.set(0, ry, rz);
    cardAt(g, t, [g.x, g.z], (g.h ?? 1.75) + 1.05 + yb);
  }
  { const k = (t * 0.83) % 1, from = Math.floor(t * 0.83) % 2 ? KID2 : KID1, to = from === KID1 ? KID2 : KID1; ball.position.set(lerp(from.x, to.x, k), 1.2 + Math.sin(Math.PI * k) * 2.6, lerp(from.z, to.z, k)); ball.rotation.set(t * 4, t * 3, 0); }
  // you: walk in, then stand
  { const p = youPos(t), walk = p[2] > 0 && p[2] < 1 ? 1 : 0; YOU.m.position.set(p[0], walk * Math.abs(Math.sin(t * 9)) * 0.09, p[1]); YOU.m.rotation.set(0, walk ? -Math.atan2(YW1[1] - YW0[1], YW1[0] - YW0[0]) : -0.2 + Math.sin(t * 0.8) * 0.15, walk * Math.sin(t * 9) * 0.05);
    cardAt(YOU, t, [p[0], p[1]], 2.8);
    youRing.position.set(p[0], 0.05, p[1]); youRing.scale.setScalar(1.2 + 0.08 * Math.sin(t * 5));
    YOU_MAT.emissiveIntensity = 0.12 + 0.55 * night; youLight.position.set(p[0] + 0.4, 3.4, p[1] + 0.5); youLight.intensity = 24 * night; }
  // threads
  const fade = 1 - seg(t, T.turn + 0.2, T.trader + 0.4) * 0.75;                                          // dim when the cards come up, back for "here's why"
  const back2 = Math.max(fade, seg(t, T.why, T.why + 0.4) * (1 - seg(t, T.fb + 0.3, T.fb + 1.0)) * 1.0);
  const off = 1 - seg(t, T.b7 - 0.2, T.b7 + 0.5);
  for (const th of YT) grow(th.m, eo(seg(t, th.t0, th.t0 + 0.35)), (t < T.why ? fade : back2) * off);
  for (const th of FT) grow(th.m, eo(seg(t, th.t0, th.t0 + 0.3)), (t < T.why ? fade : back2 * 0.85) * off);
  PT.forEach((th, k) => { const hot = [T.counted, T.again1, T.again2][k], hl = win(t, hot, hot + 0.55, 0.05, 0.3); grow(th.m, eo(seg(t, th.t0, th.t0 + 0.4)), Math.min(1, (t < T.why ? fade : back2) + hl) * off); th.m.material.color.setHex(hl > 0.05 ? AMB : WHITE); th.m.scale.setScalar(1); });
  for (const th of PX) grow(th.m, eo(seg(t, th.t0, th.t0 + 0.3)), (t < T.why ? fade : back2) * off * (1 + 0.4 * win(t, T.b4, T.fifty1 + 0.5, 0.2, 0.3)));
  const farO = win(t, T.fifty1, T.b5 + 0.6, 0.05, 0.5);
  for (const f of FAR) grow(f.m, eo(seg(t, f.t0, f.t0 + 0.45)), farO);
  farDotM.material.opacity = farO * seg(t, T.fifty1 + 0.4, T.fifty1 + 0.9);
  // the feed board rises behind the house; posts arrive at the top and push the others down
  { const up = back(seg(t, T.feed - 0.05, T.feed + 0.75)); feed.visible = t > T.feed - 0.05; feed.scale.set(1, Math.max(0.001, up), 1);
    let n = 0; for (const c of FEEDCARDS) if (t >= c.t0) n++;
    FEEDCARDS.forEach((c, k) => { const age = n - 1 - k, slide = k === n - 1 ? 0 : 0; if (t < c.t0) { c.m.visible = false; return; }
      const yTop = FDH - SLOT / 2, ins = eo(seg(t, c.t0, c.t0 + 0.25)), prev = FEEDCARDS.filter(x => x.t0 <= t && x.t0 > c.t0); let yy = yTop; for (const x of prev) yy -= SLOT * eo(seg(t, x.t0, x.t0 + 0.25));
      c.m.visible = yy > -SLOT * 0.4; c.m.position.y = yy; c.m.scale.set(1, ins, ins); }); }
  pile.visible = t > T.b7;
  // the garden
  balloons.forEach((b, k) => { b.position.y = 2.6 + (k % 3) * 0.35 + Math.sin(t * 1.7 + b.userData.ph) * 0.16; b.rotation.z = Math.sin(t * 1.1 + b.userData.ph) * 0.12; });
  smoke.forEach((m, k) => { const u = ((t * 0.32 + k / smoke.length) % 1); m.position.set(9.5 + Math.sin(u * 5 + k) * 0.3 + u * 1.2, 1.5 + u * 4.2, -6.2 + u * 0.6); m.scale.setScalar(0.6 + u * 1.6); m.material.opacity = 0.55 * (1 - u) * Math.min(1, u * 6); });
  winMat.opacity = 0.15 + 0.85 * seg(t, T.b12 - 1.0, T.b12 + 0.6); silMat.opacity = winMat.opacity * 0.95; PORCH.forEach(L => { L.intensity = 30 * seg(t, T.b12 - 0.5, T.b12 + 0.8); });
  { const lit = seg(t, T.isnt, T.b10 + 1.5); bulbM.color.setRGB(lerp(0.85, 1, lit), lerp(0.82, 0.92, lit), lerp(0.75, 0.62, lit)); bulbGlow.material.opacity = 0.75 * lit;
    BULBS.forEach((p, i) => { const near = c01((camera.position.distanceTo(_bv.set(p[0], p[1], p[2])) - 2.2) / 2.5); _q.copy(camera.quaternion); bulbGlow.setMatrixAt(i, _m4.compose(_bv, _q, _bs.set(0.9 * near, 0.9 * near, 0.9 * near))); bulbs.setMatrixAt(i, _m4.compose(_bv, _q0, _bs.set(near, near, near))); }); bulbGlow.instanceMatrix.needsUpdate = true; bulbs.instanceMatrix.needsUpdate = true; }
  dome.position.copy(camera.position); stars.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(150, Math.max(22, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 340, camTg.y + sd[1] * 340, camTg.z + sd[2] * 340);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[FDX - 0.6, FDX + 0.6, -FDW / 2 - 1, FDW / 2 + 1, 0, FDY + FDH + 1.5, 'feed'], [16, 24, -5.5, 6.5, 0, 10.5, 'house']];
  for (const h of homes) if (!h.main) boxes.push([h.x - 5, h.x + 5, h.z - 4, h.z + 4, 0, 9, 'neighbour']);
  for (const [x, z] of TRUNKS) boxes.push([x - 2.5, x + 2.5, z - 2.5, z + 2.5, 0, 9, 'tree']);
  for (const g of G.concat([YOU])) boxes.push([g.x - 0.5, g.x + 0.5, g.z - 0.5, g.z + 0.5, 0, 2.2, 'guest ' + g.id]);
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', yt: YT.map(x => r3(x.t0)), ft: FT.map(x => r3(x.t0)), pt: PT.map(x => r3(x.t0)), far: FAR.map(x => r3(x.t0)),
  cards: WINNERS.map(g => r3(g.tUp)), lose: LOSERS.map(g => r3(g.tUp)), fly: FLY.map(g => [r3(g.tFly), r3(g.tLand)]), posts: ARR.map(r3),
  lists: listIs.map((e, i) => r3(T.fifty2 + 0.05 + i * 0.016)), pips: [...Array(9)].map((_, i) => r3(T.nine + 0.05 + i * 0.075)), squares: SQT.map(r3), hide: HIDE.filter(x => x != null).map(r3), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
