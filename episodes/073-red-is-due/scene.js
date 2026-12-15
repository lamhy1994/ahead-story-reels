// Red Is Due (episode 73, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a roulette table on a casino terrace by the sea, on a sunny afternoon. The wheel is spinning, the ball is
// running, and the whole table pushes its chips onto RED: the big results board behind the table shows five blacks in a row. The ball drops
// into black again (six). At the turn the board becomes a price chart: five red days. "Here's the problem": the board goes back to 1913 and
// counts 26 blacks in a row while the crowd keeps piling chips on red. "No memory": the 26 discs fade out; red is 18 pockets in 37 on every
// spin. Then the price: every day a coin flip; five down days squeeze like a spring; a whole year of days with about six such runs; day six
// flips both ways. Golden light: after five blacks / after five down days, both owe you nothing. Sunset: you turn round from the table with
// your little tally card. The wheel keeps spinning behind you.
import * as THREE from 'three';
import { SKIN, rng, GB, person, crowdGeos, palm } from './kit.js';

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
const OPEN = Object.assign({ words: 'quote', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.45,                                                                            // the whole table pushes its chips onto red
  due1: wt(1, 'due'), says: wt(1, 'says'), whole: wt(1, 'whole') - 0.08, five1: wt(1, 'five') - 0.08, blacks1: wt(1, 'blacks') - 0.08, row1: wt(1, 'row') - 0.05,
  turn: S(2) - 0.05, think: wt(2, 'think') - 0.08, market: wt(2, 'market') - 0.1, falls: wt(2, 'falls') - 0.08, running2: wt(2, 'running') - 0.08,
  why: S(3) - 0.05, problem: wt(3, 'problem') - 0.08,
  b4: S(4) - 0.05, y1913: wt(4, '1913') - 0.08, monte: wt(4, 'Monte') - 0.08, wheel4: wt(4, 'wheel') - 0.08, black4: wt(4, 'black') - 0.06, n26: wt(4, '26') - 0.08, row4: wt(4, 'row') - 0.05,
  b5: S(5) - 0.05, crowd: wt(5, 'crowd') - 0.08, betting: wt(5, 'betting') - 0.08, red5: wt(5, 'red') - 0.08, sure: wt(5, 'sure') - 0.08, due5: wt(5, 'due') - 0.08,
  b6: S(6) - 0.05, wheel6: wt(6, 'wheel') - 0.08, memory6: wt(6, 'memory') - 0.1, red6: wt(6, 'red') - 0.08, never6: wt(6, 'never') - 0.1, likely: wt(6, 'likely') - 0.08,
  b7: S(7) - 0.05, price7: wt(7, 'price') - 0.08, trend7: wt(7, 'trend') - 0.08, memory7: wt(7, 'memory') - 0.08, either7: wt(7, 'either') - 0.08,
  rehook: S(8) - 0.05, five8: wt(8, 'five') - 0.08, down8: wt(8, 'down') - 0.08, bounce: wt(8, 'bounce') - 0.1, coming: wt(8, 'coming') - 0.08,
  b9: S(9) - 0.05, falls9: wt(9, 'falls') - 0.08, six9: wt(9, 'six') - 0.1, year9: wt(9, 'year') - 0.08,
  b10: S(10) - 0.05, six10: wt(10, 'six') - 0.08, either10: wt(10, 'either') - 0.1,
  b11: S(11) - 0.05, blacks11: wt(11, 'blacks') - 0.08, owes: wt(11, 'owes') - 0.08, nothing11: wt(11, 'nothing') - 0.1, after2: wt(11, 'After', 1) - 0.05, down11: wt(11, 'down') - 0.08, neither: wt(11, 'neither') - 0.1, chart11: wt(11, 'chart') - 0.08,
  b12: S(12) - 0.05, maybe1: wt(12, 'Maybe', 0) - 0.1, nothing12: wt(12, 'nothing') - 0.1, maybe2: wt(12, 'Maybe', 1) - 0.1, only: wt(12, 'only') - 0.08, count: wt(12, 'count') - 0.08,
  end: E(12),
};
T.use = T.end + 0.3;
T.land6 = T.row1 + 0.32;                     // the sixth black lands just after "in a row"
T.rake = T.land6 + 0.55;                     // the croupier rakes the red bets away
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 140, 900);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.2, 3000);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.25; sun.shadow.camera.near = 1; sun.shadow.camera.far = 400; scene.add(sun, sun.target);
const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, glow, az, el, orb, orbS, sea) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, glow, az, el, orb: hx(orb), orbS, sea: hx(sea) });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF4ECD2, 0xE9E6D8, 0xFFF1D6, 3.1, 0xCFE8FF, 0xD2AE7C, 1.8, 0, -60, 50, 0xFFF8E0, 38, 0x2E8FC8),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 2.9, 0xE8D2B0, 0xC08A55, 1.6, 0.15, -78, 24, 0xFFE0A0, 44, 0x3C86B8),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9A58, 2.6, 0xD8B8E0, 0xA87A58, 2.0, 0.6, -86, 9, 0xFFB060, 56, 0x6A6AA0),
};
// one afternoon: bright through the story and the numbers, golden for the ending, sunset on the last line
const SKY = [[0, 'DAY'], [T.b11 - 0.4, 'DAY'], [T.b11 + 1.4, 'GOLDEN'], [T.b12 - 0.2, 'GOLDEN'], [T.b12 + 2.6, 'SUNSET'], [DUR + 1, 'SUNSET']];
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
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return { cv, g: cv.getContext('2d'), tx }; }
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const ctext = (g, s, x, y, font, col, al = 'center') => { g.font = font; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };

