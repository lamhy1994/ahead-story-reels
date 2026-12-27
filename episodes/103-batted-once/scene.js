// Batted Once (episode 103, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a cricket ground on a bright afternoon. Cricket's greatest batsman needs four runs to average a hundred,
// and the ball is in the air (slow motion) while the whole ground rises. He is out for zero. Then the ground's scoreboard changes meaning:
// first the all-time averages (two men who batted twice and once sit above him), then a list of traders sorted by win rate.
// You stand on the grass in front of the stand, beside the scoreboard (amber, with a ring and a tag).
import * as THREE from 'three';
import { SKIN, rng, GB, person, runner, armsUp, crowdGeos } from './kit.js';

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
const R = rng(20261228);
const OPEN = Object.assign({ words: 'climax', text: 'word', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, WRD = OPEN.text === 'word' ? (TIM.word || null) : null;
const SH0 = (BAN || BRD || WRD) ? 160 : 0; let SH = SH0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                  // the whole ground rises, flashes pop, the board flashes NEEDS 4
  four: wt(1, 'four'), hundred: wt(1, 'hundred'), air: wt(1, 'air'),
  hit: wt(2, "He's") + 0.03, out: wt(2, 'out'), zero: wt(2, 'zero'),
  turn: S(3) - 0.05, two: wt(3, 'two'), men: wt(3, 'men'), beat: wt(3, 'beat'), copy: wt(3, 'copy'), trade: wt(3, 'trade'),
  why: S(4) - 0.05,
  b5: S(5) - 0.05, eighty: wt(5, 'eighty'), they: wt(5, 'They'), once: wt(5, 'once'), twice: wt(5, 'twice'),
  b6: S(6) - 0.05, fewer: wt(6, 'fewer'), tries: wt(6, 'tries'), wilder: wt(6, 'wilder'),
  rehook: S(7) - 0.05, sort: wt(7, 'sort'), winr: wt(7, 'win'), guess: wt(7, 'guess'), top: wt(7, 'top'),
  b8: S(8) - 0.05, shortest: wt(8, 'shortest'), because: wt(8, 'because'), five8: wt(8, 'five'), flips: wt(8, 'flips'), perfect: wt(8, 'perfect'), one8: wt(8, 'one'), tt: wt(8, 'thirty-two'),
  b9: S(9) - 0.05, thousand: wt(9, 'thousand'), almost: wt(9, 'almost'), never: wt(9, 'never'), ff: wt(9, 'fifty-five'),
  b10: S(10) - 0.05, crowns: wt(10, 'crowns'), batsman: wt(10, 'batsman'), inn10: wt(10, 'innings'), but10: wt(10, 'But'), copy10: wt(10, 'copy'), trades10: wt(10, 'trades'),
  b11: S(11) - 0.05, maybe1: wt(11, 'Maybe', 0), list: wt(11, 'list'), maybe2: wt(11, 'Maybe', 1), short11: wt(11, 'shortest'),
  end: E(11),
};
T.use = T.end + 0.3;
T.wordOut = E(1) + 0.1;                                                        // text: word -> the giant word lifts away when the first sentence ends
T.release = -0.45; T.bounce = 3.72;                                             // the ball left the hand just before frame 0; slow motion until the hit
T.flipT = [0, 1, 2, 3, 4].map(k => T.five8 + 0.05 + k * 0.29);                 // five coin flips, all heads
const shAt = t => WRD ? SH0 * (1 - eio(seg(t, T.wordOut, T.wordOut + 0.45))) : SH0;
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 140, 700);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.5, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);
const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 200, 52, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.5, 0, 0.1, 214, 26, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.9, 0xA98AC0, 0x8A5A44, 1.5, 0.12, 0.45, 226, 11, 0xFFB060, 50),
};
// one afternoon at the ground: bright for the last innings, golden while the lists are read, sunset for the last line
const SKY = [[0, 'DAY'], [T.b9, 'DAY'], [T.b10 + 0.5, 'GOLDEN'], [T.b11 - 0.4, 'GOLDEN'], [T.b11 + 2.2, 'SUNSET'], [DUR + 1, 'SUNSET']];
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
const GLOWTX = radial('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)');
const glowSprite = (s, col = 0xFFE0A0) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWTX, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); sp.scale.setScalar(s); scene.add(sp); return sp; };
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return { cv, g: cv.getContext('2d'), tx }; }
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const ctext = (g, s, x, y, font, col, al = 'center') => { g.font = font; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };

// ───────────────────────── the ground. The stand runs along x at z < 0 (rising towards -z); the field lies towards +z.
// The pitch runs along z: the batsman's stumps at z = 30 (nearer the stand), the bowler's at z = 50.12. The camera usually looks towards -z.
const ZS = 30, ZB = 50.12, FCX = 0, FCZ = 40, FRX = 58, FRZ = 33;              // stumps; the field's ellipse (the rope)
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x4F8F3E })); floor.receiveShadow = true; scene.add(floor);
const world = new GB();
{ // the playing field: an ellipse of mowing stripes (lighter and darker bands along z)
  const n = 26;
  for (let k = 0; k < n; k++) { const x0 = -FRX + k * (2 * FRX / n), xc = x0 + FRX / n, hw = FRZ * Math.sqrt(Math.max(0, 1 - (xc / FRX) ** 2));
    world.box(2 * FRX / n + 0.02, 0.012, 2 * hw, k % 2 ? 0x6AAE52 : 0x5DA148, xc, 0.006, FCZ); }
  world.box(3.05, 0.03, 21.4, 0xD2BE8E, 0, 0.02, FCZ); world.box(2.4, 0.032, 19.6, 0xC9B482, 0, 0.022, FCZ);                 // the pitch (worn in the middle)
  const ln = (w, d, x, z) => world.box(w, 0.04, d, 0xF6F3EA, x, 0.035, z);
  for (const [zs, s] of [[ZS, 1], [ZB, -1]]) { ln(3.66, 0.06, 0, zs + s * 1.22); ln(2.64, 0.06, 0, zs); for (const x of [-1.32, 1.32]) ln(0.06, 2.44, x, zs + s * 0.4); }   // creases
}
// the rope: little white segments on the ellipse; a bank of grass outside it, then the stand
for (let k = 0; k < 160; k++) { const a = k / 160 * Math.PI * 2, a2 = (k + 1) / 160 * Math.PI * 2, x1 = FCX + FRX * Math.cos(a), z1 = FCZ + FRZ * Math.sin(a), x2 = FCX + FRX * Math.cos(a2), z2 = FCZ + FRZ * Math.sin(a2);
  const L = Math.hypot(x2 - x1, z2 - z1); world.box(L + 0.05, 0.12, 0.12, 0xF4F1EA, (x1 + x2) / 2, 0.07, (z1 + z2) / 2, 0, -Math.atan2(z2 - z1, x2 - x1), 0); }
