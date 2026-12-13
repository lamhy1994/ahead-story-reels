// One Extra Pack (episode 69, turn format, news-fed trading half). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a supermarket's toilet paper aisle, March 2020. A hoarder with a mountain of packs, you with one extra.
// The factories keep sending packs down a conveyor, but the shelf holds little; a crowd comes in, each takes one, the shelf is bare, and
// every bare shelf makes the next shopper grab two. Then the shelf fills with gold coin stacks: a crypto dollar, TerraUSD, May 2022.
// The price on the shelf sign slips one cent; a gap opens; everyone grabs and runs; the stacks go grey; 12 cents. Dusk: you, careful.
import * as THREE from 'three';
import { SKIN, rng, GB, M, person } from './kit.js';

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
const R = rng(20261369);
const OPEN = Object.assign({ words: 'versus', text: 'captions', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                         // a burst of hands: five packs leave the shelf at once
  toilet: wt(1, 'toilet') - 0.05, hoarders: wt(1, 'hoarders') - 0.08, or1: wt(1, 'or') - 0.05, you1: wt(1, 'you') - 0.08,
  turn: S(2) - 0.05, crypto: wt(2, 'crypto') - 0.08, dollar2: wt(2, 'dollar') - 0.08, n12a: wt(2, '12') - 0.08, cents2: wt(2, 'cents') - 0.05,
  how: S(3) - 0.05,
  b4: S(4) - 0.05, factories: wt(4, 'Factories') - 0.1, never: wt(4, 'never') - 0.1, stopped: wt(4, 'stopped') - 0.1, shops: wt(4, 'Shops') - 0.1, little: wt(4, 'little') - 0.1,
  b5: S(5) - 0.05, everyone5: wt(5, 'everyone') - 0.1, grabbed: wt(5, 'grabbed') - 0.1, one5: wt(5, 'one') - 0.1, extra5: wt(5, 'extra') - 0.1, pack5: wt(5, 'pack') - 0.1, sales: wt(5, 'sales') - 0.1, jumped: wt(5, 'jumped') - 0.1, n845: wt(5, '845%') - 0.1,
  b6: S(6) - 0.05, empty6: wt(6, 'empty') - 0.1, shelf6: wt(6, 'shelf') - 0.1, next6: wt(6, 'next') - 0.1, shopper: wt(6, 'shopper') - 0.1, grab: wt(6, 'grab') - 0.1, two: wt(6, 'two') - 0.1,
  b7: S(7) - 0.05, y2022: wt(7, '2022') - 0.1, terra: wt(7, 'TerraUSD') - 0.1, coin7: wt(7, 'coin') - 0.1, always: wt(7, 'always') - 0.1, dollar7: wt(7, 'dollar') - 0.1,
  rehook: S(8) - 0.05, slipped: wt(8, 'slipped') - 0.1, n99: wt(8, '99') - 0.1, just: wt(8, 'Just') - 0.1, one8: wt(8, 'one') - 0.1, cent8: wt(8, 'cent') - 0.1,
  b9: S(9) - 0.05, everyone9: wt(9, 'everyone') - 0.1, saw: wt(9, 'saw') - 0.1, empty9: wt(9, 'empty') - 0.1, shelf9: wt(9, 'shelf') - 0.1,
  b10: S(10) - 0.05, ran: wt(10, 'ran') - 0.1, exit: wt(10, 'exit') - 0.1, worth: wt(10, 'worth') - 0.1, less: wt(10, 'less') - 0.1,
  b11: S(11) - 0.05, week: wt(11, 'week') - 0.1, n12b: wt(11, '12') - 0.1, cents11: wt(11, 'cents') - 0.1,
  b12: S(12) - 0.05, one12a: wt(12, 'One', 0) - 0.1, pack12: wt(12, 'pack') - 0.1, shelves: wt(12, 'shelves') - 0.1, one12b: wt(12, 'One', 1) - 0.1, missing: wt(12, 'missing') - 0.1, cent12: wt(12, 'cent') - 0.1, dollar12: wt(12, 'dollar') - 0.1,
  b13: S(13) - 0.05, maybe1: wt(13, 'Maybe', 0) - 0.1, panicked: wt(13, 'panicked') - 0.1, maybe2: wt(13, 'Maybe', 1) - 0.1, you13: wt(13, 'you') - 0.1, careful: wt(13, 'careful') - 0.1, once: wt(13, 'once') - 0.1,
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
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.4, 0xCFE8FF, 0xD2AE7C, 1.75, 0, 0, 150, 52, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.1, 0xE8D2B0, 0xC08A55, 1.55, 0, 0.1, 140, 28, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.6, 0xA98AC0, 0x8A5A44, 1.25, 0.12, 0.5, 132, 10, 0xFFB060, 52),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.8, 0x5A62B0, 0x3A2A40, 1.2, 0.65, 0.85, 128, 30, 0xFFF4D6, 30),
};
// one long day in the shop: bright while the shelf empties, golden on the crypto dollar, sunset on the run, dusk at the end
const SKY = [[0, 'DAY'], [T.b6, 'DAY'], [T.b7 + 1.5, 'GOLDEN'], [T.rehook + 1.0, 'GOLDEN'], [T.b10 + 0.5, 'SUNSET'], [T.b12, 'SUNSET'], [T.b13 + 1.4, 'DUSK'], [DUR + 1, 'DUSK']];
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

