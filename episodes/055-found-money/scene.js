// Found Money (episode 55, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video, a sunny shopping street at lunchtime. The picture changes meaning, not place: you pull a twenty out of your coat and spend it
// at three stalls before the clock strikes twelve; at the turn a price board rises over the shops and pays out a winning trade; two glass jars rise in the street
// (PAY and FOUND: money filed by where it came from), the found jar empties into the stalls, refills from the board, feeds a bigger next trade; ten trades on the
// board leave twenty dollars; the sun goes down on the street and both jars say the same thing.
import * as THREE from 'three';
import { SKIN, MAT, GOLD, rng, GB, person, house, stall, lamp, bushTree, savingsJar, BILL, CUP } from './kit.js';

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
const R = rng(20261208);
const OPEN = Object.assign({ words: 'scene', text: 'banner', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
// text: banner → the headline sits at y 205-430 for the whole video; everything else in the top band moves down by SH so nothing sits under it.
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                                     // the second event: the twenty starts to go (the first purchase)
  twenty: wt(1, 'twenty') - 0.05, coat: wt(1, 'coat') - 0.1, gone: wt(1, 'gone') - 0.05, lunch: wt(1, 'lunch') - 0.1,
  turn: S(2) - 0.05, same: wt(2, 'same') - 0.1, winning: wt(2, 'winning') - 0.1, trade: wt(2, 'trade') - 0.1,
  why: S(3) - 0.05, head: wt(4, 'head') - 0.1, jars: wt(4, 'jars') - 0.15, where: wt(4, 'where') - 0.1, came: wt(4, 'came') - 0.1,
  b5: S(5) - 0.05, study: wt(5, 'study') - 0.1, spent: wt(5, 'spent') - 0.1, four: wt(5, 'four') - 0.1, bonus: wt(5, 'bonus') - 0.1, rebate: wt(5, 'rebate') - 0.1,
  b6: S(6) - 0.05, win6: wt(6, 'winning') - 0.1, goes: wt(6, 'goes') - 0.1, jar6: wt(6, 'jar') - 0.1, markets: wt(6, "market's") - 0.1,
  b7: S(7) - 0.05, next: wt(7, 'next') - 0.1, bigger: wt(7, 'bigger') - 0.1,
  rehook: S(8) - 0.05, free: wt(8, 'free') - 0.1, isnt: wt(9, "isn't") - 0.08,
  b10: S(10) - 0.05, risk: wt(10, 'risk') - 0.1, tenD: wt(10, 'ten', 0) - 0.1, trade10: wt(10, 'trade') - 0.1, six: wt(10, 'six') - 0.1, ten10: wt(10, 'ten', 1) - 0.1,
  b11: S(11) - 0.05, ten11: wt(11, 'Ten') - 0.1, leave: wt(11, 'leave') - 0.1, twenty11: wt(11, 'twenty') - 0.1,
  b12: S(12) - 0.05, tw1: wt(12, 'twenty', 0) - 0.1, coat12: wt(12, 'coat') - 0.1, free12: wt(12, 'free') - 0.1, tw2: wt(12, 'twenty', 1) - 0.1, took: wt(12, 'took') - 0.1, ten12: wt(12, 'ten') - 0.1, trades12: wt(12, 'trades') - 0.1,
  b13: S(13) - 0.05, maybe1: wt(13, 'Maybe', 0) - 0.1, never: wt(13, 'never') - 0.1, maybe2: wt(13, 'Maybe', 1) - 0.1, yours: wt(13, 'yours') - 0.1,
  end: E(13),
};
T.use = T.end + 0.3;
// three purchases on the beat: coffee, cake, a balloon (5 + 7 + 8 = the twenty), gone by "gone"
T.buy = [T.beat2, T.beat2 + 0.45, Math.min(T.beat2 + 0.9, T.gone - 0.25)];
// ten trades tick onto the board and the strip, from "trade" to "ten."
const SEQ = 'GGRGRGGRGR';
const TT = [...SEQ].map((c, i) => T.trade10 + 0.15 + i * (T.ten10 + 0.2 - T.trade10 - 0.15) / 9);
// "leave you": each loss takes out one win (red i with the green just before it)
const PAIRS = (() => { const used = new Set(), out = []; [...SEQ].forEach((c, i) => { if (c !== 'R') return; for (let j = i - 1; j >= 0; j--) if (SEQ[j] === 'G' && !used.has(j)) { used.add(j); out.push([j, i]); return; } }); return out; })();
const PAIR_T = PAIRS.map((p, k) => T.leave + 0.05 + k * 0.16);
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 90, 620);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.5, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 28, 52, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.5, 0, 0.1, 48, 24, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.6, 0xA98AC0, 0x8A5A44, 1.25, 0.12, 0.45, 66, 11, 0xFFB060, 50),
};
// lunchtime when you find the twenty, a golden afternoon while the jars fill and empty, sunset on the last line
const SKY = [[0, 'DAY'], [T.b6, 'DAY'], [T.rehook - 0.4, 'GOLDEN'], [T.b12 - 0.5, 'GOLDEN'], [T.b13 + 0.8, 'SUNSET'], [DUR + 1, 'SUNSET']];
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

// ───────────────────────── the street: shops along -z (fronts facing +z), stalls on the pavement, a road for walking, a clock
const ZS = -12.6, ZST = -8.3;                     // shop row centre, stall line
const YOU0 = [0.6, 0, -5.3], YOU1 = [0.6, 0, 1.75];   // where you stand, facing the stalls (-z); where you end up, in front of the jars
const YP = [...YOU0];                              // where you are in the frame being drawn (set by youAt at the start of every frame)
function youAt(t) { const u = eio(seg(t, T.b11 - 0.1, T.b12 - 0.35)); YP[0] = lerp(YOU0[0], YOU1[0], u); YP[2] = lerp(YOU0[2], YOU1[2], u); YP[1] = 0; return u; }
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xD9CDB4 })); floor.receiveShadow = true; scene.add(floor);
const world = new GB();
world.box(160, 0.04, 5.0, 0xE9E1CF, 0, 0.02, -8.0);                                    // pavement in front of the shops
world.box(160, 0.04, 9.6, 0xCFC2A6, 0, 0.015, 0.2);                                     // the pedestrian street
for (let i = -40; i <= 40; i++) { world.box(0.06, 0.05, 9.6, 0xC2B597, i * 2.0, 0.02, 0.2); }      // paving joints
for (let i = -40; i <= 40; i++) world.box(0.05, 0.05, 5.0, 0xD8CFBA, i * 1.6, 0.03, -8.0);
world.box(160, 0.12, 0.3, 0xBDB29A, 0, 0.06, -5.45); world.box(160, 0.12, 0.3, 0xBDB29A, 0, 0.06, 5.1);
world.box(160, 0.04, 6, 0xE4DBC6, 0, 0.02, 8.2);                                         // far pavement
const SHOPC = [0xE58F6A, 0xF2D49A, 0x8FC1D6, 0xE7B7C8, 0xB9D59A, 0xF0C27A, 0x9FB4E0, 0xE8A07A, 0xF4E3B5, 0xA8D0C0, 0xD99A8A, 0xC9B6E2];
const AWN = [0xC8423A, 0x2F6FB8, 0x2FA39A, 0xF2B134, 0x7A4FA0, 0xD94F70];
{ let x = -46, k = 0; while (x < 46) { const w = 6.4 + R() * 2.6, h = 6.2 + R() * 3.4; const m = house(w, h, 5, { front: 1, rand: R, color: SHOPC[k % SHOPC.length], roof: [0x5A5E6C, 0x8C4A36, 0x4A5A6C][k % 3], shop: true });
    m.position.set(x + w / 2, 0, ZS); scene.add(m);
    const a = new GB(); for (let i = 0; i < 6; i++) a.box(w * 0.8 / 6, 0.08, 1.4, i % 2 ? 0xF6EFE2 : AWN[k % AWN.length], -w * 0.4 + (i + 0.5) * w * 0.8 / 6, 2.55, 3.15, 0.42, 0, 0); const am = a.mesh(); am.position.set(x + w / 2, 0, ZS); scene.add(am);
    x += w + 0.25; k++; } }