// the stand: 20 tiers of benches rising away from the field, a front wall, a roof on pillars
const TIER0 = -1.0, NTIER = 20, TD = 1.0, TH = 0.55, TY0 = 1.3, SX0 = -72, SX1 = 72;
const tierY = k => TY0 + TH * k, tierZ = k => TIER0 - TD * k;
for (let k = 0; k < NTIER; k++) world.box(SX1 - SX0, tierY(k), TD, k % 2 ? 0xB9B09C : 0xC6BDA8, 0, tierY(k) / 2, tierZ(k));
for (let k = 0; k < NTIER; k++) world.box(SX1 - SX0, 0.18, 0.34, 0x5E7A54, 0, tierY(k) + 0.42, tierZ(k) - 0.2);       // green wooden benches
world.box(SX1 - SX0, TY0 + 0.4, 0.4, 0xE4DDCC, 0, (TY0 + 0.4) / 2, TIER0 + 0.6);                                      // the front wall
for (const x of [-48, -24, 24, 48]) for (let k = 0; k < NTIER; k++) world.box(1.2, tierY(k) + 0.03, TD, 0xA79E8A, x, (tierY(k) + 0.03) / 2, tierZ(k));   // aisles
const ROOFY = 17.5;
world.box(SX1 - SX0 + 2, 0.5, 15, 0xEEE8DA, 0, ROOFY, tierZ(NTIER - 1) + 5.5); world.box(SX1 - SX0 + 2, 1.1, 0.5, 0x2F5E46, 0, ROOFY - 0.7, tierZ(NTIER - 1) + 12.8);
for (let x = -66; x <= 66; x += 22) world.box(0.6, ROOFY, 0.6, 0xC9C1AE, x, ROOFY / 2, tierZ(NTIER - 1) + 0.2);
for (let x = -66; x <= 66; x += 22) world.box(0.35, ROOFY - tierY(9), 0.35, 0xD8D0BC, x, (ROOFY + tierY(9)) / 2, tierZ(9) - 0.3);
// a gate at the bottom of the stand (where the batsmen come and go)
world.box(4.0, 2.6, 0.5, 0x2A2C34, 6, 1.3, TIER0 + 0.85); world.box(4.6, 0.4, 0.7, 0x2F5E46, 6, 2.75, TIER0 + 0.9);
// trees behind the far ends
for (let k = 0; k < 18; k++) { const x = (k < 9 ? -1 : 1) * (78 + (k % 9) * 7), z = -10 + (k % 5) * 9; world.cyl(0.4, 0.6, 6, 6, 0x6B4A2E, x, 3, z); world.ball(4.6, 1, [0x3F8F57, 0x4C9A62, 0x357F4C][k % 3], x, 8.5, z); }
scene.add(world.mesh());

// ───────────────────────── the crowd: one figure a seat; seated at first, on their feet from 1.5 s, applauding after the wicket
const CG = crowdGeos();
const SEATS = [];
{ const cr = rng(10301); for (let k = 0; k < NTIER; k++) for (let i = 0; i <= 150; i++) {
    const x = -69 + 0.92 * i;
    if ([-48, -24, 24, 48].some(a => Math.abs(x - a) < 0.8)) continue;
    if (k <= 4 && Math.abs(x - 6) < 2.4) continue;                                       // the gate
    if (cr() < 0.05) continue;
    SEATS.push({ x: x + (cr() - 0.5) * 0.14, y: tierY(k), z: tierZ(k) + 0.1, k, ph: cr() * 6.28, r: cr(),
      top: [0xE8E4DA, 0x3A4150, 0x6E5B47, 0xF2EFE6, 0x2F3E5A, 0x8A8F98, 0xB9A78A, 0x4A5A44, 0xD9D2C4, 0x5A3E2E][Math.floor(cr() * 10)],
      skin: SKIN[Math.floor(cr() * SKIN.length)], hair: [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0x3A3A40][Math.floor(cr() * 6)], s: 0.86 + cr() * 0.12 }); } }
const NC = SEATS.length;
const crowdB = new THREE.InstancedMesh(CG.body, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
const crowdH = new THREE.InstancedMesh(CG.head, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
const crowdR = new THREE.InstancedMesh(CG.hair, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
{ const c = new THREE.Color(); SEATS.forEach((p, i) => { crowdB.setColorAt(i, c.set(p.top)); crowdH.setColorAt(i, c.set(p.skin)); crowdR.setColorAt(i, c.set(p.hair)); }); }
for (const m of [crowdB, crowdH, crowdR]) { m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false; scene.add(m); }
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _p4 = new THREE.Vector3(), _s4 = new THREE.Vector3();
const standAt = (t, r) => back(seg(t, T.beat2 + r * 0.35, T.beat2 + 0.35 + r * 0.35));          // a wave of people getting up
const clapAt = t => Math.max(win(t, T.hit + 0.15, T.why + 1.0, 0.3, 1.2), win(t, T.b11 + 0.4, DUR + 1, 1.0, 0.1) * 0.5);
function updateCrowd(t) {
  const clap = clapAt(t);
  for (let i = 0; i < NC; i++) {
    const p = SEATS[i], st = standAt(t, p.r), seat = -0.34 * (1 - st);
    const up = Math.max(0, Math.sin(t * 7.0 + p.ph)) * 0.18 * clap + 0.03 * Math.sin(t * 2.1 + p.ph) * (1 - clap);
    _p4.set(p.x, p.y + seat + up, p.z); _s4.set(p.s, p.s * (1 - 0.2 * (1 - st)), p.s); _m4.compose(_p4, _q4, _s4); crowdB.setMatrixAt(i, _m4);
    const hy = p.y + seat + up + 1.43 * p.s * (1 - 0.2 * (1 - st));
    _p4.set(p.x, hy, p.z); _s4.set(p.s, p.s, p.s); _m4.compose(_p4, _q4, _s4); crowdH.setMatrixAt(i, _m4); crowdR.setMatrixAt(i, _m4);
  }
  crowdB.instanceMatrix.needsUpdate = true; crowdH.instanceMatrix.needsUpdate = true; crowdR.instanceMatrix.needsUpdate = true;
}
// camera flashes popping across the stand while the ball is in the air
const FLASH = [];
{ const fr = rng(4401); for (let k = 0; k < 52; k++) { let s; do { s = SEATS[Math.floor(fr() * NC)]; } while (Math.abs(s.x + 4) > 30); const sp = glowSprite(3.4, 0xFFFFFF); sp.position.set(s.x, s.y + 1.6, s.z + 0.5); FLASH.push({ sp, t: k < 14 ? T.beat2 + 0.02 + k * 0.022 : T.beat2 + 0.4 + fr() * (T.hit - T.beat2 - 0.5) }); } }    // a burst as the ground rises, then more
// people on the grass bank in front of the stand (and you among them)
const BANK = [];
{ const br = rng(5507); const spots = [[-14.2, 4.4], [-12.6, 3.6], [-11.4, 5.0], [-7.8, 3.8], [-6.4, 5.2], [-4.8, 4.2], [-3.0, 5.0], [-1.2, 3.9], [0.8, 4.7], [2.6, 3.8], [4.6, 4.9], [9.5, 4.2], [11.0, 5.0], [13.0, 3.9], [15.2, 4.6], [-20.5, 4.4], [-22.6, 5.1], [17.4, 5.0]];
  for (const [x, z] of spots) { const m = person({ robe: [0xE8E4DA, 0x3A4150, 0x6E5B47, 0x2F3E5A, 0x8A8F98, 0xB9A78A][Math.floor(br() * 6)], skin: SKIN[Math.floor(br() * SKIN.length)], short: [0x2A1E16, 0x4A3222, 0x1C1C22, 0x9A9FA6][Math.floor(br() * 4)], s: 0.94 + br() * 0.1 });
    const arms = armsUp(0xD9D2C4, SKIN[2]); m.add(arms); m.position.set(x, 0, z); m.rotation.y = -Math.atan2(FCZ - 6 - z, -x * 0.3 - x * 0) - 0.0; m.rotation.y = -Math.atan2(ZS - z, 0 - x); scene.add(m); BANK.push({ m, arms, ph: br() * 6.28 }); } }

// ───────────────────────── you: standing on the grass bank beside the scoreboard, in amber, with a ring and a tag (and a phone for the turn)
const YX = -9.4, YZ = 4.6;
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.14 });
const youG = new THREE.Group(); scene.add(youG);
{ const p = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5, s: 1.0 }); p.material = YOU_MAT; youG.add(p); }
const youArms = armsUp(0xF7A600, SKIN[3]); youArms.material = YOU_MAT; youG.add(youArms);
const phoneArm = (() => { const b = new GB(); b.cyl(0.06, 0.07, 0.62, 6, 0xF7A600, 0.16, 1.5, 0.3, 0, 0, -0.95); b.ball(0.09, 0, SKIN[3], 0.4, 1.68, 0.3); b.box(0.04, 0.34, 0.2, 0x16181F, 0.47, 1.83, 0.3); const m = b.mesh(); m.material = YOU_MAT; return m; })(); youG.add(phoneArm);
youG.position.set(YX, 0, YZ);
const youFace = -Math.atan2(ZS - YZ, 0 - YX);                                    // facing the batsman
youG.rotation.y = youFace;
const phoneGlow = glowSprite(1.2, 0xFFC84A);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); youRing.position.set(YX, 0.05, YZ); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 12, 1.3); youLight.position.set(YX, 3.5, YZ + 2); scene.add(youLight);

