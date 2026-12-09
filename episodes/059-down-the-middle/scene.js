// Down the Middle — episode 59 (turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a penalty in the park on a sunny afternoon. You are in goal (amber shirt, a ring at your feet), a friend takes the
// penalty, your friends watch from the side. A split second before the kick you dive; the ball rolls down the middle. At the turn the goal's back net
// becomes a price chart (an example) and you dive at it the same way. "Here's why": ten ghost kicks split into left, middle and right, the numbers of
// Bar-Eli et al. (2007) on a panel, a ghost keeper standing in the middle (6 in 100). Stand still and miss: your friends make it your fault; dive and miss:
// bad luck. The chart: wait and the line rallies without you (your fault); jump in at the top and it drops (bad luck). The rehook: dive after dive feels
// like progress. The proof: 97 dots in 100 turn red (Chague et al. 2019). The ending: a split second in goal, all day on a chart (the sun goes golden).
import * as THREE from 'three';
import { SKIN, rng, GB, person, runner, bushTree, house, lamp, footballGeo, goalFrame, dog } from './kit.js';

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
const OPEN = Object.assign({ words: 'clock', text: 'captions', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                          // the second event: you dive, before the kick
  split1: wt(1, 'split') - 0.1, kick1: wt(1, 'kick') - 0.1, dive1: wt(1, 'dive') - 0.1, goes1: wt(1, 'goes') - 0.1, middle1: wt(1, 'middle') - 0.1,
  turn: S(2) - 0.05, dive2: wt(2, 'dive') - 0.1, trade2: wt(2, 'trade') - 0.1,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, three4: wt(4, 'three') - 0.1, kicks4: wt(4, 'kicks') - 0.1, middle4: wt(4, 'middle') - 0.1,
  b5: S(5) - 0.05, keepers5: wt(5, 'keepers') - 0.1, stay5: wt(5, 'stay') - 0.1, six5: wt(5, 'six') - 0.1, hundred5: wt(5, 'hundred') - 0.1,
  b6: S(6) - 0.05, still6: wt(6, 'still') - 0.1, miss6: wt(6, 'miss', 0) - 0.1, fault6: wt(6, 'fault') - 0.1, dive6: wt(6, 'Dive') - 0.1, miss6b: wt(6, 'miss', 1) - 0.1, bad6: wt(6, 'bad') - 0.1, luck6: wt(6, 'luck') - 0.1,
  b7: S(7) - 0.05, trading7: wt(7, 'Trading') - 0.1, same7: wt(7, 'same') - 0.1,
  b8: S(8) - 0.05, wait8: wt(8, 'Wait') - 0.1, rally8: wt(8, 'rally') - 0.1, fault8: wt(8, 'fault') - 0.1, jump8: wt(8, 'Jump') - 0.1, lose8: wt(8, 'lose') - 0.1, luck8: wt(8, 'luck') - 0.1,
  rehook: S(9) - 0.05, diving9: wt(9, 'diving') - 0.1, feels9: wt(9, 'feels') - 0.1, progress9: wt(9, 'progress') - 0.1,
  b10: S(10) - 0.05, isnt: wt(10, "isn't") - 0.1, study10: wt(10, 'study') - 0.1, n97: wt(10, '97') - 0.1, n100: wt(10, '100') - 0.1, people10: wt(10, 'people') - 0.1, days10: wt(10, '300') - 0.1, lost10: wt(10, 'lost') - 0.1, money10: wt(10, 'money') - 0.1,
  b11: S(11) - 0.05, goal11: wt(11, 'goal') - 0.1, split11: wt(11, 'split') - 0.1, chart11: wt(11, 'chart') - 0.1, all11: wt(11, 'all') - 0.1, day11: wt(11, 'day') - 0.1, still11: wt(11, 'still') - 0.1, dive11: wt(11, 'dive') - 0.1,
  b12: S(12) - 0.05, maybe1: wt(12, 'Maybe', 0) - 0.1, trading12: wt(12, 'trading') - 0.1, maybe2: wt(12, 'Maybe', 1) - 0.1, diving12: wt(12, 'diving') - 0.1,
  end: E(12),
};
T.use = T.end + 0.3;
T.shot = T.beat2 + 0.42;                     // the kick, a split second after your dive
T.ballIn = T.shot + 1.25;                    // the ball rolls into the middle of the net
// your dives: [start, direction (-1 = your left = -z = screen right from the front), how long you stay down, kind]
const DIVES = [
  [T.beat2, -1, T.turn - 0.35 - T.beat2, 'dive'],                       // the hook: before the kick
  [T.dive2 + 0.05, -1, T.why + 0.45 - T.dive2, 'dive'],                 // the turn: at the chart's newest price
  [T.b5 + 0.15, -1, T.b6 - 1.2 - T.b5, 'dive'],                         // keepers dive; the ghost keeper stays
  [T.dive6, -1, T.b7 + 0.2 - T.dive6, 'dive'],                          // dive and miss
  [T.jump8, -1, T.luck8 + 0.4 - T.jump8, 'dive'],                       // jump in at the top
  [T.rehook + 0.1, 1, 0.12, 'hop'], [T.rehook + 0.6, -1, 0.12, 'hop'], [T.rehook + 1.1, 1, 0.12, 'hop'], [T.rehook + 1.6, -1, 0.12, 'hop'],   // dive after dive
  [T.still11 - 0.05, -1, T.maybe2 + 0.35 - T.still11, 'dive'],          // you still dive
];
// the shots a friend takes: [kick time, target z, target y, flight time]
const SHOTS = [[T.shot, 0.05, 0.55, 1.25], [T.miss6 - 0.45, 2.35, 1.75, 0.5], [T.miss6b - 0.3, 2.2, 0.5, 0.45], [T.split11 - 0.05, -2.45, 1.6, 0.34]];
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 120, 640);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.3, 2600);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 900; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 125, 52, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.4, 0xE8D2B0, 0xC08A55, 1.75, 0, 0.1, 140, 24, 0xFFE0A0, 44),
};
// one afternoon in the park: bright all through; "all day" brings the golden hour, which stays for the last card
const SKY = [[0, 'DAY'], [T.all11 - 0.3, 'DAY'], [T.day11 + 1.2, 'GOLDEN'], [DUR + 1, 'GOLDEN']];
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

