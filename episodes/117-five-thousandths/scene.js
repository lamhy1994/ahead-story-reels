// Five Thousandths (episode 117, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: an athletics stadium on a bright evening, the final of the 100 metres. Frame 0: eight sprinters charge at
// the line, the crowd is up, you are in the front row by the finish. At 1.5 s they dip together, every camera flashes, the big screen says
// PHOTO. It changes meaning, not place: at the turn the screen becomes two strategies' lines racing; the replay at the line is two glowing
// figures a few centimetres apart; the board shows the runner-up's faster time from before the Games; then two lanes of the track become
// two strategies, forty trades each, and the weaker one wins the month; the infield fills with eight thousand trades a side; back at the
// line for the last words, and the evening turns gold.
import * as THREE from 'three';
import { SKIN, MAT, rng, GB, person, crowdGeos, runner } from './kit.js';

// ───────────────────────── basics
const W = 1080, H = 1920, QP = new URLSearchParams(location.search);
const TIM = window.TIMING;
const S = i => TIM.sentences[i - 1].s, E = i => TIM.sentences[i - 1].e;
const strip = s => s.replace(/[.,?!:']/g, '').replace(/’/g, '').toLowerCase();
function wt(si, text, nth = 0) { const ws = TIM.words.filter(w => w.si === si && strip(w.t) === strip(text)); if (!ws[nth]) throw new Error('no word ' + si + ' ' + text); return ws[nth].s; }
const DUR = TIM.duration + 1.25; window.DUR = DUR;
const c01 = x => x < 0 ? 0 : x > 1 ? 1 : x, lerp = (a, b, u) => a + (b - a) * u;
const sm = (a, b, x) => { const u = c01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eo = x => 1 - Math.pow(1 - x, 3);
const back = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const seg = (t, a, b) => c01((t - a) / (b - a));
const win = (t, a, b, fi = .25, fo = .25) => Math.min(seg(t, a, a + fi), 1 - seg(t, b, b + fo));
const hash = x => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const R = rng(20270117);
const OPEN = Object.assign({ words: 'secret', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
// text: banner / board / word are kept from the engine (unused here: OPEN text = captions).
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, WRD = OPEN.text === 'word' ? (TIM.word || null) : null;
const SH0 = (BAN || BRD || WRD) ? 160 : 0; let SH = SH0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                                          // the dip at the line: every camera flashes, the screen says PHOTO
  photo: wt(1, 'photo') - 0.1, hides: wt(1, 'hides') - 0.1, gold: wt(1, 'gold') - 0.1, never: wt(1, 'never') - 0.1, you1: wt(1, 'you') - 0.1,
  turn: S(2) - 0.05, trading: wt(2, 'trading') - 0.1, same: wt(2, 'same') - 0.1,                      // the turn: the screen becomes two strategies racing
  why: S(3) - 0.05,
  b4: S(4) - 0.05, olympic: wt(4, 'olympic') - 0.1, paris: wt(4, 'paris') - 0.1, won: wt(4, 'won') - 0.1, five: wt(4, 'five') - 0.1, thousandths: wt(4, 'thousandths') - 0.1, second4: wt(4, 'second') - 0.1,
  b5: S(5) - 0.05, winner5: wt(5, 'winner') - 0.1, lost: wt(5, 'lost') - 0.1,
  b6: S(6) - 0.05, games: wt(6, 'games') - 0.1, runnerup: wt(6, 'runner-up') - 0.1, faster6: wt(6, 'faster') - 0.1, winner6: wt(6, 'winner') - 0.1, ever: wt(6, 'ever') - 0.1,
  b7: S(7) - 0.05, test: wt(7, 'test') - 0.1, month7: wt(7, 'month') - 0.1, f53: wt(7, 'fifty-three') - 0.1, f52: wt(7, 'fifty-two') - 0.1,
  rehook: S(8) - 0.05, weaker: wt(8, 'weaker') - 0.1, better8: wt(8, 'better') - 0.1, half: wt(8, 'half') - 0.1,
  b9: S(9) - 0.05, proof: wt(9, 'proof') - 0.1, switch9: wt(9, 'switch') - 0.1,
  b10: S(10) - 0.05, eight: wt(10, 'eight') - 0.1, trades10: wt(10, 'trades') - 0.1, nine: wt(10, 'nine') - 0.1, ten: wt(10, 'ten') - 0.1,
  b11: S(11) - 0.05, race11: wt(11, 'race') - 0.1, faster11: wt(11, 'faster') - 0.1, one11b: wt(11, 'one', 1) - 0.08, month11: wt(11, 'month') - 0.1,
  b12: S(12) - 0.05, maybe1: wt(12, 'maybe') - 0.1, luckier: wt(12, 'luckier') - 0.1,
  end: E(12),                                                                                          // the last word ends here; the rest is the hold on the last card
};
T.use = T.end + 0.3;
if (TIM.lesson && TIM.lesson.point) T.point = T.use + 1.0;          // the pointer card: the amber foot of the last card opens 1 s after the check line (SKILL.md §0)
T.wordOut = E(1) + 0.1;
const shAt = t => WRD ? SH0 * (1 - eio(seg(t, T.wordOut, T.wordOut + 0.45))) : SH0;
T.tiles0 = T.month7 + 0.15; T.tiles1 = T.rehook - 0.15;              // the month: forty trades a lane flip one by one
T.carpet0 = S(10) + 0.45; T.carpet1 = T.ten + 0.2;                 // the eight thousand
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 170, 900);
const camera = new THREE.PerspectiveCamera(40, W / H, 0.3, 2600);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF4ECD2, 0xE9E6D8, 0xFFF1D6, 3.4, 0xCFE8FF, 0xD2AE7C, 1.75, 0, 0, 150, 50, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.0, 0xE8D2B0, 0xC08A55, 1.55, 0, 0.1, 160, 24, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9A58, 2.3, 0xA98AC0, 0x8A5A44, 1.3, 0.08, 0.4, 168, 8, 0xFFB060, 56),
};
// a bright evening for the race and the numbers, golden when the two lanes and the carpet of trades are done, sunset for the last line
const SKY = [[0, 'DAY'], [T.b10 + 1.0, 'DAY'], [T.b11 + 0.6, 'GOLDEN'], [T.b12 - 0.1, 'GOLDEN'], [T.b12 + 2.6, 'SUNSET'], [DUR + 1, 'SUNSET']];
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
const GLOW = radial('rgba(255,255,255,0.85)', 'rgba(255,255,255,0)');
const glowSprite = (col, x, y, z, s) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); sp.position.set(x, y, z); sp.scale.setScalar(s); scene.add(sp); return sp; };
const _c = new THREE.Color(), _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler();

