// Just in Case (episode 88, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: your street, ten terraced houses a side, a lottery kiosk on the near corner and a big screen on the
// building at the far end. You buy a ticket "just in case". The screen shows the draw, then the odds, then your street as the ticket
// (a postcode lottery: about twenty homes), and the street wins without you. At the turn every house gets a chart: the street becomes
// your watchlist of twenty coins, and most weeks one of them jumps by chance. The day passes: morning, golden, sunset, dusk.
import * as THREE from 'three';
import { SKIN, rng, GB, person, bushTree, lamp, house, car, kiosk } from './kit.js';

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
const R = rng(20261223);
const OPEN = Object.assign({ words: 'quote', text: 'word', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
// text: word (21 Dec 2026) -> one giant word (WORD in script.py) holds the band from frame 0 until the first sentence ends (T.wordOut),
// then lifts away; SH eases from 160 to 0 with it, so the captions and top labels slide back up (episode 85).
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, WRD = OPEN.text === 'word' ? (TIM.word || null) : null;
const SH0 = (BAN || BRD || WRD) ? 160 : 0; let SH = SH0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                       // the screen flips to TONIGHT'S DRAW and the balls start to roll; the clerk hands you the ticket
  you1: wt(1, 'you'), buying1: wt(1, 'buying'), lottery1: wt(1, 'lottery'), ticket1: wt(1, 'ticket'), know1: wt(1, 'know'), wont1: wt(1, "won't"), win1: wt(1, 'win'),
  turn: S(2) - 0.05, crypto2: wt(2, 'crypto'), same2: wt(2, 'same'), why2: wt(2, 'why'),
  b3: S(3) - 0.05, odds3: wt(3, 'odds'), numbers3: wt(3, 'numbers'), came3: wt(3, 'came'), know3: wt(3, 'know'),
  b4: S(4) - 0.05, dutch4: wt(4, 'dutch'), postcode4: wt(4, 'postcode'), ticket4: wt(4, 'ticket'), twenty4: wt(4, 'twenty'), homes4: wt(4, 'homes'),
  b5: S(5) - 0.05, skip5: wt(5, 'skip'), watch5: wt(5, 'watch'), street5: wt(5, 'street'), win5: wt(5, 'win'),
  b6: S(6) - 0.05, found6: wt(6, 'found'), fear6: wt(6, 'fear'), sell6: wt(6, 'sell'),
  rehook: S(7) - 0.05, trading7: wt(7, 'trading'), always7: wt(7, 'always'), find7: wt(7, 'find'),
  b8: S(8) - 0.05, coin8: wt(8, 'coin'), skip8: wt(8, 'skip'), chart8: wt(8, 'chart'), jumps8: wt(8, 'jumps'), proof8: wt(8, 'proof'),
  b9: S(9) - 0.05, twenty9: wt(9, 'twenty'), coins9: wt(9, 'coins'), chance9: wt(9, 'chance'), most9: wt(9, 'most'), weeks9: wt(9, 'weeks'), one9: wt(9, 'one'), ten9: wt(9, 'ten'), percent9: wt(9, 'percent'),
  b10: S(10) - 0.05, twenty10: wt(10, 'twenty', 0), homes10: wt(10, 'homes'), one10: wt(10, 'one'), ticket10: wt(10, 'ticket'), twenty10b: wt(10, 'twenty', 1), coins10: wt(10, 'coins'), sell10: wt(10, 'sell'), anything10: wt(10, 'anything'),
  b11: S(11) - 0.05, maybe1: wt(11, 'maybe', 0), coin11: wt(11, 'coin'), maybe2: wt(11, 'maybe', 1), watch11: wt(11, 'watch'), without11: wt(11, 'without'),
  end: E(11),
};
T.use = T.end + 0.3;
T.wordOut = E(1) + 0.1;                                                              // text: word -> the giant word lifts away when the first sentence ends
const shAt = t => WRD ? SH0 * (1 - eio(seg(t, T.wordOut, T.wordOut + 0.45))) : SH0;
T.hand = 0.55;                                                                       // the clerk's hand with your ticket is already moving on frame 0; you take it at about 1.0 s
// the screen: mode switches (a 0.36 s wipe each; none crosses a 240-frame segment join at 8, 16, 24, 32 or 40 s)
T.mSame = T.crypto2 - 0.06; T.mOdds = Math.max(T.odds3 - 0.25, 8.1); T.mPost = T.dutch4 - 0.08; T.mWin = Math.max(T.skip5 - 0.05, 16.1); T.mStudy = T.b6 + 0.0;
T.mAlways = T.rehook + 0.0; T.mChart = Math.max(T.b8, 24.1); T.mWeeks = T.b9 + 0.0; T.mHit = T.b10 + 0.0; T.mEnd = Math.max(T.b11, 40.1);
T.confetti = T.street5 - 0.05;                                                       // the street wins: confetti, the prize car, the neighbours out on their steps
T.queue = T.found6 - 0.1;                                                            // the fear sells tickets: the neighbours queue at the kiosk
T.signs = T.trading7 - 0.1;                                                          // every house gets a chart: the street is your watchlist now
T.jump = T.jumps8 - 0.08;                                                            // one house's coin jumps
T.stream = T.coins10 + 0.05;                                                         // the coins stream from the houses to you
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
// the sun stands over the near end of the street (az 60-80: +x is where the camera mostly stands), so the house fronts and the screen are lit
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.3, 0xCFE8FF, 0xD2AE7C, 1.8, 0, 0, 62, 52, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.0, 0xE8D2B0, 0xC08A55, 1.6, 0, 0.1, 72, 26, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.5, 0xA98AC0, 0x8A5A44, 1.3, 0.12, 0.5, 80, 11, 0xFFB060, 50),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.6, 0x5A62B0, 0x3A2A40, 1.2, 0.65, 0.85, 76, 30, 0xFFF4D6, 30),
};
const SKY = [[0, 'DAY'], [T.rehook - 0.3, 'DAY'], [T.rehook + 1.4, 'GOLDEN'], [T.b10 - 0.2, 'GOLDEN'], [T.b10 + 1.6, 'SUNSET'], [T.b11 + 0.6, 'SUNSET'], [T.end + 0.4, 'DUSK'], [DUR + 1, 'DUSK']];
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

// ───────────────────────── the street: the road along x (z = 0), ten terraced houses a side from x = 0 to x = -30, the kiosk on the near corner,
// a small square at the far end and the screen building behind it (its screen faces +x, down the street)
const HW = 3.0, NH = 10, ZF = 5.5, HD = 7;                                          // house width, houses a side, the house fronts at z = ±ZF, house depth
const hx0 = i => -HW / 2 - i * HW;                                                   // centre x of the i-th house from the near end
const SX = -38.9, SY = 11.2, SW = 13.2, SHh = 8.8;                                   // the screen: its face at x = SX, centre height SY, width (along z), height
const KX = 3.4, KZ = -5.7;                                                           // the kiosk on the corner plot (its counter faces down the street, +x)
const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xBFC3B4 })); ground.receiveShadow = true; scene.add(ground);
const wb = new GB(), wbNS = new GB();
wb.box(84, 0.03, 6.0, 0x5E6168, -12, 0.015, 0); for (let x = -50; x < 32; x += 4) wb.box(2.0, 0.035, 0.16, 0xF2EEE2, x, 0.02, 0);     // the road and its centre line
for (const sd of [-1, 1]) { wb.box(84, 0.16, 0.26, 0xBDB6A6, -12, 0.08, sd * 3.05);                                                    // kerbs
  for (let i = -26; i < 16; i++) wb.box(1.96, 0.05, 2.36, (i & 1) ? 0xDCD5C6 : 0xD2CBBB, i * 2 + 1, 0.025, sd * 4.3); }                    // pavement slabs
