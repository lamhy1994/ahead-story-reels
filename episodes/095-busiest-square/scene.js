// The Busiest Square (episode 95, turn format, theme luck; Christmas Day). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a living room on Christmas Day, seen as a cut-away doll's house (back and left walls, no ceiling): a tree with
// presents in the corner, a fireplace with stockings, a window with snow outside, a sofa. On the floor lies a giant board game, a ring of 40
// squares, and the family are the tokens: they stand on the squares and hop along them. Jail is the bottom-left corner, with a cage.
// Frame 0: you have just thrown two big dice, which tumble across the board; your mum is hopping along the top row; your dad sits in jail.
// At 1.5 s (beat 2) your little brother lands on GO TO JAIL and is flung across the whole board into the cage. "It's Jail": the jail corner.
// The turn: a giant phone rises from the middle of the board ("your trading app"), and bars drop over its screen ("has a jail too").
// The three rules light up (the square, a card, three doubles: you roll three doubles and are flung into jail yourself). Everyone leaves
// from that one corner and hops 6, 8 or 9 squares: the orange streets; columns rise from every square, as tall as its share of the stops:
// jail towers, the orange set leads the streets, and pawns pile up on it. The phone's bars lift: TOP MOVERS. Pawns fly from the phone onto
// the same three squares, which turn into stock squares (+38%, +31%, +27%), and your mum walks over too. Rehook: close on you, a sparkle,
// "a lucky find?". The study: more pawns pile in, then the three squares sink and turn red, -4.7%. A third on both sides (two pies). The last
// line: pull back over the whole board at sunset, everyone on the same few squares, the tree lit.
import * as THREE from 'three';
import { SKIN, rng, GB, person, sofa, bunting, dieGeo, xmasTree, giftBox, pawnGeo, cageGeo } from './kit.js';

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
const R = rng(20261225);
const OPEN = Object.assign({ words: 'record', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null;
const SH0 = BAN ? 160 : 0; let SH = SH0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  square1: wt(1, 'square') - 0.08, most: wt(1, 'most') - 0.08, monopoly: wt(1, 'Monopoly') - 0.08, street: wt(1, 'street.') - 0.08, its: wt(1, "It's") - 0.08, jail1: wt(1, 'Jail.') - 0.08,
  turn: S(2) - 0.05, trading: wt(2, 'trading') - 0.08, app2: wt(2, 'app') - 0.08, jail2: wt(2, 'jail') - 0.08, too: wt(2, 'too.') - 0.08,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, three4: wt(4, 'Three') - 0.08, rules: wt(4, 'rules') - 0.08, send: wt(4, 'send') - 0.08, sq4: wt(4, 'square,') - 0.08, card: wt(4, 'card,') - 0.08, three4b: wt(4, 'three', 1) - 0.08, doubles: wt(4, 'doubles.') - 0.08,
  b5: S(5) - 0.05, everyone5: wt(5, 'everyone') - 0.08, leaves: wt(5, 'leaves') - 0.08, corner5: wt(5, 'corner,') - 0.08, orange5: wt(5, 'orange') - 0.08, streets: wt(5, 'streets') - 0.08, roll: wt(5, 'roll') - 0.08, fill: wt(5, 'fill') - 0.08, up: wt(5, 'up.') - 0.08,
  b6: S(6) - 0.05, apps6: wt(6, "app's") - 0.08, top: wt(6, 'top') - 0.08, movers: wt(6, 'movers') - 0.08, list6: wt(6, 'list') - 0.08, corner6: wt(6, 'corner:') - 0.08, sends: wt(6, 'sends') - 0.08, everyone6: wt(6, 'everyone') - 0.08, same: wt(6, 'same') - 0.08, stocks6: wt(6, 'stocks.') - 0.08,
  rehook: S(7) - 0.05, stock7: wt(7, 'stock') - 0.08, list7: wt(7, 'list') - 0.08, feels: wt(7, 'feels') - 0.08, lucky: wt(7, 'lucky') - 0.08, find7: wt(7, 'find.') - 0.08,
  b8: S(8) - 0.05, study: wt(8, 'study,') - 0.08, stocks8: wt(8, 'stocks') - 0.08, users: wt(8, 'users') - 0.08, piled: wt(8, 'piled') - 0.08, lost: wt(8, 'lost') - 0.08, five: wt(8, 'five') - 0.08, percent: wt(8, 'percent') - 0.08, month: wt(8, 'month.') - 0.08,
  b9: S(9) - 0.05, jail9: wt(9, 'jail,') - 0.08, third1: wt(9, 'third', 0) - 0.08, rolls: wt(9, 'rolls') - 0.08, orange9: wt(9, 'orange.') - 0.08, on9: wt(9, 'On') - 0.08, app9: wt(9, 'app,') - 0.08, third2: wt(9, 'third', 1) - 0.08, buying: wt(9, 'buying') - 0.08, ten: wt(9, 'ten') - 0.08, stocks9: wt(9, 'stocks.') - 0.08,
  b10: S(10) - 0.05, maybe1: wt(10, 'Maybe', 0) - 0.1, find10: wt(10, 'find') - 0.08, you10: wt(10, 'you.') - 0.08, maybe2: wt(10, 'Maybe', 1) - 0.1, board: wt(10, 'board') - 0.08, sent: wt(10, 'sent') - 0.08, everyone10: wt(10, 'everyone') - 0.08, else10: wt(10, 'else.') - 0.08,
  end: E(10),
};
T.beat2 = 1.5;                                                        // your brother lands on GO TO JAIL and is flung across the board into the cage
T.use = T.end + 0.3;
T.phoneUp = T.trading - 0.05;                                         // the giant phone rises from the middle of the board
T.bars = T.jail2 - 0.04;                                              // bars drop over its screen
T.dbl = [T.three4b - 0.02, T.doubles + 0.04, T.doubles + 0.36];       // three doubles bounce at your feet
T.fling = T.doubles + 0.62;                                           // ... and you are flung into jail
T.door = T.leaves - 0.1;                                              // the cage door swings open
T.colsUp = T.corner5 - 0.05;                                          // the columns rise
T.lift = T.movers - 0.12;                                             // the phone's bars lift: TOP MOVERS
T.toStock = T.sends + 0.35;                                           // the orange squares turn into stock squares
T.sink = T.lost - 0.02;                                               // the three squares sink and turn red
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 140, 700);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.3, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x3D8FD6, 0x9CCBEA, 0xF4ECD8, 0xEEE4CC, 0xFFF1D6, 3.3, 0xD6EAFF, 0xD2AE7C, 1.75, 0, 0, 26, 52, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.0, 0xE8D2B0, 0xC08A55, 1.6, 0, 0.25, 30, 30, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9A5C, 2.6, 0xB09AC8, 0x8A5A44, 1.45, 0.1, 0.7, 34, 16, 0xFFB060, 50),
};
// Christmas afternoon: bright through the board and the study, golden for the two thirds, sunset on the last line and the card
const SKY = [[0, 'DAY'], [T.b9 - 0.8, 'DAY'], [T.b9 + 1.2, 'GOLDEN'], [T.b10 - 0.4, 'GOLDEN'], [T.b10 + 1.4, 'SUNSET'], [DUR + 1, 'SUNSET']];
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
const starG = new THREE.BufferGeometry(); { const a = []; for (let i = 0; i < 600; i++) { const u = R(), th = R() * Math.PI * 2, y = 0.04 + 0.96 * u, r = Math.sqrt(1 - y * y); a.push(r * Math.cos(th) * 1700, y * 1700, r * Math.sin(th) * 1700); } starG.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); }
const starM = new THREE.PointsMaterial({ color: 0xffffff, size: 2.6, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false, toneMapped: false });
const stars = new THREE.Points(starG, starM); scene.add(stars);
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

// ───────────────────────── the room: floor, rug, back wall with a window (snow outside), left wall, fireplace, tree, presents, sofa
const RX = 11, RZ = -9, WH = 7.5;                                     // room half-width, back wall z, wall height
const FLOOR = canvasTex(1024, 1024);
{ const g = FLOOR.g; g.fillStyle = '#C79A64'; g.fillRect(0, 0, 1024, 1024); const pr = rng(9501);
  for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#C29360' : '#CDA16C'; g.fillRect(0, i * 64, 1024, 64); g.fillStyle = 'rgba(80,50,20,.35)'; g.fillRect(0, i * 64, 1024, 3); for (let k = 0; k < 3; k++) { const x = pr() * 1024; g.fillRect(x, i * 64, 3, 64); } }
  FLOOR.tx.wrapS = FLOOR.tx.wrapT = THREE.RepeatWrapping; FLOOR.tx.repeat.set(5, 5); FLOOR.tx.needsUpdate = true; }
