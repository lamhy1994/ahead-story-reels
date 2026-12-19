// The Long Shot (episode 79, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a racecourse on a sunny afternoon. The home straight runs along x (the horses gallop toward -x, the finish
// post at x = 0 on the stand-side rail), a grandstand full of people behind it, a big screen under its roof, a lawn with people at the rail.
// You (amber, a ring at your feet) stand at the rail a few metres before the post holding a ticket on the 100-1 long shot (magenta silks).
// Frame 0: the field is already passing you, the favourite (blue) leading, the long shot coming on the near side. 1.5 s: the long shot
// wins by a nose; the stand jumps, torn tickets fly; you hold your ticket up. The scoreboard at the top (OPEN text = board) keeps score.
// The turn: the big screen's odds board flips to a price chart whose last candle is the long shot. "Here's why": the screen shows the win
// pool, tickets fly from the crowd into it and the long shot's odds shorten; two giant coins over the track: a dollar on favourites comes
// back 95 cents, on 100-1 shots 39. The rehook: the screen is a chart again, a breakout; the candle jumps a quarter in a day; the month
// after, the calmest shares beat the biggest jumpers by about 1%. The crowd raises its long-shot tickets; then the crowd is you, your phone
// showing the jump. Sunset: you alone at the rail with the ticket and the phone.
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
const OPEN = Object.assign({ words: 'versus', text: 'board', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, SH = (BAN || BRD) ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  fav: wt(1, 'favourite') - 0.06, or1: wt(1, 'or') - 0.06, h1: wt(1, 'hundred-to-one') - 0.06, long1: wt(1, 'long') - 0.06, shot1: wt(1, 'shot') - 0.06, which: wt(1, 'which') - 0.06, better: wt(1, 'better') - 0.06, bet1: wt(1, 'bet') - 0.06,
  turn: S(2) - 0.05, place: wt(2, 'place') - 0.06, same2: wt(2, 'same') - 0.06, trade2: wt(2, 'trade') - 0.06,
  why: S(3) - 0.05, why3: wt(3, 'why') - 0.06,
  b4: S(4) - 0.05, odds4: wt(4, 'odds') - 0.06, crowd4: wt(4, "crowd's") - 0.06, bets4: wt(4, 'bets') - 0.06, crowds4: wt(4, 'crowds') - 0.06, over4: wt(4, 'overestimate') - 0.06, tiny: wt(4, 'tiny') - 0.06, chances: wt(4, 'chances') - 0.06,
  b5: S(5) - 0.05, ten: wt(5, 'ten') - 0.06, years: wt(5, 'years') - 0.06, races: wt(5, 'races') - 0.06, dollar: wt(5, 'dollar') - 0.06, favs: wt(5, 'favourites') - 0.06, back5: wt(5, 'back') - 0.06, n95: wt(5, 'ninety-five') - 0.06, cents: wt(5, 'cents') - 0.06,
  b6: S(6) - 0.05, only: wt(6, 'Only') - 0.06, n39: wt(6, 'thirty-nine') - 0.06, h6: wt(6, 'hundred-to-one') - 0.06, shots6: wt(6, 'shots') - 0.06,
  rehook: S(7) - 0.05, chart7: wt(7, 'chart') - 0.06, long7: wt(7, 'long') - 0.06, looks: wt(7, 'looks') - 0.06, breakout7: wt(7, 'breakout') - 0.06,
  b8: S(8) - 0.05, whatever: wt(8, 'whatever') - 0.06, jumped: wt(8, 'jumped') - 0.06, quarter: wt(8, 'quarter') - 0.06, day8: wt(8, 'day') - 0.06,
  b9: S(9) - 0.05, american9: wt(9, 'American') - 0.06, shares: wt(9, 'shares') - 0.06, jumpers: wt(9, 'jumpers') - 0.06, trailed: wt(9, 'trailed') - 0.06, calmest: wt(9, 'calmest') - 0.06, about9: wt(9, 'about') - 0.06, percent: wt(9, 'percent') - 0.06, month: wt(9, 'month') - 0.06,
  b10: S(10) - 0.05, track10: wt(10, 'track') - 0.06, crowdA: wt(10, 'crowd', 0) - 0.06, overpays: wt(10, 'overpays') - 0.06, longs10: wt(10, 'long') - 0.06, on10: wt(10, 'On') - 0.06, chart10: wt(10, 'chart') - 0.06, crowdB: wt(10, 'crowd', 1) - 0.06, you10: wt(10, 'you') - 0.06,
  b11: S(11) - 0.05, maybe: wt(11, 'Maybe', 0) - 0.1, breakout11: wt(11, 'breakout') - 0.06, maybe2: wt(11, 'Maybe', 1) - 0.06, hundred11: wt(11, 'hundred') - 0.06, one11: wt(11, 'one') - 0.06,
  end: E(11),
};
T.beat2 = 1.5;                               // the long shot wins by a nose: the stand jumps
T.finish = T.beat2;
T.use = T.end + 0.3;
T.fly = T.crowd4 + 0.1;                      // tickets fly from the crowd into the screen (S4)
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
// one afternoon: bright through the race and the numbers, golden as the crowd overpays, sunset on the last line
const SKY = [[0, 'DAY'], [T.b10 - 0.4, 'DAY'], [T.b10 + 1.6, 'GOLDEN'], [T.b11 - 0.2, 'GOLDEN'], [T.b11 + 2.6, 'SUNSET'], [DUR + 1, 'SUNSET']];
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
  // the infield: flower beds and a pond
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
  w.box(2 * XST, TY0 + 0.25, 0.3, 0xE8E2D4, 0, (TY0 + 0.25) / 2, ZS + 0.15);                                      // the front wall
  for (const x of [-30, -10, 10, 30]) for (let k = 0; k < NTIER; k++) w.box(1.0, tierY(k) + 0.04, TD, 0x9E988A, x, (tierY(k) + 0.04) / 2, tierZ(k));   // aisles
  const RY = 17.2, RZ0 = ZS - 1.6, RZ1 = tierZ(NTIER - 1) - 1.2;
  w.box(2 * XST + 4, 0.5, RZ0 - RZ1, 0x2F6E5A, 0, RY, (RZ0 + RZ1) / 2);                                           // a green roof
  w.box(2 * XST + 4, 1.0, 0.4, 0xF2EEE2, 0, RY - 0.5, RZ0);                                                       // its white fascia
  for (let x = -XST; x <= XST; x += 14.5) w.box(0.5, RY, 0.5, 0xE9E4D8, x, RY / 2, RZ1 + 0.5);                  // columns at the back
  for (let x = -XST + 7; x < XST; x += 14.5) { w.cone(1.2, 1.4, 4, 0x2F6E5A, x, RY + 0.9, (RZ0 + RZ1) / 2, 0, Math.PI / 4, 0); w.box(0.06, 2.0, 0.06, 0xF2EEE2, x, RY + 2.3, (RZ0 + RZ1) / 2); }   // little spires
  w.box(2 * XST, RY - 0.2, 0.4, 0xD8D2C4, 0, (RY - 0.2) / 2, RZ1);                                                // the back wall
  scene.add(w.mesh());
  // pennants on the spires
  const pen = new GB(); for (let i = 0, x = -XST + 7; x < XST; x += 14.5, i++) pen.box(0.04, 0.5, 0.9, [0xE0459B, 0xF7D24A, 0x2F6FD8, 0xF6F3EA, 0x2FA36A, 0xD9602C, 0xE0459B, 0xF7D24A][i % 8], x, RY + 3.0, (RZ0 + RZ1) / 2 + 0.45);
  const pm = pen.mesh(); pm.castShadow = false; scene.add(pm);
}
// distant trees behind the infield and beyond the stand ends
{ const b = new GB(); const r = rng(7901); for (let i = 0; i < 46; i++) { const x = -160 + i * 7 + (r() - 0.5) * 4, z = ZI + 46 + r() * 16, h = 6 + r() * 5; b.cyl(0.3, 0.4, h * 0.4, 6, 0x6B4A2E, x, h * 0.2, z); b.ball(h * 0.32, 1, [0x3F8F57, 0x4C9A62, 0x357F4C][i % 3], x, h * 0.62, z); }
  for (let i = 0; i < 20; i++) { const s = i < 10 ? -1 : 1, x = s * (XST + 8 + (i % 10) * 6), z = ZS - 4 - r() * 20, h = 7 + r() * 5; b.cyl(0.3, 0.4, h * 0.4, 6, 0x6B4A2E, x, h * 0.2, z); b.ball(h * 0.32, 1, [0x3F8F57, 0x4C9A62, 0x357F4C][i % 3], x, h * 0.62, z); }
  const m = b.mesh(); m.castShadow = false; scene.add(m); }

