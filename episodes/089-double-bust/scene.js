// Double Bust (episode 89, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: the casino hall of episodes 77 and 84 under its glass roof, in daylight, now with a blackjack table in the
// middle (a green half-moon, the dealer behind it, five players round the curve; you, amber with a ring, in the middle seat). On frame 0 the
// dealer's card is already flying to your hand: 26, BUST. On beat 2 he turns his hidden card and draws: 25, he busts too, and still his rake
// takes your chips while the players who stood get paid. At the turn a big screen rises behind the dealer: a trade that dips through a red
// line (OUT) and then climbs (called it). "Here's why": the board shows the order (1 you, 2 the dealer); a new hand, you bust and lose while
// his card is still face down. Copy his every move: the board, same rules, still -5.7 cents a dollar. Leverage makes you go first: your chips
// get a 10x tag, the chart dips to the red line, your stack vanishes, the market plays on; rehook: it climbs, like you said, your arms go up,
// OUT FIRST. Ten times on a coin moving 3% a day: random paths, some hit the red line; the floor fills with a hundred months: half end down
// (grey), and of the months that end up, one in five is red (out first). At the table a big dollar coin: going first costs six cents at
// the table, the whole dollar at 10x. Golden, then sunset light; you step back from the table while the dealer deals the next hand.
import * as THREE from 'three';
import { SKIN, rng, GB, person, crowdGeos, palm, armsUp } from './kit.js';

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
  bust1: wt(1, 'bust'), dealer1: wt(1, 'dealer'), busts1: wt(1, 'busts'), too1: wt(1, 'too'), still1: wt(1, 'still'), takes1: wt(1, 'takes'), chips1: wt(1, 'chips'),
  turn: S(2) - 0.05, trades2: wt(2, 'trades'), called2: wt(2, 'called'), right2: wt(2, 'right'), same2: wt(2, 'same'),
  how: S(3) - 0.05,
  b4: S(4) - 0.05, play4: wt(4, 'play'), first4: wt(4, 'first'), bust4: wt(4, 'bust'), lost4: wt(4, 'lost'), before4: wt(4, 'before'), turns4: wt(4, 'turns'), card4: wt(4, 'card'),
  b5: S(5) - 0.05, copy5: wt(5, 'copy'), every5: wt(5, 'every'), move5: wt(5, 'move'), still5: wt(5, 'still'), lose5: wt(5, 'lose'), six5: wt(5, 'six'), cents5: wt(5, 'cents'), dollar5: wt(5, 'dollar'),
  b6: S(6) - 0.05, lev6: wt(6, 'leverage'), first6: wt(6, 'first'),
  b7: S(7) - 0.05, price7: wt(7, 'price'), dips7: wt(7, 'dips'), margin7: wt(7, "margin's"), gone7: wt(7, 'gone'), market7: wt(7, 'market'), plays7: wt(7, 'plays'),
  rehook: S(8) - 0.05, climbs8: wt(8, 'climbs'), said8: wt(8, 'said'), so8: wt(8, 'so'), right8: wt(8, 'right'),
  b9: S(9) - 0.05, ten9: wt(9, 'ten'), lev9: wt(9, 'leverage'), coin9: wt(9, 'coin'), three9: wt(9, 'three'), day9: wt(9, 'day'),
  b10: S(10) - 0.05, months10: wt(10, 'months'), right10: wt(10, 'right'), one10: wt(10, 'one'), five10: wt(10, 'five'), out10: wt(10, 'out'), first10: wt(10, 'first'),
  b11: S(11) - 0.05, table11: wt(11, 'table'), going11: wt(11, 'going'), six11: wt(11, 'six'), cents11: wt(11, 'cents'), ten11: wt(11, 'ten'), whole11: wt(11, 'whole'), dollar11: wt(11, 'dollar'),
  b12: S(12) - 0.05, maybe1: wt(12, 'maybe', 0), right12: wt(12, 'right'), maybe2: wt(12, 'maybe', 1), went12: wt(12, 'went'),
  end: E(12),
};
T.beat2 = Math.min(1.7, Math.max(1.35, T.busts1 + 0.2));                                     // the dealer's third card lands: he busts too
T.flip = T.busts1 - 0.1;                                                                       // his hidden card turns over
T.rake = T.takes1 - 0.1;                                                                       // his rake pulls your chips to the rack
T.paid = T.takes1 + 0.15;                                                                      // the players who stood get paid
T.bet2 = T.how + 0.15;                                                                         // a new bet, a new hand for the replay
T.hit2 = T.bust4 - 0.35;                                                                       // replay: your third card flies
T.rake2 = T.lost4 - 0.1;                                                                       // replay: your chips go while his card is face down
T.bet3 = T.b5 + 0.3;                                                                           // a new stack on your spot (it gets the 10x tag)
T.gone = T.gone7 - 0.05;                                                                       // your stack vanishes: the margin is gone
T.use = T.end + 0.3;
T.leave = T.maybe1 + 0.15;                                                                     // you step back from the table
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
// one afternoon under the glass: bright through the whole story, golden from the hit line, sunset on the last line
const SKY = [[0, 'DAY'], [T.b11 - 0.3, 'DAY'], [T.ten11, 'GOLDEN'], [T.maybe1 - 0.1, 'GOLDEN'], [T.maybe2 + 1.6, 'SUNSET'], [DUR + 1, 'SUNSET']];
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

// ───────────────────────── the hall: 36 x 30 m under a glass roof (x -18..18, z -14..16, roof at y 11) (episodes 77 and 84)
const HX = 18, HZ0 = -14, HZ1 = 16, HH = 11;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x8E3440 })); floor.receiveShadow = true; scene.add(floor);
const hall = new GB(), hallNS = new GB();
for (let x = -HX + 1.5; x < HX; x += 3) hall.box(0.08, 0.012, HZ1 - HZ0, 0xC99A4A, x, 0.006, (HZ0 + HZ1) / 2);
for (let z = HZ0 + 1.5; z < HZ1; z += 3) hall.box(2 * HX, 0.012, 0.08, 0xC99A4A, 0, 0.006, z);
for (let x = -HX + 3; x < HX; x += 3) for (let z = HZ0 + 3; z < HZ1; z += 3) hall.box(0.34, 0.014, 0.34, 0xD9B260, x, 0.007, z, 0, Math.PI / 4, 0);
hall.box(4.4, 0.02, 12, 0xA8404C, 0, 0.012, 8.2);                                               // a runner towards the table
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
// rows of slot machines along the side walls (screens lit), palms in gold planters, four roulette tables with onlookers
const SLOT_M = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
{ const sb = new GB(), sl = new GB(); for (const sx of [-1, 1]) for (let z = HZ0 + 2.2; z < HZ1 - 2; z += 1.25) { if (z > -3 && z < 3.5) continue; const x = sx * (HX - 1.2);
    sb.box(1.0, 1.9, 1.0, 0x3A2F4A, x, 0.95, z); sb.box(1.1, 0.25, 1.1, 0xC9A24A, x, 1.98, z); sb.box(0.5, 0.06, 0.9, 0x2A2236, x - sx * 0.55, 1.0, z);
    sl.box(0.06, 0.62, 0.72, [0x7FD3FF, 0xFF7AB0, 0xFFD27A, 0x8AF0B0][Math.abs(Math.round(z * 3)) % 4], x - sx * 0.52, 1.45, z); }
  scene.add(sb.mesh()); scene.add(new THREE.Mesh(sl.geo(), SLOT_M)); }
{ const pr = rng(8902), pb = new GB(); for (const [x, z] of [[-15.5, -11.5], [15.5, -11.5], [-15.5, 13], [15.5, 13]]) { pb.cyl(0.8, 0.6, 1.0, 10, 0xC9A24A, x, 0.5, z); const p = palm(5.2, pr); p.position.set(x, 0.95, z); scene.add(p); } scene.add(pb.mesh()); }
const TABLES2 = [[-9.5, -6.5], [9.5, -7.0], [-10.2, -0.6], [10.2, -0.2]];
{ const b = new GB(); for (const [cx, cz] of TABLES2) { b.box(3.4, 0.12, 1.5, 0x1E7A4A, cx, 0.88, cz); b.box(3.6, 0.1, 1.7, 0x5A3418, cx, 0.8, cz); b.cyl(0.5, 0.55, 0.22, 16, 0x5A3418, cx - 1.2, 0.98, cz); b.cyl(0.42, 0.42, 0.05, 16, 0xC8423A, cx - 1.2, 1.1, cz); for (const [dx, dz] of [[-1.4, -0.6], [1.4, -0.6], [-1.4, 0.6], [1.4, 0.6]]) b.box(0.14, 0.78, 0.14, 0x3E2412, cx + dx, 0.39, cz + dz); } scene.add(b.mesh()); }

