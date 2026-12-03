// Everyone's Shortcut — episode 42 (turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: an avenue jammed at rush hour, and the side street your map app sends you down. Every car behind you gets
// the same tip and turns too, so the shortcut fills from the far end back to the avenue (a car-following model, below). At the turn a chart
// board rises behind the side street: the pattern that worked, then the crowd of dots that piles onto it. The light goes, the jam stays.
import * as THREE from 'three';
import { SKIN, MAT, rng, GB, person, bushTree, tower, house, lamp, WIN_LIT } from './kit.js';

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
const R = rng(20261203);
const OPEN = Object.assign({ words: 'scene', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                // the second event: every car behind you gets the same tip, and they all turn
  shortcut: wt(1, 'shortcut') - 0.1, everyone: wt(1, 'everyone') - 0.1,
  turn: S(2) - 0.05, trading: wt(2, 'trading') - 0.1, dies: wt(2, 'dies') - 0.08, same: wt(2, 'same') - 0.1,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, driver: wt(4, 'driver') - 0.1, fastest: wt(4, 'fastest') - 0.1,
  b5: S(5) - 0.05, classic: wt(5, 'classic') - 0.1, four: wt(5, 'four') - 0.1, pick: wt(5, 'pick') - 0.1, one5: wt(5, 'one') - 0.1,
  b6: S(6) - 0.05, makes: wt(6, 'makes') - 0.1, every: wt(6, 'every') - 0.1, fifteen: wt(6, 'fifteen') - 0.1, later: wt(6, 'later') - 0.1,
  b7: S(7) - 0.05, pattern: wt(7, 'pattern') - 0.1, short7: wt(7, 'shortcut') - 0.1,
  b8: S(8) - 0.05, pays: wt(8, 'pays') - 0.1, every8: wt(8, 'everyone') - 0.1, knows: wt(8, 'knows') - 0.1,
  rehook: S(9) - 0.05, months: wt(9, 'months') - 0.1, proof: wt(9, 'proof') - 0.1,
  b10: S(10) - 0.05, crowd: wt(10, 'crowd') - 0.1,
  b11: S(11) - 0.05, n97: wt(11, 'ninety-seven') - 0.1, papers: wt(11, 'papers') - 0.1,
  b12: S(12) - 0.05, published: wt(12, 'published') - 0.1, half: wt(12, 'half') - 0.1,
  b13: S(13) - 0.05, best: wt(13, 'best') - 0.1, most: wt(13, 'most') - 0.1,
  b14: S(14) - 0.05, cars: wt(14, 'cars') - 0.1, see: wt(14, 'see') - 0.1, four2: wt(14, 'four', 1) - 0.1, traders: wt(14, 'traders') - 0.1, wont: wt(14, "won't") - 0.1,
  b15: S(15) - 0.05, maybe1: wt(15, 'Maybe', 0) - 0.1, maybe2: wt(15, 'Maybe', 1) - 0.1, popular: wt(15, 'popular') - 0.1,
  end: E(15),
};
T.use = T.end + 0.3;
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
  NIGHT: P(0x070B24, 0x141C4B, 0x30326A, 0x262A5E, 0xB4C2FF, 2.1, 0x5567C4, 0x3A3048, 1.55, 1, 1, 200, 42, 0xFFF4D6, 30),
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 205, 52, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.5, 0, 0.1, 230, 26, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.6, 0xA98AC0, 0x8A5A44, 1.2, 0.12, 0.5, 250, 10, 0xFFB060, 50),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.7, 0x5A62B0, 0x3A2A40, 1.15, 0.65, 0.85, 240, 36, 0xFFF4D6, 30),
};
// rush hour in the morning sun; the day goes while you sit in the shortcut
const SKY = [[0, 'DAY'], [T.rehook - 0.4, 'DAY'], [T.b10 + 1.2, 'GOLDEN'], [T.b12, 'GOLDEN'], [T.b14 - 0.2, 'SUNSET'], [T.b15 - 0.4, 'DUSK'], [T.b15 + 1.8, 'NIGHT'], [DUR + 1, 'NIGHT']];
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
const starG = new THREE.BufferGeometry(); { const a = []; for (let i = 0; i < 700; i++) { const u = R(), th = R() * Math.PI * 2, y = 0.04 + 0.96 * u, r = Math.sqrt(1 - y * y); a.push(r * Math.cos(th) * 2200, y * 2200, r * Math.sin(th) * 2200); } starG.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); }
const starM = new THREE.PointsMaterial({ color: 0xffffff, size: 2.6, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false, toneMapped: false });
const stars = new THREE.Points(starG, starM); scene.add(stars);
function radial(inner, outer) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
const GLOWTX = radial('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)');
const orbM = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false, depthWrite: false });
const orb = new THREE.Mesh(new THREE.CircleGeometry(1, 28), orbM); scene.add(orb);
const haloM = new THREE.MeshBasicMaterial({ map: radial('rgba(255,255,255,0.55)', 'rgba(255,255,255,0)'), transparent: true, fog: false, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending });
const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), haloM); scene.add(halo);

// ───────────────────────── the place. x runs east along the avenue, z south. Traffic keeps left: eastbound lanes on the north half
// (z -5.5 outer, z -2 inner), westbound on the south half. The shortcut: north up a cross street at x -43, east along the side street
// at z -30, south down a cross street at x 63, back onto the avenue.
const XB = -43, XD = 63, ZS = -30, ZL = -5.5, ZI = -2;
const ground = new THREE.Mesh(new THREE.PlaneGeometry(5000, 5000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xB9C59E })); ground.receiveShadow = true; scene.add(ground);
const ASP = 0x4D525E, PAVE = 0xDCD5C6, LINE = 0xF4F1EA;
const world = new GB();
world.box(520, 0.06, 16, ASP, 10, 0.03, 0);                                                      // the avenue (x -250 .. 270)
for (let x = -248; x < 268; x += 6) { world.box(3.0, 0.02, 0.16, LINE, x, 0.07, -3.75); world.box(3.0, 0.02, 0.16, LINE, x, 0.07, 3.75); }
world.box(520, 0.02, 0.18, 0xE8C35A, 10, 0.07, -0.16); world.box(520, 0.02, 0.18, 0xE8C35A, 10, 0.07, 0.16);
for (const z of [-7.85, 7.85]) world.box(520, 0.02, 0.14, LINE, 10, 0.07, z);
const paveX = (x0, x1, z, w = 3.4) => world.box(x1 - x0, 0.14, w, PAVE, (x0 + x1) / 2, 0.07, z);
paveX(-250, XB - 3.2, -9.7); paveX(XB + 3.2, XD - 3.2, -9.7); paveX(XD + 3.2, 270, -9.7); paveX(-250, 270, 9.7);
world.box(XD - XB + 6.4, 0.06, 6.4, ASP, (XB + XD) / 2, 0.03, ZS);                                  // the side street
for (let x = XB + 4; x < XD - 4; x += 6) world.box(3.0, 0.02, 0.14, LINE, x, 0.07, ZS);              // its centre dashes (one lane each way)
paveX(XB - 3.2 - 16, XD + 3.2 + 16, ZS - 4.8); paveX(XB + 3.2, XD - 3.2, ZS + 4.8);
for (const x of [XB, XD]) { world.box(6.4, 0.06, 22.2, ASP, x, 0.031, (ZS + 3.2 - 8) / 2 + 0); for (const s of [-1, 1]) world.box(1.6, 0.14, 19.0, PAVE, x + s * 4.0, 0.07, -17.5); }
for (const x of [XB, XD]) for (let k = 0; k < 6; k++) world.box(0.9, 0.02, 3.4, LINE, x - 2.6 + k * 1.05, 0.072, -9.7);   // zebra crossings over the cross streets
for (let x = -246; x < 268; x += 4.2) { world.box(0.06, 0.02, 3.3, 0xC9C1B0, x, 0.145, -9.7); world.box(0.06, 0.02, 3.3, 0xC9C1B0, x, 0.145, 9.7); }
scene.add(world.mesh());
// a park strip south of the avenue (low, so the camera can look over it), trees, lamps, a bus stop with people
const PARK = new THREE.Mesh(new THREE.PlaneGeometry(520, 40).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x8CC266 })); PARK.position.set(10, 0.02, 31.5); PARK.receiveShadow = true; scene.add(PARK);
const LAMP_GLOW = [];
for (let x = -236; x < 262; x += 26) for (const zs of [-1, 1]) {
  const m = lamp(6.2); m.position.set(x + (zs > 0 ? 13 : 0), 0, zs * 11.0); m.rotation.y = zs > 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(m);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWTX, color: 0xFFD9A0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); sp.position.set(x + (zs > 0 ? 13 : 0), 6.05, zs * 11.0 - zs * 1.25); sp.scale.setScalar(5); scene.add(sp); LAMP_GLOW.push(sp); }
{ const tr = rng(5); for (let k = 0; k < 60; k++) { const m = bushTree(4.2 + tr() * 2.6, tr); m.position.set(-240 + k * 8.4 + tr() * 3, 0, 16 + tr() * 22); scene.add(m); }
  for (let k = 0; k < 22; k++) { const m = bushTree(3.6 + tr() * 2, tr); m.position.set(XB + 6 + k * 4.6, 0, ZS - 8.0 + (k % 2) * 0.4); m.scale.setScalar(0.8); scene.add(m); } }
