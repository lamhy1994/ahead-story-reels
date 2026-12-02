// The Family-Size Bag (episode 39, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a living room on match day, roofless like a doll's house. It changes meaning, not place: the match on the
// TV turns into a one-cent coin, the sweets bowl gets a spoon four times bigger, the coin's "room to grow" lifts the camera out of the
// house, and the bag the coin hides lands in the back garden, then becomes a hundred bags. The ending comes back to the sofa.
import * as THREE from 'three';
import { SKIN, MAT, rng, GB, person, bushTree, house, hand } from './kit.js';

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
const R = rng(20261239);
const OPEN = Object.assign({ words: 'wrong', text: 'captions', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.45,                                                                   // the second event: you tip the family-size bag upside down, it is empty
  didnt: wt(1, "didn't") - 0.05, fam: wt(1, 'family-size') - 0.05, bag: wt(1, 'bag') - 0.05, because: wt(1, 'because') - 0.05, hungry: wt(1, 'hungry.') - 0.05,
  turn: S(2) - 0.05, onecent: wt(2, 'one-cent') - 0.05, crypto: wt(2, 'crypto') - 0.05, coins2: wt(2, 'coins') - 0.05, cheap2: wt(2, 'cheap') - 0.05,
  how: S(3) - 0.05,
  b4: S(4) - 0.05, study: wt(4, 'study,') - 0.05, sweets: wt(4, 'sweets') - 0.05, spoon4: wt(4, 'spoon') - 0.05, four: wt(4, 'four') - 0.05, bigger: wt(4, 'bigger.') - 0.05,
  b5: S(5) - 0.05, took: wt(5, 'took') - 0.05, one5: wt(5, 'one') - 0.05, scoop5: wt(5, 'scoop,') - 0.05, ate: wt(5, 'ate') - 0.05, twice: wt(5, 'twice') - 0.05,
  b6: S(6) - 0.05, one6: wt(6, 'one') - 0.05, unit6: wt(6, 'unit,') - 0.05, whatever6: wt(6, 'whatever') - 0.05, size6: wt(6, 'size.') - 0.05,
  b7: S(7) - 0.05, coin7: wt(7, 'coin') - 0.05, unit7: wt(7, 'unit') - 0.05, cent7: wt(7, 'cent') - 0.05, looks: wt(7, 'looks') - 0.05, room: wt(7, 'room') - 0.05, grow: wt(7, 'grow.') - 0.05,
  rehook: S(8) - 0.05, hides: wt(8, 'hides') - 0.05, size8: wt(8, 'size') - 0.05, bag8: wt(8, 'bag.') - 0.05,
  b9: S(9) - 0.05, times9: wt(9, 'times') - 0.05, trillion: wt(9, 'trillion') - 0.05, ten: wt(9, 'ten') - 0.05, billion: wt(9, 'billion') - 0.05, dollars: wt(9, 'dollars.') - 0.05,
  b10: S(10) - 0.05, dollar: wt(10, 'dollar,') - 0.05, bag10: wt(10, 'bag') - 0.05, grow10: wt(10, 'grow') - 0.05, hundred: wt(10, 'hundred') - 0.05, times10: wt(10, 'times.') - 0.05,
  b11: S(11) - 0.05, scoop11: wt(11, 'scoop,') - 0.05, whatever11: wt(11, 'whatever', 0) - 0.05, spoon11: wt(11, 'spoon.') - 0.05, see: wt(11, 'see') - 0.05, cent11: wt(11, 'cent,') - 0.05, whatever11b: wt(11, 'whatever', 1) - 0.05, bag11: wt(11, 'bag.') - 0.05,
  b12: S(12) - 0.05, maybe1: wt(12, 'Maybe', 0) - 0.05, never: wt(12, 'never') - 0.05, cheap12: wt(12, 'cheap.') - 0.05, maybe2: wt(12, 'Maybe', 1) - 0.05, smaller: wt(12, 'smaller') - 0.05, piece: wt(12, 'piece.') - 0.05,
  end: E(12),
};
T.use = T.end + 0.3;
T.coinDrop = T.onecent + 0.05; T.coinLand = T.coinDrop + 0.55;           // the coin falls onto the coffee table at the turn
T.sackLand = T.bag8 + 0.02;                                               // the bag lands in the back garden on "bag."
T.wave0 = T.hundred - 0.05; T.wave1 = T.times10 + 0.35;                    // the other 99 bags arrive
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
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.3, 0xE6F0FF, 0xD2AE7C, 1.85, 38, 58, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xA9D2F0, 0xFFE2B0, 0xF6DDB0, 0xFFE0A8, 3.2, 0xEFE6CC, 0xC9A26A, 1.75, 44, 44, 0xFFE8B0, 42),
};
// a bright match-day afternoon that warms towards the end
const SKY = [[0, 'DAY'], [T.b11, 'DAY'], [T.b12 + 2, 'GOLDEN'], [DUR + 1, 'GOLDEN']];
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

// ───────────────────────── outside: the garden, the street, the neighbours
const lawn = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x86C25E })); lawn.position.y = -0.04; lawn.receiveShadow = true; scene.add(lawn);
const out = new GB();
out.box(160, 0.03, 5.5, 0x6E7178, 0, -0.02, 11.5);                                                  // the street in front
out.box(160, 0.05, 1.6, 0xD8D2C4, 0, 0.0, 8.0); out.box(160, 0.05, 1.6, 0xD8D2C4, 0, 0.0, 15.0);     // pavements
for (let x = -78; x < 80; x += 6) out.box(2.4, 0.035, 0.22, 0xF4F0E4, x, 0.0, 11.5);                // the line down the middle
out.box(1.6, 0.06, 4.2, 0xD8D2C4, 0, 0.0, 6.0);                                                     // the path to the front door
for (const x of [-9.5, 9.5]) out.box(0.14, 0.9, 18, 0xF4EEDF, x, 0.45, -3);                          // garden fences between the houses
out.box(19.1, 0.9, 0.14, 0xF4EEDF, 0, 0.45, -12);                                                   // the back fence
for (let i = 0; i < 80; i++) { const x = (R() - 0.5) * 60, z = -10 + R() * 18; if (Math.abs(x) < 5 && z > -7.5 && z < 5) continue; out.cone(0.12 + R() * 0.1, 0.35, 4, R() < 0.5 ? 0x6FAE4A : 0x9CD06E, x, 0.12, z); }
for (let i = 0; i < 30; i++) { const x = (R() - 0.5) * 18, z = -11.5 + R() * 4.5; out.ball(0.09, 0, [0xFFFFFF, 0xFFE24A, 0xF7A0C0][i % 3], x, 0.06, z); }
scene.add(out.mesh());
const NEIGH = [[-15, -1, 0xB8644A, 0x5A5E6C], [15, -1, 0xE2C9A0, 0x6B4A3A], [-15, 20, 0xC98A5E, 0x4F5566], [15, 20, 0x9FB4C8, 0x5A5E6C], [-31, -1, 0xD8B08A, 0x6B4A3A], [31, -1, 0xBFA58A, 0x4F5566]];
for (const [x, z, col, roof] of NEIGH) { const m = house(8, 4.6, 7, { color: col, roof, rand: R, front: z > 10 ? -1 : 1 }); m.position.set(x, 0, z); scene.add(m); }
const TREES = [[-8, -10, 5.8], [8.5, -9.5, 6.2], [-12, 5.5, 5.2], [12, 6, 5.6], [-22, -6, 6.4], [22, -6, 6.0], [-24, 9, 5.8], [24, 9, 6.2]];
for (const [x, z, h] of TREES) { const m = bushTree(h, R); m.position.set(x, 0, z); m.rotation.y = R() * 6.28; scene.add(m); }