// ───────────────────────── the park: grass with mowing stripes, the pitch lines, the goal at x = 0 facing +x (the penalty spot at x = 9)
const GW = 6.0, GH = 2.2, GD = 1.8, SPOT = [9, 0.21, 0], KX = 0.45;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x8DB466 })); floor.receiveShadow = true; scene.add(floor);
const world = new GB(), SOLIDS = [];
for (let k = -6; k <= 7; k++) world.box(4.0, 0.02, 60, k % 2 ? 0x82AC5C : 0x93BC6C, k * 4 + 2, 0.012, 0);          // mowing stripes across the pitch
const LINE = 0xF4F2EA, ln = (w, d, x, z) => world.box(w, 0.03, d, LINE, x, 0.03, z);
ln(0.12, 30, 0, 0);                                                                                                 // the goal line
ln(13, 0.12, 6.5, -10); ln(13, 0.12, 6.5, 10); ln(0.12, 20, 13, 0);                                                // the penalty box
ln(4.5, 0.12, 2.25, -5.5); ln(4.5, 0.12, 2.25, 5.5); ln(0.12, 11, 4.5, 0);                                          // the goal area
world.cyl(0.16, 0.16, 0.012, 12, LINE, SPOT[0], 0.032, 0);                                                           // the penalty spot
{ const arc = new THREE.RingGeometry(4.0, 4.12, 40, 1, -0.95, 1.9).rotateX(-Math.PI / 2); world.add(arc, LINE, new THREE.Matrix4().makeTranslation(SPOT[0], 0.031, 0)); }
// a gravel path behind the goal and along the far side, benches, lamps, trees all round, a row of houses beyond the park
world.box(4, 0.03, 120, 0xD9CDB2, -12, 0.02, 0); world.box(90, 0.03, 3.4, 0xD9CDB2, 10, 0.02, -19);
for (const [x, z, ry] of [[-9.6, 7.5, 0], [-9.6, -6.0, 0], [16, -16.8, Math.PI / 2]]) { const b = new GB(); b.box(0.5, 0.08, 2.4, 0x8A5A36, 0, 0.5, 0); b.box(0.1, 0.5, 2.4, 0x8A5A36, -0.22, 0.8, 0); for (const s of [-1, 1]) b.box(0.4, 0.5, 0.08, 0x4A4E58, 0, 0.25, s * 1.0); const m = b.mesh(); m.position.set(x, 0, z); m.rotation.y = ry; scene.add(m); }
for (const [x, z] of [[-12, 16], [-12, -16], [-12, 32]]) { const l1 = lamp(5.6); l1.position.set(x, 0.03, z); scene.add(l1); }
{ const rr = rng(5901); for (let i = 0; i < 44; i++) { const a = rr() * Math.PI * 2, x = -14 + Math.cos(a) * (24 + rr() * 16), z = Math.sin(a) * (22 + rr() * 14); if (x > -4 && x < 30 && Math.abs(z) < 16) continue; const tr = bushTree(4.2 + rr() * 3.2, rr); tr.position.set(x, 0.02, z); scene.add(tr); } }
{ const rr = rng(5902); let z = -60; while (z < 60) { const w = 8 + rr() * 6, h = 6 + rr() * 3; const hm = house(w, h, 8, { rand: rr, color: [0xE8C9A0, 0xD9826A, 0xB9CFD8, 0xEBDCC2, 0xC9D8B8, 0xD7A77C][Math.floor(rr() * 6)], roof: [0x5A5E6C, 0x8A4A3A, 0x4A5A6A][Math.floor(rr() * 3)], front: 1 }); hm.position.set(-52, 0, z + w / 2); hm.rotation.y = Math.PI / 2; scene.add(hm); z += w + 1.5; } }
scene.add(world.mesh());
// the goal frame
{ const g = goalFrame(GW, GH, GD); scene.add(g); SOLIDS.push([-GD - 0.3, 0.3, -GW / 2 - 0.3, GW / 2 + 0.3, GH + 0.3]); }
// the nets, drawn on canvases: the back net (it becomes the chart), the side nets and the roof net
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return { cv, g: cv.getContext('2d'), tx }; }
function netPattern(g, w, h, a = 0.8, step = 24) { g.strokeStyle = `rgba(250,250,246,${a})`; g.lineWidth = 2.2; g.beginPath(); for (let x = -h; x < w + h; x += step) { g.moveTo(x, 0); g.lineTo(x + h, h); g.moveTo(x + h, 0); g.lineTo(x, h); } g.stroke(); }
const NET = canvasTex(1024, 376);
const netMat = new THREE.MeshBasicMaterial({ map: NET.tx, transparent: true, side: THREE.DoubleSide, toneMapped: false, depthWrite: false });
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(GW, GH), netMat); m.position.set(-GD + 0.02, GH / 2, 0); m.rotation.y = Math.PI / 2; m.renderOrder = 2; scene.add(m); }
{ const c = canvasTex(256, 256); netPattern(c.g, 256, 256, 0.75, 20); c.tx.needsUpdate = true; const mat = new THREE.MeshBasicMaterial({ map: c.tx, transparent: true, side: THREE.DoubleSide, toneMapped: false, depthWrite: false, opacity: 0.85 });
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(GD, GH), mat); m.position.set(-GD / 2, GH / 2, s * GW / 2); scene.add(m); }
  const top = new THREE.Mesh(new THREE.PlaneGeometry(GD, GW), mat); top.rotation.x = -Math.PI / 2; top.position.set(-GD / 2, GH, 0); scene.add(top); }

