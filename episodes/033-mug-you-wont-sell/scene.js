// The Mug You Won't Sell (episode 33, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a street of garage sales on a Saturday. You sell your old things in front of your garage, and every offer is too low.
// The picture changes meaning, not place: at the turn your garage door becomes a screen with your worst trade on it, and the street itself
// becomes the classroom of the two studies (desks pop up on the road). The light goes from morning to dusk; you never let go of the mug.
import * as THREE from 'three';
import { SKIN, MAT, M, rng, GB, person, house, prismGeo, bushTree, autumnTree } from './kit.js';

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
const R = rng(20261130 + 33);
const OPEN = Object.assign({ words: 'scene', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  garage: wt(1, 'garage'), every: wt(1, 'every'), offer: wt(1, 'offer'), insult1: wt(1, 'insult'),
  beat2: 1.5,                                               // the second event: three offers pop up at once around your table, each one lower than your tag
  turn: S(2) - 0.05, holding: wt(2, 'holding'), worst: wt(2, 'worst'), trade2: wt(2, 'trade'),
  why: S(3) - 0.05,
  b4: S(4) - 0.05, study: wt(4, 'study'), students: wt(4, 'students'), handed4: wt(4, 'handed'), mug4: wt(4, 'mug'),
  b5: S(5) - 0.05, owners: wt(5, 'owners'), seven5: wt(5, 'seven'), sell: wt(5, 'sell'),
  b6: S(6) - 0.05, everyone: wt(6, 'everyone'), same6: wt(6, 'same'), three: wt(6, 'three'),
  b7: S(7) - 0.05, trade7: wt(7, 'trade'), same7: wt(7, 'same'),
  b8: S(8) - 0.05, yours8: wt(8, 'yours'), market: wt(8, "market's"), price8: wt(8, 'price'), insult8: wt(8, 'insult'),
  rehook: S(9) - 0.05, holding9: wt(9, 'holding'), believing: wt(9, 'believing'), isnt: wt(9, "isn't"),
  b10: S(10) - 0.05, cls: wt(10, 'class'), mugs10: wt(10, 'mugs'), another: wt(10, 'another'), choc: wt(10, 'chocolate'),
  b11: S(11) - 0.05, nine: wt(11, 'nine'), ten: wt(11, 'ten'), kept: wt(11, 'kept'), whatever: wt(11, 'whatever'), got: wt(11, 'got'),
  b12: S(12) - 0.05, seven12: wt(12, 'seven'), mug12: wt(12, 'mug'), open12: wt(12, 'open'), today: wt(12, 'today'),
  b13: S(13) - 0.05, either: wt(13, 'either'), go: wt(13, 'go'),
  b14: S(14) - 0.05, maybe1: wt(14, 'maybe', 0), never: wt(14, 'never'), maybe2: wt(14, 'maybe', 1), yours14: wt(14, 'yours'),
  end: E(14),                                               // the last word ends here; the rest is the hold on the last card
};
T.use = T.end + 0.3;
T.off = [T.beat2, T.beat2 + 0.38, T.beat2 + 0.76];          // the three offers
T.shake = [T.off[0] + 0.32, T.off[1] + 0.32, T.off[2] + 0.32, T.insult1 - 0.05, T.insult8 - 0.05, T.go - 0.1];
T.lift = T.holding - 0.1;                                    // you pick the mug up off the table and keep it
T.flip = T.worst - 0.45;                                     // the garage door turns into a screen
T.classIn = T.study - 0.1; T.classOut = T.b7 + 0.1; T.class2In = T.b10 - 0.2; T.class2Out = T.b12 + 0.1;
T.swap = T.kept - 0.05;
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 110, 650);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.5, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  NIGHT: P(0x070B24, 0x141C4B, 0x30326A, 0x262A5E, 0xB4C2FF, 2.1, 0x5567C4, 0x3A3048, 1.55, 1, 1, 250, 42, 0xFFF4D6, 30),
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 40, 54, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.5, 0, 0.1, 60, 26, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.6, 0xA98AC0, 0x8A5A44, 1.2, 0.12, 0.5, 70, 10, 0xFFB060, 50),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.7, 0x5A62B0, 0x3A2A40, 1.15, 0.65, 0.85, 72, 36, 0xFFF4D6, 30),
};
// one Saturday: the sale opens in bright morning light, the light turns golden while you hold on, and the day is over when the last line comes
const SKY = [[0, 'DAY'], [T.b8, 'DAY'], [T.rehook + 1.6, 'GOLDEN'], [T.b12 - 0.4, 'GOLDEN'], [T.b13 + 0.4, 'SUNSET'], [T.b14 + 1.2, 'DUSK'], [DUR + 1, 'DUSK']];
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

// ───────────────────────── the street: houses face +z; the road runs along x (z 5 to 13.5); your garage is at x = GX
const GX = 3.5, GZ = -11, DW = 6.2, DH = 3.4;                // your garage door: centre x, front face z, width, height
const TZ = -5.6, YZ = -6.9;                                   // your table (centre z) and where you stand behind it
const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x8DBA62 })); ground.receiveShadow = true; scene.add(ground);
const world = new GB();
world.box(200, 0.04, 8.5, 0x737985, 0, 0.02, 9.25);                                                  // the road
for (let x = -96; x < 96; x += 6) world.box(3.0, 0.05, 0.22, 0xF2EFE6, x, 0.045, 9.25);              // centre line
for (const [z0, z1] of [[2.4, 5.0], [13.5, 16.1]]) { world.box(200, 0.1, z1 - z0, 0xDDD7C9, 0, 0.05, (z0 + z1) / 2); for (let x = -98; x < 98; x += 2.2) world.box(0.05, 0.11, z1 - z0, 0xC9C2B2, x, 0.055, (z0 + z1) / 2); }
for (const z of [5.0, 13.5]) world.box(200, 0.18, 0.28, 0xC4BDAE, 0, 0.09, z);                      // kerbs
// your house and your garage (the door is a screen, drawn below)
const LOTS = [{ x: -27, col: 0x7FA7C9, gx: -17 }, { x: -6.5, col: 0xE9C46A, gx: GX }, { x: 24.2, col: 0xD98C6A, gx: 14.6 }];
const rh = new GB();
for (const L of LOTS) {
  const m = house(9.2, 5.6, 9, { color: L.col, rand: rng(Math.round(L.x * 10) + 900), roof: 0x5A5E6C }); m.position.set(L.x, 0, GZ - 4.5); scene.add(m);
  world.box(7.6, 4.3, 8, 0xF1EADB, L.gx, 2.15, GZ - 4.0); world.box(7.8, 0.24, 8.2, 0xD9CFBC, L.gx, 4.3, GZ - 4.0);        // garage block
  rh.add(prismGeo(7.9, 4.4, 1.6), 0x5A5E6C, M(L.gx, 4.42, GZ - 4.0, 0, Math.PI / 2, 0));
  world.box(0.3, DH + 0.3, 0.2, 0xFFFFFF, L.gx - DW / 2 - 0.15, (DH + 0.3) / 2, GZ + 0.02); world.box(0.3, DH + 0.3, 0.2, 0xFFFFFF, L.gx + DW / 2 + 0.15, (DH + 0.3) / 2, GZ + 0.02); world.box(DW + 0.6, 0.3, 0.2, 0xFFFFFF, L.gx, DH + 0.15, GZ + 0.02);
  world.box(DW + 1.0, 0.05, 13.4, 0xCFCAC0, L.gx, 0.03, GZ + 6.7);                                                       // driveway
  world.box(1.3, 0.05, 13.4, 0xC9C2B2, L.x + 1.5, 0.03, GZ + 6.7);                                                       // front path
}
for (const x of [-33, -12.2, 9.0, 30]) world.box(0.55, 0.55, 11.0, 0x4E8A4C, x, 0.28, GZ + 5.5);                          // hedges between the lots
scene.add(new THREE.Mesh(rh.geo(), MAT));
for (const L of LOTS) if (L.gx !== GX) { const b = new GB(); for (let i = 0; i < 6; i++) b.box(DW, 0.08, 0.05, 0xD2C9B4, L.gx, 0.4 + i * 0.52, GZ + 0.06); b.box(DW, DH, 0.04, 0xEDE6D6, L.gx, DH / 2, GZ + 0.03); scene.add(b.mesh()); }
// the far side of the street: houses facing -z, trees along both pavements
for (const [x, col] of [[-30, 0x9FB8D8], [-10, 0xD9A86A], [10, 0x8FC1A0], [30, 0xE2B7B0]]) { const m = house(10, 6, 9, { color: col, front: -1, rand: rng(x + 4000) }); m.position.set(x, 0, 25); scene.add(m); }
{ const rr = rng(733); for (const [x, z] of [[-14, 1.4], [-3.4, 1.2], [11, 1.4], [-26, 1.4], [23, 1.3], [-20, 17.4], [-1, 17.6], [14, 17.4], [33, 17.5], [-36, 17.5]]) { const m = autumnTree(5.5 + rr() * 1.6, rr, { green: true }); m.position.set(x, 0, z); scene.add(m); }
  for (const [x, z] of [[-6, -1.5], [9.6, -0.8], [-31, -1], [-23.5, -0.5]]) { const m = bushTree(2.0 + rr() * 0.8, rr); m.position.set(x, 0, z); scene.add(m); } }
