// Harder to Win (episode 94, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a sunny street corner. On the left a café whose terrace is full of small traders at laptops, under a big
// MARKET screen on its wall; on the right a corner store, CORNER STORE, with a lottery drum on a little stage, a queue out of the door and a
// JACKPOT billboard on its roof. You trade at the middle table. Frame 0: the billboard's digits are rolling up to the record, people are
// running to the queue. At 1.5 s (beat 2) it lands on $2.04 BILLION, confetti bursts and a second wave of buyers runs in. "Harder, on
// purpose": ten more balls drop into the drum. The turn: on "less" you shut your laptop and walk over to the back of the queue. The odds
// tile (175 -> 292 million), the billboard rolls over and over from $20 million to $1.1 billion, two stacks of tickets (eighteen times
// taller, same odds). Taiwan: the board's bar for small investors' stocks drops; the other traders leave the café too. Rehook: the camera
// rises to the big funds' tower behind the café; its bar does not move. A dream cloud rises over the café and one over the billboard: the
// same dream; the lottery's grows, the café's floats into it. Close on you in the queue: a ticket nobody reads the odds on; your phone's
// chart turns into a ticket. Sunset over the queue for the last line and the card.
import * as THREE from 'three';
import { SKIN, rng, GB, person, lamp, bushTree, bunting, tower, car } from './kit.js';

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
const R = rng(20261225);
const OPEN = Object.assign({ words: 'record', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null;
const SH0 = BAN ? 160 : 0; let SH = SH0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  biggest: wt(1, 'biggest') - 0.08, jackpot1: wt(1, 'jackpot') - 0.08, ever: wt(1, 'ever') - 0.08, made: wt(1, 'made') - 0.08, harder: wt(1, 'harder,') - 0.08, purpose: wt(1, 'purpose.') - 0.08,
  turn: S(2) - 0.05, weeks: wt(2, 'weeks,') - 0.08, traders: wt(2, 'traders') - 0.08, you2: wt(2, 'you') - 0.08, less2: wt(2, 'less.') - 0.08,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, odds4: wt(4, 'odds,') - 0.08, n292: wt(4, '292') - 0.08, million4: wt(4, 'million,') - 0.08, rolling: wt(4, 'rolling') - 0.08, over4: wt(4, 'over.') - 0.08,
  b5: S(5) - 0.05, billion: wt(5, 'billion-dollar') - 0.08, sells: wt(5, 'sells') - 0.08, eighteen: wt(5, 'eighteen') - 0.08, tickets5: wt(5, 'tickets.') - 0.08, same5: wt(5, 'Same') - 0.08,
  b6: S(6) - 0.05, taiwan: wt(6, 'Taiwan,') - 0.08, bigj: wt(6, 'big-jackpot') - 0.08, small6: wt(6, 'small') - 0.08, stocks6: wt(6, 'stocks') - 0.08, nine: wt(6, 'nine') - 0.08, less6: wt(6, 'less.') - 0.08,
  rehook: S(7) - 0.05, big7: wt(7, 'big') - 0.08, funds: wt(7, 'funds') - 0.08, change: wt(7, 'change') - 0.08, all7: wt(7, 'all.') - 0.08,
  b8: S(8) - 0.05, trades8: wt(8, 'trades') - 0.08, tickets8: wt(8, 'tickets') - 0.08, same8: wt(8, 'same') - 0.08, dream: wt(8, 'dream.') - 0.08,
  b9: S(9) - 0.05, offered: wt(9, 'offered') - 0.08, bigger: wt(9, 'bigger') - 0.08,
  b10: S(10) - 0.05, nobody: wt(10, 'Nobody') - 0.08, ticket10: wt(10, 'ticket') - 0.08, odds10: wt(10, 'odds.') - 0.08, some10: wt(10, 'Some') - 0.08, trades10: wt(10, 'trades') - 0.08, way: wt(10, 'way.') - 0.08,
  b11: S(11) - 0.05, maybe1: wt(11, 'Maybe', 0) - 0.1, trading11: wt(11, 'trading.') - 0.08, maybe2: wt(11, 'Maybe', 1) - 0.1, tickets11: wt(11, 'tickets.') - 0.08,
  end: E(11),
};
T.beat2 = 1.5;                                                        // the billboard lands on $2.04 BILLION: confetti and a second wave of buyers
T.use = T.end + 0.3;
T.ball0 = T.harder - 0.05;                                            // ten more balls drop into the drum
T.shut = T.less2;                                                     // you shut your laptop ...
T.run0 = T.less2 + 0.35;                                              // ... and walk to the back of the queue
T.roll0 = T.rolling - 0.1;                                            // the billboard resets to $20 million and rolls over and over
T.leave1 = T.small6 - 0.2; T.leave2 = T.less6 - 0.55;                 // the other two traders leave the café for the queue
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 120, 680);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.5, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 22, 50, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.6, 0, 0.12, 28, 30, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.7, 0xA98AC0, 0x8A5A44, 1.35, 0.1, 0.5, 34, 13, 0xFFB060, 50),
};
// one afternoon on the corner: bright through the numbers, golden for the dream, sunset on the last line and the card
const SKY = [[0, 'DAY'], [T.b8 - 0.6, 'DAY'], [T.b8 + 1.2, 'GOLDEN'], [T.b11 - 0.8, 'GOLDEN'], [T.b11 + 0.9, 'SUNSET'], [DUR + 1, 'SUNSET']];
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
const GLOWTX = radial('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)');
const glowSprite = (s, col = 0xFFE0A0) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWTX, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); sp.scale.setScalar(s); scene.add(sp); return sp; };

// canvas textures (signs, billboard, market screen, posters, dream): drawn once the fonts are loaded; the billboard and the screen redraw when their content changes
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return { cv, g: cv.getContext('2d'), tx }; }
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const ctext = (g, s, x, y, font, col, al = 'center') => { g.font = font; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };

