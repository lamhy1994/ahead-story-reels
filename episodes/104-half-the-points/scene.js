// Half the Points (episode 104, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a tennis stadium on a bright afternoon. Match point in a final: the ball clips the net tape and hangs
// in the air (slow motion) while the stands rise; it drops back on the champion's side. He still wins the match. Then a big board rises
// beside you and the place changes meaning: the champion's career points (54% won) and matches (about 80%), a small edge adding up,
// then your trades (54% won): where you stand after 100 trades and after 10. You stand at the front rail of the end stand (amber, ring, tag).
import * as THREE from 'three';
import { SKIN, rng, GB, person, runner, armsUp, crowdGeos, barrier } from './kit.js';

// ───────────────────────── basics
const W = 1080, H = 1920, QP = new URLSearchParams(location.search);
const TIM = window.TIMING;
const S = i => TIM.sentences[i - 1].s, E = i => TIM.sentences[i - 1].e;
const strip = s => s.replace(/[.,?!]/g, '').toLowerCase();
function wt(si, text, nth = 0) { const ws = TIM.words.filter(w => w.si === si && strip(w.t) === strip(text)); if (!ws[nth]) throw new Error('no word ' + si + ' ' + text); return ws[nth].s; }
const DUR = TIM.duration + 1.25; window.DUR = DUR;
const c01 = x => x < 0 ? 0 : x > 1 ? 1 : x, lerp = (a, b, u) => a + (b - a) * u;
const sm = (a, b, x) => { const u = c01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eo = x => 1 - Math.pow(1 - x, 3);
const back = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const seg = (t, a, b) => c01((t - a) / (b - a));
const win = (t, a, b, fi = .25, fo = .25) => Math.min(seg(t, a, a + fi), 1 - seg(t, b, b + fo));
const hash = x => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const OPEN = Object.assign({ words: 'climax', text: 'captions', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, WRD = OPEN.text === 'word' ? (TIM.word || null) : null;
const SH0 = (BAN || BRD || WRD) ? 160 : 0; let SH = SH0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                  // the stands rise, flashes pop
  match: wt(1, 'Match'), clips: wt(1, 'clips'), net: wt(1, 'net'), still: wt(1, 'still'), air: wt(1, 'air'),
  b2: S(2) - 0.05, drops: wt(2, 'drops'), his2: wt(2, 'his'), side: wt(2, 'side'),
  b3: S(3) - 0.05, wins: wt(3, 'wins'), match3: wt(3, 'match'), thats: wt(3, "That's"), part: wt(3, 'part'), forget: wt(3, 'forget'), trade: wt(3, 'trade'),
  why: S(4) - 0.05,
  b5: S(5) - 0.05, roger: wt(5, 'Roger'), federer: wt(5, 'Federer'), only5: wt(5, 'only'), ff5: wt(5, 'fifty-four'), points5: wt(5, 'points'),
  b6: S(6) - 0.05, but6: wt(6, 'But'), eighty: wt(6, 'eighty'), matches6: wt(6, 'matches'),
  b7: S(7) - 0.05, long7: wt(7, 'long'), small: wt(7, 'small'), edge: wt(7, 'edge'), adds: wt(7, 'adds'),
  rehook: S(8) - 0.05, say: wt(8, 'say'), win8: wt(8, 'win'), ff8: wt(8, 'fifty-four'), trades8: wt(8, 'trades'),
  b9: S(9) - 0.05, hundred: wt(9, 'hundred'), ahead9: wt(9, 'ahead'), three: wt(9, 'three'), four: wt(9, 'four'),
  b10: S(10) - 0.05, ten: wt(10, 'ten'), less: wt(10, 'less'), half10: wt(10, 'half'),
  b11: S(11) - 0.05, lost11: wt(11, 'lost'), half11: wt(11, 'half'), lifted: wt(11, 'lifted'), trophy: wt(11, 'trophy'), you11: wt(11, 'You'), lose11: wt(11, 'lose'), half11b: wt(11, 'half', 1), quit: wt(11, 'quit'),
  b12: S(12) - 0.05, maybe1: wt(12, 'Maybe', 0), failing: wt(12, 'failing'), maybe2: wt(12, 'Maybe', 1), winning: wt(12, 'winning'), close: wt(12, 'close'),
  end: E(12),
};
T.use = T.end + 0.3;
T.land = T.drops + 0.14;                                                       // the ball comes down on his side (after the first sentence ends)
T.apex = 2.35;                                                                 // top of the slow pop off the tape
T.rise = T.thats - 0.12;                                                       // the board rises at the turn
const shAt = t => WRD ? SH0 * (1 - eio(seg(t, T.wordOut, T.wordOut + 0.45))) : SH0;
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 160, 760);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.3, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);
const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 205, 54, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.5, 0, 0.1, 214, 26, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.9, 0xA98AC0, 0x8A5A44, 1.5, 0.12, 0.45, 226, 11, 0xFFB060, 50),
};
// one afternoon: bright for the match point and the numbers, golden for the trophy, sunset for the last line
const SKY = [[0, 'DAY'], [T.b10, 'DAY'], [T.b11 + 0.8, 'GOLDEN'], [T.b12 - 0.4, 'GOLDEN'], [T.b12 + 2.2, 'SUNSET'], [DUR + 1, 'SUNSET']];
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
const glowSprite = (s, col = 0xFFE0A0) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWTX, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); sp.scale.setScalar(s); scene.add(sp); return sp; };
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return { cv, g: cv.getContext('2d'), tx }; }
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const ctext = (g, s, x, y, font, col, al = 'center') => { g.font = font; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };

// ───────────────────────── the stadium. The end stand runs along x at z < 0 (rising towards -z); the court lies towards +z.
// The court runs along z: the far baseline at z = ZF (near the stand), the net at ZN, the near baseline at ZNB. The camera usually looks towards -z.
const ZF = 8.4, ZN = ZF + 11.885, ZNB = ZF + 23.77, HWD = 5.485, HWS = 4.115, SVC = 6.40, NPX = 6.4;     // court, singles and doubles half-widths, net posts
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x5E7E66 })); floor.receiveShadow = true; scene.add(floor);
const world = new GB();
{ // the surround (green), the court (blue), the lines (white)
  world.box(20.4, 0.012, 36.6, 0x4E9462, 0, 0.006, 20.3);
  world.box(2 * HWD, 0.016, ZNB - ZF, 0x3A6DB8, 0, 0.01, (ZF + ZNB) / 2);
  const ln = (w, d, x, z) => world.box(w, 0.03, d, 0xF7F7F2, x, 0.022, z), L = 0.08;
  for (const x of [-HWD, HWD, -HWS, HWS]) ln(L, ZNB - ZF + L, x, (ZF + ZNB) / 2);                                      // sidelines
  for (const z of [ZF, ZNB]) { ln(2 * HWD + L, L * 1.4, 0, z); ln(L, 0.3, 0, z + (z === ZF ? 0.15 : -0.15)); }            // baselines, centre marks
  for (const z of [ZN - SVC, ZN + SVC]) ln(2 * HWS, L, 0, z);                                                            // service lines
  ln(L, 2 * SVC, 0, ZN);                                                                                                  // centre service line
}
// the standing strip in front of the end stand, behind a see-through rail
world.box(48, 0.02, 2.4, 0xCFC9BC, 0, 0.012, 0.8);
for (let x = -22.9; x <= 22.9; x += 2.2) barrier(2.2, world, x, 2.05);
// the end stand: 18 tiers rising away from the court, a front wall, a roof on pillars
const TIER0 = -1.0, NTIER = 18, TD = 1.0, TH = 0.55, TY0 = 1.3, SX0 = -24, SX1 = 24;
const tierY = k => TY0 + TH * k, tierZ = k => TIER0 - TD * k;
for (let k = 0; k < NTIER; k++) world.box(SX1 - SX0, tierY(k), TD, k % 2 ? 0xB9B09C : 0xC6BDA8, 0, tierY(k) / 2, tierZ(k));
for (let k = 0; k < NTIER; k++) world.box(SX1 - SX0, 0.18, 0.34, 0x2F5E8A, 0, tierY(k) + 0.42, tierZ(k) - 0.2);       // blue seats
world.box(SX1 - SX0, TY0 + 0.4, 0.4, 0x2E5A44, 0, (TY0 + 0.4) / 2, TIER0 + 0.6);                                      // the front wall (dark green)
for (const x of [-12, 0, 12]) for (let k = 0; k < NTIER; k++) world.box(1.2, tierY(k) + 0.03, TD, 0xA79E8A, x, (tierY(k) + 0.03) / 2, tierZ(k));   // aisles
const ROOFY = 15.8;
world.box(SX1 - SX0 + 2, 0.5, 14, 0xEEE8DA, 0, ROOFY, tierZ(NTIER - 1) + 5.0); world.box(SX1 - SX0 + 2, 1.1, 0.5, 0x2E5A44, 0, ROOFY - 0.7, tierZ(NTIER - 1) + 11.8);
for (let x = -22; x <= 22; x += 11) world.box(0.6, ROOFY, 0.6, 0xC9C1AE, x, ROOFY / 2, tierZ(NTIER - 1) + 0.2);
// the side stands: 10 tiers rising away from the court on both sides, behind dark green walls
const SSX = 11.0, NST = 10, SZ0 = 2.6, SZ1 = 38.0;
const sideX = (s, k) => s * (SSX + 0.5 + TD * k);
for (const s of [-1, 1]) {
  world.box(0.3, 1.0, SZ1 - 2.0, 0x2E5A44, s * 10.4, 0.5, (SZ1 + 2.0) / 2);
  if (s < 0) continue;                                                                    // no stand on the left, so the board stays clear
  for (let k = 0; k < NST; k++) { world.box(TD, tierY(k), SZ1 - SZ0, k % 2 ? 0xB9B09C : 0xC6BDA8, sideX(s, k), tierY(k) / 2, (SZ0 + SZ1) / 2); world.box(0.34, 0.18, SZ1 - SZ0, 0x2F5E8A, sideX(s, k) + s * 0.2, tierY(k) + 0.42, (SZ0 + SZ1) / 2); }
  world.box(0.4, TY0 + 0.4, SZ1 - SZ0, 0x2E5A44, s * (SSX - 0.1), (TY0 + 0.4) / 2, (SZ0 + SZ1) / 2);
}
// the umpire's chair and the players' benches (on the +x side at the net), the net posts
const UCX = 7.5;
for (const [dx, dz] of [[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]]) world.box(0.1, 2.0, 0.1, 0x2E5A44, UCX + dx, 1.0, ZN + dz);
world.box(1.0, 0.12, 1.0, 0x2E5A44, UCX, 2.02, ZN); world.box(0.7, 0.08, 0.6, 0x3A6DB8, UCX + 0.05, 2.5, ZN); world.box(0.1, 0.7, 0.6, 0x3A6DB8, UCX + 0.36, 2.85, ZN);
for (let k = 0; k < 6; k++) world.box(0.6, 0.06, 0.1, 0x2E5A44, UCX - 0.45, 0.3 + k * 0.32, ZN);                       // the ladder
for (const dz of [-2.4, 2.4]) { world.box(0.6, 0.45, 2.0, 0x2E5A44, 8.7, 0.22, ZN + dz); world.box(0.12, 0.6, 2.0, 0x2E5A44, 9.0, 0.75, ZN + dz); }
for (const s of [-1, 1]) world.cyl(0.07, 0.07, 1.07, 8, 0x2E5A44, s * NPX, 0.535, ZN);
// trees behind the stands
for (let k = 0; k < 22; k++) { const x = (k < 11 ? -1 : 1) * (26 + (k % 11) * 6.5), z = -18 + (k % 6) * 10; world.cyl(0.4, 0.6, 6, 6, 0x6B4A2E, x, 3, z); world.ball(4.6, 1, [0x3F8F57, 0x4C9A62, 0x357F4C][k % 3], x, 8.5, z); }
scene.add(world.mesh());

