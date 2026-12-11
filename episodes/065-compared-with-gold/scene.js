// Compared With Gold (episode 65, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a stadium on a sunny afternoon, the medal ceremony already under way. You won silver (amber, on the left step) and
// stand with your head down; the one with bronze jumps for joy; confetti falls, the crowd does a wave, cameras flash. At 1.5 s confetti cannons fire.
// At the turn the big screen over the stand becomes your winning trade: a line from BUY up to SOLD. Silver looks up at gold, bronze looks down at
// fourth place (no medal). The screen reads 413 faces: bronze smiled more often. Your trade again: after SOLD the line climbs on to a gold TOP, and a
// MISTAKE? stamp comes down (and is struck out). Ten random weeks after a sale: eight close above it (a panel). Back on the podium in golden light,
// second place in a race and in a trade; at sunset you look up at gold.
import * as THREE from 'three';
import { SKIN, rng, GB, person, crowdGeos, athlete, podiumGeo } from './kit.js';

// ───────────────────────── basics
const W = 1080, H = 1920, QP = new URLSearchParams(location.search);
const TIM = window.TIMING;
const S = i => TIM.sentences[i - 1].s, E = i => TIM.sentences[i - 1].e;
const strip = s => s.replace(/[.,?!:']/g, '').toLowerCase();
function wt(si, text, nth = 0) { const ws = TIM.words.filter(w => w.si === si && strip(w.t) === strip(text)); if (!ws[nth]) throw new Error('no word ' + si + ' ' + text); return ws[nth].s; }
const DUR = TIM.duration + 1.25; window.DUR = DUR;
const c01 = x => x < 0 ? 0 : x > 1 ? 1 : x, lerp = (a, b, u) => a + (b - a) * u;
const sm = (a, b, x) => { const u = c01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eo = x => 1 - Math.pow(1 - x, 3);
const back = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const seg = (t, a, b) => c01((t - a) / (b - a));
const win = (t, a, b, fi = .25, fo = .25) => Math.min(seg(t, a, a + fi), 1 - seg(t, b, b + fo));
const hash = x => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const R = rng(20261265);
const OPEN = Object.assign({ words: 'you', text: 'banner', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                   // confetti cannons fire on both sides of the podium, every camera flashes
  silver1: wt(1, 'silver') - 0.1, sadder: wt(1, 'sadder') - 0.1, bronze1: wt(1, 'bronze') - 0.1,
  turn: S(2) - 0.05, same: wt(2, 'same') - 0.1, close2: wt(2, 'close') - 0.1, winning: wt(2, 'winning') - 0.1, trade2: wt(2, 'trade') - 0.1,   // the turn: the big screen shows your winning trade
  why: S(3) - 0.05,
  b4: S(4) - 0.05, gold4: wt(4, 'gold') - 0.1, bronze4: wt(4, 'bronze') - 0.1, fourth: wt(4, 'fourth') - 0.1, place4: wt(4, 'place') - 0.1,
  b5: S(5) - 0.05, read: wt(5, 'read') - 0.1, n413: wt(5, '413') - 0.1, faces: wt(5, 'faces') - 0.1, podium5: wt(5, 'podium') - 0.1, bronze5: wt(5, 'bronze') - 0.1, smiled: wt(5, 'smiled') - 0.1, often: wt(5, 'often') - 0.1,
  b6: S(6) - 0.05, profit: wt(6, 'profit') - 0.1, compare6: wt(6, 'compare') - 0.1, top: wt(6, 'top') - 0.1,
  rehook: S(7) - 0.05, climbs: wt(7, 'climbs') - 0.1, sell7: wt(7, 'sell') - 0.1, mistake: wt(7, 'mistake') - 0.1,
  b8: S(8) - 0.05, isnt: wt(8, "isn't") - 0.1,
  b9: S(9) - 0.05, day9: wt(9, 'day') - 0.1, coin9: wt(9, 'coin') - 0.1, trend: wt(9, 'trend') - 0.1, closes: wt(9, 'closes') - 0.1, higher: wt(9, 'higher') - 0.1, within: wt(9, 'within') - 0.1, week: wt(9, 'week') - 0.1, four: wt(9, 'four') - 0.1, five: wt(9, 'five') - 0.1,
  b10: S(10) - 0.05, race: wt(10, 'race') - 0.1, proud: wt(10, 'proud') - 0.1, second1: wt(10, 'second', 0) - 0.1, trade10: wt(10, 'trade') - 0.1, second2: wt(10, 'second', 1) - 0.1, losing: wt(10, 'losing') - 0.1,
  b11: S(11) - 0.05, maybe1: wt(11, 'Maybe', 0) - 0.1, early: wt(11, 'early') - 0.1, maybe2: wt(11, 'Maybe', 1) - 0.1, compared: wt(11, 'compared') - 0.1, gold11: wt(11, 'gold') - 0.1,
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
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 160, 900);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.3, 2600);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF4ECD2, 0xE9E6D8, 0xFFF1D6, 3.4, 0xCFE8FF, 0xD2AE7C, 1.75, 0, 0, 150, 52, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.0, 0xE8D2B0, 0xC08A55, 1.55, 0, 0.1, 160, 24, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9A58, 2.3, 0xA98AC0, 0x8A5A44, 1.3, 0.08, 0.35, 168, 8, 0xFFB060, 56),
};
// one afternoon: bright through the ceremony and the numbers, golden back on the podium, sunset at the end
const SKY = [[0, 'DAY'], [T.b10 - 0.6, 'DAY'], [T.b10 + 1.6, 'GOLDEN'], [T.b11 - 0.1, 'GOLDEN'], [T.b11 + 2.6, 'SUNSET'], [DUR + 1, 'SUNSET']];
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

// ───────────────────────── canvas helpers
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return { cv, g: cv.getContext('2d'), tx }; }
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const ctext = (g, s, x, y, font, col, al = 'center') => { g.font = font; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };

// ───────────────────────── the stadium (the camera looks toward -z at the podium; +x is to the right of the frame)
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x6FAE4C })); floor.receiveShadow = true; scene.add(floor);
const world = new GB();
// mown stripes on the infield
for (let k = -6; k <= 6; k++) world.box(4.2, 0.012, 60, k % 2 ? 0x79B857 : 0x6AA847, k * 4.2, 0.006, 20);
// the home straight behind the podium: six lanes, white lines
const TZ0 = -3.0, NL = 6, LW = 1.22, TZ1 = TZ0 - NL * LW;
world.box(160, 0.03, NL * LW + 0.6, 0xC2553A, 0, 0.015, (TZ0 + TZ1) / 2);
for (let l = 0; l <= NL; l++) world.box(160, 0.035, 0.06, 0xF6F1E6, 0, 0.03, TZ0 - l * LW);
world.box(160, 0.03, 1.4, 0x9A9A92, 0, 0.016, TZ1 - 0.9);
// boards in front of the stand: plain coloured panels
{ const bc = [0x2F6FB8, 0xF2F0EA, 0x2FA39A, 0xF2F0EA]; for (let i = -12; i < 12; i++) world.box(5.9, 1.0, 0.18, bc[(i + 24) % 4], i * 6 + 3, 0.5, TZ1 - 1.8); }
// the stand: 26 tiers rising away from the track; the big screen stands on tier 15 in the middle
const TIER0 = TZ1 - 2.4, NTIER = 26, TD = 1.0, TH = 0.55, TY0 = 1.3;
const tierY = k => TY0 + TH * k, tierZ = k => TIER0 - TD * k;
for (let k = 0; k < NTIER; k++) world.box(130, tierY(k), TD, k % 2 ? 0xB8B2A4 : 0xC4BEB0, 0, tierY(k) / 2, tierZ(k));
world.box(130, TY0 + 0.3, 0.3, 0xD6D0C2, 0, (TY0 + 0.3) / 2, TIER0 + 0.6);                           // the front wall
for (const x of [-22, 22]) for (let k = 0; k < NTIER; k++) world.box(1.1, tierY(k) + 0.04, TD, 0x9E988A, x, (tierY(k) + 0.04) / 2, tierZ(k));   // two aisles
// the roof over the back of the stand, on posts
const ROOFY = 21.5;
world.box(132, 0.5, 15, 0xE9E6DE, 0, ROOFY, tierZ(NTIER - 1) + 5.5);
world.box(132, 0.9, 0.5, 0xD3CFC4, 0, ROOFY - 0.6, tierZ(NTIER - 1) + 12.8);
for (let x = -60; x <= 60; x += 20) world.box(0.6, ROOFY, 0.6, 0xBDB8AC, x, ROOFY / 2, tierZ(NTIER - 1) - 0.6);
scene.add(world.mesh());
// floodlight towers at both ends of the stand
const TOWERS = [];
{ const tw = new GB(); for (const x of [-58, 58]) { tw.box(1.0, 34, 1.0, 0xA8ADB6, x, 17, -30); tw.box(7, 3.4, 0.8, 0x6E747E, x, 35, -30); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) tw.box(1.3, 1.2, 0.2, 0xFFF6D8, x - 2.4 + i * 1.6, 34.2 + j * 1.6, -29.5); TOWERS.push([x, -30]); } scene.add(tw.mesh()); }
// the big screen (a canvas) on tier 9
const SCRT = 9, SCRW = 13.8, SCRH = 8.6, SCRY = tierY(SCRT) + 0.4 + SCRH / 2, SCRZ = tierZ(SCRT) + 0.2;
{ const fr = new GB(); fr.box(SCRW + 0.9, SCRH + 0.9, 0.7, 0x23262E, 0, SCRY, SCRZ - 0.4); fr.box(0.8, SCRY - SCRH / 2, 0.8, 0x4A4E58, -SCRW / 3, (SCRY - SCRH / 2) / 2, SCRZ - 0.6); fr.box(0.8, SCRY - SCRH / 2, 0.8, 0x4A4E58, SCRW / 3, (SCRY - SCRH / 2) / 2, SCRZ - 0.6); scene.add(fr.mesh()); }
const SCR = canvasTex(1024, 640);
const scrM = new THREE.MeshBasicMaterial({ map: SCR.tx, toneMapped: false, fog: false });
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCRW, SCRH), scrM); screen.position.set(0, SCRY, SCRZ + 0.02); scene.add(screen);
const scrPt = (cx, cy) => [(cx / 1024 - 0.5) * SCRW, SCRY + (0.5 - cy / 640) * SCRH, SCRZ + 0.05];

// the crowd: one figure a seat, every tier; a wave runs along the stand
const CG = crowdGeos();
const SEATS = [];
{ const cr = rng(6501); for (let k = 0; k < NTIER; k++) for (let x = -62; x <= 62; x += 0.92) {
    if (Math.abs(Math.abs(x) - 22) < 0.8) continue;
    if (k >= SCRT && Math.abs(x) < SCRW / 2 + 0.7) continue;
    if (cr() < 0.1) continue;
    SEATS.push({ x: x + (cr() - 0.5) * 0.18, y: tierY(k), z: tierZ(k) + 0.1, ph: cr() * 6.28, top: [0x3B6FB8, 0xB8383B, 0x2FA39A, 0xF6EFE2, 0xE09A2B, 0x7A4FA0, 0x2F6FB8, 0x4C9A62, 0xD9664A, 0xF2D24A, 0xE8508A][Math.floor(cr() * 11)], skin: SKIN[Math.floor(cr() * SKIN.length)], hair: [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6][Math.floor(cr() * 5)], s: 0.86 + cr() * 0.12 }); } }
