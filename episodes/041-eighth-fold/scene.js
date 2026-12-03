// The Eighth Fold (episode 41, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a classroom on a sunny afternoon, the whole class trying to fold a sheet of paper in half eight times.
// It changes meaning, not place: the board turns into your trades, your little block opens into a tower of 128 layers, and in front of
// the board the doubling trades stack up into the same tower (1, 2, 4 ... 128 coins); a coin is flipped 200 times; nothing stops the 256.
import * as THREE from 'three';
import { SKIN, MAT, rng, GB, person } from './kit.js';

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
const R = rng(20261241);
const OPEN = Object.assign({ words: 'you', text: 'banner', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
// text: banner → the headline sits at y 205-430 for the whole video; everything else in the top band moves down by SH so nothing sits under it.
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  fold1: wt(1, 'Fold') - 0.05, paper1: wt(1, 'paper') - 0.05, half1: wt(1, 'half') - 0.05, seven1: wt(1, 'seven') - 0.05, times1: wt(1, 'times,') - 0.05, stuck: wt(1, 'stuck.') - 0.05,
  turn: S(2) - 0.05, wall: wt(2, 'wall') - 0.05, trade2: wt(2, 'trade.') - 0.05,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, fold4: wt(4, 'fold') - 0.05, doubles: wt(4, 'doubles') - 0.05, layers4: wt(4, 'layers.') - 0.05,
  b5: S(5) - 0.05, n128a: wt(5, '128') - 0.05, layers5: wt(5, 'layers,') - 0.05, block: wt(5, 'block') - 0.05, thick: wt(5, 'thick') - 0.05, bend: wt(5, 'bend.') - 0.05,
  b6: S(6) - 0.05, lose6: wt(6, 'lose') - 0.05, trade6: wt(6, 'trade,') - 0.05, double6: wt(6, 'double') - 0.05, win6: wt(6, 'win') - 0.05, back6: wt(6, 'back.') - 0.05,
  b7: S(7) - 0.05, again1: wt(7, 'again?') - 0.05, double7: wt(7, 'Double') - 0.05, again2: wt(7, 'again.', 1) - 0.05,
  b8: S(8) - 0.05, losses8: wt(8, 'losses') - 0.05, later: wt(8, 'later,') - 0.05, trade8: wt(8, 'trade') - 0.05, n128b: wt(8, '128') - 0.05, times8: wt(8, 'times') - 0.05, first: wt(8, 'first.') - 0.05,
  rehook: S(9) - 0.05, row9: wt(9, 'row?') - 0.05, never: wt(9, 'never') - 0.05, happens: wt(9, 'happens.') - 0.05,
  b10: S(10) - 0.05, does: wt(10, 'does.') - 0.05, flip: wt(10, 'Flip') - 0.05, coin10: wt(10, 'coin') - 0.05, n200: wt(10, '200') - 0.05, tails: wt(10, 'tails') - 0.05, row10: wt(10, 'row') - 0.05, likely: wt(10, 'likely') - 0.05, not10: wt(10, 'not.') - 0.05,
  b11: S(11) - 0.05, paper11: wt(11, 'Paper') - 0.05, fold11: wt(11, 'fold.') - 0.05, nobody: wt(11, 'Nobody') - 0.05, loss11: wt(11, 'loss.') - 0.05,
  b12: S(12) - 0.05, maybe1: wt(12, 'Maybe', 0) - 0.05, luck: wt(12, 'luck.') - 0.05, maybe2: wt(12, 'Maybe', 1) - 0.05, folds12: wt(12, 'folds.') - 0.05,
  end: E(12),
};
T.use = T.end + 0.3;
T.beat2 = 1.62;                                             // the seventh fold lands (on "seven"): every sheet in the room is now a little block
T.boardFlip = T.wall - 0.12;                                // the board turns into your trades
T.tw0 = T.fold4; T.tw1 = T.n128a;                           // the layers double, 1 -> 128
T.col0 = T.block - 0.08; T.col1 = T.block + 0.4;            // the tower closes back into the block
// the doubling trades: [appear, turn red] for stacks 0-6 (1 ... 64 coins), stack 7 (128) rises on "your trade ... 128"
const STK = [[T.lose6 - 0.02, T.trade6 + 0.12], [T.double6 + 0.02, T.again1 + 0.06], [T.double7 + 0.02, T.again2 + 0.12]];
{ let t0 = STK[2][1] + 0.1; for (const d of [0.2, 0.22, 0.24, 0.28]) { STK.push([t0, t0 + d]); t0 += d + 0.1; } }
STK.push([T.trade8, 99]);
T.lossDone = STK[6][1];
T.big1 = T.n128b + 0.05;                                    // the 128 stack is full
T.ghost0 = T.n128b + 0.15;                                  // the paper tower stands next to it, the same height
T.pulse0 = T.rehook + 0.45;                                 // the seven red stacks pulse in a row
T.flips0 = T.n200 + 0.02; T.flips1 = T.flips0 + 1.35;       // 200 flips fill the card
T.run = T.tails;                                            // the run of seven tails lights up
T.meter = T.likely - 0.1;                                   // 54%
T.try2 = T.paper11 + 0.25;                                  // the eighth fold, once more: the paper stops you
T.g256a = T.nobody + 0.3; T.g256b = T.loss11 + 0.55;        // the next trade, 256, rises with nothing to stop it
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 80, 400);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.1, 3000);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04; sun.shadow.camera.near = 1; sun.shadow.camera.far = 400; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 2.9, 0xEAF2FF, 0xD9B88A, 2.35, 292, 58, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 2.8, 0xF0DCB8, 0xC9955E, 2.15, 286, 34, 0xFFE0A0, 44),
};
const SKY = [[0, 'DAY'], [T.b11, 'DAY'], [T.b12 + 1.4, 'GOLDEN'], [DUR + 1, 'GOLDEN']];
const sky = {};
function skyAt(t) {
  let i = 0; while (i < SKY.length - 2 && t >= SKY[i + 1][0]) i++;
  const a = PRE[SKY[i][1]], b = PRE[SKY[i + 1][1]], u = sm(SKY[i][0], SKY[i + 1][0], t);
  for (const k in a) sky[k] = Array.isArray(a[k]) ? [lerp(a[k][0], b[k][0], u), lerp(a[k][1], b[k][1], u), lerp(a[k][2], b[k][2], u)] : lerp(a[k], b[k], u);
  return sky;
}
const domeG = new THREE.SphereGeometry(1200, 24, 14); domeG.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(domeG.attributes.position.count * 3), 3));
const dome = new THREE.Mesh(domeG, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false })); dome.renderOrder = -10; scene.add(dome);
function paintSky(s) {
  const p = domeG.attributes.position, c = domeG.attributes.color;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 1200; let r, g, b;
    if (y <= 0) { r = s.hor[0]; g = s.hor[1]; b = s.hor[2]; }
    else if (y < 0.25) { const u = y / 0.25; r = lerp(s.hor[0], s.mid[0], u); g = lerp(s.hor[1], s.mid[1], u); b = lerp(s.hor[2], s.mid[2], u); }
    else { const u = Math.min(1, (y - 0.25) / 0.6); r = lerp(s.mid[0], s.top[0], u); g = lerp(s.mid[1], s.top[1], u); b = lerp(s.mid[2], s.top[2], u); }
    c.setXYZ(i, r, g, b);
  }
  c.needsUpdate = true;
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