// ───────────────────────── the living room (no ceiling: a doll's house; the front is open)
const RX0 = -4, RX1 = 4, RZ0 = -6, RZ1 = 4, WH = 3.0, WT = 0.24;
const WALL = 0xF0E2C6, WALL2 = 0xE6D2AE;
const room = new GB();
for (let i = 0; i < 16; i++) room.box(8.0, 0.08, 10.0 / 16 - 0.02, i % 2 ? 0xC38E57 : 0xB9824C, 0, 0.0, RZ0 + (i + 0.5) * 10.0 / 16);   // floorboards
room.box(8.5, 0.5, 10.4, 0xD9CFBF, 0, -0.26, -1);                                                    // the base of the house
// back wall with the TV and a window (x 1.0..3.5, y 0.85..2.55)
const BZ = RZ0 - WT / 2;
room.box(5.0, WH, WT, WALL, -1.5, WH / 2, BZ); room.box(0.5, WH, WT, WALL, 3.75, WH / 2, BZ);
room.box(2.5, 0.85, WT, WALL, 2.25, 0.425, BZ); room.box(2.5, WH - 2.55, WT, WALL, 2.25, (WH + 2.55) / 2, BZ);
room.box(2.62, 0.1, 0.32, 0xFFFFFF, 2.25, 0.86, BZ + 0.05); room.box(2.62, 0.1, 0.32, 0xFFFFFF, 2.25, 2.55, BZ + 0.05); room.box(0.08, 1.7, 0.3, 0xFFFFFF, 2.25, 1.7, BZ + 0.05);
room.box(8.5, 0.12, WT + 0.08, WALL2, 0, WH, BZ);                                                      // the top edge of the wall
// left wall: shelves and a picture
const LX = RX0 - WT / 2; room.box(WT, WH, 10.24, WALL, LX, WH / 2, -1); room.box(WT + 0.08, 0.12, 10.4, WALL2, LX, WH, -1);
for (const y of [1.2, 1.75, 2.3]) room.box(0.36, 0.06, 2.0, 0x9A6A3E, RX0 + 0.18, y, -3.6);
for (let i = 0; i < 14; i++) room.box(0.24, 0.32 + R() * 0.12, 0.09, [0xC8423A, 0x3B6FB8, 0xF2B134, 0x2FA39A, 0x7A4FA0][i % 5], RX0 + 0.16, 1.23 + 0.55 * (i % 3) + 0.17, -4.45 + Math.floor(i / 3) * 0.36 + (i % 3) * 0.05);
room.box(0.06, 1.0, 1.5, 0x3A3F4E, RX0 + 0.04, 2.0, -0.6); room.box(0.07, 0.84, 1.34, 0x86B8E0, RX0 + 0.06, 2.0, -0.6); room.box(0.08, 0.3, 1.34, 0x6FAE4A, RX0 + 0.07, 1.72, -0.6);
// right wall with a door (z 1.4..2.8)
const RXW = RX1 + WT / 2;
room.box(WT, WH, 7.4, WALL, RXW, WH / 2, -2.3); room.box(WT, WH, 1.2, WALL, RXW, WH / 2, 3.4); room.box(WT, WH - 2.25, 1.4, WALL, RXW, (WH + 2.25) / 2, 2.1);
room.box(WT + 0.08, 0.12, 10.4, WALL2, RXW, WH, -1);
room.box(0.06, 0.8, 1.1, 0x3A3F4E, RX1 - 0.04, 1.9, -3.0); room.box(0.07, 0.66, 0.96, 0xF2B134, RX1 - 0.06, 1.9, -3.0);
// match-day bunting along the back wall (plain team colours, no badges)
for (let i = 0; i < 13; i++) { const x = -3.6 + i * 0.6; room.cone(0.2, 0.36, 3, i % 2 ? 0xD8352E : 0xFFFFFF, x, 2.62, BZ + 0.2, Math.PI, 0, 0); }
room.box(7.6, 0.03, 0.03, 0x5A4A3A, 0, 2.8, BZ + 0.2);
// a rug, a floor lamp, a plant
room.box(4.6, 0.02, 3.2, 0xC8584A, 0, 0.05, -1.9); room.box(4.2, 0.025, 2.8, 0xE8B86A, 0, 0.055, -1.9); room.box(3.6, 0.03, 2.2, 0xC8584A, 0, 0.06, -1.9);
room.cyl(0.24, 0.3, 0.06, 10, 0x3A3F4E, 3.35, 0.03, -5.35); room.cyl(0.035, 0.035, 1.9, 6, 0x3A3F4E, 3.35, 0.98, -5.35);
room.cyl(0.4, 0.4, 0.42, 6, 0x3B6FB8, -3.45, 0.21, -5.45); for (let i = 0; i < 7; i++) room.cone(0.12, 0.9 + R() * 0.4, 4, i % 2 ? 0x3F8F57 : 0x4C9A62, -3.45 + (R() - 0.5) * 0.5, 0.75, -5.45 + (R() - 0.5) * 0.5, (R() - 0.5) * 0.6, 0, (R() - 0.5) * 0.6);
// the sofa (facing the TV, -z), an armchair, a cushion on the floor, the coffee table
const SOFA = 0x2E6E8E, SOFA2 = 0x3A86A8;
room.box(4.7, 0.42, 1.15, SOFA, 0, 0.21, 0.3); for (const x of [-1.45, 0, 1.45]) room.box(1.38, 0.14, 0.95, SOFA2, x, 0.49, 0.2);
room.box(4.7, 0.66, 0.32, SOFA, 0, 0.75, 0.74); for (const x of [-1.45, 0, 1.45]) room.box(1.36, 0.48, 0.18, SOFA2, x, 0.78, 0.56);
for (const sx of [-1, 1]) room.box(0.32, 0.72, 1.15, SOFA, sx * 2.35, 0.36, 0.3);
const ARM = [-2.95, -1.05], ARM_RY = -0.55;                                                          // the armchair, turned towards the TV
{ const b = new GB(); b.box(1.2, 0.42, 1.1, 0xB8584A, 0, 0.21, 0); b.box(1.0, 0.13, 0.9, 0xD06A5A, 0, 0.48, -0.05); b.box(1.2, 0.62, 0.28, 0xB8584A, 0, 0.73, 0.42); for (const sx of [-1, 1]) b.box(0.24, 0.66, 1.1, 0xB8584A, sx * 0.6, 0.33, 0); room.add(b.geo(), 0xFFFFFF, new THREE.Matrix4().makeRotationY(ARM_RY).setPosition(ARM[0], 0, ARM[1])); }
const CUSH = [2.75, -2.6]; room.cyl(0.55, 0.6, 0.16, 10, 0x7A4FA0, CUSH[0], 0.08, CUSH[1]);
const TBL = [0, 0.44, -1.95], TW = 2.5, TD = 1.15;
room.box(TW, 0.08, TD, 0x8A5A32, TBL[0], TBL[1], TBL[2]); for (const sx of [-1, 1]) for (const sz of [-1, 1]) room.box(0.08, 0.42, 0.08, 0x5E3A22, TBL[0] + sx * (TW / 2 - 0.1), 0.2, TBL[2] + sz * (TD / 2 - 0.1));
// the TV on the back wall (its screen is a canvas)
const TVX = -1.15, TVY = 1.62, TVW = 2.7, TVH = 1.52;
room.box(TVW + 0.16, TVH + 0.16, 0.12, 0x1A1C22, TVX, TVY, RZ0 + 0.06); room.box(2.0, 0.42, 0.5, 0x6B4A2E, TVX, 0.21, RZ0 + 0.3);
const roomMesh = room.mesh(); scene.add(roomMesh);
const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.32, 0.34, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xFFE7B0, side: THREE.DoubleSide, toneMapped: false })); bulb.position.set(3.35, 2.02, -5.35); scene.add(bulb);
const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.7), new THREE.MeshLambertMaterial({ color: 0xBFE3F2, transparent: true, opacity: 0.16, depthWrite: false })); glass.position.set(2.25, 1.7, BZ); scene.add(glass);
const tvcv = document.createElement('canvas'); tvcv.width = 960; tvcv.height = 540; const tvx = tvcv.getContext('2d');
const tvtex = new THREE.CanvasTexture(tvcv); tvtex.colorSpace = THREE.SRGBColorSpace; tvtex.anisotropy = 4;
const screen = new THREE.Mesh(new THREE.PlaneGeometry(TVW, TVH), new THREE.MeshBasicMaterial({ map: tvtex, toneMapped: false })); screen.position.set(TVX, TVY, RZ0 + 0.125); scene.add(screen);
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function drawTV(state, t) {
  const g = tvx, w = tvcv.width, h = tvcv.height;
  if (state === 'match') {                                                   // a plain pitch: stripes, lines, two teams of dots, a ball (no badges, no channel)
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#3E9A4A' : '#47A853'; g.fillRect(i * w / 8, 0, w / 8 + 1, h); }
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 5; g.strokeRect(30, 30, w - 60, h - 60); g.beginPath(); g.moveTo(w / 2, 30); g.lineTo(w / 2, h - 30); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, 70, 0, 7); g.stroke();
    const bx = w / 2 + Math.sin(t * 1.7) * 260 + Math.sin(t * 4.1) * 40, by = h / 2 + Math.sin(t * 2.3 + 1) * 120;
    const team = (k, col) => { for (let i = 0; i < 5; i++) { const px = bx + Math.sin(i * 2.1 + k * 3 + t * (1.1 + i * 0.13)) * (140 + i * 30) * (k ? 1 : -1) * 0.8 + (k ? 60 : -60), py = h / 2 + Math.cos(i * 1.7 + k + t * (0.9 + i * 0.1)) * 170; g.fillStyle = col; g.beginPath(); g.arc(px, py, 13, 0, 7); g.fill(); } };
    team(0, '#D8352E'); team(1, '#2F6FB8');
    g.fillStyle = '#fff'; g.beginPath(); g.arc(bx, by, 10, 0, 7); g.fill();
    g.fillStyle = 'rgba(10,14,26,.78)'; rr(g, 40, 40, 250, 64, 12); g.fill(); g.fillStyle = '#fff'; g.font = "800 40px JBM"; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('2 - 1  88\'', 58, 74);
  } else {
    g.fillStyle = '#0E1424'; g.fillRect(0, 0, w, h);
    const grd = g.createRadialGradient(w / 2, h / 2 - 20, 20, w / 2, h / 2, 360); grd.addColorStop(0, 'rgba(208,138,78,.35)'); grd.addColorStop(1, 'rgba(208,138,78,0)'); g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.fillStyle = '#FFD27A'; g.font = "700 34px Inter"; g.fillText(state === 'coin2' ? '1 COIN · ONE PIECE OF THE BAG' : 'A CRYPTO COIN · PRICE PER COIN', w / 2, 82);
    g.fillStyle = '#E39A5C'; g.font = "800 230px JBM"; g.fillText('1¢', w / 2, 330);
    g.fillStyle = '#FFFFFF'; g.font = "700 46px Figtree"; g.fillText(state === 'coin2' ? 'of a $10,000,000,000 bag' : 'cheap?', w / 2, 430);
  }
  tvtex.needsUpdate = true;
}
const tvState = t => t < T.turn + 0.12 ? 'match' : t < T.b12 ? 'coin' : 'coin2';

