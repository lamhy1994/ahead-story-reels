// Stuck in Your Head — episode 60 (turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a sunny town square at lunchtime. A busker plays the same song every day; a big screen hangs on the building at
// the end of the square; a café terrace on one side, shops on both, a broker's office near the screen. Frame 0: "a week ago" the song is grey
// scribbles of noise and you walk past; the days flip (MON ... SUN) and at "Now" the scribbles turn into gold notes and you sing along.
// At the turn the screen becomes a price chart (an example). "Here's why": the screen runs the classic test (a word people didn't know, shown
// up to 25 times) and a panel shows its result: the more often seen, the better the guessed meaning (Zajonc 1968). "Now scroll": the same
// made-up coin (with the same made-up name) on the screen's feed and on every phone in the square; it feels like one you know; you buy it.
// The rehook: its card flips to questions you can't answer. The proof: a broker's customers were more than twice as likely to own its shares,
// and did no better (Keloharju, Knüpfer & Linnainmaa 2012), with the broker's office in the square. The ending: catchy for a song, conviction
// for a coin; the coin's name circles your head like a song, and the screen says NOW PLAYING.
import * as THREE from 'three';
import { SKIN, rng, GB, M, person, runner, house, lamp, bushTree, umbrella, CAFE_CHAIR, TABLE_TOP, TABLE_LEG, TABLE_BASE, CUP_SAUCER, CERT, MAT } from './kit.js';
const M3 = (x, y, z) => M(x, y, z, Math.PI, 0, 0);                                            // a flag: a cone pointing down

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
const OPEN = Object.assign({ words: 'clock', text: 'banner', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                          // the second event: the week flips, the noise starts turning into a song
  week1: wt(1, 'week') - 0.1, song1: wt(1, 'song') - 0.1, noise1: wt(1, 'noise') - 0.1, now1: wt(1, 'Now') - 0.08, singing1: wt(1, 'singing') - 0.1,
  turn: S(2) - 0.05, trades2: wt(2, 'trades') - 0.1, same2: wt(2, 'same') - 0.1,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, classic4: wt(4, 'classic') - 0.1, test4: wt(4, 'test') - 0.1, people4: wt(4, 'people') - 0.1, saw4: wt(4, 'saw') - 0.1, words4: wt(4, 'words') - 0.1, know4: wt(4, 'know') - 0.1, up4: wt(4, 'up') - 0.1, n25: wt(4, '25') - 0.1, times4: wt(4, 'times') - 0.1,
  b5: S(5) - 0.05, more5: wt(5, 'more', 0) - 0.1, seen5: wt(5, 'seen') - 0.1, word5: wt(5, 'word') - 0.1, more5b: wt(5, 'more', 1) - 0.1, guessed5: wt(5, 'guessed') - 0.1, good5: wt(5, 'good') - 0.1,
  b6: S(6) - 0.05, scroll6: wt(6, 'scroll') - 0.1, same6: wt(6, 'Same') - 0.1, coin6: wt(6, 'coin') - 0.1, every6: wt(6, 'every', 0) - 0.1, day6: wt(6, 'day') - 0.1, every6b: wt(6, 'every', 1) - 0.1, feed6: wt(6, 'feed') - 0.1,
  b7: S(7) - 0.05, feels7: wt(7, 'feels') - 0.1, coin7: wt(7, 'coin') - 0.1, know7: wt(7, 'know') - 0.1,
  b8: S(8) - 0.05, buy8: wt(8, 'buy') - 0.1,
  rehook: S(9) - 0.05, knowing9: wt(9, 'knowing', 0) - 0.1, name9: wt(9, 'name') - 0.1, feels9: wt(9, 'feels') - 0.1, knowing9b: wt(9, 'knowing', 1) - 0.1,
  b10: S(10) - 0.05, isnt: wt(10, "isn't") - 0.1, study10: wt(10, 'study') - 0.1, broker10: wt(10, "broker's") - 0.1, customers10: wt(10, 'customers') - 0.1, twice10: wt(10, 'twice') - 0.1, own10: wt(10, 'own') - 0.1, shares10: wt(10, 'shares') - 0.1,
  b11: S(11) - 0.05, picks11: wt(11, 'picks') - 0.1, no11: wt(11, 'no') - 0.1, better11: wt(11, 'better') - 0.1,
  b12: S(12) - 0.05, song12: wt(12, 'song') - 0.1, catchy12: wt(12, 'catchy') - 0.1, coin12: wt(12, 'coin') - 0.1, conviction12: wt(12, 'conviction') - 0.1,
  b13: S(13) - 0.05, maybe1: wt(13, 'Maybe', 0) - 0.1, picked13: wt(13, 'picked') - 0.1, maybe2: wt(13, 'Maybe', 1) - 0.1, stuck13: wt(13, 'stuck') - 0.1, head13: wt(13, 'head') - 0.1,
  end: E(13),
};
T.use = T.end + 0.3;
// the week: a day every ~0.3 s from MON (a week ago) to SUN, then NOW on the word "Now"
const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
const dayT = k => 0.55 + k * (T.now1 - 0.55 - 0.15) / 7;                                 // when day k starts (k = 0: MON at frame 0)
const noiseAmt = t => t < T.beat2 ? 1 : 0.62 * (1 - sm(T.beat2 + 0.1, T.now1 - 0.05, t));   // 1 = pure noise (a week ago), 0 = a song (now): a third turn at 1.5 s
// the second week, on "every day": the same flip, faster
const day2T = k => T.day6 - 0.05 + k * 0.13;
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 140, 700);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.3, 2600);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 900; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.4, 0xCFE8FF, 0xD2AE7C, 1.75, 0, 0, 150, 55, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.3, 0xE8D2B0, 0xC08A55, 1.8, 0, 0.1, 160, 26, 0xFFE0A0, 44),
};
// lunchtime in the square, bright all through; the last line brings the golden hour, which stays for the last card
const SKY = [[0, 'DAY'], [T.b13 - 0.4, 'DAY'], [T.b13 + 1.6, 'GOLDEN'], [DUR + 1, 'GOLDEN']];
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

// ───────────────────────── the square: paving, a fountain-less plaza 60 m long; the screen building closes it at x = -26, shops on both sides
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x9DBF72 })); floor.receiveShadow = true; scene.add(floor);
const world = new GB(), SOLIDS = [];
world.box(72, 0.04, 28, 0xE3D6BC, 8, 0.02, 0);                                                                          // the plaza
{ const rr = rng(6001); for (let x = -26; x < 44; x += 2) for (let z = -13; z < 13; z += 2) if (rr() < 0.32) world.box(1.92, 0.045, 1.92, [0xD9CAAE, 0xEADFC8, 0xD5C3A2][Math.floor(rr() * 3)], x + 1, 0.025, z + 1); }
for (const [r0, r1, c] of [[5.6, 6.2, 0xC9744A], [4.2, 5.6, 0xF2E6CC], [3.6, 4.2, 0x5E7FA8], [2.2, 3.6, 0xEADBC0], [1.6, 2.2, 0xC9744A]]) { const g = new THREE.RingGeometry(r1 - 0.001 < r0 ? r0 : r0, r1, 40).rotateX(-Math.PI / 2); world.add(g, c, new THREE.Matrix4().makeTranslation(-6.6, 0.05, -0.8)); }
{ const r8 = rng(6004); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; world.box(0.5, 0.02, 0.5, [0xF7A600, 0xC8423A, 0x2FA39A][i % 3], -6.6 + Math.cos(a) * 4.9, 0.075, -0.8 + Math.sin(a) * 4.9, 0, -a, 0); } }
world.box(72, 0.06, 0.4, 0xC9B994, 8, 0.03, 12.8); world.box(72, 0.06, 0.4, 0xC9B994, 8, 0.03, -12.8);                   // kerbs at the shop fronts
// the screen building at the end of the square (front face x = -26), with the big screen on it
world.box(9, 17, 22, 0xEADBC0, -30.5, 8.5, 0); world.box(9.4, 0.5, 22.4, 0xF6EEDC, -30.5, 17.1, 0);
for (let i = 0; i < 4; i++) for (const z of [-8.6, 8.6]) { world.box(0.2, 1.6, 1.8, 0xF6EEDC, -25.95, 3 + i * 3.6, z); world.box(0.22, 1.3, 1.5, 0x7FA8C8, -25.9, 3 + i * 3.6, z); }       // windows beside the screen
world.box(0.3, 1.8, 3.4, 0x2E3A4F, -25.95, 0.9, 0);                                                                     // the door under the screen
world.box(0.5, 8.6, 11.0, 0x1A1D26, -25.9, 8.6, 0);                                                                       // the screen's frame
SOLIDS.push([-35, -25.6, -11.2, 11.2, 17.5]);
// the café terrace on the +z side (screen left from the square), the broker's office on the -z side near the screen
const ROWS = [];
{ const rr = rng(6002);
  for (const side of [1, -1]) { let x = -24; while (x < 46) { const w = 7 + rr() * 4, h = 7 + rr() * 3.5; ROWS.push({ side, x: x + w / 2, w, h }); x += w + 0.6; } }
  const near = (side, x) => ROWS.filter(r => r.side === side).reduce((a, r) => Math.abs(r.x - x) < Math.abs(a.x - x) ? r : a);
  ROWS.cafe = near(1, 4.5); ROWS.broker = near(-1, -16);
  for (const r of ROWS) { const cafe = r === ROWS.cafe, broker = r === ROWS.broker;
    const hm = house(r.w, r.h, 8, { rand: rr, front: 1, color: cafe ? 0xE8C9A0 : broker ? 0xB9CFD8 : [0xD9826A, 0xEBDCC2, 0xC9D8B8, 0xD7A77C, 0xE8C9A0, 0xB9CFD8][Math.floor(rr() * 6)], roof: [0x5A5E6C, 0x8A4A3A, 0x4A5A6A][Math.floor(rr() * 3)], shop: true });
    hm.position.set(r.x, 0, r.side * 17); hm.rotation.y = r.side === 1 ? Math.PI : 0; scene.add(hm); SOLIDS.push([r.x - r.w / 2, r.x + r.w / 2, r.side * 17 - 4.2, r.side * 17 + 4.2, r.h + 2.5]); } }