for (let i = -6; i < 0; i++) for (let k = -5; k <= 5; k++) wb.box(1.96, 0.05, 1.96, (i + k) & 1 ? 0xD8CDB8 : 0xCEC2AC, -31 + i * 2 + 1, 0.026, k * 2);   // the square at the far end
// the screen building: dark brick, the screen frame, a cornice
wb.box(6, 19.5, 26, 0x6B4A3E, SX - 3.2, 9.75, 0); wb.box(6.4, 0.6, 26.4, 0xD8CBB0, SX - 3.2, 19.6, 0);
for (const z of [-11, -8.4, 8.4, 11]) for (const y of [3.0, 6.2, 16.4]) { wb.box(0.12, 1.5, 1.2, 0xE8DCC4, SX - 0.18, y, z); wb.box(0.14, 1.26, 0.96, 0x3A4458, SX - 0.16, y, z); }
wb.box(0.3, SHh + 0.6, SW + 0.6, 0x1E2230, SX - 0.05, SY, 0);
wb.box(0.5, 1.1, 5.2, 0x2A2E36, SX + 0.1, 0.55, 0); for (const z of [-1.5, 1.5]) wb.box(0.12, 2.6, 0.12, 0x8A8F96, SX + 0.2, 1.3, z);  // a bench under it
// trees and lamps along the pavements, a few parked cars
{ const tr = rng(88011);
  for (let i = 0; i < 5; i++) for (const sd of [-1, 1]) { const b = bushTree(4.2 + tr() * 1.0, tr); b.position.set(-4.5 - i * 6.0 + (sd > 0 ? 3 : 0), 0, sd * 4.95); b.scale.setScalar(0.85); scene.add(b); }
  for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) { const l = lamp(5.4); l.position.set(-7.5 - i * 7.5 + (sd > 0 ? 3.7 : 0), 0, sd * 3.5); l.rotation.y = sd > 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(l); }
  const pc = [0x3B6FB8, 0xE8E2D0, 0xC8423A, 0x2F5E52, 0x7A7F88];
  [-8.2, -17.5, -23.8, -12.9].forEach((x, k) => { const c = car(pc[k % 5]); c.position.set(x, 0, -2.1); scene.add(c); }); }        // parked on the kiosk side only, so the two lanes stay clear
// the houses: Dutch-style terraces in brick and painted fronts (windows recorded for the dusk lights)
const HCOL = [0x8C3B2E, 0xB5654A, 0xD8C3A5, 0x5E7C8A, 0x7A4A3A, 0x3E6B5A, 0xC97E5A, 0xE6D3B3, 0x6B3A2A, 0xA0522D];
const HOUSES = [];
{ const tr = rng(88021);
  for (const sd of [-1, 1]) for (let i = 0; i < NH; i++) {
    const h = 6.2 + tr() * 1.4, col = HCOL[(i * 3 + (sd > 0 ? 5 : 0)) % 10];
    const m = house(HW - 0.06, h, HD, { color: col, rand: tr, front: 1, roof: [0x4A4E58, 0x5A3E36, 0x3E4250][i % 3], trim: 0xF3E9D6 });
    m.position.set(hx0(i), 0, sd * (ZF + HD / 2)); m.rotation.y = sd > 0 ? Math.PI : 0; scene.add(m);
    HOUSES.push({ i, sd, x: hx0(i), h, m, door: [hx0(i), sd * (ZF + 0.6)] });
  } }
// the end walls of the two corner houses face the camera: windows, a side door and a café awning, so the corner reads as a lived-in street
{ const eb = new GB(); for (const sd of [-1, 1]) { const zc = sd * (ZF + HD / 2);
    for (const dz of [-2.2, 0, 2.2]) for (const y of [2.8, 4.6]) { eb.box(0.1, 1.1, 0.8, 0xF3E9D6, 0.02, y, zc + dz); eb.box(0.12, 0.9, 0.6, 0x2B3140, 0.03, y, zc + dz); }
    eb.box(0.1, 1.9, 1.0, 0x2E3A4F, 0.03, 0.95, zc + sd * 2.6); eb.box(0.5, 0.12, 4.6, sd < 0 ? 0x2F6FB8 : 0x3E6B5A, 0.3, 2.05, zc - sd * 0.6); }
  scene.add(eb.mesh()); }
// the kiosk on the near corner, a LOTTERY sign on its roof
const kio = kiosk(); kio.position.set(KX, 0, KZ); scene.add(kio);
const KSIGN = canvasTex(512, 128);
{ const g = KSIGN.g; g.fillStyle = '#C8423A'; rrect(g, 0, 0, 512, 128, 24); g.fill(); g.strokeStyle = '#FFE7A8'; g.lineWidth = 8; rrect(g, 8, 8, 496, 112, 18); g.stroke(); ctext(g, 'LOTTERY', 256, 68, '900 74px Figtree', '#FFF4D6'); KSIGN.tx.needsUpdate = true; }
const ksign = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 0.8), new THREE.MeshBasicMaterial({ map: KSIGN.tx, toneMapped: false })); ksign.position.set(KX + 1.58, 3.45, KZ); ksign.rotation.y = Math.PI / 2; scene.add(ksign);
const wbm = wb.mesh(); scene.add(wbm); const wbnm = wbNS.mesh(); wbnm.castShadow = false; scene.add(wbnm);

// ───────────────────────── the screen (MeshBasic: it reads the same in every light)
const CW = 1200, CHT = 800;
const SCR = canvasTex(CW, CHT), g = SCR.g;
const scrM = new THREE.MeshBasicMaterial({ map: SCR.tx, toneMapped: false, fog: false });
const scrP = new THREE.Mesh(new THREE.PlaneGeometry(SW, SHh), scrM); scrP.rotation.y = Math.PI / 2; scrP.position.set(SX + 0.12, SY, 0); scene.add(scrP);
const scrGlow = new THREE.PointLight(0xBFD8FF, 0, 18, 1.4); scrGlow.position.set(SX + 4, SY, 0); scene.add(scrGlow);
const NAVY = '#0B1024', AMBER = '#F7A600', REDC = '#FF5A4E', GRNC = '#3BE08E', CREAM = '#FFF4D6';
const line = (x0, y0, x1, y1) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
function pill(s, x, y, font, fg, bgc, padX = 26, hgt = 64) { g.font = font; const w = g.measureText(s).width + padX * 2; g.fillStyle = bgc; rrect(g, x - w / 2, y - hgt / 2, w, hgt, hgt / 2); g.fill(); ctext(g, s, x, y + 2, font, fg); return w; }
function bgDraw() { const gr = g.createLinearGradient(0, 0, 0, CHT); gr.addColorStop(0, '#5A1E8C'); gr.addColorStop(1, '#2A0E52'); g.fillStyle = gr; g.fillRect(0, 0, CW, CHT);
  g.fillStyle = 'rgba(255,255,255,0.06)'; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(CW / 2, CHT * 1.15); g.arc(CW / 2, CHT * 1.15, 1400, -Math.PI + i * Math.PI / 14, -Math.PI + (i + 0.5) * Math.PI / 14); g.closePath(); g.fill(); } }
