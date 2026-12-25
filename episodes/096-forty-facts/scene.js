// Forty Facts (episode 96, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a racecourse on a sunny afternoon (the course of episode 79). The home straight runs along x, the finish
// post at x = 0 on the stand-side rail, a grandstand full of people behind it, a big screen under its roof, a lawn with people at the rail.
// You (amber, a ring at your feet) stand at the rail with your form guide. Frame 0: the field canters past to the start, the big screen
// counts down OFF IN 10:00 and SURE? fills the sky. 1.5 s (beat 2): the whole stand raises its form guides and the screen floods with
// facts on every horse. The turn: the facts become a trading screen buried in indicator lines. Here's why: the eight racing experts at the
// rail; a stack of facts grows beside you, 5, 10, 20, 40 sheets, while a panel draws their winners (flat) and their confidence (climbing
// past them). Rehook: the race thunders past and the forty sheets blow away. Then forty screens rise behind you, one by one, as the
// investors go online and trade more; a panel: beat the market by over 2% a year on the phone, trailed it by over 3% online. Forty facts
// and forty charts side by side; sunset, the screens go dark one by one, the last card.
import * as THREE from 'three';
import { SKIN, rng, GB, person, armsUp, crowdGeos, horse, finishPost, runningRail, deskPhone } from './kit.js';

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
const OPEN = Object.assign({ words: 'clock', text: 'word', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
// text: word -> one giant word (WORD in script.py) holds the top band from frame 0 until the first sentence ends (T.wordOut), then lifts away;
// SH eases from 160 to 0 with it, so the captions and top labels slide back up (episode 85).
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, WRD = OPEN.text === 'word' ? (TIM.word || null) : null;
const SH0 = (BAN || BRD || WRD) ? 160 : 0; let SH = SH0;

// ───────────────────────── story clock (everything hangs off the narration)
const k8 = (si, w, n = 0) => wt(si, w, n) - 0.08;
const T = {
  ten: k8(1, 'Ten'), minutes: k8(1, 'minutes'), race1: k8(1, 'race,'), homework: k8(1, 'homework'), wont1: k8(1, "won't"), winners1: k8(1, 'winners.'),
  turn: S(2) - 0.05, trading2: k8(2, 'trading'), screen2: k8(2, 'screen'), same2: k8(2, 'same'), problem: k8(2, 'problem.'),
  why: S(3) - 0.05,
  b4: S(4) - 0.05, experts: k8(4, 'experts'), picked: k8(4, 'picked'), races4: k8(4, 'races'), four: k8(4, 'four'), facts4: k8(4, 'facts'), each: k8(4, 'each'),
  b5: S(5) - 0.05, five: k8(5, 'Five'), ten5: k8(5, 'ten,'), twenty: k8(5, 'twenty,'), forty5: k8(5, 'forty:'), winners5: k8(5, 'winners'), flat: k8(5, 'flat.'),
  b6: S(6) - 0.05, confidence: k8(6, 'confidence'), climbed: k8(6, 'climbed,'), ahead: k8(6, 'ahead'), hits: k8(6, 'hits.'),
  rehook: S(7) - 0.05, every7: k8(7, 'every'), proof: k8(7, 'proof.'), none: k8(7, 'None'), was7: k8(7, 'was.'),
  b8: S(8) - 0.05, investors: k8(8, 'investors'), phoning: k8(8, 'phoning'), broker: k8(8, 'broker'), online8: k8(8, 'online'), far: k8(8, 'far'), information: k8(8, 'information.'),
  b9: S(9) - 0.05, traded: k8(9, 'traded'), more9: k8(9, 'more.'),
  b10: S(10) - 0.05, beat: k8(10, 'beat'), market: k8(10, 'market'), p2: k8(10, '2%'), year10: k8(10, 'year.'), online10: k8(10, 'Online,'), trailed: k8(10, 'trailed'), p3: k8(10, '3%.'),
  b11: S(11) - 0.05, fortyA: k8(11, 'Forty', 0), winners11: k8(11, 'winners.'), fortyB: k8(11, 'Forty', 1), charts11: k8(11, 'charts'), either: k8(11, 'either.'),
  b12: S(12) - 0.05, maybe1: wt(12, 'Maybe', 0) - 0.1, right12: k8(12, 'right.'), maybe2: wt(12, 'Maybe', 1) - 0.1, brave: k8(12, 'brave.'),
  end: E(12),
};
T.beat2 = 1.5;                                                        // the whole stand raises its form guides; the screen floods with facts
T.use = T.end + 0.3;
T.wordOut = E(1) + 0.1;                                               // text: word -> the giant word lifts away when the first sentence ends
T.gallop = T.rehook + 0.15;                                           // the race: the field reaches you on "None"
const shAt = t => WRD ? SH0 * (1 - eio(seg(t, T.wordOut, T.wordOut + 0.45))) : SH0;
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 140, 900);
const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 4000);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.25; sun.shadow.camera.near = 1; sun.shadow.camera.far = 400; scene.add(sun, sun.target);
const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF4ECD2, 0xE9E6D8, 0xFFF1D6, 3.2, 0xCFE8FF, 0xD2AE7C, 1.8, 0, 32, 48, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 2.9, 0xE8D2B0, 0xC08A55, 1.6, 0.15, 40, 22, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9A58, 2.4, 0xA98AC0, 0x8A5A44, 1.4, 0.6, 46, 9, 0xFFB060, 56),
};
// one afternoon: bright through the race and the experiment, golden as the screens multiply, sunset on the last line
const SKY = [[0, 'DAY'], [T.b10 - 0.6, 'DAY'], [T.b11, 'GOLDEN'], [T.b12 - 0.4, 'GOLDEN'], [T.b12 + 2.4, 'SUNSET'], [DUR + 1, 'SUNSET']];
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

// ───────────────────────── the racecourse (the camera mostly looks toward -z at the stand; +x is to the right of the frame)
// the track: z -6.4 (outer rail, stand side) to +6.4 (inner rail); the lawn z -6.4..-13; the stand rises from z = -13 toward -z
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x5E9E48 })); floor.receiveShadow = true; scene.add(floor);
const ZR = -6.4, ZI = 6.4, ZS = -13.0;
{
  const w = new GB();
  w.box(420, 0.03, ZI - ZR, 0xC99A6A, 0, 0.015, 0);                                                              // the dirt track
  for (let k = 0; k < 6; k++) w.box(420, 0.034, 0.18, 0xB8885A, 0, 0.017, ZR + 1.6 + k * 2.1);                   // harrow lines
  w.box(0.25, 0.04, ZI - ZR, 0xF8F6F0, 0, 0.022, 0);                                                              // the finish line
  for (let k = -16; k < 16; k++) w.box(12, 0.012, ZS - ZR - 0.2, k % 2 ? 0x6FB257 : 0x63A64D, k * 12 + 6, 0.006, (ZR + ZS) / 2);   // mown lawn
  w.box(420, 0.02, 1.2, 0xD8D0BE, 0, 0.01, ZS + 0.7);                                                             // a path along the stand
  for (let k = -10; k < 10; k++) w.box(14, 0.012, 30, k % 2 ? 0x6AAE52 : 0x5EA248, k * 14 + 7, 0.006, ZI + 15.5);   // the infield
  runningRail(420, w, ZR - 0.05); runningRail(420, w, ZI + 0.05);
  for (let i = 0; i < 9; i++) { const x = -40 + i * 10; w.box(5.5, 0.25, 1.4, 0x4C8A3E, x, 0.13, ZI + 4.5); for (let j = 0; j < 6; j++) w.ball(0.28, 0, [0xE8508A, 0xF7D24A, 0xF6F3EA, 0xD9602C][(i + j) % 4], x - 2.2 + j * 0.88, 0.42, ZI + 4.5); }
  const m = w.mesh(); m.castShadow = false; scene.add(m);
  const pond = new THREE.Mesh(new THREE.CircleGeometry(9, 28).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x7FC4E0 })); pond.scale.set(2.2, 1, 1); pond.position.set(10, 0.02, ZI + 24); scene.add(pond);
}
const post = finishPost(4.4); post.position.set(0, 0, ZR - 0.3); scene.add(post);
// the grandstand: 18 tiers rising away from the track; a roof on columns; a big screen hanging under the roof's front edge
const NTIER = 18, TD = 1.0, TH = 0.55, TY0 = 1.3, XST = 58;
const tierY = k => TY0 + TH * k, tierZ = k => ZS - TD * k - 0.5;
{
  const w = new GB();
  for (let k = 0; k < NTIER; k++) w.box(2 * XST, tierY(k), TD, k % 2 ? 0xB8B2A4 : 0xC4BEB0, 0, tierY(k) / 2, tierZ(k));
  w.box(2 * XST, TY0 + 0.25, 0.3, 0xE8E2D4, 0, (TY0 + 0.25) / 2, ZS + 0.15);
  for (const x of [-30, -10, 10, 30]) for (let k = 0; k < NTIER; k++) w.box(1.0, tierY(k) + 0.04, TD, 0x9E988A, x, (tierY(k) + 0.04) / 2, tierZ(k));
  const RY = 17.2, RZ0 = ZS - 1.6, RZ1 = tierZ(NTIER - 1) - 1.2;
  w.box(2 * XST + 4, 0.5, RZ0 - RZ1, 0x2F6E5A, 0, RY, (RZ0 + RZ1) / 2);
  w.box(2 * XST + 4, 1.0, 0.4, 0xF2EEE2, 0, RY - 0.5, RZ0);
  for (let x = -XST; x <= XST; x += 14.5) w.box(0.5, RY, 0.5, 0xE9E4D8, x, RY / 2, RZ1 + 0.5);
  for (let x = -XST + 7; x < XST; x += 14.5) { w.cone(1.2, 1.4, 4, 0x2F6E5A, x, RY + 0.9, (RZ0 + RZ1) / 2, 0, Math.PI / 4, 0); w.box(0.06, 2.0, 0.06, 0xF2EEE2, x, RY + 2.3, (RZ0 + RZ1) / 2); }
  w.box(2 * XST, RY - 0.2, 0.4, 0xD8D2C4, 0, (RY - 0.2) / 2, RZ1);
  scene.add(w.mesh());
  const pen = new GB(); for (let i = 0, x = -XST + 7; x < XST; x += 14.5, i++) pen.box(0.04, 0.5, 0.9, [0xE0459B, 0xF7D24A, 0x2F6FD8, 0xF6F3EA, 0x2FA36A, 0xD9602C, 0xE0459B, 0xF7D24A][i % 8], x, RY + 3.0, (RZ0 + RZ1) / 2 + 0.45);
  const pm = pen.mesh(); pm.castShadow = false; scene.add(pm);
}
{ const b = new GB(); const r = rng(9601); for (let i = 0; i < 46; i++) { const x = -160 + i * 7 + (r() - 0.5) * 4, z = ZI + 46 + r() * 16, h = 6 + r() * 5; b.cyl(0.3, 0.4, h * 0.4, 6, 0x6B4A2E, x, h * 0.2, z); b.ball(h * 0.32, 1, [0x3F8F57, 0x4C9A62, 0x357F4C][i % 3], x, h * 0.62, z); }
  for (let i = 0; i < 20; i++) { const s = i < 10 ? -1 : 1, x = s * (XST + 8 + (i % 10) * 6), z = ZS - 4 - r() * 20, h = 7 + r() * 5; b.cyl(0.3, 0.4, h * 0.4, 6, 0x6B4A2E, x, h * 0.2, z); b.ball(h * 0.32, 1, [0x3F8F57, 0x4C9A62, 0x357F4C][i % 3], x, h * 0.62, z); }
  const m = b.mesh(); m.castShadow = false; scene.add(m); }

