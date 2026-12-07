// Too Small to Count (episode 52, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video, a high street with two branches of the same shop and a little square between them.
// The picture changes meaning, not place: your route across town lifts off the road as a price line; in the square the prices
// of a speaker and a TV rise as stacks of coins (the same five on top of each), then your trade rises as a tower of a thousand
// coins with one red fee coin on top, and the fees come down next to the five you hoped to make.
import * as THREE from 'three';
import { SKIN, rng, GB, person, house, bushTree, lamp, car } from './kit.js';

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
const R = rng(20261252);
const OPEN = Object.assign({ words: 'you', text: 'banner', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
// text: banner → the headline sits at y 205-430 for the whole video; everything else in the top band moves down by SH so nothing sits under it.
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  cross: wt(1, "you'd") + 0.05, town: wt(1, 'town') - 0.08,
  beat2: 1.5,                                                                     // the second event: the route across town draws itself, a $5 coin over you
  five1: wt(1, 'five') - 0.08, speaker: wt(1, 'speaker') - 0.1, not1: wt(1, 'not') - 0.08, tv1: wt(1, 'tv') - 0.08,
  turn: S(2) - 0.05, same: wt(2, 'same') - 0.1, trade: wt(2, 'trade') - 0.1,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, big: wt(4, 'big') - 0.1, fifteen: wt(4, 'fifteen') - 0.1, tiny: wt(4, 'tiny') - 0.1, tv4: wt(4, 'tv') - 0.1,
  b5: S(5) - 0.05, classic: wt(5, 'classic') - 0.1, twice5: wt(5, 'twice') - 0.1, trip: wt(5, 'trip') - 0.1, cheap: wt(5, 'cheap') - 0.1,
  b6: S(6) - 0.05, fee6: wt(6, 'fee') - 0.1, tenth: wt(6, 'tenth') - 0.1, percent: wt(6, 'percent') - 0.1,
  b7: S(7) - 0.05, thou7: wt(7, 'thousand') - 0.1, one7: wt(7, 'one') - 0.1,
  rehook: S(8) - 0.05, thou8: wt(8, 'thousand') - 0.1, small: wt(8, 'small') - 0.1, count: wt(8, 'count') - 0.1,
  b9: S(9) - 0.05, twice9: wt(9, 'twice') - 0.1, make9: wt(9, 'make') - 0.1, five9: wt(9, 'five') - 0.1,
  b10: S(10) - 0.05, two10: wt(10, 'two') - 0.1, five10: wt(10, 'five') - 0.1, fees10: wt(10, 'fees') - 0.1,
  b11: S(11) - 0.05, cross11: wt(11, "you'd") + 0.05, five11: wt(11, 'five', 0) - 0.1, hand: wt(11, 'hand') - 0.1, two11: wt(11, 'two') - 0.1, fees11: wt(11, 'fees') - 0.1,
  b12: S(12) - 0.05, maybe1: wt(12, 'maybe', 0) - 0.1, badly: wt(12, 'badly') - 0.1, maybe2: wt(12, 'maybe', 1) - 0.1, counted: wt(12, 'counted') - 0.1,
  end: E(12),
};
T.use = T.end + 0.3;
T.rise = T.thou7 + 0.05; T.risen = T.rise + 1.7;                                   // the tower of a thousand coins grows from "thousand"
T.fee1 = T.one7 + 0.05; T.fee2 = T.twice9 + 0.05;                                 // the fee coins land on top: in, then out
T.mine = T.five9 - 0.25;                                                          // your five coins: one by one up to "five"
T.fall = T.b10 + 0.05; T.land = T.two10 + 0.1;                                    // the two fee coins come down next to your five
T.pay = T.fees10 + 0.05;                                                          // two of your five go to the fees
T.bought = 17.75;                                                                 // you leave the other branch with the speaker
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 120, 760);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.5, 2600);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 900; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 318, 50, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.5, 0, 0.1, 300, 26, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.6, 0xA98AC0, 0x8A5A44, 1.2, 0.12, 0.5, 292, 10, 0xFFB060, 50),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.7, 0x5A62B0, 0x3A2A40, 1.15, 0.65, 0.85, 296, 36, 0xFFF4D6, 30),
};
// one afternoon in town: bright while you cross it for five dollars, golden while the fees stack up, sunset on the way home, dusk on the last line
const SKY = [[0, 'DAY'], [T.b6, 'DAY'], [T.rehook + 0.5, 'GOLDEN'], [T.b11 + 1.0, 'GOLDEN'], [T.b12 - 0.2, 'SUNSET'], [T.b12 + 1.6, 'DUSK'], [DUR + 1, 'DUSK']];
const sky = {};
function skyAt(t) {
  let i = 0; while (i < SKY.length - 2 && t >= SKY[i + 1][0]) i++;
  const a = PRE[SKY[i][1]], b = PRE[SKY[i + 1][1]], u = sm(SKY[i][0], SKY[i + 1][0], t);
  for (const k in a) sky[k] = Array.isArray(a[k]) ? [lerp(a[k][0], b[k][0], u), lerp(a[k][1], b[k][1], u), lerp(a[k][2], b[k][2], u)] : lerp(a[k], b[k], u);
  return sky;
}
const domeG = new THREE.SphereGeometry(2200, 24, 14); domeG.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(domeG.attributes.position.count * 3), 3));
const dome = new THREE.Mesh(domeG, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false })); dome.renderOrder = -10; scene.add(dome);
function paintSky(s) {
  const p = domeG.attributes.position, c = domeG.attributes.color;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 2200; let r, g, b;
    if (y <= 0) { r = s.hor[0]; g = s.hor[1]; b = s.hor[2]; }
    else if (y < 0.25) { const u = y / 0.25; r = lerp(s.hor[0], s.mid[0], u); g = lerp(s.hor[1], s.mid[1], u); b = lerp(s.hor[2], s.mid[2], u); }
    else { const u = Math.min(1, (y - 0.25) / 0.6); r = lerp(s.mid[0], s.top[0], u); g = lerp(s.mid[1], s.top[1], u); b = lerp(s.mid[2], s.top[2], u); }
    c.setXYZ(i, r, g, b);
  }
  c.needsUpdate = true;
}
const starG = new THREE.BufferGeometry(); { const a = []; for (let i = 0; i < 700; i++) { const u = R(), th = R() * Math.PI * 2, y = 0.04 + 0.96 * u, r = Math.sqrt(1 - y * y); a.push(r * Math.cos(th) * 1900, y * 1900, r * Math.sin(th) * 1900); } starG.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); }
const starM = new THREE.PointsMaterial({ color: 0xffffff, size: 2.6, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false, toneMapped: false });
const stars = new THREE.Points(starG, starM); scene.add(stars);
function radial(inner, outer) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
const GLOWTX = radial('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)');
const orbM = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false, depthWrite: false });
const orb = new THREE.Mesh(new THREE.CircleGeometry(1, 28), orbM); scene.add(orb);
const haloM = new THREE.MeshBasicMaterial({ map: radial('rgba(255,255,255,0.55)', 'rgba(255,255,255,0)'), transparent: true, fog: false, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending });
const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), haloM); scene.add(halo);

