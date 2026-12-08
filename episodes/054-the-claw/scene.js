// The Claw (episode 54, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a row of claw machines under a striped canopy on a seaside pier, a Ferris wheel across the water.
// The picture changes meaning, not place: the back wall of your machine turns into a price chart (target at the top, stop at the
// bottom), the owner's grip setting shows as fifteen bulbs on the marquee, and in the end the toy hangs halfway to the chute in
// front of a trade that is halfway to its target.
import * as THREE from 'three';
import { SKIN, rng, GB, person, MAT, CLAW, clawCabinet, plushGeo, ferrisWheel } from './kit.js';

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
const R = rng(20261254);
const OPEN = Object.assign({ words: 'question', text: 'banner', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
// text: banner → the headline sits at y 205-430 for the whole video; everything else in the top band moves down by SH so nothing sits under it.
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.55,                                                                    // the second event: the toy slips out of the claw halfway to the chute
  claw1: wt(1, 'claw') - 0.05, let1: wt(1, 'let') - 0.05, win1: wt(1, 'win?') - 0.05,
  turn: S(2) - 0.05, trades: wt(2, 'trades') - 0.1,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, owner: wt(4, 'owner') - 0.1, grip4: wt(4, 'grip:') - 0.1, full: wt(4, 'full') - 0.1, once: wt(4, 'once') - 0.1, fifteen: wt(4, 'fifteen') - 0.1, goes: wt(4, 'goes') - 0.1,
  b5: S(5) - 0.05, rest: wt(5, 'rest') - 0.1, lifts: wt(5, 'lifts') - 0.05, slip5: wt(5, 'slip') - 0.02,
  b6: S(6) - 0.05, slip6: wt(6, 'slip') - 0.1, paying: wt(6, 'paying:') - 0.1, people: wt(6, 'people') - 0.1, near6: wt(6, 'near') - 0.1, third: wt(6, 'third') - 0.1, games: wt(6, 'games') - 0.1,
  b7: S(7) - 0.05, trade7: wt(7, 'trade') - 0.1, nobody: wt(7, 'nobody') - 0.1, chance: wt(7, 'chance') - 0.1,
  rehook: S(8) - 0.05, slip8: wt(8, 'slip') - 0.1, nearly: wt(8, 'nearly') - 0.05, had: wt(8, 'had') - 0.05,
  b9: S(9) - 0.05, coin: wt(9, 'coin') - 0.1, one9: wt(9, 'one') - 0.1, three: wt(9, 'three') - 0.1, half9: wt(9, 'halfway') - 0.1, target9: wt(9, 'target') - 0.1,
  b10: S(10) - 0.05, toy10: wt(10, 'toy') - 0.1, half10a: wt(10, 'halfway', 0) - 0.1, chute: wt(10, 'chute') - 0.1, trade10: wt(10, 'trade') - 0.1, half10b: wt(10, 'halfway', 1) - 0.1, target10: wt(10, 'target') - 0.1,
  b11: S(11) - 0.05, maybe1: wt(11, 'maybe', 0) - 0.1, close: wt(11, 'close') - 0.02, maybe2: wt(11, 'maybe', 1) - 0.1, almost: wt(11, 'almost') - 0.1, losing: wt(11, 'losing') - 0.1,
  end: E(11),
};
T.use = T.end + 0.3;
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 140, 900);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.3, 2600);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 900; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 330, 48, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.5, 0, 0.15, 315, 24, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.6, 0xA98AC0, 0x8A5A44, 1.25, 0.1, 0.55, 300, 9, 0xFFB060, 50),
  DUSK: P(0x1C2258, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.8, 0x5A62B0, 0x3A2A40, 1.2, 0.5, 0.85, 296, 30, 0xFFF4D6, 30),
};
// one afternoon on the pier: bright while you play, golden from the coin flip, sunset on the last line
const SKY = [[0, 'DAY'], [T.b7, 'DAY'], [T.b9 + 0.5, 'GOLDEN'], [T.b10 + 1.0, 'GOLDEN'], [T.b11 - 0.2, 'SUNSET'], [T.b11 + 3.2, 'DUSK'], [DUR + 1, 'DUSK']];
const sky = {};
function skyAt(t) {
  let i = 0; while (i < SKY.length - 2 && t >= SKY[i + 1][0]) i++;
  const a = PRE[SKY[i][1]], b = PRE[SKY[i + 1][1]], u = sm(SKY[i][0], SKY[i + 1][0], t);
  for (const k in a) sky[k] = Array.isArray(a[k]) ? [lerp(a[k][0], b[k][0], u), lerp(a[k][1], b[k][1], u), lerp(a[k][2], b[k][2], u)] : lerp(a[k], b[k], u);
  return sky;
}
const domeG = new THREE.SphereGeometry(2200, 24, 14); domeG.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(domeG.attributes.position.count * 3), 3));
const dome = new THREE.Mesh(domeG, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false })); dome.renderOrder = -10; scene.add(dome);
function paintSky(s) {
  const p = domeG.attributes.position, c = domeG.attributes.color;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 2200; let r, g, b;
    if (y <= 0) { r = s.hor[0]; g = s.hor[1]; b = s.hor[2]; }
    else if (y < 0.25) { const u = y / 0.25; r = lerp(s.hor[0], s.mid[0], u); g = lerp(s.hor[1], s.mid[1], u); b = lerp(s.hor[2], s.mid[2], u); }
    else { const u = Math.min(1, (y - 0.25) / 0.6); r = lerp(s.mid[0], s.top[0], u); g = lerp(s.mid[1], s.top[1], u); b = lerp(s.mid[2], s.top[2], u); }
    c.setXYZ(i, r, g, b);
  }
  c.needsUpdate = true;
}
const starG = new THREE.BufferGeometry(); { const a = []; for (let i = 0; i < 600; i++) { const u = R(), th = R() * Math.PI * 2, y = 0.08 + 0.92 * u, r = Math.sqrt(1 - y * y); a.push(r * Math.cos(th) * 1900, y * 1900, r * Math.sin(th) * 1900); } starG.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); }
const starM = new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false, toneMapped: false });
const stars = new THREE.Points(starG, starM); scene.add(stars);
function radial(inner, outer) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
const GLOWTX = radial('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)');
const orbM = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false, depthWrite: false });
const orb = new THREE.Mesh(new THREE.CircleGeometry(1, 28), orbM); scene.add(orb);
const haloM = new THREE.MeshBasicMaterial({ map: radial('rgba(255,255,255,0.55)', 'rgba(255,255,255,0)'), transparent: true, fog: false, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending });
const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), haloM); scene.add(halo);

// ───────────────────────── the pier: deck along x, the row of machines at z = MZ facing +z, a railing and the sea behind them
const { W: CW, D: CD, B: CB, G: CG, H: CH } = CLAW;
const MZ = -3.0, FRONT = MZ + CD / 2;                                               // your machine stands at x = 0
const deck = new GB();
deck.box(80, 0.3, 46, 0xC9A27A, 0, -0.15, 17.5);                                    // the deck (z -5.5 .. 40.5)
for (let z = -5.3; z < 40; z += 0.42) deck.box(80, 0.02, 0.03, 0xB08A62, 0, 0.005, z); // plank lines
deck.box(80, 1.6, 0.5, 0x8A6A48, 0, -0.95, -5.75);                                  // the pier's edge over the water
for (let x = -39; x <= 39; x += 1.6) { deck.box(0.12, 1.05, 0.12, 0xF6EFE2, x, 0.52, -5.25); }   // railing posts
deck.box(80, 0.08, 0.1, 0xF6EFE2, 0, 1.06, -5.25); deck.box(80, 0.06, 0.08, 0xF6EFE2, 0, 0.55, -5.25);
// the canopy over the machines: posts at the ends, a striped roof sloping to the front, a scalloped valance
for (const x of [-7.4, 7.4]) for (const z of [-4.5, -1.3]) deck.box(0.16, 3.4, 0.16, 0xF6EFE2, x, 1.7, z);
for (let k = 0; k < 30; k++) { const x = -7.5 + k * 0.5 + 0.25; deck.box(0.5, 0.08, 3.6, k % 2 ? 0xF6EFE2 : 0xD8352E, x, 3.46, -2.9, 0.12, 0, 0); }
for (let k = 0; k < 30; k++) { const x = -7.5 + k * 0.5 + 0.25; deck.cone(0.26, 0.34, 3, k % 2 ? 0xF6EFE2 : 0xD8352E, x, 3.1, -1.12, Math.PI, 0, 0); }
deck.box(15.2, 0.14, 0.12, 0xF6EFE2, 0, 3.26, -1.1);
// benches and lamp posts along the front of the deck
for (const x of [-6, 6]) { deck.box(1.8, 0.08, 0.5, 0x8A5A3A, x, 0.48, 4.8); deck.box(1.8, 0.5, 0.08, 0x8A5A3A, x, 0.78, 5.05); for (const dx of [-0.75, 0.75]) deck.box(0.08, 0.48, 0.45, 0x4A4E58, x + dx, 0.24, 4.8); }
const deckM = deck.mesh(); deckM.castShadow = false; scene.add(deckM);
// the sea, a far shore, a second pier with the Ferris wheel
const sea = new THREE.Mesh(new THREE.PlaneGeometry(5000, 5000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x3A9CC8 })); sea.position.y = -1.6; scene.add(sea);
const waves = new GB(); { const rr = rng(54); for (let i = 0; i < 160; i++) waves.box(1.2 + rr() * 2.4, 0.02, 0.12, 0xBFE6F6, -120 + rr() * 240, -1.57, -8 - rr() * 160); }
const wavesM = waves.mesh(); wavesM.castShadow = false; scene.add(wavesM);
{ const s = new GB(); s.box(2000, 3, 60, 0xE8D3A8, 0, -1.2, -560); for (let i = 0; i < 14; i++) s.cone(40 + (i * 37) % 50, 26 + (i * 13) % 30, 5, 0x9FB8A0, -700 + i * 105, 8, -590 - (i * 23) % 40); scene.add(s.mesh()); }
const FW = ferrisWheel(17); FW.g.position.set(-36, 0, -92); FW.g.rotation.y = 0.35; scene.add(FW.g);
{ const p = new GB(); p.box(44, 0.6, 14, 0xC9A27A, -36, -0.3, -92); p.box(44, 1.6, 0.4, 0x8A6A48, -36, -0.95, -85); for (const x of [-50, -40, -30, -20]) p.box(3.2, 3.6, 3.2, [0xF2C230, 0x3FA7E0, 0xE8508A, 0x4CC38A][(x / 10 + 5) & 3], x, 1.8, -96); scene.add(p.mesh()); }

