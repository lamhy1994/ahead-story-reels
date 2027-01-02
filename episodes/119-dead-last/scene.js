// Dead Last — episode 119 (turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a short-track speed skating arena, lit bright for a final. Five skaters race the last two laps; the four in
// front go into the last corner shoulder to shoulder, one touch brings all four down (slow motion), and the one in last skates around the pile.
// At the rehook the ice becomes a price chart: a crowd of traders stands on the line where ten times wipes them out, the price comes down, they
// fall together, their forced sales push the price onto the next group; you, at three times, stand far back. Then the arena lights go down.
// Names are words only: the skaters are generic figures in invented colours (no flags, no numbers, no likeness).
import * as THREE from 'three';
import { SKIN, rng, GB, person, skater } from './kit.js';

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
const hash = x => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const R = rng(20270102);
const OPEN = Object.assign({ words: 'names', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const SH = 0;                                                        // OPEN text = captions: no banner, board or word in the top band

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                            // the second event: the whole arena stands up, flashes go off
  ohno: wt(1, 'Ohno') - 0.1, fav: wt(1, 'favourite') - 0.1,
  b2: S(2) - 0.05, brad: wt(2, 'Bradbury') - 0.1, last: wt(2, 'last') - 0.1,
  b3: S(3) - 0.05, won: wt(3, 'won') - 0.1, gold: wt(3, 'gold') - 0.1,
  turn: S(4) - 0.05, trade: wt(4, 'trade') - 0.1, race: wt(4, 'race') - 0.1,   // the turn: a jump to trading
  how: S(5) - 0.05,
  b6: S(6) - 0.05, corner: wt(6, 'corner') - 0.1, four: wt(6, 'four') - 0.1, shoulder: wt(6, 'shoulder') - 0.1,
  b7: S(7) - 0.05, touch: wt(7, 'touch') - 0.02, fell: wt(7, 'fell') - 0.1, dominoes: wt(7, 'dominoes') - 0.1,
  b8: S(8) - 0.05, purpose: wt(8, 'purpose') - 0.1, around: wt(8, 'around') - 0.15,
  rehook: S(9) - 0.05, leverage: wt(9, 'leverage') - 0.1, tighter: wt(9, 'tighter') - 0.1,
  b10: S(10) - 0.05, ten: wt(10, 'ten') - 0.1, buy: wt(10, 'buy') - 0.1, hundred: wt(10, 'hundred') - 0.1, ninety: wt(10, 'ninety') - 0.1,
  b11: S(11) - 0.05, everyone: wt(11, 'Everyone') - 0.1, falls: wt(11, 'falls') - 0.05, together: wt(11, 'together') - 0.1,
  b12: S(12) - 0.05, forced: wt(12, 'forced') - 0.1, push: wt(12, 'push') - 0.1, next: wt(12, 'next') - 0.05,
  b13: S(13) - 0.05, three: wt(13, 'three') - 0.1, s67: wt(13, 'sixty-seven') - 0.1, pile: wt(13, 'pile') - 0.1,
  b14: S(14) - 0.05, corner2: wt(14, 'corner') - 0.1, price: wt(14, 'price') - 0.1, crowd: wt(14, 'crowd') - 0.1,
  b15: S(15) - 0.05, maybe1: wt(15, 'Maybe', 0) - 0.1, faster: wt(15, 'faster') - 0.1, maybe2: wt(15, 'Maybe', 1) - 0.1, backW: wt(15, 'back') - 0.1,
  end: E(15),                                                            // the last word ends here; the rest is the hold on the last card
};
T.use = T.end + 0.3;
if (TIM.lesson && TIM.lesson.point) T.point = T.use + 1.0;            // the pointer card: the amber foot of the last card opens 1 s after the check line (SKILL.md §0)
T.chart = T.rehook + 0.35;                                             // the ice turns into the chart
window.T = T;

// ───────────────────────── renderer, sky (the arena's dark roof), light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x1A2240, 120, 420);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.5, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x8899AA, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);
const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, glow, az, el) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, glow, az, el });
const PRE = {
  FINAL: P(0x0B1024, 0x1B2346, 0x3A3F66, 0x2A3156, 0xFFF6E8, 3.3, 0xF4F8FF, 0x9AA8BE, 1.75, 0, 210, 66),      // the final: every light on
  CHART: P(0x070A1A, 0x121836, 0x262B50, 0x1E2444, 0xE8F0FF, 2.7, 0xDCE6FF, 0x7A86A2, 1.45, 0.35, 210, 70),   // the chart: a little darker, screens glow
  DOWN: P(0x05060F, 0x0C0F22, 0x1C1A30, 0x161A30, 0xFFD9A8, 1.6, 0x8C92C8, 0x3A3448, 0.95, 1, 220, 58),       // the end: the lights go down
};
const SKY = [[0, 'FINAL'], [T.rehook + 0.2, 'FINAL'], [T.chart + 1.2, 'CHART'], [T.b15 - 0.2, 'CHART'], [T.b15 + 2.2, 'DOWN'], [DUR + 1, 'DOWN']];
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