// ───────────────────────── the corner: café (left) and store (right), fronts at z = 0 facing +z; pavement, road
const XC = -4.6, WC = 7.2, HC = 9.4;                                  // café centre, width, height
const XS = 3.4, WSS = 8.0, HSS = 5.0;                                 // store centre, width, height (one storey)
const DOOR = 0.9;                                                     // the store's door (left end of the store)
const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xD8CFBF })); ground.receiveShadow = true; scene.add(ground);
const st = new GB();
st.box(160, 0.03, 7.2, 0xE9E2D4, 0, 0.015, 3.6);                                               // pavement
for (let i = -40; i <= 40; i++) st.box(0.05, 0.035, 7.2, 0xD6CDBC, i * 1.8, 0.017, 3.6);
for (let j = 1; j < 4; j++) st.box(160, 0.035, 0.05, 0xD6CDBC, 0, 0.017, j * 1.8);
st.box(160, 0.16, 0.3, 0xC9C2B4, 0, 0.08, 7.25);                                               // kerb
st.box(160, 0.02, 7.8, 0x4A4E58, 0, 0.01, 11.3);                                               // road
for (let i = -26; i <= 26; i++) st.box(2.2, 0.025, 0.16, 0xF2EEE2, i * 5.0, 0.016, 11.3);
st.box(160, 0.16, 0.3, 0xC9C2B4, 0, 0.08, 15.35); st.box(160, 0.03, 6.0, 0xE9E2D4, 0, 0.015, 18.4);
// café: two storeys, cream, teal trim; a big window and a door; the screen hangs on the upper wall
st.box(WC, HC, 7.0, 0xF0E4CC, XC, HC / 2, -3.5); st.box(WC + 0.3, 0.4, 7.3, 0xB59E7E, XC, HC + 0.2, -3.5);
st.box(WC - 0.2, 0.62, 0.14, 0x2FA39A, XC, 3.75, 0.08);                                        // sign band
st.box(4.6, 2.4, 0.1, 0x5A6878, XC - 0.9, 1.6, 0.05); st.box(4.8, 0.14, 0.2, 0x2FA39A, XC - 0.9, 2.85, 0.1); st.box(4.8, 0.4, 0.26, 0x2FA39A, XC - 0.9, 0.2, 0.1);
st.box(1.2, 2.5, 0.12, 0x3A4252, XC + 2.4, 1.25, 0.04); st.box(1.4, 0.14, 0.2, 0x2FA39A, XC + 2.4, 2.56, 0.08);
st.box(7.0, 0.12, 0.3, 0xF6EFE2, XC, 4.25, 0.15);                                              // ledge
st.box(6.9, 3.9, 0.22, 0x1C2030, XC, 6.85, 0.11);                                              // screen frame
// store: one storey, warm white, red trim; sign band, door, two windows; a little roof parapet and the billboard legs
st.box(WSS, HSS, 7.0, 0xF6EEE0, XS, HSS / 2, -3.5); st.box(WSS + 0.3, 0.4, 7.3, 0xC9B99E, XS, HSS + 0.2, -3.5);
st.box(WSS - 0.2, 0.72, 0.14, 0xC8423A, XS, 4.1, 0.08);
st.box(1.3, 2.5, 0.12, 0x3A4252, DOOR, 1.25, 0.04); st.box(1.5, 0.14, 0.2, 0xC8423A, DOOR, 2.56, 0.08); for (const s of [-1, 1]) st.box(0.1, 2.6, 0.18, 0xC8423A, DOOR + s * 0.71, 1.3, 0.08);
for (const wx of [3.2, 6.0]) { st.box(2.5, 2.3, 0.1, 0x5A6878, wx, 1.75, 0.05); st.box(2.6, 0.12, 0.2, 0xC8423A, wx, 2.95, 0.1); st.box(2.6, 0.45, 0.26, 0xC8423A, wx, 0.23, 0.1); }
for (const x of [XS - 2.6, XS + 2.6]) { st.box(0.3, 4.2, 0.3, 0x5A5F66, x, HSS + 2.1, -1.4); st.box(0.24, 0.24, 1.6, 0x5A5F66, x, HSS + 1.0, -2.0, 0.6, 0, 0); }
st.box(7.6, 3.0, 0.3, 0x1C2030, XS, HSS + 3.05, -1.25);                                       // billboard frame (face at z -1.08)
st.box(0.6, HC + 0.4, 0.3, 0xD8CBB4, -0.8, (HC + 0.4) / 2, 0.08);                               // the pillar between them (café side)
// neighbours on both sides, a row of houses far off
{ const br = rng(9401), cols = [0xEBDDC4, 0xD9E1E6, 0xF0D9C8, 0xDCD3BE, 0xE6CFA8, 0xE9E1D0], aw = [0x2FA39A, 0xF2B134, 0x7A4FA0, 0x4C9A62];
  for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) {
    const w = 7.4, h = 8.2 + br() * 4.6, xc = sd > 0 ? 7.6 + w / 2 + i * (w + 0.2) : -8.8 - w / 2 - i * (w + 0.2), col = cols[(i * 2 + (sd > 0 ? 1 : 0)) % 6];
    st.box(w, h, 7.0, col, xc, h / 2, -3.5); st.box(w + 0.3, 0.4, 7.3, 0xA88A6A, xc, h + 0.2, -3.5);
    st.box(w - 0.8, 2.4, 0.1, 0x6A7888, xc, 1.7, 0.05); st.box(w - 0.4, 0.14, 1.3, aw[(i + (sd > 0 ? 2 : 0)) % 4], xc, 3.3, 0.6, 0.25, 0, 0);
    for (let fl = 0; fl * 2.2 + 6.2 < h - 0.8; fl++) for (let k = 0; k < 3; k++) st.box(1.1, 1.3, 0.1, 0x5A6878, xc + (k - 1) * 2.1, 6.0 + fl * 2.2, 0.05);
  }
  for (let i = -6; i <= 6; i++) { const w = 7.6, h = 7 + br() * 5; st.box(w, h, 8, cols[(i + 9) % 6], i * 8.2, h / 2, 54); st.box(w + 0.3, 0.4, 8.3, 0x9A7A5A, i * 8.2, h + 0.2, 54); }
}
// the café's bar tables (laptops on them) and the drum's little stage
const TABX = [-6.8, -4.6, -2.4], TABZ = 2.0;
for (const x of TABX) { st.cyl(0.46, 0.46, 0.06, 14, 0xF4EFE6, x, 1.05, TABZ); st.cyl(0.05, 0.05, 1.02, 6, 0x4A4E58, x, 0.52, TABZ); st.cyl(0.3, 0.34, 0.05, 10, 0x4A4E58, x, 0.03, TABZ); }
const DRX = 3.0, DRZ = 4.05, DRR = 1.05, DRY = 2.35;                  // the lottery drum: centre and radius
st.cyl(1.6, 1.7, 0.36, 18, 0xC8423A, DRX, 0.18, DRZ); st.cyl(1.62, 1.62, 0.06, 18, 0xF7C200, DRX, 0.38, DRZ);
st.cyl(0.32, 0.46, DRY - DRR - 0.3, 10, 0x8A8F96, DRX, 0.4 + (DRY - DRR - 0.3) / 2, DRZ); st.cyl(0.62, 0.62, 0.12, 14, 0x5A5F66, DRX, DRY - DRR + 0.02, DRZ);
const stM = st.mesh(); scene.add(stM);
// lamps and trees along the kerb, bunting over the store
for (const x of [-12.5, 13.5]) { const m = lamp(6.0); m.position.set(x, 0, 6.6); m.rotation.y = -Math.PI / 2; m.castShadow = true; scene.add(m); }
{ const br = rng(9402); for (const x of [-18.5, 19.5, -32, 32]) { const m = bushTree(6.4, br); m.position.set(x, 0, 6.3); m.castShadow = true; scene.add(m); } }
const bunt = new THREE.Group(); bunt.add(bunting([-0.5, 4.75, 0.3], [7.3, 4.75, 0.3], 16, 0.28)); scene.add(bunt);
// the big funds' tower behind the café (seen when the camera rises, S7) and a few other towers for the skyline
const FT = [-15, -52];
const fundsT = tower(16, 74, 16, { rand: rng(9403), color: 0x4E7C9A, glass: 0x2E5A78, frame: 0xDDE6EE, litP: 0.62, floor: 3.4, crown: true }); fundsT.position.set(FT[0], 0, FT[1]); scene.add(fundsT);