// ───────────────────────── the machines: seven in a row, yours (pink) in the middle
const MX = [-4.8, -3.2, -1.6, 0, 1.6, 3.2, 4.8];
const MCOL = [0x3FA7E0, 0xF2C230, 0x4CC38A, 0xE8508A, 0x8A5CD6, 0xF07A3A, 0x2FB8B0];
const TOYC = [0x2FC4C0, 0xF7D24A, 0xF28AB0, 0x7FB8F0, 0xB58AE0, 0x8AD07A, 0xF5A05A, 0xFFFFFF];
const glassM = new THREE.MeshLambertMaterial({ color: 0xD6EEFA, transparent: true, opacity: 0.14, depthWrite: false });
const shineM = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.16, depthWrite: false, toneMapped: false });
const PLUSH = TOYC.map(c => plushGeo(0.17, c)), PRIZE_G = plushGeo(0.19, 0x2FC4C0, { bow: 0xFFFFFF }), PRIZE3_G = plushGeo(0.19, 0xF28AB0, { bow: 0xFFFFFF });
const toyMesh = (g, x, y, z, ry = 0) => { const m = new THREE.Mesh(g, MAT); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; scene.add(m); return m; };
const PILE = [];     // [x, z] offsets of the toys on the floor of each machine (the chute corner left clear)
{ const rr = rng(5454); for (let i = 0; i < 40 && PILE.length < 15; i++) { const x = -0.52 + rr() * 0.8, z = -0.45 + rr() * 0.82; if (x > 0.12 && z > 0.02) continue; if (PILE.some(p => Math.hypot(p[0] - x, p[1] - z) < 0.27)) continue; PILE.push([x, z, rr()]); } }
const bulbs = [];
MX.forEach((x, k) => {
  const m = clawCabinet(MCOL[k]); m.rotation.y = -Math.PI / 2; m.position.set(x, 0, MZ); scene.add(m);
  // glass: front and both sides, with two light streaks on the front
  const gw = CG - CB;
  const gf = new THREE.Mesh(new THREE.PlaneGeometry(CW - 0.1, gw - 0.02), glassM); gf.position.set(x, (CB + CG) / 2, FRONT - 0.01); gf.renderOrder = 3; scene.add(gf);
  for (const s of [-1, 1]) { const gs = new THREE.Mesh(new THREE.PlaneGeometry(CD - 0.1, gw - 0.02), glassM); gs.rotation.y = Math.PI / 2; gs.position.set(x + s * (CW / 2 - 0.02), (CB + CG) / 2, MZ); gs.renderOrder = 3; scene.add(gs); }
  for (const [dx, w] of [[-0.3, 0.09], [-0.16, 0.04]]) { const sh = new THREE.Mesh(new THREE.PlaneGeometry(w, gw * 0.9), shineM); sh.position.set(x + dx, (CB + CG) / 2, FRONT); sh.rotation.z = -0.5; sh.renderOrder = 4; scene.add(sh); }
  // the back wall: a coloured panel (yours gets the canvas)
  if (x !== 0) { const bw = new THREE.Mesh(new THREE.PlaneGeometry(CW - 0.12, gw - 0.08), new THREE.MeshLambertMaterial({ color: new THREE.Color(MCOL[k]).lerp(new THREE.Color(0xFFFFFF), 0.55) })); bw.position.set(x, (CB + CG) / 2, MZ - CD / 2 + 0.035); scene.add(bw); }
  // toys
  const rr = rng(100 + k);
  PILE.forEach(([px, pz, q], i) => { if (x === 0 && i === 3) return; toyMesh(PLUSH[(i + k * 3) % PLUSH.length], x + px, CB + 0.19 + (i % 4 === 0 ? 0.2 : 0), MZ + pz, (rr() - 0.5) * 1.6); });
  // marquee bulbs along the bottom edge
  for (let i = 0; i < 15; i++) bulbs.push({ k, i, x: x - 0.56 + i * 0.08, y: CG + 0.07, z: FRONT + 0.02 });
  // the other machines' claws parked over their chutes
  if (x !== 0) { const c = new GB(); c.box(0.18, 0.08, 0.18, 0x3A3E48, x + 0.45, CG - 0.08, FRONT - 0.25); c.cyl(0.008, 0.008, 0.12, 4, 0x9AA2AE, x + 0.45, CG - 0.18, FRONT - 0.25); c.cyl(0.07, 0.07, 0.08, 8, 0xC9CED6, x + 0.45, CG - 0.27, FRONT - 0.25);
    for (let j = 0; j < 3; j++) { const a = j * 2.094; c.box(0.03, 0.22, 0.03, 0xB8BEC8, x + 0.45 + Math.cos(a) * 0.08, CG - 0.38, FRONT - 0.25 + Math.sin(a) * 0.08, Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); }
    c.box(CW - 0.16, 0.04, 0.04, 0x9AA2AE, x, CG - 0.06, FRONT - 0.25); scene.add(c.mesh()); }
});
const bulbG = new THREE.IcosahedronGeometry(0.026, 1), bulbM = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, toneMapped: false });
const bulbIM = new THREE.InstancedMesh(bulbG, bulbM, bulbs.length); bulbIM.frustumCulled = false; scene.add(bulbIM);
{ const m4 = new THREE.Matrix4(); bulbs.forEach((b, i) => { bulbIM.setMatrixAt(i, m4.makeTranslation(b.x, b.y, b.z)); bulbIM.setColorAt(i, new THREE.Color(0xFFF0C0)); }); bulbIM.instanceColor.needsUpdate = true; }
// string lights along the canopy's front edge
const strG = new THREE.IcosahedronGeometry(0.05, 1), strIM = new THREE.InstancedMesh(strG, new THREE.MeshBasicMaterial({ color: 0xFFFFFF, toneMapped: false }), 40); strIM.frustumCulled = false; scene.add(strIM);
{ const m4 = new THREE.Matrix4(); for (let i = 0; i < 40; i++) { const x = -7.4 + i * (14.8 / 39); strIM.setMatrixAt(i, m4.makeTranslation(x, 3.0 - 0.12 * Math.sin((i % 4) / 4 * Math.PI), -1.05)); strIM.setColorAt(i, new THREE.Color([0xFFD27A, 0xFF8A8A, 0x8AD0FF, 0xA0F0A0][i % 4])); } strIM.instanceColor.needsUpdate = true; }

