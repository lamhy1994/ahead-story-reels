// Straight A's (episode 61, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a class reunion in a school courtyard. Everyone's speech bubble says A. At the turn the big screen on the
// school wall becomes your trading record: the grades are checked against the real ones, the losing trades fade, the phones come out,
// and as night falls the A over your own head turns back into the D you forgot.
import * as THREE from 'three';
import { SKIN, rng, GB, person } from './kit.js';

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
const R = rng(20261210);
const OPEN = Object.assign({ words: 'scene', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                   // a wave of A's over every table
  table: wt(1, 'table') - 0.1, as1: wt(1, "A's") - 0.05,
  turn: S(2) - 0.05, trades2: wt(2, 'trades') - 0.1, same2: wt(2, 'same') - 0.1,   // the turn: the school's big screen shows a trading chart
  why: S(3) - 0.05,
  b4: S(4) - 0.05, checked: wt(4, 'checked') - 0.1, thousands: wt(4, 'thousands') - 0.1, grades: wt(4, 'grades') - 0.1, real: wt(4, 'real') - 0.1,
  b5: S(5) - 0.05, nine: wt(5, 'nine') - 0.1, ten5: wt(5, 'ten') - 0.1,
  b6: S(6) - 0.05, ds6: wt(6, "D's") - 0.1, three6: wt(6, 'three') - 0.1, mistakes: wt(6, 'mistakes') - 0.1, up6: wt(6, 'up') - 0.15,
  b7: S(7) - 0.05, edit: wt(7, 'edit') - 0.1,
  b8: S(8) - 0.05, winning: wt(8, 'winning') - 0.1, sharp: wt(8, 'sharp') - 0.1, losing: wt(8, 'losing') - 0.1, fade: wt(8, 'fade') - 0.1,
  rehook: S(9) - 0.05, proof: wt(9, 'proof') - 0.1, good: wt(9, 'good') - 0.1,
  b10: S(10) - 0.05, inv: wt(10, 'investors') - 0.1, p30: wt(10, '30%') - 0.1,
  b11: S(11) - 0.05, stmts: wt(11, 'statements') - 0.1, p22: wt(11, '22%') - 0.1,
  b12: S(12) - 0.05, gap: wt(12, 'gap') - 0.1, traded: wt(12, 'traded') - 0.1,
  b13: S(13) - 0.05, a13: wt(13, 'A', 1) - 0.08, harmless: wt(13, 'harmless') - 0.1, win13: wt(13, 'win') - 0.1, next: wt(13, 'next') - 0.1,
  b14: S(14) - 0.05, maybe1: wt(14, 'Maybe', 0) - 0.1, better: wt(14, 'better') - 0.1, maybe2: wt(14, 'Maybe', 1) - 0.1, forgot: wt(14, 'forgot') - 0.1, ds: wt(14, "D's") - 0.05,
  end: E(14),
};
T.use = T.end + 0.3; T.youA = T.as1 + 0.3;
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
  NIGHT: P(0x070B24, 0x141C4B, 0x30326A, 0x262A5E, 0xB4C2FF, 2.1, 0x5567C4, 0x3A3048, 1.55, 1, 1, 250, 42, 0xFFF4D6, 30),
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 236, 54, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.5, 0, 0.1, 246, 26, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.6, 0xA98AC0, 0x8A5A44, 1.2, 0.12, 0.5, 256, 10, 0xFFB060, 50),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.7, 0x5A62B0, 0x3A2A40, 1.15, 0.65, 0.85, 252, 36, 0xFFF4D6, 30),
};
// one afternoon at the reunion: bright when the stories start, golden while the record is checked, night when only your D is left
const SKY = [[0, 'DAY'], [T.b7, 'DAY'], [T.rehook + 0.5, 'GOLDEN'], [T.b12, 'GOLDEN'], [T.b13 + 1.0, 'SUNSET'], [T.b14, 'SUNSET'], [T.b14 + 1.6, 'DUSK'], [T.ds, 'NIGHT'], [DUR + 1, 'NIGHT']];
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

// ───────────────────────── the school courtyard (the school's front wall faces -x; the camera mostly looks toward +x)
const FX = 16.5;                                                            // the front face of the school
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x86B862 })); floor.receiveShadow = true; scene.add(floor);
const world = new GB();
world.box(31, 0.04, 30, 0xE6D9C0, 1.0, 0.02, 0);                            // the paved courtyard
for (let i = -6; i <= 6; i++) { world.box(31, 0.05, 0.05, 0xD6C6A8, 1.0, 0.025, i * 2.5); world.box(0.05, 0.05, 30, 0xD6C6A8, 1.0 + i * 2.5, 0.025, 0); }
// the school: two floors, a centre bay with the screen and the banner
world.box(9, 8.6, 50, 0xEADBBA, FX + 4.5, 4.3, 0); world.box(9.6, 0.5, 50.6, 0xB8564A, FX + 4.5, 8.85, 0); world.box(0.3, 0.7, 50, 0xC9B48E, FX - 0.1, 0.35, 0);
world.box(0.22, 0.24, 50, 0xF6EEDC, FX - 0.05, 4.35, 0);                   // the band between the floors
world.box(1.4, 10.4, 12.6, 0xF3E8D2, FX - 0.5, 5.2, 0); world.box(1.6, 0.5, 13.0, 0xB8564A, FX - 0.5, 10.6, 0);
for (const z of [-6.0, 6.0]) world.box(1.7, 10.4, 0.5, 0xD9C6A0, FX - 0.55, 5.2, z);
const winB = new GB();
for (let z = -23; z <= 23.1; z += 2.6) { if (Math.abs(z) < 7.2) continue; for (const y of [2.3, 6.2]) { world.box(0.12, 1.9, 1.5, 0xFFFFFF, FX - 0.02, y, z); winB.box(0.14, 1.62, 1.22, 0xFFFFFF, FX - 0.05, y, z); } }
const winM = new THREE.MeshBasicMaterial({ color: 0x5E8FA8, toneMapped: false }); scene.add(new THREE.Mesh(winB.geo(), winM));
// trees behind the courtyard sides
for (const sd of [-1, 1]) for (let k = 0; k < 5; k++) { const x = -10 + k * 5.6 + (R() - 0.5) * 1.5, z = sd * (16.5 + R() * 2.5), h = 4.5 + R() * 1.8;
  world.cyl(0.17, 0.26, h * 0.55, 6, 0x7A5A3A, x, h * 0.275, z); for (let j = 0; j < 3; j++) world.ball(h * (0.21 + R() * 0.06), 1, [0x4C9A3A, 0x5BAA45, 0x3F8A35][j], x + (R() - 0.5) * 1.2, h * (0.62 + R() * 0.2), z + (R() - 0.5) * 1.2); }