// ───────────────────────── the terrace: a stone platform over the sea, a casino front behind (-z), palms, a balustrade
const seaM = new THREE.MeshLambertMaterial({ color: 0x2E8FC8 });
const sea = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2), seaM); sea.position.y = -2.2; sea.receiveShadow = true; scene.add(sea);
const ter = new GB();
ter.box(30, 2.2, 24, 0xD9CDB4, 1.5, -1.1, 0.5);                                                         // the platform (x -13.5..16.5, z -11.5..12.5)
for (let i = -13; i < 16; i++) for (let k = -11; k < 12; k++) if ((i + k) % 2 === 0) ter.box(1.0, 0.02, 1.0, 0xC9B48E, i + 0.5, 0.012, k + 0.5);    // checkered tiles
for (const [x0, x1, z] of [[-13.5, 16.5, 12.5]]) { ter.box(x1 - x0, 0.16, 0.5, 0xEDE4D0, (x0 + x1) / 2, 1.0, z); ter.box(x1 - x0, 0.2, 0.6, 0xE2D7BE, (x0 + x1) / 2, 0.1, z); for (let x = x0 + 0.3; x < x1; x += 0.55) ter.cyl(0.09, 0.12, 0.78, 6, 0xF2EADA, x, 0.55, z); }
for (const [z0, z1, x] of [[-11.5, 12.5, -13.5]]) { ter.box(0.5, 0.16, z1 - z0, 0xEDE4D0, x, 1.0, (z0 + z1) / 2); ter.box(0.6, 0.2, z1 - z0, 0xE2D7BE, x, 0.1, (z0 + z1) / 2); for (let z = z0 + 0.3; z < z1; z += 0.55) ter.cyl(0.09, 0.12, 0.78, 6, 0xF2EADA, x, 0.55, z); }
// the casino front: a long cream building with arched windows, columns and two domed towers
const FZ = -11.2;
ter.box(30, 9, 3, 0xF1E6CF, 1.5, 4.5, FZ - 1.5); ter.box(30.6, 0.7, 3.4, 0xE2D2B0, 1.5, 9.2, FZ - 1.5); ter.box(30.2, 0.5, 3.2, 0xD8C6A0, 1.5, 0.25, FZ - 1.4);
for (let x = -12; x <= 15; x += 3) { ter.box(0.5, 7.2, 0.5, 0xFBF4E4, x, 4.0, FZ + 0.05); ter.box(1.7, 3.8, 0.1, 0x6E8FB0, x + 1.5, 3.4, FZ + 0.02); ter.cyl(0.85, 0.85, 0.1, 10, 0x6E8FB0, x + 1.5, 5.3, FZ + 0.02, Math.PI / 2, 0, 0); ter.box(1.9, 0.2, 0.3, 0xE2D2B0, x + 1.5, 1.45, FZ + 0.1); }
for (const x of [-11.5, 14.5]) { ter.box(4.2, 13, 4.2, 0xF4EAD5, x, 6.5, FZ - 1.6); ter.dome(2.3, 0x7FA6A0, x, 13, FZ - 1.6); ter.cyl(0.12, 0.12, 1.6, 6, 0xC9A24A, x, 15.9, FZ - 1.6); ter.ball(0.25, 0, 0xE2B24A, x, 16.8, FZ - 1.6); }
ter.dome(4.2, 0x8DB3AC, 1.5, 9.5, FZ - 1.8);
// planters and low hedges along the terrace
for (const [x, z] of [[-10, 9], [12, 9], [-10, -6], [12, -6]]) { ter.box(1.6, 0.7, 1.6, 0xE2D7BE, x, 0.35, z); }
const terM = ter.mesh(); terM.castShadow = true; scene.add(terM);
{ const pr = rng(7302); for (const [x, z, h] of [[-10, 9, 7.5], [12, 9, 8.2], [-10, -6, 8.0], [12, -6, 7.2], [-12.5, 3.5, 6.8]]) { const p = palm(h, pr); p.position.set(x, 0.7, z); scene.add(p); } }
// far hills and the bay (low-poly), behind the balustrades
{ const hb = new GB(), hr = rng(7303); for (let i = 0; i < 26; i++) { const a = -2.2 + i * 0.17, R = 520 + hr() * 140; hb.cone(70 + hr() * 70, 60 + hr() * 120, 6, [0x6F8F6A, 0x7E9A72, 0x5F7F64][i % 3], Math.cos(a) * R, 20, Math.sin(a) * R); } const hm = hb.mesh(); hm.castShadow = false; hm.receiveShadow = false; scene.add(hm); }
{ const bb = new GB(), br = rng(7304); for (let i = 0; i < 40; i++) { const x = -260 - br() * 140, z = -200 + i * 11 + br() * 6; bb.box(6 + br() * 8, 8 + br() * 26, 6 + br() * 8, [0xF2E6CF, 0xEAD9B2, 0xF6EFE2, 0xE8C8A0][i % 4], x, 4, z); } const bm = bb.mesh(); bm.castShadow = false; scene.add(bm); }

// ───────────────────────── the roulette table: felt along x, the wheel at the -x end
const TY = 0.92, WX = -1.65, WR = 0.6;                                                    // table top height, wheel centre x, bowl radius
const tbl = new GB();
tbl.box(4.8, 0.14, 1.8, 0x5A3418, 0, TY - 0.08, 0); for (const z of [-0.88, 0.88]) tbl.box(4.9, 0.09, 0.14, 0x7A4A24, 0, TY + 0.02, z); for (const x of [-2.4, 2.4]) tbl.box(0.14, 0.09, 1.9, 0x7A4A24, x, TY + 0.02, 0);   // wood slab and a rail round the edge
for (const [x, z] of [[-2.1, -0.65], [-2.1, 0.65], [2.1, -0.65], [2.1, 0.65], [0, -0.65], [0, 0.65]]) tbl.box(0.16, TY - 0.14, 0.16, 0x4A2A14, x, (TY - 0.14) / 2, z);
tbl.box(4.4, 0.12, 1.4, 0x3E2412, 0, 0.18, 0);
tbl.cyl(WR + 0.08, WR + 0.12, 0.2, 36, 0x5A3418, WX, TY - 0.02, 0);                                    // the wheel's wooden bowl
tbl.cyl(WR, WR, 0.04, 36, 0x3A2010, WX, TY + 0.04, 0);
const tblM = tbl.mesh(); scene.add(tblM);
// the felt, with the betting layout drawn on it (x -0.95..2.25, z -0.72..0.72)
const FX0 = -0.95, FX1 = 2.25, FZ0 = -0.72, FZ1 = 0.72;
const FELT = canvasTex(1280, 576);
{ const g = FELT.g, w = 1280, h = 576; g.fillStyle = '#1E7A4A'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#F4EFE2'; g.lineWidth = 5;
  const gx0 = 90, gx1 = 1230, gy0 = 30, gy1 = 330, cw = (gx1 - gx0) / 12, ch = (gy1 - gy0) / 3;
  const REDS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
  for (let c = 0; c < 12; c++) for (let r = 0; r < 3; r++) { const n = c * 3 + (3 - r), x = gx0 + c * cw, y = gy0 + r * ch; g.strokeRect(x, y, cw, ch); g.fillStyle = REDS.has(n) ? '#D8302C' : '#16161C'; g.beginPath(); g.ellipse(x + cw / 2, y + ch / 2, cw * 0.36, ch * 0.36, 0, 0, 7); g.fill(); ctext(g, String(n), x + cw / 2, y + ch / 2 + 2, '800 40px Figtree', '#FFFFFF'); }
  g.strokeRect(20, gy0, gx0 - 20, gy1 - gy0); g.fillStyle = '#2E9A5E'; g.fillRect(24, gy0 + 4, gx0 - 28, gy1 - gy0 - 8); ctext(g, '0', 55, (gy0 + gy1) / 2, '800 44px Figtree', '#FFFFFF');
  const oy0 = 360, oy1 = 540, ow = (gx1 - gx0) / 6, LAB = ['1-18', 'EVEN', 'RED', 'BLACK', 'ODD', '19-36'];
  for (let i = 0; i < 6; i++) { const x = gx0 + i * ow; g.strokeRect(x, oy0, ow, oy1 - oy0);
    if (LAB[i] === 'RED' || LAB[i] === 'BLACK') { g.fillStyle = LAB[i] === 'RED' ? '#D8302C' : '#16161C'; g.beginPath(); g.moveTo(x + ow / 2, oy0 + 22); g.lineTo(x + ow - 28, (oy0 + oy1) / 2); g.lineTo(x + ow / 2, oy1 - 22); g.lineTo(x + 28, (oy0 + oy1) / 2); g.closePath(); g.fill(); g.stroke(); }
    else ctext(g, LAB[i], x + ow / 2, (oy0 + oy1) / 2, '800 40px Figtree', '#F4EFE2'); }
  FELT.tx.needsUpdate = true; }