// ───────────────────────── your machine: the claw (gantry bar, carriage, cable, hub, three prongs) and the prize toys
const HOME = [0.45, FRONT - 0.25], TOP = CG - 0.17, HANG = 0.27;                    // the claw parks over the chute; hub height at the top; toy centre below the hub
const barM = new THREE.Mesh(new THREE.BoxGeometry(CW - 0.16, 0.04, 0.04), new THREE.MeshLambertMaterial({ color: 0x9AA2AE })); scene.add(barM);
const carM = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.18), new THREE.MeshLambertMaterial({ color: 0x3A3E48 })); scene.add(carM);
const cabM = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 4), new THREE.MeshLambertMaterial({ color: 0x9AA2AE })); scene.add(cabM);
const hubMat = new THREE.MeshLambertMaterial({ color: 0xC9CED6, emissive: 0xF7A600, emissiveIntensity: 0 });
const hubM = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.09, 10), hubMat); hubM.castShadow = true; scene.add(hubM);
const prongs = [0, 1, 2].map(j => { const pv = new THREE.Group(), g = new THREE.Group(); const b = new GB(); b.box(0.03, 0.24, 0.03, 0xFFFFFF, 0, -0.12, 0); b.box(0.03, 0.08, 0.03, 0xFFFFFF, -0.025, -0.26, 0, 0, 0, 0.7);
  const m = new THREE.Mesh(b.geo(), hubMat); m.castShadow = true; pv.add(m); pv.position.x = 0.065; g.add(pv); g.rotation.y = j * 2.094; scene.add(g); return { g, pv }; });
const prize = toyMesh(PRIZE_G, 0, 0, 0), prize3 = toyMesh(PRIZE3_G, 0, 0, 0);
const clawGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWTX, color: 0xFFC83A, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); clawGlow.scale.setScalar(0.9); scene.add(clawGlow);
// the claw's moves: keys of [time, x, z, hub height, open (0 closed .. 1 open)]
const P1 = [-0.4, MZ - 0.2], R1 = [0.0, MZ + 0.05], R2 = [0.16, MZ - 0.1], P3 = [-0.38, MZ - 0.27], R3 = [-0.08, MZ + 0.08];
const toyY = CB + 0.36;                                                              // a toy sitting on top of the pile
const hv = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const H1 = hv(P1, HOME, 0.5), S2pt = hv(R1, HOME, 0.32), H3 = hv(P3, HOME, 0.5);
T.slipA = T.beat2; T.slipB = T.slip5; T.slipC = T.close;
const CK = [
  [0, P1[0], P1[1], TOP - 0.24, 0], [0.42, P1[0], P1[1], TOP, 0], [T.slipA, H1[0], H1[1], TOP, 0],                         // frame 0: the toy already rising; halfway at beat 2
  [2.55, HOME[0], HOME[1], TOP, 0], [2.75, HOME[0], HOME[1], TOP, 1], [3.6, HOME[0], HOME[1], TOP, 1], [4.0, HOME[0], HOME[1], TOP, 0],   // on to the chute, opens on nothing
  [T.full - 0.05, HOME[0], HOME[1], TOP, 0], [T.full + 0.25, HOME[0], HOME[1], TOP, 0.55], [T.full + 0.6, HOME[0], HOME[1], TOP, 0],      // "full strength": it flexes, gold
  [T.rest - 0.05, HOME[0], HOME[1], TOP, 0], [T.rest + 0.15, HOME[0], HOME[1], TOP, 1], [T.lifts - 0.62, R1[0], R1[1], TOP, 1],         // the rest of the time: over the toy
  [T.lifts - 0.2, R1[0], R1[1], toyY + HANG - 0.02, 1], [T.lifts - 0.04, R1[0], R1[1], toyY + HANG - 0.02, 0], [T.lifts + 0.45, R1[0], R1[1], TOP, 0],
  [T.slipB, S2pt[0], S2pt[1], TOP, 0], [T.slipB + 0.5, HOME[0], HOME[1], TOP, 0], [T.slipB + 0.7, HOME[0], HOME[1], TOP, 0.7], [T.slipB + 1.4, HOME[0], HOME[1], TOP, 0],
  [T.b9 + 2.4, HOME[0], HOME[1], TOP, 0], [T.b9 + 3.1, P3[0], P3[1], TOP, 1], [T.b9 + 3.5, P3[0], P3[1], toyY + HANG - 0.02, 1], [T.b9 + 3.65, P3[0], P3[1], toyY + HANG - 0.02, 0],
  [T.b9 + 4.2, P3[0], P3[1], TOP, 0], [T.toy10, P3[0], P3[1], TOP, 0], [T.half10a + 0.1, H3[0], H3[1], TOP, 0], [T.slipC, H3[0], H3[1], TOP, 0],                // halfway, and it holds there
  [T.slipC + 0.6, HOME[0], HOME[1], TOP, 0], [T.slipC + 0.85, HOME[0], HOME[1], TOP, 0.8], [DUR + 1, HOME[0], HOME[1], TOP, 0.8],
];
function clawAt(t) { let i = 0; while (i < CK.length - 2 && t >= CK[i + 1][0]) i++; const a = CK[i], b = CK[i + 1], u = sm(a[0], b[0], t); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u), lerp(a[4], b[4], u)]; }
// a toy in the claw, then falling when the grip gives (gravity, one small bounce, rolling to where it lands)
function fallAt(t, t0, from, to) { const fall = Math.sqrt(2 * (from[1] - to[1]) / 9.8), u = (t - t0) / fall;
  if (u < 1) return [lerp(from[0], to[0], u * 0.7), from[1] - 0.5 * 9.8 * (t - t0) * (t - t0), lerp(from[2], to[2], u * 0.7)];
  const t2 = t - t0 - fall, bt = 0.22, bu = t2 / bt; if (bu < 1) return [lerp(from[0], to[0], 0.7 + 0.3 * bu), to[1] + 0.07 * 4 * bu * (1 - bu), lerp(from[2], to[2], 0.7 + 0.3 * bu)];
  return [to[0], to[1], to[2]]; }
function toyAt(t, which) {
  const c = clawAt(t), held = [c[0], c[2] - HANG, c[1]];
  if (which === 1) {
    if (t < T.slipA) return { p: held, held: true };
    const f = clawAt(T.slipA); if (t < T.lifts - 0.04) return { p: fallAt(t, T.slipA, [f[0], f[2] - HANG, f[1]], [R1[0], toyY, R1[1]]) };
    if (t < T.slipB) return { p: t < T.lifts + 0.05 ? [R1[0], toyY, R1[1]] : held, held: t >= T.lifts + 0.05 };
    const g = clawAt(T.slipB); return { p: fallAt(t, T.slipB, [g[0], g[2] - HANG, g[1]], [R2[0], toyY - 0.04, R2[1]]) };
  }
  if (t < T.b9 + 3.65) return { p: [P3[0], toyY, P3[1]] };
  if (t < T.slipC) return { p: held, held: true };
  const g = clawAt(T.slipC); return { p: fallAt(t, T.slipC, [g[0], g[2] - HANG, g[1]], [R3[0], toyY - 0.02, R3[1]]) };
}

