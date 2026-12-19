// Double or Nothing (episode 80, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a busy food court at lunchtime, open on three sides, a roof overhead. Sixteen round tables in a 4 x 4 grid,
// stalls along the back with a big menu board above them. At your table (amber, the ring) your friend has just lost a coin toss; a small pile
// of coins is yours. "Double or nothing?": the whole food court is playing. At the turn the menu board flips into a trading screen.
// "Say yes four times": every table plays four rounds; piles double or vanish, 16 -> 8 -> 4 -> 2; your pile, sixteen coins high, goes on
// "one loss takes it all" and one table in sixteen keeps a tower of 32. The board then runs your account all in, trade after trade, to $0.
// Rehook: a gold coin, 60% heads, over your table. The study (Haghani & Dewey 2016): the tables fill with 61 players, each with a coin;
// 17 of them go grey (28% went broke); then, betting a tenth at a time, they all come back. Over lunch you keep your wallet; on your phone,
// your whole account. Golden, then sunset light; your friend tosses the coin again.
import * as THREE from 'three';
import { SKIN, rng, GB, person, crowdGeos, TABLE_TOP, TABLE_LEG, TABLE_BASE, PLATE, CUP_SAUCER, house, bushTree, lamp } from './kit.js';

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
const OPEN = Object.assign({ words: 'quote', text: 'captions', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                             // the whole food court tosses at once; your friend pushes in a matching pile
  nothing1: wt(1, 'nothing?”'), friend1: wt(1, 'friend,'), lost1: wt(1, 'lost'), toss1: wt(1, 'toss.'),
  turn: S(2) - 0.05, yes2: wt(2, 'yes'), every2: wt(2, 'every'), trade2: wt(2, 'trade.'),
  why: S(3) - 0.05,
  b4: S(4) - 0.05, four4: wt(4, 'four'), keep4: wt(4, 'keep'), one4: wt(4, 'one'), sixteen4: wt(4, 'sixteen.'),
  b5: S(5) - 0.05, fair5: wt(5, 'fair.'), but5: wt(5, 'but'), loss5: wt(5, 'loss'), all5: wt(5, 'all.'),
  b6: S(6) - 0.05, risk6: wt(6, 'risk'), whole6: wt(6, 'whole'), account6: wt(6, 'account'), trade6: wt(6, 'trade.'), same6: wt(6, 'same'), game6: wt(6, 'game.'),
  rehook: S(7) - 0.05, edge7: wt(7, 'edge.'), save7: wt(7, 'save'),
  b8: S(8) - 0.05, n61: wt(8, '61'), students8: wt(8, 'students'), coin8: wt(8, 'coin.'),
  b9: S(9) - 0.05, heads9: wt(9, 'heads'), six9: wt(9, 'six'),
  b10: S(10) - 0.05, quarter10: wt(10, 'quarter'), broke10: wt(10, 'broke.'),
  b11: S(11) - 0.05, tenth11: wt(11, 'tenth'), nobody11: wt(11, 'nobody'),
  b12: S(12) - 0.05, lunch12: wt(12, 'lunch,'), wallet12: wt(12, 'wallet.'), trade12: wt(12, 'trade,'), whole12: wt(12, 'whole'), account12: wt(12, 'account.'),
  b13: S(13) - 0.05, maybe1: wt(13, 'maybe', 0), unlucky: wt(13, 'unlucky.'), maybe2: wt(13, 'maybe', 1), all13: wt(13, 'all,'),
  end: E(13),
};
T.use = T.end + 0.3;
T.land0 = 0.82;                                                                           // the toss your friend loses lands
T.R = [T.four4 + 0.12, T.keep4 + 0.02, T.one4 + 0.05, T.all5 + 0.02];                     // the four rounds: three in sentence 4, the last on "all"
T.flipB = T.every2 + 0.05; T.flipE = T.trade2 + 0.35;                                     // the menu board turns into a trading screen
T.tr = [T.account6 + 0.1, T.trade6 + 0.05, T.same6 + 0.02];                               // three trades, all in: win, win, wiped
T.pop0 = T.n61 + 0.05; T.pop1 = T.coin8 - 0.25;                                           // the 61 players take their seats
T.grey = T.quarter10 + 0.02; T.back = T.nobody11 - 0.1;                                   // 17 go broke; with a tenth a flip they come back
T.wal0 = T.lunch12 + 0.35; T.walBack = T.wallet12 + 0.25; T.ph0 = T.trade12 - 0.1;
T.flipBack = T.maybe1 + 0.6;                                                              // the board turns back into a menu
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 70, 420);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.1, 3000);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.25; sun.shadow.camera.near = 1; sun.shadow.camera.far = 420; scene.add(sun, sun.target);
const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, glow, az, el) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, glow, az, el });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF4ECD2, 0xF2E8D6, 0xFFF1D6, 2.8, 0xFFF3E0, 0xC9926A, 2.05, 0, 40, 58),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6D6A8, 0xFFC878, 2.6, 0xFFE2BE, 0xB07A50, 1.95, 0.35, 62, 34),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEEA27A, 0xFFA060, 2.3, 0xF2CFC8, 0x9A6A50, 1.9, 0.85, 70, 22),
};
// lunchtime light through the open sides for the whole story; golden on the hit, sunset on the last line
const SKY = [[0, 'DAY'], [T.b12 - 0.2, 'DAY'], [T.maybe1 - 0.1, 'GOLDEN'], [T.maybe2 + 0.2, 'GOLDEN'], [T.end + 2.2, 'SUNSET'], [DUR + 1, 'SUNSET']];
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
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return { cv, g: cv.getContext('2d'), tx }; }
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const ctext = (g, s, x, y, font, col, al = 'center') => { g.font = font; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };

// ───────────────────────── the food court: 22 x 20 m, open on three sides, a flat roof at 6.8 m (seen only from below)
const FX = 11, FZ0 = -10.5, FZ1 = 9, RH = 6.8;
const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xC9C3B2 })); ground.receiveShadow = true; scene.add(ground);
const court = new GB(), courtNS = new GB();                                                     // courtNS: parts that cast no shadow (the roof would darken everything)
for (let i = -11; i < 11; i++) for (let k = -10; k < 9; k++) court.box(0.98, 0.02, 0.98, (i + k) & 1 ? 0xEFE7D6 : 0xDCD2BE, i + 0.5, 0.01, k + 0.5);     // floor tiles
court.box(2 * FX + 0.6, 0.12, FZ1 - FZ0 + 0.6, 0xB8B0A0, 0, -0.04, (FZ0 + FZ1) / 2);
// columns round the edge (green, with white bands), beams under the roof
for (const x of [-FX, -FX / 2, 0, FX / 2, FX]) for (const z of [FZ0 + 0.3, FZ1]) { if (x === 0) continue; court.cyl(0.22, 0.24, RH, 10, 0x2F8A6A, x, RH / 2, z); court.cyl(0.27, 0.27, 0.2, 10, 0xF2EEE2, x, 1.1, z); }
for (const sx of [-1, 1]) for (let z = FZ0 + 5; z < FZ1; z += 5) { court.cyl(0.22, 0.24, RH, 10, 0x2F8A6A, sx * FX, RH / 2, z); court.cyl(0.27, 0.27, 0.2, 10, 0xF2EEE2, sx * FX, 1.1, z); }
court.box(2 * FX + 0.5, 0.22, 0.22, 0x2F8A6A, 0, RH - 0.11, FZ0 + 0.3); for (const sx of [-1, 1]) court.box(0.22, 0.22, FZ1 - FZ0, 0x2F8A6A, sx * FX, RH - 0.11, (FZ0 + FZ1) / 2);   // a thin frame round the glass roof
// the back: a wall with six stalls, counters, steam, stools for the queue
const STALLS = ['NOODLES', 'RICE', 'SATAY', 'DRINKS', 'ROTI', 'DESSERT'], STALL_C = [0xD9534A, 0xE8A23A, 0x3FA36A, 0x3B8FD0, 0xC9762E, 0xD9649A];
courtNS.box(2 * FX, RH, 0.4, 0xEDE4D0, 0, RH / 2, FZ0 - 0.2);
STALLS.forEach((nm, i) => { const x = -8.75 + i * 3.5, c = STALL_C[i];
  court.box(3.3, 1.05, 1.1, 0xF4EFE4, x, 0.525, FZ0 + 1.25); court.box(3.4, 0.08, 1.2, c, x, 1.09, FZ0 + 1.25);            // counter
  court.box(3.3, 2.6, 0.12, 0xFFFFFF, x, 1.3, FZ0 + 0.12); court.box(0.12, 3.1, 1.7, 0xD8D0C0, x - 1.72, 1.55, FZ0 + 0.85);   // back panel, divider
  court.box(3.3, 0.12, 1.7, c, x, 2.95, FZ0 + 0.85, 0.12, 0, 0);                                                              // little roof
  for (let k = 0; k < 4; k++) court.cyl(0.13, 0.11, 0.18, 10, [0xE9E4DA, 0xC9CED6, 0xF2D27A, 0x9A6A44][(k + i) % 4], x - 1.1 + k * 0.72, 1.22, FZ0 + 1.25);   // pots and bowls
});
courtNS.box(2 * FX, 0.3, 0.6, 0x2F8A6A, 0, 3.3, FZ0 + 0.3);
// outside: trees and houses beyond the open sides (the place reads as a town at lunchtime)
{ const tr = rng(8001); for (const [x, z] of [[-14.5, -6], [-15, 1], [-14.2, 7.5], [14.6, -5], [15, 2.5], [14.4, 8], [-6, 13.5], [7, 14], [-17, -12], [17, -11.5]]) { const b = bushTree(4.2 + tr() * 1.5, tr); b.position.set(x, 0, z); scene.add(b); }
  for (const [x, z, w, h, c, ry] of [[-21, -2, 6, 5.5, 0xE0A65A, Math.PI / 2], [21, -3, 7, 6.2, 0xB8644A, -Math.PI / 2], [-20, 9, 5, 4.8, 0x8FB7C9, Math.PI / 2], [20, 10, 6, 5.2, 0xE8D3A6, -Math.PI / 2], [0, -17, 9, 7, 0xC97E5A, 0]]) { const m = house(w, h, 5, { color: c, rand: tr, front: 1 }); m.position.set(x, 0, z); m.rotation.y = ry; scene.add(m); }
  for (const [x, z] of [[-12.5, 10.5], [12.5, 10.5]]) { const l = lamp(5.5); l.position.set(x, 0, z); scene.add(l); } }