// the big screen (a canvas) under the roof's front edge, over the finish line
const SCRW = 13, SCRH = 7.43, SCRY = 12.5, SCRZ = ZS - 1.4, SCRX = 0;
{ const fr = new GB(); fr.box(SCRW + 0.6, SCRH + 0.6, 0.5, 0x23262E, SCRX, SCRY, SCRZ - 0.3); fr.box(0.4, 17.2 - SCRY - SCRH / 2, 0.4, 0x4A4E58, SCRX - SCRW / 3, (17.2 + SCRY + SCRH / 2) / 2, SCRZ - 0.4); fr.box(0.4, 17.2 - SCRY - SCRH / 2, 0.4, 0x4A4E58, SCRX + SCRW / 3, (17.2 + SCRY + SCRH / 2) / 2, SCRZ - 0.4); scene.add(fr.mesh()); }
const SCR = canvasTex(1024, 585);
const scrM = new THREE.MeshBasicMaterial({ map: SCR.tx, toneMapped: false, fog: false });
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCRW, SCRH), scrM); screen.position.set(SCRX, SCRY, SCRZ + 0.02); scene.add(screen);
const scrPt = (cx, cy) => [SCRX + (cx / 1024 - 0.5) * SCRW, SCRY + (0.5 - cy / 585) * SCRH, SCRZ + 0.05];

// ───────────────────────── the crowd in the stand: one figure a seat; they jump at the finish and raise their tickets when the crowd overpays
const CG = crowdGeos();
const SEATS = [];
{ const cr = rng(7902); for (let k = 0; k < NTIER; k++) for (let x = -XST + 0.6; x <= XST - 0.6; x += 0.92) {
    if ([-30, -10, 10, 30].some(a => Math.abs(x - a) < 0.8)) continue;
    if (cr() < 0.07) continue;
    SEATS.push({ x: x + (cr() - 0.5) * 0.18, y: tierY(k), z: tierZ(k) + 0.1, ph: cr() * 6.28, top: [0xE0459B, 0xF6EFE2, 0x2F6FD8, 0x5E8FA8, 0xC8302C, 0x2FA36A, 0x7A4FA0, 0x23262E, 0xB8383B, 0x4C9A62, 0x2FA39A][Math.floor(cr() * 11)], skin: SKIN[Math.floor(cr() * SKIN.length)], hair: [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6][Math.floor(cr() * 5)], s: 0.86 + cr() * 0.12 }); } }
