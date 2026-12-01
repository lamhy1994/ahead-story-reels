// Everyone's Above Average — episode 35, turn format (SKILL.md §0). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video, the yard of a driving school. The instructor's board asks for a show of hands, and 13 of the 14 learners raise
// theirs. The picture changes meaning, not place: at the turn the board becomes a price chart, the yard's painted middle line splits the learners
// into the top half and the bottom half, the raised hands start clicking trades, and the data (Svenson 1981, Barber and Odean 2000) comes up as boards.
import * as THREE from 'three';
import { SKIN, rng, GB, person, bushTree, car, hand, lamp, building } from './kit.js';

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
const R = rng(20261235);
const OPEN = Object.assign({ words: 'scene', text: 'captions', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  raise: wt(1, 'raise') - 0.03, asks: wt(1, 'asks') - 0.05, better1: wt(1, 'better') - 0.05, avg1: wt(1, 'average') - 0.05,
  beat2: wt(1, 'someone') + 0.08,                                                                 // the second event: nearly every other hand goes up
  turn: S(2) - 0.05, same: wt(2, 'same') - 0.08, hand2: wt(2, 'hand') - 0.08, trade: wt(2, 'trade') - 0.08,   // the turn: the board becomes a price chart
  why: S(3) - 0.05,
  b4: S(4) - 0.05, study: wt(4, 'study') - 0.08, n93: wt(4, 'ninety-three') - 0.08, put: wt(4, 'put') - 0.08, top: wt(4, 'top') - 0.08, half4: wt(4, 'half') - 0.08,
  b5: S(5) - 0.05, half5: wt(5, 'half') - 0.08, be: wt(5, 'be') - 0.08,
  b6: S(6) - 0.05, forget: wt(6, 'forget') - 0.08, near: wt(6, 'near-misses') - 0.08, know: wt(6, 'know') - 0.08, drivers: wt(6, 'drivers') - 0.08,
  b7: S(7) - 0.05, trading7: wt(7, 'trading') - 0.08, feeling: wt(7, 'feeling') - 0.08, trade7: wt(7, 'trade') - 0.08, more: wt(7, 'more') - 0.08,
  rehook: S(8) - 0.05, good: wt(8, 'good') - 0.08, proof: wt(8, 'proof') - 0.08,
  b9: S(9) - 0.05, arent: wt(9, "aren't") - 0.08, households: wt(9, 'households') - 0.08, most: wt(9, 'most') - 0.08, least: wt(9, 'less') - 0.08,
  b10: S(10) - 0.05, eleven: wt(10, 'eleven') - 0.08, market: wt(10, 'market') - 0.08, eighteen: wt(10, 'eighteen') - 0.08,
  b11: S(11) - 0.05, picks: wt(11, 'picks') - 0.08, problem: wt(11, 'problem') - 0.08, trading11: wt(11, 'trading') - 0.08,
  b12: S(12) - 0.05, laugh: wt(12, 'laugh') - 0.08, n93b: wt(12, 'ninety-three') - 0.08, room12: wt(12, 'room') - 0.08, trading12: wt(12, 'trading') - 0.08, yours: wt(12, 'yours') - 0.08,
  b13: S(13) - 0.05, maybe: wt(13, 'maybe') - 0.1, better13: wt(13, 'better') - 0.08, every: wt(13, 'every') - 0.1, hand13: wt(13, 'hand') - 0.08, too: wt(13, 'too') - 0.08,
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
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 90, 620);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.5, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 216, 54, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.5, 0, 0.1, 226, 26, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.6, 0xA98AC0, 0x8A5A44, 1.25, 0.1, 0.45, 236, 12, 0xFFB060, 50),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.7, 0x5A62B0, 0x3A2A40, 1.15, 0.6, 0.8, 232, 36, 0xFFF4D6, 30),
};
// one afternoon at the driving school: bright through the logic, golden while the numbers come, sunset on the hands, dusk on the last line
const SKY = [[0, 'DAY'], [T.rehook - 0.6, 'DAY'], [T.b9 + 0.6, 'GOLDEN'], [T.b12 - 0.4, 'GOLDEN'], [T.b13 + 0.6, 'SUNSET'], [T.too + 0.4, 'SUNSET'], [DUR + 2.5, 'DUSK']];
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