const busStop = new GB(); busStop.box(0.16, 2.6, 0.16, 0x5A5F66, -27.6, 1.3, 10.3); busStop.box(0.16, 2.6, 0.16, 0x5A5F66, -32.4, 1.3, 10.3); busStop.box(5.6, 0.12, 1.6, 0x2F6FD8, -30, 2.62, 10.6); busStop.box(5.2, 1.8, 0.08, 0xBFE3F2, -30, 1.5, 11.3);
scene.add(busStop.mesh());
// houses: one row between the avenue and the side street (fronts on the avenue), one row facing the side street, towers behind
const SOLIDS = [];                                                     // [x0, x1, z0, z1, h] for the camera check
const HPAL = [0xB8644A, 0xC98556, 0xD9A45F, 0x9C6B5A, 0xE6D3B0, 0x8FA6B8, 0xC7B79A];
{ const hr = rng(21);
  for (let x = XB + 6.5; x < XD - 6; ) { const w = 8 + hr() * 3.5; if (x + w > XD - 4.5) break; const h = 5.2 + hr() * 2.8, d = 9; const m = house(w, h, d, { rand: hr, color: HPAL[Math.floor(hr() * HPAL.length)], front: 1, shop: hr() < 0.5 }); m.position.set(x + w / 2, 0, -16.6); scene.add(m); SOLIDS.push([x, x + w, -21.1, -12.1, h + 3]); x += w + 1.3; }
  for (let x = XB - 18; x < XD + 20; ) { const w = 8 + hr() * 3.5, h = 5.6 + hr() * 3.0, d = 9; const m = house(w, h, d, { rand: hr, color: HPAL[Math.floor(hr() * HPAL.length)], front: 1 }); m.position.set(x + w / 2, 0, -42.2); m.rotation.y = 0; scene.add(m); SOLIDS.push([x, x + w, -46.7, -37.7, h + 3]); x += w + 1.6; }
  const TPAL = [[0xE8E1D2, 0x6F8FA8], [0xD9C9B0, 0x5E7F9A], [0xC9D3D9, 0x4E6E8A], [0xE3D0B8, 0x7A8F9F], [0xD6D9DD, 0x55708C], [0xEADFCF, 0x8AA0B2]];
  const TW = (x, z, w, d, h) => { const pal = TPAL[Math.floor(hr() * TPAL.length)]; const g = tower(w, h, d, { rand: hr, color: pal[0], glass: pal[1], floor: 3.4, litP: 0.55, crown: h > 44 && hr() < 0.5 }); g.position.set(x, 0, z); scene.add(g); SOLIDS.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2, h + 4]); };
  for (let k = 0; k < 16; k++) TW(-150 + k * 22 + hr() * 6, -92 - hr() * 30, 13 + hr() * 8, 13 + hr() * 6, 22 + hr() * 36);
  for (let k = 0; k < 9; k++) { TW(-240 + k * 21 + hr() * 4, -26 - hr() * 6, 13 + hr() * 5, 14 + hr() * 6, 14 + hr() * 20); }
  for (let k = 0; k < 9; k++) { TW(XD + 22 + k * 21 + hr() * 4, -26 - hr() * 6, 13 + hr() * 5, 14 + hr() * 6, 14 + hr() * 20); } }

// ───────────────────────── the chart board behind the side street (it rises at the turn): a dark panel on two legs, facing south (+z)
const BX = 10, BZ = -58, BY = 21, BW = 34, BH = 18;
const board = new THREE.Group(); scene.add(board);
{ const b = new GB(); b.box(BW, BH, 1.0, 0x141826, 0, BY, 0); b.box(BW + 1.6, 1.0, 1.3, 0x3A4156, 0, BY + BH / 2 + 0.5, 0); b.box(BW + 1.6, 1.0, 1.3, 0x3A4156, 0, BY - BH / 2 - 0.5, 0);
  b.box(1.0, BH + 2, 1.3, 0x3A4156, -BW / 2 - 0.5, BY, 0); b.box(1.0, BH + 2, 1.3, 0x3A4156, BW / 2 + 0.5, BY, 0);
  for (const x of [-BW / 3, BW / 3]) b.cyl(0.7, 0.9, BY - BH / 2, 8, 0x5A5F66, x, (BY - BH / 2) / 2, -0.8);
  for (let k = 1; k < 4; k++) b.box(BW - 4, 0.12, 0.2, 0x262C3E, 0, BY - BH / 2 + k * BH / 4, 0.55);           // faint grid
  const m = b.mesh(); m.castShadow = true; board.add(m); }
