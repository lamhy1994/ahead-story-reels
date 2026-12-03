// Just Missed It — episode 43 (turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a bus stop on a city street. You reach it just as the bus pulls away, a second bus right on its tail,
// and you wait there the whole video while people keep arriving: the long gap is where most of them land. At the turn the billboard on
// the building behind the stop turns into a price chart: you bought just after its last new high, and now you wait at that stop too.
// The light goes golden; the next pair of buses comes at the end.
import * as THREE from 'three';
import { SKIN, rng, GB, person, bushTree, lamp, bus, shelter } from './kit.js';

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
const R = rng(20261204);
const OPEN = Object.assign({ words: 'scene', text: 'banner', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
// text: banner → the headline sits at y 205-430 for the whole video; everything else in the top band moves down by SH so nothing sits under it.
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                        // the second event: a second bus, right on the first one's tail
  reach: wt(1, 'reach') - 0.1, bus1: wt(1, 'bus') - 0.1, pulls: wt(1, 'pulls') - 0.1, away: wt(1, 'away') - 0.1,
  turn: S(2) - 0.05, trade: wt(2, 'trade') - 0.1, standing: wt(2, 'standing') - 0.1, stop2: wt(2, 'stop') - 0.1,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, bunch: wt(4, 'bunch') - 0.1, four: wt(4, 'four') - 0.1, sixteen: wt(4, 'sixteen') - 0.1,
  b5: S(5) - 0.05, half: wt(5, 'Half') - 0.1, long5: wt(5, 'long') - 0.1,
  b6: S(6) - 0.05, eight6: wt(6, 'eight') - 0.1, people: wt(6, 'people') - 0.1, one6: wt(6, 'one') - 0.1, because: wt(6, 'because') - 0.1, bigger6: wt(6, 'bigger') - 0.1, target: wt(6, 'target') - 0.1,
  b7: S(7) - 0.05, chart7: wt(7, 'chart') - 0.1, gaps7: wt(7, 'gaps') - 0.1, wait7: wt(7, 'wait') - 0.1, highs: wt(7, 'highs') - 0.1,
  b8: S(8) - 0.05, most: wt(8, 'Most') - 0.1, day: wt(8, 'day') - 0.1, two: wt(8, 'two') - 0.1,
  rehook: S(9) - 0.05, feels: wt(9, 'feels') - 0.1, waits9: wt(9, 'waits') - 0.1, buy9: wt(9, 'buy') - 0.1,
  b10: S(10) - 0.05, doesnt: wt(10, "doesn't") - 0.1, coin: wt(10, 'coin-flip') - 0.1, only: wt(10, 'only') - 0.1, one10: wt(10, 'one') - 0.1, month: wt(10, 'month') - 0.1,
  b11: S(11) - 0.05, eight11: wt(11, 'eight') - 0.1, days: wt(11, 'days') - 0.1, inside: wt(11, 'inside') - 0.1, one11: wt(11, 'one') - 0.1,
  b12: S(12) - 0.05, stop12: wt(12, 'stop') - 0.1, long12: wt(12, 'long') - 0.1, nobody: wt(12, 'Nobody') - 0.1, timing12: wt(12, 'timing') - 0.1,
  b13: S(13) - 0.05, maybe1: wt(13, 'Maybe', 0) - 0.1, never: wt(13, 'never') - 0.1, maybe2: wt(13, 'Maybe', 1) - 0.1, bigger13: wt(13, 'bigger') - 0.1, targets: wt(13, 'targets') - 0.1,
  end: E(13),
};
T.use = T.end + 0.3;
T.arriveYou = 2.55;                                  // you reach the stop as the second bus goes by
T.flip = T.away + 0.1;                               // the stop's display flips to the long wait
T.busIn = T.maybe1 + 1.2;                            // the next pair of buses pulls in at the end
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 120, 700);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.5, 2600);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 800; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 25, 54, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.4, 0xE8D2B0, 0xC08A55, 1.75, 0, 0.1, 35, 26, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 3.0, 0xC8A0B8, 0x9A6A50, 1.5, 0.08, 0.45, 45, 11, 0xFFB060, 50),
};
// one long afternoon at the stop: bright when the bus pulls away, golden while the chart waits, sunset when the next buses come
const SKY = [[0, 'DAY'], [T.b7, 'DAY'], [T.b10 + 1.5, 'GOLDEN'], [T.b12 + 1.0, 'GOLDEN'], [T.maybe1 + 1.5, 'SUNSET'], [DUR + 1, 'SUNSET']];
const sky = {};
function skyAt(t) {
  let i = 0; while (i < SKY.length - 2 && t >= SKY[i + 1][0]) i++;
  const a = PRE[SKY[i][1]], b = PRE[SKY[i + 1][1]], u = sm(SKY[i][0], SKY[i + 1][0], t);
  for (const k in a) sky[k] = Array.isArray(a[k]) ? [lerp(a[k][0], b[k][0], u), lerp(a[k][1], b[k][1], u), lerp(a[k][2], b[k][2], u)] : lerp(a[k], b[k], u);
  return sky;
}
const domeG = new THREE.SphereGeometry(2000, 24, 14); domeG.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(domeG.attributes.position.count * 3), 3));
const dome = new THREE.Mesh(domeG, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false })); dome.renderOrder = -10; scene.add(dome);
function paintSky(s) {
  const p = domeG.attributes.position, c = domeG.attributes.color;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 2000; let r, g, b;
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

// ───────────────────────── the street: the road runs along x; the stop and its buildings on the -z side, a park on the +z side
// Buses run +x in the lane at z = -1.8 (the stop's side), cars run -x at z = +1.8.
const LB = -1.8, LC = 1.8, FAC = -11.0;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x9DB27C })); floor.receiveShadow = true; scene.add(floor);
const world = new GB(), SOLIDS = [];
world.box(460, 0.04, 8.0, 0x50545E, 0, 0.02, 0);                                                         // road
for (let x = -228; x <= 228; x += 6) world.box(3.0, 0.02, 0.18, 0xF2EEE2, x, 0.05, 0);                    // centre dashes
for (const z of [-3.75, 3.75]) world.box(460, 0.02, 0.14, 0xF2EEE2, 0, 0.05, z);                          // edge lines
for (const z of [-0.5, -3.45]) world.box(20, 0.02, 0.16, 0xF2C230, 1.5, 0.052, z);                         // the bus bay, in yellow
for (const x of [-8.5, 11.5]) world.box(0.16, 0.02, 2.95, 0xF2C230, x, 0.052, -1.97);
for (const z of [-4.15, 4.15]) world.box(460, 0.22, 0.3, 0xBDB6A8, 0, 0.11, z);                           // kerbs
world.box(460, 0.18, 6.7, 0xD9D2C3, 0, 0.09, -7.65);                                                     // the stop's pavement (z -4.3 .. -11)
for (let x = -228; x <= 228; x += 2.4) world.box(0.05, 0.01, 6.7, 0xC6BFAF, x, 0.185, -7.65);
world.box(460, 0.18, 3.2, 0xD9D2C3, 0, 0.09, 5.9);                                                       // far pavement
world.box(460, 0.1, 40, 0x8FB06A, 0, 0.05, 27.5);                                                        // the park across the road
for (let x = -224; x <= 224; x += 4) world.box(0.12, 0.7, 0.12, 0x6A6F78, x, 0.35, 7.45);                 // park railing
world.box(460, 0.08, 0.08, 0x6A6F78, 0, 0.72, 7.45);
// the buildings behind the stop: facades at z = -11, a shop at the bottom of each, windows above
const BCOL = [0xEBDCC2, 0xD9826A, 0xE8C9A0, 0xB9CFD8, 0xC9D8B8, 0xF0E4D0, 0xD7A77C, 0xC6B7D6];
const SHOP = [0x2F6FB8, 0xC8423A, 0x2FA39A, 0x7A4FA0, 0xE0A23A, 0x4C9A62];
{
  let x = -150; let k = 0;
  while (x < 150) {
    const central = x <= -8 && x + 16 >= 8 ? false : (x > -8.5 && x < -7.5);
    let w = 9 + Math.floor(R() * 7), h = 10 + Math.floor(R() * 12);
    if (x < -8 && x + w > -8) { w = -8 - x; }                                           // leave room for the central building
    if (Math.abs(x + 8) < 0.01) { w = 16; h = 22; }
    const col = Math.abs(x + 8) < 0.01 ? 0xEFE6D6 : BCOL[k % BCOL.length], cx = x + w / 2, d = 14;
    if (w >= 3) {
      world.box(w - 0.2, h, d, col, cx, h / 2, FAC - d / 2);
      world.box(w, 0.5, d + 0.4, 0xBFB6A6, cx, h + 0.25, FAC - d / 2);                    // roof edge
      world.box(w - 0.6, 3.0, 0.1, 0x2E3E52, cx, 1.7, FAC + 0.05);                         // shop window
      world.box(w - 0.2, 0.7, 0.5, SHOP[k % SHOP.length], cx, 3.55, FAC + 0.25);           // shop awning
      for (let y = 5.2; y < h - 1.6; y += 3.1) for (let xx = x + 1.3; xx < x + w - 1.0; xx += 2.2) {
        if (Math.abs(x + 8) < 0.01 && y > 6.5 && y < 17.5 && Math.abs(xx - cx) < 6.8) continue;   // the billboard covers these
        world.box(1.1, 1.5, 0.08, 0x3E5068, xx + 0.5, y + 0.6, FAC + 0.05);
      }
      SOLIDS.push([x, x + w, FAC - d, FAC, h + 0.5]);
    }
    x += w; k++;
  }
}
// the shelter and the stop sign
const shel = shelter({ roof: 0xC8423A, ad: 0x2FA39A }); shel.position.set(0, 0.18, -5.75); scene.add(shel); SOLIDS.push([-2.9, 2.9, -6.8, -4.7, 2.9]);
world.cyl(0.07, 0.09, 3.4, 8, 0x8A8F96, -3.7, 1.88, -4.75); world.cyl(0.42, 0.42, 0.08, 16, 0xF6EFE2, -3.7, 3.25, -4.75, Math.PI / 2, 0, 0); world.cyl(0.46, 0.46, 0.06, 16, 0xC8423A, -3.7, 3.25, -4.77, Math.PI / 2, 0, 0);
world.box(0.9, 0.5, 0.12, 0x12141C, -3.7, 2.5, -4.68);                                                   // the display (its text is a tag)
// lamps and the park's trees
for (let x = -123; x <= 120; x += 20) { const l1 = lamp(6.5); l1.position.set(x, 0.18, -4.7); l1.rotation.y = Math.PI / 2; scene.add(l1); }
{ const rr = rng(4312); for (let i = 0; i < 46; i++) { const x = -150 + i * 6.6 + rr() * 3, z = 11 + rr() * 26; if (Math.abs(x) < 17 && z < 26) continue; const tr = bushTree(4.2 + rr() * 2.4, rr); tr.position.set(x, 0.1, z); scene.add(tr); } }
scene.add(world.mesh());
const winGlow = new THREE.MeshBasicMaterial({ color: 0xFFD48A, transparent: true, opacity: 0, toneMapped: false });

