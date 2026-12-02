// The Twin Chart (episode 40, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a football stadium on match day. It changes meaning, not place: the big screen turns into two charts,
// the whistle stops the 23 people on the pitch and 253 amber threads join every pair, then the pitch itself becomes a watchlist of
// a hundred charts (odds.py: coin-flip walks, their 4,950 pairs, the thirty twins and what came next). The ending comes back to the stand.
import * as THREE from 'three';
import { SKIN, MAT, rng, GB, person } from './kit.js';
import { CH } from './charts.js';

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
const R = rng(20261240);
const OPEN = Object.assign({ words: 'you', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.45,                                                                   // the second event: two players get birthday hats, the same date
  two: wt(1, 'Two') - 0.05, pitch1: wt(1, 'pitch') - 0.05, watching: wt(1, 'watching') - 0.05, probably: wt(1, 'probably') - 0.05, share1: wt(1, 'share') - 0.05, bday1: wt(1, 'birthday.') - 0.05,
  turn: S(2) - 0.05, crypto: wt(2, 'crypto') - 0.05, chart2: wt(2, 'chart') - 0.05, looks: wt(2, 'looks') - 0.05, last: wt(2, 'last') - 0.05, pump: wt(2, 'pump.') - 0.05,
  how: S(3) - 0.05,
  b4: S(4) - 0.05, t23: wt(4, 'Twenty-three') - 0.05, pitch4: wt(4, 'pitch') - 0.05, make4: wt(4, 'make') - 0.05, n253: wt(4, '253') - 0.05, pairs4: wt(4, 'pairs.') - 0.05,
  b5: S(5) - 0.05, long: wt(5, 'long') - 0.05, shots: wt(5, 'shots') - 0.05, match: wt(5, 'match') - 0.05, likely: wt(5, 'likely') - 0.05, not5: wt(5, 'not.') - 0.05,
  b6: S(6) - 0.05, hundred6: wt(6, 'hundred') - 0.05, coins6: wt(6, 'coins') - 0.05, watchlist: wt(6, 'watchlist') - 0.05, make6: wt(6, 'make') - 0.05, thousand: wt(6, 'thousand') - 0.05, pairs6: wt(6, 'pairs.') - 0.05,
  rehook: S(7) - 0.05, twin: wt(7, 'twin') - 0.05, feels: wt(7, 'feels') - 0.05, signal7: wt(7, 'signal.') - 0.05,
  b8: S(8) - 0.05, drew: wt(8, 'drew') - 0.05, hundred8: wt(8, 'hundred') - 0.05, charts8: wt(8, 'charts') - 0.05, coin8: wt(8, 'coin') - 0.05, flips: wt(8, 'flips.') - 0.05,
  b9: S(9) - 0.05, n30: wt(9, '30') - 0.05, pairs9: wt(9, 'pairs') - 0.05, n90: wt(9, '90%') - 0.05, alike: wt(9, 'alike.') - 0.05,
  b10: S(10) - 0.05, next: wt(10, 'next?') - 0.05, same10: wt(10, 'same') - 0.05, half: wt(10, 'half') - 0.05, time10: wt(10, 'time.') - 0.05,
  b11: S(11) - 0.05, bday11: wt(11, 'birthday,') - 0.05, luck: wt(11, 'luck.') - 0.05, two11: wt(11, 'Two', 1) - 0.05, shape: wt(11, 'shape,') - 0.05, signal11: wt(11, 'signal?') - 0.05,
  b12: S(12) - 0.05, maybe1: wt(12, 'Maybe', 0) - 0.05, wasnt: wt(12, "wasn't") - 0.05, maybe2: wt(12, 'Maybe', 1) - 0.05, enough: wt(12, 'enough') - 0.05,
  end: E(12),
};
T.use = T.end + 0.3;
T.whistle = T.how + 0.02;                        // the referee blows the whistle on "Here's how": everyone stops
T.web0 = T.t23 + 0.25; T.web1 = T.pairs4 + 0.05; // the 253 threads grow
T.grid0 = T.hundred6; T.grid1 = T.hundred6 + 0.9; // the pitch turns into a hundred charts
T.th0 = T.make6 - 0.05; T.th1 = T.thousand + 0.45; // the 4,950 threads between the charts
T.draw0 = T.charts8; T.draw1 = T.flips + 0.55;    // the coin flips draw the hundred charts again
T.tw0 = T.n30 + 0.05; T.tw1 = T.n90 + 0.1;        // the thirty twin pairs light up one by one
T.ext0 = T.next - 0.05; T.ext1 = T.next + 0.85;   // what came next: 31 more days
T.col0 = T.same10; T.col1 = T.half + 0.1;         // the twin threads turn green (same way) or red
T.gridOut0 = T.b11 + 0.05; T.gridOut1 = T.b11 + 0.75;
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 260, 1300);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.5, 3000);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.4; sun.shadow.camera.near = 1; sun.shadow.camera.far = 1200; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.2, 0xE6F0FF, 0xD2AE7C, 1.85, 32, 56, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xA9D2F0, 0xFFE2B0, 0xF6DDB0, 0xFFE0A8, 3.1, 0xEFE6CC, 0xC9A26A, 1.75, 40, 42, 0xFFE8B0, 42),
};
const SKY = [[0, 'DAY'], [T.b11, 'DAY'], [T.b12 + 2, 'GOLDEN'], [DUR + 1, 'GOLDEN']];
const sky = {};
function skyAt(t) {
  let i = 0; while (i < SKY.length - 2 && t >= SKY[i + 1][0]) i++;
  const a = PRE[SKY[i][1]], b = PRE[SKY[i + 1][1]], u = sm(SKY[i][0], SKY[i + 1][0], t);
  for (const k in a) sky[k] = Array.isArray(a[k]) ? [lerp(a[k][0], b[k][0], u), lerp(a[k][1], b[k][1], u), lerp(a[k][2], b[k][2], u)] : lerp(a[k], b[k], u);
  return sky;
}
const domeG = new THREE.SphereGeometry(2400, 24, 14); domeG.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(domeG.attributes.position.count * 3), 3));
const dome = new THREE.Mesh(domeG, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false })); dome.renderOrder = -10; scene.add(dome);
function paintSky(s) {
  const p = domeG.attributes.position, c = domeG.attributes.color;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 2400; let r, g, b;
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
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

// ───────────────────────── the stadium: the pitch (a canvas), the run-off, four stands with a crowd, goals, floodlights, the big screen
const PW = 36, PL = 56, X0 = -PW / 2, Z0 = -PL / 2;                            // pitch: x -18..18, z -28..28 (the near end is +z)
const outside = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x8FBF6A })); outside.position.y = -0.3; outside.receiveShadow = true; scene.add(outside);
const runoff = new THREE.Mesh(new THREE.PlaneGeometry(PW + 12, PL + 12).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x4E9A48 })); runoff.position.y = -0.02; runoff.receiveShadow = true; scene.add(runoff);
const pcv = document.createElement('canvas'); pcv.width = 1024; pcv.height = 1600;
{ const g = pcv.getContext('2d'), w = pcv.width, h = pcv.height, k = w / PW;
  for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#4FA64A' : '#5BB454'; g.fillRect(0, i * h / 12, w, h / 12 + 1); }
  g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = 0.14 * k; const m = 0.6 * k;
  g.strokeRect(m, m, w - 2 * m, h - 2 * m); g.beginPath(); g.moveTo(m, h / 2); g.lineTo(w - m, h / 2); g.stroke();
  g.beginPath(); g.arc(w / 2, h / 2, 5.2 * k, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h / 2, 0.3 * k, 0, 7); g.fill();
  for (const s of [0, 1]) { const y0 = s ? h - m : m, d = s ? -1 : 1;
    g.strokeRect(w / 2 - 11 * k, s ? y0 - 9 * k : y0, 22 * k, 9 * k); g.strokeRect(w / 2 - 5 * k, s ? y0 - 3.2 * k : y0, 10 * k, 3.2 * k);
    g.beginPath(); g.arc(w / 2, y0 + d * 6.5 * k, 0.28 * k, 0, 7); g.fill();
    g.beginPath(); g.arc(w / 2, y0 + d * 6.5 * k, 5.2 * k, s ? Math.PI + 0.93 : 0.93, s ? 2 * Math.PI - 0.93 : Math.PI - 0.93); g.stroke(); }
}
const ptex = new THREE.CanvasTexture(pcv); ptex.colorSpace = THREE.SRGBColorSpace; ptex.anisotropy = 8;
const pitch = new THREE.Mesh(new THREE.PlaneGeometry(PW, PL).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: ptex })); pitch.position.y = 0.01; pitch.receiveShadow = true; scene.add(pitch);
const st = new GB();
// four stands: rows of steps rising away from the pitch (the near one behind +z, where you stand)
const ROWS = 7, RD = 2.1, RH = 1.25, GAP = 4.2;
const STANDS = [                                                              // [axis, sign, from, to]: steps along that axis
  ['z', 1, -24, 24], ['z', -1, -24, 24], ['x', 1, -26, 26], ['x', -1, -26, 26]];