// ───────────────────────── the blackjack table: a half-moon, the straight edge (dealer side) at z = -0.75, the curve towards +z
const CZ = -0.75, R = 1.75, FY = 0.905;                                                        // centre of the curve, radius, felt height
const seatAt = (deg, r) => [Math.sin(deg * Math.PI / 180) * r, CZ + Math.cos(deg * Math.PI / 180) * r];
const SEATS = [-64, -32, 0, 32, 64], ME = 2;                                                    // five seats; yours is the middle one
{ const b = new GB();
  b.add(new THREE.CylinderGeometry(R + 0.05, R + 0.05, 0.12, 40, 1, false, -Math.PI / 2, Math.PI), 0x5A3418, new THREE.Matrix4().makeTranslation(0, 0.82, CZ));           // the wooden top
  b.add(new THREE.TorusGeometry(R, 0.085, 8, 40, Math.PI), 0x2A1A12, new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(0, 0.9, CZ));                       // the padded rail
  b.box(2 * R + 0.25, 0.16, 0.36, 0x3E2412, 0, 0.84, CZ - 0.16);                                                                                                  // the dealer's edge
  b.box(1.5, 0.72, 0.5, 0x3E2412, 0, 0.38, CZ + 0.35); b.box(2.6, 0.08, 0.9, 0x2A1A12, 0, 0.04, CZ + 0.4);                                                            // the base
  b.box(1.3, 0.06, 0.24, 0x2A1A12, 0, FY + 0.02, CZ + 0.02);                                                                                                      // the chip rack's tray
  b.box(0.2, 0.12, 0.32, 0x3A2A1E, 0.82, FY + 0.06, CZ + 0.18, 0, -0.3, 0.1); b.box(0.15, 0.015, 0.06, 0xF4EFE6, 0.84, FY + 0.12, CZ + 0.32, 0, -0.3, 0.1);        // the card shoe
  scene.add(b.mesh()); }
// the felt: a half disc with a canvas (betting circles, the printed lines every table has)
const FELT = canvasTex(1024, 1024);
{ const g = FELT.g; g.fillStyle = '#1E7A4A'; g.fillRect(0, 0, 1024, 1024);
  const arcText = (s, rad, font, col, span) => { g.save(); g.font = font; g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; const n = s.length; for (let k = 0; k < n; k++) { const a = Math.PI / 2 + span / 2 - (k + 0.5) / n * span; g.save(); g.translate(512 + Math.cos(a) * rad, 512 + Math.sin(a) * rad); g.rotate(a - Math.PI / 2); g.fillText(s[k], 0, 0); g.restore(); } g.restore(); };
  arcText('BLACKJACK PAYS 3 TO 2', 300, '900 40px Figtree', '#F7D27A', 1.25);
  arcText('DEALER MUST DRAW TO 16 AND STAND ON ALL 17s', 222, '800 22px Figtree', 'rgba(255,255,255,.85)', 1.75);
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 4; g.beginPath(); g.arc(512, 512, 268, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  for (const d of SEATS) { const a = Math.PI / 2 - d * Math.PI / 180, x = 512 + Math.cos(a) * 1.42 / R * 512, y = 512 + Math.sin(a) * 1.42 / R * 512; g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, 34, 0, 7); g.stroke(); }
  FELT.tx.needsUpdate = true; }
const felt = new THREE.Mesh(new THREE.CircleGeometry(R - 0.02, 48, Math.PI, Math.PI).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: FELT.tx }));
felt.position.set(0, FY, CZ); felt.receiveShadow = true; scene.add(felt);

// ───────────────────────── cards: two-sided, lying on the felt, the top of the face towards the dealer (readable from the players' side)
const CW = 0.13, CH2 = 0.185;
function faceTex(rank, suit) { const c = canvasTex(128, 182), g = c.g; rr(g, 2, 2, 124, 178, 12); g.fillStyle = '#FBF8F2'; g.fill(); g.strokeStyle = '#C9C2B4'; g.lineWidth = 3; g.stroke();
  const red = suit === '♥' || suit === '♦', col = red ? '#D8213A' : '#1C1C22'; ctext(g, rank, 34, 34, '900 44px Figtree', col); ctext(g, suit, 34, 72, '900 30px Figtree', col); ctext(g, suit, 70, 120, '900 76px Figtree', col); c.tx.needsUpdate = true; return c.tx; }
const BACK_TX = (() => { const c = canvasTex(128, 182), g = c.g; rr(g, 2, 2, 124, 178, 12); g.fillStyle = '#FBF8F2'; g.fill(); rr(g, 10, 10, 108, 162, 8); g.fillStyle = '#B8283A'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 3; for (let k = -10; k < 20; k++) { g.beginPath(); g.moveTo(10 + k * 14, 10); g.lineTo(10 + k * 14 + 162, 172); g.stroke(); g.beginPath(); g.moveTo(118 - k * 14, 10); g.lineTo(118 - k * 14 - 162, 172); g.stroke(); } c.tx.needsUpdate = true; return c.tx; })();
const CARDG = new THREE.PlaneGeometry(CW, CH2).rotateX(-Math.PI / 2), BACKG = new THREE.PlaneGeometry(CW, CH2).rotateX(Math.PI / 2);
const backM = new THREE.MeshLambertMaterial({ map: BACK_TX });
function card(rank, suit) { const g = new THREE.Group(); const f = new THREE.Mesh(CARDG, new THREE.MeshLambertMaterial({ map: faceTex(rank, suit) })); const b = new THREE.Mesh(BACKG, backM); f.position.y = b.position.y = 0.0; b.position.y = -0.001; g.add(f, b); f.castShadow = b.castShadow = true; g.visible = false; scene.add(g); return g; }
const SHOE = [0.78, FY + 0.2, CZ + 0.18];
const youCardPos = k => { const [x, z] = seatAt(0, 1.08); return [x - 0.09 + k * 0.075, FY + 0.003 + k * 0.002, z - k * 0.02]; };
const dlrCardPos = k => [-0.16 + k * 0.15, FY + 0.003 + k * 0.002, CZ + 0.42];
// hand A (frame 0): you 10 and 6, the dealer's card flies in: K = 26; the dealer shows 6, turns a 10, draws a 9 = 25
// hand B (the replay, "you play first"): you 9 and 7, then a Q = 26; the dealer's second card stays face down
const HA = { you: [card('10', '♠'), card('6', '♥'), card('K', '♣')], dl: [card('6', '♦'), card('10', '♣'), card('9', '♠')] };
const HB = { you: [card('9', '♣'), card('7', '♦'), card('Q', '♥')], dl: [card('5', '♠'), card('J', '♦')] };
const OTHER = [1, 3, 4, 0].map((si, k) => { const [x, z] = seatAt(SEATS[si], 1.08); const rk = [['8', '♥', 'J', '♠'], ['10', '♦', '7', '♣'], ['A', '♠', '6', '♣'], ['9', '♥', '9', '♦']][k]; return [card(rk[0], rk[1]), card(rk[2], rk[3])].map((c, j) => ({ c, x: x - 0.04 + j * 0.075, z: z - j * 0.02, rot: -SEATS[si] * Math.PI / 180, j })); });
function flyCard(c, t, t0, t1, to, faceUp = true, spin = 1) {
  if (t < t0) { c.visible = false; return; }
  c.visible = true; const u = seg(t, t0, t1), e = eio(u);
  c.position.set(lerp(SHOE[0], to[0], e), lerp(SHOE[1], to[1], e) + 0.32 * Math.sin(Math.PI * u), lerp(SHOE[2], to[2], e));
  c.rotation.set(0.0, spin * (1 - e) * 2.4, faceUp ? 0.35 * Math.sin(Math.PI * u) : Math.PI);
}
function placeCard(c, p, faceUp = true, rotY = 0) { c.visible = true; c.position.set(p[0], p[1], p[2]); c.rotation.set(0, rotY, faceUp ? 0 : Math.PI); }
function gather(c, t, t0, dur = 0.45) { if (t < t0) return; const u = eio(seg(t, t0, t0 + dur)); c.position.lerp(new THREE.Vector3(0.3, FY + 0.01, CZ + 0.12), u); if (u >= 1) c.visible = false; }
function updateCards(t) {
  // hand A: on the table from frame 0 until the turn; your third card is in the air on frame 0
  const aOn = t < T.turn + 0.2;
  for (const c of [...HA.you, ...HA.dl]) c.visible = false;
  if (aOn) {
    placeCard(HA.you[0], youCardPos(0)); placeCard(HA.you[1], youCardPos(1));
    flyCard(HA.you[2], t, -0.28, T.bust1 + 0.05, youCardPos(2));
    placeCard(HA.dl[0], dlrCardPos(0));
    { const c = HA.dl[1], p = dlrCardPos(1), u = eio(seg(t, T.flip, T.flip + 0.28)); c.visible = true; c.position.set(p[0], p[1] + 0.14 * Math.sin(Math.PI * u), p[2]); c.rotation.set(0, 0, Math.PI * (1 - u)); }
    flyCard(HA.dl[2], t, T.beat2 - 0.32, T.beat2, dlrCardPos(2), true, -1);
    if (t > T.rake) { for (const c of HA.you) gather(c, t, T.rake + 0.25); }
  }
  // hand B: dealt at the bridge, played on "Bust", your cards gathered on "lost" while his second card stays down
  for (const c of [...HB.you, ...HB.dl]) c.visible = false;
  if (t > T.bet2 && t < T.b5 + 0.4) {
    flyCard(HB.you[0], t, T.bet2 + 0.1, T.bet2 + 0.42, youCardPos(0)); flyCard(HB.dl[0], t, T.bet2 + 0.3, T.bet2 + 0.62, dlrCardPos(0), true, -1);
    flyCard(HB.you[1], t, T.bet2 + 0.5, T.bet2 + 0.82, youCardPos(1)); flyCard(HB.dl[1], t, T.bet2 + 0.7, T.bet2 + 1.02, dlrCardPos(1), false, -1);
    flyCard(HB.you[2], t, T.hit2, T.bust4 + 0.02, youCardPos(2));
    if (t > T.rake2) { for (const c of HB.you) gather(c, t, T.rake2 + 0.2); }
    if (t > T.b5) { const u = seg(t, T.b5, T.b5 + 0.35); for (const c of HB.dl) { c.position.y -= 0; c.visible = u < 1; } }
  }
  // the other players' cards: on the table in both hands
  const oOn = t < T.turn + 0.2 || (t > T.bet2 + 0.9 && t < T.b11 + 99);
  OTHER.forEach(h => h.forEach(o => { if (!oOn) { o.c.visible = false; return; } placeCard(o.c, [o.x, FY + 0.003 + o.j * 0.002, o.z], true, o.rot * 0.25); }));
}

