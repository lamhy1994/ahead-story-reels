// The Neighbour's Cheer — episode 58 (turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a street on match day, the stadium at the far end. Every garden along the street has a screen out for the match,
// all facing up the street: the pub near the stadium, your neighbour next door (live TV), and you at the near end (a stream). The goal reaches
// the pub first, then your neighbour, then you. At the turn the stadium's big screen becomes a price chart: market news comes down the same
// street. "Here's why": the stream is cut into chunks that hop through relay masts to your house, while live TV goes straight to the
// neighbour's aerial. Market news: the people nearest the news buy first and their arrows lift the line on the big screen. Your phone shows
// the jump as if it were the start; it is the neighbour's cheer. The proof is Busse & Green's minute. At the end your screen says REPLAY.
import * as THREE from 'three';
import { SKIN, rng, GB, person, sofa, lamp, bushTree, house } from './kit.js';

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
const R = rng(20261258);
const OPEN = Object.assign({ words: 'clock', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                         // the second event: a phone in your garden lights up with GOAL while your screen still shows the attack
  seconds: wt(1, 'Seconds') - 0.1, goal1: wt(1, 'goal') - 0.1, screen1: wt(1, 'screen') - 0.1, neighbour1: wt(1, 'neighbour') - 0.1, already: wt(1, 'already') - 0.1, cheering: wt(1, 'cheering') - 0.1,
  turn: S(2) - 0.05, late2: wt(2, 'late') - 0.1, trade2: wt(2, 'trade') - 0.1, news2: wt(2, 'news') - 0.1,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, stream4: wt(4, 'stream') - 0.1, match4: wt(4, 'match') - 0.1, chopped: wt(4, 'chopped') - 0.1, sent: wt(4, 'sent') - 0.1, internet: wt(4, 'internet') - 0.1,
  b5: S(5) - 0.05, twenty5: wt(5, 'twenty') - 0.1, behind: wt(5, 'behind') - 0.1, live5: wt(5, 'live') - 0.1, tv5: wt(5, 'TV') - 0.1,
  b6: S(6) - 0.05, market6: wt(6, 'market') - 0.1, news6: wt(6, 'news') - 0.1, same6: wt(6, 'same') - 0.1,
  b7: S(7) - 0.05, first7: wt(7, 'first', 0) - 0.1, buy7: wt(7, 'buy') - 0.1, first7b: wt(7, 'first', 1) - 0.1, their: wt(7, 'their') - 0.1, moves: wt(7, 'moves') - 0.1, price7: wt(7, 'price') - 0.1,
  rehook: S(8) - 0.05, coin: wt(8, 'coin') - 0.1, jumping: wt(8, 'jumping') - 0.1, feed: wt(8, 'feed') - 0.1, feels: wt(8, 'feels') - 0.1, start: wt(8, 'start') - 0.1,
  b9: S(9) - 0.05, isnt: wt(9, "isn't") - 0.1, jump9: wt(9, 'jump') - 0.1, neighbours9: wt(9, "neighbour's") - 0.1, cheer9: wt(9, 'cheer') - 0.1,
  b10: S(10) - 0.05, live10: wt(10, 'live') - 0.1, stocks: wt(10, "stock's") - 0.1, within: wt(10, 'within') - 0.1, minute: wt(10, 'minute') - 0.1,
  b11: S(11) - 0.05, sec11: wt(11, 'seconds') - 0.1, home: wt(11, 'home') - 0.1, know: wt(11, 'know') - 0.1, twenty11b: wt(11, 'Twenty', 1) - 0.1, minutes: wt(11, 'minutes') - 0.1, phone: wt(11, 'phone') - 0.1, dont: wt(11, "don't") - 0.1,
  b12: S(12) - 0.05, maybe1: wt(12, 'Maybe', 0) - 0.1, unlucky: wt(12, 'unlucky') - 0.1, maybe2: wt(12, 'Maybe', 1) - 0.1, watching: wt(12, 'watching') - 0.1, replay: wt(12, 'replay') - 0.1,
  end: E(12),
};
T.use = T.end + 0.3;
// when each screen shows each goal (video time): the stadium first, then the pub, then your neighbour's live TV, then your stream
T.gStad = [-3.4, T.b5 - 1.6, T.b11 - 1.4]; T.gPub = [-2.4, T.b5 - 0.9, T.b11 - 0.8]; T.gNb = [-0.35, T.twenty5 + 0.05, T.sec11 - 0.1]; T.gYou = [T.cheering + 0.2, T.tv5 + 0.15];
T.replay0 = T.maybe2 - 0.2;                                           // your screen replays the first goal under the last line
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 140, 760);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.5, 2600);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 900; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 120, 52, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.4, 0xE8D2B0, 0xC08A55, 1.75, 0, 0.1, 130, 26, 0xFFE0A0, 44),
};
// one afternoon on match day: bright all through, golden for the last line
const SKY = [[0, 'DAY'], [T.b12 - 0.4, 'DAY'], [T.b12 + 2.2, 'GOLDEN'], [DUR + 1, 'GOLDEN']];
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