const NC = SEATS.length;
const crowdB = new THREE.InstancedMesh(CG.body, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
const crowdH = new THREE.InstancedMesh(CG.head, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
const crowdR = new THREE.InstancedMesh(CG.hair, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
{ const c = new THREE.Color(); SEATS.forEach((p, i) => { crowdB.setColorAt(i, c.set(p.top)); crowdH.setColorAt(i, c.set(p.skin)); crowdR.setColorAt(i, c.set(p.hair)); }); }
for (const m of [crowdB, crowdH, crowdR]) { m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false; scene.add(m); }
// a magenta ticket above many heads when the crowd overpays (S10)
const TKG = new THREE.BoxGeometry(0.06, 0.62, 0.42);
const crowdT = new THREE.InstancedMesh(TKG, new THREE.MeshLambertMaterial({ color: 0xF04AA8, emissive: 0x8A1050, emissiveIntensity: 0.35 }), NC); crowdT.frustumCulled = false; crowdT.castShadow = false; scene.add(crowdT);
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _p4 = new THREE.Vector3(), _s4 = new THREE.Vector3(), _e4 = new THREE.Euler();
const cheerAt = t => Math.max(win(t, T.finish, T.turn - 0.3, 0.12, 0.6), 0.7 * win(t, T.overpays - 0.1, T.on10 + 0.2, 0.25, 0.4));
const ticketsUp = t => win(t, T.overpays - 0.05, T.b11 - 0.3, 0.35, 0.5);
function updateCrowd(t) {
  const cheer = cheerAt(t), tu = ticketsUp(t), bet = win(t, T.crowd4 - 0.1, T.chances + 0.2, 0.2, 0.3);
  for (let i = 0; i < NC; i++) {
    const p = SEATS[i], up = Math.max(0, Math.sin(t * 7 + p.ph)) * (0.04 + 0.26 * cheer) + 0.08 * bet * Math.max(0, Math.sin(t * 5 + p.ph * 2));
    const sy = p.s * (1 + up * 0.5);
    _p4.set(p.x, p.y + up, p.z); _s4.set(p.s, sy, p.s); _q4.identity(); _m4.compose(_p4, _q4, _s4); crowdB.setMatrixAt(i, _m4);
    _p4.set(p.x, p.y + up + 1.43 * sy, p.z); _s4.set(p.s, p.s, p.s); _m4.compose(_p4, _q4, _s4); crowdH.setMatrixAt(i, _m4); crowdR.setMatrixAt(i, _m4);
    const ti = (i * 7) % 10 < 7 ? tu * c01((tu - (i % 13) * 0.02) / 0.6) : 0;
    _p4.set(p.x + 0.12, p.y + up + 2.15 * p.s + 0.3 * ti, p.z + 0.05); _e4.set(0, 0, 0.2 * Math.sin(t * 6 + p.ph)); _q4.setFromEuler(_e4); _s4.setScalar(Math.max(0.001, ti * p.s)); _m4.compose(_p4, _q4, _s4); crowdT.setMatrixAt(i, _m4);
  }
  for (const m of [crowdB, crowdH, crowdR, crowdT]) m.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── the horses: seven, the favourite (1, blue) and the long shot (7, magenta) side by side on the cover
const RACE_V = 8.0;                                                                 // metres a second up to the line, then they ease to a canter
function sDist(t) { if (t < 1.5) return RACE_V * t; const u = Math.min(t - 1.5, 2.0); return RACE_V * 1.5 + RACE_V * u - 1.25 * u * u + (t > 3.5 ? 3.0 * (t - 3.5) : 0); }
const HD = [
  { n: 1, x0: 14.1, z: -2.6, coat: 0x6B3A22, silks: 0x2F6FD8, sleeve: 0xF6F3EA, cap: 0x2F6FD8, cloth: 0xC8302C },     // the favourite, 2-1
  { n: 2, x0: 14.9, z: -4.6, coat: 0x4A2E1E, silks: 0xE8C23A, sleeve: 0x23315E, cap: 0xE8C23A, cloth: 0xF6F3EA },
  { n: 3, x0: 15.6, z: -0.6, coat: 0xA0522D, silks: 0x2FA36A, sleeve: 0xF6F3EA, cap: 0x2FA36A, cloth: 0x2F6FD8 },
  { n: 4, x0: 16.6, z: -3.7, coat: 0xB8B4AC, silks: 0xD9602C, sleeve: 0xD9602C, cap: 0x23262E, cloth: 0xF2D24A },
  { n: 5, x0: 17.4, z: 0.9, coat: 0x2A2420, silks: 0xF6F3EA, sleeve: 0xC8302C, cap: 0xC8302C, cloth: 0x2FA36A },
  { n: 6, x0: 18.6, z: -1.7, coat: 0x7A4A2A, silks: 0x7A4FA0, sleeve: 0xF6F3EA, cap: 0x7A4FA0, cloth: 0x23262E },
  { n: 7, x0: 16.3, z: 2.3, coat: 0x8A5A34, silks: 0xE0459B, sleeve: 0xF6F3EA, cap: 0xE0459B, cloth: 0xF28C28, ls: true },   // the long shot, 100-1: it surges on the near side
];
const HORSES = HD.map(d => { const g = horse({ coat: d.coat, silks: d.silks, sleeve: d.sleeve, cap: d.cap, cloth: d.cloth, skin: SKIN[(d.n * 3) % SKIN.length] }); g.rotation.y = Math.PI; scene.add(g); return Object.assign({ g }, d); });
const FAV = HORSES[0], LS = HORSES[6];
const surge = (h, t) => h.ls ? 2.9 * sm(0.25, 1.45, t) : 0.25 * Math.sin(1.3 * t + h.n);
const horseX = (h, t) => h.x0 - sDist(t) - surge(h, t);
const noseX = (h, t) => horseX(h, t) - 1.7;
function updateHorses(t) {
  const sd = sDist(t);
  for (const h of HORSES) {
    const x = horseX(h, t), gone = x < -60; h.g.visible = !gone && t < T.b5;
    if (!h.g.visible) continue;
    const ph = 2 * Math.PI * (sd + surge(h, t)) / 3.4 + h.n * 1.7, gal = 0.4 + 0.6 * (1 - seg(t, 1.6, 3.6));
    h.g.position.set(x, 0.1 * gal * Math.abs(Math.sin(ph)), h.z + 0.25 * Math.sin(t * 0.7 + h.n));
    h.g.userData.body.rotation.z = 0.05 * gal * Math.sin(ph + 0.6);
    for (const l of h.g.userData.legs) l.rotation.z = 0.62 * gal * Math.sin(ph + l.userData.ph);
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
// your ticket (white with a magenta band) and your phone (it shows the jump at S10)
const ticket = (() => { const b = new GB(); b.box(0.03, 0.42, 0.28, 0xFBF8EE, 0, 0, 0); b.box(0.035, 0.11, 0.282, 0xE0459B, 0, 0.12, 0); const m = b.mesh(); m.castShadow = false; scene.add(m); return m; })();
const PHC = canvasTex(256, 448);
const phone = (() => { const g = new THREE.Group(), b = new GB(); b.box(0.03, 0.34, 0.18, 0x1C1E26, 0, 0, 0); g.add(b.mesh()); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.3), new THREE.MeshBasicMaterial({ map: PHC.tx, toneMapped: false })); s.rotation.y = Math.PI / 2; s.position.x = 0.017; g.add(s); scene.add(g); return g; })();
function drawPhone(t) {
  const g = PHC.g; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0B1024'; g.fillRect(0, 0, 256, 448);
  const P = [300, 296, 305, 299, 302, 297, 304, 300, 298, 303, 301, 299];
  const sy = v => 300 - (v - 300) * 3.2;
  for (let i = 1; i < P.length; i++) { const x = 18 + i * 17; g.fillStyle = P[i] >= P[i - 1] ? '#2FD27F' : '#FF5A4E'; g.fillRect(x - 5, sy(Math.max(P[i], P[i - 1])), 10, Math.max(4, Math.abs(P[i] - P[i - 1]) * 3.2)); }
  const jump = seg(t, T.chart10, T.chart10 + 0.6); g.fillStyle = '#2FD27F'; g.fillRect(222, sy(301) - 220 * jump, 22, 220 * jump + 4);
  ctext(g, '+25%', 128, 60, '900 54px JBM', jump > 0.5 ? '#2FD27F' : 'rgba(255,255,255,0.25)');
  PHC.tx.needsUpdate = true;
}

// ───────────────────────── confetti: torn tickets at the finish (S1) and tickets flying into the screen (S4)
const NCF = 150, cfR = rng(7903);
const CF = Array.from({ length: NCF }, () => ({ x: -16 + cfR() * 38, z: -7.4 - cfR() * 14, y0: 2 + cfR() * 6, vx: (cfR() - 0.5) * 2.4, vy: 2.5 + cfR() * 3.2, vz: (cfR() - 0.2) * 1.2, ph: cfR() * 6.28, d: cfR() * 0.5, mag: cfR() < 0.18 }));
const cfMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.22, 0.15), new THREE.MeshLambertMaterial({ color: 0xFFFFFF }), NCF); cfMesh.frustumCulled = false; cfMesh.castShadow = false; scene.add(cfMesh);
{ const c = new THREE.Color(); CF.forEach((p, i) => cfMesh.setColorAt(i, c.set(p.mag ? 0xF04AA8 : 0xFBF8EE))); }
const NFL = 70, flR = rng(7904);
const FL = Array.from({ length: NFL }, () => ({ x: -26 + flR() * 52, y: 2 + flR() * 8, z: -9 - flR() * 16, d: flR() * 1.2, tx: (flR() - 0.5) * 9, ty: (flR() - 0.5) * 5, mag: flR() < 0.35 }));
const flMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.04, 0.3, 0.2), new THREE.MeshLambertMaterial({ color: 0xFFFFFF }), NFL); flMesh.frustumCulled = false; flMesh.castShadow = false; scene.add(flMesh);
{ const c = new THREE.Color(); FL.forEach((p, i) => flMesh.setColorAt(i, c.set(p.mag ? 0xF04AA8 : 0xFBF8EE))); }
function updateConfetti(t) {
  for (let i = 0; i < NCF; i++) {
    const p = CF[i], u = t - T.finish - 0.25 - p.d;
    if (u < 0 || u > 3.6) { _s4.setScalar(0.001); _p4.set(0, -5, 0); }
    else { const y = p.y0 + p.vy * u - 1.1 * u * u; _p4.set(p.x + p.vx * u, Math.max(0.05, y), p.z + p.vz * u); _s4.setScalar(1 - seg(u, 3.0, 3.6)); }
    _e4.set(u * 5 + p.ph, u * 3, u * 4); _q4.setFromEuler(_e4); _m4.compose(_p4, _q4, _s4); cfMesh.setMatrixAt(i, _m4);
  }
  cfMesh.instanceMatrix.needsUpdate = true;
  for (let i = 0; i < NFL; i++) {
    const p = FL[i], u = seg(t, T.fly + p.d, T.fly + p.d + 1.4);
    if (u <= 0 || u >= 1) { _s4.setScalar(0.001); _p4.set(0, -5, 0); }
    else { const e = eio(u), tx = SCRX + p.tx, ty = SCRY + p.ty, tz = SCRZ + 0.3; _p4.set(lerp(p.x, tx, e), lerp(p.y, ty, e) + 5 * Math.sin(Math.PI * u), lerp(p.z, tz, e)); _s4.setScalar(1 - 0.6 * seg(u, 0.75, 1)); }
    _e4.set(u * 9 + i, u * 4, u * 6); _q4.setFromEuler(_e4); _m4.compose(_p4, _q4, _s4); flMesh.setMatrixAt(i, _m4);
  }
  flMesh.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── two giant coins over the track (S5-S6): a dollar on favourites comes back 95 cents, on 100-1 shots 39
const COIN_R = 1.8, COIN_TH = 0.3, COINY = 4.7, COINZ = -2.6, COINX = [-2.9, 2.9];
const coinMat = new THREE.MeshLambertMaterial({ color: 0xF7B500, emissive: 0xA86A00, emissiveIntensity: 0.45, side: THREE.DoubleSide });
const coinMatR = new THREE.MeshLambertMaterial({ color: 0xF7B500, emissive: 0xA86A00, emissiveIntensity: 0.45, side: THREE.DoubleSide });
const COINS = COINX.map((x, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(COIN_R, COIN_R, COIN_TH, 56), i ? coinMatR : coinMat); m.position.set(x, COINY, COINZ); m.castShadow = true; m.userData.k = 200; scene.add(m);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(COIN_R * 0.8, 0.07, 6, 48), new THREE.MeshLambertMaterial({ color: 0xFFD45A, emissive: 0xA86A00, emissiveIntensity: 0.3 })); rim.position.set(x, COINY, COINZ + COIN_TH / 2 + 0.02); scene.add(rim); m.userData.rim = rim; return m; });
function setPie(m, frac) {                                                          // the coin keeps frac of its face (a wedge is cut away from 12 o'clock)
  const k = Math.round(c01(frac) * 200); if (m.userData.k === k) return; m.userData.k = k; m.geometry.dispose();
  m.geometry = new THREE.CylinderGeometry(COIN_R, COIN_R, COIN_TH, 56, 1, false, Math.PI, Math.max(0.01, k / 200 * 2 * Math.PI)).rotateX(Math.PI / 2);
}
const coinOn = t => win(t, T.dollar - 0.25, T.rehook + 0.35, 0.3, 0.35);
const favFrac = t => 1 - 0.055 * eo(seg(t, T.n95, T.n95 + 0.55)), lsFrac = t => 1 - 0.61 * eo(seg(t, T.n39, T.n39 + 0.8));
function updateCoins(t) {
  const on = coinOn(t);
  COINS.forEach((m, i) => { const vis = on > 0.01; m.visible = m.userData.rim.visible = vis; if (!vis) return;
    const p = i ? back(seg(t, T.dollar - 0.05, T.dollar + 0.35)) : back(seg(t, T.dollar - 0.25, T.dollar + 0.15)), sc = Math.max(0.01, on * p);
    setPie(m, i ? lsFrac(t) : favFrac(t)); if (m.userData.k === 200) { m.geometry.dispose(); m.geometry = new THREE.CylinderGeometry(COIN_R, COIN_R, COIN_TH, 56).rotateX(Math.PI / 2); m.userData.k = 201; }
    const spin = 0.18 * Math.sin(t * 1.4 + i * 2);
    m.scale.setScalar(sc); m.rotation.set(0, spin, 0); m.position.y = COINY + 0.12 * Math.sin(t * 2 + i);
    m.userData.rim.scale.setScalar(sc); m.userData.rim.rotation.set(0, spin, 0); m.userData.rim.position.y = m.position.y; m.userData.rim.visible = (i ? lsFrac(t) : favFrac(t)) > 0.99;
  });
  coinMatR.color.setRGB(1, lerp(0.71, 0.45, seg(t, T.n39, T.n39 + 0.8)), lerp(0, 0.25, seg(t, T.n39, T.n39 + 0.8)));
}