// signs, billboard, market screen, posters (canvas)
const SIGN_C = canvasTex(1024, 96), SIGN_S = canvasTex(1024, 112), POST = canvasTex(512, 384), JACK = canvasTex(1024, 400), MKT = canvasTex(1024, 576);
const basicTx = (tx, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ map: tx, toneMapped: false }, o));
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(WC - 0.4, 0.54), basicTx(SIGN_C.tx)); m.position.set(XC, 3.75, 0.16); scene.add(m); }
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(WSS - 0.4, 0.62), basicTx(SIGN_S.tx)); m.position.set(XS, 4.1, 0.16); scene.add(m); }
const postMats = [0, 1].map(() => new THREE.MeshLambertMaterial({ map: POST.tx, emissive: 0xFFE3A8, emissiveIntensity: 0.0 }));
[3.2, 6.0].forEach((wx, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 2.15), postMats[k]); m.position.set(wx, 1.75, 0.12); scene.add(m); });
const jackMat = basicTx(JACK.tx); const jackM = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.8), jackMat); jackM.position.set(XS, HSS + 3.05, -1.08); scene.add(jackM);
const JB = [XS, HSS + 3.05, -1.08];
const mktMat = basicTx(MKT.tx); const mktM = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 3.6), mktMat); mktM.position.set(XC, 6.85, 0.24); scene.add(mktM);
const MB = [XC, 6.85, 0.24];
const jackGlow = glowSprite(11, 0xFFD27A);
function drawStatic() {
  { const g = SIGN_C.g; g.fillStyle = '#2FA39A'; g.fillRect(0, 0, 1024, 96); ctext(g, 'CORNER CAFÉ', 512, 52, '900 62px Figtree', '#F4FBF8'); SIGN_C.tx.needsUpdate = true; }
  { const g = SIGN_S.g; g.fillStyle = '#C8423A'; g.fillRect(0, 0, 1024, 112); ctext(g, 'CORNER STORE', 400, 60, '900 66px Figtree', '#FFF4D6'); rr(g, 760, 18, 230, 78, 14); g.fillStyle = '#FFF4D6'; g.fill(); ctext(g, 'LOTTO', 875, 58, '900 50px Figtree', '#C8423A'); SIGN_S.tx.needsUpdate = true; }
  { const g = POST.g; g.fillStyle = '#BFD9E6'; g.fillRect(0, 0, 512, 384); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 0, 512, 160);
    rr(g, 110, 60, 292, 250, 22); g.fillStyle = '#FFF4D6'; g.fill(); g.fillStyle = '#C8423A'; rr(g, 110, 60, 292, 74, 22); g.fill(); g.fillRect(110, 104, 292, 30);
    ctext(g, 'LOTTO', 256, 100, '900 56px Figtree', '#FFF4D6'); ctext(g, 'tickets', 256, 196, '800 46px Figtree', '#1C1C22'); ctext(g, 'here', 256, 252, '800 46px Figtree', '#1C1C22'); POST.tx.needsUpdate = true; }
  { const g = TKC.g; g.fillStyle = '#FFFDF5'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#C8423A'; g.fillRect(0, 0, 256, 36); for (let i = 0; i < 5; i++) { g.fillStyle = '#E8E2D2'; g.beginPath(); g.arc(34 + i * 47, 82, 17, 0, 7); g.fill(); } TKC.tx.needsUpdate = true; }
  drawDream();
}
// the billboard: what it says at time t (head line, amount line, flash 0..1)
const ROLL = [20, 40, 90, 180, 424, 700, 1100];                       // a run of rollovers, $ millions (the $20 M minimum, CNN's $424 M, then $1.1 B)
const rollT = i => T.roll0 + i * 0.27;
const fmtM = m => m >= 1000 ? '$' + (m / 1000).toFixed(m % 1000 ? (m % 100 ? 2 : 1) : 0) + ' BILLION' : '$' + m + ' MILLION';
function jackAt(t) {
  if (t < T.beat2) { const v = 1.80 + 0.24 * seg(t, -0.35, T.beat2); return ['LOTTO JACKPOT', '$' + v.toFixed(2) + ' BILLION', 0]; }
  if (t < T.roll0) return ['LOTTO JACKPOT', '$2.04 BILLION', win(t, T.beat2, T.beat2 + 1.0, 0.03, 0.4)];
  if (t < T.offered - 0.1) { let i = 0; while (i < ROLL.length - 1 && t >= rollT(i + 1)) i++; const last = i === ROLL.length - 1 && t > rollT(i) + 0.35; return [last ? 'LOTTO JACKPOT' : 'NO WINNER · ROLLS OVER', fmtM(ROLL[i]), win(t, rollT(i), rollT(i) + 0.22, 0.08, 0.15)]; }
  return ['LOTTO JACKPOT', '$2.04 BILLION', win(t, T.offered - 0.1, T.offered + 0.9, 0.03, 0.4)];
}
let jackKey = '';
function drawJack(t) {
  const [h, a, fl] = jackAt(t), key = h + '|' + a + '|' + (fl > 0.5 ? 1 : 0); if (key === jackKey) return; jackKey = key;
  const g = JACK.g; g.fillStyle = fl > 0.5 ? '#2A1A08' : '#141826'; g.fillRect(0, 0, 1024, 400);
  g.strokeStyle = '#F7C200'; g.lineWidth = 10; rr(g, 12, 12, 1000, 376, 30); g.stroke();
  for (let i = 0; i < 30; i++) { g.fillStyle = (i % 2) ^ (fl > 0.5 ? 1 : 0) ? '#FFE9B0' : '#F7A600'; g.beginPath(); g.arc(44 + i * 32.4, 34, 6, 0, 7); g.fill(); g.beginPath(); g.arc(44 + i * 32.4, 366, 6, 0, 7); g.fill(); }
  ctext(g, h, 512, 108, '800 54px Inter', h.startsWith('NO') ? '#FF7A6A' : '#FFE1A0');
  ctext(g, a, 512, 236, '800 132px JBM', '#FFC84A'); JACK.tx.needsUpdate = true;
}
// the market screen: a price line and twelve volume bars; lv = the bars' level (1 = normal)
let mktKey = '';
function drawMkt(lv, dim) {
  const key = lv.toFixed(3) + '|' + dim.toFixed(2); if (key === mktKey) return; mktKey = key;
  const g = MKT.g; g.fillStyle = '#0E1424'; g.fillRect(0, 0, 1024, 576);
  ctext(g, 'MARKET · TRADING VOLUME', 512, 52, '800 38px Inter', '#9FE8C2');
  g.strokeStyle = '#2FD27F'; g.lineWidth = 7; g.beginPath(); const pts = [0.62, 0.58, 0.64, 0.55, 0.5, 0.56, 0.47, 0.42, 0.48, 0.4, 0.36, 0.42, 0.34];
  pts.forEach((p, i) => { const x = 60 + i * 75, y = 100 + p * 220; if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke();
  const BH = [120, 150, 110, 170, 140, 190, 160, 130, 175, 150, 200, 165];
  BH.forEach((h, i) => { const hh = h * lv; g.fillStyle = i % 3 === 2 ? '#E0574A' : '#2FD27F'; g.fillRect(70 + i * 76, 540 - hh, 52, hh); });
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.setLineDash([12, 10]); g.beginPath(); g.moveTo(50, 540 - 205); g.lineTo(980, 540 - 205); g.stroke(); g.setLineDash([]);
  if (dim > 0) { g.fillStyle = `rgba(8,10,20,${0.55 * dim})`; g.fillRect(0, 0, 1024, 576); }
  MKT.tx.needsUpdate = true;
}

// ───────────────────────── people: the queue at the store (slot k), runners, the other traders, you
const QS = 0.85;
const slotP = k => k <= 7 ? [DOOR + 0.25 + k * QS, 1.0 + (k === 0 ? -0.1 : 0)] : k <= 13 ? [DOOR + 0.25 + 7 * QS + 0.75, 1.0 + (k - 7) * QS] : [DOOR + 0.25 + 7 * QS + 0.75 - (k - 13) * QS, 1.0 + 6 * QS];
const slotFace = k => k === 0 ? Math.PI / 2 : k <= 7 ? Math.PI : k <= 13 ? Math.PI / 2 : 0;       // the head faces the door; then -x along the shop; then -z toward the shop; then +x along the kerb
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
function walker(rr2, o = {}) { const g = new THREE.Group(), p = person(Object.assign({ robe: TOPS[Math.floor(rr2() * TOPS.length)], skin: SKIN[Math.floor(rr2() * SKIN.length)], short: HAIR[Math.floor(rr2() * HAIR.length)], s: 0.93 + rr2() * 0.12 }, o)); g.add(p); g.userData = { ph: rr2() * 6.28, p }; scene.add(g); return g; }
function pathAt(path, t) {      // [x, z, moving, heading]
  if (t <= path[0][0]) return [path[0][1], path[0][2], 0, Math.atan2(-(path[1][2] - path[0][2]), path[1][1] - path[0][1])];
  for (let i = 0; i < path.length - 1; i++) { const a = path[i], b = path[i + 1]; if (t <= b[0]) { const u = (t - a[0]) / (b[0] - a[0]); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), 1, Math.atan2(-(b[2] - a[2]), b[1] - a[1])]; } }
  const l = path[path.length - 1]; return [l[1], l[2], 0, null];
}
const Q = [];                                                          // { k, path, g }: standing members have path = null
for (let k = 0; k <= 7; k++) Q.push({ k, path: null });
// frame 0: three already running in (from the left along the road edge, from the right); at beat 2 the second wave pours in
const runIn = (k, t1, from) => { const [sx, sz] = slotP(k), mid = from[0] < sx ? [sx - 1.2, Math.min(6.4, sz + 0.8)] : [sx + 1.2, Math.min(6.4, sz + 0.8)]; const d = Math.hypot(from[0] - mid[0], from[1] - mid[1]), dur = d / 4.2; return [[t1 - dur - 0.45, from[0], from[1]], [t1 - 0.45, mid[0], mid[1]], [t1, sx, sz]]; };
Q.push({ k: 8, path: runIn(8, 1.15, [15.5, 6.0]) }, { k: 9, path: runIn(9, 1.55, [-14.5, 6.6]) }, { k: 10, path: runIn(10, 2.05, [17.0, 5.2]) });
for (let j = 0; j < 7; j++) { const k = 11 + j, tIn = T.beat2 + 1.0 + j * 0.42, from = j % 2 ? [-15 - j, 6.2 + (j % 3) * 0.3] : [16 + j, 5.6 + (j % 3) * 0.4]; Q.push({ k, path: runIn(k, tIn, from) }); }
{ const qr = rng(9405); for (const m of Q) m.g = walker(qr, m.k % 5 === 3 ? { dress: true, robe: TOPS[(m.k * 3) % TOPS.length], hair: 0x4A3222, short: undefined } : {}); }
function memAt(m, t) {          // [x, z, moving, heading, visible]
  const [sx, sz] = slotP(m.k), face = slotFace(m.k);
  if (!m.path) return [sx, sz, 0, face, 1];
  const p = pathAt(m.path, t), last = m.path[m.path.length - 1][0];
  return [p[0], p[1], p[2], t >= last ? face : p[3], 1];
}
// the café: two other traders at their laptops; they leave for the queue during Taiwan (S6)
const TR = [{ x: TABX[0], k: 19, t0: T.leave1 }, { x: TABX[2], k: 20, t0: T.leave2 }];
const trPath = (tr) => { const [sx, sz] = slotP(tr.k); return [[tr.t0, tr.x, TABZ - 0.62], [tr.t0 + 0.5, tr.x, 3.6], [tr.t0 + 0.5 + Math.abs(sx - 0.4 - tr.x) / 3.0, sx - 0.4, 6.0], [tr.t0 + 0.9 + Math.abs(sx - 0.4 - tr.x) / 3.0, sx, sz]]; };
{ const qr = rng(9406); TR.forEach((tr, i) => { tr.path = trPath(tr); tr.g = walker(qr, i ? { dress: true, robe: 0x7A4FA0, hair: 0x1C1C22, short: undefined } : { robe: 0x3B4A9A }); }); }
function trAt(tr, t) { if (t < tr.t0) return [tr.x, TABZ - 0.62, 0, -Math.PI / 2]; const p = pathAt(tr.path, t); return [p[0], p[1], p[2], p[3] ?? slotFace(tr.k)]; }
// you: at the middle table, then a walk to the back of the queue (slot 18)
const SLOT_YOU = 18;
const youG = new THREE.Group(); { const p = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5, phone: true }); p.material = YOU_MAT; youG.add(p); youG.userData.p = p; } scene.add(youG);
const YOU0 = [TABX[1], TABZ - 0.62];
const YP = (() => { const [sx, sz] = slotP(SLOT_YOU); return [[T.run0, YOU0[0], YOU0[1]], [T.run0 + 0.55, YOU0[0] + 0.3, 3.5], [T.run0 + 1.3, 0.2, 5.9], [T.run0 + 2.3, sx - 0.4, sz + 0.05], [T.run0 + 2.6, sx, sz]]; })();
T.run1 = YP[YP.length - 1][0];
function youAt(t) {             // [x, z, moving, heading]
  if (t < T.run0) return [YOU0[0], YOU0[1], 0, -Math.PI / 2 + 0.25 * Math.sin(t * 1.7) * 0.3];
  const p = pathAt(YP, t); return [p[0], p[1], p[2], t >= T.run1 ? slotFace(SLOT_YOU) : p[3]];
}
const youTg = (dx = 0, dy = 0, dz = 0) => t => { const p = youAt(t); return [p[0] + dx, dy, p[1] + dz]; };
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false })); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 15, 1.3); scene.add(youLight);
// laptops on the three tables (the screens glow; yours shuts on "less")
const LAP_SCR = new THREE.MeshBasicMaterial({ color: 0x8FE6B8, toneMapped: false }), LAP_OFF = new THREE.MeshBasicMaterial({ color: 0x23283A, toneMapped: false });
const laptops = TABX.map((x, i) => { const g = new THREE.Group(), b = new GB(); b.box(0.5, 0.03, 0.36, 0x9AA0AA, 0, 0.015, 0); g.add(b.mesh()); const lid = new THREE.Group(); const lb = new GB(); lb.box(0.5, 0.34, 0.025, 0x8A909A, 0, 0.17, 0); lid.add(lb.mesh()); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.28), LAP_SCR.clone()); scr.position.set(0, 0.17, -0.016); scr.rotation.y = Math.PI; lid.add(scr); lid.position.set(0, 0.03, 0.17); g.add(lid); g.position.set(x, 1.09, TABZ - 0.05); g.userData = { lid, scr }; scene.add(g); return g; });