// planters along the front
for (const x of [-9, -6.4, 6.4, 9]) { court.box(1.4, 0.5, 0.6, 0x9A6A44, x, 0.25, FZ1 - 0.6); court.ball(0.5, 1, 0x4C9A62, x - 0.3, 0.75, FZ1 - 0.6, 1, 0.75, 0.9); court.ball(0.42, 1, 0x3F8F57, x + 0.35, 0.72, FZ1 - 0.55, 1, 0.8, 0.9); }
const courtM = court.mesh(); scene.add(courtM);
const courtNM = courtNS.mesh(); courtNM.castShadow = false; scene.add(courtNM);
const roof = new THREE.Mesh(new THREE.PlaneGeometry(2 * FX + 0.8, FZ1 - FZ0 + 0.8).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xCFEFFF, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide, fog: false })); roof.position.set(0, RH, (FZ0 + FZ1) / 2); scene.add(roof);   // a glass roof: the camera can look in from above
// ceiling fans and pendant lamps
const FANS = []; if (false) { for (const x of [-5.5, 0, 5.5]) for (const z of [-5.5, 0.5, 5.5]) { const g = new THREE.Group(), b = new GB(); b.cyl(0.03, 0.03, 0.9, 5, 0x5A5F66, 0, 0.45, 0); b.cyl(0.16, 0.18, 0.14, 10, 0xE6E0D2, 0, 0, 0);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; b.box(0.9, 0.02, 0.16, 0x8A6A44, Math.cos(a) * 0.55, -0.02, Math.sin(a) * 0.55, 0, -a, 0); }
    const m = b.mesh(); m.castShadow = false; g.add(m); g.position.set(x, RH - 1.05, z); scene.add(g); FANS.push(g); } }
const LAMP_M = new THREE.MeshBasicMaterial({ color: 0xFFE9B8, toneMapped: false });
if (false) { const lb = new GB(), gb = new GB(); for (const x of [-7.5, -2.75, 2.75, 7.5]) for (const z of [-7.8, -3, 2, 6.5]) { gb.cyl(0.015, 0.015, 1.4, 4, 0x3A3E46, x, RH - 0.7, z); gb.cone(0.28, 0.24, 10, 0x2F8A6A, x, RH - 1.45, z); lb.ball(0.1, 0, 0xFFFFFF, x, RH - 1.58, z); }
  const gm = gb.mesh(); gm.castShadow = false; scene.add(gm); scene.add(new THREE.Mesh(lb.geo(), LAMP_M)); }
const warm = new THREE.PointLight(0xFFD9A0, 0, 30, 1.2); warm.position.set(-1.6, 4.5, 3.5); scene.add(warm);

// ───────────────────────── the big menu board over the stalls (it becomes the trading screen)
const BX = 0, BY = 4.85, BZ = FZ0 + 0.45, BW = 6.6, BH = 2.48;
const boardG = new THREE.Group(); boardG.position.set(BX, BY, BZ); scene.add(boardG);
{ const b = new GB(); b.box(BW + 0.3, BH + 0.3, 0.16, 0x23262E, 0, 0, -0.06); const m = b.mesh(); m.castShadow = false; boardG.add(m); }
const BRD = canvasTex(1100, 414);
const brdM = new THREE.MeshBasicMaterial({ map: BRD.tx, toneMapped: false, fog: false });
const brdPlane = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), brdM); brdPlane.position.z = 0.03; boardG.add(brdPlane);
// stall signs (drawn once the fonts are in)
const SIGNS = STALLS.map((nm, i) => { const c = canvasTex(400, 110); const m = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 0.8), new THREE.MeshLambertMaterial({ map: c.tx })); m.position.set(-8.75 + i * 3.5, 2.45, FZ0 + 0.2); scene.add(m); return c; });
function drawSigns() { SIGNS.forEach((c, i) => { const g = c.g; g.fillStyle = '#' + STALL_C[i].toString(16).padStart(6, '0'); rr(g, 4, 4, 392, 102, 18); g.fill(); ctext(g, STALLS[i], 200, 58, '900 58px Figtree', '#FFFFFF'); c.tx.needsUpdate = true; }); }

// ───────────────────────── tables (4 x 4), stools, people
const TX = [-4.8, -1.6, 1.6, 4.8], TZ = [-5.4, -2.2, 1.0, 4.2], TH = 0.75;
const TABLES = []; for (const z of TZ) for (const x of TX) TABLES.push({ x, z });
const YT = 13;                                                                                    // your table: front row, left of centre
const SEATS = [[-0.95, 0, 'W'], [0.95, 0, 'E'], [0, -0.95, 'N'], [0, 0.95, 'S']];
const faceTo = (dx, dz) => Math.atan2(-dz, dx);
const MATV = new THREE.MeshLambertMaterial({ vertexColors: true });
function meshOf(geo, mat = MATV) { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; return m; }
{ const sb = new GB(); for (const tb of TABLES) { for (const [dx, dz] of SEATS) { sb.cyl(0.2, 0.2, 0.06, 10, 0xD9534A, tb.x + dx * 1.05, 0.46, tb.z + dz * 1.05); sb.cyl(0.04, 0.05, 0.44, 6, 0x5A5F66, tb.x + dx * 1.05, 0.22, tb.z + dz * 1.05); }
    const top = meshOf(TABLE_TOP), leg = meshOf(TABLE_LEG), base = meshOf(TABLE_BASE); top.position.set(tb.x, TH, tb.z); top.scale.set(1.18, 1, 1.18); leg.position.set(tb.x, 0, tb.z); leg.scale.y = TH - 0.05; base.position.set(tb.x, 0, tb.z); scene.add(top, leg, base);
    for (const [dx, dz] of [[-0.42, 0.12], [0.42, -0.12]]) { const p = meshOf(PLATE); p.position.set(tb.x + dx, TH, tb.z + dz); scene.add(p); }
    const cup = meshOf(CUP_SAUCER); cup.position.set(tb.x + 0.1, TH, tb.z - 0.38); scene.add(cup); }
  scene.add(sb.mesh()); }
// a bowl of noodles on every plate (one merged mesh)
{ const nb = new GB(); for (const tb of TABLES) for (const [dx, dz] of [[-0.42, 0.12], [0.42, -0.12]]) { nb.cyl(0.13, 0.09, 0.08, 10, 0xF6F2EA, tb.x + dx, TH + 0.06, tb.z + dz); nb.cyl(0.115, 0.115, 0.012, 10, 0xE8C46A, tb.x + dx, TH + 0.1, tb.z + dz); } scene.add(nb.mesh()); }
// seated people: instanced bodies, heads and hair. Slots: 16 tables x 4 seats. W/E are lunch diners from frame 0; N/S fill with the study's players.
const CG = crowdGeos(); const R = rng(8003);
const HAIRS = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0x8A3A22];
const TOPS = [0x3B6FB8, 0xC8423A, 0x2FA39A, 0x7A4FA0, 0xE8E2D0, 0x23315E, 0x4C9A62, 0xD94F70, 0x5E6B7A, 0xE0A23A];
const SEAT_Y = -0.36;
const SLOTS = [];
TABLES.forEach((tb, ti) => SEATS.forEach(([dx, dz, nm], si) => {
  if (ti === YT && (nm === 'W' || nm === 'E')) return;                                         // you and your friend are separate figures
  if ((ti === 2 && nm === 'N') || (ti === 7 && nm === 'S') || (ti === 11 && nm === 'N')) return;   // 64 seats, 61 players: three seats stay empty
  SLOTS.push({ ti, nm, x: tb.x + dx, z: tb.z + dz, f: faceTo(-dx, -dz), top: TOPS[Math.floor(R() * TOPS.length)], skin: SKIN[Math.floor(R() * 5)], hair: HAIRS[Math.floor(R() * 6)], ph: R() * 6.28, study: nm === 'N' || nm === 'S' });
}));
// when the study's players sit down: table by table, from the back
SLOTS.forEach(s => { s.popT = s.study ? lerp(T.pop0, T.pop1, (TZ.indexOf(TABLES[s.ti].z) * 4 + TX.indexOf(TABLES[s.ti].x)) / 15 + (s.nm === 'S' ? 0.02 : 0)) : -9; });
// the 17 who go broke (28% of 61): chosen once, never you or your friend
{ const pick = rng(8017), idx = SLOTS.map((_, i) => i); for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(pick() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; } idx.slice(0, 17).forEach((i, k) => { SLOTS[i].broke = T.grey + k * 0.035; }); }
const NS = SLOTS.length;
const sB = new THREE.InstancedMesh(CG.body, new THREE.MeshLambertMaterial({ vertexColors: true }), NS), sHd = new THREE.InstancedMesh(CG.head, new THREE.MeshLambertMaterial({ vertexColors: true }), NS), sHr = new THREE.InstancedMesh(CG.hair, new THREE.MeshLambertMaterial({ vertexColors: true }), NS);
const _c = new THREE.Color(), _g = new THREE.Color(0x5C606A), _gs = new THREE.Color(0x9A9EA8);
function colourSlots(t) { SLOTS.forEach((s, i) => { const gy = s.broke ? seg(t, s.broke, s.broke + 0.25) * (1 - seg(t, T.back + (i % 5) * 0.05, T.back + 0.3 + (i % 5) * 0.05)) : 0;
    sB.setColorAt(i, _c.set(s.top).lerp(_g, gy * 0.97)); sHd.setColorAt(i, _c.set(s.skin).lerp(_gs, gy * 0.75)); sHr.setColorAt(i, _c.set(s.hair).lerp(_g, gy * 0.6)); });
  for (const m of [sB, sHd, sHr]) m.instanceColor.needsUpdate = true; }
