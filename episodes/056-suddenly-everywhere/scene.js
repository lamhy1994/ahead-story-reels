// Suddenly Everywhere (episode 56, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video, a town street on a sunny morning. The picture changes meaning, not place: you stand by the yellow car you just bought
// (a red bow on its roof) and yellow cars light up all along the street; at the turn a giant phone-shaped feed rises over the shops and shows your trade;
// the street turns dim except what you look for (a beam from your head); two kids pass a ball on the near pavement and a gorilla walks between them;
// your beam turns to the feed and every post that disagrees flips to one that agrees; the town turns yellow, the feed turns amber; at sunset the colours
// and the posts that disagree come back. They were always there.
import * as THREE from 'three';
import { SKIN, MAT, rng, GB, person, house, lamp, bushTree, car } from './kit.js';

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
const OPEN = Object.assign({ words: 'whatif', text: 'banner', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
// text: banner → the headline sits at y 205-430 for the whole video; everything else in the top band moves down by SH so nothing sits under it.
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                                     // the second event: the first yellow car on the street lights up
  yellow: wt(1, 'yellow', 0) - 0.05, car: wt(1, 'car') - 0.1, suddenly: wt(1, 'suddenly') - 0.1, yellow2: wt(1, 'yellow', 1) - 0.1, everywhere: wt(1, 'everywhere') - 0.1,
  turn: S(2) - 0.05, same: wt(2, 'same') - 0.1, happens: wt(2, 'happens') - 0.1, trade: wt(2, 'trade') - 0.1,
  why: S(3) - 0.05, b4: S(4) - 0.05, always: wt(4, 'always') - 0.1, there: wt(4, 'there') - 0.1,
  b5: S(5) - 0.05, brain: wt(5, 'brain') - 0.1, lets: wt(5, 'lets') - 0.1, looking: wt(5, 'looking') - 0.1,
  b6: S(6) - 0.05, test: wt(6, 'test') - 0.1, half: wt(6, 'half') - 0.1, counting: wt(6, 'counting') - 0.1, passes: wt(6, 'passes') - 0.1, never: wt(6, 'never') - 0.1, gorilla: wt(6, 'gorilla') - 0.05,
  b7: S(7) - 0.05, open7: wt(7, 'Open') - 0.1, trade7: wt(7, 'trade') - 0.1, looking7: wt(7, 'looking') - 0.1, proof7: wt(7, 'proof') - 0.1, right: wt(7, 'right') - 0.1,
  b8: S(8) - 0.05, follow: wt(8, 'follow') - 0.1, agree8: wt(8, 'agree') - 0.1,
  rehook: S(9) - 0.05, feed9: wt(9, 'feed') - 0.1, yes: wt(9, 'yes') - 0.1, proof9: wt(9, 'proof') - 0.1,
  isnt: wt(10, "isn't") - 0.08, built: wt(10, 'built') - 0.1,
  b11: S(11) - 0.05, study: wt(11, 'study') - 0.1, investors: wt(11, 'investors') - 0.1, bulls: wt(11, 'bulls') - 0.1, five: wt(11, 'five') - 0.1, bears: wt(11, 'bears') - 0.1, follow11: wt(11, 'follow') - 0.1, bull: wt(11, 'bull') - 0.1,
  b12: S(12) - 0.05, one1: wt(12, 'One', 0) - 0.1, ycar: wt(12, 'car') - 0.1, town: wt(12, 'town') - 0.1, turned: wt(12, 'turned') - 0.1, yellow12: wt(12, 'yellow', 1) - 0.1, one2: wt(12, 'One', 1) - 0.1, trade12: wt(12, 'trade') - 0.1, feed12: wt(12, 'feed') - 0.1, agreed: wt(12, 'agreed') - 0.1,
  b13: S(13) - 0.05, maybe1: wt(13, 'Maybe', 0) - 0.1, world: wt(13, 'world') - 0.1, maybe2: wt(13, 'Maybe', 1) - 0.1, stopped: wt(13, 'stopped') - 0.1, seeing: wt(13, 'seeing') - 0.1, dont: wt(13, "don't") - 0.1,
  end: E(13),
};
T.use = T.end + 0.3;
// the yellow cars light up one after another from beat 2 to "everywhere" (eight of them; yours is the first thing you see)
// the filter: from "brain" the street dims except the yellow cars; off by "test"
const FILT = t => win(t, T.brain - 0.1, T.test - 0.35, 0.45, 0.4);
// the ball: passes between the two kids on the near pavement from the start of S6; the gorilla walks in, thumps on "gorilla", walks on
const PASS = [...Array(9)].map((_, i) => T.b6 - 0.6 + i * 0.62);
// "the town turned yellow": every other car swaps to a yellow one, a wave along the street from "town" to "yellow"
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 110, 640);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.5, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 28, 52, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.5, 0, 0.1, 48, 24, 0xFFE0A0, 44),
  YELLOW: P(0x6A9AD0, 0xFFD25A, 0xFFE28A, 0xFFE08A, 0xFFE07A, 3.4, 0xFFE9A0, 0xD8A84A, 1.8, 0, 0.2, 48, 30, 0xFFE68A, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.6, 0xA98AC0, 0x8A5A44, 1.25, 0.12, 0.45, 66, 11, 0xFFB060, 50),
};
// morning on the street until the last part, then gold, the sky itself turns yellow with the town, sunset on the last line
const SKY = [[0, 'DAY'], [T.b12 - 0.6, 'DAY'], [T.town - 0.1, 'GOLDEN'], [T.yellow12 + 0.2, 'YELLOW'], [T.agreed + 0.3, 'YELLOW'], [T.b13 + 1.0, 'SUNSET'], [DUR + 1, 'SUNSET']];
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