const floor = new THREE.Mesh(new THREE.PlaneGeometry(2 * RX + 30, 40).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: FLOOR.tx })); floor.position.set(0, 0, 2); floor.receiveShadow = true; scene.add(floor);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xEEF2F6 })); ground.position.y = -0.02; ground.receiveShadow = true; scene.add(ground);   // snow outside
const st = new GB();
st.box(11.2, 0.03, 11.2, 0x8E2F2C, 0, 0.015, 0); st.box(10.6, 0.035, 10.6, 0xA63A35, 0, 0.018, 0);   // the rug under the board
// back wall (z = RZ) with a window from x -1.2 to 4.0, y 1.3 to 4.1
const WX0 = -1.2, WX1 = 4.0, WY0 = 1.3, WY1 = 4.1, WALL = 0xF2E6D0, TRIM = 0xFFFDF6;
st.box(WX0 + RX, WH, 0.5, WALL, (-RX + WX0) / 2, WH / 2, RZ); st.box(RX - WX1, WH, 0.5, WALL, (WX1 + RX) / 2, WH / 2, RZ);
st.box(WX1 - WX0, WY0, 0.5, WALL, (WX0 + WX1) / 2, WY0 / 2, RZ); st.box(WX1 - WX0, WH - WY1, 0.5, WALL, (WX0 + WX1) / 2, (WH + WY1) / 2, RZ);
st.box(WX1 - WX0 + 0.3, 0.16, 0.7, TRIM, (WX0 + WX1) / 2, WY0 - 0.05, RZ + 0.1); st.box(WX1 - WX0 + 0.3, 0.14, 0.6, TRIM, (WX0 + WX1) / 2, WY1 + 0.04, RZ);
for (const x of [WX0, (WX0 + WX1) / 2, WX1]) st.box(0.14, WY1 - WY0, 0.56, TRIM, x, (WY0 + WY1) / 2, RZ); st.box(WX1 - WX0, 0.12, 0.56, TRIM, (WX0 + WX1) / 2, (WY0 + WY1) / 2, RZ);
st.box(2 * RX + 0.5, 0.25, 0.6, 0xE0CFAE, 0, 0.12, RZ + 0.05); st.box(2 * RX + 0.5, 0.3, 0.6, 0xE8D8BA, 0, WH + 0.15, RZ);   // skirting, cornice
// left wall (x = -RX), from the back wall to z = 1.5
st.box(0.5, WH, 10.5, 0xEDE0C6, -RX, WH / 2, RZ + 5.25); st.box(0.6, 0.25, 10.5, 0xE0CFAE, -RX + 0.05, 0.12, RZ + 5.25); st.box(0.6, 0.3, 10.5, 0xE8D8BA, -RX, WH + 0.15, RZ + 5.25);
// a picture on the left wall: a snowy hill
st.box(0.08, 1.4, 2.0, 0x6B4A2E, -RX + 0.3, 3.1, -3.0); st.box(0.09, 1.2, 1.8, 0xBFDDF2, -RX + 0.31, 3.1, -3.0); st.box(0.1, 0.45, 1.8, 0xF7FAFC, -RX + 0.32, 2.72, -3.0);
// fireplace on the back wall, left of the window: mantel, opening, fire glow; two stockings
const FPX = -5.0;
st.box(3.0, 2.3, 0.8, 0xD9CDB8, FPX, 1.15, RZ + 0.55); st.box(3.4, 0.2, 1.0, 0xB59E7E, FPX, 2.35, RZ + 0.6); st.box(1.7, 1.3, 0.3, 0x2A2220, FPX, 0.8, RZ + 0.86);
st.box(1.2, 0.12, 0.4, 0x6B4A2E, FPX, 0.32, RZ + 0.9);
for (const [dx, col] of [[-0.9, 0xD8302C], [0.9, 0x2FA35A]]) { st.box(0.34, 0.6, 0.12, col, FPX + dx, 1.95, RZ + 1.12); st.box(0.5, 0.2, 0.12, col, FPX + dx + 0.08, 1.62, RZ + 1.12); st.box(0.38, 0.14, 0.13, 0xF6F3EC, FPX + dx, 2.22, RZ + 1.12); }
const fireM = new THREE.MeshBasicMaterial({ color: 0xFF9A3C, toneMapped: false }); const fire = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.7, 7), fireM); fire.position.set(FPX, 0.72, RZ + 0.95); scene.add(fire);
const fireGlow = glowSprite(2.6, 0xFFA040); fireGlow.position.set(FPX, 0.9, RZ + 1.2);
// a sofa on the right, facing the board; a little side table with two mugs
const so = sofa({ color: 0x3E6B8A, seat: 0x4F7FA0, len: 3.0 }); so.position.set(8.4, 0, -4.2); so.rotation.y = Math.PI; scene.add(so);
st.cyl(0.5, 0.5, 0.06, 14, 0x8A5A3A, 8.4, 0.62, -6.4); st.cyl(0.06, 0.06, 0.6, 6, 0x6B4A2E, 8.4, 0.3, -6.4); st.cyl(0.09, 0.08, 0.16, 8, 0xFAF6EE, 8.25, 0.73, -6.3); st.cyl(0.09, 0.08, 0.16, 8, 0xD8302C, 8.55, 0.73, -6.5);
const stM = st.mesh(); scene.add(stM);
// the tree in the back-left corner, lights and a star; presents under it
const TREE = [-8.4, -6.6];
const tree = xmasTree(5.2, rng(9502)); tree.position.set(TREE[0], 0, TREE[1]); scene.add(tree);
const BAU = tree.userData.baubles, bau = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.13, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), BAU.length); bau.frustumCulled = false; scene.add(bau);
const _col = new THREE.Color(), _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler();
BAU.forEach((b, i) => { bau.setColorAt(i, _col.set(b[3])); });
const starTop = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), new THREE.MeshBasicMaterial({ color: 0xFFD34A, toneMapped: false })); starTop.position.set(TREE[0] + tree.userData.star[0], tree.userData.star[1], TREE[1] + tree.userData.star[2]); scene.add(starTop);
const starGlow = glowSprite(2.4, 0xFFD27A); starGlow.position.copy(starTop.position);
const treeGlow = glowSprite(7, 0xFFC870); treeGlow.position.set(TREE[0], 2.6, TREE[1] + 0.8);
{ const gr = rng(9503), cols = [[0xC8423A, 0xF7C200], [0x2FA35A, 0xF6F3EC], [0x3B6FB8, 0xF7C200], [0xF7C200, 0xC8423A], [0xE8508A, 0xF6F3EC], [0x7A4FA0, 0xF7C200]];
  const M0 = new THREE.MeshLambertMaterial({ vertexColors: true });
  [[-7.2, -5.6], [-8.0, -5.0], [-6.6, -6.6], [-9.3, -5.3], [-7.4, -4.6], [-6.2, -5.3]].forEach(([x, z], i) => { const w = 0.6 + gr() * 0.5, h = 0.4 + gr() * 0.4; const m = new THREE.Mesh(giftBox(w, h, w * (0.8 + gr() * 0.3), cols[i][0], cols[i][1]), M0); m.position.set(x, 0, z); m.rotation.y = gr() * 1.2; m.castShadow = true; scene.add(m); }); }
// paper chains along the back wall
scene.add(bunting([-RX + 0.4, 4.7, RZ + 0.45], [RX - 0.4, 4.7, RZ + 0.45], 30, 0.45));
// snow outside the window: a snowy slope, two snowy trees, and flakes falling
{ const sb = new GB(); sb.box(40, 0.6, 30, 0xF7FAFC, 0, 0.3, RZ - 16); sb.cone(1.2, 2.6, 8, 0x2F6A44, -0.2, 1.6, RZ - 7); sb.cone(0.9, 1.0, 8, 0xF7FAFC, -0.2, 2.6, RZ - 7); sb.cone(1.4, 3.0, 8, 0x2F6A44, 4.2, 1.8, RZ - 10); sb.cone(1.0, 1.2, 8, 0xF7FAFC, 4.2, 3.0, RZ - 10); scene.add(sb.mesh()); }
const NSN = 90, snow = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.05, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), NSN); snow.frustumCulled = false; scene.add(snow);
const SN = []; { const r = rng(9504); for (let i = 0; i < NSN; i++) SN.push([WX0 - 1 + r() * (WX1 - WX0 + 2), r() * 6, RZ - 0.6 - r() * 5, 0.5 + r() * 0.5, r() * 6]); }

