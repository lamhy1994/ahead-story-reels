// The Last Race (episode 113, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a racecourse on the last afternoon of the year (the world of episode 79, The Long Shot). The home straight
// runs along x (the horses go toward -x, the finish post at x = 0 on the stand-side rail), a grandstand full of people behind it, a big screen
// under its roof, a lawn with people at the rail. You (amber, a ring at your feet) stand at the rail holding a ticket on the outsider (7, magenta).
// Frame 0: the field canters past you to the start of the last race; the screen says LAST RACE. 1.5 s: the outsider's odds tumble as the crowd's
// money floods onto it, tickets fly from the stand into the screen; you raise your ticket. The turn: the odds board flips to a price chart, 31 Dec.
// The reason: race after race lights up on the screen; 65 of 100 dots turn magenta in the last race, 50 when two more are to come. The rehook: the
// stand raises its long-shot tickets, the ones up on the day as well as the ones down. "Finale": fireworks over the roof in daylight. Tonight:
// the screen is a calendar on 31 Dec, then March (skip) against 31 Dec (looks right). No last race: the camera looks down the straight that
// runs on to the horizon while the screen's clock rolls past midnight and the chart keeps going. Night falls: fireworks over the course, you at the rail.
import * as THREE from 'three';
import { SKIN, rng, GB, person, armsUp, crowdGeos, horse, finishPost, runningRail } from './kit.js';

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
const OPEN = Object.assign({ words: 'scene', text: 'word', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
// text: word (21 Dec 2026) -> one giant word (WORD in script.py) holds the band y 215-420 from frame 0 until the first sentence ends (T.wordOut),
// then lifts away; SH eases from 160 to 0 with it, so the captions and top labels slide back up.
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, WRD = OPEN.text === 'word' ? (TIM.word || null) : null;
const SH0 = (BAN || BRD || WRD) ? 160 : 0; let SH = SH0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  race1: wt(1, 'race') - 0.06, day1: wt(1, 'day') - 0.06, you1: wt(1, 'you') - 0.06, bet1: wt(1, 'bet') - 0.06, outsider: wt(1, 'outsider') - 0.06,
  turn: S(2) - 0.05, tonight2: wt(2, 'Tonight') - 0.06, trade2: wt(2, 'trade') - 0.06,
  why: S(3) - 0.05, why3: wt(3, 'why') - 0.06,
  b4: S(4) - 0.05, experiment: wt(4, 'experiment') - 0.06, people4: wt(4, 'people') - 0.06, money4: wt(4, 'money') - 0.06, raceA: wt(4, 'race', 0) - 0.06, raceB: wt(4, 'race', 1) - 0.06,
  b5: S(5) - 0.05, eight5: wt(5, 'eight') - 0.06, last5: wt(5, 'last') - 0.06, n65: wt(5, '65') - 0.06, n100: wt(5, '100') - 0.06, long5: wt(5, 'long') - 0.06,
  b6: S(6) - 0.05, two6: wt(6, 'two') - 0.06, half6: wt(6, 'half') - 0.06,
  rehook: S(7) - 0.05, losers: wt(7, 'losers') - 0.06, winners: wt(7, 'winners') - 0.06, too7: wt(7, 'too') - 0.06,
  b8: S(8) - 0.05, last8: wt(8, 'last') - 0.06, finale: wt(8, 'finale') - 0.06,
  b9: S(9) - 0.05, last9: wt(9, 'last') - 0.06, trading9: wt(9, 'trading') - 0.06, year9: wt(9, 'year') - 0.06,
  b10: S(10) - 0.05, wild: wt(10, 'wild') - 0.06, skip: wt(10, 'skip') - 0.06, march: wt(10, 'March') - 0.06, right10: wt(10, 'right') - 0.06,
  b11: S(11) - 0.05, crypto: wt(11, 'crypto') - 0.06, no11: wt(11, 'no') - 0.06, trades11: wt(11, 'trades') - 0.06, n365: wt(11, '365') - 0.06, days11: wt(11, 'days') - 0.06,
  b12: S(12) - 0.05, half12: wt(12, 'half') - 0.06, pass12: wt(12, 'pass') - 0.06,
  b13: S(13) - 0.05, two13: wt(13, 'two') - 0.06, pass13: wt(13, 'pass') - 0.06, trade13: wt(13, 'trade') - 0.06,
  b14: S(14) - 0.05, maybe1: wt(14, 'Maybe', 0) - 0.1, better: wt(14, 'better') - 0.06, maybe2: wt(14, 'Maybe', 1) - 0.06, last14: wt(14, 'last') - 0.06,
  end: E(14),                                                                     // the last word ends here; the rest is the hold on the last card
};
T.beat2 = 1.5;                                  // the outsider's odds tumble as the stand's money floods in; tickets fly into the screen
T.use = T.end + 0.3;
if (TIM.lesson && TIM.lesson.point) T.point = T.use + 1.0;                       // the pointer card: the amber foot of the last card opens 1 s after the check line
T.wordOut = E(1) + 0.1;                                                           // text: word -> the giant word lifts away when the first sentence ends
T.mid = T.trades11 - 0.1;                                                         // the screen's clock rolls past midnight (and the course's fireworks go up)
const shAt = t => WRD ? SH0 * (1 - eio(seg(t, T.wordOut, T.wordOut + 0.45))) : SH0;
// fireworks: three in daylight on "finale", two at midnight, then the night show under the last line and the last card
const FWT = [T.finale - 0.05, T.finale + 0.3, T.finale + 0.62, T.mid + 0.05, T.mid + 0.45, T.b14 - 0.6, T.b14 + 0.35, T.maybe2 - 0.2, T.maybe2 + 0.45, T.end + 0.1, T.end + 0.85, T.use + 1.3, T.point ? T.point + 0.7 : T.use + 1.9, DUR - 1.0];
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
  LATE: P(0x2F86D6, 0x8CC4EC, 0xF7E6C4, 0xEEE2C8, 0xFFEBCB, 3.2, 0xD4E8FF, 0xCFA878, 1.8, 0, 34, 34, 0xFFF4D8, 40),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 2.9, 0xE8D2B0, 0xC08A55, 1.6, 0.15, 40, 20, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9A58, 2.3, 0xA98AC0, 0x8A5A44, 1.45, 0.6, 46, 8, 0xFFB060, 56),
  DUSK: P(0x161C4E, 0x4E3C86, 0xD07A72, 0x7A6488, 0xFF9C78, 1.1, 0x8C94CC, 0x5A4A58, 1.35, 0.9, 48, 2, 0xFF9A70, 52),
  NIGHT: P(0x070B26, 0x162252, 0x3C3466, 0x262A4E, 0xA8B8FF, 0.55, 0x7C88C8, 0x3C3650, 1.2, 1.0, 50, -6, 0xC8D4FF, 30),
};
// the last afternoon of the year: bright through the race and the numbers, golden on "tonight", sunset as the year runs out, night at midnight
const SKY = [[0, 'LATE'], [T.b9 - 0.4, 'LATE'], [T.b9 + 1.8, 'GOLDEN'], [T.b10 + 1.2, 'GOLDEN'], [T.b11 + 0.6, 'SUNSET'], [T.mid - 0.2, 'SUNSET'], [T.mid + 1.6, 'DUSK'], [T.b14 - 0.8, 'DUSK'], [T.b14 + 1.6, 'NIGHT'], [DUR + 1, 'NIGHT']];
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
const GLOWTX = radial('rgba(255,255,255,1)', 'rgba(255,255,255,0)');
// stars for the night
const STARS = (() => { const r = rng(11301), n = 420, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = r() * 6.283, e = 0.08 + r() * 1.3; pos[i * 3] = Math.cos(a) * Math.cos(e) * 1700; pos[i * 3 + 1] = Math.sin(e) * 1700; pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * 1700; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const m = new THREE.PointsMaterial({ color: 0xffffff, size: 3.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false, toneMapped: false }); const p = new THREE.Points(g, m); p.renderOrder = -9; scene.add(p); return p; })();
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return { cv, g: cv.getContext('2d'), tx }; }
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const ctext = (g, s, x, y, font, col, al = 'center') => { g.font = font; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };

// ───────────────────────── the racecourse (the camera mostly looks toward -z at the stand; +x is to the right of the frame)
// the track: z -6.4 (outer rail, stand side) to +6.4 (inner rail); the lawn z -6.4..-13; the stand rises from z = -13 toward -z
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x5E9E48 })); floor.receiveShadow = true; scene.add(floor);
const ZR = -6.4, ZI = 6.4, ZS = -13.0;
{
  const w = new GB();
  w.box(1200, 0.03, ZI - ZR, 0xC99A6A, 0, 0.015, 0);                                                           // the dirt track: it runs on far past the post
  for (let k = 0; k < 6; k++) w.box(1200, 0.034, 0.18, 0xB8885A, 0, 0.017, ZR + 1.6 + k * 2.1);                // harrow lines
  w.box(0.25, 0.04, ZI - ZR, 0xF8F6F0, 0, 0.022, 0);                                                              // the finish line
  for (let k = -16; k < 16; k++) w.box(12, 0.012, ZS - ZR - 0.2, k % 2 ? 0x6FB257 : 0x63A64D, k * 12 + 6, 0.006, (ZR + ZS) / 2);   // mown lawn
  w.box(420, 0.02, 1.2, 0xD8D0BE, 0, 0.01, ZS + 0.7);                                                             // a path along the stand
  for (let k = -40; k < 10; k++) w.box(14, 0.012, 30, k % 2 ? 0x6AAE52 : 0x5EA248, k * 14 + 7, 0.006, ZI + 15.5);   // the infield
  runningRail(1200, w, ZR - 0.05); runningRail(1200, w, ZI + 0.05);
  for (let i = 0; i < 9; i++) { const x = -40 + i * 10; w.box(5.5, 0.25, 1.4, 0x4C8A3E, x, 0.13, ZI + 4.5); for (let j = 0; j < 6; j++) w.ball(0.28, 0, [0xE8508A, 0xF7D24A, 0xF6F3EA, 0xD9602C][(i + j) % 4], x - 2.2 + j * 0.88, 0.42, ZI + 4.5); }
  const m = w.mesh(); m.castShadow = false; scene.add(m);
  const pond = new THREE.Mesh(new THREE.CircleGeometry(9, 28).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x7FC4E0 })); pond.scale.set(2.2, 1, 1); pond.position.set(10, 0.02, ZI + 24); scene.add(pond);
}
const post = finishPost(4.4); post.position.set(0, 0, ZR - 0.3); scene.add(post);
// distance posts along the straight beyond the finish: furlong markers every 40 m, all the way to the horizon
{ const b = new GB(); for (let k = 1; k < 20; k++) { const x = -k * 40; b.box(0.18, 1.6, 0.18, 0xF6F3EA, x, 0.8, ZR - 0.4); b.box(0.5, 0.5, 0.06, k % 2 ? 0xC8302C : 0xF6F3EA, x, 1.75, ZR - 0.4); } const m = b.mesh(); m.castShadow = false; scene.add(m); }
// the grandstand: 18 tiers rising away from the track; a roof on columns; a big screen hanging under the roof's front edge
const NTIER = 18, TD = 1.0, TH = 0.55, TY0 = 1.3, XST = 58;
const tierY = k => TY0 + TH * k, tierZ = k => ZS - TD * k - 0.5;
const RY = 17.2, RZ0 = ZS - 1.6, RZ1 = tierZ(NTIER - 1) - 1.2;
{
  const w = new GB();
  for (let k = 0; k < NTIER; k++) w.box(2 * XST, tierY(k), TD, k % 2 ? 0xB8B2A4 : 0xC4BEB0, 0, tierY(k) / 2, tierZ(k));
  w.box(2 * XST, TY0 + 0.25, 0.3, 0xE8E2D4, 0, (TY0 + 0.25) / 2, ZS + 0.15);                                      // the front wall
  for (const x of [-30, -10, 10, 30]) for (let k = 0; k < NTIER; k++) w.box(1.0, tierY(k) + 0.04, TD, 0x9E988A, x, (tierY(k) + 0.04) / 2, tierZ(k));   // aisles
  w.box(2 * XST + 4, 0.5, RZ0 - RZ1, 0x2F6E5A, 0, RY, (RZ0 + RZ1) / 2);                                           // a green roof
  w.box(2 * XST + 4, 1.0, 0.4, 0xF2EEE2, 0, RY - 0.5, RZ0);                                                       // its white fascia
  for (let x = -XST; x <= XST; x += 14.5) w.box(0.5, RY, 0.5, 0xE9E4D8, x, RY / 2, RZ1 + 0.5);                  // columns at the back
  for (let x = -XST + 7; x < XST; x += 14.5) { w.cone(1.2, 1.4, 4, 0x2F6E5A, x, RY + 0.9, (RZ0 + RZ1) / 2, 0, Math.PI / 4, 0); w.box(0.06, 2.0, 0.06, 0xF2EEE2, x, RY + 2.3, (RZ0 + RZ1) / 2); }   // little spires
  w.box(2 * XST, RY - 0.2, 0.4, 0xD8D2C4, 0, (RY - 0.2) / 2, RZ1);                                                // the back wall
  scene.add(w.mesh());
  const pen = new GB(); for (let i = 0, x = -XST + 7; x < XST; x += 14.5, i++) pen.box(0.04, 0.5, 0.9, [0xE0459B, 0xF7D24A, 0x2F6FD8, 0xF6F3EA, 0x2FA36A, 0xD9602C, 0xE0459B, 0xF7D24A][i % 8], x, RY + 3.0, (RZ0 + RZ1) / 2 + 0.45);
  const pm = pen.mesh(); pm.castShadow = false; scene.add(pm);
}
// lamps under the roof's front edge: dark by day, warm at dusk and night
const LAMP_M = new THREE.MeshBasicMaterial({ color: 0x5A5A58, toneMapped: false });
{ const g = new THREE.Group(); for (let x = -XST + 3; x < XST; x += 6) { const m = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.22, 0.5), LAMP_M); m.position.set(x, RY - 1.15, RZ0 + 0.1); g.add(m); } scene.add(g); }
const standLight = new THREE.PointLight(0xFFD9A0, 0, 60, 1.2); standLight.position.set(0, RY - 2.5, ZS + 3); scene.add(standLight);
// distant trees behind the infield and beyond the stand ends
{ const b = new GB(); const r = rng(7901); for (let i = 0; i < 46; i++) { const x = -160 + i * 7 + (r() - 0.5) * 4, z = ZI + 46 + r() * 16, h = 6 + r() * 5; b.cyl(0.3, 0.4, h * 0.4, 6, 0x6B4A2E, x, h * 0.2, z); b.ball(h * 0.32, 1, [0x3F8F57, 0x4C9A62, 0x357F4C][i % 3], x, h * 0.62, z); }
  for (let i = 0; i < 20; i++) { const s = i < 10 ? -1 : 1, x = s * (XST + 8 + (i % 10) * 6), z = ZS - 4 - r() * 20, h = 7 + r() * 5; b.cyl(0.3, 0.4, h * 0.4, 6, 0x6B4A2E, x, h * 0.2, z); b.ball(h * 0.32, 1, [0x3F8F57, 0x4C9A62, 0x357F4C][i % 3], x, h * 0.62, z); }
  for (let i = 0; i < 40; i++) { const x = -110 - i * 9 - r() * 4, z = (i % 2 ? ZS - 6 - r() * 10 : ZI + 12 + r() * 10), h = 6 + r() * 5; b.cyl(0.3, 0.4, h * 0.4, 6, 0x6B4A2E, x, h * 0.2, z); b.ball(h * 0.32, 1, [0x3F8F57, 0x4C9A62, 0x357F4C][i % 3], x, h * 0.62, z); }
  const m = b.mesh(); m.castShadow = false; scene.add(m); }

// the big screen (a canvas) under the roof's front edge, over the finish line
const SCRW = 13, SCRH = 7.43, SCRY = 12.5, SCRZ = ZS - 1.4, SCRX = 0;
{ const fr = new GB(); fr.box(SCRW + 0.6, SCRH + 0.6, 0.5, 0x23262E, SCRX, SCRY, SCRZ - 0.3); fr.box(0.4, RY - SCRY - SCRH / 2, 0.4, 0x4A4E58, SCRX - SCRW / 3, (RY + SCRY + SCRH / 2) / 2, SCRZ - 0.4); fr.box(0.4, RY - SCRY - SCRH / 2, 0.4, 0x4A4E58, SCRX + SCRW / 3, (RY + SCRY + SCRH / 2) / 2, SCRZ - 0.4); scene.add(fr.mesh()); }
const SCR = canvasTex(1024, 585);
const scrM = new THREE.MeshBasicMaterial({ map: SCR.tx, toneMapped: false, fog: false });
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCRW, SCRH), scrM); screen.position.set(SCRX, SCRY, SCRZ + 0.02); scene.add(screen);

