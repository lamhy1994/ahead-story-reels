// Everyone's Number (episode 49, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: the finish straight of a city marathon in the morning, crowds behind the barriers, a finish gantry with a
// big board on top: the race clock above, a picture below. Frame 0: the pack runs for the line, the clock says 3:59:40, you are in the pack.
// It changes meaning, not place: at the turn the clock becomes a price and the finish line becomes a round number (100,000). The study's
// bars rise out of the road at the line (the minutes before four hours tall, the minutes after short); later you plant your target flag on
// the line, the price on the board turns just under it, a crowd with the same flag fills the line, and in the end it is everyone's number.
import * as THREE from 'three';
import { SKIN, rng, GB, MAT, crowdGeos, bushTree, runner, barrier } from './kit.js';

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
const R = rng(20261249);
const OPEN = Object.assign({ words: 'scene', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                      // the second event: the whole pack breaks into a sprint at once, the crowd jumps
  finish1: wt(1, 'finish') - 0.05, you1: wt(1, 'you') - 0.05, everyone1: wt(1, 'everyone') - 0.05, sprint1: wt(1, 'sprint') - 0.05, once: wt(1, 'once') - 0.05,
  turn: S(2) - 0.05, trading: wt(2, 'trading') - 0.05, targets: wt(2, 'targets') - 0.05, same2: wt(2, 'same') - 0.05,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, millions: wt(4, 'millions') - 0.05, marathon: wt(4, 'marathon') - 0.05, finishes: wt(4, 'finishes') - 0.05, pile: wt(4, 'pile') - 0.05, before4: wt(4, 'before') - 0.05, four4: wt(4, 'four') - 0.05,
  b5: S(5) - 0.05, thirty: wt(5, 'Thirty') - 0.05, minute1: wt(5, 'minute') - 0.05, before5: wt(5, 'before') - 0.05, minute2: wt(5, 'minute', 1) - 0.05, after5: wt(5, 'after') - 0.05,
  b6: S(6) - 0.05, four6: wt(6, 'Four') - 0.05, round6: wt(6, 'round') - 0.05, so6: wt(6, 'So') - 0.05, everyone6: wt(6, 'everyone') - 0.05, aims: wt(6, 'aims') - 0.05, it6: wt(6, 'it') - 0.05,
  b7: S(7) - 0.05, prices: wt(7, 'Prices') - 0.05, round7: wt(7, 'round') - 0.05, where7: wt(7, 'where') - 0.05, target7: wt(7, 'target') - 0.05, goes: wt(7, 'goes') - 0.05,
  rehook: S(8) - 0.05, price8: wt(8, 'price') - 0.05, keeps: wt(8, 'keeps') - 0.05, turning: wt(8, 'turning') - 0.05, there8: wt(8, 'there') - 0.05, signal8: wt(8, 'signal') - 0.05, right8: wt(8, 'right') - 0.05,
  b9: S(9) - 0.05, signal9: wt(9, 'signal') - 0.05, crowd9: wt(9, 'crowd') - 0.05,
  b10: S(10) - 0.05, bank: wt(10, 'bank') - 0.05, profit: wt(10, 'profit') - 0.05, ten10: wt(10, 'ten') - 0.05, sat: wt(10, 'sat') - 0.05, ending: wt(10, 'ending') - 0.05, double10: wt(10, 'double') - 0.05, zero10: wt(10, 'zero') - 0.05,
  b11: S(11) - 0.05, spread: wt(11, 'Spread') - 0.05, evenly: wt(11, 'evenly') - 0.05, hundred: wt(11, 'hundred') - 0.05,
  b12: S(12) - 0.05, double12: wt(12, 'Double') - 0.05, clock12: wt(12, 'clock') - 0.05, sprint12: wt(12, 'sprint') - 0.05, chart12: wt(12, 'chart') - 0.05, crowd12: wt(12, 'crowd', 1) - 0.05, sells: wt(12, 'sells') - 0.05,
  b13: S(13) - 0.05, maybe1: wt(13, 'Maybe', 0) - 0.05, target13: wt(13, 'target') - 0.05, never: wt(13, 'never') - 0.05, yours: wt(13, 'yours') - 0.05, maybe2: wt(13, 'Maybe', 1) - 0.05, everyones: wt(13, "everyone's") - 0.05,
  end: E(13),
};
T.use = T.end + 0.3;
T.four00 = E(6) - 0.05;                                                           // the race clock reaches 4:00:00 as "So everyone aims for it" ends
T.youCross = T.turn + 1.15;                                                       // you cross the line (just after the turn)
T.flag = T.target7 - 0.1;                                                         // you plant your target flag on the line
T.barsDown = T.b6 - 0.75;                                                         // the study's bars sink back into the road before the next wave
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 140, 520);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.3, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 900; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.3, 0xE6F0FF, 0xD2AE7C, 1.85, 0, 0, 212, 52, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xA9D2F0, 0xFFE2B0, 0xF6DDB0, 0xFFE0A8, 3.2, 0xEFE6CC, 0xC9A26A, 1.75, 0, 0.05, 220, 36, 0xFFE8B0, 42),
  SUNSET: P(0x3A4A8A, 0xE0907A, 0xFFB880, 0xF0AE8A, 0xFFA870, 2.8, 0xF2D2BC, 0xB08060, 1.6, 0.05, 0.3, 232, 16, 0xFFB060, 50),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.7, 0x6A72C0, 0x4A3A50, 1.4, 0.65, 0.85, 240, 28, 0xFFF4D6, 30),
};
// a morning race: bright for the race and the study, golden by the rehook, sunset by the last line, dusk on the last card
const SKY = [[0, 'DAY'], [T.b7, 'DAY'], [T.rehook + 1.2, 'GOLDEN'], [T.b11, 'GOLDEN'], [T.b12 + 1.2, 'SUNSET'], [T.maybe2, 'SUNSET'], [T.end + 1.2, 'DUSK'], [DUR + 1, 'DUSK']];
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

// ───────────────────────── the street: road along x (the runners run toward +x), the finish line at x = 0, pavements, barriers, trees, buildings
const RW = 6;                                                                   // half the road's width
const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x8CC264 })); ground.position.y = -0.05; ground.receiveShadow = true; scene.add(ground);
const st = new GB();
st.box(420, 0.06, RW * 2, 0x5B6068, -50, -0.02, 0);                             // asphalt
for (const s of [-1, 1]) { st.box(420, 0.16, 0.3, 0xD8D2C4, -50, 0.04, s * (RW + 0.15)); st.box(420, 0.1, 4.2, 0xCBC4B6, -50, 0.0, s * (RW + 2.4)); }   // kerbs, pavements
st.box(420, 0.065, 0.16, 0x3D7BD8, -50, 0.012, -0.35);                         // the blue line (the measured course)
for (let x = -255; x < 160; x += 7) for (const z of [-3, 3]) st.box(2.6, 0.064, 0.13, 0xEDEAE2, x, 0.012, z);   // lane dashes
// the start of the finish chute: a strip of carpet after the line
st.box(26, 0.07, RW * 2 - 1.2, 0x2E5FB0, 13.4, 0.014, 0);
for (let x = -150; x < 70; x += 2.2) { barrier(2.2, st, x, RW + 0.55); barrier(2.2, st, x, -RW - 0.55); }
// buildings on both sides of the street (a few window rows facing the road)
const BLD = [];
{ const RB = rng(4949); const cols = [0xE2C9A0, 0xD9CFBF, 0xBFA58A, 0xC98A5E, 0xE6E1D6, 0x9FB4C8, 0xD8B08A, 0xB8644A];
  for (const s of [-1, 1]) for (let x = -230; x < 150;) {
    const w = 10 + RB() * 9, h = 9 + RB() * 22, d = 12, z = s * (RW + 13 + d / 2), col = cols[Math.floor(RB() * cols.length)];
    if (s > 0 && x + w > -52 && x < 52) { x += w; continue; }                     // the park beside the finish (the side the camera looks from)
    st.box(w - 0.6, h, d, col, x + w / 2, h / 2, z); st.box(w - 0.3, 0.5, d + 0.3, 0xEEE9DE, x + w / 2, h + 0.25, z);
    const fz = z - s * (d / 2 + 0.05), nF = Math.floor((h - 2.5) / 3.2), nC = Math.floor((w - 1.2) / 2.2);
    for (let f = 0; f < nF; f++) for (let k = 0; k < nC; k++) st.box(1.3, 1.7, 0.1, 0x3E5468, x + 0.6 + (k + 0.5) * (w - 1.2) / nC, 3.1 + f * 3.2, fz);
    BLD.push([x + w / 2, z, w, h, d]); x += w;
  } }