// ───────────────────────── the back wall of your machine: a bright pattern, and the price chart it turns into
const PW = CW - 0.12, PH = CG - CB - 0.08, PY = (CB + CG) / 2, PZ = MZ - CD / 2 + 0.035;
const CV = document.createElement('canvas'); CV.width = 560; CV.height = 490; const cg = CV.getContext('2d');
const CTX = new THREE.CanvasTexture(CV); CTX.colorSpace = THREE.SRGBColorSpace;
const panel = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshBasicMaterial({ map: CTX, toneMapped: false })); panel.position.set(0, PY, PZ); scene.add(panel);
const LV = { stop: 0.5, entry: 0.64, half: 0.74, target: 0.84 };                    // chart levels, as fractions of the panel height from the bottom (all above the pile of toys)
const LU = u => LV.stop + u * (LV.target - LV.stop), UE = (LV.entry - LV.stop) / (LV.target - LV.stop), UH = (LV.half - LV.stop) / (LV.target - LV.stop);   // u: 0 = stop, 1 = target
const cy = f => CV.height * (1 - f), cxp = f => CV.width * f;
const wy = f => PY - PH / 2 + f * PH, wx = f => -PW / 2 + f * PW;                    // the same levels in the world
// price paths (x fraction, level), drawn up to a progress
function jag(pts, seed, amp = 0.012, n = 7) { const rr = rng(seed), out = [pts[0]]; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; for (let k = 1; k <= n; k++) { const u = k / n; out.push([lerp(x0, x1, u), lerp(y0, y1, u) + (k < n ? (rr() - 0.5) * 2 * amp : 0)]); } } return out; }
const PATH1 = jag([[0.06, LU(UE)], [0.2, LU(0.55)], [0.34, LU(0.7)], [0.5, LU(0.88)], [0.58, LU(0.94)], [0.66, LU(0.74)], [0.78, LU(0.36)], [0.9, LV.stop]], 11, 0.01);
const PATH2 = jag([[0.06, LU(UE)], [0.14, LU(0.47)], [0.22, LU(0.37)], [0.3, LU(0.46)], [0.42, LU(0.64)], [0.54, LU(0.84)], [0.62, LU(0.95)], [0.7, LU(0.72)], [0.8, LU(0.3)], [0.9, LV.stop]], 23, 0.01);
const PATH3 = jag([[0.06, LU(UE)], [0.18, LU(0.52)], [0.3, LU(0.62)], [0.42, LU(UH)], [0.52, LU(UH) + 0.004], [0.62, LU(UH) - 0.004], [0.74, LU(0.38)], [0.9, LV.stop]], 37, 0.007);
const PEAK1 = 4, PEAK2 = 6, PEAK3 = 5;                                               // the key point after which each path falls (red)
function lenOf(path) { let L = [0]; for (let i = 1; i < path.length; i++) L.push(L[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], (path[i][1] - path[i - 1][1]) * 0.9)); return L; }
const L1 = lenOf(PATH1), L2 = lenOf(PATH2), L3 = lenOf(PATH3);
function strokePath(path, L, prog, peakX, colUp, colDn) {         // prog: 0..1 of the path's length; the part after peakX is red
  const lim = prog * L[L.length - 1]; let last = null; const pts = [];
  for (let i = 0; i < path.length; i++) { if (L[i] <= lim) pts.push(path[i]); else { const a = path[i - 1], b = path[i], u = (lim - L[i - 1]) / (L[i] - L[i - 1]); pts.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u)]); break; } }
  if (pts.length < 2) return pts[0] || path[0];
  cg.lineJoin = 'round'; cg.lineCap = 'round';
  for (const [col, w] of [['rgba(0,0,0,0.35)', 15], [null, 9]]) {
    let started = false, curCol = null;
    for (let i = 1; i < pts.length; i++) { const c = col || (pts[i][0] > peakX + 0.001 ? colDn : colUp); if (c !== curCol) { if (started) cg.stroke(); cg.beginPath(); cg.moveTo(cxp(pts[i - 1][0]), cy(pts[i - 1][1])); cg.strokeStyle = c; cg.lineWidth = w; curCol = c; started = true; } cg.lineTo(cxp(pts[i][0]), cy(pts[i][1])); }
    if (started) cg.stroke();
  }
  last = pts[pts.length - 1]; return last;
}
function dashLine(f, col, label, lcol, alpha = 1) { cg.save(); cg.globalAlpha = alpha; cg.setLineDash([18, 12]); cg.strokeStyle = col; cg.lineWidth = 5; cg.beginPath(); cg.moveTo(18, cy(f)); cg.lineTo(CV.width - 18, cy(f)); cg.stroke(); cg.setLineDash([]);
  if (label) { cg.font = '800 30px Figtree, sans-serif'; cg.textAlign = 'left'; cg.textBaseline = 'bottom'; cg.fillStyle = lcol || col; cg.fillText(label, 24, cy(f) - 6); } cg.restore(); }
function drawPattern(a) { cg.save(); cg.globalAlpha = a; const gr = cg.createLinearGradient(0, 0, 0, CV.height); gr.addColorStop(0, '#FF9CC4'); gr.addColorStop(1, '#F25C98'); cg.fillStyle = gr; cg.fillRect(0, 0, CV.width, CV.height);
  cg.fillStyle = 'rgba(255,255,255,0.55)'; for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) { cg.beginPath(); cg.arc(30 + i * 64 + (j % 2) * 32, 28 + j * 62, 9, 0, 7); cg.fill(); }
  cg.fillStyle = '#FFF4C8'; cg.font = '900 78px Figtree, sans-serif'; cg.textAlign = 'center'; cg.textBaseline = 'middle'; cg.fillText('★ WIN ★', CV.width / 2, 92); cg.restore(); }
function drawChartBg(a) { cg.save(); cg.globalAlpha = a; cg.fillStyle = '#0B1026'; cg.fillRect(0, 0, CV.width, CV.height); cg.strokeStyle = 'rgba(255,255,255,0.07)'; cg.lineWidth = 2; for (let i = 1; i < 8; i++) { cg.beginPath(); cg.moveTo(i * 70, 0); cg.lineTo(i * 70, CV.height); cg.stroke(); } for (let j = 1; j < 7; j++) { cg.beginPath(); cg.moveTo(0, j * 70); cg.lineTo(CV.width, j * 70); cg.stroke(); } cg.restore(); }
let chartTip = null;                                                                  // where the drawn line ends (for labels pinned to it)
function chartState(t) {
  // which chart is up, how far its line is drawn
  if (t < T.trades - 0.15) return { mode: 0 };
  if (t < T.why + 0.8) return { mode: 1, a: seg(t, T.trades - 0.2, T.trades + 0.05), path: 1, prog: eio(seg(t, T.trades - 0.1, T.trades + 1.05)), out: seg(t, T.why + 0.4, T.why + 0.8) };
  if (t < T.trade7 - 0.15) return { mode: 0 };
  if (t < T.b10 - 0.3) { const p = t < T.chance ? 0.0 : t < T.rehook ? 0.28 * seg(t, T.chance, T.rehook + 0.1) : t < T.nearly + 0.25 ? lerp(0.28, 0.64, sm(T.rehook, T.nearly + 0.25, t)) : lerp(0.64, 1, sm(T.nearly + 0.3, T.had + 0.75, t));
    return { mode: 2, a: seg(t, T.trade7 - 0.15, T.trade7 + 0.15), path: 2, prog: p, out: seg(t, T.b10 - 0.7, T.b10 - 0.3) }; }
  const p = t < T.half10b + 0.2 ? 0.6 * sm(T.b10 - 0.2, T.half10b + 0.2, t) : t < T.slipC ? lerp(0.6, 0.66, seg(t, T.half10b + 0.2, T.slipC)) : lerp(0.66, 1, sm(T.slipC, T.slipC + 0.8, t));
  return { mode: 3, a: seg(t, T.b10 - 0.3, T.b10), path: 3, prog: p };
}
function drawChart(t) {
  const st = chartState(t); chartTip = null;
  drawPattern(1);
  if (st.mode === 0) { CTX.needsUpdate = true; return st; }
  const a = st.a * (1 - (st.out || 0));
  drawChartBg(a);
  cg.save(); cg.globalAlpha = a;
  dashLine(LV.target, '#3BE08E', 'TARGET'); dashLine(LV.stop, '#FF5A4E', 'STOP');
  cg.strokeStyle = 'rgba(255,255,255,0.35)'; cg.lineWidth = 3; cg.beginPath(); cg.moveTo(18, cy(LV.entry)); cg.lineTo(CV.width - 18, cy(LV.entry)); cg.stroke();
  cg.font = '700 24px Figtree, sans-serif'; cg.textAlign = 'left'; cg.textBaseline = 'top'; cg.fillStyle = 'rgba(255,255,255,0.6)'; cg.fillText('ENTRY', 24, cy(LV.entry) + 5);
  if (st.mode === 3) dashLine(LV.half, '#F7A600', 'HALFWAY', '#FFC84A', seg(t, T.half10b - 0.3, T.half10b));
  const [path, L, pk] = st.path === 1 ? [PATH1, L1, PATH1[PEAK1 * 7][0]] : st.path === 2 ? [PATH2, L2, PATH2[PEAK2 * 7][0]] : [PATH3, L3, PATH3[PEAK3 * 7][0]];
  const tip = strokePath(path, L, Math.max(0.002, st.prog), pk, '#3BE08E', '#FF5A4E');
  // the price dot at the tip
  if (tip) { cg.fillStyle = '#FFFFFF'; cg.beginPath(); cg.arc(cxp(tip[0]), cy(tip[1]), 11, 0, 7); cg.fill(); chartTip = tip; }
  cg.restore(); CTX.needsUpdate = true; return st;
}