// the near side (behind the camera) stays open: low planters only, so the camera can always see the street
for (let x = -30; x <= 30; x += 7.5) { world.box(2.4, 0.55, 1.0, 0xB8A888, x + 2, 0.27, 7.4); world.box(2.2, 0.12, 0.8, 0x5E7A3A, x + 2, 0.6, 7.4); }
scene.add(world.mesh());
// trees and lamps along the pavement
for (const [x, z] of [[-14.5, -6.6], [-8.8, -6.6], [11.8, -6.6], [17.5, -6.6], [-22, -6.6], [24, -6.6]]) { const g = bushTree(4.4, R); g.position.set(x, 0, z); scene.add(g); }
for (const [x, z] of [[-11.6, -5.9], [14.6, -5.9], [-25, -5.9]]) { const m = lamp(5.6); m.position.set(x, 0, z); m.rotation.y = -Math.PI / 2; scene.add(m); }
// stalls: coffee, cake, balloons (counters face the street)
const STALL = [[-3.3, ZST, 0x6B4A2E, 0xF6EFE2, [0x6B4A2E, 0xF6EFE2, 0x8A5A34]], [0.6, ZST, 0xD94F70, 0xF6EFE2, [0xF6C6D8, 0xFFF4E0, 0xD94F70]], [4.5, ZST, 0x2F6FB8, 0xF2B134, []]];
const keepers = [];
STALL.forEach(([x, z, c1, c2, goods], i) => { const m = stall(c1, c2, goods); m.position.set(x, 0, z); scene.add(m);
  const k = person({ robe: [0x3B6FB8, 0x7A4FA0, 0x4C9A62][i], skin: SKIN[(i * 2) % 5], short: [0x2A1E16, 0x6B4A2E, 0x1C1C22][i], apron: true }); k.position.set(x, 0, z - 0.95); k.rotation.y = -Math.PI / 2; scene.add(k); keepers.push(k); });
// the balloon stall's bunch of balloons
const BCOL = [0xFF5A4E, 0x3BA0FF, 0xF7C531, 0x3BE08E, 0xD94F70, 0x9A6BFF];
const bunch = new GB(); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, r = 0.45 + (i % 3) * 0.22, y = 3.6 + (i % 4) * 0.35; bunch.ball(0.34, 1, BCOL[i % BCOL.length], STALL[2][0] + Math.cos(a) * r, y, ZST - 0.2 + Math.sin(a) * r * 0.6, 1, 1.15, 1); bunch.box(0.02, y - 1.0, 0.02, 0xEEEEEE, STALL[2][0] + Math.cos(a) * r * 0.5, 1.0 + (y - 1.0) / 2, ZST - 0.2 + Math.sin(a) * r * 0.3); }
scene.add(bunch.mesh());
// a big cup and a cake on the first two stalls (signs you can read at a glance)
{ const b = new GB(); b.cyl(0.36, 0.3, 0.62, 10, 0xFAF6EE, STALL[0][0], 3.45, ZST + 0.2); b.cyl(0.37, 0.37, 0.1, 10, 0x6B4A2E, STALL[0][0], 3.8, ZST + 0.2); b.add(new THREE.TorusGeometry(0.16, 0.05, 5, 10), 0xFAF6EE, new THREE.Matrix4().makeTranslation(STALL[0][0] + 0.38, 3.45, ZST + 0.2));
  b.cyl(0.5, 0.5, 0.36, 12, 0xF6C6D8, STALL[1][0], 3.1, ZST + 0.2); b.cyl(0.5, 0.5, 0.06, 12, 0xFFF4E0, STALL[1][0], 3.3, ZST + 0.2); b.cyl(0.36, 0.36, 0.3, 12, 0xF6C6D8, STALL[1][0], 3.45, ZST + 0.2); b.ball(0.08, 0, 0xD8302C, STALL[1][0], 3.68, ZST + 0.2);
  b.cyl(0.05, 0.05, 2.4, 5, 0x5A5F66, STALL[0][0], 2.4, ZST + 0.2); b.cyl(0.05, 0.05, 2.4, 5, 0x5A5F66, STALL[1][0], 2.2, ZST + 0.2); scene.add(b.mesh()); }
// the street clock: a post, a round face toward the street, two hands that reach twelve on "lunch"
const CLK = [2.55, 4.7, -9.5];
{ const b = new GB(); b.cyl(0.13, 0.17, CLK[1], 8, 0x2C3A34, CLK[0], CLK[1] / 2, CLK[2]); b.cyl(0.95, 0.95, 0.26, 20, 0x2C3A34, CLK[0], CLK[1] + 0.7, CLK[2], Math.PI / 2, 0, 0); b.cyl(0.82, 0.82, 0.3, 20, 0xFBF6E8, CLK[0], CLK[1] + 0.7, CLK[2] + 0.01, Math.PI / 2, 0, 0);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; b.box(0.06, i % 3 ? 0.1 : 0.2, 0.04, 0x2C3A34, CLK[0] + Math.sin(a) * 0.66, CLK[1] + 0.7 + Math.cos(a) * 0.66, CLK[2] + 0.17, 0, 0, -a); }
  b.cone(0.25, 0.4, 8, 0x2C3A34, CLK[0], CLK[1] + 1.78, CLK[2]); scene.add(b.mesh()); }
const handM = new THREE.MeshBasicMaterial({ color: 0x15181E });
const hrH = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.42, 0.03).translate(0, 0.19, 0), handM), mnH = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.62, 0.03).translate(0, 0.29, 0), handM);
for (const h of [hrH, mnH]) { h.position.set(CLK[0], CLK[1] + 0.7, CLK[2] + 0.2); scene.add(h); }

// ───────────────────────── people: walkers, customers, you
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
const walkers = [];
const LANESZ = [-3.4, 4.3, -6.35, 6.1, -3.9];             // clear of the jars (z -2 to 1.2), the next-trade stack and the spot in front of the jars where you end up
for (let i = 0; i < 26; i++) { const z = LANESZ[i % 5] + (R() - 0.5) * 0.4, v = (i % 2 ? 1 : -1) * (0.9 + R() * 0.6); const m = person({ robe: TOPS[Math.floor(R() * TOPS.length)], skin: SKIN[Math.floor(R() * SKIN.length)], short: HAIR[Math.floor(R() * HAIR.length)], s: 0.92 + R() * 0.12, dress: R() < 0.3 });
  scene.add(m); walkers.push({ m, z, v, x0: i < 6 ? -4.5 + i * 2.1 : -30 + R() * 60, ph: R() * 6.28 }); }      // the first six are in the cover shot