// ───────────────────────── the scoreboard: a tall board on two legs beside you, facing the pitch. A canvas, redrawn every frame.
const SBX = -16.2, SBZ = 2.6, SBY = 7.4, SBW = 8.0, SBH = 11.0, SBR = Math.atan2(0 - SBX, ZS - SBZ);
const SBN = [Math.sin(SBR), 0, Math.cos(SBR)];
const SBG = new THREE.Group(); SBG.position.set(SBX, 0, SBZ); SBG.rotation.y = SBR; scene.add(SBG);
{ const b = new GB(); b.box(SBW + 0.8, SBH + 0.8, 0.6, 0x23262E, 0, SBY, -0.35); b.box(SBW + 1.0, 0.5, 0.9, 0x2F5E46, 0, SBY + SBH / 2 + 0.6, -0.3); for (const s of [-1, 1]) b.box(0.5, SBY - SBH / 2 + 0.2, 0.5, 0x4A4E58, s * SBW * 0.32, (SBY - SBH / 2) / 2, -0.4); const m = b.mesh(); SBG.add(m); }
const BD = canvasTex(768, 1056), BPX = 768 / SBW;
const boardM = new THREE.MeshBasicMaterial({ map: BD.tx, toneMapped: false });
const boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(SBW, SBH), boardM); boardMesh.position.set(0, SBY, 0.0); SBG.add(boardMesh);
const boardGlow = glowSprite(16, 0xFFE9B0); boardGlow.position.set(SBX + SBN[0] * 1.5, SBY, SBZ + SBN[2] * 1.5);
const bpt = (u, v) => [SBX + SBN[2] * (u - 0.5) * SBW + SBN[0] * 0.1, SBY + (0.5 - v) * SBH, SBZ - SBN[0] * (u - 0.5) * SBW + SBN[2] * 0.1];    // a point on the board (u, v in 0..1 from top-left)

// ───────────────────────── the players (cricket whites). Models face +x; rotation.y = -PI/2 faces +z (towards the bowler), +PI/2 faces -z.
const CREAM = 0xF1ECDC, CAP = 0x1E5B3A;
const cricketer = (o = {}) => { const g = runner({ shirt: CREAM, shorts: CREAM, legs: CREAM, sleeve: CREAM, skin: o.skin ?? SKIN[2], cap: o.cap ?? CAP, shoe: 0xFAF8F2 }); scene.add(g); return g; };
const batBlade = () => { const b = new GB(); b.box(0.05, 0.78, 0.12, 0xD9B77A, 0, -0.5, 0); b.box(0.035, 0.32, 0.035, 0x2A2A2A, 0, 0.02, 0); return b.mesh(); };
// the batsman: at the crease at the stand end, facing the bowler; his bat; pads
const BAT = cricketer({ skin: SKIN[3] }); BAT.position.set(0.32, 0, ZS + 1.0); BAT.rotation.y = -Math.PI / 2;
const bat = batBlade(); BAT.add(bat); bat.position.set(0.25, 1.05, 0.22);
{ const b = new GB(); for (const s of [-1, 1]) b.box(0.18, 0.62, 0.2, 0xFAF8F2, 0.06, 0.38, s * 0.12); BAT.add(b.mesh()); }
// the keeper and three slips (crouched), a short leg, the fielders round the ground, the bowler, the other batsman, two umpires
const KEEP = cricketer({ skin: SKIN[1], cap: 0x23315E }); KEEP.position.set(0.25, 0, ZS - 2.7); KEEP.rotation.y = -Math.PI / 2; KEEP.scale.set(1, 0.72, 1);
const SLIPS = [[1.9, ZS - 3.2], [3.1, ZS - 3.0], [4.3, ZS - 2.6], [-2.4, ZS + 2.2]].map(([x, z], i) => { const f = cricketer({ skin: SKIN[(i + 2) % 5], cap: 0x23315E }); f.position.set(x, 0, z); f.rotation.y = -Math.atan2(ZS + 1 - z, 0.3 - x); f.scale.set(1, 0.8, 1); return f; });
const FIELD = [[9, 31], [17, 37], [13, 47], [16, 58], [-18, 56], [-16, 43], [-13, 19], [21, 22]].map(([x, z], i) => { const f = cricketer({ skin: SKIN[(i + 1) % 5], cap: 0x23315E }); f.position.set(x, 0, z); f.rotation.y = -Math.atan2(ZS + 1 - z, 0 - x); return f; });
const FIELDERS = [KEEP, ...SLIPS, ...FIELD];
const CHEER = FIELDERS.map((f, i) => { const a = armsUp(CREAM, SKIN[(i + 1) % 5]); f.add(a); return a; });
const BOWL = cricketer({ skin: SKIN[0], cap: 0x23315E }); BOWL.rotation.y = Math.PI / 2;
const bowlArm = armsUp(CREAM, SKIN[0]); BOWL.add(bowlArm);
const NONS = cricketer({ skin: SKIN[2] }); NONS.position.set(-1.4, 0, ZB + 0.9); NONS.rotation.y = Math.PI / 2; { const b2 = batBlade(); NONS.add(b2); b2.position.set(0.25, 1.05, 0.22); }
const UMP = person({ robe: 0xF8F6EE, skin: SKIN[4], hat: 0xF8F6EE, s: 1.02 }); UMP.position.set(0.9, 0, ZB + 2.1); UMP.rotation.y = Math.PI / 2; scene.add(UMP);
const UMP2 = person({ robe: 0xF8F6EE, skin: SKIN[2], hat: 0xF8F6EE, s: 1.02 }); UMP2.position.set(-20, 0, ZS + 0.8); scene.add(UMP2);
// the next batsman (for "after five innings"): walks out to the crease while the lists are read
const NEXT = cricketer({ skin: SKIN[1] }); NEXT.rotation.y = -Math.PI / 2; { const b3 = batBlade(); NEXT.add(b3); b3.position.set(0.25, 1.05, 0.22); const b = new GB(); for (const s of [-1, 1]) b.box(0.18, 0.62, 0.2, 0xFAF8F2, 0.06, 0.38, s * 0.12); NEXT.add(b.mesh()); }
// the crown that never lands
const CROWN = (() => { const b = new GB(); b.cyl(0.62, 0.56, 0.42, 10, 0xF7B500, 0, 0, 0); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.cone(0.13, 0.42, 4, 0xF7B500, Math.cos(a) * 0.55, 0.38, Math.sin(a) * 0.55); b.ball(0.07, 0, 0xFF5A4E, Math.cos(a) * 0.56, 0.12, Math.sin(a) * 0.56); } const m = new THREE.Mesh(b.geo(), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xA86A00, emissiveIntensity: 0.5 })); m.castShadow = true; scene.add(m); return m; })();
const crownGlow = glowSprite(4.5, 0xFFD27A);