const GREEN = new THREE.Color(0x2FD27F), RED = new THREE.Color(0xFF5A4E), AMB = new THREE.Color(0xF7A600);
const NSEG = 48, lineM = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
const lineI = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 0.5), lineM, NSEG); lineI.frustumCulled = false; board.add(lineI);
const headM = new THREE.Mesh(new THREE.SphereGeometry(0.8, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); board.add(headM);
const NDOT = 260, dotI = new THREE.InstancedMesh(new THREE.SphereGeometry(0.3, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), NDOT); dotI.frustumCulled = false; board.add(dotI);
const DOTS = []; { const dr = rng(33); for (let i = 0; i < NDOT; i++) DOTS.push({ u: dr(), dv: (dr() - 0.5) * 2.2, k: dr(), ph: dr() * 6.28 }); }
board.position.set(BX, 0, BZ);
const _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _c = new THREE.Color(), _e = new THREE.Euler();
// the board's line: u in -1..1 across, v in -1..1 up. Three charts: the pattern that dies (the turn), the pattern that works for months and goes flat
// as everyone piles on (S7-S10), and the same line with nobody visible on it (S14)
const LINE1 = u => -0.55 + 1.15 * c01((u + 0.95) / 1.55) + 0.06 * Math.sin(u * 13);                  // the climb
function chartAt(t, u) {   // value of the line at u (clipped to where it has been drawn so far), and whether that part is falling
  if (t < T.b7 - 0.3) {   // the turn: climb, then at "dies" the right end turns over
    const fall = eio(seg(t, T.dies, T.dies + 0.7)), v = LINE1(Math.min(u, 0.6)) - (u > 0.6 ? fall * (u - 0.6) * 3.4 : 0);
    return [v, u > 0.6 && fall > 0.05];
  }
  const flat = eio(seg(t, T.knows - 0.2, T.knows + 0.9)), sag = eio(seg(t, T.crowd - 0.1, T.crowd + 1.2));
  let v = -0.62 + 1.25 * c01((u + 0.97) / 1.6) + 0.05 * Math.sin(u * 17 + 1);
  const bend = 0.15; if (u > bend) { const k = (u - bend) / (1 - bend); v = lerp(v, (-0.62 + 1.25 * c01((bend + 0.97) / 1.6)) + 0.04 * Math.sin(u * 23) - 0.32 * sag * k * k, Math.max(flat, sag)); }
  return [v, sag > 0.2 && u > 0.5];
}
const drawn = t => t < T.b7 - 0.3 ? eo(seg(t, T.trading - 0.05, T.dies - 0.05)) * 0.6 + (t > T.dies - 0.05 ? 0.4 * eo(seg(t, T.dies - 0.05, T.dies + 0.6)) : 0)
  : Math.max(0.15, eo(seg(t, T.pattern - 0.1, T.short7 + 0.4))) * (t < T.months - 0.2 ? 0.62 + 0.38 * seg(t, T.pays, T.knows + 0.3) : 1);
function boardLine(t) {
  const n = Math.max(1, Math.round(NSEG * drawn(t))), wpx = BW / 2 - 2, hpx = BH / 2 - 2.2;
  const pt = k => { const u = -1 + 2 * (k / NSEG) * (n / NSEG) * (NSEG / n) * 1; return u; };
  let last = null;
  for (let k = 0; k < NSEG; k++) {
    if (k >= n) { lineI.setMatrixAt(k, _m4.makeScale(0, 0, 0)); continue; }
    const u0 = -1 + 2 * k / NSEG, u1 = -1 + 2 * (k + 1) / NSEG, [v0] = chartAt(t, u0), [v1, falling] = chartAt(t, u1);
    const x0 = u0 * wpx, y0 = BY + v0 * hpx, x1 = u1 * wpx, y1 = BY + v1 * hpx, L = Math.hypot(x1 - x0, y1 - y0);
    _p.set((x0 + x1) / 2, (y0 + y1) / 2, 0.75); _q.setFromEuler(_e.set(0, 0, Math.atan2(y1 - y0, x1 - x0))); _s.set(L + 0.3, 0.62, 1);
    lineI.setMatrixAt(k, _m4.compose(_p, _q, _s)); lineI.setColorAt(k, _c.copy(falling ? RED : GREEN)); last = [x1, y1, falling];
  }
  lineI.instanceMatrix.needsUpdate = true; if (lineI.instanceColor) lineI.instanceColor.needsUpdate = true;
  if (last) { headM.position.set(last[0], last[1], 0.9); headM.material.color.copy(last[2] ? RED : GREEN); headM.scale.setScalar(1 + 0.15 * Math.sin(t * 7)); }
  // the dots: everyone who knows the pattern, piling on (S8, S10); gone from sight on "you won't" (S14)
  const show = Math.max(seg(t, T.every8 - 0.1, T.knows + 0.6) * 0.45, seg(t, T.crowd - 0.2, T.crowd + 1.0)) * (1 - seg(t, T.b11 - 0.2, T.b11 + 0.3)) + win(t, T.traders - 0.05, T.wont + 0.05, 0.12, 0.25) * 0.9;
  for (let i = 0; i < NDOT; i++) {
    const d = DOTS[i], on = d.k < show, u = -0.95 + 1.9 * d.u, [v] = chartAt(t, u);
    if (!on || u > -1 + 2 * drawn(t)) { dotI.setMatrixAt(i, _m4.makeScale(0, 0, 0)); continue; }
    const pp = c01((show - d.k) / 0.08);
    _p.set(u * wpx, BY + v * hpx + 0.8 + d.dv * 0.55 + Math.sin(t * 3 + d.ph) * 0.1, 1.0); _s.setScalar(back(pp));
    dotI.setMatrixAt(i, _m4.compose(_p, _q.identity(), _s)); dotI.setColorAt(i, _c.setRGB(1, 0.82, 0.45));
  }
  dotI.instanceMatrix.needsUpdate = true; if (dotI.instanceColor) dotI.instanceColor.needsUpdate = true;
}

// ───────────────────────── the shortcut path (rounded corners) and the car-following model on it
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
function norm(v) { const l = Math.hypot(v[0], v[1]); return [v[0] / l, v[1] / l]; }
function along(path, s) {
  const { pts, cum } = path; s = Math.max(0, Math.min(path.len - 1e-6, s)); let lo = 0, hi = cum.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= s) lo = m; else hi = m; }
  const u = (s - cum[lo]) / (cum[hi] - cum[lo] || 1), a = pts[lo], b = pts[hi];
  return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[1] - a[1], b[0] - a[0])];
}
const CORN = [[-260, ZL], [XB, ZL], [XB, ZS], [XD, ZS], [XD, ZL], [280, ZL]];
const PATH = buildPath(CORN, 5.5);
const sAt = (x, z) => { let best = 0, bd = 1e9; for (let s = 0; s < PATH.len; s += 0.25) { const p = along(PATH, s), d = Math.hypot(p[0] - x, p[1] - z); if (d < bd) { bd = d; best = s; } } return best; };
const S1 = sAt(XB, ZL), S2 = sAt(XB, ZS), S3 = sAt(XD, ZS), S4 = sAt(XD, ZL), SGATE = S4 - 9;
// the model: cars arrive one a second at the west end; the merge back onto the jammed avenue lets one out every 5 s, so the line crawls bumper to bumper
const SIM = (() => {
  const DT = 1 / 60, V0 = 7.5, G0 = 5.1, TAU = 0.45, ARR = 1.0, REL = 5.0, TEND = 170, cars = [];
  let nextArr = 0, nextRel = 0; const rec = [];       // rec[tick] = Float32Array of s per car (NaN = not there)
  for (let step = 0, tau = 0; tau < TEND; step++, tau = step * DT) {
    if (tau >= nextArr) { const last = cars[cars.length - 1]; if (!last || last.s > G0 + 1.5) { cars.push({ s: 0, v: V0 * 0.8, out: false, t0: tau }); nextArr += ARR; } }
    const lead = cars.find(c => !c.out && !c.gone);
    if (lead && lead.s >= SGATE - 0.4 && tau >= nextRel) { lead.out = true; nextRel = tau + REL; }
    for (let i = 0; i < cars.length; i++) {
      const c = cars[i]; if (c.gone) continue; let lim = Infinity;
      for (let j = i - 1; j >= 0; j--) if (!cars[j].gone) { lim = cars[j].s - G0; break; }
      if (!c.out) lim = Math.min(lim, SGATE);
      const vd = Math.max(0, Math.min(V0, (lim - c.s) / TAU)); c.v += Math.max(-9 * DT, Math.min(2.6 * DT, vd - c.v)); c.v = Math.max(0, c.v);
      c.s = Math.min(c.s + c.v * DT, Math.max(c.s, lim)); if (c.s > PATH.len - 2) c.gone = true;
    }
    if (step % 2 === 0) { const a = new Float32Array(cars.length); cars.forEach((c, i) => a[i] = c.gone ? NaN : c.s); rec.push(a); }
  }
  return { rec, n: cars.length, dtRec: 2 * DT, V0 };
})();
const simS = (i, tau) => { const f = tau / SIM.dtRec, k = Math.floor(f), u = f - k; const a = SIM.rec[k], b = SIM.rec[k + 1]; if (!a || !b || i >= b.length) return NaN; const sa = i < a.length ? a[i] : NaN, sb = b[i]; if (isNaN(sa)) return isNaN(sb) ? NaN : sb; if (isNaN(sb)) return sa; return lerp(sa, sb, u); };
const simV = (i, tau) => (simS(i, tau + 0.1) - simS(i, tau - 0.1)) / 0.2;
// you: the car that turns into the shortcut on frame 0 while the line ahead already reaches back into the side street
const { YOU, TAU0 } = (() => {
  let best = null;
  for (let i = 5; i < SIM.n - 5; i++) {
    let tau = null; for (let k = 0; k < SIM.rec.length; k++) { const s = SIM.rec[k][i]; if (s !== undefined && !isNaN(s) && s >= S1 + 3.5) { tau = k * SIM.dtRec; break; } }
    if (tau == null) continue;
    let backS = Infinity; for (let j = 0; j < i; j++) { const s = simS(j, tau); if (!isNaN(s) && s > S1 && s < SGATE + 0.1 && simV(j, tau) < 0.8) backS = Math.min(backS, s); }
    const score = Math.abs(backS - (S2 + 22));
    if (!best || score < best.score) best = { i, tau, score };
  }
  return { YOU: best.i, TAU0: best.tau };
})();
const tauOf = t => TAU0 + t;
const carPos = (i, t) => { const s = simS(i, tauOf(t)); if (isNaN(s)) return null; const [x, z, h] = along(PATH, s); return { s, x, z, h, v: simV(i, tauOf(t)) }; };
// the inner lane: everyone going straight, crawling; parked cars in the outer lane between the two cross streets; free traffic going west
const INNER = []; for (let k = 0; k < 76; k++) INNER.push({ x0: -262 + k * 7.0, ph: k * 0.7 });
const innerX = (c, t) => { let x = c.x0 + 1.15 * t + 1.4 * Math.sin(0.45 * t + c.ph); x = ((x + 262) % 532 + 532) % 532 - 262; return x; };
const PARKED = []; for (let x = XB + 9; x < XD - 9; x += 7.2) PARKED.push(x);
const WEST = []; { const wr = rng(8); let x = -262; while (x < 270) { WEST.push({ x0: x, lane: wr() < 0.5 ? 2.0 : 5.5, v: 8.5 + wr() * 2 }); x += 16 + wr() * 18; } }
const westX = (c, t) => { let x = c.x0 - c.v * t; x = ((x + 262) % 532 + 532) % 532 - 262; return x; };

