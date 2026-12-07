// The Second Visit (episode 53, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a bistro terrace on a summer evening. Frame 0: the waiter is bringing your plate, five gold stars
// (last time) hang over your table, people at every table, people walking by in the square. Beat 2: the plate lands and two stars drop.
// It changes meaning, not place: at the turn the chalkboard beside your table flips into a trader's months (a tall amber month, then a
// short one, "you join" between them). The reason: four coins over your table (table, food, waiter, mood) come up heads and line up:
// one night in sixteen. The coins fly to the chalkboard's tall month (a lucky month tops the list); the next month looks like a slump;
// the rest of the year rises at the same normal height; the best month is 2.5 times a normal one. Evening turns to night on the terrace.
import * as THREE from 'three';
import { SKIN, rng, GB, person, crowdGeos, TABLE_TOP, TABLE_LEG, TABLE_BASE, PLATE, CUP_SAUCER, CAFE_CHAIR, BIGCOIN, bushTree, lamp } from './kit.js';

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
const R = rng(20261253);
const OPEN = Object.assign({ words: 'you', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                                   // the second event: your plate lands, two of the five stars drop
  second: wt(1, 'second') - 0.05, visit: wt(1, 'visit') - 0.05, amazing: wt(1, 'amazing') - 0.05, restaurant: wt(1, 'restaurant') - 0.05, never1: wt(1, 'never') - 0.05, good: wt(1, 'good') - 0.05,
  turn: S(2) - 0.05, trader2: wt(2, 'trader') - 0.05, copy: wt(2, 'copy') - 0.05, slumps: wt(2, 'slumps') - 0.05, join2: wt(2, 'join') - 0.05,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, perfect: wt(4, 'perfect') - 0.05, luck4: wt(4, 'luck') - 0.05, lining: wt(4, 'lining') - 0.05, table4: wt(4, 'table') - 0.05, food: wt(4, 'food') - 0.05, waiter4: wt(4, 'waiter') - 0.05, mood: wt(4, 'mood') - 0.05,
  b5: S(5) - 0.05, four: wt(5, 'four') - 0.05, heads: wt(5, 'heads') - 0.05, row: wt(5, 'row') - 0.05, one5: wt(5, 'one') - 0.05, night5: wt(5, 'night') - 0.05, sixteen: wt(5, 'sixteen') - 0.05,
  b6: S(6) - 0.05, tops: wt(6, 'tops') - 0.05, list: wt(6, 'list') - 0.05, same6: wt(6, 'same') - 0.05, lucky: wt(6, 'lucky') - 0.05, month6: wt(6, 'month') - 0.05,
  b7: S(7) - 0.05, see: wt(7, 'see') - 0.05, join7: wt(7, 'join') - 0.05,
  rehook: S(8) - 0.05, next8: wt(8, 'next') - 0.05, month8: wt(8, 'month') - 0.05, proof: wt(8, 'proof') - 0.05, lost: wt(8, 'lost') - 0.05,
  b9: S(9) - 0.05, isnt: wt(9, "isn't") - 0.05,
  b10: S(10) - 0.05, six: wt(10, 'six') - 0.05, trades: wt(10, 'trades') - 0.05, ten10: wt(10, 'ten') - 0.05,
  b11: S(11) - 0.05, best11: wt(11, 'best') - 0.05, year: wt(11, 'year') - 0.05, over: wt(11, 'over') - 0.05, double: wt(11, 'double') - 0.05, normal: wt(11, 'normal') - 0.05,
  b12: S(12) - 0.05, back12: wt(12, 'back') - 0.05, night12: wt(12, 'night') - 0.05, joined: wt(12, 'joined') - 0.05, month12: wt(12, 'month') - 0.05,
  b13: S(13) - 0.05, maybe1: wt(13, 'maybe', 0) - 0.05, worse: wt(13, 'worse') - 0.05, maybe2: wt(13, 'maybe', 1) - 0.05, met: wt(13, 'met') - 0.05, best13: wt(13, 'best') - 0.05,
  end: E(13),
};
T.use = T.end + 0.3;
T.plate = T.beat2 + 0.02;                                                                       // the plate leaves the tray
T.flip0 = T.turn + 0.2; T.flip1 = T.trader2 + 0.1;                                              // the chalkboard turns over: the menu becomes a trader's months
T.starsOut = T.why + 0.1;                                                                       // the stars of the hook go
T.fly0 = T.tops - 0.05; T.fly1 = T.lucky + 0.05;                                                // the four coins fly from your table to the tall month
T.year0 = T.isnt + 0.05;                                                                        // the rest of the year rises
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 90, 620);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.2, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.05; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFD08A, 3.3, 0xEAD8B8, 0xC08A55, 1.65, 0, 0.12, 238, 28, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9C5C, 2.7, 0xB898C8, 0x8A5A44, 1.3, 0.1, 0.45, 246, 13, 0xFFB060, 50),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.8, 0x6A72C0, 0x3A2A40, 1.2, 0.6, 0.85, 252, 34, 0xFFF4D6, 30),
  NIGHT: P(0x070B24, 0x141C4B, 0x30326A, 0x262A5E, 0xB4C2FF, 1.9, 0x5567C4, 0x3A3048, 1.4, 1, 1, 250, 42, 0xFFF4D6, 30),
};
// a summer evening: golden light for the dinner and the turn, sunset by the rehook, dusk for the hit, night on the last card
const SKY = [[0, 'GOLDEN'], [T.b10, 'GOLDEN'], [T.b11 + 1.6, 'SUNSET'], [T.b12 + 0.4, 'SUNSET'], [T.b13 - 0.2, 'DUSK'], [T.maybe2, 'DUSK'], [T.end + 1.4, 'NIGHT'], [DUR + 1, 'NIGHT']];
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