// stumps and bails at the batsman's end (they break), plain stumps at the bowler's end
const STUMP_G = new THREE.CylinderGeometry(0.035, 0.035, 0.71, 6).translate(0, 0.355, 0), STUMP_M = new THREE.MeshLambertMaterial({ color: 0xF2E3BE });
const STUMPS = [-0.11, 0, 0.11].map(x => { const m = new THREE.Mesh(STUMP_G, STUMP_M); m.position.set(x, 0, ZS); m.castShadow = true; scene.add(m); return m; });
for (const x of [-0.11, 0, 0.11]) { const m = new THREE.Mesh(STUMP_G, STUMP_M); m.position.set(x, 0, ZB); scene.add(m); }
const BAILS = [-0.055, 0.055].map(x => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.025), STUMP_M); scene.add(m); return { m, x }; });
// the ball, its glow and a short trail
const BALL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), new THREE.MeshLambertMaterial({ color: 0xB3121B, emissive: 0x5A0006, emissiveIntensity: 0.6 })); BALL.castShadow = true; scene.add(BALL);
const ballGlow = glowSprite(1.6, 0xFFB0A0);
const TRAIL = Array.from({ length: 9 }, (_, k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.15 * (1 - k * 0.08), 8, 6), new THREE.MeshBasicMaterial({ color: 0xFFD9C8, transparent: true, opacity: 0, depthWrite: false })); scene.add(m); return m; });
const R0 = [0.42, 2.25, ZB - 0.9], BB = [0.14, 0.09, ZS + 5.2], HH = [0.0, 0.42, ZS + 0.06];
function ballAt(t) {
  if (t < T.bounce) { const u = seg(t, T.release, T.bounce); return [lerp(R0[0], BB[0], u), lerp(R0[1], BB[1], u) + 0.55 * 4 * u * (1 - u) * 0.5, lerp(R0[2], BB[2], u)]; }
  if (t < T.hit) { const u = seg(t, T.bounce, T.hit); return [lerp(BB[0], HH[0], u), lerp(BB[1], HH[1], u) + 0.34 * 4 * u * (1 - u), lerp(BB[2], HH[2], u)]; }
  const u = seg(t, T.hit, T.hit + 0.7); if (u < 1) return [lerp(HH[0], -0.25, u), lerp(HH[1], 0.12, eo(u)) + 0.3 * 4 * u * (1 - u), lerp(HH[2], ZS - 2.4, eo(u))];
  return [-0.25, 0.12, ZS - 2.4 - Math.min(0.3, (t - T.hit - 0.7) * 0.2)];
}

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame)
// The first 10 seconds change picture about every 1.5 s: a quick move (mv 3) on a word.
const BCN = SBR * 180 / Math.PI;                                                 // the board faces this azimuth
const CAM = [
  { t: 0, tg: [0.5, 2.0, 34], d: 46, az: 16, el: 9.5, dn: 3 },                                   // frame 0: the ground, the ball in the air, the stand, you, the board
  { t: T.beat2, tg: [0.4, 2.0, 33.6], d: 42.5, az: 15, el: 9.2, dn: 3 },                        // the ground rises
  { t: T.hundred + 0.25, tg: [0.3, 1.7, 33.0], d: 34, az: 13, el: 8.2, dn: 2.5, mv: 1 },         // closer: the ball over the pitch
  { t: T.air - 0.05, tg: [0.25, 1.4, 32.6], d: 30.5, az: 12, el: 8, dn: 2.5 },
  { t: T.air + 0.3, tg: [0.0, 0.85, ZS + 0.9], d: 11.5, az: 56, el: 5.5, dn: 1.5, mv: 3 },        // "in the air": down by the stumps
  { t: T.hit - 0.05, tg: [0.0, 0.8, ZS + 0.6], d: 9.8, az: 62, el: 5, dn: 1.5 },
  { t: T.zero, tg: [0.0, 1.1, ZS + 0.4], d: 13.5, az: 74, el: 10, dn: 2.5, mv: 1 },               // out for zero: the bails, the keeper's arms
  { t: T.turn + 0.05, tg: [0.0, 1.2, ZS + 0.2], d: 14, az: 77, el: 11, dn: 2.5 },
  { t: T.two - 0.02, tg: [SBX, SBY, SBZ], d: 34, az: BCN + 3, el: 4, dn: 2.2, mv: 3 },      // the turn: the scoreboard, two rows slide in above him
  { t: T.copy - 0.15, tg: [SBX + 0.3, SBY, SBZ], d: 33, az: BCN + 4, el: 4, dn: 2.2 },
  { t: T.copy + 0.3, tg: [-12.6, 5.2, 3.7], d: 31, az: BCN + 9, el: 3.5, dn: 5.5, mv: 3 },   // "you copy them": you, your phone, the board behind
  { t: T.why - 0.05, tg: [-12.6, 5.2, 3.7], d: 30, az: BCN + 7, el: 3.5, dn: 5.5 },
  { t: T.why + 0.45, tg: [-4.0, 4.5, 14], d: 66, az: 22, el: 14, dn: 2, mv: 3 },                  // "here's why": the whole ground
  { t: T.b5 + 0.25, tg: [-5.0, 4.5, 13], d: 62, az: 23, el: 13, dn: 2 },
  { t: T.eighty + 0.1, tg: [SBX, SBY, SBZ], d: 33.5, az: BCN + 1, el: 3, dn: 2.2, mv: 3 },      // 80 innings, 1, 2
  { t: T.b6 - 0.05, tg: [SBX, SBY, SBZ], d: 32.5, az: BCN - 1, el: 3, dn: 2.2 },
  { t: T.fewer + 0.2, tg: [SBX, SBY, SBZ], d: 31.5, az: BCN - 3, el: 2.5, dn: 2.2, mv: 1 },     // the funnel
  { t: T.rehook - 0.05, tg: [SBX, SBY, SBZ], d: 31, az: BCN - 4, el: 2.5, dn: 2.2 },
  { t: T.sort + 0.25, tg: [SBX + 1.6, SBY - 0.6, SBZ], d: 36, az: BCN + 13, el: 1.5, dn: 3.5, mv: 3 },  // rehook: from low beside you, the list sorts
  { t: T.b8 - 0.05, tg: [SBX + 1.6, SBY - 0.6, SBZ], d: 35, az: BCN + 11, el: 1.5, dn: 3.5 },
  { t: T.shortest + 0.2, tg: [SBX, SBY + 1.3, SBZ], d: 26, az: BCN + 2, el: 3, dn: 1.5, mv: 3 },     // the top rows: the shortest records
  { t: T.five8 - 0.1, tg: [SBX, SBY + 1.3, SBZ], d: 25.5, az: BCN + 1, el: 3, dn: 1.5 },
  { t: T.flips + 0.1, tg: [SBX, SBY, SBZ], d: 34, az: BCN, el: 3, dn: 2.2, mv: 1 },           // room for the coins under the board's top
  { t: T.b9 - 0.05, tg: [SBX, SBY, SBZ], d: 33.5, az: BCN - 1, el: 3, dn: 2.2 },
  { t: T.thousand + 0.2, tg: [SBX, SBY - 0.8, SBZ], d: 27.5, az: BCN - 3, el: 2, dn: 3, mv: 3 },      // the long records at the bottom
  { t: T.ff - 0.1, tg: [SBX, SBY - 0.8, SBZ], d: 27, az: BCN - 4, el: 2, dn: 3 },
  { t: T.ff + 0.35, tg: [SBX, SBY, SBZ], d: 34, az: BCN - 2, el: 3, dn: 2.2, mv: 3 },           // the 55% line across every bar
  { t: T.b10 - 0.1, tg: [SBX, SBY, SBZ], d: 33.5, az: BCN - 1, el: 3, dn: 2.2 },
  { t: T.crowns + 0.25, tg: [0.4, 2.3, ZS + 1.0], d: 15, az: 34, el: 9, dn: 0, mv: 1 },             // nobody crowns a batsman after five innings
  { t: T.but10 - 0.05, tg: [0.4, 2.4, ZS + 1.0], d: 13.5, az: 30, el: 8, dn: 0 },
  { t: T.copy10 + 0.15, tg: [YX - 2.6, 6.0, YZ - 0.8], d: 27, az: BCN + 8, el: 4, dn: 2, mv: 3 },  // you copy a trader after five trades
  { t: T.b11 - 0.05, tg: [YX - 2.6, 6.0, YZ - 0.8], d: 26, az: BCN + 6, el: 4, dn: 2 },
  { t: T.b11 + 1.4, tg: [-12.8, 5.5, 3.6], d: 56, az: BCN + 4, el: 7, dn: 1, mv: 1 },                      // sunset: the ground, the board, you
  { t: DUR + 0.4, tg: [-12.8, 5.5, 3.6], d: 52, az: BCN + 2, el: 7, dn: 1 },
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const d = lerp(a.d, b.d, u), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.010 * d, Math.sin(t * 1.3 + 1) * 0.006 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 1.2), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── the scoreboard's pictures (drawn on its canvas)
const GOLD = '#FFC84A', AMB = '#F7A600', WHITE = '#FFFDF5', DIM = 'rgba(255,253,245,.55)', GRN = '#3BE08E', RED = '#FF5A4E', BG = '#0C1222';
const AVG = [{ a: '144.00', n: 2, lab: 'batted twice', ts: () => T.twice, slide: () => T.two }, { a: '112.00', n: 1, lab: 'batted once', ts: () => T.once, slide: () => T.men }, { a: '99.94', n: 80, lab: 'the greatest', ts: () => T.eighty, slide: () => -9 }];
// a list of traders with no edge (fair coins), as in odds.py: the shortest records end up on top
const TRD = [{ w: 100, n: 3 }, { w: 100, n: 5 }, { w: 86, n: 7 }, { w: 80, n: 10 }, { w: 54, n: 1000 }, { w: 53, n: 420 }, { w: 51, n: 800 }];
const UNSORT = [6, 2, 4, 1, 5, 0, 3];                                            // where each row starts before the sort (row index -> slot)
// the funnel: identical players (same true average), more or fewer tries; the left columns swing wide, the right ones hardly move
const FUN = []; { const fr = rng(7703); for (const n of [1, 2, 3, 5, 8, 13, 20, 32, 50, 80, 130, 200, 320, 500, 800]) for (let j = 0; j < 4; j++) FUN.push({ n, j, s: fr() * 1000 }); }
const gauss = (s) => { const u1 = Math.max(1e-6, hash(s)), u2 = hash(s + 17.3); return Math.sqrt(-2 * Math.log(u1)) * Math.cos(6.2832 * u2); };
let boardKey = '';
function drawBoard(t) {
  const g = BD.g, w = 768, h = 1056;
  const ph = t < T.hit ? 0 : t < T.turn ? 1 : t < T.b6 ? 2 : t < T.rehook ? 3 : 4;
  g.fillStyle = BG; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,225,160,.35)'; g.lineWidth = 4; rr(g, 14, 14, w - 28, h - 28, 26); g.stroke();
  if (ph === 0) {                                                                // the live score: he needs 4 for an average of 100
    ctext(g, 'TEST · THE OVAL · 1948', w / 2, 92, '700 34px Inter', DIM);
    ctext(g, 'NEEDS', w / 2, 250, '800 96px Figtree', WHITE);
    const pulse = 1 + 0.06 * Math.sin(t * 7) * seg(t, T.beat2, T.beat2 + 0.3);
    g.save(); g.translate(w / 2, 520); g.scale(pulse, pulse); ctext(g, '4', 0, 0, '900 400px Figtree', AMB); g.restore();
    ctext(g, 'FOR AN AVERAGE', w / 2, 790, '800 54px Figtree', WHITE); ctext(g, 'OF 100', w / 2, 862, '800 54px Figtree', WHITE);
    ctext(g, 'career runs 6,996', w / 2, 968, '700 34px Inter', DIM);
    if (t > T.beat2 && t < T.beat2 + 0.5) { g.strokeStyle = 'rgba(255,200,74,' + (1 - seg(t, T.beat2, T.beat2 + 0.5)).toFixed(2) + ')'; g.lineWidth = 18; rr(g, 26, 26, w - 52, h - 52, 22); g.stroke(); }
    return;
  }
  if (ph === 1) {                                                                // out for zero: 99.94
    ctext(g, 'TEST · THE OVAL · 1948', w / 2, 92, '700 34px Inter', DIM);
    ctext(g, 'OUT', w / 2, 260, '900 150px Figtree', RED); ctext(g, 'bowled · 0', w / 2, 380, '800 58px Figtree', WHITE);
    const u = seg(t, T.zero - 0.05, T.zero + 0.3);
    if (u > 0) { g.globalAlpha = u; ctext(g, 'CAREER AVERAGE', w / 2, 560, '700 40px Inter', DIM); ctext(g, '99.94', w / 2, 720, '900 190px JBM', GOLD); ctext(g, '80 innings', w / 2, 860, '700 40px Inter', DIM); g.globalAlpha = 1; }
    return;
  }
  if (ph === 2) {                                                                // the all-time list: two short careers above him
    ctext(g, 'TEST BATTING AVERAGES', w / 2, 82, '800 42px Figtree', GOLD); ctext(g, 'all time · no minimum', w / 2, 132, '600 30px Inter', DIM);
    const slots = AVG.map((r, i) => i);
    AVG.forEach((r, i) => {
      const inn = seg(t, r.slide() - 0.08, r.slide() + 0.22), y0 = 260 + (i === 2 ? 2 * 280 * eio(seg(t, T.two - 0.05, T.men + 0.3)) : 0);
      const y = i === 2 ? y0 - 0 : 260 + i * 280, a = i === 2 ? 1 : eio(inn); if (a <= 0.01) return;
      const x = i === 2 ? 0 : (1 - a) * -w;
      g.save(); g.translate(x, i === 2 ? y0 - 260 : 0); g.globalAlpha = Math.min(1, a * 1.2);
      const yy = i === 2 ? 260 : y;
      g.fillStyle = i === 2 ? 'rgba(255,200,74,.12)' : 'rgba(255,255,255,.07)'; rr(g, 40, yy - 90, w - 80, 230, 22); g.fill();
      ctext(g, (i + 1) + '', 84, yy - 20, i === 2 && t > T.beat ? '900 58px JBM' : '800 46px JBM', i === 2 && t > T.beat ? RED : DIM);
      ctext(g, r.a, 116, yy - 20, '900 104px JBM', i === 2 ? GOLD : WHITE, 'left');
      const shown = t >= r.ts() - 0.02; const n = shown ? r.n : 0;
      ctext(g, shown ? (r.n + ' innings') : '? innings', 526, yy - 46, '800 34px Inter', shown ? (i === 2 ? GOLD : AMB) : DIM, 'left');
      ctext(g, r.lab, 526, yy + 4, '600 28px Inter', DIM, 'left');
      // the innings tiles: 80 in two rows of 40, or 1, or 2
      const k = shown ? Math.min(n, Math.floor(seg(t, r.ts(), r.ts() + (n > 5 ? 0.45 : 0.12)) * n + 0.999)) : 0;
      for (let q = 0; q < k; q++) { const col = q % 40, row = Math.floor(q / 40); g.fillStyle = i === 2 ? GOLD : AMB; const tw = n > 5 ? 14 : 40; g.fillRect(66 + col * (n > 5 ? 16 : 50), yy + 64 + row * 26, tw, 20); }
      // COPY pills on the two short careers ("you copy them when you trade")
      if (i < 2 && t > T.copy - 0.05) { const pu = back(seg(t, T.copy - 0.05, T.copy + 0.25)), pl = 1 + 0.08 * Math.sin((t - T.copy) * 9) * win(t, T.trade - 0.1, T.why, 0.1, 0.2);
        g.save(); g.translate(600, yy + 70); g.scale(pu * pl, pu * pl); g.fillStyle = AMB; rr(g, -88, -30, 176, 60, 30); g.fill(); ctext(g, 'COPY', 0, 2, '900 38px Figtree', '#1C1300'); g.restore(); }
      g.restore();
    });
    return;
  }
  if (ph === 3) {                                                                // the funnel: same skill, more or fewer tries
    ctext(g, 'SAME SKILL', w / 2, 82, '800 44px Figtree', GOLD); ctext(g, 'only the number of tries differs', w / 2, 134, '600 30px Inter', DIM);
    const X0 = 96, X1 = w - 50, Y0 = 940, Y1 = 200, ymax = 150, xf = n => X0 + (X1 - X0) * Math.log(n) / Math.log(800), yf = v => Y0 - (Y0 - Y1) * c01(v / ymax);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(X0, Y1 - 20); g.lineTo(X0, Y0); g.lineTo(X1, Y0); g.stroke();
    ctext(g, 'average', X0 + 6, Y1 - 44, '700 28px Inter', DIM, 'left'); ctext(g, 'tries →', X1, Y0 + 44, '700 28px Inter', DIM, 'right');
    ctext(g, '1', X0, Y0 + 44, '700 26px JBM', DIM); ctext(g, '800', X1 - 120, Y0 + 44, '700 26px JBM', DIM);
    g.setLineDash([14, 12]); g.strokeStyle = 'rgba(59,224,142,.75)'; g.beginPath(); g.moveTo(X0, yf(50)); g.lineTo(X1, yf(50)); g.stroke(); g.setLineDash([]);
    ctext(g, 'true skill', X1 - 4, yf(50) - 24, '700 26px Inter', GRN, 'right');
    const k = Math.floor(t / 0.33), wild = 1 + 0.45 * win(t, T.wilder - 0.05, T.rehook, 0.2, 0.3), show = seg(t, T.b6, T.b6 + 0.5);
    FUN.forEach((f, i) => { if (i / FUN.length > show * 1.02) return; const v = 50 + 36 * gauss(f.s + k * 3.7) * wild / Math.sqrt(f.n), x = xf(f.n) + (f.j - 1.5) * 7, y = yf(Math.max(0, v));
      g.fillStyle = f.n <= 3 ? AMB : WHITE; g.beginPath(); g.arc(x, y, f.n <= 3 ? 13 : 10, 0, 6.2832); g.fill(); });
    const lu = seg(t, T.fewer, T.fewer + 0.4); g.globalAlpha = lu; ctext(g, 'few tries: anything', 470, 196, '800 32px Figtree', AMB); g.globalAlpha = 1;
    return;
  }
  // ph 4: the traders, sorted by win rate
  ctext(g, 'TRADERS', w / 2, 76, '800 46px Figtree', GOLD); ctext(g, 'sorted by win rate', w / 2, 126, '600 30px Inter', DIM);
  const so = eio(seg(t, T.sort, T.sort + 0.9)), RH = 110, Y0 = 186;
  const bx0 = 150, bx1 = 600, bw = bx1 - bx0;
  const line = seg(t, T.ff - 0.05, T.ff + 0.3);
  TRD.forEach((r, i) => {
    const slot = lerp(UNSORT[i], i, so), y = Y0 + slot * RH;
    const hid = i < 3 && t < T.shortest + i * 0.16, hl = (r.n === 1000 && win(t, T.thousand - 0.05, T.b10, 0.2, 0.4)) || 0, top = i === 1 && t > T.copy10 - 0.1;
    g.fillStyle = top ? 'rgba(247,166,0,.28)' : hl ? 'rgba(59,224,142,' + (0.18 * hl).toFixed(2) + ')' : 'rgba(255,255,255,.06)'; rr(g, 34, y, w - 68, RH - 12, 18); g.fill();
    ctext(g, (Math.round(slot) + 1) + '', 66, y + 48, '800 34px JBM', DIM);
    if (hid) { const p = 0.5 + 0.5 * Math.sin(t * 8 + i); g.fillStyle = 'rgba(255,255,255,' + (0.12 + 0.1 * p * win(t, T.guess - 0.1, T.shortest, 0.2, 0.1)).toFixed(2) + ')'; rr(g, 96, y + 12, w - 150, RH - 38, 14); g.fill(); ctext(g, '?', w / 2 + 20, y + 52, '900 62px Figtree', WHITE); return; }
    const rv = i < 3 ? back(seg(t, T.shortest + i * 0.16, T.shortest + i * 0.16 + 0.3)) : 1;
    g.save(); g.translate(0, (1 - rv) * 20); g.globalAlpha = Math.min(1, rv);
    g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(bx0, y + 14, bw, 34);
    g.fillStyle = r.w >= 80 ? AMB : '#8FB8FF'; g.fillRect(bx0, y + 14, bw * r.w / 100, 34);
    ctext(g, r.w + '%', bx1 + 14, y + 32, '900 44px JBM', WHITE, 'left');
    // the record behind it: one tick per trade (a strip for the long ones)
    const tr = r.n <= 12 ? r.n : 0; g.fillStyle = r.n <= 12 ? GOLD : 'rgba(143,184,255,.9)';
    if (tr) for (let q = 0; q < tr; q++) g.fillRect(bx0 + q * 22, y + 60, 16, 20); else g.fillRect(bx0, y + 60, bw, 20);
    ctext(g, r.n.toLocaleString('en-US') + (r.n === 1 ? ' trade' : ' trades'), r.n <= 12 ? bx0 + tr * 22 + 12 : bx1 + 14, y + 71, '800 28px Inter', r.n <= 12 ? GOLD : '#BFD4FF', 'left');
    if (top) { g.fillStyle = AMB; rr(g, w - 196, y + 52, 150, 42, 21); g.fill(); ctext(g, t > T.copy10 + 0.35 ? 'COPIED ✓' : 'COPY', w - 121, y + 74, '900 26px Figtree', '#1C1300'); }
    g.restore();
  });
  if (line > 0) { const x = bx0 + bw * 0.55; g.globalAlpha = line; g.setLineDash([16, 12]); g.strokeStyle = RED; g.lineWidth = 6; g.beginPath(); g.moveTo(x, Y0 - 16); g.lineTo(x, Y0 + 7 * RH - 10); g.stroke(); g.setLineDash([]); ctext(g, '55%', x, Y0 - 34, '900 34px JBM', RED); g.globalAlpha = 1; }
  const nu = seg(t, T.almost, T.almost + 0.35); if (nu > 0 && t < T.b10 + 0.6) { g.globalAlpha = nu; ctext(g, 'a coin, 1,000 trades: past 55%', w / 2, Y0 + 7 * RH + 26, '700 30px Inter', WHITE); ctext(g, 'about 1 time in 1,400', w / 2, Y0 + 7 * RH + 66, '800 32px Figtree', GOLD); g.globalAlpha = 1; }
}