// ───────────────────────── the rink: 60 x 30 m of ice, a track of two 28 m straights and two corners of radius 8.5 m
const XS = 14, RR = 8.5, LP = 4 * XS + 2 * Math.PI * RR, RX = 30, RZ = 15;
function iceShape(w, h, r) { const s = new THREE.Shape(); s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h); return s; }
const floor = new THREE.Mesh(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x2A3150 })); floor.position.y = -0.02; floor.receiveShadow = true; scene.add(floor);
const ICE_M = new THREE.MeshLambertMaterial({ color: 0xEEF5FF, emissive: 0x1E2A3C, emissiveIntensity: 0.35 });
const ice = new THREE.Mesh(new THREE.ShapeGeometry(iceShape(RX, RZ, 8.5), 24).rotateX(-Math.PI / 2), ICE_M); ice.receiveShadow = true; scene.add(ice);
const world = new GB();
// where a skater is on the track: arc length s (metres, any lap), lateral offset `off` (+ outward) -> [x, z, dx, dz, bend]
function path(s, off = 0) {
  s = ((s % LP) + LP) % LP; const r = RR + off, L1 = 2 * XS, L2 = L1 + Math.PI * RR, L3 = L2 + 2 * XS;
  if (s < L1) return [-XS + s, r, 1, 0, 0];
  if (s < L2) { const th = (s - L1) / RR; return [XS + r * Math.sin(th), r * Math.cos(th), Math.cos(th), -Math.sin(th), 1]; }
  if (s < L3) return [XS - (s - L2), -r, -1, 0, 0];
  const th = (s - L3) / RR; return [-XS - r * Math.sin(th), -r * Math.cos(th), -Math.cos(th), Math.sin(th), 1];
}
// corner blocks (seven to a corner), the finish line on the near straight, a faint centre line
for (const sd of [1, -1]) for (let k = 0; k <= 6; k++) { const th = k / 6 * Math.PI, x = sd * (XS + (RR - 0.9) * Math.sin(th)), z = sd * (RR - 0.9) * Math.cos(th); world.box(0.42, 0.18, 0.42, 0x1C1F26, x, 0.09, z); world.box(0.43, 0.05, 0.43, 0xF2B134, x, 0.2, z); }
world.box(0.34, 0.02, 7.6, 0xD8303A, 0, 0.012, RR + 1.4);                                       // the finish line
world.box(0.18, 0.015, 2 * RZ - 1, 0xC7D4E6, 0, 0.008, 0); for (const x of [-XS, XS]) world.box(0.12, 0.015, 2 * RZ - 1, 0xD6E0EE, x, 0.008, 0);
// the boards: a padded wall round the ice (blue pads with white tops), straight runs and the rounded ends in short pieces
const PAD = 0x2F5FB8, PAD2 = 0x3B74D6, TOPW = 0xF4F7FB;
function wallRun(x0, z0, x1, z1) { const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz), ry = -Math.atan2(dz, dx), n = Math.max(1, Math.round(L / 2.0));
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; world.box(L / n - 0.04, 1.05, 0.7, i % 2 ? PAD : PAD2, lerp(x0, x1, u), 0.525, lerp(z0, z1, u), 0, ry, 0); world.box(L / n - 0.02, 0.12, 0.74, TOPW, lerp(x0, x1, u), 1.08, lerp(z0, z1, u), 0, ry, 0); } }
{ const r = 8.5, pts = []; const cs = [[RX - r, RZ - r, 0], [-(RX - r), RZ - r, Math.PI / 2], [-(RX - r), -(RZ - r), Math.PI], [RX - r, -(RZ - r), 1.5 * Math.PI]];
  for (const [cx, cz, a0] of cs) for (let k = 0; k <= 6; k++) { const a = a0 + k / 6 * Math.PI / 2; pts.push([cx + (r + 0.35) * Math.cos(a), cz + (r + 0.35) * Math.sin(a)]); }
  pts.push(pts[0]); for (let i = 0; i < pts.length - 1; i++) wallRun(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]); }