const SEATS = [];                                                             // spectator spots: [x, y, z, facing]
const step0 = (ax) => (ax === 'z' ? PL / 2 : PW / 2) + GAP;
for (const [ax, sg, a, b] of STANDS) {
  const s0 = step0(ax), len = b - a, col = [0xC9C2B4, 0xB9B2A4];
  for (let r = 0; r < ROWS; r++) {
    const c = sg * (s0 + r * RD + RD / 2), y = 0.6 + r * RH;
    if (ax === 'z') { st.box(len, y, RD, col[r % 2], (a + b) / 2, y / 2, c); st.box(len, 0.12, RD * 0.5, [0xC8423A, 0x2F6FB8, 0xC8423A, 0x2F6FB8][(r + (sg > 0 ? 0 : 1)) % 4], (a + b) / 2, y + 0.06, c + sg * RD * 0.18); }
    else { st.box(RD, y, len, col[r % 2], c, y / 2, (a + b) / 2); st.box(RD * 0.5, 0.12, len, [0xC8423A, 0x2F6FB8][r % 2], c + sg * RD * 0.18, y + 0.06, (a + b) / 2); }
    for (let k = 0; k < len / 1.15; k++) { const u = a + 0.6 + k * 1.15 + (R() - 0.5) * 0.25; SEATS.push(ax === 'z' ? [u, y, c - sg * 0.2, ax, sg] : [c - sg * 0.2, y, u, ax, sg]); }
  }
  const backC = sg * (s0 + ROWS * RD + 0.5), hb = 0.6 + ROWS * RH + 2.2;
  if (ax === 'z') st.box(len + 2, hb, 1.0, 0xA9A294, (a + b) / 2, hb / 2, backC); else st.box(1.0, hb, len + 2, 0xA9A294, backC, hb / 2, (a + b) / 2);
  // ad boards in front of each stand (plain colours, no names)
  for (let k = 0; k < len / 6; k++) { const u = a + 3 + k * 6, colB = [0x2F6FB8, 0x2FA39A, 0xF4F0E4, 0x7A4FA0][k % 4];
    if (ax === 'z') st.box(5.6, 0.9, 0.2, colB, u, 0.45, sg * (s0 - 1.3)); else st.box(0.2, 0.9, 5.6, colB, sg * (s0 - 1.3), 0.45, u); }
}
// goals (white frames and a light net)
for (const sg of [1, -1]) { const z = sg * PL / 2; st.box(0.25, 2.6, 0.25, 0xFFFFFF, -3.7, 1.3, z); st.box(0.25, 2.6, 0.25, 0xFFFFFF, 3.7, 1.3, z); st.box(7.65, 0.25, 0.25, 0xFFFFFF, 0, 2.6, z);
  for (const x of [-3.7, 3.7]) { st.box(0.1, 0.1, 2.0, 0xE8EEF2, x, 0.05, z + sg * 1.0); st.box(0.1, 3.3, 0.1, 0xE8EEF2, x, 1.3, z + sg * 1.0, sg * 0.66, 0, 0); }
  st.box(7.4, 0.1, 0.1, 0xE8EEF2, 0, 0.05, z + sg * 2.0); for (let i = 1; i < 8; i++) st.box(0.05, 2.4, 0.05, 0xE8EEF2, -3.7 + i * 0.925, 1.25, z + sg * 1.6, sg * 0.4, 0, 0); for (const y of [0.9, 1.8]) st.box(7.4, 0.05, 0.05, 0xE8EEF2, 0, y, z + sg * (2.0 - y * 0.42)); }
// floodlights in the four corners
const FL = [[-31, -41], [31, -41], [-31, 41], [31, 41]];
for (const [x, z] of FL) { st.cyl(0.45, 0.7, 30, 8, 0x8A8F96, x, 15, z); st.box(6.2, 3.4, 0.6, 0x5A5F66, x, 30.5, z, 0, Math.atan2(-x, -z), 0); }
// the big screen above the far stand
const SCX = 0, SCY = 19.5, SCZ = -(PL / 2 + GAP + ROWS * RD + 1.6), SCW = 24, SCH = 13.5;
st.box(SCW + 1.4, SCH + 1.4, 1.0, 0x1A1C22, SCX, SCY, SCZ - 0.6); for (const x of [-8, 8]) st.box(0.9, SCY - SCH / 2, 0.9, 0x6A6E76, x, (SCY - SCH / 2) / 2, SCZ - 0.8);
const stMesh = st.mesh(); scene.add(stMesh);
const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xFFFDF0, toneMapped: false })); // floodlight faces
const glows = []; for (const [x, z] of FL) { const m = glow.clone(); m.scale.set(5.6, 2.9, 1); m.position.set(x - Math.sign(x) * 0.25, 30.5, z - Math.sign(z) * 0.32); m.lookAt(0, 0, 0); scene.add(m); glows.push(m); }
// the crowd: instanced bodies and heads in random shirt colours (a gap at the front of the near stand for you)
const YOU = [9.0, 0.6, step0('z') + RD / 2 - 0.2];
const crowdSeats = SEATS.filter(s => !(s[3] === 'z' && s[4] > 0 && ((Math.abs(s[0] - YOU[0]) < 2.6 && s[1] < 1) || (Math.abs(s[0] - YOU[0]) < 1.6 && s[1] < 3.2))));
const BODY_G = new GB().cyl(0.22, 0.42, 1.05, 6, 0xFFFFFF, 0, 0.525, 0).geo(), HEAD_G = new GB().ball(0.27, 0, 0xFFFFFF, 0, 0, 0).geo();
const crowdB = new THREE.InstancedMesh(BODY_G, MAT, crowdSeats.length), crowdH = new THREE.InstancedMesh(HEAD_G, MAT, crowdSeats.length);
const SHIRTS = [0xD8352E, 0xD8352E, 0x2F6FB8, 0x2F6FB8, 0xF4F0E4, 0xF2B134, 0x3B4A9A, 0x2FA39A, 0x7A4FA0, 0xE8E2D2, 0xD9664A, 0x4C9A62];
const crowdPh = []; { const m4 = new THREE.Matrix4(), c = new THREE.Color();
  crowdSeats.forEach((s, i) => { crowdPh.push(R() * 6.28); m4.makeTranslation(s[0], s[1], s[2]); crowdB.setMatrixAt(i, m4); c.setHex(SHIRTS[Math.floor(R() * SHIRTS.length)]); crowdB.setColorAt(i, c);
    m4.makeTranslation(s[0], s[1] + 1.33, s[2]); crowdH.setMatrixAt(i, m4); c.setHex(SKIN[Math.floor(R() * SKIN.length)]); crowdH.setColorAt(i, c); }); }