const wrapX = x => { const L = 64; return ((x + 32) % L + L) % L - 32; };
// nobody walks between the camera and you while the twenty is being spent (1.2-4.6 s): walkers in front of you start farther off
for (const [i, w] of walkers.entries()) { if (w.z < YOU0[2] + 0.5) continue; if (i < 6) w.v = Math.sign(w.x0 - 0.9 || 1) * Math.abs(w.v);
  for (let k = 0; k < 12; k++) { let hit = false; for (let t = 1.2; t <= 4.6; t += 0.1) if (Math.abs(wrapX(w.x0 + w.v * t) - 0.9) < 4.6) { hit = true; break; } if (!hit) break; w.x0 += 3.1 * Math.sign(w.v || 1); } }
// two customers waiting at the coffee and balloon stalls
for (const [x, z, r] of [[-4.0, ZST + 1.35, 0.5], [5.3, ZST + 1.4, -0.4]]) { const m = person({ robe: TOPS[Math.floor(R() * TOPS.length)], skin: SKIN[Math.floor(R() * SKIN.length)], short: HAIR[Math.floor(R() * HAIR.length)] }); m.position.set(x, 0, z); m.rotation.y = Math.PI / 2 + r; scene.add(m); }
// you: the amber one in the coat, a ring on the ground, a tag
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const youG = new THREE.Group(); { const p = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, collar: 0xC77F00 }); p.material = YOU_MAT; youG.add(p);
  const c = new GB(); c.box(0.06, 0.5, 0.06, 0xB86E00, 0.2, 0.8, 0.24); c.box(0.06, 0.5, 0.06, 0xB86E00, 0.2, 0.8, -0.24); c.box(0.08, 0.12, 0.22, 0xB86E00, 0.27, 0.62, 0.2); youG.add(c.mesh()); }       // coat edges and a pocket
youG.rotation.y = Math.PI / 2; youG.position.set(...YOU0); scene.add(youG);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false })); scene.add(youRing);
// the twenty: a green note in your hand from frame 0 (it flutters), gone at the first purchase
const billM = new THREE.Mesh(BILL, MAT); billM.scale.setScalar(0.36); scene.add(billM);
// you face the street (and the camera) with the note, spin to the stalls on the beat, turn back to the jars, face the camera again for "the twenty in your coat"
function youRot(t) {
  if (t < 1.22) return -Math.PI / 2;
  if (t < T.why + 0.2) return lerp(-Math.PI / 2, Math.PI / 2, eio(seg(t, 1.22, 1.55)));
  return lerp(Math.PI / 2, 1.5 * Math.PI, eio(seg(t, T.why + 0.2, T.why + 0.75)));
}
// what the twenty bought: a coffee, a cake box, a balloon on a string
const cupG = new THREE.Group(); { const b = new GB(); b.cyl(0.13, 0.1, 0.26, 9, 0xFAF6EE, 0, 0.13, 0); b.cyl(0.14, 0.14, 0.05, 9, 0x6B4A2E, 0, 0.27, 0); b.cyl(0.135, 0.12, 0.08, 9, 0xC9A06A, 0, 0.12, 0); cupG.add(b.mesh()); } scene.add(cupG);
const cakeG = new THREE.Group(); { const b = new GB(); b.box(0.42, 0.28, 0.42, 0xFFF4E0, 0, 0.14, 0); b.box(0.44, 0.05, 0.12, 0xD94F70, 0, 0.29, 0); b.box(0.12, 0.05, 0.44, 0xD94F70, 0, 0.29, 0); cakeG.add(b.mesh()); } scene.add(cakeG);
const balG = new THREE.Group(); { const b = new GB(); b.ball(0.36, 1, 0xFF5A4E, 0, 0, 0, 1, 1.18, 1); b.cone(0.07, 0.12, 5, 0xD8302C, 0, -0.45, 0, Math.PI, 0, 0); balG.add(b.mesh()); } scene.add(balG);
const strG = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1, 0.02), new THREE.MeshBasicMaterial({ color: 0xF2F2F2 })); scene.add(strG);
const handPt = () => [YOU0[0] + 0.05, 1.05, YOU0[2] - 0.42];                     // in front of you, at hand height (you face -z)

// ───────────────────────── the price board over the shops (it rises at the turn) and its candles
const BX = 0.8, BZ = -10.7, BY = 11.0, BW = 15, BH = 5.4, NB = 17;
const boardG = new THREE.Group(); { const b = new GB(); b.box(BW, BH, 0.4, 0x121624, 0, 0, 0); b.box(BW + 0.6, 0.4, 0.6, 0x3A4156, 0, BH / 2 + 0.1, 0); b.box(BW + 0.6, 0.4, 0.6, 0x3A4156, 0, -BH / 2 - 0.1, 0); for (const s of [-1, 1]) b.box(0.4, BH + 0.6, 0.6, 0x3A4156, s * (BW / 2 + 0.1), 0, 0);
  for (const s of [-0.62, 0.62]) b.box(0.5, 12, 0.5, 0x5A5F66, s * BW * 0.6, -BH / 2 - 6, -0.6);
  for (let k = 1; k < 4; k++) b.box(BW - 0.8, 0.04, 0.05, 0x2A3146, 0, -BH / 2 + k * BH / 4, 0.22);
  const m = b.mesh(); m.castShadow = false; boardG.add(m); }
boardG.position.set(BX, BY, BZ); scene.add(boardG);
const GREEN = new THREE.Color(0x2FD27F), RED = new THREE.Color(0xFF5A4E);
// candles: a resting tape on the left, the big win at the turn, the second win in S6, then the ten trades from S10 on the right
const CAN = [];
{ const base = [[0, -0.6, -0.2], [0, -0.2, -0.5], [1, -0.5, 0.1], [0, 0.1, -0.3], [1, -0.3, 0.3]];
  const mk = (i, up, v0, v1, tIn, big = false) => { const mat = new THREE.MeshBasicMaterial({ color: up ? 0x2FD27F : 0xFF5A4E, toneMapped: false }); const body = new THREE.Mesh(new THREE.BoxGeometry(big ? 0.85 : 0.62, 1, 0.3), mat), wick = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1, 0.08), mat);
    const x = -BW / 2 + 1.2 + i * ((BW - 2.4) / (NB - 1)); body.position.set(x, 0, 0.32); wick.position.set(x, 0, 0.3); boardG.add(body, wick); const c = { body, wick, mat, up, v0, v1, tIn, x }; CAN.push(c); return c; };
  base.forEach(([up, a, b], i) => mk(i, up, a * 2.0, b * 2.0, -1));
  CAN.win1 = mk(5, 1, 0.5, 2.25, T.winning, true);                          // the winning trade (+$20) at the turn
  CAN.win2 = mk(6, 1, 0.3, 2.2, T.win6, true);                              // S6: another winning trade goes in the jar
  let v = -1.6; [...SEQ].forEach((c, i) => { const nv = v + (c === 'G' ? 0.62 : -0.62); mk(7 + i, c === 'G' ? 1 : 0, v, nv, TT[i]); v = nv; });
}
const candleTop = c => [BX + c.x, BY + Math.max(c.v0, c.v1), BZ + 0.4];