// the net: a see-through mesh (a canvas grid) that sags in the middle, its white tape and centre strap; the tape shivers after the ball clips it
const netTex = (() => { const c = canvasTex(512, 64); const g = c.g; g.clearRect(0, 0, 512, 64); g.strokeStyle = 'rgba(20,24,30,0.85)'; g.lineWidth = 2; for (let x = 0; x <= 512; x += 8) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 64); g.stroke(); } for (let y = 0; y <= 64; y += 8) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); } c.tx.wrapS = THREE.RepeatWrapping; c.tx.repeat.set(2, 1); return c.tx; })();
const netG = new THREE.PlaneGeometry(2 * NPX, 1, 2, 1);
{ const p = netG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setY(i, y > 0 ? (Math.abs(x) > 1 ? 1.07 : 0.914) : 0); } p.needsUpdate = true; }
const NET = new THREE.Mesh(netG, new THREE.MeshBasicMaterial({ map: netTex, transparent: true, side: THREE.DoubleSide, depthWrite: false })); NET.position.set(0, 0, ZN); scene.add(NET);
const tapeY = x => 0.914 + (1.07 - 0.914) * Math.min(1, Math.abs(x) / NPX);
const TAPE = [-1, 1].map(s => { const L = Math.hypot(NPX, 1.07 - 0.914); const m = new THREE.Mesh(new THREE.BoxGeometry(L, 0.07, 0.05), new THREE.MeshLambertMaterial({ color: 0xFFFFFF })); m.position.set(s * NPX / 2, (0.914 + 1.07) / 2 + 0.02, ZN); m.rotation.z = s * Math.atan2(1.07 - 0.914, NPX); m.castShadow = true; scene.add(m); return m; });
{ const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.914, 0.04), new THREE.MeshLambertMaterial({ color: 0xFFFFFF })); m.position.set(0, 0.457, ZN); scene.add(m); }

// ───────────────────────── the crowd: one figure a seat (end stand and both side stands); seated, on their feet at the big moments
const CG = crowdGeos();
const SEATS = [];
{ const cr = rng(10401), pal = [0xE8E4DA, 0x3A4150, 0x6E5B47, 0xF2EFE6, 0x2F3E5A, 0x8A8F98, 0xB9A78A, 0x4A5A44, 0xD9D2C4, 0x5A3E2E, 0xC85A4A, 0x4A7AB8];
  const add = (x, y, z, k, ry) => { if (cr() < 0.05) return; SEATS.push({ x: x + (cr() - 0.5) * 0.14, y, z, k, ry, ph: cr() * 6.28, r: cr(), top: pal[Math.floor(cr() * pal.length)], skin: SKIN[Math.floor(cr() * SKIN.length)], hair: [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0x3A3A40][Math.floor(cr() * 6)], s: 0.86 + cr() * 0.12 }); };
  for (let k = 0; k < NTIER; k++) for (let i = 0; i <= 50; i++) { const x = -23 + 0.92 * i; if ([-12, 0, 12].some(a => Math.abs(x - a) < 0.8)) continue; add(x, tierY(k), tierZ(k) + 0.1, k, -Math.PI / 2); }
  for (const s of [1]) for (let k = 0; k < NST; k++) for (let i = 0; i <= 38; i++) { const z = SZ0 + 0.4 + 0.92 * i; if (z > SZ1 - 0.3) continue; add(sideX(s, k) - s * 0.1, tierY(k), z, k, s < 0 ? 0 : Math.PI); } }
