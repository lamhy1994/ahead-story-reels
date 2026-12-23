// One Number (episode 90, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a Spanish village street on the morning of the Christmas draw, ten whitewashed houses a side under
// terracotta roofs, strings of lights across the street, a LOTERÍA kiosk on the near corner (you in its queue, amber with a ring) and the
// town hall at the far end with a big screen, a clock and the village Christmas tree. On frame 0 the draw is already rolling on the screen;
// on beat 2 it lands on your number and the whole street comes out cheering. At the turn the screen becomes your crypto wallet, a village
// of coins. "One shop sells every copy of one number": a fan of identical tickets rises over the kiosk (about two hundred); the village
// splits them (the tickets fly to every door); it wins together, or loses together. Then ten coin cards fan out over your head, ten names,
// ten charts; bitcoin has a bad day and all ten turn red and drop at once; they flip over and every back is the same ticket; they slide
// together into one or two. The tickets on the doors fly back into one big ticket over the street. Morning, golden, sunset, dusk.
import * as THREE from 'three';
import { SKIN, rng, GB, M, person, bushTree, lamp, house, kiosk } from './kit.js';

// ───────────────────────── basics
const W = 1080, H = 1920, QP = new URLSearchParams(location.search);
const TIM = window.TIMING;
const S = i => TIM.sentences[i - 1].s, E = i => TIM.sentences[i - 1].e;
const strip = s => s.replace(/[.,?!:“”]/g, '').toLowerCase();
function wt(si, text, nth = 0) { const ws = TIM.words.filter(w => w.si === si && strip(w.t) === strip(text)); if (!ws[nth]) throw new Error('no word ' + si + ' ' + text); return ws[nth].s; }
const DUR = TIM.duration + 1.25; window.DUR = DUR;
const c01 = x => x < 0 ? 0 : x > 1 ? 1 : x, lerp = (a, b, u) => a + (b - a) * u;
const sm = (a, b, x) => { const u = c01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eo = x => 1 - Math.pow(1 - x, 3);
const back = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const seg = (t, a, b) => c01((t - a) / (b - a));
const win = (t, a, b, fi = .25, fo = .25) => Math.min(seg(t, a, a + fi), 1 - seg(t, b, b + fo));
const R = rng(20261290);
const OPEN = Object.assign({ words: 'record', text: 'captions', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
const SH = 0;                                                                          // text = captions: nothing holds the top band

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                         // the draw lands on your number: MATCH, confetti, the street comes out
  richest1: wt(1, 'richest'), lottery1: wt(1, 'lottery'), whole1: wt(1, 'whole'), village1: wt(1, 'village'), win1: wt(1, 'win'), once1: wt(1, 'once'),
  turn: S(2) - 0.05, crypto2: wt(2, 'crypto'), wallet2: wt(2, 'wallet'), village2: wt(2, 'village'),
  b3: S(3) - 0.05, why3: wt(3, 'why'),
  b4: S(4) - 0.05, shop4: wt(4, 'shop'), every4: wt(4, 'every'), copy4: wt(4, 'copy'), number4: wt(4, 'number'), about4: wt(4, 'about'), two4: wt(4, 'two'), hundred4: wt(4, 'hundred'),
  b5: S(5) - 0.05, splits5: wt(5, 'splits'), if5: wt(5, 'if', 0), wins5a: wt(5, 'wins', 0), every5a: wt(5, 'everyone', 0), wins5b: wt(5, 'wins;'), not5: wt(5, 'not'), every5b: wt(5, 'everyone', 1), loses5: wt(5, 'loses'),
  b6: S(6) - 0.05, ten6: wt(6, 'ten'), coins6: wt(6, 'coins'), spread6: wt(6, 'spread'), bets6: wt(6, 'bets'),
  rehook: S(7) - 0.05, names7: wt(7, 'names'), charts7: wt(7, 'charts'), feels7: wt(7, 'feels'), chances7: wt(7, 'chances'),
  b8: S(8) - 0.05, coins8: wt(8, 'coins'), move8: wt(8, 'move'), bitcoin8: wt(8, 'bitcoin'), bad8: wt(8, 'bad'), day8: wt(8, 'day'), hit8: wt(8, 'hit'), all8: wt(8, 'all'),
  b9: S(9) - 0.05, different9: wt(9, 'different'), names9: wt(9, 'names'), same9: wt(9, 'same'), ticket9: wt(9, 'ticket'),
  b10: S(10) - 0.05, ten10: wt(10, 'ten'), closely10: wt(10, 'closely'), add10: wt(10, 'add'), one10: wt(10, 'one'), two10: wt(10, 'two'), bets10: wt(10, 'bets'),
  b11: S(11) - 0.05, two11: wt(11, 'two'), copies11: wt(11, 'copies'), one11a: wt(11, 'one', 1), ticket11: wt(11, 'ticket'), ten11: wt(11, 'ten'), coins11: wt(11, 'coins'), together11: wt(11, 'together'), bet11: wt(11, 'bet'),
  b12: S(12) - 0.05, maybe1: wt(12, 'maybe', 0), never12: wt(12, 'never'), maybe2: wt(12, 'maybe', 1), one12: wt(12, 'one'), ticket12: wt(12, 'ticket'), ten12: wt(12, 'ten'),
  end: E(12),
};
T.use = T.end + 0.3;
T.lock = T.beat2 + 0.07;                                                             // the five digits lock one after another
T.match = T.beat2 + 0.42;                                                            // MATCH! (and the confetti over the street)
T.cheer2 = T.every5a - 0.1;                                                          // "everyone wins": the second burst
T.grey = T.not5 - 0.05;                                                              // "if not": the tickets on the doors go grey, the neighbours go in
T.fan0 = T.every4 - 0.1, T.fan1 = T.hundred4 + 0.15;                                 // the fan of tickets over the kiosk grows (about two hundred)
T.fly = T.splits5 - 0.05;                                                            // the tickets fly from the kiosk to every door
T.cards = T.ten6 - 0.12;                                                             // ten coin cards pop out over your head
T.red = T.bad8 - 0.04;                                                               // bitcoin's bad day: all ten turn red at once and drop
T.flip = T.same9 - 0.12;                                                             // the cards flip: every back is the same ticket
T.merge0 = T.add10 - 0.15, T.merge1 = T.bets10 + 0.1;                                // they slide together into one or two
T.back0 = T.copies11 - 0.2;                                                          // the tickets on the doors fly back into one big ticket
T.oneBet = T.together11 - 0.05;                                                      // the merged card glows: one bet
// the screen: mode switches (a 0.36 s wipe each); none may cross a 240-frame segment join (8, 16, 24, 32, 40 s)
T.mWallet = T.crypto2 - 0.08; T.mCopies = 8.1; T.mSplit = T.b5 - 0.02; T.mBoth = T.if5 - 0.12; T.mCoins = T.b6 - 0.03; T.mFeels = T.rehook + 0.0;
T.mBtc = T.b8 - 0.08; T.mSame = T.b9 + 0.0; T.mBets = T.b10 + 0.0; T.mHit = T.b11 + 0.0; T.mEnd = T.b12 + 0.0;
for (const k of ['mWallet', 'mCopies', 'mSplit', 'mBoth', 'mCoins', 'mFeels', 'mBtc', 'mSame', 'mBets', 'mHit', 'mEnd']) for (const j of [8, 16, 24, 32, 40]) if (T[k] > j - 0.45 && T[k] < j + 0.05) throw new Error('screen wipe ' + k + ' on the ' + j + ' s join');
for (const k in T) if (!Number.isFinite(T[k])) throw new Error('T.' + k + ' is not a number');
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 110, 700);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.5, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
// a crisp winter morning, then golden, sunset and dusk; the sun stands over the near end of the street so the fronts and the screen are lit
const PRE = {
  DAY: P(0x2F8FDA, 0x8CC8EE, 0xF6EBD0, 0xEEE3C8, 0xFFF3DA, 3.3, 0xCFE8FF, 0xD2AE7C, 1.8, 0, 0, 62, 48, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.0, 0xE8D2B0, 0xC08A55, 1.6, 0, 0.1, 72, 24, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.5, 0xA98AC0, 0x8A5A44, 1.3, 0.12, 0.5, 80, 11, 0xFFB060, 50),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.6, 0x5A62B0, 0x3A2A40, 1.2, 0.65, 0.85, 76, 30, 0xFFF4D6, 30),
};
const SKY = [[0, 'DAY'], [T.rehook - 0.3, 'DAY'], [T.rehook + 1.6, 'GOLDEN'], [T.b11 - 0.2, 'GOLDEN'], [T.b11 + 1.8, 'SUNSET'], [T.b12 + 0.6, 'SUNSET'], [T.end + 0.4, 'DUSK'], [DUR + 1, 'DUSK']];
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
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return { cv, g: cv.getContext('2d'), tx }; }
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const ctext = (g, s, x, y, font, col, al = 'center') => { g.font = font; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const orbM = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false, depthWrite: false });
const orb = new THREE.Mesh(new THREE.CircleGeometry(1, 28), orbM); scene.add(orb);
const haloM = new THREE.MeshBasicMaterial({ map: radial('rgba(255,255,255,0.55)', 'rgba(255,255,255,0)'), transparent: true, fog: false, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending });
const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), haloM); scene.add(halo);