// ───────────────────────── props: the drum and its balls (ten more drop in), the ticket stacks, the dream clouds, confetti
const drumG = new THREE.Group(); drumG.position.set(DRX, 0, DRZ); scene.add(drumG);
const drumGlass = new THREE.Mesh(new THREE.SphereGeometry(DRR, 28, 18), new THREE.MeshLambertMaterial({ color: 0xDDEFFF, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide })); drumGlass.position.y = DRY; drumGlass.renderOrder = 3; drumG.add(drumGlass);
const hoop = new THREE.Mesh(new THREE.TorusGeometry(DRR + 0.04, 0.06, 6, 40), new THREE.MeshLambertMaterial({ color: 0xF7A600 })); hoop.position.y = DRY; drumG.add(hoop);
const chute = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.7, 12, 1, true), new THREE.MeshLambertMaterial({ color: 0xDDEFFF, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide })); chute.position.y = DRY + DRR + 0.8; chute.renderOrder = 3; drumG.add(chute);
const NB0 = 22, NBX = 10, NBD = NB0 + NBX, dBalls = new THREE.InstancedMesh(new THREE.SphereGeometry(0.15, 12, 8), new THREE.MeshLambertMaterial({ color: 0xffffff }), NBD); dBalls.frustumCulled = false; drumG.add(dBalls);
const DB = []; { const r = rng(9407); for (let i = 0; i < NBD; i++) DB.push({ a: [r() * 6.28, r() * 6.28, r() * 6.28], w: [4.2 + r() * 3.4, 5.1 + r() * 3.0, 3.8 + r() * 3.6], td: i < NB0 ? -99 : T.ball0 + (i - NB0) * 0.09 }); }
const _col = new THREE.Color(); DB.forEach((b, i) => dBalls.setColorAt(i, _col.set(i >= NB0 ? 0xFFFFFF : i % 6 === 2 ? 0xE0352B : 0xF6F3EC)));
// two stacks of tickets in front of the pillar: a $20 million jackpot's and a $1.1 billion jackpot's (eighteen times taller)
const TKC = canvasTex(256, 128);
const stackGeo = (() => { const b = new GB(); for (let i = 0; i < 10; i++) { const dx = (hash(i) - 0.5) * 0.06, dz = (hash(i + 9) - 0.5) * 0.05; b.box(1.1, 0.1, 0.62, i % 2 ? 0xFFFDF5 : 0xF4EBDA, dx, 0.05 + i * 0.1, dz); b.box(1.11, 0.035, 0.63, 0xD8302C, dx, 0.085 + i * 0.1, dz); } b.box(1.12, 0.012, 0.64, 0xD8302C, 0, 1.0, 0); return b.geo(); })();
const stackM = new THREE.MeshLambertMaterial({ vertexColors: true });
const STK = [[0.0, 5.5, 0.4], [1.5, 5.5, 0.4 * 18.5]];         // x, z, height (m): 111 million / under 6 million = more than 18.5 times
const stacks = STK.map(([x, z]) => { const m = new THREE.Mesh(stackGeo, stackM); m.position.set(x, 0, z); m.castShadow = true; scene.add(m); return m; });
const stackH = (k, t) => { const up = k === 0 ? back(seg(t, T.sells - 0.15, T.sells + 0.25)) : eo(seg(t, T.eighteen - 0.15, T.eighteen + 0.75)); const down = 1 - eio(seg(t, T.b6 + 0.3, T.b6 + 1.2)); return Math.max(0, STK[k][2] * up * down); };
// the dream: one cloud over the café screen, one over the billboard (the same picture in both)
const DRM = canvasTex(512, 340);
function drawDream() {
  const g = DRM.g; g.clearRect(0, 0, 512, 340);
  g.fillStyle = '#FFF8E6'; for (const [x, y, r] of [[150, 190, 92], [256, 150, 118], [362, 190, 92], [96, 236, 62], [416, 236, 62], [256, 236, 104]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(247,166,0,.9)'; g.lineWidth = 6; for (const [x, y, r] of [[150, 190, 92], [256, 150, 118], [362, 190, 92]]) { g.beginPath(); g.arc(x, y, r, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); }
  // a little mansion, a palm and a car: the dream of a big win
  g.fillStyle = '#F7C04A'; g.fillRect(186, 170, 140, 74); g.fillStyle = '#E09A2B'; g.beginPath(); g.moveTo(176, 172); g.lineTo(256, 118); g.lineTo(336, 172); g.fill();
  g.fillStyle = '#FFFDF5'; for (const x of [200, 236, 276, 306]) g.fillRect(x, 186, 16, 22); g.fillStyle = '#8A5A2A'; g.fillRect(248, 214, 18, 30);
  g.fillStyle = '#3FA35A'; g.fillRect(352, 176, 8, 68); for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(356 + Math.cos(i * 1.25) * 22, 172 + Math.sin(i * 1.25) * 10, 24, 8, i * 1.25, 0, 7); g.fill(); }
  g.fillStyle = '#D8302C'; rr(g, 120, 214, 58, 26, 8); g.fill(); g.fillStyle = '#1C1C22'; g.beginPath(); g.arc(134, 242, 7, 0, 7); g.arc(164, 242, 7, 0, 7); g.fill();
  ctext(g, '$ $ $', 256, 288, '900 40px Figtree', '#E09A2B'); DRM.tx.needsUpdate = true;
}
const dreamMat = [0, 1].map(() => new THREE.MeshBasicMaterial({ map: DRM.tx, transparent: true, toneMapped: false, depthWrite: false, side: THREE.DoubleSide }));
const dreams = dreamMat.map(m => { const d = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.05), m); d.renderOrder = 4; scene.add(d); return d; });
const dreamGlow = [0, 1].map(() => glowSprite(9, 0xFFE0A0));
const DRC = [[XC, 11.6, 0.6], [XS, 11.4, -0.6]];
// confetti from the billboard at beat 2
const NCF = 300, cf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.18, 0.11), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, toneMapped: false }), NCF); cf.frustumCulled = false; scene.add(cf);
const CF = []; { const r = rng(9408), cols = [0xFFD34A, 0xE0342C, 0x3FA7E0, 0x4CC38A, 0xE8508A, 0xF6F3EC]; for (let i = 0; i < NCF; i++) { CF.push({ t0: T.beat2 + r() * 0.12, v: [(r() - 0.5) * 7, 1.5 + r() * 4.5, 1.5 + r() * 4.0], o: [JB[0] + (r() - 0.5) * 6.6, JB[1] + (r() - 0.5) * 2.0, JB[2] + 0.4], sp: [r() * 9, r() * 9, r() * 9], ph: r() * 6.28 }); cf.setColorAt(i, _col.set(cols[i % 6])); } }
// traffic on the far side of the road (keeps the street alive; never between the camera and the queue)
const CARS = [];                                                     // (no traffic: a car in the road would pass between the camera and the queue)