// the big screen (a canvas) under the roof's front edge, over the finish line
const SCRW = 13, SCRH = 7.43, SCRY = 12.5, SCRZ = ZS - 1.4, SCRX = 0;
{ const fr = new GB(); fr.box(SCRW + 0.6, SCRH + 0.6, 0.5, 0x23262E, SCRX, SCRY, SCRZ - 0.3); fr.box(0.4, 17.2 - SCRY - SCRH / 2, 0.4, 0x4A4E58, SCRX - SCRW / 3, (17.2 + SCRY + SCRH / 2) / 2, SCRZ - 0.4); fr.box(0.4, 17.2 - SCRY - SCRH / 2, 0.4, 0x4A4E58, SCRX + SCRW / 3, (17.2 + SCRY + SCRH / 2) / 2, SCRZ - 0.4); scene.add(fr.mesh()); }
const SCR = canvasTex(1024, 585);
const scrM = new THREE.MeshBasicMaterial({ map: SCR.tx, toneMapped: false, fog: false });
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCRW, SCRH), scrM); screen.position.set(SCRX, SCRY, SCRZ + 0.02); scene.add(screen);

// ───────────────────────── the crowd in the stand: one figure a seat; at beat 2 they all raise their form guides
const CG = crowdGeos();
const SEATS = [];
{ const cr = rng(9602); for (let k = 0; k < NTIER; k++) for (let x = -XST + 0.6; x <= XST - 0.6; x += 0.92) {
    if ([-30, -10, 10, 30].some(a => Math.abs(x - a) < 0.8)) continue;
    if (cr() < 0.07) continue;
    SEATS.push({ x: x + (cr() - 0.5) * 0.18, y: tierY(k), z: tierZ(k) + 0.1, ph: cr() * 6.28, top: [0xE0459B, 0xF6EFE2, 0x2F6FD8, 0x5E8FA8, 0xC8302C, 0x2FA36A, 0x7A4FA0, 0x23262E, 0xB8383B, 0x4C9A62, 0x2FA39A][Math.floor(cr() * 11)], skin: SKIN[Math.floor(cr() * SKIN.length)], hair: [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6][Math.floor(cr() * 5)], s: 0.86 + cr() * 0.12 }); } }