// awnings: the café's (striped) and the broker's (navy)
{ const c = ROWS.cafe, b = new GB(); for (let i = 0; i < 8; i++) b.box(c.w / 8, 0.12, 2.6, i % 2 ? 0xF6EFE2 : 0xC8423A, c.x - c.w / 2 + (i + 0.5) * c.w / 8, 3.3, 11.8, 0.22, 0, 0); scene.add(b.mesh()); }
{ const c = ROWS.broker, b = new GB(); b.box(c.w * 0.8, 0.14, 2.0, 0x24345A, c.x, 3.3, -12.1, -0.2, 0, 0); scene.add(b.mesh()); }
// trees and lamps along the shop fronts, a few planters
{ const rr = rng(6003); for (let x = -18; x < 44; x += 9) for (const z of [11.2, -11.2]) { if (z > 0 && Math.abs(x - ROWS.cafe.x) < 6) continue; const tr = bushTree(4.4 + rr() * 1.6, rr); tr.position.set(x + rr() * 2, 0.04, z); scene.add(tr); } }
for (const [x, z] of [[-14, 10.6], [-14, -10.6], [4, -10.6], [22, 10.6], [22, -10.6]]) { const l = lamp(5.4); l.position.set(x, 0.04, z); l.rotation.y = z > 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(l); }
// bunting across the square (three strings of little flags) and flower boxes along the shop fronts
{ const b = new GB(), FL = [0xF7A600, 0xC8423A, 0x2FA39A, 0x3B6FB8, 0xF6EFE2, 0x7A4FA0];
  const ZB = -11.5;
  for (let x0 = -23; x0 < 40; x0 += 9) { const N = 12; for (let i = 0; i <= N; i++) { const u = i / N, x = x0 + 9 * u, y = 5.7 - 0.8 * Math.sin(Math.PI * u);
      if (i < N) { const xb = x0 + 9 * (i + 1) / N, yb = 5.7 - 0.8 * Math.sin(Math.PI * (i + 1) / N); b.box(Math.hypot(xb - x, yb - y) + 0.02, 0.04, 0.04, 0x4A4E58, (x + xb) / 2, (y + yb) / 2, ZB, 0, 0, Math.atan2(yb - y, xb - x)); }
      if (i > 0 && i < N) b.add(new THREE.ConeGeometry(0.26, 0.58, 3), FL[(i + Math.round(x0)) % FL.length], M3(x, y - 0.33, ZB)); }
    b.cyl(0.07, 0.09, 5.9, 6, 0x5A5F66, x0, 2.95, ZB); }
  for (let x = -20; x < 40; x += 6.5) for (const z of [12.2, -12.2]) { if (z > 0 && Math.abs(x - 4.5) < 7) continue; b.box(1.6, 0.5, 0.6, 0x8A5A36, x, 0.25, z); for (let k = 0; k < 4; k++) b.ball(0.24, 0, FL[(k + Math.round(x)) % FL.length], x - 0.55 + k * 0.37, 0.62, z); }
  const m = b.mesh(); m.castShadow = false; scene.add(m); }
scene.add(world.mesh());

// ───────────────────────── canvases for words on things: the big screen, the broker's sign, the notes, the phones
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return { cv, g: cv.getContext('2d'), tx }; }
const SCR = canvasTex(1024, 768), SW = 10.0, SHT = 7.5, SY = 8.6;        // the screen: 10 x 7.5 m, centre 8.6 m up, on the face x = -25.6
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(SW, SHT), new THREE.MeshBasicMaterial({ map: SCR.tx, toneMapped: false })); m.position.set(-25.6, SY, 0); m.rotation.y = Math.PI / 2; scene.add(m); }
{ const c = canvasTex(512, 128); c.g.fillStyle = '#24345A'; c.g.fillRect(0, 0, 512, 128); c.g.fillStyle = '#FFE1A0'; c.g.font = '800 64px Figtree'; c.g.textAlign = 'center'; c.g.textBaseline = 'middle';
  document.fonts.ready.then(() => { c.g.fillStyle = '#24345A'; c.g.fillRect(0, 0, 512, 128); c.g.fillStyle = '#FFE1A0'; c.g.font = '800 70px Figtree'; c.g.fillText('BROKER', 256, 68); c.tx.needsUpdate = true; });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.05), new THREE.MeshBasicMaterial({ map: c.tx, toneMapped: false })); m.position.set(ROWS.broker.x, 4.35, -12.95); scene.add(m); }
const COIN = 'NAFORDU';                                                                  // a made-up word, and later a made-up coin with the same name
// notes: sprite textures
function spriteTex(draw, w = 128, h = 128) { const c = canvasTex(w, h); draw(c.g, w, h); c.tx.needsUpdate = true; return c; }
const NOTE_T = [spriteTex((g) => { g.font = '900 104px Figtree'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10; g.strokeStyle = 'rgba(40,24,0,.75)'; g.strokeText('♪', 64, 68); g.fillStyle = '#FFC84A'; g.fillText('♪', 64, 68); }),
                spriteTex((g) => { g.font = '900 100px Figtree'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10; g.strokeStyle = 'rgba(40,24,0,.75)'; g.strokeText('♫', 64, 68); g.fillStyle = '#FFD27A'; g.fillText('♫', 64, 68); })];
