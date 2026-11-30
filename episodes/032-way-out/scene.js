// The Way Out (episode 32, turn format, news-fed). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: the car park after an open-air concert. Nine lanes of cars, nose to tail, all pointing at one gate.
// The picture changes meaning, not place: at the turn the venue's big screen over the exit stops saying THANK YOU and shows a price,
// and the car park becomes the market: buyers came in one at a time, and the way out is one gate.
import * as THREE from 'three';
import { SKIN, rng, GB, person, car, lamp, bushTree } from './kit.js';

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
const hash = x => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const R = rng(20261130);
const OPEN = Object.assign({ words: 'scene', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  ends: wt(1, 'ends'), you: wt(1, 'you'), first: wt(1, 'first'), nobody: wt(1, 'nobody'), moves: wt(1, 'moves'),
  beat2: 1.5,                                               // the second event: every car's lights come on at once, and a second crowd pours out
  turn: S(2) - 0.05, crypto: wt(2, 'crypto'), token: wt(2, 'token'), lost: wt(2, 'lost'), n99: wt(2, 'ninety-nine'), half: wt(2, 'half'),
  why: S(3) - 0.05,
  b4: S(4) - 0.05, came: wt(4, 'came'), hour1: wt(4, 'hour'), everyone: wt(4, 'everyone'), once: wt(4, 'once'),
  b5: S(5) - 0.05, six: wt(5, 'six'), ten: wt(5, 'ten'), last: wt(5, 'last'), hour2: wt(5, 'hour'),
  b6: S(6) - 0.05, prices: wt(6, 'prices'), one6: wt(6, 'one'), buyer: wt(6, 'buyer'), time6: wt(6, 'time'),
  b7: S(7) - 0.05, nov: wt(7, 'november'), account: wt(7, 'account'), selling: wt(7, 'selling'), xmr: wt(7, 'xmr1'),
  b8: S(8) - 0.05, fell: wt(8, 'fell'), five: wt(8, 'five'), one8: wt(8, 'one'),
  rehook: S(9) - 0.05, price9: wt(9, 'price'), screen9: wt(9, 'screen'), proof: wt(9, 'proof'), isnt: wt(9, "isn't"),
  b10: S(10) - 0.05, showed: wt(10, 'showed'), eighty: wt(10, 'eighty'), buyers: wt(10, 'buyers'), thirteen: wt(10, 'thirteen'),
  b11: S(11) - 0.05, gate: wt(11, 'gate'), only: wt(11, 'only'), crowd: wt(11, 'crowd'),
  b12: S(12) - 0.05, maybe1: wt(12, 'maybe', 0), never: wt(12, 'never'), out: wt(12, 'out'), maybe2: wt(12, 'maybe', 1), win: wt(12, 'in'),
  end: E(12),                                               // the last word ends here; the rest is the hold on the last card
};
T.use = T.end + 0.3;
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 120, 700);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.5, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  NIGHT: P(0x070B24, 0x141C4B, 0x30326A, 0x262A5E, 0xB4C2FF, 2.1, 0x5567C4, 0x3A3048, 1.55, 1, 1, 250, 42, 0xFFF4D6, 30),
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 236, 54, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.5, 0, 0.1, 246, 26, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.6, 0xA98AC0, 0x8A5A44, 1.2, 0.12, 0.5, 256, 10, 0xFFB060, 50),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.7, 0x5A62B0, 0x3A2A40, 1.15, 0.65, 0.85, 252, 36, 0xFFF4D6, 30),
};
// the show ends in the late-afternoon light; the sun sets while the lanes wait; it is night when the last line is said
const SKY = [[0, 'DAY'], [T.b5, 'DAY'], [T.b7, 'GOLDEN'], [T.rehook + 1.0, 'SUNSET'], [T.b11 - 0.2, 'SUNSET'], [T.b12 + 0.2, 'DUSK'], [T.b12 + 2.4, 'NIGHT'], [DUR + 1, 'NIGHT']];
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
const GLOW = radial('rgba(255,255,255,0.95)', 'rgba(255,255,255,0)');
const glowSprite = (col, sx, sy) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); s.scale.set(sx, sy, 1); return s; };