// ───────────────────────── the board: a ring of 40 squares on the floor (Jail bottom-left, nearest the camera on the left)
const BH = 4.2, RW = 1.3, TW = (2 * BH - 2 * RW) / 9, BY = 0.075;   // half size, ring width, side-square width, board top
function sqXZ(n) {
  n = ((n % 40) + 40) % 40; const e = BH - RW / 2, c = BH - RW;
  if (n === 0) return [e, e]; if (n === 10) return [-e, e]; if (n === 20) return [-e, -e]; if (n === 30) return [e, -e];
  if (n < 10) return [c - (n - 0.5) * TW, e];
  if (n < 20) return [-e, c - (n - 10.5) * TW];
  if (n < 30) return [-c + (n - 20.5) * TW, -e];
  return [e, -c + (n - 30.5) * TW];
}
function sqRect(n) { const [x, z] = sqXZ(n); if (n % 10 === 0) return [x - RW / 2, z - RW / 2, x + RW / 2, z + RW / 2]; if (n < 10 || (n > 20 && n < 30)) return [x - TW / 2, z - RW / 2, x + TW / 2, z + RW / 2]; return [x - RW / 2, z - TW / 2, x + RW / 2, z + TW / 2]; }
const GROUP = { 1: '#8B5A2B', 3: '#8B5A2B', 6: '#8FD0EE', 8: '#8FD0EE', 9: '#8FD0EE', 11: '#D9559B', 13: '#D9559B', 14: '#D9559B', 16: '#F28C1E', 18: '#F28C1E', 19: '#F28C1E', 21: '#E0342C', 23: '#E0342C', 24: '#E0342C', 26: '#F2CF2A', 27: '#F2CF2A', 29: '#F2CF2A', 31: '#2FA35A', 32: '#2FA35A', 34: '#2FA35A', 37: '#2C5AA8', 39: '#2C5AA8' };
const ORANGE = [16, 18, 19], JAILP = sqXZ(10), G2JP = sqXZ(30);
const RAILS = [5, 15, 25, 35], CHANCE = [7, 22, 36], CHEST = [2, 17, 33], TAX = [4, 38], UTIL = [12, 28];
// share of all stops on each square (odds.py, long stay in jail; the Jail corner counts being sent there and just visiting)
const LAND = [3.09, 2.13, 1.88, 2.16, 2.33, 2.97, 2.26, 0.87, 2.32, 2.3, 6.21, 2.71, 2.77, 2.31, 2.57, 2.8, 2.84, 2.43, 2.99, 2.98, 2.99, 2.77, 1.11, 2.72, 3.18, 3.07, 2.69, 2.67, 2.81, 2.59, 0.0, 2.68, 2.63, 2.36, 2.5, 2.43, 0.87, 2.19, 2.18, 2.64];
const BOARD = canvasTex(2048, 2048), PXM = 2048 / (2 * BH);
const toPx = (x, z) => [(x + BH) * PXM, (z + BH) * PXM];
function drawBoard() {
  const g = BOARD.g; g.fillStyle = '#EDE6D2'; g.fillRect(0, 0, 2048, 2048);
  { const [a] = toPx(-BH + RW, 0), [b] = toPx(BH - RW, 0); g.fillStyle = '#CFE7D5'; g.fillRect(a, a, b - a, b - a); g.strokeStyle = '#2A2E36'; g.lineWidth = 6; g.strokeRect(a, a, b - a, b - a);
    g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 7; i++) { rr(g, a + 120 + i * 180, a + 150 + (i % 2) * 90, 90, 90, 18); g.fill(); } }
  for (let n = 0; n < 40; n++) {
    const [x0, z0, x1, z1] = sqRect(n), [px0, pz0] = toPx(x0, z0), [px1, pz1] = toPx(x1, z1), w = px1 - px0, h = pz1 - pz0, cx = (px0 + px1) / 2, cz = (pz0 + pz1) / 2;
    g.fillStyle = '#F8F4E8'; g.fillRect(px0, pz0, w, h); g.strokeStyle = '#2A2E36'; g.lineWidth = 4; g.strokeRect(px0, pz0, w, h);
    if (GROUP[n]) { g.fillStyle = GROUP[n]; const bd = 0.27; if (n < 10) g.fillRect(px0, pz0, w, h * bd); else if (n < 20) g.fillRect(px1 - w * bd, pz0, w * bd, h); else if (n < 30) g.fillRect(px0, pz1 - h * bd, w, h * bd); else g.fillRect(px0, pz0, w * bd, h); g.strokeRect(px0, pz0, w, h); }
    if (RAILS.includes(n)) { g.fillStyle = '#2A2E36'; rr(g, cx - 34, cz - 18, 68, 30, 6); g.fill(); g.fillRect(cx + 12, cz - 36, 16, 20); g.beginPath(); g.arc(cx - 18, cz + 18, 10, 0, 7); g.arc(cx + 18, cz + 18, 10, 0, 7); g.fill(); }
    if (CHANCE.includes(n)) ctext(g, '?', cx, cz + 4, '900 110px Figtree', '#E0571A');
    if (CHEST.includes(n)) { g.fillStyle = '#9A6A3A'; rr(g, cx - 34, cz - 20, 68, 46, 8); g.fill(); g.fillStyle = '#F2CF2A'; g.fillRect(cx - 34, cz - 2, 68, 8); g.fillRect(cx - 6, cz - 6, 12, 16); }
    if (TAX.includes(n)) { g.strokeStyle = '#5A5F66'; g.lineWidth = 7; g.beginPath(); g.moveTo(cx, cz - 34); g.lineTo(cx + 30, cz); g.lineTo(cx, cz + 34); g.lineTo(cx - 30, cz); g.closePath(); g.stroke(); g.lineWidth = 4; }
    if (UTIL.includes(n)) { g.fillStyle = n === 12 ? '#F2CF2A' : '#3FA7E0'; g.beginPath(); g.arc(cx, cz - 4, 24, 0, 7); g.fill(); g.fillStyle = '#5A5F66'; g.fillRect(cx - 10, cz + 18, 20, 14); }
  }
  // the corners: GO (bottom-right), JAIL (bottom-left), a gift (top-left), GO TO JAIL (top-right)
  { const [x0, z0] = toPx(BH - RW, BH - RW), s = RW * PXM; ctext(g, 'GO', x0 + s / 2, z0 + s / 2 - 10, '900 120px Figtree', '#D8302C'); g.fillStyle = '#D8302C'; g.beginPath(); g.moveTo(x0 + 60, z0 + s - 60); g.lineTo(x0 + 150, z0 + s - 95); g.lineTo(x0 + 150, z0 + s - 25); g.fill(); g.fillRect(x0 + 140, z0 + s - 72, 140, 24); }
  { const [x0, z0] = toPx(-BH, BH - RW), s = RW * PXM; g.fillStyle = '#F6C46A'; g.fillRect(x0 + s * 0.24, z0, s * 0.76, s * 0.76); g.strokeStyle = '#2A2E36'; g.lineWidth = 6; g.strokeRect(x0 + s * 0.24, z0, s * 0.76, s * 0.76);
    ctext(g, 'JAIL', x0 + s * 0.62, z0 + s * 0.88, '900 64px Figtree', '#2A2E36'); ctext(g, 'JUST VISITING', x0 + s * 0.12, z0 + s * 0.4, '800 30px Inter', '#5A5F66'); }
  { const [x0, z0] = toPx(-BH, -BH), s = RW * PXM; g.fillStyle = '#C8423A'; g.fillRect(x0 + s / 2 - 70, z0 + s / 2 - 50, 140, 110); g.fillStyle = '#F7C200'; g.fillRect(x0 + s / 2 - 14, z0 + s / 2 - 50, 28, 110); g.fillRect(x0 + s / 2 - 70, z0 + s / 2 - 8, 140, 24); }
  { const [x0, z0] = toPx(BH - RW, -BH), s = RW * PXM; g.fillStyle = '#FBE3DF'; g.fillRect(x0 + 6, z0 + 6, s - 12, s - 12); ctext(g, 'GO TO', x0 + s / 2, z0 + s * 0.3, '900 66px Figtree', '#C8302C'); ctext(g, 'JAIL', x0 + s / 2, z0 + s * 0.52, '900 80px Figtree', '#C8302C');
    g.strokeStyle = '#C8302C'; g.lineWidth = 14; g.beginPath(); g.moveTo(x0 + s * 0.68, z0 + s * 0.68); g.lineTo(x0 + s * 0.3, z0 + s * 0.86); g.stroke(); g.fillStyle = '#C8302C'; g.beginPath(); g.moveTo(x0 + s * 0.22, z0 + s * 0.9); g.lineTo(x0 + s * 0.36, z0 + s * 0.76); g.lineTo(x0 + s * 0.4, z0 + s * 0.92); g.fill(); }
  BOARD.tx.needsUpdate = true;
}
const boardBase = new GB(); boardBase.box(2 * BH + 0.16, 0.07, 2 * BH + 0.16, 0x2A2E36, 0, 0.035, 0); { const m = boardBase.mesh(); scene.add(m); }
const boardTop = new THREE.Mesh(new THREE.PlaneGeometry(2 * BH, 2 * BH).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: BOARD.tx })); boardTop.position.y = BY; boardTop.receiveShadow = true; scene.add(boardTop);
// glow overlays on squares (additive): the jail corner, GO TO JAIL, the three orange squares
function tileGlow(n, col) { const [x0, z0, x1, z1] = sqRect(n); const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 - 0.04, z1 - z0 - 0.04).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })); m.position.set((x0 + x1) / 2, BY + 0.012, (z0 + z1) / 2); m.renderOrder = 2; scene.add(m); return m; }
const jailGlow = tileGlow(10, 0xFFB040), g2jGlow = tileGlow(30, 0xFF5A4A), orGlow = ORANGE.map(n => tileGlow(n, 0xFF9A30));
const ringGlow = []; for (let n = 1; n < 40; n++) if (GROUP[n]) ringGlow.push([n, tileGlow(n, 0xFFF0C0)]);
// the three orange squares as separate tiles, so they can turn into stock squares and sink: a street (orange band), a stock (+x%), a loser (red)
const OT = ORANGE.map((n, k) => {
  const [x0, z0, x1, z1] = sqRect(n), c = [canvasTex(512, 256), canvasTex(512, 256), canvasTex(512, 256)];
  const mats = c.map(cc => new THREE.MeshLambertMaterial({ map: cc.tx }));
  const gq = new THREE.Group(), slab = new GB(); slab.box(x1 - x0, 0.14, z1 - z0, 0x2A2E36, 0, -0.07, 0); gq.add(slab.mesh());
  const top = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 - 0.02, z1 - z0 - 0.02).rotateX(-Math.PI / 2), mats[0]); top.position.y = 0.002; gq.add(top);
  gq.position.set((x0 + x1) / 2, BY + 0.004, (z0 + z1) / 2); scene.add(gq);
  return { n, c, mats, top, gq, pct: ['+38%', '+31%', '+27%'][k] };
});
function drawTiles() {
  OT.forEach(o => {
    // the canvas runs along the square's depth (x for the left edge): the band on the right (the inner side, +x)
    { const g = o.c[0].g; g.fillStyle = '#F8F4E8'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#F28C1E'; g.fillRect(372, 0, 140, 256); g.strokeStyle = '#2A2E36'; g.lineWidth = 8; g.strokeRect(4, 4, 504, 248); o.c[0].tx.needsUpdate = true; }
    { const g = o.c[1].g; g.fillStyle = '#10261C'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#F28C1E'; g.fillRect(462, 0, 50, 256); g.strokeStyle = '#3BE08E'; g.lineWidth = 10; g.strokeRect(6, 6, 500, 244);
      g.strokeStyle = '#3BE08E'; g.lineWidth = 12; g.beginPath(); [[40, 200], [110, 170], [170, 186], [240, 120], [300, 134], [380, 60]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
      g.fillStyle = '#3BE08E'; g.beginPath(); g.moveTo(380, 30); g.lineTo(420, 80); g.lineTo(340, 80); g.fill(); o.c[1].tx.needsUpdate = true; }
    { const g = o.c[2].g; g.fillStyle = '#2A0F12'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#F28C1E'; g.fillRect(462, 0, 50, 256); g.strokeStyle = '#FF5A4A'; g.lineWidth = 10; g.strokeRect(6, 6, 500, 244);
      g.strokeStyle = '#FF5A4A'; g.lineWidth = 12; g.beginPath(); [[40, 60], [110, 90], [170, 76], [240, 140], [300, 128], [380, 200]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
      g.fillStyle = '#FF5A4A'; g.beginPath(); g.moveTo(380, 236); g.lineTo(420, 186); g.lineTo(340, 186); g.fill(); o.c[2].tx.needsUpdate = true; }
  });
}
// the landing columns: one per square, as tall as its share of all stops (jail tallest)
const COLS = [];
{ const cm = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.92 });
  for (let n = 0; n < 40; n++) { if (!LAND[n]) continue; const b = new GB(), w = n % 10 === 0 ? 0.62 : 0.3, col = n === 10 ? 0xF7A600 : GROUP[n] ? new THREE.Color(GROUP[n]).getHex() : 0xE8E2D2; b.box(w, 1, w, col, 0, 0.5, 0); b.box(w + 0.04, 0.04, w + 0.04, 0xFFFFFF, 0, 1.0, 0);
    const m = new THREE.Mesh(b.geo(), cm); const [x, z] = sqXZ(n); m.position.set(n === 10 ? x + 0.32 : x, BY, n === 10 ? z - 0.32 : z); m.castShadow = true; m.visible = false; scene.add(m); COLS.push({ n, m, h: 2.5 * LAND[n] / 6.21 }); } }
const COLMAX = 2.5;
const colAt = (c, t) => { const d = c.n === 10 ? 0 : ORANGE.includes(c.n) ? 0.55 : 0.75 + 0.35 * hash(c.n); const up = c.n === 10 ? back(seg(t, T.colsUp, T.colsUp + 0.5)) : eo(seg(t, T.orange5 - 0.25 + d, T.orange5 + 0.35 + d)); const down = 1 - eio(seg(t, T.b6 - 0.1, T.b6 + 0.6)); return c.h * up * down; };
// the jail cage (inner part of the jail corner)
const CAGE = [-3.42, 3.42];
const cage = cageGeo(1.15, 1.95); cage.position.set(CAGE[0], BY, CAGE[1]); scene.add(cage);
const cageSlots = [[-3.66, 3.18], [-3.18, 3.66], [-3.42, 3.42]];
// the giant phone in the middle of the board: body, screen (canvas), bars (3D) that drop and lift
const PHX = 0.6, PHZ = -1.5, PHW = 1.9, PHH = 3.6;
const phoneG = new THREE.Group(); phoneG.position.set(PHX, BY, PHZ); phoneG.rotation.set(-0.08, -0.18, 0); scene.add(phoneG);
{ const b = new GB(); b.box(PHW, PHH, 0.24, 0x1C2030, 0, PHH / 2, 0); b.box(PHW - 0.06, PHH - 0.06, 0.25, 0x2A2F3C, 0, PHH / 2, 0); b.box(0.5, 0.06, 0.02, 0x0E1018, 0, PHH - 0.12, 0.13); b.box(1.1, 0.5, 0.7, 0x1C2030, 0, 0.25, -0.35); const m = b.mesh(); phoneG.add(m); }
const PHS = canvasTex(512, 960);
const phScr = new THREE.Mesh(new THREE.PlaneGeometry(PHW - 0.2, PHH - 0.34), new THREE.MeshBasicMaterial({ map: PHS.tx, toneMapped: false })); phScr.position.set(0, PHH / 2, 0.131); phoneG.add(phScr);
const barsG = new THREE.Group(); phoneG.add(barsG);
{ const b = new GB(); for (let i = 0; i < 6; i++) b.cyl(0.04, 0.04, PHH - 0.3, 6, 0x23262E, -PHW / 2 + 0.2 + i * (PHW - 0.4) / 5, 0, 0.2); b.box(PHW - 0.1, 0.1, 0.08, 0x23262E, 0, (PHH - 0.3) / 2, 0.2); b.box(PHW - 0.1, 0.1, 0.08, 0x23262E, 0, -(PHH - 0.3) / 2, 0.2);
  b.box(0.36, 0.3, 0.14, 0xC9A23A, 0, -0.2, 0.26); b.add(new THREE.TorusGeometry(0.12, 0.035, 6, 12, Math.PI), 0xB8BEC8, new THREE.Matrix4().makeTranslation(0, -0.05, 0.26)); barsG.add(b.mesh()); }
const phGlow = glowSprite(6, 0x9FE8C2);
const PHONE_TOP = new THREE.Vector3();
// the phone's screen: what it shows at time t
function phoneState(t) { if (t < T.lift + 0.3) return 'app'; if (t < T.sink - 0.1) return 'movers'; if (t < T.on9 - 0.05) return 'fall'; return 'third'; }
let phKey = '';
function drawPhone(t) {
  const s = phoneState(t), fp = s === 'fall' ? Math.round(20 * seg(t, T.lost, T.percent + 0.45)) : 0, tp = s === 'third' ? Math.round(10 * seg(t, T.third2 - 0.1, T.buying + 0.4)) : 0;
  const key = s + fp + '|' + tp; if (key === phKey) return; phKey = key;
  const g = PHS.g; g.fillStyle = '#0E1424'; g.fillRect(0, 0, 512, 960);
  g.fillStyle = '#1A2236'; g.fillRect(0, 0, 512, 110); ctext(g, s === 'app' ? 'MY APP' : s === 'movers' ? 'TOP MOVERS' : s === 'fall' ? 'THE ONES THEY PILED INTO' : "THAT APP'S BUYING", 256, 62, s === 'fall' ? '800 34px Inter' : '800 46px Inter', '#9FE8C2');
  if (s === 'app' || s === 'movers') {
    const rows = [['+38%', 1], ['+31%', 1], ['+27%', 1], ['−22%', 0], ['+19%', 1], ['−17%', 0], ['+12%', 1]];
    rows.forEach(([p, up], i) => { const y = 150 + i * 112, hl = s === 'movers' && i < 3;
      g.fillStyle = hl ? '#2A2614' : '#141C2E'; rr(g, 24, y, 464, 92, 18); g.fill(); if (hl) { g.strokeStyle = '#F7A600'; g.lineWidth = 6; rr(g, 24, y, 464, 92, 18); g.stroke(); }
      g.fillStyle = '#2E3A52'; rr(g, 46, y + 24, 120, 44, 10); g.fill(); g.fillStyle = '#3A4866'; rr(g, 182, y + 30, 90, 32, 8); g.fill();
      if (s === 'movers') ctext(g, (up ? '▲ ' : '▼ ') + p, 470, y + 47, '800 40px JBM', up ? '#3BE08E' : '#FF6B5B', 'right');
      else { g.fillStyle = '#26324A'; rr(g, 330, y + 30, 140, 32, 8); g.fill(); } });
    if (s === 'app') { g.strokeStyle = '#2FD27F'; g.lineWidth = 7; g.beginPath(); [[40, 920], [120, 900], [200, 910], [280, 880], [360, 890], [470, 850]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
  } else if (s === 'fall') {
    ctext(g, 'each day, the stocks bought most', 256, 150, '600 26px Inter', 'rgba(255,255,255,.7)');
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.setLineDash([12, 10]); g.beginPath(); g.moveTo(40, 300); g.lineTo(480, 300); g.stroke(); g.setLineDash([]);
    ctext(g, '0', 30, 300, '700 24px JBM', 'rgba(255,255,255,.6)', 'left');
    const pts = []; for (let i = 0; i <= 20; i++) pts.push([50 + i * 21.5, 300 + 470 * (4.7 / 5.5) * (1 - Math.exp(-i / 6)) / (1 - Math.exp(-20 / 6)) + 10 * Math.sin(i * 1.7) * (i > 0 && i < 20 ? 1 : 0)]);
    g.strokeStyle = '#FF6B5B'; g.lineWidth = 9; g.beginPath(); pts.slice(0, Math.max(1, fp) + 1).forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
    if (fp >= 20) ctext(g, '−4.7%', 256, 840, '900 110px JBM', '#FF6B5B');
    ctext(g, 'next 20 trading days', 256, 920, '700 28px Inter', 'rgba(255,255,255,.75)');
  } else {
    ctext(g, 'each day, by how much was bought', 256, 146, '600 24px Inter', 'rgba(255,255,255,.7)');
    for (let i = 0; i < 14; i++) { const y = 176 + i * 50, hl = i < tp; g.fillStyle = hl ? '#3A2E0C' : '#141C2E'; rr(g, 24, y, 464, 42, 10); g.fill(); if (hl) { g.strokeStyle = '#F7A600'; g.lineWidth = 4; rr(g, 24, y, 464, 42, 10); g.stroke(); }
      g.fillStyle = hl ? '#F7A600' : '#2E3A52'; rr(g, 40, y + 10, 70, 22, 6); g.fill(); g.fillStyle = hl ? '#C98A1A' : '#26324A'; rr(g, 124, y + 12, Math.max(30, 330 * Math.pow(0.8, i)), 18, 6); g.fill(); }
    if (tp >= 10) { ctext(g, '10 stocks: 35%', 256, 900, '900 52px JBM', '#FFC84A'); }
  }
  PHS.tx.needsUpdate = true;
}

// ───────────────────────── people: the family are the tokens
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.14 });
function fam(o, s) { const g = new THREE.Group(), p = person(Object.assign({ s }, o)); g.add(p); g.userData = { ph: hash(s * 91 + (o.robe || 0)) * 6.28, p }; scene.add(g); return g; }
// a figure's motion: segments { a, b, from, to, h } (time a to b, from [x, z] to [x, z], arc height h); between segments it stands
function hops(t0, n0, k, dt = 0.15, h = 0.42) { const s = []; for (let i = 0; i < k; i++) s.push({ a: t0 + i * dt, b: t0 + (i + 1) * dt - 0.02, from: sqXZ(n0 + i), to: sqXZ(n0 + i + 1), h }); return s; }
function motionAt(segs, rest, t) {   // [x, y, z, moving, heading]
  let pos = rest;
  for (const s of segs) {
    if (t < s.a) return [pos[0], 0, pos[1], 0, s.face ?? null];
    if (t <= s.b) { const u = (t - s.a) / (s.b - s.a), x = lerp(s.from[0], s.to[0], u), z = lerp(s.from[1], s.to[1], u); return [x, 4 * s.h * u * (1 - u), z, 1, Math.atan2(-(s.to[1] - s.from[1]), s.to[0] - s.from[0])]; }
    pos = s.to;
  }
  return [pos[0], 0, pos[1], 0, null];
}
const off = (p, dx, dz) => [p[0] + dx, p[1] + dz];
// you: on square 6 (bottom row) throwing the dice; three doubles, flung into jail; out to square 19 (orange)
const youG = new THREE.Group(); { const p = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5, phone: true }); p.material = YOU_MAT; youG.add(p); } scene.add(youG);
const Y6 = sqXZ(6), Y19 = off(sqXZ(19), -0.3, 0);
const YOU_SEG = [
  { a: T.fling, b: T.fling + 0.55, from: Y6, to: cageSlots[1], h: 1.6 },
  { a: T.leaves + 1.05, b: T.leaves + 1.25, from: cageSlots[1], to: off(JAILP, 0.35, 0.3), h: 0.3 },
  ...hops(T.leaves + 1.3, 10, 9, 0.14, 0.4).map((s, i, arr) => (i === arr.length - 1 ? Object.assign(s, { to: Y19 }) : s)),
];
T.youOut = YOU_SEG[YOU_SEG.length - 1].b;
const youAt = t => { const m = motionAt(YOU_SEG, Y6, t); if (m[4] == null) { const turn = Math.max(win(t, T.rehook - 0.1, T.b8 + 0.2, 0.45, 0.45), win(t, T.b10 - 0.2, DUR + 1, 0.5, 0.1)); m[4] = t < T.fling ? Math.PI / 2 : t < YOU_SEG[1].a ? -Math.PI / 4 : t < T.youOut ? Math.PI / 2 : lerp(0, -2.0, eio(turn)); } return m; };
const youTg = (dx = 0, dy = 0, dz = 0) => t => { const p = youAt(t); return [p[0] + dx, dy, p[2] + dz]; };
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.48, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false })); youRing.renderOrder = 3; scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 12, 1.3); scene.add(youLight);
// dad: in jail from frame 0; out to square 16
const dadG = fam({ robe: 0x3B6FB8, skin: SKIN[2], short: 0x2A1E16 }, 0.86);
const D16 = off(sqXZ(16), -0.3, 0);
const DAD_SEG = [{ a: T.leaves + 0.1, b: T.leaves + 0.3, from: cageSlots[0], to: off(JAILP, 0.35, 0.3), h: 0.3 }, ...hops(T.leaves + 0.35, 10, 6, 0.14, 0.4).map((s, i, arr) => (i === arr.length - 1 ? Object.assign(s, { to: D16 }) : s))];
const dadAt = t => { const m = motionAt(DAD_SEG, cageSlots[0], t); if (m[4] == null) m[4] = t < T.leaves ? Math.PI / 4 : 0; return m; };
// your little brother: hops 27 -> 30 (GO TO JAIL), flung into the cage at beat 2; out to square 18
const kidG = fam({ robe: 0xD8402E, skin: SKIN[3], short: 0x6B4A2E }, 0.68);
const K18 = off(sqXZ(18), 0.3, 0);
const KID_SEG = [...hops(-0.2, 27, 3, 0.2, 0.4), { a: T.beat2, b: T.beat2 + 0.95, from: G2JP, to: cageSlots[1], h: 2.6 }, { a: T.leaves + 0.55, b: T.leaves + 0.75, from: cageSlots[1], to: off(JAILP, 0.35, 0.3), h: 0.3 }, ...hops(T.leaves + 0.8, 10, 8, 0.14, 0.4).map((s, i, arr) => (i === arr.length - 1 ? Object.assign(s, { to: K18 }) : s))];
const kidAt = t => { const m = motionAt(KID_SEG, sqXZ(27), t); if (m[4] == null) m[4] = t < T.beat2 ? 0 : t < T.leaves ? Math.PI / 4 : 0; return m; };
T.kidIn = T.beat2 + 0.95;
// mum: hopping 21 -> 24 at frame 0; walks over to the orange squares when the list sends everyone
const mumG = fam({ dress: true, robe: 0x7A4FA0, skin: SKIN[1], hair: 0x1C1C22 }, 0.86);
const M24 = sqXZ(24), M19 = off(sqXZ(19), 0.32, 0.05);
const MUM_SEG = [...hops(-0.35, 21, 3, 0.22, 0.42), { a: T.everyone6, b: T.everyone6 + 0.5, from: M24, to: [M24[0] - 0.5, -2.4], h: 0.05 }, { a: T.everyone6 + 0.5, b: T.everyone6 + 1.5, from: [M24[0] - 0.5, -2.4], to: M19, h: 0.05 }];
const mumAt = t => { const m = motionAt(MUM_SEG, sqXZ(21), t); if (m[4] == null) m[4] = t < T.everyone6 ? Math.PI / 2 : 0; return m; };
// gran: standing on an orange street (18) all along
const granG = fam({ dress: true, robe: 0x2FA39A, skin: SKIN[4], hair: 0xC9CED6 }, 0.84);
const G26 = sqXZ(26), G16 = off(sqXZ(16), 0.32, 0.05);
const GRAN_SEG = [{ a: T.everyone6 + 0.15, b: T.everyone6 + 0.75, from: G26, to: [G26[0], -2.3], h: 0.05 }, { a: T.everyone6 + 0.75, b: T.everyone6 + 2.0, from: [G26[0], -2.3], to: G16, h: 0.05 }];
const granAt = t => { const m = motionAt(GRAN_SEG, G26, t); if (m[4] == null) m[4] = t < T.everyone6 ? Math.PI / 2 + 0.15 * Math.sin(t * 0.8) : 0; return m; };
const PEOPLE = [[youG, youAt], [dadG, dadAt], [kidG, kidAt], [mumG, mumAt], [granG, granAt]];