const _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler();

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame the target sits)
const QY = slotP(SLOT_YOU);
const CAM = [
  { t: 0, tg: [0.2, 4.5, 2.6], d: 43.5, az: -2, el: 10.5, dn: 3 },                                              // frame 0: café, store, queue, billboard; runners
  { t: T.beat2 + 0.2, tg: [0.9, 4.8, 2.4], d: 38.5, az: 1, el: 10, dn: 3, mv: 1 },                           // pushing in as the billboard lands
  { t: T.made - 0.1, tg: [1.6, 4.6, 2.6], d: 36, az: 3, el: 10, dn: 3 },
  { t: T.harder + 0.35, tg: [DRX, DRY + 0.2, DRZ], d: 12.5, az: 10, el: 8, dn: 1.5, mv: 1 },                // "harder": ten more balls drop into the drum
  { t: T.turn - 0.3, tg: [DRX, DRY + 0.35, DRZ], d: 11.5, az: 12, el: 8, dn: 1.5 },
  { t: T.turn + 0.45, tg: [XC + 0.3, 3.6, 1.4], d: 17, az: -6, el: 7, dn: 0.5, mv: 3 },                       // the turn: the café's traders under the market screen
  { t: T.less2 - 0.1, tg: [XC + 0.4, 3.5, 1.5], d: 16, az: -5, el: 7, dn: 0.5 },
  { t: T.run0 + 0.35, tg: youTg(0.3, 2.0, 0.6), d: 13, az: -4, el: 8, dn: 1.2, mv: 1 },
  { t: T.odds4 - 0.35, tg: youTg(-0.6, 1.6, 0.0), d: 16, az: 6, el: 9, dn: 2.0, mv: 1 },                    // ... and walk over to the back of the queue
  { t: T.odds4 + 0.6, tg: [DRX - 0.4, 2.6, DRZ + 0.3], d: 15, az: 4, el: 8, dn: 2.5, mv: 1 },               // the drum and the odds tile
  { t: T.roll0 - 0.55, tg: [DRX - 0.2, 2.8, DRZ + 0.3], d: 14.5, az: 3, el: 8, dn: 2.5 },
  { t: T.roll0 + 0.65, tg: [XS, JB[1] - 0.9, JB[2]], d: 24, az: -2, el: 6, dn: 1.0, mv: 1 },                // rolls over and over
  { t: T.b5 + 0.55, tg: [XS, JB[1] - 0.9, JB[2]], d: 23.5, az: -1, el: 6, dn: 1.0 },
  { t: T.sells + 0.3, tg: [0.75, 1.6, 5.5], d: 13, az: -2, el: 8, dn: 2.0, mv: 1 },                        // two stacks of tickets: the small one
  { t: T.eighteen + 0.8, tg: [0.75, 3.9, 5.5], d: 19, az: -1, el: 6, dn: 1.0, mv: 1 },                       // ... the tall one
  { t: T.b6 - 0.05, tg: [0.75, 3.9, 5.5], d: 19.5, az: 0, el: 6, dn: 1.0 },
  { t: T.taiwan + 0.5, tg: [XC + 0.6, 4.6, 1.2], d: 21, az: -6, el: 7, dn: 0.0, mv: 1 },                     // Taiwan: the café, its screen, the traders leaving
  { t: T.rehook - 0.05, tg: [XC + 1.4, 4.4, 1.2], d: 22, az: -2, el: 7, dn: 0.0 },
  { t: T.funds + 0.35, tg: [FT[0] * 0.55, 22, FT[1] * 0.45], d: 66, az: -6, el: 4, dn: 0.5, mv: 1 },        // rehook: up to the big funds' tower
  { t: T.b8 - 0.05, tg: [FT[0] * 0.55, 23, FT[1] * 0.45], d: 64, az: -3, el: 4, dn: 0.5 },
  { t: T.trades8 + 0.6, tg: [-0.6, 8.2, 0.4], d: 33, az: 0, el: 8, dn: 1.5, mv: 1 },                        // the dream over both
  { t: T.b9 - 0.05, tg: [-0.4, 8.6, 0.4], d: 32, az: 1, el: 8, dn: 1.5 },
  { t: T.bigger + 0.5, tg: [1.4, 8.8, 0.4], d: 30, az: 3, el: 8, dn: 1.5, mv: 1 },
  { t: T.b10 + 0.25, tg: [QY[0] + 0.1, 1.45, QY[1]], d: 6.4, az: 40, el: 8, dn: 0.5, mv: 1 },              // you in the queue: the ticket, then your phone
  { t: T.b11 - 0.05, tg: [QY[0] + 0.1, 1.5, QY[1]], d: 6.0, az: 44, el: 8, dn: 0.5 },
  { t: T.maybe1 + 0.9, tg: [QY[0] - 0.6, 3.0, QY[1] - 1.4], d: 21, az: 6, el: 8, dn: 5.5, mv: 1 },          // pull back under the last card: you, the queue, the billboard
  { t: DUR + 0.4, tg: [QY[0] - 0.6, 3.0, QY[1] - 1.4], d: 20, az: 5, el: 8, dn: 5.5 },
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

// ───────────────────────── overlay (captions, the sub chip, labels, boards, cards, the last card)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
const YMIN = 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);   // a label pinned to a point in the world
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
const capEl = document.getElementById('cap'); let capIdx = -2, capTop = -1;
function updateCaption(t) {
  const ct = Math.round(300 + SH); if (ct !== capTop) { capTop = ct; capEl.style.top = ct + 'px'; }
  let idx = -1; for (let i = 0; i < chunks.length; i++) if (t >= chunks[i].s && t < chunks[i].hide) { idx = i; break; }
  if (idx !== capIdx) { capIdx = idx; capEl.innerHTML = idx < 0 ? '' : chunks[idx].ws.map(w => `<span class="w${w.kw ? ' kw' : ''}">${w.t.replace(/&/g, '&amp;')}</span>`).join(''); }
  if (idx < 0) return;
  const c = chunks[idx], spans = capEl.children, cover = idx === 0 && t < c.ws[0].s - 0.05;
  c.ws.forEach((w, i) => { const nx = c.ws[i + 1]; const stt = cover ? 'cur' : t < w.s - 0.05 ? 'fut' : (nx && t >= nx.s - 0.05) ? 'said' : 'cur'; const cl = 'w' + (w.kw ? ' kw' : '') + (stt === 'cur' ? '' : ' ' + stt); if (spans[i].className !== cl) spans[i].className = cl; });
}
const mark = l => l.replace(/\*([^*]+)\*/g, '<em>$1</em>');
{ const stl = document.createElement('style'); stl.textContent = `
.odb{width:780px;box-sizing:border-box;padding:28px 0 26px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:30px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.odb .t{font:700 22px/1 'Inter',sans-serif;letter-spacing:.28em;text-transform:uppercase;color:#FFD27A;}
.odb .r{margin-top:20px;display:flex;justify-content:center;align-items:center;gap:22px;font:800 46px/1 'JBM',monospace;color:#fff;}
.odb .r s{color:rgba(255,255,255,.5);text-decoration-thickness:5px;text-decoration-color:#FF6B5B;}
.odb .r i{font-style:normal;color:#FFC84A;font-size:40px;}
.odb .r b{color:#FFC84A;}
.odb .src{margin-top:16px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);}
.twb{width:900px;box-sizing:border-box;padding:26px 30px 22px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.twb .t{font:700 22px/1.35 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#FFD27A;}
.twb .bars{margin:18px auto 0;display:flex;justify-content:center;align-items:flex-end;gap:70px;height:250px;position:relative;}
.twb .col{width:250px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;position:relative;}
.twb .bar{width:150px;border-radius:14px 14px 6px 6px;background:#F7A600;box-shadow:0 0 18px rgba(247,166,0,.45);}
.twb .col.f .bar{background:#6FA8DC;box-shadow:0 0 18px rgba(111,168,220,.45);}
.twb .ln{position:absolute;left:24px;right:24px;border-top:3px dashed rgba(255,255,255,.55);}
.twb .v{position:absolute;font:800 38px/1 'JBM',monospace;color:#FF8A7A;white-space:nowrap;}
.twb .col.f .v{color:#BFE0FF;}
.twb .lb{display:flex;justify-content:center;gap:70px;margin-top:12px;}
.twb .lb span{width:250px;font:700 21px/1.2 'Inter',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#fff;white-space:normal;}
.twb .src{margin-top:14px;font:500 18px/1.35 'Inter',sans-serif;letter-spacing:.03em;color:rgba(255,255,255,.62);white-space:normal;}
.card{box-sizing:border-box;border-radius:26px;box-shadow:0 18px 50px rgba(5,7,20,.55);}
.tk{width:430px;padding:0 0 18px;background:#FFFDF5;color:#1C1C22;text-align:center;overflow:hidden;}
.tk .h{background:#C8423A;color:#FFF4D6;font:900 40px/1 'Figtree',sans-serif;padding:16px 0 14px;letter-spacing:.06em;}
.tk .b{display:flex;justify-content:center;gap:12px;margin:18px 0 10px;}
.tk .b i{display:block;width:50px;height:50px;border-radius:50%;background:#F2EEE2;font:800 22px/50px 'JBM',monospace;font-style:normal;color:#1C1C22;}
.tk .b i.r{background:#E0352B;color:#fff;}
.tk .o{font:700 24px/1.2 'Inter',sans-serif;color:#6A5A48;}
.tk .o b{font:800 28px/1 'JBM',monospace;color:#1C1C22;}
.ph{width:330px;height:500px;padding:22px 20px;background:#0E1424;border:8px solid #2A2F3C;box-sizing:border-box;position:relative;}
.ph .tt{font:700 20px/1 'Inter',sans-serif;letter-spacing:.18em;color:#9FE8C2;text-align:left;}
.ph svg{display:block;margin-top:16px;}
.ph .tkm{position:absolute;left:20px;right:20px;top:150px;}
.ph .tkm .tk{width:100%;}
.ph .tkm .tk .h{font-size:30px;padding:12px 0 10px;}
.ph .tkm .tk .b{gap:7px;}
.ph .tkm .tk .b i{width:36px;height:36px;font:800 17px/36px 'JBM',monospace;}
.ph .tkm .tk .o{font-size:19px;}
.tag .x{color:#FF6B5B;font-weight:900;margin-left:6px;}
`; document.head.appendChild(stl); }
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const youTag = mk('tag am', 'you');
const recTag = mk('tag am', 'biggest ever');
const ballsTag = mk('tag', '+10 balls · <b>harder</b> to win');
const purpTag = mk('tag am', 'on purpose');
const tradersTag = mk('tag', 'small traders'), lessTag = mk('tag', 'trading <span class="x">▼</span>'), queueTag = mk('tag am', 'to the queue');
const oddsB = mk('odb', '<div class="t">Powerball · jackpot odds</div><div class="r"><s>1 in 175M</s><i>→</i><b>1 in 292M</b></div><div class="src">changed Oct 2015, "to build bigger jackpots" (AP, 2016)</div>');
const rollTag = mk('tag', 'no winner → it <b>rolls over</b>');
const stTag0 = mk('tag', '$20M jackpot · <b>&lt;6M</b> tickets'), stTag1 = mk('tag am', '$1.1B jackpot · <b>111M+</b> tickets'), sameTag = mk('chip am', 'same odds · 1 in 292 million');
const TWB = mk('twb', '<div class="t">Taiwan · 2002-09 · days the jackpot topped<br>NT$500 million (about US$15 million)</div>' +
  '<div class="bars"><div class="ln"></div><div class="col s"><div class="v"></div><div class="bar"></div></div><div class="col f"><div class="v"></div><div class="bar"></div></div></div>' +
  '<div class="lb"><span>trading in small investors\' stocks</span><span>trading in big funds\' stocks</span></div>' +
  '<div class="src">Gao &amp; Lin, Review of Financial Studies 2015 · the US and Germany: the same (Dorn, Dorn &amp; Sengmueller, 2015)</div>');