// ───────────────────────── the street: the road runs along x; gardens and houses on the -z side (fronts at z = -12), a park across the road
// Everything looks up the street toward the stadium at the -x end: the screens face +x, the people face -x.
const FAC = -12.0, SX = -92, SZ = -8, SRAD = 24;                       // the stadium's centre and radius
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x9DB27C })); floor.receiveShadow = true; scene.add(floor);
const world = new GB(), SOLIDS = [];
world.box(200, 0.04, 7.0, 0x50545E, -30, 0.02, 0);                                                       // road
for (let x = -128; x <= 68; x += 6) world.box(3.0, 0.02, 0.18, 0xF2EEE2, x, 0.05, 0);                    // centre dashes
for (const z of [-3.6, 3.6]) world.box(200, 0.22, 0.3, 0xBDB6A8, -30, 0.11, z);                          // kerbs
world.box(200, 0.16, 1.5, 0xD9D2C3, -30, 0.08, -4.5);                                                    // the near pavement
world.box(200, 0.16, 2.4, 0xD9D2C3, -30, 0.08, 4.9);                                                     // far pavement
for (let x = -126; x <= 66; x += 2.4) world.box(0.05, 0.01, 1.5, 0xC6BFAF, x, 0.165, -4.5);
// gardens: grass with a low fence on the pavement side and hedges between neighbours
world.box(150, 0.06, 6.8, 0x86B05E, -20, 0.03, -8.6);
for (let x = -70; x <= 44; x += 1.1) { if ((x > 18.5 && x < 20.6) || (x > 6.2 && x < 8.3) || (x > -16.2 && x < -13.0)) continue; world.box(0.09, 0.8, 0.09, 0xF2EEE2, x, 0.4, -5.25); }
world.box(114, 0.07, 0.06, 0xF2EEE2, -13, 0.72, -5.25);
for (const x of [9.0, -6.4, -27.0, -45.5]) { world.box(0.9, 1.25, 6.6, 0x4E8A4A, x, 0.62, -8.6); world.box(0.75, 0.3, 6.4, 0x5C9A55, x, 1.3, -8.6); }
// the houses behind the gardens (fronts at z = -12); the pub is the wide one with the awning
const HOUSES = [[-62, -46, 0xE8C9A0], [-45, -28, 0xD9826A], [-26, -7, 0x8C5A3C, 'pub'], [-6, 8.5, 0xB9CFD8], [9.5, 24, 0xEBDCC2], [25, 40, 0xC9D8B8], [41, 56, 0xD7A77C]];
{
  const rr = rng(5801);
  for (const [x0, x1, col, kind] of HOUSES) {
    const w = x1 - x0, cx = (x0 + x1) / 2, d = 9, h = kind === 'pub' ? 7.6 : 6.4 + rr() * 1.4;
    const hm = house(w, h, d, { rand: rr, color: col, roof: kind === 'pub' ? 0x3A3F4E : [0x5A5E6C, 0x8A4A3A, 0x4A5A6A][Math.floor(rr() * 3)], front: 1 });
    hm.position.set(cx, 0, FAC - d / 2); scene.add(hm); SOLIDS.push([x0 - 0.3, x1 + 0.3, FAC - d - 0.3, FAC + 0.3, h + 3.2]);
    for (let y = 1.2; y < h - 1.2; y += 2.7) for (let xx = x0 + 1.4; xx < x1 - 1.2; xx += 2.6) world.box(1.2, 1.3, 0.08, 0x3E5068, xx + 0.4, y + 0.4, FAC + 0.05);
    if (kind === 'pub') { world.box(w - 0.4, 0.5, 2.2, 0x2F6B4A, cx, 3.6, FAC + 1.0); world.box(w - 0.4, 0.12, 2.3, 0xF2EEE2, cx, 3.33, FAC + 1.05); world.box(5.6, 1.1, 0.2, 0x1E2A22, cx, 5.0, FAC + 0.12); world.box(5.0, 0.7, 0.22, 0xE8B84A, cx, 5.0, FAC + 0.14); }
  }
}
// aerials on the roofs: your neighbour's catches live TV; yours has a satellite of no use (you watch on a stream)
world.cyl(0.07, 0.07, 3.2, 6, 0x8A8F96, 1.0, 9.4, -15.5); for (let k = 0; k < 4; k++) world.box(1.6 - k * 0.3, 0.06, 0.06, 0x8A8F96, 1.0, 10.2 + k * 0.4, -15.5);
// relay masts behind the houses: the stream's chunks hop through them
const RELAY = [[-44, 19, -28], [-6, 19, -29]];
for (const [x, h, z] of RELAY) { world.box(0.5, h, 0.5, 0x8A8F96, x, h / 2, z); for (let y = 2; y < h; y += 2.4) world.box(1.2, 0.08, 0.08, 0x8A8F96, x, y, z); world.box(2.2, 1.6, 1.6, 0x3A4156, x, h + 0.8, z); world.box(1.8, 0.2, 0.08, 0x3BE08E, x, h + 1.0, z + 0.82); }
// lamps along the near pavement, trees in the park across the road
for (let x = -64; x <= 52; x += 16) { if (x === 0 || x === 16) continue; const l1 = lamp(6.2); l1.position.set(x, 0.16, -4.0); l1.rotation.y = Math.PI / 2; scene.add(l1); }
{ const rr = rng(4313); for (let i = 0; i < 30; i++) { const x = -110 + i * 6.2 + rr() * 2.5, z = 9 + rr() * 22; if (x > -12 && x < 60 && z < 16) continue; const tr = bushTree(4.0 + rr() * 2.4, rr); tr.position.set(x, 0.1, z); scene.add(tr); } }

// ───────────────────────── the stadium at the end of the street, with its big screen facing up the street
const DS = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
{
  const b = new GB(), Hs = 11;
  b.add(new THREE.CylinderGeometry(SRAD, SRAD + 0.8, Hs, 36, 1, true), 0xD3D8E0, new THREE.Matrix4().makeTranslation(SX, Hs / 2, SZ));        // outer wall
  b.add(new THREE.CylinderGeometry(SRAD - 0.4, SRAD * 0.6, Hs - 1.2, 36, 1, true), 0x3B6FB8, new THREE.Matrix4().makeTranslation(SX, (Hs - 1.2) / 2 + 0.6, SZ));   // the stands
  for (let k = 0; k < 36; k++) { const a = k / 36 * Math.PI * 2; b.box(0.5, Hs + 0.4, 0.5, 0xB8BEC8, SX + Math.cos(a) * (SRAD + 0.5), Hs / 2, SZ + Math.sin(a) * (SRAD + 0.5)); }
  b.add(new THREE.RingGeometry(SRAD * 0.7, SRAD + 1.4, 36).rotateX(-Math.PI / 2), 0xE8ECF2, new THREE.Matrix4().makeTranslation(SX, Hs + 0.15, SZ));   // the roof ring
  b.add(new THREE.CircleGeometry(SRAD * 0.6, 32).rotateX(-Math.PI / 2), 0x4FA35A, new THREE.Matrix4().makeTranslation(SX, 0.7, SZ));           // the pitch
  for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const x = SX + dx * (SRAD + 2), z = SZ + dz * (SRAD + 2); b.box(0.9, 26, 0.9, 0x9AA0AA, x, 13, z); b.box(4.2, 2.4, 0.6, 0xF6F2E0, x - dx * 0.4, 26.5, z - dz * 0.4); }
  for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 + 0.2; b.cyl(0.05, 0.05, 2.2, 4, 0xE8ECF2, SX + Math.cos(a) * SRAD, Hs + 1.4, SZ + Math.sin(a) * SRAD); b.box(0.05, 0.7, 1.1, [0xC8423A, 0xF7A600, 0x2FA39A][k % 3], SX + Math.cos(a) * SRAD, Hs + 2.1, SZ + Math.sin(a) * SRAD + 0.55); }
  const m = b.mesh(DS); scene.add(m); SOLIDS.push([SX - SRAD - 3, SX + SRAD + 3, SZ - SRAD - 3, SZ + SRAD + 3, 30]);
}
// the big screen (it shows the match until the turn, then a price chart): on two legs on the stadium's near side, facing +x
const BX = SX + SRAD + 3.0, BY = 18.0, BZ = SZ, BW = 20, BH = 11.2;
{ const b = new GB(); b.box(0.5, BH + 0.7, BW + 0.7, 0x1E222C, BX - 0.3, BY, BZ); for (const z of [-6.5, 6.5]) b.box(0.7, BY - BH / 2 + 0.2, 0.7, 0x5A5F66, BX - 0.4, (BY - BH / 2) / 2, BZ + z); scene.add(b.mesh()); SOLIDS.push([BX - 1.5, BX + 1.0, BZ - BW / 2 - 1, BZ + BW / 2 + 1, BY + BH / 2 + 1]); }
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return { cv, g: cv.getContext('2d'), tx }; }
const BIG = canvasTex(640, 360);
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), new THREE.MeshBasicMaterial({ map: BIG.tx, toneMapped: false })); m.position.set(BX, BY, BZ); m.rotation.y = Math.PI / 2; scene.add(m); }

// ───────────────────────── the screens in the gardens (all facing +x, up the street toward you), each a little behind the one before
const SCR = {
  pub: { x: -18.6, z: -8.2, w: 4.6, h: 2.6, y: 3.0, goals: T.gPub, lab: 'LIVE', col: '#3BE08E' },
  nb: { x: 0.4, z: -8.4, w: 3.2, h: 1.9, y: 2.0, goals: T.gNb, lab: 'LIVE TV', col: '#3BE08E' },
  you: { x: 13.6, z: -8.3, w: 3.2, h: 1.9, y: 2.0, goals: T.gYou, lab: 'STREAM', col: '#FFC84A' },
};
for (const k in SCR) {
  const s = SCR[k], c = canvasTex(320, 190); s.c = c;
  const b = new GB(); b.box(0.16, s.h + 0.24, s.w + 0.24, 0x1A1D24, s.x - 0.1, s.y, s.z); b.box(0.16, s.y - s.h / 2, 0.16, 0x3A3F48, s.x - 0.15, (s.y - s.h / 2) / 2, s.z); b.box(0.8, 0.08, 1.4, 0x3A3F48, s.x - 0.15, 0.04, s.z);
  scene.add(b.mesh());
  const m = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), new THREE.MeshBasicMaterial({ map: c.tx, toneMapped: false })); m.position.set(s.x + 0.0, s.y, s.z); m.rotation.y = Math.PI / 2; scene.add(m);
}
// a sofa in your garden and one at your neighbour's; two tables outside the pub
{ const so = sofa({ color: 0x8A4A5A, seat: 0xA85E70, len: 2.6 }); so.position.set(17.6, 0.06, -8.2); so.rotation.y = Math.PI; scene.add(so); }
{ const so = sofa({ color: 0x3E6B8A, seat: 0x4F7FA0, len: 2.4 }); so.position.set(4.6, 0.06, -8.6); so.rotation.y = Math.PI; scene.add(so); }
for (const [x, z] of [[-14.2, -6.4], [-12.4, -9.6]]) { world.cyl(0.6, 0.6, 0.06, 14, 0xF4EFE6, x, 1.05, z); world.cyl(0.05, 0.05, 1.0, 6, 0x4A4E58, x, 0.52, z); }
scene.add(world.mesh());

