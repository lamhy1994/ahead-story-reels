// The Biggest Swing (episode 105, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a bright casino hall at midnight (warm chandeliers, a clock at twelve). At the roulette table a stranger
// in a white suit pushes his whole tower of chips onto 17 while the wheel turns and the ball runs; at 1.5 s the crowd doubles round the
// table. The ball drops into 17: thirty-five stacks slide over to him. At the turn a board rises behind the croupier: a list of top traders
// with a COPY button, and your phone lights up. Then the board explains: every bet loses one chip in 37 on average (one number and red side
// by side), his bet only swings harder, one night at this table (the biggest winner and the biggest loser both bet single numbers), then a
// hundred example traders, half at 2x and half at 20x: a 20x trader on top, three in four of the 20x lost more than half. The stranger
// leaves with his chips; the croupier spins again. You stand at the table in amber (ring, tag), across from the stranger, with your phone.
import * as THREE from 'three';
import { SKIN, rng, GB, person, crowdGeos, palm, armsUp } from './kit.js';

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
const hash = x => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const OPEN = Object.assign({ words: 'scene', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, WRD = OPEN.text === 'word' ? (TIM.word || null) : null;
const SH0 = (BAN || BRD || WRD) ? 160 : 0; let SH = SH0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                   // the crowd doubles round the table
  midnight: wt(1, 'Midnight'), stranger: wt(1, 'stranger'), puts: wt(1, 'puts'), every1: wt(1, 'every'), chip1: wt(1, 'chip'), one1: wt(1, 'one'), number1: wt(1, 'number'),
  b2: S(2) - 0.05, ball2: wt(2, 'ball'), drops: wt(2, 'drops'), in2: wt(2, 'in'), he2: wt(2, 'He'), wins2: wt(2, 'wins'), tf: wt(2, 'thirty-five'), times2: wt(2, 'times'), bet2: wt(2, 'bet'),
  b3: S(3) - 0.05, thats: wt(3, "That's"), you3: wt(3, 'you'), pick: wt(3, 'pick'), traders3: wt(3, 'traders'), copy3: wt(3, 'copy'),
  why: S(4) - 0.05,
  b5: S(5) - 0.05, every5: wt(5, 'Every'), loses5: wt(5, 'loses'), same5: wt(5, 'same'), average: wt(5, 'average'), one5: wt(5, 'one'), chip5: wt(5, 'chip'), ts: wt(5, 'thirty-seven'),
  b6: S(6) - 0.05, his6: wt(6, 'His'), swung6: wt(6, 'swung'), harder: wt(6, 'harder'),
  b7: S(7) - 0.05, biggest7: wt(7, 'biggest'), winner: wt(7, 'winner'), single: wt(7, 'single'), nine: wt(7, 'nine'), nights: wt(7, 'nights'), ten7: wt(7, 'ten'),
  b8: S(8) - 0.05, biggest8: wt(8, 'biggest'), loser: wt(8, 'loser'),
  rehook: S(9) - 0.05, sort: wt(9, 'sort'), traders9: wt(9, 'traders'), profit: wt(9, 'profit'), top9: wt(9, 'top'), proof: wt(9, 'proof'),
  b10: S(10) - 0.05, hundred: wt(10, 'hundred'), same10: wt(10, 'same'), coin: wt(10, 'coin-flip'), half10: wt(10, 'half'), twenty10: wt(10, 'twenty'), leverage: wt(10, 'leverage'),
  b11: S(11) - 0.05, tt11: wt(11, 'twenty-times'), tops: wt(11, 'tops'), list11: wt(11, 'list'), almost: wt(11, 'almost'), time11: wt(11, 'time'),
  b12: S(12) - 0.05, three: wt(12, 'Three'), four: wt(12, 'four'), lost12: wt(12, 'lost'), half12: wt(12, 'half'),
  b13: S(13) - 0.05, never13: wt(13, 'never'), spin13: wt(13, 'spin'), yet: wt(13, 'Yet'), month: wt(13, 'month'),
  b14: S(14) - 0.05, maybe1: wt(14, 'Maybe', 0), best: wt(14, 'best'), maybe2: wt(14, 'Maybe', 1), hardest: wt(14, 'hardest'),
  end: E(14),
};
T.use = T.end + 0.3;
T.slide0 = -0.45; T.slide1 = 1.05;                                              // the stranger's tower slides onto 17 (moving on frame 0)
T.land = T.in2 + 0.02;                                                          // the ball settles in 17
T.rake = T.land + 0.25;                                                         // the losing bets are raked
T.pay0 = T.wins2 - 0.05; T.payDt = (T.bet2 + 0.25 - T.pay0) / 35;              // thirty-five stacks slide to him
T.rise = T.thats - 0.32;                                                        // the board rises at the turn
T.night0 = T.biggest7 - 0.15; T.night1 = T.single + 0.45;                       // one night at this table, 100 spins
T.leave = T.maybe2 - 0.2;                                                       // the stranger leaves with his chips
T.spin2 = T.maybe1 + 0.1;                                                       // the croupier spins again
const shAt = t => WRD ? SH0 * (1 - eio(seg(t, T.wordOut, T.wordOut + 0.45))) : SH0;
window.T = T;

// ───────────────────────── renderer, light (an enclosed hall at night: the "sun" is the chandeliers' light from above)
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xF2E4CC, 40, 140); scene.background = new THREE.Color(0x2A1C24);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.1, 400);
const hemi = new THREE.HemisphereLight(0xFFF1DC, 0x8A5A44, 2.0); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xFFEBC8, 2.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.2; sun.shadow.camera.near = 1; sun.shadow.camera.far = 120; scene.add(sun, sun.target);
const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
// light presets: late night (bright and warm inside), and a warmer, lower light for the last line
const PRE = {
  NIGHT: { sunC: hx(0xFFEBC8), sunI: 2.6, hemS: hx(0xFFF1DC), hemG: hx(0x8A5A44), hemI: 2.0, glow: 0.55, fog: hx(0xF2E4CC) },
  LATE: { sunC: hx(0xFFD7A0), sunI: 2.3, hemS: hx(0xFFE2BE), hemG: hx(0x7A4A3A), hemI: 1.85, glow: 0.85, fog: hx(0xEED4B0) },
};
const LIGHT = [[0, 'NIGHT'], [T.b13 + 1.0, 'NIGHT'], [T.maybe2 + 0.6, 'LATE'], [DUR + 1, 'LATE']];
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

// ───────────────────────── the hall: 36 x 30 m (x -18..18, z -14..16), ceiling at y 9; the table in the middle, the wheel at its -x end
const HX = 18, HZ0 = -14, HZ1 = 16, HH = 13;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x9A3A46 })); floor.receiveShadow = true; scene.add(floor);
const hall = new GB(), hallNS = new GB();
for (let x = -HX + 1.5; x < HX; x += 3) hall.box(0.08, 0.012, HZ1 - HZ0, 0xD2A452, x, 0.006, (HZ0 + HZ1) / 2);           // a gold line pattern in the carpet
for (let z = HZ0 + 1.5; z < HZ1; z += 3) hall.box(2 * HX, 0.012, 0.08, 0xD2A452, 0, 0.006, z);
for (let x = -HX + 3; x < HX; x += 3) for (let z = HZ0 + 3; z < HZ1; z += 3) hall.box(0.34, 0.014, 0.34, 0xE0BA68, x, 0.007, z, 0, Math.PI / 4, 0);
// walls: cream with gold trim and pilasters (no shadows: the light comes from the chandeliers)
hallNS.box(0.6, HH, HZ1 - HZ0, 0xF4EAD4, -HX - 0.3, HH / 2, (HZ0 + HZ1) / 2); hallNS.box(0.6, HH, HZ1 - HZ0, 0xF4EAD4, HX + 0.3, HH / 2, (HZ0 + HZ1) / 2);
hallNS.box(2 * HX, HH, 0.6, 0xF4EAD4, 0, HH / 2, HZ0 - 0.3); hallNS.box(2 * HX, HH, 0.6, 0xF4EAD4, 0, HH / 2, HZ1 + 0.3);
for (const sx of [-1, 1]) { hallNS.box(0.8, 0.7, HZ1 - HZ0, 0xC9A24A, sx * (HX - 0.1), 0.35, (HZ0 + HZ1) / 2); hallNS.box(0.9, 0.5, HZ1 - HZ0, 0xE2CFA6, sx * (HX - 0.1), HH - 0.25, (HZ0 + HZ1) / 2);
  for (let z = HZ0 + 2; z < HZ1; z += 4) hallNS.box(0.5, HH - 0.5, 0.7, 0xFBF4E4, sx * (HX - 0.1), (HH - 0.5) / 2, z); }
for (const z of [HZ0, HZ1]) { hallNS.box(2 * HX, 0.7, 0.8, 0xC9A24A, 0, 0.35, z + (z < 0 ? 0.1 : -0.1)); hallNS.box(2 * HX, 0.5, 0.9, 0xE2CFA6, 0, HH - 0.25, z + (z < 0 ? 0.1 : -0.1));
  for (let x = -HX + 2; x < HX; x += 4) hallNS.box(0.7, HH - 0.5, 0.5, 0xFBF4E4, x, (HH - 0.5) / 2, z + (z < 0 ? 0.1 : -0.1)); }
// red velvet curtains on the walls between the pilasters (warm, not dark)
for (const sx of [-1, 1]) for (let z = HZ0 + 4; z < HZ1 - 1; z += 4) hallNS.box(0.12, 6.0, 2.6, 0xB8424E, sx * (HX - 0.05), 3.6, z);
for (let x = -HX + 4; x < HX - 1; x += 4) for (const z of [HZ0, HZ1]) hallNS.box(2.6, 6.0, 0.12, 0xB8424E, x, 3.6, z + (z < 0 ? 0.08 : -0.08));
// the ceiling: cream coffers with gold ribs
hallNS.box(2 * HX, 0.3, HZ1 - HZ0, 0xF6EEDC, 0, HH + 0.15, (HZ0 + HZ1) / 2);
for (let x = -HX; x <= HX; x += 3) hallNS.box(0.2, 0.3, HZ1 - HZ0, 0xD8B45A, x, HH - 0.1, (HZ0 + HZ1) / 2);
for (let z = HZ0; z <= HZ1; z += 3) hallNS.box(2 * HX, 0.28, 0.2, 0xD8B45A, 0, HH - 0.1, z);
const hallM = hall.mesh(); hallM.castShadow = false; hallM.receiveShadow = true; scene.add(hallM);
const hallNM = hallNS.mesh(); hallNM.castShadow = false; hallNM.receiveShadow = false; scene.add(hallNM);
// chandeliers: gold rings of little lights
const LAMP_M = new THREE.MeshBasicMaterial({ color: 0xFFEBC0, toneMapped: false });
const CHAND = [[-7, -6], [7, -6], [-7, 6], [7, 6], [0, -10], [0, 11], [-13, 0], [13, 6.5]];
{ const gb = new GB(), lb = new GB(); for (const [x, z] of CHAND) { gb.cyl(0.04, 0.04, HH - 7.5, 5, 0xC9A24A, x, (HH + 7.5) / 2, z); gb.cyl(1.1, 1.1, 0.12, 16, 0xD8B45A, x, 7.0, z); gb.cyl(0.62, 0.62, 0.1, 12, 0xD8B45A, x, 7.5, z); gb.cone(0.32, 0.7, 8, 0xD8B45A, x, 6.65, z);
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; lb.ball(0.13, 0, 0xFFFFFF, x + Math.cos(a) * 1.1, 7.16, z + Math.sin(a) * 1.1); } for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; lb.ball(0.1, 0, 0xFFFFFF, x + Math.cos(a) * 0.62, 7.64, z + Math.sin(a) * 0.62); } }
  const gm = gb.mesh(); gm.castShadow = false; scene.add(gm); scene.add(new THREE.Mesh(lb.geo(), LAMP_M)); }