// ───────────────────────── the village street: paved from wall to wall along x (z = 0), ten houses a side from x = 0 to x = -30, the kiosk
// on the near corner, a small plaza at the far end with the Christmas tree, and the town hall behind it (its screen faces +x, down the street)
const HW = 3.0, NH = 10, ZF = 5.5, HD = 7;                                          // house width, houses a side, the house fronts at z = ±ZF, house depth
const hx0 = i => -HW / 2 - i * HW;                                                   // centre x of the i-th house from the near end
const SX = -38.9, SY = 11.2, SW = 13.2, SHh = 8.8;                                   // the screen: its face at x = SX, centre height SY, width (along z), height
const KX = 3.4, KZ = -5.7;                                                           // the kiosk on the corner plot (its counter faces down the street, +x)
const TREE = [-33.5, -8.2];                                                          // the village Christmas tree, on the plaza beside the town hall
const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xC9BFA6 })); ground.receiveShadow = true; scene.add(ground);
const wb = new GB(), wbNS = new GB();
wb.box(84, 0.03, 11.0, 0xCDBB98, -12, 0.015, 0);                                    // the street: warm stone from door to door
for (let x = -50; x < 32; x += 2.2) for (let k = -2; k <= 2; k++) wb.box(1.0, 0.035, 2.05, (Math.floor(x / 2.2) + k) & 1 ? 0xD8C7A4 : 0xC4B18C, x + ((k & 1) ? 1.1 : 0), 0.02, k * 2.1);   // paving slabs in a running bond
wb.box(84, 0.05, 0.5, 0xB8A27A, -12, 0.03, 0);                                     // a gutter of darker stone down the middle
for (let i = -6; i < 0; i++) for (let k = -5; k <= 5; k++) wb.box(1.96, 0.05, 1.96, (i + k) & 1 ? 0xE0D2B6 : 0xD2C2A2, -31 + i * 2 + 1, 0.026, k * 2);   // the plaza
// the town hall: warm sandstone, arched windows, the screen frame, a cornice, a clock tower and a bell gable on top
wb.box(6, 19.5, 26, 0xDCC49A, SX - 3.2, 9.75, 0); wb.box(6.4, 0.6, 26.4, 0xF2E6CC, SX - 3.2, 19.6, 0); wb.box(6.6, 0.9, 26.6, 0xC9AE82, SX - 3.2, 0.45, 0);
for (const z of [-11, -8.4, 8.4, 11]) for (const y of [3.0, 6.2, 16.4]) { wb.box(0.12, 1.7, 1.2, 0xFFF4DC, SX - 0.18, y, z); wb.box(0.14, 1.46, 0.96, 0x3A4458, SX - 0.16, y, z); wb.box(0.16, 0.2, 1.3, 0xC9AE82, SX - 0.15, y + 0.95, z); }
wb.box(0.3, SHh + 0.6, SW + 0.6, 0x1E2230, SX - 0.05, SY, 0);
wb.box(4.6, 5.2, 5.4, 0xDCC49A, SX - 3.2, 22.6, 0); wb.box(5.0, 0.4, 5.8, 0xF2E6CC, SX - 3.2, 25.3, 0);
wb.cone(3.6, 2.6, 4, 0xB5553A, SX - 3.2, 26.8, 0, 0, Math.PI / 4, 0); wb.box(0.5, 1.6, 2.2, 0xDCC49A, SX - 3.2, 28.6, 0); wb.ball(0.45, 0, 0xC9A04A, SX - 3.0, 28.4, 0);
wb.box(0.5, 1.1, 5.2, 0x2A2E36, SX + 0.1, 0.55, 0); for (const z of [-1.5, 1.5]) wb.box(0.12, 2.6, 0.12, 0x8A8F96, SX + 0.2, 1.3, z);  // a bench under the screen
// trees and lamps along the walls
{ const tr = rng(90011);
  for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) { const b = bushTree(3.8 + tr() * 0.8, tr); b.position.set(-6.0 - i * 7.0 + (sd > 0 ? 3.5 : 0), 0, sd * 4.75); b.scale.setScalar(0.75); scene.add(b); }
  for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) { const l = lamp(5.0); l.position.set(-9.0 - i * 7.0 + (sd > 0 ? 3.5 : 0), 0, sd * 4.6); l.rotation.y = sd > 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(l); } }
// the houses: whitewash and warm ochres under terracotta roofs, balconies on the upper windows (windows recorded for the dusk lights)
const HCOL = [0xF4EEE2, 0xEBD7AE, 0xF1E6D0, 0xE3B873, 0xF6F1E6, 0xDDA27A, 0xEFE0C0, 0xF3EBDA, 0xE6C38A, 0xEADCC6];
const ROOF = [0xB5553A, 0xA34B33, 0xC2643F];
const HOUSES = [];
{ const tr = rng(90021);
  for (const sd of [-1, 1]) for (let i = 0; i < NH; i++) {
    const h = 6.4 + tr() * 1.4, col = HCOL[(i * 3 + (sd > 0 ? 5 : 0)) % 10];
    const m = house(HW - 0.06, h, HD, { color: col, rand: tr, front: 1, roof: ROOF[i % 3], trim: 0xFFFFFF, chim: 0xE8DCC8, door: [0x5A3420, 0x2F5A3A, 0x6B2A2A, 0x3A4A6A][(i + (sd > 0 ? 2 : 0)) % 4] });
    m.position.set(hx0(i), 0, sd * (ZF + HD / 2)); m.rotation.y = sd > 0 ? Math.PI : 0; scene.add(m);
    HOUSES.push({ i, sd, x: hx0(i), h, m, door: [hx0(i), sd * (ZF + 0.6)] });
  } }
// balconies: a slab and dark iron rails in front of every upper window (in world space, on the street side)
{ const bb = new GB(); for (const h of HOUSES) for (const w of h.m.userData.win) { if (w[1] < 4) continue;
    const x = h.x + (h.sd > 0 ? -w[0] : w[0]), z = h.sd * (ZF - 0.31), zr = h.sd * (ZF - 0.6), y = w[1] - 0.62;
    bb.box(1.0, 0.1, 0.62, 0xEDE4D2, x, y, z); bb.box(1.0, 0.06, 0.06, 0x23262E, x, y + 0.55, zr);
    for (const dx of [-0.45, -0.15, 0.15, 0.45]) bb.box(0.04, 0.55, 0.04, 0x23262E, x + dx, y + 0.28, zr); }
  scene.add(bb.mesh()); }
// the end walls of the two corner houses face the camera: windows, a side door and a bar's awning
{ const eb = new GB(); for (const sd of [-1, 1]) { const zc = sd * (ZF + HD / 2);
    for (const dz of [-2.2, 0, 2.2]) for (const y of [2.8, 4.6]) { eb.box(0.1, 1.1, 0.8, 0xFFFFFF, 0.02, y, zc + dz); eb.box(0.12, 0.9, 0.6, 0x2B3140, 0.03, y, zc + dz); }
    eb.box(0.1, 1.9, 1.0, 0x5A3420, 0.03, 0.95, zc + sd * 2.6); eb.box(0.5, 0.12, 4.6, sd < 0 ? 0x2F6FB8 : 0x3E6B5A, 0.3, 2.05, zc - sd * 0.6); }
  scene.add(eb.mesh()); }
// the Christmas tree on the plaza
{ const tb = new GB(), [tx, tz] = TREE, tr = rng(90031);
  tb.cyl(0.35, 0.45, 1.4, 6, 0x6B4A2E, tx, 0.7, tz); tb.cyl(1.4, 1.6, 0.6, 8, 0x8A5A3A, tx, 0.3, tz);
  [[3.4, 3.0, 2.6], [2.7, 2.8, 4.4], [2.0, 2.5, 6.0], [1.2, 2.0, 7.4]].forEach(([r, h, y]) => tb.cone(r, h, 8, 0x2F7A45, tx, y, tz));
  for (let k = 0; k < 26; k++) { const y = 2.0 + tr() * 6.0, rr = (8.8 - y) * 0.36 + 0.1, a = tr() * 6.28; tb.ball(0.2, 0, [0xE8414A, 0xF7A600, 0x3B9BE0, 0xFFF4D6][k % 4], tx + Math.cos(a) * rr, y, tz + Math.sin(a) * rr); }
  tb.ball(0.55, 1, 0xFFD23A, tx, 9.0, tz); scene.add(tb.mesh()); }
// the kiosk on the near corner, a LOTERÍA sign on its roof
const kio = kiosk(); kio.position.set(KX, 0, KZ); scene.add(kio);
const KSIGN = canvasTex(512, 128);
{ const g = KSIGN.g; g.fillStyle = '#C8423A'; rrect(g, 0, 0, 512, 128, 24); g.fill(); g.strokeStyle = '#FFE7A8'; g.lineWidth = 8; rrect(g, 8, 8, 496, 112, 18); g.stroke(); ctext(g, 'LOTERÍA', 256, 68, '900 74px Figtree', '#FFF4D6'); KSIGN.tx.needsUpdate = true; }
const ksign = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 0.8), new THREE.MeshBasicMaterial({ map: KSIGN.tx, toneMapped: false })); ksign.position.set(KX + 1.58, 3.45, KZ); ksign.rotation.y = Math.PI / 2; scene.add(ksign);
const wbm = wb.mesh(); scene.add(wbm); const wbnm = wbNS.mesh(); wbnm.castShadow = false; scene.add(wbnm);
// the clock on the tower, facing down the street
{ const cl = canvasTex(256, 256), g = cl.g; g.fillStyle = '#FFF8E6'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = '#3A2A1E'; g.lineWidth = 10; g.stroke();
  for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; g.fillStyle = '#3A2A1E'; g.fillRect(128 + Math.sin(a) * 96 - 4, 128 - Math.cos(a) * 96 - 10, 8, 20); }
  g.strokeStyle = '#1C1300'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 58); g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(178, 140); g.stroke(); cl.tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CircleGeometry(1.7, 32), new THREE.MeshBasicMaterial({ map: cl.tx, toneMapped: false })); m.rotation.y = Math.PI / 2; m.position.set(SX - 0.85, 22.8, 0); scene.add(m); }
