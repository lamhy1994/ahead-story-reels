// The Crossed-Out Price (episode 31, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video, a clothes shop on the first day of a sale. You hold a jacket with a big tag: WAS $200, NOW $80.
// At the turn the tall screen at the back of the shop flips from the sale ad to a price chart, and the shop's own prize wheels, its ruler
// and its price tags carry the logic: a random first number sets the ruler (Tversky and Kahneman 1974), the old high is the crossed-out price,
// 60% below it looks like a sale, and every price that fell 90% was down 60% first. Day turns to night; the shop empties; you are still holding the tag.
import * as THREE from 'three';
import { SKIN, rng, GB, person } from './kit.js';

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
const R = rng(20261130);
const OPEN = Object.assign({ words: 'whatif', text: 'banner', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
// text: banner → the headline sits at y 205-430 for the whole video; everything else in the top band moves down by SH so nothing sits under it.
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                     // the second event: every tag in the shop flips to SALE at once, more shoppers rush in
  crossed: wt(1, 'crossed-out'), reason: wt(1, 'reason') - 0.1, buy: wt(1, 'buy?') - 0.1,
  turn: S(2) - 0.05, trade: wt(2, 'trade') - 0.1, same: wt(2, 'same') - 0.1,                  // the turn: the screen flips from the sale ad to a chart
  why: S(3) - 0.05, study: wt(4, 'study') - 0.1, wheel: wt(4, 'wheel') - 0.15, ten: wt(4, 'ten') - 0.05, s65: wt(4, 'sixty-five') - 0.05, quiz: wt(4, 'quiz') - 0.1,
  b5: S(5) - 0.05, g65: wt(5, 'sixty-five') - 0.1, guessed: wt(5, 'guessed') - 0.1, twice: wt(5, 'twice') - 0.1,
  b6: S(6) - 0.05, first: wt(6, 'first') - 0.1, ruler: wt(6, 'ruler') - 0.1,
  b7: S(7) - 0.05, chart: wt(7, 'chart') - 0.1, old: wt(7, 'old') - 0.1, cross2: wt(7, 'crossed-out') - 0.05,
  b8: S(8) - 0.05, sixty: wt(8, 'sixty') - 0.1, sale: wt(8, 'sale') - 0.1,
  rehook: S(9) - 0.05, down: wt(9, 'down') - 0.1, already: wt(9, 'already') - 0.1, proof: wt(9, 'proof') - 0.1,
  b10: S(10) - 0.05, isnt: wt(10, "isn't") - 0.05, every: wt(10, 'every') - 0.1, ninety: wt(10, 'ninety') - 0.1, downb: wt(10, 'down') - 0.1, first2: wt(10, 'first') - 0.1,
  b11: S(11) - 0.05, three: wt(11, 'three') - 0.1, left: wt(11, 'left') - 0.1,
  b12: S(12) - 0.05, jacket: wt(12, 'jacket') - 0.1, chart2: wt(12, 'chart') - 0.1, neither: wt(12, 'neither') - 0.1, worth: wt(12, 'worth') - 0.1,
  b13: S(13) - 0.05, maybe1: wt(13, 'Maybe', 0) - 0.1, cheap: wt(13, 'cheap') - 0.1, maybe2: wt(13, 'Maybe', 1) - 0.1, oldp: wt(13, 'old') - 0.1,
  end: E(13),                                                                     // the last word ends here; the rest is the hold on the last card
};
T.flip = T.trade + 0.12; T.use = T.end + 0.3; T.leave = T.b12 + 1.2;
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
  NIGHT: P(0x070B24, 0x141C4B, 0x30326A, 0x262A5E, 0xB4C2FF, 2.1, 0x5567C4, 0x3A3048, 1.55, 1, 1, 250, 42, 0xFFF4D6, 30),
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 236, 54, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.5, 0, 0.1, 246, 26, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.6, 0xA98AC0, 0x8A5A44, 1.2, 0.12, 0.5, 256, 10, 0xFFB060, 50),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.7, 0x5A62B0, 0x3A2A40, 1.15, 0.65, 0.85, 252, 36, 0xFFF4D6, 30),
};
// the first day of the sale: bright when it opens, golden while the chart falls, night when everyone has gone home with a bargain
const SKY = [[0, 'DAY'], [T.b7, 'DAY'], [T.b8 + 1.2, 'GOLDEN'], [T.b10, 'GOLDEN'], [T.b11 + 0.6, 'SUNSET'], [T.b12 + 1.0, 'SUNSET'], [T.b13 - 0.3, 'DUSK'], [T.b13 + 1.8, 'NIGHT'], [DUR + 1, 'NIGHT']];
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
const glowSprite = (col, s) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(255,255,255,0.85)', 'rgba(255,255,255,0)'), color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); sp.scale.setScalar(s); scene.add(sp); return sp; };
// a flat picture facing -x (towards the camera side of the shop): canvas left = -z, canvas top = +y
const faceX = (w, h, tx, back = false) => { const g = new THREE.PlaneGeometry(w, h).rotateY(back ? Math.PI / 2 : -Math.PI / 2); return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tx, toneMapped: false, transparent: true })); };
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); draw(g, w, h); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx; }
const rr_ = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