const NC = SEATS.length;
const crowdB = new THREE.InstancedMesh(CG.body, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
const crowdH = new THREE.InstancedMesh(CG.head, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
const crowdR = new THREE.InstancedMesh(CG.hair, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
{ const c = new THREE.Color(); SEATS.forEach((p, i) => { crowdB.setColorAt(i, c.set(p.top)); crowdH.setColorAt(i, c.set(p.skin)); crowdR.setColorAt(i, c.set(p.hair)); }); }
for (const m of [crowdB, crowdH, crowdR]) { m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false; scene.add(m); }
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _p4 = new THREE.Vector3(), _s4 = new THREE.Vector3();
const waveX = t => -62 + 15 * ((t + 3.6) % 11);                               // the front of the wave (it passes the middle of the stand near 0.5 s, then every 11 s)
function updateCrowd(t) {
  const xw = waveX(t), cheer = 0.5 + 0.5 * win(t, T.beat2 - 0.1, T.beat2 + 1.6, 0.1, 0.6);
  for (let i = 0; i < NC; i++) {
    const p = SEATS[i], dw = p.x - xw, up = Math.exp(-dw * dw / 5) * 0.42 + Math.max(0, Math.sin(t * 6 + p.ph)) * 0.05 * cheer;
    _p4.set(p.x, p.y + up, p.z); _s4.set(p.s, p.s * (1 + up * 0.5), p.s); _m4.compose(_p4, _q4, _s4); crowdB.setMatrixAt(i, _m4);
    _p4.set(p.x, p.y + up + 1.43 * p.s * (1 + up * 0.5), p.z); _s4.set(p.s, p.s, p.s); _m4.compose(_p4, _q4, _s4); crowdH.setMatrixAt(i, _m4); crowdR.setMatrixAt(i, _m4);
  }
  crowdB.instanceMatrix.needsUpdate = true; crowdH.instanceMatrix.needsUpdate = true; crowdR.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── the podium and the people on it
const POD = podiumGeo(); POD.mesh.position.set(0, 0, 0); scene.add(POD.mesh);
const [HG, HS, HB] = POD.H, PX = POD.X, PW = POD.w, PD = POD.d;
// the numbers on the fronts
const NUMS = [0, 1, 2].map(i => { const ct = canvasTex(256, 256);
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.72), new THREE.MeshLambertMaterial({ map: ct.tx, transparent: true })); pl.position.set(PX[i], POD.H[i] * 0.45, PD / 2 + 0.012); scene.add(pl); return ct; });
const drawNums = () => NUMS.forEach((ct, i) => { ct.g.clearRect(0, 0, 256, 256); ctext(ct.g, String(i + 1), 128, 136, '900 200px Figtree', ['#C98F1A', '#8E96A4', '#A8683A'][i]); ct.tx.needsUpdate = true; });
const FLAGS = [];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
function makeAthlete(x, y, z, o) { const a = athlete(o); a.position.set(x, y, z); a.rotation.y = -Math.PI / 2; scene.add(a); return { g: a, x, y, z, u: a.userData, mood: o.mood ?? 'flat' }; }
const GOLD = makeAthlete(PX[0], HG, 0, { top: 0x2F6FB8, skin: SKIN[1], hair: 0x1C1C22, mood: 'smile', medal: 0xF2B530, ribbon: 0x2F6FB8 });
const YOU = makeAthlete(PX[1], HS, 0, { top: 0xF7A600, skin: SKIN[3], hair: 0x2A1E16, mood: 'frown', medal: 0xC9CED6, ribbon: 0x2F6FB8, mat: YOU_MAT, stripe: 0xFFFDF5 });
const BRONZE = makeAthlete(PX[2], HB, 0, { top: 0x2FA36A, skin: SKIN[2], hair: 0x4A3222, mood: 'smile', medal: 0xC98A4E, ribbon: 0x2F6FB8 });
const FOURTH = makeAthlete(PX[2] + 1.95, 0, 0.55, { top: 0xD94F70, skin: SKIN[4], hair: 0x6B4A2E, mood: 'frown' });
const ATH = [GOLD, YOU, BRONZE, FOURTH];
const setMood = (A, k) => { if (A.mood === k) return; for (const m in A.u.mouths) A.u.mouths[m].visible = m === k; A.u.mood = A.mood = k; };
// officials and photographers
const PEOPLE = [];
function addPerson(x, z, ry, o = {}) {
  const m = person({ robe: o.robe ?? 0x2A3142, skin: o.skin ?? SKIN[Math.floor(R() * SKIN.length)], short: o.short ?? 0x2A1E16, shirt: o.shirt, tie: o.tie, cam: o.cam, s: o.s ?? 1 });
  const g = new THREE.Group(); g.add(m); g.position.set(x, o.y ?? 0, z); g.rotation.y = ry; scene.add(g);
  const p = { g, x, z, y: o.y ?? 0, ry, ph: R() * 6.28, walk: o.walk || null }; PEOPLE.push(p); return p;
}
const OFFICIAL = addPerson(5.8, -1.25, Math.PI, { robe: 0x24304A, shirt: 0xF6F3EA, tie: 0xC8423A, walk: [5.8, 3.5, -0.6, 2.4] });
const TRAY = (() => { const b = new GB(); b.box(0.7, 0.05, 0.42, 0x24304A, 0, 0, 0); for (let i = 0; i < 3; i++) b.cyl(0.07, 0.07, 0.02, 10, [0xF2B530, 0xC9CED6, 0xC98A4E][i], -0.2 + i * 0.2, 0.04, 0); const m = b.mesh(); OFFICIAL.g.add(m); m.position.set(-0.05, 1.08, 0.0); return m; })();
const PHOTO = [addPerson(-4.3, 5.4, Math.PI / 2 - 0.3, { robe: 0x3A3F4A, cam: 1, y: -0.32, s: 0.95 }), addPerson(4.8, 6.2, Math.PI / 2 + 0.45, { robe: 0x5E6B7A, cam: 1, y: -0.32, s: 0.95 }), addPerson(-6.4, 3.2, Math.PI / 2 - 0.55, { robe: 0x2E3440, cam: 1, s: 0.97 })];
const VOLS = [addPerson(-4.6, -0.4, Math.PI / 2 - 0.6, { robe: 0x3B6FB8, shirt: 0xF6F3EA }), addPerson(5.6, -0.2, Math.PI / 2 + 0.7, { robe: 0x3B6FB8, shirt: 0xF6F3EA })];
// camera flashes
const FLASHM = new THREE.MeshBasicMaterial({ map: radial('rgba(255,255,255,1)', 'rgba(255,255,255,0)'), transparent: true, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
const FL = PHOTO.map(p => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), FLASHM.clone()); m.position.set(p.x, 1.3 + p.y, p.z - 0.5); scene.add(m); return m; });
const flashL = new THREE.PointLight(0xFFFFFF, 0, 22, 1.4); flashL.position.set(0, 3.0, 3.5); scene.add(flashL);
const FLASHES = [[0.32, 0], [0.92, 2], [T.beat2 + 0.02, 1], [T.beat2 + 0.16, 0], [T.beat2 + 0.34, 2], [T.sadder + 0.1, 1], [T.bronze1 + 0.05, 0], [T.bronze1 + 0.4, 2], [T.proud + 0.05, 1], [T.proud + 0.35, 0]];
// your ring on the silver step and your glow
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.66, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); youRing.position.set(PX[1], HS + 0.02, 0.05); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 14, 1.3); youLight.position.set(PX[1] - 0.6, HS + 3.0, 1.6); scene.add(youLight);

// confetti: some already falling at frame 0, two cannons at 1.5 s
const NCF = 420, CF = [];
{ const cr = rng(6502), cols = [0xF2B530, 0xFFFFFF, 0xF7A600, 0xE8508A, 0x3FA7E0, 0x2FD27F, 0xC9CED6];
  for (let i = 0; i < NCF; i++) { const burst = i >= 170 ? (i < 295 ? -1 : 1) : 0;
    CF.push({ burst, x0: burst ? burst * 3.1 : (cr() - 0.5) * 11, y0: burst ? 0.9 : 3.5 + cr() * 8, z0: burst ? 0.9 : -1.5 + cr() * 5, vx: burst ? -burst * (1.2 + cr() * 2.6) : 0, vy: burst ? 7 + cr() * 6 : 0, vz: burst ? (cr() - 0.3) * 2.4 : 0,
      t0: burst ? T.beat2 + cr() * 0.08 : -4 + cr() * 2, fall: 0.55 + cr() * 0.5, sw: cr() * 6.28, sp: 1.5 + cr() * 2.5, col: cols[Math.floor(cr() * cols.length)] }); } }
const cfM = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.11, 0.16), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), NCF);
{ const c = new THREE.Color(); CF.forEach((p, i) => cfM.setColorAt(i, c.set(p.col))); }
cfM.frustumCulled = false; cfM.castShadow = false; scene.add(cfM);
const _e = new THREE.Euler();
function updateConfetti(t) {
  for (let i = 0; i < NCF; i++) {
    const p = CF[i], tau = t - p.t0; let x, y, z, vis = tau > 0;
    if (p.burst) { const k = 1.7, e = (1 - Math.exp(-k * tau)) / k; x = p.x0 + p.vx * e + 0.25 * Math.sin(tau * p.sp + p.sw); y = p.y0 + p.vy * e - p.fall * tau * 0.9 - 0.6 * Math.max(0, tau) ** 2 * 0.15; z = p.z0 + p.vz * e; }
    else { x = p.x0 + 0.35 * Math.sin(tau * p.sp * 0.6 + p.sw); y = p.y0 - p.fall * tau; z = p.z0 + 0.25 * Math.cos(tau * p.sp * 0.5 + p.sw); }
    const fade = 1 - seg(t, T.b4 - 0.5, T.b4 + 0.3);
    if (y < 0.03) { y = 0.03; } if (fade <= 0) vis = false;
    _p4.set(x, y, z); _e.set(tau * p.sp, tau * p.sp * 0.7 + p.sw, p.sw); _q4.setFromEuler(_e); const s = vis ? (y <= 0.031 ? 0.9 : 1) * fade : 0.0001; _s4.set(s, s, s); _m4.compose(_p4, _q4, _s4); cfM.setMatrixAt(i, _m4);
  }
  cfM.instanceMatrix.needsUpdate = true; _q4.identity();
}