const street = st.mesh(); scene.add(street);
const TREES = []; for (let x = -120; x < 60; x += 13) for (const s of [-1, 1]) { const xx = x + (s > 0 ? 6 : 0); if (s > 0 && xx > -56 && xx < 56) continue; TREES.push([xx, s * (RW + 4.2), 5.4 + R() * 1.4]); }
// the park: a few low bushes and benches far back, a path
{ const b = new GB(); for (let i = 0; i < 40; i++) { const x = -48 + R() * 96, z = RW + 16 + R() * 40; b.ball(0.6 + R() * 0.5, 1, [0x3F8F57, 0x4C9A62, 0x357F4C][i % 3], x, 0.4, z, 1, 0.7, 1); }
  b.box(100, 0.04, 2.4, 0xD8D2C4, 0, 0.0, RW + 26); scene.add(b.mesh()); }
for (const [x, z, h] of TREES) { const m = bushTree(h, R); m.position.set(x, 0, z); m.rotation.y = R() * 6.28; scene.add(m); }
const bldWinM = new THREE.MeshBasicMaterial({ color: 0xFFC46A, transparent: true, opacity: 0, toneMapped: false });

// ───────────────────────── the finish line (it glows amber once it stands for a round number)
const lineM = new THREE.MeshLambertMaterial({ color: 0xFAF8F2, emissive: 0xF7A600, emissiveIntensity: 0 });
const finLine = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.07, RW * 2), lineM); finLine.position.set(0, 0.03, 0); finLine.receiveShadow = true; scene.add(finLine);
{ const b = new GB(); for (let k = 0; k < 24; k++) b.box(0.3, 0.072, 0.5, k % 2 ? 0x1C1E24 : 0xFAF8F2, -0.45, 0.032, -RW + 0.25 + k * 0.5); for (let k = 0; k < 24; k++) b.box(0.3, 0.072, 0.5, k % 2 ? 0xFAF8F2 : 0x1C1E24, -0.75, 0.032, -RW + 0.25 + k * 0.5); scene.add(b.mesh()); }

// ───────────────────────── the finish gantry: two posts, a beam with FINISH on it, and the board on top (the clock above, a picture below)
const GZ = RW + 1.6, BEAM_Y = 6.4, BEAM_H = 1.5;
{ const b = new GB(); for (const s of [-1, 1]) { b.box(0.8, BEAM_Y + BEAM_H, 0.8, 0x2E5FB0, 0, (BEAM_Y + BEAM_H) / 2, s * GZ); b.box(1.4, 0.3, 1.4, 0x23262E, 0, 0.15, s * GZ); }
  b.box(0.7, BEAM_H, GZ * 2 + 0.8, 0x2E5FB0, 0, BEAM_Y + BEAM_H / 2, 0);
  b.box(0.9, 0.5, 9.2, 0x23262E, 0, BEAM_Y + BEAM_H + 0.25, 0); for (const s of [-1, 1]) b.box(0.5, 0.9, 0.5, 0x23262E, 0, BEAM_Y + BEAM_H + 0.4, s * 3.6);
  const m = b.mesh(); scene.add(m); }
function canvasPlane(w, h, cw, ch) { const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); return { cv, g: cv.getContext('2d'), tx, m }; }
const banner = canvasPlane(GZ * 2 - 0.4, BEAM_H - 0.2, 1536, 128);
{ const g = banner.g; g.fillStyle = '#2E5FB0'; g.fillRect(0, 0, 1536, 128); g.fillStyle = '#FFFFFF'; g.font = '900 92px Figtree, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('F I N I S H', 768, 68);
  g.fillStyle = '#F7A600'; g.fillRect(0, 0, 1536, 8); g.fillRect(0, 120, 1536, 8); banner.tx.needsUpdate = true; }
banner.m.rotation.y = -Math.PI / 2; banner.m.position.set(-0.36, BEAM_Y + BEAM_H / 2, 0); scene.add(banner.m);
const banner2 = new THREE.Mesh(banner.m.geometry, banner.m.material); banner2.rotation.y = Math.PI / 2; banner2.position.set(0.36, BEAM_Y + BEAM_H / 2, 0); scene.add(banner2);
// the board: 8.4 m x 4.6 m, its face toward -x (the runners)
const BW = 8.4, BH = 4.6, BOARD_Y = BEAM_Y + BEAM_H + 0.5 + BH / 2;
{ const b = new GB(); b.box(0.5, BH + 0.4, BW + 0.4, 0x16181E, 0.1, BOARD_Y, 0); scene.add(b.mesh()); }
const board = canvasPlane(BW, BH, 1024, 560); board.m.rotation.y = -Math.PI / 2; board.m.position.set(-0.17, BOARD_Y, 0); scene.add(board.m);
const boardGlow = new THREE.PointLight(0xFFB040, 0, 22, 1.4); boardGlow.position.set(-4, BOARD_Y - 1, 0); scene.add(boardGlow);
const B_TOP = BOARD_Y + BH / 2, B_BOT = BOARD_Y - BH / 2;