// ───────────────────────── people: you at your machine, a friend and a kid watching, players at two other machines, the owner
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70, 0x6A8AD0];
function folk(rr, o = {}) { const p = { robe: TOPS[Math.floor(rr() * TOPS.length)], skin: SKIN[Math.floor(rr() * SKIN.length)], s: 0.93 + rr() * 0.1 }; if (rr() < 0.45) p.hair = HAIR[Math.floor(rr() * HAIR.length)]; else p.short = HAIR[Math.floor(rr() * HAIR.length)]; const m = person(Object.assign(p, o)); scene.add(m); return m; }
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const youM = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }); youM.material = YOU_MAT; scene.add(youM);
const YOU = [-0.34, FRONT + 0.62];
youM.position.set(YOU[0], 0, YOU[1]); youM.rotation.y = Math.PI / 2;               // facing the machine (-z)
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.7, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); youRing.position.set(YOU[0], 0.03, YOU[1]); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 12, 1.3); scene.add(youLight);
const pr = rng(91);
const friend = folk(pr, { robe: 0x3B6FB8 }); friend.position.set(-1.1, 0, FRONT + 0.9); friend.rotation.y = Math.PI / 2 - 0.55;
const kid = folk(pr, { robe: 0x4CC38A, s: 0.7 }); kid.position.set(-1.7, 0, FRONT + 0.55); kid.rotation.y = Math.PI / 2 - 0.3;
const p2 = folk(pr, { robe: 0x7A4FA0 }); p2.position.set(3.22, 0, FRONT + 0.6); p2.rotation.y = Math.PI / 2;
const p3 = folk(pr, { robe: 0xD94F70 }); p3.position.set(-3.22, 0, FRONT + 0.6); p3.rotation.y = Math.PI / 2;
const p4 = folk(pr, { robe: 0x2FA39A }); p4.position.set(5.2, 0, FRONT + 1.3); p4.rotation.y = Math.PI / 2 + 0.6;
const owner = person({ robe: 0x23324A, skin: SKIN[1], short: 0x1C1C22, shirt: 0xE8E2D0 }); scene.add(owner);
const capM = new THREE.Mesh((() => { const b = new GB(); b.cyl(0.28, 0.29, 0.12, 10, 0xD8352E, 0, 0, 0); b.box(0.3, 0.03, 0.34, 0xD8352E, 0.25, -0.05, 0); return b.geo(); })(), MAT); scene.add(capM);
const keysM = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 12), new THREE.MeshLambertMaterial({ color: 0xF2C230, emissive: 0x8A6000, emissiveIntensity: 0.6 })); scene.add(keysM);
const OWN = { in0: T.why - 0.2, at: T.owner - 0.15, out0: T.nobody - 0.15, out1: T.nobody + 1.2 };
function ownerAt(t) { const A = [3.4, FRONT + 1.6], Bp = [1.3, FRONT + 0.95], Cp = [6.5, FRONT + 2.4];
  if (t < OWN.in0) return [A[0] + 4, A[1], 0, false]; if (t < OWN.at) { const u = eio(seg(t, OWN.in0, OWN.at)); return [lerp(A[0] + 2.2, Bp[0], u), lerp(A[1], Bp[1], u), 1, true]; }
  if (t < OWN.out0) return [Bp[0], Bp[1], 0, true]; if (t < OWN.out1) { const u = eio(seg(t, OWN.out0, OWN.out1)); return [lerp(Bp[0], Cp[0], u), lerp(Bp[1], Cp[1], u), 1, true]; } return [Cp[0] + 9, Cp[1], 0, false]; }
// gulls over the water
const GULL = (() => { const b = new GB(); b.box(0.5, 0.04, 0.12, 0xFFFFFF, -0.24, 0, 0, 0, 0, 0.35); b.box(0.5, 0.04, 0.12, 0xFFFFFF, 0.24, 0, 0, 0, 0, -0.35); b.ball(0.08, 0, 0xEDEDED, 0, -0.03, 0); return b.geo(); })();
const gulls = [[-9, 7.2, -12, 1.6, 0], [-3, 8.4, -16, 1.4, 2], [-15, 6.6, -9, 1.8, 4]].map(([x0, y, z, v, ph]) => { const m = new THREE.Mesh(GULL, MAT); m.scale.setScalar(1.3); scene.add(m); return { m, x0, y, z, v, ph }; });

// ───────────────────────── the coin that flips on "chance does" (a big coin over the machine)
const coinTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'); g.fillStyle = '#B87A10'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.fillStyle = '#F7B500'; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.fill(); g.strokeStyle = '#FFD86A'; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 90, 0, 7); g.stroke(); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return { cv, tx }; })();
const flipCoin = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.05, 32), [new THREE.MeshLambertMaterial({ color: 0xC98A1E, emissive: 0x6A4000, emissiveIntensity: 0.4 }), new THREE.MeshBasicMaterial({ map: coinTex.tx, toneMapped: false }), new THREE.MeshBasicMaterial({ map: coinTex.tx, toneMapped: false })]); scene.add(flipCoin);
// a coin into your slot on "paying"
const slotCoin = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.015, 16), new THREE.MeshLambertMaterial({ color: 0xF7B500, emissive: 0xA86A00, emissiveIntensity: 0.6 })); slotCoin.rotation.x = Math.PI / 2; scene.add(slotCoin);

