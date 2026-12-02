// It Just Rained (episode 38, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video, a park on a "30% chance of rain" day. It changes meaning, not place: the park's forecast board turns into
// your last trade at the turn, ten days become ten trades, a coin is flipped on the lawn, and the sun comes back for the ending.
import * as THREE from 'three';
import { SKIN, MAT, GOLD, rng, GB, person, cloud, umbrella, bushTree, BIGCOIN } from './kit.js';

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
const R = rng(20261202);
const OPEN = Object.assign({ words: 'wrong', text: 'captions', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.45,                                                                   // the second event: the grey cloud slides over the sun, the first drops
  rain: wt(1, 'rain,') + 0.15, soaked: wt(1, 'soaked,') - 0.1, forecast: wt(1, 'forecast') - 0.1, wasnt: wt(1, "wasn't") - 0.05, wrong: wt(1, 'wrong.') - 0.05,
  turn: S(2) - 0.05, neither: wt(2, 'neither') - 0.05, losing: wt(2, 'losing') - 0.1, trade2: wt(2, 'trade.') - 0.1,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, ten: wt(4, 'ten') - 0.1, days: wt(4, 'days') - 0.05, three4: wt(4, 'three') - 0.1, rain4: wt(4, 'rain.') - 0.1,
  b5: S(5) - 0.05, one5: wt(5, 'one') - 0.1, three5: wt(5, 'three.') - 0.1,
  b6: S(6) - 0.05, plan6: wt(6, 'plan') - 0.1, fc6: wt(6, 'forecast') - 0.1,
  b7: S(7) - 0.05, seven: wt(7, 'seven') - 0.1, ten7: wt(7, 'ten.') - 0.1, three7: wt(7, 'Three') - 0.1, lose: wt(7, 'lose.') - 0.1,
  rehook: S(8) - 0.05, red8: wt(8, 'red') - 0.1, proof: wt(8, 'proof.') - 0.1,
  b9: S(9) - 0.05, isnt: wt(9, "isn't.") - 0.05, judge: wt(9, 'Judge') - 0.05, one9: wt(9, 'one') - 0.1, coin: wt(9, 'coin') - 0.1, flip: wt(9, 'flip') - 0.1, passes: wt(9, 'passes') - 0.1, half: wt(9, 'half') - 0.1,
  b10: S(10) - 0.05, sit: wt(10, 'seven-in-ten') - 0.1, fails: wt(10, 'fails') - 0.1, three10: wt(10, 'three') - 0.1, one10: wt(10, 'One') - 0.1, apart: wt(10, 'apart.') - 0.1,
  b11: S(11) - 0.05, wet: wt(11, 'wet') - 0.1, fc11: wt(11, 'forecast.') - 0.1, one11: wt(11, 'One', 1) - 0.1, red11: wt(11, 'red') - 0.1, plan11: wt(11, 'plan.') - 0.1,
  b12: S(12) - 0.05, maybe1: wt(12, 'Maybe', 0) - 0.1, fine: wt(12, 'fine.') - 0.1, maybe2: wt(12, 'Maybe', 1) - 0.1, rained: wt(12, 'rained.') - 0.1,
  end: E(12),
};
T.use = T.end + 0.3;
// the board in the park flips: forecast → your last trade → your plan → the forecast again → your plan again
T.flips = [[T.neither + 0.05, 'trade'], [T.plan6, 'plan'], [T.wet + 0.1, 'fc2'], [T.red11, 'plan2']];
T.coinUp = T.coin + 0.05; T.coinDown = T.half + 0.05;
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 90, 620);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.5, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 216, 52, 0xFFF8E0, 38),
  STORM: P(0x56606E, 0x7E8996, 0xB6BDC4, 0xA8B0B8, 0xDCE4EE, 1.45, 0xC7D0DA, 0x6F7A62, 1.75, 0, 0, 216, 52, 0xDDE3EA, 0),
  RAIN: P(0x66727F, 0x8D99A6, 0xC2C8CE, 0xB4BCC4, 0xE4EAF2, 1.7, 0xD0D8E2, 0x76806A, 1.8, 0, 0, 216, 52, 0xE4EAF0, 0),
  GOLDEN: P(0x3C7FCB, 0xA9D2F0, 0xFFE2B0, 0xF6DDB0, 0xFFE0A8, 3.3, 0xE8E2CC, 0xC9A26A, 1.6, 0, 0, 230, 34, 0xFFE8B0, 42),
};
// a sunny park, a grey sky by "soaked", steady rain through the middle, and the sun again on "one wet day"
const SKY = [[0, 'DAY'], [T.beat2 - 0.25, 'DAY'], [T.beat2 + 0.75, 'STORM'], [T.b4, 'STORM'], [T.b4 + 1.5, 'RAIN'], [T.wet, 'RAIN'], [T.wet + 1.4, 'DAY'], [T.b12, 'DAY'], [T.b12 + 2.5, 'GOLDEN'], [DUR + 1, 'GOLDEN']];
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