// strings of lights across the street (instanced bulbs; they glow at dusk)
const BULBS = []; for (const x of [-4.5, -10.5, -16.5, -22.5, -28.5]) for (let k = 0; k <= 16; k++) { const u = k / 16, z = lerp(-ZF + 0.2, ZF - 0.2, u), y = 6.4 - 1.1 * Math.sin(Math.PI * u); BULBS.push([x + Math.sin(u * 9) * 0.08, y, z, k]); }
const bulbM = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, toneMapped: false, transparent: true });
const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 6, 4), bulbM, BULBS.length); bulbs.frustumCulled = false;
{ const m4 = new THREE.Matrix4(), cols = [0xFFE2A0, 0xFF8A70, 0x9FD6FF, 0xFFD23A]; BULBS.forEach((b, i) => { bulbs.setMatrixAt(i, m4.makeTranslation(b[0], b[1], b[2])); bulbs.setColorAt(i, new THREE.Color(cols[b[3] % 4])); }); }
scene.add(bulbs);
{ const lb = new GB(); for (const x of [-4.5, -10.5, -16.5, -22.5, -28.5]) for (let k = 0; k < 16; k++) { const u0 = k / 16, u1 = (k + 1) / 16, z0 = lerp(-ZF + 0.2, ZF - 0.2, u0), z1 = lerp(-ZF + 0.2, ZF - 0.2, u1), y0 = 6.4 - 1.1 * Math.sin(Math.PI * u0), y1 = 6.4 - 1.1 * Math.sin(Math.PI * u1);
    const len = Math.hypot(z1 - z0, y1 - y0); lb.box(0.025, 0.025, len, 0x2A2A2A, x, (y0 + y1) / 2, (z0 + z1) / 2, Math.atan2(y1 - y0, z1 - z0) * -1, 0, 0); }
  const m = lb.mesh(); m.castShadow = false; scene.add(m); }

// ───────────────────────── the screen (MeshBasic: it reads the same in every light)
const CW = 1200, CHT = 800;
const SCR = canvasTex(CW, CHT), g = SCR.g;
const scrM = new THREE.MeshBasicMaterial({ map: SCR.tx, toneMapped: false, fog: false });
const scrP = new THREE.Mesh(new THREE.PlaneGeometry(SW, SHh), scrM); scrP.rotation.y = Math.PI / 2; scrP.position.set(SX + 0.12, SY, 0); scene.add(scrP);
const scrGlow = new THREE.PointLight(0xBFD8FF, 0, 18, 1.4); scrGlow.position.set(SX + 4, SY, 0); scene.add(scrGlow);
const NAVY = '#0B1024', AMBER = '#F7A600', REDC = '#FF5A4E', GRNC = '#3BE08E', CREAM = '#FFF4D6';
const NUM = ['2', '7', '3', '1', '5'];                                                // the village's number (an illustration, not a real draw)
const line = (x0, y0, x1, y1) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));
function pill(s, x, y, font, fg, bgc, padX = 26, hgt = 64) { g.font = font; const w = g.measureText(s).width + padX * 2; g.fillStyle = bgc; rrect(g, x - w / 2, y - hgt / 2, w, hgt, hgt / 2); g.fill(); ctext(g, s, x, y + 2, font, fg); return w; }
function popPill(t, t0, s, x, y, font, fg, bgc, padX, hgt, rot = 0) { const p = pop(t, t0); if (p <= 0.01) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(p, p); pill(s, 0, 0, font, fg, bgc, padX, hgt); g.restore(); }
function bgFest() { const gr = g.createLinearGradient(0, 0, 0, CHT); gr.addColorStop(0, '#B3202E'); gr.addColorStop(1, '#5E0E1C'); g.fillStyle = gr; g.fillRect(0, 0, CW, CHT);
  g.fillStyle = 'rgba(255,214,120,0.08)'; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(CW / 2, CHT * 1.15); g.arc(CW / 2, CHT * 1.15, 1400, -Math.PI + i * Math.PI / 14, -Math.PI + (i + 0.5) * Math.PI / 14); g.closePath(); g.fill(); } }
function bgNavy() { g.fillStyle = NAVY; g.fillRect(0, 0, CW, CHT); g.strokeStyle = 'rgba(120,150,220,0.08)'; g.lineWidth = 2; for (let x = 40; x < CW; x += 80) line(x, 0, x, CHT); for (let y = 40; y < CHT; y += 80) line(0, y, CW, y); }
function digitBox(x, y, d, lockU) { g.fillStyle = '#FFF8E6'; rrect(g, x - 82, y - 108, 164, 216, 22); g.fill(); g.strokeStyle = lockU > 0 ? AMBER : 'rgba(0,0,0,0.25)'; g.lineWidth = 8; rrect(g, x - 82, y - 108, 164, 216, 22); g.stroke(); ctext(g, d, x, y + 8, '800 150px JBM', '#1C1300'); }
function ticketIcon(x, y, w, h, grey = false) { g.fillStyle = grey ? '#9AA0AA' : '#FFF4D6'; rrect(g, x - w / 2, y - h / 2, w, h, Math.max(6, h * 0.1)); g.fill(); g.fillStyle = grey ? '#6A7080' : '#C8423A'; g.fillRect(x - w / 2, y - h / 2 + h * 0.1, w, h * 0.22);
  ctext(g, 'LOTERÍA', x, y - h / 2 + h * 0.21, `900 ${Math.round(h * 0.15)}px Figtree`, '#FFF4D6'); ctext(g, NUM.join(''), x, y + h * 0.2, `800 ${Math.round(h * 0.3)}px JBM`, grey ? '#3A3E48' : '#1C1300'); }
function coinIcon(x, y, r, col = null) { const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); gr.addColorStop(0, col ? col[0] : '#FFE58A'); gr.addColorStop(1, col ? col[1] : '#D89A14'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = col ? col[2] : '#A86E06'; g.lineWidth = r * 0.1; g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = r * 0.06; g.beginPath(); g.arc(x, y, r * 0.72, 0, 7); g.stroke(); }
function houseTile(x, y, s, fill) { g.fillStyle = fill; g.fillRect(x - s * 0.45, y - s * 0.2, s * 0.9, s * 0.7); g.beginPath(); g.moveTo(x - s * 0.55, y - s * 0.18); g.lineTo(x, y - s * 0.62); g.lineTo(x + s * 0.55, y - s * 0.18); g.closePath(); g.fill(); }
const LET = 'ABCDEFGHIJ';
const SPARKS = Array.from({ length: 10 }, (_, k) => { const rr = rng(90100 + k), w = [0]; for (let i = 0; i < 22; i++) w.push(w[i] + (rr() - 0.5) * 1.0); return w; });
function spark(w, x, y, ww, hh, col, lw, drop = 0) { const lo = Math.min(...w) - 0.3 - drop, hi = Math.max(...w) + 0.3; const X = i => x + ww * i / (w.length - 1), Y = v => y + hh * (hi - v) / (hi - lo);
  g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); g.moveTo(X(0), Y(w[0])); for (let i = 1; i < w.length; i++) g.lineTo(X(i), Y(w[i] - (i >= w.length - 4 ? drop * (i - (w.length - 4)) / 3 : 0))); g.stroke(); }
// ten coin tiles on the screen: state 'coin' | 'red' | 'ticket'
function coinTiles(t, state, opt = {}) {
  const conv = opt.conv || 0;
  for (let k = 0; k < 10; k++) { const col = k % 5, row = Math.floor(k / 5); let x = 150 + col * 225, y = 330 + row * 230;
    if (conv > 0) { x = lerp(x, CW / 2 + (k & 1 ? 26 : -26), eio(conv)); y = lerp(y, 420 + (k & 1 ? 14 : -14), eio(conv)); }
    const hl = opt.hl != null && opt.hl === k;
    g.fillStyle = state === 'red' ? 'rgba(255,90,78,0.20)' : state === 'ticket' ? 'rgba(255,244,214,0.10)' : hl ? 'rgba(247,166,0,0.28)' : 'rgba(255,255,255,0.07)'; rrect(g, x - 100, y - 100, 200, 200, 22); g.fill();
    g.strokeStyle = state === 'red' ? REDC : hl ? AMBER : 'rgba(255,255,255,0.22)'; g.lineWidth = 5; rrect(g, x - 100, y - 100, 200, 200, 22); g.stroke();
    if (state === 'ticket') { ticketIcon(x, y, 170, 108); continue; }
    coinIcon(x - 52, y - 54, 30, state === 'red' ? ['#FF9A90', '#C8302A', '#8A1A14'] : null); ctext(g, 'COIN ' + LET[k], x + 22, y - 54, '800 30px Figtree', '#FFFFFF');
    if (state === 'btc') spark(BTCW, x - 84, y - 18, 168, 80, '#FFD23A', 6, 0); else
    spark(SPARKS[k], x - 84, y - 18, 168, 80, state === 'red' ? REDC : (SPARKS[k][22] >= SPARKS[k][11] ? GRNC : '#FF9A90'), 6, state === 'red' ? 2.4 : 0);
    if (state === 'red') ctext(g, '−' + (7 + (k * 7) % 6) + '%', x, y + 78, '900 38px JBM', REDC); }
}