// ───────────────────────── the shop: an open-top shop floor (x towards the back wall, z across), the aisle at z = 0
const FLOOR_C = 0xEAD9BC;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xD9CBB0 })); floor.receiveShadow = true; scene.add(floor);
const world = new GB();
world.box(30, 0.04, 26, FLOOR_C, 1.0, 0.02, 0);                                                         // the shop floor
for (let i = -7; i <= 7; i++) { world.box(30, 0.05, 0.05, 0xD8C4A2, 1.0, 0.03, i * 1.8); }               // floorboards
world.box(2.4, 0.05, 26, 0xC8423A, -13.0, 0.04, 0);                                                     // the red mat at the door
const WALLX = 14.3;
world.box(0.6, 12, 26, 0xF2E6CF, WALLX, 6, 0); world.box(0.66, 0.7, 26, 0xC8423A, WALLX - 0.02, 11.7, 0); world.box(0.66, 0.4, 26, 0xE6DCC4, WALLX - 0.02, 0.2, 0);   // back wall
for (const sd of [-1, 1]) {                                                                             // low side walls with shelves of folded clothes
  const z = sd * 12.6; world.box(28, 3.4, 0.5, 0xF2E6CF, 0.5, 1.7, z); world.box(28, 0.3, 0.6, 0xC8423A, 0.5, 3.5, z);
  for (let lv = 0; lv < 3; lv++) for (let k = 0; k < 36; k++) { const hgt = 0.18 + R() * 0.16; world.box(0.62, hgt, 0.5, [0xE4572E, 0xF2B134, 0x8FB339, 0x7A4FA0, 0x2FA39A, 0xD94F70, 0xF6EFE2, 0x3B6FB8][Math.floor(R() * 8)], -13 + k * 0.76, 0.5 + lv * 0.95 + hgt / 2, z - sd * 0.5); world.box(0.7, 0.06, 0.62, 0xC9BFA6, -13 + k * 0.76, 0.46 + lv * 0.95, z - sd * 0.5); }
}
// clothes racks along the aisle: a rail on two posts, garments hanging side by side
const RACKS = [[-0.6, 5.6, -3.4], [-0.6, 5.6, 3.4], [7.8, 12.2, -3.4], [7.8, 12.2, 3.4], [-0.2, 3.6, -7.6], [-0.2, 3.6, 7.6], [7.0, 11.6, -7.8], [7.0, 11.6, 8.0]];
const GARM = [0x2FA39A, 0x3B6FB8, 0xD94F70, 0xF2B134, 0x7A4FA0, 0xE4572E, 0x4C9A62, 0xF6EFE2, 0x5E6B7A, 0xC8423A];
for (const [x0, x1, z] of RACKS) {
  world.box(x1 - x0, 0.07, 0.07, 0x8A8F96, (x0 + x1) / 2, 1.85, z); for (const x of [x0, x1]) { world.cyl(0.05, 0.05, 1.85, 6, 0x8A8F96, x, 0.925, z); world.box(0.08, 0.05, 0.9, 0x8A8F96, x, 0.03, z); }
  for (let x = x0 + 0.25; x < x1 - 0.15; x += 0.19) { const c = GARM[Math.floor(R() * GARM.length)], h = 0.85 + R() * 0.25; world.box(0.11, h, 0.72, c, x, 1.78 - h / 2, z); world.box(0.06, 0.05, 0.5, 0xB0B5BC, x, 1.8, z); }
}
// the display table in the middle of the shop (folded stacks) and the till on the left
world.box(2.2, 0.85, 2.0, 0xC9A46A, 6.6, 0.425, 0); world.box(2.3, 0.08, 2.1, 0xE9DFC8, 6.6, 0.89, 0);
for (let i = 0; i < 6; i++) { const h = 0.2 + R() * 0.3; world.box(0.62, h, 0.55, GARM[i + 1], 6.0 + (i % 3) * 0.6, 0.93 + h / 2, -0.5 + Math.floor(i / 3) * 0.95); }
world.box(1.4, 1.05, 3.6, 0xF4F1EA, 11.2, 0.525, -6.0); world.box(1.44, 0.3, 3.64, 0xC8423A, 11.2, 0.2, -6.0); world.box(0.5, 0.42, 0.5, 0x3A3F48, 11.0, 1.26, -5.2);
scene.add(world.mesh());

