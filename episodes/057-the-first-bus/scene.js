// The First Bus — episode 57 (turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a bus stop on a city street (the street of episode 43). You wait there; three buses come at once,
// the first one takes everybody and the two behind it are empty. At the turn the billboard on the building behind the stop becomes a
// board of daily price moves (an example market), and its wild days arrive in a bunch, like the buses. "Here's why": a bus two minutes
// late pulls in to a big crowd, loads slowly, and the next bus catches it (a strip counts the dozen stops). The board again: a wild day,
// everyone at the stop trades, the next days are wild; a quiet day; then two more. The proof is J.P. Morgan's count. At the end the
// first bus comes, you look down the road for two more, and the light goes golden while they pull in.
import * as THREE from 'three';
import { SKIN, rng, GB, person, bushTree, lamp, bus, shelter } from './kit.js';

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
const R = rng(20261209);
const OPEN = Object.assign({ words: 'scene', text: 'banner', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                        // the second event: bus number 2 gets its tag, bus 3 is on its way
  ages: wt(1, 'ages') - 0.1, bus1: wt(1, 'bus') - 0.1, three: wt(1, 'three') - 0.1, once: wt(1, 'once') - 0.1,
  turn: S(2) - 0.05, worst: wt(2, 'worst') - 0.1, trading: wt(2, 'trading') - 0.1, days2: wt(2, 'days') - 0.1, same: wt(2, 'same') - 0.1,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, two4: wt(4, 'two') - 0.1, late4: wt(4, 'late') - 0.1, finds: wt(4, 'finds') - 0.1, more4: wt(4, 'more') - 0.1, stop4: wt(4, 'stop') - 0.1,
  b5: S(5) - 0.05, loading: wt(5, 'Loading') - 0.1, slows: wt(5, 'slows') - 0.1, dozen: wt(5, 'dozen') - 0.1, later5: wt(5, 'later') - 0.1, next5: wt(5, 'next') - 0.1, caught: wt(5, 'caught') - 0.1,
  b6: S(6) - 0.05, market6: wt(6, 'market') - 0.1,
  b7: S(7) - 0.05, wild7: wt(7, 'wild', 0) - 0.1, everyone: wt(7, 'everyone') - 0.1, once7: wt(7, 'once') - 0.1, rush: wt(7, 'rush') - 0.1, next7: wt(7, 'next') - 0.1, wild7b: wt(7, 'wild', 1) - 0.1,
  rehook: S(8) - 0.05, quiet: wt(8, 'quiet') - 0.1, crash: wt(8, 'crash') - 0.1, feels: wt(8, 'feels') - 0.1, end8: wt(8, 'end') - 0.1,
  b9: S(9) - 0.05, isnt: wt(9, "isn't") - 0.1, six: wt(9, 'Six') - 0.1, best: wt(9, 'best') - 0.1, within: wt(9, 'within') - 0.1, worst9: wt(9, 'worst') - 0.1,
  b10: S(10) - 0.05, stop10: wt(10, 'stop') - 0.1, two10: wt(10, 'two') - 0.1, after10: wt(10, 'After') - 0.1, wild10: wt(10, 'wild') - 0.1, none: wt(10, 'none') - 0.1,
  b11: S(11) - 0.05, maybe1: wt(11, 'Maybe', 0) - 0.1, past: wt(11, 'past') - 0.1, maybe2: wt(11, 'Maybe', 1) - 0.1, first: wt(11, 'first') - 0.1, bus11: wt(11, 'bus') - 0.1,
  end: E(11),
};
T.use = T.end + 0.3;
T.aStop = T.more4 + 0.6;                             // bus A (two minutes late) comes to a stop as "more people" is said
T.aGo = T.caught + 0.6; T.bGo = T.caught + 0.8;      // A and B leave together, nose to tail
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 120, 700);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.5, 2600);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 800; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 25, 54, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.4, 0xE8D2B0, 0xC08A55, 1.75, 0, 0.1, 35, 26, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 3.0, 0xC8A0B8, 0x9A6A50, 1.5, 0.08, 0.45, 45, 11, 0xFFB060, 50),
};
// one afternoon at the stop: bright through the buses and the board, golden when the first bus comes again, sunset on the last card
const SKY = [[0, 'DAY'], [T.b10, 'DAY'], [T.b10 + 2.0, 'GOLDEN'], [DUR + 1, 'GOLDEN']];
const sky = {};
function skyAt(t) {
  let i = 0; while (i < SKY.length - 2 && t >= SKY[i + 1][0]) i++;
  const a = PRE[SKY[i][1]], b = PRE[SKY[i + 1][1]], u = sm(SKY[i][0], SKY[i + 1][0], t);
  for (const k in a) sky[k] = Array.isArray(a[k]) ? [lerp(a[k][0], b[k][0], u), lerp(a[k][1], b[k][1], u), lerp(a[k][2], b[k][2], u)] : lerp(a[k], b[k], u);
  return sky;
}
const domeG = new THREE.SphereGeometry(2000, 24, 14); domeG.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(domeG.attributes.position.count * 3), 3));
const dome = new THREE.Mesh(domeG, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false })); dome.renderOrder = -10; scene.add(dome);
function paintSky(s) {
  const p = domeG.attributes.position, c = domeG.attributes.color;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 2000; let r, g, b;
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

// ───────────────────────── the street: the road runs along x; the stop and its buildings on the -z side, a park on the +z side
// Buses run +x in the lane at z = -1.8 (the stop's side), cars run -x at z = +1.8.
const LB = -1.8, LC = 1.8, FAC = -11.0;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x9DB27C })); floor.receiveShadow = true; scene.add(floor);
const world = new GB(), SOLIDS = [];
world.box(460, 0.04, 8.0, 0x50545E, 0, 0.02, 0);                                                         // road
for (let x = -228; x <= 228; x += 6) world.box(3.0, 0.02, 0.18, 0xF2EEE2, x, 0.05, 0);                    // centre dashes
for (const z of [-3.75, 3.75]) world.box(460, 0.02, 0.14, 0xF2EEE2, 0, 0.05, z);                          // edge lines
for (const z of [-0.5, -3.45]) world.box(32, 0.02, 0.16, 0xF2C230, -4.5, 0.052, z);                        // the bus bay, in yellow (long enough for three buses)
for (const x of [-20.5, 11.5]) world.box(0.16, 0.02, 2.95, 0xF2C230, x, 0.052, -1.97);
world.box(4.2, 0.02, 0.9, 0xF2C230, 8.0, 0.053, -2.9); world.box(3.8, 0.02, 0.55, 0x50545E, 8.0, 0.054, -2.9);   // BUS STOP box marking
for (const z of [-4.15, 4.15]) world.box(460, 0.22, 0.3, 0xBDB6A8, 0, 0.11, z);                           // kerbs
world.box(460, 0.18, 6.7, 0xD9D2C3, 0, 0.09, -7.65);                                                     // the stop's pavement (z -4.3 .. -11)
for (let x = -228; x <= 228; x += 2.4) world.box(0.05, 0.01, 6.7, 0xC6BFAF, x, 0.185, -7.65);
world.box(460, 0.18, 3.2, 0xD9D2C3, 0, 0.09, 5.9);                                                       // far pavement
world.box(460, 0.1, 40, 0x8FB06A, 0, 0.05, 27.5);                                                        // the park across the road
for (let x = -224; x <= 224; x += 4) world.box(0.12, 0.7, 0.12, 0x6A6F78, x, 0.35, 7.45);                 // park railing
world.box(460, 0.08, 0.08, 0x6A6F78, 0, 0.72, 7.45);
// the buildings behind the stop: facades at z = -11, a shop at the bottom of each, windows above
const BCOL = [0xEBDCC2, 0xD9826A, 0xE8C9A0, 0xB9CFD8, 0xC9D8B8, 0xF0E4D0, 0xD7A77C, 0xC6B7D6];
const SHOP = [0x2F6FB8, 0xC8423A, 0x2FA39A, 0x7A4FA0, 0xE0A23A, 0x4C9A62];
{
  let x = -150; let k = 0;
  while (x < 150) {
    let w = 9 + Math.floor(R() * 7), h = 10 + Math.floor(R() * 12);
    if (x < -8 && x + w > -8) { w = -8 - x; }                                           // leave room for the central building
    if (Math.abs(x + 8) < 0.01) { w = 16; h = 22; }
    const col = Math.abs(x + 8) < 0.01 ? 0xEFE6D6 : BCOL[k % BCOL.length], cx = x + w / 2, d = 14;
    if (w >= 3) {
      world.box(w - 0.2, h, d, col, cx, h / 2, FAC - d / 2);
      world.box(w, 0.5, d + 0.4, 0xBFB6A6, cx, h + 0.25, FAC - d / 2);                    // roof edge
      world.box(w - 0.6, 3.0, 0.1, 0x2E3E52, cx, 1.7, FAC + 0.05);                         // shop window
      world.box(w - 0.2, 0.7, 0.5, SHOP[k % SHOP.length], cx, 3.55, FAC + 0.25);           // shop awning
      for (let y = 5.2; y < h - 1.6; y += 3.1) for (let xx = x + 1.3; xx < x + w - 1.0; xx += 2.2) {
        if (Math.abs(x + 8) < 0.01 && y > 6.5 && y < 17.5 && Math.abs(xx - cx) < 6.8) continue;   // the billboard covers these
        world.box(1.1, 1.5, 0.08, 0x3E5068, xx + 0.5, y + 0.6, FAC + 0.05);
      }
      SOLIDS.push([x, x + w, FAC - d, FAC, h + 0.5]);
    }
    x += w; k++;
  }
}
// the shelter and the stop sign
const shel = shelter({ roof: 0xC8423A, ad: 0x2FA39A }); shel.position.set(-3.0, 0.18, -5.75); scene.add(shel); SOLIDS.push([-5.9, -0.1, -6.8, -4.7, 2.9]);
world.cyl(0.07, 0.09, 3.4, 8, 0x8A8F96, -6.6, 1.88, -4.75); world.cyl(0.42, 0.42, 0.08, 16, 0xF6EFE2, -6.6, 3.25, -4.75, Math.PI / 2, 0, 0); world.cyl(0.46, 0.46, 0.06, 16, 0xC8423A, -6.6, 3.25, -4.77, Math.PI / 2, 0, 0);
world.box(0.9, 0.5, 0.12, 0x12141C, -6.6, 2.5, -4.68);                                                   // the display
// lamps and the park's trees (none in front of the cameras that look along the road)
for (let x = -123; x <= 120; x += 20) { if (x > 10 && x < 45) continue; const l1 = lamp(6.5); l1.position.set(x, 0.18, -4.7); l1.rotation.y = Math.PI / 2; scene.add(l1); }
{ const rr = rng(4312); for (let i = 0; i < 46; i++) { const x = -150 + i * 6.6 + rr() * 3, z = 11 + rr() * 26; if ((Math.abs(x) < 17 && z < 26) || (x > -12 && x < 48 && z < 22)) continue; const tr = bushTree(4.2 + rr() * 2.4, rr); tr.position.set(x, 0.1, z); scene.add(tr); } }
scene.add(world.mesh());