// ───────────────────────── bags, the bowl, the spoons, the plates, the coin
function bagGeo(w, h, d, col, band) {                                         // a crisp packet: a pillow with crimped ends and a stripe (no brand)
  const b = new GB(); b.box(w * 0.94, h * 0.8, d * 0.55, col, 0, 0, 0); b.ball(0.5, 1, col, 0, 0, 0, w * 0.97, h * 0.82, d);
  for (const sy of [1, -1]) { b.box(w, h * 0.1, d * 0.22, col, 0, sy * h * 0.45, 0); for (let i = 0; i < 7; i++) b.box(w * 0.06, h * 0.1, d * 0.24, 0xFFFFFF, -w * 0.42 + i * w * 0.14, sy * h * 0.45, 0); }
  b.box(w * 0.96, h * 0.22, d * 0.84, band, 0, h * 0.16, 0);
  for (const [x, y, r] of [[-0.12, -0.16, 0.13], [0.1, -0.22, 0.11], [0.02, -0.08, 0.1]]) b.ball(1, 1, 0xF6C24A, w * x * 2, h * y, d * 0.5, w * r, h * r * 0.7, 0.025);
  return b.geo();
}
const FAM = new THREE.Mesh(bagGeo(0.7, 0.95, 0.3, 0xD8352E, 0xFFC93C), MAT); FAM.castShadow = true; scene.add(FAM);
const SMALL_A = new THREE.Mesh(bagGeo(0.3, 0.42, 0.13, 0x3BA55C, 0xFFFFFF), MAT), SMALL_B = new THREE.Mesh(bagGeo(0.3, 0.42, 0.13, 0x2F6FB8, 0xFFFFFF), MAT);
scene.add(SMALL_A, SMALL_B);
const BOWL = [-0.4, TBL[1] + 0.04, -2.2];
{ const b = new GB(); b.cyl(0.36, 0.2, 0.2, 14, 0xF4EFE6, 0, 0.1, 0); b.cyl(0.33, 0.33, 0.02, 14, 0xC9C2B4, 0, 0.2, 0);
  for (let i = 0; i < 60; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * 0.29; b.ball(0.045, 0, [0xD8352E, 0xF2B134, 0x3B6FB8, 0x3BA55C, 0xF07A2A, 0x7A4FA0][i % 6], Math.cos(a) * r, 0.2 + R() * 0.04, Math.sin(a) * r, 1, 0.6, 1); }
  const m = b.mesh(); m.position.set(...BOWL); scene.add(m); }
