// Jackpot Sold Here (episode 92, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a sunny high street with two lottery shops side by side. On the left, LUCKY STAR, with a red banner
// "JACKPOT SOLD HERE!" and a queue out of the door; on the right, CORNER SHOP, the same tickets, nobody but a bored shopkeeper. You stand
// between the two. At 1.5 s confetti bursts from the banner and a woman at the empty shop's window hurries over to the queue (beat 2).
// The turn: a green arrow pops over you (one lucky trade) and you run to the back of the jackpot queue. "Here's why": two tickets float up,
// one from each door, the same odds. Texas: the queue keeps growing past you (up to +38% the week after). The lucky star over the door glows.
// India: a lottery drum rises in the road in front of the empty shop; an amber ball (you) is picked and flies to you; a green arrow, then a
// row of trades. Rehook: a medal and a spotlight. The camera rises: a sea of 1.5 million investors; the winners turn amber and keep jumping
// for six months. Back down: the shop never got good at lotteries; you think you got good at trading. At sunset the banner lifts off the
// shop and comes to hang over you: you were the lucky shop.
import * as THREE from 'three';
import { SKIN, MAT, rng, GB, person, car, lamp, bushTree, bunting, crowdGeos } from './kit.js';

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
const R = rng(20261224);
const OPEN = Object.assign({ words: 'versus', text: 'word', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
// text: word -> one giant word (WORD in script.py) holds the top band from frame 0 until the first sentence ends (T.wordOut), then lifts away;
// SH eases from 160 to 0 with it, so the captions and top labels slide back up (episode 85).
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, WRD = OPEN.text === 'word' ? (TIM.word || null) : null;
const SH0 = (BAN || BRD || WRD) ? 160 : 0; let SH = SH0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  jackpot1: wt(1, 'jackpot,') - 0.08, next1: wt(1, 'next') - 0.08, buy: wt(1, 'buy?') - 0.08,
  turn: S(2) - 0.05, lucky2: wt(2, 'lucky') - 0.08, trade2: wt(2, 'trade,') - 0.08, pick: wt(2, 'pick') - 0.08, shop2: wt(2, 'shop') - 0.08, too: wt(2, 'too.') - 0.08,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, tickets: wt(4, 'tickets') - 0.08, exactly: wt(4, 'exactly') - 0.08, same: wt(4, 'same') - 0.08, odds: wt(4, 'odds.') - 0.08,
  b5: S(5) - 0.05, texas: wt(5, 'Texas,') - 0.08, sales: wt(5, 'sales') - 0.08, jumped: wt(5, 'jumped') - 0.08, n38: wt(5, '38%') - 0.08, week: wt(5, 'week.') - 0.08,
  b6: S(6) - 0.05, luck6: wt(6, 'luck') - 0.08, stayed: wt(6, 'stayed') - 0.08, behind: wt(6, 'behind.') - 0.08,
  b7: S(7) - 0.05, india: wt(7, 'India,') - 0.08, shares7: wt(7, 'shares') - 0.08, handed: wt(7, 'handed') - 0.08, lottery7: wt(7, 'lottery.') - 0.08,
  b8: S(8) - 0.05, picked: wt(8, 'picked,') - 0.08, see: wt(8, 'see') - 0.08, jump8: wt(8, 'jump,') - 0.08, trade8: wt(8, 'trade') - 0.08, more8: wt(8, 'more.') - 0.08,
  rehook: S(9) - 0.05, proof: wt(9, 'proof') - 0.08, good9: wt(9, 'good') - 0.08,
  b10: S(10) - 0.05, researchers: wt(10, 'researchers') - 0.08, tracked: wt(10, 'tracked') - 0.08, million: wt(10, 'million') - 0.08,
  b11: S(11) - 0.05, winners: wt(11, 'Winners') - 0.08, six: wt(11, 'six') - 0.08, months: wt(11, 'months:') - 0.08, luck11: wt(11, 'luck,') - 0.08, skill: wt(11, 'skill.') - 0.08,
  b12: S(12) - 0.05, nobody: wt(12, 'Nobody') - 0.08, good12: wt(12, 'good') - 0.08, lotteries: wt(12, 'lotteries.') - 0.08, after12: wt(12, 'After') - 0.08, lucky12: wt(12, 'lucky') - 0.08, think12: wt(12, 'think') - 0.08, did: wt(12, 'did.') - 0.08,
  b13: S(13) - 0.05, maybe1: wt(13, 'Maybe', 0) - 0.1, good13: wt(13, 'good') - 0.08, maybe2: wt(13, 'Maybe', 1) - 0.1, lucky13: wt(13, 'lucky') - 0.08, shop13: wt(13, 'shop.') - 0.08,
  end: E(13),
};
T.beat2 = 1.5;                                                        // confetti from the banner; the woman at the empty shop's window hurries over
T.use = T.end + 0.3;
T.wordOut = E(1) + 0.1;                                               // text: word -> the giant word lifts away when the first sentence ends
T.run0 = T.trade2 + 0.25; T.run1 = T.why + 0.55;                      // you run from between the shops to the back of the jackpot queue
T.ball0 = T.picked - 0.3; T.ballTop = T.picked + 0.12; T.ballIn = T.see; // the picked ball: up the tube, then over to you
T.fly0 = T.maybe2; T.fly1 = T.lucky13 + 0.25;                         // the banner lifts off the shop and comes to hang over you
const shAt = t => WRD ? SH0 * (1 - eio(seg(t, T.wordOut, T.wordOut + 0.45))) : SH0;
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 110, 640);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.5, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 22, 50, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.6, 0, 0.1, 28, 30, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.7, 0xA98AC0, 0x8A5A44, 1.35, 0.1, 0.5, 34, 13, 0xFFB060, 50),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.8, 0x5A62B0, 0x3A2A40, 1.2, 0.6, 0.85, 40, 34, 0xFFF4D6, 30),
};
// one afternoon on the high street: bright through the shops and the numbers, golden over the crowd, sunset on the last two lines and the card
const SKY = [[0, 'DAY'], [T.b10, 'DAY'], [T.million + 0.8, 'GOLDEN'], [T.b12 + 0.5, 'GOLDEN'], [T.b13 - 0.2, 'SUNSET'], [DUR + 1, 'SUNSET']];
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
const GLOWTX = radial('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)');
const glowSprite = (s, col = 0xFFE0A0) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWTX, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); sp.scale.setScalar(s); scene.add(sp); return sp; };

// canvas textures (signs, banner, posters, tickets): drawn once the fonts are loaded (drawCanvases, before the first frame)
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return { cv, g: cv.getContext('2d'), tx }; }
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const ctext = (g, s, x, y, font, col, al = 'center') => { g.font = font; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };

// ───────────────────────── the street: two shops side by side (fronts at z = 0, facing +z), neighbours, pavement, road
const XA = -3.2, XB = 3.2, WS = 6.0, HG = 4.2, HT = 10.4;            // shop centres, width, ground-floor height, building height
const DOORA = -1.5, DOORB = 1.5;                                      // the two doors, next to each other in the middle
const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xD8CFBF })); ground.receiveShadow = true; scene.add(ground);
const st = new GB();
st.box(160, 0.03, 7.2, 0xE9E2D4, 0, 0.015, 3.6);                                               // pavement
for (let i = -40; i <= 40; i++) st.box(0.05, 0.035, 7.2, 0xD6CDBC, i * 1.8, 0.017, 3.6);        // paving joints
for (let j = 1; j < 4; j++) st.box(160, 0.035, 0.05, 0xD6CDBC, 0, 0.017, j * 1.8);
st.box(160, 0.16, 0.3, 0xC9C2B4, 0, 0.08, 7.25);                                               // kerb
st.box(160, 0.02, 7.8, 0x4A4E58, 0, 0.01, 11.3);                                               // road
for (let i = -26; i <= 26; i++) st.box(2.2, 0.025, 0.16, 0xF2EEE2, i * 5.0, 0.016, 11.3);      // centre line
st.box(160, 0.16, 0.3, 0xC9C2B4, 0, 0.08, 15.35); st.box(160, 0.03, 6.0, 0xE9E2D4, 0, 0.015, 18.4);   // far kerb and pavement
// the two shop units: a wall, a big window, a door, a sign band, an awning lip; the floors above with windows
const WALL_A = 0xF4E6CC, WALL_B = 0xE3ECEE;
for (const [xc, wall, trim] of [[XA, WALL_A, 0xC8423A], [XB, WALL_B, 0x2F6FB8]]) {
  st.box(WS, HT, 7.0, wall, xc, HT / 2, -3.5);                                                   // the building
  st.box(WS + 0.3, 0.4, 7.3, 0xB59E7E, xc, HT + 0.2, -3.5);                                      // parapet
  st.box(WS - 0.2, 0.7, 0.14, trim, xc, HG - 0.2, 0.08);                                         // sign band backing
  st.box(WS + 0.1, 0.12, 0.6, 0xF6EFE2, xc, HG + 0.2, 0.3);                                      // ledge
  for (let fl = 0; fl < 2; fl++) for (let k = 0; k < 3; k++) { const wx = xc + (k - 1) * 1.85, wy = 6.6 + fl * 2.2; if (xc < 0 && fl === 0) continue; st.box(1.1, 1.35, 0.1, 0x5A6878, wx, wy, 0.05); st.box(1.24, 0.12, 0.2, 0xF6EFE2, wx, wy - 0.74, 0.1); }
  if (xc < 0) for (let k = 0; k < 3; k++) { const wx = xc + (k - 1) * 1.85; st.box(1.1, 1.35, 0.1, 0x5A6878, wx, 8.8, 0.05); st.box(1.24, 0.12, 0.2, 0xF6EFE2, wx, 8.06, 0.1); }
}
st.box(0.4, HT + 0.4, 0.3, 0xD8CBB4, 0, (HT + 0.4) / 2, 0.08);                                  // the pillar between the two shops
for (const [dx, frame] of [[DOORA, 0xC8423A], [DOORB, 0x2F6FB8]]) { st.box(1.4, 2.5, 0.12, 0x3A4252, dx, 1.25, 0.04); st.box(1.6, 0.14, 0.2, frame, dx, 2.56, 0.08); for (const s of [-1, 1]) st.box(0.1, 2.6, 0.18, frame, dx + s * 0.76, 1.3, 0.08); }
for (const [wx, frame] of [[XA - 0.85, 0xC8423A], [XB + 0.85, 0x2F6FB8]]) { st.box(3.3, 0.5, 0.3, frame, wx, 0.25, 0.12); st.box(3.4, 0.1, 0.22, frame, wx, 3.0, 0.1); for (const s of [-1, 1]) st.box(0.08, 2.5, 0.16, frame, wx + s * 1.65, 1.75, 0.1); }
// neighbours on both sides (a café and a bakery front, then plain houses)
{ const br = rng(9201), cols = [0xEBDDC4, 0xD9E1E6, 0xF0D9C8, 0xDCD3BE, 0xE6CFA8, 0xE9E1D0], aw = [0x2FA39A, 0xF2B134, 0x7A4FA0, 0x4C9A62];
  for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) {
    const w = 7.4, h = 8.6 + br() * 4.2, xc = sd * (6.4 + w / 2 + i * (w + 0.2)), col = cols[(i * 2 + (sd > 0 ? 1 : 0)) % 6];
    st.box(w, h, 7.0, col, xc, h / 2, -3.5); st.box(w + 0.3, 0.4, 7.3, 0xA88A6A, xc, h + 0.2, -3.5);
    st.box(w - 0.8, 2.4, 0.1, 0x6A7888, xc, 1.7, 0.05); st.box(w - 0.4, 0.14, 1.3, aw[(i + (sd > 0 ? 2 : 0)) % 4], xc, 3.3, 0.6, 0.25, 0, 0);
    for (let fl = 0; fl * 2.2 + 6.2 < h - 0.8; fl++) for (let k = 0; k < 3; k++) { st.box(1.1, 1.3, 0.1, 0x5A6878, xc + (k - 1) * 2.1, 6.0 + fl * 2.2, 0.05); }
  }
  // a row of houses further off (seen only from above), well behind the camera of the street shots
  for (let i = -6; i <= 6; i++) { const w = 7.6, h = 7 + br() * 5; st.box(w, h, 8, cols[(i + 9) % 6], i * 8.2, h / 2, 54); st.box(w + 0.3, 0.4, 8.3, 0x9A7A5A, i * 8.2, h + 0.2, 54); }
}
const stM = st.mesh(); scene.add(stM);
// lamps and trees along the kerb, bunting from the banner
for (const x of [-11, 11]) { const m = lamp(6.0); m.position.set(x, 0, 6.6); m.rotation.y = x < 0 ? -Math.PI / 2 : -Math.PI / 2; m.castShadow = true; scene.add(m); }
{ const br = rng(9202); for (const x of [-17.5, 17.5, -31, 31]) { const m = bushTree(6.4, br); m.position.set(x, 0, 6.3); m.castShadow = true; scene.add(m); } }
const bunt = new THREE.Group(); bunt.add(bunting([-6.1, 6.4, 0.25], [-0.3, 6.4, 0.25], 14, 0.25)); bunt.add(bunting([-6.1, 6.4, 0.25], [-7.8, 4.5, 6.4], 9, 0.5)); scene.add(bunt);
// signs, banner, posters (canvas)
const SIGN_A = canvasTex(1024, 128), SIGN_B = canvasTex(1024, 128), BANNER = canvasTex(1024, 224), POST = canvasTex(512, 384);
const signM = tx => new THREE.MeshBasicMaterial({ map: tx, toneMapped: false });
const signA = new THREE.Mesh(new THREE.PlaneGeometry(WS - 0.3, 0.62), signM(SIGN_A.tx)); signA.position.set(XA, HG - 0.2, 0.16); scene.add(signA);
const signB = new THREE.Mesh(new THREE.PlaneGeometry(WS - 0.3, 0.62), signM(SIGN_B.tx)); signB.position.set(XB, HG - 0.2, 0.16); scene.add(signB);
const bannerMat = new THREE.MeshBasicMaterial({ map: BANNER.tx, toneMapped: false, side: THREE.DoubleSide });
const banner = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 1.2), bannerMat); scene.add(banner);
const BAN0 = [XA, 5.55, 0.2];
const winMats = [0, 1].map(() => new THREE.MeshLambertMaterial({ map: POST.tx, emissive: 0xFFE3A8, emissiveIntensity: 0.0 }));
for (const [wx, k] of [[XA - 0.85, 0], [XB + 0.85, 1]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.15, 2.35), winMats[k]); m.position.set(wx, 1.75, 0.2); scene.add(m); }
function drawCanvases() {
  { const g = SIGN_A.g; g.fillStyle = '#C8423A'; g.fillRect(0, 0, 1024, 128); ctext(g, '★ LUCKY STAR ★', 430, 68, '900 74px Figtree', '#FFE9B0'); rr(g, 770, 22, 220, 84, 14); g.fillStyle = '#FFF4D6'; g.fill(); ctext(g, 'LOTTO', 880, 66, '900 50px Figtree', '#C8423A'); SIGN_A.tx.needsUpdate = true; }
  { const g = SIGN_B.g; g.fillStyle = '#2F6FB8'; g.fillRect(0, 0, 1024, 128); ctext(g, 'CORNER SHOP', 400, 68, '900 74px Figtree', '#F2F6FA'); rr(g, 770, 22, 220, 84, 14); g.fillStyle = '#FFF4D6'; g.fill(); ctext(g, 'LOTTO', 880, 66, '900 50px Figtree', '#C8423A'); SIGN_B.tx.needsUpdate = true; }
  { const g = BANNER.g; g.fillStyle = '#B8202A'; g.fillRect(0, 0, 1024, 224); g.strokeStyle = '#FFE9B0'; g.lineWidth = 10; rr(g, 14, 14, 996, 196, 24); g.stroke();
    for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? '#FFE9B0' : '#FFC84A'; g.beginPath(); g.arc(40 + i * 37.7, 30, 7, 0, 7); g.fill(); g.beginPath(); g.arc(40 + i * 37.7, 194, 7, 0, 7); g.fill(); }
    ctext(g, 'JACKPOT SOLD HERE!', 512, 116, '900 96px Figtree', '#FFD34A'); BANNER.tx.needsUpdate = true; }
  { const g = POST.g; g.fillStyle = '#BFD9E6'; g.fillRect(0, 0, 512, 384); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 0, 512, 160);
    rr(g, 120, 70, 272, 230, 22); g.fillStyle = '#FFF4D6'; g.fill(); g.fillStyle = '#C8423A'; rr(g, 120, 70, 272, 70, 22); g.fill(); g.fillRect(120, 110, 272, 30);
    ctext(g, 'LOTTO', 256, 108, '900 54px Figtree', '#FFF4D6'); ctext(g, 'tickets', 256, 196, '800 44px Figtree', '#1C1C22'); ctext(g, 'here', 256, 250, '800 44px Figtree', '#1C1C22'); POST.tx.needsUpdate = true; }
  for (const k of [0, 1]) { const { g, tx } = TICKETS[k]; g.fillStyle = '#FFFDF5'; rr(g, 4, 4, 504, 248, 26); g.fill(); g.fillStyle = '#C8423A'; rr(g, 4, 4, 504, 78, 26); g.fill(); g.fillRect(4, 50, 504, 32);
    ctext(g, 'LOTTO', 256, 46, '900 48px Figtree', '#FFF4D6'); const nums = k ? ['02', '15', '19', '27', '33', '41'] : ['04', '11', '23', '30', '38', '47'];
    nums.forEach((n, i) => { g.fillStyle = '#F2EEE2'; g.beginPath(); g.arc(58 + i * 79, 150, 31, 0, 7); g.fill(); ctext(g, n, 58 + i * 79, 152, '800 30px Figtree', '#1C1C22'); });
    ctext(g, k ? 'next door' : 'jackpot shop', 256, 218, '700 30px Inter', '#6A5A48'); tx.needsUpdate = true; }
}
// the bored shopkeeper outside the empty shop
const keeper = person({ robe: 0x2F6FB8, skin: SKIN[1], short: 0x2A1E16, apron: true }); keeper.position.set(DOORB + 0.15, 0, 0.75); keeper.rotation.y = -Math.PI / 2; scene.add(keeper);

