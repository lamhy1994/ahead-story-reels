// Nobody Moved (episode 48, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a waiting room, roofless like a doll's house, five people on a row of chairs, a vent in the back wall.
// Smoke is already puffing out of the vent on frame 0; nobody moves. It changes meaning, not place: at the turn the screen on the wall
// shows your trade going down, and the people in the room become the group chat (their bubbles: relax, it's fine). The study plays out in
// the same room (alone you stand up; with two calm strangers you sit), everyone's eyes go to everyone else, and in the end you stand up first.
import * as THREE from 'three';
import { SKIN, rng, GB, person, bushTree, house } from './kit.js';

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
const R = rng(20261248);
const OPEN = Object.assign({ words: 'whatif', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                     // the second event: a big puff, and the two people beside you glance up and shrug
  smoke1: wt(1, 'smoke') - 0.05, room1: wt(1, 'room') - 0.05, nobody: wt(1, 'nobody') - 0.05, moved: wt(1, 'moved') - 0.05, would: wt(1, 'Would') - 0.05, you1: wt(1, 'you') - 0.05,
  turn: S(2) - 0.05, answer: wt(2, 'answer') - 0.05, trade2: wt(2, 'trade') - 0.05,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, study: wt(4, 'study') - 0.05, smoke4: wt(4, 'smoke') - 0.05, puffed: wt(4, 'puffed') - 0.05, waiting: wt(4, 'waiting') - 0.05,
  b5: S(5) - 0.05, alone: wt(5, 'Alone') - 0.05, three5: wt(5, 'three') - 0.05, four5: wt(5, 'four') - 0.05, reported5: wt(5, 'reported') - 0.05,
  b6: S(6) - 0.05, two6: wt(6, 'two') - 0.05, calm6: wt(6, 'calm') - 0.05, strangers6: wt(6, 'strangers') - 0.05, one6: wt(6, 'one') - 0.05, ten6: wt(6, 'ten') - 0.05,
  b7: S(7) - 0.05, rest: wt(7, 'rest') - 0.05, sat: wt(7, 'sat') - 0.05, smoke7: wt(7, 'smoke') - 0.05,
  b8: S(8) - 0.05, trade8: wt(8, 'trade') - 0.05, drops: wt(8, 'drops') - 0.05, group: wt(8, 'group') - 0.05, chat: wt(8, 'chat') - 0.05, calm8: wt(8, 'calm') - 0.05, so8: wt(8, 'so') - 0.05, too8: wt(8, 'too') - 0.05,
  rehook: S(9) - 0.05, calm9: wt(9, 'calm') - 0.05, crowd: wt(9, 'crowd') - 0.05, proof: wt(9, 'proof') - 0.05,
  b10: S(10) - 0.05, isnt: wt(10, "isn't") - 0.05, everyone1: wt(10, 'Everyone') - 0.05, reading: wt(10, 'reading') - 0.05, everyone2: wt(10, 'everyone', 1) - 0.05,
  b11: S(11) - 0.05, three11: wt(11, 'Three') - 0.05, together: wt(11, 'together') - 0.05, should: wt(11, 'should') - 0.05, almost: wt(11, 'almost') - 0.05, time11: wt(11, 'time') - 0.05,
  b12: S(12) - 0.05, groups12: wt(12, 'groups') - 0.05, never: wt(12, 'never') - 0.05, did12: wt(12, 'did') - 0.05,
  b13: S(13) - 0.05, two13: wt(13, 'Two') - 0.05, faces: wt(13, 'faces') - 0.05, kept: wt(13, 'kept') - 0.05, smoke13: wt(13, 'smoke') - 0.05,
  b14: S(14) - 0.05, two14: wt(14, 'Two') - 0.05, messages: wt(14, 'messages') - 0.05, keep: wt(14, 'keep') - 0.05, trade14: wt(14, 'trade') - 0.05,
  b15: S(15) - 0.05, maybe1: wt(15, 'Maybe', 0) - 0.05, calm15: wt(15, 'calm') - 0.05, maybe2: wt(15, 'Maybe', 1) - 0.05, waiting15: wt(15, 'waiting') - 0.05, someone: wt(15, 'someone') - 0.05, move: wt(15, 'move') - 0.05, first: wt(15, 'first') - 0.05,
  end: E(15),
};
T.use = T.end + 0.3;
T.standUp = T.move - 0.15;                                                        // in the end, you are the one who stands up first
T.alone1 = T.reported5 - 0.1;                                                     // alone, you stand up to report it
// the four strangers' chat bubbles (the group chat) and yours
const BUB_T = [T.chat + 0.05, T.chat + 0.32, T.stays = wt(8, 'stays') - 0.05, T.calm8 + 0.15];
// the groups of three: eight cells; three of them report (they light up on "never ... did": the other five stay in the smoke)
const CELL_ON = [1, 4, 6];
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 160, 900);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.3, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 900; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.3, 0xE6F0FF, 0xD2AE7C, 1.85, 0, 0, 32, 56, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xA9D2F0, 0xFFE2B0, 0xF6DDB0, 0xFFE0A8, 3.2, 0xEFE6CC, 0xC9A26A, 1.75, 0, 0.05, 40, 40, 0xFFE8B0, 42),
  SUNSET: P(0x3A4A8A, 0xE0907A, 0xFFB880, 0xF0AE8A, 0xFFA870, 2.8, 0xF2D2BC, 0xB08060, 1.6, 0.05, 0.3, 52, 18, 0xFFB060, 50),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.7, 0x6A72C0, 0x4A3A50, 1.4, 0.65, 0.85, 60, 30, 0xFFF4D6, 30),
};
// one long afternoon in the waiting room: bright when the smoke starts, golden by the rehook, sunset by the end, dusk on the last card
const SKY = [[0, 'DAY'], [T.b8, 'DAY'], [T.rehook + 1.0, 'GOLDEN'], [T.b12, 'GOLDEN'], [T.b13 + 1.2, 'SUNSET'], [T.maybe2, 'SUNSET'], [T.end + 1.2, 'DUSK'], [DUR + 1, 'DUSK']];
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

// ───────────────────────── outside: the garden, the street, the houses round about
const lawn = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x86C25E })); lawn.position.y = -0.04; lawn.receiveShadow = true; scene.add(lawn);
const out = new GB();
out.box(160, 0.03, 5.5, 0x6E7178, 0, -0.02, 11.5); out.box(160, 0.05, 1.6, 0xD8D2C4, 0, 0.0, 8.0); out.box(160, 0.05, 1.6, 0xD8D2C4, 0, 0.0, 15.0);
for (let x = -78; x < 80; x += 6) out.box(2.4, 0.035, 0.22, 0xF4F0E4, x, 0.0, 11.5);
out.box(2.2, 0.04, 4.6, 0xD8D2C4, 5.6, 0.0, 4.6);                                                       // the path to the door
for (let i = 0; i < 70; i++) { const x = (R() - 0.5) * 50, z = -12 + R() * 18; if (Math.abs(x) < 5.4 && z > -4.6 && z < 3.6) continue; out.cone(0.12 + R() * 0.1, 0.35, 4, R() < 0.5 ? 0x6FAE4A : 0x9CD06E, x, 0.12, z); }
for (let i = 0; i < 26; i++) { const x = (R() - 0.5) * 18, z = -10.5 + R() * 5; out.ball(0.09, 0, [0xFFFFFF, 0xFFE24A, 0xF7A0C0][i % 3], x, 0.06, z); }
scene.add(out.mesh());
const NEIGH = [[-15, -2, 0xB8644A, 0x5A5E6C], [15, -2, 0xE2C9A0, 0x6B4A3A], [-15, 20, 0xC98A5E, 0x4F5566], [15, 20, 0x9FB4C8, 0x5A5E6C], [-31, -2, 0xD8B08A, 0x6B4A3A], [31, -2, 0xBFA58A, 0x4F5566]];
const neighWin = [];
for (const [x, z, col, roof] of NEIGH) { const m = house(8, 4.6, 7, { color: col, roof, rand: R, front: z > 10 ? -1 : 1 }); m.position.set(x, 0, z); scene.add(m); for (const w of m.userData.win) neighWin.push([x + w[0], w[1], z + w[2]]); }
const TREES = [[-7.5, -8.5, 5.8], [7.5, -8.0, 6.2], [-8.6, 5.0, 5.2], [9.2, 5.5, 5.6], [-22, -7, 6.4], [22, -7, 6.0], [-24, 8, 5.8], [24, 8, 6.2]];
for (const [x, z, h] of TREES) { const m = bushTree(h, R); m.position.set(x, 0, z); m.rotation.y = R() * 6.28; scene.add(m); }
const nwM = new THREE.MeshBasicMaterial({ color: 0xFFC46A, transparent: true, opacity: 0, toneMapped: false });
{ const g = new GB(); for (const [x, y, z] of neighWin) g.box(0.5, 0.8, 0.04, 0xFFFFFF, x, y, z); scene.add(new THREE.Mesh(g.geo(), nwM)); }