function spoonGeo(s) { const b = new GB(); b.ball(0.07 * s, 1, 0xC9CED6, 0, 0, 0, 1.15, 0.45, 0.9); b.cyl(0.012 * s, 0.016 * s, 0.34 * s, 6, 0xB8BEC8, 0.2 * s, 0.07 * s, 0, 0, 0, -1.25); return b.geo(); }
const SPOON_S = new THREE.Mesh(spoonGeo(1.3), MAT), SPOON_B = new THREE.Mesh(spoonGeo(1.3 * Math.cbrt(4)), MAT);   // four times the volume
scene.add(SPOON_S, SPOON_B);
const SWEET_G = (() => { const b = new GB(); const rr2 = rng(7); for (let i = 0; i < 26; i++) { const a = rr2() * 6.28, r = Math.sqrt(rr2()) * 0.16; b.ball(0.042, 0, [0xD8352E, 0xF2B134, 0x3B6FB8, 0x3BA55C, 0xF07A2A, 0x7A4FA0][i % 6], Math.cos(a) * r, 0.03 + rr2() * 0.07 * (1 - r / 0.17), Math.sin(a) * r, 1, 0.6, 1); } return b.geo(); })();
const PLATE_G = (() => { const b = new GB(); b.cyl(0.25, 0.2, 0.03, 16, 0xFFFFFF, 0, 0.015, 0); return b.geo(); })();
const PL1 = [-0.85, TBL[1] + 0.04, -1.62], PL2 = [-0.05, TBL[1] + 0.04, -1.6];
const plate1 = new THREE.Mesh(PLATE_G, MAT), plate2 = new THREE.Mesh(PLATE_G, MAT); plate1.position.set(...PL1); plate2.position.set(...PL2); scene.add(plate1, plate2);
const pile1 = new THREE.Mesh(SWEET_G, MAT), pile2 = new THREE.Mesh(SWEET_G, MAT), scoopLoad = new THREE.Mesh(SWEET_G, MAT); scene.add(pile1, pile2, scoopLoad);
// the one-cent coin (copper, "1¢" on both faces)
const COIN_R = 0.27;
const ccv = document.createElement('canvas'); ccv.width = ccv.height = 256; { const g = ccv.getContext('2d'); g.fillStyle = '#D08A4E'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.strokeStyle = '#F2B27A'; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.stroke(); g.fillStyle = '#5A2A0E'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = "800 120px JBM"; g.fillText('1¢', 128, 138); }
const ctex = new THREE.CanvasTexture(ccv); ctex.colorSpace = THREE.SRGBColorSpace;
const coin = new THREE.Group(); scene.add(coin);
{ const rim = new THREE.Mesh(new THREE.CylinderGeometry(COIN_R, COIN_R, 0.06, 28), new THREE.MeshLambertMaterial({ color: 0xC27A42, emissive: 0x5A2A0A, emissiveIntensity: 0.35 })); rim.castShadow = true; coin.add(rim);
  for (const s of [1, -1]) { const f = new THREE.Mesh(new THREE.CircleGeometry(COIN_R * 0.99, 28), new THREE.MeshLambertMaterial({ map: ctex, emissive: 0x3A1A06, emissiveIntensity: 0.3 })); f.rotation.x = -s * Math.PI / 2; f.position.y = s * 0.031; coin.add(f); } }
const COIN_P = [0.5, TBL[1] + 0.07, -2.0];
function coinAt(t) {                                                            // [x, y, z, rotX, rotZ, scale]: falls from above at the turn, bounces, lies flat ("1¢" up)
  const u = seg(t, T.coinDrop, T.coinLand), fall = u * u, bounce = Math.sin(seg(t, T.coinLand, T.coinLand + 0.35) * Math.PI) * 0.22 * (1 - seg(t, T.coinLand, T.coinLand + 0.35));
  const y = lerp(COIN_P[1] + 3.2, COIN_P[1], fall) + bounce, spin = (1 - eo(seg(t, T.coinDrop, T.coinLand + 0.3))) * 7.5;
  return [COIN_P[0], y, COIN_P[2], spin, 0.15 * Math.sin(spin * 2), t < T.coinDrop ? 0 : 1];
}
// "room to grow": a dashed arrow that climbs out of the coin
const DASH = []; { const m = new THREE.MeshBasicMaterial({ color: 0xF7A600, toneMapped: false }); for (let i = 0; i < 16; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.2, 0.07), m); d.position.set(COIN_P[0], COIN_P[1] + 0.4 + i * 0.3, COIN_P[2]); scene.add(d); DASH.push(d); } }
const arrowHead = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.36, 4), new THREE.MeshBasicMaterial({ color: 0xF7A600, toneMapped: false })); scene.add(arrowHead);
const DASH_IN = i => T.looks + 0.05 + i * (T.grow + 0.25 - T.looks) / 16;
// crumbs that fall out of the empty bag
const CRUMB = []; { const m = new THREE.MeshLambertMaterial({ color: 0xF2C24A }); const rr2 = rng(39); for (let i = 0; i < 34; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.05), m); scene.add(c); CRUMB.push({ m: c, vx: (rr2() - 0.5) * 0.9, vz: (rr2() - 0.5) * 0.7, d: rr2() * 0.45, r: rr2() * 6 }); } }

// ───────────────────────── the bag the coin hides (lands in the back garden), and the 99 more
function sackGeo() {
  const b = new GB(), rr2 = rng(1039);
  b.ball(4.0, 2, 0xB8956A, 0, 4.1, 0, 1, 1.0, 0.95); b.ball(3.3, 1, 0xA9855C, 0.4, 1.4, 0.3, 1.15, 0.45, 1.1);
  b.cyl(1.6, 2.6, 1.6, 12, 0xB8956A, 0, 8.3, 0); b.cyl(1.75, 1.75, 0.4, 12, 0x6B4A2E, 0, 8.0, 0); b.cyl(2.3, 1.7, 0.6, 12, 0xC4A276, 0, 9.3, 0);
  b.cone(2.0, 1.3, 12, 0xC27A42, 0, 10.2, 0);
  for (let i = 0; i < 70; i++) { const a = rr2() * 6.28, r = Math.sqrt(rr2()) * 1.9, y = 9.62 + 1.25 * (1 - r / 2.0) + rr2() * 0.12; b.cyl(0.27, 0.27, 0.06, 10, rr2() < 0.5 ? 0xD08A4E : 0xB86E3A, Math.cos(a) * r, y, Math.sin(a) * r, (rr2() - 0.5) * 0.9, 0, (rr2() - 0.5) * 0.9); }
  for (let i = 0; i < 6; i++) { const a = rr2() * 6.28; b.box(0.5, 0.06, 0.5, 0x9A774E, Math.cos(a) * 3.85, 3 + rr2() * 2.5, Math.sin(a) * 3.85, 0, a, 0.4); }
  return b.geo();
}
const SACK_G = sackGeo();
const SACK0 = [2.2, -24];                                                     // the first bag, in the back garden behind the window
const sack = new THREE.Mesh(SACK_G, MAT); sack.castShadow = true; sack.receiveShadow = true; scene.add(sack);
const spill = (() => { const b = new GB(), rr2 = rng(5); for (let i = 0; i < 26; i++) { const a = rr2() * 6.28, r = 4.2 + rr2() * 2.4; b.cyl(0.27, 0.27, 0.06, 10, rr2() < 0.5 ? 0xD08A4E : 0xB86E3A, Math.cos(a) * r, 0.04, Math.sin(a) * r, 0, 0, 0); } const m = b.mesh(); m.position.set(SACK0[0], 0, SACK0[1]); scene.add(m); return m; })();
const GRID = []; for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) { const x = SACK0[0] + (i - 4) * 12, z = SACK0[1] - j * 12; if (i === 4 && j === 0) continue; GRID.push({ x, z, ry: R() * 6.28, d: Math.hypot(i - 4, j) }); }
const dMax = Math.max(...GRID.map(g => g.d));
GRID.forEach(g => { g.t = T.wave0 + 0.05 + (g.d / dMax) * (T.wave1 - T.wave0 - 0.35); });
const sacks = new THREE.InstancedMesh(SACK_G, MAT, GRID.length); sacks.castShadow = true; sacks.receiveShadow = true; sacks.frustumCulled = false; scene.add(sacks);
function sackAt(t) { const u = seg(t, T.sackLand - 0.55, T.sackLand); return [SACK0[0], lerp(46, 0, u * u), SACK0[1], t >= T.sackLand - 0.55, (1 - 0.18 * Math.sin(seg(t, T.sackLand, T.sackLand + 0.4) * Math.PI) * (1 - seg(t, T.sackLand, T.sackLand + 0.4))) * (1 + 0.12 * Math.sin(Math.PI * seg(t, T.grow10 - 0.1, T.grow10 + 0.5)))]; }