function drawDraw(t) {                                                              // the Christmas draw rolls; on beat 2 it lands on the number: MATCH
  bgFest(); ctext(g, 'CHRISTMAS DRAW', CW / 2, 110, '900 96px Figtree', CREAM);
  for (let k = 0; k < 5; k++) { const lk = T.lock + k * 0.08, d = t >= lk ? NUM[k] : String(Math.floor(((t * 23 + k * 3.7) % 10 + 10) % 10)); digitBox(170 + k * 215, 380, d, t >= lk ? 1 : 0); }
  if (t >= T.match) { popPill(t, T.match, 'MATCH!', CW / 2, 640, '900 100px Figtree', '#06281A', GRNC, 50, 150, -0.04);
    for (let i = 0; i < 50; i++) { const ph = (i * 0.618) % 1, x = (i * 97) % CW, y = ((t - T.match) * 300 + ph * CHT) % CHT; g.fillStyle = ['#FFD23A', '#FFF4D6', '#3BE08E', '#9FD6FF'][i % 4]; g.save(); g.translate(x, y); g.rotate(t * 3 + i); g.fillRect(-10, -6, 20, 12); g.restore(); } }
}
function drawWallet(t) {                                                            // the turn: your crypto wallet is a village of coins
  bgNavy(); ctext(g, 'YOUR CRYPTO WALLET', CW / 2, 100, '900 78px Figtree', '#FFFFFF');
  const u = eo(seg(t, T.mWallet, T.mWallet + 0.6));
  for (let k = 0; k < 10; k++) { const col = k % 5, row = Math.floor(k / 5), x = 190 + col * 205, y = 330 + row * 200, a = c01(u * 1.6 - k * 0.06);
    g.globalAlpha = a; houseTile(x, y, 150, 'rgba(255,244,214,0.16)'); coinIcon(x, y + 18, 40); g.globalAlpha = 1; }
  const v = seg(t, T.village2 - 0.08, T.village2 + 0.25), w = pop(t, T.why3 - 0.05);
  if (v > 0 && w <= 0) { g.globalAlpha = v; pill('= A VILLAGE', CW / 2, 700, '900 66px Figtree', '#1C1300', AMBER, 36, 100); g.globalAlpha = 1; }
  if (w > 0) { g.save(); g.translate(CW / 2, 700); g.scale(w, w); pill('WHY?', 0, 0, '900 76px Figtree', '#FFFFFF', REDC, 44, 112); g.restore(); }
}
function drawCopies(t) {                                                            // one shop sells every copy of one number: about two hundred
  bgFest(); ctext(g, 'ONE NUMBER', CW / 2, 90, '900 80px Figtree', CREAM);
  const n = Math.round(1 + 199 * eio(seg(t, T.every4, T.hundred4 + 0.2)));
  const k = Math.min(22, Math.floor(n / 9));
  for (let i = k; i >= 0; i--) ticketIcon(CW / 2 - i * 14 + 20 * Math.sin(i), 380 - i * 7, 420, 250);
  ctext(g, '× ' + n, 1000, 410, '900 90px JBM', '#FFD23A');
  if (t > T.hundred4 - 0.1) popPill(t, T.hundred4 - 0.1, 'ABOUT 200 COPIES', CW / 2, 690, '900 62px Figtree', '#1C1300', AMBER, 36, 100);
  else if (t > T.shop4) { g.globalAlpha = seg(t, T.shop4, T.shop4 + 0.3); pill('ONE SHOP', CW / 2, 690, '900 62px Figtree', '#FFFFFF', 'rgba(0,0,0,0.35)', 36, 100); g.globalAlpha = 1; }
}
const SPL = [['WORK', 230], ['BAR', 600], ['HOME', 970]];
function drawSplit(t) {                                                             // the village splits them: work, the bar, home
  bgFest(); ctext(g, 'THE VILLAGE SPLITS THEM', CW / 2, 90, '900 72px Figtree', CREAM);
  ticketIcon(CW / 2, 250, 300, 180);
  SPL.forEach(([s, x], j) => { const a = seg(t, T.splits5 + 0.05 + j * 0.18, T.splits5 + 0.5 + j * 0.18);
    for (let p = 0; p < 4; p++) { const u = eio(c01(a * 1.3 - p * 0.1)); if (u <= 0) continue; ticketIcon(lerp(CW / 2, x + (p - 1.5) * 34, u), lerp(250, 520 - p * 10, u), 120, 72); }
    g.globalAlpha = a; ctext(g, s, x, 660, '900 64px Figtree', '#FFFFFF'); g.globalAlpha = 1; });
}
function drawBoth(t) {                                                              // if it wins, everyone wins; if not, everyone loses
  const lose = t >= T.not5 - 0.05; bgNavy();
  ctext(g, lose ? 'IF NOT…' : 'IF IT WINS…', CW / 2, 96, '900 76px Figtree', '#FFFFFF');
  const a = lose ? seg(t, T.every5b - 0.1, T.every5b + 0.3) : seg(t, T.every5a - 0.1, T.every5a + 0.3);
  for (let k = 0; k < 20; k++) { const col = k % 10, row = Math.floor(k / 10), x = 120 + col * 107, y = 300 + row * 150;
    const lit = a > (k % 10) * 0.06; houseTile(x, y, 86, lit ? (lose ? '#5A6070' : GRNC) : 'rgba(255,244,214,0.3)'); }
}
function drawCoins(t) {                                                             // you buy ten coins to spread your bets
  bgNavy(); ctext(g, 'YOUR 10 COINS', CW / 2, 96, '900 76px Figtree', '#FFFFFF');
  coinTiles(t, 'coin');
  if (t > T.spread6 - 0.05) popPill(t, T.spread6 - 0.05, 'SPREAD OUT', CW / 2, 730, '900 54px Figtree', '#1C1300', AMBER, 32, 86);
}
function drawFeels(t) {                                                             // rehook: ten names, ten charts: it feels like ten chances
  bgNavy(); ctext(g, '10 NAMES · 10 CHARTS', CW / 2, 96, '900 70px Figtree', '#FFFFFF');
  const hl = Math.floor(c01((t - T.names7) / (T.feels7 - T.names7)) * 10); coinTiles(t, 'coin', { hl: t < T.feels7 ? hl : null });
  if (t > T.chances7 - 0.1) popPill(t, T.chances7 - 0.1, '= 10 CHANCES?', CW / 2, 730, '900 58px Figtree', '#1C1300', AMBER, 32, 90);
}
const BTCW = (() => { const rr = rng(90200), w = [0]; for (let i = 0; i < 40; i++) w.push(w[i] + (rr() - 0.45) * 0.6); return w; })();
function drawBtc(t) {                                                               // most coins move with bitcoin: one bad day hits them all
  bgNavy(); ctext(g, 'BITCOIN', 120, 70, '900 56px Figtree', '#FFD23A', 'left');
  const d = eo(seg(t, T.bad8, T.day8 + 0.3)), w = BTCW.slice(); for (let i = 34; i < w.length; i++) w[i] -= d * 3.2 * (i - 33) / 7;
  const lo = Math.min(...BTCW) - 3.6, hi = Math.max(...BTCW) + 0.4, X = i => 120 + 960 * i / (w.length - 1), Y = v => 110 + 120 * (hi - v) / (hi - lo);
  g.strokeStyle = d > 0.05 ? REDC : '#FFD23A'; g.lineWidth = 8; g.lineJoin = 'round'; g.beginPath(); w.forEach((v, i) => i ? g.lineTo(X(i), Y(v)) : g.moveTo(X(i), Y(v))); g.stroke();
  if (d > 0.3) ctext(g, 'BAD DAY', 1080, 70, '900 50px Figtree', REDC, 'right');
  const red = t >= T.bad8 + 0.1; g.save(); g.translate(0, 70); g.scale(1, 0.86); coinTiles(t, red ? 'red' : t >= T.move8 - 0.1 ? 'btc' : 'coin'); g.restore();
  if (t > T.all8 - 0.05) popPill(t, T.all8 - 0.05, 'ALL OF THEM', CW / 2, 745, '900 56px Figtree', '#FFFFFF', REDC, 34, 88);
}
function drawSame(t) {                                                              // different names, same ticket
  bgNavy(); const s = t >= T.same9 - 0.05;
  ctext(g, s ? 'SAME TICKET' : 'DIFFERENT NAMES', CW / 2, 96, '900 76px Figtree', s ? '#FFD23A' : '#FFFFFF');
  coinTiles(t, s ? 'ticket' : 'coin');
}
function drawBets(t) {                                                              // ten coins that move this closely add up to one or two bets
  bgNavy(); ctext(g, '10 COINS THAT MOVE TOGETHER', CW / 2, 96, '900 60px Figtree', '#FFFFFF');
  const c = seg(t, T.merge0, T.merge1); coinTiles(t, 'coin', { conv: c });
  if (t > T.one10 - 0.1) popPill(t, T.one10 - 0.1, '1–2 BETS', CW / 2, 690, '900 84px Figtree', '#1C1300', AMBER, 44, 128);
}
function drawHit(t) {                                                               // two hundred copies -> one ticket; ten coins -> one bet
  bgNavy(); const a = seg(t, T.two11 - 0.1, T.two11 + 0.25), b = seg(t, T.ten11 - 0.1, T.ten11 + 0.25);
  g.globalAlpha = a; ctext(g, '200 COPIES', 300, 220, '900 76px Figtree', '#FFFFFF'); ctext(g, '→', 610, 220, '900 80px Figtree', '#FFD27A'); ticketIcon(890, 220, 260, 156); g.globalAlpha = 1;
  if (t > T.ticket11 - 0.1) { g.globalAlpha = a; pill('1 TICKET', 890, 340, '900 44px Figtree', '#1C1300', AMBER, 26, 70); g.globalAlpha = 1; }
  if (b > 0) { g.globalAlpha = b; ctext(g, '10 COINS', 300, 540, '900 76px Figtree', '#FFFFFF'); ctext(g, '→', 610, 540, '900 80px Figtree', '#FFD27A'); coinIcon(890, 540, 90);
    if (t > T.bet11 - 0.1) pill('1 BET', 890, 680, '900 44px Figtree', '#1C1300', AMBER, 26, 70); g.globalAlpha = 1; }
}
function drawEnd(t) { bgFest(); ctext(g, 'CHRISTMAS DRAW', CW / 2, 110, '900 96px Figtree', CREAM); for (let k = 0; k < 5; k++) digitBox(170 + k * 215, 380, NUM[k], 1); ctext(g, 'ONE NUMBER · ONE TICKET', CW / 2, 640, '900 64px Figtree', AMBER); }
const MODES = [[-99, 'draw'], [T.mWallet, 'wallet'], [T.mCopies, 'copies'], [T.mSplit, 'split'], [T.mBoth, 'both'], [T.mCoins, 'coins'], [T.mFeels, 'feels'], [T.mBtc, 'btc'], [T.mSame, 'same'], [T.mBets, 'bets'], [T.mHit, 'hit'], [T.mEnd, 'end']];
const DRAW = { draw: drawDraw, wallet: drawWallet, copies: drawCopies, split: drawSplit, both: drawBoth, coins: drawCoins, feels: drawFeels, btc: drawBtc, same: drawSame, bets: drawBets, hit: drawHit, end: drawEnd };
const WIPE = 0.36;
function drawScreen(t) {
  let i = 0; while (i < MODES.length - 1 && t >= MODES[i + 1][0]) i++;
  const [t0, m] = MODES[i], u = seg(t, t0, t0 + WIPE);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  if (i > 0 && u < 1) { DRAW[MODES[i - 1][1]](t0); const x = CW * eio(u); g.save(); g.beginPath(); g.rect(0, 0, x, CHT); g.clip(); DRAW[m](t); g.restore(); g.fillStyle = 'rgba(255,240,200,0.9)'; g.fillRect(x - 6, 0, 12, CHT); }
  else DRAW[m](t);
  SCR.tx.needsUpdate = true;
}