// ───────────────────────── the place: a bistro front with an awning, the terrace (slabs, planters, string lights), the square in front, houses behind
const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xCFC2A6 })); ground.receiveShadow = true; scene.add(ground);
const world = new GB();
for (let i = -5; i < 5; i++) for (let k = -5; k < 5; k++) world.box(0.98, 0.02, 0.98, (i + k) & 1 ? 0xEADFCB : 0xDDCFB4, i + 0.5, 0.01, k + 0.5);       // terrace slabs
for (let i = -14; i < 15; i++) for (let k = 5; k < 13; k++) if ((i * 7 + k * 3) % 5 === 0) world.box(0.96, 0.012, 0.96, 0xC6B89A, i + 0.5, 0.006, k + 0.5);   // a few darker stones in the square
const FZ = -5.6;                                                                                  // the bistro front
world.box(20, 5.4, 4.4, 0xF0DDBE, 0, 2.7, FZ - 2.2); world.box(20.2, 0.5, 4.6, 0xB9A486, 0, 0.25, FZ - 2.2);                    // building + base
world.box(20.4, 0.42, 4.8, 0x8E3B32, 0, 5.4, FZ - 2.2);                                                                         // roof band
const UPW = [-8.2, -4.9, 4.4, 7.7];                                                               // upstairs windows (none behind the sign)
for (const x of UPW) world.box(1.4, 1.2, 0.3, 0x9CC7D8, x, 4.2, FZ + 0.02);
world.box(1.2, 2.3, 0.2, 0x5B3A24, 5.2, 1.15, FZ + 0.02); world.box(1.4, 2.5, 0.16, 0xE6D6B8, 5.2, 1.25, FZ - 0.02);             // door
for (const x of [-6.6, -2.4, 1.8]) { world.box(3.0, 1.9, 0.2, 0x3A2E2A, x, 1.75, FZ + 0.02); world.box(3.2, 0.14, 0.3, 0xE6D6B8, x, 0.75, FZ + 0.08); }   // dining-room windows
for (let i = 0; i < 18; i++) { const x = -8.5 + i * 1.0; world.box(1.0, 0.08, 1.7, i % 2 ? 0xF6EFE2 : 0x2E6E5A, x + 0.5, 3.4, FZ + 0.75, 0.42, 0, 0); }   // awning
world.box(18, 0.1, 0.1, 0x8A8F96, 0, 3.05, FZ + 1.55);
for (const sd of [-1, 1]) for (let k = -5; k < 4; k++) {                                          // planters on both sides
  world.box(0.7, 0.55, 0.95, 0x9A6A44, sd * 5.0, 0.275, k + 0.5); world.ball(0.42, 1, [0x4C9A62, 0x3F8F57, 0x5AA868][(k + 5) % 3], sd * 5.0, 0.78, k + 0.5, 1, 0.8, 1.1);
  if ((k + 7) % 3 === 0) world.ball(0.12, 0, [0xE4572E, 0xF2B134, 0xD94F70][(k + 6) % 3], sd * 5.0 + 0.2, 1.08, k + 0.4);
}
for (const sd of [-1, 1]) for (const z of [-3.2, -0.6, 1.9]) world.cyl(0.05, 0.06, 3.5, 6, 0x4A4E58, sd * 5.32, 1.75, z);         // the posts that carry the string lights
// houses behind the bistro and along the far side of the square
const HOUSES = [[-15, -15, 8, 9, 0xC98A5A], [-6, -16, 9, 11, 0xE2C8A0], [4, -15.5, 8, 8.5, 0xB8644A], [13, -15, 9, 10, 0xD9B48A], [22, -14, 7, 8, 0xC97A5A], [-23, -13.5, 7, 7.5, 0xE0B890],
  [-17, -4, 6, 7, 0xD9A878], [17, -5, 6, 7.5, 0xC9946A]];
for (const [x, z, w, h, c] of HOUSES) { world.box(w, h, 6, c, x, h / 2, z); world.box(w + 0.3, 0.3, 6.3, 0xF3E9D6, x, h - 0.15, z); for (let r = 0; r < 2; r++) for (let q = 0; q < 3; q++) world.box(0.9, 1.1, 0.1, 0x9CC7D8, x - w / 3 + q * w / 3, h * 0.45 + r * h * 0.3, z + 3.02); }
scene.add(world.mesh());
const TREES = [[-8.6, 2.6, 5.2], [9.2, 2.2, 5.6], [-12.5, 8.5, 6.0], [13.0, 9.0, 5.4]];
for (const [x, z, h] of TREES) { const m = bushTree(h, R); m.position.set(x, 0, z); scene.add(m); }
const LAMPS = [[-7.2, 6.2], [7.8, 6.0]];
for (const [x, z] of LAMPS) { const m = lamp(5.2); m.position.set(x, 0, z); m.rotation.y = x < 0 ? 0 : Math.PI; scene.add(m); }
// lit glass (dining room and upstairs): warm at dusk
const LIT_M = new THREE.MeshLambertMaterial({ color: 0x3A3430, emissive: 0xFFB45A, emissiveIntensity: 0 });
{ const g = new GB(); for (const x of [-6.6, -2.4, 1.8]) g.box(2.9, 1.8, 0.05, 0xFFFFFF, x, 1.75, FZ + 0.13); for (const x of UPW) g.box(1.3, 1.1, 0.05, 0xFFFFFF, x, 4.2, FZ + 0.18); scene.add(new THREE.Mesh(g.geo(), LIT_M)); }

// signs: BISTRO over the awning, the chalkboard by your table (the menu, then a trader's months: drawn every frame)
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return [cv, tx]; }
const [signCv, signTx] = canvasTex(640, 160);
const signM = new THREE.MeshLambertMaterial({ map: signTx, emissive: 0xFFFFFF, emissiveMap: signTx, emissiveIntensity: 0.0 });
const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.05), signM); sign.position.set(-0.4, 4.42, FZ + 0.06); scene.add(sign);
const BP = [3.6, 0, 3.05], BRY = 0.2, BW = 3.0, BH = 2.1, BY = 2.25;                                 // the chalkboard: position, turn, face size, face centre height
const boardG = new THREE.Group(); boardG.position.set(...BP); boardG.rotation.y = BRY; scene.add(boardG);
{ const fr = new GB(); fr.box(BW + 0.22, BH + 0.22, 0.09, 0x6B4A2E, 0, BY, 0); for (const s of [-1, 1]) fr.box(0.12, BY + BH / 2 + 0.2, 0.12, 0x5B3A24, s * (BW / 2 + 0.05), (BY + BH / 2 + 0.2) / 2, -0.06);
  fr.box(0.1, 1.6, 0.1, 0x5B3A24, 0, 0.8, -0.55, -0.32, 0, 0); const m = fr.mesh(); boardG.add(m); }
const faceG = new THREE.Group(); faceG.position.set(0, BY, 0); boardG.add(faceG);
const [menuCv, menuTx] = canvasTex(1024, 716), [chartCv, chartTx] = canvasTex(1024, 716);
const menuP = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), new THREE.MeshLambertMaterial({ map: menuTx })); menuP.position.z = 0.05; faceG.add(menuP);
const chartM = new THREE.MeshBasicMaterial({ map: chartTx, toneMapped: false });
const chartP = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), chartM); chartP.position.z = -0.05; chartP.rotation.x = Math.PI; faceG.add(chartP);
const boardLight = new THREE.PointLight(0xFFE2B0, 0, 7, 1.4); boardLight.position.set(BP[0] - 0.4, 3.6, BP[2] + 1.6); scene.add(boardLight);
function drawSign() {
  const g = signCv.getContext('2d'); g.clearRect(0, 0, 640, 160); g.fillStyle = '#1F3A30'; g.beginPath(); g.roundRect(4, 4, 632, 152, 30); g.fill(); g.strokeStyle = '#F2D38A'; g.lineWidth = 7; g.stroke();
  g.fillStyle = '#F7E9C8'; g.font = "900 104px Fraunces"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BISTRO', 320, 86); signTx.needsUpdate = true;
  const m = menuCv.getContext('2d'); m.fillStyle = '#24312C'; m.fillRect(0, 0, 1024, 716); m.fillStyle = 'rgba(255,255,255,0.045)'; for (let i = 0; i < 70; i++) m.fillRect((i * 197) % 1024, (i * 131) % 716, 90, 4);
  m.fillStyle = '#F4F0E2'; m.textAlign = 'center'; m.font = "900 104px Fraunces"; m.fillText('Tonight', 512, 140);
  m.font = "700 58px Figtree"; m.textAlign = 'left'; ['soup of the day', 'fresh pasta', 'steak frites', 'lemon tart'].forEach((s, i) => m.fillText(s, 120, 270 + i * 98));
  m.strokeStyle = 'rgba(244,240,226,0.75)'; m.lineWidth = 5; m.setLineDash([5, 14]); for (let i = 0; i < 4; i++) { m.beginPath(); m.moveTo(600, 252 + i * 98); m.lineTo(860, 252 + i * 98); m.stroke(); } m.setLineDash([]);
  m.fillStyle = '#E8B45A'; for (let i = 0; i < 4; i++) { m.beginPath(); m.arc(905, 252 + i * 98, 16, 0, Math.PI * 2); m.fill(); }
  menuTx.needsUpdate = true;
}
const boardFlip = t => Math.PI * eio(seg(t, T.flip0, T.flip1));