// ───────────────────────── props: the dice, the pawns (visits, then the list's crowd), sparkles
const DIE = new THREE.MeshLambertMaterial({ vertexColors: true });
const dice = [0, 1].map(() => { const m = new THREE.Mesh(dieGeo(0.46), DIE); m.castShadow = true; scene.add(m); return m; });
// frame 0: thrown from your hands, tumbling toward the middle; they rest showing 3 and 5; three doubles later at your feet
const DTH = [{ o: [Y6[0] + 0.1, 1.2, Y6[1] - 0.4], v: [0.55, 0, -1.25], sp: [7, 5, 3] }, { o: [Y6[0] - 0.25, 1.1, Y6[1] - 0.3], v: [0.15, 0, -1.35], sp: [-5, 6, 4] }];
const REST = [[-Math.PI / 2, 0.3, 0], [Math.PI / 2, -0.4, Math.PI / 2]];
const DBL = [[0, 0, 0], [-Math.PI / 2, 0, 0], [Math.PI, 0, 0]];    // 1-1, 3-3, 6-6 on top
function diceAt(k, t) {      // [x, y, z, rx, ry, rz, scale]
  const d = DTH[k];
  if (t < T.turn + 0.2) { const tau = t + 0.55, T1 = 1.55, u = Math.min(tau, T1) / T1, x = d.o[0] + d.v[0] * eo(u) * 1.6, z = d.o[2] + d.v[2] * eo(u) * 1.6;
    const bounce = Math.abs(Math.sin(u * Math.PI * 2.5)) * (1 - u) * 0.9, y = 0.23 + BY + (tau < 0.35 ? (d.o[1] - 0.23) * (1 - tau / 0.35) : 0) + bounce;
    const sp = eo(u); return [x, y, z, lerp(d.sp[0] * 3, REST[k][0] + Math.PI * 4, sp), lerp(d.sp[1] * 3, REST[k][1] + Math.PI * 2, sp), lerp(d.sp[2] * 2, REST[k][2], sp), 1 - seg(t, T.turn - 0.2, T.turn + 0.2)]; }
  // the three doubles: the pair bounces at your feet three times
  let i = -1; for (let j = 0; j < 3; j++) if (t >= T.dbl[j] - 0.25) i = j;
  if (i < 0 || t > T.fling + 0.6) return null;
  const t0 = T.dbl[i] - 0.25, tau = t - t0, x = Y6[0] + (k ? 0.32 : -0.32), z = Y6[1] - 0.75, y = 0.23 + BY + Math.max(0, 1.0 * (1 - tau / 0.25)) * (tau < 0.25 ? 1 : 0) + (tau >= 0.25 ? Math.abs(Math.sin((tau - 0.25) * 9)) * 0.15 * Math.exp(-(tau - 0.25) * 8) : 0);
  const spin = tau < 0.25 ? (1 - tau / 0.25) * 6 : 0;
  return [x, y, z, DBL[i][0] + spin * 2, 0.2 * k + spin, DBL[i][2] + spin, 0.8 * (1 - seg(t, T.fling + 0.2, T.fling + 0.5))];
}
// pawns: a grid of slots on each orange square; three waves: visits (S5), the list's crowd (S6), the pile-in (S8)
const NPW = 66, pawns = new THREE.InstancedMesh(pawnGeo(0.78), new THREE.MeshLambertMaterial({ color: 0xffffff }), NPW); pawns.castShadow = true; pawns.frustumCulled = false; scene.add(pawns);
const PW = []; { const pr = rng(9505), cols = [0xE0342C, 0x3B6FB8, 0x2FA35A, 0xF7C200, 0x7A4FA0, 0xE8508A, 0x2FA39A, 0xF6F3EC, 0x5E6B7A];
  const slots = []; for (const n of ORANGE) { const [x0, z0, x1, z1] = sqRect(n); for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) { const x = x0 + 0.14 + i * (x1 - x0 - 0.28) / 3, z = z0 + 0.08 + j * (z1 - z0 - 0.16) / 5; slots.push({ n, x: x + (pr() - 0.5) * 0.04, z: z + (pr() - 0.5) * 0.04 }); } }
  const free = slots.filter(s => !(Math.abs(s.x - (sqXZ(s.n)[0] - 0.31)) < 0.18 || Math.abs(s.x - (sqXZ(s.n)[0] + 0.31)) < 0.18) || true);
  for (let i = free.length - 1; i > 0; i--) { const j = Math.floor(pr() * (i + 1)); [free[i], free[j]] = [free[j], free[i]]; }
  for (let i = 0; i < NPW; i++) { const s = free[i % free.length], wave = i < 15 ? 0 : i < 42 ? 1 : 2;
    const t1 = wave === 0 ? T.orange5 + 0.4 + i * 0.1 : wave === 1 ? T.sends + 0.05 + (i - 15) * 0.055 : T.piled - 0.1 + (i - 42) * 0.04;
    const from = wave === 0 ? [JAILP[0] + 0.3, BY, JAILP[1] - 0.3] : [PHX + (pr() - 0.5) * 1.2, BY + 1.0 + pr() * 2.2, PHZ + 0.3];
    PW.push({ s, wave, t1, from, d: wave === 0 ? 0.5 : 0.75, ph: pr() * 6.28 }); pawns.setColorAt(i, _col.set(cols[i % cols.length])); } }
