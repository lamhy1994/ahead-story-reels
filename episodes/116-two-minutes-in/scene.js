// Two Minutes In (episode 116, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a pub beer garden on match day, afternoon into dusk. A goal has just gone in, two minutes into the match,
// and the whole garden is already singing. The picture changes meaning, not place: at the turn the big screen on the pub wall flips from
// the match to your first week of trades; the panels count the first-goal wins; at the rehook a calendar of fifty-two weeks rises over the
// pub roof with your week 1 lit, and the rest of the year plays out tile by tile. The match clock in the screen's corner keeps running in
// real time, so at the end it reads about 2:48: it is still just two minutes in.
import * as THREE from 'three';
import { SKIN, MAT, rng, GB, person, armsUp, bushTree, umbrella } from './kit.js';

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
const R = rng(20270116);
const OPEN = Object.assign({ words: 'climax', text: 'captions', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
// text: banner / board / word are kept from the engine (unused here: OPEN text = captions).
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, WRD = OPEN.text === 'word' ? (TIM.word || null) : null;
const SH0 = (BAN || BRD || WRD) ? 160 : 0; let SH = SH0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                                        // the whole garden erupts again: arms up, pints up
  one: wt(1, 'one-nil'), two: wt(1, 'two'), eighty: wt(1, 'eighty-eight') - 0.1, still: wt(1, 'still') - 0.1, pub: wt(1, 'pub') - 0.1, already: wt(1, 'already') - 0.1, singing: wt(1, 'singing') - 0.1,
  turn: S(2) - 0.05, same: wt(2, 'same') - 0.1, first2: wt(2, 'first') - 0.1, week2: wt(2, 'week') - 0.1, trades: wt(2, 'trades') - 0.1,   // the turn: the screen flips to your first week
  why: S(3) - 0.05,
  b4: S(4) - 0.05, scores: wt(4, 'scores') - 0.1, first4: wt(4, 'first') - 0.1, wins4: wt(4, 'wins') - 0.1, seven: wt(4, 'seven') - 0.1, ten: wt(4, 'ten') - 0.1,
  b5: S(5) - 0.05, equal: wt(5, 'equal') - 0.1, random: wt(5, 'random') - 0.1, scorer: wt(5, 'scorer') - 0.1, two5: wt(5, 'two') - 0.1, three5: wt(5, 'three') - 0.1,
  b6: S(6) - 0.05, few: wt(6, 'few') - 0.1, one6: wt(6, 'one') - 0.1, third: wt(6, 'third') - 0.1, score: wt(6, 'score') - 0.1,
  b7: S(7) - 0.05, winning7: wt(7, 'winning') - 0.1, week7: wt(7, 'week') - 0.1, feels: wt(7, 'feels') - 0.1, big: wt(7, 'big') - 0.1,
  rehook: S(8) - 0.05, week8: wt(8, 'week') - 0.1, one8: wt(8, 'one') - 0.1, fifty2: wt(8, 'fifty-two') - 0.1,
  b9: S(9) - 0.05, edge: wt(9, 'edge') - 0.1, winning9: wt(9, 'winning', 0) - 0.1, ends: wt(9, 'ends') - 0.1, year9: wt(9, 'year') - 0.1, fifty4: wt(9, 'fifty-four') - 0.1, hundred: wt(9, 'hundred') - 0.1,
  b10: S(10) - 0.05, goal10: wt(10, 'goal') - 0.1, match: wt(10, 'match') - 0.1, one10b: wt(10, 'one', 1) - 0.08, week10: wt(10, 'week') - 0.1, cant: wt(10, "can't") - 0.1, year10: wt(10, 'year') - 0.1,
  b11: S(11) - 0.05, maybe1: wt(11, 'maybe', 0) - 0.1, won: wt(11, 'won') - 0.1, lost: wt(11, 'lost') - 0.1, maybe2: wt(11, 'maybe', 1) - 0.1, two11: wt(11, 'two') - 0.1, minutes11: wt(11, 'minutes') - 0.1,
  end: E(11),                                                                                        // the last word ends here; the rest is the hold on the last card
};
T.use = T.end + 0.3;
if (TIM.lesson && TIM.lesson.point) T.point = T.use + 1.0;          // the pointer card: the amber foot of the last card opens 1 s after the check line (SKILL.md §0)
T.wordOut = E(1) + 0.1;
const shAt = t => WRD ? SH0 * (1 - eio(seg(t, T.wordOut, T.wordOut + 0.45))) : SH0;
window.T = T;
const clockAt = t => 121 + t;                                        // the match clock in the screen's corner, in seconds: 2:01 on the cover, real time after

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 120, 700);
const camera = new THREE.PerspectiveCamera(40, W / H, 0.5, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.4, 0xCFE8FF, 0xD2AE7C, 1.75, 0, 0, 200, 50, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFD08A, 3.2, 0xE8D8BC, 0xC08A55, 1.6, 0, 0.08, 206, 28, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.5, 0xA98AC0, 0x8A5A44, 1.3, 0.12, 0.5, 214, 9, 0xFFB060, 50),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.7, 0x5A62B0, 0x3A2A40, 1.25, 0.6, 0.85, 206, 30, 0xFFF4D6, 30),
};
// a bright match-day afternoon while the garden sings; golden while the numbers come; sunset when the year rises; dusk and the lights for the last line
const SKY = [[0, 'DAY'], [T.b5, 'DAY'], [T.b7, 'GOLDEN'], [T.rehook, 'GOLDEN'], [T.rehook + 1.6, 'SUNSET'], [T.b10, 'SUNSET'], [T.b11 + 0.6, 'DUSK'], [DUR + 1, 'DUSK']];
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
const GLOW = radial('rgba(255,255,255,0.85)', 'rgba(255,255,255,0)');
const glowSprite = (col, x, y, z, s) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); sp.position.set(x, y, z); sp.scale.setScalar(s); scene.add(sp); return sp; };
const _c = new THREE.Color(), _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler();

// ───────────────────────── the garden: lawn, patio, hedges, trees; the pub along +x with the big screen on its garden wall
const PUBX = 14.0, SCRX = PUBX - 0.52, SCRY = 4.75, SCRW = 8.6, SCRH = 4.84;
const lawn = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x78AE5E })); lawn.receiveShadow = true; scene.add(lawn);
const world = new GB();
world.box(PUBX - 5.5, 0.06, 30, 0xD9CFBB, (PUBX + 5.5) / 2, 0.03, 0);                                         // the patio in front of the pub
for (let i = 0; i < 12; i++) world.box(0.05, 0.065, 30, 0xC6BCA6, 5.5 + i * 0.72, 0.035, 0);
for (let i = -20; i <= 20; i++) world.box(PUBX - 5.5, 0.065, 0.05, 0xC6BCA6, (PUBX + 5.5) / 2, 0.035, i * 0.72);
for (let i = 0; i < 18; i++) world.box(1.2, 0.02, 0.55, 0xB9AE98, -1 - i * 1.3, 0.012, -9.6 + (i % 2) * 0.3);  // a worn path across the lawn
for (const sd of [-1, 1]) world.box(36, 1.5, 1.2, 0x3F7F4C, -4, 0.75, sd * 13.2);                             // the hedges round the garden
world.box(1.2, 1.5, 27.6, 0x3F7F4C, -21.5, 0.75, 0);
for (let i = 0; i < 40; i++) { const sd = i % 2 ? 1 : -1, x = -21 + (i >> 1) * 1.8; world.ball(0.75, 0, i % 3 ? 0x4C9A62 : 0x3A7A4A, x, 1.45, sd * 13.2, 1, 0.55, 1); }
// the pub: brick, white trim, two rows of windows, a slate roof, a chimney, a back door with a lamp
const PUB_D = 30;
world.box(12, 7.6, PUB_D, 0xA4553A, PUBX + 6, 3.8, 0); world.box(12.3, 0.5, PUB_D + 0.3, 0xF2E6CF, PUBX + 6, 7.6, 0); world.box(12.2, 0.7, PUB_D + 0.2, 0x5A3A2E, PUBX + 6, 0.35, 0);
for (let i = 0; i < 9; i++) world.box(0.06, 0.05, PUB_D - 0.5, 0x8E4630, PUBX - 0.01, 0.9 + i * 0.78, 0);      // brick courses
{ const rb = new GB(); const sh = new THREE.Shape(); sh.moveTo(-6.4, 0); sh.lineTo(6.4, 0); sh.lineTo(0, 3.6); sh.lineTo(-6.4, 0);
  rb.add(new THREE.ExtrudeGeometry(sh, { depth: PUB_D + 0.8, bevelEnabled: false }), 0x3E3A48, new THREE.Matrix4().makeTranslation(PUBX + 6, 7.8, -(PUB_D + 0.8) / 2)); scene.add(rb.mesh()); }