// the trader's months (an illustration: one year at 6 wins in 10, 20 trades a month, every trade the same size; units of one trade)
const VALS = [4, 6, 2, 4, 10, 4, 2, 6, 4, 4, 6, 2], BEST = 4, NEXT = 5, NORMAL = 4;
const CW = 1024, CHH = 716, X0 = 92, BSTEP = 74, BWID = 50, Y0 = 636, UNIT = 40;
const barX = i => X0 + i * BSTEP, barTop = (i, v = VALS[i]) => Y0 - v * UNIT;
const barUp = i => i < 5 ? T.trader2 + 0.15 + 0.09 * i : i === 5 ? T.slumps + 0.02 : T.year0 + 0.07 * (i - 6);
const barK = (i, t) => back(seg(t, barUp(i), barUp(i) + 0.38));
function pill(g, x, y, s, bg, fg, font, padX = 16, h = 50) { g.font = font; const w = g.measureText(s).width + padX * 2; g.fillStyle = bg; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, h / 2); g.fill(); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y + 2); return w; }
function dashed(g, x0, x1, y, col, w = 5, d = [16, 12]) { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(d); g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); g.setLineDash([]); }
function drawChart(t) {
  const g = chartCv.getContext('2d');
  g.fillStyle = '#1D2A26'; g.fillRect(0, 0, CW, CHH); g.fillStyle = 'rgba(255,255,255,0.04)'; for (let i = 0; i < 70; i++) g.fillRect((i * 197) % CW, (i * 131) % CHH, 90, 4);
  g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fillStyle = '#F4F0E2'; g.font = "800 60px Figtree"; g.fillText('A trader you copy', 56, 88);
  g.font = "700 30px Inter"; g.fillStyle = 'rgba(244,240,226,0.72)'; g.fillText(t < T.six ? 'month by month · an example' : 'wins 6 trades in 10 · an example', 58, 134);
  g.strokeStyle = 'rgba(244,240,226,0.85)'; g.lineWidth = 5; g.beginPath(); g.moveTo(60, Y0 + 2); g.lineTo(CW - 36, Y0 + 2); g.stroke();
  // the "normal month" line (It isn't.) and the "double" line (over double)
  const nl = seg(t, T.year0 + 0.3, T.year0 + 0.9), dl = seg(t, T.double - 0.05, T.double + 0.45);
  if (nl > 0) { dashed(g, 60, 60 + (CW - 96) * nl, Y0 - NORMAL * UNIT, 'rgba(244,240,226,0.9)'); if (nl > 0.95) { g.font = "800 30px Inter"; g.fillStyle = '#F4F0E2'; g.textAlign = 'right'; g.fillText('normal', CW - 40, Y0 - NORMAL * UNIT - 14); } }
  if (dl > 0) { dashed(g, 60, 60 + (CW - 96) * dl, Y0 - 2 * NORMAL * UNIT, 'rgba(255,200,74,0.95)'); if (dl > 0.95) { g.font = "800 30px Inter"; g.fillStyle = '#FFC84A'; g.textAlign = 'right'; g.fillText('double', CW - 40, Y0 - 2 * NORMAL * UNIT - 14); } }
  // the bars
  const glowBest = Math.max(win(t, T.see, T.join7 + 0.4, 0.15, 0.3), win(t, T.best11, T.year + 0.2, 0.15, 0.3), win(t, T.month12 - 0.1, DUR + 1, 0.2, 0.3));
  for (let i = 0; i < 12; i++) {
    const k = barK(i, t); if (k <= 0.001) continue;
    const x = barX(i), h = VALS[i] * UNIT * k, best = i === BEST, nx = i === NEXT && t > T.next8 - 0.1 && t < T.year0 + 0.2;
    if (best && glowBest > 0) { g.save(); g.shadowColor = 'rgba(255,200,74,0.95)'; g.shadowBlur = 40 * glowBest; g.fillStyle = '#F7A600'; g.fillRect(x, Y0 - h, BWID, h); g.restore(); }
    g.fillStyle = best ? '#F7A600' : nx ? '#FF6B5B' : '#5FC8B8'; g.fillRect(x, Y0 - h, BWID, h);
    g.fillStyle = 'rgba(244,240,226,0.8)'; g.font = "700 28px Inter"; g.textAlign = 'center'; g.fillText('JFMAMJJASOND'[i], x + BWID / 2, Y0 + 40);
  }
  // labels: best month / top of the list, you join, lost it?, x2.5
  const bx = barX(BEST) + BWID / 2, bt = barTop(BEST);
  { const o = seg(t, barUp(BEST) + 0.3, barUp(BEST) + 0.55); if (o > 0) { g.globalAlpha = o;
      const top = t > T.tops && t < T.b9; pill(g, bx - 150, bt + 40, top ? '#1 on the list' : 'best month', top ? '#F7A600' : 'rgba(247,166,0,0.18)', top ? '#1C1300' : '#FFC84A', "800 32px Figtree", 18, 54); g.globalAlpha = 1; } }
  { const o = seg(t, T.join2, T.join2 + 0.25); if (o > 0) { const px = barX(NEXT) - (BSTEP - BWID) / 2, dy = (1 - back(seg(t, T.join2, T.join2 + 0.35))) * -40 + 8 * win(t, T.join7, T.join7 + 0.5, 0.1, 0.2) * Math.sin((t - T.join7) * 18);
      g.globalAlpha = o; g.strokeStyle = '#F7A600'; g.lineWidth = 6; g.setLineDash([12, 10]); g.beginPath(); g.moveTo(px, 398 + dy); g.lineTo(px, Y0); g.stroke(); g.setLineDash([]);
      pill(g, px + 74, 366 + dy, 'you join', '#F7A600', '#1C1300', "800 30px Figtree", 18, 50); g.globalAlpha = 1; } }
  { const o = win(t, T.lost - 0.05, T.year0 + 0.25, 0.15, 0.25); if (o > 0) { g.globalAlpha = o; pill(g, barX(NEXT) + BWID / 2 + 34, barTop(NEXT) - 40, 'lost it?', '#FF6B5B', '#1C1300', "800 30px Figtree", 16, 50); g.globalAlpha = 1; } }
  { const o = seg(t, T.normal - 0.05, T.normal + 0.3); if (o > 0) { g.globalAlpha = o; g.font = "800 44px JBM"; g.fillStyle = '#FFC84A'; g.textAlign = 'left'; g.fillText('×2.5', bx + 40, bt + 30); g.globalAlpha = 1; } }
  chartTx.needsUpdate = true;
}
// a point on the chart (canvas pixels) in the world, a little in front of the board
const _cv = new THREE.Vector3();
function chartWorld(cx, cy, dz = 0.06) { faceG.updateMatrixWorld(true); _cv.set(cx / CW * BW - BW / 2, BH / 2 - cy / CHH * BH, 0); chartP.localToWorld(_cv); const n = new THREE.Vector3(0, 0, 1).applyQuaternion(boardG.quaternion); return [_cv.x + n.x * dz, _cv.y + n.y * dz, _cv.z + n.z * dz]; }

