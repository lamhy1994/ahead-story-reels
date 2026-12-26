// The Highest Guess (episode 98, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: an auction at a summer fair. A wooden stage with an auctioneer at a lectern, a glass jar of coins on a pedestal,
// a big board behind; fifteen bidders in front hold up cards, you (amber) among them. Frame 0: cards are flying up, every card has its number;
// the gavel falls on 'won': SOLD to you at $10. Beat 2 (1.5 s): the lid pops, coins jump out, the jar is counted: $8 inside; −$2 over you.
// The turn: the board flips to a price chart, the jar becomes a coin, the crowd argues (worth more! worth less!). 'Here's why': down to the jar;
// three more jars, $8 each. Everyone's guesses over their heads and on a number line: average $5. Rehook: the winning bid, $10, beyond the $8 line.
// The best guess loses, the highest wins. Then the stage changes meaning: the jar is a coin again; the high guessers step up and buy, the rest
// walk away; the guesses spread and the price on the board jumps. The most disputed shares: 9.5% a year less (bars). Golden light: the jar is
// handed to you, the highest guess, and turns into the coin in your hands; the board dips. At sunset the crowd leaves and you stand alone.
import * as THREE from 'three';
import { SKIN, rng, GB, M, person, bushTree, armsUp, bunting, ferrisWheel, MAT, GOLD, BIGCOIN } from './kit.js';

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
const R = rng(20261298);
const OPEN = Object.assign({ words: 'wrong', text: 'word', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
// text: word -> one giant word (WORD in script.py) holds the top band from frame 0 until the first sentence ends (T.wordOut), then lifts away;
// SH eases from 160 to 0 with it, so the captions and top labels slide back up (episode 85).
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, WRD = OPEN.text === 'word' ? (TIM.word || null) : null;
const SH0 = (BAN || BRD || WRD) ? 160 : 0; let SH = SH0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  won: wt(1, 'won') - 0.08, auction1: wt(1, 'auction,') - 0.08, not1: wt(1, 'not') - 0.08, lucky1: wt(1, 'lucky') - 0.08, day1: wt(1, 'day.') - 0.08,
  turn: S(2) - 0.05, trading2: wt(2, 'trading,') - 0.08, buy2: wt(2, 'buy') - 0.08, coin2: wt(2, 'coin') - 0.08, arguing: wt(2, 'arguing') - 0.08,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, jars: wt(4, 'jars') - 0.08, eight: wt(4, 'eight') - 0.08, each4: wt(4, 'each.') - 0.08,
  b5: S(5) - 0.05, average: wt(5, 'average') - 0.08, guess5: wt(5, 'guess') - 0.08, five: wt(5, 'five.') - 0.08,
  rehook: S(6) - 0.05, winning: wt(6, 'winning') - 0.08, bids: wt(6, 'bids') - 0.08, averaged: wt(6, 'averaged') - 0.08, ten: wt(6, 'ten.') - 0.08,
  b7: S(7) - 0.05, best: wt(7, 'best') - 0.08, guess7: wt(7, 'guess.') - 0.08, picks: wt(7, 'picks') - 0.08, highest7: wt(7, 'highest.') - 0.08,
  b8: S(8) - 0.05, coin8: wt(8, 'coin,') - 0.08, rates: wt(8, 'rates') - 0.08, highest8: wt(8, 'highest') - 0.08, buys: wt(8, 'buys') - 0.08,
  b9: S(9) - 0.05, rest: wt(9, 'rest') - 0.08, stay: wt(9, 'stay') - 0.08, out9: wt(9, 'out.') - 0.08,
  b10: S(10) - 0.05, disagree: wt(10, 'disagree,') - 0.08, worse10: wt(10, 'worse') - 0.08, gets: wt(10, 'gets.') - 0.08,
  b11: S(11) - 0.05, american: wt(11, 'American') - 0.08, disputed: wt(11, 'disputed') - 0.08, nine: wt(11, 'nine') - 0.08, worse11: wt(11, 'worse.') - 0.08,
  b12: S(12) - 0.05, jar12: wt(12, 'jar') - 0.08, goes: wt(12, 'goes') - 0.08, highest12: wt(12, 'highest') - 0.08,
  b13: S(13) - 0.05, your13: wt(13, 'your') - 0.08, coin13: wt(13, 'coin.') - 0.08,
  maybe1: wt(14, 'Maybe', 0) - 0.1, lucky14: wt(14, 'lucky') - 0.08, maybe2: wt(14, 'Maybe', 1) - 0.1, highest14: wt(14, 'highest') - 0.08, room: wt(14, 'room.') - 0.08,
  end: E(14),
};
T.sold = T.won + 0.12;                                                // the gavel comes down just after 'won'
T.beat2 = 1.5;                                                        // the lid pops, coins jump out, the jar is counted: $8 inside
T.use = T.end + 0.3;
T.wordOut = E(1) + 0.1;                                               // text: word -> the giant word lifts away when the first sentence ends
T.leave = T.maybe1 - 0.2;                                             // the last bidders walk off
T.fly = T.jar12 + 0.05;                                               // the jar flies from the pedestal to you
const shAt = t => WRD ? SH0 * (1 - eio(seg(t, T.wordOut, T.wordOut + 0.45))) : SH0;
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 90, 520);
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
// one afternoon at the fair: bright through the auction and the market, golden when the jar is handed to you, sunset on the last line
const SKY = [[0, 'DAY'], [T.b12 - 0.6, 'DAY'], [T.jar12 + 0.6, 'GOLDEN'], [T.b13 + 0.8, 'GOLDEN'], [T.maybe1 + 0.3, 'SUNSET'], [DUR + 1, 'SUNSET']];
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