const feltM = new THREE.Mesh(new THREE.PlaneGeometry(FX1 - FX0, FZ1 - FZ0).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: FELT.tx })); feltM.position.set((FX0 + FX1) / 2, TY + 0.003, (FZ0 + FZ1) / 2); feltM.receiveShadow = true; scene.add(feltM);
const fp = (u, v) => [lerp(FX0, FX1, u / 1280), TY, lerp(FZ0, FZ1, v / 576)];        // felt canvas px -> world
const REDSPOT = fp(90 + 2.5 * 190, 450), BLACKSPOT = fp(90 + 3.5 * 190, 450);
// the wheel: a rotor of 37 pockets (0 green, then red and black in turn), frets, a turret; the ball runs round the rim
const NP = 37, PR0 = 0.3, PR1 = 0.47;
const rotor = new THREE.Group(); rotor.position.set(WX, TY + 0.1, 0); scene.add(rotor);
{ const pos = [], col = [], c = new THREE.Color();
  for (let i = 0; i < NP; i++) { const a0 = (i - 0.5) / NP * Math.PI * 2, a1 = (i + 0.5) / NP * Math.PI * 2; c.set(i === 0 ? 0x1E9A50 : i % 2 ? 0xD8302C : 0x18181E);
    const P0 = [Math.cos(a0) * PR0, 0, Math.sin(a0) * PR0], P1 = [Math.cos(a1) * PR0, 0, Math.sin(a1) * PR0], Q0 = [Math.cos(a0) * PR1, 0, Math.sin(a0) * PR1], Q1 = [Math.cos(a1) * PR1, 0, Math.sin(a1) * PR1];
    for (const v of [P0, Q1, Q0, P0, P1, Q1]) { pos.push(...v); col.push(c.r, c.g, c.b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.receiveShadow = true; rotor.add(m);
  const b = new GB(); b.cyl(PR0, PR0 + 0.02, 0.05, 24, 0x8A5A2A, 0, 0.0, 0); b.cone(0.16, 0.16, 12, 0xC9A24A, 0, 0.1, 0); b.cyl(0.03, 0.03, 0.2, 6, 0xE2C27A, 0, 0.22, 0);
  for (const a of [0, Math.PI / 2, Math.PI, 1.5 * Math.PI]) b.cyl(0.018, 0.018, 0.22, 5, 0xE2C27A, Math.cos(a) * 0.11, 0.2, Math.sin(a) * 0.11, 0, -a, Math.PI / 2);
  for (let i = 0; i < NP; i++) { const a = (i + 0.5) / NP * Math.PI * 2; b.box(PR1 - PR0, 0.04, 0.008, 0xD8D2C2, Math.cos(a) * (PR0 + PR1) / 2, 0.02, Math.sin(a) * (PR0 + PR1) / 2, 0, -a, 0); }
  b.cyl(PR1 + 0.1, PR1 + 0.02, 0.03, 40, 0x4A2A12, 0, -0.04, 0);
  rotor.add(b.mesh()); }
const rotA = t => 0.85 * t;                                                               // the rotor turns slowly the whole time
const ballM = new THREE.Mesh(new THREE.IcosahedronGeometry(0.034, 1), new THREE.MeshBasicMaterial({ color: 0xFFFFFF, toneMapped: false })); scene.add(ballM);
const ballGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); ballGlow.scale.setScalar(0.22); scene.add(ballGlow);
// spins: [launch, start of the drop, pocket]; the ball sits in its pocket between spins. 26 is a black pocket, 7 another.
const SPINS = [[-2.4, T.land6 - 0.45, 26], [T.b4 + 0.1, T.black4 - 0.4, 8], [T.b12 - 0.2, DUR + 9, 4]];
const pocketA = i => i / NP * Math.PI * 2;
function ballAt(t) {                                                                      // [x, y, z, in pocket 0..1]
  let s = SPINS[0]; for (const sp of SPINS) if (t >= sp[0]) s = sp;
  const [t0, td, pk] = s, tl = td + 0.45;
  const run = tt => 2.6 + 7.2 * (tt - t0) - 0.55 * Math.pow(tt - t0, 2) * 0.5;               // the ball's angle while it runs (against the rotor)
  if (t < td) { const a = -run(Math.min(t, td)), r = 0.555; return [WX + Math.cos(a) * r, TY + 0.13, Math.sin(a) * r, 0]; }
  const aRun = -run(td), aPk = rotA(tl) + pocketA(pk); let target = aPk; while (target > aRun) target -= Math.PI * 2; while (target < aRun - Math.PI * 2) target += Math.PI * 2;
  if (t < tl) { const u = seg(t, td, tl), a = lerp(aRun, target, eo(u)), r = lerp(0.555, (PR0 + PR1) / 2, eio(u)); return [WX + Math.cos(a) * r, TY + 0.13 - 0.02 * u + 0.025 * Math.abs(Math.sin(u * 9)) * (1 - u), Math.sin(a) * r, u]; }
  const a = rotA(t) + pocketA(pk), r = (PR0 + PR1) / 2; return [WX + Math.cos(a) * r, TY + 0.115, Math.sin(a) * r, 1];
}

// ───────────────────────── the results board behind the table (a canvas on two posts, facing the table)
const SCX = 0.2, SCY = 3.95, SCZ = -4.2, SCW = 4.4, SCH = 3.6;
{ const b = new GB(); b.box(SCW + 0.5, SCH + 0.5, 0.25, 0x23262E, SCX, SCY, SCZ - 0.15); for (const x of [SCX - SCW / 2 + 0.6, SCX + SCW / 2 - 0.6]) b.box(0.24, SCY - SCH / 2, 0.24, 0x3A3F48, x, (SCY - SCH / 2) / 2, SCZ - 0.15); b.box(SCW + 0.7, 0.3, 0.5, 0xC9A24A, SCX, SCY + SCH / 2 + 0.3, SCZ - 0.1); scene.add(b.mesh()); }
const SCR = canvasTex(1024, 838);
const scrM = new THREE.MeshBasicMaterial({ map: SCR.tx, toneMapped: false, fog: false });
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCW, SCH), scrM); screen.position.set(SCX, SCY, SCZ + 0.01); scene.add(screen);

// ───────────────────────── people: players round the front and the end, two on the far side, the croupier, onlookers
function figure(o = {}) {
  const g = new THREE.Group(), top = o.robe;
  const body = person({ robe: top, skin: o.skin, short: o.short, hair: o.hair, shirt: o.shirt, tie: o.tie, s: o.s ?? 1.0 }); g.add(body);
  const arm = new THREE.Group(); { const b = new GB(); b.cyl(0.07, 0.08, 0.52, 6, top, 0, -0.26, 0); b.ball(0.085, 0, o.skin, 0, -0.52, 0); arm.add(b.mesh()); }
  arm.position.set(0.1, 1.18, o.left ? -0.27 : 0.27); arm.rotation.z = 0.15; g.add(arm);
  g.userData = { arm, body }; scene.add(g); return g;
}
const faceTo = (dx, dz) => Math.atan2(-dz, dx);
const HAIRS = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0x8A3A22];
const PL = [                                                                               // x, z, facing, top, skin, hair, chip colour
  [-0.55, 1.28, faceTo(0, -1), 0x3B6FB8, SKIN[2], 0x2A1E16, 0x3B8FE0],
  [1.45, 1.3, faceTo(0, -1), 0xC8423A, SKIN[4], 0x6B4A2E, 0xF2F2F2],
  [2.3, 1.15, faceTo(-0.4, -1), 0x2FA39A, SKIN[0], 0x1C1C22, 0x2FC46A],
  [3.0, 0.15, faceTo(-1, 0), 0x7A4FA0, SKIN[3], 0x9A9FA6, 0xE8508A],
  [2.75, -1.0, faceTo(-0.7, 1), 0x4C9A62, SKIN[1], 0x8A3A22, 0xF2C230],
  [1.25, -1.3, faceTo(0, 1), 0xD9664A, SKIN[2], 0x4A3222, 0x9A6AE0],
  [0.05, -1.32, faceTo(0, 1), 0x23315E, SKIN[4], 0x2A1E16, 0x5AD0E0],
];
const players = PL.map(([x, z, f, top, skin, hair, chip], i) => { const g = figure({ robe: top, skin, short: hair, s: 0.97 + (i % 3) * 0.03 }); g.position.set(x, 0, z); g.rotation.y = f; g.userData.chip = chip; g.userData.ph = i * 1.37; return g; });
const croupier = figure({ robe: 0x1C1C22, skin: SKIN[1], short: 0x1C1C22, shirt: 0xFFFFFF, tie: 0x8A1C1C }); croupier.position.set(-1.0, 0, -1.3); croupier.rotation.y = faceTo(0, 1);
// you: amber top, a ring at your feet, a tally card in your hand at the end
const YOU0 = [0.45, 1.3];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const youG = figure({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, s: 1.0 }); youG.userData.body.material = YOU_MAT;
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.72, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false })); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFE2B0, 0, 9, 1.4); scene.add(youLight);
const TALLY = canvasTex(256, 176);
{ const g = TALLY.g; g.fillStyle = '#FBF6E8'; g.fillRect(0, 0, 256, 176); g.strokeStyle = '#C9BFA6'; g.lineWidth = 4; g.strokeRect(6, 6, 244, 164); ctext(g, 'BLACK', 128, 34, '800 30px Inter', '#1C1C22');
  g.strokeStyle = '#1C1C22'; g.lineWidth = 9; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(52 + i * 30, 70); g.lineTo(52 + i * 30, 150); g.stroke(); } g.beginPath(); g.moveTo(36, 140); g.lineTo(160, 80); g.stroke(); g.beginPath(); g.moveTo(200, 70); g.lineTo(200, 150); g.stroke(); TALLY.tx.needsUpdate = true; }