// ───────────────────────── the car park: NL lanes of cars nose to tail (facing +x), all funnelling into one gate at XG
const NL = 9, NCAR = 9, DZL = 6.4, XF = 4.0, DXC = 5.6, XG = 30, XS = XG + 9;       // XS: the venue's big screen over the exit road
const laneZ = j => (j - 4) * DZL, slotX = k => XF - k * DXC;
const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x86B05E })); ground.receiveShadow = true; scene.add(ground);
const world = new GB();
const X0L = slotX(NCAR - 1) - 8, Z0L = laneZ(0) - 4.6, Z1L = laneZ(NL - 1) + 4.6;
world.box(XG + 3 - X0L, 0.04, Z1L - Z0L, 0x6C7179, (XG + 3 + X0L) / 2, 0.02, (Z0L + Z1L) / 2);                                       // asphalt
for (let j = 0; j < NL - 1; j++) { const z = (laneZ(j) + laneZ(j + 1)) / 2; for (let x = X0L + 2; x < XF + 1; x += 4.2) world.box(2.4, 0.05, 0.16, 0xEDEDE6, x, 0.045, z); }   // dashed lane lines
for (const z of [Z0L + 0.3, Z1L - 0.3]) world.box(XG + 3 - X0L, 0.12, 0.4, 0xF2D24A, (XG + 3 + X0L) / 2, 0.06, z);                 // kerbs
world.box(170, 0.04, 8.4, 0x4D525A, XG + 85, 0.02, 0); for (let x = XG + 5; x < XG + 170; x += 5) world.box(2.4, 0.05, 0.18, 0xEDEDE6, x, 0.045, 0);   // the exit road
for (const z of [4.4, -4.4]) world.box(170, 0.14, 0.3, 0xD8D2C2, XG + 85, 0.07, z);
// the funnel: two lines of cones from the lane fronts to the gate
for (const sd of [-1, 1]) for (let i = 0; i <= 13; i++) { const u = i / 13, x = lerp(XF + 3.6, XG - 2.4, u), z = sd * lerp(Z1L - 1.4, 3.7, Math.pow(u, 0.75)); world.cone(0.3, 0.78, 8, 0xF07A2A, x, 0.43, z); world.box(0.6, 0.08, 0.6, 0xF07A2A, x, 0.04, z); world.cyl(0.19, 0.21, 0.12, 8, 0xFFFFFF, x, 0.52, z); }
// the gate: a booth, a post and a striped arm across the exit lane (it lifts for one car at a time)
world.box(2.4, 2.5, 2.4, 0xF4F1EA, XG + 0.3, 1.25, -5.2); world.box(2.9, 0.3, 2.9, 0xC8423A, XG + 0.3, 2.65, -5.2); world.box(0.08, 1.0, 1.6, 0x8FDCFF, XG - 0.92, 1.65, -5.2);
world.box(0.5, 1.1, 0.5, 0x3A3F48, XG, 0.55, -3.2);
const armG = new THREE.Group(); armG.position.set(XG, 1.05, -3.2); scene.add(armG);
{ const b = new GB(); for (let i = 0; i < 7; i++) b.box(0.17, 0.17, 0.92, i % 2 ? 0xFFFFFF : 0xD8352E, 0, 0, 0.46 + i * 0.92); armG.add(b.mesh()); }
const gateLampM = new THREE.MeshBasicMaterial({ color: 0xFF4A3A, toneMapped: false }); { const m = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), gateLampM); m.position.set(XG, 1.5, -3.2); scene.add(m); }
const gateGlow = glowSprite(0xFF4A3A, 3, 3); gateGlow.position.set(XG - 0.3, 1.5, -3.2); scene.add(gateGlow);
// the venue's big screen over the exit road (THANK YOU, then from the turn a price)
const SCW = 12, SCH = 10, SCY = 12.5;
for (const sd of [-1, 1]) world.box(0.7, SCY - SCH / 2 + 0.4, 0.7, 0x3A3F48, XS + 0.5, (SCY - SCH / 2 + 0.4) / 2, sd * (SCW / 2 - 1.4));
world.box(0.9, SCH + 0.8, SCW + 0.8, 0x1A1D26, XS + 0.5, SCY, 0);
const CW = 1024, CHh = 853, scCv = document.createElement('canvas'); scCv.width = CW; scCv.height = CHh; const sx = scCv.getContext('2d');
const scTex = new THREE.CanvasTexture(scCv); scTex.colorSpace = THREE.SRGBColorSpace; scTex.anisotropy = 8;
const screenM = new THREE.Mesh(new THREE.PlaneGeometry(SCW, SCH), new THREE.MeshBasicMaterial({ map: scTex, toneMapped: false, fog: false })); screenM.rotation.y = -Math.PI / 2; screenM.position.set(XS + 0.02, SCY, 0); scene.add(screenM);
const scGlow = glowSprite(0xFFD9A0, 30, 24); scGlow.position.set(XS - 1.0, SCY, 0); scene.add(scGlow);
// the venue behind the car park (the crowd comes out of its doors) and its light towers
const XA = -98, RA = 30;
world.cyl(RA, RA + 2.5, 16, 30, 0xE9DFCB, XA, 8, 0); world.cyl(RA + 0.6, RA + 0.6, 1.6, 30, 0xC8423A, XA, 15.6, 0); world.cyl(RA - 2, RA - 2, 0.6, 30, 0xF6EFE2, XA, 16.3, 0);
world.box(2.2, 6.5, 16, 0x2C2F38, XA + RA + 1.6, 3.25, 0); world.box(2.4, 1.2, 18, 0xF7A600, XA + RA + 1.8, 7.2, 0);
const TOWER = []; for (let i = 0; i < 4; i++) { const a = (i + 0.5) * Math.PI / 2, x = XA + Math.cos(a) * (RA + 7), z = Math.sin(a) * (RA + 7); world.cyl(0.45, 0.7, 34, 6, 0x8A8F96, x, 17, z); world.box(4.2, 2.6, 4.2, 0x5A5F66, x, 34.6, z); const g = glowSprite(0xFFF1C8, 16, 16); g.position.set(x + 1.5, 34.6, z); scene.add(g); TOWER.push(g); }
// lamps along the kerbs, trees round the edge
const LAMPS = [];
for (const z of [Z0L - 1.2, Z1L + 1.2]) for (const x of [-38, -20, -2, 16]) { const m = lamp(9); m.position.set(x, 0, z); m.rotation.y = z > 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(m); const g = glowSprite(0xFFD9A0, 7, 7); g.position.set(x, 8.7, z + (z > 0 ? -1.25 : 1.25)); scene.add(g); LAMPS.push(g); }
{ const rr = rng(321); for (const z of [Z0L - 7, Z1L + 7]) for (let x = X0L - 4; x < XG + 20; x += 7 + rr() * 5) { const m = bushTree(4.5 + rr() * 2.5, rr); m.position.set(x, 0, z + (rr() - 0.5) * 4); scene.add(m); } }
scene.add(world.mesh());