// ───────────────────────── the street: shops along -z (fronts facing +z), the far pavement, a parking lane, two traffic lanes, the near pavement
const ZS = -13.0;                                   // shop row centre (fronts at z -10.5)
const ZPARK = -4.7, ZA = -1.75, ZB = 1.35;          // parking lane (far curb), lane A (to +x), lane B (to -x)
const YOU = [-2.9, 0, -6.4];                        // you, on the far pavement by your new car, facing the street
const MYCAR = [0.2, 0, ZPARK];                       // your new yellow car, at the curb in front of the showroom
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xD9CDB4 })); floor.receiveShadow = true; scene.add(floor);
const world = new GB();
world.box(170, 0.04, 4.6, 0xE9E1CF, 0, 0.03, -8.3);                                   // far pavement
world.box(170, 0.03, 10.0, 0x5E6470, 0, 0.015, -1.0);                                 // the road (parking lane + two lanes)
world.box(170, 0.14, 0.32, 0xC9C2B0, 0, 0.07, -6.0); world.box(170, 0.14, 0.32, 0xC9C2B0, 0, 0.07, 4.0);   // kerbs
for (let x = -84; x <= 84; x += 4.2) world.box(2.2, 0.035, 0.16, 0xF4EFE2, x, 0.035, -0.2);                // the centre line
for (let x = -84; x <= 84; x += 5.6) world.box(0.12, 0.035, 2.3, 0xE8E3D6, x, 0.034, ZPARK);              // parking bays
world.box(170, 0.04, 6.2, 0xE4DBC6, 0, 0.03, 7.2);                                    // near pavement
for (let i = -42; i <= 42; i++) { world.box(0.05, 0.05, 4.6, 0xD8CFBA, i * 2.0, 0.035, -8.3); world.box(0.05, 0.05, 6.2, 0xD6CCB6, i * 2.0, 0.035, 7.2); }
// zebra crossing on the left, a bus stop shelter roof on the near side (low, out of the camera's way)
for (let k = 0; k < 7; k++) world.box(0.7, 0.04, 8.6, 0xF7F3EA, -15 + k * 1.3, 0.035, -1.0);
const SHOPC = [0xE58F6A, 0xF2D49A, 0x8FC1D6, 0xE7B7C8, 0xB9D59A, 0xF0C27A, 0x9FB4E0, 0xE8A07A, 0xF4E3B5, 0xA8D0C0, 0xD99A8A, 0xC9B6E2];
const AWN = [0xC8423A, 0x2F6FB8, 0x2FA39A, 0xF2B134, 0x7A4FA0, 0xD94F70];
{ let x = -50, k = 0; while (x < 50) { const w = 6.4 + R() * 2.6, h = 6.2 + R() * 3.0;
    if (x < -5.2 && x + w > -5.2) { x = -5.2; }                               // leave room for the showroom in the middle
    if (x >= -5.2 && x < 5.2) { x = 5.4; continue; }
    const m = house(w, h, 5, { front: 1, rand: R, color: SHOPC[k % SHOPC.length], roof: [0x5A5E6C, 0x8C4A36, 0x4A5A6C][k % 3], shop: true }); m.position.set(x + w / 2, 0, ZS); scene.add(m);
    const a = new GB(); for (let i = 0; i < 6; i++) a.box(w * 0.8 / 6, 0.08, 1.4, i % 2 ? 0xF6EFE2 : AWN[k % AWN.length], -w * 0.4 + (i + 0.5) * w * 0.8 / 6, 2.55, 3.15, 0.42, 0, 0); const am = a.mesh(); am.position.set(x + w / 2, 0, ZS); scene.add(am);
    x += w + 0.25; k++; } }
// the showroom: a wide glass front, a flat roof, a sign stripe (no words), one car on show inside
{ const b = new GB(); b.box(10.2, 6.4, 5, 0xEEF1F4, 0, 3.2, ZS); b.box(10.6, 0.5, 5.4, 0x3A4458, 0, 6.6, ZS);
  b.box(9.2, 0.9, 0.2, 0xF7A600, 0, 5.5, ZS + 2.56); b.box(9.2, 4.2, 0.12, 0x9FC6DA, 0, 2.5, ZS + 2.55);
  for (const x of [-3.1, 0, 3.1]) b.box(0.18, 4.4, 0.24, 0xC9CED6, x, 2.4, ZS + 2.6);
  const m = b.mesh(); scene.add(m); const show = car(0x3B6FB8); show.position.set(1.6, 0.1, ZS + 0.9); show.rotation.y = 0.5; scene.add(show); }
// the near side (behind the camera) stays open: low planters only
for (let x = -36; x <= 36; x += 8) { world.box(2.4, 0.55, 1.0, 0xB8A888, x + 3, 0.27, 9.6); world.box(2.2, 0.12, 0.8, 0x5E7A3A, x + 3, 0.6, 9.6); }
scene.add(world.mesh());
for (const [x, z] of [[-11, -9.3], [-20, -9.3], [12.5, -9.3], [22, -9.3], [-30, -9.3], [31, -9.3]]) { const g = bushTree(4.4, R); g.position.set(x, 0, z); scene.add(g); }
for (const [x, z] of [[-7.6, -6.6], [8.2, -6.6], [-24, -6.6], [24, -6.6]]) { const m = lamp(5.6); m.position.set(x, 0, z); m.rotation.y = -Math.PI / 2; scene.add(m); }

// ───────────────────────── cars: parked at the far curb, traffic in two lanes; the yellow ones can light up, every other one has a yellow twin for "the town turned yellow"
const YEL = 0xF2C230;
const CARC = [0xE8E4DA, 0x3B6FB8, 0xB8383B, 0x5E6B7A, 0x2FA39A, 0x22262E, 0xD9664A, 0x8FA6C2, 0x4C9A62, 0xC9CED6];
const MAT_CARS = new THREE.MeshLambertMaterial({ vertexColors: true });
const cars = [];                     // {g, base, twin, yel, mat, lane, x0, v, spot}
function mkCar(col, isYel) {
  const g = new THREE.Group(), base = car(col, { L: 4.3 }); g.add(base); let mat = null, twin = null;
  if (isYel) { mat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xFFB000, emissiveIntensity: 0 }); base.material = mat; }
  else { base.material = MAT_CARS; twin = car(YEL, { L: 4.3 }); twin.material = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xFFB000, emissiveIntensity: 0.12 }); twin.visible = false; g.add(twin); }
  scene.add(g); return { g, base, twin, yel: isYel, mat };
}
// parked: every 5.6 m along the far curb (your car among them, in front of the showroom); yellow ones at bays 1, -2, -4 and -6
const PARK = [], PARK_Y = { 1: 1.78, '-2': 2.33, '-4': 2.88, '-6': 3.42 };
for (let i = -7; i <= 7; i++) { const x = 0.2 + i * 5.6; if (i === 0) continue; const isYel = PARK_Y[i] != null; const c = mkCar(isYel ? YEL : CARC[(i + 20) % CARC.length], isYel);
  c.g.position.set(x, 0.02, ZPARK); c.g.rotation.y = i % 3 === 0 ? Math.PI : 0; c.park = true; if (isYel) c.spot = PARK_Y[i]; cars.push(c); PARK.push(c); }