// ───────────────────────── price tags on the rack ends: a plain price on one side, SALE -60% on the other; at 1.5 s they all flip at once
const TAG_W = canvasTex(256, 360, (g, w, h) => { g.fillStyle = '#FBF8F0'; rr_(g, 6, 6, w - 12, h - 12, 26); g.fill(); g.fillStyle = '#CFC6B4'; g.beginPath(); g.arc(w / 2, 44, 16, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#12131C'; g.font = '800 92px JBM, monospace'; g.textAlign = 'center'; g.fillText('$150', w / 2, 210); g.fillStyle = '#7A7F8A'; g.font = '700 30px Inter, sans-serif'; g.fillText('PRICE', w / 2, 120); });
const TAG_R = canvasTex(256, 360, (g, w, h) => { g.fillStyle = '#E0342C'; rr_(g, 6, 6, w - 12, h - 12, 26); g.fill(); g.fillStyle = '#8E1E18'; g.beginPath(); g.arc(w / 2, 44, 16, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#FFFFFF'; g.textAlign = 'center'; g.font = '900 64px Figtree, sans-serif'; g.fillText('SALE', w / 2, 150); g.font = '800 82px JBM, monospace'; g.fillText('-60%', w / 2, 262); });
const RTAGS = [];
for (const [x0, , z] of RACKS.slice(0, 6)) { const g = new THREE.Group(); g.add(faceX(0.62, 0.87, TAG_W), faceX(0.62, 0.87, TAG_R, true)); g.position.set(x0 - 0.12, 1.25, z); scene.add(g); RTAGS.push({ g, z, x: x0, ph: R() * 6.28 }); }
{ const g = new THREE.Group(); g.add(faceX(1.0, 1.4, TAG_W), faceX(1.0, 1.4, TAG_R, true)); g.position.set(5.5, 1.75, 0); scene.add(g); RTAGS.push({ g, z: 0, x: 5.5, ph: 1.0, big: 1 }); }   // the table sign

// ───────────────────────── the screen at the back of the shop: the sale ad, then at the turn a price chart (a canvas, redrawn every frame)
const SCR = { x: WALLX - 0.36, y: 6.3, z: 0, w: 8.0, h: 9.6 };
const scCv = document.createElement('canvas'); scCv.width = 1000; scCv.height = 1200; const sg = scCv.getContext('2d');
const scTx = new THREE.CanvasTexture(scCv); scTx.colorSpace = THREE.SRGBColorSpace; scTx.anisotropy = 8;
{ const b = new GB(); b.box(0.3, SCR.h + 0.5, SCR.w + 0.5, 0x23262E, SCR.x + 0.1, SCR.y, SCR.z); scene.add(b.mesh()); }
const scr = faceX(SCR.w, SCR.h, scTx); scr.material.transparent = false; scr.position.set(SCR.x - 0.06, SCR.y, SCR.z); scene.add(scr);
const scrGlow = glowSprite(0xFFB8A0, 22); scrGlow.position.set(SCR.x - 1.5, SCR.y, SCR.z);
// the price: up to an old high of 100, down 60% to 40, then on down to 10 (-90%). Canvas x 60..940, Y(p) = 900 - 6.9 p (the lowest price stays clear of the footnote and the bottom of the Reel)
const Yp = p => 900 - 6.9 * p, XH = 330, X60 = 640, X90 = 880;
const PATH = []; { const pr = rng(3101), K = [[60, 56], [140, 63], [210, 74], [270, 88], [XH, 100], [380, 90], [450, 76], [520, 63], [580, 51], [X60, 40], [700, 30], [760, 22], [820, 15], [X90, 10]];
  for (let i = 0; i < K.length - 1; i++) { const [x0, p0] = K[i], [x1, p1] = K[i + 1]; for (let x = x0; x < x1 - 0.1; x += 5) { const u = (x - x0) / (x1 - x0); PATH.push([x, lerp(p0, p1, u) + (pr() - 0.5) * 3.0 * Math.sin(Math.PI * u)]); } } PATH.push([X90, 10]); }
const pAt = x => { for (let i = 1; i < PATH.length; i++) if (PATH[i][0] >= x) { const [x0, p0] = PATH[i - 1], [x1, p1] = PATH[i]; return lerp(p0, p1, c01((x - x0) / (x1 - x0))); } return 10; };
// ghost lines: every price that fell 90% (from the same high down to 10) passed the -60% line on the way
const GHOST = []; { const gr = rng(4242); for (let k = 0; k < 12; k++) { const pts = [[XH, 100]]; const xc = 420 + gr() * 380; let p = 100;
  for (let x = XH + 10; x < X90; x += 10) { const u = (x - XH) / (X90 - XH); const target = x < xc ? lerp(100, 40.5, (x - XH) / (xc - XH)) : lerp(39.5, 10, (x - xc) / (X90 - xc)); p = lerp(p, target, 0.55) + (gr() - 0.5) * 5 * Math.sin(Math.PI * u); pts.push([x, Math.max(10.5, Math.min(99, p))]); }
  pts.push([X90, 10]); let cx = null; for (let i = 1; i < pts.length; i++) if (pts[i][1] <= 40 && pts[i - 1][1] > 40) { cx = lerp(pts[i - 1][0], pts[i][0], (pts[i - 1][1] - 40) / (pts[i - 1][1] - pts[i][1])); break; }
  GHOST.push({ pts, cx, t0: T.every + 0.05 + k * 0.11 }); } }
const revealX = t => t < T.flip ? 0 : t < T.sixty ? lerp(60, 450, eio(seg(t, T.flip + 0.05, T.flip + 0.75))) : t < T.isnt ? lerp(450, X60, eio(seg(t, T.sixty, T.sale + 0.05))) : lerp(X60, X90, eio(seg(t, T.isnt + 0.1, T.first2 + 0.1)));
function dashed(g, x0, y0, x1, y1, col, wid, dash = [18, 12]) { g.strokeStyle = col; g.lineWidth = wid; g.setLineDash(dash); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.setLineDash([]); }
function pill(g, x, y, txt, font, bg, fg, ax = 0.5, pad = 18, hgt = 64) { g.font = font; const w = g.measureText(txt).width + pad * 2; const x0 = x - w * ax; g.fillStyle = bg; rr_(g, x0, y - hgt / 2, w, hgt, hgt / 2.6); g.fill(); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, x0 + w / 2, y + 2); g.textBaseline = 'alphabetic'; return [x0, w]; }
function drawScreen(t) {
  const g = sg, Wc = 1000, Hc = 1200, u = c01((t - T.flip) / 0.45);
  // the sale ad (before the turn)
  if (u < 1) {
    const gr = g.createLinearGradient(0, 0, 0, Hc); gr.addColorStop(0, '#E0342C'); gr.addColorStop(1, '#F06A3A'); g.fillStyle = gr; g.fillRect(0, 0, Wc, Hc);
    const sw = ((t * 0.9) % 2.2) / 2.2; g.fillStyle = 'rgba(255,255,255,0.13)'; g.beginPath(); g.moveTo(-300 + sw * 1700, 0); g.lineTo(-120 + sw * 1700, 0); g.lineTo(-420 + sw * 1700, Hc); g.lineTo(-600 + sw * 1700, Hc); g.fill();
    const pu = 1 + 0.12 * win(t, T.beat2, T.beat2 + 0.5, 0.08, 0.4) + 0.025 * Math.sin(t * 6);
    g.fillStyle = '#FFE1A0'; g.textAlign = 'center'; g.font = '700 58px Inter, sans-serif'; g.fillText('UP TO', Wc / 2, 250);
    const k = 1 + 0.25 * back(seg(t, T.beat2, T.beat2 + 0.35)) - 0.25 * seg(t, T.beat2 + 0.35, T.beat2 + 0.8);
    g.save(); g.translate(Wc / 2, 520); g.scale(k, k); g.fillStyle = '#FFC84A'; g.font = '800 250px JBM, monospace'; g.fillText('-60%', 0, 0); g.restore();
    g.fillStyle = 'rgba(255,255,255,0.85)'; g.font = '700 50px Inter, sans-serif'; g.fillText('TODAY ONLY', Wc / 2, 680);
    g.save(); g.translate(Wc / 2, 1172); g.scale(pu, pu); g.fillStyle = '#FFFFFF'; g.textAlign = 'center'; g.font = '900 236px Figtree, sans-serif'; g.fillText('SALE', 0, 0); g.restore();
  }
  if (u <= 0) { scTx.needsUpdate = true; return; }
  g.save(); g.beginPath(); g.rect(0, 0, Wc, Hc * eio(u)); g.clip();
  g.fillStyle = '#0F1528'; g.fillRect(0, 0, Wc, Hc); g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 3;
  for (let p = 0; p <= 100; p += 20) { g.beginPath(); g.moveTo(40, Yp(p)); g.lineTo(Wc - 40, Yp(p)); g.stroke(); }
  g.textAlign = 'left'; g.fillStyle = '#F7A600'; g.font = '800 64px Figtree, sans-serif'; g.fillText('PRICE', 52, 92);
  // the old high: a dashed line and its price, crossed out like the tag
  const oh = seg(t, T.old, T.old + 0.5);
  if (oh > 0) { dashed(g, XH, Yp(100), lerp(XH, 950, eio(oh)), Yp(100), 'rgba(255,255,255,0.85)', 5);
    g.globalAlpha = c01(oh * 2); g.fillStyle = '#FFFFFF'; g.font = '800 40px Inter, sans-serif'; g.textAlign = 'left'; g.fillText('OLD HIGH', 520, Yp(100) - 54);
    g.font = '800 66px JBM, monospace'; g.fillText('$100', 760, Yp(100) - 44); const st = eio(seg(t, T.cross2, T.cross2 + 0.3));
    if (st > 0) { g.strokeStyle = '#FF4A3E'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(748, Yp(100) - 66); g.lineTo(748 + 182 * st, Yp(100) - 66); g.stroke(); g.lineCap = 'butt'; }
    g.globalAlpha = 1; }
  // -60%: the line where it looks like a sale (and later the line every fall of 90% went through)
  const s6 = seg(t, T.sixty, T.sixty + 0.5), band = win(t, T.downb - 0.05, DUR + 1, 0.3, 0.3);
  if (s6 > 0) { if (band > 0) { g.fillStyle = `rgba(247,166,0,${0.22 * band})`; g.fillRect(40, Yp(40) - 22, Wc - 80, 44); }
    dashed(g, XH, Yp(40), lerp(XH, 950, eio(s6)), Yp(40), '#F7A600', 5);
    const bx = 950; g.globalAlpha = c01(s6 * 2); g.strokeStyle = '#F7A600'; g.lineWidth = 6; g.beginPath(); g.moveTo(bx - 22, Yp(100)); g.lineTo(bx, Yp(100)); g.lineTo(bx, Yp(40)); g.lineTo(bx - 22, Yp(40)); g.stroke();
    pill(g, bx - 10, Yp(70), '-60%', '800 54px JBM, monospace', '#F7A600', '#1C1300', 1, 16, 74); g.globalAlpha = 1; }
  // ghost lines: every price that fell 90%
  for (const gh of GHOST) { const k = seg(t, gh.t0, gh.t0 + 1.25); if (k <= 0) continue; const xm = lerp(XH, X90, k);
    g.strokeStyle = 'rgba(200,210,235,0.42)'; g.lineWidth = 4; g.beginPath(); g.moveTo(gh.pts[0][0], Yp(gh.pts[0][1])); for (const [x, p] of gh.pts) { if (x > xm) break; g.lineTo(x, Yp(p)); } g.stroke();
    if (gh.cx && xm >= gh.cx) { const pz = 1 + 0.5 * win(t, T.downb + 0.1, T.first2 + 0.4, 0.15, 0.3) * (0.5 + 0.5 * Math.sin(t * 9 + gh.cx)); g.fillStyle = '#FFC84A'; g.beginPath(); g.arc(gh.cx, Yp(40), 11 * pz, 0, Math.PI * 2); g.fill(); } }
  // the price itself
  const xr = revealX(t);
  if (xr > 60) { g.strokeStyle = '#FFFFFF'; g.lineWidth = 9; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); g.moveTo(PATH[0][0], Yp(PATH[0][1])); for (const [x, p] of PATH) { if (x > xr) break; g.lineTo(x, Yp(p)); } const ph = pAt(xr); g.lineTo(xr, Yp(ph)); g.stroke(); g.lineCap = 'butt';
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(xr, Yp(ph), 15, 0, Math.PI * 2); g.fill(); g.fillStyle = '#F7A600'; g.beginPath(); g.arc(xr, Yp(ph), 8, 0, Math.PI * 2); g.fill();
    // the sale tag hangs on the price from "sale"; after "isn't" it rides the price down and its own price is crossed out
    const st = t >= T.sale ? back(seg(t, T.sale, T.sale + 0.35)) : 0;
    if (st > 0) { const sd_ = xr > 690 ? -1 : 1, tx = xr + 34 * sd_, ty = Yp(ph), sw_ = 0.12 * Math.sin((t - T.sale) * 7) * Math.exp(-(t - T.sale) * 2.2), cx_ = 148 * sd_;
      g.save(); g.translate(tx, ty); g.rotate(sw_); g.scale(st, st);
      g.fillStyle = '#E0342C'; g.beginPath(); g.moveTo(0, 0); g.lineTo(40 * sd_, -62); g.lineTo(250 * sd_, -62); g.lineTo(250 * sd_, 62); g.lineTo(40 * sd_, 62); g.closePath(); g.fill(); g.fillStyle = '#0F1528'; g.beginPath(); g.arc(34 * sd_, 0, 10, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#FFFFFF'; g.textAlign = 'center'; g.font = '900 40px Figtree, sans-serif'; g.fillText('SALE', cx_, -14); g.font = '800 48px JBM, monospace'; g.fillText('$' + Math.round(ph), cx_, 40);
      if (t > T.isnt + 0.3) { const ox = sd_ > 0 ? cx_ : -320, oy = sd_ > 0 ? 106 : 14; g.globalAlpha = seg(t, T.isnt + 0.3, T.isnt + 0.6); g.fillStyle = '#FFFFFF'; g.font = '800 34px JBM, monospace'; g.fillText('$40', ox, oy); g.strokeStyle = '#FF4A3E'; g.lineWidth = 7; g.beginPath(); g.moveTo(ox - 40, oy - 12); g.lineTo(ox + 40, oy - 12); g.stroke(); g.globalAlpha = 1; }
      g.restore();
      // "that feels like proof": a stamp; "it isn't": it turns red
      const pf = t >= T.proof ? back(seg(t, T.proof, T.proof + 0.3)) * (1 - seg(t, T.every + 0.4, T.every + 0.8)) : 0;
      if (pf > 0) { const bad = t >= T.isnt; g.save(); g.translate(tx + 128, ty + 120); g.scale(pf, pf); g.rotate(-0.12); g.fillStyle = bad ? '#FF4A3E' : '#2FD27F'; rr_(g, -150, -46, 300, 92, 46); g.fill(); g.fillStyle = bad ? '#FFFFFF' : '#06281A'; g.font = '900 48px Figtree, sans-serif'; g.textAlign = 'center'; g.fillText(bad ? '✕ CHEAP?' : '✓ CHEAP', 0, 17); g.restore(); }
    } }
  // -75% of what was left
  const q = seg(t, T.three, T.three + 0.4);
  if (q > 0) { const bx = 960; g.globalAlpha = q; g.strokeStyle = '#FF7A6B'; g.lineWidth = 6; g.beginPath(); g.moveTo(bx - 22, Yp(40)); g.lineTo(bx, Yp(40)); g.lineTo(bx, Yp(10)); g.lineTo(bx - 22, Yp(10)); g.stroke();
    pill(g, bx - 14, Yp(25) - 74, '-75%', '800 54px JBM, monospace', '#FF5A4E', '#FFFFFF', 1, 16, 74); g.fillStyle = '#FFD0C8'; g.font = '700 36px Inter, sans-serif'; g.textAlign = 'right'; g.fillText('of what was left', bx - 14, Yp(25) - 12); g.globalAlpha = 1; }
  g.restore(); scTx.needsUpdate = true;
}

// ───────────────────────── the prize wheels by the door ("spin and win"): one stops on 10, the other on 65
const WHEEL_N = [10, 85, 30, 65, 5, 50, 90, 20, 75, 40];
const WHEEL_TX = canvasTex(512, 512, (g, w) => { const c = w / 2, r = 246; const COL = ['#F7A600', '#E0342C', '#2FA39A', '#3B6FB8', '#F6EFE2', '#7A4FA0', '#F2B134', '#D94F70', '#4C9A62', '#5E6B7A'];
  for (let k = 0; k < 10; k++) { const a0 = -Math.PI / 2 + (k - 0.5) * Math.PI / 5, a1 = a0 + Math.PI / 5; g.fillStyle = COL[k]; g.beginPath(); g.moveTo(c, c); g.arc(c, c, r, a0, a1); g.closePath(); g.fill();
    g.save(); g.translate(c, c); g.rotate((k) * Math.PI / 5); g.fillStyle = k === 4 ? '#12131C' : '#FFFFFF'; g.font = '800 52px JBM, monospace'; g.textAlign = 'center'; g.fillText(String(WHEEL_N[k]), 0, -170); g.restore(); }
  g.lineWidth = 10; g.strokeStyle = '#12131C'; g.beginPath(); g.arc(c, c, r - 4, 0, Math.PI * 2); g.stroke(); g.fillStyle = '#12131C'; g.beginPath(); g.arc(c, c, 34, 0, Math.PI * 2); g.fill(); });
const WHEELS = [];
for (const [z, num, tStop] of [[4.3, 10, T.ten], [6.7, 65, T.s65]]) {
  const g = new THREE.Group(); g.position.set(-2.4, 0, z); scene.add(g);
  const b = new GB(); b.box(0.9, 0.12, 1.2, 0x3A3F48, 0, 0.06, 0); b.cyl(0.08, 0.1, 2.0, 6, 0x8A8F96, 0.1, 1.0, 0); b.box(0.22, 2.2, 2.2, 0xC8423A, 0.18, 2.3, 0); b.cone(0.16, 0.34, 3, 0xFFFDF5, -0.06, 3.43, 0, 0, 0, Math.PI); g.add(b.mesh());
  const spin = new THREE.Group(); spin.position.set(0.04, 2.3, 0); g.add(spin); const disc = faceX(1.92, 1.92, WHEEL_TX); spin.add(disc);
  const k = WHEEL_N.indexOf(num); WHEELS.push({ g, spin, z, tStop, end: -k * Math.PI / 5, num });
}
const wheelAngle = (w, t) => { const t0 = T.wheel; if (t < t0) return w.end + 0.6 * Math.sin(t * 0.7 + w.z); const u = seg(t, t0, w.tStop); return w.end - (1 - eo(u)) * Math.PI * 2 * 3.4; };

// ───────────────────────── the ruler (it rises beside you): its top is the crossed-out price
const RUL = { x: -6.1, z: 2.25, h: 3.6 };
const ruler = new THREE.Group(); ruler.position.set(RUL.x, 0, RUL.z); scene.add(ruler);
{ const b = new GB(); b.box(0.16, RUL.h, 0.42, 0xF2C230, 0, RUL.h / 2, 0); for (let i = 1; i < 10; i++) b.box(0.18, 0.04, i % 5 === 0 ? 0.3 : 0.18, 0x23262E, -0.02, i * RUL.h / 10, 0.1 - (i % 5 === 0 ? 0.06 : 0)); b.box(0.2, 0.08, 0.46, 0xC8423A, 0, RUL.h - 0.04, 0); ruler.add(b.mesh()); }
const rulMark = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.6), new THREE.MeshBasicMaterial({ color: 0xF7A600, toneMapped: false })); ruler.add(rulMark);

// ───────────────────────── people
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
const BAGS = [0xE0342C, 0xF6EFE2, 0x3B6FB8, 0xF2B134];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
function shopperMesh(rr, o = {}) { const g = new THREE.Group(); g.add(person({ robe: TOPS[Math.floor(rr() * TOPS.length)], skin: SKIN[Math.floor(rr() * SKIN.length)], short: HAIR[Math.floor(rr() * HAIR.length)], s: 0.92 + rr() * 0.12 }));
  if (o.bag) { const b = new GB(); const c = BAGS[Math.floor(rr() * BAGS.length)]; b.box(0.36, 0.42, 0.14, c, 0.05, 0.62, -0.42); b.box(0.04, 0.22, 0.1, 0x3A3F48, 0.05, 0.92, -0.42); g.add(b.mesh()); } scene.add(g); return g; }
// shoppers: walk in along the aisle (some already walking on frame 0, two rush in at 1.5 s), stop at a rack and turn to it; on "sale" they look up at the screen; at night they leave
const SHOP = [];
const addS = (o) => { const rr = rng(o.seed); const m = Object.assign({ v: 1.4, t0: -10, face: 1, look: 0, ph: rr() * 6.28 }, o); m.g = shopperMesh(rr, { bag: o.bag }); SHOP.push(m); return m; };
addS({ seed: 1, z: -1.3, x0: -3.6, t0: 0, v: 1.5, xs: 1.6, face: -1, bag: 1 });
addS({ seed: 2, z: 1.4, x0: -1.2, t0: 0, v: 1.35, xs: 4.0, face: 1, look: 1 });
addS({ seed: 3, z: -0.5, x0: 1.4, t0: 0, v: 1.2, xs: 4.8, face: -1, look: 1 });
addS({ seed: 4, z: 0.8, x0: -5.0, t0: 0, v: 1.7, xs: 9.4, face: 1, bag: 1 });
addS({ seed: 5, z: -1.9, x0: -14, t0: T.beat2 - 2.6, v: 2.6, xs: -0.4, face: -1, look: 1 });       // beat 2: they rush in
addS({ seed: 6, z: 2.0, x0: -14.5, t0: T.beat2 - 2.4, v: 2.8, xs: -1.2, face: 1, bag: 1 });
addS({ seed: 7, z: -2.4, x0: 3.0, xs: 3.0, face: -1, look: 1 });                                       // already browsing
addS({ seed: 8, z: 2.5, x0: 2.2, xs: 2.2, face: 1 });
addS({ seed: 9, z: -2.4, x0: 9.8, xs: 9.8, face: -1, look: 1 });
addS({ seed: 10, z: 2.4, x0: 10.6, xs: 10.6, face: 1 });
addS({ seed: 11, z: -6.4, x0: 1.6, xs: 1.6, face: -1, bag: 1 });
addS({ seed: 12, z: 6.3, x0: 9.0, xs: 9.0, face: 1, look: 1 });
// the two groups at the wheels (they face the wheels, +x)
for (const [z, sd] of [[4.0, 21], [4.75, 22], [6.4, 23], [7.15, 24]]) addS({ seed: sd, z, x0: -3.9 - (sd % 2) * 0.3, xs: -3.9 - (sd % 2) * 0.3, face: 0, wheel: 1 });
SHOP.forEach((m, i) => { m.tl = T.leave + (i % 6) * 0.45 + Math.floor(i / 6) * 0.2; });
const yawTo = (cur, tgt, k) => cur + (((tgt - cur + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * k;
function shopperAt(m, t) {      // [x, z, yaw, walking]
  if (t > m.tl) { const x = m.xs - 2.3 * (t - m.tl); return [x, m.z, Math.PI, 1]; }
  const xw = m.x0 + m.v * Math.max(0, t - m.t0); if (m.x0 < m.xs && xw < m.xs) return [xw, m.z, 0, 1];
  const ta = m.x0 < m.xs ? m.t0 + (m.xs - m.x0) / m.v : -10;
  let yaw = m.face === 0 ? 0 : (m.face > 0 ? -Math.PI / 2 : Math.PI / 2); yaw = yawTo(0, yaw, eio(seg(t, ta, ta + 0.5)));
  if (m.look) yaw = yawTo(yaw, -0.05 * m.z, eio(seg(t, T.sale - 0.2 + 0.08 * (m.seed % 4), T.sale + 0.4 + 0.08 * (m.seed % 4))));
  return [m.xs, m.z, yaw + 0.12 * Math.sin(t * 0.8 + m.ph) * (m.face ? 1 : 0.3), 0];
}
const cashier = person({ robe: 0xC8423A, skin: SKIN[2], short: 0x2A1E16, apron: true }); cashier.position.set(12.2, 0, -6.0); cashier.rotation.y = Math.PI; scene.add(cashier);
// you: amber, holding up a jacket with the big tag, at the front of the shop
const YOU = { x: -6.4, z: 0.75 };
const youG = new THREE.Group(); scene.add(youG); youG.position.set(YOU.x, 0, YOU.z);
{ const p = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }); p.material = YOU_MAT; p.rotation.y = Math.PI - 0.55; youG.add(p); }
const jacket = new THREE.Group(); scene.add(jacket);
{ const b = new GB(); b.box(0.04, 0.22, 0.04, 0x8A8F96, 0, 0.12, 0); b.box(0.05, 0.05, 0.62, 0x8A8F96, 0, 0.0, 0);
  b.box(0.16, 0.86, 0.66, 0x2F6FB8, 0, -0.45, 0); for (const s of [-1, 1]) b.box(0.15, 0.8, 0.2, 0x2B62A6, 0.0, -0.46, s * 0.42, s * 0.1, 0, 0); b.box(0.17, 0.2, 0.3, 0xE9DFC8, -0.01, -0.06, 0); b.box(0.17, 0.7, 0.03, 0xE9DFC8, -0.02, -0.5, 0);
  jacket.add(b.mesh()); }
const hand = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshLambertMaterial({ color: SKIN[3] })); jacket.add(hand); hand.position.set(0.02, 0.24, 0);
// the hero tag: WAS $200 (crossed out), NOW $80, -60%
const HERO_TX = canvasTex(400, 560, (g, w, h) => { g.fillStyle = '#FBF8F0'; rr_(g, 8, 8, w - 16, h - 16, 34); g.fill(); g.fillStyle = '#CFC6B4'; g.beginPath(); g.arc(w / 2, 52, 18, 0, Math.PI * 2); g.fill();
  g.textAlign = 'center'; g.fillStyle = '#7A7F8A'; g.font = '700 34px Inter, sans-serif'; g.fillText('WAS', w / 2, 118); g.fillStyle = '#3A3F48'; g.font = '800 96px JBM, monospace'; g.fillText('$200', w / 2, 212);
  g.strokeStyle = '#E0342C'; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(84, 182); g.lineTo(316, 174); g.stroke();
  g.fillStyle = '#7A7F8A'; g.font = '700 34px Inter, sans-serif'; g.fillText('NOW', w / 2, 286); g.fillStyle = '#12131C'; g.font = '800 138px JBM, monospace'; g.fillText('$80', w / 2, 412);
  g.fillStyle = '#E0342C'; rr_(g, 30, 446, w - 60, 86, 22); g.fill(); g.fillStyle = '#FFFFFF'; g.font = '800 64px JBM, monospace'; g.fillText('-60%', w / 2, 512); });
const hero = faceX(0.64, 0.9, HERO_TX); hero.rotation.y = 0.35; scene.add(hero);
const heroGlow = glowSprite(0xFFB040, 1.6);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false })); scene.add(youRing); youRing.position.set(YOU.x, 0.05, YOU.z);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 15, 1.3); scene.add(youLight); youLight.position.set(YOU.x - 1.0, 3.4, YOU.z - 0.6);
const shopLight = new THREE.PointLight(0xFFE2B0, 0, 40, 1.2); scene.add(shopLight); shopLight.position.set(4, 6, 0);
// where the jacket hangs: raised on frame 0 (it is already moving), held up again on "jacket"
function jacketPos(t) { const lift = eo(seg(t, -0.6, 0.7)), re = win(t, T.jacket - 0.2, T.b13, 0.35, 0.6);
  return [YOU.x - 0.42, 1.25 + 0.55 * lift + 0.18 * re + 0.03 * Math.sin(t * 2.1), YOU.z - 0.82, 0.08 * Math.sin(t * 1.7) * (1 - lift * 0.5)]; }

