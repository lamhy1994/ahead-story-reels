// Sounds Like Winning (episode 84, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: the casino hall of episode 77 under its glass roof, in daylight, now with a row of seven slot machines in the
// middle. The reels are spinning on frame 0; you (amber, a ring at your feet) are at the middle machine. Your reels stop, the lights flash, the
// screen says WIN 25 and notes fly up: but you bet 75. At the turn a big screen rises over the row and shows a trade closing green to the same
// song. "Here's how": your screen draws its fifteen lines, bet 75, back 25; you lost the rest and it still sings. The screen shows what the
// research counted (more than half of the songs are for losses). Then every screen in the row turns into a trading screen closing green;
// rehook: six green trades in ten, your arms go up. Forty-three million real trades: the carpet fills with tiles, six in ten green; on the
// euro traders still lost; a balance rises and tips: 48 against 83. Back at your machine it counts songs, not money; golden, then sunset light,
// you step back from the machine while it is still singing.
import * as THREE from 'three';
import { SKIN, rng, GB, person, crowdGeos, palm, balance, armsUp } from './kit.js';

// ───────────────────────── basics
const W = 1080, H = 1920, QP = new URLSearchParams(location.search);
const TIM = window.TIMING;
const S = i => TIM.sentences[i - 1].s, E = i => TIM.sentences[i - 1].e;
const strip = s => s.replace(/[.,?!:“”"]/g, '').toLowerCase();
function wt(si, text, nth = 0) { const ws = TIM.words.filter(w => w.si === si && strip(w.t) === strip(text)); if (!ws[nth]) throw new Error('no word ' + si + ' ' + text); return ws[nth].s; }
const DUR = TIM.duration + 1.25; window.DUR = DUR;
const c01 = x => x < 0 ? 0 : x > 1 ? 1 : x, lerp = (a, b, u) => a + (b - a) * u;
const sm = (a, b, x) => { const u = c01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eo = x => 1 - Math.pow(1 - x, 3);
const back = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const seg = (t, a, b) => c01((t - a) / (b - a));
const win = (t, a, b, fi = .25, fo = .25) => Math.min(seg(t, a, a + fi), 1 - seg(t, b, b + fo));
const hash = x => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const OPEN = Object.assign({ words: 'scene', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                                 // your reels stop: WIN 25, the lights, the song
  flashes: wt(1, 'flashes'), plays1: wt(1, 'plays'), winning1: wt(1, 'winning'), song1: wt(1, 'song'), lost1: wt(1, 'lost'),
  turn: S(2) - 0.05, song2: wt(2, 'song'), trade2: wt(2, 'trade'),
  how: S(3) - 0.05,
  b4: S(4) - 0.05, bet4: wt(4, 'bet'), fifteen: wt(4, 'fifteen'), lines4: wt(4, 'lines'), pays4: wt(4, 'pays'), third: wt(4, 'third'),
  b5: S(5) - 0.05, lost5: wt(5, 'lost'), rest5: wt(5, 'rest'), sings5: wt(5, 'sings'),
  b6: S(6) - 0.05, most6: wt(6, 'most'), songs6: wt(6, 'songs'), play6: wt(6, 'play'), lose6: wt(6, 'lose'),
  b7: S(7) - 0.05, trading7: wt(7, 'trading'), song7: wt(7, 'song'), green7: wt(7, 'green'), close7: wt(7, 'close'),
  rehook: S(8) - 0.05, six8: wt(8, 'six'), trades8: wt(8, 'trades'), ten8: wt(8, 'ten'), proof8: wt(8, 'proof'), good8: wt(8, 'good'),
  b9: S(9) - 0.05, f43: wt(9, 'forty-three'), million9: wt(9, 'million'), real9: wt(9, 'real'), isnt9: wt(9, "isn't"),
  b10: S(10) - 0.05, euro: wt(10, 'euro'), six10: wt(10, 'six'), closed10: wt(10, 'closed'), green10: wt(10, 'green'), traders10: wt(10, 'traders'), lost10: wt(10, 'lost'),
  b11: S(11) - 0.05, win11: wt(11, 'win'), f48: wt(11, 'forty-eight'), loss11: wt(11, 'loss'), e83: wt(11, 'eighty-three'),
  b12: S(12) - 0.05, counts: wt(12, 'counts'), songs12: wt(12, 'songs'), money12: wt(12, 'money'), so12: wt(12, 'so'), rate12: wt(12, 'rate'),
  b13: S(13) - 0.05, maybe1: wt(13, 'maybe', 0), winning13: wt(13, 'winning'), maybe2: wt(13, 'maybe', 1), sounded: wt(13, 'sounded'),
  end: E(13),
};
T.use = T.end + 0.3;
T.stopA = [0, 1, 2, 3, 4].map(k => T.beat2 - 0.5 + k * 0.12);                                   // your five reels stop one by one; the last one lands on beat 2
T.credA = T.beat2 + 0.1;                                                                      // the win counts up: 925 -> 950
T.lines0 = T.fifteen - 0.05; T.linesDt = (T.lines4 + 0.35 - T.lines0) / 15;                   // fifteen lines drawn across your reels
T.flipRow = T.b7 + 0.25;                                                                      // every screen in the row turns into a trading screen
T.tiles0 = T.million9 - 0.25;                                                                 // the carpet fills with tiles: real trades
T.tip = T.e83 + 0.05;                                                                         // the balance tips to the loss
T.leave = T.maybe1 + 0.15;                                                                    // you step back from the machine
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 60, 400);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.1, 3000);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.25; sun.shadow.camera.near = 1; sun.shadow.camera.far = 400; scene.add(sun, sun.target);
const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, glow, az, el, orb, orbS, win_) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, glow, az, el, orb: hx(orb), orbS, win: hx(win_) });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF4ECD2, 0xF2E8D6, 0xFFF1D6, 2.9, 0xFFF3E0, 0xC9926A, 2.0, 0, 35, 62, 0xFFF8E0, 38, 0xBFE4F7),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6D6A8, 0xFFC878, 2.7, 0xFFE2BE, 0xB07A50, 1.95, 0.35, 50, 46, 0xFFE0A0, 44, 0xFFD49A),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEEA27A, 0xFFA060, 2.4, 0xF2CFC8, 0x9A6A50, 1.9, 0.85, 62, 40, 0xFFB060, 56, 0xFFB27A),
};
// one afternoon under the glass: bright through the whole story, golden from the counting line, sunset on the last line
const SKY = [[0, 'DAY'], [T.b12 - 0.3, 'DAY'], [T.so12, 'GOLDEN'], [T.maybe1 - 0.1, 'GOLDEN'], [T.maybe2 + 1.6, 'SUNSET'], [DUR + 1, 'SUNSET']];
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
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return { cv, g: cv.getContext('2d'), tx }; }
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const ctext = (g, s, x, y, font, col, al = 'center') => { g.font = font; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };

// ───────────────────────── the hall: 36 x 30 m under a glass roof (x -18..18, z -14..16, roof at y 11) (episode 77)
const HX = 18, HZ0 = -14, HZ1 = 16, HH = 11;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x8E3440 })); floor.receiveShadow = true; scene.add(floor);
const hall = new GB(), hallNS = new GB();
for (let x = -HX + 1.5; x < HX; x += 3) hall.box(0.08, 0.012, HZ1 - HZ0, 0xC99A4A, x, 0.006, (HZ0 + HZ1) / 2);
for (let z = HZ0 + 1.5; z < HZ1; z += 3) hall.box(2 * HX, 0.012, 0.08, 0xC99A4A, 0, 0.006, z);
for (let x = -HX + 3; x < HX; x += 3) for (let z = HZ0 + 3; z < HZ1; z += 3) hall.box(0.34, 0.014, 0.34, 0xD9B260, x, 0.007, z, 0, Math.PI / 4, 0);
hall.box(4.4, 0.02, 12, 0xA8404C, 0, 0.012, 8.2);                                               // a runner towards the row
hallNS.box(2 * HX, HH, 0.6, 0xF1E6CF, 0, HH / 2, HZ0 - 0.3); hallNS.box(2 * HX + 0.4, 0.6, 1.0, 0xE2D2B0, 0, HH - 0.3, HZ0 + 0.1); hallNS.box(2 * HX, 0.7, 0.8, 0xC9A24A, 0, 0.35, HZ0 + 0.1);
const WINS = [];
for (let x = -15; x <= 15; x += 5) { hallNS.box(0.7, HH - 0.6, 0.5, 0xFBF4E4, x - 2.5, (HH - 0.6) / 2, HZ0 + 0.1); WINS.push([x, HZ0 + 0.02]); }
hallNS.box(0.7, HH - 0.6, 0.5, 0xFBF4E4, 17.5, (HH - 0.6) / 2, HZ0 + 0.1);
for (const sx of [-1, 1]) { hallNS.box(0.6, HH, HZ1 - HZ0, 0xF1E6CF, sx * (HX + 0.3), HH / 2, (HZ0 + HZ1) / 2); hallNS.box(1.0, 0.6, HZ1 - HZ0, 0xE2D2B0, sx * (HX - 0.1), HH - 0.3, (HZ0 + HZ1) / 2); hallNS.box(0.8, 0.7, HZ1 - HZ0, 0xC9A24A, sx * (HX - 0.1), 0.35, (HZ0 + HZ1) / 2);
  for (let z = HZ0 + 3; z < HZ1 - 1; z += 4.5) hallNS.box(0.5, HH - 0.6, 0.7, 0xFBF4E4, sx * (HX - 0.1), (HH - 0.6) / 2, z); }