// ───────────────────────── camera path (spherical keys around a target; `dn` = degrees below the middle of the frame where the target sits)
const GLASS = [0.0, 1.55, MZ + 0.05];
const CAM = [
  { t: 0, tg: [0.1, 1.5, -2.45], d: 10.2, az: 18, el: 11, dn: 1.5 },                                              // frame 0: the row of machines on the pier, you at yours, the claw carrying the toy
  { t: 1.4, tg: [0.1, 1.52, -2.5], d: 9.2, az: 16, el: 11, dn: 1.5, mv: 1 },
  { t: 2.25, tg: [0.15, 1.5, -2.85], d: 3.9, az: 16, el: 22, dn: 3, mv: 3 },                                    // in over your shoulder: the toy is down, the claw goes on to the chute
  { t: T.win1 - 0.1, tg: [0.18, 1.5, -2.85], d: 3.6, az: 14, el: 21, dn: 3 },
  { t: T.win1 + 0.3, tg: [0.25, 1.45, -2.8], d: 3.4, az: -16, el: 17, dn: 3, mv: 3 },                           // "win?": the claw opens over the chute, on nothing
  { t: T.trades - 0.12, tg: [0.25, 1.45, -2.8], d: 3.25, az: -14, el: 16, dn: 3 },
  { t: T.trades + 0.3, tg: [0, 1.74, PZ], d: 4.1, az: 0, el: 5, dn: 0, mv: 3 },                                // the turn: the back wall is a price chart
  { t: T.why - 0.05, tg: [0, 1.74, PZ], d: 3.9, az: -3, el: 5, dn: 0 },
  { t: T.why + 0.75, tg: [0.6, 1.6, -2.8], d: 8.0, az: 38, el: 20, dn: 2, mv: 1 },                              // "here's why": up and out, the owner walks in with his keys
  { t: T.owner + 0.35, tg: [0.4, 1.5, -2.2], d: 6.2, az: 22, el: 12, dn: 2, mv: 3 },
  { t: T.full - 0.15, tg: [0.4, 1.55, -2.3], d: 5.8, az: 20, el: 12, dn: 2 },
  { t: T.full + 0.2, tg: [HOME[0], TOP - 0.1, HOME[1]], d: 2.3, az: 14, el: 6, dn: 1, mv: 3 },                  // "full strength": the claw, gold
  { t: T.once - 0.25, tg: [HOME[0], TOP - 0.1, HOME[1]], d: 2.15, az: 16, el: 6, dn: 1 },
  { t: T.once + 0.15, tg: [0, CG + 0.1, FRONT], d: 3.0, az: 6, el: 4, dn: 2, mv: 3 },                           // "once in fifteen goes": the fifteen bulbs, one gold
  { t: T.rest - 0.1, tg: [0, CG + 0.1, FRONT], d: 2.9, az: 4, el: 4, dn: 2 },
  { t: T.rest + 0.35, tg: [0.08, 1.48, MZ + 0.05], d: 3.4, az: 12, el: 10, dn: 2, mv: 3 },                      // the rest of the time: grab, lift, slip
  { t: T.slip5 + 0.55, tg: [0.1, 1.44, MZ + 0.05], d: 3.1, az: 16, el: 11, dn: 2 },
  { t: T.paying - 0.25, tg: [-0.05, 0.95, FRONT + 0.3], d: 3.4, az: 34, el: 14, dn: 3, mv: 3 },                // "paying": another coin into the slot
  { t: T.people - 0.15, tg: [-0.05, 0.95, FRONT + 0.3], d: 3.2, az: 32, el: 14, dn: 3 },
  { t: T.people + 0.5, tg: [-0.2, 1.3, -2.3], d: 10.5, az: 24, el: 11, dn: -6, mv: 1 },                        // the study board over the pier
  { t: T.games + 0.4, tg: [-0.2, 1.3, -2.3], d: 10.0, az: 21, el: 11, dn: -6 },
  { t: T.trade7 + 0.3, tg: [0, 1.74, PZ], d: 4.1, az: 0, el: 5, dn: 0, mv: 3 },                                // "on a trade": the chart again, entry, target, stop
  { t: T.chance - 0.2, tg: [0, 1.74, PZ], d: 4.0, az: -2, el: 5, dn: 0 },
  { t: T.chance + 0.25, tg: [0, 2.3, FRONT + 0.25], d: 5.4, az: 4, el: 2, dn: 1, mv: 3 },                       // "chance does": the coin flips in front of the machine
  { t: T.rehook - 0.05, tg: [0, 2.3, FRONT + 0.25], d: 5.1, az: 3, el: 2, dn: 1 },
  { t: T.rehook + 0.35, tg: [0, 1.74, PZ], d: 3.9, az: -4, el: 5, dn: 0, mv: 3 },                                // rehook: the line climbs to the target... and slips
  { t: T.b9 + 0.1, tg: [0, 1.74, PZ], d: 3.7, az: -6, el: 5, dn: 0 },
  { t: T.b9 + 0.9, tg: [-0.3, 1.4, -2.6], d: 11.5, az: -22, el: 16, dn: -6, mv: 1 },                           // the trades board: wide over the pier, golden light
  { t: T.b10 - 0.45, tg: [-0.3, 1.4, -2.6], d: 10.5, az: -14, el: 14, dn: -6 },
  { t: T.toy10 + 0.15, tg: [0.0, 1.74, MZ - 0.2], d: 4.0, az: 10, el: 5, dn: 0, mv: 3 },                       // the toy halfway to the chute, the trade halfway to its target
  { t: T.b11 - 0.05, tg: [0.0, 1.74, MZ - 0.2], d: 3.8, az: 6, el: 5, dn: 0 },
  { t: T.b11 + 1.4, tg: [-0.1, 1.25, -2.0], d: 7.5, az: 26, el: 9, dn: 1, mv: 1 },                              // out to you at the machine at sunset
  { t: DUR + 0.4, tg: [-0.1, 1.25, -2.0], d: 8.6, az: 22, el: 9, dn: 1 },
];
if (QP.get('c0')) { const o = JSON.parse(QP.get('c0')); for (let i = 0; i < 3 && i < CAM.length; i++) if (o[i]) Object.assign(CAM[i], o[i]); }      // test hook: override the first keys
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const d = lerp(a.d, b.d, u), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.012 * Math.min(d, 40), Math.sin(t * 1.3 + 1) * 0.008 * Math.min(d, 40)];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 0.6), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, banner, labels, boards)
const css = document.createElement('style');
css.textContent = `.tag.red{color:#fff;background:#E0342C;border-color:#E0342C}.tag.red b{color:#fff}
.tag.gr{color:#06281A;background:#3BE08E;border-color:#3BE08E}.tag.gr b{color:#06281A}
.tag.gold{color:#1C1300;background:#FFD24A;border-color:#FFD24A}.tag.gold b{color:#1C1300}
.chip.am b{color:#1C1300}
.bd{width:900px;box-sizing:border-box;padding:26px 30px 24px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5)}
.bd .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#FFD27A}
.bd .sl{display:flex;align-items:center;gap:18px;margin-top:22px}
.bd .sl .k{width:120px;text-align:right;font:800 30px/1 'Figtree',sans-serif;color:#fff}
.bd .sl .bar{flex:1;height:44px;border-radius:12px;background:rgba(255,255,255,.08);overflow:hidden;position:relative}
.bd .sl .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#9AA2AE,#F7A600);border-radius:12px}
.bd .sl .v{width:130px;text-align:left;font:800 36px/1 'JBM',monospace;color:#FFC84A}
.bd .dots{margin-top:22px;line-height:0}
.bd .dots i{display:inline-block;width:38px;height:38px;margin:0 5px;border-radius:50%;background:#4A4E58;border:3px solid #6A6E78;box-sizing:border-box}
.bd .dots i.g{background:#FFD24A;border-color:#FFF0A0;box-shadow:0 0 18px rgba(255,210,74,.9)}
.bd .f{margin-top:18px;font:700 32px/1.2 'Figtree',sans-serif;color:#fff}.bd .f b{font:800 36px/1 'JBM',monospace;color:#FFC84A;margin:0 4px}
.bd .s{margin-top:14px;font:500 20px/1.3 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62)}
.bd .br{display:flex;align-items:center;gap:16px;margin-top:22px}
.bd .br .w{width:290px;text-align:right;font:700 30px/1.1 'Figtree',sans-serif;color:#fff}
.bd .br .bar{flex:1;height:46px;border-radius:12px;background:rgba(255,255,255,.08);overflow:hidden}
.bd .br .bar i{display:block;height:100%;width:0;background:#9AA2AE;border-radius:12px}
.bd .br.hi .bar i{background:#F7A600}
.bd .br .g{width:96px;text-align:left;font:800 42px/1 'JBM',monospace;color:#fff}
.bd .br.hi .g{color:#FFC84A}
.bd svg{display:block;margin:16px auto 0}
.bd .big{margin-top:14px;font:800 40px/1.15 'Figtree',sans-serif;color:#fff}.bd .big b{font:800 54px/1 'JBM',monospace;color:#FFC84A;margin-right:10px}`;
document.head.appendChild(css);
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }      // screen positions are written as if there were no banner
const YMIN = SH ? 700 : 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);   // a label pinned to a point in the world (never under the banner or the captions)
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
const youTag = mk('tag am', 'you');
const halfA = mk('tag lg am', 'halfway to the chute'), chuteTag = mk('tag', 'chute');
const turnChip = mk('chip am', 'same thing · on your trades');
const ownerTag = mk('tag lg', 'owner');
const gripBd = mk('bd', '<div class="t">the owner\'s setting</div><div class="sl"><div class="k">GRIP</div><div class="bar"><i></i></div><div class="v">weak</div></div><div class="dots">' + '<i></i>'.repeat(15) + '</div><div class="f">full strength · <b>1</b> go in <b>15</b></div><div class="s">an example: a $10 toy, $1 a go</div>');
const gBar = gripBd.querySelector('.sl .bar i'), gV = gripBd.querySelector('.sl .v'), gDots = [...gripBd.querySelectorAll('.dots i')], gF = gripBd.querySelector('.f'), gS = gripBd.querySelector('.s');
const goldTag = mk('tag lg gold', 'full strength'), weakTag = mk('tag lg', 'weak grip');
const goTag = mk('tag lg am', 'one more go · <b>$1</b>');
const study = mk('bd', '<div class="t">games played · a study, 2003</div><div class="br"><div class="w">no near misses</div><div class="bar"><i></i></div><div class="g">100</div></div><div class="br hi"><div class="w">near misses</div><div class="bar"><i></i></div><div class="g">133</div></div><div class="big"><b>+33%</b>more games</div><div class="s">slot machines · near misses on 27% of spins, every spin a loss</div>');
const stBars = [...study.querySelectorAll('.bar i')], stG = [...study.querySelectorAll('.g')], stBig = study.querySelector('.big'), stS = study.querySelector('.s');
const tradeTag = mk('tag lg', 'your trade'), targetTag = mk('tag lg gr', 'target'), stopTag = mk('tag lg red', 'stop');
const chanceTag = mk('tag lg am', 'chance');
const rehookChip = mk('chip am', 'it feels like you nearly had it');
const nearTag = mk('tag lg am', 'so close…');
const coinChip = mk('chip', 'pure coin flip · no fees');
// the trades board: three losing trades, one of them got halfway to the target first
const TB = { w: 250, h: 270, gap: 20, tY: 44, hY: 110, eY: 176, sY: 246 };
const TPATHS = [
  [[8, 176], [36, 166], [64, 186], [92, 178], [120, 204], [148, 196], [176, 222], [204, 232], [242, 246]],
  [[8, 176], [36, 158], [64, 148], [92, 162], [120, 186], [148, 182], [176, 214], [204, 230], [242, 246]],
  [[8, 176], [30, 150], [52, 128], [74, 104], [96, 86], [118, 92], [140, 128], [166, 168], [192, 204], [218, 230], [242, 246]],
];
const tbSvg = (() => { let s = `<svg width="${3 * TB.w + 2 * TB.gap}" height="${TB.h}" viewBox="0 0 ${3 * TB.w + 2 * TB.gap} ${TB.h}">`;
  for (let k = 0; k < 3; k++) { const ox = k * (TB.w + TB.gap); s += `<g transform="translate(${ox},0)"><rect x="0" y="0" width="${TB.w}" height="${TB.h}" rx="18" fill="rgba(255,255,255,0.05)"/>`;
    s += `<line x1="8" x2="${TB.w - 8}" y1="${TB.tY}" y2="${TB.tY}" stroke="#3BE08E" stroke-width="4" stroke-dasharray="12 9"/>`;
    s += `<line class="hw" x1="8" x2="${TB.w - 8}" y1="${TB.hY}" y2="${TB.hY}" stroke="#F7A600" stroke-width="4" stroke-dasharray="12 9" opacity="0.35"/>`;
    s += `<line x1="8" x2="${TB.w - 8}" y1="${TB.eY}" y2="${TB.eY}" stroke="rgba(255,255,255,0.3)" stroke-width="3"/>`;
    s += `<line x1="8" x2="${TB.w - 8}" y1="${TB.sY}" y2="${TB.sY}" stroke="#FF5A4E" stroke-width="4" stroke-dasharray="12 9"/>`;
    s += `<polyline class="tp" points="${TPATHS[k].map(p => p.join(',')).join(' ')}" fill="none" stroke="#FF6A5E" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>`;
    s += `<text class="x" x="${TB.w - 26}" y="${TB.sY - 14}" font-family="Figtree" font-weight="800" font-size="34" fill="#FF5A4E" text-anchor="middle" opacity="0">✕</text></g>`; }
  s += `<text x="16" y="${TB.tY - 10}" font-family="Figtree" font-weight="800" font-size="22" fill="#3BE08E">TARGET</text><text class="hwl" x="16" y="${TB.hY - 10}" font-family="Figtree" font-weight="800" font-size="22" fill="#FFC84A" opacity="0">HALFWAY</text><text x="16" y="${TB.sY - 10}" font-family="Figtree" font-weight="800" font-size="22" fill="#FF5A4E">STOP</text>`;
  return s + '</svg>'; })();
