// Not the Ball (episode 99, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a football ground on a sunny afternoon, frozen like a Spot the Ball photo. In the goalmouth seven players
// hang in mid-air around a ball that has been painted out (a faint ghost ball in a dashed ring); a full stand behind the goal, a big screen.
// Frame 0: entrants' crosses rain onto the grass, most of them round the ghost ball; you (amber) walk in with a big red cross held high and
// plant it on the ball. Beat 2 (1.5 s): a giant pin drops from the sky somewhere else and wins. The turn: the screen flips to a price chart,
// the ball turns into a gold coin (worth), the pin's flag into the price; you call it WRONG. 'Here's why': down to the goalmouth; where the
// ball was, the winning spot; two former players in blazers walk in and stick the pin in again. Rehook: years tick on the screen (2004 ...
// 2014, jackpot winners 0) while crosses rain everywhere and none lands on the pin. You needed their pin, not the ball. Then the ground
// changes meaning: the ball is the coin's worth, the pin its price; the lab chart (worth told to everyone, price 2-3 times it, then the crash);
// the players turn to each other: everyone's guess about everyone else's. Golden light: the pin wins, the ball doesn't; worth doesn't pick the
// price. At sunset the judges walk off and you stand alone on the ball, your cross under your feet, the pin far away.
import * as THREE from 'three';
import { SKIN, rng, GB, person, runner, armsUp, crowdGeos, footballGeo, goalFrame, MAT, GOLD, BIGCOIN } from './kit.js';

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
const R = rng(20261299);
const OPEN = Object.assign({ words: 'command', text: 'word', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
// text: word -> one giant word (WORD in script.py) holds the top band from frame 0 until the first sentence ends (T.wordOut), then lifts away;
// SH eases from 160 to 0 with it, so the captions and top labels slide back up (episode 85).
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, WRD = OPEN.text === 'word' ? (TIM.word || null) : null;
const SH0 = (BAN || BRD || WRD) ? 160 : 0; let SH = SH0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  dont: wt(1, "Don't") - 0.08, cross1: wt(1, 'cross') - 0.08, where1: wt(1, 'where') - 0.08, ball1: wt(1, 'ball') - 0.08, is1: wt(1, 'is.') - 0.08,
  turn: S(2) - 0.05, trading2: wt(2, 'trading,') - 0.08, call2: wt(2, 'call') - 0.08, price2: wt(2, 'price') - 0.08, wrong2: wt(2, 'wrong.') - 0.08,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, spot4: wt(4, 'Spot') - 0.08, winning4: wt(4, 'winning') - 0.08, isnt4: wt(4, "isn't") - 0.08, ball4: wt(4, 'ball', 1) - 0.08, was4: wt(4, 'was.') - 0.08,
  b5: S(5) - 0.05, players5: wt(5, 'players') - 0.08, stick5: wt(5, 'stick') - 0.08, pin5: wt(5, 'pin.') - 0.08,
  rehook: S(6) - 0.05, ten6: wt(6, 'ten') - 0.08, years6: wt(6, 'years,') - 0.08, nobody6: wt(6, 'nobody') - 0.08, jackpot6: wt(6, 'jackpot.') - 0.08,
  b7: S(7) - 0.05, ball7: wt(7, 'ball.') - 0.08, needed7: wt(7, 'needed') - 0.08, guess7: wt(7, 'guess') - 0.08, pin7: wt(7, 'pin.') - 0.08,
  b8: S(8) - 0.05, coin8: wt(8, "coin's") - 0.08, price8: wt(8, 'price') - 0.08, way8: wt(8, 'way.') - 0.08,
  b9: S(9) - 0.05, lab9: wt(9, 'lab') - 0.08, every9: wt(9, 'every') - 0.08, knew9: wt(9, 'knew') - 0.08, worth9: wt(9, 'worth.') - 0.08,
  b10: S(10) - 0.05, still10: wt(10, 'still') - 0.08, two10: wt(10, 'two') - 0.08, three10: wt(10, 'three') - 0.08, that10: wt(10, 'that.') - 0.08,
  b11: S(11) - 0.05, guess11: wt(11, 'guess', 0) - 0.08, everyone11: wt(11, 'everyone') - 0.08, guess11b: wt(11, 'guess', 1) - 0.08,
  b12: S(12) - 0.05, ball12: wt(12, 'ball') - 0.08, winner12: wt(12, 'winner.') - 0.08, worth12: wt(12, 'Worth') - 0.08, price12: wt(12, 'price.') - 0.08,
  maybe1: wt(13, 'Maybe', 0) - 0.1, right13: wt(13, 'right') - 0.08, coin13: wt(13, 'coin.') - 0.08, maybe2: wt(13, 'Maybe', 1) - 0.1, looking13: wt(13, 'looking') - 0.08,
  ball13: wt(13, 'ball,') - 0.08, pin13: wt(13, 'pin.') - 0.08,
  end: E(13),
};
T.plant = T.cross1 + 0.15;                                            // your cross comes down onto the ghost ball
T.beat2 = 1.5;                                                        // a giant pin drops from the sky somewhere else and wins
T.use = T.end + 0.3;
T.wordOut = E(1) + 0.1;                                               // text: word -> the giant word lifts away when the first sentence ends
T.leave = T.maybe1 - 0.2;                                             // the judges walk off
T.repin = T.stick5 + 0.05;                                            // a judge pulls the pin out and sticks it in again
const shAt = t => WRD ? SH0 * (1 - eio(seg(t, T.wordOut, T.wordOut + 0.45))) : SH0;
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 110, 560);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.3, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 30, 52, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.6, 0, 0.1, 36, 30, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.7, 0xA98AC0, 0x8A5A44, 1.35, 0.1, 0.5, 40, 13, 0xFFB060, 50),
};
// one afternoon at the ground: bright through the game and the market, golden on the hit, sunset on the last line
const SKY = [[0, 'DAY'], [T.b12 - 0.6, 'DAY'], [T.b12 + 0.6, 'GOLDEN'], [T.maybe1 - 0.2, 'GOLDEN'], [T.maybe1 + 0.9, 'SUNSET'], [DUR + 1, 'SUNSET']];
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
const starG = new THREE.BufferGeometry(); { const a = []; for (let i = 0; i < 700; i++) { const u = R(), th = R() * Math.PI * 2, y = 0.04 + 0.96 * u, r = Math.sqrt(1 - y * y); a.push(r * Math.cos(th) * 1700, y * 1700, r * Math.sin(th) * 1700); } starG.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); }
const starM = new THREE.PointsMaterial({ color: 0xffffff, size: 2.6, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false, toneMapped: false });
const stars = new THREE.Points(starG, starM); scene.add(stars);
function radial(inner, outer) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
const orbM = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false, depthWrite: false });
const orb = new THREE.Mesh(new THREE.CircleGeometry(1, 28), orbM); scene.add(orb);
const haloM = new THREE.MeshBasicMaterial({ map: radial('rgba(255,255,255,0.55)', 'rgba(255,255,255,0)'), transparent: true, fog: false, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending });
const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), haloM); scene.add(halo);
const GLOWTX = radial('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)');
const glowSprite = (s, col = 0xFFE0A0) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWTX, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); sp.scale.setScalar(s); scene.add(sp); return sp; };
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return { cv, g: cv.getContext('2d'), tx }; }

// ───────────────────────── the ground: the camera looks toward -z at the goal; the goal line at z = GZ, the pitch towards +z
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x5E9E48 })); floor.receiveShadow = true; scene.add(floor);
const world = new GB();
const GZ = -14, LINEC = 0xF4F2EA;
for (let k = -14; k < 14; k++) world.box(60, 0.012, 4.6, k % 2 ? 0x69AC51 : 0x5A9C45, 0, 0.006, GZ + 2.3 + k * 4.6);      // mowing stripes across the pitch
const ln = (w, d, x, z) => world.box(w, 0.03, d, LINEC, x, 0.03, z);
ln(70, 0.14, 0, GZ);                                                                                // the goal line
ln(0.14, 16.5, -20.16, GZ + 8.25); ln(0.14, 16.5, 20.16, GZ + 8.25); ln(40.32, 0.14, 0, GZ + 16.5);   // the penalty area
ln(0.14, 5.5, -9.16, GZ + 2.75); ln(0.14, 5.5, 9.16, GZ + 2.75); ln(18.32, 0.14, 0, GZ + 5.5);        // the six-yard box
world.cyl(0.16, 0.16, 0.012, 10, LINEC, 0, 0.032, GZ + 11);                                          // the penalty spot
{ const pts = 24; for (let i = 0; i < pts; i++) { const a0 = -0.93 + 1.86 * i / pts, a1 = -0.93 + 1.86 * (i + 1) / pts, am = (a0 + a1) / 2;     // the arc outside the box
    const x = Math.sin(am) * 9.15, z = GZ + 11 + Math.cos(am) * 9.15; if (z < GZ + 16.6) continue; world.box(9.15 * (a1 - a0) + 0.02, 0.03, 0.14, LINEC, x, 0.03, z, 0, -am, 0); } }
