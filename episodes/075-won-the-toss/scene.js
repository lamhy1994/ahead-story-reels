// Won the Toss (episode 75, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a local football ground on a sunny Saturday, the coin toss at the centre spot before kick-off. The referee's
// coin is already in the air on frame 0; you (amber, captain, "heads") and the other captain ("tails") look up; both teams warm up behind
// them; people line the far rail; a scoreboard screen stands over the clubhouse. At 1.45 s the coin drops into the referee's palm and the
// whole rail flips coins of its own (beat 2). The board at the top (OPEN text = board) keeps the score: heads and tails, then your week,
// the side facing up, 350,757 flips, the lean against luck, your twenty trades, a hundred fair coins, twenty on both sides.
// At the turn the screen becomes your best trading week. "Here's why": the coin in the palm, then a slow replay: the side facing up glows,
// the coin wobbles and stays up longer. The rail flips and flips (350,757), the screen draws the lean hiding inside luck, the coins land
// as your twenty trades (12 wins: it feels like skill), a hundred fair coins (a quarter of them look skilled, and a quarter of the rail
// glows). Golden light: the toss again, twenty flips, twenty trades. Sunset: you hold up the coin. You won the toss.
import * as THREE from 'three';
import { SKIN, rng, GB, crowdGeos, bushTree, runner, athlete, goalFrame } from './kit.js';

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
// text: board -> the top band (y 205-365) is taken for the whole video; everything else in the top band moves down by SH
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, SH = (BAN || BRD) ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  heads1: wt(1, 'Heads') - 0.05, tails1: wt(1, 'tails:') - 0.08, one1: wt(1, 'one') - 0.08, side1: wt(1, 'side') - 0.08, land1: wt(1, 'land') - 0.08, more1: wt(1, 'more') - 0.08,
  turn: S(2) - 0.05, best: wt(2, 'best') - 0.08, trading2: wt(2, 'trading') - 0.08, week2: wt(2, 'week') - 0.08, proves: wt(2, 'proves') - 0.08, nothing2: wt(2, 'nothing.') - 0.08,
  why: S(3) - 0.05, why3: wt(3, 'why.') - 0.08,
  b4: S(4) - 0.05, not4: wt(4, 'Not') - 0.08, tails4: wt(4, 'tails:') - 0.08, side4: wt(4, 'side') - 0.08, facing: wt(4, 'facing') - 0.08, up4: wt(4, 'up') - 0.08, flip4: wt(4, 'flip.') - 0.08,
  b5: S(5) - 0.05, coin5: wt(5, 'coin') - 0.08, wobbles: wt(5, 'wobbles,') - 0.08, stays: wt(5, 'stays') - 0.08, up5: wt(5, 'up') - 0.08, longer: wt(5, 'longer.') - 0.08,
  b6: S(6) - 0.05, took: wt(6, 'took') - 0.08, n350: wt(6, '350,000') - 0.08, flips6: wt(6, 'flips') - 0.08, measure: wt(6, 'measure') - 0.08,
  b7: S(7) - 0.05, lean: wt(7, 'lean') - 0.08, small: wt(7, 'small') - 0.08, hides: wt(7, 'hides') - 0.08, luck: wt(7, 'luck.') - 0.08,
  b8: S(8) - 0.05, trade8: wt(8, 'trade') - 0.08, flip8: wt(8, 'flip') - 0.08, win8: wt(8, 'win') - 0.08, lose8: wt(8, 'lose.') - 0.08,
  rehook: S(9) - 0.05, twelve: wt(9, 'twelve') - 0.08, twenty9: wt(9, 'twenty') - 0.08, feels: wt(9, 'feels') - 0.08, skill: wt(9, 'skill.') - 0.08,
  b10: S(10) - 0.05, coin10: wt(10, 'coin') - 0.08, no10: wt(10, 'no') - 0.08, edge: wt(10, 'edge') - 0.08, one10: wt(10, 'one') - 0.08, four: wt(10, 'four.') - 0.08,
  b11: S(11) - 0.05, coin11: wt(11, 'coin') - 0.08, twenty11a: wt(11, 'twenty', 0) - 0.08, flips11: wt(11, 'flips.') - 0.08, but11: wt(11, 'But') - 0.08, yourself: wt(11, 'yourself') - 0.08, twenty11b: wt(11, 'twenty', 1) - 0.08, trades11: wt(11, 'trades.') - 0.08,
  b12: S(12) - 0.05, maybe1: wt(12, 'Maybe', 0) - 0.1, beat: wt(12, 'beat') - 0.08, market: wt(12, 'market.') - 0.08, maybe2: wt(12, 'Maybe', 1) - 0.1, won: wt(12, 'won') - 0.08, toss: wt(12, 'toss.') - 0.08,
  end: E(12),
};
T.beat2 = 1.45;                              // the coin drops into the referee's palm and the whole rail flips coins
T.catch = 1.22;                              // the referee's coin lands in his palm, heads up (it started heads up)
T.use = T.end + 0.3;
T.replay0 = T.facing - 0.25;                 // the slow replay: the coin leaves the thumb, the side facing up glows
T.replay1 = T.b6 + 0.35;                     // ... and lands back in the palm, the same side up
T.toss2 = T.b11 + 0.15;                      // the toss again in golden light (twenty flips)
const TR_SPAN = T.lose8 + 0.42 - T.trade8;   // your twenty trades land over this many seconds (no coin on the 24 s segment join)
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 140, 800);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.1, 3000);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.25; sun.shadow.camera.near = 1; sun.shadow.camera.far = 400; scene.add(sun, sun.target);
const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF4ECD2, 0xE9E6D8, 0xFFF1D6, 3.1, 0xCFE8FF, 0xD2AE7C, 1.8, 0, 40, 52, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 2.9, 0xE8D2B0, 0xC08A55, 1.6, 0.2, 30, 24, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9A58, 2.5, 0xD8B8E0, 0xA87A58, 1.9, 0.7, 22, 9, 0xFFB060, 56),
};
// one Saturday afternoon: bright through the toss and the sums, golden for the toss again, sunset on the last line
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

// ───────────────────────── the ground: grass with mowing stripes, white lines, two goals, a rail, a clubhouse with a screen, trees, floodlights
const PW = 64, PD = 42;                                                     // pitch: x -32..32, z -21..21; the centre spot at the origin
const grass = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x7DB25A })); grass.receiveShadow = true; scene.add(grass);
const gd = new GB();
for (let i = 0; i < 16; i++) gd.box(4, 0.02, PD, i % 2 ? 0x5FA346 : 0x6BAF50, -PW / 2 + 2 + i * 4, 0.01, 0);                  // the stripes
const LW = 0.14, LC = 0xF6F4EE, LY = 0.025;
gd.box(PW, 0.012, LW, LC, 0, LY, -PD / 2); gd.box(PW, 0.012, LW, LC, 0, LY, PD / 2); gd.box(LW, 0.012, PD, LC, -PW / 2, LY, 0); gd.box(LW, 0.012, PD, LC, PW / 2, LY, 0); gd.box(LW, 0.012, PD, LC, 0, LY, 0);
for (const s of [-1, 1]) { const x0 = s * PW / 2, x1 = s * (PW / 2 - 12), x2 = s * (PW / 2 - 4.5);
  gd.box(LW, 0.012, 26, LC, x1, LY, 0); gd.box(12, 0.012, LW, LC, (x0 + x1) / 2, LY, -13); gd.box(12, 0.012, LW, LC, (x0 + x1) / 2, LY, 13);
  gd.box(LW, 0.012, 11, LC, x2, LY, 0); gd.box(4.5, 0.012, LW, LC, (x0 + x2) / 2, LY, -5.5); gd.box(4.5, 0.012, LW, LC, (x0 + x2) / 2, LY, 5.5); }