// ───────────────────────── tickets in the world: the fan over the kiosk, the flight to every door, the flight back into one big ticket
const TK = (grey) => { const c = canvasTex(256, 160), gg = c.g; gg.fillStyle = grey ? '#A9AEB8' : '#FFF4D6'; rrect(gg, 0, 0, 256, 160, 16); gg.fill(); gg.fillStyle = grey ? '#6A7080' : '#C8423A'; gg.fillRect(0, 16, 256, 36);
  ctext(gg, 'LOTERÍA', 128, 35, '900 26px Figtree', '#FFF4D6'); ctext(gg, NUM.join(''), 128, 104, '800 62px JBM', grey ? '#3A3E48' : '#1C1300'); c.tx.needsUpdate = true; return c.tx; };
const TK_TX = TK(false), TK_GREY = TK(true);
const NT = 24, FAN = [];
const DOORS = HOUSES.map(h => [h.x + (h.i % 2 ? 0.55 : -0.55), 2.55, h.sd * (ZF - 0.2)]);
const BIG_AT = [-12, 7.6, 0];
for (let k = 0; k < NT; k++) { const mat = new THREE.SpriteMaterial({ map: TK_TX, transparent: true, depthWrite: false }); const s = new THREE.Sprite(mat); s.visible = false; scene.add(s);
  const a = lerp(-1.3, 1.3, k / (NT - 1)), fanP = [KX + 1.9 + 0.012 * k, 4.3 + 2.1 * Math.cos(a), KZ - 2.4 * Math.sin(a)];
  const door = k < 20 ? DOORS[k] : [KX + 1.6, 3.2, KZ + (k - 21.5) * 0.5];
  FAN.push({ s, mat, k, fanP, door, tIn: lerp(T.fan0, T.fan1 - 0.15, Math.pow(k / (NT - 1), 0.8)), tFly: T.fly + (k % 10) * 0.07 + (k >= 10 ? 0.035 : 0), tBack: T.back0 + (k % 10) * 0.05 + (k >= 10 ? 0.025 : 0) }); }
const bigTk = new THREE.Sprite(new THREE.SpriteMaterial({ map: TK_TX, transparent: true, depthWrite: false })); bigTk.visible = false; scene.add(bigTk);
function updateTickets(t) {
  FAN.forEach(f => { const s = f.s; if (t < f.tIn) { s.visible = false; return; }
    let p, sc = 0.95;
    if (t < f.tFly) { const u = back(seg(t, f.tIn, f.tIn + 0.3)); p = f.fanP.slice(); p[1] += 0.04 * Math.sin(t * 3 + f.k); sc *= Math.max(0.001, u); }
    else if (t < f.tBack) { const u = seg(t, f.tFly, f.tFly + 1.15), e = eio(u); p = [lerp(f.fanP[0], f.door[0], e), lerp(f.fanP[1], f.door[1], e) + 3.2 * Math.sin(Math.PI * u), lerp(f.fanP[2], f.door[2], e)]; sc = lerp(0.95, 0.95, e); }
    else { const u = seg(t, f.tBack, f.tBack + 1.0), e = eio(u); p = [lerp(f.door[0], BIG_AT[0], e), lerp(f.door[1], BIG_AT[1], e) + 2.2 * Math.sin(Math.PI * u), lerp(f.door[2], BIG_AT[2], e)]; sc = lerp(0.95, 0.5, e); if (u >= 1) { s.visible = false; return; } }
    s.visible = true; s.position.set(p[0], p[1], p[2]); s.scale.set(sc, sc * 0.62, 1);
    const grey = t > T.grey + 0.02 * (f.k % 10) && t < T.back0; f.mat.map = grey ? TK_GREY : TK_TX; });
  const bu = seg(t, T.back0 + 0.9, T.back0 + 1.4); bigTk.visible = t > T.back0 + 0.9 && t < T.b12 + 0.8; if (bigTk.visible) { const sc = 6.2 * back(bu) * (1 - 0.04 * Math.sin(t * 2)) * (1 - eio(seg(t, T.b12 + 0.2, T.b12 + 0.8))); bigTk.position.set(BIG_AT[0], BIG_AT[1] + 0.1 * Math.sin(t * 1.6), BIG_AT[2]); bigTk.scale.set(sc, sc * 0.62, 1); }
}

// ───────────────────────── ten coin cards over your head (S6 on): coin + name + chart; red on bitcoin's bad day; the same ticket on the back
const YOU0 = [KX + 2.55, KZ];
const CARDW = 256, CARDH = 320;
function drawCard(c, st) {
  if (c.last === st) return; c.last = st; const gg = c.c.g, k = c.k; gg.clearRect(0, 0, CARDW, CARDH);
  const red = st === 'red', tick = st === 'ticket';
  gg.fillStyle = tick ? '#FFF4D6' : red ? '#3A0E12' : '#0B1024'; rrect(gg, 6, 6, CARDW - 12, CARDH - 12, 26); gg.fill();
  gg.strokeStyle = tick ? '#C8423A' : red ? '#FF5A4E' : '#F7A600'; gg.lineWidth = 8; rrect(gg, 6, 6, CARDW - 12, CARDH - 12, 26); gg.stroke();
  if (tick) { gg.fillStyle = '#C8423A'; gg.fillRect(6, 40, CARDW - 12, 56); ctext(gg, 'LOTERÍA', 128, 69, '900 36px Figtree', '#FFF4D6'); ctext(gg, NUM.join(''), 128, 190, '800 64px JBM', '#1C1300'); ctext(gg, 'COIN ' + LET[k], 128, 270, '700 28px Figtree', '#8A6A4A'); c.c.tx.needsUpdate = true; return; }
  const gr = gg.createRadialGradient(110, 74, 6, 128, 86, 48); gr.addColorStop(0, red ? '#FF9A90' : '#FFE58A'); gr.addColorStop(1, red ? '#C8302A' : '#D89A14'); gg.fillStyle = gr; gg.beginPath(); gg.arc(128, 86, 48, 0, 7); gg.fill();
  ctext(gg, 'COIN ' + LET[k], 128, 166, '900 40px Figtree', '#FFFFFF');
  const w = SPARKS[k], lo = Math.min(...w) - 0.3 - (red ? 2.4 : 0), hi = Math.max(...w) + 0.3, up = w[22] >= w[11];
  gg.strokeStyle = red ? '#FF5A4E' : up ? '#3BE08E' : '#FF9A90'; gg.lineWidth = 7; gg.lineJoin = 'round'; gg.beginPath();
  w.forEach((v, i) => { const x = 28 + 200 * i / 22, y = 200 + 80 * (hi - (v - (red && i >= 18 ? 2.4 * (i - 18) / 4 : 0))) / (hi - lo); i ? gg.lineTo(x, y) : gg.moveTo(x, y); }); gg.stroke();
  if (red) ctext(gg, '−' + (7 + (k * 7) % 6) + '%', 128, 296, '900 34px JBM', '#FF5A4E');
  c.c.tx.needsUpdate = true;
}
const CARDS = Array.from({ length: 10 }, (_, k) => { const c = canvasTex(CARDW, CARDH); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: c.tx, transparent: true, depthWrite: false })); s.visible = false; s.renderOrder = 3; scene.add(s); return { k, c, s, last: '' }; });
function cardPos(k, t) {
  const col = k % 5, row = Math.floor(k / 5), sp = lerp(0.9, 1.07, eio(seg(t, T.spread6 - 0.1, T.spread6 + 0.45)));
  let x = YOU0[0] - 0.1, y = 4.17 - row * 1.22, z = YOU0[1] - (col - 2) * sp;
  if (t > T.rehook && t < T.b8) y += 0.13 * Math.sin((t - T.rehook) * 4.2 + k * 1.37);                      // ten chances: each bobs on its own
  const dr = eo(seg(t, T.red, T.all8 + 0.25)); y -= 0.55 * dr * (t < T.b10 ? 1 : 1 - seg(t, T.b10, T.b10 + 0.8));   // bitcoin's bad day: all ten drop together
  if (t > T.red && t < T.all8 + 0.4) y += 0.05 * Math.sin(t * 40);                                             // ... with one shudder
  const m = eio(seg(t, T.merge0, T.merge1)); x = lerp(x, YOU0[0] - 0.1 + (k & 1 ? 0.04 : -0.04), m); y = lerp(y, 3.45 + (k & 1 ? 0.1 : -0.1), m); z = lerp(z, YOU0[1] + (k & 1 ? 0.22 : -0.22), m);
  return [x, y, z];
}
function updateCards(t) {
  CARDS.forEach(c => { const t0 = T.cards + c.k * 0.05; if (t < t0) { c.s.visible = false; return; } c.s.visible = true;
    const p = cardPos(c.k, t); c.s.position.set(p[0], p[1], p[2]);
    const ft = T.flip + c.k * 0.035, fu = seg(t, ft, ft + 0.32), sx = Math.abs(Math.cos(Math.PI * fu));
    const st = (t >= ft + 0.16) ? 'ticket' : (t >= T.hit8 - 0.05 + c.k * 0.0) ? 'red' : 'coin';
    drawCard(c, st);
    let sc = 0.92 * back(seg(t, t0, t0 + 0.32)); if (t > T.oneBet) sc *= 1 + 0.06 * Math.sin((t - T.oneBet) * 5);
    c.s.scale.set(sc * 0.8 * Math.max(0.02, fu > 0 && fu < 1 ? sx : 1), sc, 1); });
}