// ───────────────────────── the park
const lawn = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x86C25E })); lawn.receiveShadow = true; scene.add(lawn);
const world = new GB();
world.box(80, 0.04, 2.4, 0xE9DCB8, 0, 0.02, 7.9);                                                   // the path along the front
for (let k = 0; k < 9; k++) world.box(2.2, 0.045, 2.6, 0xE9DCB8, -4.2 + k * 0.05, 0.022, 6.4 - k * 1.7); // a path to the board
for (let i = 0; i < 70; i++) { const x = (R() - 0.5) * 60, z = -18 + R() * 30; world.cone(0.12 + R() * 0.1, 0.35, 4, R() < 0.5 ? 0x6FAE4A : 0x9CD06E, x, 0.15, z); }      // tufts of grass
for (let i = 0; i < 26; i++) { const x = (R() - 0.5) * 44, z = -14 + R() * 22; world.ball(0.09, 0, [0xFFFFFF, 0xFFE24A, 0xF7A0C0][i % 3], x, 0.08, z); }               // flowers
// benches
for (const [x, z, ry] of [[-9.5, 5.2, 0.2], [9.8, 5.0, -0.3], [12.5, -2.5, -1.2]]) { const m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z); const b = new GB(); b.box(2.4, 0.1, 0.6, 0x9A6A3E, 0, 0.55, 0); b.box(2.4, 0.5, 0.08, 0x9A6A3E, 0, 0.95, -0.3); for (const xx of [-1, 1]) b.box(0.1, 0.55, 0.6, 0x4A4E58, xx, 0.27, 0); world.add(b.geo(), 0xFFFFFF, m); }
scene.add(world.mesh());
// trees round the edge (where everybody runs when it rains)
const TREES = [[-11, -9, 6.2], [-6.5, -13.5, 6.8], [-1.5, -15, 7.2], [4.5, -14, 6.6], [10, -11, 6.4], [14, -5, 5.8], [-15, -3, 6.0], [-14, 6, 5.4], [15, 7, 5.6], [-18, -12, 7.0], [19, -12, 6.8], [7, -19, 7.4], [-9, -19, 7.2]];
for (const [x, z, h] of TREES) { const m = bushTree(h, R); m.position.set(x, 0, z); m.rotation.y = R() * 6.28; scene.add(m); }
// fluffy clouds far up (the fair-weather sky of the first second)
const FAIR = []; for (let i = 0; i < 6; i++) { const m = cloud(R); m.material.emissive = new THREE.Color(0xFFFFFF); m.material.emissiveIntensity = 0.5; m.position.set(-70 + i * 28 + R() * 8, 15 + R() * 5, -90 - R() * 30); m.scale.setScalar(0.9 + R() * 0.4); scene.add(m); FAIR.push(m); }
// the grey cloud that brings the rain
const GREY = new THREE.MeshLambertMaterial({ color: 0x7C8692, transparent: true, opacity: 0.97 });
const storm = new THREE.Group(); for (let i = 0; i < 4; i++) { const m = cloud(R); m.material = GREY; m.position.set((i - 1.5) * 8, R() * 1.5, (R() - 0.5) * 6); m.scale.set(0.8, 0.85, 0.9); storm.add(m); } scene.add(storm);
function stormPos(t) { const a = eo(seg(t, -0.2, T.beat2 + 0.3)), b = eio(seg(t, T.wet - 0.2, T.wet + 2.4)), lift = win(t, T.why + 0.1, T.one5 + 0.3, 0.7, 0.8); return [lerp(58, -1, a) - 60 * b, 14 + 5 * seg(t, T.soaked + 0.3, T.forecast + 0.4) + 2 * b + 30 * lift, -8 - 4 * lift]; }

// picnic blankets (a checked cloth), baskets
const BLANKETS = [[-1.6, 3.0, 0.15, 0xE04848], [3.4, 1.2, -0.2, 0x3B6FB8], [-6.2, -1.6, 0.35, 0x2FA39A], [1.0, -4.8, -0.1, 0xF2B134], [6.8, -4.2, 0.25, 0x7A4FA0], [-8.6, -6.4, -0.3, 0xD9664A]];
const blanketG = new GB();
for (const [x, z, ry, col] of BLANKETS) { const m4 = new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0.03, z); const b = new GB(); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) b.box(0.48, 0.03, 0.42, (i + j) % 2 ? col : 0xFFF8EC, -0.96 + i * 0.48, 0, -0.63 + j * 0.42); b.box(0.42, 0.3, 0.3, 0xB07A4E, 0.7, 0.16, 0.42); blanketG.add(b.geo(), 0xFFFFFF, m4); }
scene.add(blanketG.mesh());

// ───────────────────────── people
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const SIT = -0.42;                                                                                  // sitting on a blanket: the figure sinks to the hips
// picnickers: where they sit, which way they face, and the tree they run to when it rains (with an umbrella or without)
const FOLK = [
  { seat: [2.9, 1.5], ry: -0.9, cover: [9.0, -9.6], umb: 1 }, { seat: [3.9, 0.9], ry: -2.4, cover: [9.9, -8.8] },
  { seat: [-6.7, -1.2], ry: -0.6, cover: [-10.2, -7.4], umb: 1 }, { seat: [-5.6, -2.1], ry: -2.6, cover: [-11.0, -7.9] }, { seat: [-6.2, -0.8], ry: -1.6, cover: [-12.2, -7.0] },
  { seat: [0.5, -4.6], ry: -0.5, cover: [-2.0, -12.6], umb: 1 }, { seat: [1.5, -5.1], ry: -2.8, cover: [-0.8, -13.2] },
  { seat: [6.3, -4.0], ry: -0.7, cover: [5.6, -12.0] }, { seat: [7.3, -4.5], ry: -2.5, cover: [4.4, -12.4], umb: 1 },
  { seat: [-8.6, -6.0], ry: -1.2, cover: [-7.8, -11.6] },
];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const UMB_COLS = [[0x3B6FB8, 0xF6EFE2], [0xF2B134, 0xF6EFE2], [0x2FA39A, 0xF6EFE2], [0xD94F70, 0xF6EFE2]];
let uk = 0;
FOLK.forEach((f, i) => {
  f.g = person({ robe: TOPS[i % TOPS.length], skin: SKIN[(i * 3) % 5], short: HAIR[(i * 2) % HAIR.length], s: 0.95 + R() * 0.1 }); scene.add(f.g);
  f.go = T.soaked + 0.05 + R() * 0.5; f.run = 1.7 + R() * 0.7; f.back = T.wet + 0.35 + R() * 0.6; f.ph = R() * 6.28;
  if (f.umb) { const [c1, c2] = UMB_COLS[uk++ % 4]; f.u = umbrella(0.62, c1, c2); scene.add(f.u); }
});
const ang = (dx, dz) => Math.atan2(-dz, dx);                                                         // rotation.y that faces a model (facing +x) along (dx, dz)
function folkAt(f, t) {                                                                              // [x, y, z, rotY, running]
  const [sx, sz] = f.seat, [cx, cz] = f.cover;
  const u1 = seg(t, f.go + 0.25, f.go + 0.25 + f.run), u2 = seg(t, f.back, f.back + f.run * 1.1);
  const stand = seg(t, f.go, f.go + 0.25) * (1 - seg(t, f.back + f.run * 1.1, f.back + f.run * 1.1 + 0.3));
  let x = sx, z = sz, ry = f.ry, run = 0;
  if (t >= f.go + 0.25 && t < f.back) { const e = eio(u1); x = lerp(sx, cx, e); z = lerp(sz, cz, e); ry = u1 < 1 ? ang(cx - sx, cz - sz) : ang(-0.2 * cx, 6 - cz); run = u1 > 0 && u1 < 1 ? 1 : 0; }
  else if (t >= f.back) { const e = eio(u2); x = lerp(cx, sx, e); z = lerp(cz, sz, e); ry = u2 < 1 ? ang(sx - cx, sz - cz) : f.ry; run = u2 > 0 && u2 < 1 ? 1 : 0; }
  return [x, lerp(SIT, 0, stand) + run * Math.abs(Math.sin(t * 11 + f.ph)) * 0.16, z, ry, run];
}
// you: sitting on the red blanket at the front, and you stay put when the rain comes
const YOU_SEAT = [-1.6, 3.0];
const youG = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }); youG.material = YOU_MAT; scene.add(youG);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.15, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false })); scene.add(youRing);
function youAt(t) { const up = eio(seg(t, T.maybe1 + 0.1, T.maybe1 + 0.9)); return [YOU_SEAT[0], lerp(SIT, 0, up), YOU_SEAT[1], lerp(-1.15, -1.75, up)]; }
// a kid with a kite (the kite drops when the rain comes), a dog that loves the rain, a jogger who keeps going
const kid = person({ robe: 0x4C9A62, skin: SKIN[1], short: 0x1C1C22, s: 0.7 }); scene.add(kid);
const kite = (() => { const g = new THREE.Group(), b = new GB(); b.add(new THREE.OctahedronGeometry(0.9, 0), 0xFFFFFF, new THREE.Matrix4().makeScale(0.75, 1.1, 0.12)); const m = new THREE.Mesh(b.geo(), new THREE.MeshLambertMaterial({ color: 0xE0483C, side: THREE.DoubleSide })); g.add(m); for (let i = 0; i < 4; i++) { const bw = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.04), new THREE.MeshLambertMaterial({ color: [0xF2B134, 0x3B6FB8][i % 2] })); bw.position.set(0, -1.2 - i * 0.45, 0); g.add(bw); } scene.add(g); return g; })();
const kiteLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.8 })); scene.add(kiteLine);
const KID = [-5.2, 1.4], KID_COVER = [-12.8, -4.2];
function kidAt(t) { const u = seg(t, T.soaked + 0.45, T.soaked + 2.4), v = seg(t, T.wet + 0.5, T.wet + 2.8); const e = eio(u) * (1 - eio(v)); const run = (u > 0 && u < 1) || (v > 0 && v < 1) ? 1 : 0;
  return [lerp(KID[0], KID_COVER[0], e), run * Math.abs(Math.sin(t * 12)) * 0.14, lerp(KID[1], KID_COVER[1], e), u > 0 && u < 1 ? ang(-7.6, -5.6) : v > 0 && v < 1 ? ang(7.6, 5.6) : 2.2]; }