// ───────────────────────── the yard: grass, tarmac, painted bays, the middle line, cones, the stage, the board, the school building, cars, trees
const grass = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x7DBB63 })); grass.receiveShadow = true; scene.add(grass);
const world = new GB();
world.box(46, 0.04, 36, 0xADB2B8, 6, 0.02, 3);                                                     // the tarmac yard
for (let k = 0; k < 9; k++) world.box(0.12, 0.045, 3.6, 0xF4F1E8, -14 + k * 3.0, 0.03, -12.5);     // parking bays at the back left
world.box(26, 0.045, 0.12, 0xF4F1E8, -2, 0.03, -10.6);
for (let k = 0; k < 9; k++) world.box(0.12, 0.045, 3.6, 0xF4F1E8, -14 + k * 3.0, 0.03, 17.5);
world.box(26, 0.045, 0.12, 0xF4F1E8, -2, 0.03, 15.6);
const LINE_X0 = -9, LINE_X1 = 11;
for (let x = LINE_X0; x < LINE_X1; x += 1.6) world.box(1.0, 0.05, 0.2, 0xF2C230, x + 0.5, 0.035, 0);   // the painted middle line (dashed)
// the stage the instructor stands on, and the board behind him (its face at x = BX, facing -x)
const ST = [9.6, 3.3], BX = 12.6, BZ = 3.3, BW = 9.2, BH = 4.6, BY = 4.7;
world.box(2.4, 0.5, 3.4, 0xC9B48E, ST[0], 0.25, ST[1]); world.box(2.5, 0.08, 3.5, 0xA88C62, ST[0], 0.52, ST[1]);
world.box(0.5, BH + 0.5, BW + 0.5, 0x2A2E38, BX + 0.32, BY, BZ);                                    // the board's frame
for (const dz of [-BW / 2 + 0.6, BW / 2 - 0.6]) { world.box(0.36, BY - BH / 2, 0.36, 0x3A3F4A, BX + 0.35, (BY - BH / 2) / 2, BZ + dz); world.box(1.8, 0.24, 0.9, 0x3A3F4A, BX + 0.35, 0.12, BZ + dz); }
// cones: a slalom at the back
const CONES = []; for (let k = 0; k < 7; k++) CONES.push([16.5 + (k % 2) * 1.4, -8 + k * 3.2]);
for (const [x, z] of CONES) { world.cone(0.34, 0.85, 8, 0xFF7A2E, x, 0.47, z); world.box(0.7, 0.06, 0.7, 0xE85A1E, x, 0.03, z); world.cyl(0.24, 0.29, 0.14, 8, 0xFFFFFF, x, 0.55, z); }
scene.add(world.mesh());
// the driving school behind the yard, with its sign
const school = building(22, 5.2, 7, { color: 0xEFE6D6, roof: 0xC0533F, front: 1, rand: rng(7) }); school.rotation.y = -Math.PI / 2; school.position.set(33, 0, 4); scene.add(school);
function textTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); draw(g, w, h); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return { cv, g, tx }; }
const signT = textTex(1024, 192, (g, w, h) => { g.fillStyle = '#C8423A'; g.fillRect(0, 0, w, h); g.strokeStyle = '#FFFDF5'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28); g.fillStyle = '#FFFDF5'; g.font = "800 104px Figtree, sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DRIVING SCHOOL', w / 2, h / 2 + 6); });
// parked learner cars (an L plate on the roof) and two cars driving past on the road behind
const LPLATE = () => { const b = new GB(); b.box(0.06, 0.62, 0.62, 0xFFFFFF, 0, 0, 0); b.box(0.07, 0.42, 0.1, 0xD6282C, 0.01, 0, -0.12); b.box(0.07, 0.1, 0.3, 0xD6282C, 0.01, -0.16, 0.0); return b.mesh(); };
const PARKED = [[15.6, -3.2, 0xF2C230], [16.2, 13.6, 0x3B6FB8], [-12, -12.5, 0xD94F70], [-6, -12.5, 0xE8E2D0], [-9, 17.5, 0x4C9A62], [3, 17.5, 0x7A4FA0]];
for (const [x, z, col] of PARKED) { const m = car(col); m.position.set(x, 0, z); m.rotation.y = Math.abs(z) > 12 ? Math.PI / 2 : 0; scene.add(m); const lp = LPLATE(); lp.position.set(x + 0.2, 2.0, z); lp.rotation.y = m.rotation.y; scene.add(lp); }
const MOVERS = [{ col: 0xE8507A, x: 21.0, v: 4.2, off: -6 }, { col: 0x2FB5A8, x: 23.2, v: -3.6, off: 12 }].map(o => { const m = car(o.col); scene.add(m); return Object.assign(o, { m }); });
{ const b = new GB(); b.box(5, 0.03, 80, 0x6E747C, 22.1, 0.035, 4); for (let z = -36; z < 44; z += 4) b.box(0.14, 0.04, 2, 0xF4F1E8, 22.1, 0.05, z); scene.add(b.mesh()); }
// lamps and trees round the yard
for (const [x, z] of [[-14, -15], [-14, 21], [12, -15], [12, 21]]) { const m = lamp(6.5); m.position.set(x, 0, z); scene.add(m); }
const trees = []; for (const [x, z, h] of [[-27, -8, 7.5], [-26, 9, 8.2], [-24, 19, 7.0], [-16, -16, 6.4], [6, -19, 7.4], [16, -18, 8.0], [-4, 24, 7.2], [10, 23, 6.6], [33, -12, 9.5], [34, 18, 9.0], [36, 4, 10.5]]) { const m = bushTree(h, R); m.position.set(x, 0, z); scene.add(m); trees.push([x, z, h]); }

// ───────────────────────── the board: a canvas texture that asks the question, then shows a price chart
const BOARD = textTex(1024, 512, () => {});
const boardFace = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), new THREE.MeshBasicMaterial({ map: BOARD.tx, toneMapped: false })); boardFace.rotation.y = -Math.PI / 2; boardFace.position.set(BX, BY, BZ); scene.add(boardFace);
const CHART = []; { const rr = rng(3535); let v = 0; for (let k = 0; k < 26; k++) { const d = (rr() - 0.45) * 2.2; CHART.push([v, v + d]); v += d; } }
let boardState = '';
function drawHand(g, x, y, s, col) {          // a raised open hand (palm and four fingers and a thumb), drawn with rounded rects
  g.fillStyle = col; const rr = (x0, y0, w, h, r) => { g.beginPath(); g.roundRect(x0, y0, w, h, r); g.fill(); };
  rr(x - 0.5 * s, y - 0.1 * s, s, 0.95 * s, 0.25 * s);
  for (let i = 0; i < 4; i++) rr(x - 0.5 * s + i * 0.255 * s + 0.01 * s, y - (0.62 - Math.abs(i - 1.5) * 0.08) * s, 0.21 * s, 0.7 * s, 0.1 * s);
  g.save(); g.translate(x + 0.48 * s, y + 0.36 * s); g.rotate(-0.7); rr(-0.11 * s, -0.5 * s, 0.22 * s, 0.6 * s, 0.1 * s); g.restore();
}
function drawBoard(st) {
  if (st === boardState) return; boardState = st; const g = BOARD.g, w = 1024, h = 512;
  g.clearRect(0, 0, w, h);
  if (st === 'q' || st === 'q2') {
    g.fillStyle = '#FFFDF5'; g.fillRect(0, 0, w, h); g.fillStyle = '#C8423A'; g.fillRect(0, 0, w, 96); g.strokeStyle = '#12131C'; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#FFFDF5'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = "800 54px Figtree, sans-serif"; g.fillText('DRIVING SCHOOL', w / 2, 52);
    drawHand(g, 158, 310, 160, '#F7A600');
    g.fillStyle = '#12131C'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.font = "800 62px Figtree, sans-serif"; g.fillText('HANDS UP IF YOU', 285, 222); g.fillText('DRIVE BETTER', 285, 300);
    g.fillStyle = '#E08A00'; g.font = "900 80px Fraunces, serif"; g.fillText('THAN AVERAGE', 285, 400);
  } else {
    g.fillStyle = '#141A33'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2;
    for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(40, k * h / 5); g.lineTo(w - 40, k * h / 5); g.stroke(); }
    const mn = Math.min(...CHART.flat()), mx = Math.max(...CHART.flat()), Y = v => h - 60 - (v - mn) / (mx - mn) * (h - 140);
    CHART.forEach(([a, b], k) => { const x = 70 + k * (w - 140) / (CHART.length - 1), up = b >= a; g.strokeStyle = g.fillStyle = up ? '#2FD27F' : '#FF5A4E'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, Y(Math.max(a, b)) - 14); g.lineTo(x, Y(Math.min(a, b)) + 14); g.stroke(); g.fillRect(x - 11, Y(Math.max(a, b)), 22, Math.max(6, Math.abs(Y(a) - Y(b)))); });
    g.fillStyle = 'rgba(255,255,255,.7)'; g.font = "700 30px Inter, sans-serif"; g.textAlign = 'left'; g.fillText('PRICE', 44, 52);
  }
  BOARD.tx.needsUpdate = true;
}

