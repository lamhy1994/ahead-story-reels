// The Hundred-Year Flood (episode 81, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a riverside town on a Sunday morning. A street runs along the river wall (x), the first row of houses faces the
// river (fronts at z = 7), and behind it the town is a grid of 100 lots (10 x 10, 8 m by 10 m). Your house (amber door, the flood mark of last
// year on its front) is row 0, column 5. Behind it, a tall building carries the town's river-level screen.
// Frame 0: the river is already over the wall, the street is under water, neighbours carry sandbags, you stack yours at your door. 1.5 s: the
// water reaches last year's mark. The turn: the river-level screen flips to a trading chart (the red flood line becomes the wipe-out line).
// The join: the camera rises over the town: one lot in a hundred floods in a year, years tick, 26 of 100 lots have flooded by year 30.
// Your trade: a candle plunges through the wipe-out line and the chart floods; then twenty trades come back (the rehook). Over the town again:
// 100 accounts like yours, trades tick: 26 wiped out by trade 30, 63 by trade 100. The screen splits: the river's 30 years, your 30 trades.
// Sunset: your house at the river's edge, the river lapping at the wall.
import * as THREE from 'three';
import { SKIN, rng, GB, M, person, prismGeo, cloud } from './kit.js';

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
const R = rng(20261220);
const OPEN = Object.assign({ words: 'scene', text: 'board', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, SH = (BAN || BRD) ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  sunday: wt(1, 'Sunday') - 0.06, morning: wt(1, 'morning') - 0.06, rivers: wt(1, "river's") - 0.06, coming: wt(1, 'coming') - 0.06, street: wt(1, 'street') - 0.06, again: wt(1, 'again') - 0.06,
  turn: S(2) - 0.05, make: wt(2, 'make') - 0.06, same: wt(2, 'same') - 0.06, bet: wt(2, 'bet') - 0.06, every2: wt(2, 'every') - 0.06, trade: wt(2, 'trade') - 0.06,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, last: wt(4, 'Last') - 0.06, called: wt(4, 'called') - 0.06, hy: wt(4, 'hundred-year') - 0.06, flood4: wt(4, 'flood') - 0.06,
  b5: S(5) - 0.05, date: wt(5, 'date') - 0.06, its: wt(5, "It's") - 0.06, one5: wt(5, 'one') - 0.06, hund5: wt(5, 'hundred') - 0.06, chance: wt(5, 'chance') - 0.06, every5: wt(5, 'every') - 0.06, year5: wt(5, 'year') - 0.06,
  b6: S(6) - 0.05, ty: wt(6, 'thirty-year') - 0.06, mort: wt(6, 'mortgage') - 0.06, about6: wt(6, 'about') - 0.06, one6: wt(6, 'one') - 0.06, four6: wt(6, 'four') - 0.06,
  b7: S(7) - 0.05, trades7: wt(7, 'trades') - 0.06, flood7: wt(7, 'flood') - 0.06, move: wt(7, 'move') - 0.06, wipes: wt(7, 'wipes') - 0.06, out7: wt(7, 'out') - 0.06,
  rehook: S(8) - 0.05, every8: wt(8, 'every') - 0.06, comes8: wt(8, 'comes') - 0.06, back8: wt(8, 'back') - 0.06, feels: wt(8, 'feels') - 0.06, proof: wt(8, 'proof') - 0.06, safe: wt(8, 'safe') - 0.06,
  b9: S(9) - 0.05, isnt: wt(9, "isn't") - 0.06, say: wt(9, 'Say') - 0.06, once: wt(9, 'once') - 0.06, hund9: wt(9, 'hundred') - 0.06, trades9: wt(9, 'trades') - 0.06,
  b10: S(10) - 0.05, thirty10: wt(10, 'Thirty') - 0.06, give10: wt(10, 'give') - 0.06, four10: wt(10, 'four') - 0.06, ahund: wt(10, 'A') - 0.06, over10: wt(10, 'over') - 0.06, six: wt(10, 'six') - 0.06, ten: wt(10, 'ten') - 0.06,
  b11: S(11) - 0.05, river11: wt(11, 'river') - 0.06, thirty11: wt(11, 'thirty', 0) - 0.06, years11: wt(11, 'years') - 0.06, you11: wt(11, 'You') - 0.06, thirty11b: wt(11, 'thirty', 1) - 0.06, trades11: wt(11, 'trades') - 0.06,
  b12: S(12) - 0.05, maybe1: wt(12, 'Maybe', 0) - 0.1, luck: wt(12, 'luck') - 0.06, maybe2: wt(12, 'Maybe', 1) - 0.06, built: wt(12, 'built') - 0.06, river12: wt(12, 'river') - 0.06,
  end: E(12),
};
T.beat2 = 1.5;                                 // the water reaches last year's mark on your house
T.flip = T.same - 0.05;                        // the river-level screen becomes a trading chart
T.use = T.end + 0.3;
// the river half: years tick over the town (1 at "one in a hundred", then 2..30 from "every year" to "one in four")
T.y1 = T.hund5 + 0.05; T.y2 = T.every5; T.y30 = T.four6 - 0.12;
// the trading half: trades tick over the town (1 at "once", 2..30 from "Thirty" to "four", 31..100 from "A hundred" to "six")
T.t1 = T.once + 0.05; T.t2 = T.thirty10; T.t30 = T.four10 - 0.05; T.t31 = T.ahund + 0.2; T.t100 = T.six - 0.05;     // trades 31+ start after "A" (heard in the mix)
T.dip = [T.rehook + 0.9, T.feels - 0.1, T.proof + 0.2];             // three dips that come back (S8)
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 160, 900);
const camera = new THREE.PerspectiveCamera(40, W / H, 0.3, 4000);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.25; sun.shadow.camera.near = 1; sun.shadow.camera.far = 600; scene.add(sun, sun.target);
const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF4ECD2, 0xE9E6D8, 0xFFF1D6, 3.1, 0xCFE8FF, 0xD2AE7C, 1.8, 0, 205, 50, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 2.8, 0xE8D2B0, 0xC08A55, 1.6, 0.15, 218, 24, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9A58, 2.3, 0xA98AC0, 0x8A5A44, 1.4, 0.6, 226, 9, 0xFFB060, 56),
};
// one Sunday: bright morning through the flood and the sums, golden as the screen splits, sunset on the last line
const SKY = [[0, 'DAY'], [T.b11 - 0.6, 'DAY'], [T.b11 + 1.6, 'GOLDEN'], [T.b12 - 0.2, 'GOLDEN'], [T.b12 + 2.6, 'SUNSET'], [DUR + 1, 'SUNSET']];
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
const clouds = []; { const cr = rng(81); for (let i = 0; i < 9; i++) { const c = cloud(cr); c.position.set(-260 + i * 70 + cr() * 30, 70 + cr() * 40, -260 - cr() * 260); c.scale.setScalar(2.4 + cr() * 1.6); scene.add(c); clouds.push(c); } }