// the stands: eight rows on every side, a walkway, the rail in front
const ROWS = 8, RD = 0.95, RH = 0.62, SEATC = [0x2A3A6E, 0x31457E];
for (let r = 0; r < ROWS; r++) {
  const y = 1.2 + r * RH, c = SEATC[r % 2];
  world.box(2 * RX + 4 + 2 * r * RD, y, RD, c, 0, y / 2, RZ + 1.6 + r * RD); world.box(2 * RX + 4 + 2 * r * RD, y, RD, c, 0, y / 2, -(RZ + 1.6 + r * RD));
  world.box(RD, y, 2 * RZ + 4 + 2 * r * RD, c, RX + 1.6 + r * RD, y / 2, 0); world.box(RD, y, 2 * RZ + 4 + 2 * r * RD, c, -(RX + 1.6 + r * RD), y / 2, 0);
}
for (const sd of [1, -1]) { world.box(2 * RX + 3, 1.0, 0.12, 0x8FA3C4, 0, 1.6, sd * (RZ + 1.05)); world.box(0.12, 1.0, 2 * RZ + 3, 0x8FA3C4, sd * (RX + 1.05), 1.6, 0); }
// the roof: dark, with rows of lamps
scene.add(world.mesh());
const roofB = new GB(); for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) roofB.box(3.2, 0.3, 1.2, 0x2A2E3A, i * 10, 27.6, j * 9); const roof = roofB.mesh(); roof.castShadow = false; scene.add(roof);
const lampM = new THREE.MeshBasicMaterial({ color: 0xFFF6E0, toneMapped: false });
const lamps = new THREE.InstancedMesh(new THREE.BoxGeometry(2.8, 0.12, 0.9), lampM, 35); { let k = 0; for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) lamps.setMatrixAt(k++, new THREE.Matrix4().makeTranslation(i * 10, 27.4, j * 9)); } scene.add(lamps);
// the crowd: simple figures in every seat (instanced). They stand up at beat 2, and wave when the pile goes down.
const FANS = [], CROWD_C = [0xE4572E, 0xF2B134, 0x3B6FB8, 0xF6EFE2, 0x2FA39A, 0xD94F70, 0x7A4FA0, 0x4C9A62, 0xE8E2D0, 0xB8383B, 0x5E6B7A, 0xFFFFFF];
for (let r = 0; r < ROWS; r++) {
  const y = 1.2 + r * RH, zz = RZ + 1.6 + r * RD, xx = RX + 1.6 + r * RD;
  for (let x = -RX - 1; x <= RX + 1; x += 0.78) for (const sd of [1, -1]) if (R() > 0.06) FANS.push({ x: x + (R() - 0.5) * 0.2, y, z: sd * zz, f: -sd, c: CROWD_C[Math.floor(R() * CROWD_C.length)], sk: SKIN[Math.floor(R() * SKIN.length)], ph: R() });
  for (let z = -RZ - 1; z <= RZ + 1; z += 0.78) for (const sd of [1, -1]) if (R() > 0.06) FANS.push({ x: sd * xx, y, z: z + (R() - 0.5) * 0.2, f: 0, c: CROWD_C[Math.floor(R() * CROWD_C.length)], sk: SKIN[Math.floor(R() * SKIN.length)], ph: R() });
}
const fanBody = new THREE.InstancedMesh(new THREE.BoxGeometry(0.46, 0.62, 0.4), new THREE.MeshLambertMaterial({ color: 0xffffff }), FANS.length);
const fanHead = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.17, 0), new THREE.MeshLambertMaterial({ color: 0xffffff }), FANS.length);
const _m4 = new THREE.Matrix4(), _c = new THREE.Color(), _v3 = new THREE.Vector3(), _q = new THREE.Quaternion(), _s3 = new THREE.Vector3(1, 1, 1);
FANS.forEach((f, i) => { fanBody.setColorAt(i, _c.setHex(f.c)); fanHead.setColorAt(i, _c.setHex(f.sk)); });
fanBody.frustumCulled = fanHead.frustumCulled = false; scene.add(fanBody, fanHead);
// flashes in the stands (beat 2 and the crash)
const flashM = new THREE.SpriteMaterial({ map: radial('rgba(255,255,255,1)', 'rgba(255,255,255,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
const FLASH = []; for (let i = 0; i < 70; i++) { const f = FANS[Math.floor(R() * FANS.length)]; const sp = new THREE.Sprite(flashM.clone()); sp.position.set(f.x, f.y + 1.3, f.z); sp.scale.setScalar(1.6); sp.visible = false; scene.add(sp); FLASH.push({ sp, t0: (i < 40 ? T.beat2 + R() * 1.6 : T.touch + 0.2 + R() * 2.6) }); }
// the big screen over the centre of the ice: four faces with a canvas (2 LAPS, LAST LAP, then a chart, then the last result)
const scv = document.createElement('canvas'); scv.width = 512; scv.height = 288; const sg = scv.getContext('2d');
const scTex = new THREE.CanvasTexture(scv); scTex.colorSpace = THREE.SRGBColorSpace;
const scMat = new THREE.MeshBasicMaterial({ map: scTex, toneMapped: false }), scDark = new THREE.MeshLambertMaterial({ color: 0x1A1D26 });
const screen = new THREE.Mesh(new THREE.BoxGeometry(8, 4.5, 8), [scMat, scMat, scDark, scDark, scMat, scMat]); screen.position.set(0, 17.5, 0); scene.add(screen);
const cables = (() => { const b = new GB(); for (const [x, z] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) b.cyl(0.05, 0.05, 8, 4, 0x5A5F6A, x, 6.2, z); const m = b.mesh(); m.castShadow = false; m.position.y = 17.5; scene.add(m); return m; })();
let scState = '';
function drawScreen(st) {
  if (st === scState) return; scState = st;
  sg.fillStyle = '#0B0E1C'; sg.fillRect(0, 0, 512, 288); sg.strokeStyle = '#3A4470'; sg.lineWidth = 8; sg.strokeRect(4, 4, 504, 280);
  sg.textAlign = 'center'; sg.textBaseline = 'middle';
  if (st === 'laps2' || st === 'last') { sg.fillStyle = '#FFD27A'; sg.font = "800 38px 'Inter', sans-serif"; sg.fillText('1000 m · FINAL', 256, 74); sg.fillStyle = st === 'last' ? '#FF6B5B' : '#FFFFFF'; sg.font = "800 104px 'Figtree', sans-serif"; sg.fillText(st === 'last' ? 'LAST LAP' : '2 LAPS', 256, 178); }
  else if (st === 'gold') { sg.fillStyle = '#FFD27A'; sg.font = "800 96px 'Figtree', sans-serif"; sg.fillText('GOLD', 256, 120); sg.fillStyle = '#FFFFFF'; sg.font = "800 46px 'Figtree', sans-serif"; sg.fillText('from last place', 256, 208); }
  else { sg.strokeStyle = '#2FD27F'; sg.lineWidth = 10; sg.lineJoin = 'round'; sg.beginPath(); const pts = [[40, 90], [120, 80], [190, 96], [250, 86], [300, 150], [350, 200], [410, 232], [470, 218]]; pts.forEach(([x, y], i) => { if (i === 0) sg.moveTo(x, y); else sg.lineTo(x, y); }); sg.stroke();
    sg.strokeStyle = '#FF6B5B'; sg.beginPath(); sg.moveTo(250, 86); pts.slice(4).forEach(([x, y]) => sg.lineTo(x, y)); sg.stroke(); sg.fillStyle = '#FFFFFF'; sg.font = "800 34px 'Inter', sans-serif"; sg.fillText('10x', 120, 240); }
  scTex.needsUpdate = true;
}

// ───────────────────────── the skaters (generic colours) and the race clock
// Race time runs with the video, except in slow motion from just before the touch until Bradbury is past the pile.
const tA = T.touch - 0.4, tB = T.around + 0.75, SLOW = 0.3;
const tau = t => t < tA ? t : t < tB ? tA + SLOW * (t - tA) : tA + SLOW * (tB - tA) + (t - tB);
const slowAt = t => win(t, tA, tB, 0.25, 0.35);
const V = 11.5, VB = 12.1, S0 = 41.8, GAP0 = 20;                       // the four ahead at 11.5 m/s; Bradbury 20 m behind at frame 0, a little faster
const tauC = tau(T.touch);                                             // the touch, in race time
const SK = [
  { name: 'A', suit: 0xF4F4F8, trim: 0x2F6FD8, helm: 0x2F6FD8, off: -0.1, lag: 0.0, fall: { side: 1.35, spin: 1.4, slide: [-6.4, 1.2], dt: 0.0 } },        // Ohno's place (the favourite)
  { name: 'B', suit: 0xD83A3A, trim: 0xF2B134, helm: 0xF2B134, off: 0.75, lag: 0.9, fall: { side: -1.4, spin: -2.2, slide: [-5.6, -1.6], dt: 0.05 } },
  { name: 'C', suit: 0x1F2A44, trim: 0xE4572E, helm: 0xF4F4F8, off: 0.2, lag: 2.1, fall: { side: 1.45, spin: 2.6, slide: [-6.0, 2.6], dt: 0.32 } },
  { name: 'D', suit: 0x2FA39A, trim: 0xFFFFFF, helm: 0x1F2A44, off: 0.95, lag: 2.9, fall: { side: -1.35, spin: -1.6, slide: [-5.2, -0.4], dt: 0.5 } },
];
const BRAD = { suit: 0x8FD14F, trim: 0x1F2A44, helm: 0x1F2A44, off: -0.55 };
for (const k of SK) { k.g = new THREE.Group(); k.g.rotation.order = 'YXZ'; k.m = skater({ suit: k.suit, trim: k.trim, helmet: k.helm, skin: SKIN[2] }); k.g.add(k.m); scene.add(k.g); }
BRAD.g = new THREE.Group(); BRAD.g.rotation.order = 'YXZ'; BRAD.m = skater({ suit: BRAD.suit, trim: BRAD.trim, helmet: BRAD.helm, skin: SKIN[4] }); BRAD.g.add(BRAD.m); scene.add(BRAD.g);
const sLead = ta => S0 + V * ta;                                       // the pack's arc length (race time)
const sBrad = ta => S0 - GAP0 + VB * ta;
const S_FIN = 2 * LP + XS;                                             // the finish line (x = 0 on the near straight), two laps on
const sBradFin = ta => { const s = sBrad(ta); if (s < S_FIN) return s; const u = ta - (S_FIN - (S0 - GAP0)) / VB; return S_FIN + VB * (1 - Math.exp(-u / 1.6)) * 1.6; };   // glides to a stop after the line
function crashBase(k) { const s = sLead(tauC) - k.lag, p = path(s, k.off); return { s, p }; }
SK.forEach(k => { k.cb = crashBase(k); });
// where skater k is, in race time: [x, y, z, yaw, roll, pitch, down (0..1)]
function skaterAt(k, ta) {
  const tc = tauC + k.fall.dt;
  if (ta < tc) { const s = sLead(ta) - k.lag + 0.35 * Math.sin(ta * 1.7 + k.lag), p = path(s, k.off + 0.25 * Math.sin(ta * 1.3 + k.lag * 2)); return [p[0], 0, p[1], Math.atan2(-p[3], p[2]), -0.32 * p[4], 0, 0]; }
  const u = ta - tc, p = path(sLead(tc) - k.lag, k.off), yaw0 = Math.atan2(-p[3], p[2]);
  // momentum carries them on along the track and out towards the pads; the pads stop them at x = -29
  const carry = 4.2 * (1 - Math.exp(-u / 0.55)), out = (1 - Math.exp(-u / 0.75));
  let x = p[0] + p[2] * carry + k.fall.slide[0] * out, z = p[1] + p[3] * carry + k.fall.slide[1] * out; x = Math.max(x, -RX + 1.0 + 0.3 * Math.abs(k.fall.side));
  const down = eo(c01(u / 0.35));
  return [x, 0.08 * Math.sin(Math.PI * c01(u / 0.35)), z, yaw0 + k.fall.spin * (1 - Math.exp(-u / 0.6)), -0.32 * (1 - down) + k.fall.side * down, 0.25 * down, down];
}
function bradAt(ta) { const s = sBradFin(ta), p = path(s, BRAD.off); return [p[0], 0, p[1], Math.atan2(-p[3], p[2]), -0.3 * p[4], 0, 0]; }
const packTg = (dx = 0, dy = 0, dz = 0) => t => { const ta = tau(t); let x = 0, z = 0; for (const k of SK) { const p = skaterAt(k, ta); x += p[0]; z += p[2]; } return [x / 4 + dx, dy, z / 4 + dz]; };
const bradTg = (dx = 0, dy = 0, dz = 0) => t => { const p = bradAt(tau(t)); return [p[0] + dx, dy, p[2] + dz]; };
const pileC = (() => { let x = 0, z = 0; for (const k of SK) { const p = skaterAt(k, tauC + 4); x += p[0]; z += p[2]; } return [x / 4, 0, z / 4]; })();
const tBell = (() => { for (let t = 0; t < 12; t += 0.02) if (sLead(tau(t)) >= LP + XS) return t; return 7; })();                // the pack crosses the line: the bell for the last lap
const tFinish = (() => { for (let t = T.b8; t < DUR; t += 0.02) if (sBrad(tau(t)) >= S_FIN) return t; return DUR; })();

// ───────────────────────── you: an amber figure at the rail in the front row (near side), a ring under your feet
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.16 });
const YOU_P = [RX + 1.6, 1.2, 1.5];
const youG = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }); youG.material = YOU_MAT; youG.position.set(...YOU_P); youG.rotation.y = Math.PI; youG.scale.setScalar(1.15); scene.add(youG);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); youRing.position.set(YOU_P[0], YOU_P[1] + 0.02, YOU_P[2]); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 14, 1.3); youLight.position.set(YOU_P[0] - 1, YOU_P[1] + 3, YOU_P[2]); scene.add(youLight);