// out of jail: the 36 ways two dice can fall, one arc each from the jail corner; the 14 that stop on orange glow amber (S9)
const ARCS = []; { const byT = {}; let i = 0;
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) { const k = a + b, n = 10 + k, rank = (byT[k] = (byT[k] || 0) + 1) - 1, hit = ORANGE.includes(n);
    const [jx, jz] = JAILP, [tx, tz] = sqXZ(n), p0 = new THREE.Vector3(jx + 0.25, BY + 0.05, jz - 0.25), p2 = new THREE.Vector3(tx + (rank - 2.5) * 0.06, BY + 0.05, tz + (rank - 2.5) * 0.05);
    const p1 = new THREE.Vector3((p0.x + p2.x) / 2 + 0.6 + rank * 0.28, BY + 0.9 + rank * 0.3 + 0.05 * k, (p0.z + p2.z) / 2);
    const geo = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(p0, p1, p2), 24, hit ? 0.03 : 0.018, 5, false);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: hit ? 0xFFB040 : 0xF4F1EA, transparent: true, opacity: hit ? 1 : 0.7, toneMapped: false, depthWrite: false })); m.renderOrder = 4; m.visible = false; scene.add(m);
    ARCS.push({ m, hit, t0: T.jail9 + 0.1 + i * 0.022, n: geo.index.count }); i++; } }