// ───────────────────────── the chart on the back net (an example): u runs across the goal (0 = +z, the screen's left from the front), v up
const NX = u => 30 + u * 964, NY = v => 330 - v * 270;
const base = (u, seed = 1) => 0.34 + 0.07 * Math.sin(u * 23 + seed) + 0.045 * Math.sin(u * 51 + seed * 2.3) + 0.03 * Math.sin(u * 97 + seed * 0.7);
// each chart: the line's points up to `upto` and its markers, at time t
function chartA(t) {    // the turn: a line drawn as you get up; you dive at its newest price
  const upto = 0.04 + 0.86 * seg(t, T.turn - 0.1, T.dive2 + 0.25);
  return { pts: u => base(u, 1), upto, marks: [{ u: 0.9, on: t > T.dive2 + 0.15, lab: 'you jump in', col: '#F7A600' }] };
}
function chartB(t) {    // wait: it rallies without you; jump in at the top: it drops
  const upto = t < T.wait8 ? 0.04 + 0.46 * seg(t, T.b7 - 0.1, T.same7 + 0.2) : t < T.jump8 ? 0.5 + 0.24 * seg(t, T.rally8 - 0.3, T.rally8 + 0.35) : 0.74 + 0.22 * seg(t, T.lose8 - 0.05, T.lose8 + 0.55);
  const pts = u => base(u, 2) * (u < 0.5 ? 1 : 1) + (u > 0.5 ? 0.5 * sm(0.5, 0.74, u) : 0) - (u > 0.74 ? 0.62 * sm(0.74, 0.96, u) : 0);
  return { pts, upto, marks: [{ u: 0.5, on: t > T.wait8 + 0.1, lab: 'you wait', col: '#C9CFDA', ring: true }, { u: 0.74, on: t > T.jump8 + 0.15, lab: 'you jump in', col: '#F7A600' }] };
}
const HOPS = DIVES.filter(d => d[3] === 'hop').map(d => d[0]);
function chartC(t) {    // dive after dive: a choppy line, a marker at every dive; "it isn't": they turn red
  const upto = 0.04 + 0.5 * seg(t, T.rehook - 0.1, T.rehook + 0.3) + 0.38 * seg(t, T.rehook + 0.3, T.progress9 + 0.3);
  const red = t > T.isnt;
  return { pts: u => 0.42 + 0.1 * Math.sin(u * 37) + 0.06 * Math.sin(u * 83 + 1) - (u > 0.6 ? 0.1 * (u - 0.6) : 0), upto, marks: HOPS.map((h, i) => ({ u: 0.6 + i * 0.09, on: t > h + 0.1, col: red ? '#FF5A4E' : '#F7A600', lab: '' })) };
}
function chartD(t) {    // all day: a long line from morning to evening; you still dive
  const upto = 0.04 + 0.9 * seg(t, T.chart11 - 0.2, T.day11 + 0.3);
  return { pts: u => base(u, 3) + 0.05 * Math.sin(u * 13), upto, marks: [{ u: 0.94, on: t > T.dive11 - 0.05, lab: 'you dive', col: '#F7A600' }], hours: seg(t, T.all11 - 0.1, T.day11 + 0.3) };
}
function chartAt(t) {    // which chart, and how much of the net is the chart (0 = a net)
  if (t < T.b4 - 0.3) return [chartA(t), win(t, T.turn + 0.05, T.why + 0.35, 0.4, 0.5)];
  if (t < T.rehook - 0.15) return [chartB(t), seg(t, T.b7 - 0.25, T.b7 + 0.2)];
  if (t < T.b11 - 0.1) return [chartC(t), 1];
  return [chartD(t), Math.max(1 - seg(t, T.b11 - 0.1, T.b11 + 0.25), seg(t, T.chart11 - 0.4, T.chart11))];
}
const ZONES = [[0, 1 / 3], [1 / 3, 2 / 3], [2 / 3, 1]];
function drawNet(t) {
  const g = NET.g, w = 1024, h = 376;
  g.clearRect(0, 0, w, h);
  const [C, ca] = chartAt(t);
  // the bulge where the first ball hits the net
  const hit = seg(t, T.ballIn - 0.02, T.ballIn + 0.55);
  if (ca < 1) { g.save(); g.globalAlpha = 1 - ca; netPattern(g, w, h, 0.82, 24); if (hit > 0 && hit < 1) { g.strokeStyle = `rgba(255,255,255,${0.9 * (1 - hit)})`; g.lineWidth = 6; g.beginPath(); g.arc(w / 2, h * 0.68, 30 + 160 * hit, 0, Math.PI * 2); g.stroke(); } g.restore(); }
  // the three zones (here's why): left and right pale, the middle amber
  const za = win(t, T.b4 - 0.1, T.b6 - 0.3, 0.3, 0.35);
  if (za > 0) { ZONES.forEach(([a, b], i) => { g.fillStyle = i === 1 ? `rgba(247,166,0,${0.42 * za})` : `rgba(255,255,255,${0.16 * za})`; g.fillRect(a * w + 3, 0, (b - a) * w - 6, h); }); g.strokeStyle = `rgba(255,200,74,${0.95 * za})`; g.lineWidth = 6; g.strokeRect(w / 3 + 3, 3, w / 3 - 6, h - 6); }
  if (ca > 0.001) {
    g.save(); g.globalAlpha = ca;
    g.fillStyle = 'rgba(14,20,38,0.95)'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(120,140,190,.28)'; g.lineWidth = 1.5; for (let y = 60; y < h - 20; y += 60) { g.beginPath(); g.moveTo(20, y); g.lineTo(w - 20, y); g.stroke(); }
    g.font = "700 22px Inter"; g.fillStyle = 'rgba(255,255,255,.7)'; g.textBaseline = 'middle'; g.fillText('A COIN · AN EXAMPLE', 30, 28);
    // the line
    const N = 120; g.lineWidth = 7; g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = '#3BE08E'; g.beginPath(); let last = null;
    for (let i = 0; i <= N; i++) { const u = 0.04 + i / N * 0.92; if (u > C.upto) break; const x = NX(u), y = NY(C.pts(u)); if (!last) g.moveTo(x, y); else g.lineTo(x, y); last = [x, y]; }
    if (last && C.upto > 0.04) { const x = NX(C.upto), y = NY(C.pts(C.upto)); g.lineTo(x, y); g.stroke(); g.fillStyle = '#3BE08E'; g.beginPath(); g.arc(x, y, 8, 0, Math.PI * 2); g.fill(); } else g.stroke();
    // the markers: where you jumped in (or waited)
    for (const m of C.marks) { if (!m.on || m.u > C.upto + 0.001) continue; const x = NX(m.u), y = NY(C.pts(m.u));
      g.beginPath(); g.arc(x, y, 17, 0, Math.PI * 2); if (m.ring) { g.lineWidth = 5; g.strokeStyle = m.col; g.stroke(); } else { g.fillStyle = m.col; g.fill(); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke(); }
      if (m.lab) { g.font = "800 24px Inter"; g.fillStyle = m.col; const tw = g.measureText(m.lab.toUpperCase()).width; g.fillText(m.lab.toUpperCase(), Math.min(w - tw - 14, Math.max(14, x - tw / 2)), y > 120 ? y - 40 : y + 42); } }
    if (C.hours) { g.save(); g.globalAlpha = ca * C.hours; g.font = "700 24px Inter"; g.fillStyle = 'rgba(255,225,160,.95)'; const L = [['9 AM', 0.04], ['12 PM', 0.48], ['5 PM', 0.9]]; for (const [s, u] of L) g.fillText(s, NX(u) - 30, h - 22); g.restore(); }
    g.restore();
  }
  NET.tx.needsUpdate = true;
}

