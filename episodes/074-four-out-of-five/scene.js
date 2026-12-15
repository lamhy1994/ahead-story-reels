// Four Out of Five (episode 74, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a fan zone in a beer garden on a sunny Saturday, a giant screen at the far end, standing tables full of
// people holding betting slips. The last game of your five-team slip is on the screen; four teams have won. The other side scores
// (1.45 s): everyone groans, slips fly. The scoreboard at the top (OPEN text = board) keeps the score of the slip, then of the trade.
// At the turn the screen becomes a price chart: a wick takes your stop, then the price goes the way you called. "Here's why": the screen
// shows the five teams as a chain; their chances multiply from 80% down to 33%; a hundred slips: 33 win, 41 lose by one. "A trade is a
// slip too": direction, timing, a stop no wick touches; at seven in ten each it works one time in three; a hundred trades: 34 work, 44
// miss by one. Golden light: one slip in three, one trade in three. Sunset: you turn round with your slip. Nobody let you down.
import * as THREE from 'three';
import { SKIN, rng, GB, person, crowdGeos, bushTree, umbrella, kiosk, bunting } from './kit.js';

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
const OPEN = Object.assign({ words: 'quote', text: 'board', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
// text: banner (retired 16 Dec 2026) or board -> the top band (y 205-365) is taken for the whole video; everything else in the top band moves down by SH
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, SH = (BAN || BRD) ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  one1: wt(1, '“One') - 0.05, always: wt(1, 'always') - 0.08, lets: wt(1, 'lets') - 0.08, down1: wt(1, 'down'), says: wt(1, 'says') - 0.08, everyone: wt(1, 'everyone') - 0.08, with1: wt(1, 'with') - 0.05, fiveteam: wt(1, 'five-team') - 0.08, betting: wt(1, 'betting') - 0.08, slip1: wt(1, 'slip') - 0.08,
  turn: S(2) - 0.05, same: wt(2, 'same') - 0.08, trades: wt(2, 'trades') - 0.1, called: wt(2, 'called') - 0.08, right2: wt(2, 'right') - 0.08, still: wt(2, 'still') - 0.08, lost2: wt(2, 'lost') - 0.08,
  why: S(3) - 0.05, why3: wt(3, 'why') - 0.08,
  b4: S(4) - 0.05, slip4: wt(4, 'slip') - 0.08, every: wt(4, 'every') - 0.08, team4: wt(4, 'team') - 0.08, chances: wt(4, 'chances') - 0.08, multiply: wt(4, 'multiply') - 0.1,
  b5: S(5) - 0.05, eight: wt(5, 'eight') - 0.08, each5: wt(5, 'each') - 0.08, all5: wt(5, 'all') - 0.08, five5: wt(5, 'five') - 0.08, one5: wt(5, 'one') - 0.08, three5: wt(5, 'three') - 0.08,
  b6: S(6) - 0.05, losing6: wt(6, 'losing') - 0.08, exactly: wt(6, 'exactly') - 0.08, one6: wt(6, 'one') - 0.08, more6: wt(6, 'more') - 0.08, winning6: wt(6, 'winning') - 0.08,
  b7: S(7) - 0.05, trade7: wt(7, 'trade') - 0.08, slip7: wt(7, 'slip') - 0.08, direction7: wt(7, 'direction') - 0.08, timing: wt(7, 'timing') - 0.08, stop: wt(7, 'stop') - 0.08, wick: wt(7, 'wick') - 0.08, touches: wt(7, 'touches') - 0.05,
  rehook: S(8) - 0.05, right8: wt(8, 'right') - 0.08, direction8: wt(8, 'direction') - 0.08,
  b9: S(9) - 0.05, seven: wt(9, 'seven') - 0.08, ten9: wt(9, 'ten') - 0.08, whole: wt(9, 'whole') - 0.08, works: wt(9, 'works') - 0.08, one9: wt(9, 'one') - 0.08, three9: wt(9, 'three') - 0.08,
  b10: S(10) - 0.05, losing10: wt(10, 'losing') - 0.08, one10: wt(10, 'one') - 0.08, more10: wt(10, 'more') - 0.08, winning10: wt(10, 'winning') - 0.08,
  b11: S(11) - 0.05, five11: wt(11, 'Five') - 0.08, three11a: wt(11, 'three', 0) - 0.08, three11b: wt(11, 'Three') - 0.08, calls: wt(11, 'calls') - 0.08, three11c: wt(11, 'three', 1) - 0.08,
  b12: S(12) - 0.05, maybe1: wt(12, 'Maybe', 0) - 0.1, nothing12: wt(12, 'nothing') - 0.08, down12: wt(12, 'down') - 0.08, maybe2: wt(12, 'Maybe', 1) - 0.1, needed: wt(12, 'needs') - 0.08, everything: wt(12, 'everything') - 0.08,
  end: E(12),
};
T.beat2 = 1.45;                              // the other side scores in the last game: the fifth team lets everyone down
T.goal = T.beat2;
T.use = T.end + 0.3;
T.wickHit = T.trades + 0.55;                 // the turn's chart: a wick takes your stop ...
T.upRun = T.right2 - 0.05;                   // ... then the price goes the way you called
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 120, 700);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.2, 3000);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.25; sun.shadow.camera.near = 1; sun.shadow.camera.far = 400; scene.add(sun, sun.target);
const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF4ECD2, 0xE9E6D8, 0xFFF1D6, 3.1, 0xCFE8FF, 0xD2AE7C, 1.8, 0, 40, 52, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 2.9, 0xE8D2B0, 0xC08A55, 1.6, 0.2, 30, 24, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9A58, 2.5, 0xD8B8E0, 0xA87A58, 1.9, 0.7, 22, 9, 0xFFB060, 56),
};
// one Saturday afternoon: bright through the story and the numbers, golden on "one in three", sunset on the last line
const SKY = [[0, 'DAY'], [T.b11 - 0.3, 'DAY'], [T.b11 + 1.6, 'GOLDEN'], [T.b12 - 0.1, 'GOLDEN'], [T.b12 + 2.4, 'SUNSET'], [DUR + 1, 'SUNSET']];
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

