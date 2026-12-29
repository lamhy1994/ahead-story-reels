// Still No Six (episode 109, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a town square at golden hour, game night, café tables with Ludo boards all round. At the big table in the
// middle four players: you (yellow, the amber one), red, green and blue. Your die is in the air on frame 0 and lands on a three; at 1.5 s green
// throws a six and brings a piece out, so you are the only one still stuck at home. At the turn a big screen rises at the end of the square:
// your trading strategy, stuck in its corner too. A six comes once in six throws, yet from above half the café tables have someone who has
// thrown ten times without one. The screen: a strategy that wins one trade in six, then ten losses in a row ("BROKEN?"), then a hundred trades
// where that happens 98 times in 100. Back at the table you throw ten times and stay; ten losing trades and you walk away (the next one was its
// six). On the last line your die finally lands on six and your first piece comes out.
import * as THREE from 'three';
import { SKIN, rng, GB, person, crowdGeos, building, lamp, bushTree, TABLE_TOP, TABLE_LEG, TABLE_BASE, dieGeo, pawnGeo, bunting } from './kit.js';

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
const R = rng(20261230);
const OPEN = Object.assign({ words: 'scene', text: 'word', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, WRD = OPEN.text === 'word' ? (TIM.word || null) : null;
const SH0 = (BAN || BRD || WRD) ? 160 : 0; let SH = SH0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                   // green throws a six and a green piece comes out: everyone is out but you
  still1: wt(1, 'still'), six1: wt(1, 'six'),
  turn: S(2) - 0.05, trading2: wt(2, 'trading'), stuck2: wt(2, 'stuck'), corner2: wt(2, 'corner'),
  why: S(3) - 0.05,
  b4: S(4) - 0.05, six4: wt(4, 'six', 0), once4: wt(4, 'once'), six4b: wt(4, 'six', 1), avg4: wt(4, 'average'),
  b5: S(5) - 0.05, table5: wt(5, 'table'), four5: wt(5, 'four'), someone5: wt(5, 'someone'), ten5: wt(5, 'ten'), without5: wt(5, 'without'), half5: wt(5, 'half'), games5: wt(5, 'games'),
  b6: S(6) - 0.05, picture6: wt(6, 'picture'), trading6: wt(6, 'trading'), one6: wt(6, 'one'), six6: wt(6, 'six'), big6: wt(6, 'big'),
  rehook: S(7) - 0.05, run7: wt(7, 'run'), ten7: wt(7, 'ten'), proof7: wt(7, 'proof'), broken7: wt(7, 'broken'),
  b8: S(8) - 0.05, isnt8: wt(8, "isn't"), hundred8: wt(8, 'hundred'), trades8: wt(8, 'trades'), pct8: wt(8, '98%'),
  b9: S(9) - 0.05, ten9: wt(9, 'ten'), six9: wt(9, 'six'), never9: wt(9, 'never'), table9: wt(9, 'table'),
  b10: S(10) - 0.05, ten10: wt(10, 'ten'), trades10: wt(10, 'trades'), walk10: wt(10, 'walk'),
  b11: S(11) - 0.05, maybe1: wt(11, 'maybe', 0), cursed11: wt(11, 'cursed'), maybe2: wt(11, 'maybe', 1), just11: wt(11, 'just'), six11: wt(11, 'six'),
  end: E(11),
};
T.use = T.end + 0.3;
if (TIM.lesson && TIM.lesson.point) T.point = T.use + 1.0;                     // the pointer card: the amber foot of the last card opens 1 s after the check line (SKILL.md §0)
T.wordOut = E(1) + 0.1;                                                         // text: word -> the giant word lifts away when the first sentence ends
T.land0 = 0.85;                                                                 // your die lands on a three
T.gThrow = 1.1; T.gLand = T.beat2; T.gOut = T.beat2 + 0.2;                       // green's six, then green's piece hops out
T.rise = T.trading2 - 0.05;                                                     // the screen rises at the turn
T.thr0 = T.ten9 - 0.05; T.thrD = (T.table9 + 0.25 - T.thr0) / 10;                // ten quick throws, none a six
T.fin0 = T.just11 - 0.15; T.finLand = T.six11 - 0.02; T.yOut = T.six11 + 0.3;    // the last throw lands on six, your first piece comes out
T.grid0 = T.isnt8 + 0.75;                                                       // the screen: a hundred trades
const shAt = t => WRD ? SH0 * (1 - eio(seg(t, T.wordOut, T.wordOut + 0.45))) : SH0;
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 70, 260);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.1, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.25; sun.shadow.camera.near = 1; sun.shadow.camera.far = 400; scene.add(sun, sun.target);
const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, az, el, orb: hx(orb), orbS });
const PRE = {
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.6, 228, 30, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.5, 0xB89AC8, 0x8A5A44, 1.35, 238, 12, 0xFFB060, 50),
};
// game night at golden hour, all the way through
const SKY = [[0, 'GOLDEN'], [DUR + 1, 'GOLDEN']];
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
const orbM = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false, depthWrite: false });
const orb = new THREE.Mesh(new THREE.CircleGeometry(1, 28), orbM); scene.add(orb);
const haloM = new THREE.MeshBasicMaterial({ map: radial('rgba(255,255,255,0.55)', 'rgba(255,255,255,0)'), transparent: true, fog: false, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending });
const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), haloM); scene.add(halo);
const GLOWTX = radial('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)');
const glowSprite = (s, col = 0xFFE0A0) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWTX, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); sp.scale.setScalar(s); scene.add(sp); return sp; };
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return { cv, g: cv.getContext('2d'), tx }; }
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const ctext = (g, s, x, y, font, col, al = 'center') => { g.font = font; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };

// ───────────────────────── the square: 56 x 56 m of warm stone, houses all round
const floor = new THREE.Mesh(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xDCCDB0 })); floor.receiveShadow = true; scene.add(floor);
const ground = new GB();
for (let i = -13; i <= 13; i++) { ground.box(0.06, 0.012, 52, 0xCBB996, i * 2, 0.006, 0); ground.box(52, 0.012, 0.06, 0xCBB996, 0, 0.006, i * 2); }
ground.cyl(3.4, 3.4, 0.02, 24, 0xE8DCC2, 0, 0.01, 0); ground.cyl(3.15, 3.15, 0.024, 24, 0xD2C19E, 0, 0.012, 0);
{ const m = ground.mesh(); m.castShadow = false; m.receiveShadow = true; scene.add(m); }
const HOUSE = [0xF2E0B8, 0xE8B98E, 0xD98E6A, 0xF4EAD4, 0xC9D8B6, 0xE6C6A0, 0xF0CDBF, 0xD8C49A];
const ROOF = [0xB8584A, 0x9A4A3E, 0x7A5A48, 0xC86A4A];
{ const hr = rng(1091);
  const side = () => { const g = new THREE.Group(); let x = -27; while (x < 27) { const w = 5 + hr() * 4, h = 8 + hr() * 7, d = 7; const m = building(w, h, d, { front: 1, color: HOUSE[Math.floor(hr() * HOUSE.length)], roof: ROOF[Math.floor(hr() * ROOF.length)], rand: hr }); m.position.set(x + w / 2, 0, 0); g.add(m);
      const aw = new GB(); aw.box(w * 0.8, 0.12, 1.3, [0xC8423A, 0x2FA39A, 0x3B6FB8, 0xE0A23A][Math.floor(hr() * 4)], x + w / 2, 3.1, d / 2 + 0.65); g.add(aw.mesh()); x += w + 0.2; } return g; };
  const N = side(), Sd = side(), Ea = side(), We = side();
  N.position.set(0, 0, -28); Sd.position.set(0, 0, 28); Sd.rotation.y = Math.PI; Ea.position.set(28, 0, 0); Ea.rotation.y = -Math.PI / 2; We.position.set(-28, 0, 0); We.rotation.y = Math.PI / 2;
  scene.add(N, Sd, Ea, We);
  for (const [x, z] of [[20, -20], [-20, 20], [20, 20], [13, -22], [-6, 22], [22, 6]]) { const b = bushTree(4.2, hr); b.position.set(x, 0, z); scene.add(b); }
  for (const [x, z, r] of [[16, -4, Math.PI], [-16, 9, 0], [4, -16, -Math.PI / 2], [-4, 16, Math.PI / 2], [16, 12, Math.PI]]) { const l = lamp(5.5); l.position.set(x, 0, z); l.rotation.y = r; scene.add(l); }
  for (const [a, c] of [[[-24, 5.2, -22], [24, 5.2, -22]], [[24, 5.2, 22], [-24, 5.2, 22]], [[22, 5.0, -24], [22, 5.0, 24]], [[-22, 5.0, 24], [-22, 5.0, -24]]]) scene.add(bunting(a, c, 22, 0.8));
}