// the race clock: 4:00:00 lands as "So everyone aims for it" ends; at t = 0 it says 3:59:40
const raceAt = t => 4 * 3600 - (T.four00 - t);
const hms = s => { s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}`; };
const fmtP = v => Math.round(v).toLocaleString('en-US');
// the price (an illustration): it climbs to just under 100,000 and turns there, twice; it turns again when "a crowd sells"
const PK = [[T.turn, 99940], [T.why, 99958], [T.b7, 99880], [T.round7, 99915], [T.target7, 99950], [T.rehook, 99962], [T.turning, 99987], [T.there8 + 0.15, 99952], [T.signal8 + 0.15, 99991], [T.right8 + 0.3, 99948],
  [T.crowd9, 99962], [T.b10 + 1.0, 99946], [T.b11, 99958], [T.hundred, 99944], [T.b12, 99955], [T.chart12, 99976], [T.crowd12, 99998], [T.sells + 0.15, 99978], [T.sells + 1.1, 99900], [T.b13 + 1.0, 99885], [DUR, 99872]];
function priceAt(t) { if (t <= PK[0][0]) return PK[0][1]; for (let i = 0; i < PK.length - 1; i++) if (t < PK[i + 1][0]) { const u = (t - PK[i][0]) / (PK[i + 1][0] - PK[i][0]); return lerp(PK[i][1], PK[i + 1][1], u * u * (3 - 2 * u)) + 1.6 * Math.sin(t * 9.1) + 1.1 * Math.sin(t * 15.7); } return PK[PK.length - 1][1]; }
// what the board shows: 0 the race clock, 1 the price (the turn), 2 the race clock (the study), 3 the price and its chart, 4 the clock at 4:00:00, 5 the price at 100,000
function boardMode(t) { if (t < T.turn) return 0; if (t < T.why + 0.25) return 1; if (t < T.b7) return 2; if (t < T.double12) return 3; if (t < T.chart12) return 4; return 3; }
let boardKey = '';
const CHART_T0 = T.b7 - 0.2;
function drawBoard(t) {
  const mode = boardMode(t), sec = Math.floor(raceAt(t)), pr = priceAt(t), hit00 = mode === 2 && t >= T.four00, chartN = Math.floor((t - CHART_T0) * 12);
  const key = mode + ':' + (mode === 0 || mode === 2 ? sec : mode === 4 ? 'k' : Math.round(pr) + ':' + chartN) + ':' + (t >= T.target7) + ':' + (t >= T.crowd9) + ':' + (t >= T.sells) + ':' + Math.floor(t * 4) % 2;
  if (key === boardKey) return; boardKey = key; const g = board.g;
  g.fillStyle = '#0B0E16'; g.fillRect(0, 0, 1024, 560);
  // LED dots texture
  g.fillStyle = 'rgba(255,255,255,0.035)'; for (let y = 6; y < 560; y += 12) for (let x = 6; x < 1024; x += 12) g.fillRect(x, y, 3, 3);
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  if (mode === 0 || mode === 2 || mode === 4) {
    const s = mode === 4 ? 4 * 3600 : sec, txt = hms(s), past = s >= 4 * 3600;
    g.fillStyle = 'rgba(255,255,255,0.55)'; g.font = '700 34px Inter, sans-serif'; g.fillText('RACE TIME', 512, 62);
    g.font = '800 196px JBM, monospace'; g.fillStyle = past ? '#FFC84A' : '#FF5A3C'; g.shadowColor = past ? 'rgba(255,200,74,0.9)' : 'rgba(255,90,60,0.9)'; g.shadowBlur = 26;
    g.fillText(txt, 512, 262); g.shadowBlur = 0;
    if (past) { g.strokeStyle = '#FFC84A'; g.lineWidth = 8; g.strokeRect(612, 108, 304, 182); }
    // below: the runners' line (little figures) and FINISH
    g.fillStyle = '#2E5FB0'; g.fillRect(0, 330, 1024, 230); g.fillStyle = '#FFFFFF'; g.font = '900 76px Figtree, sans-serif'; g.fillText(mode === 4 ? '4 : 00 : 00' : 'FINISH', 512, 470);
    g.fillStyle = 'rgba(255,255,255,0.6)'; g.font = '700 30px Inter, sans-serif'; g.fillText(mode === 4 ? 'A ROUND NUMBER' : 'CITY MARATHON', 512, 528);
  } else {
    // the price on top
    g.fillStyle = 'rgba(255,255,255,0.55)'; g.font = '700 34px Inter, sans-serif'; g.fillText('PRICE', 512, 62);
    const v = mode === 1 ? 99945 + Math.floor((t - T.turn) * 6) : pr; const at00 = t >= T.chart12 && t < T.sells + 0.2;
    g.font = '800 172px JBM, monospace'; g.fillStyle = at00 ? '#FFC84A' : '#FFFFFF'; g.shadowColor = 'rgba(247,166,0,0.85)'; g.shadowBlur = 22; g.fillText(at00 ? '100,000' : fmtP(v), 512, 236); g.shadowBlur = 0;
    // the chart below: 99,850 .. 100,050, the 100,000 line dashed, the price line
    const X0 = 40, X1 = mode === 3 && t >= T.crowd9 && t < T.b12 ? 780 : 984, Y0 = 290, Y1 = 548, yOf = p => Y1 - (p - 99850) / 200 * (Y1 - Y0);
    g.fillStyle = '#10141F'; g.fillRect(0, 276, 1024, 284);
    g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 2; for (const p of [99900, 99950, 100050]) { g.beginPath(); g.moveTo(X0, yOf(p)); g.lineTo(X1, yOf(p)); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,0.45)'; g.font = '700 22px JBM, monospace'; g.textAlign = 'right'; g.fillText('99,900', X1 + 2, yOf(99900) - 6);
    const tg = t >= T.target7; g.setLineDash([22, 14]); g.strokeStyle = tg ? '#F7A600' : 'rgba(255,255,255,0.8)'; g.lineWidth = 6; g.beginPath(); g.moveTo(X0, yOf(100000)); g.lineTo(X1, yOf(100000)); g.stroke(); g.setLineDash([]);
    g.textAlign = 'left'; g.fillStyle = tg ? '#FFC84A' : '#FFFFFF'; g.font = '800 30px JBM, monospace'; g.fillText('100,000' + (tg ? '  your target' : ''), X0 + 6, yOf(100000) - 14);
    if (mode === 3) {
      const n = Math.max(2, Math.min(150, chartN + 2)), tt = k => CHART_T0 + (k - 1) / 12, pts = [];
      const k0 = Math.max(1, n - 120); for (let k = k0; k <= n; k++) pts.push([X0 + (k - k0) / 120 * (X1 - X0 - 40), yOf(Math.min(100004, priceAt(Math.min(t, tt(k)))))]);
      g.lineJoin = 'round'; g.lineCap = 'round'; const down = t >= T.sells; g.strokeStyle = down ? '#FF5A4E' : '#4CD08A'; g.lineWidth = 7; g.shadowColor = down ? 'rgba(255,90,78,0.9)' : 'rgba(76,208,138,0.9)'; g.shadowBlur = 14;
      g.beginPath(); pts.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.shadowBlur = 0;
      const [lx, ly] = pts[pts.length - 1]; g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(lx, ly, 9, 0, Math.PI * 2); g.fill();
      // the queue at 100,000 (after "That's a crowd"): a wall of little figures on the line, on the right of the chart
      if (t >= T.crowd9 && t < T.b12) { const yy = yOf(100000); g.fillStyle = '#F7A600'; for (let k = 0; k < 18; k++) { const x = 800 + (k % 6) * 30, y = yy - 4 - Math.floor(k / 6) * 34; g.beginPath(); g.arc(x, y - 22, 9, 0, Math.PI * 2); g.fill(); g.fillRect(x - 9, y - 12, 18, 16); }
        g.fillStyle = '#FFE1A0'; g.font = '800 24px Inter, sans-serif'; g.fillText('ORDERS', 806, yy + 36); }
    }
  }
  board.tx.needsUpdate = true;
}

// ───────────────────────── spectators behind the barriers (instanced: body, head, hair); they jump when the pack sprints
const CG = crowdGeos();
const SPEC = [];
{ const RS = rng(1249); const shirts = [0xC8423A, 0x2F6FB8, 0x4C9A62, 0xF2B233, 0x7A4FA0, 0xE09A2B, 0x2FA39A, 0xD94F70, 0xFFFDF5, 0x3B4A9A, 0x8A5A34];
  for (const s of [-1, 1]) for (let row = 0; row < 2; row++) for (let x = -110; x < 46; x += 0.82 + RS() * 0.25) {
    if (row === 1 && RS() < 0.35) continue; if (Math.abs(x) < 1.4) continue;
    SPEC.push({ x: x + (RS() - 0.5) * 0.2, z: s * (RW + 1.25 + row * 0.75 + RS() * 0.15), s, c: shirts[Math.floor(RS() * shirts.length)], sk: SKIN[Math.floor(RS() * 5)], hair: [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0xC98A3C][Math.floor(RS() * 5)], ph: RS() * 6.28, d: RS() * 0.5, h: 0.92 + RS() * 0.14 });
  } }
const specMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
const specB = new THREE.InstancedMesh(CG.body, specMat, SPEC.length), specH = new THREE.InstancedMesh(CG.head, specMat, SPEC.length), specR = new THREE.InstancedMesh(CG.hair, specMat, SPEC.length);
for (const m of [specB, specH, specR]) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); }
SPEC.forEach((p, i) => { specB.setColorAt(i, new THREE.Color(p.c)); specH.setColorAt(i, new THREE.Color(p.sk)); specR.setColorAt(i, new THREE.Color(p.hair)); });
const CHEER = () => [T.beat2 + 0.1, T.so6, T.sprint12 - 0.2];
const _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler();
function drawSpectators(t) {
  const ch = CHEER();
  SPEC.forEach((p, i) => {
    let j = 0; for (const c of ch) { const a = t - c - p.d; if (a > 0 && a < 1.6) j = Math.max(j, Math.abs(Math.sin(a * 7.5)) * (1 - a / 1.6)); }
    const y = 0.03 * Math.sin(t * 2.1 + p.ph) + 0.28 * j, ry = (p.s > 0 ? Math.PI / 2 : -Math.PI / 2) + 0.35 * Math.sin(t * 0.4 + p.ph);
    _q.setFromEuler(_e.set(0, ry, 0)); _s.set(p.h, p.h, p.h);
    _p.set(p.x, y, p.z); specB.setMatrixAt(i, _m4.compose(_p, _q, _s));
    _p.set(p.x, y + 1.43 * p.h, p.z); specH.setMatrixAt(i, _m4.compose(_p, _q, _s)); specR.setMatrixAt(i, _m4.compose(_p, _q, _s));
  });
  specB.instanceMatrix.needsUpdate = specH.instanceMatrix.needsUpdate = specR.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── the runners: three waves (the hook, "everyone aims for it", "makes a crowd sprint"); each crosses the line at tc
const V0 = 3.1, V1 = 5.9;                                                        // jog, sprint (m/s)
const RUN = [];
{ const RR = rng(4912); const shirts = [0xC8423A, 0x2F6FB8, 0x4C9A62, 0x7A4FA0, 0x2FA39A, 0xD94F70, 0xFFFDF5, 0x3B4A9A, 0x5E6B7A, 0x8A5A34, 0x1F8A8A];
  const add = (tc, ts, z) => RUN.push({ tc, ts, z, o: { shirt: shirts[Math.floor(RR() * shirts.length)], shorts: [0x23262E, 0x2A2E3A, 0x3B4A9A][Math.floor(RR() * 3)], skin: SKIN[Math.floor(RR() * 5)],
    hair: RR() < 0.75 ? [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0xC98A3C][Math.floor(RR() * 5)] : null, cap: RR() < 0.22 ? [0xFFFDF5, 0xC8423A, 0x2F6FB8][Math.floor(RR() * 3)] : null, band: RR() < 0.2 ? 0xF2B233 : null }, ph: RR() * 6.28, f: 2.7 + RR() * 0.3 });
  const W1 = [0.4, 0.9, 1.5, 2.0, 2.4, 2.9, 3.3, 3.7, 4.1, 4.6, 5.0, 5.4, 5.9, 6.3], Z1 = [-2.6, 2.1, -0.4, 3.4, -3.6, 0.9, -1.8, 4.2, -3.0, 2.8, -1.0, -3.9, 3.6, 0.2];
  W1.forEach((tc, k) => add(tc, T.beat2, Z1[k]));
  for (let k = 0; k < 6; k++) add(lerp(T.why + 1.4, T.pile - 0.5, k / 5), T.why - 1.0, [-2.4, 1.4, -0.4, 3.0, -3.4, 0.8][k]);         // "Here's why ... marathon times": more finishers come through
  for (let k = 0; k < 13; k++) add(lerp(T.b6 + 1.6, T.four00 - 0.15, k / 12) + (RR() - 0.5) * 0.1, T.b6, [-3.4, 1.8, -0.6, 3.9, -2.2, 0.6, 2.8, -3.8, -1.3, 3.3, 1.2, -2.9, 0.0][k]);
  for (let k = 0; k < 4; k++) add(T.four00 + 0.9 + k * 1.1, 1e9, [2.2, -1.6, 3.6, -0.2][k]);                         // too late: they jog in after 4:00:00
  for (let k = 0; k < 11; k++) add(lerp(T.sprint12 + 0.15, T.chart12 - 0.35, k / 10) + (RR() - 0.5) * 0.1, T.double12, [-1.5, 2.6, -3.2, 0.4, 3.8, -2.4, 1.4, -0.6, 3.0, -3.5, 2.0][k]);
}
const STREAK_G = new THREE.BoxGeometry(1, 0.05, 0.05).translate(-0.5, 0, 0);
const streaks = new THREE.InstancedMesh(STREAK_G, new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.55, toneMapped: false, depthWrite: false }), (RUN.length + 1) * 3); streaks.frustumCulled = false; scene.add(streaks);
function setStreaks(i, x, z, k, ph) {
  for (let j = 0; j < 3; j++) { const L = k * (1.1 + 0.5 * Math.sin(ph * 0.5 + j * 2.1)) * (j === 1 ? 1.3 : 1);
    _q.identity(); _s.set(Math.max(0.0001, L), k > 0.02 ? 1 : 0.0001, 1); _p.set(x - 0.35 - 0.15 * j, [1.55, 1.15, 0.75][j], z + [0.2, -0.24, 0.1][j]); streaks.setMatrixAt(i * 3 + j, _m4.compose(_p, _q, _s)); } }
// x(t) for a runner who crosses at tc and sprints from ts (jog before it); after the line they slow to a walk and drift towards the side
function runX(r, t) {
  const ts = Math.min(r.ts, r.tc);
  if (t < r.tc) { if (t >= ts) return -V1 * (r.tc - t); return -V1 * (r.tc - ts) - V0 * (ts - t); }
  const v = r.tc > r.ts ? V1 : V0, a = 1.7, tau = t - r.tc, tStop = (v - 1.3) / a;
  return tau < tStop ? v * tau - 0.5 * a * tau * tau : v * tStop - 0.5 * a * tStop * tStop + 1.3 * (tau - tStop);
}
function runV(r, t) { if (t < r.tc) return t >= Math.min(r.ts, r.tc) ? V1 : V0; const v = r.tc > r.ts ? V1 : V0; return Math.max(1.3, v - 1.7 * (t - r.tc)); }
const runners = RUN.map(r => { const g = runner(r.o); scene.add(g); return g; });
function drawRunners(t) {
  RUN.forEach((r, i) => {
    const g = runners[i], x = runX(r, t), v = runV(r, t), k = c01((v - V0) / (V1 - V0)), walk = c01((V0 - v) / (V0 - 1.3));
    const show = x > -95 && x < 44; g.visible = show; if (!show) { setStreaks(i, 0, 0, 0, 0); return; }
    const zz = r.z + (x > 0 ? Math.sign(r.z || 1) * Math.min(1.6, x * 0.08) : 0);
    g.position.set(x, 0, zz); g.rotation.y = 0;
    const ph = r.ph + (t * r.f * 2 * Math.PI) * (0.8 + 0.45 * k) * (1 - 0.45 * walk);
    g.userData.pose(ph, lerp(lerp(0.58, 0.98, k), 0.32, walk), lerp(lerp(0.07, 0.24, k), 0.02, walk));
    const sc = 1 - sm(38, 44, x); g.scale.setScalar(Math.max(0.001, sc));
    setStreaks(i, x, zz, x < 0.5 ? c01((k - 0.55) / 0.45) : 0, ph);
  });
}

// ───────────────────────── you: an amber runner in the first wave; after the line you stand by the side; then you plant your target flag on the line
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.16 });
const you = runner({ shirt: 0xF7A600, shorts: 0x23262E, skin: SKIN[3], hair: 0x2A1E16, mat: YOU_MAT }); scene.add(you);
const YR = { tc: T.youCross, ts: T.beat2, z: 0.9 };
const YOU_LINE = [0.95, -4.55];                                                   // where you stand with your flag (out of the runners' lanes)
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.72, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 6, 1.3); scene.add(youLight);
// the target flag (yours: amber); the crowd's flags are the same shape
const FLAG_H = 2.6;
function flagGeo(col, h = FLAG_H, w = 0.95, fh = 0.62) { const b = new GB(); b.cyl(0.03, 0.03, h, 6, 0xD8DCE2, 0, h / 2, 0); b.box(0.035, fh, w, col, 0, h - fh / 2 - 0.04, w / 2); b.box(0.04, fh * 0.2, w, 0xFFFDF5, 0, h - fh / 2 - 0.04, w / 2); return b.geo(); }
const yourFlag = new THREE.Mesh(flagGeo(0xF7A600), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.25 })); yourFlag.castShadow = true; scene.add(yourFlag);
function youPos(t) {
  if (t < T.b7 - 0.35) {
    const x = runX(YR, t); const side = sm(T.youCross + 0.6, T.youCross + 4.0, t);
    return { x: Math.min(x, 11.5), z: lerp(YR.z, 4.6, side), v: x >= 11.5 ? 0 : runV(YR, t), run: true };
  }
  return { x: YOU_LINE[0], z: YOU_LINE[1], v: 0, run: false };
}

// ───────────────────────── the crowd on the line (after "That's a crowd"): everyone with the same target flag; red arrows when they sell
const CROWD = [];
{ const RC = rng(9049); const shirts = [0xC8423A, 0x2F6FB8, 0x4C9A62, 0x7A4FA0, 0x2FA39A, 0xD94F70, 0xFFFDF5, 0x3B4A9A, 0x5E6B7A, 0xE09A2B];
  for (let row = 0; row < 2; row++) for (let z = -RW + 0.45 + row * 0.3; z < RW - 0.3; z += 0.66) {
    if (Math.abs(z - YOU_LINE[1]) < 0.75 && row === 0) continue;
    CROWD.push({ x: 0.75 + row * 0.85 + (RC() - 0.5) * 0.12, z: z + (RC() - 0.5) * 0.1, c: shirts[Math.floor(RC() * shirts.length)], sk: SKIN[Math.floor(RC() * 5)], hair: [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0xC98A3C][Math.floor(RC() * 5)], d: RC(), h: 0.95 + RC() * 0.1, ph: RC() * 6.28 });
  } }
const crowdMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
const crB = new THREE.InstancedMesh(CG.body, crowdMat, CROWD.length), crH = new THREE.InstancedMesh(CG.head, crowdMat, CROWD.length), crR = new THREE.InstancedMesh(CG.hair, crowdMat, CROWD.length);
const crF = new THREE.InstancedMesh(flagGeo(0xF7A600, 1.35, 0.5, 0.34), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 }), CROWD.length);
const ARROW_G = (() => { const b = new GB(); b.cone(0.34, 0.5, 4, 0xFFFFFF, 0, -0.25, 0, Math.PI, 0, 0); b.box(0.18, 0.42, 0.18, 0xFFFFFF, 0, 0.18, 0); return b.geo(); })();
const crA = new THREE.InstancedMesh(ARROW_G, new THREE.MeshBasicMaterial({ color: 0xFF4A3E, toneMapped: false }), CROWD.length);
for (const m of [crB, crH, crR, crF, crA]) { m.castShadow = m !== crA; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); }
CROWD.forEach((p, i) => { crB.setColorAt(i, new THREE.Color(p.c)); crH.setColorAt(i, new THREE.Color(p.sk)); crR.setColorAt(i, new THREE.Color(p.hair)); });
// in: on "crowd" (staggered); out on "Double zero" (the runners come through); back on "chart"
function crowdIn(p, t) {
  const a = T.crowd9 + p.d * 0.7, b = T.double12, c = T.chart12 - 0.1 + p.d * 0.45;
  if (t < a) return 0; if (t < b) return back(seg(t, a, a + 0.32)); if (t < c) return 1 - eo(seg(t, b, b + 0.28)); return back(seg(t, c, c + 0.32));
}
function drawCrowd(t) {
  CROWD.forEach((p, i) => {
    const sc = crowdIn(p, t), s = Math.max(0.0001, sc * p.h), y = 0.02 * Math.sin(t * 1.7 + p.ph);
    _q.setFromEuler(_e.set(0, Math.PI + 0.12 * Math.sin(t * 0.5 + p.ph), 0)); _s.set(s, s, s);
    _p.set(p.x, y, p.z); crB.setMatrixAt(i, _m4.compose(_p, _q, _s));
    _p.set(p.x, y + 1.43 * s, p.z); crH.setMatrixAt(i, _m4.compose(_p, _q, _s)); crR.setMatrixAt(i, _m4.compose(_p, _q, _s));
    _q.setFromEuler(_e.set(0, Math.PI / 2 + 0.3 * Math.sin(p.ph), 0)); _p.set(p.x - 0.3 * s, y + 1.25 * s, p.z + 0.3 * s); crF.setMatrixAt(i, _m4.compose(_p, _q, _s));
    const ar = sc > 0.5 && i % 2 === 0 ? 0.55 * seg(t, T.sells - 0.05 + p.d * 0.5, T.sells + 0.2 + p.d * 0.5) * (1 - seg(t, T.b13 + 0.6, T.b13 + 1.2)) : 0;
    _q.identity(); _s.set(ar, ar, ar); _p.set(p.x, 2.35 * s + 0.35 + 0.08 * Math.sin(t * 6 + p.ph) - 0.25 * eo(seg(t, T.sells + p.d * 0.5, T.sells + 0.6 + p.d * 0.5)), p.z); crA.setMatrixAt(i, _m4.compose(_p, _q, _s));
  });
  for (const m of [crB, crH, crR, crF, crA]) m.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── the study's bars: one minute each, 3:57 to 4:02, rising out of the road at the line (Allen, Dechow, Pope & Wu: 9,524,071 finishes)
const BARS = [['3:57', 96099, -4.0], ['3:58', 98405, -2.5], ['3:59', 92970, -1.0], ['4:00', 71682, 1.0], ['4:01', 66630, 2.5], ['4:02', 65049, 4.0]];   // [label, finishers in that minute, z]
const BAR_X = -3.2;
const BAR_H = n => n / 98405 * 5.6;
const barMs = BARS.map(([lb, n, x], i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1, 1.25).translate(0, 0.5, 0), new THREE.MeshLambertMaterial({ color: i < 3 ? 0xF7A600 : 0x8E97AA, emissive: i < 3 ? 0xF7A600 : 0x8E97AA, emissiveIntensity: 0.08 }));
  m.position.set(BAR_X, 0, x); m.castShadow = true; m.receiveShadow = true; m.visible = false; scene.add(m); return m; });
const barUp = i => i < 3 ? T.pile + 0.12 * i : T.four4 + 0.12 * (i - 3);
function barScale(i, t) { const a = barUp(i); return eo(seg(t, a, a + 0.55)) * (1 - eio(seg(t, T.barsDown, T.barsDown + 0.6))); }
function drawBars(t) { barMs.forEach((m, i) => { const s = barScale(i, t); m.visible = s > 0.002; m.scale.y = Math.max(0.001, s * BAR_H(BARS[i][1]));
  m.material.emissiveIntensity = 0.08 + (i === 2 ? 0.55 * win(t, T.before5, T.barsDown, 0.2, 0.3) : 0) + (i === 3 ? 0.3 * win(t, T.after5 - 0.1, T.barsDown, 0.2, 0.3) : 0); }); }

// ───────────────────────── camera path (spherical keys around a target; dn puts the subject below the middle of the frame, under the captions)
const youTg = (dy = 1.2) => t => { const p = youPos(t); return [p.x, dy, p.z]; };
const BOARDK = (t, d = 27, mv = 3) => ({ t, tg: [0, BOARD_Y - 0.3, 0], d, az: -90, el: 2, dn: 0.8, mv });
const STRAIGHT = (t, x = -12, d = 38, mv = 3) => ({ t, tg: [x, 3.0, 0.6], d, az: -88, el: 1.5, dn: 4, mv });   // down the finish straight: the board under the captions, the pack below
const STUDY = (t, z, d, mv) => d >= 30 ? { t, tg: [BAR_X, 6.6, z], d: d + 4, az: -90, el: 0, dn: 0, mv } : { t, tg: [BAR_X, 3.6, z], d, az: -90, el: 3, dn: 0.5, mv };                // the study's bars across the road, under the board
const CAM = [
  STRAIGHT(0, -12, 38),                                                                                       // frame 0: down the finish straight: the pack, the crowds, the board saying 3:59:40
  STRAIGHT(1.35, -10, 33, 1),                                                                                 // travelling with the pack
  { t: T.beat2 + 0.55, tg: youTg(1.4), d: 11, az: -80, el: 5, dn: 3.2, mv: 3 },                                // beat 2: everyone sprints at once; on to you
  { t: T.sprint1 + 0.1, tg: youTg(1.35), d: 7.5, az: -58, el: 6, dn: 2.8, mv: 3 },                             // "sprint": you, from the front side
  BOARDK(T.once + 0.25),                                                                                       // "at once": up to the clock: 3:59:43
  BOARDK(T.turn, 26.5, 0),
  BOARDK(T.targets + 0.3, 25.5, 0),                                                                            // the turn: the clock is a price now, heading for 100,000
  BOARDK(T.why - 0.05, 25, 0),
  STUDY(T.why + 0.9, 0, 36, 1),                                                                                // "here's why": back down the straight: the board above, the road below
  STUDY(T.pile - 0.05, 0, 34),
  STUDY(T.four4 + 0.6, 0, 30, 1),                                                                              // the bars rise across the road: the minutes before 4:00 tall, the minutes after short
  STUDY(T.before5 - 0.05, 0, 29.5),
  STUDY(T.before5 + 0.5, -1.0, 21.5, 3),                                                                       // "the minute before": 3:59
  STUDY(T.after5 - 0.05, -0.4, 21),
  STUDY(T.after5 + 0.5, 0.6, 24, 3),                                                                           // "the minute after": 4:00
  STUDY(T.b6 + 0.1, 0, 29, 1),
  BOARDK(T.round6 + 0.3),                                                                                      // "Four hours is just round": the clock: 3:59:57
  BOARDK(T.so6 - 0.05, 26.5, 0),
  STRAIGHT(T.everyone6 + 0.35, -10, 36),                                                                       // "So everyone aims for it": the second wave sprints for the line
  STRAIGHT(T.four00 - 0.1, -8, 37, 0),
  BOARDK(T.b7 + 0.3),                                                                                          // "Prices have round numbers too": the board is a price and a chart
  BOARDK(T.where7 - 0.1, 26, 0),
  { t: T.target7 + 0.35, tg: [YOU_LINE[0] - 0.2, 1.6, YOU_LINE[1] + 0.6], d: 9.6, az: -80, el: 10, dn: 3.4, mv: 3 },   // "your target": you plant your flag on the line
  { t: T.rehook - 0.05, tg: [YOU_LINE[0] - 0.2, 1.7, YOU_LINE[1] + 0.8], d: 9.0, az: -78, el: 10, dn: 3.4 },
  { t: T.rehook + 0.5, tg: [-1, 7.4, -2], d: 29.5, az: -88, el: 3.2, dn: 0, mv: 3 },                           // the rehook: back down the straight: the price turns just under the line, you and your flag under it
  { t: T.b9 - 0.05, tg: [-1, 7.4, -2], d: 28.5, az: -88, el: 3.2, dn: 0 },
  { t: T.crowd9 + 0.5, tg: [0.8, 1.4, 0], d: 25, az: -48, el: 22, dn: 5.4, mv: 3 },                            // "That's a crowd": back and up: the line fills with the same flag
  { t: T.b10 + 0.3, tg: [0.8, 1.4, 0], d: 27, az: -44, el: 26, dn: 5.6, mv: 1 },
  { t: T.b11 + 0.3, tg: [0.8, 1.4, 0], d: 30, az: -36, el: 30, dn: 5.8, mv: 1 },
  { t: T.b12 - 0.05, tg: [0.8, 1.6, 0], d: 31, az: -33, el: 30, dn: 5.8 },
  BOARDK(T.double12 + 0.45),                                                                                   // "Double zero on a clock": the board says 4:00:00
  BOARDK(T.makes = wt(12, 'makes') - 0.05, 26.5, 0),
  STRAIGHT(T.sprint12 + 0.25, -10, 36),                                                                        // "makes a crowd sprint": the third wave
  STRAIGHT(T.chart12 - 0.05, -8, 37, 0),
  { t: T.chart12 + 0.45, tg: [0.5, 4.5, 0], d: 26, az: -62, el: 10, dn: 2.5, mv: 3 },                          // "On a chart, a crowd sells": 100,000 on the board, the crowd back on the line, red arrows
  { t: T.b13 - 0.05, tg: [0.5, 4.3, 0], d: 25, az: -60, el: 11, dn: 2.6 },
  { t: T.never + 0.2, tg: [YOU_LINE[0], 1.5, YOU_LINE[1] + 1.2], d: 10.5, az: -56, el: 14, dn: 4.0, mv: 3 },    // "your target was never yours": you and your flag in the crowd
  { t: T.maybe2 - 0.05, tg: [YOU_LINE[0], 1.5, YOU_LINE[1] + 1.4], d: 11.5, az: -53, el: 16, dn: 4.0 },
  { t: T.everyones + 1.0, tg: [0.6, 1.2, -0.6], d: 26, az: -42, el: 30, dn: 5.4, mv: 1 },                       // "it was everyone's": up and back: the whole line, the same flag
  { t: DUR + 0.4, tg: [0.6, 1.2, -0.6], d: 30, az: -40, el: 34, dn: 5.6 },
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const ld = lerp(Math.log(a.d), Math.log(b.d), u), d = Math.exp(ld), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.012 * d, Math.sin(t * 1.3 + 1) * 0.008 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 0.6), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, labels)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
const YMIN = SH ? 700 : 540;
const inF = p => p[2] && p[0] > 40 && p[0] < W - 40 && p[1] > 380 && p[1] < 1600;
function putW(e, p, o, sc = 1, ymin = YMIN, ymax = 1560) {                                          // a label pinned to a point in the world (never under the captions, never off the edge)
  const y = Math.min(ymax, Math.max(ymin, p[1])), hw = (e.offsetWidth || 300) * sc / 2 + 26, xr = W - hw - (y > 1000 ? 110 : 0);
  place(e, Math.min(xr, Math.max(hw, p[0])), y, p[2] ? o : 0, sc); }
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
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
.clk{font:800 74px/1 'JBM',monospace;letter-spacing:-2px;color:#FF5A3C;background:rgba(8,10,26,.86);padding:16px 28px 14px;border-radius:22px;border:3px solid rgba(255,90,60,.65);box-shadow:0 14px 40px rgba(5,7,20,.5);text-shadow:0 0 18px rgba(255,90,60,.6);}
.clk small{display:block;margin-bottom:8px;font:700 19px/1 'Inter',sans-serif;letter-spacing:.24em;color:rgba(255,255,255,.7);text-shadow:none;}
.clk.pr{color:#FFFFFF;border-color:rgba(247,166,0,.8);text-shadow:0 0 18px rgba(247,166,0,.5);}
.clk.gd{color:#FFC84A;border-color:#F7A600;text-shadow:0 0 18px rgba(247,166,0,.7);}
.bl{font:800 30px/1 'JBM',monospace;color:#fff;background:rgba(8,10,26,.82);padding:10px 14px 9px;border-radius:12px;}
.bl.am{color:#1C1300;background:#F7A600;}
.bn{font:800 44px/1 'JBM',monospace;color:#FFC84A;text-shadow:0 0 14px rgba(5,7,20,.95),0 3px 0 rgba(5,7,20,.6);}
.bn.w{color:#FFFFFF;}
.pct{font:800 70px/1 'JBM',monospace;color:#1C1300;background:#F7A600;padding:12px 22px 10px;border-radius:20px;box-shadow:0 12px 36px rgba(5,7,20,.5);}
.pct small{display:block;margin-top:6px;font:700 20px/1 'Inter',sans-serif;letter-spacing:.14em;text-transform:uppercase;}
.goal{font:800 26px/1 'JBM',monospace;color:#1C1300;background:#FFE1A0;padding:7px 10px 6px;border-radius:10px;box-shadow:0 6px 16px rgba(5,7,20,.35);}
.goal:after{content:'';position:absolute;left:50%;bottom:-9px;margin-left:-8px;border:8px solid transparent;border-top-color:#FFE1A0;border-bottom:0;}
.board.ob{width:900px;padding:26px 0 24px;}
.board.ob .sr{display:flex;align-items:center;justify-content:center;gap:22px;margin-top:22px;}
.board.ob .sr .w{width:230px;text-align:right;font:700 30px/1.08 'Figtree',sans-serif;color:#fff;white-space:normal;}
.board.ob .sr .fl{width:380px;text-align:left;line-height:0;}
.board.ob .sr .fl i{display:inline-block;width:26px;height:44px;margin:3px 5px;border-radius:5px;background:rgba(255,255,255,.14);border:2px solid rgba(255,255,255,.3);box-sizing:border-box;position:relative;}
.board.ob .sr .fl i.on{background:#F7A600;border-color:#F7A600;box-shadow:0 0 14px rgba(247,166,0,.85);}
.board.ob .sr .gr{width:380px;text-align:left;line-height:0;}
.board.ob .sr .gr i{display:inline-block;width:12px;height:12px;margin:2px 3px;border-radius:3px;background:rgba(255,255,255,.18);}
.board.ob .sr .gr i.on{background:#F7A600;box-shadow:0 0 10px rgba(247,166,0,.9);}
.board.ob .sr .v{width:150px;text-align:left;font:800 50px/1 'JBM',monospace;color:#FFC84A;letter-spacing:-2px;}
.board.ob .sr .v small{display:block;margin-top:6px;font:700 17px/1 'Inter',sans-serif;letter-spacing:.1em;color:rgba(255,255,255,.7);text-transform:uppercase;}
.pair2{width:880px;box-sizing:border-box;padding:22px 30px 20px;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:30px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.pair2 .rw{display:flex;align-items:center;justify-content:space-between;font:700 36px/1.1 'Figtree',sans-serif;color:#fff;padding:12px 6px;}
.pair2 .rw + .rw{border-top:2px solid rgba(255,225,160,.25);}
.pair2 .rw b{font:800 46px/1 'JBM',monospace;color:#FFC84A;margin:0 6px;}
.pair2 .v{font:800 24px/1 'Inter',sans-serif;letter-spacing:.1em;text-transform:uppercase;padding:10px 16px;border-radius:12px;color:#fff;background:#5E6B7A;}
.pair2 .v.no{color:#fff;background:#D8352E;}
.pair2 .v.yes{color:#1C1300;background:#F7A600;}
.chip.am b{color:#1C1300;}
` }));
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', 'same thing · your trading target');
const youTag = mk('tag am', 'you'), flagTag = mk('tag am', 'your target <b>100,000</b>'), lineTag = mk('bl', '100,000');
const barLbl = BARS.map(([lb]) => mk('bl', lb)), barNum = [mk('bn', '92,970'), mk('bn w', '71,682')], pctEl = mk('pct', '+30%<small>more just before</small>');
const goals = Array.from({ length: 6 }, () => mk('goal', '4:00'));
const rehookChip = mk('chip am', 'it looks like a signal');
const obEl = mk('board ob', '<div class="t">one big bank · currency orders · 1999–2000</div>' +
  '<div class="sr"><span class="w">profit targets on a price ending in <b style="color:#FFC84A">00</b></span><span class="fl">' + '<i></i>'.repeat(10) + '</span><span class="v">1/10<small>9.3% of them</small></span></div>' +
  '<div class="sr"><span class="w">if spread evenly</span><span class="gr">' + '<i></i>'.repeat(100) + '</span><span class="v">1/100<small>about 1%</small></span></div>' +
  '<div class="src">Osler, Journal of Finance 2003 · take-profit orders</div>');