world.box(1.4, 3.2, 1.6, 0x8E4630, PUBX + 8.5, 11.6, 9.0); world.box(1.6, 0.35, 1.8, 0xF2E6CF, PUBX + 8.5, 13.25, 9.0);
const WINPOS = []; for (const z of [-12.2, -9.2, 9.2, 12.2]) for (const y of [2.2, 5.6]) WINPOS.push([z, y]); for (const z of [-5.6, 5.6]) WINPOS.push([z, 1.9]);
for (const [z, y] of WINPOS) { world.box(0.2, 1.9, 1.7, 0xF2E6CF, PUBX - 0.05, y, z); }
world.box(0.24, 2.6, 1.5, 0x2C4A3A, PUBX - 0.06, 1.3, -7.6); world.box(0.26, 0.2, 1.8, 0xF2E6CF, PUBX - 0.07, 2.7, -7.6);      // the back door
// the screen's frame on the wall
world.box(0.5, SCRH + 0.5, SCRW + 0.5, 0x16181F, PUBX - 0.2, SCRY, 0); world.box(0.3, 0.3, 0.3, 0x3A3E48, PUBX - 0.55, SCRY - SCRH / 2 - 0.3, 0);
// picnic tables: three rows facing the screen, three across; the fans stand on the far side of each, leaning on it
const RX = [-10.0, -5.0, 0.2], CZ = [-5.0, 0.0, 5.0];
for (const rx of RX) for (const cz of CZ) {
  const x = rx + 0.82; world.box(0.95, 0.09, 2.9, 0xB07A4E, x, 0.78, cz); for (const dz of [-1.1, 1.1]) { world.box(0.9, 0.72, 0.1, 0x8A5A38, x, 0.39, cz + dz, 0, 0, 0); }
  world.box(0.32, 0.07, 2.9, 0xA06E44, x + 0.85, 0.45, cz); world.box(0.32, 0.07, 2.9, 0xA06E44, x - 0.85, 0.45, cz);
  for (const dz of [-1.1, 1.1]) for (const sx of [-0.85, 0.85]) world.box(0.08, 0.45, 0.08, 0x7A4E30, x + sx, 0.225, cz + dz);
}
// poles for the festoon lights, a parasol each side, trees beyond the hedge
const POLEX = -17.0, POLEZ = [-9.5, -3.2, 3.2, 9.5];
for (const z of POLEZ) world.cyl(0.08, 0.1, 5.0, 6, 0x4A3A2E, POLEX, 2.5, z);
scene.add(world.mesh());
{ const rr = rng(116); for (let i = 0; i < 16; i++) { const sd = i % 2 ? 1 : -1, tr = bushTree(5.5 + rr() * 3, rr); tr.position.set(-22 + (i >> 1) * 5.2 + rr() * 1.5, 0, sd * (16.5 + rr() * 3)); scene.add(tr); }
  for (let i = 0; i < 7; i++) { const tr = bushTree(6 + rr() * 3, rr); tr.position.set(-25 - rr() * 3, 0, -15 + i * 5 + rr()); scene.add(tr); } }
// windows (they light at dusk)
const WIN = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 1.55, 1.35), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), WINPOS.length);
WINPOS.forEach(([z, y], i) => { WIN.setMatrixAt(i, _m4.makeTranslation(PUBX - 0.16, y, z)); WIN.setColorAt(i, _c.setRGB(0.5, 0.58, 0.66)); }); scene.add(WIN);
const doorLamp = glowSprite(0xFFD9A0, PUBX - 0.5, 3.0, -7.6, 2.2);