// ───────────────────────── the town: lots in a 10 x 10 grid (row r, column c), the first row facing the river
const NC = 10, NR = 10, LX = c => -29.7 + 6.6 * c, LZ = r => 10 + 10 * r, ME = 5;          // your lot: row 0, column 5 (x = 3.3)
const YX = LX(ME), FZ = 7;                                                                   // your house: x = 3.3, its front at z = 7
const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x9CC46E })); ground.receiveShadow = true; scene.add(ground);
const world = new GB();
world.box(420, 0.05, 16.4, 0x9A9CA2, 0, 0.025, -1.2);                                       // the river road
world.box(420, 0.14, 1.9, 0xD8D1C2, 0, 0.07, 6.0);                                           // pavement in front of the first row
for (let r = 0; r < NR; r++) world.box(420, 0.04, 3.6, 0xB2AFA8, 0, 0.02, LZ(r) + 5);       // lanes behind each row
for (let i = -26; i <= 26; i++) world.box(2.2, 0.06, 0.18, 0xF4F1E8, i * 8, 0.055, -1.4);  // road markings
// the river wall (top at 1.0) and the far bank
world.box(420, 1.0, 0.7, 0xB9AE9A, 0, 0.5, -9.55); world.box(420, 0.14, 0.9, 0xD8CDB8, 0, 1.06, -9.55);
for (let i = -52; i <= 52; i++) world.box(0.06, 0.92, 0.72, 0x9C927F, i * 4, 0.48, -9.55);
world.box(1200, 2.4, 300, 0x8FBA66, 0, 1.2, -240);                                          // far bank (its edge at z = -90)
world.box(1200, 2.5, 1.2, 0xB9AE9A, 0, 1.25, -90.4);
{ const tr = rng(17); for (let i = 0; i < 60; i++) { const x = -300 + tr() * 600, z = -100 - tr() * 120, h = 6 + tr() * 6; world.cyl(0.25, 0.35, h * 0.5, 6, 0x6B4A30, x, 2.4 + h * 0.25, z); world.ball(h * 0.32, 1, [0x3F8F57, 0x4C9A62, 0x357F4C, 0x5AA86A][Math.floor(tr() * 4)], x, 2.4 + h * 0.62, z, 1, 0.9, 1); } }
// rows 1-9: simple houses (body + roof), one mesh; the building with the screen stands at row 1, column 5
const ROOFS = [0x5A5E6C, 0x8C4A36, 0x6A5A52, 0x3E5068, 0x7A3A30], WALLS = [0xE8DCC4, 0xD9B48A, 0xC98A6A, 0xE6E0D2, 0xB8C8D0, 0xD8C08A, 0xEFD9C0];
const town = new GB(); const HR = rng(4242); const HOUSE = [];                               // HOUSE[lot] = {x, z, h, w}
for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) {
  const x = LX(c), z = LZ(r), w = 5.2 + HR() * 0.4, h = r === 0 ? 5.0 : 4.2 + HR() * 1.6, roofH = 2.0 + HR() * 0.5; HOUSE.push({ x, z, w, h, roofH });
  if (r === 0) continue;                                                                       // the first row is built with doors and windows below
  if (r === 1 && c === ME) continue;                                                           // the screen building
  town.box(w, h, 6, WALLS[Math.floor(HR() * WALLS.length)], x, h / 2, z); town.add(prismGeo(w + 0.4, 3.35, roofH), ROOFS[Math.floor(HR() * ROOFS.length)], M(x, h, z));
  for (let k = -1; k <= 1; k += 2) town.box(0.9, 0.9, 0.1, 0x2B3140, x + k * 1.4, h * 0.62, z - 3.03);
}
scene.add(town.mesh());
// the first row: doors and windows facing the river; yours has an amber door and last year's flood mark
const DOORS = [0x2E3A4F, 0x2F5A3A, 0x6B2A2A, 0x23262E, 0x3E5068];
const row0 = new GB();
for (let c = 0; c < NC; c++) {
  const { x, z, w, h, roofH } = HOUSE[c], col = c === ME ? 0xF2E6CF : WALLS[(c * 3 + 1) % WALLS.length];
  row0.box(w, h, 6, col, x, h / 2, z); row0.box(w + 0.12, 0.22, 6.12, 0xF3E9D6, x, h - 0.11, z); row0.add(prismGeo(w + 0.4, 3.35, roofH), c === ME ? 0x8C4A36 : ROOFS[c % ROOFS.length], M(x, h, z));
  row0.box(1.1, 2.0, 0.14, c === ME ? 0xF7A600 : DOORS[c % DOORS.length], x, 1.0, FZ - 0.04); row0.box(1.4, 0.14, 0.26, 0xF3E9D6, x, 2.07, FZ - 0.07);
  for (const k of [-1, 1]) { row0.box(0.9, 1.1, 0.08, 0xF3E9D6, x + k * 1.75, 1.55, FZ - 0.02); row0.box(0.7, 0.9, 0.1, 0x2B3140, x + k * 1.75, 1.55, FZ - 0.04); row0.box(0.9, 1.1, 0.08, 0xF3E9D6, x + k * 1.35, 3.75, FZ - 0.02); row0.box(0.7, 0.9, 0.1, 0x2B3140, x + k * 1.35, 3.75, FZ - 0.04); }
}
scene.add(row0.mesh());
const MARK_Y = 0.72;                                                                          // last year's water line on your house
const markMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, toneMapped: false });
const mark = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.13, 0.08), markMat); mark.position.set(YX, MARK_Y, FZ - 0.05); scene.add(mark);
const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.36, 0.05), new THREE.MeshBasicMaterial({ color: 0x1F2A44, toneMapped: false })); plaque.position.set(YX + 1.9, MARK_Y + 0.28, FZ - 0.07); scene.add(plaque);
// sandbags: a wall at every door of the first row, yours growing
const BAG = new THREE.BoxGeometry(0.72, 0.26, 0.42), bagMat = new THREE.MeshLambertMaterial({ color: 0xD9C089 });
const bagI = new THREE.InstancedMesh(BAG, bagMat, 220); bagI.castShadow = true; bagI.receiveShadow = true; scene.add(bagI);
const BAGS = []; { const br = rng(33); for (let c = 0; c < NC; c++) { const x = LX(c), rows = c === ME ? 2 : 1 + Math.floor(br() * 3); for (let lv = 0; lv < rows; lv++) for (let k = -2; k <= 1; k++) BAGS.push({ x: x + k * 0.74 + 0.37 * (1 - lv % 2), y: 0.13 + lv * 0.26, z: FZ - 0.75, ry: (br() - 0.5) * 0.12, tIn: -9 }); } }
const MYBAGS = [{ t: 0.95 }, { t: 2.55 }, { t: 5.4 }].map((b, i) => { const o = { x: YX - 0.74 + i * 0.74, y: 0.13 + 2 * 0.26, z: FZ - 0.75, ry: 0.04 * (i - 1), tIn: b.t, t: b.t }; BAGS.push(o); return o; });
// the screen building behind your house, and the river-level screen on its front (facing the river)
const SCX = YX, SCY = 11.4, SCZ = 16.72, SCW = 6.8, SCH = 4.4;
{ const b = new GB(); b.box(7.2, 15.2, 6, 0xD6D2CA, SCX, 7.6, 20); b.box(7.4, 0.4, 6.2, 0xBDB7AC, SCX, 15.2, 20); for (let f = 0; f < 3; f++) for (const k of [-1, 0, 1]) b.box(1.2, 1.1, 0.1, 0x2B3140, SCX + k * 2.2, 2.2 + f * 2.2, 16.98);
  b.box(SCW + 0.5, SCH + 0.5, 0.3, 0x1A1E28, SCX, SCY, 16.86); scene.add(b.mesh()); }