// ───────────────────────── the classroom: x -7..7, z -9 (the board) .. 7.5 (the back wall); no ceiling, so the sun comes in from above like a dollhouse
const RX = 7, RZ0 = -9, RZ1 = 7.5, WH = 3.4;
const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x9CC27A })); ground.position.y = -0.05; ground.receiveShadow = true; scene.add(ground);
const room = new GB();
room.box(2 * RX, 0.1, RZ1 - RZ0, 0xD2A66C, 0, -0.05, (RZ0 + RZ1) / 2);                                            // the wooden floor
for (let i = 0; i < 14; i++) room.box(0.03, 0.012, RZ1 - RZ0, 0xB98A52, -RX + 0.5 + i, 0.002, (RZ0 + RZ1) / 2);        // planks
const WALL = 0xF4E8CF, WAIN = 0x8FBFB0, TRIM = 0xFFFFFF;
// front wall (the board), back wall (shelves), right wall (a notice board, a clock, a door), left wall (three big windows)
room.box(2 * RX + 0.4, WH, 0.3, WALL, 0, WH / 2, RZ0 - 0.15); room.box(2 * RX, 1.0, 0.04, WAIN, 0, 0.5, RZ0 + 0.02);
room.box(2 * RX + 0.4, WH, 0.3, WALL, 0, WH / 2, RZ1 + 0.15); room.box(2 * RX, 1.0, 0.04, WAIN, 0, 0.5, RZ1 - 0.02);
room.box(0.3, WH, RZ1 - RZ0, WALL, RX + 0.15, WH / 2, (RZ0 + RZ1) / 2); room.box(0.04, 1.0, RZ1 - RZ0, WAIN, RX - 0.02, 0.5, (RZ0 + RZ1) / 2);
const WIN_Z = [-5.6, -1.0, 3.6], WIN_W = 3.0, WIN_Y0 = 1.05, WIN_Y1 = 3.0;
{ // left wall with window holes: solid pieces around three windows
  let z = RZ0; for (const wz of WIN_Z) { const a = wz - WIN_W / 2; room.box(0.3, WH, a - z, WALL, -RX - 0.15, WH / 2, (z + a) / 2); z = wz + WIN_W / 2; }
  room.box(0.3, WH, RZ1 - z, WALL, -RX - 0.15, WH / 2, (z + RZ1) / 2);
  for (const wz of WIN_Z) { room.box(0.3, WIN_Y0, WIN_W, WALL, -RX - 0.15, WIN_Y0 / 2, wz); room.box(0.3, WH - WIN_Y1, WIN_W, WALL, -RX - 0.15, (WH + WIN_Y1) / 2, wz);
    room.box(0.36, 0.08, WIN_W + 0.1, TRIM, -RX - 0.12, WIN_Y0, wz); room.box(0.36, 0.08, WIN_W + 0.1, TRIM, -RX - 0.12, WIN_Y1, wz);
    for (const dz of [-WIN_W / 2, 0, WIN_W / 2]) room.box(0.34, WIN_Y1 - WIN_Y0, 0.08, TRIM, -RX - 0.12, (WIN_Y0 + WIN_Y1) / 2, wz + dz); }
  room.box(0.04, 1.0, RZ1 - RZ0, WAIN, -RX + 0.02, 0.5, (RZ0 + RZ1) / 2);
}
for (const [x0, z0, x1, z1] of [[-RX, RZ0, RX, RZ0], [-RX, RZ1, RX, RZ1], [RX, RZ0, RX, RZ1], [-RX, RZ0, -RX, RZ1]])        // white tops on the walls
  room.box(Math.abs(x1 - x0) + 0.46 || 0.46, 0.08, Math.abs(z1 - z0) + 0.46 || 0.46, TRIM, (x0 + x1) / 2, WH + 0.04, (z0 + z1) / 2);
// the board (a canvas plane goes on it), its frame and chalk tray
const BW = 5.0, BH = 2.2, BY = 1.95, BZ = RZ1 - 0.04;                              // the board hangs on the back wall: the class faces the camera, the board is behind them
room.box(BW + 0.24, BH + 0.24, 0.08, 0x9A6A3C, 0, BY, BZ); room.box(BW + 0.2, 0.07, 0.18, 0x9A6A3C, 0, BY - BH / 2 - 0.13, BZ - 0.1);
for (let i = 0; i < 4; i++) room.box(0.09, 0.025, 0.025, [0xFFFFFF, 0xFFE38A, 0xFFB0B0, 0xFFFFFF][i], -1.6 + i * 0.22, BY - BH / 2 - 0.08, BZ - 0.12);
// a clock and a small shelf of plants by the board; the teacher's desk at the front left
room.cyl(0.32, 0.32, 0.06, 18, 0xFFFFFF, 3.5, 2.75, RZ1 - 0.05, Math.PI / 2, 0, 0); room.cyl(0.35, 0.35, 0.04, 18, 0x2A2E36, 3.5, 2.75, RZ1 - 0.03, Math.PI / 2, 0, 0);
room.box(0.03, 0.2, 0.02, 0x2A2E36, 3.5, 2.82, RZ1 - 0.1); room.box(0.15, 0.03, 0.02, 0x2A2E36, 3.44, 2.75, RZ1 - 0.1);
room.box(1.6, 0.06, 0.3, 0xE2C08A, 4.6, 1.5, RZ1 - 0.16); for (let i = 0; i < 3; i++) { room.cyl(0.1, 0.08, 0.18, 7, 0xC8663A, 4.05 + i * 0.5, 1.62, RZ1 - 0.18); room.ball(0.16, 0, 0x4C9A62, 4.05 + i * 0.5, 1.82, RZ1 - 0.18); }
room.box(1.8, 0.08, 0.8, 0xB9875A, -4.6, 0.8, -7.7); room.box(1.7, 0.76, 0.7, 0x9A6A3C, -4.6, 0.38, -7.7); room.box(0.5, 0.05, 0.36, 0xFFFFFF, -4.9, 0.86, -7.6); room.cyl(0.07, 0.06, 0.16, 8, 0x3E6B8A, -4.1, 0.92, -7.6);
// the notice board and the door on the right wall; shelves of books on the back wall
room.box(0.05, 1.3, 2.6, 0xC9A06A, RX - 0.04, 1.85, -3.0); { const cols = [0xFFFFFF, 0xFFE38A, 0x9BD3F0, 0xFFB0B0, 0xB8E0A8]; for (let i = 0; i < 9; i++) room.box(0.02, 0.32, 0.26, cols[i % 5], RX - 0.07, 1.45 + (i % 3) * 0.38, -3.9 + Math.floor(i / 3) * 0.8 + (i % 2) * 0.12, (R() - 0.5) * 0.15, 0, 0); }
room.box(0.06, 2.2, 1.0, 0x9A6A3C, RX - 0.04, 1.1, 5.6); room.ball(0.05, 0, 0xD9B44A, RX - 0.1, 1.05, 5.2);
for (let s = 0; s < 3; s++) { room.box(3.6, 0.05, 0.36, 0xB9875A, -4.9, 0.55 + s * 0.6, RZ1 - 0.2); for (let i = 0; i < 12; i++) { const h = 0.3 + R() * 0.18; room.box(0.16 + R() * 0.08, h, 0.26, [0xC8423A, 0x2F6FB8, 0x2FA39A, 0xE8C34A, 0x7A4FA0, 0x4C9A62][Math.floor(R() * 6)], -6.4 + i * 0.27, 0.58 + s * 0.6 + h / 2, RZ1 - 0.22); } }
room.box(1.2, 1.1, 0.5, 0x9A6A3C, 3.6, 0.55, RZ0 + 0.3); room.ball(0.36, 1, 0x4C9A62, 3.6, 1.45, RZ0 + 0.35);
const roomMesh = room.mesh(); scene.add(roomMesh);
// the windows: bright glass with the garden behind it
const glassM = new THREE.MeshBasicMaterial({ color: 0xD8F0FF, toneMapped: false, transparent: true, opacity: 0.55, depthWrite: false });
for (const wz of WIN_Z) { const g = new THREE.Mesh(new THREE.PlaneGeometry(WIN_W, WIN_Y1 - WIN_Y0), glassM); g.position.set(-RX - 0.1, (WIN_Y0 + WIN_Y1) / 2, wz); g.rotation.y = Math.PI / 2; scene.add(g); }
{ const tb = new GB(); for (let i = 0; i < 9; i++) { const z = -8 + i * 1.9, h = 3.2 + R() * 2; tb.cyl(0.18, 0.26, h * 0.5, 6, 0x6B4A2E, -RX - 3.2 - R() * 2, h * 0.25, z); tb.ball(h * 0.34, 1, [0x3F8F57, 0x4C9A62, 0x357F4C][i % 3], -RX - 3.2 - R() * 2, h * 0.72, z); } scene.add(tb.mesh()); }
// the board's face (a canvas)
const bcv = document.createElement('canvas'); bcv.width = 1600; bcv.height = 704; const bgx = bcv.getContext('2d');
const btex = new THREE.CanvasTexture(bcv); btex.colorSpace = THREE.SRGBColorSpace; btex.anisotropy = 8;
const boardFace = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), new THREE.MeshBasicMaterial({ map: btex, toneMapped: false })); boardFace.position.set(0, BY, BZ - 0.05); boardFace.rotation.y = Math.PI; scene.add(boardFace);