// ───────────────────────── the stadium (the camera mostly looks toward -z at the stand; +x is to the right of the frame; the runners run toward +x)
const FX = 4.0;                                                                   // the finish line
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x6FAE4C })); floor.receiveShadow = true; scene.add(floor);
const world = new GB();
for (let k = -8; k <= 8; k++) world.box(5.0, 0.012, 60, k % 2 ? 0x79B857 : 0x6AA847, k * 5.0, 0.006, 28);      // mown stripes on the infield
// the home straight: eight lanes, white lines, the finish line
const TZ0 = -3.0, NL = 8, LW = 1.22, TZ1 = TZ0 - NL * LW;
const laneZ = l => TZ0 - (l + 0.5) * LW;
world.box(200, 0.03, NL * LW + 0.8, 0xC2553A, -20, 0.015, (TZ0 + TZ1) / 2);
for (let l = 0; l <= NL; l++) world.box(200, 0.035, 0.06, 0xF6F1E6, -20, 0.03, TZ0 - l * LW);
world.box(0.1, 0.037, NL * LW, 0xFFFFFF, FX, 0.032, (TZ0 + TZ1) / 2);             // the finish line
world.box(200, 0.03, 1.4, 0x9A9A92, -20, 0.016, TZ1 - 0.9);
world.box(200, 0.03, 1.2, 0x9A9A92, -20, 0.016, TZ0 + 0.7);
// boards in front of the stand: plain coloured panels (no words, no logos)
{ const bc = [0x2F6FB8, 0xF2F0EA, 0x2FA39A, 0xF2F0EA]; for (let i = -12; i < 12; i++) world.box(5.9, 1.0, 0.18, bc[(i + 24) % 4], i * 6 + 3, 0.5, TZ1 - 1.8); }
// the stand: tiers rising away from the track; the big screen stands on tier 9 behind the finish line
const TIER0 = TZ1 - 2.4, NTIER = 24, TD = 1.0, TH = 0.55, TY0 = 1.3;
const tierY = k => TY0 + TH * k, tierZ = k => TIER0 - TD * k;
for (let k = 0; k < NTIER; k++) world.box(130, tierY(k), TD, k % 2 ? 0xB8B2A4 : 0xC4BEB0, 0, tierY(k) / 2, tierZ(k));
world.box(130, TY0 + 0.3, 0.3, 0xD6D0C2, 0, (TY0 + 0.3) / 2, TIER0 + 0.6);                           // the front wall
for (const x of [-22, 24]) for (let k = 0; k < NTIER; k++) world.box(1.1, tierY(k) + 0.04, TD, 0x9E988A, x, (tierY(k) + 0.04) / 2, tierZ(k));   // two aisles
const ROOFY = 20.5;
world.box(132, 0.5, 14, 0xE9E6DE, 0, ROOFY, tierZ(NTIER - 1) + 5.0);
world.box(132, 0.9, 0.5, 0xD3CFC4, 0, ROOFY - 0.6, tierZ(NTIER - 1) + 11.8);
for (let x = -60; x <= 60; x += 20) world.box(0.6, ROOFY, 0.6, 0xBDB8AC, x, ROOFY / 2, tierZ(NTIER - 1) - 0.6);
// the far side of the stadium (behind the camera in most shots): a lower stand, seen from high up
world.box(150, 5, 20, 0xC4BEB0, -10, 2.5, 74);
scene.add(world.mesh());
// floodlight towers at both ends of the stand
{ const tw = new GB(); for (const x of [-58, 58]) { tw.box(1.0, 34, 1.0, 0xA8ADB6, x, 17, -30); tw.box(7, 3.4, 0.8, 0x6E747E, x, 35, -30); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) tw.box(1.3, 1.2, 0.2, 0xFFF6D8, x - 2.4 + i * 1.6, 34.2 + j * 1.6, -29.5); } scene.add(tw.mesh()); }
const towerGlow = [-58, 58].map(x => glowSprite(0xFFF3D0, x, 35, -29, 16));
// the photo-finish camera on its post, on the finish line between the track and the stand
const PFX = FX, PFZ = TZ1 - 1.2;
{ const b = new GB(); b.cyl(0.12, 0.15, 5.2, 8, 0xA8ADB6, PFX, 2.6, PFZ); b.box(0.7, 0.55, 0.8, 0x23262E, PFX, 5.45, PFZ); b.cyl(0.16, 0.2, 0.36, 10, 0x15161C, PFX, 5.45, PFZ + 0.55, Math.PI / 2, 0, 0); scene.add(b.mesh()); }
const pfGlow = glowSprite(0xFFFFFF, PFX, 5.45, PFZ + 0.8, 3.2);
// the vertical light along the finish line when the photo is taken (and in the replay)
const lineM = new THREE.MeshBasicMaterial({ color: 0xBFF0FF, transparent: true, opacity: 0, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
const lineSheet = new THREE.Mesh(new THREE.PlaneGeometry(NL * LW, 3.2), lineM); lineSheet.rotation.y = Math.PI / 2; lineSheet.position.set(FX, 1.6, (TZ0 + TZ1) / 2); scene.add(lineSheet);

// ───────────────────────── canvases: the big screen, the trackside clock
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return { cv, g: cv.getContext('2d'), tx }; }
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const ctext = (g, s, x, y, font, col, al = 'center') => { g.font = font; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const SCRT = 9, SCRW = 14.4, SCRH = 8.1, SCRX = 0, SCRY = tierY(SCRT) + 0.4 + SCRH / 2, SCRZ = tierZ(SCRT) + 0.2;
{ const fr = new GB(); fr.box(SCRW + 0.9, SCRH + 0.9, 0.7, 0x23262E, SCRX, SCRY, SCRZ - 0.4); fr.box(0.8, SCRY - SCRH / 2, 0.8, 0x4A4E58, SCRX - SCRW / 3, (SCRY - SCRH / 2) / 2, SCRZ - 0.6); fr.box(0.8, SCRY - SCRH / 2, 0.8, 0x4A4E58, SCRX + SCRW / 3, (SCRY - SCRH / 2) / 2, SCRZ - 0.6); scene.add(fr.mesh()); }
const SCR = canvasTex(1024, 576);
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCRW, SCRH), new THREE.MeshBasicMaterial({ map: SCR.tx, toneMapped: false, fog: false })); screen.position.set(SCRX, SCRY, SCRZ + 0.02); scene.add(screen);
const scrGlow = glowSprite(0xBFE6FF, SCRX, SCRY, SCRZ + 1.2, 16);
// the trackside clock just past the line, on the infield side, facing the stand
const CLX = FX + 9.5, CLZ = TZ1 - 0.75;
{ const b = new GB(); b.box(0.2, 1.0, 0.2, 0x3A3F4A, CLX, 0.5, CLZ); b.box(1.9, 0.8, 0.3, 0x15161C, CLX, 1.3, CLZ); scene.add(b.mesh()); }
const CLK = canvasTex(256, 96);
const clkMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.62), new THREE.MeshBasicMaterial({ map: CLK.tx, toneMapped: false })); clkMesh.position.set(CLX, 1.3, CLZ + 0.16); scene.add(clkMesh);
const raceT = t => Math.max(0, 8.28 + t);                           // the race clock: 9.78 when the winner dips at 1.5 s, then it stops
let clkKey = '';
function drawClock(t) {
  const v = t < T.beat2 ? raceT(t) : 9.78, s = v.toFixed(2), key = s + (t >= T.beat2 ? 'x' : '');
  if (key === clkKey) return; clkKey = key;
  const g = CLK.g; g.fillStyle = '#0B0C12'; g.fillRect(0, 0, 256, 96); ctext(g, s, 128, 52, '800 70px JBM', t >= T.beat2 ? '#FFC84A' : '#FF6A5A'); CLK.tx.needsUpdate = true;
}

// ───────────────────────── the crowd: one figure a seat, every tier; a wave runs along the stand
const CG = crowdGeos();
const YX = FX + 2.4;                                                              // you: front row, just past the finish line
const SEATS = [];
{ const cr = rng(11701); for (let k = 0; k < NTIER; k++) for (let x = -62; x <= 62; x += 0.92) {
    if (Math.abs(x + 22) < 0.8 || Math.abs(x - 24) < 0.8) continue;
    if (k >= SCRT - 1 && Math.abs(x - SCRX) < SCRW / 2 + 0.7) continue;
    if (k <= 1 && Math.abs(x - YX) < 1.1) continue;
    if (cr() < 0.08) continue;
    SEATS.push({ x: x + (cr() - 0.5) * 0.18, y: tierY(k), z: tierZ(k) + 0.1, ph: cr() * 6.28, top: [0x3B6FB8, 0xB8383B, 0x2FA39A, 0xF6EFE2, 0xE09A2B, 0x7A4FA0, 0x2F6FB8, 0x4C9A62, 0xD9664A, 0xF2D24A, 0xE8508A][Math.floor(cr() * 11)], skin: SKIN[Math.floor(cr() * SKIN.length)], hair: [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6][Math.floor(cr() * 5)], s: 0.86 + cr() * 0.12 }); } }