// ───────────────────────── the shop: the aisle runs along x (the back wall at x = -17.5, the tills and the doors toward +x)
// the toilet paper shelf stands at z = +3.3 and faces the aisle (-z); the shelf opposite (z = -3.3) holds everything else
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xA9B49A })); floor.receiveShadow = true; scene.add(floor);
const world = new GB();
world.box(50, 0.04, 30, 0xECE4D2, -2, 0.02, 0);                                                    // the shop floor
for (let i = -11; i <= 11; i++) world.box(0.06, 0.02, 30, 0xD9CFB9, -2 + i * 2.2, 0.05, 0);       // tiles
for (let i = -6; i <= 6; i++) world.box(50, 0.02, 0.06, 0xD9CFB9, -2, 0.05, i * 2.2);
world.box(0.5, 4.6, 30, 0xF2E6CF, -17.75, 2.3, 0); world.box(0.55, 0.7, 30, 0x2F6FD8, -17.7, 4.25, 0);   // back wall, blue band
world.box(0.56, 3.0, 3.4, 0x5A5F66, -17.72, 1.5, 0.6);                                              // the stock room door (open, dark inside)
world.box(0.6, 0.18, 3.8, 0xF7C548, -17.68, 3.1, 0.6);
for (const z of [-15, 15]) { world.box(50, 3.6, 0.5, 0xF2E6CF, -2, 1.8, z); world.box(50, 0.6, 0.55, 0x2F6FD8, -2, 3.3, z); }    // side walls
// the shelving units: (x0, x1, z, faces) ; a unit is 1.1 deep, 2.75 tall, 4 levels
const LV = [0.3, 0.95, 1.6, 2.25];
const GOODS = [0xE4572E, 0xF2B134, 0x8FB339, 0x7A4FA0, 0x2FA39A, 0xD94F70, 0xF6EFE2, 0x3B6FB8, 0x4C9A62, 0xE8E2D0];
function unit(x0, x1, z, face, fill) {      // face: +1 faces +z, -1 faces -z
  const len = x1 - x0, cx = (x0 + x1) / 2;
  world.box(len, 2.75, 0.12, 0xC9BFA6, cx, 1.375, z - face * 0.5);                                   // back panel (away from the aisle)
  for (const x of [x0, x1]) world.box(0.1, 2.8, 1.1, 0xB9AE94, x, 1.4, z);
  world.box(len, 0.28, 1.1, 0x8A8F96, cx, 0.14, z);                                                   // kick plate
  for (const y of LV) world.box(len, 0.05, 1.1, 0xE9DFC8, cx, y - 0.02, z);
  world.box(len + 0.1, 0.08, 1.16, 0xC9BFA6, cx, 2.78, z);
  for (const y of LV) world.box(len, 0.06, 0.04, 0xF7C548, cx, y + 0.02, z + face * 0.56);           // price strips (on the aisle side)
  if (fill) for (let li = 0; li < 4; li++) for (let x = x0 + 0.35; x < x1 - 0.3; x += 0.5) {
    if (fill === 'tp' && x > TPX0 - 0.45 && x < TPX1 + 0.45 && li < 3) continue;                     // the toilet paper slots are instanced
    const hgt = 0.3 + R() * 0.28, c = fill === 'paper' ? [0xF6F2E8, 0xDCE8F5, 0xF7E3EC][Math.floor(R() * 3)] : GOODS[Math.floor(R() * GOODS.length)];
    world.box(0.4, hgt, 0.5, c, x, LV[li] + 0.03 + hgt / 2, z + face * 0.15);
  }
}
const TPX0 = -12.6, TPX1 = -3.9, NSL = 14, DXS = (TPX1 - TPX0) / (NSL - 1), SHZ = 3.3, SLZ = 3.12;   // 14 slots a level, 3 levels: 42 packs of toilet paper
unit(-15.2, 8.8, SHZ, -1, 'tp'); unit(-15.2, 8.8, -SHZ, 1, 'goods');
unit(-15.2, 8.8, 7.6, 1, 'goods'); unit(-15.2, 8.8, -7.6, -1, 'goods'); unit(-15.2, 8.8, 11.4, -1, 'goods'); unit(-15.2, 8.8, -11.4, 1, 'goods');
// the tills toward the front
for (const z of [-5.5, 0.5, 6.5]) { world.box(1.0, 0.95, 3.4, 0xF4F1EA, 12.5, 0.475, z); world.box(1.04, 0.3, 3.44, 0x2F6FD8, 12.5, 0.2, z); world.box(0.7, 0.06, 2.3, 0x2C2F35, 12.5, 0.98, z + 0.3); world.box(0.42, 0.42, 0.5, 0x3A3F48, 12.5, 1.17, z - 1.2); }
scene.add(world.mesh());

// the conveyor from the stock room: packs ride it the whole time (the factories never stopped)
const CONV = { x0: -17.4, x1: -13.3, z: 0.6, y: 0.82 };
{ const b = new GB(); b.box(CONV.x1 - CONV.x0, 0.1, 0.9, 0x2C2F35, (CONV.x0 + CONV.x1) / 2, CONV.y - 0.06, CONV.z); b.box(CONV.x1 - CONV.x0, 0.14, 0.08, 0x8A8F96, (CONV.x0 + CONV.x1) / 2, CONV.y, CONV.z - 0.49); b.box(CONV.x1 - CONV.x0, 0.14, 0.08, 0x8A8F96, (CONV.x0 + CONV.x1) / 2, CONV.y, CONV.z + 0.49);
  for (let x = CONV.x0 + 0.4; x < CONV.x1; x += 1.0) for (const z of [-0.4, 0.4]) b.box(0.08, CONV.y - 0.1, 0.08, 0x5A5F66, x, (CONV.y - 0.1) / 2, CONV.z + z);
  scene.add(b.mesh()); }
// the shelf sign over the toilet paper (it flips at the turn: the same sign shows the crypto dollar's price)
const SIGN = { x: (TPX0 + TPX1) / 2, y: 3.35, z: SHZ - 0.45, w: 3.4, h: 0.95 };
{ const b = new GB(); for (const dx of [-SIGN.w / 2 + 0.3, SIGN.w / 2 - 0.3]) b.box(0.08, 0.7, 0.08, 0x5A5F66, SIGN.x + dx, 2.95, SIGN.z + 0.05); b.box(SIGN.w + 0.16, SIGN.h + 0.16, 0.08, 0x12131C, SIGN.x, SIGN.y, SIGN.z + 0.06); scene.add(b.mesh()); }
const signCv = document.createElement('canvas'); signCv.width = 1280; signCv.height = 358; const signTx = new THREE.CanvasTexture(signCv); signTx.colorSpace = THREE.SRGBColorSpace;
const signM = new THREE.MeshBasicMaterial({ map: signTx, toneMapped: false });
const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(SIGN.w, SIGN.h), signM); signMesh.position.set(SIGN.x, SIGN.y, SIGN.z); signMesh.rotation.y = Math.PI; scene.add(signMesh);   // faces -z (the aisle)
let signKey = '';
function drawSign(kind, price) {
  const key = kind + price; if (key === signKey || !FONTS) return; signKey = key; const g = signCv.getContext('2d');
  if (kind === 'tp') { g.fillStyle = '#2F6FD8'; g.fillRect(0, 0, 1280, 358); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = "800 150px 'Figtree', sans-serif"; g.fillText('TOILET PAPER', 640, 190, 1200); }
  else { const red = price < 0.995; g.fillStyle = red ? '#3A0D0B' : '#12131C'; g.fillRect(0, 0, 1280, 358); g.strokeStyle = red ? '#FF5A4E' : '#F7C548'; g.lineWidth = 16; g.strokeRect(12, 12, 1256, 334);
    g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = '#FFE1A0'; g.font = "800 64px 'Figtree', sans-serif"; g.fillText('1 CRYPTO DOLLAR', 640, 82, 1180);
    g.fillStyle = red ? '#FF6B5B' : '#FFC84A'; g.font = "800 188px 'JBM', monospace"; g.fillText('$' + price.toFixed(2), 640, 232, 1200); }
  signTx.needsUpdate = true;
}