// advertising boards behind the goal line, both sides of the goal
{ const bc = [0x2F6FB8, 0xF2F0EA, 0xC8423A, 0xF2F0EA, 0x2FA39A, 0xF2F0EA]; for (let i = -9; i < 9; i++) { const x = i * 4.4 + 2.2; world.box(4.3, 0.9, 0.16, bc[(i + 18) % 6], x, 0.45, GZ - 3.2); } }
// the stand behind the goal: tiers rising away from the pitch (towards -z), a roof, a front wall
const TIER0 = GZ - 4.6, NTIER = 18, TD = 1.0, TH = 0.55, TY0 = 1.3, SX = 44;
const tierY = k => TY0 + TH * k, tierZ = k => TIER0 - TD * k;
for (let k = 0; k < NTIER; k++) world.box(2 * SX, tierY(k), TD, k % 2 ? 0xB8B2A4 : 0xC4BEB0, 0, tierY(k) / 2, tierZ(k));
for (let k = 0; k < NTIER; k++) world.box(2 * SX, 0.44, 0.14, 0xB3302B, 0, tierY(k) + 0.22, tierZ(k) - 0.36);                     // red seat backs
world.box(2 * SX, TY0 + 0.3, 0.3, 0xD6D0C2, 0, (TY0 + 0.3) / 2, TIER0 + 0.6);                                                     // the front wall
for (const x of [-22, 22]) for (let k = 0; k < NTIER; k++) world.box(1.1, tierY(k) + 0.04, TD, 0x9E988A, x, (tierY(k) + 0.04) / 2, tierZ(k));   // two aisles
const ROOFY = 16.5;
world.box(2 * SX + 2, 0.5, 12, 0xE9E6DE, 0, ROOFY, tierZ(NTIER - 1) + 4.0);
world.box(2 * SX + 2, 0.9, 0.5, 0xD3CFC4, 0, ROOFY - 0.6, tierZ(NTIER - 1) + 9.8);
for (let x = -40; x <= 40; x += 20) world.box(0.6, ROOFY, 0.6, 0xBDB8AC, x, ROOFY / 2, tierZ(NTIER - 1) - 0.6);
// low stands down both sides (seen at the edges of the frame)
for (const s of [-1, 1]) for (let k = 0; k < 9; k++) world.box(1, 1 + 0.55 * k, 46, k % 2 ? 0xB8B2A4 : 0xC4BEB0, s * (31 + k), (1 + 0.55 * k) / 2, GZ + 14);
scene.add(world.mesh());
// the goal (its mouth faces +z), a net
const goal = goalFrame(7.32, 2.44, 1.9); goal.rotation.y = -Math.PI / 2; goal.position.set(0, 0, GZ); goal.castShadow = true; scene.add(goal);
{ const netM = new THREE.MeshBasicMaterial({ color: 0xF2F4F6, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(7.32, 2.3), netM); back.position.set(0, 1.15, GZ - 1.9); scene.add(back);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(7.32, 1.9), netM); top.rotation.x = -Math.PI / 2; top.position.set(0, 2.42, GZ - 0.95); scene.add(top);
  for (const s of [-1, 1]) { const sd = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.4), netM); sd.rotation.y = Math.PI / 2; sd.position.set(s * 3.66, 1.2, GZ - 0.95); scene.add(sd); } }
// floodlight towers at the corners of the stand
const FLOOD = [];
{ const tw = new GB(); for (const x of [-38, 38]) { tw.box(1.0, 30, 1.0, 0xA8ADB6, x, 15, tierZ(NTIER - 1) - 3); tw.box(7, 3.4, 0.8, 0x6E747E, x, 31, tierZ(NTIER - 1) - 2.6); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) tw.box(1.3, 1.2, 0.2, 0xFFF6D8, x - 2.4 + i * 1.6, 30.2 + j * 1.6, tierZ(NTIER - 1) - 2.1); const g = glowSprite(24, 0xFFF0C8); g.position.set(x, 31, tierZ(NTIER - 1) - 1); FLOOD.push(g); } scene.add(tw.mesh()); }

// the big screen on the roof of the stand, left of the goal (a canvas)
const SCRX = -10.5, SCRW = 7.6, SCRH = 4.1, SCRY = ROOFY + 4.0, SCRZ = tierZ(NTIER - 1) + 6.5;
{ const fr = new GB(); fr.box(SCRW + 0.7, SCRH + 0.7, 0.6, 0x23262E, SCRX, SCRY, SCRZ - 0.35); for (const s of [-1, 1]) fr.box(0.3, SCRY - SCRH / 2 - ROOFY + 0.2, 0.3, 0x4A4E58, SCRX + s * SCRW / 3, (ROOFY + SCRY - SCRH / 2) / 2, SCRZ - 0.4); scene.add(fr.mesh()); }
const SCR = canvasTex(1024, 552);
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCRW, SCRH), new THREE.MeshBasicMaterial({ map: SCR.tx, toneMapped: false, fog: false })); screen.position.set(SCRX, SCRY, SCRZ + 0.02); scene.add(screen);
const PRICE = [0.22, 0.25, 0.23, 0.3, 0.34, 0.31, 0.38, 0.43, 0.4, 0.48, 0.55, 0.51, 0.6, 0.66, 0.62, 0.7, 0.62, 0.55, 0.6, 0.52];
let scrKey = '';
function drawScreen(mode, u, year) {
  const key = mode + (u * 30 | 0) + '|' + year; if (key === scrKey) return; scrKey = key;
  const g = SCR.g, Wc = 1024, Hc = 552; g.fillStyle = '#10141F'; g.fillRect(0, 0, Wc, Hc);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (mode === 'title') {
    g.fillStyle = '#FFD27A'; g.font = '700 40px Inter'; g.fillText('THIS WEEK\u2019S PHOTO', Wc / 2, 92);
    g.fillStyle = '#FFFFFF'; g.font = '800 120px Figtree'; g.fillText('SPOT THE BALL', Wc / 2, 236);
    g.fillStyle = 'rgba(255,255,255,0.8)'; g.font = '700 50px Figtree'; g.fillText('mark the ball \u00b7 jackpot \u00a3250,000', Wc / 2, 372);
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 8; g.setLineDash([18, 14]); g.beginPath(); g.arc(Wc / 2, 470, 40, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#FFFFFF'; g.font = '800 52px Figtree'; g.fillText('?', Wc / 2, 472);
  } else if (mode === 'jack') {
    g.fillStyle = '#FFD27A'; g.font = '700 42px Inter'; g.fillText('JACKPOT WINNERS', Wc / 2, 86);
    g.fillStyle = '#FFFFFF'; g.font = '800 150px JBM'; g.fillText(String(year), Wc / 2, 250);
    g.fillStyle = '#FF5A4E'; g.font = '800 170px JBM'; g.fillText('0', Wc / 2, 440);
  } else {
    const n = PRICE.length, x0 = 70, x1 = Wc - 60, yb = Hc - 60, yt = 80, px = i => x0 + i * (x1 - x0) / (n - 1), py = v => yb - v * (yb - yt);
    g.strokeStyle = 'rgba(255,255,255,0.07)'; g.lineWidth = 2; for (let x = 64; x < Wc; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, Hc); g.stroke(); } for (let y = 64; y < Hc; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(Wc, y); g.stroke(); }
    const shown = Math.max(1, Math.round(u * n));
    for (let i = 0; i < shown; i++) { const v = PRICE[i], o = i ? PRICE[i - 1] : v - 0.03, up = v >= o, top = py(Math.max(o, v)), bot = py(Math.min(o, v)); g.fillStyle = up ? '#3BE08E' : '#FF5A4E';
      g.fillRect(px(i) - 14, top, 28, Math.max(6, bot - top)); g.fillRect(px(i) - 2, top - 14, 4, bot - top + 28); }
    g.fillStyle = 'rgba(255,255,255,0.85)'; g.font = '700 38px Inter'; g.textAlign = 'left'; g.fillText('PRICE', 40, 50);
  }
  SCR.tx.needsUpdate = true;
}

