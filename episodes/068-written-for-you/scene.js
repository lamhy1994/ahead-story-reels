// Written for You (episode 68, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a seaside pier on a golden afternoon, a fortune machine at its end and a queue in front of it.
// You and your friend have just got your horoscope cards and both say "so me". At the turn the machine's sign becomes MARKET CALL and a
// chart board rises behind it. The queue grows to 39 (Forer's class): every sealed reading opens to the same card. Then a market call,
// "big move coming", is stamped CALLED IT whichever way the board goes; checked calls come out right 48 times in 100. Dusk at the end:
// your card shows you.
import * as THREE from 'three';
import { SKIN, rng, GB, M, person, stall, kiosk, bunting, house } from './kit.js';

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
const hash = x => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const R = rng(20261213);
const OPEN = Object.assign({ words: 'versus', text: 'banner', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
// text: banner → the headline sits at y 205-430 for the whole video; everything else in the top band moves down by SH so nothing sits under it.
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                         // the machine shoots a card to everyone in the queue
  horo: wt(1, 'horoscope') - 0.05, friends: wt(1, "friend's") - 0.1, sounds: wt(1, 'sounds') - 0.05, like1: wt(1, 'like') - 0.05,
  turn: S(2) - 0.05, same2: wt(2, 'same') - 0.1, pick: wt(2, 'pick') - 0.1, trade2: wt(2, 'trade') - 0.1,   // the turn: the sign says MARKET CALL, a chart rises
  why: S(3) - 0.05,
  b4: S(4) - 0.05, psych: wt(4, 'psychologist') - 0.1, n39: wt(4, '39') - 0.1, students: wt(4, 'students') - 0.1, personal: wt(4, 'personal') - 0.1,
  b5: S(5) - 0.05, everyone: wt(5, 'Everyone') - 0.1, same5: wt(5, 'same') - 0.1, astro: wt(5, 'astrology') - 0.1, book: wt(5, 'book') - 0.1,
  b6: S(6) - 0.05, rated: wt(6, 'rated') - 0.1, n43: wt(6, '4.3') - 0.1, acc: wt(6, 'accuracy') - 0.1,
  b7: S(7) - 0.05, read: wt(7, 'read') - 0.1, call7: wt(7, 'call') - 0.1, big: wt(7, 'big') - 0.1, coming: wt(7, 'coming') - 0.1,
  rehook: S(8) - 0.05, up8: wt(8, 'Up') - 0.08, called1: wt(8, 'called', 0) - 0.05, down8: wt(8, 'Down') - 0.08, called2: wt(8, 'called', 1) - 0.05,
  b9: S(9) - 0.05, happens: wt(9, 'happens') - 0.1, call9: wt(9, 'call') - 0.1, wrong9: wt(9, 'wrong') - 0.1,
  b10: S(10) - 0.05, study: wt(10, 'study') - 0.1, n68: wt(10, '68') - 0.1, fc: wt(10, 'forecasters') - 0.1, cbc: wt(10, 'call', 0) - 0.1,
  b11: S(11) - 0.05, right11: wt(11, 'right') - 0.1, n48: wt(11, '48%') - 0.1,
  b12: S(12) - 0.05, one1: wt(12, 'One', 0) - 0.1, n39b: wt(12, '39') - 0.1, one2: wt(12, 'One', 1) - 0.1, every: wt(12, 'every') - 0.1, chart: wt(12, 'chart') - 0.1,
  b13: S(13) - 0.05, maybe1: wt(13, 'Maybe', 0) - 0.1, future: wt(13, 'future') - 0.1, maybe2: wt(13, 'Maybe', 1) - 0.1, yourself: wt(13, 'yourself') - 0.1, words: wt(13, 'words') - 0.1,
  end: E(13),
};
T.use = T.end + 0.3;
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 120, 900);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.5, 2600);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  NIGHT: P(0x070B24, 0x141C4B, 0x30326A, 0x262A5E, 0xB4C2FF, 2.1, 0x5567C4, 0x3A3048, 1.55, 1, 1, 250, 42, 0xFFF4D6, 30),
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 120, 50, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.5, 0, 0.1, 106, 24, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.6, 0xA98AC0, 0x8A5A44, 1.2, 0.12, 0.5, 96, 8, 0xFFB060, 52),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.7, 0x5A62B0, 0x3A2A40, 1.15, 0.65, 0.85, 92, 30, 0xFFF4D6, 30),
};
// one afternoon on the pier: bright when you get your card, golden while the class gets theirs, sunset on the market call, dusk at the end
const SKY = [[0, 'DAY'], [T.why, 'DAY'], [T.b5 + 1.5, 'GOLDEN'], [T.b7, 'GOLDEN'], [T.b9 + 0.5, 'SUNSET'], [T.b12, 'SUNSET'], [T.b13 + 1.6, 'DUSK'], [DUR + 1, 'DUSK']];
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