const NC = SEATS.length;
const crowdB = new THREE.InstancedMesh(CG.body, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
const crowdH = new THREE.InstancedMesh(CG.head, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
const crowdR = new THREE.InstancedMesh(CG.hair, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
{ const c = new THREE.Color(); SEATS.forEach((p, i) => { crowdB.setColorAt(i, c.set(p.top)); crowdH.setColorAt(i, c.set(p.skin)); crowdR.setColorAt(i, c.set(p.hair)); }); }
for (const m of [crowdB, crowdH, crowdR]) { m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false; scene.add(m); }
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _p4 = new THREE.Vector3(), _s4 = new THREE.Vector3(), _yax = new THREE.Vector3(0, 1, 0);
const rise = (t, a, b, r) => Math.min(back(seg(t, a + r * 0.35, a + 0.35 + r * 0.35)), 1 - seg(t, b + r * 0.25, b + 0.35 + r * 0.25));
const standAt = (t, r) => Math.max(rise(t, T.beat2, T.land + 0.12, r), rise(t, T.wins - 0.1, T.why + 0.6, r), rise(t, T.lifted - 0.35, T.you11 + 0.5, r));
const clapAt = t => Math.max(win(t, T.wins, T.why + 1.0, 0.3, 1.0), win(t, T.lifted - 0.2, T.you11 + 0.8, 0.3, 0.8), win(t, T.b12 + 0.4, DUR + 1, 1.0, 0.1) * 0.4);
function updateCrowd(t) {
  const clap = clapAt(t), groan = win(t, T.land + 0.05, T.b3, 0.12, 0.5);
  for (let i = 0; i < NC; i++) {
    const p = SEATS[i], st = standAt(t, p.r), seat = -0.34 * (1 - st);
    const up = Math.max(0, Math.sin(t * 7.0 + p.ph)) * 0.18 * clap + 0.03 * Math.sin(t * 2.1 + p.ph) * (1 - clap) - 0.08 * groan;
    _q4.setFromAxisAngle(_yax, p.ry);
    _p4.set(p.x, p.y + seat + up, p.z); _s4.set(p.s, p.s * (1 - 0.2 * (1 - st)), p.s); _m4.compose(_p4, _q4, _s4); crowdB.setMatrixAt(i, _m4);
    const hy = p.y + seat + up + 1.43 * p.s * (1 - 0.2 * (1 - st));
    _p4.set(p.x, hy, p.z); _s4.set(p.s, p.s, p.s); _m4.compose(_p4, _q4, _s4); crowdH.setMatrixAt(i, _m4); crowdR.setMatrixAt(i, _m4);
  }
  crowdB.instanceMatrix.needsUpdate = true; crowdH.instanceMatrix.needsUpdate = true; crowdR.instanceMatrix.needsUpdate = true;
}
// camera flashes popping across the stands while the ball hangs in the air
const FLASH = [];
{ const fr = rng(4402); for (let k = 0; k < 56; k++) { let s; do { s = SEATS[Math.floor(fr() * NC)]; } while (Math.abs(s.x) > 22 || s.z > 30); const sp = glowSprite(3.2, 0xFFFFFF); sp.position.set(s.x, s.y + 1.6, s.z + (s.ry === -Math.PI / 2 ? 0.5 : 0)); FLASH.push({ sp, t: k < 16 ? T.beat2 + 0.02 + k * 0.022 : T.beat2 + 0.4 + fr() * (T.land - T.beat2 - 0.5) }); } }
// people standing at the front rail (and you among them), a few with cameras
const BANK = [];
{ const br = rng(5508); const spots = [[-21.0, 0.9], [-19.4, 1.4], [-17.6, 0.7], [-5.3, 1.3], [2.6, 0.7], [4.2, 1.3], [5.8, 0.6], [7.4, 1.2], [9.0, 0.7], [10.6, 1.3], [12.2, 0.8], [14.0, 1.2], [15.8, 0.7], [17.4, 1.3]];
  spots.forEach(([x, z], i) => { const m = person({ robe: [0xE8E4DA, 0x3A4150, 0x6E5B47, 0x2F3E5A, 0x8A8F98, 0xB9A78A, 0xC85A4A][Math.floor(br() * 7)], skin: SKIN[Math.floor(br() * SKIN.length)], short: [0x2A1E16, 0x4A3222, 0x1C1C22, 0x9A9FA6][Math.floor(br() * 4)], s: 0.94 + br() * 0.1, cam: i % 5 === 2 });
    const arms = armsUp(0xD9D2C4, SKIN[2]); m.add(arms); m.position.set(x, 0, z); m.rotation.y = -Math.atan2(ZN - z, 0 - x); scene.add(m); BANK.push({ m, arms, ph: br() * 6.28 }); }); }

// ───────────────────────── you: at the front rail of the end stand, in amber, with a ring and a tag (and a phone for the trades)
const YX = -6.6, YZ = 1.0;
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.14 });
const youG = new THREE.Group(); scene.add(youG);
{ const p = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5, s: 1.0 }); p.material = YOU_MAT; youG.add(p); }
const youArms = armsUp(0xF7A600, SKIN[3]); youArms.material = YOU_MAT; youG.add(youArms);
const phoneArm = (() => { const b = new GB(); b.cyl(0.06, 0.07, 0.62, 6, 0xF7A600, 0.16, 1.5, 0.3, 0, 0, -0.95); b.ball(0.09, 0, SKIN[3], 0.4, 1.68, 0.3); b.box(0.04, 0.34, 0.2, 0x16181F, 0.47, 1.83, 0.3); const m = b.mesh(); m.material = YOU_MAT; return m; })(); youG.add(phoneArm);
youG.position.set(YX, 0, YZ);
const youFace = -Math.atan2(ZN - 2 - YZ, 0 - YX);                                   // facing the net
youG.rotation.y = youFace;
const phoneGlow = glowSprite(0.75, 0xFFC84A);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); youRing.position.set(YX, 0.05, YZ); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 12, 1.3); youLight.position.set(YX, 3.5, YZ + 2); scene.add(youLight);

// ───────────────────────── the big board: rises beside the end stand at the turn, facing the court. A canvas, redrawn every frame.
const SBX = -11.8, SBZ = 0.6, SBY = 7.3, SBW = 8.0, SBH = 11.0, SBR = 0;             // in front of the end stand's left part, beside you, facing the court
const BT = [SBX + 1.5, SBY - 0.4, SBZ];                                              // board shots aim a little towards you, so you stay in the frame
const SBN = [Math.sin(SBR), 0, Math.cos(SBR)];
const SBG = new THREE.Group(); SBG.position.set(SBX, 0, SBZ); SBG.rotation.y = SBR; scene.add(SBG);
{ const b = new GB(); b.box(SBW + 0.8, SBH + 0.8, 0.6, 0x23262E, 0, SBY, -0.35); b.box(SBW + 1.0, 0.5, 0.9, 0x2E5A44, 0, SBY + SBH / 2 + 0.6, -0.3); for (const s of [-1, 1]) b.box(0.5, SBY - SBH / 2 + 0.2, 0.5, 0x4A4E58, s * SBW * 0.32, (SBY - SBH / 2) / 2, -0.4); const m = b.mesh(); SBG.add(m); }
const BD = canvasTex(768, 1056);
const boardM = new THREE.MeshBasicMaterial({ map: BD.tx, toneMapped: false });
const boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(SBW, SBH), boardM); boardMesh.position.set(0, SBY, 0.0); SBG.add(boardMesh);
const boardGlow = glowSprite(16, 0xFFE9B0); boardGlow.position.set(SBX + SBN[0] * 1.5, SBY, SBZ + SBN[2] * 1.5);
const bpt = (u, v) => [SBX + SBN[2] * (u - 0.5) * SBW + SBN[0] * 0.1, SBY + (0.5 - v) * SBH, SBZ - SBN[0] * (u - 0.5) * SBW + SBN[2] * 0.1];    // a point on the board (u, v in 0..1 from top-left)

// ───────────────────────── the players. Models face +x; rotation.y = -PI/2 faces +z (towards the camera), +PI/2 faces -z.
const racket = () => { const g = new THREE.Group(); const b = new GB(); b.cyl(0.022, 0.026, 0.3, 6, 0x23262E, 0, 0.15, 0); b.cyl(0.012, 0.012, 0.14, 4, 0xE8E8E8, 0.04, 0.34, 0, 0, 0, -0.5); b.cyl(0.012, 0.012, 0.14, 4, 0xE8E8E8, -0.04, 0.34, 0, 0, 0, 0.5);
  const h = b.mesh(); g.add(h); const fr = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.016, 4, 14), new THREE.MeshLambertMaterial({ color: 0xE8E8E8 })); fr.scale.set(0.82, 1.06, 1); fr.position.set(0, 0.56, 0); fr.rotation.y = Math.PI / 2; g.add(fr);
  const st = new THREE.Mesh(new THREE.CircleGeometry(0.14, 12), new THREE.MeshBasicMaterial({ color: 0xF4F4EE, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })); st.scale.set(0.82, 1.06, 1); st.position.copy(fr.position); st.rotation.y = Math.PI / 2; g.add(st); return g; };
const player = o => { const g = runner(Object.assign({ nobib: true, shoe: 0xFFFFFF }, o)); scene.add(g); const r = racket(); g.userData.arms[1].add(r); r.position.set(0.27, -0.3, 0); r.rotation.z = -1.1; const up = armsUp(o.sleeve ?? o.shirt, o.skin); g.add(up); return { g, r, up }; };
const CH = player({ shirt: 0xFAFAF6, shorts: 0xFAFAF6, sleeve: 0xFAFAF6, skin: SKIN[3], hair: 0x3A2A1E });       // the champion (white), far side, near the stand
const OP = player({ shirt: 0x24336E, shorts: 0x24336E, sleeve: 0x24336E, skin: SKIN[1], hair: 0x1C1C22 });         // his opponent (navy), near side
// the umpire (seated high), six ball kids (crouched), two line judges
const UMP = person({ robe: 0x24336E, skin: SKIN[4], short: 0x9A9FA6, s: 0.95 }); UMP.position.set(UCX + 0.05, 2.2, ZN); UMP.rotation.y = Math.PI; scene.add(UMP);
const KIDS = [[-6.9, ZN - 0.7], [6.9, ZN - 0.9], [-4.6, 3.3], [7.6, 2.9], [-7.6, ZNB + 4.0], [7.6, ZNB + 4.0]].map(([x, z], i) => { const m = person({ robe: 0x2E5A44, skin: SKIN[(i + 2) % 5], short: 0x1C1C22, s: 0.72 }); m.position.set(x, 0, z); m.rotation.y = -Math.atan2(ZN - z, 0 - x); m.scale.y = 0.62; scene.add(m); return m; });
const JUDGES = [[-HWD - 1.6, ZF - 1.4], [HWD + 1.6, ZF - 1.4]].map(([x, z], i) => { const m = person({ robe: 0x24336E, skin: SKIN[i ? 0 : 3], hat: 0xF2EFE6, s: 0.95 }); m.position.set(x, 0, z); m.rotation.y = -Math.atan2(ZN - z, 0 - x); scene.add(m); return m; });
// the trophy (a gold cup)
const TROPHY = (() => { const b = new GB(); b.cyl(0.16, 0.2, 0.1, 10, 0xF7B500, 0, 0.05, 0); b.cyl(0.04, 0.06, 0.22, 8, 0xF7B500, 0, 0.21, 0); b.cyl(0.24, 0.1, 0.34, 12, 0xF7B500, 0, 0.49, 0); b.cyl(0.25, 0.25, 0.04, 12, 0xFFD54A, 0, 0.67, 0);
  for (const s of [-1, 1]) { b.box(0.05, 0.22, 0.05, 0xF7B500, s * 0.3, 0.52, 0); b.box(0.1, 0.05, 0.05, 0xF7B500, s * 0.26, 0.62, 0); b.box(0.1, 0.05, 0.05, 0xF7B500, s * 0.26, 0.42, 0); }
  const m = new THREE.Mesh(b.geo(), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xA86A00, emissiveIntensity: 0.45 })); m.castShadow = true; scene.add(m); return m; })();