function bgNavy() { g.fillStyle = NAVY; g.fillRect(0, 0, CW, CHT); g.strokeStyle = 'rgba(120,150,220,0.08)'; g.lineWidth = 2; for (let x = 40; x < CW; x += 80) line(x, 0, x, CHT); for (let y = 40; y < CHT; y += 80) line(0, y, CW, y); }
function ball(x, y, r, n, col, spin = 0) { const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.15, x, y, r); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(1, col); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x + Math.sin(spin) * r * 0.25, y, r * 0.55, 0, 7); g.fill(); ctext(g, String(n), x + Math.sin(spin) * r * 0.25, y + 3, `900 ${Math.round(r * 0.75)}px Figtree`, '#1C1300'); }
const BALLC = ['#E8414A', '#F7A600', '#3B9BE0', '#3BC47A', '#B05AE0', '#E86A2E'];
const MINE = [7, 13, 21, 34, 42, 48];                                                // your ticket's numbers (an illustration)
function coinIcon(x, y, r) { const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); gr.addColorStop(0, '#FFE58A'); gr.addColorStop(1, '#D89A14'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#A86E06'; g.lineWidth = r * 0.1; g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = r * 0.06; g.beginPath(); g.arc(x, y, r * 0.72, 0, 7); g.stroke(); }
function ticketIcon(x, y, w, h, nums = true) { g.fillStyle = '#FFF4D6'; rrect(g, x - w / 2, y - h / 2, w, h, 16); g.fill(); g.fillStyle = '#C8423A'; g.fillRect(x - w / 2, y - h / 2 + 16, w, h * 0.2); ctext(g, 'TICKET', x, y - h / 2 + 16 + h * 0.1, `900 ${Math.round(h * 0.14)}px Figtree`, '#FFF4D6');
  if (nums) MINE.forEach((n, k) => ctext(g, String(n), x - w / 2 + w * (k + 0.5) / 6, y + h * 0.18, `800 ${Math.round(h * 0.17)}px JBM`, '#1C1300')); }

function drawDraw(t) {                                                              // TONIGHT'S DRAW: the balls roll from the beat-2 flip on
  bgDraw(); ctext(g, "TONIGHT'S DRAW", CW / 2, 120, '900 108px Figtree', CREAM);
  const roll = seg(t, T.beat2, T.beat2 + 0.4);
  for (let k = 0; k < 6; k++) { const x = 150 + k * 180, y = 420 + Math.sin(t * 6 + k * 1.3) * 14 * roll, n = roll > 0 && t < 99 ? 1 + Math.floor(((t * 9 + k * 7.3) % 49 + 49) % 49) : '?';
    ball(x, y, 74, n, BALLC[k], t * 7 + k); }
  ctext(g, 'JACKPOT', CW / 2, 640, '900 86px Figtree', AMBER);
}
function drawSame(t) {                                                              // the turn: the ticket = a coin
  bgNavy(); const u = eo(seg(t, T.mSame, T.mSame + 0.5));
  ticketIcon(330, 400, 360 * (0.6 + 0.4 * u), 230 * (0.6 + 0.4 * u)); coinIcon(870, 400, 150 * (0.6 + 0.4 * u));
  ctext(g, '=', CW / 2, 400, '900 160px Figtree', '#FFFFFF');
  const s = seg(t, T.same2 - 0.05, T.same2 + 0.25), w = pop(t, T.why2 - 0.05); if (s > 0 && w <= 0) { g.globalAlpha = s; pill('SAME WAY', CW / 2, 680, '900 64px Figtree', '#1C1300', AMBER, 34, 96); g.globalAlpha = 1; }
  if (w > 0) { g.save(); g.translate(CW / 2, 680); g.scale(w, w); pill('BUT WHY?', 0, 0, '900 72px Figtree', '#FFFFFF', REDC, 38, 108); g.restore(); }
}
function drawOdds(t) {                                                              // "it's not the odds": the odds, then your numbers come up
  bgDraw(); const k = seg(t, T.numbers3 - 0.1, T.numbers3 + 0.2);
  if (k < 1) { g.globalAlpha = 1 - k; ctext(g, 'THE ODDS', CW / 2, 150, '800 64px Inter', 'rgba(255,244,214,0.8)'); ctext(g, '1 IN 292,201,338', CW / 2, 380, '900 120px JBM', CREAM);
    ctext(g, 'POWERBALL JACKPOT', CW / 2, 520, '800 40px Inter', 'rgba(255,244,214,0.7)');
    const x = pop(t, T.odds3 + 0.05); if (x > 0.01) { g.strokeStyle = REDC; g.lineWidth = 22; g.lineCap = 'round'; const s = 360 * x; line(CW / 2 - s, 250, CW / 2 + s, 500); line(CW / 2 + s, 250, CW / 2 - s, 500); }
    g.globalAlpha = 1; }
  if (k > 0) { g.globalAlpha = k; ctext(g, 'IF YOUR NUMBERS CAME UP…', CW / 2, 120, '900 72px Figtree', CREAM);
    for (let i = 0; i < 6; i++) { const a = seg(t, T.numbers3 + 0.1 + i * 0.12, T.numbers3 + 0.3 + i * 0.12); if (a <= 0) continue; ball(150 + i * 180, 360, 74 * back(a), MINE[i], BALLC[i], 0); }
    const y = seg(t, T.know3 - 0.1, T.know3 + 0.25); if (y > 0) { g.globalAlpha = k * y; pill("YOU'D KNOW", CW / 2, 610, '900 92px Figtree', '#1C1300', AMBER, 44, 140); }
    g.globalAlpha = 1; }
}
// the postcode: a map of your street, twenty homes counted off, one ticket around them
function drawPost(t) {
  bgDraw(); ctext(g, 'YOUR TICKET = YOUR POSTCODE', CW / 2, 96, '900 64px Figtree', CREAM);
  const x0 = 150, x1 = 1050, yT = 300, yB = 520, n = Math.floor(c01((t - T.twenty4 + 0.15) / 0.55) * 20.001);
  g.fillStyle = 'rgba(255,255,255,0.14)'; g.fillRect(x0 - 40, 400, x1 - x0 + 80, 30);
  for (let k = 0; k < 20; k++) { const row = k < 10 ? 0 : 1, i = k % 10, x = x0 + 45 + i * 90, y = row ? yB : yT, on = k < n;
    g.fillStyle = on ? AMBER : 'rgba(255,244,214,0.55)'; g.fillRect(x - 32, y - 40 + (row ? 0 : 0), 64, 70); g.beginPath(); g.moveTo(x - 38, y - 38); g.lineTo(x, y - 76); g.lineTo(x + 38, y - 38); g.closePath(); g.fill(); }
  const tk = seg(t, T.ticket4 - 0.15, T.ticket4 + 0.3); if (tk > 0) { g.globalAlpha = tk; g.strokeStyle = '#FFFFFF'; g.lineWidth = 8; g.setLineDash([22, 16]); rrect(g, x0 - 60, 190, x1 - x0 + 120, 380, 30); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
  if (n > 0) { const y = seg(t, T.twenty4 - 0.1, T.twenty4 + 0.2); g.globalAlpha = y; pill(n >= 20 ? 'ABOUT 20 HOMES' : String(n), CW / 2, 690, '900 72px Figtree', '#1C1300', AMBER, 40, 112); g.globalAlpha = 1; }
}
function drawWin(t) {                                                               // the street wins
  bgDraw(); const u = pop(t, T.street5 - 0.1);
  ctext(g, 'WINNING POSTCODE', CW / 2, 120, '800 60px Inter', 'rgba(255,244,214,0.85)');
  if (u > 0) ctext(g, 'YOUR STREET', CW / 2, 330, `900 ${Math.round(170 * u)}px Figtree`, AMBER);
  const w = seg(t, T.win5 - 0.1, T.win5 + 0.2); if (w > 0) { g.globalAlpha = w; ctext(g, 'WITHOUT YOU', CW / 2, 560, '900 110px Figtree', '#FFFFFF'); g.globalAlpha = 1; }
  for (let i = 0; i < 60; i++) { const ph = (i * 0.618) % 1, x = (i * 97) % CW, y = ((t - T.street5) * 260 + ph * CHT) % CHT; if (t < T.street5) break; g.fillStyle = BALLC[i % 6]; g.save(); g.translate(x, y); g.rotate(t * 3 + i); g.fillRect(-9, -5, 18, 10); g.restore(); }
}
function drawStudy(t) {                                                             // the fear sells tickets
  bgDraw(); ctext(g, 'FEAR OF WATCHING', CW / 2, 150, '900 90px Figtree', CREAM); ctext(g, 'YOUR STREET WIN', CW / 2, 260, '900 90px Figtree', CREAM);
  const a = seg(t, T.sell6 - 0.1, T.sell6 + 0.25); g.globalAlpha = 0.35 + 0.65 * a;
  for (let k = 0; k < 5; k++) ticketIcon(250 + k * 175, 480, 150, 96, false);
  g.globalAlpha = a; pill('HELPS SELL TICKETS', CW / 2, 660, '900 70px Figtree', '#1C1300', AMBER, 40, 112); g.globalAlpha = 1;
}
function drawAlways(t) {                                                            // rehook: in trading you always find out
  bgNavy(); ctext(g, 'IN TRADING', CW / 2, 150, '800 64px Inter', 'rgba(255,255,255,0.8)');
  const a = seg(t, T.always7 - 0.1, T.always7 + 0.2); g.globalAlpha = a; ctext(g, 'YOU ALWAYS', CW / 2, 360, '900 140px Figtree', '#FFFFFF'); ctext(g, 'FIND OUT', CW / 2, 520, '900 140px Figtree', AMBER); g.globalAlpha = 1;
}
// a chart: a coin you skipped, with its jump
const SKIPW = (() => { const rr = rng(88031), w = [0]; for (let i = 0; i < 60; i++) w.push(w[i] + (rr() - 0.5) * 0.9); return w; })();
function sparkPath(w, k, x, y, ww, hh, lo, hi, col, lw) { const X = i => x + ww * i / (w.length - 1), Y = v => y + hh * (hi - v) / (hi - lo); g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); g.moveTo(X(0), Y(w[0]));
  const kk = Math.min(k, w.length - 1); for (let i = 1; i <= Math.floor(kk); i++) g.lineTo(X(i), Y(w[i])); g.stroke(); return [X(Math.floor(kk)), Y(w[Math.floor(kk)])]; }
function drawChart(t) {
  bgNavy(); ctext(g, 'A COIN YOU SKIPPED', CW / 2, 92, '900 64px Figtree', '#FFFFFF');
  const k = lerp(10, 48, seg(t, T.mChart + 0.1, T.jump)), j = seg(t, T.jump, T.jump + 0.5), w = SKIPW.slice(0, 49).concat([SKIPW[48] + 7 * eo(j)]);
  const tip = sparkPath(w, j > 0 ? 49 : k, 120, 200, 960, 440, -6, 10, j > 0 ? GRNC : '#9FB4E8', 9);
  if (j > 0) { g.fillStyle = GRNC; g.beginPath(); g.arc(tip[0], tip[1], 16, 0, 7); g.fill(); ctext(g, '+12%', tip[0] - 40, tip[1] - 70, '900 92px JBM', GRNC, 'right'); }
  const p = pop(t, T.proof8 - 0.05); if (p > 0.01) { g.save(); g.translate(CW / 2, 690); g.rotate(-0.06); g.scale(p, p); pill('PROOF?', 0, 0, '900 84px Figtree', '#FFFFFF', REDC, 40, 120); g.restore(); }
}
// twenty coins moving by pure chance, week after week (odds.py: independent random walks, 4% a day, no trend). The weeks below are one
// seeded draw from that model, chosen with one week out of eight where no coin reached +10%, so the picture says "most", not "all".
const WEEKS = (() => { for (let seed = 1; seed < 4000; seed++) { const rr = rng(88100 + seed), out = [];
    const gauss = () => { let u = 0, v = 0; while (u === 0) u = rr(); v = rr(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    for (let wk = 0; wk < 8; wk++) { const ch = []; for (let c = 0; c < 20; c++) ch.push(Math.exp(0.04 * Math.sqrt(7) * gauss()) - 1); out.push(ch); }
    const hits = out.map(ch => Math.max(...ch) >= 0.10); const best0 = out.map(ch => ch.indexOf(Math.max(...ch)));
    if (hits.filter(Boolean).length === 7 && !hits[2] && hits[0] && new Set(best0).size >= 6) { out.seed = seed; return out; } }
  throw new Error('no weeks'); })();
const WK_T = [0, 0.45, 0.9, 1.35, 1.8, 2.45, 2.9, 3.35].map(o => T.coins9 + 0.1 + o);   // when each week appears (S9); the gap at 5-6 keeps every flip off the 32 s segment join
for (const x of WK_T) if (Math.abs(x - 32) < 0.12) throw new Error('a week flips on the 32 s join');
const weekAt = t => { let k = -1; for (let i = 0; i < WK_T.length; i++) if (t >= WK_T[i]) k = i; return k; };
function drawWeeks(t) {
  bgNavy(); const k = weekAt(t);
  ctext(g, '20 COINS · PURE CHANCE', CW / 2, 64, '900 56px Figtree', '#FFFFFF');
  ctext(g, k < 0 ? 'NO TREND · 4% A DAY' : `WEEK ${k + 1}`, CW / 2, 122, '800 38px Inter', '#FFD27A');
  const ch = WEEKS[Math.max(0, k)], best = ch.indexOf(Math.max(...ch)), hit = ch[best] >= 0.10, fl = k >= 0 ? 1 - seg(t, WK_T[k], WK_T[k] + 0.35) : 0;
  for (let c = 0; c < 20; c++) { const col = c % 5, row = Math.floor(c / 5), x = 70 + col * 214, y = 170 + row * 112, v = ch[c], b = c === best && k >= 0;
    g.fillStyle = b && hit ? `rgba(59,224,142,${0.25 + 0.35 * fl})` : 'rgba(255,255,255,0.06)'; rrect(g, x, y, 200, 96, 14); g.fill();
    if (b && hit) { g.strokeStyle = GRNC; g.lineWidth = 5; rrect(g, x, y, 200, 96, 14); g.stroke(); }
    coinIcon(x + 38, y + 48, 24); ctext(g, k < 0 ? '·' : (v >= 0 ? '+' : '−') + Math.abs(v * 100).toFixed(0) + '%', x + 186, y + 50, '900 46px JBM', k < 0 ? '#9FB4E8' : v >= 0.10 ? GRNC : v >= 0 ? '#CFE8D8' : '#FF9A90', 'right'); }
  // the week strip: a dot per week, green when one coin got to +10%
  for (let i = 0; i < 8; i++) { const x = CW / 2 - 7 * 38 + i * 76, on = i <= k, h = WEEKS[i].some(v => v >= 0.10); g.fillStyle = !on ? 'rgba(255,255,255,0.18)' : h ? GRNC : '#5A6178'; g.beginPath(); g.arc(x, 650, 20, 0, 7); g.fill(); }
  const m = seg(t, T.most9 - 0.1, T.most9 + 0.25); if (m > 0) { g.globalAlpha = m; pill('MOST WEEKS: ONE IS UP 10%+', CW / 2, 740, '900 50px Figtree', '#1C1300', AMBER, 30, 80); g.globalAlpha = 1; }
}
function drawHit(t) {                                                               // twenty homes -> one ticket; twenty coins -> anything
  bgNavy(); const a = seg(t, T.twenty10 - 0.1, T.twenty10 + 0.25), b = seg(t, T.twenty10b - 0.1, T.twenty10b + 0.25);
  g.globalAlpha = a; ctext(g, '20 HOMES', 300, 200, '900 84px Figtree', '#FFFFFF'); ctext(g, '→', 600, 200, '900 84px Figtree', '#FFD27A'); ticketIcon(900, 200, 250, 150, false); g.globalAlpha = 1;
  if (b > 0) { g.globalAlpha = b; ctext(g, '20 COINS', 300, 520, '900 84px Figtree', '#FFFFFF'); ctext(g, '→', 600, 520, '900 84px Figtree', '#FFD27A');
    const n = Math.floor(c01((t - T.sell10) / 0.8) * 9.001); for (let i = 0; i < n; i++) coinIcon(780 + (i % 3) * 90, 450 + Math.floor(i / 3) * 70, 40);
    const y = seg(t, T.anything10 - 0.05, T.anything10 + 0.25); if (y > 0) { g.globalAlpha = b * y; pill('ANYTHING', 900, 700, '900 64px Figtree', '#1C1300', AMBER, 34, 96); } g.globalAlpha = 1; }
}
function drawEnd(t) { bgDraw(); ctext(g, "TONIGHT'S DRAW", CW / 2, 120, '900 108px Figtree', CREAM); for (let k = 0; k < 6; k++) ball(150 + k * 180, 420 + Math.sin(t * 2 + k) * 8, 74, '?', BALLC[k], 0); ctext(g, 'JUST IN CASE', CW / 2, 640, '900 86px Figtree', AMBER); }
const MODES = [[-99, 'draw'], [T.mSame, 'same'], [T.mOdds, 'odds'], [T.mPost, 'post'], [T.mWin, 'win'], [T.mStudy, 'study'], [T.mAlways, 'always'], [T.mChart, 'chart'], [T.mWeeks, 'weeks'], [T.mHit, 'hit'], [T.mEnd, 'end']];
const DRAW = { draw: drawDraw, same: drawSame, odds: drawOdds, post: drawPost, win: drawWin, study: drawStudy, always: drawAlways, chart: drawChart, weeks: drawWeeks, hit: drawHit, end: drawEnd };
const WIPE = 0.36;
function drawScreen(t) {
  let i = 0; while (i < MODES.length - 1 && t >= MODES[i + 1][0]) i++;
  const [t0, m] = MODES[i], u = seg(t, t0, t0 + WIPE);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  if (i > 0 && u < 1) { DRAW[MODES[i - 1][1]](t0); const x = CW * eio(u); g.save(); g.beginPath(); g.rect(0, 0, x, CHT); g.clip(); DRAW[m](t); g.restore(); g.fillStyle = 'rgba(255,240,200,0.9)'; g.fillRect(x - 6, 0, 12, CHT); }
  else DRAW[m](t);
  SCR.tx.needsUpdate = true;
}

// ───────────────────────── the coin signs: at the turn every house gets a chart over its door (the street is your watchlist of twenty coins)
const SIGNW = 256, SIGNH = 150;
const SIGNS = HOUSES.map((hs, k) => { const c = canvasTex(SIGNW, SIGNH), m = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.35), new THREE.MeshBasicMaterial({ map: c.tx, toneMapped: false, transparent: true }));
  m.position.set(hs.x, hs.h - 1.35, hs.sd * (ZF - 0.16)); m.rotation.y = hs.sd > 0 ? Math.PI : 0; m.visible = false; scene.add(m);
  const rr = rng(88200 + k), w = [0]; for (let i = 0; i < 24; i++) w.push(w[i] + (rr() - 0.5));
  return { k, c, m, w, last: '' }; });
const JUMPER = 3;                                                                    // the house whose coin jumps in S8 (left row, fourth from the near end)
const signIn = k => T.signs + (k % NH) * 0.07 + (k >= NH ? 0.035 : 0);
function signState(k, t) {                                                           // what the sign shows: ['spark'|'pct', value, colour key]
  if (t < T.jump) return ['spark', 0, ''];
  if (t < T.b9 + 0.1) return k === JUMPER ? ['pct', 0.12, 'up'] : ['spark', 0, ''];
  const wk = weekAt(t); if (wk >= 0 && t < T.b10) { const v = WEEKS[wk][k]; return ['pct', v, v >= 0.10 ? 'up' : v >= 0 ? 'pos' : 'neg']; }
  if (t < T.b10) return ['spark', 0, ''];
  return k === JUMPER ? ['pct', 0.12, 'up'] : ['spark', 0, 'dim'];
}
function drawSign(s, st) {
  const key = st.join('|'); if (key === s.last) return; s.last = key; const gg = s.c.g; gg.clearRect(0, 0, SIGNW, SIGNH);
  gg.fillStyle = st[2] === 'up' ? '#0F3A28' : '#0B1024'; rrect(gg, 4, 4, SIGNW - 8, SIGNH - 8, 18); gg.fill(); gg.strokeStyle = st[2] === 'up' ? '#3BE08E' : 'rgba(247,166,0,0.85)'; gg.lineWidth = 6; rrect(gg, 4, 4, SIGNW - 8, SIGNH - 8, 18); gg.stroke();
  if (st[0] === 'spark') { gg.strokeStyle = st[2] === 'dim' ? 'rgba(159,180,232,0.55)' : '#9FB4E8'; gg.lineWidth = 7; gg.lineJoin = 'round'; gg.beginPath(); s.w.forEach((v, i) => { const x = 22 + i * (SIGNW - 44) / (s.w.length - 1), y = SIGNH / 2 - v * 18; i ? gg.lineTo(x, y) : gg.moveTo(x, y); }); gg.stroke(); }
  else { const v = st[1], col = st[2] === 'up' ? '#3BE08E' : st[2] === 'pos' ? '#CFE8D8' : '#FF8A80'; ctext(gg, (v >= 0 ? '+' : '−') + Math.abs(v * 100).toFixed(0) + '%', SIGNW / 2, SIGNH / 2 + 4, '900 74px JBM', col); }
  s.c.tx.needsUpdate = true;
}
const signGlow = new THREE.PointLight(0x3BE08E, 0, 10, 1.4); scene.add(signGlow);

// ───────────────────────── people: you, the clerk, the neighbours (walking, on their steps, queueing at the kiosk)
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
const YOU0 = [KX + 2.55, KZ];
const HAIRS0 = [0x4A3222, 0x1C1C22];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const youG = figure({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16 }); youG.userData.body.material = YOU_MAT; youG.position.set(YOU0[0], 0, YOU0[1]); youG.rotation.y = faceTo(-1, 0);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.72, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false })); youRing.position.set(YOU0[0], 0.09, YOU0[1]); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 8, 1.3); youLight.position.set(YOU0[0], 2.6, YOU0[1] + 0.8); scene.add(youLight);
const clerk = figure({ robe: 0x2F6FB8, skin: SKIN[1], short: 0x1C1C22, left: true }); clerk.position.set(KX + 0.35, 0, KZ); clerk.rotation.y = faceTo(1, 0);
// two neighbours chatting on the corner (they are on the cover)
const CHAT = [[YOU0[0] + 2.2, -8.3, -1, 0.4], [YOU0[0] + 3.1, -8.8, -1, -0.5]].map(([x, z, fx, fz], k) => { const m = figure({ robe: [0x3E6B8A, 0xD94F70][k], skin: SKIN[(k * 2 + 2) % 5], short: HAIRS0[k] }); m.position.set(x, 0, z); m.rotation.y = faceTo(k ? -0.9 : 0.9, k ? -0.4 : 0.4); return m; });
// the ticket (a small cream card) passed from the clerk to you
const TK_TX = (() => { const c = canvasTex(256, 160), gg = c.g; gg.fillStyle = '#FFF4D6'; rrect(gg, 0, 0, 256, 160, 16); gg.fill(); gg.fillStyle = '#C8423A'; gg.fillRect(0, 22, 256, 34); gg.fillStyle = '#1C1300'; for (let k = 0; k < 6; k++) gg.fillRect(20 + k * 38, 92, 26, 30); c.tx.needsUpdate = true; return c.tx; })();
const ticket = new THREE.Sprite(new THREE.SpriteMaterial({ map: TK_TX, transparent: true, depthWrite: false })); ticket.scale.set(0.5, 0.31, 1); scene.add(ticket);
// the queue at the kiosk: three neighbours walk up behind you when the fear sells tickets
const QPOS = [[YOU0[0] + 1.25, KZ + 0.05], [YOU0[0] + 2.45, KZ - 0.05], [YOU0[0] + 3.65, KZ + 0.1]];
const QUEUE = QPOS.map(([x, z], k) => { const m = figure({ robe: TOPS[(k * 3 + 1) % 10], skin: SKIN[(k * 2 + 1) % 5], short: HAIRS[(k + 2) % 6], s: 0.95 + k * 0.04 }); return { m, x, z, from: [x + 6 + k * 2.2, z + (k - 1) * 0.5], t0: T.queue + k * 0.32 }; });
// neighbours walking on both pavements
const WALK = [{ a: -36, b: 8, z: 3.9, v: 1.05, o: 0.62, top: 0x3B6FB8 }, { a: 8, b: -36, z: 4.6, v: 0.95, o: 0.18, top: 0xD9664A }, { a: -36, b: 1, z: -3.7, v: 0.85, o: 0.55, top: 0xE8E2D0 },
  { a: 1, b: -36, z: -4.6, v: 1.1, o: 0.82, top: 0x4C9A62 }, { a: -36, b: 8, z: 4.3, v: 0.8, o: 0.35, top: 0x7A4FA0 }, { a: 8, b: -36, z: 3.6, v: 0.9, o: 0.95, top: 0xE0A23A },
  { a: -37, b: -31, z: 2.2, v: 0.5, o: 0.1, top: 0x2FA39A }, { a: -31, b: -37, z: -1.8, v: 0.55, o: 0.6, top: 0xC8423A }];
