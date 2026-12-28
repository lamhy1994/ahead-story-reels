// Chips on Seven (episode 106, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a bright casino floor on a Saturday night. You are the shooter at the near end of a craps table: the
// dice have just left your hand and hang over the table in slow motion, and your amber chips sit on ANY SEVEN in the middle of the
// layout. At 1.5 s the whole table throws chips onto seven too and the crowd closes in. At the turn a board rises beyond the far end: a
// leverage slider runs to 100x. The board explains: a seven comes one roll in six but pays 4 to 1, so the bet keeps 17 cents a dollar
// (the plain pass line keeps 1.4); a fee comes off the whole position; your hundred at a hundred times becomes a tower of ten thousand
// beside you. Then time starts again: the dice land 3 and 4, seven, you win, PROOF? It isn't: ten dollars a trade, ten trades, and
// the chips of your stake fly one by one into the house's rack. On the last line the stickman pushes the dice back to you.
import * as THREE from 'three';
import { SKIN, rng, GB, person, crowdGeos, palm, armsUp, dieGeo } from './kit.js';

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
const OPEN = Object.assign({ words: 'climax', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, WRD = OPEN.text === 'word' ? (TIM.word || null) : null;
const SH0 = (BAN || BRD || WRD) ? 160 : 0; let SH = SH0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                   // the whole table throws chips onto seven, the crowd closes in
  dice1: wt(1, 'dice'), still: wt(1, 'still'), air: wt(1, 'air'), chips1: wt(1, 'chips'), seven1: wt(1, 'seven'),
  b2: S(2) - 0.05, you2: wt(2, 'You'), bet2: wt(2, 'bet'), trade2: wt(2, 'trade'), hundred2: wt(2, 'hundred'), times2: wt(2, 'times'), leverage: wt(2, 'leverage'),
  why: S(3) - 0.05,
  b4: S(4) - 0.05, seven4: wt(4, 'Seven'), once: wt(4, 'once'), six: wt(4, 'six'), rolls: wt(4, 'rolls'), pays: wt(4, 'pays'), four: wt(4, 'four'), one4: wt(4, 'one'),
  b5: S(5) - 0.05, keeps: wt(5, 'keeps'), seventeen: wt(5, 'seventeen'), cents: wt(5, 'cents'), every5: wt(5, 'every'), dollar: wt(5, 'dollar'),
  b6: S(6) - 0.05, fees6: wt(6, 'fees'), whole: wt(6, 'whole'), position: wt(6, 'position'),
  b7: S(7) - 0.05, hundred7a: wt(7, 'hundred', 0), dollars7: wt(7, 'dollars'), hundred7b: wt(7, 'hundred', 1), times7: wt(7, 'times'), moves: wt(7, 'moves'), ten7: wt(7, 'ten'), thousand: wt(7, 'thousand'),
  rehook: S(8) - 0.05, dice8: wt(8, 'dice'), land: wt(8, 'land'), seven8: wt(8, 'seven'), feels: wt(8, 'feels'), proof: wt(8, 'proof'),
  b9: S(9) - 0.05, isnt: wt(9, "isn't"), fee9: wt(9, '0.05%'), each9: wt(9, 'each'), way9: wt(9, 'way'), ten9: wt(9, 'ten'), trade9: wt(9, 'trade'),
  b10: S(10) - 0.05, ten10: wt(10, 'Ten'), trades10: wt(10, 'trades'), fees10: wt(10, 'fees'), alone: wt(10, 'alone'), eat: wt(10, 'eat'), hundred10: wt(10, 'hundred'),
  b11: S(11) - 0.05, never: wt(11, 'never'), pay11: wt(11, 'pay'), ten11: wt(11, 'ten'), bet11: wt(11, 'bet'), hundred11a: wt(11, 'hundred', 0), at11: wt(11, 'At'), hundred11b: wt(11, 'hundred', 1), every11: wt(11, 'every'), does: wt(11, 'does'),
  b12: S(12) - 0.05, maybe1: wt(12, 'Maybe', 0), unlucky: wt(12, 'unlucky'), maybe2: wt(12, 'Maybe', 1), chips12: wt(12, 'chips'), seven12: wt(12, 'seven'),
  end: E(12),
};
T.use = T.end + 0.3;
T.throw0 = -0.35;                                                               // the dice left your hand just before frame 0
T.slow0 = 1.2;                                                                  // from here they hang in slow motion
T.fall0 = T.land - 0.5;                                                         // time starts again: they fall
T.settle = T.land + 0.52;                                                       // 3 and 4: seven
T.rise = T.you2 - 0.3;                                                          // the board rises at the turn
T.tower0 = T.times7; T.tower1 = T.thousand + 0.2;                                // your hundred at a hundred times: the tower of ten thousand
T.pay0 = T.seven8 + 0.25; T.payDt = 0.12;                                       // four to one: four stacks slide to your bet
T.fee1 = T.ten9 - 0.05;                                                         // one fee: a chip from your stake to the house
T.fees0 = T.trades10 + 0.05; T.feesDt = (T.hundred10 + 0.2 - T.fees0) / 9;      // nine more: ten trades, your hundred gone
T.sink = T.maybe1 + 0.15;                                                       // the board sinks, the tower goes
T.push = T.maybe2 - 0.3;                                                        // the stickman pushes the dice back to you
const shAt = t => WRD ? SH0 * (1 - eio(seg(t, T.wordOut, T.wordOut + 0.45))) : SH0;
window.T = T;

// ───────────────────────── renderer, light (an enclosed casino floor: the "sun" is the light from the ceiling)
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.1;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xF0E2C8, 40, 140); scene.background = new THREE.Color(0x241A2A);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.1, 400);
const hemi = new THREE.HemisphereLight(0xFFF3E0, 0x7A5A48, 2.0); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xFFEED2, 2.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.2; sun.shadow.camera.near = 1; sun.shadow.camera.far = 120; scene.add(sun, sun.target);
const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const PRE = {
  NIGHT: { sunC: hx(0xFFEED2), sunI: 2.6, hemS: hx(0xFFF3E0), hemG: hx(0x7A5A48), hemI: 2.0, glow: 0.55, fog: hx(0xF0E2C8) },
  LATE: { sunC: hx(0xFFD7A0), sunI: 2.3, hemS: hx(0xFFE2BE), hemG: hx(0x7A4A3A), hemI: 1.85, glow: 0.85, fog: hx(0xEED4B0) },
};
const LIGHT = [[0, 'NIGHT'], [T.b11 + 1.0, 'NIGHT'], [T.maybe2 + 0.6, 'LATE'], [DUR + 1, 'LATE']];
const lt = {};
function lightAt(t) {
  let i = 0; while (i < LIGHT.length - 2 && t >= LIGHT[i + 1][0]) i++;
  const a = PRE[LIGHT[i][1]], b = PRE[LIGHT[i + 1][1]], u = sm(LIGHT[i][0], LIGHT[i + 1][0], t);
  for (const k in a) lt[k] = Array.isArray(a[k]) ? [lerp(a[k][0], b[k][0], u), lerp(a[k][1], b[k][1], u), lerp(a[k][2], b[k][2], u)] : lerp(a[k], b[k], u);
  return lt;
}
function radial(inner, outer) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
const GLOWTX = radial('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)');
const glowSprite = (s, col = 0xFFE0A0) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWTX, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); sp.scale.setScalar(s); scene.add(sp); return sp; };
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return { cv, g: cv.getContext('2d'), tx }; }
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const ctext = (g, s, x, y, font, col, al = 'center') => { g.font = font; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };

// ───────────────────────── the casino floor: 40 x 32 m (x -20..20, z -16..16), ceiling at y 12; the table in the middle along x
const HX = 20, HZ0 = -16, HZ1 = 16, HH = 12;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x1F5E6E })); floor.receiveShadow = true; scene.add(floor);
const hall = new GB(), hallNS = new GB();
for (let x = -HX + 1; x < HX; x += 2) for (let z = HZ0 + 1; z < HZ1; z += 2) { hall.box(0.5, 0.012, 0.5, 0xD6A84E, x, 0.006, z, 0, Math.PI / 4, 0); hall.box(0.2, 0.014, 0.2, 0xC8423A, x, 0.007, z, 0, Math.PI / 4, 0); }   // a carpet of gold diamonds
for (let x = -HX + 2; x < HX; x += 2) hall.box(0.05, 0.01, HZ1 - HZ0, 0x2E7A86, x, 0.005, 0);
// walls: warm cream panels with gold trim; red panels between pilasters
hallNS.box(0.6, HH, HZ1 - HZ0, 0xF4EAD4, -HX - 0.3, HH / 2, 0); hallNS.box(0.6, HH, HZ1 - HZ0, 0xF4EAD4, HX + 0.3, HH / 2, 0);
hallNS.box(2 * HX, HH, 0.6, 0xF4EAD4, 0, HH / 2, HZ0 - 0.3); hallNS.box(2 * HX, HH, 0.6, 0xF4EAD4, 0, HH / 2, HZ1 + 0.3);
for (const sx of [-1, 1]) { hallNS.box(0.8, 0.6, HZ1 - HZ0, 0xC9A24A, sx * (HX - 0.1), 0.3, 0); hallNS.box(0.9, 0.45, HZ1 - HZ0, 0xE2CFA6, sx * (HX - 0.1), HH - 0.22, 0);
  for (let z = HZ0 + 2; z < HZ1; z += 4) hallNS.box(0.5, HH - 0.5, 0.7, 0xFBF4E4, sx * (HX - 0.1), (HH - 0.5) / 2, z);
  for (let z = HZ0 + 4; z < HZ1 - 1; z += 4) hallNS.box(0.12, 4.6, 2.6, 0xB8424E, sx * (HX - 0.05), 3.0, z); }
for (const z of [HZ0, HZ1]) { const s = z < 0 ? 0.1 : -0.1; hallNS.box(2 * HX, 0.6, 0.8, 0xC9A24A, 0, 0.3, z + s); hallNS.box(2 * HX, 0.45, 0.9, 0xE2CFA6, 0, HH - 0.22, z + s);
  for (let x = -HX + 2; x < HX; x += 4) hallNS.box(0.7, HH - 0.5, 0.5, 0xFBF4E4, x, (HH - 0.5) / 2, z + s);
  for (let x = -HX + 4; x < HX - 1; x += 4) hallNS.box(2.6, 4.6, 0.12, 0xB8424E, x, 3.0, z + (z < 0 ? 0.08 : -0.08)); }