// ───────────────────────── cars: one builder, facing +x, origin on the ground. Drivers sit in an open frame so you can see them; yours has no roof
const CAR_COL = [0x3B6FB8, 0xC8423A, 0x2FA39A, 0xE8E2D0, 0x5E6B7A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x2A2E3A, 0x9CC7D8, 0xB8383B, 0xF2EFE8];
const HEADM = new THREE.MeshBasicMaterial({ color: 0xFFF4D0, toneMapped: false });
function mkCar(col, o = {}) {
  const g = new THREE.Group(), b = new GB(), dk = 0x262B33, L = 4.3;
  b.box(L, 0.66, 1.8, col, 0, 0.66, 0); b.box(L * 0.22, 0.1, 1.7, col, L * 0.33, 1.02, 0);
  b.box(0.1, 0.22, 1.82, dk, L / 2 + 0.02, 0.5, 0); b.box(0.1, 0.22, 1.82, dk, -L / 2 - 0.02, 0.5, 0);
  for (const x of [L * 0.31, -L * 0.31]) for (const z of [0.86, -0.86]) b.cyl(0.36, 0.36, 0.26, 10, 0x1E2226, x, 0.36, z, Math.PI / 2, 0, 0);
  if (!o.open) { b.box(2.0, 0.12, 1.62, col, -0.3, 1.72, 0); for (const x of [0.62, -1.22]) for (const z of [0.76, -0.76]) b.box(0.14, 0.72, 0.12, col, x, 1.34, z); b.box(0.08, 0.5, 1.5, 0xBFE3F2, 0.66, 1.33, 0, 0, 0, -0.35); }
  else { b.box(0.08, 0.42, 1.6, 0xBFE3F2, 0.7, 1.22, 0, 0, 0, -0.45); b.box(0.5, 0.36, 1.66, col, -1.75, 1.15, 0); b.box(0.08, 0.36, 1.6, 0x3A3F48, -0.1, 1.15, 0); }
  g.add(b.mesh(o.mat || MAT));
  const hl = new GB(); hl.box(0.05, 0.16, 0.36, 0xffffff, L / 2 + 0.1, 0.82, 0.6); hl.box(0.05, 0.16, 0.36, 0xffffff, L / 2 + 0.1, 0.82, -0.6); g.add(new THREE.Mesh(hl.geo(), HEADM));
  const tl = new GB(); tl.box(0.06, 0.2, 0.42, 0xffffff, -L / 2 - 0.08, 0.84, 0.6); tl.box(0.06, 0.2, 0.42, 0xffffff, -L / 2 - 0.08, 0.84, -0.6);
  const tm = new THREE.MeshBasicMaterial({ color: 0x5A1010, toneMapped: false }); g.add(new THREE.Mesh(tl.geo(), tm));
  if (!o.empty) { const d = person(o.driver || { robe: [0x3B6FB8, 0xE8E2D0, 0x2FA39A, 0x5E6B7A, 0xD94F70, 0x4C9A62][Math.floor(R() * 6)], skin: SKIN[Math.floor(R() * SKIN.length)], short: [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E][Math.floor(R() * 4)] }); d.scale.setScalar(0.92); d.position.set(-0.25, 0.08, 0.38); g.add(d); }
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWTX, color: 0xFF3020, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); glow.position.set(-L / 2 - 0.6, 0.9, 0); glow.scale.set(3.2, 2.0, 1); g.add(glow);
  g.userData = { tm, glow }; scene.add(g); return g;
}
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.1 });
// only the cars that are on the map during the video get a model
const SHORT = [];
for (let i = 0; i < SIM.n; i++) {
  let seen = false; for (let t = -0.5; t < DUR + 0.5; t += 0.5) if (carPos(i, t)) { seen = true; break; }
  SHORT.push(seen ? (i === YOU ? mkCar(0xF7A600, { open: true, mat: YOU_MAT, driver: { robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 } }) : mkCar(CAR_COL[(i * 5) % CAR_COL.length])) : null);
}
const INNG = INNER.map((c, k) => mkCar(CAR_COL[(k * 7 + 2) % CAR_COL.length]));
const PARKG = PARKED.map((x, k) => { const g = mkCar(CAR_COL[(k * 3 + 1) % CAR_COL.length], { empty: true }); g.position.set(x, 0, ZL); return g; });
const WESTG = WEST.map((c, k) => mkCar(CAR_COL[(k * 11 + 4) % CAR_COL.length]));
const youRing = new THREE.Mesh(new THREE.RingGeometry(2.75, 3.05, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false })); youRing.renderOrder = 2; scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 18, 1.3); scene.add(youLight);
// the route your app draws: an amber ribbon along the shortcut (it snakes out on "fastest")
const RIB_N = 200, ribI = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.05, 1.5), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false, depthWrite: false }), RIB_N); ribI.frustumCulled = false; ribI.renderOrder = 1; scene.add(ribI);
const RIB_S0 = S1 - 40, RIB_S1 = S4 + 30;