// ───────────────────────── chips: your stack, the other players' stacks, the dealer's rack
const CHIPG = new THREE.CylinderGeometry(0.046, 0.046, 0.016, 14);
const YOURN = 7, OTHN = 6;
const chips = new THREE.InstancedMesh(CHIPG, new THREE.MeshLambertMaterial({ color: 0xffffff }), 6 * 8 + YOURN + 4 * (OTHN + 4)); chips.castShadow = true; chips.frustumCulled = false; scene.add(chips);
const RACKN = 48;
{ const c = new THREE.Color(); for (let i = 0; i < RACKN; i++) chips.setColorAt(i, c.set([0xC8423A, 0x2F8A4A, 0x1C1C22, 0x3B6FB8, 0xE8E2D0, 0x7A4FA0][Math.floor(i / 8)]));
  for (let k = 0; k < YOURN; k++) chips.setColorAt(RACKN + k, c.set(k % 2 ? 0xF4EFE6 : 0xC8423A));
  for (let p = 0; p < 4; p++) for (let k = 0; k < OTHN + 4; k++) chips.setColorAt(RACKN + YOURN + p * (OTHN + 4) + k, c.set([0x2F8A4A, 0x1C1C22, 0x3B6FB8, 0x7A4FA0][p])); }
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _p4 = new THREE.Vector3(), _s4 = new THREE.Vector3(), _ax = new THREE.Vector3(0, 1, 0);
const YCHIP = seatAt(0, 1.42), RACKP = [0.0, FY + 0.06, CZ + 0.03];
function chipAt(i, x, y, z, s = 1) { _p4.set(x, y, z); _s4.set(Math.max(0.0001, s), Math.max(0.0001, s), Math.max(0.0001, s)); _m4.compose(_p4, _q4.identity(), _s4); chips.setMatrixAt(i, _m4); }
let yourStackY = FY;
function updateChips(t) {
  for (let r = 0; r < 6; r++) for (let k = 0; k < 8; k++) chipAt(r * 8 + k, -0.42 + r * 0.17, FY + 0.05 + (k % 5) * 0.012, CZ + 0.02 + (k < 5 ? -0.05 : 0.05), 0.75);
  // your stack: on your spot; raked on "takes"; a new bet for the replay; raked on "lost"; a new stack for the trade; gone on "gone"
  let on = 1, slide = 0;
  if (t < T.turn + 0.3) { slide = eio(seg(t, T.rake + 0.05, T.rake + 0.6)); }
  else if (t < T.bet2) { on = 0; }
  else if (t < T.b5) { on = seg(t, T.bet2, T.bet2 + 0.25); slide = eio(seg(t, T.rake2, T.rake2 + 0.5)); }
  else if (t < T.gone + 0.6) { on = t < T.bet3 ? 0 : seg(t, T.bet3, T.bet3 + 0.3) * (1 - seg(t, T.gone, T.gone + 0.35)); }
  else on = 0;
  for (let k = 0; k < YOURN; k++) { const x = lerp(YCHIP[0], RACKP[0] + 0.25, slide), z = lerp(YCHIP[1], RACKP[2] + 0.12, slide), y = FY + 0.008 + k * 0.016 + 0.08 * Math.sin(Math.PI * slide);
    const s = on * (slide >= 1 ? 0 : 1); chipAt(RACKN + k, x, y, z, s); }
  // the other players: their stacks, and the dealer pays them on hand A (he bust; they stood)
  [1, 3, 4, 0].forEach((si, p) => { const [x, z] = seatAt(SEATS[si], 1.42);
    for (let k = 0; k < OTHN + 4; k++) { const i = RACKN + YOURN + p * (OTHN + 4) + k, base = k < OTHN;
      if (base) chipAt(i, x, FY + 0.008 + k * 0.016, z, 1);
      else { const u = eio(seg(t, T.paid + p * 0.08, T.paid + 0.5 + p * 0.08)), keep = t < T.turn + 0.3; const px = lerp(RACKP[0] + (p - 1.5) * 0.18, x + 0.1, u), pz = lerp(RACKP[2] + 0.1, z, u);
        chipAt(i, px, FY + 0.008 + (k - OTHN) * 0.016 + 0.1 * Math.sin(Math.PI * u), pz, keep && t > T.paid + p * 0.08 ? 1 : 0); } } });
  chips.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── the big screen behind the dealer (rises at the turn): the trade, the order, the same rules, 10x, the months
const SCX = 0, SCY = 3.75, SCZ = -2.85, SCW = 3.6, SCH = 3.0;
const boardG = new THREE.Group(); scene.add(boardG);
{ const b = new GB(); b.box(SCW + 0.36, SCH + 0.36, 0.22, 0x23262E, SCX, SCY, SCZ - 0.13); for (const x of [SCX - SCW / 2 + 0.4, SCX + SCW / 2 - 0.4]) b.box(0.2, SCY - SCH / 2, 0.2, 0xC9A24A, x, (SCY - SCH / 2) / 2, SCZ - 0.15); b.box(SCW + 0.6, 0.26, 0.42, 0xC9A24A, SCX, SCY + SCH / 2 + 0.24, SCZ - 0.1); boardG.add(b.mesh()); }
const BRD = canvasTex(960, 800);
const brdM = new THREE.MeshBasicMaterial({ map: BRD.tx, toneMapped: false, fog: false });
const brdScreen = new THREE.Mesh(new THREE.PlaneGeometry(SCW, SCH), brdM); brdScreen.position.set(SCX, SCY, SCZ - 0.01); boardG.add(brdScreen);
// the price path used on the board: entry at 0, a dip to -10% (the red line), then a climb to +8%
const PATH = (() => { const pr = rng(8911), pts = []; let v = 0; const N = 60; for (let k = 0; k <= N; k++) { const u = k / N; const base = u < 0.42 ? -10.4 * Math.sin(Math.PI / 2 * u / 0.42) : u < 0.5 ? -10.4 + 3 * (u - 0.42) / 0.08 : lerp(-7.4, 8, (u - 0.5) / 0.5); v = base + (k > 0 && k < N && Math.abs(u - 0.42) > 0.03 ? (pr() - 0.5) * 2.2 : 0); pts.push(v); } pts[Math.round(0.42 * N)] = -10.4; return pts; })();
const PX = (k, n) => 90 + (k / n) * 780, PY = v => 300 - v * 21;                                // board coordinates: entry at y 300, -10% at y 510
function drawPath(g, upto, outAt, col1, col2) {
  const n = PATH.length - 1, m = Math.max(0, Math.min(n, upto * n)); g.lineWidth = 10; g.lineJoin = 'round'; g.lineCap = 'round';
  g.strokeStyle = col1; g.beginPath(); for (let k = 0; k <= Math.min(m, outAt * n); k++) { const x = PX(k, n), y = PY(PATH[k]); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  if (m > outAt * n) { g.strokeStyle = col2; g.setLineDash([]); g.beginPath(); for (let k = Math.floor(outAt * n); k <= m; k++) { const x = PX(k, n), y = PY(PATH[k]); k > Math.floor(outAt * n) ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
}
function lines(g, labels = true) {
  g.setLineDash([16, 12]); g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.moveTo(70, PY(0)); g.lineTo(890, PY(0)); g.stroke();
  g.strokeStyle = '#FF5A4E'; g.lineWidth = 6; g.beginPath(); g.moveTo(70, PY(-10)); g.lineTo(890, PY(-10)); g.stroke(); g.setLineDash([]);
  if (labels) { ctext(g, 'you buy', 880, PY(0) - 26, '800 30px Figtree', 'rgba(255,255,255,.85)', 'right'); ctext(g, '10x: −10% = OUT', 880, PY(-10) + 34, '900 34px Figtree', '#FF5A4E', 'right'); }
}
function xMark(g, x, y, s, a = 1) { g.globalAlpha = a; g.strokeStyle = '#FF5A4E'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - s, y - s); g.lineTo(x + s, y + s); g.moveTo(x + s, y - s); g.lineTo(x - s, y + s); g.stroke(); g.globalAlpha = 1; }
function stamp(g, s, x, y, col, txt, a, rot = -0.08, w = 460) { if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.scale(0.8 + 0.2 * a, 0.8 + 0.2 * a); rr(g, -w / 2, -52, w, 104, 22); g.fillStyle = col; g.fill(); ctext(g, s, 0, 2, '900 60px Figtree', txt); g.restore(); }
const COINPATHS = (() => { const out = []; for (let p = 0; p < 7; p++) { const pr = rng(8920 + p * 7), pts = [0]; let v = 0; for (let k = 1; k <= 60; k++) { v += (pr() + pr() + pr() - 1.5) * 1.95; pts.push(v); } out.push(pts); } return out; })();
function drawBoard(t) {
  const g = BRD.g, w = 960, h = 800; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.setLineDash([]);
  g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h);
  const mode = t < T.b4 - 0.15 ? 'trade1' : t < T.b5 - 0.15 ? 'order' : t < T.b6 - 0.15 ? 'mimic' : t < T.rehook - 0.1 ? 'lev' : t < T.b9 - 0.15 ? 'climb' : t < T.b10 - 0.1 ? 'coin' : 'months';
  if (mode === 'trade1') {                                                                    // a trade you called right, and lost
    ctext(g, 'YOUR TRADE', 480, 64, '900 46px Figtree', '#FFD27A'); lines(g);
    const up = eo(seg(t, T.turn + 0.15, T.right2 + 0.25)); drawPath(g, up, 0.42, '#7FD3FF', 'rgba(255,255,255,.55)');
    const x0 = PX(0.42 * 60, 60), y0 = PY(-10.4); if (up > 0.42) xMark(g, x0, y0, 26, seg(up, 0.42, 0.5));
    if (up > 0.42) ctext(g, 'OUT', x0, y0 + 60, '900 40px Figtree', '#FF5A4E');
    const ok = seg(t, T.right2 - 0.1, T.right2 + 0.2); g.globalAlpha = ok; ctext(g, '▲ called it', 760, PY(8) - 50, '900 44px Figtree', '#2FD27F'); g.globalAlpha = 1;
    stamp(g, 'STILL LOST', 480, 690, '#FF5A4E', '#fff', seg(t, T.same2 - 0.1, T.same2 + 0.2));
  } else if (mode === 'order') {                                                              // the order at the table: you play first
    ctext(g, 'BLACKJACK · THE ORDER', 480, 70, '900 44px Figtree', '#FFD27A');
    const a1 = seg(t, T.play4 - 0.1, T.play4 + 0.2), a2 = seg(t, T.first4, T.first4 + 0.3);
    g.globalAlpha = a1; rr(g, 120, 160, 720, 150, 30); g.fillStyle = '#F7A600'; g.fill(); ctext(g, '1   YOU', 480, 236, '900 84px Figtree', '#1C1300');
    g.globalAlpha = a2; rr(g, 120, 350, 720, 150, 30); g.fillStyle = 'rgba(255,255,255,.14)'; g.fill(); ctext(g, '2   DEALER', 480, 426, '900 84px Figtree', '#FFFFFF'); g.globalAlpha = 1;
    const b = seg(t, T.bust4 - 0.05, T.bust4 + 0.25); if (b > 0) { xMark(g, 160, 236, 30, b); }
    stamp(g, 'YOU BUST = YOU LOSE', 480, 640, '#FF5A4E', '#fff', seg(t, T.lost4 - 0.1, T.lost4 + 0.2), -0.05, 720);
  } else if (mode === 'mimic') {                                                              // copy his every move: still -5.7 cents a dollar
    ctext(g, 'SAME RULES AS THE DEALER', 480, 64, '900 44px Figtree', '#FFD27A');
    const a = seg(t, T.copy5 - 0.1, T.copy5 + 0.25), b = seg(t, T.every5, T.every5 + 0.3);
    for (const [x, who, al] of [[250, 'YOU', a], [710, 'DEALER', a]]) { g.globalAlpha = al; rr(g, x - 200, 120, 400, 250, 26); g.fillStyle = who === 'YOU' ? 'rgba(247,166,0,.22)' : 'rgba(255,255,255,.1)'; g.fill(); ctext(g, who, x, 168, '900 44px Figtree', who === 'YOU' ? '#FFC84A' : '#FFFFFF');
      g.globalAlpha = al * b; ctext(g, 'hit to 16', x, 250, '800 40px Figtree', '#FFFFFF'); ctext(g, 'stand on 17', x, 312, '800 40px Figtree', '#FFFFFF'); }
    g.globalAlpha = a * b; ctext(g, '=', 480, 280, '900 90px Figtree', '#2FD27F'); g.globalAlpha = 1;
    const c = seg(t, T.still5 - 0.1, T.still5 + 0.3), d = eo(seg(t, T.six5 - 0.1, T.cents5 + 0.25));
    if (c > 0) { g.globalAlpha = c; ctext(g, 'every $1 you bet', 480, 432, '800 36px Figtree', 'rgba(255,255,255,.85)'); rr(g, 90, 470, 780, 70, 16); g.fillStyle = 'rgba(255,255,255,.1)'; g.fill(); const f = 1 - 0.057 * d; rr(g, 90, 470, 780 * f, 70, 16); g.fillStyle = '#2FD27F'; g.fill(); if (d > 0.05) { rr(g, 90 + 780 * f, 470, 780 * 0.057 * d, 70, 8); g.fillStyle = '#FF5A4E'; g.fill(); }
      ctext(g, (100 - 5.7 * d).toFixed(1) + '¢ back', 120, 506, '900 36px JBM', '#06281A', 'left'); g.globalAlpha = 1; }
    const e = seg(t, T.cents5, T.cents5 + 0.3); g.globalAlpha = e; ctext(g, '−5.7¢', 480, 628, '900 104px JBM', '#FF5A4E'); g.globalAlpha = 1;
    ctext(g, 'both bust → you lose · Baldwin et al. 1956, Thorp; Cornell', 480, 744, '600 25px Inter', 'rgba(255,255,255,.62)');
  } else if (mode === 'lev' || mode === 'climb') {                                            // 10x: the dip takes your margin, the market plays on, then climbs
    ctext(g, 'YOUR TRADE · 10x', 480, 64, '900 46px Figtree', '#FFD27A'); lines(g);
    const up = mode === 'lev' ? 0.42 * eo(seg(t, T.price7, T.gone7)) + 0.08 * seg(t, T.market7 - 0.1, T.plays7 + 0.5) : 0.5 + 0.5 * eo(seg(t, T.rehook + 0.05, T.said8 + 0.2));
    drawPath(g, up, 0.42, '#7FD3FF', 'rgba(255,255,255,.6)');
    const x0 = PX(0.42 * 60, 60), y0 = PY(-10.4); if (up > 0.415) { xMark(g, x0, y0, 26, 1); ctext(g, 'OUT · margin gone', x0 + 40, y0 + 62, '900 38px Figtree', '#FF5A4E'); }
    if (mode === 'lev') { const pl = seg(t, T.market7 - 0.1, T.market7 + 0.3); g.globalAlpha = pl; ctext(g, 'the market plays on →', 650, 650, '800 38px Figtree', 'rgba(255,255,255,.8)'); g.globalAlpha = 1; }
    if (mode === 'climb') { const ok = seg(t, T.climbs8 - 0.05, T.climbs8 + 0.3); g.globalAlpha = ok; ctext(g, '▲ +8%, like you said', 300, 190, '900 44px Figtree', '#2FD27F'); g.globalAlpha = 1;
      stamp(g, 'YOU WERE OUT', 480, 680, '#FF5A4E', '#fff', seg(t, T.right8 - 0.12, T.right8 + 0.2)); }
  } else if (mode === 'coin') {                                                               // 10x on a coin that moves 3% a day, no trend: some paths touch the line
    ctext(g, '10x · A COIN MOVING ±3% A DAY', 480, 64, '900 42px Figtree', '#FFD27A'); lines(g, false);
    ctext(g, 'OUT at −10%', 880, PY(-10) + 34, '900 32px Figtree', '#FF5A4E', 'right'); ctext(g, 'example · no trend · 30 days', 480, 744, '600 26px Inter', 'rgba(255,255,255,.62)');
    const up = eo(seg(t, T.b9 + 0.15, T.day9 + 0.3));
    COINPATHS.forEach((pts, p) => { const n = pts.length - 1, m = Math.floor(up * n); let hit = -1; for (let k = 0; k <= n; k++) if (pts[k] <= -10.0) { hit = k; break; }
      g.lineWidth = 6; g.strokeStyle = ['#7FD3FF', '#FFD27A', '#C79BFF', '#8AF0B0', '#FF9AC8', '#9AD0FF', '#F0F05A'][p]; g.beginPath(); for (let k = 0; k <= m; k++) { const x = 90 + k / n * 780, y = PY(Math.max(-16, Math.min(14, pts[k]))); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
      if (hit >= 0 && m >= hit) xMark(g, 90 + hit / n * 780, PY(-10), 16, 1); });
  } else {                                                                                    // the months that end up: one in five took you out first
    ctext(g, 'MONTHS THAT END UP', 480, 70, '900 46px Figtree', '#FFD27A');
    for (let k = 0; k < 5; k++) { const on = seg(t, T.months10 + k * 0.12, T.months10 + 0.15 + k * 0.12), red = k === 4 && t > T.five10 - 0.05, x = 70 + k * 168, y = 150;
      g.globalAlpha = on; rr(g, x, y, 148, 230, 24); g.fillStyle = red ? '#FF5A4E' : '#2FD27F'; g.fill(); ctext(g, red ? '✗' : '▲', x + 74, y + 92, '900 80px Figtree', red ? '#fff' : '#06281A'); ctext(g, red ? 'OUT FIRST' : 'UP', x + 74, y + 186, '900 28px Figtree', red ? '#fff' : '#06281A'); }
    g.globalAlpha = seg(t, T.five10, T.five10 + 0.3); ctext(g, '1 in 5', 480, 520, '900 150px JBM', '#FF5A4E'); ctext(g, 'at 10x, you were out before it ended up', 480, 640, '800 34px Figtree', '#FFFFFF'); g.globalAlpha = 1;
    ctext(g, 'odds.py: 20.0% exact · 20.2% simulated', 480, 744, '600 26px Inter', 'rgba(255,255,255,.62)');
  }
  BRD.tx.needsUpdate = true;
}

// ───────────────────────── the dollar coin over the table (the hit line)
const COIN = canvasTex(512, 512);
const coinM = new THREE.MeshBasicMaterial({ map: COIN.tx, transparent: true, toneMapped: false, depthWrite: false, side: THREE.DoubleSide });
const coinMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), coinM); coinMesh.position.set(0, 1.95, -0.1); coinMesh.renderOrder = 5; scene.add(coinMesh);
function drawCoin(t) {
  const g = COIN.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 512, 512);
  const six = eo(seg(t, T.six11 - 0.1, T.cents11 + 0.2)), whole = eo(seg(t, T.whole11 - 0.1, T.dollar11 + 0.3));
  const a0 = -Math.PI / 2, wedge = 0.057 * Math.PI * 2;
  g.save(); g.translate(256, 256);
  // the coin, without the wedge the table takes
  g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 220, a0 + wedge * six, a0 + Math.PI * 2); g.closePath(); g.fillStyle = whole > 0 ? `rgba(${Math.round(lerp(247, 255, whole))},${Math.round(lerp(181, 90, whole))},${Math.round(lerp(0, 78, whole))},1)` : '#F7B500'; g.fill();
  g.lineWidth = 12; g.strokeStyle = 'rgba(120,70,0,.5)'; g.beginPath(); g.arc(0, 0, 196, 0, 7); g.stroke();
  ctext(g, whole > 0.5 ? '−$1' : '$1', 0, 8, '900 150px Figtree', whole > 0.5 ? '#FFFFFF' : '#6A3E00');
  // the wedge, pulled away towards the dealer
  if (six > 0) { const off = 70 * six; g.save(); g.translate(Math.cos(a0 + wedge / 2) * off, Math.sin(a0 + wedge / 2) * off); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 220, a0, a0 + wedge); g.closePath(); g.fillStyle = '#FF5A4E'; g.fill(); g.restore(); }
  g.restore(); COIN.tx.needsUpdate = true;
}