// the ceiling: cream, with gold rings round the lights
hallNS.box(2 * HX, 0.3, HZ1 - HZ0, 0xF6EEDC, 0, HH + 0.15, 0);
for (let x = -HX; x <= HX; x += 4) hallNS.box(0.18, 0.26, HZ1 - HZ0, 0xD8B45A, x, HH - 0.1, 0);
const hallM = hall.mesh(); hallM.castShadow = false; hallM.receiveShadow = true; scene.add(hallM);
const hallNM = hallNS.mesh(); hallNM.castShadow = false; hallNM.receiveShadow = false; scene.add(hallNM);
const LAMP_M = new THREE.MeshBasicMaterial({ color: 0xFFEBC0, toneMapped: false });
const LAMPS = []; for (let x = -16; x <= 16; x += 4) for (let z = -12; z <= 12; z += 4) if (!(Math.abs(x) < 3 && Math.abs(z) < 2)) LAMPS.push([x, z]);
{ const gb = new GB(), lb = new GB(); for (const [x, z] of LAMPS) { gb.cyl(0.62, 0.62, 0.08, 16, 0xD8B45A, x, HH - 0.04, z); lb.cyl(0.48, 0.48, 0.05, 16, 0xFFFFFF, x, HH - 0.1, z); }
  const gm = gb.mesh(); gm.castShadow = false; scene.add(gm); scene.add(new THREE.Mesh(lb.geo(), LAMP_M)); }
const lampGlow = LAMPS.filter((_, i) => i % 2 === 0).map(([x, z]) => { const sp = glowSprite(3.2, 0xFFE2A8); sp.position.set(x, HH - 0.3, z); return sp; });
const warm = new THREE.PointLight(0xFFD9A0, 20, 14, 1.2); warm.position.set(0, 4.6, 0.2); scene.add(warm);
// slot machines along the side walls (lit screens), palms in gold planters, other tables with players
const SLOT_M = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
{ const sb = new GB(), sl = new GB(); for (const sz of [-1, 1]) for (let x = -HX + 2.5; x < HX - 2; x += 1.25) { const z = sz * (HZ1 - 1.4);
    sb.box(1.0, 1.9, 1.0, 0x9A4A8A, x, 0.95, z); sb.box(1.1, 0.25, 1.1, 0xC9A24A, x, 1.98, z); sb.box(0.9, 0.06, 0.5, 0x2A2236, x, 1.0, z - sz * 0.55);
    sl.box(0.72, 0.62, 0.06, [0x7FD3FF, 0xFF7AB0, 0xFFD27A, 0x8AF0B0][Math.abs(Math.round(x * 3)) % 4], x, 1.45, z - sz * 0.52); }
  for (const sx of [-1, 1]) for (let z = -HZ1 + 3; z < HZ1 - 3; z += 1.25) { const x = sx * (HX - 1.4);
    sb.box(1.0, 1.9, 1.0, 0x9A4A8A, x, 0.95, z); sb.box(1.1, 0.25, 1.1, 0xC9A24A, x, 1.98, z);
    sl.box(0.06, 0.62, 0.72, [0x7FD3FF, 0xFF7AB0, 0xFFD27A, 0x8AF0B0][Math.abs(Math.round(z * 3)) % 4], x - sx * 0.52, 1.45, z); }
  scene.add(sb.mesh()); scene.add(new THREE.Mesh(sl.geo(), SLOT_M)); }
{ const pr = rng(10607), pb = new GB(); for (const [x, z] of [[-17.5, -13], [17.5, -13], [-17.5, 13], [17.5, 13], [-9, -13.5], [9, -13.5], [-9, 13.5], [9, 13.5]]) { pb.cyl(0.8, 0.6, 1.0, 10, 0xC9A24A, x, 0.5, z); const p = palm(4.4, pr); p.position.set(x, 0.95, z); scene.add(p); } scene.add(pb.mesh()); }
const TABLES2 = [[-11, -6.5], [-11, 6.5], [9, -7.0], [9, 7.0], [14.5, 0]];
{ const b = new GB(); for (const [cx, cz] of TABLES2) { b.box(3.0, 0.12, 1.6, 0x1E7A4A, cx, 0.88, cz); b.box(3.2, 0.1, 1.8, 0x5A3418, cx, 0.8, cz); for (const [dx, dz] of [[-1.3, -0.65], [1.3, -0.65], [-1.3, 0.65], [1.3, 0.65]]) b.box(0.14, 0.78, 0.14, 0x3E2412, cx + dx, 0.39, cz + dz); } scene.add(b.mesh()); }
// a CRAPS sign on the back wall behind the far end (lit letters, no logo)
const SIGN = canvasTex(1024, 256);
{ const g = SIGN.g; g.fillStyle = '#3A1020'; rr(g, 8, 8, 1008, 240, 40); g.fill(); g.strokeStyle = '#FFC84A'; g.lineWidth = 10; rr(g, 8, 8, 1008, 240, 40); g.stroke(); ctext(g, 'CRAPS', 512, 136, '900 170px Figtree', '#FFD86A'); SIGN.tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.3), new THREE.MeshBasicMaterial({ map: SIGN.tx, toneMapped: false })); m.rotation.y = Math.PI / 2; m.position.set(-HX + 0.06, 8.6, 6.5); scene.add(m); }

// ───────────────────────── the craps table: a stadium along x (straight part x -1.3..1.3, round ends of radius R), felt at TY, rail at RAIL
const TY = 0.8, RAIL = 1.05, SL = 1.3, RO = 1.08, RM = 0.95, RI = 0.87;
function stadium(R) { const s = new THREE.Shape(); s.moveTo(-SL, -R); s.lineTo(SL, -R); s.absarc(SL, 0, R, -Math.PI / 2, Math.PI / 2, false); s.lineTo(-SL, R); s.absarc(-SL, 0, R, Math.PI / 2, 1.5 * Math.PI, false); return s; }
{ const body = new THREE.ExtrudeGeometry(stadium(RO), { depth: TY - 0.02, bevelEnabled: false, curveSegments: 14 }).rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(body, new THREE.MeshLambertMaterial({ color: 0x4A2A16 })); m.castShadow = true; m.receiveShadow = true; scene.add(m);
  const kick = new THREE.Mesh(new THREE.ExtrudeGeometry(stadium(RO - 0.16), { depth: 0.12, bevelEnabled: false, curveSegments: 14 }).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x2E1A0E })); scene.add(kick); }
// the rail: an inner wall and a padded cap, as short segments along the stadium; the far end wall carries the rubber pyramids
const railB = new GB();
const railPath = []; { for (let k = 0; k <= 8; k++) railPath.push([lerp(-SL, SL, k / 8), RM, 0]); for (let k = 1; k <= 12; k++) { const a = Math.PI / 2 - k / 12 * Math.PI; railPath.push([SL + Math.cos(a) * RM, Math.sin(a) * RM, 0]); }
  for (let k = 1; k <= 8; k++) railPath.push([lerp(SL, -SL, k / 8), -RM, 0]); for (let k = 1; k <= 12; k++) { const a = -Math.PI / 2 - k / 12 * Math.PI; railPath.push([-SL + Math.cos(a) * RM, Math.sin(a) * RM, 0]); } }