crowdB.castShadow = crowdH.castShadow = false; crowdB.receiveShadow = true; scene.add(crowdB, crowdH);
// trees and roofs outside, so the corners are not empty
for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, r = 78 + R() * 30; const b = new GB(); const h = 7 + R() * 5; b.cyl(0.3, 0.45, h * 0.5, 6, 0x6B4A2E, 0, h * 0.25, 0); b.ball(h * 0.32, 1, [0x3F8F57, 0x4C9A62, 0x357F4C][i % 3], 0, h * 0.68, 0); const m = b.mesh(); m.position.set(Math.cos(a) * r * 0.8, 0, Math.sin(a) * r); scene.add(m); }
// the screen (a canvas)
const scv = document.createElement('canvas'); scv.width = 1280; scv.height = 720; const sgx = scv.getContext('2d');
const stex = new THREE.CanvasTexture(scv); stex.colorSpace = THREE.SRGBColorSpace; stex.anisotropy = 4;
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCW, SCH), new THREE.MeshBasicMaterial({ map: stex, toneMapped: false })); screen.position.set(SCX, SCY, SCZ - 0.05); scene.add(screen);

// ───────────────────────── the hundred charts (odds.py, charts.js): the shown draw, its thirty twin pairs and the pair to overlay
const NW = CH.walks.length, LL = CH.L, FF = CH.F, TW = CH.twins, TOP = CH.top;
const MIN = [], MAX = []; CH.walks.forEach(w => { MIN.push(Math.min(...w)); MAX.push(Math.max(...w)); });
function chartPath(g, w, x, y, cw, chh, upto, from = 0, i = -1, scaleAll = true) {      // draws w[from..upto] in the box (x, y, cw, chh)
  const lo = scaleAll ? Math.min(...w) : Math.min(...w.slice(0, LL + 1)), hi = scaleAll ? Math.max(...w) : Math.max(...w.slice(0, LL + 1)), sp = Math.max(4, hi - lo);
  const n = w.length - 1; g.beginPath();
  for (let k = from; k <= upto; k++) { const px = x + cw * k / n, py = y + chh - chh * (w[k] - lo) / sp; if (k === from) g.moveTo(px, py); else g.lineTo(px, py); }
  return g;
}
// the grid on the pitch: 10 x 10 tiles on a 34 m square
const GS = 34, GCV = 2048, TS = GCV / 10;
const gcv = document.createElement('canvas'); gcv.width = gcv.height = GCV; const gg = gcv.getContext('2d');
const gtex = new THREE.CanvasTexture(gcv); gtex.colorSpace = THREE.SRGBColorSpace; gtex.anisotropy = 8;
const gridM = new THREE.MeshBasicMaterial({ map: gtex, transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
const grid = new THREE.Mesh(new THREE.PlaneGeometry(GS, GS).rotateX(-Math.PI / 2), gridM); grid.position.y = 0.08; grid.renderOrder = 2; scene.add(grid);
const tileXY = i => [(i % 10) * TS, Math.floor(i / 10) * TS];
const tileW = i => { const [x, y] = tileXY(i); return [-GS / 2 + (x + TS / 2) / GCV * GS, -GS / 2 + (y + TS / 2) / GCV * GS]; };   // world x, z of a tile's centre
const ORDER = []; { const r2 = rng(4950), p = []; for (let i = 0; i < NW; i++) for (let j = i + 1; j < NW; j++) p.push([i, j]); for (let k = p.length - 1; k > 0; k--) { const j = Math.floor(r2() * (k + 1)); [p[k], p[j]] = [p[j], p[k]]; } ORDER.push(...p); }
const TWORD = TW.map((p, k) => ({ i: p[0], j: p[1], c: p[2], same: p[3], t: 0 }));
{ const r2 = rng(30); TWORD.sort(() => r2() - 0.5); TWORD.forEach((p, k) => { p.t = T.tw0 + k * (T.tw1 - T.tw0) / TWORD.length; }); }
const twinOf = new Set(); TW.forEach(p => { twinOf.add(p[0]); twinOf.add(p[1]); });
function drawGrid(t) {
  const g = gg; g.clearRect(0, 0, GCV, GCV);
  g.fillStyle = 'rgba(9,12,30,0.94)'; rr(g, 4, 4, GCV - 8, GCV - 8, 40); g.fill();
  const drawU = t < T.hundred8 ? 1 : seg(t, T.draw0, T.draw1), erase = win(t, T.hundred8 - 0.1, T.draw0, 0.25, 0.05);
  const extU = seg(t, T.ext0, T.ext1), colU = seg(t, T.col0, T.col1);
  const lit = new Set(); TWORD.forEach(p => { if (t >= p.t && t < T.gridOut1) { lit.add(p.i); lit.add(p.j); } });
  const pop = i => { const d = Math.hypot(i % 10 - 4.5, Math.floor(i / 10) - 4.5) / 6.4; return back(seg(t, T.grid0 + d * (T.grid1 - T.grid0 - 0.3), T.grid0 + d * (T.grid1 - T.grid0 - 0.3) + 0.3)); };
  const lift = new Set(t >= T.twin && t < T.b8 + 0.6 ? TOP : []);
  for (let i = 0; i < NW; i++) {
    const s = pop(i); if (s <= 0.01) continue;
    const [x, y] = tileXY(i), cx = x + TS / 2, cy = y + TS / 2, w = (TS - 16) * Math.min(1, s), h = (TS - 16) * Math.min(1, s);
    g.save(); g.translate(cx, cy); g.scale(s, s); g.translate(-cx, -cy);
    g.fillStyle = lift.has(i) ? 'rgba(40,44,70,0.9)' : '#141A3A'; rr(g, x + 8, y + 8, TS - 16, TS - 16, 18); g.fill();
    if (lit.has(i)) { g.lineWidth = 7; g.strokeStyle = '#F7A600'; rr(g, x + 8, y + 8, TS - 16, TS - 16, 18); g.stroke(); }
    if (!lift.has(i)) {
      const cx0 = x + 22, cw = TS - 44, cy0 = y + 46, ch = TS - 92, w0 = CH.walks[i], upto = Math.round(LL * drawU * (1 - erase));
      if (extU > 0) { g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 3; g.setLineDash([8, 8]); g.beginPath(); g.moveTo(cx0 + cw * LL / (LL + FF), y + 30); g.lineTo(cx0 + cw * LL / (LL + FF), y + TS - 30); g.stroke(); g.setLineDash([]); }
      if (upto > 0) { chartPath(g, w0, cx0, cy0, cw, ch, upto); g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = lit.has(i) ? '#FFC84A' : '#E8ECF6'; g.stroke(); }
      if (extU > 0) { const up2 = LL + Math.round(FF * extU); chartPath(g, w0, cx0, cy0, cw, ch, up2, LL); g.lineWidth = 6; const upN = w0[LL + FF] > w0[LL]; g.strokeStyle = lit.has(i) ? '#FFFFFF' : 'rgba(232,236,246,.4)'; g.stroke(); }
    }
    g.restore();
  }
  // the 4,950 threads between every pair of charts
  const nTh = Math.round(ORDER.length * eo(seg(t, T.th0, T.th1))), thO = 1 - 0.75 * seg(t, T.rehook - 0.1, T.rehook + 0.4) - 0.25 * seg(t, T.tw0 - 0.2, T.tw0 + 0.3);
  if (nTh > 0 && thO > 0.02) { g.lineWidth = 3; g.strokeStyle = `rgba(255,190,70,${(0.2 * thO).toFixed(3)})`; g.beginPath();
    for (let k = 0; k < nTh; k++) { const [i, j] = ORDER[k], a = tileXY(i), b = tileXY(j); g.moveTo(a[0] + TS / 2, a[1] + TS / 2); g.lineTo(b[0] + TS / 2, b[1] + TS / 2); } g.stroke(); }
  // the thirty twin pairs, then what came next (green: the same way, red: the other way)
  for (const p of TWORD) { if (t < p.t || t >= T.gridOut1) continue; const a = tileXY(p.i), b = tileXY(p.j), u = eo(seg(t, p.t, p.t + 0.25));
    const ax = a[0] + TS / 2, ay = a[1] + TS / 2, bx = lerp(ax, b[0] + TS / 2, u), by = lerp(ay, b[1] + TS / 2, u);
    g.lineCap = 'round'; g.lineWidth = 10; g.strokeStyle = colU > 0 ? (p.same ? `rgba(59,224,142,${0.35 + 0.65 * colU})` : `rgba(255,90,78,${0.35 + 0.65 * colU})`) : '#F7A600';
    g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); }
  gtex.needsUpdate = true;
}
// the two twin charts lift off the pitch as panels (the rehook), then sit back down
function panelTex(w, col) { const cv = document.createElement('canvas'); cv.width = 640; cv.height = 420; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return { cv, tx, w, col }; }
const PA = panelTex(CH.walks[TOP[0]], '#FFC84A'), PB = panelTex(CH.walks[TOP[1]], '#FFFFFF');
function drawPanel(p, both, t) {
  const g = p.cv.getContext('2d'), w = 640, h = 420; g.clearRect(0, 0, w, h);
  g.fillStyle = 'rgba(12,16,40,0.96)'; rr(g, 6, 6, w - 12, h - 12, 34); g.fill(); g.lineWidth = 8; g.strokeStyle = '#F7A600'; rr(g, 6, 6, w - 12, h - 12, 34); g.stroke();
  const draw = (wk, col, lw) => { const lo = Math.min(...wk.slice(0, LL + 1)), hi = Math.max(...wk.slice(0, LL + 1)), sp = Math.max(4, hi - lo); g.beginPath();
    for (let k = 0; k <= LL; k++) { const px = 50 + (w - 100) * k / LL, py = 70 + (h - 140) - (h - 140) * (wk[k] - lo) / sp; if (!k) g.moveTo(px, py); else g.lineTo(px, py); } g.lineWidth = lw; g.lineJoin = 'round'; g.strokeStyle = col; g.stroke(); };
  if (both) { draw(PB.w, 'rgba(255,255,255,.95)', 10); draw(PA.w, '#FFC84A', 10); } else draw(p.w, p.col, 12);
  g.fillStyle = 'rgba(255,225,160,.85)'; g.font = "700 30px Inter"; g.textAlign = 'center'; g.fillText(both ? 'TWO CHARTS · 60 DAYS' : '60 DAYS', w / 2, 46);
  p.tx.needsUpdate = true;
}
const PANEL_AT = new THREE.Vector3();
const panA = new THREE.Mesh(new THREE.PlaneGeometry(8, 5.25), new THREE.MeshBasicMaterial({ map: PA.tx, transparent: true, toneMapped: false, depthTest: false })), panB = new THREE.Mesh(new THREE.PlaneGeometry(8, 5.25), new THREE.MeshBasicMaterial({ map: PB.tx, transparent: true, toneMapped: false, depthTest: false }));
panA.renderOrder = panB.renderOrder = 8; scene.add(panA, panB);
// the coin that draws the charts: heads up, tails down
function faceTex(txt, bg, fg) { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'); g.fillStyle = bg; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 106, 0, 7); g.stroke(); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = "800 120px JBM"; g.fillText(txt, 128, 136); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return { cv, tx, txt, bg, fg }; }
const FH = faceTex('H', '#E6A23A', '#3A2200'), FT = faceTex('T', '#B8BEC8', '#2A2E38');
const bigCoin = new THREE.Group(); scene.add(bigCoin);
{ const rim = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 0.6, 36), new THREE.MeshLambertMaterial({ color: 0xC98A2E, emissive: 0x5A3A0A, emissiveIntensity: 0.35 })); bigCoin.add(rim);
  for (const [s, f] of [[1, FH], [-1, FT]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(3.55, 36), new THREE.MeshLambertMaterial({ map: f.tx, emissive: 0x302008, emissiveIntensity: 0.25 })); m.rotation.x = -s * Math.PI / 2; m.position.y = s * 0.31; bigCoin.add(m); } }