const obRows = [...obEl.querySelectorAll('.sr')], obFl = [...obRows[0].querySelectorAll('i')], obGr = [...obRows[1].querySelectorAll('i')], obV = [...obEl.querySelectorAll('.sr .v')];
const pairEl = mk('pair2', '<div class="rw"><span><b>00</b> on a clock</span><span class="v yes">a crowd sprints</span></div><div class="rw"><span><b>00</b> on a chart</span><span class="v no">a crowd sells</span></div>');
const pRows = [...pairEl.querySelectorAll('.rw')];
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Marathons: Allen, Dechow, Pope & Wu 2014 (9,524,071 finishes; 92,970 at 3:59, 71,682 at 4:00).\nOrders: Osler 2003 (9.3% of take-profits at prices ending in 00; ~1% if even). Chart: illustration, not advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setHTML = (e, s) => { if (e.innerHTML !== s) e.innerHTML = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.8, 0.01, 0.3), 1);
  // you
  { const p = youPos(t), q = proj(p.x, 2.55, p.z); putW(youTag, q, inF(q) ? Math.max(win(t, -1, T.once + 0.1, 0.01, 0.2), win(t, T.target7 + 0.1, T.rehook + 0.1, 0.2, 0.2), win(t, T.never - 0.1, DUR + 1, 0.25, 0.2)) : 0, 1); }
  // the turn
  put(chipA, W / 2, 472, win(t, T.trading - 0.05, T.why + 0.3, 0.2, 0.2), pop(t, T.trading - 0.05));
  { const p = proj(-0.2, 0.1, 2.4); putW(lineTag, p, Math.max(win(t, T.targets, T.why + 0.4, 0.2, 0.3), win(t, T.round7, T.b10, 0.2, 0.3), win(t, T.chart12 + 0.1, T.b13 + 0.4, 0.2, 0.3)) * (inF(p) ? 1 : 0), pop(t, T.targets), 560, 1560); }
  // chips (one line that says where we are)
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.millions - 0.05, T.b5 - 0.2, 'one study · <b>9,524,071</b> marathon finishes'], [T.b5, T.b6 - 0.25, 'one minute each, before and after <b>4:00</b>'], [T.so6 - 0.05, T.b7 - 0.2, 'everyone’s goal: <b>4:00:00</b>'],
    [T.prices, T.where7 - 0.05, 'round numbers on a chart'], [T.crowd9 - 0.05, T.b10 - 0.1, 'everyone’s target, on the same line']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setHTML(chip, ct); put(chip, W / 2, 472, co, cp);
  // the bars: labels under them, the two counts, +30%
  { const o = win(t, T.pile, T.barsDown + 0.1, 0.25, 0.25);
    BARS.forEach(([lb, n, z], i) => { const s = barScale(i, t), p = proj(BAR_X - 0.8, -0.55, z); putW(barLbl[i], p, o * c01(s * 3), 1, 560, 1560); setCls(barLbl[i], 'abs bl' + ((i === 2 && t > T.before5) || (i === 3 && t > T.after5 - 0.1) ? ' am' : '')); });
    const p3 = proj(BAR_X, BAR_H(92970) + 0.55, -1.0), p4 = proj(BAR_X, BAR_H(71682) + 0.55, 1.0);
    putW(barNum[0], p3, win(t, T.before5, T.barsDown + 0.1, 0.2, 0.25), pop(t, T.before5), 560, 1560); putW(barNum[1], p4, win(t, T.after5 - 0.1, T.barsDown + 0.1, 0.2, 0.25), pop(t, T.after5 - 0.1), 560, 1560);
    putW(pctEl, proj(BAR_X, BAR_H(92970) + 2.3, 0), win(t, T.thirty, T.minute1 + 0.1, 0.2, 0.25), pop(t, T.thirty), 560, 1560); }
  // "So everyone aims for it": a goal over the heads of the second wave
  { const o = win(t, T.everyone6 - 0.05, T.four00 + 0.2, 0.15, 0.25), list = RUN.map((r, i) => i).filter(i => RUN[i].ts === T.b6).slice(-7, -1);
    goals.forEach((e, k) => { const i = list[k], r = RUN[i]; if (i == null) return; const x = runX(r, t), z = r.z, p = proj(x, 2.75, z); putW(e, p, o * (inF(p) && x < 0.5 ? 1 : 0) * (t > T.everyone6 + k * 0.08 ? 1 : 0), pop(t, T.everyone6 + k * 0.08), 560, 1560); }); }
  // your flag
  { const q = proj(YOU_LINE[0] - 0.3, FLAG_H + 0.55, YOU_LINE[1] + 0.5); putW(flagTag, q, inF(q) ? Math.max(win(t, T.flag + 0.15, T.crowd9 + 0.2, 0.2, 0.25), win(t, T.target13 - 0.1, T.maybe2 + 0.1, 0.2, 0.25)) : 0, pop(t, T.flag + 0.15), 560, 1560); }
  put(rehookChip, W / 2, 412, win(t, T.keeps - 0.1, T.b9 + 0.25, 0.18, 0.2), pop(t, T.keeps - 0.1));
  // one big bank: 1 in 10 on a price ending in 00; if even, 1 in 100
  { const o = win(t, T.bank - 0.25, T.b12 - 0.15, 0.25, 0.3);
    obRows[0].style.opacity = seg(t, T.profit - 0.15, T.profit + 0.15).toFixed(2); obRows[1].style.opacity = seg(t, T.spread - 0.1, T.spread + 0.2).toFixed(2);
    obFl.forEach((e, i) => setCls(e, i === 0 && t > T.ten10 ? 'on' : ''));
    obGr.forEach((e, i) => setCls(e, i === 0 && t > T.hundred - 0.1 ? 'on' : ''));
    obV[0].style.opacity = seg(t, T.zero10 - 0.1, T.zero10 + 0.2).toFixed(2); obV[1].style.opacity = seg(t, T.hundred - 0.05, T.hundred + 0.25).toFixed(2);
    put(obEl, W / 2, 735, o, pop(t, T.bank - 0.25)); }
  // 00 on a clock, 00 on a chart
  { const o = win(t, T.double12 - 0.05, T.b13 - 0.05, 0.2, 0.25); pRows[1].style.opacity = seg(t, T.chart12 - 0.1, T.chart12 + 0.2).toFixed(2); put(pairEl, W / 2, 1380, o, pop(t, T.double12 - 0.05)); }
  // the last card
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 700, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  drawBoard(t); boardGlow.intensity = 3 + 4 * night;
  // the line glows amber once it stands for 100,000
  lineM.emissiveIntensity = 0.9 * Math.max(win(t, T.targets, T.why + 0.5, 0.25, 0.4), win(t, T.round7, T.b10, 0.3, 0.5), win(t, T.chart12 - 0.1, DUR + 1, 0.25, 0.3)) + 0.3 * win(t, T.it6 - 0.1, T.four00 + 0.8, 0.1, 0.4);
  drawSpectators(t); drawRunners(t); drawCrowd(t); drawBars(t);
  // you
  { const p = youPos(t); you.position.set(p.x, 0, p.z);
    { const k = p.run && p.x < 0.5 ? c01((c01((p.v - V0) / (V1 - V0)) - 0.55) / 0.45) : 0; setStreaks(RUN.length, p.x, p.z, k, t * 18); streaks.instanceMatrix.needsUpdate = true; }
    if (p.run && p.v > 0.05) { const k = c01((p.v - V0) / (V1 - V0)), walk = c01((V0 - p.v) / (V0 - 1.3)); you.userData.pose(0.7 + t * 2.85 * 2 * Math.PI * (0.8 + 0.45 * k) * (1 - 0.45 * walk), lerp(lerp(0.58, 0.98, k), 0.32, walk), lerp(lerp(0.07, 0.24, k), 0.02, walk)); you.rotation.y = 0; }
    else { you.userData.pose(0, 0, 0); you.rotation.y = p.run ? -0.5 : Math.PI + 0.25; }
    // the flag: in your hand from "target", planted beside you
    const f = seg(t, T.flag, T.flag + 0.35); yourFlag.visible = !p.run && f > 0; yourFlag.position.set(p.x - 0.12, (1 - eo(f)) * 1.2, p.z + 0.5); yourFlag.rotation.set(0, Math.PI / 2, (1 - eo(f)) * 0.5);
    youRing.position.set(p.x, 0.05, p.z); youRing.scale.setScalar(1 + 0.06 * Math.sin(t * 5)); YOU_MAT.emissiveIntensity = 0.16 + 0.45 * night;
    youLight.position.set(p.x - 1, 2.6, p.z + 1); youLight.intensity = 3 * night; }

  setCamera(t);
  dome.position.copy(camera.position); stars.position.copy(camera.position);
  orb.visible = s.orbS > 0.5; halo.visible = orb.visible;
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(90, Math.max(14, camD * 0.95));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 400, camTg.y + sd[1] * 400, camTg.z + sd[2] * 400);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[-0.5, 0.5, -GZ - 0.5, GZ + 0.5, BEAM_Y - 0.1, B_TOP + 0.3, 'gantry beam and board'], [-0.5, 0.5, GZ - 0.5, GZ + 0.5, 0, BEAM_Y, 'gantry post'], [-0.5, 0.5, -GZ - 0.5, -GZ + 0.5, 0, BEAM_Y, 'gantry post'],
    [-150, 70, RW, RW + 4.5, 0, 2.2, 'barrier and spectators'], [-150, 70, -RW - 4.5, -RW, 0, 2.2, 'barrier and spectators']];
  for (const [x, z, h] of TREES) boxes.push([x - h * 0.4, x + h * 0.4, z - h * 0.4, z + h * 0.4, 0, h * 1.05, 'tree']);
  for (const [x, z, w, h, d] of BLD) boxes.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2, 0, h + 0.6, 'building']);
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', cross1: RUN.filter(r => r.ts === T.beat2).map(r => r3(r.tc)), cross2: RUN.filter(r => r.ts === T.b6).map(r => r3(r.tc)), cross3: RUN.filter(r => r.ts === T.double12).map(r => r3(r.tc)),
  youCross: r3(T.youCross), bars: BARS.map((_, i) => r3(barUp(i))), barsDown: r3(T.barsDown), crowdIn: CROWD.map(p => r3(T.crowd9 + p.d * 0.7)).sort((a, b) => a - b), crowdBack: CROWD.map(p => r3(T.chart12 - 0.1 + p.d * 0.45)).sort((a, b) => a - b),
  arrows: CROWD.map(p => r3(T.sells - 0.05 + p.d * 0.5)).sort((a, b) => a - b), flags: obFl.length, four00: r3(T.four00), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '700 40px Inter', '800 62px Figtree', '800 52px JBM', '800 40px JBM', '700 34px Figtree', '700 30px Inter', '800 96px JBM', '600 22px Inter', '800 30px Inter', '700 26px Figtree', '800 196px JBM', '800 172px JBM', '900 92px Figtree', '900 76px Figtree', '700 34px Inter', '800 74px JBM', '800 44px JBM', '800 70px JBM', '800 26px JBM', '800 50px JBM', '700 19px Inter', '800 24px Inter', '700 36px Figtree', '800 46px JBM'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