const NC = SEATS.length;
const crowdB = new THREE.InstancedMesh(CG.body, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
const crowdH = new THREE.InstancedMesh(CG.head, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
const crowdR = new THREE.InstancedMesh(CG.hair, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
SEATS.forEach((p, i) => { crowdB.setColorAt(i, _c.set(p.top)); crowdH.setColorAt(i, _c.set(p.skin)); crowdR.setColorAt(i, _c.set(p.hair)); });
for (const m of [crowdB, crowdH, crowdR]) { m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false; scene.add(m); }
const waveX = t => -62 + 15 * ((t + 4.4) % 11);                               // the front of the wave (past the finish line near 0.3 s, then every 11 s)
const cheerAmt = t => Math.max(0.55 * win(t, -1, 3.8, 0.01, 0.6), win(t, T.beat2 - 0.1, T.beat2 + 1.6, 0.1, 0.6), 0.35 * win(t, T.rehook, T.rehook + 1.5, 0.1, 0.5));
function updateCrowd(t) {
  const xw = waveX(t), cheer = cheerAmt(t);
  for (let i = 0; i < NC; i++) {
    const p = SEATS[i], dw = p.x - xw, up = Math.exp(-dw * dw / 5) * 0.42 + Math.max(0, Math.sin(t * 7 + p.ph)) * 0.16 * cheer;
    _p.set(p.x, p.y + up, p.z); _s.set(p.s, p.s * (1 + up * 0.5), p.s); _m4.compose(_p, _q, _s); crowdB.setMatrixAt(i, _m4);
    _p.set(p.x, p.y + up + 1.43 * p.s * (1 + up * 0.5), p.z); _s.set(p.s, p.s, p.s); _m4.compose(_p, _q, _s); crowdH.setMatrixAt(i, _m4); crowdR.setMatrixAt(i, _m4);
  }
  crowdB.instanceMatrix.needsUpdate = true; crowdH.instanceMatrix.needsUpdate = true; crowdR.instanceMatrix.needsUpdate = true;
}
// camera flashes in the stand (random seats) at the dip, and again at the replay
const FLASHM = new THREE.MeshBasicMaterial({ map: radial('rgba(255,255,255,1)', 'rgba(255,255,255,0)'), transparent: true, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
const FLS = []; { const fr = rng(11702); for (let i = 0; i < 46; i++) { const s = SEATS[Math.floor(fr() * NC)]; const sp = new THREE.Sprite(FLASHM.clone()); sp.position.set(s.x, s.y + 1.9, s.z + 0.3); sp.scale.setScalar(1.7); sp.material.opacity = 0; scene.add(sp);
  FLS.push({ sp, t0: (i < 30 ? T.beat2 - 0.05 + fr() * 0.55 : (i < 38 ? -0.4 + fr() * 1.6 : T.b4 + 0.2 + fr() * 0.6)) }); } }
const flashL = new THREE.PointLight(0xFFFFFF, 0, 40, 1.2); flashL.position.set(FX, 6, TZ1 - 3); scene.add(flashL);

// ───────────────────────── you (the amber one): front row, a ring at your feet, a phone that lights up at the turn
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.16 });
const YOU = [YX, tierY(0), tierZ(0) + 0.1];
const youG = new THREE.Group(); { const p = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5, phone: true }); p.material = YOU_MAT; youG.add(p); }
youG.position.set(...YOU); youG.rotation.y = Math.PI / 2; scene.add(youG);                 // facing the track (+z)
const youArms = (() => { const b = new GB(); for (const s of [-1, 1]) { b.cyl(0.065, 0.075, 0.76, 6, 0xF7A600, 0, 1.47, s * 0.37, s * 0.40, 0, 0); b.ball(0.1, 0, SKIN[3], 0, 1.83, s * 0.53); } const m = b.mesh(YOU_MAT); m.visible = false; youG.add(m); return m; })();
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.7, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); youRing.position.set(YX, tierY(0) + 0.02, tierZ(0) + 0.1); scene.add(youRing);
const phoneGlow = glowSprite(0x7CFFB0, YX + 0.2, tierY(0) + 1.45, tierZ(0) + 0.45, 1.2);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 14, 1.3); youLight.position.set(YX, tierY(0) + 3.2, tierZ(0) + 2.0); scene.add(youLight);

// ───────────────────────── the sprinters: eight lanes; the winner in lane 7, the runner-up in lane 4, five thousandths apart
const KIT = [0xE8E4DA, 0x3B6FB8, 0xD9664A, 0x7A4FA0, 0x4C9A62, 0xF2D24A, 0x2FA39A, 0xE8508A];           // plain colours, no national kits
const GAP = [0.09, 0.13, 0.06, 0.005, 0.045, 0.026, 0.0, 0.08];            // seconds behind the winner at the line (the top seven within 0.09: AP)
const WIN_L = 6, RUN_L = 3, V = 11.2;
const SPR = KIT.map((c, l) => { const r = runner({ shirt: c, shorts: 0x23262E, skin: SKIN[(l * 3 + 1) % SKIN.length], hair: 0x1C1C22, nobib: false }); r.position.set(FX - 20, 0, laneZ(l)); scene.add(r); return { g: r, l, gap: GAP[l], ph: l * 0.9 }; });
// where each sprinter is: at speed until the line, then slowing; the winner and the runner-up walk back towards the line later
function sprX(p, t) {
  const tc = T.beat2 + p.gap; if (t < tc) return FX - V * (tc - t);
  const tau = t - tc, a = 3.6, ts = V / a; return tau < ts ? FX + V * tau - 0.5 * a * tau * tau : FX + V * ts / 2;
}
function updateSprinters(t) {
  for (const p of SPR) {
    const tc = T.beat2 + p.gap, tau = t - tc; let x = sprX(p, t), amp, rate, lean;
    if (tau < 0) { amp = 0.95; rate = 14.5; lean = 0.12 + 0.34 * win(tau, -0.22, 0.05, 0.12, 0.2); }
    else { const ts = V / 3.6, u = c01(tau / ts); amp = lerp(0.9, 0.32, u) * (1 - c01((tau - ts) / 0.5)); rate = lerp(14, 6, u); lean = lerp(0.3, 0.02, c01(tau / 0.6)); }
    const ph = p.ph + (tau < 0 ? t * rate : tc * 14.5 + (tau < 0 ? 0 : tau * rate));
    p.g.position.x = x; p.g.userData.pose(ph, amp, lean);
    p.g.userData.arms.forEach(a => { a.rotation.x = 0; });
  }
  // the winner: hands on his head while he waits for the photo (S5)
  const w = SPR[WIN_L], hd = win(t, T.b5 - 0.1, T.b6 + 0.4, 0.3, 0.4);
  if (hd > 0) { w.g.userData.pose(0, 0.25 * (1 - hd), 0); w.g.userData.arms[0].rotation.x = -2.55 * hd; w.g.userData.arms[1].rotation.x = 2.55 * hd; w.g.userData.arms.forEach(a => { a.rotation.z = -0.5 * hd; }); }
}
// the replay at the line: the winner and the runner-up as two glowing figures frozen in the dip (S4 and S11)
const GHOST_M = new THREE.MeshBasicMaterial({ color: 0xBFF0FF, transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
const GHOSTS = [WIN_L, RUN_L].map((l, i) => { const r = runner({ mat: GHOST_M, nobib: true }); r.position.set(FX - 0.32 - (i ? 0.06 : 0), 0.02, laneZ(l)); r.userData.pose(1.1, 0.8, 0.5); scene.add(r); return r; });
const ghostAmt = t => Math.max(win(t, T.b4 + 0.2, T.b5 - 0.05, 0.3, 0.3), win(t, T.b11 + 0.1, T.b12 + 0.1, 0.3, 0.4));

// ───────────────────────── the month: lanes 4 and 5 become two strategies, forty trades each (a tile a trade)
const NT = 40, A_L = 3, B_L = 4, TX0 = FX - 41;
const seq = (seed, wins) => { const rr = rng(seed), a = Array(NT).fill(0); let k = 0; while (k < wins) { const i = Math.floor(rr() * NT); if (!a[i]) { a[i] = 1; k++; } } return a; };
const SEQ = [seq(5301, 21), seq(5202, 23)];                                       // this month: A (53 in 100) wins 21, B (52 in 100) wins 23
const tileG = new THREE.BoxGeometry(0.78, 0.07, 0.96);
const tiles = new THREE.InstancedMesh(tileG, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), NT * 2); tiles.frustumCulled = false; scene.add(tiles);
const tileT = i => lerp(T.tiles0, T.tiles1, i / (NT - 1));
const WINC = [0.18, 0.82, 0.5], LOSC = [1.0, 0.35, 0.3], OFFC = [0.86, 0.84, 0.8];
function updateTiles(t) {
  const on = t > T.b7 - 0.3 && t < T.b10 + 0.6, rise = eo(seg(t, T.b7 - 0.2, T.b7 + 0.4)) * (1 - eio(seg(t, T.b10 + 0.1, T.b10 + 0.6)));
  tiles.visible = on;
  if (!on) return;
  for (let s = 0; s < 2; s++) for (let i = 0; i < NT; i++) {
    const k = s * NT + i, tt = tileT(i), fl = t >= tt, pulse = 1 + 0.45 * win(t, tt, tt + 0.16, 0.03, 0.12);
    _m4.compose(_p.set(TX0 + i, 0.05 * rise, laneZ(s ? B_L : A_L)), _q.identity(), _s.set(1, pulse * rise + 0.001, 1)); tiles.setMatrixAt(k, _m4);
    const c = !fl ? OFFC : SEQ[s][i] ? WINC : LOSC; tiles.setColorAt(k, _c.setRGB(c[0], c[1], c[2]));
  }
  tiles.instanceMatrix.needsUpdate = true; tiles.instanceColor.needsUpdate = true;
}
const winsAt = (s, t) => { let n = 0; for (let i = 0; i < NT; i++) if (t >= tileT(i) && SEQ[s][i]) n++; return n; };
const laneGlow = [A_L, B_L].map(l => { const m = new THREE.Mesh(new THREE.PlaneGeometry(NT + 1, LW * 0.9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: l === A_L ? 0xF7A600 : 0x7FD3FF, transparent: true, opacity: 0, toneMapped: false, depthWrite: false })); m.position.set(TX0 + NT / 2 - 0.5, 0.045, laneZ(l)); scene.add(m); return m; });