// ───────────────────────── people: 22 players, the referee, you in the front row of the near stand
const PS = 1.55;                                                              // players a little larger than life, so they read from the stand
const RED = 0xD8352E, BLUE = 0x2F6FB8, HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0xC98A3C];
const FORM = [[0, 25], [-12, 17], [-4, 18], [4, 18], [12, 17], [-12, 6], [-4, 7], [4, 6], [12, 6], [-5, -3], [5, -2]];     // a 4-4-2 for the team that defends +z
const PEOPLE = [];
FORM.forEach(([x, z], k) => PEOPLE.push({ team: 0, ax: x, az: z, gk: k === 0, m: person({ robe: k === 0 ? 0x2E8B57 : RED, skin: SKIN[(k * 3) % 5], short: HAIR[k % 5], s: PS }) }));
FORM.forEach(([x, z], k) => PEOPLE.push({ team: 1, ax: -x * 0.95 + 1, az: -z, gk: k === 0, m: person({ robe: k === 0 ? 0x7A4FA0 : BLUE, skin: SKIN[(k * 2 + 1) % 5], short: HAIR[(k + 2) % 5], s: PS }) }));
PEOPLE.push({ team: 2, ax: 3, az: 2, gk: false, m: person({ robe: 0x1C1C22, skin: SKIN[2], short: HAIR[2], shirt: 0xF2D23A, s: PS }) });    // the referee
PEOPLE.forEach(p => { scene.add(p.m); p.ph = R() * 6.28; p.f1 = 0.5 + R() * 0.5; p.f2 = 0.4 + R() * 0.5; });
const BD = [PEOPLE[7], PEOPLE[11 + 6]];                                       // the two who share a birthday: red No. 7 (a midfielder) and blue No. 4
const hatG = (() => { const b = new GB(); b.cone(0.26, 0.62, 10, 0xF7A600, 0, 0.31, 0); b.cyl(0.27, 0.27, 0.06, 10, 0xD8352E, 0, 0.08, 0); b.ball(0.08, 0, 0xFFFFFF, 0, 0.64, 0); return b.geo(); })();
const hats = BD.map(() => { const m = new THREE.Mesh(hatG, MAT); m.castShadow = true; scene.add(m); return m; });
const CONF = []; { const r2 = rng(14); const cm = [0xF7A600, 0xD8352E, 0x2F6FB8, 0x3BE08E, 0xFFFFFF].map(c => new THREE.MeshBasicMaterial({ color: c, toneMapped: false }));
  for (const k of [0, 1]) for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.18), cm[i % 5]); scene.add(m); CONF.push({ m, k, vx: (r2() - 0.5) * 7, vy: 4 + r2() * 5, vz: (r2() - 0.5) * 7, r: r2() * 6 }); } }
// the ball: a smooth path around the pitch while the game is on
const ballM = (() => { const b = new GB(); b.ball(0.42, 1, 0xFFFFFF, 0, 0, 0); for (let i = 0; i < 5; i++) b.ball(0.13, 0, 0x1C1C22, Math.cos(i * 1.26) * 0.36, Math.sin(i * 2.1) * 0.2, Math.sin(i * 1.26) * 0.36); const m = b.mesh(); scene.add(m); return m; })();
const push = tt => 9 * (1 - sm(0, 6.5, tt));                                  // at kick-off of the video blue is attacking the near goal; the play drifts back to the middle
function ballAt(tt) { return [lerp(-13, 13, 0.5 + 0.5 * Math.sin(0.55 * tt + 0.4)) * 0.85 + 2.2 * Math.sin(1.7 * tt), 0.42 + Math.abs(Math.sin(2.6 * tt)) * 0.9, Math.min(25, 9 * Math.sin(0.33 * tt + 0.9) + 3 * Math.sin(1.1 * tt + 2) - 2 + push(tt))]; }
const tStop = t => t < T.whistle ? t : T.whistle + 0.45 * eo(seg(t, T.whistle, T.whistle + 0.9));   // the game slows to a stop after the whistle
function personAt(p, t) { return personAtTT(p, tStop(t)); }
function personAtTT(p, tt) {
  const bl = ballAt(tt), k = p.gk ? 0.12 : p.team === 2 ? 0.7 : 0.42;
  const pz = p.gk ? (p.team === 0 ? 0.25 : 0.9) * push(tt) : push(tt), az0 = p.az + pz;
  const x = p.ax + (bl[0] - p.ax) * k * 0.6 + 1.6 * Math.sin(tt * p.f1 + p.ph), z = az0 + (bl[2] - az0) * k * 0.5 + 1.4 * Math.sin(tt * p.f2 + p.ph * 1.3);
  return [Math.max(X0 + 1, Math.min(-X0 - 1, x)), Math.max(Z0 + 1, Math.min(-Z0 - 1, z))];
}
const ang = (dx, dz) => Math.atan2(-dz, dx);                                  // rotation.y that faces a model (facing +x) along (dx, dz)
// you: amber, at the front of the near stand
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.16 });
const youG = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5, s: 1.3 }); youG.material = YOU_MAT; youG.position.set(...YOU); youG.rotation.y = ang(0, -1); youG.castShadow = true; scene.add(youG);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.75, 1.0, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); youRing.position.set(YOU[0], YOU[1] + 0.07, YOU[2]); scene.add(youRing);

