// The Five-Cent Bag (episode 46, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video, a supermarket checkout. You stand at the till with your arms full, because you won't pay five cents for a bag.
// At the turn your shopping becomes your trades: three green winners on top, three red losers under them. You put the winners on the belt
// (sold, fast) and hug the losers; the shop empties, the light goes, and the cashier is still holding out the bag.
import * as THREE from 'three';
import { SKIN, rng, GB, person, balance, BIGCOIN, plasticBagGeo, toteBagGeo } from './kit.js';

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
const R = rng(20261246);
const OPEN = Object.assign({ words: 'question', text: 'banner', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
// text: banner → the headline sits at y 205-430 for the whole video; everything else in the top band moves down by SH so nothing sits under it.
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                                // the second event: the apple rolls off the top of your pile
  juggle: wt(1, 'juggle') - 0.1, dodge: wt(1, 'dodge') - 0.12, five0: wt(1, 'five-cent') - 0.1, bagq: wt(1, 'bag?') - 0.1,
  turn: S(2) - 0.05, trade: wt(2, 'trade') - 0.12, why: S(3) - 0.05,                       // the turn: a jump to trading
  b4: S(4) - 0.05, charged: wt(4, 'charged') - 0.1, fell: wt(4, 'fell') - 0.1, half: wt(4, 'half') - 0.12,
  b5: S(5) - 0.05, reward: wt(5, 'reward') - 0.1, own: wt(5, 'own') - 0.1, nothing: wt(5, 'nothing') - 0.12,
  b6: S(6) - 0.05, charge6: wt(6, 'charge') - 0.1, loss6: wt(6, 'loss') - 0.12,
  b7: S(7) - 0.05, real: wt(7, 'real') - 0.1, sell7: wt(7, 'sell') - 0.12,
  b8: S(8) - 0.05, winners: wt(8, 'winners') - 0.1, fast: wt(8, 'fast') - 0.1, hold8: wt(8, 'hold') - 0.1, losers: wt(8, 'losers') - 0.12,
  rehook: S(9) - 0.05, patience: wt(9, 'patience') - 0.12, isnt: S(10) - 0.05,
  b11: S(11) - 0.05, study: wt(11, 'study') - 0.1, win11: wt(11, 'winners') - 0.1, los11: wt(11, 'losers') - 0.1, sold: wt(11, 'sold') - 0.1, kept: wt(11, 'kept') - 0.1, pct: wt(11, '3.4%') - 0.1, year11: wt(11, 'year') - 0.1,
  b12: S(12) - 0.05, juggle12: wt(12, 'juggle') - 0.1, five12: wt(12, 'five') - 0.1,
  b13: S(13) - 0.05, hold13: wt(13, 'hold') - 0.1, year13: wt(13, 'year') - 0.1, red: wt(13, 'red') - 0.1,
  b14: S(14) - 0.05, maybe1: wt(14, 'Maybe', 0) - 0.1, maybe2: wt(14, 'Maybe', 1) - 0.1, bag14: wt(14, 'bag') - 0.1,
  end: E(14),
};
T.use = T.end + 0.3;
T.fly = [T.winners - 0.05, T.winners + 0.28, T.fast + 0.25];                                 // the three winners leave your arms, one by one
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 90, 620);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.3, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 236, 54, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.5, 0, 0.1, 246, 26, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.6, 0xA98AC0, 0x8A5A44, 1.25, 0.12, 0.45, 256, 10, 0xFFB060, 50),
  DUSK: P(0x1A2052, 0x5A4A8E, 0xD07A78, 0x7A5A84, 0xA8B0F0, 1.9, 0x6A72BE, 0x4A3A48, 1.25, 0.5, 0.75, 252, 30, 0xFFF4D6, 30),
};
// one afternoon at the till: bright while you juggle, golden while you hold on, sunset when everybody else has gone home
const SKY = [[0, 'DAY'], [T.rehook, 'DAY'], [T.b11 + 1.6, 'GOLDEN'], [T.b12 + 0.5, 'GOLDEN'], [T.b13 + 2.0, 'SUNSET'], [T.b14 + 1.2, 'SUNSET'], [T.end + 1.5, 'DUSK'], [DUR + 1, 'DUSK']];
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
const starG = new THREE.BufferGeometry(); { const a = []; for (let i = 0; i < 600; i++) { const u = R(), th = R() * Math.PI * 2, y = 0.04 + 0.96 * u, r = Math.sqrt(1 - y * y); a.push(r * Math.cos(th) * 1700, y * 1700, r * Math.sin(th) * 1700); } starG.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); }
const starM = new THREE.PointsMaterial({ color: 0xffffff, size: 2.6, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false, toneMapped: false });
const stars = new THREE.Points(starG, starM); scene.add(stars);
function radial(inner, outer) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
const orbM = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false, depthWrite: false });
const orb = new THREE.Mesh(new THREE.CircleGeometry(1, 28), orbM); scene.add(orb);
const haloM = new THREE.MeshBasicMaterial({ map: radial('rgba(255,255,255,0.55)', 'rgba(255,255,255,0)'), transparent: true, fog: false, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending });
const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), haloM); scene.add(halo);

// ───────────────────────── the shop: three checkout lanes along +x (the tills at the far end), lane l at z = l * DZ
const DZ = 4.4, X0 = 3.0, DX = 1.55, LANES = [-1, 0, 1];
const slotX = k => X0 - k * DX;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xE6D8BE })); floor.receiveShadow = true; scene.add(floor);
const world = new GB();
for (let i = -30; i <= 30; i++) { world.box(0.07, 0.02, 132, 0xD4C4A6, i * 2.2 - 6, 0.01, 0); world.box(132, 0.02, 0.07, 0xD4C4A6, -6, 0.01, i * 2.2); }      // floor tiles
const LCOL = { '-1': 0x2FA39A, 0: 0x3B6FB8, 1: 0xC8423A };
for (const l of LANES) {
  const z = l * DZ;
  world.box(17.5, 0.03, 1.5, 0xF4EBDA, -3.2, 0.02, z);                                                       // the runner you queue on
  world.box(3.4, 0.95, 1.0, 0xF4F1EA, X0 + 1.0, 0.475, z - 1.3); world.box(3.44, 0.3, 1.04, LCOL[l], X0 + 1.0, 0.2, z - 1.3);      // counter
  world.box(2.3, 0.06, 0.7, 0x2C2F35, X0 + 0.55, 0.98, z - 1.3);                                             // belt
  world.box(0.5, 0.42, 0.5, 0x3A3F48, X0 + 2.25, 1.17, z - 1.3); world.box(0.06, 0.3, 0.4, 0x8FDCFF, X0 + 1.98, 1.2, z - 1.3);       // till + its screen
  if (l !== 0) { world.box(0.5, 0.5, 0.5, 0xC9A46A, X0 - 0.4, 1.23, z - 1.3); world.box(0.3, 0.36, 0.3, 0x8FB339, X0 + 0.3, 1.16, z - 1.25); }   // shopping on the other belts
  world.cyl(0.07, 0.09, 2.3, 6, 0x8A8F96, X0 + 2.7, 1.15, z - 1.3);                                          // sign pole
  world.box(0.5, 0.06, 0.5, 0xDCE2E8, X0 + 2.05, 1.0, z - 1.62); for (let k = 0; k < 4; k++) world.box(0.34, 0.012, 0.22, 0xF4F6F8, X0 + 2.05, 1.04 + k * 0.014, z - 1.62);   // the pile of plastic bags by the till
}
// the shop front behind the tills, shelves on both sides
world.box(0.6, 6.0, 132, 0xF2E6CF, 16.3, 3.0, 0); world.box(0.7, 0.9, 132, 0xC8423A, 16.2, 5.1, 0); world.box(0.66, 0.5, 132, 0xE6DCC4, 16.25, 0.25, 0);
for (let i = -9; i <= 9; i++) world.box(0.66, 2.6, 4.6, i % 3 === 0 ? 0x5E8FA8 : 0x9CC7D8, 16.02, 2.3, i * 6.6);
for (const sd of [-1, 1]) for (const [x0, len] of [[-14.5, 15], [3.5, 9]]) {
  const z = sd * 15.2; world.box(len, 2.9, 1.3, 0xE9DFC8, x0 + len / 2, 1.45, z); world.box(len + 0.2, 0.14, 1.5, 0xC9BFA6, x0 + len / 2, 2.97, z);
  for (let lv = 0; lv < 3; lv++) for (let k = 0; k < len / 0.62 - 1; k++) { const hgt = 0.34 + R() * 0.3; world.box(0.46, hgt, 0.2, [0xE4572E, 0xF2B134, 0x8FB339, 0x7A4FA0, 0x2FA39A, 0xD94F70, 0xF6EFE2, 0x3B6FB8][Math.floor(R() * 8)], x0 + 0.5 + k * 0.62, 0.42 + lv * 0.86 + hgt / 2, z - sd * 0.68); }
}
scene.add(world.mesh());