// ───────────────────────── the learners: twelve who raise a hand, one who does not, you; the instructor on the stage
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70, 0x2F6FB8, 0x9BCB3C];
const GREY = new THREE.MeshLambertMaterial({ color: 0x8C919C });
// [x, z, raise delay after beat 2, drops at "only half"?]
const SPOTS = [[1.0, 1.0, 0.10, 1], [1.1, 4.2, 0.30, 0], [0.2, 5.6, 0.52, 1], [2.9, 1.0, 0.05, 0], [3.6, 4.6, 0.22, 1], [2.4, 5.7, 0.62, 0], [4.4, 2.0, 0.16, 0], [4.6, 3.6, 0.40, 1], [5.0, 5.4, 0.28, 0], [0.8, 2.3, 0.46, 1], [-0.9, 4.4, 0.70, 0], [5.8, 1.0, 0.36, 1]];
function figure(o, sleeve, skin) {
  const g = new THREE.Group(), body = person(o), arm = hand(sleeve, skin); arm.position.set(0, 1.1, 0.3); arm.rotation.x = Math.PI; arm.scale.set(1.45, 1.2, 1.45); g.add(body, arm); scene.add(g); return { g, body, arm, bodyMat: body.material, armMat: arm.material };
}
const PEOPLE = SPOTS.map(([x, z, d, drop], i) => { const rr = rng(60 + i), top = TOPS[i % TOPS.length], sk = SKIN[(i * 2 + 1) % SKIN.length];
  const f = figure({ robe: top, skin: sk, short: HAIR[i % HAIR.length], s: 0.95 + rr() * 0.1 }, top, sk); f.g.position.set(x, 0, z); return Object.assign(f, { x, z, d, drop, ph: rr() * 6.28 }); });