// ───────────────────────── the fair: a lawn, a stage at the back (z < -4.4), the crowd in front of it, a Ferris wheel and stalls behind
const grass = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x7DBA5E })); grass.receiveShadow = true; scene.add(grass);
const STX = 3.4, STZ0 = -8.4, STZ1 = -4.4, STH = 0.9;
const st = new GB();
st.box(80, 0.02, 7, 0xC9B98E, 0, 0.01, -1.0);                                                         // a worn path of trodden grass in front of the stage
st.box(STX * 2, STH, STZ1 - STZ0, 0xB98A55, 0, STH / 2, (STZ0 + STZ1) / 2);                           // the stage
st.box(STX * 2 + 0.2, 0.08, STZ1 - STZ0 + 0.2, 0x8E643A, 0, STH + 0.04, (STZ0 + STZ1) / 2);          // its boards' edge
for (let i = -6; i <= 6; i++) st.box(0.03, 0.02, STZ1 - STZ0, 0x9A7044, i * 0.52, STH + 0.085, (STZ0 + STZ1) / 2);   // plank lines
st.box(STX * 2, 0.32, 0.06, 0xD8302C, 0, STH - 0.2, STZ1 + 0.03);                                     // a red skirt along the front
for (let k = 0; k < 2; k++) st.box(1.6, 0.3 * (k + 1), 0.5, 0x9A7044, 0, 0.15 * (k + 1), STZ1 + 0.75 - k * 0.45);   // steps up in the middle
// the board behind: posts, a wooden frame (its face is a canvas, drawn below)
const BX = 0, BY = 4.3, BZ = -8.15, BW = 6.4, BH = 3.7;
for (const s of [-1, 1]) st.box(0.24, BY + BH / 2 + 0.3, 0.24, 0x7A5432, s * (BW / 2 + 0.2), (BY + BH / 2 + 0.3) / 2, BZ - 0.1);
st.box(BW + 0.6, 0.26, 0.3, 0x8E643A, BX, BY + BH / 2 + 0.13, BZ); st.box(BW + 0.6, 0.26, 0.3, 0x8E643A, BX, BY - BH / 2 - 0.13, BZ);
st.box(0.26, BH + 0.5, 0.3, 0x8E643A, BX - BW / 2 - 0.13, BY, BZ); st.box(0.26, BH + 0.5, 0.3, 0x8E643A, BX + BW / 2 + 0.13, BY, BZ);
st.box(BW + 0.2, BH + 0.2, 0.12, 0x2A3A34, BX, BY, BZ - 0.12);
// the lectern (stage left) and the pedestal for the lot (stage right of centre)
const LEC = [-1.55, -5.0], PED = [1.0, -5.5], PEDH = 1.0;
st.box(0.9, 1.15, 0.6, 0x7A5432, LEC[0], STH + 0.575, LEC[1]); st.box(1.0, 0.08, 0.7, 0x5E3F24, LEC[0], STH + 1.19, LEC[1] - 0.04, -0.18, 0, 0); st.box(0.92, 0.18, 0.04, 0xC9A23A, LEC[0], STH + 0.85, LEC[1] + 0.31);
st.cyl(0.42, 0.5, 0.12, 14, 0xE9E2D2, PED[0], STH + 0.06, PED[1]); st.cyl(0.3, 0.34, PEDH - 0.2, 14, 0xF2ECDF, PED[0], STH + 0.12 + (PEDH - 0.2) / 2, PED[1]); st.cyl(0.46, 0.42, 0.1, 14, 0xE9E2D2, PED[0], STH + PEDH - 0.05, PED[1]);
// stalls at the sides, behind (striped awnings), and a fence line far back
{ const cols = [[0xD8302C, 0xF6F0E4], [0x2F6FB8, 0xF6F0E4], [0x3FA36A, 0xF6F0E4], [0xE8A12A, 0xF6F0E4]];
  [[-9.5, -9.5], [-12.5, -14], [9.8, -10.5], [12.5, -15.5], [-7.5, -17.5], [7.0, -19]].forEach(([x, z], i) => { const [c1, c2] = cols[i % 4];
    st.box(2.6, 1.1, 1.6, 0xC9A06A, x, 0.55, z); st.box(2.4, 0.06, 1.5, 0xE8DCC4, x, 1.12, z);
    for (const s of [-1, 1]) st.box(0.1, 2.6, 0.1, 0xEDEDED, x + s * 1.25, 1.3, z + 0.75);
    for (let k = 0; k < 6; k++) st.box(0.44, 0.06, 1.9, k % 2 ? c2 : c1, x - 1.1 + k * 0.44, 2.7, z + 0.25, 0.32, 0, 0); });
  for (let x = -40; x <= 40; x += 2.2) st.box(0.12, 1.0, 0.12, 0xF2EEE2, x, 0.5, -30); st.box(80, 0.08, 0.06, 0xF2EEE2, 0, 0.85, -30); }
const stM = st.mesh(); scene.add(stM);
// the board's face: a canvas (the lot first, a price chart from the turn)
const bcv = document.createElement('canvas'); bcv.width = 1024; bcv.height = 592; const bctx = bcv.getContext('2d');
const btx = new THREE.CanvasTexture(bcv); btx.colorSpace = THREE.SRGBColorSpace; btx.anisotropy = 4;
const boardFace = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), new THREE.MeshBasicMaterial({ map: btx, toneMapped: false })); boardFace.position.set(BX, BY, BZ + 0.0); scene.add(boardFace);
// the price on the board (index 0..1 along the chart -> price in board units 0..1)
const PRICE = [0.18, 0.2, 0.19, 0.24, 0.27, 0.25, 0.31, 0.35, 0.33, 0.4, 0.44, 0.42, 0.5, 0.55, 0.53, 0.6, 0.66, 0.63, 0.72, 0.8, 0.86, 0.83, 0.92, 0.95];
let boardKey = '';
function drawBoard(mode, u, mid, dip) {
  const key = mode + (u * 40 | 0) + '|' + (mid * 20 | 0) + '|' + (dip * 20 | 0); if (key === boardKey) return; boardKey = key;
  const g = bctx, Wc = 1024, Hc = 592; g.fillStyle = '#21352C'; g.fillRect(0, 0, Wc, Hc);
  g.strokeStyle = 'rgba(255,255,255,0.07)'; g.lineWidth = 2; for (let x = 64; x < Wc; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, Hc); g.stroke(); } for (let y = 64; y < Hc; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(Wc, y); g.stroke(); }
  if (mode === 'lot') {
    g.fillStyle = '#FFD27A'; g.font = '700 40px Inter'; g.textAlign = 'center'; g.fillText('L O T   7', Wc / 2, 112);
    g.fillStyle = '#FFFFFF'; g.font = '800 104px Figtree'; g.fillText('JAR OF COINS', Wc / 2, 250);
    g.fillStyle = 'rgba(255,255,255,0.75)'; g.font = '700 46px Figtree'; g.fillText('sealed bids · highest bid wins', Wc / 2, 350);
    // a little jar drawing
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 6; g.beginPath(); g.roundRect(Wc / 2 - 56, 400, 112, 140, 18); g.stroke(); g.fillStyle = '#F7B500'; g.fillRect(Wc / 2 - 46, 452, 92, 80); g.fillStyle = '#D8302C'; g.fillRect(Wc / 2 - 50, 386, 100, 22);
    btx.needsUpdate = true; return;
  }
  // the chart: candles along the price path, drawn up to u
  const n = PRICE.length, x0 = 70, x1 = Wc - 60, yb = Hc - 70, yt = 70, px = i => x0 + i * (x1 - x0) / (n - 1), py = v => yb - v * (yb - yt);
  const shown = Math.max(1, Math.round(u * n));
  for (let i = 0; i < shown; i++) { let v = PRICE[i], o = i ? PRICE[i - 1] : v - 0.03; if (i === n - 1 && dip > 0) v = lerp(v, 0.55, dip);
    const up = v >= o, top = py(Math.max(o, v)), bot = py(Math.min(o, v)); g.fillStyle = up ? '#3BE08E' : '#FF5A4E';
    g.fillRect(px(i) - 13, top, 26, Math.max(6, bot - top)); g.fillRect(px(i) - 2, top - 14, 4, bot - top + 28); }
  if (mid > 0) { g.globalAlpha = mid; g.setLineDash([22, 16]); g.strokeStyle = '#FFC84A'; g.lineWidth = 7; g.beginPath(); g.moveTo(x0 - 20, py(0.3)); g.lineTo(x1 + 10, py(0.3)); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#FFC84A'; g.font = '800 40px Figtree'; g.textAlign = 'left'; g.fillText('middle guess', x0 + 300, py(0.3) + 52); g.globalAlpha = 1; }
  g.fillStyle = 'rgba(255,255,255,0.85)'; g.font = '700 38px Inter'; g.textAlign = 'left'; g.fillText('PRICE', 40, 58);
  btx.needsUpdate = true;
}
// a Ferris wheel and trees behind
const FW = ferrisWheel(13); FW.g.position.set(-17, 0, -46); FW.g.rotation.y = 0.35; scene.add(FW.g);
{ const br = rng(9801); for (let i = 0; i < 22; i++) { const x = -40 + i * 3.8 + br() * 2, z = -24 - br() * 10; if (Math.abs(x + 17) < 8) continue; const m = bushTree(5.5 + br() * 2.5, br); m.position.set(x, 0, z); m.castShadow = false; scene.add(m); }
  for (const [x, z] of [[-6.2, -2.0], [6.4, -3.0], [-7.4, 3.5], [7.6, 2.4]]) { const m = bushTree(6.2, br); m.position.set(x, 0, z); scene.add(m); } }
// bunting along the front of the stage and from the board to the side poles
scene.add(bunting([-STX - 0.3, 4.75, STZ1 + 0.2], [STX + 0.3, 4.75, STZ1 + 0.2], 18, 0.45));
const poles = new GB(); for (const s of [-1, 1]) poles.cyl(0.07, 0.09, 4.95, 6, 0xEDEDED, s * (STX + 0.3), 2.475, STZ1 + 0.2); scene.add(poles.mesh());
scene.add(bunting([-BW / 2 - 0.2, BY + BH / 2 + 0.3, BZ - 0.1], [-6.2, 3.4, -2.0], 12, 0.6)); scene.add(bunting([BW / 2 + 0.2, BY + BH / 2 + 0.3, BZ - 0.1], [6.4, 3.4, -3.0], 12, 0.6));

