// Butter Side Down — episode 37, turn format (SKILL.md §0). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video, a café terrace on a Sunday morning. Your toast slides off the table and lands butter side down, and so does
// everybody's. The picture changes meaning, not place: at the turn the menu board flips into a price chart that falls to a red floor; the toast
// rewinds and falls again in slow motion (about half a turn from an ordinary table, Matthews 1995); a 3 m table rises out of the terrace and its
// toast comes all the way round; then your table becomes your leverage and sinks to 1% high; a black cat walks past; the race board draws eleven
// fifty-fifty prices from the entry (ten hit the floor first, odds.py); evening falls on the terrace.
import * as THREE from 'three';
import { SKIN, rng, GB, person, TOAST_G, SPLAT_G, TABLE_TOP, TABLE_LEG, TABLE_BASE, PLATE, CUP_SAUCER, CAFE_CHAIR, blackCat } from './kit.js';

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
const R = rng(20261202);
const OPEN = Object.assign({ words: 'scene', text: 'captions', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                                   // the second event: the toast at the next table goes first
  slides: wt(1, 'slides'), table1: wt(1, 'table'), butter1: wt(1, 'butter'), side1: wt(1, 'side'), down1: wt(1, 'down'),
  turn: S(2) - 0.05, trades: wt(2, 'trades'), land2: wt(2, 'land'), same: wt(2, 'same'),          // the turn: a jump to trading
  why: S(3) - 0.05,
  b4: S(4) - 0.05, tips: wt(4, 'tips'), edge: wt(4, 'edge'), spin: wt(4, 'spin'),
  b5: S(5) - 0.05, ordinary: wt(5, 'ordinary'), half: wt(5, 'half'), turn5: wt(5, 'turn'),
  b6: S(6) - 0.05, three: wt(6, 'three'), metres: wt(6, 'metres'), land6: wt(6, 'land'), up6: wt(6, 'up', 1),
  b7: S(7) - 0.05, lev1: wt(7, 'leverage', 0), table7: wt(7, 'table', 0), more: wt(7, 'more'), lev2: wt(7, 'leverage', 1), lower: wt(7, 'lower'),
  b8: S(8) - 0.05, hundred: wt(8, 'hundred'), one8: wt(8, 'one'), high: wt(8, 'high'),
  rehook: S(9) - 0.05, losing: wt(9, 'losing'), feels: wt(9, 'feels'), bad9: wt(9, 'bad'), luck9: wt(9, 'luck'),
  b10: S(10) - 0.05, isnt: wt(10, "isn't"), waiting: wt(10, 'waiting'), ten10: wt(10, 'ten'), rise: wt(10, 'rise'),
  b11: S(11) - 0.05, fifty: wt(11, 'fifty-fifty'), floor11: wt(11, 'floor'), first11: wt(11, 'first'), ten11: wt(11, 'ten'), eleven: wt(11, 'eleven'),
  b12: S(12) - 0.05, toast12: wt(12, 'toast'), room: wt(12, 'room'), turn12: wt(12, 'turn'), neither: wt(12, 'neither'), trade12: wt(12, 'trade'),
  b13: S(13) - 0.05, maybe1: wt(13, 'maybe', 0), luck13: wt(13, 'luck'), maybe2: wt(13, 'maybe', 1), set: wt(13, 'set'), low: wt(13, 'low'),
  end: E(13),                                                                                     // the last word ends here; the rest is the hold on the last card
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
const camera = new THREE.PerspectiveCamera(35, W / H, 0.2, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.05; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  NIGHT: P(0x070B24, 0x141C4B, 0x30326A, 0x262A5E, 0xB4C2FF, 2.1, 0x5567C4, 0x3A3048, 1.55, 1, 1, 250, 42, 0xFFF4D6, 30),
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 216, 52, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.5, 0, 0.1, 236, 26, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.6, 0xA98AC0, 0x8A5A44, 1.2, 0.12, 0.5, 246, 12, 0xFFB060, 50),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.7, 0x5A62B0, 0x3A2A40, 1.15, 0.65, 0.85, 252, 36, 0xFFF4D6, 30),
};
// a Sunday on the terrace: bright breakfast light, golden for the hit, sunset under the last line
const SKY = [[0, 'DAY'], [T.b12 - 0.4, 'DAY'], [T.b12 + 1.4, 'GOLDEN'], [T.b13 - 0.1, 'GOLDEN'], [T.b13 + 2.2, 'SUNSET'], [DUR + 1, 'SUNSET']];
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

// ───────────────────────── the terrace: paving, a café front with an awning and a menu board, low planters, string lights
const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xD6C9AE })); ground.receiveShadow = true; scene.add(ground);
const world = new GB();
for (let i = -5; i < 5; i++) for (let k = -6; k < 5; k++) world.box(0.98, 0.02, 0.98, (i + k) & 1 ? 0xEADFCB : 0xDDCFB4, i + 0.5, 0.01, k + 0.5);       // terrace slabs
const FZ = -5.6;                                                                                  // the café front
world.box(20, 5.2, 4.4, 0xF1E2C6, 0, 2.6, FZ - 2.2); world.box(20.2, 0.5, 4.6, 0xC9B79A, 0, 0.25, FZ - 2.2);                    // building + base
world.box(20.4, 0.4, 4.8, 0xB8423A, 0, 5.25, FZ - 2.2);                                                                         // roof band
world.box(4.2, 1.5, 0.3, 0x3A2E2A, 1.6, 1.75, FZ + 0.05); world.box(4.5, 0.16, 0.6, 0xC8A27A, 1.6, 1.0, FZ + 0.25);             // the counter window and its sill
world.box(0.55, 0.45, 0.4, 0xC9CED6, 0.3, 1.32, FZ + 0.1); world.box(0.4, 0.06, 0.08, 0x2A2E36, 0.3, 1.58, FZ + 0.1); world.box(0.42, 0.06, 0.08, 0x2A2E36, 0.3, 1.58, FZ + 0.2);   // a toaster on the counter
world.box(0.6, 0.7, 0.45, 0x8A2E2A, 2.6, 1.45, FZ + 0.1); world.box(0.2, 0.12, 0.2, 0x2A2E36, 2.6, 1.15, FZ + 0.3);             // coffee machine
for (let i = 0; i < 6; i++) world.box(0.18, 0.22, 0.18, [0xF6EFE2, 0xE4572E, 0xF2B134][i % 3], 0.9 + i * 0.28, 1.19, FZ + 0.2); // cups
world.box(1.2, 2.3, 0.2, 0x6B4A2E, 5.2, 1.15, FZ + 0.02); world.box(1.4, 2.5, 0.16, 0xE6D6B8, 5.2, 1.25, FZ - 0.02);             // door
for (const x of [-6.6, 7.6]) { world.box(2.2, 1.7, 0.2, 0x9CC7D8, x, 2.0, FZ + 0.02); world.box(2.4, 0.14, 0.3, 0xE6D6B8, x, 1.1, FZ + 0.08); }   // windows
for (let i = 0; i < 18; i++) { const x = -8.5 + i * 1.0; world.box(1.0, 0.08, 1.7, i % 2 ? 0xF6EFE2 : 0xC8423A, x + 0.5, 3.35, FZ + 0.75, 0.42, 0, 0); }   // awning
world.box(18, 0.1, 0.1, 0x8A8F96, 0, 3.0, FZ + 1.55);
for (const sd of [-1, 1]) for (let k = -5; k < 4; k++) {                                          // planters on both sides
  world.box(0.7, 0.55, 0.95, 0x9A6A44, sd * 5.0, 0.275, k + 0.5); world.ball(0.42, 1, [0x4C9A62, 0x3F8F57, 0x5AA868][(k + 5) % 3], sd * 5.0, 0.78, k + 0.5, 1, 0.8, 1.1);
  if ((k + 7) % 3 === 0) world.ball(0.12, 0, [0xE4572E, 0xF2B134, 0xD94F70][(k + 6) % 3], sd * 5.0 + 0.2, 1.08, k + 0.4);
}
scene.add(world.mesh());