hallNS.box(2 * HX, HH, 0.6, 0xF1E6CF, 0, HH / 2, HZ1 + 0.3); hallNS.box(2 * HX, 0.7, 0.8, 0xC9A24A, 0, 0.35, HZ1 - 0.1);
for (let x = -15; x <= 15; x += 5) { hallNS.box(0.7, HH - 0.6, 0.5, 0xFBF4E4, x - 2.5, (HH - 0.6) / 2, HZ1 - 0.1); WINS.push([x, HZ1 - 0.02]); }
for (let x = -HX; x <= HX; x += 3) hall.box(0.16, 0.26, HZ1 - HZ0, 0xD8B45A, x, HH + 0.13, (HZ0 + HZ1) / 2);
for (let z = HZ0; z <= HZ1; z += 3) hall.box(2 * HX, 0.22, 0.14, 0xD8B45A, 0, HH + 0.11, z);
const hallM = hall.mesh(); scene.add(hallM);
const hallNM = hallNS.mesh(); hallNM.castShadow = false; scene.add(hallNM);
const glass = new THREE.Mesh(new THREE.PlaneGeometry(2 * HX, HZ1 - HZ0).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xCFEFFF, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, fog: false })); glass.position.set(0, HH, (HZ0 + HZ1) / 2); scene.add(glass);
const paneM = new THREE.MeshBasicMaterial({ color: 0xBFE4F7, toneMapped: false, fog: false });
{ const pb = new GB(); for (const [x, z] of WINS) { pb.box(3.2, 6.2, 0.06, 0xFFFFFF, x, 4.2, z); pb.cyl(1.6, 1.6, 0.06, 16, 0xFFFFFF, x, 7.3, z, Math.PI / 2, 0, 0); }
  for (const sx of [-1, 1]) for (let z = HZ0 + 5.25; z < HZ1 - 2; z += 4.5) { pb.box(0.06, 6.2, 3.0, 0xFFFFFF, sx * (HX - 0.02), 4.2, z); pb.cyl(1.5, 1.5, 0.06, 16, 0xFFFFFF, sx * (HX - 0.02), 7.3, z, 0, 0, Math.PI / 2); }
  scene.add(new THREE.Mesh(pb.geo(), paneM)); }
{ const fb = new GB(); for (const [x, z] of WINS) { fb.box(0.12, 6.2, 0.1, 0xE2D2B0, x, 4.2, z + 0.04); fb.box(3.2, 0.12, 0.1, 0xE2D2B0, x, 4.2, z + 0.04); } scene.add(fb.mesh()); }
const LAMP_M = new THREE.MeshBasicMaterial({ color: 0xFFE9B8, toneMapped: false });
const CHAND = [[-7, -5], [6.5, -5], [-6, 6], [7, 6], [0, -10]];
{ const gb = new GB(), lb = new GB(); for (const [x, z] of CHAND) { gb.cyl(0.04, 0.04, 2.0, 5, 0xC9A24A, x, HH - 1.0, z); gb.cyl(1.2, 1.2, 0.12, 16, 0xD8B45A, x, 8.6, z); gb.cyl(0.7, 0.7, 0.1, 12, 0xD8B45A, x, 9.2, z); gb.cone(0.35, 0.8, 8, 0xD8B45A, x, 8.2, z);
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; lb.ball(0.13, 0, 0xFFFFFF, x + Math.cos(a) * 1.2, 8.78, z + Math.sin(a) * 1.2); } for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; lb.ball(0.1, 0, 0xFFFFFF, x + Math.cos(a) * 0.7, 9.35, z + Math.sin(a) * 0.7); } }
  const gm = gb.mesh(); gm.castShadow = false; scene.add(gm); scene.add(new THREE.Mesh(lb.geo(), LAMP_M)); }
const chGlow = CHAND.map(([x, z]) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(255,228,170,0.9)', 'rgba(255,228,170,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5 })); sp.position.set(x, 8.9, z); sp.scale.setScalar(5.5); scene.add(sp); return sp; });
const warm = new THREE.PointLight(0xFFD9A0, 0, 26, 1.2); warm.position.set(0.5, 7.5, 1.5); scene.add(warm);
// rows of slot machines along the side walls (screens lit), palms in gold planters, three roulette tables with onlookers
const SLOT_M = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
{ const sb = new GB(), sl = new GB(); for (const sx of [-1, 1]) for (let z = HZ0 + 2.2; z < HZ1 - 2; z += 1.25) { if (z > -3 && z < 3.5) continue; const x = sx * (HX - 1.2);
    sb.box(1.0, 1.9, 1.0, 0x3A2F4A, x, 0.95, z); sb.box(1.1, 0.25, 1.1, 0xC9A24A, x, 1.98, z); sb.box(0.5, 0.06, 0.9, 0x2A2236, x - sx * 0.55, 1.0, z);
    sl.box(0.06, 0.62, 0.72, [0x7FD3FF, 0xFF7AB0, 0xFFD27A, 0x8AF0B0][Math.abs(Math.round(z * 3)) % 4], x - sx * 0.52, 1.45, z); }
  scene.add(sb.mesh()); scene.add(new THREE.Mesh(sl.geo(), SLOT_M)); }
{ const pr = rng(8402), pb = new GB(); for (const [x, z] of [[-15.5, -11.5], [15.5, -11.5], [-15.5, 13], [15.5, 13]]) { pb.cyl(0.8, 0.6, 1.0, 10, 0xC9A24A, x, 0.5, z); const p = palm(5.2, pr); p.position.set(x, 0.95, z); scene.add(p); } scene.add(pb.mesh()); }
const TABLES2 = [[-9.5, -6.5], [9.5, -7.0], [-10.5, 6.5]];
{ const b = new GB(); for (const [cx, cz] of TABLES2) { b.box(3.4, 0.12, 1.5, 0x1E7A4A, cx, 0.88, cz); b.box(3.6, 0.1, 1.7, 0x5A3418, cx, 0.8, cz); b.cyl(0.5, 0.55, 0.22, 16, 0x5A3418, cx - 1.2, 0.98, cz); b.cyl(0.42, 0.42, 0.05, 16, 0xC8423A, cx - 1.2, 1.1, cz); for (const [dx, dz] of [[-1.4, -0.6], [1.4, -0.6], [-1.4, 0.6], [1.4, 0.6]]) b.box(0.14, 0.78, 0.14, 0x3E2412, cx + dx, 0.39, cz + dz); } scene.add(b.mesh()); }

// ───────────────────────── the row: seven slot machines facing +z, yours in the middle (x = 0)
const NM = 7, MX = i => (i - 3) * 1.25, MZ = -0.45, ME = 3;                                   // ME: your machine
const SCRZ = -0.288, SCRY = 1.56, SCRW = 0.86, SCRH = 1.02;                                   // the screen: front of the upper body
const CAB = [0x3A2F6A, 0x1F5E6B, 0x5A1E3A, 0x2A2F5E, 0x1F5E6B, 0x5A1E3A, 0x3A2F6A];
{ const b = new GB(); for (let i = 0; i < NM; i++) { const x = MX(i), c = CAB[i], k = new THREE.Color(c).multiplyScalar(0.7).getHex();
    b.box(1.05, 1.0, 0.9, c, x, 0.5, MZ); b.box(1.09, 0.08, 0.94, k, x, 0.04, MZ);                                     // base and plinth
    b.box(1.05, 1.1, 0.6, c, x, 1.55, MZ - 0.15);                                                                       // upper body
    b.box(0.08, 1.12, 0.08, 0xC9A24A, x - 0.5, 1.55, -0.3); b.box(0.08, 1.12, 0.08, 0xC9A24A, x + 0.5, 1.55, -0.3);   // gold edges
    b.box(1.12, 0.12, 0.7, 0xD8B45A, x, 2.16, MZ - 0.12);                                                                // top cap
    b.box(1.05, 0.38, 0.12, k, x, 2.42, -0.38);                                                                          // marquee box
    b.box(0.98, 0.07, 0.38, 0x241C34, x, 1.03, -0.13, -0.32, 0, 0);                                                     // button deck
    b.box(0.6, 0.1, 0.12, 0x1A1424, x, 0.33, 0.03); b.box(0.5, 0.03, 0.1, 0xC9A24A, x, 0.39, 0.05);                    // coin tray
    b.box(0.07, 0.36, 0.07, 0x8A8F96, x + 0.56, 1.3, -0.25); }                                                          // lever post
  scene.add(b.mesh()); }
const BTN_M = new THREE.MeshBasicMaterial({ color: 0xFF4A3A, toneMapped: false });
{ const b = new GB(); for (let i = 0; i < NM; i++) { b.cyl(0.075, 0.075, 0.05, 12, 0xFFFFFF, MX(i) + 0.27, 1.08, -0.08, -0.32, 0, 0); b.cyl(0.05, 0.05, 0.05, 10, 0xFFFFFF, MX(i) - 0.05, 1.08, -0.08, -0.32, 0, 0); b.cyl(0.05, 0.05, 0.05, 10, 0xFFFFFF, MX(i) - 0.25, 1.08, -0.08, -0.32, 0, 0); }
  scene.add(new THREE.Mesh(b.geo(), BTN_M)); }
const KNOB_M = new THREE.MeshLambertMaterial({ color: 0xE0342C, emissive: 0x801010, emissiveIntensity: 0.5 });
const levers = []; for (let i = 0; i < NM; i++) { const g = new THREE.Group(); g.position.set(MX(i) + 0.6, 1.45, -0.25); const b = new GB(); b.cyl(0.025, 0.025, 0.5, 6, 0xB8BEC6, 0, 0.25, 0); g.add(b.mesh()); const kn = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), KNOB_M); kn.position.y = 0.52; g.add(kn); scene.add(g); levers.push(g); }
// marquees: a word on each, lit
const MQ = ['SPIN', 'LUCKY', 'REELS', 'WIN', 'BONUS', 'STARS', 'SEVENS'];
MQ.forEach((w, i) => { const c = canvasTex(256, 96); const g = c.g; const gr = g.createLinearGradient(0, 0, 0, 96); gr.addColorStop(0, ['#FFD84A', '#FF7AB0', '#7FD3FF', '#FFB43A', '#8AF0B0', '#C79BFF', '#FF8A5A'][i]); gr.addColorStop(1, ['#E89A10', '#D9457A', '#3A9AE0', '#E07A10', '#2FB878', '#8A5AE0', '#D9502A'][i]); g.fillStyle = gr; g.fillRect(0, 0, 256, 96);
  ctext(g, w, 128, 52, '900 58px Figtree', '#fff'); g.strokeStyle = 'rgba(80,30,0,.35)'; g.lineWidth = 2; g.font = '900 58px Figtree'; g.strokeText(w, 128, 52); c.tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.34), new THREE.MeshBasicMaterial({ map: c.tx, toneMapped: false })); m.position.set(MX(i), 2.42, -0.316); scene.add(m); });