// your table and your things (prices on little white tags)
const T_TOP = 0.8;
world.box(3.6, 0.08, 1.1, 0xF2EEE4, GX, T_TOP - 0.04, TZ); for (const sx of [-1, 1]) for (const sz of [-1, 1]) world.box(0.06, T_TOP - 0.08, 0.06, 0x8A8F96, GX + sx * 1.6, (T_TOP - 0.08) / 2, TZ + sz * 0.45);
world.cyl(0.13, 0.17, 0.08, 8, 0x3A3F48, GX - 1.35, T_TOP + 0.04, TZ); world.cyl(0.035, 0.035, 0.6, 6, 0x3A3F48, GX - 1.35, T_TOP + 0.36, TZ); world.cyl(0.18, 0.32, 0.36, 10, 0xE9DCC0, GX - 1.35, T_TOP + 0.78, TZ);   // lamp
for (let i = 0; i < 4; i++) world.box(0.5, 0.09, 0.36, [0x3B6FB8, 0xC8423A, 0x2FA39A, 0xE9DCC0][i], GX + 1.3, T_TOP + 0.045 + i * 0.09, TZ + 0.05, 0, i * 0.2, 0);   // books
world.cyl(0.11, 0.16, 0.42, 9, 0x7A4FA0, GX - 0.7, T_TOP + 0.21, TZ - 0.12);                                            // vase
world.box(0.42, 0.26, 0.24, 0x2A2E36, GX + 0.6, T_TOP + 0.13, TZ - 0.2); world.cyl(0.07, 0.07, 0.02, 8, 0xC9CED6, GX + 0.52, T_TOP + 0.15, TZ - 0.07, Math.PI / 2, 0, 0);   // radio
for (const [x, z] of [[GX + 1.3, TZ + 0.3], [GX - 1.35, TZ + 0.42], [GX - 0.7, TZ + 0.2], [GX + 0.6, TZ + 0.0]]) world.box(0.16, 0.02, 0.11, 0xFFFFFF, x, T_TOP + 0.01, z);
// boxes and a clothes rail beside the table, a bike against the garage
for (const [x, z, s, c] of [[GX - 2.6, TZ + 0.2, 0.7, 0xC9A46A], [GX - 2.4, TZ - 0.8, 0.6, 0xB8935C], [GX + 2.6, TZ - 0.6, 0.65, 0xC9A46A]]) { world.box(s, s * 0.7, s, c, x, s * 0.35, z); world.box(s * 0.8, 0.06, s * 0.2, 0x9A7A4E, x, s * 0.7, z); }
world.box(0.06, 1.7, 0.06, 0x8A8F96, GX + 3.4, 0.85, TZ - 1.5); world.box(0.06, 1.7, 0.06, 0x8A8F96, GX + 3.4, 0.85, TZ + 0.5); world.box(0.06, 0.06, 2.0, 0x8A8F96, GX + 3.4, 1.7, TZ - 0.5);
for (let i = 0; i < 5; i++) world.box(0.5, 0.9, 0.12, [0xD94F70, 0x3B6FB8, 0xF2B134, 0x4C9A62, 0xE8E2D0][i], GX + 3.4, 1.22, TZ - 1.2 + i * 0.32);
// the neighbours' tables
for (const L of LOTS) if (L.gx !== GX) {
  world.box(3.0, 0.08, 1.0, 0xF2EEE4, L.gx, T_TOP - 0.04, TZ); for (const sx of [-1, 1]) for (const sz of [-1, 1]) world.box(0.06, T_TOP - 0.08, 0.06, 0x8A8F96, L.gx + sx * 1.3, (T_TOP - 0.08) / 2, TZ + sz * 0.42);
  const rr = rng(L.gx * 7 + 55); for (let i = 0; i < 6; i++) { const hgt = 0.15 + rr() * 0.4; world.box(0.3 + rr() * 0.2, hgt, 0.3, [0xE4572E, 0xF2B134, 0x8FB339, 0x7A4FA0, 0x2FA39A, 0xD94F70][i], L.gx - 1.15 + i * 0.46, T_TOP + hgt / 2, TZ + (rr() - 0.5) * 0.4); }
  world.box(0.75, 0.5, 0.75, 0xC9A46A, L.gx + 2.4, 0.25, TZ - 0.2);
}
// a hand-painted sign on the pavement
world.box(0.06, 1.25, 0.06, 0x7A5A3A, GX + 4.6, 0.62, 3.2); world.box(1.5, 0.9, 0.06, 0xFFFDF5, GX + 4.6, 1.05, 3.24);
scene.add(world.mesh());
const signTex = (() => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 160; const g = cv.getContext('2d'); g.fillStyle = '#FFFDF5'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#D8352E'; g.font = '900 54px Figtree'; g.textAlign = 'center'; g.fillText('SALE', 128, 70); g.font = '800 30px Figtree'; g.fillStyle = '#2A2E36'; g.fillText('TODAY →', 128, 122); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; })();
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(1.44, 0.86), new THREE.MeshBasicMaterial({ map: signTex, toneMapped: false })); m.position.set(GX + 4.6, 1.05, 3.28); scene.add(m); }
// string lights along your garage (they come on at dusk)
const BULBS = []; for (let i = 0; i < 9; i++) { const x = GX - DW / 2 - 0.3 + i * (DW + 0.6) / 8, y = DH + 0.45 - Math.sin(i / 8 * Math.PI) * 0.0; const g = glowSprite(0xFFC86A, 1.2, 1.2); g.position.set(x, y, GZ + 0.35); scene.add(g); BULBS.push(g); }