for (let i = 0; i < railPath.length - 1; i++) { const [x0, z0] = railPath[i], [x1, z1] = railPath[i + 1], L = Math.hypot(x1 - x0, z1 - z0) + 0.04, ang = Math.atan2(-(z1 - z0), x1 - x0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  railB.box(L, RAIL - TY - 0.04, 0.16, 0x5A3418, cx, (TY + RAIL - 0.04) / 2, cz, 0, ang, 0);
  railB.box(L, 0.1, 0.3, 0x3A1C10, cx, RAIL - 0.02, cz, 0, ang, 0); railB.box(L, 0.03, 0.12, 0xC9A24A, cx, RAIL + 0.035, cz, 0, ang, 0); }
for (let k = 0; k < 13; k++) { const a = Math.PI / 2 + (k + 0.5) / 13 * Math.PI; for (let j = 0; j < 2; j++) railB.cone(0.035, 0.05, 4, 0x2A2236, -SL + Math.cos(a) * (RI + 0.01), TY + 0.07 + j * 0.08, Math.sin(a) * (RI + 0.01), 0, -a, Math.PI / 2); }
const railM = railB.mesh(); scene.add(railM);
// the felt and its layout (canvas: x -2.6..2.6 left to right, z -1 at the top to +1 at the bottom; the stickman's side, +z, at the bottom)
const FELT = canvasTex(1664, 640), PX = 320;
const fx = x => (x + 2.6) * PX, fz = z => (z + 1) * PX;
const any7 = [0, 0.33];                                                          // the ANY SEVEN box, in front of the stickman
function drawFelt(hl) {
  const g = FELT.g; g.fillStyle = '#1E7A4A'; g.fillRect(0, 0, 1664, 640);
  g.strokeStyle = '#F4EFE2'; g.lineWidth = 5;
  for (const sx of [-1, 1]) {
    const xa = sx < 0 ? fx(-2.05) : fx(0.68), xb = sx < 0 ? fx(-0.68) : fx(2.05), w = xb - xa;
    const nums = ['4', '5', 'SIX', '8', 'NINE', '10'];                          // the place numbers
    for (let i = 0; i < 6; i++) { const x = xa + i * w / 6; g.strokeRect(x, fz(-0.86), w / 6, fz(-0.5) - fz(-0.86)); ctext(g, nums[i], x + w / 12, (fz(-0.86) + fz(-0.5)) / 2 + 2, '800 34px Figtree', '#F4EFE2'); }
    g.strokeRect(xa, fz(-0.5), w, fz(0.05) - fz(-0.5)); ctext(g, 'COME', (xa + xb) / 2, (fz(-0.5) + fz(0.05)) / 2 + 4, '900 92px Figtree', '#E0342C');
    g.strokeRect(xa, fz(0.05), w, fz(0.38) - fz(0.05)); ctext(g, 'FIELD', (xa + xb) / 2, fz(0.16), '900 40px Figtree', '#F7D24A'); ctext(g, '2 · 3 · 4 · 9 · 10 · 11 · 12', (xa + xb) / 2, fz(0.29), '700 28px Inter', '#F4EFE2');
    g.strokeRect(xa, fz(0.38), w, fz(0.52) - fz(0.38)); ctext(g, "DON'T PASS BAR", (xa + xb) / 2, (fz(0.38) + fz(0.52)) / 2 + 2, '700 26px Inter', '#F4EFE2');
    g.strokeRect(xa, fz(0.52), w, fz(0.84) - fz(0.52)); ctext(g, 'PASS LINE', (xa + xb) / 2, (fz(0.52) + fz(0.84)) / 2 + 3, '900 50px Figtree', '#F4EFE2');
  }
  // the centre: the proposition box, ANY SEVEN on top
  const bx0 = fx(-0.6), bx1 = fx(0.6), by0 = fz(0.08), by1 = fz(0.86);
  g.fillStyle = '#17633B'; g.fillRect(bx0, by0, bx1 - bx0, by1 - by0); g.strokeRect(bx0, by0, bx1 - bx0, by1 - by0);
  const sy0 = fz(0.14), sy1 = fz(0.52);
  if (hl > 0.01) { g.fillStyle = `rgba(255,214,90,${(0.8 * hl).toFixed(3)})`; g.fillRect(bx0 + 8, sy0, bx1 - bx0 - 16, sy1 - sy0); }
  g.strokeStyle = '#E0342C'; g.lineWidth = 7; g.strokeRect(bx0 + 8, sy0, bx1 - bx0 - 16, sy1 - sy0);
  ctext(g, 'ANY SEVEN', (bx0 + bx1) / 2, fz(0.25), '900 58px Figtree', hl > 0.5 ? '#7A1010' : '#FF4A3E'); ctext(g, '4 TO 1', (bx0 + bx1) / 2, fz(0.42), '900 44px JBM', hl > 0.5 ? '#3A1C00' : '#F4EFE2');
  g.strokeStyle = '#F4EFE2'; g.lineWidth = 4; const hw = (bx1 - bx0 - 16) / 4;
  for (let i = 0; i < 4; i++) { const x = bx0 + 8 + i * hw; g.strokeRect(x, fz(0.56), hw, fz(0.74) - fz(0.56)); ctext(g, ['HARD 6', 'HARD 10', 'HARD 8', 'HARD 4'][i], x + hw / 2, fz(0.6) + 6, '800 20px Inter', '#F4EFE2'); ctext(g, ['9 TO 1', '7 TO 1', '9 TO 1', '7 TO 1'][i], x + hw / 2, fz(0.69), '800 22px JBM', '#F7D24A'); }
  ctext(g, 'ANY CRAPS · 7 TO 1', (bx0 + bx1) / 2, fz(0.8), '800 26px Inter', '#F4EFE2');
  FELT.tx.needsUpdate = true;
}
FELT.tx.wrapS = FELT.tx.wrapT = THREE.ClampToEdgeWrapping; FELT.tx.repeat.set(1 / 5.2, 1 / 2); FELT.tx.offset.set(0.5, 0.5);
drawFelt(0); let feltHl = -1;
{ const fg = new THREE.ShapeGeometry(stadium(RI), 16); fg.rotateX(-Math.PI / 2); const m = new THREE.Mesh(fg, new THREE.MeshLambertMaterial({ map: FELT.tx })); m.position.y = TY + 0.003; m.receiveShadow = true; scene.add(m); }
const SPOT7 = [any7[0], TY, any7[1]], SPOTY = [-0.31, TY, 0.45];        // the box's middle; your stack, left of '4 TO 1'
const glow7 = glowSprite(1.0, 0xFFD25A); glow7.position.set(SPOT7[0], TY + 0.1, SPOT7[2]);
// the house's chip rack in front of the boxman
const BANK = [0, TY, -0.66];
{ const b = new GB(); b.box(1.3, 0.05, 0.34, 0x2E1A0E, BANK[0], TY + 0.02, BANK[2]); for (let i = 0; i < 9; i++) b.box(0.02, 0.07, 0.3, 0x5A3418, BANK[0] - 0.6 + i * 0.15, TY + 0.05, BANK[2]); scene.add(b.mesh()); }

// ───────────────────────── the dice: thrown from your hand, they hang in slow motion until the rehook, then land 3 and 4
const DIE_G = dieGeo(0.22);
const DIE_M = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xFFF2D0, emissiveIntensity: 0.18 });
const dice = [new THREE.Mesh(DIE_G, DIE_M), new THREE.Mesh(DIE_G, DIE_M)]; dice.forEach(d => { d.castShadow = true; scene.add(d); });
const diceGlow = [glowSprite(1.1, 0xFFF0C8), glowSprite(1.1, 0xFFF0C8)];
const D0 = [2.32, 1.32, 0.12], D1 = [-1.96, TY + 0.11, -0.12];                  // from your hand to the far end of the felt
const tauAt = t => t < T.slow0 ? lerp(0, 0.4, eo(seg(t, T.throw0, T.slow0))) : t < T.fall0 ? lerp(0.4, 0.5, seg(t, T.slow0, T.fall0)) : lerp(0.5, 1, Math.pow(seg(t, T.fall0, T.land), 2));
const FINAL = [new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0.35, 0, 'YXZ')), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, -0.5, 0, 'YXZ'))];   // 3 up (the +z face), 4 up (the -z face)
const REST = [[-1.62, TY + 0.11, -0.06], [-1.36, TY + 0.11, 0.17]];
const _q = new THREE.Quaternion(), _e = new THREE.Euler();
function diceAt(t, i) {
  const off = i ? [0.05, 0.03, 0.16] : [0, 0, 0];
  let p, spin;
  if (t < T.land) { const u = tauAt(t); p = [lerp(D0[0], D1[0], u) + off[0], lerp(D0[1], D1[1], u) + 0.95 * Math.sin(Math.PI * Math.min(1, u * 1.04)) * (u < 0.5 ? 1 : 1) + off[1], lerp(D0[2], D1[2], u) + off[2] * (1 - u)];
    spin = 2.2 * u * 9 + 0.45 * t; }
  else { const v = seg(t, T.land, T.settle); const wall = -2.12 + (i ? 0.02 : 0); const xr = v < 0.3 ? lerp(D1[0], wall, v / 0.3) : lerp(wall, REST[i][0], eo((v - 0.3) / 0.7));
    p = [xr, REST[i][1] + Math.abs(Math.sin(v * Math.PI * 3)) * 0.1 * (1 - v), lerp(D1[2] + off[2], REST[i][2], eo(v))]; spin = 2.2 * 9 + 0.45 * T.land + 6 * eo(v); }
  _e.set(spin * (i ? 1.1 : 0.9), spin * 0.6 + i, spin * (i ? 0.7 : 1.2)); _q.setFromEuler(_e);
  const w = sm(T.land + 0.12, T.settle, t); if (w > 0) _q.slerp(FINAL[i], w);
  if (t > T.push) { const u = eio(seg(t, T.push, T.push + 1.4)); p = [lerp(REST[i][0], 1.95 + i * 0.12, u), REST[i][1], lerp(REST[i][2], 0.32, u)]; }
  return p;
}

// ───────────────────────── the board: rises beyond the far end at the turn, facing the table (+x). A canvas, redrawn every frame.
const BX = -5.8, BYC = 4.15, BW = 4.2, BH = 5.6;
const BG3 = new THREE.Group(); scene.add(BG3);
{ const b = new GB(); b.box(0.35, BH + 0.5, BW + 0.5, 0x23262E, BX - 0.2, BYC, 0); b.box(0.5, 0.36, BW + 0.8, 0xC9A24A, BX - 0.15, BYC + BH / 2 + 0.33, 0); b.box(0.5, 0.26, BW + 0.8, 0xC9A24A, BX - 0.15, BYC - BH / 2 - 0.28, 0);
  for (const z of [-BW * 0.32, BW * 0.32]) b.box(0.28, BYC - BH / 2, 0.28, 0xC9A24A, BX - 0.2, (BYC - BH / 2) / 2, z); const m = b.mesh(); m.castShadow = false; BG3.add(m); }
const BD = canvasTex(768, 1024);
const boardM = new THREE.MeshBasicMaterial({ map: BD.tx, toneMapped: false, fog: false });
const boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), boardM); boardMesh.rotation.y = Math.PI / 2; boardMesh.position.set(BX, BYC, 0); BG3.add(boardMesh);
const boardGlow = glowSprite(9, 0xFFE9B0); boardGlow.position.set(BX + 0.8, BYC, 0);