// ───────────────────────── the billboard on the building behind the stop: an advert until the turn, then a board of daily price moves
// (an example market, not data: mostly small days, and the wild ones come in bunches)
const BX = 0, BY = 12.6, BZ = FAC + 0.32, BW = 12.6, BH = 8.2;
const board = new THREE.Group(); scene.add(board);
{ const b = new GB(); b.box(BW + 0.6, BH + 0.6, 0.3, 0x2A2E36, BX, BY, BZ - 0.12); for (const x of [-4.5, 4.5]) b.box(0.25, 0.9, 0.5, 0x5A5F66, BX + x, BY - BH / 2 - 0.5, BZ - 0.2); board.add(b.mesh()); }
const panelM = new THREE.MeshBasicMaterial({ color: 0x0E1426, toneMapped: false }); const panel = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), panelM); panel.position.set(BX, BY, BZ + 0.04); board.add(panel);
const advert = new THREE.Group(); board.add(advert);
{ const mk2 = (w, h, col, x, y, z = 0.06) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, toneMapped: false, transparent: true })); m.position.set(BX + x, BY + y, BZ + z); advert.add(m); return m; };
  mk2(BW, BH, 0xF2B233, 0, 0); mk2(BW, 2.2, 0xE0703A, 0, -3.0, 0.07); const c = new THREE.Mesh(new THREE.CircleGeometry(2.4, 32), new THREE.MeshBasicMaterial({ color: 0xFFF4D6, toneMapped: false, transparent: true })); c.position.set(BX + 2.6, BY + 0.8, BZ + 0.08); advert.add(c);
  for (let i = 0; i < 3; i++) mk2(4.6 - i * 1.1, 0.5, 0x8A3A2A, -3.0, 1.9 - i * 1.0, 0.08); }
const V = [];
{ const rb = rng(5717); for (let d = 0; d < 67; d++) { let v = (rb() - 0.5) * 1.7; if (Math.abs(v) < 0.2) v = v < 0 ? -0.25 : 0.25; V.push(v); }
  const set = { 24: -6.5, 25: -8.6, 26: -5.6, 47: -7.6, 48: 6.2, 49: -6.0, 50: 7.2, 51: 0.35, 52: -5.8, 53: 6.6, 64: -7.2, 65: 6.1, 66: -6.6 };
  for (const k in set) V[+k] = set[k]; }