// ───────────────────────── the waiting room (no ceiling: a doll's house; the front, +z, is open)
const RX0 = -3.7, RX1 = 3.7, RZ0 = -3.0, RZ1 = 2.6, WH = 3.0, WT = 0.24;
const WALL = 0x8FB3C4, WALL2 = 0x7EA2B4, TRIM = 0xF4F1EA;
const room = new GB();
for (let i = 0; i < 19; i++) for (let j = 0; j < 14; j++) room.box(0.4 - 0.014, 0.08, 0.4 - 0.014, (i + j) % 2 ? 0xD8D0C0 : 0xC9C0AE, RX0 + (i + 0.5) * 0.39, 0.0, RZ0 + (j + 0.5) * 0.4);   // floor tiles
room.box(7.9, 0.5, 6.1, 0xD9CFBF, 0, -0.26, -0.2);                                                    // the base of the building
const BZ = RZ0 - WT / 2;
room.box(7.4 + 2 * WT, WH, WT, WALL, 0, WH / 2, BZ);                                                    // back wall
room.box(7.4 + 2 * WT, 0.12, WT + 0.08, TRIM, 0, WH, BZ); room.box(7.4, 0.14, 0.05, 0xFFFFFF, 0, 0.07, RZ0 + 0.025);   // top trim, skirting
room.box(7.4, 0.06, 0.04, 0x6F93A4, 0, 1.0, RZ0 + 0.02);                                                // a dado rail
const LX = RX0 - WT / 2; room.box(WT, WH, 5.6 + WT, WALL2, LX, WH / 2, (RZ0 + RZ1) / 2 - WT / 2); room.box(WT + 0.08, 0.12, 5.7 + WT, TRIM, LX, WH, (RZ0 + RZ1) / 2 - WT / 2);
// right wall with a door (z -0.1 .. 1.1) to the office: that is where you would go to report the smoke
const RXW = RX1 + WT / 2, DZ0 = -0.1, DZ1 = 1.1, DH = 2.2;
room.box(WT, WH, DZ0 - RZ0 + WT, WALL2, RXW, WH / 2, (RZ0 - WT + DZ0) / 2); room.box(WT, WH, RZ1 - DZ1, WALL2, RXW, WH / 2, (DZ1 + RZ1) / 2); room.box(WT, WH - DH, DZ1 - DZ0, WALL2, RXW, (WH + DH) / 2, (DZ0 + DZ1) / 2);
room.box(WT + 0.08, 0.12, 5.7 + WT, TRIM, RXW, WH, (RZ0 + RZ1) / 2 - WT / 2);
room.box(0.1, DH + 0.1, 0.08, TRIM, RX1 - 0.02, DH / 2, DZ0 - 0.02); room.box(0.1, DH + 0.1, 0.08, TRIM, RX1 - 0.02, DH / 2, DZ1 + 0.02); room.box(0.1, 0.1, DZ1 - DZ0 + 0.2, TRIM, RX1 - 0.02, DH + 0.03, (DZ0 + DZ1) / 2);
room.box(0.08, DH - 0.04, DZ1 - DZ0 - 0.04, 0x3B6FB8, RX1 + 0.02, DH / 2, (DZ0 + DZ1) / 2); room.ball(0.05, 0, 0xF2C14E, RX1 - 0.06, 1.05, DZ0 + 0.18);   // the door, its handle
// the vent high in the back wall, over the left end of the chairs: where the smoke comes from
const VENT = [-2.65, 2.42, RZ0 + 0.06];
room.box(0.78, 0.46, 0.06, 0xE8EAEE, VENT[0], VENT[1], RZ0 + 0.03); room.box(0.66, 0.34, 0.07, 0x3A3F4A, VENT[0], VENT[1], RZ0 + 0.035);
for (let k = 0; k < 5; k++) room.box(0.64, 0.035, 0.08, 0xCDD2DA, VENT[0], VENT[1] - 0.13 + k * 0.065, RZ0 + 0.05);
// the row of linked seats along the back wall (they face +z), a coffee table with magazines, a water cooler, a plant, a clock, a poster
const SEAT_X = [-2.6, -1.3, 0, 1.3, 2.6], SEAT_Z = -2.42, SEAT_Y = -0.36, SHELL = 0x2F5D6B;
room.box(6.4, 0.08, 0.1, 0x8A9099, 0, 0.3, SEAT_Z - 0.05);
for (const x of [-2.95, 2.95]) { room.box(0.08, 0.3, 0.5, 0x8A9099, x, 0.15, SEAT_Z); room.box(0.5, 0.04, 0.08, 0x8A9099, x, 0.02, SEAT_Z); }
for (const x of SEAT_X) { room.box(0.92, 0.08, 0.62, SHELL, x, 0.47, SEAT_Z + 0.05); room.box(0.92, 0.66, 0.08, SHELL, x, 0.83, SEAT_Z - 0.27); room.box(0.08, 0.2, 0.5, 0x8A9099, x - 0.5, 0.58, SEAT_Z + 0.02); }
room.box(0.08, 0.2, 0.5, 0x8A9099, 3.1, 0.58, SEAT_Z + 0.02);
room.box(2.4, 0.06, 0.8, 0xB98A5A, 0.0, 0.42, -0.95); for (const x of [-1.1, 1.1]) for (const z of [-1.25, -0.65]) room.box(0.06, 0.4, 0.06, 0x5E6672, x, 0.2, z);
for (const [x, z, c, r] of [[-0.7, -1.05, 0xD94F3A, 0.2], [-0.45, -0.85, 0xF2B134, -0.15], [0.55, -0.95, 0x3B6FB8, 0.35], [0.85, -1.1, 0x4C9A62, -0.3]]) room.box(0.36, 0.02, 0.48, c, x, 0.46, z, 0, r, 0);
room.cyl(0.24, 0.24, 1.0, 10, 0xE8EAEE, 3.15, 0.5, -2.55); room.cyl(0.2, 0.17, 0.42, 10, 0x8FC6E8, 3.15, 1.22, -2.55); room.box(0.12, 0.1, 0.12, 0x3A3F4A, 3.15, 0.86, -2.33);   // water cooler
room.cyl(0.26, 0.2, 0.46, 8, 0xE8E2D6, -3.3, 0.23, -2.6); for (let i = 0; i < 8; i++) room.cone(0.1, 0.9 + R() * 0.5, 4, i % 2 ? 0x3F8F57 : 0x4C9A62, -3.3 + (R() - 0.5) * 0.28, 0.9, -2.6 + (R() - 0.5) * 0.28, (R() - 0.5) * 0.4, 0, (R() - 0.5) * 0.4);
room.box(0.06, 1.1, 0.8, 0x2A2E36, RX0 + 0.04, 1.75, 0.6); room.box(0.07, 0.96, 0.66, 0xF2B134, RX0 + 0.06, 1.75, 0.6); room.box(0.075, 0.3, 0.5, 0xFFFDF5, RX0 + 0.065, 1.9, 0.6);   // a poster on the left wall
room.box(0.75, 0.04, 2.0, 0xB98A5A, RX0 + 0.42, 0.75, -0.6); for (const z of [-1.5, 0.3]) room.box(0.06, 0.73, 0.06, 0x5E6672, RX0 + 0.42, 0.37, z);   // a side table with leaflets
for (let k = 0; k < 5; k++) room.box(0.3, 0.02, 0.22, [0xFFFDF5, 0x8FC6E8, 0xF7A0C0, 0xFFE24A, 0xFFFDF5][k], RX0 + 0.42, 0.78, -1.3 + k * 0.32);
const roomMesh = room.mesh(); scene.add(roomMesh);
const roomLight = new THREE.PointLight(0xFFD9A0, 0, 16, 1.1); roomLight.position.set(0.2, 3.8, -0.8); scene.add(roomLight);
// the clock on the back wall (its hand moves on)
const CK = [3.02, 2.45, RZ0 + 0.06], CKR = 0.3;
{ const b = new GB(); b.cyl(CKR + 0.05, CKR + 0.05, 0.08, 32, 0x2A2E36, 0, 0, 0, Math.PI / 2, 0, 0); b.cyl(CKR, CKR, 0.09, 32, 0xFBF8F0, 0, 0, 0.005, Math.PI / 2, 0, 0);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; b.box(i % 3 ? 0.022 : 0.04, i % 3 ? 0.05 : 0.09, 0.02, 0x2A2E36, Math.sin(a) * CKR * 0.82, Math.cos(a) * CKR * 0.82, 0.055, 0, 0, -a); }
  const m = b.mesh(); m.position.set(...CK); scene.add(m); }
