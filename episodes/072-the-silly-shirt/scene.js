// The Silly T-Shirt (episode 72, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a lecture hall on a sunny afternoon, drawn as a dollhouse (no ceiling; the walls face inward, so the camera
// can look in from outside). Nine tiers of students face the screen at the front; the lecturer points at a slide. You (amber T-shirt with a
// silly face on it, a ring at your feet) walk in late along the front. At 1.5 s a spotlight drops on you and eyes pop up over every head: the
// whole room noticed. At the turn the slide becomes a price chart with YOU BOUGHT on it. "Here's why": the eyes drop to half (what the wearers
// guessed), then to a quarter (what was true); the others each get their own glow (the star of their own day). The chart: the price dips right
// after you buy; ten buys, seven dips; a hundred days, about 74 dips; then a red -1% over every student at once: the dip is under everyone who
// bought there. Golden light: 3 in 4 on both sides of the screen; sunset on you in your seat.
import * as THREE from 'three';
import { SKIN, rng, GB, person, crowdGeos } from './kit.js';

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
const OPEN = Object.assign({ words: 'you', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                            // the spotlight drops on you; eyes pop up over every head
  late: wt(1, 'late') - 0.08, silly: wt(1, 'silly') - 0.08, shirt1: wt(1, 'T-shirt') - 0.08, sure: wt(1, 'sure') - 0.08, whole: wt(1, 'whole') - 0.08, noticed: wt(1, 'noticed') - 0.08,
  turn: S(2) - 0.05, same: wt(2, 'same') - 0.1, trade: wt(2, 'trade') - 0.12,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, guessed: wt(4, 'guessed') - 0.08, half: wt(4, 'half') - 0.1, remember: wt(4, 'remember') - 0.08,
  b5: S(5) - 0.05, quarter: wt(5, 'quarter') - 0.1, did: wt(5, 'did') - 0.08,
  b6: S(6) - 0.05, busy: wt(6, 'busy') - 0.1, star: wt(6, 'star') - 0.1, day6: wt(6, 'day') - 0.08,
  b7: S(7) - 0.05, buy7: wt(7, 'buy') - 0.08, dips: wt(7, 'dips') - 0.1, feels: wt(7, 'feels') - 0.08, market7: wt(7, 'market') - 0.08, saw: wt(7, 'saw') - 0.1,
  rehook: S(8) - 0.05, happens: wt(8, 'happens') - 0.08, every: wt(8, 'every') - 0.1, luck: wt(8, 'luck') - 0.1,
  b9: S(9) - 0.05, three9: wt(9, 'Three') - 0.1, four9: wt(9, 'four') - 0.08, drops: wt(9, 'drops') - 0.08, pct: wt(9, '1%') - 0.1, bought9: wt(9, 'bought') - 0.08,
  b10: S(10) - 0.05, not10: wt(10, 'not') - 0.08, everyone10: wt(10, 'everyone') - 0.1, there10: wt(10, 'there') - 0.08,
  b11: S(11) - 0.05, forgot: wt(11, 'forgot') - 0.1, shirt11: wt(11, 'shirt') - 0.08, three11b: wt(11, 'Three', 1) - 0.1, dip11: wt(11, 'dip') - 0.1, anyway: wt(11, 'anyway') - 0.08,
  b12: S(12) - 0.05, maybe1: wt(12, 'Maybe', 0) - 0.1, nobody: wt(12, 'nobody') - 0.1, watching: wt(12, 'watching') - 0.08, maybe2: wt(12, 'Maybe', 1) - 0.1, never: wt(12, 'never') - 0.1, there12: wt(12, 'there') - 0.08,
  end: E(12),
};
T.use = T.end + 0.3;
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.06;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 120, 700);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.3, 2600);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 400; scene.add(sun, sun.target);
const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF4ECD2, 0xE9E6D8, 0xFFF1D6, 3.2, 0xCFE8FF, 0xD2AE7C, 1.85, 0, -48, 52, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 2.9, 0xE8D2B0, 0xC08A55, 1.6, 0.15, -62, 26, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9A58, 2.7, 0xD8B8E0, 0xA87A58, 2.05, 0.6, -72, 11, 0xFFB060, 56),
};
// one afternoon: bright through the lecture and the numbers, golden for the ending, sunset on the last line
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