// ───────────────────────── the chart on the ice (from the rehook): price lines across the rink, a crowd on the ten-times line
const KZ = 0.55, Z100 = -7.5, zOf = p => Z100 + (100 - p) * KZ;           // price 100 far away, lower prices nearer the camera
const BANDS = [{ p: 100, c: 0xE8EEF8, w: 0.18 }, { p: 90, c: 0xFF5A4E, w: 0.42 }, { p: 80, c: 0xFF5A4E, w: 0.42 }, { p: 67, c: 0xF7A600, w: 0.5 }];
const bandM = BANDS.map(b => new THREE.MeshBasicMaterial({ color: b.c, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }));
BANDS.forEach((b, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(40, b.w).rotateX(-Math.PI / 2), bandM[i]); m.position.set(-2, 0.03 + i * 0.002, zOf(b.p)); m.renderOrder = 2; scene.add(m); b.m = m; });
const gridM = new THREE.MeshBasicMaterial({ color: 0x5A78B8, transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
{ const g = new GB(); for (let i = -10; i <= 6; i++) g.box(0.05, 0.004, 24, 0xffffff, i * 2.5, 0.02, 2); for (let p = 64; p <= 104; p += 4) g.box(40, 0.004, 0.05, 0xffffff, -2, 0.02, zOf(p)); const m = new THREE.Mesh(g.geo(), gridM); m.renderOrder = 1; scene.add(m); }
const ICE_DARK = new THREE.Color(0x24304C), ICE_W = new THREE.Color(0xEEF5FF), ICE_E = new THREE.Color(0x1E2A3C), ICE_E2 = new THREE.Color(0x0E1428);
// the price: a line drawn left to right, its head a bright puck
const X_L = -12, VX = 1.25;
const xHead = t => X_L + VX * Math.max(0, t - T.chart);
function priceAt(t) {
  const w = 0.5 * Math.sin(t * 5.1) + 0.3 * Math.sin(t * 8.3);
  if (t < T.b11) return 100.4 + w;
  if (t < T.falls) return lerp(100.2, 90.0, eio(seg(t, T.b11 + 0.2, T.falls))) + w * (1 - seg(t, T.b11, T.falls));
  if (t < T.forced) return 90.0 - 0.6 * seg(t, T.falls, T.forced);
  if (t < T.next + 0.15) return lerp(89.4, 80.0, eio(seg(t, T.forced + 0.1, T.next + 0.15)));
  return 80.0 - 1.6 * eo(seg(t, T.next + 0.15, T.next + 0.8)) + 1.1 * sm(T.next + 0.8, T.b13 + 1.2, t) + 0.25 * Math.sin(t * 3.1) * seg(t, T.b13, T.b13 + 1);
}
const NL = 160, lineG = new THREE.BufferGeometry(); lineG.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(NL * 6 * 3), 3));
const lineM = new THREE.MeshBasicMaterial({ color: 0x2FD27F, transparent: true, opacity: 0, toneMapped: false, depthWrite: false, side: THREE.DoubleSide });
const priceLine = new THREE.Mesh(lineG, lineM); priceLine.renderOrder = 3; priceLine.frustumCulled = false; scene.add(priceLine);
const puck = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), new THREE.MeshBasicMaterial({ color: 0xFFFFFF, toneMapped: false })); scene.add(puck);
const puckGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(255,255,255,0.95)', 'rgba(255,255,255,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); puckGlow.scale.setScalar(3.2); scene.add(puckGlow);
function updateLine(t, o) {
  const pos = lineG.attributes.position, x1 = xHead(t), n = NL; let k = 0;
  for (let i = 0; i < n; i++) {
    const ta = T.chart + (t - T.chart) * i / n, tb = T.chart + (t - T.chart) * (i + 1) / n;
    const xa = xHead(ta), xb = xHead(tb), za = zOf(priceAt(ta)), zb = zOf(priceAt(tb)), hw = 0.16;
    const q = [[xa, za - hw], [xb, zb - hw], [xb, zb + hw], [xa, za - hw], [xb, zb + hw], [xa, za + hw]];
    for (const [x, z] of q) { pos.setXYZ(k++, x, 0.06, z); }
  }
  pos.needsUpdate = true; lineG.setDrawRange(0, n * 6); lineM.opacity = o;
  const pz = zOf(priceAt(t)); puck.position.set(x1, 0.42, pz); puckGlow.position.set(x1, 0.5, pz);
  const red = t > T.falls - 0.05; lineM.color.setHex(red ? 0xFF5A4E : 0x2FD27F);
}
// the traders: 30 on the ten-times line (bought at 100), 18 on the next group's line (bought a little lower), you on the three-times line
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const rr = rng(1190);
function trader(x, z, s = 0.82) { const m = person({ robe: TOPS[Math.floor(rr() * TOPS.length)], skin: SKIN[Math.floor(rr() * SKIN.length)], short: HAIR[Math.floor(rr() * HAIR.length)], s: 0.95 + rr() * 0.1 }); const g = new THREE.Group(); g.add(m); m.rotation.y = -Math.PI / 2; g.position.set(x, 0, z); g.scale.setScalar(s); g.visible = false; scene.add(g); return g; }
const PACK1 = [], PACK2 = [], PK_C = -3.4;
for (let i = 0; i < 30; i++) { const x = -8.6 + i * 0.36 + (rr() - 0.5) * 0.08, z = zOf(90) - 0.45 + (i % 3) * 0.42 + (rr() - 0.5) * 0.1; PACK1.push({ g: trader(x, z), x, z, ph: rr() }); }
for (let i = 0; i < 18; i++) { const x = -6.2 + i * 0.44 + (rr() - 0.5) * 0.08, z = zOf(80) - 0.35 + (i % 2) * 0.5 + (rr() - 0.5) * 0.1; PACK2.push({ g: trader(x, z), x, z, ph: rr() }); }
const YOU3 = new THREE.Group(); { const m = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }); m.material = YOU_MAT; m.rotation.y = -Math.PI / 2; YOU3.add(m); } YOU3.position.set(1.2, 0, zOf(67)); YOU3.scale.setScalar(0.95); YOU3.visible = false; scene.add(YOU3);
const you3Ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0, toneMapped: false })); you3Ring.position.set(1.2, 0.05, zOf(67)); scene.add(you3Ring);
// when each trader falls: the ten-times crowd from the puck outwards as the price touches 90; the next group as it touches 80
const xAt = tt => xHead(tt);
const FALL1 = T.falls, FALL2 = T.next + 0.1;
PACK1.forEach(p => { const d = p.x - xAt(FALL1); p.t0 = FALL1 + Math.abs(d) * 0.055 + p.ph * 0.05; p.dir = d >= 0 ? -1 : 1; });
PACK2.forEach(p => { const d = p.x - xAt(FALL2); p.t0 = FALL2 + Math.abs(d) * 0.06 + p.ph * 0.05; p.dir = d >= 0 ? -1 : 1; });
// forced sales: red arrows from the fallen crowd, pointing down the price
const ARR = []; { const sh = new THREE.Shape(); sh.moveTo(0, 0.9); sh.lineTo(0.55, 0.1); sh.lineTo(0.2, 0.1); sh.lineTo(0.2, -0.8); sh.lineTo(-0.2, -0.8); sh.lineTo(-0.2, 0.1); sh.lineTo(-0.55, 0.1); sh.lineTo(0, 0.9);
  const g = new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2).rotateY(Math.PI); for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xFF5A4E, transparent: true, opacity: 0, toneMapped: false, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 4; scene.add(m); ARR.push({ m, x: -7.5 + i * 1.8, t0: T.forced + i * 0.12 }); } }