const NOISE_T = spriteTex((g) => { g.strokeStyle = 'rgba(70,74,86,.9)'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 14; i++) { const x = 14 + i * 7.1, y = 64 + (i % 2 ? -30 : 30) * (0.5 + 0.5 * Math.sin(i * 1.7)); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.strokeStyle = 'rgba(160,166,180,.9)'; g.lineWidth = 4; g.stroke(); });
const COIN_T = spriteTex((g) => { g.fillStyle = '#E2A23A'; g.beginPath(); g.arc(64, 64, 50, 0, Math.PI * 2); g.fill(); g.fillStyle = '#FFC84A'; g.beginPath(); g.arc(64, 64, 40, 0, Math.PI * 2); g.fill(); g.fillStyle = '#7A4A00'; g.font = '900 58px Figtree'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', 64, 68); });
const NAME_T = spriteTex((g, w, h) => { g.font = '900 92px Figtree'; g.textBaseline = 'middle'; g.lineWidth = 10; g.strokeStyle = 'rgba(40,24,0,.75)'; g.strokeText('♪', 6, 70); g.fillStyle = '#FFC84A'; g.fillText('♪', 6, 70);
  g.font = '800 60px Figtree'; g.strokeText(COIN, 74, 68); g.fillStyle = '#FFF4D6'; g.fillText(COIN, 74, 68); }, 384, 128);
document.fonts.ready.then(() => { for (const c of [...NOTE_T, NAME_T]) { c.g.clearRect(0, 0, c.cv.width, c.cv.height); }
  NOTE_T.forEach((c, i) => { const g = c.g; g.font = `900 ${i ? 100 : 104}px Figtree`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10; g.strokeStyle = 'rgba(40,24,0,.75)'; g.strokeText(i ? '♫' : '♪', 64, 68); g.fillStyle = i ? '#FFD27A' : '#FFC84A'; g.fillText(i ? '♫' : '♪', 64, 68); c.tx.needsUpdate = true; });
  { const g = NAME_T.g; g.font = '900 92px Figtree'; g.textBaseline = 'middle'; g.lineWidth = 10; g.strokeStyle = 'rgba(40,24,0,.75)'; g.strokeText('♪', 6, 70); g.fillStyle = '#FFC84A'; g.fillText('♪', 6, 70); g.font = '800 60px Figtree'; g.strokeText(COIN, 74, 68); g.fillStyle = '#FFF4D6'; g.fillText(COIN, 74, 68); NAME_T.tx.needsUpdate = true; } });
// phones: what everyone in the square sees on "every feed" (the same coin card)
const PHONE = spriteTex(() => {}, 160, 256);
function drawPhone() { const g = PHONE.g; g.clearRect(0, 0, 160, 256); g.fillStyle = '#1A1D26'; rr(g, 6, 4, 148, 248, 22); g.fill(); g.fillStyle = '#0E1426'; rr(g, 16, 18, 128, 220, 10); g.fill();
  g.fillStyle = '#FFC84A'; g.beginPath(); g.arc(46, 62, 20, 0, Math.PI * 2); g.fill(); g.fillStyle = '#7A4A00'; g.font = '900 24px Figtree'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', 46, 64);
  g.fillStyle = '#fff'; g.font = '800 19px Figtree'; g.textAlign = 'left'; g.fillText(COIN, 72, 56); g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '600 13px Inter'; g.fillText('trending', 72, 76);
  g.strokeStyle = '#3BE08E'; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); [[26, 200], [48, 184], [66, 192], [88, 160], [106, 168], [132, 120]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
  g.fillStyle = '#F7A600'; rr(g, 30, 212, 100, 18, 9); g.fill(); PHONE.tx.needsUpdate = true; }
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
drawPhone(); document.fonts.ready.then(drawPhone);
const spr = (tex, sx = 1, sy = 1) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex.tx, transparent: true, depthWrite: false, toneMapped: false, fog: false })); m.scale.set(sx, sy, 1); m.visible = false; scene.add(m); return m; };

// ───────────────────────── people: you, the busker, listeners, the café, people walking through, the broker's customers
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.14 });
const you = runner({ shirt: 0xF7A600, shorts: 0x2B3346, skin: SKIN[3], hair: 0x2A1E16, sleeve: 0xF7A600, shoe: 0xF4F1EA, mat: YOU_MAT }); scene.add(you);
you.traverse(o => { if (o.isMesh) o.castShadow = true; });
const youPhone = (() => { const b = new GB(); b.box(0.05, 0.26, 0.15, 0x1A1D26, 0, 0, 0); b.box(0.06, 0.21, 0.12, 0x7FD3FF, 0.006, 0, 0); const m = b.mesh(); m.position.set(0.3, -0.24, 0); m.rotation.z = 0.5; you.userData.arms[1].add(m); m.visible = false; return m; })();
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.78, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); scene.add(youRing);
const YSTOP = [-3.4, 1.4];                                                    // where you stop and sing
const YPATH = t => { const u = eo(seg(t, -0.6, T.now1 - 0.1)); return [lerp(-7.9, YSTOP[0], u), lerp(3.4, YSTOP[1], u)]; };
// the busker: a runner with a guitar, facing +x (the square), playing in front of the screen building
const BK = [-9.2, -2.4];
const busker = runner({ shirt: 0x2F6FB8, shorts: 0x3A3F4A, skin: SKIN[1], hair: 0x1C1C22, cap: 0xC8423A, sleeve: 0x2F6FB8 }); busker.position.set(BK[0], 0.02, BK[1]); scene.add(busker);
{ const b = new GB(); b.ball(0.24, 1, 0x9A5A2E, 0, 0, 0, 0.45, 1, 1.15); b.ball(0.19, 1, 0x9A5A2E, 0, 0.27, 0, 0.45, 1, 1); b.cyl(0.06, 0.06, 0.02, 10, 0x2A1E16, 0.11, 0.06, 0, 0, 0, Math.PI / 2);
  b.box(0.06, 0.82, 0.09, 0x5E3A22, 0, 0.7, 0); b.box(0.07, 0.16, 0.12, 0x3A2A1E, 0, 1.12, 0);
  const g = b.mesh(); g.position.set(0.3, 1.08, 0.08); g.rotation.set(-1.2, 0, 0.12); busker.add(g); }
{ const b = new GB(); b.box(0.5, 0.14, 1.1, 0x23262E, 0, 0.07, 0); b.box(0.42, 0.02, 1.0, 0xB8383B, 0, 0.15, 0); for (let i = 0; i < 5; i++) b.cyl(0.05, 0.05, 0.01, 8, 0xE2B24A, -0.1 + (i % 3) * 0.1, 0.17, -0.3 + i * 0.13); const m = b.mesh(); m.position.set(BK[0] + 1.3, 0.02, BK[1] + 0.2); scene.add(m); }
const mkP = (rr, o = {}) => { const top = o.robe ?? TOPS[Math.floor(rr() * TOPS.length)], sk = o.skin ?? SKIN[Math.floor(rr() * SKIN.length)];
  const m = person(Object.assign({ robe: top, skin: sk, short: HAIR[Math.floor(rr() * HAIR.length)], s: 0.93 + rr() * 0.12 }, o)); m.castShadow = true; m.userData.s0 = m.scale.x; scene.add(m); return m; };
// listeners round the busker (they face him); later each looks at a phone
const LIS = [[-6.8, -5.1], [-5.4, -4.3], [-7.4, 0.7], [-4.8, -1.6]];
const listeners = (() => { const r = rng(6011); return LIS.map(() => mkP(r)); })();
// the café: four tables with umbrellas; five people sitting (one seat per table faces the square)
const TABLES = [[1.0, 7.2], [4.4, 8.6], [7.6, 7.0], [3.2, 11.0]];
const SITS = [[1.0, 7.2, -0.75, 0], [1.75, 7.6, 0, 1.6], [4.4, 8.6, -0.75, 0], [7.6, 7.0, 0, -1.6], [8.3, 7.3, 0.7, Math.PI]];
{ const tg = new THREE.InstancedMesh(TABLE_TOP, MAT, TABLES.length), tl = new THREE.InstancedMesh(TABLE_LEG, MAT, TABLES.length), tb = new THREE.InstancedMesh(TABLE_BASE, MAT, TABLES.length), cup = new THREE.InstancedMesh(CUP_SAUCER, MAT, TABLES.length * 2), m4 = new THREE.Matrix4();
  TABLES.forEach(([x, z], i) => { tg.setMatrixAt(i, m4.makeTranslation(x, 0.76, z)); tl.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.74, 1))); tb.setMatrixAt(i, m4.makeTranslation(x, 0.02, z));
    cup.setMatrixAt(2 * i, m4.makeTranslation(x - 0.2, 0.78, z + 0.1)); cup.setMatrixAt(2 * i + 1, m4.makeTranslation(x + 0.22, 0.78, z - 0.12)); const u = umbrella(1.05, i % 2 ? 0x2FA39A : 0xC8423A); u.position.set(x, 0.02, z); scene.add(u); });
  for (const im of [tg, tl, tb, cup]) { im.castShadow = true; im.receiveShadow = true; scene.add(im); }
  const ch = new THREE.InstancedMesh(CAFE_CHAIR, MAT, SITS.length + 3); const q = new THREE.Quaternion();
  [...SITS, [3.2, 11.75, 0, -1.6], [2.45, 11.0, 0, 0], [5.15, 9.2, 0, Math.PI]].forEach(([x, z, dx, ry], i) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry); ch.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(x + dx, 0.02, z), q, new THREE.Vector3(1, 1, 1))); });
  ch.castShadow = true; scene.add(ch); }