// ───────────────────────── the Ludo board (drawn once on a canvas; u, v run 0-15 across it)
const COL = { r: 0xD8352E, g: 0x2FA35A, y: 0xF2B200, b: 0x2F6FD8 }, CSS = { r: '#D8352E', g: '#2FA35A', y: '#F2B200', b: '#2F6FD8' };
const LB = canvasTex(1024, 1024);
{ const g = LB.g, Sz = 1024, k = Sz / 15;
  g.fillStyle = '#FBF7EE'; g.fillRect(0, 0, Sz, Sz);
  const yard = (u0, v0, c) => { g.fillStyle = c; g.fillRect(u0 * k, v0 * k, 6 * k, 6 * k); g.fillStyle = '#FBF7EE'; rr(g, (u0 + 0.8) * k, (v0 + 0.8) * k, 4.4 * k, 4.4 * k, 0.5 * k); g.fill(); g.fillStyle = c; for (const [a, b] of [[1.8, 1.8], [4.2, 1.8], [1.8, 4.2], [4.2, 4.2]]) { g.beginPath(); g.arc((u0 + a) * k, (v0 + b) * k, 0.66 * k, 0, 7); g.fill(); } };
  yard(0, 0, CSS.r); yard(9, 0, CSS.g); yard(9, 9, CSS.y); yard(0, 9, CSS.b);
  const cell = (u, v, c) => { g.fillStyle = c; g.fillRect(u * k, v * k, k, k); };
  for (let i = 1; i <= 5; i++) { cell(7, i, CSS.g); cell(14 - i, 7, CSS.y); cell(7, 14 - i, CSS.b); cell(i, 7, CSS.r); }
  cell(8, 1, CSS.g); cell(13, 8, CSS.y); cell(6, 13, CSS.b); cell(1, 6, CSS.r);
  g.strokeStyle = '#3A3F4A'; g.lineWidth = 3;
  for (const [u0, v0, w, h] of [[6, 0, 3, 6], [6, 9, 3, 6], [0, 6, 6, 3], [9, 6, 6, 3]]) for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) g.strokeRect((u0 + i) * k, (v0 + j) * k, k, k);
  const c = 7.5 * k, tri = (a, b, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(a[0] * k, a[1] * k); g.lineTo(b[0] * k, b[1] * k); g.lineTo(c, c); g.closePath(); g.fill(); g.stroke(); };
  tri([6, 6], [9, 6], CSS.g); tri([9, 6], [9, 9], CSS.y); tri([9, 9], [6, 9], CSS.b); tri([6, 9], [6, 6], CSS.r);
  g.lineWidth = 8; g.strokeRect(4, 4, Sz - 8, Sz - 8); LB.tx.needsUpdate = true; }
const BOARD_M = new THREE.MeshLambertMaterial({ map: LB.tx });

// ───────────────────────── the big table in the middle (top at y TY), the board on it, four players at the corners
const TY = 0.92, BS = 2.1, CELL = BS / 15;
const bx = u => (u - 7.5) * CELL, bz = v => (v - 7.5) * CELL;
{ const b = new GB(); b.box(2.5, 0.08, 2.5, 0x6B4A30, 0, TY - 0.04, 0); b.box(2.56, 0.04, 2.56, 0x5A3C26, 0, TY - 0.1, 0); for (const x of [-1.1, 1.1]) for (const z of [-1.1, 1.1]) b.box(0.1, TY - 0.08, 0.1, 0x5A3C26, x, (TY - 0.08) / 2, z); const m = b.mesh(); m.castShadow = m.receiveShadow = true; scene.add(m); }
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(BS, BS).rotateX(-Math.PI / 2), BOARD_M); m.position.y = TY + 0.003; m.receiveShadow = true; scene.add(m); }
const faceTo = (dx, dz) => Math.atan2(-dz, dx);
const PL = { y: [2.0, 0.65], r: [-0.65, -2.0], g: [0.65, -2.0], b: [-2.0, 0.65] };     // each player at the side next to their own yard; the front (+z) stays open
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.14 });
const youG = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }); youG.material = YOU_MAT; youG.position.set(PL.y[0], 0, PL.y[1]); youG.rotation.y = faceTo(-1, -1); youG.castShadow = true; scene.add(youG);
const players = { r: person({ robe: COL.r, skin: SKIN[1], short: 0x1C1C22, shirt: 0xFFFFFF }), g: person({ robe: COL.g, skin: SKIN[4], short: 0x4A3222, shirt: 0xFFFFFF }), b: person({ robe: COL.b, skin: SKIN[2], short: 0x2A1E16, shirt: 0xFFFFFF }) };
for (const k of ['r', 'g', 'b']) { const m = players[k]; m.position.set(PL[k][0], 0, PL[k][1]); m.rotation.y = faceTo(-PL[k][0], -PL[k][1]); m.castShadow = true; m.userData.ph = { r: 0.3, g: 1.9, b: 3.4 }[k]; scene.add(m); }
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.66, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false })); youRing.position.set(PL.y[0], 0.03, PL.y[1]); scene.add(youRing);
// three onlookers by the big table
const LOOK = [[2.9, -1.7, 0x7A4FA0, 0x2A1E16], [-2.9, -1.5, 0xE8E2D0, 0x6B4A2E], [1.7, -3.0, 0x23315E, 0x9A9FA6]];
const lookers = LOOK.map(([x, z, top, hair], i) => { const m = person({ robe: top, skin: SKIN[(i * 2 + 1) % 5], short: hair, s: 0.96 + (i % 2) * 0.04 }); m.position.set(x, 0, z); m.rotation.y = faceTo(-x, -z); m.castShadow = true; m.userData = { ph: i * 1.7 }; scene.add(m); return m; });