// ───────────────────────── tables, chairs, people
const MAT = new THREE.MeshLambertMaterial({ vertexColors: true });
function mesh(geo, mat = MAT, cast = true) { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; return m; }
function makeTable(x, z, h = 0.75) { const g = new THREE.Group(); g.position.set(x, 0, z); const top = mesh(TABLE_TOP), leg = mesh(TABLE_LEG), base = mesh(TABLE_BASE); top.position.y = h; leg.scale.y = h - 0.05; g.add(top, leg, base); scene.add(g); return g; }
function chair(x, z, ry) { const m = mesh(CAFE_CHAIR); m.position.set(x, 0, z); m.rotation.y = ry; scene.add(m); return m; }
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0x8A5A34, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];   // no amber or orange: only you wear amber
const SEAT_Y = -0.36;                                                                             // a standing figure sunk into the chair reads as seated
const sitters = [];
function sitter(x, z, ry, o = {}) { const p = person(Object.assign({ robe: TOPS[Math.floor(R() * TOPS.length)], skin: SKIN[Math.floor(R() * SKIN.length)], short: HAIR[Math.floor(R() * HAIR.length)], s: 0.95 + R() * 0.08 }, o)); p.position.set(x, SEAT_Y, z); p.rotation.y = ry; scene.add(p); sitters.push({ p, ph: R() * 6.28, ry }); return p; }
const CANDLE_G = (() => { const b = new GB(); b.cyl(0.05, 0.05, 0.14, 8, 0xF6EFE2, 0, 0.07, 0); b.cyl(0.075, 0.075, 0.02, 10, 0xC9A23A, 0, 0.01, 0); return b.geo(); })();
const FLAME_M = new THREE.MeshBasicMaterial({ color: 0xFFC46A, toneMapped: false });
const flames = [];
const TABLES = [
  { id: 'you', x: 0.6, z: 2.4, ppl: [] },
  { id: 'A', x: -1.3, z: 0.6, ppl: [[-0.8, 0, 0], [0.8, 0, Math.PI]] },
  { id: 'B', x: 2.9, z: -0.5, ppl: [[0, 0.8, Math.PI / 2], [0, -0.8, -Math.PI / 2]] },
  { id: 'C', x: -1.6, z: -1.9, ppl: [[0, -0.8, -Math.PI / 2], [0, 0.8, Math.PI / 2]] },
  { id: 'D', x: 1.6, z: -3.1, ppl: [[-0.8, 0, 0], [0.8, 0, Math.PI]] },
  { id: 'E', x: -3.2, z: -3.7, ppl: [[0.8, 0, Math.PI]] },
  { id: 'F', x: -2.7, z: 3.7, ppl: [[-0.8, 0, 0], [0.8, 0, Math.PI]] },
];
for (const tb of TABLES) {
  const g = makeTable(tb.x, tb.z);
  for (const [dx, dz, ry] of tb.ppl) { chair(tb.x + dx * 1.05, tb.z + dz * 1.05, ry); sitter(tb.x + dx, tb.z + dz, ry); }
  if (tb.id !== 'you') { for (const [dx, dz] of tb.ppl) { const m = mesh(PLATE); m.position.set(dx * 0.32, 0.75, dz * 0.32); g.add(m); } const c = mesh(CUP_SAUCER); c.position.set(0.18, 0.75, -0.2); g.add(c); }
  const cd = mesh(CANDLE_G); cd.position.set(-0.12, 0.75, 0.16); g.add(cd); const fl = new THREE.Mesh(new THREE.IcosahedronGeometry(0.035, 0), FLAME_M); fl.position.set(-0.12, 0.92, 0.16); fl.scale.set(1, 1.7, 1); g.add(fl); flames.push([tb.x - 0.12, 0.92, tb.z + 0.16]);
}
// you: at the front table, facing the chalkboard (+x)
const YOU_SEAT = [-0.15, 2.4];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.14 });
chair(YOU_SEAT[0] - 0.05, YOU_SEAT[1], 0);
const youP = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }); youP.material = YOU_MAT; youP.position.set(YOU_SEAT[0], SEAT_Y, YOU_SEAT[1]); scene.add(youP);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.68, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); youRing.position.set(YOU_SEAT[0], 0.03, YOU_SEAT[1]); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 6, 1.3); youLight.position.set(0.2, 2.4, 3.2); scene.add(youLight);
// your plate: on the waiter's tray until beat 2, then on your table (a little steam over it)
const DISH_G = (() => { const b = new GB(); b.cyl(0.22, 0.18, 0.03, 16, 0xFFFFFF, 0, 0.015, 0); b.ball(0.1, 1, 0xC86A3A, -0.03, 0.06, 0.02, 1.2, 0.55, 1); b.ball(0.06, 1, 0x5AA868, 0.08, 0.05, -0.05, 1, 0.6, 1); b.ball(0.05, 0, 0xF2D38A, 0.05, 0.05, 0.08); return b.geo(); })();
const dish = mesh(DISH_G); scene.add(dish);
const glassG = (() => { const b = new GB(); b.cyl(0.045, 0.035, 0.16, 8, 0xD8ECF2, 0, 0.08, 0); return b.geo(); })();
{ const gl = mesh(glassG); gl.position.set(0.9, 0.75, 2.12); scene.add(gl); }

// ───────────────────────── the waiter: brings your plate (frame 0), then goes round the terrace; back at your table on "waiter"
const waiter = person({ robe: 0x23262E, skin: SKIN[1], short: 0x1C1C22, apron: true, shirt: 0xFFFDF5 }); scene.add(waiter);
const tray = (() => { const b = new GB(); b.cyl(0.25, 0.25, 0.025, 14, 0xC9CED6, 0, 0, 0); return mesh(b.geo()); })(); scene.add(tray);
const jug = (() => { const b = new GB(); b.cyl(0.07, 0.09, 0.24, 8, 0xD8ECF2, 0, 0.12, 0); return mesh(b.geo()); })(); scene.add(jug);
const WP = [[-1, -3.6, 1.5], [1.38, 1.5, 1.85], [2.8, 1.5, 1.85], [5.2, 2.2, 0.55], [6.6, 2.2, 0.55], [9.0, 5.0, -4.5], [9.7, 5.0, -4.5], [12.5, 1.55, 1.75], [15.0, 1.55, 1.75],
  [17.6, -0.2, -0.2], [20.6, -0.2, -0.2], [24.5, -0.2, -2.7], [28.0, -0.2, -2.7], [32.0, 2.4, -1.9], [36.0, 4.0, -4.5], [38.0, 4.0, -4.5], [42.5, -1.2, 2.9], [60, -1.2, 2.9]];
const FACE_AT = [[1.38, 2.8, Math.PI], [5.2, 6.6, Math.PI / 2], [12.5, 15.0, Math.PI], [17.6, 20.6, Math.PI * 1.2], [24.5, 28.0, Math.PI * 0.6], [42.5, 60, -0.3]];
function waiterAt(t) {
  let i = 0; while (i < WP.length - 2 && t >= WP[i + 1][0]) i++; const a = WP[i], b = WP[i + 1], u = c01((t - a[0]) / (b[0] - a[0]));
  const moving = Math.hypot(b[1] - a[1], b[2] - a[2]) > 0.05 && u > 0 && u < 1; let ry = Math.atan2(-(b[2] - a[2]), b[1] - a[1]);
  for (const [t0, t1, r] of FACE_AT) if (t >= t0 - 0.2 && t < t1) ry = r;
  const e = eio(u); return { x: lerp(a[1], b[1], e), z: lerp(a[2], b[2], e), ry, moving };
}
const waiterHeld = t => t < T.plate ? 'dish' : (t > WP[6][0] && t < 15.2) ? 'jug' : 'tray';