const NC = SEATS.length;
const crowdB = new THREE.InstancedMesh(CG.body, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
const crowdH = new THREE.InstancedMesh(CG.head, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
const crowdR = new THREE.InstancedMesh(CG.hair, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
{ const c = new THREE.Color(); SEATS.forEach((p, i) => { crowdB.setColorAt(i, c.set(p.top)); crowdH.setColorAt(i, c.set(p.skin)); crowdR.setColorAt(i, c.set(p.hair)); }); }
for (const m of [crowdB, crowdH, crowdR]) { m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false; scene.add(m); }
const PAPG = new THREE.BoxGeometry(0.05, 0.5, 0.66);                                     // a form guide held up (newspaper)
const crowdP = new THREE.InstancedMesh(PAPG, new THREE.MeshLambertMaterial({ color: 0xFBF8EE, emissive: 0x403C30, emissiveIntensity: 0.25 }), NC); crowdP.frustumCulled = false; crowdP.castShadow = false; scene.add(crowdP);
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _p4 = new THREE.Vector3(), _s4 = new THREE.Vector3(), _e4 = new THREE.Euler();
const papersUp = t => Math.max(win(t, T.beat2 - 0.05, T.turn + 0.4, 0.3, 0.5), 0.55 * win(t, T.gallop + 0.6, T.b8 + 0.2, 0.2, 0.5));
function updateCrowd(t) {
  const pu = papersUp(t), cheer = win(t, T.gallop + 0.8, T.b8 + 0.3, 0.2, 0.5), sway = seg(t, T.b12 + 0.4, T.b12 + 2.4);
  for (let i = 0; i < NC; i++) {
    const p = SEATS[i], up = Math.max(0, Math.sin(t * 7 + p.ph)) * (0.04 + 0.22 * cheer) + sway * 0.09 * (0.5 + 0.5 * Math.sin(t * 3.1 + p.ph * 1.7));   // at sunset the stand sways, applauding the last race
    const sy = p.s * (1 + up * 0.5);
    _p4.set(p.x, p.y + up, p.z); _s4.set(p.s, sy, p.s); _q4.identity(); _m4.compose(_p4, _q4, _s4); crowdB.setMatrixAt(i, _m4);
    _p4.set(p.x, p.y + up + 1.43 * sy, p.z); _s4.set(p.s, p.s, p.s); _m4.compose(_p4, _q4, _s4); crowdH.setMatrixAt(i, _m4); crowdR.setMatrixAt(i, _m4);
    const ti = (i * 7) % 10 < 8 ? pu * c01((pu - (i % 13) * 0.025) / 0.6) : 0;
    _p4.set(p.x + 0.05, p.y + up + 1.55 * p.s + 0.45 * ti, p.z + 0.25); _e4.set(0, Math.PI / 2, 0.12 * Math.sin(t * 5 + p.ph)); _q4.setFromEuler(_e4); _s4.setScalar(Math.max(0.001, ti * p.s)); _m4.compose(_p4, _q4, _s4); crowdP.setMatrixAt(i, _m4);
  }
  for (const m of [crowdB, crowdH, crowdR, crowdP]) m.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── the horses: seven; they canter past you to the start on the cover, then gallop back past you in the race
const HD = [
  { n: 1, x0: -3.6, z: -2.6, coat: 0x6B3A22, silks: 0x2F6FD8, sleeve: 0xF6F3EA, cap: 0x2F6FD8, cloth: 0xC8302C, d: 0.0 },
  { n: 2, x0: -1.9, z: -4.6, coat: 0x4A2E1E, silks: 0xE8C23A, sleeve: 0x23315E, cap: 0xE8C23A, cloth: 0xF6F3EA, d: 1.2 },
  { n: 3, x0: -0.2, z: -0.6, coat: 0xA0522D, silks: 0x2FA36A, sleeve: 0xF6F3EA, cap: 0x2FA36A, cloth: 0x2F6FD8, d: 0.6 },
  { n: 4, x0: 1.5, z: -3.7, coat: 0xB8B4AC, silks: 0xD9602C, sleeve: 0xD9602C, cap: 0x23262E, cloth: 0xF2D24A, d: 2.0 },
  { n: 5, x0: 3.1, z: 0.9, coat: 0x2A2420, silks: 0xF6F3EA, sleeve: 0xC8302C, cap: 0xC8302C, cloth: 0x2FA36A, d: 1.6 },
  { n: 6, x0: 4.6, z: -1.7, coat: 0x7A4A2A, silks: 0x7A4FA0, sleeve: 0xF6F3EA, cap: 0x7A4FA0, cloth: 0x23262E, d: 2.6 },
  { n: 7, x0: 6.0, z: 2.3, coat: 0x8A5A34, silks: 0xE0459B, sleeve: 0xF6F3EA, cap: 0xE0459B, cloth: 0xF28C28, d: 3.1 },
];
const HORSES = HD.map(d => { const g = horse({ coat: d.coat, silks: d.silks, sleeve: d.sleeve, cap: d.cap, cloth: d.cloth, skin: SKIN[(d.n * 3) % SKIN.length] }); g.rotation.y = Math.PI; scene.add(g); return Object.assign({ g }, d); });
const CANTER = 2.7, GALLOP = 16.0;
const YOU0 = [7.6, -7.45];
function horseState(h, t) {                                                         // [x, speed] or null; facing -x in both runs
  if (t < 9) return [h.x0 - CANTER * t, CANTER];                                     // the canter past you on the cover
  if (t >= T.gallop - 0.6 && t < T.b8 + 2.0) { const x = YOU0[0] + GALLOP * (T.none - t) + h.d * 1.6 + (h.n === 3 ? -1.2 : 0); return [x, GALLOP]; }   // the race: the leaders reach you on "None"
  return null;
}
function updateHorses(t) {
  for (const h of HORSES) {
    const st = horseState(h, t); const vis = !!st && st[0] > -70 && st[0] < 80; h.g.visible = vis; if (!vis) continue;
    const [x, v] = st, gal = v > 5 ? 1 : 0.45, dist = v > 5 ? GALLOP * (t - T.gallop) : CANTER * t;
    const ph = 2 * Math.PI * dist / (v > 5 ? 3.4 : 2.2) + h.n * 1.7;
    h.g.position.set(x, 0.1 * gal * Math.abs(Math.sin(ph)), h.z + 0.25 * Math.sin(t * 0.7 + h.n));
    h.g.userData.body.rotation.z = 0.05 * gal * Math.sin(ph + 0.6);
    for (const l of h.g.userData.legs) l.rotation.z = 0.62 * gal * Math.sin(ph + l.userData.ph);
  }
}

// ───────────────────────── people at the rail: you (amber) and eleven more; eight of them are the racing experts
function figure(o = {}) {
  const g = new THREE.Group(), top = o.robe;
  const body = person({ robe: top, skin: o.skin, short: o.short, hair: o.hair, s: 1.0 }); g.add(body);
  const mk1 = () => { const a = new THREE.Group(), b = new GB(); b.cyl(0.07, 0.08, 0.52, 6, o.sleeve ?? top, 0, -0.26, 0); b.ball(0.085, 0, o.skin, 0, -0.52, 0); a.add(b.mesh()); return a; };
  const arm = mk1(); arm.position.set(0.1, 1.18, 0.27); arm.rotation.z = 0.15; g.add(arm);
  const arm2 = mk1(); arm2.position.set(0.1, 1.18, -0.27); arm2.rotation.z = 0.15; g.add(arm2);
  const up = armsUp(o.sleeve ?? top, o.skin, o.scarf); g.add(up);
  g.userData = { arm, arm2, body, up }; scene.add(g); return g;
}
const faceTo = (dx, dz) => Math.atan2(-dz, dx);
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const youG = figure({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16 }); youG.userData.body.material = YOU_MAT;
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.66, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false })); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFE2B0, 0, 10, 1.4); scene.add(youLight);
const RAILP = [[-7.4, -7.6], [-2.4, -8.1], [-1.4, -7.5], [-0.4, -8.2], [0.6, -7.5], [1.6, -8.2], [2.6, -7.5], [3.6, -8.2], [4.6, -7.6], [10.8, -7.6], [13.6, -8.1]];
const RCOL = [0x2F6FD8, 0xC8302C, 0xF6EFE2, 0x2FA36A, 0x7A4FA0, 0x3B4A9A, 0x2FA39A, 0x5E8FA8, 0xB8383B, 0x23262E, 0x4C9A62];
const HAIRS = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0x8A3A22];
const RAIL = RAILP.map(([x, z], i) => ({ x, z, ex: i >= 1 && i <= 8, g: figure({ robe: RCOL[i], skin: SKIN[(i * 2 + 1) % SKIN.length], short: i % 3 ? HAIRS[i % HAIRS.length] : undefined, hair: i % 3 ? undefined : HAIRS[(i + 2) % HAIRS.length] }), ph: i * 1.37 }));
// the experts' trilby hats (eight of them)
const HATG = (() => { const b = new GB(); b.cyl(0.36, 0.36, 0.04, 14, 0x3A2E24, 0, 0, 0); b.cyl(0.22, 0.25, 0.22, 12, 0x4A3A2C, 0, 0.12, 0); b.cyl(0.255, 0.255, 0.05, 12, 0x8A2A2A, 0, 0.05, 0); return b.geo(); })();
const HATS = RAIL.filter(p => p.ex).map(p => { const m = new THREE.Mesh(HATG, new THREE.MeshLambertMaterial({ vertexColors: true })); m.castShadow = true; scene.add(m); return { m, p }; });
// your form guide (a folded newspaper), later your phone
const paper = (() => { const b = new GB(); b.box(0.035, 0.36, 0.5, 0xFBF8EE, 0, 0, 0); b.box(0.037, 0.05, 0.5, 0xC8302C, 0, 0.15, 0); for (let k = 0; k < 4; k++) b.box(0.037, 0.012, 0.42, 0x6A6E78, 0, 0.06 - k * 0.05, 0); const m = b.mesh(); m.castShadow = false; scene.add(m); return m; })();
const PHC = canvasTex(256, 448);
const phone = (() => { const g = new THREE.Group(), b = new GB(); b.box(0.03, 0.34, 0.18, 0x1C1E26, 0, 0, 0); g.add(b.mesh()); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.3), new THREE.MeshBasicMaterial({ map: PHC.tx, toneMapped: false })); s.rotation.y = Math.PI / 2; s.position.x = 0.017; g.add(s); scene.add(g); return g; })();
function drawPhone(t) {
  const g = PHC.g; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0B1024'; g.fillRect(0, 0, 256, 448);
  const cols = ['#2FD27F', '#FF5A4E', '#3B7FF0', '#FFC84A', '#F04AA8'];
  for (let k = 0; k < 5; k++) { g.strokeStyle = cols[k]; g.lineWidth = 6; g.beginPath(); for (let i = 0; i <= 12; i++) { const x = 14 + i * 19, y = 120 + k * 60 + 26 * Math.sin(i * 0.9 + k * 1.7 + t * 2.2); if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); }
  PHC.tx.needsUpdate = true;
}