const screenMat = new THREE.MeshBasicMaterial({ color: 0x0B1630, toneMapped: false });
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCW, SCH), screenMat); screen.rotation.y = Math.PI; screen.position.set(SCX, SCY, SCZ); scene.add(screen);
const scr = (u, v, dz = 0) => [SCX - u, SCY + v, SCZ - 0.02 - dz];                           // screen coordinates (u to the viewer's right, v up) -> world
// ── screen, mode A (before the turn): the river level, rising through the red 100-year line
const RIVER_V = []; for (let i = 0; i < 40; i++) RIVER_V.push(i < 22 ? -1.35 + 0.05 * Math.sin(i * 1.7) : -1.35 + Math.pow((i - 22) / 17, 1.7) * 2.6);
const RED_A = 0.35, RED_B = -0.95;                                                           // the red line: 100-year flood (A), wipe-out (B)
const segI = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.07, 0.02), new THREE.MeshBasicMaterial({ color: 0x5FD3FF, toneMapped: false }), 40); segI.frustumCulled = false; scene.add(segI);
const dotM = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), new THREE.MeshBasicMaterial({ color: 0xFFFFFF, toneMapped: false })); scene.add(dotM);
const redMat = new THREE.MeshBasicMaterial({ color: 0xFF4A3E, toneMapped: false });
const redI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.06, 0.02), redMat, 24); redI.frustumCulled = false; scene.add(redI);
// ── screen, mode B (after the turn): your trade's candles, the wipe-out line, and the flood that fills the chart below it
const NCAN = 22, CU0 = -3.0, CDU = 0.27;
const candI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.17, 1, 0.02), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), NCAN * 2); candI.frustumCulled = false; scene.add(candI);
const CAN1 = [], CAN2 = []; { const cr = rng(9); let v = 0.5; for (let k = 0; k < NCAN; k++) { const o = v; v = Math.max(-0.45, Math.min(1.5, v + (cr() - 0.47) * 0.55)); CAN1.push([o, v, Math.max(o, v) + 0.12 + cr() * 0.15, Math.min(o, v) - 0.12 - cr() * 0.15]); } }
{ const cr = rng(12); let v = 0.6; const DIPS = [5, 11, 17]; for (let k = 0; k < 20; k++) { const o = v; if (DIPS.includes(k)) v = RED_B + 0.38; else if (DIPS.includes(k - 1)) v = 0.35 + cr() * 0.3; else v = Math.max(-0.2, Math.min(1.4, v + (cr() - 0.5) * 0.5)); const lo = DIPS.includes(k) ? RED_B + 0.1 : Math.min(o, v) - 0.1 - cr() * 0.12; CAN2.push([o, v, Math.max(o, v) + 0.1 + cr() * 0.12, lo]); } }
const floodMat = new THREE.MeshBasicMaterial({ color: 0x2F7FD8, transparent: true, opacity: 0.85, toneMapped: false });
const fill = new THREE.Mesh(new THREE.PlaneGeometry(SCW - 0.1, 1), floodMat); fill.rotation.y = Math.PI; scene.add(fill);
// ── screen, mode C (S11): the river's 30 years (left), your 30 trades (right)
const calI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 0.42, 0.02), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), 60); calI.frustumCulled = false; scene.add(calI);
const divider = new THREE.Mesh(new THREE.BoxGeometry(0.05, SCH - 0.4, 0.02), new THREE.MeshBasicMaterial({ color: 0x8FA6C8, toneMapped: false })); divider.position.set(...scr(0, 0)); scene.add(divider);

// ───────────────────────── water: the river (behind the wall), the street flood, the river pouring over the wall
const riverLevel = t => t < T.why ? 1.24 + 0.03 * Math.sin(t * 2.1) : t < T.b12 ? lerp(1.24, 0.42, sm(T.why, T.b5 + 0.6, t)) : lerp(0.42, 0.86, sm(T.b12, T.b12 + 3.0, t));
const streetLevel = t => t < T.b4 ? lerp(0.34, MARK_Y - 0.015, eo(seg(t, -0.6, T.beat2))) : lerp(MARK_Y - 0.015, -0.3, sm(T.b4 + 0.4, T.b5 + 0.4, t));
const RG = new THREE.PlaneGeometry(900, 81, 90, 16).rotateX(-Math.PI / 2); RG.translate(0, 0, -50);
const river = new THREE.Mesh(RG, new THREE.MeshLambertMaterial({ color: 0x3F86B4, flatShading: true })); river.receiveShadow = true; scene.add(river);
const SG = new THREE.PlaneGeometry(240, 25.4, 96, 14).rotateX(-Math.PI / 2); SG.translate(0, 0, 3.5);
const flood = new THREE.Mesh(SG, new THREE.MeshLambertMaterial({ color: 0x5E9FC6, flatShading: true, transparent: true, opacity: 0.86 })); flood.receiveShadow = true; scene.add(flood);
const RG0 = RG.attributes.position.array.slice(), SG0 = SG.attributes.position.array.slice();
function waves(g, g0, lvl, t, amp, k) { const a = g.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const x = g0[i], z = g0[i + 2]; a[i + 1] = lvl + amp * (Math.sin(x * 0.21 * k + t * 2.3 + z * 0.13) * 0.6 + Math.sin(z * 0.37 * k - t * 1.7 + x * 0.05) * 0.4); } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); }
const pourMat = new THREE.MeshLambertMaterial({ color: 0xE4F4FF, emissive: 0x6A8CA8, emissiveIntensity: 0.25, transparent: true, opacity: 0.9 }), foamMat = new THREE.MeshBasicMaterial({ color: 0xF4FBFF, transparent: true, opacity: 0.9 });
const POURS = []; for (let i = -7; i <= 7; i++) { const x = i * 7.3 + (i % 2) * 1.4; const p = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1, 0.1), pourMat); const f = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.07, 2.2), foamMat); scene.add(p, f); POURS.push({ x, p, f, ph: R() * 6 }); }
const FOAM = []; { const fr = rng(55); for (let i = 0; i < 46; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.4 + fr() * 2.2, 0.03, 0.16), foamMat); scene.add(m); FOAM.push({ m, x0: -70 + fr() * 140, z: -8.6 + fr() * 14.6, v: 1.1 + fr() * 1.3 }); } }
const DEBRIS = []; { const dr = rng(66); const kinds = [[0xE0342C, 'ball'], [0xF7D24A, 'box'], [0x3FA7E0, 'box'], [0x8A5A3A, 'log']]; for (let i = 0; i < 7; i++) { const [col, k] = kinds[i % 4]; const g = k === 'ball' ? new THREE.IcosahedronGeometry(0.28, 1) : k === 'log' ? new THREE.CylinderGeometry(0.12, 0.12, 1.6, 6).rotateZ(Math.PI / 2) : new THREE.BoxGeometry(0.5, 0.36, 0.4); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: col, flatShading: true })); m.castShadow = true; scene.add(m); DEBRIS.push({ m, x0: -30 + i * 9 + dr() * 4, z: -6 + dr() * 9, v: 0.8 + dr() * 0.7, ph: dr() * 6 }); } }

// ───────────────────────── people: neighbours with sandbags and buckets, and you (amber, a ring on the water)
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0x5E6B7A, 0xD94F70];
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6];
const FOLK = [   // x path (from, to), z; a sandbag, a bucket, stacking at a door, looking at the river
  { x0: -7.5, x1: 0.2, z: 3.9, bag: 1 }, { x0: 7.2, x1: 10.2, z: 0.6, bag: 0, bucket: 1 }, { x0: LX(6), x1: LX(6), z: 5.5, bag: 1, stack: 1 }, { x0: LX(4), x1: LX(4), z: 5.5, bag: 0, stack: 1 },
  { x0: 13.5, x1: 8.4, z: 2.2, bag: 1 }, { x0: 0.4, x1: -0.6, z: -7.7, bag: 0, look: 1 }, { x0: LX(3), x1: LX(3), z: 5.5, bag: 1, stack: 1 }, { x0: 13.4, x1: 11.2, z: -5.6, bag: 0 }, { x0: -6.0, x1: -3.0, z: -3.2, bag: 1 },
  { x0: LX(7), x1: LX(7), z: 5.5, bag: 1, stack: 1 },
];
const bagG = BAG;
FOLK.forEach((f, i) => {
  const g = new THREE.Group(), p = person({ robe: TOPS[i % TOPS.length], skin: SKIN[(i * 2 + 1) % SKIN.length], short: HAIR[i % HAIR.length], s: 0.95 + 0.08 * ((i * 7) % 3) / 2 });
  g.add(p); if (f.bag) { const b = new THREE.Mesh(bagG, bagMat); b.position.set(0.42, 1.02, 0); b.castShadow = true; g.add(b); }
  if (f.bucket) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.32, 8), new THREE.MeshLambertMaterial({ color: 0x3FA7E0 })); b.position.set(0.3, 0.85, 0.3); g.add(b); }
  f.g = g; f.ph = R() * 6; scene.add(g);
});
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.14 });
const youG = new THREE.Group(); { const p = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }); p.material = YOU_MAT; youG.add(p); }
const youBag = new THREE.Mesh(bagG, bagMat); youBag.castShadow = true; scene.add(youBag);
const phone = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.3, 0.17), new THREE.MeshBasicMaterial({ color: 0x7FD3FF, toneMapped: false })); youG.add(phone); phone.position.set(0.38, 1.4, 0.16); phone.rotation.z = -0.25;
scene.add(youG);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); scene.add(youRing);
const YOU_X = YX + 0.9, YOU_Z = FZ - 1.6;
function youAt(t) {                                                       // [x, z, facing, bag state]: you step to the pile and back, laying a bag each trip
  const trips = MYBAGS.map(b => b.t); let x = YOU_X, z = YOU_Z, f = Math.PI / 2;
  for (const tp of trips) { const u = seg(t, tp - 1.05, tp - 0.35), v = seg(t, tp - 0.25, tp + 0.15); if (u > 0 && u < 1) { x = lerp(YOU_X + 1.6, YOU_X, eio(u)); f = Math.PI / 2 + 0.6; } }
  return [x, z, f];
}

