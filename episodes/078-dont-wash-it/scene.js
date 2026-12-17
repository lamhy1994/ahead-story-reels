// Don't Wash It (episode 78, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a launderette on a match day afternoon. Eight machines in a bank on the back wall (four washers, four
// dryers on top), a TV above them showing the match, a folding counter on the left, a big window on the right. You (amber, a ring at your
// feet) stand at an open washer hugging your team shirt; a friend reaches for it; fans watch the match; a woman folds; a man loads a machine.
// 1.5 s: the winner goes in on the TV, the room jumps. The scoreboard at the top (OPEN text = board) keeps the shirt's record.
// At the turn the TV becomes a price chart with three green ticks: your lucky setting. "Here's why": the eight portholes become eight new
// shirts, three games each; luck alone gives one of them three wins (one in eight); its shirt flies out and its fan holds it up: the credit.
// "In trading, your shirt is a setting": you try three on the TV, the one with three ticks becomes MY RULE; the rehook: PROOF? Then the
// portholes become eight settings with no edge, and again one wins its first three; a coin flips over it: its next trades are coin flips.
// Golden light: one shirt in eight, one setting in eight. Sunset through the window: you put the lucky shirt in the wash.
import * as THREE from 'three';
import { SKIN, rng, GB, person, armsUp, BIGCOIN } from './kit.js';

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
  dont: wt(1, '“Don\'t') - 0.05, wash1: wt(1, 'wash') - 0.06, lucky1: wt(1, 'lucky') - 0.06, says: wt(1, 'says') - 0.06, every: wt(1, 'every') - 0.06, fan: wt(1, 'fan') - 0.06, after: wt(1, 'after') - 0.06, win1: wt(1, 'win') - 0.06,
  turn: S(2) - 0.05, trading2: wt(2, 'trading') - 0.06, lucky2: wt(2, 'lucky') - 0.06, shirt2: wt(2, 'shirt') - 0.06, too: wt(2, 'too') - 0.06,
  why: S(3) - 0.05, why3: wt(3, 'why') - 0.06,
  b4: S(4) - 0.05, team: wt(4, 'team') - 0.06, half: wt(4, 'half') - 0.06, games: wt(4, 'games') - 0.06, wins4: wt(4, 'wins', 1) - 0.06, three4: wt(4, 'three') - 0.06, row4: wt(4, 'row') - 0.06, one4: wt(4, 'one') - 0.06, eight4: wt(4, 'eight') - 0.06,
  b5: S(5) - 0.05, new5: wt(5, 'new') - 0.06, shirt5: wt(5, 'shirt') - 0.06, eight5: wt(5, 'eight') - 0.06, seems: wt(5, 'seems') - 0.06, lucky5: wt(5, 'lucky') - 0.06, takes: wt(5, 'takes') - 0.06, credit: wt(5, 'credit') - 0.06,
  b6: S(6) - 0.05, trading6: wt(6, 'trading') - 0.06, shirt6: wt(6, 'shirt') - 0.06, setting6: wt(6, 'setting') - 0.06,
  b7: S(7) - 0.05, try7: wt(7, 'try') - 0.06, few: wt(7, 'few') - 0.06, one7: wt(7, 'one') - 0.06, wins7: wt(7, 'wins') - 0.06, three7: wt(7, 'three') - 0.06, row7: wt(7, 'row') - 0.06, becomes: wt(7, 'becomes') - 0.06, rule: wt(7, 'rule') - 0.06,
  rehook: S(8) - 0.05, row8: wt(8, 'row') - 0.06, feels: wt(8, 'feels') - 0.06, proof: wt(8, 'proof') - 0.06,
  b9: S(9) - 0.05, test: wt(9, 'test') - 0.06, eight9: wt(9, 'eight') - 0.06, settings9: wt(9, 'settings') - 0.06, no9: wt(9, 'no') - 0.06, edge: wt(9, 'edge') - 0.06, average: wt(9, 'average') - 0.06, one9: wt(9, 'one') - 0.06, anyway: wt(9, 'anyway') - 0.06,
  b10: S(10) - 0.05, next10: wt(10, 'next') - 0.06, trades10: wt(10, 'trades') - 0.06, back10: wt(10, 'back') - 0.06, coin: wt(10, 'coin') - 0.06, flip: wt(10, 'flip') - 0.06,
  b11: S(11) - 0.05, shirt11: wt(11, 'shirt') - 0.06, eight11a: wt(11, 'eight', 0) - 0.06, setting11: wt(11, 'setting') - 0.06, eight11b: wt(11, 'eight', 1) - 0.06, same: wt(11, 'Same') - 0.06, luck11: wt(11, 'luck') - 0.06,
  b12: S(12) - 0.05, maybe: wt(12, 'Maybe') - 0.1, best: wt(12, 'best') - 0.06, setting12: wt(12, 'setting') - 0.06, shirt12: wt(12, 'shirt') - 0.06, never: wt(12, 'never') - 0.06, washed: wt(12, 'washed') - 0.06,
  end: E(12),
};
T.beat2 = 1.5;                               // the winner goes in on the TV: the room jumps
T.goal = T.beat2;
T.ft = T.after;                              // "after a win": full time on the TV
T.use = T.end + 0.3;
// the three games of S4 (each machine shows its new shirt's results), and the three trades of S9 (each machine a setting)
T.g1 = T.wins4; T.g2 = T.wins4 + 0.62; T.g3 = T.row4;
T.s1 = T.eight9; T.s2 = T.no9; T.s3 = T.edge + 0.32;
T.fly = T.seems + 0.05;                      // the lucky machine's door opens and its shirt comes out
T.toss = T.shirt12 - 0.15;                   // you put your shirt in the washer ...
T.shut = T.washed - 0.25;                    // ... and shut the door
// its next trades (S10): six coin flips, W L L W L W
const NEXT = 'WLLWLW';
T.nx = Array.from({ length: 6 }, (_, k) => T.next10 + 0.12 + k * (T.flip + 0.25 - T.next10 - 0.12) / 5);
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 120, 700);
const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 3000);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.2; sun.shadow.camera.near = 1; sun.shadow.camera.far = 400; scene.add(sun, sun.target);
const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, glow, az, el) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, glow, az, el });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF4ECD2, 0xE9E6D8, 0xFFF4E0, 2.3, 0xF2F4FF, 0xD8C6A8, 2.05, 0, 68, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFCB80, 2.3, 0xF4E2C6, 0xC89A68, 1.85, 0.2, 72, 24),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9A58, 2.2, 0xE6C6D8, 0xB08060, 1.7, 0.7, 76, 12),
};
// one afternoon: bright through the match and the numbers, golden on "one in eight", sunset through the window on the last line
const SKY = [[0, 'DAY'], [T.b11 - 0.3, 'DAY'], [T.b11 + 1.6, 'GOLDEN'], [T.b12 - 0.1, 'GOLDEN'], [T.b12 + 2.4, 'SUNSET'], [DUR + 1, 'SUNSET']];
const sky = {};
function skyAt(t) {
  let i = 0; while (i < SKY.length - 2 && t >= SKY[i + 1][0]) i++;
  const a = PRE[SKY[i][1]], b = PRE[SKY[i + 1][1]], u = sm(SKY[i][0], SKY[i + 1][0], t);
  for (const k in a) sky[k] = Array.isArray(a[k]) ? [lerp(a[k][0], b[k][0], u), lerp(a[k][1], b[k][1], u), lerp(a[k][2], b[k][2], u)] : lerp(a[k], b[k], u);
  return sky;
}
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return { cv, g: cv.getContext('2d'), tx }; }
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const ctext = (g, s, x, y, font, col, al = 'center') => { g.font = font; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const noShadow = m => { m.castShadow = false; return m; };

// ───────────────────────── the launderette (the camera looks toward -z at the back wall; +x is to the right of the frame)
// floor x -5..5, z -4..9.5; back wall z = -4; left wall x = -5 with the folding counter; right wall x = 5 with a big window; ceiling y = 4
const XW = 5, ZB = -4, ZF = 9.5, HC = 4.0;
{
  const fl = new GB();
  for (let i = -5; i < 5; i++) for (let k = -4; k < 10; k++) fl.box(1, 0.04, 1, (i + k) % 2 ? 0xEDE7DA : 0x9FCFC4, i + 0.5, -0.02, k + 0.5);   // checked tiles
  const m = fl.mesh(); m.castShadow = false; scene.add(m);
}
{
  const wl = new GB(), WALL = 0xF4EEDF, TRIM = 0x6FB8AA;
  wl.box(2 * XW + 0.4, HC, 0.2, WALL, 0, HC / 2, ZB - 0.1);                                                     // back wall
  wl.box(2 * XW + 0.4, 0.5, 0.03, TRIM, 0, 0.25, ZB + 0.015);                                                   // a teal skirting band
  wl.box(0.2, HC, ZF - ZB, WALL, -XW - 0.1, HC / 2, (ZF + ZB) / 2);                                             // left wall
  wl.box(0.03, 0.5, ZF - ZB, TRIM, -XW + 0.015, 0.25, (ZF + ZB) / 2);
  // right wall with a window opening (z -2.4..3.4, y 0.95..3.25)
  wl.box(0.2, 0.95, ZF - ZB, WALL, XW + 0.1, 0.475, (ZF + ZB) / 2);
  wl.box(0.2, HC - 3.25, ZF - ZB, WALL, XW + 0.1, (HC + 3.25) / 2, (ZF + ZB) / 2);
  wl.box(0.2, 2.3, -2.4 - ZB, WALL, XW + 0.1, 2.1, (ZB - 2.4) / 2);
  wl.box(0.2, 2.3, ZF - 3.4, WALL, XW + 0.1, 2.1, (ZF + 3.4) / 2);
  wl.box(0.03, 0.5, ZF - ZB, TRIM, XW - 0.015, 0.25, (ZF + ZB) / 2);
  // window frame (white bars) and sill
  for (const z of [-2.4, -0.5, 1.5, 3.4]) wl.box(0.12, 2.3, 0.1, 0xFBFAF6, XW - 0.02, 2.1, z);
  wl.box(0.12, 0.1, 5.9, 0xFBFAF6, XW - 0.02, 3.22, 0.5); wl.box(0.12, 0.1, 5.9, 0xFBFAF6, XW - 0.02, 2.05, 0.5); wl.box(0.3, 0.08, 6.0, 0xFBFAF6, XW - 0.12, 0.96, 0.5);
  // posters on the left wall (plain colour blocks, no words)
  wl.box(0.03, 1.0, 0.72, 0xF2B233, -XW + 0.02, 2.4, -2.2); wl.box(0.035, 0.7, 0.5, 0xFBF6EA, -XW + 0.03, 2.45, -2.2); wl.box(0.04, 0.18, 0.36, 0x2FA39A, -XW + 0.04, 2.55, -2.2);
  wl.box(0.03, 0.9, 1.2, 0x3B6FB8, -XW + 0.02, 2.5, 4.2); wl.box(0.035, 0.5, 0.9, 0xFBF6EA, -XW + 0.03, 2.5, 4.2);
  const m = wl.mesh(); m.castShadow = false; scene.add(m);
  const ce = new GB(); ce.box(2 * XW + 0.4, 0.16, ZF - ZB + 0.2, 0xF8F5EE, 0, HC + 0.08, (ZF + ZB) / 2); const cm = ce.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x8C877C })); cm.castShadow = false; scene.add(cm);
}
// ceiling light panels (always on)
const panelM = new THREE.MeshBasicMaterial({ color: 0xFFF8EA, toneMapped: false });
{ const g = new THREE.BoxGeometry(2.2, 0.04, 0.7); for (const x of [-2.6, 0, 2.6]) for (const z of [-2.2, 1.0, 4.2, 7.4]) { const m = new THREE.Mesh(g, panelM); m.position.set(x, HC - 0.02, z); scene.add(m); } }
// the window: the sky outside (vertex colours follow the sky), a strip of buildings over the road
const winG = new THREE.PlaneGeometry(5.8, 2.3, 1, 6); winG.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(winG.attributes.position.count * 3), 3));
const winM = new THREE.Mesh(winG, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false })); winM.position.set(XW + 0.2, 2.1, 0.5); winM.rotation.y = -Math.PI / 2; scene.add(winM);
{ const b = new GB(); const r = rng(7801); for (let i = 0; i < 9; i++) { const h = 0.5 + r() * 0.9, w = 0.45 + r() * 0.35; b.box(0.05, h, w, [0xD9B48A, 0xC9A07A, 0xE3CBA6, 0xB88C66][i % 4], XW + 0.15, 0.95 + h / 2, -2.2 + i * 0.68); } const m = b.mesh(); m.castShadow = false; scene.add(m); }
function paintWindow(s) {
  const p = winG.attributes.position, c = winG.attributes.color;
  for (let i = 0; i < p.count; i++) { const u = (p.getY(i) + 1.15) / 2.3; c.setXYZ(i, lerp(s.hor[0], s.mid[0], u), lerp(s.hor[1], s.mid[1], u), lerp(s.hor[2], s.mid[2], u)); }
  c.needsUpdate = true;
}
// the folding counter on the left wall, baskets and folded piles; a bench and a plant under the window; a drinks machine in the back right corner
{
  const b = new GB();
  b.box(0.8, 0.9, 4.6, 0xE9E2D2, -XW + 0.45, 0.45, 0.6); b.box(0.86, 0.06, 4.7, 0x9A7A58, -XW + 0.45, 0.93, 0.6);
  const cols = [0xC8423A, 0x3B6FB8, 0xF6F1E6, 0x4C9A62, 0x7A4FA0, 0x2FA39A];
  for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) b.box(0.42, 0.07, 0.36, cols[(i * 2 + k) % cols.length], -XW + 0.45, 1.0 + k * 0.075, -1.1 + i * 1.05);
  b.box(0.5, 0.32, 0.56, 0x5E8FA8, -XW + 0.5, 1.12, 2.4); b.box(0.44, 0.1, 0.5, 0xF6F1E6, -XW + 0.5, 1.3, 2.4);              // a laundry basket
  b.box(0.55, 0.4, 2.4, 0xB98A5A, XW - 0.45, 0.4, 0.9); b.box(0.6, 0.05, 2.5, 0x9A7048, XW - 0.45, 0.62, 0.9);              // the bench
  b.cyl(0.22, 0.17, 0.45, 8, 0xC98556, XW - 0.5, 0.225, 3.0); b.ball(0.42, 1, 0x4C9A62, XW - 0.5, 0.78, 3.0, 1, 1.1, 1);    // a plant
  b.box(0.9, 1.95, 0.8, 0xB8383B, XW - 0.75, 0.975, ZB + 0.55); b.box(0.04, 1.2, 0.6, 0x23262E, XW - 1.21, 1.2, ZB + 0.55); b.box(0.045, 0.3, 0.4, 0xF7E4B0, XW - 1.215, 1.5, ZB + 0.55);
  b.box(0.7, 0.9, 0.5, 0xD8D2C4, -XW + 0.9, 0.45, ZB + 0.45);                                                                // a folded-up trolley stand
  const m = b.mesh(); scene.add(m);
}