const chGlow = CHAND.map(([x, z]) => { const sp = glowSprite(5.0, 0xFFE2A8); sp.position.set(x, 7.2, z); return sp; });
const warm = new THREE.PointLight(0xFFD9A0, 18, 16, 1.2); warm.position.set(0, 6.4, 0.5); scene.add(warm);
// slot machines along the side walls (lit screens), palms in gold planters, two more tables with players
const SLOT_M = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
{ const sb = new GB(), sl = new GB(); for (const sx of [-1, 1]) for (let z = HZ0 + 2.2; z < HZ1 - 2; z += 1.25) { const x = sx * (HX - 1.2);
    sb.box(1.0, 1.9, 1.0, 0xB8546A, x, 0.95, z); sb.box(1.1, 0.25, 1.1, 0xC9A24A, x, 1.98, z); sb.box(0.5, 0.06, 0.9, 0x2A2236, x - sx * 0.55, 1.0, z);
    sl.box(0.06, 0.62, 0.72, [0x7FD3FF, 0xFF7AB0, 0xFFD27A, 0x8AF0B0][Math.abs(Math.round(z * 3)) % 4], x - sx * 0.52, 1.45, z); }
  scene.add(sb.mesh()); scene.add(new THREE.Mesh(sl.geo(), SLOT_M)); }
{ const pr = rng(10507), pb = new GB(); for (const [x, z] of [[-15.5, -11.5], [15.5, -11.5], [-15.5, 13], [15.5, 13], [-9.5, -12.5], [9.5, -12.5]]) { pb.cyl(0.8, 0.6, 1.0, 10, 0xC9A24A, x, 0.5, z); const p = palm(4.6, pr); p.position.set(x, 0.95, z); scene.add(p); } scene.add(pb.mesh()); }
const TABLES2 = [[3.5, -8.0], [3.5, 8.5], [-11, -6.5], [-11, 7.0]];
{ const b = new GB(); for (const [cx, cz] of TABLES2) { b.box(3.4, 0.12, 1.5, 0x1E7A4A, cx, 0.88, cz); b.box(3.6, 0.1, 1.7, 0x5A3418, cx, 0.8, cz); b.cyl(0.5, 0.55, 0.22, 16, 0x5A3418, cx - 1.2, 0.98, cz); b.cyl(0.42, 0.42, 0.05, 16, 0xC8423A, cx - 1.2, 1.1, cz); for (const [dx, dz] of [[-1.4, -0.6], [1.4, -0.6], [-1.4, 0.6], [1.4, 0.6]]) b.box(0.14, 0.78, 0.14, 0x3E2412, cx + dx, 0.39, cz + dz); } scene.add(b.mesh()); }
// the clock on the back wall (left of the board), at midnight; it runs through the night when the board shows one night
const CLK = [-8.2, 6.0, HZ0 + 0.45];
{ const b = new GB(); b.cyl(1.35, 1.35, 0.16, 32, 0xC9A24A, CLK[0], CLK[1], CLK[2] - 0.08, Math.PI / 2, 0, 0); b.cyl(1.18, 1.18, 0.18, 32, 0xFFF8EA, CLK[0], CLK[1], CLK[2] - 0.04, Math.PI / 2, 0, 0);
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; b.box(0.08, k % 3 ? 0.14 : 0.26, 0.04, 0x2A2236, CLK[0] + Math.sin(a) * 1.0, CLK[1] + Math.cos(a) * 1.0, CLK[2] + 0.06, 0, 0, -a); }
  scene.add(b.mesh()); }
const hand = (L, w, col) => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.BoxGeometry(w, L, 0.04), new THREE.MeshLambertMaterial({ color: col })); m.position.y = L / 2 - 0.08; g.add(m); g.position.set(CLK[0], CLK[1], CLK[2] + 0.1); scene.add(g); return g; };
const hourH = hand(0.62, 0.09, 0x2A2236), minH = hand(0.95, 0.06, 0x2A2236);
const clockH = t => 0.02 + 3.2 * eio(seg(t, T.night0, T.night1)) + 0.25 * seg(t, T.night1, DUR);      // hours after midnight

// ───────────────────────── the roulette table: felt along x, the wheel at the -x end
const TY = 0.92, WX = -1.75, WR = 0.7;
const tbl = new GB();
tbl.box(5.2, 0.14, 1.9, 0x5A3418, 0, TY - 0.08, 0); for (const z of [-0.93, 0.93]) tbl.box(5.3, 0.09, 0.14, 0x7A4A24, 0, TY + 0.02, z); for (const x of [-2.6, 2.6]) tbl.box(0.14, 0.09, 2.0, 0x7A4A24, x, TY + 0.02, 0);
for (const [x, z] of [[-2.3, -0.7], [-2.3, 0.7], [2.3, -0.7], [2.3, 0.7], [0.2, -0.7], [0.2, 0.7]]) tbl.box(0.16, TY - 0.14, 0.16, 0x4A2A14, x, (TY - 0.14) / 2, z);
tbl.box(4.8, 0.12, 1.5, 0x3E2412, 0, 0.18, 0);
tbl.cyl(WR + 0.1, WR + 0.14, 0.2, 40, 0x5A3418, WX, TY - 0.06, 0); tbl.cyl(WR + 0.02, WR + 0.02, 0.04, 40, 0x2A170A, WX, TY + 0.0, 0);
const tblM = tbl.mesh(); scene.add(tblM);
// the felt, with the betting layout (x -0.8..2.4, z -0.72..0.72)
const FX0 = -0.8, FX1 = 2.4, FZ0 = -0.72, FZ1 = 0.72;
const REDN = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
const FELT = canvasTex(1280, 576);
const GX0 = 90, GX1 = 1230, GY0 = 30, GY1 = 330, CW = (GX1 - GX0) / 12, CHH = (GY1 - GY0) / 3;
const cellOf = n => { const c = Math.floor((n - 1) / 3), r = 3 - (n - c * 3); return [GX0 + c * CW + CW / 2, GY0 + r * CHH + CHH / 2]; };
function drawFelt(hl) {
  const g = FELT.g, w = 1280, h = 576; g.fillStyle = '#1E7A4A'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#F4EFE2'; g.lineWidth = 5;
  for (let c = 0; c < 12; c++) for (let r = 0; r < 3; r++) { const n = c * 3 + (3 - r), x = GX0 + c * CW, y = GY0 + r * CHH;
    if (n === 17 && hl > 0.01) { g.fillStyle = `rgba(255,214,90,${(0.85 * hl).toFixed(3)})`; g.fillRect(x, y, CW, CHH); }
    g.strokeRect(x, y, CW, CHH); g.fillStyle = REDN.has(n) ? '#D8302C' : '#16161C'; g.beginPath(); g.ellipse(x + CW / 2, y + CHH / 2, CW * 0.36, CHH * 0.36, 0, 0, 7); g.fill(); ctext(g, String(n), x + CW / 2, y + CHH / 2 + 2, '800 40px Figtree', '#FFFFFF'); }
  g.strokeRect(20, GY0, GX0 - 20, GY1 - GY0); g.fillStyle = '#2E9A5E'; g.fillRect(24, GY0 + 4, GX0 - 28, GY1 - GY0 - 8); ctext(g, '0', 55, (GY0 + GY1) / 2, '800 44px Figtree', '#FFFFFF');
  const oy0 = 360, oy1 = 540, ow = (GX1 - GX0) / 6, LAB = ['1-18', 'EVEN', 'RED', 'BLACK', 'ODD', '19-36'];
  for (let i = 0; i < 6; i++) { const x = GX0 + i * ow; g.strokeRect(x, oy0, ow, oy1 - oy0);
    if (LAB[i] === 'RED' || LAB[i] === 'BLACK') { g.fillStyle = LAB[i] === 'RED' ? '#D8302C' : '#16161C'; g.beginPath(); g.moveTo(x + ow / 2, oy0 + 22); g.lineTo(x + ow - 28, (oy0 + oy1) / 2); g.lineTo(x + ow / 2, oy1 - 22); g.lineTo(x + 28, (oy0 + oy1) / 2); g.closePath(); g.fill(); g.stroke(); }
    else ctext(g, LAB[i], x + ow / 2, (oy0 + oy1) / 2, '800 40px Figtree', '#F4EFE2'); }
  FELT.tx.needsUpdate = true;
}
drawFelt(0); let feltHl = -1;
const feltM = new THREE.Mesh(new THREE.PlaneGeometry(FX1 - FX0, FZ1 - FZ0).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: FELT.tx })); feltM.position.set((FX0 + FX1) / 2, TY + 0.003, (FZ0 + FZ1) / 2); feltM.receiveShadow = true; scene.add(feltM);
const fp = (u, v) => [lerp(FX0, FX1, u / 1280), TY, lerp(FZ0, FZ1, v / 576)];
const SPOT17 = fp(...cellOf(17)), REDSPOT = fp(GX0 + 2.5 * (GX1 - GX0) / 6, 450);
const glow17 = glowSprite(0.9, 0xFFD25A); glow17.position.set(SPOT17[0], TY + 0.12, SPOT17[2]);