const tally = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.235), new THREE.MeshBasicMaterial({ map: TALLY.tx, toneMapped: false, side: THREE.DoubleSide })); tally.position.set(0.36, 1.08, 0); tally.rotation.y = Math.PI / 2; tally.rotation.x = 0; youG.add(tally);
// onlookers: standing at the rail behind the players and round two more tables further off
const CG = crowdGeos(); const LOOK = [];
{ const lr = rng(7305); for (const [x, z] of [[-3.3, 1.2], [-3.2, -0.6], [3.8, 1.5], [3.9, -1.4], [-2.6, 2.1], [4.4, 0.2]]) LOOK.push({ x, z, f: Math.atan2(-(0 - z), 0 - x), top: [0x3B6FB8, 0xE0A23A, 0x9A9FA6, 0x4C9A62, 0xD94F70, 0xE8E2D0][LOOK.length % 6], skin: SKIN[Math.floor(lr() * 5)], hair: HAIRS[Math.floor(lr() * 6)], ph: lr() * 6 });
  for (const [cx, cz] of [[8.5, -3.5], [-7.5, 4.5], [9.5, 5.5]]) { for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + lr(); LOOK.push({ x: cx + Math.cos(a) * 1.7, z: cz + Math.sin(a) * 1.2, f: Math.atan2(Math.sin(a), -Math.cos(a)), top: [0x3B6FB8, 0xC8423A, 0x2FA39A, 0x7A4FA0, 0xE8E2D0, 0x23315E][k], skin: SKIN[Math.floor(lr() * 5)], hair: HAIRS[Math.floor(lr() * 6)], ph: lr() * 6 }); } } }