// ───────────────────────── people: you, the clerk, the queue, the neighbours on their steps, people walking
const HAIRS = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0x8A3A22];
const TOPS = [0x3B6FB8, 0xC8423A, 0x2FA39A, 0x7A4FA0, 0xE8E2D0, 0x23315E, 0x4C9A62, 0xD94F70, 0x5E6B7A, 0xE0A23A];
const faceTo = (dx, dz) => Math.atan2(-dz, dx);
function figure(o = {}) {
  const gr = new THREE.Group(), top = o.robe;
  const body = person({ robe: top, skin: o.skin, short: o.short, s: o.s ?? 1.0, apron: o.apron }); gr.add(body);
  const arm = new THREE.Group(); { const b = new GB(); b.cyl(0.07, 0.08, 0.52, 6, top, 0, -0.26, 0); b.ball(0.085, 0, o.skin, 0, -0.52, 0); arm.add(b.mesh()); }
  arm.position.set(0.1, 1.18, o.left ? -0.27 : 0.27); arm.rotation.z = 0.15; gr.add(arm);
  gr.userData = { arm, body }; scene.add(gr); return gr;
}
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const youG = figure({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16 }); youG.userData.body.material = YOU_MAT; youG.position.set(YOU0[0], 0, YOU0[1]); youG.rotation.y = faceTo(-1, 0);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.72, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false })); youRing.position.set(YOU0[0], 0.09, YOU0[1]); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 8, 1.3); youLight.position.set(YOU0[0], 2.6, YOU0[1] + 0.8); scene.add(youLight);
const clerk = figure({ robe: 0x2F6FB8, skin: SKIN[1], short: 0x1C1C22, left: true }); clerk.position.set(KX + 0.35, 0, KZ); clerk.rotation.y = faceTo(1, 0);
// your ticket, held up in your hand
const myTk = new THREE.Sprite(new THREE.SpriteMaterial({ map: TK_TX, transparent: true, depthWrite: false })); scene.add(myTk);
// the queue behind you at the kiosk (on the cover), they cheer on beat 2
const QUEUE = [[YOU0[0] + 0.7, KZ + 1.15], [YOU0[0] + 1.45, KZ + 2.05], [YOU0[0] + 2.2, KZ + 2.95]].map(([x, z], k) => { const m = figure({ robe: TOPS[(k * 3 + 1) % 10], skin: SKIN[(k * 2 + 1) % 5], short: HAIRS[(k + 2) % 6], s: 0.95 + k * 0.04 }); m.position.set(x, 0, z); m.rotation.y = faceTo(-1, -0.8); return { m, k }; });
// two neighbours chatting on the corner
const CHAT = [[YOU0[0] + 2.2, -8.3], [YOU0[0] + 3.1, -8.8]].map(([x, z], k) => { const m = figure({ robe: [0x3E6B8A, 0xD94F70][k], skin: SKIN[(k * 2 + 2) % 5], short: [0x4A3222, 0x1C1C22][k] }); m.position.set(x, 0, z); m.rotation.y = faceTo(k ? -0.9 : 0.9, k ? -0.4 : 0.4); return m; });
// people walking down the street
const WALK = [{ a: -36, b: 8, z: 3.6, v: 1.05, o: 0.62, top: 0x3B6FB8 }, { a: 8, b: -36, z: 2.2, v: 0.95, o: 0.18, top: 0xD9664A }, { a: -36, b: 1, z: -3.4, v: 0.85, o: 0.55, top: 0xE8E2D0 },
  { a: 1, b: -36, z: -2.0, v: 1.1, o: 0.82, top: 0x4C9A62 }, { a: -36, b: 8, z: 4.2, v: 0.8, o: 0.35, top: 0x7A4FA0 }, { a: 8, b: -36, z: 1.0, v: 0.9, o: 0.95, top: 0xE0A23A },
  { a: -37, b: -31, z: 2.6, v: 0.5, o: 0.1, top: 0x2FA39A }, { a: -31, b: -37, z: -1.8, v: 0.55, o: 0.6, top: 0xC8423A }];
WALK.forEach((p, i) => { p.m = figure({ robe: p.top, skin: SKIN[(i * 2 + 3) % 5], short: HAIRS[(i + 1) % 6] }); });
// neighbours on their steps: some on the cover; everyone comes out on beat 2 and on "everyone wins", goes back in on "if not", out again at the end
const STEPS = HOUSES.map((h, j) => { const m = figure({ robe: TOPS[(j * 7 + 2) % 10], skin: SKIN[(j * 3 + 2) % 5], short: HAIRS[j % 6], s: 0.92 + (j % 3) * 0.05 });
  return { m, x: h.x + (j % 2 ? 0.5 : -0.5), z: h.sd * (ZF - 0.95), z0: h.sd * (ZF - 0.1), sd: h.sd, ph: j * 0.7, cover: j % 3 === 0 }; });
function cheerAt(t) { return Math.max(win(t, T.match - 0.1, T.turn + 0.4, 0.3, 0.6), win(t, T.cheer2, T.not5 + 0.1, 0.3, 0.45)); }
function updatePeople(t) {
  WALK.forEach((p, i) => { const L = Math.abs(p.b - p.a), u = ((t * p.v / L + p.o) % 1 + 1) % 1, x = lerp(p.a, p.b, u); p.m.position.set(x, 0.04 * Math.abs(Math.sin(t * 7 + i)), p.z); p.m.rotation.y = p.b > p.a ? 0 : Math.PI; p.m.userData.arm.rotation.z = 0.15 + 0.2 * Math.sin(t * 7 + i) + 2.0 * cheerAt(t); });
  const ch = cheerAt(t);
  STEPS.forEach((s, j) => { const out = Math.max(s.cover ? 1 - seg(t, T.grey + 0.1, T.grey + 0.8) * (t < T.b12 ? 1 : 0) : 0, win(t, T.match - 0.35 + (j % 10) * 0.035, T.grey + 0.2, 0.5, 0.7), win(t, T.b12 + 0.2, DUR + 1, 0.8, 0.1));
    s.m.position.set(s.x, ch * 0.12 * Math.abs(Math.sin(t * 6 + s.ph)), lerp(s.z0, s.z, out)); s.m.rotation.y = faceTo(0, -s.sd); s.m.visible = out > 0.02;
    s.m.userData.arm.rotation.z = 0.15 + 2.2 * ch * (0.6 + 0.4 * Math.sin(t * 8 + s.ph)); });
  QUEUE.forEach(q => { q.m.position.y = ch * 0.1 * Math.abs(Math.sin(t * 6 + q.k)); q.m.userData.arm.rotation.z = 0.15 + 2.1 * ch * (0.7 + 0.3 * Math.sin(t * 7 + q.k)); });
  CHAT.forEach((m, k) => { m.userData.arm.rotation.z = 0.15 + 0.5 * Math.max(0, Math.sin(t * 2.2 + k * 2)) + 1.9 * ch; m.position.y = 0.01 * Math.sin(t * 1.6 + k) + 0.08 * ch * Math.abs(Math.sin(t * 6 + k)); });
  // you: your ticket up on beat 2; your arms up when the coins fan out; quiet at the end
  const arm = youG.userData.arm; arm.rotation.z = 0.15 + 2.2 * win(t, T.match - 0.1, T.turn + 0.5, 0.25, 0.5) + 0.9 * win(t, 0, T.match, 0.01, 0.2) + 1.6 * win(t, T.cards, T.cards + 1.4, 0.25, 0.5) + 1.0 * win(t, T.b12 + 0.3, DUR + 1, 0.4, 0.1);
  youG.position.y = 0.1 * win(t, T.match - 0.1, T.turn + 0.3, 0.2, 0.4) * Math.abs(Math.sin(t * 6));
  youG.rotation.y = lerp(faceTo(-1, 0), faceTo(1, 0.6), eio(seg(t, T.match - 0.2, T.match + 0.35)));
  clerk.userData.arm.rotation.z = 0.15 + 1.0 * win(t, -1, 1.2, 0.01, 0.3) + 1.6 * win(t, T.match, T.turn + 0.2, 0.3, 0.5);
}
function updateMyTicket(t) {
  const up = Math.max(win(t, T.match - 0.1, T.turn + 0.5, 0.25, 0.5), win(t, -1, T.match, 0.01, 0.2) * 0.45, win(t, T.b12 + 0.3, DUR + 1, 0.4, 0.1) * 0.7);
  myTk.visible = t < T.b6 || t > T.b12; const y = 1.4 + 0.75 * up;
  const fw = eio(seg(t, T.match - 0.2, T.match + 0.35)); myTk.position.set(lerp(YOU0[0] - 0.5, YOU0[0] + 0.42, fw), y + 0.04 * Math.sin(t * 3), lerp(YOU0[1] + 0.1, YOU0[1] + 0.3, fw)); const sc = 0.55 + 0.15 * up; myTk.scale.set(sc, sc * 0.62, 1);
}