// sparkles around you on "lucky find"
const sparks = [0, 1, 2, 3, 4].map(() => glowSprite(0.9, 0xFFE9A0));

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame the target sits)
const CAM = [
  { t: 0, tg: [-0.2, 0.4, 0.8], d: 27, az: 8, el: 42, dn: 7 },                                               // frame 0: the room, the board, the dice tumbling
  { t: T.beat2 + 0.15, tg: [-0.5, 0.4, 1.0], d: 25.5, az: 9, el: 41, dn: 7, mv: 1 },                        // your brother flung across the board
  { t: T.street + 0.1, tg: [-1.3, 0.6, 1.4], d: 19.5, az: 18, el: 38, dn: 6, mv: 1 },
  { t: T.jail1 + 0.4, tg: [-3.1, 0.9, 3.0], d: 10.5, az: 24, el: 34, dn: 3, mv: 1 },                           // "It's Jail": the cage
  { t: T.turn + 0.05, tg: [-2.9, 0.9, 2.9], d: 10.1, az: 22, el: 33, dn: 3 },
  { t: T.app2 + 0.45, tg: [PHX, 1.9, PHZ + 0.3], d: 12.5, az: 4, el: 14, dn: 2, mv: 3 },                 // the turn: the phone rises
  { t: T.too + 0.3, tg: [PHX, 1.9, PHZ + 0.3], d: 11.8, az: 2, el: 13, dn: 2 },
  { t: T.b4 + 0.2, tg: [-0.6, 0.7, 1.0], d: 16.5, az: 18, el: 38, dn: 4, mv: 1 },                              // Here's why: the whole board
  { t: T.sq4 + 0.15, tg: [1.3, 0.6, -0.8], d: 16, az: 12, el: 42, dn: 3, mv: 1 },                               // a square: GO TO JAIL (top right), the card flips in the middle
  { t: T.three4b + 0.3, tg: youTg(0, 0.7, -0.4), d: 8.5, az: 10, el: 30, dn: 2, mv: 1 },                       // three doubles at your feet
  { t: T.fling + 0.05, tg: youTg(0, 0.7, -0.4), d: 8.5, az: 12, el: 30, dn: 2 },
  { t: T.fling + 0.75, tg: [-3.0, 0.8, 3.0], d: 9.0, az: 22, el: 30, dn: 3, mv: 1 },                          // flung into jail
  { t: T.leaves + 0.2, tg: [-3.0, 0.8, 2.8], d: 9.4, az: 26, el: 32, dn: 3 },
  { t: T.orange5 + 0.2, tg: [-3.0, 0.8, 0.6], d: 14, az: 52, el: 42, dn: 4, mv: 1 },                         // everyone hops to the orange streets
  { t: T.fill, tg: [-3.2, 1.0, 1.0], d: 18.5, az: 60, el: 38, dn: 4, mv: 1 },                                  // the columns: jail towers, orange leads
  { t: T.b6 + 0.1, tg: [-3.1, 1.0, 0.9], d: 18.7, az: 58, el: 38, dn: 4 },
  { t: T.movers + 0.3, tg: [PHX, 1.9, PHZ + 0.3], d: 10.8, az: 4, el: 12, dn: 2, mv: 1 },                  // the phone: TOP MOVERS
  { t: T.corner6 + 0.1, tg: [PHX, 1.9, PHZ + 0.3], d: 10.4, az: 2, el: 12, dn: 2 },
  { t: T.sends + 0.55, tg: [-1.5, 1.2, -1.1], d: 14.5, az: 22, el: 28, dn: 3, mv: 1 },                         // the pawns fly to the orange squares
  { t: T.same + 0.3, tg: [-3.4, 0.6, -1.6], d: 11.5, az: 58, el: 50, dn: 3, mv: 1 },                           // the same stocks
  { t: T.rehook + 0.1, tg: [-3.4, 0.6, -1.6], d: 11.2, az: 56, el: 50, dn: 3 },
  { t: T.feels + 0.2, tg: youTg(0.15, 1.1, 0.1), d: 5.4, az: -32, el: 18, dn: 1, mv: 1 },                          // rehook: close on you
  { t: T.b8 + 0.05, tg: youTg(0.15, 1.1, 0.1), d: 5.2, az: -36, el: 18, dn: 1 },
  { t: T.study + 0.6, tg: [-3.4, 0.6, -1.6], d: 11.8, az: 58, el: 50, dn: 3, mv: 1 },                          // the study
  { t: T.piled + 0.4, tg: [-3.4, 0.6, -1.6], d: 10.6, az: 60, el: 52, dn: 3, mv: 1 },                          // piled in
  { t: T.lost + 0.4, tg: [-3.4, 0.5, -1.6], d: 10.0, az: 62, el: 52, dn: 3, mv: 1 },                            // lost about five percent
  { t: T.b9 - 0.05, tg: [-3.4, 0.5, -1.6], d: 9.8, az: 63, el: 52, dn: 3 },
  { t: T.jail9 + 0.4, tg: [-2.5, 0.6, 0.5], d: 16.5, az: 40, el: 58, dn: -4, mv: 1 },                            // out of jail: a third of rolls hit orange
  { t: T.on9 - 0.05, tg: [-2.5, 0.6, 0.4], d: 16.2, az: 42, el: 58, dn: -4 },
  { t: T.app9 + 0.3, tg: [PHX, 1.9, PHZ + 0.3], d: 10.8, az: 4, el: 12, dn: 2, mv: 1 },                   // on that app: a third of buying, ten stocks
  { t: T.b10 - 0.05, tg: [PHX, 1.9, PHZ + 0.3], d: 10.4, az: 2, el: 12, dn: 2 },
  { t: T.find10, tg: youTg(0.15, 1.0, 0.1), d: 6.6, az: -34, el: 22, dn: 8, mv: 1 },                               // maybe that stock didn't find you
  { t: T.maybe2 + 0.1, tg: youTg(0.15, 1.0, 0.1), d: 6.4, az: -30, el: 23, dn: 8 },
  { t: T.everyone10 + 0.3, tg: [-3.3, 0.5, -1.2], d: 14.5, az: 50, el: 46, dn: 9, mv: 1 },                      // the board sent you, with everyone else
  { t: DUR + 0.4, tg: [-3.3, 0.5, -1.2], d: 14.0, az: 48, el: 46, dn: 9 },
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
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 0.9), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, the sub chip, labels, panels, the last card)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
const YMIN = 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1500) => { const hw = Math.min(500, ((e._w ??= e.offsetWidth) / 2) * sc); place(e, Math.min(1056 - hw, Math.max(24 + hw, p[0])), Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc); };   // a label pinned to a point in the world, kept inside the frame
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
const capEl = document.getElementById('cap'); let capIdx = -2, capTop = -1;
function updateCaption(t) {
  const ct = Math.round(300 + SH); if (ct !== capTop) { capTop = ct; capEl.style.top = ct + 'px'; }
  let idx = -1; for (let i = 0; i < chunks.length; i++) if (t >= chunks[i].s && t < chunks[i].hide) { idx = i; break; }
  if (idx !== capIdx) { capIdx = idx; capEl.innerHTML = idx < 0 ? '' : chunks[idx].ws.map(w => `<span class="w${w.kw ? ' kw' : ''}">${w.t.replace(/&/g, '&amp;')}</span>`).join(''); }
  if (idx < 0) return;
  const c = chunks[idx], spans = capEl.children, cover = idx === 0 && t < c.ws[0].s - 0.05;
  c.ws.forEach((w, i) => { const nx = c.ws[i + 1]; const stt = cover ? 'cur' : t < w.s - 0.05 ? 'fut' : (nx && t >= nx.s - 0.05) ? 'said' : 'cur'; const cl = 'w' + (w.kw ? ' kw' : '') + (stt === 'cur' ? '' : ' ' + stt); if (spans[i].className !== cl) spans[i].className = cl; });
}
const mark = l => l.replace(/\*([^*]+)\*/g, '<em>$1</em>');
{ const stl = document.createElement('style'); stl.textContent = `
.rul{width:860px;box-sizing:border-box;padding:24px 26px 22px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:30px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.rul .t{font:700 22px/1 'Inter',sans-serif;letter-spacing:.26em;text-transform:uppercase;color:#FFD27A;}
.rul .its{margin-top:18px;display:flex;justify-content:center;gap:18px;}
.rul .it{width:250px;padding:16px 8px 14px;border-radius:20px;background:rgba(255,255,255,.07);border:2px solid rgba(255,255,255,.18);color:rgba(255,255,255,.45);font:800 28px/1.15 'Figtree',sans-serif;}
.rul .it i{display:block;font-style:normal;font:900 40px/1 'JBM',monospace;margin-bottom:10px;}
.rul .it.on{background:#F7A600;border-color:#F7A600;color:#1C1300;}
.crd{width:330px;padding:0 0 22px;background:#FFFDF5;color:#1C1C22;text-align:center;overflow:hidden;border-radius:22px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.crd .h{background:#E0571A;color:#FFF4D6;font:900 34px/1 'Figtree',sans-serif;padding:14px 0 12px;letter-spacing:.12em;}
.crd .b{margin-top:20px;font:900 50px/1.05 'Figtree',sans-serif;color:#C8302C;}
.crd .k{display:flex;justify-content:center;gap:14px;margin-top:16px;}.crd .k span{display:block;width:12px;height:64px;border-radius:6px;background:#2A2E36;}
.std{width:880px;box-sizing:border-box;padding:24px 30px 22px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:30px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.std .t{font:700 22px/1.35 'Inter',sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#FFD27A;}
.std .v{margin-top:12px;font:900 92px/1 'JBM',monospace;color:#FF6B5B;}
.std .s{margin-top:8px;font:700 26px/1.2 'Inter',sans-serif;color:#fff;}
.std .src{margin-top:14px;font:500 18px/1.35 'Inter',sans-serif;letter-spacing:.03em;color:rgba(255,255,255,.62);white-space:normal;}
.thd{width:900px;box-sizing:border-box;padding:24px 22px 20px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.thd .cols{display:flex;justify-content:center;gap:26px;}
.thd .col{width:400px;transition:none;}
.thd .pie{width:190px;height:190px;border-radius:50%;margin:6px auto 0;position:relative;}
.thd .pie b{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);font:900 54px/1 'JBM',monospace;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.6);}
.thd .h{font:700 21px/1.2 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#FFD27A;}
.thd .l{margin-top:12px;font:800 28px/1.2 'Figtree',sans-serif;color:#fff;}
.thd .l em{font-style:normal;color:#FFC84A;}
.thd .src{margin-top:14px;font:500 17px/1.35 'Inter',sans-serif;color:rgba(255,255,255,.6);}
`; document.head.appendChild(stl); }
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const youTag = mk('tag am', 'you');
const jailTag = mk('tag am lg', 'the square you land on most');
const x2Tag = mk('tag', 'almost <b>2×</b> any other square');
const appTag = mk('tag', 'your trading app');
const jail2Tag = mk('tag am', 'a jail too?');
const RUL = mk('rul', '<div class="t">3 ways into jail</div><div class="its"><div class="it"><i>▣</i>the square</div><div class="it"><i>?</i>a card</div><div class="it"><i>⚅⚅×3</i>three doubles</div></div>');
const rulIt = [...RUL.querySelectorAll('.it')];
const CRD = mk('crd', '<div class="h">CARD</div><div class="b">GO TO<br>JAIL</div><div class="k"><span></span><span></span><span></span><span></span><span></span></div>');
const g2jTag = mk('tag', 'land here → jail');
const sentTag = mk('tag am', 'sent to jail');
const outTag = mk('tag', 'everyone leaves from here');
const orTag = mk('tag am lg', 'the busiest set of streets');
const colTag = mk('tag', 'height = how often it’s landed on');
const moversTag = mk('tag am', 'the same list, for everyone');
const sendsChip = mk('chip am', 'it sends everyone to the same few');
const pctTags = OT.map(o => mk('tag gr', o.pct));
const rehookChip = mk('chip am', 'a lucky find?');
const STD = mk('std', '<div class="t">one trading app\'s users, 2018-2020:<br>each day, the stocks they bought most</div><div class="v">−4.7%</div><div class="s">over the next 20 trading days, on average</div><div class="src">Barber, Huang, Odean &amp; Schwarz, Journal of Finance, 2022</div>');
const stdV = STD.querySelector('.v'), stdS = STD.querySelector('.s');
const lossTags = OT.map(() => mk('tag', '<b style="color:#FF7A6A">▼</b>'));
const THD = mk('thd', '<div class="cols"><div class="col c0"><div class="h">out of jail</div><div class="pie"><b>⅓</b></div><div class="l">of rolls hit the<br><em>3 orange streets</em></div></div>' +
  '<div class="col c1"><div class="h">on that app</div><div class="pie"><b>⅓</b></div><div class="l">of all buying hit<br><em>10 stocks</em></div></div></div><div class="src">rolls: 37-39% (odds.py) · buying: 35% a day (Barber et al., 2022)</div>');