// bulbs: nine along each marquee top, six up each side of the screen; they chase, and flash on a win
const BULB = []; for (let i = 0; i < NM; i++) { for (let k = 0; k < 9; k++) BULB.push([i, k, MX(i) - 0.48 + k * 0.12, 2.64, -0.36]); for (const sx of [-1, 1]) for (let k = 0; k < 6; k++) BULB.push([i, 9 + k + (sx > 0 ? 6 : 0), MX(i) + sx * 0.5, 1.1 + k * 0.18, -0.24]); }
const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.038, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), BULB.length);
{ const m = new THREE.Matrix4(); BULB.forEach((b, j) => { m.makeTranslation(b[2], b[3], b[4]); bulbs.setMatrixAt(j, m); bulbs.setColorAt(j, new THREE.Color(0xFFE08A)); }); } bulbs.frustumCulled = false; scene.add(bulbs);
// screens: a canvas each; yours is bigger
const SYM = ['7', 'BAR', 'cherry', 'bell', 'lemon', 'star', 'plum'];
function drawSym(g, s, x, y, sz) {
  g.save(); g.translate(x, y);
  if (s === '7') { ctext(g, '7', 0, 2, `900 ${sz * 0.95}px Fraunces`, '#E8392E'); }
  else if (s === 'BAR') { rr(g, -sz * 0.42, -sz * 0.2, sz * 0.84, sz * 0.4, 6); g.fillStyle = '#1C1C22'; g.fill(); ctext(g, 'BAR', 0, 1, `900 ${sz * 0.26}px Figtree`, '#FFD84A'); }
  else if (s === 'cherry') { g.strokeStyle = '#2E8A3A'; g.lineWidth = sz * 0.05; g.beginPath(); g.moveTo(-sz * 0.15, sz * 0.05); g.quadraticCurveTo(0, -sz * 0.4, sz * 0.12, -sz * 0.35); g.moveTo(sz * 0.15, sz * 0.1); g.quadraticCurveTo(sz * 0.1, -sz * 0.2, sz * 0.12, -sz * 0.35); g.stroke(); g.fillStyle = '#D8213A'; g.beginPath(); g.arc(-sz * 0.17, sz * 0.15, sz * 0.17, 0, 7); g.fill(); g.beginPath(); g.arc(sz * 0.17, sz * 0.2, sz * 0.17, 0, 7); g.fill(); }
  else if (s === 'bell') { g.fillStyle = '#F7B500'; g.beginPath(); g.moveTo(-sz * 0.3, sz * 0.22); g.quadraticCurveTo(-sz * 0.28, -sz * 0.36, 0, -sz * 0.36); g.quadraticCurveTo(sz * 0.28, -sz * 0.36, sz * 0.3, sz * 0.22); g.closePath(); g.fill(); g.beginPath(); g.arc(0, sz * 0.28, sz * 0.08, 0, 7); g.fill(); }
  else if (s === 'lemon') { g.fillStyle = '#F2D43A'; g.beginPath(); g.ellipse(0, 0, sz * 0.34, sz * 0.24, 0, 0, 7); g.fill(); }
  else if (s === 'star') { g.fillStyle = '#7A5AF0'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? sz * 0.16 : sz * 0.38; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); }
  else { g.fillStyle = '#8A3AA8'; g.beginPath(); g.arc(0, sz * 0.04, sz * 0.3, 0, 7); g.fill(); }
  g.restore();
}
const REELSEQ = Array.from({ length: 40 }, (_, k) => SYM[Math.floor(hash(k * 3.1 + 7) * SYM.length)]);
const SCR = []; for (let i = 0; i < NM; i++) { const mine = i === ME, c = canvasTex(mine ? 512 : 256, mine ? 608 : 304); const m = new THREE.Mesh(new THREE.PlaneGeometry(SCRW, SCRH), new THREE.MeshBasicMaterial({ map: c.tx, toneMapped: false }));
  m.position.set(MX(i), SCRY, SCRZ); scene.add(m); SCR.push(c); }