// ───────────────────────── the beer garden: grass, a paved square under the tables, a fence, trees, a bar kiosk, bunting, string lights
const grass = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x86B85E })); grass.receiveShadow = true; scene.add(grass);
const gd = new GB();
gd.box(22, 0.04, 22, 0xDCCFB6, 0, 0.02, -3.5);                                                                    // the paved square (x -11..11, z -14.5..7.5)
for (let i = -10; i <= 10; i += 2) gd.box(0.05, 0.045, 22, 0xC9BB9E, i, 0.022, -3.5);
for (let k = -14; k <= 7; k += 2) gd.box(22, 0.045, 0.05, 0xC9BB9E, 0, 0.022, k + 0.5);
for (const s of [-1, 1]) { for (let z = -14; z <= 8; z += 0.55) gd.box(0.08, 0.75, 0.1, 0xF6F1E6, s * 12.5, 0.375, z); gd.box(0.06, 0.08, 22.5, 0xF6F1E6, s * 12.5, 0.6, -3.2); }   // a white picket fence on both sides
// the giant screen on a truss at the far end (facing +z)
const SCX = 0, SCY = 5.0, SCZ = -14.2, SCW = 7.6, SCH = 4.75;
for (const s of [-1, 1]) { gd.box(0.36, SCY + SCH / 2 + 0.6, 0.36, 0x4A4E58, s * (SCW / 2 + 0.45), (SCY + SCH / 2 + 0.6) / 2, SCZ - 0.25); for (let y = 0.6; y < SCY + SCH / 2; y += 0.7) gd.box(0.06, 0.6, 0.06, 0x6A707C, s * (SCW / 2 + 0.45), y, SCZ - 0.05, 0, 0, 0.6); }
gd.box(SCW + 1.3, 0.36, 0.5, 0x4A4E58, 0, SCY + SCH / 2 + 0.5, SCZ - 0.25);
gd.box(SCW + 0.5, SCH + 0.45, 0.3, 0x1A1C22, SCX, SCY, SCZ - 0.18);
gd.box(5.6, 0.6, 2.2, 0x3A3F48, 0, 0.3, SCZ + 0.4); gd.box(1.1, 1.6, 1.0, 0x2C3038, -3.2, 0.8, SCZ + 0.2); gd.box(1.1, 1.6, 1.0, 0x2C3038, 3.2, 0.8, SCZ + 0.2);   // a low stage and two speakers
const gdM = gd.mesh(); scene.add(gdM);
const SCR = canvasTex(1024, 640);
const scrM = new THREE.MeshBasicMaterial({ map: SCR.tx, toneMapped: false, fog: false });
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCW, SCH), scrM); screen.position.set(SCX, SCY, SCZ - 0.02); scene.add(screen);
// the bar kiosk on the left, umbrellas, trees round the edge, bunting and string lights between poles
{ const k = kiosk(); k.position.set(-15.5, 0, -2); scene.add(k); }
{ const ur = [[-15.2, 3.6, 0xC8423A], [-15.6, -7.6, 0x2F6FB8], [15.2, 4.4, 0x2FA39A], [15.6, -8.4, 0xE0A23A]]; for (const [x, z, c] of ur) { const u = umbrella(1.1, c, 0xF6EFE2); u.position.set(x, 0, z); scene.add(u); } }
{ const tr = rng(7401); for (const [x, z, h] of [[-18, -14, 7.5], [-19, -6, 8.2], [-18.5, 6, 7], [18, -13, 7.8], [19, -4, 8.4], [18.5, 7, 7.2], [-9, -19, 8], [9.5, -19.5, 8.6], [-3, -21, 9], [4, -22, 8.8], [-14, 12, 7], [14, 12, 7.4]]) { const m = bushTree(h, tr); m.position.set(x, 0, z); scene.add(m); } }
const POLES = [[-11.2, -11], [11.2, -11], [-11.2, -3], [11.2, -3], [-11.2, 5], [11.2, 5]];
{ const pb = new GB(); for (const [x, z] of POLES) pb.cyl(0.08, 0.11, 5.6, 6, 0x6A5848, x, 2.8, z); scene.add(pb.mesh()); }
for (const [a, c] of [[[-11.2, 5.4, -11], [-11.2, 5.4, -3]], [[-11.2, 5.4, -3], [-11.2, 5.4, 5]], [[11.2, 5.4, -11], [11.2, 5.4, -3]], [[11.2, 5.4, -3], [11.2, 5.4, 5]]]) { const b = bunting(a, c, 12, 0.6); scene.add(b); }
const BULB = []; for (const [a, c] of [[[-11.2, 4.9, -11], [-11.2, 4.9, 5]], [[11.2, 4.9, -11], [11.2, 4.9, 5]]]) for (let i = 0; i <= 24; i++) { const u = i / 24; BULB.push([lerp(a[0], c[0], u), a[1] - 0.6 * Math.sin(Math.PI * u), lerp(a[2], c[2], u)]); }
const bulbM = new THREE.MeshBasicMaterial({ color: 0xFFE6B0, toneMapped: false });
const bulbs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.11, 0), bulbM, BULB.length); { const m = new THREE.Matrix4(); BULB.forEach((p, i) => bulbs.setMatrixAt(i, m.makeTranslation(p[0], p[1], p[2]))); } scene.add(bulbs);
{ const wire = new GB(); for (let i = 0; i < BULB.length - 1; i++) { if (i % 25 === 24) continue; const a = BULB[i], c = BULB[i + 1], L = Math.hypot(c[2] - a[2], c[1] - a[1]); wire.box(0.02, 0.02, L, 0x3A3A3A, a[0], (a[1] + c[1]) / 2 + 0.1, (a[2] + c[2]) / 2, Math.atan2(-(c[1] - a[1]), c[2] - a[2]), 0, 0); } scene.add(wire.mesh()); }