// ───────────────────────── your garage door: a 1024 x 562 canvas drawn every frame (a door with a sale sign, then the screen of your trade)
const CW = 1024, CHh = 562, scCv = document.createElement('canvas'); scCv.width = CW; scCv.height = CHh; const sx = scCv.getContext('2d');
const scTex = new THREE.CanvasTexture(scCv); scTex.colorSpace = THREE.SRGBColorSpace; scTex.anisotropy = 8;
const screenM = new THREE.Mesh(new THREE.PlaneGeometry(DW, DH), new THREE.MeshBasicMaterial({ map: scTex, toneMapped: false })); screenM.position.set(GX, DH / 2, GZ + 0.04); scene.add(screenM);
const scGlow = glowSprite(0x9FD0FF, 16, 9); scGlow.position.set(GX, DH / 2, GZ + 0.6); scene.add(scGlow);
function txt(g, s, x, y, font, col, al = 'center') { g.font = font; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); }
function path(g, pts, p, col, lw = 12) { const n = Math.max(2, Math.floor(p * (pts.length - 1)) + 1); g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < n; i++) i ? g.lineTo(pts[i][0], pts[i][1]) : g.moveTo(pts[i][0], pts[i][1]); g.stroke(); }
const FALL = (() => { const r = rng(91); const a = []; for (let i = 0; i <= 26; i++) { const u = i / 26; a.push([110 + u * 760, 150 + Math.pow(u, 0.85) * 270 + (r() - 0.5) * 34 * (i % 2 ? 1 : -0.6)]); } return a; })();
const ENTRY = FALL[0], NOW = FALL[FALL.length - 1];
function drawDoor(g, a = 1) {
  g.globalAlpha = a; g.fillStyle = '#ECE5D5'; g.fillRect(0, 0, CW, CHh);
  for (let i = 1; i < 6; i++) { g.fillStyle = '#D4CAB4'; g.fillRect(0, i * CHh / 6 - 4, CW, 8); g.fillStyle = '#F6F1E6'; g.fillRect(0, i * CHh / 6 + 4, CW, 4); }
  g.save(); g.translate(CW / 2, 200); g.rotate(-0.03); g.fillStyle = '#FFFFFF'; g.fillRect(-300, -96, 600, 192); g.strokeStyle = '#C9BFA6'; g.lineWidth = 4; g.strokeRect(-300, -96, 600, 192);
  txt(g, 'GARAGE SALE', 0, -18, '900 92px Figtree', '#D8352E'); txt(g, 'EVERYTHING MUST GO', 0, 56, '800 40px Figtree', '#2A2E36'); g.restore();
  g.fillStyle = 'rgba(200,190,170,.9)'; g.fillRect(CW / 2 - 330, 100, 46, 22); g.fillRect(CW / 2 + 286, 92, 46, 22);
  g.globalAlpha = 1;
}
function chartBase(g, dim = 1) {
  g.fillStyle = '#0B0F1E'; g.fillRect(0, 0, CW, CHh); g.fillStyle = 'rgba(255,255,255,0.035)'; for (let y = 0; y < CHh; y += 8) g.fillRect(0, y, CW, 2);
  for (let y = 120; y <= 480; y += 90) { g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(80, y, 860, 3); }
  g.globalAlpha = dim;
}
function drawScreen(t) {
  const g = sx; g.globalAlpha = 1;
  const fl = seg(t, T.flip, T.flip + 0.45);                          // the door flips into a screen at the turn (a wipe from the bottom up)
  if (t < T.flip) { drawDoor(g); scTex.needsUpdate = true; return; }
  chartBase(g);
  const night = sky.glow || 0, fade = (t > T.b14 + 0.6 ? 1 - 0.55 * seg(t, T.b14 + 0.6, T.b14 + 2.4) : 1);
  if (t < T.b7 - 0.2) {                                              // your worst trade: bought up here, still open, a long way down
    const dim = t > T.why + 0.4 ? 0.55 : 1; g.globalAlpha = dim;
    path(g, FALL, seg(t, T.flip + 0.15, T.trade2 + 0.25), '#FF5A4E', 13);
    g.fillStyle = '#F7A600'; g.beginPath(); g.arc(ENTRY[0], ENTRY[1], 17, 0, 7); g.fill();
    txt(g, 'YOU BOUGHT HERE', ENTRY[0] + 34, ENTRY[1] - 44, '800 40px Figtree', '#FFC84A', 'left');
    if (t > T.worst - 0.05) { const bl = 0.65 + 0.35 * Math.sin(t * 8); txt(g, 'YOUR TRADE', 975, 46, '800 40px Figtree', '#FFFFFF', 'right'); txt(g, 'STILL OPEN', 975, 104, '900 62px Figtree', `rgba(247,166,0,${bl.toFixed(2)})`, 'right'); }
    if (t > T.trade2 + 0.2) { g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(NOW[0], NOW[1], 15, 0, 7); g.fill(); }
  } else if (t < T.open12 - 0.35) {                                  // a trade works the same way: your price up here, the market's price down there
    g.globalAlpha = (t > T.rehook + 0.5 ? 0.6 : 1) * fade * (1 - 0.6 * seg(t, T.b12, T.b12 + 0.4));
    const yp = ENTRY[1], ym = NOW[1] - 40;
    path(g, FALL, 1, 'rgba(255,90,78,0.55)', 10);
    g.setLineDash([26, 18]); g.strokeStyle = '#F7A600'; g.lineWidth = 9; g.beginPath(); g.moveTo(ENTRY[0], yp); g.lineTo(ENTRY[0] + 790 * eo(seg(t, T.yours8 - 0.1, T.yours8 + 0.5)), yp); g.stroke(); g.setLineDash([]);
    if (t > T.yours8) txt(g, 'YOUR PRICE', 930, yp - 40, '800 46px Figtree', '#FFC84A', 'right');
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(NOW[0], NOW[1], 16, 0, 7); g.fill();
    if (t > T.market - 0.05) { const ins = win(t, T.insult8 - 0.05, T.insult8 + 1.1, 0.1, 0.3); g.fillStyle = ins > 0.01 ? `rgba(216,53,46,${(0.85 * ins + 0.15).toFixed(2)})` : 'rgba(255,255,255,0.12)'; const bw = 470; g.fillRect(NOW[0] - bw + 60, ym - 92, bw, 70);
      txt(g, "THE MARKET'S PRICE", NOW[0] - bw / 2 + 60, ym - 56, '800 42px Figtree', '#FFFFFF'); }
    if (t > T.insult8 - 0.05 && t < T.rehook + 0.4) txt(g, '✕', NOW[0] - 470, ym - 56, '900 96px Figtree', '#FF5A4E');
  } else {                                                           // you'd never open it today; you won't let it go
    g.globalAlpha = fade;
    if (t < T.b13) {
      txt(g, 'OPEN THIS TRADE TODAY?', CW / 2, 190, '800 74px Figtree', '#FFFFFF');
      if (t > T.today - 0.1) { const v = back(seg(t, T.today - 0.1, T.today + 0.2)); g.save(); g.translate(250, 360); g.scale(v, v); txt(g, 'NO', 0, 0, '900 170px Figtree', '#FF5A4E'); g.restore(); }
    } else {
      const bl = 0.7 + 0.3 * Math.sin(t * 6); txt(g, 'YOUR TRADE', CW / 2, 96, '800 72px Figtree', '#FFFFFF'); txt(g, 'STILL OPEN', CW / 2, 222, '900 124px Figtree', `rgba(247,166,0,${bl.toFixed(2)})`);
    }
  }
  if (fl < 1) { g.globalAlpha = 1; g.save(); g.beginPath(); g.rect(0, 0, CW, CHh * (1 - eio(fl))); g.clip(); drawDoor(g); g.restore(); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(0, CHh * (1 - eio(fl)) - 3, CW, 6); }
  g.globalAlpha = 1; scTex.needsUpdate = true;
}