// ───────────────────────── the two jars (they rise on "jars"): PAY on the left, FOUND on the right; coin levels inside
const JR = 1.55, JH = 3.4, JPH = 0.75;
const JAR = { pay: [-2.2, 0, -0.4], found: [3.4, 0, -0.4] };
const JGLASS = new THREE.MeshLambertMaterial({ color: 0xDDF3FF, emissive: 0x6FA8C8, emissiveIntensity: 0.18, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide });
const jars = {}; for (const k of ['pay', 'found']) { const g = savingsJar(JR, JH, JPH); g.position.set(...JAR[k]); scene.add(g); jars[k] = g;
  g.children.forEach(c => { if (c.material && c.material.transparent) c.material = JGLASS; });                    // a glass you can see
  const rim = new GB(); for (const y of [JPH + 0.14, JPH + JH + 0.08]) rim.add(new THREE.TorusGeometry(JR + 0.04, 0.07, 6, 28), 0xF4FBFF, new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(0, y, 0));
  for (const a of [-0.55, -0.35, 0.5]) rim.box(0.07, JH * 0.78, 0.04, 0xFFFFFF, Math.sin(a) * (JR + 0.03), JPH + 0.12 + JH * 0.5, Math.cos(a) * (JR + 0.03), 0, a, 0);   // highlights on the glass
  const rm = new THREE.Mesh(rim.geo(), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, transparent: true, opacity: 0.9 })); g.add(rm);
  const fill = new THREE.Mesh(new THREE.CylinderGeometry(JR * 0.94, JR * 0.94, 1, 18).translate(0, 0.5, 0), k === 'found' ? GOLD : new THREE.MeshLambertMaterial({ color: 0xE2B24A, emissive: 0x8A5600, emissiveIntensity: 0.25 }));
  fill.position.set(0, JPH + 0.13, 0); g.add(fill); jars[k].fill = fill;
  const lid = new GB(); lid.box(JR * 1.3, 0.9, 0.12, k === 'found' ? 0xF7A600 : 0x3B6FB8, 0, JPH + JH * 0.55, JR + 0.02); const lm = lid.mesh(); g.add(lm); }    // a label plate on the glass
// level of coins in each jar over time (0..1 of the glass)
const LV = {
  pay: t => 0.18 + 0.42 * eo(seg(t, T.where + 0.1, T.came + 0.9)),
  found: t => { let v = 0.35 * eo(seg(t, T.where + 0.25, T.came + 0.95)); v -= 0.27 * seg(t, T.spent + 0.2, T.rebate + 0.4); v += 0.37 * eo(seg(t, T.goes + 0.2, T.jar6 + 0.75)); v -= 0.2 * seg(t, T.next + 0.25, T.bigger + 0.25); return Math.max(0.02, v); },
};
const jarUp = t => back(seg(t, T.jars - 0.05, T.jars + 0.55));
// the next trade: a coin stack beside the found jar, $10 then three times that
const STK = [0.6, 0, 0.9];
const stackM = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1, 14).translate(0, 0.5, 0), GOLD); stackM.position.set(...STK); stackM.castShadow = true; scene.add(stackM);
const stackRim = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.08, 14), new THREE.MeshLambertMaterial({ color: 0xFFD45A, emissive: 0x9A6A00, emissiveIntensity: 0.4 })); scene.add(stackRim);
const stackH = t => (t < T.next ? 0 : 0.5 * back(seg(t, T.next, T.next + 0.35)) + 1.1 * back(seg(t, T.bigger - 0.05, T.bigger + 0.4))) * (1 - seg(t, T.b10 - 0.3, T.b10 + 0.5));      // gone before you walk out between the jars