// the moving belts: dark slats that run towards the till (lane 0 only moves when your winners ride it)
const NSL = 7, slatM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.012, 0.66), new THREE.MeshBasicMaterial({ color: 0x55606E, toneMapped: false }), NSL * 3); slatM.frustumCulled = false; scene.add(slatM);
const beltRun = (l, t) => l === 0 ? 1.4 * (c01((t - T.fly[0]) / 2.6) * 2.6 - 0) : t * 0.45 + (l + 1) * 0.37;

// signs over the tills: "BAGS 5¢" over lanes -1 and 0 (the charge), "+5¢ for your own bag" over lane 1 (the reward)
function signTex(kind) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 340; const g = cv.getContext('2d');
  const charge = kind === 'charge', ink = charge ? '#D8302C' : '#14955A';
  g.fillStyle = '#FFFDF5'; g.fillRect(0, 0, 512, 340); g.lineWidth = 22; g.strokeStyle = ink; g.strokeRect(11, 11, 490, 318);
  g.fillStyle = '#12131C'; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (charge) { g.font = '800 64px Figtree'; g.fillText('BAGS', 256, 92); g.fillStyle = ink; g.font = '800 168px Figtree'; g.fillText('5¢', 256, 226); }
  else { g.font = '800 46px Figtree'; g.fillText('YOUR OWN BAG', 256, 84); g.fillStyle = ink; g.font = '800 156px Figtree'; g.fillText('+5¢', 256, 222); }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
}
const SIGNW = 1.5, SIGNH = 1.0, SIGNY = 2.82;
const signs = {};
for (const l of LANES) {
  const kind = l === 1 ? 'reward' : 'charge';
  const g = new THREE.Group(); g.position.set(X0 + 2.7, SIGNY, l * DZ - 1.3); scene.add(g);
  const bk = new THREE.Mesh(new THREE.BoxGeometry(0.08, SIGNH + 0.1, SIGNW + 0.1), new THREE.MeshLambertMaterial({ color: kind === 'charge' ? 0xD8302C : 0x14955A })); g.add(bk);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(SIGNW, SIGNH), new THREE.MeshBasicMaterial({ map: null, toneMapped: false })); face.rotation.y = -Math.PI / 2; face.position.x = -0.05; g.add(face);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(255,255,255,0.85)', 'rgba(255,255,255,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); glow.position.x = -0.2; glow.scale.setScalar(3.4); g.add(glow);
  signs[l] = { g, face, glow, kind };
}
// cashiers (lane 0's holds out a bag for you)
const cashiers = {}; for (const l of LANES) { const m = person({ robe: LCOL[l], skin: SKIN[(l + 3) % 5], short: [0x2A1E16, 0x6B4A2E, 0x1C1C22][l + 1], apron: true }); m.position.set(X0 + 1.1, 0, l * DZ - 2.25); m.rotation.y = -Math.PI / 2; scene.add(m); cashiers[l] = m; }
const PLASTIC = plasticBagGeo(), BAGM = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x9AA4B0, emissiveIntensity: 0.18 });
const offerBag = new THREE.Mesh(PLASTIC, BAGM); offerBag.castShadow = true; offerBag.scale.setScalar(1.35); scene.add(offerBag);
const offerArm = (() => { const b = new GB(); b.box(0.12, 0.12, 0.62, LCOL[0], 0, 0, 0.31); b.ball(0.09, 0, SKIN[3], 0, 0, 0.66); const m = b.mesh(); scene.add(m); return m; })();