// ───────────────────────── eight thousand trades a side: the infield fills, row by row (S10)
const CW = 80, CR = 100, CA = CW * CR;                                            // 80 x 100 = 8,000 per side
const carpet = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 0.06, 0.34), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), CA * 2); carpet.frustumCulled = false; scene.add(carpet);
const CX0 = [-31.5, 4.5], CZ0 = 3.0, CS = 0.4;
{ const cr = rng(8000); for (let s = 0; s < 2; s++) for (let i = 0; i < CA; i++) { const c = i % CW, r = Math.floor(i / CW), w = cr() < (s ? 0.52 : 0.53);
  carpet.setMatrixAt(s * CA + i, _m4.makeScale(0, 0, 0)); carpet.setColorAt(s * CA + i, w ? _c.setRGB(0.18, 0.78, 0.48) : _c.setRGB(0.95, 0.36, 0.32)); } carpet.instanceColor.needsUpdate = true; }
let carpetN = -1;
function updateCarpet(t) {
  const rows = Math.floor(CR * eo(seg(t, T.carpet0, T.carpet1))), fade = 1 - seg(t, T.b11 + 0.2, T.b11 + 0.9), vis = rows > 0 && fade > 0;
  carpet.visible = vis; if (!vis) return;
  const key = rows + '|' + fade.toFixed(2); if (key === carpetN) return; carpetN = key;
  for (let s = 0; s < 2; s++) for (let i = 0; i < CA; i++) { const c = i % CW, r = Math.floor(i / CW), on = r < rows;
    carpet.setMatrixAt(s * CA + i, on ? _m4.compose(_p.set(CX0[s] + c * CS, 0.04, CZ0 + r * CS), _q.identity(), _s.set(fade, fade, fade)) : _m4.makeScale(0, 0, 0)); }
  carpet.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── the big screen, phase by phase (each flips with a quick white wipe)
const SCR_PH = [[-9, 'race'], [T.beat2, 'photo'], [T.trading + 0.05, 'chart'], [T.b4 + 0.1, 'result'], [T.b6 + 0.1, 'before'], [T.b7 + 0.1, 'month'], [T.b9 + 0.1, 'switch'], [T.b10 + 0.1, 'long'], [T.b11 + 0.1, 'photo2'], [T.b12 - 0.2, 'calm']];
const scrPh = t => { let p = SCR_PH[0]; for (const q of SCR_PH) if (t >= q[0]) p = q; return p; };
const LA = [[0, 300], [60, 280], [120, 300], [180, 250], [240, 262], [300, 220], [360, 238], [420, 200], [480, 214], [540, 176], [600, 196], [660, 160], [720, 170], [780, 140], [840, 152], [900, 122]];
const LB = [[0, 300], [60, 290], [120, 270], [180, 276], [240, 240], [300, 244], [360, 216], [420, 222], [480, 190], [540, 200], [600, 168], [660, 178], [720, 150], [780, 156], [840, 128], [900, 118]];
function line(g, pts, n, col, x0, y0) { g.strokeStyle = col; g.lineWidth = 10; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x0 + pts[0][0], y0 + pts[0][1]); const k = Math.floor(n); for (let i = 1; i <= Math.min(k, pts.length - 1); i++) g.lineTo(x0 + pts[i][0], y0 + pts[i][1]); const f = n - k; if (f > 0 && k < pts.length - 1) g.lineTo(x0 + lerp(pts[k][0], pts[k + 1][0], f), y0 + lerp(pts[k][1], pts[k + 1][1], f)); g.stroke(); }
function drawScreen(t) {
  const g = SCR.g, w = 1024, h = 576, [t0, ph] = scrPh(t), wipe = seg(t, t0, t0 + 0.3);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (ph === 'race') {
    g.fillStyle = '#B9553C'; g.fillRect(0, 0, w, h); for (let l = 0; l <= 8; l++) { g.fillStyle = '#F6F1E6'; g.fillRect(0, 80 + l * 56, w, 4); }
    g.fillStyle = '#fff'; g.fillRect(860, 80, 8, 452);
    for (let l = 0; l < 8; l++) { const x = 860 - Math.max(0, (T.beat2 + GAP[l] - t)) * 380; g.fillStyle = '#' + KIT[l].toString(16).padStart(6, '0'); g.beginPath(); g.arc(x, 108 + l * 56, 20, 0, 6.283); g.fill(); g.strokeStyle = '#1B1C24'; g.lineWidth = 4; g.stroke(); }
    g.fillStyle = 'rgba(8,10,22,.88)'; g.fillRect(24, 14, 380, 56); ctext(g, 'MEN’S 100 m · FINAL', 214, 43, '800 34px Figtree', '#fff');
    g.fillStyle = 'rgba(8,10,22,.88)'; g.fillRect(w - 244, 14, 220, 56); ctext(g, raceT(t).toFixed(2), w - 134, 44, '800 44px JBM', '#FFC84A');
  } else if (ph === 'calm') {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1A2250'); gr.addColorStop(1, '#3A2C5C'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let l = 0; l <= 8; l++) { g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(0, 80 + l * 56, w, 4); }
  } else if (ph === 'photo' || ph === 'photo2') {
    g.fillStyle = '#0C1124'; g.fillRect(0, 0, w, h);
    const bl = ph === 'photo' ? (Math.floor((t - t0) * 2.6) % 2 === 0 ? 1 : 0.55) : 1;
    g.save(); g.globalAlpha = bl; g.shadowColor = '#7FD3FF'; g.shadowBlur = 40; ctext(g, 'PHOTO', w / 2, ph === 'photo' ? h / 2 : 210, '800 200px Figtree', '#EAF8FF'); g.restore();
    if (ph === 'photo2') { ctext(g, '9.784  ·  9.789', w / 2, 390, '800 72px JBM', '#FFC84A'); ctext(g, 'one race · one night', w / 2, 480, '700 44px Inter', 'rgba(255,255,255,.8)'); }
  } else if (ph === 'chart') {
    g.fillStyle = '#0C1124'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 2; for (let y = 120; y < h; y += 70) { g.beginPath(); g.moveTo(40, y); g.lineTo(w - 40, y); g.stroke(); }
    const n = 1 + seg(t, T.same, T.same + 1.2) * 14.99; line(g, LA, n, '#F7A600', 60, 90); line(g, LB, n, '#7FD3FF', 60, 90);
    ctext(g, 'STRATEGY A', 190, 60, '800 40px Figtree', '#F7A600'); ctext(g, 'STRATEGY B', w - 190, 60, '800 40px Figtree', '#7FD3FF');
  } else if (ph === 'result') {
    g.fillStyle = '#0C1124'; g.fillRect(0, 0, w, h); ctext(g, 'RESULT · PHOTO FINISH', w / 2, 70, '800 44px Figtree', '#FFE1A0');
    const rows = [['1', 'WINNER', '9.784', '#FFC84A'], ['2', 'RUNNER-UP', '9.789', '#EAF8FF'], ['3', 'THIRD', '9.81', 'rgba(255,255,255,.6)']];
    rows.forEach(([p, l, v, c], i) => { const y = 170 + i * 110, o = seg(t, t0 + 0.2 + i * 0.25, t0 + 0.45 + i * 0.25); g.globalAlpha = o; ctext(g, p, 170, y, '800 72px Figtree', c); ctext(g, l, 410, y, '700 44px Inter', 'rgba(255,255,255,.75)'); ctext(g, v, 760, y, '800 80px JBM', c); g.globalAlpha = 1; });
    if (t > T.five) { const o = seg(t, T.five, T.five + 0.3); g.globalAlpha = o; g.fillStyle = '#F7A600'; rr(g, 560, 455, 400, 90, 20); g.fill(); ctext(g, '+0.005 s', 760, 501, '800 60px JBM', '#1C1300'); g.globalAlpha = 1; }
  } else if (ph === 'before') {
    g.fillStyle = '#0C1124'; g.fillRect(0, 0, w, h); ctext(g, 'BEFORE THE GAMES', w / 2, 70, '800 50px Figtree', '#FFE1A0');
    const o1 = seg(t, T.runnerup, T.runnerup + 0.3), o2 = seg(t, T.winner6, T.winner6 + 0.3);
    g.globalAlpha = o1; ctext(g, 'RUNNER-UP', 300, 200, '700 44px Inter', '#EAF8FF'); ctext(g, '9.77', 300, 310, '800 130px JBM', '#2FD27F'); ctext(g, 'his trials', 300, 410, '600 34px Inter', 'rgba(255,255,255,.6)');
    g.globalAlpha = o2; ctext(g, 'WINNER’S BEST', 724, 200, '700 44px Inter', '#FFE1A0'); ctext(g, '9.81', 724, 310, '800 130px JBM', '#FFC84A'); ctext(g, 'ever, until Paris', 724, 410, '600 34px Inter', 'rgba(255,255,255,.6)');
    g.globalAlpha = seg(t, T.ever, T.ever + 0.3); g.fillStyle = '#2FD27F'; rr(g, 312, 462, 400, 76, 20); g.fill(); ctext(g, '0.04 s faster', w / 2, 501, '800 44px Figtree', '#0B2A18'); g.globalAlpha = 1;
  } else if (ph === 'month') {
    g.fillStyle = '#0C1124'; g.fillRect(0, 0, w, h); ctext(g, 'ONE MONTH · 40 TRADES EACH', w / 2, 66, '800 46px Figtree', '#FFE1A0');
    const rows = [['A', '53 in 100', '#F7A600', 0], ['B', '52 in 100', '#7FD3FF', 1]];
    rows.forEach(([n, r, c, s], i) => { const y = 200 + i * 150; ctext(g, n, 110, y, '800 96px Figtree', c); ctext(g, r, 300, y, '700 40px Inter', 'rgba(255,255,255,.7)');
      const k = winsAt(s, t); ctext(g, String(k), 760, y, '800 110px JBM', c); ctext(g, 'wins', 900, y + 10, '700 38px Inter', 'rgba(255,255,255,.6)'); });
    if (t > T.rehook) { const o = seg(t, T.rehook, T.rehook + 0.3); g.globalAlpha = o; g.fillStyle = '#7FD3FF'; rr(g, 212, 470, 600, 84, 22); g.fill(); ctext(g, 'B WINS THE MONTH', w / 2, 513, '800 52px Figtree', '#0B1A2A'); g.globalAlpha = 1; }
  } else if (ph === 'switch') {
    g.fillStyle = '#0C1124'; g.fillRect(0, 0, w, h); ctext(g, 'A', 250, 250, '800 190px Figtree', 'rgba(247,166,0,.45)'); ctext(g, 'B', 774, 250, '800 190px Figtree', '#7FD3FF');
    const u = eo(seg(t, T.b9 + 0.3, T.switch9 + 0.2)); g.strokeStyle = '#fff'; g.lineWidth = 16; g.beginPath(); g.moveTo(380, 250); g.lineTo(380 + 260 * u, 250); g.stroke();
    if (u > 0.95) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(660, 250); g.lineTo(620, 220); g.lineTo(620, 280); g.closePath(); g.fill(); }
    if (t > T.switch9) { const o = seg(t, T.switch9, T.switch9 + 0.25); g.globalAlpha = o; ctext(g, 'SWITCHED TO B ✓', w / 2, 470, '800 64px Figtree', '#7FD3FF'); g.globalAlpha = 1; }
  } else if (ph === 'long') {
    g.fillStyle = '#0C1124'; g.fillRect(0, 0, w, h); ctext(g, 'TRADES EACH, TO BE RIGHT 9 TIMES IN 10', w / 2, 70, '800 38px Figtree', '#FFE1A0');
    const n = Math.round(8300 * eo(seg(t, T.carpet0, T.carpet1))); ctext(g, n.toLocaleString('en-US'), w / 2, 260, '800 190px JBM', '#FFC84A');
    if (t > T.nine) { const o = seg(t, T.nine, T.nine + 0.3); g.globalAlpha = o; ctext(g, 'at 40 a month: about 17 years', w / 2, 450, '700 50px Inter', '#fff'); g.globalAlpha = 1; }
  }
  if (wipe > 0 && wipe < 1) { const x = wipe * (w + 240) - 120; const gr = g.createLinearGradient(x - 120, 0, x + 120, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,250,230,0.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - 120, 0, 240, h); }
  SCR.tx.needsUpdate = true;
}