// ───────────────────────── people
function figure(o = {}) {
  const g = new THREE.Group(), top = o.robe;
  const body = person({ robe: top, skin: o.skin, short: o.short, hair: o.hair, shirt: o.shirt, tie: o.tie, hat: o.hat, noHat: o.noHat, s: o.s ?? 1.0 }); g.add(body);
  const arm = new THREE.Group(); { const b = new GB(); b.cyl(0.07, 0.08, 0.52, 6, top, 0, -0.26, 0); b.ball(0.085, 0, o.skin, 0, -0.52, 0); arm.add(b.mesh()); }
  arm.position.set(0.1, 1.18, o.left ? -0.27 : 0.27); arm.rotation.z = 0.15; g.add(arm);
  const up = armsUp(top, o.skin); up.visible = false; g.add(up);
  g.userData = { arm, body, up }; scene.add(g); return g;
}
const faceTo = (dx, dz) => Math.atan2(-dz, dx);
const HAIRS = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0x8A3A22];
// players round the table (x, z, top, skin, hair, chip colour); they face the table's middle
const PL = [
  [1.2, 1.5, 0x3B6FB8, SKIN[2], 0x2A1E16, 0x3B8FE0], [1.95, 1.32, 0xD9664A, SKIN[1], 0x4A3222, 0xE8508A], [-1.2, 1.5, 0x2FA39A, SKIN[0], 0x1C1C22, 0x2FC46A], [-1.95, 1.32, 0x7A4FA0, SKIN[3], 0x9A9FA6, 0xF2F2F2],
  [1.85, -1.38, 0x23315E, SKIN[4], 0x6B4A2E, 0x5AD0E0], [-1.85, -1.38, 0xE0A23A, SKIN[1], 0x2A1E16, 0xFF8A3A], [2.68, -0.72, 0x4C9A62, SKIN[3], 0x8A3A22, 0x9A6AE0], [-2.78, 0.5, 0xC8423A, SKIN[2], 0x1C1C22, 0x3B8FE0], [-2.74, -0.5, 0xE8E2D0, SKIN[0], 0x4A3222, 0xE8508A],
];
const players = PL.map(([x, z, top, skin, hair], i) => { const g = figure({ robe: top, skin, short: hair, s: 0.97 + (i % 3) * 0.03 }); g.position.set(x, 0, z); const f = faceTo(-x * 0.55, -z); g.rotation.y = f; g.userData.home = [x, z, f]; g.userData.ph = i * 1.37; return g; });
// the dealers: the stickman on your side's middle with his stick, the boxman across from him, two base dealers beside the boxman
const stick = figure({ robe: 0x1C1C22, skin: SKIN[1], short: 0x1C1C22, shirt: 0xFFFFFF, tie: 0x8A1C1C }); stick.position.set(0, 0, 1.52); stick.rotation.y = faceTo(0, -1);
const boxman = figure({ robe: 0x2A2236, skin: SKIN[3], short: 0x6B4A2E, shirt: 0xFFFFFF, tie: 0x8A1C1C, s: 1.02 }); boxman.position.set(0, 0, -1.5); boxman.rotation.y = faceTo(0, 1);
const bases = [[-0.95, -1.42], [0.95, -1.42]].map(([x, z]) => { const g = figure({ robe: 0x1C1C22, skin: SKIN[x < 0 ? 2 : 0], short: 0x1C1C22, shirt: 0xFFFFFF, tie: 0x8A1C1C }); g.position.set(x, 0, z); g.rotation.y = faceTo(0, 1); return g; });
const STICK = new THREE.Group(); { const b = new GB(); b.cyl(0.012, 0.012, 1.0, 5, 0xC9A06A, 0, 0, 0.5, Math.PI / 2, 0, 0); b.box(0.09, 0.03, 0.03, 0xC9A06A, 0, 0, 1.0); STICK.add(b.mesh()); }
const STICK_H = [0.24, 1.08, 1.26]; STICK.position.set(...STICK_H); STICK.rotation.order = 'YXZ'; scene.add(STICK);
function stickTo(x, y, z) { const dx = x - STICK_H[0], dy = y - STICK_H[1], dz = z - STICK_H[2], L = Math.hypot(dx, dy, dz); STICK.rotation.set(Math.asin(-dy / L), Math.atan2(dx, dz), 0); STICK.scale.set(1, 1, L); }
// you: the shooter at the near end, in amber, a ring at your feet; your arm is still out from the throw
const YOU0 = [2.86, 0.12];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.14 });
const youG = figure({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, s: 1.0, left: false }); youG.userData.body.material = YOU_MAT; youG.position.set(YOU0[0], 0, YOU0[1]); const youFace = faceTo(-1, 0); youG.rotation.y = youFace;
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.66, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false })); youRing.position.set(YOU0[0], 0.03, YOU0[1]); scene.add(youRing);
// onlookers: a ring behind the players, and twelve more who hurry in at 1.5 s
const CG = crowdGeos(); const LOOK = [];
{ const lr = rng(10611); const tops = [0x3B6FB8, 0xC8423A, 0x2FA39A, 0x7A4FA0, 0xE8E2D0, 0x23315E, 0xE0A23A, 0x4C9A62, 0xD94F70, 0x9A9FA6];
  const ring = [[0.6, 2.35], [-0.6, 2.35], [1.7, 2.25], [-1.7, 2.25], [2.6, 1.9], [-2.6, 1.9], [3.75, 1.85], [-3.5, 1.1], [-3.55, -0.1], [-3.45, -1.2], [-2.6, -2.0], [2.5, -2.05], [1.6, -2.3], [-1.6, -2.3], [3.45, -1.2], [0.0, 2.95]];
  ring.forEach(([x, z], k) => { const arr = k >= 4; LOOK.push({ x, z, top: tops[k % tops.length], skin: SKIN[Math.floor(lr() * 5)], hair: HAIRS[Math.floor(lr() * 6)], ph: lr() * 6, from: arr ? [x * 1.9 + (lr() - 0.5) * 1.5, z * 1.9 + (lr() - 0.5) * 1.5] : null, t0: T.beat2 + (k - 4) * 0.06, near: 1 }); });
  for (const [cx, cz] of TABLES2) for (let k = 0; k < 6; k++) { const side = k < 3 ? 1 : -1, x = cx - 1.0 + (k % 3) * 1.0, z = cz + side * 1.3; LOOK.push({ x, z, f: faceTo(0, -side), top: tops[(k + 3) % tops.length], skin: SKIN[Math.floor(lr() * 5)], hair: HAIRS[Math.floor(lr() * 6)], ph: lr() * 6 }); }
  for (const [x, z, f] of [[-17.4, -8, faceTo(-1, 0)], [-17.4, -4.2, faceTo(-1, 0)], [17.4, -9.2, faceTo(1, 0)], [17.4, 8.2, faceTo(1, 0)], [-17.4, 9.5, faceTo(-1, 0)], [-6, -14.4, faceTo(0, -1)], [5, 14.4, faceTo(0, 1)]]) LOOK.push({ x, z, f, top: tops[LOOK.length % tops.length], skin: SKIN[Math.floor(lr() * 5)], hair: HAIRS[Math.floor(lr() * 6)], ph: lr() * 6 }); }
for (const p of LOOK) if (p.near) p.f = Math.atan2(p.z, -(p.x * 0.6)) + Math.PI;        // face the table's middle
const lkB = new THREE.InstancedMesh(CG.body, new THREE.MeshLambertMaterial({ vertexColors: true }), LOOK.length), lkH = new THREE.InstancedMesh(CG.head, new THREE.MeshLambertMaterial({ vertexColors: true }), LOOK.length), lkR = new THREE.InstancedMesh(CG.hair, new THREE.MeshLambertMaterial({ vertexColors: true }), LOOK.length);
{ const c = new THREE.Color(); LOOK.forEach((p, i) => { lkB.setColorAt(i, c.set(p.top)); lkH.setColorAt(i, c.set(p.skin)); lkR.setColorAt(i, c.set(p.hair)); }); }
for (const m of [lkB, lkH, lkR]) { m.frustumCulled = false; m.castShadow = true; scene.add(m); }
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _p4 = new THREE.Vector3(), _s4 = new THREE.Vector3(), _ax = new THREE.Vector3(0, 1, 0);
const FLASH = [];
{ const fr = rng(10633); const near = LOOK.filter(p => p.near); for (let k = 0; k < 30; k++) { const p = near[Math.floor(fr() * near.length)]; const sp = glowSprite(1.3, 0xFFFFFF); sp.position.set(p.x + (fr() - 0.5) * 0.3, 1.95 + fr() * 0.3, p.z + (fr() - 0.5) * 0.3); FLASH.push({ sp, t: k < 14 ? T.beat2 + 0.35 + k * 0.03 : T.seven8 + 0.05 + fr() * 1.2, p }); } }
const cheerAt = t => win(t, T.seven8 - 0.05, T.proof + 0.4, 0.15, 0.5);
function updateLookers(t) {
  const ch = cheerAt(t);
  LOOK.forEach((p, i) => { let x = p.x, z = p.z, walk = 0;
    if (p.from) { const u = seg(t, p.t0, p.t0 + 0.9); x = lerp(p.from[0], p.x, eo(u)); z = lerp(p.from[1], p.z, eo(u)); walk = u > 0 && u < 1 ? 1 : 0; }
    const lean = p.near ? 0.06 * Math.max(win(t, T.beat2, T.b2, 0.4, 0.3), win(t, T.rehook - 0.2, T.seven8, 0.3, 0.3)) : 0;
    const bob = 0.015 * Math.sin(t * 1.7 + p.ph) + walk * Math.abs(Math.sin(t * 11 + p.ph)) * 0.07 + (p.near ? Math.max(0, Math.sin(t * 8 + p.ph)) * 0.16 * ch : 0);
    const f = p.from && walk ? Math.atan2(-(p.z - p.from[1]), p.x - p.from[0]) : p.f;
    _q4.setFromAxisAngle(_ax, f + 0.12 * Math.sin(t * 0.5 + p.ph)); _s4.setScalar(1);
    _p4.set(x + Math.cos(f) * lean, bob, z - Math.sin(f) * lean); _m4.compose(_p4, _q4, _s4); lkB.setMatrixAt(i, _m4);
    _p4.set(x + Math.cos(f) * lean * 1.6, 1.43 + bob, z - Math.sin(f) * lean * 1.6); _m4.compose(_p4, _q4, _s4); lkH.setMatrixAt(i, _m4); lkR.setMatrixAt(i, _m4); });
  for (const m of [lkB, lkH, lkR]) m.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── chips: your bet on ANY SEVEN, the table's chips that pile on at 1.5 s, the bank, your win, your stake, the tower
const CHIP = [];
const pile = (k, y0 = TY) => y0 + 0.012 + k * 0.024;
const railSpot = (x, z) => { const r = Math.hypot(Math.max(0, Math.abs(x) - SL), z) || 1, sx = Math.abs(x) > SL ? Math.sign(x) * (SL + (Math.abs(x) - SL) * RM / r) : x, sz = Math.abs(x) > SL ? z * RM / r : Math.sign(z) * RM; return [sx, sz]; };
const AMBC = 0xF7A600;
for (let k = 0; k < 7; k++) CHIP.push({ col: AMBC, kind: 'stack', x0: SPOTY[0], z0: SPOTY[2], y0: pile(k) });                       // your bet on seven
const TOSS = [[0.3, 0.37], [0.41, 0.37], [0.52, 0.37], [0.3, 0.48], [0.41, 0.48], [0.52, 0.48], [0.63, 0.42], [0.63, 0.3], [0.2, 0.5]];
PL.forEach(([x, z, , , , col], pi) => { const [sx, sz] = railSpot(x, z); for (let k = 0; k < 6; k++) CHIP.push({ col, kind: 'rail', x0: sx, z0: sz, y0: pile(k, RAIL + 0.04) });   // their chips on the rail
  const [tx, tz] = TOSS[pi];
  for (let k = 0; k < 3; k++) CHIP.push({ col, kind: 'toss', x0: sx, z0: sz, y0: RAIL + 0.06, x1: tx, z1: tz, y1: pile(k), tb: T.beat2 + pi * 0.07 + k * 0.05 }); });   // at 1.5 s they all bet seven too
for (let k = 0; k < 40; k++) CHIP.push({ col: [0xE8508A, 0x3B8FE0, 0xF2F2F2, 0x2FC46A, 0x1C1C22][k % 5], kind: 'stack', x0: BANK[0] - 0.6 + (k % 8) * 0.15 + 0.075, z0: BANK[2], y0: pile(Math.floor(k / 8), TY + 0.03) });
// your win: four to one on your seven chips, four stacks of seven slide from the bank to your bet
for (let s = 0; s < 4; s++) for (let k = 0; k < 7; k++) CHIP.push({ col: AMBC, kind: 'pay', x0: BANK[0] + 0.15 * (s - 1.5), z0: BANK[2], y0: pile(k, TY + 0.03), x1: [-0.44, -0.44, -0.18, -0.31][s], z1: [0.4, 0.51, 0.55, 0.57][s], y1: pile(k), tb: T.pay0 + s * T.payDt });
// your stake: ten amber chips on the rail in front of you ($100); the fees take them one by one to the bank
const STK = railSpot(2.5, 0.1);
for (let k = 0; k < 10; k++) { const tb = k === 9 ? T.fee1 : T.fees0 + (8 - k) * T.feesDt; CHIP.push({ col: AMBC, kind: 'fee', x0: STK[0], z0: STK[1], y0: pile(k, RAIL + 0.04), x1: BANK[0] + 0.3 + (k % 3) * 0.05, z1: BANK[2] + 0.08, y1: pile(Math.floor(k / 3) + 3, TY + 0.03), tb, k }); }
const chips = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.07, 0.022, 14), new THREE.MeshLambertMaterial({ vertexColors: false }), CHIP.length);
{ const c = new THREE.Color(); CHIP.forEach((ch, i) => chips.setColorAt(i, c.set(ch.col))); } chips.castShadow = true; chips.frustumCulled = false; scene.add(chips);
function chipPos(ch, t) {
  if (ch.kind === 'stack' || ch.kind === 'rail') return [ch.x0, ch.y0, ch.z0, 1];
  if (ch.kind === 'toss') { const u = eio(seg(t, ch.tb, ch.tb + 0.45)); if (u <= 0) return [ch.x0, ch.y0, ch.z0, 0.0001]; return [lerp(ch.x0, ch.x1, u), lerp(ch.y0, ch.y1, u) + Math.sin(Math.PI * u) * 0.35, lerp(ch.z0, ch.z1, u), 1]; }
  if (ch.kind === 'pay') { if (t < ch.tb) return [ch.x0, ch.y0, ch.z0, 0]; const u = eio(seg(t, ch.tb, ch.tb + 0.38)); return [lerp(ch.x0, ch.x1, u), lerp(ch.y0, ch.y1, u) + Math.sin(Math.PI * u) * 0.14, lerp(ch.z0, ch.z1, u), Math.min(1, seg(t, ch.tb, ch.tb + 0.06) + 0.0001)]; }
  if (ch.kind === 'fee') { if (t < ch.tb) return [ch.x0, ch.y0, ch.z0, 1]; const u = eio(seg(t, ch.tb, ch.tb + 0.55)); return [lerp(ch.x0, ch.x1, u), lerp(ch.y0, ch.y1, u) + Math.sin(Math.PI * u) * 0.7, lerp(ch.z0, ch.z1, u), 1]; }
  return [ch.x0, ch.y0, ch.z0, 1];
}
function updateChips(t) {
  for (let i = 0; i < CHIP.length; i++) { const p = chipPos(CHIP[i], t); _p4.set(p[0], p[1], p[2]); _s4.setScalar(Math.max(0.0001, p[3])); _m4.compose(_p4, _q4.identity(), _s4); chips.setMatrixAt(i, _m4); }
  chips.instanceMatrix.needsUpdate = true;
}
// the tower: your hundred at a hundred times, a hundred gold chips on the floor beside you ($10,000 of position)
const TWR = [3.2, 1.0], TCH = 0.027;
const tower = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.17, 0.17, TCH * 0.92, 16), new THREE.MeshLambertMaterial({ color: 0xFFC84A, emissive: 0x8A5A00, emissiveIntensity: 0.35 }), 100); tower.castShadow = true; tower.frustumCulled = false; scene.add(tower);
const towerGlow = glowSprite(2.4, 0xFFD86A);
function updateTower(t) {
  const sink = eio(seg(t, T.sink, T.sink + 1.2));
  for (let k = 0; k < 100; k++) { const tk = lerp(T.tower0, T.tower1, k / 99); const a = seg(t, tk, tk + 0.12); const y = (k + 0.5) * TCH - sink * 2.9;
    _p4.set(TWR[0] + Math.sin(k * 1.7) * 0.01, Math.max(-0.2, y), TWR[1] + Math.cos(k * 2.3) * 0.01); _s4.setScalar(a > 0 && y > -0.02 ? 1 : 0.0001); _q4.identity(); _m4.compose(_p4, _q4, _s4); tower.setMatrixAt(k, _m4); }
  tower.instanceMatrix.needsUpdate = true;
  const h = 100 * TCH * seg(t, T.tower0, T.tower1); towerGlow.position.set(TWR[0], Math.max(0.3, h * 0.6), TWR[1]); towerGlow.material.opacity = 0.5 * win(t, T.tower0, T.b9, 0.3, 0.5);
}