// ───────────────────────── the cars. Every lane waits its turn at the gate (round robin); the gate lets one car through every GAP seconds.
const PAL = [0xE8E2D0, 0x3B6FB8, 0xB8383B, 0x2A2E36, 0x9AA2AE, 0x4C9A62, 0x7A4FA0, 0xD9664A, 0x2FA39A, 0xF6EFE2, 0x5E6B7A, 0x3B4A9A];
const YOUJ = 4, YOUK = 2;
const YOU_CAR = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const CARS = [];
for (let j = 0; j < NL; j++) for (let k = 0; k < NCAR; k++) {
  const you = j === YOUJ && k === YOUK, g = new THREE.Group(), m = car(you ? 0xF7A600 : PAL[Math.floor(R() * PAL.length)]); if (you) m.material = YOU_CAR; m.castShadow = true; g.add(m);
  const tl = glowSprite(0xFF2A1A, 2.8, 1.5); tl.position.set(-2.55, 0.85, 0); g.add(tl); const hl = glowSprite(0xFFE6B0, 2.4, 1.3); hl.position.set(2.6, 0.8, 0); g.add(hl);
  scene.add(g); CARS.push({ j, k, you, g, tl, hl, on: T.beat2 + 0.04 + hash(j * 13.1 + k * 3.7) * 0.42, ph: R() * 6.28 });
}
const YOUC = CARS.find(c => c.you);
const GAP = 2.35, G0 = 4.0, ORD = [3, 5, 2, 6, 4, 1, 7, 0, 8];
const EV = []; for (let n = 0, t = G0; t < DUR + 6; n++, t += GAP) EV.push({ t, j: ORD[n % NL] });
const DEP = Array.from({ length: NL }, () => []); EV.forEach(e => DEP[e.j].push(e.t));
const PA = XG - 6.5, PB = XG + 3;
function carPos(c, t) {   // [x, z, heading] (heading 0 = facing +x)
  const d = DEP[c.j], zL = laneZ(c.j), dt = d[c.k];
  if (dt != null && t >= dt) {          // its turn: out of the lane, across the funnel, under the arm, away down the road
    const u = t - dt;
    if (u < 1.3) { const e = eio(u / 1.3), cx = XF + 9, cz = zL * 0.3; const x = (1 - e) * (1 - e) * XF + 2 * (1 - e) * e * cx + e * e * PA, z = (1 - e) * (1 - e) * zL + 2 * (1 - e) * e * cz;
      const dx = 2 * (1 - e) * (cx - XF) + 2 * e * (PA - cx), dz = 2 * (1 - e) * (cz - zL) + 2 * e * (0 - cz); return [x, z, Math.atan2(-dz, dx + 1e-6)]; }
    if (u < 2.1) return [lerp(PA, PB, (u - 1.3) / 0.8), 0, 0];
    const v = u - 2.1; return [PB + 4.2 * v + 3.4 * v * v, 0, 0];
  }
  let s = c.k;                          // waiting: one slot forward for every car of this lane that has gone
  for (let m = 0; m < c.k; m++) { const tm = d[m]; if (tm == null || t < tm + 0.35) break; const a = tm + 0.35 + 0.1 * (c.k - m - 1); s -= eio(seg(t, a, a + 1.0)); }
  return [slotX(s), zL, 0];
}
const gateLift = t => { let l = 0; for (const e of EV) { if (e.t > t) break; l = Math.max(l, win(t, e.t + 0.55, e.t + 2.0, 0.3, 0.35)); } return l; };