// a football match on a small screen: the pitch, the goal on the right, the ball; GOAL! when it goes in; REPLAY at the end
function drawMatch(c, t, goals, lab, col, replay = -1) {
  const g = c.g, w = c.cv.width, h = c.cv.height;
  g.fillStyle = '#2E7D3A'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 8; i++) if (i % 2) { g.fillStyle = '#348A42'; g.fillRect(i * w / 8, 0, w / 8, h); }
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.strokeRect(8, 26, w - 16, h - 34); g.beginPath(); g.moveTo(w / 2, 26); g.lineTo(w / 2, h - 8); g.stroke(); g.beginPath(); g.arc(w / 2, (h + 18) / 2, 20, 0, Math.PI * 2); g.stroke();
  g.strokeRect(w - 54, h / 2 - 24, 46, 64); g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(w - 12, h / 2 - 6, 6, 40);
  let tl = t; let rep = false; if (replay > -1 && t >= replay) { rep = true; tl = goals[0] - 2.6 + ((t - replay) % 4.6); }
  const done = goals.filter(gg => gg <= tl).length, next = goals.find(gg => gg > tl), last = [...goals].reverse().find(gg => gg <= tl);
  let bx, by;
  if (next != null && tl > next - 3.0) { const u = seg(tl, next - 3.0, next); bx = lerp(w * 0.38, w - 16, eio(u)); by = (h + 18) / 2 + Math.sin(u * 7) * 18 * (1 - u) + 6; }
  else if (last != null && tl < last + 2.8) { bx = w - 16; by = (h + 18) / 2 + 6; }
  else { bx = w * 0.5 + Math.sin(tl * 1.3) * w * 0.18; by = (h + 18) / 2 + Math.sin(tl * 2.1 + 1) * 30; }
  for (let i = 0; i < 6; i++) { const px = bx + Math.sin(i * 2.4 + tl * 1.7) * 40 - 20 + i * 6, py = by + Math.cos(i * 1.7 + tl * 1.3) * 28; g.fillStyle = i % 2 ? '#E2473C' : '#2F6FB8'; g.beginPath(); g.arc(px, py, 6, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#fff'; g.beginPath(); g.arc(bx, by, 5, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(8,10,26,.85)'; g.fillRect(0, 0, w, 22); g.font = "700 15px Inter"; g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.fillText(`HOME ${done} – 0 AWAY`, 8, 12);
  g.fillStyle = rep ? '#FFC84A' : col; g.font = "800 14px Inter"; const lt = rep ? 'REPLAY' : lab; g.fillText('● ' + lt, w - 8 - g.measureText('● ' + lt).width, 12);
  if (last != null && tl >= last && tl < last + 2.8) { const k = seg(tl, last, last + 0.25); g.save(); g.translate(w / 2, h / 2 + 8); g.scale(0.6 + 0.4 * back(k), 0.6 + 0.4 * back(k)); g.fillStyle = 'rgba(8,10,26,.6)'; g.fillRect(-120, -36, 240, 72); g.fillStyle = '#FFC84A'; g.font = "900 56px Figtree"; g.textAlign = 'center'; g.fillText('GOAL!', 0, 4); g.restore(); g.textAlign = 'left'; }
  c.tx.needsUpdate = true;
}
// the big screen: the live match, then (after the turn) a price chart: a jump, then a flat line, NEWS, and the jump built by the buyers' arrows
function lineAt(t) { // how far the price has jumped on the big screen (0..1), and which phase
  if (t < T.b6) return { p: seg(t, T.late2 - 0.1, T.late2 + 0.8), phase: 'turn' };
  return { p: 0.12 * seg(t, T.first7 + 0.3, T.first7 + 0.9) + 0.34 * seg(t, T.buy7, T.buy7 + 0.7) + 0.3 * seg(t, T.their, T.their + 0.6) + 0.24 * seg(t, T.moves, T.moves + 0.5), phase: 'news' };
}
function drawBig(t) {
  const g = BIG.g, w = 640, h = 360;
  if (t < T.turn + 0.15) {           // the live match (the stadium itself is live)
    const mc = { cv: BIG.cv, g, tx: BIG.tx }; drawMatch(mc, t, T.gStad, 'LIVE', '#3BE08E'); return;
  }
  const flip = seg(t, T.turn + 0.15, T.turn + 0.45);
  g.fillStyle = '#0E1426'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(120,140,190,.25)'; g.lineWidth = 1; for (let y = 70; y < h - 20; y += 50) { g.beginPath(); g.moveTo(20, y); g.lineTo(w - 20, y); g.stroke(); }
  const L = lineAt(t), news = L.phase === 'news';
  // the line: wiggles along, then the jump
  const N = 64, x0 = 30, x1 = w - 40, yB = h - 70, yT = 100, jumpAt = 0.62;
  g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = '#3BE08E'; g.beginPath();
  for (let i = 0; i <= N; i++) { const u = i / N; let y = yB - 14 * Math.sin(i * 1.3) * 0.5 - 6 * Math.sin(i * 0.37); if (u > jumpAt) y -= (yB - yT) * L.p * sm(jumpAt, jumpAt + 0.12, u) * (1 - 0.06 * Math.sin(i * 1.9)); const x = lerp(x0, x1, u) ; if (u > jumpAt && L.p < 0.02 && news) break; if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); }
  g.globalAlpha = flip; g.stroke(); g.globalAlpha = 1;
  g.font = "700 22px Inter"; g.fillStyle = 'rgba(255,255,255,.75)'; g.textBaseline = 'middle'; g.fillText('A COIN · AN EXAMPLE', 30, 36);
  if (news) { const k = win(t, T.news6, T.first7 + 0.4, 0.2, 0.3); if (k > 0) { g.save(); g.globalAlpha = k; g.fillStyle = '#E2473C'; g.fillRect(w - 230, 18, 200, 48); g.fillStyle = '#fff'; g.font = "900 34px Figtree"; g.fillText('NEWS', w - 200, 43); g.restore(); } }
  if (L.p > 0.05) { g.fillStyle = '#3BE08E'; g.font = "900 44px Figtree"; g.fillText('▲', x1 - 6, yT - 30 + (1 - L.p) * (yB - yT)); }
  BIG.tx.needsUpdate = true;
}

// ───────────────────────── people: you and two friends, your neighbours, the pub crowd, people walking by
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.14 });
// raised arms for a cheer (the people have no arms otherwise): a child of the person, shown while they cheer; some hold a scarf
function arms(sleeve, skin, scarf) { const b = new GB(); for (const s of [-1, 1]) { b.cyl(0.065, 0.075, 0.76, 6, sleeve, 0, 1.47, s * 0.37, s * 0.40, 0, 0); b.ball(0.1, 0, skin, 0, 1.83, s * 0.53); } if (scarf) { b.box(0.06, 0.2, 0.56, scarf[0], 0.03, 1.9, -0.27); b.box(0.06, 0.2, 0.56, scarf[1], 0.03, 1.9, 0.27); } const m = b.mesh(); m.visible = false; return m; }
const mkP = (rr, o = {}) => { const top = o.robe ?? TOPS[Math.floor(rr() * TOPS.length)], sk = o.skin ?? SKIN[Math.floor(rr() * SKIN.length)];
  const m = person(Object.assign({ robe: top, skin: sk, short: HAIR[Math.floor(rr() * HAIR.length)], s: 0.93 + rr() * 0.12 }, o)); m.castShadow = true; m.userData.s0 = m.scale.x;
  const a = arms(top, sk, o.scarf); m.add(a); m.userData.arms = a; scene.add(m); return m; };