// string lights on poles (bulbs drawn separately so they can glow)
const bulbB = new GB(), POLES = [];
for (const z of [-7.6, 7.6, -12.9, 12.9]) { const x0 = -9.5, x1 = FX - 0.3; world.cyl(0.07, 0.09, 5.6, 6, 0x5A5F66, x0, 2.8, z); POLES.push([x0, z]);
  for (let x = x0 + 0.2; x <= x1; x += 0.8) { const u = (x - x0) / (x1 - x0), y = lerp(5.5, 7.4, u) - 0.9 * Math.sin(Math.PI * u); bulbB.ball(0.1, 0, [0xFFE7A8, 0xFFD27A, 0xFFF4D6, 0xFFB86B][Math.floor(R() * 4)], x, y - 0.13, z); world.box(0.82, 0.022, 0.022, 0x9AA0AA, x + 0.4, y, z); } }
const bulbM = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }); scene.add(new THREE.Mesh(bulbB.geo(), bulbM));
// cocktail tables with white cloths; your table is T0
const TABLES = [[-1.0, 0.0], [3.4, -4.3], [3.8, 4.4], [8.0, -0.4], [-4.8, -5.6], [-4.4, 6.2], [11.2, 5.8], [11.6, -6.0], [-0.6, -10.2], [-0.2, 10.4], [5.6, 2.2], [5.4, -2.9]];
for (const [x, z] of TABLES) { world.cyl(0.6, 0.74, 1.05, 10, 0xFBF8F2, x, 0.525, z); world.cyl(0.66, 0.66, 0.05, 10, 0xFFFFFF, x, 1.075, z);
  world.cyl(0.07, 0.09, 0.22, 6, 0xF2B134, x, 1.21, z); world.cyl(0.05, 0.04, 0.18, 6, 0xD94F70, x + 0.25, 1.19, z + 0.18); world.cyl(0.05, 0.04, 0.18, 6, 0x8FDCFF, x - 0.22, 1.19, z - 0.2); }
// balloons tied to a few tables
const BAL = [0xE4572E, 0xF2B134, 0x3B6FB8, 0xD94F70, 0x2FA39A, 0x7A4FA0];
for (const i of [1, 2, 4, 6, 9]) { const [x, z] = TABLES[i]; for (let k = 0; k < 3; k++) { const a = k * 2.1 + i, bx = x + 0.45 * Math.cos(a), bz = z + 0.45 * Math.sin(a), by = 2.6 + k * 0.35;
  world.ball(0.32, 1, BAL[(i + k) % 6], bx, by, bz, 1, 1.18, 1); world.box(0.015, by - 1.1, 0.015, 0xEEEEEE, (bx + x) / 2, (by + 1.1) / 2 - 0.15, (bz + z) / 2); } }
scene.add(world.mesh());
// floating balloons (moving from frame 0)
const FLOAT = []; for (let k = 0; k < 9; k++) { const b = new GB(); b.ball(0.34, 1, BAL[k % 6], 0, 0, 0, 1, 1.18, 1); b.box(0.015, 0.9, 0.015, 0xEEEEEE, 0, -0.85, 0); const m = b.mesh(); scene.add(m);
  FLOAT.push({ m, x: -4 + R() * 15, z: (k % 2 ? 1 : -1) * (6.5 + R() * 6), y0: 1.2 + R() * 3.5, v: 0.55 + R() * 0.35, ph: R() * 6.28 }); }

// ───────────────────────── the big screen on the school wall (portrait, so it fills a phone frame) and the banner over it
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return { cv, g: cv.getContext('2d'), tx }; }
const SX = FX - 1.25, SY = 4.6, SWm = 5.2, SHm = 5.8, SCR = canvasTex(720, 800), SWp = 720, SHp = 800;
{ const b = new GB(); b.box(0.3, SHm + 0.36, SWm + 0.36, 0x23262E, SX + 0.17, SY, 0); scene.add(b.mesh());
  const m = new THREE.Mesh(new THREE.PlaneGeometry(SWm, SHm), new THREE.MeshBasicMaterial({ map: SCR.tx, toneMapped: false })); m.position.set(SX, SY, 0); m.rotation.y = -Math.PI / 2; scene.add(m); }
const BANT = canvasTex(1024, 160);
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 1.44), new THREE.MeshBasicMaterial({ map: BANT.tx, toneMapped: false })); m.position.set(FX - 1.22, 8.75, 0); m.rotation.y = -Math.PI / 2; scene.add(m); }
function drawBanner() { const g = BANT.g; g.fillStyle = '#C8423A'; g.fillRect(0, 0, 1024, 160); g.fillStyle = '#F7A600'; g.fillRect(0, 0, 1024, 12); g.fillRect(0, 148, 1024, 12);
  g.fillStyle = '#FFF4D6'; g.font = '900 104px Figtree'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('★  REUNION  ★', 512, 88); BANT.tx.needsUpdate = true; }