const trophyGlow = glowSprite(3.0, 0xFFD27A);

// the ball (enlarged for the eye), its glow and a short trail. Frame 0: it sits on the tape; it pops up in slow motion and drops on his side.
const BALL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), new THREE.MeshLambertMaterial({ color: 0xDDF23A, emissive: 0x6A7A00, emissiveIntensity: 0.55 })); BALL.castShadow = true; scene.add(BALL);
const ballGlow = glowSprite(1.4, 0xF4FFB0);
const TRAIL = Array.from({ length: 9 }, (_, k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.1 * (1 - k * 0.08), 8, 6), new THREE.MeshBasicMaterial({ color: 0xF4FFC8, transparent: true, opacity: 0, depthWrite: false })); scene.add(m); return m; });
const BX0 = 0.7, BY0 = tapeY(0.7) + 0.035 + 0.11, BLAND = [0.42, 0.11, ZN - 1.45];
function ballAt(t) {
  if (t < T.land) {                                                            // the slow pop: up from the tape to the apex, then down onto his side
    const u = seg(t, -0.15, T.land);
    const yUp = BY0 + (2.75 - BY0) * Math.sin(Math.PI / 2 * seg(t, -0.15, T.apex));
    const yDn = 2.75 - (2.75 - BLAND[1]) * Math.pow(seg(t, T.apex, T.land), 1.7);
    return [lerp(BX0, BLAND[0], u), t < T.apex ? yUp : yDn, lerp(ZN + 0.02, BLAND[2], Math.pow(u, 1.25))];
  }
  const v = t - T.land;                                                         // then at full speed: small bounces towards the baseline, then rolling
  const b1 = 0.42, b2 = 0.62; let y;
  if (v < b1) y = BLAND[1] + 1.0 * 4 * (v / b1) * (1 - v / b1); else if (v < b1 + b2 * 0.5) { const w = (v - b1) / (b2 * 0.5); y = BLAND[1] + 0.32 * 4 * w * (1 - w); } else y = BLAND[1];
  const d = Math.min(3.2, v * 2.4 * Math.exp(-v * 0.25));
  return [BLAND[0] - d * 0.15, y, BLAND[2] - d];
}

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame)
// The first 10 seconds change picture about every 1.5 s: a quick move (mv 3) on a word.
const BCN = SBR * 180 / Math.PI;                                                 // the board faces this azimuth
const CHP = [1.0, 1.3, ZN - 3.9];
const FIN = QP.get('fin') ? JSON.parse(QP.get('fin')) : { tg: [-3.2, 1.2, 10], d: 34, az: 10, el: 16, dn: -3 };                                                // where the champion stops when the ball drops
const CAM = [
  { t: 0, tg: [0.3, 2.2, 16.0], d: 43, az: 8, el: 12, dn: 3 },                                  // frame 0: the stadium, the ball on the tape, the stand, you
  { t: T.beat2, tg: [0.3, 2.2, 16.3], d: 39, az: 7, el: 11.2, dn: 3 },                          // the stands rise
  { t: T.still - 0.05, tg: [0.4, 1.9, 17.4], d: 30, az: 6, el: 9, dn: 2.5, mv: 1 },             // closer: the ball over the net
  { t: T.still + 0.3, tg: [0.55, 2.5, ZN - 0.5], d: 11.5, az: 14, el: 3.5, dn: 0.8, mv: 3 },         // "still": the net, the ball, the champion, the crowd behind
  { t: T.air - 0.05, tg: [0.55, 2.6, ZN - 0.6], d: 10.8, az: 12, el: 3.5, dn: 0.8 },
  { t: T.air + 0.25, tg: [0.55, 2.2, ZN], d: 9.5, az: 58, el: 4, dn: 0.5, mv: 3 },             // "in the air": low beside the net, the ball against the stand
  { t: T.drops - 0.05, tg: [0.5, 1.6, ZN - 0.4], d: 9.0, az: 55, el: 5, dn: 0.5 },
  { t: T.drops + 0.3, tg: [0.6, 1.1, ZN - 1.9], d: 12.5, az: 9, el: 7, dn: 1.5, mv: 3 },         // it drops on his side
  { t: T.his2 - 0.05, tg: [0.6, 1.0, ZN - 2.2], d: 12, az: 10, el: 7, dn: 1.5 },
  { t: T.his2 + 0.25, tg: [CHP[0], 1.3, CHP[2]], d: 10.5, az: 22, el: 6, dn: 1.5, mv: 3 },     // his face: the point is lost
  { t: T.b3 - 0.05, tg: [CHP[0], 1.3, CHP[2]], d: 10, az: 24, el: 6, dn: 1.5 },
  { t: T.wins + 0.15, tg: [0.6, 2.4, ZN - 3.5], d: 24, az: 7, el: 9, dn: 2.5, mv: 3 },          // he still wins the match: arms up, the stands up
  { t: T.thats - 0.05, tg: [0.6, 2.4, ZN - 3.5], d: 23, az: 6, el: 9, dn: 2.5 },
  { t: T.thats + 0.35, tg: [-10.2, 4.4, 1.0], d: 30, az: 7, el: 4, dn: 3.5, mv: 3 },              // the turn: you, and the board rising beside you
  { t: T.trade - 0.1, tg: [-10.4, 5.4, 1.0], d: 31, az: 6, el: 4, dn: 3 },
  { t: T.trade + 0.35, tg: BT, d: 33, az: 4, el: 3.5, dn: 2.2, mv: 3 },                           // your last ten trades
  { t: T.why - 0.05, tg: BT, d: 32.5, az: 5, el: 3.5, dn: 2.2 },
  { t: T.why + 0.4, tg: [-3.0, 4.2, 15], d: 68, az: 20, el: 15, dn: 2, mv: 3 },                // "here's why": the whole stadium
  { t: T.b5 + 0.2, tg: [-3.5, 4.2, 14], d: 64, az: 21, el: 14, dn: 2 },
  { t: T.roger + 0.05, tg: BT, d: 33.5, az: 5, el: 3, dn: 2.2, mv: 3 },                         // his career: points won
  { t: T.ff5 - 0.1, tg: BT, d: 32.5, az: 3, el: 3, dn: 2.2 },
  { t: T.ff5 + 0.25, tg: [SBX + 0.4, SBY - 2.6, SBZ], d: 25, az: 6, el: 3, dn: 1.6, mv: 3 },     // 54%
  { t: T.b6 - 0.1, tg: [SBX + 0.4, SBY - 2.4, SBZ], d: 25.5, az: 5, el: 3, dn: 1.8 },
  { t: T.eighty - 0.15, tg: BT, d: 32, az: 6, el: 2.5, dn: 2.2, mv: 3 },                        // about 80% of his matches
  { t: T.b7 - 0.05, tg: BT, d: 31, az: 7, el: 2.5, dn: 2.2 },
  { t: T.long7 + 0.1, tg: [0.6, 1.6, ZN - 3], d: 19, az: 24, el: 7, dn: 2, mv: 3 },             // a long match: the court
  { t: T.small - 0.1, tg: [0.6, 1.6, ZN - 3], d: 18, az: 21, el: 7, dn: 2 },
  { t: T.small + 0.25, tg: BT, d: 32.5, az: 4, el: 3, dn: 2.2, mv: 3 },                         // a small edge adds up: the lines
  { t: T.rehook - 0.05, tg: BT, d: 32, az: 3, el: 3, dn: 2.2 },
  { t: T.say + 0.2, tg: [YX - 0.9, 2.2, YZ], d: 11.5, az: -14, el: 5, dn: 1.5, mv: 3 },            // rehook: close on you, your phone up; the board turns to your trades
  { t: T.ff8 - 0.1, tg: [YX - 0.9, 2.3, YZ], d: 10.8, az: -16, el: 5, dn: 1.5 },
  { t: T.ff8 + 0.3, tg: BT, d: 32, az: 5, el: 3, dn: 2.2, mv: 3 },                              // you, 54%
  { t: T.b9 - 0.05, tg: BT, d: 31.5, az: 4, el: 3, dn: 2.2 },
  { t: T.hundred + 0.15, tg: [SBX + 1.2, SBY + 0.2, SBZ], d: 29.5, az: 3, el: 3, dn: 2.2, mv: 1 },   // a hundred trades: the fan
  { t: T.three - 0.1, tg: [SBX + 1.2, SBY + 0.2, SBZ], d: 29, az: 2, el: 3, dn: 2.2 },
  { t: T.three + 0.2, tg: [SBX + 0.6, SBY - 2.6, SBZ], d: 25, az: 6, el: 2.5, dn: 2.5, mv: 3 },    // the tally: 76 ahead
  { t: T.b10 - 0.05, tg: [SBX + 0.6, SBY - 2.6, SBZ], d: 25, az: 5, el: 2.5, dn: 2.5 },
  { t: T.ten + 0.1, tg: [SBX + 1.2, SBY + 0.2, SBZ], d: 30, az: 5, el: 3, dn: 2.2, mv: 3 },        // after ten: the zoom
  { t: T.less - 0.05, tg: [SBX + 1.2, SBY, SBZ], d: 29.5, az: 6, el: 3, dn: 2.2 },
  { t: T.less + 0.25, tg: [SBX + 0.6, SBY - 2.6, SBZ], d: 25, az: 7, el: 2.5, dn: 2.5, mv: 3 },    // the tally: 48 ahead
  { t: T.b11 - 0.05, tg: [SBX + 0.6, SBY - 2.6, SBZ], d: 25, az: 8, el: 2.5, dn: 2.5 },
  { t: T.lost11 + 0.1, tg: [0.0, 2.3, ZN - 2.4], d: 12, az: 10, el: 8, dn: 1, mv: 3 },            // he lost almost half his points...
  { t: T.lifted - 0.1, tg: [0.0, 2.5, ZN - 2.4], d: 11, az: 13, el: 7, dn: 1 },
  { t: T.lifted + 0.25, tg: [0.0, 2.9, ZN - 2.4], d: 9.5, az: 16, el: 5, dn: 0.5, mv: 3 },        // ...and lifted the trophy
  { t: T.you11 - 0.05, tg: [0.0, 2.9, ZN - 2.4], d: 9.2, az: 18, el: 5, dn: 0.5 },
  { t: T.you11 + 0.3, tg: [YX - 0.8, 2.3, YZ], d: 11.5, az: -14, el: 6, dn: 1.5, mv: 3 },          // you lose almost half your trades...
  { t: T.quit - 0.1, tg: [YX - 0.8, 2.3, YZ], d: 10.8, az: -16, el: 6, dn: 1.5 },
  { t: T.quit + 0.2, tg: [YX - 0.4, 1.9, YZ], d: 8.2, az: -18, el: 6, dn: 1.2, mv: 3 },           // ...and quit
  { t: T.b12 - 0.05, tg: [YX - 0.4, 1.9, YZ], d: 8.0, az: -19, el: 6, dn: 1.2 },
  { t: T.b12 + 1.4, tg: FIN.tg, d: FIN.d, az: FIN.az, el: FIN.el, dn: FIN.dn, mv: 1 },            // sunset: the champion with the trophy, you, the board
  { t: DUR + 0.4, tg: [FIN.tg[0] - 0.6, FIN.tg[1] + 0.4, FIN.tg[2] - 2.0], d: FIN.d - 10, az: FIN.az - 7, el: FIN.el + 2, dn: FIN.dn },   // a steady push in on you and the champion to the last frame
];
for (const k of CAM) if (k.cp) { const dx = k.cp[0] - k.tg[0], dy = k.cp[1] - k.tg[1], dz = k.cp[2] - k.tg[2]; k.d = Math.hypot(dx, dy, dz); k.el = Math.asin(dy / k.d) * 180 / Math.PI; k.az = Math.atan2(dx, dz) * 180 / Math.PI; }
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const d = lerp(a.d, b.d, u), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.010 * d, Math.sin(t * 1.3 + 1) * 0.006 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 0.9), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── the board's pictures (drawn on its canvas)
const GOLD = '#FFC84A', AMB = '#F7A600', WHITE = '#FFFDF5', DIM = 'rgba(255,253,245,.55)', GRN = '#3BE08E', RED = '#FF5A4E', BG = '#0C1222', GREY = '#9AA3B5';
// your last ten trades at the turn (4 wins, 6 losses), his 100 points in a shuffled order (54 won), 10 matches (8 won)
const LAST10 = [0, 1, 0, 0, 1, 0, 1, 0, 0, 1];
const PTS = (() => { const r = rng(5404), a = Array.from({ length: 100 }, (_, i) => i < 54 ? 1 : 0); for (let i = 99; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
// a small edge adding up: 12 model matches of 150 points at 54%: points won minus points lost, point by point
// the sample keeps the share the odds give: about 82% of such matches end ahead (Binomial(150, 0.54)), so 10 of 12 here
const LINES = (() => { const r = rng(15401), out = []; let up = 0, dn = 0; while (out.length < 12) { let s = 0; const p = [0]; for (let k = 0; k < 150; k++) { s += r() < 0.54 ? 1 : -1; p.push(s); } if (s > 0 && up < 10) { up++; out.push(p); } else if (s <= 0 && dn < 2) { dn++; out.push(p); } } return out; })();
// your trades: 100 runs of 100 trades at 54% (wins and losses the same size). Drawn so that the counts after 10 and after 100 trades are
// the exact odds rounded (odds.py): after 100: 76 ahead, 6 level, 18 behind; after 10: 48, 24, 28 (joint table from the same sums).
const FAN = (() => { const r = rng(10404), want = [[40, 2, 6], [18, 2, 4], [18, 2, 8]], have = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], out = [];
  const cat = (s) => s > 0 ? 0 : s === 0 ? 1 : 2; let guard = 0;
  while (out.length < 100 && guard++ < 200000) { let s = 0; const p = [0]; for (let k = 0; k < 100; k++) { s += r() < 0.54 ? 1 : -1; p.push(s); } const a = cat(p[10]), b = cat(p[100]); if (have[a][b] < want[a][b]) { have[a][b]++; out.push({ p, a, b }); } }
  const ord = rng(777); for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(ord() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; })();
const catCol = c => c === 0 ? GRN : c === 1 ? GREY : RED;
function tile(g, x, y, w, h, won, a = 1) { g.globalAlpha = a; g.fillStyle = won ? GRN : RED; rr(g, x, y, w, h, Math.min(8, w * 0.2)); g.fill(); g.globalAlpha = 1; }
function cupIcon(g, x, y, s, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x - 18 * s, y - 20 * s); g.lineTo(x + 18 * s, y - 20 * s); g.quadraticCurveTo(x + 16 * s, y + 4 * s, x, y + 8 * s); g.quadraticCurveTo(x - 16 * s, y + 4 * s, x - 18 * s, y - 20 * s); g.fill(); g.fillRect(x - 3 * s, y + 6 * s, 6 * s, 10 * s); g.fillRect(x - 11 * s, y + 15 * s, 22 * s, 5 * s); }
function axes(g, X0, X1, Y0, Y1, yz, xlab, n) {
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(X0, Y1); g.lineTo(X0, Y0); g.stroke();
  g.setLineDash([12, 10]); g.strokeStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.moveTo(X0, yz); g.lineTo(X1, yz); g.stroke(); g.setLineDash([]);
  ctext(g, 'even', X0 + 8, yz - 22, '700 26px Inter', DIM, 'left'); ctext(g, xlab, (X0 + X1) / 2, Y0 + 40, '700 28px Inter', DIM); ctext(g, '0', X0, Y0 + 40, '700 26px JBM', DIM); ctext(g, n + '', X1, Y0 + 40, '700 26px JBM', DIM, 'right');
  ctext(g, 'ahead ↑', X0 + 8, Y1 + 18, '700 26px Inter', GRN, 'left'); ctext(g, 'behind ↓', X0 + 8, Y0 - 18, '700 26px Inter', RED, 'left');
}
function tally(g, y, a, l, b, show) {
  const items = [['ahead', a, GRN], ['level', l, GREY], ['behind', b, RED]];
  items.forEach(([lab, n, col], i) => { const x = 140 + i * 244; const k = Math.round(n * c01(show)); g.fillStyle = 'rgba(255,255,255,.07)'; rr(g, x - 110, y - 70, 220, 140, 20); g.fill(); ctext(g, k + '', x, y - 12, '900 76px JBM', col); ctext(g, lab, x, y + 46, '700 28px Inter', DIM); });
  ctext(g, 'out of 100 runs', 384, y + 102, '600 26px Inter', DIM);
}
function drawBoard(t) {
  const g = BD.g, w = 768, h = 1056;
  const ph = t < T.why ? 0 : t < T.b6 ? 1 : t < T.b7 ? 2 : t < T.small - 0.15 ? 2 : t < T.rehook ? 3 : t < T.b9 ? 4 : t < T.b10 ? 5 : t < T.b11 ? 6 : 7;
  g.fillStyle = BG; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,225,160,.35)'; g.lineWidth = 4; rr(g, 14, 14, w - 28, h - 28, 26); g.stroke();
  if (ph === 0) {                                                                // the turn: your last ten trades, and a QUIT button
    ctext(g, 'YOUR LAST 10 TRADES', w / 2, 96, '800 44px Figtree', GOLD);
    LAST10.forEach((won, i) => { const a = seg(t, T.part + i * 0.07, T.part + i * 0.07 + 0.15); if (a <= 0) return; const x = 70 + (i % 5) * 128, y = 200 + Math.floor(i / 5) * 190; tile(g, x, y + (1 - eo(a)) * 30, 116, 150, won, a); ctext(g, won ? 'W' : 'L', x + 58, y + 75, '900 70px Figtree', '#0C1222'); });
    const q = seg(t, T.forget, T.forget + 0.3); if (q > 0) { const pul = 1 + 0.06 * Math.sin(t * 9); g.save(); g.translate(w / 2, 760); g.scale(back(q) * pul, back(q) * pul); g.fillStyle = RED; rr(g, -230, -80, 460, 160, 80); g.fill(); ctext(g, 'QUIT?', 0, 4, '900 96px Figtree', '#FFFFFF'); g.restore(); }
    ctext(g, '4 won · 6 lost', w / 2, 950, '700 34px Inter', DIM);
    return;
  }
  if (ph === 1) {                                                                // his career: 54% of points won
    ctext(g, 'ROGER FEDERER · CAREER', w / 2, 84, '800 40px Figtree', GOLD); ctext(g, 'points won', w / 2, 134, '600 32px Inter', DIM);
    const fill = seg(t, T.federer, T.ff5 - 0.1), so = eio(seg(t, T.ff5 - 0.05, T.ff5 + 0.7));
    const sorted = PTS.slice().sort((a, b) => b - a);
    for (let i = 0; i < 100; i++) { if (i / 100 > fill * 1.01) continue; const won = so > 0.5 ? sorted[i] : PTS[i]; const x = 64 + (i % 10) * 66, y = 186 + Math.floor(i / 10) * 66; tile(g, x, y, 56, 56, won, 1); }
    const n = Math.round(54 * c01(seg(t, T.ff5 - 0.1, T.ff5 + 0.35)));
    if (t > T.ff5 - 0.1) { g.save(); g.translate(w / 2, 900); const s = 1 + 0.1 * win(t, T.ff5 + 0.3, T.ff5 + 0.7, 0.05, 0.3); g.scale(s, s); ctext(g, n + '%', 0, 0, '900 150px JBM', GRN); g.restore(); ctext(g, 'won', w / 2, 990, '700 32px Inter', DIM); }
    else ctext(g, '? %', w / 2, 900, '900 150px JBM', DIM);
    return;
  }
  if (ph === 2) {                                                                // ...but about 80% of his matches
    ctext(g, 'ROGER FEDERER · CAREER', w / 2, 84, '800 40px Figtree', GOLD);
    ctext(g, 'POINTS', 72, 176, '800 34px Figtree', WHITE, 'left'); g.fillStyle = GRN; g.fillRect(72, 206, 624 * 0.54, 54); g.fillStyle = RED; g.fillRect(72 + 624 * 0.54, 206, 624 * 0.46, 54);
    ctext(g, '54%', 72 + 624 * 0.27, 234, '900 40px JBM', '#0C1222'); ctext(g, '46%', 72 + 624 * 0.77, 234, '900 40px JBM', '#0C1222');
    ctext(g, 'MATCHES', 72, 352, '800 34px Figtree', WHITE, 'left');
    for (let i = 0; i < 10; i++) { const a = seg(t, T.eighty - 0.2 + i * 0.06, T.eighty + i * 0.06), won = i !== 3 && i !== 7; if (a <= 0) continue; const x = 72 + (i % 5) * 128, y = 390 + Math.floor(i / 5) * 150; tile(g, x, y + (1 - eo(a)) * 24, 112, 130, won, a); if (won) cupIcon(g, x + 56, y + 62, 1.4, '#0C1222'); else ctext(g, '✕', x + 56, y + 66, '900 60px Figtree', '#0C1222'); }
    const u = seg(t, T.eighty, T.eighty + 0.4); if (u > 0) { g.globalAlpha = u; ctext(g, 'about 80%', w / 2, 800, '900 104px JBM', GRN); ctext(g, 'of 1,526 matches · his own count', w / 2, 880, '700 34px Inter', DIM); g.globalAlpha = 1; }
    ctext(g, 'his own figures · Dartmouth, 9 Jun 2024', w / 2, 980, '600 26px Inter', DIM);
    return;
  }
  if (ph === 3) {                                                                // a small edge adds up over a long match
    ctext(g, 'A SMALL EDGE ADDS UP', w / 2, 84, '800 44px Figtree', GOLD); ctext(g, '54% of points · 150 points a match', w / 2, 134, '600 30px Inter', DIM);
    const X0 = 90, X1 = w - 50, Y0 = 860, Y1 = 220, ymin = -24, ymax = 40, yf = v => Y0 - (Y0 - Y1) * (v - ymin) / (ymax - ymin), xf = k => X0 + (X1 - X0) * k / 150;
    axes(g, X0, X1, Y0, Y1, yf(0), 'points →', 150);
    const prog = seg(t, T.small - 0.1, T.adds + 0.4), K = Math.floor(150 * prog);
    LINES.forEach((p, j) => { const end = p[150], col = end > 0 ? GRN : end === 0 ? GREY : RED; g.strokeStyle = col; g.globalAlpha = 0.85; g.lineWidth = 4; g.beginPath(); for (let k = 0; k <= K; k++) { const x = xf(k), y = yf(p[k]); if (k) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); g.globalAlpha = 1; });
    const ahead = LINES.filter(p => p[150] > 0).length; const u = seg(t, T.adds, T.adds + 0.3);
    if (u > 0) { g.globalAlpha = u; ctext(g, ahead + ' of 12 end ahead', w / 2, 950, '800 44px Figtree', GRN); g.globalAlpha = 1; }
    return;
  }
  if (ph === 4) {                                                                // rehook: you, 54% of your trades
    ctext(g, 'YOU', w / 2, 92, '900 60px Figtree', AMB); ctext(g, 'win 54% of your trades', w / 2, 150, '700 34px Inter', WHITE);
    const fill = seg(t, T.win8, T.trades8);
    for (let i = 0; i < 100; i++) { if (i / 100 > fill * 1.01) continue; const x = 64 + (i % 10) * 66, y = 210 + Math.floor(i / 10) * 66; tile(g, x, y, 56, 56, i < 54, 1); }
    ctext(g, 'wins and losses the same size · no fees', w / 2, 900, '600 28px Inter', DIM);
    const q = 0.5 + 0.5 * Math.sin(t * 6); ctext(g, 'where are you after...?', w / 2, 970, '800 40px Figtree', 'rgba(255,200,74,' + (0.6 + 0.4 * q).toFixed(2) + ')');
    return;
  }
  // ph 5 and 6: the fan of 100 runs (100 trades, then a zoom to the first 10); ph 7: the same number on both sides
  if (ph === 5 || ph === 6) {
    const zoom = ph === 6 ? eio(seg(t, T.ten - 0.1, T.ten + 0.6)) : 0, N = lerp(100, 10, zoom);
    ctext(g, 'YOUR TRADES · 100 RUNS', w / 2, 80, '800 40px Figtree', GOLD); ctext(g, 'wins minus losses, trade by trade', w / 2, 126, '600 28px Inter', DIM);
    const X0 = 90, X1 = w - 50, Y0 = 690, Y1 = 180, ymin = lerp(-22, -8, zoom), ymax = lerp(34, 10, zoom), yf = v => Y0 - (Y0 - Y1) * c01((v - ymin) / (ymax - ymin)), xf = k => X0 + (X1 - X0) * k / N;
    axes(g, X0, X1, Y0, Y1, yf(0), 'trades →', Math.round(N));
    const prog = ph === 5 ? seg(t, T.hundred - 0.25, T.ahead9 + 0.2) : 1, K = Math.min(100, Math.floor(100 * prog));
    const kEnd = ph === 6 ? Math.min(100, Math.ceil(N) + 1) : K;
    g.save(); g.beginPath(); g.rect(X0, Y1 - 10, X1 - X0 + 6, Y0 - Y1 + 20); g.clip();
    FAN.forEach(f => { const c = ph === 6 ? f.a : f.b; g.strokeStyle = (ph === 5 && K < 100) ? 'rgba(200,210,230,.55)' : catCol(c); g.globalAlpha = ph === 6 ? 0.5 : 0.42; g.lineWidth = ph === 6 ? 4 : 3; g.beginPath();
      for (let k = 0; k <= kEnd; k++) { const x = xf(k) + (ph === 6 ? (hash(f.p[3] * 7 + k) - 0.5) * 0 : 0), y = yf(f.p[k] + ((FAN.indexOf(f) % 7) - 3) * 0.06 * (1 - zoom)); if (k) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); g.globalAlpha = 1; });
    g.restore();
    if (ph === 6) { g.strokeStyle = AMB; g.lineWidth = 4; g.setLineDash([10, 8]); const x = xf(10); g.beginPath(); g.moveTo(x, Y1 - 6); g.lineTo(x, Y0 + 6); g.stroke(); g.setLineDash([]); ctext(g, '10', x, Y1 - 26, '900 30px JBM', AMB); }
    else if (K >= 100) { g.strokeStyle = AMB; g.lineWidth = 4; g.setLineDash([10, 8]); const x = xf(100); g.beginPath(); g.moveTo(x - 2, Y1 - 6); g.lineTo(x - 2, Y0 + 6); g.stroke(); g.setLineDash([]); ctext(g, '100', x - 40, Y1 - 26, '900 30px JBM', AMB); }
    if (ph === 5) tally(g, 860, 76, 6, 18, seg(t, T.ahead9 - 0.1, T.four + 0.2)); else tally(g, 860, 48, 24, 28, seg(t, T.less - 0.15, T.half10 + 0.25));
    const hl = ph === 5 ? win(t, T.three - 0.05, T.b10, 0.15, 0.3) : win(t, T.less, T.b11, 0.15, 0.3); if (hl > 0) { g.strokeStyle = 'rgba(59,224,142,' + (0.9 * hl).toFixed(2) + ')'; g.lineWidth = 6; rr(g, 140 - 116, 860 - 76, 232, 152, 22); g.stroke(); }
    return;
  }
  // ph 7: him and you: 46 in 100 lost, a trophy and a QUIT
  ctext(g, 'LOST', w / 2, 86, '800 44px Figtree', GOLD);
  const panel = (y, who, what, col, end, a) => { g.globalAlpha = a; g.fillStyle = 'rgba(255,255,255,.07)'; rr(g, 40, y, w - 80, 400, 26); g.fill(); ctext(g, who, 80, y + 64, '900 52px Figtree', col, 'left'); ctext(g, '46', 80, y + 196, '900 170px JBM', RED, 'left'); ctext(g, 'in 100 ' + what, 330, y + 196, '800 40px Figtree', WHITE, 'left'); end(y); g.globalAlpha = 1; };
  panel(140, 'HIM', 'points', WHITE, y => { cupIcon(g, 600, y + 330, 2.0, GOLD); ctext(g, 'TROPHY', 380, y + 330, '900 46px Figtree', GOLD); }, seg(t, T.lost11, T.lost11 + 0.3));
  panel(590, 'YOU', 'trades', AMB, y => { const q = seg(t, T.quit - 0.05, T.quit + 0.25); g.fillStyle = q > 0 ? RED : 'rgba(255,90,78,.35)'; rr(g, 300, y + 290, 340, 84, 42); g.fill(); ctext(g, 'QUIT', 470, y + 334, '900 52px Figtree', '#FFFFFF'); }, seg(t, T.lose11, T.lose11 + 0.3));
}

// ───────────────────────── overlay (captions, labels)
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
{ const st = document.createElement('style'); st.textContent = `
.stampx{font:900 92px/1 'Figtree',sans-serif;color:#FF5A4E;-webkit-text-stroke:3px #12131C;transform-origin:50% 50%;}
.score{font:900 64px/1 'Figtree',sans-serif;color:#FFFDF5;letter-spacing:.02em;text-shadow:0 6px 0 #12131C,0 0 30px rgba(5,7,20,.7);white-space:nowrap;}
.score em{font-style:normal;color:#FFC84A;}
`; document.head.appendChild(st); }
const youTag = mk('tag am', 'you');
const placeChip = mk('chip', TIM.sub || 'a final · match point');
const mpTag = mk('tag lg', 'match point');
const deuceTag = mk('score', 'point lost · <em>deuce</em>');
const winTag = mk('score', 'game · set · <em>match</em>');
const turnChip = mk('chip am', 'you forget this · when you trade');
const whyChip = mk('chip', 'his whole career · his own figures');
const ruleChip = mk('chip am', 'a small edge · adds up over a long match');
const rehookChip = mk('chip am', 'you win 54% · where are you?');
const champTag = mk('tag lg', 'lost <b>46</b> in 100 points');
const youLost = mk('tag am', 'lost <b>46</b> in 100 trades');
const quitX = mk('stampx', 'QUIT');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = "Federer's own figures: his Dartmouth speech, 9 Jun 2024 (Dartmouth, Fortune, SI). The match is drawn.\nTrades: an example, 54% wins, same-size wins and losses, no fees; exact odds, odds.py. Not advice.";
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

function updateUI(t) {
  SH = shAt(t); YMIN = SH0 ? 540 + 160 * SH / SH0 : 540;
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  // you
  putW(youTag, proj(YX, 2.55, YZ), Math.max(win(t, -1, T.still + 0.25, 0.01, 0.2), win(t, T.thats + 0.2, T.why + 0.3, 0.2, 0.2), win(t, T.say + 0.2, T.ff8 + 0.2, 0.2, 0.2), win(t, T.b12 + 1.2, DUR + 1, 0.3, 0.1)), 1);
  // the live moment
  put(placeChip, W / 2, 472, win(t, 0.5, T.b3 - 0.1, 0.25, 0.2), pop(t, 0.5));
  putW(mpTag, proj(0.6, 3.4, ZN), win(t, T.match + 0.05, T.still + 0.25, 0.2, 0.2), pop(t, T.match + 0.05));
  putW(deuceTag, proj(CHP[0], 3.0, CHP[2]), win(t, T.land + 0.25, T.b3 - 0.05, 0.15, 0.2), pop(t, T.land + 0.25));
  putW(winTag, proj(CH.g.position.x, 3.4, CH.g.position.z), win(t, T.wins, T.thats + 0.1, 0.15, 0.2), pop(t, T.wins) * (1 + 0.06 * win(t, T.wins, T.wins + 0.3, 0.05, 0.2)));
  put(turnChip, W / 2, 472, win(t, T.forget, T.why - 0.05, 0.2, 0.2), pop(t, T.forget));
  put(whyChip, W / 2, 472, win(t, T.roger, T.b7 - 0.1, 0.25, 0.2), pop(t, T.roger));
  put(ruleChip, W / 2, 472, win(t, T.small, T.rehook - 0.1, 0.2, 0.2), pop(t, T.small));
  put(rehookChip, W / 2, 412, win(t, T.say, T.b9 + 0.2, 0.18, 0.2), pop(t, T.say));
  putW(champTag, proj(CH.g.position.x, 3.7, CH.g.position.z), win(t, T.lost11 + 0.1, T.you11 + 0.1, 0.2, 0.2), pop(t, T.lost11 + 0.1));
  putW(youLost, proj(YX, 2.7, YZ), win(t, T.lose11, T.b12 + 0.1, 0.2, 0.25), pop(t, T.lose11));
  { const p = proj(YX + 0.5, 1.85, YZ); place(quitX, Math.min(860, Math.max(220, p[0] + 80)), Math.max(YMIN + 120, p[1] + 60), p[2] ? win(t, T.quit, T.b12 + 0.1, 0.1, 0.2) : 0, pop(t, T.quit, 0.25) * (1.15 - 0.15 * seg(t, T.quit, T.quit + 0.2))); quitX.style.rotate = '-8deg'; }
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 1020, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function poseRunner(g, ph, amp, lean = 0) { g.userData.pose(ph, amp, lean); }
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];

  updateCrowd(t);
  FLASH.forEach(f => { const a = win(t, f.t, f.t + 0.14, 0.02, 0.1); f.sp.material.opacity = 0.95 * a; f.sp.visible = a > 0.01; });
  const clap = clapAt(t);
  BANK.forEach((b, i) => { b.arms.visible = (clap > 0.3 && i % 2 === 0) || (win(t, T.beat2 + (i % 5) * 0.08, T.land, 0.1, 0.1) > 0.5 && i % 3 === 0); b.m.position.y = Math.max(0, Math.sin(t * 7 + b.ph)) * 0.12 * clap; });
  // you: watching, hands up for the match point, cheering for the match, the phone up for your trades (three times), then down
  { const ph1 = win(t, T.thats - 0.1, T.why + 0.2, 0.2, 0.3), ph2 = win(t, T.say - 0.1, T.b9 + 0.6, 0.2, 0.3), ph3 = win(t, T.you11 - 0.05, T.b12 + 0.2, 0.2, 0.3), phn = Math.max(ph1, ph2, ph3);
    const ch = win(t, T.wins + 0.05, T.thats - 0.15, 0.1, 0.2), mp = win(t, T.beat2 + 0.2, T.land, 0.2, 0.15);
    phoneArm.visible = phn > 0.5; youArms.visible = (ch > 0.5 || mp > 0.5) && phn < 0.5;
    youG.position.y = Math.max(0, Math.sin(t * 8)) * 0.14 * ch;
    youG.rotation.y = lerp(youFace, youFace + 0.35, Math.max(ph1, ph2, win(t, T.b5, T.b11, 0.4, 0.4) * 0.6));       // turn towards the board while it talks
    youG.updateMatrixWorld(); const pp = new THREE.Vector3(0.47, 1.83, 0.3).applyMatrix4(youG.matrixWorld); phoneGlow.position.copy(pp); phoneGlow.material.opacity = 0.6 * phn * (0.8 + 0.2 * Math.sin(t * 6)); phoneGlow.visible = phn > 0.02;
    youRing.scale.setScalar(1.25 + 0.08 * Math.sin(t * 5)); YOU_MAT.emissiveIntensity = 0.14 + 0.4 * night; youLight.intensity = 22 * night; }
  // the champion: runs in (slow motion) after his shot, stops when it drops, crouches; arms up for the match; waves; lifts the trophy
  { const slow = t < T.land, tt = slow ? (t + 0.4) * 0.16 : 0, run = c01(seg(t, -0.4, T.land));
    const ex = [1.9, 0, ZF + 0.9];
    let x = lerp(ex[0], CHP[0], eo(run)), z = lerp(ex[2], CHP[2], eo(run)), lean = 0.0, amp = 0, phs = 0, crouch = 0, up = false, jump = 0;
    if (slow) { amp = 0.55; phs = 1.0 + tt * 9; lean = 0.25; }
    else if (t < T.wins) { crouch = win(t, T.land + 0.2, T.wins, 0.25, 0.2); }
    else if (t < T.b11) { up = t < T.why + 0.6 || win(t, T.b5 + 1.5, T.b7, 0.1, 0.1) > 0.5 && Math.sin(t * 5) > 0; jump = Math.max(0, Math.sin((t - T.wins) * 7)) * 0.35 * win(t, T.wins, T.why + 0.4, 0.05, 0.3); const w = seg(t, T.why, T.why + 3.5); x = lerp(CHP[0], 0.15, eio(w)); z = lerp(CHP[2], ZN - 2.4, eio(w)); amp = w > 0 && w < 1 ? 0.35 : 0; phs = t * 5.2; }
    else { const wk = seg(t, T.b12 + 0.3, T.b12 + 5.0); x = lerp(0.15, -3.1, eio(wk)); z = lerp(ZN - 2.4, 5.4, eio(wk)); up = true; amp = wk > 0 && wk < 1 ? 0.3 : 0; phs = t * 4.8;   // the lap of honour: towards the stand, and you
      if (wk > 0) CH.g.userData.walkRy = wk < 1 ? -Math.atan2(5.4 - (ZN - 2.4), -3.1 - 0.15) : -Math.PI / 2; }
    CH.g.position.set(x, jump, z); CH.g.rotation.y = (t > T.b12 + 0.3 && CH.g.userData.walkRy != null) ? CH.g.userData.walkRy : -Math.PI / 2; poseRunner(CH.g, phs, amp, lean); CH.g.scale.set(1, 1 - 0.22 * crouch, 1);
    CH.up.visible = up; CH.r.visible = !up || t < T.why + 0.6;
    const hold = t > T.b11 - 0.2, lift = hold ? back(seg(t, T.lifted - 0.15, T.lifted + 0.4)) : 0, lower = seg(t, T.b12 + 0.6, T.b12 + 1.4);
    TROPHY.visible = hold; TROPHY.position.set(x, lerp(lerp(1.2, 2.05, lift), 1.25, lower), z + 0.1); TROPHY.rotation.y = 0.4 * Math.sin(t * 1.3); CH.up.visible = up && (!hold || lift > 0.6) && lower < 0.5;
    trophyGlow.position.set(x, TROPHY.position.y + 0.4, z + 0.1); trophyGlow.material.opacity = hold ? 0.75 * win(t, T.lifted, T.you11 + 0.6, 0.2, 0.5) + 0.35 * night : 0; }
  // the opponent: sprints in (slow motion), punches the air when it drops, then walks to his bench
  { const slow = t < T.land, tt = slow ? (t + 0.4) * 0.16 : 0, run = c01(seg(t, -0.4, T.land));
    let x = lerp(-1.4, -2.8, eo(run)), z = lerp(ZNB - 0.6, ZN + 3.6, eo(run)), ry = Math.PI / 2, amp = slow ? 0.55 : 0, phs = 1.6 + tt * 9;
    const fist = win(t, T.land + 0.15, T.wins, 0.1, 0.2) > 0.5, walk = seg(t, T.wins + 0.4, T.wins + 5.0);
    if (walk > 0) { const tx = 7.6, tz = ZN + 2.4; x = lerp(-2.8, tx, eio(walk)); z = lerp(ZN + 3.6, tz, eio(walk)); ry = walk < 1 ? -Math.atan2(tz - (ZN + 3.6), tx + 2.8) : Math.PI; amp = walk < 1 ? 0.3 : 0; phs = t * 4.6; }
    OP.g.position.set(x, fist ? Math.max(0, Math.sin((t - T.land) * 8)) * 0.18 : 0, z); OP.g.rotation.y = ry; poseRunner(OP.g, phs, amp, slow ? 0.25 : walk > 0 && walk < 1 ? 0.12 : 0); OP.up.visible = fist; }
  // ball kids: crouched; one runs to fetch the ball after the point
  { const f = seg(t, T.land + 0.9, T.land + 3.2), from = [-6.9, ZN - 0.7], to = [ballAt(T.land + 3)[0] - 0.4, ballAt(T.land + 3)[2]], back2 = seg(t, T.land + 3.6, T.land + 6.0);
    const k = KIDS[0]; const x = back2 > 0 ? lerp(to[0], from[0], eio(back2)) : lerp(from[0], to[0], eio(f)), z = back2 > 0 ? lerp(to[1], from[1], eio(back2)) : lerp(from[1], to[1], eio(f));
    k.position.set(x, (f > 0 && f < 1) || (back2 > 0 && back2 < 1) ? Math.abs(Math.sin(t * 11)) * 0.08 : 0, z); k.scale.y = (f > 0 && back2 < 1) ? 0.72 : 0.62; }
  // the ball, its glow and trail; the net tape shivers after the clip
  { const p = ballAt(t), carry = t > T.land + 3.0 && t < T.land + 6.0; const kid = KIDS[0].position;
    if (carry) BALL.position.set(kid.x + 0.25, 0.7, kid.z); else if (t >= T.land + 6.0) BALL.visible = false; else BALL.position.set(...p);
    BALL.visible = t < T.land + 6.0; ballGlow.position.copy(BALL.position); ballGlow.material.opacity = 0.85 * (1 - seg(t, T.land + 0.3, T.land + 1.0));
    TRAIL.forEach((m, k) => { const q = ballAt(t - (k + 1) * 0.09); m.position.set(...q); m.material.opacity = t < T.land ? 0.4 * (1 - k / TRAIL.length) * seg(t, 0.1, 0.5) : 0; m.visible = t < T.land; });
    const sh = 0.035 * Math.exp(-t * 1.2) * Math.sin(t * 38); TAPE.forEach(m => { m.position.y = (0.914 + 1.07) / 2 + 0.02 + sh; }); NET.position.y = sh * 0.6; }
  // the umpire turns his head a little with the ball (small motion), the judges crouch for the match point
  UMP.rotation.y = Math.PI + 0.12 * Math.sin(t * 0.8); JUDGES.forEach((j, i) => { j.scale.y = t < T.land ? 0.8 : 1; });
  // the board
  { const up = back(seg(t, T.rise, T.forget + 0.15)); SBG.visible = t > T.rise - 0.02; SBG.position.y = -(SBY + SBH / 2 + 1.5) * (1 - up); boardGlow.visible = SBG.visible; }
  drawBoard(t); BD.tx.needsUpdate = true; boardGlow.material.opacity = 0.25 * (Math.max(win(t, T.rise, T.rise + 0.7, 0.05, 0.5), win(t, T.rehook, T.rehook + 0.7, 0.05, 0.5)) + 0.3 * night);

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
  const boxes = [[SX0, SX1, tierZ(NTIER - 1) - 0.5, TIER0 + 0.8, 0, tierY(NTIER - 1) + 0.5, 'end stand'], [SX0, SX1, tierZ(NTIER - 1) - 1, tierZ(NTIER - 1) + 12, ROOFY - 1.2, ROOFY + 0.4, 'roof'],
    [SBX - 4.6, SBX + 4.6, SBZ - 1.0, SBZ + 0.6, 0, SBY + SBH / 2 + 1, 'board'], [YX - 0.5, YX + 0.5, YZ - 0.5, YZ + 0.5, 0, 2.2, 'you'], [UCX - 0.6, UCX + 0.6, ZN - 0.6, ZN + 0.6, 0, 3.4, 'umpire chair'],
    [-NPX - 0.2, NPX + 0.2, ZN - 0.15, ZN + 0.15, 0, 1.15, 'net'], [SSX - 0.2, 24, SZ0, SZ1, 0, tierY(NST - 1) + 0.6, 'side stand R'], [-23, 23, 1.9, 2.2, 0, 1.15, 'rail']];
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', flashes: FLASH.map(f => r3(f.t)).sort((a, b) => a - b), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '800 58px JBM', '800 22px Inter', '700 19px Inter', '900 120px JBM', '900 150px JBM', '800 44px Figtree', '700 34px Inter', '600 30px Inter', '700 28px Inter', '900 60px Figtree', '900 76px JBM', '900 96px Figtree', '900 64px Figtree', '900 52px Figtree', '900 170px JBM', '900 104px JBM'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