// ───────────────────────── overlay (captions, word, labels)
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
// the word (OPEN text = word): one giant word at y 215-420 from frame 0; it lifts away when the first sentence ends (T.wordOut)
if (WRD) { const st = document.createElement('style'); st.textContent = `
.wrd{z-index:7;}
.wrd span{display:block;font:800 210px/1 'Figtree',sans-serif;letter-spacing:-6px;white-space:nowrap;}
.wrd .o{position:absolute;left:0;top:0;color:#12131C;-webkit-text-stroke:26px #12131C;text-shadow:0 14px 0 #12131C,0 24px 46px rgba(5,7,20,.6);}
.wrd .f{position:relative;color:#FFFFFF;}
.wrd em{font-style:normal;color:#F7A600;}
`; document.head.appendChild(st);
  wrdEl = mk('wrd', `<span class="o">${WRD.text.replace(/&/g, '&amp;')}</span><span class="f">${WRD.text.replace(/&/g, '&amp;').replace(/([?!]+)$/, '<em>$1</em>')}</span>`); }
{ const st = document.createElement('style'); st.textContent = `
.pnl{width:860px;box-sizing:border-box;padding:24px 30px 22px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.pnl .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#FFD27A;} .pnl .t b{font:800 30px/1 'JBM',monospace;letter-spacing:0;color:#fff;margin:0 3px;vertical-align:-2px;}
.pnl .f{margin-top:14px;font:700 40px/1.2 'Figtree',sans-serif;color:#fff;} .pnl .f b{font:800 54px/1 'JBM',monospace;color:#FFC84A;margin:0 6px;}
.pnl .src{margin-top:12px;font:500 19px/1.3 'Inter',sans-serif;letter-spacing:.03em;color:rgba(255,255,255,.62);white-space:normal;}
.coins{margin-top:18px;display:flex;justify-content:center;gap:18px;}
.coins i{display:block;width:96px;height:96px;border-radius:50%;box-sizing:border-box;border:6px solid #5B6176;background:#2A2F40;font:800 50px/84px 'JBM',monospace;font-style:normal;color:transparent;}
.coins i.h{background:#F7C84A;border-color:#FFE7A0;color:#4A3400;box-shadow:0 0 26px rgba(255,200,74,.55);}
.stampx{font:900 92px/1 'Figtree',sans-serif;color:#FF5A4E;-webkit-text-stroke:3px #12131C;transform-origin:50% 50%;}
.big4{font:900 88px/1 'JBM',monospace;color:#FFC84A;text-shadow:0 6px 0 #12131C,0 0 30px rgba(5,7,20,.7);}
`; document.head.appendChild(st); }
const youTag = mk('tag am', 'you');
const placeChip = mk('chip', 'The Oval · 14 Aug 1948');
const needTag = mk('tag lg', 'needs <b>4</b>');
const outTag = mk('tag lg', '<b style="color:#FF6B5B">OUT</b> for <b>0</b>');
const avgTag = mk('big4', '99.94');
const turnChip = mk('chip am', 'you copy them · when you trade');
const whyChip = mk('chip', 'the greatest · and two short careers');
const ruleChip = mk('chip am', 'fewer tries · wilder average');
const rehookChip = mk('chip am', 'sorted by win rate · who’s on top?');
const coinEl = mk('pnl', `<div class="t">a fair coin · <b>5</b> flips</div><div class="coins">${'<i>H</i>'.repeat(5)}</div><div class="f"></div><div class="src">5 heads in a row: (1/2)<sup>5</sup> = 1/32 (exact)</div>`);
const coinIs = [...coinEl.querySelectorAll('.coins i')], coinF = coinEl.querySelector('.f'), coinSrc = coinEl.querySelector('.src');
const longChip = mk('chip', 'a coin · 1,000 trades');
const crownTag = mk('tag lg', '<b>5</b> innings');
const crownX = mk('stampx', 'NOT YET');
const copyTag = mk('tag am', 'copy · <b>5</b> trades');
const bestTag = mk('tag lg', 'top of your list · <b>5</b> trades');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (wrdEl) { const w = wrdEl.querySelector('.f').offsetWidth; if (w > 960) wrdEl.querySelectorAll('span').forEach(s => { s.style.fontSize = (210 * 960 / w).toFixed(1) + 'px'; }); }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Test averages: ESPNcricinfo, Wikipedia, Wisden (batsmen out at least once). Coin odds: exact, odds.py.\nThe traders are fair coins: an illustration of how chance works, not a trading rule. Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