// ───────────────────────── packs of toilet paper (instanced: a white body, a coloured band, four roll ends on top) and gold coin stacks
const SLOT = []; for (let lv = 0; lv < 3; lv++) for (let k = 0; k < NSL; k++) SLOT.push({ i: SLOT.length, lv, k, x: TPX0 + k * DXS, y: LV[lv] + 0.03, z: SLZ, ev: [] });
const NP = SLOT.length;
const BAND = [0x3B6FB8, 0xD94F70, 0x4C9A62, 0x5EB0E5];
const NFLY = 64;                                                                     // extra packs: the conveyor, and packs in the air
const packBody = new THREE.InstancedMesh(new THREE.BoxGeometry(0.56, 0.5, 0.56), new THREE.MeshLambertMaterial({ color: 0xF9F7F0 }), NP + NFLY);
const packBand = new THREE.InstancedMesh(new THREE.BoxGeometry(0.575, 0.14, 0.575), new THREE.MeshLambertMaterial({ color: 0xffffff }), NP + NFLY);
const packCore = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 8), new THREE.MeshLambertMaterial({ color: 0x9A8A70 }), (NP + NFLY) * 4);
for (const m of [packBody, packBand, packCore]) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); }
const coinMat = new THREE.MeshLambertMaterial({ color: 0xF2B134, emissive: 0x3A2400, emissiveIntensity: 0.25 });
const coinStack = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.23, 0.23, 0.46, 14), coinMat, NP + 40);
const coinRim = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.245, 0.245, 0.05, 14), new THREE.MeshLambertMaterial({ color: 0xFFD970 }), (NP + 40) * 3);
for (const m of [coinStack, coinRim]) { m.castShadow = true; m.frustumCulled = false; scene.add(m); }
const _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _c = new THREE.Color(), _e = new THREE.Euler();
const BANDC = []; { const rr = rng(4040); for (let i = 0; i < NP + NFLY; i++) BANDC.push(new THREE.Color(BAND[Math.floor(rr() * BAND.length)])); }
for (let i = 0; i < NP + NFLY; i++) packBand.setColorAt(i, BANDC[i]);
function setPack(i, x, y, z, s, ry = 0) {   // y = the bottom of the pack
  if (s <= 0.001) { _m4.makeScale(0, 0, 0); packBody.setMatrixAt(i, _m4); packBand.setMatrixAt(i, _m4); for (let k = 0; k < 4; k++) packCore.setMatrixAt(i * 4 + k, _m4); return; }
  _q.setFromEuler(_e.set(0, ry, 0)); _s.set(s, s, s);
  _p.set(x, y + 0.25 * s, z); packBody.setMatrixAt(i, _m4.compose(_p, _q, _s));
  _p.set(x, y + 0.25 * s, z); packBand.setMatrixAt(i, _m4.compose(_p, _q, _s));
  const c = Math.cos(ry), sn = Math.sin(ry);
  for (let k = 0; k < 4; k++) { const ox = (k & 1 ? 0.14 : -0.14) * s, oz = (k & 2 ? 0.14 : -0.14) * s; _p.set(x + ox * c + oz * sn, y + 0.505 * s, z - ox * sn + oz * c); packCore.setMatrixAt(i * 4 + k, _m4.compose(_p, _q, _s)); }
}
function setCoin(i, x, y, z, s) {
  if (s <= 0.001) { _m4.makeScale(0, 0, 0); coinStack.setMatrixAt(i, _m4); for (let k = 0; k < 3; k++) coinRim.setMatrixAt(i * 3 + k, _m4); return; }
  _q.identity(); _s.set(s, s, s); _p.set(x, y + 0.23 * s, z); coinStack.setMatrixAt(i, _m4.compose(_p, _q, _s));
  for (let k = 0; k < 3; k++) { _p.set(x, y + (0.06 + k * 0.17) * s, z); coinRim.setMatrixAt(i * 3 + k, _m4.compose(_p, _q, _s)); }
}

// ───────────────────────── people (a person behind a trolley; the trolley holds what they took)
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
function cartMesh() {
  const b = new GB(), fr = 0xB9C0CA;
  b.box(0.96, 0.05, 0.62, fr, 0, 0.62, 0); for (const z of [-0.3, 0.3]) b.box(0.96, 0.4, 0.04, fr, 0, 0.82, z); for (const x of [-0.47, 0.47]) b.box(0.04, 0.4, 0.62, fr, x, 0.82, 0);
  b.box(0.9, 0.04, 0.56, 0x8A8F96, 0, 0.3, 0);
  for (const x of [-0.42, 0.42]) for (const z of [-0.27, 0.27]) { b.box(0.05, 0.5, 0.05, 0x8A8F96, x, 0.36, z); b.cyl(0.08, 0.08, 0.07, 6, 0x2A2E36, x, 0.08, z, Math.PI / 2, 0, 0); }
  b.box(0.06, 0.06, 0.7, 0xD94F3A, -0.6, 1.12, 0); for (const z of [-0.3, 0.3]) b.box(0.16, 0.06, 0.05, 0x8A8F96, -0.53, 1.1, z);
  return b.mesh();
}
// a pack, ready-made, for the trolleys (white with a band and roll ends)
function packGB(b, x, y, z, band, s = 0.9) { b.box(0.56 * s, 0.5 * s, 0.56 * s, 0xF9F7F0, x, y + 0.25 * s, z); b.box(0.575 * s, 0.14 * s, 0.575 * s, band, x, y + 0.25 * s, z); for (let k = 0; k < 4; k++) b.cyl(0.05 * s, 0.05 * s, 0.02, 6, 0x9A8A70, x + (k & 1 ? 0.14 : -0.14) * s, y + 0.505 * s, z + (k & 2 ? 0.14 : -0.14) * s); }
const SHOP = [];
function shopper(o) {   // o: x, z, ry (facing), you, hoard, loads (packs in the trolley at the start)
  const rr = rng(o.seed || 1);
  const g = new THREE.Group();
  const p = o.you ? person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }) : person({ robe: TOPS[Math.floor(rr() * TOPS.length)], skin: SKIN[Math.floor(rr() * SKIN.length)], short: rr() < 0.7 ? HAIR[Math.floor(rr() * HAIR.length)] : undefined, hair: rr() < 0.3 ? HAIR[Math.floor(rr() * HAIR.length)] : undefined, s: 0.93 + rr() * 0.12 });
  if (o.you) p.material = YOU_MAT;
  const c = cartMesh(); c.position.x = 1.02; g.add(p, c);
  const loads = [];                 // trolley contents: one mesh per pack (or coin stack), shown when it has arrived
  const spots = [[0.84, 0.66, -0.15], [1.2, 0.66, 0.15], [0.84, 0.66, 0.15], [1.2, 0.66, -0.15], [1.02, 1.12, 0]];
  for (let k = 0; k < 5; k++) { const b = new GB(); packGB(b, spots[k][0], spots[k][1], spots[k][2], BAND[(k + (o.seed || 0)) % 4], 0.62); const m = b.mesh(); m.visible = false; g.add(m); loads.push(m); }
  const coinG = new GB(); coinG.cyl(0.2, 0.2, 0.4, 12, 0xF2B134, 1.02, 0.86, 0); for (let k = 0; k < 3; k++) coinG.cyl(0.215, 0.215, 0.04, 12, 0xFFD970, 1.02, 0.72 + k * 0.14, 0); const coinM = coinG.mesh(); coinM.visible = false; g.add(coinM);
  if (o.hoard) { const b = new GB(); let k = 0; for (let ly = 0; ly < 4; ly++) for (let ix = 0; ix < 3; ix++) for (let iz = 0; iz < 2; iz++) { if (ly === 3 && (ix + iz) % 2) continue; packGB(b, 0.68 + ix * 0.36, 0.66 + ly * 0.34, -0.17 + iz * 0.34, BAND[(k++) % 4], 0.62); } g.add(b.mesh()); }
  g.position.set(o.x, 0, o.z); g.rotation.y = o.ry ?? 0; scene.add(g);
  const s = Object.assign({ g, p, loads, coinM, n0: o.n0 || 0, got: [], ph: rr() * 6.28 }, o); SHOP.push(s); return s;
}
// the aisle: a grid in front of the toilet paper (3 rows, 10 columns, facing the shelf). Four shoppers are there from the start; the crowd
// fills the other 26 places on "everyone" (they stay, and later they are the ones who run). You and the hoarder stand at the front end.
const FACE_SHELF = -Math.PI / 2, FACE_FRONT = 0, FACE_BACK = -Math.PI;
const GZ = [0.95, -0.55, -2.15], GX = c => -13.0 + c * 1.05;
const YOU = shopper({ you: 1, x: -2.4, z: 2.0, ry: 0.35, n0: 1, seed: 7 });
const HOARD = shopper({ hoard: 1, x: 1.2, z: -1.0, ry: 0.3, seed: 3 });
const ACELL = [[0, 1], [0, 4], [0, 7], [1, 5]];
const A = ACELL.map(([r, c], i) => shopper({ x: GX(c), z: GZ[r], ry: FACE_SHELF, seed: 11 + i }));
const CROWD = []; { const rr = rng(6932); for (let r = 0; r < 3; r++) for (let c = 0; c < 10; c++) { if (ACELL.some(([ar, ac]) => ar === r && ac === c)) continue; const x = GX(c) + (rr() - 0.5) * 0.12, z = GZ[r] + (rr() - 0.5) * 0.1;
  const sh = shopper({ x, z, ry: FACE_SHELF, seed: 100 + r * 10 + c }); sh.spot = [x, z]; sh.tin = T.everyone5 - 0.35 + (c * 0.055 + r * 0.12) + rr() * 0.1; sh.row = r; CROWD.push(sh); } }