function kiteAt(t) { const fall = eio(seg(t, T.soaked + 0.3, T.soaked + 2.2)), back2 = eio(seg(t, T.b12 + 0.6, T.b12 + 3.4)), k = kidAt(t), f = fall * (1 - back2);
  return [lerp(-6.8 + Math.sin(t * 1.1) * 0.8, k[0] + 1.2, f), lerp(8.6 + Math.sin(t * 1.7) * 0.6, 0.15, f), lerp(-7 + Math.cos(t * 0.9) * 0.5, k[2] + 0.4, f), f]; }
const dog = (() => { const b = new GB(), c = 0xC98A3C; b.box(0.75, 0.32, 0.32, c, 0, 0.5, 0); b.box(0.3, 0.3, 0.28, c, 0.45, 0.72, 0); b.box(0.16, 0.12, 0.16, 0x3A2A1E, 0.62, 0.68, 0); for (const z of [-0.1, 0.1]) b.box(0.08, 0.16, 0.06, 0x8A5A2E, 0.42, 0.9, z); for (const x of [-0.27, 0.27]) for (const z of [-0.11, 0.11]) b.box(0.09, 0.36, 0.09, c, x, 0.18, z); b.box(0.32, 0.06, 0.06, c, -0.5, 0.66, 0, 0, 0, 0.6); return b.mesh(); })(); scene.add(dog);
function dogAt(t) { const a = t * 2.1, cx = -4.4, cz = 4.8, r = 1.3 + 0.25 * Math.sin(t * 0.7); return [cx + Math.cos(a) * r, Math.abs(Math.sin(t * 13)) * 0.12, cz - Math.sin(a) * r, ang(-Math.sin(a), -Math.cos(a))]; }
const jogger = person({ robe: 0xD94F70, skin: SKIN[2], short: 0x4A3222 }); scene.add(jogger);
function joggerAt(t) { const x = -18 + ((t * 3.1 + 14) % 36); return [x, Math.abs(Math.sin(t * 10)) * 0.13, -10.6, 0]; }

// ───────────────────────── the park's forecast board (it turns into your trade, then your plan)
const BX = -4.2, BZ = -8.2, BY = 3.7, BW = 4.8, BH = 3.3, BRY = -0.18;
const board = new THREE.Group(); board.position.set(BX, 0, BZ); board.rotation.y = BRY; scene.add(board);
{ const b = new GB(); for (const x of [-BW / 2 - 0.1, BW / 2 + 0.1]) b.box(0.22, BY + BH / 2 + 0.3, 0.22, 0x5A5F66, x, (BY + BH / 2 + 0.3) / 2, -0.15); b.box(BW + 0.7, 0.3, 0.6, 0x3A4156, 0, BY + BH / 2 + 0.35, -0.05); const m = b.mesh(); m.castShadow = true; board.add(m); }
const bcv = document.createElement('canvas'); bcv.width = 1024; bcv.height = 704; const bctx = bcv.getContext('2d');
const btex = new THREE.CanvasTexture(bcv); btex.colorSpace = THREE.SRGBColorSpace; btex.anisotropy = 4;
const panel = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), new THREE.MeshBasicMaterial({ map: btex, toneMapped: false })); panel.position.set(0, BY, 0.06); board.add(panel);
const frameM = new THREE.Mesh(new THREE.BoxGeometry(BW + 0.3, BH + 0.3, 0.12), new THREE.MeshLambertMaterial({ color: 0x2A3042 })); frameM.position.set(0, BY, -0.02); board.add(frameM);
const TEN_R = [1, 5, 8];                                                                             // the three wet days, and later the three losing trades: the same three places
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function cloudIcon(g, x, y, s, drops) { g.fillStyle = '#E9EEF4'; for (const [dx, dy, r] of [[-0.42, 0.08, 0.32], [0, -0.12, 0.42], [0.42, 0.06, 0.3]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, 7); g.fill(); } rr(g, x - 0.72 * s, y + 0.02 * s, 1.44 * s, 0.36 * s, 0.18 * s); g.fill();
  if (drops) { g.strokeStyle = '#69B8FF'; g.lineWidth = 0.09 * s; g.lineCap = 'round'; for (const dx of [-0.4, 0, 0.4]) { g.beginPath(); g.moveTo(x + dx * s, y + 0.52 * s); g.lineTo(x + (dx - 0.1) * s, y + 0.86 * s); g.stroke(); } } }