function updateUI(t) {
  SH = shAt(t); YMIN = SH0 ? 540 + 160 * SH / SH0 : 540;
  updateCaption(t);
  if (wrdEl) { const u = seg(t, T.wordOut, T.wordOut + 0.42); place(wrdEl, W / 2, 318 - 150 * eio(u), 1 - u, 1 - 0.32 * eio(u)); }
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  // you
  putW(youTag, proj(YX, 2.55, YZ), Math.max(win(t, -1, T.air + 0.25, 0.01, 0.2), win(t, T.copy + 0.25, T.why + 0.3, 0.2, 0.2), win(t, T.sort + 0.6, T.b8 + 0.4, 0.2, 0.2), win(t, T.copy10 + 0.3, DUR + 1, 0.2, 0.1)), 1);
  // the live moment
  putW(needTag, proj(0.3, 2.85, ZS + 1.0), win(t, T.four - 0.05, T.air + 0.2, 0.2, 0.2), pop(t, T.four - 0.05));
  put(placeChip, W / 2, 472, win(t, T.wordOut + 0.15, T.turn - 0.1, 0.25, 0.2), pop(t, T.wordOut + 0.15));
  putW(outTag, proj(0.0, 1.55, ZS - 0.2), win(t, T.hit + 0.12, T.zero + 0.35, 0.15, 0.2), pop(t, T.hit + 0.12) * (1 + 0.08 * win(t, T.hit + 0.12, T.hit + 0.4, 0.06, 0.2)));
  putW(avgTag, proj(0.3, 2.7, ZS + 1.0), win(t, T.zero + 0.05, T.turn + 0.1, 0.18, 0.2), pop(t, T.zero + 0.05));
  put(turnChip, W / 2, 472, win(t, T.copy, T.why - 0.05, 0.2, 0.2), pop(t, T.copy));
  put(whyChip, W / 2, 472, win(t, T.why + 0.4, T.b6 - 0.1, 0.25, 0.2), pop(t, T.why + 0.4));
  put(ruleChip, W / 2, 472, win(t, T.fewer, T.rehook - 0.1, 0.2, 0.2), pop(t, T.fewer));
  put(rehookChip, W / 2, 412, win(t, T.winr - 0.05, T.shortest + 0.1, 0.18, 0.2), pop(t, T.winr - 0.05));
  // five coin flips, all heads: 1 in 32
  { const o = win(t, T.five8 - 0.1, T.b9 - 0.1, 0.22, 0.25); coinIs.forEach((e, i) => { const f = seg(t, T.flipT[i], T.flipT[i] + 0.22); setCls(e, f >= 1 ? 'h' : ''); e.style.transform = `rotateX(${(f > 0 && f < 1 ? f * 720 : 0).toFixed(0)}deg) scale(${(1 + 0.15 * win(t, T.flipT[i] + 0.2, T.flipT[i] + 0.45, 0.05, 0.2)).toFixed(3)})`; });
    coinF.innerHTML = t < T.one8 - 0.05 ? (t > T.perfect - 0.05 ? 'perfect: <b>5</b> of <b>5</b>' : '') : 'perfect <b>1</b> time in <b>32</b>';
    coinSrc.style.opacity = seg(t, T.tt, T.tt + 0.3).toFixed(2); place(coinEl, W / 2, 1400, o, pop(t, T.five8 - 0.1)); }
  put(longChip, W / 2, 412, win(t, T.thousand - 0.05, T.b10 - 0.15, 0.2, 0.2), pop(t, T.thousand - 0.05));
  // the crown that doesn't land
  putW(crownTag, proj(NEXT.position.x, 2.4, NEXT.position.z), win(t, T.batsman, T.but10 + 0.2, 0.2, 0.2), pop(t, T.batsman));
  { const p = proj(NEXT.position.x, 4.2, NEXT.position.z); place(crownX, Math.min(860, Math.max(220, p[0])), Math.max(YMIN + 40, p[1] - 40), p[2] ? win(t, T.inn10, T.but10 + 0.1, 0.12, 0.2) : 0, pop(t, T.inn10, 0.25) * (1.15 - 0.15 * seg(t, T.inn10, T.inn10 + 0.2))); crownX.style.rotate = '-8deg'; }
  putW(copyTag, proj(YX + 0.3, 2.9, YZ), win(t, T.copy10 - 0.05, T.b11 + 0.4, 0.18, 0.2), pop(t, T.copy10 - 0.05));
  putW(bestTag, proj(...bpt(0.5, 0.06)), win(t, T.list - 0.1, T.maybe2 + 0.2, 0.2, 0.25), pop(t, T.list - 0.1), 1, YMIN, 860);
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 1020, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function poseRunner(g, ph, amp, lean = 0) { g.userData.pose(ph, amp, lean); }
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];

  updateCrowd(t);
  FLASH.forEach(f => { const a = win(t, f.t, f.t + 0.14, 0.02, 0.1); f.sp.material.opacity = 0.95 * a; f.sp.visible = a > 0.01; });
  const clap = clapAt(t);
  BANK.forEach((b, i) => { const st = standAt(t, (i % 7) / 7); b.arms.visible = clap > 0.3 && i % 2 === 0; b.m.position.y = Math.max(0, Math.sin(t * 7 + b.ph)) * 0.12 * clap; b.m.scale.y = (0.8 + 0.2 * st) * (0.94 + 0.06); });
  // you: watching, cheering after the wicket, the phone up for "you copy" (twice)
  { const ph1 = win(t, T.copy - 0.1, T.why + 0.2, 0.2, 0.3), ph2 = win(t, T.but10 + 0.05, DUR + 1, 0.2, 0.1), phn = Math.max(ph1, ph2), ch = win(t, T.hit + 0.2, T.turn - 0.1, 0.1, 0.2);
    phoneArm.visible = phn > 0.5; youArms.visible = ch > 0.5 && phn < 0.5;
    youG.position.y = Math.max(0, Math.sin(t * 8)) * 0.14 * ch;
    youG.rotation.y = lerp(youFace, youFace + 0.9, Math.max(phn, win(t, T.b6, T.b8, 0.4, 0.4) * 0.8));       // turn towards the board while it talks
    const pp = new THREE.Vector3(0.47, 1.83, 0.3).applyMatrix4(youG.matrixWorld); phoneGlow.position.copy(pp); phoneGlow.material.opacity = 0.85 * phn * (0.8 + 0.2 * Math.sin(t * 6)); phoneGlow.visible = phn > 0.02;
    youRing.scale.setScalar(1.25 + 0.08 * Math.sin(t * 5)); YOU_MAT.emissiveIntensity = 0.14 + 0.4 * night; youLight.intensity = 22 * night; }
  // the bowler: follow-through in slow motion until the hit, then arms up
  { const slow = t < T.hit, tt = slow ? (t - T.release) * 0.16 : (T.hit - T.release) * 0.16 + (t - T.hit) * 0.6;
    const z = ZB - 0.9 - Math.min(3.2, tt * 3.5) - (slow ? 0 : Math.min(1.0, (t - T.hit) * 0.4));
    BOWL.position.set(0.7, 0, z); poseRunner(BOWL, 1.2 + tt * 9, slow ? 0.55 : 0.25 * (1 - seg(t, T.hit, T.hit + 0.8)), 0.25 * (slow ? 1 : 1 - seg(t, T.hit, T.hit + 0.5)));
    bowlArm.visible = !slow && t < T.why; BOWL.position.y = !slow ? Math.max(0, Math.sin((t - T.hit) * 7)) * 0.25 * win(t, T.hit + 0.2, T.why, 0.1, 0.3) : 0; }
  // the batsman: plays back, misses; then walks off (gone before the lists); the next batsman walks in
  { const play = sm(T.air - 0.1, T.hit - 0.05, t), walk = c01((t - T.zero - 0.5) / 9);
    if (t < T.zero + 0.5) { BAT.position.set(0.32 - 0.05 * play, 0, ZS + 1.0 - 0.35 * play); BAT.rotation.y = -Math.PI / 2; bat.rotation.z = 0.5 * Math.sin(play * Math.PI) - 0.15; bat.rotation.x = 0.0; }
    else { const tx = -4.5, tz = TIER0 + 2.2, x = lerp(0.27, tx, walk), z = lerp(ZS + 0.65, tz, walk); BAT.position.set(x, 0, z); BAT.rotation.y = -Math.atan2(tz - (ZS + 0.65), tx - 0.27) * -1; BAT.rotation.y = -Math.atan2(tz - z, tx - x); poseRunner(BAT, t * 5.2, 0.35 * c01(walk * 20)); bat.rotation.z = -0.6; }
    BAT.visible = walk < 0.98;
    const nw = c01((t - (T.b8 + 2.0)) / 7.5), nsx = 6.0, nsz = TIER0 + 2.2;
    NEXT.visible = t > T.b8 + 2.0; NEXT.position.set(lerp(nsx, 0.3, eio(nw)), 0, lerp(nsz, ZS + 1.0, eio(nw))); NEXT.rotation.y = nw < 1 ? -Math.atan2(ZS + 1.0 - nsz, 0.3 - nsx) : -Math.PI / 2; poseRunner(NEXT, t * 5.2, nw < 1 ? 0.4 : 0); }
  // fielders: crouched for the ball, arms up after the wicket
  FIELDERS.forEach((f, i) => { const ch = win(t, T.hit + 0.15 + (i % 4) * 0.05, T.why + 0.2, 0.12, 0.4); CHEER[i].visible = ch > 0.4; f.position.y = Math.max(0, Math.sin(t * 9 + i)) * 0.3 * ch; f.userData.pose(0, 0, 0); });
  // the ball, its glow and trail; the stumps and bails
  { const p = ballAt(t); BALL.position.set(...p); ballGlow.position.set(...p); ballGlow.material.opacity = 0.8 * (1 - seg(t, T.hit + 0.2, T.hit + 0.8)); BALL.visible = t < T.turn + 2;
    TRAIL.forEach((m, k) => { const q = ballAt(t - (k + 1) * 0.11); m.position.set(...q); m.material.opacity = t < T.hit ? 0.42 * (1 - k / TRAIL.length) : 0; m.visible = t < T.hit; });
    const reset = t > T.b8 + 1.0, hit = reset ? 0 : seg(t, T.hit, T.hit + 0.5);
    STUMPS.forEach((m, k) => { m.rotation.x = k === 2 ? -0.35 * eo(hit) : k === 1 ? -0.12 * eo(hit) : 0; });
    BAILS.forEach((b, k) => { const u = t - T.hit; if (u < 0 || reset) { b.m.position.set(b.x, 0.72, ZS); b.m.rotation.set(0, 0, 0); return; } const tau = Math.min(u, 1.2) * (u < 0.6 ? 0.55 : 1); const vx = k ? 1.6 : -0.9, vz = -2.2 - k * 0.6, vy = 3.4 - k * 0.4; const y = Math.max(0.03, 0.72 + vy * tau - 4.9 * tau * tau);
      b.m.position.set(b.x + vx * tau, y, ZS + vz * tau); b.m.rotation.set(tau * (9 + k * 3), tau * 5, tau * (7 - k * 4)); }); }
  // the crown: comes down towards the next batsman's head, stops short, and lifts away
  { const a = seg(t, T.crowns - 0.1, T.crowns + 0.8), st = seg(t, T.inn10, T.inn10 + 0.5), y = 2.2 + 6 * (1 - eo(a)) + 0.6 + 0.9 * st + 0.12 * Math.sin(t * 3);
    CROWN.visible = t > T.crowns - 0.15 && t < T.b11 + 0.5; CROWN.position.set(NEXT.position.x, y, NEXT.position.z); CROWN.rotation.y = t * 1.3; CROWN.scale.setScalar(1 - 0.25 * seg(t, T.but10, T.b11)); crownGlow.position.copy(CROWN.position); crownGlow.material.opacity = 0.7 * win(t, T.crowns, T.but10 + 0.4, 0.3, 0.4); }
  // the scoreboard
  { const up = back(seg(t, T.turn - 0.1, T.two + 0.12)); SBG.visible = t > T.turn - 0.12; SBG.position.y = -(SBY + SBH / 2 + 1.5) * (1 - up); boardGlow.visible = SBG.visible; }
  drawBoard(t); BD.tx.needsUpdate = true; boardGlow.material.opacity = 0.25 * (Math.max(win(t, T.beat2, T.beat2 + 0.6, 0.05, 0.4), win(t, T.turn, T.turn + 0.7, 0.05, 0.5), win(t, T.rehook, T.rehook + 0.7, 0.05, 0.5)) + 0.3 * night);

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
  const boxes = [[SX0, SX1, tierZ(NTIER - 1) - 0.5, TIER0 + 0.8, 0, tierY(NTIER - 1) + 0.5, 'stand'], [SX0, SX1, tierZ(NTIER - 1) - 1, tierZ(NTIER - 1) + 13, ROOFY - 1.2, ROOFY + 0.4, 'roof'],
    [SBX - 4.6, SBX + 4.6, SBZ - 2.2, SBZ + 1.6, 0, SBY + SBH / 2 + 1, 'scoreboard'], [YX - 0.5, YX + 0.5, YZ - 0.5, YZ + 0.5, 0, 2.2, 'you'], [-0.6, 0.9, ZS - 3.2, ZS + 1.6, 0, 2.0, 'batsman and keeper']];
  for (const f of FIELD) boxes.push([f.position.x - 0.5, f.position.x + 0.5, f.position.z - 0.5, f.position.z + 0.5, 0, 2.0, 'fielder']);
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', flashes: FLASH.map(f => r3(f.t)).sort((a, b) => a - b), flips: T.flipT.map(r3), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 210px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '800 58px JBM', '800 22px Inter', '700 19px Inter', '900 120px JBM', '900 400px Figtree', '800 96px Figtree', '700 34px Inter', '600 30px Inter', '800 34px Inter', '900 62px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