// ───────────────────────── the machines: a bank of eight on the back wall (row 0 washers, row 1 dryers on top), each with a porthole
// whose glass is a canvas: tumbling clothes, then results. MX: column centres; MY: porthole heights; the front face at z = ZM.
const MX = [-1.35, -0.45, 0.45, 1.35], MY = [0.5, 1.5], ZM = ZB + 0.76, MW = 0.86, MHt = 0.98;
{
  const b = new GB();
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
    const x = MX[c], y0 = r * 1.0;
    b.box(MW, MHt, 0.74, 0xFBFAF7, x, y0 + MHt / 2 + 0.01, ZB + 0.38);                                           // the white body
    b.box(MW - 0.04, 0.14, 0.02, r ? 0x8E97A6 : 0x5E6B7A, x, y0 + MHt - 0.08, ZM + 0.005);                        // control strip
    b.box(0.16, 0.06, 0.02, 0x2FD27F, x + 0.22, y0 + MHt - 0.08, ZM + 0.012);                                     // a small green display
    b.cyl(0.035, 0.035, 0.03, 8, 0xD8D2C4, x - 0.25, y0 + MHt - 0.08, ZM + 0.015, Math.PI / 2, 0, 0);            // a knob
    b.box(MW - 0.1, 0.02, 0.02, 0xE2DED4, x, y0 + 0.08, ZM + 0.005);
  }
  b.box(4 * 0.9 + 0.08, 0.04, 0.8, 0xC9C4B8, 0, 1.0, ZB + 0.4);                                                   // the shelf between the rows
  b.box(4 * 0.9 + 0.2, 0.08, 0.85, 0xB9B4A8, 0, 2.02, ZB + 0.42);                                                  // a top cap
  const m = b.mesh(); scene.add(m);
}
const CLOTH = [[0xC8423A, 0xF6F1E6, 0x3B6FB8], [0x4C9A62, 0xF2B233, 0xF6F1E6], [0x7A4FA0, 0xD94F70, 0xF6F1E6], [0x2FA39A, 0xC8423A, 0x23315E],
  [0xF6F1E6, 0x3B6FB8, 0xE09A2B], [0xD9664A, 0x5E8FA8, 0xF6F1E6], [0xC8302C, 0xF6F1E6, 0xC8302C], [0x3B4A9A, 0x9AA2AE, 0xF6F1E6]];