// ───────────────────────── camera path (spherical keys around a target; `dn` puts the target that many degrees under the middle of the frame)
const TAGP = () => [YOU.x - 0.5, 1.45, YOU.z - 1.05];
const CAM = [
  { t: 0, tg: [-1.6, 2.4, 0.45], d: 19.5, az: -90.5, el: 17, dn: 1.5 },                                       // frame 0: the whole shop on sale day, you at the front with the jacket
  { t: 1.45, tg: [-2.0, 2.3, 0.45], d: 17.8, az: -89.5, el: 16, dn: 1.5, mv: 1 },
  { t: 1.95, tg: [-2.4, 2.25, 0.45], d: 17.0, az: -89, el: 15.5, dn: 1.5 },
  { t: 2.45, tg: [-6.85, 1.45, -0.3], d: 7.4, az: -72, el: 7, dn: 1.5, mv: 3 },                          // the tag: WAS $200, crossed out
  { t: 3.55, tg: [-6.85, 1.45, -0.3], d: 6.8, az: -70, el: 7, dn: 1.5 },
  { t: 4.25, tg: [SCR.x, SCR.y - 0.6, 0], d: 26, az: -90, el: 3, dn: 6.8, mv: 3 },                    // the turn: the screen flips to a chart
  { t: 5.75, tg: [SCR.x, SCR.y - 0.6, 0], d: 25, az: -90, el: 3, dn: 6.6 },
  { t: 6.45, tg: [-2.4, 2.3, 5.5], d: 13.5, az: -98, el: 6, dn: 2, mv: 3 },                            // "here's why": the two prize wheels
  { t: 8.4, tg: [-2.4, 2.3, 5.5], d: 12.6, az: -97, el: 6, dn: 1 },
  { t: 10.0, tg: [-2.4, 2.2, 5.5], d: 13.0, az: -96, el: 7, dn: -4, mv: 1 },
  { t: T.b6 - 0.05, tg: [-2.4, 2.2, 5.5], d: 12.4, az: -95, el: 7, dn: -4 },
  { t: T.b6 + 0.55, tg: [-6.3, 1.9, 1.0], d: 11.5, az: -72, el: 9, dn: 4, mv: 3 },                    // the ruler rises beside you
  { t: T.b7 - 0.05, tg: [-6.3, 2.0, 1.0], d: 11.0, az: -74, el: 9, dn: 4 },
  { t: T.b7 + 0.75, tg: [SCR.x, SCR.y - 0.6, 0], d: 26, az: -90, el: 3, dn: 6.8, mv: 1 },               // up to the chart: the old high is the crossed-out price
  { t: T.b8, tg: [SCR.x, SCR.y - 0.6, 0], d: 25, az: -90, el: 3, dn: 6.6 },
  { t: T.sale + 0.4, tg: [SCR.x, SCR.y - 0.8, 0.3], d: 23.5, az: -90.5, el: 3, dn: 6.4, mv: 1 },
  { t: T.rehook + 0.55, tg: [SCR.x, SCR.y - 0.3, 0.2], d: 24.9, az: -88.5, el: -8.8, dn: -4, mv: 3 },   // rehook: over your shoulder, looking up at the sale tag
  { t: T.proof - 0.2, tg: [SCR.x, SCR.y - 0.3, 0.2], d: 24.0, az: -88.4, el: -8.6, dn: -4 },
  { t: T.b10 + 0.6, tg: [SCR.x, SCR.y - 0.6, 0], d: 26.5, az: -90, el: 3, dn: 6.8, mv: 3 },           // "it isn't": the whole chart, the fan of falls
  { t: T.b12 - 0.3, tg: [SCR.x, SCR.y - 0.6, 0], d: 25.5, az: -90, el: 3, dn: 6.7 },
  { t: T.b12 + 0.7, tg: [-6.4, 1.6, -0.2], d: 9.5, az: -72, el: 10, dn: 7, mv: 1 },                   // back down to you and your tag
  { t: T.b13 - 0.1, tg: [-6.4, 1.6, -0.2], d: 9.0, az: -74, el: 10, dn: 7 },
  { t: T.b13 + 1.6, tg: [-2.0, 2.2, 0.0], d: 26, az: -84, el: 15, dn: 3, mv: 1 },                     // night: the empty shop, you still holding the tag
  { t: DUR + 0.4, tg: [-2.4, 2.2, 0.2], d: 28, az: -86, el: 16, dn: 3 },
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
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }      // screen positions are written as if there were no banner
const YMIN = SH ? 700 : 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);   // a label pinned to a point in the world (never under the banner or the captions)
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));
const chunks = [];
{
  let clause = []; let si = 0;
  const flush = () => { const n = clause.length; if (!n) return; const k = Math.ceil(n / 3); let i = 0; for (let c = 0; c < k; c++) { const size = Math.ceil((n - i) / (k - c)); chunks.push({ ws: clause.slice(i, i + size) }); i += size; } clause = []; };
  for (const w of TIM.words) { if (w.si !== si) { flush(); si = w.si; } clause.push(w); if (/[.,?!:]$/.test(w.t)) flush(); }
  flush();
  chunks.forEach(c => { c.s = c.ws[0].s - 0.07; c.e = c.ws[c.ws.length - 1].e; });
  chunks[0].s = -1;                                              // the first words are on the cover frame
  chunks.forEach(c => { const f = c.s * 30, j = Math.round(f / 240) * 240; if (j > 0 && f > j - 1 && f <= j) c.s = (j + 0.5) / 30; });   // a caption never switches on the first frame of a 240-frame render segment (qa.py reads a jump there as a bad join)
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
const chip = mk('chip', ''), chipA = mk('chip am', 'the same way · when you trade');
const youTag = mk('tag am', 'you'), reasonTag = mk('tag am', 'the reason you buy?'), saleTag = mk('tag', 'sale · every tag flips');
const wLab = WHEELS.map(w => mk('wnum', String(w.num)));
const study = mk('board bars', '<div class="t">the quiz · what % of UN members are African?</div>' +
  '<div class="br"><span class="w">wheel <b>10</b></span><div class="bar"><i></i></div><span class="g">25%</span></div>' +
  '<div class="br"><span class="w">wheel <b>65</b></span><div class="bar"><i></i></div><span class="g">45%</span></div>' +
  '<div class="d">almost 2×</div><div class="src">median guesses · Tversky &amp; Kahneman, Science, 1974</div>');
const sBars = [...study.querySelectorAll('.bar i')], sG = [...study.querySelectorAll('.g')], sD = study.querySelector('.d');
const rulTop = mk('tag grey', '<s>$200</s> = the ruler'), rulLow = mk('tag am', '$80');
const rehookChip = mk('chip am', 'it feels like proof');
const pair = mk('pair', '<div class="tg"><span>jacket</span><b>-60%</b></div><div class="tg ch"><span>chart</span><b>-60%</b></div><div class="f">what it’s worth: <b>?</b></div>');
const pT = [...pair.querySelectorAll('.tg')], pF = pair.querySelector('.f');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Wheel study: Tversky & Kahneman, Science, 1974 (median guesses 25 and 45). -60%, -90% and -75% are arithmetic.\nThe shop, the tags and the chart are drawn: an illustration, not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.7, 0.01, 0.3), 1);
  // you, the reason you buy, the tags that flip
  putW(youTag, proj(YOU.x, 2.2, YOU.z), Math.max(win(t, -1, T.turn - 0.1, 0.01, 0.2), win(t, T.rehook + 0.5, T.b10 + 0.3, 0.2, 0.2), win(t, T.b6 + 0.5, T.b7 + 0.2, 0.2, 0.2), win(t, T.b12 + 0.6, T.b13 + 0.3, 0.25, 0.3), win(t, T.b13 + 1.4, DUR + 1, 0.3, 0.3)), 1);
  putW(reasonTag, proj(YOU.x - 0.62, 2.25, YOU.z - 1.48), win(t, T.reason, T.turn + 0.1, 0.18, 0.15), pop(t, T.reason));
  putW(saleTag, proj(-0.4, 2.45, -3.4), win(t, T.beat2 + 0.1, 2.15, 0.12, 0.15), pop(t, T.beat2 + 0.1));
  put(chipA, W / 2, 472, win(t, T.trade - 0.05, T.why - 0.1, 0.2, 0.2), pop(t, T.trade - 0.05));                 // the turn, on screen as it is said
  // the wheels: 10 and 65 pop over them as they stop
  WHEELS.forEach((w, i) => putW(wLab[i], proj(-2.4, 3.95, w.z), win(t, w.tStop, T.b6, 0.12, 0.25), pop(t, w.tStop, 0.4) * (1 + 0.12 * win(t, i ? T.g65 : 99, i ? T.g65 + 0.5 : 99, 0.1, 0.3)), 600));
  // the study: the quiz, then the two guesses
  { const o = win(t, T.quiz - 0.05, T.b6 + 0.1, 0.25, 0.25), b1 = eo(seg(t, T.b5 + 0.25, T.b5 + 0.9)), b2 = eo(seg(t, T.g65 + 0.2, T.guessed + 0.45));
    sBars[0].style.width = (25 / 50 * 100 * b1).toFixed(1) + '%'; sBars[1].style.width = (45 / 50 * 100 * b2).toFixed(1) + '%'; sG[0].style.opacity = b1.toFixed(2); sG[1].style.opacity = b2.toFixed(2);
    sD.style.opacity = seg(t, T.twice, T.twice + 0.25).toFixed(2); sD.style.transform = `scale(${(t < T.twice ? 0.8 : 0.82 + 0.18 * back(seg(t, T.twice, T.twice + 0.3))).toFixed(3)})`;
    put(study, W / 2, 1330, o, pop(t, T.quiz - 0.05)); }
  // the ruler
  { const top = proj(RUL.x, RUL.h + 0.35, RUL.z), low = proj(RUL.x, 0.4 * RUL.h, RUL.z);
    putW(rulTop, [top[0] - 90, top[1], top[2]], win(t, T.first + 0.4, T.b7 + 0.4, 0.2, 0.25), pop(t, T.first + 0.4)); putW(rulLow, [low[0] - 95, low[1], low[2]], win(t, T.ruler - 0.2, T.b7 + 0.4, 0.2, 0.25), pop(t, T.ruler - 0.2) * (1 + 0.06 * win(t, T.ruler, T.ruler + 0.3, 0.08, 0.2))); }
  // rehook
  put(rehookChip, W / 2, 412, win(t, T.proof - 0.1, T.isnt + 0.3, 0.18, 0.2), pop(t, T.proof - 0.1));
  // chips: one line that says where we are
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.first + 0.2, T.b7 - 0.1, '$200 sets the ruler · $80 looks 60% off'], [T.old, T.b8 - 0.2, 'old high = crossed-out price'], [T.down, T.proof - 0.3, 'down 60% already'], [T.every, T.b11 - 0.15, 'every fall of 90% · passed -60% first'], [T.three, T.b12 - 0.2, '$40 → $10']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  // the two tags: same number, neither one tells you what it is worth
  { const o = win(t, T.b12 - 0.05, T.b13 - 0.15, 0.25, 0.3);
    pT[0].style.opacity = seg(t, T.b12, T.b12 + 0.25).toFixed(2); pT[1].style.opacity = seg(t, T.chart2 - 0.1, T.chart2 + 0.15).toFixed(2); pF.style.opacity = seg(t, T.worth, T.worth + 0.3).toFixed(2);
    put(pair, W / 2, 1180, o, pop(t, T.b12 - 0.05)); }
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 1000, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  // shoppers
  for (const m of SHOP) { const [x, z, yaw, walk] = shopperAt(m, t); const vis = x > -13.6; m.g.visible = vis; if (!vis) continue;
    m.g.position.set(x, walk ? Math.abs(Math.sin(t * 9 + m.ph)) * 0.08 : 0, z); m.g.rotation.y = yaw; m.g.rotation.z = walk ? -0.05 : 0; m.g.scale.setScalar(c01((x + 13.6) / 0.8)); }
  // tags flip to SALE at beat 2 (a wave from the front of the shop to the back)
  RTAGS.forEach((k, i) => { const f = eio(seg(t, T.beat2 - 0.1 + i * 0.03, T.beat2 + 0.2 + i * 0.03)); k.g.rotation.y = f * Math.PI + 0.06 * Math.sin(t * 2.2 + k.ph); k.g.position.y = (k.big ? 1.75 : 1.25) + 0.12 * Math.sin(Math.PI * f); });
  // you, the jacket, the hero tag
  const [jx, jy, jz, jr] = jacketPos(t); jacket.position.set(jx, jy, jz); jacket.rotation.set(jr, 0.35, 0);
  hero.position.set(jx - 0.2, jy - 0.5, jz - 0.66); hero.rotation.set(0.04 * Math.sin(t * 1.9), 0.31 + 0.05 * Math.sin(t * 1.3), 0.06 * Math.sin(t * 1.6));
  const hg = Math.max(win(t, T.reason, T.turn, 0.15, 0.3), win(t, T.oldp, DUR + 1, 0.2, 0.3)); heroGlow.position.set(jx - 0.35, jy - 0.42, jz - 0.66); heroGlow.material.opacity = 0.55 * hg;
  youRing.scale.setScalar(1.25 + 0.08 * Math.sin(t * 5)); YOU_MAT.emissiveIntensity = 0.12 + 0.5 * night; youLight.intensity = 22 * night; shopLight.intensity = 30 * night;
  // the wheels
  for (const w of WHEELS) w.spin.rotation.x = wheelAngle(w, t);
  // the ruler: up on "first", the amber mark slides down to $80 on "ruler"
  { const up = back(seg(t, T.first - 0.1, T.first + 0.5)), dn_ = 1 - seg(t, T.b8 + 0.5, T.b8 + 1.2); ruler.scale.set(1, Math.max(0.001, up * dn_), 1); ruler.visible = up * dn_ > 0.002;
    rulMark.position.set(-0.1, lerp(RUL.h - 0.06, 0.4 * RUL.h, eio(seg(t, T.ruler - 0.35, T.ruler + 0.35))), 0); }
  // the screen
  drawScreen(t); scrGlow.material.opacity = 0.18 + 0.35 * night;
  setCamera(t);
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
  const boxes = [[WALLX - 0.4, WALLX + 0.4, -13, 13, 0, 12, 'back wall'], [6.6 - 1.2, 6.6 + 1.2, -1.1, 1.1, 0, 1.0, 'table'], [10.4, 12.0, -7.9, -4.1, 0, 1.6, 'till']];
  for (const [x0, x1, z] of RACKS) boxes.push([x0, x1, z - 0.45, z + 0.45, 0, 1.95, 'rack']);
  for (const sd of [-1, 1]) boxes.push([-13.5, 14, sd * 12.6 - 0.9, sd * 12.6 + 0.4, 0, 3.7, 'side wall']);
  for (const w of WHEELS) boxes.push([-2.9, -2.0, w.z - 1.15, w.z + 1.15, 0, 3.5, 'wheel']);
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', flips: RTAGS.map((k, i) => r3(T.beat2 - 0.1 + i * 0.03)), stops: WHEELS.map(w => r3(w.tStop)), ghosts: GHOST.map(g => r3(g.t0)), dots: GHOST.filter(g => g.cx).map(g => r3(g.t0 + 1.25 * (g.cx - XH) / (X90 - XH))),
  rush: SHOP.filter(m => m.t0 > 0 && m.t0 < 5 || m.x0 < -12).map(m => r3(Math.max(0, m.t0 + (-11 - m.x0) / m.v))), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '900 80px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '800 40px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