const DOWN = (() => { const f = figure({ robe: 0x5E6B7A, skin: SKIN[1], short: 0x1C1C22 }, 0x5E6B7A, SKIN[1]); f.g.position.set(3.0, 0, -2.4); return Object.assign(f, { x: 3.0, z: -2.4, ph: 1.3 }); })();
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const YOU = [-0.4, 2.9];
const you = figure({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }, 0xF7A600, SKIN[3]); you.body.material = YOU_MAT; you.arm.material = YOU_MAT; you.g.position.set(YOU[0], 0, YOU[1]);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false })); youRing.position.set(YOU[0], 0.08, YOU[1]); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 15, 1.3); youLight.position.set(YOU[0] - 0.4, 3.4, YOU[1]); scene.add(youLight);
const handGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(255,200,90,0.95)', 'rgba(255,200,90,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); scene.add(handGlow);
const tapRing = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.17, 24), new THREE.MeshBasicMaterial({ color: 0xFFE9A8, transparent: true, opacity: 0, toneMapped: false, side: THREE.DoubleSide, depthWrite: false })); scene.add(tapRing);
const coach = figure({ robe: 0x23262E, skin: SKIN[2], hat: 0xC8423A, s: 1.02 }, 0x23262E, SKIN[2]); coach.g.position.set(ST[0], 0.56, ST[1]); coach.g.rotation.y = Math.PI;
{ const b = new GB(); b.box(0.06, 0.5, 0.36, 0x8A6A3A, 0, 0, 0); b.box(0.07, 0.42, 0.3, 0xFBF6E8, -0.01, 0, 0); const clip = b.mesh(); clip.position.set(0.32, 1.05, 0.22); clip.rotation.z = -0.3; coach.g.add(clip); }
// the yard's two halves light up when the line becomes "the middle"
const halfM = s => new THREE.MeshBasicMaterial({ color: s > 0 ? 0xF7A600 : 0x6A8FD8, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
const topHalf = new THREE.Mesh(new THREE.PlaneGeometry(LINE_X1 - LINE_X0, 8.4).rotateX(-Math.PI / 2), halfM(1)); topHalf.position.set((LINE_X0 + LINE_X1) / 2, 0.06, 4.2); scene.add(topHalf);
const botHalf = new THREE.Mesh(new THREE.PlaneGeometry(LINE_X1 - LINE_X0, 8.4).rotateX(-Math.PI / 2), halfM(-1)); botHalf.position.set((LINE_X0 + LINE_X1) / 2, 0.06, -4.2); scene.add(botHalf);
const midGlow = new THREE.Mesh(new THREE.PlaneGeometry(LINE_X1 - LINE_X0, 0.34).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xFFD25A, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); midGlow.position.set((LINE_X0 + LINE_X1) / 2, 0.075, 0); scene.add(midGlow);

// who has a hand up, and how high (0 = down, 1 = up): the story of the hands
const DROPPERS = PEOPLE.filter(p => p.drop);
function handUp(p, t) {
  if (p === you) {
    let u = eo(seg(t, T.raise + 0.05, T.raise + 0.45));
    return u;
  }
  if (p === DOWN) return 0;
  if (p === coach) return eo(seg(t, -1, 0)) * (1 - seg(t, T.avg1 + 0.2, T.avg1 + 0.6));
  let u = eo(seg(t, T.beat2 + p.d * 0.55, T.beat2 + p.d * 0.55 + 0.28));
  if (p.drop) u *= 1 - eo(seg(t, T.half5 + 0.05 + DROPPERS.indexOf(p) * 0.07, T.half5 + 0.35 + DROPPERS.indexOf(p) * 0.07)) * (1 - eo(seg(t, T.b12 + 0.1 + p.d * 0.4, T.b12 + 0.4 + p.d * 0.4)));
  return u;
}
const greyed = (p, t) => p.drop && t >= T.half5 + 0.15 + DROPPERS.indexOf(p) * 0.07 && t < T.b12 + 0.2 + p.d * 0.4;
const clicking = t => win(t, T.trade7 - 0.35, T.rehook - 0.1, 0.15, 0.2);     // the raised hands click trades
function poseArm(p, t, i) {
  let u = handUp(p, t), th = lerp(Math.PI, 0.16, u);
  if (p === you) {
    th -= 0.1 * win(t, T.same, T.trade + 0.2, 0.12, 0.25) * Math.sin(Math.max(0, t - T.same) * 14);                       // the same hand, waved
    th += 0.3 * clicking(t) * Math.max(0, Math.sin((t - T.trade7) * 15));                                                // clicking
    th -= 0.1 * win(t, T.good, T.arent, 0.2, 0.2);                                                                         // proud
  } else if (p !== coach && p !== DOWN) th += 0.38 * clicking(t) * u * Math.max(0, Math.sin((t - T.trade7) * 13 + i * 1.7));
  p.arm.rotation.x = th;
}
const BEAT = 60 / 100;

// ───────────────────────── camera path (spherical keys around a target; `dn` = how many degrees under the middle of the frame the target sits)
const CAM = [
  { t: 0, tg: [4.6, 2.5, 3.2], d: 22.5, az: -95, el: 10, dn: 1.5 },                                       // frame 0: the yard, the learners from behind, the instructor, the board
  { t: T.beat2, tg: [4.6, 2.5, 3.2], d: 20.8, az: -94, el: 10, dn: 1.5, mv: 1 },
  { t: T.avg1 + 0.1, tg: [4.6, 2.6, 3.2], d: 19.2, az: -92, el: 10, dn: 1.5, mv: 1 },                     // nearly every hand is up
  { t: T.hand2 + 0.2, tg: [BX, 4.4, BZ], d: 17.4, az: -91.0, el: -9.4, dn: 0, mv: 1 },                 // the turn: low, right behind you, your raised hand against the board
  { t: T.trade + 0.5, tg: [BX, 4.4, BZ], d: 17.0, az: -90.9, el: -9.6, dn: 0 },
  { t: T.b4 + 0.55, tg: [2.6, 0.4, 0.9], d: 37, az: -90, el: 50, dn: -3.6, mv: 1 },                         // here's why: up over the yard, the middle line splits it
  { t: T.half4 + 0.2, tg: [2.6, 0.4, 0.9], d: 35.5, az: -90, el: 52, dn: -3.6 },
  { t: T.be + 0.1, tg: [2.6, 0.4, 0.9], d: 34.8, az: -90, el: 53, dn: -3.6 },
  { t: T.near + 0.1, tg: [YOU[0], 2.2, YOU[1]], d: 11.5, az: -116, el: 15, dn: 0.4, mv: 1 },                     // we forget our own near-misses: close on you
  { t: T.know + 0.1, tg: [YOU[0] + 0.1, 2.1, YOU[1]], d: 11, az: -113, el: 15, dn: 0.4 },
  { t: T.know + 0.75, tg: [2.8, 1.8, 3.2], d: 19, az: -100, el: 17, dn: 1.0, mv: 1 },                       // ... and know little about the others
  { t: T.drivers + 0.1, tg: [2.8, 1.8, 3.2], d: 18.2, az: -99, el: 17, dn: 1.0 },
  { t: T.trading7 + 0.6, tg: [BX, 4.4, BZ], d: 17.4, az: -91.0, el: -9.4, dn: 0, mv: 1 },             // in trading: low behind you again, your hand clicking against the chart
  { t: T.more + 0.4, tg: [BX, 4.4, BZ], d: 16.9, az: -90.9, el: -9.6, dn: 0 },
  { t: T.good + 0.25, tg: [YOU[0], 2.0, YOU[1]], d: 7.5, az: -125, el: 16, dn: -1, mv: 3 },              // rehook: close on you, ticks and a medal
  { t: T.proof + 0.3, tg: [YOU[0], 2.05, YOU[1]], d: 7.0, az: -127, el: 16, dn: -1 },
  { t: T.households + 0.6, tg: [4.0, 1.6, 2.6], d: 33, az: -74, el: 24, dn: 1.5, mv: 1 },                   // the households: the yard behind the board
  { t: T.b11 + 1.4, tg: [4.4, 1.6, 2.9], d: 30, az: -80, el: 20, dn: 1.5, mv: 1 },
  { t: T.laugh + 0.35, tg: [6.0, 2.7, 3.3], d: 21, az: -93, el: 11, dn: 1.3, mv: 3 },                       // back in the yard: every hand up again
  { t: T.room12, tg: [5.6, 2.6, 3.2], d: 18, az: -95, el: 10, dn: 1.3, mv: 1 },
  { t: T.yours + 0.5, tg: [YOU[0] + 1.6, 2.5, YOU[1]], d: 10.8, az: -102, el: 9, dn: 1.0, mv: 1 },                      // yours is one of them
  { t: T.b13 + 0.7, tg: [5.0, 2.4, 3.2], d: 22, az: -88, el: 19, dn: 2.6, mv: 1 },                          // the last line: up over the yard at sunset
  { t: DUR + 0.4, tg: [5.0, 2.4, 3.2], d: 25, az: -84, el: 23, dn: 2.6 },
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

// ───────────────────────── overlay (captions, labels, boards, the last card)
const houseSvg = '<svg viewBox="0 0 20 20" width="30" height="30"><path d="M2 10 L10 3 L18 10 L16 10 L16 18 L4 18 L4 10 Z"/></svg>';
document.head.insertAdjacentHTML('beforeend', `<style>
.bub{font:800 30px/1 'Figtree',sans-serif;color:#12131C;background:#FFFDF5;padding:14px 20px 13px;border-radius:22px;box-shadow:0 8px 22px rgba(5,7,20,.4);}
.bub:after{content:'';position:absolute;left:50%;bottom:-14px;margin-left:-10px;border:10px solid transparent;border-top:12px solid #FFFDF5;border-bottom:0;}
.bub.th{display:flex;align-items:center;gap:14px;padding:12px 22px 12px 14px;}
.bub.th:after{display:none;}
.bub.th svg{display:block;}
.stamp{font:900 60px/1 'Fraunces',serif;letter-spacing:.02em;color:#FF5A4E;border:6px solid #FF5A4E;border-radius:18px;padding:12px 26px 10px;background:rgba(8,10,26,.55);text-transform:uppercase;}
.stamp.am{color:#FFC84A;border-color:#FFC84A;}
.tag.gr{color:#06261A;background:#3BE08E;border-color:#3BE08E;}
.tag.q{font:900 40px/1 'Fraunces',serif;letter-spacing:0;padding:8px 18px 6px;color:#12131C;background:#FFFDF5;border-color:#FFFDF5;}
.gtag{font:800 26px/1 'Inter',sans-serif;letter-spacing:.22em;text-transform:uppercase;padding:12px 18px 11px;border-radius:12px;}
.gtag.t{color:#1C1300;background:#F7A600;}
.gtag.b{color:#fff;background:rgba(40,60,120,.85);}
.dots{width:900px;box-sizing:border-box;padding:24px 0 22px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.dots .t{font:700 22px/1 'Inter',sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#FFD27A;}
.dots .g{display:grid;grid-template-columns:repeat(25,26px);gap:8px;justify-content:center;margin:18px auto 0;}
.dots .g i{display:block;width:26px;height:26px;margin:0;border-radius:50%;background:rgba(255,255,255,.08);border:2.5px solid rgba(255,255,255,.2);box-sizing:border-box;}
.dots .g i.a{background:#F7A600;border-color:#F7A600;}
.dots .g i.r{background:#FF5A4E;border-color:#FF5A4E;}
.dots .g hr{grid-column:1/-1;display:block;width:100%;height:0;border:0;border-top:4px dashed #FFFDF5;margin:2px 0;opacity:0;}
.dots .f{margin-top:16px;font:600 32px/1 'Figtree',sans-serif;color:#fff;}
.dots .f b{font:800 70px/1 'JBM',monospace;letter-spacing:-3px;color:#FFC84A;vertical-align:-12px;margin:0 10px;}
.dots .f2{margin-top:10px;font:700 30px/1 'Figtree',sans-serif;color:#FF8A7E;}
.dots .src{margin-top:12px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);}
.hh{width:920px;box-sizing:border-box;padding:26px 34px 24px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.hh .t{font:700 22px/1 'Inter',sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#FFD27A;}
.hh .gr{margin-top:16px;}
.hh .row{display:flex;align-items:center;justify-content:center;gap:2px;height:36px;}
.hh .row .k{width:170px;text-align:right;padding-right:14px;font:700 18px/1 'Inter',sans-serif;letter-spacing:.06em;text-transform:uppercase;color:rgba(255,255,255,.55);}
.hh .row svg{fill:rgba(255,255,255,.28);}
.hh .row.on svg{fill:#F7A600;}
.hh .row.on .k{color:#FFC84A;}
.hh .row .dn{width:170px;text-align:left;padding-left:10px;font:800 24px/1 'Inter',sans-serif;color:#FF8A7E;opacity:0;}
.hh .bars{margin-top:22px;text-align:left;}
.hh .br{display:flex;align-items:center;height:76px;}
.hh .br .k{width:150px;font:700 26px/1.1 'Figtree',sans-serif;color:#fff;}
.hh .br .bt{position:relative;width:540px;height:46px;}
.hh .br .bt i{position:absolute;left:0;top:0;height:46px;border-radius:10px;}
.hh .br .fl{background:#F7A600;}
.hh .br.mk .fl{background:#9FB6E8;}
.hh .br .gs{background:rgba(247,166,0,.22);border:3px dashed rgba(255,210,122,.8);box-sizing:border-box;}
.hh .br .cs{background:#FF5A4E;}
.hh .br .cl{position:absolute;top:52px;font:700 19px/1 'Inter',sans-serif;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap;}
.hh .br b{margin-left:16px;font:800 46px/1 'JBM',monospace;letter-spacing:-2px;color:#FFC84A;}
.hh .br.mk b{color:#C9D8FF;}
.hh .src{margin-top:24px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);}
</style>`);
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
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const youTag = mk('tag am', 'you'), handsTag = mk('tag', '<b>13</b> of 14 hands up'), downTag = mk('tag grey', 'not me');
const chipA = mk('chip am', 'same hand · when you trade'), chipB = mk('chip', 'same feeling · more trades'), chipC = mk('chip am', 'feels like proof');
const topTag = mk('gtag t', 'top half ▶'), botTag = mk('gtag b', '◀ bottom half'), midTag = mk('tag', 'the middle');
const dotsEl = mk('dots', `<div class="t">drivers asked: am I above the middle?</div><div class="g">${Array.from({ length: 100 }, (_, i) => (i === 50 ? '<hr>' : '') + '<i></i>').join('')}</div><div class="f"><b>93</b>in 100 said yes</div><div class="f2">only 50 fit above the middle</div><div class="src">US students, Svenson 1981 · a 2023 replication: 91%</div>`);
const dotI = [...dotsEl.querySelectorAll('.g i')], dotHr = dotsEl.querySelector('.g hr'), dotF = dotsEl.querySelector('.f'), dotF2 = dotsEl.querySelector('.f2'), dotSrc = dotsEl.querySelector('.src');
const nearSvg = '<svg width="120" height="58" viewBox="0 0 120 58"><rect x="4" y="22" width="44" height="22" rx="7" fill="#3B6FB8"/><rect x="12" y="14" width="24" height="12" rx="4" fill="#3B6FB8"/><g transform="rotate(-18 86 30)"><rect x="62" y="20" width="44" height="22" rx="7" fill="#C8423A"/><rect x="70" y="12" width="24" height="12" rx="4" fill="#C8423A"/></g><text x="52" y="22" font-family="Fraunces" font-weight="900" font-size="30" fill="#E08A00">!</text></svg>';
const thought = mk('bub th', nearSvg + '<span>that near-miss?</span>');
const qTags = [0, 4, 8, 9, 11].map(() => mk('tag q', '?'));
const tradesTag = mk('tag am', 'trades: <b>0</b>'), tradesB = tradesTag.querySelector('b');
const ticks = [0, 1, 2].map(() => mk('tag gr', '✓ win'));
const medal = mk('stamp am', 'above average'), proofTag = mk('tag', 'proof?');
const hhEl = mk('hh', `<div class="t">66,465 US households · 1991–96</div><div class="gr">${['traded least', '', '', '', 'traded most'].map((k, r) => `<div class="row" data-r="${r}"><span class="k">${k}</span>${houseSvg.repeat(16)}<span class="dn">${r === 4 ? '▼ earned less' : ''}</span></div>`).join('')}</div>` +
  `<div class="bars"><div class="br m"><span class="k">traded<br>most</span><div class="bt"><i class="gs"></i><i class="cs"></i><i class="fl"></i><span class="cl"></span></div><b>11.4%</b></div><div class="br mk"><span class="k">the<br>market</span><div class="bt"><i class="fl"></i></div><b>17.9%</b></div></div>` +
  `<div class="src">a year, after trading costs · Barber and Odean 2000</div>`);
const hhRows = [...hhEl.querySelectorAll('.row')], hhDn = hhEl.querySelector('.row .dn:not(:empty)') || hhRows[4].querySelector('.dn'), hhBars = hhEl.querySelector('.bars'), hhSrc = hhEl.querySelector('.src');
const barM = hhEl.querySelector('.br.m'), barK = hhEl.querySelector('.br.mk');
const fM = barM.querySelector('.fl'), gM = barM.querySelector('.gs'), cM = barM.querySelector('.cs'), clM = barM.querySelector('.cl'), vM = barM.querySelector('b'), fK = barK.querySelector('.fl'), vK = barK.querySelector('b');
const BAR = v => v / 17.9 * 500;
const tally = mk('tag', '<b>93</b> in 100 hands up'), yoursTag = mk('tag am', 'yours');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Svenson 1981: 93% of the US students asked put themselves above the median driver (2023 replication: 91%).\nBarber and Odean 2000: 66,465 US households, 1991–96; the fifth that traded most earned 11.4% a year\nafter costs, the market 17.9%. The yard and the people are drawn. An illustration, not advice.';
const setCls = (e, c) => { if (e.className !== c) e.className = c; };
const headOf = (p, dy = 2.45) => proj(p.g.position.x, p.g.position.y + dy, p.g.position.z);
const onScr = q => q[2] && q[0] > 70 && q[0] < 1010 && q[1] > 250 && q[1] < 1650 ? 1 : 0;

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.6 * seg(t, T.maybe, T.maybe + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.9, 0.01, 0.3), 1);
  // you, the hands, the one who did not
  putW(youTag, headOf(you, 2.2), Math.max(win(t, -1, T.beat2 + 0.2, 0.01, 0.2), win(t, T.forget - 0.1, T.near, 0.2, 0.2)), 1);
  putW(handsTag, proj(2.6, 3.6, 3.4), win(t, T.beat2 + 0.55, T.turn, 0.2, 0.25), pop(t, T.beat2 + 0.55), 560, 1480);
  { const q = headOf(DOWN, 2.35); putW(downTag, q, win(t, T.half4 + 0.1, T.b6, 0.2, 0.2) * onScr(q), 0.9, 560, 1480); }
  put(chipA, W / 2, 472, win(t, T.same - 0.05, T.why - 0.05, 0.18, 0.2), pop(t, T.same - 0.05));
  // here's why: the middle line, the two halves, 93 in 100, only half can be
  putW(topTag, proj(6.2, 0.1, 4.6), win(t, T.top, T.b6 - 0.05, 0.2, 0.2), pop(t, T.top), 540, 1000);
  putW(botTag, proj(6.2, 0.1, -3.6), win(t, T.top + 0.2, T.b6 - 0.05, 0.2, 0.2), pop(t, T.top + 0.2), 540, 1000);
  putW(midTag, proj(0.5, 0.1, 0), win(t, T.half4 - 0.1, T.b6 - 0.05, 0.2, 0.2), pop(t, T.half4 - 0.1) * 0.9, 540, 1000);
  { const o = win(t, T.study - 0.05, T.b6 + 0.05, 0.22, 0.25), n = Math.floor(c01((t - T.study) / (T.n93 + 0.45 - T.study)) * 93.001), ov = t >= T.half5;
    dotI.forEach((e, i) => setCls(e, i >= n ? '' : ov && i >= 50 ? (t >= T.half5 + 0.05 + (i - 50) * 0.008 ? 'r' : 'a') : 'a'));
    dotHr.style.opacity = seg(t, T.half4 - 0.05, T.half4 + 0.25).toFixed(2); dotF.style.opacity = seg(t, T.n93 + 0.3, T.n93 + 0.55).toFixed(2); dotF2.style.opacity = seg(t, T.half5, T.half5 + 0.3).toFixed(2); dotSrc.style.opacity = seg(t, T.put, T.put + 0.3).toFixed(2);
    put(dotsEl, W / 2, 1290, o, pop(t, T.study - 0.05)); }
  // we forget our own near-misses, and know little about other drivers
  { const o = win(t, T.forget, T.know - 0.15, 0.2, 0.45), fade = seg(t, T.near + 0.55, T.know - 0.1); putW(thought, headOf(you, 2.5), o, pop(t, T.forget) * (1 - 0.35 * fade), 560, 1400); thought.style.filter = `blur(${(fade * 5).toFixed(1)}px) grayscale(${fade.toFixed(2)})`; }
  qTags.forEach((e, j) => { const p = PEOPLE[[0, 4, 8, 9, 11][j]], t0 = T.know + 0.3 + j * 0.15, q = headOf(p, 2.6); putW(e, q, win(t, t0, T.b7 + 0.05, 0.12, 0.2) * onScr(q), pop(t, t0), 560, 1480); });
  // in trading, that feeling makes you trade more
  put(chipB, W / 2, 472, win(t, T.feeling - 0.05, T.rehook - 0.05, 0.18, 0.2), pop(t, T.feeling - 0.05));
  { const n = Math.round(c01((t - T.trade7 + 0.3) / (T.rehook - 0.15 - T.trade7 + 0.3)) ** 1.4 * 41); tradesB.textContent = n; putW(tradesTag, headOf(you, 2.85), win(t, T.trade7 - 0.3, T.rehook + 0.1, 0.15, 0.2), pop(t, T.trade7 - 0.3), 560, 1480); }
  // rehook: a few good trades feel like proof
  put(chipC, W / 2, 472, win(t, T.rehook, T.b9 - 0.05, 0.18, 0.2), pop(t, T.rehook));
  ticks.forEach((e, j) => { const t0 = T.good + j * 0.26, h = headOf(you, 1.95), p = [h[0] - 200, h[1] - 40 - j * 78, h[2]]; putW(e, p, win(t, t0, T.arent + 0.1, 0.1, 0.2), pop(t, t0), 560, 1480); });
  { const fall = seg(t, T.arent, T.arent + 0.55), p = proj(YOU[0], 1.15, YOU[1]); putW(medal, [p[0], p[1] + fall * fall * 600, p[2]], win(t, T.proof - 0.05, T.arent + 0.45, 0.1, 0.12), pop(t, T.proof - 0.05) * 0.85, 560, 1700); medal.style.rotate = (-6 + fall * 40).toFixed(1) + 'deg'; }
  putW(proofTag, proj(YOU[0], 4.0, YOU[1] + 0.9), win(t, T.proof + 0.25, T.arent, 0.12, 0.15), pop(t, T.proof + 0.25), 560, 1480);
  // the households: the busiest fifth earned the least; the bars; the cost of trading
  { const o = win(t, T.households - 0.1, T.b12 + 0.05, 0.25, 0.3);
    hhRows.forEach((r, i) => { r.style.opacity = (seg(t, T.households + i * 0.1, T.households + 0.25 + i * 0.1) * (1 - 0.55 * seg(t, T.eleven - 0.1, T.eleven + 0.3))).toFixed(2); setCls(r, 'row' + (i === 4 && t >= T.most ? ' on' : '')); });
    hhDn.style.opacity = seg(t, T.least, T.least + 0.2).toFixed(2);
    hhBars.style.opacity = seg(t, T.eleven - 0.15, T.eleven + 0.15).toFixed(2);
    const um = eo(seg(t, T.eleven, T.eleven + 0.7)), uk = eo(seg(t, T.market, T.market + 0.7)), ug = eo(seg(t, T.picks, T.picks + 0.6)), uc = seg(t, T.trading11 - 0.05, T.trading11 + 0.25);
    fM.style.width = (BAR(11.4) * um).toFixed(1) + 'px'; vM.style.opacity = seg(t, T.eleven + 0.3, T.eleven + 0.5).toFixed(2);
    fK.style.width = (BAR(17.9) * uk).toFixed(1) + 'px'; vK.style.opacity = seg(t, T.market + 0.4, T.market + 0.6).toFixed(2); barK.style.opacity = seg(t, T.market - 0.1, T.market + 0.1).toFixed(2);
    gM.style.width = (BAR(11.4) + (BAR(17.9) - BAR(11.4)) * ug).toFixed(1) + 'px'; gM.style.opacity = ug > 0 ? 1 : 0;
    cM.style.left = BAR(11.4).toFixed(1) + 'px'; cM.style.width = ((BAR(17.9) - BAR(11.4)) * uc).toFixed(1) + 'px'; cM.style.opacity = uc > 0 ? 1 : 0;
    clM.innerHTML = t >= T.trading11 - 0.05 ? '<span style="color:#FF8A7E">▲ the cost of trading so often</span>' : t >= T.picks ? '<span style="color:#FFD27A">▲ before costs: about as good as the rest</span>' : '';
    clM.style.left = (t >= T.trading11 - 0.05 ? BAR(11.4) - 40 : 10).toFixed(0) + 'px'; clM.style.opacity = Math.max(seg(t, T.picks + 0.2, T.picks + 0.45), 0).toFixed(2);
    hhSrc.style.opacity = seg(t, T.eleven + 0.4, T.eleven + 0.7).toFixed(2);
    put(hhEl, W / 2, 1010, o, pop(t, T.households - 0.1)); }
  // back in the yard: 93 hands; yours is one of them
  putW(tally, proj(2.6, 3.9, 3.4), win(t, T.n93b - 0.05, T.trading12, 0.15, 0.25), pop(t, T.n93b - 0.05), 560, 1480);
  { const h = handPos(you); putW(yoursTag, proj(h.x, h.y + 0.7, h.z), win(t, T.yours - 0.05, T.b13 + 0.2, 0.12, 0.25), pop(t, T.yours - 0.05), 560, 1480); }
  // the last card
  if (lcard) { lL2.style.opacity = seg(t, T.every, T.every + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 960, seg(t, T.maybe, T.maybe + 0.3), pop(t, T.maybe)); }
}
const _hp = new THREE.Vector3();
function handPos(p) { p.g.updateMatrixWorld(); return p.arm.localToWorld(_hp.set(0, 0.8, 0)).clone(); }

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  // the board: the question, the flip to a chart at the turn, the question again (with the tally) for the ending
  const flip = (a) => Math.abs(Math.cos(Math.PI * seg(t, a, a + 0.4)));
  let st = 'q', fs = 1;
  if (t >= T.trade - 0.2 && t < T.b12 + 0.2) { st = t < T.trade ? 'q' : 'chart'; fs = t < T.trade + 0.2 ? flip(T.trade - 0.2) : 1; }
  if (t >= T.b12 + 0.2) { st = t < T.b12 + 0.4 ? 'chart' : 'q'; fs = flip(T.b12 + 0.2); }
  drawBoard(st); boardFace.scale.x = Math.max(0.02, fs);
  // the learners: a small sway; hands by the story; the ones who dropped turn grey until the ending
  [...PEOPLE, DOWN].forEach((p, i) => {
    p.g.rotation.set(0, Math.sin(t * 0.8 + p.ph) * 0.12, Math.sin(t * 1.1 + p.ph) * 0.03);
    p.g.position.y = Math.abs(Math.sin(t * 2.0 + p.ph)) * 0.02;
    const gr = greyed(p, t); p.body.material = gr ? GREY : p.bodyMat; p.arm.material = gr ? GREY : p.armMat;
    poseArm(p, t, i);
  });
  you.g.rotation.set(0, -0.1 + 0.05 * Math.sin(t * 1.7), 0); poseArm(you, t, 99);
  coach.g.rotation.set(0, Math.PI + 0.25 * Math.sin(t * 0.7), 0); poseArm(coach, t, 98);
  youRing.scale.setScalar(1.25 + 0.08 * Math.sin(t * 5));
  YOU_MAT.emissiveIntensity = 0.12 + 0.5 * night + 0.5 * win(t, T.yours - 0.05, T.b13 + 0.3, 0.15, 0.4); youLight.intensity = 26 * night;
  // the yard's halves and the middle line
  const halves = win(t, T.top - 0.1, T.b6 + 0.1, 0.35, 0.4);
  topHalf.material.opacity = 0.32 * halves; botHalf.material.opacity = 0.26 * halves; midGlow.material.opacity = Math.max(0.95 * win(t, T.half4 - 0.25, T.b6 + 0.1, 0.25, 0.4), 0);
  // cars on the road behind
  for (const c of MOVERS) { const L = 90, z = ((((t * c.v + c.off) % L) + L) % L) - L / 2 + 4; c.m.position.set(c.x, 0, z); c.m.rotation.y = c.v > 0 ? -Math.PI / 2 : Math.PI / 2; }
  setCamera(t);
  { const h = handPos(you), g = Math.max(win(t, T.yours - 0.05, T.b13 + 0.3, 0.15, 0.4), 0.7 * win(t, T.same, T.trade + 0.3, 0.15, 0.3)); handGlow.position.copy(h); handGlow.scale.setScalar(2.2 + 0.4 * Math.sin(t * 6)); handGlow.material.opacity = 0.85 * g;
    const c = clicking(t), ph = ((((t - T.trade7) * 15 / (2 * Math.PI)) % 1) + 1) % 1; tapRing.position.copy(h); tapRing.lookAt(camera.position); tapRing.scale.setScalar(1 + ph * 1.2); tapRing.material.opacity = 0 * c * (1 - ph); }   // the clicks are carried by the arm, the counter and the sound (a ring this close to the camera read as a big grey circle)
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
  const boxes = [[ST[0] - 1.3, ST[0] + 1.3, ST[1] - 1.8, ST[1] + 1.8, 0, 2.9, 'stage'], [BX - 0.3, BX + 0.8, BZ - BW / 2 - 0.4, BZ + BW / 2 + 0.4, 0, BY + BH / 2 + 0.4, 'board'], [29.5, 36.5, -7.5, 15.5, 0, 6.2, 'school']];
  for (const [x, z] of PARKED) boxes.push([x - 2.3, x + 2.3, z - 2.3, z + 2.3, 0, 2.4, 'car']);
  for (const [x, z, h] of trees) boxes.push([x - h * 0.35, x + h * 0.35, z - h * 0.35, z + h * 0.35, 0, h * 1.05, 'tree']);
  for (const p of [...PEOPLE, DOWN, you]) boxes.push([p.g.position.x - 0.5, p.g.position.x + 0.5, p.g.position.z - 0.5, p.g.position.z + 0.5, 0, 2.2, 'person']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (c.x > x0 - 0.7 && c.x < x1 + 0.7 && c.z > z0 - 0.7 && c.z < z1 + 0.7 && c.y > y0 - 0.7 && c.y < y1 + 0.7) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
window.setKey = (i, o) => { Object.assign(CAM[i], o); const k = CAM[i]; if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); } };
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', BEAT, hands: PEOPLE.map(p => r3(T.beat2 + p.d * 0.55 + 0.2)), drops: DROPPERS.map((p, j) => r3(T.half5 + 0.15 + j * 0.07)),
  qs: [0, 1, 2, 3, 4].map(j => r3(T.know + 0.3 + j * 0.15)), ticks: [0, 1, 2].map(j => r3(T.good + j * 0.26)), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '700 44px Fraunces', '800 104px Figtree', '800 64px Figtree', '900 82px Fraunces', '800 50px JBM', '700 30px Inter'].map(f => document.fonts.load(f)))).then(() => { boardState = ''; drawBoard('q'); signT.g.clearRect(0, 0, 1024, 192); { const g = signT.g; g.fillStyle = '#C8423A'; g.fillRect(0, 0, 1024, 192); g.strokeStyle = '#FFFDF5'; g.lineWidth = 10; g.strokeRect(14, 14, 996, 164); g.fillStyle = '#FFFDF5'; g.font = "800 104px Figtree, sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DRIVING SCHOOL', 512, 102); signT.tx.needsUpdate = true; } fitHook(); renderAt(0); window.__ready = true; });