const you = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5, phone: true }); you.material = YOU_MAT; you.castShadow = true; scene.add(you);
{ const a = arms(0xF7A600, SKIN[3]); a.material = YOU_MAT; you.add(a); you.userData.arms = a; you.userData.s0 = 1; }
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.78, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); scene.add(youRing);
const YSPOT = [16.4, -6.4];
// groups: where each person stands (x, z, y-lift for sitting), and the times the group cheers
const GROUPS = {
  you: { spots: [[17.5, -8.9, 0.32], [17.5, -7.5, 0.32]], cheer: [[T.gYou[0], 2.4], T.gYou[1]], seed: 31 },
  nb: { spots: [[3.4, -6.6, 0], [4.7, -9.2, 0.32], [4.7, -7.9, 0.32], [5.8, -6.4, 0], [3.1, -10.0, 0]], cheer: [[T.gNb[0], 5.2], T.gNb[1], [T.neighbours9 - 0.05, 2.4], [T.gNb[2], 2.6]], seed: 32, scarf: [[0xC8423A, 0xF6EFE2], null, [0xC8423A, 0xF6EFE2], null, null] },
  pub: { spots: [[-16.6, -6.2, 0], [-15.2, -7.4, 0], [-13.6, -5.9, 0], [-12.0, -7.2, 0], [-15.8, -9.6, 0], [-13.9, -8.6, 0], [-11.3, -9.8, 0], [-17.2, -8.4, 0]], cheer: [[T.gPub[0], 6.4], T.gPub[1], T.gPub[2]], seed: 33, scarf: [[0xC8423A, 0xF6EFE2], null, null, [0xC8423A, 0xF6EFE2], null, null, null, null] },
};
for (const k in GROUPS) { const G = GROUPS[k], rr = rng(G.seed); G.m = G.spots.map((sp, i) => mkP(rr, { scarf: G.scarf ? G.scarf[i] : null })); }
// a flag your neighbour waves
const flag = new THREE.Group(); { const b = new GB(); b.cyl(0.035, 0.035, 2.2, 5, 0xD8D2C2, 0, 1.1, 0); b.box(0.04, 0.8, 1.2, 0xC8423A, 0, 1.85, 0.62); b.box(0.045, 0.26, 1.2, 0xF6EFE2, 0, 1.85, 0.62); flag.add(b.mesh()); } scene.add(flag);
function cheerAmp(times, t) { let a = 0; for (const g of times) { const [g0, hold] = Array.isArray(g) ? g : [g, 2.6]; const x = t - g0; if (x < -0.05) continue; a = Math.max(a, sm(-0.05, 0.25, x) * (1 - sm(hold, hold + 1.0, x))); } return a; }
const WALK = []; { const rr = rng(77); for (let i = 0; i < 5; i++) WALK.push({ m: mkP(rr), z: 4.6 + rr() * 0.6, dir: i % 2 ? 1 : -1, v: 1.2 + rr() * 0.4, x0: -46 + rr() * 92 }); }
const wrap = x => ((x + 70) % 140 + 140) % 140 - 70;

// ───────────────────────── confetti: a burst over a group each time it cheers (and over the stadium)
const NC = 600;
const conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.16, 0.1), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, toneMapped: false }), NC); conf.frustumCulled = false; scene.add(conf);
const BURSTS = [];
const addBurst = (x, y, z, t0, n, spread = 1.6, up = 4.2) => BURSTS.push({ x, y, z, t0, n, spread, up });
T.gStad.forEach(g => addBurst(SX, 14, SZ, g, 80, 9, 9));
T.gPub.forEach(g => addBurst(-14.4, 2.4, -7.8, g, 55, 2.4, 4.6));
T.gNb.forEach(g => addBurst(4.4, 2.3, -8.0, g, 60, 2.0, 4.4));
T.gYou.forEach(g => addBurst(17.0, 2.3, -7.6, g, 60, 2.0, 4.4));
const CCOL = [0xF7A600, 0xE2473C, 0x3BE08E, 0xFFFFFF, 0x2F6FB8, 0xFFC84A];
const confP = []; { const rr = rng(991); let k = 0; for (const b of BURSTS) for (let i = 0; i < b.n && k < NC; i++, k++) confP.push({ b, vx: (rr() - 0.5) * b.spread * 2, vz: (rr() - 0.5) * b.spread * 2, vy: b.up * (0.6 + 0.6 * rr()), sp: rr() * 10, col: CCOL[Math.floor(rr() * CCOL.length)], d: rr() * 0.15 }); }
const _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler(), _c = new THREE.Color();
confP.forEach((c, i) => { _c.setHex(c.col); conf.setColorAt(i, _c); });
function confettiAt(t) {
  for (let i = 0; i < NC; i++) {
    const c = confP[i]; if (!c) { conf.setMatrixAt(i, _m4.makeScale(0, 0, 0)); continue; }
    const x = t - c.b.t0 - c.d; if (x < 0 || x > 3.4) { conf.setMatrixAt(i, _m4.makeScale(0, 0, 0)); continue; }
    const dr = 1 - Math.exp(-x * 1.6);
    _p.set(c.b.x + c.vx * dr / 1.6, Math.max(0.15, c.b.y + c.vy * dr / 1.6 - 1.4 * x * x + Math.sin(x * 4 + c.sp) * 0.1), c.b.z + c.vz * dr / 1.6);
    _q.setFromEuler(_e.set(c.sp + x * 6, c.sp * 2 + x * 4, x * 3)); const sc = (c.b.x < -60 ? 6 : 1) * (1 - seg(x, 2.8, 3.4)); _s.set(sc, sc, sc);
    conf.setMatrixAt(i, _m4.compose(_p, _q, _s));
  }
  conf.instanceMatrix.needsUpdate = true; if (conf.instanceColor) conf.instanceColor.needsUpdate = true;
}