// ───────────────────────── the billboard on the building behind the stop: an advert until the turn, then a year of a coin-flip price
// (one possible year, drawn from odds.py's model: 21 new highs, two gaps over a month, 81% of the days inside them)
const PRICE = [0,-0.17,-1.77,-1.21,-0.56,-1.99,-2.38,-0.32,-1.87,-2.65,-1.03,-1.63,-1.3,-0.54,-0.39,-0.42,-0.78,-1.47,-1.06,-0.94,-0.77,-0.18,0.91,0.37,0,-0.02,-3.43,-2.97,-2.99,-3.05,-2.63,-2.43,-3.52,-3.14,-2.23,-2.83,-2.09,-0.17,1.84,1.28,1.09,1.59,3.94,4.37,3.83,3.74,3.85,4.47,3.98,4.97,5.82,4.55,4.1,3.6,4.41,5.32,4.88,3.56,2.41,2.42,3.17,3.93,4.3,2.97,0.58,0.29,-0.21,-0.85,-0.33,-1.25,-0.22,0.22,0.35,-0.17,-0.02,0.54,0.29,0.12,0.2,0.67,2.34,4.86,4.36,4.72,2.42,1.42,0.67,0.92,0.14,-0.47,-0.57,-0.74,-0.61,1.12,0.75,0.63,-0.04,-0.66,-1.77,-0.43,1.52,1.11,0.74,-0.23,0.01,-0.33,-0.64,0.46,2.27,1.45,0.98,1.52,1.9,1.92,2.54,2.59,2.76,3.03,2.86,3.62,2.81,3.59,3.48,2.9,4.03,4.93,3.86,4.1,3.37,2.08,2.85,3.43,3.84,3.95,4.53,4.81,3.31,3.52,4.68,2.63,1.37,0.66,1.68,1.35,0.66,0.55,1.61,2.26,0.43,-0.16,-0.3,-0.94,-1.24,-1.72,-1.24,1.18,2.38,2.82,3.3,3.21,1.5,1.1,0.24,0.64,-1.38,-0.65,-0.57,0.59,1.19,2.08,2.65,3.14,4.24,5.74,5.1,4.58,4.51,4.71,5.59,7.33,7.71,8.62,9.68,10.04,12.62,12.98,11.79,12.89,13.65,13.32,12.46,13.88,13.32,14.87,14.31,15.71,16.28,18.63,20.3,19.37,18.17,16.95,15.29,16.4,17.39,16.25,14.78,15.62,14.32,12.33,11.17,11.36,10.54,9.07,9.51,9.65,9.42,8.93,9.33,8.76,7.96,7.17,7.25,7.96,7.67,7.73,8.43,8,6.31,6.07,5.15,4.43,5.32,4.93,4.35,2.77,2.92,2.69,3.43,3.1,1.05,0.47,-1.8,-2.34,-2.38,-2.54,-2.73,-4.02,-2.78,-4.3,-2.52,-1.91,-1.59,-2.04,-1.22,0.59,0.57,0.22,-0.33,-0.66,-0.55,-0.75,0.71,1.31,1.1,2.14,2.54,4.31,2,2.71,1.68,2.26,1.55,2.69,3.11,2.09,2.41,0.65,-0.26,0.38,-0.11,-0.03,-1.7,-1.74,-1.4,-1.63,0.31,-0.07,1.64,1.23,1.16,2.48,1.81,1.93,0.76,0.07,0.98,1.5,1.24,2.12,1.79,2.31,2.87,4.08,4.79,4.59,5.31,4.65,4.02,4.33,4.71,4.27,6.07,7.79,5.64,6.09,6.12,4.06,3.15,3.66,3.14,3.21,1.88,2.22,2.61,1.78,2.76,3.36,2.4,3.28,3.13,3.51,4.02,4.91,6.12,5.51,5.38,6.16,5.94,8.29,8.21,8.27,8.28,7.58,8.19,6.76,6.44,5.05,5.07,6.04,6.37,7.32,6.41,5.93,6.67,4.99,5.27,4.23,2.68,3.38,2.4,3.41,2.9,2,0.66,0.79];
const NDAY = PRICE.length - 1, HIGHS = [], GAPS = [];
{ let best = PRICE[0]; HIGHS.push(0); for (let d = 1; d <= NDAY; d++) if (PRICE[d] > best) { best = PRICE[d]; HIGHS.push(d); } }
for (let i = 0; i < HIGHS.length - 1; i++) GAPS.push([HIGHS[i], HIGHS[i + 1]]);
if (HIGHS[HIGHS.length - 1] < NDAY) GAPS.push([HIGHS[HIGHS.length - 1], NDAY]);
const LONGD = 30, BUY = 203;                                        // a gap over a month is "long"; you buy on day 203, five days after the year's last new high
const BX = 0, BY = 12.6, BZ = FAC + 0.32, BW = 12.6, BH = 8.2;
const PMIN = Math.min(...PRICE), PMAX = Math.max(...PRICE);
const dX = d => BX - 5.7 + 11.4 * d / NDAY, pY = p => BY - 2.2 + 5.6 * (p - PMIN) / (PMAX - PMIN), RIBY = BY - 3.1;
const board = new THREE.Group(); scene.add(board);
{ const b = new GB(); b.box(BW + 0.6, BH + 0.6, 0.3, 0x2A2E36, BX, BY, BZ - 0.12); for (const x of [-4.5, 4.5]) b.box(0.25, 0.9, 0.5, 0x5A5F66, BX + x, BY - BH / 2 - 0.5, BZ - 0.2); const m = b.mesh(); board.add(m); }
const panelM = new THREE.MeshBasicMaterial({ color: 0x0E1426, toneMapped: false }); const panel = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), panelM); panel.position.set(BX, BY, BZ + 0.04); board.add(panel);
const advert = new THREE.Group(); board.add(advert);
{ const mk2 = (w, h, col, x, y, z = 0.06) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, toneMapped: false, transparent: true })); m.position.set(BX + x, BY + y, BZ + z); advert.add(m); return m; };
  mk2(BW, BH, 0xF2B233, 0, 0); mk2(BW, 2.2, 0xE0703A, 0, -3.0, 0.07); const c = new THREE.Mesh(new THREE.CircleGeometry(2.4, 32), new THREE.MeshBasicMaterial({ color: 0xFFF4D6, toneMapped: false, transparent: true })); c.position.set(BX + 2.6, BY + 0.8, BZ + 0.08); advert.add(c);
  for (let i = 0; i < 3; i++) mk2(4.6 - i * 1.1, 0.5, 0x8A3A2A, -3.0 + i * 0.0, 1.9 - i * 1.0, 0.08); }