// signs: CAFÉ over the awning, the menu board that flips into a chart at the turn (textures drawn once the fonts are in)
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return [cv, tx]; }
const [cafeCv, cafeTx] = canvasTex(512, 140);
const cafeSign = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.98), new THREE.MeshLambertMaterial({ map: cafeTx })); cafeSign.position.set(1.6, 4.35, FZ + 0.03); scene.add(cafeSign);
const BX = -2.9, BY = 2.05, BZ = FZ + 0.18;                                                       // the menu board on the café front
const [menuCv, menuTx] = canvasTex(512, 344), [chartCv, chartTx] = canvasTex(512, 344);
const boardG = new THREE.Group(); boardG.position.set(BX, BY, BZ); scene.add(boardG);
{ const fr = new GB(); fr.box(2.84, 1.98, 0.1, 0x7A5232, 0, 0, 0); const m = fr.mesh(); m.castShadow = false; boardG.add(m); }
const menuP = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.75), new THREE.MeshLambertMaterial({ map: menuTx })); menuP.position.z = 0.056; boardG.add(menuP);
const chartP = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.75), new THREE.MeshBasicMaterial({ map: chartTx, toneMapped: false })); chartP.position.z = -0.056; chartP.rotation.x = Math.PI; boardG.add(chartP);
{ const leg = new GB(); leg.box(0.12, 1.1, 0.12, 0x6B4A2E, BX - 1.1, 0.55, BZ + 0.05); leg.box(0.12, 1.1, 0.12, 0x6B4A2E, BX + 1.1, 0.55, BZ + 0.05); scene.add(leg.mesh()); }
function drawSigns() {
  { const g = cafeCv.getContext('2d'); g.fillStyle = '#12302A'; g.beginPath(); g.roundRect(4, 4, 504, 132, 26); g.fill(); g.strokeStyle = '#F2D38A'; g.lineWidth = 6; g.stroke();
    g.fillStyle = '#F7E9C8'; g.font = "900 96px Fraunces"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CAFÉ', 256, 76); cafeTx.needsUpdate = true; }
  { const g = menuCv.getContext('2d'); g.fillStyle = '#25342D'; g.fillRect(0, 0, 512, 344); g.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 40; i++) g.fillRect((i * 97) % 512, (i * 61) % 344, 60, 3);
    g.fillStyle = '#F4F0E2'; g.textAlign = 'center'; g.font = "900 66px Fraunces"; g.fillText('MENU', 256, 84);
    g.font = "700 40px Figtree"; g.textAlign = 'left'; ['toast', 'eggs', 'coffee'].forEach((s, i) => g.fillText(s, 110, 160 + i * 60));
    g.strokeStyle = 'rgba(244,240,226,0.8)'; g.lineWidth = 4; g.setLineDash([4, 10]); for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(240, 148 + i * 60); g.lineTo(380, 148 + i * 60); g.stroke(); } g.setLineDash([]);
    g.fillStyle = '#E8B45A'; g.beginPath(); g.roundRect(394, 128, 46, 40, 8); g.fill(); g.fillStyle = '#FFE45A'; g.fillRect(400, 132, 34, 8);          // a chalk slice of toast
    g.fillStyle = '#F4F0E2'; g.beginPath(); g.arc(417, 220, 18, 0, Math.PI * 2); g.fill(); g.fillStyle = '#F2B134'; g.beginPath(); g.arc(417, 220, 8, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#F4F0E2'; g.fillRect(404, 268, 26, 30); g.fillRect(430, 276, 8, 14); menuTx.needsUpdate = true; }
  { const g = chartCv.getContext('2d'); g.fillStyle = '#0C1222'; g.fillRect(0, 0, 512, 344); g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 2;
    for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, i * 57); g.lineTo(512, i * 57); g.stroke(); }
    g.fillStyle = '#FFD27A'; g.font = "800 30px Inter"; g.textAlign = 'left'; g.fillText('YOUR TRADE', 28, 46);
    const pts = [[30, 210], [80, 190], [120, 205], [170, 160], [215, 175], [255, 120], [290, 135], [318, 104], [338, 150], [356, 215], [372, 290]];
    g.strokeStyle = '#F4F0E2'; g.lineWidth = 9; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
    g.strokeStyle = '#FF4A3E'; g.lineWidth = 10; g.beginPath(); g.moveTo(20, 296); g.lineTo(492, 296); g.stroke();
    g.fillStyle = '#FF6B5B'; g.font = "800 28px Inter"; g.textAlign = 'right'; g.fillText('THE FLOOR', 490, 334);
    g.save(); g.translate(400, 282); g.fillStyle = '#E8B45A'; g.beginPath(); g.roundRect(-26, -12, 52, 22, 6); g.fill(); g.fillStyle = '#FFE45A'; g.fillRect(-30, 8, 60, 6); g.restore();   // the toast, butter side down
    chartTx.needsUpdate = true; }
}
const boardFlip = t => Math.PI * eio(seg(t, T.land2 - 0.2, T.land2 + 0.45));

// ───────────────────────── tables, chairs, plates, toast
const MAT = new THREE.MeshLambertMaterial({ vertexColors: true });
const GHOST_M = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.38, depthWrite: false });
function mesh(geo, mat = MAT, cast = true) { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; return m; }
function makeTable(x, z, h = 0.75) {
  const g = new THREE.Group(); g.position.set(x, 0, z); const top = mesh(TABLE_TOP), leg = mesh(TABLE_LEG), base = mesh(TABLE_BASE); g.add(top, leg, base); scene.add(g);
  const o = { g, top, leg, base, x, z, h: -1, items: [] };
  o.setH = hh => { if (hh === o.h) return; o.h = hh; top.position.y = hh; leg.scale.y = Math.max(0.001, hh - 0.05); for (const it of o.items) it.m.position.y = hh + it.dy; }; o.setH(h);
  o.add = (m, dx, dy, dz) => { m.position.set(dx, h + dy, dz); g.add(m); o.items.push({ m, dy }); return m; };
  return o;
}
function chair(x, z, ry) { const m = mesh(CAFE_CHAIR); m.position.set(x, 0, z); m.rotation.y = ry; scene.add(m); return m; }
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
const SEAT_Y = -0.36;                                                                             // a standing figure sunk into the chair reads as seated
const sitters = [];
function sitter(x, z, ry, o = {}) { const p = person(Object.assign({ robe: TOPS[Math.floor(R() * TOPS.length)], skin: SKIN[Math.floor(R() * SKIN.length)], short: HAIR[Math.floor(R() * HAIR.length)], s: 0.95 + R() * 0.08 }, o)); p.position.set(x, SEAT_Y, z); p.rotation.y = ry; scene.add(p); sitters.push({ p, ph: R() * 6.28, x, z }); return p; }