// the other machines: each spins on its own clock; some stops pay with a flash; from the turn of the story they become trading screens
const SPIN_O = [2.6, 3.1, 2.3, 0, 2.9, 3.4, 2.7], PH_O = [0.3, 1.7, 0.9, 0, 2.2, 0.6, 1.3];
function spinState(i, t) { const P_ = SPIN_O[i], u = (t + PH_O[i]) / P_, n = Math.floor(u), f = u - n; return { n, f, spinning: f < 0.55, flash: f > 0.6 && f < 0.95 && hash(i * 17 + n) > 0.55 }; }
function drawOther(i, t) {
  const c = SCR[i], g = c.g, w = 256, h = 304; g.setTransform(1, 0, 0, 1, 0, 0);
  const flip = seg(t, T.flipRow + Math.abs(i - ME) * 0.09, T.flipRow + Math.abs(i - ME) * 0.09 + 0.25);
  g.fillStyle = '#120E24'; g.fillRect(0, 0, w, h);
  if (flip < 1) {
    const st = spinState(i, t);
    for (let r = 0; r < 3; r++) { const x = 22 + r * 74, spin = st.spinning && st.f < 0.25 + r * 0.12; g.fillStyle = '#F4EFE6'; g.fillRect(x, 54, 64, 196);
      const off = spin ? (t * 14 + r * 0.37 + i) : (st.n * 3 + r * 5 + i * 7); const base = Math.floor(off), fr = spin ? off - base : 0;
      g.save(); g.beginPath(); g.rect(x, 54, 64, 196); g.clip();
      for (let k = -1; k < 4; k++) drawSym(g, REELSEQ[((base + k) % 40 + 40) % 40], x + 32, 54 + 32 + (k - fr) * 66, 52);
      g.restore(); }
    if (st.flash) { g.strokeStyle = '#FFD84A'; g.lineWidth = 7; g.beginPath(); g.moveTo(14, 152); g.lineTo(242, 152); g.stroke(); ctext(g, 'WIN', 128, 278, '900 34px Figtree', Math.floor(t * 8) % 2 ? '#FFD84A' : '#FFFFFF'); }
    else ctext(g, 'CREDITS', 128, 280, '800 20px Figtree', '#8C86B0');
    ctext(g, MQ[i], 128, 27, '800 22px Figtree', '#FFD27A');
  }
  if (flip > 0) {                                                                             // a trading screen: a candle chart that closes green, with a tick
    g.globalAlpha = flip; g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h);
    let y = 190; const rnd = k => hash(i * 31 + k * 1.7);
    for (let k = 0; k < 9; k++) { const up = rnd(k) > 0.45, len = 12 + rnd(k + 9) * 26, x = 22 + k * 24; const y0 = y, y1 = up ? y - len : y + len * 0.8; g.fillStyle = up ? '#2FD27F' : '#FF5A4E'; g.fillRect(x, Math.min(y0, y1), 15, Math.abs(y1 - y0) + 2); g.fillRect(x + 6, Math.min(y0, y1) - 8, 3, Math.abs(y1 - y0) + 16); y = Math.max(90, Math.min(230, y1)); }
    const red = i === 1 || i === 5, ok = seg(t, T.flipRow + 0.35 + Math.abs(i - ME) * 0.12, T.flipRow + 0.5 + Math.abs(i - ME) * 0.12);
    rr(g, 30, 236, 196, 50, 12); g.fillStyle = red ? '#FF5A4E' : '#2FD27F'; g.globalAlpha = flip * ok; g.fill(); ctext(g, red ? 'CLOSED' : 'CLOSED ✓', 128, 262, '900 26px Figtree', red ? '#fff' : '#06281A');
    g.globalAlpha = 1;
  }
  c.tx.needsUpdate = true;
}
// your machine: five reels, three rows; fifteen lines; BET 75 · WIN 25; later a trading screen, the count of songs, the win rate
const MYW = 512, MYH = 608, RX0 = 36, RW = 84, RG = 4, RY0 = 116, RH = 300, CELL = RH / 3;
const LINES15 = [[1, 1, 1, 1, 1], [0, 0, 0, 0, 0], [2, 2, 2, 2, 2], [0, 1, 2, 1, 0], [2, 1, 0, 1, 2], [0, 0, 1, 2, 2], [2, 2, 1, 0, 0], [1, 0, 0, 0, 1], [1, 2, 2, 2, 1], [0, 1, 1, 1, 0], [2, 1, 1, 1, 2], [1, 0, 1, 2, 1], [1, 2, 1, 0, 1], [0, 1, 0, 1, 0], [2, 1, 2, 1, 2]];
const LCOL = ['#FFD84A', '#FF7AB0', '#7FD3FF', '#8AF0B0', '#FFB43A', '#C79BFF', '#FF8A5A', '#5AE0D0', '#F0F05A', '#FF5AD0', '#9AD0FF', '#B0FF7A', '#FFC0A0', '#A0A0FF', '#FFE0FF'];
const RESA = [['cherry', 'bell', 'plum'], ['cherry', 'lemon', 'star'], ['bell', 'BAR', 'lemon'], ['7', 'plum', 'cherry'], ['star', 'BAR', 'bell']];   // spin A: two cherries on line 4 (0,1,..): a small pay
const WINLINE = 3;                                                                             // the line that pays: V shape through the cherries
function cellXY(r, row) { return [RX0 + r * (RW + RG) + RW / 2, RY0 + row * CELL + CELL / 2]; }
const credits = t => t < 0.35 ? 1000 : t < T.credA ? 925 : Math.round(925 + 25 * eo(seg(t, T.credA, T.credA + 0.9)));
function drawMine(t) {
  const c = SCR[ME], g = c.g, w = MYW, h = MYH; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  const mode = t < T.b7 + 0.1 ? 'slot' : t < T.counts - 0.35 ? 'trade' : t < T.maybe1 - 0.1 ? 'count' : 'slot';
  g.fillStyle = '#120E24'; g.fillRect(0, 0, w, h);
  if (mode === 'slot') {
    const songOn = Math.max(win(t, T.beat2, T.how, 0.05, 0.4), win(t, T.pays4, T.b6, 0.1, 0.4), win(t, T.maybe1 - 0.1, DUR + 1, 0.3, 0.1));
    ctext(g, '15 LINES', 110, 40, '900 30px Figtree', '#FFD27A'); ctext(g, 'BET 75', 390, 40, '900 30px Figtree', '#FFFFFF');
    rr(g, 20, 92, 472, 348, 18); g.fillStyle = '#2A2140'; g.fill();
    for (let r = 0; r < 5; r++) { const x = RX0 + r * (RW + RG), stopped = t >= T.stopA[r] && t < T.maybe1 + 0.9 + r * 0.1, again = t >= T.maybe1 + 0.9 + r * 0.1;
      g.fillStyle = '#F4EFE6'; g.fillRect(x, RY0, RW, RH);
      g.save(); g.beginPath(); g.rect(x, RY0, RW, RH); g.clip();
      if (stopped) { for (let row = 0; row < 3; row++) drawSym(g, RESA[r][row], x + RW / 2, RY0 + row * CELL + CELL / 2, 74); }
      else { const off = t * 16 + r * 0.31, base = Math.floor(off), fr = off - base; for (let k = -1; k < 4; k++) drawSym(g, REELSEQ[((base + k + r * 5) % 40 + 40) % 40], x + RW / 2, RY0 + CELL / 2 + (k - fr) * CELL, 74); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x, RY0, RW, RH); }
      g.restore(); }
    // fifteen lines across the reels, one by one
    const nL = t >= T.lines0 ? Math.min(15, Math.floor((t - T.lines0) / T.linesDt) + 1) : 0, lOn = win(t, T.lines0, T.pays4 + 0.1, 0.05, 0.3);
    if (nL > 0 && lOn > 0) { g.globalAlpha = lOn; for (let L = 0; L < nL; L++) { g.strokeStyle = LCOL[L]; g.lineWidth = 6; g.beginPath(); LINES15[L].forEach((row, r) => { const [x, y] = cellXY(r, row); const yy = y + (L % 5 - 2) * 4; r ? g.lineTo(x, yy) : g.moveTo(x - RW / 2, yy); }); const [xe, ye] = cellXY(4, LINES15[L][4]); g.lineTo(xe + RW / 2, ye + (L % 5 - 2) * 4); g.stroke(); }
      g.globalAlpha = 1; ctext(g, `${nL} × 5 = ${nL * 5}`, 256, 464, '900 34px JBM', '#FFD27A'); }
    // the paying line and the win banner
    if (songOn > 0 && t >= T.stopA[4]) {
      const fl = 0.55 + 0.45 * (Math.floor(t * 9) % 2);
      g.globalAlpha = songOn; g.strokeStyle = '#FFD84A'; g.lineWidth = 10; g.shadowColor = '#FFD84A'; g.shadowBlur = 20; g.beginPath(); LINES15[WINLINE].forEach((row, r) => { const [x, y] = cellXY(r, row); r ? g.lineTo(x, y) : g.moveTo(x - RW / 2, y); }); g.stroke(); g.shadowBlur = 0;
      for (const r of [0, 1]) { const [x, y] = cellXY(r, LINES15[WINLINE][r]); g.strokeStyle = `rgba(255,216,74,${fl})`; g.lineWidth = 6; g.strokeRect(x - RW / 2 + 3, y - CELL / 2 + 3, RW - 6, CELL - 6); }
      rr(g, 96, 446, 320, 62, 16); g.fillStyle = Math.floor(t * 8) % 2 ? '#FFD84A' : '#FFB43A'; g.fill(); ctext(g, 'WIN 25  ♪', 256, 478, '900 40px Figtree', '#1C1300'); g.globalAlpha = 1;
    } else if (!(nL > 0 && lOn > 0)) ctext(g, t < 0.35 || (t > T.maybe1 && t < T.stopA[4] + 99) ? 'GOOD LUCK!' : 'GOOD LUCK!', 256, 478, '800 30px Figtree', '#8C86B0');
    rr(g, 60, 530, 392, 58, 14); g.fillStyle = '#05030C'; g.fill(); ctext(g, 'CREDITS', 140, 559, '800 24px Figtree', '#8C86B0'); ctext(g, credits(t).toLocaleString('en-US'), 350, 560, '900 38px JBM', songOn > 0 && t < T.credA + 1 ? '#FFD84A' : '#7FF0A0');
  } else if (mode === 'trade') {
    g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h);
    ctext(g, 'YOUR TRADES', 256, 44, '900 32px Figtree', '#FFD27A');
    const six = seg(t, T.six8 - 0.1, T.six8 + 0.5);
    if (t < T.rehook - 0.1) {                                                                 // one trade closes green, with its song
      let y = 330; for (let k = 0; k < 11; k++) { const up = hash(k * 2.3 + 5) > 0.42 || k === 10, len = 18 + hash(k + 40) * 40, x = 40 + k * 40; const y1 = up ? y - len : y + len * 0.7; g.fillStyle = up ? '#2FD27F' : '#FF5A4E'; g.fillRect(x, Math.min(y, y1), 26, Math.abs(y1 - y) + 2); g.fillRect(x + 11, Math.min(y, y1) - 12, 4, Math.abs(y1 - y) + 24); y = Math.max(140, Math.min(400, y1)); }
      const ok = seg(t, T.green7 - 0.1, T.green7 + 0.2); g.globalAlpha = ok; rr(g, 66, 440, 380, 92, 20); g.fillStyle = '#2FD27F'; g.fill(); ctext(g, 'CLOSED ✓  ♪', 256, 487, '900 46px Figtree', '#06281A'); g.globalAlpha = 1;
    } else {                                                                                  // ten trades: six green, four red
      const RES = [1, 1, 0, 1, 1, 0, 1, 0, 1, 0];
      for (let k = 0; k < 10; k++) { const on = seg(t, T.rehook + k * 0.09, T.rehook + k * 0.09 + 0.12), x = 46 + (k % 5) * 88, y = 110 + Math.floor(k / 5) * 110; g.globalAlpha = on; rr(g, x, y, 72, 90, 14); g.fillStyle = RES[k] ? '#2FD27F' : '#FF5A4E'; g.fill(); ctext(g, RES[k] ? '✓' : '✗', x + 36, y + 46, '900 44px Figtree', RES[k] ? '#06281A' : '#fff'); }
      g.globalAlpha = six; ctext(g, '6 / 10', 256, 400, '900 96px JBM', '#2FD27F'); ctext(g, 'GREEN', 256, 476, '900 36px Figtree', '#FFFFFF'); g.globalAlpha = 1;
    }
  } else {                                                                                    // it counts songs, not money; then your win rate
    g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h);
    const rate = seg(t, T.rate12 - 0.35, T.rate12);
    if (rate < 1) { g.globalAlpha = 1 - rate;
      ctext(g, 'SONGS', 256, 60, '900 34px Figtree', '#FFD27A');
      const n = Math.min(6, Math.floor(seg(t, T.counts - 0.2, T.songs12 + 0.35) * 6.99));
      for (let k = 0; k < 6; k++) ctext(g, '♪', 76 + k * 72, 140, '900 64px Figtree', k < n ? '#FFD84A' : 'rgba(255,255,255,.15)');
      ctext(g, 'MONEY', 256, 250, '900 34px Figtree', '#FF8A80');
      const fall = seg(t, T.counts, T.money12 + 0.4); g.strokeStyle = '#FF5A4E'; g.lineWidth = 9; g.beginPath(); for (let k = 0; k <= 20; k++) { const x = 60 + k * 19.6, y = 300 + (k / 20) * 200 * fall + 10 * Math.sin(k * 1.7); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.globalAlpha = 1; }
    if (rate > 0) { g.globalAlpha = rate; ctext(g, 'WIN RATE', 256, 110, '900 38px Figtree', '#FFD27A'); ctext(g, '61%', 256, 230, '900 140px JBM', '#2FD27F'); ctext(g, '✓', 256, 340, '900 70px Figtree', '#2FD27F');
      ctext(g, 'money ▼', 256, 470, '900 46px Figtree', '#FF5A4E'); g.globalAlpha = 1; }
  }
  c.tx.needsUpdate = true;
}