// ───────────────────────── things you can hold: the mug (amber, like you), a chocolate bar
const MUG_M = new THREE.MeshLambertMaterial({ color: 0xF7A600, emissive: 0xA86A00, emissiveIntensity: 0.28 });
const MUGG = (() => { const b = new GB(); b.cyl(0.16, 0.14, 0.3, 12, 0xFFFFFF, 0, 0.15, 0); b.cyl(0.13, 0.13, 0.02, 12, 0x6A4A2A, 0, 0.295, 0); b.add(new THREE.TorusGeometry(0.085, 0.032, 6, 12), 0xFFFFFF, M(0.18, 0.15, 0)); return b.geo(); })();
const CHOC_M = new THREE.MeshLambertMaterial({ vertexColors: true });
const CHOCG = (() => { const b = new GB(); b.box(0.62, 0.1, 0.3, 0x6B3A22, 0, 0.05, 0); b.box(0.36, 0.115, 0.32, 0xC8423A, 0.13, 0.055, 0); b.box(0.06, 0.12, 0.33, 0xF2D27A, -0.06, 0.055, 0); for (let i = 0; i < 3; i++) b.box(0.04, 0.11, 0.3, 0x5A2E1A, -0.27 + i * 0.07, 0.056, 0); return b.geo(); })();
const MYMUG = new THREE.Mesh(MUGG, MUG_M); MYMUG.castShadow = true; MYMUG.scale.setScalar(1.35); scene.add(MYMUG);
const mugTag = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.13, 0.17), new THREE.MeshLambertMaterial({ color: 0xFFFFFF })); scene.add(mugTag);

// ───────────────────────── people
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.14 });
const someone = (s = 1) => person({ robe: TOPS[Math.floor(R() * TOPS.length)], skin: SKIN[Math.floor(R() * SKIN.length)], short: HAIR[Math.floor(R() * HAIR.length)], s: s * (0.93 + R() * 0.12) });
const YOU = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }); YOU.material = YOU_MAT; scene.add(YOU);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false })); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 14, 1.3); scene.add(youLight);
const youGlow = glowSprite(0xFFC86A, 2.0, 2.0); scene.add(youGlow);
// walkers: a path of [x, z] points, a start time and a speed; they stand still at the end of the path
const WALK = [];
function mkWalker(path, t0, sp, o = {}) {
  const g = o.g ?? someone(); scene.add(g);
  const L = []; let tot = 0; for (let i = 1; i < path.length; i++) { const l = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); L.push(l); tot += l; }
  const w = { g, path, L, tot, t0, sp, face: o.face, ph: R() * 6.28 }; WALK.push(w); return w;
}
function walkerAt(w, t) {   // [x, z, heading, moving]
  let dd = (t - w.t0) * w.sp; const moving = dd > 0 && dd < w.tot;
  dd = Math.max(0, Math.min(w.tot, dd)); let i = 0; while (i < w.L.length - 1 && dd > w.L[i]) { dd -= w.L[i]; i++; }
  const a = w.path[i], b = w.path[i + 1] ?? a, u = w.L[i] > 0 ? dd / w.L[i] : 1;
  const hd = (!moving && w.face != null) ? w.face : Math.atan2(-(b[1] - a[1]), (b[0] - a[0]) || 1e-6);
  return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), hd, moving];
}
// three buyers at your table: one already has your mug in her hands on frame 0
const FRONT = TZ + 1.25;
const B1 = mkWalker([[GX - 0.35, FRONT], [GX - 0.35, FRONT], [GX - 3.6, FRONT + 0.7], [GX - 9.5, 1.6], [-40, 3.6]], T.insult1 - 0.15, 2.6, { face: Math.PI / 2 });   // the buyers leave sideways, out of the camera's way
const B2 = mkWalker([[GX + 9.5, 3.8], [GX + 3.0, 3.8], [GX + 1.15, FRONT + 0.1]], -6.2, 2.0, { face: Math.PI / 2 });
const B3 = mkWalker([[GX - 8.5, 4.3], [GX - 3.2, 4.3], [GX - 1.45, FRONT + 0.15]], -5.4, 2.0, { face: Math.PI / 2 });
const B2out = T.insult1 + 0.05, B3out = T.insult1 + 0.25;
mkWalker([[GX - 2.35, TZ + 1.4], [GX - 2.35, TZ + 1.4], [GX - 5.0, TZ + 2.0], [GX - 11, 2.0], [-40, 4.0]], T.insult1 + 0.4, 2.4, { face: Math.PI / 2 });
B2.path2 = [[GX + 1.15, FRONT + 0.1], [GX + 4.2, FRONT + 0.8], [GX + 5.0, 1.9], [40, 3.6]]; B3.path2 = [[GX - 1.45, FRONT + 0.15], [GX - 4.2, FRONT + 0.9], [GX - 10, 1.8], [-40, 4.2]]; B2.sp2 = B3.sp2 = 2.6;
// neighbours and passers-by
mkWalker([[-34, 3.5], [40, 3.5]], -9.0, 1.35); mkWalker([[38, 4.3], [-40, 4.3]], -14.5, 1.25); mkWalker([[-40, 14.4], [40, 14.4]], -12, 1.2); mkWalker([[40, 15.2], [-40, 15.2]], -20, 1.45);
mkWalker([[-30, 15.0], [-30, 15.0], [40, 15.0]], 4, 1.3); mkWalker([[-9, 14.6], [-14, 4.2], [-17.6, FRONT + 0.1]], -4.0, 1.5, { face: Math.PI / 2 });
mkWalker([[-16.1, FRONT + 0.1], [-16.1, FRONT + 0.1]], 0, 1, { face: Math.PI / 2 }); mkWalker([[15.5, FRONT + 0.05], [15.5, FRONT + 0.05]], 0, 1, { face: Math.PI / 2 });
mkWalker([[13.9, FRONT + 0.3], [13.9, FRONT + 0.3], [14.3, 3.7], [40, 3.7]], 9.5, 1.3, { face: Math.PI / 2 });
for (const L of LOTS) if (L.gx !== GX) { const m = someone(); m.position.set(L.gx, 0, TZ - 1.3); m.rotation.y = -Math.PI / 2; scene.add(m); }    // the neighbours behind their tables