const hex = c => '#' + c.toString(16).padStart(6, '0');
const PORT = [];
const rimGeo = new THREE.TorusGeometry(0.335, 0.05, 8, 28), glassGeo = new THREE.CircleGeometry(0.3, 40), rimMat = new THREE.MeshLambertMaterial({ color: 0xC9CED6 });
const handleGeo = new THREE.BoxGeometry(0.05, 0.16, 0.05), handleMat = new THREE.MeshLambertMaterial({ color: 0x9AA2AE });
for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
  const i = r * 4 + c, x = MX[c], y = MY[r], cv = canvasTex(256, 256);
  const door = new THREE.Group(); door.position.set(x - 0.36, y, ZM + 0.035);                                  // hinged on its left edge
  const rim = new THREE.Mesh(rimGeo, rimMat); rim.position.set(0.36, 0, 0); door.add(rim);
  const glass = new THREE.Mesh(glassGeo, new THREE.MeshBasicMaterial({ map: cv.tx, toneMapped: false })); glass.position.set(0.36, 0, 0.012); door.add(glass);
  const hd = new THREE.Mesh(handleGeo, handleMat); hd.position.set(0.7, 0, 0.03); door.add(hd);
  scene.add(door);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.3, 32), new THREE.MeshBasicMaterial({ color: 0x23262E })); hole.position.set(x, y, ZM + 0.003); scene.add(hole);   // the drum mouth behind an open door
  PORT.push({ i, r, c, x, y, cv, door, glass, cl: CLOTH[i] });
}
// the results each porthole shows: S4 eight new shirts (three games), S9 eight settings (three trades). Exactly one of eight has three wins:
// m6 (top row, third) for the shirts, m1 (bottom row, second) for the settings. 12 wins in 24 both times.
const RES1 = ['WLW', 'LWW', 'WWL', 'LLW', 'WLL', 'LWL', 'WWW', 'LLL'], LUCKY1 = 6;
const RES2 = ['LWL', 'WWW', 'WLW', 'LLW', 'WWL', 'LLL', 'LWW', 'WLL'], LUCKY2 = 1;
const GREEN = '#2FD27F', RED = '#FF5A4E', AMB = '#FFC84A', GREY = '#7E8494';
function mark(g, x, y, r, k, a = 1, sc = 1) {
  if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(sc, sc);
  g.fillStyle = k === 'W' ? '#1E9A50' : '#C8302C'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.lineWidth = r * 0.14; g.strokeStyle = 'rgba(255,255,255,0.85)'; g.stroke();
  g.strokeStyle = '#FFFFFF'; g.lineWidth = r * 0.26; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
  if (k === 'W') { g.moveTo(-r * 0.45, 0.02 * r); g.lineTo(-r * 0.1, r * 0.36); g.lineTo(r * 0.5, -r * 0.34); } else { g.moveTo(-r * 0.36, -r * 0.36); g.lineTo(r * 0.36, r * 0.36); g.moveTo(r * 0.36, -r * 0.36); g.lineTo(-r * 0.36, r * 0.36); }
  g.stroke(); g.restore();
}
function drum(g, P, t, dim = 0) {                                                  // tumbling clothes behind the glass
  g.fillStyle = '#1F2A3A'; g.fillRect(0, 0, 256, 256);
  const sp = 2.4 + 0.3 * P.i, a0 = t * sp + P.i * 1.3;
  for (let k = 0; k < 6; k++) { const a = a0 + k * 1.05, rad = 52 + 18 * Math.sin(t * 3 + k), x = 128 + Math.cos(a) * rad, y = 140 + Math.sin(a) * rad * 0.8;
    g.fillStyle = hex(P.cl[k % 3]); g.beginPath(); g.ellipse(x, y, 34, 22, a * 0.7, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(160,210,235,0.22)'; g.fillRect(0, 168 + 8 * Math.sin(t * 2.2 + P.i), 256, 100);   // water
  if (dim > 0) { g.fillStyle = `rgba(14,18,30,${(0.72 * dim).toFixed(3)})`; g.fillRect(0, 0, 256, 256); }
}
function glassShine(g) { const gr = g.createLinearGradient(40, 30, 200, 220); gr.addColorStop(0, 'rgba(255,255,255,0.28)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.04)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(100, 90, 70, 40, -0.6, 0, 7); g.fill(); }
const yourShirtIn = t => seg(t, T.shut - 0.2, T.shut + 0.25);                     // your red shirt tumbling in m0 at the end
function drawPort(P, t) {
  const g = P.cv.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  const in1 = t >= T.g1 - 0.05 && t < T.b6 - 0.25, in2 = t >= T.s1 - 0.05 && t < T.b11 + 0.2;
  const dim = Math.max(in1 ? seg(t, T.g1 - 0.3, T.g1) * (1 - seg(t, T.b6 - 0.6, T.b6 - 0.25)) : 0, in2 ? seg(t, T.s1 - 0.3, T.s1) * (1 - seg(t, T.b11 - 0.1, T.b11 + 0.2)) : 0);
  drum(g, P, t, dim);
  if (P.i === 0 && yourShirtIn(t) > 0) { const a = yourShirtIn(t), aa = t * 3.1; g.globalAlpha = a; g.fillStyle = '#C8302C'; g.beginPath(); g.ellipse(128 + 40 * Math.cos(aa), 140 + 32 * Math.sin(aa), 62, 40, aa * 0.6, 0, 7); g.fill(); g.fillStyle = '#F6F1E6'; g.beginPath(); g.ellipse(128 + 40 * Math.cos(aa) + 30 * Math.cos(aa + 1), 140 + 32 * Math.sin(aa) + 20 * Math.sin(aa + 1), 22, 12, aa, 0, 7); g.fill(); g.globalAlpha = 1; }
  if (in1 || in2) {
    const res = in1 ? RES1[P.i] : RES2[P.i], ts = in1 ? [T.g1, T.g2, T.g3] : [T.s1, T.s2, T.s3], lucky = in1 ? P.i === LUCKY1 : P.i === LUCKY2;
    const tl = in1 ? T.eight4 : T.one9, hl = seg(t, tl, tl + 0.3), fade = in1 ? 1 - seg(t, T.b6 - 0.6, T.b6 - 0.25) : 1 - seg(t, T.b11 - 0.1, T.b11 + 0.2);
    if (lucky && hl > 0) { g.globalAlpha = hl * fade * (0.8 + 0.2 * Math.sin(t * 7)); g.fillStyle = 'rgba(247,166,0,0.55)'; g.fillRect(0, 0, 256, 256); g.globalAlpha = 1; }
    const nextOn = !in1 && lucky && t >= T.b10 - 0.1;                                // the lucky setting's next trades replace its three ticks
    const up = nextOn ? seg(t, T.b10 - 0.1, T.b10 + 0.3) : 0;
    for (let k = 0; k < 3; k++) { const a = seg(t, ts[k], ts[k] + 0.18) * fade, sc = 0.7 + 0.3 * back(seg(t, ts[k], ts[k] + 0.3));
      const dimO = !lucky && hl > 0 ? 1 - 0.55 * hl : 1;
      mark(g, 54 + k * 74, lerp(128, 74, up), lerp(34, 22, up), res[k], a * dimO, sc); }
    if (nextOn) for (let k = 0; k < 6; k++) { const a = seg(t, T.nx[k], T.nx[k] + 0.15) * fade; mark(g, 54 + (k % 3) * 74, 140 + Math.floor(k / 3) * 62, 25, NEXT[k], a, 0.7 + 0.3 * back(seg(t, T.nx[k], T.nx[k] + 0.3))); }
    if (lucky && hl > 0 && !nextOn) { g.globalAlpha = hl * fade; ctext(g, in1 ? 'LUCKY?' : '3 IN A ROW', 128, 204, '900 30px Figtree', '#FFE6A8'); g.globalAlpha = 1; }
  }
  glassShine(g);
  P.cv.tx.needsUpdate = true;
}
// door angles: yours (m0) opens on the last line, takes your shirt and shuts; m6 opens when its shirt "seems lucky" and closes again
function doorAngle(P, t) {
  if (P.i === 0) return -1.75 * eo(seg(t, T.b12 - 0.3, T.b12 + 0.25)) * (1 - eio(seg(t, T.shut, T.shut + 0.35)));
  if (P.i === LUCKY1) return -1.6 * eo(seg(t, T.fly - 0.25, T.fly + 0.15)) * (1 - eio(seg(t, T.b6 + 0.2, T.b6 + 0.7)));
  return 0;
}

// ───────────────────────── the TV over the machines (a canvas, redrawn every frame)
const TVX = 0, TVY = 2.78, TVZ = ZB + 0.09, TVW = 2.5, TVH = 1.406;
{ const b = new GB(); b.box(TVW + 0.12, TVH + 0.12, 0.08, 0x15171E, TVX, TVY, TVZ - 0.045); b.box(0.3, 0.12, 0.1, 0x2A2D36, TVX, TVY - TVH / 2 - 0.06, TVZ - 0.06); scene.add(b.mesh()); }
const TVC = canvasTex(1024, 576);
const tvM = new THREE.MeshBasicMaterial({ map: TVC.tx, toneMapped: false });
const tv = new THREE.Mesh(new THREE.PlaneGeometry(TVW, TVH), tvM); tv.position.set(TVX, TVY, TVZ); scene.add(tv);
// a price path for the chart (deterministic) and the moving average drawn as "the setting"
const PATH = []; { const r = rng(7802); let p = 300; for (let i = 0; i < 46; i++) { p += (r() - 0.48) * 34 + 9 * Math.sin(i * 0.45); p = Math.max(170, Math.min(420, p)); PATH.push(p); } }
const MA = PATH.map((_, i) => { let s = 0, n = 0; for (let k = Math.max(0, i - 5); k <= i; k++) { s += PATH[k]; n++; } return s / n; });
function chart(g, x0, y0, w, h, n, t, opts = {}) {
  g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { const y = y0 + h * i / 4; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + w, y); g.stroke(); }
  const N = Math.min(n, PATH.length), cw = w / PATH.length, sy = v => y0 + (v - 160) / 280 * h;
  for (let i = 1; i < N; i++) { const o = PATH[i - 1], c = PATH[i], up = c < o, x = x0 + (i + 0.5) * cw, hi = Math.min(o, c) - 10 - 6 * Math.abs(Math.sin(i * 1.7)), lo = Math.max(o, c) + 10 + 6 * Math.abs(Math.cos(i * 1.3));
    g.fillStyle = up ? GREEN : RED; g.fillRect(x - 2, sy(hi), 4, sy(lo) - sy(hi)); g.fillRect(x - cw * 0.32, sy(Math.min(o, c)), cw * 0.64, Math.max(4, sy(Math.max(o, c)) - sy(Math.min(o, c)))); }
  if (opts.ma > 0) { g.globalAlpha = opts.ma; g.strokeStyle = AMB; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); for (let i = 1; i < N; i++) { const x = x0 + (i + 0.5) * cw, y = sy(MA[i]); if (i === 1) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); g.globalAlpha = 1; }
  return { cw, sy };
}
function shirtIcon(g, x, y, s, col, a = 1) {
  g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s, s); g.fillStyle = col; g.beginPath();
  g.moveTo(-26, -34); g.lineTo(-12, -40); g.quadraticCurveTo(0, -30, 12, -40); g.lineTo(26, -34); g.lineTo(44, -14); g.lineTo(32, -4); g.lineTo(24, -12); g.lineTo(24, 40); g.lineTo(-24, 40); g.lineTo(-24, -12); g.lineTo(-32, -4); g.lineTo(-44, -14); g.closePath(); g.fill();
  g.restore();
}
function stamp(g, s, x, y, a, sc, col = AMB) { if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(-0.12); g.scale(sc, sc); g.strokeStyle = col; g.lineWidth = 8; rr(g, -170, -50, 340, 100, 18); g.stroke(); ctext(g, s, 0, 4, '900 60px Figtree', col); g.restore(); }
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));
function drawTV(t) {
  const g = TVC.g, w = 1024, h = 576; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.lineCap = 'butt';
  g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h);
  const m = t < T.turn - 0.05 ? 'match' : t < T.why + 0.35 ? 'turn' : t < T.b4 - 0.05 ? 'why' : t < T.b5 - 0.05 ? 'odds' : t < T.b6 - 0.05 ? 'credit' : t < T.b7 - 0.05 ? 'setting' : t < T.rehook - 0.05 ? 'try' : t < T.b9 - 0.05 ? 'proof' : t < T.b10 - 0.05 ? 'eight' : t < T.b11 - 0.05 ? 'next' : 'split';
  if (m === 'match') {                                                             // the match: 90+2', 1-1; the winner at 1.5 s; full time
    g.fillStyle = '#2E8B47'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) if (i % 2) { g.fillStyle = '#34974E'; g.fillRect(i * w / 8, 0, w / 8, h); }
    g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 5; g.strokeRect(36, 84, w - 72, h - 120); g.beginPath(); g.moveTo(w / 2, 84); g.lineTo(w / 2, h - 36); g.stroke(); g.beginPath(); g.arc(w / 2, (h + 48) / 2, 64, 0, 7); g.stroke();
    g.strokeRect(w - 150, (h + 48) / 2 - 110, 114, 220); g.strokeRect(36, (h + 48) / 2 - 110, 114, 220);
    const gl = seg(t, -0.8, T.goal), bx = lerp(520, w - 44, eio(gl)), by = lerp(250, (h + 48) / 2 + 14, eio(gl));
    for (let i = 0; i < 12; i++) { const k = (i * 7) % 12, x = 230 + k * 58 + 24 * Math.sin(t * 2.1 + i) + 150 * Math.min(1, gl * 1.2) * (i < 6 ? 1 : 0.5), y = 150 + ((i * 53) % 9) * 40 + 12 * Math.cos(t * 1.8 + i);
      g.fillStyle = i < 6 ? '#C8302C' : '#3B6FD8'; g.beginPath(); g.arc(Math.min(w - 70, x), y, 15, 0, 7); g.fill(); g.strokeStyle = '#FFFFFF'; g.lineWidth = 3; g.stroke(); }
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(bx, by, 10, 0, 7); g.fill();
    rr(g, 24, 16, 560, 62, 16); g.fillStyle = 'rgba(8,10,26,0.86)'; g.fill();
    const scored = t >= T.goal; ctext(g, t >= T.ft ? 'FT' : "90+2'", 82, 48, '800 32px JBM', AMB); ctext(g, 'REDS', 204, 48, '800 28px Inter', '#FFFFFF'); ctext(g, scored ? '2 – 1' : '1 – 1', 340, 48, '900 40px JBM', scored ? '#3BE08E' : '#FFFFFF'); ctext(g, 'BLUES', 480, 48, '800 28px Inter', '#FFFFFF');
    if (scored) { const a = win(t, T.goal, T.ft - 0.4, 0.08, 0.2), p = back(c01((t - T.goal) / 0.35)); g.globalAlpha = a; g.fillStyle = 'rgba(8,10,26,0.45)'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h / 2 + 30); g.scale(p, p); rr(g, -250, -80, 500, 160, 40); g.fillStyle = '#1E9A50'; g.fill(); ctext(g, 'GOAL!', 0, -6, '900 112px Figtree', '#FFFFFF'); g.restore(); g.globalAlpha = 1; }
    if (t >= T.ft) { const a = seg(t, T.ft, T.ft + 0.25); g.globalAlpha = a; rr(g, w / 2 - 330, h - 104, 660, 76, 38); g.fillStyle = 'rgba(8,10,26,0.88)'; g.fill(); ctext(g, 'FULL TIME · REDS WIN 2 – 1', w / 2, h - 65, '900 40px Figtree', '#3BE08E'); g.globalAlpha = 1; }
  }
  if (m === 'turn' || m === 'setting') {                                            // a price chart with your setting (the amber line) and its three wins
    if (m === 'setting') ctext(g, 'YOUR SHIRT = YOUR SETTING', w / 2, 46, '800 38px Inter', '#FFD27A');            // the turn needs no header: the board says it
    const t0 = m === 'turn' ? T.turn - 0.05 : T.b6 - 0.05, n = 8 + Math.floor(c01((t - t0) / 1.3) * 38);
    const { cw, sy } = chart(g, 60, 96, w - 120, 400, n, t, { ma: m === 'turn' ? 1 : 0.4 + 0.6 * Math.abs(Math.sin(t * 4)) * (t > T.setting6 ? 1 : 0) + (t > T.setting6 ? 0 : 0.6) });
    if (m === 'turn') { const TK = [[14, T.trading2], [26, T.lucky2], [38, T.shirt2]]; TK.forEach(([i, ti]) => { const a = seg(t, ti, ti + 0.2); if (a > 0 && n > i) { const x = 60 + (i + 0.5) * cw; mark(g, x, sy(PATH[i]) - 66, 30, 'W', a, 0.7 + 0.3 * back(seg(t, ti, ti + 0.3))); } }); }
    if (m === 'setting' && t > T.setting6) { const a = seg(t, T.setting6, T.setting6 + 0.25); g.globalAlpha = a; rr(g, w / 2 - 150, 470, 300, 70, 35); g.fillStyle = AMB; g.fill(); ctext(g, 'your setting', w / 2, 506, '900 38px Figtree', '#1C1300'); g.globalAlpha = 1; }
  }
  if (m === 'why') { const a = seg(t, T.why + 0.35, T.why + 0.65); g.globalAlpha = a; shirtIcon(g, w / 2, h / 2 + 10, 3.2, '#C8302C'); ctext(g, '7', w / 2, h / 2 + 40, '900 120px Figtree', '#FFFFFF'); ctext(g, '?', w / 2 - 280, h / 2, '900 260px Fraunces', AMB); ctext(g, '?', w / 2 + 280, h / 2, '900 260px Fraunces', AMB); g.globalAlpha = 1; }
  if (m === 'odds') {                                                               // 50% x 50% x 50% = 1 in 8
    const parts = [['50%', T.team, '#FFFFFF'], ['× 50%', T.three4, '#FFFFFF'], ['× 50%', T.row4, '#FFFFFF']];
    parts.forEach(([s, ti, c], k) => { const a = seg(t, ti, ti + 0.2); g.globalAlpha = a; ctext(g, s, 200 + k * 300, 250, '900 96px JBM', c); g.globalAlpha = 1; });
    for (let k = 0; k < 3; k++) { const a = seg(t, [T.g1, T.g2, T.g3][k], [T.g1, T.g2, T.g3][k] + 0.2); g.globalAlpha = a; ctext(g, `game ${k + 1}`, 200 + k * 300, 336, '700 32px Inter', 'rgba(255,255,255,0.7)'); g.globalAlpha = 1; }
    if (t >= T.eight4) { const a = seg(t, T.eight4, T.eight4 + 0.25), p = back(seg(t, T.eight4, T.eight4 + 0.35)); g.globalAlpha = a; g.save(); g.translate(w / 2, 450); g.scale(p, p); rr(g, -270, -66, 540, 132, 66); g.fillStyle = AMB; g.fill(); ctext(g, '= 1 in 8', 0, 4, '900 84px JBM', '#1C1300'); g.restore(); g.globalAlpha = 1; }
  }
  if (m === 'credit') {                                                             // eight new shirts: one looks lucky and takes the credit
    for (let k = 0; k < 8; k++) { const r = Math.floor(k / 4), c = k % 4, x = 200 + c * 208, y = 210 + (1 - r) * 190, lucky = k === LUCKY1, hl = lucky ? seg(t, T.seems, T.seems + 0.3) : 0;
      shirtIcon(g, x, y, 1.45, lucky && hl > 0 ? '#F7A600' : '#C8302C', lucky ? 1 : 1 - 0.55 * seg(t, T.seems, T.seems + 0.3));
      const res = RES1[k]; for (let q = 0; q < 3; q++) mark(g, x - 44 + q * 44, y + 78, 17, res[q], lucky ? 1 : 1 - 0.55 * seg(t, T.seems, T.seems + 0.3)); }
    if (t >= T.credit) { const a = seg(t, T.credit, T.credit + 0.25); stamp(g, '+ CREDIT', 200 + 2 * 208 + 4, 160, a, pop(t, T.credit), AMB); }
  }
  if (m === 'try') {                                                                // the settings you try; the one with three wins becomes your rule
    ctext(g, 'SETTINGS YOU TRY', w / 2, 50, '800 36px Inter', '#FFD27A');
    const ROWS = [['setting 1', 'WL', [T.try7 + 0.05, T.try7 + 0.3]], ['setting 2', 'L', [T.few + 0.05]], ['setting 3', 'WWW', [T.wins7, T.three7, T.row7]]];
    ROWS.forEach(([lab, res, ts], k) => { const y = 150 + k * 128, a = seg(t, ts[0] - 0.15, ts[0] + 0.05); if (a <= 0) return; const rule = k === 2 && t >= T.rule, dimO = t >= T.rule && k < 2 ? 0.35 : 1;
      g.globalAlpha = a * dimO; rr(g, 70, y - 50, w - 140, 100, 50); g.fillStyle = rule ? 'rgba(247,166,0,0.25)' : 'rgba(255,255,255,0.07)'; g.fill(); if (rule) { g.strokeStyle = AMB; g.lineWidth = 4; g.stroke(); }
      ctext(g, lab, 120, y + 2, '800 40px Figtree', '#FFFFFF', 'left'); g.globalAlpha = 1;
      for (let q = 0; q < res.length; q++) mark(g, 520 + q * 96, y, 36, res[q], seg(t, ts[q], ts[q] + 0.18) * dimO, 0.7 + 0.3 * back(seg(t, ts[q], ts[q] + 0.3))); });
    stamp(g, 'MY RULE', w - 230, 470, seg(t, T.rule, T.rule + 0.15), 1.25 - 0.25 * eo(seg(t, T.rule, T.rule + 0.25)), AMB);
  }
  if (m === 'proof') {                                                              // the rehook: three wins in a row, PROOF?
    chart(g, 60, 70, w - 120, 440, 46, t, { ma: 0.35 }); g.fillStyle = 'rgba(11,16,36,0.62)'; g.fillRect(0, 0, w, h);
    for (let q = 0; q < 3; q++) { const ti = [T.rehook + 0.05, T.rehook + 0.35, T.row8][q]; mark(g, w / 2 - 170 + q * 170, 220, 70, 'W', seg(t, ti, ti + 0.15), 0.7 + 0.3 * back(seg(t, ti, ti + 0.3))); }
    if (t >= T.proof) { const a = seg(t, T.proof, T.proof + 0.2), p = 1 + 0.05 * Math.sin((t - T.proof) * 9); g.globalAlpha = a; g.save(); g.translate(w / 2, 420); g.scale(p, p); ctext(g, 'PROOF?', 0, 0, '900 120px Figtree', AMB); g.restore(); g.globalAlpha = 1; }
  }
  if (m === 'eight') {                                                              // 8 settings with no edge x 1 in 8 = 1 that wins three in a row
    const parts = [['8 settings', T.eight9, 330], ['× 1 in 8', T.edge, 720]];
    parts.forEach(([s, ti, x]) => { const a = seg(t, ti, ti + 0.2); g.globalAlpha = a; ctext(g, s, x, 170, '900 64px JBM', '#FFFFFF'); g.globalAlpha = 1; });
    if (t >= T.average) { const a = seg(t, T.average, T.average + 0.2); g.globalAlpha = a; ctext(g, 'on average', w / 2, 270, '700 36px Figtree', 'rgba(255,255,255,0.8)'); g.globalAlpha = 1; }
    if (t >= T.one9) { const a = seg(t, T.one9, T.one9 + 0.2), p = back(seg(t, T.one9, T.one9 + 0.35)); g.globalAlpha = a; g.save(); g.translate(w / 2, 380); g.scale(p, p); rr(g, -300, -62, 600, 124, 62); g.fillStyle = AMB; g.fill(); ctext(g, '1 wins 3 in a row', 0, 4, '900 56px JBM', '#1C1300'); g.restore(); g.globalAlpha = 1; }
    if (t >= T.anyway) { for (let q = 0; q < 3; q++) mark(g, w / 2 - 100 + q * 100, 500, 34, 'W', seg(t, T.anyway + q * 0.08, T.anyway + q * 0.08 + 0.15), pop(t, T.anyway + q * 0.08)); }
  }
  if (m === 'next') {                                                               // its next trades: coin flips
    const ph = (t - T.b10) * 9, sx = Math.abs(Math.cos(ph)); g.fillStyle = '#F7B500'; g.beginPath(); g.ellipse(w / 2, 170, 100 * Math.max(0.08, sx), 100, 0, 0, 7); g.fill(); g.strokeStyle = '#A86A00'; g.lineWidth = 9; g.stroke();          // a coin flipping (the marks are in the porthole and on the board)
  }
  if (m === 'split') {                                                              // one shirt in eight, one setting in eight
    const off = seg(t, T.maybe + 0.2, T.maybe + 1.0);
    g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, 40); g.lineTo(w / 2, h - 40); g.stroke();
    const a1 = 0.3 + 0.7 * seg(t, T.b11, T.shirt11), a2 = 0.3 + 0.7 * seg(t, T.eight11a + 0.3, T.setting11);
    g.globalAlpha = a1; ctext(g, 'SHIRTS', w / 4, 64, '800 40px Inter', '#FFD27A'); shirtIcon(g, w / 4, 200, 1.8, '#C8302C');
    if (t >= T.eight11a) { g.globalAlpha = seg(t, T.eight11a, T.eight11a + 0.2); ctext(g, '1 in 8', w / 4, 380, '900 96px JBM', AMB); }
    g.globalAlpha = a2; ctext(g, 'SETTINGS', w * 0.75, 64, '800 40px Inter', '#FFD27A'); g.strokeStyle = AMB; g.lineWidth = 8; g.beginPath(); for (let i = 0; i < 9; i++) { const x = w * 0.75 - 90 + i * 22, y = 200 - 40 * Math.sin(i * 0.8) - i * 4; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke();
    if (t >= T.eight11b) { g.globalAlpha = seg(t, T.eight11b, T.eight11b + 0.2); ctext(g, '1 in 8', w * 0.75, 380, '900 96px JBM', AMB); }
    if (t >= T.same) { g.globalAlpha = seg(t, T.same, T.same + 0.25); ctext(g, 'SAME LUCK', w / 2, 500, '900 60px Figtree', '#FFFFFF'); }
    g.globalAlpha = 1; if (off > 0) { g.globalAlpha = 0.88 * off; g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
  }
  TVC.tx.needsUpdate = true;
}