const minH = (() => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(0.03, CKR * 0.85, 0.015), new THREE.MeshBasicMaterial({ color: 0x1C1E24 })); m.position.y = CKR * 0.36; g.add(m); g.position.set(CK[0], CK[1], CK[2] + 0.075); scene.add(g); return g; })();
const hourH = (() => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(0.045, CKR * 0.55, 0.015), new THREE.MeshBasicMaterial({ color: 0x1C1E24 })); m.position.y = CKR * 0.23; g.add(m); g.position.set(CK[0], CK[1], CK[2] + 0.065); scene.add(g); return g; })();

// ───────────────────────── the screen on the back wall: a waiting-room screen until the turn, then your trade going down
const TVW = 2.2, TVH = 1.18, TV = [1.15, 2.2, RZ0 + 0.07];
{ const b = new GB(); b.box(TVW + 0.12, TVH + 0.12, 0.08, 0x1C1E24, TV[0], TV[1], RZ0 + 0.04); scene.add(b.mesh()); }
const tvCv = document.createElement('canvas'); tvCv.width = 512; tvCv.height = 272; const tvG = tvCv.getContext('2d');
const tvTex = new THREE.CanvasTexture(tvCv); tvTex.colorSpace = THREE.SRGBColorSpace;
const tvM = new THREE.MeshBasicMaterial({ map: tvTex, toneMapped: false });
const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(TVW, TVH), tvM); tvScreen.position.set(TV[0], TV[1], TV[2] + 0.02); scene.add(tvScreen);
const tvGlow = new THREE.PointLight(0xFF6A5A, 0, 7, 1.3); tvGlow.position.set(TV[0], TV[1] - 0.2, TV[2] + 1.2); scene.add(tvGlow);
// the price line: 44 steps, mostly down; it reaches step k at time PRICE_T[k]
const PRICE = []; { const rr = rng(48); let v = 0.18; for (let k = 0; k < 44; k++) { PRICE.push(v); v += (k < 4 ? 0.02 : 0.034) + (rr() - 0.5) * 0.09 + (k === 22 ? 0.12 : 0) + (k === 23 ? 0.08 : 0); } }
{ const lo = Math.min(...PRICE), hi = Math.max(...PRICE); for (let k = 0; k < PRICE.length; k++) PRICE[k] = (PRICE[k] - lo) / (hi - lo); }
const PRICE_T = PRICE.map((_, k) => k < 18 ? lerp(T.answer - 0.1, T.answer + 0.75, k / 17) : k < 22 ? lerp(T.answer + 0.75, T.drops - 0.1, (k - 17) / 4) : lerp(T.drops, DUR - 0.5, (k - 22) / 21));
let tvKey = '';
function drawTV(t) {
  const mode = t < T.answer ? 0 : 1, n = PRICE_T.filter(x => x <= t).length, key = mode + ':' + n;
  if (key === tvKey) return; tvKey = key; const g = tvG;
  if (mode === 0) {
    const gr = g.createLinearGradient(0, 0, 0, 272); gr.addColorStop(0, '#2E6A8E'); gr.addColorStop(1, '#1E4A66'); g.fillStyle = gr; g.fillRect(0, 0, 512, 272);
    g.fillStyle = 'rgba(255,255,255,0.85)'; g.font = '700 30px Inter, sans-serif'; g.textAlign = 'center'; g.fillText('PLEASE WAIT', 256, 92);
    g.fillStyle = '#FFE1A0'; g.font = '800 96px JBM, monospace'; g.fillText('24', 256, 200); g.fillStyle = 'rgba(255,255,255,0.6)'; g.font = '600 22px Inter, sans-serif'; g.fillText('NOW SERVING', 256, 244);
  } else {
    g.fillStyle = '#0E1220'; g.fillRect(0, 0, 512, 272);
    g.strokeStyle = 'rgba(255,255,255,0.1)'; g.lineWidth = 2; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(16, k * 68); g.lineTo(496, k * 68); g.stroke(); }
    const pts = PRICE.slice(0, Math.max(2, n)).map((v, k) => [24 + k * (464 / 43), 62 + v * 186]);
    g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = '#FF5A4E'; g.lineWidth = 9; g.shadowColor = 'rgba(255,90,78,0.9)'; g.shadowBlur = 16;
    g.beginPath(); pts.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.shadowBlur = 0;
    const [lx, ly] = pts[pts.length - 1]; g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(lx, ly, 9, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#FF8A80'; g.font = '800 30px Inter, sans-serif'; g.textAlign = 'left'; g.fillText('YOUR TRADE', 24, 40);
  }
  tvTex.needsUpdate = true;
}