for (const m of [sB, sHd, sHr]) { m.frustumCulled = false; m.castShadow = true; scene.add(m); }
colourSlots(0);
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _p4 = new THREE.Vector3(), _s4 = new THREE.Vector3(), _ax = new THREE.Vector3(0, 1, 0), _axx = new THREE.Vector3(1, 0, 0), _q5 = new THREE.Quaternion();
const lostAt = ti => { const L = ROUND_LOSS[ti]; return L == null ? 99 : T.R[L]; };          // when this table lost its pile (it slumps for a moment)
function updateSlots(t) {
  SLOTS.forEach((s, i) => { const sc = s.study ? back(seg(t, s.popT, s.popT + 0.35)) * (1 - seg(t, T.b12 - 0.45 + (i % 7) * 0.03, T.b12 - 0.1 + (i % 7) * 0.03)) : 1, gy = s.broke ? seg(t, s.broke, s.broke + 0.25) * (1 - seg(t, T.back + (i % 5) * 0.05, T.back + 0.3 + (i % 5) * 0.05)) : 0;
    const lt = lostAt(s.ti), slump = t < T.pop0 ? win(t, lt, lt + 1.1, 0.12, 0.4) : 0, hop = t < T.pop0 ? 0.06 * Math.max(0, Math.sin(Math.PI * seg(t, T.R[WON_AT[s.ti] ?? 9] ?? 99, (T.R[WON_AT[s.ti] ?? 9] ?? 99) + 0.4))) : 0;
    const lean = 0.26 * gy + 0.2 * slump, bob = 0.012 * Math.sin(t * 1.9 + s.ph) * (1 - gy);
    _q4.setFromAxisAngle(_ax, s.f + 0.12 * Math.sin(t * 0.6 + s.ph) * (1 - gy)); _q5.setFromAxisAngle(_axx, 0); const yy = SEAT_Y - 0.1 * gy + hop;
    _s4.set(Math.max(0.0001, sc), Math.max(0.0001, sc * (1 - 0.1 * gy)), Math.max(0.0001, sc));
    // lean forward (towards the table) when broke or after a lost round: move the head towards the table
    const fx = -Math.cos(s.f) * 0, fz = 0, hx0 = Math.cos(s.f) * lean, hz0 = -Math.sin(s.f) * lean;
    _p4.set(s.x + fx, yy, s.z + fz); _m4.compose(_p4, _q4, _s4); sB.setMatrixAt(i, _m4);
    _p4.set(s.x + hx0, yy + (1.43 + bob - 0.12 * gy - 0.08 * slump) * sc, s.z + hz0); _m4.compose(_p4, _q4, _s4); sHd.setMatrixAt(i, _m4); sHr.setMatrixAt(i, _m4); });
  for (const m of [sB, sHd, sHr]) m.instanceMatrix.needsUpdate = true;
}
// people walking with trays along the aisles, and the cooks behind the counters
const WALK = [{ a: [-9.5, 6.9], b: [9.5, 6.9], v: 1.15, o: 0.0, top: 0x3B6FB8 }, { a: [8.2, -7.6], b: [8.2, 6.5], v: 0.9, o: 0.35, top: 0xD9664A }, { a: [-8.2, 6.5], b: [-8.2, -7.6], v: 1.0, o: 0.6, top: 0x4C9A62 },
  { a: [9.5, -7.4], b: [-9.5, -7.4], v: 0.85, o: 0.2, top: 0xE8E2D0 }, { a: [-9.5, 2.6], b: [9.5, 2.6], v: 0.7, o: 0.75, top: 0x7A4FA0 }, { a: [3.2, -7.6], b: [3.2, 8.5], v: 1.05, o: 0.5, top: 0xE0A23A }];
const COOKS = STALLS.map((_, i) => ({ x: -8.75 + i * 3.5 + 0.4, z: FZ0 + 0.55 }));
const NW = WALK.length + COOKS.length;
const wB = new THREE.InstancedMesh(CG.body, new THREE.MeshLambertMaterial({ vertexColors: true }), NW), wHd = new THREE.InstancedMesh(CG.head, new THREE.MeshLambertMaterial({ vertexColors: true }), NW), wHr = new THREE.InstancedMesh(CG.hair, new THREE.MeshLambertMaterial({ vertexColors: true }), NW);
{ const wr = rng(8005); WALK.forEach((p, i) => { wB.setColorAt(i, _c.set(p.top)); wHd.setColorAt(i, _c.set(SKIN[Math.floor(wr() * 5)])); wHr.setColorAt(i, _c.set(HAIRS[Math.floor(wr() * 6)])); });
  COOKS.forEach((p, k) => { const i = WALK.length + k; wB.setColorAt(i, _c.set(0xF6F2EA)); wHd.setColorAt(i, _c.set(SKIN[Math.floor(wr() * 5)])); wHr.setColorAt(i, _c.set(0xF6F2EA)); }); }
for (const m of [wB, wHd, wHr]) { m.frustumCulled = false; m.castShadow = true; scene.add(m); }
const TRAY = new THREE.InstancedMesh(new GB().box(0.5, 0.04, 0.36, 0xC9762E, 0, 0, 0).box(0.14, 0.08, 0.14, 0xF6F2EA, -0.1, 0.05, 0).box(0.1, 0.12, 0.1, 0x3B8FD0, 0.12, 0.07, 0.05).geo(), MATV, WALK.length); TRAY.castShadow = true; TRAY.frustumCulled = false; scene.add(TRAY);
const walkPos = (p, t) => { const L = Math.hypot(p.b[0] - p.a[0], p.b[1] - p.a[1]), per = 2 * L / p.v, u = (((t / per + p.o) % 1) + 1) % 1, f = u < 0.5 ? u * 2 : 2 - u * 2, dir = u < 0.5 ? 1 : -1;
  return [lerp(p.a[0], p.b[0], f), lerp(p.a[1], p.b[1], f), Math.atan2(-(p.b[1] - p.a[1]) * dir, (p.b[0] - p.a[0]) * dir)]; };