// ───────────────────────── the high street along x: road z -4..4, pavements to ±7.2, shop fronts at z ±7.2; the square at x 20..36 on the -z side
const ground = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xCFC3AA })); ground.receiveShadow = true; scene.add(ground);
const world = new GB();
world.box(460, 0.02, 8, 0x5C6068, 40, 0.01, 0);                                                   // the road
for (let x = -190; x < 270; x += 6) world.box(3, 0.03, 0.18, 0xF2EEE2, x, 0.02, 0);                // centre line
for (const s of [-1, 1]) { world.box(460, 0.16, 3.2, 0xDCD3C1, 40, 0.08, s * 5.6); world.box(460, 0.2, 0.2, 0xB8AE98, 40, 0.1, s * 4.05); for (let x = -190; x < 270; x += 1.6) world.box(0.05, 0.17, 3.2, 0xC9C0AB, x, 0.085, s * 5.6); }
world.box(16, 0.06, 16.5, 0xD8CBAE, 28, 0.04, -15.4);                                               // the square's paving
for (let i = 0; i <= 10; i++) world.box(0.06, 0.07, 16.5, 0xC2B497, 20 + i * 1.6, 0.045, -15.4);
for (let k = 0; k <= 10; k++) world.box(16, 0.07, 0.06, 0xC2B497, 28, 0.045, -7.15 - k * 1.65);
// benches round the square
for (const [x, z, r] of [[21.2, -12, 1], [21.2, -19, 1], [34.8, -12, -1], [34.8, -19, -1]]) { world.box(0.6, 0.1, 2.2, 0x8A5A3A, x, 0.5, z); world.box(0.12, 0.6, 2.2, 0x8A5A3A, x - r * 0.3, 0.85, z); for (const dz of [-0.9, 0.9]) world.box(0.5, 0.5, 0.1, 0x4A4E58, x, 0.25, z + dz); }
// the two branches of the same shop: blue, a striped awning, a sign board, a little sale table outside (a speaker; a TV on a stand at the first one)
const SHOP = [0, 46];
for (const x of SHOP) {
  for (let k = 0; k < 8; k++) world.box(1.1, 0.12, 1.5, k % 2 ? 0xF6EFE2 : 0x2F6FB8, x - 3.85 + k * 1.1, 3.0, -6.55, 0.28, 0, 0);   // awning
  world.box(6.2, 1.0, 0.25, 0x1C2A4A, x, 4.2, -7.15); world.box(5.8, 0.7, 0.27, 0xF7F3EA, x, 4.2, -7.13);                         // sign board
  world.box(1.6, 0.08, 0.8, 0xE9E1D0, x - 2.6, 0.8, -6.75); for (const dx of [-0.7, 0.7]) world.box(0.06, 0.8, 0.7, 0x8A8F96, x - 2.6 + dx, 0.4, -6.75);   // table
  world.box(0.42, 0.52, 0.34, 0x22262E, x - 2.6, 1.1, -6.75); world.cyl(0.14, 0.14, 0.03, 12, 0x5A5F6A, x - 2.6, 1.18, -6.57, Math.PI / 2, 0, 0); world.cyl(0.07, 0.07, 0.03, 10, 0x5A5F6A, x - 2.6, 0.95, -6.57, Math.PI / 2, 0, 0);   // the speaker
}
// the TV on its stand outside the first shop
world.box(2.3, 1.36, 0.12, 0x1A1D24, 2.6, 1.9, -6.7); world.box(0.12, 1.2, 0.12, 0x5A5F6A, 2.6, 0.6, -6.75); world.box(1.0, 0.06, 0.6, 0x5A5F6A, 2.6, 0.03, -6.75);
scene.add(world.mesh());
{ const cv = document.createElement('canvas'); cv.width = 256; cv.height = 144; const g = cv.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 144); gr.addColorStop(0, '#3FA7F0'); gr.addColorStop(1, '#BFE6FF'); g.fillStyle = gr; g.fillRect(0, 0, 256, 144);
  g.fillStyle = '#FFE070'; g.beginPath(); g.arc(196, 40, 20, 0, 7); g.fill(); g.fillStyle = '#4FB36A'; g.beginPath(); g.moveTo(0, 110); g.quadraticCurveTo(70, 60, 140, 104); g.quadraticCurveTo(200, 80, 256, 100); g.lineTo(256, 144); g.lineTo(0, 144); g.fill();
  g.fillStyle = '#2F8A4E'; g.beginPath(); g.moveTo(0, 130); g.quadraticCurveTo(110, 96, 256, 128); g.lineTo(256, 144); g.lineTo(0, 144); g.fill();
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(2.12, 1.18), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); m.position.set(2.6, 1.9, -6.635); scene.add(m); }
// buildings: fronts toward the street
const ROW_N = [[-38, 9], [-28.5, 9], [-19, 9], [-9.5, 9], [0, 9, 'A'], [9.5, 9], [17, 6], [38.5, 5], [46, 9, 'B'], [55.5, 9], [65, 9], [74.5, 9], [84, 9], [93.5, 9], [103, 9]];
const ROW_P = [[-38, 9], [-28.5, 9], [-19, 9], [-9.5, 9], [0, 9], [9.5, 9], [19, 9], [28.5, 9], [38, 9], [47.5, 9], [57, 9], [66.5, 9], [76, 9], [85.5, 9], [95, 9], [104.5, 9]];
const COLS = [0xD9B48A, 0xB8644A, 0xA8C0A0, 0xE6D2B0, 0x9FB4C8, 0xC9A87A, 0xE0B8A0, 0xB8C8D8, 0xD8C07A, 0xC88A6A];
{ const rr = rng(5252);
  ROW_N.forEach(([x, w, sp], k) => { const shop = !!sp, m = house(w, shop ? 7.6 : 7 + rr() * 3, 7, { color: shop ? 0x2F6FB8 : COLS[k % COLS.length], roof: [0x4A4E5E, 0x5A3E36, 0x6A3E36][k % 3], front: 1, shop: true, trim: 0xF3E9D6, rand: rng(k * 31 + 9) }); m.position.set(x, 0, -10.7); scene.add(m); });
  ROW_P.forEach(([x, w], k) => { if (x > 16 && x < 40) return; const m = house(w, 7 + rr() * 3, 7, { color: COLS[(k + 4) % COLS.length], roof: [0x5A3E36, 0x4A4E5E, 0x6A3E36][k % 3], front: -1, shop: true, trim: 0xF3E9D6, rand: rng(k * 17 + 3) }); m.position.set(x, 0, 20.5); scene.add(m); });
}
// the square: trees at its back corners, the back of the square closed by a low wall
for (const [x, z, h] of [[21.5, -22, 6.4], [34.5, -22.2, 6.0], [-30, 13.5, 5.6], [-12, 14.0, 5.2], [52, 13.8, 5.6], [70, 13.5, 5.2], [17.5, 27, 7], [38, 28, 7.5]]) { const m = bushTree(h, R); m.position.set(x, 0, z); scene.add(m); }
{ const g = new GB(); g.box(460, 0.05, 9.8, 0x9CC77A, 40, 0.03, 12.1); for (let x = -190; x < 270; x += 9) g.box(0.4, 0.5, 0.4, 0x7AA85A, x, 0.25, 7.6); scene.add(g.mesh()); }
{ const b = new GB(); b.box(16, 1.0, 0.6, 0xC9BCA0, 28, 0.5, -23.6); for (const x of [20.2, 35.8]) b.box(0.6, 1.0, 16.4, 0xC9BCA0, x, 0.5, -15.4); scene.add(b.mesh()); }
// street lamps on the shop side, their arms over the road
const LAMPS = [-21, 19.4, 39.6, 53, 68];
const lampGlow = [];
for (const x of LAMPS) { const m = lamp(6); m.position.set(x, 0, -4.35); m.rotation.y = -Math.PI / 2; scene.add(m);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.3), new THREE.MeshBasicMaterial({ color: 0xFFE9B0, toneMapped: false })); head.position.set(x, 5.72, -4.35 + 1.25); scene.add(head);
  const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWTX, color: 0xFFD27A, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); g.position.set(x, 5.6, -3.1); g.scale.setScalar(4.5); scene.add(g); lampGlow.push(g); }