// ───────────────────────── the sea, the pier, the shore
const SEA_Y = -3.4;
const sea = new THREE.Mesh(new THREE.PlaneGeometry(5000, 5000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x2E8FB3 })); sea.position.y = SEA_Y; sea.receiveShadow = true; scene.add(sea);
const GL_N = 140, glint = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.04, 0.16), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, toneMapped: false }), GL_N); glint.frustumCulled = false; scene.add(glint);
const GLI = []; for (let i = 0; i < GL_N; i++) { const a = R() * Math.PI * 2, r = 14 + Math.pow(R(), 0.7) * 150; GLI.push({ x: Math.cos(a) * r + 10, z: Math.sin(a) * r, ph: R() * 6.28, len: 0.6 + R() * 2.2, sp: 0.3 + R() * 0.5 }); }
const _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _c = new THREE.Color();
// the deck: x from -72 (the shore end) to 34 (the sea end), z from -18 to 12; the fortune machine stands near the sea end
const PX0 = -72, PX1 = 34, PZ0 = -18, PZ1 = 12;
const world = new GB();
world.box(PX1 - PX0, 0.5, PZ1 - PZ0, 0xDDB27C, (PX0 + PX1) / 2, -0.25, (PZ0 + PZ1) / 2);
for (let x = PX0 + 0.45; x < PX1; x += 0.9) world.box(0.05, 0.02, PZ1 - PZ0 - 0.2, 0x9C7448, x, 0.01, (PZ0 + PZ1) / 2);       // planks
world.box(PX1 - PX0 + 0.3, 0.35, 0.4, 0xF2EEE2, (PX0 + PX1) / 2, -0.5, PZ0); world.box(PX1 - PX0 + 0.3, 0.35, 0.4, 0xF2EEE2, (PX0 + PX1) / 2, -0.5, PZ1); world.box(0.4, 0.35, PZ1 - PZ0, 0xF2EEE2, PX1, -0.5, (PZ0 + PZ1) / 2);
for (let x = PX0 + 2; x <= PX1; x += 6) for (const z of [PZ0 + 0.5, PZ1 - 0.5, (PZ0 + PZ1) / 2]) world.cyl(0.32, 0.36, 4.2, 7, 0x6E5236, x, -2.6, z);   // piles into the sea
for (let x = PX0 + 0.6; x < PX1; x += 2.4) for (const z of [PZ0 + 0.15, PZ1 - 0.15]) world.box(0.14, 1.1, 0.14, 0xF6F2E8, x, 0.55, z);       // railing posts
for (let z = PZ0 + 0.15; z < PZ1; z += 2.4) world.box(0.14, 1.1, 0.14, 0xF6F2E8, PX1 - 0.15, 0.55, z);
for (const z of [PZ0 + 0.15, PZ1 - 0.15]) { world.box(PX1 - PX0, 0.1, 0.12, 0xF6F2E8, (PX0 + PX1) / 2, 1.1, z); world.box(PX1 - PX0, 0.07, 0.08, 0xF6F2E8, (PX0 + PX1) / 2, 0.6, z); }
world.box(0.12, 0.1, PZ1 - PZ0, 0xF6F2E8, PX1 - 0.15, 1.1, (PZ0 + PZ1) / 2);
// benches along the rails
for (const [x, z] of [[-10, PZ1 - 1.2], [-22, PZ1 - 1.2], [-34, PZ1 - 1.2], [-16, PZ0 + 1.2], [-28, PZ0 + 1.2], [20, PZ1 - 1.2]]) { world.box(2.2, 0.1, 0.6, 0x8A5A34, x, 0.5, z); world.box(2.2, 0.5, 0.1, 0x8A5A34, x, 0.8, z + Math.sign(z) * 0.3); for (const dx of [-0.9, 0.9]) world.box(0.1, 0.5, 0.5, 0x3F2A1D, x + dx, 0.25, z); }
scene.add(world.mesh());
// lamp posts with warm bulbs (they glow as the light goes)
const LAMPS = []; for (let x = PX0 + 6; x < PX1; x += 10) for (const z of [PZ0 + 0.6, PZ1 - 0.6]) if (!(z > 0 && x > -2 && x < 12)) LAMPS.push([x, z]);   // none on the near rail by the machine: the camera swings past there
{ const b = new GB(); for (const [x, z] of LAMPS) { b.cyl(0.1, 0.14, 4.6, 6, 0x2F4A5E, x, 2.3, z); b.box(0.5, 0.12, 0.5, 0x2F4A5E, x, 4.6, z); b.cone(0.42, 0.4, 6, 0x2F4A5E, x, 5.25, z); } scene.add(b.mesh()); }
const BULB_M = new THREE.MeshBasicMaterial({ color: 0xFFE6A8, toneMapped: false });
{ const b = new GB(); for (const [x, z] of LAMPS) b.ball(0.3, 1, 0xffffff, x, 4.85, z); scene.add(new THREE.Mesh(b.geo(), BULB_M)); }
const lampGlow = LAMPS.map(([x, z]) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(255,220,150,0.9)', 'rgba(255,220,150,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); sp.position.set(x, 4.85, z); sp.scale.setScalar(3.4); scene.add(sp); return sp; });
// bunting between the lamps near the machine
for (const z of [PZ0 + 0.6, PZ1 - 0.6]) for (let x = -14; x < 30; x += 10) if (!(z > 0 && x > -10 && x < 16)) scene.add(bunting([x, 4.4, z], [x + 10, 4.4, z], 14, 0.6));
// stalls on the pier
{ const m = stall(0xE8508A, 0xF6EFE2, [0xF7B5D2, 0xFFFFFF, 0xF7B5D2]); m.position.set(-6, 0, PZ0 + 3.2); scene.add(m); }
{ const m = stall(0x3FA7E0, 0xF6EFE2, [0xF2C14E, 0xE4572E, 0x8FB339]); m.position.set(-20, 0, PZ0 + 3.2); scene.add(m); }
{ const m = kiosk(); m.position.set(-12, 0, PZ1 - 3.2); m.rotation.y = Math.PI / 2; scene.add(m); }
// the shore, far behind: a beach, a row of houses, green hills
{ const b = new GB(); b.box(60, 1.2, 900, 0xEED9A8, -330, SEA_Y + 0.4, 0); b.box(40, 6, 900, 0x7FB06A, -372, SEA_Y + 3, 0);
  for (let k = -9; k <= 9; k++) b.ball(60 + hash(k) * 40, 1, k % 2 ? 0x6FA35C : 0x5E9450, -420 - hash(k + 3) * 40, SEA_Y + 6, k * 52, 1, 0.42, 1);
  scene.add(b.mesh()); }
{ const rr = rng(68); for (let k = -16; k <= 16; k++) { const h = house(6 + rr() * 4, 5 + rr() * 6, 7, { rand: rr, color: [0xF2E6CF, 0xE4572E, 0x9CC7D8, 0xF2C14E, 0xF6EFE2, 0xD9A45F][k & 3 + (k < 0 ? 2 : 0)] || 0xF2E6CF, roof: [0x5A5E6C, 0xB8383B, 0x3B4A9A][(k + 30) % 3] }); h.position.set(-345, SEA_Y + 1.0, k * 13 + rr() * 4); h.rotation.y = Math.PI / 2; scene.add(h); } }

// ───────────────────────── the carousel (it turns the whole time)
const CX = 17, CZ = -9.5, CR = 4.2;
const carTop = new THREE.Group(); carTop.position.set(CX, 0, CZ); scene.add(carTop);
{ const b = new GB(); b.cyl(CR + 0.3, CR + 0.4, 0.5, 20, 0xF6EFE2, 0, 0.25, 0); b.cyl(CR + 0.42, CR + 0.42, 0.18, 20, 0xE0342C, 0, 0.42, 0); b.cyl(0.36, 0.36, 5.4, 10, 0xF7C548, 0, 2.9, 0);
  for (let k = 0; k < 12; k++) b.add(new THREE.ConeGeometry(CR + 0.8, 2.0, 2, 1, false, k * Math.PI / 6, Math.PI / 6), k % 2 ? 0xF6EFE2 : 0xE0342C, M(0, 6.55, 0));
  b.cyl(CR + 0.8, CR + 0.8, 0.5, 24, 0xF7C548, 0, 5.3, 0); b.ball(0.45, 1, 0xF7C548, 0, 7.75, 0);
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; b.cyl(0.07, 0.07, 4.8, 5, 0xF7C548, Math.cos(a) * (CR - 0.2), 2.9, Math.sin(a) * (CR - 0.2)); }
  carTop.add(b.mesh()); }
const HORSES = []; { const hc = [0xF6EFE2, 0x3FA7E0, 0xE8508A, 0xF7C548, 0x4CC38A, 0x8A5CD6, 0xF6EFE2, 0xE0342C];
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + 0.2, b = new GB(), c = hc[k];
    b.box(1.25, 0.5, 0.36, c, 0, 0, 0); b.box(0.34, 0.6, 0.3, c, 0.6, 0.35, 0, 0, 0, -0.5); b.box(0.5, 0.26, 0.26, c, 0.85, 0.62, 0); b.box(0.18, 0.5, 0.06, 0x3F2A1D, 0.55, 0.45, 0, 0, 0, -0.3);
    for (const dx of [-0.45, 0.45]) for (const dz of [-0.12, 0.12]) b.box(0.12, 0.55, 0.12, c, dx, -0.45, dz, 0, 0, dx > 0 ? -0.5 : 0.5);
    b.cyl(0.05, 0.05, 3.4, 5, 0xF7C548, 0, 0.6, 0); b.box(0.5, 0.06, 0.42, 0xE0342C, -0.05, 0.27, 0);
    const m = b.mesh(); carTop.add(m); HORSES.push({ m, a, r: CR - 1.3, ph: k * 0.8 }); } }

// ───────────────────────── gulls
const GULLS = []; for (let i = 0; i < 7; i++) { const g = new THREE.Group(), body = new GB(), wl = new GB(), wr = new GB();
  body.box(0.7, 0.18, 0.2, 0xF6F6F6, 0, 0, 0); body.box(0.16, 0.06, 0.1, 0xF2B134, 0.42, 0, 0);
  wl.box(0.42, 0.05, 1.0, 0xEDEDED, 0, 0, 0.5); wl.box(0.3, 0.051, 0.25, 0x4A4E58, -0.02, 0, 0.92); wr.box(0.42, 0.05, 1.0, 0xEDEDED, 0, 0, -0.5); wr.box(0.3, 0.051, 0.25, 0x4A4E58, -0.02, 0, -0.92);
  const L = wl.mesh(), Rw = wr.mesh(); g.add(body.mesh(), L, Rw); scene.add(g); GULLS.push({ g, L, Rw, cx: -6 + R() * 26, cz: -6 + R() * 10, r: 9 + R() * 12, y: 9 + R() * 7, w: (0.18 + R() * 0.14) * (R() < 0.5 ? 1 : -1), ph: R() * 6.28 }); }