// ───────────────────────── people: the dealer, the players, onlookers, people passing
function figure(o = {}) {
  const g = new THREE.Group(), top = o.robe;
  const body = person({ robe: top, skin: o.skin, short: o.short, hair: o.hair, shirt: o.shirt, tie: o.tie, s: o.s ?? 1.0 }); g.add(body);
  const arm = new THREE.Group(); { const b = new GB(); b.cyl(0.07, 0.08, 0.52, 6, o.sleeve ?? top, 0, -0.26, 0); b.ball(0.085, 0, o.skin, 0, -0.52, 0); arm.add(b.mesh()); }
  arm.position.set(0.1, 1.18, o.left ? -0.27 : 0.27); arm.rotation.z = 0.15; g.add(arm);
  g.userData = { arm, body }; scene.add(g); return g;
}
const faceTo = (dx, dz) => Math.atan2(-dz, dx);
const HAIRS = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0x8A3A22];
const DLR = [0, CZ - 0.5];
const dealer = figure({ robe: 0x1C1C22, skin: SKIN[1], short: 0x1C1C22, shirt: 0xFFFFFF, tie: 0xB8383B, sleeve: 0xF4EFE6, s: 1.02 }); dealer.position.set(DLR[0], 0, DLR[1]); dealer.rotation.y = faceTo(0, 1);
const PLC = [[0x3B6FB8, SKIN[2], 0x2A1E16], [0x2FA39A, SKIN[0], 0x1C1C22], [0x7A4FA0, SKIN[3], 0x9A9FA6], [0xD9664A, SKIN[2], 0x4A3222]];
const players = [0, 1, 3, 4].map((si, k) => { const [top, skin, hair] = PLC[k]; const [x, z] = seatAt(SEATS[si], 2.2); const g = figure({ robe: top, skin, short: hair, s: 0.97 + (k % 3) * 0.03, left: true }); g.position.set(x, 0, z); g.rotation.y = faceTo(-x, CZ - z); g.userData.ph = k * 1.37; return g; });
// you: amber top, a ring at your feet; your arms go up for "it climbs, like you said"
const YOU0 = seatAt(0, 2.2);
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const youG = figure({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, s: 1.0, left: true }); youG.userData.body.material = YOU_MAT; youG.position.set(YOU0[0], 0, YOU0[1]); youG.rotation.y = faceTo(0, -1);
const youUp = (() => { const au = armsUp(0xF7A600, SKIN[3]); const m = au.isMesh ? au : new THREE.Mesh(au, YOU_MAT); m.material = YOU_MAT; m.visible = true; return m; })(); youUp.scale.setScalar(0.0001); youG.add(youUp);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.72, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false })); scene.add(youRing);
// onlookers round the roulette tables, along the side slots and behind the players; three people walk past
const CG = crowdGeos(); const LOOK = [];
{ const lr = rng(8905); for (const [cx, cz] of TABLES2) for (let k = 0; k < 6; k++) { const side = k < 3 ? 1 : -1, x = cx - 1.0 + (k % 3) * 1.1, z = cz + side * 1.25; LOOK.push({ x, z, f: faceTo(0, -side), top: [0x3B6FB8, 0xC8423A, 0x2FA39A, 0x7A4FA0, 0xE8E2D0, 0x23315E][k], skin: SKIN[Math.floor(lr() * 5)], hair: HAIRS[Math.floor(lr() * 6)], ph: lr() * 6 }); }
  for (const [x, z, f] of [[-15.4, -8, faceTo(-1, 0)], [-15.4, -6.7, faceTo(-1, 0)], [15.4, -9.2, faceTo(1, 0)], [15.4, 8.2, faceTo(1, 0)], [-15.4, 9.5, faceTo(-1, 0)], [15.4, -4.5, faceTo(1, 0)]]) LOOK.push({ x, z, f, top: [0xE0A23A, 0x4C9A62, 0xD94F70][LOOK.length % 3], skin: SKIN[Math.floor(lr() * 5)], hair: HAIRS[Math.floor(lr() * 6)], ph: lr() * 6 });
  for (const [x, z] of [[-3.3, 1.9], [3.4, 2.0], [-1.6, 3.1], [2.1, 3.3], [-3.6, -1.6], [3.7, -1.3]]) LOOK.push({ x, z, f: Math.atan2(-(CZ - z), 0 - x), top: [0x9A9FA6, 0x3B6FB8, 0xE8E2D0, 0x4C9A62, 0xC8423A, 0x23315E][LOOK.length % 6], skin: SKIN[Math.floor(lr() * 5)], hair: HAIRS[Math.floor(lr() * 6)], ph: lr() * 6 }); }