drawBanner();
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const center = (g, s, y, font, col, x = SWp / 2) => { g.font = font; g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const GCOL = { A: '#1FA463', B: '#2F8FDA', C: '#E09A2B', D: '#E2473C' };
// the class photo: 20 faces, an A pinned on each when the wave goes round
const FACES = Array.from({ length: 20 }, (_, i) => ({ skin: ['#8D5E3F', '#B07A4E', '#C99466', '#74503A', '#5C3D2B'][i % 5], hair: ['#2A1E16', '#4A3222', '#1C1C22', '#6B4A2E', '#C98A3C'][(i * 3) % 5], top: ['#3B6FB8', '#B8383B', '#2FA39A', '#7A4FA0', '#4C9A62', '#D9664A'][(i * 7) % 6], long: i % 3 === 1 }));
function photo(g, t, badges) {
  g.fillStyle = '#DCEBF5'; g.fillRect(0, 0, SWp, SHp); g.fillStyle = '#C3D9EA'; g.fillRect(0, 520, SWp, 280);
  center(g, 'OUR CLASS', 74, '900 64px Figtree', '#24345A');
  FACES.forEach((f, i) => { const r = Math.floor(i / 5), c = i % 5, x = 92 + c * 134 + (r % 2 ? 22 : -10), y = 220 + r * 140, b = badges(i);
    g.fillStyle = f.top; rr(g, x - 46, y + 34, 92, 80, 26); g.fill();
    if (f.long) { g.fillStyle = f.hair; g.beginPath(); g.ellipse(x, y + 8, 40, 50, 0, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = f.skin; g.beginPath(); g.arc(x, y, 34, 0, Math.PI * 2); g.fill();
    g.fillStyle = f.hair; g.beginPath(); g.arc(x, y - 6, 35, Math.PI * 1.05, Math.PI * 1.95); g.fill();
    g.fillStyle = '#1C1C22'; g.beginPath(); g.arc(x - 11, y + 2, 3.5, 0, 7); g.arc(x + 11, y + 2, 3.5, 0, 7); g.fill();
    g.strokeStyle = '#1C1C22'; g.lineWidth = 3; g.beginPath(); g.arc(x, y + 10, 11, 0.2, Math.PI - 0.2); g.stroke();
    if (b > 0) { g.save(); g.translate(x + 30, y + 52); g.scale(b, b); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(0, 0, 24, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = '#1FA463'; g.stroke(); g.font = '900 32px Figtree'; g.fillStyle = '#1FA463'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('A', 0, 2); g.restore(); }
  });
}
// a price chart (an example) for the turn
const CND = (() => { const rr2 = rng(61); let v = 0.5; return Array.from({ length: 16 }, () => { const o = v; v = Math.max(0.12, Math.min(0.88, v + (rr2() - 0.46) * 0.16)); return [o, v]; }); })();
function chart(g, t, upto) {
  g.fillStyle = '#0E1426'; g.fillRect(0, 0, SWp, SHp); center(g, 'YOUR TRADES', 70, '900 56px Figtree', '#FFC84A');
  g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(40, 200 + i * 120); g.lineTo(680, 200 + i * 120); g.stroke(); }
  const n = Math.floor(upto * CND.length);
  CND.slice(0, n).forEach(([o, c], i) => { const x = 70 + i * 38, y0 = 700 - o * 500, y1 = 700 - c * 500, up = c >= o; g.fillStyle = up ? '#2FD27F' : '#FF5A4E';
    g.fillRect(x - 2, Math.min(y0, y1) - 18, 4, Math.abs(y1 - y0) + 36); g.fillRect(x - 13, Math.min(y0, y1), 26, Math.max(6, Math.abs(y1 - y0))); });
}
// remembered against real: six report-card rows, then the count of grades checked
const ROWS = [['MATH', 'A', 'A'], ['ENGLISH', 'A', 'B'], ['HISTORY', 'A', 'D'], ['SCIENCE', 'A', 'A'], ['ART', 'A', 'C'], ['MUSIC', 'A', 'D']];
function report(g, t) {
  g.fillStyle = '#FBF5E6'; g.fillRect(0, 0, SWp, SHp); g.fillStyle = '#C8423A'; g.fillRect(0, 0, SWp, 112);
  center(g, 'REPORT CARD', 58, '900 60px Figtree', '#FFF4D6');
  center(g, 'REMEMBERED', 162, '800 30px Inter', '#1C1300', 400); center(g, 'REAL', 162, '800 30px Inter', '#1C1300', 590);
  ROWS.forEach(([s, a, b], i) => { const y = 238 + i * 78, ta = T.why + 0.25 + i * 0.12, tb = T.real + i * 0.11;
    g.fillStyle = i % 2 ? 'rgba(0,0,0,.035)' : 'rgba(0,0,0,0)'; g.fillRect(30, y - 36, 660, 72);
    g.font = '800 34px Figtree'; g.fillStyle = '#3A3D44'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(s, 50, y);
    if (t > ta) { const k = back(seg(t, ta, ta + 0.25)); g.save(); g.translate(400, y); g.scale(k, k); center(g, a, 0, '900 58px Figtree', GCOL[a], 0); g.restore(); }
    if (t > tb) { const k = back(seg(t, tb, tb + 0.25)); g.save(); g.translate(590, y); g.scale(k, k); center(g, b, 0, '900 58px Figtree', GCOL[b], 0); g.restore();
      if (a !== b && t > tb + 0.3) { g.strokeStyle = 'rgba(226,71,60,.85)'; g.lineWidth = 6; g.beginPath(); g.moveTo(372, y + 4); g.lineTo(428, y - 4); g.stroke(); } }
  });
  if (t > T.thousands) { const k = seg(t, T.thousands, T.grades + 0.3), n = Math.round(3220 * eo(k)); g.fillStyle = '#24345A'; rr(g, 120, 712, 480, 66, 33); g.fill();
    center(g, `${n.toLocaleString('en-US')} grades checked`, 746, '800 34px Inter', '#FFE1A0'); }
}
// your trades: 20 tiles, 12 wins and 8 losses; the losses fade
const TRS = 'GRGGRGGRGRGGRGGRGRGG';
const TILE_T = [...TRS].map((c, i) => T.b7 + 0.25 + i * 0.07);
function tiles(g, t, mode) {
  g.fillStyle = '#0E1426'; g.fillRect(0, 0, SWp, SHp);
  center(g, mode === 'mem' ? 'YOUR TRADES · REMEMBERED' : mode === 'real' ? 'YOUR TRADES · THE STATEMENT' : 'YOUR TRADES', 70, '900 40px Figtree', '#FFC84A');
  const fade = mode === 'real' ? 0 : seg(t, T.fade - 0.1, T.fade + 0.6), glow = mode === 'real' ? 0 : win(t, T.sharp - 0.15, T.rehook, 0.25, 0.4);
  [...TRS].forEach((c, i) => { const r = Math.floor(i / 4), k = i % 4, x = 108 + k * 168, y = 196 + r * 118, ti = mode === 'real' ? -1 : TILE_T[i];
    if (t < ti) return; const s = mode === 'real' ? 1 : back(seg(t, ti, ti + 0.2)), win2 = c === 'G';
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = win2 ? 1 : 1 - 0.86 * fade;
    if (win2 && glow > 0) { g.shadowColor = 'rgba(59,224,142,.9)'; g.shadowBlur = 30 * glow; }
    g.fillStyle = win2 ? '#2FD27F' : '#FF5A4E'; rr(g, -66, -46, 132, 92, 18); g.fill(); g.shadowBlur = 0;
    g.font = '900 64px Figtree'; g.fillStyle = win2 ? '#06281A' : '#3A0A06'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(win2 ? '+' : '−', 0, 4);
    g.restore(); });
  g.globalAlpha = 1;
}
// what the screen shows, in order; each change crossfades over 0.35 s (no hard cut on a big bright surface)
const SCR_B = canvasTex(720, 800);
const SEGS = [
  [-99, (g, t) => photo(g, t, i => i < 4 ? 1 : back(seg(t, T.beat2 + i * 0.03, T.beat2 + 0.25 + i * 0.03)))],
  [T.turn + 0.12, (g, t) => chart(g, t, 0.15 + 0.85 * eo(seg(t, T.trades2, T.why - 0.3)))],
  [T.why, (g, t) => report(g, t)],
  [T.b7 + 0.1, (g, t) => tiles(g, t, t > T.rehook ? 'mem' : '')],
  [T.b10, (g, t) => { g.fillStyle = '#0E1426'; g.fillRect(0, 0, SWp, SHp); center(g, 'REMEMBERED', 300, '900 72px Figtree', '#FFC84A'); center(g, 'vs', 400, '700 44px Inter', 'rgba(255,255,255,.6)'); center(g, 'THE STATEMENT', 500, '900 72px Figtree', '#FFFFFF'); }],
  [T.b13, (g, t) => photo(g, t, () => 1)],
  [T.forgot, (g, t) => tiles(g, t, 'real')],
];
function drawScreen(t) {
  let i = 0; while (i < SEGS.length - 1 && t >= SEGS[i + 1][0]) i++;
  const k = i > 0 ? seg(t, SEGS[i][0], SEGS[i][0] + 0.35) : 1;
  if (k < 1) { SEGS[i - 1][1](SCR.g, t); SEGS[i][1](SCR_B.g, t); SCR.g.globalAlpha = k; SCR.g.drawImage(SCR_B.cv, 0, 0); SCR.g.globalAlpha = 1; }
  else SEGS[i][1](SCR.g, t);
  SCR.tx.needsUpdate = true;
}

// ───────────────────────── the classmates, the waiter, you
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const PEOPLE = [];
function addPerson(x, z, tx, tz, o = {}) {
  const you = !!o.you, rr3 = R, lady = !you && rr3() < 0.45;
  const m = you ? person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 })
    : person({ robe: TOPS[Math.floor(rr3() * TOPS.length)], skin: SKIN[Math.floor(rr3() * SKIN.length)], dress: lady, hair: lady ? HAIR[Math.floor(rr3() * HAIR.length)] : undefined, short: lady ? undefined : HAIR[Math.floor(rr3() * HAIR.length)], s: 0.94 + rr3() * 0.1 });
  if (you) m.material = YOU_MAT;
  const g = new THREE.Group(); g.add(m); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-(tz - z), tx - x); scene.add(g);
  const p = { g, x, z, you, ph: rr3() * 6.28, tb: o.tb ?? 99, letter: 'A', table: o.table ?? -1 };
  // a phone in front of the chest (shown when the trading starts)
  const ph = new GB(); ph.box(0.05, 0.3, 0.17, 0x22262E, 0.36, 1.32, 0.12, 0, 0, -0.25); const phm = ph.mesh(); g.add(phm);
  const scr = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.24, 0.13), new THREE.MeshBasicMaterial({ color: 0x7FD3FF, toneMapped: false })); scr.position.set(0.39, 1.33, 0.12); scr.rotation.z = -0.25; g.add(scr);
  p.phone = [phm, scr]; phm.visible = scr.visible = false;
  PEOPLE.push(p); return p;
}
// your table: you on the far side facing the camera, three friends round it
const [T0x, T0z] = TABLES[0];
const YOU = addPerson(T0x + 0.92, T0z + 0.12, T0x, T0z, { you: 1, table: 0 });
const FR = [[0.25, 1.0, 2.25], [0.25, -1.0, 2.4], [-0.55, 0.92, 2.55]].map(([dx, dz, tb]) => addPerson(T0x + dx, T0z + dz, T0x, T0z, { tb: T.table + (tb - 2.25), table: 0 }));
// the other tables: three or four classmates each; some bubbles are up on frame 0, then a wave at 1.5 s
{ let k = 0; TABLES.forEach(([x, z], i) => { if (!i) return; const n = i % 3 === 0 ? 4 : 3, a0 = hash(i * 3.3) * 6.28;
  for (let j = 0; j < n; j++) { const a = a0 + j * (Math.PI * 2 / n), px = x + 1.0 * Math.cos(a), pz = z + 1.0 * Math.sin(a);
    const r = hash(i * 7.31 + j * 3.17);
    addPerson(px, pz, x, z, { table: i, tb: r < 0.4 ? -1 : r < 0.7 ? 0.3 + (r - 0.4) / 0.3 * 1.0 : T.beat2 + (r - 0.7) / 0.3 * 0.4 }); } }); }