const ND = V.length, SP = 0.483, XR = BX + 5.55, Y0 = BY - 0.35, KH = 3.35 / 9;
// how many days are on the board at time t (bars slide in from the right like buses arriving)
const NK = [[-1, 24], [T.worst - 0.15, 24], [T.worst + 0.25, 25], [T.days2 - 0.1, 25], [T.days2 + 0.25, 26], [T.same - 0.1, 26], [T.same + 0.25, 27], [T.why + 0.4, 27], [T.b6 - 0.3, 45],
  [T.wild7 - 0.6, 47], [T.wild7 - 0.05, 47], [T.wild7 + 0.3, 48], [T.rush - 0.05, 48], [T.rush + 0.3, 49], [T.next7 - 0.05, 49], [T.next7 + 0.3, 50], [T.wild7b - 0.05, 50], [T.wild7b + 0.3, 51],
  [T.quiet - 0.05, 51], [T.quiet + 0.4, 52], [T.isnt - 0.05, 52], [T.isnt + 0.35, 53], [T.isnt + 0.45, 53], [T.isnt + 0.8, 54], [T.b10 + 0.3, 54], [T.after10, 64], [T.wild10 - 0.05, 64], [T.wild10 + 0.3, 65],
  [T.past - 0.1, 65], [T.past + 0.3, 66], [T.first - 0.1, 66], [T.first + 0.3, 67], [DUR + 1, 67]];
function nowAt(t) { let i = 0; while (i < NK.length - 2 && t >= NK[i + 1][0]) i++; const a = NK[i], b = NK[i + 1]; return lerp(a[1], b[1], c01((t - a[0]) / Math.max(1e-6, b[0] - a[0]))); }
const barX = (d, now) => XR - (now - d - 1) * SP;
const barI = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 0.08), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), ND); barI.frustumCulled = false; board.add(barI);
const base = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.05, 0.06), new THREE.MeshBasicMaterial({ color: 0x5A6580, toneMapped: false })); base.position.set(BX, Y0, BZ + 0.09); board.add(base);
const _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _c = new THREE.Color(), _w = new THREE.Color(0xffffff);
function hiOf(d, t) {
  if (d >= 24 && d <= 26) return win(t, T.same - 0.1, T.why + 0.3, 0.15, 0.3);
  if (d === 47) return win(t, T.wild7, T.rush, 0.15, 0.3);
  if (d >= 48 && d <= 50) return win(t, T.wild7b - 0.1, T.rehook, 0.15, 0.3);
  if (d === 51) return win(t, T.quiet + 0.2, T.isnt, 0.15, 0.3);
  if (d === 52 || d === 53) return win(t, T.isnt + 0.3, T.six, 0.15, 0.3);
  if (d === 64) return win(t, T.wild10, T.maybe1, 0.15, 0.3);
  if (d === 65 || d === 66) return seg(t, d === 65 ? T.past : T.first, (d === 65 ? T.past : T.first) + 0.2);
  return 0;
}
function boardAt(t) {
  const on = t > T.turn - 0.25, k = seg(t, T.turn - 0.25, T.turn + 0.1);
  advert.visible = !on || k < 1; advert.children.forEach(m => { m.material.opacity = 1 - k; });
  panelM.color.setHex(on ? 0x0E1426 : 0xF2B233); base.visible = barI.visible = on;
  const now = nowAt(t);
  for (let d = 0; d < ND; d++) {
    const u = c01(now - d), x = barX(d, now);
    if (u <= 0 || x < BX - 5.95) { barI.setMatrixAt(d, _m4.makeScale(0, 0, 0)); continue; }
    const v = V[d], hl = hiOf(d, t), puls = 1 + 0.08 * hl * Math.sin(t * 9), h = Math.max(0.05, Math.abs(v) * KH * eo(u) * puls), y = Y0 + Math.sign(v) * h / 2;
    _p.set(x, y, BZ + 0.1); _s.set(0.34 * (1 + 0.3 * hl), h, 1); barI.setMatrixAt(d, _m4.compose(_p, _q.identity(), _s));
    _c.setHex(v >= 0 ? 0x3BE08E : 0xFF5A4E); if (Math.abs(v) < 2) _c.lerp(new THREE.Color(0x0E1426), 0.38); if (hl) _c.lerp(_w, 0.3 * hl * (0.6 + 0.4 * Math.sin(t * 8))); barI.setColorAt(d, _c);
  }
  barI.instanceMatrix.needsUpdate = true; if (barI.instanceColor) barI.instanceColor.needsUpdate = true;
}

// ───────────────────────── buses: the three at once (H1-H3), the late one and the one that catches it (A, B), the three at the end (C-E)
// A bus comes in from the west, brakes, waits at stopX, and pulls away at tGo.
function drive(t, stopX, tStop, tGo = 1e9, v = 14, dec = 3.0, acc = 3.0) {
  if (t >= tGo) { const d = t - tGo; return stopX + 0.5 * acc * d * d; }
  if (t >= tStop) return stopX;
  const dt = tStop - t, tb = v / dec;
  if (dt < tb) return stopX - 0.5 * dec * dt * dt;
  return stopX - 0.5 * dec * tb * tb - v * (dt - tb);
}
const BUSX = {
  H1: t => drive(t, 6.0, 2.3, 4.6, 14, 3, 8), H2: t => drive(t, -6.5, 2.9, 4.7, 14, 3, 8), H3: t => drive(t, -19.0, 3.7, 4.8, 16, 3, 8),
  A: t => drive(t, 5.0, T.aStop, T.aGo, 14, 3, 5), B: t => drive(t, -7.2, T.caught, T.bGo, 14, 3, 5),
  C: t => drive(t, 6.0, T.stop10), D: t => drive(t, -6.5, T.past), E: t => drive(t, -19.0, T.first, 1e9, 10, 3),
};
const BUS = {}; for (const k in BUSX) { const b = bus(0xC8423A); b.castShadow = true; scene.add(b); BUS[k] = b; }
const doorX = k => BUSX[k] ? (t => BUSX[k](t) + 4.1) : null;

