// Five More Minutes (episode 66, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: an apartment block cut open like a doll's house on a sunny morning. Nine bedrooms over a café; alarm clocks
// ring, arms come out from under the blankets and hit snooze, "Zz" floats up; a jogger, a dog walker and a bus go by. You sleep in the top
// middle room (amber blanket). At 1.5 s every alarm in the building rings at once and every hand hits snooze. At the turn the big screen on the
// roof becomes your trade: BUY, a TARGET at +5% and a STOP at -5% with an alarm clock on it. The night you (a pale ghost) sets the alarm; the
// morning you hits snooze. 56% of 3 million nights ended in a snooze (a panel). The price falls to the stop: your clock rings with it, you hit
// snooze and the stop slides to -10%; the price comes back to the target. Six trades with the stop snoozed four times: five reach the target,
// the sixth falls to -25%, and the five wins slide into that one loss (TOTAL 0). The neighbours get up and leave one by one; by the end you are
// the only one still in bed, the sun is high, and the stop on the screen has become a big SNOOZE button.
import * as THREE from 'three';
import { SKIN, rng, GB, person, athlete, runner, bus, dog, lamp, bushTree } from './kit.js';

// ───────────────────────── basics
const W = 1080, H = 1920, QP = new URLSearchParams(location.search);
const TIM = window.TIMING;
const S = i => TIM.sentences[i - 1].s, E = i => TIM.sentences[i - 1].e;
const strip = s => s.replace(/[.,?!:']/g, '').toLowerCase();
function wt(si, text, nth = 0) { const ws = TIM.words.filter(w => w.si === si && strip(w.t) === strip(text)); if (!ws[nth]) throw new Error('no word ' + si + ' ' + text); return ws[nth].s; }
const DUR = TIM.duration + 1.25; window.DUR = DUR;
const c01 = x => x < 0 ? 0 : x > 1 ? 1 : x, lerp = (a, b, u) => a + (b - a) * u;
const sm = (a, b, x) => { const u = c01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eo = x => 1 - Math.pow(1 - x, 3);
const back = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const seg = (t, a, b) => c01((t - a) / (b - a));
const win = (t, a, b, fi = .25, fo = .25) => Math.min(seg(t, a, a + fi), 1 - seg(t, b, b + fo));
const R = rng(20261266);
const OPEN = Object.assign({ words: 'question', text: 'banner', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                    // every alarm in the building rings at once; every hand hits snooze
  alarm1: wt(1, 'alarm') - 0.1, know1: wt(1, 'know') - 0.1, snooze1: wt(1, "you'll") - 0.05,
  turn: S(2) - 0.05, same: wt(2, 'same') - 0.1, stop2: wt(2, 'stop-loss') - 0.1,    // the turn: the screen on the roof becomes your trade
  why: S(3) - 0.05,
  b4: S(4) - 0.05, sets4: wt(4, 'sets') - 0.1, night4: wt(4, 'night') - 0.1, isnt4: wt(4, "isn't") - 0.1, hears4: wt(4, 'hears') - 0.1,
  b5: S(5) - 0.05, bed5: wt(5, 'bed') - 0.1, wins5: wt(5, 'wins') - 0.1, half5: wt(5, 'half') - 0.1, million5: wt(5, 'million') - 0.1, nights5: wt(5, 'nights') - 0.1, snooze5: wt(5, 'snooze') - 0.1,
  b6: S(6) - 0.05, stop6: wt(6, 'stop') - 0.1, calmly6: wt(6, 'calmly') - 0.1, price6: wt(6, 'price') - 0.1, there6: wt(6, 'there') - 0.1, loss6: wt(6, 'loss') - 0.1, now6: wt(6, 'now') - 0.1,
  b7: S(7) - 0.05, move7: wt(7, 'move') - 0.1, little7: wt(7, 'little') - 0.1,
  rehook: S(8) - 0.05, most8: wt(8, 'most') - 0.1, price8: wt(8, 'price') - 0.1, comes8: wt(8, 'comes') - 0.1, back8: wt(8, 'back') - 0.1,
  b9: S(9) - 0.05, four9: wt(9, 'four') - 0.1, win9: wt(9, 'win') - 0.1, five9: wt(9, 'five') - 0.1, trades9: wt(9, 'trades') - 0.1, six9: wt(9, 'six') - 0.1,
  b10: S(10) - 0.05, sixth10: wt(10, 'sixth') - 0.1, loses10: wt(10, 'loses') - 0.1, p25: wt(10, '25%') - 0.1, all10: wt(10, 'All') - 0.1, wins10: wt(10, 'wins') - 0.1, gone10: wt(10, 'gone') - 0.1,
  b11: S(11) - 0.05, minutes11: wt(11, 'minutes') - 0.1, much11: wt(11, 'much') - 0.1, neither11: wt(11, 'Neither') - 0.1, percent11: wt(11, 'percent') - 0.1,
  b12: S(12) - 0.05, maybe1: wt(12, 'Maybe', 0) - 0.1, stoploss12: wt(12, 'stop-loss') - 0.1, maybe2: wt(12, 'Maybe', 1) - 0.1, snooze12: wt(12, 'snooze') - 0.1, button12: wt(12, 'button') - 0.1,
  end: E(12),
};
T.use = T.end + 0.3;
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
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 700; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  MORNING: P(0x5AA0E0, 0xB4DAF2, 0xFFE6BE, 0xF4E4CC, 0xFFDDA8, 3.1, 0xD8E8FF, 0xC89A6A, 1.75, 0, 0, 30, 20, 0xFFF1D0, 40),
  DAY: P(0x2B8BDD, 0x84C4EE, 0xF2EEDC, 0xE6E8E2, 0xFFF6E2, 3.5, 0xD4EAFF, 0xC8B08A, 1.85, 0, 0, 14, 56, 0xFFFBEA, 34),
};
// one morning: early sun at the start; it climbs while you keep snoozing (high and white at the end)
const SKY = [[0, 'MORNING'], [T.b9, 'MORNING'], [T.b12 + 1.0, 'DAY'], [DUR + 1, 'DAY']];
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

// ───────────────────────── canvas helpers
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return { cv, g: cv.getContext('2d'), tx }; }
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const ctext = (g, s, x, y, font, col, al = 'center') => { g.font = font; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };

// ───────────────────────── the street (the camera looks toward -z at the building; +x is to the right of the frame)
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x8FB068 })); floor.receiveShadow = true; scene.add(floor);
const world = new GB();
world.box(120, 0.05, 3.4, 0xD8D3C8, 0, 0.025, 3.6);                                  // pavement in front of the block
world.box(120, 0.03, 7.2, 0x4E525A, 0, 0.015, 8.9);                                  // the road
for (let x = -60; x < 60; x += 4) world.box(2.2, 0.035, 0.18, 0xF2EEE2, x + 1.1, 0.03, 8.9);   // centre dashes
world.box(120, 0.05, 3.0, 0xD8D3C8, 0, 0.025, 14.0);                                 // far pavement
world.box(120, 0.18, 0.2, 0xB9B4A8, 0, 0.09, 5.3); world.box(120, 0.18, 0.2, 0xB9B4A8, 0, 0.09, 12.5);   // kerbs