// ───────────────────────── the stack of facts beside you: 5, 10, 20, 40 sheets; the race blows them away; forty again at the end
const STK = [6.05, -7.6], NSHEET = 40, SHH = 0.055;
const sheetG = (() => { const b = new GB(); b.box(0.82, SHH * 0.9, 0.58, 0xFBF8EE, 0, 0, 0); b.box(0.66, SHH * 0.93, 0.06, 0x6A6E78, 0, 0, -0.16); b.box(0.66, SHH * 0.93, 0.06, 0x9AA0AC, 0, 0, 0.0); b.box(0.66, SHH * 0.93, 0.06, 0x6A6E78, 0, 0, 0.16); return b.geo(); })();
const sheetM = new THREE.InstancedMesh(sheetG, new THREE.MeshLambertMaterial({ vertexColors: true }), NSHEET); sheetM.frustumCulled = false; sheetM.castShadow = true; scene.add(sheetM);
const SHR = rng(9603), SHEET = Array.from({ length: NSHEET }, (_, i) => ({ ry: (SHR() - 0.5) * 0.5, ox: (SHR() - 0.5) * 0.08, oz: (SHR() - 0.5) * 0.08, vx: 0.5 + SHR() * 3.5, vy: 3.2 + SHR() * 3.5, vz: 2 + SHR() * 4, spin: SHR() * 6, d: SHR() * 0.35 }));
const stackN = t => { if (t < T.facts4) return 0; if (t < T.ten5) return 5; if (t < T.twenty) return 10; if (t < T.forty5) return 20; return 40; };
const stackDrop = (i, t) => { const thr = [[0, T.facts4], [5, T.ten5], [10, T.twenty], [20, T.forty5]]; let t0 = T.facts4; for (const [n0, tt] of thr) if (i >= n0) t0 = tt; return t0 + (i - (i >= 20 ? 20 : i >= 10 ? 10 : i >= 5 ? 5 : 0)) * (i >= 20 ? 0.012 : 0.025); };
const SH_BACK = () => T.fortyA - 0.25;                                               // the forty sheets fly back for "Forty facts"
function updateStack(t) {
  const blow = T.none - 0.15;
  for (let i = 0; i < NSHEET; i++) {
    const s = SHEET[i]; let vis = 0, x = STK[0] + s.ox, y = SHH * (i + 0.5), z = STK[1] + s.oz, rx = 0, ry = s.ry, rz = 0;
    const t0 = stackDrop(i, t);
    if (t >= t0 && t < blow + s.d) { const u = seg(t, t0, t0 + 0.22); vis = 1; y += 1.6 * (1 - eo(u)); }
    else if (t >= blow + s.d && t < blow + s.d + 2.2) { const u = t - blow - s.d; vis = 1 - seg(u, 1.6, 2.2); x += s.vx * u; y = Math.max(0.03, y + s.vy * u - 0.9 * u * u); z += s.vz * u * 0.8; rx = s.spin * u; rz = s.spin * 0.7 * u; }
    if (t >= SH_BACK()) { const u = eio(seg(t, SH_BACK() + i * 0.008, SH_BACK() + 0.45 + i * 0.008)); vis = u > 0 ? 1 : 0; const sx = STK[0] - 4 + s.vx * 0.3, sy = 4 + i * 0.05; x = lerp(sx, STK[0] + s.ox, u); y = lerp(sy, SHH * (i + 0.5), u); z = lerp(STK[1] + 2, STK[1] + s.oz, u); rx = (1 - u) * s.spin; rz = 0; }
    if (!vis) { _s4.setScalar(0.0001); _p4.set(0, -5, 0); } else { _s4.setScalar(Math.max(0.0001, vis)); _p4.set(x, y, z); }
    _e4.set(rx, ry, rz); _q4.setFromEuler(_e4); _m4.compose(_p4, _q4, _s4); sheetM.setMatrixAt(i, _m4);
  }
  sheetM.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── forty screens rise behind you, one by one, as the investors go online and trade more; at sunset they go dark
const NWALL = 40, WCOLS = 8;
const WALL = []; { for (let i = 0; i < NWALL; i++) { const c = i % WCOLS, r = Math.floor(i / WCOLS); const x = 3.2 + c * 1.28, z = -10.4 - 0.22 * Math.abs(c - 3.5), y = 0.62 + r * 0.74; WALL.push({ x, y, z, c, r }); } }
const ORD = WALL.map((_, i) => i).sort((a, b) => hash(a * 3.1 + 7) - hash(b * 3.1 + 7));   // the order they rise in
const riseT = k => T.online8 + 0.05 + (T.more9 + 0.25 - T.online8) * (k / (NWALL - 1)) * (k < 6 ? 1.4 : 1) * (k < 6 ? 0.5 : 1);
const WTEX = [0, 1, 2, 3].map(v => { const c = canvasTex(160, 96), g = c.g, r = rng(9610 + v); g.fillStyle = '#0B1024'; g.fillRect(0, 0, 160, 96);
  let p = 50; for (let i = 0; i < 14; i++) { const o = p; p = Math.max(16, Math.min(80, p + (r() - 0.5) * 22)); g.fillStyle = p < o ? '#2FD27F' : '#FF5A4E'; g.fillRect(8 + i * 10.5, Math.min(o, p), 6, Math.max(3, Math.abs(p - o))); }
  for (let k = 0; k < 3; k++) { g.strokeStyle = ['#FFC84A', '#3B7FF0', '#F04AA8'][(k + v) % 3]; g.lineWidth = 2.5; g.beginPath(); for (let i = 0; i <= 10; i++) { const x = 6 + i * 15, y = 48 + 26 * Math.sin(i * 0.8 + k * 2 + v); if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); }
  c.tx.needsUpdate = true; return c.tx; });
const standG = (() => { const b = new GB(); b.box(1.16, 0.68, 0.08, 0x23262E, 0, 0, -0.03); return b.geo(); })();
const WMESH = WALL.map((w, i) => { const g = new THREE.Group(); const fr = new THREE.Mesh(standG, new THREE.MeshLambertMaterial({ vertexColors: true })); fr.castShadow = true; g.add(fr);
  const m = new THREE.MeshBasicMaterial({ map: WTEX[i % 4], toneMapped: false, fog: false }); const s = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 0.58), m); s.position.z = 0.02; g.add(s);
  if (w.r === 0) { const pole = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.3, 0.06), new THREE.MeshLambertMaterial({ color: 0x4A4E58 })); pole.position.y = -0.45; g.add(pole); }
  g.position.set(w.x, w.y, w.z); g.rotation.y = -0.06 * (w.c - 3.5); scene.add(g); return { g, m, w }; });
const wallOn = t => win(t, T.online8 - 0.2, DUR + 2, 0.2, 0.1);
function updateWall(t) {
  WMESH.forEach((o, i) => { const k = ORD.indexOf(i), t0 = riseT(k), u = back(seg(t, t0, t0 + 0.3)); const vis = t >= t0 && wallOn(t) > 0; o.g.visible = vis; if (!vis) return;
    o.g.scale.set(Math.max(0.01, u), Math.max(0.01, u), 1); o.g.position.y = o.w.y - 0.3 * (1 - Math.min(1, u));
    const off = t > T.b12 + 0.6 + (k % 20) * 0.12 && k !== 7 ? 1 : 0, fl = 0.85 + 0.15 * Math.sin(t * 9 + i) * win(t, T.b10, T.b11, 0.2, 0.2);
    o.m.color.setScalar(off ? 0.04 : fl); });
}

// a big red desk phone on a pedestal beside you: it pops up on "phoning a broker", rings, and drops away on "online"
const phoneProp = new THREE.Group(); { const ph = deskPhone(0xC8302C); ph.rotation.y = -Math.PI / 2; ph.position.y = 0.95; phoneProp.add(ph); phoneProp.userData.hs = ph.userData.handset;
  const b = new GB(); b.box(0.9, 0.95, 0.75, 0xE8E2D4, 0, 0.475, 0); b.box(1.0, 0.06, 0.85, 0xC9C2B4, 0, 0.95, 0); phoneProp.add(b.mesh()); }
phoneProp.position.set(9.35, 0, -8.05); phoneProp.scale.setScalar(0.001); scene.add(phoneProp);
function updatePhoneProp(t) {
  const on = win(t, T.phoning - 0.12, T.online8 + 0.05, 0.3, 0.35), pu = t < T.online8 ? back(seg(t, T.phoning - 0.12, T.phoning + 0.2)) : 1;
  phoneProp.visible = on > 0.01; if (!phoneProp.visible) return;
  phoneProp.scale.setScalar(Math.max(0.001, on * pu * 1.05)); const ring = win(t, T.broker - 0.05, T.online8, 0.05, 0.1);
  phoneProp.rotation.z = 0.06 * Math.sin(t * 40) * ring; phoneProp.userData.hs.position.y = 0.66 + 0.06 * Math.abs(Math.sin(t * 40)) * ring;
}