const lampLight = new THREE.PointLight(0xFFD9A0, 0, 16, 1.2); lampLight.position.set(20.6, 5.2, -3.6); scene.add(lampLight);

// ───────────────────────── people: walkers on both pavements, window shoppers at both branches, a few in the square
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
function folk(rr, o = {}) { const p = { robe: TOPS[Math.floor(rr() * TOPS.length)], skin: SKIN[Math.floor(rr() * SKIN.length)], s: 0.93 + rr() * 0.12 }; if (rr() < 0.45) p.hair = HAIR[Math.floor(rr() * HAIR.length)]; else p.short = HAIR[Math.floor(rr() * HAIR.length)]; const m = person(Object.assign(p, o)); scene.add(m); return m; }
const WALKERS = [];
{ const rr = rng(77);
  // near you on the cover: three ahead of you going your way, two coming toward you, three across the road
  const fixed = [[-1, 9.5, 1.25], [-1, 15.5, 1.15], [-1, 21.0, 1.3], [-1, 13.0, -1.2], [-1, 26.0, -1.3], [1, 4.0, 1.2], [1, 12.5, -1.1], [1, 22.0, 1.35], [-1, -6.0, 1.3]];
  for (let k = 0; k < 30; k++) { const f = fixed[k], side = f ? f[0] : (k % 3 === 0 ? 1 : -1), v = f ? f[2] : (rr() < 0.5 ? 1 : -1) * (1.0 + rr() * 0.5), x0 = f ? f[1] : -40 + rr() * 130;
    const z = side < 0 ? (v > 0 ? -4.75 : -6.45) : (v > 0 ? 6.45 : 4.75);
    let xx = x0; for (let tries = 0; tries < 8; tries++) { let bad = false; for (let tt = 39.5; tt < 48; tt += 0.25) { const xw = xx + v * tt; if (side < 0 && xw > 18 && xw < 30) { bad = true; break; } } if (!bad) break; xx += 17; }
    WALKERS.push({ m: folk(rr), x0: f ? x0 : xx, v, z, ph: rr() * 6.28 }); }
}
const STAND = [];
{ const rr = rng(91);
  for (const [x, z, ry] of [[-3.7, -6.5, Math.PI / 2 + 0.4], [-1.3, -6.6, Math.PI / 2 - 0.3], [43.2, -6.5, Math.PI / 2 + 0.3], [49.5, -6.5, Math.PI / 2 - 0.2],
    [21.9, -13.4, null], [22.0, -18.0, null], [34.2, -15.2, null], [25.0, -21.6, null], [33.6, -20.6, null]]) { const m = folk(rr); m.position.set(x, 0, z); m.rotation.y = ry ?? Math.atan2(-(-14.5 - z), 27.3 - x); STAND.push({ m, x, z, ph: rr() * 6.28 }); }
}
// cars both ways
const CARS = [];
{ // start points chosen so that no car crosses the TV shot, the stack shots, your five or the last shot (checked over the whole video)
  for (const [col, x0, v] of [[0xC8423A, 54, 6.5], [0x2F6FB8, 85, 6.5], [0xF2EEE2, -20, -6.5], [0x4C9A62, 110, -5.5]]) { const m = car(col, { L: 4.1 }); m.rotation.y = v > 0 ? 0 : Math.PI; scene.add(m); CARS.push({ m, x0, v, z: v > 0 ? -2.0 : 2.0 }); }
}
const carX = (c, t) => { const x = c.x0 + c.v * t; return ((x + 70) % 210 + 210) % 210 - 70; };

// ───────────────────────── you: amber, a ring on the paving; you hurry across town for five dollars, come back with the speaker
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const youM = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }); youM.material = YOU_MAT; scene.add(youM);
const youBox = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.4, 0.3), new THREE.MeshLambertMaterial({ color: 0x22262E })); scene.add(youBox);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 14, 1.3); scene.add(youLight);
const PATH = [[-3, -1.0, -5.6], [0, 3.0, -5.6], [T.not1 - 0.1, 8.6, -5.6], [T.turn + 0.25, 8.9, -5.6], [T.b4, 16.6, -5.6], [12.6, 25.0, -5.6], [16.25, 42.8, -5.6], [16.9, 44.2, -6.7], [17.2, 44.2, -7.1], [T.bought, 44.2, -7.1], [18.4, 44.0, -6.5], [19.0, 43.0, -5.6],
  [28.7, 30.6, -5.6], [29.6, 29.9, -7.6], [T.b11 + 0.15, 29.9, -7.6], [T.b11 + 0.9, 29.0, -5.6], [40.4, 24.3, -5.6], [41.3, 23.6, -5.6], [DUR + 2, 23.6, -5.6]];
function youAt(t) { let i = 0; while (i < PATH.length - 2 && t >= PATH[i + 1][0]) i++; const a = PATH[i], b = PATH[i + 1], u = seg(t, a[0], b[0]); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), (b[1] - a[1]) / (b[0] - a[0]), (b[2] - a[2]) / (b[0] - a[0])]; }
const youTg = (dx = 0, dy = 0, dz = 0) => t => { const p = youAt(t); return [p[0] + dx, dy, p[1] + dz]; };

// ───────────────────────── the route across town (dashes on the road), which lifts into a price line at the turn
const RX0 = 3.2, RX1 = 44.5, NR = 56, RZ = -3.35;
const CHY = []; { const rr = rng(808); let v = 0; for (let i = 0; i <= NR; i++) { v += (rr() - 0.47) * 0.9; CHY.push(5.2 + v + 1.6 * Math.sin(i * 0.33)); } }
const routeM = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.06, 0.24), new THREE.MeshBasicMaterial({ color: 0xF7A600, toneMapped: false }), NR); routeM.frustumCulled = false; scene.add(routeM);
const routeGlow = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: GLOWTX, color: 0xFFB020, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55, toneMapped: false }), NR); routeGlow.frustumCulled = false; scene.add(routeGlow);
const RT0 = T.beat2, RT1 = T.beat2 + 0.75;                                       // the route draws itself toward the other branch
const routeP = (i, lift) => [RX0 + (RX1 - RX0) * i / NR, lerp(0.07, CHY[i], lift), lerp(RZ, -1.2, lift)];