// ───────────────────────── the apartment block, cut open at the front (three bedroom floors over a café)
const CW = 3.9, WT = 0.22, BW = 3 * CW + 4 * WT;
const colX = c => (c - 1) * (CW + WT);
const GF = 3.3, FH = 3.1, SLAB = 0.25, YF = r => GF + r * FH, ROOF = YF(3);
const ZB = -1.8, ZF = 1.85, DEP = ZF - ZB;
const STUCCO = 0xEFE3CF, STUCCO2 = 0xE3D3BA, BAND = 0xC96F4A;
world.box(BW, ROOF, 0.3, STUCCO2, 0, ROOF / 2, ZB - 0.15);                             // back wall
for (let k = 0; k <= 3; k++) { const x = -BW / 2 + WT / 2 + k * (CW + WT); world.box(WT, ROOF, DEP, k % 3 === 0 ? STUCCO : 0xE9DCC6, x, ROOF / 2, (ZB + ZF) / 2); }   // side and party walls
for (let r = 0; r <= 3; r++) { world.box(BW, SLAB, DEP + 0.16, 0xDCCDB4, 0, YF(r) - SLAB / 2, (ZB + ZF) / 2 + 0.08); world.box(BW + 0.12, 0.3, 0.14, BAND, 0, YF(r) - 0.15, ZF + 0.1); }   // floors, terracotta bands
world.box(BW + 0.12, 0.55, 0.22, STUCCO, 0, ROOF + 0.27, ZF);                          // roof parapet
world.box(BW, 0.12, DEP, 0xC8BBA4, 0, 0.06, (ZB + ZF) / 2);                             // ground-floor floor
// the café (left), the entrance (middle), a flower shop (right)
{ const x0 = colX(0), x1 = colX(1), x2 = colX(2);
  world.box(CW, GF - SLAB, 0.06, 0xF4E0C2, x0, (GF - SLAB) / 2, ZB + 0.03); world.box(CW, GF - SLAB, 0.06, 0xDCE8E0, x1, (GF - SLAB) / 2, ZB + 0.03); world.box(CW, GF - SLAB, 0.06, 0xF4D8DE, x2, (GF - SLAB) / 2, ZB + 0.03);
  world.box(2.6, 1.0, 0.7, 0x8A5A3A, x0 - 0.4, 0.5, -1.1); world.box(2.7, 0.08, 0.8, 0xEDE6D6, x0 - 0.4, 1.04, -1.1);   // café counter
  world.box(0.5, 0.5, 0.4, 0x3A3F48, x0 - 1.2, 1.33, -1.25); world.box(0.32, 0.08, 0.32, 0xC9CED6, x0 - 1.2, 1.6, -1.25);  // coffee machine
  for (const [tx, tz] of [[x0 - 0.6, 0.9], [x0 + 1.1, 0.6]]) { world.cyl(0.42, 0.42, 0.05, 12, 0xF4EFE6, tx, 0.78, tz); world.cyl(0.05, 0.05, 0.76, 6, 0x4A4E58, tx, 0.38, tz); }
  world.box(1.3, 2.3, 0.08, 0x6B4A32, x1, 1.15, ZB + 0.08); world.box(0.08, 0.1, 0.1, 0xE2B24A, x1 + 0.45, 1.1, ZB + 0.14);  // the entrance door
  for (let k = 0; k < 6; k++) world.box(0.28, 0.2, 0.22, 0xB8BEC8, x1 + 1.0 + (k % 2) * 0.3, 1.2 + Math.floor(k / 2) * 0.24, ZB + 0.15);   // letter boxes
  for (let k = 0; k < 7; k++) { const fx = x2 - 1.5 + k * 0.5; world.cyl(0.16, 0.12, 0.3, 7, 0xB0684A, fx, 0.15 + (k % 2) * 0.5, -1.2 + (k % 3) * 0.6); world.ball(0.22, 1, [0xE8508A, 0xF7D24A, 0xE0342C, 0x9A6AD0][k % 4], fx, 0.45 + (k % 2) * 0.5, -1.2 + (k % 3) * 0.6); }
  for (let i = 0; i < 9; i++) world.box(CW / 9 - 0.03, 0.12, 0.9, i % 2 ? 0xF6F1E6 : 0xD8473A, x0 - CW / 2 + (i + 0.5) * CW / 9, GF - 0.55, ZF + 0.45, -0.35, 0, 0);   // striped awning over the café
}
// every bedroom: a wall colour, a wooden floor, a window, a rug, a wardrobe
const WALLC = [0xF2D7C4, 0xD6E6F2, 0xE2F0D8, 0xF4E6C6, 0xE6DCF2, 0xF6D6D6, 0xD8EEEA, 0xF7E3B5, 0xDDE3F0];
const ROOMS = [];
for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
  const X = colX(c), Y = YF(r), i = r * 3 + c;
  world.box(CW, FH - SLAB, 0.05, WALLC[i], X, Y + (FH - SLAB) / 2, ZB + 0.03);
  world.box(CW, 0.03, DEP - 0.1, 0xC79A6A, X, Y + 0.015, (ZB + ZF) / 2);
  world.box(1.1, 0.8, 0.04, 0xFFFFFF, X - 0.45, Y + 1.95, ZB + 0.06); world.box(0.96, 0.66, 0.05, 0xBFE0F4, X - 0.45, Y + 1.95, ZB + 0.08);   // window over the bed
  world.box(0.05, 0.66, 0.06, 0xFFFFFF, X - 0.45, Y + 1.95, ZB + 0.1);
  world.box(0.86, 2.05, 0.05, 0x7A5236, X + 1.45, Y + 1.03, ZB + 0.06); world.box(0.07, 0.07, 0.06, 0xE2B24A, X + 1.15, Y + 1.0, ZB + 0.1);   // the door out (back, right)
  world.box(1.6, 0.02, 1.1, [0xC8423A, 0x2F6FB8, 0x4C9A62, 0xE09A2B][i % 4], X + 0.9, Y + 0.035, 0.55);            // rug
  if (i !== 2 && i !== 6) { world.box(0.8, 1.8, 0.5, 0xB08A62, X + 0.45, Y + 0.9, ZB + 0.3); world.box(0.03, 1.6, 0.02, 0x6B4A32, X + 0.45, Y + 0.95, ZB + 0.56); }   // wardrobe
  world.cyl(0.18, 0.12, 0.12, 8, 0xFFF6D8, X, Y + FH - SLAB - 0.08, 0);                                      // ceiling lamp
  ROOMS.push({ r, c, i, X, Y });
}
// the screen on the roof (a canvas), on two legs
const SCRW = 6.8, SCRH = 4.25, SCRY = ROOF + 0.5 + SCRH / 2, SCRZ = -0.7;
{ const fr = new GB(); fr.box(SCRW + 0.7, SCRH + 0.7, 0.5, 0x23262E, 0, SCRY, SCRZ - 0.3); for (const x of [-SCRW / 3, SCRW / 3]) fr.box(0.45, 0.8, 0.45, 0x4A4E58, x, ROOF + 0.4, SCRZ - 0.4); scene.add(fr.mesh()); }
const SCR = canvasTex(1024, 640);
const scrM = new THREE.MeshBasicMaterial({ map: SCR.tx, toneMapped: false, fog: false });
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCRW, SCRH), scrM); screen.position.set(0, SCRY, SCRZ + 0.0); scene.add(screen);
const scrPt = (cx, cy) => [(cx / 1024 - 0.5) * SCRW, SCRY + (0.5 - cy / 640) * SCRH, SCRZ + 0.05];
// the blocks next door
{ const nb = new GB();
  const block = (x, w, h, col, win) => { nb.box(w, h, 9, col, x, h / 2, -2.6); for (let y = 2.2; y < h - 1; y += 3.1) for (let k = 0; k < Math.floor(w / 2.4); k++) nb.box(1.2, 1.5, 0.1, win, x - w / 2 + 1.3 + k * 2.4, y + 0.6, 1.95); nb.box(w + 0.3, 0.5, 9.3, 0xD9D0C0, x, h + 0.25, -2.6); };
  block(-BW / 2 - 5.2, 10, 15.5, 0xC9D6E2, 0x7A9AB8); block(BW / 2 + 5.0, 9.6, 11.2, 0xE8C7A6, 0x8AA6BE); block(-BW / 2 - 15.8, 11, 12, 0xD7E2C8, 0x7A9AB8); block(BW / 2 + 15.0, 10, 17, 0xE2D0E4, 0x7A9AB8);
  scene.add(nb.mesh()); }
scene.add(world.mesh());
// trees and lamps on the pavement
for (const [x, z, h] of [[-9.4, 3.9, 5.2], [9.2, 3.9, 4.8], [-19, 3.9, 5.0], [18.5, 3.9, 5.4], [-14, 14.3, 4.6], [15, 14.3, 4.4]]) { const tr = bushTree(h, rng(Math.round(x * 10 + z))); tr.position.set(x, 0, z); scene.add(tr); }
for (const x of [-14, 13.5]) { const l = lamp(5.6); l.position.set(x, 0, 4.9); l.rotation.y = Math.PI / 2; scene.add(l); }

// ───────────────────────── beds, sleepers and alarm clocks
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3();
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const ringTex = (() => { const ct = canvasTex(256, 160), g = ct.g; g.strokeStyle = '#1C1C24'; g.lineCap = 'round';
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { g.lineWidth = 10 - k * 2; g.beginPath(); g.arc(128 + s * 30, 92, 34 + k * 22, s > 0 ? -0.6 : Math.PI - 0.6 + 1.2 - 1.2, s > 0 ? 0.6 : Math.PI + 0.6); g.stroke(); }
  ct.tx.needsUpdate = true; return ct.tx; })();