// ───────────────────────── people: you in goal, the friend who takes the penalty, two teammates, your friends at the side, people in the park
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.14 });
// you: a runner with arms and legs, amber shirt, green gloves; facing +x (out of the goal)
const you = runner({ shirt: 0xF7A600, shorts: 0x23262E, skin: SKIN[3], hair: 0x2A1E16, sleeve: 0xF7A600, mat: YOU_MAT }); scene.add(you);
you.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
for (const a of you.userData.arms) { const gl = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1, 0), new THREE.MeshLambertMaterial({ color: 0x3BE08E })); gl.position.set(0.27, -0.3, 0); a.add(gl); }
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.78, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); scene.add(youRing);
// a ghost keeper who stays in the middle (here's why: 6 in 100)
const ghostMat = new THREE.MeshBasicMaterial({ color: 0xFFD27A, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
const ghost = runner({ mat: ghostMat }); ghost.position.set(KX, 0.02, 0); scene.add(ghost);
for (const a of ghost.userData.arms) a.rotation.x = a.position.z > 0 ? -0.7 : 0.7;
// the friend who takes the penalties (red shirt); two teammates waiting at the edge of the box
const kicker = runner({ shirt: 0xC8423A, shorts: 0xF4F1EA, skin: SKIN[1], hair: 0x1C1C22 }); scene.add(kicker);
const mates = [runner({ shirt: 0xC8423A, shorts: 0xF4F1EA, skin: SKIN[4], hair: 0x6B4A2E }), runner({ shirt: 0x2F6FB8, shorts: 0x23262E, skin: SKIN[2], cap: 0xF6F2E0 })]; mates.forEach(m => scene.add(m));
const MATE_POS = [[13.0, -3.6], [15.0, -9.0]];
// your friends at the side (+z), watching; raised arms when they cheer
function arms(sleeve, skin) { const b = new GB(); for (const s of [-1, 1]) { b.cyl(0.065, 0.075, 0.76, 6, sleeve, 0, 1.47, s * 0.37, s * 0.40, 0, 0); b.ball(0.1, 0, skin, 0, 1.83, s * 0.53); } const m = b.mesh(); m.visible = false; return m; }
const mkP = (rr, o = {}) => { const top = o.robe ?? TOPS[Math.floor(rr() * TOPS.length)], sk = o.skin ?? SKIN[Math.floor(rr() * SKIN.length)];
  const m = person(Object.assign({ robe: top, skin: sk, short: HAIR[Math.floor(rr() * HAIR.length)], s: 0.93 + rr() * 0.12 }, o)); m.castShadow = true; m.userData.s0 = m.scale.x;
  const a = arms(top, sk); m.add(a); m.userData.arms = a; scene.add(m); return m; };
const FR = [[2.4, 5.6], [3.7, 6.5], [5.1, 5.8], [6.3, 6.9]];
const friends = (() => { const rr = rng(5931); return FR.map(() => mkP(rr)); })();
// two people on a bench behind the goal, a dog walker and a jogger on the paths
const bench = (() => { const rr = rng(5932); return [mkP(rr), mkP(rr)]; })();
const walker = (() => { const rr = rng(5933); return mkP(rr, { robe: 0x7A4FA0 }); })();
const pup = dog(0xC98A3C); scene.add(pup);
const jogger = runner({ shirt: 0x2FA39A, shorts: 0x23262E, skin: SKIN[2], hair: 0x4A3222 }); scene.add(jogger);
// the balls: the real one and the ghost kicks (here's why: ten kicks, left, middle and right)
const ballG = footballGeo(0.21), ballMat = new THREE.MeshLambertMaterial({ vertexColors: true });
const ball = new THREE.Mesh(ballG, ballMat); ball.castShadow = true; scene.add(ball);
const shotBall = new THREE.Mesh(ballG, ballMat); shotBall.castShadow = true; scene.add(shotBall);
const ghostBallMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.9, toneMapped: false });
const GHOSTS = []; { const rr = rng(5940); const zs = [-2.3, -1.6, -2.6, 0.3, -0.4, 0.55, 1.5, 2.4, 1.9, 2.7]; const order = [3, 0, 7, 4, 1, 8, 5, 9, 2, 6];
  order.forEach((k, i) => { const m = new THREE.Mesh(ballG, ghostBallMat.clone()); scene.add(m); GHOSTS.push({ m, z: zs[k], y: 0.4 + rr() * 1.4, t0: T.kicks4 - 0.15 + i * 0.17, mid: Math.abs(zs[k]) < 1 }); }); }
const midRing = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.36, 20), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, side: THREE.DoubleSide, toneMapped: false, depthWrite: false }));
const MIDR = GHOSTS.filter(g => g.mid).map(() => { const r = midRing.clone(); r.material = midRing.material.clone(); r.rotation.y = Math.PI / 2; scene.add(r); return r; });