// ───────────────────────── the stream's chunks: cut at the stadium, they hop through two relay masts to your house (each hop waits);
// live TV goes straight to your neighbour's aerial
const PATH = [[BX + 0.6, BY + BH / 2 + 1.0, BZ], [RELAY[0][0], RELAY[0][1] + 1.0, RELAY[0][2]], [RELAY[1][0], RELAY[1][1] + 1.0, RELAY[1][2]], [16.0, 7.6, -14.0]];
const HOP = [2.0, 1.4, 1.3], WAIT = 0.55, NCH = 9, CH0 = T.chopped - 0.15, CHGAP = 0.32;
const chunkG = (() => { const b = new GB(); b.box(1.5, 0.95, 0.16, 0xF6F2E0, 0, 0, 0); b.box(1.2, 0.68, 0.18, 0x3E9A52, 0, 0, 0); b.box(0.24, 0.24, 0.2, 0xFFFFFF, 0.25, -0.05, 0); return b.geo(); })();
const chunks3 = new THREE.InstancedMesh(chunkG, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), NCH); chunks3.frustumCulled = false; scene.add(chunks3);
function chunkPos(x) {  // x = seconds since the chunk left; returns [pos, arrived]
  let tt = x; for (let k = 0; k < 3; k++) { const a = PATH[k], b = PATH[k + 1]; if (tt < HOP[k]) { const u = eio(tt / HOP[k]); return [[lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(Math.PI * u) * 4, lerp(a[2], b[2], u)], 0]; } tt -= HOP[k]; if (k < 2) { if (tt < WAIT) return [b, 0]; tt -= WAIT; } }
  return [PATH[3], 1];
}
const CH_TOTAL = HOP[0] + HOP[1] + HOP[2] + 2 * WAIT;
function chunksAt(t) {
  const o = win(t, CH0, T.behind + 0.4, 0.1, 0.4);
  for (let i = 0; i < NCH; i++) {
    const x = t - (CH0 + i * CHGAP); if (o <= 0 || x < 0) { chunks3.setMatrixAt(i, _m4.makeScale(0, 0, 0)); continue; }
    const [p, arr] = chunkPos(x); if (arr) { chunks3.setMatrixAt(i, _m4.makeScale(0, 0, 0)); continue; }
    const sc = 5.2 * o * Math.min(1, x * 4); _p.set(p[0], p[1], p[2]); _q.setFromEuler(_e.set(0, Math.PI / 2, 0)); _s.set(sc, sc, sc); chunks3.setMatrixAt(i, _m4.compose(_p, _q, _s));
  }
  chunks3.instanceMatrix.needsUpdate = true;
  pathM.opacity = 0.8 * o; pathL.visible = o > 0.01;
}
// the route the chunks take, as a dashed line (drawn while they travel)
const pathPts = []; for (let k = 0; k < 3; k++) { const a = PATH[k], b = PATH[k + 1]; for (let i = 0; i <= 24; i++) { const u = i / 24; pathPts.push(new THREE.Vector3(lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(Math.PI * u) * 4, lerp(a[2], b[2], u))); } }
const pathM = new THREE.LineDashedMaterial({ color: 0xFFC84A, dashSize: 1.6, gapSize: 1.1, transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
const pathL = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pathPts), pathM); pathL.computeLineDistances(); scene.add(pathL);
// live TV: a bright pulse straight from the stadium to the neighbour's aerial
const beamM = new THREE.MeshBasicMaterial({ color: 0x9FF0C8, transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
const BEAM_A = new THREE.Vector3(BX + 0.6, BY + BH / 2 + 1.0, BZ), BEAM_B = new THREE.Vector3(1.0, 11.0, -15.5);
const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1, 6, 1, true), beamM); scene.add(beam);
{ const d = BEAM_B.clone().sub(BEAM_A), L = d.length(); beam.scale.set(1, L, 1); beam.position.copy(BEAM_A).addScaledVector(d, 0.5); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.9, 12, 8), new THREE.MeshBasicMaterial({ color: 0xDFFFF0, toneMapped: false, transparent: true })); scene.add(pulse);