// ───────────────────────── the queues: lanes -1 and 1 move; lane 0 waits behind you (you hold up the till)
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
const GOODS = [0xE4572E, 0xF2B134, 0x8FB339, 0x7A4FA0, 0x2FA39A, 0xD94F70, 0xF6EFE2, 0x3B6FB8];
const TOTES = [0x2FA39A, 0x7A4FA0, 0x4C9A62, 0x3B6FB8, 0xD9664A];
const TOTE_G = TOTES.map(c => toteBagGeo(0.42, 0.34, 0.22, c));
function cartMesh(rr) {
  const b = new GB(), fr = 0xB9C0CA;
  b.box(0.96, 0.05, 0.62, fr, 0, 0.62, 0); for (const z of [-0.3, 0.3]) b.box(0.96, 0.4, 0.04, fr, 0, 0.82, z); for (const x of [-0.47, 0.47]) b.box(0.04, 0.4, 0.62, fr, x, 0.82, 0);
  b.box(0.9, 0.04, 0.56, 0x8A8F96, 0, 0.3, 0);
  for (const x of [-0.42, 0.42]) for (const z of [-0.27, 0.27]) { b.box(0.05, 0.5, 0.05, 0x8A8F96, x, 0.36, z); b.cyl(0.08, 0.08, 0.07, 6, 0x2A2E36, x, 0.08, z, Math.PI / 2, 0, 0); }
  b.box(0.06, 0.06, 0.7, 0xD94F3A, -0.6, 1.12, 0); for (const z of [-0.3, 0.3]) b.box(0.16, 0.06, 0.05, 0x8A8F96, -0.53, 1.1, z);
  const n = 2 + Math.floor(rr() * 2); for (let i = 0; i < n; i++) { const hgt = 0.2 + rr() * 0.22; b.box(0.18 + rr() * 0.08, hgt, 0.18 + rr() * 0.08, GOODS[Math.floor(rr() * GOODS.length)], -0.32 + i * 0.22, 0.86 + hgt / 2, -0.12 + (rr() - 0.5) * 0.1); }
  return b.mesh();
}
function shopper(rr) {
  const g = new THREE.Group();
  const p = person({ robe: TOPS[Math.floor(rr() * TOPS.length)], skin: SKIN[Math.floor(rr() * SKIN.length)], short: HAIR[Math.floor(rr() * HAIR.length)], s: 0.93 + rr() * 0.12 });
  const c = cartMesh(rr); c.position.x = 1.02; g.add(p, c);
  const pb = new THREE.Mesh(PLASTIC, BAGM); pb.position.set(1.18, 0.84, 0.16); pb.rotation.y = 0.3; pb.castShadow = true;
  const tb = new THREE.Mesh(TOTE_G[Math.floor(rr() * TOTE_G.length)], new THREE.MeshLambertMaterial({ vertexColors: true })); tb.position.set(1.18, 0.84, 0.16); tb.rotation.y = 0.3; tb.castShadow = true;
  g.add(pb, tb); g.userData = { ph: rr() * 6.28, pb, tb }; scene.add(g); return g;
}
const LANE = {}; for (const l of LANES) LANE[l] = { l, z: l * DZ, serve: [], mem: [] };
const mkMem = (l, tIn, o = {}) => { const m = Object.assign({ l, tIn, tOut: null, tServe: null }, o); LANE[l].mem.push(m); return m; };
for (const l of [-1, 1]) for (let i = 0; i < 5; i++) mkMem(l, -10 + i * 0.01);
for (let i = 0; i < 3; i++) mkMem(0, -10 + i * 0.01, { wait: i + 1, tLeave: T.b13 + 0.35 + i * 0.45 });      // they give up at the end and walk away
LANE[-1].serve = [0.35, 4.1, 8.4, 12.9, 17.3, 21.7, 26.1, 30.6, 35.0];
LANE[1].serve = [2.1, 6.3, 10.8, 15.1, 19.6, 24.0, 28.5, 32.9];
for (const l of [-1, 1]) for (const ts of LANE[l].serve) if (ts < T.b13) mkMem(l, ts + 1.0);                  // someone new joins the back
for (let k = 0; k < 6; k++) { LANE[-1].serve.push(T.b13 + 0.2 + k * 0.5); LANE[1].serve.push(T.b13 + 0.45 + k * 0.5); }   // the end of the day: the lines empty out
for (const l of [-1, 1]) {
  const L = LANE[l], ev = []; L.mem.forEach(m => ev.push([m.tIn, 1, m])); L.serve.forEach(t => ev.push([t, 0, null])); ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const q = []; L.done = [];
  for (const [t, kind, m] of ev) {
    if (kind === 1) { q.push(m); m.slots = [[t, q.length - 1]]; }
    else { const f = q.shift(); if (f) { f.tServe = t; L.done.push(t); } q.forEach((x, i) => { if (x.slots[x.slots.length - 1][1] !== i) x.slots.push([t, i]); }); }
  }
}
// bags in the carts: plastic (white) or a tote. When the charge lands, about half of the plastic bags in the charge lanes become totes; the reward lane stays as it was.
{ const rr = rng(4646); let k = 0;
  for (const l of LANES) for (const m of LANE[l].mem) {
    m.g = shopper(R); m.tote0 = rr() < (l === 1 ? 0.12 : 0.15);
    if (l !== 1 && !m.tote0) { if (m.tIn < T.half) { if (k++ % 2 === 0) m.swap = T.fell + 0.1 + (k % 7) * 0.17; } else m.tote0 = rr() < 0.55; }
  } }
const SWAPS = LANES.flatMap(l => LANE[l].mem.filter(m => m.swap).map(m => m.swap)).sort((a, b) => a - b);
function slotAt(m, t) { let s = m.slots[0][1]; for (let i = 1; i < m.slots.length; i++) { const [te, ns] = m.slots[i], t0 = te + 0.07 * ns; if (t <= t0) break; s = lerp(s, ns, eio(seg(t, t0, t0 + 0.42))); } return s; }
// where a member stands at time t: [x, z, visible]
function memPos(m, t) {
  const z = LANE[m.l].z;
  if (m.wait) { if (t < m.tLeave) return [slotX(m.wait), z, 1]; const u = t - m.tLeave, x = slotX(m.wait) - 3.0 * u - 0.6 * u * u; return [x, z + 0.6 * eo(c01(u)), Math.max(0, 1 - u / 1.6)]; }
  if (m.tServe != null && t >= m.tServe + 0.25) { const u = t - m.tServe - 0.25, x = X0 + 2.6 * eo(c01(u / 0.7)) + Math.max(0, u - 0.7) * 3.4; return [x, z, x < 13.2 ? 1 : Math.max(0, 1 - (x - 13.2) / 0.9)]; }
  if (t < m.tIn) { const u = (t - (m.tIn - 1.8)) / 1.8; return u <= 0 ? [0, z, 0] : [lerp(slotX(m.slots[0][1]) - 9, slotX(m.slots[0][1]), eo(u)), z, Math.min(1, u * 4)]; }
  return [slotX(slotAt(m, t)), z, 1];
}