// ───────────────────────── the lots: a square of water (blue: flooded, river half) or red (wiped out, trading half) around each house
const TILE_Y = 9.0; const lotI = new THREE.InstancedMesh(new THREE.BoxGeometry(6.1, 0.3, 9.2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, toneMapped: false }), 100); lotI.frustumCulled = false; scene.add(lotI);
const ringI = new THREE.InstancedMesh(new THREE.RingGeometry(0.82, 1.0, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, toneMapped: false, depthWrite: false }), 100); ringI.frustumCulled = false; scene.add(ringI);
// the river half: 26 lots flood at least once in 30 years (one in year 1), 4 of them twice; the trading half: 26 accounts by trade 30 (yours
// at trade 19), 63 by trade 100. The counts are the expected ones (odds.py: 1 - 0.99^30 = 26.0%, 1 - 0.99^100 = 63.4%).
function pick(rr, n, excl) { const a = []; while (a.length < n) { const k = Math.floor(rr() * 100); if (!a.includes(k) && !excl.includes(k)) a.push(k); } return a; }
const RIV = {}, TRD = {};
{ const rr = rng(1001); const lots = [34, ...pick(rr, 25, [ME, 15, 34])]; lots.forEach((k, i) => { RIV[k] = [i === 0 ? 1 : 2 + Math.floor(rr() * 29)]; }); for (const k of lots.slice(1, 5)) RIV[k].push(Math.min(30, RIV[k][0] + 3 + Math.floor(rr() * 12))); }
{ const rr = rng(2002); const a = [44, ...pick(rr, 24, [ME, 15, 44])]; a.forEach((k, i) => { TRD[k] = i === 0 ? 1 : 2 + Math.floor(rr() * 29); }); TRD[ME] = 19; const b = pick(rr, 37, [...Object.keys(TRD).map(Number), 15]); b.forEach(k => { TRD[k] = 31 + Math.floor(rr() * 70); }); }
const yearAt = t => t < T.y1 ? 0 : t < T.y2 ? 1 : Math.min(30, 1 + Math.floor(Math.pow(seg(t, T.y2, T.y30), 0.85) * 29.0001));
const tradeAt = t => t < T.t1 ? 0 : t < T.t2 ? 1 : t < T.t31 ? Math.min(30, 1 + Math.floor(seg(t, T.t2, T.t30) * 29.0001)) : Math.min(100, 30 + Math.floor(seg(t, T.t31, T.t100) * 70.0001));
const timeOfYear = y => y <= 1 ? T.y1 : T.y2 + Math.pow((y - 1) / 29, 1 / 0.85) * (T.y30 - T.y2);
const timeOfTrade = n => n <= 1 ? T.t1 : n <= 30 ? T.t2 + (n - 1) / 29 * (T.t30 - T.t2) : T.t31 + (n - 30) / 70 * (T.t100 - T.t31);
const RIV_EV = [], TRD_EV = [];
for (const k in RIV) for (const y of RIV[k]) RIV_EV.push({ k: +k, t: timeOfYear(y) + 0.02, y });
for (const k in TRD) TRD_EV.push({ k: +k, t: timeOfTrade(TRD[k]) + 0.02, n: TRD[k] });
RIV_EV.sort((a, b) => a.t - b.t); TRD_EV.sort((a, b) => a.t - b.t);
const floodedBy = t => new Set(RIV_EV.filter(e => e.t <= t).map(e => e.k)).size;
const wipedBy = t => TRD_EV.filter(e => e.t <= t).length;
const RIV_SHOW = [T.y1 - 0.3, T.b7 + 0.15], TRD_SHOW = [T.say + 0.3, T.b11 + 0.05];          // when each set of squares is on the town
const BLUE = new THREE.Color(0x2F86E0), REDC = new THREE.Color(0xFF4A3E), AMBER = new THREE.Color(0xF7A600);