const lkB = new THREE.InstancedMesh(CG.body, new THREE.MeshLambertMaterial({ vertexColors: true }), LOOK.length), lkH = new THREE.InstancedMesh(CG.head, new THREE.MeshLambertMaterial({ vertexColors: true }), LOOK.length), lkR = new THREE.InstancedMesh(CG.hair, new THREE.MeshLambertMaterial({ vertexColors: true }), LOOK.length);
{ const c = new THREE.Color(); LOOK.forEach((p, i) => { lkB.setColorAt(i, c.set(p.top)); lkH.setColorAt(i, c.set(p.skin)); lkR.setColorAt(i, c.set(p.hair)); }); }
for (const m of [lkB, lkH, lkR]) { m.frustumCulled = false; m.castShadow = true; scene.add(m); }
{ const b = new GB(); for (const [cx, cz] of [[8.5, -3.5], [-7.5, 4.5], [9.5, 5.5]]) { b.cyl(1.35, 1.35, 0.1, 20, 0x1E7A4A, cx, 0.88, cz); b.cyl(1.42, 1.42, 0.08, 20, 0x5A3418, cx, 0.82, cz); b.cyl(0.25, 0.4, 0.8, 8, 0x3E2412, cx, 0.4, cz); } const m = b.mesh(); m.scale.set(1, 1, 1); scene.add(m); }
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _p4 = new THREE.Vector3(), _s4 = new THREE.Vector3(), _ax = new THREE.Vector3(0, 1, 0);
function updateLookers(t) {
  LOOK.forEach((p, i) => { const bob = 0.015 * Math.sin(t * 1.7 + p.ph); _q4.setFromAxisAngle(_ax, p.f + 0.15 * Math.sin(t * 0.5 + p.ph));
    _p4.set(p.x, 0, p.z); _s4.set(1, 1, 1); _m4.compose(_p4, _q4, _s4); lkB.setMatrixAt(i, _m4);
    _p4.set(p.x, 1.43 + bob, p.z); _m4.compose(_p4, _q4, _s4); lkH.setMatrixAt(i, _m4); lkR.setMatrixAt(i, _m4); });
  for (const m of [lkB, lkH, lkR]) m.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── chips: a stack in front of every player; the bets slide onto RED at 1.5 s, the croupier rakes them after the
// sixth black, and the crowd piles them on again while 1913 counts up
const CHIP = []; const CHR = rng(7306);
const spotOf = (x, z) => { const zz = z > 0.5 ? FZ1 - 0.1 : z < -0.5 ? FZ0 + 0.1 : z, xx = x > 2.4 ? FX1 - 0.12 : x; return [Math.max(FX0 + 0.1, Math.min(FX1 - 0.1, xx)), Math.max(FZ0 + 0.08, Math.min(FZ1 - 0.08, zz))]; };
const ALLP = [...PL.map(p => [p[0], p[1], p[6]]), [YOU0[0], YOU0[1], 0xF7A600]];
ALLP.forEach(([x, z, col], pi) => { const [sx, sz] = spotOf(x, z);
  for (let k = 0; k < 5; k++) CHIP.push({ col, x0: sx + (z > 0.5 ? 0 : 0), z0: sz, y0: TY + 0.012 + k * 0.024 });                            // the stack they keep
  for (let k = 0; k < 4; k++) { const ox = (CHR() - 0.5) * 0.36, oz = (CHR() - 0.5) * 0.16, early = pi === 0 || pi === ALLP.length - 1; CHIP.push({ col, x0: sx + 0.14, z0: sz, y0: TY + 0.012 + k * 0.024, bet: 1, x1: REDSPOT[0] + ox, z1: REDSPOT[2] + oz, y1: TY + 0.012 + (pi % 3) * 0.024 + k * 0.024, tb: early ? -0.22 + k * 0.06 + (pi ? 0.1 : 0) : T.beat2 + pi * 0.05 + CHR() * 0.12 }); } });
for (let k = 0; k < 70; k++) { const pi = Math.floor(CHR() * ALLP.length), [sx, sz] = spotOf(ALLP[pi][0], ALLP[pi][1]), a = CHR() * 6.28, r = Math.sqrt(CHR()) * 0.22;
  CHIP.push({ col: ALLP[pi][2], x0: sx, z0: sz, y0: TY + 0.03, bet: 2, x1: REDSPOT[0] + Math.cos(a) * r * 1.3, z1: REDSPOT[2] + Math.sin(a) * r * 0.55, y1: TY + 0.012 + Math.floor(k / 10) * 0.024 * (1 - r * 2), tb: T.crowd - 0.1 + k * (T.due5 + 0.6 - T.crowd) / 70 }); }
const chips = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.07, 0.022, 14), new THREE.MeshLambertMaterial({ vertexColors: false }), CHIP.length);
{ const c = new THREE.Color(); CHIP.forEach((ch, i) => chips.setColorAt(i, c.set(ch.col))); } chips.castShadow = true; chips.frustumCulled = false; scene.add(chips);
const RAKE_TO = [-0.9, TY, -0.55];
function chipPos(ch, t) {
  if (!ch.bet) return [ch.x0, ch.y0, ch.z0, 1];
  if (t < ch.tb) return ch.bet === 2 ? [ch.x0, ch.y0, ch.z0, 0] : [ch.x0, ch.y0, ch.z0, 1];
  const u = eio(seg(t, ch.tb, ch.tb + 0.42)); let p = [lerp(ch.x0, ch.x1, u), lerp(ch.y0, ch.y1, u) + Math.sin(Math.PI * u) * 0.12, lerp(ch.z0, ch.z1, u), 1];
  if (ch.bet === 1 && t > T.rake) { const v = eio(seg(t, T.rake, T.rake + 0.6)); p = [lerp(p[0], RAKE_TO[0], v), p[1], lerp(p[2], RAKE_TO[2], v), 1 - seg(t, T.rake + 0.45, T.rake + 0.6)]; }
  return p;
}
function updateChips(t) {
  for (let i = 0; i < CHIP.length; i++) { const p = chipPos(CHIP[i], t); _p4.set(p[0], p[1], p[2]); _s4.setScalar(Math.max(0.0001, p[3])); _m4.compose(_p4, _q4.identity(), _s4); chips.setMatrixAt(i, _m4); }
  chips.instanceMatrix.needsUpdate = true;
}
const redGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: radial('rgba(255,90,70,0.9)', 'rgba(255,90,70,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0 })); redGlow.position.set(REDSPOT[0], TY + 0.01, REDSPOT[2]); scene.add(redGlow);

// ───────────────────────── the board's pictures
const HIST = 'RBRRBBBBB';                                                                    // the last results before the video: five blacks to finish
const YEAR = (() => {                                                                        // a year of days, up or down at 50/50, picked so that it has exactly 6 runs of 5+ down days
  for (let seed = 1; seed < 500; seed++) { const r = rng(7400 + seed), d = []; for (let i = 0; i < 365; i++) d.push(r() < 0.5 ? -1 : 1);
    const runs = []; let k = 0; for (let i = 0; i <= 365; i++) { if (i < 365 && d[i] < 0) k++; else { if (k >= 5) runs.push([i - k, i - 1]); k = 0; } }
    if (runs.length === 6 && runs.every(([a]) => a > 10 && a < 350)) return { d, runs }; }
  throw new Error('no year'); })();
function disc(g, x, y, r, col, a = 1) { g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = col === '#16161C' ? '#E8E4DA' : 'rgba(255,255,255,0.85)'; g.lineWidth = col === '#16161C' ? 6 : 4; g.stroke(); if (col === '#16161C') { g.fillStyle = 'rgba(255,255,255,0.22)'; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.32, 0, 7); g.fill(); } g.globalAlpha = 1; }
function candle(g, x, y0, y1, up, w = 34, a = 1) { g.globalAlpha = a; g.fillStyle = up ? '#2FD27F' : '#FF5A4E'; const top = Math.min(y0, y1), h = Math.max(6, Math.abs(y1 - y0)); g.fillRect(x - 3, top - 14, 6, h + 28); g.fillRect(x - w / 2, top, w, h); g.globalAlpha = 1; }
function drawScreen(t) {
  const g = SCR.g, w = 1024, h = 838;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  const mHist = t < T.market - 0.1, mTurn = !mHist && t < T.b4 - 0.05, m1913 = t >= T.b4 - 0.05 && t < T.b6 + 0.1, mMem = t >= T.b6 + 0.1 && t < T.b7 - 0.1,
    mCoin = t >= T.b7 - 0.1 && t < T.rehook - 0.05, mFive = t >= T.rehook - 0.05 && t < T.b9 - 0.1, mYear = t >= T.b9 - 0.1 && t < T.b10 - 0.1, mSix = t >= T.b10 - 0.1 && t < T.b11 - 0.2, mSplit = t >= T.b11 - 0.2;
  g.fillStyle = m1913 ? '#5A4A32' : (mHist || mMem || mSplit) ? '#2C3A62' : '#0B1024'; g.fillRect(0, 0, w, h);
  if (mHist) {                                                                              // the last results: five blacks, then a sixth
    ctext(g, 'LAST RESULTS', w / 2, 80, '800 44px Inter', '#FFD27A');
    const six = t >= T.land6, list = six ? HIST + 'B' : HIST, n = list.length, x0 = 66, dx = 96;
    for (let i = 0; i < n; i++) { const last = six && i === n - 1, pp = last ? back(c01((t - T.land6) / 0.3)) : 1; const dim = i < 4 ? 0.45 : 1;
      disc(g, x0 + i * dx, 270, 40 * pp, list[i] === 'R' ? '#E8392E' : '#16161C', dim); }
    const nb = six ? 6 : 5, hl = c01((t - T.five1) / 0.3);
    g.globalAlpha = 0.35 + 0.65 * hl; rr(g, x0 + 4 * dx - 54, 206, nb * dx + 12, 128, 30); g.strokeStyle = '#FFC84A'; g.lineWidth = 8; g.stroke(); g.globalAlpha = 1;
    ctext(g, nb + ' BLACK', w / 2, 470, '900 110px Figtree', six ? '#FFFFFF' : '#FFC84A'); ctext(g, 'IN A ROW', w / 2, 575, '900 70px Figtree', six ? '#FFFFFF' : '#FFC84A');
    const bet = c01((t - T.beat2) / 0.4); g.globalAlpha = bet; rr(g, w / 2 - 260, 670, 520, 104, 52); g.fillStyle = '#E8392E'; g.fill(); ctext(g, six ? 'red lost again' : 'everyone on RED', w / 2, 723, '900 52px Figtree', '#FFFFFF'); g.globalAlpha = 1;
  }
  if (mTurn) {                                                                              // the market: five red days in a row
    ctext(g, 'THE MARKET · 5 DAYS', w / 2, 80, '800 44px Inter', '#FFD27A');
    const span = T.running2 + 0.45 - T.falls, n = Math.min(5, Math.floor(c01((t - T.falls + 0.05) / span) * 5.0001));
    for (let i = 0; i < n; i++) { const a = c01((t - (T.falls + i * span / 5)) / 0.22); candle(g, 220 + i * 145, 190 + i * 80, 270 + i * 80, false, 74, a); }
    if (t > T.running2 + 0.3) { const a = c01((t - T.running2 - 0.3) / 0.3); g.globalAlpha = a; ctext(g, 'due a bounce?', w / 2, 730, '900 70px Figtree', '#FFFFFF'); g.globalAlpha = 1; }
    if (t > T.why + 0.2) { const a = c01((t - T.why - 0.2) / 0.3); g.globalAlpha = a * 0.92; g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h); g.globalAlpha = a; ctext(g, '?', w / 2, h / 2 + 20, '900 380px Fraunces', '#FFC84A'); g.globalAlpha = 1; }
  }
  if (m1913) {                                                                              // 18 Aug 1913: black, 26 times in a row; the crowd bets red
    g.fillStyle = 'rgba(255,225,160,0.05)'; for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 2);
    ctext(g, 'MONTE CARLO · 18 AUG 1913', w / 2, 80, '800 44px Inter', '#E8C88A');
    const n = Math.min(26, Math.floor(c01((t - T.y1913 - 0.1) / (T.n26 + 0.15 - T.y1913 - 0.1)) * 26.0001));
    for (let i = 0; i < 26; i++) { const cx = 98 + (i % 13) * 69, cy = 200 + Math.floor(i / 13) * 86; if (i < n) disc(g, cx, cy, 28, '#16161C'); else { g.strokeStyle = 'rgba(232,200,138,0.3)'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 28, 0, 7); g.stroke(); } }
    ctext(g, String(n), w / 2, 470, '900 190px JBM', '#FFFFFF'); ctext(g, 'BLACK IN A ROW', w / 2, 600, '800 60px Figtree', '#E8C88A');
    if (t > T.red5 - 0.2) { const a = c01((t - T.red5 + 0.2) / 0.3); g.globalAlpha = a; rr(g, w / 2 - 330, 680, 660, 100, 50); g.fillStyle = '#E8392E'; g.fill(); ctext(g, 'the crowd: RED is due', w / 2, 731, '900 50px Figtree', '#FFFFFF'); g.globalAlpha = 1; }
  }
  if (mMem) {                                                                               // no memory: the 26 fade out; red is 18 in 37 every spin
    ctext(g, 'THE WHEEL HAS NO MEMORY', w / 2, 80, '800 46px Inter', '#FFD27A');
    for (let i = 0; i < 26; i++) { const cx = 98 + (i % 13) * 69, cy = 180 + Math.floor(i / 13) * 86, a = 1 - c01((t - T.memory6 - i * 0.025) / 0.35); if (a > 0.01) disc(g, cx, cy, 28, '#16161C', a); }
    if (t > T.red6 - 0.15) { const a = c01((t - T.red6 + 0.15) / 0.35);
      g.globalAlpha = a; const cx = 230, cy = 520, R = 165; for (let i = 0; i < 37; i++) { g.fillStyle = i === 0 ? '#1E9A50' : i % 2 ? '#E8392E' : '#16161C'; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, (i - 0.5) / 37 * 6.283 - 1.57, (i + 0.5) / 37 * 6.283 - 1.57); g.closePath(); g.fill(); }
      g.fillStyle = '#0B1024'; g.beginPath(); g.arc(cx, cy, R * 0.45, 0, 7); g.fill();
      ctext(g, 'RED: 18 of 37', 440, 440, '900 76px Figtree', '#FFFFFF', 'left'); ctext(g, 'every spin,', 440, 525, '700 46px Figtree', '#FFD27A', 'left'); ctext(g, 'before and after', 440, 585, '700 46px Figtree', '#FFD27A', 'left');
      if (t > T.never6) { const b = c01((t - T.never6) / 0.3); g.globalAlpha = a * b; ctext(g, 'never more likely', 440, 670, '900 52px Figtree', '#FF8A80', 'left'); } g.globalAlpha = 1; }
  }
  if (mCoin) {                                                                              // a price with no trend: every day a coin flip
    ctext(g, 'A PRICE WITH NO TREND', w / 2, 80, '800 44px Inter', '#FFD27A');
    const ups = [1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 1], n = Math.min(12, Math.floor(c01((t - T.b7) / 2.3) * 12.0001)); let y = 420;
    for (let i = 0; i < n; i++) { const up = ups[i], y1 = y + (up ? -50 : 50); candle(g, 110 + i * 73, y, y1, up, 46); y = y1; }
    if (t > T.memory7) { const a = c01((t - T.memory7) / 0.3); g.globalAlpha = a; ctext(g, 'each day: up or down', w / 2, 680, '800 58px Figtree', '#FFFFFF'); ctext(g, '50 / 50', w / 2, 765, '900 64px JBM', '#FFC84A'); g.globalAlpha = 1; }
  }
  if (mFive) {                                                                              // five down days feel like a spring being pressed
    ctext(g, '5 DOWN DAYS IN A ROW', w / 2, 80, '800 44px Inter', '#FFD27A');
    const n = Math.min(5, Math.floor(c01((t - T.five8 + 0.05) / 0.9) * 5.0001));
    for (let i = 0; i < 5; i++) if (i < n) candle(g, 170 + i * 120, 170 + i * 62, 240 + i * 62, false, 70);
    const sq = c01((t - T.bounce) / 0.6), top = 640, coils = 6, sx0 = 90, sx1 = 640, sh = lerp(120, 40, eo(sq));
    g.strokeStyle = '#FFC84A'; g.lineWidth = 11; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= coils * 16; i++) { const u = i / (coils * 16), x = lerp(sx0, sx1, u), y = top + Math.sin(u * coils * 6.283) * sh / 2; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    if (t > T.bounce) { const a = c01((t - T.bounce) / 0.3); g.globalAlpha = a; ctext(g, '↑', 840, 470, '900 190px Figtree', '#2FD27F'); ctext(g, 'a bounce', 840, 640, '900 60px Figtree', '#FFFFFF'); ctext(g, 'is coming?', 840, 712, '900 60px Figtree', '#FFFFFF'); g.globalAlpha = 1; }
  }
  if (mYear) {                                                                              // a year of days: about six runs of five down days
    ctext(g, 'ONE YEAR · 365 DAYS · NO TREND', w / 2, 80, '800 40px Inter', '#FFD27A');
    const cols = 122, cw = 7.6, x0 = 48, rh = 170; const shown = c01((t - T.b9 + 0.1) / 1.6);
    for (let i = 0; i < 365; i++) { if (i / 365 > shown) break; const r = Math.floor(i / cols), c = i % cols, x = x0 + c * cw, yb = 170 + r * rh; g.fillStyle = YEAR.d[i] > 0 ? '#2FD27F' : '#FF5A4E'; g.fillRect(x, yb + (YEAR.d[i] > 0 ? 0 : 50), cw - 2, 50); }
    const nr = YEAR.runs.filter(([a]) => t > T.falls9 + 0.2 + (a / 365) * (T.year9 - T.falls9)).length;
    YEAR.runs.forEach(([a, b], k) => { if (k >= nr) return; for (let i = a; i <= b; i++) { const r = Math.floor(i / cols), c = i % cols, x = x0 + c * cw, yb = 170 + r * rh; g.strokeStyle = '#FFC84A'; g.lineWidth = 5; g.strokeRect(x - 3, yb + 44, cw + 4, 62); } });
    ctext(g, String(nr), 300, 735, '900 120px JBM', nr >= 6 ? '#FFC84A' : '#FFFFFF'); ctext(g, 'runs of 5+', 640, 705, '900 54px Figtree', '#FFFFFF'); ctext(g, 'down days', 640, 765, '900 54px Figtree', '#FFFFFF');
  }
  if (mSix) {                                                                               // day six: still either way
    ctext(g, 'AFTER 5 DOWN DAYS · DAY 6', w / 2, 80, '800 44px Inter', '#FFD27A');
    for (let i = 0; i < 5; i++) candle(g, 110 + i * 105, 180 + i * 62, 245 + i * 62, false, 60);
    const sp = (t - T.six10) * 9, k = Math.cos(sp), up = k > 0, a = Math.abs(k);
    g.save(); g.translate(790, 420); g.scale(Math.max(0.08, a), 1); rr(g, -75, -190, 150, 380, 22); g.fillStyle = up ? '#2FD27F' : '#FF5A4E'; g.fill(); g.restore();
    ctext(g, up ? '↑' : '↓', 790, 420, '900 140px Figtree', '#FFFFFF');
    if (t > T.either10 - 0.1) { const b = c01((t - T.either10 + 0.1) / 0.3); g.globalAlpha = b; ctext(g, '50 · 50', 790, 700, '900 80px JBM', '#FFFFFF'); g.globalAlpha = 1; }
  }
  if (mSplit) {                                                                             // after five: the wheel owes you nothing; neither does the chart
    const off = c01((t - T.nothing12) / 0.6); if (off >= 1) { for (let i = 0; i < 9; i++) { g.strokeStyle = 'rgba(255,255,255,0.2)'; g.lineWidth = 4; g.beginPath(); g.arc(66 + i * 112, 300, 40, 0, 7); g.stroke(); } SCR.tx.needsUpdate = true; return; }
    g.globalAlpha = 1 - off;
    g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, 40); g.lineTo(w / 2, h - 40); g.stroke();
    ctext(g, 'AFTER 5 BLACKS', w / 4, 90, '800 40px Inter', '#FFD27A');
    for (let i = 0; i < 5; i++) disc(g, 66 + i * 95, 250, 38, '#16161C');
    const o1 = c01((t - T.owes) / 0.3); g.globalAlpha = o1; ctext(g, 'owes you', w / 4, 470, '700 54px Figtree', '#FFFFFF'); ctext(g, 'nothing', w / 4, 590, '900 104px Figtree', '#FFC84A'); g.globalAlpha = 1;
    const r2 = c01((t - T.after2) / 0.35); g.globalAlpha = 0.18 + 0.82 * r2; ctext(g, 'AFTER 5 DOWN DAYS', w * 0.75, 90, '800 40px Inter', '#FFD27A');
    for (let i = 0; i < 5; i++) candle(g, 585 + i * 90, 180 + i * 34, 240 + i * 34, false, 50);
    const o2 = c01((t - T.neither) / 0.3); g.globalAlpha = o2; ctext(g, 'owes you', w * 0.75, 470, '700 54px Figtree', '#FFFFFF'); ctext(g, 'nothing', w * 0.75, 590, '900 104px Figtree', '#FFC84A'); g.globalAlpha = 1;
  }
  SCR.tx.needsUpdate = true;
}

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame)
const youPos = t => [YOU0[0], 0, YOU0[1]];
const youTg = (dy = 1.2) => t => { const p = youPos(t); return [p[0], p[1] + dy, p[2]]; };
const SC = (dx = 0, d = 12.5, az = 4, el = 8, dn = 0.5) => ({ tg: [SCX + dx * 0.4, SCY, SCZ], d: d + 4.6, az, el, dn: dn + 1.5 });     // the board, from in front
const WH = (d = 3.6, az = 25, el = 52, dn = 2) => ({ tg: [WX, TY + 0.1, 0], d, az, el, dn });                       // the wheel, close
const CAM = [
  { t: 0, tg: [0.2, 1.3, -1.1], d: 20.5, az: 22, el: 33, dn: 7.5 },                                 // frame 0: the whole table, the players, the board with five blacks
  { t: 1.2, tg: [0.2, 1.3, -1.1], d: 19.4, az: 19, el: 34, dn: 7.5, mv: 1 },
  { t: T.beat2 + 0.55, tg: [0.7, 1.0, 0.4], d: 6.8, az: 12, el: 42, dn: 6, mv: 4 },                 // beat 2: every stack slides onto red
  { t: T.five1 - 0.05, tg: [0.7, 1.0, 0.4], d: 6.4, az: 9, el: 42, dn: 6 },
  { t: T.blacks1 + 0.3, ...SC(0, 11.5, 2, 9, -1), mv: 4 },                                          // "five blacks in a row": the board
  { t: T.land6 + 0.25, ...WH(3.0, 28, 50, 2), mv: 4 },                                              // the sixth black lands
  { t: T.turn + 0.2, ...WH(2.85, 33, 50, 2) },
  { t: T.market - 0.2, tg: [0.4, 1.6, 0.2], d: 10.5, az: 3, el: 24, dn: 8.5, mv: 4 },             // "you think it too": over your shoulder, the board ahead
  { t: T.falls + 0.5, ...SC(0, 11.5, -3, 8, -1), mv: 4 },                                         // the turn: the board becomes the market, five red days
  { t: T.why - 0.1, ...SC(0, 11.0, -4, 8, -1) },
  { t: T.why + 0.85, tg: [0.4, 1.0, -1.2], d: 17, az: 38, el: 52, dn: 4, mv: 4 },                   // "here's the problem": up over the table
  { t: T.b4 - 0.05, tg: [0.4, 1.0, -1.2], d: 16.5, az: 34, el: 52, dn: 4 },
  { t: T.y1913 + 0.6, ...SC(0, 11.8, 6, 9, -1), mv: 4 },                                            // 1913: the board counts the blacks
  { t: T.n26 + 0.2, ...SC(0, 10.6, 3, 9, -1), mv: 1 },                                              // 26
  { t: T.crowd - 0.15, ...SC(0, 11.4, 1, 9, -1) },
  { t: T.crowd + 0.5, tg: [0.6, 1.0, 0.5], d: 7.2, az: -18, el: 40, dn: 6, mv: 4 },                 // the crowd keeps betting red: chips pile up
  { t: T.sure, tg: [0.6, 1.0, 0.5], d: 6.6, az: -22, el: 38, dn: 6 },
  { t: T.due5 + 0.3, tg: [0.8, 1.3, 0.2], d: 9.5, az: -32, el: 26, dn: 6, mv: 4 },                  // "sure it was due": the players
  { t: T.wheel6 + 0.45, ...WH(3.2, 60, 80, 1), mv: 4 },                                             // "a wheel has no memory": the wheel from above
  { t: T.memory6 + 0.2, ...WH(3.0, 70, 80, 1) },
  { t: T.red6 + 0.25, ...SC(0, 11.5, -4, 8, -1), mv: 4 },                                           // red: 18 of 37, every spin
  { t: T.b7 - 0.1, ...SC(0, 11.1, -5, 8, -1) },
  { t: T.price7 + 0.4, ...SC(0, 10.8, 5, 8, -1), mv: 1 },                                           // a price with no trend
  { t: T.rehook - 0.05, ...SC(0, 10.6, 6, 8, -1) },
  { t: T.down8 + 0.2, ...SC(-0.2, 8.4, 2, 6, -1), mv: 4 },                                          // rehook: five down days, a spring
  { t: T.b9 - 0.1, ...SC(-0.2, 8.0, 0, 6, -1) },
  { t: T.b9 + 0.5, ...SC(0, 11.4, -3, 8, -1), mv: 4 },                                              // a year: about six runs
  { t: T.b10 - 0.1, ...SC(0, 11.0, -5, 8, -1) },
  { t: T.six10 + 0.3, ...SC(0.8, 8.6, -6, 7, -1), mv: 4 },                                          // day six: either way
  { t: T.b11 - 0.1, ...SC(0.8, 8.3, -7, 7, -1) },
  { t: T.blacks11 + 0.2, tg: [0.1, 2.4, -2.0], d: 16, az: 14, el: 20, dn: 2, mv: 4 },              // golden: the table and the board, both halves
  { t: T.after2 - 0.1, tg: [0.1, 2.4, -2.0], d: 15.4, az: 12, el: 20, dn: 2 },
  { t: T.down11 + 0.35, ...SC(1.5, 9.5, -6, 8, -1), mv: 4 },                                        // after five down days: neither does the chart
  { t: T.b12 - 0.2, ...SC(1.5, 9.2, -7, 8, -1) },
  { t: T.nothing12 + 0.5, tg: youTg(1.15), d: 7.4, az: 8, el: 9, dn: 10, mv: 4 },                   // sunset: you turn round with your tally card
  { t: T.count + 0.2, tg: youTg(1.15), d: 6.4, az: 3, el: 8, dn: 10.5, mv: 1 },
  { t: DUR + 0.4, tg: youTg(1.15), d: 7.2, az: -3, el: 10, dn: 10.5, mv: 1 },
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u); else if (b.mv === 4) u = u * u * (3 - 2 * u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const d = lerp(a.d, b.d, u), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.006 * d, Math.sin(t * 1.3 + 1) * 0.005 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 0.6), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, chips, labels, boards)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
{ const st = document.createElement('style'); st.textContent = `
.bub{font:800 30px/1 'Figtree',sans-serif;color:#1C1300;background:#FFFDF5;padding:14px 22px 13px;border-radius:26px;box-shadow:0 8px 22px rgba(5,7,20,.4);}
.bub::after{content:'';position:absolute;left:50%;bottom:-14px;margin-left:-10px;border:10px solid transparent;border-top:12px solid #FFFDF5;border-bottom:0;}
.bub b{color:#D8302C;}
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
banEl = BAN ? mk('ban', (BAN.sub ? `<div class="s">${BAN.sub}</div>` : '') + `<div class="n">${BAN.lines.map(mark).join('\n')}</div>`) : null;
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', 'the same feeling · in the market');
const youTag = mk('tag am', 'you');
const bub0 = mk('bub', '“<b>Red</b> is due!”'), bubs = [0, 2, 5, 6].map(() => mk('bub', '<b>due!</b>'));
const rehookChip = mk('chip am', 'a bounce is coming?');
const oddsEl = mk('strip', '<div class="t">a price with no trend · up or down <b>50/50</b> each day</div><div class="f">5 down days in a row: about <b>6</b> times a year</div><div class="f g2">day 6: still <b>50/50</b></div><div class="src">our sums: 5.7 runs a year on average, 365 days</div>');
const oddsF = oddsEl.querySelector('.f'), oddsF2 = oddsEl.querySelector('.g2'), oddsSrc = oddsEl.querySelector('.src');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
  for (const e of [oddsEl]) for (const f of e.querySelectorAll('.f, .t')) if (f.scrollWidth > 860) f.style.fontSize = (parseFloat(getComputedStyle(f).fontSize) * 860 / f.scrollWidth).toFixed(1) + 'px';
}
const foot = document.getElementById('foot');
foot.textContent = '1913: IFLScience 2026 (after BBC Future), Gizmodo 2014. Red: 18 of 37 pockets, every spin.\nRuns: our sums, a price with no trend, up or down 50/50 a day. An example. Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const youTurn = t => eio(seg(t, T.b12 + 0.1, T.b12 + 0.9));                                   // 0 facing the table, 1 facing the camera

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.7, 0.01, 0.3), 1);
  const yp = youPos(t);
  putW(youTag, proj(yp[0], 2.25, yp[2]), Math.max(win(t, -1, T.beat2 + 0.4, 0.01, 0.2), win(t, T.think + 0.3, T.market + 0.1, 0.2, 0.2), win(t, T.due5 + 0.4, T.b6 + 0.1, 0.2, 0.2)), 1);
  { const p = players[0].position; putW(bub0, proj(p.x, 2.35, p.z), win(t, -1, T.blacks1, 0.01, 0.25), 1); }
  bubs.forEach((e, k) => { const p = players[[0, 2, 5, 6][k]].position, t0 = T.sure + k * 0.12; putW(e, proj(p.x, 2.3, p.z), win(t, t0, T.b6 + 0.2, 0.15, 0.25), pop(t, t0)); });
  put(chipA, W / 2, 472, win(t, T.think - 0.05, T.why - 0.05, 0.2, 0.2), pop(t, T.think - 0.05));
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.whole - 0.05, T.blacks1 + 0.2, 'the whole table · on red'], [T.y1913 - 0.1, T.crowd - 0.2, '18 Aug 1913 · Monte Carlo'], [T.memory6 - 0.1, T.b7 - 0.15, 'no memory'], [T.price7, T.rehook - 0.15, 'a price with no trend']]) { const oo = win(t, a, b, 0.2, 0.2); if (oo > co) { co = oo; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co * (t > T.maybe1 ? 0 : 1), cp);
  put(rehookChip, W / 2, 412, win(t, T.bounce - 0.1, T.b9 + 0.1, 0.18, 0.2), pop(t, T.bounce - 0.1));
  { const oo = win(t, T.six9 - 0.1, T.b11 - 0.15, 0.22, 0.25); oddsF.style.opacity = seg(t, T.six9, T.six9 + 0.3).toFixed(2); oddsF2.style.opacity = seg(t, T.six10, T.six10 + 0.3).toFixed(2); oddsSrc.style.opacity = seg(t, T.year9, T.year9 + 0.3).toFixed(2); put(oddsEl, W / 2, 1420, oo, pop(t, T.six9 - 0.1)); }
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 940, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function reach(t, ph, t0, t1) { return win(t, t0, t1, 0.18, 0.3) * (0.85 + 0.15 * Math.sin(t * 6 + ph)); }
function renderAt(t) {
  const s = skyAt(t), glow = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]); seaM.color.setRGB(...s.sea);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  setCamera(t);
  drawScreen(t);
  // the wheel and the ball
  rotor.rotation.y = -rotA(t);
  const b = ballAt(t); ballM.position.set(b[0], b[1], b[2]); ballGlow.position.set(b[0], b[1] + 0.01, b[2]); ballGlow.material.opacity = 0.55 + 0.25 * (1 - b[3]);
  // chips
  updateChips(t); redGlow.material.opacity = 0.55 * Math.max(win(t, T.beat2 + 0.2, T.land6, 0.3, 0.3), win(t, T.crowd, T.b6 + 0.3, 0.3, 0.4));
  // players: they lean in and reach for the red at 1.5 s and again while 1913 counts; groan when the sixth black lands
  players.forEach((p, i) => { const ph = p.userData.ph, r = Math.max(i === 0 ? reach(t, ph, -1, 0.55) : 0, reach(t, ph, T.beat2 - 0.1 + i * 0.05, T.beat2 + 0.75 + i * 0.05), reach(t, ph, T.crowd - 0.1 + (i % 4) * 0.15, T.due5 + 0.5)), groan = win(t, T.land6, T.land6 + 1.2, 0.1, 0.4);
    p.userData.arm.rotation.z = 0.15 + 1.3 * r + 0.25 * Math.sin(t * 1.3 + ph) * 0.2; p.userData.body.rotation.z = -0.08 * r + 0.05 * groan; p.position.y = 0.03 * Math.abs(Math.sin(t * 2 + ph)) * (1 - r) - 0.04 * groan; });
  croupier.userData.arm.rotation.z = 0.15 + 1.1 * win(t, T.rake - 0.1, T.rake + 0.7, 0.15, 0.3) + 0.9 * win(t, SPINS[1][0] - 0.3, SPINS[1][0] + 0.3, 0.1, 0.2) + 0.9 * win(t, SPINS[2][0] - 0.3, SPINS[2][0] + 0.3, 0.1, 0.2);
  croupier.position.x = -1.0 - 0.25 * win(t, T.rake, T.rake + 0.7, 0.2, 0.4);
  // you: at the table, reaching for red with the rest; at the end you turn round with your tally card
  const yp = youPos(t), yt = youTurn(t), yr = Math.max(reach(t, 0.4, -1, 0.6), reach(t, 0.4, T.beat2, T.beat2 + 0.8), reach(t, 1.1, T.crowd + 0.2, T.due5 + 0.4));
  youG.position.set(yp[0], 0.02 * Math.abs(Math.sin(t * 2.2)) * (1 - yr), yp[2]); youG.rotation.y = lerp(faceTo(0, -1), faceTo(0, 1) + 2 * Math.PI, yt) ;
  youG.userData.arm.rotation.z = 0.15 + 1.3 * yr + 1.0 * yt; tally.scale.setScalar(Math.max(0.0001, yt));
  YOU_MAT.emissiveIntensity = 0.12 + 0.45 * glow;
  youRing.position.set(yp[0], 0.03, yp[2]); youRing.scale.setScalar(1.1 + 0.07 * Math.sin(t * 5));
  youLight.position.set(yp[0], 3.0, yp[2] + 1.6); youLight.intensity = 10 * glow;
  updateLookers(t);
  scrM.color.setScalar(1 - 0.15 * glow);
  dome.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(40, Math.max(10, camD * 0.85));
  sun.target.position.set(0.5, 1, -1); sun.position.set(0.5 + sd[0] * 160, sd[1] * 160 + 1, -1 + sd[2] * 160);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[-2.5, 2.5, -1.0, 1.0, 0, TY + 0.3, 'table'], [SCX - SCW / 2 - 0.3, SCX + SCW / 2 + 0.3, SCZ - 0.6, SCZ + 0.4, 0, SCY + SCH / 2 + 0.6, 'board'], [-14, 17, FZ - 3.2, FZ + 0.3, 0, 10, 'casino']];
  for (const p of [...PL, [YOU0[0], YOU0[1]], [-1.0, -1.3]]) boxes.push([p[0] - 0.45, p[0] + 0.45, p[1] - 0.45, p[1] + 0.45, 0, 1.9, 'person']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (c.x > x0 - 0.3 && c.x < x1 + 0.3 && c.z > z0 - 0.3 && c.z < z1 + 0.3 && c.y > y0 - 0.3 && c.y < y1 + 0.3) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', spins: SPINS.map(s => [r3(s[0]), r3(s[1] + 0.45)]), bets: CHIP.filter(c => c.bet === 1).map(c => r3(c.tb)).sort((a, b) => a - b), rain: CHIP.filter(c => c.bet === 2).map(c => r3(c.tb + 0.42)).filter((_, i) => i % 5 === 0),
  y1913: Array.from({ length: 26 }, (_, i) => r3(T.y1913 + 0.1 + (i + 1) / 26 * (T.n26 + 0.15 - T.y1913 - 0.1))), runs: YEAR.runs.map(([a]) => r3(T.falls9 + 0.2 + (a / 365) * (T.year9 - T.falls9))), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '900 76px Figtree', '900 56px Figtree', '900 46px Figtree', '900 44px Figtree', '900 50px Figtree', '900 52px Figtree', '900 64px Figtree', '900 92px Figtree', '700 44px Figtree', '700 38px Figtree', '800 54px Figtree', '800 46px Figtree', '800 40px Figtree', '800 30px Figtree', '900 150px JBM', '900 64px JBM', '800 30px JBM', '800 36px JBM', '800 42px Inter', '800 40px Inter', '800 38px Inter', '800 36px Inter', '800 30px Inter', '700 22px Inter', '500 18px Inter', '900 300px Fraunces', '900 80px Fraunces', '700 30px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