// ───────────────────────── people walking to their cars (along the lane lines, then to the door); a second crowd pours out at beat 2
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
const WALK = [], YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.14 });
function mkWalker(path, t0, sp, o = {}) {
  const g = person(o.you ? { robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 } : { robe: TOPS[Math.floor(R() * TOPS.length)], skin: SKIN[Math.floor(R() * SKIN.length)], short: HAIR[Math.floor(R() * HAIR.length)], s: 0.93 + R() * 0.12 });
  if (o.you) g.material = YOU_MAT;
  const L = []; let tot = 0; for (let i = 1; i < path.length; i++) { const l = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); L.push(l); tot += l; }
  const w = { g, path, L, tot, t0, sp, wave2: !!o.wave2, you: !!o.you, ph: R() * 6.28 }; scene.add(g); WALK.push(w); return w;
}
function walkerAt(w, t) {   // [x, z, heading, scale]
  let dd = (t - w.t0) * w.sp; const arr = w.t0 + w.tot / w.sp;
  let sc = 1; if (w.wave2) sc = c01((t - w.t0) / 0.3); if (t > arr) sc = Math.min(sc, 1 - c01((t - arr - 0.1) / 0.3));
  dd = Math.max(0, Math.min(w.tot, dd)); let i = 0; while (i < w.L.length - 1 && dd > w.L[i]) { dd -= w.L[i]; i++; }
  const a = w.path[i], b = w.path[i + 1], u = w.L[i] > 0 ? dd / w.L[i] : 1;
  return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(-(b[1] - a[1]), b[0] - a[0]), sc];
}
{ const rr = rng(32);
  for (let i = 0; i < 52; i++) {
    const wave2 = i >= 30, c = CARS[Math.floor(rr() * CARS.length)];
    if (c.you || c.k === 0 || (wave2 && c.k < 4)) continue;
    const side = rr() < 0.5 ? -1 : 1, zs = laneZ(c.j) + side * DZL / 2, xd = slotX(c.k) + 0.3, zd = laneZ(c.j) + side * 1.35;
    if (wave2) { const x0 = XA + RA + 3, z0 = (rr() - 0.5) * 12; mkWalker([[x0, z0], [X0L + 2, zs], [xd, zs], [xd, zd]], T.beat2 - 0.3 + rr() * 2.4, 4.2 + rr() * 1.2, { wave2: true }); }
    else { const x0 = xd - 6 - rr() * 14; mkWalker([[x0, zs], [xd, zs], [xd, zd]], -(rr() * 4.0), 1.9 + rr() * 0.7); }
  }
}
// you: first back to your car, in before anybody else
const YOUW = mkWalker([[slotX(YOUK) - 4.6, laneZ(YOUJ) + DZL / 2], [slotX(YOUK) + 0.3, laneZ(YOUJ) + DZL / 2], [slotX(YOUK) + 0.3, laneZ(YOUJ) + 1.35]], 0, 1, { you: true });
YOUW.t0 = T.first - 0.05 - YOUW.tot / 1.95; YOUW.sp = 1.95;
const youIn = T.first + 0.25;
const youAt = t => { if (t < youIn) { const p = walkerAt(YOUW, t); return [p[0], 0, p[1], 0]; } const p = carPos(YOUC, t); return [p[0], 0, p[1], 1]; };
const youTg = (dx = 0, dy = 0, dz = 0) => t => { const p = youAt(t); return [p[0] + dx, dy, p[2] + dz]; };
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false })); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 16, 1.3); scene.add(youLight);