// arrows (S4): from you up to gold; from bronze down to fourth place
function arrowTube(pts, col) { const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); const geo = new THREE.TubeGeometry(curve, 60, 0.05, 6, false);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, toneMapped: false, transparent: true })); m.frustumCulled = false; scene.add(m);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.42, 10), m.material); head.frustumCulled = false; scene.add(head); return { m, head, curve, n: 60 * 6 * 6 }; }
const ARW1 = arrowTube([[PX[1] + 0.15, HS + 2.55, 0.35], [PX[1] + 0.5, HS + 3.25, 0.4], [-0.45, HG + 2.95, 0.45], [-0.12, HG + 2.25, 0.45]], 0xF7A600);
const ARW2 = arrowTube([[PX[2] + 0.2, HB + 2.5, 0.35], [PX[2] + 0.9, HB + 2.95, 0.45], [FOURTH.x - 0.3, 2.85, 0.75], [FOURTH.x - 0.05, 2.2, 0.7]], 0xDDE3EC);
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
function drawArrow(A, u, o) { A.m.visible = A.head.visible = u > 0.01 && o > 0.01; if (!A.m.visible) return; A.m.geometry.setDrawRange(0, Math.floor(eio(u) * A.n / 6) * 6); A.m.material.opacity = o;
  const uu = Math.max(0.02, eio(u)); A.curve.getPointAt(uu, _a); A.curve.getTangentAt(uu, _b); A.head.position.copy(_a); A.head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), _b.normalize()); }

// ───────────────────────── the big screen: the medal board, your trade, the 413 faces
const CP = [[100, 548], [140, 520], [176, 534], [214, 486], [252, 500], [292, 446], [332, 462], [372, 404], [414, 418], [462, 352], [504, 376], [546, 318], [594, 332], [642, 270], [692, 286], [750, 216], [806, 232], [858, 160], [900, 128]];
const SOLDI = 9, TOPI = 18;
function poly(g, n) { g.beginPath(); g.moveTo(...CP[0]); const k = Math.floor(n); for (let i = 1; i <= Math.min(k, CP.length - 1); i++) g.lineTo(...CP[i]); const f = n - k; if (f > 0 && k < CP.length - 1) { const a = CP[k], b = CP[k + 1]; g.lineTo(lerp(a[0], b[0], f), lerp(a[1], b[1], f)); } g.stroke(); }
function medalIcon(g, x, y, r, col, rib = '#2F6FB8') { g.fillStyle = rib; g.beginPath(); g.moveTo(x - r * 0.7, y - r * 2.1); g.lineTo(x - r * 0.15, y - r * 0.6); g.lineTo(x + r * 0.15, y - r * 0.6); g.lineTo(x + r * 0.7, y - r * 2.1); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = r * 0.16; g.beginPath(); g.arc(x, y, r * 0.68, 0, 7); g.stroke(); }
function face(g, x, y, r, mood, col = '#F3C9A0') { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.fillStyle = '#1B1C24'; g.beginPath(); g.arc(x - r * 0.34, y - r * 0.18, r * 0.11, 0, 7); g.arc(x + r * 0.34, y - r * 0.18, r * 0.11, 0, 7); g.fill();
  g.strokeStyle = '#5A1E1E'; g.lineWidth = Math.max(2, r * 0.12); g.lineCap = 'round'; g.beginPath();
  if (mood === 'smile') g.arc(x, y + r * 0.02, r * 0.5, 0.2 * Math.PI, 0.8 * Math.PI); else if (mood === 'frown') g.arc(x, y + r * 0.62, r * 0.42, 1.22 * Math.PI, 1.78 * Math.PI); else { g.moveTo(x - r * 0.36, y + r * 0.38); g.lineTo(x + r * 0.36, y + r * 0.38); }
  g.stroke(); }