// ───────────────────────── the queue at the jackpot shop: out of the door, then left along the pavement (slot k)
const QS = 0.85, QZ0 = 0.9, CORNER = 1;
const slotP = k => k <= CORNER ? [DOORA, QZ0 + k * QS] : [DOORA - (k - CORNER) * QS, QZ0 + CORNER * QS];
const slotFace = k => k <= CORNER ? Math.PI / 2 : 0;                   // facing the door (-z) at the door, then along +x toward it
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
function walker(rr2, o = {}) { const g = new THREE.Group(), p = person(Object.assign({ robe: TOPS[Math.floor(rr2() * TOPS.length)], skin: SKIN[Math.floor(rr2() * SKIN.length)], short: HAIR[Math.floor(rr2() * HAIR.length)], s: 0.93 + rr2() * 0.12 }, o)); g.add(p); g.userData = { ph: rr2() * 6.28, p }; scene.add(g); return g; }
// members: { k: slot, path: [[t, x, z], ...] (walking in), g }. Standing members have path = null.
const Q = [];
for (let k = 0; k <= 5; k++) Q.push({ k, path: null });
// before beat 2: a man walking in from the left on frame 0; at 1.5 s the woman at the empty shop's window hurries over (beat 2)
Q.push({ k: 6, path: [[-3, -15.5, 2.65], [0.95, slotP(6)[0] + 0.5, 2.65], [1.35, slotP(6)[0], slotP(6)[1]]] });
Q.push({ k: 7, path: [[T.beat2, 4.3, 1.35], [T.beat2 + 0.45, 3.2, 2.35], [T.beat2 + 2.85, slotP(7)[0] + 0.55, 2.35], [T.beat2 + 3.25, slotP(7)[0], slotP(7)[1]]], woman: 1 });
// you are slot 8. Texas: seven more arrive behind you from the left
for (let j = 0; j < 7; j++) { const k = 9 + j, tIn = T.texas + 0.4 + j * 0.55, [sx, sz] = slotP(k); Q.push({ k, path: [[tIn - 3.0, sx - 9.5, 2.65], [tIn - 0.45, sx - 0.5, 2.65], [tIn, sx, sz]] }); }
{ const qr = rng(9203); for (const m of Q) m.g = walker(qr, m.woman ? { dress: true, robe: 0xE8508A, hair: 0x4A3222, short: undefined } : {}); }
const SLOT_YOU = 8;
function pathAt(path, t) {      // [x, z, moving, heading]
  if (t <= path[0][0]) return [path[0][1], path[0][2], 0, Math.atan2(-(path[1][2] - path[0][2]), path[1][1] - path[0][1])];
  for (let i = 0; i < path.length - 1; i++) { const a = path[i], b = path[i + 1]; if (t <= b[0]) { const u = (t - a[0]) / (b[0] - a[0]); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), 1, Math.atan2(-(b[2] - a[2]), b[1] - a[1])]; } }
  const l = path[path.length - 1]; return [l[1], l[2], 0, null];
}
function memAt(m, t) {          // [x, z, moving, heading, visible]
  const [sx, sz] = slotP(m.k), face = slotFace(m.k);
  if (!m.path) return [sx, sz, 0, face, 1];
  const t0 = m.path[0][0], last = m.path[m.path.length - 1][0];
  if (m.woman && t < t0) return [m.path[0][1], m.path[0][2], 0, Math.PI / 2, 1];        // looking in the empty shop's window until beat 2
  const p = pathAt(m.path, t), vis = t0 < 0 || m.woman ? 1 : c01((t - t0) / 0.25);
  return [p[0], p[1], p[2], t >= last ? face : p[3], vis];
}

// ───────────────────────── you: between the two shops, then a run to the back of the jackpot queue
const youG = new THREE.Group(); { const p = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }); p.material = YOU_MAT; youG.add(p); youG.userData.p = p; } scene.add(youG);
const medal = new THREE.Group(); { const b = new GB(); b.box(0.04, 0.34, 0.07, 0xC8282C, 0.27, 1.16, 0.07, 0.3, 0, 0); b.box(0.04, 0.34, 0.07, 0x2F6FD8, 0.27, 1.16, -0.07, -0.3, 0, 0); medal.add(b.mesh()); const d = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.05, 18), new THREE.MeshLambertMaterial({ color: 0xF7C200, emissive: 0xA86A00, emissiveIntensity: 0.6 })); d.rotation.z = Math.PI / 2; d.position.set(0.31, 0.95, 0); medal.add(d); } youG.add(medal);
const YOU0 = [1.15, 3.0], YP = [[T.run0, ...YOU0], [T.run0 + 0.35, 0.1, 2.95], [T.run1 - 0.4, slotP(SLOT_YOU)[0] + 0.55, 2.95], [T.run1, ...slotP(SLOT_YOU)]];
function youAt(t) {             // [x, z, moving, heading]
  if (t < T.run0) return [YOU0[0], YOU0[1], 0, -Math.PI / 2 + 0.5 * Math.sin(t * 2.3) * (1 - seg(t, T.lucky2 - 0.3, T.lucky2)) + 0.35 * seg(t, T.lucky2 - 0.3, T.run0) ];
  const p = pathAt(YP, t); return [p[0], p[1], p[2], t >= T.run1 ? slotFace(SLOT_YOU) : p[3]];
}
const youTg = (dx = 0, dy = 0, dz = 0) => t => { const p = youAt(t); return [p[0] + dx, dy, p[1] + dz]; };
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false })); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 15, 1.3); scene.add(youLight);
const youBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 60, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); scene.add(youBeam);
const spot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 1.05, 7.5, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xFFE3A0, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); scene.add(spot);