// ───────────────────────── where you are at time t: standing ready in the middle, diving, lying, getting up
function keeperAt(t) {
  let st = { x: KX, z: 0, y: 0.02, rx: 0, arms: 0.75, bounce: 1, down: 0, dir: 0 };
  for (const [t0, dir, hold, kind] of DIVES) {
    if (t < t0) break;
    const hop = kind === 'hop', fl = hop ? 0.28 : 0.42, reach = hop ? 0.5 : 0.95, tilt = hop ? 0.75 : 1.38, up = hop ? 0.18 : 0.6;
    const u = seg(t, t0, t0 + fl), g = 1 - seg(t, t0 + fl + hold, t0 + fl + hold + up);    // g: 1 while down, back to 0 when standing again
    if (t > t0 + fl + hold + up) continue;
    const k = eo(u) * g;
    st = { x: KX + 0.2 * k, z: dir * reach * k, y: 0.02 + (hop ? 0.25 : 0.62) * Math.sin(Math.PI * Math.min(1, u)) * (u < 1 ? 1 : 0) + (hop ? 0 : 0.22) * k * (u >= 1 ? 1 : u), rx: dir * tilt * k, arms: lerp(0.75, Math.PI, Math.min(1, k * 1.4)), bounce: 1 - k, down: k, dir };
  }
  return st;
}
function kickerAt(t) {   // runs up to the spot, kicks, celebrates; walks back to the ball for the later shots
  const run0 = [13.4, 2.0], atBall = [SPOT[0] + 0.6, 0.38], rest = [SPOT[0] + 3.8, -6.6];
  if (t < T.shot + 0.05) { const u = seg(t, -0.5, T.shot); return { x: lerp(run0[0], atBall[0], u), z: lerp(run0[1], atBall[1], u), ry: lerp(Math.PI - 0.42, Math.PI - 0.1, sm(0.6, 1, u)), run: 1, kick: seg(t, T.shot - 0.22, T.shot + 0.12), cheer: 0 }; }
  const m = seg(t, T.shot + 0.05, T.shot + 1.45);
  let st = { x: lerp(atBall[0], rest[0], m), z: lerp(atBall[1], rest[1], m), ry: Math.PI - 0.6 * m, run: m > 0 && m < 1 ? 0.5 : 0, kick: 0, cheer: win(t, T.ballIn - 0.05, T.turn + 0.6, 0.2, 0.5) };
  for (const [tk] of SHOTS.slice(1)) if (t > tk - 1.0 && t < tk + 1.4) { const a = seg(t, tk - 1.0, tk - 0.15), b = seg(t, tk + 0.4, tk + 1.4), w = a * (1 - b);
    st = { x: lerp(rest[0], atBall[0], w), z: lerp(rest[1], atBall[1], w), ry: lerp(Math.PI - 0.6, Math.PI + 0.15, w), run: (a > 0 && a < 1) || (b > 0 && b < 1) ? 0.6 : 0, kick: win(t, tk - 0.22, tk + 0.35, 0.25, 0.3), cheer: 0 }; }
  return st;
}
function shotPos(t) {    // the ball in flight for the later shots (null when none)
  for (const [tk, z, y, fl] of SHOTS.slice(1)) { const x = t - tk; if (x < 0 || x > fl + 0.9) continue; const u = c01(x / fl);
    const p = [lerp(SPOT[0], -GD + 0.3, u), 0.21 + (y - 0.21) * u + 0.35 * Math.sin(Math.PI * u), lerp(0, z, u)]; if (x > fl) { const d = seg(x, fl, fl + 0.5); p[1] = lerp(y, 0.21, d * d); p[0] = -GD + 0.3; } return { p, o: 1 - seg(x, fl + 0.5, fl + 0.9) }; }
  return null;
}