const WALK = [{ x0: -8.5, x1: 8.5, z: 5.2, t0: -6.4, sp: 1.1, top: 0xC8423A }, { x0: 8, x1: -8, z: 6.0, t0: -1.5, sp: 1.0, top: 0x2FA39A }, { x0: -8, x1: 8, z: 5.4, t0: 13, sp: 1.15, top: 0x3B6FB8 }];
const NW = WALK.length;
const lkB = new THREE.InstancedMesh(CG.body, new THREE.MeshLambertMaterial({ vertexColors: true }), LOOK.length + NW), lkH = new THREE.InstancedMesh(CG.head, new THREE.MeshLambertMaterial({ vertexColors: true }), LOOK.length + NW), lkR = new THREE.InstancedMesh(CG.hair, new THREE.MeshLambertMaterial({ vertexColors: true }), LOOK.length + NW);
{ const c = new THREE.Color(); LOOK.forEach((p, i) => { lkB.setColorAt(i, c.set(p.top)); lkH.setColorAt(i, c.set(p.skin)); lkR.setColorAt(i, c.set(p.hair)); }); WALK.forEach((p, k) => { const i = LOOK.length + k; lkB.setColorAt(i, c.set(p.top)); lkH.setColorAt(i, c.set(SKIN[k + 1])); lkR.setColorAt(i, c.set(HAIRS[k])); }); }
for (const m of [lkB, lkH, lkR]) { m.frustumCulled = false; m.castShadow = true; scene.add(m); }
function walkerPos(p, t) { const len = Math.abs(p.x1 - p.x0), u = (t - p.t0) * p.sp, k = ((u % (2 * len)) + 2 * len) % (2 * len), fwd = k < len, x = fwd ? lerp(p.x0, p.x1, k / len) : lerp(p.x1, p.x0, (k - len) / len); return [x, p.z, fwd ? Math.sign(p.x1 - p.x0) : -Math.sign(p.x1 - p.x0)]; }
function updateLookers(t) {
  const tl = 0;
  LOOK.forEach((p, i) => { const bob = 0.015 * Math.sin(t * 1.7 + p.ph); _q4.setFromAxisAngle(_ax, p.f + 0.15 * Math.sin(t * 0.5 + p.ph)); _s4.setScalar(1);
    _p4.set(p.x, 0, p.z); _m4.compose(_p4, _q4, _s4); lkB.setMatrixAt(i, _m4); _p4.set(p.x, 1.43 + bob, p.z); _m4.compose(_p4, _q4, _s4); lkH.setMatrixAt(i, _m4); lkR.setMatrixAt(i, _m4); });
  WALK.forEach((p, k) => { const i = LOOK.length + k, [x, z, dir] = walkerPos(p, t), vis = 1 - tl; _q4.setFromAxisAngle(_ax, faceTo(dir, 0)); _s4.setScalar(Math.max(0.0001, vis));
    const bob = 0.03 * Math.abs(Math.sin(t * 7 + k)); _p4.set(x, bob, z); _m4.compose(_p4, _q4, _s4); lkB.setMatrixAt(i, _m4); _p4.set(x, 1.43 + bob, z); _m4.compose(_p4, _q4, _s4); lkH.setMatrixAt(i, _m4); lkR.setMatrixAt(i, _m4); });
  for (const m of [lkB, lkH, lkR]) m.instanceMatrix.needsUpdate = true;
}
const puff = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(255,90,78,0.9)', 'rgba(255,90,78,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); puff.position.set(YCHIP[0], FY + 0.15, YCHIP[1]); scene.add(puff);
const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(255,240,200,0.95)', 'rgba(255,240,200,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); scene.add(flash);

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame)
const BOARD = (d = 10.4, az = 0, el = 7, dn = 1.5) => ({ tg: [SCX, SCY, SCZ], d, az, el, dn });
const COMP = (d = 9.95, az = 0, el = -5.7, dn = 2.2) => ({ tg: [0, 3.0, -1.0], d, az, el, dn });     // behind you: you below, the big screen above
const CAM = [
  { t: 0, tg: [0.0, 0.9, 0.2], d: 10.5, az: 22, el: 30, dn: 3 },                                // frame 0: the hall, the table, you in the middle seat, the card in the air
  { t: 1.05, tg: [0.05, 0.98, 0.3], d: 6.0, az: 26, el: 34, dn: 3, mv: 1 },
  { t: T.beat2 + 0.35, tg: [0, 1.1, -0.45], d: 4.2, az: 16, el: 28, dn: 3, mv: 4 },               // beat 2: the dealer turns his card and busts
  { t: T.rake + 0.25, tg: [0, 0.98, 0.15], d: 4.3, az: -24, el: 36, dn: 3, mv: 4 },               // his rake takes your chips; the others get paid
  { t: T.turn + 0.05, tg: [0, 1.0, 0.15], d: 4.7, az: -26, el: 33, dn: 3 },
  { t: T.turn + 0.75, ...BOARD(10.6, 4, 7, 3), mv: 4 },                                           // the turn: the big screen rises: called it, still lost
  { t: T.b4 - 0.1, ...BOARD(10.2, 2, 7, 3) },
  { t: T.play4 + 0.35, ...COMP(9.6, 4, -5.5, 2.2), mv: 4 },                                       // "you play first": you, the dealer, the order on the board
  { t: T.bust4 + 0.15, tg: [0, 0.95, 0.55], d: 3.4, az: 34, el: 42, dn: 2, mv: 4 },               // "bust": your third card
  { t: T.lost4 + 0.25, tg: [0, 0.95, 0.3], d: 3.6, az: 26, el: 40, dn: 2, mv: 4 },                // "lost": your chips go
  { t: T.turns4 + 0.3, tg: [0.05, 0.98, -0.3], d: 2.7, az: -16, el: 36, dn: 2, mv: 4 },           // "before he turns a card": his card is still face down
  { t: T.b5 - 0.05, tg: [0.05, 0.98, -0.3], d: 2.9, az: -18, el: 35, dn: 2 },
  { t: T.copy5 + 0.45, ...BOARD(10.4, -3, 7, 3), mv: 4 },                                          // same rules as the dealer, still -5.7 cents
  { t: T.b6 - 0.1, ...BOARD(10.0, -2, 7, 3) },
  { t: T.lev6 + 0.35, tg: [YCHIP[0], 1.0, YCHIP[1]], d: 3.2, az: -40, el: 45, dn: 2, mv: 4 },        // "leverage": your stack gets its 10x tag
  { t: T.b7 - 0.05, tg: [YCHIP[0], 1.0, YCHIP[1]], d: 3.4, az: -36, el: 44, dn: 2 },
  { t: T.dips7 + 0.15, ...COMP(9.95, 2, -5.7, 2.2), mv: 4 },                                       // behind you: the dip, OUT, the market plays on
  { t: T.rehook - 0.1, ...COMP(9.5, 0, -5.6, 2.2) },
  { t: T.b9 - 0.1, ...COMP(9.2, -2, -5.5, 2.2) },                                                  // rehook: it climbs, your arms go up; YOU WERE OUT
  { t: T.ten9 + 0.5, ...BOARD(9.6, 3, 6, 3), mv: 4 },                                              // ten times on a coin moving 3% a day
  { t: T.b10 - 0.05, ...BOARD(9.3, 2, 6, 3) },
  { t: T.months10 + 0.5, ...COMP(9.9, 3, -5.7, 2.2), mv: 4 },                                      // the months that end up: one in five
  { t: T.b11 - 0.05, ...COMP(9.5, 1, -5.6, 2.2) },
  { t: T.going11 + 0.2, tg: [0, 1.7, 0.1], d: 5.0, az: 12, el: 14, dn: 2, mv: 4 },                  // the dollar over the table: six cents, then the whole dollar
  { t: T.dollar11 + 0.5, tg: [0, 1.7, 0.1], d: 4.7, az: 10, el: 14, dn: 2 },
  { t: T.maybe1 + 1.3, tg: [0, 1.25, 1.0], d: 8.6, az: 20, el: 16, dn: 9, mv: 1 },                  // golden, then sunset: you step back from the table
  { t: DUR + 0.4, tg: [0, 1.25, 1.2], d: 10.2, az: 18, el: 17, dn: 9.5, mv: 1 },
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
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => { const on = p[2] && p[0] > 40 && p[0] < 1040 && p[1] > 250 && p[1] < 1820; place(e, c01((p[0] - 150) / 780) * 780 + 150, Math.min(ymax, Math.max(ymin, p[1])), on ? o : 0, sc); };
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
const chip = mk('chip', '');
const youTag = mk('tag am', 'you'), bustY = mk('tag rd big', 'BUST <b>26</b>'), bustD = mk('tag rd big', 'BUST <b>25</b>'), takeTag = mk('tag rd big', '<b>−</b>your chips'), paidTag = mk('tag gr big', 'paid <b>✓</b>');
const oneTag = mk('tag am big', '<b>1</b>you'), twoTag = mk('tag big', '<b>2</b>dealer'), bust2 = mk('tag rd big', 'BUST <b>26</b>'), lost2 = mk('tag rd big', '<b>−</b>lost'), holeTag = mk('tag big', 'not turned <b>?</b>');
const levTag = mk('tag am big', 'your bet <b>10x</b>'), goneTag = mk('tag rd big', '<b>−</b>margin gone'), rightTag = mk('tag gr big', 'called it <b>✓</b>'), outTag = mk('tag rd big', 'out first <b>✗</b>');
const tbl6 = mk('tag rd big', 'table <b>−6¢</b>'), lev1 = mk('tag rd big', '10x <b>−$1</b>');
const rehookChip = mk('chip am', 'right · and out first?');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Blackjack, copying the dealer: −5.7% a hand (Baldwin et al. 1956, Thorp; Cornell; odds.py).\nTrades: an example, 10x, a coin moving ±3% a day, no trend: 1 in 5 up months hit −10% first (odds.py). Not advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.6, 0.01, 0.3), 1);
  putW(youTag, proj(YOU0[0], 2.12, YOU0[1]), Math.max(win(t, -1, T.beat2 + 0.1, 0.01, 0.2), win(t, T.maybe1 + 0.6, DUR + 1, 0.3, 0.1)), 1);
  { const p = youCardPos(1); putW(bustY, proj(p[0], p[1] + 0.42, p[2]), win(t, T.bust1 + 0.05, T.turn + 0.2, 0.12, 0.2), pop(t, T.bust1 + 0.05), 600, 1400); }
  { const p = dlrCardPos(1); putW(bustD, proj(p[0], p[1] + 0.5, p[2]), win(t, T.beat2 + 0.02, T.turn + 0.2, 0.12, 0.2), pop(t, T.beat2 + 0.02), 600, 1300); }
  putW(takeTag, proj(YCHIP[0] + 0.25, FY + 0.25, YCHIP[1] - 0.35), win(t, T.takes1, T.turn + 0.25, 0.12, 0.2), pop(t, T.takes1), 600, 1450);
  { const [x, z] = seatAt(SEATS[3], 1.42); putW(paidTag, proj(x + 0.2, FY + 0.32, z), win(t, T.paid + 0.35, T.turn + 0.25, 0.15, 0.2), pop(t, T.paid + 0.35), 600, 1450); }
  putW(oneTag, proj(YOU0[0] - 0.75, 2.2, YOU0[1]), win(t, T.play4 - 0.05, T.b5 - 0.15, 0.15, 0.2), pop(t, T.play4 - 0.05), 600, 1350);
  putW(twoTag, proj(DLR[0] + 0.8, 2.25, DLR[1]), win(t, T.first4 - 0.05, T.b5 - 0.15, 0.15, 0.2), pop(t, T.first4 - 0.05), 600, 1300);
  { const p = youCardPos(1); putW(bust2, proj(p[0], p[1] + 0.36, p[2]), win(t, T.bust4 + 0.05, T.b5 - 0.15, 0.12, 0.2), pop(t, T.bust4 + 0.05), 600, 1450); }
  putW(lost2, proj(YCHIP[0] + 0.3, FY + 0.22, YCHIP[1] - 0.3), win(t, T.lost4, T.b5 - 0.15, 0.12, 0.2), pop(t, T.lost4), 600, 1450);
  { const p = dlrCardPos(1); putW(holeTag, proj(p[0], p[1] + 0.3, p[2]), win(t, T.before4 + 0.1, T.b5 - 0.1, 0.15, 0.2), pop(t, T.before4 + 0.1), 600, 1400); }
  putW(levTag, proj(YCHIP[0], FY + 0.42, YCHIP[1]), win(t, T.lev6 + 0.05, T.gone + 0.3, 0.15, 0.2), pop(t, T.lev6 + 0.05), 600, 1500);
  putW(goneTag, proj(YOU0[0] + 0.55, 1.35, YOU0[1]), win(t, T.gone + 0.05, T.rehook - 0.1, 0.12, 0.2), pop(t, T.gone + 0.05), 600, 1500);
  putW(rightTag, proj(YOU0[0] - 0.5, 2.35, YOU0[1]), win(t, T.climbs8 + 0.05, T.b9 - 0.1, 0.15, 0.2), pop(t, T.climbs8 + 0.05), 600, 1450);
  putW(outTag, proj(YOU0[0] + 0.55, 1.7, YOU0[1]), win(t, T.right8 - 0.05, T.b9 - 0.1, 0.12, 0.2), pop(t, T.right8 - 0.05), 600, 1500);
  putW(tbl6, proj(-0.95, 2.35, -0.1), win(t, T.six11 + 0.05, T.maybe1 - 0.1, 0.15, 0.2), pop(t, T.six11 + 0.05), 600, 1350);
  putW(lev1, proj(0.95, 2.35, -0.1), win(t, T.whole11 + 0.05, T.maybe1 - 0.1, 0.15, 0.2), pop(t, T.whole11 + 0.05), 600, 1350);
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.still1 - 0.1, T.turn - 0.1, 'both bust · you still lose'], [T.bust4 - 0.1, T.b5 - 0.2, 'blackjack · you play first'], [T.lev6 - 0.1, T.b7 - 0.1, 'your trade · 10x leverage'], [T.going11 - 0.1, T.maybe1 - 0.2, 'what going first costs']]) { const oo = win(t, a, b, 0.2, 0.2); if (oo > co) { co = oo; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  put(rehookChip, W / 2, 412, win(t, T.rehook + 0.05, T.b9 - 0.1, 0.18, 0.2), pop(t, T.rehook + 0.05));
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
  updateCards(t); updateChips(t); drawBoard(t); drawCoin(t);
  { const up = back(seg(t, T.turn - 0.05, T.turn + 0.7)) * (1 - eio(seg(t, T.b11 - 0.2, T.b11 + 0.8))); boardG.visible = up > 0.001; boardG.position.y = -(1 - up) * 7.2; }
  { const on = back(seg(t, T.b11 - 0.05, T.b11 + 0.45)) * (1 - seg(t, T.maybe1 - 0.25, T.maybe1 + 0.15)); coinMesh.visible = on > 0.001; coinMesh.scale.setScalar(Math.max(0.0001, on)); coinMesh.rotation.y = 0.18 + 0.05 * Math.sin(t * 1.3);
    const fly = eio(seg(t, T.whole11 + 0.35, T.dollar11 + 0.9)); coinMesh.position.set(0, 1.95 + 0.25 * fly, -0.1 - 0.9 * fly); }
  // the dealer: deals on frame 0, turns his card, rakes your chips, pays the others; deals again; at the end he deals the next hand
  { const deal = Math.max(win(t, -1, 0.2, 0.01, 0.3), win(t, T.beat2 - 0.4, T.beat2 + 0.05, 0.15, 0.2), win(t, T.bet2, T.bet2 + 1.1, 0.15, 0.2), win(t, T.hit2 - 0.2, T.hit2 + 0.2, 0.1, 0.2), win(t, T.went12 - 0.3, T.went12 + 0.4, 0.15, 0.3)),
      rake = Math.max(win(t, T.rake - 0.1, T.rake + 0.7, 0.15, 0.25), win(t, T.rake2 - 0.1, T.rake2 + 0.6, 0.15, 0.25), 0.7 * win(t, T.paid + 0.1, T.paid + 0.6, 0.1, 0.2));
    dealer.userData.arm.rotation.z = 0.15 + 1.25 * Math.max(deal, rake) + 0.05 * Math.sin(t * 1.4); dealer.userData.arm.rotation.x = -0.4 * deal + 0.3 * rake; dealer.position.y = 0.01 * Math.abs(Math.sin(t * 1.8)); }
  players.forEach((p, k) => { p.userData.arm.rotation.z = 0.15 + 0.25 * (0.5 + 0.5 * Math.sin(t * 1.1 + p.userData.ph)) + 0.6 * win(t, T.paid + 0.2 + k * 0.08, T.paid + 0.9 + k * 0.08, 0.15, 0.3); p.position.y = 0.015 * Math.abs(Math.sin(t * 2 + p.userData.ph)) + 0.05 * win(t, T.paid + 0.3, T.paid + 0.9, 0.1, 0.3) * Math.abs(Math.sin(t * 9 + k)); });
  // you: pointing at your cards on frame 0, slumping when the rake comes, arms up for "it climbs", stepping back at the end
  const point = win(t, -1, 0.45, 0.01, 0.3), proud = win(t, T.climbs8 - 0.05, T.right8 - 0.05, 0.25, 0.25), slump = Math.max(win(t, T.rake, T.turn + 0.4, 0.3, 0.3), win(t, T.rake2, T.b5, 0.3, 0.3), win(t, T.gone, T.rehook, 0.2, 0.2)), leave = eio(seg(t, T.leave, T.leave + 1.8));
  youG.position.set(YOU0[0] + 0.35 * leave, 0.02 * Math.abs(Math.sin(t * 2.2)) * (1 - point) + 0.05 * proud * Math.abs(Math.sin(t * 6)) - 0.04 * slump, YOU0[1] + 1.1 * leave);
  youG.rotation.y = lerp(faceTo(0, -1), faceTo(0.5, 1), seg(leave, 0.15, 0.85)); youG.rotation.z = 0.06 * slump;
  youG.userData.arm.rotation.z = 0.15 + 1.0 * point + 0.08 * Math.sin(t * 1.1); youG.userData.arm.scale.setScalar(Math.max(0.0001, 1 - proud));
  youUp.scale.setScalar(Math.max(0.0001, proud));
  YOU_MAT.emissiveIntensity = 0.12 + 0.4 * glow;
  youRing.position.set(youG.position.x, 0.03, youG.position.z); youRing.scale.setScalar(1.1 + 0.07 * Math.sin(t * 5));
  updateLookers(t);
  puff.material.opacity = 0.9 * win(t, T.gone, T.gone + 0.5, 0.05, 0.35); puff.scale.setScalar(0.4 + 0.9 * seg(t, T.gone, T.gone + 0.5));
  { const fb = win(t, T.bust1 - 0.02, T.bust1 + 0.35, 0.04, 0.25), fd = win(t, T.beat2 - 0.02, T.beat2 + 0.4, 0.04, 0.3); const p = fd > fb ? dlrCardPos(2) : youCardPos(2); flash.position.set(p[0], p[1] + 0.1, p[2]); flash.material.opacity = 0.8 * Math.max(fb, fd); flash.scale.setScalar(0.8 + 0.6 * Math.max(fb, fd)); }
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
  const boxes = [[-R - 0.1, R + 0.1, CZ - 0.4, CZ + R + 0.1, 0, 1.05, 'table'], [-HX - 1, HX + 1, HZ0 - 1, HZ0 + 0.4, 0, HH + 1, 'back wall'], [-HX - 1, HX + 1, HZ1 - 0.4, HZ1 + 1, 0, HH + 1, 'front wall'], [-HX - 1, -HX + 1.8, HZ0, HZ1, 0, HH + 1, 'left wall'], [HX - 1.8, HX + 1, HZ0, HZ1, 0, HH + 1, 'right wall'], [-HX, HX, HZ0, HZ1, HH - 0.5, HH + 1, 'roof']];
  for (const p of [...[0, 1, 3, 4].map(si => seatAt(SEATS[si], 2.2)), YOU0, DLR]) boxes.push([p[0] - 0.4, p[0] + 0.4, p[1] - 0.4, p[1] + 0.4, 0, 1.95, 'person']);
  for (const [cx, cz] of CHAND) boxes.push([cx - 1.4, cx + 1.4, cz - 1.4, cz + 1.4, 7.8, HH, 'chandelier']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    const bx = [...boxes]; if (t > T.turn && t < T.b11 + 0.8) bx.push([SCX - SCW / 2 - 0.3, SCX + SCW / 2 + 0.3, SCZ - 0.5, SCZ + 0.2, 0, SCY + SCH / 2 + 0.5, 'board']);
    if (t > T.b11 && t < T.maybe1 + 0.2) bx.push([-0.7, 0.7, -0.4, 0.2, 1.2, 2.7, 'coin']);
    for (const [x0, x1, z0, z1, y0, y1, nm] of bx) if (c.x > x0 - 0.2 && c.x < x1 + 0.2 && c.z > z0 - 0.2 && c.z < z1 + 0.2 && c.y > y0 - 0.2 && c.y < y1 + 0.2) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', sent: TIM.sentences.map(s => s.s),
  deals: [T.bet2 + 0.42, T.bet2 + 0.62, T.bet2 + 0.82, T.bet2 + 1.02].map(r3), chipsA: r3(T.rake + 0.6), chipsB: r3(T.rake2 + 0.5), paid: [0, 1, 2, 3].map(p => r3(T.paid + 0.5 + p * 0.08)),
  coinPaths: r3(T.b9 + 0.15), months: [0, 1, 2, 3, 4].map(k => r3(T.months10 + k * 0.12)), red5: r3(T.five10 - 0.05) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '900 72px Figtree', '900 150px Figtree', '900 104px Figtree', '900 90px Figtree', '900 84px Figtree', '900 80px Figtree', '900 76px Figtree', '900 60px Figtree', '900 46px Figtree', '900 44px Figtree', '900 42px Figtree', '900 40px Figtree', '900 34px Figtree', '900 32px Figtree', '900 30px Figtree', '900 28px Figtree', '800 44px Figtree', '800 40px Figtree', '800 38px Figtree', '800 36px Figtree', '800 34px Figtree', '800 32px Figtree', '800 30px Figtree', '800 22px Figtree', '900 150px JBM', '900 104px JBM', '900 36px JBM', '900 44px JBM', '900 30px JBM', '800 34px JBM', '800 30px JBM', '700 22px Inter', '700 21px Inter', '700 24px Inter', '600 26px Inter', '600 25px Inter', '500 18px Inter', '900 80px Fraunces'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