function drawBoard(state) {
  const g = bctx, w = bcv.width, h = bcv.height;
  g.fillStyle = '#121826'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,225,160,.55)'; g.lineWidth = 10; rr(g, 14, 14, w - 28, h - 28, 34); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  if (state === 'fc' || state === 'fc2') {
    g.fillStyle = '#FFD27A'; g.font = "700 46px Inter"; g.fillText('TODAY · PARK FORECAST', w / 2, 104);
    cloudIcon(g, 250, 330, 170, true);
    g.fillStyle = '#FFC84A'; g.font = "800 250px JBM"; g.fillText('30%', 660, 420);
    g.fillStyle = '#FFFFFF'; g.font = "700 64px Figtree"; g.fillText('chance of rain', 660, 520);
    if (state === 'fc2') { g.fillStyle = '#2FD27F'; rr(g, 222, 572, 580, 92, 46); g.fill(); g.fillStyle = '#06281A'; g.font = "800 54px Figtree"; g.fillText('✓  still right', w / 2, 636); }
  } else if (state === 'trade') {
    g.fillStyle = '#FFD27A'; g.font = "700 46px Inter"; g.fillText('YOUR LAST TRADE', w / 2, 104);
    const pts = [[110, 470], [190, 430], [260, 455], [340, 360], [420, 385], [500, 300], [560, 330], [640, 420], [720, 400], [800, 520], [880, 590]];
    g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 3; for (const y of [220, 340, 460, 580]) { g.beginPath(); g.moveTo(90, y); g.lineTo(934, y); g.stroke(); }
    g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 16; g.strokeStyle = '#FFFFFF'; g.beginPath(); pts.slice(0, 7).forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
    g.strokeStyle = '#FF5A4E'; g.beginPath(); pts.slice(6).forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
    g.fillStyle = '#F7A600'; g.beginPath(); g.arc(340, 360, 20, 0, 7); g.fill(); g.font = "700 40px Inter"; g.fillText('entry', 340, 312);
    g.fillStyle = '#FF5A4E'; g.beginPath(); g.arc(880, 590, 26, 0, 7); g.fill(); g.font = "800 72px Figtree"; g.fillText('LOSS', 800, 670);
  } else {
    g.fillStyle = '#FFD27A'; g.font = "700 46px Inter"; g.fillText('YOUR PLAN · EVERY TRADE', w / 2, 104);
    g.lineWidth = 30; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#2FD27F'; g.beginPath(); g.moveTo(170, 330); g.lineTo(240, 400); g.lineTo(360, 250); g.stroke();
    g.fillStyle = '#2FD27F'; g.font = "800 250px JBM"; g.fillText('70%', 660, 420);
    g.fillStyle = '#FFFFFF'; g.font = "700 64px Figtree"; g.fillText('chance to win', 660, 520);
    if (state === 'plan2') { g.fillStyle = '#2FD27F'; rr(g, 252, 562, 520, 92, 46); g.fill(); g.fillStyle = '#06281A'; g.font = "800 54px Figtree"; g.fillText('✓  still fine', w / 2, 626); }
  }
  btex.needsUpdate = true;
}
let boardState = '';
function boardAt(t) {                                                                                 // [state, flip angle]
  let st = 'fc', a = 0;
  for (const [tf, s] of T.flips) { if (t >= tf + 0.2) st = s; const u = seg(t, tf - 0.2, tf + 0.2); if (u > 0 && u < 1) a = Math.sin(u * Math.PI) * Math.PI / 2; }
  return [st, a];
}
// a coin flipped on the lawn ("a coin flip passes half the time")
const COIN = [1.5, 4.3];
const coin = new THREE.Mesh(BIGCOIN(0.95, 0.22), GOLD); coin.castShadow = true; scene.add(coin);
function coinAt(t) {                                                                                  // [x, y, z, rotX, scale]
  const show = seg(t, T.judge, T.judge + 0.35) * (1 - seg(t, T.b11 - 0.2, T.b11 + 0.2));
  const u = seg(t, T.coinUp, T.coinDown), hgt = 3.2 * 4 * u * (1 - u);
  const spin = u * Math.PI * 2 * 5;
  return [COIN[0], 0.13 + hgt + (show < 1 ? 0 : 0), COIN[1], spin, back(show)];
}
// puddles that grow in the rain and dry in the sun
const PUD = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.6 + R() * 0.9, 14).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x8FB6D8, transparent: true, opacity: 0.75 })); m.position.set((R() - 0.5) * 22, 0.045, -10 + R() * 16); m.scale.set(1.3, 1, 0.8); scene.add(m); PUD.push({ m, d: R() * 1.5 }); }
// rain: a box of falling streaks that moves with the camera's target, so every shot has rain in it
const NR = 2600, RX = 34, RY = 15, RZ = 34;
const rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.028, 0.75, 0.028), new THREE.MeshBasicMaterial({ color: 0xE6F0FF, transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false }), NR); rain.frustumCulled = false; scene.add(rain);
const RAIN = []; { const rr2 = rng(38); for (let i = 0; i < NR; i++) RAIN.push([rr2() - 0.5, rr2(), rr2() - 0.5, 0.8 + rr2() * 0.4, rr2()]); }
function rainAt(t) { return Math.max(0, Math.min(1, seg(t, T.beat2, T.beat2 + 0.4) * (1 - 0.35 * seg(t, T.b4, T.b4 + 1.5)) * (1 - seg(t, T.wet - 0.1, T.wet + 0.9)))); }
// splashes on you
const SPL = []; for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 4, 12).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xDDEBFF, transparent: true, opacity: 0, toneMapped: false })); scene.add(m); SPL.push({ m, x: (R() - 0.5) * 2.6, z: (R() - 0.5) * 2.0, ph: R() }); }
// the rainbow at the end
const bow = new THREE.Group(); ['#FF5A4E', '#FF9A3C', '#FFD23F', '#57C46A', '#3E8EDB', '#7A5ACF'].forEach((c, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(34 - i * 1.15, 0.6, 6, 64, Math.PI), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, fog: false, depthWrite: false, toneMapped: false })); bow.add(m); }); bow.position.set(3, -2, -62); scene.add(bow);