gd.cyl(0.3, 0.3, 0.014, 12, LC, 0, LY + 0.002, 0);                                                                         // the centre spot
// the rail along the far touchline (people stand behind it) and a low step for the second row
for (let x = -27; x <= 27; x += 1.5) gd.box(0.08, 1.05, 0.08, 0xF2EFE8, x, 0.52, -23);
gd.box(54.2, 0.08, 0.1, 0xF2EFE8, 0, 1.02, -23); gd.box(54.2, 0.06, 0.08, 0xF2EFE8, 0, 0.55, -23);
gd.box(56, 0.4, 3.2, 0xCFC7B6, 0, 0.2, -26.4);
// the clubhouse behind the rail, and the screen on two posts above its roof (facing +z)
gd.box(26, 3.8, 7, 0xE9E1D0, 0, 1.9, -33.5); gd.box(27, 0.4, 8, 0x8A4A3A, 0, 3.95, -33.5);
for (let i = 0; i < 9; i++) gd.box(1.4, 1.2, 0.08, 0x9FC8DE, -11 + i * 2.75, 2.0, -29.95);
gd.box(2.0, 2.6, 0.08, 0x6A4E3A, 11.8, 1.3, -29.95);
const SCX = -18, SCY = 6.7, SCZ = -28.5, SCW = 8.4, SCH = 7.2, SCA = Math.atan2(-SCX, -SCZ);     // the screen stands left of the clubhouse, turned to face the centre spot
const scrG = new THREE.Group(); scrG.position.set(SCX, 0, SCZ); scrG.rotation.y = SCA; scene.add(scrG);
{ const sb = new GB(); for (const s of [-1, 1]) sb.box(0.45, SCY + SCH / 2 + 0.3, 0.45, 0x4A4E58, s * (SCW / 2 - 1.2), (SCY + SCH / 2 + 0.3) / 2, -0.4); sb.box(SCW + 0.6, SCH + 0.6, 0.35, 0x1A1C22, 0, SCY, -0.2); const m = sb.mesh(); m.castShadow = true; scrG.add(m); }
// floodlights at the four corners
const FLOOD = [[-34, -25], [34, -25], [-34, 25], [34, 25]];
for (const [x, z] of FLOOD) { gd.cyl(0.22, 0.34, 15, 8, 0x8A8F96, x, 7.5, z); gd.box(3.2, 0.25, 0.25, 0x6A707C, x, 15.1, z); }
const gdM = gd.mesh(); gdM.receiveShadow = true; scene.add(gdM);
const lampM = new THREE.MeshLambertMaterial({ color: 0xE8EEF2, emissive: 0xFFF2C8, emissiveIntensity: 0 });
{ const lb = new GB(); for (const [x, z] of FLOOD) for (let i = -1; i <= 1; i++) lb.box(0.8, 0.6, 0.35, 0xFFFFFF, x + i * 0.95, 15.6, z + (z < 0 ? 0.25 : -0.25)); const m = new THREE.Mesh(lb.geo(), lampM); scene.add(m); }
const SCR = canvasTex(1024, 878);
const scrM = new THREE.MeshBasicMaterial({ map: SCR.tx, toneMapped: false, fog: false });
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCW, SCH), scrM); screen.position.set(0, SCY, -0.01); scrG.add(screen);
{ const gL = goalFrame(7.32, 2.44, 2.0); gL.position.set(-PW / 2, 0, 0); scene.add(gL); const gR = goalFrame(7.32, 2.44, 2.0); gR.position.set(PW / 2, 0, 0); gR.rotation.y = Math.PI; scene.add(gR); }
{ const tr = rng(7501); for (const [x, z, h] of [[-26, -40, 9], [-16, -41, 10], [-6, -42, 9.5], [6, -42, 10.5], [16, -41, 9.2], [26, -40, 9.8], [-40, -30, 9], [-42, -14, 10], [-41, 2, 9.4], [-40, 18, 9.8], [40, -30, 9.6], [42, -14, 9.2], [41, 2, 10.2], [40, 18, 9], [-34, -38, 8.4], [34, -38, 8.8]]) { const m = bushTree(h, tr); m.position.set(x, 0, z); scene.add(m); } }
{ const fl = new GB(); for (const [x, z] of [[-PW / 2, -PD / 2], [PW / 2, -PD / 2], [-PW / 2, PD / 2], [PW / 2, PD / 2]]) { fl.cyl(0.03, 0.03, 1.5, 5, 0xF2EFE8, x, 0.75, z); fl.box(0.02, 0.32, 0.42, 0xF7D24A, x, 1.32, z + 0.22); } scene.add(fl.mesh()); }

// ───────────────────────── people: the referee, the two captains, both teams warming up, the people on the rail
const HAIRS = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0x8A3A22];
const TOPS = [0x3B6FB8, 0xC8423A, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xB8483A, 0x23315E, 0xE8E2D0, 0x5E6B7A, 0xD94F70, 0x3B4A9A, 0x5E8FA8];     // no yellow or amber: amber is you
const faceTo = (dx, dz) => Math.atan2(-dz, dx);
const REF = [0, 0, -0.35];
const ref = athlete({ top: 0x1C1D24, shorts: 0x1C1D24, stripe: 0x1C1D24, skin: SKIN[1], hair: 0x1C1C22, shoe: 0x1C1D24, mood: 'flat' }); ref.position.set(...REF); ref.rotation.y = faceTo(0, 1); scene.add(ref);
ref.traverse(o => { if (o.isMesh) o.castShadow = true; });
const YOU0 = [-1.3, 0, 0.15], OPP0 = [1.3, 0, 0.15];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.1 });
const youG = athlete({ top: 0xF7A600, shorts: 0x23262E, stripe: 0xFFE7A8, skin: SKIN[3], hair: 0x2A1E16, mood: 'smile', mat: YOU_MAT }); youG.position.set(...YOU0); youG.rotation.y = faceTo(1, -0.35); scene.add(youG);
const oppG = athlete({ top: 0xC8423A, shorts: 0xF2F2F2, stripe: 0xFFFFFF, skin: SKIN[1], hair: 0x1C1C22, mood: 'flat' }); oppG.position.set(...OPP0); oppG.rotation.y = faceTo(-1, -0.35); scene.add(oppG);
for (const g of [youG, oppG]) g.traverse(o => { if (o.isMesh) o.castShadow = true; });
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.72, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false })); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFE2B0, 0, 9, 1.4); scene.add(youLight);
// both teams warm up behind the captains: yours in teal (left half), theirs in red (right half), jogging loops
const PLAYERS = []; const PR = rng(7502);
for (let k = 0; k < 14; k++) { const side = k < 7 ? -1 : 1, j = k % 7;
  const g = runner({ shirt: side < 0 ? 0x2FA39A : 0xC8423A, shorts: side < 0 ? 0x23315E : 0xF2F2F2, skin: SKIN[Math.floor(PR() * 5)], hair: HAIRS[Math.floor(PR() * 6)], shoe: 0x2A2A2A, sleeve: side < 0 ? 0x2FA39A : 0xC8423A });
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(g);
  PLAYERS.push({ g, cx: side * (7.5 + (j % 3) * 1.2), cz: -7.5 + (j % 2) * 1.2, rx: 4.2 + (j % 3) * 0.8, rz: 2.2 + (j % 2) * 0.6, w: 0.42 + 0.05 * (j % 3), ph: j / 7 * Math.PI * 2 + PR() * 0.4, dir: side }); }
