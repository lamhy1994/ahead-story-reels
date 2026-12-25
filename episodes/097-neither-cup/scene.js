// Neither Cup (episode 97, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a stone bridge over a river on a sunny afternoon. In the middle of the bridge a man shuffles three red cups
// on a cardboard box; five people stand round him, you (amber) among them; tourists stroll past behind. LEFT? and RIGHT? hang over the cups.
// At 1.5 s a man in a green jacket points, the right cup lifts, the ball is there, he cheers (beat 2). The turn: green candles burst out of
// the river beside the bridge. "Here's why": down to the box: the cups lift one by one, all empty; the ball is in the man's hand. His team:
// red rings under the five 'players' and the lookout at the parapet. Your chance: 0. Then the bridge changes meaning: the river candles
// climb, everyone's phone lights up, wins pop over their heads, you buy. Rehook: a spotlight on the man. He called it; his team bought
// first (amber dots on the chart); the price spikes, they sell into you. 412 pumps: the top within minutes; the river chart crashes.
// Golden light: the cups lift again, empty; the candles sink. At sunset the team walks off with the box, laughing, and you stand alone.
import * as THREE from 'three';
import { SKIN, rng, GB, person, lamp, bushTree, armsUp } from './kit.js';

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
const R = rng(20261226);
const OPEN = Object.assign({ words: 'versus', text: 'word', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
// text: word -> one giant word (WORD in script.py) holds the top band from frame 0 until the first sentence ends (T.wordOut), then lifts away;
// SH eases from 160 to 0 with it, so the captions and top labels slide back up (episode 85).
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, WRD = OPEN.text === 'word' ? (TIM.word || null) : null;
const SH0 = (BAN || BRD || WRD) ? 160 : 0; let SH = SH0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  left1: wt(1, 'Left') - 0.08, right1: wt(1, 'right') - 0.08, ball1: wt(1, 'ball') - 0.08,
  turn: S(2) - 0.05, bet2: wt(2, 'bet') - 0.08, trading2: wt(2, 'trading.') - 0.08,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, neither: wt(4, 'Neither.') - 0.08, time4: wt(4, 'time') - 0.08, bet4: wt(4, 'bet,') - 0.08, balls4: wt(4, "ball's") - 0.08, gone4: wt(4, 'gone.') - 0.08,
  b5: S(5) - 0.05, people5: wt(5, 'people') - 0.08, winning: wt(5, 'winning') - 0.08, his5: wt(5, 'His') - 0.08, team: wt(5, 'team.') - 0.08,
  b6: S(6) - 0.05, regulator: wt(6, 'regulator') - 0.08, chance6: wt(6, 'chance') - 0.08, zero: wt(6, 'zero.') - 0.08,
  b7: S(7) - 0.05, chat7: wt(7, 'chat') - 0.08, coin7: wt(7, 'coin') - 0.08, pumping: wt(7, 'pumping.') - 0.08,
  b8: S(8) - 0.05, posting: wt(8, 'posting') - 0.08, wins8: wt(8, 'wins,') - 0.08, buy8: wt(8, 'buy.') - 0.08,
  rehook: S(9) - 0.05, first9: wt(9, 'first?') - 0.08,
  b10: S(10) - 0.05, called: wt(10, 'called') - 0.08, before10: wt(10, 'before') - 0.08, call10: wt(10, 'call,') - 0.08, sell: wt(10, 'sell') - 0.08, into: wt(10, 'into') - 0.08, you10: wt(10, 'you.') - 0.08,
  b11: S(11) - 0.05, n412: wt(11, '412') - 0.08, tracked: wt(11, 'tracked,') - 0.08, top11: wt(11, 'top') - 0.08, minutes: wt(11, 'minutes,') - 0.08, seconds: wt(11, 'seconds.') - 0.08,
  b12: S(12) - 0.05, bridge: wt(12, 'bridge,') - 0.08, gone12: wt(12, 'gone') - 0.08, bet12: wt(12, 'bet.') - 0.08,
  b13: S(13) - 0.05, chat13: wt(13, 'chat,') - 0.08, tops13: wt(13, "top's") - 0.08, buy13: wt(13, 'buy.') - 0.08,
  maybe1: wt(14, 'Maybe', 0) - 0.1, unlucky: wt(14, 'unlucky.') - 0.08, maybe2: wt(14, 'Maybe', 1) - 0.1, only: wt(14, 'only') - 0.08, player: wt(14, 'player.') - 0.08,
  end: E(14),
};
T.beat2 = 1.5;                                                        // the man in green points, the right cup lifts, the ball is there, he cheers
T.use = T.end + 0.3;
T.wordOut = E(1) + 0.1;                                               // text: word -> the giant word lifts away when the first sentence ends
T.palm = 3.15;                                                        // during the last shuffle the ball goes into his hand (nobody sees it)
T.reveal = T.balls4 - 0.05;                                           // he opens his hand: the ball
T.leave = T.maybe1 - 0.35;                                            // the team walks off with the box
const shAt = t => WRD ? SH0 * (1 - eio(seg(t, T.wordOut, T.wordOut + 0.45))) : SH0;
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 120, 700);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.5, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 22, 50, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.6, 0, 0.1, 28, 30, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.7, 0xA98AC0, 0x8A5A44, 1.35, 0.1, 0.5, 34, 13, 0xFFB060, 50),
};
// one afternoon on the bridge: bright through the game and the chat, golden when the cups lift again, sunset on the last line and the card
const SKY = [[0, 'DAY'], [T.b12 - 0.6, 'DAY'], [T.bridge + 0.6, 'GOLDEN'], [T.b13 + 1.0, 'GOLDEN'], [T.maybe1 + 0.2, 'SUNSET'], [DUR + 1, 'SUNSET']];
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