// ───────────────────────── camera path (spherical keys around a target; `dn` puts the subject that many degrees below the middle of the frame)
const GC = [-0.4, 1.15, 0];
const CAM = [
  { t: 0, tg: [5.2, 1.2, 1.4], d: 35, az: 71, el: 12.5, dn: 2.6 },                                     // frame 0: the whole penalty from behind your friend's run-up: you in goal, your friends at the side
  { t: 1.35, tg: [4.2, 1.1, 0.8], d: 28, az: 73, el: 11.5, dn: 2.4 },                                  // slowly pushing in
  { t: T.shot + 0.25, tg: [2.2, 1.0, 0.0], d: 16.5, az: 83, el: 9, dn: 1.8, mv: 3 },                    // the dive, the kick
  { t: T.ballIn, tg: [-0.4, 1.0, -0.3], d: 12.0, az: 78, el: 8, dn: 1.2, mv: 1 },                        // down the middle
  { t: T.turn + 0.1, tg: [-0.4, 1.0, -0.4], d: 11.5, az: 76, el: 8, dn: 1.2 },
  { t: T.dive2 + 0.45, ...{ tg: GC, d: 23.5, az: 90, el: 5, dn: -1.2 }, mv: 1 },                         // the turn: the net is a chart; you dive at it
  { t: T.why + 0.2, tg: GC, d: 24, az: 90.5, el: 6, dn: -1.2 },
  { t: T.kicks4 + 0.2, tg: [1.5, 1.2, 0], d: 26, az: 91, el: 8, dn: -4.5, mv: 1 },                       // here's why: ten kicks from the spot; the numbers below
  { t: T.stay5, tg: [0.2, 1.1, 0], d: 23, az: 90, el: 7.5, dn: -4.5, mv: 1 },                             // the ghost keeper who stays
  { t: T.b6 + 0.25, tg: [2.0, 1.1, 2.4], d: 20.5, az: 62, el: 9.5, dn: 1.0, mv: 3 },                          // stand still and miss: your friends
  { t: T.dive6 + 0.1, tg: [1.6, 1.1, 2.1], d: 19.5, az: 59, el: 9.5, dn: 1.0 },                               // dive and miss
  { t: T.luck6 + 0.3, tg: [1.4, 1.1, 2.0], d: 19, az: 58, el: 9.5, dn: 1.0 },
  { t: T.b7 + 0.55, tg: GC, d: 23.5, az: 90, el: 4.5, dn: -1.2, mv: 1 },                                 // trading feels the same: the chart again
  { t: T.luck8 + 0.2, tg: GC, d: 22.5, az: 89.5, el: 4.5, dn: -1.2 },
  { t: T.rehook + 0.3, tg: [0, 1.0, 0], d: 15, az: 84, el: 4, dn: 0.4, mv: 3 },                          // dive after dive
  { t: T.isnt, tg: [0, 1.0, 0], d: 14.5, az: 86, el: 4, dn: 0.4 },
  { t: T.study10 + 0.2, tg: GC, d: 25, az: 90, el: 8, dn: -6.0, mv: 1 },                                  // the proof below the goal
  { t: T.money10 + 0.5, tg: GC, d: 26, az: 90.5, el: 8, dn: -6.0 },
  { t: T.goal11 + 0.3, tg: [0.6, 1.1, 0], d: 16, az: 64, el: 8, dn: 1.0, mv: 1 },                         // in goal: a split second
  { t: T.chart11 + 0.35, tg: GC, d: 23.5, az: 88, el: 6, dn: -1.0, mv: 1 },                               // on a chart: all day
  { t: T.dive11 + 0.6, tg: GC, d: 23, az: 88.5, el: 6, dn: -1.0 },
  { t: T.maybe1 + 1.0, tg: [-0.4, 1.0, 0], d: 27, az: 92, el: 13, dn: 8.5, mv: 1 },                       // the last card above, the goal below
  { t: DUR + 0.4, tg: [-0.4, 1.0, 0], d: 28.5, az: 93, el: 13.5, dn: 8.5 },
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
.goal{font:900 92px/1 'Figtree',sans-serif;color:#FFC84A;letter-spacing:-1px;text-shadow:0 4px 0 rgba(5,7,20,.55),0 0 26px rgba(5,7,20,.6);}
.pnl{width:920px;box-sizing:border-box;padding:26px 40px 24px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.pnl .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#FFD27A;}
.pnl .f{margin-top:16px;font:700 38px/1.2 'Figtree',sans-serif;color:#fff;}
.pnl .f b{font:800 50px/1 'JBM',monospace;color:#FF5A4E;margin:0 6px;}
.pnl .sub{margin-top:12px;font:500 21px/1.3 'Inter',sans-serif;letter-spacing:.02em;color:rgba(255,255,255,.72);white-space:normal;}
.st .g{margin-top:18px;display:grid;grid-template-columns:190px 1fr 1fr 1fr;row-gap:10px;align-items:center;}
.st .g span{font:700 22px/1 'Inter',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#C9CFDA;text-align:left;}
.st .g .h{font:700 21px/1 'Inter',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.55);text-align:center;}
.st .g .h.m{color:#FFC84A;}
.st .g b{font:800 52px/1.1 'JBM',monospace;color:#fff;text-align:center;}
.st .g b.m{color:#1C1300;background:#F7A600;border-radius:16px;margin:0 22px;}
.st .r2{transition:none;}
.dts .grid{margin:16px auto 0;width:360px;line-height:0;white-space:normal;}
.dts .grid i{display:inline-block;width:26px;height:26px;margin:5px;border-radius:50%;background:rgba(255,255,255,.14);box-sizing:border-box;}
.dts .grid i.g{background:#3BE08E;}
.dts .grid i.r{background:#FF5A4E;}
`}));
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const youTag = mk('tag am', 'you'), diveTag = mk('tag am', 'you dive'), goalTxt = mk('goal', 'GOAL!');
const chipTurn = mk('chip am', 'you · trading'), chartTag = mk('tag grey', 'a coin · an example');
const ST = mk('pnl st', `<div class="t">286 penalties · top leagues · out of 100</div><div class="g"><span></span><div class="h">left</div><div class="h m">middle</div><div class="h">right</div><span class="r1">kicks</span><b class="r1">32</b><b class="r1 m">29</b><b class="r1">39</b><span class="r2">keepers</span><b class="r2">49</b><b class="r2 m">6</b><b class="r2">44</b></div><div class="sub">the keeper's left and right · Bar-Eli et al., Journal of Economic Psychology, 2007</div>`);
const STr1 = ST.querySelectorAll('.r1'), STr2 = ST.querySelectorAll('.r2');
const ghostTag = mk('tag am lg', 'stay · <b>6</b> in 100');
const faultTag = mk('tag red lg', 'your fault'), whyTag = mk('tag grey', 'why didn\'t you move?!'), luckTag = mk('tag grey lg', 'just bad luck'), unluckyTag = mk('tag grey', 'unlucky!');
const sameChip = mk('chip am', 'the same goal · a chart now');
const fault8Tag = mk('tag red lg', 'your fault'), luck8Tag = mk('tag grey lg', 'bad luck');
const rehookChip = mk('chip am', 'it feels like progress');
const countTag = mk('tag am lg', 'dives today: <b>0</b>'), countB = countTag.querySelector('b');
const DT = mk('pnl dts', `<div class="t">day traders · Brazil · index futures</div><div class="grid">${'<i></i>'.repeat(100)}</div><div class="f"><b>97</b> in 100 lost money</div><div class="sub">1,551 people who day-traded on 300 days or more, 2013–2015 · Chague, De-Losso &amp; Giovannetti, 2019</div>`);
const DTi = DT.querySelectorAll('.grid i'), DTf = DT.querySelector('.f'), DTs = DT.querySelector('.sub');
const splitTag = mk('tag am lg', 'in goal · a split second'), dayTag = mk('tag am lg', 'on a chart · all day'), stillTag = mk('tag red', 'you still dive');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Penalties: 286 kicks in top leagues, Bar-Eli et al., Journal of Economic Psychology 2007.\nDay traders: Brazil, 2013-2015, Chague, De-Losso & Giovannetti 2019. The chart is an example. Not advice.';
// which dots are red (97 of 100), in a fixed scattered order; the three green ones stay
const DORD = (() => { const rr = rng(5977), a = [...Array(100).keys()]; for (let i = 99; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
const GREEN = new Set([DORD[97], DORD[98], DORD[99]]);
let dotState = -1;

function updateUI(t, K) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.6, 0.01, 0.3), 1);
  const head = [K.x + 0.1, 2.5 + K.y * 0.5, K.z];
  // the hook: you; the dive; GOAL
  putW(youTag, proj(...head), Math.max(win(t, -1, T.beat2 - 0.05, 0.01, 0.15), win(t, T.b12 + 1.2, DUR + 1, 0.3, 0.2)), 1);
  putW(diveTag, proj(K.x, 2.2, K.z - 0.4), win(t, T.beat2 + 0.05, T.ballIn - 0.35, 0.12, 0.2), pop(t, T.beat2 + 0.05));
  put(goalTxt, W / 2, 760, win(t, T.ballIn + 0.05, T.turn - 0.1, 0.1, 0.25), pop(t, T.ballIn + 0.05, 0.4));
  // the turn
  put(chipTurn, W / 2, 1420, win(t, T.trade2 - 0.15, T.why + 0.1, 0.2, 0.2), pop(t, T.trade2 - 0.15));
  putW(chartTag, proj(-GD, GH + 0.65, 0), Math.max(win(t, T.dive2 + 0.3, T.why + 0.2, 0.2, 0.2), win(t, T.b7 + 0.6, T.wait8 + 0.3, 0.2, 0.2), win(t, T.chart11 + 0.3, T.all11 + 0.2, 0.2, 0.2)), 1);
  // here's why: the numbers, the ghost keeper
  { const o = win(t, T.b4 + 0.05, T.b6 - 0.15, 0.25, 0.3), a1 = seg(t, T.three4 - 0.05, T.three4 + 0.25), a2 = seg(t, T.keepers5, T.keepers5 + 0.3);
    STr1.forEach(e => e.style.opacity = a1.toFixed(2)); STr2.forEach(e => e.style.opacity = a2.toFixed(2)); put(ST, W / 2, 1290, o, pop(t, T.b4 + 0.05)); }
  putW(ghostTag, proj(KX, 2.75, 0), win(t, T.six5 - 0.05, T.b6 - 0.1, 0.15, 0.25), pop(t, T.six5 - 0.05));
  // stand still and miss: your fault; dive and miss: bad luck
  const fp = proj(4.3, 3.1, 6.3); fp[0] = Math.max(fp[0], 300);
  putW(whyTag, fp, win(t, T.miss6 + 0.25, T.dive6 - 0.1, 0.15, 0.2), pop(t, T.miss6 + 0.25));
  putW(faultTag, proj(...head), win(t, T.fault6 - 0.05, T.dive6 - 0.1, 0.12, 0.2), pop(t, T.fault6 - 0.05));
  putW(unluckyTag, fp, win(t, T.miss6b + 0.35, T.b7 + 0.1, 0.15, 0.2), pop(t, T.miss6b + 0.35));
  putW(luckTag, proj(K.x, 2.3, K.z), win(t, T.bad6 - 0.05, T.b7 + 0.1, 0.12, 0.2), pop(t, T.bad6 - 0.05));
  // trading feels the same: the chart; wait and it rallies (your fault); jump in and it drops (bad luck)
  put(sameChip, W / 2, 1420, win(t, T.trading7 - 0.05, T.wait8 + 0.2, 0.2, 0.2), pop(t, T.trading7 - 0.05));
  putW(fault8Tag, proj(KX, 2.75, 0), win(t, T.fault8 - 0.05, T.jump8 + 0.05, 0.12, 0.2), pop(t, T.fault8 - 0.05));
  putW(luck8Tag, proj(K.x, 2.3, K.z), win(t, T.luck8 - 0.3, T.rehook, 0.12, 0.2), pop(t, T.luck8 - 0.3));
  // the rehook: dive after dive feels like progress; it isn't
  put(rehookChip, W / 2, 412, win(t, T.feels9 - 0.1, T.isnt + 0.1, 0.18, 0.2), pop(t, T.feels9 - 0.1));
  { const n = HOPS.filter(h => t > h + 0.05).length, red = t > T.isnt; const s = String(n); if (countB.textContent !== s) countB.textContent = s; countTag.classList.toggle('red', red); countTag.classList.toggle('am', !red);
    putW(countTag, proj(KX, 3.0, 0), win(t, T.rehook + 0.12, T.study10 - 0.1, 0.15, 0.25), pop(t, T.rehook + 0.12)); }
  // the proof: 97 dots in 100 turn red
  { const o = win(t, T.study10 - 0.1, T.b11 - 0.1, 0.25, 0.3), k = Math.floor(97 * eo(seg(t, T.n97, T.n100 + 0.35)));
    if (k !== dotState) { dotState = k; DTi.forEach((e, i) => { const r = DORD.indexOf(i); e.className = GREEN.has(i) ? (k >= 97 ? 'g' : '') : (r < k ? 'r' : ''); }); }
    DTf.style.opacity = seg(t, T.n100 + 0.1, T.n100 + 0.4).toFixed(2); DTf.style.transform = `scale(${(1 + 0.08 * Math.sin(Math.PI * seg(t, T.lost10, T.lost10 + 0.5))).toFixed(3)})`;
    DTs.style.opacity = seg(t, T.people10, T.people10 + 0.3).toFixed(2); DTs.style.color = t > T.days10 && t < T.lost10 + 0.2 ? '#FFE1A0' : 'rgba(255,255,255,.72)';
    put(DT, W / 2, 1255, o, pop(t, T.study10 - 0.1)); }
  // the ending: a split second in goal, all day on a chart
  putW(splitTag, proj(1.2, 3.0, -1.2), win(t, T.split11 - 0.1, T.chart11 - 0.2, 0.15, 0.2), pop(t, T.split11 - 0.1));
  put(dayTag, W / 2, 1420, win(t, T.all11 - 0.1, T.maybe1 - 0.2, 0.15, 0.2), pop(t, T.all11 - 0.1));
  putW(stillTag, proj(K.x, 2.4, K.z), win(t, T.dive11 + 0.05, T.maybe1 - 0.1, 0.12, 0.2), pop(t, T.dive11 + 0.05));
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 790, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function placePerson(m, x, z, moving, t, ph, vis = 1, lift = 0, jump = 0) {
  m.visible = vis > 0.01; if (!m.visible) return; m.position.set(x, 0.02 + lift + Math.abs(Math.sin(t * 9 + ph)) * (0.09 * moving + 0.42 * jump), z); m.scale.setScalar((m.userData.s0 ?? 1) * Math.max(0.001, vis));
  if (m.userData.arms) m.userData.arms.visible = jump > 0.25;
}
function cheerAmp(times, t) { let a = 0; for (const [g0, hold] of times) { const x = t - g0; if (x < -0.05) continue; a = Math.max(a, sm(-0.05, 0.25, x) * (1 - sm(hold, hold + 0.8, x))); } return a; }
const FR_CHEER = [[T.ballIn + 0.1, 1.6]], FR_HOP = [[T.miss6b + 0.35, 0.7]];
function renderAt(t) {
  const s = skyAt(t);
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  drawNet(t);
  // you
  const K = keeperAt(t), bob = Math.abs(Math.sin(t * 7)) * 0.07 * K.bounce;
  you.position.set(K.x, K.y + bob, K.z); you.rotation.set(K.rx, 0, -0.12 * K.bounce);
  { const [l0, l1] = you.userData.legs, [a0, a1] = you.userData.arms; l0.rotation.set(0.22 * K.bounce, 0, 0.1 * K.down); l1.rotation.set(-0.22 * K.bounce, 0, -0.1 * K.down);
    a0.rotation.set(K.arms, 0, 0); a1.rotation.set(-K.arms, 0, 0); }
  youRing.position.set(K.x, 0.04, K.z * 0.9); youRing.scale.setScalar(1.25 + 0.08 * Math.sin(t * 5)); YOU_MAT.emissiveIntensity = 0.14 + 0.25 * (s.glow || 0);
  // the ghost keeper (stays in the middle) and its fade
  { const o = win(t, T.stay5 - 0.1, T.b6 - 0.2, 0.3, 0.3); ghostMat.opacity = 0.42 * o; ghost.visible = o > 0.01; ghost.position.y = 0.02 + Math.abs(Math.sin(t * 7)) * 0.05; }
  // the kicker and the teammates
  { const k = kickerAt(t); kicker.position.set(k.x, 0.02, k.z); kicker.rotation.y = k.ry; kicker.userData.pose(t * 11, 0.75 * k.run, 0.12 * k.run);
    const [l0, l1] = kicker.userData.legs, [a0, a1] = kicker.userData.arms;
    if (k.kick > 0) { l1.rotation.z = lerp(-0.9, 1.3, eo(k.kick)); l0.rotation.z = -0.15; }
    if (k.cheer > 0) { a0.rotation.x = lerp(0, 2.7, k.cheer); a1.rotation.x = lerp(0, -2.7, k.cheer); kicker.position.y = 0.02 + Math.abs(Math.sin(t * 9)) * 0.3 * k.cheer; } else { a0.rotation.x = 0; a1.rotation.x = 0; } }
  mates.forEach((m, i) => { const [x, z] = MATE_POS[i]; m.position.set(x, 0.02, z); m.rotation.y = Math.PI + (i ? -0.35 : 0.35); m.userData.pose(t * 3 + i, 0.08, 0.15); });
  // your friends at the side: they face the pitch; they cheer the first goal, shake their heads at your fault, hop at bad luck
  { const ch = cheerAmp(FR_CHEER, t), hop = cheerAmp(FR_HOP, t), shake = win(t, T.miss6 + 0.2, T.dive6 - 0.2, 0.15, 0.2);
    friends.forEach((m, i) => { const [x, z] = FR[i]; placePerson(m, x, z, 0, t, i * 1.7, 1, 0, Math.max(ch, hop * 0.6) * (0.8 + 0.2 * Math.sin(i * 2.1))); m.rotation.y = Math.PI / 2 + 0.35 + 0.12 * Math.sin(t * 0.6 + i) + shake * 0.45 * Math.sin(t * 14 + i); }); }
  bench.forEach((m, i) => { placePerson(m, -9.4, 7.0 + i * 1.0, 0, t, i, 1, -0.32); m.rotation.y = 0; });
  { const wx = -12 + 0.1 * Math.sin(t * 0.3), wz = 24 - 1.15 * t; placePerson(walker, wx, wz, 1, t, 0.4, Math.abs(wz) < 34 ? 1 : 0); walker.rotation.y = Math.PI / 2; pup.position.set(wx + 0.9, 0.02 + Math.abs(Math.sin(t * 12)) * 0.05, wz - 1.4); pup.rotation.y = Math.PI / 2; pup.visible = walker.visible; }
  { const jx = -14 + 2.4 * ((t * 0.9) % 60), jz = -19.2; jogger.position.set(jx, 0.02, jz); jogger.rotation.y = 0; jogger.userData.pose(t * 10, 0.7, 0.1); jogger.visible = jx < 40; }
  // the first ball: on the spot, then down the middle into the net
  { let p; const x = t - T.shot, fl = SHOTS[0][3];
    if (x < 0) p = SPOT; else if (x < fl) { const u = x / fl; p = [lerp(SPOT[0], -GD + 0.35, u), 0.21 + 0.42 * Math.sin(Math.PI * u) * (1 - u * 0.4) + 0.2 * u, lerp(0, 0.05, u)]; }
    else { const d = seg(x, fl, fl + 0.45); p = [-GD + 0.35 + 0.15 * d, lerp(0.55, 0.21, d * d), 0.05]; }
    ball.position.set(...p); ball.rotation.set(t * 3, t * 5, 0); }
  // the later shots: one ball, reused
  { const sp = shotPos(t); shotBall.visible = !!sp; if (sp) { shotBall.position.set(...sp.p); shotBall.rotation.set(t * 4, t * 6, 0); } }
  // ghost kicks (here's why)
  GHOSTS.forEach((g, i) => { const x = t - g.t0, fl = 0.5, o = win(t, g.t0, T.b5 + 0.6, 0.05, 0.4); g.m.visible = o > 0.01 && x > 0; if (!g.m.visible) { if (g.mid) MIDR[GHOSTS.filter(h => h.mid).indexOf(g)].visible = false; return; }
    const u = c01(x / fl); g.m.position.set(lerp(SPOT[0], -GD + 0.3, u), lerp(0.21, g.y, u) + 0.3 * Math.sin(Math.PI * u), lerp(0, g.z, u)); g.m.material.opacity = 0.85 * o;
    if (g.mid) { const r = MIDR[GHOSTS.filter(h => h.mid).indexOf(g)]; r.visible = u >= 1; r.position.set(-GD + 0.25, g.y, g.z); r.material.opacity = o; r.scale.setScalar(1 + 0.15 * Math.sin(t * 6)); } });
  setCamera(t);
  dome.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(140, Math.max(16, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 380, camTg.y + sd[1] * 380, camTg.z + sd[2] * 380);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t, K);
}
window.camCheck = () => {
  const boxes = SOLIDS.map(([x0, x1, z0, z1, h]) => [x0, x1, z0, z1, 0, h, 'goal']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (c.x > x0 - 0.7 && c.x < x1 + 0.7 && c.z > z0 - 0.7 && c.z < z1 + 0.7 && c.y > y0 - 0.7 && c.y < y1 + 0.7) { hit = nm; break; }
    for (const [x, z] of FR.concat(MATE_POS)) if (!hit && Math.hypot(c.x - x, c.z - z) < 0.9 && c.y < 2.6) hit = 'person';
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
// sound cues: the dives (and hops), the kicks, the ball into the net, the ghost kicks, the friends
window.CUES = { T, DUR, open: OPEN, arm: 'N',
  dives: DIVES.map(d => [r3(d[0]), d[1], d[3], r3(d[0] + (d[3] === 'hop' ? 0.28 : 0.42))]), kicks: SHOTS.map(s => r3(s[0])), nets: SHOTS.map(s => r3(s[0] + s[3])),
  ghosts: GHOSTS.map(g => [r3(g.t0), r3(g.t0 + 0.5), g.mid ? 1 : 0]).sort((a, b) => a[0] - b[0]), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '900 56px Figtree', '900 92px Figtree', '800 30px JBM', '800 52px JBM', '700 22px Inter', '800 24px Inter', '700 24px Inter', '500 21px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