// ───────────────────────── canvases: the big screen (the match → your week → the numbers), the pub's sign, the calendar's header
function canvasPlane(w, h, cw, ch, x, y, z, ry = 0) {
  const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false, transparent: true })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m);
  return { cv, g: cv.getContext('2d'), tx, m };
}
const SCR = canvasPlane(SCRW, SCRH, 1024, 576, SCRX, SCRY, 0, -Math.PI / 2);
const scrGlow = glowSprite(0xBFE6FF, SCRX - 0.6, SCRY, 0, 12);
// what the screen shows, phase by phase (each flips with a quick white wipe)
const SCR_PH = [[-9, 'match'], [T.same + 0.05, 'week'], [T.b4 + 0.1, 'match'], [T.b5 + 0.1, 'equal'], [T.b6 + 0.1, 'third'], [T.b7 + 0.1, 'week'], [T.rehook + 0.1, 'cal'], [T.b10 + 0.1, 'match']];
const scrPh = t => { let p = SCR_PH[0]; for (const q of SCR_PH) if (t >= q[0]) p = q; return p; };
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const WEEK1 = [[0, 0.2, -0.1, 0.35], [0.35, 0.9, 0.3, 1.0], [0.9, 0.7, 0.55, 1.05], [0.7, 1.25, 0.6, 1.4], [1.25, 1.1, 0.95, 1.5], [1.1, 1.7, 1.0, 1.85], [1.7, 1.55, 1.35, 1.9], [1.55, 2.1, 1.45, 2.25]];   // [open, close, low, high]
function drawScreen(t) {
  const g = SCR.g, w = 1024, h = 576, [t0, ph] = scrPh(t), wipe = seg(t, t0, t0 + 0.3);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (ph === 'match') {
    for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? '#3E9A4E' : '#48A857'; g.fillRect(i * w / 10, 0, w / 10 + 1, h); }
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 5; g.strokeRect(30, 40, w - 60, h - 70); g.beginPath(); g.moveTo(w / 2, 40); g.lineTo(w / 2, h - 30); g.stroke();
    g.beginPath(); g.arc(w / 2, h / 2 + 5, 70, 0, 6.283); g.stroke(); g.strokeRect(w - 180, h / 2 - 130, 150, 270); g.strokeRect(30, h / 2 - 130, 150, 270);
    for (let k = 0; k < 11; k++) { const red = k < 6, bx = red ? 300 + (k % 3) * 150 : 420 + (k % 3) * 160, by = 130 + Math.floor((k % 6) / 3) * 220 + (k * 37 % 60);
      const x = bx + Math.sin(t * (0.9 + k * 0.13) + k) * 46, y = by + Math.cos(t * (0.7 + k * 0.11) + k * 2) * 34; g.fillStyle = red ? '#E23A3A' : '#2F6FD8'; g.beginPath(); g.arc(x, y, 15, 0, 6.283); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke(); }
    const bx = w / 2 + Math.sin(t * 1.7) * 160, by = h / 2 + Math.cos(t * 1.3) * 90; g.fillStyle = '#fff'; g.beginPath(); g.arc(bx, by, 10, 0, 6.283); g.fill();
    // GOAL! on the cover, and again when the garden erupts at beat 2; the first goal again at S4
    const gA = Math.max(win(t, -1, 2.5, 0.01, 0.35), win(t, T.b4 + 0.1, T.b4 + 1.6, 0.05, 0.3));
    if (gA > 0.01) { const pulse = 1 + 0.08 * Math.max(win(t, T.beat2, T.beat2 + 0.5, 0.05, 0.3), win(t, 0, 0.35, 0.01, 0.3));
      g.save(); g.globalAlpha = gA; g.fillStyle = 'rgba(10,12,30,.55)'; g.fillRect(0, h / 2 - 130, w, 260); g.translate(w / 2, h / 2 + 8); g.scale(pulse, pulse);
      g.shadowColor = '#FFC84A'; g.shadowBlur = 40; g.fillStyle = '#FFE066'; g.font = t < T.b4 ? "800 210px Figtree" : "800 150px Figtree"; g.fillText(t < T.b4 ? 'GOAL!' : 'FIRST GOAL', 0, 0); g.restore(); }
  } else if (ph === 'week') {
    g.fillStyle = '#0C1124'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 2; for (let y = 150; y < h - 20; y += 80) { g.beginPath(); g.moveTo(60, y); g.lineTo(w - 40, y); g.stroke(); }
    g.fillStyle = '#FFC84A'; g.font = "800 64px Figtree"; g.textAlign = 'left'; g.fillText('YOUR WEEK 1', 64, 138); g.textAlign = 'center';
    const n = Math.min(8, Math.floor(seg(t, t0, t0 + 1.2) * 8.99)), x0 = 150, dx = 100, y0 = h - 70, k = 150;
    for (let i = 0; i < n; i++) { const [o, c, lo, hi] = WEEK1[i], up = c >= o, col = up ? '#2FD27F' : '#FF5A4E'; g.fillStyle = col; g.fillRect(x0 + i * dx - 3, y0 - hi * k, 6, (hi - lo) * k); g.fillRect(x0 + i * dx - 24, y0 - Math.max(o, c) * k, 48, Math.max(6, Math.abs(c - o) * k)); }
    if (n >= 8) { g.fillStyle = '#2FD27F'; g.font = "800 96px JBM"; g.textAlign = 'right'; g.fillText('▲ UP', w - 60, 138); g.textAlign = 'center'; }
  } else if (ph === 'equal') {
    g.fillStyle = '#10162E'; g.fillRect(0, 0, w, h); g.fillStyle = '#FFE1A0'; g.font = "700 46px Inter"; g.fillText('EQUAL TEAMS · RANDOM GOALS', w / 2, 128);
    const shirt = (cx, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(cx - 90, 190); g.lineTo(cx - 40, 165); g.lineTo(cx + 40, 165); g.lineTo(cx + 90, 190); g.lineTo(cx + 120, 250); g.lineTo(cx + 80, 270); g.lineTo(cx + 70, 240); g.lineTo(cx + 70, 390); g.lineTo(cx - 70, 390); g.lineTo(cx - 70, 240); g.lineTo(cx - 80, 270); g.lineTo(cx - 120, 250); g.closePath(); g.fill(); };
    g.save(); g.translate(0, 30); shirt(w / 2 - 250, '#C9CED8'); shirt(w / 2 + 250, '#C9CED8'); g.fillStyle = '#fff'; g.font = "800 150px Figtree"; g.fillText('=', w / 2, 280); g.restore();
    const fl = Math.abs(Math.cos(t * 9)); g.fillStyle = '#FFC84A'; g.beginPath(); g.ellipse(w / 2, 470, 52, 52 * Math.max(0.12, fl), 0, 0, 6.283); g.fill(); g.fillStyle = '#C28A10'; g.font = "800 44px Figtree"; if (fl > 0.5) g.fillText('?', w / 2, 472);
  } else if (ph === 'third') {
    g.fillStyle = '#10162E'; g.fillRect(0, 0, w, h); g.fillStyle = '#FFE1A0'; g.font = "700 46px Inter"; g.fillText('GOALS IN A GAME · ABOUT 3', w / 2, 128);
    for (let i = 0; i < 3; i++) { const cx = w / 2 + (i - 1) * 250, cy = 316, on = i === 0; g.lineWidth = 10; g.strokeStyle = on ? '#FFC84A' : 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(cx, cy, 92, 0, 6.283); g.stroke();
      if (on) { const sc = eo(seg(t, T.one6, T.one6 + 0.35)); if (sc > 0) { g.save(); g.translate(cx, cy); g.scale(sc, sc); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 74, 0, 6.283); g.fill(); g.fillStyle = '#1C1C22';
        for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(Math.cos(k * 1.2566) * 44, Math.sin(k * 1.2566) * 44, 17, 0, 6.283); g.fill(); } g.beginPath(); g.arc(0, 0, 20, 0, 6.283); g.fill(); g.restore(); } } }
    if (t > T.third) { g.fillStyle = '#FFC84A'; g.font = "800 84px Figtree"; g.fillText('1 GOAL ≈ ⅓', w / 2, 500); }
  } else if (ph === 'cal') {
    g.fillStyle = '#10162E'; g.fillRect(0, 0, w, h); g.fillStyle = '#FFE1A0'; g.font = "800 60px Figtree"; g.fillText('WEEK 1 OF 52', w / 2 + 110, 132);
    for (let i = 0; i < 52; i++) { const c = i % 8, r = Math.floor(i / 8), x = 268 + c * 62, y = 180 + r * 54; g.fillStyle = i === 0 ? '#F7A600' : calTileCol(i, t, true); g.fillRect(x, y, 52, 46); }
  }
  if (wipe > 0 && wipe < 1) { const x = wipe * (w + 240) - 120; const gr = g.createLinearGradient(x - 120, 0, x + 120, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,250,230,0.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - 120, 0, 240, h); }
  // the match bug, always: the score and the clock, still running
  g.fillStyle = 'rgba(8,10,22,.88)'; g.fillRect(24, 20, 410, 62); g.fillStyle = '#E23A3A'; g.fillRect(24, 20, 12, 62);
  g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = "800 40px Figtree"; g.fillText('RED 1–0 BLU', 48, 52); g.fillStyle = '#FFC84A'; g.font = "800 40px JBM"; g.fillText(mmss(clockAt(t)), 318, 53); g.textAlign = 'center';
  SCR.tx.needsUpdate = true;
}
const SIGNC = canvasPlane(2.6, 1.4, 512, 276, PUBX - 1.45, 6.6, -PUB_D / 2 - 0.45, 0);
{ const b = new GB(); b.box(0.12, 0.12, 2.0, 0x2A2A2A, PUBX - 0.9, 7.35, -PUB_D / 2 - 0.45); b.box(0.1, 1.6, 0.1, 0x2A2A2A, PUBX - 0.2, 6.6, -PUB_D / 2 - 0.45); scene.add(b.mesh()); }