// ───────────────────────── people
const SITY = 0.04, SIT_FLOOR = -0.32;
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A];
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0xC98A3C];
const ang = (dx, dz) => Math.atan2(-dz, dx);                                    // rotation.y that faces a model (facing +x) along (dx, dz)
const FACE_TV = ang(0, -1);
const A = person({ robe: 0x2FA39A, skin: SKIN[1], short: HAIR[0] }), B = person({ robe: 0x7A4FA0, skin: SKIN[4], short: HAIR[3] });
const Cf = person({ robe: 0x3B6FB8, skin: SKIN[2], short: HAIR[2] }), D = person({ robe: 0xD9664A, skin: SKIN[0], short: HAIR[4] });
scene.add(A, B, Cf, D);
A.position.set(-1.45, SITY, 0.25); A.rotation.y = FACE_TV + 0.12; B.position.set(1.45, SITY, 0.25); B.rotation.y = FACE_TV - 0.1;
Cf.position.set(ARM[0], SITY, ARM[1] + 0.05); Cf.rotation.y = ang(0.55, -1);
const D0 = [3.3, 2.2], D1 = [CUSH[0], CUSH[1] + 0.05];
function dAt(t) { const u = seg(t, -0.6, 3.1), e = eio(u), x = lerp(D0[0], D1[0], e), z = lerp(D0[1], D1[1], e), walk = u > 0 && u < 1 ? 1 : 0, sit = seg(t, 3.1, 3.5);
  return [x, lerp(0, SIT_FLOOR, sit) + walk * Math.abs(Math.sin(t * 9)) * 0.08, z, u < 1 ? ang(D1[0] - D0[0], D1[1] - D0[1]) : ang(-0.6, -1)]; }
// you: on the sofa in the middle, with the family-size bag
const YOU = [0.0, SITY, 0.25];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.14 });
const youG = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }); youG.material = YOU_MAT; youG.position.set(...YOU); youG.rotation.y = FACE_TV; scene.add(youG);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.8, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); youRing.position.set(YOU[0], 0.075, YOU[2] - 0.95); scene.add(youRing);
const youHand = hand(0xF7A600, SKIN[3]); youHand.scale.setScalar(0.62); scene.add(youHand);
const LAP = [0.5, 1.16, -0.22], SEAT = [0.66, 0.66, 0.1];
function famAt(t) {                                                             // [x, y, z, rotZ, scaleY]: in your lap → tipped upside down above you (empty) → back down, crumpled
  const up = eio(seg(t, T.beat2 - 0.1, T.beat2 + 0.3)), down = eio(seg(t, T.because + 0.1, T.because + 0.7)), u = up * (1 - down);
  const shake = Math.sin(t * 34) * 0.06 * win(t, T.beat2 + 0.3, T.because, 0.05, 0.1);
  return [lerp(lerp(LAP[0], 0.2, up), SEAT[0], down) + shake, lerp(lerp(LAP[1], 2.2, up), SEAT[1], down), lerp(lerp(LAP[2], -0.2, up), SEAT[2], down), lerp(-0.22 + (Math.PI + 0.22) * up, Math.PI * 0.5, down), lerp(1, 0.5, down), -1.25 * down];
}
// one more friend at the window? no: keep five people, all in the room

// ───────────────────────── camera path (spherical keys around a target; dn puts the subject below the middle of the frame, under the captions)
function K(t, pos, tg, dn = 0, mv = 0) { const dx = pos[0] - tg[0], dy = pos[1] - tg[1], dz = pos[2] - tg[2], d = Math.hypot(dx, dy, dz);
  return { t, tg, d, az: Math.atan2(dx, dz) * 180 / Math.PI, el: Math.asin(dy / d) * 180 / Math.PI, dn, mv }; }