// the waiter crossing the courtyard with a tray (moving from frame 0)
const waiter = (() => { const g = new THREE.Group(); const m = person({ robe: 0x22262E, skin: SKIN[1], short: 0x1C1C22, shirt: 0xFFFFFF, tie: 0x1C1C22 }); g.add(m);
  const b = new GB(); b.cyl(0.32, 0.32, 0.04, 10, 0xB9C0CA, 0.38, 1.42, 0); for (let i = 0; i < 4; i++) b.cyl(0.05, 0.04, 0.2, 6, [0xF2B134, 0xD94F70, 0x8FDCFF, 0xF2B134][i], 0.3 + (i % 2) * 0.18, 1.54, -0.1 + (i >> 1) * 0.2); g.add(b.mesh()); scene.add(g); return g; })();
const waiterAt = t => { const z = -6 + t * 2.0; return [1.35 + 0.2 * Math.sin(t * 0.7), z]; };
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false })); youRing.position.set(YOU.x, 0.06, YOU.z); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 16, 1.3); youLight.position.set(YOU.x - 1.2, 3.4, YOU.z + 0.5); scene.add(youLight);
const yardLight = new THREE.PointLight(0xFFC27A, 0, 34, 1.2); yardLight.position.set(3, 6.5, 0); scene.add(yardLight);
// the star over your head at the rehook
const STAR = canvasTex(128, 128); { const g = STAR.g; g.font = '900 120px Figtree'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 8; g.strokeStyle = 'rgba(60,36,0,.7)'; g.strokeText('★', 64, 70); g.fillStyle = '#FFC84A'; g.fillText('★', 64, 70); STAR.tx.needsUpdate = true; }
const star = new THREE.Sprite(new THREE.SpriteMaterial({ map: STAR.tx, transparent: true, depthWrite: false, toneMapped: false })); scene.add(star);
// trade tickets flying up from the phones (the bigger the gap, the more they traded)
const TK = []; { const tr = rng(612); const ppl = PEOPLE.filter(p => !p.you && [1, 2, 3, 6, 7, 10, 11].includes(p.table));
  for (let k = 0; k < 70; k++) { const u = k / 69, t0 = T.b12 + 0.25 + (T.b13 - 1.25 - T.b12 - 0.25) * Math.sqrt(u), p = ppl[Math.floor(tr() * ppl.length)], g = tr() < 0.62;
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 0.8), new THREE.MeshBasicMaterial({ color: g ? 0x2FD27F : 0xFF5A4E, toneMapped: false, transparent: true })); m.visible = false; scene.add(m);
    TK.push({ m, t0, p, dx: (tr() - 0.5) * 0.6, dz: (tr() - 0.5) * 0.6, spin: tr() * 6 }); } }