// ───────────────────────── people: you, the crowd at the stop, and people walking by
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.14 });
const mkP = (rr, o = {}) => { const m = person(Object.assign({ robe: TOPS[Math.floor(rr() * TOPS.length)], skin: SKIN[Math.floor(rr() * SKIN.length)], short: HAIR[Math.floor(rr() * HAIR.length)], s: 0.93 + rr() * 0.12 }, o)); m.castShadow = true; m.userData.s0 = m.scale.x; scene.add(m); return m; };
const you = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }); you.material = YOU_MAT; you.castShadow = true; scene.add(you);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.78, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); scene.add(youRing);
const YSPOT = [7.2, -4.9];
// which way you face: the road while you wait; down the road (west) when you look for two more; the board after the wild day; west again at the end
function youFace(t) {
  const road = -Math.PI / 2 + 0.2 * Math.sin(t * 0.5), west = Math.PI - 0.15, boardF = Math.PI / 2;
  if (t < T.two10 - 0.3) return lerp(road, -Math.PI / 2 - 0.5, win(t, T.b9, T.b10 + 0.5, 0.4, 0.4));   // turned a little toward the board while it shows the count
  if (t < T.after10 + 0.1) return lerp(road, west, eio(seg(t, T.two10 - 0.3, T.two10 + 0.3)));
  if (t < T.maybe1) return lerp(west, boardF, eio(seg(t, T.after10 + 0.1, T.after10 + 0.6)));
  return lerp(boardF, west, eio(seg(t, T.maybe1, T.maybe1 + 0.6)));
}
const SPOTS = [[6.0, -4.6], [4.8, -4.75], [3.6, -4.6], [2.4, -4.8], [1.2, -4.65], [5.4, -5.7], [4.2, -5.9], [3.0, -5.75], [1.8, -6.0], [0.4, -5.4], [-0.4, -4.7], [8.0, -6.4], [9.2, -6.3], [6.6, -6.5], [2.6, -6.7], [0.9, -6.6]];
// each person's appearances: arrive at a spot at tA (walking in for `walk` s from the side `from`), board a bus at tb (door at doorX(t))
const crowd = SPOTS.map((sp, i) => {
  const rr = rng(900 + i), ph = [];
  if (i < 8) ph.push({ sp, tA: -5, walk: 2, from: 1, tb: 2.3 + i * 0.12, door: doorX('H1') });                       // the hook: all on the first bus
  if (i < 12) ph.push({ sp, tA: 6.4 + i * 0.07, walk: 1.8, from: i % 2 ? 1 : -1, tb: null, door: doorX('A') });     // the crowd that waits for the late bus
  else ph.push({ sp, tA: T.more4 + 0.05 + (i - 12) * 0.22, walk: 1.5, from: i % 2 ? 1 : -1, tb: null, door: doorX('A') });   // "more people"
  if (i < 7) ph.push({ sp: SPOTS[[0, 3, 1, 5, 2, 8, 10][i]], tA: T.b6 + 1.6 + i * 0.2, walk: 2.0, from: i % 2 ? -1 : 1, tb: null, door: null });   // the next crowd
  return { m: mkP(rr), ph };
});
// boarding order for bus A: nearest the door first, one every 0.23 s
{ const ord = crowd.map((c, i) => i).sort((a, b) => Math.hypot(SPOTS[a][0] - 9.1, SPOTS[a][1] + 3.3) - Math.hypot(SPOTS[b][0] - 9.1, SPOTS[b][1] + 3.3));
  ord.forEach((i, k) => { const p = crowd[i].ph.find(q => q.door && q.tA > 0); p.tb = T.loading + 0.05 + k * 0.23; }); }
function crowdAt(c, t) {                                                                  // [x, z, moving, visible, boarding]
  for (const p of c.ph) {
    const t0 = p.tA - p.walk;
    if (t < t0) continue;
    if (p.tb != null && t >= p.tb + 1.35) continue;
    if (p.tb != null && t >= p.tb) { const u = seg(t, p.tb, p.tb + 1.25), dx = p.door(t), dz = -3.3; return [lerp(p.sp[0], dx, eio(u)), lerp(p.sp[1], dz, eio(u)), 1, 1 - seg(t, p.tb + 1.1, p.tb + 1.3), 1, Math.atan2(-(dz - p.sp[1]), dx - p.sp[0])]; }
    if (t >= p.tA) return [p.sp[0], p.sp[1], 0, 1, 0, null];
    const u = seg(t, t0, p.tA), sx = p.sp[0] + p.from * 13, e = eo(u); return [lerp(sx, p.sp[0], e), lerp(-8.6, p.sp[1], sm(0.6, 1, u)), 1, 1, 0, p.from > 0 ? Math.PI - 0.3 * (1 - sm(0.6, 1, u)) : 0.3 * (1 - sm(0.6, 1, u))];
  }
  return [0, 0, 0, 0, 0, null];
}
const WALK = []; { const rr = rng(77); for (let i = 0; i < 7; i++) WALK.push({ m: mkP(rr), z: -9.7 - rr() * 0.5, dir: i % 2 ? 1 : -1, v: 1.2 + rr() * 0.4, x0: -46 + rr() * 92 }); }
const wrap = x => ((x + 60) % 120 + 120) % 120 - 60;
const CARS = []; { const CC = [0x3B6FB8, 0xE8E2D0, 0x2FA39A]; for (let i = 0; i < 2; i++) { const b = new GB(), col = CC[i], L = 4.3; b.box(L, 0.72, 1.82, col, 0, 0.68, 0); b.box(L * 0.46, 0.66, 1.62, col, -L * 0.05, 1.36, 0); b.box(L * 0.46 + 0.04, 0.46, 1.64, 0x26303A, -L * 0.05, 1.38, 0); for (const x of [L * 0.32, -L * 0.32]) for (const z of [0.86, -0.86]) b.cyl(0.36, 0.36, 0.26, 10, 0x1E2226, x, 0.36, z, Math.PI / 2, 0, 0); const m = b.mesh(); m.castShadow = true; m.rotation.y = Math.PI; scene.add(m); CARS.push({ m, x0: [40, 95][i], v: [8, 9.5][i] }); } }