// ───────────────────────── camera path (spherical keys around a target; dn = how many degrees below the middle of the frame the target sits)
const CAM = [
  { t: 0, tg: [YX + 0.3, 1.0, -1.5], d: 40, az: 196, el: 26, dn: 6.5 },                        // frame 0: the flooded street from over the river: the wall, the street, your door
  { t: T.beat2 - 0.15, tg: [YX + 0.3, 1.0, -0.6], d: 35, az: 193, el: 24, dn: 6.5, mv: 1 },
  { t: T.beat2 + 0.4, tg: [YX + 0.2, 1.0, 5.4], d: 16.5, az: 190, el: 15, dn: 5, mv: 3 },      // the water reaches last year's mark
  { t: T.street - 0.1, tg: [YX + 0.2, 1.0, 5.4], d: 15.5, az: 188, el: 15, dn: 5 },
  { t: T.again + 0.4, tg: [YX - 2.2, 1.2, 2.5], d: 27, az: 214, el: 15, dn: 7, mv: 3 },        // "again": down the street, neighbours with sandbags
  { t: T.turn + 0.05, tg: [YX - 1.8, 1.3, 2.8], d: 26, az: 211, el: 15, dn: 7 },
  { t: T.same + 0.3, tg: [SCX, SCY - 0.1, SCZ], d: 17, az: 186, el: 5, dn: 0.8, mv: 3 },      // the turn: the screen flips to a trading chart
  { t: T.why - 0.05, tg: [SCX, SCY - 0.1, SCZ], d: 16, az: 182, el: 5, dn: 0.8 },
  { t: T.why + 0.55, tg: [YX + 0.1, 6.0, 10], d: 25, az: 192, el: 8, dn: 2.5, mv: 1 },         // "here's why": pull back from the screen...
  { t: T.b4 + 0.05, tg: [YX + 0.2, 1.5, 6.0], d: 17, az: 196, el: 10, dn: 4.5, mv: 1 },        // ... and down to your wall, last year's mark
  { t: T.flood4 + 0.2, tg: [YX + 0.2, 1.3, 6.0], d: 15.5, az: 192, el: 10, dn: 4.5 },
  { t: T.date + 0.35, tg: [YX + 1, 6, 30], d: 76, az: 192, el: 36, dn: 2, mv: 1 },             // "that's not a date": rising over the town
  { t: T.hund5 - 0.1, tg: [0, 0, 55], d: 168, az: 186, el: 60, dn: 0, mv: 1 },                // the whole town: 100 lots
  { t: T.y30 + 0.2, tg: [0, 0, 56], d: 164, az: 182, el: 61, dn: 0 },
  { t: T.b7 + 0.1, tg: [0, 0, 56], d: 162, az: 181, el: 61, dn: 0 },
  { t: T.flood7 + 0.55, tg: [SCX, SCY - 0.1, SCZ], d: 16, az: 186, el: 5, dn: 0.8, mv: 1 },  // your trade: the chart
  { t: T.out7 + 0.3, tg: [SCX, SCY - 0.1, SCZ], d: 15, az: 182, el: 4, dn: 0.8 },
  { t: T.rehook + 0.5, tg: [SCX, SCY - 0.1, SCZ], d: 15.5, az: 179, el: 4, dn: 0.8, mv: 1 }, // every trade that comes back: the chart again
  { t: T.safe + 0.15, tg: [SCX, SCY - 0.1, SCZ], d: 17, az: 186, el: 6, dn: 0.8 },
  { t: T.once - 0.1, tg: [0, 0, 55], d: 168, az: 186, el: 60, dn: 0, mv: 1 },                // 100 accounts like yours
  { t: T.t100 + 0.3, tg: [0, 0, 56], d: 164, az: 181, el: 61, dn: 0 },
  { t: T.b11 + 0.1, tg: [0, 0, 56], d: 162, az: 180, el: 61, dn: 0 },
  { t: T.thirty11 - 0.2, tg: [SCX, SCY - 0.1, SCZ], d: 16.5, az: 186, el: 5, dn: 0.8, mv: 1 }, // the screen splits: 30 years, 30 trades
  { t: T.b12 - 0.1, tg: [SCX, SCY - 0.1, SCZ], d: 15.5, az: 182, el: 5, dn: 0.8 },
  { t: T.b12 + 2.2, tg: [YX - 1, 1.6, 0.5], d: 46, az: 205, el: 17, dn: 9.5, mv: 1 },        // sunset: your house at the river's edge
  { t: DUR + 0.4, tg: [YX - 1, 1.6, 0.5], d: 50, az: 209, el: 18, dn: 9.5 },
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const d = lerp(a.d, b.d, u), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.010 * d, Math.sin(t * 1.3 + 1) * 0.006 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 1.9), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, the board, labels)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null, brdEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl && e !== brdEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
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
const mark_ = l => l.replace(/\*([^*]+)\*/g, '<em>$1</em>');
// ── the board (OPEN text = board): a live scoreboard at y 205-365 from frame 0 to the end. BOARD_PH lists its phases
// ({t, title, cells: [[label, value, cls]]}; a value may be a function of t; cls '' white, 'g' green, 'r' red, 'a' amber, 'x' struck out).
const water = t => `${streetLevel(t).toFixed(2)} m`;
const yrs = t => `${yearAt(t)}`, fl = t => `${floodedBy(t)}`, flp = t => `${floodedBy(t)}%`;
const tr = t => `${tradeAt(t)}`, wp = t => `${wipedBy(t)}`, wpp = t => `${wipedBy(t)}%`;
const backN = t => `${CAN2.filter((c, k) => t >= T.rehook + 0.55 + k * 0.17).length}`;
const calY = t => `${Math.min(30, Math.floor(seg(t, T.river11 + 0.1, T.years11 + 0.35) * 30.0001))}`, calT = t => `${Math.min(30, Math.floor(seg(t, T.thirty11b - 0.1, T.trades11 + 0.15) * 30.0001))}`;
const BOARD_PH = !BRD ? [] : [
  { t: -9, title: BRD.title, cells: [[BRD.cells[0][0], BRD.cells[0][1], ''], [BRD.cells[1][0], water, '']] },
  { t: T.beat2, title: BRD.title, cells: [[BRD.cells[0][0], BRD.cells[0][1], ''], ['= last year', water, 'r']] },
  { t: T.turn, title: 'your trades', cells: [['the same', 'bet?', 'a']] },
  { t: T.why, title: 'your street', cells: [['since last', '1 yr', ''], ['water', water, '']] },
  { t: T.hy, title: 'last year they called it', cells: [['once every', '100 yr', '']] },
  { t: T.date, title: 'last year they called it', cells: [['once every', '100 yr', 'x']] },
  { t: T.hund5, title: 'the real odds', cells: [['each year', '1/100', 'a']] },
  { t: T.every5, title: '100 houses by the river', cells: [['year', yrs, ''], ['flooded', fl, '']] },
  { t: T.ty, title: 'a 30-year mortgage', cells: [['years', yrs, ''], ['flooded', flp, '']] },
  { t: T.four6, title: 'a 30-year mortgage', cells: [['years', '30', ''], ['flooded', '26%', 'a']] },
  { t: T.flood7, title: 'your trade', cells: [['your flood', '?', '']] },
  { t: T.wipes, title: 'your trade', cells: [['your flood', '-100%', 'r']] },
  { t: T.comes8, title: 'your trades', cells: [['came back', backN, 'g'], ['wiped out', '0', '']] },
  { t: T.isnt, title: 'proof?', cells: [['came back', '20', 'x'], ['wiped out', '0', '']] },
  { t: T.once, title: 'say your flood comes', cells: [['per trade', '1/100', 'a']] },
  { t: T.thirty10, title: '100 traders like you', cells: [['trades', tr, ''], ['wiped out', wpp, '']] },
  { t: T.four10, title: '100 traders like you', cells: [['trades', '30', ''], ['wiped out', '26%', 'a']] },
  { t: T.ahund, title: '100 traders like you', cells: [['trades', tr, ''], ['wiped out', wpp, 'r']] },
  { t: T.six, title: '100 traders like you', cells: [['trades', '100', ''], ['wiped out', '63%', 'r']] },
  { t: T.river11, title: 'one in four', cells: [['river years', calY, ''], ['your trades', '0', '']] },
  { t: T.you11, title: 'one in four', cells: [['river years', '30', ''], ['your trades', calT, 'a']] },
  { t: T.maybe1, title: 'your street', cells: [['bad luck', '?', '']] },
  { t: T.built, title: 'your street', cells: [['built by the', 'river', 'a']] },
];
BOARD_PH.forEach(p => { const f = Math.ceil(p.t * 30 - 1e-6); if (f > 0 && f % 240 === 0) p.t -= 1 / 30; });     // never flash on a 240-frame segment join
if (BRD) { const st = document.createElement('style'); st.textContent = `
.sbd{z-index:6;width:920px;box-sizing:border-box;padding:16px 22px 18px;text-align:center;background:rgba(9,11,26,.9);border:2.5px solid rgba(255,210,122,.75);border-radius:28px;box-shadow:0 14px 40px rgba(5,7,20,.5);}
.sbd .t{font:800 22px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#FFD27A;white-space:nowrap;}
.sbd .cs{display:flex;justify-content:center;gap:14px;margin-top:12px;}
.sbd .c{flex:1;max-width:300px;padding:10px 6px 8px;border-radius:18px;background:rgba(255,255,255,.06);}
.sbd .c .v{font:800 58px/1 'JBM',monospace;letter-spacing:-2px;color:#FFFFFF;white-space:nowrap;}
.sbd .c .l{margin-top:8px;font:700 19px/1 'Inter',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.72);white-space:nowrap;}
.sbd .c.g .v{color:#3BE08E;} .sbd .c.r .v{color:#FF6B5B;} .sbd .c.a{background:#F7A600;} .sbd .c.a .v,.sbd .c.a .l{color:#1C1300;}
.sbd .c.x{opacity:.42;} .sbd .c.x .v{text-decoration:line-through;text-decoration-thickness:6px;text-decoration-color:#FF6B5B;}
.tag.blue{color:#06203A;background:#7FC6FF;border-color:#7FC6FF;} .tag.red{color:#fff;background:#E8403A;border-color:#E8403A;}
.scr{font:800 24px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#9FDBFF;text-shadow:0 0 12px rgba(10,30,80,.9);white-space:nowrap;}
.scr.red{color:#FF8A80;} .scr.big{font:800 54px/1 'JBM',monospace;letter-spacing:-1px;color:#fff;} .scr.big small{font:700 22px/1 'Inter',sans-serif;letter-spacing:.14em;margin-left:8px;color:#9FDBFF;}
`; document.head.appendChild(st);
  brdEl = mk('sbd', '<div class="t"></div><div class="cs"></div>'); }