// ───────────────────────── the bridge: a stone deck along x (walking surface at y = 0), parapets at z = ±4.8, the river 7 m below, the far bank
const RIVER_Y = -7, PZ = 4.8;
const river = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x3F86AE })); river.position.y = RIVER_Y; river.receiveShadow = true; scene.add(river);
const st = new GB();
st.box(420, 1.1, 9.0, 0xCFC6B5, 0, -0.55, 0);                                                     // the deck
for (let i = -70; i <= 70; i++) st.box(0.05, 0.04, 9.0, 0xBDB3A1, i * 3.0, 0.005, 0);            // paving joints
for (const z of [-3, 0, 3]) st.box(420, 0.04, 0.05, 0xBDB3A1, 0, 0.005, z);
for (const s of [-1, 1]) {
  st.box(420, 1.05, 0.42, 0xD9CDB6, 0, 0.52, s * PZ);                                              // the parapets
  st.box(420, 0.14, 0.62, 0xB8A98E, 0, 1.11, s * PZ);                                              // coping
  for (let i = -40; i <= 40; i++) st.box(0.5, 0.86, 0.5, 0xC9BCA2, i * 6 + 3, 0.43, s * (PZ + 0.02));   // pillars in the parapet
  st.box(420, 0.5, 0.3, 0xB3A68E, 0, -0.85, s * 4.62);                                             // the deck's edge, seen from the water
}
for (const x of [-120, -80, -40, 40, 80, 120]) { st.box(6, 6.6, 11, 0xBFB29B, x, RIVER_Y + 3.3, 0); st.box(4.2, 6.6, 3.0, 0xBFB29B, x, RIVER_Y + 3.3, -6.6, 0, Math.PI / 4, 0); st.box(4.2, 6.6, 3.0, 0xBFB29B, x, RIVER_Y + 3.3, 6.6, 0, Math.PI / 4, 0); }   // piers and cutwaters
// the far bank: an embankment wall, a promenade with trees, buildings (generic, no landmarks)
st.box(900, 7.5, 6, 0xB9AE98, 0, RIVER_Y + 3.0, -74); st.box(900, 0.3, 14, 0xD8CDB8, 0, -0.85, -84);
{ const br = rng(9701), cols = [0xEBDDC4, 0xD9E1E6, 0xF0D9C8, 0xDCD3BE, 0xE6CFA8, 0xC9D5DC, 0xE9E1D0, 0xD8C2A8];
  for (let i = -18; i <= 18; i++) { const w = 13 + br() * 8, h = 12 + br() * 22, x = i * 23 + br() * 6, z = -100 - br() * 14, col = cols[(i + 40) % 8];
    st.box(w, h, 16, col, x, -1 + h / 2, z); st.box(w + 0.5, 0.6, 16.5, 0x9A866A, x, -1 + h + 0.3, z);
    for (let fl = 0; fl * 3.2 + 3 < h - 1; fl++) for (let k = -1; k <= 1; k++) st.box(1.6, 1.9, 0.1, 0x5E6C7C, x + k * (w / 3.4), 2.6 + fl * 3.2, z + 8.05); }
  for (let i = -12; i <= 12; i++) { /* trees added below */ } }
const stM = st.mesh(); scene.add(stM);
{ const br = rng(9702); for (let i = -14; i <= 14; i++) { const m = bushTree(7.5 + br() * 2, br); m.position.set(i * 19 + br() * 5, -0.8, -82 - br() * 3); m.castShadow = false; scene.add(m); } }
// lamps on the parapets, their arms over the walkway
for (const x of [-42, -30, -18, -6.5, 9, 21, 33, 45]) for (const s of [-1, 1]) { const m = lamp(6.2); m.position.set(x, 1.18, s * PZ); m.rotation.y = s < 0 ? -Math.PI / 2 : Math.PI / 2; m.castShadow = true; scene.add(m); }
// boats on the river now and then
const boats = []; { const br = rng(9703); for (let i = 0; i < 2; i++) { const b = new GB(); b.box(9, 1.2, 2.6, i ? 0xF2EEE2 : 0xC8423A, 0, 0.6, 0); b.box(4, 1.4, 2.2, 0xF6F3EC, -0.8, 1.9, 0); b.box(3.6, 0.2, 2.0, 0x2F6FB8, -0.8, 2.7, 0); const m = b.mesh(); scene.add(m); boats.push({ m, x0: i ? 60 : -90, v: i ? -3.2 : 2.6, z: i ? -44 : -30 }); } }

// ───────────────────────── the game: a cardboard box with three red cups, the man behind it (facing +z), his team around, you
const BOX = [0, -0.62], BOXH = 0.94, CZ = BOX[1], SLOTX = [-0.44, 0, 0.44], CUPH = 0.34;
const boxG = new THREE.Group(); scene.add(boxG);
{ const b = new GB(); b.box(1.5, BOXH, 0.86, 0xC69A5E, 0, BOXH / 2, 0); b.box(1.52, 0.04, 0.88, 0x2F6B46, 0, BOXH + 0.02, 0); b.box(0.02, 0.7, 0.5, 0xA9804A, 0.76, 0.42, 0); b.box(1.2, 0.05, 0.02, 0xA9804A, 0, 0.6, 0.44); boxG.add(b.mesh()); }
const CUP_M = new THREE.MeshLambertMaterial({ color: 0xD8352A });
const cups = [0, 1, 2].map(() => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.18, CUPH, 18), CUP_M); c.position.y = CUPH / 2; c.castShadow = true; const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.183, 0.183, 0.05, 18), new THREE.MeshLambertMaterial({ color: 0xF6F0E4 })); rim.position.y = 0.04; g.add(c, rim); scene.add(g); return g; });
const ball = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), new THREE.MeshLambertMaterial({ color: 0xFFF1B8, emissive: 0xFFD060, emissiveIntensity: 0.35 })); ball.castShadow = true; scene.add(ball);
const ballGlow = glowSprite(0.6, 0xFFE08A);
// swaps [t0, t1, slotA, slotB]: the cup in slot A slides to B in front, the one in B slides to A behind (one is already moving on frame 0)
const SW = [[-0.2, 0.28, 0, 1], [0.42, 0.82, 1, 2], [0.95, 1.3, 0, 1], [2.62, 2.95, 0, 2], [3.02, 3.34, 1, 2], [3.4, 3.7, 0, 1]];
// lifts [t0, t1, slot, height]: rise 0.2 s, hold, fall 0.2 s
const LIFTS = [[T.beat2 + 0.02, T.beat2 + 0.95, 2, 0.5], [T.neither, T.reveal - 0.12, 0, 0.55], [T.neither + 0.45, T.reveal - 0.12, 2, 0.55],
  [T.gone12 - 0.3, T.b13 + 0.9, 0, 0.5], [T.gone12 - 0.15, T.b13 + 0.9, 2, 0.5]];