function updateWalkers(t) {
  WALK.forEach((p, i) => { const [x, z, f] = walkPos(p, t), bob = 0.035 * Math.abs(Math.sin(t * 7 + i)); _q4.setFromAxisAngle(_ax, f); _s4.setScalar(1);
    _p4.set(x, bob, z); _m4.compose(_p4, _q4, _s4); wB.setMatrixAt(i, _m4); _p4.set(x, 1.43 + bob, z); _m4.compose(_p4, _q4, _s4); wHd.setMatrixAt(i, _m4); wHr.setMatrixAt(i, _m4);
    _p4.set(x + Math.cos(f) * 0.42, 1.0 + bob, z - Math.sin(f) * 0.42); _m4.compose(_p4, _q4, _s4); TRAY.setMatrixAt(i, _m4); });
  COOKS.forEach((p, k) => { const i = WALK.length + k, sway = 0.25 * Math.sin(t * 1.3 + k); _q4.setFromAxisAngle(_ax, faceTo(0, 1) + sway); _s4.setScalar(1); _p4.set(p.x + 0.3 * Math.sin(t * 0.7 + k * 2), 0, p.z); _m4.compose(_p4, _q4, _s4); wB.setMatrixAt(i, _m4); _p4.y = 1.43; _m4.compose(_p4, _q4, _s4); wHd.setMatrixAt(i, _m4); wHr.setMatrixAt(i, _m4); });
  for (const m of [wB, wHd, wHr, TRAY]) m.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── you and your friend (figures with one moving arm)
function figure(o = {}) {
  const g = new THREE.Group(), top = o.robe;
  const body = person({ robe: top, skin: o.skin, short: o.short, s: o.s ?? 1.0 }); g.add(body);
  const arm = new THREE.Group(); { const b = new GB(); b.cyl(0.07, 0.08, 0.52, 6, top, 0, -0.26, 0); b.ball(0.085, 0, o.skin, 0, -0.52, 0); arm.add(b.mesh()); }
  arm.position.set(0.1, 1.18, o.left ? -0.27 : 0.27); arm.rotation.z = 0.15; g.add(arm);
  g.userData = { arm, body }; scene.add(g); return g;
}
const YTB = TABLES[YT], YOU0 = [YTB.x - 0.95, YTB.z], FR0 = [YTB.x + 0.95, YTB.z];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const youG = figure({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, left: true }); youG.userData.body.material = YOU_MAT; youG.position.set(YOU0[0], SEAT_Y, YOU0[1]); youG.rotation.y = faceTo(1, 0);
const friendG = figure({ robe: 0x2FA39A, skin: SKIN[1], short: 0x1C1C22 }); friendG.position.set(FR0[0], SEAT_Y, FR0[1]); friendG.rotation.y = faceTo(-1, 0);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.72, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false })); scene.add(youRing);
// a wallet and a phone for the hit
const wallet = new THREE.Group(); { const b = new GB(); b.box(0.2, 0.035, 0.13, 0x6B3F22, 0, 0.018, 0); b.box(0.2, 0.012, 0.02, 0x8A5A34, 0, 0.04, 0.05); wallet.add(b.mesh()); } scene.add(wallet);
const phone = new THREE.Group(); { const b = new GB(); b.box(0.05, 0.3, 0.16, 0x22262E, 0, 0, 0); phone.add(b.mesh()); const s = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.25, 0.13), new THREE.MeshBasicMaterial({ color: 0x8FDCFF, toneMapped: false })); s.position.x = 0.028; phone.add(s); }
phone.position.set(0.08, -0.6, 0); phone.rotation.z = -1.2; youG.userData.arm.add(phone);

// ───────────────────────── coins: piles on every table (instanced discs), coins in the air (sprites), the big coin
// the four rounds. Table piles start at 2 coins; a round doubles the pile or takes it. 16 -> 8 -> 4 -> 2 -> 1 (yours goes in round 4).
const ALIVE = [[...Array(16).keys()], [13, 6, 0, 3, 9, 10, 15, 4], [13, 6, 9, 3], [13, 6], [6]];
const ROUND_LOSS = {}, WON_AT = {};
for (let r = 0; r < 4; r++) for (const ti of ALIVE[r]) { if (ALIVE[r + 1].includes(ti)) WON_AT[ti] = r; else ROUND_LOSS[ti] = r; }
const pileAt = (ti, t) => { let n = 2; for (let r = 0; r < 4; r++) { if (!ALIVE[r].includes(ti) || t < T.R[r] + 0.05) break; n = ALIVE[r + 1].includes(ti) ? n * 2 : 0; } return n; };
const tableAlive = (ti, t) => pileAt(ti, t) > 0;
const MAXC = 32, CR = 0.075, CTH = 0.024;
const coinsI = new THREE.InstancedMesh(new THREE.CylinderGeometry(CR, CR, CTH * 0.92, 16), new THREE.MeshLambertMaterial({ color: 0xF2B526, emissive: 0x8A5A00, emissiveIntensity: 0.35 }), 16 * MAXC); coinsI.castShadow = true; coinsI.frustumCulled = false; scene.add(coinsI);
const pileXZ = ti => { const tb = TABLES[ti]; return ti === YT ? [tb.x - 0.12, tb.z + 0.26] : [tb.x - 0.05, tb.z + 0.3]; };
function updatePiles(t) {
  for (let ti = 0; ti < 16; ti++) { const [px, pz] = pileXZ(ti); let n = pileAt(ti, t), prev = n;
    // which round just happened at this table?
    let rj = -1; for (let r = 0; r < 4; r++) if (ALIVE[r].includes(ti) && t >= T.R[r] + 0.05 && t < T.R[r] + 0.6) rj = r;
    if (rj >= 0) prev = rj === 0 ? 2 : (pileAt(ti, T.R[rj] - 0.01));
    const lost = rj >= 0 && n === 0, won = rj >= 0 && n > prev, u = rj >= 0 ? seg(t, T.R[rj] + 0.05, T.R[rj] + 0.55) : 1;
    const show = t >= T.pop0 - 0.3 ? 0 : 1;                                                     // the piles go when the study begins
    for (let k = 0; k < MAXC; k++) { const i = ti * MAXC + k; let vis = 0, y = TH + 0.012 + k * CTH, x = px, z = pz;
      if (ti === YT && k >= 2 && k < 4 && t < T.R[0] + 0.55) {                                   // beat 2: your friend pushes in a matching pile; round 1 stacks it on yours
        const b2 = seg(t, T.beat2, T.beat2 + 0.45), m = seg(t, T.R[0] + 0.05, T.R[0] + 0.5);
        vis = b2 > 0 ? 1 : 0; x = lerp(lerp(FR0[0] - 0.55, px + 0.19, eo(b2)), px, eio(m)); y = TH + 0.012 + lerp((k - 2) * CTH, k * CTH, eio(m)) + 0.12 * Math.sin(Math.PI * m);
      }
      else if (lost && k < prev) { vis = 1 - seg(u, 0.35, 1); const dir = ti === YT ? 1 : -1; x = px + 0.6 * eio(u) * dir * (1 + k % 3 * 0.1); y += 0.25 * Math.sin(Math.PI * u) - 0.02 * k * eio(u); }
      else if (won && k >= prev && k < n) { const uu = c01((u - (k - prev) / (n - prev) * 0.5) / 0.5); vis = uu > 0 ? 1 : 0; y += 0.5 * (1 - eo(uu)); }
      else if (k < n) vis = 1;
      if (ti === YT && t >= T.R[3] + 0.6) vis = 0;                                               // yours is gone after round 4
      vis *= show; _p4.set(x, y, z); _s4.setScalar(Math.max(0.0001, vis)); _m4.compose(_p4, _q4.identity(), _s4); coinsI.setMatrixAt(i, _m4); } }
  coinsI.instanceMatrix.needsUpdate = true;
}
// coins in the air: one over each table (the rounds), the toss at your table, one over each player in the study
const COIN_TX = (() => { const c = canvasTex(256, 256), g = c.g; const gr = g.createRadialGradient(110, 100, 20, 128, 128, 124); gr.addColorStop(0, '#FFE58A'); gr.addColorStop(1, '#D89A14'); g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = '#A86E06'; g.lineWidth = 10; g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 88, 0, 7); g.stroke(); c.tx.needsUpdate = true; return c.tx; })();
const COIN_SM = new THREE.SpriteMaterial({ map: COIN_TX, transparent: true, depthWrite: false });
const airCoins = TABLES.map(() => { const s = new THREE.Sprite(COIN_SM); s.scale.setScalar(0.3); scene.add(s); return s; });
const tossCoin = new THREE.Sprite(COIN_SM); tossCoin.scale.setScalar(0.42); scene.add(tossCoin);
const playerCoins = SLOTS.map(() => { const s = new THREE.Sprite(COIN_SM); s.scale.setScalar(0.24); scene.add(s); return s; });
const youPC = new THREE.Sprite(COIN_SM), frPC = new THREE.Sprite(COIN_SM); for (const s of [youPC, frPC]) { s.scale.setScalar(0.24); scene.add(s); }
const B2T = [1, 4, 6, 9, 11, 14, 2, 8];                                                        // beat 2: these tables toss at the same moment
function flipCoin(sp, x, y0, z, t, t0, t1, size = 0.3, hgt = 1.1) {                             // a coin tossed at t0, landing at t1
  if (t < t0 || t > t1 + 0.05) { sp.visible = false; return; }
  const u = seg(t, t0, t1); sp.visible = true; sp.position.set(x, y0 + hgt * 4 * u * (1 - u), z); sp.scale.set(size * Math.max(0.08, Math.abs(Math.cos(u * Math.PI * 7))), size, 1);
}
// the big coin over your table: 50/50, then gold with 60%; over the court: HEADS 60%
const BIGC = canvasTex(512, 512); let bigKey = '';
function drawBig(kind) { if (kind === bigKey) return; bigKey = kind; const g = BIGC.g; g.clearRect(0, 0, 512, 512);
  const gold = kind !== 'fair'; const gr = g.createRadialGradient(220, 200, 40, 256, 256, 250); gr.addColorStop(0, gold ? '#FFE58A' : '#F4F4F6'); gr.addColorStop(1, gold ? '#D89A14' : '#9EA4B0'); g.fillStyle = gr; g.beginPath(); g.arc(256, 256, 246, 0, 7); g.fill();
  g.strokeStyle = gold ? '#A86E06' : '#6E7480'; g.lineWidth = 18; g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 8; g.beginPath(); g.arc(256, 256, 190, 0, 7); g.stroke();
  if (kind === 'fair') { ctext(g, '50 : 50', 256, 236, '900 104px JBM', '#23262E'); ctext(g, 'FAIR', 256, 340, '900 60px Figtree', '#23262E'); }
  else if (kind === 'edge') { ctext(g, '60%', 256, 230, '900 150px JBM', '#3A2400'); ctext(g, 'HEADS', 256, 350, '900 62px Figtree', '#3A2400'); }
  BIGC.tx.needsUpdate = true; }