// ───────────────────────── people: four strangers and you, on the row of seats
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0xC98A3C, 0x9A9FA6];
const FWD = -Math.PI / 2;                                                       // rotation.y that faces +z (the models face +x)
function seated(o, x, extra) { const g = new THREE.Group(), p = person(o); g.add(p); if (extra) { const b = new GB(); extra(b); g.add(b.mesh()); } g.position.set(x, SEAT_Y, SEAT_Z + 0.02); g.rotation.y = FWD; scene.add(g); g.userData.p = p; return g; }
const C = seated({ robe: 0x5E6B7A, skin: SKIN[0], short: HAIR[5], paper: true }, SEAT_X[0]);                                          // reading the paper
const A = seated({ robe: 0xD94F70, skin: SKIN[2], hair: HAIR[1] }, SEAT_X[1], b => { b.box(0.05, 0.36, 0.28, 0x3B6FB8, 0.4, 0.98, 0.0, 0, 0, -0.35); b.box(0.055, 0.2, 0.2, 0xFFE24A, 0.42, 1.0, 0.0, 0, 0, -0.35); });   // a magazine
const B = seated({ robe: 0x3B4A9A, skin: SKIN[4], short: HAIR[0], shirt: 0xFFFDF5, tie: 0xC8423A }, SEAT_X[3], b => { b.box(0.06, 0.32, 0.2, 0x8A5A34, 0.38, 0.86, 0.0, 0, 0, -0.2); });   // a folder on his knee
const D = seated({ robe: 0x4C9A62, skin: SKIN[1], short: HAIR[3] }, SEAT_X[4], b => { b.cyl(0.08, 0.07, 0.18, 8, 0xFFFDF5, 0.38, 0.95, 0.06); b.cyl(0.082, 0.082, 0.04, 8, 0x8A5A34, 0.38, 1.04, 0.06); });   // a coffee
const STR = [C, A, B, D];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.14 });
const youG = seated({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }, SEAT_X[2], b => { b.box(0.03, 0.04, 0.34, 0xFFFDF5, 0.42, 0.72, 0.0); b.box(0.04, 0.05, 0.12, 0x8A8F96, 0.42, 0.75, 0.0); });   // a form on a clipboard
youG.userData.p.material = YOU_MAT;
const phone = new THREE.Group(); { const b = new GB(); b.box(0.05, 0.3, 0.17, 0x22262E, 0, 0, 0); phone.add(b.mesh()); }
const phoneScr = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.25, 0.13), new THREE.MeshBasicMaterial({ color: 0xFF5A4E, toneMapped: false })); phoneScr.position.x = 0.03; phone.add(phoneScr);
phone.position.set(0.47, 1.06, 0.06); phone.rotation.z = -0.35; youG.add(phone);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.66, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 6, 1.3); scene.add(youLight);
// head positions (for labels, bubbles and the lines of who looks at whom)
const headOf = g => [g.position.x, g.position.y + 1.43 + 0.02, g.position.z];

// ───────────────────────── the smoke: puffs out of the vent that drift into a layer under the top of the walls; the layer thickens downward
const PB = []; const RS = rng(4848);
function addPuffs(t0, t1, rate) { for (let t = t0; t < t1; t += 1 / rate) PB.push(t + RS() * 0.8 / rate); }
addPuffs(-6.0, T.beat2, 4.2); for (let k = 0; k < 22; k++) PB.push(T.beat2 + k * 0.016);         // beat 2: a big puff
addPuffs(T.beat2 + 0.4, T.puffed, 4.2); for (let k = 0; k < 12; k++) PB.push(T.puffed + k * 0.02); // "puffed"
addPuffs(T.puffed + 0.3, T.sat, 4.6); for (let k = 0; k < 18; k++) PB.push(T.sat - 0.1 + k * 0.02); // "the rest sat in the smoke"
addPuffs(T.sat + 0.4, DUR + 0.5, 4.2);
PB.sort((a, b) => a - b);
const TVX0 = TV[0] - TVW / 2 - 0.45, TVX1 = TV[0] + TVW / 2 + 0.45;
const PUFF = PB.map(tb => { const sp = c01((tb + 6) / 20); const lx = Math.max(RX0 + 0.45, Math.min(RX1 - 0.5, VENT[0] + 0.4 + (RS() - 0.3) * lerp(2.4, 8.0, sp)));
  return { tb, jx: 0.1 + RS() * 0.45, jz: 0.45 + RS() * 0.4, jy: (RS() - 0.4) * 0.25, lx, lz: RZ0 + 0.35 + RS() * lerp(1.0, 3.0, sp), u: RS(), r: 0.3 + RS() * 0.28, ph: RS() * 6.28,
    tv: lx > TVX0 && lx < TVX1, life: 11 + RS() * 5 }; });