// ───────────────────────── people: you, your friend, two fans watching the match, a woman folding, a man at the dryers
const HAIRS = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0x8A3A22];
const TEAM = 0xC8302C;
function figure(o = {}) {
  const g = new THREE.Group(), top = o.robe;
  const body = person({ robe: top, skin: o.skin, short: o.short, hair: o.hair, s: 1.0 }); g.add(body);
  const mk1 = () => { const a = new THREE.Group(), b = new GB(); b.cyl(0.07, 0.08, 0.52, 6, o.sleeve ?? top, 0, -0.26, 0); b.ball(0.085, 0, o.skin, 0, -0.52, 0); a.add(b.mesh()); return a; };
  const arm = mk1(); arm.position.set(0.1, 1.18, 0.27); arm.rotation.z = 0.15; g.add(arm);
  const arm2 = mk1(); arm2.position.set(0.1, 1.18, -0.27); arm2.rotation.z = 0.15; g.add(arm2);
  let up = null; if (o.cheer) { up = armsUp(o.sleeve ?? top, o.skin, o.scarf); g.add(up); }
  if (o.stripe) { const b = new GB(); b.cyl(0.245, 0.274, 0.12, 7, o.stripe, 0, 0.92, 0); g.add(b.mesh()); }      // a white band on the team shirt
  g.userData = { arm, arm2, body, up }; scene.add(g); return g;
}
const faceTo = (dx, dz) => Math.atan2(-dz, dx);
const YOU0 = [-1.35, -1.75], YOUB = [-1.6, -0.6];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const youG = figure({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, cheer: true }); youG.userData.body.material = YOU_MAT;
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.66, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false })); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFE2B0, 0, 9, 1.4); scene.add(youLight);
const FRIEND = { x: -0.45, z: -1.45 }, FRIEND2 = { x: 1.05, z: 0.3 }, FAN_A0 = { x: 0.75, z: 0.25 }, FAN_B0 = { x: 1.4, z: -0.3 }, FAN_A = { x: 1.6, z: 0.45 }, FAN_B = { x: 2.3, z: 0.0 }, FOLD = { x: -3.85, z: 0.3 }, LOAD = { x: 2.45, z: -2.2 };
const aside = t => eio(seg(t, T.why - 0.1, T.b4 + 0.5));                           // on "here's why" everyone steps away from the machines
const friend = figure({ robe: TEAM, skin: SKIN[1], short: 0x1C1C22, stripe: 0xF6F1E6, cheer: true });
const fanA = figure({ robe: TEAM, skin: SKIN[2], short: 0x4A3222, stripe: 0xF6F1E6, cheer: true, scarf: [0xC8302C, 0xF6F1E6] });
const fanB = figure({ robe: TEAM, skin: SKIN[4], hair: 0x6B4A2E, stripe: 0xF6F1E6, cheer: true, scarf: [0xF6F1E6, 0xC8302C] });
const folder = figure({ robe: 0x2FA39A, skin: SKIN[0], hair: 0x1C1C22 });
const loader = figure({ robe: 0x3B6FB8, skin: SKIN[2], short: 0x9A9FA6, cheer: true });
// a third fan sitting on the bench under the window, a boy at the drinks machine
const benchFan = figure({ robe: TEAM, skin: SKIN[3], short: 0x2A1E16, stripe: 0xF6F1E6, cheer: true });
const BENCH = { x: 3.6, z: 1.2 };
const friendPos = t => { const u = aside(t); return [lerp(FRIEND.x, FRIEND2.x, u), lerp(FRIEND.z, FRIEND2.z, u)]; };
const fanPos = (a, b, t) => { const u = aside(t); return [lerp(a.x, b.x, u), lerp(a.z, b.z, u)]; };
const basket = (() => { const b = new GB(); b.box(0.5, 0.3, 0.42, 0x5E8FA8, 0, 0, 0); b.box(0.44, 0.08, 0.36, 0xF6F1E6, 0, 0.17, 0); b.box(0.2, 0.06, 0.3, 0x4C9A62, 0.06, 0.22, 0.02); const m = b.mesh(); scene.add(m); return m; })();