// ───────────────────────── props: the green arrow (a lucky trade), the two tickets, the lucky star, trades, the lottery drum, confetti
const GREEN_M = new THREE.MeshBasicMaterial({ color: 0x2FD27F, toneMapped: false }), RED_M = new THREE.MeshBasicMaterial({ color: 0xFF5A4E, toneMapped: false });
const arrow = new THREE.Group(); { const s = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.85, 0.26), GREEN_M); s.position.y = 0.42; const h = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.6, 4), GREEN_M); h.position.y = 1.12; h.rotation.y = Math.PI / 4; arrow.add(s, h); } scene.add(arrow);
const arrowGlow = glowSprite(2.6, 0x7CFFB4);
const TICKETS = [0, 1].map(() => canvasTex(512, 256));
const tickets = TICKETS.map(c => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.15), new THREE.MeshBasicMaterial({ map: c.tx, toneMapped: false, side: THREE.DoubleSide, transparent: true })); scene.add(m); return m; });
const TK = [[DOORA, -1.75], [DOORB, 1.75]];                           // each ticket: from its door up to in front of its shop, side by side
const ticketPos = (k, t) => { const u = eo(seg(t, T.tickets - 0.05 + k * 0.18, T.tickets + 0.85 + k * 0.18)); return [lerp(TK[k][0], TK[k][1], u), lerp(1.4, 5.85, u) + 0.08 * Math.sin(t * 2.4 + k * 2), lerp(0.9, 3.0, u)]; };
const starShape = (() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.27 : 0.62; const x = Math.cos(a) * r, y = Math.sin(a) * r; if (i) s.lineTo(x, y); else s.moveTo(x, y); } s.closePath(); return s; })();
const luckStar = new THREE.Mesh(new THREE.ExtrudeGeometry(starShape, { depth: 0.16, bevelEnabled: false }), new THREE.MeshLambertMaterial({ color: 0xFFC83A, emissive: 0xC88A00, emissiveIntensity: 0.8 })); scene.add(luckStar);
const starGlow = glowSprite(4.4, 0xFFD27A);
const STAR = [DOORA, 3.15, 1.0];
const SPARK = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.07, 0), new THREE.MeshBasicMaterial({ color: 0xFFF1B8, toneMapped: false })); scene.add(m); return { m, a: hash(i * 3.1) * 6.28, r: 0.7 + hash(i * 5.7) * 0.7, w: 0.6 + hash(i * 2.3) * 0.8, y: hash(i * 9.1) }; });
// trades: a row of small candles beside you (S8), mostly green
const CANDLES = Array.from({ length: 8 }, (_, i) => { const up = [1, 1, 0, 1, 1, 1, 0, 1][i]; const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1, 0.16), up ? GREEN_M : RED_M); scene.add(m); return { m, up, h: 0.25 + hash(i * 4.4) * 0.35 }; });
// the lottery drum (India): rises out of the road in front of the empty shop
const DC = [3.6, 3.1, 10.4], DR = 1.5;
const drumG = new THREE.Group(); scene.add(drumG);
{ const b = new GB(); b.cyl(1.4, 1.7, 0.3, 14, 0x2B3550, 0, 0.15, 0); b.cyl(0.45, 0.65, DC[1] - DR, 10, 0x8A8F96, 0, (DC[1] - DR) / 2 + 0.2, 0); b.cyl(0.8, 0.8, 0.16, 14, 0x5A5F66, 0, DC[1] - DR + 0.1, 0);
  b.cyl(0.13, 0.13, 0.4, 8, 0xE9EEF2, 0, DC[1] + DR + 0.05, 0); drumG.add(b.mesh()); }
const drumGlass = new THREE.Mesh(new THREE.SphereGeometry(DR, 28, 18), new THREE.MeshLambertMaterial({ color: 0xDDEFFF, transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide })); drumGlass.position.y = DC[1]; drumGlass.renderOrder = 3; drumG.add(drumGlass);
const hoop = new THREE.Mesh(new THREE.TorusGeometry(DR + 0.05, 0.07, 6, 40), new THREE.MeshLambertMaterial({ color: 0xF7A600 })); hoop.position.y = DC[1]; drumG.add(hoop);
const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 2.6, 12, 1, true), new THREE.MeshLambertMaterial({ color: 0xDDEFFF, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide })); tube.position.y = DC[1] + DR + 1.3; tube.renderOrder = 3; drumG.add(tube);
const NBD = 30, dBalls = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 12, 8), new THREE.MeshLambertMaterial({ color: 0xffffff }), NBD); dBalls.frustumCulled = false; drumG.add(dBalls);
const DB = []; { const r = rng(9204); for (let i = 0; i < NBD; i++) DB.push({ a: [r() * 6.28, r() * 6.28, r() * 6.28], w: [4.2 + r() * 3.4, 5.1 + r() * 3.0, 3.8 + r() * 3.6] }); }
const _col = new THREE.Color(); DB.forEach((b, i) => dBalls.setColorAt(i, _col.set(i % 5 === 2 ? 0x2FD27F : i % 7 === 3 ? 0xE0352B : 0xF6F3EC)));
const ballYou = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 12), new THREE.MeshLambertMaterial({ color: 0xF7A600, emissive: 0xF7A600, emissiveIntensity: 0.55 })); ballYou.castShadow = true; scene.add(ballYou);
const ballGlow = glowSprite(2.2, 0xFFC84A);
const bez = (a, b, c, d, u) => { const v = 1 - u; return [0, 1, 2].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]); };
// confetti: two bursts (beat 2 from the banner, the end over you)
const NCF = 480, cf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.17, 0.1), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, toneMapped: false }), NCF); cf.frustumCulled = false; scene.add(cf);
const CF = []; { const r = rng(9205), cols = [0xFFD34A, 0xE0342C, 0x3FA7E0, 0x4CC38A, 0xE8508A, 0xF6F3EC]; for (let i = 0; i < NCF; i++) { const b = i < 240 ? 0 : i < 420 ? 1 : 2; const trickle = b === 2;
    CF.push({ b, t0: trickle ? -3.6 + (i - 420) * 0.085 : (b ? T.shop13 - 0.05 : T.beat2) + r() * 0.12, v: trickle ? [(r() - 0.5) * 1.2, 0.4 + r() * 0.8, 0.3 + r() * 0.8] : [(r() - 0.5) * 5.5, 2.5 + r() * 4.5, (r() - 0.2) * 4.0], o: b === 1 ? null : [XA + (r() - 0.5) * 5.0, (trickle ? 5.0 : 5.6) + r() * 0.6, 0.5], sp: [r() * 9, r() * 9, r() * 9], ph: r() * 6.28 }); cf.setColorAt(i, _col.set(cols[i % 6])); } }
const CARS = [];                                                     // (no traffic: a car in the road passed in front of you and covered the queue)

// ───────────────────────── 1.5 million: a sea of investors spreading out from you (S10), the winners turn amber and keep jumping (S11)
const CG = crowdGeos(); const figG = new GB(); figG.add(CG.body, 0xFFFFFF); figG.add(CG.head, 0xFFFFFF, new THREE.Matrix4().makeTranslation(0, 1.43, 0));
const NCR = 6500, crowd = new THREE.InstancedMesh(figG.geo(), new THREE.MeshLambertMaterial({ color: 0xffffff }), NCR); crowd.frustumCulled = false; crowd.castShadow = false; scene.add(crowd);
const CR = []; { const r = rng(9206), base = [0xB8C2D4, 0xC6CEDC, 0xAEB8CA, 0xCFC8DA, 0xB6C6CA, 0xD6CEBE]; const YX = slotP(SLOT_YOU);
  while (CR.length < NCR) { const a = r() * 6.28, d = 1.2 + Math.pow(r(), 0.62) * 105, x = YX[0] + Math.cos(a) * d, z = YX[1] + Math.sin(a) * d * 0.9 + 6;
    if (z < 0.4 && z > -12 && Math.abs(x) < 80) continue; if (z > 49.5 && z < 58.5 && Math.abs(x) < 56) continue;
    const winner = r() < 0.24; CR.push({ x, z, d, winner, col: base[Math.floor(r() * 6)], ph: r() * 6.28, rot: r() * 6.28, tA: 0, tW: 0 }); }
  CR.forEach((c, i) => { c.tA = T.researchers + 0.15 + Math.pow(c.d / 105, 0.75) * 2.0; c.tW = T.winners + 0.05 + hash(i * 1.37) * 0.7; c.tOut = T.b12 + 0.1 + (1 - c.d / 105) * 0.25 + hash(i * 2.9) * 0.5; crowd.setColorAt(i, _col.set(c.col)); }); }