// ───────────────────────── walkers in the square (instanced bodies, heads, hair)
const CG = crowdGeos();
const WALK = [];
{ const RW = rng(5301); const shirts = [0xC8423A, 0x2F6FB8, 0x4C9A62, 0x7A4FA0, 0x2FA39A, 0xD94F70, 0xFFFDF5, 0x3B4A9A, 0x8A5A34, 0x5E6B7A];
  for (let k = 0; k < 16; k++) { const dir = k % 2 ? -1 : 1; WALK.push({ x0: -18 + RW() * 36 - dir * 8, z: 6.2 + RW() * 2.8, dir, v: 1.05 + RW() * 0.45, c: shirts[Math.floor(RW() * shirts.length)], sk: SKIN[Math.floor(RW() * 5)], hair: HAIR[Math.floor(RW() * 5)], ph: RW() * 6.28, h: 0.94 + RW() * 0.12 }); } }
const walkMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
const wkB = new THREE.InstancedMesh(CG.body, walkMat, WALK.length), wkH = new THREE.InstancedMesh(CG.head, walkMat, WALK.length), wkR = new THREE.InstancedMesh(CG.hair, walkMat, WALK.length);
for (const m of [wkB, wkH, wkR]) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); }
WALK.forEach((p, i) => { wkB.setColorAt(i, new THREE.Color(p.c)); wkH.setColorAt(i, new THREE.Color(p.sk)); wkR.setColorAt(i, new THREE.Color(p.hair)); });
const _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler();
function drawWalkers(t) {
  WALK.forEach((p, i) => {
    let x = p.x0 + p.dir * p.v * t; x = ((x + 30) % 60 + 60) % 60 - 30;                       // they loop far off to the sides (out of shot)
    const y = 0.05 * Math.abs(Math.sin(t * 5.2 + p.ph)), ry = p.dir > 0 ? 0 : Math.PI;
    _q.setFromEuler(_e.set(0, ry, 0.04 * Math.sin(t * 5.2 + p.ph))); _s.set(p.h, p.h, p.h);
    _p.set(x, y, p.z); wkB.setMatrixAt(i, _m4.compose(_p, _q, _s));
    _p.set(x, y + 1.43 * p.h, p.z); wkH.setMatrixAt(i, _m4.compose(_p, _q, _s)); wkR.setMatrixAt(i, _m4.compose(_p, _q, _s));
  });
  wkB.instanceMatrix.needsUpdate = wkH.instanceMatrix.needsUpdate = wkR.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── string lights over the terrace
const BULB_M = new THREE.MeshBasicMaterial({ color: 0xFFF1CF, toneMapped: false });
const BULBS = [];
{ const wire = new GB();
  for (const z of [-3.2, -0.6, 1.9]) { const sag = y => 3.42 - 0.42 * (1 - (y / 5.3) ** 2); let px = -5.3, py = sag(-5.3);
    for (let x = -5.3 + 0.25; x <= 5.31; x += 0.25) { const y = sag(x); const L = Math.hypot(0.25, y - py); wire.box(L, 0.018, 0.018, 0x2A2E36, (x + px) / 2, (y + py) / 2, z, 0, 0, Math.atan2(y - py, 0.25)); px = x; py = y; }
    for (let x = -4.95; x <= 5.0; x += 0.55) BULBS.push([x, sag(x) - 0.09, z]); }
  scene.add(wire.mesh()); }
const bulbMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.055, 0), BULB_M, BULBS.length); bulbMesh.frustumCulled = false;
BULBS.forEach((b, i) => { _p.set(...b); _q.identity(); _s.set(1, 1.2, 1); bulbMesh.setMatrixAt(i, _m4.compose(_p, _q, _s)); }); scene.add(bulbMesh);
const glowTx = radial('rgba(255,214,140,0.95)', 'rgba(255,214,140,0)');
const glowSpr = BULBS.concat(flames).map(([x, y, z], i) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTx, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false })); sp.position.set(x, y, z); sp.scale.setScalar(i < BULBS.length ? 0.55 : 0.4); scene.add(sp); return sp; });

// ───────────────────────── five gold stars over your table (last time); two drop on beat 2; all five come back on "the best night"
const STAR_G = (() => { const sh = new THREE.Shape(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 0.1 : 0.24, a = Math.PI / 2 + k * Math.PI / 5; const x = r * Math.cos(a), y = r * Math.sin(a); if (k) sh.lineTo(x, y); else sh.moveTo(x, y); } sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false }); g.translate(0, 0, -0.025); return g; })();
const STAR_ON = new THREE.MeshLambertMaterial({ color: 0xF7B500, emissive: 0xC88400, emissiveIntensity: 0.65 }), STAR_OFF = new THREE.MeshLambertMaterial({ color: 0x8A8F96, emissive: 0x202020, emissiveIntensity: 0.2 });
const STARS = [...Array(5)].map((_, k) => { const m = new THREE.Mesh(STAR_G, STAR_ON); m.castShadow = true; scene.add(m); return { m, x: 0.62 + (k - 2) * 0.48, y: 2.3, z: 2.4, drop: k >= 3 ? T.beat2 + 0.1 + (k - 3) * 0.16 : null, dx: k === 3 ? 0.35 : 0.75, dz: k === 3 ? 0.55 : 0.2 }; });
function starPose(s, t, k) {   // [x, y, z, scale, spin, fallen]
  const back12 = popIn(t, T.night12 - 0.25, 0.4) * (1 - seg(t, T.maybe1 + 0.2, T.maybe1 + 0.6));
  if (t > T.b12) return [s.x, s.y + 0.05 * Math.sin(t * 2 + k), s.z, back12, 0, false];
  const out = 1 - seg(t, T.starsOut, T.starsOut + 0.4);
  if (s.drop != null && t > s.drop) { const u = t - s.drop, D = 0.55; if (u < D) { const v = u / D; return [s.x + s.dx * v, lerp(s.y, 0.08, v * v), s.z + s.dz * v, out, v * 7, false]; }
    const b = u - D, hop = b < 0.3 ? 0.12 * Math.sin(Math.PI * b / 0.3) : 0; return [s.x + s.dx, 0.08 + hop, s.z + s.dz, out, 7 + Math.min(b, 0.3) * 4, true]; }
  const pul = 1 + 0.12 * win(t, T.never1, T.good + 0.5, 0.1, 0.2) * Math.sin((t - T.never1) * 14);
  return [s.x, s.y + 0.05 * Math.sin(t * 2 + k), s.z, out * pul, 0, false];
}
const DOTS = [0.045, 0.065, 0.085].map(r => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), new THREE.MeshLambertMaterial({ color: 0xFFF6E0, emissive: 0xFFE9B0, emissiveIntensity: 0.35 })); scene.add(m); return m; });
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));             // overlays: scale while they fade in
const popIn = (t, t0, d = 0.32) => t < t0 ? 0 : back(seg(t, t0, t0 + d));                          // things in the world: from nothing, with a little overshoot