// the shirts: yours (red, white sleeves, a gold 7) in your arms; the lucky one from m6; both face +x like the people
function shirtGeo(num = 7) {
  const b = new GB();
  b.box(0.05, 0.56, 0.46, TEAM, 0, 0, 0); b.box(0.05, 0.08, 0.47, 0xF6F1E6, 0, -0.24, 0);                       // body and a white hem
  for (const s of [-1, 1]) { b.box(0.05, 0.2, 0.22, 0xF6F1E6, 0, 0.17, s * 0.31, s * 0.55, 0, 0); }               // sleeves
  b.box(0.055, 0.06, 0.16, 0xF6F1E6, 0, 0.27, 0);                                                                 // collar
  b.box(0.06, 0.045, 0.18, 0xF2C230, 0.005, 0.1, 0.0); b.box(0.06, 0.26, 0.045, 0xF2C230, 0.005, -0.05, -0.03, 0.32, 0, 0);   // a gold 7
  return b.geo();
}
const SHIRT_G = shirtGeo();
const shirtMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
const myShirt = new THREE.Mesh(SHIRT_G, shirtMat); myShirt.castShadow = true; scene.add(myShirt);
const luckyShirt = new THREE.Mesh(SHIRT_G, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0xF7A600, emissiveIntensity: 0 })); luckyShirt.castShadow = true; scene.add(luckyShirt);
const rosette = (() => { const b = new GB(); b.cyl(0.11, 0.11, 0.03, 12, 0xF7B500, 0, 0, 0, 0, 0, Math.PI / 2); b.cyl(0.07, 0.07, 0.035, 10, 0xFFE27A, 0, 0, 0, 0, 0, Math.PI / 2); b.box(0.02, 0.18, 0.05, 0xF7B500, 0, -0.14, -0.04, 0.3, 0, 0); b.box(0.02, 0.18, 0.05, 0xF7B500, 0, -0.14, 0.04, -0.3, 0, 0); const m = b.mesh(); m.castShadow = false; return m; })();
scene.add(rosette);
// the coin that flips over the lucky setting (S10)
const coinM = new THREE.MeshLambertMaterial({ vertexColors: true, color: 0xF7B500, emissive: 0xA86A00, emissiveIntensity: 0.4 });
const coin3 = new THREE.Mesh(BIGCOIN(0.15, 0.04), coinM); coin3.castShadow = true; scene.add(coin3);