// ───────────────────────── the lecture hall (+x is to the right of the hall seen from the screen's side; the students face -z)
// the screen wall at z = -2.6; a stage to z = 2.4; a walkway at floor level to z = 3.95; nine tiers rising towards +z; the back wall at z = 16.3
const XW = 11.5, ZF = -2.6, ZB = 16.3, NROW = 9;
const rowZ = k => 4.6 + 1.3 * k, rowY = k => 0.55 + 0.5 * k;
const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x8DBF6A })); ground.receiveShadow = true; scene.add(ground);
const hall = new GB();
hall.box(2 * XW, 0.06, ZB - ZF, 0xB98A5A, 0, 0.03, (ZB + ZF) / 2);                                                  // the wooden floor
hall.box(2 * XW, 0.5, 5.0, 0xA87B4E, 0, 0.25, ZF + 2.5); hall.box(2 * XW, 0.06, 0.12, 0xD8B07A, 0, 0.5, 2.38);          // the stage and its edge
hall.box(1.3, 1.15, 0.7, 0x6E4A2E, -6.2, 0.5 + 0.575, 0.6); hall.box(1.4, 0.08, 0.8, 0x8A5E3A, -6.2, 1.69, 0.6);        // the lectern
for (let k = 0; k < NROW; k++) {
  const z0 = rowZ(k) - 0.65, z1 = k === NROW - 1 ? ZB : rowZ(k) + 0.65, y = rowY(k);
  hall.box(2 * XW, y, z1 - z0, k % 2 ? 0x9C7B5A : 0xA6845F, 0, y / 2, (z0 + z1) / 2);                                  // the tier
  hall.box(2 * XW, 0.04, 0.08, 0xE0C08A, 0, y + 0.02, z0 + 0.04);                                                    // its nosing
  for (const [xa, xb] of [[-XW + 0.4, -7.25], [-5.95, 5.95], [7.25, XW - 0.4]])                                     // the long desks (gaps for two aisles)
    hall.box(xb - xa, 0.78, 0.5, 0x7A5638, (xa + xb) / 2, y + 0.39, rowZ(k) - 0.42), hall.box(xb - xa, 0.05, 0.56, 0xC9A06A, (xa + xb) / 2, y + 0.8, rowZ(k) - 0.42);
}
scene.add(hall.mesh());
// the walls: single planes facing into the room, so they vanish when the camera is outside them (a dollhouse)
const wallM = c => new THREE.MeshLambertMaterial({ color: c, side: THREE.FrontSide });
const wall = (w, h, c, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallM(c)); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; scene.add(m); return m; };
wall(2 * XW, 14, 0xE9E3D6, 0, 7, ZF, 0);                                                                         // the screen wall (faces +z)
wall(2 * XW, 9.5, 0xE2DACB, 0, 4.75, ZB, Math.PI);                                                                   // the back wall (faces -z)
wall(ZB - ZF, 9.5, 0xE6DFD0, -XW, 4.75, (ZB + ZF) / 2, Math.PI / 2);                                                 // the window wall (faces +x)
wall(2.3 - ZF, 9.5, 0xE6DFD0, XW, 4.75, (2.3 + ZF) / 2, -Math.PI / 2);                                               // the door wall (faces -x), in three parts round the door
wall(ZB - 4.05, 9.5, 0xE6DFD0, XW, 4.75, (ZB + 4.05) / 2, -Math.PI / 2);
wall(4.05 - 2.3, 9.5 - 2.7, 0xE6DFD0, XW, 2.7 + (9.5 - 2.7) / 2, (2.3 + 4.05) / 2, -Math.PI / 2);
{ const wn = new THREE.MeshBasicMaterial({ color: 0xCFEAFB, toneMapped: false, side: THREE.FrontSide }), fr = new THREE.MeshLambertMaterial({ color: 0xF6F2EA, side: THREE.FrontSide });
  for (let i = 0; i < 5; i++) { const z = -0.4 + i * 3.5; const f = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 5.4), fr); f.position.set(-XW + 0.02, 4.9, z); f.rotation.y = Math.PI / 2; scene.add(f);
    const g = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 5.0), wn); g.position.set(-XW + 0.04, 4.9, z); g.rotation.y = Math.PI / 2; scene.add(g);
    const mu = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 5.0), fr); mu.position.set(-XW + 0.05, 4.9, z); mu.rotation.y = Math.PI / 2; scene.add(mu); } }
// the door: a dark opening with the door swung open into the room
{ const d = new GB(); d.box(0.06, 2.6, 1.6, 0x8A5E3A, 0, 1.3, -0.8); d.box(0.08, 0.06, 0.18, 0xC9CED6, 0.05, 1.1, -1.4); const dm = d.mesh(); dm.position.set(XW - 0.05, 0, 4.0); dm.rotation.y = -1.25; scene.add(dm); }
// the screen (a canvas) on the front wall, and a projector at the back
const SCRW = 9.6, SCRH = 6.0, SCRY = 4.55, SCRZ = ZF + 0.06;
{ const fr = new THREE.Mesh(new THREE.PlaneGeometry(SCRW + 0.5, SCRH + 0.5), new THREE.MeshLambertMaterial({ color: 0x2A2D36, side: THREE.FrontSide })); fr.position.set(0, SCRY, ZF + 0.03); scene.add(fr); }
const SCR = canvasTex(1024, 640);
const scrM = new THREE.MeshBasicMaterial({ map: SCR.tx, toneMapped: false, fog: false });
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCRW, SCRH), scrM); screen.position.set(0, SCRY, SCRZ + 0.04); scene.add(screen);

// ───────────────────────── you: an amber T-shirt with a silly face on the front; you walk in late along the front, freeze in the spotlight,
// then hurry up the aisle to the end of the front row
const SEAT = [5.75, rowY(0), rowZ(0) + 0.15];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const youG = new THREE.Group(); scene.add(youG);
const youBody = new THREE.Group(); youG.add(youBody);
{ const p = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, s: 1.0 }); p.material = YOU_MAT; youBody.add(p);
  const f = new GB(); f.ball(0.17, 1, 0xF24A9A, 0.36, 0.86, 0, 0.35, 1, 1); f.ball(0.045, 0, 0xFFFFFF, 0.43, 0.92, -0.06); f.ball(0.045, 0, 0xFFFFFF, 0.43, 0.92, 0.06);
  f.ball(0.022, 0, 0x1C1C22, 0.465, 0.92, -0.06); f.ball(0.022, 0, 0x1C1C22, 0.465, 0.92, 0.06); f.box(0.03, 0.035, 0.16, 0xFFE24A, 0.45, 0.79, 0);
  const fm = f.mesh(); fm.material = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x401020, emissiveIntensity: 0.2 }); youBody.add(fm); }
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.72, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false })); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFE2B0, 0, 9, 1.4); scene.add(youLight);
// where you are: [x, y, z, facing (rotation y), walking, seated 0..1]
const PATH = [[9.4, 3.2], [4.0, 3.2]];
function youAt(t) {
  const a = T.beat2 - 0.05;
  if (t < a) { const u = c01(t / a), x = lerp(PATH[0][0], PATH[1][0], 1 - (1 - u) * (1 - u) * 0.35 - 0.65 * (1 - u)); return [x, 0, 3.2, Math.PI, 1, 0]; }
  const s0 = T.turn + 0.05, s1 = s0 + 0.55, s2 = s1 + 0.55, s3 = s2 + 0.45;              // to the aisle, up the aisle, into the seat, sit
  if (t < s0) { const u = seg(t, a, a + 0.35); return [4.0, 0, 3.2, lerp(Math.PI, 1.5 * Math.PI, eo(u)), 0, 0]; }  // frozen, facing the room
  if (t < s1) { const u = eio(seg(t, s0, s1)); return [lerp(4.0, 6.6, u), 0, 3.2, 0, 1, 0]; }
  if (t < s2) { const u = eio(seg(t, s1, s2)); return [6.6, rowY(0) * u, lerp(3.2, SEAT[2], u), -Math.PI / 2 + 0.0, 1, 0]; }
  if (t < s3) { const u = eio(seg(t, s2, s3)); return [lerp(6.6, SEAT[0], u), SEAT[1], SEAT[2], Math.PI, 1, 0]; }
  const u = eo(seg(t, s3, s3 + 0.35)); return [SEAT[0], SEAT[1], SEAT[2], lerp(Math.PI, Math.PI / 2, u), 0, u];
}