const brdT = brdEl ? brdEl.querySelector('.t') : null, brdCs = brdEl ? brdEl.querySelector('.cs') : null; let brdN = -1;
const val = (v, t) => typeof v === 'function' ? v(t) : v;
function updateBoard(t) {
  if (!brdEl) return;
  let i = 0; while (i < BOARD_PH.length - 1 && t >= BOARD_PH[i + 1].t) i++;
  const ph = BOARD_PH[i], pv = i ? BOARD_PH[i - 1] : null;
  if (brdN !== ph.cells.length) { brdN = ph.cells.length; brdCs.innerHTML = ph.cells.map(() => '<div class="c"><div class="v"></div><div class="l"></div></div>').join(''); }
  if (brdT.textContent !== ph.title) brdT.textContent = ph.title;
  brdT.style.opacity = (pv && pv.title !== ph.title ? 0.25 + 0.75 * seg(t, ph.t, ph.t + 0.3) : 1).toFixed(2);
  [...brdCs.children].forEach((e, k) => { const c = ph.cells[k], v = val(c[1], t), cls = 'c' + (c[2] ? ' ' + c[2] : ''); if (e.className !== cls) e.className = cls;
    const ve = e.children[0], le = e.children[1]; if (ve.textContent !== v) ve.textContent = v; if (le.textContent !== c[0]) le.textContent = c[0];
    const pc = pv && pv.cells.length === ph.cells.length ? pv.cells[k] : null, changed = !pc || val(pc[1], ph.t - 0.01) !== val(c[1], ph.t) || pc[2] !== c[2] || pc[0] !== c[0];
    const f = changed && pv ? 1 - seg(t, ph.t, ph.t + 0.5) : 0, live = typeof c[1] === 'function' && t < ph.t + 30 ? 0.05 * Math.abs(Math.sin(t * 9)) * (1 - seg(t, ph.t + 2.2, ph.t + 2.6)) : 0;
    e.style.transform = `scale(${(1 + 0.12 * f * f + live).toFixed(3)})`; e.style.boxShadow = f > 0.01 ? `0 0 0 ${(4 * f).toFixed(1)}px rgba(255,255,255,${(0.8 * f).toFixed(2)})` : 'none'; });
}
const chip = mk('chip', ''), chipA = mk('chip am', 'the same bet · when you trade');
const youTag = mk('tag am', 'you'), markTag = mk('tag', 'last year’s flood'), hyTag = mk('tag', 'last year · a <b>100</b>-year flood');
const sTitle = mk('scr', ''), sLine = mk('scr red', ''), wipeTag = mk('tag red', 'wiped out'), backTags = [0, 1, 2].map(() => mk('tag gr', '✓ came back'));
const yourLot = mk('tag am', 'your house'), yourAcct = mk('tag am', 'you · trade <b>19</b>');
const rehookChip = mk('chip am', 'feels like proof');
const cL = mk('scr big', ''), cR = mk('scr big', ''), cLl = mk('scr', 'the river · years'), cRl = mk('scr', 'you · trades');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark_(LS.lines[0])}</span>\n<span>${mark_(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'A 100-year flood: a 1% chance in any given year; 26% over 30 years (USGS, FEMA).\nTrades: an example, 1 - 0.99^n (odds.py). An illustration of chance, not a trading rule. Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setHtml = (e, s) => { if (e.innerHTML !== s) e.innerHTML = s; };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  updateBoard(t); if (brdEl) place(brdEl, W / 2, 205, 1, 1, '-50%', '0%');
  const y = youAt(t), wl = Math.max(0, streetLevel(t));
  putW(youTag, proj(y[0], 2.35, y[1]), Math.max(win(t, -1, T.turn + 0.1, 0.01, 0.2), win(t, T.why + 0.7, T.flood4 + 0.3, 0.2, 0.2), win(t, T.b12 + 1.4, DUR + 1, 0.3, 0.3)), 1, YMIN, 1500);
  putW(markTag, proj(YX - 1.9, MARK_Y + 0.75, FZ - 0.1), Math.max(win(t, -1, T.again + 0.3, 0.01, 0.2), win(t, T.last, T.hy - 0.1, 0.15, 0.15)), 1 + 0.1 * Math.max(win(t, T.beat2, T.beat2 + 0.35, 0.06, 0.25), win(t, T.last, T.last + 0.35, 0.06, 0.25)));
  putW(hyTag, proj(YX - 1.2, MARK_Y + 0.85, FZ - 0.1), win(t, T.hy - 0.05, T.b5 + 0.2, 0.18, 0.2), pop(t, T.hy - 0.05));
  put(chipA, W / 2, 472, win(t, T.same - 0.05, T.why - 0.1, 0.2, 0.2), pop(t, T.same - 0.05));
  // the screen's labels: river level (mode A), your trade (mode B), the split (mode C)
  { const mode = t < T.flip ? 'A' : t < T.b11 + 0.3 ? 'B' : 'C', onS = Math.max(win(t, T.why - 0.6, T.why + 0.25, 0.01, 0.2), win(t, T.flood7 + 0.3, T.safe + 0.3, 0.25, 0.2)), near = onS * c01((40 - camD) / 12);
    setTxt(sTitle, mode === 'A' ? 'river level' : mode === 'B' ? 'your trade' : ''); setTxt(sLine, mode === 'A' ? '100-year flood' : mode === 'B' ? 'wipe-out' : '');
    putW(sTitle, proj(...scr(-2.0, 1.85)), win(t, T.flood7 + 0.3, T.safe + 0.3, 0.25, 0.2) * c01((40 - camD) / 12), 1, 640);
    putW(sLine, proj(...scr(-1.6, (mode === 'A' ? RED_A : RED_B) + 0.3)), near * (mode === 'C' ? 0 : 1), 1, 640);
    putW(wipeTag, proj(...scr(2.2, -1.55)), win(t, T.wipes + 0.25, T.rehook + 0.35, 0.15, 0.2), pop(t, T.wipes + 0.25), 640);
    backTags.forEach((e, j) => { const k = [5, 11, 17][j], tk = T.rehook + 0.55 + (k + 1) * 0.17; putW(e, proj(...scr(CU0 + k * CDU, RED_B - 0.45)), win(t, tk, tk + 0.95, 0.1, 0.25) * c01((40 - camD) / 10), pop(t, tk), 640); });
    const oc = mode === 'C' ? seg(t, T.b11 + 0.3, T.b11 + 0.7) * (1 - seg(t, T.b12 - 0.35, T.b12 + 0.0)) : 0;
    setHtml(cL, `${calY(t)}<small>yrs</small>`); setHtml(cR, `${calT(t)}<small>trades</small>`);
    putW(cL, proj(...scr(-1.65, 1.2)), oc, 1, 640); putW(cR, proj(...scr(1.65, 1.2)), oc, 1, 640); putW(cLl, proj(...scr(-1.65, 1.85)), oc, 1, 640); putW(cRl, proj(...scr(1.65, 1.85)), oc, 1, 640); }
  // over the town: your lot
  { const h = HOUSE[ME]; putW(yourLot, proj(h.x, h.h + h.roofH + 2.5, h.z), win(t, T.hund5 + 0.2, T.b7 + 0.2, 0.25, 0.2), pop(t, T.hund5 + 0.2), 1, 700, 1500);
    putW(yourAcct, proj(h.x, h.h + h.roofH + 2.5, h.z), win(t, timeOfTrade(19) + 0.05, T.b11 + 0.3, 0.15, 0.2), pop(t, timeOfTrade(19) + 0.05), 1, 700, 1500); }
  // chips: one line that says where we are
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.every5 - 0.1, T.ty - 0.1, '100 houses · 1 in 100 each year'], [T.ty, T.b7 - 0.1, 'a 30-year mortgage'], [T.rehook + 0.4, T.feels, 'every trade that came back'], [T.say + 0.2, T.thirty10 - 0.1, 'every account · 1 in 100 a trade'], [T.thirty10, T.b11 - 0.1, '100 accounts like yours']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  put(rehookChip, W / 2, 412, win(t, T.proof - 0.05, T.isnt, 0.18, 0.2), pop(t, T.proof - 0.05));
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 900, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
const _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _c = new THREE.Color(), _e = new THREE.Euler();
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
function setSeg(mesh, i, a, b, th = 1) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); _p.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]); _q.setFromEuler(_e.set(0, 0, -Math.atan2(dy, -dx))); _s.set(L + 0.05, th, 1); mesh.setMatrixAt(i, _m4.compose(_p, _q, _s)); }
function renderAt(t) {
  const s = skyAt(t);
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  clouds.forEach((c, i) => { c.position.x += 0; c.position.x = -260 + i * 70 + Math.sin(i * 3.1) * 30 + t * 0.8; });

  // water
  const rl = riverLevel(t), wl = streetLevel(t);
  waves(RG, RG0, rl, t, 0.09, 1); waves(SG, SG0, wl, t * 1.3, wl > 0 ? 0.05 : 0, 1.6);
  flood.visible = wl > 0.005;
  const over = c01((rl - 1.0) / 0.08) * (wl > 0 ? 1 : 0);
  POURS.forEach(o => { const h = 1.06 - Math.max(0, wl), vis = over > 0.02 && h > 0.05; o.p.visible = o.f.visible = vis; if (!vis) return;
    o.p.scale.y = h; o.p.position.set(o.x, Math.max(0, wl) + h / 2, -8.95); o.p.rotation.x = -0.35; o.f.position.set(o.x, Math.max(0, wl) + 0.03, -7.9); o.f.scale.set(1, 1, 0.7 + 0.3 * Math.sin(t * 7 + o.ph)); pourMat.opacity = 0.9 * over; foamMat.opacity = 0.9 * over; });
  FOAM.forEach(f => { f.m.visible = wl > 0.02; if (!f.m.visible) return; let x = f.x0 + f.v * t; x = ((x + 70) % 140 + 140) % 140 - 70; f.m.position.set(x, wl + 0.04, f.z); });
  DEBRIS.forEach(d => { d.m.visible = wl > 0.05; if (!d.m.visible) return; d.m.position.set(d.x0 + d.v * t, wl + 0.08 + 0.04 * Math.sin(t * 2 + d.ph), d.z + 0.3 * Math.sin(t * 0.7 + d.ph)); d.m.rotation.set(0.2 * Math.sin(t + d.ph), t * 0.3 + d.ph, 0.15 * Math.cos(t * 1.3 + d.ph)); });

  // sandbags (yours land one by one)
  BAGS.forEach((b, i) => { const sc = t < b.tIn ? 0 : back(seg(t, b.tIn, b.tIn + 0.3)); if (sc < 0.01) { bagI.setMatrixAt(i, ZERO); return; } _p.set(b.x, b.y + (1 - sc) * 0.5, b.z); _q.setFromEuler(_e.set(0, b.ry, 0)); _s.set(sc, sc, sc); bagI.setMatrixAt(i, _m4.compose(_p, _q, _s)); });
  for (let i = BAGS.length; i < 220; i++) bagI.setMatrixAt(i, ZERO); bagI.instanceMatrix.needsUpdate = true;
  // neighbours: wading along the street (the water hides their legs), stacking at their doors
  FOLK.forEach((f, i) => { const u = (Math.sin(t * 0.35 + f.ph) + 1) / 2, x = f.stack ? f.x0 : lerp(f.x0, f.x1, c01(t / 9 + 0.15 * i % 1)), bob = Math.abs(Math.sin(t * 4 + f.ph)) * 0.06;
    const vis = t < T.b5 + 0.5 || t > T.b11 - 0.5; f.g.visible = vis; if (!vis) return;
    const leave = t > T.b11 - 0.5 ? 0 : 0; f.g.position.set(x, bob + (f.stack ? 0.05 * Math.sin(t * 3 + f.ph) : 0) - leave, f.z); f.g.rotation.y = f.stack ? Math.PI / 2 : (f.x1 > f.x0 ? 0 : Math.PI) + 0.1 * Math.sin(t + f.ph);
    if (f.look) f.g.rotation.y = -Math.PI / 2; });
  // you: stacking sandbags at your door, then on your doorstep with your phone
  { const [x, z, fc] = youAt(t); youG.position.set(x, Math.abs(Math.sin(t * 4)) * 0.04, z); youG.rotation.y = fc;
    const carry = MYBAGS.find(b => t > b.t - 1.15 && t < b.t), bagOn = !!carry && t < T.b4; youBag.visible = bagOn;
    if (bagOn) { const u = seg(t, carry.t - 0.3, carry.t); youBag.position.set(lerp(x, carry.x, u), lerp(1.05, carry.y + 0.25, u), lerp(z - 0.42, carry.z, u)); youBag.rotation.y = carry.ry; }
    phone.visible = t > T.rehook && t < T.isnt || t > T.b11; YOU_MAT.emissiveIntensity = 0.14 + 0.45 * s.glow;
    youRing.position.set(x, Math.max(wl, 0) + 0.04, z); youRing.scale.setScalar(1.15 + 0.08 * Math.sin(t * 5)); }
  // last year's mark: white, then red when the water reaches it
  { const hit = Math.max(win(t, T.beat2 - 0.05, T.why + 0.5, 0.1, 0.4), win(t, T.last - 0.05, T.flood4 + 0.4, 0.1, 0.3)), fl = hit * (0.6 + 0.4 * Math.abs(Math.sin(t * 7))); markMat.color.setRGB(1, lerp(1, 0.3, fl), lerp(1, 0.25, fl)); mark.scale.y = 1 + 1.2 * hit; }

  // the screen
  { const A = t < T.flip, Cm = t >= T.b11 + 0.3 && t < T.b12 + 0.9, flipK = win(t, T.flip - 0.12, T.flip + 0.12, 0.06, 0.06);
    screenMat.color.setRGB(lerp(0.043, 0.55, flipK), lerp(0.086, 0.62, flipK), lerp(0.19, 0.85, flipK));
    // mode A: the river level
    const nA = A ? Math.min(39, 31 + Math.floor(8 * c01((t + 0.4) / (T.beat2 + 0.4)))) : 0;
    for (let i = 0; i < 39; i++) { if (i < nA) setSeg(segI, i, scr(-3.0 + i * 0.155, RIVER_V[i]), scr(-3.0 + (i + 1) * 0.155, RIVER_V[i + 1])); else segI.setMatrixAt(i, ZERO); }
    segI.instanceMatrix.needsUpdate = true;
    dotM.visible = A; if (A) { dotM.position.set(...scr(-3.0 + nA * 0.155, RIVER_V[nA], 0.02)); dotM.scale.setScalar(1 + 0.35 * Math.abs(Math.sin(t * 6))); dotM.material.color.setRGB(1, RIVER_V[nA] > RED_A ? 0.4 : 1, RIVER_V[nA] > RED_A ? 0.35 : 1); }
    // the red line (dashed): 100-year flood (A) / wipe-out (B); hidden in mode C
    const rv = A ? RED_A : RED_B, pulse = !A && t > T.flood7 && t < T.rehook ? 0.5 + 0.5 * Math.abs(Math.sin(t * 8)) : 1;
    for (let i = 0; i < 24; i++) { if (Cm) { redI.setMatrixAt(i, ZERO); continue; } _p.set(...scr(-3.2 + i * 0.28 + 0.11, rv)); _q.identity(); _s.set(1, 1 + 0.6 * (1 - pulse), 1); redI.setMatrixAt(i, _m4.compose(_p, _q, _s)); }
    redI.instanceMatrix.needsUpdate = true;
    // mode B: candles (the first set to the wipe-out, then twenty that come back)
    const set2 = t >= T.rehook + 0.4, CS = set2 ? CAN2 : CAN1;
    for (let k = 0; k < NCAN; k++) {
      const c = CS[k]; let show = false, sc = 0;
      if (!A && !Cm && c) { const t0 = set2 ? T.rehook + 0.55 + k * 0.17 : T.flip + 0.1 + k * 0.035; sc = t < t0 ? 0 : back(seg(t, t0, t0 + 0.2)); show = sc > 0.01; }
      if (!show) { candI.setMatrixAt(2 * k, ZERO); candI.setMatrixAt(2 * k + 1, ZERO); continue; }
      let [o, cl, hi, lo] = c;
      if (!set2 && k === NCAN - 1) { const u = eio(seg(t, T.move, T.wipes + 0.25)); cl = lerp(cl, -1.75, u); lo = Math.min(lo, cl - 0.12); }   // the move that wipes you out
      const up = cl >= o, u0 = CU0 + k * CDU;
      _p.set(...scr(u0, (o + cl) / 2)); _q.identity(); _s.set(1, Math.max(0.05, Math.abs(cl - o)) * sc, 1); candI.setMatrixAt(2 * k, _m4.compose(_p, _q, _s));
      _p.set(...scr(u0, (hi + lo) / 2)); _s.set(0.25, (hi - lo) * sc, 1); candI.setMatrixAt(2 * k + 1, _m4.compose(_p, _q, _s));
      const col = up ? _c.setRGB(0.18, 0.86, 0.5) : _c.setRGB(1, 0.36, 0.31); candI.setColorAt(2 * k, col); candI.setColorAt(2 * k + 1, col);
    }
    for (let k = NCAN * 2 - 2; k < NCAN * 2; k++) {} candI.instanceMatrix.needsUpdate = true; if (candI.instanceColor) candI.instanceColor.needsUpdate = true;
    // the chart floods below the wipe-out line, then drains
    const fh = eo(seg(t, T.wipes + 0.1, T.wipes + 0.7)) * (1 - eo(seg(t, T.rehook + 0.05, T.rehook + 0.5))); fill.visible = fh > 0.01;
    if (fill.visible) { const top = -SCH / 2 + 0.05 + fh * (RED_B + 0.04 + SCH / 2 - 0.05) + 0.03 * Math.sin(t * 6); fill.scale.y = top + SCH / 2 - 0.05; fill.position.set(...scr(0, (-SCH / 2 + 0.05 + top) / 2, 0.01)); }
    // mode C: the river's 30 years (left), your 30 trades (right)
    divider.visible = Cm;
    for (let i = 0; i < 60; i++) { if (!Cm) { calI.setMatrixAt(i, ZERO); continue; } const L = i < 30, j = L ? i : i - 30, n = L ? +calY(t) : +calT(t), on = j < n;
      const u = (L ? -2.9 : 0.4) + (j % 6) * 0.5, v = 0.45 - Math.floor(j / 6) * 0.5; _p.set(...scr(u, v)); _q.identity(); const sc2 = on ? 1 : 0.55; _s.set(sc2, sc2, 1); calI.setMatrixAt(i, _m4.compose(_p, _q, _s));
      calI.setColorAt(i, on ? (L ? _c.setRGB(0.37, 0.75, 1) : _c.setRGB(0.97, 0.65, 0)) : _c.setRGB(0.2, 0.25, 0.36)); }
    calI.instanceMatrix.needsUpdate = true; if (calI.instanceColor) calI.instanceColor.needsUpdate = true;
  }

  // the lots over the town: blue squares (river half), red (trading half), and a ring at every new flood
  { const rivOn = win(t, RIV_SHOW[0], RIV_SHOW[1], 0.3, 0.4), trdOn = win(t, TRD_SHOW[0], TRD_SHOW[1], 0.3, 0.4);
    const evs = rivOn > 0.01 ? RIV_EV : trdOn > 0.01 ? TRD_EV : [], on = Math.max(rivOn, trdOn), colr = rivOn > 0.01 ? BLUE : REDC;
    for (let k = 0; k < 100; k++) {
      let first = null, lastE = null; for (const e of evs) if (e.k === k && e.t <= t) { if (!first) first = e; lastE = e; }
      if (!first || on < 0.01) { lotI.setMatrixAt(k, ZERO); ringI.setMatrixAt(k, ZERO); continue; }
      const h = HOUSE[k], sc = back(seg(t, first.t, first.t + 0.25)) * on; _p.set(h.x, TILE_Y, h.z); _q.identity(); _s.set(sc, 1 + 1.4 * win(t, lastE.t, lastE.t + 0.3, 0.05, 0.25), sc); lotI.setMatrixAt(k, _m4.compose(_p, _q, _s));
      lotI.setColorAt(k, k === ME ? _c.copy(AMBER).lerp(colr, 0.35) : _c.copy(colr));
      const ru = seg(t, lastE.t, lastE.t + 0.7); if (ru > 0 && ru < 1) { _p.set(h.x, TILE_Y + 0.3, h.z); _s.set(2 + ru * 8, 1, 2 + ru * 8); ringI.setMatrixAt(k, _m4.compose(_p, _q, _s)); ringI.setColorAt(k, colr); } else ringI.setMatrixAt(k, ZERO);
    }
    lotI.instanceMatrix.needsUpdate = true; if (lotI.instanceColor) lotI.instanceColor.needsUpdate = true; ringI.instanceMatrix.needsUpdate = true; if (ringI.instanceColor) ringI.instanceColor.needsUpdate = true;
    ringI.material.opacity = 0.85 * on; }

  setCamera(t);
  dome.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(170, Math.max(20, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 360, camTg.y + sd[1] * 360, camTg.z + sd[2] * 360);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
// make sure the instance colours exist before the first frame
for (const m of [candI, calI, lotI, ringI]) { for (let i = 0; i < m.count; i++) m.setColorAt(i, _c.setRGB(1, 1, 1)); m.instanceColor.needsUpdate = true; }
window.camCheck = () => {
  const boxes = [[-200, 200, -9.95, -9.15, 0, 1.15, 'river wall'], [SCX - 3.8, SCX + 3.8, 16.6, 23.1, 0, 15.4, 'screen building']];
  for (let c = 0; c < NC; c++) boxes.push([LX(c) - 3.3, LX(c) + 3.3, 6.9, 13.1, 0, 7.6, 'house ' + c]);
  boxes.push([-40, 40, 16.9, 103.1, 0, 7.4, 'town']);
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', board: BOARD_PH.map(p => p.t).filter(x => x > 0).map(r3), bags: MYBAGS.map(b => r3(b.t)), riv: RIV_EV.map(e => r3(e.t)), trd: TRD_EV.map(e => r3(e.t)),
  years: Array.from({ length: 30 }, (_, i) => r3(timeOfYear(i + 1))), trades: Array.from({ length: 100 }, (_, i) => r3(timeOfTrade(i + 1))), back: CAN2.map((c, k) => r3(T.rehook + 0.55 + k * 0.17)), dips: [5, 11, 17].map(k => r3(T.rehook + 0.55 + k * 0.17)),
  calY: Array.from({ length: 30 }, (_, i) => r3(T.river11 + 0.1 + (i + 1) / 30 * (T.years11 + 0.25 - T.river11))), calT: Array.from({ length: 30 }, (_, i) => r3(T.thirty11b - 0.1 + (i + 1) / 30 * (T.trades11 + 0.25 - T.thirty11b))), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '800 58px JBM', '800 22px Inter', '700 19px Inter', '800 24px Inter', '800 54px JBM'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