// ───────────────────────── the big screen over the row (rises at the turn): the trade, the research, the 43 million, the euro
const SCX = 0, SCY = 4.35, SCZ = -1.35, SCW = 3.6, SCH = 3.0;
const boardG = new THREE.Group(); scene.add(boardG);
{ const b = new GB(); b.box(SCW + 0.36, SCH + 0.36, 0.22, 0x23262E, SCX, SCY, SCZ - 0.13); for (const x of [SCX - SCW / 2 + 0.4, SCX + SCW / 2 - 0.4]) b.box(0.2, SCY - SCH / 2, 0.2, 0xC9A24A, x, (SCY - SCH / 2) / 2, SCZ - 0.15); b.box(SCW + 0.6, 0.26, 0.42, 0xC9A24A, SCX, SCY + SCH / 2 + 0.24, SCZ - 0.1); boardG.add(b.mesh()); }
const BRD = canvasTex(960, 800);
const brdM = new THREE.MeshBasicMaterial({ map: BRD.tx, toneMapped: false, fog: false });
const brdScreen = new THREE.Mesh(new THREE.PlaneGeometry(SCW, SCH), brdM); brdScreen.position.set(SCX, SCY, SCZ - 0.01); boardG.add(brdScreen);
function bar(g, x, y, wmax, frac, col, label, val, u) { rr(g, x, y, wmax, 64, 14); g.fillStyle = 'rgba(255,255,255,.08)'; g.fill(); if (frac * u > 0.002) { rr(g, x, y, Math.max(28, wmax * frac * u), 64, 14); g.fillStyle = col; g.fill(); } ctext(g, label, x, y - 30, '800 32px Figtree', '#FFFFFF', 'left'); ctext(g, val, x + wmax, y - 30, '900 36px JBM', col, 'right'); }
function drawBoard(t) {
  const g = BRD.g, w = 960, h = 800; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h);
  const mode = t < T.b6 - 0.2 ? 'close' : t < T.b7 - 0.1 ? 'songs' : t < T.b9 - 0.15 ? 'trades' : t < T.b10 - 0.15 ? 'million' : t < T.b11 - 0.15 ? 'euro' : 'avg';
  if (mode === 'close') {                                                                      // a trade closes green, to the same song
    ctext(g, 'YOUR TRADE', 480, 70, '900 44px Figtree', '#FFD27A');
    let y = 420; const nC = Math.floor(4 + 10 * seg(t, T.turn + 0.2, T.song2 + 0.9)); for (let k = 0; k < nC; k++) { const up = hash(k * 1.9 + 2) > 0.4 || k >= 12, len = 26 + hash(k + 11) * 56, x = 90 + k * 56; const y1 = up ? y - len : y + len * 0.7; g.fillStyle = up ? '#2FD27F' : '#FF5A4E'; g.fillRect(x, Math.min(y, y1), 36, Math.abs(y1 - y) + 2); g.fillRect(x + 16, Math.min(y, y1) - 16, 5, Math.abs(y1 - y) + 32); y = Math.max(170, Math.min(500, y1)); }
    const ok = seg(t, T.song2 - 0.15, T.song2 + 0.2); g.globalAlpha = ok; rr(g, 190, 560, 580, 130, 28); g.fillStyle = '#2FD27F'; g.fill(); ctext(g, 'CLOSED ✓  ♪', 480, 627, '900 70px Figtree', '#06281A'); g.globalAlpha = 1;
  } else if (mode === 'songs') {                                                              // what the research counted: every spin that sings
    ctext(g, 'A 15-LINE SLOT · EVERY SPIN', 480, 64, '900 40px Figtree', '#FFD27A');
    const u = eo(seg(t, T.b6 + 0.05, T.b6 + 0.8));
    bar(g, 90, 170, 780, 14.2 / 20, '#FFD84A', '♪ real wins', '14.2%', u);
    bar(g, 90, 330, 780, 18.4 / 20, '#FF5A4E', '♪ losses that sing', '18.4%', eo(seg(t, T.songs6 + 0.12, T.songs6 + 0.8)));
    const v = seg(t, T.play6 - 0.1, T.play6 + 0.3); g.globalAlpha = v; ctext(g, 'most of the songs:', 480, 500, '800 44px Figtree', '#FFFFFF'); ctext(g, 'losses', 480, 580, '900 96px Figtree', '#FF5A4E');
    ctext(g, 'all outcomes, 15 lines · Dixon et al., Addiction 2010', 480, 720, '600 26px Inter', 'rgba(255,255,255,.62)'); g.globalAlpha = 1;
  } else if (mode === 'trades') {                                                             // ten trades close: six green, four red
    ctext(g, 'YOUR LAST 10 TRADES', 480, 64, '900 42px Figtree', '#FFD27A');
    const RES = [1, 1, 0, 1, 1, 0, 1, 0, 1, 0];
    for (let k = 0; k < 10; k++) { const on = seg(t, T.b7 + 0.3 + k * 0.22, T.b7 + 0.42 + k * 0.22), x = 90 + (k % 5) * 160, y = 140 + Math.floor(k / 5) * 190; g.globalAlpha = on; rr(g, x, y, 130, 160, 22); g.fillStyle = RES[k] ? '#2FD27F' : '#FF5A4E'; g.fill(); ctext(g, RES[k] ? '✓' : '✗', x + 65, y + 66, '900 72px Figtree', RES[k] ? '#06281A' : '#fff'); if (RES[k]) ctext(g, '♪', x + 65, y + 128, '900 36px Figtree', '#06281A'); }
  } else if (mode === 'million') {                                                            // forty-three million real trades
    ctext(g, 'REAL TRADES', 480, 80, '900 46px Figtree', '#FFD27A');
    const n = Math.round(43000000 * eo(seg(t, T.b9 + 0.1, T.real9 + 0.2)));
    ctext(g, n.toLocaleString('en-US'), 480, 300, '900 128px JBM', '#FFFFFF');
    ctext(g, 'currency trades · Mar 2014 – Mar 2015', 480, 440, '700 36px Figtree', 'rgba(255,255,255,.8)');
    const s = seg(t, T.isnt9 - 0.15, T.isnt9 + 0.2); g.globalAlpha = s; rr(g, 230, 540, 500, 110, 24); g.fillStyle = '#FF5A4E'; g.fill(); ctext(g, 'proof?  ✗', 480, 597, '900 64px Figtree', '#FFFFFF'); g.globalAlpha = 1;
    ctext(g, 'DailyFX Research, 2015', 480, 730, '600 26px Inter', 'rgba(255,255,255,.62)');
  } else if (mode === 'euro') {                                                               // EUR/USD: 61% closed green, traders still lost
    ctext(g, 'EUR / USD', 480, 72, '900 50px JBM', '#FFD27A');
    const u = eo(seg(t, T.six10 - 0.1, T.green10 + 0.2)); ctext(g, Math.round(61 * u) + '%', 330, 270, '900 170px JBM', '#2FD27F'); ctext(g, 'closed', 720, 230, '800 44px Figtree', '#FFFFFF'); ctext(g, 'green', 720, 290, '900 54px Figtree', '#2FD27F');
    const L = seg(t, T.traders10 - 0.1, T.lost10 + 0.5);
    g.globalAlpha = L; g.strokeStyle = '#FF5A4E'; g.lineWidth = 12; g.lineJoin = 'round'; g.beginPath(); for (let k = 0; k <= 24; k++) { const x = 110 + k * 30, y = 450 + k * 6.2 + (k % 2 ? -26 : 14) * (k < 24 ? 1 : 0); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    ctext(g, 'traders still lost', 480, 700, '900 64px Figtree', '#FF5A4E'); g.globalAlpha = 1;
  } else {                                                                                    // the average win against the average loss
    ctext(g, 'EUR / USD · AVERAGE TRADE', 480, 64, '900 40px Figtree', '#FFD27A');
    bar(g, 90, 220, 780, 48 / 90, '#2FD27F', 'average win', '+48 pips', eo(seg(t, T.f48 - 0.15, T.f48 + 0.4)));
    bar(g, 90, 400, 780, 83 / 90, '#FF5A4E', 'average loss', '−83 pips', eo(seg(t, T.e83 - 0.15, T.e83 + 0.4)));
    const v = seg(t, T.e83 + 0.5, T.e83 + 0.8); g.globalAlpha = v; ctext(g, 'to break even: 63 in 100', 480, 590, '900 54px Figtree', '#FFFFFF'); g.globalAlpha = 1;
    ctext(g, 'DailyFX Research, 43 million FX trades', 480, 730, '600 26px Inter', 'rgba(255,255,255,.62)');
  }
  BRD.tx.needsUpdate = true;
}

// ───────────────────────── the carpet fills with tiles: real trades, six in ten green
const TILE = []; { const tr = rng(8406); for (let x = -15.75; x <= 15.8; x += 0.75) for (let z = 1.75; z <= 14.6; z += 0.75) { TILE.push({ x, z, g: tr() < 0.61, d: Math.hypot(x, z - 0.5) }); } }
const tiles = new THREE.InstancedMesh(new THREE.BoxGeometry(0.6, 0.05, 0.6), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), TILE.length);
{ const c = new THREE.Color(); TILE.forEach((p, i) => tiles.setColorAt(i, c.set(p.g ? 0x2FD27F : 0xFF5A4E))); } tiles.frustumCulled = false; scene.add(tiles);
const DMAX = Math.max(...TILE.map(p => p.d));

// ───────────────────────── the balance: the average win against the average loss (rises in front of the row)
const BAL = [0, 4.4], BS = 0.38;
const bal = balance(BS); bal.position.set(BAL[0], -4, BAL[1]); scene.add(bal);
const wGreen = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), new THREE.MeshLambertMaterial({ color: 0x2FD27F, emissive: 0x0E5A30, emissiveIntensity: 0.5 }));
const wRed = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), new THREE.MeshLambertMaterial({ color: 0xFF5A4E, emissive: 0x7A1A14, emissiveIntensity: 0.5 }));
wGreen.position.set(0, -2.75 * BS + 0.13 * BS + 0.15, 0); wRed.position.set(0, -2.75 * BS + 0.13 * BS + 0.25, 0); wGreen.castShadow = wRed.castShadow = true;
bal.userData.pans[0].add(wGreen); bal.userData.pans[1].add(wRed);