const twBars = [...TWB.querySelectorAll('.bar')], twVals = [...TWB.querySelectorAll('.v')], twCols = [...TWB.querySelectorAll('.col')], twLn = TWB.querySelector('.ln');
const rehookChip = mk('chip am', 'so who stopped trading?');
const fundsTag = mk('tag', 'big funds');
const dreamTag0 = mk('tag am', 'the same dream'), dreamTag1 = mk('tag am', 'a bigger dream');
const TKCARD = mk('card tk', '<div class="h">LOTTO</div><div class="b"><i>07</i><i>19</i><i>33</i><i>41</i><i>58</i><i class="r">12</i></div><div class="o">odds: <b>1 in 292,201,338</b></div>');
const oddsX = mk('tag grey', 'nobody reads this line');
const PH = mk('card ph', '<div class="tt">MY TRADE</div><svg width="274" height="220" viewBox="0 0 274 220"><polyline points="6,170 40,150 70,160 104,118 136,128 170,84 204,96 238,48 268,20" fill="none" stroke="#2FD27F" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/></svg><div class="tkm"><div class="tk card"><div class="h">TICKET</div><div class="b"><i>?</i><i>?</i><i>?</i><i>?</i><i class="r">?</i></div><div class="o">a dream, on a chart</div></div></div>');
const phSvg = PH.querySelector('svg'), phTk = PH.querySelector('.tkm'), phTt = PH.querySelector('.tt');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
  const os = oddsB.querySelector('.src'); if (os.scrollWidth > 740) os.style.fontSize = (19 * 740 / os.scrollWidth).toFixed(1) + 'px';
}
const foot = document.getElementById('foot');
foot.textContent = "Powerball: jackpot odds 1 in 175M → 1 in 292M (Oct 2015, AP/CNN/CNBC); record $2.04B (7 Nov 2022); tickets at $20M\nand $1.1B (CNN, Sep 2025). Taiwan: Gao & Lin, RFS 2015; US, Germany: Dorn, Dorn & Sengmueller 2015. Not financial advice.";
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
// the Taiwan bars: small investors' stocks fall up to 9% on "nine percent less"; the big funds' bar comes in on the rehook and does not move
const BARH = 230;
function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.9, 0.01, 0.3), 1);
  const y = youAt(t);
  putW(youTag, proj(y[0], 2.35, y[1]), Math.max(win(t, -1, T.made, 0.01, 0.3), win(t, T.turn + 0.2, T.why + 0.3, 0.2, 0.3), win(t, T.b10 - 0.1, T.ticket10 - 0.2, 0.3, 0.25), win(t, T.maybe1 + 0.6, DUR + 1, 0.3, 0.1)), 1);
  putW(recTag, proj(JB[0], JB[1] + 1.95, JB[2]), win(t, T.beat2 + 0.05, T.made + 0.1, 0.2, 0.25), pop(t, T.beat2 + 0.05));
  // "harder, on purpose": the drum
  putW(ballsTag, proj(DRX, DRY + DRR + 2.1, DRZ), win(t, T.harder - 0.05, T.turn + 0.1, 0.18, 0.2), pop(t, T.harder - 0.05));
  putW(purpTag, proj(DRX, DRY - DRR - 0.8, DRZ + 0.6), win(t, T.purpose - 0.05, T.turn + 0.1, 0.18, 0.2), pop(t, T.purpose - 0.05));
  // the turn: small traders; on "less" you shut the laptop and head for the queue
  putW(tradersTag, proj(TABX[1] - 1.1, 2.9, TABZ - 0.4), win(t, T.traders, T.less2 + 0.1, 0.18, 0.2), pop(t, T.traders));
  putW(lessTag, proj(TABX[1], 2.9, TABZ - 0.4), win(t, T.less2 - 0.02, T.why + 0.2, 0.15, 0.2), pop(t, T.less2 - 0.02));
  putW(queueTag, proj(y[0], 2.9, y[1]), win(t, T.why + 0.3, T.b4 + 0.4, 0.18, 0.2), pop(t, T.why + 0.3));
  // the odds tile, then "rolls over"
  { const o = win(t, T.odds4 - 0.05, T.roll0 - 0.05, 0.22, 0.25); const r = oddsB.querySelector('.r'); r.style.opacity = 1; put(oddsB, W / 2, 1385, o, pop(t, T.odds4 - 0.05) * (1 + 0.05 * win(t, T.n292, T.n292 + 0.3, 0.08, 0.2))); }
  putW(rollTag, proj(JB[0], JB[1] - 2.2, JB[2] + 0.5), win(t, T.roll0 + 0.1, T.b5 + 0.25, 0.18, 0.2), pop(t, T.roll0 + 0.1));
  // the ticket stacks
  putW(stTag0, proj(STK[0][0] - 0.15, 1.45, STK[0][1]), win(t, T.sells, T.b6 + 0.2, 0.2, 0.2), pop(t, T.sells));
  putW(stTag1, proj(STK[1][0] + 0.3, stackH(1, t) + 0.7, STK[1][1]), win(t, T.eighteen + 0.15, T.b6 + 0.2, 0.2, 0.2), pop(t, T.eighteen + 0.15));
  put(sameTag, W / 2, 472, win(t, T.same5 - 0.05, T.b6 + 0.1, 0.18, 0.22), pop(t, T.same5 - 0.05));
  // Taiwan: the bars (S6), the big funds' bar on the rehook (S7)
  { const o = win(t, T.taiwan - 0.05, T.b8 + 0.05, 0.25, 0.3);
    const drop = 0.091 * eo(seg(t, T.nine - 0.05, T.less6 + 0.25)), hs = BARH * (1 - drop), fIn = seg(t, T.big7 - 0.05, T.big7 + 0.35);
    twBars[0].style.height = hs.toFixed(1) + 'px'; twVals[0].style.bottom = (hs + 12).toFixed(1) + 'px'; setTxt(twVals[0], t > T.nine - 0.05 ? '−' + Math.max(5, Math.round(drop * 1000) / 10).toFixed(1).replace('.0', '') + (t > T.less6 ? '% ' : '%') : 'normal');
    if (t > T.less6 + 0.25) setTxt(twVals[0], '−5 to −9%');
    twBars[1].style.height = (BARH * back(fIn) * (fIn > 0 ? 1 : 0)).toFixed(1) + 'px'; twCols[1].style.opacity = fIn.toFixed(2); twVals[1].style.bottom = (BARH + 12) + 'px'; setTxt(twVals[1], t > T.change ? 'no change' : '');
    twLn.style.bottom = BARH + 'px'; twLn.style.top = 'auto';
    put(TWB, W / 2, 1110, o, pop(t, T.taiwan - 0.05) * (1 + 0.04 * win(t, T.nine, T.nine + 0.3, 0.08, 0.2))); }
  put(rehookChip, W / 2, 412, win(t, T.rehook + 0.05, T.b8 - 0.05, 0.18, 0.2), pop(t, T.rehook + 0.05));
  putW(fundsTag, proj(FT[0], 80, FT[1]), win(t, T.big7 + 0.2, T.b8 - 0.05, 0.2, 0.2), pop(t, T.big7 + 0.2), 600, 860);
  // the dream
  putW(dreamTag0, proj((DRC[0][0] + DRC[1][0]) / 2, 13.9, 0), win(t, T.same8 - 0.05, T.b9 + 0.1, 0.18, 0.2), pop(t, T.same8 - 0.05), 560, 1200);
  putW(dreamTag1, proj(DRC[1][0], 14.6, DRC[1][2]), win(t, T.bigger - 0.05, T.b10 + 0.05, 0.18, 0.2), pop(t, T.bigger - 0.05), 560, 1200);
  // you in the queue: a ticket (the odds nobody reads), then your phone: the chart turns into a ticket
  { const o = win(t, T.nobody, T.some10 - 0.05, 0.2, 0.22), p = proj(y[0] - 1.0, 2.5, y[1]); place(TKCARD, Math.min(800, Math.max(280, p[0])), Math.max(760, Math.min(1000, p[1] - 140)), p[2] ? o : 0, pop(t, T.nobody) * 0.96);
    place(oddsX, Math.min(800, Math.max(280, p[0])), Math.max(760, Math.min(1000, p[1] - 140)) + 150, p[2] ? win(t, T.odds10 - 0.1, T.some10 - 0.05, 0.15, 0.2) : 0, pop(t, T.odds10 - 0.1)); }
  { const o = win(t, T.some10 - 0.05, T.b11 + 0.1, 0.2, 0.25), p = proj(y[0] + 0.9, 2.2, y[1]); const flip = seg(t, T.way - 0.25, T.way + 0.2);
    phSvg.style.opacity = (1 - flip).toFixed(2); phTk.style.opacity = flip.toFixed(2); phTk.style.transform = `scale(${(0.7 + 0.3 * back(flip)).toFixed(3)})`; setTxt(phTt, flip > 0.5 ? 'MY "TRADE"' : 'MY TRADE');
    place(PH, Math.min(820, Math.max(270, p[0] + 60)), Math.max(780, Math.min(1080, p[1] - 120)), p[2] ? o : 0, pop(t, T.some10 - 0.05)); }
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

  // the billboard and the market screen
  drawJack(t);
  { const [, , fl] = jackAt(t); jackMat.color.setScalar(1 + 0.22 * fl); jackGlow.position.set(JB[0], JB[1], JB[2] + 0.6); jackGlow.material.opacity = 0.35 * fl + 0.25 * win(t, T.bigger - 0.1, T.b10 + 0.4, 0.2, 0.4) + 0.12 * night; }
  { const lv = 1 - 0.1 * eo(seg(t, T.less2, T.less2 + 0.5)) - 0.05 * eo(seg(t, T.nine, T.less6 + 0.3)); drawMkt(lv, 0.5 * seg(t, T.leave2 + 1.0, T.leave2 + 2.0) * (1 - seg(t, T.b10, T.b10 + 0.5))); }
  postMats.forEach(m => { m.emissiveIntensity = 0.5 * night; });
  // the queue
  for (const m of Q) { const p = memAt(m, t); m.g.visible = p[4] > 0.01; if (!m.g.visible) continue;
    m.g.position.set(p[0], p[2] ? Math.abs(Math.sin(t * 11 + m.g.userData.ph)) * 0.1 : 0, p[1]);
    m.g.rotation.y = p[3] ?? m.g.rotation.y; m.g.rotation.z = p[2] ? -0.08 : 0.025 * Math.sin(t * 1.1 + m.g.userData.ph); }
  // the other traders
  TR.forEach(tr => { const p = trAt(tr, t); tr.g.position.set(p[0], p[2] ? Math.abs(Math.sin(t * 10 + tr.g.userData.ph)) * 0.09 : 0, p[1]); tr.g.rotation.y = p[3]; tr.g.rotation.z = p[2] ? -0.07 : 0.02 * Math.sin(t * 1.3 + tr.g.userData.ph); });
  // laptops: yours shuts on "less"; the others' when their owners leave
  laptops.forEach((l, i) => { const ts = i === 1 ? T.shut : TR[i ? 1 : 0].t0; const u = eio(seg(t, ts, ts + 0.35)); l.userData.lid.rotation.x = lerp(-0.32, -Math.PI / 2 + 0.06, u); l.userData.scr.material = u > 0.6 ? LAP_OFF : LAP_SCR; });
  // you
  { const y = youAt(t); youG.position.set(y[0], y[2] ? Math.abs(Math.sin(t * 12)) * 0.14 : 0, y[1]); youG.rotation.y = y[3]; youG.rotation.z = y[2] ? -0.1 : 0;
    youRing.position.set(y[0], 0.05, y[1]); youRing.scale.setScalar(1.2 + 0.08 * Math.sin(t * 5)); youRing.material.opacity = 0.85;
    YOU_MAT.emissiveIntensity = 0.12 + 0.5 * night; youLight.position.set(y[0] + 0.3, 3.6, y[1] + 0.6); youLight.intensity = 22 * night; }
  // the drum: balls tumbling; ten more drop down the chute on "harder"
  { hoop.rotation.set(t * 1.1, t * 0.7, 0);
    DB.forEach((b, i) => { let v;
      if (t < b.td) { dBalls.setMatrixAt(i, _m4.makeScale(0, 0, 0)); return; }
      const fall = t - b.td; if (fall < 0.55) { v = [0, DRY + DRR + 1.8 - fall * 4.6, 0]; if (v[1] < DRY + 0.4) v[1] = DRY + 0.4; }
      else { v = [0.75 * Math.sin(t * b.w[0] + b.a[0]), DRY - 0.25 + 0.6 * Math.sin(t * b.w[1] + b.a[1]), 0.75 * Math.sin(t * b.w[2] + b.a[2])]; const d = Math.hypot(v[0], v[1] - DRY, v[2]); if (d > DRR - 0.2) { const k = (DRR - 0.2) / d; v = [v[0] * k, DRY + (v[1] - DRY) * k, v[2] * k]; } }
      dBalls.setMatrixAt(i, _m4.makeTranslation(v[0], v[1], v[2])); });
    dBalls.instanceMatrix.needsUpdate = true; }
  // ticket stacks
  stacks.forEach((m, k) => { const h = stackH(k, t); m.visible = h > 0.02; if (m.visible) m.scale.set(1, h, 1); });
  // dream clouds: both appear (S8), the lottery's grows and the café's floats into it (S9)
  { const a0 = back(seg(t, T.trades8 - 0.1, T.trades8 + 0.4)), a1 = back(seg(t, T.tickets8 - 0.1, T.tickets8 + 0.4)), out = 1 - seg(t, T.b10 - 0.2, T.b10 + 0.4);
    const mv = eio(seg(t, T.bigger - 0.2, T.bigger + 0.8)), grow = 1 + 0.75 * eio(seg(t, T.offered - 0.1, T.bigger + 0.5));
    const p0 = [lerp(DRC[0][0], DRC[1][0], mv), lerp(DRC[0][1], DRC[1][1], mv) + 0.3 * Math.sin(t * 1.3), lerp(DRC[0][2], DRC[1][2] + 0.2, mv)], p1 = [DRC[1][0], DRC[1][1] + 0.3 * Math.sin(t * 1.1 + 1) + 0.6 * (grow - 1), DRC[1][2]];
    const sc0 = Math.max(0.001, a0 * (1 - mv) * out), sc1 = Math.max(0.001, a1 * grow * out);
    dreams[0].position.set(...p0); dreams[0].scale.setScalar(sc0); dreams[0].visible = sc0 > 0.01; dreams[1].position.set(...p1); dreams[1].scale.setScalar(sc1); dreams[1].visible = sc1 > 0.01;
    for (const d of dreams) d.quaternion.copy(camera.quaternion);
    dreamGlow[0].position.set(...p0); dreamGlow[0].material.opacity = 0.5 * sc0; dreamGlow[1].position.set(...p1); dreamGlow[1].material.opacity = 0.45 * Math.min(1, sc1) + 0.4 * (grow - 1); dreamGlow[1].scale.setScalar(9 * Math.max(0.3, sc1)); }
  // confetti
  CF.forEach((c, i) => { const tau = t - c.t0; if (tau < 0 || tau > 4.4) { cf.setMatrixAt(i, _m4.makeScale(0, 0, 0)); return; }
    const k = 2.0, g = 3.0, f = (1 - Math.exp(-k * tau)) / k; let py = c.o[1] + (c.v[1] + g / k) * f - g / k * tau; const landed = py < 0.03; if (landed) py = 0.03;
    _p.set(c.o[0] + c.v[0] * f + 0.12 * Math.sin(tau * 5 + c.ph), py, c.o[2] + c.v[2] * f); _e.set(landed ? -Math.PI / 2 : c.sp[0] * tau, landed ? 0 : c.sp[1] * tau, landed ? c.ph : c.sp[2] * tau); _q.setFromEuler(_e);
    const sc = 1 - seg(tau, 3.6, 4.4); _s.set(sc, sc, sc); cf.setMatrixAt(i, _m4.compose(_p, _q, _s)); });
  cf.instanceMatrix.needsUpdate = true;
  // traffic on the far lanes
  CARS.forEach(c => { let x = c.x0 + c.dir * 7.5 * t; x = ((x + 90) % 180 + 180) % 180 - 90; c.m.position.set(x, 0, c.z); c.m.rotation.y = c.dir > 0 ? 0 : Math.PI; });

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
  const boxes = [[-80, 80, -7.4, 0.3, 0, 13.5, 'buildings'], [-56, 56, 49.6, 58.4, 0, 12.5, 'far houses'], [FT[0] - 8.5, FT[0] + 8.5, FT[1] - 8.5, FT[1] + 8.5, 0, 80, 'funds tower'], [DRX - 1.7, DRX + 1.7, DRZ - 1.7, DRZ + 1.7, 0, DRY + DRR + 1.8, 'drum']];
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    const bx = boxes.slice(); stacks.forEach((m, k) => { const h = stackH(k, t); if (h > 0.05) bx.push([STK[k][0] - 0.5, STK[k][0] + 0.5, STK[k][1] - 0.3, STK[k][1] + 0.3, 0, h, 'tickets']); });
    for (const x of TABX) bx.push([x - 0.5, x + 0.5, TABZ - 0.5, TABZ + 0.5, 0, 1.2, 'table']);
    for (let k = 0; k < Q.length; k++) { const p = memAt(Q[k], t); bx.push([p[0] - 0.4, p[0] + 0.4, p[1] - 0.4, p[1] + 0.4, 0, 1.9, 'person']); }
    { const y = youAt(t); bx.push([y[0] - 0.4, y[0] + 0.4, y[1] - 0.4, y[1] + 0.4, 0, 1.9, 'you']); }
    for (const [x0, x1, z0, z1, y0, y1, nm] of bx) if (c.x > x0 - 0.7 && c.x < x1 + 0.7 && c.z > z0 - 0.7 && c.z < z1 + 0.7 && c.y > y0 - 0.7 && c.y < y1 + 0.7) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N',
  arrivals: Q.filter(m => m.path).map(m => r3(m.path[m.path.length - 1][0])).sort((a, b) => a - b),
  balls: DB.filter(b => b.td > 0).map(b => r3(b.td + 0.5)), rolls: ROLL.map((_, i) => r3(rollT(i))), leave: TR.map(tr => r3(tr.t0)),
  sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '900 62px Figtree', '900 70px Figtree', '900 50px Figtree', '900 56px Figtree', '800 46px Figtree', '900 40px Figtree', '800 54px Inter', '800 40px Inter', '700 30px Inter', '800 132px JBM', '800 46px JBM', '800 38px JBM', '800 28px JBM', '800 22px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 24px Inter', '700 21px Inter', '500 19px Inter', '700 20px Inter'].map(f => document.fonts.load(f)))).then(() => { drawStatic(); fitHook(); renderAt(0); window.__ready = true; });