// ───────────────────────── the crowd in the stand behind the goal (instanced)
const CG = crowdGeos();
const SEATS = [];
{ const cr = rng(9901); for (let k = 0; k < NTIER; k++) for (let i = 0; i <= 92; i++) {
    const x = -42 + 0.92 * i;
    if (Math.abs(Math.abs(x) - 22) < 0.8) continue;                                       // the aisles
    if (cr() < 0.07) continue;
    SEATS.push({ x: x + (cr() - 0.5) * 0.12, y: tierY(k), z: tierZ(k) + 0.1, ph: cr() * 6.28,
      top: [0xC8302C, 0xC8302C, 0xF6EFE2, 0xC8302C, 0xE8E2D0, 0x2F6FB8, 0x23262E, 0xC8302C, 0xF7D24A][Math.floor(cr() * 9)],
      skin: SKIN[Math.floor(cr() * SKIN.length)], hair: [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6][Math.floor(cr() * 5)], s: 0.86 + cr() * 0.12 }); } }
const NC = SEATS.length;
const crowdB = new THREE.InstancedMesh(CG.body, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
const crowdH = new THREE.InstancedMesh(CG.head, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
const crowdR = new THREE.InstancedMesh(CG.hair, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
{ const c = new THREE.Color(); SEATS.forEach((p, i) => { crowdB.setColorAt(i, c.set(p.top)); crowdH.setColorAt(i, c.set(p.skin)); crowdR.setColorAt(i, c.set(p.hair)); }); }
for (const m of [crowdB, crowdH, crowdR]) { m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false; scene.add(m); }
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _p4 = new THREE.Vector3(), _s4 = new THREE.Vector3(), _e4 = new THREE.Euler();
function updateCrowd(t) {
  const roar = Math.max(win(t, -1, T.turn, 0.01, 0.6), win(t, T.rehook, T.b7 + 0.3, 0.3, 0.5) * 0.7, win(t, T.b12, DUR + 1, 0.6, 0.1) * 0.4);
  for (let i = 0; i < NC; i++) {
    const p = SEATS[i], up = Math.max(0, Math.sin(t * 5.8 + p.ph)) * (0.04 + 0.16 * roar);
    _p4.set(p.x, p.y + up, p.z); _s4.set(p.s, p.s * (1 + up * 0.4), p.s); _m4.compose(_p4, _q4, _s4); crowdB.setMatrixAt(i, _m4);
    const hy = p.y + up + 1.43 * p.s * (1 + up * 0.4);
    _p4.set(p.x, hy, p.z); _s4.set(p.s, p.s, p.s); _m4.compose(_p4, _q4, _s4); crowdH.setMatrixAt(i, _m4); crowdR.setMatrixAt(i, _m4);
  }
  crowdB.instanceMatrix.needsUpdate = true; crowdH.instanceMatrix.needsUpdate = true; crowdR.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── the photo: the painted-out ball, the frozen players, the pin
const BALLP = [1.5, -6.9], PINP = [-2.1, -8.9];
const ghostM = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.5, depthWrite: false });
const ghost = new THREE.Mesh(footballGeo(0.22), ghostM); ghost.position.set(BALLP[0], 0.23, BALLP[1]); ghost.renderOrder = 3; scene.add(ghost);
const ghostGlow = glowSprite(2.4, 0xFFFFFF);
// the dashed ring round the painted-out ball
const ringM = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.9, toneMapped: false });
const ring = (() => { const b = new GB(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; b.box(0.16, 0.02, 0.05, 0xFFFFFF, Math.cos(a) * 0.62, 0.045, Math.sin(a) * 0.62, 0, -a + Math.PI / 2, 0); } const m = new THREE.Mesh(b.geo(), ringM); m.position.set(BALLP[0], 0, BALLP[1]); scene.add(m); return m; })();
// the coin (the turn, S8-S12): the ball turns into a gold coin standing on its edge
const BIG = new THREE.Mesh(BIGCOIN(0.5, 0.13), GOLD); BIG.castShadow = true; scene.add(BIG); BIG.rotation.order = 'YXZ';
const bigMark = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.2, 6), new THREE.MeshLambertMaterial({ color: 0xFFE38A, emissive: 0xC08A10, emissiveIntensity: 0.4 })); BIG.add(bigMark);
const coinGlow = glowSprite(2.2, 0xFFD060);
// the pin: a silver shaft, a red head, pushed into the grass
const pinG = new THREE.Group(); scene.add(pinG);
{ const b = new GB(); b.cyl(0.045, 0.02, 1.7, 8, 0xD8DCE2, 0, 0.85, 0); b.cyl(0.11, 0.11, 0.08, 10, 0xB8BEC8, 0, 1.72, 0); b.ball(0.34, 1, 0xE5392E, 0, 2.02, 0); b.ball(0.12, 0, 0xFF9A8E, 0.12, 2.16, 0.14); const m = b.mesh(); m.castShadow = true; pinG.add(m); }
const pinGlow = glowSprite(2.6, 0xFFD060);
const pinRing = new THREE.Mesh(new THREE.RingGeometry(0.86, 1.0, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xFFC84A, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); pinRing.position.set(PINP[0], 0.06, PINP[1]); scene.add(pinRing);
const dust = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.5, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF4EEDC, transparent: true, opacity: 0, depthWrite: false })); scene.add(dust);
const faceTo = (x, z, tx, tz) => Math.atan2(-(tz - z), tx - x);          // models face +x
// seven players frozen in mid-air round the ball (a photo): red and white shirts, a keeper diving
const KITS = { r: { shirt: 0xC8302C, shorts: 0xF4F1EA, sleeve: 0xC8302C }, w: { shirt: 0xF4F1EA, shorts: 0x23315E, sleeve: 0x23315E }, k: { shirt: 0x3FB86A, shorts: 0x1C1C22, sleeve: 0x3FB86A } };
const PLAYERS = [
  { kit: 'r', x: 0.2, z: -7.9, y: 0.62, look: [1.1, -7.2], amp: 0.5, armUp: 1, lean: 0.15 },
  { kit: 'w', x: -0.8, z: -6.6, y: 0.45, look: [0.9, -7.4], amp: 0.7, armUp: 0.6, lean: -0.1 },
  { kit: 'r', x: 3.9, z: -8.6, y: 0.1, look: [1.6, -7.0], amp: 0.9, armUp: 0, lean: 0.45 },
  { kit: 'w', x: 3.7, z: -5.5, y: 0.0, look: [1.4, -6.8], amp: 0.8, armUp: 0.3, lean: 0.3 },
  { kit: 'w', x: -4.6, z: -5.9, y: 0.35, look: [-1.0, -7.6], amp: 0.6, armUp: 1, lean: 0.1 },
  { kit: 'r', x: -0.5, z: -10.6, y: 0.55, look: [0.4, -8.0], amp: 0.5, armUp: 1, lean: 0.2 },
  { kit: 'k', x: 0.9, z: -12.4, y: 1.05, look: [1.9, -8.0], amp: 0.4, armUp: 1, lean: 1.05, keeper: 1 },
];
PLAYERS.forEach((p, i) => {
  const k = KITS[p.kit], g = runner({ shirt: k.shirt, shorts: k.shorts, sleeve: k.sleeve, skin: SKIN[(i * 2 + 1) % 5], hair: [0x2A1E16, 0x1C1C22, 0x4A3222, 0x6B4A2E][i % 4] });
  g.userData.pose(1.2 + i * 0.7, p.amp, 0); g.userData.arms.forEach((a, j) => { a.rotation.z = -lerp(0.4, 2.8, p.armUp) * (j ? 1 : 0.85); });
  p.face0 = faceTo(p.x, p.z, p.look[0], p.look[1]); p.g = g; scene.add(g);
});
// the stray figures who walk across the photo later (S11: everyone's guess): they are the frozen players, turning to each other
// ───────────────────────── crosses: everyone's guesses land flat on the grass
const crossG = (() => { const b = new GB(); b.box(0.46, 0.02, 0.07, 0xFFFFFF, 0, 0.02, 0, 0, Math.PI / 4, 0); b.box(0.46, 0.02, 0.07, 0xFFFFFF, 0, 0.02, 0, 0, -Math.PI / 4, 0); return b.geo(); })();
const CROSSES = [];
{ const r = rng(9902);
  const gauss = () => { let u = 0; for (let k = 0; k < 4; k++) u += r(); return (u - 2) * 1.2; };
  // frame 0 to the turn: most entrants mark the ball itself (a tight cluster round it), a few wander
  for (let i = 0; i < 56; i++) { const near = i < 42, x = BALLP[0] + gauss() * (near ? 0.75 : 2.6), z = BALLP[1] + gauss() * (near ? 0.6 : 2.0);
    CROSSES.push({ x, z, t: -0.9 + i * 0.075 + r() * 0.06, rot: r() * 1.4, col: [0x1C1C22, 0x1C1C22, 0x2F6FB8, 0xC8302C][i % 4] }); }
  // the rehook: ten years of crosses everywhere, none on the pin
  for (let i = 0; i < 120; i++) { let x, z; do { x = -0.3 + gauss() * 3.2; z = -7.8 + gauss() * 2.3; } while (Math.hypot(x - PINP[0], z - PINP[1]) < 1.0 || z < GZ + 0.6);
    CROSSES.push({ x, z, t: T.rehook + 0.1 + i * 0.022 + r() * 0.04, rot: r() * 1.4, col: [0x1C1C22, 0x2F6FB8, 0x1C1C22, 0xC8302C, 0x6E3FA0][i % 5] }); }
}
const crossI = new THREE.InstancedMesh(crossG, new THREE.MeshLambertMaterial({ color: 0xFFFFFF }), CROSSES.length);
{ const c = new THREE.Color(); CROSSES.forEach((p, i) => crossI.setColorAt(i, c.set(p.col))); }
crossI.frustumCulled = false; crossI.castShadow = false; crossI.receiveShadow = true; scene.add(crossI);
function updateCrosses(t) {
  const fade = 1 - seg(t, T.leave, T.leave + 1.2);
  CROSSES.forEach((p, i) => { const u = seg(t, p.t - 0.55, p.t); let y = lerp(9 + 3 * hash(i * 1.7), 0, u * u), s = u > 0 ? fade : 0;
    if (t > p.t) y = 0.05 * Math.max(0, Math.sin((t - p.t) * 14)) * Math.exp(-(t - p.t) * 6);
    _p4.set(p.x, y, p.z); _e4.set(0, p.rot + (1 - u) * 3, 0); _q4.setFromEuler(_e4); _s4.set(s, s, s); _m4.compose(_p4, _q4, _s4); crossI.setMatrixAt(i, _m4); });
  crossI.instanceMatrix.needsUpdate = true; _q4.identity();
}