// ───────────────────────── standing tables in rows facing the screen (bar height), three people at each
const TBH = 1.08;
const TABLES = [];
for (const [z, xs] of [[-9.4, [-6.6, -2.2, 2.2, 6.6]], [-5.6, [-8.4, -4.4, 0, 4.4, 8.4]], [-1.8, [-6.6, -2.2, 2.2, 6.6]], [2.0, [-8.4, -4.4, 0, 4.4, 8.4]], [5.6, [-6.6, -2.2, 2.2, 6.6]]]) for (const x of xs) TABLES.push([x, z]);
{ const tb = new GB(); for (const [x, z] of TABLES) { tb.cyl(0.5, 0.5, 0.06, 14, 0xB98A5A, x, TBH, z); tb.cyl(0.52, 0.52, 0.03, 14, 0x8A6038, x, TBH - 0.045, z); tb.cyl(0.05, 0.05, TBH, 6, 0x3A3F48, x, TBH / 2, z); tb.cyl(0.28, 0.32, 0.04, 10, 0x3A3F48, x, 0.02, z); } scene.add(tb.mesh()); }
const YT = [0, -5.6];                                                                       // your table
// people: close tables get figures with an arm (they groan and throw slips); the rest are an instanced crowd
const HAIRS = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0x8A3A22];
const TOPS = [0x3B6FB8, 0xC8423A, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xB8483A, 0x23315E, 0xE8E2D0, 0x5E6B7A, 0xD94F70, 0x3B4A9A, 0x5E8FA8];     // no yellow or amber: amber is you
function figure(o = {}) {
  const g = new THREE.Group(), top = o.robe;
  const body = person({ robe: top, skin: o.skin, short: o.short, hair: o.hair, shirt: o.shirt, s: o.s ?? 1.0 }); g.add(body);
  const arm = new THREE.Group(); { const b = new GB(); b.cyl(0.07, 0.08, 0.52, 6, top, 0, -0.26, 0); b.ball(0.085, 0, o.skin, 0, -0.52, 0); arm.add(b.mesh()); }
  arm.position.set(0.1, 1.18, 0.27); arm.rotation.z = 0.15; g.add(arm);
  const arm2 = new THREE.Group(); { const b = new GB(); b.cyl(0.07, 0.08, 0.52, 6, top, 0, -0.26, 0); b.ball(0.085, 0, o.skin, 0, -0.52, 0); arm2.add(b.mesh()); }
  arm2.position.set(0.1, 1.18, -0.27); arm2.rotation.z = 0.15; g.add(arm2);
  g.userData = { arm, arm2, body }; scene.add(g); return g;
}
const faceTo = (dx, dz) => Math.atan2(-dz, dx);
const seats = (x, z) => [[x - 0.72, z + 0.05], [x + 0.72, z + 0.05], [x, z + 0.72]];   // left, right, back: everybody faces the screen (-z)
const CLOSE = new Set(['0,-5.6', '-4.4,-5.6', '4.4,-5.6', '-2.2,-9.4', '2.2,-9.4', '-2.2,-1.8', '2.2,-1.8']);
const FIG = []; const CROWD = []; const PR = rng(7402);
TABLES.forEach(([x, z], ti) => {
  const key = `${x},${z}`;
  seats(x, z).forEach(([px, pz], si) => {
    if (key === '0,-5.6' && si === 2) return;                                                // the back of your table is yours
    const o = { x: px, z: pz, f: faceTo(-0.12 * (px - x), -1), top: TOPS[(ti * 3 + si) % TOPS.length], skin: SKIN[Math.floor(PR() * 5)], hair: HAIRS[Math.floor(PR() * 6)], ph: PR() * 6.28, table: ti, mine: key === '0,-5.6' };
    if (CLOSE.has(key)) { const g = figure({ robe: o.top, skin: o.skin, short: o.hair, s: 0.96 + PR() * 0.08 }); g.position.set(px, 0, pz); g.rotation.y = o.f; o.g = g; FIG.push(o); }
    else CROWD.push(o);
  });
});
for (let i = 0; i < 26; i++) { const x = -9 + PR() * 18, z = 7.2 + PR() * 3.2; CROWD.push({ x, z, f: faceTo(-x * 0.05, -1), top: TOPS[i % TOPS.length], skin: SKIN[Math.floor(PR() * 5)], hair: HAIRS[Math.floor(PR() * 6)], ph: PR() * 6.28 }); }   // standing at the back
for (let i = 0; i < 8; i++) { const z = -6 + i * 1.3; CROWD.push({ x: -13.6 + (i % 2) * 0.6, z, f: faceTo(-1, 0), top: TOPS[(i + 5) % TOPS.length], skin: SKIN[i % 5], hair: HAIRS[i % 6], ph: PR() * 6 }); }   // the queue at the bar
const CG = crowdGeos();
const crB = new THREE.InstancedMesh(CG.body, new THREE.MeshLambertMaterial({ vertexColors: true }), CROWD.length), crH = new THREE.InstancedMesh(CG.head, new THREE.MeshLambertMaterial({ vertexColors: true }), CROWD.length), crR = new THREE.InstancedMesh(CG.hair, new THREE.MeshLambertMaterial({ vertexColors: true }), CROWD.length);
{ const c = new THREE.Color(); CROWD.forEach((p, i) => { crB.setColorAt(i, c.set(p.top)); crH.setColorAt(i, c.set(p.skin)); crR.setColorAt(i, c.set(p.hair)); }); }
for (const m of [crB, crH, crR]) { m.frustumCulled = false; m.castShadow = true; scene.add(m); }
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _p4 = new THREE.Vector3(), _s4 = new THREE.Vector3(), _ax = new THREE.Vector3(0, 1, 0);
const groanAt = t => win(t, T.goal + 0.05, T.goal + 2.4, 0.12, 0.6);
function updateCrowd(t) {
  const gr = groanAt(t), leave = seg(t, T.b12 + 0.4, DUR);
  CROWD.forEach((p, i) => { const bob = 0.02 * Math.sin(t * 1.9 + p.ph) - 0.06 * gr * (0.6 + 0.4 * Math.sin(p.ph)); _q4.setFromAxisAngle(_ax, p.f + 0.12 * Math.sin(t * 0.6 + p.ph));
    const away = p.table != null && (i % 3 === 0) ? eo(c01(leave * 1.6 - (i % 7) * 0.08)) * 9 : 0;                   // at sunset some head home
    _p4.set(p.x + away * 0.25, 0, p.z + away); _s4.set(1, 1, 1); _m4.compose(_p4, _q4, _s4); crB.setMatrixAt(i, _m4);
    _p4.set(p.x + away * 0.25, 1.43 + bob, p.z + away); _m4.compose(_p4, _q4, _s4); crH.setMatrixAt(i, _m4); crR.setMatrixAt(i, _m4); });
  for (const m of [crB, crH, crR]) m.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── you: amber top, a ring at your feet, your slip in your hand (four ticks, then the fifth game)
const YOU0 = [YT[0], YT[1] + 0.72];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const youG = figure({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, s: 1.0 }); youG.userData.body.material = YOU_MAT;
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.72, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false })); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFE2B0, 0, 9, 1.4); scene.add(youLight);
const SLIP = canvasTex(320, 480); let slipState = '';
const KITS = ['#D8302C', '#2F6FD8', '#2FA36A', '#F2F2F2', '#F2C230'];
function drawSlip(lastLost) {
  const st = lastLost ? 'x' : 'p'; if (st === slipState) return; slipState = st;
  const g = SLIP.g; g.fillStyle = '#FBF8EE'; g.fillRect(0, 0, 320, 480); g.strokeStyle = '#D9D2C0'; g.lineWidth = 6; g.strokeRect(4, 4, 312, 472);
  ctext(g, '5-TEAM SLIP', 160, 44, '800 34px Inter', '#1C1C22'); g.fillStyle = '#1C1C22'; g.fillRect(24, 74, 272, 4);
  for (let i = 0; i < 5; i++) { const y = 120 + i * 70; g.fillStyle = KITS[i]; g.beginPath(); g.arc(56, y, 20, 0, 7); g.fill(); g.strokeStyle = '#1C1C22'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#C9C2B0'; g.fillRect(92, y - 7, 120, 14);
    if (i < 4) ctext(g, '✓', 262, y + 2, '900 54px Figtree', '#1E9A50'); else ctext(g, lastLost ? '✗' : '…', 262, y + (lastLost ? 2 : -6), '900 54px Figtree', lastLost ? '#D8302C' : '#8A8F96'); }
  SLIP.tx.needsUpdate = true;
}
drawSlip(false);
const SLIP_T = [YOU0[0] + 0.1, TBH + 0.045, YOU0[1] - 0.62];                                // where your slip lies on the table
const slipM = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.45), new THREE.MeshBasicMaterial({ map: SLIP.tx, toneMapped: false, side: THREE.DoubleSide })); scene.add(slipM);
// other people's slips (plain), and the slips thrown up when the goal goes in
const PSLIP = canvasTex(64, 96); { const g = PSLIP.g; g.fillStyle = '#FBF8EE'; g.fillRect(0, 0, 64, 96); g.fillStyle = '#B8B2A2'; for (let i = 0; i < 5; i++) g.fillRect(10, 14 + i * 16, 44, 5); PSLIP.tx.needsUpdate = true; }
const pslipMat = new THREE.MeshLambertMaterial({ map: PSLIP.tx, side: THREE.DoubleSide });
const THROW = FIG.filter(o => !o.mine).slice(0, 12).map((o, k) => ({ o, t0: T.goal + 0.12 + k * 0.07, vx: (PR() - 0.5) * 1.6, vz: (PR() - 0.2) * 1.4, vy: 3.2 + PR() * 1.6, spin: (PR() - 0.5) * 14 }));
const thrown = THROW.map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.33), pslipMat); scene.add(m); return m; });
const tableSlips = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.2, 0.3).rotateX(-Math.PI / 2), pslipMat, TABLES.length * 2);
{ TABLES.forEach(([x, z], i) => { for (let k = 0; k < 2; k++) { _q4.setFromAxisAngle(_ax, PR() * 6.28); _p4.set(x - 0.2 + k * 0.4, TBH + 0.035 + k * 0.002, z + (PR() - 0.5) * 0.3); _m4.compose(_p4, _q4, _s4.set(1, 1, 1)); tableSlips.setMatrixAt(i * 2 + k, _m4); } }); } scene.add(tableSlips);