// ───────────────────────── desks, chairs and the class: 3 rows x 4 desks; you sit in the middle row, second from the left
const XS = [-4.6, -1.55, 1.55, 4.6], ZS = [-4.6, -1.6, 1.4], DESK_Y = 0.76, SEAT_Y = -0.36, SIT = 0.62;
const furn = new GB();
const DESKS = []; for (const z of ZS) for (const x of XS) DESKS.push([x, z]);
for (const [x, z] of DESKS) {
  furn.box(1.3, 0.05, 0.72, 0x6F9A93, x, DESK_Y, z); furn.box(1.32, 0.045, 0.74, 0xC9A06A, x, DESK_Y - 0.035, z);
  for (const dx of [-0.58, 0.58]) for (const dz of [-0.3, 0.3]) furn.box(0.05, DESK_Y, 0.05, 0x5E6672, x + dx, DESK_Y / 2, z + dz);
  furn.box(1.2, 0.18, 0.04, 0x5E6672, x, DESK_Y - 0.15, z - 0.3);
  const cz = z + SIT, cc = (x === XS[1] && z === ZS[0]) ? 0xF7A600 : 0x3E6B8A;          // your chair is amber
  furn.box(0.48, 0.05, 0.44, cc, x, 0.46, cz); furn.box(0.48, 0.42, 0.05, cc, x, 0.76, cz + 0.22);
  for (const dx of [-0.2, 0.2]) for (const dz of [-0.18, 0.18]) furn.box(0.035, 0.45, 0.035, 0x5E6672, x + dx, 0.225, cz + dz);
}
scene.add(furn.mesh());
const ang = (dx, dz) => Math.atan2(-dz, dx);                                     // rotation.y that faces a model (facing +x) along (dx, dz)
const TOPS = [0x2F6FB8, 0xD8352E, 0x2FA39A, 0x7A4FA0, 0xE8E2D2, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0x8A9AA8, 0xC8423A, 0x5BA3C9];
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0xC98A3C];
const YOU_D = 1;                                                                 // DESKS[1] = (-1.55, -4.6): the front row, nearest the camera
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.16 });
const STUD = DESKS.map(([x, z], i) => {
  const me = i === YOU_D, k = (i * 5 + 3) % TOPS.length;
  const p = person(me ? { robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5, s: 0.98 } : (i % 3 === 1 ? { robe: TOPS[k], skin: SKIN[(i * 3) % 5], hair: HAIR[i % 5], dress: false, s: 0.94 + R() * 0.06 } : { robe: TOPS[k], skin: SKIN[(i * 3 + 1) % 5], short: HAIR[(i + 2) % 5], s: 0.94 + R() * 0.07 }));
  if (me) p.material = YOU_MAT;
  p.position.set(x, SEAT_Y, z + SIT); p.rotation.y = ang(0, -1); scene.add(p);
  return { p, x, z, me, ph: R() * 6.28, skin: me ? SKIN[3] : SKIN[(i * 3 + (i % 3 === 1 ? 0 : 1)) % 5] };
});
const YOU = STUD[YOU_D];
// the teacher at the front, by the board
const teacher = person({ robe: 0x3B4A9A, skin: SKIN[1], short: 0x6B6B70, shirt: 0xFFFDF5, tie: 0xC8423A, s: 1.04 }); teacher.position.set(-3.6, 0, -7.4); teacher.rotation.y = ang(0.3, 1); scene.add(teacher);

// ───────────────────────── the sheets: every fold in half doubles the layers (odd folds halve x, even folds halve z, alternating sides)
const L0 = 0.64, W0 = 0.45, TH0 = 0.0003;                                         // a sheet a little bigger than A4, drawn a little thicker than paper
const PK = [{ L: L0, W: W0, T: TH0, cx: 0, cz: 0 }];                             // the packet after k folds
const DIRS = [-1, -1, 1, 1, -1, -1, 1, 1];                                       // fold k+1 lands on this side
for (let k = 0; k < 8; k++) { const p = PK[k], d = DIRS[k];
  PK.push(k % 2 === 0 ? { L: p.L / 2, W: p.W, T: p.T * 2, cx: p.cx + d * p.L / 4, cz: p.cz } : { L: p.L, W: p.W / 2, T: p.T * 2, cx: p.cx, cz: p.cz + d * p.W / 4 }); }