// ───────────────────────── the big screen: a 1024 x 853 canvas drawn every frame
const stepT = i => T.prices + 0.05 + i * (T.time6 + 0.15 - T.prices) / 11;
const CRASH = (() => { const r = rng(5); const a = []; for (let i = 0; i <= 40; i++) { const u = i / 40, x = 90 + u * 844; let y = u < 0.58 ? 230 + (r() - 0.5) * 34 - u * 30 : 230 - 0.58 * 30 + Math.pow((u - 0.58) / 0.42, 0.7) * 520 + (r() - 0.5) * 16; a.push([x, y]); } return a; })();
function txt(g, s, x, y, font, col, al = 'center') { g.font = font; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); }
function path(g, pts, p, col, lw = 12) { const n = Math.max(2, Math.floor(p * (pts.length - 1)) + 1); g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < n; i++) i ? g.lineTo(pts[i][0], pts[i][1]) : g.moveTo(pts[i][0], pts[i][1]); g.stroke(); }
function drawScreen(t) {
  const g = sx; g.fillStyle = '#06070D'; g.fillRect(0, 0, CW, CHh); g.fillStyle = 'rgba(255,255,255,0.04)'; for (let y = 0; y < CHh; y += 8) g.fillRect(0, y, CW, 2);
  if (t < T.turn || t >= T.b11) {                                   // the venue's own message
    const a = t >= T.b11 ? seg(t, T.b11, T.b11 + 0.4) : 1;
    g.globalAlpha = a; txt(g, 'THANK YOU', CW / 2, 300, '800 170px Figtree', '#FFC84A'); txt(g, 'PLEASE DRIVE SAFELY', CW / 2, 470, '700 62px Figtree', '#FFFFFF'); txt(g, 'EXIT  →', CW / 2, 650, '800 104px JBM', '#3BE08E'); g.globalAlpha = 1;
  } else if (t < T.why + 0.35) {                                    // the turn: a price that loses 99% in half an hour
    for (let y = 160; y <= 800; y += 160) { g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(70, y, 884, 3); }
    path(g, CRASH, seg(t, T.crypto - 0.1, T.half + 0.25), '#FFFFFF', 13);
    if (t > T.n99 - 0.05) txt(g, '−99%', CW - 70, 400, '800 170px JBM', '#FF5A4E', 'right');
    if (t > T.half - 0.05) txt(g, 'in 30 min', CW - 80, 545, '700 64px Figtree', '#FFFFFF', 'right');
    if (t > T.n99 - 0.05) txt(g, 'as of 20 Nov 2026', CW - 50, CHh - 44, '600 36px Figtree', 'rgba(255,255,255,0.72)', 'right');
  } else if (t < T.b6) {                                            // back to the car park: one way out
    txt(g, 'EXIT', CW / 2, 270, '800 210px JBM', '#3BE08E'); txt(g, 'ONE LANE', CW / 2, 480, '700 86px Figtree', '#FFFFFF'); txt(g, '10 CARS A MINUTE', CW / 2, 620, '700 66px Figtree', '#FFC84A');
  } else if (t < T.b7) {                                            // prices fill up the same way: one buyer at a time
    txt(g, 'BUYERS COME IN', CW / 2, 92, '700 62px Figtree', '#FFC84A'); txt(g, 'ONE AT A TIME', CW / 2, 168, '700 62px Figtree', '#FFC84A');
    let x = 90, y = 790; g.strokeStyle = '#3BE08E'; g.lineWidth = 13; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x, y);
    const dots = []; for (let i = 0; i < 12; i++) { if (t < stepT(i)) break; const v = back(seg(t, stepT(i), stepT(i) + 0.22)); g.lineTo(x + 70, y); y -= 44 * v; g.lineTo(x + 70, y); x += 70; dots.push([x, y]); }
    g.stroke(); for (const [dx, dy] of dots) { g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(dx, dy, 13, 0, 7); g.fill(); }
  } else if (t < T.rehook) {                                        // XMR1: about $500, then one dollar
    txt(g, 'XMR1 · 20 NOV 2026', CW / 2, 86, '700 60px Figtree', '#FFC84A');
    const pc = seg(t, T.fell - 0.1, T.one8 + 0.3), sw = seg(t, T.one8 - 0.05, T.one8 + 0.15);
    g.globalAlpha = 1 - sw; txt(g, '$500', CW / 2, 300, '800 200px JBM', '#FFFFFF'); g.globalAlpha = sw; txt(g, '$1', CW / 2, 300, '800 200px JBM', '#FF5A4E'); g.globalAlpha = 1;
    if (t > T.selling - 0.05 && pc < 0.98) { const bl = 0.6 + 0.4 * Math.sin(t * 9); txt(g, 'ONE ACCOUNT SELLS  ▼', CW / 2, 455, '800 58px Figtree', `rgba(255,90,78,${bl.toFixed(2)})`); }
    const top = [[90, 560], [200, 548], [300, 566], [400, 552], [500, 558]]; path(g, top, 1, '#FFFFFF', 12);
    if (pc > 0) { const n = 12, pts = [[500, 558]]; for (let i = 1; i <= n; i++) { const u = i / n; pts.push([500 + u * 430, 558 + Math.pow(u, 0.6) * 250 + (i % 2 ? 8 : -6)]); } path(g, pts, pc, '#FF5A4E', 13); }
    if (pc >= 0.98) txt(g, 'in about 30 minutes', CW / 2, 455, '700 56px Figtree', '#FFFFFF');
    txt(g, 'as of 20 Nov 2026', CW - 50, CHh - 44, '600 36px Figtree', 'rgba(255,255,255,0.72)', 'right');
  } else if (t < T.b10) {                                           // the price on screen
    txt(g, 'PRICE ON SCREEN', CW / 2, 160, '700 64px Figtree', '#FFC84A');
    const bad = seg(t, T.isnt - 0.05, T.isnt + 0.25);
    txt(g, '$500', CW / 2, 440, '800 270px JBM', bad > 0.4 ? 'rgba(255,255,255,0.42)' : '#FFFFFF');
    if (bad > 0) { g.strokeStyle = '#FF5A4E'; g.lineWidth = 24; g.lineCap = 'round'; g.beginPath(); g.moveTo(170, 590); g.lineTo(170 + 684 * eo(bad), 590 - 300 * eo(bad)); g.stroke(); }
    if (bad > 0.6) txt(g, 'NOT WHAT YOU GET', CW / 2, 700, '800 64px Figtree', '#FF5A4E');
  } else {                                                          // what one account sold: on screen against paid
    txt(g, 'ON SCREEN', 70, 170, '700 60px Figtree', '#FFC84A', 'left');
    const a = eo(seg(t, T.eighty - 0.1, T.eighty + 0.5)); g.fillStyle = '#F7A600'; g.fillRect(70, 230, 884 * a, 150); if (a > 0.4) txt(g, '$180M', 100, 305, '800 104px JBM', '#1C1300', 'left');
    txt(g, 'BUYERS PAID', 70, 500, '700 60px Figtree', '#3BE08E', 'left');
    const b = eo(seg(t, T.thirteen - 0.1, T.thirteen + 0.4)); g.fillStyle = '#3BE08E'; g.fillRect(70, 560, 66 * b, 150); if (b > 0.4) txt(g, '$13.5M', 170, 635, '800 104px JBM', '#FFFFFF', 'left');
  }
  scTex.needsUpdate = true;
}