// ───────────────────────── coins in flight (one instanced mesh): arcs between two points
const COIN_G = new THREE.CylinderGeometry(0.26, 0.26, 0.07, 12);
const FL = [];                                     // {t0, d, a:[x,y,z], b:[x,y,z], h}
const fly = (t0, d, a, b, h = 2) => FL.push({ t0, d, a, b, h, sp: R() * 6 });
{ const hp = handPt();
  for (let i = 0; i < 3; i++) { const s = STALL[i]; fly(T.buy[i], 0.38, hp, [s[0], 1.4, s[1] + 0.5], 1.2); }                     // a coin to each stall
  const ct = candleTop(CAN.win1);
  for (let i = 0; i < 8; i++) fly(T.trade + 0.12 + i * 0.07, 0.85, [ct[0] + (R() - 0.5) * 0.8, ct[1], ct[2]], [hp[0] + (R() - 0.5) * 0.5, 1.2, hp[2] + 0.2], 2.5);   // the winning trade pays you
  for (let i = 0; i < 9; i++) fly(T.where + 0.1 + i * 0.1, 0.8, [-11, 6.5 + R(), -2 + R() * 2], [JAR.pay[0] + (R() - 0.5), JPH + JH + 0.6, JAR.pay[2]], 2.5);   // pay: from work, off to the left
  for (let i = 0; i < 6; i++) fly(T.where + 0.3 + i * 0.1, 0.75, [YOU0[0], 1.6, YOU0[2] + 0.4], [JAR.found[0] + (R() - 0.5), JPH + JH + 0.6, JAR.found[2]], 2.4);      // found: the twenty and the win
  for (let i = 0; i < 14; i++) { const s = STALL[i % 3]; fly(T.spent + 0.25 + i * 0.22, 0.85, [JAR.found[0] + (R() - 0.5), JPH + JH + 0.8, JAR.found[2]], [s[0] + (R() - 0.5), 1.3, s[1] + 0.4], 2.6); }   // the found jar empties into the stalls
  const c2 = candleTop(CAN.win2);
  for (let i = 0; i < 10; i++) fly(T.goes + 0.1 + i * 0.08, 0.9, [c2[0] + (R() - 0.5) * 0.8, c2[1], c2[2]], [JAR.found[0] + (R() - 0.5), JPH + JH + 0.6, JAR.found[2]], 3.0);   // a winning trade goes in that jar too
  for (let i = 0; i < 9; i++) fly(T.next + 0.2 + i * 0.08, 0.55, [JAR.found[0] - 0.6, JPH + JH + 0.8, JAR.found[2]], [STK[0] + (R() - 0.5) * 0.5, 1.8, STK[2]], 1.6);   // ... and feeds a bigger next trade
}
const coinI = new THREE.InstancedMesh(COIN_G, GOLD, FL.length); coinI.frustumCulled = false; coinI.castShadow = true; scene.add(coinI);
const _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler();
function flyPos(f, t) { const u = seg(t, f.t0, f.t0 + f.d), e = eio(u); return [lerp(f.a[0], f.b[0], e), lerp(f.a[1], f.b[1], e) + Math.sin(Math.PI * u) * f.h, lerp(f.a[2], f.b[2], e)]; }
// items flying from the stalls to you
const ITEM = [{ g: cupG, s: 0, held: [0.42, 1.0, 0.25] }, { g: cakeG, s: 1, held: [-0.45, 0.85, 0.2] }, { g: balG, s: 2, held: [0.3, 3.05, -0.1] }];      // held: [to your right, height, in front]

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame where the target sits)
const yt = (dx = 0, dy = 0, dz = 0) => [YOU0[0] + dx, dy, YOU0[2] + dz];
const XT = BX - BW / 2 + 1.2 + 11.5 * ((BW - 2.4) / (NB - 1));                                        // the middle of the ten trades on the board
const CAM = [
  { t: 0, tg: [0.9, 1.9, -5.4], d: 28, az: 10, el: 14, dn: 3.5 },                                      // frame 0: the whole street at lunchtime, you in the middle with the twenty
  { t: 1.35, tg: [0.9, 1.8, -5.6], d: 24.5, az: 10, el: 14, dn: 3.5 },                                  // slowly pushing in
  { t: T.beat2 + 0.3, tg: [0.7, 1.9, -6.8], d: 15.5, az: 18, el: 18, dn: 4, mv: 3 },                    // the twenty starts to go: you and the three stalls
  { t: T.gone - 0.1, tg: [1.2, 2.0, -6.8], d: 14.5, az: 22, el: 17, dn: 4 },
  { t: T.lunch + 0.25, tg: [1.4, 2.8, -6.6], d: 16, az: 10, el: 13, dn: 3.5, mv: 3 },                   // "lunch": the clock strikes twelve, you with a coffee, a cake and a balloon
  { t: T.same - 0.05, tg: [1.3, 2.8, -6.6], d: 16.8, az: 8, el: 13, dn: 3.5 },
  { t: T.same + 0.85, tg: [BX - 1.6, BY - 2.4, BZ], d: 32, az: 4, el: 7, dn: 1.0, mv: 1 },                // the turn: the board rises over the shops
  { t: T.winning + 0.4, tg: [BX - 2.2, BY - 1.8, BZ], d: 27, az: 3, el: 7, dn: 1.0, mv: 3 },              // a winning trade: one big green candle, +$20
  { t: T.trade + 0.15, tg: [BX - 2.2, BY - 2.0, BZ], d: 26, az: 3, el: 8, dn: 1.0 },
  { t: T.why + 0.2, tg: [0.8, 3.0, -6.0], d: 21, az: 8, el: 14, dn: 3, mv: 1 },                          // the coins fall to you
  { t: T.head + 0.25, tg: [0.6, 2.4, -2.2], d: 34, az: 2, el: 24, dn: 4, mv: 1 },                        // "here's why": up and back, the whole street
  { t: T.jars + 0.6, tg: [0.6, 2.6, -1.4], d: 30, az: -2, el: 22, dn: 4, mv: 3 },                       // two jars rise
  { t: T.came + 0.7, tg: [0.6, 2.6, -1.4], d: 29, az: -4, el: 22, dn: 4 },
  { t: T.study + 0.4, tg: [0.6, 2.2, -2.8], d: 34, az: -6, el: 33, dn: 7, mv: 1 },                       // the study: the board sits above, the jars and stalls below
  { t: T.rebate + 0.4, tg: [0.6, 2.2, -2.8], d: 33, az: 6, el: 32, dn: 7 },
  { t: T.win6 + 0.35, tg: [1.6, BY - 3.2, -4.6], d: 33, az: 9, el: 11, dn: 1.5, mv: 3 },                 // a winning trade goes in that jar too
  { t: T.jar6 + 0.1, tg: [3.2, 2.8, -0.4], d: 18, az: 13, el: 16, dn: 3, mv: 1 },
  { t: T.markets + 0.3, tg: [3.2, 3.0, -0.3], d: 16.5, az: 17, el: 14, dn: 3 },                          // "the market's money"
  { t: T.next + 0.15, tg: [1.2, 1.8, 0.2], d: 21, az: 4, el: 27, dn: 4, mv: 3 },                          // the next trade, and it gets bigger
  { t: T.bigger + 0.6, tg: [1.1, 2.0, 0.2], d: 22, az: 1, el: 27, dn: 4 },
  { t: T.rehook + 0.5, tg: [0.6, 1.6, -2.6], d: 46, az: -6, el: 42, dn: 6, mv: 1 },                      // rehook: high above the street, the whole thing at once
  { t: T.isnt - 0.15, tg: [0.6, 1.6, -2.6], d: 44, az: -3, el: 41, dn: 6 },
  { t: T.isnt + 0.25, tg: [3.4, 3.0, -0.3], d: 16, az: 6, el: 12, dn: 2.5, mv: 3 },                      // "It isn't."
  { t: T.b10 - 0.1, tg: [3.4, 3.0, -0.3], d: 15.4, az: 8, el: 12, dn: 2.5 },
  { t: T.risk + 0.3, tg: [XT, BY - 0.2, BZ], d: 34, az: 2, el: 4, dn: -3.5, mv: 1 },                     // ten trades on the board (the strip sits under it)
  { t: T.b11 - 0.1, tg: [XT, BY - 0.2, BZ], d: 33, az: 3, el: 4, dn: -3.5 },
  { t: T.twenty11 + 0.6, tg: [XT, BY - 0.2, BZ], d: 32.5, az: 4, el: 4, dn: -3.5 },
  { t: T.b12 + 0.45, tg: [YOU1[0], 1.5, YOU1[2]], d: 11.5, az: 18, el: 10, dn: 6, mv: 3 },                // back to you and the coat, the jars behind you (the comparison sits above)
  { t: T.took, tg: [YOU1[0], 1.5, YOU1[2]], d: 10.8, az: 12, el: 10, dn: 6 },
  { t: T.b13 + 0.6, tg: [0.8, 2.0, -0.6], d: 31, az: -4, el: 20, dn: 8, mv: 1 },                         // sunset: the street, both jars, you in front (the last card above)
  { t: DUR + 0.4, tg: [0.8, 2.0, -0.6], d: 29, az: -1, el: 19, dn: 8 },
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
const css = document.createElement('style');
css.textContent = `.tag.red{color:#fff;background:#E0342C;border-color:#E0342C}.tag.red b{color:#fff}
.tag.gr{color:#06281A;background:#3BE08E;border-color:#3BE08E}.tag.gr b{color:#06281A}
.tag.blue{color:#fff;background:#3B6FB8;border-color:#3B6FB8}
.tag.big{font-size:30px;padding:14px 22px 13px;border-radius:16px}.tag.big b{font-size:40px}
.tag.x{text-decoration:line-through;text-decoration-thickness:5px}
.chip.am b{color:#1C1300}
.bd{width:900px;box-sizing:border-box;padding:26px 34px 26px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5)}
.bd .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#FFD27A}
.bd .t b{font:800 30px/1 'JBM',monospace;letter-spacing:0;color:#fff;margin:0 4px;vertical-align:-2px}
.bd .sl{display:flex;align-items:center;gap:18px;margin-top:22px}
.bd .sl .k{width:190px;text-align:right;font:800 30px/1 'Figtree',sans-serif;color:#fff}
.bd .sl .bar{flex:1;height:46px;border-radius:12px;background:rgba(255,255,255,.08);overflow:hidden}
.bd .sl .bar i{display:block;height:100%;width:0;border-radius:12px;background:linear-gradient(90deg,#C98A00,#F7A600)}
.bd .sl.rb .bar i{background:linear-gradient(90deg,#3B6FB8,#7FB0F0)}
.bd .sl .v{width:150px;text-align:left;font:800 36px/1 'JBM',monospace;color:#FFC84A}
.bd .sl.rb .v{color:#9CC4FF}
.bd .x4{margin-top:20px;font:700 31px/1.2 'Figtree',sans-serif;color:#fff}.bd .x4 b{font:800 44px/1 'JBM',monospace;color:#FFC84A;margin:0 6px}
.bd .src{margin-top:14px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.06em;color:rgba(255,255,255,.62)}
.tl .d i{width:64px;height:64px;margin:6px 5px;line-height:59px;font:800 21px/59px 'JBM',monospace;color:transparent;text-align:center;transition:none}
.tl .d i.g{color:#06281A}.tl .d i.r{color:#fff}
.tl .d i.gone{opacity:.16}
.tl .d i.keep{box-shadow:0 0 0 4px #fff,0 0 26px rgba(47,210,127,.95)}
.tl .f b{font-size:46px}
.cmp{width:900px;box-sizing:border-box;padding:24px 30px 22px;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5)}
.cmp .rw{display:flex;align-items:center;gap:16px;height:86px}
.cmp .rw + .rw{border-top:2px solid rgba(255,225,160,.22)}
.cmp .k{width:250px;font:700 24px/1.1 'Inter',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#FFD27A}
.cmp .v{width:120px;font:800 46px/1 'JBM',monospace;color:#FFC84A}
.cmp .n{flex:1;font:700 32px/1 'Figtree',sans-serif;color:#fff;line-height:0}
.cmp .n i{display:inline-block;width:27px;height:44px;margin:0 3px;border-radius:7px;background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.2);box-sizing:border-box;vertical-align:middle}
.cmp .n i.g{background:#2FD27F;border-color:#2FD27F}.cmp .n i.r{background:#FF5A4E;border-color:#FF5A4E}
.cmp .n span{line-height:1;vertical-align:middle}`;
document.head.appendChild(css);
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
banEl = BAN ? mk('ban', (BAN.sub ? `<div class="s">${BAN.sub}</div>` : '') + `<div class="n">${BAN.lines.map(mark).join('\n')}</div>`) : null;
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', 'same thing · after a winning trade');
const youTag = mk('tag am', 'you'), walletTag = mk('tag big gr', '<b>$20</b>'), noonTag = mk('tag', '12:00 · lunch');
const priceTags = [mk('tag red', '<b>−$5</b> coffee'), mk('tag red', '<b>−$7</b> cake'), mk('tag red', '<b>−$8</b> balloon')];
const winTag = mk('tag big gr', 'winning trade <b>+$20</b>'), win2Tag = mk('tag gr', 'winning trade <b>+$20</b>');
const payTag = mk('tag big blue', 'PAY'), foundTag = mk('tag big am', 'FOUND');
const fromWork = mk('tag grey', 'from work'), fromLuck = mk('tag grey', 'from luck');
const studyB = mk('bd', '<div class="t">one lab study · the same <b>$25</b></div><div class="sl"><span class="k">bonus</span><span class="bar"><i></i></span><span class="v">$11.16</span></div><div class="sl rb"><span class="k">rebate</span><span class="bar"><i></i></span><span class="v">$2.43</span></div><div class="x4">spent: over <b>4×</b> as much</div><div class="src">Epley and colleagues · NSF release, 2008</div>');
const sBars = [...studyB.querySelectorAll('.bar i')], sVals = [...studyB.querySelectorAll('.sl .v')], sX4 = studyB.querySelector('.x4'), sSrc = studyB.querySelector('.src');
const nextTag = mk('tag big am', 'next trade <b>$10</b>');
const rehookChip = mk('chip am', 'it feels like free money');
const freeTag = mk('tag big gr', 'FREE');
const tilesEl = mk('strip tl', '<div class="t">risk <b>$10</b> a trade · win <b>6</b> in <b>10</b></div><div class="d">' + [...SEQ].map(c => `<i data-c="${c}">${c === 'G' ? '+10' : '−10'}</i>`).join('') + '</div><div class="f">ten trades leave you <b>+$20</b></div>');
const tDots = [...tilesEl.querySelectorAll('.d i')], tF = tilesEl.querySelector('.f');
const cmpEl = mk('cmp', '<div class="rw"><span class="k">in your coat</span><span class="v">$20</span><span class="n"><span>free</span></span></div><div class="rw"><span class="k">from trading</span><span class="v">$20</span><span class="n">' + [...SEQ].map(c => `<i data-c="${c}"></i>`).join('') + '</span></div>');
const cRows = [...cmpEl.querySelectorAll('.rw')], cTiles = [...cmpEl.querySelectorAll('.n i')], cFree = cmpEl.querySelector('.n span');
const coatTag = mk('tag am', 'your coat');
const yoursTags = [mk('tag big am', 'YOURS'), mk('tag big am', 'YOURS')];
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Lab study: the same $25 called a bonus or a rebate, $11.16 or $2.43 spent (Epley, NSF 2008).\nTrades: $10 won or lost, 6 wins in 10, no fees, on average. An illustration. Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setHTML = (e, s) => { if (e.innerHTML !== s) e.innerHTML = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

function wallet(t) { const spent = [5, 7, 8]; let v = 20; T.buy.forEach((tb, i) => { if (t >= tb + 0.1) v -= spent[i]; }); return v; }
function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.7, 0.01, 0.3), 1);
  // you, and the twenty you found
  putW(youTag, proj(YP[0], 2.45, YP[2]), Math.max(win(t, -1, T.beat2 - 0.1, 0.01, 0.2), win(t, T.why + 0.4, T.jars + 0.2, 0.2, 0.2), win(t, T.b12 + 0.5, T.b13 - 0.1, 0.25, 0.3)), 1);
  { const v = wallet(t); setHTML(walletTag, `<b>$${v}</b>` + (v === 0 ? ' gone' : v < 20 ? ' left' : ' found')); setCls(walletTag, 'abs tag big ' + (v === 0 ? 'red' : v < 20 ? 'am' : 'gr'));
    const bump = T.buy.reduce((a, tb) => Math.max(a, win(t, tb + 0.1, tb + 0.35, 0.05, 0.2)), 0);
    putW(walletTag, proj(YP[0] + 0.2, 3.25, YP[2]), win(t, T.twenty, T.same - 0.2, 0.18, 0.25), pop(t, T.twenty) * (1 + 0.1 * bump)); }
  priceTags.forEach((e, i) => { const s = STALL[i]; putW(e, proj(s[0], 4.4 + (i === 2 ? 0.9 : 0), s[1]), win(t, T.buy[i] + 0.1, T.same - 0.2, 0.15, 0.25), pop(t, T.buy[i] + 0.1)); });
  putW(noonTag, proj(CLK[0], CLK[1] + 2.25, CLK[2]), win(t, T.lunch, T.same + 0.1, 0.18, 0.25), pop(t, T.lunch));
  // the turn: the board, a winning trade
  { const ct = candleTop(CAN.win1); putW(winTag, proj(ct[0], ct[1] + 1.3, ct[2]), win(t, T.winning + 0.15, T.why + 0.2, 0.18, 0.25), pop(t, T.winning + 0.15)); }
  // the jars
  { const pp = JAR.pay, fp = JAR.found, o = win(t, T.jars + 0.25, T.b10, 0.2, 0.3), yo = seg(t, T.yours, T.yours + 0.3);
    const lp = t > T.markets && t < T.b13 ? 'the market’s money' : 'FOUND';
    setTxt(foundTag, lp); setCls(foundTag, 'abs tag big am');
    putW(payTag, proj(pp[0], JPH + JH + 1.5, pp[2]), o, pop(t, T.jars + 0.25), 760); putW(foundTag, proj(fp[0], JPH + JH + 1.5, fp[2]), o, pop(t, T.jars + 0.4) * (1 + 0.12 * win(t, T.markets, T.markets + 0.3, 0.08, 0.2)), 760);
    putW(fromWork, proj(pp[0], JPH - 0.3, pp[2] + JR), win(t, T.came, T.b5 + 0.6, 0.2, 0.25), pop(t, T.came)); putW(fromLuck, proj(fp[0], JPH - 0.3, fp[2] + JR), win(t, T.came + 0.15, T.b5 + 0.6, 0.2, 0.25), pop(t, T.came + 0.15));
    yoursTags.forEach((e, i) => { const p = i ? fp : pp; putW(e, proj(p[0], JPH + JH * 0.55, p[2] + JR + 0.2), yo, pop(t, T.yours), 1150); }); }      // on the jars' labels, under the last card
  // chips (one line that says where we are)
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.where, T.b5 - 0.1, 'filed by where it came from'], [T.next, T.rehook - 0.15, 'so the next trade gets bigger']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  // the study: the same $25, as a bonus and as a rebate
  { const o = win(t, T.study - 0.05, T.b6 + 0.1, 0.25, 0.25), bo = eo(seg(t, T.bonus, T.bonus + 0.55)), rb = eo(seg(t, T.rebate, T.rebate + 0.45));
    sBars[0].style.width = (44.6 * bo).toFixed(1) + '%'; sBars[1].style.width = (9.7 * rb).toFixed(1) + '%'; sVals[0].style.opacity = bo.toFixed(2); sVals[1].style.opacity = rb.toFixed(2);
    sX4.style.opacity = seg(t, T.four, T.four + 0.3).toFixed(2); sSrc.style.opacity = seg(t, T.spent, T.spent + 0.4).toFixed(2);
    put(studyB, W / 2, 760, o, pop(t, T.study - 0.05)); }
  { const c2 = candleTop(CAN.win2); putW(win2Tag, proj(c2[0], c2[1] + 1.2, c2[2]), win(t, T.win6 + 0.2, T.jar6 + 0.4, 0.18, 0.25), pop(t, T.win6 + 0.2)); }
  // the next trade gets bigger
  { const big = t >= T.bigger; setHTML(nextTag, 'next trade <b>' + (big ? '$30' : '$10') + '</b>'); putW(nextTag, proj(STK[0], 1.1 + stackH(t) + 1.0, STK[2]), win(t, T.next + 0.1, T.rehook + 0.4, 0.18, 0.25), pop(t, T.next + 0.1) * (1 + 0.14 * win(t, T.bigger, T.bigger + 0.3, 0.06, 0.2)), 760); }
  // rehook: it feels like free money · it isn't
  put(rehookChip, W / 2, 412, win(t, T.rehook, T.isnt + 0.35, 0.18, 0.2), pop(t, T.rehook));
  { const no = t >= T.isnt; setHTML(freeTag, no ? 'NOT FREE' : 'FREE'); setCls(freeTag, 'abs tag big ' + (no ? 'red' : 'gr')); const sh = no ? Math.sin((t - T.isnt) * 60) * 10 * (1 - seg(t, T.isnt, T.isnt + 0.35)) : 0;
    const p = proj(JAR.found[0], JPH + JH * 0.55, JAR.found[2] + JR); p[0] += sh; putW(freeTag, p, win(t, T.free, T.b10 + 0.1, 0.15, 0.25), pop(t, T.free) * (no ? pop(t, T.isnt, 0.25) * 1.12 : 1), 760); }
  // ten trades, then each loss takes out a win: two wins left, +$20
  { const o = win(t, T.risk - 0.05, T.b12 + 0.1, 0.25, 0.25);
    tDots.forEach((e, i) => { let c = t < TT[i] ? '' : (SEQ[i] === 'G' ? 'g' : 'r'); const pk = PAIRS.findIndex(p => p[0] === i || p[1] === i); if (c && pk >= 0 && t >= PAIR_T[pk]) c += ' gone'; if (c && pk < 0 && t >= T.twenty11) c += ' keep'; setCls(e, c); });
    tF.style.opacity = seg(t, T.twenty11, T.twenty11 + 0.3).toFixed(2); put(tilesEl, W / 2, 1180, o, pop(t, T.risk - 0.05)); }
  // the comparison: the twenty in your coat, the twenty from trading
  { const o = win(t, T.tw1 - 0.1, T.b13 - 0.32, 0.22, 0.25);                                   // gone before the last card comes up cRows[1].style.opacity = seg(t, T.tw2 - 0.1, T.tw2 + 0.2).toFixed(2); cFree.style.opacity = seg(t, T.free12, T.free12 + 0.25).toFixed(2);
    const n = Math.floor(c01((t - T.took) / (T.trades12 + 0.2 - T.took)) * 10.001); cTiles.forEach((e, i) => setCls(e, i < n ? (SEQ[i] === 'G' ? 'g' : 'r') : ''));
    put(cmpEl, W / 2, 700, o, pop(t, T.tw1 - 0.1)); }
  putW(coatTag, proj(YP[0] + 0.1, 0.75, YP[2] + 0.45), win(t, T.coat12, T.free12 + 0.6, 0.18, 0.25), pop(t, T.coat12), 1000);
  // the last card
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 900, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  youAt(t);
  const s = skyAt(t), glow = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];

  // walkers stroll along the street the whole time
  for (const w of walkers) { const x = wrapX(w.x0 + w.v * t); w.m.position.set(x, Math.abs(Math.sin(t * 8.5 + w.ph)) * 0.07, w.z); w.m.rotation.y = w.v > 0 ? 0 : Math.PI; w.m.rotation.z = -0.04; w.m.visible = Math.abs(x) < 31; }
  keepers.forEach((k, i) => { const busy = T.buy.reduce((a, tb) => Math.max(a, win(t, tb - 0.1, tb + 0.5, 0.08, 0.2)), 0) * (i === 0 ? 1 : 1); k.position.y = Math.abs(Math.sin(t * 6 + i)) * 0.05 * busy; });
  // you: a small bounce on each purchase, a turn toward the jars later, the ring
  { const hop = T.buy.reduce((a, tb) => Math.max(a, win(t, tb, tb + 0.3, 0.06, 0.2)), 0) + win(t, T.trade + 0.9, T.trade + 1.3, 0.08, 0.25);
    const walk = seg(t, T.b11 - 0.1, T.b12 - 0.35) > 0 && seg(t, T.b11 - 0.1, T.b12 - 0.35) < 1 ? 1 : 0;
    youG.position.set(YP[0], 0.12 * hop + walk * Math.abs(Math.sin(t * 9)) * 0.09, YP[2]); youG.scale.set(1 + 0.05 * hop, 1 - 0.06 * hop, 1 + 0.05 * hop);
    youG.rotation.y = youRot(t);
    youRing.position.set(YP[0], 0.05, YP[2]); youRing.scale.setScalar(1.25 + 0.08 * Math.sin(t * 5)); YOU_MAT.emissiveIntensity = 0.14 + 0.35 * glow; }
  // the twenty in your hand: flutters on the cover, spent on the first purchase; back for a moment on "the twenty in your coat"
  { const yr = youG.rotation.y, fx = Math.cos(yr), fz = -Math.sin(yr), on = t < T.buy[0] + 0.05 ? 1 - seg(t, T.buy[0] - 0.05, T.buy[0] + 0.05) : win(t, T.coat12 - 0.1, T.free12 + 0.5, 0.2, 0.3);
    billM.visible = on > 0.02; billM.position.set(YP[0] + fx * 0.62, 1.42 + 0.06 * Math.sin(t * 7), YP[2] + fz * 0.62);
    billM.rotation.set(Math.PI / 2 - 0.35 + 0.12 * Math.sin(t * 6.3), 0, 0.2 * Math.sin(t * 4.4)); billM.rotation.y = yr + Math.PI / 2; billM.rotation.order = 'YXZ'; billM.scale.setScalar(0.36 * on); }
  // the three things you bought: they fly from the stalls to you and stay
  ITEM.forEach((it, i) => { const s = STALL[i], t0 = T.buy[i] + 0.25, u = seg(t, t0, t0 + 0.45), e = eio(u), yr = youG.rotation.y;
    const hx = YP[0] + it.held[0] * Math.sin(yr) + it.held[2] * Math.cos(yr), hz = YP[2] + it.held[0] * Math.cos(yr) - it.held[2] * Math.sin(yr);
    const a = [s[0], i === 2 ? 3.8 : 1.3, s[1] + 0.3], b = [hx, it.held[1] + youG.position.y, hz];
    it.g.visible = t >= t0; if (!it.g.visible) return;
    it.g.position.set(lerp(a[0], b[0], e), lerp(a[1], b[1], e) + Math.sin(Math.PI * u) * 1.2 + (i === 2 && u >= 1 ? 0.06 * Math.sin(t * 2.3) : 0), lerp(a[2], b[2], e)); it.g.scale.setScalar(i === 1 ? 1 : 1.25);
    if (i === 2) { strG.visible = u >= 1; const top = it.g.position.y - 0.45, bot = 1.15 + youG.position.y; strG.position.set(b[0] - 0.05, (top + bot) / 2, b[2]); strG.scale.y = Math.max(0.01, top - bot); } });
  if (t < T.buy[2] + 0.25) strG.visible = false;
  // the clock: 11:48 on the cover, twelve on "lunch", then the afternoon goes by
  { const hrs = 11.8 + 0.2 * eo(seg(t, T.gone, T.lunch + 0.2)) + 4.6 * sm(T.lunch + 1, DUR, t); mnH.rotation.z = -(hrs % 1) * Math.PI * 2; hrH.rotation.z = -(hrs % 12) / 12 * Math.PI * 2; }
  // the board: rises behind the shops at the turn; candles pop as their trades land
  { const up = back(seg(t, T.same - 0.05, T.same + 0.75)); boardG.position.y = BY - (1 - up) * 15; boardG.visible = t > T.same - 0.1;
    CAN.forEach(c => { const sc = c.tIn < 0 ? 1 : t >= c.tIn ? back(seg(t, c.tIn, c.tIn + (c === CAN.win1 || c === CAN.win2 ? 0.4 : 0.22))) : 0; c.body.visible = c.wick.visible = sc > 0.01; if (!sc) return;
      const lo = Math.min(c.v0, c.v1), hi = Math.max(c.v0, c.v1), h = Math.max(0.12, hi - lo), mid = c.up ? lo + h * sc / 2 : hi - h * sc / 2;
      c.body.scale.set(1, Math.max(0.05, h * sc), 1); c.body.position.y = mid; c.wick.scale.set(1, (h + 0.5) * sc, 1); c.wick.position.y = mid;
      const glowC = (c === CAN.win1 && win(t, T.winning, T.why, 0.1, 0.3)) || (c === CAN.win2 && win(t, T.win6, T.jar6 + 0.5, 0.1, 0.3)) || 0; c.mat.color.copy(c.up ? GREEN : RED).multiplyScalar(1 + 0.6 * glowC); }); }
  // the jars rise on "jars"; their coin levels follow the money
  for (const k of ['pay', 'found']) { const g = jars[k], up = jarUp(t); g.visible = t > T.jars - 0.06; g.scale.set(1, Math.max(0.001, up), 1); g.fill.scale.y = Math.max(0.001, LV[k](t) * JH * 0.95); }
  { const h = stackH(t); stackM.visible = stackRim.visible = h > 0.02; stackM.scale.y = Math.max(0.001, h); stackRim.position.set(STK[0], h + 0.02, STK[2]); }
  // coins in flight
  FL.forEach((f, i) => { const on = t >= f.t0 && t <= f.t0 + f.d; if (!on) { coinI.setMatrixAt(i, _m4.makeScale(0, 0, 0)); return; } const p = flyPos(f, t); _p.set(...p); _q.setFromEuler(_e.set(t * 9 + f.sp, f.sp, t * 6)); _s.setScalar(1); coinI.setMatrixAt(i, _m4.compose(_p, _q, _s)); });
  coinI.instanceMatrix.needsUpdate = true;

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
  const boxes = [[-46, 46, ZS - 2.6, ZS + 2.6, 0, 10.5, 'shop row'], [BX - BW / 2 - 0.5, BX + BW / 2 + 0.5, BZ - 0.8, BZ + 0.6, BY - BH / 2 - 12.5, BY + BH / 2 + 0.4, 'board'],
    [JAR.pay[0] - JR - 0.3, JAR.pay[0] + JR + 0.3, JAR.pay[2] - JR - 0.3, JAR.pay[2] + JR + 0.3, 0, JPH + JH + 1, 'pay jar'], [JAR.found[0] - JR - 0.3, JAR.found[0] + JR + 0.3, JAR.found[2] - JR - 0.3, JAR.found[2] + JR + 0.3, 0, JPH + JH + 1, 'found jar'],
    [CLK[0] - 1, CLK[0] + 1, CLK[2] - 0.4, CLK[2] + 0.4, 0, CLK[1] + 2, 'clock']];
  for (const s of STALL) boxes.push([s[0] - 1.5, s[0] + 1.5, s[1] - 1.5, s[1] + 0.8, 0, 4.6, 'stall']);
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', buys: T.buy.map(r3), coins: FL.map(f => r3(f.t0 + f.d)).sort((a, b) => a - b), trades: TT.map((t, i) => [r3(t), SEQ[i]]), pairs: PAIR_T.map(r3), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