// ───────────────────────── the big screen
const GREEN = '#2FD27F', RED = '#FF5A4E', AMB = '#FFC84A', MAG = '#F04AA8', BLUE = '#3B7FF0';
const NAMES = ['GREY RAIN', 'SAFFRON', 'BIG RIVER', 'MAGPIE', 'TOP HAT', 'VELVET', 'PINK LADY'];
const HCOL = ['#2F6FD8', '#E8C23A', '#2FA36A', '#D9602C', '#F6F3EA', '#7A4FA0', '#E0459B'];
const FACTR = rng(9604), FACTS = Array.from({ length: 7 }, () => Array.from({ length: 22 }, () => [Math.floor(FACTR() * 90 + 10), Math.floor(FACTR() * 9 + 1)]));
const CHT = []; { const r = rng(9605); let p = 300; for (let i = 0; i < 30; i++) { p += (r() - 0.5) * 24; p = Math.max(250, Math.min(350, p)); CHT.push(p); } }
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));
function drawScreen(t) {
  const g = SCR.g, w = 1024, h = 585; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h);
  const m = t < T.beat2 ? 'count' : t < T.turn - 0.05 ? 'facts' : t < T.why - 0.05 ? 'trade' : t < T.b4 - 0.05 ? 'why' : t < T.rehook - 0.05 ? 'study' : t < T.b8 - 0.05 ? 'race' : t < T.b10 - 0.05 ? 'online' : t < T.b11 - 0.05 ? 'perf' : 'end';
  const secs = Math.max(0, 600 - Math.floor(t)), clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  if (m === 'count' || m === 'facts') {
    ctext(g, 'RACE 4', 50, 50, '900 44px Figtree', AMB, 'left'); ctext(g, 'OFF IN', w - 250, 50, '800 30px Inter', '#FFFFFF', 'right'); ctext(g, clock, w - 50, 52, '900 58px JBM', '#FFFFFF', 'right');
    const nc = m === 'count' ? 2 : Math.floor(2 + 20 * eo(seg(t, T.beat2, T.beat2 + 1.6)));
    NAMES.forEach((nm, k) => { const y = 122 + k * 64; g.fillStyle = 'rgba(255,255,255,0.05)'; rr(g, 40, y - 26, w - 80, 54, 10); g.fill(); g.fillStyle = HCOL[k]; rr(g, 52, y - 20, 40, 40, 8); g.fill(); ctext(g, String(k + 1), 72, y + 1, '900 26px JBM', '#0B1024');
      ctext(g, nm, 106, y + 1, '800 26px Inter', '#FFFFFF', 'left');
      for (let c = 0; c < nc; c++) { const [a, b] = FACTS[k][c], x = 300 + c * 32; if (x > w - 50) break; ctext(g, c % 3 === 0 ? String(a) : String(b), x, y + 1, '800 20px JBM', c < 2 ? AMB : 'rgba(255,255,255,0.78)'); } });
    if (m === 'facts') { const a = seg(t, T.beat2 + 0.4, T.beat2 + 0.8); g.globalAlpha = a; rr(g, w / 2 - 230, h - 66, 460, 52, 26); g.fillStyle = AMB; g.fill(); ctext(g, 'EVERY FACT ON EVERY HORSE', w / 2, h - 40, '900 26px Figtree', '#0B1024'); g.globalAlpha = 1; }
  }
  if (m === 'trade' || m === 'why') {                                                 // the facts become a trading screen buried in indicator lines
    const u = seg(t, T.turn - 0.05, T.turn + 0.6), n = Math.floor(4 + 26 * u), lo = 230, hi = 370, sy = v => 60 + 430 - (v - lo) / (hi - lo) * 430, cw = (w - 120) / 31;
    for (let i = 1; i < Math.min(n, CHT.length); i++) { const o = CHT[i - 1], c = CHT[i], x = 60 + i * cw; g.fillStyle = c >= o ? GREEN : RED; g.fillRect(x - 2, sy(Math.max(o, c) + 7), 4, sy(Math.min(o, c) - 7) - sy(Math.max(o, c) + 7)); g.fillRect(x - cw * 0.32, sy(Math.max(o, c)), cw * 0.64, Math.max(4, sy(Math.min(o, c)) - sy(Math.max(o, c)))); }
    const nl = Math.floor(9 * seg(t, T.screen2, T.problem + 0.3));
    for (let k = 0; k < nl; k++) { g.strokeStyle = [AMB, BLUE, MAG, '#9AF', '#FFF', '#7FE', '#FA7', '#C9F', '#FD5'][k]; g.lineWidth = 4; g.globalAlpha = 0.9; g.beginPath(); for (let i = 0; i <= 30; i++) { const x = 60 + i * cw, y = sy(300 + 45 * Math.sin(i * (0.25 + k * 0.07) + k * 1.3) + (k - 4) * 6); if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); g.globalAlpha = 1; }
    if (t > T.problem) { const a = seg(t, T.problem, T.problem + 0.25); g.globalAlpha = a; rr(g, w / 2 - 170, 18, 340, 56, 28); g.fillStyle = RED; g.fill(); ctext(g, 'TOO MUCH?', w / 2, 47, '900 32px Figtree', '#FFFFFF'); g.globalAlpha = 1; }
    if (m === 'why') { const a = seg(t, T.why, T.why + 0.3); g.globalAlpha = 0.75 * a; g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h); g.globalAlpha = a; ctext(g, 'WHY?', w / 2, h / 2, '900 150px Figtree', AMB); g.globalAlpha = 1; }
  }
  if (m === 'study') {                                                               // the experiment
    const a1 = seg(t, T.experts, T.experts + 0.3), a2 = seg(t, T.races4, T.races4 + 0.3), a3 = seg(t, T.four, T.four + 0.3), a4 = seg(t, T.facts4, T.facts4 + 0.3);
    g.globalAlpha = a1; ctext(g, '8 RACING EXPERTS', w / 2, 90, '900 64px Figtree', AMB);
    g.globalAlpha = a2; ctext(g, 'THE SAME 40 RACES', w / 2, 200, '800 50px Inter', '#FFFFFF');
    g.globalAlpha = a3; for (let k = 0; k < 4; k++) { const x = w / 2 + (k - 1.5) * 170; g.fillStyle = 'rgba(255,255,255,0.1)'; rr(g, x - 70, 262, 140, 100, 18); g.fill(); ctext(g, `PICK ${k + 1}`, x, 312, '900 30px JBM', '#FFFFFF'); }
    g.globalAlpha = a4; [5, 10, 20, 40].forEach((n, k) => { const x = w / 2 + (k - 1.5) * 170; ctext(g, `${n} facts`, x, 410, '800 28px Inter', AMB); });
    const sh = seg(t, T.b5, T.b5 + 0.3); if (sh > 0) { g.globalAlpha = 1; const k = stackN(t) === 40 ? 3 : stackN(t) === 20 ? 2 : stackN(t) === 10 ? 1 : 0, x = w / 2 + (k - 1.5) * 170; g.strokeStyle = AMB; g.lineWidth = 6; rr(g, x - 76, 256, 152, 176, 20); g.stroke(); }
    g.globalAlpha = 1;
  }
  if (m === 'race') { ctext(g, "THEY'RE OFF", w / 2, 60, '900 54px Figtree', AMB);
    const order = [2, 0, 1, 4, 3, 5, 6]; order.forEach((k, j) => { const y = 140 + j * 60, len = 220 + 520 * eo(seg(t, T.rehook, T.b8)) * (1 - j * 0.07) + 30 * Math.sin(t * 3 + j); g.fillStyle = HCOL[k]; rr(g, 60, y - 22, len, 44, 10); g.fill(); ctext(g, NAMES[k], 74, y + 1, '800 24px Inter', k === 4 ? '#0B1024' : '#FFFFFF', 'left'); }); }
  if (m === 'online') {                                                              // from phoning a broker to a screen full of data
    const a = seg(t, T.phoning, T.phoning + 0.3), b2 = seg(t, T.online8, T.online8 + 0.3), c = seg(t, T.traded, T.traded + 0.3);
    g.globalAlpha = a; g.fillStyle = '#C8302C'; rr(g, 120, 190, 220, 150, 26); g.fill(); g.fillStyle = '#E8E2D4'; rr(g, 150, 160, 160, 50, 25); g.fill(); ctext(g, 'PHONE', 230, 380, '800 34px Inter', '#FFFFFF'); ctext(g, 'A BROKER', 230, 424, '800 34px Inter', '#FFFFFF');
    g.globalAlpha = b2; ctext(g, '→', 480, 270, '900 110px Figtree', AMB); g.fillStyle = '#23262E'; rr(g, 590, 140, 340, 230, 18); g.fill(); for (let k = 0; k < 5; k++) { g.strokeStyle = [GREEN, RED, BLUE, AMB, MAG][k]; g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= 10; i++) { const x = 610 + i * 30, y = 255 + 70 * Math.sin(i * 0.9 + k * 1.4 + t * 1.5); if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); }
    ctext(g, 'ONLINE', 760, 410, '800 34px Inter', '#FFFFFF');
    g.globalAlpha = c; rr(g, w / 2 - 230, 470, 460, 70, 35); g.fillStyle = AMB; g.fill(); ctext(g, 'MORE TRADES  ▲▲▲', w / 2, 506, '900 34px Figtree', '#0B1024'); g.globalAlpha = 1;
  }
  if (m === 'perf') { ctext(g, 'AGAINST THE MARKET, A YEAR', w / 2, 56, '800 34px Inter', AMB);
    const a = eo(seg(t, T.p2 - 0.1, T.p2 + 0.5)), b2 = eo(seg(t, T.p3 - 0.1, T.p3 + 0.5)), base = 330;
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(80, base); g.lineTo(w - 80, base); g.stroke();
    g.fillStyle = GREEN; g.fillRect(230, base - 140 * a, 200, 140 * a); ctext(g, '+2%', 330, base - 140 * a - 40, '900 64px JBM', GREEN); ctext(g, 'PHONE', 330, base + 160, '800 32px Inter', '#FFFFFF');
    g.globalAlpha = seg(t, T.online10 - 0.1, T.online10 + 0.2); g.fillStyle = RED; g.fillRect(594, base, 200, 210 * b2); ctext(g, '−3%', 694, base + 210 * b2 + 40 > 560 ? 540 : base + 210 * b2 + 40, '900 64px JBM', RED); ctext(g, 'ONLINE', 694, base - 40, '800 32px Inter', '#FFFFFF'); g.globalAlpha = 1; }
  if (m === 'end') { const a = 1 - 0.6 * seg(t, T.b12 - 0.2, T.b12 + 1.2); g.globalAlpha = a; ctext(g, 'RESULT', w / 2, 60, '900 44px Figtree', AMB);
    [2, 0, 1, 4, 3, 5, 6].forEach((k, j) => { const y = 140 + j * 60; g.fillStyle = HCOL[k]; rr(g, 60, y - 22, 760 * (1 - j * 0.07), 44, 10); g.fill(); }); g.globalAlpha = 1; }
  SCR.tx.needsUpdate = true;
}

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame)
const SCK = (d = 22, az = 0, el = 3, dn = -1.5) => ({ tg: [SCRX, SCRY, SCRZ], d, az, el, dn });
const CAM = [
  { t: 0, tg: [5.4, 5.6, -9.6], d: 36, az: 12, el: 11, dn: 3.2 },                                           // frame 0: the course, the stand, you at the rail, the field cantering past
  { t: 1.45, tg: [5.0, 5.9, -10.0], d: 33.5, az: 11, el: 11, dn: 3.2 },                                       // slowly pushing in (picture: place)
  { t: T.beat2 + 0.75, tg: [3.0, 7.6, -12.5], d: 31, az: 7, el: 9, dn: 2.4, mv: 1 },                         // beat 2: the stand raises its form guides
  { t: T.turn - 0.05, tg: [1.5, 9.0, -13.2], d: 29, az: 4, el: 6, dn: 1.4 },
  { t: T.screen2 + 0.35, ...SCK(21.5, 0, 3, -1.2), mv: 1 },                                                 // the turn: the screen becomes a trading screen
  { t: T.why - 0.05, ...SCK(20.8, 1, 3, -1.2) },
  { t: T.experts + 0.25, tg: [2.7, 1.5, -7.8], d: 21, az: 10, el: 9, dn: 2.8, mv: 1 },                        // the eight racing experts at the rail
  { t: T.each - 0.1, tg: [3.4, 1.5, -7.8], d: 19.5, az: 12, el: 9, dn: 2.8 },
  { t: T.five + 0.25, tg: [6.6, 1.5, -7.5], d: 8.6, az: 15, el: 9, dn: -7.0, mv: 1 },                        // you and the stack; the panel below
  { t: T.rehook - 0.05, tg: [6.7, 1.5, -7.5], d: 8.0, az: 19, el: 9, dn: -7.0 },
  { t: T.rehook + 0.75, tg: [16.0, 1.2, -6.6], d: 21, az: -103, el: 13, dn: 3.0, mv: 1 },                      // behind you, down the straight: the field comes at you
  { t: T.none + 0.45, tg: [10.0, 1.6, -6.6], d: 18, az: -100, el: 13, dn: 2.5, mv: 1 },                         // the field passes you, the sheets fly
  { t: T.b8 + 0.35, tg: [8.0, 1.8, -7.6], d: 22, az: -55, el: 26, dn: 2.5, mv: 1 },                                  // a crane up over the course, round to the front
  { t: T.phoning + 0.2, tg: [8.2, 1.8, -8.6], d: 12.5, az: 8, el: 9, dn: 2.6, mv: 1 },                          // you and the phone; the empty lawn behind you
  { t: T.online8 + 0.1, tg: [7.9, 2.1, -9.0], d: 13.0, az: 9, el: 9, dn: 3.0 },                                    // the screens start to rise
  { t: T.b10 - 0.05, tg: [7.6, 2.1, -9.0], d: 12.8, az: 7, el: 9, dn: 2.2 },
  { t: T.b10 + 0.45, tg: [7.5, 2.0, -9.0], d: 13.2, az: 5, el: 9, dn: -5.0, mv: 1 },                          // the panel below: phone +2%, online -3%
  { t: T.b11 - 0.05, tg: [7.5, 2.0, -9.0], d: 13.0, az: 4, el: 9, dn: -5.0 },
  { t: T.fortyA + 0.4, tg: [7.0, 1.8, -8.8], d: 14.5, az: 9, el: 10, dn: 2.6, mv: 1 },                          // forty facts beside you, forty charts behind you
  { t: T.maybe1 + 0.6, tg: [7.2, 1.5, -8.4], d: 16.5, az: 12, el: 12, dn: 9.5, mv: 1 },                         // sunset under the last card
  { t: DUR + 0.4, tg: [7.2, 1.5, -8.4], d: 14.4, az: 5, el: 12, dn: 9.5 },
];
{ const OV = QP.get('cam0'); if (OV) { const [x, y, z, d, az, el, dn] = OV.split(',').map(Number); Object.assign(CAM[0], { tg: [x, y, z], d, az, el, dn }); } }
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const d = lerp(a.d, b.d, u), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.004 * d, Math.sin(t * 1.3 + 1) * 0.0035 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 0.8), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, the word, labels, panels, the last card)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null, brdEl = null, wrdEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl && e !== brdEl && e !== wrdEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }      // screen positions are written as if there were no word
let YMIN = SH ? 700 : 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);   // a label pinned to a point in the world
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
const capEl = document.getElementById('cap'); let capIdx = -2, capTop = -1;
function updateCaption(tt) {
  const ct = Math.round(300 + SH); if (ct !== capTop) { capTop = ct; capEl.style.top = ct + 'px'; }
  let idx = -1; for (let i = 0; i < chunks.length; i++) if (tt >= chunks[i].s && tt < chunks[i].hide) { idx = i; break; }
  if (idx !== capIdx) { capIdx = idx; capEl.innerHTML = idx < 0 ? '' : chunks[idx].ws.map(w => `<span class="w${w.kw ? ' kw' : ''}">${w.t.replace(/&/g, '&amp;')}</span>`).join(''); }
  if (idx < 0) return;
  const c = chunks[idx], spans = capEl.children, cover = idx === 0 && tt < c.ws[0].s - 0.05;
  c.ws.forEach((w, i) => { const nx = c.ws[i + 1]; const stt = cover ? 'cur' : tt < w.s - 0.05 ? 'fut' : (nx && tt >= nx.s - 0.05) ? 'said' : 'cur'; const cl = 'w' + (w.kw ? ' kw' : '') + (stt === 'cur' ? '' : ' ' + stt); if (spans[i].className !== cl) spans[i].className = cl; });
}
const mark = l => l.replace(/\*([^*]+)\*/g, '<em>$1</em>');
// ── the word (OPEN text = word, 21 Dec 2026): one giant word at y 215-420 from frame 0; it lifts away when the first sentence ends (T.wordOut).
if (WRD) { const stl = document.createElement('style'); stl.textContent = `
.wrd{z-index:7;}
.wrd span{display:block;font:800 210px/1 'Figtree',sans-serif;letter-spacing:-6px;white-space:nowrap;}
.wrd .o{position:absolute;left:0;top:0;color:#12131C;-webkit-text-stroke:26px #12131C;text-shadow:0 14px 0 #12131C,0 24px 46px rgba(5,7,20,.6);}
.wrd .f{position:relative;color:#FFFFFF;}
.wrd em{font-style:normal;color:#F7A600;}
`; document.head.appendChild(stl);
  wrdEl = mk('wrd', `<span class="o">${WRD.text.replace(/&/g, '&amp;')}</span><span class="f">${WRD.text.replace(/&/g, '&amp;').replace(/([?!]+)$/, '<em>$1</em>')}</span>`); }
{ const stl = document.createElement('style'); stl.textContent = `
.tag.gr{color:#06210F;background:#3BE07F;border-color:#3BE07F;}
.tag.rd{color:#fff;background:#E8453C;border-color:#E8453C;}
.tag.mg{color:#fff;background:#E0459B;border-color:#E0459B;}
.tag.big{font:800 40px/1 'Figtree',sans-serif;letter-spacing:.02em;padding:12px 22px 10px;border-radius:16px;text-transform:none;}
.gp{width:900px;box-sizing:border-box;padding:22px 30px 18px;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:30px;box-shadow:0 18px 50px rgba(5,7,20,.5);text-align:center;}
.gp .t{font:700 22px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#FFD27A;}
.gp svg{display:block;margin:12px auto 0;width:840px;height:300px;}
.gp .src{margin-top:8px;font:500 18px/1 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);}
.bp{width:900px;box-sizing:border-box;padding:24px 34px 20px;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:30px;box-shadow:0 18px 50px rgba(5,7,20,.5);text-align:center;}
.bp .t{font:700 22px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#FFD27A;}
.bp .r{margin-top:16px;display:flex;align-items:center;gap:16px;}
.bp .r span{width:290px;text-align:right;font:700 30px/1.1 'Figtree',sans-serif;color:#fff;white-space:normal;}
.bp .r i{display:block;height:40px;border-radius:10px;background:#3BE07F;box-shadow:0 0 16px rgba(59,224,127,.5);}
.bp .r.n i{background:#FF5A4E;box-shadow:0 0 16px rgba(255,90,78,.5);}
.bp .r b{font:800 54px/1 'JBM',monospace;color:#3BE07F;min-width:170px;text-align:left;}
.bp .r.n b{color:#FF7A6E;}
.bp .src{margin-top:14px;font:500 18px/1 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);}
`; document.head.appendChild(stl); }
const chipA = mk('chip am', ''), rehookChip = mk('chip am', 'none of them was proof');
const youTag = mk('tag', 'you'), expTag = mk('tag am', 'racing experts ×8'), clockTag = mk('tag', 'off in 10:00');
const stackTag = mk('tag am big', '5 facts');
const wallTag = mk('tag am', 'more information'), tradeTag = mk('tag rd', 'more trades'), phoneTag = mk('tag', 'phone a broker');
const factsTag = mk('tag am big', '40 facts'), chartsTag = mk('tag mg big', '40 charts');
// the panel: the experts' winners stayed flat while their confidence climbed (the shape Heuer describes; no figures, not to scale)
const XS = [100, 320, 540, 740], YW = 210, YC = [205, 150, 92, 38];
const GP = mk('gp', `<div class="t">the same races · more facts each time</div><svg viewBox="0 0 840 300">
<line x1="40" y1="262" x2="820" y2="262" stroke="rgba(255,255,255,.35)" stroke-width="3"/>
${XS.map((x, k) => `<text x="${x}" y="292" font-family="JBM" font-weight="800" font-size="26" text-anchor="middle" fill="#FFD27A">${[5, 10, 20, 40][k]} facts</text>`).join('')}
<polyline class="lw" points="${XS.map(x => `${x},${YW}`).join(' ')}" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>
<polyline class="lc" points="${XS.map((x, k) => `${x},${YC[k]}`).join(' ')}" fill="none" stroke="#F04AA8" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>
${XS.map((x, k) => `<circle class="dw" cx="${x}" cy="${YW}" r="11" fill="#FFFFFF"/>`).join('')}
${XS.map((x, k) => `<circle class="dc" cx="${x}" cy="${YC[k]}" r="11" fill="#F04AA8"/>`).join('')}
<text class="tw" x="800" y="${YW + 44}" font-family="Figtree" font-weight="800" font-size="34" text-anchor="end" fill="#FFFFFF">winners: flat</text>
<text class="tc" x="560" y="30" font-family="Figtree" font-weight="800" font-size="34" text-anchor="end" fill="#F04AA8">confidence</text>
<text class="to" x="660" y="136" font-family="Figtree" font-weight="800" font-size="28" text-anchor="middle" fill="#FFC84A">overconfident</text>
</svg><div class="src">8 experienced handicappers · Slovic 1973, in Heuer, CIA 1999 · shape only, not to scale</div>`);
const gpW = GP.querySelector('.lw'), gpC = GP.querySelector('.lc'), gpDW = [...GP.querySelectorAll('.dw')], gpDC = [...GP.querySelectorAll('.dc')], gpTW = GP.querySelector('.tw'), gpTC = GP.querySelector('.tc'), gpTO = GP.querySelector('.to');
const lenW = XS[3] - XS[0], lenC = XS.slice(1).reduce((a, x, k) => a + Math.hypot(x - XS[k], YC[k + 1] - YC[k]), 0);
gpW.setAttribute('stroke-dasharray', `${lenW} ${lenW}`); gpC.setAttribute('stroke-dasharray', `${lenC.toFixed(1)} ${lenC.toFixed(1)}`);
// the panel: on the phone they beat the market by over 2% a year; online they trailed it by over 3%
const BP = mk('bp', '<div class="t">1,607 investors · against the market, a year</div>' +
  '<div class="r"><span>phoning a broker</span><i></i><b>+2%</b></div>' +
  '<div class="r n"><span>online</span><i></i><b>−3%</b></div>' +
  '<div class="src">Barber &amp; Odean, Review of Financial Studies 2002 · “more than” 2% and 3%</div>');