// ───────────────────────── the year: a calendar of 52 weeks that rises over the pub roof at the rehook; your week 1 lit amber
const CALX = PUBX + 16, CALY = 12.6, NCOL = 8, NROW = 7, TWZ = 2.9, THY = 2.5;
const calBack = new THREE.Mesh(new THREE.BoxGeometry(0.6, NROW * THY + 3.6, NCOL * TWZ + 1.6), new THREE.MeshLambertMaterial({ color: 0x141A30 })); scene.add(calBack);
const calLegs = new GB(); for (const z of [-9, -3, 3, 9]) calLegs.box(0.6, CALY + 0.2, 0.6, 0x3A3F4C, CALX + 0.6, CALY / 2, z); const calLegM = calLegs.mesh(); scene.add(calLegM);
const cal = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, THY * 0.84, TWZ * 0.86), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), 52); for (let i = 0; i < 52; i++) { cal.setMatrixAt(i, _m4.makeScale(0, 0, 0)); cal.setColorAt(i, _c.setRGB(1, 1, 1)); } cal.frustumCulled = false; scene.add(cal);
const TILE = []; for (let i = 0; i < 52; i++) { const c = i % NCOL, r = Math.floor(i / NCOL); TILE.push({ y: CALY + 2.0 + (NROW - 1 - r) * THY, z: (c - (NCOL - 1) / 2) * TWZ, up: hash(i * 4.7 + 2) < 0.5 }); }
const CALHEAD = canvasPlane(NCOL * TWZ * 0.96, 2.2, 1280, 120, CALX - 0.35, CALY + 2.0 + NROW * THY + 0.3, 0, -Math.PI / 2);
function drawStatic() {                                              // canvases that never change: drawn once the fonts are in
  { const g = CALHEAD.g; g.clearRect(0, 0, 1280, 120); g.fillStyle = '#FFE1A0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = "800 76px Figtree"; g.fillText('YOUR YEAR · 52 WEEKS', 640, 64); CALHEAD.tx.needsUpdate = true; }
  { const g = SIGNC.g; g.fillStyle = '#2C4A3A'; g.fillRect(0, 0, 512, 276); g.strokeStyle = '#E8C766'; g.lineWidth = 12; g.strokeRect(10, 10, 492, 256); g.fillStyle = '#F4E6C0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = "800 96px Fraunces"; g.fillText('THE', 256, 92); g.fillText('LOCAL', 256, 186); SIGNC.tx.needsUpdate = true; }
}
// in S9 the rest of the year plays out: weeks 2-52 flip to green or red one by one
const FLIP0 = () => T.edge + 0.1, FLIP1 = () => T.hundred + 0.2;
const flipT = i => lerp(FLIP0(), FLIP1(), (i - 1) / 51);
function calTileCol(i, t, css = false) {
  if (i === 0) return css ? '#F7A600' : [0.97, 0.65, 0.0];
  if (t < flipT(i)) return css ? 'rgba(255,255,255,.22)' : [0.78, 0.8, 0.86];
  const up = TILE[i].up; return css ? (up ? '#2FD27F' : '#FF5A4E') : up ? [0.18, 0.82, 0.5] : [1.0, 0.35, 0.3];
}
const calRise = t => back(seg(t, T.rehook + 0.2, T.rehook + 1.55)) * (1 - eio(seg(t, T.b11 + 0.2, T.b11 + 1.3)));

// ───────────────────────── the fans: three at each table, a row behind, a few by the patio; most in the home red with red-and-white scarves
const RED = 0xC8283A, SCARF = [0xC8283A, 0xF6F4EE];
const TOPS = [RED, RED, RED, 0xF6F4EE, RED, 0x2B2F3A, RED, 0x3B6FB8, RED, 0x4C9A62, 0xE8E2D0, RED];
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const YOU = [RX[2] - 0.05, 0, CZ[1] + 2.05];                                  // you: the front row, at the end of the middle table, facing the screen
const FANS = [];
function fan(x, z, rr, o = {}) {
  const g = new THREE.Group(), top = o.top ?? TOPS[Math.floor(rr() * TOPS.length)], skin = SKIN[Math.floor(rr() * SKIN.length)];
  const p = person({ robe: top, skin, short: HAIR[Math.floor(rr() * HAIR.length)], collar: top === RED ? 0xF6F4EE : RED, s: 0.94 + rr() * 0.1 }); g.add(p);
  const arms = armsUp(top, skin, rr() < 0.55 ? SCARF : null); arms.visible = false; g.add(arms);
  const pint = rr() < 0.45 && !o.noPint; let pm = null;
  if (pint) { const b = new GB(); b.cyl(0.085, 0.07, 0.26, 7, 0xE09A2B, 0, 0, 0); b.cyl(0.088, 0.088, 0.05, 7, 0xFBF6EA, 0, 0.15, 0); pm = b.mesh(); pm.position.set(0.02, 2.0, 0.53); pm.visible = false; g.add(pm); }
  g.position.set(x, 0, z); scene.add(g);
  const f = { g, arms, pm, x, z, ph: rr() * 6.28, lvl: rr(), front: x > -1 }; FANS.push(f); return f;
}
{ const rr = rng(1116);
  for (const rx of RX) for (const cz of CZ) for (const dz of [-0.95, 0, 0.95]) { if (rx === RX[2] && cz === CZ[1] && dz === 0.95) continue; fan(rx + 0.02 * (rr() - 0.5), cz + dz + 0.1 * (rr() - 0.5), rr); }
  for (let k = 0; k < 9; k++) fan(-14.2 + (k % 2) * 0.6, -7.2 + k * 1.8, rr, { noPint: true });
  for (const [x, z] of [[7.2, -9.8], [8.3, -11.0], [7.0, 9.6], [8.4, 10.8], [6.2, -12.0]]) fan(x, z, rr); }
// pints on the tables
{ const b = new GB(); for (const rx of RX) for (const cz of CZ) for (const dz of [-0.95, 0, 0.95]) { const x = rx + 0.66, z = cz + dz; b.cyl(0.085, 0.07, 0.26, 7, 0xE09A2B, x, 0.96, z); b.cyl(0.088, 0.088, 0.05, 7, 0xFBF6EA, x, 1.11, z); } scene.add(b.mesh()); }
// you (the amber one): a ring on the ground, a phone that glows when your week comes up
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.14 });
const youG = new THREE.Group(); { const p = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5, phone: true }); p.material = YOU_MAT; youG.add(p); }
const youArms = armsUp(0xF7A600, SKIN[3], SCARF); youArms.material = YOU_MAT; youArms.visible = false; youG.add(youArms);
youG.position.set(...YOU); scene.add(youG);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false })); youRing.position.set(YOU[0], 0.09, YOU[2]); scene.add(youRing);
const phoneGlow = glowSprite(0x7CFFB0, YOU[0] + 0.36, 1.45, YOU[2] + 0.2, 1.3);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 14, 1.3); youLight.position.set(YOU[0] + 1.5, 3.5, YOU[2]); scene.add(youLight);
// how hard the garden is celebrating: jumping, arms up, scarves up (the cover is mid-celebration; beat 2 is the big one; the song; quiet; the song again at the end)
const jumpAmt = t => Math.max(win(t, -1, 2.9, 0.01, 0.6) * 0.55, win(t, T.beat2, T.beat2 + 1.5, 0.08, 0.6));
const armsAmt = t => Math.max(win(t, -1, 5.6, 0.01, 0.4), win(t, T.big - 0.2, T.big + 1.4, 0.2, 0.4) * 0.35, win(t, T.b11 + 0.2, DUR + 1, 0.5, 0.5) * 0.45);
// festoon lights between the pub and the poles (they glow at dusk)
const FA = pz => [PUBX - 0.3, 7.45, Math.sign(pz) * (5.6 + Math.abs(pz) * 0.5)];          // where each string hangs on the pub wall (either side of the screen)
const BULBS = []; for (const pz of POLEZ) { const a = FA(pz), c = [POLEX, 4.9, pz]; for (let k = 1; k < 18; k++) { const u = k / 18; BULBS.push([lerp(a[0], c[0], u), lerp(a[1], c[1], u) - 0.9 * Math.sin(Math.PI * u), lerp(a[2], c[2], u)]); } }
{ const b = new GB(); for (const pz of POLEZ) { const a = FA(pz), c = [POLEX, 4.9, pz]; const n = 18; for (let k = 0; k < n; k++) { const u = k / n, u2 = (k + 1) / n; const p1 = [lerp(a[0], c[0], u), lerp(a[1], c[1], u) - 0.9 * Math.sin(Math.PI * u), lerp(a[2], c[2], u)], p2 = [lerp(a[0], c[0], u2), lerp(a[1], c[1], u2) - 0.9 * Math.sin(Math.PI * u2), lerp(a[2], c[2], u2)];
  const d = [p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]], L = Math.hypot(...d); b.add(new THREE.CylinderGeometry(0.02, 0.02, L, 4), 0x2A2A2A, new THREE.Matrix4().compose(new THREE.Vector3((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, (p1[2] + p2[2]) / 2), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...d).normalize()), new THREE.Vector3(1, 1, 1))); } } scene.add(b.mesh()); }