// traffic: lane A drives to +x, lane B to -x (wrapping at ±44); [x at t = 0, spotted at] for the yellow ones, so each lights up while it is in view
const LANES = [['A', ZA, 6.4, [[-36.2, 3.15], -26, [-18.1, 2.05], -8, 2, 12, 22, 33]], ['B', ZB, -5.8, [-30, -19, [-7.9, 2.6], 1, [9.7, 1.5], 19, 29, 39]]];
const LANEC = { A: [0x3B6FB8, 0xE8E4DA, 0x2FA39A, 0xB8383B, 0xD9664A, 0x8FA6C2, 0x4C9A62, 0x22262E], B: [0xC9CED6, 0xB8383B, 0, 0x3B6FB8, 0, 0xE8E4DA, 0x2FA39A, 0x7A4FA0] };
for (const [lane, z, v, list] of LANES) list.forEach((e, i) => { const isYel = Array.isArray(e); const c = mkCar(isYel ? YEL : LANEC[lane][i], isYel);
  c.lane = lane; c.z = z; c.v = v; c.x0 = isYel ? e[0] : e; if (isYel) c.spot = e[1]; cars.push(c); });
const wrapX = (x, L = 88) => ((x + L / 2) % L + L) % L - L / 2;
const carX = (c, t) => c.park ? c.g.position.x : wrapX(c.x0 + c.v * t);
// your car: yellow, a red bow on the roof
const myCar = mkCar(YEL, true); myCar.g.position.set(...MYCAR); myCar.mine = true; cars.push(myCar);
{ const b = new GB(); b.box(2.0, 0.14, 0.34, 0xD8302C, 0, 1.78, 0); b.box(0.34, 0.14, 1.9, 0xD8302C, -0.2, 1.78, 0); b.ball(0.32, 0, 0xE8403A, -0.2, 2.0, 0.24, 1.2, 0.7, 0.7); b.ball(0.32, 0, 0xE8403A, -0.2, 2.0, -0.24, 1.2, 0.7, 0.7); b.ball(0.15, 0, 0xC8282C, -0.2, 1.98, 0); myCar.g.add(b.mesh()); }
const YCARS = cars.filter(c => c.yel && !c.mine);
const SPOT = YCARS.map(c => c.spot).sort((a, b) => a - b);
// a ring under every spotted yellow car (it rides along)
const RING_G = new THREE.RingGeometry(2.25, 2.7, 32).rotateX(-Math.PI / 2);
const ringM = new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false });
for (const c of YCARS) { c.ring = new THREE.Mesh(RING_G, ringM.clone()); c.ring.renderOrder = 2; scene.add(c.ring); }

// ───────────────────────── people: walkers on both pavements, two kids passing a ball, two watchers, you
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
const walkers = [];
const LANESZ = [-8.9, -7.4, 5.4, 8.3, -9.6, 6.6];
for (let i = 0; i < 24; i++) { const z = LANESZ[i % 6] + (R() - 0.5) * 0.3, v = (i % 2 ? 1 : -1) * (0.9 + R() * 0.6); const m = person({ robe: TOPS[Math.floor(R() * TOPS.length)], skin: SKIN[Math.floor(R() * SKIN.length)], short: HAIR[Math.floor(R() * HAIR.length)], s: 0.92 + R() * 0.12, dress: R() < 0.3 });
  scene.add(m); walkers.push({ m, z, v, x0: i < 6 ? -9 + i * 3.4 : -36 + R() * 72, ph: R() * 6.28 }); }
// keep the walkers on the far pavement away from you (x -4.5..-1.3), and the near ones away from the ball game (x 6..12.5) while it is on screen
for (const w of walkers) { const far = w.z < 0; for (let k = 0; k < 14; k++) { let hit = false;
    for (let t = 0; t <= DUR; t += 0.2) { const x = wrapX(w.x0 + w.v * t, 72); if (far ? (Math.abs(x - YOU[0]) < 2.8 && t < T.b4) || Math.abs(x - YOU[0]) < 1.4 : (x > 1.5 && x < 17.5 && t > T.b6 - 1.5 && t < T.b7 + 0.8)) { hit = true; break; } }
    if (!hit) break; w.x0 += 2.3; } }
// the ball game on the near pavement: two kids across the pavement (z 4.9 and 8.1) passing a ball; two friends watch and count
const KID = [[7.4, 0, 6.6], [10.6, 0, 6.6]];
const kids = KID.map((p, i) => { const m = person({ robe: [0xF6F2EA, 0xF6F2EA][i], skin: SKIN[i ? 1 : 4], short: HAIR[i ? 0 : 3], s: 0.86 }); m.position.set(...p); m.rotation.y = i ? Math.PI : 0; scene.add(m); return m; });
const ballM = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 1), new THREE.MeshLambertMaterial({ color: 0xE8762E })); ballM.castShadow = true; scene.add(ballM);
// the gorilla: built facing +x, arms on shoulder pivots (they beat the chest)
const gor = new THREE.Group(); const gArms = [];
{ const b = new GB(), k = 0x2C2C32, f = 0x6A6A72;
  b.cyl(0.42, 0.34, 0.95, 8, k, 0, 1.2, 0); b.ball(0.52, 1, k, 0.08, 1.55, 0, 1, 0.9, 1.05); b.ball(0.3, 1, k, 0.16, 2.12, 0, 1, 1, 1);
  b.ball(0.2, 1, f, 0.36, 2.06, 0, 0.7, 0.8, 1); b.ball(0.28, 1, f, 0.3, 1.5, 0, 0.4, 0.9, 0.8);          // face and chest
  for (const z of [-0.24, 0.24]) b.cyl(0.17, 0.15, 0.75, 6, k, 0, 0.37, z);
  gor.add(b.mesh());
  for (const s of [-1, 1]) { const a = new GB(); a.cyl(0.14, 0.12, 1.15, 6, k, 0, -0.55, 0); a.ball(0.16, 0, f, 0, -1.15, 0); const piv = new THREE.Group(); const am = a.mesh(); piv.add(am); piv.position.set(0.05, 1.85, s * 0.6); gor.add(piv); gArms.push(piv); } }