const sitters = (() => { const r = rng(6012); return SITS.map(() => mkP(r)); })();
// people walking through the square
const WALK = [{ x0: 13, z0: -11, x1: 13, z1: 11, sp: 1.15, ph: 0.2 }, { x0: 28, z0: -6.5, x1: -20, z1: -6.5, sp: 1.25, ph: 1.1 }, { x0: -13.5, z0: 10, x1: -13.5, z1: -10, sp: 1.0, ph: 2.3 }, { x0: -18, z0: 5.5, x1: 30, z1: 5.5, sp: 1.2, ph: 0.7 }];
const walkers = (() => { const r = rng(6013); return WALK.map((w, i) => { const m = runner({ shirt: TOPS[(i * 3 + 2) % TOPS.length], shorts: 0x2B3346, skin: SKIN[(i + 2) % SKIN.length], hair: HAIR[i % HAIR.length], sleeve: TOPS[(i * 3 + 2) % TOPS.length] }); scene.add(m); m.userData.r = r(); return m; }); })();
// the broker's customers: two come out of its door with a share each (the proof)
const BRK = () => [ROWS.broker.x, -12.6];
const custs = [0, 1].map(i => { const m = runner({ shirt: [0x7A4FA0, 0x4C9A62][i], shorts: 0x23262E, skin: SKIN[[2, 4][i]], hair: HAIR[i + 2], sleeve: [0x7A4FA0, 0x4C9A62][i] }); scene.add(m);
  const c = new THREE.Mesh(CERT, MAT); c.position.set(0.3, -0.26, 0); c.rotation.set(0, 0, 1.1); c.scale.setScalar(0.55); m.userData.arms[1].add(c); m.visible = false; return m; });

// notes and coins: one stream from the busker's guitar all through (scribbles of noise a week ago, notes now, coins at the turn,
// none on the rehook), a few from your head while you sing, and the coin's name circling your head at the end
const GTR = [BK[0] + 0.35, 1.35, BK[1] + 0.1];
const NOTES = []; { const r = rng(6021); for (let tb = -2.6; tb < DUR; tb += 0.21) { if (tb > T.rehook - 0.2 && tb < T.isnt + 0.3) continue; if (tb > T.isnt + 0.3 && tb < T.b12 - 0.3 && r() < 0.6) continue;
  NOTES.push({ tb, r1: r(), r2: r(), r3: r(), life: 2.5 + r() * 0.6 }); } }
const notePool = Array.from({ length: 22 }, () => spr(NOTE_T[0], 0.9, 0.9));
const HEAD_NOTES = []; for (let tb = T.now1 + 0.1; tb < T.turn - 0.2; tb += 0.27) HEAD_NOTES.push(tb);
for (let tb = T.song12; tb < T.coin12 - 0.2; tb += 0.3) HEAD_NOTES.push(tb);
const headPool = Array.from({ length: 8 }, () => spr(NOTE_T[1], 0.7, 0.7));
const orbitNames = [0, 1, 2].map(() => spr(NAME_T, 1.95, 0.65));
const phones = [...LIS.map(() => 0), 0, 0].map(() => spr(PHONE, 0.56, 0.9));
const PHONE_AT = (() => { const a = LIS.map((p, i) => ({ who: listeners[i], t0: (i < 2 ? T.scroll6 + 0.1 + i * 0.25 : T.every6b - 0.15 + (i - 2) * 0.2) })); a.push({ who: sitters[0], t0: T.every6b }, { who: sitters[2], t0: T.feed6 + 0.05 }); return a; })();

// ───────────────────────── the big screen, drawn each frame: the busker's gig, a chart at the turn, the test, the feed, the questions, NOW PLAYING
const g0 = SCR.g, SWp = 1024, SHp = 768;
function eq(g, t, col, amp, noisy) {            // an equaliser: 22 bars
  const n = 22, w = 30, gap = 12, x0 = (SWp - n * (w + gap) + gap) / 2, base = 600;
  for (let i = 0; i < n; i++) { const h = noisy ? 40 + 230 * Math.abs(Math.sin(t * 17.3 + i * 2.7) * Math.sin(t * 5.1 + i * 1.3)) : 70 + amp * (0.5 + 0.5 * Math.sin(t * 7.0 + i * 0.55)) * (0.65 + 0.35 * Math.sin(t * 3.1 + i * 0.9));
    g.fillStyle = col; g.fillRect(x0 + i * (w + gap), base - h, w, h); }
}
function center(g, txt, y, font, col) { g.font = font; g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, SWp / 2, y); }
const FEED = ['trending', 'new post', 'in the news', 'a friend shared', 'trending again', 'new video', 'everyone is posting'];
function card(g, x, y, w, h, sub, glow = 0) { g.fillStyle = `rgba(26,32,56,${0.95})`; rr(g, x, y, w, h, 22); g.fill(); if (glow > 0) { g.strokeStyle = `rgba(247,166,0,${glow})`; g.lineWidth = 6; g.stroke(); }
  g.fillStyle = '#FFC84A'; g.beginPath(); g.arc(x + 70, y + h / 2, 42, 0, Math.PI * 2); g.fill(); g.fillStyle = '#7A4A00'; g.font = '900 50px Figtree'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', x + 70, y + h / 2 + 3);
  g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = '800 54px Figtree'; g.fillText(COIN, x + 132, y + h / 2 - 18); g.fillStyle = 'rgba(255,255,255,.6)'; g.font = '600 30px Inter'; g.fillText(sub, x + 134, y + h / 2 + 30);
  g.strokeStyle = '#3BE08E'; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); const sx = x + w - 230; [[0, 40], [40, 22], [80, 30], [120, 0], [160, 8], [200, -30]].forEach(([dx, dy], i) => i ? g.lineTo(sx + dx, y + h / 2 + dy) : g.moveTo(sx + dx, y + h / 2 + dy)); g.stroke(); }