// late shoppers on "the next shopper": two more come in and grab two
const LATE = [shopper({ x: -2.6, z: -0.55, ry: FACE_SHELF, seed: 201 }), shopper({ x: -1.5, z: -2.15, ry: FACE_SHELF, seed: 202 })];
LATE.forEach((sh, i) => { sh.spot = [sh.x, sh.z]; sh.tin = T.next6 - 0.9 + i * 0.25; });

// ───────────────────────── who takes which pack, when (a pack flies 0.45 s in an arc from its slot into the trolley)
const FLYD = 0.45;
const has = new Array(NP).fill(1);       // slot state while we build the timeline
const PACKEV = [];                       // {slot, t, who} takes ; {slot, t, from} puts
function take(t, who) {
  let best = -1, bd = 1e9; for (const s of SLOT) { if (!has[s.i]) continue; const d = Math.abs(s.x - (who.spot ? who.spot[0] : who.x)) + [0.3, 0, 0.5][s.lv]; if (d < bd) { bd = d; best = s.i; } }
  if (best < 0) throw new Error('no pack left at ' + t);
  has[best] = 0; const e = { slot: best, t, who, kind: 'take' }; PACKEV.push(e); who.got.push(t + FLYD); return e;
}
function restock(t) { let best = -1; for (const s of SLOT) if (!has[s.i] && (best < 0 || s.x < SLOT[best].x - 0.01 || (Math.abs(s.x - SLOT[best].x) < 0.01 && s.lv === 1))) best = s.i; has[best] = 1; const e = { slot: best, t, kind: 'put' }; PACKEV.push(e); return e; }
// frame 0 to 3 s: a pack already in the air; a burst on beat2; your extra pack on "you"
take(-0.2, A[0]); take(0.55, A[1]); take(0.95, A[2]);
take(T.beat2, A[0]); take(T.beat2 + 0.12, A[1]); take(T.beat2 + 0.24, A[2]); take(T.beat2 + 0.36, A[3]); take(T.beat2 + 0.5, A[3]);
take(T.you1 + 0.02, YOU);
// "Factories never stopped": six packs come off the conveyor onto the shelf
for (let k = 0; k < 6; k++) restock(T.never - 0.2 + k * 0.24);
// "everyone grabbed one extra pack": 32 hands, one pack each
{ const order = CROWD.map((s, i) => i), rr = rng(845); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  order.forEach((ci, k) => take(T.one5 - 0.15 + k * 0.034, CROWD[ci])); }
// "every empty shelf made the next shopper grab two": what is left goes in twos
{ const two = [A[0], A[1], A[2], A[3], LATE[0], LATE[1]]; let k = 0;
  for (const s of two) { const left = has.reduce((a, b) => a + b, 0); if (left < 2) break; const t0 = s === LATE[1] ? T.grab - 0.05 : T.empty6 + 0.2 + k * 0.32; take(t0, s); take(t0 + 0.14, s); k++; }
  while (has.reduce((a, b) => a + b, 0) > 0) take(T.two + 0.15, LATE[0]); }
const PACKS_LEFT = has.reduce((a, b) => a + b, 0); if (PACKS_LEFT) throw new Error('packs left ' + PACKS_LEFT);
// slot timelines
SLOT.forEach(s => { s.ev = PACKEV.filter(e => e.slot === s.i).sort((a, b) => a.t - b.t); });
function handPos(who, k) { const g = who.g, a = g.rotation.y, lx = 1.02 + (k % 2 ? 0.18 : -0.18), lz = (k & 2 ? 0.15 : -0.15); return [g.position.x + lx * Math.cos(a) + lz * Math.sin(a), 0.66, g.position.z - lx * Math.sin(a) + lz * Math.cos(a)]; }

// ───────────────────────── coins: they fill the empty slots on "2022", one goes on "slipped", a gap opens on "empty shelf", the crowd grabs and runs
const COIN_IN = SLOT.map(s => T.y2022 + 0.05 + (s.k * 0.045) + s.lv * 0.04);
const GAP = SLOT.filter(s => s.lv === 1 && s.k >= 9 && s.k <= 12).map(s => s.i);          // "everyone saw an empty shelf": these four go first
const GAP_T = GAP.map((_, k) => T.saw - 0.35 + k * 0.1);
const RUN = []; { const hasC = new Array(NP).fill(1); GAP.forEach(i => { hasC[i] = 0; }); const order = CROWD.map((s, i) => i), rr = rng(1205);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  order.forEach((ci, k) => { const s = CROWD[ci]; let best = -1, bd = 1e9; for (const sl of SLOT) { if (!hasC[sl.i]) continue; const d = Math.abs(sl.x - s.spot[0]) + [0.3, 0, 0.5][sl.lv]; if (d < bd) { bd = d; best = sl.i; } }
    hasC[best] = 0; const tg = T.ran - 0.05 + k * 0.072; RUN.push({ s, slot: best, tg }); s.run = tg; }); }
const RUN_DONE = RUN.map(r => r.tg + FLYD).sort((a, b) => a - b);
// the price: $1.00, a one-cent slip, then it falls with every exit; "in a week, 12 cents"
function priceAt(t) {
  if (t < T.slipped + 0.1) return 1.0;
  let p = lerp(1.0, 0.99, seg(t, T.slipped + 0.1, T.n99 + 0.3));
  if (t < T.ran) return p;
  const n = RUN_DONE.filter(x => x <= t).length / RUN_DONE.length; p = 0.99 - (0.99 - 0.31) * Math.pow(n, 0.85);
  return lerp(p, 0.12, eo(seg(t, T.week, T.n12b + 0.25)));
}
const GOLD = new THREE.Color(0xF2B134), DULL = new THREE.Color(0x6E6A62), RIMG = new THREE.Color(0xFFD970), RIMD = new THREE.Color(0x8A867C);