// ───────────────────────── you: at lane 0's till, arms full, no bag
const YX = X0 + 1.35, YZ = 0.15, FA = Math.PI / 2;                          // where you stand; you face the cashier across the counter (-z)
const cF = Math.cos(FA), sF = Math.sin(FA);
const toW = (lx, ly, lz) => [YX + lx * cF + lz * sF, ly, YZ - lx * sF + lz * cF];      // your local frame (+x in front of you) to the world
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.14 });
const youG = new THREE.Group(); scene.add(youG); youG.position.set(YX, 0, YZ); youG.rotation.y = FA;
const youBody = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }); youBody.material = YOU_MAT; youG.add(youBody);
{ const b = new GB(); for (const s of [-1, 1]) { b.box(0.44, 0.13, 0.13, 0xF7A600, 0.24, 1.0, s * 0.27, 0, s * 0.35, -0.5); b.ball(0.085, 0, SKIN[3], 0.44, 0.86, s * 0.33); } const arms = b.mesh(YOU_MAT); youG.add(arms); }
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false })); youRing.position.set(YX, 0.05, YZ); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 14, 1.3); youLight.position.set(YX - 1.2, 3.4, YZ + 0.4); scene.add(youLight);
// your shopping, bottom to top: three that turn red (the losers you keep), three that turn green (the winners you sell), and an apple that rolls off
const GREEN = new THREE.Color(0x2FC46F), RED = new THREE.Color(0xE0453A);
const ITEMS = [
  { w: 0.62, h: 0.3, d: 0.46, col: 0xE4572E, k: 'L' }, { w: 0.5, h: 0.36, d: 0.34, col: 0xF2B134, k: 'L' }, { w: 0.44, h: 0.3, d: 0.4, col: 0x3B6FB8, k: 'L' },
  { w: 0.48, h: 0.22, d: 0.34, col: 0xF6EFE2, k: 'W' }, { w: 0.32, h: 0.38, d: 0.26, col: 0xD94F70, k: 'W' }, { w: 0.4, h: 0.26, d: 0.3, col: 0x8FB339, k: 'W' },
];
{ let y = 0.74; ITEMS.forEach((it, i) => { it.y = y + it.h / 2; y += it.h; it.i = i; }); }
const triUp = new THREE.ConeGeometry(0.07, 0.11, 3), triMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, toneMapped: false });
ITEMS.forEach(it => {
  it.mat = new THREE.MeshLambertMaterial({ color: it.col }); it.base = new THREE.Color(it.col);
  it.m = new THREE.Mesh(new THREE.BoxGeometry(it.w, it.h, it.d), it.mat); it.m.castShadow = true; it.m.receiveShadow = true; scene.add(it.m);
  it.tri = new THREE.Mesh(triUp, triMat); it.tri.position.set(it.w / 2 + 0.01, 0, 0); it.tri.rotation.z = it.k === 'W' ? 0 : Math.PI; it.m.add(it.tri);
});
const W_ITEMS = ITEMS.filter(it => it.k === 'W').reverse(), L_ITEMS = ITEMS.filter(it => it.k === 'L');      // the top one leaves first
W_ITEMS.forEach((it, j) => { it.tFly = T.fly[j]; it.belt = [X0 - 0.35 + j * 0.05, 1.01 + it.h / 2, -1.3]; });
const apple = (() => { const b = new GB(); b.ball(0.13, 1, 0xC8282C, 0, 0, 0, 1, 0.92, 1); b.cyl(0.012, 0.015, 0.08, 4, 0x5A3A22, 0, 0.13, 0); b.ball(0.05, 0, 0x4C9A62, 0.04, 0.15, 0, 1.6, 0.4, 1); const m = b.mesh(); scene.add(m); return m; })();
const APPLE0 = { y: ITEMS[5].y + ITEMS[5].h / 2 + 0.12 };
const sway = t => 0.02 + 0.06 * Math.max(win(t, -1, T.turn + 0.4, 0.01, 0.6), win(t, T.b12 - 0.1, T.b13 + 0.3, 0.3, 0.5));
const squeeze = t => win(t, T.losers, T.losers + 0.7, 0.12, 0.4) * 0.07 + win(t, T.hold13, T.hold13 + 0.6, 0.12, 0.4) * 0.06;
// how you lean: towards the belt on "sell" (the loss would become real), back again
const lean = t => 0.16 * win(t, T.real - 0.1, T.sell7 + 0.35, 0.4, 0.45);
function itemPose(it, t) {                                         // [x, y, z, rotX, rotY, rotZ, scale, visible]
  const a = sway(t), hf = (it.y - 0.74) / 1.9, sq = squeeze(t);
  const lx = 0.5 + lean(t) * (0.6 + it.y * 0.4) + a * Math.sin(t * 5.1 + it.i * 0.55) * hf * 1.4, lz = 0.06 + a * Math.sin(t * 3.7 + it.i) * hf * 1.6;
  const p = toW(lx, it.y * (1 - sq * 0.4) + 0.01 * Math.sin(t * 7 + it.i), lz), rz = a * Math.sin(t * 5.1 + it.i * 0.55 + 0.6) * 0.9 * hf, rx = a * Math.sin(t * 3.7 + it.i + 0.6) * 0.9 * hf;
  let pose = [p[0], p[1], p[2], rx, FA, rz + lean(t) * 0.4, 1 + sq * (it.k === 'L' ? 1 : 0), 1];
  if (it.tFly == null || t < it.tFly) return pose;
  const u = seg(t, it.tFly, it.tFly + 0.5), e = eio(u), b = it.belt;
  if (u < 1) { const x = lerp(pose[0], b[0], e), z = lerp(pose[2], b[2], e), y = lerp(pose[1], b[1], e) + Math.sin(Math.PI * u) * 0.65; return [x, y, z, 0, lerp(FA, 0, e), Math.sin(Math.PI * u) * 1.2, 1, 1]; }
  const ride = t - it.tFly - 0.5, x = b[0] + Math.min(ride, 1.9) * 0.82, sc = 1 - seg(ride, 1.75, 2.0);                  // rides the belt to the till, and is sold
  return [x, b[1], b[2], 0, 0, 0, Math.max(0.001, sc), sc > 0.01];
}

// ───────────────────────── the balance (a charge feels like a loss): +5¢ on one pan, -5¢ on the other, and the loss weighs more
const BALP = [X0 + 0.05, 1.0, -1.3];
const bal = balance(0.3); bal.position.set(...BALP); bal.rotation.y = Math.PI / 2; scene.add(bal);
const coinG = BIGCOIN(0.3, 0.09);
const coinPlus = new THREE.Mesh(coinG, new THREE.MeshLambertMaterial({ color: 0x2FC46F, emissive: 0x0E6A3A, emissiveIntensity: 0.35 })), coinMinus = new THREE.Mesh(coinG, new THREE.MeshLambertMaterial({ color: 0xE0453A, emissive: 0x7A1A14, emissiveIntensity: 0.35 }));
bal.userData.pans[0].add(coinPlus); bal.userData.pans[1].add(coinMinus); coinPlus.position.y = -0.74; coinMinus.position.y = -0.74;
const balIn = t => back(seg(t, T.b6 - 0.15, T.b6 + 0.2)) * (1 - seg(t, T.b7 + 0.1, T.b7 + 0.45));
const tilt = t => 0.3 * eio(seg(t, T.loss6 - 0.35, T.loss6 + 0.25)) + 0.04 * Math.sin(t * 6) * win(t, T.b6 + 0.2, T.loss6 - 0.3, 0.2, 0.2);