const NSEG = NDAY;
const lineM = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
const lineI = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 0.08), lineM, NSEG); lineI.frustumCulled = false; board.add(lineI);
const _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _c = new THREE.Color(), _e = new THREE.Euler();
const SEGG = []; for (let d = 0; d < NSEG; d++) { const x0 = dX(d), y0 = pY(PRICE[d]), x1 = dX(d + 1), y1 = pY(PRICE[d + 1]); SEGG.push({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, len: Math.hypot(x1 - x0, y1 - y0) + 0.05, ang: Math.atan2(y1 - y0, x1 - x0) }); }
const hiM = new THREE.MeshBasicMaterial({ color: 0x3BE08E, toneMapped: false });
const hiI = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 10, 8), hiM, HIGHS.length); hiI.frustumCulled = false; board.add(hiI);
const ribI = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 0.1), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), GAPS.length); ribI.frustumCulled = false; board.add(ribI);
const pinM = new THREE.MeshBasicMaterial({ color: 0xF7A600, toneMapped: false });
const pin = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), pinM); board.add(pin);
const pinRing = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.56, 28), new THREE.MeshBasicMaterial({ color: 0xF7A600, toneMapped: false, transparent: true })); board.add(pinRing);
const waitBar = new THREE.Mesh(new THREE.BoxGeometry(1, 0.12, 0.1), new THREE.MeshBasicMaterial({ color: 0xF7A600, toneMapped: false, transparent: true })); board.add(waitBar);
const buyLine = new THREE.Mesh(new THREE.BoxGeometry(1, 0.05, 0.06), new THREE.MeshBasicMaterial({ color: 0xFFD27A, toneMapped: false, transparent: true, opacity: 0.8 })); board.add(buyLine);
// how far the line is drawn (in days) at time t: the turn draws up to the day you buy and a little past it; S7 draws the rest of the year
function drawnTo(t) {
  if (t < T.trade) return 0;
  if (t < T.standing + 0.3) return lerp(0, BUY, eio(seg(t, T.trade, T.standing + 0.3)));
  if (t < T.b7) return lerp(BUY, 262, eo(seg(t, T.standing + 0.3, T.stop2 + 0.7)));
  return lerp(262, NDAY, eio(seg(t, T.chart7, T.wait7 + 0.1)));
}
const isLong = g => g[1] - g[0] > LONGD;
function boardAt(t) {
  const on = t > T.trade - 0.25, k = seg(t, T.trade - 0.25, T.trade + 0.1);
  advert.visible = !on || k < 1; advert.children.forEach(m => { m.material.opacity = 1 - k; });
  const D = drawnTo(t);
  for (let d = 0; d < NSEG; d++) { const g = SEGG[d], u = c01(D - d); if (u <= 0) { lineI.setMatrixAt(d, _m4.makeScale(0, 0, 0)); continue; }
    _p.set(g.x - (1 - u) * g.len / 2 * Math.cos(g.ang), g.y - (1 - u) * g.len / 2 * Math.sin(g.ang), BZ + 0.1); _q.setFromEuler(_e.set(0, 0, g.ang)); _s.set(g.len * u, 0.11, 1); lineI.setMatrixAt(d, _m4.compose(_p, _q, _s)); }
  lineI.instanceMatrix.needsUpdate = true;
  HIGHS.forEach((h, i) => { const tt = t < T.b7 ? T.trade + (h / Math.max(1, BUY)) * (T.standing + 0.3 - T.trade) : T.chart7 + 0.0; const sc = D >= h ? back(c01((D - h) / 6)) * (1 + 0.5 * win(t, T.highs, T.highs + 0.5, 0.1, 0.3)) : 0; _p.set(dX(h), pY(PRICE[h]), BZ + 0.16); _s.setScalar(Math.max(0.0001, sc)); hiI.setMatrixAt(i, _m4.compose(_p, _q.identity(), _s)); });
  hiI.instanceMatrix.needsUpdate = true;
  // the gaps between new highs, as a ribbon under the chart: short ones grey, long ones amber (they appear on "the wait between new highs")
  GAPS.forEach((g, i) => { const a = dX(g[0]), b = dX(g[1]), tin = T.wait7 + 0.04 * i, sc = t < tin ? 0 : back(seg(t, tin, tin + 0.3)), L = isLong(g);
    const blink = !L ? win(t, T.most + 0.1 * (i % 4), T.two + 0.5, 0.12, 0.3) : 0, rh = T.rehook < t && t < T.b10 + 0.3 && g[0] === 198 ? win(t, T.waits9, T.b10, 0.2, 0.3) : 0;
    _p.set((a + b) / 2, RIBY, BZ + 0.1); _s.set(Math.max(0.02, b - a - 0.04), 0.42 * sc * (1 + 0.6 * blink + 0.5 * rh), 1); ribI.setMatrixAt(i, _m4.compose(_p, _q.identity(), _s));
    _c.setHex(L ? 0xF7A600 : 0x8A93A6); if (blink) _c.lerp(new THREE.Color(0xFFFFFF), blink * 0.6); ribI.setColorAt(i, _c); });
  ribI.instanceMatrix.needsUpdate = true; if (ribI.instanceColor) ribI.instanceColor.needsUpdate = true;
  // you: the day you buy, then the wait to a new high that does not come this year
  const pv = t > T.standing - 0.1, ps = pv ? back(seg(t, T.standing - 0.1, T.standing + 0.25)) : 0, pulse = 1 + 0.25 * win(t, T.rehook, T.b10, 0.15, 0.3) * (0.5 + 0.5 * Math.sin(t * 9));
  pin.visible = pinRing.visible = pv; pin.position.set(dX(BUY), pY(PRICE[BUY]), BZ + 0.25); pin.scale.setScalar(Math.max(0.0001, ps * pulse)); pinRing.position.copy(pin.position); pinRing.scale.setScalar(Math.max(0.0001, ps * pulse * (1 + 0.3 * Math.sin(t * 4)))); pinRing.material.opacity = 0.8;
  const wv = seg(t, T.waits9 - 0.1, T.buy9 + 0.3) * (1 - seg(t, T.b12, T.b12 + 0.4)); waitBar.visible = wv > 0.01; waitBar.material.opacity = 0.95 * Math.min(1, wv * 3);
  const x0 = dX(BUY), x1 = lerp(x0, dX(NDAY), eo(wv)); waitBar.position.set((x0 + x1) / 2, RIBY + 0.55, BZ + 0.16); waitBar.scale.set(Math.max(0.01, x1 - x0), 1, 1);
  const bl = pv ? seg(t, T.standing + 0.2, T.stop2 + 0.4) : 0; buyLine.visible = bl > 0.01; const bx1 = lerp(dX(BUY), dX(Math.max(BUY, D)), 1); buyLine.position.set((dX(BUY) + bx1) / 2, pY(PRICE[BUY]), BZ + 0.12); buyLine.scale.set(Math.max(0.01, bx1 - dX(BUY)), 1, 1); buyLine.material.opacity = 0.7 * bl;
  panelM.color.setHex(on ? 0x0E1426 : 0xF2B233);
}