// ───────────────────────── confetti: on beat 2 over the whole street, and again on "everyone wins"
const NCF = 640, cfM = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.22, 0.13), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, toneMapped: false }), NCF); cfM.frustumCulled = false; scene.add(cfM);
const CF = []; { const rr = rng(90301), cols = [0xE8414A, 0xF7A600, 0x3B9BE0, 0x3BC47A, 0xFFD23A, 0xFFF4D6]; for (let i = 0; i < NCF; i++) { const burst = i < 360 ? 0 : 1;
  CF.push({ burst, x: -14 + (rr() - 0.5) * 34, z: (rr() - 0.5) * 10, y0: 8 + rr() * 6, vy: 1.3 + rr() * 1.5, sw: rr() * 6.28, sp: 2 + rr() * 4, col: new THREE.Color(cols[i % 6]), d: rr() * 0.7 }); } }
const _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler();
CF.forEach((c, i) => cfM.setColorAt(i, c.col));
function updateConfetti(t) {
  CF.forEach((c, i) => { const t0 = c.burst ? T.cheer2 + c.d * 0.5 : T.match - 0.1 + c.d * 0.5, t1 = c.burst ? T.not5 : T.b4 + 0.3, on = t >= t0 && t < t1 + 1.0, u = t - t0;
    if (!on) { cfM.setMatrixAt(i, _m4.makeScale(0, 0, 0)); return; }
    const y = c.y0 - c.vy * u, fade = 1 - seg(t, t1, t1 + 1.0); _p.set(c.x + Math.sin(u * 1.7 + c.sw) * 0.6, Math.max(0.05, y), c.z + Math.cos(u * 1.3 + c.sw) * 0.5);
    _e.set(u * c.sp, u * c.sp * 0.7, c.sw); _q.setFromEuler(_e); _s.setScalar(fade * (y > 0.06 ? 1 : 0.8)); cfM.setMatrixAt(i, _m4.compose(_p, _q, _s)); });
  cfM.instanceMatrix.needsUpdate = true; cfM.instanceColor.needsUpdate = true;
}