const BALLCUP = (() => { let sl = [0, 1, 2]; for (const [t0, t1, a, b] of SW) { if (t1 > T.beat2) break; const ca = sl.indexOf(a), cb = sl.indexOf(b); sl[ca] = b; sl[cb] = a; } return sl.indexOf(2); })();   // the cup in the right slot at beat 2
function cupState(t) {        // per cup: [x, z, lift, sliding]
  const sl = [0, 1, 2], out = [0, 1, 2].map(i => [SLOTX[i], CZ, 0, 0]);
  for (const [t0, t1, a, b] of SW) {
    const ca = sl.indexOf(a), cb = sl.indexOf(b);
    if (t >= t1) { sl[ca] = b; sl[cb] = a; continue; }
    if (t > t0) { const u = eio(seg(t, t0, t1)), arc = Math.sin(Math.PI * u) * 0.32;
      for (let i = 0; i < 3; i++) out[i] = [SLOTX[sl[i]], CZ, 0, 0];
      out[ca] = [lerp(SLOTX[a], SLOTX[b], u), CZ + arc, 0, 1]; out[cb] = [lerp(SLOTX[b], SLOTX[a], u), CZ - arc, 0, 1];
      return addLifts(out, sl, t); }
    break;
  }
  for (let i = 0; i < 3; i++) out[i] = [SLOTX[sl[i]], CZ, 0, 0];
  return addLifts(out, sl, t);
}
function addLifts(out, sl, t) { for (const [t0, t1, s, h] of LIFTS) { const ci = sl.indexOf(s); const u = Math.min(eo(seg(t, t0, t0 + 0.22)), 1 - eio(seg(t, t1 - 0.22, t1))); if (u > 0) out[ci][2] = Math.max(out[ci][2], h * u); } return out; }

const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const faceTo = (x, z, tx, tz) => Math.atan2(-(tz - z), tx - x);
const SCREEN_M = () => new THREE.MeshBasicMaterial({ color: 0x7FD3FF, toneMapped: false });
function addPhone(g) { const b = new GB(); b.box(0.04, 0.24, 0.14, 0x22262E, 0, 0, 0); const ph = b.mesh(); const sc = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.2, 0.11), SCREEN_M()); ph.add(sc); ph.position.set(0.36, 1.27, 0.1); ph.rotation.z = -0.35; ph.visible = false; g.add(ph); return { ph, sc }; }
function figure(o, x, z, face) { const g = new THREE.Group(), p = person(o); g.add(p); g.position.set(x, 0, z); g.rotation.y = face; scene.add(g); g.userData = { p, x, z, face, ph: hash(x * 7.3 + z * 3.1) * 6.28 }; return g; }
// the man with the cups (behind the box, facing you) and his two arms
const MAN = [0, -1.62];
const man = figure({ robe: 0x2B2F3A, skin: SKIN[2], short: 0x1C1C22, shirt: 0xE9E2D0 }, MAN[0], MAN[1], faceTo(MAN[0], MAN[1], 0, 2));
const ARM_M = new THREE.MeshLambertMaterial({ color: 0x2B2F3A }), HAND_M = new THREE.MeshLambertMaterial({ color: SKIN[2] });
const arms = [-1, 1].map(s => { const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 1, 7).translate(0, 0.5, 0), ARM_M); const hd = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 0), HAND_M); sl.castShadow = hd.castShadow = true; scene.add(sl, hd); return { s, sl, hd }; });
const SHOULDER = s => [MAN[0] + s * 0.3, 1.24, MAN[1] + 0.05];
// his team: five 'players' round the box (the man in green wins at beat 2) and a lookout at the far parapet
const TEAM = [
  { x: -1.42, z: -0.2, o: { robe: 0x3E9A5A, skin: SKIN[1], short: 0x2A1E16 }, win: 1 },
  { x: 1.5, z: -0.42, o: { robe: 0x7A4FA0, skin: SKIN[3], short: 0x4A3222 } },
  { x: -1.12, z: -1.78, o: { robe: 0xD9664A, skin: SKIN[0], short: 0x1C1C22 } },
  { x: 1.2, z: -1.82, o: { robe: 0x3B6FB8, skin: SKIN[4], short: 0x6B4A2E } },
  { x: -0.68, z: 0.82, o: { robe: 0xE8E2D0, skin: SKIN[2], short: 0x9A9FA6, dress: true, hair: 0x4A3222 } },
];
for (const m of TEAM) { if (m.o.dress) delete m.o.short; m.g = figure(m.o, m.x, m.z, faceTo(m.x, m.z, BOX[0], BOX[1])); m.phone = addPhone(m.g); m.cheer = armsUp(m.o.robe, m.o.skin); m.g.add(m.cheer); }
const LOOK = [3.5, -4.05];
const lookout = figure({ robe: 0x5E6B7A, skin: SKIN[3], short: 0x2A1E16 }, LOOK[0], LOOK[1], faceTo(LOOK[0], LOOK[1], 0, -1));
// red rings under his team (S5)
const RING_RED = new THREE.MeshBasicMaterial({ color: 0xFF4A3E, transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
const redRings = [...TEAM.map(m => [m.x, m.z]), LOOK].map(([x, z]) => { const r = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.7, 28).rotateX(-Math.PI / 2), RING_RED); r.position.set(x, 0.04, z); scene.add(r); return r; });
// you: front right of the box
const YOU = [0.72, 0.86];
const youG = figure({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }, YOU[0], YOU[1], faceTo(YOU[0], YOU[1], BOX[0], BOX[1]));
youG.userData.p.material = YOU_MAT; const youPhone = addPhone(youG);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false })); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 15, 1.3); scene.add(youLight);
const youTg = (dx = 0, dy = 0, dz = 0) => () => [YOU[0] + dx, dy, YOU[1] + dz];
const spot = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 1.15, 7.5, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xFFE3A0, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); scene.add(spot);
// tourists: strolling along the back of the bridge (both ways), and a few at the far parapet looking at the river
const WALK = []; { const r = rng(9704); for (let i = 0; i < 9; i++) { const dir = i % 2 ? -1 : 1, z = dir > 0 ? -2.95 - r() * 0.2 : -3.5 - r() * 0.2, g = figure({ robe: TOPS[i % TOPS.length], skin: SKIN[Math.floor(r() * 5)], short: HAIR[Math.floor(r() * 6)], s: 0.94 + r() * 0.1 }, 0, z, dir > 0 ? 0 : Math.PI); WALK.push({ g, dir, z, x0: i === 0 ? -1.9 : i === 1 ? 2.4 : -40 + i * 9.3 + r() * 3, v: 1.05 + r() * 0.35 }); } }
const VIEW = [[-9.5, -4.2], [-8.6, -4.22], [10.5, -4.2], [-15, -4.22]].map(([x, z], i) => figure({ robe: TOPS[(i * 3 + 2) % TOPS.length], skin: SKIN[(i * 2 + 1) % 5], short: HAIR[(i + 2) % 6], s: 0.96 }, x, z, faceTo(x, z, x + 0.2, -10)));