// ───────────────────────── the big screen
const GREEN = '#2FD27F', RED = '#FF5A4E', AMB = '#FFC84A', MAG = '#F04AA8', BLUE = '#3B7FF0';
const ODDS = [['1', '2-1', BLUE], ['2', '5-2', '#E8C23A'], ['3', '4-1', '#2FA36A'], ['4', '6-1', '#D9602C'], ['5', '10-1', '#F6F3EA'], ['6', '20-1', '#9A6FD0'], ['7', '100-1', MAG]];
const CH = []; { const r = rng(7905); let p = 300; for (let i = 0; i < 26; i++) { p += (r() - 0.5) * 22; p = Math.max(255, Math.min(345, p)); CH.push(p); } }
function candles(g, x0, y0, w, h, n, lo, hi, last = 0) {
  const cw = w / (CH.length + 1), sy = v => y0 + h - (v - lo) / (hi - lo) * h;
  for (let i = 1; i < Math.min(n, CH.length); i++) { const o = CH[i - 1], c = CH[i], up = c >= o, x = x0 + i * cw;
    g.fillStyle = up ? GREEN : RED; g.fillRect(x - 2, sy(Math.max(o, c) + 8), 4, sy(Math.min(o, c) - 8) - sy(Math.max(o, c) + 8)); g.fillRect(x - cw * 0.32, sy(Math.max(o, c)), cw * 0.64, Math.max(4, sy(Math.min(o, c)) - sy(Math.max(o, c)))); }
  if (last > 0) { const o = CH[CH.length - 1], c = o * (1 + 0.25 * last), x = x0 + CH.length * cw; g.fillStyle = GREEN; g.fillRect(x - 3, sy(c + 10), 6, sy(o - 6) - sy(c + 10)); g.fillRect(x - cw * 0.4, sy(c), cw * 0.8, Math.max(4, sy(o) - sy(c))); return { x, y: sy(c), cw }; }
  return { x: x0 + CH.length * cw, y: sy(CH[CH.length - 1]), cw };
}
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));
function drawScreen(t) {
  const g = SCR.g, w = 1024, h = 585; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h);
  const m = t < T.finish ? 'odds' : t < T.turn - 0.05 ? 'result' : t < T.why - 0.05 ? 'turn' : t < T.b4 - 0.05 ? 'why' : t < T.b5 - 0.05 ? 'pool' : t < T.rehook - 0.05 ? 'study' : t < T.b8 - 0.05 ? 'chart' : t < T.b9 - 0.05 ? 'jump' : t < T.b10 - 0.05 ? 'month' : t < T.b11 - 0.05 ? 'crowd' : 'end';
  if (m === 'odds' || m === 'result') {
    ctext(g, 'RACE 7', 60, 52, '900 44px Figtree', AMB, 'left'); ctext(g, m === 'odds' ? 'TO WIN' : 'RESULT', w - 60, 52, '800 34px Inter', '#FFFFFF', 'right');
    if (m === 'odds') ODDS.forEach(([n, o, c], k) => { const y = 120 + k * 63, hl = n === '1' || n === '7'; g.fillStyle = hl ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.03)'; rr(g, 50, y - 26, w - 100, 54, 12); g.fill();
      g.fillStyle = c; rr(g, 70, y - 20, 70, 42, 8); g.fill(); ctext(g, n, 105, y + 1, '900 32px JBM', '#0B1024'); ctext(g, ['FAVOURITE', 'BIG RED', 'GREEN LANE', 'TANGO', 'SNOWFALL', 'VELVET', 'LONG SHOT'][k], 170, y + 1, '800 32px Inter', hl ? '#FFFFFF' : 'rgba(255,255,255,0.7)', 'left');
      ctext(g, o, w - 80, y + 1, '900 40px JBM', n === '7' ? MAG : n === '1' ? '#8FB8FF' : '#FFFFFF', 'right'); });
    else { const f = seg(t, T.finish, T.finish + 0.12), fl = 1 - seg(t, T.finish, T.finish + 0.5); g.fillStyle = `rgba(255,255,255,${(0.85 * fl).toFixed(3)})`; g.fillRect(0, 0, w, h);
      g.globalAlpha = f; [['1st', '7', 'LONG SHOT', MAG], ['2nd', '1', 'FAVOURITE', BLUE], ['3rd', '3', 'GREEN LANE', '#2FA36A']].forEach(([p, n, nm, c], k) => { const y = 150 + k * 92; ctext(g, p, 90, y, '900 44px Figtree', '#FFFFFF', 'left'); g.fillStyle = c; rr(g, 200, y - 30, 76, 60, 10); g.fill(); ctext(g, n, 238, y + 1, '900 40px JBM', '#0B1024'); ctext(g, nm, 310, y + 1, '800 40px Inter', '#FFFFFF', 'left'); });
      const pa = seg(t, T.finish + 0.9, T.finish + 1.2); g.globalAlpha = pa; rr(g, 140, 430, w - 280, 110, 55); g.fillStyle = MAG; g.fill(); ctext(g, '$1 ON 7 PAYS $101', w / 2, 486, '900 52px JBM', '#FFFFFF'); g.globalAlpha = 1; }
  }
  if (m === 'turn' || m === 'why') {                                               // the odds board becomes a price chart; its last candle is the long shot
    const u = seg(t, T.turn - 0.05, T.turn + 0.5), n = Math.floor(4 + 22 * u);
    const c = candles(g, 50, 70, w - 170, 420, n, 240, 400, seg(t, T.same2, T.same2 + 0.4));
    if (t > T.same2) { const a = seg(t, T.same2 + 0.2, T.same2 + 0.45); g.globalAlpha = a; g.strokeStyle = MAG; g.lineWidth = 6; rr(g, c.x - 40, c.y - 22, 80, 470 - c.y + 40, 14); g.stroke(); rr(g, c.x - 95, c.y - 92, 190, 60, 30); g.fillStyle = MAG; g.fill(); ctext(g, '100-1?', c.x, c.y - 61, '900 34px JBM', '#FFFFFF'); g.globalAlpha = 1; }
    if (m === 'why') { const a = seg(t, T.why, T.why + 0.3); g.globalAlpha = 0.75 * a; g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h); g.globalAlpha = a; ctext(g, 'WHY?', w / 2, h / 2, '900 150px Figtree', AMB); g.globalAlpha = 1; }
  }
  if (m === 'pool') {                                                               // the win pool: the crowd's money sets the odds; the long shot gets too much of it
    ctext(g, 'WHERE THE BETS GO', w / 2, 50, '800 36px Inter', AMB);
    const more = sm(T.crowd4, T.bets4 + 0.4, t), over = seg(t, T.over4, T.over4 + 0.3);
    const share = [0.31, 0.25, 0.18, 0.11, 0.07, 0.04, 0.0066 + 0.0034 * more];
    ODDS.forEach(([n, , c], k) => { const x = 90 + k * 138, bh = 360 * share[k] / 0.31, y = 470; g.fillStyle = c; g.globalAlpha = n === '7' ? 1 : 0.85; g.fillRect(x - 40, y - bh, 80, bh); g.globalAlpha = 1;
      ctext(g, n, x, y + 34, '900 34px JBM', '#FFFFFF');
      const odds = n === '7' ? (more < 0.5 ? '150-1' : '100-1') : ODDS[k][1]; ctext(g, odds, x, y - bh - 26, '800 28px JBM', n === '7' ? MAG : 'rgba(255,255,255,0.8)'); });
    if (over > 0) { const x = 90 + 6 * 138, p = 1 + 0.08 * Math.sin((t - T.over4) * 9); g.globalAlpha = over; g.save(); g.translate(x - 64, 250); g.scale(p, p); rr(g, -150, -46, 300, 92, 46); g.fillStyle = MAG; g.fill(); ctext(g, 'too much', 0, 2, '900 40px Figtree', '#FFFFFF'); g.restore(); g.globalAlpha = 1; }
  }
  if (m === 'study') {                                                              // the source of the coins' numbers
    const a = seg(t, T.b5, T.b5 + 0.3); g.globalAlpha = a; ctext(g, 'EVERY US RACE', w / 2, 150, '800 52px Inter', AMB); ctext(g, '1992–2001', w / 2, 270, '900 120px JBM', '#FFFFFF'); ctext(g, '6.4 MILLION STARTS', w / 2, 400, '800 50px Inter', 'rgba(255,255,255,0.85)');
    ctext(g, 'WIN BETS · WHAT $1 CAME BACK AS', w / 2, 500, '700 30px Inter', 'rgba(255,255,255,0.6)'); g.globalAlpha = 1;
  }
  if (m === 'chart' || m === 'jump') {                                              // the rehook: on a chart the long shot is a breakout; then the jump: +25% in a day
    const n = m === 'chart' ? Math.floor(4 + 22 * seg(t, T.rehook, T.rehook + 0.7)) : 26, last = m === 'chart' ? 0.5 * seg(t, T.looks, T.breakout7 + 0.2) : 0.5 + 0.5 * eo(seg(t, T.jumped, T.quarter + 0.35));
    const c = candles(g, 50, 60, w - 170, 440, n, 240, 400, last);
    if (m === 'chart' && t > T.breakout7 - 0.1) { const a = seg(t, T.breakout7 - 0.1, T.breakout7 + 0.15); g.globalAlpha = a; rr(g, c.x - 250, c.y - 96, 280, 66, 33); g.fillStyle = GREEN; g.fill(); ctext(g, 'BREAKOUT?', c.x - 110, c.y - 62, '900 38px Figtree', '#0B1024'); g.globalAlpha = 1; }
    if (m === 'jump' && t > T.jumped - 0.05) { const pct = Math.round(25 * eo(seg(t, T.jumped, T.quarter + 0.35))); ctext(g, `+${pct}%`, 300, 170, '900 150px JBM', GREEN); const a = seg(t, T.day8 - 0.1, T.day8 + 0.2); g.globalAlpha = a; ctext(g, 'IN ONE DAY', 300, 290, '900 54px Figtree', '#FFFFFF'); g.globalAlpha = 1; }
  }
  if (m === 'month') {                                                              // the month after: the calmest shares beat the biggest jumpers by about 1%
    ctext(g, 'THE MONTH AFTER', w / 2, 50, '800 36px Inter', AMB); ctext(g, 'US SHARES · 1962–2005', w / 2, 96, '700 28px Inter', 'rgba(255,255,255,0.7)');
    const base = 430, aJ = seg(t, T.jumpers, T.jumpers + 0.3), aC = seg(t, T.calmest, T.calmest + 0.3), grow = eo(seg(t, T.calmest, T.calmest + 0.7));
    g.strokeStyle = 'rgba(255,255,255,0.3)'; g.lineWidth = 3; g.beginPath(); g.moveTo(80, base); g.lineTo(w - 80, base); g.stroke();
    g.globalAlpha = 0.35 + 0.65 * aJ; ctext(g, 'BIGGEST JUMPERS', 350, base + 50, '800 30px Inter', '#FFFFFF'); g.globalAlpha = 0.35 + 0.65 * aC; ctext(g, 'CALMEST', 674, base + 50, '800 30px Inter', '#FFFFFF');
    g.globalAlpha = aJ; g.fillStyle = '#9AA2AE'; g.fillRect(250, base - 8, 200, 8); ctext(g, '0.0%', 350, base - 60, '900 64px JBM', '#C9CFDA');
    g.globalAlpha = aC; g.fillStyle = GREEN; g.fillRect(574, base - 230 * grow, 200, 230 * grow); ctext(g, '+1.0%', 674, base - 230 * grow - 50, '900 64px JBM', GREEN);
    const ag = seg(t, T.about9, T.about9 + 0.3); g.globalAlpha = ag; rr(g, 350 - 165, 220, 330, 64, 32); g.fillStyle = RED; g.fill(); ctext(g, '−1% A MONTH', 350, 253, '900 38px JBM', '#FFFFFF'); g.globalAlpha = 1;
  }
  if (m === 'crowd' || m === 'end') {                                               // the crowd's tickets: the long shot
    const a = m === 'crowd' ? seg(t, T.b10, T.b10 + 0.3) : 1 - 0.75 * seg(t, T.b11, T.b11 + 1.2), p = m === 'crowd' ? pop(t, T.overpays) || 0.82 : 1;
    g.globalAlpha = a; g.save(); g.translate(w / 2, 270); g.scale(p, p); g.fillStyle = MAG; rr(g, -330, -150, 660, 300, 40); g.fill(); g.fillStyle = '#FBF8EE'; rr(g, -300, -120, 600, 240, 28); g.fill();
    ctext(g, '7 · LONG SHOT', 0, -62, '800 44px Inter', '#0B1024'); ctext(g, '100-1', 0, 42, '900 120px JBM', MAG); g.restore();
    if (m === 'crowd' && t > T.overpays) { const ao = seg(t, T.overpays, T.overpays + 0.15), sc = 1.3 - 0.3 * eo(seg(t, T.overpays, T.overpays + 0.25)); g.globalAlpha = a * ao; g.save(); g.translate(w / 2 + 150, 330); g.rotate(-0.16); g.scale(sc, sc); g.strokeStyle = RED; g.lineWidth = 10; rr(g, -210, -56, 420, 112, 20); g.stroke(); ctext(g, 'OVERPAID', 0, 4, '900 76px Figtree', RED); g.restore(); }
    g.globalAlpha = 1;
  }
  SCR.tx.needsUpdate = true;
}

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame)
const packTg = t => { const x = (horseX(FAV, t) + horseX(LS, t)) / 2; return [x - 1.0, 1.4, -2.2]; };
const youP = () => [YOU0[0], 1.2, YOU0[1]];
const SCK = (d = 29, az = 0, el = 3, dn = -2.0) => ({ tg: [SCRX, SCRY, SCRZ], d, az, el, dn });
const CAM = [
  { t: 0, tg: [11.0, 1.3, -5.0], d: 18, az: 28, el: 10, dn: 4.0 },                                        // frame 0: the field coming past you, the stand behind
  { t: 1.0, tg: [7.6, 1.3, -4.6], d: 17.5, az: 22, el: 10, dn: 4.0, mv: 0 },
  { t: T.finish + 0.35, tg: [2.2, 1.4, -4.0], d: 17, az: 8, el: 9, dn: 4.0, mv: 4 },                         // beat 2: the long shot wins by a nose
  { t: T.finish + 1.15, tg: [7.2, 1.5, -7.3], d: 9.5, az: 12, el: 8, dn: 3.4, mv: 4 },                      // you hold your ticket up, tickets fly
  { t: T.turn - 0.1, tg: [7.4, 1.5, -7.4], d: 8.6, az: 14, el: 8, dn: 3.2 },
  { t: T.turn + 0.6, ...SCK(29, 0, 4), mv: 4 },                                                               // the turn: the odds board becomes a chart
  { t: T.why - 0.05, ...SCK(27.5, 2, 4) },
  { t: T.b4 + 0.55, tg: [0, 7.5, -12], d: 36, az: -6, el: 9, dn: 3.0, mv: 4 },                                 // "here's why": the stand, the screen, the crowd's bets
  { t: T.fly + 1.4, tg: [0, 8.5, -13], d: 32, az: -3, el: 8, dn: 2.4, mv: 1 },
  { t: T.chances + 0.2, tg: [0, 9.5, -13.5], d: 27, az: 0, el: 6, dn: 1.8, mv: 1 },                          // too much on the long shot
  { t: T.ten + 0.3, tg: [0, 9.2, -12.5], d: 28, az: 0, el: 5, dn: 1.8, mv: 1 },                               // every US race, 1992-2001
  { t: T.dollar - 0.35, tg: [0, 7.6, -3.8], d: 22, az: 0, el: -6.9, dn: 0, mv: 4 },                          // the two coins over the track, the screen above them
  { t: T.only, tg: [0, 7.6, -3.8], d: 21.3, az: 2, el: -6.9, dn: 0, mv: 1 },
  { t: T.shots6 + 0.2, tg: [0.4, 7.6, -3.8], d: 20.6, az: 4, el: -6.9, dn: 0, mv: 1 },
  { t: T.rehook + 0.6, ...SCK(29, -2, 3), mv: 4 },                                                            // the rehook: the screen, a breakout
  { t: T.b8 - 0.05, ...SCK(28, 0, 3) },
  { t: T.b8 + 0.55, ...SCK(26.5, 3, 2), mv: 4 },                                                              // the jump: +25% in a day
  { t: T.b9 - 0.05, ...SCK(26, 2, 2) },
  { t: T.b9 + 0.6, ...SCK(28.5, -2, 3), mv: 4 },                                                              // the month after
  { t: T.b10 - 0.1, ...SCK(27.5, -1, 3) },
  { t: T.overpays + 0.2, tg: [0, 8.5, -16], d: 36, az: 8, el: 7, dn: 2.0, mv: 4 },                            // the crowd raises its long-shot tickets under the screen
  { t: T.on10 - 0.05, tg: [0.5, 8.5, -16], d: 34.5, az: 10, el: 7, dn: 2.0 },
  { t: T.on10 + 0.75, tg: [YOU0[0], 1.5, YOU0[1]], d: 5.2, az: 18, el: 7, dn: 1.2, mv: 4 },                   // the crowd is you: your phone shows the jump
  { t: T.b11 - 0.05, tg: [YOU0[0], 1.5, YOU0[1]], d: 4.7, az: 14, el: 7, dn: 1.2 },
  { t: T.b11 + 0.9, tg: [YOU0[0] - 1.5, 1.0, YOU0[1] - 0.5], d: 12.5, az: 16, el: 14, dn: 12, mv: 4 },         // sunset: you at the rail under the last card
  { t: T.end + 0.3, tg: [YOU0[0] - 1.5, 1.0, YOU0[1] - 0.5], d: 11.8, az: 12, el: 14, dn: 12, mv: 1 },
  { t: DUR + 0.4, tg: [YOU0[0] - 1.4, 1.0, YOU0[1] - 0.5], d: 12.4, az: 8, el: 14, dn: 12 },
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

// ───────────────────────── overlay (captions, the board, chips, labels)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
{ const st = document.createElement('style'); st.textContent = `
.bub{font:800 30px/1 'Figtree',sans-serif;color:#1C1300;background:#FFFDF5;padding:14px 22px 13px;border-radius:26px;box-shadow:0 8px 22px rgba(5,7,20,.4);white-space:nowrap;}
.bub::after{content:'';position:absolute;left:50%;bottom:-14px;margin-left:-10px;border:10px solid transparent;border-top:12px solid #FFFDF5;border-bottom:0;}
.bub b{color:#C8307C;}
.tag.blue{background:#2F6FD8;border-color:#2F6FD8;color:#FFFFFF;} .tag.blue b{color:#FFFFFF;}
.tag.mag{background:#E0459B;border-color:#E0459B;color:#FFFFFF;} .tag.mag b{color:#FFFFFF;}
.tag.win{background:#1E9A50;border-color:#1E9A50;color:#FFFFFF;font-size:26px;}
.cval{font:900 84px/1 'JBM',monospace;letter-spacing:-3px;color:#1C1300;text-shadow:0 2px 0 rgba(255,240,200,.6);}
.cval.r{color:#FFFFFF;text-shadow:0 3px 0 rgba(90,10,10,.6),0 0 18px rgba(120,0,0,.5);}
`; document.head.appendChild(st); }
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null, brdEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl && e !== brdEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
const YMIN = SH ? 700 : 560;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 150) / 780) * 780 + 150, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);
const putB = (e, p, o, sc = 1) => place(e, c01((p[0] - 250) / 580) * 580 + 250, Math.min(1500, Math.max(YMIN, p[1])), p[2] ? o : 0, sc);
const chunks = [];
{
  let clause = []; let si = 0;
  const flush = () => { const n = clause.length; if (!n) return; const k = Math.ceil(n / 3); let i = 0; for (let c = 0; c < k; c++) { const size = Math.ceil((n - i) / (k - c)); chunks.push({ ws: clause.slice(i, i + size) }); i += size; } clause = []; };
  for (const w of TIM.words) { if (w.si !== si) { flush(); si = w.si; } clause.push(w); if (/[.,?!:][”"]?$/.test(w.t)) flush(); }
  flush();
  chunks.forEach(c => { c.s = c.ws[0].s - 0.07; c.e = c.ws[c.ws.length - 1].e; const f = Math.ceil(c.s * 30 - 1e-6); if (f > 0 && f % 240 === 0) c.s -= 1 / 30; });
  chunks[0].s = -1;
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
const markup = l => l.replace(/\*([^*]+)\*/g, '<em>$1</em>');
banEl = BAN ? mk('ban', (BAN.sub ? `<div class="s">${BAN.sub}</div>` : '') + `<div class="n">${BAN.lines.map(markup).join('\n')}</div>`) : null;

// ── the board (OPEN text = board): a live scoreboard at y 205-365 from frame 0 to the end. BOARD_PH lists its phases
// ({t, title, cells: [[label, value, cls]]}; a value may be a function of t; cls '' white, 'g' green, 'r' red, 'a' amber).
const toGo = t => `${Math.max(0, Math.round(Math.min(noseX(FAV, t), noseX(LS, t))))} m`;
const lsOdds = t => sm(T.crowd4, T.bets4 + 0.4, t) < 0.5 ? '150-1' : '100-1';
const money = (from, to, t0, t1) => t => { const v = lerp(from, to, eo(seg(t, t0, t1))); return v >= 0.995 ? '$1.00' : `${Math.round(v * 100)}¢`; };
const pct = t => `+${Math.round(25 * eo(seg(t, T.jumped, T.quarter + 0.35)))}%`;
const BOARD_PH = !BRD ? [] : [
  { t: -9, title: BRD.title, cells: [[BRD.cells[0][0], BRD.cells[0][1], ''], [BRD.cells[1][0], BRD.cells[1][1], ''], [BRD.cells[2][0], toGo, '']] },
  { t: T.finish, title: 'race 7 · result', cells: [['favourite', '2nd', ''], ['long shot', 'WON', 'g']] },
  { t: T.finish + 1.0, title: 'your ticket · long shot', cells: [['you bet', '$1', ''], ['it paid', '$101', 'g']] },
  { t: T.turn, title: 'your trade', cells: [['bet', '$1', ''], ['odds', '?', 'a']] },
  { t: T.odds4, title: 'the odds = the crowd’s bets', cells: [['favourite', '2-1', ''], ['long shot', lsOdds, '']] },
  { t: T.over4, title: 'the odds = the crowd’s bets', cells: [['favourite', '2-1', ''], ['long shot', '100-1', 'a']] },
  { t: T.ten, title: '$1 came back · US races 1992-2001', cells: [['favourite', '$1.00', ''], ['100-1 shot', '…', '']] },
  { t: T.n95, title: '$1 came back · US races 1992-2001', cells: [['favourite', money(1, 0.945, T.n95, T.n95 + 0.55), ''], ['100-1 shot', '…', '']] },
  { t: T.n39, title: '$1 came back · US races 1992-2001', cells: [['favourite', '95¢', ''], ['100-1 shot', money(1, 0.39, T.n39, T.n39 + 0.8), 'r']] },
  { t: T.chart7, title: 'on a chart', cells: [['looks like a', 'breakout', 'g']] },
  { t: T.jumped, title: 'your chart · one day', cells: [['jump', pct, 'g']] },
  { t: T.day8, title: 'your chart · one day', cells: [['jump', '+25%', 'g'], ['in', '1 day', '']] },
  { t: T.american9, title: 'the month after · US shares 1962-2005', cells: [['biggest jumpers', '…', ''], ['calmest', '…', '']] },
  { t: T.jumpers, title: 'the month after · US shares 1962-2005', cells: [['biggest jumpers', '0.0%', ''], ['calmest', '…', '']] },
  { t: T.calmest, title: 'the month after · US shares 1962-2005', cells: [['biggest jumpers', '0.0%', ''], ['calmest', '+1.0%', 'g']] },
  { t: T.track10, title: 'who overpays', cells: [['at the track', 'crowd', '']] },
  { t: T.on10, title: 'who overpays', cells: [['at the track', 'crowd', ''], ['on a chart', '…', '']] },
  { t: T.you10, title: 'who overpays', cells: [['at the track', 'crowd', ''], ['on a chart', 'YOU', 'a']] },
  { t: T.maybe, title: 'your ticket', cells: [['horse', '7', ''], ['odds', '100-1', '']] },
  { t: T.hundred11, title: 'your ticket', cells: [['horse', '7', ''], ['odds', '100-1', 'a']] },
];
BOARD_PH.forEach(p => { const f = Math.ceil(p.t * 30 - 1e-6); if (f > 0 && f % 240 === 0) p.t -= 1 / 30; });
if (BRD) { const st = document.createElement('style'); st.textContent = `
.sbd{z-index:6;width:920px;box-sizing:border-box;padding:16px 22px 18px;text-align:center;background:rgba(9,11,26,.9);border:2.5px solid rgba(255,210,122,.75);border-radius:28px;box-shadow:0 14px 40px rgba(5,7,20,.5);}
.sbd .t{font:800 22px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#FFD27A;white-space:nowrap;}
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
const chip = mk('chip', ''), chipA = mk('chip am', 'the same bet · on a chart');
const youTag = mk('tag am', 'you');
const favTag = mk('tag blue', 'favourite <b>2-1</b>'), lsTag = mk('tag mag', 'long shot <b>100-1</b>'), wonTag = mk('tag win', 'WON!');
const bub0 = mk('bub', '<b>100-1</b> — it came in!');
const coinV = [mk('cval', '$1'), mk('cval', '$1')], coinL = [mk('tag blue', 'favourites'), mk('tag mag', '100-1 shots')];
const rehookChip = mk('chip am', 'a breakout… or a long shot?');
const LSN = TIM.lesson, lcard = LSN ? mk('lcard', `<div class="k">${LSN.label || 'The lesson'}</div><div class="n"><span>${markup(LSN.lines[0])}</span>\n<span>${markup(LSN.lines[1] || '')}</span></div>` + (LSN.use ? `<div class="u">${LSN.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
  if (brdT && brdT.scrollWidth > 870) brdT.style.letterSpacing = '.1em';
}
const foot = document.getElementById('foot');
foot.textContent = 'Snowberg & Wolfers, J. Political Economy 2010: all US horse races 1992-2001, win bets. Bali, Cakici & Whitelaw, J. Financial Economics 2011:\nUS shares 1962-2005, sorted by their biggest one-day jump in a month. The race, its odds and the +25% chart are examples. Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };

function updateUI(t) {
  updateCaption(t);
  updateBoard(t);
  if (brdT) { const ph = BOARD_PH.find((p, i) => t >= p.t && (!BOARD_PH[i + 1] || t < BOARD_PH[i + 1].t)); brdT.style.letterSpacing = ph && ph.title.length > 30 ? '.1em' : '.2em'; }
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe, T.maybe + 0.4))).toFixed(3);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  if (brdEl) place(brdEl, W / 2, 205, 1, 1, '-50%', '0%');
  putW(youTag, proj(YOU0[0], 2.25, YOU0[1]), Math.max(win(t, -1, T.turn - 0.1, 0.01, 0.2), win(t, T.on10 + 0.4, T.b11 - 0.1, 0.2, 0.2), win(t, T.b11 + 0.9, DUR + 1, 0.3, 0.2)), 1);
  putW(favTag, proj(horseX(FAV, t) - 0.6, 3.05, FAV.z), win(t, -1, T.finish - 0.1, 0.01, 0.2), 1, 700, 1500);
  putW(lsTag, proj(horseX(LS, t) - 0.6, 3.05, LS.z), win(t, -1, T.finish - 0.1, 0.01, 0.2), 1, 700, 1500);
  putW(wonTag, proj(horseX(LS, t) - 0.6, 3.25, LS.z), win(t, T.finish + 0.05, T.finish + 0.75, 0.08, 0.2), pop(t, T.finish + 0.05), 700, 1500);
  putB(bub0, proj(YOU0[0], 2.95, YOU0[1]), win(t, T.finish + 0.75, T.turn - 0.15, 0.15, 0.2), pop(t, T.finish + 0.75));
  const con = coinOn(t);
  COINS.forEach((m, i) => { const p = proj(COINX[i], COINY + 0.15, COINZ + 0.3), v = i ? lsFrac(t) : favFrac(t), done = i ? t > T.n39 + 0.05 : t > T.n95 + 0.05;
    setTxt(coinV[i], v > 0.995 ? '$1' : `${Math.round(v * 100)}¢`); coinV[i].className = 'abs cval' + (i && done ? ' r' : '');
    putW(coinV[i], p, con, 1 + 0.12 * (done ? 1 - seg(t, i ? T.n39 + 0.8 : T.n95 + 0.55, (i ? T.n39 + 0.8 : T.n95 + 0.55) + 0.3) : 0), 560, 1560);
    putW(coinL[i], proj(COINX[i], COINY - COIN_R - 0.55, COINZ), con * seg(t, i ? T.only : T.favs - 0.1, (i ? T.only : T.favs - 0.1) + 0.25), 1, 560, 1560); });
  put(chipA, W / 2, 472, win(t, T.turn + 0.05, T.why + 0.1, 0.2, 0.2), pop(t, T.turn + 0.05));
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of []) { const oo = win(t, a, b, 0.2, 0.2); if (oo > co) { co = oo; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co * (t > T.maybe ? 0 : 1), cp);
  put(rehookChip, W / 2, 412, win(t, T.rehook + 0.15, T.b8 + 0.3, 0.18, 0.2), pop(t, T.rehook + 0.15));
  if (lcard) { lL2.style.opacity = seg(t, T.hundred11 - 0.25, T.hundred11 + 0.05).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 940, seg(t, T.maybe2 - 0.1, T.maybe2 + 0.2), pop(t, T.maybe2 - 0.1)); }
}

// ───────────────────────── one frame
const _hold = new THREE.Vector3(), _ax = new THREE.Vector3(0, 1, 0);
function pose(g, x, z, f, t, ph, o = {}) {
  const ud = g.userData, ch = o.cheer || 0;
  g.position.set(x, 0.015 * Math.abs(Math.sin(t * 2 + ph)) + 0.2 * ch * Math.abs(Math.sin((t - T.finish) * 7.5 + ph)), z); g.rotation.y = f;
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
  drawScreen(t); updateCrowd(t); updateHorses(t); updateConfetti(t); updateCoins(t);
  const ch = win(t, T.finish + 0.05, T.turn - 0.2, 0.1, 0.4);
  // you: watching the field, then the ticket up when your long shot wins; you look at your phone on "the crowd is you"; at sunset you stay
  const yf = faceTo(0.12, 1), phoneOn = win(t, T.on10 - 0.2, DUR + 1, 0.3, 0.1), tkUp = ch;
  pose(youG, YOU0[0], YOU0[1], yf + 0.5 * phoneOn, t, 0.3, { cheer: 0, a1: lerp(0.35 + 2.3 * tkUp, 1.25, phoneOn), a2: lerp(0.2 + 0.4 * tkUp, 1.0, phoneOn) });
  youG.position.y += 0.2 * tkUp * Math.abs(Math.sin((t - T.finish) * 7));
  { const f = youG.rotation.y; _hold.set(0.3 + 0.12 * tkUp, 0.95 + 1.45 * tkUp - 0.1 * phoneOn, 0.34 + 0.1 * tkUp).applyAxisAngle(_ax, f); ticket.position.set(YOU0[0] + _hold.x, youG.position.y + _hold.y, YOU0[1] + _hold.z); ticket.rotation.set(0, f, 0.2 * Math.sin(t * 9) * tkUp);
    _hold.set(0.42, 1.22, -0.18).applyAxisAngle(_ax, f); phone.position.set(YOU0[0] + _hold.x, youG.position.y + _hold.y, YOU0[1] + _hold.z); phone.rotation.set(0, f + 0.35, -0.5); phone.visible = phoneOn > 0.05; phone.scale.setScalar(Math.max(0.01, phoneOn)); if (phone.visible) drawPhone(t); }
  YOU_MAT.emissiveIntensity = 0.12 + 0.45 * glow + 0.25 * win(t, T.you10 - 0.1, T.b11 + 0.4, 0.15, 0.4);
  youRing.position.set(YOU0[0], 0.04, YOU0[1]); youRing.scale.setScalar(1.05 + 0.07 * Math.sin(t * 5));
  youLight.position.set(YOU0[0] + 0.8, 2.8, YOU0[1] + 1.6); youLight.intensity = 9 * glow + 6 * win(t, T.you10 - 0.1, T.b11 + 0.4, 0.15, 0.4);
  // the rail crowd: watch the field, jump at the finish (most tear their tickets), wave tickets for the crowd's bets, go home at sunset
  const leave = eo(seg(t, T.b11 + 0.3, DUR));
  RAIL.forEach((p, i) => { const go = leave * (i % 2 ? 1 : 0.8), bet = win(t, T.crowd4 - 0.1, T.chances, 0.2, 0.3) * (i % 3 === 0 ? 1 : 0);
    pose(p.g, p.x + (i % 2 ? 1 : -1) * 5 * go, p.z - 6 * go, go > 0.02 ? faceTo(i % 2 ? 1 : -1, -1.2) : faceTo((7 - p.x) * 0.02, 1), t, p.ph, { cheer: (i % 4 === 1 ? 1 : 0.6) * ch, up: bet > 0.3 && t < T.b5 }); });
  const S2 = 26;
  sun.target.position.set(camTg.x, 0, camTg.z); sun.position.set(camTg.x + sd[0] * 120, sd[1] * 120, camTg.z + sd[2] * 120);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  scrM.color.setScalar(1 - 0.12 * glow);
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[-XST, XST, tierZ(NTIER - 1) - 1, ZS + 0.3, 0, 17.5, 'stand'], [SCRX - SCRW / 2 - 0.5, SCRX + SCRW / 2 + 0.5, SCRZ - 0.8, SCRZ + 0.6, SCRY - SCRH / 2 - 0.5, SCRY + SCRH / 2 + 0.5, 'screen'], [-0.5, 0.5, ZR - 0.8, ZR + 0.2, 0, 5.2, 'post']];
  for (const [x, z] of [YOU0, ...RAILP]) boxes.push([x - 0.4, x + 0.4, z - 0.4, z + 0.4, 0, 1.9, 'person']);
  for (const i of [0, 1]) boxes.push([COINX[i] - COIN_R, COINX[i] + COIN_R, COINZ - 0.5, COINZ + 0.5, COINY - COIN_R, COINY + COIN_R, 'coin']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) {
      if (nm === 'coin' && coinOn(t) < 0.05) continue;
      if (c.x > x0 - 0.3 && c.x < x1 + 0.3 && c.z > z0 - 0.3 && c.z < z1 + 0.3 && c.y > y0 - 0.3 && c.y < y1 + 0.3) { hit = nm; break; } }
    if (!hit) for (const h of HORSES) { const x = horseX(h, t); if (t < T.b5 && Math.abs(c.x - x) < 1.8 && Math.abs(c.z - h.z) < 0.8 && c.y < 2.8) { hit = 'horse'; break; } }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt; window.CAMERA = camera; window.SCENE = scene;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', board: BOARD_PH.slice(1).map(p => r3(p.t)), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '900 150px Figtree', '900 54px Figtree', '900 44px Figtree', '900 40px Figtree', '900 38px Figtree', '800 30px Figtree', '800 58px JBM', '900 150px JBM', '900 120px JBM', '900 84px JBM', '900 64px JBM', '900 54px JBM', '900 52px JBM', '900 40px JBM', '900 38px JBM', '900 34px JBM', '900 32px JBM', '800 28px JBM', '800 22px Inter', '700 19px Inter', '800 52px Inter', '800 50px Inter', '800 44px Inter', '800 40px Inter', '800 36px Inter', '800 34px Inter', '800 32px Inter', '800 30px Inter', '700 30px Inter', '700 28px Inter', '700 22px Inter', '500 18px Inter', '900 80px Fraunces'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