// ───────────────────────── camera path (spherical keys around a target; `dn` = degrees the target sits below the middle of the frame)
const YT = [YOU0[0] - 0.3, 1.5, YOU0[1] - 0.4];
const CAM = [
  { t: 0, tg: [-6, 3.0, -4], d: 48, az: 93, el: 4, dn: 4 },                                              // frame 0: the street from behind the queue, the draw rolling on the screen at the far end
  { t: 1.1, tg: [-6, 3.0, -4], d: 41, az: 92, el: 4.5, dn: 4, mv: 1 },
  { t: 2.55, tg: [-9, 2.6, -1.5], d: 35, az: 96, el: 8, dn: 3, mv: 1 },                                   // beat 2 and "your whole village": everyone out, confetti over the street
  { t: 3.6, tg: YT, d: 12.5, az: 64, el: 7, dn: 3, mv: 1 },                                              // "win at once": you, your ticket up, the queue cheering
  { t: T.crypto2 + 0.1, tg: YT, d: 12.0, az: 62, el: 7, dn: 3 },
  { t: T.wallet2 + 0.55, tg: [SX, SY - 0.3, 0], d: 40, az: 90, el: 4, dn: 1.2, mv: 1 },                 // the turn: down the street to the screen: your wallet, a village of coins
  { t: T.why3 + 0.35, tg: [SX, SY - 0.3, 0], d: 38.5, az: 91, el: 4, dn: 1.2 },
  { t: T.shop4 + 0.6, tg: [KX + 1.9, 5.2, KZ + 0.9], d: 18.5, az: 72, el: 6, dn: 0.4, mv: 1 },                // one shop, every copy: the fan of tickets over the kiosk
  { t: T.hundred4 + 0.5, tg: [KX + 1.9, 5.3, KZ + 0.9], d: 17.5, az: 69, el: 7, dn: 0.4 },
  { t: T.splits5 + 0.55, tg: [-12, 1.2, -1], d: 50, az: 82, el: 25, dn: 4, mv: 1 },                      // up over the street: the tickets fly to every door
  { t: T.wins5b + 0.3, tg: [-11, 1.4, -1], d: 45, az: 86, el: 23, dn: 4 },
  { t: T.loses5 + 0.7, tg: [-11, 1.4, -1], d: 44, az: 88, el: 22, dn: 4 },
  { t: T.ten6 + 0.3, tg: [YOU0[0] - 0.2, 2.9, YOU0[1]], d: 16.0, az: 64, el: 7, dn: 1.5, mv: 1 },        // you: ten coin cards fan out over your head
  { t: T.bets6 + 0.2, tg: [YOU0[0] - 0.2, 3.0, YOU0[1]], d: 15.4, az: 62, el: 7, dn: 1.5 },
  { t: T.chances7 + 0.1, tg: [YOU0[0] - 0.2, 3.1, YOU0[1]], d: 17.0, az: 67, el: 8, dn: 1.5, mv: 1 },    // rehook: ten names, ten charts, each bobbing on its own
  { t: T.bitcoin8 + 0.1, tg: [SX, SY - 0.3, 0], d: 40, az: 90, el: 4, dn: 1.2, mv: 1 },                // the screen: the coins move with bitcoin; one bad day, all red
  { t: T.all8 + 0.05, tg: [SX, SY - 0.3, 0], d: 38.3, az: 91, el: 4, dn: 1.2 },
  { t: T.different9 + 0.1, tg: [YOU0[0] - 0.2, 3.0, YOU0[1]], d: 16.0, az: 63, el: 7, dn: 1.5, mv: 1 },  // back to your ten coins: red, dropped together
  { t: T.same9 + 0.3, tg: [YOU0[0] - 0.2, 3.1, YOU0[1]], d: 15.0, az: 61, el: 6, dn: 1.2, mv: 1 },        // different names, same ticket: the cards flip
  { t: T.add10, tg: [YOU0[0] - 0.2, 3.2, YOU0[1]], d: 13.6, az: 62, el: 6, dn: 1.2 },
  { t: T.bets10 + 0.3, tg: [YOU0[0] - 0.2, 3.3, YOU0[1]], d: 12.2, az: 63, el: 6, dn: 1.2, mv: 1 },      // ... they slide together: one or two
  { t: T.copies11 + 0.25, tg: [-12, 5.6, -1], d: 44, az: 86, el: 12, dn: 2, mv: 1 },                     // two hundred copies: the tickets fly back from every door into one
  { t: T.ticket11 + 0.4, tg: [-12, 5.8, -1], d: 42, az: 87, el: 12, dn: 2 },
  { t: T.coins11 + 0.35, tg: [YOU0[0] - 0.2, 3.1, YOU0[1]], d: 12.2, az: 58, el: 7, dn: 2, mv: 1 },      // ten coins that fall together: one bet over your head
  { t: T.bet11 + 0.5, tg: [YOU0[0] - 0.2, 3.1, YOU0[1]], d: 11.8, az: 57, el: 7, dn: 2 },
  { t: T.b12 + 2.0, tg: [-6, 2.8, -4], d: 44, az: 97, el: 9, dn: 2.4, mv: 1 },                           // dusk: the street, you with your ticket and your one bet, under the last card
  { t: DUR + 0.4, tg: [-6, 2.8, -4], d: 46, az: 98, el: 9, dn: 2.4 },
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

// ───────────────────────── overlay (captions, chips, labels, the last card)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
const put = place;
const YMIN = 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);
const chunks = [];
{
  let clause = []; let si = 0;
  const flush = () => { const n = clause.length; if (!n) return; const k = Math.ceil(n / 3); let i = 0; for (let c = 0; c < k; c++) { const size = Math.ceil((n - i) / (k - c)); chunks.push({ ws: clause.slice(i, i + size) }); i += size; } clause = []; };
  for (const w of TIM.words) { if (w.si !== si) { flush(); si = w.si; } clause.push(w); if (/[.,?!:;”]$/.test(w.t)) flush(); }
  flush();
  chunks.forEach(c => { c.s = c.ws[0].s - 0.07; c.e = c.ws[c.ws.length - 1].e; });
  chunks[0].s = -1;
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
const subChip = mk('chip', (TIM.sub || "Spain's Christmas lottery"));
const youTag = mk('tag am', 'you');
const chipA = mk('chip am', 'your crypto wallet · same thing');
const fanTag = mk('tag am lg', 'one number · <b>×200</b>');
const splTags = [mk('tag', 'work'), mk('tag', 'the bar'), mk('tag', 'home')];
const winChip = mk('chip', 'if it wins · everyone wins'); winChip.style.background = '#3BE08E'; winChip.style.color = '#06281A'; winChip.style.borderColor = '#3BE08E';
const loseChip = mk('chip', 'if not · everyone loses'); loseChip.style.background = '#FF5A4E'; loseChip.style.borderColor = '#FF5A4E';
const coinsTag = mk('tag am lg', 'your <b>10</b> coins');
const rehookChip = mk('chip am', '10 names · 10 charts');
const feelsTag = mk('tag lg', '10 chances?');
const redTag = mk('tag lg', 'one bad day · all 10'); redTag.style.background = '#FF5A4E'; redTag.style.borderColor = '#FF5A4E';
const sameTag = mk('tag am lg', 'same ticket');
const betsTag = mk('tag am lg', '10 coins = <b>1–2</b> bets');
const hitChip = mk('chip am', '200 copies · 1 ticket'), hitChip2 = mk('chip am', '10 coins together · 1 bet');
const bigTag = mk('tag am lg', '<b>1</b> ticket');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = "Richest lottery by total prizes: Fortune, AP. One shop can sell every copy (198 in 2025: Irish Times).\nCoins: IMF WP/23/213; odds.py, 10 coins, each pair correlated 0.5-0.9. Number illustrative. Not advice.";

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  put(subChip, W / 2, 472, win(t, -1, T.turn - 0.1, 0.01, 0.25), 1);
  // you (when the camera is near you)
  const near = Math.max(win(t, -1, 2.3, 0.01, 0.3), win(t, 3.3, T.crypto2 + 0.3, 0.25, 0.25), win(t, T.ten6 + 0.1, T.bitcoin8 - 0.2, 0.25, 0.25), win(t, T.all8 + 0.2, T.b11 + 0.2, 0.25, 0.25), win(t, T.coins11 + 0.2, T.b12 + 0.6, 0.25, 0.3), win(t, T.b12 + 2.0, DUR + 1, 0.3, 0.1));
  putW(youTag, proj(YOU0[0], t > T.cards && t < T.b12 ? 1.95 : 2.35, YOU0[1]), near, 1);
  put(chipA, W / 2, 472, win(t, T.crypto2 + 0.05, T.why3 + 0.2, 0.2, 0.2), pop(t, T.crypto2 + 0.05));
  putW(fanTag, proj(KX + 1.3, 7.3, KZ), win(t, T.two4 - 0.1, T.b5 + 0.2, 0.2, 0.25), pop(t, T.two4 - 0.1), 600, 1400);
  [[HOUSES[6], 0], [null, 1], [HOUSES[NH + 3], 2]].forEach(([h, j]) => { const t0 = T.splits5 + 0.75 + j * 0.25; const p = h ? proj(h.x, h.h + 2.6, h.sd * (ZF + HD / 2)) : proj(0.4, 3.4, -8.4);
    placeTag(splTags[j], p, win(t, t0, T.if5 + 0.2, 0.2, 0.25), pop(t, t0)); });
  put(winChip, W / 2, 472, win(t, T.every5a - 0.05, T.not5 - 0.1, 0.2, 0.2), pop(t, T.every5a - 0.05));
  put(loseChip, W / 2, 472, win(t, T.every5b - 0.05, T.b6 + 0.1, 0.2, 0.25), pop(t, T.every5b - 0.05));
  putW(coinsTag, proj(YOU0[0] - 0.1, 5.25, YOU0[1]), win(t, T.coins6 - 0.05, T.rehook + 0.05, 0.2, 0.2), pop(t, T.coins6 - 0.05), 560, 1400);
  put(rehookChip, W / 2, 412, win(t, T.names7 - 0.05, T.b8 - 0.1, 0.18, 0.2), pop(t, T.names7 - 0.05));
  putW(feelsTag, proj(YOU0[0] - 0.1, 5.4, YOU0[1]), win(t, T.chances7 - 0.1, T.b8 + 0.1, 0.2, 0.2), pop(t, T.chances7 - 0.1) * 1.1, 560, 1400);
  putW(redTag, proj(YOU0[0] - 0.1, 1.45, YOU0[1]), win(t, T.different9 + 0.05, T.same9 - 0.05, 0.15, 0.25), pop(t, T.different9 + 0.05), 560, 1500);
  putW(sameTag, proj(YOU0[0] - 0.1, 5.2, YOU0[1]), win(t, T.same9 - 0.05, T.b10 + 0.2, 0.2, 0.25), pop(t, T.same9 - 0.05) * 1.1, 560, 1400);
  putW(betsTag, proj(YOU0[0] - 0.1, 4.75, YOU0[1]), win(t, T.one10 - 0.1, T.b11 + 0.15, 0.2, 0.25), pop(t, T.one10 - 0.1) * 1.1, 560, 1400);
  put(hitChip, W / 2, 472, win(t, T.two11 - 0.05, T.ten11 - 0.1, 0.2, 0.2), pop(t, T.two11 - 0.05));
  put(hitChip2, W / 2, 472, win(t, T.ten11 - 0.05, T.b12 - 0.05, 0.2, 0.2), pop(t, T.ten11 - 0.05));
  putW(bigTag, proj(BIG_AT[0], BIG_AT[1] + 1.7, BIG_AT[2]), win(t, T.ticket11 - 0.1, T.ten11 + 0.2, 0.2, 0.25), pop(t, T.ticket11 - 0.1), 560, 1400);
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 940, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}
function placeTag(e, p, o, sc) { place(e, c01((p[0] - 120) / 840) * 840 + 120, Math.min(1500, Math.max(560, p[1])), p[2] ? o : 0, sc); }

// ───────────────────────── one frame
const WINS = HOUSES.flatMap(h => h.m.userData.win.map(w => [h, w]));
const winLights = (() => { const b = new GB(); for (const [h, w] of WINS) b.box(0.5, 0.8, 0.04, 0xFFFFFF, h.x + (h.sd > 0 ? -w[0] : w[0]), w[1], h.sd * (ZF + HD / 2) + (h.sd > 0 ? -w[2] : w[2])); const m = new THREE.Mesh(b.geo(), new THREE.MeshBasicMaterial({ vertexColors: true, color: 0xFFD58A, transparent: true, opacity: 0, toneMapped: false })); scene.add(m); return m; })();
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  updatePeople(t); updateMyTicket(t); updateTickets(t); updateCards(t); updateConfetti(t); drawScreen(t);
  youRing.scale.setScalar(1.15 + 0.08 * Math.sin(t * 5)); YOU_MAT.emissiveIntensity = 0.12 + 0.5 * night; youLight.intensity = 10 * night;
  const flash = 0.55 * win(t, T.every5a, T.not5 - 0.1, 0.15, 0.3) * (0.6 + 0.4 * Math.sin(t * 14));
  winLights.material.opacity = Math.max(0.85 * seg(night, 0.3, 0.8), flash); scrGlow.intensity = 8 + 18 * night;
  bulbM.opacity = 0.55 + 0.45 * seg(night, 0.1, 0.6);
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
  const boxes = [[SX - 6.5, SX + 0.4, -13.2, 13.2, 0, 27, 'town hall'], [KX - 1.7, KX + 2.4, KZ - 2.2, KZ + 2.2, 0, 6.8, 'kiosk and ticket fan'], [TREE[0] - 3.5, TREE[0] + 3.5, TREE[1] - 3.5, TREE[1] + 3.5, 0, 9.6, 'tree']];
  for (const h of HOUSES) boxes.push([h.x - HW / 2, h.x + HW / 2, h.sd > 0 ? ZF - 0.7 : -(ZF + HD), h.sd > 0 ? ZF + HD : -ZF + 0.7, 0, h.h + 3.0, 'house']);
  boxes.push([YOU0[0] - 0.5, YOU0[0] + 0.5, YOU0[1] - 2.8, YOU0[1] + 2.8, 0, 5.0, 'you and the cards']);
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', modes: MODES.slice(1).map(m => [r3(m[0]), m[1]]), lock: NUM.map((d, k) => r3(T.lock + k * 0.08)),
  fanIn: FAN.filter((f, k) => k % 3 === 0).map(f => r3(f.tIn)), fly: FAN.filter((f, k) => k % 3 === 0).map(f => r3(f.tFly + 1.15)), back: FAN.filter((f, k) => k % 3 === 0).map(f => r3(f.tBack + 1.0)),
  cards: CARDS.map(c => r3(T.cards + c.k * 0.05)), flips: CARDS.map(c => r3(T.flip + c.k * 0.035 + 0.16)), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '900 108px Figtree', '900 96px Figtree', '900 84px Figtree', '900 52px Figtree', '800 30px JBM', '800 150px JBM', '800 62px JBM', '900 38px JBM', '900 90px JBM', '700 22px Inter', '800 38px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '800 22px Inter', '700 19px Inter', '900 74px Figtree', '900 40px Figtree', '700 28px Figtree', '900 36px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