const puffG = new THREE.IcosahedronGeometry(1, 1);
const puffM = new THREE.MeshLambertMaterial({ color: 0xDCDFE5, transparent: true, opacity: 0.36, depthWrite: false, flatShading: true });
const puffs = new THREE.InstancedMesh(puffG, puffM, PUFF.length); puffs.frustumCulled = false; puffs.renderOrder = 2; scene.add(puffs);
const _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler(), _c = new THREE.Color();
const layerTop = 2.92;
const botAt = t => 2.5 - 0.22 * sm(-1, 9, t) - 0.25 * sm(T.rest - 0.3, T.smoke7 + 1.2, t) - 0.08 * sm(T.b8, T.b13, t);   // how far down the smoke reaches (heads are at 1.1-1.4)
function drawSmoke(t) {
  const bot = botAt(t);
  PUFF.forEach((q, i) => {
    const a = t - q.tb; if (a <= 0 || a > q.life) { puffs.setMatrixAt(i, _m4.makeScale(0, 0, 0)); return; }
    const f = 1 - Math.exp(-a / 0.5), jx = VENT[0] + q.jx * 1.7 * f, jz = VENT[2] + 0.1 + q.jz * 1.2 * f, jy = VENT[1] + q.jy * f + 0.12 * f;
    let ly = layerTop - q.u * (layerTop - bot); if (q.tv) ly = Math.max(ly, 2.86 + 0.1 * q.u);
    const w = 1 - Math.exp(-Math.max(0, a - 0.5) / 2.4);
    const x = lerp(jx, q.lx, w) + 0.08 * Math.sin(t * 0.7 + q.ph), z = lerp(jz, q.lz, w) + 0.06 * Math.cos(t * 0.6 + q.ph), y = lerp(jy, ly, w) + 0.05 * Math.sin(t * 0.9 + q.ph * 2);
    const r = q.r * (0.22 + 0.78 * (1 - Math.exp(-a / 1.1))) * c01(a / 0.12) * c01((q.life - a) / 2.5) * (q.tv ? 0.75 : 1);
    _p.set(x, y, z); _q.setFromEuler(_e.set(q.ph, q.ph * 1.3 + t * 0.1, 0)); _s.set(r * 1.3, r * 0.8, r * 1.1); puffs.setMatrixAt(i, _m4.compose(_p, _q, _s));
  });
  puffs.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── camera path (spherical keys around a target; dn puts the subject below the middle of the frame, under the captions)
const YH = headOf(youG), AH = [SEAT_X[1], 1.09, SEAT_Z], BH = [SEAT_X[3], 1.09, SEAT_Z];
const CAM = [
  { t: 0, tg: [-0.2, 1.4, -1.8], d: 16.5, az: 9, el: 9, dn: 3.4 },                                     // frame 0: the whole room in daylight, five people seated, smoke out of the vent
  { t: 1.35, tg: [-0.9, 1.5, -2.1], d: 12.6, az: 10, el: 9, dn: 2.8, mv: 1 },                          // closer, towards the vent
  { t: T.beat2 + 0.45, tg: [-1.5, 1.55, -2.3], d: 10.4, az: 8, el: 12, dn: 2.4, mv: 3 },                 // beat 2: a big puff; the two beside you glance up and shrug
  { t: T.nobody - 0.05, tg: [-1.1, 1.35, -2.3], d: 10.2, az: 6, el: 12, dn: 2.4 },
  { t: T.moved + 0.3, tg: [0.2, 1.1, -2.3], d: 10.4, az: 3, el: 10, dn: 2.6, mv: 3 },                    // "nobody moved?": the row of calm people
  { t: T.would - 0.05, tg: [0.1, 1.1, -2.3], d: 9.8, az: 2, el: 10, dn: 2.6 },
  { t: T.you1 + 0.3, tg: [0, 1.05, -2.35], d: 6.6, az: -2, el: 8, dn: 2.4, mv: 3 },                      // "would you?": you
  { t: T.turn, tg: [0, 1.05, -2.35], d: 6.3, az: -3, el: 8, dn: 2.4 },
  { t: T.answer + 0.35, tg: [TV[0], 1.75, -2.6], d: 7.8, az: 0, el: 4, dn: 1.5, mv: 3 },                // the turn: the screen over the seats shows your trade going down
  { t: T.why - 0.1, tg: [TV[0], 1.7, -2.6], d: 7.4, az: -1, el: 4, dn: 1.5 },
  { t: T.why + 0.55, tg: [0, 1.1, -1.4], d: 17, az: 7, el: 24, dn: 6.4, mv: 1 },                         // "here's why": back out over the room; the study's board above it
  { t: T.puffed - 0.25, tg: [-0.4, 1.2, -1.6], d: 15.5, az: 8, el: 22, dn: 6.2 },
  { t: T.puffed + 0.35, tg: [-1.8, 1.7, -2.4], d: 10.5, az: 12, el: 14, dn: 5.0, mv: 3 },               // "puffed": the vent
  { t: T.b5 - 0.05, tg: [-1.6, 1.6, -2.3], d: 10.2, az: 10, el: 14, dn: 5.0 },
  { t: T.alone + 0.4, tg: [0.2, 1.1, -1.8], d: 14.5, az: 6, el: 16, dn: 7.4, mv: 3 },                    // "alone": the others are gone
  { t: T.reported5 - 0.1, tg: [0.2, 1.1, -1.8], d: 13.8, az: 5, el: 16, dn: 7.4 },
  { t: T.reported5 + 0.35, tg: [0.1, 1.3, -2.0], d: 11.5, az: 3, el: 11, dn: 7.0, mv: 3 },               // you stand up to report it
  { t: T.b6 + 0.1, tg: [0.1, 1.2, -2.1], d: 11.3, az: 3, el: 11, dn: 7.0 },
  { t: T.calm6 + 0.3, tg: [0, 1.1, -2.3], d: 10.8, az: 4, el: 10, dn: 7.0, mv: 3 },                       // two calm strangers beside you, shrugging
  { t: T.b7 - 0.1, tg: [0, 1.1, -2.3], d: 10.4, az: 3, el: 10, dn: 7.0 },
  { t: T.sat + 0.4, tg: [-0.4, 1.4, -1.9], d: 13.0, az: 8, el: 12, dn: 7.2, mv: 1 },                     // the rest sat in the smoke
  { t: T.b8 - 0.05, tg: [-0.4, 1.4, -1.9], d: 12.6, az: 7, el: 12, dn: 7.2 },
  { t: T.drops + 0.3, tg: [0.6, 1.4, -2.4], d: 8.4, az: -2, el: 3, dn: 1.6, mv: 3 },                    // "your trade drops": the screen and you
  { t: T.group - 0.1, tg: [0.6, 1.4, -2.4], d: 8.1, az: -3, el: 3, dn: 1.6 },
  { t: T.chat + 0.35, tg: [0, 1.15, -2.3], d: 12.6, az: 3, el: 4, dn: 2.6, mv: 3 },                     // the group chat: everyone's bubbles
  { t: T.so8, tg: [0, 1.15, -2.3], d: 12.0, az: 2, el: 4, dn: 2.6 },
  { t: T.too8 + 0.25, tg: [0, 1.1, -2.35], d: 8.0, az: -2, el: 3, dn: 2.2, mv: 3 },                      // "so you do too"
  { t: T.rehook, tg: [0, 1.1, -2.35], d: 7.7, az: -3, el: 3, dn: 2.2 },
  { t: T.rehook + 0.4, tg: [0, 1.5, -2.4], d: 6.6, az: 0, el: -9, dn: 0.2, mv: 3 },                      // the rehook: low, looking up at the calm row under the smoke
  { t: T.b10 - 0.05, tg: [0, 1.5, -2.4], d: 6.3, az: 1, el: -9, dn: 0.2 },
  { t: T.everyone1 + 0.3, tg: [0, 1.1, -2.3], d: 13.0, az: 3, el: 5, dn: 3.4, mv: 3 },                  // "everyone is reading everyone else"
  { t: T.b11 - 0.05, tg: [0, 1.1, -2.3], d: 12.6, az: 2, el: 5, dn: 3.4 },
  { t: T.b11 + 0.5, tg: [0, 1.1, -1.5], d: 16.5, az: 7, el: 23, dn: 6.6, mv: 1 },                        // three strangers; eight groups (the board above)
  { t: T.b13 - 0.05, tg: [0, 1.1, -1.6], d: 15.0, az: 5, el: 22, dn: 6.6 },
  { t: T.faces + 0.3, tg: [0, 1.15, -2.3], d: 10.4, az: 2, el: 3, dn: 3.0, mv: 3 },                       // two calm faces
  { t: T.b14 - 0.05, tg: [0, 1.15, -2.3], d: 10.0, az: 1, el: 3, dn: 3.0 },
  { t: T.messages + 0.3, tg: [0.3, 1.05, -2.3], d: 7.4, az: -10, el: 2, dn: 4.6, mv: 3 },                  // two calm messages, on your phone
  { t: T.b15 - 0.05, tg: [0.3, 1.05, -2.3], d: 7.1, az: -11, el: 2, dn: 4.6 },
  { t: T.maybe1 + 1.2, tg: [0, 1.0, -1.8], d: 12.5, az: 7, el: 15, dn: 5.6, mv: 1 },                      // the last line: back and up, the whole room
  { t: T.standUp + 0.2, tg: [0, 1.0, -1.8], d: 13.5, az: 8, el: 17, dn: 5.6 },
  { t: DUR + 0.4, tg: [0, 0.9, -1.6], d: 16.0, az: 10, el: 22, dn: 5.8 },
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const ld = lerp(Math.log(a.d), Math.log(b.d), u), d = Math.exp(ld), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.012 * d, Math.sin(t * 1.3 + 1) * 0.008 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 0.6), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, labels)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
const YMIN = SH ? 700 : 540;
const inF = p => p[2] && p[0] > 40 && p[0] < W - 40 && p[1] > 380 && p[1] < 1600;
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
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
.bub{font:700 34px/1 'Figtree',sans-serif;color:#12131C;background:#FFFFFF;padding:16px 24px 15px;border-radius:26px;box-shadow:0 10px 30px rgba(5,7,20,.45);}
.bub:after{content:'';position:absolute;left:50%;bottom:-14px;margin-left:-12px;border:12px solid transparent;border-top-color:#FFFFFF;border-bottom:0;}
.bub.me{background:#F7A600;color:#1C1300;} .bub.me:after{border-top-color:#F7A600;}
.bub.phone{font-size:30px;padding:13px 20px 12px;border-radius:22px;}
.bub.phone:after{display:none;}
.board.st{width:900px;padding:26px 0 22px;}
.board.st .sr{display:flex;align-items:center;justify-content:center;gap:20px;margin-top:20px;}
.board.st .sr .w{width:250px;text-align:right;font:700 30px/1.05 'Figtree',sans-serif;color:#fff;white-space:normal;}
.board.st .sr .w b{font:800 34px/1 'JBM',monospace;color:#FFC84A;}
.board.st .sr .pp{width:360px;text-align:left;line-height:0;}
.board.st .sr .pp i{display:inline-block;width:26px;height:44px;margin:3px 4px;border-radius:13px 13px 6px 6px;background:rgba(255,255,255,.14);border:2px solid rgba(255,255,255,.28);box-sizing:border-box;}
.board.st .sr .pp i.on{background:#F7A600;border-color:#F7A600;box-shadow:0 0 12px rgba(247,166,0,.8);}
.board.st .sr .v{width:150px;text-align:left;font:800 52px/1 'JBM',monospace;color:#FFC84A;letter-spacing:-2px;}
.board.st .sr .v small{display:block;margin-top:6px;font:700 17px/1 'Inter',sans-serif;letter-spacing:.12em;color:rgba(255,255,255,.7);text-transform:uppercase;}
.board.st .d{display:inline-block;margin-top:20px;font:700 26px/1 'Figtree',sans-serif;color:#fff;background:rgba(255,255,255,.1);padding:12px 18px;border-radius:12px;}
.board.gb{width:900px;padding:26px 0 22px;}
.board.gb .cells{margin-top:18px;line-height:0;}
.board.gb .cells i{display:inline-block;width:84px;height:84px;margin:6px 6px;border-radius:16px;background:rgba(255,255,255,.08);border:2.5px solid rgba(255,255,255,.3);box-sizing:border-box;position:relative;vertical-align:top;}
.board.gb .cells i b{position:absolute;bottom:12px;width:18px;height:30px;border-radius:9px 9px 4px 4px;background:rgba(255,255,255,.7);}
.board.gb .cells i b:nth-child(1){left:10px;} .board.gb .cells i b:nth-child(2){left:31px;} .board.gb .cells i b:nth-child(3){left:52px;}
.board.gb .cells i.on{background:rgba(247,166,0,.25);border-color:#F7A600;box-shadow:0 0 16px rgba(247,166,0,.6);}
.board.gb .cells i.on b:nth-child(2){background:#F7A600;height:40px;}
.board.gb .cells i.no{background:rgba(200,205,215,.42);border-color:rgba(255,255,255,.16);}
.board.gb .cells i.no b{background:rgba(255,255,255,.35);}
.board.gb .ex{display:flex;align-items:center;justify-content:center;gap:16px;margin-top:20px;font:700 28px/1 'Figtree',sans-serif;color:#fff;}
.board.gb .ex .bar{width:300px;height:34px;border-radius:10px;background:rgba(255,255,255,.08);overflow:hidden;}
.board.gb .ex .bar i{display:block;height:100%;width:0;border-radius:10px;background:repeating-linear-gradient(90deg,#9AA2B8 0 14px,rgba(154,162,184,.45) 14px 22px);}
.board.gb .ex .g{font:800 40px/1 'JBM',monospace;color:#fff;}
.board.gb .ex.did .bar i{background:#F7A600;}
.board.gb .ex.did .g{color:#FFC84A;}
.pair2{width:880px;box-sizing:border-box;padding:22px 30px 20px;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:30px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.pair2 .rw{display:flex;align-items:center;justify-content:space-between;font:700 36px/1.1 'Figtree',sans-serif;color:#fff;padding:12px 6px;}
.pair2 .rw + .rw{border-top:2px solid rgba(255,225,160,.25);}
.pair2 .rw b{font:800 46px/1 'JBM',monospace;color:#FFC84A;margin:0 6px;}
.pair2 .v{font:800 24px/1 'Inter',sans-serif;letter-spacing:.1em;text-transform:uppercase;padding:10px 16px;border-radius:12px;color:#fff;background:#5E6B7A;}
.pair2 .v.yes{color:#1C1300;background:#F7A600;}
.chip.am b{color:#1C1300;}
#look{position:absolute;left:0;top:0;width:1080px;height:1920px;overflow:visible;}
#look path{fill:none;stroke:#FFE1A0;stroke-width:6;stroke-dasharray:14 12;stroke-linecap:round;filter:drop-shadow(0 0 6px rgba(5,7,20,.9));}
#look polygon{fill:#FFE1A0;}
` }));
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', 'same question · when you trade');
const youTag = mk('tag am', 'you'), reportTag = mk('tag am', 'reported it ✓');
const calmA = mk('tag grey', 'calm'), calmB = mk('tag grey', 'calm');
const BUBTXT = ['all good', 'relax', 'it’s fine', 'just a dip'], bubs = BUBTXT.map(s => mk('bub', s)), myBub = mk('bub me', 'ok');
const phB = [mk('bub phone', 'relax'), mk('bub phone', 'it’s fine')];
const study = mk('board st', '<div class="t">one study · smoke in a waiting room</div>' +
  '<div class="sr"><span class="w">alone</span><span class="pp">' + '<i></i>'.repeat(4) + '</span><span class="v">3/4<small>reported it</small></span></div>' +
  '<div class="sr"><span class="w">beside <b>2</b> calm strangers</span><span class="pp">' + '<i></i>'.repeat(10) + '</span><span class="v">1/10<small>reported it</small></span></div>' +
  '<div class="d">the other 9 sat as the room filled with smoke</div><div class="src">Latané &amp; Darley, 1968 · the strangers were actors told to shrug</div>');
const stRows = [...study.querySelectorAll('.sr')], stP1 = [...stRows[0].querySelectorAll('i')], stP2 = [...stRows[1].querySelectorAll('i')], stV = [...study.querySelectorAll('.sr .v')], stD = study.querySelector('.d');
const groupsEl = mk('board gb', '<div class="t">groups of 3 real strangers · 8 groups</div><div class="cells">' + '<i><b></b><b></b><b></b></i>'.repeat(8) + '</div>' +
  '<div class="ex"><span>should have</span><div class="bar"><i></i></div><span class="g">98%</span></div>' +
  '<div class="ex did"><span>actually did</span><div class="bar"><i></i></div><span class="g">38%</span></div><div class="src">98% = 1 − (1/4)³, if each acted as they did alone · Latané &amp; Darley, 1968</div>');
const gCells = [...groupsEl.querySelectorAll('.cells i')], gEx = [...groupsEl.querySelectorAll('.ex')], gBars = [...groupsEl.querySelectorAll('.ex .bar i')], gG = [...groupsEl.querySelectorAll('.ex .g')];
const pairEl = mk('pair2', '<div class="rw"><span><b>2</b> calm faces</span><span class="v">people stayed in the smoke</span></div><div class="rw"><span><b>2</b> calm messages</span><span class="v yes">you stay in the trade</span></div>');
const pRows = [...pairEl.querySelectorAll('.rw')];
const rehookChip = mk('chip am', 'it feels like proof');
const lookSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); lookSvg.id = 'look'; lookSvg.setAttribute('viewBox', '0 0 1080 1920'); lookSvg.style.opacity = 0; ui.insertBefore(lookSvg, ui.firstChild);
const LOOKS = [[A, youG], [youG, B], [B, A], [C, A], [D, B]];
const lookEls = LOOKS.map(() => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'), h = document.createElementNS('http://www.w3.org/2000/svg', 'polygon'); g.append(p, h); lookSvg.appendChild(g); return { g, p, h }; });
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Smoke study: Latané & Darley 1968 (alone 18 of 24 reported it; beside two actors told to stay calm, 1 of 10;\ngroups of three, 3 of 8). 98% is our arithmetic from the 3-in-4 rate. The trading half is an illustration, not advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

// who is in the room: the four strangers vanish on "Alone", two come back on "two calm strangers", the other two on "the rest"
const IN = { C: [[-99, 1], [T.alone - 0.05, 0], [T.rest, 1]], A: [[-99, 1], [T.alone, 0], [T.two6 + 0.05, 1]], B: [[-99, 1], [T.alone + 0.05, 0], [T.calm6 - 0.05, 1]], D: [[-99, 1], [T.alone + 0.1, 0], [T.rest + 0.12, 1]] };
function inAt(k, t) { const ks = IN[k]; let v = 1, t0 = -99, prev = 1; for (const [tt, vv] of ks) { if (t >= tt) { prev = v; v = vv; t0 = tt; } } const u = seg(t, t0, t0 + 0.3); return v ? back(u) * (prev ? 1 : 1) : 1 - eo(u); }
// shrugs: the two beside you at beat 2, again on "calm", and on "two calm faces"
const SHRUG = { A: [T.beat2 + 0.25, T.calm6 + 0.15, T.faces + 0.05], B: [T.beat2 + 0.4, T.calm6 + 0.3, T.faces + 0.2], C: [T.beat2 + 0.55], D: [T.beat2 + 0.7] };
const shrugAt = (k, t) => (SHRUG[k] || []).reduce((m, s) => Math.max(m, win(t, s, s + 0.55, 0.12, 0.3)), 0);
// glances at the smoke (heads up), and at each other ("everyone is reading everyone else"), then at you when you stand up
const LOOKAT = { C: A, A: youG, B: A, D: B };
function turnTo(g, tgt, k) { const dx = tgt.position.x - g.position.x; return FWD + Math.sign(dx) * 0.62 * k; }

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.6, 0.01, 0.3), 1);
  const yh = headOf(youG);
  { const p = proj(yh[0], yh[1] + 0.62, yh[2]); putW(youTag, p, inF(p) ? Math.max(win(t, -1, T.answer, 0.01, 0.2), win(t, T.b6 + 0.4, T.b7 + 0.2, 0.25, 0.2), win(t, T.too8 - 0.1, T.rehook + 0.2, 0.2, 0.2), win(t, T.messages, T.b15, 0.2, 0.2), win(t, T.standUp + 0.2, DUR + 1, 0.3, 0.2)) : 0, 1); }
  putW(reportTag, proj(yh[0], yh[1] + 0.62, yh[2]), win(t, T.reported5 + 0.05, T.b6 + 0.15, 0.12, 0.2), pop(t, T.reported5 + 0.05));
  // the turn: your trade on the screen
  put(chipA, W / 2, 472, win(t, T.answer, T.why + 0.2, 0.2, 0.2), pop(t, T.answer));
  // chips (one line that says where we are)
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.puffed - 0.05, T.b5 - 0.1, 'smoke through the vent'], [T.alone, T.reported5 - 0.1, 'alone in the room'], [T.group - 0.05, T.so8 - 0.05, 'the group chat'], [T.everyone1, T.b11 - 0.15, 'everyone reads everyone else'], [T.three11 + 0.1, T.should - 0.1, 'three real strangers']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  // the study board: alone 3 in 4; beside two calm strangers 1 in 10; the other nine sat in the smoke
  { const o = win(t, T.alone - 0.35, T.b8 - 0.25, 0.25, 0.3);
    stRows[0].style.opacity = seg(t, T.alone - 0.1, T.alone + 0.2).toFixed(2); stRows[1].style.opacity = seg(t, T.two6 - 0.1, T.two6 + 0.2).toFixed(2);
    stP1.forEach((e, i) => setCls(e, i < 3 && t > T.three5 + i * 0.16 ? 'on' : ''));
    stP2.forEach((e, i) => setCls(e, i === 0 && t > T.one6 ? 'on' : ''));
    stV[0].style.opacity = seg(t, T.reported5 - 0.1, T.reported5 + 0.2).toFixed(2); stV[1].style.opacity = seg(t, T.ten6 - 0.05, T.ten6 + 0.25).toFixed(2);
    stD.style.opacity = seg(t, T.rest, T.rest + 0.3).toFixed(2);
    put(study, W / 2, 725, o, pop(t, T.alone - 0.35)); }
  // the group chat: a bubble over every stranger, then yours
  { const o = win(t, T.chat, T.b10 + 0.1, 0.15, 0.3), who = [C, A, B, D];
    bubs.forEach((e, i) => { const h = headOf(who[i]), p = proj(h[0], h[1] + (i % 2 ? 0.5 : 0.95), h[2]); putW(e, p, o * (t > BUB_T[i] ? 1 : 0), pop(t, BUB_T[i]) * (1 + 0.06 * win(t, T.calm8, T.calm8 + 0.35, 0.1, 0.2)), 560, 1500); });
    const p = proj(yh[0], yh[1] + 0.72, yh[2]); putW(myBub, p, win(t, T.too8, T.b10 + 0.1, 0.15, 0.3), pop(t, T.too8), 560, 1500); }
  put(rehookChip, W / 2, 412, win(t, T.calm9, T.proof + 0.6, 0.18, 0.2), pop(t, T.calm9));
  // who looks at whom
  { const o = win(t, T.everyone1 + 0.1, T.b11 + 0.2, 0.3, 0.3); lookSvg.style.opacity = o.toFixed(3);
    if (o > 0.001) LOOKS.forEach(([f, g], i) => { const a = headOf(f), b = headOf(g), pa = proj(a[0], a[1] + 0.1, a[2]), pb = proj(b[0], b[1] + 0.1, b[2]), k = seg(t, T.everyone1 + 0.1 + i * 0.18, T.everyone1 + 0.5 + i * 0.18);
      const mx = (pa[0] + pb[0]) / 2, my = Math.min(pa[1], pb[1]) - 90 - 20 * (i % 2), ex = lerp(pa[0], pb[0], 0.86), ey = lerp(pa[1], pb[1], 0.86) - 26;
      lookEls[i].p.setAttribute('d', `M${pa[0].toFixed(0)},${(pa[1] - 30).toFixed(0)} Q${mx.toFixed(0)},${my.toFixed(0)} ${ex.toFixed(0)},${ey.toFixed(0)}`); lookEls[i].g.style.opacity = k.toFixed(2);
      const ang = Math.atan2(ey - my, ex - mx), hx_ = ex + Math.cos(ang) * 14, hy_ = ey + Math.sin(ang) * 14, l = [[hx_, hy_], [ex - Math.cos(ang - 0.55) * 22, ey - Math.sin(ang - 0.55) * 22], [ex - Math.cos(ang + 0.55) * 22, ey - Math.sin(ang + 0.55) * 22]];
      lookEls[i].h.setAttribute('points', l.map(q => q.map(v => v.toFixed(0)).join(',')).join(' ')); }); }
  // eight groups of three: should have 98%, did 38%
  { const o = win(t, T.three11 - 0.1, T.b13 - 0.2, 0.25, 0.3);
    gCells.forEach((e, i) => setCls(e, t < T.never ? '' : CELL_ON.includes(i) ? (t > T.did12 - 0.1 + i * 0.03 ? 'on' : '') : 'no'));
    gEx[0].style.opacity = seg(t, T.should - 0.1, T.should + 0.2).toFixed(2); gBars[0].style.width = (98 * eo(seg(t, T.almost - 0.1, T.time11 + 0.3))).toFixed(1) + '%'; gG[0].style.opacity = seg(t, T.almost, T.almost + 0.3).toFixed(2);
    gEx[1].style.opacity = seg(t, T.never - 0.1, T.never + 0.2).toFixed(2); gBars[1].style.width = (37.5 * eo(seg(t, T.never, T.did12 + 0.4))).toFixed(1) + '%'; gG[1].style.opacity = seg(t, T.did12, T.did12 + 0.3).toFixed(2);
    put(groupsEl, W / 2, 735, o, pop(t, T.three11 - 0.1)); }
  // two calm faces, two calm messages
  { const o = win(t, T.faces - 0.1, T.b15 - 0.1, 0.2, 0.25); pRows[1].style.opacity = seg(t, T.messages - 0.1, T.messages + 0.2).toFixed(2); put(pairEl, W / 2, 640, o, pop(t, T.two13)); }
  { const o = win(t, T.faces, T.b14 + 0.2, 0.15, 0.2); const a = headOf(A), b = headOf(B); putW(calmA, proj(a[0], a[1] + 0.55, a[2]), o, pop(t, T.faces), 760, 1500); putW(calmB, proj(b[0], b[1] + 0.55, b[2]), o, pop(t, T.faces + 0.12), 760, 1500); }
  { const pp = new THREE.Vector3(); phone.getWorldPosition(pp); const o = win(t, T.messages - 0.05, T.b15 + 0.1, 0.15, 0.25);
    phB.forEach((e, i) => { const p = proj(pp.x + 0.15 + 0.5 * i, pp.y + 0.55 + 0.32 * i, pp.z + 0.1); putW(e, p, o * (t > T.messages - 0.05 + i * 0.25 ? 1 : 0), pop(t, T.messages - 0.05 + i * 0.25), 760, 1500); }); }
  // the last card
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 700, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  nwM.opacity = 0.95 * night; roomLight.intensity = 16 * night;
  { const h = 15 + 40 / 60 + t / 60 * 4; minH.rotation.z = -(h % 1) * Math.PI * 2; hourH.rotation.z = -(h % 12) / 12 * Math.PI * 2; }
  drawTV(t); tvGlow.intensity = t > T.answer ? 2.2 + 1.2 * win(t, T.drops, T.drops + 0.8, 0.1, 0.5) : 0;
  drawSmoke(t);
  // the strangers: in or out of the room, a shrug, a glance up at the smoke, a look at each other, a look at you
  const lookK = win(t, T.everyone1 + 0.05, T.b11 + 0.3, 0.35, 0.4), atYou = seg(t, T.standUp + 0.25, T.standUp + 0.7);
  [['C', C], ['A', A], ['B', B], ['D', D]].forEach(([k, g], i) => {
    const sc = inAt(k, t); g.visible = sc > 0.01; g.scale.setScalar(Math.max(0.001, sc));
    const sh = shrugAt(k, t); g.position.y = SEAT_Y + 0.09 * sh * Math.sin(Math.PI * c01(sh)) + 0.012 * Math.sin(t * 1.3 + i);
    let ry = FWD + 0.05 * Math.sin(t * 0.5 + i * 1.7);
    if (lookK > 0) ry = lerp(ry, turnTo(g, LOOKAT[k], 1), lookK);
    if (atYou > 0) ry = lerp(ry, turnTo(g, youG, 1), atYou);
    g.rotation.y = ry; g.rotation.z = 0.12 * sh * (k === 'A' || k === 'C' ? 1 : -1);
  });
  // you: seated; you stand up to report it (alone), sit again, and in the end stand up first
  { const st = Math.max(win(t, T.reported5 - 0.05, T.b6 + 0.05, 0.35, 0.35), seg(t, T.standUp, T.standUp + 0.45)), shG = win(t, T.beat2 + 0.9, T.beat2 + 1.6, 0.15, 0.3);
    youG.position.set(SEAT_X[2], lerp(SEAT_Y, 0, eo(st)) + 0.012 * Math.sin(t * 1.1), SEAT_Z + 0.02 + 0.42 * eo(st));
    let ry = FWD + 0.32 * Math.sin(Math.PI * 2 * seg(t, T.would - 0.1, T.turn + 0.2)) * win(t, T.would - 0.1, T.turn + 0.2, 0.1, 0.2);   // you look round: left, right
    if (lookK > 0) ry = lerp(ry, turnTo(youG, B, 1), lookK);
    ry += 0.35 * Math.sin(Math.PI * 2 * seg(t, T.calm15 - 0.2, T.maybe2 + 0.2)) * win(t, T.calm15 - 0.2, T.maybe2 + 0.2, 0.15, 0.2);
    youG.rotation.y = ry; youG.rotation.z = 0.04 * shG;
    const ph = win(t, T.answer, T.why + 0.1, 0.2, 0.3) > 0 || (t > T.drops - 0.3 && t < T.b11) || (t > T.b14 - 0.2 && t < T.b15 + 0.2);
    phone.visible = ph; phoneScr.material.color.setHex(0xFF5A4E);
    youRing.position.set(SEAT_X[2], 0.03, SEAT_Z + 0.45 + 0.42 * eo(st)); youRing.scale.setScalar(1 + 0.06 * Math.sin(t * 5)); YOU_MAT.emissiveIntensity = 0.14 + 0.45 * night;
    youLight.position.set(SEAT_X[2], 2.2, SEAT_Z + 1.2); youLight.intensity = 3 * night; }

  setCamera(t);
  dome.position.copy(camera.position); stars.position.copy(camera.position);
  orb.visible = s.orbS > 0.5; halo.visible = orb.visible;
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(170, Math.max(12, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 400, camTg.y + sd[1] * 400, camTg.z + sd[2] * 400);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[RX0 - WT - 0.1, RX0, RZ0 - WT, RZ1, 0, WH, 'left wall'], [RX1, RX1 + WT + 0.1, RZ0 - WT, RZ1, 0, WH, 'right wall'], [RX0 - WT, RX1 + WT, RZ0 - WT - 0.1, RZ0, 0, WH, 'back wall'],
    [-3.1, 3.1, SEAT_Z - 0.4, SEAT_Z + 0.5, 0, 1.75, 'seats and people'], [-1.25, 1.25, -1.4, -0.5, 0, 0.5, 'coffee table'], [2.85, 3.45, -2.85, -2.25, 0, 1.5, 'water cooler']];
  for (const [x, z, h] of TREES) boxes.push([x - h * 0.4, x + h * 0.4, z - h * 0.4, z + h * 0.4, 0, h * 1.05, 'tree']);
  for (const [x, z] of NEIGH) boxes.push([x - 4.3, x + 4.3, z - 3.8, z + 3.8, 0, 7.5, 'house']);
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', bubbles: BUB_T.map(r3), cells: CELL_ON.map(i => r3(T.did12 - 0.1 + i * 0.03)), pips1: [0, 1, 2].map(i => r3(T.three5 + i * 0.16)), pip2: r3(T.one6),
  out: Object.fromEntries(Object.entries(IN).map(([k, a]) => [k, a.filter(x => x[0] > 0).map(([tt, v]) => [r3(tt), v])])), shrugs: Object.fromEntries(Object.entries(SHRUG).map(([k, a]) => [k, a.map(r3)])),
  priceSteps: PRICE_T.map(r3), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '700 40px Inter', '800 62px Figtree', '800 52px JBM', '800 40px JBM', '700 34px Figtree', '700 30px Inter', '800 96px JBM', '600 22px Inter', '800 30px Inter', '700 26px Figtree', '700 28px Figtree', '800 46px JBM', '800 24px Inter', '700 36px Figtree', '700 17px Inter'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