// the wheel: a disc with the pockets painted on it (European order); the rotor turns slowly the whole time
const EU = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const RR = 0.6, R0 = 0.36, R1 = 0.585;
const ROT = canvasTex(1024, 1024);
const pocketA = i => i / 37 * Math.PI * 2;
let rotKey = '';
function drawRotor(hl17, hl0) {
  const key = hl17.toFixed(2) + '|' + hl0.toFixed(2); if (key === rotKey) return; rotKey = key;
  const g = ROT.g, c = 512, k = 512 / RR; g.clearRect(0, 0, 1024, 1024);
  g.fillStyle = '#3A2010'; g.beginPath(); g.arc(c, c, 512, 0, 7); g.fill();
  EU.forEach((n, i) => { const a = pocketA(i) - Math.PI / 37, a1 = a + Math.PI * 2 / 37;
    g.beginPath(); g.arc(c, c, R1 * k, a, a1); g.arc(c, c, R0 * k, a1, a, true); g.closePath(); g.fillStyle = n === 0 ? '#1E9A50' : REDN.has(n) ? '#D8302C' : '#18181E'; g.fill();
    if (n === 17 && hl17 > 0.01) { g.globalAlpha = hl17; g.fillStyle = '#FFD25A'; g.fill(); g.globalAlpha = 1; }
    if (n === 0 && hl0 > 0.01) { g.globalAlpha = hl0; g.fillStyle = '#5BF08E'; g.fill(); g.globalAlpha = 1; }
    g.strokeStyle = '#E2C27A'; g.lineWidth = 5; g.stroke();
    const am = (a + a1) / 2, rm = (R0 + R1) / 2 * k + 8; g.save(); g.translate(c + Math.cos(am) * rm, c + Math.sin(am) * rm); g.rotate(am + Math.PI / 2); ctext(g, String(n), 0, 0, '800 30px Figtree', n === 17 && hl17 > 0.5 ? '#1C1300' : '#FFFFFF'); g.restore(); });
  g.strokeStyle = '#C9A24A'; g.lineWidth = 10; g.beginPath(); g.arc(c, c, R1 * k + 4, 0, 7); g.stroke(); g.beginPath(); g.arc(c, c, R0 * k - 4, 0, 7); g.stroke();
  const gr = g.createRadialGradient(c, c, 20, c, c, R0 * k - 8); gr.addColorStop(0, '#B8823E'); gr.addColorStop(1, '#6A4020'); g.fillStyle = gr; g.beginPath(); g.arc(c, c, R0 * k - 8, 0, 7); g.fill();
  for (let i = 0; i < 4; i++) { const aa = i * Math.PI / 2; g.strokeStyle = '#E2C27A'; g.lineWidth = 8; g.beginPath(); g.moveTo(c + Math.cos(aa) * 70, c + Math.sin(aa) * 70); g.lineTo(c + Math.cos(aa) * (R0 * k - 20), c + Math.sin(aa) * (R0 * k - 20)); g.stroke(); }
  ROT.tx.needsUpdate = true;
}
const rotor = new THREE.Group(); rotor.position.set(WX, TY + 0.075, 0); scene.add(rotor);
{ const disc = new THREE.Mesh(new THREE.CircleGeometry(RR, 64).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: ROT.tx })); disc.receiveShadow = true; rotor.add(disc);
  const b = new GB(); b.cone(0.17, 0.17, 12, 0xC9A24A, 0, 0.085, 0); b.cyl(0.035, 0.035, 0.22, 6, 0xE2C27A, 0, 0.2, 0);
  for (const a of [0, Math.PI / 2, Math.PI, 1.5 * Math.PI]) b.cyl(0.02, 0.02, 0.26, 5, 0xE2C27A, Math.cos(a) * 0.12, 0.2, Math.sin(a) * 0.12, 0, -a, Math.PI / 2);
  b.cyl(RR + 0.012, RR + 0.012, 0.03, 48, 0x4A2A12, 0, -0.02, 0); rotor.add(b.mesh()); }
const rotA = t => 0.9 * t;
const ballM = new THREE.Mesh(new THREE.IcosahedronGeometry(0.036, 1), new THREE.MeshBasicMaterial({ color: 0xFFFFFF, toneMapped: false })); scene.add(ballM);
const ballGlow = glowSprite(0.28, 0xFFFFFF);
// spins: [launch, start of the drop, pocket index in EU]: 17 is EU[8]. The ball runs on frame 0; the croupier spins again at the end.
const SPINS = [[-3.2, T.land - 0.42, 8], [T.spin2, DUR + 9, 0]];
const RUNR = 0.665, PKR = (R0 + R1) / 2;
function ballAt(t) {
  let s = SPINS[0]; for (const sp of SPINS) if (t >= sp[0]) s = sp;
  const [t0, td, pk] = s, tl = td + 0.42;
  const run = tt => 2.6 + 8.2 * (tt - t0) - 0.34 * Math.pow(tt - t0, 2);
  if (t < td) { const a = -run(Math.min(t, td)); return [WX + Math.cos(a) * RUNR, TY + 0.12, Math.sin(a) * RUNR, 0]; }
  const aRun = -run(td), aPk = rotA(tl) + pocketA(pk); let target = aPk; while (target > aRun) target -= Math.PI * 2; while (target < aRun - Math.PI * 2) target += Math.PI * 2;
  if (t < tl) { const u = seg(t, td, tl), a = lerp(aRun, target, eo(u)), r = lerp(RUNR, PKR, eio(u)); return [WX + Math.cos(a) * r, TY + 0.12 - 0.02 * u + 0.025 * Math.abs(Math.sin(u * 9)) * (1 - u), Math.sin(a) * r, u]; }
  const a = rotA(t) + pocketA(pk); return [WX + Math.cos(a) * PKR, TY + 0.105, Math.sin(a) * PKR, 1];
}

// ───────────────────────── the board: rises behind the croupier at the turn, facing the table (+x). A canvas, redrawn every frame.
const BX = -5.4, BYC = 4.0, BW = 4.2, BH = 5.6;                                // centre x, centre y; its width runs along z
const BG3 = new THREE.Group(); scene.add(BG3);
{ const b = new GB(); b.box(0.35, BH + 0.5, BW + 0.5, 0x23262E, BX - 0.2, BYC, 0); b.box(0.5, 0.36, BW + 0.8, 0xC9A24A, BX - 0.15, BYC + BH / 2 + 0.33, 0); b.box(0.5, 0.26, BW + 0.8, 0xC9A24A, BX - 0.15, BYC - BH / 2 - 0.28, 0);
  for (const z of [-BW * 0.32, BW * 0.32]) b.box(0.28, BYC - BH / 2, 0.28, 0xC9A24A, BX - 0.2, (BYC - BH / 2) / 2, z); const m = b.mesh(); m.castShadow = false; BG3.add(m); }
const BD = canvasTex(768, 1024);
const boardM = new THREE.MeshBasicMaterial({ map: BD.tx, toneMapped: false, fog: false });
const boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), boardM); boardMesh.rotation.y = Math.PI / 2; boardMesh.position.set(BX + 0.0, BYC, 0); BG3.add(boardMesh);
const boardGlow = glowSprite(9, 0xFFE9B0); boardGlow.position.set(BX + 0.8, BYC, 0);
const bpt = (u, v) => [BX + 0.05, BYC + (0.5 - v) * BH, (u - 0.5) * BW * -1];   // a point on the board (u, v in 0..1 from its top-left as seen from +x)
const BT = [BX, BYC - 0.25, 0];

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
// eight players: four bet red, four bet one number each (the stranger is one of them). x, z, facing, top, skin, hair, chip colour, bet
const PL = [
  [0.75, -1.4, faceTo(0, 1), 0xF4F1E8, SKIN[1], 0x1C1C22, 0x6A3FB0, 17],     // 0 the stranger: white suit, black hat
  [-0.45, -1.4, faceTo(0.2, 1), 0x2FA39A, SKIN[0], 0x1C1C22, 0x2FC46A, 8],    // 1 one number
  [1.95, -1.4, faceTo(-0.2, 1), 0xD9664A, SKIN[2], 0x4A3222, 0x9A6AE0, 'R'],  // 2 red
  [-0.35, 1.38, faceTo(0.1, -1), 0x3B6FB8, SKIN[2], 0x2A1E16, 0x3B8FE0, 'R'], // 3 red
  [0.75, 1.38, faceTo(0, -1), 0x7A4FA0, SKIN[3], 0x9A9FA6, 0xE8508A, 23],     // 4 one number
  [3.0, -1.3, faceTo(-0.3, 1), 0x23315E, SKIN[4], 0x6B4A2E, 0x5AD0E0, 'R'],   // 5 red
  [1.95, 1.4, faceTo(-0.1, -1), 0xE0A23A, SKIN[1], 0x2A1E16, 0xF2F2F2, 31],   // 6 one number
  [-1.25, 1.36, faceTo(0.3, -1), 0x4C9A62, SKIN[3], 0x8A3A22, 0xFF8A3A, 'R'], // 7 red
];
const players = PL.map(([x, z, f, top, skin, hair, chip, bet], i) => { const g = figure(i === 0 ? { robe: top, skin, hat: 0x16161C, shirt: 0x16161C, tie: 0xC8423A } : { robe: top, skin, short: hair, s: 0.97 + (i % 3) * 0.03 }); g.position.set(x, 0, z); g.rotation.y = f; g.userData.home = [x, z, f]; g.userData.ph = i * 1.37; g.userData.bet = bet; return g; });
const STR = players[0];
const croupier = figure({ robe: 0x1C1C22, skin: SKIN[1], short: 0x1C1C22, shirt: 0xFFFFFF, tie: 0x8A1C1C }); croupier.position.set(-2.85, 0, -0.15); croupier.rotation.y = faceTo(1, 0);
// you: amber top, a ring at your feet, a phone in your hand; on the near side, across the table from the stranger
const YOU0 = [3.05, 0.3];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.14 });
const youG = figure({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, s: 1.0 }); youG.userData.body.material = YOU_MAT; youG.position.set(YOU0[0], 0, YOU0[1]); const youFace = faceTo(-1, -0.12); youG.rotation.y = youFace;
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.66, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false })); youRing.position.set(YOU0[0], 0.03, YOU0[1]); scene.add(youRing);
const phone = new THREE.Group(); { const b = new GB(); b.box(0.05, 0.3, 0.16, 0x22262E, 0, 0, 0); phone.add(b.mesh()); const s = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.25, 0.13), new THREE.MeshBasicMaterial({ color: 0x8FDCFF, toneMapped: false })); s.position.x = 0.028; phone.add(s); }
phone.position.set(0.08, -0.6, 0); phone.rotation.z = -1.2; youG.userData.arm.add(phone);
const phoneGlow = glowSprite(0.5, 0xFFC84A);
// onlookers: a few on frame 0, and twelve more who hurry in at 1.5 s (the crowd doubles); more round the other tables and the slots
const CG = crowdGeos(); const LOOK = [];
{ const lr = rng(10511); const tops = [0x3B6FB8, 0xC8423A, 0x2FA39A, 0x7A4FA0, 0xE8E2D0, 0x23315E, 0xE0A23A, 0x4C9A62, 0xD94F70, 0x9A9FA6];
  const ring = [[0.1, 2.35], [1.3, -2.5], [-1.1, 2.35], [2.5, -2.4], [-3.6, -1.25], [-3.85, -0.35], [-3.75, 0.55], [-3.45, 1.35], [0.15, -1.9], [1.4, -1.95], [-1.0, -1.95], [2.45, -1.95], [0.2, 1.9], [1.35, 1.95], [2.55, 1.85], [-0.55, 1.95]];
  ring.forEach(([x, z], k) => { const arr = k >= 4; const sx = z > 0 ? 1 : -1; LOOK.push({ x, z, f: Math.atan2(z, -x) + Math.PI * 0, top: tops[k % tops.length], skin: SKIN[Math.floor(lr() * 5)], hair: HAIRS[Math.floor(lr() * 6)], ph: lr() * 6, from: arr ? (x < -3 ? [x - 3.5 - lr(), z + (lr() - 0.5) * 2] : [x + (lr() - 0.5) * 2.0, z + sx * (3.0 + lr() * 1.2)]) : null, t0: T.beat2 + (k - 4) * 0.06, near: 1 }); });
  for (const [cx, cz] of TABLES2) for (let k = 0; k < 6; k++) { const side = k < 3 ? 1 : -1, x = cx - 1.0 + (k % 3) * 1.1, z = cz + side * 1.25; LOOK.push({ x, z, f: faceTo(0, -side), top: tops[(k + 3) % tops.length], skin: SKIN[Math.floor(lr() * 5)], hair: HAIRS[Math.floor(lr() * 6)], ph: lr() * 6 }); }
  for (const [x, z, f] of [[-15.4, -8, faceTo(-1, 0)], [-15.4, -4.2, faceTo(-1, 0)], [15.4, -9.2, faceTo(1, 0)], [15.4, 8.2, faceTo(1, 0)], [-15.4, 9.5, faceTo(-1, 0)], [15.4, -4.5, faceTo(1, 0)], [15.4, 3.5, faceTo(1, 0)]]) LOOK.push({ x, z, f, top: tops[LOOK.length % tops.length], skin: SKIN[Math.floor(lr() * 5)], hair: HAIRS[Math.floor(lr() * 6)], ph: lr() * 6 }); }