// ───────────────────────── camera path (spherical keys around a target; `dn` puts the subject that many degrees below the middle of the frame)
// The first 10 seconds change picture about every 1.5 s: a quick move (mv 3) on a word.
const CAM = [
  { t: 0, tg: [-2.0, 1.7, -4.2], d: 30, az: 82, el: 16, dn: 2.4 },                                     // frame 0: over the pavement, down the road: the crowd and you, three buses rolling in
  { t: 1.45, tg: [-5.0, 1.7, -4.0], d: 32, az: 84, el: 15, dn: 2.4 },
  { t: T.once - 0.1, tg: [-4.0, 1.6, -4.0], d: 30, az: 80, el: 15, dn: 2.6 },                            // all three in a row
  { t: T.turn - 0.05, tg: [5.0, 2.2, -4.4], d: 25, az: 58, el: 13, dn: 2.4, mv: 3 },                     // the first bus takes everybody
  { t: T.worst + 1.05, tg: [BX, BY - 0.6, BZ], d: 42, az: 6, el: 6.5, dn: -2.0, mv: 1 },                  // the turn: up to the board, three wild days arrive at once
  { t: T.same + 0.55, tg: [BX + 0.4, BY - 0.6, BZ], d: 40, az: 8, el: 6.5, dn: -2.0 },
  { t: T.why + 0.95, tg: [-1.0, 0.6, -3.8], d: 30, az: 85, el: 44, dn: 1.0, mv: 1 },                    // "here's why": up over the stop, the late bus rolls in                     // "here's why": back over the pavement, the late bus rolls in
  { t: T.more4 + 0.25, tg: [3.0, 0.6, -4.2], d: 25, az: 82, el: 46, dn: 1.0, mv: 3 },                    // more people at the stop
  { t: T.slows + 0.2, tg: [6.0, 0.6, -3.8], d: 25, az: 80, el: 48, dn: -4.5 },                           // loading, slowly
  { t: T.dozen + 0.1, tg: [1.0, 0.6, -3.6], d: 33, az: 84, el: 46, dn: -4.5, mv: 3 },                   // the next bus catches up (the strip sits under it)
  { t: T.caught + 0.6, tg: [0.5, 0.6, -3.6], d: 32, az: 85, el: 44, dn: -4.5 },
  { t: T.market6 + 0.6, tg: [BX, BY - 2.6, BZ + 0.5], d: 44, az: 4, el: 6.5, dn: -1.2, mv: 1 },          // "now look at the market": the board, the stop under it
  { t: T.everyone + 0.3, tg: [BX + 1.0, 6.5, BZ + 4.5], d: 34, az: 4, el: 3, dn: 0.5 },
  { t: T.rush + 0.25, tg: [BX + 1.0, BY - 0.8, BZ], d: 37, az: 6, el: 6, dn: -2.2, mv: 3 },              // the rush: the next days come wild
  { t: T.quiet + 0.35, tg: [XR - 0.6, BY - 0.4, BZ], d: 25, az: 9, el: 5, dn: -1.0, mv: 3 },              // rehook: the quiet day, close
  { t: T.end8 + 0.2, tg: [XR - 0.9, BY - 0.4, BZ], d: 24, az: 11, el: 5, dn: -1.0 },
  { t: T.isnt + 0.45, tg: [BX + 0.8, BY - 0.6, BZ], d: 40, az: 5, el: 6, dn: -4.2, mv: 3 },               // "it isn't": two more wild days; the count sits under the board
  { t: T.worst9 + 0.3, tg: [BX + 0.4, BY - 0.6, BZ], d: 42, az: 2, el: 6, dn: -4.2 },
  { t: T.stop10 + 0.5, tg: [-2.0, 1.6, -4.0], d: 30, az: 83, el: 15, dn: 2.4, mv: 1 },                   // back over the pavement: the first bus is here
  { t: T.two10 + 0.35, tg: [-12.0, 1.8, -3.4], d: 36, az: 86, el: 12, dn: 2.2, mv: 3 },                   // you look down the road: two more are coming
  { t: T.after10 + 0.45, tg: [BX + 0.5, BY - 3.5, BZ + 1.5], d: 47, az: 10, el: 7, dn: -0.5, mv: 3 },      // after a wild day: the board, and you under it
  { t: T.none + 0.4, tg: [BX + 0.5, BY - 3.5, BZ + 1.5], d: 46, az: 12, el: 7, dn: -0.5 },
  { t: T.maybe1 + 0.9, tg: [-6.0, 1.6, -3.4], d: 34, az: 84, el: 22, dn: 6.0, mv: 1 },                    // the last card: down the road, the other two pull in behind the first
  { t: DUR + 0.4, tg: [-7.5, 1.6, -3.4], d: 36, az: 85, el: 22, dn: 6.0 },
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const d = lerp(a.d, b.d, u), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.01 * d, Math.sin(t * 1.3 + 1) * 0.007 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 1.2), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, banner, labels)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }      // screen positions are written as if there were no banner
const YMIN = SH ? 700 : 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1540) => place(e, c01((p[0] - 150) / 780) * 780 + 150, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);   // a label pinned to a point in the world (never under the banner or the captions)
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));
const sj = x => { const k = Math.round(x / 8); return k > 0 && x > k * 8 - 1 / 30 && x <= k * 8 + 0.02 ? k * 8 - 0.07 : x; };
const chunks = [];
{
  let clause = []; let si = 0;
  const flush = () => { const n = clause.length; if (!n) return; const k = Math.ceil(n / 3); let i = 0; for (let c = 0; c < k; c++) { const size = Math.ceil((n - i) / (k - c)); chunks.push({ ws: clause.slice(i, i + size) }); i += size; } clause = []; };
  for (const w of TIM.words) { if (w.si !== si) { flush(); si = w.si; } clause.push(w); if (/[.,?!:]$/.test(w.t)) flush(); }
  flush();
  chunks.forEach(c => { c.s = sj(c.ws[0].s - 0.07); c.e = c.ws[c.ws.length - 1].e; });
  chunks[0].s = -1;                                              // the first words are on the cover frame
  chunks.forEach((c, i) => { const nx = chunks[i + 1]; c.hide = nx ? Math.min(nx.s, c.e + 0.5) : c.e + 0.8; });
}
const capEl = document.getElementById('cap'); let capIdx = -2; if (SH) capEl.style.top = (300 + SH) + 'px';
function updateCaption(t) {
  let idx = -1; for (let i = 0; i < chunks.length; i++) if (t >= chunks[i].s && t < chunks[i].hide) { idx = i; break; }
  if (idx !== capIdx) { capIdx = idx; capEl.innerHTML = idx < 0 ? '' : chunks[idx].ws.map(w => `<span class="w${w.kw ? ' kw' : ''}">${w.t.replace(/&/g, '&amp;')}</span>`).join(''); }
  if (idx < 0) return;
  const c = chunks[idx], spans = capEl.children, cover = idx === 0 && t < c.ws[0].s - 0.05;
  c.ws.forEach((w, i) => { const nx = c.ws[i + 1]; const st = cover ? 'cur' : t < sj(w.s - 0.05) ? 'fut' : (nx && t >= sj(nx.s - 0.05)) ? 'said' : 'cur'; const cl = 'w' + (w.kw ? ' kw' : '') + (st === 'cur' ? '' : ' ' + st); if (spans[i].className !== cl) spans[i].className = cl; });
}
const mark = l => l.replace(/\*([^*]+)\*/g, '<em>$1</em>');
banEl = BAN ? mk('ban', (BAN.sub ? `<div class="s">${BAN.sub}</div>` : '') + `<div class="n">${BAN.lines.map(mark).join('\n')}</div>`) : null;
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
.tag.red{color:#fff;background:#E2473C;border-color:#E2473C;}
.tag.num{font:800 46px/1 'JBM',monospace;letter-spacing:0;padding:10px 20px 8px;border-radius:14px;}
.tag.num small{font:700 20px/1 'Inter',sans-serif;letter-spacing:.14em;text-transform:uppercase;margin-left:10px;vertical-align:6px;}
.tag b{font:800 26px/1 'JBM',monospace;letter-spacing:0;}
.arw{font:800 54px/1 'JBM',monospace;color:#3BE08E;text-shadow:0 2px 0 rgba(5,7,20,.6),0 0 14px rgba(5,7,20,.7);}
.arw.dn{color:#FF6B5E;}
.pnl{width:920px;box-sizing:border-box;padding:26px 40px 26px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.pnl .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#FFD27A;}
.pnl .t b{font:800 30px/1 'JBM',monospace;letter-spacing:0;color:#fff;margin:0 3px;vertical-align:-2px;}
.pnl .f{margin-top:8px;font:700 34px/1.22 'Figtree',sans-serif;color:#fff;}
.pnl .f b{font:800 42px/1 'JBM',monospace;color:#FFC84A;margin:0 4px;}
.pnl .sub{margin-top:10px;font:500 21px/1.25 'Inter',sans-serif;letter-spacing:.02em;color:rgba(255,255,255,.72);}
.rt .bx{position:relative;width:840px;height:112px;margin:12px auto 0;}
.rt .road{position:absolute;left:0;right:0;top:76px;height:10px;border-radius:5px;background:rgba(255,255,255,.16);}
.rt .st{position:absolute;top:68px;width:26px;height:26px;margin-left:-13px;border-radius:50%;background:#2A2F45;border:3px solid rgba(255,255,255,.5);box-sizing:border-box;}
.rt .st.on{background:#FFD27A;border-color:#FFD27A;}
.rt .bus{position:absolute;top:22px;width:62px;height:40px;margin-left:-31px;border-radius:9px 13px 6px 6px;background:#E2473C;box-shadow:inset 0 -7px 0 #9A2A24;}
.rt .bus:before{content:'';position:absolute;left:6px;right:8px;top:7px;height:10px;border-radius:3px;background:#BFE3F2;}
.rt .bus:after{content:'';position:absolute;left:-1px;right:-1px;bottom:-7px;height:9px;background:radial-gradient(circle at 12px 4px,#1E2226 5px,transparent 6px),radial-gradient(circle at 50px 4px,#1E2226 5px,transparent 6px);}
.rt .bus i{position:absolute;left:50%;top:-24px;transform:translateX(-50%);font:800 18px/1 'Inter',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#FFD27A;white-space:nowrap;font-style:normal;}
.rt .bus.b i{color:#C9CFDA;}
.pf .lab{margin:16px 0 10px;font:700 20px/1 'Inter',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.75);text-align:left;}
.pf .row{display:flex;justify-content:space-between;}
.pf .row i{display:block;width:70px;height:54px;border-radius:10px;box-sizing:border-box;}
.pf .row.r i{background:#E2473C;}
.pf .row.g i{background:#2B8F60;}
.pf .row.g i.hl{background:#3BE08E;box-shadow:0 0 0 4px #FFD27A;}
.pf .link{height:0;overflow:visible;position:relative;}
.pf .link span{position:absolute;left:50%;top:-6px;transform:translate(-50%,-50%);font:800 20px/1 'Inter',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#1C1300;background:#F7A600;padding:8px 14px 7px;border-radius:9px;white-space:nowrap;}
`}));
const youTag = mk('tag am', 'you'), waitTag = mk('tag grey', 'waited ages');
const numTag = ['H1', 'H2', 'H3'].map((k, i) => mk('tag num red', `${i + 1}`));
const boardTag = mk('tag grey', 'an example market · daily moves'), wild3Tag = mk('tag red', '<b>3</b> wild days · at once');
const chipA = mk('chip am', 'same thing · when you trade');
const lateTag = mk('tag red', '<b>2</b> min late'), moreTag = mk('tag am', 'more people'), loadTag = mk('tag grey', 'loading…'), nextTag = mk('tag grey', 'next bus · on time');
const wildTag = mk('tag red', 'a wild day'), nextDaysTag = mk('tag red', 'the next days'), quietTag = mk('tag grey', 'a quiet day'), twoTag = mk('tag red', 'then two more');
const rehookChip = mk('chip am', 'it feels like the end');
const twoMoreTag = mk('tag am', '<b>2</b> more coming'), wild10Tag = mk('tag red', 'a wild day'), noneTag = mk('tag grey', 'more? none');
const ARW = []; { const rr = rng(4242); for (let i = 0; i < 24; i++) ARW.push({ e: mk('arw' + (rr() < 0.5 ? ' dn' : ''), ''), d: rr() * 0.5 }); ARW.forEach(a => { a.e.textContent = a.e.className.includes('dn') ? '▼' : '▲'; }); }
// the route strip: twelve stops; the late bus in front, the next one behind it, the gap from odds.py
const GAP = [8.0, 7.6, 7.1, 6.6, 6.0, 5.4, 4.6, 3.8, 2.9, 1.8, 0.6, 0.0, 0.0];
const RT = mk('pnl rt', `<div class="t">the next bus · stop by stop</div><div class="bx"><div class="road"></div>${Array.from({ length: 12 }, (_, i) => `<div class="st" style="left:${(4 + i * 92 / 11).toFixed(2)}%"></div>`).join('')}<div class="bus b"><i>next</i></div><div class="bus a"><i>late</i></div></div><div class="f">gap to the next bus: <b>8</b> min</div><div class="sub">our model: 10 min apart, 2 riders a minute, 3 s each to board</div>`);
const RTst = [...RT.querySelectorAll('.st')], RTa = RT.querySelector('.bus.a'), RTb = RT.querySelector('.bus.b'), RTf = RT.querySelector('.f'), RTt = RT.querySelector('.t');
// the proof: J.P. Morgan's count, as two rows of ten days
const HL = [0, 1, 3, 4, 6, 8];
const PF = mk('pnl pf', `<div class="t">S&amp;P 500 · <b>2006</b>–<b>2025</b></div><div class="lab">its <b>10</b> worst days</div><div class="row r">${'<i></i>'.repeat(10)}</div><div class="lab">its <b>10</b> best days</div><div class="link"><span>within 2 weeks</span></div><div class="row g">${Array.from({ length: 10 }, () => '<i></i>').join('')}</div><div class="f"><b>6</b> of the <b>10</b> best came within <b>2</b> weeks of the worst</div><div class="sub">J.P. Morgan Asset Management · Guide to Retirement 2026</div>`);
const PFr = [...PF.querySelectorAll('.row.r i')], PFg = [...PF.querySelectorAll('.row.g i')], PFf = PF.querySelector('.f'), PFs = PF.querySelector('.sub'), PFl = PF.querySelector('.link span');
PF.querySelectorAll('.lab b').forEach(b => { b.style.cssText = "font:800 24px/1 'JBM',monospace;letter-spacing:0;color:#fff;"; });
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Buses: our model (10 min apart, 2 riders a minute, 3 s each). The board: an example.\n6 of 10: J.P. Morgan, Guide to Retirement 2026, S&P 500 2006-2025. Not advice.';
const setTxt = (e, s) => { if (e.innerHTML !== s) e.innerHTML = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  // the hook: you have waited ages; the buses get their numbers as they come
  putW(youTag, proj(YSPOT[0], 2.3, YSPOT[1]), Math.max(win(t, -1, T.turn + 0.3, 0.01, 0.2), win(t, T.stop10 + 0.3, T.maybe1 - 0.1, 0.25, 0.25)), 1);
  putW(waitTag, proj(YSPOT[0] - 0.2, 3.15, YSPOT[1]), win(t, -1, T.bus1 + 0.35, 0.01, 0.2), 1);
  ['H1', 'H2', 'H3'].forEach((k, i) => { const t0 = [0.75, T.beat2, T.three][i], x = BUSX[k](t); setTxt(numTag[i], t < T.once + 0.25 ? `${i + 1}` : `${i + 1}<small>${i ? 'empty' : 'full'}</small>`); putW(numTag[i], proj(x, 4.3, LB), win(t, t0, T.turn + 0.15, 0.12, 0.2), pop(t, t0, 0.3)); });
  // the turn: the board
  putW(boardTag, proj(BX - 2.6, BY - BH / 2 + 0.55, BZ + 0.2), Math.max(win(t, T.turn + 0.25, T.why + 0.2, 0.2, 0.2), win(t, T.b6 + 0.4, T.rush - 0.1, 0.2, 0.2)), 1);
  putW(wild3Tag, proj(BX + 1.6, BY + 3.75, BZ + 0.2), win(t, T.same, T.why + 0.3, 0.15, 0.2), pop(t, T.same));
  put(chipA, W / 2, 1230, win(t, T.trading, T.why - 0.05, 0.2, 0.2), pop(t, T.trading));
  // the late bus, the crowd, the loading, the next bus
  putW(lateTag, proj(BUSX.A(t) + 1.0, 4.3, LB), win(t, T.two4, T.caught + 0.2, 0.15, 0.25), pop(t, T.two4));
  putW(moreTag, proj(4.2, 2.9, -5.9), win(t, T.more4, T.b5 + 0.2, 0.15, 0.2), pop(t, T.more4));
  putW(loadTag, proj(9.0, 3.3, -3.4), win(t, T.loading + 0.1, T.caught - 0.2, 0.15, 0.2), pop(t, T.loading + 0.1) * (1 + 0.05 * Math.sin(t * 7)));
  { const caught = t > T.caught - 0.05; setTxt(nextTag, caught ? 'caught up' : 'next bus · on time'); setCls(nextTag, 'abs tag ' + (caught ? 'am' : 'grey')); putW(nextTag, proj(BUSX.B(t) + 0.5, 4.3, LB), win(t, T.next5 - 0.25, T.b6 + 0.4, 0.15, 0.25), pop(t, caught ? T.caught - 0.05 : T.next5 - 0.25)); }
  // the strip: a dozen stops, the gap shrinking
  { const o = win(t, T.b5 + 0.15, T.b6 + 0.2, 0.25, 0.3), u = eio(seg(t, T.dozen - 0.05, T.caught + 0.25)), s = u * 11, si = Math.min(11, Math.floor(s)), fr = s - si;
    const g = lerp(GAP[si], GAP[Math.min(12, si + 1)], fr), ax = 4 + s * 92 / 11, bx = Math.min(ax - 7.5, 4 + (s - 3 * g / 8) * 92 / 11);
    RTa.style.left = ax.toFixed(2) + '%'; RTb.style.left = bx.toFixed(2) + '%'; RTb.style.opacity = c01((bx + 2) / 5).toFixed(2);
    RTst.forEach((e, i) => setCls(e, 'st' + (i <= s + 0.05 ? ' on' : '')));
    setTxt(RTt, t < T.dozen - 0.05 ? 'the next bus · stop by stop' : `stop <b>${Math.max(1, Math.round(s) + 1)}</b> of <b>12</b>`);
    setTxt(RTf, g < 0.05 ? 'gap to the next bus: <b>0</b> · caught up' : `gap to the next bus: <b>${g.toFixed(1)}</b> min`);
    put(RT, W / 2, 1335, o, pop(t, T.b5 + 0.15)); }
  // the market: a wild day, everyone trades, the next days are wild, a quiet day, then two more
  const now = nowAt(t);
  putW(wildTag, proj(barX(47, now), Y0 - 3.4, BZ + 0.2), win(t, T.wild7 + 0.1, T.rush, 0.15, 0.2), pop(t, T.wild7 + 0.1));
  putW(nextDaysTag, proj(barX(49, now), BY + 3.55, BZ + 0.2), win(t, T.wild7b, T.rehook + 0.1, 0.15, 0.2), pop(t, T.wild7b));
  putW(quietTag, proj(barX(51, now), Y0 + 1.15, BZ + 0.2), win(t, T.quiet + 0.25, T.isnt + 0.3, 0.15, 0.2), pop(t, T.quiet + 0.25));
  put(rehookChip, W / 2, 412, win(t, T.feels - 0.1, T.isnt, 0.18, 0.2), pop(t, T.feels - 0.1));
  putW(twoTag, proj(BX + 2.4, BY + 3.4, BZ + 0.2), win(t, T.isnt + 0.35, T.six + 0.2, 0.15, 0.2), pop(t, T.isnt + 0.35));
  { const people = []; crowd.forEach((c, i) => { const p = crowdAt(c, t); if (p[3] > 0.5 && !p[4]) people.push([p[0], p[1]]); }); people.push([YSPOT[0], YSPOT[1]]); WALK.forEach(w => { const x = wrap(w.x0 + w.dir * w.v * t); if (Math.abs(x) < 26) people.push([x, w.z]); });
    // every trade is an arrow that pops over a head and flies up into the board, where the next days come in wild
    ARW.forEach((a, i) => { const pp = people.length ? people[i % people.length] : null; if (!pp) { a.e.style.opacity = 0; return; } const t0 = T.everyone + a.d + (i >= people.length ? 0.35 : 0), fly = eio(seg(t, t0 + 0.35, t0 + 1.55)), o = win(t, t0, t0 + 1.45, 0.1, 0.2);
      const p = proj(pp[0], 2.55, pp[1]), q = proj(BX + 4.2 + (i % 5 - 2) * 0.35, Y0 + (i % 2 ? 1.2 : -1.2), BZ + 0.2); place(a.e, lerp(p[0], q[0], fly), lerp(p[1] - 10, q[1], fly), p[2] ? o : 0, pop(t, t0, 0.25) * (1 - 0.35 * fly)); }); }
  // the proof
  { const o = win(t, T.six - 0.35, T.b10 + 0.15, 0.25, 0.3);
    PFr.forEach((e, i) => { e.style.opacity = (t < T.six - 0.3 + i * 0.04 ? 0 : 1).toFixed(2); });
    PFg.forEach((e, i) => { const hl = HL.includes(i); e.style.opacity = (t < T.best - 0.15 + i * 0.04 ? 0 : hl || t < T.within ? 1 : 0.4).toFixed(2); setCls(e, hl && t > T.six + 0.1 + HL.indexOf(i) * 0.08 ? 'hl' : ''); });
    PFl.style.opacity = seg(t, T.within, T.within + 0.25).toFixed(2); PFf.style.opacity = seg(t, T.within + 0.2, T.within + 0.5).toFixed(2); PFs.style.opacity = seg(t, T.worst9, T.worst9 + 0.3).toFixed(2);
    put(PF, W / 2, 1255, o, pop(t, T.six - 0.35)); }
  // the end: the first bus, two more coming; the board after a wild day
  putW(twoMoreTag, proj(-30, 4.6, LB), win(t, T.two10, T.after10 + 0.2, 0.15, 0.2), pop(t, T.two10));
  putW(wild10Tag, proj(barX(64, now), Y0 - 3.3, BZ + 0.2), win(t, T.wild10 + 0.1, T.maybe1, 0.15, 0.2), pop(t, T.wild10 + 0.1));
  putW(noneTag, proj(barX(64, now) - 2.8, BY + 2.4, BZ + 0.2), win(t, T.none, T.maybe1, 0.15, 0.2), pop(t, T.none));
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 790, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function placePerson(m, x, z, moving, t, ph, vis = 1) {
  m.visible = vis > 0.01; if (!m.visible) return; m.position.set(x, 0.18 + Math.abs(Math.sin(t * 9 + ph)) * 0.09 * moving, z); m.scale.setScalar((m.userData.s0 ?? 1) * Math.max(0.001, vis));
}
function renderAt(t) {
  const s = skyAt(t);
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  for (const k in BUSX) { const x = BUSX[k](t); BUS[k].position.set(x, 0, LB); BUS[k].visible = x > -95 && x < 150; }
  CARS.forEach(c => { const x = wrap(c.x0 - c.v * t) * 1.6; c.m.position.set(x, 0, LC); c.m.visible = Math.abs(x) < 90; });
  // you
  placePerson(you, YSPOT[0], YSPOT[1], 0, t, 0.3); you.rotation.y = youFace(t);
  youRing.position.set(YSPOT[0], 0.21, YSPOT[1]); youRing.scale.setScalar(1.2 + 0.08 * Math.sin(t * 5));
  YOU_MAT.emissiveIntensity = 0.14 + 0.25 * (s.glow || 0);
  // the crowd: waiting faces the road, walking faces where it goes, boarding faces the door
  crowd.forEach((c, i) => { const p = crowdAt(c, t); placePerson(c.m, p[0], p[1], p[2], t, i * 1.3, p[3]); if (!c.m.visible) return;
    c.m.rotation.y = p[5] != null ? p[5] : -Math.PI / 2 + 0.35 * Math.sin(t * 0.4 + i) + (i % 2 ? 0.3 : -0.25) + (t > T.everyone && t < T.rush + 0.5 ? 0.6 * Math.sin(t * 3 + i) : 0); });
  WALK.forEach((w, i) => { const x = wrap(w.x0 + w.dir * w.v * t); placePerson(w.m, x, w.z, 1, t, i, Math.abs(x) < 58 ? 1 : 0); w.m.rotation.y = w.dir > 0 ? 0 : Math.PI; });
  boardAt(t);
  setCamera(t);
  dome.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(150, Math.max(18, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 340, camTg.y + sd[1] * 340, camTg.z + sd[2] * 340);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = SOLIDS.map(([x0, x1, z0, z1, h]) => [x0, x1, z0, z1, 0, h, 'building']); boxes.push([BX - BW / 2 - 1, BX + BW / 2 + 1, BZ - 1.0, BZ + 1.0, 0, BY + BH / 2 + 1, 'billboard']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (c.x > x0 - 0.7 && c.x < x1 + 0.7 && c.z > z0 - 0.7 && c.z < z1 + 0.7 && c.y > y0 - 0.7 && c.y < y1 + 0.7) { hit = nm; break; }
    for (const k in BUSX) { const bx = BUSX[k](t); if (!hit && Math.abs(c.x - bx) < 6.5 && Math.abs(c.z - LB) < 2.2 && c.y < 4) hit = 'bus ' + k; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
// sound cues: when each bar lands on the board, when each person boards, when buses stop and go, when the arrows pop
const barIn = []; for (let d = 24; d < ND; d++) { for (let f = 0; f < DUR * 30; f++) { const tt = f / 30; if (nowAt(tt) >= d + 0.6) { barIn.push([r3(tt), Math.abs(V[d]) >= 2 ? (V[d] > 0 ? 1 : -1) : 0]); break; } } }
window.CUES = { T, DUR, open: OPEN, arm: 'N', barIn: barIn.filter(b => b[1] !== 0 || (b[0] > T.b6 && b[0] < T.b7)),
  boards: crowd.flatMap(c => c.ph.filter(p => p.tb != null).map(p => r3(p.tb + 1.2))).sort((a, b) => a - b),
  arrivals: crowd.flatMap(c => c.ph.map(p => r3(p.tA))).filter(x => x > 0).sort((a, b) => a - b),
  stops: { H1: 2.3, H2: 2.9, H3: 3.7, A: r3(T.aStop), B: r3(T.caught), C: r3(T.stop10), D: r3(T.past), E: r3(T.first) },
  goes: { H1: 4.6, H2: 4.7, H3: 4.8, A: r3(T.aGo), B: r3(T.bGo) },
  arrows: ARW.map(a => r3(T.everyone + a.d)).sort((a, b) => a - b), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