// ───────────────────────── positions over time
const YOU1 = [-0.75, -2.3];
const youPos = t => { const a = aside(t), u = eio(seg(t, T.b12 - 0.3, T.toss - 0.05)); const x = lerp(YOU0[0], YOUB[0], a), z = lerp(YOU0[1], YOUB[1], a); return [lerp(x, YOU1[0], u), 0, lerp(z, YOU1[1], u)]; };   // on the last line you step up to your washer
const youFace = t => { const wk = win(t, T.why - 0.1, T.b4 + 0.2, 0.25, 0.3), toTV = seg(t, T.b4 + 0.2, T.b4 + 0.7) * (1 - seg(t, T.b11 - 0.2, T.b11 + 0.4)), toM = seg(t, T.b12 - 0.3, T.toss - 0.1);
  let f = faceTo(0.1, 1); f = lerp(f, faceTo(-0.25, 1.15), wk); f = lerp(f, faceTo(1.6, -3.3) + 2 * Math.PI, toTV); f = lerp(f, faceTo(-0.6, -0.9) + 2 * Math.PI, toM); return f; };
const youTg = (dy = 1.2) => t => { const p = youPos(t); return [p[0], p[1] + dy, p[2]]; };
const cheerAt = t => win(t, T.goal + 0.02, T.ft + 0.6, 0.12, 0.45);                 // the room jumps at the winner

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame)
const BANKK = (d = 7.6, az = -3, el = 5, dn = 4.6, dx = 0) => ({ tg: [dx, 1.6, ZM - 0.05], d, az, el, dn });
const TVK = (d = 4.8, az = 0, el = 0, dn = 1.4) => ({ tg: [TVX, TVY, TVZ], d, az, el, dn });
const CAM = [
  { t: 0, tg: [-0.1, 1.5, -2.0], d: 9.4, az: 0, el: 12, dn: 4.6 },                                          // frame 0: the whole launderette, the TV, the machines, you
  { t: 1.4, tg: [-0.1, 1.5, -2.0], d: 8.8, az: -1, el: 12, dn: 4.6, mv: 1 },
  { t: T.goal + 0.75, tg: [0.8, 1.7, -1.3], d: 6.4, az: 8, el: 10, dn: 3.4, mv: 4 },                         // beat 2: the winner goes in, the fans jump
  { t: T.every + 0.05, tg: [0.75, 1.7, -1.3], d: 6.1, az: 6, el: 10, dn: 3.4 },
  { t: T.every + 0.75, tg: [-0.9, 1.35, -1.6], d: 5.0, az: -4, el: 11, dn: 4.2, mv: 4 },                     // "every fan": you hug your shirt, the friend gives up
  { t: T.turn - 0.1, tg: [-0.9, 1.35, -1.6], d: 4.6, az: -8, el: 11, dn: 4.2 },
  { t: T.turn + 0.55, ...TVK(4.9, 0, 1, 1.4), mv: 4 },                                                        // the turn: the TV becomes your lucky setting
  { t: T.why - 0.05, ...TVK(4.5, 2, 1, 1.4) },
  { t: T.why + 0.85, ...BANKK(7.7, -6, 6, 4.6), mv: 4 },                                                     // "here's why": the bank of eight
  { t: T.eight4 + 0.3, ...BANKK(7.2, -2, 5, 4.6), mv: 1 },
  { t: T.fly + 0.5, tg: [0.75, 1.75, -2.6], d: 5.6, az: 12, el: 6, dn: 3.8, mv: 4 },                           // the lucky shirt comes out
  { t: T.credit + 0.2, tg: [1.4, 1.8, -0.75], d: 5.4, az: 16, el: 7, dn: 3.8, mv: 4 },                         // ... and its fan holds it up
  { t: T.b6 + 0.15, tg: [1.35, 1.8, -0.75], d: 5.2, az: 18, el: 7, dn: 3.8 },
  { t: T.shirt6 + 0.4, tg: [-0.8, 2.2, -3.0], d: 6.4, az: -10, el: 12, dn: 4.0, mv: 4 },                      // "your shirt is a setting": past you to the TV
  { t: T.b7 + 0.1, tg: [-0.75, 2.2, -3.0], d: 6.1, az: -8, el: 12, dn: 4.0 },
  { t: T.few + 0.5, ...TVK(4.6, -3, 1, 1.4), mv: 4 },                                                         // the settings you try
  { t: T.rule + 0.25, ...TVK(4.3, -1, 1, 1.4), mv: 1 },
  { t: T.rehook + 0.6, ...TVK(3.35, 0, 0, 1.2), mv: 4 },                                                      // the rehook: closer, PROOF?
  { t: T.b9 - 0.05, ...TVK(3.1, 1, 0, 1.2) },
  { t: T.b9 + 0.75, ...BANKK(7.5, -2, 5, 4.6), mv: 4 },                                                      // eight settings, no edge
  { t: T.anyway + 0.1, ...BANKK(7.0, -5, 5, 4.6), mv: 1 },
  { t: T.b10 - 0.1, ...BANKK(6.9, -4, 5, 4.6) },
  { t: T.b10 + 0.6, tg: [-0.2, 0.95, ZM], d: 3.7, az: 4, el: 18, dn: 2.6, mv: 4 },                             // its next trades: the coin flips over it
  { t: T.b11 - 0.05, tg: [-0.2, 0.95, ZM], d: 3.45, az: 1, el: 18, dn: 2.6 },
  { t: T.b11 + 0.9, tg: [-0.5, 1.6, -2.2], d: 9.2, az: 0, el: 10, dn: 3.9, mv: 4 },                            // golden: one shirt in eight, one setting in eight
  { t: T.b12 - 0.2, tg: [-0.5, 1.6, -2.2], d: 8.8, az: -1, el: 10, dn: 3.9 },
  { t: T.b12 + 0.5, tg: [-1.0, 0.9, -2.5], d: 8.0, az: 13, el: 16, dn: 12, mv: 4 },                           // sunset: you put the shirt in the wash, under the last card
  { t: T.washed + 0.2, tg: [-1.0, 0.9, -2.5], d: 7.6, az: 10, el: 16, dn: 12, mv: 1 },
  { t: DUR + 0.4, tg: [-0.95, 0.9, -2.5], d: 8.1, az: 5, el: 16, dn: 12 },                                    // linear: the camera keeps drifting to the last frame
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
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.min(HC - 0.25, Math.max(tg[1] + d * Math.sin(el) + wob[1], 0.6)), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, the board, chips, labels)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
{ const st = document.createElement('style'); st.textContent = `
.bub{font:800 30px/1 'Figtree',sans-serif;color:#1C1300;background:#FFFDF5;padding:14px 22px 13px;border-radius:26px;box-shadow:0 8px 22px rgba(5,7,20,.4);white-space:nowrap;}
.bub::after{content:'';position:absolute;left:50%;bottom:-14px;margin-left:-10px;border:10px solid transparent;border-top:12px solid #FFFDF5;border-bottom:0;}
.bub b{color:#C8302C;}
`; document.head.appendChild(st); }
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null, brdEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl && e !== brdEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
const YMIN = SH ? 700 : 560;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 150) / 780) * 780 + 150, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);
const putB = (e, p, o, sc = 1) => place(e, c01((p[0] - 250) / 580) * 580 + 250, Math.min(1500, Math.max(YMIN, p[1])), p[2] ? o : 0, sc);       // speech bubbles are wide: keep them inside the frame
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
const markup = l => l.replace(/\*([^*]+)\*/g, '<em>$1</em>');
banEl = BAN ? mk('ban', (BAN.sub ? `<div class="s">${BAN.sub}</div>` : '') + `<div class="n">${BAN.lines.map(markup).join('\n')}</div>`) : null;