// ───────────────────────── the 253 threads between the 23 people (they grow after the whistle), and the one pair that matches
const PAIRS = []; for (let i = 0; i < PEOPLE.length; i++) for (let j = i + 1; j < PEOPLE.length; j++) PAIRS.push([i, j]);
{ const r2 = rng(253); for (let k = PAIRS.length - 1; k > 0; k--) { const j = Math.floor(r2() * (k + 1)); [PAIRS[k], PAIRS[j]] = [PAIRS[j], PAIRS[k]]; } }
const THREAD_Y = 2.0 * PS * 0.82;
const thM = new THREE.MeshBasicMaterial({ color: 0xFFB020, transparent: true, opacity: 0.85, toneMapped: false, depthWrite: false });
const thG = new THREE.CylinderGeometry(0.12, 0.12, 1, 5, 1, true).translate(0, 0.5, 0);
const threads = new THREE.InstancedMesh(thG, thM, PAIRS.length); threads.frustumCulled = false; threads.renderOrder = 3; scene.add(threads);
const bdIdx = [PEOPLE.indexOf(BD[0]), PEOPLE.indexOf(BD[1])];
const matchTh = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1, 8, 1, true).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: 0xFFF2C0, toneMapped: false, transparent: true, depthWrite: false })); matchTh.renderOrder = 4; scene.add(matchTh);
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _d = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0), _q = new THREE.Quaternion(), _m4 = new THREE.Matrix4(), _s = new THREE.Vector3();

// ───────────────────────── camera path (spherical keys around a target; dn puts the subject below the middle of the frame, under the captions)
function K(t, pos, tg, dn = 0, mv = 0) { const dx = pos[0] - tg[0], dy = pos[1] - tg[1], dz = pos[2] - tg[2], d = Math.hypot(dx, dy, dz);
  return { t, tg, d, az: Math.atan2(dx, dz) * 180 / Math.PI, el: Math.asin(dy / d) * 180 / Math.PI, dn, mv }; }
const BDMID = () => { const a = personAt(BD[0], T.bday1), b = personAt(BD[1], T.bday1); return [(a[0] + b[0]) / 2, 1.8, (a[1] + b[1]) / 2]; };
const BM = BDMID(), BMF = (() => { const tf = T.whistle + 2, a = personAt(BD[0], tf), b = personAt(BD[1], tf); return [(a[0] + b[0]) / 2, 1.8, (a[1] + b[1]) / 2]; })();
const YC = [YOU[0], YOU[1] + 1.6, YOU[2]];
const CAM = [
  K(0, [11.2, 19.5, 56.5], YC, 8.6),                                                                       // frame 0: you at the front of the near stand, the pitch and the game beyond
  K(1.35, [10.4, 18.0, 52.5], [YC[0] - 0.3, YC[1], YC[2] - 3.0], 7.0, 1),
  K(T.probably, [10.5, 15.5, 38], [BM[0], 1.6, BM[2]], 4, 1),                                             // the two with birthday hats
  K(T.bday1 + 0.3, [9.0, 12.5, 26.5], [BM[0], 1.6, BM[2]], 4.5),
  { t: T.chart2, tg: [SCX, SCY - 1, SCZ], d: 82, az: 3, el: 8, dn: 3, mv: 3 },                           // the turn: up to the big screen
  { t: T.pump + 0.2, tg: [SCX, SCY - 0.5, SCZ], d: 76, az: 2, el: 7, dn: 3 },
  { t: T.how + 0.75, tg: [0, 0, 0], d: 92, az: 2, el: 54, dn: 3, mv: 1 },                                // the whistle: up over the pitch
  { t: T.t23 + 0.5, tg: [0, 0, 0.5], d: 128, az: 0, el: 64, dn: 1.5 },                                   // 23 people, 253 pairs
  { t: T.b5 + 0.2, tg: [0, 0, 0.5], d: 124, az: 3, el: 65, dn: 1.5 },
  { t: T.not5 + 0.4, tg: [0, 0, 0.5], d: 120, az: 2, el: 67, dn: 1.5 },
  { t: T.hundred6 + 0.6, tg: [0, 0, 0.5], d: 112, az: 0, el: 72, dn: 1.8, mv: 1 },                         // the pitch becomes a hundred charts
  { t: T.rehook, tg: [0, 0, 0.5], d: 110, az: 0, el: 72, dn: 1.8 },
  { t: T.b8 + 0.6, tg: [0, 0, 0.5], d: 110, az: 0, el: 73, dn: 1.8 },
  { t: T.b9 + 0.2, tg: [0, 0, 0.2], d: 108, az: 0, el: 74, dn: 1.8 },
  { t: T.b11, tg: [0, 0, 0.2], d: 107, az: 0, el: 74, dn: 1.8 },
  { t: T.luck + 0.2, tg: [BMF[0], 1.6, BMF[2] + 1], d: 36, az: 8, el: 30, dn: 5, mv: 1 },                   // back on the grass: the two birthday players, luck
  { t: T.shape, tg: [SCX, SCY - 1, SCZ], d: 82, az: 2, el: 8, dn: 3, mv: 1 },                           // the screen: two charts, a signal?
  { t: T.signal11 + 0.4, tg: [SCX, SCY - 1, SCZ], d: 77, az: 1, el: 7, dn: 3 },
  K(T.maybe1 + 1.0, [9.4, 15.0, 51.5], YC, 8.0, 1),                                                       // back to you in the stand
  K(DUR + 0.4, [10.4, 16.6, 54.5], YC, 8.4),
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const ld = lerp(Math.log(a.d), Math.log(b.d), u), d = Math.exp(ld), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.008 * d, Math.sin(t * 1.3 + 1) * 0.006 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 2.0), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── the big screen
function drawScreen(state, t) {
  const g = sgx, w = scv.width, h = scv.height;
  g.fillStyle = '#0E1424'; g.fillRect(0, 0, w, h);
  if (state === 'match') {                                                    // the game, live (a plain pitch from above: no badges, no channel)
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#3E9A4A' : '#47A853'; g.fillRect(i * w / 8, 0, w / 8 + 1, h); }
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 6; g.strokeRect(40, 40, w - 80, h - 80); g.beginPath(); g.moveTo(w / 2, 40); g.lineTo(w / 2, h - 40); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, 90, 0, 7); g.stroke();
    for (const p of PEOPLE) { const q = personAt(p, t); g.fillStyle = p.team === 0 ? '#D8352E' : p.team === 1 ? '#2F6FB8' : '#1C1C22'; g.beginPath(); g.arc(w / 2 + q[1] / PL * (w - 80), h / 2 + q[0] / PW * (h - 80), 15, 0, 7); g.fill(); }
    const b = ballAt(t); g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2 + b[2] / PL * (w - 80), h / 2 + b[0] / PW * (h - 80), 11, 0, 7); g.fill();
    g.fillStyle = 'rgba(10,14,26,.8)'; rr(g, 52, 52, 300, 74, 14); g.fill(); g.fillStyle = '#fff'; g.font = "800 46px JBM"; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText("1 - 1  67'", 72, 90);
  } else if (state === 'bday') {
    g.fillStyle = '#16204A'; g.fillRect(0, 0, w, h);
    const r2 = rng(Math.floor(t * 8)); for (let i = 0; i < 70; i++) { g.fillStyle = ['#F7A600', '#D8352E', '#2F6FB8', '#3BE08E', '#FFFFFF'][i % 5]; g.fillRect(r2() * w, r2() * h, 14, 8); }
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#FFD27A'; g.font = "800 50px Inter"; g.fillText('HAPPY BIRTHDAY', w / 2, 200);
    g.fillStyle = '#FFFFFF'; g.font = "900 150px Fraunces"; g.fillText('No. 7  &  No. 4', w / 2, 400);
    g.fillStyle = '#F7A600'; g.font = "800 64px JBM"; g.fillText('both born 14 March', w / 2, 540);
  } else {                                                                    // two charts: this one, and the one before the last pump (state twins), or both on one chart (state signal)
    const wa = CH.walks[TOP[0]], wb = CH.walks[TOP[1]];
    const line = (wk, x, y, cw, chh, col, lw, tail) => { const pts = wk.slice(0, LL + 1), lo = Math.min(...pts), hi = Math.max(...pts), sp = Math.max(4, hi - lo), fx = tail ? 0.7 : 1;
      const X = k => x + cw * fx * k / LL, Y = v => y + chh - chh * (v - lo) / sp;
      g.beginPath(); pts.forEach((v, k) => { if (!k) g.moveTo(X(k), Y(v)); else g.lineTo(X(k), Y(v)); }); g.lineWidth = lw; g.lineJoin = 'round'; g.strokeStyle = col; g.stroke();
      if (tail === 'pump') { const nk = Math.round(18 * pumpU); if (nk > 0) { g.save(); g.beginPath(); g.rect(x - 20, y - 60, cw + 40, chh + 120); g.clip(); g.beginPath(); g.moveTo(X(LL), Y(pts[LL]));
        for (let k = 1; k <= nk; k++) g.lineTo(X(LL) + cw * 0.3 * k / 18, Y(pts[LL]) - chh * (0.03 * k + 0.0045 * k * k)); g.strokeStyle = '#3BE08E'; g.lineWidth = lw + 2; g.stroke(); g.restore(); } }
      if (tail === 'q') { g.setLineDash([14, 12]); g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(X(LL) + 10, y - 20); g.lineTo(X(LL) + 10, y + chh + 20); g.stroke(); g.setLineDash([]);
        g.save(); g.translate(X(LL) + cw * 0.17, y + chh * 0.5); const qs = 1 + 0.35 * qU; g.scale(qs, qs); g.fillStyle = '#FFD27A'; g.font = "900 120px Fraunces"; g.textAlign = 'center'; g.fillText('?', 0, 40); g.restore(); } };
    const pumpU = eo(seg(t, T.pump - 0.12, T.pump + 0.45)), qU = win(t, T.pump + 0.2, T.pump + 0.75, 0.15, 0.3);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    if (state === 'twins') {
      for (const [k, title] of [[0, 'THIS CHART'], [1, 'BEFORE THE LAST PUMP']]) { const x0 = 40 + k * 620; g.fillStyle = 'rgba(255,255,255,.06)'; rr(g, x0, 40, 580, 640, 30); g.fill(); g.fillStyle = k ? '#FFFFFF' : '#FFD27A'; g.font = "800 38px Inter"; g.fillText(title, x0 + 290, 110);
        line(k ? wb : wa, x0 + 40, 200, 500, 380, k ? '#FFFFFF' : '#FFC84A', 12, k ? 'pump' : 'q'); }
      g.fillStyle = '#F7A600'; g.font = "900 90px Fraunces"; g.fillText('=', w / 2, 420);
    } else {
      g.fillStyle = 'rgba(255,255,255,.06)'; rr(g, 60, 40, w - 120, h - 80, 30); g.fill();
      line(wb, 140, 170, w - 280, 420, 'rgba(255,255,255,.9)', 12, null); line(wa, 140, 170, w - 280, 420, '#FFC84A', 12, null);
      g.fillStyle = '#FFD27A'; g.font = "800 42px Inter"; g.fillText('TWO CHARTS, ONE SHAPE', w / 2, 120);
    }
  }
  stex.needsUpdate = true;
}
const scrState = t => t < T.beat2 ? 'match' : t < T.turn + 0.1 ? 'bday' : t < T.b11 ? 'twins' : 'signal';