// ───────────────────────── four coins: table, food, waiter, mood; they come up heads, line up, then fly to the tall month on the board
const COIN_M = new THREE.MeshLambertMaterial({ color: 0xF7B500, emissive: 0xA86A00, emissiveIntensity: 0.5 });
const COIN_G = BIGCOIN(0.17, 0.05);
const COINS = [0, 1, 2, 3].map(k => { const g = new THREE.Group(), m = new THREE.Mesh(COIN_G, COIN_M); m.castShadow = true; g.add(m); scene.add(g); return { g, m, k }; });
const POPT = () => [T.table4, T.food, T.waiter4, T.mood];
const ROW = k => [0.02 + k * 0.42, 2.5, 2.4];
function coinHome(k, t) { if (k === 0) return [1.02, 1.32, 2.72]; if (k === 1) return [0.72, 1.4, 2.2]; if (k === 2) { const w = waiterAt(t); return [w.x, 2.42, w.z]; } return [YOU_SEAT[0], 2.02, YOU_SEAT[1]]; }
function coinPose(k, t) {   // { p:[x,y,z], s, flip, flat }
  const t0 = POPT()[k], s = popIn(t, t0, 0.35);
  if (t < T.four) return { p: coinHome(k, t), s, flip: 6 * Math.PI * eo(seg(t, t0, t0 + 0.55)), flat: false };
  const lu = eio(seg(t, T.four, T.four + 0.6)), h = coinHome(k, T.four), r = ROW(k);
  const pRow = [lerp(h[0], r[0], lu), lerp(h[1], r[1], lu) + 0.25 * Math.sin(Math.PI * lu), lerp(h[2], r[2], lu)];
  if (t < T.fly0 + 0.08 * k) return { p: pRow, s: 1, flip: 0, flat: false };
  const f0 = T.fly0 + 0.08 * k, f1 = T.fly1 + 0.08 * k, u = seg(t, f0, f1), e = eio(u);
  const top = chartWorld(barX(BEST) + BWID / 2, barTop(BEST) - 2, 0.12), dst = [top[0], top[1] + 0.02 + k * 0.045, top[2]];
  if (u < 1) return { p: [lerp(r[0], dst[0], e), lerp(r[1], dst[1], e) + 1.2 * Math.sin(Math.PI * e), lerp(r[2], dst[2], e)], s: lerp(1, 0.42, e), flip: 5 * Math.PI * e, flat: false };
  return { p: dst, s: 0.42, flip: 0, flat: true, land: t - f1 };
}