// ───────────────────────── people on the pavements, at the bus stop and at the corner
const PEOPLE = [];
{ const pr = rng(9), TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
  const mkP = (x0, z, v, stand = false, face = 0) => { const m = person({ robe: TOPS[Math.floor(pr() * TOPS.length)], skin: SKIN[Math.floor(pr() * SKIN.length)], short: [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6][Math.floor(pr() * 5)], s: 0.92 + pr() * 0.14, phone: pr() < 0.3 }); scene.add(m); PEOPLE.push({ m, x0, z, v, stand, face, ph: pr() * 6.28 }); };
  for (let k = 0; k < 30; k++) mkP(-140 + pr() * 240, -9.7 + (pr() - 0.5) * 1.8, (pr() < 0.5 ? -1 : 1) * (1.1 + pr() * 0.5));
  for (let k = 0; k < 30; k++) mkP(-140 + pr() * 240, 9.7 + (pr() - 0.5) * 1.8, (pr() < 0.5 ? -1 : 1) * (1.1 + pr() * 0.5));
  for (let k = 0; k < 22; k++) mkP(XB - 10 + pr() * (XD - XB + 20), (pr() < 0.5 ? ZS - 4.8 : ZS + 4.8) + (pr() - 0.5) * 1.2, (pr() < 0.5 ? -1 : 1) * (1.0 + pr() * 0.5));
  for (let k = 0; k < 4; k++) mkP(-31.5 + k * 1.1, 9.9, 0, true, Math.PI / 2);                    // the bus stop
  for (let k = 0; k < 4; k++) mkP(XB - 5.2 - (k % 2) * 0.9, -9.2 - Math.floor(k / 2) * 0.9, 0, true, 0);   // waiting to cross at your corner
  for (let k = 0; k < 3; k++) mkP(XB + 5.0 + k * 1.2, -9.9, -1.2); }