// ───────────────────────── the board's pictures
const GOLD = '#FFC84A', AMB = '#F7A600', WHITE = '#FFFDF5', DIM = 'rgba(255,253,245,.6)', GRN = '#3BE08E', RED = '#FF5A4E', BGC = '#0C1222', GREY = '#9AA3B5';
function dieFace(g, x, y, s, n, col = '#F6F2EA', pip = '#22252C') {
  g.fillStyle = col; rr(g, x - s / 2, y - s / 2, s, s, s * 0.18); g.fill();
  const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[n];
  g.fillStyle = pip; for (const [u, v] of P) { g.beginPath(); g.arc(x + u * s * 0.26, y + v * s * 0.26, s * 0.095, 0, 7); g.fill(); }
}
const stamp = (g, t, t0, txt, x, y, col = RED) => { const q = seg(t, t0, t0 + 0.25); if (q <= 0) return; g.save(); g.translate(x, y); g.rotate(-0.12); const k = 0.6 + 0.4 * back(q); g.scale(k, k); g.globalAlpha = q; g.strokeStyle = col; g.lineWidth = 8; g.font = '900 66px Figtree'; const w = g.measureText(txt).width + 60; rr(g, -w / 2, -56, w, 112, 18); g.stroke(); ctext(g, txt, 0, 4, '900 66px Figtree', col); g.restore(); g.globalAlpha = 1; };
const ROLLS = [[5, 3], [6, 6], [4, 3], [2, 1], [5, 4], [1, 1]];                     // six example rolls: one seven
function drawBoard(t) {
  const g = BD.g, w = 768, h = 1024;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  g.fillStyle = BGC; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,225,160,.35)'; g.lineWidth = 4; rr(g, 14, 14, w - 28, h - 28, 26); g.stroke();
  const ph = t < T.why ? 0 : t < T.b5 ? 1 : t < T.b6 ? 2 : t < T.b7 ? 3 : t < T.rehook ? 4 : t < T.isnt + 0.55 ? 5 : t < T.b10 ? 6 : t < T.b11 ? 7 : 8;
  if (ph === 0) {                                                                   // the turn: a leverage slider runs to 100x
    ctext(g, 'YOUR TRADE', w / 2, 84, '800 52px Figtree', GOLD); ctext(g, 'an example', w / 2, 138, '600 32px Inter', DIM);
    const lv = Math.round(lerp(1, 100, eio(seg(t, T.trade2, T.hundred2 + 0.35))));
    const s = 1 + 0.08 * win(t, T.hundred2, T.hundred2 + 0.5, 0.05, 0.3); g.save(); g.translate(w / 2, 380); g.scale(s, s); ctext(g, lv + 'x', 0, 0, '900 210px JBM', lv >= 100 ? AMB : WHITE); g.restore();
    ctext(g, 'LEVERAGE', w / 2, 528, '800 40px Figtree', DIM);
    const X0 = 90, X1 = w - 90, y = 640, u = (lv - 1) / 99; g.fillStyle = 'rgba(255,255,255,.18)'; rr(g, X0, y - 12, X1 - X0, 24, 12); g.fill(); g.fillStyle = AMB; rr(g, X0, y - 12, (X1 - X0) * u + 1, 24, 12); g.fill();
    g.fillStyle = WHITE; g.beginPath(); g.arc(X0 + (X1 - X0) * u, y, 34, 0, 7); g.fill(); g.strokeStyle = AMB; g.lineWidth = 8; g.stroke();
    ctext(g, '1x', X0, y + 70, '800 34px JBM', DIM); ctext(g, '100x', X1, y + 70, '800 34px JBM', DIM);
    const q = seg(t, T.leverage + 0.2, T.leverage + 0.5); if (q > 0) { g.globalAlpha = q; ctext(g, 'the same bet as seven?', w / 2, 850, '800 42px Figtree', AMB); g.globalAlpha = 1; }
    return;
  }
  if (ph === 1) {                                                                   // a seven: one roll in six; it pays 4 to 1 (fair: 5 to 1)
    ctext(g, 'SIX ROLLS', w / 2, 80, '800 52px Figtree', GOLD); ctext(g, 'on average, one is a seven', w / 2, 134, '600 30px Inter', DIM);
    const sh = seg(t, T.seven4 - 0.2, T.six + 0.2);
    ROLLS.forEach(([a, b], i) => { const q = seg(sh, i / 6, i / 6 + 0.25); if (q <= 0) return; const cx = 150 + (i % 3) * 234, cy = 250 + Math.floor(i / 3) * 190, is7 = a + b === 7, lit = is7 && t > T.six;
      g.globalAlpha = q; g.fillStyle = lit ? 'rgba(255,200,74,.25)' : 'rgba(255,255,255,.06)'; rr(g, cx - 100, cy - 78, 200, 156, 22); g.fill(); if (lit) { g.strokeStyle = GOLD; g.lineWidth = 5; g.stroke(); }
      dieFace(g, cx - 42, cy - 12, 70, a); dieFace(g, cx + 42, cy - 12, 70, b); ctext(g, String(a + b), cx, cy + 56, '900 32px JBM', lit ? GOLD : DIM); g.globalAlpha = 1; });
    const q1 = seg(t, T.six, T.six + 0.3); if (q1 > 0) { g.globalAlpha = q1; ctext(g, '1 in 6', w / 2, 560, '900 84px JBM', GOLD); g.globalAlpha = 1; }
    const q2 = seg(t, T.pays - 0.05, T.pays + 0.3); if (q2 > 0) { g.globalAlpha = q2; g.fillStyle = 'rgba(255,255,255,.07)'; rr(g, 60, 650, w - 120, 280, 26); g.fill();
      ctext(g, 'fair pay', 110, 720, '700 34px Inter', DIM, 'left'); ctext(g, '5 to 1', w - 110, 720, '900 52px JBM', WHITE, 'right');
      ctext(g, 'it pays', 110, 860, '800 38px Inter', WHITE, 'left'); const s = 1 + 0.08 * win(t, T.four, T.four + 0.5, 0.05, 0.3); g.save(); g.translate(w - 110, 860); g.scale(s, s); ctext(g, '4 to 1', 0, 0, '900 64px JBM', RED, 'right'); g.restore(); g.globalAlpha = 1;
      const q3 = seg(t, T.four, T.four + 0.25); if (q3 > 0) { g.globalAlpha = q3; g.strokeStyle = RED; g.lineWidth = 6; g.beginPath(); g.moveTo(w - 300, 722); g.lineTo(w - 100, 718); g.stroke(); g.globalAlpha = 1; } }
    return;
  }
  if (ph === 2) {                                                                   // it keeps 17 cents of every dollar; the plain bet keeps 1.4
    ctext(g, 'EVERY $1 BET', w / 2, 80, '800 52px Figtree', GOLD); ctext(g, 'what the table keeps, on average', w / 2, 134, '600 30px Inter', DIM);
    const Y0 = 800, sc = 30, grow = eo(seg(t, T.keeps, T.cents + 0.3)), grow2 = eo(seg(t, T.every5 - 0.1, T.dollar + 0.4));
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(80, Y0); g.lineTo(w - 80, Y0); g.stroke();
    const bar = (x, v, col, lab, sub, a) => { if (a <= 0) return; const hh = v * sc * a; g.fillStyle = col; rr(g, x - 90, Y0 - hh, 180, Math.max(6, hh), 14); g.fill(); ctext(g, lab, x, Y0 + 54, '900 34px Figtree', col); ctext(g, sub, x, Y0 + 98, '700 28px Inter', DIM);
      ctext(g, v.toFixed(1) + '¢', x, Y0 - hh - 40, '900 56px JBM', WHITE); };
    bar(230, 16.7, RED, 'ANY SEVEN', 'pays 4 to 1', grow);
    bar(540, 1.4, GRN, 'PASS LINE', 'the plain bet', grow2);
    const q = seg(t, T.dollar, T.dollar + 0.3); if (q > 0) { g.globalAlpha = q; ctext(g, 'nearly 12 times', 540, 560, '900 44px Figtree', AMB); g.globalAlpha = 1; }
    return;
  }
  if (ph === 3) {                                                                   // the fee comes off the whole position, not the stake
    ctext(g, 'THE FEE', w / 2, 80, '800 52px Figtree', GOLD); ctext(g, 'is charged on the whole position', w / 2, 134, '600 30px Inter', DIM);
    const Y0 = 860, a = eo(seg(t, T.whole - 0.1, T.position + 0.4));
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(80, Y0); g.lineTo(w - 80, Y0); g.stroke();
    g.fillStyle = AMB; rr(g, 150, Y0 - 40, 160, 40, 10); g.fill(); ctext(g, 'your stake', 230, Y0 + 50, '800 32px Figtree', AMB);
    const hh = 560 * a; g.fillStyle = 'rgba(255,200,74,.85)'; rr(g, 440, Y0 - hh, 190, Math.max(6, hh), 14); g.fill(); ctext(g, 'position', 535, Y0 + 50, '800 32px Figtree', GOLD);
    if (a > 0.6) { ctext(g, '?', 535, Y0 - hh / 2, '900 120px JBM', '#3A2A00'); g.globalAlpha = seg(a, 0.6, 1); ctext(g, 'FEE', 535, Y0 - hh - 42, '900 46px Figtree', RED); g.strokeStyle = RED; g.lineWidth = 6; g.beginPath(); g.moveTo(450, Y0 - hh + 6); g.lineTo(620, Y0 - hh + 6); g.stroke(); g.globalAlpha = 1; }
    return;
  }
  if (ph === 4) {                                                                   // $100 at 100x moves $10,000
    ctext(g, 'AT 100x', w / 2, 80, '800 52px Figtree', GOLD); ctext(g, 'an example', w / 2, 134, '600 30px Inter', DIM);
    const a1 = seg(t, T.hundred7a - 0.1, T.hundred7a + 0.2); if (a1 > 0) { g.globalAlpha = a1; ctext(g, 'your stake', w / 2, 236, '700 34px Inter', DIM); ctext(g, '$100', w / 2, 316, '900 96px JBM', AMB); g.globalAlpha = 1; }
    const a2 = seg(t, T.hundred7b - 0.1, T.hundred7b + 0.2); if (a2 > 0) { g.globalAlpha = a2; ctext(g, '× 100', w / 2, 440, '900 80px JBM', WHITE); g.globalAlpha = 1; }
    const a3 = seg(t, T.moves - 0.05, T.moves + 0.2); if (a3 > 0) { g.globalAlpha = a3; ctext(g, 'moves', w / 2, 556, '700 34px Inter', DIM); const v = Math.round(lerp(100, 10000, eo(seg(t, T.moves, T.thousand + 0.3))) / 100) * 100;
      const s = 1 + 0.07 * win(t, T.thousand, T.thousand + 0.5, 0.05, 0.3); g.save(); g.translate(w / 2, 660); g.scale(s, s); ctext(g, '$' + v.toLocaleString('en-US'), 0, 0, '900 124px JBM', GOLD); g.restore(); g.globalAlpha = 1; }
    const a4 = seg(t, T.thousand + 0.1, T.thousand + 0.4); if (a4 > 0) { g.globalAlpha = a4; ctext(g, 'the fee is charged on this', w / 2, 800, '800 38px Figtree', RED); g.globalAlpha = 1; }
    return;
  }
  if (ph === 5) {                                                                   // rehook: seven, you win, it feels like proof
    ctext(g, 'SEVEN!', w / 2, 96, '900 76px Figtree', GOLD);
    const a = seg(t, T.seven8 - 0.1, T.seven8 + 0.25); if (a > 0) { g.globalAlpha = a; dieFace(g, w / 2 - 110, 330, 180, 3); dieFace(g, w / 2 + 110, 330, 180, 4); ctext(g, 'you win 4 to 1', w / 2, 540, '900 56px Figtree', GRN); g.globalAlpha = 1; }
    stamp(g, t, T.proof, 'PROOF?', w / 2, 720);
    const x = seg(t, T.isnt - 0.05, T.isnt + 0.2); if (x > 0) { g.save(); g.translate(w / 2, 720); g.rotate(-0.12); g.strokeStyle = RED; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(-190, 0); g.lineTo(-190 + 380 * x, 0); g.stroke(); g.restore(); g.globalAlpha = seg(t, T.isnt + 0.05, T.isnt + 0.3); ctext(g, "it isn't", w / 2, 870, '900 64px Figtree', RED); g.globalAlpha = 1; }
    return;
  }
  if (ph === 6) {                                                                   // the fee: $5 in, $5 out, $10 a trade
    ctext(g, 'ONE TRADE', w / 2, 80, '800 52px Figtree', GOLD); ctext(g, 'fee 0.05% each way · an example', w / 2, 134, '600 30px Inter', DIM);
    const row = (y, a, l, r, col) => { if (a <= 0) return; g.globalAlpha = a; g.fillStyle = 'rgba(255,255,255,.07)'; rr(g, 60, y - 56, w - 120, 112, 22); g.fill(); ctext(g, l, 100, y, '800 40px Figtree', WHITE, 'left'); ctext(g, r, w - 100, y, '900 50px JBM', col, 'right'); g.globalAlpha = 1; };
    row(270, seg(t, T.fee9 - 0.1, T.fee9 + 0.25), 'position', '$10,000', GOLD);
    row(410, seg(t, T.each9 - 0.1, T.each9 + 0.25), 'fee in', '−$5', RED);
    row(540, seg(t, T.way9 - 0.05, T.way9 + 0.25), 'fee out', '−$5', RED);
    const q = seg(t, T.ten9 - 0.05, T.ten9 + 0.25); if (q > 0) { g.globalAlpha = q; const s = 1 + 0.08 * win(t, T.ten9, T.ten9 + 0.5, 0.05, 0.3); g.save(); g.translate(w / 2, 730); g.scale(s, s); ctext(g, '$10 a trade', 0, 0, '900 92px JBM', RED); g.restore(); ctext(g, 'a tenth of your $100', w / 2, 830, '800 38px Inter', WHITE); g.globalAlpha = 1; }
    return;
  }
  if (ph === 7) {                                                                   // ten trades: the fees alone are your whole hundred
    ctext(g, 'TEN TRADES', w / 2, 80, '800 52px Figtree', GOLD); ctext(g, 'fees only · the price never moved', w / 2, 134, '600 30px Inter', DIM);
    for (let i = 0; i < 10; i++) { const tk = i === 0 ? T.b10 + 0.1 : T.fees0 + (i - 1) * T.feesDt; const a = seg(t, tk, tk + 0.2); const x = 104 + (i % 5) * 140, y = 300 + Math.floor(i / 5) * 170;
      g.fillStyle = a > 0 ? `rgba(255,90,78,${(0.25 + 0.6 * a).toFixed(2)})` : 'rgba(255,255,255,.07)'; rr(g, x - 58, y - 64, 116, 128, 18); g.fill(); ctext(g, '#' + (i + 1), x, y - 28, '800 26px JBM', DIM); ctext(g, a > 0 ? '$10' : '', x, y + 20, '900 36px JBM', WHITE); }
    const n = Math.min(10, 1 + Math.floor(Math.max(0, (t - T.fees0) / T.feesDt + 1))); const paid = t < T.fees0 ? 10 : Math.min(100, n * 10);
    ctext(g, 'fees paid', 110, 680, '800 40px Figtree', DIM, 'left'); ctext(g, '$' + paid, w - 110, 680, '900 80px JBM', RED, 'right');
    const q = seg(t, T.hundred10 - 0.05, T.hundred10 + 0.3); if (q > 0) { g.globalAlpha = q; g.fillStyle = 'rgba(255,90,78,.16)'; rr(g, 60, 770, w - 120, 150, 26); g.fill(); ctext(g, '= your whole $100', w / 2, 845, '900 56px Figtree', WHITE); g.globalAlpha = 1; }
    return;
  }
  // ph 8: you'd never pay $10 to bet $100 at the table; at 100x, every trade does
  ctext(g, '$10 TO BET $100?', w / 2, 84, '800 52px Figtree', GOLD);
  const panel = (y, a, who, big, col, sub) => { if (a <= 0) return; g.globalAlpha = a; g.fillStyle = 'rgba(255,255,255,.07)'; rr(g, 40, y, w - 80, 360, 26); g.fill(); ctext(g, who, 80, y + 64, '900 50px Figtree', col, 'left'); ctext(g, big, 80, y + 196, '900 110px Figtree', col, 'left'); ctext(g, sub, 80, y + 300, '700 32px Inter', DIM, 'left'); g.globalAlpha = 1; };
  const panel2 = (y, a, who, col) => { if (a <= 0) return; g.globalAlpha = a; g.fillStyle = 'rgba(255,255,255,.07)'; rr(g, 40, y, w - 80, 360, 26); g.fill(); ctext(g, who, 80, y + 64, '900 50px Figtree', col, 'left'); g.globalAlpha = 1; };
  const big = (y, a, txt, col) => { if (a <= 0) return; g.globalAlpha = a; const k = 0.7 + 0.3 * back(a); g.save(); g.translate(80, y + 190); g.scale(k, k); ctext(g, txt, 0, 0, '900 110px Figtree', col, 'left'); g.restore(); g.globalAlpha = 1; };
  const pill = (x, y, a, txt, col) => { if (a <= 0) return; g.globalAlpha = a; g.font = '900 40px JBM'; const pw = g.measureText(txt).width + 40; g.fillStyle = col; rr(g, x, y - 30 + (1 - eo(a)) * 16, pw, 60, 30); g.fill(); ctext(g, txt, x + pw / 2, y + 2 + (1 - eo(a)) * 16, '900 40px JBM', '#0C1222'); g.globalAlpha = 1; return pw; };
  panel2(150, seg(t, T.b11, T.b11 + 0.2), 'AT THE TABLE', GRN);
  big(150, seg(t, T.never - 0.05, T.never + 0.25), 'never', GRN);
  { const a1 = seg(t, T.ten11 - 0.05, T.ten11 + 0.25), a2 = seg(t, T.hundred11a - 0.05, T.hundred11a + 0.25); if (a1 > 0) { g.globalAlpha = a1; ctext(g, 'pay', 80, 450, '800 36px Inter', DIM, 'left'); g.globalAlpha = 1; } const w1 = pill(160, 450, a1, '$10', RED) || 0; if (a2 > 0) { g.globalAlpha = a2; ctext(g, 'to bet', 180 + w1, 450, '800 36px Inter', DIM, 'left'); g.globalAlpha = 1; } pill(310 + w1, 450, a2, '$100', AMB); }
  panel2(560, seg(t, T.at11 - 0.05, T.at11 + 0.2), 'AT 100x', RED);
  big(560, seg(t, T.every11 - 0.05, T.every11 + 0.25), 'every trade', RED);
  { const a3 = seg(t, T.does - 0.05, T.does + 0.25); if (a3 > 0) { g.globalAlpha = a3; ctext(g, '$10 in fees on a $100 stake', 80, 860, '700 32px Inter', DIM, 'left'); g.globalAlpha = 1; } }
}

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame)
const BS = (dz = 0, d = 15.6, az = 90, el = 5, dy = 0.4) => ({ tg: [BX, BYC + dy, dz], d, az, el, dn: 2.0 });     // the board, framed under the captions
const DICE = t => { const p = diceAt(t, 0); return [p[0], p[1], p[2] + 0.08]; };
const CAM = [
  { t: 0, tg: [0.9, 1.35, 0.1], d: 8.2, az: 80, el: 21, dn: 1.2 },                               // frame 0: over your shoulder: the dice in the air, everyone round the table
  { t: T.beat2, tg: [0.85, 1.35, 0.1], d: 7.5, az: 82, el: 21, dn: 1.2 },
  { t: T.beat2 + 0.55, tg: [0.4, 1.2, 0.1], d: 9.2, az: 76, el: 32, dn: 0.6, mv: 3 },              // the table throws chips onto seven, the crowd closes in, flashes
  { t: T.chips1 - 0.1, tg: [0.3, 1.15, 0.15], d: 8.8, az: 74, el: 33, dn: 0.6 },
  { t: T.chips1 + 0.4, tg: [SPOT7[0] - 0.1, TY + 0.1, SPOT7[2] + 0.05], d: 3.2, az: 62, el: 50, dn: 0.6, mv: 3 },    // "your chips": your amber stack on ANY SEVEN
  { t: T.seven1 + 0.1, tg: [SPOT7[0] - 0.1, TY + 0.1, SPOT7[2] + 0.05], d: 2.9, az: 56, el: 52, dn: 0.6 },
  { t: T.seven1 + 0.65, tg: DICE, d: 2.4, az: 96, el: 13, dn: 0.4, mv: 1 },                        // the dice, hanging over the table, the board rising behind
  { t: T.you2 + 0.25, tg: DICE, d: 2.25, az: 99, el: 13, dn: 0.4 },
  { t: T.you2 + 0.85, ...BS(0, 17.6, 92), mv: 1 },                                                 // the turn: the board rises beyond the far end, the slider runs to 100x
  { t: T.hundred2, ...BS(0, 16.8, 90) },
  { t: T.leverage + 0.1, ...BS(0, 17.4, 87, 6), mv: 3 },
  { t: T.why - 0.05, ...BS(0, 17.0, 86, 6) },
  { t: T.why + 0.45, tg: [0.2, 1.0, 0.1], d: 7.0, az: 92, el: 66, dn: 0.5, mv: 3 },               // "here's why": the table from above, the dice still hanging
  { t: T.seven4 - 0.05, tg: [0.2, 1.0, 0.1], d: 7.6, az: 94, el: 64, dn: 0.5 },
  { t: T.seven4 + 0.85, ...BS(0, 17.4, 90), mv: 1 },                                               // six rolls, one seven
  { t: T.six + 0.1, ...BS(0, 16.8, 88) },
  { t: T.pays + 0.1, ...BS(0, 16.6, 92, 5, 0.1), mv: 3 },                                          // fair 5 to 1, it pays 4 to 1
  { t: T.b5 - 0.05, ...BS(0, 16.3, 93, 5, 0.1) },
  { t: T.b5 + 0.35, ...BS(0, 17.2, 88), mv: 3 },                                                   // every $1 bet: 17 cents
  { t: T.dollar + 0.1, ...BS(0, 16.6, 90) },
  { t: T.b6 + 0.45, tg: [STK[0] + 0.15, 1.2, STK[1] + 0.1], d: 3.2, az: 58, el: 30, dn: 1.0, mv: 1 },   // the fee: you and your stake on the rail, from behind you
  { t: T.whole + 0.05, tg: [STK[0] + 0.15, 1.2, STK[1] + 0.12], d: 2.9, az: 52, el: 28, dn: 1.0 },
  { t: T.b7 + 0.55, ...BS(0, 17.4, 90), mv: 1 },                                                   // $100 x 100
  { t: T.hundred7b - 0.05, ...BS(0, 16.9, 89) },
  { t: T.moves - 0.1, tg: [3.0, 1.55, 0.55], d: 5.4, az: 68, el: 15, dn: 1.2, mv: 1 },             // the tower of $10,000 rises beside you, the table beyond
  { t: T.rehook - 0.15, tg: [3.0, 1.7, 0.55], d: 5.7, az: 66, el: 15, dn: 1.2 },
  { t: T.dice8 + 0.05, tg: [-1.3, 1.0, 0.0], d: 4.6, az: 84, el: 38, dn: 0.8, mv: 1 },            // rehook: time starts, the dice land at the far end
  { t: T.seven8 + 0.3, tg: [-1.45, TY + 0.1, 0.05], d: 3.0, az: 88, el: 52, dn: 0.8 },             // 3 and 4: seven
  { t: T.feels - 0.05, tg: [SPOTY[0], 1.0, SPOTY[2] + 0.2], d: 4.6, az: 70, el: 34, dn: 1.2, mv: 1 },   // your bet is paid, the table roars
  { t: T.proof + 0.1, ...BS(0, 17.6, 91), mv: 3 },                                                 // PROOF?
  { t: T.isnt + 0.3, ...BS(0, 17.0, 89) },
  { t: T.fee9 + 0.2, ...BS(0, 16.6, 92), mv: 3 },                                                  // $10,000, $5 in, $5 out
  { t: T.ten9 - 0.25, ...BS(0, 16.2, 91) },
  { t: T.ten9 + 0.4, tg: [1.25, 1.05, -0.25], d: 6.6, az: 104, el: 40, dn: 0.8, mv: 1 },          // a chip of your stake flies to the house
  { t: T.b10 + 0.05, tg: [1.2, 1.05, -0.25], d: 6.3, az: 100, el: 40, dn: 0.8 },
  { t: T.alone + 0.2, tg: [1.4, 1.05, -0.3], d: 6.0, az: 110, el: 37, dn: 0.8, mv: 1 },            // ten trades: the chips of your stake fly to the house one by one
  { t: T.b11 - 0.3, tg: [1.3, 1.05, -0.3], d: 5.8, az: 108, el: 36, dn: 0.8 },
  { t: T.b11 + 0.6, ...BS(0, 17.6, 92), mv: 1 },                                                   // $10 to bet $100? never / every trade
  { t: T.at11 + 0.1, ...BS(0, 17.0, 89) },
  { t: T.every11 + 0.1, ...BS(0, 16.6, 87, 5, 0.1), mv: 3 },
  { t: T.b12 - 0.05, ...BS(0, 16.3, 86, 5, 0.1) },
  { t: T.maybe1 + 1.1, tg: [0.3, 1.0, 0.1], d: 8.6, az: 90, el: 27, dn: 6.0, mv: 1 },             // the last line: over you, your chips on seven, the stickman pushes the dice back
  { t: DUR + 0.4, tg: [0.1, 1.0, 0.1], d: 7.8, az: 89, el: 26, dn: 6.0 },                          // a steady push in to the last frame
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 10;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const d = lerp(a.d, b.d, u), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.008 * d, Math.sin(t * 1.3 + 1) * 0.005 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 0.6), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, labels)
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
  for (const w of TIM.words) { if (w.si !== si) { flush(); si = w.si; } clause.push(w); if (/[.,?!:]$/.test(w.t)) flush(); }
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
const youTag = mk('tag am', 'you');
const placeChip = mk('chip', TIM.sub || 'a craps table · Saturday night');
const betTag = mk('tag lg', 'your chips · <b>ANY 7</b>');
const tableTag = mk('tag', 'the whole table · on seven');
const turnChip = mk('chip am', 'you make this bet · at 100x');
const whyChip = mk('chip', 'two dice · 36 ways · six make 7');
const stakeTag = mk('tag am', 'your stake · <b>$100</b>');
const towerTag = mk('tag lg', '<b>$10,000</b> position');
const rehookChip = mk('chip am', 'seven · you win · proof?');
const winTag = mk('tag gr', 'paid <b>4 to 1</b>');
const exChip = mk('chip', 'an example · fee 0.05% each way');
const feeTag = mk('tag', 'fee <b>−$10</b> → the house');
const goneTag = mk('tag', 'your stake · <b>$0</b>');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = "Craps: any seven pays 4 to 1 on a 1-in-6 roll, edge 16.7%; pass line 1.41% (Palms, Scores and Stats).\nTrading: an example, fee 0.05% of the position each way, $100 at 100x, no price move or funding. Not advice.";