// ── the board (OPEN text = board, 16 Dec 2026): a live scoreboard at y 205-365 from frame 0 to the end. BOARD_PH lists its phases
// ({t, title, cells: [[label, value, cls]]}; a value may be a function of t; cls '' white, 'g' green, 'r' red, 'a' amber). A cell whose
// value or class differs from the phase before flashes for half a second when the phase starts; a new title fades in.
const stepN = (t, steps) => Math.max(1, steps.filter(s => t >= s).length);
const G3 = [T.g1, T.g2, T.g3];
const cntUpTo = (times, kind) => t => String(times.filter((ti, k) => t >= ti && NEXT[k] === kind).length);
const BOARD_PH = !BRD ? [] : [
  { t: -9, title: BRD.title, cells: BRD.cells.map(c => [c[0], c[1], '']) },
  { t: T.goal, title: BRD.title, cells: [['worn', '4', ''], ['won', '4', 'g'], ['washed', '0', '']] },
  { t: T.turn, title: 'your lucky setting', cells: [['used', '3', ''], ['won', '3', 'g']] },
  { t: T.team, title: 'a team that wins half its games', cells: [['each game', '50%', ''], ['in a row', t => String(stepN(t, G3)), ''], ['chance', t => ['50%', '25%', '12.5%'][stepN(t, G3) - 1], '']] },
  { t: T.eight4, title: 'a team that wins half its games', cells: [['each game', '50%', ''], ['in a row', '3', ''], ['chance', '1 in 8', 'a']] },
  { t: T.b5, title: '8 new shirts · 3 games each', cells: [['new shirts', '8', ''], ['look lucky', '…', '']] },
  { t: T.seems, title: '8 new shirts · 3 games each', cells: [['new shirts', '8', ''], ['look lucky', '1', 'a']] },
  { t: T.credit, title: '8 new shirts · 3 games each', cells: [['new shirts', '8', ''], ['look lucky', '1', 'a'], ['real effect', '0', '']] },
  { t: T.b6, title: 'your setting', cells: [['tried', '0', ''], ['won 3 in a row', '…', '']] },
  { t: T.try7, title: 'your setting', cells: [['tried', '1', ''], ['won 3 in a row', '…', '']] },
  { t: T.few, title: 'your setting', cells: [['tried', '2', ''], ['won 3 in a row', '…', '']] },
  { t: T.one7, title: 'your setting', cells: [['tried', '3', ''], ['won 3 in a row', '…', '']] },
  { t: T.row7, title: 'your setting', cells: [['tried', '3', ''], ['won 3 in a row', '1', 'a']] },
  { t: T.rule, title: 'your rule', cells: [['trades', '3', ''], ['won', '3', 'g']] },
  { t: T.proof, title: 'your rule', cells: [['trades', '3', ''], ['won', '3', 'g'], ['proof?', '?', 'a']] },
  { t: T.b9, title: '8 settings · no edge', cells: [['tested', '8', ''], ['edge', '0', ''], ['won 3 in a row', '…', '']] },
  { t: T.one9, title: '8 settings · no edge', cells: [['tested', '8', ''], ['edge', '0', ''], ['won 3 in a row', '1', 'a']] },
  { t: T.b10, title: 'its next trades', cells: [['won', cntUpTo(T.nx, 'W'), 'g'], ['lost', cntUpTo(T.nx, 'L'), 'r']] },
  { t: T.b11, title: 'luck alone', cells: [['lucky shirts', '…', ''], ['lucky settings', '…', '']] },
  { t: T.eight11a, title: 'luck alone', cells: [['lucky shirts', '1 in 8', 'a'], ['lucky settings', '…', '']] },
  { t: T.eight11b, title: 'luck alone', cells: [['lucky shirts', '1 in 8', 'a'], ['lucky settings', '1 in 8', 'a']] },
  { t: T.b12, title: BRD.title, cells: [['worn', '4', ''], ['won', '4', 'g'], ['washed', '0', '']] },
  { t: T.washed, title: BRD.title, cells: [['worn', '4', ''], ['won', '4', 'g'], ['washed', '1', 'a']] },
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
const chip = mk('chip', ''), chipA = mk('chip am', 'the same luck · on a chart');
const youTag = mk('tag am', 'you');
const bub0 = mk('bub', '“Don’t wash it, it’s <b>lucky</b>!”');
const BUBW = [['<b>lucky</b> shirt!', FAN_A0, 2.85, 0.25], ['same <b>socks</b>!', FAN_B0, 2.6, 0.45], ['ok, keep it!', FRIEND, 2.75, 1.0]];
const bubs = BUBW.map(([s]) => mk('bub', s));
const bubCredit = mk('bub', 'it’s the <b>shirt</b>!');
const luckyTag = mk('tag am', '★ lucky');
const rehookChip = mk('chip am', 'three wins feel like proof…');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${markup(LS.lines[0])}</span>\n<span>${markup(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Our sums: a team that wins half its games wins 3 in a row 1 time in 8 (0.5 × 0.5 × 0.5), shirt or not; 8 settings\nwith no edge: on average 1 wins its first 3 trades, then 50/50. Independent results, fees left out. Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };

// the lucky shirt's path (S5): out of m6's porthole, up in front of the bank, then into fan A's raised hands
const P6 = PORT[LUCKY1];
function luckyShirtAt(t) {
  const u1 = eio(seg(t, T.fly, T.fly + 0.8)), u2 = eio(seg(t, T.credit - 0.75, T.credit + 0.05)), gone = seg(t, T.b6 + 0.35, T.b6 + 0.75);
  const a = [P6.x, P6.y, ZM + 0.05], b = [0.85, 2.05, ZM + 0.9], c = [FAN_A.x + 0.05, 2.3, FAN_A.z];
  let p = [lerp(a[0], b[0], u1), lerp(a[1], b[1], u1) + 0.3 * Math.sin(Math.PI * u1), lerp(a[2], b[2], u1)];
  p = [lerp(p[0], c[0], u2), lerp(p[1], c[1], u2) + 0.35 * Math.sin(Math.PI * u2), lerp(p[2], c[2], u2)];
  return { p, vis: t >= T.fly && gone < 1, sc: Math.max(0.01, (0.6 + 0.4 * u1) * (1 - gone)), spin: 0.6 * Math.sin(t * 2.2) * (1 - u2) };
}

function updateUI(t) {
  updateCaption(t);
  updateBoard(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe, T.maybe + 0.4))).toFixed(3);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  if (brdEl) place(brdEl, W / 2, 205, 1, 1, '-50%', '0%');
  const yp = youPos(t);
  putW(youTag, proj(yp[0], 2.2, yp[2]), Math.max(win(t, -1, T.goal + 0.4, 0.01, 0.2), win(t, T.shirt6 - 0.1, T.b7 + 0.3, 0.2, 0.2)), 1);
  putB(bub0, proj(yp[0] + 0.05, 2.75, yp[2]), win(t, -1, T.goal - 0.05, 0.01, 0.2), 1);
  BUBW.forEach(([, o, hy, dt], k) => { const e = bubs[k], t0 = T.goal + dt, t1 = k < 2 ? T.every + 0.45 : T.turn - 0.25; putB(e, proj(o.x, hy, o.z), win(t, t0, t1, 0.15, 0.25), pop(t, t0)); });
  { const ls = luckyShirtAt(t); putW(luckyTag, proj(ls.p[0], ls.p[1] + 0.55, ls.p[2]), ls.vis ? win(t, T.lucky5, T.credit - 0.05, 0.2, 0.15) : 0, pop(t, T.lucky5)); }
  putB(bubCredit, proj(FAN_A.x - 0.1, 3.05, FAN_A.z), win(t, T.credit + 0.1, T.b6 + 0.3, 0.2, 0.2), pop(t, T.credit + 0.1));
  put(chipA, W / 2, 472, win(t, T.turn + 0.05, T.why + 0.1, 0.2, 0.2), pop(t, T.turn + 0.05));
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.eight4 + 0.1, T.b5 - 0.1, 'luck alone · 1 in 8'], [T.takes - 0.1, T.b6 - 0.15, 'a coincidence takes the credit'], [T.back10, T.b11 - 0.2, 'the luck doesn’t come with it']]) { const oo = win(t, a, b, 0.2, 0.2); if (oo > co) { co = oo; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co * (t > T.maybe ? 0 : 1), cp);
  put(rehookChip, W / 2, 412, win(t, T.rehook + 0.15, T.b9 + 0.3, 0.18, 0.2), pop(t, T.rehook + 0.15));
  if (lcard) { lL2.style.opacity = seg(t, T.shirt12 - 0.1, T.shirt12 + 0.2).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 940, seg(t, T.maybe, T.maybe + 0.3), pop(t, T.maybe)); }
}