// ───────────────────────── you (amber) with a big red cross on a stick; the two judges in blazers
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const youG = new THREE.Group(); scene.add(youG);
{ const p = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5, s: 1.0 }); p.material = YOU_MAT; youG.add(p); }
const youArm = new THREE.Group(); youArm.position.set(0.04, 1.12, 0.27); youG.add(youArm);
{ const b = new GB(); b.cyl(0.06, 0.07, 0.62, 6, 0xF7A600, 0, 0.31, 0); b.ball(0.09, 0, SKIN[3], 0, 0.64, 0); const m = b.mesh(); m.material = YOU_MAT; youArm.add(m); }
const youArms = armsUp(0xF7A600, SKIN[3]); youArms.material = YOU_MAT; youG.add(youArms);
const BIGX_M = new THREE.MeshLambertMaterial({ color: 0xE5392E, emissive: 0x801010, emissiveIntensity: 0.25 });
const bigX = (() => { const g = new THREE.Group(); g.rotation.order = 'YXZ'; const b = new GB(); b.box(1.0, 0.05, 0.16, 0xFFFFFF, 0, 0, 0, 0, Math.PI / 4, 0); b.box(1.0, 0.05, 0.16, 0xFFFFFF, 0, 0, 0, 0, -Math.PI / 4, 0); const m = new THREE.Mesh(b.geo(), BIGX_M); m.castShadow = true; g.add(m); scene.add(g); return g; })();
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.78, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 14, 1.3); scene.add(youLight);
// where you stand: walking in (frame 0), at the ball after planting your cross; S7 you step towards the pin and back; you end on the ball
const YOU0 = [2.9, -4.1], YOU1 = [BALLP[0] + 0.9, BALLP[1] - 0.7];
function youPos(t) {
  let x = lerp(YOU0[0], YOU1[0], eio(seg(t, -0.6, T.plant - 0.05))), z = lerp(YOU0[1], YOU1[1], eio(seg(t, -0.6, T.plant - 0.05))), walking = t < T.plant - 0.1;
  const toPin = eio(seg(t, T.needed7 - 0.2, T.needed7 + 0.8)) * (1 - eio(seg(t, T.b12 - 0.3, T.b12 + 0.7)));
  x = lerp(x, PINP[0] + 1.25, toPin * 0.55); z = lerp(z, PINP[1] + 1.9, toPin * 0.55); if (toPin > 0.02 && toPin < 0.98) walking = true;
  const face = t < T.plant ? faceTo(x, z, BALLP[0], BALLP[1]) : t < T.b7 ? faceTo(x, z, lerp(BALLP[0], PINP[0], seg(t, T.beat2 + 0.1, T.beat2 + 0.5)), lerp(BALLP[1], PINP[1], seg(t, T.beat2 + 0.1, T.beat2 + 0.5))) : faceTo(x, z, PINP[0], PINP[1]);
  return [x, z, walking, face];
}
const youTg = (dx = 0, dy = 0, dz = 0) => () => { const p = youPos(camT); return [p[0] + dx, dy, p[1] + dz]; };
// your arm: raised with the cross while you walk in, down in front once it is planted; pointing at the price on 'call a price wrong'
function armZ(t) {
  let a = t < T.plant - 0.25 ? -0.35 + 0.05 * Math.sin(t * 6) : t < T.plant ? lerp(-0.35, -1.9, eio(seg(t, T.plant - 0.25, T.plant))) : lerp(-1.9, -2.55, seg(t, T.plant, T.plant + 0.4));
  if (t > T.call2 - 0.2 && t < T.why + 0.2) a = lerp(-2.55, -1.2, eio(win(t, T.call2 - 0.2, T.why, 0.25, 0.3)));
  return a;
}
// the cross in your hand: the hand's point from the arm angle, turned into the world by where you stand and face
function heldX(t) {
  const p = youPos(t), a = armZ(t), hx = 0.04 - 0.64 * Math.sin(a), hy = 1.12 + 0.64 * Math.cos(a) + 0.45, hz = 0.27, th = p[3], bob = p[2] ? Math.abs(Math.sin(t * 8.5)) * 0.07 : 0;
  return [p[0] + hx * Math.cos(th) + hz * Math.sin(th), hy + bob, p[1] - hx * Math.sin(th) + hz * Math.cos(th), th];
}
// the judges: two former players in blazers; they walk in during S4 and stand by the pin; one pulls it out and sticks it in again (S5)
const JUDGES = [{ x0: -11, z0: -4.6, x1: PINP[0] - 1.25, z1: PINP[1] + 0.15, o: { robe: 0x1F2A4A, skin: SKIN[4], short: 0xBFC3C8, shirt: 0xF6F0E4, tie: 0xC8302C } },
  { x0: -12.5, z0: -6.0, x1: PINP[0] - 0.5, z1: PINP[1] - 1.0, o: { robe: 0x2B2F3A, skin: SKIN[2], short: 0xD8DADC, shirt: 0xF6F0E4, tie: 0x2F6FB8 } }];
JUDGES.forEach((j, i) => { const g = new THREE.Group(), p = person(j.o); g.add(p); scene.add(g); j.g = g;
  const arm = new THREE.Group(); arm.position.set(0.04, 1.12, 0.27); g.add(arm); const b = new GB(); b.cyl(0.06, 0.07, 0.62, 6, j.o.robe, 0, 0.31, 0); b.ball(0.09, 0, j.o.skin, 0, 0.64, 0); arm.add(b.mesh()); arm.rotation.z = -2.6; j.arm = arm; });