// ───────────────────────── the classroom on the road (the two studies): 4 columns x 5 rows of desks, students facing the camera side (+z)
const COLS = [GX - 3.75, GX - 1.25, GX + 1.25, GX + 3.75], ROWS = [5.9, 7.7, 9.5, 11.3, 13.1];
const DESK = (() => { const b = new GB(); b.box(1.15, 0.07, 0.62, 0xD8B98A, 0, 0.74, 0); for (const x of [-0.5, 0.5]) for (const z of [-0.24, 0.24]) b.box(0.05, 0.72, 0.05, 0x5A5F66, x, 0.36, z); return b.geo(); })();
const SEATS = [];
COLS.forEach((x, c) => ROWS.forEach((z, r) => {
  const st = someone(0.98); st.rotation.y = -Math.PI / 2; st.position.set(x, 0, z - 0.45); scene.add(st);
  const dk = new THREE.Mesh(DESK, MAT); dk.position.set(x, 0, z + 0.2); dk.castShadow = true; scene.add(dk);
  const mug = new THREE.Mesh(MUGG, MUG_M); mug.scale.setScalar(1.9); scene.add(mug);
  const choc = new THREE.Mesh(CHOCG, CHOC_M); choc.scale.setScalar(1.6); scene.add(choc);
  const glow = glowSprite(0xFFE9A0, 1.6, 1.6); glow.position.set(x, 1.3, z + 0.2); scene.add(glow);
  const k = c * 5 + r;
  SEATS.push({ c, r, x, z, st, dk, mug, choc, glow, owner: (c + r) % 2 === 0, d1: 0.06 * r + 0.05 * c + hash(k) * 0.05, d2: 0.04 * r + 0.03 * c + hash(k + 50) * 0.05, cls: c < 2 ? 1 : 2 });
}));
const SW1 = SEATS.find(s => s.c === 1 && s.r === 3), SW2 = SEATS.find(s => s.c === 2 && s.r === 1);    // the one in ten who swaps, in each class
const classShow = t => Math.max(win(t, T.classIn, T.classOut, 0.5, 0.45), win(t, T.class2In, T.class2Out, 0.5, 0.45));