const thdCols = [...THD.querySelectorAll('.col')], thdPies = [...THD.querySelectorAll('.pie')];
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
  if (subChip && subChip.scrollWidth > 860) subChip.style.fontSize = (24 * 860 / subChip.scrollWidth).toFixed(1) + 'px';
}
const foot = document.getElementById('foot');
foot.textContent = "Jail: 5.89% of turns, almost 2x any square (Stewart, Scientific American 1996). Orange rolls: odds.py.\nApp users' top daily buys: -4.7% over 20 trading days (Barber et al., J. Finance 2022). Not advice.";
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.9, 0.01, 0.3), 1);
  const y = youAt(t);
  putW(youTag, proj(y[0], y[1] + 1.95, y[2]), Math.max(win(t, -1, T.jail1 - 0.2, 0.01, 0.3), win(t, T.three4b - 0.1, T.fling + 0.3, 0.2, 0.2), win(t, T.leaves + 1.0, T.fill + 0.2, 0.2, 0.3), win(t, T.feels - 0.2, T.b8 + 0.4, 0.3, 0.25), win(t, T.find10 - 0.2, DUR + 1, 0.3, 0.1)), 1);
  // "It's Jail": the jail corner
  putW(jailTag, proj(CAGE[0], 2.6, CAGE[1]), win(t, T.jail1 - 0.05, T.trading - 0.1, 0.18, 0.2), pop(t, T.jail1 - 0.05), 620, 900);
  { const p = proj(CAGE[0], 2.6, CAGE[1]); putW(x2Tag, [p[0], Math.min(900, Math.max(620, p[1])) + 74, p[2]], win(t, T.jail1 + 0.35, T.trading - 0.1, 0.18, 0.2), pop(t, T.jail1 + 0.35), 690, 980); }
  // the turn: the phone
  putW(appTag, proj(PHX, PHH + 0.6, PHZ), win(t, T.trading + 0.2, T.jail2 - 0.05, 0.18, 0.15), pop(t, T.trading + 0.2), 560, 900);
  putW(jail2Tag, proj(PHX, PHH + 0.6, PHZ), win(t, T.jail2 - 0.02, T.b4 - 0.1, 0.15, 0.2), pop(t, T.jail2 - 0.02), 560, 900);
  // the three rules
  { const o = win(t, T.rules - 0.05, T.b5 - 0.15, 0.22, 0.25); [T.sq4, T.card, T.three4b].forEach((tt, i) => { const on = t >= tt - 0.05; const cl = 'it' + (on ? ' on' : ''); if (rulIt[i].className !== cl) rulIt[i].className = cl; }); put(RUL, W / 2, 1370, o, pop(t, T.rules - 0.05)); }
  putW(g2jTag, proj(G2JP[0], 1.0, G2JP[1]), win(t, T.sq4 - 0.05, T.card + 0.1, 0.15, 0.2), pop(t, T.sq4 - 0.05), 560, 1100);
  { const o = win(t, T.card - 0.05, T.three4b + 0.1, 0.15, 0.2), f = seg(t, T.card - 0.05, T.card + 0.25); CRD.style.opacity = o.toFixed(3); if (o > 0.001) CRD.style.transform = `translate(${W / 2}px,${860}px) translate(-50%,-50%) perspective(900px) rotateY(${((1 - eo(f)) * 180).toFixed(1)}deg) scale(${pop(t, T.card - 0.05).toFixed(3)})`; }
  putW(sentTag, proj(cageSlots[1][0], 2.4, cageSlots[1][1]), win(t, T.fling + 0.5, T.leaves - 0.05, 0.15, 0.2), pop(t, T.fling + 0.5), 600, 1100);
  // everyone leaves the corner; the columns; the busiest set
  putW(outTag, proj(JAILP[0], 2.3, JAILP[1]), win(t, T.leaves, T.orange5 + 0.2, 0.18, 0.2), pop(t, T.leaves), 600, 1100);
  { const p = sqXZ(18); putW(orTag, proj(p[0], 2.9, p[1]), win(t, T.orange5 + 0.15, T.b6 + 0.1, 0.18, 0.2), pop(t, T.orange5 + 0.15), 600, 1000); }
  putW(colTag, proj(JAILP[0] + 0.3, COLMAX + 0.5, JAILP[1] - 0.3), win(t, T.colsUp + 0.5, T.b6 - 0.05, 0.2, 0.2), pop(t, T.colsUp + 0.5), 600, 1050);
  // the list sends everyone to the same few squares
  putW(moversTag, proj(PHX, PHH + 0.55, PHZ), win(t, T.movers + 0.1, T.sends - 0.1, 0.18, 0.2), pop(t, T.movers + 0.1), 560, 900);
  put(sendsChip, W / 2, 472, win(t, T.sends - 0.05, T.rehook - 0.1, 0.18, 0.2), pop(t, T.sends - 0.05));
  OT.forEach((o, k) => { const p = sqXZ(o.n); putW(pctTags[k], proj(p[0] + 0.15, 1.5 - 0.2 * k, p[1]), win(t, T.same - 0.1 + k * 0.12, T.study + 0.2, 0.15, 0.2), pop(t, T.same - 0.1 + k * 0.12), 560, 1400); });
  put(rehookChip, W / 2, 412, win(t, T.rehook + 0.05, T.b8 - 0.05, 0.18, 0.2), pop(t, T.rehook + 0.05));
  // the study: -4.7%
  { const o = win(t, T.study - 0.05, T.b9 - 0.1, 0.25, 0.3), v = seg(t, T.lost, T.percent + 0.4); stdV.style.opacity = (t > T.lost - 0.05 ? 1 : 0.0).toFixed(2); setTxt(stdV, t > T.lost - 0.05 ? '−' + (4.7 * eo(v)).toFixed(1) + '%' : '−4.7%'); stdS.style.opacity = seg(t, T.five, T.five + 0.3).toFixed(2);
    put(STD, W / 2, 1400, o, pop(t, T.study - 0.05) * (1 + 0.04 * win(t, T.five, T.five + 0.3, 0.08, 0.2))); }
  OT.forEach((o, k) => { const p = sqXZ(o.n); putW(lossTags[k], proj(p[0] + 0.1, 0.9, p[1]), win(t, T.sink + 0.25 + k * 0.08, T.b9 - 0.1, 0.15, 0.2), pop(t, T.sink + 0.25 + k * 0.08), 560, 1400); });
  // a third on both sides
  { const o = win(t, T.third1 - 0.1, T.b10 - 0.45, 0.22, 0.3), a0 = seg(t, T.third1 - 0.05, T.orange9 + 0.2), a1 = seg(t, T.third2 - 0.05, T.ten + 0.2);
    thdPies[0].style.background = `conic-gradient(#F28C1E 0 ${(0.38 * a0 * 360).toFixed(1)}deg, rgba(255,255,255,.14) 0)`; thdPies[1].style.background = `conic-gradient(#F7A600 0 ${(0.35 * a1 * 360).toFixed(1)}deg, rgba(255,255,255,.14) 0)`;
    thdCols[1].style.opacity = seg(t, T.on9 - 0.05, T.on9 + 0.3).toFixed(2); put(THD, W / 2, 1300, o, pop(t, T.third1 - 0.1)); }
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 720, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  // the tree's lights twinkle; the fire flickers; snow falls outside
  BAU.forEach((b, i) => { const tw = 0.75 + 0.35 * Math.max(0, Math.sin(t * 3.1 + i * 1.7)) + 0.3 * night; _m4.makeScale(tw, tw, tw).setPosition(TREE[0] + b[0], b[1], TREE[1] + b[2]); bau.setMatrixAt(i, _m4); }); bau.instanceMatrix.needsUpdate = true;
  starTop.rotation.y = t * 0.8; starGlow.material.opacity = 0.55 + 0.25 * Math.sin(t * 2.3) + 0.3 * night; treeGlow.material.opacity = 0.18 + 0.4 * night;
  fire.scale.set(1 + 0.12 * Math.sin(t * 13), 1 + 0.2 * Math.sin(t * 9 + 1), 1); fireGlow.material.opacity = 0.45 + 0.15 * Math.sin(t * 11) + 0.25 * night;
  SN.forEach((f, i) => { const y = ((f[1] - t * f[3]) % 6 + 6) % 6; snow.setMatrixAt(i, _m4.makeTranslation(f[0] + 0.15 * Math.sin(t * 1.3 + f[4]), y, f[2])); }); snow.instanceMatrix.needsUpdate = true;
  // squares: the ring flashes on "street"; the jail corner glows on "Jail"; GO TO JAIL on "square"; orange on "orange"
  ringGlow.forEach(([n, m]) => { const u = (n / 40) * 0.6; m.material.opacity = 0.55 * win(t, T.street - 0.25 + u, T.street + 0.05 + u, 0.1, 0.25); });
  jailGlow.material.opacity = 0.5 * Math.max(win(t, T.jail1 - 0.05, T.trading, 0.15, 0.4), win(t, T.fling + 0.4, T.fling + 1.2, 0.1, 0.4), win(t, T.corner5 - 0.1, T.orange5, 0.1, 0.3), win(t, T.jail9 - 0.05, T.orange9 + 0.2, 0.15, 0.3)) * (0.8 + 0.2 * Math.sin(t * 8));
  g2jGlow.material.opacity = 0.55 * Math.max(win(t, 0.6, T.beat2 + 0.4, 0.12, 0.3), win(t, T.sq4 - 0.05, T.card + 0.2, 0.12, 0.3));
  orGlow.forEach((m, k) => { m.material.opacity = 0.42 * Math.max(win(t, T.orange5 - 0.05 + k * 0.08, T.b6 + 0.3, 0.15, 0.4), win(t, T.orange9 - 0.1, T.on9 + 0.3, 0.15, 0.3)) * (t > T.toStock && t < T.on9 - 0.3 ? 0 : 1); });
  // the orange squares turn into stock squares, then sink and turn red
  OT.forEach((o, k) => { const st2 = t < T.toStock + k * 0.1 ? 0 : t < T.sink + k * 0.1 ? 1 : 2; if (o.top.material !== o.mats[st2]) o.top.material = o.mats[st2];
    const flip = Math.max(win(t, T.toStock + k * 0.1 - 0.08, T.toStock + k * 0.1 + 0.08, 0.08, 0.12), win(t, T.sink + k * 0.1 - 0.08, T.sink + k * 0.1 + 0.08, 0.08, 0.12));
    const dip = -0.22 * eo(seg(t, T.sink + k * 0.1, T.sink + k * 0.1 + 0.5)) * (1 - seg(t, T.b10, T.b10 + 0.8));
    o.gq.position.y = BY + 0.004 + 0.1 * flip + dip; o.gq.scale.set(1, 1, 1 - 0.0 * flip); });
  // the landing columns
  COLS.forEach(c => { const h = colAt(c, t); c.m.visible = h > 0.02; if (c.m.visible) c.m.scale.set(1, h, 1); });
  // the cage door: open from "leaves" to the third
  cage.userData.door.rotation.y = -1.9 * eio(seg(t, T.door, T.door + 0.35)) * (1 - eio(seg(t, T.b6, T.b6 + 0.4)));
  // the phone: rises on "trading"; bars drop on "jail" and lift on "movers"
  { const u = seg(t, T.phoneUp, T.phoneUp + 0.55), sc = u <= 0 ? 0.001 : back(u); phoneG.visible = u > 0; phoneG.scale.set(sc, sc, sc);
    const bd = eo(seg(t, T.bars, T.bars + 0.22)), bl = eio(seg(t, T.lift, T.lift + 0.45)); barsG.visible = bd > 0 && bl < 1; barsG.position.y = PHH / 2 + (1 - bd) * 3.0 + bl * 4.2;
    drawPhone(t); phScr.getWorldPosition(PHONE_TOP); phGlow.position.copy(PHONE_TOP).add(new THREE.Vector3(0, 0, 0.4)); phGlow.material.opacity = phoneG.visible ? 0.28 + 0.25 * win(t, T.lift, T.lift + 0.8, 0.1, 0.5) + 0.25 * win(t, T.sends, T.sends + 1.2, 0.1, 0.5) : 0; }
  // people
  for (const [g, at] of PEOPLE) { const p = at(t); g.position.set(p[0], BY + p[1] + (p[3] ? 0 : 0), p[2]); g.rotation.y = p[4]; g.rotation.z = p[3] ? -0.08 : 0.025 * Math.sin(t * 1.1 + (g.userData.ph || 0)); }
  { const y = youAt(t); youRing.position.set(y[0], BY + 0.02, y[2]); youRing.scale.setScalar(1.15 + 0.08 * Math.sin(t * 5)); youRing.material.opacity = y[1] > 0.2 ? 0.3 : 0.9;
    YOU_MAT.emissiveIntensity = 0.14 + 0.4 * night + 0.25 * win(t, T.lucky - 0.1, T.b8, 0.15, 0.4); youLight.position.set(y[0] + 0.3, 2.8, y[2] + 0.6); youLight.intensity = 14 * night + 10 * win(t, T.lucky - 0.1, T.b8, 0.15, 0.4); }
  // dice
  dice.forEach((m, k) => { const d = diceAt(k, t); if (!d || d[6] < 0.01) { m.visible = false; return; } m.visible = true; m.position.set(d[0], d[1], d[2]); m.rotation.set(d[3], d[4], d[5]); m.scale.setScalar(d[6]); });
  // pawns
  PW.forEach((p, i) => { const tau = t - p.t1; if (tau < 0) { pawns.setMatrixAt(i, _m4.makeScale(0, 0, 0)); return; }
    const u = c01(tau / p.d), x = lerp(p.from[0], p.s.x, eo(u)), z = lerp(p.from[2], p.s.z, eo(u)), base = BY + 0.006 + (t > T.sink ? -0.22 * eo(seg(t, T.sink, T.sink + 0.5)) * (1 - seg(t, T.b10, T.b10 + 0.8)) : 0);
    const y = u < 1 ? lerp(p.from[1], base, u) + (p.wave === 0 ? 4 * 0.9 * u * (1 - u) : 2.2 * u * (1 - u)) : base;
    const tilt = t > T.sink ? 0.35 * eo(seg(t, T.sink + 0.1, T.sink + 0.6)) * (1 - seg(t, T.b10, T.b10 + 0.8)) : 0;
    _p.set(x, y, z); _e.set(tilt * Math.cos(p.ph), 0, tilt * Math.sin(p.ph)); _q.setFromEuler(_e); const sc = u < 1 ? 0.6 + 0.4 * u : 1; _s.set(sc, sc, sc); pawns.setMatrixAt(i, _m4.compose(_p, _q, _s)); });
  pawns.instanceMatrix.needsUpdate = true;
  // the 36 rolls out of jail
  ARCS.forEach(a => { const u = seg(t, a.t0, a.t0 + 0.45), out = 1 - seg(t, T.on9 + 0.2, T.on9 + 0.6); a.m.visible = u > 0 && out > 0; if (!a.m.visible) return; a.m.geometry.setDrawRange(0, Math.max(30, Math.floor(a.n * eo(u) / 30) * 30)); a.m.material.opacity = (a.hit ? 1 : 0.55) * out * (a.hit ? 1 : 1 - 0.5 * seg(t, T.orange9 - 0.2, T.orange9 + 0.3)); });
  // sparkles on "lucky find"
  { const y = youAt(t), o = win(t, T.lucky - 0.15, T.b8 + 0.2, 0.15, 0.3); sparks.forEach((sp, i) => { const a = t * 2.2 + i * 1.26, r = 0.55 + 0.1 * Math.sin(t * 3 + i); sp.position.set(y[0] + Math.cos(a) * r, BY + 1.1 + 0.4 * Math.sin(a * 1.3 + i), y[2] + Math.sin(a) * r); sp.material.opacity = o * (0.5 + 0.5 * Math.sin(t * 9 + i * 2)); sp.scale.setScalar(0.5 + 0.3 * Math.sin(t * 7 + i)); }); }

  setCamera(t);
  dome.position.copy(camera.position); stars.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(150, Math.max(18, camD * 0.95));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 340, camTg.y + sd[1] * 340, camTg.z + sd[2] * 340);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[-RX - 0.3, RX + 0.3, RZ - 0.4, RZ + 0.4, 0, WH + 0.3, 'back wall'], [-RX - 0.4, -RX + 0.4, RZ, RZ + 10.5, 0, WH + 0.3, 'left wall'], [TREE[0] - 1.8, TREE[0] + 1.8, TREE[1] - 1.8, TREE[1] + 1.8, 0, 6.2, 'tree'],
    [FPX - 1.7, FPX + 1.7, RZ, RZ + 1.2, 0, 2.5, 'fireplace'], [7.6, 9.2, -5.9, -2.5, 0, 1.3, 'sofa'], [CAGE[0] - 0.65, CAGE[0] + 0.65, CAGE[1] - 0.65, CAGE[1] + 0.65, 0, 2.05, 'cage']];
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    const bx = boxes.slice(); if (t >= T.phoneUp) bx.push([PHX - 1.1, PHX + 1.1, PHZ - 0.9, PHZ + 0.5, 0, PHH + 0.2, 'phone']);
    for (const [, at] of PEOPLE) { const p = at(t); bx.push([p[0] - 0.4, p[0] + 0.4, p[2] - 0.4, p[2] + 0.4, 0, 1.8, 'person']); }
    for (const [x0, x1, z0, z1, y0, y1, nm] of bx) if (c.x > x0 - 0.5 && c.x < x1 + 0.5 && c.z > z0 - 0.5 && c.z < z1 + 0.5 && c.y > y0 - 0.5 && c.y < y1 + 0.5) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N',
  hops: [...YOU_SEG, ...DAD_SEG, ...KID_SEG, ...MUM_SEG.slice(0, 3)].filter(s => s.h >= 0.3 && s.h < 1).map(s => r3(s.b)).filter(x => x > 0).sort((a, b) => a - b),
  flings: [r3(T.beat2), r3(T.fling)], lands: [r3(T.kidIn), r3(T.fling + 0.55)],
  pawns: PW.map(p => r3(p.t1 + p.d)).sort((a, b) => a - b),
  sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['900 110px Figtree', '900 120px Figtree', '900 64px Figtree', '900 66px Figtree', '900 80px Figtree', '800 30px Inter', '800 46px Inter', '800 34px Inter', '800 40px JBM', '900 110px JBM', '700 28px Inter', '600 26px Inter', '700 24px JBM', '900 64px JBM', '800 40px Inter', '600 28px Inter', '700 22px Inter', '700 21px Inter', '900 80px Fraunces', '700 38px Figtree', '800 28px Figtree', '900 40px JBM', '900 92px JBM', '700 26px Inter', '500 18px Inter', '900 54px JBM', '500 17px Inter', '900 34px Figtree', '900 50px Figtree'].map(f => document.fonts.load(f)))).then(() => { drawBoard(); drawTiles(); fitHook(); renderAt(0); window.__ready = true; });