// ───────────────────────── camera path (spherical keys around a target; `dn` = degrees below the middle of the frame)
const CAM = [
  { t: 0, tg: [-6, 0.8, 0.6], d: 52, az: -94, el: 20, dn: 4 },                                    // frame 0: you heading for your car, people heading for theirs, nine lanes, the gate far ahead
  { t: T.beat2 - 0.15, tg: [-5, 0.8, 0.6], d: 50, az: -93, el: 20, dn: 4 },
  { t: T.beat2 + 0.4, tg: [-6, 0.5, 0.4], d: 50, az: -96, el: 28, dn: 3, mv: 3 },                       // beat 2: every car's lights at once
  { t: T.nobody - 0.15, tg: [-3, 0.5, 0.3], d: 54, az: -95, el: 31, dn: 3 },
  { t: T.nobody + 0.4, tg: [8, 0, 0], d: 74, az: -94, el: 41, dn: 4, mv: 3 },                            // "nobody moves": nine lanes, one gate
  { t: T.turn, tg: [9, 0, 0], d: 71, az: -93, el: 40, dn: 4 },
  { t: T.crypto + 0.1, tg: [XS, SCY - 1.2, 0], d: 41, az: -90, el: 8, dn: 2, mv: 3 },                    // the turn: the big screen shows a price
  { t: T.half + 0.2, tg: [XS, SCY - 1.2, 0], d: 37.5, az: -92, el: 8, dn: 2 },
  { t: T.why + 0.35, tg: [-14, 0, 0], d: 88, az: -90, el: 66, dn: 4, mv: 1 },                           // "here's why": straight above the car park
  { t: T.once + 0.3, tg: [-12, 0, 0], d: 84, az: -90, el: 66, dn: 4 },
  { t: T.six + 0.2, tg: [12, 0, 0], d: 66, az: -95, el: 36, dn: 4, mv: 1 },                            // "six hundred cars, ten a minute": the lanes, the funnel, one gate
  { t: T.hour2 + 0.3, tg: [14, 0, 0], d: 60, az: -94, el: 34, dn: 4 },
  { t: T.prices + 0.1, tg: [XS, SCY - 1.2, 0], d: 42, az: -80, el: 9, dn: 2, mv: 3 },                   // "prices fill up the same way": the screen
  { t: T.xmr, tg: [XS, SCY - 1.2, 0], d: 38, az: -85, el: 8, dn: 2 },
  { t: T.fell, tg: [XS, SCY - 1.2, 0], d: 36, az: -88, el: 8, dn: 2, mv: 1 },
  { t: T.rehook - 0.05, tg: [XS, SCY - 1.2, 0], d: 35, az: -89, el: 8, dn: 2 },
  { t: T.rehook + 0.5, tg: [XS, SCY - 2, 0], d: 64, az: -97, el: 9, dn: 1.5, mv: 3 },                   // rehook: the price on screen, over the waiting lanes
  { t: T.b10 - 0.05, tg: [XS, SCY - 2, 0], d: 60, az: -96, el: 9, dn: 1.5 },
  { t: T.b10 + 0.45, tg: [XS, SCY - 1.2, 0], d: 40, az: -84, el: 8, dn: 2, mv: 3 },                     // on screen against paid
  { t: T.b11 - 0.05, tg: [XS, SCY - 1.2, 0], d: 38, az: -86, el: 8, dn: 2 },
  { t: T.gate + 0.35, tg: [6, 1, 0.5], d: 56, az: -95, el: 17, dn: 6, mv: 1 },                          // same gate both ways: you, the queue, the gate, THANK YOU
  { t: T.b12, tg: [5, 1, 0.5], d: 54, az: -96, el: 18, dn: 6 },
  { t: T.b12 + 1.9, tg: [-4, 0, 1], d: 54, az: -110, el: 33, dn: 6.5, mv: 1 },                          // night: the whole car park, the gate lifting for one car
  { t: DUR + 0.4, tg: [-2, 0, 1], d: 60, az: -105, el: 36, dn: 6.5 },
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

// ───────────────────────── overlay (captions, labels, boards, the last card)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
const YMIN = SH ? 700 : 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);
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
banEl = BAN ? mk('ban', (BAN.sub ? `<div class="s">${BAN.sub}</div>` : '') + `<div class="n">${BAN.lines.map(mark).join('\n')}</div>`) : null;
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), turnChip = mk('chip am', 'same thing · a crypto price');
const youTag = mk('tag am', 'you'), onTag = mk('tag', 'every car · at once'), gateTag = mk('tag', '1 gate'), lotTag = mk('tag', '600 cars');
const inout = mk('strip two', '<div class="rw"><span>in · over an hour</span><div class="d">' + '<i></i>'.repeat(10) + '</div></div><div class="rw"><span>out · all at once</span><div class="d">' + '<i></i>'.repeat(10) + '</div></div><div class="f">same gate</div>');
const ioRows = [...inout.querySelectorAll('.d')].map(d => [...d.children]), ioF = inout.querySelector('.f');
inout.querySelector('.f').style.color = '#FFC84A';
const gateB = mk('board', '<div class="t">600 cars · 1 gate · 10 a minute</div><div class="row">the last car waits<b>0</b>min</div><div class="src">an illustration: 600 ÷ 10 = 60</div>');
const gateN = gateB.querySelector('b');
const xmrChip = mk('chip', 'XMR1 · <b>≈$500 → $1</b> · as of 20 Nov 2026');
const rehookChip = mk('chip am', 'the price on screen');
const soldB = mk('board', '<div class="t">what one account sold · 20 Nov 2026</div><div class="row" style="font-size:30px">364,000 tokens · 388 buyers</div><div class="src">price on screen × tokens ≈ $180M · paid $13.5M · CoinDesk, Decrypt</div>');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Car park: an illustration (600 cars, one gate, 10 a minute). XMR1: CoinDesk and Decrypt, 20 Nov 2026;\nits issuer blames a hacked server. A dated example of how prices work, not advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.7, 0.01, 0.3), 1);
  const y = youAt(t);
  putW(youTag, proj(y[0], y[3] ? 2.95 : 2.25, y[2]), Math.max(win(t, -1, T.turn - 0.05, 0.01, 0.2), win(t, T.gate + 0.3, T.maybe1 - 0.1, 0.25, 0.3)), 1);
  putW(onTag, proj(-12, 3.4, laneZ(7)), win(t, T.beat2 + 0.3, T.nobody - 0.05, 0.15, 0.2), pop(t, T.beat2 + 0.3));
  setTxt(gateTag, t < T.b11 ? '1 gate' : 'same gate');
  putW(gateTag, proj(XG, 4.4, -3.2), Math.max(win(t, T.nobody + 0.3, T.turn, 0.15, 0.2), win(t, T.six + 0.25, T.b6 - 0.1, 0.2, 0.2), win(t, T.gate, T.maybe1 - 0.1, 0.2, 0.3)), t < T.b11 ? pop(t, T.nobody + 0.3) : pop(t, T.gate));
  putW(lotTag, proj(slotX(3), 4.2, laneZ(2)), win(t, T.six, T.b6 - 0.1, 0.2, 0.2), pop(t, T.six));
  put(turnChip, W / 2, 472, win(t, T.turn + 0.1, T.why - 0.1, 0.2, 0.2), pop(t, T.turn + 0.1));
  // in over an hour, out all at once
  { const o = win(t, T.came - 0.15, T.b5 + 0.1, 0.22, 0.25);
    ioRows[0].forEach((e, i) => setCls(e, t >= T.came + i * (T.hour1 + 0.25 - T.came) / 9 ? 'g' : ''));
    ioRows[1].forEach(e => setCls(e, t >= T.once - 0.02 ? 'r' : ''));
    ioF.style.opacity = seg(t, T.once + 0.25, T.once + 0.5).toFixed(2); put(inout, W / 2, 1150, o, pop(t, T.came - 0.15)); }
  // the gate: 600 cars at 10 a minute
  { const o = win(t, T.six - 0.1, T.b6 - 0.1, 0.22, 0.25), n = Math.round(60 * eo(seg(t, T.last, T.hour2 + 0.25))); setTxt(gateN, String(n)); put(gateB, W / 2, 1230, o, pop(t, T.six - 0.1)); }
  // chips: one line that says where we are
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.prices, T.b7 - 0.1, 'a price · one buyer at a time']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  put(xmrChip, W / 2, 472, win(t, T.xmr - 0.1, T.rehook - 0.15, 0.2, 0.2), pop(t, T.xmr - 0.1));
  put(rehookChip, W / 2, 412, win(t, T.price9, T.b10 - 0.1, 0.18, 0.2), pop(t, T.price9));
  put(soldB, W / 2, 1360, win(t, T.buyers - 0.1, T.b11 - 0.1, 0.22, 0.25), pop(t, T.buyers - 0.1));
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 940, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  // people
  for (const w of WALK) { if (w.you) continue; const p = walkerAt(w, t); w.g.visible = p[3] > 0.01; if (!w.g.visible) continue; const moving = t > w.t0 && t < w.t0 + w.tot / w.sp; w.g.position.set(p[0], moving ? Math.abs(Math.sin(t * 9 + w.ph)) * 0.08 : 0, p[1]); w.g.rotation.y = p[2]; w.g.scale.setScalar(p[3]); }
  { const p = walkerAt(YOUW, t), sc = 1 - c01((t - youIn + 0.2) / 0.3); YOUW.g.visible = sc > 0.01; YOUW.g.position.set(p[0], t < YOUW.t0 + YOUW.tot / YOUW.sp ? Math.abs(Math.sin(t * 9)) * 0.08 : 0, p[1]); YOUW.g.rotation.y = p[2]; YOUW.g.scale.setScalar(Math.max(0.001, sc)); }
  // cars
  for (const c of CARS) {
    const p = carPos(c, t); c.g.visible = p[0] < XG + 120; if (!c.g.visible) continue;
    const on = c.you ? seg(t, youIn + 0.1, youIn + 0.3) : seg(t, c.on, c.on + 0.1), flash = c.you ? 0 : win(t, c.on, c.on + 0.55, 0.05, 0.45);
    c.g.position.set(p[0], on > 0 ? 0.014 * Math.sin(t * 47 + c.ph) : 0, p[1]); c.g.rotation.y = p[2];
    c.tl.material.opacity = on * (0.62 + 0.3 * night) + 0.4 * flash; c.tl.scale.set(2.8 * (1 + 0.5 * flash), 1.5 * (1 + 0.5 * flash), 1);
    c.hl.material.opacity = on * (0.28 + 0.62 * night) + 0.25 * flash;
  }
  YOU_CAR.emissiveIntensity = 0.12 + 0.45 * night;
  { const y = youAt(t); youRing.position.set(y[0] + (y[3] ? 0 : 0.1), 0.06, y[2]); if (y[3]) youRing.scale.set(3.6 + 0.12 * Math.sin(t * 5), 1, 2.35 + 0.08 * Math.sin(t * 5)); else youRing.scale.setScalar(1.25 + 0.08 * Math.sin(t * 5)); youLight.position.set(y[0], 4.0, y[2]); youLight.intensity = 30 * night; }
  // the gate
  { const l = gateLift(t); armG.rotation.x = -1.35 * eio(l); const gr = l > 0.4; gateLampM.color.setRGB(gr ? 0.23 : 1, gr ? 0.88 : 0.29, gr ? 0.55 : 0.23); gateGlow.material.color.copy(gateLampM.color); gateGlow.material.opacity = 0.35 + 0.5 * night; }
  drawScreen(t); scGlow.material.opacity = 0.08 + 0.32 * night;
  for (const g of LAMPS) g.material.opacity = 0.85 * night; for (const g of TOWER) g.material.opacity = 0.2 + 0.7 * night;
  setCamera(t);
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
  const boxes = [[XS - 0.2, XS + 1.2, -SCW / 2 - 0.6, SCW / 2 + 0.6, 0, SCY + SCH / 2 + 0.6, 'screen'], [XA - RA - 3, XA + RA + 3, -RA - 3, RA + 3, 0, 17, 'venue'], [XG - 1.0, XG + 1.7, -6.6, -2.8, 0, 3.0, 'booth']];
  for (let j = 0; j < NL; j++) boxes.push([X0L, XF + 2.5, laneZ(j) - 1.2, laneZ(j) + 1.2, 0, 2.2, 'lane ' + j]);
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', gates: EV.filter(e => e.t < DUR).map(e => r3(e.t)), lights: CARS.filter(c => !c.you).map(c => r3(c.on)).sort((a, b) => a - b),
  steps: Array.from({ length: 12 }, (_, i) => r3(stepT(i))), youIn: r3(youIn), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