// the people on the rail (two rows) and a few by the corner: an instanced crowd; each holds a coin to flip
const CROWD = [];
for (let i = 0; i < 26; i++) CROWD.push({ x: -25 + i * 2 + (PR() - 0.5) * 0.5, z: -23.9, y: 0 });
for (let i = 0; i < 24; i++) CROWD.push({ x: -24 + i * 2.05 + (PR() - 0.5) * 0.4, z: -26.2, y: 0.4 });
CROWD.forEach((p, i) => { p.f = faceTo(-p.x * 0.02, 1); p.top = TOPS[i % TOPS.length]; p.skin = SKIN[Math.floor(PR() * 5)]; p.hair = HAIRS[Math.floor(PR() * 6)]; p.ph = PR() * 6.28; p.lit = i % 4 === 1; p.off = PR(); });
const CG = crowdGeos();
const crB = new THREE.InstancedMesh(CG.body, new THREE.MeshLambertMaterial({ vertexColors: true }), CROWD.length), crH = new THREE.InstancedMesh(CG.head, new THREE.MeshLambertMaterial({ vertexColors: true }), CROWD.length), crR = new THREE.InstancedMesh(CG.hair, new THREE.MeshLambertMaterial({ vertexColors: true }), CROWD.length);
const _col = new THREE.Color();
CROWD.forEach((p, i) => { crB.setColorAt(i, _col.set(p.top)); crH.setColorAt(i, _col.set(p.skin)); crR.setColorAt(i, _col.set(p.hair)); });
for (const m of [crB, crH, crR]) { m.frustumCulled = false; m.castShadow = true; scene.add(m); }
const _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _hv = new THREE.Vector3(), _cv = new THREE.Vector3();
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _p4 = new THREE.Vector3(), _s4 = new THREE.Vector3(1, 1, 1), _ax = new THREE.Vector3(0, 1, 0), _e = new THREE.Euler();
let crowdLit = -1;
function updateCrowd(t) {
  const lit = t >= T.one10 + 0.05 && t < T.b11 + 0.4 ? 1 : 0;
  if (lit !== crowdLit) { crowdLit = lit; CROWD.forEach((p, i) => crB.setColorAt(i, _col.set(lit && p.lit ? 0xF7A600 : p.top))); crB.instanceColor.needsUpdate = true; }
  const cheer = win(t, T.rehook + 0.1, T.b10, 0.3, 0.4);
  CROWD.forEach((p, i) => { const bob = 0.02 * Math.sin(t * 1.9 + p.ph) + 0.12 * cheer * Math.max(0, Math.sin(t * 7 + p.ph)) + (lit && p.lit ? 0.08 * Math.abs(Math.sin(t * 5 + p.ph)) : 0);
    _q4.setFromAxisAngle(_ax, p.f + 0.12 * Math.sin(t * 0.6 + p.ph));
    _p4.set(p.x, p.y + bob * 0.5, p.z); _m4.compose(_p4, _q4, _s4); crB.setMatrixAt(i, _m4);
    _p4.set(p.x, p.y + 1.43 + bob, p.z); _m4.compose(_p4, _q4, _s4); crH.setMatrixAt(i, _m4); crR.setMatrixAt(i, _m4); });
  for (const m of [crB, crH, crR]) m.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── coins: the referee's coin (big, heads and tails drawn on its faces), and the coins the rail flips
function faceTex(letter, ring) {
  const { cv, g, tx } = canvasTex(256, 256);
  const gr = g.createRadialGradient(110, 100, 10, 128, 128, 128); gr.addColorStop(0, '#FFE7A0'); gr.addColorStop(1, '#D89A22'); g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill();
  g.strokeStyle = ring; g.lineWidth = 14; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke();
  ctext(g, letter, 128, 136, '900 150px Fraunces', '#8A5A10'); tx.needsUpdate = true; return { cv, tx };
}
const HT = faceTex('H', '#B8801A'), TT = faceTex('T', '#B8801A');
const COIN_R = 0.4, COIN_TH = 0.07;
const coinG = new THREE.Group(); scene.add(coinG);
const coinEdge = new THREE.Mesh(new THREE.CylinderGeometry(COIN_R, COIN_R, COIN_TH, 32, 1, true), new THREE.MeshLambertMaterial({ color: 0xC9921E, emissive: 0x6A4200, emissiveIntensity: 0.35 })); coinG.add(coinEdge);
const headsM = new THREE.MeshLambertMaterial({ map: HT.tx, emissive: 0xF7A600, emissiveIntensity: 0.0 }), tailsM = new THREE.MeshLambertMaterial({ map: TT.tx });
const hFace = new THREE.Mesh(new THREE.CircleGeometry(COIN_R, 32).rotateX(-Math.PI / 2), headsM); hFace.position.y = COIN_TH / 2 + 0.001; coinG.add(hFace);
const tFace = new THREE.Mesh(new THREE.CircleGeometry(COIN_R, 32).rotateX(Math.PI / 2), tailsM); tFace.position.y = -COIN_TH / 2 - 0.001; coinG.add(tFace);
coinG.traverse(o => { if (o.isMesh) o.castShadow = true; });
const upGlow = new THREE.Mesh(new THREE.RingGeometry(COIN_R * 1.04, COIN_R * 1.5, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xFFC84A, transparent: true, opacity: 0, toneMapped: false, depthWrite: false, side: THREE.DoubleSide }));      // hidden whenever tails faces the camera (renderAt) upGlow.position.y = COIN_TH / 2 + 0.004; coinG.add(upGlow);
// the referee's hand: his right arm comes forward, palm up, at chest height (world position worked out once from the arm's pivot)
const PALM = [REF[0] - 0.29, 1.47, REF[2] + 0.62];
const SPIN1 = 2 * Math.PI * Math.round((T.catch + 0.62) * 4) / (T.catch + 0.62), SPIN2 = 2 * Math.PI * Math.round(1.7 * 4) / 1.7;   // whole turns, so the coin lands flat
function tossAt(t, t0, t1, hmax) {                                          // a toss from the palm at t0 that lands back in it at t1, with a top hmax above it
  const Tf = t1 - t0, u = c01((t - t0) / Tf); return 4 * hmax * u * (1 - u);
}
function coinState(t) {                                                     // where the referee's coin is and how it is turned
  // 1) the first toss: already in the air on frame 0, lands heads up in the palm at T.catch
  if (t < T.catch) { const y = tossAt(t, -0.62, T.catch, 2.6), u = c01((t + 0.62) / (T.catch + 0.62)); return { p: [PALM[0], PALM[1] + 0.08 + y, PALM[2]], rx: (t + 0.62) * SPIN1, rz: 0.15 * Math.sin(Math.PI * u), glow: 0 }; }   // about 4 turns a second, a whole number of them: it lands flat, heads up
  // 2) the slow replay: the thumb sends it up, it wobbles, the side facing up glows and spends longer on top, it lands back the same side up
  if (t >= T.replay0 && t < T.replay1) {
    const u = (t - T.replay0) / (T.replay1 - T.replay0), y = 4 * 1.25 * u * (1 - u);
    // slow motion: heads up and wobbling most of the way (that side stays up longer), with two quick turns past tails, just after "flip" and after "longer"
    const spin = 2 * Math.PI * (sm(T.flip4 - 0.05, T.flip4 + 0.75, t) + sm(T.replay1 - 0.85, T.replay1 - 0.05, t)), tilt = 0.38 * Math.sin(Math.PI * u), prec = (t - T.replay0) * 2.4;
    return { p: [PALM[0], PALM[1] + 0.08 + y, PALM[2]], rx: spin, rz: tilt * Math.cos(prec), ry: 0.6 * Math.sin(Math.PI * u) * Math.sin(prec * 0.5), tx: tilt * Math.sin(prec), glow: sm(T.facing, T.facing + 0.4, t) };
  }
  // 3) the toss again, in golden light: up and back
  if (t >= T.toss2 && t < T.toss2 + 1.7) { const y = tossAt(t, T.toss2, T.toss2 + 1.7, 2.3), u = (t - T.toss2) / 1.7; return { p: [PALM[0], PALM[1] + 0.08 + y, PALM[2]], rx: (t - T.toss2) * SPIN2, rz: 0.1 * Math.sin(Math.PI * u), glow: 0 }; }
  // 4) at the end you hold it up: you won the toss
  const hold = eio(seg(t, T.won - 0.6, T.won + 0.2));
  if (hold > 0) { const hp = youHand(t); return { p: [lerp(PALM[0], hp[0], hold), lerp(PALM[1] + 0.08, hp[1], hold), lerp(PALM[2], hp[2], hold)], rx: 0, rz: 0, glow: hold, cam: hold };
  }
  return { p: [PALM[0], PALM[1] + 0.08, PALM[2]], rx: 0, rz: 0, glow: (t > T.replay1 && t < T.replay1 + 0.9) ? 1 - seg(t, T.replay1 + 0.4, T.replay1 + 0.9) : 0 };
}
function youHand(t) { const yp = youG.position, a = youG.rotation.y, f = [Math.cos(a), 0, -Math.sin(a)], r = [Math.sin(a), 0, Math.cos(a)]; return [yp.x + f[0] * 0.25 + r[0] * 0.55, 2.05, yp.z + f[2] * 0.25 + r[2] * 0.55]; }
// where you face: the referee for the toss; the camera when it feels like skill, when you judge yourself, and when you hold up the coin
const YAW_REF = faceTo(1, -0.35), YAW_CAM = faceTo(0.18, 1);
const youYaw = t => lerp(YAW_REF, YAW_CAM, Math.max(win(t, T.rehook - 0.1, T.b11 - 0.2, 0.5, 0.5), sm(T.yourself - 0.2, T.yourself + 0.35, t)));
// the rail's coins: one each, small and bright; flipped in waves (beat 2, the 350,757 flips, the hundred fair coins)
const smallCoinG = new THREE.CylinderGeometry(0.26, 0.26, 0.05, 14);
const smallCoinM = new THREE.MeshLambertMaterial({ color: 0xF2B83A, emissive: 0x8A5A00, emissiveIntensity: 0.5 });
const rail = new THREE.InstancedMesh(smallCoinG, smallCoinM, CROWD.length); rail.frustumCulled = false; scene.add(rail);
function railFlip(t, p) {                                                  // height above the hand and spin for one person's coin at time t
  // wave A: everyone at once on beat 2
  const a0 = T.beat2 + p.off * 0.35, a1 = a0 + 1.05;
  if (t >= a0 && t < a1) return [tossAt(t, a0, a1, 2.6), (t - a0) * 30];
  // waves B and C: flipping again and again (the 350,757 flips; the hundred fair coins)
  for (const [w0, w1] of [[T.b6 + 0.05, T.b7 + 0.3], [T.b10 + 0.05, T.b11 - 0.3]]) {
    if (t >= w0 && t < w1) { const per = 0.95, ph = ((t - w0) / per + p.off) % 1; const life = Math.min(seg(t, w0, w0 + 0.2), 1 - seg(t, w1 - 0.2, w1)); return [4 * 1.1 * ph * (1 - ph) * life, t * 28]; }
  }
  return [0, 0];
}
function updateRail(t) {
  CROWD.forEach((p, i) => { const [h, sp] = railFlip(t, p); _p4.set(p.x + 0.32, p.y + 1.25 + h, p.z + 0.22); _q4.setFromEuler(_e.set(sp, p.ph, 0.2)); _m4.compose(_p4, _q4, _s4.set(1, 1, 1)); rail.setMatrixAt(i, _m4); });
  rail.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── the screen over the clubhouse: the scoreboard, your week, the flips, the lean inside luck, your trades, a hundred coins
const GREEN = '#2FD27F', RED = '#FF5A4E', AMB = '#FFC84A', GREY = '#7E8494';
const SEQ = 'WWWLWWLWWLLWLWWLWLLW';                                              // your twenty trades (odds.py: 12 wins, 8 losses; an example)
const WINS100 = [12, 9, 11, 7, 10, 8, 9, 10, 7, 13, 9, 10, 12, 9, 14, 7, 6, 9, 12, 10, 11, 7, 14, 12, 8, 10, 5, 8, 8, 10, 10, 11, 11, 9, 10, 11, 9, 10, 5, 11, 6, 9, 12, 11, 10, 12, 14, 10, 10, 10, 11, 13, 6, 7, 10, 12, 9, 6, 15, 12, 9, 7, 14, 12, 9, 7, 8, 9, 9, 13, 10, 10, 13, 9, 6, 15, 11, 13, 8, 6, 9, 11, 11, 11, 6, 13, 12, 10, 11, 11, 7, 6, 10, 12, 10, 12, 11, 12, 11, 9];   // odds.py, seed 18: 25 of 100 end on 12+
// the running share of same-side landings over 350,757 flips, on a log scale: wild at first, then it settles at 50.8% (one fixed draw)
const RUN = (() => { const r = rng(7503), pts = []; let n = 0, s = 0; const marks = []; for (let k = 0; k <= 60; k++) marks.push(Math.round(Math.pow(10, 1 + k * (Math.log10(350757) - 1) / 60)));
  for (const m of marks) { while (n < m) { n++; s += r() < 0.5077 ? 1 : 0; if (n > 4000) { const left = m - n; const add = Math.round(left * 0.5077 + (r() - 0.5) * Math.sqrt(left) * 0.5); s += add; n = m; } } pts.push([n, s / n]); } return pts; })();
function chartAxes(g, x0, y0, x1, y1) { g.strokeStyle = 'rgba(255,255,255,0.14)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { const y = y0 + (y1 - y0) * i / 4; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); } }
function coinIcon(g, x, y, r, fill, txt, txtCol = '#5A3A08') { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = Math.max(2, r * 0.12); g.beginPath(); g.arc(x, y, r * 0.8, 0, 7); g.stroke(); if (txt) ctext(g, txt, x, y + 2, `900 ${Math.round(r * 0.95)}px Figtree`, txtCol); }
function drawScreen(t) {
  const g = SCR.g, w = 1024, h = 878;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.lineCap = 'butt'; g.setLineDash([]); g.lineJoin = 'miter';
  g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h);
  const mScore = t < T.turn - 0.1, mWeek = !mScore && t < T.why + 0.6, mReplay = t >= T.why + 0.6 && t < T.b6 - 0.05, mCount = t >= T.b6 - 0.05 && t < T.b7 - 0.05, mLean = t >= T.b7 - 0.05 && t < T.b8 - 0.05,
    mTrades = t >= T.b8 - 0.05 && t < T.b10 - 0.05, mGrid = t >= T.b10 - 0.05 && t < T.b11 - 0.1, mJudge = t >= T.b11 - 0.1 && t < T.maybe1, mEnd = t >= T.maybe1;
  const score = () => { ctext(g, 'HOME', 250, 150, '800 64px Inter', '#FFFFFF'); ctext(g, 'AWAY', 774, 150, '800 64px Inter', '#FFFFFF'); ctext(g, '0 – 0', w / 2, 290, '900 150px JBM', AMB); };
  if (mScore || mReplay) {                                                                  // the scoreboard before kick-off (and during the replay)
    score();
    rr(g, w / 2 - 240, 450, 480, 104, 52); g.fillStyle = 'rgba(255,255,255,0.08)'; g.fill(); ctext(g, mReplay ? 'REPLAY · SLOW-MO' : 'COIN TOSS', w / 2, 503, '900 50px Figtree', mReplay ? AMB : '#FFFFFF');
    if (mScore) { const bl = 0.55 + 0.45 * Math.sin(t * 6); coinIcon(g, w / 2, 690, 72, `rgba(255,200,74,${bl.toFixed(2)})`, 'H'); }
    else if (t > T.facing) ctext(g, 'the side facing up', w / 2, 680, '800 52px Inter', '#FFD27A');
  }
  if (mWeek) {                                                                              // the turn: your best trading week, twenty trades
    ctext(g, 'YOUR BEST', w / 2, 76, '800 50px Inter', '#FFD27A'); ctext(g, 'TRADING WEEK', w / 2, 140, '800 50px Inter', '#FFD27A');
    const n = Math.min(20, Math.floor(c01((t - T.turn) / 1.1) * 20.0001)), base = 440;
    for (let i = 0; i < 20; i++) { const x = 98 + i * 43.5, up = SEQ[i] === 'W', bh = up ? 150 + (i * 37 % 80) : 90 + (i * 29 % 60);
      if (i >= n) { g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(x - 15, base - 2, 30, 4); continue; }
      g.fillStyle = up ? GREEN : RED; if (up) g.fillRect(x - 15, base - bh, 30, bh); else g.fillRect(x - 15, base + 3, 30, bh); }
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(70, base, w - 140, 3);
    if (n >= 20) { ctext(g, '12 wins', 290, 720, '900 72px Figtree', GREEN); ctext(g, '8 losses', 734, 720, '900 72px Figtree', RED); }
    if (t > T.proves) { const a = c01((t - T.proves) / 0.25), p = back(c01((t - T.proves) / 0.35)); g.globalAlpha = a; g.save(); g.translate(w / 2, 450); g.rotate(-0.08); g.scale(p, p); rr(g, -330, -70, 660, 140, 30); g.fillStyle = 'rgba(11,16,36,0.88)'; g.fill(); g.strokeStyle = RED; g.lineWidth = 9; g.stroke(); ctext(g, 'PROVES NOTHING?', 0, 5, '900 68px Figtree', RED); g.restore(); g.globalAlpha = 1; }
    if (t > T.why) { const a = c01((t - T.why) / 0.3); g.globalAlpha = a * 0.92; g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
  }
  if (mCount) {                                                                             // 350,757 flips: the starting side lands up 50.8% of the time
    ctext(g, 'FLIPS COUNTED', w / 2, 96, '800 50px Inter', '#FFD27A');
    const n = Math.round(350757 * eo(c01((t - T.took) / (T.measure + 0.4 - T.took))));
    ctext(g, n.toLocaleString('en-US'), w / 2, 270, '900 168px JBM', '#FFFFFF');
    const a = c01((t - T.flips6) / 0.3); g.globalAlpha = 0.3 + 0.7 * a;
    rr(g, 92, 450, 840, 80, 40); g.fillStyle = 'rgba(255,255,255,0.1)'; g.fill(); rr(g, 92, 450, 840 * 0.5077, 80, 40); g.fillStyle = AMB; g.fill();
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, 432); g.lineTo(w / 2, 548); g.stroke();
    ctext(g, 'same side', 292, 610, '800 44px Figtree', AMB); ctext(g, '50.8%', 292, 680, '900 76px JBM', AMB);
    ctext(g, 'other side', 732, 610, '800 44px Figtree', '#C9CED6'); ctext(g, '49.2%', 732, 680, '900 76px JBM', '#C9CED6');
    ctext(g, 'Bartoš et al., J. Am. Stat. Assoc., 2025', w / 2, 810, '600 32px Inter', 'rgba(255,255,255,0.6)'); g.globalAlpha = 1;
  }
  if (mLean) {                                                                              // a lean that small hides inside luck: the running share, wild at first, then 50.8%
    ctext(g, 'SAME SIDE, AS THE', w / 2, 64, '800 44px Inter', '#FFD27A'); ctext(g, 'FLIPS ADD UP', w / 2, 118, '800 44px Inter', '#FFD27A');
    const x0 = 140, x1 = w - 50, y0 = 180, y1 = 690, ymap = v => y1 - (v - 0.3) / 0.4 * (y1 - y0), xmap = n => x0 + (Math.log10(n) - 1) / (Math.log10(350757) - 1) * (x1 - x0);
    chartAxes(g, x0, y0, x1, y1);
    g.fillStyle = 'rgba(255,255,255,0.1)'; g.beginPath(); for (let k = 0; k <= 60; k++) { const n = Math.pow(10, 1 + k * (Math.log10(350757) - 1) / 60); g.lineTo(xmap(n), ymap(Math.min(0.7, 0.5 + 0.5 / Math.sqrt(n)))); } for (let k = 60; k >= 0; k--) { const n = Math.pow(10, 1 + k * (Math.log10(350757) - 1) / 60); g.lineTo(xmap(n), ymap(Math.max(0.3, 0.5 - 0.5 / Math.sqrt(n)))); } g.closePath(); g.fill();
    g.setLineDash([16, 12]); g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, ymap(0.5)); g.lineTo(x1, ymap(0.5)); g.stroke(); g.setLineDash([]);
    ctext(g, '50%', x0 - 16, ymap(0.5), '800 32px JBM', 'rgba(255,255,255,0.75)', 'right'); ctext(g, '70%', x0 - 16, ymap(0.7), '700 28px JBM', 'rgba(255,255,255,0.45)', 'right'); ctext(g, '30%', x0 - 16, ymap(0.3), '700 28px JBM', 'rgba(255,255,255,0.45)', 'right');
    for (const [n, lab] of [[10, '10'], [100, '100'], [1000, '1k'], [10000, '10k'], [100000, '100k'], [350757, '350k']]) ctext(g, lab, Math.min(x1 - 30, xmap(n)), y1 + 40, '700 30px JBM', 'rgba(255,255,255,0.65)');
    ctext(g, 'flips →', x1 - 10, y1 + 92, '700 28px Inter', 'rgba(255,255,255,0.5)', 'right');
    const upto = Math.floor(c01((t - T.b7) / (T.luck + 0.2 - T.b7)) * (RUN.length - 1));
    g.strokeStyle = AMB; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); for (let k = 0; k <= upto; k++) { const [n, v] = RUN[k]; const X = xmap(n), Y = ymap(Math.min(0.69, Math.max(0.31, v))); if (k) g.lineTo(X, Y); else g.moveTo(X, Y); } g.stroke(); g.lineJoin = 'miter';
    if (upto >= RUN.length - 1) ctext(g, '50.8%', x1 - 6, ymap(0.508) - 40, '900 50px JBM', AMB, 'right');
    if (t > T.luck) { const a = c01((t - T.luck) / 0.3); g.globalAlpha = a; rr(g, 170, 196, 470, 70, 35); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fill(); ctext(g, 'luck, 20 flips: ±11%', 405, 232, '800 38px Figtree', '#FFFFFF'); g.globalAlpha = 1; }
  }
  if (mTrades) {                                                                            // every trade is a flip too: your twenty trades land, win or lose
    ctext(g, 'YOUR 20 TRADES', w / 2, 84, '800 54px Inter', '#FFD27A');
    const n = Math.min(20, Math.floor(c01((t - T.trade8) / TR_SPAN) * 20.0001));
    for (let i = 0; i < 20; i++) { const c = i % 5, r = Math.floor(i / 5), x = 232 + c * 140, y = 200 + r * 112;
      if (i >= n) { g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 44, 0, 7); g.stroke(); continue; }
      const winT = SEQ[i] === 'W', pp = back(c01((t - (T.trade8 + i / 20 * TR_SPAN)) / 0.25)); g.save(); g.translate(x, y); g.scale(pp, pp); coinIcon(g, 0, 0, 46, winT ? GREEN : RED, winT ? 'W' : 'L', '#0B1024'); g.restore(); }
    const wins = SEQ.slice(0, n).split('').filter(c => c === 'W').length, ls = n - wins;
    if (n > 0 && t < T.rehook) ctext(g, `${wins} win${wins === 1 ? '' : 's'} · ${ls} loss${ls === 1 ? '' : 'es'}`, w / 2, 700, '900 64px Figtree', '#FFFFFF');
    if (t >= T.rehook) { ctext(g, '12 of 20', w / 2 - 170, 700, '900 76px JBM', '#FFFFFF'); ctext(g, '= 60%', w / 2 + 180, 700, '900 76px JBM', AMB); }
    if (t >= T.skill) { const a = c01((t - T.skill) / 0.25), pp = back(c01((t - T.skill) / 0.4)); g.globalAlpha = a; g.save(); g.translate(w / 2, 808); g.scale(pp, pp); rr(g, -170, -44, 340, 88, 44); g.fillStyle = AMB; g.fill(); ctext(g, 'SKILL?', 0, 4, '900 56px Figtree', '#1C1300'); g.restore(); g.globalAlpha = 1; }
  }
  if (mGrid) {                                                                              // a hundred coins with no edge, twenty flips each: a quarter end on 12+
    ctext(g, '100 COINS · NO EDGE', w / 2, 52, '800 44px Inter', '#FFD27A'); ctext(g, '20 FLIPS EACH', w / 2, 104, '800 36px Inter', 'rgba(255,210,122,0.85)');
    const n = Math.floor(c01((t - T.b10) / (T.edge + 0.5 - T.b10)) * 100.0001), hl = c01((t - T.one10) / 0.3);
    for (let i = 0; i < 100; i++) { const c = i % 10, r = Math.floor(i / 10), x = 152 + c * 80, y = 168 + r * 60, wv = WINS100[i];
      if (i >= n) { g.strokeStyle = 'rgba(255,255,255,0.16)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 24, 0, 7); g.stroke(); continue; }
      const big = wv >= 12; g.globalAlpha = big ? 1 : 1 - 0.55 * hl; coinIcon(g, x, y, 26, big && hl > 0 ? AMB : '#C9A24A', String(wv), '#1C1300'); g.globalAlpha = 1; }
    if (hl > 0) { g.globalAlpha = hl; rr(g, w / 2 - 280, 776, 560, 70, 35); g.fillStyle = AMB; g.fill(); ctext(g, '25 of 100 look skilled', w / 2, 812, '900 42px Figtree', '#1C1300'); g.globalAlpha = 1; }
  }
  if (mJudge) {                                                                             // twenty flips, twenty trades
    g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, 50); g.lineTo(w / 2, h - 50); g.stroke();
    const a1 = c01((t - T.coin11) / 0.3), a2 = c01((t - T.yourself) / 0.3);
    g.globalAlpha = 0.25 + 0.75 * a1; ctext(g, 'A COIN', w / 4, 100, '800 54px Inter', '#FFD27A'); coinIcon(g, w / 4, 320, 110, '#E8B040', 'H');
    if (t >= T.twenty11a) { ctext(g, '20 flips', w / 4, 560, '900 76px JBM', '#FFFFFF'); ctext(g, 'fair? leaning?', w / 4, 660, '800 42px Figtree', '#C9CED6'); }
    g.globalAlpha = 0.25 + 0.75 * a2; ctext(g, 'YOU', w * 0.75, 100, '800 54px Inter', '#FFD27A');
    for (let i = 0; i < 20; i++) { const c = i % 5, r = Math.floor(i / 5); coinIcon(g, w * 0.75 - 152 + c * 76, 210 + r * 66, 26, SEQ[i] === 'W' ? GREEN : RED, ''); }
    if (t >= T.twenty11b) { ctext(g, '20 trades', w * 0.75, 560, '900 76px JBM', '#FFFFFF'); ctext(g, '"skill"', w * 0.75, 660, '900 48px Figtree', AMB); }
    g.globalAlpha = 1;
  }
  if (mEnd) {                                                                               // you won the toss
    const off = c01((t - T.maybe2) / 1.0);
    score();
    rr(g, w / 2 - 330, 450, 660, 124, 62); g.fillStyle = AMB; g.fill(); ctext(g, 'YOU WON THE TOSS', w / 2, 513, '900 58px Figtree', '#1C1300');
    if (off > 0) { g.globalAlpha = 0.55 * off; g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
  }
  SCR.tx.needsUpdate = true;
}

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame)
const youTg = (dy = 1.2) => t => [youG.position.x, dy, youG.position.z];
const coinTg = (dy = 0) => t => { const c = coinState(t); return [c.p[0], c.p[1] + dy, c.p[2]]; };
const SC = (d = 23, az = 0, el = 6, dn = -1.2) => ({ tg: [SCX, SCY, SCZ], d: d + 3.2, az: az + SCA * 180 / Math.PI, el, dn: dn + 2.3 });      // the screen, from the pitch (az 0 = straight on)
const CAM = [
  { t: 0, tg: [0, 1.0, -0.4], d: 17.5, az: -24, el: 20, dn: 4.0 },                                         // frame 0: the toss, the captains, both teams, the rail, the clubhouse
  { t: 1.0, tg: [0, 1.2, -0.6], d: 12.2, az: -11, el: 15, dn: 4.0, mv: 1 },                                // pushing in while the coin falls
  { t: T.beat2 + 1.1, tg: [-2, 2.3, -19], d: 12.5, az: -6, el: 11, dn: 4.0, mv: 4 },                        // beat 2: the whole rail flips coins
  { t: T.turn - 0.05, tg: [-3, 2.4, -19.5], d: 12.0, az: 2, el: 11, dn: 4.0 },
  { t: T.turn + 0.75, ...SC(23.0, 2, 3, 0.5), mv: 4 },                                                     // the turn: the screen becomes your best trading week
  { t: T.why - 0.05, ...SC(22.2, -1, 3, 0.5) },
  { t: T.why + 0.5, tg: [-4, 2.5, -8], d: 24, az: -14, el: 28, dn: 3, mv: 4 },                             // "here's why": up over the pitch ...
  { t: T.why + 1.2, tg: [PALM[0], PALM[1] + 0.15, PALM[2]], d: 4.6, az: 30, el: 20, dn: 3.5, mv: 4 },      // ... and down to the coin in the palm, heads up
  { t: T.replay0, tg: [PALM[0], PALM[1] + 0.25, PALM[2]], d: 4.8, az: 24, el: 16, dn: 3 },
  { t: T.b5 - 0.1, tg: coinTg(0), d: 5.6, az: 16, el: 32, dn: 2.5, mv: 1 },                                 // the slow replay: the side facing up glows
  { t: T.longer + 0.3, tg: coinTg(0), d: 5.2, az: 4, el: 38, dn: 2.5, mv: 1 },                              // it wobbles and stays up longer
  { t: T.b6 - 0.1, tg: coinTg(0), d: 5.8, az: -6, el: 34, dn: 3, mv: 1 },
  { t: T.b6 + 1.0, tg: [0, 3.2, -13], d: 35, az: -9, el: 22, dn: 3.0, mv: 4 },                              // 350,757 flips: the whole ground, the rail flipping, the counter
  { t: T.b7 - 0.1, tg: [0, 3.4, -14], d: 33, az: -3, el: 21, dn: 3.0, mv: 1 },
  { t: T.b7 + 0.75, ...SC(23.2, -3, 3, 0.5), mv: 4 },                                                      // the lean hides inside luck
  { t: T.b8 - 0.1, ...SC(22.4, 2, 3, 0.5), mv: 1 },
  { t: T.b8 + 0.65, ...SC(23.4, 5, 4, 0.5), mv: 4 },                                                       // your twenty trades land
  { t: T.rehook - 0.05, ...SC(22.6, 2, 4, 0.5) },
  { t: T.rehook + 0.7, tg: youTg(1.5), d: 6.4, az: 10, el: 9, dn: 8.5, mv: 4 },                             // rehook: twelve of twenty, it feels like skill
  { t: T.b10 - 0.1, tg: youTg(1.5), d: 5.8, az: 20, el: 9, dn: 8.5, mv: 1 },
  { t: T.b10 + 0.8, tg: [0, 3.0, -15], d: 34, az: 7, el: 19, dn: 3.0, mv: 4 },                              // a hundred coins: the rail flips, a quarter of it glows
  { t: T.edge + 0.6, tg: [-2, 3.6, -17], d: 31, az: 3, el: 15, dn: 2.5, mv: 1 },
  { t: T.one10 + 0.45, ...SC(23.8, -2, 4, 0.5), mv: 4 },                                                   // ... and the screen: 25 of 100 look skilled
  { t: T.b11 - 0.05, ...SC(23.0, 1, 4, 0.5), mv: 1 },
  { t: T.b11 + 1.0, tg: [-0.1, 1.9, -0.4], d: 11.5, az: -16, el: 12, dn: 7.5, mv: 4 },                      // golden: the toss again, twenty flips
  { t: T.but11 + 0.1, tg: [-0.2, 1.9, -0.3], d: 10.0, az: -9, el: 12, dn: 7.5, mv: 1 },
  { t: T.trades11 + 0.4, tg: youTg(1.5), d: 6.6, az: -4, el: 10, dn: 8.5, mv: 4 },                          // ... and you, twenty trades
  { t: T.b12 + 0.8, tg: youTg(1.6), d: 7.2, az: 4, el: 11, dn: 10.5, mv: 1 },                               // sunset: you hold up the coin
  { t: DUR + 0.4, tg: youTg(1.6), d: 8.6, az: 18, el: 13, dn: 10.5 },                                        // linear: the camera keeps drifting to the last frame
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
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 0.5), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, the board, chips, labels)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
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
// ({t, title, cells: [[label, value, cls]]}; a value may be a function of t; cls '' white, 'g' green, 'r' red, 'a' amber, 'x' struck out).
// A cell whose value or class differs from the phase before flashes for half a second when the phase starts; a new title fades in.
const cnt = (t0, t1, n, fmt = v => String(v)) => t => fmt(Math.round(n * eo(c01((t - t0) / (t1 - t0)))));
const tradeAt = t => Math.min(20, Math.floor(c01((t - T.trade8) / TR_SPAN) * 20.0001));
const winsAt = t => SEQ.slice(0, tradeAt(t)).split('').filter(c => c === 'W').length;
const BOARD_PH = !BRD ? [] : [
  { t: -9, title: BRD.title, cells: BRD.cells.map(c => [c[0], c[1], '']) },
  { t: T.beat2 + 0.05, title: 'the rail · heads or tails?', cells: [['heads', cnt(T.beat2 + 0.4, T.beat2 + 1.6, 25), ''], ['tails', cnt(T.beat2 + 0.4, T.beat2 + 1.6, 25), '']] },
  { t: T.turn, title: 'your best trading week', cells: [['wins', '12', 'g'], ['losses', '8', 'r']] },
  { t: T.not4, title: 'heads or tails?', cells: [['heads', '50%', 'x'], ['tails', '50%', 'x']] },
  { t: T.facing, title: 'the side facing up', cells: [['same side', '?', 'a'], ['other side', '?', '']] },
  { t: T.wobbles, title: 'it wobbles', cells: [['same side', 'more', 'a'], ['other side', 'less', '']] },
  { t: T.took, title: 'flips counted', cells: [['flips', cnt(T.took, T.measure + 0.4, 350757, v => v.toLocaleString('en-US')), ''], ['same side', '…', '']] },
  { t: T.flips6, title: 'flips counted', cells: [['flips', cnt(T.took, T.measure + 0.4, 350757, v => v.toLocaleString('en-US')), ''], ['same side', '50.8%', 'a']] },
  { t: T.small, title: 'a lean that small', cells: [['the lean', '0.8%', 'a'], ['luck in 20', '±11%', '']] },
  { t: T.trade8, title: 'your 20 trades', cells: [['trades', t => String(tradeAt(t)), ''], ['wins', t => String(winsAt(t)), 'g'], ['win rate', t => tradeAt(t) ? `${Math.round(winsAt(t) / tradeAt(t) * 100)}%` : '–', '']] },
  { t: T.twelve, title: 'your 20 trades', cells: [['trades', '20', ''], ['wins', '12', 'g'], ['win rate', '60%', '']] },
  { t: T.skill, title: 'feels like skill', cells: [['trades', '20', ''], ['wins', '12', 'g'], ['win rate', '60%', 'a']] },
  { t: T.no10, title: '100 coins · no edge', cells: [['12+ wins', cnt(T.no10 + 0.1, T.one10 + 0.2, 25), ''], ['edge', '0', '']] },
  { t: T.one10, title: '100 coins · no edge', cells: [['12+ wins', '25', 'a'], ['edge', '0', '']] },
  { t: T.coin11, title: 'judged on', cells: [['a coin', '20', ''], ['you', '…', '']] },
  { t: T.twenty11b, title: 'judged on', cells: [['a coin', '20', ''], ['you', '20', 'a']] },
  { t: T.maybe1, title: 'flips counted', cells: [['the study', '350,757', 'a'], ['you', '20', '']] },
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
.sbd .c.x{opacity:.42;} .sbd .c.x .v{text-decoration:line-through;text-decoration-thickness:6px;text-decoration-color:#FF6B5B;}
.bub{font:800 30px/1 'Figtree',sans-serif;color:#1C1300;background:#FFFDF5;padding:14px 22px 13px;border-radius:26px;box-shadow:0 8px 22px rgba(5,7,20,.4);}
.tag.x{text-decoration:line-through;text-decoration-thickness:3px;opacity:.6;}
.tag.big{font-size:30px;padding:14px 20px 13px;border-radius:16px;}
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
const chip = mk('chip', '');
const youTag = mk('tag am big', 'you · heads'), oppTag = mk('tag big', 'tails');
const upTag = mk('tag am', '▲ the side facing up');
const skillTag = mk('tag am', '12 of 20 · skill?');
const rehookChip = mk('chip am', 'it feels like skill…');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Bartoš et al., JASA 2025: 350,757 caught flips, 50.8% landed on the starting side; heads 50.0%.\nOur sums: fair coin, 20 flips: 12+ wins 25.2%; win rate ±11 pts (1 s.d.). An example. Not advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };

function updateUI(t) {
  updateCaption(t);
  updateBoard(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  if (brdEl) place(brdEl, W / 2, 205, 1, 1, '-50%', '0%');
  const yp = youG.position, op = oppG.position;
  const tagO = Math.max(win(t, -1, T.beat2 + 0.15, 0.01, 0.25), win(t, T.b11 + 0.9, T.yourself, 0.2, 0.2));
  const inF = p => p[2] && p[1] > 560 && p[1] < 1600 && p[0] > 60 && p[0] < 1020 ? 1 : 0;          // a tag shows only while its figure is in the frame
  const py = proj(yp.x, 2.45, yp.z), po = proj(op.x, 2.45, op.z);
  putW(youTag, py, tagO * inF(py), 1); putW(oppTag, po, tagO * inF(po), 1);
  setTxt(youTag, t > T.b11 ? 'you · 20 trades' : 'you · heads'); setTxt(oppTag, t > T.b11 ? 'a coin · 20 flips' : 'tails');
  const cs = coinState(t);
  const pu = proj(cs.p[0], cs.p[1] + 0.5, cs.p[2]), ps = proj(yp.x, 2.6, yp.z);
  putW(upTag, pu, win(t, T.facing, T.b6 - 0.15, 0.25, 0.25) * inF(pu), pop(t, T.facing), 620);
  putW(skillTag, ps, Math.max(win(t, T.twelve, T.b10 + 0.1, 0.2, 0.25), win(t, T.yourself + 0.1, T.maybe1 - 0.1, 0.2, 0.2)) * inF(ps), pop(t, t < T.b11 ? T.twelve : T.yourself + 0.1), 620);
  setTxt(skillTag, t > T.b11 ? '20 trades · skill?' : '12 of 20 · skill?');
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.why, T.not4 - 0.1, "here's why"], [T.wobbles - 0.05, T.b6 - 0.1, 'it wobbles · that side stays up longer'], [T.n350 - 0.05, T.b7 - 0.1, '350,757 flips · Bartoš et al. 2025'], [T.hides - 0.1, T.b8 - 0.1, 'a lean that small hides inside luck'],
    [T.flip8 - 0.1, T.rehook - 0.1, 'every trade is a flip too'], [T.edge - 0.1, T.b11 - 0.15, 'no edge · 1 in 4 still wins 12+ of 20'], [T.coin11 - 0.05, T.maybe1 - 0.15, 'twenty flips · twenty trades']]) { const oo = win(t, a, b, 0.2, 0.2); if (oo > co) { co = oo; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co * (t > T.maybe1 ? 0 : 1), cp);
  put(rehookChip, W / 2, 412, win(t, T.rehook + 0.1, T.b10 + 0.2, 0.18, 0.2), pop(t, T.rehook + 0.1));
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 940, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), glow = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  // the referee: his right arm forward for the toss and the catch, lowered while the screen talks, up again for the replay and the second toss
  const armUp = Math.max(win(t, -1, T.turn + 0.3, 0.01, 0.5), win(t, T.why + 0.2, T.b6 + 1.0, 0.4, 0.5), win(t, T.b11 - 0.3, T.maybe2, 0.4, 0.6));
  ref.userData.armR.rotation.z = lerp(0.1, 1.42, armUp); ref.userData.armL.rotation.z = 0.1 + 0.9 * win(t, T.won - 0.2, DUR + 1, 0.4, 0.1);       // at the end he points your way
  ref.userData.armL.rotation.x = -0.9 * win(t, T.won - 0.2, DUR + 1, 0.4, 0.1);
  ref.userData.head.rotation.z = 0.25 * Math.max(win(t, -1, T.catch, 0.01, 0.2), win(t, T.replay0, T.replay1, 0.3, 0.3) * 0.6);
  // the captains look up at the coin; you celebrate on "skill" and hold up the coin at the end; the other captain shrugs at the end
  const lookUp = Math.max(win(t, -1, T.catch + 0.1, 0.01, 0.3), win(t, T.toss2, T.toss2 + 1.7, 0.2, 0.3));
  youG.userData.head.rotation.z = 0.35 * lookUp; oppG.userData.head.rotation.z = 0.35 * lookUp;
  const cele = win(t, T.skill - 0.1, T.b10 + 0.1, 0.25, 0.4), holdUp = eio(seg(t, T.won - 0.6, T.won + 0.2)), fist = win(t, T.yourself + 0.1, T.b12 - 0.2, 0.25, 0.4);
  youG.userData.armR.rotation.z = 0.08 + 2.8 * Math.max(cele, holdUp, 0.85 * fist); youG.userData.armL.rotation.z = 0.08 + 2.7 * cele * (1 - holdUp);
  youG.position.y = 0.06 * cele * Math.abs(Math.sin(t * 9)); youG.rotation.y = youYaw(t);
  oppG.userData.armL.rotation.x = 0.5 * win(t, T.won, DUR + 1, 0.3, 0.1); oppG.userData.armR.rotation.x = -0.5 * win(t, T.won, DUR + 1, 0.3, 0.1);
  oppG.userData.armL.rotation.z = 0.08 + 0.6 * win(t, T.won, DUR + 1, 0.3, 0.1); oppG.userData.armR.rotation.z = 0.08 + 0.6 * win(t, T.won, DUR + 1, 0.3, 0.1);
  // both teams jog their warm-up loops
  PLAYERS.forEach(p => { const a = p.ph + t * p.w * p.dir, x = p.cx + p.rx * Math.cos(a), z = p.cz + p.rz * Math.sin(a); p.g.position.set(x, 0, z);
    const dx = -p.rx * Math.sin(a) * p.dir, dz = p.rz * Math.cos(a) * p.dir; p.g.rotation.y = faceTo(dx, dz); p.g.userData.pose(t * 7.5 + p.ph * 3, 0.55, 0.06); });
  setCamera(t);
  // the referee's coin (after the camera: at the end you hold it up, facing the camera)
  const cs = coinState(t);
  coinG.position.set(cs.p[0], cs.p[1], cs.p[2]); coinG.rotation.set(cs.rx || 0, cs.ry || 0, cs.rz || 0, 'YXZ'); if (cs.tx) coinG.rotateX(cs.tx * 0.6);
  if (cs.cam) { _qa.copy(coinG.quaternion); coinG.lookAt(camera.position); coinG.rotateX(Math.PI / 2); _qb.copy(coinG.quaternion); coinG.quaternion.slerpQuaternions(_qa, _qb, cs.cam); }
  const hSide = _hv.set(0, 1, 0).applyQuaternion(coinG.quaternion).dot(_cv.copy(camera.position).sub(coinG.position).normalize());   // > 0: heads faces the camera
  headsM.emissiveIntensity = 0.55 * cs.glow; upGlow.material.opacity = 0.85 * cs.glow * c01(hSide * 4);
  drawScreen(t);
  YOU_MAT.emissiveIntensity = 0.1 + 0.4 * glow;
  youRing.position.set(youG.position.x, 0.03, youG.position.z); youRing.scale.setScalar(1.1 + 0.07 * Math.sin(t * 5));
  youLight.position.set(youG.position.x, 3.0, youG.position.z + 1.6); youLight.intensity = 10 * glow;
  lampM.emissiveIntensity = 1.6 * c01((glow - 0.15) / 0.5);
  updateCrowd(t); updateRail(t);
  scrM.color.setScalar(1 - 0.12 * glow);
  dome.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(45, Math.max(6, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 160, camTg.y + sd[1] * 160 + 1, camTg.z + sd[2] * 160);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[SCX - 6, SCX + 6, SCZ - 4, SCZ + 2.5, 0, SCY + SCH / 2 + 0.6, 'screen'], [-13.5, 13.5, -37.5, -29.5, 0, 4.4, 'clubhouse'], [-28, 28, -28.2, -22.6, 0, 2.2, 'rail']];
  for (const o of [REF, YOU0, OPP0]) boxes.push([o[0] - 0.4, o[0] + 0.4, o[2] - 0.4, o[2] + 0.4, 0, 1.95, 'person']);
  for (const s of [-1, 1]) boxes.push([s * PW / 2 - (s > 0 ? 0 : 2.2), s * PW / 2 + (s > 0 ? 2.2 : 0), -4, 4, 0, 2.6, 'goal']);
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', board: BOARD_PH.slice(1).map(p => r3(p.t)),
  week: Array.from({ length: 20 }, (_, i) => r3(T.turn + (i + 1) / 20 * 1.1)),
  trades: Array.from({ length: 20 }, (_, i) => r3(T.trade8 + i / 20 * TR_SPAN)), tradeWin: SEQ.split('').map(c => c === 'W'),
  grid: Array.from({ length: 20 }, (_, i) => r3(T.b10 + (i + 1) / 20 * (T.edge + 0.5 - T.b10))),
  railA: CROWD.map(p => r3(T.beat2 + p.off * 0.35)), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '900 46px Figtree', '900 52px Figtree', '900 54px Figtree', '900 60px Figtree', '900 62px Figtree', '900 64px Figtree', '800 40px Figtree', '800 36px Figtree', '900 40px Figtree', '900 44px Figtree', '900 32px Figtree', '800 28px Figtree', '900 34px Figtree', '900 17px Figtree', '900 19px Figtree', '900 34px Figtree', '900 76px Figtree', '800 58px JBM', '900 120px JBM', '900 150px JBM', '900 70px JBM', '900 64px JBM', '900 40px JBM', '800 26px JBM', '700 24px JBM', '700 22px JBM', '800 22px Inter', '700 19px Inter', '800 64px Inter', '800 44px Inter', '800 40px Inter', '800 34px Inter', '800 32px Inter', '600 26px Inter', '700 21px Inter', '700 24px Inter', '500 18px Inter', '900 150px Fraunces', '900 80px Fraunces', '700 38px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