// ───────────────────────── the lot: a glass jar of coins with a red lid; three more jars for 'jars worth eight dollars each'; the coin (trading)
const JR = 0.26, JH = 0.56;
const coinFillG = (() => { const b = new GB(), r = rng(9802), cols = [0xF7B500, 0xE8A12A, 0xD9D2C2, 0xC98A4E, 0xF2C230];
  for (let i = 0; i < 260; i++) { const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * (JR - 0.05), y = 0.04 + r() * (JH * 0.82);
    b.add(new THREE.CylinderGeometry(0.045, 0.045, 0.014, 8), cols[i % cols.length], M(Math.cos(a) * rr, y, Math.sin(a) * rr, r() * 3, r() * 3, r() * 3)); }
  b.cyl(JR + 0.015, JR + 0.015, 0.04, 20, 0xDDE6EC, 0, 0.02, 0); b.cyl(JR * 0.98, JR * 0.98, 0.05, 20, 0xF2ECDF, 0, JH * 0.45, 0);   // the base, a paper label band
  return b.geo(); })();
const lidG = (() => { const b = new GB(); b.cyl(JR * 0.92, JR * 0.92, 0.12, 20, 0xD8302C, 0, 0.06, 0); b.cyl(JR * 0.96, JR * 0.96, 0.04, 20, 0xB8241E, 0, 0.0, 0); return b.geo(); })();
const glassM = new THREE.MeshLambertMaterial({ color: 0xDFF3FA, transparent: true, opacity: 0.2, depthWrite: false });
function makeJar() { const g = new THREE.Group(); const f = new THREE.Mesh(coinFillG, MAT); f.castShadow = true; g.add(f); const gl = new THREE.Mesh(new THREE.CylinderGeometry(JR, JR, JH, 24, 1, true), glassM); gl.position.y = JH / 2; gl.renderOrder = 2; g.add(gl); scene.add(g); return g; }
const jar = makeJar();
const lid = new THREE.Mesh(lidG, MAT); lid.castShadow = true; scene.add(lid);
const JAR_TOP = [PED[0], STH + PEDH, PED[1]];
const extraJars = [[-0.9, -4.85], [0.15, -4.8], [2.25, -4.9]].map(([x, z]) => { const g = makeJar(); const l = new THREE.Mesh(lidG, MAT); l.position.y = JH; g.add(l); g.userData = { x, z }; return g; });
// coins that jump out of the jar at beat 2 (ballistic, land on the stage)
const flyCoins = []; { const r = rng(9803); for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.016, 10), GOLD); m.castShadow = true; scene.add(m); const a = r() * Math.PI * 2, sp = 0.6 + r() * 1.0; flyCoins.push({ m, vx: Math.cos(a) * sp, vz: Math.sin(a) * sp * 0.6 + 0.35, vy: 3.2 + r() * 1.6, t0: T.beat2 + i * 0.035, spin: 6 + r() * 8 }); } }
const coinGlow = glowSprite(1.8, 0xFFD060);
// the coin: a big gold token on the pedestal (and later in your hands)
const BIG = new THREE.Mesh(BIGCOIN(0.42, 0.12), GOLD); BIG.castShadow = true; scene.add(BIG);
const bigMark = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.19, 6), new THREE.MeshLambertMaterial({ color: 0xFFE38A, emissive: 0xC08A10, emissiveIntensity: 0.4 })); BIG.add(bigMark); BIG.rotation.order = 'YXZ';

// ───────────────────────── people: the auctioneer with his gavel, fifteen bidders with cards (you among them)
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0xC98A3C];
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xD9664A, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70, 0x2F8F8A, 0x9A5A3A, 0x4A68C8, 0xC85A9A];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const faceTo = (x, z, tx, tz) => Math.atan2(-(tz - z), tx - x);
const CARD_M = new THREE.MeshLambertMaterial({ color: 0xFBF8F0 }), CARD_YOU = new THREE.MeshLambertMaterial({ color: 0xFFE3A0, emissive: 0xF7A600, emissiveIntensity: 0.25 });
function figure(o, x, z, face) { const g = new THREE.Group(), p = person(o); g.add(p); g.position.set(x, 0, z); g.rotation.y = face; scene.add(g); g.userData = { p, x, z, face, ph: hash(x * 7.3 + z * 3.1) * 6.28 }; return g; }
function addArm(g, sleeve, skin, cardM) {     // a right arm from the shoulder holding a card; rotate arm.rotation.z: -2.55 down in front, -0.3 raised
  const arm = new THREE.Group(); arm.position.set(0.04, 1.12, 0.27); g.add(arm);
  const b = new GB(); b.cyl(0.06, 0.07, 0.62, 6, sleeve, 0, 0.31, 0); b.ball(0.09, 0, skin, 0, 0.64, 0); const am = b.mesh(); am.castShadow = true; arm.add(am);
  const card = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.34, 0.44), cardM); card.position.set(0.02, 0.84, 0); card.castShadow = true; arm.add(card);
  arm.rotation.z = -2.55; return arm;
}
// the auctioneer behind the lectern (facing the crowd, +z), his gavel arm, the gavel's block on the lectern
const AUC = [LEC[0], LEC[1] - 0.62];
const auc = figure({ robe: 0x2B2F3A, skin: SKIN[2], short: 0x9A9FA6, shirt: 0xF6F0E4, tie: 0xD8302C }, AUC[0], AUC[1], faceTo(0, 0, 0, 1)); auc.position.y = STH;
const gavelArm = new THREE.Group(); gavelArm.position.set(0.02, 1.15, 0.28); auc.add(gavelArm);
{ const b = new GB(); b.cyl(0.065, 0.075, 0.6, 6, 0x2B2F3A, 0, 0.3, 0); b.ball(0.09, 0, SKIN[2], 0, 0.62, 0); b.cyl(0.025, 0.025, 0.34, 6, 0x7A4A28, 0.12, 0.66, 0, 0, 0, Math.PI / 2); b.cyl(0.07, 0.07, 0.2, 10, 0x6B3F22, 0.3, 0.66, 0, Math.PI / 2, 0, 0); gavelArm.add(b.mesh()); }
gavelArm.rotation.z = -1.2;
const blk = new GB(); blk.cyl(0.13, 0.14, 0.06, 12, 0x6B3F22, LEC[0] + 0.25, STH + 1.26, LEC[1] - 0.05); scene.add(blk.mesh());
// the bidders: rows in front of the stage, facing it; guess = the value on their card (their guess of what the jar holds, in dollars)
const BIDDERS = [
  // row 1
  { x: -2.15, z: -2.75, g: 4 }, { x: -0.75, z: -2.8, g: 6 }, { you: 1, x: 0.7, z: -2.75, g: 10 }, { x: 2.1, z: -2.7, g: 3 },
  // row 2
  { x: -2.75, z: -1.45, g: 5 }, { x: -1.4, z: -1.5, g: 7 }, { x: -0.05, z: -1.4, g: 4 }, { x: 1.35, z: -1.5, g: 8 }, { x: 2.7, z: -1.4, g: 5 },
  // row 3
  { x: -2.05, z: -0.1, g: 2 }, { x: -0.65, z: -0.15, g: 6 }, { x: 0.8, z: -0.05, g: 5 }, { x: 2.15, z: -0.1, g: 3 },
  // row 4
  { x: -1.3, z: 1.2, g: 4 }, { x: 0.45, z: 1.25, g: 6 },
];
const SPREAD = { 1: 13, 5: 15, 7: 14, 10: 12, 14: 11, 2: 20 };     // S10: the stayers' guesses after the crowd splits further (index -> new guess); the leavers drop to 1-3
const LOWER = { 0: 2, 3: 1, 4: 3, 6: 2, 8: 3, 9: 1, 11: 2, 12: 1, 13: 2 };
let you = null;
BIDDERS.forEach((m, i) => {
  const r = hash(i * 13.7 + 2.1), dress = !m.you && r > 0.62;
  m.o = m.you ? { robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 } : { robe: TOPS[i % TOPS.length], skin: SKIN[(i * 3 + 1) % 5], s: 0.94 + 0.1 * hash(i * 3.3) };
  if (!m.you) { if (dress) { m.o.dress = true; m.o.hair = HAIR[(i * 5) % 6]; } else m.o.short = HAIR[(i * 7 + 2) % 6]; }
  m.face = faceTo(m.x, m.z, m.x * 0.7, STZ1 - 1.5);
  m.gr = figure(m.o, m.x, m.z, m.face);
  m.arm = addArm(m.gr, m.o.robe, m.o.skin, m.you ? CARD_YOU : CARD_M);
  m.stay = m.g >= 6; m.cheer = armsUp(m.o.robe, m.o.skin); m.cheer.visible = false; m.gr.add(m.cheer);
  m.raise0 = m.you ? -0.25 : -0.35 + 1.1 * hash(i * 5.1 + 0.4);                           // frame 0: cards flying up across the room
  if (m.you) { m.gr.userData.p.material = YOU_MAT; you = m; }
});
const others = BIDDERS.filter(m => !m.you), stayers = BIDDERS.filter(m => m.stay && !m.you), leavers = BIDDERS.filter(m => !m.stay);
const bestM = BIDDERS.find(m => m.g === 8);
const YOU = [you.x, you.z];
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.78, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false })); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 15, 1.3); scene.add(youLight);
const youTg = (dx = 0, dy = 0, dz = 0) => () => { const p = bidderPos(you, camT); return [p[0] + dx, dy, p[1] + dz]; };
const spot = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 1.0, 7.5, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xFFE3A0, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); scene.add(spot);
// a few fairgoers strolling far behind the crowd and past the stalls
const WALK = []; { const r = rng(9804); for (let i = 0; i < 6; i++) { const dir = i % 2 ? -1 : 1, z = -11 - r() * 6, g = figure({ robe: TOPS[(i * 5 + 3) % TOPS.length], skin: SKIN[Math.floor(r() * 5)], short: HAIR[Math.floor(r() * 6)], s: 0.94 + r() * 0.1 }, 0, z, dir > 0 ? 0 : Math.PI); WALK.push({ g, dir, z, x0: -18 + i * 6.5 + r() * 3, v: 0.9 + r() * 0.35 }); } }