const FG = []; { const fr = rng(6503); for (let i = 0; i < 413; i++) FG.push({ i, c: i % 23, r: Math.floor(i / 23), mood: fr() < 0.5 ? 'smile' : 'flat', col: ['#F3C9A0', '#D9A27A', '#B07A4E', '#8D5E3F', '#6E4A33'][Math.floor(fr() * 5)] }); }
let scrKey = '';
function drawScreen(t) {
  let mode = 'chart';                                                            // the light opening screen, then your trade (it stays up behind S4), the faces on S5
  if (t < T.same) mode = 'board';
  else if (t >= T.b5 - 0.2 && t < T.b6 - 0.05) mode = 'faces';
  const g = SCR.g, w = 1024, h = 640;
  if (mode === 'board') {
    const key = 'board';
    if (key === scrKey) return; scrKey = key;
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8CCBF2'); gr.addColorStop(1, '#E9F5FC'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  } else if (mode === 'faces') {
    const nShow = Math.floor(413 * eo(seg(t, T.read, T.faces + 0.2))), scan = seg(t, T.faces, T.podium5 + 0.6), big = seg(t, T.bronze5 - 0.15, T.bronze5 + 0.25), hi = t >= T.smiled - 0.05;
    const key = 'f' + nShow + '|' + Math.round(scan * 30) + '|' + Math.round(big * 10) + '|' + hi;
    if (key === scrKey) return; scrKey = key;
    g.fillStyle = '#0E1226'; g.fillRect(0, 0, w, h);
    const dim = 1 - 0.75 * big;
    g.globalAlpha = dim;
    for (const f of FG) { if (f.i >= nShow) break; const x = 90 + f.c * 37.5, y = 112 + f.r * 29; const lit = scan > 0 && scan < 1 && Math.abs(x - (60 + scan * 920)) < 40; face(g, x, y, 12.5, f.mood, lit ? '#FFE9B0' : f.col); }
    if (scan > 0 && scan < 1) { const sx = 60 + scan * 920; g.fillStyle = 'rgba(63,167,224,.35)'; g.fillRect(sx - 6, 92, 12, 540); g.fillStyle = '#7FD3FF'; g.fillRect(sx - 2, 92, 4, 540); }
    g.globalAlpha = 1;
    ctext(g, nShow + ' FACES', w / 2, 52, '900 54px Figtree', '#FFC84A');
    if (big > 0) { g.globalAlpha = big;
      g.fillStyle = 'rgba(8,10,26,.85)'; rr(g, 150, 150, 724, 420, 34); g.fill();
      face(g, 340, 320, 104, 'flat', '#E2B58C'); face(g, 684, 320, 104, hi ? 'smile' : 'flat', '#C99066');
      medalIcon(g, 340, 470, 24, '#C9CED6'); medalIcon(g, 684, 470, 24, '#C98A4E');
      ctext(g, 'SILVER', 340, 530, '800 40px Figtree', '#FFFFFF'); ctext(g, 'BRONZE', 684, 530, '800 40px Figtree', '#FFFFFF');
      if (hi) { g.fillStyle = '#F7A600'; rr(g, 512, 168, 344, 62, 31); g.fill(); ctext(g, 'SMILED MORE OFTEN', 684, 200, '900 30px Figtree', '#1C1300'); }
      g.globalAlpha = 1; }
  } else {
    // your trade: BUY, up to SOLD; later on to the TOP; MISTAKE? (struck out); at the end 2nd and 1st
    const late = t >= T.b6 - 0.05;
    const n = late ? SOLDI + (TOPI - SOLDI) * eio(seg(t, T.compare6 - 0.25, T.top + 0.15)) : SOLDI * eio(seg(t, T.close2 - 0.05, T.trade2 + 0.15));
    const sold = late || t >= T.trade2 - 0.05, topOn = late && t >= T.top - 0.1, gap = late && t >= T.climbs - 0.05 && t < T.b10, stamp = late && t >= T.mistake - 0.05 && t < T.b10, struck = t >= T.isnt + 0.05, ranks = t >= T.second2 - 0.1;
    const prof = late && t >= T.profit - 0.05 && t < T.rehook, profK = Math.round(seg(t, T.profit - 0.05, T.profit + 0.25) * 6);
    const fadeK = Math.round((1 - seg(t, T.same, T.same + 0.5)) * 10);           // the light opening screen fades into the chart (no jump in the picture)
    const key = 'c' + Math.round(n * 30) + sold + topOn + gap + stamp + struck + ranks + '|' + (prof ? profK : -1) + '|' + fadeK;
    if (key === scrKey) return; scrKey = key;
    g.fillStyle = '#0E1226'; g.fillRect(0, 0, w, h);
    ctext(g, 'YOUR TRADE', 70, 56, '800 34px Inter', 'rgba(255,255,255,.75)', 'left');
    g.strokeStyle = 'rgba(255,255,255,.09)'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(60, 130 + i * 110); g.lineTo(964, 130 + i * 110); g.stroke(); }
    // the sale price, carried on to the right
    if (sold) { g.setLineDash([14, 12]); g.strokeStyle = 'rgba(201,206,214,.75)'; g.lineWidth = 4; g.beginPath(); g.moveTo(CP[SOLDI][0], CP[SOLDI][1]); g.lineTo(970, CP[SOLDI][1]); g.stroke(); g.setLineDash([]); }
    // the line: green up to the sale, amber after it
    g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 12; g.strokeStyle = '#2FD27F'; poly(g, Math.min(n, SOLDI));
    if (n > SOLDI) { g.save(); g.strokeStyle = '#F7A600'; g.beginPath(); g.moveTo(...CP[SOLDI]); const k = Math.floor(n); for (let i = SOLDI + 1; i <= Math.min(k, CP.length - 1); i++) g.lineTo(...CP[i]); const f = n - k; if (f > 0 && k < CP.length - 1) { const a = CP[k], b = CP[k + 1]; g.lineTo(lerp(a[0], b[0], f), lerp(a[1], b[1], f)); } g.stroke(); g.restore(); }
    // BUY
    g.fillStyle = '#2FD27F'; g.beginPath(); g.arc(CP[0][0], CP[0][1], 14, 0, 7); g.fill(); ctext(g, 'BUY', CP[0][0] + 10, CP[0][1] + 48, '800 34px Inter', '#2FD27F');
    // SOLD
    if (sold) { const [x, y] = CP[SOLDI]; g.fillStyle = '#C9CED6'; g.beginPath(); g.arc(x, y, 18, 0, 7); g.fill(); g.fillStyle = '#C9CED6'; rr(g, x - 112, y + 34, 224, 62, 14); g.fill(); ctext(g, ranks ? '2ND · SOLD' : 'SOLD ✓', x, y + 66, '900 34px Figtree', '#141826'); }
    // the profit, between BUY and SOLD
    if (prof) { const [x0, y0] = CP[0], [x1, y1] = CP[SOLDI], k = profK / 6; g.globalAlpha = k; g.strokeStyle = '#2FD27F'; g.lineWidth = 6; g.setLineDash([10, 9]); g.beginPath(); g.moveTo(x1 - 30, y0); g.lineTo(x1 - 30, y1 + 22); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#2FD27F'; rr(g, x1 - 250, (y0 + y1) / 2 + 4, 200, 58, 14); g.fill(); ctext(g, '+ PROFIT', x1 - 150, (y0 + y1) / 2 + 34, '900 32px Figtree', '#0B2A18'); g.globalAlpha = 1; }
    // TOP
    if (topOn) { const [x, y] = CP[TOPI]; medalIcon(g, x - 4, y + 4, 26, '#F2B530'); g.fillStyle = '#F2B530'; rr(g, x - 150, y - 6, 112, 56, 14); g.fill(); ctext(g, ranks ? '1ST' : 'TOP', x - 94, y + 22, '900 34px Figtree', '#1C1300'); }
    // the gap after the sale
    if (gap) { const x = 940, y0 = CP[SOLDI][1], y1 = CP[TOPI][1]; g.strokeStyle = '#FF6B5B'; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 14, y0); g.lineTo(x, y0); g.lineTo(x, y1); g.lineTo(x - 14, y1); g.stroke();
      g.save(); g.translate(x + 26, (y0 + y1) / 2); g.rotate(-Math.PI / 2); ctext(g, 'AFTER YOU SOLD', 0, 0, '800 26px Inter', '#FF8A6B'); g.restore(); }
    if (stamp) { g.save(); g.translate(560, 470); g.rotate(-0.12); g.globalAlpha = struck ? 0.45 : 1; g.strokeStyle = '#FF5A4A'; g.lineWidth = 10; rr(g, -210, -58, 420, 116, 16); g.stroke(); ctext(g, 'MISTAKE?', 0, 6, '900 82px Figtree', '#FF5A4A');
      if (struck) { g.globalAlpha = 1; g.strokeStyle = '#FFFFFF'; g.lineWidth = 12; g.beginPath(); g.moveTo(-230, 40); g.lineTo(230, -40); g.stroke(); } g.restore(); }
    if (fadeK > 0) { g.globalAlpha = fadeK / 10; const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8CCBF2'); gr.addColorStop(1, '#E9F5FC'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
  }
  SCR.tx.needsUpdate = true;
}