// ───────────────────────── the pieces: four of each colour; each one's path is a list of [time, u, v] (a hop between spots takes 0.35 s)
const PAWN_G = pawnGeo(0.42), PAWN_M = {}; for (const k in COL) PAWN_M[k] = new THREE.MeshLambertMaterial({ color: COL[k], emissive: k === 'y' ? 0x6A4200 : 0x000000, emissiveIntensity: k === 'y' ? 0.3 : 0 });
const YARD = { r: [0, 0], g: [9, 0], y: [9, 9], b: [0, 9] }, SPOT = [[1.8, 1.8], [4.2, 1.8], [1.8, 4.2], [4.2, 4.2]];
const yardSpot = (k, i) => [YARD[k][0] + SPOT[i][0], YARD[k][1] + SPOT[i][1]];
const START = { r: [1.5, 6.5], g: [8.5, 1.5], y: [13.5, 8.5], b: [6.5, 13.5] };
const PIECES = [];
const piece = (k, i, path) => { const m = new THREE.Mesh(PAWN_G, PAWN_M[k]); m.castShadow = true; scene.add(m); PIECES.push({ k, m, path: path || [[-9, ...yardSpot(k, i)]] }); };
piece('r', 0, [[-9, 6.5, 4.5], [T.why + 0.2, 6.5, 2.5]]); piece('r', 1, [[-9, 2.5, 8.5], [T.b9 + 0.6, 5.5, 8.5]]); piece('r', 2); piece('r', 3);
piece('g', 0, [[-9, 12.5, 6.5], [T.b10 + 0.4, 8.5, 5.5]]); piece('g', 1, [[-9, ...yardSpot('g', 1)], [T.gOut, ...START.g]]); piece('g', 2); piece('g', 3);
piece('b', 0, [[-9, 8.5, 11.5], [T.b9 + 1.6, 8.5, 9.5]]); piece('b', 1, [[-9, 10.5, 8.5]]); piece('b', 2); piece('b', 3);
piece('y', 0, [[-9, ...yardSpot('y', 0)], [T.yOut, ...START.y]]); piece('y', 1); piece('y', 2); piece('y', 3);
function piecePos(p, t) {
  let i = 0; while (i < p.path.length - 1 && t >= p.path[i + 1][0]) i++;
  const a = p.path[i], nx = p.path[i + 1]; if (!nx || t < nx[0]) { if (i > 0 && t < a[0] + 0.35) { const pv = p.path[i - 1], u = seg(t, a[0], a[0] + 0.35); return [lerp(bx(pv[1]), bx(a[1]), eio(u)), TY + 0.005 + Math.sin(Math.PI * u) * 0.32, lerp(bz(pv[2]), bz(a[2]), eio(u))]; } return [bx(a[1]), TY + 0.005, bz(a[2])]; }
  return [bx(a[1]), TY + 0.005, bz(a[2])];
}

// ───────────────────────── dice: yours (white) and green's; the faces: 1 up by default (dieGeo), 6 down, 2 +x, 5 -x, 3 +z, 4 -z
const DS = 0.2, DIE_G = dieGeo(DS), DIE_M = new THREE.MeshLambertMaterial({ vertexColors: true });
const FACE = { 1: [0, 0], 6: [Math.PI, 0], 2: [0, Math.PI / 2], 5: [0, -Math.PI / 2], 3: [-Math.PI / 2, 0], 4: [Math.PI / 2, 0] };
const yDie = new THREE.Mesh(DIE_G, DIE_M); yDie.rotation.order = 'YXZ'; yDie.castShadow = true; scene.add(yDie);
const gDie = new THREE.Mesh(DIE_G, DIE_M); gDie.rotation.order = 'YXZ'; gDie.castShadow = true; scene.add(gDie);
const dieGlow = glowSprite(1.1, 0xFFE07A);
const HAND = [1.5, TY + 0.6, 0.62], REST0 = [0.42, TY + DS / 2, 0.62], REST1 = [0.18, TY + DS / 2, 0.34];
const THR = [5, 2, 4, 1, 3, 5, 2, 1, 4, 3];                                      // your ten throws: no six
const THR_AT = THR.map((f, k) => [0.46 + 0.07 * Math.sin(k * 2.3), TY + DS / 2, 0.6 + 0.07 * Math.cos(k * 1.7)]);
function tumble(t, t0, t1, a, b, peak, face, yaw, spin) {   // a die flying from a to b, landing on `face`
  const u = seg(t, t0, t1), e = eo(u), rest = 1 - e;
  return { p: [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(Math.PI * u) * peak, lerp(a[2], b[2], u)], r: [FACE[face][0] + spin[0] * rest, yaw + spin[1] * rest, FACE[face][1] + spin[2] * rest] };
}
function yDieAt(t) {
  if (t < T.land0 + 0.01) return tumble(t, -0.35, T.land0, HAND, REST0, 0.55, 3, 0.4, [9.4, 3.1, 6.3]);
  if (t < T.thr0) return { p: REST0, r: [FACE[3][0], 0.4, FACE[3][1]] };
  if (t < T.thr0 + 10 * T.thrD) { const k = Math.floor((t - T.thr0) / T.thrD), a = k ? THR_AT[k - 1] : REST0, f0 = k ? THR[k - 1] : 3; return tumble(t, T.thr0 + k * T.thrD, T.thr0 + (k + 1) * T.thrD - 0.02, a, THR_AT[k], 0.24, THR[k], 0.4 + k * 0.7, [6.3, 1.2, 3.1]); }
  if (t < T.fin0) return { p: THR_AT[9], r: [FACE[3][0], 0.4 + 9 * 0.7, FACE[3][1]] };
  if (t < T.finLand + 0.01) return tumble(t, T.fin0, T.finLand, THR_AT[9], REST1, 0.85, 6, 0.9, [12.6, 4.2, 9.4]);
  return { p: REST1, r: [FACE[6][0], 0.9, FACE[6][1]] };
}
const G_HAND = [0.62, TY + 0.6, -1.5], G_REST = [0.36, TY + DS / 2, -0.52];
function gDieAt(t) { if (t < T.gThrow) return null; if (t < T.gLand + 0.01) return tumble(t, T.gThrow, T.gLand, G_HAND, G_REST, 0.42, 6, -0.3, [7.8, 2.0, 6.3]); return { p: G_REST, r: [FACE[6][0], -0.3, FACE[6][1]] }; }
const thrownBy = t => t < T.thr0 ? 0 : Math.min(10, Math.floor((t - T.thr0) / T.thrD + 0.92));