// ───────────────────────── camera path (spherical keys around a target; dn puts the subject below the middle of the frame, under the captions)
const YT = (dx = 0, dy = 0.6, dz = 0) => [YOU_SEAT[0] + dx, dy, YOU_SEAT[1] + dz], BT = (dy = 0) => [BX + 0.4, BY + dy, BZ + 0.2];
const CAM = [
  { t: 0, tg: [-1.8, 1.6, -2.8], d: 34, az: -12, el: 17, dn: 5 },                                       // frame 0: the park in the sun, you at the front, the board at the back, the kite up
  { t: 1.4, tg: [-1.5, 1.6, -2.6], d: 31.5, az: -9, el: 16, dn: 5.5, mv: 1 },                          // ... pushing in while the grey cloud slides over
  { t: T.soaked - 0.15, tg: [-1.5, 1.4, -2.2], d: 30.5, az: -8, el: 16, dn: 5.5 },
  { t: T.soaked + 0.3, tg: YT(0.3, 0.8, 0), d: 10.5, az: -2, el: 15, dn: 6, mv: 3 },                     // "soaked": you, in the rain, everyone else running
  { t: T.forecast - 0.1, tg: YT(0.3, 0.8, -0.4), d: 10, az: -6, el: 15, dn: 6 },
  { t: T.forecast + 0.4, tg: BT(-0.3), d: 13.5, az: -14, el: 9, dn: 4.5, mv: 3 },                      // "the forecast": the board, 30%
  { t: T.turn - 0.1, tg: BT(-0.3), d: 12, az: -11, el: 8, dn: 4.5 },
  { t: T.losing, tg: BT(-0.4), d: 10.6, az: -9, el: 6, dn: 4, mv: 1 },                                  // the turn: the board is your last trade now
  { t: T.why - 0.05, tg: BT(-0.4), d: 10.2, az: -8, el: 6, dn: 4 },
  { t: T.why + 0.95, tg: [-1, 0, -1.5], d: 44, az: -22, el: 50, dn: 6, mv: 1 },                         // "here's why": up over the park in the rain
  { t: T.ten, tg: [-1, 0, -1.5], d: 42, az: -27, el: 50, dn: 6 },
  { t: T.three4 + 0.6, tg: [-1, 0, -1.0], d: 40, az: -34, el: 48, dn: 6 },
  { t: T.b5 + 0.25, tg: [-1.2, 0, -0.6], d: 39, az: -36, el: 47, dn: 6 },
  { t: T.one5 + 0.4, tg: YT(0.2, 0.6, 0), d: 12, az: 8, el: 19, dn: 8, mv: 1 },                         // "you just got one of the three": down to you
  { t: T.b6 - 0.05, tg: YT(0.2, 0.6, 0), d: 11.2, az: 14, el: 18, dn: 8 },
  { t: T.b6 + 0.6, tg: BT(0.2), d: 17, az: -16, el: 9, dn: 7.5, mv: 3 },                                // "a trading plan": the board flips to your plan
  { t: T.b7 - 0.1, tg: BT(0.2), d: 16.2, az: -14, el: 9, dn: 7.5 },
  { t: T.three7 - 0.2, tg: [-2.4, 1.0, 0.5], d: 24, az: -16, el: 9, dn: 8, mv: 1 },                   // seven win, three lose: the board and you in one shot
  { t: T.rehook, tg: [-2.3, 1.0, 0.8], d: 23, az: -18, el: 9, dn: 8 },
  { t: T.rehook + 0.5, tg: YT(0.1, 0.8, 0), d: 8.2, az: 22, el: 10, dn: 9, mv: 3 },                     // rehook: you alone on the blanket, from the front
  { t: T.isnt, tg: YT(0.1, 0.8, 0), d: 7.6, az: 30, el: 10, dn: 9 },
  { t: T.judge + 0.45, tg: [0.4, 1.4, 4.0], d: 13, az: 6, el: 12, dn: 8, mv: 3 },                       // "judge a plan on one trade": the coin by your blanket
  { t: T.coinUp, tg: [0.6, 1.5, 4.1], d: 12.4, az: 8, el: 12, dn: 8 },
  { t: T.half, tg: [0.8, 1.7, 4.1], d: 12.0, az: 10, el: 12, dn: 8, mv: 1 },
  { t: T.b10 - 0.1, tg: [0.6, 1.5, 4.0], d: 11.8, az: 10, el: 12, dn: 8.5 },
  { t: T.three10 + 0.3, tg: [-0.2, 1.2, 3.6], d: 15, az: 28, el: 15, dn: 9, mv: 1 },                    // "your seven-in-ten plan": you and the coin, the test above
  { t: T.one10 - 0.1, tg: [-0.4, 1.2, 3.5], d: 15.5, az: 24, el: 15, dn: 9 },
  { t: T.apart + 0.2, tg: [-0.6, 1.0, 2.6], d: 18, az: -6, el: 16, dn: 9, mv: 1 },                      // "can't tell them apart": the coin and you side by side
  { t: T.b11, tg: [-0.6, 1.0, 2.6], d: 18.5, az: -9, el: 16, dn: 9 },
  { t: T.wet + 1.3, tg: [-1.5, 1.4, -2.2], d: 31, az: -11, el: 17, dn: 6, mv: 1 },                      // "one wet day": the sun comes back, everyone comes back
  { t: T.one11 - 0.05, tg: [-1.6, 1.4, -2.4], d: 30, az: -13, el: 17, dn: 6 },
  { t: T.one11 + 0.45, tg: BT(-0.3), d: 13.5, az: -12, el: 9, dn: 4.5, mv: 3 },                         // "one red trade doesn't break a plan": the board, your plan, still fine
  { t: T.b12 - 0.1, tg: BT(-0.3), d: 12.6, az: -11, el: 9, dn: 4.5 },
  { t: T.b12 + 0.8, tg: YT(0.4, 1.2, 0), d: 13.5, az: -16, el: 11, dn: 8.5, mv: 1 },                    // "maybe your plan was fine": you get up in the sun
  { t: T.maybe2 + 0.3, tg: YT(0.6, 1.6, -1), d: 17, az: -16, el: 11, dn: 8.5 },
  { t: DUR + 0.4, tg: YT(1.2, 2.4, -2.5), d: 23, az: -14, el: 11, dn: 8.5 },                            // ... and the camera rises to the rainbow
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
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 1.2), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, labels, the boards)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
const YMIN = SH ? 700 : 540;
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
// styles for this episode's boards (day tiles, trade tiles, the red card, the one-trade test)
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
.days{width:940px;box-sizing:border-box;padding:26px 0 22px;text-align:center;background:rgba(8,10,26,.88);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.days .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#FFD27A;}
.days .t b{font:800 30px/1 'JBM',monospace;letter-spacing:0;color:#fff;margin:0 3px;vertical-align:-2px;}
.days .d{margin-top:18px;line-height:0;}
.days .d i{position:relative;display:inline-block;width:70px;height:84px;border-radius:16px;margin:5px 6px;background:rgba(255,255,255,.07);border:2.5px solid rgba(255,255,255,.22);box-sizing:border-box;transition:none;}
.days .d i svg{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);}
.days .d i.sun{background:#2E78C8;border-color:#7FC0FF;}
.days .d i.wet{background:#4A5566;border-color:#9AA6B6;}
.days .d i.g{background:#2FD27F;border-color:#2FD27F;}
.days .d i.r{background:#FF5A4E;border-color:#FF5A4E;}
.days .d i.me{box-shadow:0 0 0 5px #F7A600,0 0 26px rgba(247,166,0,.9);}
.days .d i .yt{position:absolute;left:50%;top:-34px;transform:translateX(-50%);font:800 17px/1 'Inter',sans-serif;letter-spacing:.12em;color:#1C1300;background:#F7A600;padding:6px 9px;border-radius:8px;line-height:1;}
.days .f{margin-top:18px;font:700 33px/1.2 'Figtree',sans-serif;color:#fff;}
.days .f b{font:800 38px/1 'JBM',monospace;color:#FFC84A;margin:0 4px;}
.days.two .rw + .rw{margin-top:16px;}
.days.two .rw span{display:block;font:700 23px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#FFD27A;}
.days.two .d{margin-top:12px;}
.days.two .d i{width:56px;height:56px;border-radius:50%;margin:3px 6px;}
.days.two .f{color:#fff;}
.lossc{width:520px;padding:30px 0 30px;text-align:center;background:rgba(8,10,26,.9);border:3px solid #FF5A4E;border-radius:34px;box-shadow:0 18px 60px rgba(5,7,20,.55);}
.lossc .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.24em;text-transform:uppercase;color:#FFB3AC;}
.lossc .c{display:inline-block;margin-top:20px;width:150px;height:190px;border-radius:26px;background:#FF5A4E;}
.lossc .q{margin-top:20px;font:800 54px/1 'Figtree',sans-serif;color:#fff;}
.lossc .st{position:absolute;left:50%;top:56%;transform:translate(-50%,-50%) rotate(-9deg);font:800 46px/1 'Figtree',sans-serif;letter-spacing:.06em;color:#fff;background:#3B6FB8;border:4px solid #fff;padding:12px 22px;border-radius:14px;white-space:nowrap;}
` }));
const SUN_SVG = '<svg width="44" height="44" viewBox="0 0 44 44"><circle cx="22" cy="22" r="9" fill="#FFD23F"/><g stroke="#FFD23F" stroke-width="4" stroke-linecap="round">' + [0, 1, 2, 3, 4, 5, 6, 7].map(k => { const a = k * Math.PI / 4; return `<line x1="${22 + Math.cos(a) * 14}" y1="${22 + Math.sin(a) * 14}" x2="${22 + Math.cos(a) * 19}" y2="${22 + Math.sin(a) * 19}"/>`; }).join('') + '</g></svg>';
const RAIN_SVG = '<svg width="48" height="48" viewBox="0 0 48 48"><g fill="#EEF2F7"><circle cx="15" cy="19" r="8"/><circle cx="25" cy="14" r="10"/><circle cx="34" cy="20" r="7"/><rect x="9" y="19" width="31" height="8" rx="4"/></g><g stroke="#69B8FF" stroke-width="3.5" stroke-linecap="round"><line x1="15" y1="33" x2="13" y2="41"/><line x1="24" y1="33" x2="22" y2="41"/><line x1="33" y1="33" x2="31" y2="41"/></g></svg>';
const TICK_SVG = '<svg width="40" height="40" viewBox="0 0 40 40"><polyline points="9,21 17,29 32,12" fill="none" stroke="#06281A" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CROSS_SVG = '<svg width="36" height="36" viewBox="0 0 36 36"><g stroke="#fff" stroke-width="5.5" stroke-linecap="round"><line x1="10" y1="10" x2="26" y2="26"/><line x1="26" y1="10" x2="10" y2="26"/></g></svg>';
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', 'same thing · your trades');
const youTag = mk('tag am', 'you'), soakTag = mk('tag grey', 'soaked'), okTag = mk('tag gr', '✓ not wrong'), lossTag = mk('tag', 'your last losing trade');
const daysEl = mk('days', '<div class="t">10 days · <b>30%</b> chance of rain</div><div class="d">' + '<i></i>'.repeat(10) + '</div><div class="f">about <b>3</b> get rain</div>');
const dTiles = [...daysEl.querySelectorAll('.d i')], dT = daysEl.querySelector('.t'), dF = daysEl.querySelector('.f');
const lossEl = mk('lossc', '<div class="t">1 losing trade</div><div class="c"></div><div class="q">proof?</div><div class="st">not proof</div>'), lossSt = lossEl.querySelector('.st'), lossQ = lossEl.querySelector('.q');
const testEl = mk('days two', '<div class="t">judged on <b>1</b> trade</div><div class="rw"><span>a coin flip · passes 5 times in 10</span><div class="d">' + '<i></i>'.repeat(10) + '</div></div><div class="rw"><span>your 7-in-10 plan · fails 3 times in 10</span><div class="d">' + '<i></i>'.repeat(10) + '</div></div><div class="f">one trade can’t tell them apart</div>');
const tRows = [...testEl.querySelectorAll('.d')].map(d => [...d.children]), tRw = [...testEl.querySelectorAll('.rw')], tF = testEl.querySelector('.f');
const passTag = mk('tag gr', '✓ pass');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = '30% chance of rain: on ten days with that forecast, rain on about three (NWS; Penn State). One-trade test: our sums for\na plan that wins 7 trades in 10 and a 50/50 coin flip. An illustration of how chance works, not a trading rule. Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };
const setHTML = (e, s) => { if (e.__h !== s) { e.innerHTML = s; e.__h = s; } };
// the ten days: they appear one by one on "ten days"; the three wet ones turn on "three"; yours is ringed on "one of the three"
const D_IN = i => T.ten + 0.06 + i * 0.1, D_WET = k => T.three4 + 0.05 + k * 0.14;
// the same ten tiles become ten trades on "a trading plan"; seven turn green from "seven", three red from "Three"
const G_ORDER = [0, 2, 3, 4, 6, 7, 9], G_IN = k => T.seven + 0.05 + k * (T.ten7 + 0.2 - T.seven) / 7, R_IN = k => T.three7 + 0.03 + k * 0.17;
// the one-trade test: row 1 (a coin flip) fills on "passes half the time"; row 2 (your plan) on "fails three times in ten"
const ROW1 = 'GRGGRRGRGR', ROW2 = 'GRGGGRGGRG';
const R1_IN = i => T.passes + i * (T.half + 0.5 - T.passes) / 10, R2_IN = i => T.fails + i * (T.three10 + 0.75 - T.fails) / 10;

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.6, 0.01, 0.3), 1);
  const y = youAt(t);
  putW(youTag, proj(y[0], y[1] + 2.25, y[2]), Math.max(win(t, -1, T.forecast - 0.15, 0.01, 0.2), win(t, T.one5 + 0.5, T.b6 + 0.2, 0.2, 0.2), win(t, T.rehook + 0.5, T.b9 + 0.6, 0.2, 0.2), win(t, T.one10 + 0.5, T.b11 + 0.4, 0.2, 0.2), win(t, T.b12 + 0.7, T.maybe1 + 0.6, 0.2, 0.2)), 1);
  putW(soakTag, proj(y[0] + 0.9, y[1] + 1.4, y[2]), win(t, T.soaked + 0.35, T.forecast - 0.1, 0.15, 0.15), pop(t, T.soaked + 0.35));
  // the board: "not wrong" on "wrong"; "your last losing trade" on "losing"
  const bp = (dx, dy) => proj(BX + dx * Math.cos(BRY), BY + dy, BZ - dx * Math.sin(BRY));
  putW(okTag, bp(1.2, 2.2), win(t, T.wrong, T.turn + 0.1, 0.18, 0.2), 1.45 * pop(t, T.wrong) * (1 + 0.08 * win(t, T.wrong, T.wrong + 0.3, 0.08, 0.2)));
  putW(lossTag, bp(1.5, -2.25), win(t, T.losing, T.why + 0.2, 0.18, 0.2), pop(t, T.losing));
  put(chipA, W / 2, 472, win(t, T.neither + 0.1, T.why - 0.05, 0.2, 0.2), pop(t, T.neither + 0.1));
  // chips (one line that says where we are)
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.b4 + 0.1, T.ten - 0.1, 'what 30% means'], [T.b6 + 0.1, T.b7 - 0.1, 'a plan is a forecast too'], [T.red8 - 0.05, T.b9 - 0.1, 'it feels like proof'], [T.b11 + 0.15, T.b12 - 0.2, 'one day · one trade']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  // ten days → ten trades
  { const o = win(t, T.ten - 0.12, T.rehook - 0.05, 0.22, 0.25), trades = t >= T.plan6;
    dTiles.forEach((e, i) => {
      let cl = '', html = '';
      if (!trades) { if (t >= D_IN(i)) { const k = TEN_R.indexOf(i), wet = k >= 0 && t >= D_WET(k); cl = wet ? 'wet' : 'sun'; html = wet ? RAIN_SVG : SUN_SVG; if (i === 5 && t >= T.one5 + 0.1) { cl += ' me'; html += '<b class="yt">YOU</b>'; } } }
      else { const kg = G_ORDER.indexOf(i), kr = TEN_R.indexOf(i); if (kg >= 0 && t >= G_IN(kg)) { cl = 'g'; html = TICK_SVG; } else if (kr >= 0 && t >= R_IN(kr)) { cl = 'r'; html = CROSS_SVG; } }
      setCls(e, cl); setHTML(e, html); });
    setHTML(dT, trades ? 'your plan · <b>10</b> trades' : '10 days · <b>30%</b> chance of rain');
    setHTML(dF, trades ? (t >= T.three7 ? '<b>7</b> win · <b>3</b> still lose' : t >= T.seven ? 'wins <b>7</b> in <b>10</b>' : 'a forecast for each trade') : (t >= T.one5 + 0.1 ? 'you got <b>1</b> of the <b>3</b>' : 'about <b>3</b> get rain'));
    dF.style.opacity = (trades ? Math.max(seg(t, T.plan6 + 0.2, T.plan6 + 0.5), 0) : seg(t, T.three4 + 0.1, T.three4 + 0.4)).toFixed(2);
    const flip = win(t, T.plan6 - 0.18, T.plan6 + 0.02, 0.01, 0.2);
    put(daysEl, W / 2, 705, o, pop(t, T.ten - 0.12) * (1 - 0.06 * flip)); }
  // the red card: "proof?" → "not proof"
  { const o = win(t, T.red8, T.judge + 0.1, 0.2, 0.25); lossSt.style.opacity = seg(t, T.isnt, T.isnt + 0.12).toFixed(2); lossSt.style.transform = `translate(-50%,-50%) rotate(-9deg) scale(${(1 + 0.6 * (1 - seg(t, T.isnt, T.isnt + 0.18))).toFixed(3)})`; lossQ.style.opacity = (1 - 0.7 * seg(t, T.isnt, T.isnt + 0.2)).toFixed(2);
    put(lossEl, W / 2, 760, o, pop(t, T.red8) * (1 + 0.04 * win(t, T.proof, T.proof + 0.3, 0.08, 0.2))); }
  // the coin lands heads: "pass"
  { const c = coinAt(t); putW(passTag, proj(c[0], c[1] + 1.4, c[2]), win(t, T.coinDown, T.b10 + 0.2, 0.15, 0.2), pop(t, T.coinDown)); }
  // the one-trade test
  { const o = win(t, T.passes - 0.15, T.b11 - 0.1, 0.22, 0.25);
    tRows[0].forEach((e, i) => setCls(e, t < R1_IN(i) ? '' : ROW1[i] === 'G' ? 'g' : 'r')); tRows[1].forEach((e, i) => setCls(e, t < R2_IN(i) ? '' : ROW2[i] === 'G' ? 'g' : 'r'));
    tRw[1].style.opacity = (0.25 + 0.75 * seg(t, T.b10, T.b10 + 0.3)).toFixed(2); tF.style.opacity = seg(t, T.one10, T.one10 + 0.3).toFixed(2);
    put(testEl, W / 2, 722, o, pop(t, T.passes - 0.15)); }
  // the last card
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 940, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
const _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler();
function renderAt(t) {
  const s = skyAt(t);
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  lawn.material.color.setRGB(lerp(0.53, 0.42, rainAt(t)), lerp(0.76, 0.66, rainAt(t)), lerp(0.37, 0.36, rainAt(t)));
  // people
  for (const f of FOLK) { const p = folkAt(f, t); f.g.position.set(p[0], p[1], p[2]); f.g.rotation.y = p[3]; f.g.rotation.z = -0.12 * p[4];
    if (f.u) { const o = seg(t, f.go + 0.4, f.go + 0.75) * (1 - seg(t, f.back - 0.2, f.back + 0.1)); f.u.visible = o > 0.01; f.u.position.set(p[0] + 0.15, p[1] + 0.25, p[2]); f.u.scale.set(o, back(o), o); } }
  { const y = youAt(t); youG.position.set(y[0], y[1], y[2]); youG.rotation.y = y[3]; youG.rotation.z = 0.06 * Math.sin(t * 1.7) * (1 - seg(t, T.maybe1, T.maybe1 + 0.5));
    const wet = rainAt(t); YOU_MAT.emissiveIntensity = 0.14 - 0.06 * wet; youRing.position.set(y[0], 0.06, y[2]); youRing.scale.setScalar(1 + 0.06 * Math.sin(t * 5)); }
  { const k = kidAt(t); kid.position.set(k[0], k[1], k[2]); kid.rotation.y = k[3]; const kp = kiteAt(t); kite.position.set(kp[0], kp[1], kp[2]); kite.rotation.set(0.3 * kp[3], -0.6, Math.sin(t * 2.2) * 0.25 * (1 - kp[3]) + 1.3 * kp[3]);
    const la = kiteLine.geometry.attributes.position; la.setXYZ(0, k[0] + 0.25, 0.95 + k[1], k[2]); la.setXYZ(1, kp[0], kp[1], kp[2]); la.needsUpdate = true; kiteLine.visible = kp[3] < 0.95; }
  { const d = dogAt(t); dog.position.set(d[0], d[1], d[2]); dog.rotation.y = d[3]; const j = joggerAt(t); jogger.position.set(j[0], j[1], j[2]); jogger.rotation.y = j[3]; jogger.rotation.z = -0.1; }
  // weather
  { const sp = stormPos(t); storm.position.set(sp[0], sp[1], sp[2]); storm.visible = sp[0] > -58; }
  { const ri = rainAt(t); rain.visible = ri > 0.01; rain.material.opacity = 0.55 * Math.min(1, ri * 1.4);
    if (rain.visible) { const cp = camera.position; for (let i = 0; i < NR; i++) { const r = RAIN[i]; const on = r[4] < ri; const yy = ((r[1] * RY - t * 17 * r[3]) % RY + RY) % RY; _p.set(camTg.x + r[0] * RX, yy, camTg.z + r[2] * RZ); const dd = _p.distanceTo(cp); const sc = on && dd > 7.5 ? 1 : 0; _s.set(sc, sc * r[3], sc); rain.setMatrixAt(i, _m4.compose(_p, _q, _s)); } rain.instanceMatrix.needsUpdate = true; } }
  PUD.forEach(p => { const g = seg(t, T.soaked + p.d, T.soaked + p.d + 2.5) * (1 - seg(t, T.wet + 1 + p.d, T.wet + 4 + p.d)); p.m.visible = g > 0.01; p.m.scale.set(1.3 * g, 1, 0.8 * g); });
  { const ri = rainAt(t); SPL.forEach((s2, i) => { const ph = (t * 1.7 + s2.ph) % 1; s2.m.position.set(YOU_SEAT[0] + s2.x, 0.08, YOU_SEAT[1] + s2.z); s2.m.scale.setScalar(0.4 + ph * 2.2); s2.m.material.opacity = ri * 0.8 * (1 - ph); s2.m.visible = ri > 0.02; }); }
  bow.children.forEach(m => { m.material.opacity = 0.62 * seg(t, T.maybe1 + 0.2, T.maybe1 + 1.6); }); bow.visible = t > T.maybe1;
  // the board
  { const [st, a] = boardAt(t); if (st !== boardState) { boardState = st; drawBoard(st); } board.rotation.y = BRY + a; }
  { const c = coinAt(t); coin.visible = c[4] > 0.01; coin.position.set(c[0], c[1], c[2]); coin.rotation.set(c[3], 0, 0); coin.scale.setScalar(Math.max(0.001, c[4])); }

  setCamera(t);
  dome.position.copy(camera.position);
  orb.visible = s.orbS > 0.5; halo.visible = orb.visible;
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(150, Math.max(18, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 340, camTg.y + sd[1] * 340, camTg.z + sd[2] * 340);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[BX - BW / 2 - 0.6, BX + BW / 2 + 0.6, BZ - 1.2, BZ + 1.0, 0, BY + BH / 2 + 0.6, 'board']];
  for (const [x, z, h] of TREES) boxes.push([x - h * 0.4, x + h * 0.4, z - h * 0.4, z + h * 0.4, 0, h * 1.05, 'tree']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (c.x > x0 - 0.7 && c.x < x1 + 0.7 && c.z > z0 - 0.7 && c.z < z1 + 0.7 && c.y > y0 - 0.7 && c.y < y1 + 0.7) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', flips: T.flips.map(f => r3(f[0])), days: [...Array(10)].map((_, i) => r3(D_IN(i))), wet: [0, 1, 2].map(k => r3(D_WET(k))),
  greens: G_ORDER.map((_, k) => r3(G_IN(k))), reds: [0, 1, 2].map(k => r3(R_IN(k))), row1: [...ROW1].map((c, i) => [r3(R1_IN(i)), c]), row2: [...ROW2].map((c, i) => [r3(R2_IN(i)), c]),
  runs: FOLK.map(f => r3(f.go)), backs: FOLK.map(f => r3(f.back)), umbs: FOLK.filter(f => f.u).map(f => r3(f.go + 0.4)), coin: [r3(T.coinUp), r3(T.coinDown)], sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '600 46px Figtree', '800 30px JBM', '800 250px JBM', '700 46px Inter', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); drawBoard('fc'); boardState = 'fc'; renderAt(0); window.__ready = true; });