// ───────────────────────── the fortune machine (front faces -x) and its awning; the sign flips to MARKET CALL at the turn
const FX = 5.0;
function signTex(lines, bg, fg) { const cv = document.createElement('canvas'); cv.width = 640; cv.height = 200; const g = cv.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 640, 200); g.strokeStyle = '#F7C548'; g.lineWidth = 12; g.strokeRect(10, 10, 620, 180);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = "900 74px 'Fraunces', serif"; g.fillText(lines, 320, 106, 560);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
let SIGN_A = null, SIGN_B = null;
const signM = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.6), signM); sign.position.set(FX - 0.78, 3.15, 0); sign.rotation.y = -Math.PI / 2; scene.add(sign);
{ const b = new GB(), red = 0x8E2A3A, gold = 0xE2B24A, wood = 0x5A2E24;
  b.box(1.3, 1.2, 1.6, red, FX, 0.6, 0); b.box(1.36, 0.12, 1.66, gold, FX, 1.22, 0); b.box(1.36, 0.1, 1.66, gold, FX, 0.06, 0);
  b.box(0.06, 0.16, 0.5, 0x1A1014, FX - 0.66, 1.0, 0);                                   // the card slot
  b.box(0.06, 0.5, 0.9, gold, FX - 0.66, 0.55, 0); b.box(0.065, 0.38, 0.78, red, FX - 0.66, 0.55, 0);
  for (const z of [-0.72, 0.72]) b.box(0.12, 1.4, 0.12, gold, FX - 0.6, 1.95, z); for (const z of [-0.72, 0.72]) b.box(0.12, 1.4, 0.12, gold, FX + 0.6, 1.95, z);
  b.box(1.34, 0.12, 1.6, gold, FX, 2.66, 0); b.box(1.2, 0.08, 1.5, wood, FX, 1.3, 0);
  b.cyl(0.18, 0.24, 0.25, 8, gold, FX, 1.45, 0);                                          // the stand of the crystal ball
  b.box(1.5, 0.9, 1.9, red, FX, 3.15, 0); b.box(1.56, 0.12, 1.96, gold, FX, 3.62, 0); b.dome(0.55, gold, FX, 3.68, 0); b.ball(0.16, 1, gold, FX, 4.3, 0);
  // the awning over the machine and the queue's front
  scene.add(b.mesh()); }
const glassM = new THREE.MeshLambertMaterial({ color: 0xBFE6FF, transparent: true, opacity: 0.22, depthWrite: false });
const glass = new THREE.Mesh(new THREE.BoxGeometry(1.14, 1.28, 1.38), glassM); glass.position.set(FX, 1.98, 0); scene.add(glass);
const ballM = new THREE.MeshBasicMaterial({ color: 0xB07CFF, toneMapped: false });
const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.36, 2), ballM); ball.position.set(FX, 1.86, 0); scene.add(ball);
const ballGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(200,150,255,0.95)', 'rgba(200,150,255,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); ballGlow.position.copy(ball.position); ballGlow.scale.setScalar(2.2); scene.add(ballGlow);
// little bulbs round the sign (they chase)
const SB = []; { for (let k = 0; k < 14; k++) { const u = k / 13, m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07, 0), new THREE.MeshBasicMaterial({ color: 0xFFE6A8, toneMapped: false })); m.position.set(FX - 0.79, 2.78 + (k < 7 ? 0 : 0.76), -1.0 + (k % 7) / 6 * 2.0); scene.add(m); SB.push(m); } }
// the chart board behind the machine: rises at the turn. 12 candles, z from -1.9 to 1.9
const BX = FX + 2.7, BY = 5.6, NCN = 12, GREEN = new THREE.Color(0x2FD27F), RED = new THREE.Color(0xFF5A4E), FLAT = new THREE.Color(0xC9CFDA);
const board = new THREE.Group(); scene.add(board);
{ const b = new GB(); b.box(0.22, 2.9, 4.6, 0x141826, BX, BY, 0); for (const z of [-2.35, 2.35]) b.box(0.26, 3.06, 0.14, 0x3A4156, BX, BY, z); for (const y of [BY - 1.5, BY + 1.5]) b.box(0.26, 0.14, 4.8, 0x3A4156, BX, y, 0);
  for (const z of [-2.0, 2.0]) b.cyl(0.09, 0.12, BY - 1.4, 6, 0x5A5F66, BX + 0.12, (BY - 1.4) / 2, z); b.box(0.05, 0.03, 4.3, 0x3A4156, BX - 0.12, BY, 0);
  const m = b.mesh(); m.castShadow = false; board.add(m); }
const CANDLES = []; for (let i = 0; i < NCN; i++) { const mat = new THREE.MeshBasicMaterial({ color: 0x2FD27F, toneMapped: false }); const body = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1, 0.22), mat), wick = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1, 0.05), mat); body.position.set(BX - 0.17, BY, -1.98 + i * 0.36); wick.position.copy(body.position); board.add(body, wick); CANDLES.push({ body, wick, mat }); }
// the candles: a wiggle after the turn; then flat for the call; then straight up (Up, called it); then reset and straight down (Down, called it)
const WIG = [0, 0.12, -0.05, 0.2, 0.1, 0.28, 0.16, 0.05, 0.22, 0.1, -0.04, 0.12];
function candleAt(i, t) {   // returns [v0, v1, kind] or null; v in board units around BY, kind 1 green, -1 red, 0 flat
  const st = T.same2 + 0.35 + i * 0.07;
  if (t < st) return null;
  if (t < T.big) { const v0 = i ? WIG[i - 1] : 0, v1 = WIG[i]; return [v0 - 0.3, v1 - 0.3, v1 >= v0 ? 1 : -1]; }
  if (t < T.up8) { const k = Math.min(NCN, Math.floor((t - T.big) / 0.06)); return i < 6 && i <= k ? [-0.02, 0.02, 0] : null; }
  if (t < T.down8) { const n = Math.floor(c01((t - T.up8) / 0.75) * 6.999); if (i < 6) return [-0.02, 0.02, 0]; const j = i - 6; return j <= n ? [j * 0.22, (j + 1) * 0.22, 1] : null; }
  { const n = Math.floor(c01((t - T.down8) / 0.75) * 6.999); if (i < 6) return [-0.02, 0.02, 0]; const j = i - 6; return j <= n ? [-j * 0.22, -(j + 1) * 0.22, -1] : null; }
}

// ───────────────────────── people: you, your friend, the queue (it grows to 39 on "39")
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const YOU_P = [FX - 1.55, 0, 0.62], FR_P = [FX - 2.05, 0, -0.78];
const youM = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }); youM.material = YOU_MAT; youM.position.set(...YOU_P); scene.add(youM);
const frM = person({ robe: 0x2FA39A, skin: SKIN[1], hair: 0x3A2618 }); frM.position.set(...FR_P); frM.rotation.y = -0.55; scene.add(frM);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false })); youRing.position.set(YOU_P[0], 0.04, YOU_P[2]); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 14, 1.3); youLight.position.set(YOU_P[0] - 0.5, 3.4, YOU_P[2] + 0.6); scene.add(youLight);
const QN = 39, Q0 = 7;                       // 7 wait in line from the start; 32 more join on "39"
const QUEUE = []; { const rr = rng(3968);
  for (let i = 0; i < QN; i++) { const x = FX - 3.35 - i * 1.12, z = (rr() - 0.5) * 0.42 + (i > 22 ? 0.2 * Math.sin(i * 0.9) : 0);
    const m = person({ robe: TOPS[Math.floor(rr() * TOPS.length)], skin: SKIN[Math.floor(rr() * SKIN.length)], short: rr() < 0.6 ? HAIR[Math.floor(rr() * HAIR.length)] : undefined, hair: rr() < 0.4 ? HAIR[Math.floor(rr() * HAIR.length)] : undefined, s: 0.92 + rr() * 0.12 });
    m.position.set(x, 0, z); m.rotation.y = (rr() - 0.5) * 0.3; scene.add(m);
    QUEUE.push({ m, x, z, tin: i < Q0 ? -10 : T.n39 + 0.05 + (i - Q0) * 0.028, ph: rr() * 6.28 }); } }
// walkers along the pier
const WALK = []; { const rr = rng(77); for (let i = 0; i < 9; i++) { const m = person({ robe: TOPS[Math.floor(rr() * TOPS.length)], skin: SKIN[Math.floor(rr() * SKIN.length)], short: HAIR[Math.floor(rr() * HAIR.length)], s: 0.92 + rr() * 0.12 }); scene.add(m);
  WALK.push({ m, z: (i % 2 ? PZ1 - 3.5 - rr() * 2.5 : PZ0 + 5.5 + rr() * 3), x0: PX0 + 8 + rr() * 90, v: (0.9 + rr() * 0.5) * (i % 2 ? 1 : -1), ph: rr() * 6 }); } }