// ───────────────────────── camera path (spherical keys around a target; `dn` puts the subject that many degrees below the middle)
const youTg = (dx = 0, dy = 0, dz = 0) => t => { const p = carPos(YOU, t); return p ? [p.x + dx, dy, p.z + dz] : [XB, dy, ZS]; };
const CAM = [
  { t: 0, tg: youTg(-7, 1.0, -1), d: 50, az: 58, el: 30, dn: 2 },                                       // frame 0: you turn off the jammed avenue into the side street
  { t: 1.4, tg: youTg(-9, 1.0, -1), d: 54, az: 55, el: 31, dn: 2 },
  { t: T.beat2 + 0.4, tg: [XB - 22, 1, -6], d: 78, az: 50, el: 33, dn: 3, mv: 3 },                     // beat 2: the cars behind you all get the tip
  { t: T.everyone - 0.1, tg: [XB - 18, 1, -9], d: 84, az: 47, el: 36, dn: 3 },
  { t: T.everyone + 0.7, tg: [XB + 14, 1, -22], d: 118, az: 36, el: 46, dn: 4, mv: 3 },                 // "everyone else's": the shortcut fills
  { t: T.turn, tg: [XB + 18, 1, -24], d: 120, az: 33, el: 45, dn: 4 },
  { t: T.trading + 0.75, tg: [BX, 15, BZ], d: 128, az: 4, el: 10, dn: 6, mv: 1 },                      // the turn: the board rises over the roofs
  { t: T.dies + 0.6, tg: [BX + 2, 15, BZ], d: 118, az: 2, el: 10, dn: 6, mv: 1 },
  { t: T.why - 0.4, tg: [BX + 2, 15, BZ], d: 116, az: 2, el: 10, dn: 6 },
  { t: T.why + 1.65, tg: [10, 0, -15], d: 205, az: -90, el: 86, dn: 0, mv: 1 },                          // "here's why": the map, straight down
  { t: T.b5, tg: [10, 0, -15], d: 200, az: -90, el: 86, dn: 0 },
  { t: T.b6 - 0.2, tg: [10, 0, -15], d: 194, az: -90, el: 86, dn: 0 },
  { t: T.makes + 0.5, tg: [2, 0, -19], d: 172, az: -90, el: 86, dn: 0, mv: 1 },                         // closer: the whole shortcut jammed, brake lights on
  { t: T.b7 - 0.7, tg: [-2, 0, -20], d: 162, az: -90, el: 86, dn: 0 },
  { t: T.pattern + 0.95, tg: [BX, 15, BZ], d: 126, az: -4, el: 11, dn: 6, mv: 1 },                       // up to the board: a winning pattern
  { t: T.every8 - 0.1, tg: [BX, 15, BZ], d: 118, az: -2, el: 11, dn: 6 },
  { t: T.rehook + 0.3, tg: [BX + 1, BY, BZ], d: 104, az: 0, el: 9, dn: 3, mv: 3 },                      // rehook: closer, months of green
  { t: T.b10 - 0.05, tg: [BX + 1, BY, BZ], d: 98, az: 1, el: 9, dn: 3 },
  { t: T.crowd + 0.5, tg: [-14, 1, -20], d: 150, az: 26, el: 52, dn: -6, mv: 3 },                        // "the crowd": the whole jam, back onto the avenue
  { t: T.n97, tg: [-22, 1, -18], d: 150, az: 22, el: 53, dn: -8 },
  { t: T.half, tg: [-36, 1, -15], d: 146, az: 18, el: 52, dn: -8 },
  { t: T.most, tg: [-52, 1, -12], d: 140, az: 14, el: 50, dn: -8 },
  { t: T.cars + 0.3, tg: [XB - 34, 1.5, ZL], d: 40, az: 84, el: 13, dn: 2, mv: 1 },                      // "four thousand cars, you'd see": down the queue
  { t: T.see + 0.25, tg: [XB - 40, 1.5, ZL], d: 38, az: 88, el: 13, dn: 2 },
  { t: T.traders + 0.45, tg: [BX, BY, BZ], d: 80, az: 6, el: 9, dn: 3, mv: 1 },                          // "... on a chart, you won't": the board
  { t: T.b15 - 0.1, tg: [BX, BY, BZ], d: 76, az: 4, el: 9, dn: 3 },
  { t: T.b15 + 1.6, tg: youTg(4, 1, 0), d: 84, az: 14, el: 52, dn: 7, mv: 1 },                            // the end: night, you in the jam (under the card)
  { t: DUR + 0.4, tg: youTg(4, 1, 0), d: 92, az: 10, el: 54, dn: 7 },
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const d = lerp(a.d, b.d, u), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.008 * d, Math.sin(t * 1.3 + 1) * 0.006 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 1.2), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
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
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1540) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] && p[0] > -40 && p[0] < 1120 ? o : 0, sc);
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));
const chunks = [];
{
  let clause = []; let si = 0;
  const flush = () => { const n = clause.length; if (!n) return; const k = Math.ceil(n / 3); let i = 0; for (let c = 0; c < k; c++) { const size = Math.ceil((n - i) / (k - c)); chunks.push({ ws: clause.slice(i, i + size) }); i += size; } clause = []; };
  for (const w of TIM.words) { if (w.si !== si) { flush(); si = w.si; } clause.push(w); if (/[.,?!:]$/.test(w.t)) flush(); }
  flush();
  chunks.forEach(c => { c.s = c.ws[0].s - 0.07; c.e = c.ws[c.ws.length - 1].e; });
  chunks[0].s = -1;                                              // the first words are on the cover frame (OPEN text = captions)
  chunks.forEach((c, i) => { const nx = chunks[i + 1]; c.hide = nx ? Math.min(nx.s, c.e + 0.5) : c.e + 0.8; });
}
const capEl = document.getElementById('cap'); let capIdx = -2; if (SH) capEl.style.top = (300 + SH) + 'px';
// a word that would appear exactly on a render-segment join (every 8 s) appears two frames earlier instead, so the join stays seamless (qa.py)
const sw = s => { const x = s - 0.05, k = Math.round(x / 8); return k > 0 && x > k * 8 - 1 / 30 && x <= k * 8 + 0.02 ? k * 8 - 0.07 : x; };
function updateCaption(t) {
  let idx = -1; for (let i = 0; i < chunks.length; i++) if (t >= chunks[i].s && t < chunks[i].hide) { idx = i; break; }
  if (idx !== capIdx) { capIdx = idx; capEl.innerHTML = idx < 0 ? '' : chunks[idx].ws.map(w => `<span class="w${w.kw ? ' kw' : ''}">${w.t.replace(/&/g, '&amp;')}</span>`).join(''); }
  if (idx < 0) return;
  const c = chunks[idx], spans = capEl.children, cover = idx === 0 && t < c.ws[0].s - 0.05;
  c.ws.forEach((w, i) => { const nx = c.ws[i + 1]; const st = cover ? 'cur' : t < sw(w.s) ? 'fut' : (nx && t >= sw(nx.s)) ? 'said' : 'cur'; const cl = 'w' + (w.kw ? ' kw' : '') + (st === 'cur' ? '' : ' ' + st); if (spans[i].className !== cl) spans[i].className = cl; });
}
const mark = l => l.replace(/\*([^*]+)\*/g, '<em>$1</em>');
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
.net{width:820px;padding:28px 0 26px;text-align:center;background:rgba(8,10,26,.88);border:2px solid rgba(255,225,160,.6);border-radius:30px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.net .t{font:700 22px/1 'Inter',sans-serif;letter-spacing:.3em;text-transform:uppercase;color:#FFD27A;}
.net svg{display:block;margin:16px auto 0;overflow:visible;}
.net .rd{fill:none;stroke:rgba(255,255,255,.42);stroke-width:9;stroke-linecap:round;}
.net .sc{fill:none;stroke:#F7A600;stroke-width:9;stroke-linecap:round;stroke-dasharray:14 12;}
.net .rt{fill:none;stroke:#F7A600;stroke-width:16;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 10px rgba(247,166,0,.9));}
.net .nd{fill:#0B0E22;stroke:#fff;stroke-width:5;}
.net .lb{font:700 21px 'Inter',sans-serif;letter-spacing:.12em;fill:rgba(255,255,255,.7);}
.net .row{margin-top:10px;font:600 34px/1 'Figtree',sans-serif;color:#fff;}
.net .row b{font:800 84px/1 'JBM',monospace;letter-spacing:-3px;color:#FFC84A;vertical-align:-16px;margin:0 12px;text-shadow:0 0 26px rgba(247,166,0,.5);}
.net .mins{margin-top:14px;font:600 32px/1 'Figtree',sans-serif;color:#fff;}
.net .mins b{font:800 64px/1 'JBM',monospace;letter-spacing:-2px;color:#fff;margin:0 10px;vertical-align:-10px;}
.net .mins b.hi{color:#FF7A6B;text-shadow:0 0 22px rgba(255,90,70,.6);}
.net .mins .ar{color:#F7A600;font-weight:800;margin:0 6px;}
.net .plus{display:inline-block;margin-top:16px;font:800 30px/1 'JBM',monospace;color:#1C1300;background:#F7A600;padding:10px 18px;border-radius:12px;}
.net .src{margin-top:14px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.06em;color:rgba(255,255,255,.62);}
.study{width:820px;padding:28px 0 28px;text-align:center;background:rgba(8,10,26,.88);border:2px solid rgba(255,225,160,.6);border-radius:30px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.study .t{font:700 22px/1 'Inter',sans-serif;letter-spacing:.3em;text-transform:uppercase;color:#FFD27A;}
.study .g{width:700px;margin:18px auto 0;line-height:0;white-space:normal;}
.study .g i{display:inline-block;width:20px;height:20px;margin:4px;border-radius:50%;background:rgba(255,255,255,.12);}
.study .g i.on{background:#2FD27F;box-shadow:0 0 8px rgba(47,210,127,.7);}
.study .g i.lo{background:#2FD27F;opacity:.42;box-shadow:none;}
.study .br{width:700px;margin:22px auto 0;text-align:left;font:700 22px/1 'Inter',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.75);}
.study .br .bar{height:40px;margin:10px 0 18px;border-radius:10px;background:#2FD27F;box-shadow:0 0 16px rgba(47,210,127,.55);}
.study .br .bar.af{background:#F7A600;box-shadow:0 0 16px rgba(247,166,0,.6);}
.study .br b{font:800 30px/1 'JBM',monospace;letter-spacing:0;color:#FFC84A;margin-left:10px;}
.study .note{margin-top:4px;font:700 32px/1.2 'Figtree',sans-serif;color:#fff;}
.study .note em{font-style:normal;color:#FF7A6B;}
.study .src{margin-top:14px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.06em;color:rgba(255,255,255,.62);}
.abs{will-change:auto;}
.ping{font:800 22px/1 'Inter',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#1C1300;background:#fff;border:3px solid #F7A600;padding:9px 13px 8px;border-radius:12px;box-shadow:0 6px 18px rgba(5,7,20,.45);}
.ping:after{content:'';position:absolute;left:50%;bottom:-11px;margin-left:-9px;border:9px solid transparent;border-top-color:#F7A600;border-bottom:0;}
`}));
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', 'same thing · when you trade');
const youTag = mk('tag am', 'you'), yourTip = mk('ping', 'shortcut found');
const PINGS = Array.from({ length: 9 }, () => mk('ping', 'shortcut →'));
const fastTag = mk('tag am', 'fastest · for each driver'), stuckTag = mk('tag grey', 'you · in everyone’s shortcut');
const patTag = mk('tag gr', 'your pattern'), knowTag = mk('tag am', 'everyone knows it'), crowdTag = mk('tag am', 'the crowd');
const carsTag = mk('tag am', '<b>4,000</b> cars · you see them'), tradTag = mk('tag grey', '<b>4,000</b> traders · you don’t');
const rehookChip = mk('chip am', 'it worked for months');
// the classic example (Braess): two roads, then a shortcut between them; every driver takes Start-A-B-End
const netEl = mk('net', `<div class="t">the classic example · Braess, 1968</div>
<svg width="640" height="250" viewBox="0 0 640 250"><path class="rd" d="M50 125 L320 28 L590 125"/><path class="rd" d="M50 125 L320 222 L590 125"/><path class="sc" d="M320 28 L320 222"/>
<path class="rt" d="M50 125 L320 28 L320 222 L590 125" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
<circle class="nd" cx="50" cy="125" r="14"/><circle class="nd" cx="590" cy="125" r="14"/><circle class="nd" cx="320" cy="28" r="12"/><circle class="nd" cx="320" cy="222" r="12"/>
<text class="lb" x="50" y="170" text-anchor="middle">HOME</text><text class="lb" x="590" y="170" text-anchor="middle">WORK</text><text class="lb" x="338" y="132">SHORTCUT</text></svg>
<div class="row"><b>0</b>drivers</div><div class="mins"><span class="m0">before <b>65</b> min</span><span class="ar"> → </span><span class="m1">with the shortcut <b class="hi">80</b></span></div><div class="plus">+15 min · every driver</div><div class="src">Wikipedia · Pass, Networks and Markets (Cornell), ch. 7</div>`);
const netRt = netEl.querySelector('.rt'), netN = netEl.querySelector('.row b'), netRow = netEl.querySelector('.row'), netMins = netEl.querySelector('.mins'), netM1 = netEl.querySelector('.m1'), netAr = netEl.querySelector('.ar'), netPlus = netEl.querySelector('.plus'), netSc = netEl.querySelector('.sc');
// the study: 97 patterns; once published, the average one paid 58% less (42% of before, to scale)
const studyEl = mk('study', `<div class="t">97 patterns · from 79 research papers</div><div class="g">${'<i></i>'.repeat(97)}</div>
<div class="br"><div>before they were published</div><div class="bar" style="width:100%"></div><div>after<b class="pc"></b></div><div class="bar af" style="width:100%"></div></div>
<div class="note">The <em>best</em> ones fell the most.</div><div class="src">McLean &amp; Pontiff, Journal of Finance, 2016 · average return</div>`);
const stG = [...studyEl.querySelectorAll('.g i')], stAf = studyEl.querySelector('.bar.af'), stPc = studyEl.querySelector('.pc'), stNote = studyEl.querySelector('.note'), stBr = studyEl.querySelector('.br');
const G_T = stG.map((_, i) => T.n97 + 0.05 + 0.9 * (i / 96) ** 0.8);
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Braess’s paradox, the classic example: 4,000 drivers, 65 → 80 minutes. McLean & Pontiff, J. Finance 2016:\n97 published return patterns paid 58% less afterwards (some of it was luck in old data). Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.7, 0.01, 0.3), 1);
  const y = carPos(YOU, t);
  if (y) {
    putW(youTag, proj(y.x, 3.6, y.z), Math.max(win(t, -1, T.beat2 + 0.4, 0.01, 0.2), win(t, T.makes + 0.4, T.b7 - 0.1, 0.25, 0.2), win(t, T.b15 + 1.2, DUR + 1, 0.4, 0.1)), 1);
    putW(yourTip, proj(y.x, 5.2, y.z), win(t, -1, T.beat2 + 0.2, 0.01, 0.2), 1);
    putW(stuckTag, proj(y.x + 9, 3.4, y.z), win(t, T.later - 0.05, T.b7 - 0.1, 0.2, 0.15), pop(t, T.later - 0.05), 620);
  }
  // beat 2: the same tip pops over every car behind you
  PINGS.forEach((e, k) => { const i = YOU + 1 + k, p = carPos(i, t); if (!p) return place(e, 0, 0, 0); const t0 = T.beat2 + 0.07 * k; putW(e, proj(p.x, 3.5, p.z), win(t, t0, T.turn - 0.2, 0.12, 0.25), pop(t, t0), 560); });
  put(chipA, W / 2, 472, win(t, T.trading, T.why - 0.05, 0.2, 0.2), pop(t, T.trading));
  // chips: one line that says where we are
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.b4, T.classic - 0.1, 'every driver · the fastest road'], [T.b7 + 0.2, T.rehook - 0.2, 'a pattern · a shortcut'], [T.crowd + 0.2, T.b11 - 0.1, 'the crowd'], [T.b11 + 0.1, T.b14 - 0.2, 'McLean & Pontiff · 2016']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  put(rehookChip, W / 2, 412, win(t, T.months, T.b10 + 0.1, 0.18, 0.2), pop(t, T.months));
  putW(fastTag, proj((XB + XD) / 2 - 20, 4, ZS), win(t, T.fastest, T.b5 - 0.1, 0.2, 0.2), pop(t, T.fastest), 560);
  putW(patTag, proj(BX - 18, BY + BH / 2 + 3.5, BZ), win(t, T.pattern + 0.2, T.months - 0.1, 0.2, 0.2), pop(t, T.pattern + 0.2), 640);
  putW(knowTag, proj(BX + 14, BY - BH / 2 - 3.5, BZ), win(t, T.every8 + 0.1, T.rehook, 0.2, 0.2), pop(t, T.every8 + 0.1), 640);
  putW(crowdTag, proj(XB + 30, 4, ZS), win(t, T.crowd + 0.45, T.b11 + 0.4, 0.2, 0.2), pop(t, T.crowd + 0.45), 700);
  putW(carsTag, proj(XB - 52, 4.5, ZL), win(t, T.cars - 0.05, T.four2 - 0.15, 0.15, 0.2), pop(t, T.cars - 0.05), 620);
  putW(tradTag, proj(BX, BY + BH / 2 + 3.5, BZ), win(t, T.traders + 0.1, T.b15 - 0.05, 0.15, 0.2), pop(t, T.traders + 0.1), 640);
  // the classic example: drivers fill the shortcut route, then the minutes
  { const o = win(t, T.classic - 0.05, T.b7 - 0.2, 0.25, 0.25), n = Math.round(4000 * eo(seg(t, T.four - 0.1, T.one5 + 0.1)));
    setTxt(netN, n.toLocaleString('en-US')); netRt.style.strokeDashoffset = (1 - eio(seg(t, T.pick - 0.1, T.one5 + 0.2))).toFixed(3);
    const m = seg(t, T.b6 - 0.1, T.b6 + 0.25); netRow.style.display = m > 0.5 ? 'none' : 'block'; netMins.style.display = m > 0.5 ? 'block' : 'none';
    netM1.style.opacity = seg(t, T.every - 0.05, T.every + 0.25).toFixed(2); netAr.style.opacity = netM1.style.opacity; netPlus.style.opacity = seg(t, T.fifteen, T.fifteen + 0.25).toFixed(2);
    netPlus.style.transform = `scale(${(1 + 0.12 * win(t, T.fifteen, T.fifteen + 0.35, 0.08, 0.25)).toFixed(3)})`; netSc.style.opacity = seg(t, T.classic + 0.4, T.classic + 0.8).toFixed(2);
    put(netEl, W / 2, 1065, o, pop(t, T.classic - 0.05)); }
  // the study: 97 patterns light up; the bar after publication shrinks to 42%; the best ones fell the most
  { const o = win(t, T.n97 - 0.1, T.b14 - 0.2, 0.25, 0.25);
    stG.forEach((e, i) => setCls(e, t < G_T[i] ? '' : t > T.published + 0.3 ? 'lo' : 'on'));
    const sh = eio(seg(t, T.published + 0.1, T.half + 0.1)); stAf.style.width = (100 - 58 * sh).toFixed(1) + '%'; setTxt(stPc, sh > 0.98 ? ' · less than half' : sh > 0.02 ? ` · −${Math.round(58 * sh)}%` : '');
    stBr.style.opacity = seg(t, T.b12 - 0.2, T.b12 + 0.1).toFixed(2); stNote.style.opacity = seg(t, T.best, T.best + 0.25).toFixed(2);
    put(studyEl, W / 2, 1075, o, pop(t, T.n97 - 0.1)); }
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 940, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function setTail(g, br, night) { const k = Math.max(br, 0.18 + 0.42 * night); g.userData.tm.color.setRGB(lerp(0.35, 1.0, k), lerp(0.05, 0.08 + 0.06 * br, k), lerp(0.05, 0.07, k)); g.userData.glow.material.opacity = c01(br * (0.5 + 0.6 * night) + night * 0.25); g.userData.glow.scale.set(3.0 + 1.4 * br, 1.9 + 0.7 * br, 1); }
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01; WIN_LIT.emissiveIntensity = Math.max(0, night * 1.05);
  HEADM.color.setRGB(lerp(0.85, 1, night), lerp(0.82, 0.97, night), lerp(0.7, 0.85, night));
  // the shortcut takers (the model), brake lights on when they crawl
  for (let i = 0; i < SHORT.length; i++) { const g = SHORT[i]; if (!g) continue; const p = carPos(i, t); g.visible = !!p && p.x > -258 && p.x < 276; if (!g.visible) continue;
    g.position.set(p.x, 0, p.z); g.rotation.y = -p.h; const pv = carPos(i, t - 0.12), a = pv ? (p.v - pv.v) / 0.12 : 0; g.rotation.z = c01(-a / 6) * 0.025;
    setTail(g, Math.max(c01(-a / 2.2), p.v < 1.2 ? 0.8 : 0), night); }
  INNER.forEach((c, k) => { const g = INNG[k], x = innerX(c, t), v = 1.15 + 1.4 * 0.45 * Math.cos(0.45 * t + c.ph); g.position.set(x, 0, ZI); g.rotation.y = 0; setTail(g, v < 1.0 ? 0.85 : 0.45, night); });
  PARKG.forEach(g => setTail(g, 0, night * 0.2));
  WEST.forEach((c, k) => { const g = WESTG[k]; g.position.set(westX(c, t), 0, c.lane); g.rotation.y = Math.PI; setTail(g, 0, night); });
  { const p = carPos(YOU, t); if (p) { youRing.position.set(p.x, 0.09, p.z); youRing.scale.setScalar(1 + 0.06 * Math.sin(t * 5)); youLight.position.set(p.x, 4.5, p.z); } YOU_MAT.emissiveIntensity = 0.12 + 0.45 * night; youLight.intensity = 30 * night; }
  for (const p of PEOPLE) { const x = p.stand ? p.x0 : ((p.x0 + p.v * t + 262) % 532 + 532) % 532 - 262; p.m.position.set(x, p.stand ? 0 : Math.abs(Math.sin(t * 6.5 + p.ph)) * 0.06, p.z); p.m.rotation.y = p.stand ? p.face : (p.v > 0 ? 0 : Math.PI); }
  for (const sp of LAMP_GLOW) sp.material.opacity = 0.9 * night;
  // the route ribbon: snakes out along the shortcut on "fastest", stays faint on the map, gone when the jam fills it
  { const show = win(t, T.driver - 0.1, T.b6 + 0.4, 0.05, 0.6), reach = eio(seg(t, T.driver - 0.1, T.fastest + 0.5));
    for (let k = 0; k < RIB_N; k++) { const s0 = lerp(RIB_S0, RIB_S1, k / RIB_N), s1 = lerp(RIB_S0, RIB_S1, (k + 1) / RIB_N), on = show > 0.01 && k / RIB_N <= reach;
      if (!on) { ribI.setMatrixAt(k, _m4.makeScale(0, 0, 0)); continue; } const a = along(PATH, s0), b = along(PATH, s1);
      _p.set((a[0] + b[0]) / 2, 0.12, (a[1] + b[1]) / 2); _q.setFromEuler(_e.set(0, -Math.atan2(b[1] - a[1], b[0] - a[0]), 0)); _s.set(Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.2, 1, 1); ribI.setMatrixAt(k, _m4.compose(_p, _q, _s)); }
    ribI.instanceMatrix.needsUpdate = true; ribI.material.opacity = 0.85 * show; ribI.visible = show > 0.01; }
  // the board rises at the turn and draws its chart
  { const up = back(seg(t, T.trading - 0.25, T.trading + 0.55)); board.visible = t > T.trading - 0.25; board.position.y = -(1 - up) * (BY + BH / 2 + 2); if (board.visible) boardLine(t); }

  setCamera(t);
  dome.position.copy(camera.position); stars.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 2000, camera.position.y + sd[1] * 2000, camera.position.z + sd[2] * 2000); orb.scale.setScalar(s.orbS * 2.5); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 16); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2s = Math.min(110, Math.max(22, camD * 0.7));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 400, camTg.y + sd[1] * 400, camTg.z + sd[2] * 400);
  const sc = sun.shadow.camera; sc.left = -S2s; sc.right = S2s; sc.top = S2s; sc.bottom = -S2s; sc.updateProjectionMatrix(); sun.shadow.bias = camD > 150 ? -0.002 : -0.0005; sun.shadow.normalBias = camD > 150 ? 0.8 : 0.3;
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = SOLIDS.map(([x0, x1, z0, z1, h]) => [x0, x1, z0, z1, 0, h, 'building']); boxes.push([BX - BW / 2 - 1, BX + BW / 2 + 1, BZ - 1.5, BZ + 1.5, 0, BY + BH / 2 + 2, 'board']);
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
// sound cues: the moments the tips pop, the cars that brake behind you, the dots that pile on
const STOPS = []; { for (let i = YOU + 1; i < SIM.n; i++) { let was = true; for (let t = 0; t < DUR; t += 1 / 15) { const p = carPos(i, t); if (!p) continue; const moving = p.v > 1.2; if (was && !moving && p.s > S1 - 60) { STOPS.push(r3(t)); break; } was = moving; } } }
window.CUES = { T, DUR, open: OPEN, arm: 'N', you: YOU, tau0: r3(TAU0), pings: PINGS.map((_, k) => r3(T.beat2 + 0.07 * k)), stops: STOPS.sort((a, b) => a - b), grid: G_T.map(r3), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '800 22px Inter'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