const paperM = new THREE.MeshLambertMaterial({ color: 0xFFFDF6, emissive: 0xFFFDF6, emissiveIntensity: 0.08 });
const edgeM = new THREE.MeshLambertMaterial({ color: 0xE9E3D4 });
const BOXG = new THREE.BoxGeometry(1, 1, 1);
const sheetMats = [paperM, paperM, paperM, edgeM, paperM, paperM];
function mkSheet() { const g = new THREE.Group(), base = new THREE.Mesh(BOXG, paperM), flap = new THREE.Mesh(BOXG, paperM); base.castShadow = flap.castShadow = true; base.receiveShadow = flap.receiveShadow = true; g.add(base, flap); scene.add(g); return { g, base, flap }; }
// fold schedules: [start, end] of folds 1-7. You: a quick run of folds that lands the seventh on "seven"; the others at their own pace
const YOU_F = [[-0.25, 0.28], [0.34, 0.68], [0.74, 1.0], [1.05, 1.24], [1.28, 1.42], [1.45, 1.55], [1.57, T.beat2]];
STUD.forEach((s, i) => {
  if (s.me) { s.F = YOU_F; }
  else { const r2 = rng(100 + i); let t0 = -0.9 + r2() * 1.3; s.F = []; for (let k = 0; k < 7; k++) { const d = 0.32 + r2() * 0.3; s.F.push([t0, t0 + d]); t0 += d + 0.08 + r2() * 0.35; } }
  s.sh = mkSheet(); s.anchor = [s.x, DESK_Y + 0.026, s.z - 0.04];
  s.tries = s.me ? [[T.stuck - 0.28, T.stuck + 0.62], [T.thick - 0.12, T.bend + 0.4], [T.try2, T.fold11 + 0.35]] : [[s.F[6][1] + 0.5 + (i % 4) * 0.3, s.F[6][1] + 1.3 + (i % 4) * 0.3]];
});
function foldNow(s, t) { let k = 0, u = 0; for (let j = 0; j < 7; j++) { const [a, b] = s.F[j]; if (t >= b) k = j + 1; else if (t > a) { k = j; u = eio((t - a) / (b - a)); break; } else break; } return [k, u]; }
function tryNow(s, t) { for (const [a, b] of s.tries) if (t > a && t < b) { const v = (t - a) / (b - a); return 0.16 * Math.sin(Math.PI * Math.min(1, v * 1.6)) * (v < 0.62 ? 1 : 0) + 0.035 * Math.sin(v * 40) * (1 - v) * (v > 0.3 ? 1 : 0); } return 0; }
// place one packet: k folds done, the (k+1)-th at progress u (u may be a small lift for the eighth fold that never happens)
function setSheet(s, k, u, ox = 0, oy = 0, oz = 0) {
  const [ax, ay, az] = s.anchor, p = PK[k], { base, flap } = s.sh, d = DIRS[k], xf = k % 2 === 0;
  if (u <= 0.0001) { base.scale.set(p.L, p.T, p.W); base.position.set(ax + p.cx + ox, ay + p.T / 2 + oy, az + p.cz + oz); base.rotation.set(0, 0, 0); flap.visible = false; return; }
  flap.visible = true;
  if (xf) { const hl = p.L / 2;
    base.scale.set(hl, p.T, p.W); base.position.set(ax + p.cx + d * p.L / 4 + ox, ay + p.T / 2 + oy, az + p.cz + oz); base.rotation.set(0, 0, 0);
    const ph = -d * Math.PI * u, r0x = -d * p.L / 4, r0y = -p.T / 2, c = Math.cos(ph), sn = Math.sin(ph);
    flap.scale.set(hl, p.T, p.W); flap.position.set(ax + p.cx + ox + r0x * c - r0y * sn, ay + p.T + oy + r0x * sn + r0y * c, az + p.cz + oz); flap.rotation.set(0, 0, ph);
  } else { const hw = p.W / 2;
    base.scale.set(p.L, p.T, hw); base.position.set(ax + p.cx + ox, ay + p.T / 2 + oy, az + p.cz + d * p.W / 4 + oz); base.rotation.set(0, 0, 0);
    const al = d * Math.PI * u, y0 = -p.T / 2, z0 = -d * p.W / 4, c = Math.cos(al), sn = Math.sin(al);
    flap.scale.set(p.L, p.T, hw); flap.position.set(ax + p.cx + ox, ay + p.T + oy + y0 * c - z0 * sn, az + p.cz + oz + y0 * sn + z0 * c); flap.rotation.set(al, 0, 0);
  }
}
// hands (skin balls): one follows the moving half, the other holds the rest
const handG = new THREE.IcosahedronGeometry(0.032, 0);
STUD.forEach(s => { s.h = [0, 1].map(() => { const m = new THREE.Mesh(handG, new THREE.MeshLambertMaterial({ color: s.skin })); m.castShadow = true; scene.add(m); return m; }); });
function setHands(s, t) {
  const { base, flap } = s.sh, [ax, ay, az] = s.anchor;
  if (flap.visible) { s.h[0].position.copy(flap.position); s.h[0].position.y += 0.04; s.h[0].position.z += 0.06; s.h[1].position.copy(base.position); s.h[1].position.y += 0.03; s.h[1].position.z += 0.1; }
  else { const b = base.position, w = Math.max(0.05, base.scale.x / 2 + 0.05); s.h[0].position.set(b.x - w, ay + 0.03, b.z + 0.06); s.h[1].position.set(b.x + w, ay + 0.03, b.z + 0.06); }
}

// ───────────────────────── the tower of layers over your desk (S4-S5), and its twin beside the 128 coins (S8)
const GAPY = 0.028, NL = 128;
const layerG = new THREE.BoxGeometry(1, 1, 1);
const tower = new THREE.InstancedMesh(layerG, paperM, NL); tower.castShadow = true; tower.frustumCulled = false; scene.add(tower);
const ghostM = new THREE.MeshLambertMaterial({ color: 0xFFFDF6, emissive: 0xFFF6E0, emissiveIntensity: 0.35, transparent: true, opacity: 0.9 });
const ghost = new THREE.InstancedMesh(layerG, ghostM, NL); ghost.frustumCulled = false; scene.add(ghost);
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler();
const layersAt = t => { if (t < T.tw0) return 0; const st = (T.tw1 - T.tw0) / 7; let n = 1; for (let k = 1; k <= 7; k++) if (t >= T.tw0 + k * st) n = 2 ** k; return n; };
function towerStep(t) { const st = (T.tw1 - T.tw0) / 7; return Math.min(7, Math.floor((t - T.tw0) / st)); }

// ───────────────────────── the doubling trades: 8 stacks of coins in front of the board (1, 2, 4 ... 128), and the next one, 256
const SZ = 5.3, SX = k => 1.25 - 0.36 * k, CR = 0.15, CT = 0.023, GX = -1.85, STY = 0.79;       // seen from the class, the stacks grow from left to right (+x is on the left)
{ const tb = new GB(); tb.box(4.6, 0.06, 0.82, 0xB9875A, -0.3, STY - 0.03, SZ); tb.box(4.5, 0.04, 0.78, 0x9A6A3C, -0.3, STY - 0.07, SZ); for (const x of [-2.45, 1.85]) for (const dz of [-0.33, 0.33]) tb.box(0.07, STY - 0.06, 0.07, 0x5E6672, x, (STY - 0.06) / 2, SZ + dz); scene.add(tb.mesh()); }
const coinG = new THREE.CylinderGeometry(CR, CR, CT, 16);
const COINM = new THREE.MeshLambertMaterial({ color: 0xFFFFFF, emissive: 0x3A2400, emissiveIntensity: 0.25 });
const NCOIN = 255; const coins = new THREE.InstancedMesh(coinG, COINM, NCOIN); coins.castShadow = true; coins.frustumCulled = false; scene.add(coins);
const COIN_IDX = []; { let n = 0; for (let k = 0; k < 8; k++) { COIN_IDX.push(n); n += 2 ** k; } }
const AMBER = new THREE.Color(0xF7B21A), RED = new THREE.Color(0xE2483C), REDD = new THREE.Color(0xB8352E), _c = new THREE.Color();
const g256M = new THREE.MeshLambertMaterial({ color: 0xFFD27A, emissive: 0xF7A600, emissiveIntensity: 0.4, transparent: true, opacity: 0.5, depthWrite: false });
const g256 = new THREE.InstancedMesh(coinG, g256M, 256); g256.frustumCulled = false; scene.add(g256);
const stackH = k => (2 ** k) * GAPY;
// the big coin flipped in the air (S10)
const bigCoin = (() => { const g = new THREE.Group(); const m1 = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.08, 28), new THREE.MeshLambertMaterial({ color: 0xF7B21A, emissive: 0x7A4A00, emissiveIntensity: 0.35 }));
  m1.rotation.x = Math.PI / 2; g.add(m1); for (const [z, txt] of [[0.045, 'H'], [-0.045, 'T']]) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = '#FFE08A'; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); x.fillStyle = '#7A4A00'; x.font = '800 84px JBM'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 64, 70);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const f = new THREE.Mesh(new THREE.CircleGeometry(0.5, 28), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); f.position.z = z; if (z < 0) f.rotation.y = Math.PI; f.userData.tx = { cv, tx, txt }; g.add(f); }
  scene.add(g); g.visible = false; return g; })();

// ───────────────────────── camera path (spherical keys around a target; dn puts the subject below the middle of the frame, under the banner and captions)
function K(t, pos, tg, dn = 0, mv = 0) { const dx = pos[0] - tg[0], dy = pos[1] - tg[1], dz = pos[2] - tg[2], d = Math.hypot(dx, dy, dz);
  return { t, tg, d, az: Math.atan2(dx, dz) * 180 / Math.PI, el: Math.asin(dy / d) * 180 / Math.PI, dn, mv }; }