// ───────────────────────── camera path (spherical keys around a target; dn = how many degrees below the middle of the frame the target sits)
// The first 10 seconds change picture about every 1.5 s: a quick move (mv 3) on a word.
const ZM = (TZ0 + TZ1) / 2, WZ = laneZ(WIN_L), RZ = laneZ(RUN_L);
const runTg = t => [Math.min(FX - 1.5, sprX(SPR[WIN_L], Math.min(t, T.beat2)) + 2.2), 1.4, ZM + 0.6];
const LMZ = (laneZ(A_L) + laneZ(B_L)) / 2, YT = [YX, tierY(0) + 1.3, YOU[2]];
const CAM = [
  { t: 0, tg: runTg, d: 23, az: -46, el: 12, dn: 3 },                                                  // frame 0: the pack charges at the line, the stand full behind, you in the front row (action)
  { t: 1.35, tg: runTg, d: 20, az: -38, el: 11, dn: 3, mv: 1 },                                        // running with them to the line
  { t: 1.85, tg: [FX + 1.5, 1.6, ZM], d: 20, az: -8, el: 9, dn: 3, mv: 3 },                            // beat 2: the dip, side on at the line, the flashes
  { t: T.never - 0.1, tg: [FX + 2.0, 1.7, ZM], d: 18.5, az: -4, el: 9, dn: 3 },
  { t: T.never + 0.35, tg: [PFX, 4.6, PFZ], d: 13, az: 24, el: 10, dn: 1, mv: 3 },                     // "never tells you": the photo-finish camera on its post
  { t: T.turn - 0.05, tg: [PFX, 4.7, PFZ], d: 12.2, az: 22, el: 10, dn: 1 },
  { t: T.turn + 0.35, tg: YT, d: 9.5, az: -14, el: 8, dn: 1, mv: 3 },                                  // the turn: you in the front row, your phone lighting up
  { t: T.same - 0.15, tg: YT, d: 8.8, az: -17, el: 8, dn: 1 },
  { t: T.same + 0.3, tg: [SCRX, SCRY - 0.4, SCRZ], d: 37, az: 4, el: 4, dn: 1, mv: 3 },                // ... and the screen: two strategies racing
  { t: T.why - 0.05, tg: [SCRX, SCRY - 0.4, SCRZ], d: 35.5, az: 3, el: 4, dn: 1 },
  { t: T.why + 0.5, tg: [FX + 9, 0.5, ZM], d: 34, az: -74, el: 42, dn: 2, mv: 3 },                     // "here's why": up behind the line, the runners standing beyond it
  { t: T.b4 - 0.05, tg: [FX + 9, 0.5, ZM], d: 32.5, az: -72, el: 41, dn: 2 },
  { t: T.b4 + 0.85, tg: [FX, 1.1, (WZ + RZ) / 2], d: 12, az: 62, el: 8, dn: 8, mv: 1 },               // the replay at the line: two glowing figures, the light along the line (the panel above)
  { t: T.five - 0.1, tg: [FX, 1.1, (WZ + RZ) / 2], d: 11.2, az: 70, el: 8, dn: 8 },
  { t: T.five + 0.3, tg: [SCRX, SCRY - 0.5, SCRZ], d: 37, az: -4, el: 4, dn: 3, mv: 3 },                // "five thousandths": the result on the board, +0.005
  { t: T.b5 - 0.05, tg: [SCRX, SCRY - 0.5, SCRZ], d: 35.5, az: -3, el: 4, dn: 3 },
  { t: T.b5 + 0.35, tg: (t) => [sprX(SPR[WIN_L], t), 1.3, WZ], d: 7.5, az: 36, el: 8, dn: 6, mv: 3 },  // "even the winner thought he'd lost": hands on his head
  { t: T.b6 - 0.05, tg: (t) => [sprX(SPR[WIN_L], t), 1.3, WZ], d: 7.0, az: 28, el: 8, dn: 6 },
  { t: T.b6 + 0.35, tg: [SCRX, SCRY - 0.4, SCRZ], d: 37, az: 6, el: 4, dn: 2, mv: 3 },                 // the board: before the Games, 9.77 against 9.81
  { t: T.b7 - 0.1, tg: [SCRX, SCRY - 0.4, SCRZ], d: 35.5, az: 5, el: 4, dn: 2 },
  { t: T.b7 + 0.5, tg: [TX0 + 17, 0.3, LMZ], d: 30, az: -90, el: 46, dn: 2, mv: 3 },                   // two lanes become two strategies, forty trades each, running up the frame
  { t: T.rehook - 0.1, tg: [TX0 + 19, 0.3, LMZ], d: 29, az: -88, el: 45, dn: 2 },
  { t: T.rehook + 0.55, tg: [TX0 + NT - 4, 0.4, laneZ(B_L)], d: 17, az: -62, el: 30, dn: 13, mv: 1 },   // rehook: B's lane, the month won (the panel above)
  { t: T.b9 - 0.1, tg: [TX0 + NT - 3, 0.4, laneZ(B_L)], d: 16, az: -58, el: 30, dn: 13 },
  { t: T.b9 + 0.35, tg: YT, d: 9.5, az: 12, el: 8, dn: 1, mv: 3 },                                     // "so you switch": you, the phone
  { t: T.b10 - 0.1, tg: YT, d: 8.8, az: 15, el: 8, dn: 1 },
  { t: T.b10 + 0.9, tg: [-4, 0.5, 22], d: 66, az: -6, el: 56, dn: 3, mv: 1 },                          // the infield fills with eight thousand trades a side (the board counts)
  { t: T.b11 - 0.1, tg: [-4, 0.5, 21], d: 62, az: -2, el: 54, dn: 3 },
  { t: T.b11 + 0.8, tg: [FX, 1.1, (WZ + RZ) / 2], d: 11.5, az: 56, el: 8, dn: -5, mv: 1 },             // back at the line: the replay again (the hit panel below)
  { t: T.b12 - 0.1, tg: [FX, 1.1, (WZ + RZ) / 2], d: 10.8, az: 62, el: 8, dn: -5 },
  { t: T.b12 + 1.2, tg: [YX, tierY(0) + 1.2, YOU[2]], d: 12, az: 8, el: 22, dn: 10, mv: 1 },           // you in the front row in the golden light, the last card above
  { t: DUR + 0.4, tg: [YX, tierY(0) + 1.2, YOU[2]], d: 13, az: 12, el: 23, dn: 10 },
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

// ───────────────────────── overlay (captions, labels, panels)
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
  chunks.forEach(c => { const j = Math.round(c.s / 8) * 8; if (j > 0 && Math.abs(c.s - j) < 0.03) c.s = j - 0.1; });     // a caption that would change right on a 240-frame segment join moves 3 frames earlier (qa.py reads a change there as a join that jumps)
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
banEl = BAN ? mk('ban', (BAN.sub ? `<div class="s">${BAN.sub}</div>` : '') + `<div class="n">${BAN.lines.map(mark).join('\n')}</div>`) : null;
// panels of this episode
{ const st = document.createElement('style'); st.textContent = `
.np{width:900px;box-sizing:border-box;padding:26px 28px 22px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.np .t{font:700 22px/1.25 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#FFD27A;white-space:normal;}
.np .v{margin-top:12px;font:800 88px/1 'JBM',monospace;letter-spacing:-3px;color:#FFC84A;text-shadow:0 0 30px rgba(247,166,0,.45);}
.np .v small{font:700 34px/1 'Figtree',sans-serif;letter-spacing:0;color:#fff;margin-left:14px;}
.np .l{margin-top:10px;font:700 30px/1.2 'Figtree',sans-serif;color:#fff;white-space:normal;}
.np .src{margin-top:14px;font:500 19px/1.3 'Inter',sans-serif;letter-spacing:.04em;color:rgba(255,255,255,.62);white-space:normal;}
.pf{position:relative;width:760px;height:250px;margin:18px auto 4px;border-radius:18px;background:linear-gradient(90deg,#20242E,#2A2F3A 48%,#20242E);overflow:hidden;}
.pf .ln{position:absolute;left:404px;top:0;bottom:0;width:4px;background:#EAF8FF;box-shadow:0 0 14px #7FD3FF;}
.pf .tor{position:absolute;width:120px;height:100px;border-radius:50px 50px 18px 18px;}
.pf .tor b{position:absolute;left:50%;top:-26px;transform:translateX(-50%);font:800 30px/1 'JBM',monospace;white-space:nowrap;}
.pf .tor.w{left:296px;top:22px;background:#2FA39A;} .pf .tor.w b{color:#FFC84A;top:50%;left:auto;right:132px;transform:translateY(-50%);}
.pf .tor.r{left:272px;top:132px;background:#7A4FA0;} .pf .tor.r b{color:#EAF8FF;top:50%;left:auto;right:132px;transform:translateY(-50%);}
.pf .gap{position:absolute;left:430px;top:112px;font:800 28px/1 'Figtree',sans-serif;color:#FFC84A;white-space:nowrap;}
.quote{width:820px;box-sizing:border-box;padding:22px 30px;background:rgba(255,255,255,.95);border-radius:30px;box-shadow:0 14px 40px rgba(5,7,20,.45);text-align:center;}
.quote .q{font:800 44px/1.15 'Figtree',sans-serif;color:#14161F;white-space:normal;}
.quote .by{margin-top:10px;font:600 22px/1.2 'Inter',sans-serif;color:#5A6074;letter-spacing:.04em;white-space:normal;}
.np .dgr{display:grid;grid-template-columns:repeat(20,30px);gap:6px;justify-content:center;margin-top:16px;}
.np .dgr i{display:block;width:30px;height:30px;border-radius:50%;background:rgba(255,255,255,.1);border:3px solid rgba(255,255,255,.28);box-sizing:border-box;}
.np .dgr i.g{background:#7FD3FF;border-color:#7FD3FF;} .np .dgr i.r{background:#5A6074;border-color:#5A6074;}
.hit{width:900px;box-sizing:border-box;padding:22px 30px 20px;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.hit .r{display:flex;align-items:center;gap:22px;padding:14px 4px;}
.hit .r + .r{border-top:2px solid rgba(255,225,160,.25);}
.hit .r .n{min-width:250px;font:800 58px/1 'Figtree',sans-serif;color:#fff;white-space:nowrap;}
.hit .r .n b{color:#FFC84A;}
.hit .r .s{font:700 34px/1.15 'Figtree',sans-serif;color:#fff;white-space:normal;}
`; document.head.appendChild(st); }
const subChip = !BAN && !BRD && !WRD && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', 'same thing · your strategies');
const youTag = mk('tag am', 'you'), pfTag = mk('tag', 'the photo-finish camera'), lineTag = mk('tag', 'the line'), aTag = mk('tag am', 'A · <b>53</b> in 100'), bTag = mk('tag', 'B · <b>52</b> in 100'), bWinTag = mk('tag', 'B · <b>23</b> wins · A <b>21</b>'), winTag = mk('tag', 'the winner');
const pfEl = mk('np', '<div class="t">the replay at the line · winner and runner-up</div><div class="pf"><div class="tor r"><b>9.789</b></div><div class="tor w"><b>9.784</b></div><div class="ln"></div><div class="gap">← 0.005 s ≈ 6 cm</div></div><div class="src">men’s 100 m final · Paris · 4 Aug 2024 · PBS/AP, Olympics.com</div>');
const PFG = pfEl.querySelector('.gap');
const quoteEl = mk('quote', '<div class="q">“I think you had that one.”</div><div class="by">the winner, to the runner-up, after the race · Olympics.com</div>');
const dotsEl = mk('np', '<div class="t">two strategies · 53 and 52 wins in 100 · 40 trades each · the weaker one ahead or level</div><div class="dgr">' + '<i></i>'.repeat(100) + '</div><div class="v">51<small>months in 100</small></div><div class="src">our model: same-size wins and losses, independent trades (50.9%, exact)</div>');
const DD = [...dotsEl.querySelectorAll('.dgr i')], DV = dotsEl.querySelector('.v'), DS = dotsEl.querySelector('.src');
const DORDER = (() => { const rr2 = rng(51), a = [...Array(100).keys()]; for (let i = 99; i > 0; i--) { const j = Math.floor(rr2() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
const longEl = mk('np', '<div class="t">for the better one to come out ahead 9 times in 10</div><div class="v">8,300<small>trades each</small></div><div class="src">our model: 53 against 52 wins in 100, same-size wins and losses</div>');
const LV = longEl.querySelector('.v');
const hitEl = mk('hit', '<div class="r"><div class="n"><b>1</b> race</div><div class="s">can’t prove<br>who’s faster</div></div><div class="r"><div class="n"><b>1</b> month</div><div class="s">can’t prove which<br>strategy is better</div></div>');
const HITR = [...hitEl.querySelectorAll('.r')];
const rehookChip = mk('chip am', 'the weaker one · this month');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '') + (LS.point ? `<div class="p"><div><b>${LS.point[0]}</b><span>${LS.point[1]}</span></div></div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null, lPt = lcard ? lcard.querySelector('.p') : null;
let PT_H = 0;                                                         // the pointer foot's full height, measured once the fonts are in
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px';
    if (lPt) { const b = lPt.querySelector('b'), sp = lPt.querySelector('span'); if (b.scrollWidth > 820) b.style.fontSize = (46 * 820 / b.scrollWidth).toFixed(1) + 'px'; if (sp.scrollWidth > 820) sp.style.fontSize = (31 * 820 / sp.scrollWidth).toFixed(1) + 'px'; PT_H = lPt.firstChild.offsetHeight; lPt.style.height = '0px'; } }
}
const foot = document.getElementById('foot');
foot.textContent = '100 m final, Paris, 4 Aug 2024: PBS/AP, Olympics.com (9.784 v 9.789; runner-up 9.77 at his trials). 6 cm: at ~12 m/s.\nStrategies: our model, 53 v 52 wins in 100, same-size wins and losses, 40 trades each. Chance, not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

function updateUI(t) {
  SH = shAt(t); YMIN = SH0 ? 540 + 160 * SH / SH0 : 540;
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.9, 0.01, 0.3), 1);
  putW(youTag, proj(YX, tierY(0) + 2.55, YOU[2]), Math.max(win(t, -1, T.never, 0.01, 0.2), win(t, T.turn + 0.35, T.same, 0.2, 0.15), win(t, T.b9 + 0.35, T.b10, 0.2, 0.2), win(t, T.b12 + 1.0, T.luckier + 0.4, 0.3, 0.3)), 1);
  putW(pfTag, proj(PFX, 6.4, PFZ), win(t, T.never + 0.35, T.turn, 0.18, 0.15), pop(t, T.never + 0.35));
  put(chipA, W / 2, 472, win(t, T.trading, T.why - 0.05, 0.2, 0.2), pop(t, T.trading));
  // chips (one line that says where we are)
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.b6 + 0.35, T.b7 - 0.1, 'before the Games · the same two men'], [T.b7 + 0.5, T.rehook - 0.1, 'one month · 40 trades each'], [T.b10 + 0.9, T.b11 - 0.1, 'every tile is one trade']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  put(rehookChip, W / 2, 412, win(t, T.weaker + 0.05, T.b9 - 0.05, 0.18, 0.2), pop(t, T.weaker + 0.05));
  // the replay panel: two torsos at the line, five thousandths
  { const o = win(t, T.b4 + 0.5, T.five + 0.05, 0.25, 0.22); PFG.style.opacity = seg(t, T.won, T.won + 0.3).toFixed(2); put(pfEl, W / 2, 760, o, pop(t, T.b4 + 0.5)); }
  putW(lineTag, proj(FX, 3.6, (WZ + RZ) / 2), win(t, T.b11 + 0.9, T.b12 - 0.05, 0.2, 0.2), pop(t, T.b11 + 0.9));
  // the winner's words
  putW(winTag, proj(sprX(SPR[WIN_L], t), 2.6, WZ), win(t, T.b5 + 0.4, T.b6 - 0.05, 0.2, 0.2), pop(t, T.b5 + 0.4), 900, 1500);
  put(quoteEl, W / 2, 760, win(t, T.winner5 + 0.1, T.b6 + 0.05, 0.22, 0.22), pop(t, T.winner5 + 0.1));
  // the two lanes
  { const aP = proj(TX0 + NT + 0.8, 1.2, laneZ(A_L)), bP = proj(TX0 + NT + 0.8, 1.2, laneZ(B_L));
    putW(aTag, [aP[0], aP[1] - 60, aP[2]], win(t, T.f53, T.rehook - 0.05, 0.2, 0.2), pop(t, T.f53));
    putW(bTag, [bP[0], bP[1] + 60, bP[2]], win(t, T.f52, T.rehook - 0.05, 0.2, 0.2), pop(t, T.f52));
    putW(bWinTag, [bP[0], bP[1] - 80, bP[2]], win(t, T.rehook + 0.5, T.b9 + 0.1, 0.2, 0.2), pop(t, T.rehook + 0.5)); }
  // weaker ahead or level: 51 in 100
  { const o = win(t, T.better8 - 0.2, T.b9 + 0.15, 0.25, 0.22); if (o > 0) { const n = Math.floor(seg(t, T.better8, T.half + 0.2) * 100.99); DD.forEach((e, i) => { const k = DORDER.indexOf(i); setCls(e, k < n ? (k < 51 ? 'g' : 'r') : ''); }); DV.style.opacity = seg(t, T.half, T.half + 0.25).toFixed(2); DS.style.opacity = seg(t, T.half + 0.2, T.half + 0.5).toFixed(2); }
    put(dotsEl, W / 2, 700, o, pop(t, T.better8 - 0.2)); }
  // eight thousand
  { const o = win(t, T.eight + 0.1, T.b11 + 0.05, 0.25, 0.22); if (o > 0) { const n = Math.round(8300 * eo(seg(t, T.carpet0, T.carpet1))); setTxt(LV.firstChild, n.toLocaleString('en-US')); }
    put(longEl, W / 2, 760, o, pop(t, T.eight + 0.1)); }
  // one race, one month
  { const o = win(t, T.b11 + 0.05, T.b12 - 0.1, 0.22, 0.25); HITR[0].style.opacity = (0.3 + 0.7 * seg(t, T.b11 + 0.05, T.b11 + 0.3)).toFixed(2); HITR[1].style.opacity = (0.3 + 0.7 * seg(t, T.one11b, T.one11b + 0.25)).toFixed(2); place(hitEl, W / 2, 1380, o, pop(t, T.b11 + 0.05)); }
  if (lcard) { lL2.style.opacity = seg(t, T.maybe1 + 0.9, T.maybe1 + 1.2).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`;
    if (lPt) { const q = eo(seg(t, T.point, T.point + 0.4)); lPt.style.height = (PT_H * q).toFixed(1) + 'px'; lPt.style.marginTop = (30 * q).toFixed(1) + 'px'; lPt.style.marginBottom = (-40 * q).toFixed(1) + 'px'; lPt.firstChild.style.opacity = seg(t, T.point + 0.12, T.point + 0.45).toFixed(3); }   // the pointer card: the amber foot opens under the check line
    put(lcard, W / 2, 880, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  updateCrowd(t); updateSprinters(t); updateTiles(t); updateCarpet(t);
  // flashes: the stand at the dip and at the replay; the photo-finish camera; the light along the line
  let fmax = 0; for (const f of FLS) { const u = (t - f.t0) / 0.22; const o = u < 0 || u > 1 ? 0 : (u < 0.2 ? u / 0.2 : 1 - (u - 0.2) / 0.8); f.sp.material.opacity = o; fmax = Math.max(fmax, o); }
  const pf = win(t, T.beat2 - 0.04, T.beat2 + 0.1, 0.02, 0.35), pfRep = Math.max(win(t, T.b4 + 0.2, T.b4 + 0.55, 0.18, 0.45), win(t, T.b11 + 0.1, T.b11 + 0.45, 0.18, 0.45));   // the replay glows in softly (no flash light: a hard flash reads as a cut)
  pfGlow.material.opacity = Math.max(pf, 0.6 * pfRep); flashL.intensity = 60 * Math.max(pf, t < T.beat2 + 1.2 ? 0.5 * fmax : 0);
  const ga = ghostAmt(t); GHOST_M.opacity = 0.85 * ga; GHOSTS.forEach(g => { g.visible = ga > 0.01; });
  lineM.opacity = Math.max(0.55 * pf, 0.28 * ga, 0.3 * pfRep);
  laneGlow[0].material.opacity = 0.22 * win(t, T.f53, T.rehook, 0.2, 0.3); laneGlow[1].material.opacity = Math.max(0.22 * win(t, T.f52, T.rehook, 0.2, 0.1), 0.5 * win(t, T.rehook, T.b10, 0.15, 0.4));
  // you: arms up at the dip, the phone at the turn and at the switch, calm at the end
  { const phone = Math.max(win(t, T.turn + 0.1, T.why, 0.2, 0.3), win(t, T.b9 + 0.2, T.b10 + 0.3, 0.2, 0.3)), up = win(t, -1, T.never, 0.01, 0.3);
    youG.position.y = tierY(0) + Math.abs(Math.sin(t * 7 + 1.3)) * 0.22 * win(t, T.beat2 - 0.2, T.beat2 + 1.2, 0.1, 0.4); youArms.visible = up > 0.5;
    phoneGlow.material.opacity = 0.8 * phone; }
  youRing.scale.setScalar(1.2 + 0.08 * Math.sin(t * 5)); YOU_MAT.emissiveIntensity = 0.16 + 0.5 * night; youLight.intensity = 10 + 20 * night;
  scrGlow.material.opacity = 0.14 + 0.35 * night; towerGlow.forEach(g => { g.material.opacity = 0.25 + 0.6 * night; });
  drawScreen(t); drawClock(t);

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
  const boxes = [[-66, 66, tierZ(NTIER - 1) - 1, TIER0 + 0.8, 0, tierY(NTIER - 1) + 0.6, 'stand'], [SCRX - SCRW / 2 - 0.6, SCRX + SCRW / 2 + 0.6, SCRZ - 1, SCRZ + 0.4, 0, SCRY + SCRH / 2 + 0.6, 'screen'], [PFX - 0.5, PFX + 0.5, PFZ - 0.5, PFZ + 1.0, 0, 5.9, 'photo-finish post'], [CLX - 1.1, CLX + 1.1, CLZ - 0.3, CLZ + 0.3, 0, 1.8, 'clock'], [-140, 140, 64, 84, 0, 5.2, 'far stand']];
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) {
      if (!(c.x > x0 - 0.7 && c.x < x1 + 0.7 && c.z > z0 - 0.7 && c.z < z1 + 0.7 && c.y > y0 - 0.7 && c.y < y1 + 0.7)) continue;
      if (nm === 'stand') { const k = Math.floor((TIER0 + 0.5 - c.z) / TD); if (c.z < TIER0 + 0.8 && c.y < tierY(Math.max(0, Math.min(NTIER - 1, k))) + 0.7) { hit = nm; break; } continue; }
      hit = nm; break;
    }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', scr: SCR_PH.slice(1).map(p => [r3(p[0]), p[1]]), flashes: FLS.map(f => r3(f.t0)).sort((a, b) => a - b),
  tiles: [0, 1].map(s => [...Array(NT).keys()].map(i => [r3(tileT(i)), SEQ[s][i]])), crossings: SPR.map(p => r3(T.beat2 + p.gap)), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 200px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '800 58px JBM', '800 22px Inter', '700 19px Inter', '800 96px JBM', '800 64px Figtree', '800 40px Figtree', '800 44px JBM', '700 44px Inter', '800 44px Figtree', '800 50px Figtree', '800 130px JBM', '600 34px Inter', '800 46px Figtree', '800 110px JBM', '700 40px Inter', '700 38px Inter', '800 52px Figtree', '800 190px Figtree', '800 190px JBM', '700 50px Inter', '800 38px Figtree', '800 80px JBM', '800 60px JBM', '800 70px JBM', '800 34px Figtree', '800 26px Figtree', '600 22px Inter', '700 34px Figtree', '800 58px Figtree', '800 88px JBM', '700 46px Inter', '800 96px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