// ───────────────────────── the crowd in the stand: one figure a seat; they raise their tickets as the money floods onto the outsider, and again on the rehook
const CG = crowdGeos();
const SEATS = [];
{ const cr = rng(7902); for (let k = 0; k < NTIER; k++) for (let x = -XST + 0.6; x <= XST - 0.6; x += 0.92) {
    if ([-30, -10, 10, 30].some(a => Math.abs(x - a) < 0.8)) continue;
    if (cr() < 0.07) continue;
    SEATS.push({ x: x + (cr() - 0.5) * 0.18, y: tierY(k), z: tierZ(k) + 0.1, k, ph: cr() * 6.28, top: [0xE0459B, 0xF6EFE2, 0x2F6FD8, 0x5E8FA8, 0xC8302C, 0x2FA36A, 0x7A4FA0, 0x23262E, 0xB8383B, 0x4C9A62, 0x2FA39A][Math.floor(cr() * 11)], skin: SKIN[Math.floor(cr() * SKIN.length)], hair: [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6][Math.floor(cr() * 5)], s: 0.86 + cr() * 0.12 }); } }
const NC = SEATS.length;
const crowdB = new THREE.InstancedMesh(CG.body, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
const crowdH = new THREE.InstancedMesh(CG.head, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
const crowdR = new THREE.InstancedMesh(CG.hair, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
{ const c = new THREE.Color(); SEATS.forEach((p, i) => { crowdB.setColorAt(i, c.set(p.top)); crowdH.setColorAt(i, c.set(p.skin)); crowdR.setColorAt(i, c.set(p.hair)); }); }
for (const m of [crowdB, crowdH, crowdR]) { m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false; scene.add(m); }
const TKG = new THREE.BoxGeometry(0.08, 0.92, 0.62);
const crowdT = new THREE.InstancedMesh(TKG, new THREE.MeshLambertMaterial({ color: 0xF04AA8, emissive: 0x8A1050, emissiveIntensity: 0.35 }), NC); crowdT.frustumCulled = false; crowdT.castShadow = false; scene.add(crowdT);
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _p4 = new THREE.Vector3(), _s4 = new THREE.Vector3(), _e4 = new THREE.Euler();
// the two marked fans of the rehook: one up on the day (green tag), one down (red tag); both raise a long-shot ticket
const FAN_W = SEATS.findIndex(p => p.k === 3 && p.x > 4.2), FAN_L = SEATS.findIndex(p => p.k === 3 && p.x > -5.6);
const ticketsUp = t => Math.max(win(t, T.beat2 - 0.12, T.turn + 0.2, 0.22, 0.5), win(t, T.rehook + 0.1, T.b8 + 0.4, 0.3, 0.5));
function updateCrowd(t) {
  const tu = ticketsUp(t), fin = win(t, T.finale - 0.1, T.b9 + 0.2, 0.2, 0.5), mid = win(t, T.mid, T.mid + 2.2, 0.15, 0.6), night = win(t, T.b14 - 0.6, DUR + 1, 0.3, 0.1);
  for (let i = 0; i < NC; i++) {
    const p = SEATS[i], cheer = Math.max(0.55 * fin, 0.7 * mid, 0.35 * night), up = Math.max(0, Math.sin(t * 7 + p.ph)) * (0.04 + 0.26 * cheer) + 0.05 * tu * Math.max(0, Math.sin(t * 5 + p.ph * 2));
    const sy = p.s * (1 + up * 0.5);
    _p4.set(p.x, p.y + up, p.z); _s4.set(p.s, sy, p.s); _q4.identity(); _m4.compose(_p4, _q4, _s4); crowdB.setMatrixAt(i, _m4);
    _p4.set(p.x, p.y + up + 1.43 * sy, p.z); _s4.set(p.s, p.s, p.s); _m4.compose(_p4, _q4, _s4); crowdH.setMatrixAt(i, _m4); crowdR.setMatrixAt(i, _m4);
    const ti = (i === FAN_W || i === FAN_L) ? Math.max(tu, win(t, T.losers - 0.2, T.b8 + 0.4, 0.2, 0.4)) : (i * 7) % 10 < 7 ? tu * c01((tu - (i % 13) * 0.02) / 0.6) : 0;
    _p4.set(p.x + 0.12, p.y + up + 2.15 * p.s + 0.3 * ti, p.z + 0.05); _e4.set(0, 0, 0.2 * Math.sin(t * 6 + p.ph)); _q4.setFromEuler(_e4); _s4.setScalar(Math.max(0.001, ti * p.s * ((i === FAN_W || i === FAN_L) ? 1.5 : 1))); _m4.compose(_p4, _q4, _s4); crowdT.setMatrixAt(i, _m4);
  }
  for (const m of [crowdB, crowdH, crowdR, crowdT]) m.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── the horses: seven canter past you to the start of the last race; the outsider (7, magenta) on the near side
const HD = [
  { n: 1, x0: 2.6, z: -2.6, coat: 0x6B3A22, silks: 0x2F6FD8, sleeve: 0xF6F3EA, cap: 0x2F6FD8, cloth: 0xC8302C },
  { n: 2, x0: 4.0, z: -4.4, coat: 0x4A2E1E, silks: 0xE8C23A, sleeve: 0x23315E, cap: 0xE8C23A, cloth: 0xF6F3EA },
  { n: 3, x0: -1.0, z: -0.6, coat: 0xA0522D, silks: 0x2FA36A, sleeve: 0xF6F3EA, cap: 0x2FA36A, cloth: 0x2F6FD8 },
  { n: 4, x0: 17.6, z: -3.2, coat: 0xB8B4AC, silks: 0xD9602C, sleeve: 0xD9602C, cap: 0x23262E, cloth: 0xF2D24A },
  { n: 5, x0: -4.0, z: 0.9, coat: 0x2A2420, silks: 0xF6F3EA, sleeve: 0xC8302C, cap: 0xC8302C, cloth: 0x2FA36A },
  { n: 6, x0: 21.2, z: -1.4, coat: 0x7A4A2A, silks: 0x7A4FA0, sleeve: 0xF6F3EA, cap: 0x7A4FA0, cloth: 0x23262E },
  { n: 7, x0: 13.6, z: -4.9, coat: 0x8A5A34, silks: 0xE0459B, sleeve: 0xF6F3EA, cap: 0xE0459B, cloth: 0xF28C28, ls: true },   // the outsider: right in front of you
];
const HORSES = HD.map(d => { const g = horse({ coat: d.coat, silks: d.silks, sleeve: d.sleeve, cap: d.cap, cloth: d.cloth, skin: SKIN[(d.n * 3) % SKIN.length] }); g.rotation.y = Math.PI; scene.add(g); return Object.assign({ g }, d); });
const LSH = HORSES[6];
const CANTER = 3.4;                                                                  // metres a second: a canter down to the start
const horseX = (h, t) => h.x0 - CANTER * t - (h.ls ? 0.6 * Math.sin(0.9 * t) : 0.3 * Math.sin(1.1 * t + h.n));
function updateHorses(t) {
  for (const h of HORSES) {
    const x = horseX(h, t); h.g.visible = t < T.why + 0.2 && x > -70;
    if (!h.g.visible) continue;
    const ph = 2 * Math.PI * (CANTER * t) / 2.6 + h.n * 1.7, gal = 0.55;
    h.g.position.set(x, 0.08 * gal * Math.abs(Math.sin(ph)), h.z + 0.2 * Math.sin(t * 0.7 + h.n));
    h.g.userData.body.rotation.z = 0.05 * gal * Math.sin(ph + 0.6);
    for (const l of h.g.userData.legs) l.rotation.z = 0.5 * gal * Math.sin(ph + l.userData.ph);
  }
}

// ───────────────────────── people at the rail: you (amber) and eleven more
const HAIRS = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0x8A3A22];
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
const YOU0 = [7.6, -7.45];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const youG = figure({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16 }); youG.userData.body.material = YOU_MAT;
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.66, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false })); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFE2B0, 0, 10, 1.4); scene.add(youLight);
const RAILP = [[-11.2, -7.6], [-8.6, -8.3], [-6.0, -7.5], [-3.4, -8.0], [-1.3, -7.4], [2.0, -7.7], [4.4, -8.4], [10.2, -7.6], [12.6, -8.2], [15.2, -7.5], [17.9, -8.1]];
const RCOL = [0x2F6FD8, 0xC8302C, 0xF6EFE2, 0x2FA36A, 0x7A4FA0, 0x3B4A9A, 0x2FA39A, 0x5E8FA8, 0xB8383B, 0x23262E, 0x4C9A62];
const RAIL = RAILP.map(([x, z], i) => ({ x, z, g: figure({ robe: RCOL[i], skin: SKIN[(i * 2 + 1) % SKIN.length], short: i % 3 ? HAIRS[i % HAIRS.length] : undefined, hair: i % 3 ? undefined : HAIRS[(i + 2) % HAIRS.length] }), ph: i * 1.37 }));
// your ticket (white with a magenta band)
const ticket = (() => { const b = new GB(); b.box(0.03, 0.42, 0.28, 0xFBF8EE, 0, 0, 0); b.box(0.035, 0.11, 0.282, 0xE0459B, 0, 0.12, 0); const m = b.mesh(); m.castShadow = false; scene.add(m); return m; })();