function chart(g, t, upto, title, marker) {
  g.font = '700 30px Inter'; g.fillStyle = 'rgba(255,255,255,.7)'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(title, 46, 54);
  g.strokeStyle = 'rgba(120,140,190,.28)'; g.lineWidth = 2; for (let y = 160; y < 700; y += 110) { g.beginPath(); g.moveTo(40, y); g.lineTo(SWp - 40, y); g.stroke(); }
  const px = u => 60 + u * 900, py = u => 470 - 150 * Math.sin(u * 7.1 + 0.4) * 0.6 - 90 * Math.sin(u * 15.3) * 0.5 - 170 * u;
  g.strokeStyle = '#3BE08E'; g.lineWidth = 10; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); const N = 100;
  for (let i = 0; i <= N; i++) { const u = i / N * upto; i ? g.lineTo(px(u), py(u)) : g.moveTo(px(u), py(u)); } g.stroke();
  g.fillStyle = '#3BE08E'; g.beginPath(); g.arc(px(upto), py(upto), 13, 0, Math.PI * 2); g.fill();
  if (marker) { const u = upto; g.fillStyle = '#F7A600'; g.beginPath(); g.arc(px(u), py(u), 26, 0, Math.PI * 2); g.fill(); g.lineWidth = 6; g.strokeStyle = '#fff'; g.stroke(); g.font = '800 40px Inter'; g.fillStyle = '#F7A600'; g.textAlign = 'right'; g.fillText(marker, px(u) - 40, py(u) - 46); }
}
function drawScreen(t) {
  const g = g0; g.fillStyle = '#0E1426'; g.fillRect(0, 0, SWp, SHp);
  const fade = (a, b) => win(t, a, b, 0.12, 0.12);
  // the gig (before the turn): grey jitter a week ago, an amber song now; the day in the corner
  if (t < T.turn + 0.15 || (t > T.b12 - 0.1 && t < T.coin12 - 0.1)) {
    const nz = t < T.turn + 0.15 ? noiseAmt(t) : 0;
    center(g, '♪  LIVE IN THE SQUARE  ♪', 120, '900 64px Figtree', nz > 0.5 ? '#C9CFDA' : '#FFC84A');
    eq(g, t, nz > 0.5 ? '#8A93A6' : '#F7A600', 300, nz > 0.5);
    let d = 0; for (let k = 0; k < 7; k++) if (t >= dayT(k)) d = k;
    center(g, t < T.turn + 0.15 ? (t < T.now1 ? `${DAYS[d]} · 12:00` : 'TODAY · 12:00') : 'EVERY DAY · 12:00', 690, '700 40px Inter', 'rgba(255,255,255,.75)');
  }
  // the turn: a price chart (an example)
  else if (t < T.why + 0.05) chart(g, t, 0.15 + 0.82 * eo(seg(t, T.turn + 0.1, T.same2 + 0.3)), 'A COIN · AN EXAMPLE', null);
  // here's why: a classic test
  else if (t < T.b4 + 0.15) { center(g, 'A CLASSIC TEST', 330, '900 104px Figtree', '#FFC84A'); center(g, 'words people didn\'t know', 450, '700 44px Inter', 'rgba(255,255,255,.8)'); }
  // the word, shown again and again: 1, 2, 5, 10, then 25 times; then (sentence 5) it starts to sound good
  else if (t < T.b6 - 0.05) {
    const steps = [[T.saw4, 1], [T.words4, 2], [T.know4 - 0.1, 5], [T.up4, 10], [T.n25, 25]]; let n = 0; for (const [ts, k] of steps) if (t >= ts) n = k;
    const rate = n >= 25 ? 9 : n >= 10 ? 6 : n >= 5 ? 4 : 2.5, on = n === 0 ? 1 : 0.55 + 0.45 * (Math.sin(t * rate * Math.PI * 2) > -0.2 ? 1 : 0);
    g.globalAlpha = on; center(g, COIN, 330, '900 150px Figtree', '#FFFFFF'); g.globalAlpha = 1;
    center(g, 'a word you don\'t know', 186, '700 36px Inter', 'rgba(255,255,255,.6)');
    if (n) { g.fillStyle = n >= 25 ? '#F7A600' : 'rgba(255,255,255,.14)'; rr(g, SWp / 2 - 170, 470, 340, 92, 46); g.fill(); center(g, `seen ${n}×`, 518, '800 54px JBM', n >= 25 ? '#1C1300' : '#FFFFFF'); }
    const gm = seg(t, T.more5b - 0.1, T.good5 + 0.4);
    if (t > T.b5) { const x0 = 212, x1 = 812, y = 660; g.fillStyle = 'rgba(255,255,255,.18)'; rr(g, x0, y - 12, x1 - x0, 24, 12); g.fill();
      g.font = '700 34px Inter'; g.fillStyle = 'rgba(255,255,255,.7)'; g.textAlign = 'right'; g.fillText('bad', x0 - 22, y + 2); g.textAlign = 'left'; g.fillStyle = gm > 0.9 ? '#FFC84A' : 'rgba(255,255,255,.7)'; g.fillText('good', x1 + 22, y + 2);
      const xm = lerp(x0 + 120, x1 - 40, eo(gm)); g.fillStyle = '#F7A600'; g.beginPath(); g.arc(xm, y, 26, 0, Math.PI * 2); g.fill(); g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke(); }
  }
  // now scroll: the same coin, card after card, every day
  else if (t < T.b8 - 0.05) {
    const sp = 260 * t + 520 * eo(seg(t, T.scroll6, T.scroll6 + 0.8)); const ch = 200, off = sp % ch, base = Math.floor(sp / ch);
    for (let i = -1; i < 5; i++) { const y = 40 + i * ch - off; card(g, 60, y, SWp - 120, ch - 30, FEED[((base + i) % FEED.length + FEED.length) % FEED.length], t > T.b7 ? 0.5 + 0.5 * Math.sin(t * 6) : 0); }
    g.fillStyle = 'rgba(14,20,38,.85)'; g.fillRect(0, 0, SWp, 30); g.fillRect(0, SHp - 30, SWp, 30);
  }
  // so you buy it
  else if (t < T.rehook + 0.05) { chart(g, t, 0.97, `${COIN} · A MADE-UP COIN`, t > T.buy8 + 0.05 ? 'YOU BUY' : null); }
  // the rehook: what do you actually know about it?
  else if (t < T.study10 - 0.1) {
    const flip = seg(t, T.rehook + 0.05, T.rehook + 0.4), red = t > T.isnt;
    g.save(); g.translate(SWp / 2, 0); g.scale(Math.max(0.04, Math.abs(Math.cos(Math.PI * flip))), 1); g.translate(-SWp / 2, 0);
    if (flip < 0.5) card(g, 60, 284, SWp - 120, 200, 'trending', 0.6);
    else { center(g, COIN, 110, '900 108px Figtree', '#FFFFFF');
      const Q = [['what does it do?', T.knowing9 + 0.2], ['who is behind it?', T.name9 + 0.1], ['why did it go up?', T.feels9 + 0.1]];
      Q.forEach(([q, t0], i) => { const a = seg(t, t0, t0 + 0.25); if (a <= 0) return; g.globalAlpha = a; const y = 270 + i * 150; g.fillStyle = 'rgba(255,255,255,.08)'; rr(g, 70, y - 58, SWp - 140, 116, 24); g.fill();
        g.font = '700 50px Figtree'; g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(q, 110, y); g.font = '900 84px Figtree'; g.fillStyle = red ? '#FF5A4E' : '#FFC84A'; g.textAlign = 'right'; g.fillText('?', SWp - 110, y + 4); g.globalAlpha = 1; }); }
    g.restore();
  }
  // the proof (the panel below carries it): the screen shows the broker's name faintly
  else if (t < T.b12 - 0.1) { g.globalAlpha = 0.85; center(g, 'WHO OWNS IT?', 300, '900 96px Figtree', '#FFE1A0'); center(g, 'a broker\'s shares', 420, '700 48px Inter', 'rgba(255,255,255,.75)'); g.globalAlpha = 1; }
  // conviction: the coin card, glowing
  else if (t < T.b13 - 0.05) card(g, 60, 284, SWp - 120, 200, 'you believe in it', 0.6 + 0.4 * Math.sin(t * 5));
  // the end: the coin is the song now
  else { center(g, '♪  NOW PLAYING  ♪', 120, '900 64px Figtree', '#FFC84A'); center(g, COIN, 300, '900 130px Figtree', '#FFFFFF'); eq(g, t, '#F7A600', 220, false); center(g, 'on repeat', 690, '700 40px Inter', 'rgba(255,255,255,.75)'); }
  SCR.tx.needsUpdate = true;
}