// ───────────────────────── camera path (spherical keys around a target; `dn` puts the target that many degrees under the middle of the frame)
const midTg = (dx = 0, dy = 0, dz = 0, wB = 0.5) => t => { const a = packTg()(t), b = bradTg()(t); return [lerp(a[0], b[0], wB) + dx, dy, lerp(a[2], b[2], wB) + dz]; };
const CAM = [
  { t: 0, tg: midTg(0, 0.6, 0, 0.45), d: 31, az: -62, el: 22, dn: 3 },                                  // frame 0: behind the one in last, the pack ahead in the corner, you at the rail beyond
  { t: 1.35, tg: packTg(0, 0.6, 0), d: 27, az: -62, el: 21, dn: 3, mv: 1 },
  { t: T.brad - 0.05, tg: midTg(0, 0.6, 0, 0.35), d: 24, az: -82, el: 19, dn: 3, mv: 1 },
  { t: T.brad + 0.75, tg: midTg(0, 0.6, 0, 0.45), d: 19, az: -90, el: 16, dn: 3, mv: 1 },               // "dead last": the pack near, Bradbury far behind
  { t: T.b3 - 0.1, tg: bradTg(0.3, 0.8, 0), d: 10, az: -20, el: 12, dn: 4, mv: 1 },
  { t: T.won + 0.45, tg: bradTg(0.3, 0.8, 0), d: 7.5, az: -40, el: 10, dn: 5, mv: 1 },                  // "won the gold": close on him
  { t: T.turn - 0.05, tg: bradTg(0.3, 0.8, 0), d: 7, az: -60, el: 10, dn: 5 },
  { t: T.trade + 0.5, tg: [2, 7, 0], d: 44, az: -86, el: 38, dn: 2, mv: 1 },                             // the turn: the arena from the far end, the big screen turns into a chart
  { t: T.how - 0.1, tg: [2, 7, 0], d: 42, az: -86, el: 37, dn: 2 },
  { t: T.how + 1.4, tg: packTg(-2, 0.6, 0), d: 16, az: -70, el: 15, dn: 4, mv: 1 },                      // "here's how": the pack on the back straight
  { t: T.four - 0.05, tg: packTg(-2, 0.6, 0), d: 14, az: -60, el: 14, dn: 4, mv: 1 },
  { t: T.shoulder + 0.2, tg: packTg(-2, 0.6, 0), d: 11, az: -45, el: 12, dn: 4, mv: 1 },                  // "shoulder to shoulder": close, from the infield
  { t: T.touch - 0.15, tg: packTg(-1.5, 0.6, 0), d: 11, az: -15, el: 13, dn: 4, mv: 1 },
  { t: T.fell + 0.2, tg: packTg(1, 0.5, 0.5), d: 13, az: 20, el: 16, dn: 4, mv: 1 },                      // the pile slides into the pads (slow motion)
  { t: T.dominoes + 0.6, tg: packTg(1.5, 0.5, 0.5), d: 13, az: 28, el: 17, dn: 4 },
  { t: T.b8 + 0.5, tg: [(pileC[0] - 21) / 2 + 1, 0.6, -1.5], d: 17, az: 40, el: 19, dn: 4, mv: 1 },       // Bradbury comes round on the inside, the pile against the pads
  { t: T.around - 0.2, tg: bradTg(-1.5, 0.6, 0), d: 14, az: 50, el: 18, dn: 4, mv: 1 },                  // "skated around them"
  { t: T.around + 0.9, tg: bradTg(1.0, 0.6, 0), d: 13, az: 80, el: 18, dn: 4 },
  { t: T.rehook + 0.75, tg: [-3.4, 0.5, zOf(91)], d: 28, az: 0, el: 48, dn: 3, mv: 1 },                           // rehook: up high, the ice turns into a chart (the screen has gone up), the crowd squeezes in
  { t: T.b10 - 0.1, tg: [-3, 0.5, zOf(92)], d: 27, az: 2, el: 47, dn: 3 },
  { t: T.hundred + 0.3, tg: [-3.5, 0.5, zOf(92)], d: 23, az: 8, el: 44, dn: 4, mv: 1 },                  // "buy at a hundred ... gone near ninety": the crowd on its line
  { t: T.b11 - 0.05, tg: [-3.2, 0.5, zOf(91)], d: 22, az: 6, el: 42, dn: 4 },
  { t: T.falls - 0.25, tg: [-3, 0.5, zOf(89)], d: 20, az: 0, el: 40, dn: 4, mv: 1 },                      // "falls together"
  { t: T.forced - 0.1, tg: [-2, 0.5, zOf(86)], d: 24, az: -4, el: 46, dn: 4, mv: 1 },
  { t: T.next + 0.4, tg: [-1.5, 0.5, zOf(82)], d: 24, az: -8, el: 46, dn: 4, mv: 1 },                     // "the next group"
  { t: T.three + 0.35, tg: [0.8, 0.8, zOf(70)], d: 17, az: -10, el: 36, dn: 3, mv: 1 },                   // "at three times": you, far back, the piles in front
  { t: T.pile - 0.2, tg: [0.8, 0.8, zOf(70)], d: 18, az: -12, el: 37, dn: 3, mv: 1 },
  { t: T.corner2 + 0.4, tg: [-2.5, 0, zOf(85)], d: 30, az: -6, el: 55, dn: 3, mv: 1 },                    // "one corner ... one price": both piles from above
  { t: T.price + 0.4, tg: [-2.2, 0, zOf(84)], d: 29, az: -8, el: 54, dn: 3 },
  { t: T.b15 + 1.3, tg: [1.2, 0.9, zOf(67)], d: 13, az: -15, el: 36, dn: 8, mv: 1 },                       // the end: you, standing, the lights going down
  { t: DUR + 0.4, tg: [1.2, 0.9, zOf(67)], d: 11.5, az: -20, el: 35, dn: 8.5 },
];
for (let i = 1; i < CAM.length; i++) if (CAM[i].t <= CAM[i - 1].t) throw new Error('camera keys out of order at ' + i);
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