// ───────────────────────── tickets flying from the stand into the screen as the money floods onto the outsider (beat 2)
const NFL = 80, flR = rng(7904);
const FL = Array.from({ length: NFL }, () => ({ x: -26 + flR() * 52, y: 2 + flR() * 8, z: -14 - flR() * 12, d: flR() * 1.1, tx: (flR() - 0.5) * 9, ty: (flR() - 0.5) * 5, mag: flR() < 0.75 }));
const flMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.36, 0.24), new THREE.MeshLambertMaterial({ color: 0xFFFFFF }), NFL); flMesh.frustumCulled = false; flMesh.castShadow = false; scene.add(flMesh);
{ const c = new THREE.Color(); FL.forEach((p, i) => flMesh.setColorAt(i, c.set(p.mag ? 0xF04AA8 : 0xFBF8EE))); }
function updateFly(t) {
  for (let i = 0; i < NFL; i++) {
    const p = FL[i], u = seg(t, T.beat2 - 0.05 + p.d * 0.6, T.beat2 - 0.05 + p.d * 0.6 + 1.2);
    if (u <= 0 || u >= 1) { _s4.setScalar(0.001); _p4.set(0, -5, 0); }
    else { const e = eio(u), tx = SCRX + p.tx, ty = SCRY + p.ty, tz = SCRZ + 0.3; _p4.set(lerp(p.x, tx, e), lerp(p.y, ty, e) + 4 * Math.sin(Math.PI * u), lerp(p.z, tz, e) + 6 * Math.sin(Math.PI * u)); _s4.setScalar(1 - 0.6 * seg(u, 0.75, 1)); }
    _e4.set(u * 9 + i, u * 4, u * 6); _q4.setFromEuler(_e4); _m4.compose(_p4, _q4, _s4); flMesh.setMatrixAt(i, _m4);
  }
  flMesh.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── fireworks: bursts of glowing sparks over the stand and the course
const FWN = 110, FWC = [[1.0, 0.72, 0.18], [1.0, 0.3, 0.68], [1.0, 0.95, 0.85], [0.35, 1.0, 0.6], [0.5, 0.7, 1.0]];
const FWDAY = [[1.0, 0.62, 0.0], [0.94, 0.16, 0.6], [0.2, 0.5, 1.0], [0.1, 0.75, 0.38], [0.6, 0.2, 0.9]];
const FWB = FWT.map((t0, k) => { const r = rng(11310 + k), night = t0 > T.b12, midN = Math.abs(t0 - T.mid) < 1;
  const c = midN ? [-112 - r() * 30, 22 + r() * 6, -8 + r() * 16] : night ? [-30 + r() * 70, 22 + r() * 8, ZS - 6 - r() * 8] : [-24 + r() * 48, 25 + r() * 4, ZS - 8];
  const n = night, col = (n ? FWC : FWDAY)[k % 5], col2 = (n ? FWC : FWDAY)[(k + 2) % 5], R = midN ? 13 + r() * 4 : 8 + r() * 4;
  const dirs = Array.from({ length: FWN }, () => { const u = r() * 2 - 1, a = r() * 6.283, s = Math.sqrt(1 - u * u); return [s * Math.cos(a), u, s * Math.sin(a), 0.75 + r() * 0.3]; });
  const pos = new Float32Array((FWN + 1) * 3), cl = new Float32Array((FWN + 1) * 3), g = new THREE.BufferGeometry();
  dirs.forEach((d, i) => { const cc = d[3] > 0.9 ? col2 : col; cl.set(cc, (i + 1) * 3); }); cl.set([1, 0.9, 0.7], 0);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cl, 3));
  const m = new THREE.PointsMaterial({ size: midN ? 3.6 : n ? 2.8 : 2.6, map: GLOWTX, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: n ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false, toneMapped: false });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.visible = false; scene.add(pts);
  return { t0, c, R, dirs, pos, g, m, pts }; });
function updateFireworks(t) {
  for (const b of FWB) {
    const u = t - b.t0, on = u > -0.55 && u < 2.0; b.pts.visible = on; if (!on) continue;   // a rocket rises for 0.55 s, then bursts
    const p = b.pos; p[0] = b.c[0]; p[1] = u <= 0 ? lerp(b.c[1] - 20, b.c[1], eo(seg(u, -0.55, 0))) : -60; p[2] = b.c[2];
    b.dirs.forEach((d, i) => { const k = (i + 1) * 3; if (u <= 0) { p[k + 1] = -60; return; } const r = b.R * d[3] * (1 - Math.exp(-u * 3.2)); p[k] = b.c[0] + d[0] * r; p[k + 1] = b.c[1] + d[1] * r - 1.6 * u * u; p[k + 2] = b.c[2] + d[2] * r; });
    b.g.attributes.position.needsUpdate = true; b.m.opacity = u <= 0 ? 0.9 : 1 - seg(u, 0.9, 2.0);
  }
}