// ───────────────────────── one frame
const _hold = new THREE.Vector3(), _ax = new THREE.Vector3(0, 1, 0);
function pose(g, x, z, f, t, ph, o = {}) {                                         // place a figure, with a little life in it
  const ud = g.userData, ch = o.cheer || 0;
  g.position.set(x, 0.015 * Math.abs(Math.sin(t * 2 + ph)) + 0.22 * ch * Math.abs(Math.sin((t - T.goal) * 7.5)), z); g.rotation.y = f;
  ud.body.rotation.z = 0.03 * Math.sin(t * 1.3 + ph) + (o.lean || 0);
  if (ud.up) ud.up.visible = ch > 0.35;
  ud.arm.visible = ud.arm2.visible = !(ud.up && ud.up.visible);
  ud.arm.rotation.z = o.a1 ?? 0.15 + 0.05 * Math.sin(t * 1.7 + ph); ud.arm2.rotation.z = o.a2 ?? 0.15 + 0.05 * Math.sin(t * 1.5 + ph + 1);
}
function renderAt(t) {
  const s = skyAt(t), glow = s.glow;
  scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]); paintWindow(s);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)];
  setCamera(t);
  drawTV(t); PORT.forEach(P => { drawPort(P, t); P.door.rotation.y = doorAngle(P, t); });
  const ch = cheerAt(t);
  // you: hugging your shirt; at the goal you jump with it; you face the TV for "your shirt is a setting"; on the last line you step up and wash it
  const yp = youPos(t), yf = youFace(t), toss = seg(t, T.toss, T.shut - 0.05);
  pose(youG, yp[0], yp[2], yf, t, 0.3, { cheer: 0, a1: 1.15 + 0.2 * ch - 0.6 * toss, a2: 1.15 + 0.2 * ch - 0.2 * toss });
  youG.position.y += 0.18 * ch * Math.abs(Math.sin((t - T.goal) * 7.5));
  _hold.set(0.36, 1.02 + 0.06 * ch, 0).applyAxisAngle(_ax, yf);
  { const h = [yp[0] + _hold.x, youG.position.y + _hold.y, yp[2] + _hold.z], into = [PORT[0].x, PORT[0].y, ZM - 0.05], u = eio(toss);
    myShirt.position.set(lerp(h[0], into[0], u), lerp(h[1], into[1], u) + 0.25 * Math.sin(Math.PI * u), lerp(h[2], into[2], u));
    myShirt.rotation.set(0, lerp(yf, -Math.PI / 2, u), 0); myShirt.scale.setScalar(1 - 0.55 * u); myShirt.visible = t < T.shut + 0.05; }
  YOU_MAT.emissiveIntensity = 0.12 + 0.45 * glow;
  youRing.position.set(yp[0], 0.03, yp[2]); youRing.scale.setScalar(1.05 + 0.07 * Math.sin(t * 5));
  youLight.position.set(yp[0] + 0.6, 2.6, yp[2] + 1.4); youLight.intensity = 9 * glow;
  // your friend: reaches for your shirt (to wash it), gives up at the goal and cheers; later watches the TV
  { const reach = 1 - seg(t, T.goal - 0.15, T.goal + 0.1), fp = friendPos(t), walk = seg(t, T.why - 0.1, T.b4 + 0.6) > 0 && seg(t, T.why - 0.1, T.b4 + 0.6) < 1;
    pose(friend, fp[0], fp[1], walk ? faceTo(1.75, 1.35) : t > T.b4 ? faceTo(-0.4, -1) : faceTo(-1, -0.3), t, 1.1, { cheer: ch, a1: 0.25 + 1.25 * reach, a2: 0.2 }); }
  // the fans: watching the match, jumping at the winner; fan A catches the lucky shirt and holds it up; they head home at sunset
  const leave = eo(seg(t, T.b12 + 0.2, DUR));
  { const hold = seg(t, T.credit - 0.25, T.credit + 0.05) * (1 - seg(t, T.b6 + 0.35, T.b6 + 0.75)), pa = fanPos(FAN_A0, FAN_A, t), pb = fanPos(FAN_B0, FAN_B, t);
    pose(fanA, pa[0] + 1.2 * leave, pa[1] + 1.6 * leave, leave > 0.02 ? faceTo(0.3, 1) : faceTo(-0.25 - 0.3 * aside(t), -1), t, 2.0, { cheer: Math.max(ch, hold) });
    pose(fanB, pb[0] + 1.0 * leave, pb[1] + 1.8 * leave, leave > 0.02 ? faceTo(0.2, 1) : faceTo(-0.35 - 0.3 * aside(t), -1), t, 2.7, { cheer: ch }); }
  pose(benchFan, BENCH.x + 0.3 * leave, BENCH.z + 1.5 * leave, leave > 0.02 ? faceTo(0.1, 1) : faceTo(-0.9, -1), t, 3.3, { cheer: ch });
  pose(folder, FOLD.x, FOLD.z, faceTo(-1, 0), t, 4.1, { a1: 0.9 + 0.35 * Math.sin(t * 3.2), a2: 0.9 + 0.35 * Math.sin(t * 3.2 + 1.6) });
  pose(loader, LOAD.x, LOAD.z, faceTo(-0.75, -1), t, 5.3, { cheer: ch * 0.9, a1: 1.05, a2: 1.05 });
  { const lf = loader.rotation.y; _hold.set(0.42, 1.0, 0).applyAxisAngle(_ax, lf); basket.position.set(LOAD.x + _hold.x, loader.position.y + _hold.y, LOAD.z + _hold.z); basket.rotation.y = lf; basket.visible = !(loader.userData.up && loader.userData.up.visible); }
  // the lucky shirt and its rosette
  { const ls = luckyShirtAt(t); luckyShirt.visible = ls.vis; luckyShirt.position.set(...ls.p); luckyShirt.rotation.set(0, -Math.PI / 2 + ls.spin, 0); luckyShirt.scale.setScalar(ls.sc);
    luckyShirt.material.emissiveIntensity = 0.5 * seg(t, T.lucky5, T.lucky5 + 0.3) * (0.7 + 0.3 * Math.sin(t * 8));
    const ro = seg(t, T.credit, T.credit + 0.2); rosette.visible = ls.vis && ro > 0; rosette.position.set(ls.p[0] + 0.12 * ls.sc, ls.p[1] + 0.05 * ls.sc, ls.p[2] + 0.04); rosette.rotation.set(0, -Math.PI / 2 + ls.spin, 0); rosette.scale.setScalar(Math.max(0.01, ro * ls.sc * (1 + 0.15 * back(seg(t, T.credit, T.credit + 0.3)) - 0.15))); }
  // the coin flipping over the lucky setting's machine (S10)
  { const on = win(t, T.next10 - 0.2, T.b11 - 0.15, 0.15, 0.2); coin3.visible = on > 0.01; const k = Math.max(0, T.nx.findIndex((x, i) => t < (T.nx[i + 1] ?? 99) && t >= x)), t0 = T.nx[k] - 0.35, u = c01((t - t0) / 0.45);
    coin3.position.set(PORT[LUCKY2].x + 0.46, 1.0 + 0.5 * Math.sin(Math.PI * u), ZM + 0.4); coin3.rotation.set(Math.PI / 2 + u * Math.PI * 4, 0.3, 0); coin3.scale.setScalar(Math.max(0.01, on)); }
  panelM.color.setRGB(1, lerp(0.97, 0.9, glow), lerp(0.92, 0.78, glow));
  tvM.color.setScalar(1 - 0.1 * glow);
  const S2 = 9;
  sun.target.position.set(0, 1, -1); sun.position.set(sd[0] * 60, sd[1] * 60 + 1, -1 + sd[2] * 60);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[-2.0, 2.0, ZB, ZM + 0.1, 0, 2.1, 'machines'], [-1.4, 1.4, ZB, TVZ + 0.1, 2.0, 3.6, 'tv'], [-XW, -XW + 0.9, -1.8, 3.0, 0, 1.4, 'counter'], [XW - 0.8, XW, -0.4, 2.2, 0, 0.7, 'bench'], [XW - 1.25, XW, ZB, ZB + 1.0, 0, 2.0, 'drinks']];
  for (const o of [FRIEND, FRIEND2, FAN_A0, FAN_B0, FAN_A, FAN_B, FOLD, LOAD, BENCH, { x: YOU0[0], z: YOU0[1] }, { x: YOUB[0], z: YOUB[1] }, { x: YOU1[0], z: YOU1[1] }]) boxes.push([o.x - 0.4, o.x + 0.4, o.z - 0.4, o.z + 0.4, 0, 1.9, 'person']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    if (c.x < -XW + 0.25 || c.x > XW - 0.25 || c.z < ZB + 0.25 || c.z > ZF - 0.2 || c.y > HC - 0.15) hit = 'wall';
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (!hit && c.x > x0 - 0.3 && c.x < x1 + 0.3 && c.z > z0 - 0.3 && c.z < z1 + 0.3 && c.y > y0 - 0.3 && c.y < y1 + 0.3) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt; window.CAMERA = camera; window.SCENE = scene;   // CAMERA and SCENE: for debugging only
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', board: BOARD_PH.slice(1).map(p => r3(p.t)), games: G3.map(r3), trades: [T.s1, T.s2, T.s3].map(r3), next: T.nx.map(r3), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '900 112px Figtree', '900 92px Figtree', '900 120px Figtree', '900 60px Figtree', '900 50px Figtree', '800 50px Figtree', '900 38px Figtree', '800 40px Figtree', '900 30px Figtree', '700 36px Figtree', '800 30px Figtree', '700 38px Figtree', '800 58px JBM', '900 96px JBM', '900 104px JBM', '900 84px JBM', '900 66px JBM', '900 40px JBM', '800 32px JBM', '800 22px Inter', '700 19px Inter', '800 38px Inter', '800 36px Inter', '800 34px Inter', '800 44px Inter', '800 40px Inter', '800 28px Inter', '700 32px Inter', '700 22px Inter', '500 18px Inter', '900 260px Fraunces', '900 80px Fraunces'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