// ───────────────────────── the screen: the match, then the trade, then the sums (one canvas, redrawn every frame)
const GREEN = '#2FD27F', RED = '#FF5A4E', AMB = '#FFC84A', GREY = '#7E8494';
function pitch(g, w, h, t) {
  g.fillStyle = '#2E8B47'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) if (i % 2) { g.fillStyle = '#34974E'; g.fillRect(i * w / 8, 0, w / 8, h); }
  g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 5; g.strokeRect(40, 70, w - 80, h - 110); g.beginPath(); g.moveTo(w / 2, 70); g.lineTo(w / 2, h - 40); g.stroke(); g.beginPath(); g.arc(w / 2, (h + 30) / 2, 70, 0, 7); g.stroke();
  g.strokeRect(w - 160, (h + 30) / 2 - 120, 120, 240); g.strokeRect(40, (h + 30) / 2 - 120, 120, 240);
  const gl = seg(t, T.goal - 0.9, T.goal), bx = lerp(560, w - 70, eio(gl)), by = lerp(330, (h + 30) / 2 + 20, eio(gl));
  for (let i = 0; i < 10; i++) { const k = (i * 97) % 10, x = 240 + k * 60 + 22 * Math.sin(t * 2.3 + i) + 160 * gl * (i < 5 ? 1 : 0.4), y = 150 + ((i * 53) % 9) * 44 + 12 * Math.cos(t * 1.9 + i);
    g.fillStyle = i < 5 ? '#F2F2F2' : '#E8392E'; g.beginPath(); g.arc(Math.min(w - 90, x), y, 15, 0, 7); g.fill(); }
  g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(bx, by, 10, 0, 7); g.fill();
}
function chartAxes(g, x0, y0, x1, y1) { g.strokeStyle = 'rgba(255,255,255,0.14)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { const y = y0 + (y1 - y0) * i / 4; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); } }
function candle(g, x, o, c, hi, lo, w = 30, a = 1) { g.globalAlpha = a; const up = c <= o; g.fillStyle = up ? GREEN : RED; g.fillRect(x - 3, hi, 6, lo - hi); g.fillRect(x - w / 2, Math.min(o, c), w, Math.max(5, Math.abs(c - o))); g.globalAlpha = 1; }
// the trade on the screen: your entry, a dip whose wick goes through your stop, then the climb you called (y in canvas pixels, up = smaller)
const TR = [[300, 300], [300, 318], [318, 306], [306, 330], [330, 352], [352, 340], [340, 372], [372, 360], [360, 330], [330, 300], [300, 262], [262, 236], [236, 214], [214, 176], [176, 150], [150, 128]];
const TR_WICK = 5;                                                                        // candle 6 has the long wick down through the stop
const STOPY = 410, ENTRY = 300;
function drawTrade(g, w, h, nShow, opts = {}) {
  chartAxes(g, 70, 110, w - 60, h - 70);
  g.setLineDash([18, 12]); g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 4; g.beginPath(); g.moveTo(70, ENTRY); g.lineTo(w - 60, ENTRY); g.stroke();
  g.strokeStyle = RED; g.lineWidth = 5; g.beginPath(); g.moveTo(70, STOPY); g.lineTo(w - 60, STOPY); g.stroke(); g.setLineDash([]);
  ctext(g, 'your stop', w - 70, STOPY + 26, '800 26px Inter', RED, 'right'); ctext(g, 'you buy', 88, ENTRY - 22, '800 26px Inter', 'rgba(255,255,255,0.85)', 'left');
  for (let i = 0; i < Math.min(nShow, TR.length); i++) { const [o, c] = TR[i], x = 120 + i * 52, hi = Math.min(o, c) - 14, lo = i === TR_WICK ? STOPY + 26 : Math.max(o, c) + 14; candle(g, x, o, c, hi, lo, 30, i === TR.length - 1 ? 1 : 1); }
  if (opts.stopped > 0) { g.globalAlpha = opts.stopped; const x = 120 + TR_WICK * 52; g.strokeStyle = RED; g.lineWidth = 6; g.beginPath(); g.arc(x, STOPY, 26, 0, 7); g.stroke(); rr(g, x - 110, STOPY + 46, 220, 62, 31); g.fillStyle = RED; g.fill(); ctext(g, 'STOPPED', x, STOPY + 78, '900 34px Figtree', '#FFFFFF'); g.globalAlpha = 1; }
  if (opts.right > 0) { g.globalAlpha = opts.right; g.strokeStyle = GREEN; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(560, 330); g.lineTo(860, 150); g.stroke(); g.fillStyle = GREEN; g.beginPath(); g.moveTo(888, 132); g.lineTo(830, 140); g.lineTo(868, 184); g.closePath(); g.fill(); g.lineCap = 'butt';
    ctext(g, '✓ you called it', 790, 96, '900 42px Figtree', GREEN); g.globalAlpha = 1; }
}
function legRow(g, x, y, w, label, p, state, a = 1) {                                     // one leg of a slip or a trade: a pill with its chance and a tick or a cross
  g.globalAlpha = a; rr(g, x, y, w, 64, 32); g.fillStyle = state === 'x' ? 'rgba(255,90,78,0.22)' : state === 'v' ? 'rgba(47,210,127,0.2)' : 'rgba(255,255,255,0.08)'; g.fill(); g.strokeStyle = state === 'x' ? RED : state === 'v' ? GREEN : 'rgba(255,255,255,0.35)'; g.lineWidth = 3; g.stroke();
  ctext(g, label, x + 26, y + 33, '800 30px Figtree', '#FFFFFF', 'left'); if (p) ctext(g, p, x + w - 92, y + 33, '800 30px JBM', AMB, 'right');
  if (state) ctext(g, state === 'x' ? '✗' : '✓', x + w - 38, y + 34, '900 40px Figtree', state === 'x' ? RED : GREEN); g.globalAlpha = 1;
}
function chainDraw(g, w, h, n, p, steps, tt, hl) {                                         // n legs, each p; steps = times at which leg k joins; the bar shows all-of-them
  const shown = steps.filter(s => tt >= s).length, val = Math.pow(p, Math.max(1, shown));
  const rowH = n === 5 ? 74 : 96, y0 = n === 5 ? 92 : 120;
  for (let i = 0; i < n; i++) { const a = i < Math.max(1, shown) ? 1 : 0.28; legRow(g, 80, y0 + i * rowH, 460, n === 5 ? `team ${i + 1}` : ['direction', 'timing', 'stop'][i], `${Math.round(p * 100)}%`, '', a); }
  // the bar: all of them come in
  const bx = 600, by = 110, bw = 120, bh = 400; g.fillStyle = 'rgba(255,255,255,0.08)'; rr(g, bx, by, bw, bh, 18); g.fill();
  const fh = bh * val; g.fillStyle = hl ? AMB : GREEN; rr(g, bx, by + bh - fh, bw, fh, 18); g.fill();
  ctext(g, `${Math.round(val * 100)}%`, bx + bw + 30, by + bh - fh + 10, '900 64px JBM', hl ? AMB : '#FFFFFF', 'left');
  ctext(g, n === 5 ? 'all 5 win' : 'all 3 hold', bx + bw + 30, by + bh - fh + 66, '800 30px Inter', 'rgba(255,255,255,0.8)', 'left');
  ctext(g, '×'.repeat(0), 0, 0, '10px Inter', '#000');
}
// a hundred slips (or trades), drawn in order: won (green), lost by exactly one (amber), lost by more (grey)
const HUNDRED = (counts, seed) => { const a = []; counts.forEach((c, k) => { for (let i = 0; i < c; i++) a.push(k); }); const r = rng(seed); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const H5 = HUNDRED([33, 41, 26], 7403), H3 = HUNDRED([34, 44, 22], 7404);
function hundredDraw(g, w, h, arr, t0, t1, tt, hlAmber, kind) {
  const n = Math.floor(c01((tt - t0) / (t1 - t0)) * 100.0001), cw = 64, ch = kind === 'slip' ? 46 : 46, x0 = (w - 10 * cw) / 2 + 8, y0 = 86;
  for (let i = 0; i < 100; i++) { const c = i % 10, r = Math.floor(i / 10), x = x0 + c * cw, y = y0 + r * ch; const k = arr[i];
    if (i >= n) { g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 2; g.strokeRect(x, y, cw - 14, ch - 12); continue; }
    g.fillStyle = k === 0 ? GREEN : k === 1 ? AMB : GREY; g.globalAlpha = hlAmber > 0 && k !== 1 ? 1 - 0.6 * hlAmber : 1; g.fillRect(x, y, cw - 14, ch - 12); g.globalAlpha = 1;
    if (kind === 'slip') { g.fillStyle = 'rgba(0,0,0,0.25)'; for (let l = 0; l < 3; l++) g.fillRect(x + 8, y + 8 + l * 8, cw - 30, 3); } }
}
function drawScreen(t) {
  const g = SCR.g, w = 1024, h = 640;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.lineCap = 'butt';
  const mMatch = t < T.trades - 0.15, mTurn = !mMatch && t < T.why + 0.05, mWhy = t >= T.why + 0.05 && t < T.b4 + 0.2, mChain5 = t >= T.b4 + 0.2 && t < T.b6 - 0.05, mH5 = t >= T.b6 - 0.05 && t < T.b7 - 0.05,
    mLegs = t >= T.b7 - 0.05 && t < T.b9 - 0.1, mChain3 = t >= T.b9 - 0.1 && t < T.b10 - 0.05, mH3 = t >= T.b10 - 0.05 && t < T.b11 - 0.1, mSplit = t >= T.b11 - 0.1;
  g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h);
  if (mMatch) {                                                                             // the last game of your slip; the other side scores at 1.45 s
    pitch(g, w, h, t);
    rr(g, 24, 16, 540, 70, 16); g.fillStyle = 'rgba(8,10,26,0.86)'; g.fill();
    const scored = t >= T.goal; ctext(g, "88'", 68, 52, '800 34px JBM', AMB); ctext(g, 'YOUR TEAM', 192, 52, '800 26px Inter', '#FFFFFF'); ctext(g, scored ? '0 – 1' : '0 – 0', 352, 52, '900 40px JBM', scored ? RED : '#FFFFFF'); ctext(g, 'THEM', 492, 52, '800 26px Inter', '#FFFFFF');
    if (scored) { const a = win(t, T.goal, T.trades - 0.4, 0.12, 0.3), p = back(c01((t - T.goal) / 0.35)); g.globalAlpha = a; g.fillStyle = 'rgba(8,10,26,0.55)'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h / 2 + 30); g.scale(p, p); rr(g, -260, -78, 520, 156, 40); g.fillStyle = RED; g.fill(); ctext(g, 'GOAL', 0, -8, '900 110px Figtree', '#FFFFFF'); ctext(g, 'for them', 0, 56, '800 32px Inter', '#FFE1D8'); g.restore(); g.globalAlpha = 1;
      const s2 = seg(t, T.everyone, T.everyone + 0.35); if (s2 > 0) { g.globalAlpha = s2 * a; ctext(g, '4 won · 1 let you down', w / 2, h - 44, '900 40px Figtree', '#FFFFFF'); g.globalAlpha = 1; } }
  }
  if (mTurn) {                                                                              // your trade: a wick takes your stop, then the price goes the way you called
    ctext(g, 'YOUR TRADE', w / 2, 54, '800 40px Inter', '#FFD27A');
    const n = Math.min(TR.length, Math.floor(c01((t - T.trades + 0.15) / (T.lost2 + 0.3 - T.trades)) * TR.length + 0.0001) + 2);
    drawTrade(g, w, h, n, { stopped: n > TR_WICK ? c01((t - T.wickHit) / 0.25) : 0, right: c01((t - T.right2) / 0.3) });
    if (t > T.lost2) { const a = c01((t - T.lost2) / 0.25); g.globalAlpha = a; rr(g, 330, 470, 364, 92, 46); g.fillStyle = RED; g.fill(); ctext(g, 'and still lost', w / 2, 516, '900 48px Figtree', '#FFFFFF'); g.globalAlpha = 1; }
    if (t > T.why) { const a = c01((t - T.why) / 0.25); g.globalAlpha = a * 0.9; g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
  }
  if (mWhy) {                                                                               // "here's why": your slip, big
    const a = c01((t - T.why - 0.05) / 0.3); g.globalAlpha = a; g.drawImage(SLIP.cv, w / 2 - 150, 56, 300, 450); ctext(g, '?', w / 2 + 300, h / 2, '900 300px Fraunces', AMB); ctext(g, '?', w / 2 - 300, h / 2, '900 300px Fraunces', AMB); g.globalAlpha = 1;
  }
  if (mChain5) {                                                                            // a slip needs every team: 80% each, all five 33%
    ctext(g, 'A SLIP NEEDS EVERY TEAM', w / 2, 46, '800 36px Inter', '#FFD27A');
    chainDraw(g, w, h, 5, 0.8, [T.b4 + 0.2, T.multiply, T.eight, T.each5, T.five5], t, t >= T.three5);
    if (t >= T.three5) { const a = c01((t - T.three5) / 0.3); g.globalAlpha = a; rr(g, 600, 560, 380, 62, 31); g.fillStyle = AMB; g.fill(); ctext(g, 'one slip in three', 790, 592, '900 34px Figtree', '#1C1300'); g.globalAlpha = 1; }
  }
  if (mH5) {                                                                                // a hundred slips: 33 win, 41 lose by exactly one, 26 by more
    ctext(g, '100 SLIPS · 5 TEAMS · 8 IN 10 EACH', w / 2, 46, '800 32px Inter', '#FFD27A');
    hundredDraw(g, w, h, H5, T.b6 + 0.05, T.exactly + 0.6, t, c01((t - T.more6) / 0.3), 'slip');
  }
  if (mLegs) {                                                                              // a trade is a slip too: direction, timing, a stop no wick touches
    ctext(g, 'YOUR TRADE · 3 LEGS', w / 2, 46, '800 36px Inter', '#FFD27A');
    const n = Math.min(TR.length, 5 + Math.floor(c01((t - T.b7 + 0.05) / (T.touches + 0.3 - T.b7)) * (TR.length - 5)));        // the chart is already running when the trade appears (stay check, 21-24 s)
    g.save(); g.translate(0, 40); g.scale(1, 0.86); drawTrade(g, w, h, n, { stopped: n > TR_WICK ? c01((t - T.wick - 0.1) / 0.25) : 0, right: c01((t - T.direction8) / 0.3) }); g.restore();
    const L = [[T.direction7, 'direction', 'v'], [T.timing, 'timing', 'v'], [T.stop, 'stop', t >= T.wick + 0.1 ? 'x' : '']];
    L.forEach(([t0, lab, st], i) => { const a = c01((t - t0) / 0.25); if (a > 0) legRow(g, 64 + i * 316, h - 100, 290, lab, '', st, a); });
    if (t > T.direction8) { const a = c01((t - T.direction8) / 0.3), p = 1 + 0.12 * win(t, T.direction8, T.direction8 + 0.5, 0.1, 0.3); g.globalAlpha = a; g.save(); g.translate(64 + 145, h - 68); g.scale(p, p); rr(g, -150, -38, 300, 76, 38); g.strokeStyle = AMB; g.lineWidth = 6; g.stroke(); g.restore(); g.globalAlpha = 1; }
  }
  if (mChain3) {                                                                            // seven in ten each: all three 34%
    ctext(g, 'EACH LEG RIGHT 7 IN 10', w / 2, 46, '800 36px Inter', '#FFD27A');
    chainDraw(g, w, h, 3, 0.7, [T.b9 - 0.1, T.ten9, T.whole], t, t >= T.three9);
    if (t >= T.one9) { const a = c01((t - T.one9) / 0.3); g.globalAlpha = a; rr(g, 600, 560, 380, 62, 31); g.fillStyle = AMB; g.fill(); ctext(g, 'one trade in three', 790, 592, '900 34px Figtree', '#1C1300'); g.globalAlpha = 1; }
  }
  if (mH3) {                                                                                // a hundred trades: 34 work, 44 miss by exactly one leg, 22 by more
    ctext(g, '100 TRADES · 3 LEGS · 7 IN 10 EACH', w / 2, 46, '800 32px Inter', '#FFD27A');
    hundredDraw(g, w, h, H3, T.b10 + 0.05, T.one10 + 0.5, t, c01((t - T.more10) / 0.3), 'trade');
  }
  if (mSplit) {                                                                             // one slip in three, one trade in three
    const off = c01((t - T.maybe1) / 0.6); g.globalAlpha = 1 - 0.92 * off;
    g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, 40); g.lineTo(w / 2, h - 40); g.stroke();
    const a1 = c01((t - T.five11) / 0.3), a2 = c01((t - T.three11b) / 0.3);
    g.globalAlpha = (1 - 0.92 * off) * (0.25 + 0.75 * a1); ctext(g, '5 TEAMS', w / 4, 70, '800 40px Inter', '#FFD27A'); g.drawImage(SLIP.cv, w / 4 - 80, 110, 160, 240);
    if (t >= T.three11a) { ctext(g, '1 in 3', w / 4, 450, '900 96px JBM', AMB); ctext(g, 'slips pay', w / 4, 530, '800 36px Figtree', '#FFFFFF'); }
    g.globalAlpha = (1 - 0.92 * off) * (0.25 + 0.75 * a2); ctext(g, '3 CALLS', w * 0.75, 70, '800 40px Inter', '#FFD27A');
    for (let i = 0; i < 3; i++) legRow(g, w / 2 + 70, 120 + i * 76, 370, ['direction', 'timing', 'stop'][i], '', i < 2 ? 'v' : 'x', 0.25 + 0.75 * a2);
    if (t >= T.three11c) { ctext(g, '1 in 3', w * 0.75, 450, '900 96px JBM', AMB); ctext(g, 'trades work', w * 0.75, 530, '800 36px Figtree', '#FFFFFF'); }
    g.globalAlpha = 1; if (off > 0) { g.globalAlpha = 0.9 * off; g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }      // the screen goes dark at sunset
  }
  SCR.tx.needsUpdate = true;
}

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame)
const youPos = t => [YOU0[0], 0, YOU0[1]];
const youTg = (dy = 1.2) => t => { const p = youPos(t); return [p[0], p[1] + dy, p[2]]; };
const SC = (d = 23, az = 0, el = 7, dn = -1.5, dx = 0) => ({ tg: [SCX + dx, SCY, SCZ], d: d + 3.2, az, el, dn: dn + 2.3 });      // the screen, from the crowd
const CAM = [
  { t: 0, tg: [0, 2.6, -6.5], d: 27, az: 8, el: 21, dn: 2.5 },                                             // frame 0: the whole garden, the screen, the tables, you
  { t: 1.25, tg: [0, 2.5, -6.6], d: 25.5, az: 6, el: 21, dn: 2.5, mv: 1 },
  { t: T.goal + 0.55, tg: [0.2, 1.4, -6.4], d: 13.5, az: 14, el: 26, dn: 5, mv: 4 },                         // beat 2: the goal, everybody groans, slips fly
  { t: T.everyone + 0.1, tg: [0.2, 1.4, -6.4], d: 12.6, az: 18, el: 25, dn: 5 },
  { t: T.with1 + 0.15, tg: [YOU0[0] + 0.1, TBH + 0.05, YOU0[1] - 0.62], d: 3.3, az: 40, el: 70, dn: 4, mv: 4 },   // your slip: four ticks and a cross
  { t: T.slip1 + 0.3, tg: [YOU0[0] + 0.1, TBH + 0.05, YOU0[1] - 0.62], d: 2.9, az: 34, el: 70, dn: 4 },
  { t: T.trades + 0.25, ...SC(21, 4, 6, -1.5), mv: 4 },                                                     // the turn: the screen becomes your trade
  { t: T.why - 0.1, ...SC(20, 2, 6, -1.5) },
  { t: T.why + 0.85, tg: [0, 2.4, -7.2], d: 24, az: -14, el: 30, dn: 1.5, mv: 4 },                         // "here's why": up over the garden
  { t: T.b4 + 0.15, tg: [0, 2.4, -7.2], d: 23, az: -12, el: 29, dn: 1.5 },
  { t: T.b4 + 1.3, ...SC(21.5, -3, 6, -1.5), mv: 4 },                                                       // the chain of five
  { t: T.b6 - 0.1, ...SC(20.5, 2, 6, -1.5), mv: 1 },
  { t: T.b6 + 0.75, ...SC(19.5, 6, 9, -1.5), mv: 4 },                                                       // a hundred slips
  { t: T.b7 - 0.1, ...SC(18.5, 3, 8, -1.5), mv: 1 },
  { t: T.b7 + 0.7, ...SC(20.5, -5, 6, -1.5), mv: 4 },                                                       // a trade is a slip too
  { t: T.rehook - 0.1, ...SC(19.8, -3, 6, -1.5) },
  { t: T.rehook + 0.55, tg: [0.5, 5.3, SCZ], d: 15, az: -3, el: 2, dn: 1.0, mv: 4 },                       // rehook: closer on the screen, the price going the way you called
  { t: T.b9 - 0.1, tg: [0.5, 5.3, SCZ], d: 14.2, az: -5, el: 2, dn: 1.0 },
  { t: T.b9 + 0.7, ...SC(21, 3, 6, -1.5), mv: 4 },                                                          // seven in ten each
  { t: T.b10 - 0.1, ...SC(20.2, 0, 6, -1.5), mv: 1 },
  { t: T.b10 + 0.7, ...SC(19.5, -6, 9, -1.5), mv: 4 },                                                      // a hundred trades
  { t: T.b11 - 0.1, ...SC(18.8, -3, 8, -1.5), mv: 1 },
  { t: T.b11 + 0.9, tg: [0, 3.6, -9.0], d: 27, az: 14, el: 14, dn: 3.0, mv: 4 },                           // golden: the garden and the screen, one in three both sides
  { t: T.b12 - 0.2, tg: [0, 3.6, -9.0], d: 26, az: 11, el: 14, dn: 3.0 },
  { t: T.nothing12 + 0.6, tg: youTg(1.1), d: 8.4, az: 10, el: 16, dn: 8.2, mv: 4 },                         // sunset: you turn round with your slip
  { t: T.everything + 0.2, tg: youTg(1.1), d: 7.9, az: 4, el: 15, dn: 8.2, mv: 1 },
  { t: DUR + 0.4, tg: youTg(1.1), d: 10.0, az: -17, el: 18, dn: 8.2 },                                     // linear: the camera keeps drifting to the last frame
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

// ───────────────────────── overlay (captions, the board, chips, labels)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
{ const st = document.createElement('style'); st.textContent = `
.bub{font:800 30px/1 'Figtree',sans-serif;color:#1C1300;background:#FFFDF5;padding:14px 22px 13px;border-radius:26px;box-shadow:0 8px 22px rgba(5,7,20,.4);}
.bub::after{content:'';position:absolute;left:50%;bottom:-14px;margin-left:-10px;border:10px solid transparent;border-top:12px solid #FFFDF5;border-bottom:0;}
.bub b{color:#D8302C;}
`; document.head.appendChild(st); }
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null, brdEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl && e !== brdEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
const YMIN = SH ? 700 : 560;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 150) / 780) * 780 + 150, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));
const chunks = [];
{
  let clause = []; let si = 0;
  const flush = () => { const n = clause.length; if (!n) return; const k = Math.ceil(n / 3); let i = 0; for (let c = 0; c < k; c++) { const size = Math.ceil((n - i) / (k - c)); chunks.push({ ws: clause.slice(i, i + size) }); i += size; } clause = []; };
  for (const w of TIM.words) { if (w.si !== si) { flush(); si = w.si; } clause.push(w); if (/[.,?!:][”"]?$/.test(w.t)) flush(); }
  flush();
  chunks.forEach(c => { c.s = c.ws[0].s - 0.07; c.e = c.ws[c.ws.length - 1].e; const f = Math.ceil(c.s * 30 - 1e-6); if (f > 0 && f % 240 === 0) c.s -= 1 / 30; });   // off the segment joins (qa.py)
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

// ── the board (OPEN text = board, 16 Dec 2026): a live scoreboard at y 205-365 from frame 0 to the end. BOARD_PH lists its phases
// ({t, title, cells: [[label, value, cls]]}; a value may be a function of t; cls '' white, 'g' green, 'r' red, 'a' amber). A cell whose
// value or class differs from the phase before flashes for half a second when the phase starts; a new title fades in.
const pct = (p, n) => `${Math.round(Math.pow(p, n) * 100)}%`;
const stepN = (t, steps) => Math.max(1, steps.filter(s => t >= s).length);
const S5 = [T.b4, T.multiply, T.eight, T.each5, T.five5], S3 = [T.b9 - 0.1, T.ten9, T.whole];
const cnt = (t0, t1, n) => t => String(Math.round(n * eo(c01((t - t0) / (t1 - t0)))));
const BOARD_PH = !BRD ? [] : [
  { t: -9, title: BRD.title, cells: BRD.cells.map(c => [c[0], c[1], '']) },
  { t: T.goal, title: BRD.title, cells: [['won', '4', 'g'], ['lost', '1', 'r'], ['playing', '0', '']] },
  { t: T.trades, title: 'your trade', cells: [['called it', '…', ''], ['result', '…', '']] },
  { t: T.right2, title: 'your trade', cells: [['called it', '✓', 'g'], ['result', '…', '']] },
  { t: T.lost2, title: 'your trade', cells: [['called it', '✓', 'g'], ['result', '✗', 'r']] },
  { t: T.b4, title: 'a slip needs every team', cells: [['each team', '80%', ''], ['teams', t => String(stepN(t, S5)), ''], ['all win', t => pct(0.8, stepN(t, S5)), '']] },
  { t: T.three5, title: 'a slip needs every team', cells: [['each team', '80%', ''], ['teams', '5', ''], ['all win', '33%', 'a']] },
  { t: T.b6, title: '100 slips · 8 in 10 a team', cells: [['all win', cnt(T.b6 + 0.05, T.exactly + 0.6, 33), 'g'], ['lose by 1', cnt(T.b6 + 0.05, T.exactly + 0.6, 41), ''], ['lose by 2+', cnt(T.b6 + 0.05, T.exactly + 0.6, 26), '']] },
  { t: T.more6, title: '100 slips · 8 in 10 a team', cells: [['all win', '33', 'g'], ['lose by 1', '41', 'a'], ['lose by 2+', '26', '']] },
  { t: T.b7, title: 'your trade · 3 legs', cells: [['direction', '…', ''], ['timing', '…', ''], ['stop', '…', '']] },
  { t: T.direction7, title: 'your trade · 3 legs', cells: [['direction', '✓', 'g'], ['timing', '…', ''], ['stop', '…', '']] },
  { t: T.timing + 0.06, title: 'your trade · 3 legs', cells: [['direction', '✓', 'g'], ['timing', '✓', 'g'], ['stop', '…', '']] },      // + 0.06: off the segment join at 24.0 s
  { t: T.wick + 0.1, title: 'your trade · 3 legs', cells: [['direction', '✓', 'g'], ['timing', '✓', 'g'], ['stop', '✗', 'r']] },
  { t: T.direction8, title: 'your trade · 3 legs', cells: [['direction', '✓', 'a'], ['timing', '✓', 'g'], ['stop', '✗', 'r']] },
  { t: T.b9, title: 'each leg 7 in 10', cells: [['each leg', '70%', ''], ['legs', t => String(stepN(t, S3)), ''], ['all hold', t => pct(0.7, stepN(t, S3)), '']] },
  { t: T.three9, title: 'each leg 7 in 10', cells: [['each leg', '70%', ''], ['legs', '3', ''], ['all hold', '34%', 'a']] },
  { t: T.b10, title: '100 trades · 7 in 10 a leg', cells: [['all hold', cnt(T.b10 + 0.05, T.one10 + 0.5, 34), 'g'], ['miss by 1', cnt(T.b10 + 0.05, T.one10 + 0.5, 44), ''], ['miss by 2+', cnt(T.b10 + 0.05, T.one10 + 0.5, 22), '']] },
  { t: T.more10, title: '100 trades · 7 in 10 a leg', cells: [['all hold', '34', 'g'], ['miss by 1', '44', 'a'], ['miss by 2+', '22', '']] },
  { t: T.b11, title: 'how often it pays', cells: [['5-team slip', '…', ''], ['3-leg trade', '…', '']] },
  { t: T.three11a, title: 'how often it pays', cells: [['5-team slip', '1 in 3', 'a'], ['3-leg trade', '…', '']] },
  { t: T.three11c, title: 'how often it pays', cells: [['5-team slip', '1 in 3', 'a'], ['3-leg trade', '1 in 3', 'a']] },
];
BOARD_PH.forEach(p => { const f = Math.ceil(p.t * 30 - 1e-6); if (f > 0 && f % 240 === 0) p.t -= 1 / 30; });       // off the segment joins (qa.py)
if (BRD) { const st = document.createElement('style'); st.textContent = `
.sbd{z-index:6;width:920px;box-sizing:border-box;padding:16px 22px 18px;text-align:center;background:rgba(9,11,26,.9);border:2.5px solid rgba(255,210,122,.75);border-radius:28px;box-shadow:0 14px 40px rgba(5,7,20,.5);}
.sbd .t{font:800 22px/1 'Inter',sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#FFD27A;white-space:nowrap;}
.sbd .cs{display:flex;justify-content:center;gap:14px;margin-top:12px;}
.sbd .c{flex:1;max-width:300px;padding:10px 6px 8px;border-radius:18px;background:rgba(255,255,255,.06);}
.sbd .c .v{font:800 58px/1 'JBM',monospace;letter-spacing:-2px;color:#FFFFFF;white-space:nowrap;}
.sbd .c .l{margin-top:8px;font:700 19px/1 'Inter',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.72);white-space:nowrap;}
.sbd .c.g .v{color:#3BE08E;} .sbd .c.r .v{color:#FF6B5B;} .sbd .c.a{background:#F7A600;} .sbd .c.a .v,.sbd .c.a .l{color:#1C1300;}
`; document.head.appendChild(st);
  brdEl = mk('sbd', '<div class="t"></div><div class="cs"></div>'); }
const brdT = brdEl ? brdEl.querySelector('.t') : null, brdCs = brdEl ? brdEl.querySelector('.cs') : null; let brdN = -1;
const val = (v, t) => typeof v === 'function' ? v(t) : v;
function updateBoard(t) {
  if (!brdEl) return;
  let i = 0; while (i < BOARD_PH.length - 1 && t >= BOARD_PH[i + 1].t) i++;
  const ph = BOARD_PH[i], pv = i ? BOARD_PH[i - 1] : null;
  if (brdN !== ph.cells.length) { brdN = ph.cells.length; brdCs.innerHTML = ph.cells.map(() => '<div class="c"><div class="v"></div><div class="l"></div></div>').join(''); }
  if (brdT.textContent !== ph.title) brdT.textContent = ph.title;
  brdT.style.opacity = (pv && pv.title !== ph.title ? 0.25 + 0.75 * seg(t, ph.t, ph.t + 0.3) : 1).toFixed(2);
  [...brdCs.children].forEach((e, k) => { const c = ph.cells[k], v = val(c[1], t), cls = 'c' + (c[2] ? ' ' + c[2] : ''); if (e.className !== cls) e.className = cls;
    const ve = e.children[0], le = e.children[1]; if (ve.textContent !== v) ve.textContent = v; if (le.textContent !== c[0]) le.textContent = c[0];
    const pc = pv && pv.cells.length === ph.cells.length ? pv.cells[k] : null, changed = !pc || val(pc[1], ph.t - 0.01) !== val(c[1], ph.t) || pc[2] !== c[2] || pc[0] !== c[0];
    const f = changed && pv ? 1 - seg(t, ph.t, ph.t + 0.5) : 0, live = typeof c[1] === 'function' && t < ph.t + 30 ? 0.06 * Math.abs(Math.sin(t * 9)) * (1 - seg(t, ph.t + 2.2, ph.t + 2.6)) : 0;
    e.style.transform = `scale(${(1 + 0.12 * f * f + live).toFixed(3)})`; e.style.boxShadow = f > 0.01 ? `0 0 0 ${(4 * f).toFixed(1)}px rgba(255,255,255,${(0.8 * f).toFixed(2)})` : 'none'; });
}
const subChip = !BAN && !BRD && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', 'the same bet · on a chart');
const youTag = mk('tag am', 'you');
const bub0 = mk('bub', '“One team <b>always</b> lets you down!”'), BUBW = ['always one!', 'every time!', 'so close!', 'one team!'];
const BUBP = [0, 3, 6, 9].map(k => FIG.filter(o => !o.mine)[k]);
const bubs = BUBW.map(s => mk('bub', `<b>${s}</b>`));
const rehookChip = mk('chip am', 'but you got the direction right…');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Our sums: 5 teams each winning 8 in 10 all win 33% of the time, lose by one 41%; 3 legs each right\n7 in 10 all hold 34%, miss by one 44%. Independent legs. An example, not a strategy. Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const youTurn = t => eio(seg(t, T.b12 + 0.1, T.b12 + 0.9));                                   // 0 facing the screen, 1 facing the camera
const mate = FIG.find(o => o.mine && o.x < YT[0]);                                            // the friend at your table who says it

function updateUI(t) {
  updateCaption(t);
  updateBoard(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  if (brdEl) place(brdEl, W / 2, 205, 1, 1, '-50%', '0%');
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.7, 0.01, 0.3), 1);
  const yp = youPos(t);
  putW(youTag, proj(yp[0], 2.25, yp[2]), Math.max(win(t, -1, T.goal + 0.5, 0.01, 0.2), win(t, T.same, T.trades + 0.1, 0.2, 0.2), win(t, T.rehook + 0.4, T.b9 + 0.1, 0.2, 0.2)), 1);
  if (mate) putW(bub0, proj(mate.x, 2.95, mate.z), win(t, -1, T.says + 0.1, 0.01, 0.25), 1);
  bubs.forEach((e, k) => { const o = BUBP[k]; if (!o) return; const t0 = T.everyone + k * 0.16; putW(e, proj(o.x, 2.35, o.z), win(t, t0, T.betting + 0.2, 0.15, 0.25), pop(t, t0)); });
  put(chipA, W / 2, 472, win(t, T.same - 0.05, T.why - 0.05, 0.2, 0.2), pop(t, T.same - 0.05));
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.multiply - 0.1, T.b6 - 0.2, 'the chances multiply'], [T.exactly - 0.1, T.b7 - 0.2, 'losing by one · more likely than winning'], [T.slip7 - 0.1, T.rehook - 0.2, 'a trade is a slip too'], [T.one10 - 0.1, T.b11 - 0.2, 'missing by one · more likely again']]) { const oo = win(t, a, b, 0.2, 0.2); if (oo > co) { co = oo; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co * (t > T.maybe1 ? 0 : 1), cp);
  put(rehookChip, W / 2, 412, win(t, T.rehook + 0.15, T.b9 + 0.3, 0.18, 0.2), pop(t, T.rehook + 0.15));
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 940, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), glow = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  setCamera(t);
  drawScreen(t);
  drawSlip(t >= T.goal);
  // people at the close tables: cheering the game, then the groan when the goal goes in (hands to heads), slips thrown up
  const gr = groanAt(t);
  FIG.forEach((o, i) => { const ph = o.ph, ud = o.g.userData, cheer = 0.25 * Math.max(0, Math.sin(t * 2.4 + ph)) * (1 - seg(t, T.goal - 0.2, T.goal)), lean = 0.03 * Math.sin(t * 1.3 + ph);
    ud.arm.rotation.z = 0.15 + 2.6 * gr + 1.1 * cheer; ud.arm2.rotation.z = 0.15 + 2.5 * gr * (0.8 + 0.2 * Math.sin(ph)) + 0.4 * cheer;
    ud.body.rotation.z = lean - 0.06 * gr; o.g.position.y = 0.02 * Math.abs(Math.sin(t * 2 + ph)) - 0.03 * gr;
    const leave = o.mine ? 0 : (i % 3 === 1 ? eo(c01(seg(t, T.b12 + 0.4, DUR) * 1.8 - (i % 5) * 0.1)) : 0); o.g.position.z = o.z + leave * 7; o.g.rotation.y = leave > 0.02 ? -Math.PI / 2 : o.f; });
  THROW.forEach((th, k) => { const m = thrown[k], u = t - th.t0; if (u < 0 || u > 2.6) { m.visible = false; return; } m.visible = true;
    const x = th.o.x + 0.25 + th.vx * u, y = 1.6 + th.vy * u - 4.9 * u * u, z = th.o.z + th.vz * u; m.position.set(x, Math.max(0.05, y), z); m.rotation.set(th.spin * u * 0.6, th.spin * u, th.spin * u * 0.3); });
  // you: at your table with your slip; at the end you turn round and hold it up
  const yp = youPos(t), yt = youTurn(t);
  youG.position.set(yp[0], 0.02 * Math.abs(Math.sin(t * 2.2)) - 0.03 * gr, yp[2]); youG.rotation.y = lerp(faceTo(0, -1), faceTo(0, 1) + 2 * Math.PI, yt);
  youG.userData.arm.rotation.z = 0.15 + 1.25 * (1 - 0.5 * gr) + 0.2 * yt; youG.userData.arm2.rotation.z = 0.15 + 2.4 * gr * (1 - yt);
  { const up = eio(seg(t, T.b12 - 0.2, T.b12 + 0.7)), hold = new THREE.Vector3(0.46, 1.12, 0.16).applyAxisAngle(_ax, youG.rotation.y);
    slipM.rotation.order = 'YXZ'; slipM.position.set(lerp(SLIP_T[0], yp[0] + hold.x, up), lerp(SLIP_T[1], hold.y + youG.position.y, up), lerp(SLIP_T[2], yp[2] + hold.z, up));
    slipM.rotation.y = lerp(0.12, youG.rotation.y + Math.PI / 2 - 2 * Math.PI, up); slipM.rotation.x = lerp(-Math.PI / 2, -0.12, up); slipM.rotation.z = 0; }
  YOU_MAT.emissiveIntensity = 0.12 + 0.45 * glow;
  youRing.position.set(yp[0], 0.03, yp[2]); youRing.scale.setScalar(1.1 + 0.07 * Math.sin(t * 5));
  youLight.position.set(yp[0], 3.0, yp[2] + 1.6); youLight.intensity = 10 * glow;
  updateCrowd(t);
  bulbM.color.setRGB(1, lerp(0.86, 0.78, glow), lerp(0.62, 0.45, glow)).multiplyScalar(0.75 + 0.6 * glow);
  scrM.color.setScalar(1 - 0.12 * glow);
  dome.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(40, Math.max(12, camD * 0.85));
  sun.target.position.set(0, 1, -4); sun.position.set(sd[0] * 160, sd[1] * 160 + 1, -4 + sd[2] * 160);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[SCX - SCW / 2 - 1.0, SCX + SCW / 2 + 1.0, SCZ - 0.8, SCZ + 1.6, 0, SCY + SCH / 2 + 1.0, 'screen'], [-17.2, -13.8, -3.6, -0.4, 0, 3.2, 'kiosk']];
  for (const [x, z] of TABLES) boxes.push([x - 0.55, x + 0.55, z - 0.55, z + 0.55, 0, TBH + 0.1, 'table']);
  for (const o of [...FIG, { x: YOU0[0], z: YOU0[1] }]) boxes.push([o.x - 0.4, o.x + 0.4, o.z - 0.4, o.z + 0.4, 0, 1.9, 'person']);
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', board: BOARD_PH.slice(1).map(p => r3(p.t)), throws: THROW.map(th => r3(th.t0)), chain5: S5.slice(1).map(r3), chain3: S3.slice(1).map(r3),
  deal5: Array.from({ length: 20 }, (_, i) => r3(T.b6 + 0.05 + (i + 1) / 20 * (T.exactly + 0.55 - T.b6))), deal3: Array.from({ length: 20 }, (_, i) => r3(T.b10 + 0.05 + (i + 1) / 20 * (T.one10 + 0.45 - T.b10))),
  candles: Array.from({ length: TR.length - 2 }, (_, i) => r3(T.trades - 0.15 + (i + 1) / TR.length * (T.lost2 + 0.3 - T.trades))), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '900 110px Figtree', '900 48px Figtree', '900 54px Figtree', '900 40px Figtree', '900 34px Figtree', '800 30px Figtree', '800 36px Figtree', '900 42px Figtree', '800 58px JBM', '900 64px JBM', '900 96px JBM', '900 40px JBM', '800 34px JBM', '800 30px JBM', '800 22px Inter', '700 19px Inter', '800 40px Inter', '800 36px Inter', '800 34px Inter', '800 32px Inter', '800 26px Inter', '700 22px Inter', '500 18px Inter', '900 300px Fraunces', '900 80px Fraunces', '700 38px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