const _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler(), _c = new THREE.Color();
const AMBER = new THREE.Color(0xF7A600);

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame the target sits)
const CAM = [
  { t: 0, tg: [0, 3.2, 2.0], d: 38, az: 0, el: 12, dn: 5.5 },                                              // frame 0: both shops, the queue, you between them
  { t: T.turn - 0.1, tg: [0, 3.0, 2.3], d: 33, az: 2, el: 11, dn: 5.5 },                                   // slowly pushing in (picture: place)
  { t: T.lucky2 + 0.6, tg: youTg(-0.1, 1.4, 0.3), d: 14, az: 4, el: 7, dn: 1.0, mv: 1 },                     // the turn: you and the green arrow
  { t: T.run1, tg: youTg(0.6, 1.4, 0.3), d: 16.5, az: 8, el: 8, dn: 1.5, mv: 1 },                          // ... running to the back of the jackpot queue
  { t: T.b4 + 0.45, tg: [0, 4.4, 2.0], d: 22.5, az: 0, el: 6, dn: 0.5, mv: 1 },                            // "here's why": a ticket rising from each door
  { t: T.b5 - 0.1, tg: [0, 4.4, 2.2], d: 21.5, az: 0, el: 6, dn: 0.5 },
  { t: T.texas + 0.95, tg: [-2.0, 1.6, 3.2], d: 31, az: -4, el: 15, dn: 7, mv: 1 },                        // Texas: the queue grows past you; the empty shop
  { t: T.b6 - 0.1, tg: [-2.7, 1.6, 3.3], d: 32, az: -3, el: 15, dn: 7 },
  { t: T.luck6 + 0.55, tg: [DOORA - 0.2, 3.0, 1.2], d: 13.5, az: 8, el: 5, dn: 1.5, mv: 1 },               // the lucky star over the door
  { t: T.b7 - 0.05, tg: [DOORA - 0.2, 3.0, 1.2], d: 13, az: 10, el: 5, dn: 1.5 },
  { t: T.india + 1.25, tg: [1.2, 2.4, 6.4], d: 29, az: 18, el: 12, dn: 3.5, mv: 1 },                       // India: the drum in the road, the queue behind
  { t: T.b8 - 0.1, tg: [0.6, 2.4, 6.4], d: 29.5, az: 17, el: 12, dn: 3.5 },
  { t: T.see + 0.4, tg: [slotP(SLOT_YOU)[0] + 0.7, 1.4, slotP(SLOT_YOU)[1] + 0.3], d: 13.5, az: 12, el: 7, dn: 1.5, mv: 1 },          // picked: the ball comes to you
  { t: T.rehook - 0.05, tg: [slotP(SLOT_YOU)[0] + 1.0, 1.6, slotP(SLOT_YOU)[1] + 0.3], d: 13, az: 14, el: 7, dn: 1.5 },
  { t: T.proof + 0.25, tg: [slotP(SLOT_YOU)[0], 1.3, slotP(SLOT_YOU)[1]], d: 10.5, az: 22, el: 3, dn: 0, mv: 1 },                     // rehook: you, the medal, the spotlight
  { t: T.b10 - 0.05, tg: [slotP(SLOT_YOU)[0], 1.3, slotP(SLOT_YOU)[1]], d: 10, az: 26, el: 3, dn: 0 },
  { t: T.million + 0.35, tg: [-4, 0, 10], d: 98, az: 8, el: 60, dn: 5, mv: 1 },                            // 1.5 million: the sea of investors
  { t: T.b12 - 0.1, tg: [-4, 0, 10], d: 90, az: 18, el: 60, dn: 5 },
  { t: T.good12 + 0.25, tg: [-3.0, 3.4, 3.0], d: 27, az: 4, el: 9, dn: 3.5, mv: 1 },                       // back on the street: the shop
  { t: T.after12 + 0.1, tg: [-3.0, 3.4, 3.0], d: 26.5, az: 3, el: 9, dn: 3.5 },
  { t: T.think12 + 0.1, tg: [slotP(SLOT_YOU)[0] + 0.4, 1.3, slotP(SLOT_YOU)[1] + 0.3], d: 13, az: 6, el: 7, dn: 1.0, mv: 1 },          // ... and you
  { t: T.maybe1 + 0.6, tg: [slotP(SLOT_YOU)[0] + 0.15, 2.1, slotP(SLOT_YOU)[1] + 0.3], d: 23.5, az: 5, el: 8, dn: 5.8, mv: 1 },        // you and the banner under the last card
  { t: DUR + 0.4, tg: [slotP(SLOT_YOU)[0] + 0.1, 2.1, slotP(SLOT_YOU)[1] + 0.3], d: 22.5, az: 4, el: 8, dn: 5.8 },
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

// ───────────────────────── overlay (captions, the word, labels, boards, the last card)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null, brdEl = null, wrdEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl && e !== brdEl && e !== wrdEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }      // screen positions are written as if there were no word
let YMIN = SH ? 700 : 540;                                                     // updated every frame with SH (text: word lifts it)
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
// ── the word (OPEN text = word, 21 Dec 2026): one giant word at y 215-420 from frame 0; it lifts away when the first sentence ends (T.wordOut).
if (WRD) { const stl = document.createElement('style'); stl.textContent = `
.wrd{z-index:7;}
.wrd span{display:block;font:800 210px/1 'Figtree',sans-serif;letter-spacing:-6px;white-space:nowrap;}
.wrd .o{position:absolute;left:0;top:0;color:#12131C;-webkit-text-stroke:26px #12131C;text-shadow:0 14px 0 #12131C,0 24px 46px rgba(5,7,20,.6);}
.wrd .f{position:relative;color:#FFFFFF;}
.wrd em{font-style:normal;color:#F7A600;}
`; document.head.appendChild(stl);
  wrdEl = mk('wrd', `<span class="o">${WRD.text.replace(/&/g, '&amp;')}</span><span class="f">${WRD.text.replace(/&/g, '&amp;').replace(/([?!]+)$/, '<em>$1</em>')}</span>`); }
{ const stl = document.createElement('style'); stl.textContent = `
.mo6{width:900px;box-sizing:border-box;padding:26px 0 22px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.mo6 .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#FFD27A;}
.mo6 .rw{margin-top:18px;display:flex;align-items:flex-end;justify-content:center;gap:12px;height:112px;}
.mo6 .rw span{width:205px;text-align:right;font:700 22px/1.2 'Inter',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#fff;padding-right:8px;align-self:center;white-space:normal;}
.mo6 .rw i{display:block;width:74px;border-radius:12px 12px 6px 6px;background:rgba(255,255,255,.12);}
.mo6 .rw.w i.on{background:#F7A600;box-shadow:0 0 16px rgba(247,166,0,.6);}
.mo6 .rw.o i.on{background:#8C96A8;}
.mo6 .mn{margin-top:8px;display:flex;justify-content:center;gap:12px;padding-left:217px;}
.mo6 .mn b{width:74px;font:700 18px/1 'Inter',sans-serif;letter-spacing:.06em;color:rgba(255,255,255,.6);}
.mo6 .f{margin-top:16px;font:700 31px/1.2 'Figtree',sans-serif;color:#fff;}
.mo6 .f b{font:800 36px/1 'JBM',monospace;color:#FFC84A;margin:0 4px;}
.mo6 .f em{font-style:normal;color:#FFC84A;}
.mo6 .src{margin-top:10px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);}
.eq{z-index:4;text-align:center;}
.eq .s{font:900 150px/1 'Fraunces',serif;color:#FFC84A;text-shadow:0 0 30px rgba(247,166,0,.6),0 5px 0 rgba(5,7,20,.6);}
.eq .l{margin-top:4px;display:inline-block;font:700 24px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#1C1300;background:#F7A600;padding:12px 18px 11px;border-radius:12px;}
.tag .x{color:#FF6B5B;font-weight:900;margin-left:6px;}
`; document.head.appendChild(stl); }
const chip = mk('chip', ''), chipA = mk('chip am', 'after one lucky trade');
const youTag = mk('tag am', 'you'), nextTag = mk('tag grey', 'next door'), tradeTag = mk('tag gr', '▲ one lucky trade'), backTag = mk('tag am', 'back of the queue');
const eqEl = mk('eq', '<div class="s">=</div><div class="l">same odds</div>');
const texBoard = mk('board', '<div class="t">Texas · ticket sales at that shop</div><div class="row">up to<b>+0%</b></div><div class="src">the week after it sold a jackpot · Texas Lotto, 2000-02</div>');
const texN = texBoard.querySelector('b'), texSrc = texBoard.querySelector('.src');
const emptyTag = mk('tag grey', 'next door: empty');
const luckTag = mk('tag am', 'the luck stayed?');
const drumTag = mk('tag', 'too many buyers → a lottery');
const pickedTag = mk('tag am', 'picked!'), jumpTag = mk('tag gr', 'shares ▲'), tradesTag = mk('tag gr', 'trading more');
const rehookChip = mk('chip am', 'it feels like proof'), goodTag = mk('tag am', 'good at this?');
const milBoard = mk('board', '<div class="t">India · share lotteries</div><div class="row"><b>1.5</b>million</div><div class="src">investors tracked · 54 lotteries, 2007-12</div>');
const MO6 = mk('mo6', '<div class="t">after the draw · six months of trading</div>' +
  '<div class="rw w"><span>won shares that rose</span>' + '<i></i>'.repeat(6) + '</div>' +
  '<div class="rw o"><span>lost the draw</span>' + '<i></i>'.repeat(6) + '</div>' +
  '<div class="mn">' + ['M1', 'M2', 'M3', 'M4', 'M5', 'M6'].map(m => `<b>${m}</b>`).join('') + '</div>' +
  '<div class="f">about <b>7%</b> more trading, for six months</div><div class="src">Anagol, Balasubramaniam &amp; Ramadorai, J. of Financial Economics 2021</div>');
const moW = [...MO6.querySelectorAll('.rw.w i')], moO = [...MO6.querySelectorAll('.rw.o i')], moF = MO6.querySelector('.f');
const WH = [74, 74, 74, 74, 74, 74], OH = [69, 69, 69, 69, 69, 69];          // bar heights (px): 74 / 69 = +7.2%, the paper's six-month figure drawn flat (it gives no month-by-month numbers)
const shopTag = mk('tag grey', 'got good at lotteries?<span class="x">✗</span>'), youGood = mk('tag am', 'got good at trading?');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (wrdEl) { const w = wrdEl.querySelector('.f').offsetWidth; if (w > 960) wrdEl.querySelectorAll('span').forEach(s => { s.style.fontSize = (210 * 960 / w).toFixed(1) + 'px'; }); }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
  for (const e of [texSrc, MO6.querySelector('.src')]) if (e.scrollWidth > 720) e.style.fontSize = (19 * 720 / e.scrollWidth).toFixed(1) + 'px';
}
const foot = document.getElementById('foot');
foot.textContent = "Lottery: Texas Lotto shops, 2000-02 (Guryan & Kearney, AER 2008). Shares: India's IPO lotteries,\n1.5M investors, 2007-12 (Anagol, Balasubramaniam & Ramadorai, JFE 2021). Not financial advice.";
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