gor.scale.setScalar(1.05); scene.add(gor);
const GX0 = 19.5, GXS = 9.0, GX1 = 0.5, GZ = 5.15;               // walks in from +x, stops between the kids, walks on to -x
const gorT0 = T.b6 + 0.1, gorStop = T.gorilla - 0.75, gorGo = T.gorilla + 0.9, gorT1 = T.b7 + 1.6;
function gorAt(t) {
  if (t < gorStop) { const u = seg(t, gorT0, gorStop); return { x: lerp(GX0, GXS, u), walk: u > 0 && u < 1, face: Math.PI }; }
  if (t < gorGo) return { x: GXS, walk: false, face: lerp(Math.PI, Math.PI * 1.5, eio(seg(t, gorStop, gorStop + 0.3))) - (Math.PI * 0.5) * eio(seg(t, gorGo - 0.3, gorGo)) };
  const u = seg(t, gorGo, gorT1); return { x: lerp(GXS, GX1, u), walk: u < 1, face: Math.PI };
}
// you: the amber one, a ring on the ground, a phone from S7
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const youG = new THREE.Group(); { const p = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, collar: 0xC77F00 }); p.material = YOU_MAT; youG.add(p); }
youG.position.set(...YOU); scene.add(youG);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false })); scene.add(youRing);
const phone = new THREE.Group(); { const b = new GB(); b.box(0.05, 0.36, 0.2, 0x22262E, 0, 0, 0); b.box(0.06, 0.3, 0.15, 0xFFD27A, 0.005, 0, 0); phone.add(b.mesh()); } scene.add(phone);
// your beam: what you look for, from your head (apex at the origin, opening along +z)
const BEAM_L = 26, beamM = new THREE.MeshBasicMaterial({ color: 0xFFC23A, transparent: true, opacity: 0, toneMapped: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
const beamG = new THREE.ConeGeometry(3.6, BEAM_L, 28, 1, true).translate(0, -BEAM_L / 2, 0).rotateX(-Math.PI / 2);
const beam = new THREE.Mesh(beamG, beamM); beam.renderOrder = 3; scene.add(beam);

// ───────────────────────── the feed: a giant phone over the showroom (it rises at the turn); six posts, each agrees (up, amber) or not (down, slate)
const BX = 0.0, BZ = -9.7, BY = 15.4, BW = 7.6, BH = 11.2;
const boardG = new THREE.Group(); { const b = new GB(); b.box(BW + 0.8, BH + 1.6, 0.5, 0x15171F, 0, 0, 0); b.box(BW, BH, 0.1, 0x232836, 0, -0.1, 0.27); b.box(1.6, 0.22, 0.1, 0x3A4156, 0, BH / 2 + 0.42, 0.3);
  for (const s of [-1, 1]) b.box(0.5, 10.5, 0.5, 0x5A5F66, s * 2.6, -BH / 2 - 0.8 - 5.25, -0.4);
  const m = b.mesh(); m.castShadow = false; boardG.add(m); }
boardG.position.set(BX, BY, BZ); scene.add(boardG);
const ROWH = 1.55, NR = 6;
const rowY = i => BH / 2 - 1.25 - i * (ROWH + 0.22);
const UPC = 0xFFF1D2, DNC = 0xD3D9E4, AMB = 0xF7A600, SLATE = 0x5B6B8C;
function postGeo(up, you = false) {
  const b = new GB(), w = BW - 0.7;
  b.box(w, ROWH, 0.12, you ? 0xFFD27A : up ? UPC : DNC, 0, 0, 0);
  b.cyl(0.42, 0.42, 0.1, 14, you ? AMB : [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A][Math.floor(R() * 6)], -w / 2 + 0.75, 0.05, 0.1, Math.PI / 2, 0, 0);
  b.box(2.6, 0.2, 0.06, up ? 0xC9B48A : 0x9AA4B6, -w / 2 + 2.85, 0.26, 0.08); b.box(1.9, 0.2, 0.06, up ? 0xD9C9A6 : 0xB2BBC9, -w / 2 + 2.5, -0.22, 0.08);
  const ac = up ? AMB : SLATE, ax = w / 2 - 1.05;
  if (up) { b.cone(0.5, 0.6, 3, ac, ax, 0.28, 0.12, 0, Math.PI / 2, 0); b.box(0.26, 0.6, 0.1, ac, ax, -0.25, 0.1); }
  else { b.cone(0.5, 0.6, 3, ac, ax, -0.28, 0.12, Math.PI, Math.PI / 2, 0); b.box(0.26, 0.6, 0.1, ac, ax, 0.25, 0.1); }
  return b.geo();
}
const POSTM = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x000000 });
const POSTM_GLOW = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.0 });
const INIT = [1, 0, 1, 0, 0, 1];                    // 1 = agrees (up), 0 = disagrees (down)
const rows = [];
for (let i = 0; i < NR; i++) { const g = new THREE.Group(); g.position.set(0, rowY(i), 0.4); boardG.add(g);
  const upM = new THREE.Mesh(postGeo(true, false), POSTM_GLOW), dnM = new THREE.Mesh(postGeo(false), POSTM), youM = i === 0 ? new THREE.Mesh(postGeo(true, true), POSTM_GLOW) : null;
  for (const m of [upM, dnM, youM]) if (m) g.add(m);
  const tick = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 14).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: AMB, toneMapped: false })); tick.position.set(BW / 2 - 0.02, 0, 0.2); g.add(tick);
  rows.push({ g, upM, dnM, youM, tick, init: INIT[i] }); }