// where each bidder stands at time t: S8 the stayers step up to the stage, S9 the rest turn and walk away, at the end everyone leaves
function bidderPos(m, t) {
  let x = m.x, z = m.z, walking = false, face = m.face;
  if (m.stay && !m.you) { const u = eio(seg(t, T.buys - 0.3, T.buys + 0.9)); z = lerp(m.z, Math.max(m.z - 0.75, -3.55), u); walking = u > 0.02 && u < 0.98;
    const sg = Math.sign(m.x - you.x) || 1, pu = eio(seg(t, T.b12 - 0.45, T.b12 + 0.45)); x += 1.7 * pu * sg; z += 0.5 * pu; if (pu > 0.02 && pu < 0.98) { walking = true; face = faceTo(0, 0, sg, 0.3); }   // the crowd parts for the jar
    const tl = t - (T.leave + 0.1 * (BIDDERS.indexOf(m) % 6)); if (tl > 0) { const d = Math.min(tl * 1.3, 12); x += d * sg; z += d * 0.35; walking = d < 12; face = faceTo(0, 0, sg, 0.35); } }
  if (!m.stay) { const tt = t - (T.rest + 0.12 * (BIDDERS.indexOf(m) % 5)), sg = Math.sign(m.x || 1); if (tt > 0) { const d = Math.min(tt * 1.3, 40); z = m.z + d * 0.45; x = m.x + d * 0.9 * sg; walking = d < 40; face = faceTo(0, 0, 0.9 * sg, 0.45); } }
  return [x, z, walking, face];
}
let camT = 0;

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame the target sits)
const CAM = [
  { t: 0, tg: [0.05, 1.3, -3.7], d: 19.5, az: 9, el: 27, dn: 0.6 },                                         // frame 0: the crowd's cards flying up, the stage, the jar
  { t: T.beat2 - 0.2, tg: [0.25, 1.5, -4.1], d: 16.8, az: 8, el: 25, dn: 0.4 },                            // pushing in (picture: action)
  { t: T.turn - 0.1, tg: [0.4, 1.6, -4.4], d: 15.2, az: 7, el: 23, dn: 0.4 },
  { t: T.trading2 + 0.6, tg: [0.0, 3.6, -7.4], d: 18.0, az: 2, el: 12, dn: 0.2, mv: 1 },                   // the turn: the board flips to a price chart
  { t: T.arguing - 0.1, tg: [0.3, 2.6, -5.6], d: 13.5, az: 9, el: 15, dn: 1.6, mv: 1 },                    // the jar is a coin, the crowd argues
  { t: T.why - 0.05, tg: [0.3, 2.4, -5.4], d: 13.0, az: 11, el: 15, dn: 1.6 },
  { t: T.why + 0.65, tg: [PED[0], 2.2, PED[1]], d: 4.9, az: 10, el: 21, dn: 0.8, mv: 1 },                  // 'here's why': down to the jar
  { t: T.jars + 0.45, tg: [0.6, 1.5, -5.0], d: 8.2, az: 4, el: 17, dn: 1.4, mv: 1 },                       // three more jars, $8 each
  { t: T.b5 - 0.05, tg: [0.6, 1.5, -5.0], d: 8.6, az: 2, el: 17, dn: 1.4 },
  { t: T.average + 0.45, tg: [0.2, 1.6, -1.6], d: 12.8, az: 9, el: 33, dn: -4.6, mv: 1 },                  // everyone's guess; the number line below
  { t: T.rehook - 0.05, tg: [0.25, 1.6, -1.7], d: 12.2, az: 7, el: 33, dn: -4.6 },
  { t: T.ten + 0.1, tg: youTg(0.1, 1.6, 0.3), d: 10.6, az: 13, el: 28, dn: -4.8, mv: 1 },                  // rehook: the winning bid, $10: you
  { t: T.b7 + 0.2, tg: youTg(0.2, 1.6, 0.4), d: 10.8, az: 11, el: 28, dn: -4.8 },
  { t: T.best + 0.3, tg: [1.0, 1.6, -2.0], d: 10.2, az: 5, el: 29, dn: -4.8, mv: 1 },                      // the best guess ($8) loses
  { t: T.highest7 + 0.2, tg: youTg(0, 1.6, 0.3), d: 9.8, az: 15, el: 28, dn: -4.8, mv: 1 },                // the highest wins
  { t: T.b8 - 0.05, tg: youTg(0, 1.6, 0.3), d: 10.0, az: 17, el: 28, dn: -4.8 },
  { t: T.coin8 + 0.55, tg: [0.4, 2.2, -4.4], d: 14.0, az: 9, el: 19, dn: 1.6, mv: 1 },                     // the coin again; the high guesses step up and buy
  { t: T.b9 + 0.2, tg: [0.3, 2.0, -3.6], d: 15.0, az: 12, el: 22, dn: 1.8 },
  { t: T.out9 + 0.4, tg: [0.2, 1.6, -1.8], d: 17.5, az: 19, el: 25, dn: 2.2, mv: 1 },                      // the rest walk away
  { t: T.b10 + 0.1, tg: [0.2, 1.7, -2.2], d: 17.0, az: 17, el: 24, dn: 2.2 },
  { t: T.disagree + 0.45, tg: [0.0, 3.4, -6.6], d: 18.5, az: 1, el: 15, dn: 0.4, mv: 1 },                  // the guesses spread, the price jumps
  { t: T.b11 - 0.05, tg: [0.0, 3.4, -6.6], d: 18.0, az: 0, el: 15, dn: 0.4 },
  { t: T.b11 + 0.75, tg: [0.4, 2.6, -5.0], d: 15.5, az: -7, el: 19, dn: -6.0, mv: 1 },                     // the bars (the stage above them)
  { t: T.b12 - 0.05, tg: [0.4, 2.6, -5.0], d: 16.0, az: -9, el: 19, dn: -6.0 },
  { t: T.jar12 + 0.5, tg: [0.85, 2.0, -4.0], d: 10.5, az: 14, el: 17, dn: 1.8, mv: 1 },                    // golden: the crowd parts, the jar flies to you
  { t: T.goes + 0.6, tg: youTg(0, 1.6, -0.4), d: 8.4, az: 20, el: 15, dn: 1.8 },
  { t: T.coin13 + 0.15, tg: youTg(0, 1.5, 0), d: 6.8, az: 26, el: 13, dn: 1.8, mv: 1 },                    // the jar turns into the coin in your hands
  { t: T.maybe1 + 0.7, tg: youTg(-0.2, 1.3, -0.8), d: 13.5, az: 12, el: 13, dn: 6.4, mv: 1 },              // you alone, the crowd leaving; the last card
  { t: DUR + 0.4, tg: youTg(-0.2, 1.3, -0.8), d: 15.5, az: 9, el: 13, dn: 6.4 },
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  camT = t;
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u);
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
.tag.bid{font:800 38px/1 'JBM',monospace;letter-spacing:0;padding:10px 14px 9px;border-radius:12px;color:#1C1C22;background:#FBF8F0;border:2px solid rgba(20,22,30,.35);}
.tag.bid.am{color:#1C1300;background:#F7A600;border-color:#FFFFFF;border-width:3px;font-size:48px;}
.tag.bid.lo{color:#C9CFDA;background:rgba(40,44,60,.88);border-color:rgba(255,255,255,.25);}
.tag.bid.hi{color:#06281A;background:#3BE08E;border-color:#3BE08E;}
.tag.sold{font:800 50px/1 'Figtree',sans-serif;letter-spacing:.06em;color:#fff;background:#E5392E;border:3px solid #fff;padding:12px 22px 11px;}
.tag.cnt{font:800 44px/1 'JBM',monospace;letter-spacing:0;color:#1C1300;background:#FFC84A;border-color:#FFC84A;padding:12px 18px 11px;}
.tag.cnt i{font:700 24px/1 'Inter',sans-serif;font-style:normal;letter-spacing:.14em;text-transform:uppercase;margin-right:10px;vertical-align:5px;}
.nl{width:960px;box-sizing:border-box;padding:22px 24px 16px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:30px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.nl .t{font:700 22px/1 'Inter',sans-serif;letter-spacing:.24em;text-transform:uppercase;color:#FFD27A;}
.nl svg{display:block;margin:10px auto 0;overflow:visible;}
.nl .src{margin-top:8px;font:500 19px/1.25 'Inter',sans-serif;letter-spacing:.03em;color:rgba(255,255,255,.66);}
.bars{width:920px;box-sizing:border-box;padding:26px 30px 20px;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:30px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.bars .t{text-align:center;font:700 22px/1 'Inter',sans-serif;letter-spacing:.24em;text-transform:uppercase;color:#FFD27A;}
.bars .r{display:flex;align-items:center;margin-top:22px;}
.bars .l{width:300px;font:700 30px/1.1 'Figtree',sans-serif;color:#fff;text-align:right;padding-right:22px;box-sizing:border-box;white-space:normal;}
.bars .b{height:64px;border-radius:12px;}
.bars .gap{margin-top:20px;text-align:center;font:800 60px/1 'JBM',monospace;letter-spacing:-2px;color:#FF6B5B;}
.bars .gap span{font:700 30px/1 'Figtree',sans-serif;letter-spacing:0;color:#fff;margin-left:12px;}
.bars .src{margin-top:14px;text-align:center;font:500 19px/1.25 'Inter',sans-serif;letter-spacing:.03em;color:rgba(255,255,255,.66);}
`; document.head.appendChild(stl); }
const chip = mk('chip', '');
const youTag = mk('tag am', 'you');
const bidTags = BIDDERS.map(m => mk('tag bid' + (m.you ? ' am' : ''), '$' + m.g));
const soldTag = mk('tag sold', 'SOLD!');
const jarCount = mk('tag cnt', '<i>inside</i>$0');
const lossTag = mk('tag rd big', '−$2');
const ARG = ['worth more!', 'worth less!', 'way more!', 'too much!', 'cheap!', 'no way!'];
const argTags = [1, 6, 7, 9, 5, 12].map((bi, k) => ({ bi, e: mk('tag ' + (k % 2 ? 'rd' : 'gr'), ARG[k]) }));
const jarTags = extraJars.map(() => mk('tag cnt', '$8'));
const jar8 = mk('tag cnt', '$8');
const rehookChip = mk('chip am', 'the winner still overpaid');
const bestTag = mk('tag grey', 'best guess <span class="x">✕</span>');
const highTag = mk('tag am', 'highest ✓');
const buyTags = stayers.map(() => mk('tag gr', 'BUY'));
const outTags = leavers.slice(0, 4).map(() => mk('tag grey', 'stay out'));
const hgTag = mk('tag am', 'highest guess');
// the number line (S5-S7): $0 to $12, a dot for every guess, the average, what the jar holds, the winning bid
const NW = 880, NH = 170, nx = v => 30 + v * (NW - 60) / 12;
const NL = mk('nl', `<div class="t">every guess · what the jar holds</div><svg width="${NW}" height="${NH}" viewBox="0 0 ${NW} ${NH}">
<line x1="20" y1="112" x2="${NW - 20}" y2="112" stroke="rgba(255,255,255,.45)" stroke-width="4"/>
${Array.from({ length: 13 }, (_, v) => `<line x1="${nx(v)}" y1="104" x2="${nx(v)}" y2="120" stroke="rgba(255,255,255,.45)" stroke-width="3"/><text x="${nx(v)}" y="152" fill="rgba(255,255,255,.7)" font-family="JBM" font-weight="700" font-size="24" text-anchor="middle">$${v}</text>`).join('')}
<g class="dots">${(() => { const cnt = {}; return BIDDERS.map((m, i) => { cnt[m.g] = (cnt[m.g] || 0) + 1; return `<circle class="d" data-i="${i}" cx="${nx(m.g)}" cy="${112 - 18 - (cnt[m.g] - 1) * 24}" r="10" fill="${m.you ? '#F7A600' : '#FFFFFF'}"/>`; }).join(''); })()}</g>
<g class="avg"><line x1="${nx(5.13)}" y1="6" x2="${nx(5.13)}" y2="120" stroke="#FFFFFF" stroke-width="4" stroke-dasharray="10 8"/><text x="${nx(5.13) - 12}" y="24" fill="#FFFFFF" font-family="Figtree" font-weight="800" font-size="28" text-anchor="end">average guess $5</text></g>
<g class="tru"><line x1="${nx(8)}" y1="6" x2="${nx(8)}" y2="120" stroke="#FFC84A" stroke-width="6"/><text x="${nx(8) + 12}" y="24" fill="#FFC84A" font-family="Figtree" font-weight="800" font-size="28" text-anchor="start">jar holds $8</text></g>
<g class="win"><path d="M ${nx(8) + 6} 64 L ${nx(10) - 6} 64" stroke="#FF6B5B" stroke-width="5"/><path d="M ${nx(8) + 6} 56 l 0 16 M ${nx(10) - 6} 56 l 0 16" stroke="#FF6B5B" stroke-width="5"/><text x="${nx(9)}" y="52" fill="#FF6B5B" font-family="Figtree" font-weight="800" font-size="26" text-anchor="middle">paid $2 too much</text></g>
</svg><div class="src">a drawing · jars worth $8.00: average guess $5.13, average winning bid $10.01 · Bazerman &amp; Samuelson 1983</div>`);
const nlDots = [...NL.querySelectorAll('.d')], nlAvg = NL.querySelector('.avg'), nlTru = NL.querySelector('.tru'), nlWin = NL.querySelector('.win'), nlT = NL.querySelector('.t'), nlSrc = NL.querySelector('.src');
// the bars (S11): the least disputed fifth of US shares against the most disputed fifth
const BARS = mk('bars', `<div class="t">US shares · 1983-2000</div>
<div class="r"><div class="l">least disputed</div><div class="b b1" style="width:520px;background:#3BE08E;"></div></div>
<div class="r"><div class="l">most disputed</div><div class="b b2" style="width:243px;background:#FF5A4E;"></div></div>
<div class="gap">−9.5%<span>a year</span></div>
<div class="src">fifths by how much analysts' forecasts disagreed, equal-weighted · Diether, Malloy &amp; Scherbina, J. Finance 2002</div>`);
const bB1 = BARS.querySelector('.b1'), bB2 = BARS.querySelector('.b2'), bGap = BARS.querySelector('.gap'), bSrc = BARS.querySelector('.src');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (wrdEl) { const w = wrdEl.querySelector('.f').offsetWidth; if (w > 960) wrdEl.querySelectorAll('span').forEach(s => { s.style.fontSize = (210 * 960 / w).toFixed(1) + 'px'; }); }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
  for (const e of [nlSrc, bSrc]) if (e.scrollWidth > 860) e.style.fontSize = (19 * 860 / e.scrollWidth).toFixed(1) + 'px';
}
const foot = document.getElementById('foot');
foot.textContent = "Auction: Bazerman & Samuelson, J. Conflict Resolution 1983 (419 MBA students; jars worth $8.00).\nShares: Diether, Malloy & Scherbina, J. Finance 2002 (US, 1983-2000). A picture, not financial advice.";
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setHtml = (e, s) => { if (e.innerHTML !== s) e.innerHTML = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };
const vis = (e, o) => { const s = o.toFixed(3); if (e.style.opacity !== s) e.style.opacity = s; };

// the value each bidder's tag shows at time t
function tagVal(m, i, t) {
  if (t >= T.disagree - 0.1) { if (m.stay) return m.you ? 20 : (SPREAD[i] ?? m.g + 6); return LOWER[i] ?? 1; }
  return m.g;
}
// how high each card is held (0 down, 1 raised)
function raiseU(m, i, t) {
  let u = 0;
  // frame 0: everyone's card flies up; after SOLD the others drop theirs, you keep yours up a little longer
  u = Math.max(u, m.you ? win(t, -1, T.turn - 0.4, 0.01, 0.4) : win(t, m.raise0, T.sold + 0.35 + 0.5 * hash(i * 2.7), 0.28, 0.45));
  u = Math.max(u, win(t, T.average + 0.03 * i, T.b8 - 0.2, 0.25, 0.35) * (m === bestM && t > T.best + 0.3 ? 1 - seg(t, T.best + 0.3, T.best + 0.7) : 1));   // everyone's guess
  if (m.stay) u = Math.max(u, win(t, T.buys - 0.1 + 0.06 * i, T.b11, 0.25, 0.4));                                      // the high guesses buy
  return u;
}

function updateUI(t) {
  SH = shAt(t); YMIN = SH0 ? 540 + 160 * SH / SH0 : 540;
  updateCaption(t);
  if (wrdEl) { const u = seg(t, T.wordOut, T.wordOut + 0.42); place(wrdEl, W / 2, 318 - 150 * eio(u), 1 - u, 1 - 0.32 * eio(u)); }
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  // the cards' numbers (frame 0; everyone's guess in S5-S7; the split in S10)
  BIDDERS.forEach((m, i) => { const p = bidderPos(m, t), ru = raiseU(m, i, t), v = tagVal(m, i, t);
    let o = 0; if (t < T.turn) o = m.you ? 1 : seg(t, m.raise0 + 0.12, m.raise0 + 0.3) * (1 - seg(t, T.sold + 0.5 + 0.5 * hash(i * 2.7), T.sold + 0.9 + 0.5 * hash(i * 2.7)));
    else o = Math.max(win(t, T.average + 0.03 * i + 0.1, T.b8 - 0.1, 0.2, 0.3), win(t, T.disagree - 0.1 + 0.02 * i, T.b11 + 0.1, 0.15, 0.3)) * (m === bestM && t > T.best + 0.3 && t < T.b8 ? 1 - 0.5 * seg(t, T.best + 0.3, T.best + 0.6) : 1);
    if (m.you && t > T.turn - 0.45 && t < T.average) o *= 1 - seg(t, T.turn - 0.45, T.turn - 0.1);
    setTxt(bidTags[i], '$' + v); setCls(bidTags[i], 'abs tag bid' + (m.you ? ' am' : t >= T.disagree - 0.1 ? (m.stay ? ' hi' : ' lo') : ''));
    const y = 1.62 + 0.95 * eio(ru) + 0.12;
    putW(bidTags[i], proj(p[0], y, p[1]), o, (m.you ? 1.0 : 0.9) * (m.you ? pop(t, -1) * (1 + 0.18 * win(t, T.ten, T.ten + 0.35, 0.08, 0.25)) : pop(t, t < T.turn ? m.raise0 + 0.12 : T.average + 0.03 * i + 0.1))); });
  // you
  { const p = bidderPos(you, t); putW(youTag, proj(p[0] + 0.62, 1.05, p[1] + 0.1), Math.max(win(t, -1, T.turn, 0.01, 0.25), win(t, T.leave + 1.4, DUR + 1, 0.4, 0.1)), 1); }
  // SOLD!, the count, −$2
  putW(soldTag, proj(AUC[0], STH + 2.55, AUC[1]), win(t, T.sold, T.turn - 0.1, 0.06, 0.3), pop(t, T.sold, 0.25));
  { const u = seg(t, T.beat2 + 0.1, T.beat2 + 0.7); setHtml(jarCount, '<i>inside</i>$' + Math.round(8 * u)); putW(jarCount, proj(JAR_TOP[0], JAR_TOP[1] + 1.05, JAR_TOP[2]), win(t, T.beat2 + 0.05, T.turn + 0.1, 0.12, 0.3), pop(t, T.beat2 + 0.05) * (1 + 0.1 * win(t, T.beat2 + 0.7, T.beat2 + 0.95, 0.06, 0.2))); }
  { const p = bidderPos(you, t); putW(lossTag, proj(p[0] - 0.55, 2.95, p[1]), win(t, T.not1, T.turn - 0.05, 0.1, 0.3), pop(t, T.not1)); }
  // the turn: worth more / worth less over the crowd
  argTags.forEach(({ bi, e }, k) => { const m = BIDDERS[bi], p = bidderPos(m, t), t0 = T.arguing - 0.15 + k * 0.12; putW(e, proj(p[0], 2.45 + 0.15 * (k % 2), p[1]), win(t, t0, T.why + 0.2, 0.1, 0.25), pop(t, t0)); });
  // three more jars, $8 each; the one on the pedestal too
  extraJars.forEach((g, k) => { const t0 = T.eight + k * 0.1; putW(jarTags[k], proj(g.userData.x, STH + JH + 0.5, g.userData.z), win(t, t0, T.average + 0.2, 0.1, 0.3), pop(t, t0)); });
  putW(jar8, proj(JAR_TOP[0], JAR_TOP[1] + JH + 0.42, JAR_TOP[2]), win(t, T.eight - 0.1, T.average + 0.2, 0.1, 0.3), pop(t, T.eight - 0.1));
  // the number line
  { const o = win(t, T.average - 0.1, T.b8 - 0.05, 0.3, 0.3);
    if (o > 0.001) {
      nlDots.forEach((d, k) => { const i = +d.dataset.i, m = BIDDERS[i]; const tt = m.you ? T.bids : T.average + 0.05 * k; vis(d, seg(t, tt, tt + 0.15)); d.setAttribute('r', m.you ? (10 + 4 * win(t, T.ten, T.ten + 0.4, 0.08, 0.3)).toFixed(1) : '10'); });
      vis(nlTru, seg(t, T.average, T.average + 0.3)); vis(nlAvg, seg(t, T.five - 0.05, T.five + 0.2)); vis(nlWin, seg(t, T.ten, T.ten + 0.25));
      put(NL, W / 2, 1300, o, pop(t, T.average - 0.1));
    } else vis(NL, 0); }
  put(rehookChip, W / 2, 412, win(t, T.rehook - 0.02, T.b7 + 0.1, 0.18, 0.2), pop(t, T.rehook - 0.02));
  // the best guess loses, the highest wins
  { const p = bidderPos(bestM, t); putW(bestTag, proj(p[0] + 0.5, 2.0, p[1]), win(t, T.best, T.highest7 - 0.15, 0.12, 0.2), pop(t, T.best)); }
  { const p = bidderPos(you, t); putW(highTag, proj(p[0] - 1.0, 1.75, p[1]), win(t, T.highest7, T.b8 - 0.1, 0.12, 0.25), pop(t, T.highest7)); }
  // BUY (the high guesses), stay out (the rest)
  stayers.forEach((m, k) => { const p = bidderPos(m, t), t0 = T.buys - 0.05 + k * 0.08; putW(buyTags[k], proj(p[0], 3.15, p[1]), win(t, t0, T.disagree - 0.2, 0.1, 0.25), pop(t, t0)); });
  outTags.forEach((e, k) => { const m = leavers[k * 2 % leavers.length], p = bidderPos(m, t), t0 = T.out9 - 0.15 + k * 0.1; putW(e, proj(p[0], 2.35, p[1]), win(t, t0, T.disagree - 0.2, 0.1, 0.25), pop(t, t0)); });
  // the bars
  { const o = win(t, T.american - 0.1, T.b12 - 0.1, 0.3, 0.3);
    if (o > 0.001) { const u1 = eo(seg(t, T.american, T.american + 0.6)), u2 = eo(seg(t, T.disputed, T.disputed + 0.6)); bB1.style.width = (520 * u1).toFixed(0) + 'px'; bB2.style.width = (243 * u2).toFixed(0) + 'px'; vis(bGap, seg(t, T.nine - 0.05, T.nine + 0.25)); put(BARS, W / 2, 1220, o, pop(t, T.american - 0.1) * (1 + 0.04 * win(t, T.nine, T.nine + 0.3, 0.08, 0.2))); } else vis(BARS, 0); }
  // chips
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.trading2, T.why + 0.4, 'in trading'], [T.b4, T.b5 + 0.2, 'the test · 12 classes · sealed bids'], [T.b8, T.b9 + 0.3, 'a coin · the same auction'], [T.american - 0.1, T.worse11 + 0.6, 'what the researchers found']]) { const o = win(t, a, b, 0.2, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) { setTxt(chip, ct); setCls(chip, ct === 'in trading' ? 'abs chip am' : 'abs chip'); } put(chip, W / 2, 472, co, cp);
  // the hit: highest guess
  { const p = bidderPos(you, t); putW(hgTag, proj(p[0], 3.0, p[1]), win(t, T.highest12, T.maybe1 - 0.1, 0.12, 0.25), pop(t, T.highest12)); }
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 760, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// the jar (and the coin) at time t: on the pedestal, a coin from the turn to 'here's why', a coin again from S8, a jar again on 'the jar goes', flies to you, a coin in your hands
const coinU = t => Math.max(win(t, T.coin2 - 0.05, T.why + 0.25, 0.3, 0.3), win(t, T.coin8 - 0.05, T.b12 - 0.15, 0.3, 0.3), seg(t, T.coin13 - 0.05, T.coin13 + 0.25));
function jarPos(t) {
  const u = eio(seg(t, T.fly, T.fly + 0.95)), p = bidderPos(you, t), lift = eio(seg(t, T.coin13 - 0.05, T.coin13 + 0.45)), hand = [p[0] - 0.02, lerp(1.38, 2.12, lift), p[1] + lerp(0.42, 0.02, lift)];
  const x = lerp(JAR_TOP[0], hand[0], u), z = lerp(JAR_TOP[2], hand[2], u), y = lerp(JAR_TOP[1], hand[1], u) + Math.sin(Math.PI * u) * 1.6;
  return [x, y, z, u];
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

  // the board: the lot, then a price chart from the turn; back to the lot for the test; the chart again from S8; the price jumps (S10); a dip (S13)
  { const chart = (t >= T.trading2 - 0.05 && t < T.why + 0.3) || t >= T.coin8 - 0.1;
    if (!chart) drawBoard('lot', 0, 0, 0);
    else { const u = t < T.why + 0.3 ? lerp(0.25, 0.62, seg(t, T.trading2, T.trading2 + 1.4)) : t < T.disagree ? lerp(0.62, 0.8, seg(t, T.buys - 0.2, T.buys + 0.8)) : lerp(0.8, 1.0, seg(t, T.disagree, T.disagree + 1.0));
      drawBoard('chart', u, seg(t, T.worse10 - 0.3, T.worse10 + 0.3), seg(t, T.coin13, T.coin13 + 0.6)); } }
  // the auctioneer: the gavel comes down on SOLD (and again on 'the jar goes'); he bobs and gestures
  { let r = -1.2; if (t < T.sold + 0.4) r = t < T.sold - 0.22 ? -0.45 - 0.15 * Math.sin(t * 6) : t < T.sold ? lerp(-0.45, -1.55, eio(seg(t, T.sold - 0.22, T.sold))) : lerp(-1.55, -1.2, eio(seg(t, T.sold, T.sold + 0.4)));
    else if (t > T.goes - 0.4 && t < T.goes + 0.5) r = t < T.goes - 0.1 ? lerp(-1.2, -0.45, eio(seg(t, T.goes - 0.4, T.goes - 0.1))) : lerp(-0.45, -1.55, eio(seg(t, T.goes - 0.1, T.goes + 0.08)));
    else r = -1.2 + 0.08 * Math.sin(t * 2.2);
    gavelArm.rotation.z = r;
    auc.rotation.y = faceTo(0, 0, 0, 1) + 0.18 * Math.sin(t * 0.8) + (t > T.why && t < T.b8 ? -0.25 : 0); auc.position.y = STH + 0.015 * Math.sin(t * 2.4); }
  // the jar, the lid, the coins that jump out, the coin
  { const cu = coinU(t), [jx, jy, jz, fu] = jarPos(t), inHand = t >= T.fly;
    const js = Math.max(0.001, 1 - eio(cu)) * (inHand ? 0.85 : 1), cs = Math.max(0.001, eio(cu) * (cu > 0.5 ? back(Math.min(1, cu * 1.0)) : 1) * (inHand ? 0.58 : 1));
    jar.position.set(jx, jy, jz); jar.scale.setScalar(js); jar.rotation.y = 0.4 * Math.sin(t * 0.7) + (inHand ? fu * 6.28 : 0);
    const lidOff = t >= T.beat2 && t < T.turn + 0.3, lu = seg(t, T.beat2, T.beat2 + 0.55);
    if (lidOff) { const y0 = jy + JH, y1 = STH + 0.02; lid.position.set(jx + 0.7 * lu, lerp(y0, y1, lu) + Math.sin(Math.PI * lu) * 0.8, jz + 0.25 * lu); lid.rotation.set(lu < 1 ? 7 * lu : 0, 0, lu < 1 ? 4 * lu : 0); }
    else { lid.position.set(jx, jy + JH * js, jz); lid.rotation.set(0, jar.rotation.y, 0); }
    lid.scale.setScalar(js); lid.visible = js > 0.01;
    BIG.position.set(jx, jy + (inHand ? 0.12 : 0.62), jz); BIG.scale.setScalar(cs); BIG.visible = cs > 0.01; BIG.rotation.set(Math.PI / 2, t * 1.8, 0);
    coinGlow.position.set(jx, jy + 0.55, jz); coinGlow.material.opacity = 0.55 * Math.max(win(t, T.coin2 - 0.05, T.coin2 + 0.5, 0.05, 0.4), win(t, T.coin8 - 0.05, T.coin8 + 0.5, 0.05, 0.4), win(t, T.coin13 - 0.05, T.coin13 + 0.6, 0.05, 0.4), win(t, T.beat2, T.beat2 + 0.6, 0.05, 0.4));
    for (const c of flyCoins) { const tt = t - c.t0; if (tt < 0 || t > T.turn + 0.2) { c.m.visible = false; continue; } c.m.visible = true;
      const tl = 2 * c.vy / 9.8 * 0.62, ta = Math.min(tt, tl); const y0 = JAR_TOP[1] + JH; let y = y0 + c.vy * ta - 4.9 * ta * ta; const floor = STH + 0.01; if (tt >= tl || y < floor) y = Math.max(floor, y);
      c.m.position.set(JAR_TOP[0] + c.vx * ta, y, JAR_TOP[2] + c.vz * ta); c.m.rotation.set(tt < tl ? tt * c.spin : Math.PI / 2 * 0, tt * c.spin * 0.5, tt < tl ? tt * c.spin * 0.7 : 0); c.m.scale.setScalar(1 - seg(t, T.turn - 0.1, T.turn + 0.2)); } }
  extraJars.forEach((g, k) => { const t0 = T.jars + k * 0.12, u = back(seg(t, t0, t0 + 0.35)) * (1 - seg(t, T.average + 0.1, T.average + 0.4)); g.visible = u > 0.01; g.scale.setScalar(Math.max(0.001, u)); g.position.set(g.userData.x, STH, g.userData.z); g.rotation.y = 0.5 * k + 0.2 * Math.sin(t + k); });
  // the bidders: cards up and down, the step up and the walk away, the end
  BIDDERS.forEach((m, i) => { const p = bidderPos(m, t), g = m.gr, ph = g.userData.ph, ru = raiseU(m, i, t);
    const argue = win(t, T.arguing - 0.3, T.why + 0.3, 0.2, 0.3), turnTo = argue * 0.6 * Math.sin(ph * 3 + t * 2.4);
    const bob = p[2] ? Math.abs(Math.sin(t * 8.5 + ph)) * 0.07 : 0.015 * Math.sin(t * 2 + ph);
    const hop = m.you ? Math.abs(Math.sin((t - T.sold) * 9)) * 0.16 * win(t, T.sold, T.sold + 0.75, 0.05, 0.2) : 0;
    g.position.set(p[0], bob + hop, p[1]); g.rotation.y = p[3] + turnTo + 0.05 * Math.sin(t * 1.1 + ph); g.rotation.z = p[2] ? -0.05 : 0.02 * Math.sin(t * 1.3 + ph);
    m.arm.rotation.z = lerp(-2.55, -0.3, eio(ru)) + 0.06 * Math.sin(t * 3 + ph) * ru;
    m.arm.visible = !(m.you && t >= T.fly - 0.05);
    m.cheer.visible = m.you && t >= T.fly + 0.85; m.gr.userData.p.visible = true; });
  // you: your ring, a warm light at night
  { const p = bidderPos(you, t); youRing.position.set(p[0], 0.05, p[1]); youRing.scale.setScalar(1.12 + 0.08 * Math.sin(t * 5));
    YOU_MAT.emissiveIntensity = 0.12 + 0.5 * night; youLight.position.set(p[0] + 0.3, 3.4, p[1] + 0.6); youLight.intensity = 24 * night; }
  // the spotlight: on you (rehook, the highest), on the best guess
  { const tgt = t >= T.best && t < T.highest7 - 0.1 ? bidderPos(bestM, t) : bidderPos(you, t); spot.position.set(tgt[0], 3.75, tgt[1]);
    spot.material.opacity = Math.max(0.09 * win(t, T.ten - 0.1, T.b8 - 0.2, 0.25, 0.4), 0.05 * win(t, T.highest12, T.maybe1, 0.3, 0.5)); spot.visible = spot.material.opacity > 0.004; }
  for (const w of WALK) { let x = w.x0 + w.dir * w.v * t; x = ((x + 30) % 60 + 60) % 60 - 30; w.g.position.set(x, Math.abs(Math.sin(t * 8.5 + w.x0)) * 0.07, w.z); w.g.rotation.z = -0.05; }
  FW.wheel.rotation.z = t * 0.08; for (const c of FW.cars) c.rotation.z = -t * 0.08;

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
  const boxes = [[-STX, STX, STZ0, STZ1, -1, STH + 0.02, 'stage'], [-BW / 2 - 0.4, BW / 2 + 0.4, BZ - 0.3, BZ + 0.2, 0, BY + BH / 2 + 0.4, 'board'], [LEC[0] - 0.5, LEC[0] + 0.5, LEC[1] - 0.35, LEC[1] + 0.35, 0, STH + 1.3, 'lectern'],
    [PED[0] - 0.5, PED[0] + 0.5, PED[1] - 0.5, PED[1] + 0.5, 0, STH + PEDH + JH + 0.2, 'pedestal'], [AUC[0] - 0.4, AUC[0] + 0.4, AUC[1] - 0.4, AUC[1] + 0.4, 0, STH + 1.95, 'auctioneer']];
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    const bx = boxes.slice();
    BIDDERS.forEach(m => { const p = bidderPos(m, t); bx.push([p[0] - 0.4, p[0] + 0.4, p[1] - 0.4, p[1] + 0.4, 0, 2.7, m.you ? 'you' : 'person']); });
    for (const [x0, x1, z0, z1, y0, y1, nm] of bx) if (c.x > x0 - 0.6 && c.x < x1 + 0.6 && c.z > z0 - 0.6 && c.z < z1 + 0.6 && c.y > y0 - 0.6 && c.y < y1 + 0.6) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N',
  raises: BIDDERS.filter(m => !m.you).map(m => r3(m.raise0)).filter(x => x > -0.2).sort((a, b) => a - b),
  flyCoins: flyCoins.map(c => r3(c.t0)), jars: extraJars.map((_, k) => r3(T.jars + k * 0.12)), eights: extraJars.map((_, k) => r3(T.eight + k * 0.1)),
  dots: nlDots.map((d, k) => r3(BIDDERS[+d.dataset.i].you ? T.bids : T.average + 0.05 * k)), buys: stayers.map((_, k) => r3(T.buys - 0.05 + k * 0.08)), outs: outTags.map((_, k) => r3(T.out9 - 0.15 + k * 0.1)),
  args: argTags.map((_, k) => r3(T.arguing - 0.15 + k * 0.12)), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 210px Figtree', '800 104px Figtree', '700 46px Figtree', '800 40px Figtree', '700 30px Figtree', '800 30px JBM', '800 36px JBM', '800 60px JBM', '700 24px JBM', '700 22px Inter', '700 40px Inter', '700 38px Inter', '700 21px Inter', '500 19px Inter', '700 20px Inter', '900 80px Fraunces', '700 38px Figtree', '800 28px Figtree', '800 26px Figtree'].map(f => document.fonts.load(f)))).then(() => { boardKey = ''; fitHook(); renderAt(0); window.__ready = true; });