const YS = [YOU.anchor[0] - 0.06, DESK_Y + 0.05, YOU.anchor[2]];
const BC = [0, 1.55, SZ];
const CAM = [
  K(0, [1.3, 2.75, -8.3], [-1.45, 0.95, -4.35], 7.5),                                   // frame 0: the class from the front right, you folding in the front row, the board at the back
  K(1.35, [0.6, 2.2, -7.3], [-1.5, 0.88, -4.5], 7.0, 1),
  K(T.stuck - 0.15, [-1.0, 1.3, -5.85], [YS[0], 0.82, YS[2]], 4.5, 1),               // close on your block: the eighth fold won't go
  K(T.turn + 0.1, [-1.05, 1.27, -5.8], [YS[0], 0.82, YS[2]], 4.5),
  K(T.trade2 + 0.05, [0.5, 2.6, -8.0], [0, 1.9, 6.8], 3.0, 3),                          // the turn: up, the board behind the class becomes your trades
  K(T.why - 0.05, [0.45, 2.55, -7.8], [0, 1.9, 6.8], 3.0),
  K(T.fold4 - 0.1, [-0.95, 1.35, -5.9], [YS[0], 0.86, YS[2]], 4.5, 1),                   // here's why: back to the block
  K(T.doubles + 0.3, [-0.75, 1.75, -6.7], [YS[0], 1.15, YS[2]], 4.0, 1),                   // the layers double: the tower climbs
  K(T.n128a + 0.15, [2.6, 4.6, -8.45], [YS[0], 2.55, YS[2]], 4.0, 1),
  K(T.block - 0.05, [2.6, 4.6, -8.45], [YS[0], 2.4, YS[2]], 4.0),
  K(T.col1 + 0.15, [-1.0, 1.3, -5.85], [YS[0], 0.82, YS[2]], 4.5, 1),               // back into a block, too thick to bend
  K(T.thick + 0.1, [-1.05, 1.27, -5.8], [YS[0], 0.82, YS[2]], 4.5),
  K(T.b6 - 0.02, [0.25, 2.7, -5.4], [0.3, 1.1, 1.6], 4.0, 1),                         // up over the class, towards the board at the back
  K(T.b6 + 0.6, [0.75, 1.45, 3.15], [SX(0), STY + 0.05, SZ], 6.5, 1),                            // lose a trade: through the class to the first coin, by the board at the back
  K(T.double6 + 0.6, [0.6, 1.55, 3.0], [SX(0) - 0.25, STY + 0.12, SZ], 6.5),
  K(T.double7 + 0.2, [0.35, 1.9, 1.95], [SX(1), STY + 0.35, SZ], 6.5, 1),
  K(T.losses8, [0.3, 2.35, -0.4], [SX(3), STY + 0.5, SZ], 5.5, 1),
  K(T.trade8 - 0.1, [0.15, 2.8, -2.4], [-0.1, 1.5, SZ], 4.0, 1),
  K(T.n128b + 0.3, [-0.1, 3.25, -6.0], [-0.35, 2.35, SZ], 2.5, 1),                           // 128 coins, as tall as 128 layers
  K(T.rehook - 0.05, [-0.05, 3.25, -5.8], [-0.35, 2.3, SZ], 2.5),
  K(T.row9 + 0.2, [0.3, 7.2, -4.6], [-0.1, 0.9, SZ - 0.6], 2.0, 1),                     // the rehook: up over the class, seven red stacks in a row
  K(T.b10, [0.2, 7.4, -4.1], [-0.1, 0.9, SZ - 0.6], 2.0),
  K(T.n200 + 0.4, [0.1, 2.9, -3.2], [-0.2, 2.1, SZ], 2.5, 1),                           // the coin flips (the card holds the 200 flips)
  K(T.b11 - 0.05, [0.15, 3.0, -3.6], [-0.2, 2.0, SZ], 2.5),
  K(T.paper11 + 0.35, [-1.0, 1.3, -5.85], [YS[0], 0.82, YS[2]], 4.5, 1),               // paper stops you
  K(T.nobody - 0.1, [-1.05, 1.27, -5.8], [YS[0], 0.82, YS[2]], 4.5),
  K(T.nobody + 0.7, [-0.4, 3.5, -8.0], [-1.2, 3.0, SZ], 2.5, 1),                          // nobody stops you: the 256 rises over the wall
  K(T.loss11 + 0.4, [-0.5, 4.2, -8.4], [-1.3, 3.6, SZ], 2.5),
  K(T.maybe1 + 0.9, [1.3, 2.75, -8.3], [-1.45, 0.95, -4.35], 8.0, 1),                   // back to the class, golden, you with your block
  K(DUR + 0.4, [1.0, 2.6, -7.9], [-1.45, 0.95, -4.35], 8.0),
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const camTg = new THREE.Vector3(); let camD = 10;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u);
  const ta = a.tg, tb = b.tg, tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  let daz = b.az - a.az; if (daz > 180) daz -= 360; if (daz < -180) daz += 360;                 // the short way round
  const ld = lerp(Math.log(a.d), Math.log(b.d), u), d = Math.exp(ld), az = (a.az + daz * u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.006 * d, Math.sin(t * 1.3 + 1) * 0.005 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 1.2), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── the board: chalk (the challenge), then your trades, then chalk again for the ending