const bigCoin = new THREE.Sprite(new THREE.SpriteMaterial({ map: BIGC.tx, transparent: true, depthWrite: false })); bigCoin.scale.setScalar(1.3); scene.add(bigCoin);
const bigGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(255,214,110,0.9)', 'rgba(255,214,110,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(bigGlow);

// ───────────────────────── the board's pictures
let brdKey = '';
function drawBoard(t) {
  const mode = t < (T.flipB + T.flipE) / 2 || t >= T.flipBack + 0.3 ? 'menu' : t < T.b6 - 0.1 ? 'tables' : t < T.rehook - 0.05 ? 'trades' : t < T.b8 - 0.1 ? 'edge' : t < T.b10 - 0.1 ? 'study' : t < T.b11 - 0.1 ? 'broke' : t < T.b12 - 0.1 ? 'tenth' : 'you';
  // key: re-draw only when something on the board changes
  const alive = ALIVE.reduce((n, a, r) => (r > 0 && t >= T.R[r - 1] + 0.05 ? a.length : n), 16);
  const k = [mode, alive, ...T.tr.map(x => t >= x ? 1 : 0), t >= T.game6 ? 1 : 0, t >= T.sixteen4 ? 1 : 0, t >= T.edge7 ? 1 : 0, t >= T.students8 ? 1 : 0, t >= T.heads9 ? 1 : 0, t >= T.six9 ? 1 : 0, t >= T.broke10 ? 1 : 0, t >= T.nobody11 ? 1 : 0, t >= T.account12 ? 1 : 0, t >= T.whole12 ? 1 : 0,
    Math.floor(c01((t - T.tenth11) / 1.4) * 24)].join('|');
  if (k === brdKey) return; brdKey = k;
  const g = BRD.g, w = 1100, h = 414; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  if (mode === 'menu') {
    g.fillStyle = '#1E3A30'; g.fillRect(0, 0, w, h); g.strokeStyle = '#F2D38A'; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28);
    ctext(g, 'TODAY’S LUNCH', w / 2, 70, '900 58px Figtree', '#FFE7A8');
    const L = [['Noodle soup', '6.50'], ['Chicken rice', '5.00'], ['Satay (10)', '8.00'], ['Iced tea', '2.50']];
    L.forEach(([a, b], i) => { const x = i < 2 ? 70 : 590, y = 175 + (i % 2) * 110; ctext(g, a, x, y, '700 48px Figtree', '#F4F0E2', 'left'); ctext(g, b, x + 440, y, '800 48px JBM', '#FFC84A', 'right'); });
    BRD.tx.needsUpdate = true; return; }
  g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h);
  if (mode === 'tables') {                                                                       // after the turn: the sixteen tables, live
    ctext(g, 'DOUBLE OR NOTHING · 16 TABLES', w / 2, 52, '800 40px Inter', '#FFD27A');
    for (let i = 0; i < 16; i++) { const on = tableAlive(i, t), x = 110 + (i % 8) * 125, y = 150 + Math.floor(i / 8) * 110; g.globalAlpha = on ? 1 : 0.25;
      g.fillStyle = i === YT ? '#F7A600' : on ? '#3BE08E' : '#5A5F6E'; g.beginPath(); g.arc(x, y, 40, 0, 7); g.fill(); if (!on) { g.strokeStyle = '#FF6B5B'; g.lineWidth = 7; g.beginPath(); g.moveTo(x - 26, y - 26); g.lineTo(x + 26, y + 26); g.stroke(); } g.globalAlpha = 1; }
    rr(g, 300, 300, 500, 90, 22); g.fillStyle = alive === 1 ? '#F7A600' : 'rgba(255,255,255,0.1)'; g.fill();
    ctext(g, alive === 1 ? '1 IN 16 KEEPS IT' : `STILL AHEAD: ${alive}`, 550, 346, '900 52px Figtree', alive === 1 ? '#1C1300' : '#FFFFFF');
  }
  if (mode === 'trades') {                                                                       // your account, all in on every trade
    ctext(g, 'YOUR ACCOUNT · ALL IN, EVERY TRADE', w / 2, 52, '800 40px Inter', '#FFD27A');
    const vals = ['$1,000', '$2,000', '$4,000', '$0'], res = ['', 'WIN', 'WIN', 'LOSS'];
    let shown = 0; T.tr.forEach((x, i) => { if (t >= x) shown = i + 1; });
    for (let i = 0; i < 4; i++) { const x = 140 + i * 272, on = i <= shown; g.globalAlpha = on ? 1 : 0.18;
      rr(g, x - 115, 110, 230, 150, 24); g.fillStyle = i === 3 && on ? '#FF5A4E' : i === shown ? '#F7A600' : 'rgba(255,255,255,0.1)'; g.fill();
      ctext(g, vals[i], x, 170, '900 54px JBM', i === shown && i < 3 ? '#1C1300' : '#FFFFFF'); if (res[i]) ctext(g, res[i], x, 232, '800 30px Inter', i === 3 ? '#FFFFFF' : i === shown ? '#1C1300' : '#3BE08E');
      if (i < 3) ctext(g, '→', x + 136, 185, '900 50px Figtree', 'rgba(255,255,255,0.5)'); g.globalAlpha = 1; }
    if (t >= T.game6) { rr(g, 330, 300, 440, 90, 22); g.fillStyle = '#FFFFFF'; g.fill(); ctext(g, 'SAME GAME', 550, 346, '900 56px Figtree', '#0B1024'); }
  }
  if (mode === 'edge') {
    ctext(g, 'YOUR EDGE', w / 2, 60, '800 42px Inter', '#FFD27A');
    if (t >= T.edge7) { ctext(g, 'HEADS 60%', w / 2, 200, '900 120px JBM', '#FFC84A'); ctext(g, 'enough to be safe?', w / 2, 330, '800 50px Figtree', 'rgba(255,255,255,0.8)'); }
    else ctext(g, '?', w / 2, 220, '900 160px Figtree', '#FFC84A');
  }
  if (mode === 'study') {                                                                        // the coin test, 2016
    ctext(g, 'THE COIN TEST · 2016', w / 2, 52, '800 40px Inter', '#FFD27A');
    ctext(g, '61', 250, 190, '900 150px JBM', '#FFFFFF'); ctext(g, 'players', 250, 300, '800 40px Figtree', 'rgba(255,255,255,0.75)');
    if (t >= T.students8) { ctext(g, '$25', 560, 190, '900 120px JBM', '#FFFFFF'); ctext(g, 'each', 560, 300, '800 40px Figtree', 'rgba(255,255,255,0.75)'); }
    if (t >= T.heads9) { rr(g, 720, 110, 330, 230, 30); g.fillStyle = '#F7A600'; g.fill(); ctext(g, t >= T.six9 ? '6 in 10' : 'heads', 885, 200, '900 76px JBM', '#1C1300'); ctext(g, 'HEADS', 885, 290, '900 44px Figtree', '#1C1300'); }
    ctext(g, 'finance students and young professionals · 30 minutes', w / 2, 380, '600 28px Inter', 'rgba(255,255,255,0.6)');
  }
  if (mode === 'broke') {
    ctext(g, 'AFTER 30 MINUTES · A COIN ON THEIR SIDE', w / 2, 52, '800 38px Inter', '#FFD27A');
    for (let i = 0; i < 61; i++) { const x = 70 + (i % 16) * 40, y = 120 + Math.floor(i / 16) * 46, b = i % 61 < 17 && i % 4 !== 3 ? 1 : 0; }
    let bi = 0; for (let i = 0; i < 61; i++) { const x = 64 + (i % 16) * 38, y = 118 + Math.floor(i / 16) * 48, broke = [0, 3, 5, 9, 12, 14, 18, 21, 26, 29, 33, 37, 41, 46, 50, 55, 59].includes(i); g.fillStyle = broke ? '#7E838E' : '#3BE08E'; g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill(); if (broke) bi++; }
    ctext(g, '28%', 860, 175, '900 120px JBM', '#FF6B5B'); ctext(g, 'went broke', 860, 270, '800 46px Figtree', '#FFFFFF');
    if (t >= T.broke10) ctext(g, '18 bet it all on one flip', 860, 345, '800 34px Figtree', '#FFC84A');
  }
  if (mode === 'tenth') {                                                                        // a tenth of the pot a flip, against all in
    ctext(g, 'SAME COIN · BET A TENTH EACH FLIP', w / 2, 52, '800 38px Inter', '#FFD27A');
    const n = Math.floor(c01((t - T.tenth11) / 1.4) * 24), x0 = 80, dx = 26, y0 = 300;
    g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + 24 * dx, y0); g.stroke();
    const steady = [0, 1, 0.5, 1.4, 2.2, 1.8, 2.6, 3.4, 3, 3.9, 4.6, 4.2, 5, 5.8, 6.4, 6, 6.9, 7.6, 8.2, 7.8, 8.7, 9.3, 9.9, 10.6, 11.2], allin = [0, 1, 2, -1.6, -1.6];
    g.strokeStyle = '#3BE08E'; g.lineWidth = 9; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= n; i++) { const x = x0 + i * dx, y = y0 - steady[i] * 17; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    g.strokeStyle = '#FF5A4E'; g.lineWidth = 7; g.beginPath(); for (let i = 0; i <= Math.min(n, 4); i++) { const x = x0 + i * dx * 1.6, y = y0 - allin[i] * 30; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    if (n >= 4) ctext(g, 'all in: $0', x0 + 4 * dx * 1.6 + 16, y0 + 60, '800 34px Figtree', '#FF6B5B', 'left');
    if (t >= T.nobody11) { rr(g, 720, 100, 340, 250, 30); g.fillStyle = 'rgba(59,224,142,0.16)'; g.fill(); ctext(g, 'broke', 890, 145, '800 36px Figtree', '#FFFFFF'); ctext(g, '≈ 0%', 890, 215, '900 84px JBM', '#3BE08E'); ctext(g, '94% reach the $250 top', 890, 300, '700 26px Figtree', 'rgba(255,255,255,0.85)'); ctext(g, 'our simulation', 890, 334, '600 22px Inter', 'rgba(255,255,255,0.55)'); }
  }
  if (mode === 'you') {
    ctext(g, 'YOUR ACCOUNT', w / 2, 60, '800 42px Inter', '#FFD27A');
    if (t >= T.account12) { ctext(g, 'ALL IN: 100%', w / 2, 210, '900 120px JBM', '#FF6B5B'); ctext(g, 'on one trade', w / 2, 330, '800 50px Figtree', 'rgba(255,255,255,0.8)'); }
    else ctext(g, 'one trade', w / 2, 220, '900 90px Figtree', '#FFFFFF');
  }
  BRD.tx.needsUpdate = true;
}

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame)
const yT = (dy = 1.0) => [YTB.x, dy, YTB.z];
const BRDK = (d = 21.5, az = 4, el = 6, dn = -2.5) => ({ tg: [BX, BY - 0.15, BZ], d, az, el, dn });
const CAM = [
  { t: 0, tg: [-1.2, 0.9, 2.4], d: 19.5, az: 12, el: 27, dn: 7.5 },                              // frame 0: the food court at lunch, sixteen tables, you and your friend at the front
  { t: 1.45, tg: [-1.3, 0.9, 2.8], d: 17.0, az: 16, el: 27, dn: 7.5, mv: 1 },
  { t: T.beat2 + 0.75, tg: [-1.4, 0.9, 3.4], d: 10.5, az: 24, el: 28, dn: 6.5, mv: 4 },          // beat 2: everyone tosses; your friend pushes in a matching pile
  { t: T.toss1 - 0.1, tg: [-1.5, 0.95, 4.0], d: 6.9, az: 30, el: 26, dn: 6.5 },
  { t: T.trade2 - 0.05, ...BRDK(21.8, 3, 6, -2.5), mv: 4 },                                         // the turn: the menu board becomes a trading screen
  { t: T.why + 0.2, ...BRDK(21.2, 5, 6, -2.5) },
  { t: T.four4 - 0.1, tg: [0.2, 0.8, 1.2], d: 17.5, az: 8, el: 44, dn: 2.0, mv: 4 },              // "here's how": all sixteen tables from above
  { t: T.sixteen4 + 0.5, tg: [-0.2, 0.8, 1.6], d: 16.0, az: 14, el: 42, dn: 2.0 },
  { t: T.fair5 - 0.05, ...{ tg: yT(1.35), d: 7.2, az: 26, el: 24, dn: 6 }, mv: 4 },                // "every flip is fair": your table, the 50:50 coin
  { t: T.all5 + 0.45, tg: yT(1.25), d: 6.4, az: 32, el: 26, dn: 6 },                               // "one loss takes it all": your pile goes
  { t: T.whole6 + 0.05, tg: [-0.8, 2.6, -2.5], d: 15.5, az: 14, el: 12, dn: 0, mv: 2 },           // (a two-part move, so the swing to the board is not a whip)
  { t: T.account6 + 0.5, ...BRDK(21.6, 2, 6, -2.5), mv: 3 },                                       // your account, all in
  { t: T.game6 + 0.6, ...BRDK(21.0, 4, 6, -2.5) },
  { t: T.edge7 + 0.05, tg: yT(1.7), d: 8.2, az: 22, el: 30, dn: 4, mv: 4 },                       // rehook: the gold coin, 60%
  { t: T.save7 + 0.15, tg: yT(1.7), d: 9.0, az: 24, el: 34, dn: 4 },
  { t: T.n61 + 0.25, tg: [0, 0.8, -0.3], d: 22.5, az: 12, el: 50, dn: 3, mv: 4 },                // the study: the tables fill with 61 players
  { t: T.coin8 + 0.2, tg: [0.2, 0.8, 1.4], d: 15.5, az: 18, el: 44, dn: 3 },                      // ... and push in over the front rows while they sit down
  { t: T.heads9 + 0.35, tg: [1.6, 1.25, -2.0], d: 9.2, az: 20, el: 30, dn: 4, mv: 4 },           // "heads six times in ten": coins over the heads
  { t: T.b10 - 0.1, tg: [1.4, 1.25, -1.6], d: 10.0, az: 24, el: 28, dn: 4 },
  { t: T.quarter10 + 0.3, tg: [0, 0.8, -0.4], d: 20.0, az: 14, el: 50, dn: 3, mv: 4 },           // 17 go grey
  { t: T.b11 + 0.05, tg: [0, 0.8, -0.4], d: 19.2, az: 18, el: 50, dn: 3 },
  { t: T.tenth11 + 0.35, ...BRDK(21.6, 4, 6, -2.5), mv: 4 },                                       // a tenth a flip
  { t: T.nobody11 - 0.25, ...BRDK(21.0, 6, 6, -2.5) },
  { t: T.nobody11 + 0.55, tg: [0, 0.8, -0.2], d: 19.5, az: 16, el: 46, dn: 3, mv: 4 },           // they all come back
  { t: T.b12 - 0.05, tg: [YTB.x - 0.3, 1.0, YTB.z], d: 10.0, az: 52, el: 30, dn: 4, mv: 2 },              // down towards your table (clear of the columns, no whip)
  { t: T.lunch12 + 0.45, tg: [YOU0[0] + 0.45, 0.95, YOU0[1]], d: 6.0, az: 74, el: 24, dn: 3.5, mv: 3 },   // over lunch: your wallet (over your friend's shoulder)
  { t: T.trade12 - 0.1, tg: [YOU0[0] + 0.45, 0.95, YOU0[1]], d: 5.7, az: 72, el: 24, dn: 3.5 },
  { t: T.trade12 + 0.6, tg: [YOU0[0] + 0.2, 1.15, YOU0[1]], d: 4.6, az: 64, el: 16, dn: 3.5, mv: 4 },   // your phone: your whole account
  { t: T.maybe1 - 0.05, tg: [YOU0[0] + 0.2, 1.15, YOU0[1]], d: 4.3, az: 62, el: 16, dn: 3.5 },
  { t: T.maybe1 + 1.5, tg: [-1.0, 1.3, 2.6], d: 11.5, az: 22, el: 21, dn: 9.5, mv: 1 },          // golden, then sunset: the food court, your friend tosses again
  { t: DUR + 0.4, tg: [-0.8, 1.3, 2.2], d: 13.6, az: 20, el: 21, dn: 9.5, mv: 1 },
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u); else if (b.mv === 4) u = u * u * (3 - 2 * u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const d = lerp(a.d, b.d, u), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.005 * d, Math.sin(t * 1.3 + 1) * 0.004 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 0.6), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, chips, labels, the last card)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
{ const st = document.createElement('style'); st.textContent = `
.tag.gr{color:#06281A;background:#3BE08E;border-color:#3BE08E;}
.tag.rd{color:#fff;background:#E8392E;border-color:#E8392E;}
.tag.big{font:800 34px/1 'Figtree',sans-serif;letter-spacing:.02em;text-transform:none;padding:14px 22px 13px;border-radius:18px;}
.tag.big b{font:900 44px/1 'JBM',monospace;color:#1C1300;margin:0 6px 0 0;vertical-align:-4px;}
.tag.gr.big b{color:#06281A;} .tag.rd.big b{color:#fff;}
.tag.grey.big b{color:#E6E8EE;}
.tgrid{padding:22px 30px 24px;text-align:center;background:rgba(8,10,26,.88);border:2px solid rgba(255,225,160,.6);border-radius:30px;box-shadow:0 16px 46px rgba(5,7,20,.5);}
.tgrid .t{font:700 22px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#FFD27A;}
.tgrid .t b{font:800 34px/1 'JBM',monospace;letter-spacing:0;color:#fff;margin-left:8px;vertical-align:-4px;}
.tgrid .g{display:grid;grid-template-columns:repeat(4,58px);gap:16px;justify-content:center;margin-top:18px;}
.tgrid .g i{display:block;width:58px;height:58px;border-radius:50%;box-sizing:border-box;background:#3BE08E;border:3px solid #3BE08E;position:relative;}
.tgrid .g i.y{background:#F7A600;border-color:#F7A600;box-shadow:0 0 16px rgba(247,166,0,.8);}
.tgrid .g i.x{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.22);}
.tgrid .g i.x::after{content:'✕';position:absolute;left:0;right:0;top:12px;text-align:center;font:800 26px/1 'Figtree',sans-serif;color:#FF6B5B;}
.tgrid .g i.w{box-shadow:0 0 0 5px #fff,0 0 26px rgba(59,224,142,.95);}
`; document.head.appendChild(st); }
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
const YMIN = SH ? 700 : 560;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 150) / 780) * 780 + 150, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));
const chunks = [];
{
  let clause = []; let si = 0;
  const flush = () => { const n = clause.length; if (!n) return; const k = Math.ceil(n / 3); let i = 0; for (let c = 0; c < k; c++) { const size = Math.ceil((n - i) / (k - c)); chunks.push({ ws: clause.slice(i, i + size) }); i += size; } clause = []; };
  for (const w of TIM.words) { if (w.si !== si) { flush(); si = w.si; } clause.push(w); if (/[.,?!:][”"]?$/.test(w.t)) flush(); }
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
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', 'double or nothing · when you trade');
const youTag = mk('tag am', 'you'), frTag = mk('tag', 'your friend'), x2Tag = mk('tag am big', '<b>×2</b>or nothing?'), lostTag = mk('tag rd big', 'he lost the toss');
const sixteenTag = mk('tag am big', '<b>1</b>table in 16'), goneTag = mk('tag rd big', 'one loss · <b>0</b>'), towerTag = mk('tag gr big', '<b>32</b>coins · 1 in 16');
const rehookChip = mk('chip am', 'an edge?'), brokeTag = mk('tag grey big', '<b>17</b>of 61 · broke'), backTag = mk('tag gr big', 'a tenth a flip · <b>≈0</b>broke');
const tgrid = mk('tgrid', '<div class="t">tables still ahead<b>16</b></div><div class="g">' + '<i></i>'.repeat(16) + '</div>'), tgN = tgrid.querySelector('.t b'), tgI = [...tgrid.querySelectorAll('.g i')];
const studyEl = mk('strip', '<div class="t"><b>61</b> players · <b>$25</b> each · <b>30</b> minutes</div><div class="f">a coin that lands heads <b>6</b> in <b>10</b></div><div class="src">Haghani &amp; Dewey 2016 · finance students and young professionals</div>'), studyF = studyEl.querySelector('.f');
const walletTag = mk('tag am big', 'your wallet · never'), phoneTag = mk('tag rd big', '<b>100%</b>on one trade');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  for (const f of studyEl.querySelectorAll('.f, .t, .src')) if (f.scrollWidth > 860) f.style.fontSize = (parseFloat(getComputedStyle(f).fontSize) * 860 / f.scrollWidth).toFixed(1) + 'px';
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Coin test: Haghani & Dewey 2016, 61 players, $25, heads 60%: 28% went broke.\nDouble or nothing and a tenth a flip: our sums (odds.py). Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.8, 0.01, 0.3), 1);
  putW(youTag, proj(YOU0[0], 1.5, YOU0[1]), Math.max(win(t, -1, T.toss1 + 0.2, 0.01, 0.2), win(t, T.fair5 - 0.2, T.b6 - 0.2, 0.2, 0.2), win(t, T.lunch12 + 0.3, T.maybe1 - 0.2, 0.2, 0.2)), 1);
  putW(frTag, proj(FR0[0], 1.62, FR0[1]), win(t, T.friend1 - 0.1, T.toss1 + 0.1, 0.15, 0.2), pop(t, T.friend1 - 0.1));
  { const [px, pz] = pileXZ(YT); putW(x2Tag, proj(px + 0.1, TH + 0.5, pz), win(t, T.beat2 + 0.3, T.turn - 0.2, 0.15, 0.25), pop(t, T.beat2 + 0.3), 600, 1400); }
  put(chipA, W / 2, 472, win(t, T.yes2 - 0.1, T.why - 0.05, 0.2, 0.2), pop(t, T.yes2 - 0.1));
  { const p = TABLES[6]; putW(sixteenTag, proj(p.x, TH + 1.0, p.z), win(t, T.sixteen4, T.fair5 - 0.3, 0.15, 0.2), pop(t, T.sixteen4), 600, 1400); }
  { const [px, pz] = pileXZ(YT); putW(goneTag, proj(px, TH + 0.55, pz), win(t, T.all5 + 0.15, T.b6 - 0.15, 0.12, 0.2), pop(t, T.all5 + 0.15), 600, 1400); }
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.four4 - 0.1, T.sixteen4 - 0.1, 'say yes four times'], [T.fair5 - 0.2, T.all5 + 0.1, 'every flip: 50 : 50'], [T.risk6, T.rehook - 0.15, 'all in · every trade'], [T.n61 - 0.1, T.b10 - 0.2, 'the coin test · 2016'], [T.tenth11 - 0.1, T.b12 - 0.2, 'a tenth at a time']]) { const oo = win(t, a, b, 0.2, 0.2); if (oo > co) { co = oo; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  { const o = win(t, T.four4 - 0.2, T.b6 - 0.15, 0.2, 0.25); if (o > 0) { let alive = 16; for (let r = 0; r < 4; r++) if (t >= T.R[r] + 0.05) alive = ALIVE[r + 1].length; setTxt(tgN, String(alive));
      tgI.forEach((e, ti) => { const on = tableAlive(ti, t), cl = (ti === YT ? 'y' : '') + (on ? '' : ' x') + (on && alive === 1 ? ' w' : ''); if (e.className !== cl.trim()) e.className = cl.trim(); }); }
    const side = eio(seg(t, T.b5 - 0.25, T.b5 + 0.25));                                        // on "every flip is fair" the grid steps aside for the 50:50 coin
    put(tgrid, lerp(W / 2, 872, side), lerp(700, 640, side), o, pop(t, T.four4 - 0.2) * lerp(1, 0.66, side)); }
  { const o = win(t, T.n61 + 0.1, T.b10 + 0.15, 0.22, 0.25); studyF.style.opacity = seg(t, T.heads9 - 0.05, T.heads9 + 0.25).toFixed(2); put(studyEl, W / 2, 690, o, pop(t, T.n61 + 0.1)); }
  put(rehookChip, W / 2, 412, win(t, T.edge7 - 0.1, T.b8 - 0.15, 0.18, 0.2), pop(t, T.edge7 - 0.1));
  put(brokeTag, W / 2, 1230, win(t, T.quarter10 + 0.2, T.tenth11 - 0.1, 0.18, 0.2), pop(t, T.quarter10 + 0.2));
  put(backTag, W / 2, 1230, win(t, T.nobody11 + 0.4, T.b12 - 0.1, 0.18, 0.2), pop(t, T.nobody11 + 0.4));
  { const wp = new THREE.Vector3(); wallet.getWorldPosition(wp); putW(walletTag, proj(wp.x, wp.y + 0.35, wp.z), win(t, T.wallet12 - 0.15, T.trade12 - 0.05, 0.15, 0.2), pop(t, T.wallet12 - 0.15), 600, 1350); }
  { const p = new THREE.Vector3(); phone.getWorldPosition(p); const q = proj(p.x, p.y + 0.3, p.z); q[0] = Math.min(760, Math.max(320, q[0])); putW(phoneTag, q, win(t, T.whole12, T.maybe1 - 0.1, 0.18, 0.2), pop(t, T.whole12), 600, 1150); }
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 940, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function reach(t, ph, t0, t1) { return win(t, t0, t1, 0.18, 0.3) * (0.85 + 0.15 * Math.sin(t * 6 + ph)); }
const TOSS2 = [T.maybe2 + 0.4, T.maybe2 + 1.5];                                                  // at the end your friend tosses again
function renderAt(t) {
  const s = skyAt(t), glow = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  setCamera(t);
  drawBoard(t);
  { const f1 = seg(t, T.flipB, T.flipE), f2 = seg(t, T.flipBack, T.flipBack + 0.6); brdPlane.scale.y = Math.max(0.02, Math.abs(Math.cos(Math.PI * f1)) * (1 - Math.sin(Math.PI * f2) * 0.98)); }
  FANS.forEach((f, i) => f.rotation.y = t * (2.6 + 0.3 * (i % 3)));
  // the toss your friend loses (in the air on frame 0), the toss at every table on beat 2, the rounds, and the toss again at the end
  flipCoin(tossCoin, YTB.x, TH + 0.25, YTB.z - 0.05, t, -0.65, T.land0, 0.42, 1.25);
  if (!tossCoin.visible) flipCoin(tossCoin, YTB.x + 0.1, TH + 0.25, YTB.z - 0.05, t, TOSS2[0], TOSS2[1], 0.42, 1.25);
  TABLES.forEach((tb, ti) => { const sp = airCoins[ti]; sp.visible = false;
    for (let r = 0; r < 4; r++) if (ALIVE[r].includes(ti) && t >= T.R[r] - 0.62 && t <= T.R[r] + 0.05) flipCoin(sp, tb.x + 0.05, TH + 0.25, tb.z - 0.1, t, T.R[r] - 0.62, T.R[r], 0.3, 1.0);
    if (!sp.visible && B2T.includes(ti)) flipCoin(sp, tb.x + 0.05, TH + 0.25, tb.z - 0.1, t, T.beat2 - 0.5 + B2T.indexOf(ti) * 0.07, T.beat2 + 0.32 + B2T.indexOf(ti) * 0.07, 0.3, 1.05); });
  updatePiles(t);
  // the big coin: 50:50 over your table on "every flip is fair", then gold with 60% for the rehook
  { const fair = win(t, T.b5 + 0.1, T.loss5 - 0.1, 0.25, 0.25), edge = win(t, T.edge7 - 0.15, T.b8 + 0.2, 0.25, 0.35), o = Math.max(fair, edge);
    bigCoin.visible = o > 0.01; bigGlow.visible = edge > 0.01; drawBig(edge > fair ? 'edge' : 'fair');
    const spin = t < T.edge7 ? seg(t, T.b5 + 0.1, T.fair5) : seg(t, T.edge7 - 0.15, T.edge7 + 0.3), sx = Math.max(0.06, Math.abs(Math.cos(spin * Math.PI * 4))), sz = 1.25 * eo(o);
    bigCoin.position.set(YTB.x - 0.35 * fair, 2.45 + 0.08 * Math.sin(t * 2), YTB.z); bigCoin.scale.set(sz * sx, sz, 1); bigCoin.material.opacity = o;
    bigGlow.position.copy(bigCoin.position); bigGlow.scale.setScalar(2.4 * eo(edge)); bigGlow.material.opacity = 0.7 * edge; }
  // the study: everyone's coin over their head, tossed again and again while "heads six times in ten" is said
  SLOTS.forEach((sl, i) => { const sp = playerCoins[i], on = win(t, Math.max(sl.popT + 0.2, T.coin8 - 0.15), T.b10 - 0.1, 0.2, 0.3) * (sl.study || t < T.b12 - 0.5 ? 1 : 0); if (on <= 0.01) { sp.visible = false; return; }
    sp.visible = true; const ph = (i * 0.137) % 1, cyc = 0.9, u = ((t - T.heads9 + ph * cyc) / cyc), uu = t > T.heads9 - ph * cyc ? u - Math.floor(u) : 0;
    sp.position.set(sl.x, 1.5 + 0.55 * 4 * uu * (1 - uu), sl.z); sp.scale.set(0.24 * on * Math.max(0.08, Math.abs(Math.cos(uu * Math.PI * 5))), 0.24 * on, 1); });
  for (const [sp, p] of [[youPC, YOU0], [frPC, FR0]]) { const on = win(t, T.coin8 - 0.15, T.b10 - 0.1, 0.2, 0.3); sp.visible = on > 0.01; if (sp.visible) { const u = ((t - T.heads9) / 0.9), uu = t > T.heads9 ? u - Math.floor(u) : 0; sp.position.set(p[0], 1.55 + 0.55 * 4 * uu * (1 - uu), p[1]); sp.scale.set(0.24 * on * Math.max(0.08, Math.abs(Math.cos(uu * Math.PI * 5))), 0.24 * on, 1); } }
  if (t >= T.grey - 0.1 && t <= T.back + 0.6) colourSlots(t); else if (t < T.grey - 0.1) colourSlots(0); else colourSlots(DUR);
  updateSlots(t);
  updateWalkers(t);
  // your friend: slumps after the lost toss, pushes in the matching pile on beat 2, groans at the rounds, tosses again at the end
  { const sl = win(t, T.land0, T.beat2 - 0.05, 0.12, 0.25), push = win(t, T.beat2 - 0.15, T.beat2 + 0.6, 0.15, 0.3), tossA = win(t, TOSS2[0] - 0.25, TOSS2[0] + 0.25, 0.1, 0.2);
    friendG.userData.arm.rotation.z = 0.15 + 1.25 * push + 1.6 * tossA + 0.15 * Math.sin(t * 1.7); friendG.userData.body.rotation.z = -0.12 * sl; friendG.position.y = SEAT_Y + 0.015 * Math.sin(t * 1.9 + 1); }
  // you: a cheer when the toss lands, a reach at each round, the slump at "all", the wallet held back, the phone
  { const cheer = win(t, T.land0, T.land0 + 0.7, 0.12, 0.3), rd = Math.max(...T.R.slice(0, 3).map(x => win(t, x - 0.7, x - 0.1, 0.15, 0.2))), lostY = win(t, T.all5 + 0.05, T.all5 + 1.6, 0.12, 0.5);
    const wal = win(t, T.wal0, T.walBack + 0.5, 0.2, 0.3), ph = win(t, T.ph0, DUR + 1, 0.3, 0.1);
    youG.userData.arm.rotation.z = 0.15 + 1.9 * cheer + 1.0 * rd + 0.9 * wal * (t > T.walBack ? 0.4 : 1) + 1.75 * ph; youG.userData.body.rotation.z = 0.12 * lostY; youG.position.y = SEAT_Y + 0.02 * Math.abs(Math.sin(t * 2.2)) * (1 - lostY);
    phone.scale.setScalar(Math.max(0.0001, ph)); phone.rotation.z = -youG.userData.arm.rotation.z;
    // the wallet: put down in front of you on "lunch", pulled back on "wallet"
    const w0 = seg(t, T.wal0, T.wal0 + 0.4), w1 = seg(t, T.walBack, T.walBack + 0.45), wv = w0 > 0 && t < T.ph0 + 0.2 ? 1 : 0;
    wallet.visible = wv > 0; wallet.position.set(lerp(YOU0[0] + 0.25, YTB.x - 0.28, eo(w0)) - 0.3 * eo(w1), TH + 0.02 * (1 - w0) + 0.25 * eo(w1), YTB.z - 0.05 + 0.02 * Math.sin(w1 * Math.PI));
    wallet.rotation.y = 0.3; }
  YOU_MAT.emissiveIntensity = 0.12 + 0.4 * glow;
  youRing.position.set(YOU0[0], 0.03, YOU0[1]); youRing.scale.setScalar(1.1 + 0.07 * Math.sin(t * 5));
  LAMP_M.color.setRGB(1, 0.92, 0.75 - 0.1 * glow); warm.intensity = 26 * glow;
  brdM.color.setScalar(1 - 0.1 * glow);
  dome.position.copy(camera.position);
  const S2 = Math.min(30, Math.max(10, camD * 1.0));
  sun.target.position.set(camTg.x, 0, camTg.z); sun.position.set(camTg.x + sd[0] * 170, sd[1] * 170, camTg.z + sd[2] * 170);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[BX - BW / 2 - 0.3, BX + BW / 2 + 0.3, BZ - 0.4, BZ + 0.4, BY - BH / 2 - 0.2, BY + BH / 2 + 0.2, 'board'], [-FX - 0.5, FX + 0.5, FZ0 - 0.6, FZ0 + 2.0, 0, RH + 0.5, 'stalls'],
    [-FX - 0.4, FX + 0.4, FZ0, FZ0 + 0.6, RH - 0.3, RH + 0.1, 'roof frame'], [-FX - 0.3, -FX + 0.3, FZ0, FZ1, RH - 0.3, RH + 0.1, 'roof frame'], [FX - 0.3, FX + 0.3, FZ0, FZ1, RH - 0.3, RH + 0.1, 'roof frame']];   // the glass itself is a 10% clear sheet: passing it is not a collision
  for (const x of [-FX, -FX / 2, FX / 2, FX]) for (const z of [FZ0 + 0.3, FZ1]) boxes.push([x - 0.35, x + 0.35, z - 0.35, z + 0.35, 0, RH, 'column']);
  for (const sx of [-1, 1]) for (let z = FZ0 + 5; z < FZ1; z += 5) boxes.push([sx * FX - 0.35, sx * FX + 0.35, z - 0.35, z + 0.35, 0, RH, 'column']);
  for (const tb of TABLES) boxes.push([tb.x - 1.3, tb.x + 1.3, tb.z - 1.3, tb.z + 1.3, 0, 1.6, 'table']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (c.x > x0 - 0.2 && c.x < x1 + 0.2 && c.z > z0 - 0.2 && c.z < z1 + 0.2 && c.y > y0 - 0.2 && c.y < y1 + 0.2) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', land0: r3(T.land0), rounds: T.R.map(r3), alive: ALIVE.map(a => a.length), b2tosses: B2T.map((ti, k) => r3(T.beat2 + 0.32 + k * 0.07)),
  trades: T.tr.map(r3), pops: [...new Set(SLOTS.filter(s => s.study).map(s => r3(s.popT)))], greys: SLOTS.filter(s => s.broke).map(s => r3(s.broke)), toss2: TOSS2.map(r3), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '900 72px Figtree', '900 58px Figtree', '900 56px Figtree', '900 52px Figtree', '700 48px Figtree', '800 50px Figtree', '800 46px Figtree', '800 40px Figtree', '800 36px Figtree', '800 34px Figtree', '800 30px Figtree', '900 44px Figtree', '900 62px Figtree', '900 60px Figtree', '900 90px Figtree', '900 160px Figtree', '700 26px Figtree', '700 38px Figtree', '700 31px Figtree',
  '900 150px JBM', '900 120px JBM', '900 104px JBM', '900 84px JBM', '900 76px JBM', '900 54px JBM', '800 48px JBM', '900 44px JBM', '800 30px JBM', '800 26px JBM', '800 42px Inter', '800 40px Inter', '800 38px Inter', '800 30px Inter', '600 28px Inter', '600 22px Inter', '700 24px Inter', '700 21px Inter', '500 18.5px Inter', '900 80px Fraunces'].map(f => document.fonts.load(f)))).then(() => { drawSigns(); fitHook(); renderAt(0); window.__ready = true; });