// ───────────────────────── coins. Every coin is a dollar: a stack of 15 is the speaker, 125 the TV, 1,000 your trade.
const CR = 0.55, CT = 0.07;                                                        // coin radius and thickness (m): 1,000 coins make a tower 70 m tall
const COIN_G = (() => { const b = new GB(); b.cyl(CR, CR, CT * 0.8, 24, 0xC98A1E, 0, 0, 0); b.cyl(CR * 0.84, CR * 0.84, CT * 0.94, 24, 0xFFD45E, 0, 0, 0); b.cyl(CR * 0.5, CR * 0.5, CT * 0.97, 12, 0xF2B93A, 0, 0, 0); return b.geo(); })();
const goldM = new THREE.MeshLambertMaterial({ vertexColors: true, color: 0xFFFFFF, emissive: 0x6A4000, emissiveIntensity: 0.32 });
const fiveM = new THREE.MeshLambertMaterial({ vertexColors: true, color: 0xFFF0B0, emissive: 0xFFA000, emissiveIntensity: 0.5 });
const feeM = new THREE.MeshLambertMaterial({ vertexColors: true, color: 0xFF7A6A, emissive: 0xD8200F, emissiveIntensity: 0.7 });
const jit = i => [((i * 7) % 5 - 2) * 0.035, ((i * 3) % 4 - 1.5) * 0.03];
function stack(n, x, z, mat = goldM) { const m = new THREE.InstancedMesh(COIN_G, mat, n); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; const m4 = new THREE.Matrix4(); for (let i = 0; i < n; i++) { const [a, b] = jit(i); m.setMatrixAt(i, m4.makeTranslation(x + a, CT * (i + 0.5), z + b)); } scene.add(m); return m; }
// the speaker's price and the TV's price, each with the same five dollars on top (amber)
const SPK = { x: 23.4, z: -11.4, n: 15 }, TVS = { x: 31.2, z: -11.4, n: 125 }, TWR = { x: 27.3, z: -18.2, n: 1000 };
for (const s of [SPK, TVS]) { s.base = stack(s.n - 5, s.x, s.z); s.top = new THREE.InstancedMesh(COIN_G, fiveM, 5); s.top.castShadow = true; s.top.frustumCulled = false; scene.add(s.top);
  s.plinth = new THREE.Mesh(new THREE.CylinderGeometry(CR + 0.35, CR + 0.45, 0.24, 22), new THREE.MeshLambertMaterial({ color: 0xE9E1D0 })); s.plinth.position.set(s.x, 0.12, s.z); s.plinth.receiveShadow = true; scene.add(s.plinth); }
TWR.m = stack(TWR.n, TWR.x, TWR.z);
TWR.plinth = new THREE.Mesh(new THREE.CylinderGeometry(CR + 0.5, CR + 0.6, 0.24, 22), new THREE.MeshLambertMaterial({ color: 0xE9E1D0 })); TWR.plinth.position.set(TWR.x, 0.12, TWR.z); scene.add(TWR.plinth);
const TOPY = CT * TWR.n;                                                         // 70 m
// the two fee coins (red): on top of the tower, then down beside your five
const FEES = [0, 1].map(k => { const m = new THREE.Mesh(COIN_G, feeM); m.castShadow = true; scene.add(m); const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWTX, color: 0xFF5A40, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); scene.add(g); return { m, g }; });
// your five: what you hoped to make (gold, a green glow), beside you in the square
const MINE = { x: 31.3, z: -8.9 };
const mineM = [0, 1, 2, 3, 4].map(k => { const m = new THREE.Mesh(COIN_G, new THREE.MeshLambertMaterial({ vertexColors: true, color: 0xFFFFFF, emissive: 0x2A8A3A, emissiveIntensity: 0.45 })); m.castShadow = true; scene.add(m); return m; });
const feeLand = k => [MINE.x + jit(3 + k)[0], CT * (3 + k + 0.5), MINE.z + jit(3 + k)[1]];   // where the fee coins come down: they become the top two of your five
// the $5 coin over you at the second beat
const bigCoin = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d');
  g.fillStyle = '#B87A10'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.fillStyle = '#F7B500'; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.fill(); g.strokeStyle = '#FFD86A'; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 92, 0, 7); g.stroke();
  g.fillStyle = '#7A4A00'; g.font = '800 104px Figtree, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$5', 128, 136);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, toneMapped: false })); sp.scale.setScalar(1.3); scene.add(sp); sp.userData.cv = cv; sp.userData.tx = tx; return sp; })();