for (const p of LOOK) if (p.near) p.f = Math.atan2(p.z - 0, -(p.x - 0.4)) + Math.PI;        // face the table's middle
const lkB = new THREE.InstancedMesh(CG.body, new THREE.MeshLambertMaterial({ vertexColors: true }), LOOK.length), lkH = new THREE.InstancedMesh(CG.head, new THREE.MeshLambertMaterial({ vertexColors: true }), LOOK.length), lkR = new THREE.InstancedMesh(CG.hair, new THREE.MeshLambertMaterial({ vertexColors: true }), LOOK.length);
{ const c = new THREE.Color(); LOOK.forEach((p, i) => { lkB.setColorAt(i, c.set(p.top)); lkH.setColorAt(i, c.set(p.skin)); lkR.setColorAt(i, c.set(p.hair)); }); }
for (const m of [lkB, lkH, lkR]) { m.frustumCulled = false; m.castShadow = true; scene.add(m); }
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _p4 = new THREE.Vector3(), _s4 = new THREE.Vector3(), _ax = new THREE.Vector3(0, 1, 0);
const FLASH = [];
{ const fr = rng(10533); const near = LOOK.filter(p => p.near); for (let k = 0; k < 34; k++) { const p = near[Math.floor(fr() * near.length)]; const sp = glowSprite(1.3, 0xFFFFFF); sp.position.set(p.x + (fr() - 0.5) * 0.3, 1.95 + fr() * 0.3, p.z + (fr() - 0.5) * 0.3); FLASH.push({ sp, t: k < 16 ? T.beat2 + 0.38 + k * 0.03 : T.beat2 + 0.9 + fr() * (T.land - T.beat2 - 0.7), p }); } }
const cheerAt = t => Math.max(win(t, T.land + 0.15, T.b3 + 0.3, 0.15, 0.5), 0);
function updateLookers(t) {
  const ch = cheerAt(t);
  LOOK.forEach((p, i) => { let x = p.x, z = p.z, walk = 0;
    if (p.from) { const u = seg(t, p.t0, p.t0 + 0.9); x = lerp(p.from[0], p.x, eo(u)); z = lerp(p.from[1], p.z, eo(u)); walk = u > 0 && u < 1 ? 1 : 0; }
    const lean = p.near ? 0.06 * win(t, T.beat2, T.land, 0.4, 0.3) : 0;
    const bob = 0.015 * Math.sin(t * 1.7 + p.ph) + walk * Math.abs(Math.sin(t * 11 + p.ph)) * 0.07 + (p.near ? Math.max(0, Math.sin(t * 8 + p.ph)) * 0.16 * ch : 0);
    const f = p.from && walk ? Math.atan2(-(p.z - p.from[1]), p.x - p.from[0]) : p.f;
    _q4.setFromAxisAngle(_ax, f + 0.12 * Math.sin(t * 0.5 + p.ph)); _s4.setScalar(1);
    _p4.set(x + Math.cos(f) * lean, bob, z - Math.sin(f) * lean); _m4.compose(_p4, _q4, _s4); lkB.setMatrixAt(i, _m4);
    _p4.set(x + Math.cos(f) * lean * 1.6, 1.43 + bob, z - Math.sin(f) * lean * 1.6); _m4.compose(_p4, _q4, _s4); lkH.setMatrixAt(i, _m4); lkR.setMatrixAt(i, _m4); });
  for (const m of [lkB, lkH, lkR]) m.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── chips: the stranger's tower onto 17, everyone else's bets, the bank, the thirty-five stacks of his win
const CHIP = []; const CHR = rng(10506);
const BANK = [-1.0, TY, -0.55];
const pile = k => TY + 0.012 + k * 0.024;
const spotNear = (x, z) => [Math.max(FX0 + 0.14, Math.min(FX1 - 0.12, x > 2.6 ? FX1 - 0.14 : x)), z > 0.5 ? FZ1 - 0.1 : z < -0.5 ? FZ0 + 0.1 : Math.max(FZ0 + 0.1, Math.min(FZ1 - 0.1, z))];
const STR0 = spotNear(PL[0][0], PL[0][1]);
const NT = 22;                                                                         // the stranger's tower
for (let k = 0; k < NT; k++) CHIP.push({ col: 0x6A3FB0, kind: 'slide', x0: STR0[0], z0: STR0[1], y0: pile(k), x1: SPOT17[0], z1: SPOT17[2], y1: pile(k), tb: T.slide0, te: T.slide1, back: T.pay0 + 0.1 });
// the other players: a small stack each, and their bet (red: on RED; one number: on that number), raked when 17 comes in
PL.forEach(([x, z, , , , , col, bet], pi) => { if (pi === 0) return; const [sx, sz] = spotNear(x, z);
  for (let k = 0; k < 5; k++) CHIP.push({ col, kind: 'stack', x0: sx, z0: sz, y0: pile(k), night: pi });
  const tgt = bet === 'R' ? [REDSPOT[0] + (pi % 3 - 1) * 0.09, REDSPOT[2] + (pi % 2 - 0.5) * 0.08] : (() => { const p = fp(...cellOf(bet)); return [p[0], p[2]]; })();
  for (let k = 0; k < 3; k++) CHIP.push({ col, kind: 'bet', x0: tgt[0], z0: tgt[1], y0: pile(k), rake: T.rake + 0.07 * pi }); });
for (let k = 0; k < 16; k++) CHIP.push({ col: [0xE8508A, 0x3B8FE0, 0xF2F2F2, 0x2FC46A][k % 4], kind: 'stack', x0: BANK[0] + (k % 4) * 0.15 - 0.2, z0: BANK[2] - 0.08, y0: pile(Math.floor(k / 4)) });
// the win: 35 stacks (one for each time his bet is paid), from the bank to a fan in front of him
const PAY = [];
for (let s = 0; s < 35; s++) { const c = s % 7, r = Math.floor(s / 7), tx = PL[0][0] - 0.66 + c * 0.22, tz = -0.6 + r * 0.17;
  for (let k = 0; k < 5; k++) PAY.push(CHIP.push({ col: 0x6A3FB0, kind: 'pay', x0: BANK[0], z0: BANK[2], y0: pile(k), x1: tx, z1: tz, y1: pile(k), tb: T.pay0 + s * T.payDt, s }) - 1); }
const chips = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.07, 0.022, 14), new THREE.MeshLambertMaterial({ vertexColors: false }), CHIP.length);
{ const c = new THREE.Color(); CHIP.forEach((ch, i) => chips.setColorAt(i, c.set(ch.col))); } chips.castShadow = true; chips.frustumCulled = false; scene.add(chips);
function chipPos(ch, t) {
  if (ch.kind === 'stack') return [ch.x0, ch.y0, ch.z0, 1];
  if (ch.kind === 'slide') {                                                         // onto 17, then joins his winnings; he takes them all at the end
    const u = eio(seg(t, ch.tb, ch.te)); let p = [lerp(ch.x0, ch.x1, u), ch.y0 + Math.sin(Math.PI * u) * 0.05, lerp(ch.z0, ch.z1, u), 1];
    if (t > ch.back) { const v = eio(seg(t, ch.back, ch.back + 0.5)); p = [lerp(p[0], PL[0][0] + 0.7, v), p[1], lerp(p[2], -0.6, v), 1]; }
    if (t > T.leave) p[3] = 1 - seg(t, T.leave + 0.2, T.leave + 0.6);
    return p; }
  if (ch.kind === 'bet') { if (t < ch.rake) return [ch.x0, ch.y0, ch.z0, 1]; const v = eio(seg(t, ch.rake, ch.rake + 0.6)); return [lerp(ch.x0, BANK[0], v), ch.y0 + Math.sin(Math.PI * v) * 0.06, lerp(ch.z0, BANK[2], v), 1 - seg(t, ch.rake + 0.45, ch.rake + 0.6)]; }
  if (ch.kind === 'pay') { if (t < ch.tb) return [ch.x0, ch.y0, ch.z0, 0];
    const u = eio(seg(t, ch.tb, ch.tb + 0.38)); let p = [lerp(ch.x0, ch.x1, u), lerp(ch.y0, ch.y1, u) + Math.sin(Math.PI * u) * 0.14, lerp(ch.z0, ch.z1, u), Math.min(1, seg(t, ch.tb, ch.tb + 0.06) + 0.0001)];
    if (t > T.leave) p[3] = 1 - seg(t, T.leave + 0.1 + (ch.s % 7) * 0.03, T.leave + 0.5 + (ch.s % 7) * 0.03);
    return p; }
  return [ch.x0, ch.y0, ch.z0, 1];
}
function updateChips(t) {
  for (let i = 0; i < CHIP.length; i++) { const p = chipPos(CHIP[i], t); _p4.set(p[0], p[1], p[2]); _s4.setScalar(Math.max(0.0001, p[3])); _m4.compose(_p4, _q4.identity(), _s4); chips.setMatrixAt(i, _m4); }
  chips.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── data for the board (display copies of the exact sums in odds.py)
// one night at this table: 4 bet red, 4 bet one number each, one chip a spin, 100 spins (a seeded night in which, as in about
// 9 nights in 10, a one-number player ends on top and another at the bottom)
const NIGHT = (() => { for (let seed = 1; seed < 400; seed++) { const r = rng(10500 + seed), nums = [17, 8, 23, 31], tr = [[0], [0], [0], [0], [0], [0], [0], [0]];
    for (let s = 0; s < 100; s++) { const x = Math.floor(r() * 37); for (let i = 0; i < 4; i++) tr[i].push(tr[i][s] + (REDN.has(x) ? 1 : -1)); for (let j = 0; j < 4; j++) tr[4 + j].push(tr[4 + j][s] + (x === nums[j] ? 35 : -1)); }
    const fin = tr.map(a => a[100]), mx = Math.max(...fin), mn = Math.min(...fin), it = fin.indexOf(mx), ib = fin.indexOf(mn);
    if (it >= 5 && ib >= 5 && fin.filter(v => v === mx).length === 1 && fin.filter(v => v === mn).length === 1 && mx >= 30 && mx <= 60 && mn <= -40 && Math.max(...fin.slice(0, 4)) < 12) return { tr, fin, it, ib, seed }; }
  return null; })();
// 37 spins of one chip: one number (36 lost, one win of 35) against red (18 won, 19 lost); both end one chip down
const RED37 = (() => { const r = rng(10537), a = Array.from({ length: 37 }, (_, i) => i < 18 ? 1 : -1); for (let i = 36; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
const WIN37 = 23;
// a hundred example traders, coin-flip trades of 2% for or against, 20 trades: half at 2x, half at 20x. Each group drawn at the
// quantiles of Binomial(20, 1/2), so the shares are the exact ones (odds.py): 37 of 50 at 20x lost more than half, 7 ended ahead.
const KQ = (() => { const P = k => { let s = 0, c = 1; for (let j = 0; j <= k; j++) { s += c; c = c * (20 - j) / (j + 1); } return s / Math.pow(2, 20); }; const out = []; for (let i = 0; i < 50; i++) { const q = (i + 0.5) / 50; let k = 0; while (P(k) < q) k++; out.push(k); } return out; })();
const TRD = (() => { const r = rng(10520), a = []; for (let i = 0; i < 50; i++) { a.push({ L: 2, k: KQ[i] }); a.push({ L: 20, k: KQ[i] }); }
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  a.forEach((d, i) => { d.end = Math.pow(1 + d.L * 0.02, d.k) * Math.pow(1 - d.L * 0.02, 20 - d.k); d.i = i; }); return a; })();
const RANK = TRD.slice().sort((p, q) => q.end - p.end);
const NMAP = [2, 3, 5, 7, 0, 1, 4, 6];                                                   // night index (4 red, then 17, 8, 23, 31) -> player at the table
const fmtPct = v => { const p = Math.round((v - 1) * 100); return (p > 0 ? '+' : p < 0 ? '−' : '') + Math.abs(p).toLocaleString('en-US') + '%'; };

// ───────────────────────── the board's pictures
const GOLD = '#FFC84A', AMB = '#F7A600', WHITE = '#FFFDF5', DIM = 'rgba(255,253,245,.58)', GRN = '#3BE08E', RED = '#FF5A4E', BGC = '#0C1222', GREY = '#9AA3B5', PURP = '#9B6BFF', BLUE = '#5AA8FF';
const LEAD = [['#1', '+3,500%', 1], ['#2', '+860%', 0], ['#3', '+410%', 0], ['#4', '+260%', 0], ['#5', '+120%', 0], ['#6', '+85%', 0]];
function leader(g, w, n, t, tIn, stampT, copyT) {
  for (let i = 0; i < n; i++) { const a = seg(t, tIn + i * 0.07, tIn + i * 0.07 + 0.2); if (a <= 0) continue; const y = 190 + i * 120, top = i === 0;
    g.globalAlpha = a; g.fillStyle = top ? 'rgba(155,107,255,.28)' : 'rgba(255,255,255,.07)'; rr(g, 40, y + (1 - eo(a)) * 24, w - 80, 100, 20); g.fill();
    if (top) { g.strokeStyle = PURP; g.lineWidth = 4; g.stroke(); }
    ctext(g, LEAD[i][0], 80, y + 50, '900 40px JBM', top ? GOLD : DIM, 'left');
    g.fillStyle = top ? PURP : 'rgba(200,210,230,.5)'; g.beginPath(); g.arc(200, y + 50, 30, 0, 7); g.fill(); ctext(g, top ? '★' : '•', 200, y + 52, '900 34px Figtree', top ? '#1C1300' : '#0C1222');
    ctext(g, LEAD[i][1], 250, y + 50, '900 46px JBM', GRN, 'left');
    const pul = top && copyT != null ? 1 + 0.07 * Math.sin(t * 10) * seg(t, copyT, copyT + 0.2) : 1; g.save(); g.translate(w - 150, y + 50); g.scale(pul, pul);
    g.fillStyle = top ? AMB : 'rgba(247,166,0,.35)'; rr(g, -78, -30, 156, 60, 30); g.fill(); ctext(g, 'COPY', 0, 2, '900 32px Figtree', '#1C1300'); g.restore(); g.globalAlpha = 1; }
  if (stampT != null) { const q = seg(t, stampT, stampT + 0.25); if (q > 0) { g.save(); g.translate(w / 2 + 60, 250); g.rotate(-0.12); g.scale(0.6 + 0.4 * back(q), 0.6 + 0.4 * back(q)); g.globalAlpha = q; g.strokeStyle = RED; g.lineWidth = 8; rr(g, -150, -56, 300, 112, 18); g.stroke(); ctext(g, 'PROOF?', 0, 4, '900 66px Figtree', RED); g.restore(); g.globalAlpha = 1; } }
}
function tiles37(g, x0, y0, cells, show, cw = 44, ch = 44, gap = 6, perRow = 13) {
  cells.forEach((c, i) => { const a = seg(show, i / 37, i / 37 + 0.12); if (a <= 0) return; const x = x0 + (i % perRow) * (cw + gap), y = y0 + Math.floor(i / perRow) * (ch + gap);
    g.globalAlpha = a; g.fillStyle = c.col; rr(g, x, y, cw, ch, 8); g.fill(); if (c.lab) ctext(g, c.lab, x + cw / 2, y + ch / 2 + 1, '900 22px JBM', '#1C1300'); g.globalAlpha = 1; });
}
function drawBoard(t) {
  const g = BD.g, w = 768, h = 1024;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  g.fillStyle = BGC; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,225,160,.35)'; g.lineWidth = 4; rr(g, 14, 14, w - 28, h - 28, 26); g.stroke();
  const ph = t < T.why ? 0 : t < T.b6 ? 1 : t < T.b7 ? 2 : t < T.rehook ? 3 : t < T.b10 ? 4 : t < T.b11 ? 5 : t < T.b12 ? 6 : t < T.b13 ? 7 : 8;
  if (ph === 0) {                                                                   // the turn: a list of top traders, the #1 row is his colour
    ctext(g, 'TOP TRADERS', w / 2, 84, '800 52px Figtree', GOLD); ctext(g, 'sorted by profit · an example', w / 2, 138, '600 32px Inter', DIM);
    leader(g, w, 4, t, T.rise + 0.25, null, T.copy3);
    const q = seg(t, T.copy3, T.copy3 + 0.3); if (q > 0) { g.globalAlpha = q; ctext(g, 'copy the top?', w / 2, 760, '800 46px Figtree', AMB); g.globalAlpha = 1; }
    return;
  }
  if (ph === 1) {                                                                   // every bet loses one chip in 37 on average
    ctext(g, 'EVERY BET · 37 SPINS', w / 2, 78, '800 46px Figtree', GOLD); ctext(g, 'one chip a spin', w / 2, 128, '600 30px Inter', DIM);
    const s1 = seg(t, T.every5, T.same5 + 0.1), s2 = seg(t, T.loses5, T.average + 0.1);
    ctext(g, 'ONE NUMBER', 52, 196, '900 38px Figtree', PURP, 'left'); ctext(g, 'pays 35', w - 52, 196, '700 30px Inter', DIM, 'right');
    tiles37(g, 52, 226, Array.from({ length: 37 }, (_, i) => i === WIN37 ? { col: GOLD, lab: '35' } : { col: '#6B2E3A' }), s1);
    ctext(g, 'RED', 52, 470, '900 38px Figtree', '#FF6B5B', 'left'); ctext(g, 'pays 1', w - 52, 470, '700 30px Inter', DIM, 'right');
    tiles37(g, 52, 500, RED37.map(v => ({ col: v > 0 ? GRN : '#6B2E3A' })), s2);
    const e = seg(t, T.same5 - 0.05, T.same5 + 0.3), pul = 1 + 0.08 * win(t, T.same5, T.same5 + 0.5, 0.05, 0.3);
    if (e > 0) { g.globalAlpha = e; ctext(g, '35 won · 36 lost', 52, 400, '700 30px Inter', WHITE, 'left'); ctext(g, '18 won · 19 lost', 52, 674, '700 30px Inter', WHITE, 'left');
      for (const y of [400, 674]) { g.save(); g.translate(w - 110, y); g.scale(pul, pul); g.fillStyle = RED; rr(g, -66, -36, 132, 72, 18); g.fill(); ctext(g, '−1', 0, 2, '900 50px JBM', '#FFFFFF'); g.restore(); } g.globalAlpha = 1; }
    const q = seg(t, T.one5 - 0.05, T.one5 + 0.3); if (q > 0) { g.globalAlpha = q; g.fillStyle = 'rgba(255,255,255,.08)'; rr(g, 60, 750, w - 120, 180, 28); g.fill(); ctext(g, 'on average, every bet', w / 2, 792, '700 34px Inter', DIM); const s = 1 + 0.08 * win(t, T.ts, T.ts + 0.5, 0.05, 0.3); g.save(); g.translate(w / 2, 868); g.scale(s, s); ctext(g, '−1 chip in 37', 0, 0, '900 72px JBM', GOLD); g.restore(); g.globalAlpha = 1; }
    return;
  }
  if (ph === 2) {                                                                   // the same average, a bigger swing
    ctext(g, 'SAME AVERAGE', w / 2, 78, '800 50px Figtree', GOLD); ctext(g, 'chips won or lost, spin by spin', w / 2, 128, '600 30px Inter', DIM);
    const X0 = 70, X1 = w - 50, Y0 = 830, Y1 = 200, ymin = -26, ymax = 14, yf = v => Y0 - (Y0 - Y1) * (v - ymin) / (ymax - ymin), xf = k => X0 + (X1 - X0) * k / 37;
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(X0, Y1); g.lineTo(X0, Y0); g.stroke();
    g.setLineDash([12, 10]); g.strokeStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.moveTo(X0, yf(0)); g.lineTo(X1, yf(0)); g.stroke(); g.setLineDash([]);
    ctext(g, 'even', X0 + 8, yf(0) - 22, '700 26px Inter', DIM, 'left');
    const K = Math.floor(37 * seg(t, T.b6 + 0.05, T.harder + 0.2));
    const line = (vals, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let k = 0; k <= K; k++) { const x = xf(k), y = yf(vals[k]); if (k) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); };
    const red = [0], one = [0]; for (let k = 0; k < 37; k++) { red.push(red[k] + RED37[k]); one.push(one[k] + (k === WIN37 ? 35 : -1)); }
    line(red, '#FF6B5B', 7); line(one, PURP, 9);
    if (K >= 37) { ctext(g, '−1', xf(37) - 6, yf(-1) + 34, '900 40px JBM', WHITE, 'right'); }
    ctext(g, 'RED', 90, 905, '900 34px Figtree', '#FF6B5B', 'left'); ctext(g, 'ONE NUMBER', 260, 905, '900 34px Figtree', PURP, 'left');
    const sw = win(t, T.swung6 - 0.05, DUR, 0.2, 0.1); if (sw > 0 && K > WIN37) { g.globalAlpha = sw; ctext(g, 'bigger swing ↕', xf(WIN37) - 10, yf(12) - 4, '900 38px Figtree', GOLD, 'right'); g.globalAlpha = 1; }
    return;
  }
  if (ph === 3) {                                                                   // one night at this table: the biggest winner, then the biggest loser
    ctext(g, 'ONE NIGHT · 100 SPINS', w / 2 - 30, 78, '800 46px Figtree', GOLD); if (t < T.nine - 0.05) ctext(g, 'this table: 4 bet red, 4 bet one number', w / 2, 136, '600 28px Inter', DIM);
    const prog = seg(t, T.night0, T.night1), K = Math.min(100, Math.floor(100 * prog)), N = NIGHT;
    // the clock
    { const cx = 668, cy = 92, R = 44, hr = clockH(t); g.fillStyle = '#FFF8EA'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 5; g.stroke();
      const ha = hr / 12 * Math.PI * 2, ma = (hr % 1) * Math.PI * 2; g.strokeStyle = '#1C1C22'; g.lineCap = 'round'; g.lineWidth = 6; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ha) * 24, cy - Math.cos(ha) * 24); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ma) * 36, cy - Math.cos(ma) * 36); g.stroke(); g.lineCap = 'butt'; }
    const Y0 = 560, sc = 3.7;                                                          // the zero line; px per chip
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(40, Y0); g.lineTo(w - 40, Y0); g.stroke(); ctext(g, 'even', 46, Y0 - 18, '700 24px Inter', DIM, 'left');
    const order = [0, 1, 2, 3, 4, 5, 6, 7];
    order.forEach((pi, k) => { const v = N ? N.tr[pi][K] : 0, x = 74 + k * 82, isOne = pi >= 4, col = isOne ? PURP : '#FF6B5B';
      const hgt = Math.max(-62, Math.min(64, v)) * sc; g.fillStyle = col; if (hgt >= 0) g.fillRect(x, Y0 - hgt, 60, Math.max(3, hgt)); else g.fillRect(x, Y0, 60, -hgt);
      ctext(g, (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v), x + 30, hgt >= 0 ? Y0 - hgt - 22 : Y0 - hgt + 24, '800 24px JBM', WHITE);
      ctext(g, isOne ? '#' : '◆', x + 30, 852, '900 30px Figtree', col); });
    ctext(g, '◆ red    # one number', w / 2, 890, '700 28px Inter', DIM);
    if (N && K >= 100) {
      const kt = order.indexOf(N.it), kb = order.indexOf(N.ib), xt = 74 + kt * 82 + 30, xb = 74 + kb * 82 + 30;
      const a = seg(t, T.winner - 0.1, T.winner + 0.2); if (a > 0) { g.globalAlpha = a; const yt = Y0 - Math.min(64, N.fin[N.it]) * sc; ctext(g, '👑', xt, yt - 62, '900 40px Figtree', GOLD); ctext(g, 'BIGGEST WINNER', Math.min(w - 150, Math.max(150, xt)), yt - 104, '900 30px Figtree', GOLD); g.globalAlpha = 1; }
      const b = seg(t, T.loser - 0.1, T.loser + 0.2); if (b > 0) { g.globalAlpha = b; const yb = Y0 - Math.max(-64, N.fin[N.ib]) * sc; ctext(g, 'BIGGEST LOSER', Math.min(w - 150, Math.max(150, xb)), yb + 30, '900 28px Figtree', RED); g.globalAlpha = 1; }
      const n9 = seg(t, T.nine - 0.05, T.nine + 0.5), n9b = seg(t, T.loser - 0.05, T.loser + 0.45);
      if (n9 > 0) { for (let i = 0; i < 10; i++) { const x = 96 + i * 64, on = i < 9; g.globalAlpha = seg(n9, i / 10, i / 10 + 0.3); g.fillStyle = on ? PURP : '#FF6B5B'; g.beginPath(); g.arc(x, 150, 21, 0, 7); g.fill(); ctext(g, on ? '#' : '◆', x, 152, '900 24px Figtree', '#0C1222'); } g.globalAlpha = 1; ctext(g, 'top: one number, 9 nights in 10', w / 2, 200, '700 28px Inter', WHITE); }
      if (n9b > 0) { g.globalAlpha = n9b; ctext(g, 'bottom: one number too', w / 2, 930, '800 30px Inter', RED); g.globalAlpha = 1; }
    }
    return;
  }
  if (ph === 4) {                                                                   // rehook: a list sorted by profit looks like proof
    ctext(g, 'TOP TRADERS', w / 2, 84, '800 52px Figtree', GOLD); ctext(g, 'sorted by profit · an example', w / 2, 138, '600 32px Inter', DIM);
    leader(g, w, 6, t, T.rehook + 0.15, T.proof, null);
    return;
  }
  // ph 5-7: a hundred example traders (10 x 10), coin flips, half at 20x; then the ranking; then the 20x who lost more than half
  const gx0 = 74, gy0 = 210, cs = 62;
  const tileXY = i => [gx0 + (i % 10) * cs, gy0 + Math.floor(i / 10) * cs];
  if (ph === 5) {
    ctext(g, '100 TRADERS', w / 2, 82, '800 52px Figtree', GOLD); ctext(g, 'same odds: every trade a coin flip', w / 2, 136, '600 30px Inter', DIM);
    const sh = seg(t, T.hundred - 0.15, T.traders9 > 0 ? T.same10 : T.same10), split = seg(t, T.half10, T.twenty10 + 0.3);
    TRD.forEach((d, i) => { const a = seg(sh, i / 100, i / 100 + 0.2); if (a <= 0) return; const [x, y] = tileXY(i); const is20 = d.L === 20;
      g.globalAlpha = a; g.fillStyle = split > 0 ? (is20 ? `rgba(247,166,0,${(0.35 + 0.65 * split).toFixed(2)})` : `rgba(90,168,255,${(0.35 + 0.65 * split).toFixed(2)})`) : 'rgba(200,210,230,.55)'; rr(g, x, y, cs - 8, cs - 8, 10); g.fill();
      const flip = win(t, T.coin - 0.1, T.half10 + 0.2, 0.15, 0.2); if (flip > 0) { const sq = Math.abs(Math.cos(t * 9 + i * 0.7)); g.fillStyle = 'rgba(255,214,90,.95)'; g.beginPath(); g.ellipse(x + (cs - 8) / 2, y + (cs - 8) / 2, 15, 15 * sq + 1, 0, 0, 7); g.fill(); }
      if (split > 0.5) ctext(g, is20 ? '20x' : '2x', x + (cs - 8) / 2, y + (cs - 8) / 2 + 1, '900 20px JBM', '#0C1222');
      g.globalAlpha = 1; });
    const q = seg(t, T.twenty10, T.twenty10 + 0.3); if (q > 0) { g.globalAlpha = q; g.fillStyle = BLUE; rr(g, 110, 834, 240, 64, 32); g.fill(); ctext(g, '50 at 2x', 230, 867, '900 32px Figtree', '#0C1222'); g.fillStyle = AMB; rr(g, 418, 834, 240, 64, 32); g.fill(); ctext(g, '50 at 20x', 538, 867, '900 32px Figtree', '#0C1222'); g.globalAlpha = 1; }
    ctext(g, '20 trades each · no fees', w / 2, 922, '600 26px Inter', DIM);
    return;
  }
  if (ph === 6) {                                                                   // sorted by profit: who tops the list
    ctext(g, 'SORTED BY PROFIT', w / 2, 82, '800 50px Figtree', GOLD); ctext(g, 'after one month', w / 2, 136, '600 30px Inter', DIM);
    const so = eio(seg(t, T.b11, T.tt11 + 0.4));
    for (let r = 0; r < 10; r++) { const d = RANK[r]; const a = seg(so, r / 14, r / 14 + 0.35); if (a <= 0) continue; const y = 172 + r * 67, is20 = d.L === 20;
      g.globalAlpha = a; g.fillStyle = r === 0 ? 'rgba(247,166,0,.24)' : 'rgba(255,255,255,.06)'; rr(g, 40, y, w - 80, 58, 14); g.fill();
      ctext(g, '#' + (r + 1), 74, y + 32, '900 30px JBM', r === 0 ? GOLD : DIM, 'left');
      g.fillStyle = is20 ? AMB : BLUE; rr(g, 150, y + 12, 86, 38, 19); g.fill(); ctext(g, is20 ? '20x' : '2x', 193, y + 32, '900 24px JBM', '#0C1222');
      const bw = Math.min(330, Math.max(8, Math.log(d.end) / Math.log(13) * 330)); g.fillStyle = GRN; rr(g, 256, y + 18, bw * eo(a), 26, 8); g.fill();
      ctext(g, fmtPct(d.end), w - 60, y + 32, '900 30px JBM', d.end >= 1 ? GRN : RED, 'right'); g.globalAlpha = 1; }
    const cr = seg(t, T.tops - 0.05, T.tops + 0.25); if (cr > 0) { g.globalAlpha = cr; ctext(g, '👑', 128, 172 + 30, '900 34px Figtree', GOLD); g.globalAlpha = 1; }
    const q = seg(t, T.almost - 0.05, T.almost + 0.3); if (q > 0) { g.globalAlpha = q; g.fillStyle = 'rgba(247,166,0,.16)'; rr(g, 60, 852, w - 120, 76, 24); g.fill(); ctext(g, 'top spot: 20x in 99.9% of months', w / 2, 891, '800 32px Figtree', AMB); g.globalAlpha = 1; }
    return;
  }
  if (ph === 7) {                                                                   // three in four of the 20x lost more than half
    ctext(g, 'THE 50 AT 20x', w / 2, 82, '800 52px Figtree', GOLD); ctext(g, 'after one month', w / 2, 136, '600 30px Inter', DIM);
    const s20 = TRD.filter(d => d.L === 20).sort((p, q) => q.end - p.end);
    const fall = seg(t, T.lost12 - 0.25, T.half12 + 0.35);
    s20.forEach((d, i) => { const x = gx0 + (i % 10) * cs, y = gy0 + Math.floor(i / 10) * cs, lost = d.end < 0.5, j = (49 - i) / 50;
      const f = lost ? seg(fall, j * 0.7, j * 0.7 + 0.3) : 0;
      g.fillStyle = lost ? (f > 0.5 ? '#5A1E26' : AMB) : d.end >= 1 ? GRN : AMB; rr(g, x, y + f * 10, cs - 8, cs - 8, 10); g.fill();
      if (i === 0) ctext(g, '👑', x + (cs - 8) / 2, y + (cs - 8) / 2 + 2, '900 26px Figtree', '#0C1222'); else if (lost && f > 0.5) ctext(g, '−', x + (cs - 8) / 2, y + (cs - 8) / 2 + 12, '900 30px JBM', 'rgba(255,120,110,.9)'); });
    const q = seg(t, T.three - 0.05, T.four + 0.2); if (q > 0) { g.globalAlpha = q; const s = 1 + 0.06 * win(t, T.four, T.four + 0.4, 0.05, 0.3); g.save(); g.translate(w / 2, 600); g.scale(s, s); ctext(g, '3 in 4', 0, 0, '900 92px JBM', RED); g.restore(); g.globalAlpha = 1; }
    const q2 = seg(t, T.lost12, T.half12 + 0.2); if (q2 > 0) { g.globalAlpha = q2; ctext(g, 'lost more than half', w / 2, 690, '800 40px Figtree', WHITE); g.globalAlpha = 1; }
    ctext(g, '37 of 50 lost over half · 7 ended ahead', w / 2, 918, '600 26px Inter', DIM);
    return;
  }
  // ph 8: one lucky spin, one lucky month
  ctext(g, 'ONE LUCKY…', w / 2, 84, '800 52px Figtree', GOLD);
  const p1 = seg(t, T.spin13 - 0.25, T.spin13 + 0.1), p2 = seg(t, T.month - 0.25, T.month + 0.1);
  const panel = (y, a, who, big, col, sub) => { if (a <= 0) return; g.globalAlpha = a; g.fillStyle = 'rgba(255,255,255,.07)'; rr(g, 40, y, w - 80, 360, 26); g.fill(); ctext(g, who, 80, y + 64, '900 52px Figtree', col, 'left'); ctext(g, big, 80, y + 196, '900 120px JBM', GRN, 'left'); ctext(g, sub, 80, y + 300, '700 32px Inter', DIM, 'left'); g.globalAlpha = 1; };
  panel(150, p1, 'SPIN', '+35x', PURP, 'all on one number · 1 in 37');
  panel(560, p2, 'MONTH', fmtPct(RANK[0].end), AMB, 'all at 20x · 3 in 4 lost half');
}

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame)
const WH = (d = 3.4, az = 92, el = 64, dn = 1) => ({ tg: [WX, TY + 0.1, 0], d, az, el, dn });
const STRP = [PL[0][0], 1.25, PL[0][1]];
const BS = (dz = 0, d = 15.6, az = 90, el = 5, dy = 0.4) => ({ tg: [BX, BYC + dy, dz], d, az, el, dn: 2.0 });     // the board, framed under the captions
const CAM = [
  { t: 0, tg: [0.35, 0.9, -0.05], d: 10.6, az: 90, el: 37, dn: 0.0 },                            // frame 0: down the table over you: the wheel, the stranger's tower sliding, everyone
  { t: T.beat2, tg: [0.3, 0.9, -0.08], d: 10.2, az: 89, el: 36, dn: 0.1 },
  { t: T.beat2 + 0.45, tg: [0.1, 0.9, -0.15], d: 13.0, az: 80, el: 48, dn: 0.5, mv: 3 },          // the crowd doubles round the table, phones flash
  { t: T.one1 - 0.1, tg: [0.2, 0.9, -0.2], d: 12.2, az: 76, el: 47, dn: 0.5 },
  { t: T.number1 + 0.15, tg: [SPOT17[0], TY + 0.15, SPOT17[2]], d: 3.1, az: 55, el: 38, dn: 0.5, mv: 3 },    // "one number": 17 under his chips
  { t: T.b2, tg: [SPOT17[0] - 0.1, TY + 0.15, SPOT17[2]], d: 2.9, az: 50, el: 40, dn: 0.5 },
  { t: T.ball2 + 0.2, ...WH(3.2, 100, 66, 0.8), mv: 3 },                                         // "the ball drops in": the wheel from above
  { t: T.he2 - 0.3, ...WH(2.9, 110, 70, 0.8) },
  { t: T.wins2 + 0.45, tg: [PL[0][0] - 0.1, 1.15, -0.75], d: 4.6, az: 34, el: 22, dn: 1.5, mv: 1 },   // he wins: the stacks slide to him
  { t: T.bet2 + 0.2, tg: [PL[0][0] - 0.2, 1.25, -0.8], d: 4.2, az: 26, el: 20, dn: 1.5 },
  { t: T.thats + 0.3, ...BS(0, 17.7, 92), mv: 3 },                                               // the turn: the board rises behind the croupier, a list of top traders
  { t: T.traders3 - 0.15, ...BS(0, 17.3, 90) },
  { t: T.traders3 + 0.6, tg: [YOU0[0] - 1.3, 1.75, YOU0[1] + 0.05], d: 3.0, az: 84, el: 9, dn: 1.6, mv: 1 },     // over your shoulder, your phone up: COPY
  { t: T.why - 0.05, tg: [YOU0[0] - 1.4, 1.75, YOU0[1] + 0.05], d: 2.8, az: 86, el: 9, dn: 1.6 },
  { t: T.why + 0.35, tg: [0.0, 0.95, 0.0], d: 7.0, az: 90, el: 72, dn: 0.5, mv: 3 },              // "here's why": the whole table from above
  { t: T.every5 + 0.1, tg: [0.0, 0.95, 0.0], d: 7.6, az: 92, el: 70, dn: 0.5 },
  { t: T.every5 + 0.55, ...BS(0, 17.5, 90), mv: 3 },                                             // every bet: one number and red, 37 spins
  { t: T.one5 - 0.1, ...BS(0, 16.9, 88) },
  { t: T.one5 + 0.3, ...BS(0, 16.3, 87, 5, 0.1), mv: 3 },                                        // −1 chip in 37
  { t: T.b6 - 0.05, ...BS(0, 16.1, 86, 5, 0.1) },
  { t: T.b6 + 0.3, ...BS(0, 16.9, 92), mv: 3 },                                                  // the same average, a bigger swing
  { t: T.harder + 0.1, ...BS(0, 16.3, 94) },
  { t: T.biggest7 + 0.1, ...BS(0.1, 18.3, 84, 6), mv: 3 },                                       // one night at this table
  { t: T.single + 0.3, ...BS(0.1, 17.7, 86, 6) },
  { t: T.nine - 0.05, ...BS(0, 16.9, 89), mv: 3 },                                               // nine nights in ten
  { t: T.b8 - 0.05, ...BS(0, 16.5, 90) },
  { t: T.loser - 0.05, tg: [-0.6, 1.2, 0.2], d: 6.8, az: 62, el: 24, dn: 1.5, mv: 3 },            // the biggest loser at the table: arms down
  { t: T.rehook - 0.05, tg: [-0.6, 1.2, 0.2], d: 6.4, az: 64, el: 24, dn: 1.5 },
  { t: T.sort + 0.15, ...BS(0, 16.5, 90, 1.5), mv: 3 },                                          // rehook: the list, from low
  { t: T.profit + 0.15, ...BS(0, 16.1, 91, 1.5) },
  { t: T.top9 + 0.1, ...BS(0, 16.9, 89), mv: 1 },                                                // proof?
  { t: T.b10 - 0.05, ...BS(0, 16.5, 89) },
  { t: T.hundred + 0.2, ...BS(0, 16.9, 92), mv: 1 },                                             // a hundred traders
  { t: T.half10 - 0.05, ...BS(0, 16.3, 90) },
  { t: T.half10 + 0.25, ...BS(0, 17.1, 87), mv: 3 },                                             // half at 20x
  { t: T.b11 - 0.05, ...BS(0, 16.7, 88) },
  { t: T.tt11 + 0.25, ...BS(0, 16.9, 92), mv: 3 },                                               // the top of the list
  { t: T.almost - 0.05, ...BS(0, 16.5, 90) },
  { t: T.almost + 0.3, ...BS(0, 17.1, 88), mv: 3 },
  { t: T.b12 - 0.05, ...BS(0, 16.7, 87) },
  { t: T.three + 0.15, ...BS(0, 16.7, 92), mv: 3 },                                              // three in four lost more than half
  { t: T.b13 - 0.05, ...BS(0, 16.3, 93) },
  { t: T.never13 + 0.1, tg: STRP, d: 4.4, az: 38, el: 18, dn: 1.4, mv: 3 },                       // one lucky spin: the stranger and his stacks
  { t: T.yet - 0.1, tg: [STRP[0] - 0.1, 1.25, STRP[2]], d: 4.0, az: 30, el: 18, dn: 1.4 },
  { t: T.yet + 0.25, ...BS(0, 17.7, 88), mv: 3 },                                                // one lucky month: the board
  { t: T.b14 - 0.05, ...BS(0, 17.3, 86) },
  { t: T.maybe1 + 1.0, tg: [-0.4, 1.0, 0.0], d: 10.4, az: 80, el: 24, dn: 4.5, mv: 1 },           // the last line: over you, the stranger leaves, the croupier spins again
  { t: DUR + 0.4, tg: [-0.8, 1.0, 0.05], d: 8.9, az: 84, el: 23, dn: 4.5 },                        // a steady push in to the last frame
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
{ const st = document.createElement('style'); st.textContent = `
.score{font:900 64px/1 'Figtree',sans-serif;color:#FFFDF5;letter-spacing:.02em;text-shadow:0 6px 0 #12131C,0 0 30px rgba(5,7,20,.7);white-space:nowrap;}
.score em{font-style:normal;color:#FFC84A;}
.x35{font:900 120px/1 'JBM',monospace;color:#FFC84A;letter-spacing:-4px;text-shadow:0 0 40px rgba(247,166,0,.6),0 7px 0 #12131C;}
.ph{width:300px;box-sizing:border-box;padding:18px 20px 20px;border-radius:30px;background:#10131F;border:5px solid #2A2E3A;box-shadow:0 16px 40px rgba(5,7,20,.6);text-align:left;}
.ph .t{font:700 17px/1 'Inter',sans-serif;letter-spacing:.1em;color:#9AA3B5;}
.ph .r{margin-top:14px;font:800 30px/1 'JBM',monospace;color:#FFFDF5;}
.ph .r b{color:#3BE08E;}
.ph .c{margin-top:16px;text-align:center;font:900 30px/1 'Figtree',sans-serif;color:#1C1300;background:#F7A600;border-radius:999px;padding:12px 0 11px;}
`; document.head.appendChild(st); }
const youTag = mk('tag am', 'you');
const placeChip = mk('chip', TIM.sub || 'a roulette table · midnight');
const strTag = mk('tag lg', 'all on <b>17</b>');
const x35 = mk('x35', '×35');
const turnChip = mk('chip am', 'you pick traders · the same way');
const whyChip = mk('chip', 'single-zero wheel · 37 pockets');
const nightChip = mk('chip', 'this table · 4 on red · 4 on one number');
const loserTag = mk('tag', 'biggest loser');
const rehookChip = mk('chip am', 'sorted by profit · proof?');
const exChip = mk('chip', 'an example · not real traders');
const spinTag = mk('tag lg', 'one lucky <b>spin</b>');
const monthTag = mk('tag am', 'one lucky month');
const copyPill = mk('ph', '<div class="t">TOP TRADER · EXAMPLE</div><div class="r">#1 <b>+3,500%</b></div><div class="c">COPY</div>'); const copyBtn = copyPill.querySelector('.c');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = "Single-zero roulette: every bet averages −1 chip in 37 (Scores and Stats, Brightside). 100 spins a night.\nTraders: an example, coin flips of ±2%, 20 trades, no fees, half 2x, half 20x; odds.py. Not advice.";
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

function updateUI(t) {
  SH = shAt(t); YMIN = SH0 ? 540 + 160 * SH / SH0 : 540;
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  { const q = proj(youG.position.x, 1.75, youG.position.z); q[1] -= 95; putW(youTag, q, Math.max(win(t, -1, T.b2, 0.01, 0.2), win(t, T.thats + 0.2, T.why + 0.2, 0.2, 0.2), win(t, T.sort, T.top9 + 0.1, 0.2, 0.15), win(t, T.yet, T.b14 + 0.6, 0.2, 0.2), win(t, T.maybe1 + 1.2, DUR + 1, 0.3, 0.1)), 1); }
  put(placeChip, W / 2, 472, win(t, 0.4, T.b2 + 0.2, 0.25, 0.2), pop(t, 0.4));
  putW(strTag, proj(STR.position.x, 2.4, STR.position.z), win(t, T.stranger + 0.05, T.b2 - 0.05, 0.2, 0.2), pop(t, T.stranger + 0.05));
  { const p = proj(STR.position.x - 0.1, 2.05, STR.position.z + 0.4); putW(x35, p, win(t, T.tf - 0.05, T.b3 - 0.25, 0.12, 0.2), pop(t, T.tf - 0.05, 0.28) * (1 + 0.08 * win(t, T.tf, T.tf + 0.3, 0.05, 0.2))); }
  put(turnChip, W / 2, 472, win(t, T.pick, T.why - 0.05, 0.2, 0.2), pop(t, T.pick));
  put(whyChip, W / 2, 472, win(t, T.why + 0.3, T.every5 + 1.0, 0.2, 0.2), pop(t, T.why + 0.3));
  { const L = players[NIGHT ? NMAP[NIGHT.ib] : 6]; putW(loserTag, proj(L.position.x, 2.35, L.position.z), win(t, T.loser - 0.05, T.rehook + 0.1, 0.2, 0.2), pop(t, T.loser - 0.05)); }
  put(rehookChip, W / 2, 412, win(t, T.sort, T.b10 + 0.1, 0.18, 0.2), pop(t, T.sort));
  put(exChip, W / 2, 472, win(t, T.hundred, T.b11 + 0.6, 0.25, 0.2), pop(t, T.hundred));
  putW(spinTag, proj(STR.position.x, 2.4, STR.position.z), win(t, T.spin13 - 0.25, T.yet + 0.1, 0.2, 0.2), pop(t, T.spin13 - 0.25));
  { const p = proj(phoneGlow.position.x, phoneGlow.position.y, phoneGlow.position.z); const o = win(t, T.traders3 + 0.4, T.why + 0.1, 0.2, 0.2); place(copyPill, Math.min(860, Math.max(220, p[0] - 190)), Math.min(1380, Math.max(700, p[1] - 120)), p[2] ? o : 0, pop(t, T.traders3 + 0.4)); const q = win(t, T.copy3 - 0.05, T.why + 0.2, 0.08, 0.1); copyBtn.style.transform = `scale(${(1 + 0.12 * q * (0.6 + 0.4 * Math.sin(t * 14))).toFixed(3)})`; copyBtn.style.background = q > 0.5 ? '#FFC84A' : '#F7A600'; }
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 1020, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = lightAt(t);
  scene.fog.color.setRGB(...s.fog);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  chGlow.forEach((sp, i) => { sp.material.opacity = 0.45 + 0.2 * s.glow + 0.04 * Math.sin(t * 3 + i); });

  updateLookers(t);
  FLASH.forEach(f => { const a = win(t, f.t, f.t + 0.12, 0.02, 0.09); f.sp.material.opacity = 0.95 * a; f.sp.visible = a > 0.01; });
  // the wheel, the ball, the highlighted 17
  rotor.rotation.y = -rotA(t);
  const land = seg(t, T.land, T.land + 0.25);
  drawRotor(land * (1 - 0.6 * seg(t, T.b3 + 1, T.b3 + 2)), win(t, T.ts - 0.1, T.b6 + 0.2, 0.15, 0.3));
  { const p = ballAt(t); ballM.position.set(p[0], p[1], p[2]); ballGlow.position.set(p[0], p[1] + 0.01, p[2]); ballGlow.material.opacity = 0.75 * (1 - 0.6 * p[3]); }
  { const hl = Math.max(win(t, T.slide1 - 0.2, T.b2, 0.3, 0.3) * 0.6, land * (1 - seg(t, T.b3 + 1, T.b3 + 2.5))); const k = Math.round(hl * 20); if (k !== feltHl) { feltHl = k; drawFelt(k / 20); } glow17.material.opacity = 0.7 * hl; }
  updateChips(t);
  // the players: the stranger pushes his tower (arm forward), cheers when it comes in, counts his stacks, leaves at the end
  { const push = win(t, T.slide0, T.slide1 + 0.1, 0.1, 0.3), cheer = win(t, T.land + 0.1, T.b3 + 0.6, 0.1, 0.3);
    STR.userData.arm.rotation.z = 0.15 + 1.1 * push; STR.userData.up.visible = cheer > 0.5;
    const lv = seg(t, T.leave, T.leave + 3.2); if (lv > 0) { const x = lerp(PL[0][0], PL[0][0] + 1.4, eio(lv)), z = lerp(PL[0][1], -4.6, eio(lv)); STR.position.set(x, Math.abs(Math.sin(t * 7)) * 0.05 * (lv < 1 ? 1 : 0), z); STR.rotation.y = lv < 1 ? faceTo(1.4, -3.2) : faceTo(0, -1); }
    else { STR.position.set(PL[0][0], cheer > 0.5 ? Math.max(0, Math.sin((t - T.land) * 8)) * 0.14 : 0, PL[0][1]); STR.rotation.y = PL[0][2]; } }
  players.forEach((p, i) => { if (i === 0) return; const bob = 0.01 * Math.sin(t * 1.6 + p.userData.ph);
    let up = false, slump = 0, y = 0;
    if (i >= 1 && t > T.land && t < T.b3 + 0.5) up = false;                                               // the others watch their chips go
    if (NIGHT) { if (i === NMAP[NIGHT.it] && t > T.winner - 0.1 && t < T.rehook) { up = true; y = Math.max(0, Math.sin(t * 8 + i)) * 0.12; } if (i === NMAP[NIGHT.ib] && t > T.loser - 0.15 && t < T.b10) slump = seg(t, T.loser - 0.15, T.loser + 0.25); }
    p.userData.up.visible = up; p.position.y = y + bob; p.scale.y = 1 - 0.1 * slump; p.rotation.y = p.userData.home[2] + 0.25 * slump; p.userData.arm.rotation.z = 0.15 - 0.2 * slump; });
  croupier.userData.arm.rotation.z = 0.15 + 0.9 * Math.max(win(t, T.rake - 0.1, T.rake + 0.8, 0.15, 0.3), win(t, T.pay0, T.bet2 + 0.4, 0.15, 0.3), win(t, T.spin2 - 0.4, T.spin2 + 0.4, 0.15, 0.3));
  croupier.rotation.y = faceTo(1, 0) + 0.25 * Math.sin(t * 0.7) * 0.3;
  // you: watching the stranger; the phone up at the turn, for the list, and for the month
  { const ph1 = win(t, T.you3 - 0.1, T.why + 0.2, 0.2, 0.3), ph2 = win(t, T.sort - 0.15, T.top9 + 0.3, 0.2, 0.3), ph3 = win(t, T.yet - 0.1, T.b14 + 0.8, 0.2, 0.3), phn = Math.max(ph1, ph2, ph3);
    youG.userData.arm.rotation.z = 0.15 + 1.25 * phn; youG.userData.arm.rotation.x = -0.25 * phn; phone.visible = phn > 0.05;
    youG.updateMatrixWorld(); const pp = new THREE.Vector3(0.08, -0.6, 0).applyMatrix4(youG.userData.arm.matrixWorld); phoneGlow.position.copy(pp); phoneGlow.material.opacity = 0.6 * phn * (0.8 + 0.2 * Math.sin(t * 6)); phoneGlow.visible = phn > 0.02;
    youG.rotation.y = youFace + 0.5 * Math.max(win(t, T.rise, T.why, 0.4, 0.4), win(t, T.b5, T.b13, 0.5, 0.5)) * 0.6;
    youRing.scale.setScalar(1.15 + 0.08 * Math.sin(t * 5)); }
  // the clock
  { const hr = clockH(t); hourH.rotation.z = -hr / 12 * Math.PI * 2; minH.rotation.z = -(hr % 1) * Math.PI * 2; }
  // the board
  { const up = back(seg(t, T.rise, T.rise + 0.65)) * (1 - eio(seg(t, T.maybe1 + 0.2, T.maybe1 + 1.6))); BG3.visible = t > T.rise - 0.02 && up > 0.001; BG3.position.y = -(BYC + BH / 2 + 1.5) * (1 - up); boardGlow.visible = BG3.visible; }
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
  const boxes = [[-2.7, 2.7, -1.0, 1.0, 0, TY + 0.2, 'table'], [BX - 0.6, BX + 0.4, -BW / 2 - 0.4, BW / 2 + 0.4, 0, BYC + BH / 2 + 0.6, 'board'], [YOU0[0] - 0.4, YOU0[0] + 0.4, YOU0[1] - 0.4, YOU0[1] + 0.4, 0, 2.0, 'you'],
    [-HX - 1, -HX + 0.4, HZ0, HZ1, 0, HH, 'wall W'], [HX - 0.4, HX + 1, HZ0, HZ1, 0, HH, 'wall E'], [-HX, HX, HZ0 - 1, HZ0 + 0.4, 0, HH, 'wall N'], [-HX, HX, HZ1 - 0.4, HZ1 + 1, 0, HH, 'wall S'], [-HX, HX, HZ0, HZ1, HH - 0.5, HH + 1, 'ceiling']];
  for (const [cx, cz] of CHAND) boxes.push([cx - 1.3, cx + 1.3, cz - 1.3, cz + 1.3, 6.3, HH, 'chandelier']);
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', flashes: FLASH.map(f => r3(f.t)).sort((a, b) => a - b), pays: Array.from({ length: 35 }, (_, s) => r3(T.pay0 + s * T.payDt)), rakes: PL.slice(1).map((_, i) => r3(T.rake + 0.07 * (i + 1))), night: NIGHT ? NIGHT.seed : null, sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '900 120px JBM', '800 52px Figtree', '600 32px Inter', '900 40px JBM', '900 46px JBM', '900 32px Figtree', '800 46px Figtree', '600 30px Inter', '900 38px Figtree', '700 30px Inter', '900 22px JBM', '900 50px JBM', '700 34px Inter', '900 72px JBM', '800 50px Figtree', '700 26px Inter', '900 34px Figtree', '800 24px JBM', '900 30px Figtree', '700 28px Inter', '900 44px Figtree', '800 30px Inter', '900 66px Figtree', '900 20px JBM', '900 24px JBM', '900 30px JBM', '800 32px Figtree', '900 92px JBM', '800 40px Figtree', '600 26px Inter', '900 52px Figtree', '900 26px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