const trades = mk('bd', '<div class="t">three losing trades · same distance to target and stop</div>' + tbSvg + '<div class="big"><b>1 in 3</b>got halfway first</div>');
const tPaths = [...trades.querySelectorAll('.tp')], tX = [...trades.querySelectorAll('.x')], tHw = [...trades.querySelectorAll('.hw')], tHwl = trades.querySelector('.hwl'), tBig = trades.querySelector('.big');
const halfB = mk('tag lg am', 'halfway to the target');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  { const f = document.getElementById('foot'); f.style.left = '0'; f.style.right = 'auto'; f.style.width = 'auto'; const w = f.scrollWidth; if (w > 1020) f.style.fontSize = (18.5 * 1020 / w).toFixed(2) + 'px'; f.style.left = ''; f.style.right = ''; f.style.width = ''; }
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Claw: owners can set how often it grips hard (Vox 2015; VICE 2021). Near misses: +33% games (Côté et al. 2003).\nTrade: coin-flip price, target and stop equally far, no fees: 1 losing trade in 3 got halfway first (our sums). Not advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

function updateUI(t, st) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.7, 0.01, 0.3), 1);
  putW(youTag, proj(YOU[0], 2.15, YOU[1]), Math.max(win(t, -1, 2.05, 0.01, 0.2), win(t, T.win1 + 0.25, T.trades - 0.15, 0.2, 0.15), win(t, T.paying - 0.2, T.people + 0.3, 0.2, 0.2), win(t, T.b11 + 1.3, DUR + 1, 0.3, 0.3)), 1);
  // the hook: the toy goes halfway to the chute, and drops
  putW(chuteTag, proj(HOME[0], CB + 0.45, HOME[1]), win(t, 2.35, T.win1 + 0.2, 0.15, 0.2), pop(t, 2.35));
  put(turnChip, W / 2, 472, win(t, T.trades, T.why + 0.1, 0.18, 0.2), pop(t, T.trades));
  // the owner and his setting
  { const o = ownerAt(t); putW(ownerTag, proj(o[0], 2.3, o[1]), win(t, T.owner - 0.1, T.full - 0.1, 0.2, 0.2), pop(t, T.owner - 0.1)); }
  { const o = win(t, T.grip4 - 0.1, T.rest - 0.05, 0.25, 0.25), u = eio(seg(t, T.full, T.full + 0.45));
    gBar.style.width = (100 * lerp(0.3, 1, u)).toFixed(1) + '%'; setTxt(gV, u > 0.6 ? 'full' : 'weak');
    gDots.forEach((d, i) => setCls(d, t > T.once + 0.1 && i === 0 ? 'g' : '')); gDots.forEach((d, i) => { d.style.opacity = t > T.once - 0.05 + i * 0.02 ? 1 : 0.15; });
    gF.style.opacity = seg(t, T.fifteen, T.fifteen + 0.25).toFixed(2); gS.style.opacity = seg(t, T.goes, T.goes + 0.3).toFixed(2);
    put(gripBd, W / 2, 1290, o, pop(t, T.grip4 - 0.1)); }
  putW(goldTag, proj(HOME[0], TOP + 0.25, HOME[1]), win(t, T.full + 0.1, T.once - 0.2, 0.15, 0.2), pop(t, T.full + 0.1));
  { const c = clawAt(t); putW(weakTag, proj(c[0], c[2] + 0.3, c[1]), win(t, T.lifts + 0.1, T.slip5 + 0.6, 0.15, 0.2), pop(t, T.lifts + 0.1)); }
  putW(goTag, proj(-0.32, 1.12, FRONT + 0.05), win(t, T.paying + 0.05, T.people - 0.05, 0.12, 0.2), pop(t, T.paying + 0.05));
  // the study
  { const o = win(t, T.people - 0.1, T.b7 + 0.05, 0.25, 0.25), u = eo(seg(t, T.near6, T.near6 + 0.7)), u2 = eo(seg(t, T.third - 0.25, T.third + 0.35));
    stBars[0].style.width = (75 * u).toFixed(1) + '%'; stBars[1].style.width = (75 * u + 25 * u2).toFixed(1) + '%'; stG[0].style.opacity = seg(t, T.near6 + 0.4, T.near6 + 0.7).toFixed(2); stG[1].style.opacity = seg(t, T.third + 0.1, T.third + 0.4).toFixed(2);
    stBig.style.opacity = seg(t, T.third + 0.15, T.third + 0.45).toFixed(2); stS.style.opacity = seg(t, T.games, T.games + 0.3).toFixed(2);
    put(study, W / 2, 1060, o, pop(t, T.people - 0.1)); }
  // the chart: your trade, target, stop
  { const o = win(t, T.trade7 + 0.25, T.chance - 0.15, 0.2, 0.2); putW(tradeTag, proj(wx(0.1), wy(LV.entry) + 0.1, PZ), o, pop(t, T.trade7 + 0.25)); }
  putW(chanceTag, proj(0, 3.25, FRONT + 0.25), win(t, T.chance, T.rehook - 0.05, 0.15, 0.2), pop(t, T.chance));
  put(rehookChip, W / 2, 412, win(t, T.rehook + 0.05, T.b9 - 0.05, 0.18, 0.2), pop(t, T.rehook + 0.05));
  { const tip = chartTip; putW(nearTag, tip ? proj(wx(tip[0]), wy(tip[1]) + 0.1, PZ) : [0, 0, false], st.mode === 2 ? win(t, T.nearly - 0.05, T.had + 0.35, 0.12, 0.2) : 0, pop(t, T.nearly - 0.05)); }
  put(coinChip, W / 2, 472, win(t, T.coin, T.b10 - 0.15, 0.18, 0.2), pop(t, T.coin));
  // the three losing trades
  { const o = win(t, T.coin + 0.2, T.b10 - 0.1, 0.25, 0.25);
    tPaths.forEach((p, k) => { const t0 = T.one9 + k * 0.32, u = seg(t, t0, t0 + 0.75); p.setAttribute('stroke-dashoffset', (1 - u).toFixed(3)); tX[k].setAttribute('opacity', seg(t, t0 + 0.7, t0 + 0.85).toFixed(2)); });
    const h = seg(t, T.half9 - 0.05, T.half9 + 0.25); tHw.forEach(l => l.setAttribute('opacity', (0.35 + 0.65 * h).toFixed(2))); tHwl.setAttribute('opacity', h.toFixed(2));
    tPaths[2].setAttribute('stroke', h > 0.5 ? '#F7A600' : '#FF6A5E'); tBig.style.opacity = seg(t, T.half9 + 0.1, T.half9 + 0.4).toFixed(2); tBig.style.transform = `scale(${(1 + 0.14 * win(t, T.target9, T.target9 + 0.45, 0.12, 0.35)).toFixed(3)})`;
    tPaths[2].setAttribute('stroke-width', (7 + 4 * win(t, T.target9, T.target9 + 0.45, 0.12, 0.35)).toFixed(1));
    put(trades, W / 2, 1060, o, pop(t, T.coin + 0.2)); }
  // the hit: halfway on both sides
  { const c = clawAt(t); putW(halfA, proj(c[0], c[2] + 0.3, c[1]), Math.max(win(t, 0.5, T.beat2 + 0.35, 0.2, 0.2), win(t, T.half10a, T.slipC - 0.1, 0.15, 0.2)), t < 5 ? pop(t, 0.5) : pop(t, T.half10a)); }
  { const tip = chartTip; putW(halfB, tip ? proj(wx(Math.min(tip[0], 0.52)), wy(LV.half) - 0.12, PZ) : [0, 0, false], st.mode === 3 ? win(t, T.half10b, T.slipC - 0.1, 0.15, 0.2) : 0, pop(t, T.half10b), YMIN, 1300); }
  // the last card
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 1060, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
const _m4 = new THREE.Matrix4(), _c = new THREE.Color();
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  setCamera(t);
  // the claw and the toys
  { const c = clawAt(t); barM.position.set(0, CG - 0.06, c[1]); carM.position.set(c[0], CG - 0.08, c[1]);
    const top = CG - 0.12, len = Math.max(0.02, top - (c[2] + 0.045)); cabM.position.set(c[0], top - len / 2, c[1]); cabM.scale.set(1, len, 1);
    hubM.position.set(c[0], c[2], c[1]);
    const t1 = toyAt(t, 1), t3 = toyAt(t, 3), holding = t1.held || t3.held, sw = holding ? Math.sin(t * 7.5) * 0.06 : 0;
    const a = lerp(holding ? 0.34 : 0.1, 0.62, c[3]);
    prongs.forEach(({ g, pv }) => { g.position.set(c[0], c[2] - 0.045, c[1]); pv.rotation.z = a + sw; });
    { const g = win(t, T.full - 0.05, T.once - 0.1, 0.15, 0.3); hubMat.emissiveIntensity = 1.1 * g; hubMat.color.setHex(0xC9CED6).lerp(_c.setHex(0xFFD24A), g); clawGlow.position.set(c[0], c[2] - 0.12, c[1]); clawGlow.material.opacity = 0.75 * g; }
    prize.position.set(...t1.p); prize.rotation.set(Math.sin(t * 7.5) * (t1.held ? 0.12 : 0), 0.4 + (t1.held ? Math.sin(t * 3) * 0.2 : 0), 0);
    prize3.position.set(...t3.p); prize3.rotation.set(Math.sin(t * 7.5) * (t3.held ? 0.1 : 0), -0.5, 0); }
  const st = drawChart(t);
  // marquee bulbs: a running chase, yours turn into the fifteen goes (one gold, fourteen grey) on "once in fifteen"
  { const fif = win(t, T.once - 0.05, T.lifts + 0.6, 0.2, 0.3);
    bulbs.forEach((b, i) => { let c;
      if (b.k === 3 && fif > 0.01) { c = b.i === 0 ? _c.setHex(0xFFD24A) : _c.setHex(0x8A8F9A); if (b.i > 0 && t > T.rest && Math.floor((t - T.rest) * 10) % 14 === b.i - 1) c = _c.setHex(0xFFFFFF); }
      else { const on = (Math.floor(t * 6) + b.i + b.k) % 3 === 0; c = _c.setHex(on ? 0xFFF4C0 : 0xC8A070); }
      bulbIM.setColorAt(i, c); }); bulbIM.instanceColor.needsUpdate = true;
    for (let i = 0; i < 40; i++) { strIM.setColorAt(i, _c.setHex([0xFFD27A, 0xFF8A8A, 0x8AD0FF, 0xA0F0A0][i % 4]).multiplyScalar(0.55 + 0.45 * night + 0.25 * Math.sin(t * 3 + i))); } strIM.instanceColor.needsUpdate = true; }
  // the Ferris wheel turns, the gulls fly
  FW.wheel.rotation.z = -t * 0.06; FW.cars.forEach(c => { c.rotation.z = t * 0.06; });
  gulls.forEach(g => { const x = g.x0 + g.v * t; g.m.position.set(((x + 30) % 60 + 60) % 60 - 30, g.y + Math.sin(t * 1.2 + g.ph) * 0.4, g.z); g.m.rotation.z = Math.sin(t * 9 + g.ph) * 0.35; });
  // people
  { const slump = win(t, T.beat2 + 0.35, T.trades - 0.3, 0.3, 0.4), sl2 = win(t, T.slip5 + 0.1, T.slip5 + 1.4, 0.2, 0.4), sl3 = win(t, T.slipC + 0.2, DUR + 1, 0.4, 0.4);
    youM.rotation.z = -0.1 * Math.max(slump, sl2, sl3) + Math.sin(t * 2.1) * 0.012; youM.rotation.x = 0.06 * Math.sin(t * 7) * (t < T.beat2 ? 1 : 0);
    youM.position.y = Math.abs(Math.sin(t * 9)) * 0.03 * win(t, T.paying - 0.1, T.paying + 0.5, 0.1, 0.2);
    youRing.scale.setScalar(1.0 + 0.06 * Math.sin(t * 5));
    YOU_MAT.emissiveIntensity = 0.12 + 0.5 * night; youLight.position.set(YOU[0] + 0.6, 3.0, YOU[1] + 1.2); youLight.intensity = 16 * night;
    friend.rotation.z = Math.sin(t * 1.7) * 0.03 - 0.08 * win(t, T.beat2 + 0.3, T.trades, 0.2, 0.4); kid.position.y = Math.abs(Math.sin(t * 5.5)) * 0.08 * win(t, 0, T.beat2 + 0.1, 0.01, 0.2);
    for (const [p, ph] of [[p2, 1], [p3, 2], [p4, 3]]) p.rotation.z = Math.sin(t * 1.5 + ph) * 0.03;
    const o = ownerAt(t); owner.visible = o[3]; owner.position.set(o[0], o[2] ? Math.abs(Math.sin(t * 8)) * 0.05 : 0, o[1]);
    owner.rotation.y = t < OWN.at ? Math.PI * 0.97 : t < OWN.out0 ? -Math.PI * 0.38 : -0.25; capM.visible = o[3]; capM.position.set(o[0], owner.position.y + 1.66, o[1]); capM.rotation.y = owner.rotation.y;
    keysM.visible = o[3]; keysM.position.set(o[0] + Math.cos(owner.rotation.y) * 0.4, owner.position.y + 1.05 + Math.sin(t * 6) * 0.02, o[1] - Math.sin(owner.rotation.y) * 0.4); keysM.rotation.set(0.3, owner.rotation.y + Math.sin(t * 6) * 0.4, 0.2); }
  // the coin into your slot; the coin that flips over the machine
  { const u = seg(t, T.paying - 0.15, T.paying + 0.2); slotCoin.visible = u > 0 && u < 1; slotCoin.position.set(lerp(YOU[0] + 0.15, -0.42, eo(u)), lerp(1.25, 0.75, u), lerp(YOU[1] - 0.2, FRONT + 0.02, eo(u))); }
  { const o = win(t, T.chance - 0.25, T.rehook + 0.1, 0.2, 0.25), u = seg(t, T.chance - 0.25, T.rehook - 0.1); flipCoin.visible = o > 0.01; flipCoin.scale.setScalar(Math.max(0.01, back(o)));
    flipCoin.position.set(0, 2.6 + 0.4 * Math.sin(Math.PI * u), FRONT + 0.25); flipCoin.rotation.set(Math.PI / 2 + u * Math.PI * 7, 0, 0); }
  // lights at dusk
  dome.position.copy(camera.position); stars.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1800, camera.position.y + sd[1] * 1800, camera.position.z + sd[2] * 1800); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(120, Math.max(12, camD * 1.1));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 300, camTg.y + sd[1] * 300, camTg.z + sd[2] * 300);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t, st);
}
window.camCheck = () => {
  const boxes = [[-5.6, 5.6, MZ - CD / 2, MZ + CD / 2 + 0.3, 0, CH, 'machines'], [-7.6, 7.6, -4.8, -1.0, 3.0, 3.7, 'canopy'], [-0.3, 0.2, FRONT + 0.3, FRONT + 0.95, 0, 1.9, 'you'],
    [-1.3, -0.6, FRONT + 0.5, FRONT + 1.2, 0, 1.9, 'friend'], [-40, 40, -6, -5, 0, 1.1, 'railing']];
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) { if (c.x > x0 - 0.3 && c.x < x1 + 0.3 && c.z > z0 - 0.3 && c.z < z1 + 0.3 && c.y > y0 - 0.3 && c.y < y1 + 0.3) { hit = nm; break; } }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', slips: [r3(T.slipA), r3(T.slipB), r3(T.slipC)], moves: CK.map(k => r3(k[0])), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 36px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '800 34px Figtree', '800 42px JBM', '800 54px JBM', '700 32px Figtree', '800 40px Figtree', '900 78px Figtree', '800 22px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