// ───────────────────────── the café tables round the square: a board, four players, a small die each
const RING = []; for (const x of [-4.8, 4.8]) for (const z of [-14, -10, -6, -2, 2]) RING.push({ x, z, a: R() * Math.PI * 2 });     // two rows of café tables down the square
const STUCK = [0, 2, 6, 8, 9];                                                   // five tables in ten: someone has thrown ten times without a six
const TY2 = 0.95;
const TOPM = new THREE.MeshLambertMaterial({ vertexColors: true }), SMALLB = new THREE.PlaneGeometry(0.95, 0.95).rotateX(-Math.PI / 2), SDIE = dieGeo(0.12);
const CDICE = [];
for (const [k, p] of RING.entries()) {
  const top = new THREE.Mesh(TABLE_TOP, TOPM), leg = new THREE.Mesh(TABLE_LEG, TOPM), base = new THREE.Mesh(TABLE_BASE, TOPM); top.position.set(p.x, TY2, p.z); top.scale.set(1.45, 1, 1.45); leg.position.set(p.x, 0, p.z); leg.scale.y = TY2; base.position.set(p.x, 0, p.z); base.scale.set(1.4, 1, 1.4);
  for (const m of [top, leg, base]) { m.castShadow = true; m.receiveShadow = true; scene.add(m); }
  const bd = new THREE.Mesh(SMALLB, BOARD_M); bd.position.set(p.x, TY2 + 0.004, p.z); bd.rotation.y = p.a; bd.receiveShadow = true; scene.add(bd);
  const d = new THREE.Mesh(SDIE, DIE_M); d.rotation.order = 'YXZ'; d.castShadow = true; scene.add(d); CDICE.push({ m: d, k, ph: k * 0.73 });
}
const CG = crowdGeos(); const CROWD = [];
{ const cr = rng(10901), tops = [0x3B6FB8, 0xC8423A, 0x2FA39A, 0x7A4FA0, 0xE8E2D0, 0x23315E, 0x6A8A3A, 0x4C9A62, 0xD94F70, 0x9A9FA6];
  for (const [k, p] of RING.entries()) for (let s = 0; s < 4; s++) { const a = p.a + Math.PI / 4 + s * Math.PI / 2, x = p.x + Math.cos(a) * 1.2, z = p.z + Math.sin(a) * 1.2; CROWD.push({ x, z, f: faceTo(p.x - x, p.z - z), top: tops[Math.floor(cr() * 10)], skin: SKIN[Math.floor(cr() * 5)], hair: [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6][Math.floor(cr() * 5)], ph: cr() * 6, tab: k, seat: s }); }
  for (let k = 0; k < 14; k++) { const a = cr() * Math.PI * 2, r = 14 + cr() * 7; CROWD.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, f: cr() * 6.28, top: tops[Math.floor(cr() * 10)], skin: SKIN[Math.floor(cr() * 5)], hair: 0x2A1E16, ph: cr() * 6, walk: (cr() - 0.5) * 1.4 }); } }
const crB = new THREE.InstancedMesh(CG.body, new THREE.MeshLambertMaterial({ vertexColors: true }), CROWD.length), crH = new THREE.InstancedMesh(CG.head, new THREE.MeshLambertMaterial({ vertexColors: true }), CROWD.length), crR = new THREE.InstancedMesh(CG.hair, new THREE.MeshLambertMaterial({ vertexColors: true }), CROWD.length);
{ const c = new THREE.Color(); CROWD.forEach((p, i) => { crB.setColorAt(i, c.set(p.top)); crH.setColorAt(i, c.set(p.skin)); crR.setColorAt(i, c.set(p.hair)); }); }
for (const m of [crB, crH, crR]) { m.frustumCulled = false; m.castShadow = true; scene.add(m); }
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _p4 = new THREE.Vector3(), _s4 = new THREE.Vector3(), _ax = new THREE.Vector3(0, 1, 0);
const T_HALF = T.half5 - 0.05;
function updateCrowd(t) {
  CROWD.forEach((p, i) => { let x = p.x, z = p.z;
    if (p.walk) { const a0 = Math.atan2(p.z, p.x) + p.walk * t * 0.05; const r = Math.hypot(p.x, p.z); x = Math.cos(a0) * r; z = Math.sin(a0) * r; }
    const cheer = p.tab != null && !STUCK.includes(p.tab) ? win(t, T_HALF, T.b6 + 0.4, 0.15, 0.4) : 0;
    const bob = 0.012 * Math.sin(t * 1.7 + p.ph) + (p.walk ? Math.abs(Math.sin(t * 7 + p.ph)) * 0.05 : 0) + Math.max(0, Math.sin(t * 9 + p.ph)) * 0.14 * cheer;
    _q4.setFromAxisAngle(_ax, p.f + (p.walk ? p.walk * t * 0.05 : 0)); _s4.set(1, 1, 1);
    _p4.set(x, bob, z); crB.setMatrixAt(i, _m4.compose(_p4, _q4, _s4));
    _p4.set(x, 1.48 + bob, z); crH.setMatrixAt(i, _m4.compose(_p4, _q4, _s4)); crR.setMatrixAt(i, _m4.compose(_p4, _q4, _s4)); });
  crB.instanceMatrix.needsUpdate = crH.instanceMatrix.needsUpdate = crR.instanceMatrix.needsUpdate = true;
}
// "someone throws ten times": every café die hops five times; at "half" the five stuck tables glow amber, the other five green
const CHOP = RING.map((p, k) => [0, 1, 2, 3, 4].map(j => T.ten5 - 0.25 + j * (T.six4 ? (T.half5 - T.ten5) / 5 : 0.3) + (k % 3) * 0.06));
const STK_MARK = RING.map((p, k) => { const st = STUCK.includes(k), m = new THREE.Mesh(new THREE.RingGeometry(1.75, 2.2, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: st ? 0xF7A600 : 0x3BE08E, transparent: true, opacity: 0, toneMapped: false, depthWrite: false })); m.position.set(p.x, 0.04, p.z); scene.add(m); return m; });
const STK_GLOW = STUCK.map(k => { const p = RING[k], s = CROWD.find(c => c.tab === k && c.seat === 1); const g = glowSprite(3.2, 0xFFC040); g.position.set(s.x, 2.6, s.z); return g; });