const bulbM = new THREE.MeshBasicMaterial({ color: 0xFFF0C8, toneMapped: false }); const bulbs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.11, 0), bulbM, BULBS.length); BULBS.forEach((p, i) => bulbs.setMatrixAt(i, _m4.makeTranslation(p[0], p[1] - 0.12, p[2]))); scene.add(bulbs);
const bulbGlow = BULBS.filter((_, i) => i % 2 === 0).map(p => glowSprite(0xFFD28A, p[0], p[1] - 0.12, p[2], 1.6));
// music notes rising from the singers, and a spray of beer when the pints go up at beat 2
function noteTex() { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); g.font = '800 104px Figtree'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = 'rgba(12,14,30,.85)'; g.strokeText('♪', 64, 66); g.fillStyle = '#FFFFFF'; g.fillText('♪', 64, 66); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
const NOTE_T = noteTex(); const NOTES = [];
{ const rr = rng(77); const add = (a, b, n) => { for (let k = 0; k < n; k++) { const f = FANS[Math.floor(rr() * 27)]; NOTES.push({ t0: lerp(a, b, k / n) + rr() * 0.2, x: f.x, z: f.z, dx: (rr() - 0.5) * 0.8, sp: new THREE.Sprite(new THREE.SpriteMaterial({ map: NOTE_T, transparent: true, depthWrite: false, opacity: 0, color: k % 3 ? 0xFFFFFF : 0xFFE08A })) }); scene.add(NOTES[NOTES.length - 1].sp); } };
  add(-0.4, 5.6, 22); add(T.b11 + 0.3, DUR, 12); }
const SPR = []; { const rr = rng(88); const src = FANS.filter(f => f.pm); for (let i = 0; i < 90; i++) { const f = src[i % src.length]; SPR.push({ x: f.x + 0.02, z: f.z + 0.53, vx: (rr() - 0.5) * 1.6, vy: 2.2 + rr() * 2.2, vz: (rr() - 0.5) * 1.6, t0: T.beat2 + 0.05 + rr() * 0.25 + (i % 3 === 0 ? -1.6 : 0) }); } }
const spray = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.06, 0), new THREE.MeshBasicMaterial({ color: 0xFFE7A0, toneMapped: false }), SPR.length); spray.frustumCulled = false; scene.add(spray);