const PHONE_ON = PEOPLE.filter(p => !p.you && p.table >= 1);

// ───────────────────────── camera path (spherical keys around a target; `dn`: degrees below the middle of the frame where the target sits)
const YT = [YOU.x - 0.1, 1.4, YOU.z];
const SCRT = [SX, SY + 0.15, 0];
const CAM = [
  { t: 0, tg: [3.0, 1.2, -0.6], d: 19, az: -99, el: 17, dn: 6.5 },                                 // frame 0: the courtyard, bubbles going up, the waiter crossing
  { t: 1.45, tg: [2.8, 1.2, -0.45], d: 17.8, az: -100.5, el: 16.5, dn: 6.5, mv: 1 },
  { t: T.table - 0.05, tg: [2.7, 1.2, -0.4], d: 17.4, az: -101, el: 16.5, dn: 6.5 },
  { t: T.table + 0.6, tg: [T0x + 0.35, 1.3, 0.1], d: 8.6, az: -104, el: 12, dn: 5.5, mv: 3 },          // "your table"
  { t: T.turn, tg: [T0x + 0.4, 1.3, 0.1], d: 8.0, az: -101, el: 11, dn: 5.5 },
  { t: T.turn + 1.5, tg: SCRT, d: 19.5, az: -93, el: 4, dn: 1.5, mv: 1 },                              // the turn: the school's screen shows a trading chart
  { t: T.why, tg: SCRT, d: 18.8, az: -92, el: 4, dn: 1.5 },
  { t: T.why + 0.8, tg: SCRT, d: 17.4, az: -89, el: 3, dn: 1.5, mv: 1 },                               // here's why: the report card
  { t: T.real, tg: SCRT, d: 16.6, az: -89.5, el: 3, dn: 1.5 },
  { t: T.b5 - 0.2, tg: SCRT, d: 16.3, az: -90, el: 3, dn: 1.5 },
  { t: T.b5 + 0.75, tg: [6.0, 1.0, -1.5], d: 21, az: -100, el: 31, dn: 11, mv: 1 },                      // nine in ten, three in ten: the tables from above, the panel over them
  { t: T.b6, tg: [6.1, 1.0, -1.6], d: 20, az: -99, el: 30, dn: 11 },
  { t: T.b6 + 0.8, tg: [6.4, 1.0, -1.8], d: 18, az: -97, el: 28, dn: 11, mv: 1 },
  { t: T.b7 - 0.1, tg: [6.4, 1.0, -1.9], d: 17.5, az: -96, el: 28, dn: 11 },
  { t: T.b7 + 0.8, tg: SCRT, d: 17.6, az: -90, el: 3, dn: 1.5, mv: 1 },                                // your trades: the same edit
  { t: T.fade + 0.2, tg: SCRT, d: 15.9, az: -90.5, el: 3, dn: 1.5 },
  { t: T.rehook, tg: SCRT, d: 15.6, az: -90.5, el: 3, dn: 1.5 },
  { t: T.rehook + 1.6, tg: [YOU.x, 1.55, YOU.z], d: 5.2, az: -100, el: 10, dn: 7, mv: 1 },                              // rehook: you, with a star over your head
  { t: T.b10 - 0.1, tg: [YOU.x, 1.55, YOU.z], d: 4.8, az: -104, el: 10, dn: 7 },
  { t: T.b10 + 0.85, tg: [5.0, 1.0, 0.3], d: 22, az: -98, el: 36, dn: 11, mv: 1 },                       // 30 against 22: the courtyard from above, the bars over it
  { t: T.b12, tg: [5.0, 1.0, 0.2], d: 21, az: -97, el: 35, dn: 11 },
  { t: T.b12 + 0.8, tg: [6.0, 1.7, -0.6], d: 13, az: -101, el: 17, dn: 5, mv: 3 },                       // the phones come out
  { t: T.b13 - 0.1, tg: [6.0, 1.7, -0.6], d: 12.2, az: -104, el: 17, dn: 5 },
  { t: T.b13 + 0.75, tg: [T0x + 0.35, 1.3, 0.1], d: 8.4, az: -104, el: 12, dn: 5.5, mv: 1 },             // your table again: an A is harmless
  { t: T.win13, tg: [T0x + 0.4, 1.3, 0.1], d: 7.8, az: -102, el: 12, dn: 5.5 },
  { t: T.next + 0.25, tg: YT, d: 6.0, az: -100, el: 9, dn: 4, mv: 3 },                                  // ... a win places your next trade
  { t: T.b14, tg: YT, d: 6.2, az: -100, el: 9, dn: 4 },
  { t: T.b14 + 1.3, tg: [YOU.x - 0.2, 1.3, YOU.z], d: 7.6, az: -101, el: 14, dn: 10, mv: 1 },         // night: the card above, you and your bubble under it
  { t: DUR + 0.4, tg: [YOU.x - 0.2, 1.3, YOU.z], d: 8.6, az: -99, el: 16, dn: 10.5 },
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

// ───────────────────────── overlay (captions, labels, panels)
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
.bub{min-width:74px;box-sizing:border-box;text-align:center;font:900 58px/1 'Figtree',sans-serif;color:#1FA463;background:#fff;border:3px solid rgba(20,24,40,.18);padding:10px 16px 8px;border-radius:20px;box-shadow:0 8px 20px rgba(5,7,20,.28);}
.bub::after{content:'';position:absolute;left:50%;bottom:-13px;margin-left:-11px;border:11px solid transparent;border-bottom:0;border-top:14px solid #fff;}
.bub.B{color:#2F8FDA;} .bub.C{color:#E09A2B;} .bub.D{color:#E2473C;}
.bub.you{border:4px solid #F7A600;box-shadow:0 0 0 4px rgba(247,166,0,.35),0 10px 24px rgba(5,7,20,.35);}
.bub.you small{display:block;margin:6px auto 0;width:max-content;font:800 16px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#1C1300;background:#F7A600;border-radius:8px;padding:5px 8px 4px;}
.bub .up{font:800 30px/1 'Figtree',sans-serif;color:#F7A600;margin-left:4px;vertical-align:14px;}
.strip.two .rw span b{font:800 28px/1 'JBM',monospace;letter-spacing:0;color:#fff;margin-left:10px;vertical-align:-1px;}
.strip .d i.up{background:transparent;border:2.5px dashed #F7A600;position:relative;}
.strip .d i.up::after{content:'↑';position:absolute;left:0;right:0;top:6px;text-align:center;font:900 38px/1 'Figtree',sans-serif;color:#F7A600;}
.pnl{width:920px;box-sizing:border-box;padding:28px 40px 26px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.pnl .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#FFD27A;}
.pnl .br{display:grid;grid-template-columns:230px 1fr 130px;align-items:center;column-gap:18px;margin-top:24px;}
.pnl .br .l{text-align:right;font:700 24px/1 'Inter',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.85);}
.pnl .br .tr{height:54px;border-radius:14px;background:rgba(255,255,255,.08);overflow:hidden;}
.pnl .br .tr i{display:block;height:100%;width:0;border-radius:14px;}
.pnl .br .tr i.am{background:#F7A600;box-shadow:0 0 24px rgba(247,166,0,.6);} .pnl .br .tr i.wh{background:#E8ECF4;}
.pnl .br .v{text-align:left;font:800 52px/1 'JBM',monospace;color:#FFC84A;letter-spacing:-1px;} .pnl .br .v.w{color:#fff;}
.pnl .gap{margin-top:22px;font:700 31px/1.2 'Figtree',sans-serif;color:#fff;} .pnl .gap b{font:800 36px/1 'JBM',monospace;color:#FFC84A;margin:0 4px;}
.pnl .src{margin-top:14px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);}
.tkt{font:800 26px/1 'Inter',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#06281A;background:#3BE08E;border:2px solid #3BE08E;padding:12px 18px 11px;border-radius:12px;box-shadow:0 8px 24px rgba(5,7,20,.4);}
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
const chunks = [];
{
  let clause = []; let si = 0;
  const flush = () => { const n = clause.length; if (!n) return; const k = Math.ceil(n / 3); let i = 0; for (let c = 0; c < k; c++) { const size = Math.ceil((n - i) / (k - c)); chunks.push({ ws: clause.slice(i, i + size) }); i += size; } clause = []; };
  for (const w of TIM.words) { if (w.si !== si) { flush(); si = w.si; } clause.push(w); if (/[.,?!:]$/.test(w.t)) flush(); }
  flush();
  chunks.forEach(c => { c.s = c.ws[0].s - 0.07; c.e = c.ws[c.ws.length - 1].e; });
  chunks[0].s = -1;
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
const chip = mk('chip', ''), chipA = mk('chip am', 'same thing · your trades');
const youTag = mk('tag am', 'you');
PEOPLE.forEach(p => { p.el = mk('bub' + (p.you ? ' you' : ''), 'A'); p.cur = 'A'; });
// the six classmates whose real grade was a D: two of them stay D, four move a grade up
const DS = [...PEOPLE.filter(p => p.table === 3), ...PEOPLE.filter(p => p.table === 1).slice(0, 2)];
const nineEl = mk('strip two', '<div class="rw"><span>A’s remembered right<b>89%</b></span><div class="d">' + '<i></i>'.repeat(10) + '</div></div><div class="rw"><span>D’s remembered right<b>29%</b></span><div class="d">' + '<i></i>'.repeat(10) + '</div></div><div class="f">most mistakes moved a grade <b>up</b></div><div class="src">3,220 high school grades checked · Bahrick, Hall &amp; Berger 1996</div>');
const nRows = [...nineEl.querySelectorAll('.d')].map(d => [...d.children]), nF = nineEl.querySelector('.f'), nSrc = nineEl.querySelector('.src'), nSpans = [...nineEl.querySelectorAll('.rw')];
const rehookChip = mk('chip am', 'feels like proof');
const bars = mk('pnl', '<div class="t">one study · investors’ average return</div><div class="br"><span class="l">remembered</span><div class="tr"><i class="am"></i></div><b class="v">30%</b></div><div class="br"><span class="l">statements</span><div class="tr"><i class="wh"></i></div><b class="v w">22%</b></div><div class="gap">the gap: <b>8</b> points · bigger gap, more trades</div><div class="src">Walters &amp; Fernbach, PNAS 2021 · study 2</div>');
const bFill = [...bars.querySelectorAll('.tr i')], bRows = [...bars.querySelectorAll('.br')], bV = [...bars.querySelectorAll('.v')], bGap = bars.querySelector('.gap'), bSrc = bars.querySelector('.src');
const tkt = mk('tkt', 'next trade ▸');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Grades: Bahrick, Hall & Berger, Psychological Science 1996 (3,220 high school grades checked).\nReturns: Walters & Fernbach, PNAS 2021, study 2. People, grades and trades shown are made up. Not advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };
const setHTML = (e, s) => { if (e.innerHTML !== s) e.innerHTML = s; };

// when each bubble is up, and what it says
function bubble(p, t) {
  let o = 0, L = 'A', up = false;
  if (p.you) { o = Math.max(win(t, T.youA, T.turn + 0.2, 0.2, 0.3), win(t, T.b13 + 0.3, DUR + 1, 0.2, 0.2)); if (t > T.ds) L = 'D'; return [o, L, false, t < T.b13 ? T.youA : T.b13 + 0.3]; }
  const hook = t < T.why ? win(t, p.tb, p.table === 0 ? T.why - 0.2 : T.turn + 0.25, 0.12, 0.3) : 0;
  const di = DS.indexOf(p), mid = di >= 0 ? win(t, T.ds6 - 0.05 + di * 0.06, T.b7 + 0.1, 0.15, 0.3) : 0;
  const end = p.table === 0 ? win(t, T.a13 + 0.05 * PEOPLE.indexOf(p) % 3, T.b14 + 0.6, 0.15, 0.4) : 0;
  o = Math.max(hook, mid, end);
  if (mid > 0 && t > T.ds6 - 0.06) { L = 'D'; if (di >= 2 && t > T.up6 + (di - 2) * 0.09) { L = di % 2 ? 'B' : 'C'; up = true; } }
  return [o, L, up, mid > 0 ? T.ds6 - 0.05 + di * 0.06 : end > 0 ? T.a13 : p.tb];
}

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.7, 0.01, 0.3), 1);
  // bubbles over heads (hidden when they would sit under the captions)
  for (const p of PEOPLE) {
    const [o, L, up, t0] = bubble(p, t); const pp = proj(p.x, p.you ? 2.04 : 2.45, p.z), dist = camera.position.distanceTo(_v.set(p.x, 2.2, p.z));
    const vis = o * (pp[1] < 520 ? 0 : c01((pp[1] - 520) / 60)) * (pp[2] ? 1 : 0);
    if (vis <= 0.002) { place(p.el, 0, 0, 0); continue; }
    const want = L + (up ? '<span class="up">↑</span>' : '') + (p.you ? '<small>you</small>' : ''); if (p.cur !== want) { p.cur = want; p.el.innerHTML = want; }
    setCls(p.el, 'abs bub ' + L + (p.you ? ' you' : ''));
    const sc = Math.min(1.3, Math.max(0.7, 15 / dist)) * pop(t, t0, 0.3);
    place(p.el, pp[0], pp[1], vis, sc, '-50%', '-100%');
  }
  // you
  { const p = proj(YOU.x, 2.05, YOU.z); putW(youTag, p, win(t, -1, T.youA + 0.05, 0.01, 0.15), 1); }
  put(chipA, W / 2, 472, win(t, T.trades2 + 0.05, T.why - 0.1, 0.2, 0.2), pop(t, T.trades2 + 0.05));
  // chips (one line that says where we are)
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.checked, T.b5 - 0.2, 'one study · <b>3,220</b> grades'], [T.edit - 0.1, T.losing - 0.15, 'your trades · same edit'], [T.losing, T.rehook - 0.15, 'the losses fade']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setHTML(chip, ct); put(chip, W / 2, 472, co, cp);
  // nine in ten, three in ten
  { const o = win(t, T.b5 + 0.45, T.b7 - 0.05, 0.25, 0.25);
    nRows[0].forEach((e, i) => setCls(e, i < 9 ? (t >= T.nine + i * 0.07 ? 'a' : '') : (t >= T.ten5 + 0.1 ? 'x' : '')));
    nRows[1].forEach((e, i) => setCls(e, i < 3 ? (t >= T.three6 + i * 0.09 ? 'r' : '') : (i < 8 && t >= T.up6 + (i - 3) * 0.07 ? 'up' : t >= T.three6 + 0.45 ? 'x' : '')));      // 7 wrong; 'most' of them (5) shown moved up: the paper gives no split for D's
    nSpans[1].style.opacity = seg(t, T.ds6 - 0.1, T.ds6 + 0.2).toFixed(2); nF.style.opacity = seg(t, T.up6, T.up6 + 0.3).toFixed(2); nSrc.style.opacity = seg(t, T.nine, T.nine + 0.4).toFixed(2);
    put(nineEl, W / 2, 960, o, pop(t, T.b5 + 0.45)); }
  // rehook
  put(rehookChip, W / 2, 412, win(t, T.proof - 0.25, T.b10 - 0.1, 0.18, 0.2), pop(t, T.proof - 0.25));
  // 30 against 22, and the gap
  { const o = win(t, T.b10 + 0.3, T.b13 - 0.1, 0.25, 0.25);
    bFill[0].style.width = (100 * eo(seg(t, T.p30 - 0.35, T.p30 + 0.25))).toFixed(1) + '%'; bFill[1].style.width = (100 * 22 / 30 * eo(seg(t, T.p22 - 0.35, T.p22 + 0.25))).toFixed(1) + '%';
    bV[0].style.opacity = seg(t, T.p30, T.p30 + 0.2).toFixed(2); bV[1].style.opacity = seg(t, T.p22, T.p22 + 0.2).toFixed(2);
    bRows[1].style.opacity = (0.25 + 0.75 * seg(t, T.stmts - 0.2, T.stmts + 0.1)).toFixed(2); bGap.style.opacity = seg(t, T.gap - 0.1, T.gap + 0.2).toFixed(2); bSrc.style.opacity = seg(t, T.p30, T.p30 + 0.4).toFixed(2);
    put(bars, W / 2, 900, o, pop(t, T.b10 + 0.3)); }
  // your next trade
  { const p = proj(YOU.x - 0.2, 1.95, YOU.z + 0.45); putW(tkt, p, win(t, T.next - 0.05, T.b14 - 0.1, 0.18, 0.25), pop(t, T.next - 0.05), 700); }
  // the end
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 760, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  winM.color.setRGB(lerp(0.37, 1.0, night), lerp(0.56, 0.85, night), lerp(0.66, 0.54, night));
  // people: a little life (they lean in when they talk, laugh at the end), phones when the trading starts
  for (const p of PEOPLE) {
    const [o] = bubble(p, t), talk = o > 0.5 ? 1 : 0, laugh = p.table === 0 && !p.you ? win(t, T.harmless - 0.1, T.win13 + 0.2, 0.15, 0.3) : 0;
    p.g.position.y = Math.abs(Math.sin(t * (2.2 + 5 * laugh) + p.ph)) * (0.02 + 0.03 * talk + 0.07 * laugh);
    p.g.children[0].rotation.z = -0.05 * talk * Math.sin(t * 2 + p.ph) - 0.08 * laugh * Math.abs(Math.sin(t * 7 + p.ph));
    const phOn = p.you ? win(t, T.win13 - 0.3, T.b14 + 0.4, 0.2, 0.3) > 0.01 : (PHONE_ON.includes(p) && win(t, T.b12 + 0.1 + hash(p.ph) * 0.6, T.b13 + 0.2, 0.1, 0.2) > 0.01);
    p.phone[0].visible = p.phone[1].visible = phOn; p.phone[1].material.color.setRGB(0.5 + 0.5 * night, 0.83, 1);
  }
  YOU_MAT.emissiveIntensity = 0.12 + 0.5 * night; youLight.intensity = 22 * night; yardLight.intensity = 30 * night; bulbM.color.setScalar(1);
  youRing.scale.setScalar(1.2 + 0.08 * Math.sin(t * 5));
  { const [wx, wz] = waiterAt(t); waiter.position.set(wx, Math.abs(Math.sin(t * 8)) * 0.06, wz); waiter.rotation.y = -Math.PI / 2; waiter.visible = wz < 15; }
  for (const b of FLOAT) { const r = (b.v * (t + 4) + b.ph) % 14, y = b.y0 + r; b.m.position.set(b.x + 0.4 * Math.sin(t * 0.8 + b.ph), y, b.z + 0.3 * Math.cos(t * 0.6 + b.ph)); b.m.scale.setScalar(Math.max(0.001, c01(r / 0.8))); b.m.visible = y < 13.5; }
  { const k = win(t, T.proof - 0.2, T.b10 + 0.2, 0.3, 0.3); star.visible = k > 0.01; star.material.opacity = k; star.position.set(YOU.x, 2.32 + 0.04 * Math.sin(t * 3), YOU.z); star.scale.setScalar(0.72 * pop(t, T.proof - 0.2, 0.4) * (1 + 0.06 * Math.sin(t * 6))); }
  for (const k of TK) { const u = (t - k.t0) / 1.15; k.m.visible = u > 0 && u < 1; if (!k.m.visible) continue; k.m.position.set(k.p.x + k.dx * u, 1.6 + 3.2 * eo(u), k.p.z + k.dz * u); k.m.rotation.set(0, k.spin + u * 2, 0.3 * Math.sin(k.spin)); k.m.material.opacity = 1 - seg(u, 0.7, 1); }
  drawScreen(t);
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
  const boxes = [[FX - 1.6, FX + 9, -25, 25, 0, 11, 'school'], [SX - 0.1, SX + 0.4, -3, 3, 1.4, 7.8, 'screen']];
  for (const [x, z] of TABLES) boxes.push([x - 0.75, x + 0.75, z - 0.75, z + 0.75, 0, 1.15, 'table']);
  for (const p of PEOPLE) boxes.push([p.x - 0.35, p.x + 0.35, p.z - 0.35, p.z + 0.35, 0, 1.9, p.you ? 'you' : 'classmate']);
  for (const [x, z] of POLES) boxes.push([x - 0.15, x + 0.15, z - 0.15, z + 0.15, 0, 6.0, 'pole']);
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
window.CUES = { T, DUR, open: OPEN, arm: 'N',
  pops: PEOPLE.filter(p => !p.you && p.tb > 0 && p.tb < 5).map(p => r3(p.tb)).sort((a, b) => a - b),
  tiles: TILE_T.map((t, i) => [r3(t), TRS[i]]),
  dflip: DS.map((p, i) => r3(i >= 2 ? T.up6 + (i - 2) * 0.09 : T.ds6 - 0.05 + i * 0.06)),
  nine: [...Array(9).keys()].map(i => r3(T.nine + i * 0.07)), three: [0, 1, 2].map(i => r3(T.three6 + i * 0.09)),
  tickets: TK.map(k => r3(k.t0)), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '900 92px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '800 30px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree'].map(f => document.fonts.load(f)))).then(() => { drawBanner(); fitHook(); renderAt(0); window.__ready = true; });