// the tables: yours at the front; the others with one or two people each. Each has a plate and a slice of toast.
// fall spec: on the plate at (px, pz) relative to the table, slides along `dir` (unit x/z) to the edge, tips, lands about 0.36 m beyond the edge.
const TABLES = [
  { id: 'you', x: 0.6, z: 2.4, ppl: [], dir: [1, 0], t0: -0.9, t1: null, D: 0.5 },
  { id: 'A', x: -1.3, z: 0.6, ppl: [[-0.8, 0, 0], [0.8, 0, Math.PI]], dir: [0, 1], t0: 0.75, t1: 1.42, D: 0.46 },
  { id: 'B', x: 3.3, z: -0.4, ppl: [[0, 0.8, Math.PI / 2]], dir: [0, -1], t0: 2.55, t1: 3.08, D: 0.46 },
  { id: 'C', x: -1.4, z: -1.8, ppl: [[0, -0.8, -Math.PI / 2], [0, 0.8, Math.PI / 2]], dir: [1, 0], t0: 2.9, t1: 3.38, D: 0.46 },
  { id: 'D', x: 1.9, z: -3.1, ppl: [[-0.8, 0, 0], [0.8, 0, Math.PI]], dir: [0, 1], t0: 3.2, t1: 3.7, D: 0.46 },
  { id: 'E', x: -3.1, z: -3.6, ppl: [[0.8, 0, Math.PI]], dir: [1, 0], t0: 99, t1: 99, D: 0.46 },      // the one that never falls (somebody has to be lucky)
  { id: 'F', x: -2.4, z: 4.2, ppl: [[-0.8, 0, 0], [0.8, 0, Math.PI]], dir: [0, -1], t0: 3.35, t1: 3.85, D: 0.46 },
];
const YOU_SEAT = [-0.15, 2.4];
TABLES[0].t1 = T.slides + 0.28;                                                                     // your toast: already creeping on frame 0, off the edge on "slides"
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
let youP = null;
for (const tb of TABLES) {
  tb.obj = makeTable(tb.x, tb.z);
  for (const [dx, dz, ry] of tb.ppl) { chair(tb.x + dx * 1.05, tb.z + dz * 1.05, ry); sitter(tb.x + dx, tb.z + dz, ry); }
  const [ux, uz] = tb.dir; tb.plate = [ux * 0.2, uz * 0.2];
  tb.obj.add(mesh(PLATE), tb.plate[0], 0.0, tb.plate[1]);
  tb.obj.add(mesh(CUP_SAUCER), -ux * 0.24 + uz * 0.22, 0.0, -uz * 0.24 + ux * 0.22);
  tb.toast = mesh(TOAST_G); scene.add(tb.toast);
  tb.splat = mesh(SPLAT_G, MAT, false); tb.splat.visible = false; scene.add(tb.splat);
  tb.ry = Math.atan2(-uz, ux);                                                                       // the toast's own +x points along dir
}
{ const tb = TABLES[0]; chair(YOU_SEAT[0] - 0.05, YOU_SEAT[1], 0); youP = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }); youP.material = YOU_MAT; youP.position.set(YOU_SEAT[0], SEAT_Y, YOU_SEAT[1]); scene.add(youP); }
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.68, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false })); youRing.position.set(YOU_SEAT[0], 0.03, YOU_SEAT[1]); scene.add(youRing);

// the pose of a falling slice: slide to the edge, tip, fall while turning; `ang` is the turn at the floor (π: butter down, 2π: butter up)
const EDGE = 0.55, FLOOR_Y = 0.026;
function fallPose(F, t) {
  // F: { x, z (table), h, dir [ux, uz], p0 (distance from the table centre along dir at the start), t0, t1 (leaves the edge), D, ang, out }
  const [ux, uz] = F.dir, h = F.h;
  let d, y, a, land = 0;
  const rest = F.rest ?? 0.025;
  if (t < F.t0) { d = F.p0; y = h + rest; a = 0; }
  else if (t < F.t1) { const u = seg(t, F.t0, F.t1); d = lerp(F.p0, EDGE - 0.04, F.slideEase ? F.slideEase(u) : u * u); y = h + rest; a = 0; }
  else if (t < F.t1 + F.D) { const u = (t - F.t1) / F.D; d = EDGE - 0.04 + (F.out ?? 0.4) * u; y = h + rest - (h + rest - FLOOR_Y) * u * u; a = F.ang * u; }
  else { d = EDGE - 0.04 + (F.out ?? 0.4); y = FLOOR_Y; a = F.ang; land = t - (F.t1 + F.D); }
  return { x: F.x + ux * d, y, z: F.z + uz * d, a, land, ry: Math.atan2(-uz, ux) };
}
const _e = new THREE.Euler();
function poseMesh(m, p, sq = 0) {
  m.position.set(p.x, p.y, p.z);
  m.rotation.set(0, 0, 0); m.rotation.order = 'YZX'; m.rotation.y = p.ry; m.rotation.z = -p.a;       // turns over its leading edge
  const k = sq > 0 ? 1 - 0.35 * Math.sin(Math.PI * c01(sq / 0.18)) * (1 - c01(sq / 0.18)) : 0; m.scale.set(1 + 0.25 * k, 1 - 0.5 * k, 1 + 0.25 * k);
}
// your toast: the fall in the hook; it rewinds at "here's why"; the slow-motion replay with a trail of ghost slices; then it stays on the floor
const FY = { x: 0.6, z: 2.4, h: 0.75, dir: [1, 0], p0: 0.2, rest: 0.05, t0: -0.9, t1: TABLES[0].t1, D: 0.52, ang: Math.PI, slideEase: u => u < 0.6 ? u * 0.35 : 0.21 + (u - 0.6) / 0.4 * 0.79 };
const FY2 = { x: 0.6, z: 2.4, h: 0.75, dir: [1, 0], p0: 0.2, rest: 0.05, t0: T.b4 + 0.05, t1: T.edge + 0.05, D: T.turn5 + 0.06 - (T.edge + 0.05), ang: Math.PI, out: 0.42, slideEase: u => eio(u) };
const REW = [T.why + 0.02, T.why + 0.78];                                                           // the rewind
const landY = FY.t1 + FY.D, land2 = FY2.t1 + FY2.D;
function yourPose(t) {
  if (t < REW[0]) return fallPose(FY, t);
  if (t < REW[1]) { const u = eio(seg(t, REW[0], REW[1])); return fallPose(FY, lerp(landY + 0.01, FY.t0 + 0.0, u)); }
  return fallPose(FY2, Math.max(t, FY2.t0 - 0.01));
}
const ghostsY = [], ghostsT = [];
for (let k = 0; k < 7; k++) { const g = mesh(TOAST_G, GHOST_M.clone(), false); g.visible = false; scene.add(g); ghostsY.push(g); }
// the tall table: rises out of the terrace on "three metres"; its slice comes all the way round and lands butter up
const TT = makeTable(2.1, 2.55, 0.0); TT.g.visible = false;
const ttToast = mesh(TOAST_G); ttToast.visible = false; scene.add(ttToast);
const ttH = t => 3.0 * eio(seg(t, T.three - 0.05, T.metres + 0.55)) * (1 - eio(seg(t, T.lev1 - 0.35, T.lev1 + 0.55)));
const FT = { x: 2.1, z: 2.55, h: 3.0, dir: [1, 0], p0: 0.15, t0: T.land6 - 0.42, t1: T.land6 + 0.02, D: T.up6 + 0.03 - (T.land6 + 0.02), ang: 2 * Math.PI, out: 0.46, slideEase: u => u * u };
for (let k = 0; k < 9; k++) { const g = mesh(TOAST_G, GHOST_M.clone(), false); g.visible = false; scene.add(g); ghostsT.push(g); }
// your trade: a fresh slice on your table at "leverage is your table"; the table sinks under it (10x -> 20x -> 50x -> 100x)
const tradeToast = mesh(TOAST_G, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.18 })); tradeToast.visible = false; scene.add(tradeToast);
const LEV = [[T.lev2 + 0.02, 0.375, '20×', '5%'], [T.lower + 0.02, 0.15, '50×', '2%'], [T.hundred + 0.02, 0.075, '100×', '1%']];
function yourTableH(t) { let h = 0.75; for (const [t0, hh] of LEV) h = lerp(h, hh, back(seg(t, t0, t0 + 0.34))); return Math.max(0.06, h); }
function levAt(t) { let s = ['10×', '10%']; for (const [t0, , a, b] of LEV) if (t >= t0) s = [a, b]; return s; }
// the floor: a red disc on the terrace under your table (the drop that takes your margin)
const floorDisc = new THREE.Mesh(new THREE.CircleGeometry(1.05, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xFF3B30, transparent: true, opacity: 0, toneMapped: false, depthWrite: false })); floorDisc.position.set(0.75, 0.025, 2.4); floorDisc.renderOrder = 3; scene.add(floorDisc);
const floorRing = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.08, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xFF3B30, transparent: true, opacity: 0, toneMapped: false, depthWrite: false })); floorRing.position.set(0.75, 0.028, 2.4); floorRing.renderOrder = 3; scene.add(floorRing);