WALK.forEach((p, i) => { p.m = figure({ robe: p.top, skin: SKIN[(i * 2 + 3) % 5], short: HAIRS[(i + 1) % 6] }); });
// neighbours on their steps: they come out when the street wins and cheer (arms up), again at the end
const STEPS = HOUSES.filter((h, k) => k % 2 === 0 || k === JUMPER).map((h, j) => { const m = figure({ robe: TOPS[(j * 7 + 2) % 10], skin: SKIN[(j * 3 + 2) % 5], short: HAIRS[j % 6], s: 0.92 + (j % 3) * 0.05 });
  return { m, x: h.x + (j % 2 ? 0.5 : -0.5), z: h.sd * (ZF + 0.9), z0: h.sd * (ZF + 0.1), sd: h.sd, ph: j * 0.7, k: h.i + (h.sd > 0 ? NH : 0) }; });
// a car rolls down the street (frame 0 onwards), and the prize car arrives with a bow when the street wins
const roller = car(0x2F6FB8); scene.add(roller);
const prize = car(0xF2F2F2); scene.add(prize);
const BOW = (() => { const b = new GB(); b.box(0.2, 0.08, 1.9, 0xE8414A, 0, 1.72, 0); b.box(4.0, 0.08, 0.2, 0xE8414A, 0, 1.72, 0); b.ball(0.32, 0, 0xE8414A, 0, 1.92, 0.25, 1.3, 0.7, 0.6); b.ball(0.32, 0, 0xE8414A, 0, 1.92, -0.25, 1.3, 0.7, 0.6); return b.mesh(); })(); prize.add(BOW);
const PRIZE_AT = [-11.0, 1.1];
function updatePeople(t) {
  WALK.forEach((p, i) => { const L = Math.abs(p.b - p.a), u = ((t * p.v / L + p.o) % 1 + 1) % 1, x = lerp(p.a, p.b, u); p.m.position.set(x, 0.04 * Math.abs(Math.sin(t * 7 + i)), p.z); p.m.rotation.y = p.b > p.a ? 0 : Math.PI; p.m.userData.arm.rotation.z = 0.15 + 0.2 * Math.sin(t * 7 + i); });
  const cheer = Math.max(win(t, T.confetti - 0.3, T.b6 + 0.6, 0.4, 0.6), win(t, T.b11 + 0.4, DUR + 1, 0.6, 0.1) * 0.8);
  STEPS.forEach((s, j) => { const out = Math.max(win(t, T.confetti - 0.5 + j * 0.03, T.b6 + 1.2, 0.5, 0.8), win(t, T.b11 + 0.2, DUR + 1, 0.8, 0.1), t < 2.6 ? 1 : 0, t > T.signs && t < T.b9 ? 0.6 : 0);
    s.m.position.set(s.x, cheer * 0.12 * Math.abs(Math.sin(t * 6 + s.ph)), lerp(s.z0, s.z, out)); s.m.rotation.y = faceTo(0, -s.sd); s.m.visible = out > 0.02;
    s.m.userData.arm.rotation.z = 0.15 + 2.2 * cheer * (0.6 + 0.4 * Math.sin(t * 8 + s.ph)); });
  QUEUE.forEach((q, k) => { const u = eio(seg(t, q.t0, q.t0 + 1.2)); q.m.visible = t > q.t0 - 0.05; q.m.position.set(lerp(q.from[0], q.x, u), 0.05 * Math.abs(Math.sin(t * 7 + k)) * (u < 1 ? 1 : 0), lerp(q.from[1], q.z, u)); q.m.rotation.y = faceTo(-1, 0); });
  CHAT.forEach((m, k) => { m.userData.arm.rotation.z = 0.15 + 0.5 * Math.max(0, Math.sin(t * 2.2 + k * 2)); m.position.y = 0.01 * Math.sin(t * 1.6 + k); });
  { const x = lerp(9, -46, ((t * 3.2 / 55) % 1 + 1) % 1); roller.position.set(x, 0, -0.75); roller.rotation.y = Math.PI; }
  { const u = eo(seg(t, T.confetti - 0.6, T.confetti + 1.1)), vis = t > T.confetti - 0.6 && t < T.rehook + 0.2; prize.visible = vis; prize.position.set(lerp(18, PRIZE_AT[0], u), 0, PRIZE_AT[1]); prize.rotation.y = Math.PI; }
  // you: take the ticket, look at it; later the coins pile up
  const arm = youG.userData.arm; arm.rotation.z = 0.15 + 1.1 * win(t, 0.5, 3.4, 0.35, 0.4) + 1.0 * win(t, T.ticket10 - 0.4, T.b11 + 0.3, 0.3, 0.4);
  youG.rotation.y = faceTo(-1, 0) - 0.55 * win(t, T.b5, T.rehook, 0.4, 0.4);
  clerk.userData.arm.rotation.z = 0.15 + 1.2 * win(t, -1, 1.1, 0.01, 0.3);
}
function updateTicket(t) {
  const hand0 = [KX + 1.2, 1.3, KZ + 0.05], hand1 = [YOU0[0] - 0.42, 1.42, YOU0[1] + 0.06], u = eio(seg(t, -0.2, 1.0));
  const showA = t < T.turn + 0.3, showB = t > T.ticket10 - 0.4 && t < DUR + 1;
  ticket.visible = showA || showB; const p = showA ? [lerp(hand0[0], hand1[0], u), lerp(hand0[1], hand1[1], u) + 0.25 * Math.sin(Math.PI * u), lerp(hand0[2], hand1[2], u)] : [hand1[0], 1.55, hand1[2]];
  ticket.position.set(p[0], p[1] + (t > 1.0 && showA ? 0.06 * Math.sin(t * 3) : 0), p[2]); const sc = showB ? 0.62 * pop(t, T.ticket10 - 0.4) : 0.5; ticket.scale.set(sc, sc * 0.62, 1);
}