// ───────────────────────── cards: one texture for the horoscope card, one for the sealed reading, one for "you in the card"
function cardTex(kind, tint = '#F7A600') {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 340; const g = cv.getContext('2d');
  const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  if (kind === 'env') {
    g.fillStyle = '#F3E6C8'; rr(6, 60, 244, 220, 18); g.fill(); g.strokeStyle = '#B9935A'; g.lineWidth = 6; g.stroke();
    g.beginPath(); g.moveTo(10, 66); g.lineTo(128, 180); g.lineTo(246, 66); g.strokeStyle = '#B9935A'; g.lineWidth = 6; g.stroke();
    g.fillStyle = '#B8383B'; g.beginPath(); g.arc(128, 180, 30, 0, 6.29); g.fill(); g.fillStyle = '#F7C548'; g.font = "900 34px 'Fraunces', serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('★', 128, 182);
  } else {
    g.fillStyle = '#FFFDF5'; rr(8, 8, 240, 324, 22); g.fill(); g.strokeStyle = '#7A4FA0'; g.lineWidth = 8; g.stroke();
    g.fillStyle = '#7A4FA0'; rr(8, 8, 240, 74, 22); g.fill(); g.fillRect(8, 50, 240, 32);
    g.fillStyle = '#F7C548'; g.font = "900 46px 'Fraunces', serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('★ ☾ ★', 128, 48);
    if (kind === 'card') { g.fillStyle = '#C9C2D8'; for (let k = 0; k < 6; k++) { g.fillRect(34, 112 + k * 34, k % 3 === 2 ? 130 : 188, 14); } g.fillStyle = '#7A4FA0'; g.fillRect(34, 112 + 2 * 34 - 2, 188, 18); }
    else { g.fillStyle = tint; g.beginPath(); g.arc(128, 150, 34, 0, 6.29); g.fill(); g.beginPath(); g.moveTo(78, 290); g.quadraticCurveTo(128, 170, 178, 290); g.closePath(); g.fill(); }
  }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
let TX = null;                                  // made once the fonts are in
const cardSprite = () => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, opacity: 0 })); sp.scale.set(0.82, 1.09, 1); sp.renderOrder = 5; scene.add(sp); return sp; };
const QCARD = QUEUE.map(() => cardSprite()), YOU_CARD = cardSprite(), FR_CARD = cardSprite(), SLOT_CARD = cardSprite();
const FLY = QUEUE.slice(0, Q0).map((q, i) => ({ i, t0: T.beat2 - 0.05 + i * 0.12, d: 0.55 }));    // beat2: the machine shoots a card to each of the 7 in line

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame the target sits)
const CAM = [
  { t: 0, tg: [2.2, 1.2, -0.2], d: 19.5, az: -55, el: 27, dn: 5 },                                    // frame 0: the carousel, the machine, you, your friend, the line
  { t: 1.2, tg: [2.0, 1.2, -0.2], d: 16.4, az: -50, el: 25, dn: 5, mv: 1 },                            // pushing in while your card lands
  { t: 1.55, tg: [1.6, 1.2, -0.2], d: 16.8, az: -52, el: 25, dn: 5.5 },                                // beat2: the cards fly down the line
  { t: T.sounds + 0.75, tg: [3.1, 1.5, -0.1], d: 9.2, az: 26, el: 11, dn: 6.5, mv: 1 },                // "which sounds more like you?": round to the front of you and your friend, both "so me"
  { t: T.same2 - 0.25, tg: [3.1, 1.5, -0.1], d: 8.6, az: 6, el: 11, dn: 6.5 },
  { t: T.same2 + 0.75, tg: [FX + 0.9, 3.9, 0.3], d: 14.5, az: -78, el: 9, dn: 2.5, mv: 1 },             // the turn: the sign flips, the board rises
  { t: T.why - 0.1, tg: [FX + 1.1, 4.0, 0.2], d: 13.6, az: -86, el: 9, dn: 2.5 },
  { t: T.why + 1.0, tg: [-4, 0.5, 0], d: 36, az: -62, el: 50, dn: 4, mv: 1 },                          // "here's why": up over the pier
  { t: T.n39 + 0.15, tg: [-7, 0.5, 0], d: 42, az: -60, el: 54, dn: 4, mv: 1 },
  { t: T.n39 + 1.25, tg: [-17, 0.5, 0], d: 66, az: -57, el: 54, dn: 3.5, mv: 1 },                      // "39": the whole line
  { t: T.b5 - 0.15, tg: [-16, 0.5, 0], d: 62, az: -55, el: 51, dn: 3.5 },
  { t: T.same5 + 0.55, tg: [-6, 2.0, 0], d: 17, az: -118, el: 13, dn: 3.5, mv: 1 },                     // "the same one": down along the line, card after card
  { t: T.book + 0.3, tg: [-7.5, 2.0, 0], d: 17.5, az: -124, el: 14, dn: 3.5 },
  { t: T.n43, tg: [-6, 1.6, 0], d: 21, az: -132, el: 17, dn: 8.5, mv: 1 },                              // "4.3 out of 5": the stars over the line
  { t: T.b7 - 0.25, tg: [-5, 1.6, 0], d: 21.5, az: -136, el: 17, dn: 8.5 },
  { t: T.read + 0.55, tg: [FX + 0.2, 2.3, 0], d: 11, az: -104, el: 9, dn: 7.5, mv: 1 },                 // "now read a trading call": the machine prints one
  { t: T.coming + 0.1, tg: [FX + 0.6, 2.6, 0], d: 11.5, az: -100, el: 9, dn: 7 },
  { t: T.up8 + 0.3, tg: [BX, BY + 0.1, 0], d: 10.5, az: -90, el: 8, dn: -1.5, mv: 1 },                  // rehook: the board, close
  { t: T.called2 + 0.4, tg: [BX, BY + 0.1, 0], d: 10.0, az: -92, el: 8, dn: -1.5 },
  { t: T.b9 + 0.75, tg: [1.5, 1.6, 0], d: 25, az: -52, el: 15, dn: 7, mv: 1 },                          // "when a call can be wrong": the pier at sunset
  { t: T.b10 + 0.4, tg: [1.5, 1.4, 0], d: 26, az: -46, el: 17, dn: 9.5 },
  { t: T.b11 + 0.2, tg: [1.0, 1.3, 0], d: 27, az: -42, el: 19, dn: 9.5, mv: 1 },
  { t: T.b12 - 1.1, tg: [0.5, 1.3, 0], d: 27, az: -40, el: 19, dn: 9.5 },
  { t: T.one1 + 0.9, tg: [-8, 1.4, 0], d: 23, az: -112, el: 20, dn: 4, mv: 1 },                         // "one reading fit 39": the line, every card the same
  { t: T.b13 - 0.7, tg: [-6, 1.4, 0], d: 22, az: -116, el: 19, dn: 4 },
  { t: T.b13 + 0.9, tg: [0.5, 1.5, 0], d: 12, az: -40, el: 14, dn: 5, mv: 2 },                         // round the front of the line, inside the rail (the lamps stand on it)
  { t: T.b13 + 2.2, tg: [3.1, 1.6, -0.1], d: 10.2, az: 30, el: 10, dn: 5.5, mv: 3 },                    // dusk: you and your friend from the front, your cards above you
  { t: DUR + 0.4, tg: [3.1, 1.6, -0.1], d: 9.2, az: 26, el: 10, dn: 5.5 },
];
if (QP.get('cam')) { const v = QP.get('cam').split(',').map(Number); CAM.length = 0; CAM.push({ t: 0, tg: v.slice(0, 3), d: v[3], az: v[4], el: v[5], dn: v[6] }, { t: 999, tg: v.slice(0, 3), d: v[3], az: v[4], el: v[5], dn: v[6] }); }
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
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
.hc{width:150px;box-sizing:border-box;padding:0 0 12px;text-align:center;background:#FFFDF5;border:5px solid #7A4FA0;border-radius:16px;box-shadow:0 10px 26px rgba(5,7,20,.45);overflow:hidden;}
.hc .h{background:#7A4FA0;color:#F7C548;font:900 22px/1 'Inter',sans-serif;letter-spacing:.14em;padding:10px 0 8px;}
.hc .ln{overflow:hidden;} .hc i{display:block;height:9px;margin:11px 16px 0;border-radius:5px;background:#C9C2D8;} .hc i.s{width:60%;} .hc i.k{background:#7A4FA0;}
.hc.fr{border-color:#2FA39A;} .hc.fr .h{background:#2FA39A;color:#fff;}
.hc .me{position:relative;height:0;margin:0 auto;width:80px;overflow:hidden;} .hc .me u{position:absolute;left:24px;top:8px;width:32px;height:32px;border-radius:50%;background:#F7A600;} .hc .me s{position:absolute;left:12px;top:42px;width:56px;height:44px;border-radius:28px 28px 6px 6px;background:#F7A600;}
.hc.fr .me u,.hc.fr .me s{background:#2FA39A;}
.bub{box-sizing:border-box;text-align:center;font:800 42px/1 'Figtree',sans-serif;color:#1C1300;background:#fff;border:4px solid #F7A600;padding:12px 18px 10px;border-radius:18px;box-shadow:0 10px 24px rgba(5,7,20,.35);}
.bub::after{content:'';position:absolute;left:50%;bottom:-13px;margin-left:-11px;border:11px solid transparent;border-bottom:0;border-top:14px solid #F7A600;}
.bub.fr{border-color:#2FA39A;} .bub.fr::after{border-top-color:#2FA39A;}
.bub b{color:#2FA36A;margin-left:6px;}
.rd{width:820px;box-sizing:border-box;padding:0 0 30px;text-align:center;background:#FFFDF5;border:6px solid #7A4FA0;border-radius:30px;box-shadow:0 20px 60px rgba(5,7,20,.55);white-space:normal;}
.rd .h{border-radius:22px 22px 0 0;background:#7A4FA0;color:#F7C548;font:800 24px/1 'Inter',sans-serif;letter-spacing:.3em;text-transform:uppercase;padding:20px 0 17px;}
.rd .q{margin:28px 44px 0;font:700 50px/1.22 'Fraunces',serif;color:#2A1E3A;}
.rd .q em{font-style:normal;background:#F7E3A0;padding:0 6px;border-radius:8px;}
.rd .l{display:block;height:14px;margin:20px 60px 0;border-radius:7px;background:#E2DCEC;} .rd .l.s{margin-right:250px;}
.rd .x{position:absolute;right:-18px;top:-44px;font:900 64px/1 'JBM',monospace;color:#fff;background:#E0342C;padding:16px 22px 12px;border-radius:22px;transform:rotate(9deg);box-shadow:0 10px 30px rgba(5,7,20,.5);letter-spacing:-2px;}
.rd .x small{display:block;font:800 19px/1 'Inter',sans-serif;letter-spacing:.14em;margin-top:6px;}
.rd .src{margin:24px 40px 0;font:700 25px/1.25 'Figtree',sans-serif;color:#7A4FA0;}
.stars{width:820px;box-sizing:border-box;padding:28px 0 26px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.stars .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#FFD27A;}
.stars .row{margin-top:20px;line-height:0;}
.stars .st{display:inline-block;position:relative;width:96px;height:92px;margin:0 7px;}
.stars .st::before,.stars .st i{position:absolute;left:0;top:0;width:96px;height:92px;clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%);}
.stars .st::before{content:'';background:rgba(255,255,255,.14);}
.stars .st i{display:block;background:#F7A600;width:0;}
.stars .v{margin-top:22px;font:800 92px/1 'JBM',monospace;color:#FFC84A;letter-spacing:-3px;text-shadow:0 0 30px rgba(247,166,0,.5);}
.stars .v small{font:700 40px/1 'Figtree',sans-serif;color:#fff;letter-spacing:0;margin-left:10px;}
.stars .src{margin-top:14px;font:500 20px/1 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.66);}
.cc{width:700px;box-sizing:border-box;padding:0 0 26px;text-align:center;background:#12131C;border:5px solid #F7A600;border-radius:30px;box-shadow:0 20px 60px rgba(5,7,20,.55);overflow:hidden;}
.cc .h{background:#F7A600;color:#1C1300;font:800 24px/1 'Inter',sans-serif;letter-spacing:.3em;padding:18px 0 15px;}
.cc .m{display:grid;margin-top:26px;font:900 66px/1.05 'Fraunces',serif;color:#fff;}
.cc .m span{grid-area:1/1;}
.cc .m s{text-decoration-color:#FF5A4E;text-decoration-thickness:6px;}
.cc .f{margin-top:18px;font:800 30px/1 'Figtree',sans-serif;letter-spacing:.06em;color:rgba(255,255,255,.7);}
.cc .f b{color:#2FD27F;} .cc .f u{text-decoration:none;color:#FF5A4E;}
.stamp{font:900 54px/1 'Figtree',sans-serif;letter-spacing:.04em;color:#2FD27F;border:7px solid #2FD27F;padding:14px 26px 10px;border-radius:20px;background:rgba(8,10,26,.72);transform:rotate(-8deg);box-shadow:0 0 30px rgba(47,210,127,.5);}
.stamp.rd2{color:#FF6B5B;border-color:#FF6B5B;box-shadow:0 0 30px rgba(255,90,78,.5);}
.calls{width:840px;box-sizing:border-box;padding:26px 0 24px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.calls .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#FFD27A;}
.calls .t b{font:800 30px/1 'JBM',monospace;letter-spacing:0;color:#fff;margin:0 4px;vertical-align:-2px;}
.calls .g{display:grid;grid-template-columns:repeat(10,52px);gap:9px;justify-content:center;margin-top:20px;}
.calls .g i{display:block;width:52px;height:40px;border-radius:9px;box-sizing:border-box;border:2.5px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);font:900 26px/34px 'Figtree',sans-serif;font-style:normal;color:#06281A;}
.calls .g i.y{background:#2FD27F;border-color:#2FD27F;} .calls .g i.y::before{content:'✓';}
.calls .g i.n{background:#FF5A4E;border-color:#FF5A4E;color:#3A0A06;} .calls .g i.n::before{content:'✕';}
.calls .f{margin-top:20px;font:700 34px/1.2 'Figtree',sans-serif;color:#fff;}
.calls .f b{font:800 64px/1 'JBM',monospace;color:#FFC84A;margin:0 8px;vertical-align:-8px;}
.calls .bar{position:relative;margin:18px auto 0;width:640px;height:22px;border-radius:11px;background:#FF5A4E;overflow:visible;}
.calls .bar i{position:absolute;left:0;top:0;height:22px;border-radius:11px 0 0 11px;background:#2FD27F;}
.calls .bar u{position:absolute;left:50%;top:-12px;width:4px;height:46px;margin-left:-2px;background:#fff;}
.calls .bar em{position:absolute;left:50%;top:38px;transform:translateX(-50%);font:700 20px/1 'Inter',sans-serif;font-style:normal;letter-spacing:.2em;color:#fff;}
.calls .src{margin-top:40px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);}
.hit{width:900px;box-sizing:border-box;padding:24px 0 24px;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.hit .rw{display:flex;align-items:center;justify-content:center;gap:20px;font:800 42px/1 'Figtree',sans-serif;color:#fff;}
.hit .rw + .rw{margin-top:22px;}
.hit .one{font:800 58px/1 'JBM',monospace;color:#FFC84A;}
.hit .ar{color:rgba(255,255,255,.6);}
.hit .ppl{display:grid;grid-template-columns:repeat(13,20px);gap:6px;}
.hit .ppl i{display:block;width:20px;height:20px;border-radius:50%;background:rgba(255,255,255,.18);}
.hit .ppl i.on{background:#3BE08E;}
.hit .ch{display:inline-block;width:112px;height:76px;border-radius:12px;background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.25);position:relative;}
.hit .ch svg{position:absolute;left:12px;top:12px;width:88px;height:52px;}
.hit .ch b{position:absolute;right:-10px;top:-14px;width:34px;height:34px;border-radius:50%;background:#2FD27F;color:#06281A;font:900 24px/34px 'Figtree',sans-serif;text-align:center;opacity:0;}
` }));
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }      // screen positions are written as if there were no banner
const YMIN = SH ? 700 : 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);   // a label pinned to a point in the world (never under the banner or the captions)
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));
const JOINS = [8, 16, 24, 32, 40];              // render segments are 8 s long: no caption may change right on a join
const chunks = [];
{
  let clause = []; let si = 0;
  const flush = () => { const n = clause.length; if (!n) return; const k = Math.ceil(n / 3); let i = 0; for (let c = 0; c < k; c++) { const size = Math.ceil((n - i) / (k - c)); chunks.push({ ws: clause.slice(i, i + size) }); i += size; } clause = []; };
  for (const w of TIM.words) { if (w.si !== si) { flush(); si = w.si; } clause.push(w); if (/[.,?!:]$/.test(w.t)) flush(); }
  flush();
  chunks.forEach(c => { c.s = c.ws[0].s - 0.12; c.e = c.ws[c.ws.length - 1].e; for (const J of JOINS) if (Math.abs(c.s - J) < 0.1) c.s = J - 0.17; });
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
const chip = mk('chip', ''), chipA = mk('chip am', 'same pick · when you trade');
const youTag = mk('tag am', 'you'), frTag = mk('tag', 'your friend');
const hcY = mk('hc', '<div class="h">LEO</div><i></i><i></i><i class="k"></i><i class="s"></i>'), hcF = mk('hc fr', '<div class="h">PISCES</div><i></i><i></i><i class="k"></i><i class="s"></i>');
const hcY2 = mk('hc', '<div class="h">LEO</div><div class="ln"><i></i><i></i><i class="k"></i><i class="s"></i></div><div class="me"><u></u><s></s></div>'), hcF2 = mk('hc fr', '<div class="h">PISCES</div><div class="ln"><i></i><i></i><i class="k"></i><i class="s"></i></div><div class="me"><u></u><s></s></div>');
const hcY2l = hcY2.querySelector('.ln'), hcY2m = hcY2.querySelector('.me'), hcF2l = hcF2.querySelector('.ln'), hcF2m = hcF2.querySelector('.me');
const bubY = mk('bub', 'so me<b>✓</b>'), bubF = mk('bub fr', 'so me<b>✓</b>');
const n39Tag = mk('tag am lg', '<b>39</b> students'), envTag = mk('tag lg', 'a <b>personal</b> reading, each');
const rdEl = mk('rd', '<div class="h">your personal reading</div><div class="q">“You have a great need for other people to <em>like and admire</em> you.”</div><span class="l"></span><span class="l s"></span><div class="src">put together from a newsstand astrology book</div><div class="x">×39<small>same text</small></div>');
const rdX = rdEl.querySelector('.x'), rdSrc = rdEl.querySelector('.src');
const starsEl = mk('stars', '<div class="t">how well it described them</div><div class="row">' + '<span class="st"><i></i></span>'.repeat(5) + '</div><div class="v">4.3<small>out of 5</small></div><div class="src">39 students · one reading · average of their ratings</div>');
const starI = [...starsEl.querySelectorAll('.st i')], starV = starsEl.querySelector('.v');
const ccEl = mk('cc', '<div class="h">MARKET CALL</div><div class="m"><span class="a">BIG MOVE<br>COMING</span><span class="b" style="opacity:0"><s>BIG MOVE COMING</s><br>UP 10% BY FRIDAY</span></div><div class="f"><b>▲ up</b> &nbsp;or&nbsp; <u>▼ down</u></div>');
const ccA = ccEl.querySelector('.a'), ccB = ccEl.querySelector('.b'), ccF = ccEl.querySelector('.f');
const stUp = mk('stamp', 'CALLED IT ✓'), stDn = mk('stamp rd2', 'CALLED IT ✓');
const rehookChip = mk('chip am', 'it fits either way');
// 100 calls, 48 right: a fixed order (the right ones fall where they fall)
const CALLS = (() => { const rr = rng(4848), a = []; for (let i = 0; i < 100; i++) a.push(i < 48 ? 1 : 0); for (let i = 99; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
const callsEl = mk('calls', '<div class="t"><b>68</b> market forecasters · <b>6,627</b> calls · every <b>100</b></div><div class="g">' + '<i></i>'.repeat(100) + '</div><div class="f" style="opacity:0">right <b>48%</b> of the time</div><div class="bar" style="opacity:0"><i></i><u></u><em>HALF</em></div><div class="src" style="opacity:0">calls on the S&amp;P 500, 1998–2012 · Bailey, Borwein, Salehipour &amp; López de Prado</div>');
const cI = [...callsEl.querySelectorAll('.g i')], cF = callsEl.querySelector('.f'), cBar = callsEl.querySelector('.bar'), cBarI = cBar.querySelector('i'), cSrc = callsEl.querySelector('.src');
const CALL_T = CALLS.map((_, i) => T.n68 + 0.25 + i * 0.026);
const miniSvg = d => `<svg width="76" height="46" viewBox="0 0 76 46"><polyline points="${d}" fill="none" stroke="#FFC84A" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
const hitEl = mk('hit', '<div class="rw r1"><span class="one">1</span>reading<span class="ar">→</span><span class="ppl">' + '<i></i>'.repeat(39) + '</span></div><div class="rw r2"><span class="one">1</span>call<span class="ar">→</span><span class="ch">' + miniSvg('2,40 26,30 50,16 74,4') + '<b>✓</b></span><span class="ch">' + miniSvg('2,6 26,16 50,30 74,42') + '<b>✓</b></span><span class="ch">' + miniSvg('2,24 20,14 38,32 56,12 74,24') + '<b>✓</b></span></div>');
const hitP = [...hitEl.querySelectorAll('.ppl i')], hitR2 = hitEl.querySelector('.r2'), hitB = [...hitEl.querySelectorAll('.ch b')];
const youCardTag = mk('tag am', 'your card');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Forer, 1949: 39 students, one reading for all, rated 4.26 of 5 (0–5). Bailey et al.: 68 forecasters,\n6,627 calls on the S&P 500, 48% right. "Big move coming" is our example. Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  // you and your friend, your two horoscope cards, both "so me"
  putW(youTag, proj(YOU_P[0], 2.25, YOU_P[2]), win(t, -1, T.same2 - 0.1, 0.01, 0.2), 1);
  putW(frTag, proj(FR_P[0], 2.2, FR_P[2]), win(t, -1, T.sounds - 0.05, 0.01, 0.2), 1);
  { const o = win(t, -1, T.same2 - 0.15, 0.01, 0.2); { const p = proj(YOU_P[0] + 0.1, 3.75, YOU_P[2] + 0.35); putW(hcY, [p[0] + 130 * (1 - seg(t, T.sounds - 0.2, T.sounds + 0.3)), p[1], p[2]], o, 0.92 + 0.08 * back(seg(t, 0.25, 0.6)), 760); } putW(hcF, proj(FR_P[0], 3.45, FR_P[2] - 0.35), o, 1, 760); }
  putW(bubY, proj(YOU_P[0] + 0.1, 2.55, YOU_P[2] + 0.4), win(t, T.sounds, T.same2 - 0.15, 0.12, 0.2), pop(t, T.sounds), 900);
  putW(bubF, proj(FR_P[0], 2.5, FR_P[2] - 0.4), win(t, T.like1, T.same2 - 0.15, 0.12, 0.2), pop(t, T.like1), 900);
  put(chipA, W / 2, 472, win(t, T.same2 + 0.1, T.why + 0.1, 0.2, 0.2), pop(t, T.same2 + 0.1));
  // chips: one line that says where we are
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.psych, T.n39 - 0.1, 'a psychology class · 1948'], [T.personal, T.same5 - 0.15, 'a personal reading · for each'], [T.b9 + 0.25, T.b10 - 0.15, 'a call that can be wrong'], [T.b12 + 0.1, T.b13 - 0.2, 'same reading · same call']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  // the class: 39 in line, a sealed reading each
  { const q = QUEUE[QN - 1]; putW(n39Tag, proj(q.x - 0.4, 2.6, q.z), win(t, T.n39 + 0.75, T.b5 - 0.1, 0.2, 0.2), pop(t, T.n39 + 0.75)); }
  // the reading they all got
  { const o = win(t, T.same5 + 0.05, T.b6 - 0.05, 0.22, 0.25); rdX.style.opacity = seg(t, T.same5 + 0.35, T.same5 + 0.5).toFixed(2); rdX.style.transform = `rotate(9deg) scale(${(t < T.same5 + 0.35 ? 1.5 : 1 + 0.5 * (1 - back(seg(t, T.same5 + 0.35, T.same5 + 0.62)))).toFixed(3)})`;
    rdSrc.style.opacity = seg(t, T.astro, T.astro + 0.3).toFixed(2); put(rdEl, W / 2, 900, o, pop(t, T.same5 + 0.05)); }
  // 4.3 out of 5
  { const o = win(t, T.rated, T.b7 - 0.1, 0.22, 0.25), f = c01((t - T.n43) / 0.85) * 4.26; starI.forEach((e, i) => { e.style.width = (96 * c01(f - i)).toFixed(1) + 'px'; }); starV.style.opacity = seg(t, T.n43 + 0.1, T.n43 + 0.35).toFixed(2);
    put(starsEl, W / 2, 830, o, pop(t, T.rated)); }
  // the market call: big move coming; then a call that can be wrong
  { const o = Math.max(win(t, T.big - 0.05, T.rehook + 0.15, 0.2, 0.25), win(t, T.call9 - 0.1, T.b10 - 0.1, 0.2, 0.25)), sw = seg(t, T.call9, T.call9 + 0.3);
    ccA.style.opacity = (1 - sw).toFixed(2); ccB.style.opacity = sw.toFixed(2); ccF.innerHTML = sw > 0.5 ? '<b>✓</b> &nbsp;or&nbsp; <u>✕</u> &nbsp;— by Friday' : '<b>▲ up</b> &nbsp;or&nbsp; <u>▼ down</u>';
    put(ccEl, W / 2, t < T.rehook + 0.5 ? 760 : 820, o, pop(t, t < T.rehook + 0.5 ? T.big - 0.05 : T.call9 - 0.1)); }
  // rehook: CALLED IT, both ways
  put(stUp, W / 2 - 60, 640, win(t, T.called1, T.down8 - 0.08, 0.1, 0.12), pop(t, T.called1, 0.24) * 1.04);
  put(stDn, W / 2 + 60, 640, win(t, T.called2, T.b9 + 0.25, 0.1, 0.2), pop(t, T.called2, 0.24) * 1.04);
  put(rehookChip, W / 2, 412, win(t, T.up8 + 0.2, T.b9 + 0.1, 0.18, 0.2), pop(t, T.up8 + 0.2));
  // 68 forecasters: every 100 calls, 48 right
  { const o = win(t, T.study, T.b12 - 0.05, 0.22, 0.25); cI.forEach((e, i) => setCls(e, t < CALL_T[i] ? '' : CALLS[i] ? 'y' : 'n'));
    cF.style.opacity = seg(t, T.n48, T.n48 + 0.3).toFixed(2); cBar.style.opacity = seg(t, T.n48 + 0.2, T.n48 + 0.5).toFixed(2); cBarI.style.width = (640 * 0.48 * eo(seg(t, T.n48 + 0.25, T.n48 + 0.9))).toFixed(1) + 'px';
    cSrc.style.opacity = seg(t, T.n48 + 0.7, T.n48 + 1.0).toFixed(2); put(callsEl, W / 2, 920, o, pop(t, T.study)); }
  // one reading, 39 students; one call, every chart
  { const o = win(t, T.one1 - 0.05, T.b13 - 0.1, 0.22, 0.25); hitP.forEach((e, i) => setCls(e, t >= T.n39b + i * 0.018 ? 'on' : '')); hitR2.style.opacity = seg(t, T.one2 - 0.05, T.one2 + 0.2).toFixed(2);
    hitB.forEach((e, i) => { const a = T.every - 0.05 + i * 0.17; e.style.opacity = seg(t, a, a + 0.12).toFixed(2); e.style.transform = `scale(${pop(t, a, 0.25).toFixed(3)})`; });
    put(hitEl, W / 2, 760, o, pop(t, T.one1 - 0.05)); }
  // dusk: your card shows you, your friend's shows your friend
  { const o = seg(t, T.b13 + 0.9, T.b13 + 1.3), m1 = seg(t, T.yourself, T.yourself + 0.35), m2 = seg(t, T.yourself + 0.25, T.yourself + 0.6);
    hcY2l.style.opacity = (1 - m1).toFixed(2); hcY2l.style.height = (66 * (1 - m1)).toFixed(1) + 'px'; hcY2m.style.height = (92 * m1).toFixed(1) + 'px';
    hcF2l.style.opacity = (1 - m2).toFixed(2); hcF2l.style.height = (66 * (1 - m2)).toFixed(1) + 'px'; hcF2m.style.height = (92 * m2).toFixed(1) + 'px';
    { const p1 = proj(YOU_P[0] + 0.1, HEAD + 0.9, YOU_P[2] + 0.1), p2 = proj(FR_P[0], HEAD + 0.8, FR_P[2]), mx = (p1[0] + p2[0]) / 2; putW(hcY2, [Math.min(p1[0], mx - 100), p1[1], p1[2]], o, 1.22 * (1 + 0.1 * win(t, T.yourself, T.yourself + 0.3, 0.1, 0.2)), 1010); putW(hcF2, [Math.max(p2[0], mx + 100), p2[1], p2[2]], o, 1.1, 1010); } }
  
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 560, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
const HEAD = 2.55;
function cardOf(i, t) {          // which card the i-th in line holds at t: null, 'env' or 'card'
  if (i < Q0) { if (t >= FLY[i].t0 + FLY[i].d) return t >= T.personal + 0.02 * i && t < T.same5 + 0.02 * i ? 'env' : 'card'; return null; }
  const te = T.personal + 0.02 * i, tc = T.same5 + 0.02 * i;
  if (t < te) return null; return t < tc ? 'env' : 'card';
}
function renderAt(t) {
  setCamera(t);
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  sea.material.color.setRGB(lerp(0.18, 0.22, night), lerp(0.56, 0.3, night), lerp(0.7, 0.5, night));
  // glints on the water
  for (let i = 0; i < GL_N; i++) { const g = GLI[i], k = 0.5 + 0.5 * Math.sin(t * 1.7 + g.ph), x = g.x + Math.sin(t * g.sp + g.ph) * 1.5; _p.set(x, SEA_Y + 0.03, g.z); _s.set(g.len * (0.3 + 0.7 * k), 1, 1); glint.setMatrixAt(i, _m4.compose(_p, _q.identity(), _s)); }
  glint.instanceMatrix.needsUpdate = true; glint.material.opacity = 0.35 + 0.3 * (1 - night);
  // lamps and bulbs
  lampGlow.forEach(g => { g.material.opacity = 0.12 + 0.75 * night; }); BULB_M.color.setRGB(1, lerp(0.9, 0.86, night), lerp(0.66, 0.55, night));
  SB.forEach((m, k) => { const on = (Math.floor(t * 6) + k) % 3 !== 0; m.material.color.setRGB(on ? 1 : 0.45, on ? 0.9 : 0.36, on ? 0.6 : 0.2); });
  // the carousel turns, its horses ride up and down
  carTop.rotation.y = t * 0.55; HORSES.forEach(h => { h.m.position.set(Math.cos(h.a) * h.r, 1.75 + 0.35 * Math.sin(t * 3.1 + h.ph), Math.sin(h.a) * h.r); h.m.rotation.y = -h.a - Math.PI / 2; });
  // gulls
  GULLS.forEach(g => { const a = g.ph + t * g.w; g.g.position.set(g.cx + Math.cos(a) * g.r, g.y + Math.sin(t * 0.7 + g.ph) * 0.6, g.cz + Math.sin(a) * g.r); g.g.rotation.y = -a - (g.w > 0 ? Math.PI / 2 : -Math.PI / 2); const f = Math.sin(t * 7 + g.ph) * 0.5; g.L.rotation.x = f; g.Rw.rotation.x = -f; });
  // walkers
  WALK.forEach(w => { let x = w.x0 + w.v * t; const span = (PX1 - 6) - (PX0 + 6); x = PX0 + 6 + ((x - PX0 - 6) % span + span) % span; w.m.position.set(x, Math.abs(Math.sin(t * 7 + w.ph)) * 0.06, w.z); w.m.rotation.y = w.v > 0 ? 0 : Math.PI; });
  // the machine: the ball glows (purple; at the turn a market's green), the sign flips at the turn
  { const turned = t >= T.same2 + 0.12, f = win(t, T.same2 - 0.05, T.same2 + 0.3, 0.17, 0.17);
    if (SIGN_A) signM.map = turned ? SIGN_B : SIGN_A; signM.needsUpdate = true; sign.rotation.x = 0; sign.scale.y = 1 - 0.9 * f;
    const pulse = 0.5 + 0.5 * Math.sin(t * 4); if (turned) ballM.color.setRGB(0.25 + 0.2 * pulse, 0.85, 0.5); else ballM.color.setRGB(0.69 + 0.1 * pulse, 0.49, 1);
    ballGlow.material.color.copy(ballM.color); ballGlow.material.opacity = 0.55 + 0.3 * pulse; }
  // the chart board rises at the turn
  { const up = back(seg(t, T.same2 + 0.05, T.same2 + 0.6)); board.visible = t > T.same2; board.position.y = -(1 - up) * 6.6;
    CANDLES.forEach((c, i) => { const k = candleAt(i, t); c.body.visible = c.wick.visible = !!k; if (!k) return; const [v0, v1, kind] = k, h = Math.max(0.05, Math.abs(v1 - v0));
      c.mat.color.copy(kind > 0 ? GREEN : kind < 0 ? RED : FLAT); c.body.scale.set(1, h, 1); c.body.position.y = BY + (v0 + v1) / 2; c.wick.scale.set(1, h + 0.22, 1); c.wick.position.y = BY + (v0 + v1) / 2; }); }
  // the line: 7 at first, 39 on "39"
  QUEUE.forEach((q, i) => { const a = i < Q0 ? 1 : back(seg(t, q.tin, q.tin + 0.3)); q.m.visible = a > 0.01; if (!q.m.visible) return; q.m.scale.setScalar(a); q.m.position.y = Math.abs(Math.sin(t * 2.2 + q.ph)) * 0.03; });
  // cards: the one in the slot, the 7 that fly, the sealed readings, the same card for everyone
  if (TX) {
    { const u = seg(t, -0.2, 0.55); SLOT_CARD.material.map = TX.card; SLOT_CARD.material.opacity = 1 - seg(t, 0.5, 0.62); const x = lerp(FX - 0.75, YOU_P[0] + 0.1, eo(u)), y = lerp(1.0, HEAD + 0.85, eo(u)) + Math.sin(Math.PI * u) * 0.5;
      SLOT_CARD.position.set(x, y, lerp(0, YOU_P[2] + 0.35, eo(u))); SLOT_CARD.scale.set(0.82, 1.09, 1); SLOT_CARD.visible = SLOT_CARD.material.opacity > 0.01; }
    const mine = t >= T.yourself ? TX.you : TX.card;
    YOU_CARD.material.map = mine; YOU_CARD.material.needsUpdate = true; YOU_CARD.material.opacity = 0; YOU_CARD.position.set(YOU_P[0] + 0.1, HEAD + 0.62 + 0.03 * Math.sin(t * 2), YOU_P[2] + 0.1); { const z = 0.86 + 0.2 * win(t, T.yourself, DUR + 1, 0.3, 0.1) * back(seg(t, T.yourself, T.yourself + 0.4)); YOU_CARD.scale.set(0.82 * z, 1.09 * z, 1); } YOU_CARD.visible = YOU_CARD.material.opacity > 0.01;
    FR_CARD.material.map = t >= T.yourself + 0.25 ? TX.fr : TX.card; FR_CARD.material.needsUpdate = true; FR_CARD.material.opacity = 0; FR_CARD.position.set(FR_P[0], HEAD + 0.5 + 0.03 * Math.sin(t * 2 + 1), FR_P[2] - 0.1); FR_CARD.scale.set(0.66, 0.88, 1); FR_CARD.visible = FR_CARD.material.opacity > 0.01;
    QUEUE.forEach((q, i) => { const sp = QCARD[i]; let kind = cardOf(i, t), x = q.x, y = HEAD + 0.55, z = q.z, sc = 1;
      if (i < Q0) { const f = FLY[i]; if (t >= f.t0 && t < f.t0 + f.d) { const u = seg(t, f.t0, f.t0 + f.d); kind = 'card'; x = lerp(FX - 0.75, q.x, u); y = lerp(1.0, HEAD + 0.55, u) + Math.sin(Math.PI * u) * 2.6; z = lerp(0, q.z, u); sc = 1.9 - 0.9 * u; } }
      const change = i < Q0 ? 0 : win(t, T.same5 + 0.02 * i - 0.06, T.same5 + 0.02 * i + 0.06, 0.06, 0.06);
      const seen = (i < Q0 ? win(t, -1, T.same2 + 0.3, 0.01, 0.3) : 0) + win(t, T.personal + 0.02 * i - 0.05, T.b7 + 0.2 + i * 0.01, 0.05, 0.35) + win(t, T.one1, T.b13 + 0.5, 0.3, 0.4);
      sp.visible = !!kind && seen > 0.01; if (!sp.visible) return;
      sp.material.map = kind === 'env' ? TX.env : TX.card; sp.material.needsUpdate = true; sp.material.opacity = Math.min(1, seen);
      const pp = kind === 'env' && i >= Q0 ? back(seg(t, T.personal + 0.02 * i, T.personal + 0.02 * i + 0.3)) : 1;
      sp.position.set(x, y + 0.04 * Math.sin(t * 2 + q.ph), z); sp.material.opacity *= c01((camera.position.distanceTo(sp.position) - 9) / 5); sp.scale.set(0.62 * sc * pp * (1 - 0.5 * change), 0.82 * sc * pp * (1 + 0.15 * change), 1); });
  }
  YOU_MAT.emissiveIntensity = 0.12 + 0.5 * night; youLight.intensity = 22 * night; youRing.scale.setScalar(1.25 + 0.08 * Math.sin(t * 5));

  dome.position.copy(camera.position); stars.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(150, Math.max(18, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 340, camTg.y + sd[1] * 340, camTg.z + sd[2] * 340);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[FX - 0.8, FX + 0.8, -1.0, 1.0, 0, 4.4, 'machine'], [BX - 0.3, BX + 0.3, -2.5, 2.5, BY - 1.6, BY + 1.6, 'board'], [CX - CR - 1, CX + CR + 1, CZ - CR - 1, CZ + CR + 1, 0, 8.2, 'carousel'], [FX - 2.9, FX + 0.6, -2.0, 2.0, 3.6, 4.2, 'awning'], [PX0, PX1, PZ0, PZ1, -4, 0.2, 'deck']];
  for (const q of QUEUE) boxes.push([q.x - 0.4, q.x + 0.4, q.z - 0.4, q.z + 0.4, 0, 1.9, 'queue']);
  boxes.push([YOU_P[0] - 0.4, YOU_P[0] + 0.4, YOU_P[2] - 0.4, YOU_P[2] + 0.4, 0, 1.9, 'you'], [FR_P[0] - 0.4, FR_P[0] + 0.4, FR_P[2] - 0.4, FR_P[2] + 0.4, 0, 1.9, 'friend']);
  for (const [x, z] of LAMPS) boxes.push([x - 0.3, x + 0.3, z - 0.3, z + 0.3, 0, 5.6, 'lamp']);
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', fly: FLY.map(f => r3(f.t0 + f.d)), joins: QUEUE.slice(Q0).map(q => r3(q.tin)), calls: CALL_T.map((tt, i) => [r3(tt), CALLS[i]]), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '700 50px Fraunces', '900 70px Fraunces'].map(f => document.fonts.load(f)))).then(() => {
  SIGN_A = signTex('✦ FORTUNE ✦', '#7A4FA0', '#F7C548'); SIGN_B = signTex('MARKET CALL', '#12131C', '#2FD27F');
  TX = { card: cardTex('card'), env: cardTex('env'), you: cardTex('you', '#F7A600'), fr: cardTex('you', '#2FA39A') };
  fitHook(); renderAt(0); window.__ready = true; });