// ───────────────────────── overlay (captions, labels, counters)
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
  c.ws.forEach((w, i) => { const nx = c.ws[i + 1]; const st2 = cover ? 'cur' : t < w.s - 0.05 ? 'fut' : (nx && t >= nx.s - 0.05) ? 'said' : 'cur'; const cl = 'w' + (w.kw ? ' kw' : '') + (st2 === 'cur' ? '' : ' ' + st2); if (spans[i].className !== cl) spans[i].className = cl; });
}
const mark = l => l.replace(/\*([^*]+)\*/g, '<em>$1</em>');
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
.cnt{text-align:center;padding:18px 34px 20px;background:rgba(8,10,26,.86);border:2.5px solid rgba(255,225,160,.65);border-radius:30px;box-shadow:0 16px 46px rgba(5,7,20,.5);}
.cnt .v{font:800 96px/1 'JBM',monospace;letter-spacing:-3px;color:#FFC84A;}
.cnt .l{margin-top:10px;font:700 26px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#fff;}
.wc{width:900px;box-sizing:border-box;padding:26px 0 28px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:30px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.wc .t{font:700 22px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#FFD27A;}
.wc .r{margin-top:18px;font:800 70px/1 'JBM',monospace;letter-spacing:-2px;color:#fff;white-space:nowrap;}
.wc .r b{color:#FFC84A;}
.wc .s{margin-top:20px;padding-top:18px;border-top:2px solid rgba(255,225,160,.25);font:700 30px/1.25 'Figtree',sans-serif;color:#fff;white-space:nowrap;}
.wc .s b{font:800 34px/1 'JBM',monospace;color:#FFC84A;}
.wc .src{margin-top:10px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.06em;color:rgba(255,255,255,.6);}
.dt{font:800 30px/1 'JBM',monospace;color:#1C1300;background:#FFFDF5;border:3px solid #F7A600;padding:9px 16px 10px;border-radius:14px;box-shadow:0 8px 24px rgba(5,7,20,.45);}
.nx{display:flex;gap:22px;}
.nx div{padding:16px 26px 18px;border-radius:24px;text-align:center;box-shadow:0 14px 40px rgba(5,7,20,.5);}
.nx .g{background:#103A2A;border:3px solid #3BE08E;} .nx .r{background:#3A1418;border:3px solid #FF5A4E;}
.nx b{display:block;font:800 76px/1 'JBM',monospace;color:#fff;} .nx span{display:block;margin-top:8px;font:700 22px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#fff;}
` }));
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', 'same thing · your charts');
const youTag = mk('tag am', 'you');
const bdTags = [mk('dt', 'No. 7 · 14 MAR'), mk('dt', 'No. 4 · 14 MAR')];
const cnt = mk('cnt', '<div class="v">253</div><div class="l">pairs</div>'), cntV = cnt.querySelector('.v'), cntL = cnt.querySelector('.l');
const pplTag = mk('tag am', '<b>23</b>people');
const wc = mk('wc', '<div class="t">a shared birthday, 23 people</div><div class="r">253 pairs → <b>50.7%</b></div><div class="s">2014 World Cup: <b>16</b> of <b>32</b> squads of 23 had one</div><div class="src">BBC More or Less · AFP · 16 Jun 2014</div>');
const wcS = wc.querySelector('.s'), wcSrc = wc.querySelector('.src');
const twinTag = mk('tag am', 'twins?');
const coinTag = mk('tag', 'heads: <b>up</b> · tails: <b>down</b>');
const nx = mk('nx', '<div class="g"><b>15</b><span>same way</span></div><div class="r"><b>15</b><span>other way</span></div>');
const luckTag = mk('tag', 'luck'), sigTag = mk('tag am', 'a signal?');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = '23 people, 253 pairs: a shared birthday 50.7% of the time (365 equal days). 2014 World Cup: BBC, AFP.\nCharts: 100 coin-flip walks; alike = correlation over 0.9 across 60 days. Our sums. Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setHTML = (e, s) => { if (e.__h !== s) { e.innerHTML = s; e.__h = s; } };
const fmt = n => n.toLocaleString('en-US');

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.4, 0.01, 0.3), 1);
  { const p = proj(YOU[0], YOU[1] + 2.9, YOU[2]); putW(youTag, p, inF(p) ? Math.max(win(t, -1, T.probably + 0.1, 0.01, 0.25), win(t, T.maybe1 + 0.6, DUR + 1, 0.3, 0.2)) : 0, 1); }
  BD.forEach((b, k) => { const q = personAt(b, t), p = proj(q[0], 3.9, q[1]); putW(bdTags[k], p, inF(p) ? Math.max(win(t, T.beat2 + 0.15 + k * 0.12, T.turn + 0.1, 0.15, 0.2), win(t, T.match, T.b6, 0.15, 0.2), win(t, T.bday11 - 0.1, T.shape - 0.1, 0.15, 0.2)) : 0, pop(t, T.beat2 + 0.15 + k * 0.12), YMIN, 1500); });
  put(chipA, W / 2, 472, win(t, T.crypto, T.how - 0.05, 0.2, 0.2), pop(t, T.crypto));
  // chips: one line that says where we are
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.how + 0.1, T.t23 - 0.05, 'the whistle: everyone stops'], [T.hundred6 + 0.05, T.rehook - 0.05, 'your watchlist · 100 coins'], [T.b10 - 0.05, T.b11 - 0.1, 'what came next · 31 days']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  // the counter: 23 people -> 253 pairs; later 100 coins -> 4,950 pairs
  { const ph = t < T.hundred6 - 0.05 ? 0 : t < T.b9 - 0.2 ? 1 : 2; let o, sc;
    if (ph === 0) { setTxt(cntV, String(Math.round(PAIRS.length * seg(t, T.web0, T.web1)))); setTxt(cntL, 'pairs'); o = win(t, T.web0 + 0.1, T.match - 0.1, 0.2, 0.25); sc = pop(t, T.web0 + 0.1) * (1 + 0.1 * win(t, T.n253, T.n253 + 0.35, 0.05, 0.25)); }
    else if (ph === 1) { setTxt(cntV, fmt(Math.round(ORDER.length * eo(seg(t, T.th0, T.th1))))); setTxt(cntL, 'pairs of charts'); o = win(t, T.make6 - 0.1, T.rehook - 0.05, 0.2, 0.25); sc = pop(t, T.make6 - 0.1) * (1 + 0.1 * win(t, T.thousand, T.thousand + 0.35, 0.05, 0.25)); }
    else { setTxt(cntV, String(TWORD.filter(p => t >= p.t).length)); setTxt(cntL, t >= T.n90 ? 'pairs over 90% alike' : 'twin pairs'); o = win(t, T.tw0 - 0.05, T.b10 - 0.05, 0.2, 0.25); sc = pop(t, T.tw0 - 0.05) * (1 + 0.1 * win(t, T.n90, T.n90 + 0.35, 0.05, 0.25)); }
    put(cnt, W / 2, 640, o, sc); }
  put(pplTag, W / 2, 1480, win(t, T.t23, T.make4 + 0.2, 0.15, 0.25), pop(t, T.t23));
  // 50.7% and the World Cup
  { const o = win(t, T.match - 0.05, T.hundred6 - 0.1, 0.22, 0.25); wcS.style.opacity = seg(t, T.not5 - 0.1, T.not5 + 0.2).toFixed(2); wcSrc.style.opacity = wcS.style.opacity; put(wc, W / 2, 620, o, pop(t, T.match - 0.05)); }
  // the rehook: twins?
  { put(twinTag, W / 2, 628, win(t, T.feels, T.b8 + 0.1, 0.15, 0.2), pop(t, T.feels)); setHTML(twinTag, t >= T.signal7 ? `<b>${Math.round(CH.topc * 100)}%</b>alike · a signal?` : 'twins?'); }
  // the coin
  { const p = proj(0, 30, 0); putW(coinTag, p, win(t, T.drew, T.n30 - 0.1, 0.15, 0.2), pop(t, T.drew)); }
  // 30 pairs, over 90% alike; then 15 and 15
  put(nx, W / 2, 660, win(t, T.same10 - 0.05, T.b11 + 0.3, 0.2, 0.25), pop(t, T.same10 - 0.05) * (1 + 0.08 * win(t, T.half, T.half + 0.35, 0.05, 0.25)));
  // the ending: luck, a signal?
  { const q = personAt(BD[0], t), q2 = personAt(BD[1], t), p = proj((q[0] + q2[0]) / 2, 5.2, (q[1] + q2[1]) / 2); putW(luckTag, p, inF(p) ? win(t, T.luck - 0.05, T.shape - 0.2, 0.15, 0.2) : 0, pop(t, T.luck - 0.05)); }
  { const p = proj(SCX, SCY + SCH / 2 + 2.5, SCZ); putW(sigTag, p, inF(p) ? win(t, T.signal11 - 0.05, T.maybe1 + 0.2, 0.15, 0.25) : 0, pop(t, T.signal11 - 0.05)); }
  // the last card
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 905, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
const _e = new THREE.Euler(), _p = new THREE.Vector3();
let scrLast = '', gridOn = false;
function renderAt(t) {
  const s = skyAt(t);
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  // the screen
  { const st2 = scrState(t); if (st2 === 'match' || st2 === 'bday' || st2 !== scrLast || (st2 === 'twins' && t > T.pump - 0.2 && t < T.pump + 1.1)) { drawScreen(st2, t); scrLast = st2; } }
  // the players: running while the game is on, still after the whistle; gone while the pitch is a watchlist
  const tt = tStop(t), moving = 1 - seg(t, T.whistle, T.whistle + 0.9);
  const outU = seg(t, T.grid0 - 0.1, T.grid0 + 0.5), backU = seg(t, T.gridOut0, T.gridOut1);
  PEOPLE.forEach((p, i) => {
    const q = personAt(p, t), tr = Math.min(t, T.whistle - 0.05), r0 = personAtTT(p, tr), r1 = personAtTT(p, tr + 0.06), dx = r1[0] - r0[0], dz = r1[1] - r0[1], sp = Math.hypot(dx, dz) / 0.06 * moving;
    const vis = t < T.gridOut0 ? 1 - back(Math.min(1, outU * 1.2 - (i % 5) * 0.03)) * (outU > 0 ? 1 : 0) : back(backU);
    const sc = Math.max(0.001, Math.min(1, t < T.grid0 - 0.1 ? 1 : vis));
    p.m.visible = sc > 0.01; p.m.scale.setScalar(PS * sc);
    p.m.position.set(q[0], Math.abs(Math.sin(t * 9 + p.ph)) * 0.18 * Math.min(1, sp / 3) * moving, q[1]);
    p.m.rotation.set(0, ang(dx, dz), -0.12 * Math.min(1, sp / 5));
  });
  // birthday hats and confetti
  BD.forEach((b, k) => { const q = personAt(b, t), u = back(seg(t, T.beat2 + k * 0.12, T.beat2 + k * 0.12 + 0.3)), sc = b.m.scale.x / PS;
    hats[k].visible = u > 0.01 && sc > 0.05; hats[k].position.set(q[0] - 0.05, b.m.position.y + 1.78 * PS * sc, q[1]); hats[k].scale.setScalar(Math.max(0.01, u) * PS * sc); hats[k].rotation.set(0, 0, -0.18); });
  CONF.forEach(c => { const t0 = T.beat2 + c.k * 0.12, tt2 = t - t0; c.m.visible = tt2 > 0 && tt2 < 2.2; if (!c.m.visible) return; const q = personAt(BD[c.k], t0);
    c.m.position.set(q[0] + c.vx * tt2 * 0.5, Math.max(0.05, 3.6 + c.vy * tt2 - 4.9 * tt2 * tt2), q[1] + c.vz * tt2 * 0.5); c.m.rotation.set(c.r + tt2 * 8, c.r, tt2 * 6); });
  // the ball
  { const b = ballAt(tt); ballM.position.set(b[0], b[1] * moving + 0.42 * (1 - moving), b[2]); ballM.rotation.set(tt * 6, tt * 3, 0); ballM.visible = t < T.grid0 || t > T.gridOut0; }
  // the crowd sways; you bounce a little
  { const m4 = _m4; crowdSeats.forEach((s2, i) => { const ph = crowdPh[i], h = Math.max(0, Math.sin(t * 2.4 + ph)) * 0.12 * (1 - 0.6 * seg(t, T.whistle, T.whistle + 1)); m4.makeTranslation(s2[0], s2[1] + h, s2[2]); crowdB.setMatrixAt(i, m4); m4.makeTranslation(s2[0], s2[1] + 1.33 + h, s2[2]); crowdH.setMatrixAt(i, m4); });
    crowdB.instanceMatrix.needsUpdate = true; crowdH.instanceMatrix.needsUpdate = true; }
  youG.position.y = YOU[1] + Math.max(0, Math.sin(t * 2.6)) * 0.1; youRing.scale.setScalar(1 + 0.06 * Math.sin(t * 5));
  // the 253 threads, the one that matches
  { const g0 = T.web0, g1 = T.web1, fade = 1 - seg(t, T.grid0 - 0.2, T.grid0 + 0.4), dim = 1 - 0.65 * win(t, T.match - 0.05, T.hundred6, 0.25, 0.2);
    let any = false;
    PAIRS.forEach(([i, j], k) => { const tk = g0 + (k / PAIRS.length) * (g1 - g0 - 0.25), u = eo(seg(t, tk, tk + 0.25)) * fade;
      if (u <= 0.001) { threads.setMatrixAt(k, _m4.makeScale(0, 0, 0)); return; } any = true;
      const a = PEOPLE[i].m.position, b = PEOPLE[j].m.position; _a.set(a.x, THREAD_Y, a.z); _b.set(b.x, THREAD_Y, b.z); _d.subVectors(_b, _a); const L = _d.length();
      _q.setFromUnitVectors(_up, _d.normalize()); _s.set(1, L * u, 1); threads.setMatrixAt(k, _m4.compose(_a, _q, _s)); });
    threads.visible = any; threads.instanceMatrix.needsUpdate = true; thM.opacity = 0.8 * dim;
    const mo = win(t, T.match - 0.05, T.hundred6, 0.2, 0.25) * fade; matchTh.visible = mo > 0.01;
    if (matchTh.visible) { const a = BD[0].m.position, b = BD[1].m.position; _a.set(a.x, THREAD_Y, a.z); _b.set(b.x, THREAD_Y, b.z); _d.subVectors(_b, _a); const L = _d.length(); _q.setFromUnitVectors(_up, _d.normalize());
      matchTh.position.copy(_a); matchTh.quaternion.copy(_q); matchTh.scale.set(1 + 0.35 * win(t, T.match, T.match + 0.4, 0.05, 0.3), L * eo(seg(t, T.match - 0.05, T.match + 0.25)), 1 + 0.35 * win(t, T.match, T.match + 0.4, 0.05, 0.3)); matchTh.material.opacity = mo; } }
  // the watchlist on the pitch
  { const go = Math.min(seg(t, T.grid0 - 0.15, T.grid0 + 0.25), 1 - seg(t, T.gridOut0, T.gridOut1)); gridM.opacity = go; grid.visible = go > 0.001;
    if (grid.visible) drawGrid(t); }
  // the twin panels: lift off on "twin", come together on "feels", drop back as the coin starts
  { const up = eio(seg(t, T.twin - 0.05, T.twin + 0.75)), tog = eio(seg(t, T.feels, T.feels + 0.55)), down = eio(seg(t, T.b8 + 0.05, T.b8 + 0.6));
    const on = up > 0.001 && down < 0.999; panA.visible = on; panB.visible = on && tog < 0.98;
    if (on) { const [ax, azz] = tileW(TOP[0]), [bx, bz] = tileW(TOP[1]); setCamera(t);
      const fwd = _d.set(0, 0, -1).applyQuaternion(camera.quaternion), right = _a.set(1, 0, 0).applyQuaternion(camera.quaternion), upv = _b.set(0, 1, 0).applyQuaternion(camera.quaternion);
      const c0 = camera.position.clone().addScaledVector(fwd, 50).addScaledVector(upv, -1.2);
      const spread = lerp(4.4, 0, tog), pA = c0.clone().addScaledVector(right, -spread), pB = c0.clone().addScaledVector(right, spread);
      const k = up * (1 - down);
      panA.position.set(lerp(ax, pA.x, k), lerp(0.2, pA.y, k), lerp(azz, pA.z, k)); panB.position.set(lerp(bx, pB.x, k), lerp(0.2, pB.y, k), lerp(bz, pB.z, k));
      const qFlat = new THREE.Quaternion().setFromEuler(_e.set(-Math.PI / 2, 0, 0));
      panA.quaternion.slerpQuaternions(qFlat, camera.quaternion, k); panB.quaternion.copy(panA.quaternion);
      const sc = lerp(0.42, 1, k); panA.scale.setScalar(sc * lerp(1, 1.55, tog)); panB.scale.setScalar(sc); PANEL_AT.copy(panA.position); PANEL_AT.y += 3.6 * sc * lerp(1, 1.55, tog);
      drawPanel(PA, tog > 0.98, t); if (tog <= 0.98) drawPanel(PB, false, t); } }
  // the coin flips above the watchlist while the charts are drawn again
  { const a = T.hundred8 - 0.1, b = T.n30 - 0.15, u = seg(t, a, b), on = u > 0 && u < 1; bigCoin.visible = on;
    if (on) { const s3 = back(seg(t, a, a + 0.35)) * (1 - seg(t, b - 0.3, b)); bigCoin.scale.setScalar(Math.max(0.01, s3)); bigCoin.position.set(0, 24 + 3 * Math.abs(Math.sin((t - a) * 4.2)), 2); bigCoin.rotation.set((t - a) * 13, 0.3, 0); } }

  setCamera(t);
  dome.position.copy(camera.position);
  orb.visible = s.orbS > 0.5; halo.visible = orb.visible;
  orb.position.set(camera.position.x + sd[0] * 2000, camera.position.y + sd[1] * 2000, camera.position.z + sd[2] * 2000); orb.scale.setScalar(s.orbS * 2.4); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 15); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(160, Math.max(30, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 500, camTg.y + sd[1] * 500, camTg.z + sd[2] * 500);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [];
  for (const [ax, sg, a, b] of STANDS) { const s0 = step0(ax), s1 = s0 + ROWS * RD + 1.0, hb = 0.6 + ROWS * RH + 2.2;
    if (ax === 'z') boxes.push([a - 1, b + 1, sg > 0 ? s0 : -s1, sg > 0 ? s1 : -s0, 0, hb, 'stand']); else boxes.push([sg > 0 ? s0 : -s1, sg > 0 ? s1 : -s0, a - 1, b + 1, 0, hb, 'stand']); }
  boxes.push([SCX - SCW / 2 - 1, SCX + SCW / 2 + 1, SCZ - 1.5, SCZ + 0.5, 0, SCY + SCH / 2 + 1, 'screen']);
  for (const [x, z] of FL) boxes.push([x - 3.5, x + 3.5, z - 3.5, z + 3.5, 0, 33, 'floodlight']);
  boxes.push([X0, -X0, Z0, -Z0, 0, 4.5, 'players']);
  const outL = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (c.x > x0 - 0.5 && c.x < x1 + 0.5 && c.z > z0 - 0.5 && c.z < z1 + 0.5 && c.y > y0 - 0.5 && c.y < y1 + 0.5) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; outL.push(cur); } }
  }
  return outL.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', web: [r3(T.web0), r3(T.web1)], twins: TWORD.map(p => [r3(p.t), p.same]).sort((a, b) => a[0] - b[0]), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['800 46px JBM', '800 120px JBM', '700 30px Inter', '800 38px Inter', '800 50px Inter', '900 150px Fraunces', '900 90px Fraunces', '800 64px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '800 96px JBM', '800 30px JBM'].map(f => document.fonts.load(f)))).then(() => {
  for (const f of [FH, FT]) { const g = f.cv.getContext('2d'); g.fillStyle = f.bg; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 106, 0, 7); g.stroke(); g.fillStyle = f.fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = "800 120px JBM"; g.fillText(f.txt, 128, 136); f.tx.needsUpdate = true; }
  fitHook(); drawScreen('match', 0); scrLast = 'match'; renderAt(0); window.__ready = true; });