// ───────────────────────── camera path (spherical keys around a target; `dn`: degrees below the middle of the frame where the target sits)
const SC = [0, SCRY, SCRZ];                                                                     // the big screen from far out on the infield, low, with the podium under it (you at the bottom of the frame)
const SCK = (t, d = 58, az = 0, mv = 1) => ({ t, tg: SC, d, az, el: -7.9, dn: -0.6, mv });
const CAM = [
  { t: 0, tg: [0, 1.85, 0], d: 17.5, az: 0, el: 6, dn: 6.5 },                                             // frame 0: the ceremony in full: you on the silver step, bronze jumping, confetti, the crowd
  { t: 1.45, tg: [0, 1.9, 0], d: 15.8, az: -2.5, el: 6, dn: 6.5, mv: 1 },
  { t: T.sadder + 0.35, tg: [-0.85, 2.2, 0], d: 8.2, az: -6, el: 4.5, dn: 4.5, mv: 1 },                   // you and gold, close: your head is down
  { t: T.bronze1 + 0.4, tg: [0, 2.0, 0], d: 12.2, az: 3, el: 4.5, dn: 4.5, mv: 1 },                       // you and bronze: a frown, a jump
  { t: T.turn + 0.25, tg: [0, 2.0, 0], d: 11.8, az: 4, el: 4.5, dn: 4.5 },
  SCK(T.close2 + 0.55, 58, 0.5),                                                                          // the turn: the big screen shows your winning trade
  SCK(T.why + 0.05, 57.5, 0.3, 0),
  { t: T.why + 1.25, tg: [-0.85, 2.55, 0], d: 8.8, az: -20, el: 7, dn: 5.5, mv: 1 },                      // back down: you look up at gold
  { t: T.gold4 + 0.4, tg: [-0.8, 2.7, 0], d: 8.5, az: -22, el: 7.5, dn: 5.5 },
  { t: T.bronze4 + 0.75, tg: [1.05, 2.0, 0.3], d: 11.6, az: 50, el: 6.5, dn: 5.5, mv: 1 },                // bronze looks down at fourth place (you at the left)
  { t: T.place4 + 0.4, tg: [1.1, 2.0, 0.3], d: 11.2, az: 52, el: 6.5, dn: 5.5 },
  SCK(T.read + 0.55, 58, 0),                                                                              // the screen reads 413 faces
  SCK(T.often + 0.4, 57, 0, 0),
  SCK(T.top + 0.2, 57, 0.5, 0),                                                                         // your trade: on to the top
  SCK(T.climbs + 0.6, 55, 1.2),                                                                           // rehook: closer; MISTAKE?
  SCK(T.isnt + 0.3, 54.5, 1.2, 0),
  SCK(T.closes, 58, 0),                                                                                   // the panel; the stadium and the podium under it
  SCK(T.five + 0.5, 57.5, -0.5, 0),
  { t: T.b10 + 1.2, tg: [-1.35, 2.4, 0], d: 8.6, az: -5, el: 5, dn: 4.5, mv: 1 },                          // back on the podium in golden light: second place in a race
  { t: T.trade10 + 0.1, tg: [-1.25, 2.45, 0], d: 8.2, az: -4, el: 5, dn: 4.5 },
  SCK(T.second2 + 0.55, 58, 0.5),                                                                         // second place in a trade
  SCK(T.losing + 0.35, 57.5, 0.5, 0),
  { t: T.maybe1 + 1.2, tg: [0, 1.75, 0], d: 16.5, az: 0, el: 7, dn: 12, mv: 1 },                           // sunset: the podium under the last card; you look up at gold
  { t: DUR + 0.4, tg: [0, 1.9, 0], d: 17.6, az: 1.5, el: 8.5, dn: 12.5 },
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
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
.pnl{width:940px;box-sizing:border-box;padding:28px 34px 24px;text-align:center;background:rgba(8,10,26,.95);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.pnl .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#FFD27A;}
.pnl svg.fan{display:block;margin:14px auto 0;overflow:visible;}
.pnl .row{display:flex;align-items:baseline;justify-content:center;gap:22px;margin-top:6px;}
.pnl .big1{font:800 104px/1 'JBM',monospace;letter-spacing:-3px;color:#FFC84A;}
.pnl .f{font:700 34px/1.2 'Figtree',sans-serif;color:#fff;text-align:left;}
.pnl .src{margin-top:14px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);}
.tkt{font:800 26px/1 'Inter',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#1C1300;background:#F7A600;border:2px solid #F7A600;padding:12px 18px 11px;border-radius:12px;box-shadow:0 8px 24px rgba(5,7,20,.4);}
.tkt.dk{color:#fff;background:rgba(8,10,26,.84);border-color:rgba(255,225,160,.6);}
.tkt.sv{color:#141826;background:#DDE1E8;border-color:#DDE1E8;}
.tkt b{font:800 30px/1 'JBM',monospace;letter-spacing:0;}
` }));
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }      // screen positions are written as if there were no banner
const YMIN = SH ? 700 : 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));
const chunks = [];
{
  let clause = []; let si = 0;
  const flush = () => { const n = clause.length; if (!n) return; const k = Math.ceil(n / 3); let i = 0; for (let c = 0; c < k; c++) { const size = Math.ceil((n - i) / (k - c)); chunks.push({ ws: clause.slice(i, i + size) }); i += size; } clause = []; };
  for (const w of TIM.words) { if (w.si !== si) { flush(); si = w.si; } clause.push(w); if (/[.,?!:]$/.test(w.t)) flush(); }
  flush();
  const safe = x => { const f = x * 30, k = Math.round(f / 240); return (k > 0 && Math.abs(f - k * 240) < 1.5) ? (k * 240 - 2.5) / 30 : x; };   // no caption change on a segment join (every 240 frames)
  chunks.forEach(c => { c.s = safe(c.ws[0].s - 0.09); c.e = c.ws[c.ws.length - 1].e; c.ws.forEach(w => { w.tf = safe(w.s - 0.09); w.ts = safe(w.s - 0.05); }); });
  chunks[0].s = -1;
  chunks.forEach((c, i) => { const nx = chunks[i + 1]; c.hide = nx ? Math.min(nx.s, safe(c.e + 0.5)) : safe(c.e + 0.8); });
}
const capEl = document.getElementById('cap'); let capIdx = -2; if (SH) capEl.style.top = (300 + SH) + 'px';
function updateCaption(t) {
  let idx = -1; for (let i = 0; i < chunks.length; i++) if (t >= chunks[i].s && t < chunks[i].hide) { idx = i; break; }
  if (idx !== capIdx) { capIdx = idx; capEl.innerHTML = idx < 0 ? '' : chunks[idx].ws.map(w => `<span class="w${w.kw ? ' kw' : ''}">${w.t.replace(/&/g, '&amp;')}</span>`).join(''); }
  if (idx < 0) return;
  const c = chunks[idx], spans = capEl.children, cover = idx === 0 && t < c.ws[0].s - 0.05;
  c.ws.forEach((w, i) => { const nx = c.ws[i + 1]; const st = cover ? 'cur' : t < w.tf ? 'fut' : (nx && t >= nx.ts) ? 'said' : 'cur'; const cl = 'w' + (w.kw ? ' kw' : '') + (st === 'cur' ? '' : ' ' + st); if (spans[i].className !== cl) spans[i].className = cl; });
}
const mark = l => l.replace(/\*([^*]+)\*/g, '<em>$1</em>');
banEl = BAN ? mk('ban', (BAN.sub ? `<div class="s">${BAN.sub}</div>` : '') + `<div class="n">${BAN.lines.map(mark).join('\n')}</div>`) : null;
const chip = mk('chip', ''), chipA = mk('chip am', 'same feeling · your trades');
const youTag = mk('tag am', 'you');
const silverTag = mk('tag grey', '2nd · silver'), bronzeTag = mk('tag', '3rd · bronze');
const cmpYou = mk('tkt', 'compares with <b>gold</b>'), cmpBr = mk('tkt dk', 'compares with <b>4th</b>'), fourthTag = mk('tag grey', '4th · no medal');
const rehookChip = mk('chip am', 'feels like a mistake');
const raceTag = mk('tkt', 'a race · <b>2nd</b> · proud'), tradeTag = mk('tkt sv', 'a trade · <b>2nd</b> · feels like losing');
// the panel on S9: ten random weeks after a sale (a coin with no trend, 3% moves: odds.py seed 6505); eight close above the sale at least once
const WEEKS = [[0, 0.0011, 0.0384, 0.0535, -0.0025, -0.019, -0.0341, -0.0023], [0, -0.0024, 0.0025, 0.0119, 0.0656, 0.0636, 0.0799, 0.065], [0, -0.0302, -0.0087, -0.0091, 0.0204, 0.0259, 0.0338, 0.0378], [0, 0.0057, 0.0667, 0.036, 0.0476, 0.0214, 0.0602, 0.025], [0, 0.026, 0.027, -0.0111, -0.0013, -0.0097, 0.0077, 0.0062], [0, -0.0061, -0.0284, -0.0172, 0.0101, -0.0261, -0.0243, -0.0838], [0, 0.0463, 0.1103, 0.055, 0.0716, 0.0667, 0.0802, 0.0902], [0, -0.0029, -0.0014, -0.0242, -0.0608, -0.1044, -0.1058, -0.1508], [0, -0.0396, -0.0828, -0.088, -0.0466, -0.0305, -0.0108, -0.0349], [0, -0.026, -0.0515, -0.0641, -0.0305, -0.0199, 0.0019, 0.0367]];
const FIRST = WEEKS.map(p => { const i = p.findIndex((v, j) => j > 0 && v > 0); return i < 0 ? null : i; });
const UPN = FIRST.filter(f => f != null).length;
const WX = d => 70 + d * 100, WY = v => 150 - v * 1300;
const fanP = mk('pnl', `<div class="t">10 random weeks after a sale · no trend</div>`
  + `<svg class="fan" width="860" height="390" viewBox="0 0 860 390">`
  + `<line x1="40" y1="150" x2="790" y2="150" stroke="#C9CED6" stroke-width="4" stroke-dasharray="12 10"/>`
  + `<text x="800" y="157" fill="#DDE1E8" font-family="Inter" font-weight="800" font-size="20" letter-spacing="1">SALE</text>`
  + WEEKS.map((p, i) => `<path class="pth" pathLength="1" d="M${p.map((v, j) => WX(j).toFixed(1) + ',' + WY(v).toFixed(1)).join(' L')}" fill="none" stroke="${FIRST[i] != null ? '#FFC84A' : 'rgba(255,255,255,.55)'}" stroke-width="4" stroke-linejoin="round" stroke-dasharray="1" stroke-dashoffset="1"/>`).join('')
  + WEEKS.map((p, i) => FIRST[i] != null ? `<circle class="hit" cx="${WX(FIRST[i]).toFixed(1)}" cy="${WY(p[FIRST[i]]).toFixed(1)}" r="11" fill="#F7A600" stroke="#fff" stroke-width="3" opacity="0"/>` : '').join('')
  + [1, 2, 3, 4, 5, 6, 7].map(d => `<text x="${WX(d)}" y="384" fill="rgba(255,255,255,.6)" font-family="Inter" font-weight="700" font-size="20" text-anchor="middle">${d}</text>`).join('')
  + `<text class="wk" x="${WX(0) - 6}" y="384" fill="#FFC84A" font-family="Inter" font-weight="800" font-size="20" letter-spacing="1" opacity="0">DAY</text></svg>`
  + `<div class="row"><span class="big1">4 in 5</span><span class="f">close above your sale<br>within a week</span></div>`
  + `<div class="src">our maths (odds.py): any day you sell, no trend · exact 79%</div>`);
const fPaths = [...fanP.querySelectorAll('.pth')], fHits = [...fanP.querySelectorAll('.hit')], fRow = fanP.querySelector('.row'), fSrc = fanP.querySelector('.src'), fWk = fanP.querySelector('.wk');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = "Medallists: Medvec, Madey & Gilovich 1995; Hedgcock, Luangrath & Webster 2021 (413 faces).\nTrades: our maths (odds.py), a coin with no trend. Stadium, people and charts made up. Not advice.";
const setHTML = (e, s) => { if (e.innerHTML !== s) e.innerHTML = s; };

function updateUI(t) {
  updateCaption(t);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  { const p = proj(YOU.x, HS + 2.45, 0); putW(youTag, p, Math.max(win(t, -1, T.turn + 0.1, 0.01, 0.25), win(t, T.why + 0.6, T.b4 + 0.4, 0.2, 0.2), win(t, T.b10 + 0.7, T.proud - 0.1, 0.25, 0.2)), 1); }
  { const p = proj(YOU.x, HS - 0.35, 0.9), q = proj(BRONZE.x, HB - 0.2, 0.9), o = win(t, T.bronze1 - 0.2, T.turn + 0.2, 0.2, 0.25); putW(silverTag, p, o, pop(t, T.bronze1 - 0.2), 700); putW(bronzeTag, q, o, pop(t, T.bronze1 - 0.1), 700); }
  put(chipA, W / 2, 472, win(t, T.same, T.why - 0.1, 0.2, 0.2), pop(t, T.same));
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.b4 - 0.1, T.b5 - 0.2, 'what each one compares with']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setHTML(chip, ct); put(chip, W / 2, 472, co, cp);
  // S4: who compares with whom
  { const p = proj(YOU.x - 0.2, HS + 2.75, 0.3); putW(cmpYou, p, win(t, T.gold4 - 0.15, T.b5 - 0.1, 0.2, 0.25), pop(t, T.gold4 - 0.15), 700); }
  { const p = proj(BRONZE.x + 0.4, HB + 3.1, 0.3); putW(cmpBr, p, win(t, T.fourth - 0.15, T.b5 - 0.1, 0.2, 0.25), pop(t, T.fourth - 0.15), 700); }
  { const p = proj(FOURTH.x, -0.15, FOURTH.z + 0.4); putW(fourthTag, p, win(t, T.fourth, T.b5 - 0.1, 0.2, 0.25), pop(t, T.fourth), 700); }
  put(rehookChip, W / 2, 412, win(t, T.mistake - 0.2, T.b9 - 0.05, 0.18, 0.2), pop(t, T.mistake - 0.2));
  // the panel: ten weeks
  { const o = win(t, T.day9 - 0.1, T.b10 + 0.15, 0.25, 0.3);
    fPaths.forEach((e, i) => { const u = eo(seg(t, T.day9 + 0.15 + i * 0.05, T.closes - 0.1 + i * 0.03)); e.setAttribute('stroke-dashoffset', (1 - u).toFixed(4)); e.style.opacity = (FIRST[i] != null || t < T.within ? 1 : 0.45).toFixed(2); });
    let k = 0; fHits.forEach(e => { const t0 = T.closes + 0.05 + k * 0.16; e.setAttribute('opacity', seg(t, t0, t0 + 0.1).toFixed(2)); e.setAttribute('r', (11 + 7 * (1 - seg(t, t0, t0 + 0.35)) * (t > t0 ? 1 : 0)).toFixed(1)); k++; });
    fWk.setAttribute('opacity', seg(t, T.week - 0.05, T.week + 0.2).toFixed(2));
    fRow.style.opacity = seg(t, T.four - 0.05, T.four + 0.2).toFixed(2); fRow.style.transform = `scale(${pop(t, T.four - 0.05).toFixed(3)})`; fSrc.style.opacity = seg(t, T.day9 + 0.3, T.day9 + 0.7).toFixed(2);
    put(fanP, W / 2, 560, o, pop(t, T.day9 - 0.1), '-50%', '0%'); }
  // the ending: second place in a race, second place in a trade
  { const p = proj(YOU.x, HS + 2.75, 0.2); putW(raceTag, p, win(t, T.proud - 0.15, T.trade10 + 0.15, 0.2, 0.25), pop(t, T.proud - 0.15), 700); }
  { const p = proj(...scrPt(CP[SOLDI][0], CP[SOLDI][1] + 150)); putW(tradeTag, p, win(t, T.second2 - 0.1, T.maybe1 - 0.1, 0.2, 0.25), pop(t, T.second2 - 0.1), 700); }
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 760, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── the athletes' moves over time
function pose(t) {
  // gold: arms up in a V, a small bounce, a smile
  { const u = GOLD.u, k = 0.5 + 0.5 * Math.sin(t * 2.4); u.armL.rotation.x = 2.45 + 0.2 * k; u.armR.rotation.x = -(2.45 + 0.2 * k); GOLD.g.position.y = HG + 0.04 * Math.abs(Math.sin(t * 2.4)); u.head.rotation.set(0, 0, 0.12); }
  // you (silver): head down, arms hanging; you look up at gold on S4 and at the end; proud for a moment in the race line
  { const u = YOU.u, look = Math.max(win(t, T.gold4 - 0.2, T.bronze4 + 0.2, 0.35, 0.4), win(t, T.compared - 0.1, DUR + 1, 0.5, 0.3)), proud = win(t, T.proud - 0.2, T.trade10 + 0.1, 0.35, 0.35);
    u.head.rotation.set(0, 0.62 * look, lerp(lerp(-0.42, 0.3, look), 0.18, proud));
    u.body.rotation.z = lerp(-0.07, 0.02, Math.max(look * 0.5, proud));
    const wave = proud * (2.6 + 0.25 * Math.sin(t * 7)); u.armL.rotation.x = 0.06; u.armR.rotation.x = -Math.max(0.06, wave);
    setMood(YOU, proud > 0.5 ? 'smile' : 'frown'); }
  // bronze: jumping for joy, arms up; on S4 looks down at fourth place
  { const u = BRONZE.u, calm = seg(t, T.bronze4 - 0.4, T.bronze4 + 0.2), jumpA = (1 - calm) * Math.abs(Math.sin(t * 5.2)) * 0.34;
    BRONZE.g.position.y = HB + jumpA; const arms = lerp(2.55 + 0.3 * Math.sin(t * 10.4), 0.5, calm); u.armL.rotation.x = arms; u.armR.rotation.x = -arms;
    const down = win(t, T.bronze4 - 0.2, T.b5 + 0.3, 0.35, 0.4); u.head.rotation.set(0, 0.7 * down, lerp(0.15, -0.35, down)); }
  // fourth: head down, no medal; looks up at the podium for a moment
  { const u = FOURTH.u; u.head.rotation.set(0, -0.2, -0.38 + 0.15 * Math.sin(t * 0.7)); u.body.rotation.z = -0.06; u.armL.rotation.x = 0.05; u.armR.rotation.x = -0.05; FOURTH.g.rotation.y = -Math.PI / 2 - 0.35; }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  pose(t); updateCrowd(t); updateConfetti(t); drawScreen(t);
  // flags ripple
  for (const F of FLAGS) { const a = F.f.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const x = F.base[i * 3]; a.setZ(i, 0.12 * Math.sin(t * 4 + (x + 0.75) * 3 + F.x) * (x + 0.75) / 1.5); } a.needsUpdate = true; F.f.geometry.computeVertexNormals(); }
  // people: the official walks in with the tray, then stands; volunteers sway
  for (const p of PEOPLE) {
    let x = p.x, z = p.z;
    if (p.walk) { const u = seg(t, p.walk[2], p.walk[2] + 3.4); x = lerp(p.walk[0], p.walk[1], u); }
    const walking = p.walk ? win(t, p.walk[2], p.walk[2] + 3.4, 0.01, 0.2) : 0;
    p.g.position.set(x, p.y + walking * Math.abs(Math.sin(t * 6 + p.ph)) * 0.05, z);
    p.g.children[0].rotation.z = walking * 0.06 * Math.sin(t * 6 + p.ph) - (1 - walking) * 0.03 * Math.sin(t * 1.4 + p.ph);
  }
  // camera flashes
  let fl = 0; FL.forEach(m => { m.visible = false; });
  for (const [tf, k] of FLASHES) if (t >= tf && t < tf + 0.1) { const u = 1 - (t - tf) / 0.1; FL[k].visible = true; FL[k].material.opacity = u; FL[k].lookAt(camera.position); fl = Math.max(fl, u); }
  flashL.intensity = fl * 40;
  // arrows on S4
  drawArrow(ARW1, seg(t, T.gold4 - 0.35, T.gold4 + 0.35), win(t, T.gold4 - 0.35, T.b5 - 0.1, 0.05, 0.3));
  drawArrow(ARW2, seg(t, T.fourth - 0.35, T.fourth + 0.35), win(t, T.fourth - 0.35, T.b5 - 0.1, 0.05, 0.3));
  YOU_MAT.emissiveIntensity = 0.12 + 0.4 * night; youLight.intensity = 9 * night;
  youRing.scale.setScalar(1.1 + 0.07 * Math.sin(t * 5));
  scrM.color.setScalar(1 - 0.25 * night);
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
  const boxes = [];
  for (let i = 0; i < 3; i++) boxes.push([PX[i] - PW / 2, PX[i] + PW / 2, -PD / 2, PD / 2, 0, POD.H[i], 'podium ' + (i + 1)]);
  for (const A of ATH) boxes.push([A.x - 0.4, A.x + 0.4, A.z - 0.4, A.z + 0.4, A.y, A.y + 2.1, 'athlete']);
  for (const p of PEOPLE) boxes.push([Math.min(p.x, p.walk ? p.walk[1] : p.x) - 0.4, Math.max(p.x, p.walk ? p.walk[0] : p.x) + 0.4, p.z - 0.4, p.z + 0.4, 0, 2.0, 'person']);
  boxes.push([-66, 66, tierZ(NTIER - 1) - 1, TIER0 + 0.8, 0, tierY(NTIER - 1) + 0.6, 'stand (box)']);
  boxes.push([-SCRW / 2 - 0.5, SCRW / 2 + 0.5, SCRZ - 1, SCRZ + 0.6, SCRY - SCRH / 2 - 0.5, SCRY + SCRH / 2 + 0.5, 'screen']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) {
      if (nm === 'stand (box)') { const k = Math.floor((TIER0 + 0.5 - c.z) / TD); if (c.z < TIER0 + 0.8 && c.x > x0 && c.x < x1 && c.y < tierY(Math.max(0, Math.min(NTIER - 1, k))) + 0.7) { hit = nm; break; } continue; }
      if (c.x > x0 - 0.7 && c.x < x1 + 0.7 && c.z > z0 - 0.7 && c.z < z1 + 0.7 && c.y > y0 - 0.7 && c.y < y1 + 0.7) { hit = nm; break; } }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N',
  flashes: FLASHES.map(f => r3(f[0])), cannons: r3(T.beat2), hits: FIRST.filter(f => f != null).map((f, k) => r3(T.closes + 0.05 + k * 0.16)), waveMid: r3(-62 + 0) ,
  sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '900 92px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '800 30px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '900 40px Figtree', '800 40px JBM', '900 200px Figtree', '800 34px Inter', '900 64px Figtree', '800 56px Figtree', '900 54px Figtree', '800 40px Figtree', '900 30px Figtree', '900 34px Figtree', '900 82px Figtree', '800 26px Inter', '900 32px Figtree'].map(f => document.fonts.load(f)))).then(() => { scrKey = ''; drawNums(); fitHook(); renderAt(0); window.__ready = true; });