// ───────────────────────── confetti (the street wins; and at the end over the house whose coin jumped), coins streaming to you
const NCF = 560, cfM = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.22, 0.13), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, toneMapped: false }), NCF); cfM.frustumCulled = false; scene.add(cfM);
const CF = []; { const rr = rng(88301), cols = [0xE8414A, 0xF7A600, 0x3B9BE0, 0x3BC47A, 0xB05AE0, 0xFFF4D6]; for (let i = 0; i < NCF; i++) { const burst = i < 460 ? 0 : 1;
  CF.push({ burst, x: burst ? hx0(JUMPER) + (rr() - 0.5) * 3 : -9 + (rr() - 0.5) * 24, z: burst ? -(ZF + 0.5) + (rr() - 0.5) * 2 : (rr() - 0.5) * 9, y0: burst ? 8 + rr() * 2 : 9 + rr() * 6, vy: 1.2 + rr() * 1.5, sw: rr() * 6.28, sp: 2 + rr() * 4, col: new THREE.Color(cols[i % 6]), d: rr() * 0.8 }); } }
const _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler();
CF.forEach((c, i) => cfM.setColorAt(i, c.col));
function updateConfetti(t) {
  CF.forEach((c, i) => { const t0 = c.burst ? T.jump + c.d * 0.4 : T.confetti + c.d, t1 = c.burst ? T.b9 - 0.2 : T.rehook + 0.3, on = t >= t0 && t < t1 + 1.0, u = t - t0;
    if (!on) { cfM.setMatrixAt(i, _m4.makeScale(0, 0, 0)); return; }
    const y = c.y0 - c.vy * u, fade = 1 - seg(t, t1, t1 + 1.0); _p.set(c.x + Math.sin(u * 1.7 + c.sw) * 0.6, Math.max(0.05, y), c.z + Math.cos(u * 1.3 + c.sw) * 0.5);
    _e.set(u * c.sp, u * c.sp * 0.7, c.sw); _q.setFromEuler(_e); _s.setScalar(fade * (y > 0.06 ? 1 : 0.8)); cfM.setMatrixAt(i, _m4.compose(_p, _q, _s)); });
  cfM.instanceMatrix.needsUpdate = true; cfM.instanceColor.needsUpdate = true;
}
const COIN_TX = (() => { const c = canvasTex(128, 128), gg = c.g; const gr = gg.createRadialGradient(56, 50, 10, 64, 64, 62); gr.addColorStop(0, '#FFE58A'); gr.addColorStop(1, '#D89A14'); gg.fillStyle = gr; gg.beginPath(); gg.arc(64, 64, 60, 0, 7); gg.fill(); gg.strokeStyle = '#A86E06'; gg.lineWidth = 6; gg.stroke(); c.tx.needsUpdate = true; return c.tx; })();
const COIN_SM = new THREE.SpriteMaterial({ map: COIN_TX, transparent: true, depthWrite: false });
const FLY = HOUSES.map((h, k) => { const s = new THREE.Sprite(COIN_SM); s.scale.setScalar(0.55); s.visible = false; scene.add(s); return { s, from: [h.x, h.h - 1.35, h.sd * (ZF - 0.3)], t0: T.stream + (k % NH) * 0.09 + (k >= NH ? 0.045 : 0), k }; });
const PILE = [[0.45, 0.25, 0.3], [-0.4, 0.25, 0.35], [0.1, 0.25, 0.6], [0.6, 0.55, 0.05], [-0.2, 0.55, 0.15], [0.3, 0.85, 0.35]];
function updateFly(t) {
  FLY.forEach((f, k) => { const u = seg(t, f.t0, f.t0 + 1.25), to = PILE[k % PILE.length], dst = [YOU0[0] + to[0], to[1] + 0.2 + 0.12 * Math.floor(k / PILE.length), YOU0[1] + to[2]];
    f.s.visible = t > f.t0 && t < DUR + 1; if (!f.s.visible) return; const e = eio(u);
    f.s.position.set(lerp(f.from[0], dst[0], e), lerp(f.from[1], dst[1], e) + 4.0 * Math.sin(Math.PI * u), lerp(f.from[2], dst[2], e)); f.s.scale.setScalar(u < 1 ? 0.55 : 0.42); });
}