// flips: row 0 becomes your trade on "trade"; the rows that disagree flip to agreeing ones on "follow ... agree"; they flip back on "the ones who don't"
const FLIP_IN = { 1: T.follow + 0.05, 3: T.follow + 0.4, 4: T.follow + 0.75 };
const FLIP_BACK = { 1: T.stopped, 3: T.stopped + 0.3, 4: T.stopped + 0.6 };
function rowState(r, i, t) {                          // returns [variant: 'up'|'dn'|'you', squash 0..1 of a flip in progress]
  if (i === 0) { const u = seg(t, T.trade - 0.05, T.trade + 0.3); return [u < 0.5 ? 'up' : 'you', Math.abs(Math.cos(Math.PI * u))]; }
  if (r.init) return ['up', 1];
  const a = FLIP_IN[i], b = FLIP_BACK[i];
  if (t < b) { const u = seg(t, a, a + 0.3); return [u < 0.5 ? 'dn' : 'up', Math.abs(Math.cos(Math.PI * u))]; }
  const u = seg(t, b, b + 0.3); return [u < 0.5 ? 'up' : 'dn', Math.abs(Math.cos(Math.PI * u))];
}
const boardUp = t => back(seg(t, T.same - 0.05, T.same + 0.75));

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame where the target sits)
const MYC = [MYCAR[0] - 1.2, 1.2, MYCAR[2] - 0.6];
const GORP = [GXS, 1.0, 6.2];
const CAM = [
  { t: 0, tg: [-1.6, 1.3, -4.8], d: 31, az: 36, el: 17, dn: 4.5 },                                       // frame 0: the street in the morning, you by your new car, traffic moving
  { t: 1.35, tg: [-1.6, 1.3, -4.6], d: 28, az: 38, el: 17, dn: 4.5 },                                     // pushing in on you and the car with the bow
  { t: T.beat2 + 0.4, tg: [-5.0, 1.0, -2.2], d: 36, az: 58, el: 20, dn: 4.5, mv: 3 },                           // the first yellow car lights up: out along the street
  { t: T.yellow2 + 0.1, tg: [-8.0, 1.0, -2.0], d: 44, az: 64, el: 23, dn: 5 },
  { t: T.everywhere + 0.45, tg: [-11.0, 0.8, -1.8], d: 58, az: 70, el: 27, dn: 5, mv: 1 },                     // "everywhere": high over the street, every yellow car ringed
  { t: T.same - 0.05, tg: [-11.0, 0.8, -1.8], d: 56, az: 72, el: 27, dn: 5 },
  { t: T.same + 0.85, tg: [BX, BY - 1.0, BZ], d: 40, az: 6, el: 6, dn: 3.6, mv: 1 },                        // the turn: a giant phone rises over the showroom
  { t: T.trade + 0.35, tg: [BX, BY, BZ], d: 35, az: 4, el: 6, dn: 3.6, mv: 3 },                       // your trade at the top of the feed
  { t: T.why + 0.1, tg: [BX, BY, BZ], d: 34.5, az: 3, el: 6, dn: 3.6 },
  { t: T.b4 + 0.25, tg: [-9.0, 0.6, -1.8], d: 62, az: 66, el: 42, dn: 6, mv: 1 },                           // "always there": straight above the street, the same yellow cars
  { t: T.there + 0.4, tg: [-9.0, 0.6, -1.8], d: 60, az: 70, el: 41, dn: 6 },
  { t: T.brain + 0.35, tg: [-3.0, 1.2, -3.2], d: 36, az: 48, el: 21, dn: 4, mv: 1 },                       // your beam: the street dims except the yellow cars
  { t: T.looking + 0.3, tg: [-2.0, 1.2, -2.8], d: 38, az: 40, el: 24, dn: 4 },
  { t: T.test + 0.2, tg: GORP, d: 21, az: 10, el: 28, dn: 8, mv: 3 },                                    // the ball game on the near pavement (the panel sits above)
  { t: T.never, tg: GORP, d: 19.5, az: 6, el: 27, dn: 8 },
  { t: T.gorilla + 0.3, tg: GORP, d: 17.5, az: 3, el: 25, dn: 8, mv: 3 },                                   // the gorilla beats its chest between the kids
  { t: T.gorilla + 0.7, tg: GORP, d: 17.8, az: 1, el: 25, dn: 8 },
  { t: T.looking7 + 0.15, tg: [-1.4, 5.0, -6.6], d: 31, az: 16, el: 8, dn: 1.5, mv: 1 },                      // open a trade: you with your phone, the feed above
  { t: T.right + 0.2, tg: [-0.8, 8.5, -7.6], d: 33, az: 10, el: 8, dn: 1.5 },
  { t: T.follow + 0.2, tg: [BX, BY, BZ], d: 33, az: 4, el: 5, dn: 3.6, mv: 3 },                     // the posts that disagree flip to ones that agree
  { t: T.agree8 + 0.5, tg: [BX, BY, BZ], d: 32, az: 1, el: 5, dn: 3.6 },
  { t: T.rehook + 0.55, tg: [0.0, 9.0, -6.0], d: 64, az: -5, el: 10, dn: 4.5, mv: 1 },                      // rehook: the whole street under a feed full of yes
  { t: T.isnt - 0.15, tg: [0.0, 9.0, -6.0], d: 61, az: -2, el: 10, dn: 4.5 },
  { t: T.isnt + 0.25, tg: [BX, BY, BZ], d: 34, az: 3, el: 6, dn: 3.6, mv: 3 },                        // "It isn't."
  { t: T.b11 - 0.1, tg: [BX - 0.4, BY, BZ], d: 33, az: 6, el: 6, dn: 3.6 },
  { t: T.investors, tg: [0.0, 2.0, -3.0], d: 46, az: 16, el: 24, dn: 3.5, mv: 1 },                         // the study: a slow turn over the street (the panel sits above)
  { t: T.bull + 0.4, tg: [0.0, 2.0, -3.0], d: 44, az: 28, el: 22, dn: 3.5 },
  { t: T.town + 0.1, tg: [-9.0, 0.8, -1.8], d: 62, az: 68, el: 30, dn: 5.5, mv: 1 },                           // the town turns yellow
  { t: T.one2 - 0.05, tg: [-9.0, 0.8, -1.8], d: 60, az: 70, el: 30, dn: 5.5 },
  { t: T.trade12 + 0.3, tg: [BX, BY, BZ], d: 36, az: 2, el: 7, dn: 3.6, mv: 3 },                      // ... and your feed agreed
  { t: T.agreed + 0.5, tg: [BX, BY, BZ], d: 35, az: 0, el: 7, dn: 3.6 },
  { t: T.b13 + 0.8, tg: [-0.8, 3.2, -6.0], d: 37, az: -5, el: 11, dn: 6, mv: 1 },                          // sunset: you by your car, the feed above, the colours come back (the last card in front)
  { t: DUR + 0.4, tg: [-0.8, 3.2, -6.0], d: 34.5, az: -2, el: 11, dn: 6 },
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

// ───────────────────────── overlay (captions, banner, labels)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }      // screen positions are written as if there were no banner
const YMIN = SH ? 700 : 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);   // a label pinned to a point in the world (never under the banner or the captions)
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));
const css = document.createElement('style');
css.textContent = `.tag.red{color:#fff;background:#E0342C;border-color:#E0342C}.tag.red b{color:#fff}
.tag.big{font-size:30px;padding:14px 22px 13px;border-radius:16px}.tag.big b{font-size:40px}
.tag.huge{font-size:44px;padding:18px 30px 16px;border-radius:20px;letter-spacing:.12em}
.tag b{font:800 30px/1 'JBM',monospace;letter-spacing:0;margin-left:8px;vertical-align:-2px}
.chip.am b{color:#1C1300}
.bd{width:900px;box-sizing:border-box;padding:26px 34px 26px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5)}
.bd .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#FFD27A}
.bd .t b{font:800 30px/1 'JBM',monospace;letter-spacing:0;color:#fff;margin:0 4px;vertical-align:-2px}
.bd .sl{display:flex;align-items:center;gap:18px;margin-top:22px}
.bd .sl .k{width:250px;text-align:right;font:800 30px/1 'Figtree',sans-serif;color:#fff}
.bd .sl .bar{flex:1;height:46px;border-radius:12px;background:rgba(255,255,255,.08);overflow:hidden}
.bd .sl .bar i{display:block;height:100%;width:0;border-radius:12px;background:linear-gradient(90deg,#C98A00,#F7A600)}
.bd .sl.rb .bar i{background:linear-gradient(90deg,#3B5B8C,#7F9FD0)}
.bd .sl .v{width:96px;text-align:left;font:800 38px/1 'JBM',monospace;color:#FFC84A}
.bd .sl.rb .v{color:#9CC4FF}
.bd .x4{margin-top:20px;font:700 31px/1.2 'Figtree',sans-serif;color:#fff}.bd .x4 b{font:800 44px/1 'JBM',monospace;color:#FFC84A;margin:0 6px}
.bd .src{margin-top:14px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.06em;color:rgba(255,255,255,.62)}
.bd .big{margin-top:16px;font:800 96px/1 'JBM',monospace;letter-spacing:-3px;color:#FFC84A}
.bd .ln{margin-top:12px;font:700 34px/1.15 'Figtree',sans-serif;color:#fff}
.bd .hv{display:flex;justify-content:center;gap:10px;margin-top:18px}
.bd .hv i{width:46px;height:58px;border-radius:12px;background:#F7A600}.bd .hv i.off{background:rgba(255,255,255,.12);border:2px dashed rgba(255,255,255,.4);box-sizing:border-box}`;
document.head.appendChild(css);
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
banEl = BAN ? mk('ban', (BAN.sub ? `<div class="s">${BAN.sub}</div>` : '') + `<div class="n">${BAN.lines.map(mark).join('\n')}</div>`) : null;
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', '');
const youTag = mk('tag am', 'you'), newTag = mk('tag am', 'just bought');
const countTag = mk('tag big am', 'yellow cars <b>0</b>');
const passTag = mk('tag', 'passes <b>0</b>'), gorTag = mk('tag big', 'a gorilla');
const gorB = mk('bd', '<div class="t">the gorilla test · <b>1999</b></div><div class="big">1 in 2</div><div class="ln">never saw the gorilla</div><div class="hv"><i></i><i class="off"></i><i></i><i class="off"></i><i></i><i class="off"></i></div><div class="src">people counting passes · Simons &amp; Chabris</div>');
const gBig = gorB.querySelector('.big'), gLn = gorB.querySelector('.ln'), gHv = [...gorB.querySelectorAll('.hv i')], gSrc = gorB.querySelector('.src');
const tradeTag = mk('tag big am', 'your trade'), proofTag = mk('tag big', 'looking for: proof');
const rehookChip = mk('chip am', 'a feed full of yes');
const stampTag = mk('tag huge red', 'NOT PROOF'), builtTag = mk('tag big am', 'built by you');
const studyB = mk('bd', '<div class="t">one study · <b>400,000</b> investors</div><div class="sl"><span class="k">bulls follow a bull</span><span class="bar"><i></i></span><span class="v">5×</span></div><div class="sl rb"><span class="k">bears follow a bull</span><span class="bar"><i></i></span><span class="v">1×</span></div><div class="x4"><b>5×</b> more likely to follow someone who agrees</div><div class="src">Cookson, Engelberg &amp; Mullins · Review of Financial Studies, 2023</div>');
const sBars = [...studyB.querySelectorAll('.bar i')], sVals = [...studyB.querySelectorAll('.sl .v')], sX4 = studyB.querySelector('.x4'), sSrc = studyB.querySelector('.src');
const oneCarTag = mk('tag big am', '1 yellow car'), oneTradeTag = mk('tag big am', '1 trade');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Gorilla test: Simons & Chabris 1999, about half of viewers counting passes missed it.\nFeeds: Cookson, Engelberg & Mullins, RFS 2023 (400,000 StockTwits users). Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setHTML = (e, s) => { if (e.innerHTML !== s) e.innerHTML = s; };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.7, 0.01, 0.3), 1);
  // you and your new car
  putW(youTag, proj(YOU[0], 2.75, YOU[2]), Math.max(win(t, -1, T.beat2 + 0.2, 0.01, 0.25), win(t, T.open7 + 0.2, T.follow - 0.1, 0.2, 0.25), win(t, T.b13 + 0.9, DUR + 1, 0.3, 0.3)), 1);
  putW(newTag, proj(MYCAR[0] + 1.6, 2.7, MYCAR[2] + 0.4), win(t, -1, T.everywhere - 0.1, 0.01, 0.25), 1);
  // the count of yellow cars spotted
  { const n = SPOT.filter(s => t >= s).length; setHTML(countTag, `yellow cars <b>${n}</b>`); const bump = SPOT.reduce((a, s) => Math.max(a, win(t, s, s + 0.18, 0.04, 0.14)), 0);
    put(countTag, W / 2, 640, Math.max(win(t, T.beat2 - 0.02, T.same + 0.2, 0.12, 0.25), win(t, T.always - 0.2, T.there + 0.4, 0.2, 0.3)), pop(t, T.beat2 - 0.02) * (1 + 0.12 * bump)); }
  // chips (one line that says where we are)
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.always - 0.1, T.b5 - 0.1, 'they were always there'], [T.lets - 0.2, T.test - 0.3, 'it lets in what you look for'], [T.follow - 0.1, T.rehook - 0.15, 'you follow the ones who agree']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  // the ball game and the gorilla
  { const n = PASS.filter(p => t >= p + 0.31).length; setHTML(passTag, `passes <b>${n}</b>`); const kp = [(KID[0][0] + KID[1][0]) / 2, 2.85, (KID[0][2] + KID[1][2]) / 2];
    putW(passTag, proj(kp[0] + 1.6, kp[1] + 0.2, kp[2]), win(t, T.test, T.b7 + 0.1, 0.2, 0.25), pop(t, T.test), 1000);
    const g = gorAt(t); putW(gorTag, proj(g.x, 3.1, GZ), win(t, T.gorilla - 0.25, T.b7 + 0.35, 0.15, 0.25), pop(t, T.gorilla - 0.25), 1000);
    const o = win(t, T.half - 0.05, T.b7 + 0.1, 0.22, 0.25), hv = seg(t, T.half + 0.1, T.half + 0.7);
    gHv.forEach((e, i) => { e.style.opacity = c01(hv * 6 - i).toFixed(2); }); gSrc.style.opacity = seg(t, T.counting, T.counting + 0.35).toFixed(2);
    put(gorB, W / 2, 790, o, pop(t, T.half - 0.05)); }
  // open a trade: your trade on the feed, looking for proof
  { const r0 = rows[0].g, p = proj(BX - BW / 2 - 0.6, BY + rowY(0), BZ + 0.6); putW(tradeTag, [p[0] - 40, p[1], p[2]], Math.max(win(t, T.trade, T.why + 0.35, 0.15, 0.25), win(t, T.trade7, T.b8 + 0.1, 0.2, 0.25)), pop(t, t < T.b7 ? T.trade : T.trade7), 700); }
  putW(proofTag, proj(YOU[0], 3.35, YOU[2]), win(t, T.looking7, T.b8 + 0.1, 0.2, 0.25), pop(t, T.looking7), 700);
  // rehook: a feed full of yes · NOT PROOF · built by you
  put(rehookChip, W / 2, 412, win(t, T.rehook, T.isnt + 0.25, 0.18, 0.2), pop(t, T.rehook));
  { const sh = Math.sin((t - T.isnt) * 60) * 12 * (1 - seg(t, T.isnt, T.isnt + 0.35)); const p = proj(BX, BY + 0.6, BZ + 0.7); p[0] += t > T.isnt ? sh : 0;
    putW(stampTag, p, win(t, T.isnt, T.b11 - 0.1, 0.08, 0.25), pop(t, T.isnt, 0.25) * 1.08, 700);
    putW(builtTag, proj(BX, BY - BH / 2 - 1.2, BZ + 0.7), win(t, T.built, T.b11 + 0.2, 0.15, 0.25), pop(t, T.built), 700); }
  // the study: bulls follow a bull five times as often as bears do
  { const o = win(t, T.study - 0.1, T.b12 - 0.05, 0.25, 0.25), bu = eo(seg(t, T.five - 0.05, T.five + 0.6)), be = eo(seg(t, T.bears, T.bears + 0.4));
    sBars[0].style.width = (90 * bu).toFixed(1) + '%'; sBars[1].style.width = (18 * be).toFixed(1) + '%'; sVals[0].style.opacity = bu.toFixed(2); sVals[1].style.opacity = be.toFixed(2);
    sX4.style.opacity = seg(t, T.follow11, T.follow11 + 0.3).toFixed(2); sSrc.style.opacity = seg(t, T.investors, T.investors + 0.4).toFixed(2);
    put(studyB, W / 2, 760, o, pop(t, T.study - 0.1)); }
  // one yellow car, one trade
  putW(oneCarTag, proj(MYCAR[0], 3.0, MYCAR[2]), win(t, T.one1, T.one2 - 0.1, 0.15, 0.25), pop(t, T.one1), 700);
  putW(oneTradeTag, proj(BX - BW / 2 - 0.6, BY + rowY(0), BZ + 0.6), win(t, T.one2, T.b13 - 0.2, 0.15, 0.25), pop(t, T.one2), 700);
  // the last card
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 900, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
const _look = new THREE.Vector3();
function renderAt(t) {
  const s = skyAt(t), glow = s.glow, F = FILT(t);
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  const dimL = 1 - 0.62 * F;
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI * dimL;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI * dimL;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  MAT_CARS.color.setScalar(1 - 0.35 * F);

  // walkers stroll along both pavements the whole time
  for (const w of walkers) { const x = wrapX(w.x0 + w.v * t, 72); w.m.position.set(x, Math.abs(Math.sin(t * 8.5 + w.ph)) * 0.07, w.z); w.m.rotation.y = w.v > 0 ? 0 : Math.PI; w.m.rotation.z = -0.04; w.m.visible = Math.abs(x) < 35; }
  // traffic and the yellow cars: rings when spotted, a glow while your beam is on them, a yellow twin for every other car when the town turns yellow
  const townU = c01((t - T.town) / (T.yellow12 + 0.3 - T.town)), townBack = seg(t, T.world - 0.05, T.world + 0.9);
  for (const c of cars) {
    const x = carX(c, t); if (!c.park && !c.mine) { c.g.position.set(x, 0.02, c.z); c.g.rotation.y = c.v > 0 ? 0 : Math.PI; }
    if (c.twin) { const k = c01((x + 44) / 88), on = townU > k * 0.85 && townBack < 0.15 + k * 0.85; c.twin.visible = on; c.base.visible = !on;
      if (on) { const u = seg(t, T.town + k * (T.yellow12 + 0.3 - T.town) * 0.85, T.town + k * (T.yellow12 + 0.3 - T.town) * 0.85 + 0.25); c.twin.scale.set(1, 0.6 + 0.4 * back(u), 1); } }
    if (c.yel) { const sp = c.spot != null ? win(t, c.spot, T.there + 0.6, 0.08, 0.4) : 0, again = win(t, T.yellow12 - 0.1, T.agreed + 0.4, 0.2, 0.5);
      c.mat.emissiveIntensity = Math.max(0.5 * sp, 0.62 * F, 0.5 * again, c.mine ? 0.25 * win(t, T.yellow, T.car + 0.6, 0.1, 0.4) + 0.35 * win(t, T.ycar - 0.1, T.ycar + 0.8, 0.1, 0.4) : 0) + 0.06;
      if (c.ring) { const ro = c.spot != null ? Math.max(win(t, c.spot, T.there + 0.6, 0.06, 0.35), 0.8 * F) : 0; c.ring.visible = ro > 0.01; c.ring.position.set(x, 0.07, c.park ? ZPARK : c.z);
        const rp = t >= c.spot ? 0.7 + 0.3 * back(seg(t, c.spot, c.spot + 0.3)) : 0; c.ring.scale.setScalar(Math.max(0.01, rp * (1 + 0.06 * Math.sin(t * 7 + x)))); c.ring.material.opacity = 0.9 * ro; } }
  }
  // the ball: passes between the kids (an arc), the gorilla walks in, beats its chest on "gorilla", walks on
  { const ia = PASS.findIndex((p, i) => t >= p && (i === PASS.length - 1 || t < PASS[i + 1])); const A = KID[0], B = KID[1];
    if (ia < 0) { ballM.position.set(A[0] + 0.4, 1.05, A[2] + 0.1); }
    else { const u = c01((t - PASS[ia]) / 0.31), from = ia % 2 ? B : A, to = ia % 2 ? A : B, e = eio(u);
      ballM.position.set(lerp(from[0] + (ia % 2 ? -0.4 : 0.4), to[0] + (ia % 2 ? 0.4 : -0.4), e), 1.05 + Math.sin(Math.PI * u) * 1.1, from[2] + 0.1); }
    kids.forEach((k, i) => { const catchA = PASS.reduce((a, p, j) => Math.max(a, (j % 2) === (i ? 0 : 1) ? win(t, p + 0.25, p + 0.45, 0.05, 0.12) : 0), 0); k.position.y = 0.1 * catchA; });
    const g = gorAt(t); gor.visible = t > gorT0 - 0.05 && t < gorT1 + 0.05; gor.position.set(g.x, g.walk ? Math.abs(Math.sin(t * 7)) * 0.1 : 0, GZ); gor.rotation.y = g.face;
    const thump = win(t, T.gorilla - 0.35, T.gorilla + 0.7, 0.05, 0.15);
    gArms.forEach((a, i) => { const sd = i ? 1 : -1, beat = thump * (0.5 + 0.5 * Math.sin(t * 22 + i * Math.PI)); a.rotation.z = (g.walk ? 0.45 * Math.sin(t * 7 + i * Math.PI) : 0) + thump * (1.05 + 0.3 * beat); a.rotation.x = sd * (0.1 + 0.55 * thump + 0.2 * beat); a.rotation.y = 0; }); }
  // you: hold the phone from S7, a small hop when your car lights up; the ring
  { const hop = win(t, T.car, T.car + 0.3, 0.06, 0.2) + win(t, T.trade7, T.trade7 + 0.3, 0.06, 0.2);
    youG.position.set(YOU[0], 0.12 * hop, YOU[2]); youG.scale.set(1 + 0.05 * hop, 1 - 0.06 * hop, 1 + 0.05 * hop);
    const look = t < T.b7 ? -Math.PI / 2 + 0.55 * win(t, T.b5, T.test, 0.4, 0.4) : -Math.PI / 2 - 0.25 * seg(t, T.b7, T.b7 + 0.4);
    youG.rotation.y = look;
    youRing.position.set(YOU[0], 0.05, YOU[2]); youRing.scale.setScalar(1.25 + 0.08 * Math.sin(t * 5)); YOU_MAT.emissiveIntensity = 0.14 + 0.35 * glow + 0.5 * F;
    const ph = win(t, T.open7 - 0.1, T.b11, 0.2, 0.3); phone.visible = ph > 0.02; phone.position.set(YOU[0] + 0.12, 1.32 + 0.05 * Math.sin(t * 3), YOU[2] + 0.42); phone.rotation.set(-0.5, Math.PI / 2, 0); phone.scale.setScalar(0.3 + 0.7 * ph); }
  // your beam: sweeps the street while it dims (S5), points up at the feed in S7
  { const b5 = win(t, T.brain - 0.05, T.test - 0.35, 0.35, 0.35), b7 = win(t, T.looking7 - 0.1, T.b8 + 0.2, 0.3, 0.35), o = Math.max(b5, b7);
    beam.visible = o > 0.01; beamM.opacity = 0.11 * o; beam.position.set(YOU[0] + 0.2, 1.55, YOU[2] + 0.2);
    if (b5 >= b7) { const sw = Math.sin((t - T.brain) * 1.6) * 0.7; _look.set(YOU[0] + 14 * Math.sin(sw) + 4, 0.4, YOU[2] + 14 * Math.cos(sw)); }
    else _look.set(BX, BY - 1.5, BZ);
    beam.lookAt(_look); beam.scale.setScalar(0.4 + 0.6 * eo(o)); }
  // the feed: rises at the turn; rows flip between agree and disagree; it glows amber on "a feed full of yes" and "your feed agreed"
  { const up = boardUp(t); boardG.position.y = BY - (1 - up) * 17; boardG.visible = t > T.same - 0.1;
    const yes = Math.max(win(t, T.yes - 0.05, T.isnt, 0.2, 0.3), win(t, T.feed12 - 0.1, T.agreed + 0.6, 0.2, 0.4)); POSTM_GLOW.emissiveIntensity = 0.04 + 0.32 * yes + 0.12 * glow;
    rows.forEach((r, i) => { const [v, sq] = rowState(r, i, t); r.upM.visible = v === 'up'; r.dnM.visible = v === 'dn'; if (r.youM) r.youM.visible = v === 'you'; r.g.scale.y = Math.max(0.02, sq);
      const fol = i > 0 && v === 'up' ? (r.init ? win(t, T.follow + 0.1 * i, T.stopped + 0.2, 0.15, 0.2) : win(t, FLIP_IN[i] + 0.3, FLIP_BACK[i], 0.12, 0.15)) : 0; r.tick.visible = fol > 0.01; r.tick.scale.setScalar(Math.max(0.01, fol)); }); }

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
  const boxes = [[-52, 52, ZS - 2.6, ZS + 2.6, 0, 12.5, 'shop row'], [BX - BW / 2 - 0.8, BX + BW / 2 + 0.8, BZ - 0.8, BZ + 0.6, BY - BH / 2 - 12, BY + BH / 2 + 1, 'feed board']];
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', spots: SPOT.map(r3), passes: PASS.map(r3), flips: [T.trade, ...Object.values(FLIP_IN), ...Object.values(FLIP_BACK)].map(r3), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