// ───────────────────────── camera path (spherical keys around a target; `dn`: how far below the middle of the frame the target sits)
const CAM = [
  { t: 0, tg: [3.5, 1.1, -0.9], d: 15.5, az: -112, el: 21, dn: 4.5 },                                   // frame 0: the till from behind the queue: the cashier, you with your arms full, the line waiting behind you
  { t: 1.35, tg: [3.7, 1.1, -0.85], d: 12.6, az: -110, el: 19, dn: 4.5, mv: 1 },                         // slowly pushing in
  { t: T.beat2 + 0.2, tg: [YX - 0.5, 1.1, YZ - 0.6], d: 9.4, az: -106, el: 14, dn: 4.5, mv: 3 },        // the apple drops: you and your pile
  { t: T.dodge, tg: [YX - 0.4, 1.15, YZ - 0.8], d: 8.8, az: -104, el: 13, dn: 4.5 },
  { t: T.dodge + 0.45, tg: [YX - 0.2, 1.3, YZ - 1.1], d: 7.4, az: -99, el: 11, dn: 4.0, mv: 3 },        // the cashier holds out a bag: five cents
  { t: T.turn - 0.05, tg: [YX - 0.2, 1.3, YZ - 1.1], d: 7.0, az: -97, el: 11, dn: 4.0 },
  { t: T.trade + 0.25, tg: [YX, 1.4, YZ - 0.45], d: 5.4, az: -118, el: 9, dn: 3.2, mv: 3 },              // the turn: your shopping turns into green and red trades
  { t: T.why - 0.05, tg: [YX, 1.4, YZ - 0.45], d: 5.1, az: -121, el: 9, dn: 3.2 },
  { t: T.why + 0.55, tg: [1.8, 0.6, -2.0], d: 17.5, az: -97, el: 34, dn: 9, mv: 3 },                    // "here's why": over the two lanes with the charge
  { t: T.half + 0.3, tg: [2.0, 0.6, -2.0], d: 16.2, az: -96, el: 33, dn: 9 },
  { t: T.reward + 0.2, tg: [X0 + 1.0, 1.5, DZ - 0.7], d: 11.5, az: -104, el: 15, dn: 8, mv: 3 },        // the reward lane: "+5¢ for your own bag", and the plastic bags stay
  { t: T.b6 - 0.1, tg: [X0 + 1.2, 1.5, DZ - 0.8], d: 10.8, az: -101, el: 14, dn: 8 },
  { t: T.b6 + 0.35, tg: [BALP[0], 2.15, BALP[2]], d: 5.8, az: -90, el: 7, dn: 2.5, mv: 3 },            // the balance: the same five cents, and the loss weighs more
  { t: T.b7 - 0.05, tg: [BALP[0], 2.15, BALP[2]], d: 5.3, az: -90, el: 7, dn: 2.5 },
  { t: T.b7 + 0.4, tg: [YX - 0.7, 1.2, YZ - 0.9], d: 8.4, az: -96, el: 27, dn: 4.0, mv: 3 },          // you and the belt, over the heads of the queue: selling would make the loss real
  { t: T.b8, tg: [YX - 0.8, 1.2, YZ - 1.0], d: 8.2, az: -98, el: 27, dn: 4.0 },
  { t: T.fast + 0.6, tg: [YX - 0.9, 1.1, YZ - 1.1], d: 8.6, az: -101, el: 27, dn: 4.0 },               // the winners ride the belt away
  { t: T.rehook - 0.05, tg: [YX - 0.4, 1.3, YZ - 0.6], d: 7.8, az: -104, el: 24, dn: 4.0 },
  { t: T.rehook + 0.45, tg: [YX - 0.1, 1.3, YZ - 0.3], d: 4.7, az: -113, el: 9, dn: 2.8, mv: 3 },          // rehook: close on you, hugging the red ones
  { t: T.isnt, tg: [YX - 0.1, 1.3, YZ - 0.3], d: 4.45, az: -114, el: 9, dn: 2.8 },
  { t: T.isnt + 0.5, tg: [YX - 0.1, 1.3, YZ - 0.3], d: 4.0, az: -115, el: 9, dn: 2.8, mv: 3 },
  { t: T.b11 + 0.5, tg: [YX - 0.6, 0.9, YZ - 0.5], d: 15, az: -72, el: 24, dn: 9, mv: 1 },              // the study: the chart above, you below
  { t: T.b12 - 0.05, tg: [YX - 0.6, 0.9, YZ - 0.5], d: 14.2, az: -78, el: 23, dn: 9 },
  { t: T.b12 + 0.4, tg: [YX - 0.4, 1.3, YZ - 0.8], d: 7.8, az: -100, el: 19, dn: 4.0, mv: 3 },           // back to the hook: the bag held out again
  { t: T.b13 + 0.2, tg: [YX - 0.5, 1.3, YZ - 0.8], d: 8.4, az: -102, el: 19, dn: 4.0 },
  { t: T.b13 + 1.4, tg: [1.4, 0.8, 0.0], d: 19, az: -98, el: 24, dn: 6.5, mv: 1 },                      // a whole year: the shop empties, the light goes
  { t: T.b14 - 0.05, tg: [1.8, 0.8, 0.0], d: 20.5, az: -99, el: 26, dn: 7 },
  { t: T.b14 + 1.0, tg: [2.6, 0.6, -0.2], d: 23, az: -101, el: 32, dn: 7.5, mv: 1 },                    // the last card: rising over the empty checkout
  { t: DUR + 0.4, tg: [2.8, 0.6, -0.3], d: 25, az: -103, el: 34, dn: 7.5 },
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
{ const st = document.createElement('style'); st.textContent = `
.tag.gr{color:#06301A;background:#2FD27F;border-color:#2FD27F;} .tag.rd{color:#fff;background:#E0453A;border-color:#E0453A;}
.tag.big{font-size:30px;padding:14px 20px 13px;}
.board.bars .br .w small{display:block;margin-top:6px;font:600 17px/1 'Inter',sans-serif;letter-spacing:.08em;color:rgba(255,255,255,.6);text-transform:uppercase;}
.board.bars .br .g{width:210px;font-size:36px;} .board.bars .br .g s{color:rgba(255,255,255,.45);text-decoration:none;font-size:28px;margin-right:6px;}
.board.bars .br.rw .bar i{background:#2FD27F;}
.board.bars .x{margin-top:14px;font:700 26px/1 'Figtree',sans-serif;color:#FFE1A0;}
.board.bars .src{margin-top:16px;}
.yrchart{width:900px;box-sizing:border-box;padding:26px 0 22px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.yrchart .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#FFD27A;}
.yrchart .lg{margin-top:16px;font:700 26px/1 'Figtree',sans-serif;color:#fff;} .yrchart .lg i{display:inline-block;width:30px;height:8px;border-radius:4px;margin:0 10px 0 22px;vertical-align:5px;}
.yrchart svg{display:block;margin:10px auto 0;overflow:visible;}
.yrchart svg .ax{stroke:rgba(255,255,255,.35);stroke-width:3;} .yrchart svg .zr{stroke:rgba(255,255,255,.55);stroke-width:3;stroke-dasharray:10 9;}
.yrchart svg .gl{fill:none;stroke:#2FD27F;stroke-width:9;stroke-linecap:round;stroke-linejoin:round;} .yrchart svg .rl{fill:none;stroke:#FF5A4E;stroke-width:9;stroke-linecap:round;stroke-linejoin:round;}
.yrchart svg .br{stroke:#F7A600;stroke-width:5;fill:none;} .yrchart svg text{font:700 22px 'Inter',sans-serif;fill:rgba(255,255,255,.7);}
.yrchart svg .gp{font:800 44px 'JBM',monospace;fill:#FFC84A;} .yrchart svg .gs{font:700 22px 'Inter',sans-serif;fill:#FFC84A;letter-spacing:.1em;}
.yrchart .src{margin-top:10px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);}
.cal{font:800 34px/1 'JBM',monospace;color:#fff;background:rgba(8,10,26,.85);border:2px solid rgba(255,225,160,.6);border-radius:14px;padding:12px 18px 11px;}
.cal b{color:#FF8A80;font-weight:800;}
`; document.head.appendChild(st); }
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
const youTag = mk('tag am', 'you'), bagTag = mk('tag big', 'bag? <b>5¢</b>'), noTag = mk('tag grey', 'no thanks');
const chip = mk('chip', ''), chipA = mk('chip am', 'same thing · when you trade');
const winTag = mk('tag gr', '▲ winners'), losTag = mk('tag rd', '▼ losers');
// the study at the till: shoppers who took a plastic bag, with a five-cent charge and with a five-cent reward
const bars = mk('board bars', '<div class="t">shoppers who took a plastic bag</div>'
  + '<div class="br"><div class="w">5¢ charge<small>before → after</small></div><div class="bar"><i></i></div><div class="g"><s>82% →</s>40%</div></div>'
  + '<div class="br rw"><div class="w">5¢ reward<small>without → with</small></div><div class="bar"><i></i></div><div class="g"><s>84% →</s>82%</div></div>'
  + '<div class="x">charge: about half · reward: almost nothing</div><div class="src">one county in Maryland, 2012 · Homonoff 2018</div>');
const barI = [...bars.querySelectorAll('.bar i')], barG = [...bars.querySelectorAll('.g')], barRows = [...bars.querySelectorAll('.br')], barX = bars.querySelector('.x');
const plusTag = mk('tag gr big', '+5¢ <small>reward</small>'), minusTag = mk('tag rd big', '−5¢ <small>charge</small>');
const realTag = mk('tag rd', 'sell = the loss is real'), soldTags = W_ITEMS.map(() => mk('tag gr', 'sold +'));
const keptTag = mk('tag rd big', 'kept');
const rehookChip = mk('chip am', 'it feels like patience');
// the study: the year after the sale, return above the market (Odean 1998, Table VI: 84 and 252 trading days)
const CW = 820, CH = 300, cx = m => 70 + m / 12 * 640, cy = v => 150 - v * 46;
const gPts = [[0, 0], [4, 0.47], [12, 2.35]], rPts = [[0, 0], [4, -0.56], [12, -1.06]];
const pts = a => a.map(([m, v]) => `${cx(m).toFixed(1)},${cy(v).toFixed(1)}`).join(' ');
const plen = a => { let s = 0; for (let i = 1; i < a.length; i++) s += Math.hypot(cx(a[i][0]) - cx(a[i - 1][0]), cy(a[i][1]) - cy(a[i - 1][1])); return s; };
const GL = plen(gPts), RL = plen(rPts);
const chart = mk('yrchart', '<div class="t">the next year · return above the market</div>'
  + '<div class="lg"><i style="background:#2FD27F"></i>winners they sold<i style="background:#FF5A4E"></i>losers they kept</div>'
  + `<svg width="${CW}" height="${CH}" viewBox="0 0 ${CW} ${CH}"><line class="ax" x1="70" y1="20" x2="70" y2="270"/><line class="zr" x1="70" y1="150" x2="710" y2="150"/>`
  + `<text x="66" y="290" text-anchor="middle">sold</text><text x="710" y="290" text-anchor="middle">1 year</text><text x="64" y="${cy(0) - 12}" text-anchor="end"> </text>`
  + `<polyline class="gl" points="${pts(gPts)}" stroke-dasharray="${GL.toFixed(1)}" stroke-dashoffset="${GL.toFixed(1)}"/><polyline class="rl" points="${pts(rPts)}" stroke-dasharray="${RL.toFixed(1)}" stroke-dashoffset="${RL.toFixed(1)}"/>`
  + `<path class="br" d="M730 ${cy(2.35).toFixed(1)} h14 V${cy(-1.06).toFixed(1)} h-14" opacity="0"/><text class="gp" x="756" y="${(cy(0.65) + 2).toFixed(1)}" opacity="0">3.4</text><text class="gs" x="758" y="${(cy(0.65) + 30).toFixed(1)}" opacity="0">POINTS</text>`
  + `<text x="704" y="${(cy(0) + 30).toFixed(1)}" text-anchor="end">the market</text></svg>`
  + '<div class="src">10,000 trading accounts · 1987-93 · Odean 1998</div>');
const gLine = chart.querySelector('.gl'), rLine = chart.querySelector('.rl'), brk = chart.querySelector('.br'), gp = [...chart.querySelectorAll('.gp,.gs')];
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const cal = mk('cal', ''), redTag = mk('tag rd big', 'one red number');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Bags: Homonoff, AEJ: Economic Policy 2018 (Montgomery County, MD, 2012). Trades: Odean, Journal of Finance 1998\n(10,000 accounts, 1987-93; returns above the market, one year after the sale). A drawing, not a trading rule. Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setHTML = (e, s) => { if (e.innerHTML !== s) e.innerHTML = s; };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.7, 0.01, 0.3), 1);
  // you, the bag held out, "no thanks"
  const head = toW(0.0, 2.35, 0.0);
  putW(youTag, proj(head[0], head[1], head[2]), Math.max(win(t, -1, T.turn - 0.1, 0.01, 0.2), win(t, T.b7 + 0.3, T.b8 + 0.4, 0.2, 0.2), win(t, T.b12 + 0.3, T.hold13 - 0.15, 0.25, 0.2)), 1);
  { const p = offerBag.position; putW(bagTag, proj(p[0] ?? p.x, (p.y ?? 0) + 1.05, p.z), Math.max(win(t, T.dodge + 0.05, T.turn - 0.15, 0.15, 0.2), win(t, T.b12 + 0.4, T.b13 - 0.1, 0.2, 0.2)), pop(t, t < T.b12 ? T.dodge + 0.05 : T.b12 + 0.4)); }
  { const p = toW(0.2, 2.1, -0.75); putW(noTag, proj(...p), Math.max(win(t, T.bagq, T.turn + 0.05, 0.12, 0.2), win(t, T.five12, T.b13 - 0.05, 0.12, 0.2)), pop(t, t < T.b12 ? T.bagq : T.five12)); }
  put(chipA, W / 2, 472, win(t, T.turn + 0.05, T.why + 0.2, 0.2, 0.2), pop(t, T.turn + 0.05));                 // the turn, on screen as it is said
  // the winners and the losers in your arms
  { const pw = toW(0.75, ITEMS[4].y + 0.15, -0.2), pl = toW(0.75, ITEMS[1].y, -0.25);
    putW(winTag, proj(...pw), win(t, T.trade + 0.35, T.why + 0.1, 0.2, 0.2), pop(t, T.trade + 0.35)); putW(losTag, proj(...pl), win(t, T.trade + 0.55, T.why + 0.1, 0.2, 0.2), pop(t, T.trade + 0.55)); }
  // chips (one line that says where we are)
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.charged, T.b5 - 0.2, 'one county · a 5¢ charge'], [T.reward, T.b6 - 0.15, 'other stores · a 5¢ reward'], [T.charge6 - 0.1, T.b7 - 0.1, 'same 5 cents · a loss weighs more'], [T.study, T.b12 - 0.25, 'one study · 10,000 accounts']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  // the bars: the charge halves the plastic bags, the reward does almost nothing
  { const o = win(t, T.charged + 0.1, T.b6 - 0.2, 0.25, 0.25), u1 = eio(seg(t, T.fell, T.half + 0.25)), u2 = eio(seg(t, T.own, T.nothing + 0.1));
    barI[0].style.width = (lerp(82, 40, u1)).toFixed(1) + '%'; barI[1].style.width = (lerp(84, 82, u2)).toFixed(1) + '%';
    barRows[1].style.opacity = seg(t, T.reward - 0.05, T.reward + 0.25).toFixed(2); barX.style.opacity = seg(t, T.nothing, T.nothing + 0.3).toFixed(2);
    setHTML(barG[0], `<s style="opacity:${seg(t, T.half - 0.1, T.half + 0.2).toFixed(2)}">82% →</s>${Math.round(lerp(82, 40, u1))}%`); setHTML(barG[1], `<s style="opacity:${seg(t, T.nothing - 0.1, T.nothing + 0.2).toFixed(2)}">84% →</s>${Math.round(lerp(84, 82, u2))}%`);
    put(bars, W / 2, 760, o, pop(t, T.charged + 0.1)); }
  // the balance
  { const b = balIn(t), pp = new THREE.Vector3(), pm = new THREE.Vector3(); bal.userData.pans[0].getWorldPosition(pp); bal.userData.pans[1].getWorldPosition(pm);
    const o = win(t, T.b6 + 0.25, T.b7 - 0.05, 0.2, 0.2); putW(plusTag, proj(pp.x, pp.y + 0.05, pp.z), o * c01(b), pop(t, T.b6 + 0.25)); putW(minusTag, proj(pm.x, pm.y + 0.05, pm.z), o * c01(b), pop(t, T.b6 + 0.4)); }
  // selling would make the loss real; the winners are sold; the losers are kept
  { const p = [X0 + 0.4, 1.9, -1.3]; putW(realTag, proj(...p), win(t, T.sell7 - 0.05, T.b8 + 0.1, 0.15, 0.2), pop(t, T.sell7 - 0.05)); }
  W_ITEMS.forEach((it, j) => { const ps = itemPose(it, t), o = win(t, it.tFly + 0.45, it.tFly + 2.2, 0.12, 0.25); putW(soldTags[j], proj(ps[0], ps[1] + 0.45, ps[2]), o, pop(t, it.tFly + 0.45)); });
  { const p = toW(0.9, ITEMS[1].y, -0.35); putW(keptTag, proj(...p), win(t, T.losers, T.rehook - 0.05, 0.15, 0.2), pop(t, T.losers)); }
  put(rehookChip, W / 2, 412, win(t, T.rehook + 0.1, T.b11 - 0.1, 0.18, 0.2), pop(t, T.rehook + 0.1) * (t > T.isnt ? pop(t, T.isnt) : 1));
  { const isnt = t > T.isnt; setTxt(rehookChip, isnt ? 'it isn’t patience' : 'it feels like patience'); rehookChip.style.background = isnt ? '#E0453A' : ''; rehookChip.style.borderColor = isnt ? '#E0453A' : ''; rehookChip.style.color = isnt ? '#fff' : ''; }
  // the chart: the winners they sold against the losers they kept, over the next year
  { const o = win(t, T.study - 0.05, T.b12 - 0.2, 0.25, 0.25), ug = eio(seg(t, T.win11, T.pct - 0.2)), ur = eio(seg(t, T.los11, T.pct - 0.05)), ub = seg(t, T.pct - 0.05, T.pct + 0.25);
    gLine.setAttribute('stroke-dashoffset', (GL * (1 - ug)).toFixed(1)); rLine.setAttribute('stroke-dashoffset', (RL * (1 - ur)).toFixed(1));
    brk.setAttribute('opacity', ub.toFixed(2)); gp.forEach(e => e.setAttribute('opacity', ub.toFixed(2))); put(chart, W / 2, 870, o, pop(t, T.study - 0.05)); }
  // a whole year with one red number
  { const o = win(t, T.hold13 - 0.1, T.b14 - 0.1, 0.2, 0.25), k = Math.min(11, Math.floor(c01((t - T.hold13) / (T.red - T.hold13)) * 11.999)), p = toW(0.0, 2.65, 0.0);
    setHTML(cal, `${MON[k]} · <b>still holding</b>`); putW(cal, proj(...p), o, pop(t, T.hold13 - 0.1)); }
  { const p = toW(0.95, ITEMS[0].y, -0.35); putW(redTag, proj(...p), win(t, T.red, T.b14 + 0.2, 0.15, 0.25), pop(t, T.red)); }
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 940, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
const _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler(), _c = new THREE.Color();
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;

  // the queues (and the bags in their carts)
  for (const l of LANES) for (const m of LANE[l].mem) {
    const p = memPos(m, t), p2 = memPos(m, t - 0.05), v = Math.abs(p[0] - p2[0]) / 0.05; m.g.visible = p[2] > 0.01; if (!m.g.visible) continue;
    m.g.position.set(p[0], Math.abs(Math.sin(t * 9 + m.g.userData.ph)) * 0.07 * c01(v / 1.2), p[1]); m.g.scale.setScalar(p[2]); m.g.rotation.z = -0.05 * c01(v / 2.5);
    m.g.rotation.y = m.wait && t > m.tLeave ? Math.PI * eo(c01((t - m.tLeave) / 0.4)) : 0;
    const sw = m.swap ? back(seg(t, m.swap, m.swap + 0.3)) : 0, tote = m.tote0 || (m.swap && t >= m.swap);
    m.g.userData.pb.visible = !tote || sw < 0.5; m.g.userData.tb.visible = !!tote && (m.tote0 || sw >= 0.5);
    m.g.userData.pb.scale.setScalar(m.swap && t >= m.swap ? Math.max(0.001, 1 - sw * 2) : 1); m.g.userData.tb.scale.setScalar(m.tote0 ? 1 : Math.max(0.001, (sw - 0.5) * 2));
  }
  // the belts
  { let k = 0; for (const l of LANES) { const run = beltRun(l, t); for (let i = 0; i < NSL; i++, k++) { const x = X0 - 0.55 + ((i / NSL + run / 2.2) % 1) * 2.2; _p.set(x, 1.015, l * DZ - 1.3); slatM.setMatrixAt(k, _m4.compose(_p, _q.identity(), _s.set(1, 1, 1))); } } slatM.instanceMatrix.needsUpdate = true; }
  // signs: they glow when their lane is the story
  for (const l of LANES) { const S_ = signs[l]; if (!S_.face.material.map) { S_.face.material.map = signTex(S_.kind); S_.face.material.needsUpdate = true; }
    const g = l === 1 ? win(t, T.reward - 0.05, T.nothing + 0.4, 0.15, 0.4) : Math.max(win(t, T.charged - 0.05, T.half + 0.4, 0.15, 0.4) * (l === 0 ? 1 : 0.8), l === 0 ? Math.max(win(t, T.five0 - 0.05, T.bagq + 0.5, 0.12, 0.4), win(t, T.five12, T.b13, 0.12, 0.4)) : 0);
    S_.glow.material.opacity = 0.75 * g; S_.glow.material.color.set(S_.kind === 'charge' ? 0xFF6A50 : 0x50FF9A); S_.g.scale.setScalar(1 + 0.12 * g); }
  // the bag the cashier holds out to you (and shakes): during the hook, again at the end, and it is still there on the last card
  { const off = Math.max(win(t, T.dodge - 0.05, T.why + 0.2, 0.3, 0.5), win(t, T.b12 + 0.2, DUR + 2, 0.4, 0.3)), shake = Math.max(win(t, T.dodge + 0.15, T.bagq + 0.4, 0.1, 0.3), win(t, T.b12 + 0.5, T.b13 - 0.2, 0.1, 0.3)) * Math.sin(t * 22) * 0.18;
    const p0 = [X0 + 1.1, 1.08, -1.95], p1 = [X0 + 1.18, 1.36, -1.22];
    offerBag.position.set(lerp(p0[0], p1[0], off), lerp(p0[1], p1[1], off) + Math.abs(shake) * 0.15, lerp(p0[2], p1[2], off)); offerBag.rotation.set(shake * 0.5, 0.3, shake);
    offerArm.position.set(X0 + 1.1, 1.18, -2.1); offerArm.lookAt(offerBag.position.x, offerBag.position.y + 0.55, offerBag.position.z); offerArm.scale.set(1, 1, lerp(0.55, 1.15, off)); }
  // you: a shake of the head on "bag?", a hug for the losers
  { const no = Math.max(win(t, T.bagq, T.bagq + 0.7, 0.08, 0.25), win(t, T.five12, T.five12 + 0.7, 0.08, 0.25)); youG.rotation.y = FA + no * Math.sin(t * 19) * 0.22;
    const sq = squeeze(t); youBody.scale.set(1 + sq * 0.6, 1 - sq * 0.4, 1 + sq * 0.6); }
  YOU_MAT.emissiveIntensity = 0.14 + 0.45 * night; youLight.intensity = 22 * night;
  // your shopping: turns green and red on "trade"; the winners fly to the belt and are sold; the losers stay in your arms
  ITEMS.forEach(it => {
    const ps = itemPose(it, t); it.m.visible = ps[7]; if (!ps[7]) return;
    it.m.position.set(ps[0], ps[1], ps[2]); it.m.rotation.set(ps[3], ps[4], ps[5]); it.m.scale.setScalar(ps[6]);
    const u = seg(t, T.trade + (it.k === 'W' ? 0.0 : 0.18) + it.i * 0.03, T.trade + 0.3 + (it.k === 'W' ? 0.0 : 0.18) + it.i * 0.03), fl = win(t, T.trade, T.trade + 0.5, 0.05, 0.3);
    _c.copy(it.base).lerp(it.k === 'W' ? GREEN : RED, u); it.mat.color.copy(_c); it.mat.emissive.copy(it.k === 'W' ? GREEN : RED).multiplyScalar(0.25 * fl + (it.k === 'L' ? 0.18 * win(t, T.red, T.b14 + 1, 0.2, 0.6) + 0.1 * night : 0));
    it.tri.visible = u > 0.5; it.tri.scale.setScalar(back(seg(t, T.trade + 0.3, T.trade + 0.6)));
  });
  // the apple: it rolls off the top of the pile at 1.5 s, bounces and rolls towards the queue
  { const a0 = toW(0.5, APPLE0.y, 0.06); if (t < T.beat2) { const a = sway(t), hf = 1; apple.position.set(a0[0] + a * Math.sin(t * 5.1 + 3) * 0.5, a0[1], a0[2] + a * Math.sin(t * 3.7 + 6) * 0.6); apple.rotation.set(0, 0, 0); }
    else { const u = t - T.beat2, g = 9.8, vy = 0.9, y0 = a0[1]; let y, x = a0[0] - 1.25 * u - 0.6 * Math.min(u, 0.9) , z = a0[2] + 0.35 * u;
      const tf = (vy + Math.sqrt(vy * vy + 2 * g * (y0 - 0.12))) / g; if (u < tf) y = y0 + vy * u - g * u * u / 2; else { const u2 = u - tf, b = 1.6, tb = 2 * b / g; y = 0.12 + (u2 < tb ? b * u2 - g * u2 * u2 / 2 : 0); }
      const stop = Math.min(u, 2.4); x = a0[0] - 1.25 * stop - 0.6 * Math.min(stop, 0.9); z = a0[2] + 0.35 * stop; apple.position.set(x, y, z); apple.rotation.set(0, 0, stop * 7); } }
  // the balance: it pops up on the counter, a coin drops on each pan, the loss side goes down
  { const b = balIn(t); bal.visible = b > 0.001; bal.scale.setScalar(Math.max(0.001, b)); bal.userData.beam.rotation.z = -tilt(t); bal.userData.pans.forEach(pg => pg.rotation.z = tilt(t));
    coinPlus.visible = coinMinus.visible = b > 0.01; const c1 = seg(t, T.b6 + 0.05, T.b6 + 0.35), c2 = seg(t, T.charge6 - 0.05, T.charge6 + 0.25);
    coinPlus.position.y = -0.74 + 2.4 * (1 - eo(c1)); coinMinus.position.y = -0.74 + 2.4 * (1 - eo(c2)); coinMinus.scale.setScalar(1.2); coinPlus.visible = c1 > 0; coinMinus.visible = c2 > 0; }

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
  const boxes = [[16.0, 16.6, -66, 66, 0, 6.1, 'shop front'], [YX - 0.5, YX + 0.9, YZ - 0.6, YZ + 0.6, 0, 2.6, 'you']];
  for (const l of LANES) { boxes.push([X0 - 0.7, X0 + 2.9, l * DZ - 1.8, l * DZ - 0.8, 0, 1.5, 'counter ' + l], [X0 + 2.5, X0 + 2.9, l * DZ - 2.1, l * DZ - 0.5, 0, 3.4, 'sign ' + l], [X0 + 0.6, X0 + 1.6, l * DZ - 2.7, l * DZ - 1.8, 0, 2.0, 'cashier ' + l]); if (l !== 0) boxes.push([-8.5, X0 + 1.3, l * DZ - 0.6, l * DZ + 0.6, 0, 1.9, 'queue ' + l]); else boxes.push([-5.0, X0 - 0.9, -0.6, 0.6, 0, 1.9, 'queue 0']); }
  for (const sd of [-1, 1]) boxes.push([-14.5, 12.5, sd * 15.2 - 0.75, sd * 15.2 + 0.75, 0, 3.1, 'shelf']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (c.x > x0 - 0.5 && c.x < x1 + 0.5 && c.z > z0 - 0.5 && c.z < z1 + 0.5 && c.y > y0 - 0.5 && c.y < y1 + 0.5) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', swaps: SWAPS.map(r3), fly: T.fly.map(r3), sold: W_ITEMS.map(it => r3(it.tFly + 0.5 + 1.8)),
  serves: [-1, 1].flatMap(l => LANE[l].done.map(t => [r3(t), l])).sort((a, b) => a[0] - b[0]), leaves: LANE[0].mem.map(m => r3(m.tLeave)), months: Array.from({ length: 12 }, (_, k) => r3(T.hold13 + k * (T.red - T.hold13) / 12)), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '800 168px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