// ───────────────────────── the chart in the river: candles rise out of the water beside the bridge (a pump: flat, the call, a spike, a crash)
const CHZ = -16, CHY = RIVER_Y + 6.0, NC = 30, CX0 = -21.6, CDX = 1.2;     // columns from the water up to CHY + the price
const CL = (() => { const c = []; let o = 1.5; for (const nx of [1.8, 2.2, 2.0, 2.6, 2.9, 2.7, 3.2, 3.5, 3.3, 3.8, 3.6, 3.9, 3.7, 3.8, 3.6, 3.9, 3.8, 4.0, 7.0, 11.5, 15.5, 18.0, 11.0, 6.0, 3.4, 2.4, 2.0, 1.8, 1.7, 1.5]) { c.push([o, nx]); o = nx; } return c; })();
const CALLI = 18, PEAKI = 21;
const candleT = i => i < 12 ? T.turn + 0.1 + i * 0.02 : i < CALLI ? T.turn + 0.2 + (i - 12) * 0.09 : i <= PEAKI ? T.coin7 + (i - CALLI) * 0.22 : T.minutes - 0.15 + (i - PEAKI - 1) * 0.16;   // the world: flat at the turn, the spike as 'pumping' is said, the crash on 'minutes'
const panelT = i => i < CALLI ? T.b10 + 0.15 : i <= PEAKI ? T.call10 + 0.05 + (i - CALLI) * 0.18 : T.minutes - 0.15 + (i - PEAKI - 1) * 0.16;   // the panel retells it
const GREEN_M = new THREE.MeshLambertMaterial({ color: 0x2FD27F, emissive: 0x1A8A4E, emissiveIntensity: 0.35 }), RED_M = new THREE.MeshLambertMaterial({ color: 0xFF5A4E, emissive: 0x9A2A22, emissiveIntensity: 0.35 });
const candles = CL.map(([o, c], i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1, 0.92), c >= o ? GREEN_M : RED_M); m.castShadow = false; scene.add(m); return { m, o, c, x: CX0 + i * CDX }; });
const callBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 40, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })); scene.add(callBeam);
const dotM = new THREE.MeshBasicMaterial({ color: 0xF7A600, toneMapped: false });
const insiderDots = [15, 16, 17].map(i => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10), dotM); scene.add(m); return { m, i }; });
const youDot = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 12), new THREE.MeshBasicMaterial({ color: 0xFFFFFF, toneMapped: false })); scene.add(youDot);
const sink = t => -34 * eio(seg(t, T.tops13 - 0.1, T.tops13 + 1.7));

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame the target sits)
const CAM = [
  { t: 0, tg: [0.3, 1.0, -0.55], d: 14.5, az: 16, el: 24, dn: 3.2 },                                        // frame 0: the game on the bridge, you, the river behind
  { t: T.turn - 0.1, tg: [0.15, 1.0, -0.6], d: 11.8, az: 11, el: 23, dn: 3.0 },                             // slowly pushing in (picture: place)
  { t: T.trading2 + 0.55, tg: [0, 3.2, -7], d: 35, az: 7, el: 15, dn: 2.5, mv: 1 },                        // the turn: candles burst out of the river
  { t: T.why - 0.05, tg: [0, 3.4, -7.5], d: 34, az: 6, el: 15, dn: 2.5 },
  { t: T.why + 0.65, tg: [0, 1.0, -0.62], d: 6.2, az: 2, el: 30, dn: 1.6, mv: 1 },                          // "here's why": down to the box, over the front row
  { t: T.neither + 0.9, tg: [0, 1.0, -0.7], d: 5.7, az: 2, el: 28, dn: 1.2 },                               // the cups lift: empty, empty
  { t: T.balls4 + 0.4, tg: [0.36, 1.42, -1.1], d: 4.4, az: 10, el: 22, dn: 0.5, mv: 1 },                    // the ball is in his hand
  { t: T.b5 - 0.05, tg: [0.36, 1.42, -1.1], d: 4.2, az: 12, el: 22, dn: 0.5 },
  { t: T.winning + 0.45, tg: [1.0, 1.0, -1.0], d: 18, az: -12, el: 26, dn: 4, mv: 1 },                      // his team (and the lookout)
  { t: T.b6 - 0.05, tg: [1.15, 1.0, -1.25], d: 18.5, az: -9, el: 25, dn: 4 },
  { t: T.chance6 + 0.05, tg: youTg(0, 1.0, 0), d: 8.6, az: 25, el: 13, dn: 5.8, mv: 1 },                    // you, under 'your real chance: 0'
  { t: T.b7 - 0.05, tg: youTg(0, 1.0, 0), d: 8.2, az: 29, el: 13, dn: 5.8 },
  { t: T.pumping + 0.35, tg: [0, 3.6, -8.5], d: 33, az: 10, el: 16, dn: 2.5, mv: 1 },                       // the chat: the river chart climbs, phones light up
  { t: T.b8 + 0.1, tg: [0, 3.5, -8.5], d: 32, az: 6, el: 16, dn: 2.5 },
  { t: T.wins8 + 0.3, tg: [0.1, 1.2, -0.5], d: 12.5, az: 10, el: 19, dn: 3, mv: 1 },                        // wins pop over their heads
  { t: T.buy8 + 0.15, tg: youTg(-0.25, 1.2, -0.3), d: 8.6, az: 17, el: 12, dn: 3, mv: 1 },                  // you buy
  { t: T.rehook + 0.5, tg: [0, 1.55, -1.6], d: 5.4, az: 0, el: 12, dn: 0.4, mv: 1 },                        // rehook: the man, in a spotlight (between you and the woman in front)
  { t: T.b10 - 0.05, tg: [0, 1.55, -1.6], d: 5.1, az: -1.5, el: 12, dn: 0.4 },
  { t: T.called + 0.6, tg: [0, 1.1, -1.0], d: 15, az: 4, el: 20, dn: -6.2, mv: 1 },                         // he called it: the circle above the chart
  { t: T.b11 - 0.05, tg: [0, 1.1, -1.0], d: 16, az: 2, el: 19, dn: -6.2 },
  { t: T.top11 + 0.35, tg: [2.3, 1.6, -2.2], d: 25, az: 5, el: 13, dn: -6.2, mv: 1 },                      // 412 pumps: wider, the river chart crashes behind
  { t: T.b12 - 0.05, tg: [2.5, 1.6, -2.2], d: 26, az: 7, el: 13, dn: -6.2 },
  { t: T.bridge + 0.5, tg: [0, 1.0, -0.62], d: 8.5, az: 5, el: 27, dn: 2.6, mv: 1 },                        // the cups lift again: empty
  { t: T.b13 - 0.05, tg: [0, 1.0, -0.62], d: 9, az: 3, el: 27, dn: 2.6 },
  { t: T.chat13 + 0.5, tg: youTg(0, 1.3, 0), d: 9.2, az: 27, el: 11, dn: 3.5, mv: 1 },                      // your phone goes red; the candles sink behind you
  { t: T.maybe1 + 0.7, tg: youTg(-1.6, 1.6, -0.5), d: 15.5, az: 12, el: 10, dn: 6.2, mv: 1 },              // you alone; the team walks off; the last card
  { t: DUR + 0.4, tg: youTg(-1.9, 1.6, -0.5), d: 17, az: 10, el: 10, dn: 6.2 },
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
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 1.6), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, the word, labels, boards, the last card)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null, brdEl = null, wrdEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl && e !== brdEl && e !== wrdEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }      // screen positions are written as if there were no word
let YMIN = SH ? 700 : 540;                                                     // updated every frame with SH (text: word lifts it)
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);   // a label pinned to a point in the world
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
.pump{width:920px;box-sizing:border-box;padding:24px 26px 20px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:30px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.pump .t{font:700 22px/1 'Inter',sans-serif;letter-spacing:.24em;text-transform:uppercase;color:#FFD27A;}
.pump svg{display:block;margin:14px auto 0;overflow:visible;}
.pump .src{margin-top:10px;font:500 19px/1.25 'Inter',sans-serif;letter-spacing:.03em;color:rgba(255,255,255,.66);}
.zero{z-index:4;}
`; document.head.appendChild(stl); }
const chip = mk('chip', '');
const youTag = mk('tag am', 'you');
const leftTag = mk('tag big', 'LEFT?'), rightTag = mk('tag big', 'RIGHT?');
const winTag = mk('tag gr big', 'WIN!');
const emptyTags = [0, 1].map(() => mk('tag grey', 'empty<span class="x"> ✕</span>'));
const handTag = mk('tag am', 'in his hand');
const teamTag = mk('tag rd', 'his team'), lookTag = mk('tag rd', 'lookout');
const zeroBoard = mk('board zero', '<div class="t">your real chance</div><div class="row"><b>0</b></div><div class="src">UK Gambling Commission: “rigged … no actual chance to win”</div>');
const zeroSrc = zeroBoard.querySelector('.src');
const callTag = mk('tag am', 'BUY NOW!');
const BUB = ['up big!', "I'm in!", 'still early!', 'huge win!', 'going up!'];     // chat brags, no figures
const bubTags = TEAM.map((m, i) => mk('tag gr', BUB[i]));
const buyTag = mk('tag am', 'BUY ✓');
const rehookChip = mk('chip am', 'who bought first?');
const callerTag = mk('tag am', 'he called it');
const teamBuy = mk('tag grey', 'his team bought first'), topTag = mk('tag am', 'bought the top');
const lateTag = mk('tag rd', 'too late');
const cupsEmpty = mk('tag grey', 'empty again<span class="x"> ✕</span>');
// the chart panel (S10-S11): the same price path as the river candles
const PW = 860, PHt = 300, px = i => 30 + i * (PW - 60) / (NC - 1), py = v => PHt - 18 - v * (PHt - 56) / 19;
const PUMP = mk('pump', `<div class="t">a chat pump</div><svg width="${PW}" height="${PHt + 40}" viewBox="0 0 ${PW} ${PHt + 40}">
<line x1="10" y1="${PHt - 10}" x2="${PW - 10}" y2="${PHt - 10}" stroke="rgba(255,255,255,.25)" stroke-width="3"/>
<g class="call"><line x1="${px(CALLI)}" y1="18" x2="${px(CALLI)}" y2="${PHt - 10}" stroke="#F7A600" stroke-width="4" stroke-dasharray="12 9"/><text x="${px(CALLI)}" y="10" fill="#F7A600" font-family="Inter" font-weight="800" font-size="24" text-anchor="middle" letter-spacing="3">THE CALL</text></g>
<polyline class="ln" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" points=""/>
<g class="ins">${[15, 16, 17].map(i => `<circle cx="${px(i)}" cy="${py(CL[i][1])}" r="11" fill="#F7A600"/>`).join('')}<text x="${px(16)}" y="${py(CL[16][1]) + 46}" fill="#F7A600" font-family="Inter" font-weight="800" font-size="23" text-anchor="middle">they buy</text></g>
<g class="you"><circle cx="${px(20)}" cy="${py(CL[20][1])}" r="13" fill="#fff" stroke="#F7A600" stroke-width="5"/><text x="${px(20) - 26}" y="${py(CL[20][1]) + 8}" fill="#FFFFFF" font-family="Inter" font-weight="800" font-size="23" text-anchor="end">you buy</text></g>
<g class="sel">${[0, 1, 2].map(k => `<path d="M ${px(PEAKI) + 20 + k * 26} ${py(18.5) - 10} l 0 30 l -9 -11 m 9 11 l 9 -11" stroke="#FF5A4E" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}<text x="${px(PEAKI) + 46}" y="${py(18.5) - 22}" fill="#FF5A4E" font-family="Inter" font-weight="800" font-size="23" text-anchor="middle">they sell</text></g>
<g class="tm"><text x="${px(PEAKI) + 78}" y="${py(12)}" fill="#FFC84A" font-family="JBM" font-weight="800" font-size="27" text-anchor="start">top: 18 s</text><text x="${px(PEAKI) + 78}" y="${py(12) + 32}" fill="rgba(255,255,255,.75)" font-family="Inter" font-weight="700" font-size="21" text-anchor="start">after the call</text>
<text x="${px(26)}" y="${py(2.1) - 30}" fill="rgba(255,255,255,.85)" font-family="Inter" font-weight="700" font-size="21" text-anchor="middle">3½ min: below the start</text></g>
</svg><div class="src">a drawing · the times are from one pump, Nov 2018 · Xu &amp; Livshits, USENIX Security 2019</div>`);
const pT = PUMP.querySelector('.t'), pLn = PUMP.querySelector('.ln'), pCall = PUMP.querySelector('.call'), pIns = PUMP.querySelector('.ins'), pYou = PUMP.querySelector('.you'), pSel = PUMP.querySelector('.sel'), pTm = PUMP.querySelector('.tm'), pSrc = PUMP.querySelector('.src');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (wrdEl) { const w = wrdEl.querySelector('.f').offsetWidth; if (w > 960) wrdEl.querySelectorAll('span').forEach(s => { s.style.fontSize = (210 * 960 / w).toFixed(1) + 'px'; }); }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
  for (const e of [zeroSrc, pSrc]) if (e.scrollWidth > 720) e.style.fontSize = (19 * 720 / e.scrollWidth).toFixed(1) + 'px';
}
const foot = document.getElementById('foot');
foot.textContent = "Street game: UK Gambling Commission 2022; berlin.de 2022; London Centric 2024. Pumps: Xu & Livshits,\nUSENIX Security 2019 (412 pumps, 2018-19); Hamrick et al. 2021. A picture, not financial advice.";
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setAttr = (e, k, v) => { if (e.getAttribute(k) !== v) e.setAttribute(k, v); };
const vis = (e, o) => { const s = o.toFixed(3); if (e.style.opacity !== s) e.style.opacity = s; };

// where everyone stands at time t (the team and the man walk off with the box at the end)
const leaveU = t => c01((t - T.leave) / 9.0);
const leaveDX = (t, k) => { const tt = t - T.leave - k * 0.12; return tt <= 0 ? 0 : -1.5 * tt; };
function teamPos(m, k, t) { const dx = leaveDX(t, k + 1); return [m.x + dx, m.z + (dx ? -0.6 * c01(-dx / 2) : 0), dx !== 0]; }
function manPos(t) { const dx = leaveDX(t, 0); return [MAN[0] + dx, MAN[1] + (dx ? 0.5 * c01(-dx / 2) : 0), dx !== 0]; }

function updateUI(t) {
  SH = shAt(t); YMIN = SH0 ? 540 + 160 * SH / SH0 : 540;
  updateCaption(t);
  if (wrdEl) { const u = seg(t, T.wordOut, T.wordOut + 0.42); place(wrdEl, W / 2, 318 - 150 * eio(u), 1 - u, 1 - 0.32 * eio(u)); }
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  const cs = cupState(t);
  // you
  putW(youTag, proj(YOU[0] + 0.62, 1.15, YOU[1] + 0.1), Math.max(win(t, -1, T.turn, 0.01, 0.25), win(t, T.chance6 - 0.1, T.b7, 0.2, 0.2), win(t, T.leave + 1.2, DUR + 1, 0.4, 0.1)), 1);
  // LEFT? RIGHT? over the cups in the left and right slots
  { const sl = [0, 2].map(s => SLOTX[s]);
    putW(leftTag, proj(sl[0] - 0.3, BOXH + 0.85, CZ), win(t, T.left1, T.turn + 0.1, 0.12, 0.25), pop(t, T.left1));
    putW(rightTag, proj(sl[1] + 0.3, BOXH + 0.85, CZ), win(t, T.right1, T.turn + 0.1, 0.12, 0.25), pop(t, T.right1)); }
  { const w = TEAM[0]; putW(winTag, proj(w.x, 2.75, w.z), win(t, T.beat2 + 0.2, T.beat2 + 1.6, 0.12, 0.25), pop(t, T.beat2 + 0.2)); }
  // empty, empty, empty; the ball in his hand
  [0, 2].forEach((s, k) => { const ci = [0, 1, 2].find(i => Math.abs(cs[i][0] - SLOTX[s]) < 0.01) ?? s; const t0 = T.neither + 0.15 + 0.45 * k;
    putW(emptyTags[k], proj(cs[ci][0], BOXH + 0.62 + cs[ci][2], CZ), win(t, t0, T.reveal - 0.1, 0.12, 0.2), pop(t, t0)); });
  { const h = handPos(t, 1); putW(handTag, proj(h[0], h[1] + 0.42, h[2]), win(t, T.reveal + 0.3, T.b5 + 0.4, 0.15, 0.25), pop(t, T.reveal + 0.3)); }
  // his team
  putW(teamTag, proj(-0.3, 2.95, -0.9), win(t, T.his5 - 0.05, T.b6 + 0.2, 0.15, 0.25), pop(t, T.his5 - 0.05));
  putW(lookTag, proj(LOOK[0], 2.6, LOOK[1]), win(t, T.team, T.b6 + 0.2, 0.15, 0.25), pop(t, T.team));
  // your real chance: 0
  put(zeroBoard, W / 2, 700, win(t, T.regulator - 0.05, T.b7 - 0.05, 0.25, 0.25), pop(t, T.regulator - 0.05) * (1 + 0.07 * win(t, T.zero, T.zero + 0.3, 0.08, 0.2)));
  // the chat: BUY NOW over the man, wins over his team, BUY over you
  { const mp = manPos(t); putW(callTag, proj(mp[0], 2.7, mp[1]), win(t, T.pumping - 0.1, T.rehook, 0.12, 0.25), pop(t, T.pumping - 0.1)); }
  TEAM.forEach((m, i) => { const p = teamPos(m, i, t), t0 = T.posting + i * 0.17;
    putW(bubTags[i], proj(p[0], 2.6 + 0.18 * (i % 2), p[1]), win(t, t0, T.rehook - 0.3, 0.12, 0.2), pop(t, t0)); });
  { const sold = t >= T.sell; setTxt(teamBuy, sold ? 'his team sells ▼' : 'his team bought first'); setCls(teamBuy, sold ? 'abs tag rd' : 'abs tag grey');
    putW(teamBuy, proj(-1.25, 2.75, -1.0), win(t, T.before10, T.n412 - 0.15, 0.15, 0.25), pop(t, T.before10) * (sold ? pop(t, T.sell) : 1)); }
  putW(buyTag, proj(YOU[0], 2.55, YOU[1]), win(t, T.buy8 + 0.02, T.rehook - 0.2, 0.12, 0.2), pop(t, T.buy8 + 0.02));
  // rehook, he called it, they sell into you
  put(rehookChip, W / 2, 412, win(t, T.rehook - 0.02, T.b10 + 0.1, 0.18, 0.2), pop(t, T.rehook - 0.02));
  { const mp = manPos(t); putW(callerTag, proj(mp[0], 3.05, mp[1]), win(t, T.called, T.n412 - 0.15, 0.15, 0.25), pop(t, T.called)); }
  putW(topTag, proj(YOU[0] + 0.78, 1.25, YOU[1] + 0.1), win(t, T.into, T.b11 + 0.2, 0.15, 0.25), pop(t, T.into));
  // the chart panel
  { const o = win(t, T.b10 + 0.15, T.b12 - 0.15, 0.3, 0.3);
    if (o > 0.001) {
      let n = 0; for (let i = 0; i < NC; i++) { if (t >= panelT(i)) n = i + 1; }
      const pts = []; for (let i = 0; i < n; i++) { if (i === 0) pts.push(`${px(0).toFixed(1)},${py(CL[0][0]).toFixed(1)}`); pts.push(`${px(i).toFixed(1)},${py(CL[i][1]).toFixed(1)}`); }
      setAttr(pLn, 'points', pts.join(' '));
      vis(pCall, seg(t, T.call10 - 0.05, T.call10 + 0.2)); vis(pIns, seg(t, T.before10, T.before10 + 0.25)); vis(pYou, seg(t, T.into, T.into + 0.2)); vis(pSel, seg(t, T.sell, T.sell + 0.2)); vis(pTm, seg(t, T.minutes, T.minutes + 0.3) );
      setTxt(pT, t < T.n412 ? 'a chat pump' : '412 pumps tracked · chat channels · 2018-19');
      put(PUMP, W / 2, 1185, o, pop(t, T.b10 + 0.15) * (1 + 0.04 * win(t, T.n412, T.n412 + 0.3, 0.08, 0.2)));
    } else vis(PUMP, 0); }
  // chips
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.trading2, T.why + 0.4, 'in trading'], [T.chat7, T.b8 + 0.4, 'a chat · a coin pumping'], [T.n412, T.top11 + 0.9, 'researchers tracked 412 pumps']]) { const o = win(t, a, b, 0.2, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) { setTxt(chip, ct); setCls(chip, ct === 'in trading' ? 'abs chip am' : 'abs chip'); } put(chip, W / 2, 472, co, cp);
  // the hit: empty again; too late
  putW(cupsEmpty, proj(0, BOXH + 1.25, CZ), win(t, T.gone12, T.b13 + 0.5, 0.15, 0.25), pop(t, T.gone12));
  putW(lateTag, proj(YOU[0], 2.4, YOU[1]), win(t, T.tops13 + 0.1, T.maybe1 - 0.1, 0.15, 0.25), pop(t, T.tops13 + 0.1));
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 760, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

// the man's hands: on the cups he slides or lifts; the right one opens with the ball at the reveal
function handPos(t, s) {
  const cs = cupState(t), mp = manPos(t);
  if (mp[2]) return [mp[0] + s * 0.32, 1.05, mp[1] + 0.42];                          // walking off with the box
  const rest = [s * 0.55, BOXH + 0.12, CZ - 0.28];
  if (s > 0 && t >= T.reveal - 0.3 && t < T.b5 + 0.5) { const u = eio(seg(t, T.reveal - 0.3, T.reveal + 0.1)) * (1 - eio(seg(t, T.b5 + 0.1, T.b5 + 0.5))); return [lerp(rest[0], 0.36, u), lerp(rest[1], 1.36, u), lerp(rest[2], -1.1, u)]; }
  // a cup he is sliding or lifting: the left hand takes the leftmost moving cup, the right hand the rightmost
  const busy = cs.map((c, i) => ({ i, c })).filter(o => o.c[3] || o.c[2] > 0.02).sort((a, b) => a.c[0] - b.c[0]);
  const mine = busy.length ? (s < 0 ? busy[0] : busy[busy.length - 1]) : null;
  if (mine && (busy.length > 1 || (s < 0) === (mine.c[0] < 0.01))) { const c = mine.c; return [c[0] + s * 0.02, BOXH + CUPH + 0.1 + c[2], c[1] - 0.04]; }
  return [rest[0] + 0.03 * Math.sin(t * 2.1 + s), rest[1] + 0.02 * Math.sin(t * 3 + s), rest[2]];
}
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0), _qa = new THREE.Quaternion();