// ───────────────────────── camera path (spherical keys around a target; `dn` = degrees below the middle of the frame)
const youPos = () => [GX + 0.7, 0, YZ];
const CAM = [
  { t: 0, tg: [GX - 0.3, 1.0, -4.8], d: 23, az: 22, el: 24, dn: 3.0 },                           // frame 0: your table, you, a buyer with your mug, more buyers coming, the street of sales
  { t: T.beat2 - 0.2, tg: [GX - 0.1, 1.05, -5.0], d: 20.5, az: 19, el: 23, dn: 3.0 },
  { t: T.beat2 + 0.3, tg: [GX + 0.1, 1.2, -5.4], d: 13.2, az: 9, el: 19, dn: 2.2, mv: 3 },         // beat 2: three offers at once
  { t: T.insult1 - 0.25, tg: [GX + 0.1, 1.2, -5.4], d: 12.4, az: 5, el: 18, dn: 2.2 },
  { t: T.insult1 + 0.3, tg: [GX - 1.5, 1.0, -3.0], d: 25.5, az: 27, el: 21, dn: 4, mv: 3 },          // "insult": they walk off; the whole street of sales
  { t: T.turn + 0.15, tg: [GX - 1.2, 1.0, -3.2], d: 24.5, az: 24, el: 20, dn: 4 },
  { t: T.holding + 0.3, tg: [GX, 1.55, -7.4], d: 10.6, az: -4, el: 9, dn: 2.2, mv: 3 },             // the turn: you pick the mug up and keep it ...
  { t: T.worst - 0.1, tg: [GX, 1.6, -7.5], d: 11.2, az: -5, el: 9, dn: 2.2 },
  { t: T.trade2 + 0.35, tg: [GX, 2.0, -9.3], d: 16.6, az: -7, el: 9, dn: 2.4, mv: 1 },              // ... and your garage door is a screen: your worst trade, still open
  { t: T.why - 0.1, tg: [GX, 2.0, -9.3], d: 15.6, az: -3, el: 9, dn: 2.4 },
  { t: T.why + 0.5, tg: [GX, 0.6, 9.3], d: 31, az: 0, el: 52, dn: 6.6, mv: 3 },                    // "here's why": up over the road, where the class pops up
  { t: T.handed4, tg: [GX, 0.6, 9.3], d: 29.5, az: 3, el: 51, dn: 6.6 },
  { t: T.owners + 0.1, tg: [GX, 0.6, 9.4], d: 28, az: 5, el: 49, dn: 6.8, mv: 1 },
  { t: T.everyone + 0.1, tg: [GX, 0.6, 9.4], d: 28, az: -4, el: 49, dn: 6.8, mv: 1 },
  { t: T.b7 - 0.05, tg: [GX, 0.6, 9.4], d: 29, az: -6, el: 50, dn: 6.8 },
  { t: T.b7 + 0.45, tg: [GX, 2.0, -9.3], d: 16.2, az: -6, el: 9, dn: 2.4, mv: 1 },                // "a trade works the same way": back to the screen
  { t: T.market + 0.1, tg: [GX + 0.3, 2.1, -9.6], d: 13.4, az: -5, el: 7, dn: 2.2, mv: 1 },
  { t: T.rehook - 0.05, tg: [GX + 0.3, 2.1, -9.6], d: 12.8, az: -3, el: 7, dn: 2.2 },
  { t: T.rehook + 0.4, tg: [GX + 0.7, 1.35, YZ + 0.2], d: 7.8, az: 12, el: 25, dn: 1.2, mv: 3 },     // rehook: close on you and the mug, glowing
  { t: T.isnt - 0.1, tg: [GX + 0.7, 1.35, YZ + 0.2], d: 7.2, az: 17, el: 25, dn: 1.2 },
  { t: T.isnt + 0.55, tg: [GX, 0.3, 3.0], d: 60, az: -12, el: 57, dn: 3.5, mv: 3 },                // "it isn't": straight up, the whole street
  { t: T.b10 + 0.25, tg: [GX, 0.6, 9.3], d: 31, az: -2, el: 52, dn: 6.6, mv: 1 },                  // two classes: mugs on the left, chocolate on the right
  { t: T.nine, tg: [GX, 0.6, 9.4], d: 29, az: 2, el: 50, dn: 6.8, mv: 1 },
  { t: T.b12 - 0.05, tg: [GX, 0.6, 9.4], d: 28.5, az: 5, el: 49, dn: 6.8 },
  { t: T.b12 + 0.4, tg: [GX + 0.4, 1.3, YZ + 0.6], d: 9.0, az: 18, el: 14, dn: 1.6, mv: 3 },        // "you'd never pay seven dollars for that mug"
  { t: T.open12 - 0.1, tg: [GX + 0.4, 1.3, YZ + 0.6], d: 8.5, az: 14, el: 14, dn: 1.6 },
  { t: T.open12 + 0.45, tg: [GX, 2.0, -9.3], d: 15.8, az: -6, el: 9, dn: 2.4, mv: 3 },               // "or open that trade today": the screen says no
  { t: T.b13 - 0.05, tg: [GX, 2.0, -9.3], d: 15.2, az: -4, el: 9, dn: 2.4 },
  { t: T.b13 + 0.45, tg: [GX + 0.4, 1.6, -7.8], d: 11.5, az: 10, el: 12, dn: 2.4, mv: 1 },            // you won't let either go
  { t: T.b14, tg: [GX + 0.4, 1.5, -7.6], d: 12.5, az: 13, el: 13, dn: 3 },
  { t: T.b14 + 2.4, tg: [GX + 0.2, 1.0, -6.6], d: 25, az: 20, el: 21, dn: 6.8, mv: 1 },              // dusk: the sale is over; you, the mug, the screen; the last card above
  { t: DUR + 0.4, tg: [GX + 0.2, 1.0, -6.6], d: 27.5, az: 22, el: 22, dn: 6.8 },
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
const css = document.createElement('style'); css.textContent = `
.bub{font:800 44px/1 'JBM',monospace;color:#12131C;background:#FFFDF5;padding:13px 20px 11px;border-radius:20px;box-shadow:0 8px 24px rgba(5,7,20,.45);}
.bub:after{content:'';position:absolute;left:50%;bottom:-15px;margin-left:-11px;border-left:11px solid transparent;border-right:11px solid transparent;border-top:16px solid #FFFDF5;}
.bub small{font:700 22px/1 'Inter',sans-serif;letter-spacing:.12em;color:#6A6F7A;margin-right:10px;vertical-align:5px;}
.nox{width:62px;height:62px;border-radius:50%;background:#D8352E;color:#fff;font:900 40px/62px 'Figtree',sans-serif;text-align:center;box-shadow:0 6px 18px rgba(5,7,20,.45);}
.ptag{font:800 34px/1 'JBM',monospace;color:#1C1300;background:#F7A600;padding:9px 13px 7px;border-radius:10px;box-shadow:0 6px 16px rgba(5,7,20,.4);}
.ptag.w{background:#FFFDF5;color:#12131C;}
.ptag.big{font-size:48px;padding:12px 18px 10px;border-radius:14px;}
.duo{width:860px;box-sizing:border-box;padding:28px 34px 26px;text-align:center;background:rgba(8,10,26,.88);border:2px solid rgba(255,225,160,.6);border-radius:30px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.duo .t{font:700 22px/1 'Inter',sans-serif;letter-spacing:.28em;text-transform:uppercase;color:#FFD27A;}
.duo .rw{display:flex;align-items:center;justify-content:space-between;margin-top:20px;padding:0 10px;}
.duo .rw span{font:700 38px/1.1 'Figtree',sans-serif;color:#fff;text-align:left;}
.duo .rw b{font:800 96px/1 'JBM',monospace;letter-spacing:-3px;color:#FFC84A;text-shadow:0 0 26px rgba(247,166,0,.45);}
.duo .rw.w b{color:#FFFFFF;text-shadow:none;}
.duo .src{margin-top:18px;font:500 20px/1.3 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.66);white-space:normal;}
`; document.head.appendChild(css);
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
const YMIN = SH ? 700 : 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 120) / 840) * 840 + 120, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);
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
const chip = mk('chip', ''), turnChip = mk('chip am', 'same thing · your trades');
const youTag = mk('tag am', 'you');
const OFF = [['$2', B1], ['$3', B2], ['$1', B3]].map(([v, w]) => ({ v, w, el: mk('bub', '<small>OFFER</small>' + v + '?'), x: mk('nox', '✕') }));
const myTag = mk('ptag big', '$7');
const ownT = SEATS.map(s => mk('ptag ' + (s.owner ? '' : 'w'), s.owner ? '$7' : '$3'));
const duo1 = mk('duo', '<div class="t">the same mug · one study</div><div class="rw"><span>owners asked</span><b>$7</b></div><div class="rw w"><span>everyone else</span><b>$3</b></div><div class="src">medians: owners $7.12 · buyers $2.87 · choosers $3.12 · Kahneman, Knetsch &amp; Thaler 1990</div>');
const d1rows = [...duo1.querySelectorAll('.rw')], d1b = [...duo1.querySelectorAll('.rw b')];
const clsTag1 = mk('tag am', 'class 1 · handed <b>mugs</b>'), clsTag2 = mk('tag', 'class 2 · handed <b>chocolate</b>');
const swapTags = [mk('tag grey', 'swapped'), mk('tag grey', 'swapped')];
const duo2 = mk('duo', '<div class="t">offered a swap · another study</div><div class="rw"><span>kept the mug</span><b>89%</b></div><div class="rw w"><span>kept the chocolate</span><b>90%</b></div><div class="src">free choice, nothing handed out first: 56% mug · 44% chocolate · Knetsch 1989</div>');
const d2rows = [...duo2.querySelectorAll('.rw')];
const rehookChip = mk('chip am', 'it feels like believing in it');
const neverTag = mk('bub', '<small>PAY</small>$7?'), neverX = mk('nox', '✕');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Mug prices: medians, Kahneman, Knetsch & Thaler 1990. Mug or chocolate: Knetsch 1989.\nAn illustration of how owning changes value, not a trading rule. Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };

// where the mug is: in the first buyer's hands, back on the table, then in yours for good
const MUG_T = [GX - 0.05, T_TOP, TZ + 0.12];
function mugAt(t) {
  const b = walkerAt(B1, Math.min(t, B1.t0)), inHand = [b[0] + 0.42, 1.1 + 0.05 * Math.sin(t * 3.1), b[1] - 0.3], down = T.off[2] + 0.5;
  const yp = youPos(), mine = [yp[0] - 0.02, 0.98 + 0.03 * Math.sin(t * 1.7), yp[2] + 0.46];
  if (t < down) return inHand;
  if (t < down + 0.35) { const u = eio(seg(t, down, down + 0.35)); return [lerp(inHand[0], MUG_T[0], u), lerp(inHand[1], MUG_T[1], u) + Math.sin(u * Math.PI) * 0.15, lerp(inHand[2], MUG_T[2], u)]; }
  if (t < T.lift) return MUG_T;
  const u = eio(seg(t, T.lift, T.lift + 0.45)); return [lerp(MUG_T[0], mine[0], u), lerp(MUG_T[1], mine[1], u) + Math.sin(u * Math.PI) * 0.25, lerp(MUG_T[2], mine[2], u)];
}
const shakeAt = t => T.shake.reduce((a, s) => a + Math.sin(seg(t, s, s + 0.55) * Math.PI * 3) * win(t, s, s + 0.55, 0.05, 0.1), 0);

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.7, 0.01, 0.3), 1);
  const yp = youPos();
  putW(youTag, proj(yp[0], 2.25, yp[2]), Math.max(win(t, -1, T.insult1 + 0.2, 0.01, 0.2), win(t, T.flip + 0.6, T.why, 0.2, 0.15), win(t, T.b7 + 0.6, T.rehook, 0.2, 0.15), win(t, T.b13 + 0.5, T.maybe1 + 0.6, 0.25, 0.3)), 1);
  // the offers: each buyer says a price; you shake your head
  OFF.forEach((o, i) => { const p = walkerAt(o.w, t), ti = T.off[i], a = win(t, ti, T.insult1 + 0.35, 0.12, 0.2); putW(o.el, proj(p[0], 2.45, p[1]), a, pop(t, ti));
    putW(o.x, proj(p[0] + 0.55, 2.0, p[1] - 0.1), win(t, ti + 0.38, T.insult1 + 0.35, 0.08, 0.2), pop(t, ti + 0.38)); });
  { const m = mugAt(t); putW(myTag, proj(m[0], m[1] + 0.85, m[2]), Math.max(win(t, -1, T.insult1 + 0.3, 0.01, 0.2), win(t, T.b12 + 0.3, T.open12 + 0.2, 0.2, 0.2)), t > T.b12 ? pop(t, T.b12 + 0.3) : 1); }
  put(turnChip, W / 2, 472, win(t, T.holding - 0.1, T.why - 0.05, 0.2, 0.2), pop(t, T.holding - 0.1));
  // the first study: half of the class gets a mug; owners' price, everyone else's price
  const c1 = win(t, T.classIn, T.classOut, 0.3, 0.3);
  SEATS.forEach((s, i) => { const e = ownT[i]; if (c1 < 0.01) return place(e, 0, 0, 0); const t0 = s.owner ? T.seven5 - 0.05 + s.d2 : T.three - 0.12 + s.d2; putW(e, proj(s.x, 2.35, s.z - 0.45), Math.min(c1, seg(t, t0, t0 + 0.15)), pop(t, t0), 0, 1560); });
  { const o = win(t, T.owners, T.b7 - 0.1, 0.25, 0.25); d1rows[1].style.opacity = seg(t, T.everyone, T.everyone + 0.3).toFixed(2); d1b[0].style.opacity = seg(t, T.seven5 - 0.05, T.seven5 + 0.15).toFixed(2); d1b[1].style.opacity = seg(t, T.three - 0.1, T.three + 0.1).toFixed(2); put(duo1, W / 2, 690, o, pop(t, T.owners)); }
  // the second study: one class handed mugs, the other chocolate; nine in ten keep what they got
  const c2 = win(t, T.class2In, T.class2Out, 0.3, 0.3);
  { const a = proj(COLS[0] + 1.25, 2.9, ROWS[0] - 0.9), b = proj(COLS[2] + 1.25, 2.9, ROWS[0] - 0.9);
    putW(clsTag1, a, Math.min(c2, win(t, T.mugs10 - 0.1, T.nine - 0.1, 0.2, 0.2)), pop(t, T.mugs10 - 0.1), 0, 1560); putW(clsTag2, b, Math.min(c2, win(t, T.choc - 0.1, T.nine - 0.1, 0.2, 0.2)), pop(t, T.choc - 0.1), 0, 1560); }
  [SW1, SW2].forEach((s, i) => putW(swapTags[i], proj(s.x, 2.6, s.z - 0.45), Math.min(c2, win(t, T.swap + 0.5, T.b12, 0.2, 0.2)), pop(t, T.swap + 0.5), 0, 1560));
  { const o = win(t, T.nine - 0.05, T.b12 - 0.1, 0.25, 0.25); d2rows[1].style.opacity = seg(t, T.ten - 0.05, T.ten + 0.25).toFixed(2); put(duo2, W / 2, 690, o, pop(t, T.nine - 0.05)); }
  // chips: one line that says where we are
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.classIn + 0.1, T.owners - 0.1, 'one study · a class · a mug'], [T.b7 + 0.1, T.rehook - 0.15, 'a trade · the same way'], [T.b10 + 0.1, T.nine - 0.1, 'another study · two classes']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  put(rehookChip, W / 2, 412, win(t, T.believing - 0.1, T.isnt + 0.35, 0.18, 0.2), pop(t, T.believing - 0.1));
  // you'd never pay seven for that mug
  { const m = mugAt(t), p = proj(m[0] - 1.25, m[1] + 1.25, m[2] + 0.2); putW(neverTag, p, win(t, T.seven12 - 0.1, T.open12 + 0.1, 0.15, 0.2), pop(t, T.seven12 - 0.1)); putW(neverX, [p[0] + 120, p[1] + 70, p[2]], win(t, T.mug12, T.open12 + 0.1, 0.1, 0.2), pop(t, T.mug12)); }
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 900, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;

  // walkers (the buyers leave after "insult")
  for (const w of WALK) {
    let p;
    if (w.path2 && t >= (w === B2 ? B2out : B3out)) { const t0 = w === B2 ? B2out : B3out; if (!w.w2) { w.w2 = { path: w.path2, L: [], tot: 0, t0, sp: w.sp2 ?? 1.6, ph: w.ph }; for (let i = 1; i < w.path2.length; i++) { const l = Math.hypot(w.path2[i][0] - w.path2[i - 1][0], w.path2[i][1] - w.path2[i - 1][1]); w.w2.L.push(l); w.w2.tot += l; } } p = walkerAt(w.w2, t); }
    else p = walkerAt(w, t);
    w.g.position.set(p[0], p[3] ? Math.abs(Math.sin(t * 9 + w.ph)) * 0.06 : 0, p[1]); w.g.rotation.y = p[2] + (p[3] ? 0 : Math.sin(t * 1.3 + w.ph) * 0.12); w.g.rotation.z = p[3] ? -0.05 : 0;
  }
  // you: behind your table, shaking your head at every offer; the mug stays in your hands from the turn on
  const yp = youPos(), hug = win(t, T.rehook, T.isnt + 0.1, 0.3, 0.3);
  YOU.position.set(yp[0], 0, yp[2]); YOU.rotation.y = -Math.PI / 2 + 0.38 * shakeAt(t); YOU.scale.set(1 + 0.04 * hug, 1, 1 + 0.04 * hug);
  youRing.position.set(yp[0], 0.05, yp[2]); youRing.scale.setScalar(1.15 + 0.08 * Math.sin(t * 5));
  YOU_MAT.emissiveIntensity = 0.14 + 0.5 * night + 0.12 * hug; youLight.position.set(yp[0] + 0.3, 3.2, yp[2] + 1.6); youLight.intensity = 22 * night + 5 * hug;
  { const m = mugAt(t); MYMUG.position.set(m[0], m[1], m[2]); MYMUG.rotation.y = t < T.lift ? 0.6 + 0.25 * Math.sin(t * 2.2) : -Math.PI / 2 + 0.38 * shakeAt(t);
    mugTag.position.set(m[0] - 0.05, m[1] + 0.22, m[2] + 0.23); mugTag.rotation.y = MYMUG.rotation.y; MUG_M.emissiveIntensity = 0.28 + 0.3 * hug + 0.3 * night;
    youGlow.position.set(m[0], m[1] + 0.2, m[2] + 0.1); youGlow.material.opacity = 0.3 * hug; }
  // the classroom: pops up on the road for each study
  const cs = classShow(t), first = t < (T.classOut + T.class2In) / 2;
  SEATS.forEach(st => {
    const pin = first ? back(seg(t, T.classIn + st.d1, T.classIn + st.d1 + 0.35)) * (1 - eio(seg(t, T.classOut + st.d1, T.classOut + st.d1 + 0.3)))
                      : back(seg(t, T.class2In + st.d1, T.class2In + st.d1 + 0.35)) * (1 - eio(seg(t, T.class2Out + st.d1, T.class2Out + st.d1 + 0.3)));
    const k = Math.max(0.001, pin); st.st.scale.setScalar(k); st.dk.scale.setScalar(k); st.st.visible = st.dk.visible = pin > 0.01;
    st.st.position.y = first && !st.owner ? 0.4 * Math.sin(seg(t, T.everyone - 0.05 + st.d2 * 0.6, T.everyone + 0.3 + st.d2 * 0.6) * Math.PI) : 0; st.st.rotation.y = -Math.PI / 2 + Math.sin(t * 1.1 + st.d1 * 40) * 0.08;
    // what is on the desk
    let hasMug = 0, hasChoc = 0, my = 0, cy = 0;
    if (first) { if (st.owner) { const d = T.handed4 + st.d2; hasMug = pin * seg(t, d, d + 0.05); my = (1 - eo(seg(t, d, d + 0.35))) * 2.2; } }
    else {
      const swapped = (st === SW1 || st === SW2) && t >= T.swap;
      const dm = T.mugs10 - 0.05 + st.d2 * 1.2, dc = T.choc - 0.05 + st.d2 * 1.2, out = seg(t, T.swap, T.swap + 0.35), inn = seg(t, T.swap + 0.25, T.swap + 0.6);
      if (st.cls === 1) { hasMug = pin * seg(t, dm, dm + 0.05) * (st === SW1 ? 1 - out : 1); my = (1 - eo(seg(t, dm, dm + 0.35))) * 2.2 + (st === SW1 ? out * 2.5 : 0); if (st === SW1) { hasChoc = pin * (inn > 0 ? 1 : 0); cy = (1 - eo(inn)) * 2.5; } }
      else { hasChoc = pin * seg(t, dc, dc + 0.05) * (st === SW2 ? 1 - out : 1); cy = (1 - eo(seg(t, dc, dc + 0.35))) * 2.2 + (st === SW2 ? out * 2.5 : 0); if (st === SW2) { hasMug = pin * (inn > 0 ? 1 : 0); my = (1 - eo(inn)) * 2.5; } }
      void swapped;
    }
    if (first && st.owner) my += 0.35 * Math.sin(seg(t, T.same6 - 0.05 + st.d2 * 0.5, T.same6 + 0.35 + st.d2 * 0.5) * Math.PI);
    st.mug.visible = hasMug > 0.01; st.mug.position.set(st.x - 0.15, 0.78 + my, st.z + 0.2); st.mug.rotation.y = 0.7; st.mug.scale.setScalar(1.9 * Math.max(0.001, hasMug));
    st.choc.visible = hasChoc > 0.01; st.choc.position.set(st.x, 0.79 + cy, st.z + 0.22); st.choc.rotation.y = 0.15; st.choc.scale.setScalar(1.6 * Math.max(0.001, hasChoc));
    const kept = !first && st !== SW1 && st !== SW2 ? win(t, T.kept, T.b12 - 0.2, 0.2, 0.3) : 0, rest = first && !st.owner ? win(t, T.everyone - 0.05, T.b7 - 0.2, 0.2, 0.3) : 0;
    st.glow.material.opacity = 0.7 * Math.max(kept, 0.75 * rest) * pin; st.glow.material.color.setHex(rest > 0 ? 0xFFFFFF : 0xFFE9A0); st.glow.position.y = rest > 0 ? 1.0 : 1.25;
  });
  void cs;
  // the street lights up at dusk
  BULBS.forEach((g, i) => { g.material.opacity = (0.85 * night) * (0.85 + 0.15 * Math.sin(t * 3 + i)); });
  drawScreen(t); scGlow.material.opacity = t > T.flip ? 0.22 + 0.35 * night : 0;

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
  const boxes = [];
  for (const L of LOTS) boxes.push([L.x - 4.6, L.x + 4.6, GZ - 9, GZ, 0, 8.5, 'house'], [L.gx - 3.9, L.gx + 3.9, GZ - 8, GZ + 0.1, 0, 6.1, 'garage']);
  for (const x of [-30, -10, 10, 30]) boxes.push([x - 5, x + 5, 20.5, 29.5, 0, 9, 'far house']);
  boxes.push([GX - 1.8, GX + 1.8, TZ - 0.55, TZ + 0.55, 0, 1.7, 'your table'], [GX - 0.5, GX + 0.5, YZ - 0.5, YZ + 0.5, 0, 1.9, 'you'], [COLS[0] - 0.7, COLS[3] + 0.7, ROWS[0] - 1, ROWS[4] + 0.6, 0, 2.0, 'class']);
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
window.CUES = { T: Object.fromEntries(Object.entries(T).map(([k, v]) => [k, Array.isArray(v) ? v.map(r3) : r3(v)])), DUR, open: OPEN, arm: 'N',
  offers: T.off.map(r3), shakes: T.shake.map(r3), mugDown: r3(T.off[2] + 0.5), lift: r3(T.lift), flip: r3(T.flip),
  desks1: SEATS.map(s => r3(T.classIn + s.d1)), mugs1: SEATS.filter(s => s.owner).map(s => r3(T.handed4 + s.d2)), tags7: SEATS.filter(s => s.owner).map(s => r3(T.seven5 - 0.05 + s.d2)), tags3: SEATS.filter(s => !s.owner).map(s => r3(T.three - 0.15 + s.d2)),
  desks2: SEATS.map(s => r3(T.class2In + s.d1)), mugs2: SEATS.filter(s => s.cls === 1).map(s => r3(T.mugs10 - 0.05 + s.d2 * 1.2)), chocs2: SEATS.filter(s => s.cls === 2).map(s => r3(T.choc - 0.05 + s.d2 * 1.2)), swap: r3(T.swap),
  hops: SEATS.filter(s => !s.owner).map(s => r3(T.everyone - 0.05 + s.d2 * 0.6)), bounce: r3(T.same6 - 0.05), out1: r3(T.classOut), out2: r3(T.class2Out), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '900 92px Figtree', '800 30px JBM', '800 96px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