function updateUI(t) {
  SH = shAt(t); YMIN = SH0 ? 540 + 160 * SH / SH0 : 540;
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  { const q = t < T.b2 ? proj(youG.position.x, 1.25, youG.position.z) : proj(youG.position.x, 1.75, youG.position.z); if (t >= T.b2) q[1] -= 95; putW(youTag, q, Math.max(win(t, -1, T.b2, 0.01, 0.2), win(t, T.b6 + 0.4, T.b7, 0.2, 0.2), win(t, T.maybe1 + 1.2, DUR + 1, 0.3, 0.1)), 1); }
  put(placeChip, W / 2, 472, win(t, 0.4, T.b2 + 0.2, 0.25, 0.2), pop(t, 0.4));
  putW(betTag, proj(SPOTY[0], TY + 0.35, SPOTY[2]), win(t, T.chips1 + 0.25, T.b2 + 0.2, 0.2, 0.2), pop(t, T.chips1 + 0.25));
  putW(tableTag, proj(SPOT7[0] - 0.3, TY + 0.6, SPOT7[2] - 0.2), win(t, T.beat2 + 0.4, T.chips1 + 0.2, 0.15, 0.15), pop(t, T.beat2 + 0.4));
  put(turnChip, W / 2, 472, win(t, T.trade2, T.why - 0.05, 0.2, 0.2), pop(t, T.trade2));
  put(whyChip, W / 2, 472, win(t, T.why + 0.4, T.six + 0.3, 0.2, 0.2), pop(t, T.why + 0.4));
  { const left = 10 - CHIP.filter(c => c.kind === 'fee' && t > c.tb + 0.3).length, html = 'your stake · <b>$' + left * 10 + '</b>'; if (stakeTag.innerHTML !== html) stakeTag.innerHTML = html; }
  putW(stakeTag, proj(STK[0], RAIL + 0.45, STK[1]), Math.max(win(t, T.whole - 0.1, T.b7 + 0.2, 0.2, 0.2), win(t, T.ten9 + 0.4, T.b11 - 0.25, 0.2, 0.2)), pop(t, T.whole - 0.1));
  { const pr = seg(t, T.tower0, T.tower1), h = 100 * TCH * pr, v = Math.round(lerp(100, 10000, pr) / 100) * 100, html = '<b>$' + v.toLocaleString('en-US') + '</b> position'; if (towerTag.innerHTML !== html) towerTag.innerHTML = html;
    putW(towerTag, proj(TWR[0], h + 0.35, TWR[1]), win(t, T.tower0 + 0.1, T.rehook + 0.1, 0.2, 0.2), pop(t, T.tower0 + 0.1)); }
  put(rehookChip, W / 2, 412, win(t, T.seven8, T.b9 + 0.1, 0.18, 0.2), pop(t, T.seven8));
  putW(winTag, proj(SPOTY[0] - 0.1, TY + 0.4, SPOTY[2]), win(t, T.pay0 + 0.1, T.proof - 0.1, 0.15, 0.2), pop(t, T.pay0 + 0.1));
  put(exChip, W / 2, 472, win(t, T.fee9 - 0.1, T.b10 + 0.6, 0.25, 0.2), pop(t, T.fee9 - 0.1));
  { const p = proj(BANK[0] + 0.2, TY + 0.5, BANK[2]); putW(feeTag, p, Math.max(win(t, T.fee1 + 0.4, T.b10, 0.15, 0.2), win(t, T.fees0 + 0.3, T.hundred10, 0.15, 0.2)), pop(t, T.fee1 + 0.4)); }
  putW(goneTag, proj(STK[0], RAIL + 0.4, STK[1]), 0);                       // (the stake tag itself counts down to $0)
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 790, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = lightAt(t);
  scene.fog.color.setRGB(...s.fog);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  lampGlow.forEach((sp, i) => { sp.material.opacity = 0.3 + 0.2 * s.glow + 0.04 * Math.sin(t * 3 + i); });

  updateLookers(t);
  FLASH.forEach(f => { const a = win(t, f.t, f.t + 0.12, 0.02, 0.09); f.sp.material.opacity = 0.95 * a; f.sp.visible = a > 0.01; });
  // the dice
  dice.forEach((d, i) => { const p = diceAt(t, i); d.position.set(p[0], p[1], p[2]); d.quaternion.copy(_q); diceGlow[i].position.set(p[0], p[1], p[2]); diceGlow[i].material.opacity = 0.55 * (1 - seg(t, T.land, T.settle) * 0.75); });
  // ANY SEVEN lights up when the seven lands
  { const hl = Math.max(0.35 * win(t, T.chips1, T.b2, 0.3, 0.4), win(t, T.settle - 0.15, T.b9 + 0.5, 0.2, 0.6), 0.5 * win(t, T.chips12 - 0.1, DUR + 1, 0.3, 0.1)); const k = Math.round(hl * 20); if (k !== feltHl) { feltHl = k; drawFelt(k / 20); } glow7.material.opacity = 0.7 * hl; }
  updateChips(t); updateTower(t);
  // the players: they throw chips onto seven at 1.5 s, cheer when it lands
  const ch = cheerAt(t);
  players.forEach((p, i) => { const toss = win(t, T.beat2 + i * 0.07 - 0.1, T.beat2 + i * 0.07 + 0.35, 0.1, 0.3); p.userData.arm.rotation.z = 0.15 + 1.2 * toss; const up = ch > 0.5 && i % 3 !== 2; p.userData.up.visible = up; p.position.y = up ? Math.max(0, Math.sin(t * 8 + i)) * 0.12 : 0.01 * Math.sin(t * 1.6 + p.userData.ph); });
  // the dealers: the boxman pays you, the base dealer takes the fees, the stickman reaches with his stick at the end
  boxman.userData.arm.rotation.z = 0.15 + 0.9 * Math.max(win(t, T.pay0 - 0.15, T.pay0 + 0.8, 0.15, 0.3), win(t, T.fee1 + 0.2, T.fee1 + 0.9, 0.15, 0.3), win(t, T.fees0 + 0.2, T.hundred10 + 0.6, 0.15, 0.3));
  bases.forEach((b, i) => { b.rotation.y = faceTo(0, 1) + 0.2 * Math.sin(t * 0.6 + i); });
  { const reach = sm(T.push - 0.55, T.push, t), back2 = seg(t, T.push, T.push + 1.4), d0 = diceAt(Math.max(t, T.push), 0); const rest = [0.45, TY + 0.06, 0.58];
    const tip = t < T.push ? [lerp(rest[0], REST[0][0] + 0.1, reach), lerp(rest[1], TY + 0.05, reach), lerp(rest[2], REST[0][2] + 0.05, reach)] : back2 < 1 ? [d0[0] + 0.1, TY + 0.05, d0[2] + 0.02] : rest;
    if (back2 >= 1) { const u = seg(t, T.push + 1.4, T.push + 2.0); tip[0] = lerp(d0[0] + 0.1, rest[0], u); tip[2] = lerp(d0[2], rest[2], u); }
    stickTo(...tip); diceAt(t, 0); stick.userData.arm.rotation.z = 0.45 + 0.35 * win(t, T.push - 0.55, T.push + 1.6, 0.4, 0.5); stick.rotation.y = faceTo(0, -1) + 0.15 * Math.sin(t * 0.7); }
  // you: your arm is still out from the throw; you watch the dice; you cheer when they land
  { const thr = 1.25 * (1 - eo(seg(t, 0.2, 1.6))), cheer = win(t, T.seven8, T.proof, 0.15, 0.4);
    youG.userData.arm.rotation.z = 0.15 + thr; youG.userData.up.visible = cheer > 0.5; youG.position.y = cheer > 0.5 ? Math.max(0, Math.sin((t - T.seven8) * 8)) * 0.12 : 0;
    youG.rotation.y = youFace + 0.25 * win(t, T.b6, T.rehook, 0.4, 0.4) + 0.4 * win(t, T.fee1 - 0.1, T.b11, 0.3, 0.4) * 0.5; youRing.scale.setScalar(1.15 + 0.08 * Math.sin(t * 5)); }
  // the board
  { const up = back(seg(t, T.rise, T.rise + 0.65)) * (1 - eio(seg(t, T.sink + 0.1, T.sink + 1.5))); BG3.visible = t > T.rise - 0.02 && up > 0.001; BG3.position.y = -(BYC + BH / 2 + 1.5) * (1 - up); boardGlow.visible = BG3.visible; }
  if (t > T.rise - 0.05) { drawBoard(t); BD.tx.needsUpdate = true; }
  boardGlow.material.opacity = 0.22 * (Math.max(win(t, T.rise, T.rise + 0.7, 0.05, 0.5), win(t, T.rehook, T.rehook + 0.7, 0.05, 0.5)) + 0.3);

  setCamera(t);
  const S2 = Math.min(40, Math.max(8, camD * 0.9));
  const sd = [0.25, 0.92, 0.3]; const L = Math.hypot(...sd);
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] / L * 40, camTg.y + sd[1] / L * 40, camTg.z + sd[2] / L * 40);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[-2.4, 2.4, -1.1, 1.1, 0, RAIL + 0.1, 'table'], [BX - 0.6, BX + 0.4, -BW / 2 - 0.4, BW / 2 + 0.4, 0, BYC + BH / 2 + 0.6, 'board'], [YOU0[0] - 0.4, YOU0[0] + 0.4, YOU0[1] - 0.4, YOU0[1] + 0.4, 0, 2.0, 'you'],
    [TWR[0] - 0.3, TWR[0] + 0.3, TWR[1] - 0.3, TWR[1] + 0.3, 0, 2.8, 'tower', T.tower0, T.sink + 1.2],     [-HX - 1, -HX + 0.4, HZ0, HZ1, 0, HH, 'wall W'], [HX - 0.4, HX + 1, HZ0, HZ1, 0, HH, 'wall E'], [-HX, HX, HZ0 - 1, HZ0 + 0.4, 0, HH, 'wall N'], [-HX, HX, HZ1 - 0.4, HZ1 + 1, 0, HH, 'wall S'], [-HX, HX, HZ0, HZ1, HH - 0.4, HH + 1, 'ceiling']];
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm, ta, tb] of boxes) if ((ta == null || (t >= ta && t <= tb)) && c.x > x0 - 0.3 && c.x < x1 + 0.3 && c.z > z0 - 0.3 && c.z < z1 + 0.3 && c.y > y0 - 0.3 && c.y < y1 + 0.3) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', flashes: FLASH.map(f => r3(f.t)).sort((a, b) => a - b), tosses: CHIP.filter(c => c.kind === 'toss').map(c => r3(c.tb)).sort((a, b) => a - b), pays: [0, 1, 2, 3].map(s => r3(T.pay0 + s * T.payDt)), fees: CHIP.filter(c => c.kind === 'fee').map(c => r3(c.tb)).sort((a, b) => a - b), tower: [r3(T.tower0), r3(T.tower1)], sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '900 210px JBM', '800 52px Figtree', '600 32px Inter', '800 40px Figtree', '800 34px JBM', '800 42px Figtree', '600 30px Inter', '900 32px JBM', '900 84px JBM', '700 34px Inter', '900 52px JBM', '800 38px Inter', '900 64px JBM', '900 34px Figtree', '700 28px Inter', '900 56px JBM', '900 44px Figtree', '800 32px Figtree', '900 120px JBM', '900 46px Figtree', '900 96px JBM', '900 80px JBM', '900 124px JBM', '800 38px Figtree', '900 76px Figtree', '900 56px Figtree', '900 66px Figtree', '900 50px JBM', '900 92px JBM', '800 26px JBM', '900 36px JBM', '900 50px Figtree', '900 110px Figtree', '700 32px Inter', '900 58px Figtree', '900 44px JBM', '800 20px Inter', '800 22px JBM', '800 26px Inter', '900 92px Figtree', '900 40px Figtree', '700 26px Inter', '900 170px Figtree', '900 64px Figtree', '800 36px Inter', '900 40px JBM'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