// ───────────────────────── camera path (spherical keys around a target; `dn` = degrees the target sits below the middle of the frame)
const BOARDC = [BP[0] - 0.05, BY + 0.05, BP[2]];
const BOARDK = (t, d = 11.5, mv = 1, az = 12, tg = [2.3, 1.95, 2.85], dn = 1.6, el = 10) => ({ t, tg, d, az, el, dn, mv });
const CAM = [
  { t: 0, tg: [0.6, 1.2, 0.2], d: 20.5, az: -4, el: 24, dn: 2.0 },                                   // frame 0: the whole terrace, the waiter bringing your plate, the stars over your table, people in the square
  { t: 1.4, tg: [0.65, 1.3, 1.3], d: 15.5, az: 2, el: 21, dn: 2.4, mv: 1 },                         // beat 2: the plate lands, two stars drop
  { t: T.never1 - 0.1, tg: [0.62, 1.6, 2.4], d: 8.8, az: 14, el: 16, dn: 3.0, mv: 1 },                // "never as good": you and three stars
  { t: T.turn - 0.05, tg: [0.66, 1.62, 2.45], d: 8.3, az: 13, el: 15, dn: 3.0 },
  BOARDK(T.trader2 + 0.4, 11.8, 1),                                                                     // the turn: you and the chalkboard, which turns over into a trader's months
  BOARDK(T.why - 0.1, 11.2, 0),
  { t: T.why + 0.85, tg: [0.66, 1.55, 2.3], d: 8.2, az: -20, el: 15, dn: 2.6, mv: 1 },                 // "here's why": back to your table, from the front left
  { t: T.mood + 0.4, tg: [0.75, 1.65, 2.25], d: 7.4, az: -15, el: 14, dn: 2.6 },
  { t: T.row + 0.2, tg: [0.6, 2.15, 2.4], d: 6.6, az: -6, el: 9, dn: 1.2, mv: 1 },                    // four heads in a row, close
  { t: T.b6 - 0.1, tg: [0.6, 2.05, 2.4], d: 7.4, az: -2, el: 10, dn: 1.2 },
  BOARDK(T.lucky - 0.1, 11.0, 1, 10, [2.2, 1.95, 2.8]),                                                // a trader tops the list: the coins fly to the tall month
  BOARDK(T.b7 + 0.1, 10.6, 0, 10, [2.25, 1.95, 2.8]),
  { t: T.see + 0.3, tg: [BOARDC[0] - 0.32, BY + 0.2, BOARDC[2]], d: 6.9, az: 12, el: 3, dn: 0.4, mv: 1 },   // "when you see them, and when you join": the tall month and the pin
  { t: T.rehook + 0.1, tg: [BOARDC[0] - 0.3, BY + 0.15, BOARDC[2]], d: 6.6, az: 13, el: 3, dn: 0.4 },
  { t: T.proof - 0.1, tg: [BOARDC[0] - 0.3, BY - 0.02, BOARDC[2]], d: 6.1, az: 15, el: 2, dn: 0.2, mv: 3 },  // the rehook: the short month after it, close
  { t: T.isnt - 0.05, tg: [BOARDC[0] - 0.3, BY - 0.02, BOARDC[2]], d: 5.9, az: 15, el: 2, dn: 0.2 },
  BOARDK(T.isnt + 0.9, 11.0, 1, 11, [2.25, 1.95, 2.85]),                                                // "it isn't": the rest of the year, the normal line, you at the table
  BOARDK(T.b11 + 0.2, 10.6, 0, 11, [2.3, 1.95, 2.85]),
  { t: T.double + 0.3, tg: [BOARDC[0] - 0.05, BY + 0.05, BOARDC[2]], d: 9.4, az: 12, el: 3, dn: 0.4, mv: 1 },  // "over double": the tall month against the lines
  { t: T.b12 - 0.05, tg: [BOARDC[0] - 0.05, BY + 0.05, BOARDC[2]], d: 9.1, az: 12, el: 3, dn: 0.4 },
  { t: T.night12 + 0.3, tg: [1.9, 1.75, 2.6], d: 12.6, az: 15, el: 11, dn: 2.2, mv: 1 },             // the hit: the best night over your table, the best month on the board
  { t: T.b13, tg: [1.85, 1.7, 2.55], d: 13.2, az: 17, el: 13, dn: 2.4 },
  { t: T.end + 0.6, tg: [1.0, 1.0, 1.2], d: 17.5, az: 20, el: 30, dn: 4.5, mv: 1 },                  // maybe: up over the terrace at night
  { t: DUR + 0.4, tg: [0.9, 0.9, 1.0], d: 19.5, az: 22, el: 33, dn: 4.8 },
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const ld = lerp(Math.log(a.d), Math.log(b.d), u), d = Math.exp(ld), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.008 * d, Math.sin(t * 1.3 + 1) * 0.005 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 0.35), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, labels, the 16 nights, the six trades in ten, the last card)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
const YMIN = SH ? 700 : 540;
const inF = p => p[2] && p[0] > 40 && p[0] < W - 40 && p[1] > 380 && p[1] < 1600;
function putW(e, p, o, sc = 1, ymin = YMIN, ymax = 1560) {                                          // a label pinned to a point in the world (never under the captions, never off the edge)
  const y = Math.min(ymax, Math.max(ymin, p[1])), hw = (e.offsetWidth || 300) * sc / 2 + 26, xr = W - hw - (y > 1000 ? 110 : 0);
  place(e, Math.min(xr, Math.max(hw, p[0])), y, p[2] ? o : 0, sc); }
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
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
.ngt{width:840px;box-sizing:border-box;padding:24px 30px 24px;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:30px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.ngt .t{font:700 22px/1 'Inter',sans-serif;letter-spacing:.24em;text-transform:uppercase;color:#FFD27A;text-align:center;}
.ngt .r{display:flex;align-items:center;justify-content:space-between;margin-top:20px;}
.ngt .g{display:grid;grid-template-columns:repeat(8,64px);gap:10px;}
.ngt .g i{display:grid;grid-template-columns:repeat(2,18px);gap:6px;justify-content:center;align-content:center;width:64px;height:64px;box-sizing:border-box;border-radius:14px;background:rgba(255,255,255,.07);border:2px solid rgba(255,255,255,.18);}
.ngt .g i b{width:18px;height:18px;border-radius:50%;background:#5E6573;}
.ngt .g i b.h{background:#F7B500;}
.ngt .g i.on{background:rgba(247,166,0,.22);border-color:#F7A600;box-shadow:0 0 22px rgba(247,166,0,.85);}
.ngt .v{width:120px;text-align:center;font:800 62px/1 'JBM',monospace;color:#FFC84A;letter-spacing:-2px;}
.ngt .v small{display:block;margin-top:8px;font:700 18px/1 'Inter',sans-serif;letter-spacing:.12em;color:rgba(255,255,255,.75);text-transform:uppercase;}
.trd{font:700 22px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#fff;text-align:center;background:rgba(8,10,26,.86);border:2px solid rgba(255,225,160,.55);padding:20px 26px 18px;border-radius:26px;box-shadow:0 14px 40px rgba(5,7,20,.45);}
.trd .q{margin-top:16px;}
.trd .q i{display:inline-block;width:52px;height:52px;margin:0 5px;border-radius:12px;font:800 34px/52px 'Figtree',sans-serif;font-style:normal;color:#fff;background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.22);box-sizing:border-box;vertical-align:middle;}
.trd .q i.w{background:#2FA36B;border-color:#2FA36B;}
.trd .q i.l{background:#D8453C;border-color:#D8453C;}
` }));
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', 'same reason · the trader you copy'), rehookChip = mk('chip am', 'it looks like proof');
const youTag = mk('tag am', 'you'), starTag = mk('tag am', ''), rowTag = mk('tag am', '4 heads in a row'), luckTag = mk('tag am', 'a lucky month');
const coinTags = ['table', 'food', 'waiter', 'mood'].map(s => mk('tag', s));
const nightEl = mk('ngt', '<div class="t">a night = 4 coin flips · 16 ways it can go</div><div class="r"><div class="g">' + [...Array(16)].map((_, k) => '<i>' + [3, 2, 1, 0].map(b => `<b class="${(k >> b) & 1 ? 'h' : ''}"></b>`).join('') + '</i>').join('') + '</div><div class="v">1/16<small>all four</small></div></div>');
const nCells = [...nightEl.querySelectorAll('.g i')], nV = nightEl.querySelector('.v');
const TRD = 'wlwwlwwlwl';
const trdEl = mk('trd', 'wins 6 trades in 10 · an example<div class="q">' + [...TRD].map(c => `<i class="${c}"></i>`).join('') + '</div>');
const trdCells = [...trdEl.querySelectorAll('.q i')];
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'A night: 4 things, each right half the time = 1 in 16 (our sums; Barnett 2017).\nTrader: example, 6 wins in 10. Best of 12 months: 2.7× normal on average. Not advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setHTML = (e, s) => { if (e.innerHTML !== s) e.innerHTML = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.8, 0.01, 0.3), 1);
  // you
  { const q = proj(YOU_SEAT[0], 1.5, YOU_SEAT[1]); putW(youTag, q, inF(q) ? Math.max(win(t, -1, T.turn + 0.3, 0.01, 0.2), win(t, T.trader2 + 0.4, T.why + 0.4, 0.2, 0.2), win(t, T.why + 0.9, T.mood - 0.25, 0.2, 0.2), win(t, T.four + 0.2, T.b6 + 0.3, 0.2, 0.2), win(t, T.isnt + 0.9, T.b11 + 0.3, 0.2, 0.2), win(t, T.night12 + 0.4, DUR + 1, 0.25, 0.2)) : 0, 1); }
  // the stars: last time, this time, the best night
  { const q = proj(0.62, 2.95, 2.4), lbl = t < T.beat2 + 0.15 ? 'last time' : t < T.b12 ? 'this time' : 'the best night';
    setHTML(starTag, lbl); putW(starTag, q, inF(q) ? Math.max(win(t, -1, T.starsOut, 0.01, 0.3), win(t, T.night12 - 0.1, T.maybe1 + 0.2, 0.2, 0.3)) : 0, t < T.beat2 + 0.15 ? 1 : pop(t, T.beat2 + 0.15)); }
  // the turn
  put(chipA, W / 2, 472, win(t, T.turn, T.why + 0.4, 0.2, 0.2), pop(t, T.turn));
  // chips (one line that says where we are)
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.perfect - 0.1, T.b5 - 0.15, 'what a perfect night needs'], [T.one5 - 0.1, T.b6 - 0.2, 'one night in <b>16</b>'], [T.tops - 0.1, T.rehook - 0.25, 'the top of the list · this month'],
    [T.isnt, T.b10 - 0.1, 'just a normal month'], [T.best11 - 0.1, T.b12 - 0.2, 'best month vs a normal one']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setHTML(chip, ct); put(chip, W / 2, 472, co, cp);
  put(rehookChip, W / 2, 412, win(t, T.next8 - 0.1, T.b9 + 0.2, 0.18, 0.2), pop(t, T.next8 - 0.1));
  // the four coins: what each one stands for, then the row
  POPT().forEach((t0, k) => { const c = coinPose(k, t), q = proj(c.p[0], c.p[1] + 0.32, c.p[2]); putW(coinTags[k], q, inF(q) ? win(t, t0, T.four + 0.25, 0.15, 0.2) : 0, pop(t, t0), 560, 1560); });
  { const q = proj(0.65, 2.92, 2.4); putW(rowTag, q, inF(q) ? win(t, T.four + 0.35, T.one5 - 0.1, 0.2, 0.25) : 0, pop(t, T.four + 0.35), 560, 1560); }
  { const top = chartWorld(barX(BEST) + BWID / 2, barTop(BEST) - 2, 0.12), q = proj(top[0] + 0.05, top[1] + 0.62, top[2]); putW(luckTag, q, inF(q) ? win(t, T.lucky + 0.1, T.see - 0.1, 0.2, 0.25) : 0, pop(t, T.lucky + 0.1), 560, 1560); }
  // one night in sixteen: the 16 ways four coins can land; only one is all heads
  { const o = win(t, T.one5 - 0.15, T.b6 + 0.15, 0.22, 0.3);
    nCells.forEach((e, k) => { e.style.opacity = seg(t, T.one5 - 0.1 + k * 0.045, T.one5 + 0.05 + k * 0.045).toFixed(2); setCls(e, k === 15 && t > T.sixteen - 0.05 ? 'on' : ''); });
    nV.style.opacity = seg(t, T.sixteen - 0.05, T.sixteen + 0.2).toFixed(2); put(nightEl, W / 2, 1250, o, pop(t, T.one5 - 0.15)); }
  // six trades in ten
  { const o = win(t, T.six - 0.2, T.b11 + 0.6, 0.2, 0.3); trdCells.forEach((e, k) => { e.style.opacity = (0.15 + 0.85 * seg(t, T.six + k * 0.1, T.six + 0.12 + k * 0.1)).toFixed(2); });
    put(trdEl, W / 2, 1420, o, pop(t, T.six - 0.2)); }
  // the last card
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 700, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
let signsDrawn = false;
function renderAt(t) {
  if (!signsDrawn) { drawSign(); signsDrawn = true; }
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  // lights: the string lights glow a little at first, fully by night; the windows and the sign light up
  const lit = 0.25 + 0.75 * night;
  BULB_M.color.setRGB(lerp(0.85, 1.0, night), lerp(0.8, 0.86, night), lerp(0.62, 0.55, night));
  glowSpr.forEach((sp, i) => { const b = i < BULBS.length ? BULBS[i] : null, wave = b && b[2] > 1 ? 1.6 * win(t, T.luck4 + (b[0] + 5) * 0.06, T.luck4 + (b[0] + 5) * 0.06 + 0.5, 0.12, 0.3) : 0;   // "luck lining up": a wave runs along the lights over your table
    sp.material.opacity = Math.min(1, (i < BULBS.length ? 0.55 : 0.75) * lit * (0.92 + 0.08 * Math.sin(t * 3 + i)) + wave * 0.6); sp.scale.setScalar((i < BULBS.length ? 0.55 : 0.4) * (1 + wave * 0.9)); });
  LIT_M.emissiveIntensity = 0.15 + 0.95 * night; signM.emissiveIntensity = 0.06 + 0.5 * night; youLight.intensity = 2.6 * night; boardLight.intensity = 0.6 + 3.2 * night;
  YOU_MAT.emissiveIntensity = 0.14 + 0.4 * night;
  // the board: the menu turns over into the trader's months
  faceG.rotation.x = boardFlip(t); if (t > T.flip0 - 0.1) drawChart(t);
  // sitters breathe and turn their heads a little
  for (const st of sitters) st.p.rotation.y = st.ry + 0.12 * Math.sin(t * 0.7 + st.ph);
  drawWalkers(t);
  // the waiter, his tray, your plate
  { const w = waiterAt(t); waiter.position.set(w.x, w.moving ? 0.04 * Math.abs(Math.sin(t * 7)) : 0, w.z); waiter.rotation.y = w.ry;
    const fx = Math.cos(w.ry), fz = -Math.sin(w.ry), held = waiterHeld(t);
    tray.position.set(w.x + fx * 0.42, 1.12, w.z + fz * 0.42); tray.visible = held !== 'jug'; jug.visible = held === 'jug'; jug.position.set(w.x + fx * 0.42, 1.02, w.z + fz * 0.42);
    if (t < T.plate) dish.position.set(tray.position.x, 1.135, tray.position.z);
    else { const u = eio(seg(t, T.plate, T.plate + 0.3)), w0 = waiterAt(T.plate), a = [w0.x + Math.cos(w0.ry) * 0.42, 1.135, w0.z - Math.sin(w0.ry) * 0.42], b = [0.72, 0.755, 2.4];
      dish.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u) + 0.12 * Math.sin(Math.PI * u), lerp(a[2], b[2], u)); } }
  youRing.scale.setScalar(1 + 0.06 * Math.sin(t * 5));
  { const o = (1 - seg(t, T.starsOut - 0.2, T.starsOut + 0.2)) + popIn(t, T.night12 - 0.35, 0.35) * (1 - seg(t, T.maybe1, T.maybe1 + 0.4)) * (t > T.b12 ? 1 : 0);   // a thought trail: your head to the stars
    DOTS.forEach((m, i) => { const u = (i + 1) / 4; m.visible = o > 0.01; m.scale.setScalar(Math.max(0.001, Math.min(1, o))); m.position.set(lerp(YOU_SEAT[0] + 0.05, 0.45, u), lerp(1.55, 2.12, u) + 0.02 * Math.sin(t * 3 + i), lerp(YOU_SEAT[1], 2.4, u)); }); }

  setCamera(t);
  // the stars and the coins face the camera, so they are placed after it moves
  STARS.forEach((st, k) => { const [x, y, z, sc, spin, fallen] = starPose(st, t, k); st.m.visible = sc > 0.001; st.m.position.set(x, y, z); st.m.scale.setScalar(Math.max(0.001, sc));
    st.m.material = fallen ? STAR_OFF : STAR_ON;
    if (fallen) st.m.rotation.set(-Math.PI / 2 + 0.25, 0, spin); else { st.m.lookAt(camera.position); st.m.rotateZ(spin + 0.15 * Math.sin(t * 1.6 + k)); } });
  COINS.forEach(c => { const p = coinPose(c.k, t); c.g.visible = p.s > 0.001; c.g.position.set(...p.p); c.g.scale.setScalar(Math.max(0.001, p.s));
    if (p.flat) { c.g.quaternion.copy(boardG.quaternion); c.m.rotation.set(0, 0, 0); const b = p.land < 0.25 ? 0.03 * Math.sin(Math.PI * p.land / 0.25) : 0; c.g.position.y += b; }
    else { c.g.lookAt(camera.position); c.m.rotation.set(Math.PI / 2 + p.flip, 0, 0); } });
  dome.position.copy(camera.position); stars.position.copy(camera.position);
  orb.visible = s.orbS > 0.5; halo.visible = orb.visible;
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(60, Math.max(10, camD * 0.95));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 400, camTg.y + sd[1] * 400, camTg.z + sd[2] * 400);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[-10.2, 10.2, FZ - 4.6, FZ + 0.1, 0, 5.8, 'bistro'], [BP[0] - 1.8, BP[0] + 1.8, BP[2] - 0.8, BP[2] + 0.6, 0, BY + BH / 2 + 0.3, 'chalkboard'],
    [-5.5, -4.6, -5, 4.5, 0, 1.3, 'planters'], [4.6, 5.5, -5, 4.5, 0, 1.3, 'planters']];
  for (const tb of TABLES) boxes.push([tb.x - 1.2, tb.x + 1.2, tb.z - 1.2, tb.z + 1.2, 0, 1.6, 'table ' + tb.id]);
  for (const [x, z, h] of TREES) boxes.push([x - h * 0.4, x + h * 0.4, z - h * 0.4, z + h * 0.4, 0, h * 1.05, 'tree']);
  for (const [x, z, w, h] of HOUSES) boxes.push([x - w / 2, x + w / 2, z - 3, z + 3, 0, h + 0.5, 'house']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (c.x > x0 - 0.3 && c.x < x1 + 0.3 && c.z > z0 - 0.3 && c.z < z1 + 0.3 && c.y > y0 - 0.3 && c.y < y1 + 0.3) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', plate: r3(T.plate + 0.3), starDrops: STARS.filter(s => s.drop != null).map(s => r3(s.drop + 0.55)), flip: [r3(T.flip0), r3(T.flip1)],
  bars: VALS.map((_, i) => r3(barUp(i))), coinsPop: POPT().map(r3), coinsRow: r3(T.four), coinsFly: [0, 1, 2, 3].map(k => r3(T.fly1 + 0.08 * k)), nights: [...Array(16)].map((_, k) => r3(T.one5 - 0.1 + k * 0.045)),
  trades: [...TRD].map((c, k) => [r3(T.six + k * 0.1), c]), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '900 104px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '800 60px Figtree', '700 58px Figtree', '700 30px Inter',
  '800 30px Inter', '800 32px Figtree', '800 30px Figtree', '800 44px JBM', '800 62px JBM', '700 28px Inter', '700 24px Inter', '800 26px JBM', '700 21px Inter', '800 34px Figtree', '700 18px Inter', '800 46px JBM'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