// ───────────────────────── buses: the pair you just miss (A, B), and the pair that comes at the end (C, D)
const busA = bus(0xC8423A), busB = bus(0xC8423A), busC = bus(0xC8423A), busD = bus(0xC8423A);
for (const b of [busA, busB, busC, busD]) { b.castShadow = true; scene.add(b); }
const xA = t => 9.0 + 4.0 * t + 1.2 * t * t;                                         // A is pulling away from the stop on frame 0
const xB = t => -31.5 + 13 * t;                                                      // B is right on its tail and never stops (it is full): past the stop as you reach it
function xIn(t, stopX, lead) {                                                       // a bus that comes in from the west and stops at stopX at time T.busIn + lead
  const t0 = T.busIn + lead, v = 14, dec = 3.0, tb = v / dec;                         // brakes for tb seconds before it stops
  if (t >= t0) return stopX;
  const dt = t0 - t; if (dt < tb) return stopX - 0.5 * dec * dt * dt;
  return stopX - 0.5 * dec * tb * tb - v * (dt - tb);
}
const xC = t => xIn(t, 3.2, 0), xD = t => xIn(t, -9.6, 0.7);

// ───────────────────────── people: you, the crowd that keeps arriving at the stop, and people walking by
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.14 });
const mkP = (rr, o = {}) => { const m = person(Object.assign({ robe: TOPS[Math.floor(rr() * TOPS.length)], skin: SKIN[Math.floor(rr() * SKIN.length)], short: HAIR[Math.floor(rr() * HAIR.length)], s: 0.93 + rr() * 0.12 }, o)); m.castShadow = true; m.userData.s0 = m.scale.x; scene.add(m); return m; };
const you = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }); you.material = YOU_MAT; you.castShadow = true; scene.add(you);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.78, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); scene.add(youRing);
const YSPOT = [-1.3, -4.75];
function youAt(t) {                                                                   // [x, z, moving 0-1, facing]
  if (t < T.arriveYou) { const u = seg(t, -1.2, T.arriveYou), e = 1 - (1 - u) * (1 - u); return [lerp(-8.5, YSPOT[0], e), lerp(-8.2, YSPOT[1], Math.min(1, e * 1.25)), 1 - u * u * 0.6, 0]; }
  const tb = T.busIn + 3.6; if (t < tb) return [YSPOT[0], YSPOT[1], 0, -Math.PI / 2 * 0.0];
  const u = seg(t, tb, tb + 1.0), x = lerp(YSPOT[0], 3.2 + 4.1, eio(u)), z = lerp(YSPOT[1], -3.55, eio(u)); return [x, z, u < 1 ? 1 : 0, 0, seg(t, tb + 0.9, tb + 1.2)];
}
// the crowd: two who just missed it with you, then people arriving through the long gap; at the end they board, you last
const SPOTS = [[0.3, -4.85], [1.5, -4.7], [-2.6, -5.1], [2.7, -4.95], [-0.4, -5.5], [3.8, -5.3], [-3.0, -6.1], [1.0, -5.55], [4.6, -4.8], [-1.9, -6.25], [2.2, -6.0], [5.4, -5.6], [-4.4, -5.6], [0.0, -6.35]];
const ARR = [-2, -1.6, 5.5, 9.0, 11.5, 13.3, 13.9, 14.5, 15.1, 15.8, 19.6, 23.4, 28.2, 32.6];      // seconds (arrivals 6-10 are the people who land during "eight in ten")
const crowd = SPOTS.map((sp, i) => { const rr = rng(900 + i); return { m: mkP(rr), sp, tA: ARR[i], from: i % 3 === 1 ? 1 : -1, board: T.busIn + 1.0 + i * 0.19 } });
function crowdAt(c, t) {                                                              // [x, z, moving, visible]
  if (t >= c.board) { const u = seg(t, c.board, c.board + 0.9); const door = [3.2 + 4.1, -3.55]; return [lerp(c.sp[0], door[0], eio(u)), lerp(c.sp[1], door[1], eio(u)), u < 1 ? 1 : 0, 1 - seg(t, c.board + 0.75, c.board + 0.95)]; }
  const walk = 6.0, t0 = c.tA - walk; if (t >= c.tA) return [c.sp[0], c.sp[1], 0, 1];
  const u = seg(t, t0, c.tA), sx = c.sp[0] + c.from * 15, e = u < 0.8 ? u * 0.9 / 0.8 : 0.9 + 0.1 * eo((u - 0.8) / 0.2); return [lerp(sx, c.sp[0], e), lerp(-9.0, c.sp[1], sm(0.75, 1, u)), 1, t < t0 ? 0 : 1];
}
// people walking by, on both pavements, all video
const WALK = []; { const rr = rng(77); for (let i = 0; i < 7; i++) WALK.push({ m: mkP(rr), z: -9.7 - rr() * 0.5, dir: i % 2 ? 1 : -1, v: 1.2 + rr() * 0.4, x0: -46 + rr() * 92 }); }
const wrap = x => ((x + 60) % 120 + 120) % 120 - 60;
// cars on the far lane, now and then
const CARS = []; { const CC = [0x3B6FB8, 0xE8E2D0, 0x2FA39A, 0x5E6B7A, 0xD9664A, 0x2A2E36]; for (let i = 0; i < 1; i++) { const b = new GB(), col = CC[[2, 0][i]], L = 4.3; b.box(L, 0.72, 1.82, col, 0, 0.68, 0); b.box(L * 0.46, 0.66, 1.62, col, -L * 0.05, 1.36, 0); b.box(L * 0.46 + 0.04, 0.46, 1.64, 0x26303A, -L * 0.05, 1.38, 0); for (const x of [L * 0.32, -L * 0.32]) for (const z of [0.86, -0.86]) b.cyl(0.36, 0.36, 0.26, 10, 0x1E2226, x, 0.36, z, Math.PI / 2, 0, 0); const m = b.mesh(); m.castShadow = true; m.rotation.y = Math.PI; scene.add(m); CARS.push({ m, x0: [32, 52][i], v: 9 + i }); } }