const CAM = [
  { t: 0, tg: [0.1, 1.0, -1.7], d: 21.5, az: 13, el: 27, dn: 3.5 },                                    // frame 0: the room on match day, you and the family-size bag on the sofa
  { t: 1.35, tg: [0.1, 1.05, -1.1], d: 16.8, az: 9, el: 25, dn: 4, mv: 1 },
  { t: T.bag - 0.05, tg: [0.05, 1.3, -0.6], d: 12.5, az: 9, el: 23, dn: 5 },
  { t: T.bag + 0.45, tg: [0.15, 1.6, -0.25], d: 7.6, az: 26, el: 19, dn: 6, mv: 3 },                     // "bag": you, the bag upside down, crumbs
  { t: T.hungry + 0.25, tg: [0.1, 1.5, -0.3], d: 7.0, az: 34, el: 18, dn: 6 },
  { t: T.turn + 0.5, tg: [-0.35, 1.05, -2.9], d: 9.0, az: 9, el: 19, dn: 3, mv: 3 },                    // the turn: the TV says 1¢, the coin lands on the table
  { t: T.coins2 + 0.1, tg: [-0.1, 0.95, -2.6], d: 8.4, az: 5, el: 21, dn: 3.5 },
  K(T.cheap2 + 0.3, [0.25, 3.5, 2.5], [0.48, 0.5, -2.0], 3, 1),                                        // "cheap": the coin, over your shoulder
  K(T.how + 0.5, [0.15, 3.45, 2.45], [0.4, 0.5, -2.0], 3),
  K(T.study + 0.2, [-0.3, 3.3, 2.4], [-0.4, 0.45, -1.95], 2, 1),                                       // the sweets bowl over your shoulder, the small spoon
  K(T.spoon4, [-0.3, 3.2, 2.25], [-0.4, 0.45, -1.95], 2),
  K(T.bigger + 0.3, [-0.35, 3.15, 2.15], [-0.45, 0.45, -1.9], 2),                                      // the spoon four times bigger
  K(T.scoop5 + 0.35, [-0.45, 3.2, 2.2], [-0.6, 0.45, -1.8], 2, 1),                                    // one scoop onto the plate
  K(T.twice + 0.35, [-0.3, 3.45, 2.6], [-0.45, 0.45, -1.75], 2),                                      // twice as much
  { t: T.one6 + 0.3, tg: [0.0, 0.8, -1.3], d: 8.6, az: 8, el: 40, dn: 5, mv: 1 },                        // one unit each: two small bags, the family-size bag, one scoop
  { t: T.b7 - 0.05, tg: [0.2, 0.8, -1.4], d: 8.1, az: 10, el: 40, dn: 5 },
  K(T.unit7 + 0.2, [0.2, 3.3, 2.35], [0.45, 0.45, -2.0], 2, 3),                                       // the coin is one unit too
  K(T.looks, [0.25, 3.25, 2.3], [0.47, 0.45, -2.0], 2),
  { t: T.grow + 0.35, tg: [0.5, 2.6, -2.0], d: 7.2, az: 8, el: 24, dn: 2, mv: 1 },                       // "room to grow": up along the arrow
  { t: T.rehook + 0.1, tg: [0.5, 3.4, -2.0], d: 8.0, az: 8, el: 32, dn: 2 },
  { t: T.hides + 0.1, tg: [0.5, 0.5, -2.5], d: 22, az: 40, el: 80, dn: 1, mv: 1 },                       // rehook: straight up out of the room
  { t: T.size8 + 0.3, tg: [1.8, 3.0, -14], d: 46, az: 22, el: 46, dn: 6, mv: 1 },                        // the house below, the back garden where the bag lands
  { t: T.b9 + 0.2, tg: [2.0, 3.5, -17.5], d: 46, az: 18, el: 40, dn: 11 },                                 // the bag has landed (under the sums)
  { t: T.dollars + 0.4, tg: [2.0, 3.5, -18.5], d: 48, az: 15, el: 39, dn: 11 },
  { t: T.times10 + 0.6, tg: [3.0, 0.0, -62], d: 175, az: 10, el: 50, dn: 1, mv: 1 },                     // a hundred bags
  { t: T.b11 + 0.15, tg: [3.0, 0.0, -60], d: 178, az: 9, el: 51, dn: 1 },
  { t: T.b11 + 0.55, tg: [0.0, 1.0, -2.0], d: 42, az: 2, el: 72, dn: 1, mv: 1 },                         // down over the house (not through the bags)
  K(T.scoop11 + 0.3, [-0.3, 3.3, 2.4], [-0.4, 0.45, -1.95], 2, 3),                                     // one scoop, whatever the spoon
  K(T.spoon11 + 0.2, [-0.3, 3.2, 2.25], [-0.4, 0.45, -1.95], 2),
  K(T.cent11 + 0.15, [0.2, 3.3, 2.35], [0.45, 0.45, -2.0], 2, 3),                                     // one cent
  K(T.maybe1 + 0.5, [2.0, 15, 30], [0.0, 6.5, -2.9], 0, 1),                                             // whatever the bag: back and up; you on the sofa, the TV, the hundred bags behind the house
  K(DUR + 0.4, [2.1, 16.2, 32], [0.0, 7.2, -3.0], 0),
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
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 0.9), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, labels, the sums)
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
.sums{width:960px;box-sizing:border-box;padding:28px 0 30px;text-align:center;background:rgba(8,10,26,.88);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.sums .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#FFD27A;}
.sums .r{margin-top:22px;font:800 46px/1 'JBM',monospace;letter-spacing:-1.5px;color:#fff;white-space:nowrap;}
.sums .r .c{color:#E39A5C;}
.sums .r small{font:700 26px/1 'Figtree',sans-serif;letter-spacing:0;color:rgba(255,255,255,.75);margin-left:10px;}
.sums .q{margin-top:18px;font:800 64px/1 'JBM',monospace;letter-spacing:-2px;color:#FFC84A;white-space:nowrap;}
.sums .x{display:inline-block;margin-top:20px;font:800 44px/1 'Figtree',sans-serif;color:#1C1300;background:#F7A600;padding:10px 26px 12px;border-radius:16px;}
.ubox{font:800 30px/1 'Figtree',sans-serif;color:#1C1300;background:#FFFDF5;border:3px solid #F7A600;padding:9px 16px 10px;border-radius:14px;box-shadow:0 8px 24px rgba(5,7,20,.45);}
.ubox b{font:800 34px/1 'JBM',monospace;color:#C27A00;margin-right:6px;}
.big4{font:800 84px/1 'JBM',monospace;color:#1C1300;background:#F7A600;padding:8px 22px 10px;border-radius:22px;box-shadow:0 12px 34px rgba(5,7,20,.5);}
` }));
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', 'same thing · your coins');
const youTag = mk('tag am', 'you'), emptyTag = mk('tag grey', 'empty'), hungerTag = mk('tag', 'hungry?');
const cheapTag = mk('tag', '1¢ · cheap?'), x4 = mk('big4', '×4'), scoopTag = mk('ubox', '<b>1</b>scoop'), x2 = mk('big4', '×2');
const smallTag = mk('tag grey', 'small spoon · 1 scoop'), bigTag = mk('tag am', 'big spoon · 1 scoop');
const uFam = mk('ubox', '<b>1</b>bag'), uA = mk('ubox', '<b>1</b>bag'), uB = mk('ubox', '<b>1</b>bag'), uScoop = mk('ubox', '<b>1</b>scoop'), uCoin = mk('ubox', '<b>1</b>coin');
const growTag = mk('tag am', 'room to grow?'), coinTag = mk('tag am', '1 coin · 1¢'), sackTag = mk('tag am', 'the bag'), gridTag = mk('big4', '×100');
const sums = mk('sums', '<div class="t">the bag = price × every coin</div><div class="r r1"><span class="c">1¢</span> × 1,000,000,000,000<small>coins</small></div><div class="q q1">= $10,000,000,000</div><div class="r r2"><span class="c">$1</span> × 1,000,000,000,000<small>coins</small></div><div class="q q2">= $1,000,000,000,000</div><div class="x">×100</div>');
const sR1 = sums.querySelector('.r1'), sQ1 = sums.querySelector('.q1'), sR2 = sums.querySelector('.r2'), sQ2 = sums.querySelector('.q2'), sX = sums.querySelector('.x');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Bigger spoon, one scoop, about twice as much eaten: Geier, Rozin & Doros 2006; Penn 2005.\nLow prices look like room to grow: Birru & Wang 2016. Bag sums: ours. Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setHTML = (e, s) => { if (e.__h !== s) { e.innerHTML = s; e.__h = s; } };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.6, 0.01, 0.3), 1);
  // you, the bag, hunger crossed out
  { const near = camera.position.distanceTo(_v.set(YOU[0], 1.5, YOU[2])) < 7.5, p = proj(YOU[0], near ? 1.5 : 2.0, YOU[2]); if (near) { p[0] += 170; p[1] -= 40; }      // over your shoulder: the tag sits beside your head
    putW(youTag, p, inF(p) ? Math.max(win(t, -1, T.bag + 0.3, 0.01, 0.2), win(t, T.turn + 0.4, T.coins2, 0.2, 0.2), win(t, T.cheap2 + 0.4, T.b6 + 0.3, 0.25, 0.2), win(t, T.one6 + 0.3, T.unit7, 0.2, 0.2), win(t, T.hides + 0.2, T.b11 - 0.1, 0.25, 0.25), win(t, T.scoop11 + 0.3, T.see, 0.2, 0.2), win(t, T.maybe1 + 0.3, DUR + 1, 0.3, 0.2)) : 0, 1); }
  { const f = famAt(t); putW(emptyTag, proj(f[0] + 0.62, f[1] + 0.15, f[2]), win(t, T.beat2 + 0.4, T.because + 0.1, 0.15, 0.2), pop(t, T.beat2 + 0.4)); }
  { const h = t >= T.hungry + 0.05; setHTML(hungerTag, h ? '<s>hungry</s>' : 'hungry?'); putW(hungerTag, proj(YOU[0] - 0.75, 2.0, YOU[2]), win(t, T.because + 0.05, T.turn + 0.15, 0.15, 0.2), pop(t, T.because + 0.05) * (1 + 0.1 * win(t, T.hungry + 0.05, T.hungry + 0.35, 0.05, 0.2))); }
  put(chipA, W / 2, 472, win(t, T.onecent + 0.05, T.how - 0.05, 0.2, 0.2), pop(t, T.onecent + 0.05));
  // the coin: "1¢ · cheap?"
  { const c = coinAt(t); putW(cheapTag, proj(c[0], c[1] + 0.28, c[2]), win(t, T.cheap2, T.study, 0.15, 0.2), pop(t, T.cheap2)); }
  // chips (one line that says where we are)
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.b4 + 0.05, T.bigger + 0.2, 'one study · a bowl of sweets'], [T.b6 + 0.05, T.b7 - 0.05, 'one unit, whatever its size'], [T.rehook + 0.05, T.bag8 - 0.1, 'what 1¢ hides'], [T.b11 + 0.4, T.b12 - 0.15, 'one scoop · one cent']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  // the spoon, x4; one scoop; x2
  putW(x4, proj(BOWL[0] + 0.15, BOWL[1] + 0.85, BOWL[2]), win(t, T.four, T.scoop5 - 0.2, 0.12, 0.2), 1.0 * pop(t, T.four));
  putW(scoopTag, proj(PL1[0], PL1[1] + 0.55, PL1[2]), win(t, T.one5, T.twice - 0.05, 0.12, 0.15), pop(t, T.one5));
  putW(bigTag, proj(PL1[0], PL1[1] + 0.5, PL1[2]), win(t, T.twice, T.b6 + 0.1, 0.15, 0.2), pop(t, T.twice));
  putW(smallTag, proj(PL2[0], PL2[1] + 0.42, PL2[2]), win(t, T.twice + 0.12, T.b6 + 0.1, 0.15, 0.2), pop(t, T.twice + 0.12));
  putW(x2, proj((PL1[0] + PL2[0]) / 2, PL1[1] + 0.95, PL1[2]), win(t, T.twice + 0.2, T.b6 + 0.1, 0.12, 0.2), pop(t, T.twice + 0.2));
  // one unit each
  { const o = k => win(t, T.one6 + 0.05 + k * 0.1, T.b7 + 0.2, 0.12, 0.2), f = famAt(t);
    putW(uFam, proj(f[0], f[1] + 0.75 * f[4], f[2]), o(1), pop(t, T.one6 + 0.15)); putW(uA, proj(-1.45, 1.55, -0.25), o(0), pop(t, T.one6 + 0.05)); putW(uB, proj(1.45, 1.55, -0.25), o(2), pop(t, T.one6 + 0.25)); putW(uScoop, proj(PL1[0], PL1[1] + 0.45, PL1[2]), o(3), pop(t, T.one6 + 0.35)); }
  { const c = coinAt(t); putW(uCoin, proj(c[0], c[1] + 0.5, c[2]), win(t, T.unit7, T.looks + 0.2, 0.12, 0.2), pop(t, T.unit7));
    putW(growTag, proj(COIN_P[0], COIN_P[1] + 5.4, COIN_P[2]), win(t, T.room + 0.1, T.hides, 0.15, 0.25), pop(t, T.room + 0.1));
    const pc = proj(c[0], c[1] + 0.3, c[2]); putW(coinTag, pc, inF(pc) ? Math.max(win(t, T.hides + 0.3, T.b10, 0.2, 0.25), win(t, T.cent11, T.b12 - 0.1, 0.15, 0.2)) : 0, 1); }
  // the bag in the garden: "the bag" → "$10 billion"; then ×100 over the field
  { const s = sackAt(t); setHTML(sackTag, t >= T.bag10 + 0.2 ? '$10 billion · <b>×?</b>' : t >= T.ten ? '$10 billion' : 'the bag'); putW(sackTag, proj(s[0], 11.6, s[2]), win(t, T.sackLand + 0.1, T.hundred, 0.15, 0.2), pop(t, T.sackLand + 0.1) * (1 + 0.08 * win(t, T.ten, T.ten + 0.3, 0.05, 0.2) + 0.12 * win(t, T.bag10 + 0.2, T.bag10 + 0.5, 0.05, 0.2))); }
  
  // the sums
  { const o = win(t, T.times9 - 0.1, T.b11 + 0.05, 0.22, 0.25), two = t >= T.dollar;
    sR1.style.display = two ? 'none' : ''; sQ1.style.display = two ? 'none' : ''; sR2.style.display = two ? '' : 'none'; sQ2.style.display = two ? '' : 'none';
    sR1.style.opacity = seg(t, T.trillion - 0.05, T.trillion + 0.2).toFixed(2); sQ1.style.opacity = seg(t, T.ten - 0.05, T.ten + 0.2).toFixed(2);
    sR2.style.opacity = seg(t, T.dollar, T.dollar + 0.25).toFixed(2); sQ2.style.opacity = seg(t, T.hundred - 0.1, T.hundred + 0.2).toFixed(2); sX.style.opacity = seg(t, T.times10 - 0.05, T.times10 + 0.15).toFixed(2);
    sX.style.transform = `scale(${(1 + 0.25 * (1 - seg(t, T.times10 - 0.05, T.times10 + 0.25))).toFixed(3)})`;
    put(sums, W / 2, 610, o, pop(t, T.times9 - 0.1)); }
  // the last card
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 905, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
const _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler();
let tvLast = '', coinYaw = 0;
function renderAt(t) {
  const s = skyAt(t);
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  // the TV
  { const st = tvState(t); if (st === 'match' || st !== tvLast) { drawTV(st, t); tvLast = st; } }
  // people
  { const d = dAt(t); D.position.set(d[0], d[1], d[2]); D.rotation.y = d[3]; }
  A.rotation.z = 0.05 * Math.sin(t * 1.3); B.position.y = SITY + 0.05 * Math.max(0, Math.sin(t * 2.2 + 1)) * (1 - seg(t, 3, 4)); Cf.rotation.z = 0.04 * Math.sin(t * 1.1 + 2);
  youG.rotation.z = 0.04 * Math.sin(t * 1.7); YOU_MAT.emissiveIntensity = 0.14; youRing.scale.setScalar(1 + 0.06 * Math.sin(t * 5));
  // your hand: crisps to your mouth until the bag is empty
  { const munch = 1 - seg(t, T.beat2 - 0.3, T.beat2 - 0.1), k = 0.5 + 0.5 * Math.sin(t * 7.0 - 0.6), f = famAt(t);
    const sh = _p.set(YOU[0] + 0.26, 1.02, YOU[2] - 0.02), tip = _s.set(lerp(f[0] - 0.05, YOU[0] + 0.1, k), lerp(f[1] + 0.42, 1.44, k), lerp(f[2] - 0.02, YOU[2] - 0.2, k));
    const dir = tip.clone().sub(sh), len = dir.length(); youHand.visible = munch > 0.01; youHand.position.copy(sh); youHand.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()); youHand.scale.set(0.62, len / 0.8, 0.62); }
  // the bags
  { const f = famAt(t); FAM.position.set(f[0], f[1], f[2]); FAM.rotation.set(f[5], 0, f[3]); FAM.scale.set(1, f[4], 1);
    SMALL_A.position.set(-1.45, 0.95, -0.3); SMALL_A.rotation.set(-0.25, 0.1, 0); SMALL_B.position.set(1.45, 0.95, -0.3); SMALL_B.rotation.set(-0.25, -0.1, 0); }
  // crumbs fall out of the empty bag
  { const t0 = T.beat2 + 0.32; CRUMB.forEach(c => { const tt = t - t0 - c.d * 0.5; c.m.visible = tt > 0 && tt < 1.6; if (!c.m.visible) return; const f = famAt(t0 + 0.1);
      const y = Math.max(0.62, f[1] - 0.45 - 4.9 * tt * tt); c.m.position.set(f[0] + c.vx * tt * 0.6, y, f[2] + c.vz * tt * 0.6); c.m.rotation.set(c.r + tt * 9, c.r, tt * 7); }); }
  // the spoons: the small one in the bowl; the big one (x4) on "spoon"; one scoop onto the plate; back; swapped again at the end
  { const swap = seg(t, T.spoon4 - 0.15, T.spoon4 + 0.2), sw2 = win(t, T.whatever11, T.spoon11, 0.12, 0.12);
    const bigOn = Math.max(0, swap - sw2), smallOn = 1 - bigOn;
    const lift = seg(t, T.took - 0.1, T.one5 + 0.1), over = eio(seg(t, T.one5 + 0.05, T.scoop5 + 0.15)), tip = seg(t, T.scoop5 + 0.1, T.scoop5 + 0.4), ret = eio(seg(t, T.ate, T.ate + 0.5));
    const lift2 = win(t, T.scoop11 - 0.2, T.scoop11 + 0.5, 0.2, 0.3);
    const sx = lerp(lerp(BOWL[0] + 0.05, PL1[0] + 0.05, over), BOWL[0] + 0.05, ret), sz = lerp(lerp(BOWL[2], PL1[2], over), BOWL[2], ret), sy = BOWL[1] + 0.2 + 0.45 * Math.max(Math.sin(Math.PI * Math.min(1, lift + over * 0.0)) * (1 - ret), 0) + 0.3 * lift2 + 0.12 * (lift > 0 && ret < 1 ? 1 : 0);
    SPOON_B.visible = bigOn > 0.01; SPOON_B.scale.setScalar(Math.max(0.01, back(bigOn))); SPOON_B.position.set(sx, sy, sz); SPOON_B.rotation.set(0, 0.6, 0.45 - 1.4 * tip * (1 - ret));
    SPOON_S.visible = smallOn > 0.01; SPOON_S.scale.setScalar(Math.max(0.01, smallOn)); SPOON_S.position.set(BOWL[0] + 0.05, BOWL[1] + 0.2 + 0.25 * lift2, BOWL[2]); SPOON_S.rotation.set(0, 0.6, 0.45);
    const load = lift > 0 && tip < 0.8 && ret < 0.05; scoopLoad.visible = load && bigOn > 0.5; scoopLoad.position.set(sx, sy + 0.02, sz); scoopLoad.scale.set(0.42, 0.5, 0.42);
    const g1 = eo(seg(t, T.scoop5 + 0.25, T.scoop5 + 0.6)); pile1.visible = g1 > 0.01; pile1.position.set(PL1[0], PL1[1] + 0.03, PL1[2]); pile1.scale.set(1.26 * g1, 1.26 * g1, 1.26 * g1);
    const g2 = back(seg(t, T.twice + 0.1, T.twice + 0.4)); plate2.visible = g2 > 0.01; plate2.scale.setScalar(Math.max(0.01, g2)); pile2.visible = g2 > 0.01; pile2.position.set(PL2[0], PL2[1] + 0.03, PL2[2]); pile2.scale.setScalar(Math.max(0.01, g2)); }
  // the coin and its arrow
  { const c = coinAt(t); coin.visible = c[5] > 0; coin.position.set(c[0], c[1], c[2]); coin.rotation.set(c[3], coinYaw, c[4]); coin.scale.setScalar(1 + 0.25 * win(t, T.cent11, T.bag11 + 0.4, 0.15, 0.3));
    DASH.forEach((d, i) => { const o = t >= DASH_IN(i) && t < T.b9; d.visible = o; d.scale.setScalar(o ? back(seg(t, DASH_IN(i), DASH_IN(i) + 0.2)) : 0.001); });
    const hOn = t >= DASH_IN(15) && t < T.b9; arrowHead.visible = hOn; arrowHead.position.set(COIN_P[0], COIN_P[1] + 0.4 + 16 * 0.3 + 0.1, COIN_P[2]); arrowHead.scale.setScalar(hOn ? back(seg(t, DASH_IN(15), DASH_IN(15) + 0.25)) : 0.001); }
  // the bag in the garden and the 99 more
  { const s2 = sackAt(t); sack.visible = s2[3]; sack.position.set(s2[0], s2[1], s2[2]); sack.scale.set(t > T.grow10 - 0.1 && t < T.grow10 + 0.5 ? s2[4] : 1, s2[4], t > T.grow10 - 0.1 && t < T.grow10 + 0.5 ? s2[4] : 1); spill.visible = t >= T.sackLand; spill.scale.setScalar(eo(seg(t, T.sackLand, T.sackLand + 0.4)));
    let any = false; GRID.forEach((g, i) => { const u = seg(t, g.t, g.t + 0.3), sc = u > 0 ? Math.max(0.001, back(u)) : 0.001; if (u > 0) any = true; _p.set(g.x, 0, g.z); _q.setFromEuler(_e.set(0, g.ry, 0)); _s.set(sc, sc, sc); sacks.setMatrixAt(i, _m4.compose(_p, _q, _s)); });
    sacks.visible = any; sacks.instanceMatrix.needsUpdate = true; }

  setCamera(t);
  coinYaw = Math.atan2(camera.position.x - COIN_P[0], camera.position.z - COIN_P[2]); coin.rotation.y = coinYaw;
  dome.position.copy(camera.position);
  orb.visible = s.orbS > 0.5; halo.visible = orb.visible;
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(170, Math.max(14, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 400, camTg.y + sd[1] * 400, camTg.z + sd[2] * 400);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[RX0 - WT - 0.1, RX0, RZ0 - WT, RZ1, 0, WH, 'left wall'], [RX1, RX1 + WT + 0.1, RZ0 - WT, RZ1, 0, WH, 'right wall'], [RX0 - WT, RX1 + WT, RZ0 - WT - 0.1, RZ0, 0, WH, 'back wall'],
    [-2.5, 2.5, -0.3, 0.95, 0, 1.1, 'sofa'], [-1.3, 1.3, -2.55, -1.35, 0, 0.5, 'table'], [ARM[0] - 0.8, ARM[0] + 0.8, ARM[1] - 0.8, ARM[1] + 0.8, 0, 0.9, 'armchair'], [-2.2, 2.2, -0.2, 0.7, 0, 1.75, 'people on the sofa']];
  for (const [x, z, h] of TREES) boxes.push([x - h * 0.4, x + h * 0.4, z - h * 0.4, z + h * 0.4, 0, h * 1.05, 'tree']);
  for (const [x, z] of NEIGH) boxes.push([x - 4.3, x + 4.3, z - 3.8, z + 3.8, 0, 7.5, 'house']);
  boxes.push([SACK0[0] - 4.3, SACK0[0] + 4.3, SACK0[1] - 4.3, SACK0[1] + 4.3, 0, 11.5, 'bag']);
  const outL = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (c.x > x0 - 0.5 && c.x < x1 + 0.5 && c.z > z0 - 0.5 && c.z < z1 + 0.5 && c.y > y0 - 0.5 && c.y < y1 + 0.5) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; outL.push(cur); } }
  }
  return outL.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', grid: GRID.map(g => r3(g.t)).sort((a, b) => a - b), dashes: DASH.map((_, i) => r3(DASH_IN(i))), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 46px Figtree', '800 230px JBM', '800 40px JBM', '700 34px Inter', '800 120px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '800 46px JBM', '800 30px Figtree'].map(f => document.fonts.load(f)))).then(() => {
  { const g = ccv.getContext('2d'); g.fillStyle = '#D08A4E'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.strokeStyle = '#F2B27A'; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.stroke(); g.fillStyle = '#5A2A0E'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = "800 120px JBM"; g.fillText('1¢', 128, 138); ctex.needsUpdate = true; }
  fitHook(); drawTV('match', 0); tvLast = 'match'; renderAt(0); window.__ready = true; });