// ───────────────────────── you: a ring on the floor, a warm light at dusk
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false })); youRing.position.set(YOU.x, 0.07, YOU.z); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 14, 1.3); youLight.position.set(YOU.x + 0.6, 3.4, YOU.z - 0.6); scene.add(youLight);
const signGlow = new THREE.PointLight(0xFFC878, 0, 10, 1.4); signGlow.position.set(SIGN.x, SIGN.y, SIGN.z - 1.4); scene.add(signGlow);

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame the target sits)
const SIGNV = (d, el = 12, az = 180, dy = 0) => ({ tg: [SIGN.x, SIGN.y - 1.05 + dy, SIGN.z], d, az, el });
const CAM = [
  { t: 0, tg: [-4.4, 0.6, 0.3], d: 26, az: 114, el: 34, dn: 3 },                                    // frame 0: the aisle, the shelf, the hoarder, you, hands at the packs
  { t: 1.35, tg: [-4.6, 0.6, 0.3], d: 23, az: 116, el: 33, dn: 3, mv: 1 },                          // pushing in
  { t: T.hoarders + 0.25, tg: [1.7, 1.4, -1.0], d: 10.5, az: 108, el: 21, dn: 4.5, mv: 1 },        // "the hoarders": the mountain
  { t: T.you1 + 0.35, tg: [-2.0, 1.3, 1.7], d: 9.2, az: 124, el: 19, dn: 5, mv: 1 },                // "or you?": you, one extra pack
  { t: T.crypto - 0.05, tg: [-5.2, 2.2, 1.8], d: 12.5, az: 155, el: 16, dn: 0, mv: 1 },             // the turn: up to the shelf sign
  { ...SIGNV(11.5), t: T.dollar2 + 0.15, dn: -0.5, mv: 1 },
  { ...SIGNV(11.0), t: T.cents2 + 0.4, dn: -0.5 },
  { t: T.factories + 0.25, tg: [-15.2, 0.9, 0.7], d: 12.5, az: 104, el: 19, dn: 4, mv: 1 },         // "factories never stopped": the conveyor from the stock room
  { t: T.stopped + 0.4, tg: [-14.4, 0.9, 0.9], d: 11.5, az: 112, el: 20, dn: 4 },
  { t: T.shops + 0.3, tg: [-9.0, 1.2, 3.0], d: 10.5, az: 212, el: 42, dn: 3, mv: 1 },               // "shops keep very little": over the shelf, one pack deep
  { t: T.b5 - 0.05, tg: [-8.2, 1.2, 3.0], d: 10.5, az: 206, el: 42, dn: 3 },
  { t: T.grabbed + 0.2, tg: [-7.0, 0.4, 0.4], d: 26, az: 122, el: 52, dn: 3, mv: 1 },               // "everyone grabbed": the crowd, from above
  { t: T.n845 + 0.1, tg: [-7.2, 0.4, 0.4], d: 27, az: 128, el: 54, dn: -2, mv: 1 },
  { t: T.b6 - 0.1, tg: [-7.4, 0.4, 0.4], d: 27.5, az: 132, el: 54, dn: -2 },
  { t: T.empty6 + 0.3, tg: [-8.6, 1.5, 3.1], d: 8.2, az: 197, el: 27, dn: -2, mv: 1 },              // "every empty shelf": along the bare shelf
  { t: T.grab - 0.3, tg: [-3.0, 0.8, 0.0], d: 14, az: 125, el: 45, dn: 3, mv: 1 },                 // "the next shopper grab two"
  { t: T.two + 0.4, tg: [-3.1, 0.8, 0.0], d: 13.5, az: 128, el: 45, dn: 3 },
  { ...SIGNV(13.5, 13, 184), t: T.y2022 + 0.55, dn: -0.5, mv: 1 },                                // "2022": the shelf fills with gold
  { ...SIGNV(12.8, 13, 180), t: T.terra + 0.25, dn: -0.5 },
  { ...SIGNV(12.0, 13, 172), t: T.dollar7, dn: -0.5 },
  { ...SIGNV(10.6, 12, 186), t: T.n99 + 0.1, dn: -0.5, mv: 1 },                                               // rehook: "99 cents"
  { ...SIGNV(10.0, 12, 188), t: T.cent8 + 0.3, dn: -0.5 },
  { t: T.saw + 0.3, tg: [-7.6, 0.6, 0.0], d: 21, az: 150, el: 42, dn: 7, mv: 1 },                   // "everyone saw an empty shelf": heads turn
  { t: T.b10 + 0.1, tg: [-7.0, 0.6, 0.0], d: 22, az: 146, el: 44, dn: 7 },
  { t: T.exit + 0.3, tg: [-3.0, 0.5, 0.0], d: 27, az: 122, el: 50, dn: 7, mv: 1 },                 // "they ran": out toward the doors
  { t: T.less + 0.2, tg: [-1.0, 0.5, 0.0], d: 28, az: 118, el: 50, dn: 7 },
  { ...SIGNV(11.2, 12), t: T.n12b - 0.05, dn: -0.5, mv: 1 },                                             // "12 cents"
  { ...SIGNV(11.8, 13), t: T.b12 + 0.2, dn: -0.5 },
  { t: T.shelves + 0.3, tg: [-6.4, 0.6, 0.9], d: 19, az: 122, el: 34, dn: 10, mv: 1 },               // "one extra pack emptied the shelves": the bare aisle
  { t: T.b13 - 0.3, tg: [-5.6, 0.6, 1.0], d: 17.5, az: 126, el: 32, dn: 10 },
  { t: T.careful - 0.1, tg: [-2.1, 1.2, 2.0], d: 11.5, az: 116, el: 20, dn: 5, mv: 1 },             // dusk: you, careful, under the last card
  { t: DUR + 0.4, tg: [-2.1, 1.2, 2.0], d: 10.6, az: 113, el: 20, dn: 5 },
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

// ───────────────────────── overlay (captions, labels, cards)
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
.pc{width:640px;box-sizing:border-box;padding:24px 0 26px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:30px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.pc .t{font:700 22px/1 'Inter',sans-serif;letter-spacing:.24em;text-transform:uppercase;color:#FFD27A;}
.pc .v{display:grid;margin-top:16px;font:800 120px/1 'JBM',monospace;letter-spacing:-5px;}
.pc .v span{grid-area:1/1;}
.pc .v .a{color:#FFC84A;text-shadow:0 0 30px rgba(247,166,0,.45);} .pc .v .b{color:#FF6B5B;text-shadow:0 0 34px rgba(255,90,78,.55);}
.pc .f{margin-top:14px;font:700 30px/1 'Figtree',sans-serif;color:rgba(255,255,255,.78);}
.bars{width:820px;box-sizing:border-box;padding:26px 0 24px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.bars .t{font:700 22px/1 'Inter',sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#FFD27A;}
.bars .g{position:relative;height:330px;margin:20px auto 0;width:600px;}
.bars .b{position:absolute;bottom:52px;width:150px;border-radius:12px 12px 4px 4px;}
.bars .b.n{left:70px;background:rgba(255,255,255,.55);} .bars .b.x{left:380px;background:#F7A600;box-shadow:0 0 30px rgba(247,166,0,.5);}
.bars .l{position:absolute;bottom:0;width:250px;font:700 22px/1.2 'Figtree',sans-serif;color:rgba(255,255,255,.8);}
.bars .l.n{left:20px;} .bars .l.x{left:330px;}
.bars .v{position:absolute;left:330px;width:250px;font:800 76px/1 'JBM',monospace;letter-spacing:-3px;color:#FFC84A;text-shadow:0 0 28px rgba(247,166,0,.5);}
.bars .src{margin-top:8px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);}
.tk{width:720px;box-sizing:border-box;padding:22px 30px 20px;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:30px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.tk .hd{display:flex;justify-content:space-between;align-items:baseline;}
.tk .n{font:800 30px/1 'Figtree',sans-serif;color:#fff;} .tk .n small{font:700 20px/1 'Inter',sans-serif;letter-spacing:.16em;color:#FFD27A;margin-left:12px;text-transform:uppercase;}
.tk .p{font:800 76px/1 'JBM',monospace;letter-spacing:-3px;color:#FFC84A;}
.tk .p.dn{color:#FF6B5B;text-shadow:0 0 26px rgba(255,90,78,.5);}
.tk svg{display:block;margin-top:12px;}
.tk .ft{display:flex;justify-content:space-between;margin-top:6px;font:600 19px/1 'Inter',sans-serif;letter-spacing:.06em;color:rgba(255,255,255,.62);}
.tk .ch{display:inline-block;margin-left:10px;font:800 26px/1 'JBM',monospace;color:#1C1300;background:#FF6B5B;padding:6px 10px;border-radius:9px;vertical-align:8px;}
.hit{width:900px;box-sizing:border-box;padding:26px 0 26px;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.hit .rw{display:flex;align-items:center;justify-content:center;gap:18px;font:800 40px/1 'Figtree',sans-serif;color:#fff;}
.hit .rw + .rw{margin-top:24px;}
.hit .one{font:800 62px/1 'JBM',monospace;color:#FFC84A;}
.hit .ar{color:rgba(255,255,255,.6);}
.hit .sh{display:inline-grid;grid-template-columns:repeat(6,22px);gap:5px;padding:8px;border-radius:10px;background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.25);}
.hit .sh i{display:block;width:22px;height:18px;border-radius:4px;background:#F9F7F0;}
.hit .pr{font:800 50px/1 'JBM',monospace;color:#FF6B5B;}
.hit .pr s{color:rgba(255,255,255,.55);text-decoration-color:#FF6B5B;text-decoration-thickness:5px;margin-right:12px;}
.bang{font:900 46px/1 'Figtree',sans-serif;color:#1C1300;background:#FFC84A;width:52px;height:52px;line-height:54px;text-align:center;border-radius:50%;box-shadow:0 6px 18px rgba(5,7,20,.45);}
` }));
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
const YMIN = SH ? 700 : 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);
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
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', '');
const youTag = mk('tag am', 'you'), hoardTag = mk('tag lg', 'the <b>hoarders</b>?'), youQ = mk('tag am lg', 'or <b>you</b>?'), extraTag = mk('tag am', '<b>+1</b> extra pack');
const turnCard = mk('pc', '<div class="t">1 crypto dollar</div><div class="v"><span class="a">$1.00</span><span class="b" style="opacity:0">$0.12</span></div><div class="f">a coin built to be worth $1</div>');
const tcA = turnCard.querySelector('.a'), tcB = turnCard.querySelector('.b');
const nTag = mk('tag lg', 'running <b>24 h</b> a day'), shelfTag = mk('tag lg', 'one pack deep');
const barsEl = mk('bars', '<div class="t">toilet paper sales · USA</div><div class="g"><div class="b n"></div><div class="b x"></div><div class="v">+845%</div><div class="l n">a normal day</div><div class="l x">11–12 March 2020</div></div><div class="src">NCSolutions, via AP</div>');
const barN = barsEl.querySelector('.b.n'), barX = barsEl.querySelector('.b.x'), barV = barsEl.querySelector('.v');
const twoTag = mk('tag am lg', 'grab <b>2</b>'), oneTag = mk('tag lg', '1 coin = <b>$1</b>');
// the ticker: TerraUSD's price, its line drawn as the story goes (CoinGecko daily closes 7-14 May 2022 at the end)
const TKW = 660, TKH = 170;
const tk = mk('tk', `<div class="hd"><div class="n">TerraUSD<small>a crypto dollar</small></div><div class="p">$1.00</div></div><svg width="${TKW}" height="${TKH}" viewBox="0 0 ${TKW} ${TKH}"><line x1="0" x2="${TKW}" y1="12" y2="12" stroke="rgba(255,255,255,.25)" stroke-width="2" stroke-dasharray="8 8"/><text x="${TKW - 4}" y="34" text-anchor="end" fill="rgba(255,255,255,.55)" font-family="Inter" font-weight="700" font-size="18">$1</text><polyline fill="none" stroke="#FFC84A" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" points=""/><circle r="9" fill="#FFC84A"/></svg><div class="ft"><span class="a">Sep 2020</span><span class="b">May 2022</span></div>`);
const tkP = tk.querySelector('.p'), tkL = tk.querySelector('polyline'), tkC = tk.querySelector('circle'), tkA = tk.querySelector('.ft .a'), tkB = tk.querySelector('.ft .b');
const rehookChip = mk('chip am', 'just one cent?');
const BANG = CROWD.filter((_, i) => i % 4 === 1).map(() => mk('bang', '!'));
const hitEl = mk('hit', '<div class="rw r1"><span class="one">1</span>extra pack<span class="ar">→</span><span class="sh">' + '<i></i>'.repeat(18) + '</span></div><div class="rw r2"><span class="one">1</span>missing cent<span class="ar">→</span><span class="pr"><s>$1.00</s>$0.12</span></div>');
const hitI = [...hitEl.querySelectorAll('.sh i')], hitR2 = hitEl.querySelector('.r2');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Toilet paper: US sales +845% on 11–12 Mar 2020 (NCSolutions, via AP); plants ran 24 h a day (AP).\nTerraUSD: $1.00 on 7 May, $0.12 on 14 May 2022 (CoinGecko); a run (Liu et al., 2023). Not advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };
// the line on the ticker: flat at $1 for a long time, then the week of 7-14 May 2022 (CoinGecko, 00:00 UTC): 1.00, 1.00, 0.998, 0.799, 0.785, 0.774, 0.370, 0.124
const WEEK = [1.0, 1.0, 0.998, 0.799, 0.785, 0.774, 0.370, 0.124];
const yOf = p => 12 + (1 - p) * (TKH - 24) / 0.9;
function tickerLine(t) {
  // x: the first 60% is Sep 2020 to 6 May 2022 (flat); the week 7-14 May fills the rest. Before the run, only the flat part (and the slip).
  const pts = []; const flatEnd = TKW * 0.6;
  const shown = seg(t, T.b7 + 0.1, T.dollar7 + 0.3);
  pts.push([0, yOf(1)], [flatEnd * shown, yOf(1)]);
  let cur = [flatEnd * shown, yOf(1)];
  if (t >= T.slipped) { const u = seg(t, T.slipped, T.n99 + 0.4); cur = [flatEnd + 26 * u, yOf(lerp(1, 0.99, u)) + 6 * u]; pts.push(cur); }
  if (t >= T.ran) { const p = priceAt(t), n = seg(t, T.ran, T.n12b + 0.25); const xs = flatEnd + 26 + (TKW - flatEnd - 30) * n; const k = Math.max(1, Math.floor(n * 7));
    for (let j = 3; j <= Math.min(7, 2 + k); j++) { const xj = flatEnd + 26 + (TKW - flatEnd - 30) * ((j - 2) / 6); if (xj < xs) pts.push([xj, yOf(WEEK[j])]); }
    cur = [xs, yOf(p)]; pts.push(cur); }
  tkL.setAttribute('points', pts.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ')); tkC.setAttribute('cx', cur[0].toFixed(1)); tkC.setAttribute('cy', cur[1].toFixed(1));
  const red = t >= T.slipped + 0.3; tkL.setAttribute('stroke', red ? '#FF6B5B' : '#FFC84A'); tkC.setAttribute('fill', red ? '#FF6B5B' : '#FFC84A');
}

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, T.turn - 0.1, 0.01, 0.3), 1);
  // you are always findable: a small tag over your head (the big one on "or you?")
  { const p = proj(YOU.g.position.x, 2.3, YOU.g.position.z), big = win(t, T.you1 - 0.05, T.turn + 0.2, 0.12, 0.2);
    putW(youTag, p, (1 - big) * (1 - win(t, T.b12, T.b13 - 0.2, 0.2, 0.3)) * (1 - win(t, T.turn + 0.2, T.how + 0.3, 0.2, 0.3)), 1);
    putW(youQ, [p[0], p[1] - 20, p[2]], big, pop(t, T.you1 - 0.05));
    putW(extraTag, proj(YOU.g.position.x + 0.7, 1.6, YOU.g.position.z - 0.5), win(t, T.you1 + 0.45, T.turn + 0.1, 0.15, 0.2), pop(t, T.you1 + 0.45), 760); }
  putW(hoardTag, proj(HOARD.g.position.x + 0.9, 2.75, HOARD.g.position.z), win(t, T.hoarders - 0.05, T.you1 - 0.05, 0.12, 0.2), pop(t, T.hoarders - 0.05), 700);
  // the turn: a crypto dollar, $1.00 → $0.12
  { const o = win(t, T.dollar2 - 0.05, T.how + 0.1, 0.2, 0.25), sw = seg(t, T.n12a, T.n12a + 0.22); tcA.style.opacity = (1 - sw).toFixed(2); tcB.style.opacity = sw.toFixed(2);
    tcB.style.transform = `scale(${(1 + 0.3 * (1 - back(seg(t, T.n12a, T.n12a + 0.35)))).toFixed(3)})`; put(turnCard, W / 2, 1060, o, pop(t, T.dollar2 - 0.05)); }
  // chips: where we are
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.factories, T.shops - 0.1, 'the factories · never stopped'], [T.shops, T.b5 - 0.05, 'the shop · keeps very little'], [T.empty6 + 0.05, T.b7 - 0.15, 'an empty shelf → grab more'], [T.everyone9, T.b11 - 0.1, 'an empty shelf → everyone runs'], [T.b12 + 0.05, T.b13 - 0.2, 'one extra · one cent']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  putW(nTag, proj(CONV.x0 + 1.6, 2.3, CONV.z), win(t, T.never - 0.05, T.shops - 0.1, 0.2, 0.2), pop(t, T.never - 0.05), 760);
  putW(shelfTag, proj(-8.4, 2.95, SHZ), win(t, T.keep ?? T.shops + 0.5, T.b5 - 0.05, 0.2, 0.2), pop(t, T.shops + 0.5), 760);
  // +845%
  { const o = win(t, T.sales - 0.15, T.b6 - 0.05, 0.22, 0.25), g = eo(seg(t, T.n845 - 0.1, T.n845 + 0.6)); barN.style.height = '24px'; barX.style.height = (24 + (176 - 24) * g).toFixed(1) + 'px';
    barV.style.bottom = (52 + 24 + (176 - 24) * g + 10).toFixed(1) + 'px'; barV.style.opacity = seg(t, T.n845, T.n845 + 0.25).toFixed(2); put(barsEl, W / 2, 1000, o, pop(t, T.sales - 0.15)); }
  // "grab two"
  putW(twoTag, proj(LATE[1].g.position.x + 0.8, 2.6, LATE[1].g.position.z), win(t, T.grab - 0.05, T.b7 - 0.05, 0.15, 0.2), pop(t, T.grab - 0.05), 760);
  putW(oneTag, proj(SLOT[NSL + 5].x, 1.75, SLZ - 0.4), win(t, T.always - 0.05, T.slipped - 0.1, 0.18, 0.2), pop(t, T.always - 0.05), 760);
  // the ticker (TerraUSD): from "2022" to the hit
  { const o = win(t, T.y2022 + 0.2, T.b12 - 0.05, 0.25, 0.25), p = priceAt(t); setTxt(tkP, '$' + p.toFixed(2)); setCls(tkP, p < 0.995 ? 'p dn' : 'p');
    setTxt(tkA, t < T.ran ? 'Sep 2020' : '7 May 2022'); setTxt(tkB, t < T.ran ? 'May 2022' : (t >= T.n12b ? 'as of 14 May 2022' : 'May 2022'));
    tickerLine(t); const y = lerp(1290, 700, sm(T.b9 - 0.3, T.b9 + 0.2, t) * (1 - sm(T.b11 - 0.3, T.b11 + 0.15, t))); put(tk, W / 2, y, o, pop(t, T.y2022 + 0.2)); }
  put(rehookChip, W / 2, 472, win(t, T.just - 0.1, T.b9 + 0.1, 0.18, 0.2), pop(t, T.just - 0.1));
  // "everyone saw an empty shelf": heads up, a mark over some of them
  BANG.forEach((e, k) => { const s = CROWD[k * 4 + 1], a = T.empty9 - 0.15 + k * 0.05; putW(e, proj(s.g.position.x, 2.45, s.g.position.z), win(t, a, T.ran + 0.3, 0.1, 0.2) * (t < (s.run ?? 99) + 0.3 ? 1 : 0), pop(t, a, 0.25), 620, 1440); });
  // the hit: one extra pack, an empty shelf; one missing cent, a dollar at 12 cents
  { const o = win(t, T.one12a - 0.05, T.b13 - 0.45, 0.22, 0.25); hitI.forEach((e, i) => { e.style.opacity = (1 - seg(t, T.pack12 + 0.1 + i * 0.03, T.pack12 + 0.2 + i * 0.03)).toFixed(2); });
    hitR2.style.opacity = seg(t, T.one12b - 0.05, T.one12b + 0.2).toFixed(2); put(hitEl, W / 2, 780, o, pop(t, T.one12a - 0.05)); }
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 620, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function arc(a, b, u, h) { return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(Math.PI * u) * h, lerp(a[2], b[2], u)]; }
function renderAt(t) {
  setCamera(t);
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  // people: the crowd walks in on "everyone", turns to the shelf, waits; on "they ran" each grabs a coin stack and runs for the doors
  const P0 = SHOP.map(x => [x.g.position.x, x.g.position.z, x.g.rotation.y]);
  for (const sh of SHOP) { sh.g.visible = true; sh.g.position.y = 0; }
  CROWD.forEach(c => {
    const [x, z] = c.spot, u = seg(t, c.tin - 1.05, c.tin);
    if (t < c.tin - 1.05) { c.g.visible = false; return; }
    if (t < c.tin) { c.g.position.set(x + 13 * (1 - eo(u)), 0, z); c.g.rotation.y = FACE_BACK; c.g.position.y = Math.abs(Math.sin(t * 11 + c.ph)) * 0.08; return; }
    let ry = lerp(FACE_BACK, FACE_SHELF, eo(seg(t, c.tin, c.tin + 0.3)));
    // heads turn to the gap
    const gx = SLOT[GAP[1]].x, look = Math.atan2(-(SLZ - z), gx - x) ;   // facing angle toward the gap (rotation.y maps +x toward -z for positive angles)
    ry = lerp(ry, look, eo(seg(t, T.saw - 0.2 + (c.row * 0.06), T.saw + 0.35 + (c.row * 0.06))));
    c.g.position.set(x, 0, z); c.g.rotation.y = ry;
    if (c.run != null && t > c.run + FLYD - 0.05) { const v = t - (c.run + FLYD - 0.05); c.g.rotation.y = lerp(ry, FACE_FRONT, eo(c01(v / 0.25))); c.g.position.set(x + Math.max(0, v - 0.15) * 9.5 + v * v * 2, 0, z * (1 - 0.3 * c01(v))); c.g.position.y = Math.abs(Math.sin(t * 13 + c.ph)) * 0.1; if (c.g.position.x > 15) c.g.visible = false; }
  });
  LATE.forEach(c => { const [x, z] = c.spot, t0 = c.tin - 1.0, tOut = T.b7 + 0.6;
    if (t < t0) { c.g.visible = false; return; }
    if (t < c.tin) { c.g.position.set(x + 12 * (1 - eo(seg(t, t0, c.tin))), Math.abs(Math.sin(t * 11 + c.ph)) * 0.08, z); c.g.rotation.y = FACE_BACK; return; }
    if (t < tOut) { c.g.position.set(x, 0, z); c.g.rotation.y = lerp(FACE_BACK, FACE_SHELF, eo(seg(t, c.tin, c.tin + 0.3))); return; }
    const v = t - tOut; c.g.visible = v < 2.5; c.g.rotation.y = lerp(FACE_SHELF, FACE_FRONT, eo(c01(v / 0.3))); c.g.position.set(x + Math.max(0, v - 0.2) * 6, Math.abs(Math.sin(t * 11 + c.ph)) * 0.08, z); });
  A.forEach((a, i) => { a.g.position.y = Math.abs(Math.sin(t * 2.2 + a.ph)) * 0.02; });
  // trolley contents
  for (const sh of SHOP) { const n = sh.n0 + sh.got.filter(x => x <= t).length; sh.loads.forEach((m, k) => { m.visible = k < n; }); sh.coinM.visible = sh.run != null && t >= sh.run + FLYD; }
  // packs: on the shelf, in the air, gone; the conveyor; coins after "2022"
  let fly = NP;
  for (const sl of SLOT) {
    let present = 1, shown = false;
    for (const e of sl.ev) {
      if (e.kind === 'take') { if (t >= e.t) { present = 0; if (t < e.t + FLYD) { const u = eio(seg(t, e.t, e.t + FLYD)), to = handPos(e.who, e.who.got.indexOf(e.t + FLYD) + e.who.n0), p = arc([sl.x, sl.y, sl.z], to, u, 0.9); setPack(fly++, p[0], p[1], p[2], 1 - 0.35 * u, u * 2); } } else break; }
      else { if (t >= e.t + FLYD) present = 1; else if (t >= e.t) { const u = eio(seg(t, e.t, e.t + FLYD)), p = arc([CONV.x1, CONV.y, CONV.z], [sl.x, sl.y, sl.z], u, 1.2); setPack(fly++, p[0], p[1], p[2], 1, (1 - u) * 1.5); } }
    }
    setPack(sl.i, sl.x, sl.y, sl.z, present && t < T.b7 + 0.5 ? 1 : 0, 0);
  }
  // the conveyor: packs keep coming out of the stock room (the last one waits at the end)
  { const sp = 1.3, L = CONV.x1 - CONV.x0 - 0.4; for (let k = 0; k < 6; k++) { const x = CONV.x0 + 0.2 + ((t * sp + k * L / 6) % L); setPack(fly++, x, CONV.y, CONV.z, t < T.b7 + 0.5 ? 1 : 0, 0); } }
  for (let i = fly; i < NP + NFLY; i++) setPack(i, 0, 0, 0, 0);
  for (const m of [packBody, packBand, packCore]) m.instanceMatrix.needsUpdate = true;
  // coins
  const p = priceAt(t), dull = c01((1 - p) / 0.88);
  coinMat.color.copy(GOLD).lerp(DULL, dull); coinMat.emissiveIntensity = 0.25 * (1 - dull) + 0.9 * win(t, T.always - 0.1, T.dollar7 + 0.2, 0.25, 0.4); coinRim.material.color.copy(RIMG).lerp(RIMD, dull);
  let cf = NP;
  for (const sl of SLOT) {
    const tin = COIN_IN[sl.i]; let sc = t < tin ? 0 : back(seg(t, tin, tin + 0.3)), x = sl.x, y = sl.y, z = sl.z;
    const gi = GAP.indexOf(sl.i); if (gi >= 0 && t >= GAP_T[gi]) { const u = seg(t, GAP_T[gi], GAP_T[gi] + 0.5); sc *= 1 - u; y += u * 0.6; x -= u * 1.4; }
    const r = RUN.find(q => q.slot === sl.i); if (r && t >= r.tg) { sc = 0; if (t < r.tg + FLYD) { const u = eio(seg(t, r.tg, r.tg + FLYD)), to = handPos(r.s, 4), q = arc([sl.x, sl.y, sl.z], [to[0], 0.66, to[2]], u, 1.0); setCoin(cf++, q[0], q[1], q[2], 1 - 0.2 * u); } }
    if (t >= T.slipped && t < T.b9 && sl.k === 11 && sl.lv === 1) { x += Math.sin(t * 30) * 0.03 * win(t, T.slipped, T.just + 0.5, 0.1, 0.3); }
    setCoin(sl.i, x, y, z, sc);
  }
  for (let i = cf; i < NP + 40; i++) setCoin(i, 0, 0, 0, 0);
  coinStack.instanceMatrix.needsUpdate = true; coinRim.instanceMatrix.needsUpdate = true;
  // the sign: TOILET PAPER, then the crypto dollar's price
  drawSign(t < T.dollar2 - 0.05 || (t >= T.how + 0.2 && t < T.y2022 + 0.3) ? 'tp' : 'cd', t < T.how + 0.2 ? (t < T.n12a ? 1.0 : 0.12) : Math.round(p * 100) / 100);
  { const f = win(t, T.dollar2 - 0.12, T.dollar2 + 0.05, 0.08, 0.08) + win(t, T.how + 0.12, T.how + 0.3, 0.08, 0.08) + win(t, T.y2022 + 0.22, T.y2022 + 0.4, 0.08, 0.08); signMesh.scale.y = 1 - 0.9 * c01(f); }
  signGlow.intensity = 6 * win(t, T.y2022, DUR, 0.5, 0.1) * (0.6 + 0.4 * night);
  YOU_MAT.emissiveIntensity = 0.12 + 0.5 * night; youLight.intensity = 22 * night; youRing.scale.setScalar(1.25 + 0.08 * Math.sin(t * 5)); youRing.position.set(YOU.g.position.x, 0.07, YOU.g.position.z);

  dome.position.copy(camera.position); stars.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(150, Math.max(18, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 340, camTg.y + sd[1] * 340, camTg.z + sd[2] * 340);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
let FONTS = false;
window.camCheck = () => {
  const boxes = [];
  for (const z of [SHZ, -SHZ, 7.6, -7.6, 11.4, -11.4]) boxes.push([-15.3, 8.9, z - 0.6, z + 0.6, 0, 2.85, 'shelf']);
  boxes.push([SIGN.x - SIGN.w / 2, SIGN.x + SIGN.w / 2, SIGN.z - 0.1, SIGN.z + 0.2, 2.6, SIGN.y + SIGN.h / 2 + 0.1, 'sign'], [-18, -17.5, -15, 15, 0, 4.6, 'back wall'], [12, 13, -7.5, 8.5, 0, 1.4, 'tills'], [CONV.x0, CONV.x1, CONV.z - 0.5, CONV.z + 0.5, 0, 1.4, 'conveyor']);
  for (const z of [-15, 15]) boxes.push([-27, 23, z - 0.3, z + 0.3, 0, 3.6, 'side wall']);
  boxes.push([YOU.x - 0.5, YOU.x + 1.6, YOU.z - 0.6, YOU.z + 0.6, 0, 1.9, 'you'], [HOARD.x - 0.5, HOARD.x + 1.6, HOARD.z - 0.6, HOARD.z + 0.6, 0, 2.2, 'hoarder']);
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', takes: PACKEV.filter(e => e.kind === 'take').map(e => r3(e.t)), puts: PACKEV.filter(e => e.kind === 'put').map(e => r3(e.t)), coinsIn: COIN_IN.map(r3).sort((a, b) => a - b), gap: GAP_T.map(r3), runs: RUN.map(r => r3(r.tg)).sort((a, b) => a - b), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '800 140px JBM', '800 118px Figtree'].map(f => document.fonts.load(f)))).then(() => {
  FONTS = true; drawSign('tp', 1);
  fitHook(); renderAt(0); window.__ready = true; });