// ───────────────────────── camera path (spherical keys around a target; `dn` puts the subject that many degrees below the middle of the frame)
// The first 10 seconds change picture about every 1.5 s: a quick move (mv 3) on a word.
const yTg = (dx = 0, dy = 0, dz = 0) => t => { const p = youAt(t); return [p[0] + dx, dy, p[1] + dz]; };
const CAM = [
  { t: 0, tg: [1.0, 1.4, -5.0], d: 42, az: -24, el: 24, dn: 3.0 },                                  // frame 0: the street, the stop, the bus pulling away, you running in
  { t: 1.4, tg: [0.6, 1.4, -5.0], d: 38, az: -21, el: 23, dn: 3.0 },
  { t: T.pulls - 0.1, tg: [-0.3, 1.3, -5.0], d: 33, az: -18, el: 21, dn: 3.0 },
  { t: T.away + 0.35, tg: yTg(0.8, 1.1, 0), d: 14, az: -10, el: 12, dn: 3, mv: 3 },                 // you, at the stop: the display flips to the long wait
  { t: T.turn - 0.05, tg: yTg(0.8, 1.1, 0), d: 13.2, az: -6, el: 11, dn: 3 },
  { t: T.trade + 0.45, tg: [BX, BY, BZ], d: 39, az: 4, el: 6, dn: -2.2, mv: 3 },                    // the turn: up to the billboard: you buy, then you wait
  { t: T.stop2 + 0.3, tg: [BX, BY, BZ], d: 37, az: 7, el: 6, dn: -2.2 },
  { t: T.why + 1.25, tg: [0.8, 1.2, -5.3], d: 26, az: 20, el: 20, dn: -4.0, mv: 1 },                 // "here's why": back down to the stop (the timetable strip sits under it)
  { t: T.b5, tg: [0.8, 1.2, -5.3], d: 25, az: 13, el: 20, dn: -4.0 },
  { t: T.b6 + 1.6, tg: [0.8, 1.2, -5.3], d: 23.5, az: 4, el: 19, dn: -4.0 },
  { t: T.target + 0.3, tg: [0.9, 1.2, -5.3], d: 22.5, az: -5, el: 18, dn: -4.0 },
  { t: T.chart7 + 0.75, tg: [BX, BY, BZ], d: 41, az: -3, el: 5, dn: -2.2, mv: 1 },                  // "a chart has gaps too": the whole year on the billboard
  { t: T.highs + 0.4, tg: [BX, BY, BZ], d: 39.5, az: -1, el: 5, dn: -2.2 },
  { t: T.most + 0.35, tg: [dX(188), RIBY + 1.6, BZ], d: 22, az: 3, el: 4, dn: -1.5, mv: 3 },         // "most last a day or two": the run of short gaps
  { t: T.rehook - 0.05, tg: [dX(188), RIBY + 1.6, BZ], d: 21, az: 4, el: 4, dn: -1.5 },
  { t: T.rehook + 0.5, tg: [dX(280), BY + 0.4, BZ], d: 27, az: 6, el: 4, dn: -1.0, mv: 3 },           // rehook: you, and the wait after you
  { t: T.b10 - 0.05, tg: [dX(280), BY + 0.4, BZ], d: 26, az: 8, el: 4, dn: -1.0 },
  { t: T.b10 + 0.7, tg: [BX, BY, BZ], d: 47, az: 2, el: 6, dn: -3.6, mv: 1 },                       // the coin-flip year (the strip sits under the board)
  { t: T.b11 + 1.5, tg: [BX, BY, BZ], d: 46, az: -2, el: 6, dn: -3.6 },
  { t: T.b12 + 0.9, tg: yTg(1.6, 1.0, -0.5), d: 15.5, az: -16, el: 13, dn: 3.5, mv: 1 },             // back at the stop: the crowd, the long wait
  { t: T.nobody + 0.2, tg: yTg(1.6, 1.0, -0.5), d: 14.5, az: -10, el: 12, dn: 3.5 },
  { t: T.maybe1 + 0.9, tg: [2.0, 1.2, -4.6], d: 27, az: 66, el: 13, dn: 9.0, mv: 1 },              // the last card: along the pavement, the next buses come and everyone gets on
  { t: DUR + 0.4, tg: [1.0, 1.2, -4.6], d: 25, az: 72, el: 12, dn: 9.0 },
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

// ───────────────────────── overlay (captions, banner, labels)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }      // screen positions are written as if there were no banner
const YMIN = SH ? 700 : 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);   // a label pinned to a point in the world (never under the banner or the captions)
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));
// a caption change that would land exactly on a render-segment join (every 8 s) happens two frames earlier instead, so the join stays seamless (qa.py)
const sj = x => { const k = Math.round(x / 8); return k > 0 && x > k * 8 - 1 / 30 && x <= k * 8 + 0.02 ? k * 8 - 0.07 : x; };
const chunks = [];
{
  let clause = []; let si = 0;
  const flush = () => { const n = clause.length; if (!n) return; const k = Math.ceil(n / 3); let i = 0; for (let c = 0; c < k; c++) { const size = Math.ceil((n - i) / (k - c)); chunks.push({ ws: clause.slice(i, i + size) }); i += size; } clause = []; };
  for (const w of TIM.words) { if (w.si !== si) { flush(); si = w.si; } clause.push(w); if (/[.,?!:]$/.test(w.t)) flush(); }
  flush();
  chunks.forEach(c => { c.s = sj(c.ws[0].s - 0.07); c.e = c.ws[c.ws.length - 1].e; });
  chunks[0].s = -1;                                              // the first words are on the cover frame
  chunks.forEach((c, i) => { const nx = chunks[i + 1]; c.hide = nx ? Math.min(nx.s, c.e + 0.5) : c.e + 0.8; });
}
const capEl = document.getElementById('cap'); let capIdx = -2; if (SH) capEl.style.top = (300 + SH) + 'px';
function updateCaption(t) {
  let idx = -1; for (let i = 0; i < chunks.length; i++) if (t >= chunks[i].s && t < chunks[i].hide) { idx = i; break; }
  if (idx !== capIdx) { capIdx = idx; capEl.innerHTML = idx < 0 ? '' : chunks[idx].ws.map(w => `<span class="w${w.kw ? ' kw' : ''}">${w.t.replace(/&/g, '&amp;')}</span>`).join(''); }
  if (idx < 0) return;
  const c = chunks[idx], spans = capEl.children, cover = idx === 0 && t < c.ws[0].s - 0.05;
  c.ws.forEach((w, i) => { const nx = c.ws[i + 1]; const st = cover ? 'cur' : t < sj(w.s - 0.05) ? 'fut' : (nx && t >= sj(nx.s - 0.05)) ? 'said' : 'cur'; const cl = 'w' + (w.kw ? ' kw' : '') + (st === 'cur' ? '' : ' ' + st); if (spans[i].className !== cl) spans[i].className = cl; });
}
const mark = l => l.replace(/\*([^*]+)\*/g, '<em>$1</em>');
banEl = BAN ? mk('ban', (BAN.sub ? `<div class="s">${BAN.sub}</div>` : '') + `<div class="n">${BAN.lines.map(mark).join('\n')}</div>`) : null;
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
.tl{width:920px;box-sizing:border-box;padding:28px 40px 26px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.tl .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#FFD27A;}
.tl .t b{font:800 30px/1 'JBM',monospace;letter-spacing:0;color:#fff;margin:0 3px;vertical-align:-2px;}
.tl .bx{position:relative;width:840px;height:170px;margin:12px auto 0;}
.tl .bar{position:absolute;left:0;right:0;top:86px;height:46px;}
.tl .bar i{position:absolute;top:0;height:46px;border-radius:9px;background:rgba(255,255,255,.12);box-sizing:border-box;border:2px solid rgba(8,10,26,.9);}
.tl .bar i.l.on{background:#F7A600;}
.tl .bar i.s.on{background:#7D879B;}
.tl .bus{position:absolute;top:44px;width:40px;height:30px;margin-left:-20px;border-radius:8px 10px 5px 5px;background:#E2473C;box-shadow:inset 0 -6px 0 #9A2A24;}
.tl .bus:before{content:'';position:absolute;left:5px;right:5px;top:6px;height:9px;border-radius:3px;background:#BFE3F2;}
.tl .bus:after{content:'';position:absolute;left:-1px;right:-1px;bottom:-6px;height:8px;background:radial-gradient(circle at 9px 4px,#1E2226 4px,transparent 5px),radial-gradient(circle at 31px 4px,#1E2226 4px,transparent 5px);}
.tl .lab{position:absolute;top:142px;font:800 26px/1 'JBM',monospace;color:#fff;transform:translateX(-50%);}
.tl .lab.l{color:#FFC84A;}
.tl .dot{position:absolute;top:0;width:30px;height:30px;margin-left:-15px;border-radius:50%;background:#fff;box-shadow:0 0 0 4px rgba(8,10,26,.9);}
.tl .dot.l{background:#FFE7A8;}
.tl .dot.s{background:#C9CFDA;}
.tl .f{margin-top:6px;font:700 33px/1.2 'Figtree',sans-serif;color:#fff;}
.tl .f b{font:800 40px/1 'JBM',monospace;color:#FFC84A;margin:0 4px;}
.tl .sub{margin-top:8px;font:500 21px/1.2 'Inter',sans-serif;letter-spacing:.03em;color:rgba(255,255,255,.72);}
.tl .coin{display:inline-block;width:32px;height:32px;border-radius:50%;background:#F2C230;border:3px solid #C9961A;box-sizing:border-box;vertical-align:-7px;margin-right:12px;}
.tag.disp{font:800 24px/1 'JBM',monospace;letter-spacing:.04em;text-transform:none;background:#12141C;border-color:#12141C;color:#3BE08E;}
.tag.disp.red{color:#FF6B5E;}
`}));
const chipA = mk('chip am', 'same stop · when you trade');
const youTag = mk('tag am', 'you'), dispTag = mk('tag disp', 'bus · due'), missTag = mk('tag grey', 'just missed it'), fullTag = mk('tag grey', 'full · not stopping');
const buyTag = mk('tag am', 'you buy'), waitTag = mk('tag grey', 'waiting for a new high…'), highTag = mk('tag gr', 'new highs'), shortTag = mk('tag grey', 'most gaps · <b>1–2</b> days');
const rehookChip = mk('chip am', 'it feels like it waits for you');
const crowdTag = mk('tag am', '<b>8</b> in <b>10</b> · the long wait'), boardTag = mk('tag gr', 'here it comes');
// the two timelines: the same picture, a bus stop and a chart (gaps short in grey, long in amber; ten arrivals drop at random times)
function timeline(cls, title, segs, total, dots, ticks, f, sub) {
  const el = mk('tl ' + cls, `<div class="t">${title}</div><div class="bx"><div class="bar">${segs.map(([a, b]) => `<i class="${b - a > total * 0.2 || (total > 100 && b - a > 30) ? 'l' : 's'}" style="left:${(a / total * 100).toFixed(3)}%;width:${((b - a) / total * 100).toFixed(3)}%"></i>`).join('')}</div>` +
    ticks.map(() => `<div class="bus"></div>`).join('') + dots.map(d => `<div class="dot ${d.l ? 'l' : 's'}" style="left:${(d.x / total * 100).toFixed(3)}%"></div>`).join('') + `</div><div class="f">${f}</div><div class="sub">${sub}</div>`);
  return { el, segs: [...el.querySelectorAll('.bar i')], buses: [...el.querySelectorAll('.bus')], dots: [...el.querySelectorAll('.dot')], f: el.querySelector('.f'), sub: el.querySelector('.sub'), t: el.querySelector('.t'), coin: el.querySelector('.coin') };
}
const BSEG = [[0, 4], [4, 20], [20, 24], [24, 40]];
const BDOTS = [2.3, 7.4, 11.2, 15.3, 18.6, 21.8, 27.1, 31.0, 34.6, 38.2].map(x => ({ x, l: !(x < 4 || (x > 20 && x < 24)) }));
const TLA = timeline('a', 'the timetable: a bus every <b>10</b> min', BSEG, 40, BDOTS, [0, 1, 2, 3, 4], '<b>8</b> in <b>10</b> people land in a long gap', 'the long gaps cover 16 of every 20 minutes');
TLA.el.querySelector('.bx').insertAdjacentHTML('beforeend', `<div class="lab" style="left:5%">4</div><div class="lab l" style="left:30%">16</div><div class="lab" style="left:55%">4</div><div class="lab l" style="left:80%">16</div>`);
const TLAlab = [...TLA.el.querySelectorAll('.lab')];
const CDOTS = [30, 72, 101, 133, 160, 186, 222, 265, 303, 341].map(x => ({ x, l: GAPS.some(g => isLong(g) && x > g[0] && x < g[1]) }));
const TLB = timeline('b', '<span class="coin"></span>a coin-flip chart · <b>365</b> days', GAPS, NDAY, CDOTS, [], '<b>1</b> gap in <b>10</b> lasts over a month', '');
const TLBf2 = '<b>8</b> in <b>10</b> days sit inside one';
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Buses 4 then 16 minutes apart, people arriving at random: 8 in 10 land in a long gap.\nChart: a coin-flip price, 365 days, our own odds. How waiting works, not a forecast. Not financial advice.';
const setTxt = (e, s) => { if (e.innerHTML !== s) e.innerHTML = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };
const dropY = (t, t0) => { if (t < t0) return -150; const u = seg(t, t0, t0 + 0.42); return u < 1 ? lerp(-150, 95, u * u) - Math.sin(Math.PI * c01((t - t0 - 0.3) / 0.25)) * 0 : 95 - 16 * Math.max(0, Math.sin(Math.PI * c01((t - t0 - 0.42) / 0.22))); };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  const y = youAt(t);
  // you, the display, the two who missed it with you, the bus that does not stop
  putW(youTag, proj(y[0], 2.25, y[1]), Math.max(win(t, -1, T.turn + 0.5, 0.01, 0.2), win(t, T.b12 + 0.9, T.maybe1 - 0.1, 0.25, 0.25)), 1);
  { const p = proj(-3.7, 3.05, -4.6), red = t >= T.flip; setCls(dispTag, 'abs tag disp' + (red ? ' red' : '')); setTxt(dispTag, t < T.flip ? 'bus · due' : t < T.busIn - 1.5 ? 'next bus · 16 min' : 'bus · due'); putW(dispTag, p, Math.max(win(t, -1, T.trade + 0.2, 0.01, 0.2), win(t, T.b12 + 0.9, T.maybe1, 0.2, 0.2)), (red && t < T.flip + 0.5 ? 1 + 0.12 * Math.sin(Math.PI * seg(t, T.flip, T.flip + 0.4)) : 1)); }
  putW(missTag, proj(1.0, 2.55, -4.8), win(t, 0.6, T.away - 0.2, 0.2, 0.2), pop(t, 0.6));
  putW(fullTag, proj(xB(t) + 3.5, 4.0, LB), win(t, T.beat2 + 0.05, T.away + 0.3, 0.15, 0.2), pop(t, T.beat2 + 0.05));
  // the turn
  put(chipA, W / 2, 1215, win(t, T.trade + 0.05, T.why - 0.05, 0.2, 0.2), pop(t, T.trade + 0.05));
  putW(buyTag, proj(dX(BUY), pY(PRICE[BUY]) + 0.9, BZ), Math.max(win(t, T.standing, T.why + 0.2, 0.15, 0.2), win(t, T.rehook + 0.3, T.b10 - 0.1, 0.2, 0.2)), pop(t, T.standing));
  putW(waitTag, proj(dX(255), pY(PRICE[BUY]) + 0.55, BZ), win(t, T.stop2 - 0.3, T.why + 0.4, 0.2, 0.2), pop(t, T.stop2 - 0.3));
  // strip A: the bus timetable, the bunching, the long gaps, ten people arriving at random
  { const o = win(t, T.b4 - 0.05, T.b7 + 0.15, 0.25, 0.3), bu = eio(seg(t, T.bunch, T.bunch + 1.2)), even = [0, 10, 20, 30, 40], bunched = [0, 4, 20, 24, 40];
    TLA.buses.forEach((e, i) => { e.style.left = (lerp(even[i], bunched[i], bu) / 40 * 100).toFixed(2) + '%'; });
    setTxt(TLA.t, t < T.bunch + 0.4 ? 'the timetable: a bus every <b>10</b> min' : 'buses bunch: <b>4</b> min apart, then <b>16</b>');
    const lit = t > T.half; TLA.segs.forEach((e, i) => setCls(e, (i % 2 ? 'l' : 's') + (lit ? ' on' : '')));
    TLA.segs.forEach((e, i) => { e.style.opacity = (t < T.four ? 0.35 : i % 2 === 0 || t > T.sixteen ? 1 : 0.35).toFixed(2); e.style.transform = i % 2 && t > T.because ? `scaleY(${(1 + 0.18 * win(t, T.bigger6 - 0.1, T.target + 0.6, 0.12, 0.3)).toFixed(3)})` : ''; });
    TLAlab.forEach((e, i) => { e.style.opacity = (i % 2 ? seg(t, T.sixteen, T.sixteen + 0.25) : seg(t, T.four, T.four + 0.25)).toFixed(2); });
    TLA.dots.forEach((e, i) => { const t0 = T.eight6 + i * 0.16; e.style.top = dropY(t, t0).toFixed(1) + 'px'; e.style.opacity = t < t0 ? 0 : 1; });
    TLA.f.style.opacity = seg(t, T.one6 - 0.05, T.one6 + 0.25).toFixed(2); TLA.sub.style.opacity = seg(t, T.bigger6 - 0.1, T.bigger6 + 0.25).toFixed(2);
    put(TLA.el, W / 2, 1250, o, pop(t, T.b4 - 0.05)); }
  // the chart: new highs, the gaps between them, the short ones
  putW(highTag, proj(dX(190), pY(PRICE[198]) + 0.95, BZ), win(t, T.highs - 0.1, T.most - 0.05, 0.15, 0.2), pop(t, T.highs - 0.1));
  putW(shortTag, proj(dX(188), RIBY - 0.85, BZ), win(t, T.most, T.rehook - 0.1, 0.15, 0.2), pop(t, T.most));
  put(rehookChip, W / 2, 412, win(t, T.feels, T.b10 - 0.1, 0.18, 0.2), pop(t, T.feels));
  // strip B: the same picture for a coin-flip year
  { const o = win(t, T.b10 - 0.05, T.b12 + 0.1, 0.25, 0.3);
    TLB.segs.forEach((e, i) => { const tin = T.coin + 0.03 * i; e.style.opacity = (t < tin ? 0 : 1).toFixed(2); setCls(e, (isLong(GAPS[i]) ? 'l' : 's') + (t > T.only ? ' on' : '')); e.style.transform = isLong(GAPS[i]) ? `scaleY(${(1 + 0.2 * win(t, T.one10, T.month + 0.5, 0.12, 0.3)).toFixed(3)})` : ''; });
    if (TLB.coin) TLB.coin.style.transform = `scaleX(${Math.cos(Math.max(0, t - T.coin + 0.3) * 14 * (1 - seg(t, T.coin + 0.6, T.coin + 1.2))).toFixed(3)})`;
    TLB.dots.forEach((e, i) => { const t0 = T.eight11 + i * 0.17; e.style.top = dropY(t, t0).toFixed(1) + 'px'; e.style.opacity = t < t0 ? 0 : 1; });
    setTxt(TLB.f, t < T.eight11 ? '<b>1</b> gap in <b>10</b> lasts over a month' : TLBf2); TLB.f.style.opacity = (t < T.eight11 ? seg(t, T.only, T.only + 0.3) : seg(t, T.days + 0.4, T.days + 0.7)).toFixed(2);
    put(TLB.el, W / 2, 1250, o, pop(t, T.b10 - 0.05)); }
  // back at the stop: the crowd that got the long wait; the buses come
  putW(crowdTag, proj(1.6, 2.9, -5.3), win(t, T.long12 - 0.15, T.maybe1 - 0.1, 0.2, 0.25), pop(t, T.long12 - 0.15));
  putW(boardTag, proj(xC(t) + 1.0, 4.2, LB), win(t, T.busIn - 0.9, T.busIn + 1.6, 0.2, 0.3), pop(t, T.busIn - 0.9), YMIN, 1560);
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 900, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function placePerson(m, x, z, moving, t, ph, face = null, vis = 1) {
  m.visible = vis > 0.01; if (!m.visible) return; m.position.set(x, 0.18 + Math.abs(Math.sin(t * 9 + ph)) * 0.09 * moving, z); m.scale.setScalar(m.userData.s0 ?? 1); m.scale.multiplyScalar(Math.max(0.001, vis));
  if (face != null) m.rotation.y = face;
}
function renderAt(t) {
  const s = skyAt(t);
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  // buses
  busA.position.set(xA(Math.max(0, t)), 0, LB); busA.visible = xA(t) < 140;
  busB.position.set(xB(t), 0, LB); busB.visible = xB(t) > -70 && xB(t) < 140;
  busC.position.set(xC(t), 0, LB); busC.visible = xC(t) > -80; busD.position.set(xD(t), 0, LB); busD.visible = xD(t) > -80;
  CARS.forEach(c => { const x = c.x0 - c.v * t - 40; c.m.position.set(x, 0, LC); c.m.visible = x > -60; });
  // you
  const y = youAt(t); placePerson(you, y[0], y[1], y[2], t, 0.3, y[2] > 0.05 ? (t < T.arriveYou ? -0.35 : 0.3) : -Math.PI / 2 + 0.0 + 0.15 * Math.sin(t * 0.7), 1 - (y[4] || 0));
  you.rotation.y = y[2] > 0.05 ? (t < T.arriveYou ? -0.25 : -0.6) : -Math.PI / 2 + 0.25 * Math.sin(t * 0.5);
  youRing.position.set(y[0], 0.21, y[1]); youRing.scale.setScalar(1.2 + 0.08 * Math.sin(t * 5)); youRing.visible = you.visible;
  YOU_MAT.emissiveIntensity = 0.14 + 0.25 * (s.glow || 0);
  // the crowd at the stop
  crowd.forEach((c, i) => { const p = crowdAt(c, t); placePerson(c.m, p[0], p[1], p[2], t, i * 1.3, null, p[3]); c.m.rotation.y = p[2] > 0.05 ? (t >= c.board ? -0.9 : c.from > 0 ? Math.PI : 0) : -Math.PI / 2 + 0.35 * Math.sin(t * 0.4 + i) + (i % 2 ? 0.4 : -0.3); });
  // people walking by
  WALK.forEach((w, i) => { const x = wrap(w.x0 + w.dir * w.v * t); placePerson(w.m, x, w.z, 1, t, i, w.dir > 0 ? 0 : Math.PI, Math.abs(x) < 58 ? 1 : 0); });
  boardAt(t);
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
  const boxes = SOLIDS.map(([x0, x1, z0, z1, h]) => [x0, x1, z0, z1, 0, h, 'building']); boxes.push([BX - BW / 2 - 1, BX + BW / 2 + 1, BZ - 1.0, BZ + 1.0, 0, BY + BH / 2 + 1, 'billboard']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (c.x > x0 - 0.7 && c.x < x1 + 0.7 && c.z > z0 - 0.7 && c.z < z1 + 0.7 && c.y > y0 - 0.7 && c.y < y1 + 0.7) { hit = nm; break; }
    for (const [bx, nm] of [[xA(t), 'bus A'], [xB(t), 'bus B'], [xC(t), 'bus C'], [xD(t), 'bus D']]) if (!hit && Math.abs(c.x - bx) < 6.5 && Math.abs(c.z - LB) < 2.2 && c.y < 4) hit = nm;
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', arrivals: crowd.map(c => r3(c.tA)).filter(x => x > 0), boards: crowd.map(c => r3(c.board)), dropsA: BDOTS.map((d, i) => [r3(T.eight6 + i * 0.16 + 0.42), d.l ? 1 : 0]), dropsB: CDOTS.map((d, i) => [r3(T.eight11 + i * 0.17 + 0.42), d.l ? 1 : 0]),
  highs: HIGHS.map(h => r3(h <= BUY ? T.trade + (h / BUY) * (T.standing + 0.3 - T.trade) : T.chart7 + (h - 262) / (NDAY - 262) * (T.wait7 - T.chart7))).filter(x => x > T.trade), ribbon: GAPS.map((g, i) => r3(T.wait7 + 0.04 * i)), ribbonB: GAPS.map((g, i) => r3(T.coin + 0.03 * i)), busB: r3(31.5 / 13), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