function updateUI(t) {
  SH = shAt(t); YMIN = SH0 ? 540 + 160 * SH / SH0 : 540;
  updateCaption(t);
  if (wrdEl) { const u = seg(t, T.wordOut, T.wordOut + 0.42); place(wrdEl, W / 2, 318 - 150 * eio(u), 1 - u, 1 - 0.32 * eio(u)); }
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  const y = youAt(t);
  // you (the amber one) and the shop next door
  setTxt(youTag, t > T.b10 && t < T.b12 ? 'you' : 'you');
  putW(youTag, proj(y[0], (t > T.b10 && t < T.b12 ? 3.55 : t > T.fly0 ? 2.3 : 2.35), y[1]), Math.max(win(t, -1, T.lucky2 - 0.15, 0.01, 0.2), win(t, T.million - 0.2, T.b12 + 0.2, 0.3, 0.3), win(t, T.fly1 + 0.1, DUR + 1, 0.3, 0.1)), 1);
  putW(nextTag, proj(XB, HG + 0.75, 0.2), win(t, T.next1 - 0.05, T.turn + 0.1, 0.2, 0.2), pop(t, T.next1 - 0.05));
  // the turn: one lucky trade, and you run to the back of the jackpot queue
  put(chipA, W / 2, 472, win(t, T.lucky2, T.why - 0.1, 0.2, 0.2), pop(t, T.lucky2));
  putW(tradeTag, proj(y[0], 4.15, y[1]), win(t, T.lucky2 + 0.1, T.run0 + 0.25, 0.18, 0.2), pop(t, T.lucky2 + 0.1));
  putW(backTag, proj(y[0], 2.45, y[1]), win(t, T.run1 - 0.1, T.b4 + 0.25, 0.18, 0.2), pop(t, T.run1 - 0.1));
  // both tickets: the same odds
  { const a = ticketPos(0, t), b = ticketPos(1, t), pa = proj(...a), pb = proj(...b), o = win(t, T.same - 0.05, T.b5 + 0.1, 0.2, 0.2);
    place(eqEl, (pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2 + 40, pa[2] ? o : 0, pop(t, T.same - 0.05)); }
  // Texas: up to +38% the week after
  { const o = win(t, T.texas - 0.05, T.b6 - 0.05, 0.25, 0.25), n = Math.round(38 * eo(seg(t, T.sales, T.n38 + 0.1)));
    setTxt(texN, '+' + n + '%'); put(texBoard, W / 2, 700, o, pop(t, T.texas - 0.05) * (1 + 0.06 * win(t, T.n38, T.n38 + 0.3, 0.08, 0.2))); }
  putW(emptyTag, proj(DOORB, 2.9, 0.6), win(t, T.n38 + 0.4, T.b6 - 0.05, 0.2, 0.2), pop(t, T.n38 + 0.4));
  putW(luckTag, proj(STAR[0], STAR[1] + 1.05, STAR[2]), win(t, T.luck6, T.b7 - 0.05, 0.2, 0.2), pop(t, T.luck6));
  // India: new shares by lottery
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.india, T.b8 - 0.1, 'India · new shares (IPOs)'], [T.researchers, T.b11 - 0.2, 'India · 2007-12 · 54 share lotteries']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  const dy = drumY(t);
  putW(drumTag, proj(DC[0], DC[1] + dy + DR + 3.0, DC[2]), win(t, T.handed, T.b8 + 0.2, 0.2, 0.2), pop(t, T.handed));
  putW(pickedTag, proj(y[0], 3.75, y[1]), win(t, T.ballIn - 0.05, T.jump8 + 0.1, 0.15, 0.15), pop(t, T.ballIn - 0.05));
  putW(jumpTag, proj(y[0], 4.25, y[1]), win(t, T.jump8 + 0.1, T.trade8 - 0.05, 0.15, 0.15), pop(t, T.jump8 + 0.1));
  putW(tradesTag, proj(y[0] + 1.6, 3.35, y[1] + 0.5), win(t, T.trade8 + 0.15, T.rehook - 0.1, 0.18, 0.2), pop(t, T.trade8 + 0.15));
  // rehook: it feels like proof
  put(rehookChip, W / 2, 412, win(t, T.proof - 0.05, T.b10 - 0.05, 0.18, 0.2), pop(t, T.proof - 0.05));
  putW(goodTag, proj(y[0], 2.15, y[1]), win(t, T.good9, T.b10 - 0.05, 0.18, 0.2), pop(t, T.good9));
  // 1.5 million; six months
  put(milBoard, W / 2, 1080, win(t, T.tracked, T.b11 - 0.05, 0.25, 0.25), pop(t, T.tracked));
  { const o = win(t, T.winners - 0.05, T.b12 + 0.1, 0.25, 0.25);
    moW.forEach((e, i) => { const on = t >= T.six + i * 0.14; setCls(e, on ? 'on' : ''); e.style.height = (on ? WH[i] * (0.9 + 0.1 * back(seg(t, T.six + i * 0.14, T.six + i * 0.14 + 0.3))) : 10) + 'px'; });
    moO.forEach((e, i) => { const on = t >= T.six + 0.07 + i * 0.14; setCls(e, on ? 'on' : ''); e.style.height = (on ? OH[i] : 10) + 'px'; });
    const lk = t >= T.luck11; const fh = lk ? 'luck, mistaken for <em>skill</em>' : 'about <b>7%</b> more trading, for six months'; if (moF.innerHTML !== fh) moF.innerHTML = fh;
    put(MO6, W / 2, 1080, o, pop(t, T.winners - 0.05) * (1 + 0.05 * win(t, T.luck11, T.luck11 + 0.3, 0.08, 0.2))); }
  // the hit: the shop never got good at lotteries; you think you got good at trading
  putW(shopTag, proj(BAN0[0], BAN0[1] + 1.15, BAN0[2]), win(t, T.good12 - 0.1, T.think12 - 0.2, 0.2, 0.25), pop(t, T.good12 - 0.1));
  putW(youGood, proj(y[0], 2.7, y[1]), win(t, T.think12, T.maybe1 + 0.1, 0.2, 0.2), pop(t, T.think12));
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 760, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
const drumY = t => t < T.b7 - 0.3 ? -9 : -9 * (1 - eo(seg(t, T.b7 - 0.25, T.india + 0.8))) - 9 * eio(seg(t, T.rehook + 0.6, T.rehook + 1.8));
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  const crowdOn = t > T.researchers && t < T.b12 + 1.2;

  // the queue
  for (const m of Q) { const p = memAt(m, t); m.g.visible = p[4] > 0.01; if (!m.g.visible) continue;
    m.g.position.set(p[0], p[2] ? Math.abs(Math.sin(t * 10 + m.g.userData.ph)) * 0.08 : 0, p[1]); m.g.scale.setScalar(p[4]);
    m.g.rotation.y = p[3] ?? m.g.rotation.y; m.g.rotation.z = p[2] ? -0.06 : 0.025 * Math.sin(t * 1.1 + m.g.userData.ph); }
  keeper.rotation.z = 0.04 * Math.sin(t * 0.8); keeper.scale.y = 1 + 0.03 * Math.max(0, Math.sin(t * 0.6 - 1.2));
  // you
  { const y = youAt(t); youG.position.set(y[0], y[2] ? Math.abs(Math.sin(t * 13)) * 0.16 : 0, y[1]); youG.rotation.y = y[3]; youG.rotation.z = y[2] ? -0.1 : 0;
    const proud = seg(t, T.proof, T.proof + 0.4) * (1 - seg(t, T.maybe2, T.maybe2 + 0.6)); youG.scale.setScalar(1 + 0.12 * proud);
    medal.visible = t > T.proof - 0.05 && t < T.maybe2 + 0.4; medal.scale.setScalar(medal.visible ? back(seg(t, T.proof - 0.05, T.proof + 0.3)) * (1 - seg(t, T.maybe2, T.maybe2 + 0.4)) + 0.001 : 1);
    const far = win(t, T.researchers, T.b12 + 0.3, 0.6, 0.6);
    youRing.position.set(y[0], 0.05, y[1]); youRing.scale.setScalar((1.25 + 0.08 * Math.sin(t * 5)) * (1 + 5 * far)); youRing.material.opacity = 0.85;
    YOU_MAT.emissiveIntensity = 0.12 + 0.5 * night + 0.5 * far; youLight.position.set(y[0] + 0.3, 3.6, y[1] + 0.6); youLight.intensity = 26 * night + 10 * seg(t, T.fly1 - 0.3, T.fly1 + 0.5);
    youBeam.position.set(y[0], 30, y[1]); youBeam.material.opacity = 0.5 * far; youBeam.visible = far > 0.01;
    spot.position.set(y[0], 3.75, y[1]); spot.material.opacity = 0.16 * win(t, T.proof - 0.1, T.b10 + 0.3, 0.3, 0.4); spot.visible = spot.material.opacity > 0.005; }
  // the green arrow: one lucky trade (S2), the shares jump (S8)
  { const y = youAt(t), a1 = win(t, T.lucky2 - 0.02, T.run0 + 0.3, 0.05, 0.25), a2 = win(t, T.jump8 - 0.02, T.trade8 + 0.2, 0.05, 0.25), a = Math.max(a1, a2);
    const t0 = a2 > a1 ? T.jump8 - 0.02 : T.lucky2 - 0.02; arrow.visible = a > 0.01; arrowGlow.material.opacity = 0.7 * a;
    if (arrow.visible) { const sc = back(seg(t, t0, t0 + 0.35)) * a; arrow.position.set(y[0], 2.55 + 0.5 * eo(seg(t, t0, t0 + 0.6)), y[1]); arrow.scale.setScalar(Math.max(0.001, sc)); arrow.rotation.y = t * 1.6; arrowGlow.position.set(y[0], 3.3, y[1]); } }
  // the two tickets
  tickets.forEach((m, k) => { const o = win(t, T.tickets - 0.05 + k * 0.18, T.b5 + 0.15, 0.15, 0.3); m.visible = o > 0.01; if (!m.visible) return; const p = ticketPos(k, t); m.position.set(...p); m.scale.setScalar(Math.max(0.001, 1.15 * o * back(seg(t, T.tickets - 0.05 + k * 0.18, T.tickets + 0.35 + k * 0.18)))); m.rotation.set(0, 0.12 * Math.sin(t * 1.7 + k * 3), 0.05 * Math.sin(t * 2.1 + k)); m.material.opacity = 1;
    const gl = win(t, T.same, T.b5, 0.2, 0.3); m.material.color.setScalar(1 + 0.25 * gl); });
  // the lucky star over the door
  { const o = win(t, T.luck6 - 0.1, T.b7 + 0.2, 0.2, 0.35); luckStar.visible = o > 0.01; starGlow.material.opacity = 0.8 * o * (0.8 + 0.2 * Math.sin(t * 7));
    if (luckStar.visible) { luckStar.position.set(STAR[0], STAR[1] + 0.12 * Math.sin(t * 2.2), STAR[2]); luckStar.scale.setScalar(Math.max(0.001, back(seg(t, T.luck6 - 0.1, T.luck6 + 0.3)) * o)); luckStar.rotation.y = 0.5 * Math.sin(t * 1.4); }
    starGlow.position.set(STAR[0], STAR[1] + 0.1, STAR[2] + 0.2);
    SPARK.forEach(p => { p.m.visible = o > 0.01; if (!p.m.visible) return; const a = p.a + t * p.w * 1.6; p.m.position.set(STAR[0] + Math.cos(a) * p.r, STAR[1] - 0.2 + ((t * 0.5 + p.y) % 1) * 1.4, STAR[2] + Math.sin(a) * p.r * 0.6); p.m.scale.setScalar(o * (0.6 + 0.6 * Math.sin(t * 9 + p.a))); p.m.rotation.set(t * 3, t * 2, 0); }); }
  // trades beside you
  { const y = youAt(t); CANDLES.forEach((c, i) => { const t0 = T.trade8 + i * 0.13, o = win(t, t0, T.rehook + 0.2, 0.05, 0.3); c.m.visible = o > 0.01; if (!c.m.visible) return; const h = c.h * back(seg(t, t0, t0 + 0.25)) * o; c.m.scale.set(1, Math.max(0.001, h), 1); c.m.position.set(y[0] + 0.75 + i * 0.26, 2.45 + (c.up ? 0.05 * i : 0.05 * i - 0.1) + h / 2, y[1] + 0.55); }); }
  // the lottery drum and your ball
  { const dy = drumY(t); drumG.visible = dy > -8.9; drumG.position.set(DC[0], dy, DC[2]); hoop.rotation.set(t * 1.1, t * 0.7, 0);
    if (drumG.visible) { DB.forEach((b, i) => { let v = [1.15 * Math.sin(t * b.w[0] + b.a[0]), -0.4 + 0.9 * Math.sin(t * b.w[1] + b.a[1]), 1.15 * Math.sin(t * b.w[2] + b.a[2])]; const L = Math.hypot(...v); if (L > DR - 0.3) v = v.map(c => c * (DR - 0.3) / L); dBalls.setMatrixAt(i, _m4.makeTranslation(v[0], DC[1] + v[1], v[2])); }); dBalls.instanceMatrix.needsUpdate = true; }
    const y = youAt(t), top = [DC[0], DC[1] + dy + DR + 2.7, DC[2]], over = [y[0], 3.05, y[1]];
    let bp = null;
    if (t >= T.ball0 && t < T.ballTop) { const u = eio(seg(t, T.ball0, T.ballTop)); bp = [DC[0], lerp(DC[1] + dy + DR - 0.3, top[1], u), DC[2]]; }
    else if (t >= T.ballTop && t < T.ballIn) { const u = seg(t, T.ballTop, T.ballIn); bp = bez(top, [top[0], top[1] + 3.0, top[2]], [over[0] + 1.5, over[1] + 4.0, over[2] + 1.0], over, u * u * (3 - 2 * u)); }
    else if (t >= T.ballIn && t < T.jump8 + 0.3) { const b = Math.abs(Math.sin((t - T.ballIn) * 10)) * 0.25 * Math.exp(-(t - T.ballIn) * 4); bp = [over[0], over[1] + b, over[2]]; }
    ballYou.visible = !!bp; ballGlow.material.opacity = bp ? 0.85 : 0;
    if (bp) { const sc = t > T.jump8 ? 1 - seg(t, T.jump8, T.jump8 + 0.3) : 1; ballYou.position.set(...bp); ballYou.scale.setScalar(Math.max(0.001, sc)); ballGlow.position.set(...bp); } }
  // the banner: on the shop, flashing at beat 2; at the end it lifts off and comes to hang over you
  { const y = youAt(t), dest = [y[0] + 0.1, 3.6, y[1] + 0.35]; let p = BAN0, sc = 1;
    if (t >= T.fly0) { const u = eio(seg(t, T.fly0, T.fly1)); p = bez(BAN0, [BAN0[0] - 0.4, BAN0[1] + 2.6, BAN0[2] + 1.0], [dest[0] + 1.2, dest[1] + 2.6, dest[2]], dest, u); sc = lerp(1, 0.62, u); if (t > T.fly1) p = [dest[0], dest[1] + 0.08 * Math.sin((t - T.fly1) * 3), dest[2]]; }
    banner.position.set(...p); banner.scale.setScalar(sc); banner.rotation.set(0, t >= T.fly0 ? 0.1 * Math.sin((t - T.fly0) * 2.5) * (1 - seg(t, T.fly1, T.fly1 + 1)) : 0, t >= T.fly0 && t < T.fly1 ? 0.12 * Math.sin((t - T.fly0) * 5) : 0);
    const fl = win(t, T.beat2, T.beat2 + 1.2, 0.04, 0.5) * (0.5 + 0.5 * Math.sin((t - T.beat2) * 22)); bannerMat.color.setScalar(1 + 0.35 * fl + 0.2 * seg(t, T.fly1 - 0.3, T.fly1 + 0.4)); }
  winMats.forEach(m => { m.emissiveIntensity = 0.55 * night; });
  // confetti
  { const y = youAt(t);
    CF.forEach((c, i) => { const tau = t - c.t0; if (tau < 0 || tau > 4.2) { cf.setMatrixAt(i, _m4.makeScale(0, 0, 0)); return; }
      const o = c.o || [y[0] + (hash(i) - 0.5) * 0.6, 4.6, y[1] + 0.2], k = 2.0, g = 3.0, f = (1 - Math.exp(-k * tau)) / k;
      let py = o[1] + (c.v[1] + g / k) * f - g / k * tau; const landed = py < 0.03; if (landed) py = 0.03;
      _p.set(o[0] + c.v[0] * f + 0.12 * Math.sin(tau * 5 + c.ph), py, o[2] + c.v[2] * f); _e.set(landed ? -Math.PI / 2 : c.sp[0] * tau, landed ? 0 : c.sp[1] * tau, landed ? c.ph : c.sp[2] * tau); _q.setFromEuler(_e);
      const sc = 1 - seg(tau, 3.4, 4.2); _s.set(sc, sc, sc); cf.setMatrixAt(i, _m4.compose(_p, _q, _s)); });
    cf.instanceMatrix.needsUpdate = true; }
  // cars (gone while the crowd fills the street)
  { const away = win(t, T.researchers - 0.4, T.b12 + 0.6, 0.4, 0.4); CARS.forEach(c => { let x = c.x0 + c.dir * 8.5 * t; x = ((x + 110) % 220 + 220) % 220 - 110; c.m.position.set(x, 0, c.z + (c.dir > 0 ? 0 : 0)); c.m.rotation.y = c.dir > 0 ? 0 : Math.PI; c.m.visible = away < 0.5; }); }
  // the crowd: 1.5 million investors (a few thousand figures), the winners amber and jumping
  crowd.visible = crowdOn;
  if (crowdOn) { CR.forEach((c, i) => { const a = back(seg(t, c.tA, c.tA + 0.35)) * (1 - seg(t, c.tOut, c.tOut + 0.4)); if (a <= 0.001) { crowd.setMatrixAt(i, _m4.makeScale(0, 0, 0)); return; }
      const w = c.winner && t > c.tW, jump = w ? Math.abs(Math.sin(t * 6.5 + c.ph)) * 0.55 * seg(t, T.six - 0.2, T.six + 0.4) : Math.abs(Math.sin(t * 2 + c.ph)) * 0.04;
      _p.set(c.x, jump, c.z); _e.set(0, c.rot, 0); _q.setFromEuler(_e); _s.set(a, a, a); crowd.setMatrixAt(i, _m4.compose(_p, _q, _s));
      if (c.winner) { const u = seg(t, c.tW, c.tW + 0.25); _c.set(c.col).lerp(AMBER, u); crowd.setColorAt(i, _c); } });
    crowd.instanceMatrix.needsUpdate = true; if (crowd.instanceColor) crowd.instanceColor.needsUpdate = true; }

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
  const boxes = [[-80, 80, -7.4, 0.3, 0, 13.5, 'buildings'], [-56, 56, 49.6, 58.4, 0, 12.5, 'far houses']];
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    const bx = boxes.slice(); if (drumY(t) > -8.9) bx.push([DC[0] - DR, DC[0] + DR, DC[2] - DR, DC[2] + DR, 0, DC[1] + drumY(t) + DR + 2.9, 'drum']);
    for (let k = 0; k < Q.length; k++) { const p = memAt(Q[k], t); if (p[4] > 0.5) bx.push([p[0] - 0.4, p[0] + 0.4, p[1] - 0.4, p[1] + 0.4, 0, 1.9, 'person']); }
    for (const [x0, x1, z0, z1, y0, y1, nm] of bx) if (c.x > x0 - 0.7 && c.x < x1 + 0.7 && c.z > z0 - 0.7 && c.z < z1 + 0.7 && c.y > y0 - 0.7 && c.y < y1 + 0.7) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N',
  arrivals: Q.filter(m => m.path).map(m => r3(m.path[m.path.length - 1][0])).sort((a, b) => a - b),
  candles: CANDLES.map((c, i) => [r3(T.trade8 + i * 0.13), c.up]), months: [0, 1, 2, 3, 4, 5].map(i => r3(T.six + i * 0.14)),
  sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 210px Figtree', '900 96px Figtree', '900 74px Figtree', '900 54px Figtree', '800 44px Figtree', '800 30px Figtree', '700 30px Inter', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '900 150px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '800 58px JBM', '800 22px Inter', '700 19px Inter'].map(f => document.fonts.load(f)))).then(() => { drawCanvases(); fitHook(); renderAt(0); window.__ready = true; });