// ───────────────────────── the big screen at the north end of the square, behind the table, facing it: rises at the turn
const SXC = 0, SZC = -16.5, SYC = 5.0, SW = 5.0, SHh = 5.4;
const SCR = new THREE.Group(); SCR.position.set(SXC, 0, SZC); scene.add(SCR);
{ const b = new GB(); b.box(SW + 0.4, SHh + 0.4, 0.4, 0x23262E, 0, SYC, -0.22); for (const x of [-SW * 0.33, SW * 0.33]) b.box(0.3, SYC - SHh / 2 + 0.2, 0.3, 0x3A3F48, x, (SYC - SHh / 2) / 2, -0.25); b.box(SW * 0.9, 0.3, 1.6, 0x3A3F48, 0, 0.15, -0.3); const m = b.mesh(); m.castShadow = true; SCR.add(m); }
const SD = canvasTex(760, 808);
const scrMesh = new THREE.Mesh(new THREE.PlaneGeometry(SW, SHh), new THREE.MeshBasicMaterial({ map: SD.tx, toneMapped: false, fog: false })); scrMesh.position.set(0, SYC, 0.01); SCR.add(scrMesh);
const scrGlow = glowSprite(11, 0xBFD8FF); scrGlow.position.set(SXC, SYC, SZC + 1.0);
// the strategy's trades: 1 = win (a tall green bar), 0 = loss (a short red one). One win in six, then a run of ten losses.
const SEQ_B = [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1];
const SEQ_C = [...SEQ_B, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const RUN0 = SEQ_B.length;
const B_T0 = T.picture6 + 0.1, B_DT = (T.big6 - 0.3 - B_T0) / SEQ_B.length, C_T0 = T.run7 + 0.05, C_DT = (T.proof7 - 0.35 - C_T0) / 10;
const barsAt = t => t < B_T0 ? 0 : t < C_T0 ? Math.min(RUN0, Math.floor((t - B_T0) / B_DT) + 1) : Math.min(RUN0 + 10, RUN0 + Math.floor((t - C_T0) / C_DT) + 1);
// a hundred trades of the same strategy (one win in six, independent) with a run of ten losses in it
const GRID = (() => { for (let s = 1; s < 999; s++) { const r = rng(s * 7919), g = []; for (let i = 0; i < 100; i++) g.push(r() < 1 / 6 ? 1 : 0); let best = 0, cur = 0, end = 0; g.forEach((v, i) => { cur = v ? 0 : cur + 1; if (cur > best) { best = cur; end = i; } }); const w = g.reduce((a, b) => a + b, 0); if (best >= 10 && best <= 12 && w >= 15 && w <= 18 && end < 46) return { g, end, len: best }; } })();
function drawScreen(t) {
  const g = SD.g, Wc = 760, Hc = 808; g.fillStyle = '#0B0F1E'; g.fillRect(0, 0, Wc, Hc);
  g.strokeStyle = 'rgba(255,255,255,0.06)'; g.lineWidth = 2; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(30, 130 + i * (Hc - 170) / 8); g.lineTo(Wc - 30, 130 + i * (Hc - 170) / 8); g.stroke(); }
  if (t < T.grid0) {
    const n = t < T.b6 ? 7 : barsAt(t), seq = t < T.b6 ? [0, 0, 0, 0, 0, 0, 0] : SEQ_C, first = Math.max(0, n - 18), bw = (Wc - 80) / 18, base = Hc - 230;
    ctext(g, 'YOUR STRATEGY', Wc / 2, 62, '800 46px Inter', '#FFD27A');
    ctext(g, t < T.b6 ? 'still waiting for a win' : 'wins 1 trade in 6', Wc / 2, 120, '700 34px Inter', 'rgba(255,255,255,0.75)');
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(30, base); g.lineTo(Wc - 30, base); g.stroke();
    const glow = win(t, T.big6 - 0.05, T.rehook + 0.4, 0.2, 0.3);
    for (let i = first; i < n; i++) { const w = seq[i], x = 40 + (i - first) * bw, age = t < T.b6 ? 1 : c01((t - (i < RUN0 ? B_T0 + i * B_DT : C_T0 + (i - RUN0) * C_DT)) / 0.15);
      const hgt = (w ? 330 : 70) * age; g.fillStyle = w ? '#2FD27F' : '#FF5A4E'; if (w && glow > 0.01) { g.shadowColor = 'rgba(80,255,160,0.9)'; g.shadowBlur = 30 * glow; }
      if (w) g.fillRect(x + bw * 0.16, base - hgt, bw * 0.68, hgt); else g.fillRect(x + bw * 0.16, base, bw * 0.68, hgt); g.shadowBlur = 0;
      if (i >= RUN0 && t >= T.rehook) { g.strokeStyle = '#FFFFFF'; g.lineWidth = 4; g.strokeRect(x + bw * 0.1, base - 6, bw * 0.8, 70 * age + 12); } }
    if (t >= T.rehook) { const k = Math.max(0, n - RUN0); if (k > 0) { rr(g, Wc / 2 - 210, base + 110, 420, 72, 20); g.fillStyle = 'rgba(255,90,78,0.22)'; g.fill(); ctext(g, `${k} loss${k > 1 ? 'es' : ''} in a row`, Wc / 2, base + 147, '800 40px JBM', '#FF8A7E'); } }
    const st = seg(t, T.proof7 - 0.05, T.proof7 + 0.2); if (st > 0) { g.save(); g.translate(Wc / 2, 300); g.rotate(-0.12); g.scale(1.6 - 0.6 * eo(st), 1.6 - 0.6 * eo(st)); g.globalAlpha = c01(st * 1.5); rr(g, -230, -70, 460, 140, 22); g.lineWidth = 10; g.strokeStyle = '#FF5A4E'; g.stroke(); ctext(g, 'BROKEN?', 0, 6, '800 92px Inter', '#FF5A4E');
      const x1 = seg(t, T.isnt8, T.isnt8 + 0.3); if (x1 > 0) { g.strokeStyle = '#FFFFFF'; g.lineWidth = 14; g.beginPath(); g.moveTo(-250, 10); g.lineTo(-250 + 500 * x1, 10); g.stroke(); } g.restore(); }
  } else {                                  // a hundred trades
    ctext(g, '100 TRADES · WINS 1 IN 6', Wc / 2, 62, '800 40px Inter', '#FFD27A');
    const n = Math.min(100, Math.floor(seg(t, T.grid0, T.hundred8 + 0.9) * 100.5)), cs = 56, ox = (Wc - 10 * cs) / 2 + 4, oy = 112;
    for (let i = 0; i < n; i++) { const r = Math.floor(i / 10), c = i % 10, w = GRID.g[i]; g.fillStyle = w ? '#2FD27F' : '#FF5A4E'; rr(g, ox + c * cs, oy + r * cs, cs - 8, cs - 8, 9); g.fill(); }
    const hl = seg(t, T.hundred8 + 1.0, T.hundred8 + 1.4); if (hl > 0) for (let i = GRID.end - GRID.len + 1; i <= GRID.end; i++) { const r = Math.floor(i / 10), c = i % 10; g.globalAlpha = hl; g.strokeStyle = '#F7A600'; g.lineWidth = 7; rr(g, ox + c * cs - 3, oy + r * cs - 3, cs - 2, cs - 2, 11); g.stroke(); g.globalAlpha = 1; }
  }
  SD.tx.needsUpdate = true;
}