const bpRows = [...BP.querySelectorAll('.r')], bpBar = bpRows.map(r => r.querySelector('i')), bpNum = bpRows.map(r => r.querySelector('b'));
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (wrdEl) { const w = wrdEl.querySelector('.f').offsetWidth; if (w > 960) wrdEl.querySelectorAll('span').forEach(s => { s.style.fontSize = (210 * 960 / w).toFixed(1) + 'px'; }); }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
  for (const e of [GP.querySelector('.src'), BP.querySelector('.src')]) if (e.scrollWidth > 840) e.style.fontSize = (18 * 840 / e.scrollWidth).toFixed(1) + 'px';
}
const foot = document.getElementById('foot');
foot.textContent = "Experts: Slovic 1973, in Heuer, Psychology of Intelligence Analysis (CIA 1999); Tsai, Klayman\n& Hastie 2008. Investors: Barber & Odean, Review of Financial Studies 2002. Not financial advice.";
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };

function updateUI(tt) {
  SH = shAt(tt); YMIN = SH0 ? 540 + 160 * SH / SH0 : 540;
  updateCaption(tt);
  if (wrdEl) { const u = seg(tt, T.wordOut, T.wordOut + 0.42); place(wrdEl, W / 2, 318 - 150 * eio(u), 1 - u, 1 - 0.32 * eio(u)); }
  foot.style.opacity = (0.9 * seg(tt, 0.8, 1.4) * (1 - 0.5 * seg(tt, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  putW(youTag, proj(YOU0[0], 2.35, YOU0[1]), Math.max(win(tt, -1, T.turn - 0.1, 0.01, 0.2), win(tt, T.experts + 0.3, T.five, 0.2, 0.2), win(tt, T.maybe1 + 0.5, DUR + 1, 0.3, 0.1)), 1);
  putW(clockTag, proj(SCRX + 4.2, SCRY + SCRH / 2 + 0.9, SCRZ), win(tt, 0.35, T.turn - 0.2, 0.15, 0.25), pop(tt, 0.35));
  // the turn and the experiment
  setTxt(chipA, tt < T.b4 ? 'your trading screen' : tt < T.b8 ? 'the same 40 races · picked 4 times' : 'online · vast quantities of information');
  put(chipA, W / 2, 472, Math.max(win(tt, T.trading2, T.why + 0.4, 0.2, 0.25), win(tt, T.races4, T.b5 - 0.05, 0.2, 0.25), win(tt, T.online8, T.b9 + 0.2, 0.2, 0.25)), pop(tt, tt < T.b4 ? T.trading2 : tt < T.b8 ? T.races4 : T.online8));
  putW(expTag, proj(2.6, 2.75, -7.9), win(tt, T.experts, T.b5 - 0.05, 0.2, 0.25), pop(tt, T.experts));
  { const n = stackN(tt); setTxt(stackTag, `${n} facts`); const top = SHH * n + 0.35;
    putW(stackTag, proj(STK[0], top + 0.15, STK[1]), win(tt, T.facts4 + 0.05, T.none - 0.1, 0.15, 0.2), (1 + 0.06 * Math.max(...[T.ten5, T.twenty, T.forty5].map(x => win(tt, x, x + 0.25, 0.04, 0.15)))) * pop(tt, T.facts4 + 0.05)); }
  // the panel: winners flat, confidence climbing past them
  { const o = win(tt, T.five - 0.1, T.rehook + 0.15, 0.25, 0.3);
    const wu = Math.max(seg(tt, T.five, T.forty5 + 0.25), 0), cu = seg(tt, T.confidence - 0.05, T.ahead + 0.3);
    gpW.setAttribute('stroke-dashoffset', (lenW * (1 - wu)).toFixed(1)); gpC.setAttribute('stroke-dashoffset', (lenC * (1 - cu)).toFixed(1)); gpW.style.opacity = wu > 0.002 ? '1' : '0'; gpC.style.opacity = cu > 0.002 ? '1' : '0';
    const wk = [T.five, T.ten5, T.twenty, T.forty5]; gpDW.forEach((e, k) => { e.style.opacity = tt >= wk[k] ? '1' : '0'; });
    gpDC.forEach((e, k) => { e.style.opacity = cu >= k / 3 - 0.01 && tt >= T.confidence - 0.05 ? '1' : '0'; });
    gpTW.style.opacity = seg(tt, T.winners5, T.winners5 + 0.3).toFixed(2); gpTC.style.opacity = seg(tt, T.confidence, T.confidence + 0.3).toFixed(2); gpTO.style.opacity = seg(tt, T.ahead, T.ahead + 0.3).toFixed(2);
    put(GP, W / 2, 1290, o, pop(tt, T.five - 0.1)); }
  // rehook: the race, the sheets blow away
  put(rehookChip, W / 2, 412, win(tt, T.none - 0.05, T.b8 + 0.1, 0.15, 0.25), pop(tt, T.none - 0.05));
  // online: the screens rise; more trades
  putW(phoneTag, proj(9.35, 2.15, -8.05), win(tt, T.phoning + 0.05, T.online8 + 0.05, 0.15, 0.25), pop(tt, T.phoning + 0.05));
  putW(wallTag, proj(7.7, 4.35, -10.6), win(tt, T.far, T.b10 - 0.1, 0.2, 0.25), pop(tt, T.far));
  putW(tradeTag, proj(9.6, 3.6, -10.6), win(tt, T.traded, T.b10 + 0.1, 0.15, 0.25), pop(tt, T.traded));
  { const o = win(tt, T.beat - 0.15, T.b11 - 0.05, 0.25, 0.25), a = eo(seg(tt, T.p2 - 0.1, T.p2 + 0.45)), b = eo(seg(tt, T.p3 - 0.1, T.p3 + 0.45));
    bpBar[0].style.width = (300 * 2 / 3 * a + 4).toFixed(0) + 'px'; bpBar[1].style.width = (300 * b + 4).toFixed(0) + 'px'; bpRows[1].style.opacity = seg(tt, T.online10 - 0.1, T.online10 + 0.2).toFixed(2);
    bpNum[0].style.opacity = seg(tt, T.p2 - 0.05, T.p2 + 0.15).toFixed(2); bpNum[1].style.opacity = seg(tt, T.p3 - 0.05, T.p3 + 0.15).toFixed(2);
    put(BP, W / 2, 1300, o, pop(tt, T.beat - 0.15) * (1 + 0.05 * win(tt, T.p3, T.p3 + 0.3, 0.08, 0.2))); }
  // forty facts, forty charts
  putW(factsTag, proj(STK[0] - 0.2, SHH * 40 + 0.55, STK[1]), win(tt, T.fortyA, T.b12 - 0.1, 0.15, 0.25), pop(tt, T.fortyA));
  putW(chartsTag, proj(9.9, 4.5, -10.7), win(tt, T.fortyB, T.b12 - 0.1, 0.15, 0.25), pop(tt, T.fortyB));
  if (lcard) { lL2.style.opacity = seg(tt, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(tt, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 800, seg(tt, T.maybe1, T.maybe1 + 0.3), pop(tt, T.maybe1)); }
}

// ───────────────────────── one frame
const _hold = new THREE.Vector3(), _ax = new THREE.Vector3(0, 1, 0);
function pose(g, x, z, f, t, ph, o = {}) {
  const ud = g.userData, ch = o.cheer || 0;
  g.position.set(x, 0.015 * Math.abs(Math.sin(t * 2 + ph)) + 0.2 * ch * Math.abs(Math.sin(t * 7.5 + ph)), z); g.rotation.y = f;
  ud.body.rotation.z = 0.03 * Math.sin(t * 1.3 + ph) + (o.lean || 0);
  ud.up.visible = ch > 0.35 || !!o.up;
  ud.arm.visible = ud.arm2.visible = !ud.up.visible;
  ud.arm.rotation.z = o.a1 ?? 0.15 + 0.05 * Math.sin(t * 1.7 + ph); ud.arm2.rotation.z = o.a2 ?? 0.15 + 0.05 * Math.sin(t * 1.5 + ph + 1);
}
function renderAt(t) {
  const s = skyAt(t), glow = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)];
  setCamera(t);
  orb.position.set(camera.position.x - sd[0] * 1500, camera.position.y + sd[1] * 1500, camera.position.z - sd[2] * 1500); orb.scale.setScalar(s.orbS); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 7); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb);
  drawScreen(t); updateCrowd(t); updateHorses(t); updateStack(t); updateWall(t); updatePhoneProp(t);
  // you: the form guide in hand (held up at beat 2, read on "homework"); the phone from "online"; you watch the race go by
  const phoneOn = win(t, T.online8 - 0.2, DUR + 1, 0.3, 0.1), read = Math.max(win(t, T.beat2, T.turn + 0.2, 0.2, 0.3), win(t, T.five - 0.2, T.rehook, 0.3, 0.3)), paperOn = 1 - seg(t, T.none - 0.2, T.none + 0.1);
  const look = win(t, T.rehook + 0.2, T.b8 + 0.3, 0.4, 0.5);
  const yf = faceTo(0.12, 1) + 0.9 * look + 0.45 * phoneOn * (1 - look);
  pose(youG, YOU0[0], YOU0[1], yf, t, 0.3, { a1: lerp(0.35 + 1.05 * read, 1.25, phoneOn), a2: 0.2 + 0.9 * read * (1 - phoneOn) });
  { const f = youG.rotation.y; _hold.set(0.36, 1.05 + 0.25 * read, 0.12).applyAxisAngle(_ax, f); paper.position.set(YOU0[0] + _hold.x, youG.position.y + _hold.y, YOU0[1] + _hold.z); paper.rotation.set(0, f, 0.35 + 0.1 * Math.sin(t * 2)); paper.visible = paperOn > 0.02 && phoneOn < 0.2; paper.scale.setScalar(Math.max(0.01, paperOn));
    _hold.set(0.42, 1.22, -0.18).applyAxisAngle(_ax, f); phone.position.set(YOU0[0] + _hold.x, youG.position.y + _hold.y, YOU0[1] + _hold.z); phone.rotation.set(0, f + 0.35, -0.5); phone.visible = phoneOn > 0.05; phone.scale.setScalar(Math.max(0.01, phoneOn)); if (phone.visible) drawPhone(t); }
  YOU_MAT.emissiveIntensity = 0.12 + 0.45 * glow;
  youRing.position.set(YOU0[0], 0.04, YOU0[1]); youRing.scale.setScalar(1.05 + 0.07 * Math.sin(t * 5));
  youLight.position.set(YOU0[0] + 0.8, 2.8, YOU0[1] + 1.6); youLight.intensity = 9 * glow;
  // the rail crowd: watch the canter, raise their form guides at beat 2; the experts raise theirs on "experts"; everyone cheers the race
  const cheer = win(t, T.none - 0.2, T.b8 + 0.4, 0.15, 0.5), leave = eo(seg(t, T.b12 + 0.3, DUR));
  RAIL.forEach((p, i) => { const go = leave * (i % 2 ? 1 : 0.8), exUp = p.ex ? win(t, T.experts - 0.1 + (i % 4) * 0.06, T.b5 + 0.2, 0.2, 0.3) : 0, guide = win(t, T.beat2 + (i % 5) * 0.05, T.turn, 0.2, 0.3) * (i % 2 ? 1 : 0);
    pose(p.g, p.x + (i % 2 ? 1 : -1) * 5 * go, p.z - 6 * go, go > 0.02 ? faceTo(i % 2 ? 1 : -1, -1.2) : faceTo((7 - p.x) * 0.02, 1) + 0.8 * cheer, t, p.ph, { cheer: (i % 4 === 1 ? 1 : 0.6) * cheer, up: exUp > 0.3 || guide > 0.4 }); });
  HATS.forEach(({ m, p }) => { m.position.set(p.g.position.x - 0.02, p.g.position.y + 1.86, p.g.position.z); m.rotation.y = p.g.rotation.y; m.visible = true; });
  const S2 = 26;
  sun.target.position.set(camTg.x, 0, camTg.z); sun.position.set(camTg.x + sd[0] * 120, sd[1] * 120, camTg.z + sd[2] * 120);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  scrM.color.setScalar(1 - 0.12 * glow);
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[-XST, XST, tierZ(NTIER - 1) - 1, ZS + 0.3, 0, 17.5, 'stand'], [SCRX - SCRW / 2 - 0.5, SCRX + SCRW / 2 + 0.5, SCRZ - 0.8, SCRZ + 0.6, SCRY - SCRH / 2 - 0.5, SCRY + SCRH / 2 + 0.5, 'screen'], [-0.5, 0.5, ZR - 0.8, ZR + 0.2, 0, 5.2, 'post'], [2.5, 13.0, -11.6, -9.9, 0, 4.2, 'screens']];
  for (const [x, z] of [YOU0, ...RAILP]) boxes.push([x - 0.4, x + 0.4, z - 0.4, z + 0.4, 0, 1.9, 'person']);
  boxes.push([STK[0] - 0.4, STK[0] + 0.4, STK[1] - 0.35, STK[1] + 0.35, 0, 2.3, 'stack']); boxes.push([8.85, 9.85, -8.45, -7.65, 0, 1.9, 'phone']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) {
      if (nm === 'screens' && wallOn(t) < 0.05) continue;
      if (c.x > x0 - 0.3 && c.x < x1 + 0.3 && c.z > z0 - 0.3 && c.z < z1 + 0.3 && c.y > y0 - 0.3 && c.y < y1 + 0.3) { hit = nm; break; } }
    if (!hit) for (const h of HORSES) { const st = horseState(h, t); if (st && Math.abs(c.x - st[0]) < 1.8 && Math.abs(c.z - h.z) < 0.8 && c.y < 2.8) { hit = 'horse'; break; } }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt; window.CAMERA = camera; window.SCENE = scene;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N',
  sheets: [T.facts4, T.ten5, T.twenty, T.forty5].map(r3),
  blow: r3(T.none - 0.15), back: r3(SH_BACK()),
  wall: Array.from({ length: NWALL }, (_, k) => r3(riseT(k))).filter((x, k) => k % 3 === 0),
  pass: r3(T.none), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 210px Figtree', '900 150px Figtree', '900 110px Figtree', '900 96px Figtree', '900 80px Figtree', '900 70px Figtree', '900 64px Figtree', '900 54px Figtree', '900 44px Figtree', '900 34px Figtree', '900 32px Figtree', '900 30px Figtree', '900 26px Figtree', '800 40px Figtree', '800 34px Figtree', '800 28px Figtree', '700 30px Figtree', '700 38px Figtree', '900 64px JBM', '900 58px JBM', '900 30px JBM', '900 26px JBM', '800 54px JBM', '800 26px JBM', '800 20px JBM', '800 50px Inter', '800 34px Inter', '800 32px Inter', '800 30px Inter', '800 28px Inter', '800 26px Inter', '800 24px Inter', '700 22px Inter', '700 24px Inter', '700 21px Inter', '500 18px Inter', '900 80px Fraunces'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