const zzTex = (() => { const ct = canvasTex(256, 192), g = ct.g; g.lineJoin = 'round';
  const z = (x, y, s) => { g.font = `900 ${s}px Figtree, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = s * 0.16; g.strokeStyle = '#1B2A48'; g.strokeText('Z', x, y); g.fillStyle = '#FFFFFF'; g.fillText('Z', x, y); };
  z(78, 130, 96); z(160, 76, 70); z(214, 36, 46); ct.tx.needsUpdate = true; return ct.tx; })();
function clockGroup(col) {
  const g = new THREE.Group(), b = new GB();
  b.cyl(0.17, 0.17, 0.11, 20, col, 0, 0.21, 0, Math.PI / 2, 0, 0);
  b.cyl(0.145, 0.145, 0.02, 20, 0xFBFAF4, 0, 0.21, 0.056, Math.PI / 2, 0, 0);
  for (const s of [-1, 1]) { b.ball(0.075, 1, 0xC9CED6, s * 0.105, 0.37, 0, 1, 0.75, 1); b.cyl(0.012, 0.012, 0.1, 4, 0x6A707C, s * 0.1, 0.03, 0, 0, 0, s * 0.35); }
  b.box(0.03, 0.06, 0.03, 0x6A707C, 0, 0.38, 0); b.cyl(0.03, 0.03, 0.04, 8, 0x2A2E36, 0, 0.405, 0);
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; b.box(0.012, k % 3 ? 0.012 : 0.028, 0.01, 0x1C1C22, Math.sin(a) * 0.12, 0.21 + Math.cos(a) * 0.12, 0.068); }
  g.add(b.mesh());
  const hand = (len, w) => { const h = new GB(); h.box(w, len, 0.012, 0x1C1C22, 0, len / 2 - 0.015, 0); const m = new THREE.Mesh(h.geo(), new THREE.MeshLambertMaterial({ vertexColors: true })); m.position.set(0, 0.21, 0.072); g.add(m); return m; };
  const hr = hand(0.07, 0.016), mn = hand(0.105, 0.011);
  const ring = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTex, transparent: true, depthWrite: false, opacity: 0 })); ring.scale.set(1.0, 0.64, 1); ring.position.set(0, 0.3, 0.05); g.add(ring);
  g.userData = { hr, mn, ring }; return g;
}
const setClock = (C, hh, mm) => { C.userData.mn.rotation.z = -mm / 60 * Math.PI * 2; C.userData.hr.rotation.z = -((hh % 12) + mm / 60) / 12 * Math.PI * 2; };
const ARMG = (() => { const b = new GB(); b.cyl(0.055, 0.05, 0.7, 6, 0xFFFFFF, 0.35, 0, 0, 0, 0, Math.PI / 2); b.ball(0.075, 0, 0xFFFFFF, 0.72, 0, 0, 1, 0.8, 1); return b.geo(); })();
// the plan for every room: 'sleep' (rings and snoozes, then gets up and leaves at `up`), 'teeth' and 'stretch' (already up, leave at `up`), 'you'
const PLAN = [
  { kind: 'sleep', rings: [[-1.2, 0.85], [1.5, 2.25], [7.4, 8.3]], up: 16.6, blanket: 0x3FA7E0, clock: 0x2FA39A },
  { kind: 'sleep', rings: [[1.5, 2.55], [11.2, 12.0]], up: 19.0, blanket: 0x9A6AD0, clock: 0xC8423A },
  { kind: 'teeth', up: 13.2 },
  { kind: 'sleep', rings: [[1.5, 2.1], [12.6, 13.4]], up: 21.6, blanket: 0x4CC38A, clock: 0x2F6FB8 },
  { kind: 'sleep', rings: [[1.5, 2.7], [14.4, 15.1]], up: 23.4, blanket: 0xE8508A, clock: 0xF2B530 },
  { kind: 'sleep', rings: [[-0.6, 1.25], [1.5, 2.35], [9.0, 9.9]], up: 26.0, blanket: 0x2F6FB8, clock: 0xC8423A },
  { kind: 'stretch', up: 18.2 },
  { kind: 'you', blanket: 0xF7A600, clock: 0xD83A34 },
  { kind: "sleep", rings: [[1.5, 2.45], [13.6, 14.5]], up: 28.2, blanket: 0x2FB8B0, clock: 0x2FA39A },
];
// your alarm: the big ring at 1.5 s; S4 "hears it" -> S5 "wins"; S6 "gets there" -> S7 "move"; S11 "minutes" -> "much"; "Neither" -> "percent"
const YOUR_RINGS = [[1.5, 2.45], [T.hears4 - 0.05, T.wins5 + 0.05], [T.there6 - 0.05, T.move7 + 0.05], [T.minutes11 - 0.45, T.much11 + 0.05], [T.neither11 - 0.05, T.percent11 + 0.1]];
PLAN[7].rings = YOUR_RINGS;
const PEOPLE_UP = [];
function addUp(room, kind) {
  const a = athlete({ top: [0x5E9E5A, 0x3B6FB8, 0xE8508A][room.i % 3], shorts: 0x2A2E3A, skin: SKIN[(room.i + 2) % SKIN.length], hair: [0x2A1E16, 0x6B4A2E, 0x1C1C22][room.i % 3] });
  a.position.set(room.X + 0.5, room.Y, -0.45); a.rotation.y = -Math.PI / 2; scene.add(a);
  let brush = null; if (kind === 'teeth') { const bb = new GB(); bb.box(0.03, 0.2, 0.03, 0x3FA7E0, 0, 0, 0); bb.box(0.04, 0.05, 0.05, 0xF4F4F4, 0, 0.1, 0); brush = new THREE.Mesh(bb.geo(), new THREE.MeshLambertMaterial({ vertexColors: true })); a.userData.armR.add(brush); brush.position.set(0.0, -0.68, 0.0); }
  const p = { a, room, kind, brush }; PEOPLE_UP.push(p); return p;
}
for (const room of ROOMS) {
  const pl = PLAN[room.i], X = room.X, Y = room.Y; room.plan = pl;
  if (pl.kind === 'teeth' || pl.kind === 'stretch') { room.up = addUp(room, pl.kind); const mm = new GB(); mm.box(0.6, 0.8, 0.04, 0xCFE6F0, X + 0.45, Y + 1.45, ZB + 0.08); mm.box(0.68, 0.88, 0.03, 0xFFFFFF, X + 0.45, Y + 1.45, ZB + 0.06); scene.add(mm.mesh()); }
  // the bed (head at the back wall, feet toward you), a bedside table on its left
  const bx = X - 0.45, b = new GB();
  b.box(1.36, 0.36, 2.1, 0x8A5A3A, bx, Y + 0.18, -0.72); b.box(1.28, 0.2, 2.0, 0xF6F3EC, bx, Y + 0.46, -0.72); b.box(1.4, 1.0, 0.1, 0x7A4A2E, bx, Y + 0.6, -1.78);
  b.box(0.9, 0.14, 0.45, 0xFFFFFF, bx, Y + 0.62, -1.45);
  b.box(0.55, 0.56, 0.5, 0xB08A62, X - 1.48, Y + 0.28, -1.48); b.box(0.04, 0.12, 0.2, 0x6B4A32, X - 1.48, Y + 0.38, -1.22);
  scene.add(b.mesh());
  if (!pl.rings) continue;
  // the blanket (you: amber), the head on the pillow, the arm that comes out to hit snooze
  const isYou = pl.kind === 'you', mat = isYou ? YOU_MAT : undefined;
  const bl = new GB(); bl.box(1.34, 0.2, 1.5, pl.blanket, 0, 0, 0.05); bl.ball(0.42, 1, pl.blanket, 0.02, 0.06, 0.22, 1.0, 0.5, 1.45); bl.box(1.36, 0.07, 0.26, 0xFFFFFF, 0, 0.09, -0.62);
  const blanket = bl.mesh(mat); blanket.position.set(bx, Y + 0.64, -0.38); scene.add(blanket);
  const hd = new GB(), sk = isYou ? SKIN[3] : SKIN[(room.i * 3 + 1) % SKIN.length];
  hd.ball(0.23, 1, sk, 0, 0, 0); hd.ball(0.24, 1, isYou ? 0x2A1E16 : [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6][room.i % 5], 0, 0.05, -0.09, 1.04, 0.95, 0.82);
  for (const s of [-1, 1]) hd.box(0.08, 0.02, 0.02, 0x1C1C22, s * 0.085, 0.03, 0.222);
  hd.box(0.09, 0.02, 0.02, 0x7A3A2E, 0, -0.09, 0.215);
  const head = hd.mesh(); head.position.set(bx, Y + 0.9, -1.42); head.rotation.x = -0.5; scene.add(head);
  const arm = new THREE.Group(); arm.position.set(bx - 0.44, Y + 0.86, -1.02); scene.add(arm);
  const armM = new THREE.Mesh(ARMG, new THREE.MeshLambertMaterial({ color: isYou ? 0xF7B530 : sk })); armM.castShadow = true; arm.add(armM);
  const clock = clockGroup(pl.clock); clock.position.set(X - 1.48, Y + 0.56, -1.48); clock.scale.setScalar(1.3); scene.add(clock);
  setClock(clock, 6, isYou ? 0 : [0, 5, 10, 15, 0, 30, 45, 0, 20][room.i]);
  const zz = new THREE.Sprite(new THREE.SpriteMaterial({ map: zzTex, transparent: true, depthWrite: false, opacity: 0 })); zz.scale.set(1.4, 1.05, 1); scene.add(zz);
  const top = new THREE.Vector3(X - 1.48, Y + 1.1, -1.44).sub(arm.position).normalize();
  const rest = new THREE.Vector3(0.06, 0.0, 1).normalize();
  room.s = { isYou, blanket, head, arm, clock, zz, q0: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), rest), q1: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), top) };
  if (!isYou) room.up = addUp(room, 'leave');
}
const YOUR = ROOMS[7], YX = YOUR.X, YY = YOUR.Y;
// the night you: a pale figure by the bedside table on S4
const GHOST_M = new THREE.MeshLambertMaterial({ vertexColors: true, color: 0xB8D4FF, emissive: 0x3A66C8, emissiveIntensity: 0.55, transparent: true, opacity: 0, depthWrite: false });
const ghost = athlete({ top: 0xF7A600, shorts: 0x2A2E3A, skin: SKIN[3], hair: 0x2A1E16, mat: GHOST_M }); ghost.position.set(YX + 0.55, YY, -0.75); ghost.rotation.y = -Math.PI / 2 + 0.55; scene.add(ghost);
const nightL = new THREE.PointLight(0x7FA8FF, 0, 6, 1.4); nightL.position.set(YX + 0.3, YY + 2.2, 0.4); scene.add(nightL);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.7, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); youRing.position.set(YX - 0.45, YY + 0.05, 0.75); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 7, 1.3); youLight.position.set(YX - 0.4, YY + 2.4, 1.0); scene.add(youLight);

// the street: a jogger, a dog walker, a bus, a man leaving the building, the barista and a customer
const JOG = runner({ shirt: 0xE8508A, shorts: 0x23262E, skin: SKIN[2], hair: 0x1C1C22 }); JOG.position.set(-9, 0, 3.9); scene.add(JOG);
const WALKER = (() => { const g = new THREE.Group(); g.add(person({ robe: 0x2E5E8A, skin: SKIN[1], short: 0x2A1E16, shirt: 0xF6F3EA })); scene.add(g); return g; })();
const DOG = dog(0xB07A4E); scene.add(DOG);
const BUS = bus(0xC8423A, { L: 10.5 }); BUS.position.set(-40, 0, 10.6); scene.add(BUS);
const LEAVER = (() => { const g = new THREE.Group(); g.add(person({ robe: 0x3A3F4A, skin: SKIN[4], short: 0x1C1C22, shirt: 0xF6F3EA, tie: 0xC8423A })); g.rotation.y = Math.PI / 2; scene.add(g); return g; })();
const BARISTA = person({ robe: 0x2A3142, skin: SKIN[2], short: 0x4A3222, apron: 1 }); BARISTA.position.set(colX(0) - 0.6, 0.12, -1.55); BARISTA.rotation.y = Math.PI / 2; scene.add(BARISTA);
const CUST = person({ robe: 0x4C9A62, skin: SKIN[0], short: 0x2A1E16 }); CUST.position.set(colX(0) + 1.1, 0.12, 1.15); CUST.rotation.y = Math.PI / 2 + 0.5; scene.add(CUST);

// ───────────────────────── the screen: good morning, your trade, six trades, the snooze button
const CX0 = 110, CX1 = 900;
const PY = p => 250 - p * 15.6;                                                    // price in % from the entry -> canvas y (+5% at 172, -25% at 640)
const STOPS = [-5, -10, -15, -20, -25];
// the single trade: wobble near the entry (turn), fall to -5% (S6), a little lower (S7), back up to +5% (S8)
const PATH1 = [[0, 0], [0.06, 0.6], [0.12, -0.4], [0.18, 0.9], [0.24, 0.1], [0.3, -1.1], [0.36, -0.3], [0.42, -1.8], [0.48, -3.2], [0.54, -2.6], [0.6, -5.0], [0.66, -6.6], [0.7, -7.4], [0.74, -6.1], [0.78, -3.9], [0.82, -1.6], [0.86, 0.6], [0.9, 2.4], [0.94, 3.6], [1.0, 5.0]];
const p1x = u => CX0 + u * (CX1 - CX0);
function pathTo(g, pts, n, X, Y) { g.beginPath(); g.moveTo(X(pts[0][0]), Y(pts[0][1])); const k = Math.floor(n); for (let i = 1; i <= Math.min(k, pts.length - 1); i++) g.lineTo(X(pts[i][0]), Y(pts[i][1])); const f = n - k; if (f > 0 && k < pts.length - 1) { const a = pts[k], b = pts[k + 1]; g.lineTo(X(lerp(a[0], b[0], f)), Y(lerp(a[1], b[1], f))); } g.stroke(); }
function clockIcon(g, x, y, r, ringing, ph) { g.save(); g.translate(x, y); if (ringing) g.rotate(0.22 * Math.sin(ph)); g.fillStyle = '#D83A34'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.fillStyle = '#FBFAF4'; g.beginPath(); g.arc(0, 0, r * 0.78, 0, 7); g.fill();
  g.fillStyle = '#C9CED6'; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * r * 0.62, -r * 0.92, r * 0.42, Math.PI, 0); g.fill(); }
  g.strokeStyle = '#1C1C24'; g.lineWidth = Math.max(2, r * 0.1); g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r * 0.55); g.moveTo(0, 0); g.lineTo(r * 0.38, 0); g.stroke();
  if (ringing) { g.lineWidth = Math.max(2, r * 0.1); for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { g.beginPath(); g.arc(0, 0, r * (1.35 + k * 0.4), s > 0 ? -0.5 : Math.PI - 0.5, s > 0 ? 0.5 : Math.PI + 0.5); g.stroke(); } }
  g.restore(); }
// six trades, the stop snoozed four times (from -5% to -25%): five reach +5%, the sixth falls to -25% (paths are drawings; the odds are odds.py)
const SIX = [
  [[0, 0], [0.2, -2.1], [0.4, -4.4], [0.6, -1.2], [0.8, 2.6], [1, 5]],
  [[0, 0], [0.25, 1.8], [0.5, 3.5], [0.75, 2.2], [1, 5]],
  [[0, 0], [0.15, -3.0], [0.3, -5.0], [0.45, -8.2], [0.6, -6.0], [0.8, -1.0], [1, 5]],
  [[0, 0], [0.3, 2.4], [0.55, 0.6], [0.8, 3.4], [1, 5]],
  [[0, 0], [0.2, -1.6], [0.45, -5.0], [0.6, -3.2], [0.8, 1.4], [1, 5]],
  [[0, 0], [0.1, -2.6], [0.2, -5.0], [0.3, -7.6], [0.4, -10.0], [0.5, -12.8], [0.6, -15.0], [0.7, -17.2], [0.8, -20.0], [0.88, -22.6], [1, -25]],
];
const SIXT = [0, 1, 2, 3, 4].map(k => lerp(T.win9 - 0.1, T.six9 + 0.1, k / 4));   // when each of the five wins lands (on "you'll win about five trades in six")
const SIX6 = [T.b9 + 0.1, T.p25 + 0.25];                                          // the sixth runs all of S9 and lands on "25%"
const SNZ6 = [-5, -10, -15, -20].map(v => { const pts = SIX[5]; for (let i = 1; i < pts.length; i++) if (pts[i][1] <= v) { const a = pts[i - 1], b = pts[i], f = (v - a[1]) / (b[1] - a[1]); return lerp(SIX6[0], SIX6[1], lerp(a[0], b[0], f)); } return SIX6[1]; });
let scrKey = '';
function drawScreen(t) {
  const g = SCR.g, w = 1024, h = 640;
  let mode = 'trade';
  if (t < T.same) mode = 'morning'; else if (t >= T.b9 - 0.1 && t < T.b11 - 0.1) mode = 'six';
  if (mode === 'morning') {
    const k = Math.round(seg(t, 0, 1) * 4); const key = 'm' + k; if (key === scrKey) return; scrKey = key;
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#FFE6B8'); gr.addColorStop(1, '#FFF7E8'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#F7B530'; g.beginPath(); g.arc(250, 330, 120, 0, 7); g.fill(); g.strokeStyle = '#F7B530'; g.lineWidth = 16; g.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.moveTo(250 + Math.cos(a) * 150, 330 + Math.sin(a) * 150); g.lineTo(250 + Math.cos(a) * 190, 330 + Math.sin(a) * 190); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.7)'; for (const [cx, cy, cr] of [[640, 250, 70], [720, 230, 90], [810, 260, 64], [560, 420, 50], [640, 400, 70], [720, 425, 52]]) { g.beginPath(); g.arc(cx, cy, cr, 0, 7); g.fill(); }
  } else if (mode === 'trade') {
    // S2-S8 and S11-S12: your trade on one chart
    const u1 = t < T.b6 ? lerp(0, 0.36, eo(seg(t, T.stop2 - 0.3, T.why + 0.3))) : t < T.b7 ? lerp(0.36, 0.6, eio(seg(t, T.price6 - 0.2, T.there6 + 0.15))) : t < T.rehook ? lerp(0.6, 0.7, eo(seg(t, T.move7 + 0.1, T.little7 + 0.5))) : lerp(0.7, 1.0, eio(seg(t, T.price8 - 0.1, T.back8 + 0.2)));
    const late = t >= T.b11 - 0.1;
    const idx = (() => { const uu = late ? 1 : u1; let i = 0; while (i < PATH1.length - 1 && PATH1[i + 1][0] <= uu) i++; if (i >= PATH1.length - 1) return PATH1.length - 1; const a = PATH1[i], b = PATH1[i + 1]; return i + (uu - a[0]) / (b[0] - a[0]); })();
    // the stop: -5% (set on S6 "stop"), snoozed to -10% on S7 "move"; at the end the whole ladder to -25% and the SNOOZE button
    const set = t >= T.stop6 - 0.1 || t < T.b6 - 0.05 && t >= T.stop2 - 0.1, setK = Math.round(seg(t, T.stop6 - 0.1, T.calmly6 + 0.2) * 8);
    const hit = t >= T.there6 - 0.05 && t < T.move7 + 0.05, nowK = t >= T.now6 - 0.05 && t < T.move7 + 0.35;
    const moved = late ? 0 : seg(t, T.move7 - 0.05, T.move7 + 0.45);
    const ladder = late ? Math.min(4, Math.floor(seg(t, T.b11, T.percent11 + 0.3) * 4.999)) : 0, ladderK = late ? Math.round(seg(t, T.neither11 - 0.1, T.percent11 + 0.3) * 8) : 0;
    const btn = late ? seg(t, T.snooze12 - 0.25, T.snooze12 + 0.35) : 0, btnK = Math.round(btn * 10);
    const backOK = !late && t >= T.back8 + 0.15, ph = t * 2 * Math.PI * 8;
    const key = 't' + Math.round(idx * 24) + set + setK + hit + (hit ? Math.round(ph) % 4 : 0) + nowK + Math.round(moved * 12) + ladder + ladderK + btnK + backOK + (late ? 'L' : '');
    if (key === scrKey) return; scrKey = key;
    g.fillStyle = '#0E1226'; g.fillRect(0, 0, w, h);
    ctext(g, 'YOUR TRADE', 60, 52, '800 34px Inter', 'rgba(255,255,255,.75)', 'left');
    g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 2; for (let v = 5; v >= -25; v -= 5) { g.beginPath(); g.moveTo(CX0 - 20, PY(v)); g.lineTo(980, PY(v)); g.stroke(); }
    // target and entry
    g.setLineDash([16, 12]); g.strokeStyle = '#2FD27F'; g.lineWidth = 5; g.beginPath(); g.moveTo(CX0 - 20, PY(5)); g.lineTo(990, PY(5)); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#2FD27F'; rr(g, 790, PY(5) - 64, 196, 50, 12); g.fill(); ctext(g, backOK ? 'TARGET ✓' : 'TARGET +5%', 888, PY(5) - 39, '900 28px Figtree', '#06281A');
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(CX0 - 20, PY(0)); g.lineTo(990, PY(0)); g.stroke();
    // the stop line(s)
    const curStop = late ? STOPS[ladder] : lerp(-5, -10, eio(moved));
    if (set) {
      if (late) for (let k = 0; k < ladder; k++) { const y = PY(STOPS[k]); g.strokeStyle = 'rgba(255,107,91,.35)'; g.lineWidth = 3; g.setLineDash([8, 10]); g.beginPath(); g.moveTo(CX0 - 20, y); g.lineTo(990, y); g.stroke(); g.setLineDash([]);
        g.fillStyle = 'rgba(255,200,74,.9)'; rr(g, 330 + k * 120, y + 10, 104, 40, 10); g.fill(); ctext(g, 'SNOOZE', 382 + k * 120, y + 30, '900 20px Figtree', '#1C1300'); }
      if (!late && moved > 0) { const y = PY(-5); g.strokeStyle = 'rgba(255,107,91,.4)'; g.lineWidth = 3; g.setLineDash([8, 10]); g.beginPath(); g.moveTo(CX0 - 20, y); g.lineTo(990, y); g.stroke(); g.setLineDash([]); }
      const y = PY(curStop), a = late ? 1 : setK / 8 || (t < T.b6 ? 1 : 0);
      g.globalAlpha = Math.max(a, 0.001); g.strokeStyle = hit && Math.round(ph) % 2 ? '#FF2E1F' : '#FF5A4A'; g.lineWidth = 7; g.beginPath(); g.moveTo(CX0 - 20, y); g.lineTo(lerp(CX0 - 20, 990, late ? 1 : Math.max(setK / 8, t < T.b6 ? 1 : 0)), y); g.stroke();
      if (btnK === 0) { clockIcon(g, 930, y, 26, hit, ph); g.fillStyle = '#FF5A4A'; rr(g, 690, y + 12, 200, 46, 12); g.fill(); ctext(g, 'STOP ' + Math.round(curStop) + '%', 790, y + 36, '900 26px Figtree', '#2A0806'); }
      if (!late && moved > 0.05 && t < T.b9) { g.fillStyle = '#FFC84A'; rr(g, 440, PY(-7.5) - 20, 230, 44, 12); g.fill(); ctext(g, 'SNOOZE · +5% ROOM', 555, PY(-7.5) + 2, '900 22px Figtree', '#1C1300'); }
      g.globalAlpha = 1;
      if (btnK > 0) { const b = btnK / 10, cx = 760, cy = lerp(y, 420, b), r = lerp(30, 120, b); g.fillStyle = '#1B1206'; g.beginPath(); g.arc(cx, cy + 10, r, 0, 7); g.fill(); g.fillStyle = '#F7A600'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.strokeStyle = '#FFE1A0'; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, r * 0.86, 0, 7); g.stroke();
        if (b > 0.6) ctext(g, 'SNOOZE', cx, cy, `900 ${Math.round(48 * b)}px Figtree`, '#1C1300'); }
    }
    // the price (at the end only the ladder of stops is left)
    if (!late) { g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 11; g.strokeStyle = backOK ? '#2FD27F' : '#FFFFFF'; pathTo(g, PATH1, idx, p1x, PY);
      const i = Math.min(Math.floor(idx), PATH1.length - 1), f = idx - i, a = PATH1[i], b = PATH1[Math.min(i + 1, PATH1.length - 1)], x = p1x(lerp(a[0], b[0], f)), y = PY(lerp(a[1], b[1], f)); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); }
    g.fillStyle = '#2FD27F'; g.beginPath(); g.arc(p1x(0), PY(0), 14, 0, 7); g.fill(); ctext(g, 'BUY', p1x(0) + 4, PY(0) + 40, '800 30px Inter', '#2FD27F');
    if (nowK) { g.fillStyle = '#FF2E1F'; rr(g, 380, PY(-5) - 80, 270, 62, 14); g.fill(); ctext(g, '−5% · NOW', 515, PY(-5) - 49, '900 36px Figtree', '#FFFFFF'); }
  } else {
    // S9-S10: six trades, the stop snoozed four times
    const wins = SIXT.filter(x => t >= x).length, lost = t >= SIX6[1], allK = Math.round(seg(t, T.all10 - 0.05, T.gone10 + 0.1) * 10), tot = t >= T.gone10 - 0.05;
    const u6 = seg(t, SIX6[0], SIX6[1]), sn = SNZ6.filter(x => t >= x).length, ph = Math.round(t * 16);
    const ringing6 = SNZ6.some(x => t >= x - 0.05 && t < x + 0.35);
    const key = 's' + wins + lost + allK + tot + Math.round(u6 * 40) + sn + (ringing6 ? ph % 4 : -1) + SIXT.map(x => Math.round(seg(t, x - 0.9, x) * 12)).join(',');
    if (key === scrKey) return; scrKey = key;
    g.fillStyle = '#0E1226'; g.fillRect(0, 0, w, h);
    ctext(g, '6 TRADES · STOP SNOOZED 4 TIMES', w / 2, 40, '800 30px Inter', 'rgba(255,255,255,.8)');
    const cw = 310, chh = 210;
    for (let k = 0; k < 6; k++) {
      const ox = 32 + (k % 3) * (cw + 16), oy = 70 + Math.floor(k / 3) * (chh + 14), X = u => ox + 26 + u * (cw - 70), Y = v => oy + 40 - v * 5.2;
      g.fillStyle = 'rgba(255,255,255,.05)'; rr(g, ox, oy, cw, chh, 16); g.fill();
      g.setLineDash([8, 7]); g.strokeStyle = '#2FD27F'; g.lineWidth = 3; g.beginPath(); g.moveTo(ox + 12, Y(5)); g.lineTo(ox + cw - 12, Y(5)); g.stroke(); g.setLineDash([]);
      g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(ox + 12, Y(0)); g.lineTo(ox + cw - 12, Y(0)); g.stroke();
      const u = k < 5 ? seg(t, SIXT[k] - 0.9, SIXT[k]) : u6;
      const stopNow = k < 5 ? -5 : STOPS[Math.min(4, sn)];
      for (let j = 0; j < (k < 5 ? 1 : Math.min(5, sn + 1)); j++) { const v = STOPS[j], cur = v === stopNow; g.strokeStyle = cur ? '#FF5A4A' : 'rgba(255,107,91,.35)'; g.lineWidth = cur ? 4 : 2; g.beginPath(); g.moveTo(ox + 12, Y(v)); g.lineTo(ox + cw - 12, Y(v)); g.stroke(); }
      const pts = SIX[k]; let ii = 0; while (ii < pts.length - 1 && pts[ii + 1][0] <= u) ii++; const fidx = ii >= pts.length - 1 ? pts.length - 1 : ii + (u - pts[ii][0]) / (pts[ii + 1][0] - pts[ii][0]);
      const done = k < 5 ? t >= SIXT[k] : lost;
      g.lineWidth = 6; g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = done ? (k < 5 ? '#2FD27F' : '#FF5A4A') : '#FFFFFF'; pathTo(g, pts, fidx, X, Y);
      if (k === 5 && ringing6 && !lost) clockIcon(g, ox + cw - 34, Y(stopNow), 15, true, ph * 0.8);
      if (done) { g.fillStyle = k < 5 ? '#2FD27F' : '#FF5A4A'; rr(g, ox + cw - 122, oy + 10, 108, 40, 10); g.fill(); ctext(g, k < 5 ? '+5% ✓' : '−25% ✗', ox + cw - 68, oy + 31, '900 24px Figtree', k < 5 ? '#06281A' : '#2A0806'); }
    }
    // the tally: +5 five times, then -25, then = 0
    const ty = 600;
    for (let k = 0; k < 5; k++) { if (t < SIXT[k]) continue; const slide = eio(allK / 10), x = lerp(80 + k * 118, 700, slide), a = 1 - slide * 0.85;
      g.globalAlpha = a; g.fillStyle = '#2FD27F'; rr(g, x - 50, ty - 26, 100, 52, 12); g.fill(); ctext(g, '+5%', x, ty, '900 28px Figtree', '#06281A'); g.globalAlpha = 1; }
    if (lost) { g.fillStyle = '#FF5A4A'; rr(g, 650, ty - 26, 120, 52, 12); g.fill(); ctext(g, '−25%', 710, ty, '900 28px Figtree', '#2A0806'); }
    if (tot) { g.fillStyle = '#FFFFFF'; rr(g, 800, ty - 30, 200, 60, 14); g.fill(); ctext(g, 'TOTAL 0', 900, ty, '900 32px Figtree', '#0E1226'); }
    if (wins > 0) ctext(g, wins + ' in 6 ✓', 990, 40, '900 30px JBM', '#FFC84A', 'right');
  }
  SCR.tx.needsUpdate = true;
}

// ───────────────────────── camera path (spherical keys around a target; `dn`: degrees below the middle of the frame where the target sits)
const SC = [0, 15.45, SCRZ], SC2 = [0, 15.5, SCRZ];
const ROOMV = (t, d = 9.6, az = -10, mv = 1, dx = -0.4) => ({ t, tg: [YX + dx, YY + 1.05, -0.6], d, az, el: 7, dn: 5.5, mv });
const SCK = (t, d = 19.5, az = 0, mv = 1, tg = SC) => ({ t, tg, d, az, el: 0, dn: 0, mv });
const CAM = [
  { t: 0, tg: [0, 7.3, 0], d: 38, az: 0, el: 3.5, dn: 3.6 },                                   // frame 0: the whole block in the morning sun, alarms ringing
  { t: 1.45, tg: [0, 7.4, 0], d: 35.5, az: -1.5, el: 3.5, dn: 3.6, mv: 1 },
  { t: T.snooze1 + 0.15, tg: [0, 8.4, 0], d: 24, az: -4, el: 4.5, dn: 4.5, mv: 1 },             // the whole building has hit snooze: Zz everywhere
  ROOMV(T.turn + 0.15, 12.5, -6),                                                              // your room, close: you hit snooze
  SCK(T.stop2 + 0.45, 19.6, 2),                                                                 // the turn: the screen on the roof is your trade (your room under it)
  SCK(T.why + 0.1, 19.3, 1.5, 0),
  ROOMV(T.sets4 + 0.25, 10.2, -10, 1, -0.4),                                                    // the night you and the morning you
  ROOMV(T.hears4 + 0.3, 9.8, -8, 0, -0.45),
  { t: T.wins5 + 0.35, tg: [YX - 0.6, YY + 1.0, -0.6], d: 8.6, az: -6, el: 7, dn: 5.5 },        // the one in bed wins: snooze
  { t: T.half5 + 0.6, tg: [0, 6.0, 0], d: 34, az: 3, el: 3, dn: 1.5, mv: 1 },                  // over half of three million nights: the panel, the whole block under it
  { t: T.snooze5 + 0.2, tg: [0, 6.0, 0], d: 33.5, az: 2, el: 3, dn: 1.5 },
  SCK(T.stop6 + 0.15, 19.6, -1),                                                                   // you set your stop calmly ... the loss is now (your room under the screen)
  SCK(T.now6 + 0.2, 19.3, -0.5, 0),
  SCK(T.move7 + 0.4, 19.3, 0.5, 0),                                                                // so you move it: your clock and the stop together
  SCK(T.back8 + 0.3, 19.0, 1.0, 0),                                                              // rehook: the price comes back
  SCK(T.b9 + 0.5, 19.4, 0, 1, SC2),                                                                   // six trades
  SCK(T.gone10 + 0.4, 19.2, 0.5, 0, SC2),
  ROOMV(T.b11 + 0.9, 9.4, -9),                                                                   // five more minutes: your clock again
  ROOMV(T.much11 + 0.1, 9.2, -7, 0),
  SCK(T.percent11 + 0.25, 19.6, 0.5, 1),                                                           // five more percent: the stop ladder
  { t: T.maybe1 + 1.3, tg: [0, 7.8, 0], d: 33, az: 0, el: 4, dn: 9, mv: 1 },                    // the last card: everyone has gone, you are still in bed, the sun is high
  { t: DUR + 0.4, tg: [0, 7.9, 0], d: 34.5, az: 1.2, el: 4.5, dn: 9.5 },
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

// ───────────────────────── overlay (captions, labels, panels)
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
.pnl{width:940px;box-sizing:border-box;padding:28px 34px 24px;text-align:center;background:rgba(8,10,26,.95);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.pnl .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#FFD27A;}
.pnl .grid{display:grid;grid-template-columns:repeat(20,1fr);gap:7px;margin:20px auto 4px;width:820px;}
.pnl .grid i{display:block;height:30px;border-radius:8px;background:#2A3050;font:900 18px/30px 'Figtree',sans-serif;color:transparent;font-style:normal;}
.pnl .grid i.on{background:#F7A600;color:#1C1300;}
.pnl .row{display:flex;align-items:baseline;justify-content:center;gap:22px;margin-top:10px;}
.pnl .big1{font:800 104px/1 'JBM',monospace;letter-spacing:-3px;color:#FFC84A;}
.pnl .f{font:700 34px/1.2 'Figtree',sans-serif;color:#fff;text-align:left;}
.pnl .src{margin-top:14px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);}
.tkt{font:800 26px/1 'Inter',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#1C1300;background:#F7A600;border:2px solid #F7A600;padding:12px 18px 11px;border-radius:12px;box-shadow:0 8px 24px rgba(5,7,20,.4);}
.tkt.dk{color:#fff;background:rgba(8,10,26,.84);border-color:rgba(255,225,160,.6);}
.tkt.nt{color:#fff;background:#3A5AA8;border-color:#8FB0FF;}
.tkt b{font:800 30px/1 'JBM',monospace;letter-spacing:0;}
` }));
const ui = document.getElementById('ui'); const _p = new THREE.Vector3();
function proj(x, y, z) { _p.set(x, y, z).project(camera); return [(_p.x * 0.5 + 0.5) * W, (-_p.y * 0.5 + 0.5) * H, _p.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }      // screen positions are written as if there were no banner
const YMIN = SH ? 700 : 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));
const chunks = [];
{
  let clause = []; let si = 0;
  const flush = () => { const n = clause.length; if (!n) return; const k = Math.ceil(n / 3); let i = 0; for (let c = 0; c < k; c++) { const size = Math.ceil((n - i) / (k - c)); chunks.push({ ws: clause.slice(i, i + size) }); i += size; } clause = []; };
  for (const w of TIM.words) { if (w.si !== si) { flush(); si = w.si; } clause.push(w); if (/[.,?!:]$/.test(w.t)) flush(); }
  flush();
  const safe = x => { const f = x * 30, k = Math.round(f / 240); return (k > 0 && Math.abs(f - k * 240) < 1.5) ? (k * 240 - 2.5) / 30 : x; };   // no caption change on a segment join (every 240 frames)
  chunks.forEach(c => { c.s = safe(c.ws[0].s - 0.09); c.e = c.ws[c.ws.length - 1].e; c.ws.forEach(w => { w.tf = safe(w.s - 0.09); w.ts = safe(w.s - 0.05); }); });
  chunks[0].s = -1;
  chunks.forEach((c, i) => { const nx = chunks[i + 1]; c.hide = nx ? Math.min(nx.s, safe(c.e + 0.5)) : safe(c.e + 0.8); });
}
const capEl = document.getElementById('cap'); let capIdx = -2; if (SH) capEl.style.top = (300 + SH) + 'px';
function updateCaption(t) {
  let idx = -1; for (let i = 0; i < chunks.length; i++) if (t >= chunks[i].s && t < chunks[i].hide) { idx = i; break; }
  if (idx !== capIdx) { capIdx = idx; capEl.innerHTML = idx < 0 ? '' : chunks[idx].ws.map(w => `<span class="w${w.kw ? ' kw' : ''}">${w.t.replace(/&/g, '&amp;')}</span>`).join(''); }
  if (idx < 0) return;
  const c = chunks[idx], spans = capEl.children, cover = idx === 0 && t < c.ws[0].s - 0.05;
  c.ws.forEach((w, i) => { const nx = c.ws[i + 1]; const st = cover ? 'cur' : t < w.tf ? 'fut' : (nx && t >= nx.ts) ? 'said' : 'cur'; const cl = 'w' + (w.kw ? ' kw' : '') + (st === 'cur' ? '' : ' ' + st); if (spans[i].className !== cl) spans[i].className = cl; });
}
const mark = l => l.replace(/\*([^*]+)\*/g, '<em>$1</em>');
banEl = BAN ? mk('ban', (BAN.sub ? `<div class="s">${BAN.sub}</div>` : '') + `<div class="n">${BAN.lines.map(mark).join('\n')}</div>`) : null;
const chipA = mk('chip am', 'same snooze · your stop-loss');
const youTag = mk('tag am', 'you');
const nightTag = mk('tkt nt', 'night you · sets it for <b>6:00</b>'), mornTag = mk('tkt', 'morning you · hears it');
const winTag = mk('tag am', 'the one in bed <b>wins</b>');
const rehookChip = mk('chip am', 'feels like it works');
const minTag = mk('tkt', '<b>+5</b> minutes'), pctTag = mk('tkt dk', '<b>+5%</b> more room');
const aloneTag = mk('tag am', 'still in bed');
// the panel on S5: 3 million nights (Robbins et al. 2025): 56% ended in a snooze (100 cells, 56 lit)
const NIGHTS = 100, LIT = 56;
const LITSET = (() => { const r = rng(6601), ids = [...Array(NIGHTS).keys()]; for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; } return new Set(ids.slice(0, LIT)); })();
const nightP = mk('pnl', `<div class="t">3 million nights · one sleep app</div><div class="grid">${[...Array(NIGHTS).keys()].map(i => `<i data-k="${i}">z</i>`).join('')}</div>`
  + `<div class="row"><span class="big1">56%</span><span class="f">ended in<br>a snooze</span></div><div class="src">Robbins et al., Scientific Reports, May 2025</div>`);