// ───────────────────────── the waiter (walks round the terrace with a tray), the black cat (the rehook)
const waiter = person({ robe: 0x2A2E36, skin: SKIN[1], short: 0x1C1C22, apron: true, shirt: 0xFFFDF5 }); scene.add(waiter);
const tray = (() => { const b = new GB(); b.cyl(0.24, 0.24, 0.025, 12, 0xC9CED6, 0, 0, 0); b.cyl(0.05, 0.04, 0.1, 6, 0xFAF6EE, 0.08, 0.06, 0.05); b.cyl(0.05, 0.04, 0.1, 6, 0xFAF6EE, -0.08, 0.06, -0.04); return mesh(b.geo()); })(); scene.add(tray);
const WP = [[-1, 2.5, 3.5], [3, 2.4, 1.2], [6, 2.2, -1.3], [8, 1.6, -4.3], [15, 1.4, -4.4], [21, 4.0, -1.6], [27, 4.1, 2.0], [33, 4.1, -2.8], [39, 1.2, -4.6], [45, -2.0, -4.6], [52, -3.9, -1.0]];
function waiterAt(t) { let i = 0; while (i < WP.length - 2 && t >= WP[i + 1][0]) i++; const a = WP[i], b = WP[i + 1], u = c01((t - a[0]) / (b[0] - a[0])); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), Math.atan2(-(b[2] - a[2]), b[1] - a[1])]; }
const cat = blackCat();
scene.add(cat);
const CAT = [T.losing - 0.25, T.isnt + 1.6], CAT_X = [-1.9, 3.4], CAT_Z = 3.35;
function catAt(t) { const xm = 0.75, a = T.bad9 - 0.2, b = T.isnt - 0.05; const x = t < a ? lerp(CAT_X[0], xm, seg(t, CAT[0], a)) : t < b ? xm : lerp(xm, CAT_X[1], seg(t, b, CAT[1])); return [x, win(t, a - 0.1, b, 0.15, 0.15)]; }