// ───────────────────────── camera path (spherical keys around a target; `dn` = degrees below the middle of the frame where the target sits)
const CAM = [
  { t: 0, tg: [6.0, 1.0, -5.6], d: 15.5, az: -84, el: 21, dn: 2.5 },                                          // frame 0: you outside the first shop, the high street ahead
  { t: 1.35, tg: [6.6, 1.0, -5.6], d: 14.5, az: -84, el: 20.5, dn: 2.5, mv: 1 },                              // pushing in
  { t: T.five1 + 0.15, tg: youTg(2.5, 1.4, 0.4), d: 15, az: -80, el: 15, dn: 4, mv: 3 },                  // "five dollars": the coin over you, the route ahead across town
  { t: T.not1 - 0.05, tg: youTg(2.5, 1.4, 0.4), d: 14.5, az: -81, el: 15, dn: 4 },
  { t: T.not1 + 0.32, tg: [5.2, 1.6, -6.3], d: 22, az: 8, el: 10, dn: 2, mv: 3 },                        // "not a TV": the TV outside the first shop, you looking back at it
  { t: T.turn - 0.05, tg: [5.4, 1.6, -6.3], d: 21, az: 6, el: 10, dn: 2 },
  { t: T.turn + 0.22, tg: [10, 3, -5], d: 18, az: -20, el: 30, dn: 3, mv: 3 },
  { t: T.same + 0.25, tg: [24, 4.5, -3], d: 40, az: -62, el: 24, dn: 3, mv: 3 },                          // the turn: your route lifts off the road as a price line
  { t: T.trade + 0.2, tg: [25, 4.6, -3], d: 38, az: -60, el: 24, dn: 3 },
  { t: T.why + 0.4, tg: [27, 0, -12], d: 36, az: -30, el: 58, dn: 3, mv: 3 },                             // "here's why": high over the square
  { t: T.b4 + 0.3, tg: [SPK.x + 0.3, 0.8, SPK.z + 0.4], d: 8.0, az: -8, el: 16, dn: 4, mv: 3 },          // the speaker's fifteen coins, five on top
  { t: T.fifteen + 0.3, tg: [SPK.x + 0.5, 0.8, SPK.z + 0.4], d: 7.6, az: -13, el: 16, dn: 4 },
  { t: T.tiny + 0.25, tg: [TVS.x - 0.5, 5.2, TVS.z], d: 25, az: -16, el: 9, dn: 1.5, mv: 1 },              // "tiny": the TV's 125, the same five on top
  { t: T.b5 - 0.1, tg: [TVS.x - 0.5, 5.4, TVS.z], d: 24, az: -20, el: 9, dn: 1.5 },
  { t: T.b5 + 0.6, tg: [36, 0, -5.5], d: 50, az: -50, el: 40, dn: 1, mv: 1 },                             // the study: you hurry across town under the board
  { t: T.cheap + 0.3, tg: [40, 0, -6], d: 44, az: -46, el: 38, dn: 1 },
  { t: T.b6 + 0.5, tg: [TWR.x, 1.6, TWR.z], d: 22, az: -6, el: 10, dn: 3, mv: 1 },                           // back to the square: the fee
  { t: T.rise, tg: [TWR.x, 2.6, TWR.z], d: 21, az: -10, el: 10, dn: 3 },
  { t: T.risen + 0.1, tg: [TWR.x, 34, TWR.z], d: 150, az: -32, el: 6, dn: 0, mv: 1 },                       // the trade: a tower of a thousand coins
  { t: T.fee1 - 0.15, tg: [TWR.x, 35, TWR.z], d: 146, az: -33, el: 6, dn: 0 },
  { t: T.fee1 + 0.25, tg: [TWR.x, TOPY - 0.5, TWR.z], d: 12, az: -36, el: 13, dn: 1.5, mv: 3 },           // "one dollar": the fee coin on top, close
  { t: T.rehook + 0.1, tg: [TWR.x, TOPY - 0.5, TWR.z], d: 11.5, az: -38, el: 13, dn: 1.5 },
  { t: T.rehook + 1.5, tg: [TWR.x, 34, TWR.z], d: 175, az: -40, el: 5, dn: 0, mv: 1 },                      // rehook: next to a thousand, a speck
  { t: T.b9 - 0.1, tg: [TWR.x, 34, TWR.z], d: 168, az: -42, el: 5, dn: 0 },
  { t: T.twice9 + 0.2, tg: [TWR.x, TOPY - 0.3, TWR.z], d: 11, az: -44, el: 14, dn: 1.5, mv: 3 },           // "twice": in and out
  { t: T.make9 - 0.05, tg: [TWR.x, TOPY - 0.3, TWR.z], d: 10.6, az: -45, el: 14, dn: 1.5 },
  { t: T.five9 + 0.35, tg: [MINE.x - 0.7, 0.6, MINE.z + 0.3], d: 12.5, az: -8, el: 20, dn: 8, mv: 3 },    // "just to make five": you and your five
  { t: T.fees10 + 0.5, tg: [MINE.x - 0.7, 0.6, MINE.z + 0.3], d: 11.5, az: -14, el: 20, dn: 8 },
  { t: T.b11 + 0.7, tg: [24, 0.6, -5.8], d: 40, az: -62, el: 32, dn: 8, mv: 1 },                          // back over the street at sunset: the way you crossed for five
  { t: T.fees11 + 0.4, tg: [23.5, 0.6, -5.8], d: 38, az: -64, el: 31, dn: 8 },
  { t: T.b12 + 0.4, tg: youTg(0, 1.0, 0), d: 24, az: -14, el: 34, dn: 6, mv: 1 },
  { t: T.b12 + 1.1, tg: youTg(0, 1.0, 0), d: 11.5, az: 38, el: 20, dn: 9, mv: 1 },                       // down to you under the lamp at dusk, from the front
  { t: DUR + 0.4, tg: youTg(0, 1.0, 0), d: 10.5, az: 42, el: 19, dn: 9 },
];
if (QP.get('c0')) { const o = JSON.parse(QP.get('c0')); for (let i = 0; i < 3 && i < CAM.length; i++) if (o[i]) Object.assign(CAM[i], o[i]); }      // test hook: override the first keys
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const d = lerp(a.d, b.d, u), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.012 * Math.min(d, 40), Math.sin(t * 1.3 + 1) * 0.008 * Math.min(d, 40)];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 1.2), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, banner, labels)
const css = document.createElement('style');
css.textContent = `.tag s{text-decoration-color:#FF4A3E;text-decoration-thickness:4px}
.tag.red{color:#fff;background:#E0342C;border-color:#E0342C}.tag.red b{color:#fff}
.tag.gr b{color:#06281A}
.chip.am b{color:#1C1300}
.coins{width:900px;box-sizing:border-box;padding:26px 0 24px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5)}
.coins .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#FFD27A}
.coins .t b{font:800 30px/1 'JBM',monospace;letter-spacing:0;color:#fff;margin:0 3px;vertical-align:-2px}
.coins .d{margin-top:18px;line-height:0}
.coins .d i{display:inline-block;width:92px;height:92px;margin:0 9px;border-radius:50%;background:#F2B93A;border:6px solid #FFD36A;box-sizing:border-box;box-shadow:0 0 18px rgba(247,166,0,.45);font:800 36px/80px 'JBM',monospace;font-style:normal;color:#5A3A00;transition:none}
.coins .d i.r{background:#FF4E42;border-color:#FF8A80;color:#fff;box-shadow:0 0 22px rgba(255,78,66,.8)}
.coins .d i.x{opacity:.25}
.coins .f{margin-top:18px;font:700 34px/1.2 'Figtree',sans-serif;color:#fff}.coins .f b{font:800 40px/1 'JBM',monospace;color:#FF8A80;margin:0 4px}
.coins.two .rw + .rw{margin-top:22px}.coins.two .rw span{display:block;font:700 23px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#FFD27A}
.coins.two .d{margin-top:12px}.coins.two .d i{width:70px;height:70px;font-size:28px;line-height:58px;border-width:5px;margin:0 7px}`;
document.head.appendChild(css);
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }      // screen positions are written as if there were no banner
const YMIN = SH ? 700 : 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);   // a label pinned to a point in the world (never under the banner or the captions)
const putWx = (e, p, o, sc = 1, m = 240) => place(e, Math.min(W - m, Math.max(m, p[0])), Math.min(1560, Math.max(YMIN, p[1])), p[2] ? o : 0, sc);   // a wide label: kept m px from the sides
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
const mark = l => l.replace(/\*([^*]+)\*/g, '<em>$1</em>');
banEl = BAN ? mk('ban', (BAN.sub ? `<div class="s">${BAN.sub}</div>` : '') + `<div class="n">${BAN.lines.map(mark).join('\n')}</div>`) : null;
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', 'same thing · when you trade');
const youTag = mk('tag am', 'you');
const signA = mk('tag lg', 'speaker · <b>$15</b>'), signB = mk('tag lg gr', 'over there · <b>$10</b>');
const routeTag = mk('tag lg am', '<b>20</b> min across town →'), saveTag = mk('tag lg am', 'save <b>$5</b>');
const tvTag = mk('tag lg', 'TV · <b>$125</b>'), tvOff = mk('tag', '<b>$5</b> off over there?'), tvNo = mk('tag red', '✕ not worth the trip');
const spkTag = mk('tag lg', 'speaker · <b>$15</b>'), tvsTag = mk('tag lg', 'TV · <b>$125</b>');
const thirdTag = mk('tag lg am', '<b>$5</b> = a third'), tinyTag = mk('tag lg am', '<b>$5</b> = <b>4%</b>');
const study = mk('board bars', '<div class="t">drive 20 minutes to save $5?</div><div class="br"><div class="w">on a <b>$15</b></div><div class="bar"><i></i></div><div class="g">68%</div></div><div class="br"><div class="w">on a <b>$125</b></div><div class="bar"><i></i></div><div class="g">29%</div></div><div class="src">a classic study · the item: a calculator · still found in 17 of 21 countries (2026)</div>');
const stBars = [...study.querySelectorAll('.bar i')], stG = [...study.querySelectorAll('.g')], stSrc = study.querySelector('.src');
const savedTag = mk('tag lg gr', 'saved <b>$5</b> ✓');
const feeChip = mk('chip am', 'say your fee is <b>0.1%</b>');
const tradeTag = mk('tag lg', 'your trade · <b>$0</b>'), tradeCount = tradeTag.querySelector('b'), feeTag = mk('tag lg red', 'fee · <b>$1</b>'), ratioTag = mk('tag lg', '<b>$1</b> next to <b>$1,000</b>');
const rehookChip = mk('chip am', 'it feels too small to count');
const twiceTag = mk('tag lg red', 'in <b>$1</b> · out <b>$1</b>'), mineTag = mk('tag lg gr', 'what you hoped to make · <b>$5</b>');
const coinsEl = mk('coins', '<div class="t">the <b>$5</b> you hoped to make</div><div class="d">' + '<i>$1</i>'.repeat(5) + '</div><div class="f">fees take <b>$2</b> of every <b>$5</b></div>');
const cDots = [...coinsEl.querySelectorAll('.d i')], cF = coinsEl.querySelector('.f');
const hitEl = mk('coins two', '<div class="rw"><span>cross town · to save $5</span><div class="d">' + '<i>$1</i>'.repeat(5) + '</div></div><div class="rw"><span>trade for $5 · fees take</span><div class="d">' + '<i>$1</i>'.repeat(5) + '</div></div>');
const hRows = [...hitEl.querySelectorAll('.d')].map(d => [...d.children]);
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Tversky & Kahneman 1981: 68% would drive 20 min to save $5 on a $15 calculator, 29% on a $125 one.\nFee example (our sums): $1,000 trade, 0.1% in and out, aiming for $5. Not advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.7, 0.01, 0.3), 1);
  const y = youAt(t);
  putW(youTag, proj(y[0], 2.12, y[1]), Math.max(win(t, -1, T.five1 - 0.1, 0.01, 0.15), win(t, T.not1 - 0.15, T.not1 + 0.4, 0.15, 0.2), win(t, T.b5 + 0.7, T.b6 - 0.2, 0.25, 0.2), win(t, T.five9 + 0.2, T.b10 + 0.1, 0.25, 0.15), win(t, T.b11 + 0.9, T.b12 - 0.1, 0.25, 0.2), win(t, T.b12 + 1.1, DUR + 1, 0.3, 0.3)), 1);
  // the hook: the speaker here, the same speaker for $10 across town, the route, five dollars; then the TV
  putW(signA, proj(SHOP[0] - 2.6, 2.3, -6.7), win(t, -1, T.not1 - 0.1, 0.01, 0.2), 1);
  putWx(signB, proj(SHOP[1] - 2.6, 2.3, -6.7), Math.max(win(t, -1, T.turn - 0.1, 0.01, 0.25), win(t, T.b5 + 0.6, T.cheap - 0.1, 0.25, 0.2)), t < 1 ? 1 : pop(t, T.b5 + 0.6));
  putWx(routeTag, proj(lerp(RX0, RX1, 0.62), 0.3, RZ), win(t, RT1 - 0.2, T.not1 - 0.05, 0.2, 0.2), pop(t, RT1 - 0.2));
  putW(saveTag, proj(y[0], 3.9, y[1]), win(t, T.five1, T.not1 - 0.1, 0.12, 0.2), pop(t, T.five1));
  putW(tvTag, proj(2.6, 3.0, -6.7), win(t, T.not1 - 0.05, T.turn + 0.2, 0.15, 0.2), pop(t, T.not1 - 0.05));
  putW(tvOff, proj(2.6, 0.95, -6.7), win(t, T.not1 + 0.1, T.turn + 0.2, 0.15, 0.2), pop(t, T.not1 + 0.1));
  putW(tvNo, proj(2.6, -0.1, -6.7), win(t, T.tv1 + 0.15, T.turn + 0.2, 0.12, 0.2), pop(t, T.tv1 + 0.15) * (1 + 0.08 * win(t, T.tv1 + 0.15, T.tv1 + 0.45, 0.06, 0.2)), YMIN, 1500);
  put(chipA, W / 2, 472, win(t, T.same, T.why - 0.1, 0.2, 0.2), pop(t, T.same));                 // the turn, on screen as it is said
  // the same five dollars on two prices
  putW(spkTag, proj(SPK.x, CT * SPK.n + 1.3, SPK.z), win(t, T.b4 + 0.25, T.b5 - 0.1, 0.2, 0.2), pop(t, T.b4 + 0.25));
  putW(thirdTag, proj(SPK.x + 1.6, CT * SPK.n - 0.2, SPK.z + 1.0), win(t, T.big, T.tiny - 0.15, 0.15, 0.2), pop(t, T.big));
  putW(tvsTag, proj(TVS.x, CT * TVS.n + 1.3, TVS.z), win(t, T.tiny - 0.1, T.b5 - 0.1, 0.2, 0.2), pop(t, T.tiny - 0.1));
  putW(tinyTag, proj(TVS.x + 1.9, CT * TVS.n - 0.6, TVS.z + 0.6), win(t, T.tiny + 0.1, T.b5 - 0.1, 0.15, 0.2), pop(t, T.tiny + 0.1));
  // the study
  { const o = win(t, T.classic - 0.15, T.b6 - 0.05, 0.25, 0.25), u = eo(seg(t, T.twice5, T.twice5 + 0.7));
    stBars[0].style.width = (68 * u).toFixed(1) + '%'; stBars[1].style.width = (29 * u).toFixed(1) + '%'; stG.forEach(g => g.style.opacity = seg(t, T.twice5 + 0.4, T.twice5 + 0.7).toFixed(2));
    stSrc.style.opacity = seg(t, T.trip, T.trip + 0.3).toFixed(2); stBars[0].style.boxShadow = t > T.cheap ? '0 0 22px rgba(247,166,0,.9)' : 'none';
    put(study, W / 2, 1010, o, pop(t, T.classic - 0.15)); }
  putW(savedTag, proj(SHOP[1] - 1.0, 3.2, -6.2), win(t, T.cheap + 0.05, T.b6 - 0.1, 0.15, 0.2), pop(t, T.cheap + 0.05), 1300, 1560);
  // the fee: a thousand coins, one dollar on top
  put(feeChip, W / 2, 472, win(t, T.fee6, T.b7 + 0.1, 0.2, 0.2), pop(t, T.fee6));
  setTxt(tradeCount, '$' + nTower(t).toLocaleString('en-US')); putWx(tradeTag, proj(TWR.x + 2.0, Math.min(TOPY * 0.42, CT * nTower(t) + 1.2), TWR.z), win(t, T.fee6 + 0.3, T.fee1 - 0.1, 0.2, 0.15), pop(t, T.fee6 + 0.3));
  putW(feeTag, proj(TWR.x + 1.6, TOPY + 1.6, TWR.z), Math.max(win(t, T.fee1 + 0.1, T.rehook + 0.5, 0.12, 0.2), win(t, T.rehook + 1.3, T.b9 - 0.1, 0.25, 0.2)), pop(t, T.fee1 + 0.1));
  putWx(ratioTag, proj(TWR.x - 6, TOPY * 0.55, TWR.z), win(t, T.thou8 + 0.9, T.b9 - 0.1, 0.25, 0.2), pop(t, T.thou8 + 0.9));
  put(rehookChip, W / 2, 412, win(t, T.small - 0.25, T.b9 - 0.05, 0.18, 0.2), pop(t, T.small - 0.25));
  putW(twiceTag, proj(TWR.x + 1.8, TOPY + 1.8, TWR.z), win(t, T.fee2 + 0.12, T.make9 + 0.15, 0.12, 0.2), pop(t, T.fee2 + 0.12));
  putWx(mineTag, proj(MINE.x, 1.6, MINE.z), win(t, T.five9 + 0.35, T.b10 + 0.15, 0.15, 0.15), pop(t, T.five9 + 0.35));
  // two of every five
  { const o = win(t, T.b10 + 0.2, T.b11 + 0.1, 0.22, 0.22); cDots.forEach((e, i) => setCls(e, i >= 3 && t > T.two10 + 0.05 ? 'r' : ''));
    cF.style.opacity = seg(t, T.five10, T.five10 + 0.3).toFixed(2); put(coinsEl, W / 2, 1010, o, pop(t, T.b10 + 0.2)); }
  // the hit: five on both sides
  { const o = win(t, T.cross11, T.b12 - 0.15, 0.22, 0.25);
    hRows[0].forEach((e, i) => setCls(e, t > T.five11 + i * 0.06 ? '' : 'x')); hRows[1].forEach((e, i) => setCls(e, t < T.hand + i * 0.06 ? 'x' : i >= 3 && t > T.two11 + 0.05 ? 'r' : ''));
    put(hitEl, W / 2, 1000, o, pop(t, T.cross11)); }
  // the last card
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 1000, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _c = new THREE.Color();
function nTower(t) { return Math.round(TWR.n * (0.06 * Math.pow(seg(t, T.fee6 + 0.2, T.rise), 1.3) + 0.94 * eio(seg(t, T.rise, T.risen)))); }
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;

  setCamera(t);
  // people and cars
  for (const w of WALKERS) { const x = w.x0 + w.v * t; w.m.position.set(x, Math.abs(Math.sin(t * 6.5 + w.ph)) * 0.06, w.z); w.m.rotation.y = w.v > 0 ? 0 : Math.PI; w.m.rotation.z = Math.sin(t * 6.5 + w.ph) * 0.04; }
    for (const p of STAND) { p.m.rotation.z = Math.sin(t * 1.7 + p.ph) * 0.03; p.m.rotation.x = 0; }
  for (const c of CARS) { const x = carX(c, t); c.m.position.set(x, 0, c.z); }
  // you
  { const y = youAt(t), sp = Math.hypot(y[2], y[3]), mv = c01(sp / 1.2), inside = win(t, 17.05, T.bought - 0.1, 0.12, 0.12);
    youM.position.set(y[0], Math.abs(Math.sin(t * (sp > 3 ? 11 : 8))) * (sp > 3 ? 0.13 : 0.07) * mv, y[1]);
    const look = t > T.not1 - 0.05 && t < T.turn + 0.15; const face = look ? Math.PI - 0.25 + 0.12 * Math.sin(t * 6) : sp > 0.15 ? Math.atan2(-y[3], y[2]) : (t > T.b12 ? -0.85 : t > 29 ? -0.5 : 0); youM.rotation.y = face; youM.rotation.z = (sp > 3 ? -0.12 : -0.04) * mv;
    youM.scale.setScalar(1 - inside * 0.999); youM.visible = inside < 0.99;
    const has = t > T.bought; youBox.visible = has && inside < 0.5; youBox.position.set(y[0] + Math.cos(face) * 0.42, 0.98 + youM.position.y, y[1] - Math.sin(face) * 0.42); youBox.rotation.y = face;
    youRing.position.set(y[0], 0.2, y[1]); youRing.visible = inside < 0.5; youRing.scale.setScalar(1.25 + 0.08 * Math.sin(t * 5));
    YOU_MAT.emissiveIntensity = 0.12 + 0.5 * night; youLight.position.set(y[0] - 0.6, 3.4, y[1] + 0.8); youLight.intensity = 22 * night; }
  // the $5 coin over you at the second beat
  { const o = win(t, T.five1 - 0.05, T.not1 - 0.1, 0.2, 0.25), y = youAt(t); bigCoin.visible = o > 0.01; if (bigCoin.visible) { bigCoin.position.set(y[0], 2.9 + 0.12 * Math.sin(t * 4), y[1]); bigCoin.scale.set(1.3 * back(o) * Math.abs(Math.cos(t * 2.4)) + 0.08, 1.3 * back(o), 1); } }
  // the route: dashes drawn toward the other branch, then lifted into a price line at the turn, gone after "here's why"
  { const lift = eio(seg(t, T.same - 0.05, T.same + 0.75)), gone = seg(t, T.why + 0.2, T.why + 0.9), back2 = win(t, T.cross11, T.b12 - 0.2, 0.4, 0.4);
    for (let i = 0; i < NR; i++) {
      const shown = (t >= RT0 + (RT1 - RT0) * i / NR && gone < 1) || back2 > 0.01;
      if (!shown) { routeM.setMatrixAt(i, _m4.makeScale(0, 0, 0)); routeGlow.setMatrixAt(i, _m4.makeScale(0, 0, 0)); continue; }
      const L = back2 > 0.01 ? 0 : lift, a = routeP(i, L), b = routeP(i + 1, L), dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), f = lerp(0.5, 1.04, L), k = back2 > 0.01 ? back2 : (1 - gone);
      _p.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]); _e.set(0, 0, Math.atan2(dy, dx)); _q.setFromEuler(_e); _s.set(len * f * k, 1 + 1.5 * L, 1 + 0.6 * L);
      routeM.setMatrixAt(i, _m4.compose(_p, _q, _s));
      _q.copy(camera.quaternion); _s.set(1.4 * k, 1.4 * k, 1); routeGlow.setMatrixAt(i, _m4.compose(_p, _q, _s));
    }
    _s.set(1, 1, 1); routeM.instanceMatrix.needsUpdate = true; routeGlow.instanceMatrix.needsUpdate = true;
    routeM.material.color.set(back2 > 0.01 || lift < 0.5 ? 0xF7A600 : 0x3BE08E); routeGlow.material.color.set(back2 > 0.01 || lift < 0.5 ? 0xFFB020 : 0x3BE08E); }
  // the two price stacks rise out of the square, the same five on top of each
  for (const [st, t0] of [[SPK, T.b4 - 0.05], [TVS, T.b4 + 0.25]]) {
    const u = back(seg(t, t0, t0 + 0.55)), on = t > t0, k = on ? Math.max(0.001, u) : 0.001;
    st.base.visible = st.top.visible = on; st.plinth.visible = t > T.why + 0.1; st.plinth.scale.setScalar(back(seg(t, T.why + 0.1, T.why + 0.4)));
    st.base.scale.set(1, k, 1); st.base.position.set(0, 0, 0);
    for (let i = 0; i < 5; i++) { const [a, b] = jit(st.n - 5 + i); st.top.setMatrixAt(i, _m4.makeTranslation(st.x + a, CT * (st.n - 5 + i + 0.5) * k, st.z + b)); } st.top.instanceMatrix.needsUpdate = true;
    const hot = st === SPK ? win(t, T.big, T.tiny, 0.15, 0.3) : win(t, T.tiny, T.b5, 0.15, 0.3); fiveM.emissiveIntensity = 0.5 + 0.5 * Math.max(win(t, T.big, T.tiny, 0.15, 0.3), win(t, T.tiny, T.b5, 0.15, 0.3)) * (0.75 + 0.25 * Math.sin(t * 9));
  }
  // the tower of a thousand: it grows coin by coin from "thousand"
  { const n = nTower(t); TWR.m.count = Math.max(0, n); TWR.m.visible = n > 0; TWR.plinth.visible = t > T.fee6 - 0.3; TWR.plinth.scale.setScalar(back(seg(t, T.fee6 - 0.3, T.fee6))); }
  // the fee coins: in (lands on "one"), out (lands on "twice"); both come down beside your five on "so", then take two of them on "fees"
  FEES.forEach((f, k) => { const t0 = k ? T.fee2 : T.fee1, top = [TWR.x, TOPY + CT * (k + 0.5), TWR.z];
    if (t < t0 - 0.45) { f.m.visible = false; f.g.material.opacity = 0; return; }
    f.m.visible = true; let p;
    if (t < t0) { const u = seg(t, t0 - 0.45, t0); p = [top[0], top[1] + (1 - u * u) * 7, top[2]]; }
    else if (t < T.fall + k * 0.12) p = top;
    else { const u = seg(t, T.fall + k * 0.12, T.land + k * 0.12), e = u * u, L = feeLand(k); p = [lerp(top[0], L[0], eo(u)), lerp(top[1], L[1], e), lerp(top[2], L[2], eo(u))]; }
    const landed = t >= T.land + k * 0.12; f.m.visible = !landed;
    f.m.position.set(...p); f.m.rotation.set(0, 0, t < T.fall ? 0 : Math.sin(t * 7 + k) * 0.08);
    f.g.position.set(p[0], p[1] + 0.1, p[2]); f.g.scale.setScalar(t < T.fall ? 3 + 0.045 * camera.position.distanceTo(f.m.position) : 3.5); f.g.material.opacity = landed ? 0 : 0.6 + 0.25 * Math.sin(t * 6); });
  // your five: they pop in up to "five"; on "fees" two of them turn red and slide over to the fees
  mineM.forEach((m, k) => { const t0 = T.five9 - 0.05 + k * 0.1, on = t > t0; m.visible = on; if (!on) return;
    let x = MINE.x + jit(k)[0], yy = CT * (k + 0.5), z = MINE.z + jit(k)[1]; const u = back(seg(t, t0, t0 + 0.25)); m.scale.setScalar(Math.max(0.01, u));
    if (k >= 3) { const red = seg(t, T.land + (k - 3) * 0.12, T.land + (k - 3) * 0.12 + 0.1); m.material.color.copy(_c.setHex(0xFFFFFF).lerp(new THREE.Color(0xFF7A6A), red)); m.material.emissive.copy(new THREE.Color(0x2A8A3A).lerp(new THREE.Color(0xE0241A), red));
      const v = seg(t, T.pay + (k - 3) * 0.12, T.pay + 1.1 + (k - 3) * 0.12); x = lerp(x, TWR.x + 0.6, eio(v)); yy = yy + v * v * 9; z = lerp(z, TWR.z + 3, eio(v)); m.scale.setScalar(Math.max(0.01, u * (1 - seg(v, 0.75, 1)))); }
    m.position.set(x, yy, z); });
  // lights at dusk
  lampGlow.forEach(g => { g.material.opacity = 0.1 + 0.7 * night; }); lampLight.intensity = 30 * night;

  dome.position.copy(camera.position); stars.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1800, camera.position.y + sd[1] * 1800, camera.position.z + sd[2] * 1800); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(160, Math.max(20, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 380, camTg.y + sd[1] * 380, camTg.z + sd[2] * 380);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[-45, 110, -14.3, -7.0, 0, 13, 'shops -z'], [-45, 16, 16.8, 24.2, 0, 13.2, 'houses +z'], [40, 110, 16.8, 24.2, 0, 13.2, 'houses +z'], [TWR.x - 1.8, TWR.x + 1.8, TWR.z - 1.8, TWR.z + 1.8, 0, TOPY + 0.6, 'tower'],
    [TVS.x - 1.6, TVS.x + 1.6, TVS.z - 1.6, TVS.z + 1.6, 0, CT * TVS.n + 0.3, 'TV stack'], [SPK.x - 1.6, SPK.x + 1.6, SPK.z - 1.6, SPK.z + 1.6, 0, 1.4, 'speaker stack'], [0.8, 4.4, -7.2, -6.2, 0, 2.7, 'TV stand']];
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) { if (nm === 'shops -z' && c.x > 19.5 && c.x < 36.5) continue; if (c.x > x0 - 0.7 && c.x < x1 + 0.7 && c.z > z0 - 0.7 && c.z < z1 + 0.7 && c.y > y0 - 0.7 && c.y < y1 + 0.7) { hit = nm; break; } }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', route: [r3(RT0), r3(RT1)], stacks: [r3(T.b4 - 0.05), r3(T.b4 + 0.25)], rise: [r3(T.rise), r3(T.risen)], fees: [r3(T.fee1), r3(T.fee2)],
  mine: [0, 1, 2, 3, 4].map(k => r3(T.five9 - 0.05 + k * 0.1 + 0.08)), fall: r3(T.fall), land: r3(T.land), pay: r3(T.pay), cars: CARS.map(c => [c.x0, c.v]), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '800 36px JBM', '800 40px JBM', '700 34px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); { const g = bigCoin.userData.cv.getContext('2d'); g.fillStyle = '#F7B500'; g.beginPath(); g.arc(128, 128, 90, 0, 7); g.fill(); g.fillStyle = '#7A4A00'; g.font = "800 104px Figtree"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$5', 128, 136); bigCoin.userData.tx.needsUpdate = true; } renderAt(0); window.__ready = true; });