const nCells = [...nightP.querySelectorAll('.grid i')], nRow = nightP.querySelector('.row'), nSrc = nightP.querySelector('.src');
const LITORD = [...LITSET];
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = "Snoozing: Robbins et al., Scientific Reports 2025 (3 million nights). Two selves: Schelling 1982.\nTrades: our maths (odds.py), a price with no trend. Building, people, clocks made up. Not advice.";
let litShown = -1;

function updateUI(t) {
  updateCaption(t);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  { const p = proj(YX - 0.45, YY + 1.55, -0.4); putW(youTag, p, Math.max(win(t, -1, T.stop2 + 0.2, 0.01, 0.25), win(t, T.wins5 - 0.6, T.wins5 + 0.9, 0.2, 0.25) * 0), 1, 600); }
  put(chipA, W / 2, 472, win(t, T.same, T.why - 0.1, 0.2, 0.2), pop(t, T.same));
  { const p = proj(YX + 0.55, YY + 2.3, -0.75); putW(nightTag, p, win(t, T.night4 - 0.15, T.wins5 - 0.05, 0.2, 0.25), pop(t, T.night4 - 0.15), 700); }
  { const p = proj(YX - 0.75, YY + 1.5, -0.6); putW(mornTag, p, win(t, T.hears4 - 0.15, T.wins5 - 0.05, 0.2, 0.25), pop(t, T.hears4 - 0.15), 700); }
  { const p = proj(YX - 0.45, YY + 1.5, -0.5); putW(winTag, p, win(t, T.wins5 - 0.05, T.half5 + 0.2, 0.2, 0.25), pop(t, T.wins5 - 0.05), 700); }
  put(rehookChip, W / 2, 412, win(t, T.back8 - 0.15, T.b9 - 0.05, 0.18, 0.2), pop(t, T.back8 - 0.15));
  { const p = proj(YX - 1.48, YY + 1.35, -1.4); putW(minTag, p, win(t, T.minutes11 - 0.1, T.neither11 - 0.1, 0.2, 0.25), pop(t, T.minutes11 - 0.1), 700); }
  { const p = proj(...scrPt(270, 470)); putW(pctTag, p, win(t, T.percent11 - 0.15, T.maybe1 - 0.1, 0.2, 0.25), pop(t, T.percent11 - 0.15), 700); }
  { const p = proj(YX - 0.45, YY + 1.6, -0.4); putW(aloneTag, p, win(t, T.stoploss12 + 0.2, DUR + 1, 0.3, 0.2), pop(t, T.stoploss12 + 0.2), 1300, 1500); }
  // the panel: 3 million nights
  { const o = win(t, T.half5 - 0.15, T.b6 + 0.1, 0.25, 0.3), k = Math.round(LIT * eo(seg(t, T.half5, T.snooze5 + 0.1)));
    if (k !== litShown) { litShown = k; const on = new Set(LITORD.slice(0, k)); nCells.forEach((e, i) => { const c = on.has(i); if (e.classList.contains('on') !== c) e.classList.toggle('on', c); }); }
    nRow.style.opacity = seg(t, T.nights5 - 0.1, T.nights5 + 0.25).toFixed(2); nRow.style.transform = `scale(${pop(t, T.nights5 - 0.1).toFixed(3)})`; nSrc.style.opacity = seg(t, T.half5 + 0.2, T.half5 + 0.6).toFixed(2);
    put(nightP, W / 2, 560, o, pop(t, T.half5 - 0.15), '-50%', '0%'); }
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 760, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── the rooms over time
const ringOn = (pl, t) => { for (const [a, b] of pl.rings || []) if (t >= a && t < b) return true; return false; };
function slapU(pl, t) { let u = 0; for (const [, b] of pl.rings || []) u = Math.max(u, win(t, b - 0.32, b + 0.25, 0.3, 0.35)); return u; }
function lastSlap(pl, t) { let s = null; for (const [, b] of pl.rings || []) if (t >= b) s = b; return s; }
function updateRooms(t) {
  for (const room of ROOMS) {
    const pl = room.plan, s = room.s;
    if (s) {
      const gone = pl.up != null && t >= pl.up, rising = pl.up != null ? seg(t, pl.up - 0.6, pl.up) : 0;
      const ringing = ringOn(pl, t) && !gone, slap = gone ? 0 : slapU(pl, t);
      // the clock shakes while it rings
      const C = s.clock, ph = t * 2 * Math.PI * 9 + room.i;
      C.rotation.z = ringing ? 0.16 * Math.sin(ph) : 0; C.position.y = room.Y + 0.56 + (ringing ? 0.03 * Math.abs(Math.sin(ph * 0.5)) : 0) - slap * 0.025;
      const big = 1 + 0.7 * win(t, T.beat2, T.beat2 + 0.9, 0.05, 0.4); C.userData.ring.material.opacity = ringing ? 0.8 + 0.2 * Math.sin(ph * 0.5) : 0; C.userData.ring.scale.set(1.15 * big * (1 + 0.08 * Math.sin(ph * 0.5)), 0.74 * big, 1);
      // the arm reaches out and hits the button
      _q.slerpQuaternions(s.q0, s.q1, eio(slap)); s.arm.quaternion.copy(_q); s.arm.visible = !gone;
      // breathing, the head turns toward the clock while it rings; getting up
      const jolt = win(t, T.beat2 + 0.02, T.beat2 + 0.3, 0.06, 0.25), br = 1 + 0.03 * Math.sin(t * 2.1 + room.i) + 0.35 * jolt, twitch = ringing ? 0.12 * Math.sin(t * 13) : 0;
      s.blanket.scale.set(1, lerp(br, 0.45, rising), 1); s.blanket.position.x = room.X - 0.45 + 0.25 * rising; s.blanket.rotation.z = -0.12 * rising;
      s.head.visible = !(rising > 0.5); s.head.rotation.set(-0.5 + twitch * 0.3 + 0.5 * jolt, 0.25 * (ringing ? 1 : 0) + twitch, 0); s.head.position.y = room.Y + 0.9 + 0.12 * jolt;
      // Zz after every snooze
      const ls = lastSlap(pl, t), zu = ls != null ? seg(t, ls + 0.05, ls + 1.9) : 1;
      s.zz.material.opacity = gone ? 0 : (zu < 1 ? Math.min(1, zu * 6) * (1 - seg(zu, 0.65, 1)) : 0);
      s.zz.position.set(room.X - 0.35 + 0.25 * zu, room.Y + 1.3 + 0.9 * zu, -1.2); const zs = 0.85 + 0.7 * zu; s.zz.scale.set(1.4 * zs, 1.05 * zs, 1);
      if (s.isYou) { const n = (pl.rings || []).filter(([, b]) => t >= b).length; setClock(C, 6, n * 5); }
    }
    // the people who are up: teeth, stretching, then leave by the back door; sleepers who get up walk out the same way
    const P = room.up; if (P) {
      const a = P.a, u = a.userData; const upT = pl.up, appear = P.kind === 'leave' ? seg(t, upT - 0.5, upT) : 1, walk = seg(t, upT + (P.kind === 'leave' ? 0.4 : 0), upT + (P.kind === 'leave' ? 2.4 : 2.0));
      const vis = appear > 0 && walk < 1; a.visible = vis; if (!vis) continue;
      const sc = (P.kind === 'leave' ? eo(appear) : 1) * (1 - seg(walk, 0.85, 1));
      a.scale.setScalar(Math.max(0.001, sc));
      a.position.set(lerp(room.X + 0.5, room.X + 1.45, eio(walk)), room.Y, lerp(-0.45, ZB + 0.45, eio(walk))); a.rotation.y = walk > 0 ? -Math.PI / 2 + Math.PI * 0.9 * c01(walk * 3) : -Math.PI / 2;
      if (P.kind === 'stretch' && walk === 0) { const k = 0.5 + 0.5 * Math.sin(t * 2.2); u.armL.rotation.x = 2.5 + 0.3 * k; u.armR.rotation.x = -(2.5 + 0.3 * k); u.body.rotation.z = 0.05 * Math.sin(t * 1.1); }
      else if (P.kind === 'teeth' && walk === 0) { u.armR.rotation.set(-0.3, 0, 1.95 + 0.1 * Math.sin(t * 18)); u.armL.rotation.x = 0.05; }
      else { u.armL.rotation.set(0.12 * Math.sin(t * 7), 0, 0); u.armR.rotation.set(-0.12 * Math.sin(t * 7), 0, 0); }
    }
  }
}
function updateStreet(t) {
  // the jogger runs left to right along the pavement, then again
  { const x = -16 + ((t * 3.1) % 34); JOG.position.set(x, 0, 3.9); JOG.userData.pose(t * 9, 0.7, 0.08); JOG.rotation.y = 0; }
  // the dog walker, slowly to the left
  { const x = 11 - t * 0.55; WALKER.position.set(x, Math.abs(Math.sin(t * 5)) * 0.03, 4.4); WALKER.rotation.y = Math.PI; DOG.position.set(x - 1.3, 0, 4.0); DOG.rotation.y = Math.PI; }
  // the bus passes at 0-6 s and again at 24-31 s
  { const u1 = seg(t, -1.2, 6.2), u2 = seg(t, 24, 31.5); BUS.position.x = u1 < 1 ? lerp(-34, 34, u1) : lerp(-34, 34, u2); BUS.visible = (u1 > 0 && u1 < 1) || (u2 > 0 && u2 < 1); }
  // a man in a tie leaves the building for work
  { const u = seg(t, -0.5, 5.5); LEAVER.position.set(lerp(0.3, 9, u), 0.12 * (1 - seg(u, 0.08, 0.15)), lerp(0.6, 3.9, c01(u * 3))); LEAVER.rotation.y = u < 0.3 ? Math.PI / 4 : 0; LEAVER.visible = u < 1; }
  BARISTA.rotation.y = Math.PI / 2 + 0.3 * Math.sin(t * 1.3);
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t);
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  updateRooms(t); updateStreet(t); drawScreen(t);
  // the night you, on S4
  { const o = win(t, T.night4 - 0.3, T.wins5 - 0.1, 0.35, 0.4); GHOST_M.opacity = 0.62 * o; ghost.visible = o > 0.01; nightL.intensity = 6 * o; ghost.position.y = YY + 0.04 * Math.sin(t * 2); }
  YOU_MAT.emissiveIntensity = 0.12 + 0.1 * win(t, T.stoploss12, DUR + 1, 0.5, 0.2); youLight.intensity = 3 + 4 * win(t, T.maybe1, DUR + 1, 0.6, 0.2);
  youRing.scale.setScalar(1.1 + 0.07 * Math.sin(t * 5)); youRing.material.opacity = 0.9 * Math.max(win(t, -1, T.stop2 + 0.3, 0.01, 0.3), win(t, T.stoploss12, DUR + 1, 0.4, 0.2));
  setCamera(t);
  dome.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(150, Math.max(18, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 340, camTg.y + sd[1] * 340, camTg.z + sd[2] * 340);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  for (const room of ROOMS) if (room.s) { room.s.zz.material.rotation = 0; }
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[-BW / 2, BW / 2, ZB - 0.3, ZF + 0.2, 0, ROOF + 0.6, 'block'], [-SCRW / 2 - 0.4, SCRW / 2 + 0.4, SCRZ - 0.6, SCRZ + 0.2, ROOF, SCRY + SCRH / 2 + 0.4, 'screen'],
    [-BW / 2 - 10.2, -BW / 2 - 0.2, -7.1, 1.9, 0, 15.8, 'block left'], [BW / 2 + 0.2, BW / 2 + 9.8, -7.1, 1.9, 0, 11.5, 'block right']];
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
const RINGS = []; ROOMS.forEach(room => { if (!room.s) return; for (const [a, b] of room.plan.rings) { if (b <= 0) continue; const up = room.plan.up ?? 99; if (a >= up) continue; RINGS.push({ a: r3(Math.max(0, a)), b: r3(Math.min(b, up)), you: room.s.isYou ? 1 : 0, pan: +(room.X / 8).toFixed(2), floor: room.r }); } });
window.CUES = { T, DUR, open: OPEN, arm: 'N', rings: RINGS,
  ups: ROOMS.filter(r => r.plan.up != null).map(r => r3(r.plan.up)), bus: [r3(-1.2), r3(24)], wins6: SIXT.map(r3), snz6: SNZ6.map(r3), lost6: r3(SIX6[1]),
  sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '900 92px Figtree', '800 30px JBM', '900 30px JBM', '800 118px JBM', '700 22px Inter', '800 30px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '900 40px Figtree', '800 40px JBM', '800 34px Inter', '900 120px Figtree', '900 28px Figtree', '900 26px Figtree', '900 22px Figtree', '900 20px Figtree', '900 24px Figtree', '900 32px Figtree', '900 36px Figtree', '900 48px Figtree', '900 96px Figtree', '700 23px Inter', '800 104px JBM', '700 34px Figtree', '500 19px Inter', '800 26px Inter', '900 18px Figtree'].map(f => document.fonts.load(f)))).then(() => { scrKey = ''; fitHook(); renderAt(0); window.__ready = true; });