// ───────────────────────── camera path (spherical keys around a target; `dn` = degrees the target sits below the middle of the frame)
const YT = [0.6, 0, 2.4];
const CAM = [
  { t: 0, tg: [0.2, 0.6, -0.6], d: 18.5, az: 12, el: 31, dn: 0 },                                   // frame 0: the whole terrace, the café behind, you at the front table
  { t: 1.4, tg: [0.25, 0.6, 0.2], d: 15.5, az: 12, el: 31, dn: 1, mv: 1 },                            // the next table's toast goes (beat 2)
  { t: T.slides + 0.2, tg: [0.55, 0.55, 1.6], d: 10.5, az: 12, el: 31, dn: 2.5, mv: 1 },             // yours goes
  { t: T.table1 + 0.35, tg: [0.75, 0.4, 2.3], d: 7.4, az: 14, el: 32, dn: 3, mv: 3 },
  { t: T.butter1 + 0.15, tg: [0.75, 0.3, 2.4], d: 6.2, az: 18, el: 34, dn: 3, mv: 1 },               // butter side down, close, you in the frame
  { t: T.turn - 0.3, tg: [0.75, 0.3, 2.4], d: 6.0, az: 20, el: 34, dn: 3 },
  { t: T.trades + 0.75, tg: [BX, BY, BZ], d: 13.66, az: 17.5, el: 2.3, dn: -5, mv: 1 },             // the turn: behind you, to the menu board, now a chart (a smooth swing: no cut)
  { t: T.why - 0.05, tg: [BX + 0.05, BY - 0.05, BZ], d: 13.1, az: 17.2, el: 2.4, dn: -5 },
  { t: T.why + 0.6, tg: [0.72, 0.6, 2.4], d: 5.8, az: 0, el: 7, dn: 1.5, mv: 3 },                   // here's why: the side of your table (the slice rewinds), you on the left
  { t: T.edge, tg: [0.74, 0.6, 2.4], d: 5.5, az: 1, el: 6, dn: 1.5 },
  { t: T.b5 + 0.2, tg: [0.76, 0.52, 2.4], d: 5.4, az: 2, el: 7, dn: 1.5 },
  { t: T.turn5 + 0.25, tg: [0.78, 0.4, 2.4], d: 5.6, az: 3, el: 9, dn: 1.5 },
  { t: T.three + 0.35, tg: [1.5, 1.4, 2.5], d: 10.8, az: 4, el: 17, dn: 0, mv: 1 },                // three metres: pull back and up, the tall table rises
  { t: T.up6 + 0.3, tg: [1.55, 1.35, 2.5], d: 10.4, az: 6, el: 17, dn: 0 },
  { t: T.table7, tg: [0.55, 0.62, 2.4], d: 6.2, az: -26, el: 19, dn: 3, mv: 1 },                    // leverage is your table
  { t: T.lower + 0.3, tg: [0.6, 0.38, 2.4], d: 5.3, az: -22, el: 16, dn: 3 },
  { t: T.hundred + 0.35, tg: [0.62, 0.14, 2.4], d: 4.5, az: -15, el: 12, dn: 2, mv: 3 },            // 100x: one percent high
  { t: T.one8 - 0.05, tg: [0.66, 0.13, 2.4], d: 4.3, az: -12, el: 11, dn: 2 },
  { t: T.one8 + 0.4, tg: [0.75, 0.1, 2.4], d: 3.1, az: 68, el: 4, dn: 1, mv: 1 },                 // down to the floor from the side: your trade a sliver above it, you behind it
  { t: T.rehook - 0.3, tg: [0.75, 0.1, 2.4], d: 2.9, az: 64, el: 4, dn: 1 },
  { t: T.losing + 0.75, tg: [0.75, 0.3, 2.7], d: 5.6, az: 6, el: 9, dn: 1, mv: 1 },                 // the cat crosses
  { t: T.isnt + 0.1, tg: [0.75, 0.3, 2.7], d: 5.3, az: 10, el: 10, dn: 1 },
  { t: T.waiting + 0.5, tg: [0.2, 0.4, 0.4], d: 15.5, az: -6, el: 50, dn: 7, mv: 1 },               // the race board: high over the terrace
  { t: T.eleven + 0.7, tg: [0.0, 0.4, 0.2], d: 16.5, az: -12, el: 52, dn: 7 },
  { t: T.toast12 + 0.35, tg: [0.85, 0.25, 2.4], d: 6.4, az: 20, el: 30, dn: 3, mv: 1 },             // the toast never had room to turn
  { t: T.neither + 0.3, tg: [0.78, 0.25, 2.4], d: 6.2, az: 13, el: 28, dn: 3 },
  { t: T.maybe1 + 0.25, tg: [0.55, 0.3, 1.8], d: 11.5, az: 18, el: 46, dn: 4, mv: 1 },              // maybe: rise over the terrace
  { t: DUR + 0.4, tg: [0.4, 0.3, 1.2], d: 17.5, az: 26, el: 54, dn: 5 },
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const d = lerp(a.d, b.d, u), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.008 * d, Math.sin(t * 1.3 + 1) * 0.005 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 0.35), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, labels, the dial, the ruler, the race board, the last card)
document.head.insertAdjacentHTML('beforeend', `<style>
.tag.red{color:#fff;background:#E8392C;border-color:#E8392C;}
.tag.gr{color:#06281A;background:#3BE08E;border-color:#3BE08E;}
.tag.big{font-size:27px;padding:13px 20px 12px;}
.dial{text-align:center;}
.dial svg{display:block;margin:0 auto;overflow:visible;}
.dial .bg{fill:rgba(8,10,26,.82);stroke:rgba(255,255,255,.3);stroke-width:5;}
.dial .arc{fill:none;stroke:#F7A600;stroke-width:11;stroke-linecap:round;filter:drop-shadow(0 0 8px rgba(247,166,0,.8));}
.dial .l{display:inline-block;margin-top:10px;font:800 34px/1 'Figtree',sans-serif;color:#fff;background:rgba(8,10,26,.82);padding:9px 18px 8px;border-radius:14px;}
.dial .l b{color:#FFC84A;}
.ruler{width:0;border-left:5px solid #FFC84A;filter:drop-shadow(0 0 6px rgba(5,7,20,.8));}
.ruler:before,.ruler:after{content:'';position:absolute;left:-16px;width:27px;border-top:5px solid #FFC84A;}
.ruler:before{top:0}.ruler:after{bottom:0}
.ruler span{position:absolute;left:20px;top:50%;transform:translateY(-50%);font:800 36px/1 'JBM',monospace;color:#1C1300;background:#FFC84A;padding:9px 14px 7px;border-radius:12px;white-space:nowrap;}
.ruler.red{border-color:#FF5A4E;} .ruler.red:before,.ruler.red:after{border-color:#FF5A4E;} .ruler.red span{background:#FF5A4E;color:#fff;}
.race{width:900px;box-sizing:border-box;padding:24px 30px 22px;text-align:center;background:rgba(8,10,26,.92);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.race .t{font:700 22px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#FFD27A;}
.race .t b{font:800 28px/1 'JBM',monospace;letter-spacing:0;color:#fff;margin:0 4px;}
.race svg{display:block;margin:14px auto 0;overflow:visible;}
.race .gl{stroke:#3BE08E;stroke-width:4;stroke-dasharray:14 10;}
.race .rl{stroke:#FF4A3E;stroke-width:7;}
.race .el{stroke:rgba(255,255,255,.4);stroke-width:2.5;stroke-dasharray:6 8;}
.race .lb{font:800 22px 'Inter',sans-serif;letter-spacing:.04em;}
.race .p{fill:none;stroke-width:5;stroke-linejoin:round;stroke-linecap:round;}
.race .p.r{stroke:#FF8A7E;} .race .p.g{stroke:#3BE08E;stroke-width:6;filter:drop-shadow(0 0 6px rgba(59,224,142,.8));}
.race .x{font:900 30px 'Inter',sans-serif;}
.race .coin{display:inline-block;margin-top:10px;font:800 26px/1 'Inter',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#fff;background:rgba(255,255,255,.1);border:2px solid rgba(255,255,255,.35);padding:10px 18px 9px;border-radius:999px;}
.race .tl{display:flex;justify-content:center;gap:40px;margin-top:14px;font:700 28px/1 'Figtree',sans-serif;color:#fff;}
.race .tl b{font:800 40px/1 'JBM',monospace;margin-left:10px;vertical-align:-4px;}
.race .tl .r b{color:#FF6B5B;} .race .tl .g b{color:#3BE08E;}
.race .f{margin-top:14px;font:700 34px/1.2 'Figtree',sans-serif;color:#fff;}
.race .f b{font:800 44px/1 'JBM',monospace;color:#FFC84A;margin:0 6px;}
.race .src{margin-top:12px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);}
</style>`);
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }      // screen positions are written as if there were no banner
const YMIN = SH ? 700 : 540;
function putW(e, p, o, sc = 1, ymin = YMIN, ymax = 1560) {                                          // a label pinned to a point in the world (never under the captions, never off the edge)
  const y = Math.min(ymax, Math.max(ymin, p[1])), hw = (e.offsetWidth || 300) * sc / 2 + 26, xr = W - hw - (y > 1000 ? 110 : 0);
  place(e, Math.min(xr, Math.max(hw, p[0])), y, p[2] ? o : 0, sc); }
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
const youTag = mk('tag am', 'you');
const downTags = [0, 1, 2].map(() => mk('tag red', '✗ butter side down'));
const chipTurn = mk('chip am', 'same thing · when you trade'), chip = mk('chip', ''), chipBad = mk('chip am', 'it feels like bad luck');
const replayTag = mk('tag grey', '⏪ replay · slow motion'), tipTag = mk('tag', 'tips over the edge'), spinTag = mk('tag am', '↻ starts to spin');
const dialEl = mk('dial', '<svg width="150" height="150" viewBox="-75 -75 150 150"><circle class="bg" r="58"/><path class="arc" d=""/><g class="mini"><rect x="-24" y="-9" width="48" height="18" rx="5" fill="#E2B163"/><rect x="-19" y="-14" width="38" height="6" rx="2" fill="#FFE24A"/></g></svg><div class="l"></div>');
const dArc = dialEl.querySelector('.arc'), dMini = dialEl.querySelector('.mini'), dLab = dialEl.querySelector('.l');
const rulerA = mk('ruler', ''), rulerB = mk('ruler', '<span>3 m</span>'), rulerC = mk('ruler red', '<span>10%</span>');
const ordTag = mk('tag', 'an ordinary table'), upTag = mk('tag gr big', '✓ butter side up'), downTag2 = mk('tag red big', '✗ butter side down');
const levTag = mk('tag am big', ''), tradeTag = mk('tag am', 'your trade'), floorTag = mk('tag red', 'the floor · your margin is gone');
const hitA = mk('tag red big', 'the toast · half a turn'), hitB = mk('tag am big', 'your trade · 1% of room');
// the race: eleven prices that are as likely to go up as down, from the entry, until the rise (+10%) or the floor (-1%) comes first
const RACE = (() => {
  const r = rng(3711), red = []; let green = null, guard = 0;
  while ((red.length < 10 || !green) && guard++ < 20000) {
    let x = 0; const pts = [0];
    while (x > -1 + 1e-9 && x < 10 - 1e-9 && pts.length < 6000) { x += r() < 0.5 ? 0.25 : -0.25; pts.push(x); }
    if (x >= 10 - 1e-9) { if (!green && pts.length < 2400) green = pts; } else if (red.length < 10) red.push(pts);
  }
  return red.slice(0, 7).concat([green], red.slice(7));
})();
const RW = 800, RH = 400, RX0 = 150, RY = v => 18 + (10 - v) / 11 * (RH - 36), RMAX = Math.max(...RACE.map(p => p.length - 1));
const RXp = i => RX0 + (RW - RX0 - 10) * Math.sqrt(i / RMAX);                                      // time runs to the right (square-root scale so the short tries can be seen)
const raceEl = mk('race', `<div class="t">waiting for a <b>+10%</b> rise · at <b>100×</b></div>
<svg width="${RW}" height="${RH}" viewBox="0 0 ${RW} ${RH}">
<line class="gl" x1="${RX0}" x2="${RW}" y1="${RY(10)}" y2="${RY(10)}"/><text class="lb" x="${RX0 - 16}" y="${RY(10) + 8}" text-anchor="end" fill="#3BE08E">+10% RISE</text>
<line class="el" x1="${RX0}" x2="${RW}" y1="${RY(0)}" y2="${RY(0)}"/><text class="lb" x="${RX0 - 16}" y="${RY(0) - 4}" text-anchor="end" fill="rgba(255,255,255,.75)">ENTRY</text>
<line class="rl" x1="${RX0}" x2="${RW}" y1="${RY(-1)}" y2="${RY(-1)}"/><text class="lb" x="${RX0 - 16}" y="${RY(-1) + 16}" text-anchor="end" fill="#FF6B5B">−1% FLOOR</text>
${RACE.map((p, k) => `<polyline class="p ${p[p.length - 1] > 0 ? 'g' : 'r'}" points="${p.map((v, i) => `${RXp(i).toFixed(1)},${RY(v).toFixed(1)}`).join(' ')}"/>`).join('')}
${RACE.map((p, k) => `<text class="x" x="${RXp(p.length - 1).toFixed(1)}" y="${(RY(p[p.length - 1]) + (p[p.length - 1] > 0 ? -12 : 28)).toFixed(1)}" text-anchor="middle" fill="${p[p.length - 1] > 0 ? '#3BE08E' : '#FF6B5B'}">${p[p.length - 1] > 0 ? '✓' : '✗'}</text>`).join('')}
<circle cx="${RX0}" cy="${RY(0)}" r="11" fill="#FFC84A"/></svg>
<div class="coin">up or down · 50/50</div>
<div class="tl"><span class="r">floor first<b>0</b></span><span class="g">rise first<b>0</b></span></div>
<div class="f">the floor first: <b>10</b> times in <b>11</b></div>
<div class="src">exact odds for a price as likely to go up as down · about 91% · fees left out</div>`);
const rGl = raceEl.querySelector('.gl'), rGlT = raceEl.querySelector('text.lb'), rPaths = [...raceEl.querySelectorAll('polyline')], rX = [...raceEl.querySelectorAll('text.x')], rCoin = raceEl.querySelector('.coin'), rTl = raceEl.querySelectorAll('.tl b'), rF = raceEl.querySelector('.f'), rSrc = raceEl.querySelector('.src');
const rLen = []; const RT0 = T.fifty + 0.5, RDT = (T.ten11 - 0.15 - RT0) / RACE.length;
const RTIME = RACE.map((p, k) => RT0 + k * RDT);
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
  rPaths.forEach((p, k) => { rLen[k] = p.getTotalLength(); p.style.strokeDasharray = `${rLen[k]} ${rLen[k]}`; });
}
const foot = document.getElementById('foot');
foot.textContent = 'Toast from an ordinary table turns about half a turn before the floor; from about 3 m, a full turn\n(Matthews, European Journal of Physics, 1995). At 100× a drop of about 1% takes the margin.\n10 in 11: exact odds for a price as likely to go up as down, waiting for +10%, fees left out. Not advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
function arcD(a) { if (a < 0.01) return ''; const r = 46; if (a >= 2 * Math.PI - 0.01) return `M 0 ${-r} A ${r} ${r} 0 1 1 0 ${r} A ${r} ${r} 0 1 1 0 ${-r}`; const x = r * Math.sin(a), y = -r * Math.cos(a); return `M 0 ${-r} A ${r} ${r} 0 ${a > Math.PI ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)}`; }
function ruler(e, pTop, pBot, o, sc = 1) { if (o <= 0.001 || !pTop[2] || !pBot[2]) return place(e, 0, 0, 0); e.style.height = Math.max(8, pBot[1] - pTop[1]).toFixed(1) + 'px'; place(e, pTop[0], pTop[1], o, sc, '0%', '0%'); }

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.6, 0.01, 0.3), 1);
  // you
  putW(youTag, proj(YOU_SEAT[0], 1.75, YOU_SEAT[1]), Math.max(win(t, -1, T.turn - 0.1, 0.01, 0.2), win(t, T.why + 0.6, T.b4 + 0.2, 0.2, 0.2), win(t, T.table7 + 0.1, T.b8 - 0.1, 0.2, 0.2), win(t, T.neither, T.maybe1, 0.2, 0.2)), 1);
  // butter side down: yours and the two nearest
  [0, 1, 2].forEach(k => { const tb = TABLES[k], p = tb.id === 'you' ? yourPose(t) : fallPose(tb.F, t), t0 = Math.max(T.butter1 - 0.05, tb.id === 'you' ? landY : tb.F.t1 + tb.F.D);
    const q = proj(p.x, 0.42, p.z), on = q[0] > 90 && q[0] < 990 && q[1] > 520 && q[1] < 1560 ? 1 : 0; putW(downTags[k], q, win(t, t0, T.turn + 0.1, 0.18, 0.18) * (k ? on : 1), pop(t, t0) * (k ? 0.82 : 1)); });
  put(chipTurn, W / 2, 472, win(t, T.trades - 0.05, T.why - 0.05, 0.2, 0.2), pop(t, T.trades - 0.05));
  // the replay: tips over, starts to spin, half a turn
  put(replayTag, W / 2, 472, win(t, T.why + 0.3, T.b5 - 0.1, 0.2, 0.2), pop(t, T.why + 0.3));
  { const p = yourPose(t); putW(tipTag, proj(p.x, p.y + 0.42, p.z), win(t, T.tips - 0.05, T.spin - 0.1, 0.18, 0.15), pop(t, T.tips - 0.05)); putW(spinTag, proj(p.x, p.y + 0.42, p.z), win(t, T.spin - 0.05, T.b5 + 0.6, 0.15, 0.2), pop(t, T.spin - 0.05)); }
  { // the dial: how far the slice has turned (your slice in the replay, then the tall table's)
    let a = 0, o = 0, lbl = '', pin = null;
    if (t < T.b6 + 0.4) { const p = yourPose(t); a = t > T.edge ? p.a : 0; o = win(t, T.ordinary - 0.1, T.b6 + 0.2, 0.2, 0.25); lbl = t >= T.half - 0.05 ? '<b>½</b> turn' : 'turning…'; pin = [1.55, 1.4, 2.4]; }
    else { const p = fallPose(FT, t); a = p.a; o = win(t, T.land6 - 0.1, T.b7 + 0.25, 0.2, 0.25); lbl = t >= T.up6 - 0.05 ? 'a <b>full</b> turn' : 'turning…'; pin = [0.6, 2.4, 2.5]; }
    dArc.setAttribute('d', arcD(Math.min(a, 2 * Math.PI))); dMini.setAttribute('transform', `rotate(${(a * 180 / Math.PI).toFixed(1)})`); if (dLab.innerHTML !== lbl) dLab.innerHTML = lbl;
    putW(dialEl, proj(...pin), o, 1, 560); }
  // the ordinary table, 0.75 m; the tall table, 3 m
  ruler(rulerA, proj(0.2, 0.75, 2.4 + 0.5), proj(0.2, 0.0, 2.4 + 0.5), win(t, T.ordinary - 0.05, T.b6 + 0.15, 0.2, 0.2));
  putW(ordTag, proj(0.15, 0.95, 2.4), win(t, T.ordinary - 0.05, T.b6 + 0.15, 0.2, 0.2), pop(t, T.ordinary - 0.05));
  putW(downTag2, proj(1.55, 0.35, 2.4), win(t, T.turn5 + 0.05, T.b6 + 0.4, 0.15, 0.2), pop(t, T.turn5 + 0.05));
  { const h = ttH(t); ruler(rulerB, proj(1.45, h, 2.55 + 0.4), proj(1.45, 0, 2.55 + 0.4), win(t, T.metres - 0.1, T.b7 + 0.2, 0.2, 0.2)); }
  { const p = fallPose(FT, t); putW(upTag, proj(p.x, 0.5, p.z), win(t, T.up6 + 0.02, T.b7 + 0.3, 0.15, 0.2), pop(t, T.up6 + 0.02)); }
  // leverage: your table and its height
  { const h = yourTableH(t), [lv, pc] = levAt(t);
    put(chip, W / 2, 472, win(t, T.lev1 - 0.05, T.b8 - 0.1, 0.2, 0.2), pop(t, T.lev1 - 0.05)); setTxt(chip, 'leverage · the height of your table');
    const s = `${lv} · a ${pc} drop takes it`; setTxt(levTag, s); putW(levTag, proj(0.6, h + 0.55, 2.4), win(t, T.table7 + 0.15, T.rehook + 0.1, 0.2, 0.2), pop(t, T.table7 + 0.15) * (1 + 0.08 * Math.max(...LEV.map(([t0]) => win(t, t0, t0 + 0.3, 0.06, 0.2)))));
    putW(tradeTag, proj(0.75, h + 0.25, 2.4), win(t, T.table7 + 0.35, T.b8 - 0.1, 0.2, 0.2), pop(t, T.table7 + 0.35), 1, 600);
    rulerC.firstChild.textContent = pc; ruler(rulerC, proj(1.25, h, 2.4 + 0.3), proj(1.25, 0, 2.4 + 0.3), win(t, T.table7 + 0.2, T.rehook + 0.1, 0.2, 0.2));
    putW(floorTag, proj(0.75, 0.05, 3.55), win(t, T.hundred + 0.3, T.b10 + 0.2, 0.2, 0.2), pop(t, T.hundred + 0.3)); }
  // the rehook: it feels like bad luck
  put(chipBad, W / 2, 472, win(t, T.feels - 0.1, T.isnt - 0.05, 0.2, 0.18), pop(t, T.feels - 0.1));
  // the race board
  { const o = win(t, T.waiting - 0.12, T.b12 - 0.15, 0.25, 0.25);
    let nr = 0, ng = 0;
    rPaths.forEach((p, k) => { const u = seg(t, RTIME[k], RTIME[k] + RDT * 0.92); p.style.strokeDashoffset = (rLen[k] * (1 - u)).toFixed(1); p.style.opacity = u > 0 ? 1 : 0;
      const done = t >= RTIME[k] + RDT * 0.92; rX[k].style.opacity = done ? 1 : 0; if (done) { if (RACE[k][RACE[k].length - 1] > 0) ng++; else nr++; } });
    setTxt(rTl[0], String(nr)); setTxt(rTl[1], String(ng));
    { const u = eo(seg(t, T.ten10 - 0.05, T.ten10 + 0.45)); rGl.setAttribute('x2', (RX0 + (RW - RX0) * u).toFixed(1)); rGl.style.opacity = u > 0 ? 1 : 0; rGlT.style.opacity = seg(t, T.ten10 + 0.1, T.ten10 + 0.4).toFixed(2); }   // the rise you wait for draws in on "ten percent"
    rCoin.style.opacity = seg(t, T.fifty - 0.1, T.fifty + 0.2).toFixed(2); rF.style.opacity = seg(t, T.ten11 - 0.05, T.ten11 + 0.25).toFixed(2); rSrc.style.opacity = seg(t, T.eleven, T.eleven + 0.3).toFixed(2);
    put(raceEl, W / 2, 1010, o, pop(t, T.waiting - 0.12)); }
  // the hit
  { const p = yourPose(t); putW(hitA, proj(p.x, 0.32, p.z), win(t, T.toast12, T.b13 + 0.2, 0.2, 0.25), pop(t, T.toast12)); }
  putW(hitB, proj(0.45, 0.62, 2.4), win(t, T.neither, T.b13 + 0.2, 0.2, 0.25), pop(t, T.neither));
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 940, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// the other tables' falls (built after the clock, so they can hang off it)
for (const tb of TABLES) if (tb.id !== 'you') tb.F = { x: tb.x, z: tb.z, h: 0.75, dir: tb.dir, p0: 0.2, rest: 0.05, t0: tb.t0, t1: tb.t1, D: tb.D, ang: Math.PI, slideEase: u => u * u };