// ───────────────────────── camera path (spherical keys around a target; dn = how many degrees below the middle of the frame the target sits)
// The first 10 seconds change picture about every 1.5 s: a quick move (mv 3) on a word.
const CAM = [
  { t: 0, tg: [4.5, 3.2, 0.6], d: 25, az: -90, el: 10, dn: 2 },                                           // frame 0: the whole garden from behind the crowd, the screen on the pub wall (place)
  { t: 1.5, tg: [4.6, 3.1, 0.6], d: 22.5, az: -89, el: 9.5, dn: 2, mv: 1 },                              // pushing in while the garden erupts (beat 2)
  { t: T.still - 0.15, tg: [4.8, 3.2, 0.6], d: 21.5, az: -88, el: 9.5, dn: 2 },
  { t: T.still + 0.3, tg: [SCRX, SCRY - 0.2, 0], d: 24, az: -94, el: 4, dn: 2, mv: 3 },                  // "eighty-eight still to play": the screen, the clock at 2:03
  { t: T.pub - 0.15, tg: [SCRX, SCRY - 0.2, 0.3], d: 23.2, az: -92, el: 4, dn: 2 },
  { t: T.pub + 0.3, tg: [RX[2] + 0.2, 1.7, CZ[0] - 0.2], d: 10.5, az: -238, el: 9, dn: 6, mv: 3 },        // "the pub is already singing": a table from the front, scarves up, notes rising
  { t: T.turn - 0.1, tg: [RX[2] + 0.2, 1.8, CZ[0] - 0.2], d: 9.8, az: -234, el: 9, dn: 6 },
  { t: T.turn + 0.35, tg: [YOU[0] + 0.2, 1.45, YOU[2]], d: 7.2, az: -286, el: 9, dn: 4, mv: 3 },           // the turn: you, your phone lighting up
  { t: T.week2 - 0.1, tg: [YOU[0] + 0.2, 1.45, YOU[2]], d: 6.7, az: -290, el: 9, dn: 4 },
  { t: T.week2 + 0.3, tg: [SCRX, SCRY - 0.1, 0], d: 24, az: -453, el: 3, dn: 2, mv: 3 },                  // ... and the screen: YOUR WEEK 1
  { t: T.why - 0.05, tg: [SCRX, SCRY - 0.1, 0], d: 23.2, az: -452, el: 3, dn: 2 },
  { t: T.why + 0.45, tg: [1.0, 0.5, 0.2], d: 38, az: -452, el: 54, dn: 4, mv: 3 },                        // "here's why": up over the garden
  { t: T.b4 - 0.05, tg: [1.2, 0.5, 0.2], d: 36, az: -452, el: 53, dn: 4 },
  { t: T.b4 + 0.4, tg: [SCRX, SCRY, 0], d: 30, az: -460, el: 8, dn: 4.5, mv: 3 },                        // the first-goal count: over the crowd to the screen (FIRST GOAL), the panel above
  { t: T.b5 - 0.1, tg: [SCRX, SCRY, 0], d: 28.5, az: -457, el: 8, dn: 4.5 },
  { t: T.b5 + 0.35, tg: [SCRX, SCRY - 0.1, 0], d: 24, az: -456, el: 5, dn: 1, mv: 3 },                    // "even between equal teams": the screen, two equal shirts, a coin
  { t: T.random - 0.1, tg: [SCRX, SCRY - 0.1, 0], d: 23.2, az: -454, el: 5, dn: 1 },
  { t: T.random + 0.3, tg: [SCRX, SCRY, 0], d: 32, az: -466, el: 9, dn: 8, mv: 3 },                      // "random goals": the garden from the side, the 2-in-3 panel above
  { t: T.b6 - 0.1, tg: [SCRX, SCRY, 0], d: 30.5, az: -462, el: 9, dn: 8 },
  { t: T.b6 + 0.35, tg: [SCRX, SCRY, 0], d: 24, az: -452, el: 4, dn: 0, mv: 3 },                          // "one goal is a third of the score": three slots, one ball
  { t: T.b7 - 0.1, tg: [SCRX, SCRY, 0], d: 23.2, az: -450, el: 4, dn: 0 },
  { t: T.b7 + 0.35, tg: [YOU[0] + 0.2, 1.5, YOU[2]], d: 8.2, az: -298, el: 10, dn: 9, mv: 3 },             // "so a winning first week feels just as big": you, the phone green
  { t: T.rehook - 0.1, tg: [YOU[0] + 0.2, 1.6, YOU[2]], d: 7.6, az: -302, el: 10, dn: 9 },
  { t: T.rehook + 0.5, tg: [6.0, 7.0, 1.5], d: 40, az: -385, el: 28, dn: 0, mv: 1 },                        // (up and back over the garden first, clear of the pub)
  { t: T.rehook + 1.6, tg: [CALX - 4, 21.0, 0], d: 74, az: -450, el: 8, dn: 0, mv: 1 },                   // rehook: pull back and up, the year rises over the pub
  { t: T.b9 - 0.05, tg: [CALX - 4, 21.2, 0], d: 72, az: -450, el: 8, dn: 0 },
  { t: T.b9 + 0.7, tg: [CALX - 4, 22.0, 0], d: 80, az: -451, el: 6, dn: 9, mv: 1 },                       // the year plays out tile by tile (the 54-in-100 panel sits above)
  { t: T.hundred + 0.2, tg: [CALX - 4, 22.0, 0.5], d: 77, az: -453, el: 6, dn: 9 },
  { t: T.b10 + 0.35, tg: [SCRX, SCRY, 0], d: 24, az: -450, el: 4, dn: -4, mv: 3 },                        // "one goal can decide a match": the match again (the panel below)
  { t: T.one10b - 0.1, tg: [SCRX, SCRY, 0], d: 23.2, az: -450, el: 4, dn: -4 },
  { t: T.one10b + 0.4, tg: [CALX - 4, 22.0, 0], d: 74, az: -450, el: 5, dn: -3, mv: 3 },                  // "one week can't decide a year": the calendar, one amber tile of 52
  { t: T.b11 - 0.1, tg: [CALX - 4, 22.0, 0], d: 72, az: -450, el: 5, dn: -3 },
  { t: T.b11 + 1.3, tg: [1.0, 2.8, 0.8], d: 25, az: -448, el: 10, dn: 9, mv: 1 },                         // dusk: the garden, the lights, the crowd singing again, the last card above
  { t: DUR + 0.4, tg: [0.6, 2.8, 0.8], d: 27, az: -446, el: 11, dn: 9 },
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
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null, brdEl = null, wrdEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl && e !== brdEl && e !== wrdEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
let YMIN = SH ? 700 : 540;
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
  chunks.forEach(c => { const j = Math.round(c.s / 8) * 8; if (j > 0 && Math.abs(c.s - j) < 0.03) c.s = j - 0.1; });     // a caption that would change right on a 240-frame segment join moves 3 frames earlier (qa.py reads a change there as a join that jumps)
  chunks.forEach((c, i) => { const nx = chunks[i + 1]; c.hide = nx ? Math.min(nx.s, c.e + 0.5) : c.e + 0.8; });
}
const capEl = document.getElementById('cap'); let capIdx = -2, capTop = -1;
function updateCaption(t) {
  const ct = Math.round(300 + SH); if (ct !== capTop) { capTop = ct; capEl.style.top = ct + 'px'; }
  let idx = -1; for (let i = 0; i < chunks.length; i++) if (t >= chunks[i].s && t < chunks[i].hide) { idx = i; break; }
  if (idx !== capIdx) { capIdx = idx; capEl.innerHTML = idx < 0 ? '' : chunks[idx].ws.map(w => `<span class="w${w.kw ? ' kw' : ''}">${w.t.replace(/&/g, '&amp;')}</span>`).join(''); }
  if (idx < 0) return;
  const c = chunks[idx], spans = capEl.children, cover = idx === 0 && t < c.ws[0].s - 0.05;
  c.ws.forEach((w, i) => { const nx = c.ws[i + 1]; const st = cover ? 'cur' : t < w.s - 0.05 ? 'fut' : (nx && t >= nx.s - 0.05) ? 'said' : 'cur'; const cl = 'w' + (w.kw ? ' kw' : '') + (st === 'cur' ? '' : ' ' + st); if (spans[i].className !== cl) spans[i].className = cl; });
}
const mark = l => l.replace(/\*([^*]+)\*/g, '<em>$1</em>');
banEl = BAN ? mk('ban', (BAN.sub ? `<div class="s">${BAN.sub}</div>` : '') + `<div class="n">${BAN.lines.map(mark).join('\n')}</div>`) : null;
// panels of this episode
{ const st = document.createElement('style'); st.textContent = `
.np{width:900px;box-sizing:border-box;padding:26px 28px 22px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.np .t{font:700 22px/1.25 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#FFD27A;white-space:normal;}
.np .balls{display:flex;justify-content:center;gap:12px;margin-top:20px;}
.np .balls i{display:block;width:58px;height:58px;border-radius:50%;box-sizing:border-box;border:4px solid rgba(255,255,255,.35);background:rgba(255,255,255,.06);font:800 26px/50px 'Figtree',sans-serif;font-style:normal;color:rgba(255,255,255,.45);}
.np .balls i.w{background:#2FD27F;border-color:#2FD27F;color:#0B2A18;box-shadow:0 0 16px rgba(47,210,127,.6);}
.np .balls i.o{background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.45);color:#fff;}
.np .v{margin-top:12px;font:800 88px/1 'JBM',monospace;letter-spacing:-3px;color:#FFC84A;text-shadow:0 0 30px rgba(247,166,0,.45);}
.np .v small{font:700 34px/1 'Figtree',sans-serif;letter-spacing:0;color:#fff;margin-left:14px;}
.np .l{margin-top:10px;font:700 30px/1.2 'Figtree',sans-serif;color:#fff;}
.np .src{margin-top:14px;font:500 19px/1.3 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);white-space:normal;}
.np .bar{display:flex;gap:10px;margin:22px auto 0;width:640px;}
.np .bar i{flex:1;height:70px;border-radius:16px;background:rgba(255,255,255,.08);border:3px solid rgba(255,255,255,.3);box-sizing:border-box;}
.np .bar i.a{background:#F7A600;border-color:#F7A600;box-shadow:0 0 22px rgba(247,166,0,.6);}
.np .dgr{display:grid;grid-template-columns:repeat(20,30px);gap:6px;justify-content:center;margin-top:16px;}
.np .dgr i{display:block;width:30px;height:30px;border-radius:50%;background:rgba(255,255,255,.1);border:3px solid rgba(255,255,255,.28);box-sizing:border-box;}
.np .dgr i.g{background:#2FD27F;border-color:#2FD27F;} .np .dgr i.r{background:#5A6074;border-color:#5A6074;}
.np .row2{display:flex;justify-content:center;align-items:baseline;gap:30px;margin-top:14px;}
.np .row2 .b{font:800 30px/1.2 'Figtree',sans-serif;color:rgba(255,255,255,.8);}
.np .row2 .b b{font:800 46px/1 'JBM',monospace;color:#8FA0BC;margin-left:8px;}
.hit{width:900px;box-sizing:border-box;padding:22px 30px 20px;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.hit .r{display:flex;align-items:center;gap:22px;padding:14px 4px;}
.hit .r + .r{border-top:2px solid rgba(255,225,160,.25);}
.hit .r .n{min-width:230px;font:800 58px/1 'Figtree',sans-serif;color:#fff;}
.hit .r .n b{color:#FFC84A;}
.hit .r .g{display:flex;flex-wrap:wrap;gap:6px;width:300px;}
.hit .r .g i{display:block;border-radius:50%;background:rgba(255,255,255,.12);border:3px solid rgba(255,255,255,.35);box-sizing:border-box;width:56px;height:56px;}
.hit .r .g i.a{background:#F7A600;border-color:#F7A600;}
.hit .r.y .g{gap:3px;} .hit .r.y .g i{width:19px;height:19px;border-radius:4px;border-width:2px;}
.hit .r .s{font:700 32px/1.15 'Figtree',sans-serif;color:#fff;white-space:normal;}
`; document.head.appendChild(st); }
const subChip = !BAN && !BRD && !WRD && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', 'same thing · your first week');
const clockTag = mk('tag', ''), youTag = mk('tag am', 'you'), playTag = mk('tag', '<b>88</b> minutes still to play'), singTag = mk('tag', '♪ already singing'), weekTag = mk('tag am', 'your week 1 · <b>▲</b> up'), tile1Tag = mk('tag am', 'your week 1'), yearTag = mk('tag grey', 'the other <b>51</b> weeks');
const firstEl = mk('np', '<div class="t">teams that score the first goal · out of 10 matches</div><div class="balls">' + '<i></i>'.repeat(10) + '</div><div class="v">7<small>in 10 win</small></div><div class="src">just under 70% · 92 top leagues, 2015–19 · CIES Football Observatory</div>');
const FB = [...firstEl.querySelectorAll('.balls i')], FV = firstEl.querySelector('.v');
const equalEl = mk('np', '<div class="t">two equal teams · goals fall at random · the side that scores first</div><div class="balls">' + '<i></i>'.repeat(3) + '</div><div class="v">2<small>games in 3 won</small></div><div class="src">our model, about 2.7 goals a game · the same as Haigh, Plus Magazine 2002</div>');
const EB = [...equalEl.querySelectorAll('.balls i')], EV = equalEl.querySelector('.v');
const thirdEl = mk('np', '<div class="t">a football game has two or three goals</div><div class="bar"><i></i><i></i><i></i></div><div class="l">one goal ≈ <b style="color:#FFC84A">a third</b> of the score</div>');
const TB = [...thirdEl.querySelectorAll('.bar i')], TL = thirdEl.querySelector('.l');
const dotsEl = mk('np', '<div class="t">no edge · a winning first week · how often the whole year ends up</div><div class="dgr">' + '<i></i>'.repeat(100) + '</div><div class="v">54<small>in 100 up</small></div><div class="row2"><div class="b">after a losing first week<b>46</b></div></div><div class="src">our model: 52 independent weeks that average zero</div>');
const DD = [...dotsEl.querySelectorAll('.dgr i')], DV = dotsEl.querySelector('.v'), DR = dotsEl.querySelector('.row2'), DS = dotsEl.querySelector('.src');
const DORDER = (() => { const rr = rng(54), a = [...Array(100).keys()]; for (let i = 99; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
const hitEl = mk('hit', '<div class="r"><div class="n"><b>1</b> goal</div><div class="g"><i class="a"></i><i></i><i></i></div><div class="s">can decide<br>a match</div></div><div class="r y"><div class="n"><b>1</b> week</div><div class="g">' + '<i class="a"></i>' + '<i></i>'.repeat(51) + '</div><div class="s">can’t decide<br>a year</div></div>');
const HITR = [...hitEl.querySelectorAll('.r')];
const rehookChip = mk('chip am', 'one week · of 52');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '') + (LS.point ? `<div class="p"><div><b>${LS.point[0]}</b><span>${LS.point[1]}</span></div></div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null, lPt = lcard ? lcard.querySelector('.p') : null;
let PT_H = 0;                                                         // the pointer foot's full height, measured once the fonts are in
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px';
    if (lPt) { const b = lPt.querySelector('b'), sp = lPt.querySelector('span'); if (b.scrollWidth > 820) b.style.fontSize = (46 * 820 / b.scrollWidth).toFixed(1) + 'px'; if (sp.scrollWidth > 820) sp.style.fontSize = (31 * 820 / sp.scrollWidth).toFixed(1) + 'px'; PT_H = lPt.firstChild.offsetHeight; lPt.style.height = '0px'; } }
}
const foot = document.getElementById('foot');
foot.textContent = 'First goal: CIES Football Observatory (92 leagues, 2015-19). Equal teams: Haigh, Plus Magazine 2002, and our Poisson model.\nYear: our model, 52 independent weeks averaging zero (no edge). An illustration of chance, not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };
const FIRST_W = [0, 1, 2, 3, 4, 5, 6].map(k => [0, 2, 3, 5, 6, 8, 9][k]);    // which of the ten balls are wins (seven of them)

function updateUI(t) {
  SH = shAt(t); YMIN = SH0 ? 540 + 160 * SH / SH0 : 540;
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.7, 0.01, 0.3), 1);
  { const o = win(t, T.two11, DUR + 1, 0.25, 0.3); if (o > 0) clockTag.innerHTML = `the match: <b>${mmss(clockAt(t))}</b> · still <b>87</b> min to play`; put(clockTag, W / 2, 1470, o, pop(t, T.two11)); }
  putW(youTag, proj(YOU[0], t > T.turn && t < T.why ? 2.15 : 2.45, YOU[2]), Math.max(win(t, -1, T.eighty, 0.01, 0.2), win(t, T.turn + 0.35, T.week2, 0.2, 0.15), win(t, T.b11 + 1.4, T.maybe2, 0.3, 0.3)), 1);
  putW(playTag, proj(SCRX - 0.3, SCRY - SCRH / 2 - 0.8, 0), win(t, T.still + 0.35, T.pub + 0.1, 0.18, 0.15), pop(t, T.still + 0.35));
  putW(singTag, proj(RX[2] + 0.5, 2.75, CZ[0] - 0.9), win(t, T.already + 0.2, T.turn, 0.18, 0.15), pop(t, T.already + 0.2));
  put(chipA, W / 2, 472, win(t, T.same + 0.1, T.why - 0.05, 0.2, 0.2), pop(t, T.same + 0.1));
  putW(weekTag, proj(YOU[0], 2.55, YOU[2]), win(t, T.week7 + 0.1, T.rehook + 0.2, 0.18, 0.2), pop(t, T.week7 + 0.1));
  // chips (one line that says where we are)
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.random + 0.35, T.b6 - 0.1, 'equal teams · random goals'], [T.edge + 0.2, T.b10 - 0.15, 'no edge · 52 independent weeks']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  put(rehookChip, W / 2, 412, win(t, T.one8 + 0.05, T.b9 + 0.3, 0.18, 0.2), pop(t, T.one8 + 0.05));
  // seven in ten
  { const o = win(t, T.b4 + 0.35, T.b5 + 0.05, 0.25, 0.22); if (o > 0) { FB.forEach((e, i) => { const k = FIRST_W.indexOf(i), tw = T.wins4 + 0.1 + (k >= 0 ? k * 0.14 : 99); setCls(e, t >= tw ? 'w' : t >= T.ten ? 'o' : ''); e.textContent = t >= tw ? 'W' : ''; }); FV.style.opacity = seg(t, T.seven, T.seven + 0.25).toFixed(2); }
    put(firstEl, W / 2, 770, o, pop(t, T.b4 + 0.35)); }
  // two in three, between equal teams
  { const o = win(t, T.random + 0.3, T.b6 + 0.05, 0.25, 0.22); if (o > 0) { EB.forEach((e, i) => { const tw = T.scorer + 0.1 + i * 0.25; setCls(e, i < 2 && t >= tw ? 'w' : i === 2 && t >= T.three5 ? 'o' : ''); e.textContent = i < 2 && t >= tw ? 'W' : ''; }); EV.style.opacity = seg(t, T.two5, T.two5 + 0.25).toFixed(2); }
    put(equalEl, W / 2, 900, o, pop(t, T.random + 0.3)); }
  // a third of the score
  { const o = win(t, T.few, T.b7 + 0.05, 0.22, 0.22); if (o > 0) { TB.forEach((e, i) => setCls(e, i === 0 && t >= T.one6 ? 'a' : '')); TL.style.opacity = seg(t, T.third, T.third + 0.25).toFixed(2); }
    place(thirdEl, 0, 0, 0); }
  // fifty-four in a hundred
  { const o = win(t, T.winning9 + 0.1, T.b10 + 0.1, 0.25, 0.22); if (o > 0) { const n = Math.floor(seg(t, T.winning9 + 0.2, T.fifty4 + 0.1) * 100.99); DD.forEach((e, i) => { const k = DORDER.indexOf(i); setCls(e, k < n ? (k < 54 ? 'g' : 'r') : ''); }); DV.style.opacity = seg(t, T.fifty4, T.fifty4 + 0.25).toFixed(2); DR.style.opacity = seg(t, T.hundred + 0.15, T.hundred + 0.45).toFixed(2); DS.style.opacity = seg(t, T.winning9 + 0.3, T.winning9 + 0.6).toFixed(2); }
    put(dotsEl, W / 2, 760, o, pop(t, T.winning9 + 0.1)); }
  // one goal, one week
  { const o = win(t, T.b10 + 0.05, T.b11 - 0.1, 0.22, 0.25); HITR[0].style.opacity = (0.3 + 0.7 * seg(t, T.b10 + 0.05, T.b10 + 0.3)).toFixed(2); HITR[1].style.opacity = (0.3 + 0.7 * seg(t, T.one10b, T.one10b + 0.25)).toFixed(2); place(hitEl, W / 2, 1390, o, pop(t, T.b10 + 0.05)); }
  // tags on the calendar
  { const tl = TILE[0], rise = calRise(t); putW(tile1Tag, proj(CALX - 0.5, tl.y - (1 - rise) * 16 - 2.0, tl.z), Math.max(win(t, T.one8 + 0.3, T.b9 + 0.4, 0.2, 0.2), win(t, T.week10, T.b11 - 0.1, 0.2, 0.2)), pop(t, T.one8 + 0.3), 540, 1500); }
  { const tl = TILE[32]; putW(yearTag, proj(CALX - 0.5, tl.y - 2.2, tl.z), win(t, T.edge + 0.6, T.b10 - 0.2, 0.2, 0.2), pop(t, T.edge + 0.6), 540, 1560); }
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`;
    if (lPt) { const q = eo(seg(t, T.point, T.point + 0.4)); lPt.style.height = (PT_H * q).toFixed(1) + 'px'; lPt.style.marginTop = (30 * q).toFixed(1) + 'px'; lPt.style.marginBottom = (-40 * q).toFixed(1) + 'px'; lPt.firstChild.style.opacity = seg(t, T.point + 0.12, T.point + 0.45).toFixed(3); }   // the pointer card: the amber foot opens under the check line
    put(lcard, W / 2, 900, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  // the fans: jumping, arms up with scarves and pints, swaying while they sing
  const ja = jumpAmt(t), aa = armsAmt(t);
  for (const f of FANS) {
    const wave = f.front ? 0 : 0.12;                                         // the back rows go up a beat later at beat 2 (a wave towards the screen... and back)
    const jt = t - wave * win(t, T.beat2, T.beat2 + 1.6, 0.05, 0.5);
    f.g.position.y = Math.abs(Math.sin(jt * 7.5 + f.ph)) * 0.32 * ja * (0.6 + 0.4 * f.lvl);
    const up = aa > 0.02 && f.lvl < 0.25 + 0.75 * aa; f.arms.visible = up; if (f.pm) f.pm.visible = up && ja > 0.15;
    f.g.rotation.x = up ? Math.sin(t * 2.4 + f.ph) * 0.09 * aa : 0; f.g.rotation.y = Math.sin(t * 0.7 + f.ph) * 0.12;
  }
  // you: celebrating on the cover, then your phone at the turn; arms up when the week feels big; calm at the end
  { const phone = Math.max(win(t, T.turn + 0.1, T.why, 0.2, 0.3), win(t, T.b7, T.rehook + 0.4, 0.2, 0.3)), celebrate = Math.max(win(t, -1, T.still, 0.01, 0.3), win(t, T.big - 0.05, T.rehook + 0.2, 0.12, 0.3));
    youG.position.y = Math.abs(Math.sin(t * 7.5 + 1.3)) * 0.3 * Math.max(ja * win(t, -1, T.still, 0.01, 0.3), 0.6 * win(t, T.big, T.big + 0.8, 0.1, 0.3));
    youArms.visible = celebrate > 0.5; youG.rotation.y = t > T.turn && t < T.why || (t > T.b7 && t < T.big) ? -0.35 : 0;
    phoneGlow.material.opacity = 0.75 * phone; }
  youRing.scale.setScalar(1.25 + 0.08 * Math.sin(t * 5)); YOU_MAT.emissiveIntensity = 0.14 + 0.5 * night; youLight.intensity = 22 * night;
  // the big screen glows more as the light goes; the windows and the festoon lights come on at dusk
  scrGlow.material.opacity = 0.18 + 0.35 * night; doorLamp.material.opacity = 0.2 + 0.7 * night;
  bulbM.color.setRGB(lerp(0.85, 1.0, night), lerp(0.82, 0.92, night), lerp(0.72, 0.62, night)); bulbGlow.forEach((g, i) => { g.material.opacity = (0.08 + 0.85 * night) * (0.85 + 0.15 * Math.sin(t * 3 + i)); });
  for (let i = 0; i < WINPOS.length; i++) { const k = c01(night * 1.3 - hash(i) * 0.3); WIN.setColorAt(i, _c.setRGB(lerp(0.5, 1.0, k), lerp(0.58, 0.82, k), lerp(0.66, 0.5, k))); } WIN.instanceColor.needsUpdate = true;
  // music notes
  for (const n of NOTES) { const u = (t - n.t0) / 1.7; if (u < 0 || u > 1) { n.sp.material.opacity = 0; continue; } n.sp.position.set(n.x + n.dx * u + 0.1 * Math.sin(u * 9), 2.3 + 2.4 * u, n.z + 0.2 * Math.sin(u * 6 + n.t0)); n.sp.scale.setScalar(0.62 + 0.25 * u); n.sp.material.opacity = Math.min(1, u * 6) * (1 - u) * 1.1; }
  // the beer spray
  for (let i = 0; i < SPR.length; i++) { const p = SPR[i], tt = t - p.t0; if (tt < 0 || tt > 1.3) { spray.setMatrixAt(i, _m4.makeScale(0, 0, 0)); continue; } const y = 2.1 + p.vy * tt - 4.9 * tt * tt; if (y < 0.2) { spray.setMatrixAt(i, _m4.makeScale(0, 0, 0)); continue; }
    spray.setMatrixAt(i, _m4.compose(_p.set(p.x + p.vx * tt, y, p.z + p.vz * tt), _q, _s.set(1, 1, 1))); }
  spray.instanceMatrix.needsUpdate = true;
  // the calendar: it rises over the pub at the rehook, week 1 amber; the rest of the year flips tile by tile
  { const rise = calRise(t), on = t > T.rehook; cal.visible = calBack.visible = calLegM.visible = CALHEAD.m.visible = on && rise > 0.002;
    if (on) { const dy = -(1 - rise) * 16; calBack.position.set(CALX, CALY + 2.0 + (NROW - 1) * THY / 2 + dy, 0); calLegM.position.y = dy; CALHEAD.m.position.y = CALY + 2.0 + NROW * THY + 0.2 + dy;
      for (let i = 0; i < 52; i++) { const tl = TILE[i], pulse = i === 0 ? 1 + 0.12 * win(t, T.one8, T.one8 + 0.5, 0.08, 0.3) + 0.1 * win(t, T.week10, T.week10 + 0.5, 0.08, 0.3) : 1 + 0.12 * win(t, flipT(i), flipT(i) + 0.22, 0.04, 0.16);
        cal.setMatrixAt(i, _m4.compose(_p.set(CALX - 0.4, tl.y + dy, tl.z), _q, _s.set(1, pulse, pulse))); const c = calTileCol(i, t); cal.setColorAt(i, _c.setRGB(c[0], c[1], c[2])); }
      cal.instanceMatrix.needsUpdate = true; cal.instanceColor.needsUpdate = true; } }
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
  const boxes = [[PUBX - 0.6, PUBX + 12.5, -PUB_D / 2 - 0.5, PUB_D / 2 + 0.5, 0, 11.5, 'pub'], [CALX - 0.6, CALX + 1.2, -21, 21, 0, 26, 'calendar'], [-22.5, 14, 12.4, 14.0, 0, 1.6, 'hedge'], [-22.5, 14, -14.0, -12.4, 0, 1.6, 'hedge'], [-22.3, -20.7, -14, 14, 0, 1.6, 'hedge']];
  for (const rx of RX) for (const cz of CZ) boxes.push([rx - 0.5, rx + 1.8, cz - 1.9, cz + 1.9, 0, 2.0, 'table+fans']);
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', scr: SCR_PH.slice(1).map(p => [r3(p[0]), p[1]]), notes: NOTES.map(n => r3(n.t0)), flips: [...Array(51).keys()].map(i => [r3(flipT(i + 1)), TILE[i + 1].up ? 1 : 0]),
  firstW: FIRST_W.map((_, k) => r3(T.wins4 + 0.1 + k * 0.14)), equalW: [0, 1].map(i => r3(T.scorer + 0.1 + i * 0.25)), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 210px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '800 58px JBM', '800 22px Inter', '700 19px Inter', '800 96px JBM', '800 64px Figtree', '800 40px Figtree', '800 40px JBM', '700 50px Inter', '800 150px Figtree', '800 44px Figtree', '800 84px Figtree', '800 66px Figtree', '800 60px Figtree', '800 96px Fraunces', '800 104px Figtree', '800 26px Figtree', '800 46px JBM', '700 34px Figtree', '700 32px Figtree', '800 58px Figtree'].map(f => document.fonts.load(f)))).then(() => { drawStatic(); fitHook(); renderAt(0); window.__ready = true; });