// ───────────────────────── overlay (captions, labels, the last card)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
const put = place;
const YMIN = 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);   // a label pinned to a point in the world (never under the captions)
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));
const chunks = [];
{
  let clause = []; let si = 0;
  const flush = () => { const n = clause.length; if (!n) return; const k = Math.ceil(n / 3); let i = 0; for (let c = 0; c < k; c++) { const size = Math.ceil((n - i) / (k - c)); chunks.push({ ws: clause.slice(i, i + size) }); i += size; } clause = []; };
  for (const w of TIM.words) { if (w.si !== si) { flush(); si = w.si; } clause.push(w); if (/[.,?!:]$/.test(w.t)) flush(); }
  flush();
  chunks.forEach(c => { c.s = c.ws[0].s - 0.07; c.e = c.ws[c.ws.length - 1].e; });
  chunks[0].s = -1;                                              // the first words are on the cover frame
  chunks.forEach(c => { const j = Math.round(c.s / 8) * 8; if (j > 0 && Math.abs(c.s - j) < 0.03) c.s = j - 0.1; });     // a caption that would change right on a 240-frame segment join moves 3 frames earlier (qa.py; episode 115)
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
const subChip = TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', 'same race · when you trade');
const youTag = mk('tag am', 'you'), ohnoTag = mk('tag', '<b>OHNO</b> · favourite'), bradTag = mk('tag', '<b>BRADBURY</b> · last'), goldTag = mk('tag am', '<b>GOLD</b>');
const tradeTag = mk('tag grey', 'your trade?'), fourTag = mk('tag', '4 in front · shoulder to shoulder'), pileTag = mk('tag', 'all four down'), onPurpose = mk('tag gr', 'stayed back · on purpose');
const lapTag = mk('tag grey', 'two laps to go');
const L100 = mk('tag grey', 'bought at <b>100</b>'), L90 = mk('tag rd', '<b>10x</b> · gone near <b>90</b>'), L80 = mk('tag rd', 'the next group'), L67 = mk('tag am', 'you · <b>3x</b> · near <b>67</b>');
const priceTag = mk('tag', 'price');
const rehookChip = mk('chip am', 'leverage · packs them tighter');
const oneCorner = mk('tag', 'one corner'), onePrice = mk('tag rd', 'one price');
const sameB = mk('board', '<div class="t">one fall, everyone near it</div><div class="rw2"><span><b>1</b> corner</span><i>→</i><span><b>4</b> skaters down</span></div><div class="rw2 r2"><span><b>1</b> price</span><i>→</i><span><b>48</b> traders down</span></div>'), sameR2 = sameB.querySelector('.r2');
{ const st = document.createElement('style'); st.textContent = `.board .rw2{display:flex;justify-content:center;align-items:center;gap:18px;margin-top:14px;font:700 40px/1.1 'Figtree',sans-serif;color:#FFFFFF;white-space:nowrap;} .board .rw2 b{font:800 54px/1 'JBM',monospace;color:#FFD27A;} .board .rw2.r2 b{color:#FF6B5B;} .board .rw2 i{font-style:normal;color:rgba(255,255,255,.6);}`; document.head.appendChild(st); }
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '') + (LS.point ? `<div class="p"><div><b>${LS.point[0]}</b><span>${LS.point[1]}</span></div></div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null, lPt = lcard ? lcard.querySelector('.p') : null;
{ const st = document.createElement('style'); st.textContent = `.tag.rd{background:#FF5A4E;color:#FFFFFF;border-color:rgba(255,255,255,.6);}`; document.head.appendChild(st); }
let PT_H = 0;                                                         // the pointer foot's full height, measured once the fonts are in
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px';
    if (lPt) { const b = lPt.querySelector('b'), sp = lPt.querySelector('span'); if (b.scrollWidth > 820) b.style.fontSize = (46 * 820 / b.scrollWidth).toFixed(1) + 'px'; if (sp.scrollWidth > 820) sp.style.fontSize = (31 * 820 / sp.scrollWidth).toFixed(1) + 'px'; PT_H = lPt.firstChild.offsetHeight; lPt.style.height = '0px'; } }
}
const foot = document.getElementById('foot');
foot.textContent = '2002 Olympic 1000 m final: Olympedia, Olympics.com, Irish Times. Wipe-out near entry x (1 - 1/leverage),\nfees left out (our sums). Cascades: DL News, FTI, ForkLog. An illustration, not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };

function updateUI(t) {
  updateCaption(t);
  const ta = tau(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.6, 0.01, 0.3), 1);
  // the names over the two skaters, the gold, you
  { const a = skaterAt(SK[0], ta); putW(ohnoTag, proj(a[0], 2.6, a[2]), win(t, T.ohno - 0.05, T.b2 + 0.1, 0.15, 0.2), pop(t, T.ohno - 0.05)); }
  { const b = bradAt(ta); putW(bradTag, proj(b[0], 2.6, b[2]), win(t, T.brad - 0.05, T.gold + 0.1, 0.15, 0.2), pop(t, T.brad - 0.05)); putW(goldTag, proj(b[0], 2.6, b[2]), win(t, T.gold + 0.05, T.turn + 0.1, 0.15, 0.2), pop(t, T.gold + 0.05) * (1 + 0.08 * win(t, T.gold + 0.05, T.gold + 0.4, 0.08, 0.2)));
    putW(onPurpose, proj(b[0], 2.7, b[2]), win(t, T.purpose - 0.05, T.around + 0.5, 0.2, 0.25), pop(t, T.purpose - 0.05)); }
  putW(youTag, proj(YOU_P[0], YOU_P[1] + 2.7, YOU_P[2]), Math.max(win(t, -1, T.brad - 0.2, 0.01, 0.2), win(t, T.trade + 0.5, T.how + 0.1, 0.2, 0.15)), 1);
  put(lapTag, W / 2, 560, win(t, T.beat2 - 0.05, T.brad - 0.25, 0.15, 0.2), pop(t, T.beat2 - 0.05));
  put(chipA, W / 2, 472, win(t, T.trade - 0.05, T.how + 0.2, 0.2, 0.2), pop(t, T.trade - 0.05));           // the turn, on screen as it is said
  { const c = packTg()(t); putW(tradeTag, proj(c[0], 2.8, c[2]), win(t, T.trade + 0.2, T.how + 0.3, 0.2, 0.2), pop(t, T.trade + 0.2), 1, 760); }
  { const c = packTg()(t); putW(fourTag, proj(c[0], 2.7, c[2]), win(t, T.four - 0.05, T.touch - 0.1, 0.2, 0.15), pop(t, T.four - 0.05)); }
  putW(pileTag, proj(pileC[0] + 1.5, 2.4, pileC[2]), win(t, T.fell + 0.1, T.b8 + 0.4, 0.2, 0.25), pop(t, T.fell + 0.1));
  put(rehookChip, W / 2, 412, win(t, T.leverage - 0.05, T.b10 - 0.1, 0.18, 0.2), pop(t, T.leverage - 0.05));
  // the chart labels
  putW(L100, proj(-10.5, 0.8, zOf(100)), win(t, T.hundred - 0.1, T.b12, 0.2, 0.3), pop(t, T.hundred - 0.1));
  putW(L90, proj(-3.5, 2.6, zOf(90)), win(t, T.ninety - 0.1, T.b13 + 0.3, 0.2, 0.3), pop(t, T.ninety - 0.1));
  putW(L80, proj(-1.0, 2.5, zOf(80)), win(t, T.next - 0.1, T.b14 + 0.2, 0.2, 0.3), pop(t, T.next - 0.1));
  putW(L67, proj(1.2, 2.8, zOf(67)), win(t, T.three - 0.05, T.b15 - 0.3, 0.2, 0.3), pop(t, T.three - 0.05));
  { const x1 = xHead(t), pz = zOf(priceAt(t)); putW(priceTag, proj(x1, 1.6, pz), win(t, T.chart + 0.9, T.b11 + 0.4, 0.2, 0.3), pop(t, T.chart + 0.9)); }
  { const o = win(t, T.corner2 - 0.1, T.b15 - 0.35, 0.22, 0.25); sameR2.style.opacity = seg(t, T.price - 0.1, T.price + 0.2).toFixed(2); put(sameB, W / 2, 1180, o, pop(t, T.corner2 - 0.1)); }

  // chips (one line that says where we are)
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.b6 + 0.1, T.touch - 0.2, 'the last corner'], [T.touch + 0.1, T.b8 - 0.2, 'slow motion'], [T.b12 + 0.05, T.b13 - 0.2, 'forced sales · more selling'], [T.b13 + 0.05, T.b14 - 0.2, 'three times · behind the pile']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`;
    if (lPt) { const q = eo(seg(t, T.point, T.point + 0.4)); lPt.style.height = (PT_H * q).toFixed(1) + 'px'; lPt.style.marginTop = (30 * q).toFixed(1) + 'px'; lPt.style.marginBottom = (-40 * q).toFixed(1) + 'px'; lPt.firstChild.style.opacity = seg(t, T.point + 0.12, T.point + 0.45).toFixed(3); }   // the pointer card: the amber foot opens under the check line
    put(lcard, W / 2, 940, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function poseSkater(g, p, t, ph) { g.position.set(p[0], p[1], p[2]); g.rotation.set(p[4], p[3], p[5]); const stroke = (1 - p[6]) * Math.sin(t * 7.5 + ph); g.children[0].rotation.set(0, 0.12 * stroke, 0); }
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  lampM.color.setRGB(lerp(1, 0.42, night * 0.8), lerp(0.965, 0.36, night * 0.8), lerp(0.88, 0.3, night * 0.8));
  // the race
  const ta = tau(t);
  SK.forEach((k, i) => poseSkater(k.g, skaterAt(k, ta), ta, i * 1.3));
  poseSkater(BRAD.g, bradAt(ta), ta, 0.4);
  { const fin = seg(t, tFinish, tFinish + 0.5); BRAD.m.scale.setScalar(1 + 0.06 * fin); }
  // the crowd: up on its feet at beat 2 (a wave from one end), arms of the stands bob; down again for the chart
  { const up = Math.max(seg(t, T.beat2, T.beat2 + 0.6), 0) * (1 - seg(t, T.rehook, T.rehook + 1.2)), jump = win(t, T.touch, T.around + 1.0, 0.4, 0.6);
    for (let i = 0; i < FANS.length; i++) { const f = FANS[i], w = c01(up * 1.6 - (f.x + 32) / 64 * 0.6), h = 0.3 * w + 0.12 * jump * Math.abs(Math.sin(t * 6 + f.ph * 6.28));
      _v3.set(f.x, f.y + 0.31 + h, f.z); fanBody.setMatrixAt(i, _m4.compose(_v3, _q, _s3)); _v3.y += 0.5; fanHead.setMatrixAt(i, _m4.compose(_v3, _q, _s3)); }
    fanBody.instanceMatrix.needsUpdate = true; fanHead.instanceMatrix.needsUpdate = true; }
  FLASH.forEach(f => { const a = win(t, f.t0, f.t0 + 0.12, 0.02, 0.1); f.sp.visible = a > 0.01; if (a > 0.01) f.sp.material.opacity = a; });
  drawScreen(t >= T.trade - 0.05 && t < T.how + 0.8 ? 'chart' : t < tBell ? 'laps2' : t < tFinish ? 'last' : t < T.chart + 0.6 ? 'gold' : 'chart');
  // the chart on the ice
  { const o = seg(t, T.chart, T.chart + 1.0), dim = o * 0.55;
    ICE_M.color.copy(ICE_W).lerp(ICE_DARK, dim); ICE_M.emissive.copy(ICE_E).lerp(ICE_E2, dim);
    gridM.opacity = Math.max(0.35 * o, 0.3 * win(t, T.trade, T.how + 0.6, 0.3, 0.4)); BANDS.forEach((b, i) => { bandM[i].opacity = (b.p === 100 ? 0.75 * seg(t, T.hundred - 0.2, T.hundred + 0.3) : b.p === 90 ? 0.9 * seg(t, T.ninety - 0.2, T.ninety + 0.3) : b.p === 80 ? 0.9 * seg(t, T.next - 0.3, T.next + 0.2) : 0.95 * seg(t, T.three - 0.2, T.three + 0.3)) * (1 - 0.6 * seg(t, T.b15 + 0.5, T.b15 + 2)); });
    const lo = seg(t, T.chart + 0.4, T.chart + 1.0); if (lo > 0) updateLine(t, lo); else lineM.opacity = 0; puck.visible = puckGlow.visible = lo > 0.01; puck.scale.setScalar(lo);
    const tk = (p, t0) => { const u = seg(t, t0, t0 + 0.42); p.g.rotation.z = p.dir * (Math.PI / 2 - 0.08) * eo(u) * (1 + 0.08 * Math.sin(Math.PI * u)); };
    PACK1.forEach((p, i) => { const inT = T.rehook - 0.05 + i * 0.025; p.g.visible = t > inT; p.g.scale.setScalar(0.82 * back(seg(t, inT, inT + 0.3))); const sq = eio(seg(t, T.tighter - 0.7, T.tighter + 0.45)); p.g.position.x = lerp(PK_C + (p.x - PK_C) * 2.7, p.x, sq); p.g.position.z = lerp(p.z + (i % 2 ? 1.6 : -1.6) * (1 - sq) * 0, p.z, 1); tk(p, p.t0); });
    PACK2.forEach((p, i) => { const inT = T.b12 + 0.25 + i * 0.03; p.g.visible = t > inT; p.g.scale.setScalar(0.82 * back(seg(t, inT, inT + 0.3))); tk(p, p.t0); });
    YOU3.visible = t > T.three - 0.1; YOU3.scale.setScalar(0.95 * back(seg(t, T.three - 0.1, T.three + 0.25))); you3Ring.material.opacity = 0.9 * seg(t, T.three, T.three + 0.3); you3Ring.scale.setScalar(1.1 + 0.08 * Math.sin(t * 5));
    ARR.forEach((a, i) => { const u = seg(t, a.t0, a.t0 + 1.4), z = lerp(zOf(89), zOf(81), eio(u)); a.m.position.set(a.x + 0.3 * Math.sin(i), 0.07, z); a.m.material.opacity = 0.95 * win(t, a.t0, a.t0 + 1.5, 0.1, 0.35); a.m.scale.setScalar(0.85 + 0.15 * Math.sin(u * Math.PI)); });
  }
  YOU_MAT.emissiveIntensity = 0.16 + 0.5 * night; youLight.intensity = 14 * night; youLight.position.set(...(t > T.three ? [1.2, 3, zOf(67) + 1] : [YOU_P[0] - 1, YOU_P[1] + 3, YOU_P[2]]));
  youRing.scale.setScalar(1.2 + 0.08 * Math.sin(t * 5));

  setCamera(t);
  { const up = eio(seg(t, T.rehook - 0.2, T.rehook + 1.6)); screen.position.y = 17.5 + 30 * up; cables.position.y = 17.5 + 30 * up; const hi = camera.position.y > 25.5; lamps.visible = roof.visible = !hi; screen.visible = cables.visible = up < 0.98; }
  dome.position.copy(camera.position);
  const S2 = Math.min(150, Math.max(18, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 340, camTg.y + sd[1] * 340, camTg.z + sd[2] * 340);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[-RX - 1, RX + 1, RZ - 0.5, RZ + 9, 0, 6.5, 'stands near'], [-RX - 1, RX + 1, -RZ - 9, -RZ + 0.5, 0, 6.5, 'stands far'], [RX - 0.5, RX + 9, -RZ - 1, RZ + 1, 0, 6.5, 'stands +x'], [-RX - 9, -RX + 0.5, -RZ - 1, RZ + 1, 0, 6.5, 'stands -x'], [-4, 4, -4, 4, 15, 20, 'screen']];      // the roof lamps are not listed: they are hidden whenever the camera is above 25.5 m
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', tA: r3(tA), tB: r3(tB), finish: r3(tFinish), bell: r3(tBell), falls1: PACK1.map(p => r3(p.t0)).sort((a, b) => a - b), falls2: PACK2.map(p => r3(p.t0)).sort((a, b) => a - b), skfall: SK.map(k => r3(tA + (tauC + k.fall.dt - tA) / SLOW)),
  arrows: ARR.map(a => r3(a.t0)), flashes: FLASH.map(f => r3(f.t0)).sort((a, b) => a - b), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 210px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '800 58px JBM', '800 22px Inter', '700 19px Inter', '800 38px Inter', '800 104px Figtree', '800 46px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