// ───────────────────────── the big screen
const GREEN = '#2FD27F', RED = '#FF5A4E', AMB = '#FFC84A', MAG = '#F04AA8', BLUE = '#3B7FF0';
const NAMES = ['MORNING STAR', 'BIG RED', 'GREEN LANE', 'TANGO', 'SNOWFALL', 'VELVET', 'OUTSIDER'];
const ODDS0 = ['2-1', '3-1', '4-1', '6-1', '8-1', '12-1'], OCOL = [BLUE, '#E8C23A', '#2FA36A', '#D9602C', '#F6F3EA', '#9A6FD0', MAG];
const CH = []; { const r = rng(7905); let p = 300; for (let i = 0; i < 30; i++) { p += (r() - 0.5) * 22; p = Math.max(255, Math.min(345, p)); CH.push(p); } }
function candles(g, x0, y0, w, h, n, lo, hi, hl = -1) {
  const cw = w / (CH.length + 1), sy = v => y0 + h - (v - lo) / (hi - lo) * h;
  for (let i = 1; i < Math.min(n, CH.length); i++) { const o = CH[i - 1], c = CH[i], up = c >= o, x = x0 + i * cw;
    g.fillStyle = i === hl ? MAG : up ? GREEN : RED; g.fillRect(x - 2, sy(Math.max(o, c) + 8), 4, sy(Math.min(o, c) - 8) - sy(Math.max(o, c) + 8)); g.fillRect(x - cw * 0.32, sy(Math.max(o, c)), cw * 0.64, Math.max(4, sy(Math.min(o, c)) - sy(Math.max(o, c)))); }
  return { cw, sy };
}
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));
function dots(g, x0, y0, n, lit, cell, col = MAG) {                                      // 100 dots, 10 x 10; the first `lit` are magenta (the long shot)
  for (let i = 0; i < 100; i++) { const cx = x0 + (i % 10) * cell, cy = y0 + Math.floor(i / 10) * cell; g.beginPath(); g.arc(cx, cy, cell * 0.36, 0, 6.283); g.fillStyle = i < lit ? col : 'rgba(255,255,255,0.18)'; g.fill(); }
}
function card(g, x, y, w, h, top, big, bc, mark, mc, a = 1) {
  g.globalAlpha = a; g.fillStyle = 'rgba(255,255,255,0.06)'; rr(g, x, y, w, h, 26); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 3; g.stroke();
  ctext(g, top, x + w / 2, y + 52, '800 38px Inter', 'rgba(255,255,255,0.85)'); g.fillStyle = MAG; rr(g, x + w / 2 - 120, y + 100, 240, 120, 18); g.fill(); ctext(g, big, x + w / 2, y + 162, '900 72px JBM', '#FFFFFF');
  if (mark) ctext(g, mark, x + w / 2, y + h - 62, '900 56px Figtree', mc); g.globalAlpha = 1;
}
function drawScreen(t) {
  const g = SCR.g, w = 1024, h = 585; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h);
  const m = t < T.turn - 0.05 ? 'odds' : t < T.why - 0.05 ? 'turn' : t < T.b4 - 0.05 ? 'why' : t < T.b5 - 0.05 ? 'exp' : t < T.b6 - 0.05 ? 'last' : t < T.rehook - 0.05 ? 'two' : t < T.b8 - 0.05 ? 'both' : t < T.b9 - 0.05 ? 'finale' : t < T.b10 - 0.05 ? 'year' : t < T.b11 - 0.05 ? 'wild' : t < T.b12 - 0.05 ? 'clock' : 'end';
  if (m === 'odds') {                                                                // race 8, the last race; the outsider's odds tumble as the money floods in
    const fl = Math.floor(Math.max(0, t - T.beat2) * 5) % 2 === 0 || t < T.beat2 || t > T.beat2 + 1.2;
    ctext(g, 'RACE 8', 60, 52, '900 44px Figtree', AMB, 'left');
    g.fillStyle = fl ? AMB : 'rgba(255,200,74,0.35)'; rr(g, w - 330, 22, 270, 60, 30); g.fill(); ctext(g, 'LAST RACE', w - 195, 53, '900 34px Figtree', '#0B1024');
    const lsO = t < T.beat2 ? '40-1' : t < T.beat2 + 0.35 ? '33-1' : t < T.beat2 + 0.7 ? '28-1' : '25-1';
    for (let k = 0; k < 7; k++) { const y = 120 + k * 63, ls = k === 6; g.fillStyle = ls ? 'rgba(240,74,168,0.22)' : 'rgba(255,255,255,0.04)'; rr(g, 50, y - 26, w - 100, 54, 12); g.fill();
      g.fillStyle = OCOL[k]; rr(g, 70, y - 20, 70, 42, 8); g.fill(); ctext(g, String(k + 1), 105, y + 1, '900 32px JBM', '#0B1024'); ctext(g, NAMES[k], 170, y + 1, '800 32px Inter', ls ? '#FFFFFF' : 'rgba(255,255,255,0.7)', 'left');
      ctext(g, ls ? lsO : ODDS0[k], w - 80, y + 1, '900 40px JBM', ls ? MAG : '#FFFFFF', 'right');
      if (ls && t > T.beat2) { const bw = 230 * eo(seg(t, T.beat2, T.beat2 + 0.9)); g.fillStyle = MAG; rr(g, w - 470, y - 12, Math.max(8, bw), 24, 12); g.fill(); ctext(g, '▼', w - 250, y + 1, '900 30px Inter', '#FFFFFF'); } }
    if (t > T.bet1) { const a = seg(t, T.bet1, T.bet1 + 0.25); g.globalAlpha = a; g.fillStyle = AMB; rr(g, 380, 504, 270, 46, 23); g.fill(); ctext(g, 'YOUR TICKET', 515, 528, '900 26px Inter', '#0B1024'); g.globalAlpha = 1; }
  }
  if (m === 'turn' || m === 'why') {                                                 // the odds board becomes a price chart: tonight, 31 Dec
    const u = seg(t, T.turn - 0.05, T.turn + 0.5), n = Math.floor(4 + 26 * u);
    ctext(g, 'TONIGHT · 31 DEC', 60, 50, '900 36px Figtree', AMB, 'left');
    candles(g, 50, 90, w - 140, 430, n, 240, 360, t > T.trade2 ? CH.length - 1 : -1);
    if (t > T.trade2) { const a = seg(t, T.trade2, T.trade2 + 0.25); g.globalAlpha = a; g.fillStyle = MAG; rr(g, w - 300, 60, 230, 62, 31); g.fill(); ctext(g, 'YOUR TRADE', w - 185, 92, '900 30px Inter', '#FFFFFF'); g.globalAlpha = 1; }
    if (m === 'why') { const a = seg(t, T.why, T.why + 0.3); g.globalAlpha = 0.78 * a; g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h); g.globalAlpha = a; ctext(g, 'WHY?', w / 2, h / 2, '900 150px Figtree', AMB); g.globalAlpha = 1; }
  }
  if (m === 'exp') {                                                                 // an experiment: real money, race after race
    ctext(g, 'AN EXPERIMENT', w / 2, 56, '800 40px Inter', AMB);
    const lit = Math.floor(8.999 * seg(t, T.raceA - 0.2, T.raceB + 0.35));
    for (let k = 0; k < 8; k++) { const x = 92 + k * 120, y = 250, on = k < lit, a = on ? 1 : 0.35; g.globalAlpha = a; g.fillStyle = on ? (k === 7 ? MAG : '#2B3566') : 'rgba(255,255,255,0.06)'; rr(g, x - 50, y - 70, 100, 140, 16); g.fill(); ctext(g, String(k + 1), x, y - 16, '900 56px JBM', '#FFFFFF'); ctext(g, 'RACE', x, y + 40, '800 20px Inter', 'rgba(255,255,255,0.75)'); }
    g.globalAlpha = 1;
    const ma = seg(t, T.money4 - 0.05, T.money4 + 0.3); g.globalAlpha = ma; rr(g, w / 2 - 250, 400, 500, 80, 40); g.fillStyle = GREEN; g.fill(); ctext(g, '$  REAL MONEY  $', w / 2, 441, '900 40px JBM', '#0B1024'); g.globalAlpha = 1;
  }
  if (m === 'last' || m === 'two') {                                                 // 100 people: in the last race 65 take the long shot; with two more to come, 50
    const twoA = m === 'two' ? seg(t, T.b6, T.b6 + 0.4) : 0, xL = lerp(512 - 205, 70, twoA);
    ctext(g, 'TOLD: LAST RACE', xL + 205, 52, '800 32px Inter', AMB);
    dots(g, xL + 25, 110, 100, Math.round(65 * eo(seg(t, T.n65 - 0.1, T.n65 + 0.8))), 40);
    ctext(g, `${Math.round(65 * eo(seg(t, T.n65 - 0.1, T.n65 + 0.8)))} IN 100`, xL + 205, 545, '900 44px JBM', MAG);
    if (twoA > 0) { g.globalAlpha = twoA; const xR = 554; ctext(g, '2 MORE TO COME', xR + 205, 52, '800 32px Inter', 'rgba(255,255,255,0.85)'); const n = Math.round(50 * eo(seg(t, T.half6 - 0.15, T.half6 + 0.5)));
      dots(g, xR + 25, 110, 100, n, 40); ctext(g, n >= 50 ? 'HALF' : `${n} IN 100`, xR + 205, 545, '900 44px JBM', '#FFFFFF'); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(511, 90, 3, 420); g.globalAlpha = 1; }
  }
  if (m === 'both') {                                                                // up on the day or down: both took the long shot
    ctext(g, 'THE LAST RACE', w / 2, 52, '800 36px Inter', AMB);
    [['DOWN ON THE DAY', RED, T.losers], ['UP ON THE DAY', GREEN, T.winners]].forEach(([s, c, t0], k) => { const x = 270 + k * 484, a = seg(t, t0 - 0.1, t0 + 0.25); g.globalAlpha = 0.25 + 0.75 * a;
      g.fillStyle = c; rr(g, x - 200, 110, 400, 70, 35); g.fill(); ctext(g, s, x, 146, '900 32px Inter', '#0B1024');
      const p = pop(t, t0) || 0.82; g.save(); g.translate(x, 330); g.scale(p, p); g.rotate(k ? 0.06 : -0.06); g.fillStyle = MAG; rr(g, -150, -110, 300, 220, 24); g.fill(); g.fillStyle = '#FBF8EE'; rr(g, -128, -88, 256, 176, 16); g.fill(); ctext(g, '7', 0, -20, '900 100px JBM', MAG); ctext(g, 'OUTSIDER', 0, 58, '800 30px Inter', '#0B1024'); g.restore(); });
    g.globalAlpha = 1;
  }
  if (m === 'finale') {                                                              // the last one feels like a finale
    const a = seg(t, T.b8, T.b8 + 0.3); g.globalAlpha = a;
    for (let i = 0; i < 26; i++) { const an = i / 26 * 6.283, r = 170 + 90 * eo(seg(t, T.finale, T.finale + 0.8)); g.fillStyle = [AMB, MAG, '#FFFFFF', GREEN][i % 4]; g.beginPath(); g.arc(w / 2 + Math.cos(an) * r * 1.6, h / 2 + Math.sin(an) * r * 0.85, 9, 0, 6.283); g.fill(); }
    ctext(g, 'THE LAST RACE', w / 2, h / 2 - 60, '800 40px Inter', 'rgba(255,255,255,0.85)');
    const p = pop(t, T.finale) || 0.82; g.save(); g.translate(w / 2, h / 2 + 30); g.scale(p, p); ctext(g, 'FINALE!', 0, 0, '900 130px Figtree', AMB); g.restore(); g.globalAlpha = 1;
  }
  if (m === 'year') {                                                                // tonight: the last night of the trading year
    const a = seg(t, T.b9, T.b9 + 0.3), p = pop(t, T.last9) || 0.82; g.globalAlpha = a;
    ctext(g, 'YOUR TRADING YEAR', w / 2, 52, '800 34px Inter', AMB);
    g.save(); g.translate(w / 2, 310); g.scale(p, p); g.fillStyle = '#FBF8EE'; rr(g, -190, -190, 380, 380, 30); g.fill(); g.fillStyle = RED; rr(g, -190, -190, 380, 100, 30); g.fill(); g.fillRect(-190, -120, 380, 30);
    ctext(g, 'DECEMBER', 0, -138, '900 44px Inter', '#FFFFFF'); ctext(g, '31', 0, 40, '900 190px JBM', '#0B1024'); g.restore();
    const la = seg(t, T.year9 - 0.1, T.year9 + 0.25); g.globalAlpha = a * la; g.fillStyle = MAG; rr(g, w / 2 - 230, 515, 460, 54, 27); g.fill(); ctext(g, 'THE LAST RACE', w / 2, 543, '900 30px Inter', '#FFFFFF'); g.globalAlpha = 1;
  }
  if (m === 'wild') {                                                                // the same wild trade: in March you'd skip it, tonight it looks right
    const aM = seg(t, T.march - 0.15, T.march + 0.2), aD = seg(t, T.right10 - 0.15, T.right10 + 0.2), a0 = seg(t, T.b10, T.b10 + 0.3);
    ctext(g, 'THE SAME WILD TRADE', w / 2, 50, '800 34px Inter', AMB);
    card(g, 70, 100, 420, 440, 'MARCH', '100x', MAG, aM > 0.05 ? 'SKIP' : '', '#C9CFDA', 0.35 + 0.65 * Math.max(a0, aM));
    card(g, 534, 100, 420, 440, '31 DEC', '100x', MAG, aD > 0.05 ? 'LOOKS RIGHT' : '', GREEN, 0.35 + 0.65 * Math.max(a0 * 0.5, aD));
    if (aM > 0.05) { g.globalAlpha = aM; g.strokeStyle = RED; g.lineWidth = 12; g.beginPath(); g.moveTo(170, 240); g.lineTo(390, 380); g.moveTo(390, 240); g.lineTo(170, 380); g.stroke(); g.globalAlpha = 1; }
  }
  if (m === 'clock' || m === 'end') {                                                // no last race: the clock rolls past midnight and the chart goes on
    const past = t >= T.mid, sec = past ? Math.floor((t - T.mid) * 3) : 58 + Math.floor(seg(t, T.b11, T.mid) * 1.99);
    const hh = past ? '00' : '23', mmn = past ? '00' : '59', ss = String(past ? Math.min(59, sec) : Math.min(59, sec)).padStart(2, '0');
    const fade = m === 'end' ? 1 - 0.65 * seg(t, T.b12, T.b12 + 1.2) : 1; g.globalAlpha = fade;
    ctext(g, past ? '1 JAN' : '31 DEC', 70, 52, '900 36px Figtree', past ? GREEN : AMB, 'left'); ctext(g, `${hh}:${mmn}:${ss}`, w - 70, 52, '900 44px JBM', '#FFFFFF', 'right');
    const k = 24 + Math.floor(6 * seg(t, T.b11, T.b12)), u = past ? 1 : 0;
    const { cw } = candles(g, 50, 110, w - 140, 350, Math.min(30, k), 240, 360);
    const xm = 50 + 24 * cw; g.setLineDash([12, 10]); g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(xm, 100); g.lineTo(xm, 470); g.stroke(); g.setLineDash([]);
    ctext(g, 'MIDNIGHT', xm, 492, '800 24px Inter', 'rgba(255,255,255,0.8)');
    const a365 = seg(t, T.n365 - 0.15, T.n365 + 0.2); if (a365 > 0) { g.globalAlpha = fade * a365; g.fillStyle = GREEN; rr(g, w / 2 - 300, 515, 600, 56, 28); g.fill(); ctext(g, '365 DAYS · NO CLOSING BELL', w / 2, 544, '900 30px Inter', '#0B1024'); }
    g.globalAlpha = 1; void u;
  }
  SCR.tx.needsUpdate = true;
}

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame)
const SCK = (d = 29, az = 0, el = 3, dn = -2.0) => ({ tg: [SCRX, SCRY, SCRZ], d, az, el, dn });
const YP = [YOU0[0], 1.5, YOU0[1]];
const CAM = [
  { t: 0, tg: [4.9, 8.4, -8.0], d: 41, az: 22, el: 4.5, dn: 1.6 },                                         // frame 0: the course in daylight, the field cantering past you, the screen
  { t: 1.45, tg: [5.1, 8.0, -8.0], d: 37, az: 21, el: 5, dn: 1.6, mv: 0 },                                  // slowly pushing in; beat 2: the outsider's odds tumble, tickets go up
  { t: T.bet1 - 0.1, tg: [5.6, 6.2, -7.8], d: 26, az: 21, el: 8, dn: 0.5, mv: 0 },
  { t: T.outsider + 0.4, tg: [YOU0[0] - 0.6, 1.6, YOU0[1] + 0.6], d: 10, az: 22, el: 24, dn: 3.0, mv: 4 },  // you raise your ticket, the field passing under the camera
  { t: T.turn - 0.05, tg: [YOU0[0] - 0.6, 1.6, YOU0[1] + 0.6], d: 9.3, az: 18, el: 24, dn: 3.0 },
  { t: T.turn + 0.55, ...SCK(29, 0, 4), mv: 4 },                                                            // the turn: the odds board becomes a chart
  { t: T.why - 0.05, ...SCK(27.5, 2, 4) },
  { t: T.b4 + 0.5, ...SCK(33, -10, 5), mv: 4 },                                                              // an experiment: race after race
  { t: T.b5 - 0.05, ...SCK(32, -8, 5) },
  { t: T.b5 + 0.5, ...SCK(25, 5, 2.5), mv: 4 },                                                             // 65 in 100
  { t: T.b6 - 0.05, ...SCK(24.5, 6, 2.5) },
  { t: T.b6 + 0.45, ...SCK(29, -5, 3), mv: 4 },                                                           // half
  { t: T.rehook - 0.05, ...SCK(28, -1, 3) },
  { t: T.rehook + 0.5, tg: [0, 8.5, -14.5], d: 33, az: 8, el: 3, dn: 3, mv: 4 },                            // the rehook: the stand raises its tickets under the screen
  { t: T.winners + 0.3, tg: [1.5, 8.5, -14.5], d: 31, az: 12, el: 3, dn: 3, mv: 1 },
  { t: T.b8 + 0.4, tg: [0, 13, -12], d: 54, az: 6, el: 9, dn: -8, mv: 4 },                                  // finale: wide, fireworks over the roof
  { t: T.b9 - 0.05, tg: [0, 13, -12], d: 52, az: 4, el: 9, dn: -8 },
  { t: T.b9 + 0.5, ...SCK(28, 0, 3), mv: 4 },                                                               // tonight: the screen's calendar, 31 Dec
  { t: T.b10 - 0.05, ...SCK(27, 2, 3) },
  { t: T.b10 + 0.45, ...SCK(29, -2, 3), mv: 4 },                                                            // March against 31 Dec
  { t: T.b11 - 0.05, ...SCK(28.5, -1, 3) },
  { t: T.b11 + 0.9, tg: [-34, 1.2, -1.0], d: 30, az: 74, el: 12, dn: 2.5, mv: 4 },                          // no last race: the straight runs on past the post
  { t: T.trades11 + 0.2, tg: [-70, 1.2, -1.0], d: 34, az: 80, el: 10, dn: 2.5, mv: 1 },
  { t: T.days11 + 0.25, ...SCK(30, -2, 4), mv: 4 },                                                         // the screen: midnight, the chart goes on
  { t: T.b12 - 0.05, ...SCK(29, 0, 4) },
  { t: T.b12 + 0.5, tg: [YOU0[0] - 1.0, 1.4, YOU0[1]], d: 13, az: 14, el: 9, dn: 7, mv: 4 },               // the hit: you at the rail, the panel above
  { t: T.b14 - 0.05, tg: [YOU0[0] - 1.0, 1.4, YOU0[1]], d: 12.4, az: 10, el: 9, dn: 7 },
  { t: T.b14 + 1.0, tg: [YOU0[0] - 3, 2.0, YOU0[1] - 2], d: 40, az: 14, el: 4, dn: 12, mv: 4 },             // night: fireworks over the course, you under the last card
  { t: T.end + 0.3, tg: [YOU0[0] - 3, 2.0, YOU0[1] - 2], d: 38.5, az: 11, el: 4, dn: 12, mv: 1 },
  { t: DUR + 0.4, tg: [YOU0[0] - 3, 2.0, YOU0[1] - 2], d: 39.5, az: 8, el: 4, dn: 12 },
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u); else if (b.mv === 4) u = u * u * (3 - 2 * u);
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
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl && e !== brdEl && e !== wrdEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
let YMIN = SH ? 700 : 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);
const chunks = [];
{
  let clause = []; let si = 0;
  const flush = () => { const n = clause.length; if (!n) return; const k = Math.ceil(n / 3); let i = 0; for (let c = 0; c < k; c++) { const size = Math.ceil((n - i) / (k - c)); chunks.push({ ws: clause.slice(i, i + size) }); i += size; } clause = []; };
  for (const w of TIM.words) { if (w.si !== si) { flush(); si = w.si; } clause.push(w); if (/[.,?!:]$/.test(w.t)) flush(); }
  flush();
  chunks.forEach(c => { c.s = c.ws[0].s - 0.07; c.e = c.ws[c.ws.length - 1].e; const f = Math.ceil(c.s * 30 - 1e-6); if (f > 0 && f % 240 === 0) c.s -= 1 / 30; });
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
.pile{width:900px;box-sizing:border-box;padding:26px 0 24px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.pile .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#FFD27A;}
.pile .f{margin-top:18px;font:800 92px/1 'JBM',monospace;color:#FFC84A;letter-spacing:-3px;}
.pile .f.m{color:#FF6BC0;}
.pile .l{margin-top:14px;font:700 34px/1.2 'Figtree',sans-serif;color:#fff;white-space:nowrap;}
.pile .src{margin-top:14px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.06em;color:rgba(255,255,255,.62);}
.duo{width:940px;box-sizing:border-box;padding:24px 20px 22px;display:flex;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.duo .c{flex:1;text-align:center;}
.duo .c + .c{border-left:2px solid rgba(255,255,255,.18);}
.duo .t{font:700 22px/1.2 'Inter',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#FFD27A;white-space:nowrap;}
.duo .f{margin-top:14px;font:800 84px/1 'JBM',monospace;color:#FF6BC0;letter-spacing:-3px;}
.duo .c + .c .f{color:#FFFFFF;}
.duo .l{margin-top:10px;font:700 28px/1.2 'Figtree',sans-serif;color:#fff;white-space:nowrap;}
.duo .src{margin-top:12px;font:500 18px/1 'Inter',sans-serif;letter-spacing:.05em;color:rgba(255,255,255,.6);}
.rows{width:940px;box-sizing:border-box;padding:24px 30px 22px;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.rows .rw{display:flex;align-items:center;justify-content:space-between;gap:14px;margin:10px 0;}
.rows .rw span{flex:none;text-align:left;font:700 36px/1.15 'Inter',sans-serif;color:#FFD27A;white-space:nowrap;}
.rows .rw b{flex:none;font:800 46px/1 'Figtree',sans-serif;color:#fff;background:rgba(255,255,255,.1);padding:14px 20px 13px;border-radius:14px;white-space:nowrap;}
.rows .rw b.p{background:#3BE08E;color:#06281A;}
.rows .f{margin-top:12px;text-align:center;font:700 28px/1 'Figtree',sans-serif;color:#fff;}
.tag.mag{background:#E0459B;border-color:#E0459B;color:#FFFFFF;}
.tag.red{background:#E0483C;border-color:#E0483C;color:#FFFFFF;}
`; document.head.appendChild(st); }
const youTag = mk('tag am', 'you'), lsTag = mk('tag mag', '7 · the outsider'), tkTag = mk('tag am', 'your ticket · <b>7</b>');
const turnChip = mk('chip am', 'tonight · 31 dec · your trades');
const expChip = mk('chip', 'an experiment · real money');
const duo = mk('duo', '<div class="c"><div class="t">race 8 · told it was the last</div><div class="f">65</div><div class="l">in 100 took the long shot</div></div><div class="c"><div class="t">race 8 · two more to come</div><div class="f">50</div><div class="l">in 100: half</div></div>');
const duoL2 = duo.querySelectorAll('.l')[1];
const duoC = [...duo.querySelectorAll('.c')], duoF = [...duo.querySelectorAll('.f')];
const srcChip = mk('chip', 'McKenzie et al. 2016 · real horses and odds');
const rehookChip = mk('chip am', 'not just losers');
const yearChip = mk('chip am', 'the last race of your trading year');
const noLast = mk('pile', '<div class="t">crypto · no last race</div><div class="f">365</div><div class="l">days a year · midnight too</div><div class="src">it never closes · 24 hours a day</div>');
const rowsEl = mk('rows', '<div class="rw"><span>2 more races to come</span><b>half pass</b></div><div class="rw"><span>2 days later · 2 January</span><b class="p">you’d pass</b></div>');
const rowsR = [...rowsEl.querySelectorAll('.rw')];
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '') + (LS.point ? `<div class="p"><div><b>${LS.point[0]}</b><span>${LS.point[1]}</span></div></div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null, lPt = lcard ? lcard.querySelector('.p') : null;
let PT_H = 0;
function fitHook() {
  if (wrdEl) { const w = wrdEl.querySelector('.f').offsetWidth; if (w > 960) wrdEl.querySelectorAll('span').forEach(s => { s.style.fontSize = (210 * 960 / w).toFixed(1) + 'px'; }); }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px';
    if (lPt) { const b = lPt.querySelector('b'), sp = lPt.querySelector('span'); if (b.scrollWidth > 820) b.style.fontSize = (46 * 820 / b.scrollWidth).toFixed(1) + 'px'; if (sp.scrollWidth > 820) sp.style.fontSize = (31 * 820 / sp.scrollWidth).toFixed(1) + 'px'; PT_H = lPt.firstChild.offsetHeight; lPt.style.height = '0px'; } }
  for (const e of duo.querySelectorAll('.t, .l')) if (e.scrollWidth > 430) e.style.fontSize = (parseFloat(getComputedStyle(e).fontSize) * 430 / e.scrollWidth).toFixed(1) + 'px';
  for (const e of rowsEl.querySelectorAll('span')) if (e.scrollWidth > 560) e.style.fontSize = (36 * 560 / e.scrollWidth).toFixed(1) + 'px';
}
const foot = document.getElementById('foot');
foot.textContent = 'McKenzie et al., J Behav Decision Making 2016, Exp. 3 (real horses and odds, N = 224): long shot in race 8 65% as the last race, 50% as\nthe eighth of ten; it held whether people were up or down. The trade is an example. Crypto trades 24/7. Not advice.';
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

function updateUI(t) {
  SH = shAt(t); YMIN = SH0 ? 540 + 160 * SH / SH0 : 540;
  updateCaption(t);
  if (wrdEl) { const u = seg(t, T.wordOut, T.wordOut + 0.42); place(wrdEl, W / 2, 318 - 150 * eio(u), 1 - u, 1 - 0.32 * eio(u)); }
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  // the cover: you at the rail, the outsider passing; your ticket
  putW(youTag, proj(YOU0[0], 2.3, YOU0[1]), Math.max(win(t, -1, T.turn + 0.2, 0.01, 0.2), win(t, T.b12 + 0.6, T.maybe1 + 0.2, 0.3, 0.3), win(t, T.b14 + 1.1, DUR + 1, 0.3, 0.2)), 1);
  putW(lsTag, proj(horseX(LSH, t) - 0.4, 3.5, LSH.z), win(t, -1, T.bet1 + 0.45, 0.01, 0.2), 1, 700, 1500);
  { const f = youG.rotation.y; _hold.set(0.3, 2.45, 0.44).applyAxisAngle(_ax, f); putW(tkTag, proj(YOU0[0] + _hold.x, _hold.y + 0.35, YOU0[1] + _hold.z), win(t, T.bet1 + 0.15, T.turn - 0.05, 0.15, 0.2), pop(t, T.bet1 + 0.15), 1, 640); }
  put(turnChip, W / 2, 472, win(t, T.tonight2 + 0.05, T.why + 0.1, 0.2, 0.2), pop(t, T.tonight2 + 0.05));
  put(expChip, W / 2, 472, win(t, T.experiment, T.b5 + 0.1, 0.2, 0.2), pop(t, T.experiment));
  // 65 in 100 against half
  { const o = win(t, T.n65 - 0.1, T.rehook - 0.05, 0.22, 0.25), n = Math.round(65 * eo(seg(t, T.n65 - 0.1, T.n65 + 0.8))), h = Math.round(50 * eo(seg(t, T.half6 - 0.15, T.half6 + 0.5)));
    duoF[0].textContent = String(n); duoF[1].textContent = String(h); duoC[1].style.opacity = seg(t, T.b6, T.b6 + 0.3).toFixed(2); duoL2.style.opacity = seg(t, T.half6 + 0.35, T.half6 + 0.55).toFixed(2);
    put(duo, W / 2, 1290, o, pop(t, T.n65 - 0.1)); }
  put(srcChip, W / 2, 472, win(t, T.last5 - 0.1, T.rehook - 0.05, 0.2, 0.2), pop(t, T.last5 - 0.1));
  put(rehookChip, W / 2, 412, win(t, T.rehook + 0.05, T.b8 - 0.1, 0.18, 0.2), pop(t, T.rehook + 0.05));
  put(yearChip, W / 2, 472, win(t, T.last9, T.b10 + 0.1, 0.2, 0.2), pop(t, T.last9));
  put(noLast, W / 2, 1290, win(t, T.n365 - 0.15, T.b12 - 0.05, 0.22, 0.25), pop(t, T.n365 - 0.15));
  // the hit: two more races, two more days
  { const o = win(t, T.b12 + 0.05, T.maybe1 - 0.1, 0.22, 0.25); rowsR[0].style.opacity = seg(t, T.b12, T.b12 + 0.25).toFixed(2); rowsR[1].style.opacity = seg(t, T.b13, T.b13 + 0.25).toFixed(2);
    rowsR[0].querySelector('b').style.opacity = seg(t, T.half12 - 0.05, T.half12 + 0.2).toFixed(2); rowsR[1].querySelector('b').style.opacity = seg(t, T.pass13 - 0.1, T.pass13 + 0.2).toFixed(2);
    place(rowsEl, W / 2, 720, o, pop(t, T.b12 + 0.05)); }
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`;
    if (lPt) { const q = eo(seg(t, T.point, T.point + 0.4)); lPt.style.height = (PT_H * q).toFixed(1) + 'px'; lPt.style.marginTop = (30 * q).toFixed(1) + 'px'; lPt.style.marginBottom = (-40 * q).toFixed(1) + 'px'; lPt.firstChild.style.opacity = seg(t, T.point + 0.12, T.point + 0.45).toFixed(3); }
    put(lcard, W / 2, 860, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
const _hold = new THREE.Vector3(), _ax = new THREE.Vector3(0, 1, 0);
function pose(g, x, z, f, t, ph, o = {}) {
  const ud = g.userData, ch = o.cheer || 0;
  g.position.set(x, 0.015 * Math.abs(Math.sin(t * 2 + ph)) + 0.16 * ch * Math.abs(Math.sin(t * 7.5 + ph)), z); g.rotation.y = f;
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
  dome.position.copy(camera.position); STARS.position.copy(camera.position); STARS.material.opacity = 0.9 * seg(glow, 0.75, 1.0);
  orb.position.set(camera.position.x - sd[0] * 1500, camera.position.y + Math.max(sd[1], -0.02) * 1500, camera.position.z - sd[2] * 1500); orb.scale.setScalar(s.orbS); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 7); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75 * (1 - 0.6 * seg(glow, 0.8, 1));
  drawScreen(t); updateCrowd(t); updateHorses(t); updateFly(t); updateFireworks(t);
  const lampOn = seg(glow, 0.45, 0.95); LAMP_M.color.setRGB(lerp(0.35, 1.0, lampOn), lerp(0.35, 0.86, lampOn), lerp(0.34, 0.62, lampOn)); standLight.intensity = 260 * lampOn;
  // you: watching the field; the ticket up on "you bet on the outsider" and again on "Tonight"; at night you lower it and look up
  const tkUp = Math.max(win(t, T.bet1 - 0.05, T.why + 0.2, 0.25, 0.4), 0.8 * win(t, T.b10 + 0.3, T.b11 + 0.4, 0.3, 0.4)), down = seg(t, T.maybe2, T.maybe2 + 0.8);
  const yf = faceTo(0.12, 1) + 0.35 * win(t, -1, T.bet1, 0.01, 0.6);
  pose(youG, YOU0[0], YOU0[1], yf, t, 0.3, { cheer: 0, a1: lerp(0.35 + 2.3 * tkUp, 0.2, down), a2: 0.2 + 0.2 * tkUp });
  { const f = youG.rotation.y, up = tkUp * (1 - down); _hold.set(0.3 + 0.12 * up, 0.95 + 1.45 * up, 0.34 + 0.1 * up).applyAxisAngle(_ax, f); ticket.position.set(YOU0[0] + _hold.x, youG.position.y + _hold.y, YOU0[1] + _hold.z); ticket.rotation.set(0, f, 0.25 * up); ticket.visible = t > T.bet1 - 0.3; ticket.scale.setScalar(Math.max(0.01, seg(t, T.bet1 - 0.3, T.bet1))); }
  YOU_MAT.emissiveIntensity = 0.12 + 0.55 * glow;
  youRing.position.set(YOU0[0], 0.04, YOU0[1]); youRing.scale.setScalar(1.05 + 0.07 * Math.sin(t * 5));
  youLight.position.set(YOU0[0] + 0.8, 2.8, YOU0[1] + 1.6); youLight.intensity = 10 * glow;
  // the rail crowd: watch the field, raise tickets with the stand, cheer the fireworks
  const fin = win(t, T.finale - 0.1, T.b9 + 0.2, 0.2, 0.5), mid = win(t, T.mid, T.mid + 2.2, 0.15, 0.6);
  RAIL.forEach((p, i) => { const bet = ticketsUp(t) * (i % 3 === 0 ? 1 : 0);
    pose(p.g, p.x, p.z, faceTo((7 - p.x) * 0.02 + (t < T.turn ? 0.3 : 0), 1), t, p.ph, { cheer: (i % 4 === 1 ? 1 : 0.6) * Math.max(fin, mid), up: bet > 0.3 }); });
  const S2 = 26;
  sun.target.position.set(camTg.x, 0, camTg.z); sun.position.set(camTg.x + sd[0] * 120, Math.max(sd[1], 0.05) * 120, camTg.z + sd[2] * 120);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  scrM.color.setScalar(1 - 0.1 * glow);
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[-XST, XST, tierZ(NTIER - 1) - 1, ZS + 0.3, 0, 17.5, 'stand'], [SCRX - SCRW / 2 - 0.5, SCRX + SCRW / 2 + 0.5, SCRZ - 0.8, SCRZ + 0.6, SCRY - SCRH / 2 - 0.5, SCRY + SCRH / 2 + 0.5, 'screen'], [-0.5, 0.5, ZR - 0.8, ZR + 0.2, 0, 4.6, 'post']];
  for (const [x, z] of [YOU0, ...RAILP]) boxes.push([x - 0.4, x + 0.4, z - 0.4, z + 0.4, 0, 1.9, 'person']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (c.x > x0 - 0.3 && c.x < x1 + 0.3 && c.z > z0 - 0.3 && c.z < z1 + 0.3 && c.y > y0 - 0.3 && c.y < y1 + 0.3) { hit = nm; break; }
    if (!hit) for (const h of HORSES) { const x = horseX(h, t); if (t < T.why + 0.2 && Math.abs(c.x - x) < 1.8 && Math.abs(c.z - h.z) < 0.8 && c.y < 2.8) { hit = 'horse'; break; } }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt; window.CAMERA = camera; window.SCENE = scene;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', sent: TIM.sentences.map(s => s.s), fw: FWT.map(r3), races: Array.from({ length: 8 }, (_, k) => r3(lerp(T.raceA - 0.2, T.raceB + 0.35, (k + 1) / 8.999))) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 210px Figtree', '900 44px Figtree', '900 150px Figtree', '900 130px Figtree', '900 56px Figtree', '800 30px JBM', '900 44px JBM', '900 40px JBM', '900 72px JBM', '900 100px JBM', '900 190px JBM', '800 92px JBM', '800 84px JBM', '800 32px Inter', '800 34px Inter', '800 36px Inter', '800 38px Inter', '800 40px Inter', '900 34px Inter', '900 30px Inter', '900 26px Inter', '900 32px Inter', '900 44px Inter', '800 24px Inter', '800 20px Inter', '700 22px Inter', '700 23px Inter', '700 24px Inter', '700 30px Inter', '500 18px Inter', '500 19px Inter', '900 80px Fraunces', '700 38px Figtree', '700 34px Figtree', '700 28px Figtree', '800 38px Figtree', '800 46px Figtree', '700 31px Figtree', '900 36px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