// ───────────────────────── people: players at the machines, onlookers at the other tables, people passing
function figure(o = {}) {
  const g = new THREE.Group(), top = o.robe;
  const body = person({ robe: top, skin: o.skin, short: o.short, hair: o.hair, shirt: o.shirt, tie: o.tie, s: o.s ?? 1.0 }); g.add(body);
  const arm = new THREE.Group(); { const b = new GB(); b.cyl(0.07, 0.08, 0.52, 6, top, 0, -0.26, 0); b.ball(0.085, 0, o.skin, 0, -0.52, 0); arm.add(b.mesh()); }
  arm.position.set(0.1, 1.18, o.left ? -0.27 : 0.27); arm.rotation.z = 0.15; g.add(arm);
  g.userData = { arm, body }; scene.add(g); return g;
}
const faceTo = (dx, dz) => Math.atan2(-dz, dx);
const HAIRS = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0x8A3A22];
const PLM = [0, 1, 2, 5, 6];                                                                  // machines with a player (4 stays free)
const PLC = [[0x3B6FB8, SKIN[2], 0x2A1E16], [0x2FA39A, SKIN[0], 0x1C1C22], [0x7A4FA0, SKIN[3], 0x9A9FA6], [0xD9664A, SKIN[2], 0x4A3222], [0x23315E, SKIN[4], 0x6B4A2E]];
const players = PLM.map((mi, k) => { const [top, skin, hair] = PLC[k]; const g = figure({ robe: top, skin, short: hair, s: 0.97 + (k % 3) * 0.03, left: true }); g.position.set(MX(mi), 0, 0.62); g.rotation.y = faceTo(0, -1); g.userData.mi = mi; g.userData.ph = k * 1.37; return g; });
// you: amber top, a ring at your feet; your arms go up for six green trades in ten
const YOU0 = [MX(ME), 0.66];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const youG = figure({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, s: 1.0, left: true }); youG.userData.body.material = YOU_MAT; youG.position.set(YOU0[0], 0, YOU0[1]); youG.rotation.y = faceTo(0, -1);
const youUp = (() => { const au = armsUp(0xF7A600, SKIN[3]); const m = au.isMesh ? au : new THREE.Mesh(au, YOU_MAT); m.material = YOU_MAT; m.visible = true; return m; })(); youUp.scale.setScalar(0.0001); youG.add(youUp);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.72, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false })); scene.add(youRing);
// onlookers round the other tables and along the side slots; three people walk past the row
const CG = crowdGeos(); const LOOK = [];
{ const lr = rng(8405); for (const [cx, cz] of TABLES2) for (let k = 0; k < 6; k++) { const side = k < 3 ? 1 : -1, x = cx - 1.0 + (k % 3) * 1.1, z = cz + side * 1.25; LOOK.push({ x, z, f: faceTo(0, -side), top: [0x3B6FB8, 0xC8423A, 0x2FA39A, 0x7A4FA0, 0xE8E2D0, 0x23315E][k], skin: SKIN[Math.floor(lr() * 5)], hair: HAIRS[Math.floor(lr() * 6)], ph: lr() * 6 }); }
  for (const [x, z, f] of [[-15.4, -8, faceTo(-1, 0)], [-15.4, -6.7, faceTo(-1, 0)], [15.4, -9.2, faceTo(1, 0)], [15.4, 8.2, faceTo(1, 0)], [-15.4, 9.5, faceTo(-1, 0)], [15.4, -4.5, faceTo(1, 0)]]) LOOK.push({ x, z, f, top: [0xE0A23A, 0x4C9A62, 0xD94F70][LOOK.length % 3], skin: SKIN[Math.floor(lr() * 5)], hair: HAIRS[Math.floor(lr() * 6)], ph: lr() * 6 });
  for (const [x, z] of [[-5.6, 1.6], [5.4, 1.9], [-4.9, -2.2], [6.2, -1.6]]) LOOK.push({ x, z, f: Math.atan2(-(0 - z), 0 - x), top: [0x9A9FA6, 0x3B6FB8, 0xE8E2D0, 0x4C9A62][LOOK.length % 4], skin: SKIN[Math.floor(lr() * 5)], hair: HAIRS[Math.floor(lr() * 6)], ph: lr() * 6 }); }