// ───────────────────────── camera path (spherical keys around a target; `dn` puts the subject that many degrees under the middle)
const YARDC = [bx(11.5), TY, bz(11.5)];
const CAM = [
  { t: 0, tg: [0.75, 1.0, 0.0], d: 13.5, az: 4, el: 27, dn: 7 },                                                       // frame 0: the square at golden hour, the big table, your die in the air
  { t: 2.95, tg: [0.7, 1.0, 0.0], d: 11.0, az: 8, el: 25, dn: 7, mv: 1 },                                             // slowly pushing in
  { t: T.trading2 + 0.9, tg: [0, 3.0, -7.5], d: 21, az: 6, el: 12, dn: 2, mv: 1 },                                    // the turn: the screen rising beyond the table
  { t: T.stuck2 + 0.1, tg: [0, 3.0, -8.0], d: 20.5, az: 6, el: 12, dn: 2 },
  { t: T.corner2 + 0.45, tg: YARDC, d: 2.6, az: 38, el: 52, dn: 2, mv: 1 },                                           // "the same corner": your four pieces, still home
  { t: T.why + 0.1, tg: YARDC, d: 2.45, az: 34, el: 54, dn: 2 },
  { t: T.six4 + 0.35, tg: [REST0[0], TY + 0.1, REST0[2]], d: 1.75, az: 18, el: 32, dn: 1, mv: 1 },                    // your die: one throw in six
  { t: T.b5 - 0.05, tg: [REST0[0], TY + 0.1, REST0[2]], d: 1.6, az: 26, el: 33, dn: 1 },
  { t: T.b5 + 0.7, tg: [0.3, 0.9, 0.4], d: 5.5, az: 18, el: 62, dn: 3, mv: 1 },                                      // lift straight up off the board (clear of you)
  { t: T.someone5 + 0.3, tg: [0, 0, -5.5], d: 42, az: 0, el: 64, dn: 2, mv: 1 },                                     // up over the square: ten tables, the same game
  { t: T.games5 + 0.4, tg: [0, 0, -5.5], d: 40, az: 4, el: 65, dn: 2 },
  { t: T.trading6 + 0.6, tg: [SXC, SYC, SZC], d: 19.5, az: 0, el: 8, dn: 3, mv: 1 },                                   // the screen: a strategy that wins one trade in six
  { t: T.rehook - 0.05, tg: [SXC, SYC, SZC], d: 18.6, az: 0, el: 8, dn: 3 },
  { t: T.rehook + 0.6, tg: [SXC, SYC - 0.1, SZC], d: 16.8, az: 1, el: 6, dn: 3, mv: 3 },                             // rehook: closer, ten losses in a row
  { t: T.isnt8, tg: [SXC, SYC - 0.1, SZC], d: 16.3, az: 1, el: 6, dn: 3 },
  { t: T.grid0 + 0.5, tg: [SXC, SYC, SZC], d: 18.4, az: -1, el: 7, dn: 5, mv: 1 },
  { t: T.b9 - 0.1, tg: [SXC, SYC, SZC], d: 18.9, az: -2, el: 7, dn: 5 },
  { t: T.ten9 + 0.55, tg: [0.6, 1.05, 0.7], d: 4.9, az: 26, el: 22, dn: 5, mv: 1 },                                   // back at the table: you throw ten times
  { t: T.b10 + 0.2, tg: [0.6, 1.05, 0.7], d: 4.6, az: 22, el: 23, dn: 5 },
  { t: T.b11 - 0.1, tg: [0.5, 1.0, 0.6], d: 4.9, az: 30, el: 26, dn: 5 },
  { t: T.b11 + 1.0, tg: [0.3, 0.95, 0.4], d: 3.7, az: 36, el: 36, dn: 8, mv: 1 },                                     // the last line: under the card, your last throw
  { t: DUR + 0.4, tg: [0.3, 0.95, 0.4], d: 4.3, az: 44, el: 40, dn: 8 },
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const d = Math.exp(lerp(Math.log(a.d), Math.log(b.d), u)), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.010 * d, Math.sin(t * 1.3 + 1) * 0.007 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 1.2), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]);
  if (QP.get('dbg')) { const v = QP.get('dbg').split(',').map(Number); camera.position.set(v[0], v[1], v[2]); camera.lookAt(v[3], v[4], v[5]); }
  camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, the word, labels, panels, the last card)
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
// the word (OPEN text = word): one giant word at y 215-420 from frame 0; it lifts away when the first sentence ends (T.wordOut)
if (WRD) { const st = document.createElement('style'); st.textContent = `
.wrd{z-index:7;}
.wrd span{display:block;font:800 210px/1 'Figtree',sans-serif;letter-spacing:-6px;white-space:nowrap;}
.wrd .o{position:absolute;left:0;top:0;color:#12131C;-webkit-text-stroke:26px #12131C;text-shadow:0 14px 0 #12131C,0 24px 46px rgba(5,7,20,.6);}
.wrd .f{position:relative;color:#FFFFFF;}
.wrd em{font-style:normal;color:#F7A600;}
`; document.head.appendChild(st);
  wrdEl = mk('wrd', `<span class="o">${WRD.text.replace(/&/g, '&amp;')}</span><span class="f">${WRD.text.replace(/&/g, '&amp;').replace(/([?!]+)$/, '<em>$1</em>')}</span>`); }
{ const st = document.createElement('style'); st.textContent = `
.pile{width:900px;box-sizing:border-box;padding:26px 0 24px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.pile .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#FFD27A;}
.pile .f{margin-top:18px;font:800 92px/1 'JBM',monospace;color:#FFC84A;letter-spacing:-3px;}
.pile .l{margin-top:14px;font:700 34px/1.2 'Figtree',sans-serif;color:#fff;white-space:nowrap;}
.pile .src{margin-top:14px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.06em;color:rgba(255,255,255,.62);}
.pile .fc{margin-top:22px;line-height:0;}
.pile .fc i{display:inline-block;width:92px;height:92px;margin:0 8px;border-radius:20px;background:#F6F2EA;color:#22252C;font:800 54px/92px 'JBM',monospace;font-style:normal;box-shadow:inset 0 -6px 0 rgba(0,0,0,.12);}
.pile .wt{margin-top:16px;font:700 26px/1 'Inter',sans-serif;letter-spacing:.06em;color:rgba(255,255,255,.8);}
.pile .wt b{display:inline-block;min-width:54px;margin:0 5px;padding:8px 8px 7px;border-radius:12px;background:rgba(255,255,255,.1);font:800 32px/1 'JBM',monospace;color:#fff;}
.pile .wt b.l{background:#E0483C;}
.pile .fc i.on{box-shadow:0 0 0 4px #fff;}
.pile .fc i.six{background:#F7A600;color:#1C1300;box-shadow:0 0 0 5px #fff,0 0 30px rgba(247,166,0,.9);}
.rows{width:940px;box-sizing:border-box;padding:24px 30px 22px;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.rows .rw{display:flex;align-items:center;gap:14px;margin:8px 0;}
.rows .rw span{width:260px;flex:none;text-align:left;font:700 26px/1.15 'Inter',sans-serif;color:#FFD27A;white-space:normal;}
.rows .d{line-height:0;white-space:nowrap;}
.rows .d i{display:inline-block;width:42px;height:42px;border-radius:12px;margin:3px 4px;background:rgba(255,255,255,.07);border:2.5px solid rgba(255,255,255,.22);box-sizing:border-box;vertical-align:middle;}
.rows .d i.a{background:#F7A600;border-color:#F7A600;box-shadow:0 0 12px rgba(247,166,0,.7);}
.rows .d i.r{background:#FF5A4E;border-color:#FF5A4E;}
.rows .d i.g{background:#2FD27F;border-color:#2FD27F;box-shadow:0 0 16px rgba(47,210,127,.9);}
.rows .d i.x{background:transparent;border-style:dashed;border-color:rgba(255,255,255,.3);}
.rows .q{display:inline-block;vertical-align:middle;margin-left:8px;font:800 24px/1 'Inter',sans-serif;letter-spacing:.08em;color:#fff;background:#E0483C;padding:9px 12px;border-radius:10px;}
.rows .f{margin-top:12px;text-align:center;font:700 28px/1 'Figtree',sans-serif;color:#fff;}
.tag.gr{color:#06281A;background:#3BE08E;border-color:#3BE08E;}
`; document.head.appendChild(st); }
const youTag = mk('tag am', 'you'), yardTag = mk('tag grey', 'still home'), gTag = mk('tag gr', 'six!'), cornerTag = mk('tag am', 'stuck in the corner');
const turnChip = mk('chip am', 'your strategy · the same corner');
const dieBoard = mk('pile', '<div class="t">a fair die</div><div class="fc"><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i><i class="six">6</i></div><div class="f">1 in 6</div><div class="wt">throws to a six: <b>2</b><b>9</b><b>1</b><b>4</b><b>13</b><b>7</b></div><div class="src">six games · average 6 · our example</div>');
const dieSrc = dieBoard.querySelector('.src'), dieF = dieBoard.querySelector('.f'), dieW = [...dieBoard.querySelectorAll('.wt b')], dieWt = dieBoard.querySelector('.wt'), dieFc = [...dieBoard.querySelectorAll('.fc i')];
const tableChip = mk('chip', 'ten tables · four players each');
const halfPile = mk('pile', '<div class="t">a table of four</div><div class="l">someone throws 10 times, no six</div><div class="f">1 game in 2</div><div class="src">exact odds for a fair die · 51%</div>');
const exChip = mk('chip am', 'an example · wins 1 trade in 6');
const bigChip = mk('chip', 'each win pays for the losses');
const rehookChip = mk('chip am', 'ten losses in a row');
const pctPile = mk('pile', '<div class="t">a run of 10 losses · within 100 trades</div><div class="f">98%</div><div class="src">the example: wins 1 in 6, independent trades · exact</div>');
const rowsEl = mk('rows', '<div class="rw"><span>10 throws · for a six</span><div class="d">' + '<i></i>'.repeat(10) + '</div></div><div class="rw"><span>10 trades · your strategy</span><div class="d">' + '<i></i>'.repeat(11) + '</div></div><div class="f">you stay at the table · you leave the strategy</div>');
const rowD = [...rowsEl.querySelectorAll('.d')].map(d => [...d.children]), rowsF = rowsEl.querySelector('.f');
const thrTag = mk('tag am', 'throw 1'), sixTag = mk('tag am', 'six!');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '') + (LS.point ? `<div class="p"><div><b>${LS.point[0]}</b><span>${LS.point[1]}</span></div></div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null, lPt = lcard ? lcard.querySelector('.p') : null;
let PT_H = 0;
function fitHook() {
  if (wrdEl) { const w = wrdEl.querySelector('.f').offsetWidth; if (w > 960) wrdEl.querySelectorAll('span').forEach(s => { s.style.fontSize = (210 * 960 / w).toFixed(1) + 'px'; }); }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px';
    if (lPt) { const b = lPt.querySelector('b'), sp = lPt.querySelector('span'); if (b.scrollWidth > 820) b.style.fontSize = (46 * 820 / b.scrollWidth).toFixed(1) + 'px'; if (sp.scrollWidth > 820) sp.style.fontSize = (31 * 820 / sp.scrollWidth).toFixed(1) + 'px'; PT_H = lPt.firstChild.offsetHeight; lPt.style.height = '0px'; } }
  { const w = dieBoard.querySelector('.wt'); if (w.scrollWidth > 860) w.style.fontSize = (26 * 860 / w.scrollWidth).toFixed(1) + 'px'; }
  for (const e of [halfPile, pctPile, dieBoard]) { const tt = e.querySelector('.t'); if (tt.scrollWidth > 860) tt.style.fontSize = (23 * 860 / tt.scrollWidth).toFixed(1) + 'px'; const l = e.querySelector('.l'); if (l && l.scrollWidth > 860) l.style.fontSize = (34 * 860 / l.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Fair die: no six in 10 throws 16%; someone at a table of four 51% (exact, odds.py).\nOur example strategy wins 1 trade in 6: 10 losses in a row within 100 trades 98%. Not advice.';
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

function updateUI(t) {
  SH = shAt(t); YMIN = SH0 ? 540 + 160 * SH / SH0 : 540;
  updateCaption(t);
  if (wrdEl) { const u = seg(t, T.wordOut, T.wordOut + 0.42); place(wrdEl, W / 2, 318 - 150 * eio(u), 1 - u, 1 - 0.32 * eio(u)); }
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  // the cover: you, your pieces still home; green's six
  putW(youTag, proj(PL.y[0], 2.0, PL.y[1]), Math.max(win(t, -1, T.turn + 0.3, 0.01, 0.2), win(t, T.b11 + 0.9, DUR + 1, 0.3, 0.2)), 1);
  putW(yardTag, proj(YARDC[0], TY + 0.35, YARDC[2]), win(t, T.land0 + 0.15, T.turn + 0.1, 0.2, 0.2), pop(t, T.land0 + 0.15));
  { const g = gDieAt(t); if (g) putW(gTag, proj(g.p[0], g.p[1] + 0.3, g.p[2]), win(t, T.gLand + 0.02, T.six1 + 0.6, 0.12, 0.25), pop(t, T.gLand + 0.02)); }
  put(turnChip, W / 2, 472, win(t, T.trading2 + 0.1, T.why + 0.1, 0.2, 0.2), pop(t, T.trading2 + 0.1));
  putW(cornerTag, proj(YARDC[0], TY + 0.3, YARDC[2] - 0.05), win(t, T.stuck2 + 0.1, T.b4 - 0.1, 0.2, 0.2), pop(t, T.stuck2 + 0.1), 1, 640);
  // a fair die: 1 in 6
  { const o = win(t, T.six4 - 0.05, T.b5 + 0.25, 0.22, 0.25); dieF.style.transform = `scale(${(1 + 0.12 * win(t, T.once4, T.once4 + 0.35, 0.08, 0.25)).toFixed(3)})`;
    dieFc.forEach((e, i) => setCls(e, (i === 5 ? 'six' : '') + (t > T.once4 + 0.1 + i * 0.1 && t < T.once4 + 0.2 + i * 0.1 ? ' on' : '')));   // the six faces light up one after another on "once every six"
    dieWt.style.opacity = seg(t, T.avg4 - 0.35, T.avg4 - 0.1).toFixed(2); dieW.forEach((e, i) => { e.style.opacity = seg(t, T.avg4 - 0.3 + i * 0.13, T.avg4 - 0.15 + i * 0.13).toFixed(2); setCls(e, i === 1 || i === 4 ? 'l' : ''); });
    dieSrc.style.opacity = seg(t, T.avg4 + 0.6, T.avg4 + 0.9).toFixed(2); put(dieBoard, W / 2, 1230, o, pop(t, T.six4 - 0.05)); }
  // ten tables: half of them have someone still waiting
  put(tableChip, W / 2, 472, win(t, T.table5, T.half5 - 0.1, 0.2, 0.2), pop(t, T.table5));
  put(halfPile, W / 2, 1290, win(t, T.half5 - 0.05, T.b6 + 0.1, 0.22, 0.25), pop(t, T.half5 - 0.05));
  // the strategy on the screen
  put(exChip, W / 2, 472, win(t, T.one6 - 0.1, T.big6 - 0.1, 0.2, 0.2), pop(t, T.one6 - 0.1));
  put(bigChip, W / 2, 472, win(t, T.big6, T.rehook - 0.1, 0.2, 0.2), pop(t, T.big6));
  put(rehookChip, W / 2, 412, win(t, T.ten7 - 0.1, T.isnt8 + 0.1, 0.18, 0.2), pop(t, T.ten7 - 0.1));
  put(pctPile, W / 2, 1340, win(t, T.pct8 - 0.1, T.b9 - 0.05, 0.22, 0.25), pop(t, T.pct8 - 0.1));
  // ten throws for a six, ten trades for a strategy
  { const o = win(t, T.ten9 - 0.15, T.b11 - 0.15, 0.22, 0.25), n1 = thrownBy(t), n2 = Math.min(10, Math.floor(c01((t - T.ten10 + 0.05) / (T.trades10 + 0.35 - T.ten10)) * 10.001)), quit = t > T.walk10 - 0.05, nxt = t > T.walk10 + 0.55;
    rowD[0].forEach((e, i) => setCls(e, i < n1 ? 'a' : '')); rowD[1].forEach((e, i) => setCls(e, i < 10 ? (i < n2 ? 'r' : '') : nxt ? 'g' : quit ? 'x' : ''));
    rowD[1][10].style.opacity = quit ? '1' : '0'; rowsF.style.opacity = seg(t, T.walk10, T.walk10 + 0.3).toFixed(2); rowsF.textContent = nxt ? 'you walked away · the 11th was its six' : 'you stay at the table · you leave the strategy';
    place(rowsEl, W / 2, 720, o, pop(t, T.ten9 - 0.15)); }
  { const yd = yDieAt(t), n = thrownBy(t); if (thrTag.textContent !== 'throw ' + Math.max(1, n)) thrTag.textContent = 'throw ' + Math.max(1, n); putW(thrTag, proj(PL.y[0], 2.15, PL.y[1]), win(t, T.thr0 + 0.1, T.b10 + 0.3, 0.15, 0.25), 1, 1000);
    putW(sixTag, proj(yd.p[0], yd.p[1] + 0.32, yd.p[2]), seg(t, T.finLand + 0.02, T.finLand + 0.2), pop(t, T.finLand + 0.02), 1.15, 1160); }
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`;
    if (lPt) { const q = eo(seg(t, T.point, T.point + 0.4)); lPt.style.height = (PT_H * q).toFixed(1) + 'px'; lPt.style.marginTop = (30 * q).toFixed(1) + 'px'; lPt.style.marginBottom = (-40 * q).toFixed(1) + 'px'; lPt.firstChild.style.opacity = seg(t, T.point + 0.12, T.point + 0.45).toFixed(3); }
    put(lcard, W / 2, 860, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t);
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  updateCrowd(t);
  // dice
  { const y = yDieAt(t); yDie.position.set(...y.p); yDie.rotation.set(y.r[0], y.r[1], y.r[2]); dieGlow.position.set(y.p[0], y.p[1] + 0.05, y.p[2]); dieGlow.material.opacity = 0.55 * Math.max(win(t, -1, T.land0 + 0.2, 0.01, 0.3), win(t, T.fin0, T.finLand + 1.4, 0.2, 0.5));
    const g = gDieAt(t); gDie.visible = !!g; if (g) { gDie.position.set(...g.p); gDie.rotation.set(g.r[0], g.r[1], g.r[2]); } }
  // pieces
  for (const p of PIECES) { const q = piecePos(p, t); p.m.position.set(q[0], q[1], q[2]); }
  // the players: you slump after the three, green cheers the six, everyone cheers your six at the end; onlookers sway
  { const slump = win(t, T.land0 + 0.05, T.turn, 0.25, 0.5), jump = win(t, T.finLand + 0.05, DUR + 1, 0.12, 0.3);
    youG.rotation.x = 0; youG.position.y = Math.max(0, Math.sin((t - T.finLand) * 9)) * 0.14 * jump; youG.scale.set(1, 1 - 0.05 * slump, 1);
    const gc = win(t, T.gLand + 0.05, T.six1 + 0.8, 0.12, 0.4);
    for (const k of ['r', 'g', 'b']) { const m = players[k], ph = m.userData.ph; m.position.y = Math.max(0, Math.sin(t * 9 + ph)) * 0.13 * (k === 'g' ? gc : 0.6 * jump) + 0.01 * Math.sin(t * 1.6 + ph); }
    lookers.forEach(m => { m.position.y = 0.01 * Math.sin(t * 1.6 + m.userData.ph) + Math.max(0, Math.sin(t * 8 + m.userData.ph)) * 0.1 * jump; }); }
  // café dice hop on "someone throws ten times"; the five stuck tables glow amber at "half", the other five green
  CDICE.forEach(c => { const p = RING[c.k], hop = CHOP[c.k].reduce((a, t0) => Math.max(a, win(t, t0, t0 + 0.24, 0.12, 0.12)), 0); c.m.position.set(p.x + 0.18 * Math.cos(c.k), TY2 + 0.06 + 0.32 * hop, p.z + 0.18 * Math.sin(c.k)); c.m.rotation.set(c.ph + Math.floor(t * 4) * (hop > 0.01 ? 1.3 : 0) * 0 + hop * 6, c.ph, 0); });
  { const on = seg(t, T_HALF, T_HALF + 0.3) * (1 - seg(t, T.b6 + 0.3, T.b6 + 0.9)); STK_MARK.forEach((m, k) => { m.material.opacity = 0.9 * on; m.scale.setScalar(0.85 + 0.15 * back(c01(seg(t, T_HALF, T_HALF + 0.35)))); }); STK_GLOW.forEach(g => { g.material.opacity = 0.75 * on; }); }
  // the screen: rises at the turn
  { const up = back(seg(t, T.rise, T.rise + 0.8)); SCR.visible = t > T.rise; SCR.position.y = -(1 - up) * 11; scrGlow.material.opacity = 0.35 * up; if (SCR.visible) drawScreen(t); }
  youRing.scale.setScalar(1.1 + 0.08 * Math.sin(t * 5));

  setCamera(t);
  dome.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(60, Math.max(6, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 200, camTg.y + sd[1] * 200, camTg.z + sd[2] * 200);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[-1.3, 1.3, -1.3, 1.3, 0, TY + 0.1, 'table']];
  for (const k of ['y', 'r', 'g', 'b']) boxes.push([PL[k][0] - 0.4, PL[k][0] + 0.4, PL[k][1] - 0.4, PL[k][1] + 0.4, 0, 2.0, 'player ' + k]);
  for (const [x, z] of LOOK) boxes.push([x - 0.4, x + 0.4, z - 0.4, z + 0.4, 0, 2.0, 'looker']);
  boxes.push([SXC - SW / 2 - 0.5, SXC + SW / 2 + 0.5, SZC - 0.9, SZC + 0.4, 0, SYC + SHh / 2 + 0.3, 'screen']);
  for (const p of RING) boxes.push([p.x - 1.7, p.x + 1.7, p.z - 1.7, p.z + 1.7, 0, 2.0, 'café table']);
  boxes.push([-28, 28, -31.5, -24.5, 0, 16, 'houses N'], [-28, 28, 24.5, 31.5, 0, 16, 'houses S'], [24.5, 31.5, -28, 28, 0, 16, 'houses E'], [-31.5, -24.5, -28, 28, 0, 16, 'houses W']);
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
  throws: THR.map((f, k) => r3(T.thr0 + (k + 1) * T.thrD - 0.02)), chops: CHOP.flat().map(r3).sort((a, b) => a - b), bars: SEQ_C.map((w, i) => [r3(i < RUN0 ? B_T0 + i * B_DT : C_T0 + (i - RUN0) * C_DT), w]),
  hops: PIECES.flatMap(p => p.path.slice(1).map(q => r3(q[0]))).sort((a, b) => a - b) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 210px Figtree', '800 30px JBM', '800 118px JBM', '800 92px JBM', '800 54px JBM', '800 46px Inter', '700 34px Inter', '800 40px JBM', '800 48px JBM', '800 92px Inter', '800 40px Inter', '700 22px Inter', '700 23px Inter', '700 26px Inter', '800 24px Inter', '500 18px Inter', '500 19px Inter', '900 80px Fraunces', '700 38px Figtree', '700 34px Figtree', '700 28px Figtree', '700 30px Figtree', '600 34px Figtree', '800 58px JBM', '800 22px Inter', '700 19px Inter', '800 46px Figtree', '700 31px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