// ───────────────────────── camera path (spherical keys around a target; `dn` puts the subject that many degrees below the middle of the frame)
// The first 10 seconds change picture about every 1.5 s: a quick move (mv 3) on a word.
const NB = [4.0, 1.6, -7.8], YO = [15.8, 1.5, -7.8];
const CAM = [
  { t: 0, tg: [5.0, 2.4, -7.7], d: 36, az: 90, el: 8.5, dn: 3.5 },                                     // frame 0: up the street from behind you: your neighbours cheering, the pub, the stadium
  { t: 1.3, tg: [8.0, 2.2, -7.8], d: 31, az: 90.5, el: 8.5, dn: 3.5 },
  { t: T.screen1 + 0.45, tg: [13.6, 2.0, -8.3], d: 10.5, az: 98, el: 13, dn: -1.5, mv: 3 },            // "your screen": still the attack; a phone beside you already says GOAL
  { t: T.neighbour1 + 0.55, tg: NB, d: 12.5, az: 58, el: 11, dn: 1.5, mv: 3 },                        // "your neighbour": already cheering
  { t: T.cheering + 0.6, tg: YO, d: 12, az: 50, el: 11, dn: 1.5, mv: 3 },                             // "cheering": your goal, at last; your garden goes up
  { t: T.turn + 0.2, tg: [15.2, 1.6, -7.8], d: 12.5, az: 52, el: 11, dn: 1.5 },
  { t: T.late2 + 1.3, tg: [BX, BY - 1.0, BZ], d: 66, az: 89, el: 7, dn: -0.5, mv: 1 },                // the turn: up the street to the big screen, now a price chart
  { t: T.why - 0.05, tg: [BX, BY - 0.6, BZ], d: 62, az: 89.5, el: 7, dn: -0.5 },
  { t: T.why + 1.25, tg: [-26, 6, -14], d: 104, az: 80, el: 30, dn: 2.5, mv: 1 },                      // "here's why": up over the whole street
  { t: T.sent + 0.2, tg: [-20, 8, -16], d: 98, az: 78, el: 26, dn: 3, mv: 1 },                         // the chunks hop through the masts
  { t: T.internet + 0.1, tg: [-12, 7, -15], d: 92, az: 80, el: 24, dn: 3 },
  { t: T.twenty5 - 0.05, tg: [7.4, 2.2, -8.3], d: 27, az: 60, el: 9, dn: -1.5, mv: 1 },                // "twenty seconds behind": both screens in one shot
  { t: T.tv5 + 0.4, tg: [7.8, 2.2, -8.3], d: 26, az: 58, el: 9, dn: -1.5 },
  { t: T.market6 + 0.7, tg: [BX + 2, BY - 2.5, BZ], d: 78, az: 88, el: 8, dn: -1.0, mv: 1 },          // "market news": the big screen again, NEWS
  { t: T.first7 + 0.2, tg: [-10, 6.0, -8.0], d: 52, az: 90, el: 9, dn: 2.0, mv: 3 },                   // the first to see it buy first (the pub, nearest the news), the big screen above
  { t: T.their + 0.1, tg: [-12, 6.5, -8.0], d: 55, az: 90.5, el: 9, dn: 2.0, mv: 1 },                  // then your neighbours; their arrows lift the line
  { t: T.price7 + 0.1, tg: [-13, 6.5, -8.0], d: 56, az: 90.5, el: 9, dn: 2.0 },
  { t: T.coin + 0.45, tg: [YSPOT[0], 1.6, YSPOT[1]], d: 7.5, az: 62, el: 16, dn: 4.0, mv: 1 },        // rehook: you and your phone, close
  { t: T.start + 0.2, tg: [YSPOT[0], 1.6, YSPOT[1]], d: 7.0, az: 66, el: 16, dn: 4.0 },
  { t: T.jump9 + 0.2, tg: NB, d: 11.5, az: 60, el: 10, dn: -2.0, mv: 3 },                             // "that jump is the neighbour's cheer"
  { t: T.cheer9 + 0.5, tg: NB, d: 11.0, az: 64, el: 10, dn: -2.0 },
  { t: T.live10 + 0.3, tg: [-4, 4.0, -8], d: 64, az: 86, el: 11, dn: -7.5, mv: 1 },                    // the proof (the panel sits under the street)
  { t: T.minute + 0.4, tg: [-6, 4.0, -8], d: 66, az: 87, el: 11, dn: -7.5 },
  { t: T.home + 0.1, tg: [9.0, 1.9, -7.8], d: 25, az: 62, el: 11, dn: -0.5, mv: 3 },                    // "twenty seconds late at home": you and the neighbours, one shot
  { t: T.phone + 0.1, tg: [YSPOT[0], 1.6, YSPOT[1]], d: 8.0, az: 64, el: 16, dn: 4.0, mv: 3 },        // "twenty minutes late on your phone"
  { t: T.dont + 0.6, tg: [YSPOT[0], 1.6, YSPOT[1]], d: 8.2, az: 66, el: 16, dn: 4.0 },
  { t: T.maybe1 + 1.0, tg: [12.0, 1.8, -8.0], d: 26, az: 84, el: 15, dn: 8.0, mv: 1 },                // the last card: behind you again, your screen says REPLAY
  { t: DUR + 0.4, tg: [12.0, 1.8, -8.0], d: 28, az: 85, el: 16, dn: 8.0 },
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

// ───────────────────────── overlay (captions, labels, panels)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
const YMIN = SH ? 700 : 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1540) => place(e, c01((p[0] - 150) / 780) * 780 + 150, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));
const sj = x => { const k = Math.round(x / 8); return k > 0 && x > k * 8 - 1 / 30 && x <= k * 8 + 0.02 ? k * 8 - 0.07 : x; };
const chunks = [];
{
  let clause = []; let si = 0;
  const flush = () => { const n = clause.length; if (!n) return; const k = Math.ceil(n / 3); let i = 0; for (let c = 0; c < k; c++) { const size = Math.ceil((n - i) / (k - c)); chunks.push({ ws: clause.slice(i, i + size) }); i += size; } clause = []; };
  for (const w of TIM.words) { if (w.si !== si) { flush(); si = w.si; } clause.push(w); if (/[.,?!:]$/.test(w.t)) flush(); }
  flush();
  chunks.forEach(c => { c.s = sj(c.ws[0].s - 0.07); c.e = c.ws[c.ws.length - 1].e; });
  chunks[0].s = -1;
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
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
.tag.red{color:#fff;background:#E2473C;border-color:#E2473C;}
.tag.lt{color:#06281A;background:#3BE08E;border-color:#3BE08E;}
.tag b{font:800 26px/1 'JBM',monospace;letter-spacing:0;}
.arw{font:800 54px/1 'JBM',monospace;color:#3BE08E;text-shadow:0 2px 0 rgba(5,7,20,.6),0 0 14px rgba(5,7,20,.7);}
.ping{font:800 24px/1 'Inter',sans-serif;letter-spacing:.08em;color:#1C1300;background:#FFFDF5;border-radius:18px;padding:12px 16px 11px;box-shadow:0 10px 26px rgba(5,7,20,.45);}
.ping b{color:#E2473C;font-weight:900;}
.pnl{width:920px;box-sizing:border-box;padding:26px 40px 26px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.pnl .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#FFD27A;}
.pnl .f{margin-top:12px;font:700 34px/1.22 'Figtree',sans-serif;color:#fff;}
.pnl .f b{font:800 42px/1 'JBM',monospace;color:#FFC84A;margin:0 4px;}
.pnl .sub{margin-top:10px;font:500 21px/1.25 'Inter',sans-serif;letter-spacing:.02em;color:rgba(255,255,255,.72);}
.tl .row{display:flex;align-items:center;margin-top:16px;}
.tl .row .k{width:210px;text-align:left;font:700 22px/1 'Inter',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#C9CFDA;}
.tl .row .bar{position:relative;flex:1;height:18px;border-radius:9px;background:rgba(255,255,255,.12);}
.tl .row .dot{position:absolute;top:50%;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:#FFFDF5;box-shadow:0 0 0 5px rgba(59,224,142,.9);font:900 20px/46px 'Figtree',sans-serif;color:#12131C;}
.tl .row.s .dot{box-shadow:0 0 0 5px rgba(255,200,74,.95);}
.tl .gap{position:relative;height:44px;margin-left:210px;}
.tl .gap span{position:absolute;top:10px;height:22px;border:3px solid #FFC84A;border-top:none;border-radius:0 0 8px 8px;}
.tl .gap i{position:absolute;top:-2px;transform:translateX(-50%);font:800 26px/1 'JBM',monospace;font-style:normal;color:#FFC84A;}
.phn{width:470px;height:640px;box-sizing:border-box;border-radius:56px;background:#12131C;border:12px solid #2A2E38;box-shadow:0 24px 70px rgba(5,7,20,.6);padding:58px 26px 26px;}
.phn .hd{font:800 26px/1 'Figtree',sans-serif;color:#fff;text-align:left;margin-bottom:18px;}
.phn .card{background:#1E2230;border-radius:26px;padding:22px 22px 14px;text-align:left;}
.phn .who{display:flex;align-items:center;font:700 22px/1 'Inter',sans-serif;color:#C9CFDA;}
.phn .who i{display:inline-block;width:40px;height:40px;border-radius:50%;background:#F7A600;margin-right:12px;}
.phn .big{margin-top:16px;font:900 44px/1 'Figtree',sans-serif;color:#3BE08E;}
.phn svg{display:block;margin-top:10px;}
.phn .ex{margin-top:14px;font:600 18px/1 'Inter',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.5);}
.pf svg{display:block;margin:14px auto 0;}
`}));
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const youTag = mk('tag am', 'you'), streamTag = mk('tag am', 'your stream'), liveTag = mk('tag lt', 'live TV');
const waitTag = mk('tag grey', 'still the attack…'), cheerTag = mk('tag red', 'already cheering');
const ping = mk('ping', '⚽ <b>GOAL!</b> · 1–0');
const goalYouTag = mk('tag am', 'your goal · just now');
const chipTurn = mk('chip am', 'you · trading the news'), bigTag = mk('tag grey', 'a coin · an example');
const chopTag = mk('tag am', 'your stream · in chunks'), hopTag = [mk('tag grey', 'wait'), mk('tag grey', 'wait')], beamTag = mk('tag lt', 'live TV · straight');
const TLP = mk('pnl tl', `<div class="t">the same goal · seconds after it happened</div><div class="row"><div class="k">live TV</div><div class="bar"><div class="dot" style="left:6%">⚽</div></div></div><div class="row s"><div class="k">your stream</div><div class="bar"><div class="dot" style="left:6%">⚽</div></div></div><div class="gap"><span></span><i>≈ 20 s</i></div><div class="sub">the BBC: about 20 s (2018) · What Hi-Fi's test: 23 s (2026)</div>`);
const TLd = TLP.querySelectorAll('.dot'), TLg = TLP.querySelector('.gap span'), TLgi = TLP.querySelector('.gap i');
const newsChip = mk('chip am', 'market news · the same street');
const ARW = []; { const rr = rng(4242); for (let i = 0; i < 20; i++) ARW.push({ e: mk('arw', '▲'), d: rr() * 0.45 }); }
const PH = mk('phn', `<div class="hd">your feed</div><div class="card"><div class="who"><i></i>a coin · just now</div><div class="big">▲ jumping</div><svg width="370" height="190" viewBox="0 0 370 190"><polyline fill="none" stroke="#3BE08E" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" points=""/></svg><div class="ex">an example</div></div>`);
const PHl = PH.querySelector('polyline');
const rehookChip = mk('chip am', 'it feels like the start');
const jumpTag = mk('tag lt', 'this jump = their cheer');
const JL = mk('jl', '<svg width="900" height="300" viewBox="0 0 900 300"><polyline fill="none" stroke="#3BE08E" stroke-width="12" stroke-linejoin="round" stroke-linecap="round" points=""/></svg>'), JLl = JL.querySelector('polyline');
const jumpPts = (draw, rise) => { const pts = [], n = Math.max(1, Math.round(60 * draw)); for (let i = 0; i <= n; i++) { const u = i / 60, j = sm(0.58, 0.72, u) * rise; pts.push(`${(20 + u * 860).toFixed(1)},${(250 - 10 * Math.sin(i * 0.9) * (1 - j) - 200 * j).toFixed(1)}`); } return pts.join(' '); };
const ARW2 = []; { const rr = rng(4343); for (let i = 0; i < 10; i++) ARW2.push({ e: mk('arw', '▲'), d: rr() * 0.5, k: i % 5 }); }
const PF = mk('pnl pf', `<div class="t">good news on live TV · US stocks</div><svg width="820" height="250" viewBox="0 0 820 250"><line x1="40" y1="210" x2="800" y2="210" stroke="rgba(255,255,255,.35)" stroke-width="3"/><g font-family="Inter" font-weight="700" font-size="20" fill="rgba(255,255,255,.7)"><text x="40" y="242">0 s</text><text x="390" y="242">30 s</text><text x="762" y="242">60 s</text></g><line class="m" x1="40" y1="30" x2="40" y2="210" stroke="#FFC84A" stroke-width="3" stroke-dasharray="8 8"/><polyline fill="none" stroke="#3BE08E" stroke-width="8" stroke-linejoin="round" stroke-linecap="round" points=""/><text class="lab" x="40" y="24" font-family="Inter" font-weight="800" font-size="20" fill="#FFC84A">ON AIR</text></svg><div class="f">in the price within <b>1</b> minute</div><div class="sub">Busse &amp; Green, Journal of Financial Economics, 2002 · 322 reports on CNBC</div>`);
const PFl = PF.querySelector('polyline'), PFf = PF.querySelector('.f'), PFs = PF.querySelector('.sub');
const knowTag = mk('tag am lg', '<b>20</b> s late · you hear them'), dontTag = mk('tag grey lg', '<b>20</b> min late · nobody cheers');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Streams: about 20 s behind live TV (the BBC in The Telegraph, 2018; What Hi-Fi\'s test, 2026).\nGood news on live TV in a stock\'s price within a minute: Busse & Green, JFE 2002. The coin is an example. Not advice.';
const setTxt = (e, s) => { if (e.innerHTML !== s) e.innerHTML = s; };
// the jumping line on the phone and the minute on the proof panel
const phonePts = u => { const pts = []; for (let i = 0; i <= 40; i++) { const x = 10 + i * 8.75, j = sm(0.55, 0.8, i / 40) * u; pts.push(`${x.toFixed(1)},${(150 - 8 * Math.sin(i * 1.1) * (1 - j) - 110 * j).toFixed(1)}`); } return pts.join(' '); };
const pfPts = u => { const pts = []; const n = Math.round(60 * u); for (let s = 0; s <= n; s++) { const x = 40 + s * 760 / 60, k = 1 - Math.exp(-s / 7); pts.push(`${x.toFixed(1)},${(190 - 150 * (s < 1 ? 0 : k)).toFixed(1)}`); } return pts.join(' '); };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.4, 0.01, 0.3), 1);
  // the hook: your neighbours are already cheering; a phone in your garden says GOAL; your screen is still on the attack
  putW(youTag, proj(YSPOT[0], 2.4, YSPOT[1]), Math.max(win(t, -1, T.screen1 + 0.2, 0.01, 0.2), win(t, T.coin + 0.2, T.feels, 0.2, 0.2), win(t, T.home, T.twenty11b, 0.25, 0.25)), 1);
  putW(cheerTag, proj(NB[0], 3.6, NB[2]), Math.max(win(t, 0.25, T.screen1 + 0.1, 0.15, 0.2), win(t, T.neighbour1 + 0.3, T.cheering + 0.1, 0.15, 0.2)), pop(t, 0.25));
  putW(ping, proj(17.5, 2.9, -7.5), win(t, T.beat2, T.cheering + 0.1, 0.12, 0.2), pop(t, T.beat2, 0.3));
  putW(waitTag, proj(SCR.you.x, 3.4, SCR.you.z), win(t, T.screen1 + 0.25, T.neighbour1 + 0.4, 0.15, 0.2), pop(t, T.screen1 + 0.25));
  putW(goalYouTag, proj(SCR.you.x, 3.4, SCR.you.z), win(t, T.gYou[0] + 0.1, T.turn + 0.4, 0.15, 0.2), pop(t, T.gYou[0] + 0.1));
  // the turn
  put(chipTurn, W / 2, 1420, win(t, T.trade2 - 0.1, T.why - 0.05, 0.2, 0.2), pop(t, T.trade2 - 0.1));
  putW(bigTag, proj(BX + 0.5, BY - BH / 2 - 1.4, BZ), Math.max(win(t, T.late2 + 0.3, T.why + 0.2, 0.2, 0.2), win(t, T.market6 + 0.5, T.first7, 0.2, 0.2)), 1);
  // here's why: chunks and the straight line
  putW(chopTag, proj(...PATH[0].map((v, i) => i === 1 ? v + 5 : v)), win(t, T.chopped, T.internet + 0.6, 0.15, 0.25), pop(t, T.chopped));
  RELAY.forEach((r, i) => putW(hopTag[i], proj(r[0], r[1] + 4.6, r[2]), win(t, T.sent + i * 0.5, T.b5 + 0.1, 0.15, 0.2), pop(t, T.sent + i * 0.5)));
  putW(beamTag, proj(BEAM_B.x, BEAM_B.y + 2.5, BEAM_B.z), win(t, T.match4, T.b5 + 0.1, 0.15, 0.2), pop(t, T.match4));
  // twenty seconds behind: the timeline, and the two screens
  { const o = win(t, T.b5 + 0.1, T.b6 - 0.05, 0.25, 0.3), u1 = eio(seg(t, T.twenty5 - 0.05, T.twenty5 + 0.35)), u2 = eio(seg(t, T.twenty5 + 0.35, T.behind + 0.3));
    TLd[0].style.left = lerp(6, 14, u1).toFixed(1) + '%'; TLd[1].style.left = lerp(6, 14, u1 * 0.0) + lerp(0, 76, u2) + '%';
    TLg.style.left = '14%'; TLg.style.width = Math.max(0, 76 * u2 - 8).toFixed(1) + '%'; TLg.style.opacity = seg(t, T.behind, T.behind + 0.3).toFixed(2); TLgi.style.left = (14 + (lerp(0, 76, u2) - 8) / 2).toFixed(1) + '%'; TLgi.style.opacity = seg(t, T.behind + 0.1, T.behind + 0.4).toFixed(2);
    put(TLP, W / 2, 1290, o, pop(t, T.b5 + 0.1)); }
  putW(liveTag, proj(SCR.nb.x, SCR.nb.y + 1.6, SCR.nb.z), win(t, T.b5 + 0.2, T.b6 - 0.05, 0.15, 0.2), pop(t, T.b5 + 0.2));
  putW(streamTag, proj(SCR.you.x, SCR.you.y + 1.6, SCR.you.z), win(t, T.b5 + 0.4, T.b6 - 0.05, 0.15, 0.2), pop(t, T.b5 + 0.4));
  // market news: NEWS on the big screen; the first to see it buy first (the pub), then your neighbours; their arrows lift the line
  put(newsChip, W / 2, 1230, win(t, T.news6 - 0.1, T.first7 - 0.1, 0.2, 0.2), pop(t, T.news6 - 0.1));
  ARW.forEach((a, i) => {
    const pub = i < 12, G = pub ? GROUPS.pub : GROUPS.nb, sp = G.spots[i % G.spots.length], t0 = (pub ? T.first7 + 0.15 : T.their - 0.05) + a.d;
    const fly = eio(seg(t, t0 + 0.35, t0 + 1.4)), o = win(t, t0, t0 + 1.3, 0.1, 0.2), p = proj(sp[0], 2.6, sp[1]), q = proj(BX + 0.5, BY + 1.0, BZ + (i % 5 - 2) * 2.0);
    place(a.e, lerp(p[0], q[0], fly), lerp(p[1] - 10, q[1], fly), p[2] ? o : 0, pop(t, t0, 0.25) * (1 - 0.35 * fly)); });
  // the rehook: your phone, the coin jumping
  { const o1 = win(t, T.coin - 0.1, T.isnt + 0.25, 0.25, 0.3), o2 = win(t, T.twenty11b - 0.1, T.maybe1 - 0.15, 0.25, 0.3), second = t > T.b11; PHl.setAttribute('points', phonePts(second ? seg(t, T.minutes, T.minutes + 0.6) : seg(t, T.jumping - 0.1, T.jumping + 0.7)));
    put(PH, W / 2, second ? 1150 : 1120, Math.max(o1, o2), second ? pop(t, T.twenty11b - 0.1) : pop(t, T.coin - 0.1)); }
  put(rehookChip, W / 2, 412, win(t, T.feels - 0.1, T.isnt, 0.18, 0.2), pop(t, T.feels - 0.1));
  putW(jumpTag, proj(NB[0], 3.4, NB[2]), win(t, T.jump9 + 0.1, T.b10 + 0.1, 0.15, 0.2), pop(t, T.jump9 + 0.1));
  { const o = win(t, T.jump9 - 0.15, T.b10 + 0.05, 0.2, 0.3); JLl.setAttribute('points', jumpPts(seg(t, T.jump9 - 0.15, T.neighbours9 + 0.25), seg(t, T.neighbours9 - 0.1, T.neighbours9 + 0.35))); put(JL, W / 2, 640, o, 1); }
  ARW2.forEach(a => { const sp = GROUPS.nb.spots[a.k], t0 = T.neighbours9 + a.d, u = seg(t, t0, t0 + 1.1), p = proj(sp[0], 2.7, sp[1]); place(a.e, p[0] + (a.d - 0.25) * 60, p[1] - 30 - 140 * eo(u), p[2] ? win(t, t0, t0 + 1.0, 0.08, 0.25) : 0, pop(t, t0, 0.25)); });
  // the proof: a minute, drawn
  { const o = win(t, T.b10 - 0.05, T.b11 - 0.1, 0.25, 0.3); PFl.setAttribute('points', pfPts(seg(t, T.live10 + 0.1, T.within + 0.5)));
    PFf.style.opacity = seg(t, T.within, T.within + 0.3).toFixed(2); PFs.style.opacity = seg(t, T.minute, T.minute + 0.3).toFixed(2); put(PF, W / 2, 1300, o, pop(t, T.b10 - 0.05)); }
  // the ending: twenty seconds late at home, twenty minutes late on your phone
  putW(knowTag, proj(NB[0], 3.7, NB[2]), win(t, T.sec11, T.twenty11b - 0.1, 0.15, 0.2), pop(t, T.sec11));
  put(dontTag, W / 2, 740, win(t, T.minutes, T.maybe1 - 0.1, 0.15, 0.2), pop(t, T.minutes));
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 790, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function placePerson(m, x, z, moving, t, ph, vis = 1, lift = 0, jump = 0) {
  m.visible = vis > 0.01; if (!m.visible) return; m.position.set(x, 0.18 + lift + Math.abs(Math.sin(t * 9 + ph)) * (0.09 * moving + 0.42 * jump), z); m.scale.setScalar((m.userData.s0 ?? 1) * Math.max(0.001, vis));
  if (m.userData.arms) m.userData.arms.visible = jump > 0.25;
}
function renderAt(t) {
  const s = skyAt(t);
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  // the screens
  for (const k in SCR) { const sc = SCR[k]; drawMatch(sc.c, t, sc.goals, sc.lab, sc.col, k === 'you' ? T.replay0 : -1); }
  drawBig(t);
  // the groups: they face their screen (-x); they jump with their arms up when their goal comes (the sitters stand up to cheer)
  for (const k in GROUPS) { const G = GROUPS[k], amp = cheerAmp(G.cheer, t);
    G.m.forEach((m, i) => { const sp = G.spots[i], j = amp * (0.8 + 0.2 * Math.sin(i * 2.1)); placePerson(m, sp[0], sp[1], 0, t, i * 1.3, 1, sp[2] * (1 - Math.min(1, amp * 2)), j); m.rotation.y = Math.PI + 0.25 * Math.sin(t * 0.5 + i) + (i % 2 ? 0.2 : -0.2) + (amp > 0.2 ? 0.5 * Math.sin(t * 5 + i) : 0); }); }
  // you: watching your screen, cheering late, then looking at your phone
  { const amp = cheerAmp(T.gYou, t), look = Math.max(win(t, T.coin - 0.2, T.isnt, 0.3, 0.3), win(t, T.minutes - 0.3, T.maybe1, 0.3, 0.3));
    placePerson(you, YSPOT[0], YSPOT[1], 0, t, 0.3, 1, 0, amp); you.rotation.y = lerp(Math.PI + 0.15 * Math.sin(t * 0.5), Math.PI * 0.62, look);
    youRing.position.set(YSPOT[0], 0.21, YSPOT[1]); youRing.scale.setScalar(1.2 + 0.08 * Math.sin(t * 5)); YOU_MAT.emissiveIntensity = 0.14 + 0.25 * (s.glow || 0); }
  // the flag: waved by your neighbour while they cheer
  { const amp = cheerAmp(GROUPS.nb.cheer, t), sp = GROUPS.nb.spots[3]; flag.position.set(sp[0] + 0.2, 0.18 + Math.abs(Math.sin(t * 9 + 3.9)) * 0.42 * amp, sp[1] + 0.35); flag.rotation.x = -0.35 * amp * Math.sin(t * 6); flag.visible = amp > 0.05; }
  WALK.forEach((w, i) => { const x = wrap(w.x0 + w.dir * w.v * t); placePerson(w.m, x, w.z, 1, t, i, Math.abs(x) < 66 ? 1 : 0); w.m.rotation.y = w.dir > 0 ? 0 : Math.PI; });
  confettiAt(t); chunksAt(t);
  { const o = win(t, T.match4 - 0.1, T.b5 + 0.2, 0.2, 0.3); beamM.opacity = 0.55 * o; beam.visible = o > 0.01; const u = ((t - T.match4) % 0.7) / 0.7; pulse.visible = o > 0.01 && t > T.match4; pulse.position.lerpVectors(BEAM_A, BEAM_B, c01(u)); pulse.material.opacity = o; }
  setCamera(t);
  dome.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(170, Math.max(18, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 380, camTg.y + sd[1] * 380, camTg.z + sd[2] * 380);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = SOLIDS.map(([x0, x1, z0, z1, h]) => [x0, x1, z0, z1, 0, h, 'building']);
  for (const k in SCR) { const s = SCR[k]; boxes.push([s.x - 0.6, s.x + 0.4, s.z - s.w / 2 - 0.2, s.z + s.w / 2 + 0.2, 0, s.y + s.h / 2 + 0.2, 'screen ' + k]); }
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (c.x > x0 - 0.7 && c.x < x1 + 0.7 && c.z > z0 - 0.7 && c.z < z1 + 0.7 && c.y > y0 - 0.7 && c.y < y1 + 0.7) { hit = nm; break; }
    for (const k in GROUPS) for (const sp of GROUPS[k].spots) if (!hit && Math.hypot(c.x - sp[0], c.z - sp[1]) < 0.9 && c.y < 2.6) hit = 'person';
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
// sound cues: the cheers (who and when), the goals on the screens, the phone, the chunks and their hops, the arrows
const chunkHops = []; for (let i = 0; i < NCH; i++) { const t0 = CH0 + i * CHGAP; chunkHops.push(r3(t0)); }
window.CUES = { T, DUR, open: OPEN, arm: 'N',
  cheers: { you: T.gYou.map(r3), nb: GROUPS.nb.cheer.map(g => r3(Array.isArray(g) ? g[0] : g)), pub: T.gPub.map(r3), stad: T.gStad.map(r3) },
  chunks: chunkHops, hops: [r3(CH0 + HOP[0]), r3(CH0 + HOP[0] + WAIT + HOP[1])], chunkTotal: r3(CH_TOTAL),
  arrows: ARW.map((a, i) => r3((i < 12 ? T.first7 + 0.15 : T.their - 0.05) + a.d)).concat(ARW2.map(a => r3(T.neighbours9 + a.d))).sort((a, b) => a - b), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '900 56px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '800 14px Inter', '700 15px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