// ───────────────────────── one frame
const LANDS = [];
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;

  // the other tables' slices
  for (const tb of TABLES) { if (tb.id === 'you') continue; const p = fallPose(tb.F, t); poseMesh(tb.toast, p, p.land); tb.splat.visible = p.land > 0; if (p.land > 0) { tb.splat.position.set(p.x, 0.003, p.z); tb.splat.rotation.y = p.ry; tb.splat.scale.setScalar(Math.min(1, 0.4 + p.land * 6)); } }
  // yours
  { const p = yourPose(t), lnd = t < REW[0] ? p.land : (t >= land2 ? t - land2 : 0); poseMesh(TABLES[0].toast, p, lnd); const sp = TABLES[0].splat; sp.visible = lnd > 0 || (t >= landY && t < REW[0] + 0.2);
    if (sp.visible) { sp.position.set(p.x, 0.003, p.z); sp.rotation.y = 0; sp.scale.setScalar(t < REW[0] + 0.2 ? Math.min(1, 0.4 + (t - landY) * 6) * (1 - seg(t, REW[0], REW[0] + 0.2)) : Math.min(1, 0.4 + lnd * 6)); } }
  // the ghost trail of the replay (half a turn), and of the tall table (a full turn)
  ghostsY.forEach((g, k) => { const u = (k + 0.5) / ghostsY.length, tk = FY2.t1 + u * FY2.D, o = win(t, tk, T.b6 + 0.35, 0.05, 0.3); g.visible = o > 0.01; if (!g.visible) return; poseMesh(g, fallPose(FY2, tk)); g.material.opacity = 0.38 * o; });
  { const h = ttH(t); TT.g.visible = h > 0.02; TT.setH(Math.max(0.02, h)); const p = fallPose(FT, t); const gone = seg(t, T.lev1 - 0.35, T.lev1 + 0.4); ttToast.visible = h > 0.05 || (p.land > 0 && gone < 1); if (t < FT.t1) p.y = h + 0.025; poseMesh(ttToast, p, p.land); ttToast.scale.multiplyScalar(1 - gone);
    ghostsT.forEach((g, k) => { const u = (k + 0.5) / ghostsT.length, tk = FT.t1 + u * FT.D, o = win(t, tk, T.lev1 - 0.1, 0.05, 0.4); g.visible = o > 0.01; if (!g.visible) return; poseMesh(g, fallPose(FT, tk)); g.material.opacity = 0.38 * o; }); }
  // your table sinks with your leverage; your trade sits on it
  { const h = yourTableH(t); TABLES[0].obj.setH(h); const k = pop(t, T.table7 - 0.05); tradeToast.visible = k > 0; if (k > 0) { const wob = win(t, T.one8, T.rehook + 0.4, 0.2, 0.3) * Math.sin(t * 23) * 0.06; tradeToast.position.set(0.8, h + 0.05, 2.4); tradeToast.rotation.set(wob, 0, wob * 0.6); tradeToast.scale.setScalar(k); } }
  { const o = win(t, T.hundred + 0.15, T.b10 + 0.3, 0.3, 0.4); floorDisc.material.opacity = 0.28 * o; floorRing.material.opacity = 0.9 * o; floorDisc.visible = floorRing.visible = o > 0.01; }
  // the menu board flips into a chart at the turn and back again at "here's why"
  boardG.rotation.x = boardFlip(t);
  // the people: a little life at every table; heads jolt when a slice lands
  for (const s2 of sitters) { s2.p.position.y = SEAT_Y + Math.abs(Math.sin(t * 2.2 + s2.ph)) * 0.025; }
  youP.position.y = SEAT_Y + Math.abs(Math.sin(t * 2.0 + 1)) * 0.02 + 0.06 * win(t, landY - 0.05, landY + 0.25, 0.05, 0.2);
  YOU_MAT.emissiveIntensity = 0.12 + 0.4 * night; youRing.scale.setScalar(1 + 0.06 * Math.sin(t * 5));
  { const [x, z, ry] = waiterAt(t); waiter.position.set(x, Math.abs(Math.sin(t * 8)) * 0.05, z); waiter.rotation.y = ry; tray.position.set(x + 0.38 * Math.cos(ry), 1.22 + Math.abs(Math.sin(t * 8)) * 0.05, z - 0.38 * Math.sin(ry)); }
  { const [x, stop] = catAt(t), vis = t > CAT[0] - 0.1 && t < CAT[1] + 0.1; cat.visible = vis; cat.position.set(x, 0, CAT_Z); cat.rotation.y = -Math.PI / 2 * 0.75 * stop; cat.userData.legs.forEach((l, i) => l.rotation.z = Math.sin(t * 12 + (i % 2) * Math.PI) * 0.5 * (1 - stop)); }

  setCamera(t);
  dome.position.copy(camera.position); stars.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(60, Math.max(8, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 140, camTg.y + sd[1] * 140, camTg.z + sd[2] * 140);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.far = 400; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[-10, 10, FZ - 4.4, FZ + 0.25, 0, 5.4, 'café front'], [BX - 1.5, BX + 1.5, BZ - 0.2, BZ + 0.3, 0, 3.1, 'menu board']];
  for (const tb of TABLES) boxes.push([tb.x - 0.6, tb.x + 0.6, tb.z - 0.6, tb.z + 0.6, 0, 0.8, 'table ' + tb.id]);
  for (const s2 of sitters) boxes.push([s2.x - 0.3, s2.x + 0.3, s2.z - 0.3, s2.z + 0.3, 0, 1.3, 'person']);
  boxes.push([YOU_SEAT[0] - 0.3, YOU_SEAT[0] + 0.3, YOU_SEAT[1] - 0.3, YOU_SEAT[1] + 0.3, 0, 1.3, 'you']);
  for (const sd of [-1, 1]) boxes.push([sd * 5 - 0.5, sd * 5 + 0.5, -5.5, 4.5, 0, 1.3, 'planters']);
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', sent: TIM.sentences.map(s => s.s),
  lands: TABLES.filter(tb => tb.id !== 'you' && tb.F.t1 < 50).map(tb => r3(tb.F.t1 + tb.F.D)), tips: TABLES.filter(tb => tb.id !== 'you' && tb.F.t1 < 50).map(tb => r3(tb.F.t1)),
  you: { tip: r3(FY.t1), land: r3(landY), rew: REW.map(r3), tip2: r3(FY2.t1), land2: r3(land2) }, tall: { rise: r3(T.three - 0.05), tip: r3(FT.t1), land: r3(FT.t1 + FT.D), sink: r3(T.lev1 - 0.35) },
  lev: LEV.map(l => r3(l[0])), trade: r3(T.table7 - 0.05), cat: CAT.map(r3), race: RACE.map((p, k) => [r3(RTIME[k] + RDT * 0.92), p[p.length - 1] > 0 ? 1 : 0]), raceStart: RTIME.map(r3) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '800 28px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '700 40px Figtree'].map(f => document.fonts.load(f)))).then(() => { drawSigns(); fitHook(); renderAt(0); window.__ready = true; });