// ───────────────────────── camera path (spherical keys around a target; `dn` puts the subject that many degrees below the middle of the frame)
const SC = [-25.6, SY, 0];
const CAM = [
  { t: 0, tg: [-6.4, 1.3, -0.5], d: 20.5, az: 60, el: 15.5, dn: 3.4 },                                 // frame 0: the square at lunchtime: the busker, you walking past, the café, the shops behind
  { t: 1.45, tg: [-5.7, 1.5, 0.1], d: 18.5, az: 65, el: 13, dn: 2.0 },                                // slowly pushing in, following you
  { t: T.now1 + 0.2, tg: [-3.9, 1.6, 1.1], d: 14.5, az: 79, el: 8.5, dn: 1.6, mv: 3 },               // "Now": you sing along
  { t: T.turn - 0.05, tg: [-4.0, 1.6, 1.0], d: 13.5, az: 82, el: 8, dn: 1.6 },
  { t: T.trades2 + 0.45, tg: [-22, 8.0, 0], d: 39, az: 90, el: 3.5, dn: -1.0, mv: 1 },              // the turn: the screen is a chart, you below it
  { t: T.why + 0.3, tg: [-22, 8.1, 0], d: 38, az: 90.5, el: 3.5, dn: -1.0 },
  { t: T.saw4, tg: SC, d: 32.5, az: 91, el: 2.5, dn: -3.6, mv: 1 },                                  // the test on the screen; the panel below
  { t: T.b5 + 0.2, tg: SC, d: 32, az: 90.2, el: 2.5, dn: -3.6 },
  { t: T.good5 + 0.6, tg: SC, d: 33.5, az: 89.2, el: 2.8, dn: -3.6 },
  { t: T.scroll6 + 0.5, tg: [-5.4, 2.3, -1.2], d: 17, az: 66, el: 13, dn: 1.2, mv: 1 },             // now scroll: phones in the square, the feed behind
  { t: T.feed6 + 0.3, tg: [-5.2, 2.3, -0.6], d: 18.5, az: 60, el: 13.5, dn: 1.2 },
  { t: T.know7, tg: [-3.4, 1.65, 1.4], d: 10.5, az: 80, el: 8.5, dn: 1.3, mv: 1 },                   // a coin you know: you and your phone
  { t: T.rehook - 0.05, tg: [-3.4, 1.65, 1.4], d: 10, az: 82, el: 8.5, dn: 1.3 },
  { t: T.rehook + 0.75, tg: SC, d: 30, az: 90, el: 1.8, dn: 0.5, mv: 3 },                          // the rehook: the card flips to questions
  { t: T.isnt + 0.25, tg: SC, d: 29, az: 89.6, el: 1.8, dn: 0.5 },
  { t: T.study10 + 0.4, tg: [-13.5, 3.6, -6.0], d: 33, az: 66, el: 13.5, dn: -6.0, mv: 1 },         // the proof: the broker's office in the square; the panel below
  { t: T.b12 - 0.2, tg: [-13.5, 3.6, -6.0], d: 34, az: 64, el: 14, dn: -6.0 },
  { t: T.catchy12 + 0.15, tg: [-8.8, 1.8, -2.2], d: 12.5, az: 70, el: 8, dn: 1.2, mv: 1 },          // catchy: the busker
  { t: T.conviction12 + 0.2, tg: [-3.5, 1.7, 1.3], d: 11, az: 84, el: 8, dn: 1.2, mv: 1 },          // conviction: you and your coin
  { t: T.maybe1 + 1.0, tg: [-3.6, 1.7, 1.3], d: 17, az: 80, el: 12, dn: 7.5, mv: 1 },                // the last card above, you below with the coin's name circling your head
  { t: DUR + 0.4, tg: [-3.6, 1.7, 1.3], d: 18.5, az: 81, el: 12.5, dn: 7.5 },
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

// ───────────────────────── overlay (banner, captions, labels, panels)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }      // screen positions are written as if there were no banner
const YMIN = SH ? 700 : 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1540) => place(e, c01((p[0] - 150) / 780) * 780 + 150, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);   // a label pinned to a point in the world (never under the banner or the captions)
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));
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
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
.tag.red{color:#fff;background:#E2473C;border-color:#E2473C;}
.tag.lg{font-size:26px;padding:13px 20px 12px;}
.day{font:800 46px/1 'JBM',monospace;letter-spacing:.04em;color:#fff;background:rgba(8,10,26,.82);border:2.5px solid rgba(255,225,160,.6);padding:14px 26px 12px;border-radius:999px;box-shadow:0 10px 30px rgba(5,7,20,.45);}
.day small{font:700 22px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#FFE1A0;margin-right:14px;vertical-align:8px;}
.day.now{background:#F7A600;color:#1C1300;border-color:#F7A600;}
.day.now small{color:#1C1300;}
.pnl{width:920px;box-sizing:border-box;padding:26px 40px 24px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.pnl .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#FFD27A;}
.pnl .sub{margin-top:14px;font:500 21px/1.3 'Inter',sans-serif;letter-spacing:.02em;color:rgba(255,255,255,.72);white-space:normal;}
.tp .plot{position:relative;margin:20px auto 40px;width:760px;height:250px;}
.tp .ax{position:absolute;left:96px;right:0;bottom:44px;height:2px;background:rgba(255,255,255,.3);}
.tp .ay{position:absolute;left:96px;top:6px;bottom:44px;width:2px;background:rgba(255,255,255,.3);}
.tp .yl{position:absolute;left:0;width:84px;text-align:right;font:700 21px/1 'Inter',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:rgba(255,255,255,.6);}
.tp .col{position:absolute;bottom:0;width:100px;margin-left:-50px;text-align:center;}
.tp .col .x{font:800 30px/1 'JBM',monospace;color:#fff;}
.tp .col .x.hi{color:#1C1300;background:#F7A600;border-radius:10px;padding:3px 6px;}
.tp .dot{position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;background:#F7A600;border:4px solid #fff;box-sizing:border-box;}
.tp .xl{position:absolute;left:96px;right:0;bottom:-36px;text-align:center;font:700 20px/1 'Inter',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.6);}
.tp .good{position:absolute;left:4px;top:-8px;font:800 30px/1 'Figtree',sans-serif;color:#1C1300;background:#F7A600;padding:8px 14px;border-radius:12px;}
.sp .rows{margin:20px auto 0;width:820px;}
.sp .row{display:grid;grid-template-columns:270px 1fr;align-items:center;column-gap:16px;margin:12px 0;}
.sp .row span{font:700 28px/1.1 'Figtree',sans-serif;color:#fff;text-align:right;}
.sp .row .bar{height:44px;border-radius:12px;background:rgba(255,255,255,.22);transform-origin:left center;}
.sp .row .bar.am{background:#F7A600;}
.sp .f{margin-top:18px;font:700 36px/1.2 'Figtree',sans-serif;color:#fff;}
.sp .f b{font:800 50px/1 'JBM',monospace;color:#FFC84A;margin:0 6px;}
.sp .f2{margin-top:10px;font:700 36px/1.2 'Figtree',sans-serif;color:#fff;}
.sp .f2 b{color:#1C1300;background:#C9CFDA;border-radius:12px;padding:2px 14px;font-weight:800;}
`}));
const youTag = mk('tag am', 'you'), dayEl = mk('day'), noiseTag = mk('tag grey', 'just noise'), singTag = mk('tag am lg', 'you sing along');
const chipTurn = mk('chip am', 'you · trading'), chartTag = mk('tag grey', 'a coin · an example');
const TP = mk('pnl tp', `<div class="t">a classic test · words people didn't know</div><div class="plot"><div class="ay"></div><div class="ax"></div><div class="yl" style="top:150px">bad</div><div class="xl">times seen</div>${[0, 1, 2, 5, 10, 25].map((n, i) => `<div class="col" style="left:${150 + i * 118}px"><div class="x${n === 25 ? ' hi' : ''}">${n}×</div></div><div class="dot" style="left:${150 + i * 118}px;top:${178 - [0, 22, 42, 66, 92, 124][i]}px"></div>`).join('')}<div class="good">good</div></div><div class="sub">the more often seen, the better the guessed meaning (the trend) · Zajonc, 1968</div>`);
const TPx = [...TP.querySelectorAll('.col')], TPd = [...TP.querySelectorAll('.dot')], TPg = TP.querySelector('.good');
const madeUpTag = mk('tag grey', 'a made-up coin'), dayEl2 = mk('day');
const feelsTag = mk('tag am lg', 'feels like one you know'), buyTag = mk('tag am lg', 'you buy');
const rehookChip = mk('chip am', 'it feels like you know it');
const SP = mk('pnl sp', `<div class="t">one study · Finland · all investors, 1995–2002</div><div class="rows"><div class="row"><span>its customers</span><div class="bar am"></div></div><div class="row"><span>everyone else</span><div class="bar"></div></div></div><div class="f">owned a broker's shares: more than <b>2×</b> as often</div><div class="f2">their returns in it: <b>no better</b></div><div class="sub">Keloharju, Knüpfer &amp; Linnainmaa · Review of Financial Studies, 2012</div>`);
const SPb = [...SP.querySelectorAll('.bar')], SPf = SP.querySelector('.f'), SPf2 = SP.querySelector('.f2'), SPs = SP.querySelector('.sub');
const brokerTag = mk('tag grey', 'a broker'), custTag = mk('tag grey', 'its customers');
const catchyTag = mk('tag am lg', 'catchy'), convTag = mk('tag am lg', 'conviction');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'The test: Zajonc, Journal of Personality and Social Psychology 1968. Customers: Finland 1995-2002,\nKeloharju, Knupfer & Linnainmaa, Review of Financial Studies 2012. The coin is made up. Not advice.';
const setTxt = (e, s) => { if (e.innerHTML !== s) e.innerHTML = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

function updateUI(t, Y) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  const head = [Y[0], 2.5, Y[1]];
  // the hook: you; the week flips (a week ago ... now); the noise
  putW(youTag, proj(...head), Math.max(win(t, -1, T.now1 - 0.05, 0.01, 0.15), win(t, T.end + 0.4, DUR + 1, 0.3, 0.2)), 1);
  { let d = 0; for (let k = 0; k < 7; k++) if (t >= dayT(k)) d = k; const now = t >= T.now1;
    setTxt(dayEl, now ? '<small>now</small>singing' : (d === 0 ? '<small>a week ago</small>' : '<small>day ' + (d + 1) + '</small>') + DAYS[d]); setCls(dayEl, 'abs day' + (now ? ' now' : ''));
    put(dayEl, W / 2, 1430, win(t, -1, T.turn - 0.1, 0.01, 0.2), now ? pop(t, T.now1) : 1 + 0.06 * Math.sin(Math.PI * seg(t, dayT(d), dayT(d) + 0.2))); }
  putW(noiseTag, proj(BK[0], 3.3, BK[1]), win(t, -1, T.now1 - 0.1, 0.01, 0.2), 1);
  putW(singTag, proj(Y[0], 3.05, Y[1]), win(t, T.singing1 - 0.05, T.turn - 0.05, 0.15, 0.2), pop(t, T.singing1 - 0.05));
  // the turn
  put(chipTurn, W / 2, 1430, win(t, T.trades2 - 0.1, T.why + 0.1, 0.2, 0.2), pop(t, T.trades2 - 0.1));
  // the test: times seen and the guessed meaning
  { const o = win(t, T.saw4 - 0.1, T.b6 - 0.15, 0.25, 0.3); const xs = [T.saw4, T.saw4 + 0.12, T.words4, T.know4 - 0.1, T.up4, T.n25];
    TPx.forEach((e, i) => { e.style.opacity = seg(t, xs[i] - 0.05, xs[i] + 0.2).toFixed(2); });
    const ds = [T.more5, T.seen5, T.word5, T.more5b, T.guessed5, T.good5 - 0.15]; TPd.forEach((e, i) => { const a = seg(t, ds[i] - 0.05, ds[i] + 0.2); e.style.opacity = a.toFixed(2); e.style.transform = `scale(${(0.6 + 0.4 * back(a)).toFixed(3)})`; });
    TPg.style.opacity = seg(t, T.good5 - 0.05, T.good5 + 0.25).toFixed(2); put(TP, W / 2, 1310, o, pop(t, T.saw4 - 0.1)); }
  // now scroll: a made-up coin; every day (the week flips again); every feed (the phones)
  putW(madeUpTag, proj(-25.6, SY + SHT / 2 + 0.9, 0), win(t, T.scroll6, T.every6 + 0.1, 0.2, 0.2), 1);
  { let d = 0; for (let k = 0; k < 7; k++) if (t >= day2T(k)) d = k; setTxt(dayEl2, '<small>every day</small>' + DAYS[d]);
    put(dayEl2, W / 2, 1430, win(t, T.day6 - 0.08, T.b7 + 0.05, 0.12, 0.2), 1 + 0.06 * Math.sin(Math.PI * seg(t, day2T(d), day2T(d) + 0.12))); }
  putW(feelsTag, proj(Y[0], 3.05, Y[1]), win(t, T.feels7 - 0.05, T.buy8 - 0.1, 0.15, 0.2), pop(t, T.feels7 - 0.05));
  putW(buyTag, proj(Y[0], 3.05, Y[1]), win(t, T.buy8 - 0.05, T.rehook + 0.3, 0.12, 0.2), pop(t, T.buy8 - 0.05));
  // the rehook
  put(rehookChip, W / 2, 412, win(t, T.feels9 - 0.1, T.isnt + 0.15, 0.18, 0.2), pop(t, T.feels9 - 0.1));
  // the proof: the broker's customers own its shares twice as often; their returns, no better
  { const o = win(t, T.study10 - 0.1, T.b12 + 0.75, 0.25, 0.3), a1 = eo(seg(t, T.customers10 - 0.05, T.customers10 + 0.45)), a2 = eo(seg(t, T.twice10 - 0.1, T.twice10 + 0.45));
    SPb[1].style.transform = `scaleX(${(0.36 * a1).toFixed(3)})`; SPb[0].style.transform = `scaleX(${(0.36 * a1 + 0.42 * a2).toFixed(3)})`;
    SPf.style.opacity = seg(t, T.twice10, T.twice10 + 0.3).toFixed(2); SPf2.style.opacity = seg(t, T.no11 - 0.1, T.no11 + 0.2).toFixed(2); SPs.style.opacity = seg(t, T.study10, T.study10 + 0.3).toFixed(2);
    if (t > T.no11 - 0.1) { SPb[0].style.opacity = (1 - 0.35 * seg(t, T.no11 - 0.1, T.no11 + 0.3)).toFixed(2); }
    put(SP, W / 2, 1250, o, pop(t, T.study10 - 0.1)); }
  { const bp = proj(BRK()[0], 5.6, -12.6); putW(brokerTag, bp, win(t, T.broker10 - 0.1, T.b11, 0.15, 0.2), pop(t, T.broker10 - 0.1)); }
  { const c = custAt(t, 0); if (c) putW(custTag, proj(c[0], 2.9, c[1]), win(t, T.customers10 - 0.05, T.b11 + 0.3, 0.15, 0.2), pop(t, T.customers10 - 0.05)); else custTag.style.opacity = 0; }
  // the ending: catchy (the busker), conviction (you)
  putW(catchyTag, proj(BK[0], 3.1, BK[1]), win(t, T.catchy12 - 0.1, T.b12 + 1.9, 0.12, 0.2), pop(t, T.catchy12 - 0.1));
  putW(convTag, proj(Y[0], 3.05, Y[1]), win(t, T.conviction12 - 0.1, T.maybe1 - 0.1, 0.12, 0.2), pop(t, T.conviction12 - 0.1));
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 790, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function custAt(t, i) {                                     // the broker's customers walk out of its door with a share each: [x, z, walking]
  const t0 = T.broker10 - 0.6 + i * 0.7; if (t < t0 || t > T.b12 + 0.5) return null; const u = seg(t, t0, t0 + 3.6);
  const [bx, bz] = BRK(); return [bx - 1.2 + i * 1.6 + 1.5 * u, bz + 0.6 + 4.2 * eo(u), u < 1 ? 1 : 0];
}
function placePerson(m, x, z, moving, t, ph, vis = 1, lift = 0) {
  m.visible = vis > 0.01; if (!m.visible) return; m.position.set(x, 0.02 + lift + Math.abs(Math.sin(t * 9 + ph)) * 0.09 * moving, z); m.scale.setScalar((m.userData.s0 ?? 1) * Math.max(0.001, vis));
}
const faceTo = (m, dx, dz) => { m.rotation.y = Math.atan2(-dz, dx); };
function renderAt(t) {
  const s = skyAt(t);
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  drawScreen(t);
  const sing = t >= T.now1 && t < T.turn + 0.2, sing2 = t > T.b12 && t < T.coin12, phoneOn = t > T.scroll6 && t < T.rehook + 0.6 || t > T.coin12 - 0.1 && t < T.b13 + 0.3;
  // you: walking in (a week ago), stopping to sing (now); later looking at the screen, at your phone, singing again at the end
  { const [x, z] = YPATH(t), walking = t < T.now1 - 0.15; you.position.set(x, 0.02 + (sing || sing2 ? Math.abs(Math.sin(t * 6.5)) * 0.06 : 0), z);
    if (walking) { faceTo(you, YSTOP[0] - x + 0.001, YSTOP[1] - z); you.userData.pose(t * 9, 0.6, 0.06); }
    else { you.userData.pose(0, 0, 0); const lookScreen = t > T.turn && t < T.scroll6 || t > T.rehook && t < T.b12 - 0.1; const ry = lookScreen ? Math.PI - 0.08 : 0.25 + 0.1 * Math.sin(t * 0.8);
      you.rotation.y = lerp(you.rotation.y, ry, 1); }
    const [a0, a1] = you.userData.arms;
    if (sing || sing2) { a0.rotation.z = 2.5 + 0.35 * Math.sin(t * 6.5); a1.rotation.z = -0.25 + 0.15 * Math.sin(t * 6.5 + 1); }
    else if (phoneOn) { a1.rotation.z = 1.45 + (t > T.buy8 && t < T.buy8 + 0.4 ? 0.25 * Math.sin(Math.PI * seg(t, T.buy8, T.buy8 + 0.4)) : 0); a0.rotation.z = 0.15; }
    else if (!walking) { a0.rotation.z = 0.12; a1.rotation.z = 0.12; }
    youPhone.visible = phoneOn; youRing.position.set(x, 0.05, z); youRing.scale.setScalar(1.2 + 0.08 * Math.sin(t * 5)); YOU_MAT.emissiveIntensity = 0.14 + 0.25 * (s.glow || 0); }
  // the busker: strumming all the time (he stops for the rehook)
  { const play = !(t > T.rehook && t < T.isnt + 0.4); const [a0, a1] = busker.userData.arms; a0.rotation.z = 1.05; a1.rotation.z = 0.75 + (play ? 0.28 * Math.sin(t * 15) : 0); busker.rotation.y = 0.15 * Math.sin(t * 0.7); busker.position.y = 0.02 + (play ? Math.abs(Math.sin(t * 3.7)) * 0.04 : 0); }
  // listeners: face the busker; sway once it's a song; look up at the screen from the turn; at their phones on "every feed"
  listeners.forEach((m, i) => { const [x, z] = LIS[i], song = t >= T.now1 - 0.1 + i * 0.12; placePerson(m, x, z, 0, t, i, 1, song ? Math.abs(Math.sin(t * 6.5 + i)) * 0.05 : 0);
    if (t > T.turn + 0.2 && t < T.b12) faceTo(m, -25 - x, -z * 0.3); else faceTo(m, BK[0] - x, BK[1] - z); m.rotation.z = song && t < T.turn ? 0.06 * Math.sin(t * 3.2 + i) : 0; });
  sitters.forEach((m, i) => { const [x, z, dx, ry] = SITS[i]; placePerson(m, x + dx, z, 0, t, i, 1, -0.32 + (t >= T.now1 + 0.2 + i * 0.1 && t < T.turn ? Math.abs(Math.sin(t * 6.5 + i)) * 0.04 : 0)); m.rotation.y = ry + 0.15 * Math.sin(t * 0.7 + i); });
  walkers.forEach((m, i) => { const w = WALK[i], L = Math.hypot(w.x1 - w.x0, w.z1 - w.z0), dist = ((t * w.sp + w.ph * 7) % (L + 6)) - 3, u = c01(dist / L);
    m.visible = dist > -2 && dist < L + 2; m.position.set(lerp(w.x0, w.x1, u), 0.02, lerp(w.z0, w.z1, u)); faceTo(m, w.x1 - w.x0, w.z1 - w.z0); m.userData.pose(t * 8 + i, 0.6, 0.05); });
  custs.forEach((m, i) => { const c = custAt(t, i); m.visible = !!c; if (!c) return; m.position.set(c[0], 0.02, c[1]); faceTo(m, 0.4, 1); m.userData.pose(t * 8 + i, 0.55 * c[2], 0.05); m.userData.arms[1].rotation.z = 1.2; });
  // the busker's stream: noise a week ago, notes now, coins at the turn, nothing on the rehook
  { let k = 0;
    for (const n of NOTES) { const x = t - n.tb; if (x < 0 || x > n.life) continue; if (k >= notePool.length) break; const m = notePool[k++]; const u = x / n.life;
      const type = t < T.now1 ? (n.r3 < noiseAmt(t) ? 'noise' : 'note') : (n.tb > T.turn - 0.3 && n.tb < T.why) || (n.tb > T.coin12 - 0.3 && n.tb < T.b13 - 0.3) ? 'coin' : 'note';
      m.material.map = (type === 'noise' ? NOISE_T : type === 'coin' ? COIN_T : type === 'name' ? NAME_T : NOTE_T[n.r1 < 0.5 ? 0 : 1]).tx;
      const sc = type === 'name' ? [1.6, 0.53] : type === 'noise' ? [1.05, 1.05] : [0.82, 0.82]; m.scale.set(sc[0] * (0.85 + 0.3 * n.r2), sc[1] * (0.85 + 0.3 * n.r2), 1);
      m.position.set(GTR[0] + (1.2 + 2.6 * n.r1) * u + 0.35 * Math.sin(x * 2.4 + n.r2 * 6), GTR[1] + 3.6 * u + 0.25 * Math.sin(x * 3 + n.r1 * 5), GTR[2] + (n.r2 - 0.5) * 3.6 * u + (type === 'noise' ? 0.25 * Math.sin(x * 23) : 0));
      m.material.opacity = Math.min(1, x / 0.2) * (1 - sm(0.7, 1, u)); m.material.rotation = type === 'noise' ? 0.4 * Math.sin(x * 9) : 0.25 * Math.sin(x * 2 + n.r1 * 4); m.visible = true; }
    for (; k < notePool.length; k++) notePool[k].visible = false; }
  // notes from your head while you sing
  { const [x, z] = YPATH(t); let k = 0;
    for (const tb of HEAD_NOTES) { const d = t - tb; if (d < 0 || d > 1.7 || k >= headPool.length) continue; const m = headPool[k++]; const u = d / 1.7, r = (tb * 7.3) % 1;
      m.position.set(x + 0.6 * u + 0.2 * Math.sin(d * 3 + r * 6), 2.35 + 1.5 * u, z + (r - 0.5) * 1.4 * u); m.material.opacity = Math.min(1, d / 0.15) * (1 - sm(0.65, 1, u)); m.visible = true; }
    for (; k < headPool.length; k++) headPool[k].visible = false;
    // the coin's name circling your head (stuck in your head)
    orbitNames.forEach((m, i) => { const o = seg(t, T.b13 + i * 0.25, T.b13 + 0.5 + i * 0.25); m.visible = o > 0.01; if (!m.visible) return; const a = t * 1.7 + i * 2.094;
      m.position.set(x + 1.05 * Math.cos(a), 2.55 + 0.12 * Math.sin(t * 2 + i), z + 1.05 * Math.sin(a)); m.material.opacity = o; }); }
  // phones on "every feed": a floating screen above each head, the same coin
  phones.forEach((m, i) => { const p = PHONE_AT[i]; const vis = win(t, p.t0, T.rehook + 0.25, 0.2, 0.25); m.visible = vis > 0.01; if (!m.visible) return; const w = p.who;
    m.position.set(w.position.x + 0.15, w.position.y + 2.55 * (w.userData.s0 ?? 1), w.position.z); m.material.opacity = vis; const sc = 0.82 + 0.18 * back(c01((t - p.t0) / 0.3)); m.scale.set(0.62 * sc, 1.0 * sc, 1); });
  setCamera(t);
  dome.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(140, Math.max(16, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 380, camTg.y + sd[1] * 380, camTg.z + sd[2] * 380);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t, YPATH(t));
}
window.camCheck = () => {
  const boxes = SOLIDS.map(([x0, x1, z0, z1, h]) => [x0, x1, z0, z1, 0, h, 'building']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (c.x > x0 - 0.7 && c.x < x1 + 0.7 && c.z > z0 - 0.7 && c.z < z1 + 0.7 && c.y > y0 - 0.7 && c.y < y1 + 0.7) { hit = nm; break; }
    for (const [x, z] of LIS.concat(TABLES, [BK, YSTOP])) if (!hit && Math.hypot(c.x - x, c.z - z) < 0.9 && c.y < 3.4) hit = 'person';
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
// sound cues: the days flipping, the notes (noise / song), the phones lighting up, the buy, the customers
window.CUES = { T, DUR, open: OPEN, arm: 'N', days: DAYS.map((_, k) => r3(dayT(k))), days2: DAYS.map((_, k) => r3(day2T(k))), phones: PHONE_AT.map(p => r3(p.t0)).sort((a, b) => a - b),
  cust: [0, 1].map(i => r3(T.broker10 - 0.6 + i * 0.7)), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '900 64px Figtree', '900 104px Figtree', '900 150px Figtree', '800 54px Figtree', '700 50px Figtree', '800 46px JBM', '800 54px JBM', '800 30px JBM', '800 50px JBM', '700 22px Inter', '700 23px Inter', '700 30px Inter', '600 30px Inter', '700 44px Inter', '500 21px Inter', '900 80px Fraunces', '700 38px Figtree', '700 36px Figtree', '700 28px Figtree', '600 34px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