const chalkFont = (w, px) => `${w} ${px}px Fraunces`;
function drawBoard(state, t) {
  const g = bgx, w = bcv.width, h = bcv.height;
  if (state === 'chalk') {
    g.fillStyle = '#2E5A47'; g.fillRect(0, 0, w, h);
    const r2 = rng(7); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${0.02 + r2() * 0.04})`; g.fillRect(r2() * w, r2() * h, 30 + r2() * 160, 4 + r2() * 10); }
    g.save(); g.translate(w / 2, 250); g.rotate(-0.025); g.fillStyle = 'rgba(255,255,255,.94)'; g.font = chalkFont(900, 150); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FOLD IT 8 TIMES?', 0, 0); g.restore();
    // a sheet with its fold lines, and the tally of folds
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 7; g.strokeRect(250, 420, 300, 200); g.setLineDash([16, 14]); g.beginPath(); g.moveTo(400, 420); g.lineTo(400, 620); g.moveTo(250, 520); g.lineTo(550, 520); g.stroke(); g.setLineDash([]);
    g.fillStyle = 'rgba(255,255,255,.9)'; g.font = chalkFont(700, 74); g.textAlign = 'left'; g.textBaseline = 'middle';
    const tally = '1  2  3  4  5  6  7'; g.fillText(tally, 660, 520);
    g.fillStyle = 'rgba(255,214,120,.95)'; g.font = chalkFont(900, 96); g.fillText('8 ?', 1360, 520);
  } else if (state === 'trades') {
    g.fillStyle = '#0E1424'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 1; i < 6; i++) g.fillRect(0, i * h / 6, w, 2);
    g.fillStyle = '#FFD27A'; g.font = "800 60px Inter"; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText('YOUR TRADES', 70, 100);
    const u = eo(seg(t, T.boardFlip, T.trade2 + 0.25)), n = Math.round(12 * u), r2 = rng(41); let y = 300;
    for (let i = 0; i < n; i++) { const up = i < 5 ? r2() < 0.55 : i < 9 ? r2() < 0.4 : false, d = (up ? -1 : 1) * (26 + r2() * 46), x = 110 + i * 118;
      g.fillStyle = up ? '#3BE08E' : '#FF5A4E'; g.fillRect(x, Math.min(y, y + d), 70, Math.max(10, Math.abs(d))); g.fillRect(x + 32, Math.min(y, y + d) - 22, 6, Math.abs(d) + 44); y += d; }
    if (t > T.trade2) { g.fillStyle = '#FF5A4E'; g.font = "800 54px JBM"; g.textAlign = 'right'; g.fillText('-', w - 80, 100); }
  }
  btex.needsUpdate = true;
}
const boardState = t => t < T.boardFlip || t >= T.b11 + 0.1 ? 'chalk' : 'trades';

// ───────────────────────── overlay (captions, banner, labels)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
const YMIN = SH ? 700 : 540;
const inF = p => p[2] && p[0] > 40 && p[0] < W - 40 && p[1] > 380 && p[1] < 1600;
function putW(e, p, o, sc = 1, ymin = YMIN, ymax = 1540) {                                          // a label pinned to a point in the world (never under the captions, never off the edge)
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
  c.ws.forEach((w, i) => { const nx = c.ws[i + 1]; const st2 = cover ? 'cur' : t < w.s - 0.05 ? 'fut' : (nx && t >= nx.s - 0.05) ? 'said' : 'cur'; const cl = 'w' + (w.kw ? ' kw' : '') + (st2 === 'cur' ? '' : ' ' + st2); if (spans[i].className !== cl) spans[i].className = cl; });
}
const mark = l => l.replace(/\*([^*]+)\*/g, '<em>$1</em>');
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
.abs{will-change:auto;}
.cnt{text-align:center;padding:18px 34px 20px;background:rgba(8,10,26,.86);border:2.5px solid rgba(255,225,160,.65);border-radius:30px;box-shadow:0 16px 46px rgba(5,7,20,.5);}
.cnt .v{font:800 96px/1 'JBM',monospace;letter-spacing:-3px;color:#FFC84A;}
.cnt .l{margin-top:10px;font:700 26px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#fff;}
.cnt.red .v{color:#FF6B5B;}
.led{width:880px;box-sizing:border-box;padding:24px 0 26px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:30px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.led .row{display:flex;justify-content:center;gap:26px;}
.led .c{min-width:230px;}
.led .c b{display:block;font:800 72px/1 'JBM',monospace;letter-spacing:-2px;color:#fff;}
.led .c span{display:block;margin-top:10px;font:700 21px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#FFD27A;}
.led .c.r b{color:#FF6B5B;} .led .c.a b{color:#FFC84A;}
.fl{width:900px;box-sizing:border-box;padding:24px 30px 26px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:30px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.fl .t{font:700 22px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#FFD27A;}
.fl .g{position:relative;margin:20px auto 0;width:800px;height:256px;}
.fl .g i{position:absolute;width:26px;height:26px;border-radius:50%;background:rgba(255,255,255,.12);font:800 15px/26px 'JBM',monospace;color:transparent;text-align:center;font-style:normal;}
.fl .g i.h{background:#2E8F64;color:#DFFFEF;} .fl .g i.t{background:#C8413A;color:#FFE5E0;}
.fl .g .run{position:absolute;border:4px solid #FFC84A;border-radius:22px;box-shadow:0 0 26px rgba(255,200,74,.9);}
.fl .m{margin-top:22px;padding-top:18px;border-top:2px solid rgba(255,225,160,.25);font:700 30px/1.2 'Figtree',sans-serif;color:#fff;white-space:nowrap;}
.fl .m b{font:800 40px/1 'JBM',monospace;color:#FFC84A;margin-left:8px;}
.fl .bar{position:relative;margin:16px auto 0;width:760px;height:22px;border-radius:12px;background:rgba(255,255,255,.12);overflow:hidden;}
.fl .bar i{position:absolute;left:0;top:0;bottom:0;background:#F7A600;border-radius:12px;}
.fl .bar s{position:absolute;left:50%;top:-4px;bottom:-4px;width:3px;background:#fff;}
.fl .src{margin-top:10px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.06em;color:rgba(255,255,255,.6);}
.tag.red{color:#fff;background:#C8413A;border-color:#C8413A;}
.tag.big{font-size:26px;padding:13px 20px 12px;}
` }));
banEl = BAN ? mk('ban', (BAN.sub ? `<div class="s">${BAN.sub}</div>` : '') + `<div class="n">${BAN.lines.map(mark).join('\n')}</div>`) : null;
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', 'same wall · your trades');
const youTag = mk('tag am', 'you');
const foldTag = mk('tag am big', 'fold 1');
const cnt = mk('cnt', '<div class="v">1</div><div class="l">layer</div>'), cntV = cnt.querySelector('.v'), cntL = cnt.querySelector('.l');
const thickTag = mk('tag big', 'too thick to bend');
const lossCnt = mk('cnt red', '<div class="v">0</div><div class="l">losses in a row</div>'), lossV = lossCnt.querySelector('.v'), lossL = lossCnt.querySelector('.l');
const stTags = [0, 1, 2].map(k => mk('tag', String(2 ** k)));
const bigTag = mk('tag am big', '128 × the first'), ghostTag = mk('tag big', '128 layers'), firstTag = mk('tag', 'the first: 1');
const led = mk('led', '<div class="row"><div class="c r"><b>127</b><span>lost so far</span></div><div class="c a"><b>128</b><span>this trade</span></div><div class="c"><b>1</b><span>to win back</span></div></div>');
const rehookChip = mk('chip am', 'seven losses in a row?');
// the 200 flips (odds.py, seed 11: one run of exactly 7 tails, flips 138-144)
const FLIPS = 'THHTHHTHHHTTTHHTHHHHTTHTTTTTTHHHTHTTHHHHTTTTHTHTHHTTHTHTTHHTTTHHTTTTHTHTTHTHTTTTHHTHTTHHTHTTHTTTTHTHTTHTHHTTHHTTHHTHHHTTTHTHTHHTTHTTHHHTHTTTTTTTHTTHHHHHTTTHHHTHTHTHTHHHHHHHTHHHTHHHHTHHTHHHHTHHTHTHTHTT';
const RUN0 = FLIPS.indexOf('TTTTTTT');
const fl = mk('fl', '<div class="t">a coin, flipped <b style="color:#fff">200</b> times · T = a loss</div><div class="g"></div><div class="m">7 tails in a row, within 200 flips:<b>54%</b></div><div class="bar"><i></i><s></s></div><div class="src">exact odds for a fair coin (odds.py) · 50% marked</div>');
const flG = fl.querySelector('.g'), flM = fl.querySelector('.m'), flBar = fl.querySelector('.bar'), flBarI = fl.querySelector('.bar i'), flSrc = fl.querySelector('.src');
const DOTS = [...FLIPS].map((c, i) => { const d = document.createElement('i'); d.style.left = (3 + (i % 25) * 32) + 'px'; d.style.top = (3 + Math.floor(i / 25) * 32) + 'px'; d.textContent = c; flG.appendChild(d); return d; });
const runEl = document.createElement('div'); runEl.className = 'run'; flG.appendChild(runEl);
{ const r0 = Math.floor(RUN0 / 25), c0 = RUN0 % 25; runEl.style.left = (c0 * 32 - 3) + 'px'; runEl.style.top = (r0 * 32 - 3) + 'px'; runEl.style.width = (7 * 32 - 2) + 'px'; runEl.style.height = '30px'; }
const stopTag = mk('tag red big', 'fold 8 · no'), nextTag = mk('tag am big', 'next trade: 256');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Printer paper: about 7 folds (C. Baird, West Texas A&M; Science News, 2004). Every fold doubles the layers: 2^7 = 128.\nDoubling after each loss; a fair coin: 7 tails in a row within 200 flips 54% (our exact sums). An illustration. Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setHTML = (e, s) => { if (e.__h !== s) { e.innerHTML = s; e.__h = s; } };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.7, 0.01, 0.3), 1);
  const yh = YOU.p.position, sb = YOU.sh.base.position;
  // you, and your fold count
  { const p = proj(yh.x, 1.3, yh.z); putW(youTag, p, inF(p) ? Math.max(win(t, -1, T.stuck - 0.3, 0.01, 0.2), win(t, T.maybe1 + 0.5, DUR + 1, 0.3, 0.2)) : 0, 1); }
  { const [k] = foldNow(YOU, t), stuck = t > T.stuck - 0.2; setHTML(foldTag, stuck ? 'fold <b>8</b> · stuck' : `fold <b>${Math.max(1, Math.min(7, k + 1))}</b>`); setCls(foldTag, stuck ? 'abs tag red big' : 'abs tag am big');
    const p = proj(sb.x, sb.y + 0.32, sb.z); putW(foldTag, p, inF(p) ? win(t, -1, T.turn - 0.05, 0.01, 0.2) : 0, k === 7 ? pop(t, T.beat2, 0.3) : 1, YMIN, 1500); }
  put(chipA, W / 2, 472, win(t, T.wall, T.why - 0.02, 0.2, 0.2), pop(t, T.wall));
  // the layers: 1 -> 128
  { const n = layersAt(t); setTxt(cntV, String(Math.max(1, n))); setTxt(cntL, n > 1 ? 'layers' : 'layer'); const st = towerStep(t), tk = T.tw0 + st * (T.tw1 - T.tw0) / 7;
    put(cnt, W / 2, 640, win(t, T.tw0 + 0.05, T.block - 0.05, 0.2, 0.25), pop(t, T.tw0 + 0.05) * (1 + 0.1 * win(t, tk, tk + 0.25, 0.04, 0.2)) * (1 + 0.12 * win(t, T.n128a, T.n128a + 0.4, 0.05, 0.3))); }
  { const p = proj(sb.x, sb.y + 0.25, sb.z); putW(thickTag, p, inF(p) ? win(t, T.thick - 0.05, T.b6 + 0.1, 0.15, 0.2) : 0, pop(t, T.thick - 0.05), YMIN, 1480); }
  // the doubling trades: losses in a row
  { let n = 0; for (let k = 0; k < 7; k++) if (t >= STK[k][1]) n++; setTxt(lossV, String(n)); setTxt(lossL, n === 1 ? 'loss' : 'losses in a row');
    put(lossCnt, W / 2, 640, win(t, STK[0][1], T.trade8 - 0.15, 0.2, 0.25), pop(t, STK[0][1]) * (1 + 0.1 * win(t, STK[Math.max(0, n - 1)][1], STK[Math.max(0, n - 1)][1] + 0.22, 0.04, 0.15))); }
  stTags.forEach((e, k) => { const [a, l] = STK[k], p = proj(SX(k), STY + 0.06 + stackH(k) + 0.22, SZ); setCls(e, t >= l ? 'abs tag red' : 'abs tag');
    putW(e, p, inF(p) ? win(t, a + 0.12, T.losses8 + 0.1, 0.15, 0.2) : 0, pop(t, a + 0.12), YMIN, 1520); });
  { const p = proj(SX(7), STY + stackH(7) + 0.35, SZ); putW(bigTag, p, inF(p) ? win(t, T.n128b, T.rehook + 0.25, 0.15, 0.2) : 0, pop(t, T.n128b)); }
  { const p = proj(GX, STY + stackH(7) * 0.55, SZ); putW(ghostTag, p, inF(p) ? win(t, T.ghost0 + 0.3, T.rehook + 0.25, 0.15, 0.2) : 0, pop(t, T.ghost0 + 0.3)); }
  { const p = proj(SX(0), STY + 0.3, SZ); putW(firstTag, p, inF(p) ? win(t, T.times8 - 0.05, T.rehook + 0.1, 0.15, 0.2) : 0, pop(t, T.times8 - 0.05), YMIN, 1520); }
  put(led, W / 2, 700, win(t, T.first - 0.15, T.rehook + 0.15, 0.2, 0.25), pop(t, T.first - 0.15));
  put(rehookChip, W / 2, 472, win(t, T.rehook + 0.05, T.b10 - 0.05, 0.2, 0.2), pop(t, T.rehook + 0.05));
  // 200 flips, the run of seven, 54%
  { const o = win(t, T.n200 - 0.25, T.b11 - 0.05, 0.25, 0.25), nDot = Math.round(200 * seg(t, T.flips0, T.flips1));
    DOTS.forEach((d, i) => { const cl = i < nDot ? (FLIPS[i] === 'H' ? 'h' : 't') : ''; if (d.className !== cl) d.className = cl; });
    const ru = seg(t, T.run, T.run + 0.3); runEl.style.opacity = ru.toFixed(2); runEl.style.transform = `scale(${(1.25 - 0.25 * eo(ru)).toFixed(3)})`;
    const mu = seg(t, T.meter, T.meter + 0.3); flM.style.opacity = mu.toFixed(2); flBar.style.opacity = mu.toFixed(2); flSrc.style.opacity = mu.toFixed(2); flBarI.style.width = (54.37 * eo(seg(t, T.meter + 0.1, T.meter + 0.8))).toFixed(1) + '%';
    put(fl, W / 2, 1000, o, pop(t, T.n200 - 0.25)); }
  // paper stops you; nobody stops you
  { const p = proj(sb.x, sb.y + 0.3, sb.z); putW(stopTag, p, inF(p) ? win(t, T.fold11 - 0.25, T.nobody, 0.15, 0.2) : 0, pop(t, T.fold11 - 0.25), YMIN, 1480); }
  { const p = proj(GX, STY + 0.2 + 256 * GAPY * eo(seg(t, T.g256a, T.g256b)) + 0.3, SZ); putW(nextTag, p, p[2] ? win(t, T.g256a + 0.3, T.b12 + 0.2, 0.15, 0.25) : 0, pop(t, T.g256a + 0.3), YMIN + 40, 1300); }
  // the chips: where we are
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.b6 + 0.1, T.trade6 - 0.05, 'your first trade'], [T.b11 + 0.05, T.nobody - 0.1, 'the paper says no'], [T.nobody + 0.1, T.b12 - 0.1, 'nothing says no']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  // the last card
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 905, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
let boardLast = '', boardDrawnAt = -9;
function renderAt(t) {
  const s = skyAt(t);
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  // the board (a quick flip when it changes)
  { const st2 = boardState(t); if (st2 !== boardLast || (st2 === 'trades' && t < T.trade2 + 0.5 && Math.abs(t - boardDrawnAt) > 0.02)) { drawBoard(st2, t); boardLast = st2; boardDrawnAt = t; }
    const fu = Math.min(win(t, T.boardFlip - 0.14, T.boardFlip + 0.02, 0.14, 0.14), win(t, T.b11 - 0.04, T.b11 + 0.12, 0.14, 0.14)); boardFace.scale.set(1, Math.max(0.02, 1 - fu), 1); }
  // the class folds; then everyone sits with a little block; the eighth fold never goes
  STUD.forEach((st, i) => {
    let [k, u] = foldNow(st, t); const lift = k === 7 ? tryNow(st, t) : 0;
    let hide = false;
    if (st.me) { if (t > T.tw0 - 0.02 && t < T.col1) hide = true; }
    st.sh.g.visible = !hide;
    if (!hide) { if (k === 7 && lift > 0) setSheet(st, 7, lift); else setSheet(st, k, u); }
    setHands(st, t);
    st.h.forEach(h => { h.visible = !hide; });
    const lean = st.me ? 0.1 * win(t, T.stuck - 0.3, T.stuck + 0.6, 0.15, 0.3) + 0.08 * win(t, T.try2 - 0.1, T.fold11 + 0.3, 0.15, 0.3) : 0;
    st.p.position.y = SEAT_Y + Math.abs(Math.sin(t * 1.7 + st.ph)) * 0.012; st.p.rotation.set(0, ang(0, -1) + 0.05 * Math.sin(t * 0.6 + st.ph), lean);
  });
  teacher.position.x = -3.6 + 0.25 * Math.sin(t * 0.35); teacher.rotation.y = ang(0.3 + 0.2 * Math.sin(t * 0.5), 1);
  // the tower of layers over your desk: doubles 1 -> 128, then closes back into the block
  { const n = layersAt(t), on = t > T.tw0 - 0.02 && t < T.col1; tower.visible = on;
    if (on) { const st = towerStep(t), tk = T.tw0 + st * (T.tw1 - T.tw0) / 7, gu = eo(seg(t, tk, tk + 0.22)), cu = eio(seg(t, T.col0, T.col1)), [ax, ay, az] = YOU.anchor, pk = PK[7];
      for (let i = 0; i < NL; i++) {
        if (i >= n) { tower.setMatrixAt(i, _m4.makeScale(0, 0, 0)); continue; }
        const isNew = i >= n / 2 && n > 1, g = isNew ? gu : 1, gap = GAPY * Math.sqrt(NL / Math.max(1, n)) * lerp(1, Math.SQRT2, isNew ? 0 : 1 - gu) / (n > 1 ? 1 : 1), y = ay + 0.08 + i * gap * lerp(1, 0, cu) * (isNew ? lerp(0.5, 1, g) : 1);   // the layers spread out while there are few, so the stack climbs from the first doubling
        const sx = lerp(L0 * 0.92, pk.L, cu) * (isNew ? lerp(0.3, 1, g) : 1), sz = lerp(W0 * 0.92, pk.W, cu) * (isNew ? lerp(0.3, 1, g) : 1);
        const yy = lerp(y, ay + pk.T * (i + 0.5) / NL, cu);
        _p.set(ax + lerp(0, pk.cx, cu) + Math.sin(i * 1.7) * 0.006 * (1 - cu), yy, az + lerp(0, pk.cz, cu) + Math.cos(i * 2.3) * 0.006 * (1 - cu)); _s.set(sx, Math.max(0.0008, lerp(0.006, pk.T / NL, cu)), sz);
        tower.setMatrixAt(i, _m4.compose(_p, _q.setFromEuler(_e.set(0, Math.sin(i * 0.9) * 0.03 * (1 - cu), 0)), _s)); }
      tower.instanceMatrix.needsUpdate = true; } }
  // the paper twin beside the 128 coins
  { const gu = seg(t, T.ghost0, T.ghost0 + 0.55), go = Math.min(gu, 1 - seg(t, T.b10 - 0.2, T.b10 + 0.3)); ghost.visible = go > 0.001; ghostM.opacity = 0.92 * go;
    if (ghost.visible) { for (let i = 0; i < NL; i++) { const sh = eo(c01(gu * 1.6 - (i / NL) * 0.6)); _p.set(GX, STY + 0.02 + i * GAPY * sh, SZ); _s.set(0.42, 0.006, 0.3); ghost.setMatrixAt(i, _m4.compose(_p, _q.identity(), _s)); } ghost.instanceMatrix.needsUpdate = true; } }
  // the doubling trades: each stack rises from the floor, turns red when it loses; the 128 rises slowly and glows
  { const vis = t > STK[0][0] - 0.05 && t < T.b12 + 0.5; coins.visible = vis;
    if (vis) { for (let k = 0; k < 8; k++) { const [a, l] = STK[k], n = 2 ** k, dur = k === 7 ? (T.big1 - a) : 0.14 + 0.03 * k, gu = seg(t, a, a + dur), red = seg(t, l, l + 0.12);
        const pulse = t > T.pulse0 && k < 7 ? win(t, T.pulse0 + k * 0.13, T.pulse0 + k * 0.13 + 0.25, 0.06, 0.2) : 0;
        _c.copy(AMBER).lerp(RED, red); if (pulse > 0) _c.lerp(new THREE.Color(0xFFE3A0), pulse * 0.7);
        for (let j = 0; j < n; j++) { const idx = COIN_IDX[k] + j, shown = gu * n > j;
          if (!shown) { coins.setMatrixAt(idx, _m4.makeScale(0, 0, 0)); continue; }
          const wob = (j % 3 - 1) * 0.008 + Math.sin(j * 2.1 + k) * 0.006, ly = 0.012 + j * GAPY + (k === 7 ? 0 : 0.04 * (1 - eo(seg(t, a + dur * j / n, a + dur * j / n + 0.12))));
          _p.set(SX(k) + wob, STY + ly + (pulse > 0 ? 0.04 * pulse : 0), SZ + Math.cos(j * 1.3 + k) * 0.007); coins.setMatrixAt(idx, _m4.compose(_p, _q.setFromEuler(_e.set(0, j * 0.4, 0)), _s.set(1, 1, 1)));
          coins.setColorAt(idx, k === 7 && t > T.big1 ? _c.copy(AMBER).lerp(new THREE.Color(0xFFD27A), 0.35 + 0.15 * Math.sin(t * 5)) : _c); } }
      coins.instanceMatrix.needsUpdate = true; if (coins.instanceColor) coins.instanceColor.needsUpdate = true; } }
  // the next trade, 256: nothing stops it, it rises past the wall
  { const gu = eo(seg(t, T.g256a, T.g256b)), on = gu > 0.001 && t < T.b12 + 0.6; g256.visible = on; g256M.opacity = 0.55 * (1 - seg(t, T.b12 - 0.1, T.b12 + 0.5));
    if (on) { for (let j = 0; j < 256; j++) { const shown = gu * 256 > j; _p.set(GX, STY + 0.012 + j * GAPY, SZ); g256.setMatrixAt(j, shown ? _m4.compose(_p, _q.setFromEuler(_e.set(0, j * 0.4, 0)), _s.set(1, 1, 1)) : _m4.makeScale(0, 0, 0)); } g256.instanceMatrix.needsUpdate = true; } }
  // the big coin, flipped
  { const a = T.flip - 0.08, b = T.n200 + 0.35, on = t > a && t < b; bigCoin.visible = on;
    if (on) { const u = seg(t, a, b), h = Math.sin(Math.PI * u); bigCoin.position.set(-0.2, 1.9 + 1.1 * h, SZ - 1.2); bigCoin.rotation.set((t - a) * 16, 0.25, 0); bigCoin.scale.setScalar(back(seg(t, a, a + 0.3)) * (1 - seg(t, b - 0.2, b))); } }

  setCamera(t);
  dome.position.copy(camera.position);
  const S2 = 12;
  sun.target.position.set(0, 0, -1); sun.position.set(sd[0] * 60, sd[1] * 60, -1 + sd[2] * 60);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [];
  for (const [x, z] of DESKS) { boxes.push([x - 0.7, x + 0.7, z - 0.4, z + 0.4, 0, 0.85, 'desk']); boxes.push([x - 0.35, x + 0.35, z + SIT - 0.35, z + SIT + 0.35, 0, 1.35, 'student']); }
  boxes.push([-RX - 0.3, -RX + 0.2, RZ0, RZ1, 0, WH + 0.2, 'left wall'], [RX - 0.2, RX + 0.3, RZ0, RZ1, 0, WH + 0.2, 'right wall'], [-RX, RX, RZ0 - 0.3, RZ0 + 0.2, 0, WH + 0.2, 'front wall'], [-RX, RX, RZ1 - 0.2, RZ1 + 0.3, 0, WH + 0.2, 'back wall']);
  boxes.push([-2.7, 2.1, SZ - 0.45, SZ + 0.45, 0, 4.5, 'stacks'], [-4.2, -3.0, -7.9, -6.9, 0, 2.0, 'teacher']);
  const outL = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (c.x > x0 - 0.15 && c.x < x1 + 0.15 && c.z > z0 - 0.15 && c.z < z1 + 0.15 && c.y > y0 - 0.15 && c.y < y1 + 0.15) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; outL.push(cur); } }
  }
  return outL.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', stk: STK.map(([a, l]) => [r3(a), r3(Math.min(l, 99))]), you: YOU_F.map(([a, b]) => [r3(a), r3(b)]), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['900 150px Fraunces', '700 74px Fraunces', '900 96px Fraunces', '800 60px Inter', '800 54px JBM', '800 84px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '800 96px JBM', '800 72px JBM', '800 17px JBM', '800 40px JBM', '700 30px Figtree'].map(f => document.fonts.load(f)))).then(() => {
  for (const f of bigCoin.children) if (f.userData.tx) { const { cv, tx, txt } = f.userData.tx, x = cv.getContext('2d'); x.clearRect(0, 0, 128, 128); x.fillStyle = '#FFE08A'; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); x.fillStyle = '#7A4A00'; x.font = '800 84px JBM'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 64, 70); tx.needsUpdate = true; }
  fitHook(); drawBoard('chalk', 0); boardLast = 'chalk'; renderAt(0); window.__ready = true; });