// ───────────────────────── one frame
const _m4 = new THREE.Matrix4();
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  const chat = win(t, T.chat7 - 0.2, T.maybe1 + 0.6, 0.3, 0.5);

  // the cups and the ball
  const cs = cupState(t);
  cups.forEach((g, i) => { const c = cs[i], mp = manPos(t); if (mp[2]) { g.position.set(mp[0] + SLOTX[i] * 0.9, 1.05 + 0.02 * i, mp[1] + 0.42); } else g.position.set(c[0], BOXH + 0.03 + c[2], c[1]); g.rotation.z = c[3] ? 0.06 * Math.sin(t * 30) : 0; });
  { let bp = null, glow = 0;
    if (t < T.palm) { const c = cs[BALLCUP]; if (c[2] > 0.06) bp = [c[0], BOXH + 0.1, c[1]]; }
    else if (t >= T.reveal && t < T.b5 + 0.45) { const h = handPos(t, 1); bp = [h[0], h[1] + 0.15, h[2]]; glow = seg(t, T.reveal, T.reveal + 0.3) * (1 - seg(t, T.b5 + 0.1, T.b5 + 0.45)); }
    ball.visible = !!bp; ballGlow.material.opacity = 0.55 * glow; if (bp) { ball.position.set(...bp); ballGlow.position.set(...bp); ball.scale.setScalar(1 + 0.25 * glow); } }
  // the box (it leaves with the man)
  { const mp = manPos(t); if (mp[2]) { boxG.position.set(mp[0], 0.55, mp[1] + 0.55); boxG.scale.setScalar(0.55); } else { boxG.position.set(BOX[0], 0, BOX[1]); boxG.scale.setScalar(1); } }
  // the man and his arms
  { const mp = manPos(t); man.position.set(mp[0], mp[2] ? Math.abs(Math.sin(t * 9)) * 0.07 : 0.02 * Math.sin(t * 2.4), mp[1]);
    man.rotation.y = mp[2] ? Math.PI : faceTo(MAN[0], MAN[1], 0, 2) + 0.08 * Math.sin(t * 0.9); man.rotation.z = mp[2] ? -0.05 : 0;
    for (const a of arms) { const sh = mp[2] ? [mp[0] - a.s * 0.0, 1.22, mp[1] + a.s * 0.3] : SHOULDER(a.s); const h = handPos(t, a.s); _a.set(...sh); _b.set(...h); const L = _a.distanceTo(_b);
      a.sl.position.copy(_a); a.sl.scale.set(1, Math.max(0.05, L - 0.06), 1); _qa.setFromUnitVectors(_up, _b.clone().sub(_a).normalize()); a.sl.quaternion.copy(_qa); a.hd.position.copy(_b); } }
  // his team (the man in green cheers at beat 2; everyone bobs on their phone in the chat; they walk off together at the end)
  TEAM.forEach((m, i) => { const p = teamPos(m, i, t), g = m.g, ph = g.userData.ph;
    const cheer = i === 0 ? win(t, T.beat2 + 0.15, T.beat2 + 1.5, 0.05, 0.2) : 0, hop = i === 0 ? Math.abs(Math.sin((t - T.beat2) * 9)) * 0.22 * cheer : 0;
    const post = win(t, T.posting + i * 0.17, T.rehook - 0.2, 0.1, 0.3) * Math.abs(Math.sin(t * 7 + ph)) * 0.1;
    g.position.set(p[0], hop + post + (p[2] ? Math.abs(Math.sin(t * 9 + ph)) * 0.07 : 0), p[1]);
    g.rotation.y = p[2] ? Math.PI : m.g.userData.face + 0.06 * Math.sin(t * 1.1 + ph); g.rotation.z = p[2] ? -0.05 : 0.02 * Math.sin(t * 1.3 + ph);
    m.cheer.visible = cheer > 0.3 || (p[2] && i === 1 && Math.sin((t - T.leave) * 2.2) > 0.4);
    m.phone.ph.visible = chat > 0.3 && !p[2]; m.phone.sc.material.color.setHex(t > T.sell ? 0xFF7A6E : 0x7FD3FF); });
  { const dx = leaveDX(t, 0) * 1.4; lookout.rotation.y = dx ? Math.PI : lookout.userData.face + 0.5 * Math.sin(t * 0.7) - 0.2; lookout.position.set(LOOK[0] + dx, dx ? Math.abs(Math.sin(t * 9)) * 0.07 : 0, LOOK[1]); }
  redRings.forEach((r, i) => { const src = i < TEAM.length ? teamPos(TEAM[i], i, t) : [lookout.position.x, LOOK[1]]; r.position.set(src[0], 0.04, src[1]); r.scale.setScalar(1 + 0.1 * Math.sin(t * 6 + i)); });
  RING_RED.opacity = 0.85 * win(t, T.his5 - 0.05, T.b6 + 0.3, 0.2, 0.4);
  // you
  { const sad = seg(t, T.tops13, T.tops13 + 0.6);
    youG.position.set(YOU[0], Math.abs(Math.sin(t * 9)) * 0.08 * win(t, T.buy8, T.buy8 + 0.7, 0.05, 0.2), YOU[1]);
    youG.rotation.y = youG.userData.face + 0.1 * Math.sin(t * 0.8) - 0.5 * seg(t, T.leave + 0.4, T.leave + 1.6); youG.rotation.z = -0.06 * sad;
    youPhone.ph.visible = chat > 0.3; youPhone.sc.material.color.setHex(t > T.tops13 ? 0xFF5A4E : t > T.buy8 ? 0x3BE08E : 0x7FD3FF);
    youRing.position.set(YOU[0], 0.05, YOU[1]); youRing.scale.setScalar(1.15 + 0.08 * Math.sin(t * 5));
    YOU_MAT.emissiveIntensity = 0.12 + 0.5 * night; youLight.position.set(YOU[0] + 0.3, 3.4, YOU[1] + 0.6); youLight.intensity = 24 * night; }
  // the spotlight on the man (rehook)
  { const mp = manPos(t); spot.position.set(mp[0], 3.75, mp[1]); spot.material.opacity = 0.08 * win(t, T.rehook - 0.1, T.b10 + 0.4, 0.3, 0.4); spot.visible = spot.material.opacity > 0.005; }
  // tourists
  for (const w of WALK) { let x = w.x0 + w.dir * w.v * t; x = ((x + 48) % 96 + 96) % 96 - 48; w.g.position.set(x, Math.abs(Math.sin(t * 8.5 + w.x0)) * 0.07, w.z); w.g.rotation.z = -0.05; }
  VIEW.forEach((g, i) => { g.rotation.z = 0.02 * Math.sin(t * 0.9 + i); });
  boats.forEach(b => { let x = b.x0 + b.v * t; b.m.position.set(x, RIVER_Y, b.z); b.m.rotation.y = b.v > 0 ? 0 : Math.PI; });
  // the river chart
  { const dy = sink(t);
    candles.forEach((c, i) => { const ti = candleT(i), a = back(seg(t, ti, ti + 0.3)); c.m.visible = t > ti && dy > -33.9; if (!c.m.visible) return;
      const h = Math.max(0.3, (CHY - RIVER_Y + 0.85 * c.c) * a); c.m.scale.set(1, h, 1); c.m.position.set(c.x, RIVER_Y + dy + h / 2, CHZ); });
    callBeam.position.set(CX0 + CALLI * CDX, 14, CHZ); callBeam.material.opacity = 0.55 * win(t, T.call10 - 0.05, T.b12, 0.2, 0.5); callBeam.visible = callBeam.material.opacity > 0.01;
    insiderDots.forEach(d => { const o = win(t, T.before10, T.b12, 0.15, 0.4); d.m.visible = o > 0.01; d.m.scale.setScalar(Math.max(0.001, back(seg(t, T.before10, T.before10 + 0.3)) * o)); d.m.position.set(CX0 + d.i * CDX, CHY + dy + 0.85 * CL[d.i][1] + 0.7, CHZ); });
    { const o = win(t, T.buy8, T.b12, 0.15, 0.4); youDot.visible = o > 0.01 && t > candleT(20); youDot.scale.setScalar(Math.max(0.001, back(seg(t, T.buy8, T.buy8 + 0.3)) * o * (1 + 0.3 * win(t, T.into, T.into + 0.4, 0.1, 0.3)))); youDot.position.set(CX0 + 20 * CDX, CHY + dy + 0.85 * CL[20][1] + 0.8, CHZ); } }

  setCamera(t);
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
  const boxes = [[-210, 210, PZ - 0.32, PZ + 0.32, -1, 1.25, 'parapet'], [-210, 210, -PZ - 0.32, -PZ + 0.32, -1, 1.25, 'parapet'], [-210, 210, -4.6, 4.6, -1.2, 0.02, 'deck'], [-0.75, 0.75, BOX[1] - 0.43, BOX[1] + 0.43, 0, BOXH + 0.4, 'box']];
  for (const x of [-42, -30, -18, -6.5, 9, 21, 33, 45]) for (const s of [-1, 1]) boxes.push([x - 0.3, x + 0.3, s * PZ - 0.3, s * PZ + 0.3, 0, 7.6, 'lamp']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    const bx = boxes.slice();
    TEAM.forEach((m, i) => { const p = teamPos(m, i, t); bx.push([p[0] - 0.4, p[0] + 0.4, p[1] - 0.4, p[1] + 0.4, 0, 1.95, 'person']); });
    const mp = manPos(t); bx.push([mp[0] - 0.4, mp[0] + 0.4, mp[1] - 0.4, mp[1] + 0.4, 0, 1.95, 'person']); bx.push([YOU[0] - 0.4, YOU[0] + 0.4, YOU[1] - 0.4, YOU[1] + 0.4, 0, 1.95, 'you']);
    for (const [x0, x1, z0, z1, y0, y1, nm] of bx) if (c.x > x0 - 0.7 && c.x < x1 + 0.7 && c.z > z0 - 0.7 && c.z < z1 + 0.7 && c.y > y0 - 0.7 && c.y < y1 + 0.7) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N',
  swaps: SW.filter(s => s[1] > 0).map(s => [r3(Math.max(0, s[0])), r3(s[1])]), lifts: LIFTS.map(l => [r3(l[0]), r3(l[1])]),
  candles: CL.map((c, i) => [r3(candleT(i)), c[1] >= c[0] ? 1 : 0]), call: CALLI, peak: PEAKI,
  sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 210px Figtree', '900 96px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '700 21px Inter', '800 23px Inter', '800 24px Inter', '500 19px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '700 24px Inter'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