function judgePos(j, i, t) {
  const u = eio(seg(t, T.b4 + 0.9 + 0.25 * i, T.b5 + 0.2 + 0.25 * i)); let x = lerp(j.x0, j.x1, u), z = lerp(j.z0, j.z1, u), walking = u > 0.02 && u < 0.98;
  let face = walking ? faceTo(j.x0, j.z0, j.x1, j.z1) : faceTo(x, z, PINP[0], PINP[1]);
  const tl = t - (T.leave + 0.25 * i); if (tl > 0) { const d = Math.min(tl * 1.35, 16); x -= d * 0.9; z += d * 0.35; walking = d < 16; face = faceTo(0, 0, -0.9, 0.35); }
  return [x, z, walking, face];
}
let camT = 0;

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame the target sits)
const MID = [(BALLP[0] + PINP[0]) / 2, (BALLP[1] + PINP[1]) / 2];
const CAM = [
  { t: 0, tg: [0.5, 0.7, -7.3], d: 20.5, az: 14, el: 30, dn: 0.8 },                                         // frame 0: the frozen goalmouth, the crosses raining, you walking in
  { t: T.plant - 0.1, tg: [0.8, 0.7, -7.1], d: 18.8, az: 12, el: 30, dn: 0.8 },                              // pushing in as your cross comes down
  { t: T.beat2 + 0.45, tg: [-0.3, 0.8, -7.8], d: 19.2, az: 8, el: 30, dn: 0.8, mv: 1 },                      // the pin drops elsewhere
  { t: T.turn - 0.1, tg: [-0.5, 0.9, -8.0], d: 19.8, az: 6, el: 29, dn: 0.8 },
  { t: T.trading2 + 0.55, tg: [SCRX + 0.4, SCRY - 0.6, SCRZ], d: 31, az: 10, el: 6, dn: -3.0, mv: 1 },       // the turn: up to the screen (a price chart)
  { t: T.call2 - 0.2, tg: [SCRX + 0.4, SCRY - 0.6, SCRZ], d: 32, az: 9, el: 6, dn: -3.0 },
  { t: T.wrong2 + 0.1, tg: [0.8, 1.1, -7.9], d: 16.5, az: 4, el: 24, dn: 1.0, mv: 1 },                       // the coin and the price; you call it wrong
  { t: T.why - 0.05, tg: [0.3, 1.1, -7.8], d: 16.0, az: 6, el: 25, dn: 1.0 },
  { t: T.why + 0.7, tg: [0.1, 0.6, -7.7], d: 16.0, az: 3, el: 38, dn: 0.5, mv: 1 },                    // 'here's why': down over the goalmouth
  { t: T.ball4 + 0.3, tg: [0.1, 0.6, -7.6], d: 15.5, az: 7, el: 38, dn: 0.5, mv: 1 },
  { t: T.was4 + 0.35, tg: [0.0, 0.6, -7.6], d: 15.3, az: 6, el: 37, dn: 0.5 },      // where the ball was / the winning spot
  { t: T.b5 + 0.75, tg: [PINP[0] - 0.7, 1.2, PINP[1] - 0.3], d: 12.5, az: -8, el: 24, dn: 1.0, mv: 1 },       // the judges by the pin
  { t: T.pin5 + 0.2, tg: [PINP[0] - 0.6, 1.2, PINP[1] - 0.3], d: 11.5, az: -4, el: 22, dn: 1.0, mv: 1 },
  { t: T.rehook + 0.05, tg: [PINP[0] - 0.4, 1.0, PINP[1]], d: 12.0, az: -2, el: 24, dn: 1.0 },
  { t: T.ten6 + 0.45, tg: [PINP[0] + 0.8, 0, PINP[1] - 1.3], d: 22, az: 6, el: 62, dn: 0.5, mv: 1 },                         // rehook: high above: crosses everywhere, none on the pin
  { t: T.b7 - 0.05, tg: [PINP[0] + 0.9, 0, PINP[1] - 1.2], d: 20.5, az: 8, el: 63, dn: 0.5, mv: 4 },
  { t: T.ball7 + 0.15, tg: [BALLP[0] - 0.2, 0.6, BALLP[1] - 0.2], d: 13.5, az: 6, el: 36, dn: 0.5, mv: 1 },       // you didn't need the ball
  { t: T.guess7 + 0.2, tg: [PINP[0] + 0.6, 0.9, PINP[1] + 0.6], d: 12.5, az: 18, el: 32, dn: 0.5, mv: 1 },   // you needed their pin
  { t: T.b8 - 0.05, tg: [PINP[0] + 0.8, 0.9, PINP[1] + 0.6], d: 13.0, az: 19, el: 31, dn: 0.5 },
  { t: T.coin8 + 0.5, tg: [MID[0], 1.0, MID[1]], d: 15.5, az: 12, el: 26, dn: 1.0, mv: 1 },                  // a coin's price: the ball is the coin, the pin the price
  { t: T.b9 + 0.1, tg: [MID[0], 1.0, MID[1]], d: 16.0, az: 10, el: 26, dn: 1.0 },
  { t: T.lab9 + 0.6, tg: [MID[0], 2.4, MID[1] - 1.0], d: 19.0, az: 7, el: 20, dn: -9.0, mv: 1 },             // the lab chart (the ground above it)
  { t: T.b11 - 0.05, tg: [MID[0], 2.4, MID[1] - 1.0], d: 19.5, az: 4, el: 20, dn: -9.0 },
  { t: T.guess11 + 0.45, tg: [0.0, 1.2, -7.8], d: 16.5, az: 16, el: 32, dn: 0.5, mv: 1 },                    // everyone's guess about everyone else's: the players turn to each other
  { t: T.b12 - 0.05, tg: [0.0, 1.2, -7.8], d: 16.0, az: 19, el: 31, dn: 0.5 },
  { t: T.ball12 + 0.4, tg: [0.1, 0.8, -7.7], d: 16.5, az: 4, el: 27, dn: 1.0, mv: 1 },                 // golden: the pin wins, not the ball; worth doesn't pick the price
  { t: T.maybe1 - 0.05, tg: [0.1, 0.8, -7.7], d: 17.0, az: 3, el: 26, dn: 1.0 },
  { t: T.maybe1 + 0.9, tg: [0.1, 0.9, -8.2], d: 17.0, az: 6, el: 20, dn: 5.0, mv: 1 },                // you alone on the ball, the pin far off; the last card above
  { t: DUR + 0.4, tg: [0.1, 0.9, -8.2], d: 18.5, az: 3, el: 20, dn: 5.0 },
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  camT = t;
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u); else if (b.mv === 4) u = sm(0, 1, u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const d = lerp(a.d, b.d, u), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.012 * d, Math.sin(t * 1.3 + 1) * 0.008 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 1.6), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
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
let YMIN = SH ? 700 : 540;                                                     // updated every frame with SH (text: word lifts it)
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1540) => place(e, c01((p[0] - 120) / 840) * 840 + 120, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);   // a label pinned to a point in the world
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
const capEl = document.getElementById('cap'); let capIdx = -2, capTop = -1;
function updateCaption(t) {
  const ct = Math.round(300 + SH); if (ct !== capTop) { capTop = ct; capEl.style.top = ct + 'px'; }
  let idx = -1; for (let i = 0; i < chunks.length; i++) if (t >= chunks[i].s && t < chunks[i].hide) { idx = i; break; }
  if (idx !== capIdx) { capIdx = idx; capEl.innerHTML = idx < 0 ? '' : chunks[idx].ws.map(w => `<span class="w${w.kw ? ' kw' : ''}">${w.t.replace(/&/g, '&amp;')}</span>`).join(''); }
  if (idx < 0) return;
  const c = chunks[idx], spans = capEl.children, cover = idx === 0 && t < c.ws[0].s - 0.05;
  c.ws.forEach((w, i) => { const nx = c.ws[i + 1]; const stt = cover ? 'cur' : t < w.s - 0.05 ? 'fut' : (nx && t >= nx.s - 0.05) ? 'said' : 'cur'; const cl = 'w' + (w.kw ? ' kw' : '') + (stt === 'cur' ? '' : ' ' + stt); if (spans[i].className !== cl) spans[i].className = cl; });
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
.tag.rd{color:#fff;background:#E5392E;border-color:#FF6B5B;}
.tag.big{font-size:30px;padding:14px 20px 13px;}
.tag.wins{font:800 46px/1 'Figtree',sans-serif;letter-spacing:.06em;color:#1C1300;background:#FFC84A;border:3px solid #fff;padding:12px 22px 11px;}
.tag.wrong{font:800 50px/1 'Figtree',sans-serif;letter-spacing:.06em;color:#fff;background:#E5392E;border:3px solid #fff;padding:12px 22px 11px;}
.tag.q{font:800 40px/1 'Figtree',sans-serif;letter-spacing:0;color:#1C1C22;background:#FBF8F0;border:2px solid rgba(20,22,30,.35);padding:8px 16px 7px;border-radius:999px;}
.tag.price{font:800 34px/1 'Figtree',sans-serif;letter-spacing:.08em;color:#06281A;background:#3BE08E;border:3px solid #fff;padding:10px 18px 9px;}
.jk{width:620px;box-sizing:border-box;padding:22px 26px 20px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:30px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.jk .t{font:700 24px/1 'Inter',sans-serif;letter-spacing:.24em;text-transform:uppercase;color:#FFD27A;}
.jk .y{margin-top:14px;font:800 96px/1 'JBM',monospace;color:#fff;}
.jk .z{margin-top:8px;font:800 30px/1 'Figtree',sans-serif;color:#fff;}
.jk .z b{font:800 64px/1 'JBM',monospace;color:#FF5A4E;margin-left:14px;vertical-align:-8px;}
.lab{width:940px;box-sizing:border-box;padding:24px 26px 16px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:30px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.lab .t{font:700 22px/1 'Inter',sans-serif;letter-spacing:.24em;text-transform:uppercase;color:#FFD27A;}
.lab svg{display:block;margin:12px auto 0;overflow:visible;}
.lab .src{margin-top:8px;font:500 19px/1.25 'Inter',sans-serif;letter-spacing:.03em;color:rgba(255,255,255,.66);}
`; document.head.appendChild(stl); }
const chip = mk('chip', '');
const youTag = mk('tag am', 'you');
const yourX = mk('tag am', 'your cross');
const winsTag = mk('tag wins', 'WINS');
const ballTag = mk('tag', 'where the ball was');
const spotTag = mk('tag am', 'the winning spot');
const judgeTags = JUDGES.map(() => mk('tag', 'former player'));
const wrongTag = mk('tag wrong', 'WRONG!');
const worthTag = mk('tag am big', 'worth');
const priceTag = mk('tag price', 'price');
const rehookChip = mk('chip am', 'ten years · no jackpot');
const JK = mk('jk', '<div class="t">£250,000 jackpot</div><div class="y">2004</div><div class="z">winners<b>0</b></div>'), jkY = JK.querySelector('.y');
const ballNo = mk('tag grey big', 'the ball <span style="color:#FF6B5B">✕</span>');
const pinYes = mk('tag am big', 'their pin ✓');
const qTags = PLAYERS.map(() => mk('tag q', '?'));
const winnerTag = mk('tag wins', 'the winner');
// the lab chart (S9-S10): what a share was worth (told to everyone, falling each round) and what traders paid (a drawing of the pattern)
const LW = 880, LH = 330, lx = k => 60 + (k - 1) * (LW - 110) / 14, ly = v => 290 - v * 52;
const VAL = Array.from({ length: 15 }, (_, i) => 0.24 * (15 - i));                                 // $3.60 ... $0.24: the value with k rounds left
const PRC = [2.4, 2.9, 3.5, 3.9, 4.3, 4.6, 4.7, 4.6, 4.4, 4.0, 3.4, 2.6, 1.7, 0.9, 0.35];          // a drawing: up to two or three times the value, then the crash
const stairD = VAL.map((v, i) => `${i ? 'L' : 'M'} ${lx(i + 1) - 25} ${ly(v)} L ${lx(i + 1) + 25} ${ly(v)}`).join(' ');
const prcD = PRC.map((v, i) => `${i ? 'L' : 'M'} ${lx(i + 1)} ${ly(v)}`).join(' ');
const LAB = mk('lab', `<div class="t">lab markets · 15 rounds · every trader told the value</div><svg width="${LW}" height="${LH}" viewBox="0 0 ${LW} ${LH}">
<line x1="40" y1="292" x2="${LW - 20}" y2="292" stroke="rgba(255,255,255,.4)" stroke-width="3"/>
${[0, 1, 2, 3, 4, 5].map(v => `<text x="30" y="${ly(v) + 8}" fill="rgba(255,255,255,.55)" font-family="JBM" font-weight="700" font-size="20" text-anchor="end">$${v}</text>`).join('')}
<text x="${lx(1)}" y="322" fill="rgba(255,255,255,.6)" font-family="Inter" font-weight="700" font-size="19" text-anchor="middle">round 1</text><text x="${lx(15)}" y="322" fill="rgba(255,255,255,.6)" font-family="Inter" font-weight="700" font-size="19" text-anchor="middle">15</text>
<path class="stair" d="${stairD}" stroke="#FFC84A" stroke-width="9" fill="none" stroke-linecap="round"/>
<text class="stairL" x="${lx(9)}" y="${ly(VAL[8]) + 44}" fill="#FFC84A" font-family="Figtree" font-weight="800" font-size="30" text-anchor="middle">what it was worth</text>
<path class="prc" d="${prcD}" stroke="#FFFFFF" stroke-width="7" fill="none" stroke-linejoin="round" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
<g class="peak"><text x="${lx(7)}" y="${ly(4.7) - 26}" fill="#FF6B5B" font-family="Figtree" font-weight="800" font-size="34" text-anchor="middle">2-3× what it was worth</text></g>
<text class="prcL" x="${lx(3) - 10}" y="${ly(3.5) - 18}" fill="#FFFFFF" font-family="Figtree" font-weight="800" font-size="28" text-anchor="end">price</text>
</svg><div class="src">a drawing of the pattern · inexperienced traders · Porter &amp; Smith 2003, on Smith, Suchanek &amp; Williams 1988</div>`);
const labStair = LAB.querySelector('.stair'), labStairL = LAB.querySelector('.stairL'), labPrc = LAB.querySelector('.prc'), labPeak = LAB.querySelector('.peak'), labPrcL = LAB.querySelector('.prcL'), labSrc = LAB.querySelector('.src');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (wrdEl) { const w = wrdEl.querySelector('.f').offsetWidth; if (w > 960) wrdEl.querySelectorAll('span').forEach(s => { s.style.fontSize = (210 * 960 / w).toFixed(1) + 'px'; }); }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
  for (const e of [labSrc]) if (e.scrollWidth > 880) e.style.fontSize = (19 * 880 / e.scrollWidth).toFixed(1) + 'px';
}
const foot = document.getElementById('foot');
foot.textContent = "Spot the Ball: The Guardian, 14 Jan 2015; AOL Money, 13 Jan 2015; Sportsmann's rules. Lab markets: Porter & Smith 2003,\non Smith, Suchanek & Williams 1988. Keynes, General Theory, 1936, ch. 12. A picture, not financial advice.";
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };
const vis = (e, o) => { const s = o.toFixed(3); if (e.style.opacity !== s) e.style.opacity = s; };

// is the ball shown as the coin? (the turn, S8 to the hit, the second half of the hit)
const coinU = t => Math.max(win(t, T.trading2 + 0.3, T.why + 0.2, 0.35, 0.3), win(t, T.coin8 - 0.05, T.ball12 - 0.1, 0.3, 0.3), win(t, T.worth12 - 0.1, T.maybe1 + 0.2, 0.25, 0.4));
// the pin's height: drops from the sky at beat 2; pulled out and pushed in again on 'stick'
function pinY(t) {
  if (t < T.beat2 - 0.35) return 30;
  if (t < T.beat2) { const u = seg(t, T.beat2 - 0.35, T.beat2); return lerp(14, 0, u * u); }
  if (t > T.repin - 0.45 && t < T.repin) return 0.9 * eio(seg(t, T.repin - 0.45, T.repin - 0.12));
  if (t >= T.repin && t < T.repin + 0.12) return lerp(0.9, 0, seg(t, T.repin, T.repin + 0.1));
  return 0;
}

function updateUI(t) {
  SH = shAt(t); YMIN = SH0 ? 540 + 160 * SH / SH0 : 540;
  updateCaption(t);
  if (wrdEl) { const u = seg(t, T.wordOut, T.wordOut + 0.42); place(wrdEl, W / 2, 318 - 150 * eio(u), 1 - u, 1 - 0.32 * eio(u)); }
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  const yp = youPos(t);
  putW(youTag, proj(yp[0] + 0.7, 1.0, yp[1] + 0.1), Math.max(win(t, -1, T.turn, 0.01, 0.25), win(t, T.leave + 1.4, DUR + 1, 0.4, 0.1)), 1);
  putW(yourX, proj(BALLP[0] - 0.2, 0.15, BALLP[1] + 0.65), win(t, T.plant + 0.12, T.beat2 + 0.9, 0.12, 0.25), pop(t, T.plant + 0.12));
  // the pin wins (beat 2), the winning spot (S4), the winner (S12)
  putW(winsTag, proj(PINP[0], t > T.leave ? 2.2 : 3.0, PINP[1]), Math.max(win(t, T.beat2 + 0.08, T.turn + 0.2, 0.08, 0.3), win(t, T.leave + 1.6, DUR + 1, 0.4, 0.1)), pop(t, T.beat2 + 0.08) * (1 + 0.12 * win(t, T.beat2 + 0.08, T.beat2 + 0.4, 0.05, 0.2)));
  putW(ballTag, proj(BALLP[0] + 0.2, 0.95, BALLP[1]), win(t, T.ball4 - 0.15, T.b5 + 0.2, 0.12, 0.3), pop(t, T.ball4 - 0.15));
  putW(spotTag, proj(PINP[0], 3.05, PINP[1]), win(t, T.winning4 - 0.1, T.b5 + 0.25, 0.12, 0.3), pop(t, T.winning4 - 0.1));
  JUDGES.forEach((j, i) => { const p = judgePos(j, i, t); putW(judgeTags[i], proj(p[0], 2.55, p[1]), win(t, T.players5 - 0.1 + 0.12 * i, T.rehook + 0.1, 0.12, 0.3), pop(t, T.players5 - 0.1 + 0.12 * i)); });
  // the turn: worth (the coin), price (the pin), WRONG! over you
  { const o = Math.max(win(t, T.trading2 + 0.45, T.why + 0.15, 0.15, 0.3), win(t, T.coin8 + 0.25, T.lab9, 0.15, 0.3), win(t, T.worth12, T.maybe1 - 0.1, 0.12, 0.3));
    putW(worthTag, proj(BALLP[0] + 0.1, 1.55, BALLP[1]), o, pop(t, t < T.b4 ? T.trading2 + 0.45 : t < T.b12 ? T.coin8 + 0.25 : T.worth12)); }
  { const o = Math.max(win(t, T.price2 - 0.1, T.why + 0.15, 0.12, 0.3), win(t, T.price8 - 0.1, T.lab9, 0.12, 0.3), win(t, T.price12 - 0.1, T.maybe1 - 0.1, 0.12, 0.3));
    putW(priceTag, proj(PINP[0], 3.0, PINP[1]), o, pop(t, t < T.b4 ? T.price2 - 0.1 : t < T.b12 ? T.price8 - 0.1 : T.price12 - 0.1)); }
  putW(wrongTag, proj(yp[0] - 0.6, 2.75, yp[1]), win(t, T.wrong2 - 0.05, T.why + 0.1, 0.08, 0.25), pop(t, T.wrong2 - 0.05, 0.25));
  put(rehookChip, W / 2, 412, win(t, T.rehook - 0.02, T.b7 + 0.1, 0.18, 0.2), pop(t, T.rehook - 0.02));
  { const o = win(t, T.rehook + 0.1, T.b7 + 0.25, 0.2, 0.3); if (o > 0.001) { setTxt(jkY, String(2004 + Math.min(10, Math.floor(10 * seg(t, T.ten6, T.jackpot6 + 0.2))))); put(JK, W / 2, 640, o, pop(t, T.rehook + 0.1)); } else vis(JK, 0); }
  // you didn't need the ball, you needed their pin
  putW(ballNo, proj(BALLP[0] + 0.1, 1.05, BALLP[1]), win(t, T.ball7 - 0.1, T.b8 + 0.1, 0.12, 0.3), pop(t, T.ball7 - 0.1));
  putW(pinYes, proj(PINP[0], 3.05, PINP[1]), win(t, T.pin7 - 0.2, T.b8 + 0.2, 0.12, 0.3), pop(t, T.pin7 - 0.2));
  // everyone's guess about everyone else's: a ? over each player as they turn to each other
  PLAYERS.forEach((p, i) => { const t0 = T.guess11 + 0.08 * i; putW(qTags[i], proj(p.x, p.y + 2.35, p.z), win(t, t0, T.b12 - 0.05, 0.12, 0.25), pop(t, t0)); });
  // the hit: the winner (the pin), the ball ✕ again
  putW(winnerTag, proj(PINP[0], 3.1, PINP[1]), win(t, T.winner12 - 0.1, T.worth12 - 0.05, 0.1, 0.2), pop(t, T.winner12 - 0.1));
  // the lab chart
  { const o = win(t, T.lab9 - 0.1, T.b11 + 0.05, 0.3, 0.3);
    if (o > 0.001) { vis(labStair, seg(t, T.every9 - 0.1, T.every9 + 0.4)); vis(labStairL, seg(t, T.knew9, T.knew9 + 0.3)); labPrc.style.strokeDashoffset = (1 - eio(seg(t, T.still10 - 0.1, T.that10 + 0.5))).toFixed(3);
      vis(labPrcL, seg(t, T.still10, T.still10 + 0.3)); vis(labPeak, seg(t, T.three10 - 0.05, T.three10 + 0.25)); put(LAB, W / 2, 1240, o, pop(t, T.lab9 - 0.1) * (1 + 0.03 * win(t, T.two10, T.two10 + 0.3, 0.08, 0.2))); } else vis(LAB, 0); }
  // chips
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.trading2, T.why + 0.4, 'in trading'], [T.spot4 - 0.1, T.b5 - 0.05, 'spot the ball · the ball is painted out'], [T.b5, T.rehook - 0.05, 'the guardian, 2015 · two former players decide'],
    [T.b8, T.lab9 - 0.1, 'a coin · the same game'], [T.b11, T.b12 - 0.05, 'keynes, 1936 · guess the average guess']]) { const o = win(t, a, b, 0.2, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) { setTxt(chip, ct); setCls(chip, ct === 'in trading' ? 'abs chip am' : 'abs chip'); } put(chip, W / 2, 472, co, cp);
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 760, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  setCamera(t);
  updateCrowd(t); updateCrosses(t);
  for (const g of FLOOD) g.material.opacity = 0.35 + 0.5 * night;

  // the big screen: the photo's title; a price chart on the turn and from S8; ten years ticking on the rehook
  { let mode = 'title', u = 0, year = 2004;
    if (t >= T.trading2 - 0.05 && t < T.why + 0.3) { mode = 'chart'; u = lerp(0.3, 0.75, seg(t, T.trading2, T.trading2 + 1.4)); }
    else if (t >= T.rehook - 0.1 && t < T.b8) { mode = 'jack'; year = 2004 + Math.min(10, Math.floor(10 * seg(t, T.ten6, T.jackpot6 + 0.2))); }
    else if (t >= T.b8) { mode = 'chart'; u = lerp(0.75, 1.0, seg(t, T.b8, T.b8 + 1.2)); }
    drawScreen(mode, u, year); }
  // the ghost ball and the coin
  { const cu = coinU(t), gs = Math.max(0.001, 1 - eio(cu)), cs = Math.max(0.001, eio(cu) * (cu > 0.5 ? back(Math.min(1, cu)) : 1));
    const hi = Math.max(win(t, T.ball1 - 0.1, T.is1 + 0.4, 0.1, 0.4), win(t, T.ball4 - 0.15, T.b5, 0.12, 0.4), 0.6 * win(t, T.right13, DUR + 1, 0.3, 0.1));
    ghost.scale.setScalar(gs * (1 + 0.15 * hi)); ghost.rotation.y = t * 0.6; ghostM.opacity = (0.42 + 0.35 * hi) * (1 - 0.35 * win(t, T.ball7, T.b8, 0.15, 0.3));
    ring.material.opacity = 0.85 * gs; ring.rotation.y = t * 0.25;
    ghostGlow.position.set(BALLP[0], 0.35, BALLP[1]); ghostGlow.material.opacity = 0.55 * hi * gs;
    BIG.position.set(BALLP[0], 0.62 + 0.06 * Math.sin(t * 2), BALLP[1]); BIG.scale.setScalar(cs); BIG.visible = cs > 0.01; BIG.rotation.set(Math.PI / 2, t * 1.6, 0);
    coinGlow.position.set(BALLP[0], 0.7, BALLP[1]); coinGlow.material.opacity = 0.5 * Math.max(win(t, T.trading2 + 0.3, T.trading2 + 0.9, 0.05, 0.4), win(t, T.coin8 - 0.05, T.coin8 + 0.6, 0.05, 0.4), win(t, T.worth12 - 0.1, T.worth12 + 0.5, 0.05, 0.4)) * cs; }
  // the pin
  { const y = pinY(t), wob = t > T.beat2 && t < T.beat2 + 0.5 ? 0.12 * Math.sin((t - T.beat2) * 40) * Math.exp(-(t - T.beat2) * 7) : 0;
    pinG.position.set(PINP[0], y, PINP[1]); pinG.rotation.set(wob, 0, wob * 0.6); pinG.visible = y < 20;
    const glow = Math.max(win(t, T.beat2, T.beat2 + 0.8, 0.05, 0.5), win(t, T.winning4 - 0.1, T.b5, 0.12, 0.4), win(t, T.pin7 - 0.2, T.b8, 0.12, 0.4), win(t, T.winner12 - 0.1, T.maybe1, 0.15, 0.5), 0.6 * win(t, T.leave + 1.5, DUR + 1, 0.4, 0.1));
    pinGlow.position.set(PINP[0], y + 2.0, PINP[1]); pinGlow.material.opacity = 0.6 * glow;
    const du = seg(t, T.beat2, T.beat2 + 0.6), du2 = seg(t, T.repin + 0.08, T.repin + 0.6), dd = Math.max(du < 1 ? du : 0, du2 < 1 && t > T.repin ? du2 : 0);
    pinRing.material.opacity = 0.9 * Math.max(win(t, T.ten6, T.b8, 0.3, 0.4), win(t, T.pin7 - 0.2, T.b8, 0.2, 0.4)); pinRing.scale.setScalar(1 + 0.04 * Math.sin(t * 5));
    dust.position.set(PINP[0], 0.06, PINP[1]); dust.scale.setScalar(1 + 3.2 * dd); dust.material.opacity = dd > 0 ? 0.7 * (1 - dd) : 0; }
  // the frozen players: perfectly still (a photo) until S11, when they turn to look at each other; at sunset they fade back into the photo
  PLAYERS.forEach((p, i) => { const g = p.g, look = eio(seg(t, T.guess11 - 0.1 + 0.08 * i, T.guess11 + 0.4 + 0.08 * i)) * (1 - eio(seg(t, T.b12 + 0.2, T.b12 + 0.8)));
    const nx = PLAYERS[(i + 1) % PLAYERS.length], toNext = faceTo(p.x, p.z, nx.x, nx.z);
    let dy = toNext - p.face0; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
    g.position.set(p.x, p.y * (1 - 0.85 * look), p.z); g.rotation.set(0, p.face0 + dy * look, 0);
    if (p.keeper) { g.rotation.order = 'YXZ'; g.rotation.z = -p.lean * (1 - look); } else g.rotation.z = -p.lean * (1 - look); });
  // you: walking in with the cross high, planting it on the ball; your arms up on the hit
  { const p = youPos(t), ph = t * 8.5, bob = p[2] ? Math.abs(Math.sin(ph)) * 0.07 : 0.015 * Math.sin(t * 2);
    youG.position.set(p[0], bob, p[1]); youG.rotation.y = p[3]; youG.rotation.z = p[2] ? -0.05 : 0.02 * Math.sin(t * 1.3);
    youArm.visible = !(t > T.b12 + 0.3 && t < T.maybe1 + 0.6); youArm.rotation.z = armZ(t);
    youArms.visible = t > T.b12 + 0.3 && t < T.maybe1 + 0.6;
    // the big cross: held up over your head, then flat on the ball
    if (t < T.plant) { const h = heldX(t); bigX.position.set(h[0], h[1], h[2]); bigX.rotation.set(0, h[3], Math.PI / 2); }
    else { const h = heldX(T.plant), u = eio(seg(t, T.plant, T.plant + 0.22)); bigX.position.set(lerp(h[0], BALLP[0], u), lerp(h[1], 0.05, u), lerp(h[2], BALLP[1], u)); bigX.rotation.set(0, lerp(h[3], 0.4, u), lerp(Math.PI / 2, 0, u)); }
    youRing.position.set(p[0], 0.05, p[1]); youRing.scale.setScalar(1.12 + 0.08 * Math.sin(t * 5));
    YOU_MAT.emissiveIntensity = 0.12 + 0.5 * night; youLight.position.set(p[0] + 0.3, 3.4, p[1] + 0.6); youLight.intensity = 24 * night; }
  // the judges walk in, one re-plants the pin, they leave at sunset
  JUDGES.forEach((j, i) => { const p = judgePos(j, i, t), bob = p[2] ? Math.abs(Math.sin(t * 8.5 + i)) * 0.07 : 0.012 * Math.sin(t * 2 + i);
    j.g.position.set(p[0], bob, p[1]); j.g.rotation.y = p[3]; j.g.rotation.z = p[2] ? -0.05 : 0; j.g.visible = p[0] > -20;
    j.arm.rotation.z = i === 0 ? (t > T.repin - 0.5 && t < T.repin + 0.4 ? lerp(-2.6, -1.0, win(t, T.repin - 0.5, T.repin + 0.1, 0.2, 0.3)) : -2.6 + 0.04 * Math.sin(t * 2)) : (t > T.players5 && t < T.rehook ? -1.2 + 0.1 * Math.sin(t * 3) : -2.6); });

  dome.position.copy(camera.position); stars.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(150, Math.max(18, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 340, camTg.y + sd[1] * 340, camTg.z + sd[2] * 340);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[-3.8, 3.8, GZ - 2.0, GZ + 0.1, 0, 2.6, 'goal'], [-SX, SX, tierZ(NTIER - 1) - 1, TIER0 + 0.8, 0, ROOFY + 1, 'stand'], [SCRX - SCRW / 2 - 0.5, SCRX + SCRW / 2 + 0.5, SCRZ - 0.8, SCRZ + 0.3, ROOFY, SCRY + SCRH / 2 + 0.5, 'screen']];
  PLAYERS.forEach(p => boxes.push([p.x - 0.5, p.x + 0.5, p.z - 0.5, p.z + 0.5, 0, p.y + 2.2, 'player']));
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    const bx = boxes.slice(); const yp = youPos(t); bx.push([yp[0] - 0.4, yp[0] + 0.4, yp[1] - 0.4, yp[1] + 0.4, 0, 2.7, 'you']);
    JUDGES.forEach((j, i) => { const p = judgePos(j, i, t); bx.push([p[0] - 0.4, p[0] + 0.4, p[1] - 0.4, p[1] + 0.4, 0, 2.7, 'judge']); });
    for (const [x0, x1, z0, z1, y0, y1, nm] of bx) if (c.x > x0 - 0.6 && c.x < x1 + 0.6 && c.z > z0 - 0.6 && c.z < z1 + 0.6 && c.y > y0 - 0.6 && c.y < y1 + 0.6) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N',
  crosses0: CROSSES.slice(0, 56).map(c => r3(c.t)).filter(x => x > 0).filter((x, i) => i % 4 === 0), crosses1: CROSSES.slice(56).map(c => r3(c.t)).filter((x, i) => i % 6 === 0),
  judges: JUDGES.map((_, i) => r3(T.b4 + 0.9 + 0.25 * i)), qs: PLAYERS.map((_, i) => r3(T.guess11 + 0.08 * i)), years: Array.from({ length: 10 }, (_, k) => r3(T.ten6 + (k + 1) * (T.jackpot6 + 0.2 - T.ten6) / 10)), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 210px Figtree', '800 120px Figtree', '700 50px Figtree', '800 52px Figtree', '800 46px Figtree', '800 50px Figtree', '800 40px Figtree', '800 34px Figtree', '800 30px Figtree', '800 28px Figtree', '800 150px JBM', '800 170px JBM', '700 20px JBM', '700 22px Inter', '700 42px Inter', '700 40px Inter', '700 38px Inter', '700 21px Inter', '500 19px Inter', '700 19px Inter', '900 80px Fraunces'].map(f => document.fonts.load(f)))).then(() => { scrKey = ''; fitHook(); renderAt(0); window.__ready = true; });