const WALK = [{ x0: -7.5, x1: 7.5, z: 2.6, t0: -8.6, sp: 1.1, top: 0xC8423A }, { x0: 8, x1: -8, z: 3.1, t0: -2, sp: 1.0, top: 0x2FA39A }, { x0: -8, x1: 8, z: 2.6, t0: 14, sp: 1.15, top: 0x3B6FB8 }];
const NW = WALK.length;
const lkB = new THREE.InstancedMesh(CG.body, new THREE.MeshLambertMaterial({ vertexColors: true }), LOOK.length + NW), lkH = new THREE.InstancedMesh(CG.head, new THREE.MeshLambertMaterial({ vertexColors: true }), LOOK.length + NW), lkR = new THREE.InstancedMesh(CG.hair, new THREE.MeshLambertMaterial({ vertexColors: true }), LOOK.length + NW);
{ const c = new THREE.Color(); LOOK.forEach((p, i) => { lkB.setColorAt(i, c.set(p.top)); lkH.setColorAt(i, c.set(p.skin)); lkR.setColorAt(i, c.set(p.hair)); }); WALK.forEach((p, k) => { const i = LOOK.length + k; lkB.setColorAt(i, c.set(p.top)); lkH.setColorAt(i, c.set(SKIN[k + 1])); lkR.setColorAt(i, c.set(HAIRS[k])); }); }
for (const m of [lkB, lkH, lkR]) { m.frustumCulled = false; m.castShadow = true; scene.add(m); }
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _p4 = new THREE.Vector3(), _s4 = new THREE.Vector3(), _ax = new THREE.Vector3(0, 1, 0);
function walkerPos(p, t) { const len = Math.abs(p.x1 - p.x0), u = (t - p.t0) * p.sp, k = ((u % (2 * len)) + 2 * len) % (2 * len), fwd = k < len, x = fwd ? lerp(p.x0, p.x1, k / len) : lerp(p.x1, p.x0, (k - len) / len); return [x, p.z, fwd ? Math.sign(p.x1 - p.x0) : -Math.sign(p.x1 - p.x0)]; }
function updateLookers(t) {
  LOOK.forEach((p, i) => { const bob = 0.015 * Math.sin(t * 1.7 + p.ph); _q4.setFromAxisAngle(_ax, p.f + 0.15 * Math.sin(t * 0.5 + p.ph)); _s4.setScalar(1);
    _p4.set(p.x, 0, p.z); _m4.compose(_p4, _q4, _s4); lkB.setMatrixAt(i, _m4); _p4.set(p.x, 1.43 + bob, p.z); _m4.compose(_p4, _q4, _s4); lkH.setMatrixAt(i, _m4); lkR.setMatrixAt(i, _m4); });
  WALK.forEach((p, k) => { const i = LOOK.length + k, [x, z, dir] = walkerPos(p, t), tl = seg(t, T.b11 - 0.6, T.b11) * (1 - seg(t, T.b12, T.b12 + 0.5)), vis = 1 - tl; _q4.setFromAxisAngle(_ax, faceTo(dir, 0)); _s4.setScalar(Math.max(0.0001, vis));
    const bob = 0.03 * Math.abs(Math.sin(t * 7 + k)); _p4.set(x, bob, z); _m4.compose(_p4, _q4, _s4); lkB.setMatrixAt(i, _m4); _p4.set(x, 1.43 + bob, z); _m4.compose(_p4, _q4, _s4); lkH.setMatrixAt(i, _m4); lkR.setMatrixAt(i, _m4); });
  for (const m of [lkB, lkH, lkR]) m.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── notes and light: the song you can see
const NOTE_TX = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.font = '900 104px Figtree'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10; g.strokeStyle = 'rgba(60,30,0,.75)'; g.strokeText('♪', 64, 70); g.fillStyle = '#FFD84A'; g.fillText('♪', 64, 70); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; })();
const SONGS = [[T.beat2 - 0.05, T.how + 0.2], [T.pays4 + 0.05, T.b6 - 0.1], [T.green7 - 0.15, T.rehook + 0.2], [T.counts - 0.2, T.money12 + 0.2], [T.maybe1 + 0.2, DUR + 1]];
const songAmt = t => Math.max(...SONGS.map(([a, b]) => win(t, a, b, 0.12, 0.4)));
const notes = Array.from({ length: 10 }, (_, k) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: NOTE_TX, transparent: true, depthWrite: false, opacity: 0 })); sp.scale.setScalar(0.32); scene.add(sp); return sp; });
const burst = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(255,224,120,0.95)', 'rgba(255,224,120,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); burst.position.set(MX(ME), 2.5, -0.2); scene.add(burst);
const scrGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(255,210,90,0.8)', 'rgba(255,210,90,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); scrGlow.position.set(MX(ME), SCRY, SCRZ + 0.05); scrGlow.scale.set(1.9, 2.1, 1); scene.add(scrGlow);
function updateNotes(t) {
  const amt = songAmt(t);
  notes.forEach((n, k) => { const per = 1.5, ph = k / notes.length, u = ((t / per + ph) % 1 + 1) % 1, side = (hash(k * 5.3) - 0.5) * 1.0;
    n.position.set(MX(ME) + side + 0.12 * Math.sin(t * 3 + k), 2.2 + u * 1.5, -0.1 + 0.25 * Math.cos(k)); n.material.opacity = amt * Math.sin(Math.PI * u) * 0.95; n.scale.setScalar(0.26 + 0.12 * Math.sin(Math.PI * u)); });
}
function updateBulbs(t) {
  const c = new THREE.Color(), amt = songAmt(t), step = Math.floor(t * 9);
  BULB.forEach(([i, k], j) => { let on;
    if (i === ME && amt > 0.05) { const rb = (k + step) % 3; c.setHex([0xFFD84A, 0xFF5AD0, 0x7FD3FF][rb]).multiplyScalar(0.5 + 0.7 * amt * ((step + k) % 2 ? 1 : 0.55)); }
    else { const st = i === ME ? null : spinState(i, t); on = (k + step + i * 2) % 3 === 0; if (st && st.flash) on = (step + k) % 2 === 0; c.setHex(on ? 0xFFF0B0 : 0x6A5A3A); }
    bulbs.setColorAt(j, c); });
  bulbs.instanceColor.needsUpdate = true;
}

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame)
const SCREEN = (d = 2.7, az = 26, el = 8, dn = 1) => ({ tg: [MX(ME), SCRY, SCRZ], d, az, el, dn });                  // your screen, from the front right
const BOARD = (d = 11.4, az = 0, el = 7, dn = 1.5) => ({ tg: [SCX, SCY, SCZ], d, az, el, dn });                           // the big screen over the row
const CAM = [
  { t: 0, tg: [0.3, 1.2, 0.1], d: 12.2, az: 30, el: 22, dn: 6 },                                // frame 0: the hall under the glass, the row, you at the middle machine
  { t: 1.3, tg: [0.1, 1.3, 0.1], d: 9.0, az: 26, el: 18, dn: 5, mv: 1 },
  { t: T.beat2 + 0.75, tg: [MX(ME), 1.6, -0.1], d: 4.7, az: 34, el: 11, dn: 4, mv: 4 },          // beat 2: WIN 25, the lights, the notes
  { t: T.lost1 - 0.25, tg: [MX(ME), 1.55, -0.15], d: 4.2, az: 32, el: 10, dn: 4 },
  { t: T.lost1 + 0.55, ...SCREEN(3.1, 30, 6, 2), mv: 4 },                                          // "you just lost": the credits
  { t: T.turn + 0.05, ...SCREEN(3.3, 28, 6, 2) },
  { t: T.song2 + 0.45, ...BOARD(11.8, 4, 6, 3.5), mv: 4 },                                         // the turn: the big screen rises, a trade closes green
  { t: T.how - 0.1, ...BOARD(11.2, 2, 6, 3) },
  { t: T.fifteen + 0.15, ...SCREEN(2.6, 29, 5, 1), mv: 4 },                                        // "here's how": fifteen lines
  { t: T.third + 0.3, ...SCREEN(2.45, 26, 5, 1) },
  { t: T.lost5 + 0.25, tg: [MX(ME) + 0.1, 1.3, 0.25], d: 4.7, az: 34, el: 14, dn: 4, mv: 4 },    // "you lost the rest", and it still sings
  { t: T.sings5 + 0.3, tg: [MX(ME) + 0.1, 1.4, 0.25], d: 4.4, az: 30, el: 13, dn: 4 },
  { t: T.most6 + 0.55, ...BOARD(11.6, -4, 6, 3), mv: 4 },                                          // the research: most songs are for losses
  { t: T.b7 - 0.2, ...BOARD(11.2, -3, 6, 3) },
  { t: T.green7 + 0.3, tg: [0, 1.4, -0.2], d: 9.8, az: -32, el: 24, dn: 5, mv: 4 },                // every screen in the row turns into a trade
  { t: T.rehook + 0.1, tg: [0, 1.4, -0.2], d: 9.2, az: -28, el: 22, dn: 5 },
  { t: T.six8 + 0.45, tg: [MX(ME), 1.75, 0.3], d: 6.3, az: -24, el: 12, dn: 7, mv: 4 },             // rehook: six green in ten, your arms go up
  { t: T.good8 + 0.2, tg: [MX(ME), 1.8, 0.3], d: 5.9, az: -20, el: 12, dn: 7 },
  { t: T.million9 + 0.35, tg: [0, 0.8, 3.6], d: 11.2, az: 4, el: 29, dn: 7, mv: 4 },               // forty-three million real trades: the carpet fills with tiles
  { t: T.isnt9 + 0.1, tg: [0, 0.8, 3.4], d: 11.8, az: 2, el: 28, dn: 7 },
  { t: T.euro + 0.35, ...BOARD(11.6, 3, 7, 3), mv: 4 },                                             // EUR/USD: 61% green, traders still lost
  { t: T.lost10 + 0.3, ...BOARD(11.2, 2, 7, 3) },
  { t: T.win11 + 0.25, tg: [BAL[0], 2.05, BAL[1]], d: 8.2, az: 6, el: 8, dn: 2, mv: 4 },            // the balance: 48 against 83
  { t: T.e83 + 0.9, tg: [BAL[0], 2.0, BAL[1]], d: 7.6, az: 4, el: 8, dn: 2 },
  { t: T.counts + 0.25, ...SCREEN(2.7, 24, 6, 1), mv: 4 },                                          // it counts songs, not money; your win rate
  { t: T.rate12 + 0.3, ...SCREEN(2.5, 20, 6, 1) },
  { t: T.maybe1 + 1.3, tg: [MX(ME), 1.3, 0.6], d: 8.4, az: 22, el: 15, dn: 9, mv: 1 },             // golden, then sunset: you step back from the machine
  { t: DUR + 0.4, tg: [MX(ME), 1.3, 0.8], d: 10.2, az: 20, el: 16, dn: 9.5, mv: 1 },
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u); else if (b.mv === 4) u = u * u * (3 - 2 * u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const d = lerp(a.d, b.d, u), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.005 * d, Math.sin(t * 1.3 + 1) * 0.004 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.min(HH - 0.6, Math.max(tg[1] + d * Math.sin(el) + wob[1], 0.6)), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, chips, labels, the last card)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
{ const st = document.createElement('style'); st.textContent = `
.tag.gr{color:#06281A;background:#3BE08E;border-color:#3BE08E;}
.tag.rd{color:#fff;background:#E8392E;border-color:#E8392E;}
.tag.big{font:800 34px/1 'Figtree',sans-serif;letter-spacing:.02em;text-transform:none;padding:14px 22px 13px;border-radius:18px;}
.tag.big b{font:900 44px/1 'JBM',monospace;color:#1C1300;margin:0 6px 0 0;vertical-align:-4px;}
.tag.gr.big b{color:#06281A;margin:0 0 0 8px;} .tag.rd.big b{color:#fff;margin:0 0 0 8px;} #ui .tag.rd.big b:first-child{margin:0 8px 0 0;}
.tag.gd{color:#1C1300;background:#FFD84A;border-color:#FFD84A;}
.tag.gd.big b{color:#1C1300;margin:0 0 0 8px;}
`; document.head.appendChild(st); }
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
const YMIN = SH ? 700 : 560;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 150) / 780) * 780 + 150, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));
const chunks = [];
{
  let clause = []; let si = 0;
  const flush = () => { const n = clause.length; if (!n) return; const k = Math.ceil(n / 3); let i = 0; for (let c = 0; c < k; c++) { const size = Math.ceil((n - i) / (k - c)); chunks.push({ ws: clause.slice(i, i + size) }); i += size; } clause = []; };
  for (const w of TIM.words) { if (w.si !== si) { flush(); si = w.si; } clause.push(w); if (/[.,?!:][”"]?$/.test(w.t)) flush(); }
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
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', 'the same song · when you trade');
const youTag = mk('tag am', 'you'), winTag = mk('tag gd big', 'WIN <b>25</b> ♪'), lostTag = mk('tag rd big', '<b>−50</b>bet 75 · back 25');
const betTag = mk('tag am big', 'bet <b>75</b>'), backTag = mk('tag gd big', 'back <b>25</b>'), restTag = mk('tag rd big', '<b>−50</b>the rest'), singTag = mk('tag gd big', 'still <b>♪</b>');
const proudTag = mk('tag gr big', 'you <b>6/10</b>'), g48 = mk('tag gr big', 'win <b>+48</b>'), r83 = mk('tag rd big', '<b>−83</b>loss'), songsTag = mk('tag gd big', 'counted <b>♪</b>'), moneyTag = mk('tag rd big', '<b>▼</b>money');
const rehookChip = mk('chip am', 'six in ten · proof?');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Slot: Dixon et al., Addiction 2010 (15 lines: 18.4% of spins lose with a song, 14.2% win).\nTrades: DailyFX Research 2015, 43M FX trades (EUR/USD 61% green, +48/−83 pips). Not advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.7, 0.01, 0.3), 1);
  putW(youTag, proj(YOU0[0], 2.12, YOU0[1]), Math.max(win(t, -1, T.beat2 + 0.2, 0.01, 0.2), win(t, T.maybe1 + 0.6, DUR + 1, 0.3, 0.1)), 1);
  putW(winTag, proj(MX(ME), 2.25, -0.2), win(t, T.beat2 + 0.05, T.lost1 + 0.1, 0.12, 0.2), pop(t, T.beat2 + 0.05), 600, 1300);
  putW(lostTag, proj(MX(ME), 0.62, -0.1), win(t, T.lost1 - 0.05, T.turn + 0.3, 0.12, 0.25), pop(t, T.lost1 - 0.05), 600, 1400);
  put(chipA, W / 2, 472, win(t, T.song2 - 0.1, T.how, 0.2, 0.2), pop(t, T.song2 - 0.1));
  { const p = proj(MX(ME) - 0.2, SCRY + 0.62, SCRZ); putW(betTag, [p[0] - 120, p[1], p[2]], win(t, T.bet4 - 0.05, T.b5 + 0.2, 0.15, 0.2), pop(t, T.bet4 - 0.05), 600, 1300); }
  { const p = proj(MX(ME) + 0.2, SCRY + 0.62, SCRZ); putW(backTag, [p[0] + 120, p[1], p[2]], win(t, T.pays4 + 0.05, T.b5 + 0.2, 0.15, 0.2), pop(t, T.pays4 + 0.05), 600, 1300); }
  putW(restTag, proj(MX(ME) - 0.15, 0.7, 0.1), win(t, T.lost5 - 0.05, T.b6 - 0.15, 0.15, 0.2), pop(t, T.lost5 - 0.05), 600, 1450);
  putW(singTag, proj(MX(ME) + 0.1, 2.75, -0.2), win(t, T.sings5 - 0.1, T.b6 - 0.15, 0.15, 0.2), pop(t, T.sings5 - 0.1), 600, 1300);
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.fifteen - 0.1, T.b5 - 0.1, '15 lines · 5 credits each'], [T.most6 - 0.1, T.b7 - 0.2, 'every spin that sings'], [T.trading7 - 0.1, T.rehook - 0.15, 'the song · a green close'], [T.f43 - 0.1, T.isnt9 - 0.25, 'currency trades · 2014–15'], [T.euro - 0.1, T.b11 - 0.15, 'EUR/USD · every trade'], [T.win11 - 0.1, T.e83 + 0.35, 'average per trade']]) { const oo = win(t, a, b, 0.2, 0.2); if (oo > co) { co = oo; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  put(rehookChip, W / 2, 412, win(t, T.six8 - 0.1, T.b9 - 0.1, 0.18, 0.2), pop(t, T.six8 - 0.1));
  putW(proudTag, proj(YOU0[0], 2.55, YOU0[1]), win(t, T.six8 + 0.1, T.b9 - 0.1, 0.18, 0.2), pop(t, T.six8 + 0.1), 600, 1300);
  { const pl = new THREE.Vector3(), pr = new THREE.Vector3(); wGreen.getWorldPosition(pl); wRed.getWorldPosition(pr);
    putW(g48, proj(pl.x, pl.y + 0.55, pl.z), win(t, T.f48 - 0.1, T.b12 - 0.1, 0.15, 0.2), pop(t, T.f48 - 0.1), 600, 1400);
    putW(r83, proj(pr.x, pr.y + 0.65, pr.z), win(t, T.e83 - 0.1, T.b12 - 0.1, 0.15, 0.2), pop(t, T.e83 - 0.1), 600, 1400); }
  putW(songsTag, proj(MX(ME) - 0.25, SCRY + 0.65, SCRZ), win(t, T.counts - 0.05, T.so12 - 0.05, 0.15, 0.2), pop(t, T.counts - 0.05), 600, 1300);
  putW(moneyTag, proj(MX(ME) + 0.25, SCRY - 0.6, SCRZ), win(t, T.money12 - 0.1, T.maybe1 - 0.2, 0.15, 0.2), pop(t, T.money12 - 0.1), 600, 1450);
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 940, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), glow = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]); paneM.color.setRGB(...s.win);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  setCamera(t);
  for (let i = 0; i < NM; i++) if (i !== ME) drawOther(i, t);
  drawMine(t); drawBoard(t);
  { const up = back(seg(t, T.turn - 0.05, T.turn + 0.7)) * (1 - eio(seg(t, T.b12 - 0.2, T.b12 + 0.9))); boardG.visible = up > 0.001; boardG.position.y = -(1 - up) * 7.2; }
  // the balance rises for the average win and loss, tips to the loss, then sinks
  { const up = back(seg(t, T.b11 - 0.45, T.b11 + 0.35)) * (1 - eio(seg(t, T.b12 - 0.3, T.b12 + 0.3))); bal.visible = up > 0.001; bal.position.y = -(1 - up) * 4.2;
    const ang = -0.06 * seg(t, T.f48 - 0.1, T.f48 + 0.3) + 0.3 * back(seg(t, T.tip, T.tip + 0.7)); bal.userData.beam.rotation.z = -ang; bal.userData.pans.forEach(p => p.rotation.z = ang);
    wGreen.scale.setScalar(Math.max(0.0001, eo(seg(t, T.f48 - 0.2, T.f48 + 0.15)))); wRed.scale.setScalar(Math.max(0.0001, eo(seg(t, T.e83 - 0.2, T.e83 + 0.15)))); }
  // the tiles: a wave out from the row
  { const on = 1 - seg(t, T.b11 - 0.3, T.b11 + 0.4); TILE.forEach((p, i) => { const a = c01((t - T.tiles0 - (p.d / DMAX) * 1.4) / 0.3) * on; _p4.set(p.x, 0.03 + 0.04 * a, p.z); _s4.set(Math.max(0.0001, a), 1, Math.max(0.0001, a)); _m4.compose(_p4, _q4.identity(), _s4); tiles.setMatrixAt(i, _m4); }); tiles.instanceMatrix.needsUpdate = true; }
  // players press their buttons now and then; the levers bounce
  players.forEach((p, k) => { const st = spinState(p.userData.mi, t), press = st.f < 0.12 ? Math.sin(Math.PI * st.f / 0.12) : 0; p.userData.arm.rotation.z = 0.15 + 1.05 * press + 0.05 * Math.sin(t * 1.3 + p.userData.ph); p.position.y = 0.015 * Math.abs(Math.sin(t * 2 + p.userData.ph)); });
  levers.forEach((l, i) => { const st = i === ME ? null : spinState(i, t); l.rotation.x = st && st.f < 0.15 ? 0.6 * Math.sin(Math.PI * st.f / 0.15) : 0; });
  // you: pressing SPIN on frame 0, arms up for six in ten, stepping back at the end
  const press = Math.max(win(t, -1, 0.35, 0.01, 0.25), 0), proud = win(t, T.six8 - 0.05, T.b9 - 0.2, 0.25, 0.3), leave = eio(seg(t, T.leave, T.leave + 1.8));
  youG.position.set(YOU0[0] + 0.35 * leave, 0.02 * Math.abs(Math.sin(t * 2.2)) * (1 - press) + 0.05 * proud * Math.abs(Math.sin(t * 6)), YOU0[1] + 1.0 * leave);
  youG.rotation.y = lerp(faceTo(0, -1), faceTo(0.5, 1), seg(leave, 0.15, 0.85));
  youG.userData.arm.rotation.z = 0.15 + 1.15 * press + 0.08 * Math.sin(t * 1.1); youG.userData.arm.scale.setScalar(Math.max(0.0001, 1 - proud));
  youUp.scale.setScalar(Math.max(0.0001, proud));
  YOU_MAT.emissiveIntensity = 0.12 + 0.4 * glow;
  youRing.position.set(youG.position.x, 0.03, youG.position.z); youRing.scale.setScalar(1.1 + 0.07 * Math.sin(t * 5));
  updateLookers(t); updateNotes(t); updateBulbs(t);
  const amt = songAmt(t); burst.material.opacity = 0.85 * win(t, T.beat2 - 0.05, T.beat2 + 0.6, 0.05, 0.4) + 0.4 * amt * (0.5 + 0.5 * Math.sin(t * 14)); burst.scale.setScalar(2.2 + 1.6 * win(t, T.beat2, T.beat2 + 0.6, 0.1, 0.4));
  scrGlow.material.opacity = 0.35 * amt;
  chGlow.forEach(g => g.material.opacity = 0.35 + 0.45 * glow); LAMP_M.color.setRGB(1, 0.92, 0.75 - 0.1 * glow); warm.intensity = 30 * glow;
  brdM.color.setScalar(1 - 0.12 * glow);
  dome.position.copy(camera.position);
  const S2 = Math.min(26, Math.max(9, camD * 0.95));
  sun.target.position.set(0.5, 0, 1.0); sun.position.set(0.5 + sd[0] * 160, sd[1] * 160, 1.0 + sd[2] * 160);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[-4.6, 4.6, -0.95, 0.05, 0, 2.7, 'slot row'], [-HX - 1, HX + 1, HZ0 - 1, HZ0 + 0.4, 0, HH + 1, 'back wall'], [-HX - 1, HX + 1, HZ1 - 0.4, HZ1 + 1, 0, HH + 1, 'front wall'], [-HX - 1, -HX + 1.8, HZ0, HZ1, 0, HH + 1, 'left wall'], [HX - 1.8, HX + 1, HZ0, HZ1, 0, HH + 1, 'right wall'], [-HX, HX, HZ0, HZ1, HH - 0.5, HH + 1, 'roof']];
  for (const p of [...PLM.map(mi => [MX(mi), 0.62]), [YOU0[0], YOU0[1]]]) boxes.push([p[0] - 0.4, p[0] + 0.4, p[1] - 0.4, p[1] + 0.4, 0, 1.95, 'person']);
  for (const [cx, cz] of CHAND) boxes.push([cx - 1.4, cx + 1.4, cz - 1.4, cz + 1.4, 7.8, HH, 'chandelier']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    const bx = [...boxes]; if (t > T.turn && t < T.b12 + 0.9) bx.push([SCX - SCW / 2 - 0.3, SCX + SCW / 2 + 0.3, SCZ - 0.5, SCZ + 0.2, 0, SCY + SCH / 2 + 0.5, 'board']);
    if (t > T.b11 - 0.45 && t < T.b12 + 0.3) bx.push([BAL[0] - 1.6, BAL[0] + 1.6, BAL[1] - 0.7, BAL[1] + 0.7, 0, 2.7, 'balance']);
    for (const [x0, x1, z0, z1, y0, y1, nm] of bx) if (c.x > x0 - 0.2 && c.x < x1 + 0.2 && c.z > z0 - 0.2 && c.z < z1 + 0.2 && c.y > y0 - 0.2 && c.y < y1 + 0.2) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', stops: T.stopA.map(r3), lines: Array.from({ length: 15 }, (_, k) => r3(T.lines0 + k * T.linesDt)), songs: SONGS.map(([a, b]) => [r3(a), r3(b)]),
  flips: Array.from({ length: NM }, (_, i) => r3(T.flipRow + Math.abs(i - ME) * 0.09)), trades: Array.from({ length: 10 }, (_, k) => r3(T.b7 + 0.3 + k * 0.22)), tiles: r3(T.tiles0), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '900 72px Figtree', '900 58px Figtree', '900 46px Figtree', '900 40px Figtree', '900 34px Figtree', '900 30px Figtree', '800 44px Figtree', '800 32px Figtree', '800 30px Figtree', '800 24px Figtree', '800 22px Figtree', '800 20px Figtree', '700 36px Figtree', '900 170px JBM', '900 140px JBM', '900 128px JBM', '900 96px JBM', '900 84px JBM', '900 50px JBM', '900 44px JBM', '900 38px JBM', '900 36px JBM', '900 34px JBM', '800 34px JBM', '800 30px JBM', '700 22px Inter', '700 21px Inter', '700 24px Inter', '600 26px Inter', '500 18px Inter', '500 19px Inter', '900 80px Fraunces', '900 74px Fraunces', '900 70px Fraunces', '700 38px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