// the spotlight on you: a cone of light from high above, a pool on the floor; it widens over the whole room when everyone gets the dip
const beamTex = (() => { const cv = document.createElement('canvas'); cv.width = 8; cv.height = 128; const g = cv.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(255,240,200,0)'); gr.addColorStop(0.55, 'rgba(255,240,200,0.18)'); gr.addColorStop(1, 'rgba(255,244,214,0.55)'); g.fillStyle = gr; g.fillRect(0, 0, 8, 128); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; })();
const beamM = new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0 });
const BEAMH = 13;
const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 1.25, BEAMH, 28, 1, true), beamM); scene.add(beam);
const poolM = new THREE.MeshBasicMaterial({ map: radial('rgba(255,244,214,0.95)', 'rgba(255,244,214,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0 });
const pool = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4).rotateX(-Math.PI / 2), poolM); scene.add(pool);
const spotOn = t => Math.max(win(t, T.beat2, T.turn + 0.3, 0.12, 0.45), win(t, T.feels - 0.1, T.rehook + 0.2, 0.25, 0.4) * 0.85);
const wideOn = t => win(t, T.everyone10 - 0.05, T.b11 + 0.2, 0.5, 0.6);

// ───────────────────────── the students: one a seat, nine tiers, facing the screen; your seat is left empty
const CG = crowdGeos();
const STU = [];
{ const cr = rng(7201); for (let k = 0; k < NROW; k++) for (let x = -10.4; x <= 10.45; x += 0.95) {
    if (Math.abs(Math.abs(x) - 6.6) < 0.7) continue;
    if (k === 0 && Math.abs(x - SEAT[0]) < 0.3) continue;
    if (cr() < 0.1) continue;
    STU.push({ x: x + (cr() - 0.5) * 0.12, y: rowY(k), z: rowZ(k) + 0.15, k, ph: cr() * 6.28, s: 0.9 + cr() * 0.12,
      top: [0x3B6FB8, 0xC8423A, 0x2FA39A, 0xF6EFE2, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x23315E, 0xE8E2D0, 0x9A9FA6, 0xE0A23A][Math.floor(cr() * 11)],
      skin: SKIN[Math.floor(cr() * SKIN.length)], hair: [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0x8A3A22][Math.floor(cr() * 6)] }); } }
const NS = STU.length;
{ const order = STU.map((_, i) => i), sr = rng(7202); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(sr() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  order.forEach((i, r) => { STU[i].guess = r < Math.round(NS / 2); STU[i].real = r < Math.round(NS / 4); STU[i].rank = r / NS; }); }
const stuB = new THREE.InstancedMesh(CG.body, new THREE.MeshLambertMaterial({ vertexColors: true }), NS);
const stuH = new THREE.InstancedMesh(CG.head, new THREE.MeshLambertMaterial({ vertexColors: true }), NS);
const stuR = new THREE.InstancedMesh(CG.hair, new THREE.MeshLambertMaterial({ vertexColors: true }), NS);
{ const c = new THREE.Color(); STU.forEach((p, i) => { stuB.setColorAt(i, c.set(p.top)); stuH.setColorAt(i, c.set(p.skin)); stuR.setColorAt(i, c.set(p.hair)); }); }
for (const m of [stuB, stuH, stuR]) { m.frustumCulled = false; m.castShadow = true; m.receiveShadow = false; scene.add(m); }
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _p4 = new THREE.Vector3(), _s4 = new THREE.Vector3(), _ax = new THREE.Vector3(0, 1, 0);
// billboards over the heads: eyes (they noticed), a glow (the star of their own day), a red -1% (the dip)
function bbTex(draw, w, h) { const t = canvasTex(w, h); draw(t.g, w, h); t.tx.needsUpdate = true; return t.tx; }
const EYE_TX = bbTex((g, w, h) => { for (const cx of [w * 0.3, w * 0.7]) { g.fillStyle = '#FFFFFF'; g.strokeStyle = '#1C1C22'; g.lineWidth = 9; g.beginPath(); g.ellipse(cx, h / 2, w * 0.17, h * 0.36, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#1C1C22'; g.beginPath(); g.arc(cx + w * 0.06, h / 2 + 4, w * 0.075, 0, 7); g.fill(); } }, 256, 140);
const drawDip = (g, w, h) => { g.clearRect(0, 0, w, h); rr(g, 6, 6, w - 12, h - 12, (h - 12) / 2); g.fillStyle = '#E8392E'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#FFFFFF'; g.stroke(); ctext(g, '−1%', w / 2, h / 2 + 3, '900 76px JBM', '#FFFFFF'); };
const DIPC = canvasTex(256, 120); drawDip(DIPC.g, 256, 120); const DIP_TX = DIPC.tx;
const bbMat = tx => new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, toneMapped: false, fog: false });
const eyes = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.74, 0.4), bbMat(EYE_TX), NS);
const dips = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.0, 0.47), bbMat(DIP_TX), NS);
const glows = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({ map: radial('rgba(255,214,120,0.95)', 'rgba(255,214,120,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }), NS);
for (const m of [eyes, dips, glows]) { m.frustumCulled = false; scene.add(m); }
eyes.renderOrder = 5; dips.renderOrder = 6; glows.renderOrder = 4;
// how many eyes are up: all of them (your feeling), then half (what the wearers guessed), then a quarter (what was true)
function eyeK(p, t) {
  const pop = back(c01((t - (T.beat2 + 0.15 + p.rank * 0.9)) / 0.25));
  let k = t < T.beat2 + 0.15 ? 0 : pop;
  k *= 1 - win(t, T.turn + 0.15, T.b4 - 0.05 + p.rank * 0.5, 0.35, 0.3);
  if (t >= T.half - 0.05 && !p.guess) k *= 1 - seg(t, T.half - 0.05 + p.rank * 0.3, T.half + 0.2 + p.rank * 0.3);
  if (t >= T.quarter - 0.05 && !p.real) k *= 1 - seg(t, T.quarter - 0.05 + p.rank * 0.25, T.quarter + 0.2 + p.rank * 0.25);
  return k * (1 - seg(t, T.b7 - 0.6, T.b7 - 0.1));
}
const glowK = (p, t) => p.real ? 0 : c01((t - (T.busy - 0.1 + p.rank * 0.8)) / 0.35) * (1 - seg(t, T.b7, T.b7 + 0.5));
const dipK = (p, t) => back(c01((t - (T.everyone10 - 0.05 + p.rank * 0.45)) / 0.28)) * (1 - seg(t, T.b11 + 0.1, T.b11 + 0.5));
function updateStudents(t, you) {
  const look = win(t, T.beat2 + 0.05, T.turn + 0.4, 0.45, 0.6), busy = win(t, T.busy - 0.2, T.b7 + 0.3, 0.4, 0.4) + win(t, T.b11, DUR + 1, 0.5, 0.1);
  for (let i = 0; i < NS; i++) {
    const p = STU[i];
    const ang = Math.atan2(-(you[2] - p.z), you[0] - p.x), rest = Math.PI / 2 + 0.25 * Math.sin(t * 0.7 + p.ph);
    let d = ang - rest; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    const th = rest + d * 0.85 * look;
    const nod = busy * 0.05 * Math.max(0, Math.sin(t * 2.2 + p.ph * 3)), bob = 0.02 * Math.sin(t * 1.6 + p.ph);
    _q4.setFromAxisAngle(_ax, th);
    _p4.set(p.x, p.y + 0.42, p.z); _s4.set(p.s, p.s * 0.76, p.s); _m4.compose(_p4, _q4, _s4); stuB.setMatrixAt(i, _m4);
    _p4.set(p.x, p.y + 0.42 + 0.875 * p.s + 0.21 + bob - nod, p.z); _s4.set(p.s, p.s, p.s); _m4.compose(_p4, _q4, _s4); stuH.setMatrixAt(i, _m4); stuR.setMatrixAt(i, _m4);
    const hy = p.y + 0.42 + 0.875 * p.s + 0.21;
    let k = eyeK(p, t); _p4.set(p.x, hy + 0.72, p.z); _s4.setScalar(Math.max(0.0001, k)); _m4.compose(_p4, camera.quaternion, _s4); eyes.setMatrixAt(i, _m4);
    k = glowK(p, t); _p4.set(p.x, hy, p.z + 0.05); _s4.setScalar(Math.max(0.0001, k * (1 + 0.08 * Math.sin(t * 3 + p.ph)))); _m4.compose(_p4, camera.quaternion, _s4); glows.setMatrixAt(i, _m4);
    k = dipK(p, t); _p4.set(p.x, hy + 0.7, p.z); _s4.setScalar(Math.max(0.0001, k)); _m4.compose(_p4, camera.quaternion, _s4); dips.setMatrixAt(i, _m4);
  }
  for (const m of [stuB, stuH, stuR, eyes, glows, dips]) m.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── the lecturer: points at the slide; stops and looks when you walk in
function figure(o = {}) {
  const g = new THREE.Group(), top = o.robe;
  const p = person({ robe: top, skin: o.skin, short: o.short, shirt: o.shirt, tie: o.tie, s: o.s ?? 1.0 }); g.add(p);
  const arm = new THREE.Group(); { const b = new GB(); b.cyl(0.07, 0.08, 0.5, 6, top, 0, -0.25, 0); b.ball(0.085, 0, o.skin, 0, -0.5, 0); arm.add(b.mesh()); }
  arm.position.set(0.12, 1.18, 0.27); arm.rotation.z = 0.2; g.add(arm);
  g.userData = { arm, body: p }; scene.add(g); return g;
}
const LEC = figure({ robe: 0x5A4A7A, skin: SKIN[1], short: 0x9A9FA6, shirt: 0xF2F0EA, tie: 0x23262E });

// ───────────────────────── the screen's pictures
const PR = (() => { const r = rng(7203), a = []; let v = 0; for (let i = 0; i < 160; i++) { v += (r() - 0.5) * 0.9; a.push(v); } return a; })();
const TEN = [1, 1, 0, 1, 1, 1, 0, 1, 0, 1];                      // ten buys: seven dip 1% within the day (odds.py: 7.4 on average)
const GRID = (() => { const r = rng(7204), a = []; for (let i = 0; i < 100; i++) a.push(i < 74); for (let i = 99; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
function priceLine(g, x0, x1, y0, y1, buyU, upto, dipAmt, col) {    // a wiggly line; after buyU it dips under the entry by dipAmt (in canvas px)
  const n = 120, yb = (y0 + y1) / 2; let yEntry = 0;
  g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = col; g.lineWidth = 9; g.beginPath();
  for (let i = 0; i <= n * upto; i++) {
    const u = i / n, w = 18 * Math.sin(u * 19 + 1) + 9 * Math.sin(u * 47) + 6 * Math.sin(u * 83 + 2);
    let y = yb - (u - 0.5) * 60 + w;
    if (u > buyU) { const v = (u - buyU) / (1 - buyU); y += dipAmt * Math.sin(Math.PI * Math.min(1, v * 1.25)) * (v < 0.8 ? 1 : 0.7); }
    if (Math.abs(u - buyU) < 0.5 / n) yEntry = y;
    const x = lerp(x0, x1, u); i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.stroke(); return yEntry || yb;
}
function eyeIcon(g, x, y, s) { for (const dx of [-0.32, 0.32]) { g.fillStyle = '#FFFFFF'; g.strokeStyle = '#1C1C22'; g.lineWidth = 5 * s; g.beginPath(); g.ellipse(x + dx * 60 * s, y, 26 * s, 34 * s, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#1C1C22'; g.beginPath(); g.arc(x + dx * 60 * s - 6 * s, y + 5 * s, 11 * s, 0, 7); g.fill(); } }
function headIcon(g, x, y, col, s = 1) { g.fillStyle = col; g.beginPath(); g.arc(x, y - 26 * s, 22 * s, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 38 * s, y + 40 * s); g.quadraticCurveTo(x, y - 18 * s, x + 38 * s, y + 40 * s); g.fill(); }
function drawScreen(t) {
  const g = SCR.g, w = 1024, h = 640;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.shadowBlur = 0;
  const mBuy = t >= T.same - 0.15 && t < T.why + 0.4, mSeats = t >= T.why + 0.4 && t < T.b7 - 0.15, mDip = t >= T.b7 - 0.15 && t < T.rehook - 0.05,
    mTen = t >= T.rehook - 0.05 && t < T.b9 - 0.05, mGrid = t >= T.b9 - 0.05 && t < T.b10 - 0.1, mAll = t >= T.b10 - 0.1 && t < T.b11 - 0.2, mSplit = t >= T.b11 - 0.2 && t < T.b12 + 0.4;
  const dark = mBuy || mDip || mTen || mGrid || mAll || mSplit;
  g.fillStyle = dark || mSeats ? '#0B1024' : '#F7F4EC'; g.fillRect(0, 0, w, h);
  if (mSeats) { g.globalAlpha = c01((t - T.why - 0.4) / 0.45); g.fillStyle = '#F7F4EC'; g.fillRect(0, 0, w, h); }   // the slide fades up from the chart (no cut)
  if (!dark && !mSeats) {                                                                   // the lecture slide
    ctext(g, 'PSYCH 101', 60, 70, '800 34px Inter', '#B0782A', 'left');
    ctext(g, 'Today: attention', 60, 150, '900 74px Figtree', '#1C2030', 'left');
    for (let i = 0; i < 4; i++) { rr(g, 60, 240 + i * 82, [620, 520, 700, 430][i], 30, 15); g.fillStyle = '#D6D0C2'; g.fill(); }
    g.fillStyle = '#E6B04A'; g.beginPath(); g.arc(840, 420, 110, 0, 7); g.fill(); g.fillStyle = '#F7F4EC'; g.beginPath(); g.arc(840, 420, 60, 0, 7); g.fill();
    if (t > T.b12 - 0.5) { g.globalAlpha = c01((t - T.b12 + 0.5) / 0.6); ctext(g, 'see you next week', 60, 590, '700 34px Inter', '#8A8270', 'left'); g.globalAlpha = 1; }
  }
  if (mBuy || mDip) {                                                                       // a coin, today: you bought here; the price dips right after
    ctext(g, 'A COIN · TODAY', 40, 58, '800 38px Inter', '#FFD27A', 'left');
    const buyU = 0.48, dipA = mDip ? 150 * c01((t - T.dips) / 0.6) : 0, upto = mBuy ? 0.5 : 0.5 + 0.5 * c01((t - T.buy7 + 0.1) / (T.dips + 0.6 - T.buy7));
    const ye = priceLine(g, 50, 980, 140, 560, buyU, upto, dipA, '#F2F0EA');
    const xb = lerp(50, 980, buyU);
    g.setLineDash([16, 12]); g.strokeStyle = 'rgba(247,166,0,0.7)'; g.lineWidth = 4; g.beginPath(); g.moveTo(xb, ye); g.lineTo(980, ye); g.stroke(); g.setLineDash([]);
    const pb = mBuy ? back(c01((t - T.same) / 0.3)) : 1;
    g.fillStyle = '#F7A600'; g.beginPath(); g.arc(xb, ye, 20 * pb, 0, 7); g.fill(); g.strokeStyle = '#FFFFFF'; g.lineWidth = 5; g.stroke();
    rr(g, xb - 120, ye - 92, 240, 56, 14); g.globalAlpha = c01(pb); g.fillStyle = '#F7A600'; g.fill(); ctext(g, 'YOU BOUGHT', xb, ye - 63, '900 32px Figtree', '#1C1300'); g.globalAlpha = 1;
    if (mDip && t > T.dips + 0.25) { const a = back(c01((t - T.dips - 0.25) / 0.3)); g.save(); g.translate(790, ye + 130); g.scale(a, a); rr(g, -86, -34, 172, 68, 34); g.fillStyle = '#E8392E'; g.fill(); ctext(g, '−1%', 0, 3, '900 46px JBM', '#FFFFFF'); g.restore(); }
    if (mDip && t > T.market7) { const a = back(c01((t - T.market7) / 0.35)); g.save(); g.translate(850, 70); g.scale(a, a); eyeIcon(g, 0, 0, 0.9); g.restore();
      g.globalAlpha = c01((t - T.saw) / 0.3); ctext(g, 'IT SAW YOU?', 690, 70, '900 34px Figtree', '#FFFFFF', 'right'); g.globalAlpha = 1; }
  }
  if (mSeats) {                                                                              // who remembered the shirt: a room of 40 seats
    ctext(g, 'WHO REMEMBERED THE SHIRT?', 40, 62, '800 36px Inter', '#B0782A', 'left');
    const n = 40, lit = t < T.quarter ? (t < T.half ? n : 20) : 10;
    for (let i = 0; i < n; i++) {
      const cx = 112 + (i % 10) * 88, cy = 190 + Math.floor(i / 10) * 104;
      const on = i % 4 === 0 || (lit >= 20 && i % 2 === 0) || lit >= 40, own = !on && t >= T.busy;
      if (own) { g.fillStyle = 'rgba(255,200,90,' + (0.35 * c01((t - T.busy) / 0.5)).toFixed(2) + ')'; g.beginPath(); g.arc(cx, cy, 44, 0, 7); g.fill(); }
      headIcon(g, cx, cy, on ? '#F7A600' : '#C9C2B2', 0.9);
    }
    const lab = t < T.half ? 'it feels like: everyone' : t < T.quarter ? 'they guessed: half' : 'actually: about a quarter';
    ctext(g, lab, 512, 600, '900 46px Figtree', t < T.quarter ? '#1C2030' : '#C8461E');
    g.globalAlpha = 1;
  }
  if (mTen) {                                                                                // ten buys: seven dip 1%
    ctext(g, 'EVERY TIME YOU BUY', 40, 58, '800 38px Inter', '#FFD27A', 'left');
    for (let i = 0; i < 10; i++) {
      const ap = c01((t - (T.rehook + i * 0.16)) / 0.25); if (ap <= 0) continue;
      const cx = 40 + (i % 5) * 194, cy = 120 + Math.floor(i / 5) * 250, d = TEN[i];
      g.globalAlpha = ap; rr(g, cx, cy, 176, 220, 18); g.fillStyle = d ? 'rgba(232,57,46,0.22)' : 'rgba(47,210,127,0.18)'; g.fill();
      g.save(); g.beginPath(); g.rect(cx, cy, 176, 220); g.clip(); const ye = priceLine(g, cx + 10, cx + 166, cy + 30, cy + 190, 0.45, 1, d ? 70 : -40, d ? '#FF8A80' : '#7DF0B4'); g.restore();
      g.fillStyle = '#F7A600'; g.beginPath(); g.arc(cx + 10 + 0.45 * 156, ye, 10, 0, 7); g.fill(); g.strokeStyle = '#FFFFFF'; g.lineWidth = 3; g.stroke();
      g.globalAlpha = 1;
    }
    const n7 = TEN.filter((d, i) => d && t > T.rehook + i * 0.16 + 0.2).length;
    ctext(g, n7 + ' dipped 1% · ' + (Math.min(10, Math.max(0, Math.floor((t - T.rehook) / 0.16) + 1)) - n7) + ' did not', 512, 615, '800 32px Inter', '#FFFFFF');
  }
  if (mGrid) {                                                                               // a hundred days: about 74 dip 1% under the price you bought at
    ctext(g, 'A COIN THAT MOVES 3% A DAY · 100 DAYS', 40, 52, '800 32px Inter', '#FFD27A', 'left');
    const fill = c01((t - T.three9) / (T.bought9 + 0.2 - T.three9)); let red = 0;
    for (let i = 0; i < 100; i++) {
      const cx = 162 + (i % 10) * 70, cy = 92 + Math.floor(i / 10) * 47, on = i / 100 < fill;
      rr(g, cx, cy, 62, 40, 9); g.fillStyle = !on ? 'rgba(255,255,255,0.07)' : GRID[i] ? '#E8392E' : '#2FD27F'; g.fill(); if (on && GRID[i]) red++;
    }
    ctext(g, 'dipped 1% under your price: ' + red, 512, 590 + 18, '900 34px Figtree', '#FF8A80');
  }
  if (mAll) {                                                                                // everyone who bought there: the dip is under all of them
    ctext(g, 'EVERYONE WHO BOUGHT HERE', 40, 58, '800 38px Inter', '#FFD27A', 'left');
    const buyU = 0.3, dipA = 150 * c01((t - T.not10) / 0.8);
    const ye = priceLine(g, 50, 980, 160, 540, buyU, 1, dipA, '#F2F0EA');
    const red = c01((t - T.everyone10) / 0.3);
    for (let i = 0; i < 34; i++) { const x = lerp(60, 970, (i + 0.5) / 34), y = ye + (i % 3 - 1) * 16; g.fillStyle = red > (i / 34) ? '#E8392E' : '#F7A600'; g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); }
    g.setLineDash([14, 10]); g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(50, ye); g.lineTo(980, ye); g.stroke(); g.setLineDash([]);
    if (red > 0) { g.globalAlpha = red; ctext(g, 'all of them: −1%', 980, 610, '900 40px Figtree', '#FF8A80', 'right'); g.globalAlpha = 1; }
  }
  if (mSplit) {                                                                              // 3 in 4 on both sides
    g.fillStyle = '#F7F4EC'; g.fillRect(0, 0, w / 2, h);
    g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, 40); g.lineTo(w / 2, h - 40); g.stroke();
    ctext(g, 'FORGOT YOUR SHIRT', w / 4, 70, '800 34px Inter', '#B0782A');
    for (let i = 0; i < 4; i++) headIcon(g, 76 + i * 120, 270, i === 0 ? '#F7A600' : '#C9C2B2', 1.15);
    ctext(g, '3 in 4', w / 4, 480, '900 96px Figtree', '#1C2030');
    const r = c01((t - T.three11b) / 0.4);
    g.globalAlpha = 0.25 + 0.75 * r; ctext(g, 'THE DIP COMES', w * 0.75, 70, '800 34px Inter', '#FFD27A');
    for (let i = 0; i < 4; i++) { rr(g, 560 + i * 112, 220, 92, 110, 14); g.fillStyle = i === 3 ? '#2FD27F' : '#E8392E'; g.fill(); }
    ctext(g, '3 days in 4', w * 0.75, 480, '900 84px Figtree', '#FFFFFF'); g.globalAlpha = 1;
  }
  SCR.tx.needsUpdate = true;
}

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame)
// front views look across the tiers from the screen's side (the students' faces); back views look over their heads at the screen
const youTg = (dy = 1.0) => t => { const p = youAt(t); return [p[0], p[1] + dy, p[2]]; };
const SC = (dx = 0, d = 29.5, az = 4, dn = -2, el = 13) => ({ tg: [dx, SCRY, SCRZ], d, az, el: Math.max(el, 13), dn });
const HB = (d = 32, az = 8, el = 38, dn = 4) => ({ tg: [0.3, 3.5, 3.0], d, az, el, dn });     // high behind: the screen at the top, the whole hall below
const CAM = [
  { t: 0, tg: [6.4, 1.6, 5.0], d: 24.5, az: 147, el: 15, dn: 7.5 },                                      // frame 0: the hall, the students, you walking in along the front
  { t: 1.3, tg: [5.0, 1.6, 4.8], d: 23, az: 148, el: 15, dn: 6.5, mv: 1 },
  { t: T.beat2 + 0.45, tg: [4.0, 1.25, 3.6], d: 13.5, az: 152, el: 11, dn: 2.5, mv: 4 },            // beat 2: the spotlight on you
  { t: T.sure + 0.1, tg: [4.0, 1.3, 3.6], d: 12.5, az: 150, el: 11, dn: 2.5 },
  { t: T.whole + 0.35, tg: [1.0, 2.6, 8.6], d: 25, az: 154, el: 20, dn: 2, mv: 4 },                  // "the whole room": eyes over every head
  { t: T.turn - 0.3, tg: [0.8, 2.6, 8.6], d: 24, az: 156, el: 20, dn: 2 },
  { t: T.same + 0.45, tg: [1.0, 4.5, 6.0], d: 26, az: 75, el: 52, dn: 0, mv: 4 },                     // the turn: up over the hall...
  { t: T.trade + 0.45, ...SC(0.4, 30, 6, -2, 8), mv: 4 },                                             // ...round to the screen: YOU BOUGHT
  { t: T.why - 0.05, ...SC(0.4, 29.5, 5, -2, 8) },
  { t: T.why + 1.3, ...HB(33, 10, 38, 4), mv: 4 },                                                     // "here's why": the whole hall from behind and above
  { t: T.half - 0.2, ...HB(32.5, 9, 38, 4) },
  { t: T.half + 0.6, ...HB(31.5, 6, 37, 4), mv: 1 },                                                   // half the eyes
  { t: T.quarter + 0.5, ...HB(31, 3, 36, 4), mv: 1 },                                                  // a quarter
  { t: T.b6 + 0.1, ...HB(30.8, 2, 36, 4) },
  { t: T.busy - 0.2, tg: [0.0, 3.0, 7.0], d: 28, az: 72, el: 55, dn: -2, mv: 4 },                     // up and round...
  { t: T.busy + 0.8, tg: [-1.0, 2.6, 8.5], d: 22, az: 140, el: 22, dn: 2, mv: 4 },                    // ...everyone's own glow, seen from the front
  { t: T.b7 - 0.2, tg: [-1.2, 2.6, 8.5], d: 21, az: 138, el: 22, dn: 2 },
  { t: T.buy7 + 0.4, tg: [1.0, 4.4, 4.0], d: 25, az: 60, el: 46, dn: 0, mv: 4 },                      // round again to the screen: the dip after you buy
  { t: T.dips + 0.3, ...SC(0.3, 29.5, 8, -2, 9), mv: 4 },
  { t: T.saw + 0.1, ...SC(0.4, 28.8, 9, -2, 9) },
  { t: T.rehook + 0.5, ...SC(0, 29.5, 2, -2, 8), mv: 4 },                                             // ten buys
  { t: T.luck, ...SC(0, 29, 1, -2, 8) },
  { t: T.three9 + 0.2, ...SC(0, 29.2, -2, -2, 8), mv: 1 },                                             // a hundred days
  { t: T.b10 - 0.1, ...SC(0, 28.6, -3, -2, 8) },
  { t: T.not10 + 0.6, ...HB(32, -8, 38, 4), mv: 4 },                                                   // everyone who bought there: -1% over every head
  { t: T.b11 - 0.15, ...HB(31, -10, 38, 4) },
  { t: T.forgot + 0.2, ...SC(-0.2, 29.5, -6, -2, 9), mv: 4 },                                          // golden: 3 in 4 on both sides
  { t: T.b12 - 0.15, ...SC(-0.2, 28.8, -7, -2, 9) },
  { t: T.b12 + 0.75, tg: [4.0, 3.5, 4.5], d: 22, az: 75, el: 50, dn: 0, mv: 4 },                       // sunset: round to the front, down to you
  { t: T.nobody + 1.2, tg: [SEAT[0], SEAT[1] + 1.2, SEAT[2]], d: 9.5, az: 158, el: 14, dn: 4.5, mv: 4 },
  { t: T.never, tg: [SEAT[0], SEAT[1] + 1.2, SEAT[2]], d: 8.6, az: 162, el: 13, dn: 4.5 },
  { t: DUR + 0.4, tg: [SEAT[0] - 0.4, SEAT[1] + 1.3, SEAT[2] + 0.5], d: 12.5, az: 166, el: 15, dn: 5.5, mv: 1 },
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
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 1.2), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, chips, labels, boards)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
{ const st = document.createElement('style'); st.textContent = `
.board.two{width:860px;} .board.two .rw{display:flex;align-items:center;justify-content:space-between;padding:10px 46px 0;}
.board.two .rw span{font:700 30px/1.2 'Figtree',sans-serif;color:#fff;text-align:left;} .board.two .rw b{font:800 64px/1 'JBM',monospace;color:#FFC84A;}
.board.two .rw.k b{color:#FF8A80;}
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
const chip = mk('chip', ''), chipA = mk('chip am', 'the same thing · when you trade');
const youTag = mk('tag am', 'you'), lateTag = mk('tag', '5 minutes late');
const studyEl = mk('board two', '<div class="t">who remembered the shirt</div><div class="rw"><span>the wearers guessed</span><b>1 in 2</b></div><div class="rw k"><span>who really did</span><b>1 in 4</b></div><div class="src">Gilovich, Medvec &amp; Savitsky, JPSP 2000 · via NBC News, Psychology Today</div>');
const studyRows = [...studyEl.querySelectorAll('.rw')], studySrc = studyEl.querySelector('.src');
const rehookChip = mk('chip am', 'every time?');
const oddsEl = mk('strip', '<div class="t">a coin that moves <b>3%</b> a day · no trend</div><div class="f">dips <b>1%</b> under where you bought: <b>3</b> days in <b>4</b></div><div class="src">our sums: 74 days in 100, within a day of buying</div>');
const oddsF = oddsEl.querySelector('.f'), oddsSrc = oddsEl.querySelector('.src');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
  for (const e of [oddsEl]) { const f = e.querySelector('.f'); if (f.scrollWidth > 860) f.style.fontSize = (31 * 860 / f.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'T-shirt: Gilovich, Medvec & Savitsky, JPSP 2000 (wearers guessed about half; about a quarter remembered).\nDips: our sums for a coin that moves 3% a day with no trend, an example. Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.7, 0.01, 0.3), 1);
  const y = youAt(t);
  putW(youTag, proj(y[0], y[1] + (y[5] > 0.5 ? 1.75 : 2.25), y[2]), Math.max(win(t, -1, T.whole + 0.1, 0.01, 0.2), win(t, T.same + 0.4, T.why + 0.6, 0.2, 0.2), win(t, T.buy7 + 0.4, T.rehook + 0.2, 0.25, 0.25), win(t, T.b10 + 0.2, T.everyone10 + 0.2, 0.2, 0.2), win(t, T.nobody + 0.5, DUR + 1, 0.3, 0.1)), 1);
  putW(lateTag, proj(y[0], y[1] + 2.95, y[2]), win(t, -1, T.beat2 + 0.9, 0.01, 0.25), 1);
  put(chipA, W / 2, 472, win(t, T.same - 0.05, T.why - 0.05, 0.2, 0.2), pop(t, T.same - 0.05));
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.whole - 0.05, T.turn - 0.1, 'the whole room?'], [T.busy, T.b7 - 0.15, 'the star of their own day'], [T.everyone10 - 0.1, T.b11 - 0.15, 'everyone who bought there']]) { const oo = win(t, a, b, 0.2, 0.2); if (oo > co) { co = oo; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co * (t > T.maybe1 ? 0 : 1), cp);
  { const oo = win(t, T.guessed, T.b6 + 0.6, 0.22, 0.25); studyRows[0].style.opacity = seg(t, T.half - 0.05, T.half + 0.25).toFixed(2); studyRows[1].style.opacity = seg(t, T.quarter - 0.05, T.quarter + 0.25).toFixed(2); studySrc.style.opacity = seg(t, T.quarter, T.quarter + 0.3).toFixed(2); put(studyEl, W / 2, 1340, oo, pop(t, T.guessed)); }
  put(rehookChip, W / 2, 412, win(t, T.every - 0.05, T.b9 + 0.2, 0.18, 0.2), pop(t, T.every - 0.05));
  { const oo = win(t, T.three9 - 0.1, T.b10 + 0.4, 0.22, 0.25); oddsF.style.opacity = seg(t, T.four9, T.four9 + 0.3).toFixed(2); oddsSrc.style.opacity = seg(t, T.pct, T.pct + 0.3).toFixed(2); put(oddsEl, W / 2, 1360, oo, pop(t, T.three9 - 0.1)); }
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 940, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), glow = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI * (1 - 0.18 * win(t, T.busy - 0.2, T.b7 + 0.2, 0.4, 0.4));
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI * (1 - 0.25 * win(t, T.busy - 0.2, T.b7 + 0.2, 0.4, 0.4));
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  setCamera(t);
  drawScreen(t);
  // you
  const y = youAt(t);
  youG.position.set(y[0], y[1] + Math.abs(Math.sin(t * 8)) * 0.06 * y[4], y[2]); youG.rotation.y = y[3];
  youBody.scale.set(1, 1 - 0.24 * y[5], 1); youBody.position.y = 0.42 * y[5];
  youBody.rotation.z = y[4] * 0.06 * Math.sin(t * 8);
  YOU_MAT.emissiveIntensity = 0.12 + 0.45 * glow + 0.25 * spotOn(t);
  youRing.position.set(y[0], (y[5] > 0.5 ? SEAT[1] : y[1]) + 0.04, y[2]); youRing.scale.setScalar(1.1 + 0.07 * Math.sin(t * 5));
  youLight.position.set(y[0], y[1] + 3.2, y[2] + 1.2); youLight.intensity = 9 * glow + 14 * spotOn(t);
  // the spotlight: narrow on you, then wide over the whole room
  const so = spotOn(t), wo = wideOn(t);
  if (wo > so) { beam.position.set(0, 0.6 + BEAMH * 1.6 / 2, 7.5); beam.scale.set(9 * (0.5 + 0.5 * wo), 1.6, 9 * (0.5 + 0.5 * wo)); beamM.opacity = 0.5 * wo; pool.position.set(0, 2.2, 8.0); pool.scale.setScalar(7.5); poolM.opacity = 0.55 * wo; }
  else { beam.position.set(y[0], y[1] + BEAMH / 2, y[2]); beam.scale.set(1, 1, 1); beamM.opacity = 0.75 * so; pool.position.set(y[0], (y[5] > 0.5 ? SEAT[1] : y[1]) + 0.05, y[2]); pool.scale.setScalar(1); poolM.opacity = 0.85 * so; }
  // the students and the billboards over their heads
  updateStudents(t, y);
  // the lecturer: points at the slide; turns to look when you walk in
  const lookL = win(t, T.beat2 - 0.1, T.turn + 0.2, 0.3, 0.5);
  LEC.position.set(-6.2 + 0.7 * Math.sin(t * 0.6), 0.5, 1.5); LEC.rotation.y = lerp(-Math.PI / 2 + 0.9 + 0.2 * Math.sin(t * 0.6), -0.35, lookL);
  LEC.userData.arm.rotation.z = 0.2 + 1.2 * (1 - lookL) * (0.6 + 0.4 * Math.sin(t * 1.1));
  scrM.color.setScalar(1 - 0.18 * glow);
  dome.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(60, Math.max(16, camD * 0.85));
  sun.target.position.set(0, 2, 6.5); sun.position.set(sd[0] * 160, sd[1] * 160 + 2, 6.5 + sd[2] * 160);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    if (Math.abs(c.x) < XW && c.z > ZF && c.z < ZB) {
      let fl = c.z < 2.4 ? 0.5 : c.z < 3.95 ? 0 : rowY(Math.max(0, Math.min(NROW - 1, Math.round((c.z - 4.6) / 1.3))));
      if (c.y < fl + 2.2) hit = 'tiers';
      if (Math.abs(c.x) < SCRW / 2 + 0.6 && c.z < ZF + 0.6 && Math.abs(c.y - SCRY) < SCRH / 2 + 0.6) hit = 'screen';
    }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', eyes: STU.map(p => r3(T.beat2 + 0.15 + p.rank * 0.9)).sort((a, b) => a - b).filter((_, i) => i % 12 === 0),
  ten: TEN.map((d, i) => [r3(T.rehook + i * 0.16), d]), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '900 96px Figtree', '900 74px Figtree', '900 84px Figtree', '900 46px Figtree', '900 40px Figtree', '900 34px Figtree', '900 32px Figtree', '800 30px JBM', '900 46px JBM', '900 76px JBM', '800 64px JBM', '800 118px JBM', '700 22px Inter', '800 38px Inter', '800 36px Inter', '800 34px Inter', '800 32px Inter', '700 34px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '800 36px JBM'].map(f => document.fonts.load(f)))).then(() => { drawDip(DIPC.g, 256, 120); DIPC.tx.needsUpdate = true; fitHook(); renderAt(0); window.__ready = true; });