// ───────────────────────── camera path (spherical keys around a target; `dn` = degrees the target sits below the middle of the frame)
const HJ = HOUSES[JUMPER];
const CAM = [
  { t: 0, tg: [-6, 3.0, -5], d: 48, az: 93, el: 4, dn: 4 },                                             // frame 0: your street from behind you at the kiosk, the screen at the far end
  { t: 1.05, tg: [-6, 3.0, -5], d: 40.5, az: 92, el: 4.5, dn: 4, mv: 1 },
  { t: 2.8, tg: [5.65, 1.4, -6.1], d: 12, az: 58, el: 6, dn: 3, mv: 1 },                                 // "a lottery ticket": you, the clerk, the ticket in your hand
  { t: T.win1 + 0.2, tg: [5.65, 1.45, -6.1], d: 11.2, az: 55, el: 6, dn: 3 },
  { t: T.crypto2 + 0.8, tg: [SX, SY - 0.3, 0], d: 40, az: 90, el: 4, dn: 1.2, mv: 1 },                  // the turn: down the street to the screen as the ticket becomes a coin
  { t: T.why2 + 0.3, tg: [SX, SY - 0.3, 0], d: 38.5, az: 91, el: 4, dn: 1.2 },
  { t: T.odds3 + 0.45, tg: [SX, SY - 0.3, 0], d: 39.5, az: 89, el: 4, dn: 1.2, mv: 1 },                 // the odds, your numbers, "you'd know"
  { t: 11.0, tg: [SX, SY - 0.3, 0], d: 37, az: 90, el: 4, dn: 1.2 },
  { t: T.postcode4 + 0.3, tg: [-15, 0.5, -2], d: 85, az: 84, el: 35, dn: 4, mv: 1 },                    // up over the street: your postcode, about twenty homes
  { t: T.homes4 + 0.6, tg: [-15, 0.5, -2], d: 82, az: 88, el: 36, dn: 4 },
  { t: T.street5 + 0.3, tg: [-4, 2.0, -4], d: 36, az: 93, el: 6, dn: 3, mv: 1 },                        // the street wins without you: confetti, the prize car, the neighbours out
  { t: T.found6, tg: [-4, 2.0, -4], d: 34.5, az: 92, el: 6, dn: 3 },
  { t: T.sell6 + 0.2, tg: [6.5, 1.6, -6.2], d: 16, az: 55, el: 6, dn: 2, mv: 1 },                        // the fear sells tickets: the queue at the kiosk
  { t: T.rehook + 0.1, tg: [6.5, 1.6, -6.2], d: 15.2, az: 58, el: 6, dn: 2 },
  { t: T.always7 + 0.25, tg: [-18, 4.5, 0], d: 54, az: 89, el: 4, dn: 3, mv: 1 },                         // rehook: every house gets a chart
  { t: T.find7 + 0.45, tg: [-18, 4.5, 0], d: 51, az: 89, el: 4, dn: 3 },
  { t: T.chart8 + 0.15, tg: [HJ.x, HJ.h - 1.2, -(ZF - 0.2)], d: 12.5, az: 52, el: 10, dn: 2.0, mv: 1 },   // one coin you skipped: its sign over a door (the camera stays over the road)
  { t: T.jumps8 + 0.25, tg: [HJ.x, HJ.h - 1.2, -(ZF - 0.2)], d: 11.8, az: 50, el: 10, dn: 2.0 },
  { t: T.proof8 + 0.25, tg: [HJ.x, HJ.h - 1.2, -(ZF - 0.2)], d: 15, az: 60, el: 13, dn: 2.0, mv: 1 },     // "proof?": back a step, still on the sign
  { t: T.b9 + 0.5, tg: [SX, SY - 0.4, 0], d: 40, az: 90, el: 4, dn: 1.2, mv: 1 },                       // the screen: twenty coins, week after week
  { t: T.most9 + 0.1, tg: [SX, SY - 0.4, 0], d: 39, az: 91, el: 4, dn: 1.2 },
  { t: T.percent9 + 0.5, tg: [SX, SY - 0.4, 0], d: 38, az: 90, el: 4, dn: 1.2 },
  { t: T.homes10 + 0.6, tg: [5.65, 1.4, -6.1], d: 12, az: 58, el: 6, dn: 3, mv: 1 },                     // twenty homes -> one ticket: you
  { t: T.coins10 + 0.15, tg: [5.65, 1.4, -6.1], d: 11.4, az: 56, el: 6, dn: 3 },
  { t: T.anything10 + 0.3, tg: [-6, 2.4, -4], d: 42, az: 96, el: 8, dn: 2, mv: 1 },                      // the coins stream from every house to you
  { t: T.b11 + 0.3, tg: [-6, 2.4, -4], d: 41, az: 96, el: 8, dn: 2 },
  { t: T.b11 + 2.2, tg: [-6, 2.6, -4], d: 46, az: 97, el: 10, dn: 2.4, mv: 1 },                          // dusk: the street, you with your ticket and your coins, under the last card
  { t: DUR + 0.4, tg: [-6, 2.6, -4], d: 47.5, az: 98, el: 10, dn: 2.4 },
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

// ───────────────────────── overlay (captions, the word, labels, the last card)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null, brdEl = null, wrdEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl && e !== brdEl && e !== wrdEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
let YMIN = SH ? 700 : 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));
const chunks = [];
{
  let clause = []; let si = 0;
  const flush = () => { const n = clause.length; if (!n) return; const k = Math.ceil(n / 3); let i = 0; for (let c = 0; c < k; c++) { const size = Math.ceil((n - i) / (k - c)); chunks.push({ ws: clause.slice(i, i + size) }); i += size; } clause = []; };
  for (const w of TIM.words) { if (w.si !== si) { flush(); si = w.si; } clause.push(w); if (/[.,?!:”]$/.test(w.t)) flush(); }
  flush();
  chunks.forEach(c => { c.s = c.ws[0].s - 0.07; c.e = c.ws[c.ws.length - 1].e; });
  chunks[0].s = -1;
  chunks.forEach((c, i) => { const nx = chunks[i + 1]; c.hide = nx ? Math.min(nx.s, c.e + 0.5) : c.e + 0.8; });
}
const capEl = document.getElementById('cap'); let capIdx = -2, capTop = -1;
function updateCaption(t) {
  const ct = Math.round(300 + SH); if (ct !== capTop) { capTop = ct; capEl.style.top = ct + 'px'; }
  let idx = -1; for (let i = 0; i < chunks.length; i++) if (t >= chunks[i].s && t < chunks[i].hide) { idx = i; break; }
  if (idx !== capIdx) { capIdx = idx; capEl.innerHTML = idx < 0 ? '' : chunks[idx].ws.map(w => `<span class="w${w.kw ? ' kw' : ''}">${w.t.replace(/&/g, '&amp;')}</span>`).join(''); }
  if (idx < 0) return;
  const c = chunks[idx], spans = capEl.children, cover = idx === 0 && t < c.ws[0].s - 0.05;
  c.ws.forEach((w, i) => { const nx = c.ws[i + 1]; const st = cover ? 'cur' : t < w.s - 0.05 ? 'fut' : (nx && t >= nx.s - 0.05) ? 'said' : 'cur'; const cl = 'w' + (w.kw ? ' kw' : '') + (st === 'cur' ? '' : ' ' + st); if (spans[i].className !== cl) spans[i].className = cl; });
}
const mark = l => l.replace(/\*([^*]+)\*/g, '<em>$1</em>');
// ── the word (OPEN text = word, 21 Dec 2026): one giant word at y 215-420 from frame 0; it lifts away when the first sentence ends (T.wordOut).
if (WRD) { const st = document.createElement('style'); st.textContent = `
.wrd{z-index:7;}
.wrd span{display:block;font:800 210px/1 'Figtree',sans-serif;letter-spacing:-6px;white-space:nowrap;}
.wrd .o{position:absolute;left:0;top:0;color:#12131C;-webkit-text-stroke:26px #12131C;text-shadow:0 14px 0 #12131C,0 24px 46px rgba(5,7,20,.6);}
.wrd .f{position:relative;color:#FFFFFF;}
.wrd em{font-style:normal;color:#F7A600;}
`; document.head.appendChild(st);
  wrdEl = mk('wrd', `<span class="o">${WRD.text.replace(/&/g, '&amp;')}</span><span class="f">${WRD.text.replace(/&/g, '&amp;').replace(/([?!]+)$/, '<em>$1</em>')}</span>`); }
const youTag = mk('tag am', 'you'), tkTag = mk('tag', 'just in case');
const chip = mk('chip', ''), chipA = mk('chip am', 'same thing · with crypto');
const rehookChip = mk('chip am', 'in trading · always');
const numTags = HOUSES.map((h, k) => mk('tag', String(k + 1)));
const noTkTag = mk('tag grey', 'you · no ticket'), studyTag = mk('tag', 'Zeelenberg & Pieters, 2004');
const proofQ = mk('chip', 'proof?'); proofQ.style.background = '#FF5A4E'; proofQ.style.borderColor = '#FF5A4E';
const proofTag = mk('tag gr', '▲ +12% · without you'), pileTag = mk('tag am', 'just in case · ×20');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (wrdEl) { const w = wrdEl.querySelector('.f').offsetWidth; if (w > 960) wrdEl.querySelectorAll('span').forEach(s => { s.style.fontSize = (210 * 960 / w).toFixed(1) + 'px'; }); }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Regret: Zeelenberg & Pieters 2004 (Dutch Postcode Lottery). ~19 homes a postcode: Kuhn et al., NBER.\nCoins: odds.py, 20 independent random walks, 4% a day, no trend. Not advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };

function updateUI(t) {
  SH = shAt(t); YMIN = SH0 ? 540 + 160 * SH / SH0 : 540;
  updateCaption(t);
  if (wrdEl) { const u = seg(t, T.wordOut, T.wordOut + 0.42); place(wrdEl, W / 2, 318 - 150 * eio(u), 1 - u, 1 - 0.32 * eio(u)); }
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  // you
  const atKiosk = Math.max(win(t, -1, T.crypto2 + 0.3, 0.01, 0.25), win(t, T.fear6 + 0.3, T.rehook + 0.1, 0.25, 0.2), win(t, T.homes10 + 0.6, T.b11 + 0.2, 0.25, 0.25), win(t, T.b11 + 2.2, DUR + 1, 0.3, 0.1));
  putW(youTag, proj(YOU0[0], 2.3, YOU0[1]), atKiosk, 1);
  putW(tkTag, proj(YOU0[0] + 0.1, 2.0, YOU0[1] - 0.4), win(t, T.know1, T.crypto2 + 0.2, 0.2, 0.2), pop(t, T.know1), 1);
  put(chipA, W / 2, 472, win(t, T.crypto2 + 0.1, T.why2 + 0.1, 0.2, 0.2), pop(t, T.crypto2 + 0.1));
  // about twenty homes: the houses count off 1..20 as "twenty" is said
  HOUSES.forEach((h, k) => { const t0 = T.twenty4 - 0.15 + k * 0.026, o = win(t, t0, T.b5 + 0.1, 0.12, 0.25); if (o <= 0.001) return place(numTags[k], 0, 0, 0);
    const p = proj(h.x, h.h + 3.2, h.sd * (ZF + HD / 2)); place(numTags[k], p[0], p[1], p[2] ? o : 0, pop(t, t0)); });
  putW(noTkTag, proj(YOU0[0], 2.75, YOU0[1]), win(t, T.watch5 - 0.1, T.b6 + 0.4, 0.2, 0.25), pop(t, T.watch5 - 0.1));
  put(studyTag, W / 2, 1330, win(t, T.found6 - 0.05, T.rehook - 0.1, 0.25, 0.25), pop(t, T.found6 - 0.05));
  put(rehookChip, W / 2, 412, win(t, T.trading7 + 0.05, T.b8 - 0.1, 0.18, 0.2), pop(t, T.trading7 + 0.05));
  putW(proofTag, proj(HJ.x, HJ.h + 0.1, -(ZF - 0.2)), win(t, T.jump + 0.25, T.b9 + 0.2, 0.2, 0.25), pop(t, T.jump + 0.25));
  putW(proofQ, proj(HJ.x, HJ.h - 2.6, -(ZF - 0.2)), win(t, T.proof8 - 0.05, T.b9 + 0.35, 0.15, 0.25), pop(t, T.proof8 - 0.05) * 1.25);
  putW(pileTag, proj(YOU0[0], 2.9, YOU0[1]), win(t, T.anything10 - 0.1, T.b11 + 0.1, 0.2, 0.25), pop(t, T.anything10 - 0.1), 1);
  // chips (one line that says where we are)
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.dutch4, Math.min(T.twenty4 - 0.2, 13.0), 'one Dutch lottery · your postcode'], [T.coin8 - 0.05, T.jump - 0.1, 'every house · a coin you skipped'], [T.chance9 - 0.1, T.most9 - 0.1, '20 coins · pure chance']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 940, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
const WINS = HOUSES.flatMap(h => h.m.userData.win.map(w => [h, w]));
const winLights = (() => { const b = new GB(); for (const [h, w] of WINS) { const s = h.sd > 0 ? -1 : 1; b.box(0.5, 0.8, 0.04, 0xFFFFFF, h.x - s * 0 + (h.sd > 0 ? -w[0] : w[0]), w[1], h.sd * (ZF + HD / 2) + (h.sd > 0 ? -w[2] : w[2]) * 1.0); } const m = new THREE.Mesh(b.geo(), new THREE.MeshBasicMaterial({ vertexColors: true, color: 0xFFD58A, transparent: true, opacity: 0, toneMapped: false })); scene.add(m); return m; })();
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  updatePeople(t); updateTicket(t); updateConfetti(t); updateFly(t); drawScreen(t);
  SIGNS.forEach((sg, k) => { const u = back(seg(t, signIn(k), signIn(k) + 0.3)); sg.m.visible = t > signIn(k); if (!sg.m.visible) return; sg.m.scale.setScalar(Math.max(0.001, u)); drawSign(sg, signState(k, t)); });
  { const j = Math.max(win(t, T.jump, T.b9 + 0.1, 0.15, 0.4), win(t, T.b10 + 0.2, DUR + 1, 0.5, 0.1) * 0.8); signGlow.position.set(HJ.x, HJ.h - 1.0, -(ZF - 1.6)); signGlow.intensity = 30 * j; }
  youRing.scale.setScalar(1.15 + 0.08 * Math.sin(t * 5)); YOU_MAT.emissiveIntensity = 0.12 + 0.5 * night; youLight.intensity = 10 * night;
  winLights.material.opacity = 0.85 * seg(night, 0.3, 0.8); scrGlow.intensity = 8 + 18 * night;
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
  const boxes = [[SX - 6.5, SX + 0.4, -13.2, 13.2, 0, 20, 'screen building'], [KX - 1.7, KX + 1.8, KZ - 1.9, KZ + 1.9, 0, 4.2, 'kiosk']];
  for (const h of HOUSES) boxes.push([h.x - HW / 2, h.x + HW / 2, h.sd > 0 ? ZF : -(ZF + HD), h.sd > 0 ? ZF + HD : -ZF, 0, h.h + 3.0, 'house']);
  boxes.push([YOU0[0] - 0.4, YOU0[0] + 0.4, YOU0[1] - 0.4, YOU0[1] + 0.4, 0, 1.9, 'you']);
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', modes: MODES.slice(1).map(m => [r3(m[0]), m[1]]), weeks: WK_T.map((x, k) => [r3(x), WEEKS[k].some(v => v >= 0.10) ? 1 : 0]), seed: WEEKS.seed,
  signs: SIGNS.map((s, k) => r3(signIn(k))).filter((x, k) => k % 2 === 0), queue: QUEUE.map(q => r3(q.t0 + 1.2)), fly: FLY.map(f => r3(f.t0 + 1.25)).filter((x, k) => k % 3 === 0), nums: [0, 5, 10, 15, 19].map(k => r3(T.twenty4 - 0.15 + k * 0.026)), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 210px Figtree', '900 108px Figtree', '900 84px Figtree', '900 52px Figtree', '800 30px JBM', '900 64px JBM', '900 46px JBM', '800 118px JBM', '700 22px Inter', '800 38px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '800 58px JBM', '800 22px Inter', '700 19px Inter', '900 74px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
