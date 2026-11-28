// The Last One Standing — episode 29 (turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a school field on a fair day. A thousand people on folding chairs in front of a stage play heads or tails:
// every toss the wrong half sits down (1,000 → 500 → 250 → … → 1, the expected halves). At the turn the stage screen becomes a chart and every
// right call a winning trade; then the field grows to the horizon (a million people guessing) and about a thousand light beams mark the ones
// still standing. The light goes; you sit in the crowd and look at the last one standing.
import * as THREE from 'three';
import { SKIN, rng, GB, person, bushTree, autumnTree, lamp, stall, house, BIGCOIN } from './kit.js';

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
const R0 = rng(20261129);
const OPEN = Object.assign({ words: 'question', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  r1: -0.35, beat2: 1.5,                                    // toss 1 has just landed on frame 0 (the wave of people sitting down is under way); toss 2 lands at 1.5 s and you are out
  ten0: wt(1, 'Ten') - 0.1, row: wt(1, 'row:') - 0.1, how: wt(1, 'how') - 0.1, doit: wt(1, 'do') - 0.1,
  turn: S(2) - 0.05, follow: wt(2, 'follow') - 0.1, people: wt(2, 'people') - 0.05, trade: wt(2, 'trade.') - 0.1,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, thousand: wt(4, 'thousand') - 0.1,
  b5: S(5) - 0.05, toss: wt(5, 'toss,') - 0.1, wrong: wt(5, 'wrong') - 0.1, sits: wt(5, 'sits') - 0.1,
  b6: S(6) - 0.05, ten1: wt(6, 'ten') - 0.1, tosses1: wt(6, 'tosses,') - 0.1, one1: wt(6, 'one') - 0.1, standing1: wt(6, 'standing.') - 0.1,
  b7: S(7) - 0.05, gift: wt(7, 'gift.') - 0.1, big: wt(7, 'big') - 0.1, crowd: wt(7, 'crowd.') - 0.1,
  b8: S(8) - 0.05, trading: wt(8, 'trading') - 0.1, same: wt(8, 'same') - 0.1, bigger: wt(8, 'bigger.') - 0.1,
  b9: S(9) - 0.05, see: wt(9, 'see') - 0.1, standing2: wt(9, 'standing.') - 0.1,
  rehook: S(10) - 0.05, ten2: wt(10, 'ten') - 0.1, row2: wt(10, 'row') - 0.1, skill1: wt(10, 'skill.') - 0.1,
  b11: S(11) - 0.05, isnt: wt(11, "isn't") - 0.1, million: wt(11, 'million') - 0.1, guessing: wt(11, 'guessing,') - 0.1, thousand2: wt(11, 'thousand') - 0.1,
  b12: S(12) - 0.05, ten3: wt(12, 'Ten', 0) - 0.1, luck: wt(12, 'luck.') - 0.1, ten4: wt(12, 'Ten', 1) - 0.1, skill2: wt(12, 'skill.') - 0.1,
  b13: S(13) - 0.05, maybe1: wt(13, 'Maybe', 0) - 0.1, genius: wt(13, 'genius.') - 0.1, maybe2: wt(13, 'Maybe', 1) - 0.1, last: wt(13, 'last') - 0.1, standing3: wt(13, 'standing.') - 0.1,
  end: E(13),
};
// the ten tosses (when each lands) and how many are still standing after each: the expected half every time
const RT = [T.r1, T.beat2, wt(1, 'do') - 0.1, wt(2, 'people'), wt(2, 'trade.') + 0.1, wt(5, 'toss,') + 0.12, wt(5, 'sits'), wt(6, 'ten'), wt(6, 'tosses,') + 0.45, wt(6, 'one') - 0.05];
const COUNTS = [1000, 500, 250, 125, 63, 31, 16, 8, 4, 2, 1];
const RES = [1, 0, 0, 1, 1, 0, 1, 0, 0, 1];                 // heads (1) or tails (0)
T.win = wt(6, 'standing.');                                  // the last one standing: the spotlight comes on
T.use = T.end + 0.3;
const landed = t => { let k = 0; while (k < 10 && t >= RT[k]) k++; return k; };
const THROW = RT.map((r, k) => k === 0 ? r - 1.05 : RT[k - 1] + 0.1);   // the host throws the coin again as soon as it lands
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 90, 620);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.5, 4200);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 900; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  NIGHT: P(0x070B24, 0x141C4B, 0x30326A, 0x262A5E, 0xB4C2FF, 2.1, 0x5567C4, 0x3A3048, 1.55, 1, 1, 250, 42, 0xFFF4D6, 30),
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.5, 0xCFE8FF, 0xD2AE7C, 1.7, 0, 0, 236, 54, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.2, 0xE8D2B0, 0xC08A55, 1.5, 0, 0.1, 246, 26, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9050, 2.6, 0xA98AC0, 0x8A5A44, 1.2, 0.12, 0.5, 256, 10, 0xFFB060, 50),
  DUSK: P(0x141A4C, 0x4A3F86, 0xC06A78, 0x6A4A78, 0x93A4F4, 1.7, 0x5A62B0, 0x3A2A40, 1.15, 0.65, 0.85, 252, 36, 0xFFF4D6, 30),
};
// a fair day on the school field: bright while the game is played, golden over the field of a million, sunset on the way back, night at the end
const SKY = [[0, 'DAY'], [T.b8, 'DAY'], [T.see + 1.2, 'GOLDEN'], [T.b11, 'GOLDEN'], [T.thousand2 + 0.6, 'SUNSET'], [T.b13 - 0.4, 'SUNSET'], [T.maybe2 - 0.2, 'DUSK'], [T.end + 0.4, 'NIGHT'], [DUR + 1, 'NIGHT']];
const sky = {};
function skyAt(t) {
  let i = 0; while (i < SKY.length - 2 && t >= SKY[i + 1][0]) i++;
  const a = PRE[SKY[i][1]], b = PRE[SKY[i + 1][1]], u = sm(SKY[i][0], SKY[i + 1][0], t);
  for (const k in a) sky[k] = Array.isArray(a[k]) ? [lerp(a[k][0], b[k][0], u), lerp(a[k][1], b[k][1], u), lerp(a[k][2], b[k][2], u)] : lerp(a[k], b[k], u);
  return sky;
}
const domeG = new THREE.SphereGeometry(3900, 24, 14); domeG.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(domeG.attributes.position.count * 3), 3));
const dome = new THREE.Mesh(domeG, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false })); dome.renderOrder = -10; scene.add(dome);
function paintSky(s) {
  const p = domeG.attributes.position, c = domeG.attributes.color;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 3900; let r, g, b;
    if (y <= 0) { r = s.hor[0]; g = s.hor[1]; b = s.hor[2]; }
    else if (y < 0.25) { const u = y / 0.25; r = lerp(s.hor[0], s.mid[0], u); g = lerp(s.hor[1], s.mid[1], u); b = lerp(s.hor[2], s.mid[2], u); }
    else { const u = Math.min(1, (y - 0.25) / 0.6); r = lerp(s.mid[0], s.top[0], u); g = lerp(s.mid[1], s.top[1], u); b = lerp(s.mid[2], s.top[2], u); }
    c.setXYZ(i, r, g, b);
  }
  c.needsUpdate = true;
}
const starG = new THREE.BufferGeometry(); { const a = []; for (let i = 0; i < 700; i++) { const u = R0(), th = R0() * Math.PI * 2, y = 0.04 + 0.96 * u, r = Math.sqrt(1 - y * y); a.push(r * Math.cos(th) * 3600, y * 3600, r * Math.sin(th) * 3600); } starG.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); }
const starM = new THREE.PointsMaterial({ color: 0xffffff, size: 2.6, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false, toneMapped: false });
const stars = new THREE.Points(starG, starM); scene.add(stars);
function radial(inner, outer) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
const orbM = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false, depthWrite: false });
const orb = new THREE.Mesh(new THREE.CircleGeometry(1, 28), orbM); scene.add(orb);
const haloM = new THREE.MeshBasicMaterial({ map: radial('rgba(255,255,255,0.55)', 'rgba(255,255,255,0)'), transparent: true, fog: false, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending });
const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), haloM); scene.add(halo);

// ───────────────────────── the field: grass with mowing stripes, the fair round it (trees, stalls, lamps, bunting; they sink when the field grows)
const floorM = new THREE.MeshLambertMaterial({ color: 0x8CBF5A }), uFR = { value: 0 };
floorM.onBeforeCompile = sh => { sh.uniforms.uFR = uFR; sh.vertexShader = 'varying vec2 vWf;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWf = (modelMatrix * vec4(transformed, 1.0)).xz;');
  sh.fragmentShader = 'varying vec2 vWf;\nuniform float uFR;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n if (length(vWf) < uFR - 1.0 && !(vWf.x > -16.9 && vWf.x < 31.0 && abs(vWf.y) < 22.2)) discard;'); };
const floor = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2), floorM); floor.receiveShadow = true; scene.add(floor);
const ground = new GB();
for (let i = -14; i <= 14; i++) ground.box(110, 0.02, 3.4, i % 2 ? 0x97C964 : 0x84B655, 4, 0.01, i * 3.4 * 2 / 2 * 1);
const stripes = ground.mesh(); scene.add(stripes);
const props = new THREE.Group(); scene.add(props);
{ const rr = rng(2911);
  for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2 + rr() * 0.12, rad = 44 + rr() * 16, x = 6 + Math.cos(a) * rad * 1.15, z = Math.sin(a) * rad; if ((x > 30 && Math.abs(z) < 26) || (x < -44 && Math.abs(z - 6) < 17) || Math.hypot(x + 50, z + 30) < 12) continue; const tr = (i % 3 ? bushTree : (h, r) => autumnTree(h, r, { green: true }))(5 + rr() * 3, rr); tr.position.set(x, 0, z); tr.rotation.y = rr() * 6; props.add(tr); }
  const ST = [[0xC8423A, 0xF6EFE2], [0x2F6FB8, 0xF6EFE2], [0x2FA39A, 0xF6EFE2], [0xF2B134, 0xF6EFE2]];
  for (let i = 0; i < 4; i++) { const s = stall(ST[i][0], ST[i][1], [0xE4572E, 0xF2B134, 0x8FB339]); s.position.set(-24, 0, -12 + i * 8); s.rotation.y = Math.PI / 2; props.add(s); }
  const school = house(26, 7.5, 12, { color: 0xC98556, roof: 0x5A5E6C, rand: rr, front: 1 }); school.position.set(-58, 0, 6); school.rotation.y = Math.PI / 2; props.add(school);
  const school2 = house(14, 6, 10, { color: 0xD9A45F, roof: 0x4A4E5C, rand: rr, front: 1 }); school2.position.set(-50, 0, -30); school2.rotation.y = Math.PI / 2 + 0.3; props.add(school2);
}
// lamp posts along both sides and three strings of bulbs over the crowd
const BULB_X = [-11.5, -1.5, 8.5], bulbs = [];
for (const x of BULB_X) for (const sd of [-1, 1]) { const l = lamp(8.8); l.position.set(x, 0, sd * 23.6); l.rotation.y = sd > 0 ? Math.PI / 2 : -Math.PI / 2; props.add(l); }
const bulbM = new THREE.MeshBasicMaterial({ color: 0xFFE2A0, toneMapped: false });
const BULBS = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.09, 0), bulbM, BULB_X.length * 41); { let n = 0; const m4 = new THREE.Matrix4(), cc = new THREE.Color(); const BC = [0xFFD27A, 0xFF8A70, 0x8FDCFF, 0xB8F28A, 0xFFF2C8];
  for (const x of BULB_X) for (let k = 0; k <= 40; k++) { const z = -23 + k * 1.15, y = 8.5 - 1.0 * (1 - Math.pow(z / 23, 2)); BULBS.setMatrixAt(n, m4.makeTranslation(x, y, z)); BULBS.setColorAt(n, cc.setHex(BC[k % 5])); n++; } }
props.add(BULBS);
const wireG = new GB(); for (const x of BULB_X) for (let k = 0; k < 40; k++) { const z0 = -23 + k * 1.15, z1 = z0 + 1.15, y0 = 8.65 - 1.0 * (1 - Math.pow(z0 / 23, 2)), y1 = 8.65 - 1.0 * (1 - Math.pow(z1 / 23, 2)); wireG.box(0.03, 0.03, 1.17, 0x2A2A2A, x, (y0 + y1) / 2, (z0 + z1) / 2, Math.atan2(y1 - y0, 1.15), 0, 0); }
props.add(wireG.mesh());

// ───────────────────────── the stage: platform, speakers, the big screen (a canvas), the host and the coin
const XS = 22.0, stage = new GB();
stage.box(7.0, 1.2, 32, 0x5A4636, XS + 3.4, 0.6, 0); stage.box(7.2, 0.14, 32.2, 0x7A5E46, XS + 3.4, 1.22, 0); stage.box(0.4, 1.0, 32, 0xC8423A, XS - 0.05, 0.55, 0);
for (const z of [-15.2, 15.2]) { stage.box(1.6, 3.2, 1.6, 0x23262E, XS + 1.8, 2.8, z); stage.box(0.1, 0.9, 0.9, 0x4A4E58, XS + 0.98, 3.4, z); stage.box(0.1, 0.9, 0.9, 0x4A4E58, XS + 0.98, 2.2, z); }
for (const z of [-8.6, 8.6]) stage.box(0.5, 12.4, 0.5, 0x3A3F48, XS + 6.2, 6.2, z);
stage.box(0.6, 9.6, 17.2, 0x1A1D26, XS + 6.4, 7.0, 0);
scene.add(stage.mesh());
const scrCv = document.createElement('canvas'); scrCv.width = 1024; scrCv.height = 576; const sgx = scrCv.getContext('2d');
const scrTex = new THREE.CanvasTexture(scrCv); scrTex.colorSpace = THREE.SRGBColorSpace; scrTex.anisotropy = 4;
const screenM = new THREE.Mesh(new THREE.PlaneGeometry(16, 9), new THREE.MeshBasicMaterial({ map: scrTex, toneMapped: false }));
screenM.position.set(XS + 6.06, 7.0, 0); screenM.rotation.y = -Math.PI / 2; scene.add(screenM);
const host = person({ robe: 0xC8423A, skin: SKIN[2], short: 0x2A1E16, shirt: 0xFFFDF5, mic: true }); host.position.set(XS + 1.6, 1.29, -3.2); host.rotation.y = Math.PI; scene.add(host);
const coinM = new THREE.MeshLambertMaterial({ color: 0xF7B500, emissive: 0xA86A00, emissiveIntensity: 0.6 });
const coin = new THREE.Mesh(BIGCOIN(0.75, 0.16), coinM); scene.add(coin);
const coinGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(255,220,120,0.9)', 'rgba(255,200,80,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); coinGlow.scale.setScalar(4.2); scene.add(coinGlow);
let scrKey = '';
function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function drawScreen(t) {
  const k = landed(t), chart = t >= T.trade, won = t >= T.win, key = (chart ? 'C' : 'T') + k + (won ? 'W' : '');
  if (key === scrKey) return; scrKey = key;
  const g = sgx; g.fillStyle = '#0C1226'; g.fillRect(0, 0, 1024, 576); g.strokeStyle = 'rgba(255,210,122,0.55)'; g.lineWidth = 8; rrect(g, 14, 14, 996, 548, 26); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  if (!chart) {
    g.fillStyle = '#FFD27A'; g.font = '700 46px Inter'; g.fillText(k ? `TOSS ${k}` : 'HEADS OR TAILS', 512, 96);
    g.fillStyle = '#FFFFFF'; g.font = '800 200px Figtree'; g.fillText(k ? (RES[k - 1] ? 'HEADS' : 'TAILS') : '?', 512, 318);
    g.fillStyle = '#F7A600'; g.font = '800 92px JBM'; g.fillText(`${COUNTS[k].toLocaleString('en-US')} STANDING`, 512, 470);
  } else {
    g.fillStyle = '#FFD27A'; g.font = '700 44px Inter'; g.fillText(won ? '10 WINS IN A ROW' : `STILL STANDING · ${k} WINS IN A ROW`, 512, 92);
    g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(90, 160 + i * 80); g.lineTo(934, 160 + i * 80); g.stroke(); }
    for (let i = 0; i < 10; i++) {
      const x = 120 + i * 82, y0 = 470 - i * 30, hh = 58; if (i >= k) { g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 3; g.strokeRect(x, y0 - hh, 46, hh); continue; }
      g.fillStyle = '#2FD27F'; g.fillRect(x + 20, y0 - hh - 18, 6, hh + 36); g.fillRect(x, y0 - hh, 46, hh);
    }
    g.fillStyle = '#FFFFFF'; g.font = '800 64px JBM'; g.textAlign = 'right'; g.fillText(`${COUNTS[k]} left`, 940, 540);
  }
  scrTex.needsUpdate = true;
}

// ───────────────────────── the crowd: 25 rows of 40 folding chairs, facing the stage (+x). Everyone stands; every toss the wrong half sits down.
const ROWS = 25, COLS = 40, DXR = 1.25, DZC = 1.05, XF = 14.4;
const seatX = r => XF - r * DXR, seatZ = c => (c - (COLS - 1) / 2) * DZC, NP = ROWS * COLS;
const YI = 12 * COLS + 15, WI = 7 * COLS + 21;                // you (row 12 from the front) and the person who will be the last one standing
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0x9AB0D8, 0x3B4A9A, 0xE8E2D0, 0x5E6B7A, 0xD94F70, 0x2F8FA8, 0x8A5A9A];
const HAIR = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0x5A4636, 0x3A2A1E];
const RC = rng(290029), PPL = [];
for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) PPL.push({ r, c, x: seatX(r) + (RC() - 0.5) * 0.1, z: seatZ(c) + (RC() - 0.5) * 0.08, yaw: (RC() - 0.5) * 0.36, top: TOPS[Math.floor(RC() * TOPS.length)], skin: SKIN[Math.floor(RC() * SKIN.length)], hair: HAIR[Math.floor(RC() * HAIR.length)], s: 0.93 + RC() * 0.12, out: 99, dly: 0 });
PPL[WI].top = 0x2FA39A; PPL[WI].s = 1.02; PPL[WI].yaw = -0.05;
{ let alive = PPL.map((_, i) => i);
  for (let k = 1; k <= 10; k++) {
    const keep = new Set([WI]); if (k === 1) keep.add(YI);
    const pool = alive.filter(i => !keep.has(i) && !(k >= 2 && i === YI));
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(RC() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    for (const i of pool) { if (keep.size >= COUNTS[k]) break; keep.add(i); }
    for (const i of alive) if (!keep.has(i)) { const p = PPL[i]; p.out = k; p.dly = 0.02 + 0.26 * (p.r / (ROWS - 1)) + RC() * 0.1; }    // the wave runs back from the front rows
    alive = alive.filter(i => keep.has(i));
  }
  if (alive.length !== 1 || alive[0] !== WI || PPL[YI].out !== 2) throw new Error('rounds');
}
const sitU = (p, t) => p.out > 10 ? 0 : eio(seg(t, RT[p.out - 1] + p.dly, RT[p.out - 1] + p.dly + 0.38));
const standingAt = t => { const k = landed(t); return COUNTS[k]; };
// geometry: body (robe), head and hair are separate instanced meshes so that each takes its own colour and the head stays round when someone sits
const bodyG = new GB().cyl(0.2, 0.46, 1.15, 7, 0xFFFFFF, 0, 0.575, 0).geo();
const headG = new GB().ball(0.28, 1, 0xFFFFFF, 0, 0, 0).geo();
const hairG = new GB().ball(0.29, 1, 0xFFFFFF, -0.08, 0.13, 0, 0.92, 0.6, 1.02).geo();
const chairG = (() => { const b = new GB(), w = 0xFFFFFF; b.box(0.5, 0.06, 0.5, w, 0, 0.46, 0); b.box(0.06, 0.48, 0.5, w, -0.24, 0.74, 0); for (const x of [-0.21, 0.21]) for (const z of [-0.21, 0.21]) b.box(0.05, 0.46, 0.05, 0x8A8F96, x, 0.23, z); return b.geo(); })();
const LAM = new THREE.MeshLambertMaterial({ vertexColors: true });
function inst(geo, n, shadow = true) { const m = new THREE.InstancedMesh(geo, LAM, n); m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; }
const bodies = inst(bodyG, NP), heads = inst(headG, NP), hairs = inst(hairG, NP), chairs = inst(chairG, NP);
const _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _c = new THREE.Color(), _e = new THREE.Euler();
const CHAIRC = [0x2E3646, 0x343C4E, 0x2A3140];
const DIM = new THREE.Color(0x353B4A), _c2 = new THREE.Color();      // someone who has sat down fades to the colour of the seats
PPL.forEach((p, i) => { bodies.setColorAt(i, _c.setHex(p.top)); heads.setColorAt(i, _c.setHex(p.skin)); hairs.setColorAt(i, _c.setHex(p.hair)); chairs.setColorAt(i, _c.setHex(CHAIRC[(p.r + p.c) % 3]));
  chairs.setMatrixAt(i, _m4.compose(_p.set(p.x - 0.36, 0, p.z), _q.setFromEuler(_e.set(0, p.yaw * 0.3, 0)), _s.set(1, 1, 1))); });
// you: the amber one, with a ring on the grass and a small tag
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.14 });
const youBody = new THREE.Mesh(new GB().cyl(0.2, 0.46, 1.15, 7, 0xF7A600, 0, 0.575, 0).box(0.07, 0.34, 0.2, 0xFFFDF5, 0.2, 1.0, 0, 0, 0, 0.12).geo(), YOU_MAT);
const youHead = new THREE.Mesh(new GB().ball(0.28, 1, SKIN[3], 0, 0, 0).ball(0.29, 1, 0x2A1E16, -0.08, 0.13, 0, 0.92, 0.6, 1.02).geo(), new THREE.MeshLambertMaterial({ vertexColors: true }));
for (const m of [youBody, youHead]) { m.castShadow = true; scene.add(m); }
const YP = PPL[YI], WP = PPL[WI];
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.78, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false })); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 12, 1.3); scene.add(youLight);
function pose(p, u, lift = 0) {          // [x, bodyScaleY, headY] for someone u of the way into their chair
  return [p.x - 0.3 * u, (1 - 0.32 * u) * p.s, (1.43 - 0.4 * u) * p.s + lift];
}

// ───────────────────────── the last one standing: spotlight, a glow on the grass, confetti, and (at the rehook) a podium and a board of ten green candles
const spotM = new THREE.MeshBasicMaterial({ color: 0xFFF2C8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false });
const spot = new THREE.Mesh(new THREE.ConeGeometry(1.7, 18, 28, 1, true).translate(0, 9, 0), spotM); spot.position.set(WP.x, 0, WP.z); scene.add(spot);
const poolM = new THREE.MeshBasicMaterial({ map: radial('rgba(255,244,210,0.95)', 'rgba(255,240,200,0)'), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
const pool = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6).rotateX(-Math.PI / 2), poolM); pool.position.set(WP.x, 0.06, WP.z); scene.add(pool);
const winLight = new THREE.PointLight(0xFFF0D0, 0, 16, 1.2); winLight.position.set(WP.x - 0.6, 5.5, WP.z); scene.add(winLight);
const NCF = 70, confetti = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.02, 0.1), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), NCF); confetti.frustumCulled = false; scene.add(confetti);
const CF = []; { const rr = rng(77); const CC = [0xF7A600, 0x2FD27F, 0xFF5A4E, 0x8FDCFF, 0xFFFFFF, 0xD94F70]; for (let i = 0; i < NCF; i++) { CF.push({ a: rr() * 6.28, v: 2 + rr() * 3.5, up: 5 + rr() * 4, sp: rr() * 10, d: rr() * 0.25 }); confetti.setColorAt(i, _c.setHex(CC[i % CC.length])); } }
const podium = new THREE.Mesh(new GB().box(0.95, 0.6, 0.95, 0xF2B134, 0, -0.3, 0).box(1.0, 0.06, 1.0, 0xFFD27A, 0, -0.02, 0).geo(), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x7A4A00, emissiveIntensity: 0.25 })); podium.castShadow = true; scene.add(podium);
const winBoard = new THREE.Group(); { const b = new GB(); b.box(0.14, 2.3, 3.7, 0x141826, 0, 0, 0); b.box(0.18, 2.44, 0.1, 0x3A4156, 0, 0, -1.9); b.box(0.18, 2.44, 0.1, 0x3A4156, 0, 0, 1.9); b.box(0.18, 0.1, 3.9, 0x3A4156, 0, 1.2, 0); b.box(0.18, 0.1, 3.9, 0x3A4156, 0, -1.2, 0); winBoard.add(b.mesh()); }
const wbCandles = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.36, 0.22), new THREE.MeshBasicMaterial({ color: 0x2FD27F, toneMapped: false })); m.position.set(-0.12, -0.78 + i * 0.17, -1.5 + i * 0.333); winBoard.add(m); wbCandles.push(m); }
winBoard.position.set(WP.x, 4.9, WP.z); winBoard.visible = false;

// a small light over everyone still standing, while the camera looks down on the game (the same lights mark the ones standing in the field later)
const cPos = new Float32Array(NP * 3), cCol = new Float32Array(NP * 3); PPL.forEach((p, i) => cPos.set([p.x, 2.15 * p.s, p.z], i * 3));
const cGeo = new THREE.BufferGeometry(); cGeo.setAttribute('position', new THREE.BufferAttribute(cPos, 3)); cGeo.setAttribute('color', new THREE.BufferAttribute(cCol, 3));
const crowdPts = new THREE.Points(cGeo, new THREE.PointsMaterial({ size: 22, sizeAttenuation: false, map: radial('rgba(255,248,222,1)', 'rgba(255,214,130,0)'), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }));
crowdPts.frustumCulled = false; crowdPts.renderOrder = 3; scene.add(crowdPts);
const BULB_M = []; { const m4 = new THREE.Matrix4(); for (let i = 0; i < BULBS.count; i++) { BULBS.getMatrixAt(i, m4); BULB_M.push(m4.clone()); } }

// ───────────────────────── the follow line: amber dots from you to the person you follow
const NFD = 22, followDots = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.11, 1), new THREE.MeshBasicMaterial({ color: 0xF7A600, toneMapped: false, transparent: true, opacity: 0.95 }), NFD); followDots.frustumCulled = false; scene.add(followDots);

// ───────────────────────── the field of a million: a disc of seated people (a canvas tile, 64 x 64 people a tile) that grows out of the fair,
// with the ones still standing (976 more, so about a thousand with the winner) as real figures, each with a beam of light
const RF = 580, TILE = 64;
const fieldCv = document.createElement('canvas'); fieldCv.width = fieldCv.height = 2048; { const g = fieldCv.getContext('2d'), rr = rng(5150), cs = 2048 / TILE;
  g.fillStyle = '#39424F'; g.fillRect(0, 0, 2048, 2048);
  const css = c => '#' + c.getHexString(), dimmed = (h, k) => css(new THREE.Color(h).lerp(DIM, k));
  for (let i = 0; i < TILE; i++) for (let j = 0; j < TILE; j++) {
    const cx = (i + 0.5) * cs + (rr() - 0.5) * 3, cy = (j + 0.5) * cs + (rr() - 0.5) * 3;
    g.fillStyle = css(new THREE.Color(CHAIRC[(i + j) % 3])); rrect(g, cx - cs * 0.48, cy - cs * 0.34, cs * 0.22, cs * 0.68, 3); g.fill();                     // seat back (at -x)
    g.fillStyle = dimmed(TOPS[Math.floor(rr() * TOPS.length)], 0.3); g.beginPath(); g.ellipse(cx - cs * 0.04, cy, cs * 0.3, cs * 0.42, 0, 0, 6.283); g.fill();   // shoulders
    g.fillStyle = dimmed(SKIN[Math.floor(rr() * SKIN.length)], 0.2); g.beginPath(); g.arc(cx + cs * 0.06, cy, cs * 0.21, 0, 6.283); g.fill();                // head
    g.fillStyle = dimmed(HAIR[Math.floor(rr() * HAIR.length)], 0.3); g.beginPath(); g.arc(cx + cs * 0.0, cy, cs * 0.19, Math.PI * 0.5, Math.PI * 1.5); g.fill();   // hair at the back
  } }
const fieldTex = new THREE.CanvasTexture(fieldCv); fieldTex.colorSpace = THREE.SRGBColorSpace; fieldTex.wrapS = fieldTex.wrapT = THREE.RepeatWrapping; fieldTex.anisotropy = 8;
const fieldGeo = new THREE.CircleGeometry(RF, 160).rotateX(-Math.PI / 2); { const p = fieldGeo.attributes.position, uv = fieldGeo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / TILE, -p.getZ(i) / TILE); uv.needsUpdate = true; }
const fieldMat = new THREE.MeshLambertMaterial({ map: fieldTex }), uR = { value: 0 };
fieldMat.onBeforeCompile = sh => {
  sh.uniforms.uR = uR;
  sh.vertexShader = 'varying vec2 vWp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp = (modelMatrix * vec4(transformed, 1.0)).xz;');
  sh.fragmentShader = 'varying vec2 vWp;\nuniform float uR;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n if (length(vWp) > uR) discard;\n if (vWp.x > -16.9 && vWp.x < 31.0 && abs(vWp.y) < 22.2) discard;');
};
const field = new THREE.Mesh(fieldGeo, fieldMat); field.position.y = 0.035; field.receiveShadow = true; scene.add(field);
const NB = 976, BEA = []; { const rr = rng(976029);
  while (BEA.length < NB) { const a = rr() * Math.PI * 2, r = Math.sqrt(34 * 34 + rr() * (RF * RF - 34 * 34)), x = r * Math.cos(a), z = r * Math.sin(a); if (x > -19 && x < 33 && Math.abs(z) < 24.5) continue; BEA.push({ x, z, r, yaw: (rr() - 0.5) * 0.4, top: TOPS[Math.floor(rr() * TOPS.length)], skin: SKIN[Math.floor(rr() * SKIN.length)], hair: HAIR[Math.floor(rr() * HAIR.length)], s: 0.95 + rr() * 0.1, d: rr() }); } }
const bBodies = inst(bodyG, NB, false), bHeads = inst(headG, NB, false), bHairs = inst(hairG, NB, false);
BEA.forEach((b, i) => { bBodies.setColorAt(i, _c.setHex(b.top)); bHeads.setColorAt(i, _c.setHex(b.skin)); bHairs.setColorAt(i, _c.setHex(b.hair)); });
const glowTex = radial('rgba(255,248,222,1)', 'rgba(255,214,130,0)');
const gPos = new Float32Array((NB + 1) * 3), gCol = new Float32Array((NB + 1) * 3); BEA.forEach((b, i) => gPos.set([b.x, 2.3, b.z], i * 3)); gPos.set([WP.x, 2.3, WP.z], NB * 3);
const gGeo = new THREE.BufferGeometry(); gGeo.setAttribute('position', new THREE.BufferAttribute(gPos, 3)); gGeo.setAttribute('color', new THREE.BufferAttribute(gCol, 3));
const glowPts = new THREE.Points(gGeo, new THREE.PointsMaterial({ size: 30, sizeAttenuation: false, map: glowTex, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }));
glowPts.frustumCulled = false; glowPts.renderOrder = 3; scene.add(glowPts);
// how far the field has grown (radius) and how far the fair props have sunk
const fieldR = t => t < T.same - 0.1 ? 0 : t < T.b12 ? lerp(30, RF + 4, eio(seg(t, T.same - 0.1, T.bigger + 0.45))) : lerp(RF + 4, 0, eio(seg(t, T.b12 - 0.2, T.luck + 0.2)));
const sinkU = t => t < T.b12 ? eio(seg(t, T.same - 0.2, T.same + 0.8)) : 1 - eio(seg(t, T.ten3 + 0.2, T.luck + 0.8));
const beamU = t => win(t, T.see - 0.05, T.b12 + 0.4, 0.5, 0.6);

// ───────────────────────── camera path (spherical keys around a target; `dn` = degrees below the middle of the frame where the target sits)
// The first 10 seconds change picture about every 1.5 s: a quick move (mv 3) on a word.
const MID = [(YP.x + WP.x) / 2, 1.2, (YP.z + WP.z) / 2];
const CAM = [
  { t: 0, tg: [7, 2.4, -2.0], d: 45, az: -98, el: 27, dn: 7.8 },                                       // frame 0: the whole game from behind: the crowd mid-wave, the coin in the air over the stage, you standing
  { t: 1.25, tg: [5.5, 2.1, -2.6], d: 38, az: -105, el: 25, dn: 7.2, mv: 1 },
  { t: T.beat2 + 0.5, tg: [YP.x + 2.5, 1.0, YP.z + 0.5], d: 19, az: -125, el: 25, dn: 5, mv: 3 },      // toss 2: you are out (you sit down)
  { t: T.follow - 0.05, tg: [YP.x + 2.8, 1.0, YP.z + 0.8], d: 17.5, az: -121, el: 24, dn: 5 },
  { t: T.follow + 0.45, tg: [YP.x + 0.42 * (WP.x - YP.x), 1.4, YP.z + 0.42 * (WP.z - YP.z)], d: 15.5, az: -137, el: 27, dn: 3, mv: 3 },              // "you follow people like that": behind you, the line to one still standing
  { t: T.trade - 0.45, tg: [YP.x + 0.48 * (WP.x - YP.x), 1.4, YP.z + 0.48 * (WP.z - YP.z)], d: 14.5, az: -133, el: 26, dn: 3 },
  { t: T.trade + 0.85, tg: [24, 6.5, 0], d: 52, az: -99, el: 11, dn: 2, mv: 1 },                        // "when you trade": the screen turns into a chart over the ones still standing
  { t: T.why - 0.05, tg: [24, 6.5, 0], d: 50, az: -98, el: 11, dn: 2 },
  { t: T.why + 0.5, tg: [-0.5, 0, 0.5], d: 62, az: -96, el: 68, dn: 10, mv: 3 },                       // "here's why": straight above the whole crowd
  { t: T.b5, tg: [0, 0, 0.6], d: 58, az: -93, el: 70, dn: 10 },
  { t: T.b6 + 0.4, tg: [1.4, 0, 0.8], d: 53, az: -96, el: 66, dn: 10, mv: 1 },
  { t: T.one1, tg: [2.6, 0, 1.0], d: 47, az: -101, el: 58, dn: 10 },
  { t: T.win + 0.45, tg: [WP.x, 1.3, WP.z], d: 17, az: -118, el: 30, dn: 4.5, mv: 3 },                // the last one standing: the spotlight
  { t: T.gift - 0.1, tg: [WP.x, 1.3, WP.z], d: 14.5, az: -123, el: 27, dn: 4.5 },
  { t: T.gift + 0.35, tg: [WP.x, 1.4, WP.z], d: 9.5, az: -104, el: 16, dn: 3, mv: 3 },               // "that's not a gift": close on them
  { t: T.big - 0.1, tg: [WP.x, 1.4, WP.z], d: 9.1, az: -99, el: 16, dn: 3 },
  { t: T.big + 0.45, tg: [1.5, 0, 0.4], d: 54, az: -108, el: 54, dn: 8, mv: 3 },                      // "that's a big crowd": the one among the 999
  { t: T.trading - 0.05, tg: [1.5, 0, 0.4], d: 58, az: -106, el: 55, dn: 8 },
  { t: T.bigger + 0.5, tg: [40, 0, 0], d: 300, az: -101, el: 36, dn: 3, mv: 1 },                       // "only bigger": up and up, the crowd grows to the horizon
  { t: T.see + 0.35, tg: [50, 0, 0], d: 320, az: -98, el: 35, dn: 3 },
  { t: T.rehook - 0.05, tg: [55, 0, 0], d: 330, az: -95, el: 35, dn: 3 },
  { t: T.rehook + 1.0, tg: [WP.x, 1.7, WP.z], d: 14, az: -87, el: 9, dn: 2, mv: 1 },     // rehook: down to the one on the podium, the ten green candles behind them
  { t: T.isnt - 0.05, tg: [WP.x, 1.7, WP.z], d: 13.2, az: -90, el: 9, dn: 2 },
  { t: T.million + 0.35, tg: [0, 0, 0], d: 520, az: -101, el: 56, dn: 5, mv: 1 },                     // "a million people just guessing": the whole field, a light over each one still standing
  { t: T.b12 - 0.2, tg: [0, 0, 0], d: 560, az: -95, el: 57, dn: 5 },
  { t: T.ten4 + 0.2, tg: [YP.x + 3, 1, YP.z + 1.5], d: 30, az: -128, el: 26, dn: 7, mv: 1 },          // back down to the fair at sunset
  { t: T.b13, tg: [YP.x + 3.2, 1, YP.z + 1.8], d: 27, az: -133, el: 24, dn: 7 },
  { t: T.genius + 0.4, tg: [YP.x + 0.72 * (WP.x - YP.x), 1.4, YP.z + 0.72 * (WP.z - YP.z)], d: 16.5, az: -139, el: 22, dn: -4.5, mv: 1 },           // behind you: the last one standing, in the light, above the last card
  { t: DUR + 0.4, tg: [YP.x + 0.72 * (WP.x - YP.x), 1.4, YP.z + 0.72 * (WP.z - YP.z)], d: 15.4, az: -142, el: 21, dn: -4.5 },
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const d = Math.exp(lerp(Math.log(a.d), Math.log(b.d), u)), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.012 * d, Math.sin(t * 1.3 + 1) * 0.008 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 1.2), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, labels, boards, the last card)
document.head.insertAdjacentHTML('beforeend', `<style>
.board .row b.mb{min-width:0;font-size:104px;letter-spacing:-5px;}
.board .d2{margin-top:14px;font:700 40px/1.15 'Figtree',sans-serif;color:#fff;}
.board .d2 b{font:800 54px/1 'JBM',monospace;letter-spacing:-1px;color:#FFC84A;margin-right:10px;}
.board .row small{font:600 34px/1 'Figtree',sans-serif;color:#fff;}
.strip.two.lk .f{color:#FFE1A0;}
.strip.two.lk .f b{color:#FFC84A;}
</style>`);
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }      // screen positions are written as if there were no banner
const YMIN = SH ? 700 : 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);   // a label pinned to a point in the world (never under the captions)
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
const capEl = document.getElementById('cap'); let capIdx = -2; if (SH) capEl.style.top = (300 + SH) + 'px';
function updateCaption(t) {
  let idx = -1; for (let i = 0; i < chunks.length; i++) if (t >= chunks[i].s && t < chunks[i].hide) { idx = i; break; }
  if (idx !== capIdx) { capIdx = idx; capEl.innerHTML = idx < 0 ? '' : chunks[idx].ws.map(w => `<span class="w${w.kw ? ' kw' : ''}">${w.t.replace(/&/g, '&amp;')}</span>`).join(''); }
  if (idx < 0) return;
  const c = chunks[idx], spans = capEl.children, cover = idx === 0 && t < c.ws[0].s - 0.05;
  c.ws.forEach((w, i) => { const nx = c.ws[i + 1]; const st = cover ? 'cur' : t < w.s - 0.05 ? 'fut' : (nx && t >= nx.s - 0.05) ? 'said' : 'cur'; const cl = 'w' + (w.kw ? ' kw' : '') + (st === 'cur' ? '' : ' ' + st); if (spans[i].className !== cl) spans[i].className = cl; });
}
const mark = l => l.replace(/\*([^*]+)\*/g, '<em>$1</em>');
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', 'same game · when you trade');
const youTag = mk('tag am', 'you'), outTag = mk('tag grey', 'you · out on toss <b>2</b>'), lastTag = mk('tag am', '10 in a row'), skillTag = mk('tag am', 'skill?');
const winTags = [0, 1, 2].map(() => mk('tag gr', '▲ win'));
const followTag = mk('tag', 'still standing');
const cnt = mk('board', '<div class="t">1,000 people · guessing</div><div class="row"><b>31</b><small>standing</small></div><div class="y pips">' + '<i></i>'.repeat(10) + '</div><div class="src">after toss 5 of 10 · about half sit down each time</div>');
const cntB = cnt.querySelector('.row b'), cntP = [...cnt.querySelectorAll('.y i')], cntS = cnt.querySelector('.src');
const mil = mk('board', '<div class="t">a million people · just guessing</div><div class="row"><b class="mb">1,000,000</b></div><div class="d2"><b>≈ 1,000</b>win ten in a row</div><div class="src">977 expected · ten right is 1 in 1,024 · our own sums</div>');
const milD = mil.querySelector('.d2'), milS = mil.querySelector('.src');
const rehookChip = mk('chip am', 'ten wins in a row');
const strip2 = mk('strip two lk', '<div class="rw"><span>10 tosses · you call it luck</span><div class="d">' + '<i></i>'.repeat(10) + '</div></div><div class="rw"><span>10 trades · you call it skill</span><div class="d">' + '<i></i>'.repeat(10) + '</div></div><div class="f">the same <b>10</b> calls</div>');
const sRows = [...strip2.querySelectorAll('.d')].map(d => [...d.children]), sF = strip2.querySelector('.f');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'If every call is a 50/50 guess, ten right in a row is 1 in 1,024 (our own sums).\nAn illustration of luck in a crowd, not a trading rule. Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };
// three of the people still standing after toss 5 get a "win" tag at the turn (chosen once: the ones nearest the stage that last longest)
const WTAG = PPL.map((p, i) => [p, i]).filter(([p, i]) => p.out >= 6 && i !== WI).sort((a, b) => b[0].out - a[0].out || b[0].x - a[0].x).slice(0, 2).map(x => x[1]).concat([WI]);

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.7, 0.01, 0.3), 1);
  const yu = sitU(YP, t), yp = pose(YP, yu), wl = podLift(t), wp = pose(WP, 0, wl);
  // you: the tag at the start, "out" when you sit, and again whenever the camera is far away
  const far = c01((camD - 30) / 20);
  putW(youTag, proj(yp[0], yp[2] + 0.65, YP.z), Math.max(win(t, -1, T.beat2 + 0.05, 0.01, 0.15), win(t, T.follow + 0.2, T.trade - 0.1, 0.2, 0.2), far * win(t, T.why + 0.3, T.ten4, 0.3, 0.3), win(t, T.b13 - 0.2, DUR + 1, 0.3, 0.3)), 1);
  putW(outTag, proj(yp[0], yp[2] + 0.75, YP.z), win(t, T.beat2 + 0.2, T.follow + 0.1, 0.18, 0.2), pop(t, T.beat2 + 0.2));
  putW(followTag, proj(WP.x, wp[2] + 0.75, WP.z), win(t, T.follow + 0.5, T.trade - 0.2, 0.2, 0.2), pop(t, T.follow + 0.5));
  put(chipA, W / 2, 472, win(t, T.trade - 0.05, T.why + 0.15, 0.2, 0.2), pop(t, T.trade - 0.05));               // the turn, on screen as it is said
  if (0) winTags.forEach((e, j) => { const i = WTAG[j], p = PPL[i], q = pose(p, sitU(p, t)); putW(e, proj(q[0], q[2] + 0.7, p.z), win(t, T.trade + 0.25 + j * 0.12, T.why, 0.15, 0.2) * (1 - sitU(p, t)), pop(t, T.trade + 0.25 + j * 0.12)); });
  // the count: 1,000 started, the expected half sits down every toss
  { const k = landed(t), o = win(t, T.b4, T.b7 - 0.15, 0.25, 0.25); setTxt(cntB, COUNTS[k].toLocaleString('en-US')); cntP.forEach((e, i) => setCls(e, i < k ? 'on' : ''));
    setTxt(cntS, t >= T.win ? '10 calls in a row · nobody had a gift' : `after toss ${k} of 10 · about half sit down each time`);
    const bump = Math.max(0, ...RT.map(r => win(t, r, r + 0.25, 0.05, 0.2))); put(cnt, W / 2, 760, o, pop(t, T.b4) * (1 + 0.05 * bump + 0.06 * win(t, T.win, T.win + 0.4, 0.08, 0.3))); }
  putW(lastTag, proj(WP.x, wp[2] + 0.72, WP.z), win(t, T.win + 0.3, T.b8 - 0.2, 0.2, 0.2), pop(t, T.win + 0.3));
  // chips (one line that says where we are)
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.gift - 0.05, T.big - 0.2, 'luck · not a gift'], [T.big + 0.1, T.b8 - 0.15, '1 standing · 999 sitting'], [T.trading, T.b9 - 0.15, 'the same game · only bigger'], [T.see - 0.05, T.rehook - 0.15, 'the ones you see']]) { const o = win(t, a, b, 0.22, 0.22); if (o > co) { co = o; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co, cp);
  // rehook: ten wins in a row on the podium
  put(rehookChip, W / 2, 412, win(t, T.ten2, T.isnt + 0.1, 0.18, 0.2), pop(t, T.ten2));
  putW(skillTag, proj(WP.x, wp[2] + 0.5, WP.z), win(t, T.skill1, T.isnt + 0.2, 0.15, 0.2), pop(t, T.skill1) * (1 + 0.08 * win(t, T.skill1, T.skill1 + 0.3, 0.08, 0.2)));
  // a million people guessing
  { const o = win(t, T.million - 0.15, T.b12 - 0.1, 0.25, 0.3); milD.style.opacity = seg(t, T.thousand2, T.thousand2 + 0.3).toFixed(2); milS.style.opacity = seg(t, T.thousand2 + 0.35, T.thousand2 + 0.65).toFixed(2);
    put(mil, W / 2, 760, o, pop(t, T.million - 0.15) * (1 + 0.05 * win(t, T.thousand2, T.thousand2 + 0.3, 0.08, 0.2))); }
  // ten tosses, ten trades
  { const o = win(t, T.ten3 - 0.12, T.b13 - 0.1, 0.22, 0.25), n1 = Math.floor(c01((t - T.ten3) / 0.85) * 10.001), n2 = Math.floor(c01((t - T.ten4) / 0.85) * 10.001);
    sRows[0].forEach((e, i) => setCls(e, i < n1 ? 'a' : '')); sRows[1].forEach((e, i) => setCls(e, i < n2 ? 'g' : '')); sF.style.opacity = seg(t, T.skill2 + 0.1, T.skill2 + 0.4).toFixed(2);
    place(strip2, W / 2, 760, o, pop(t, T.ten3 - 0.12)); }
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 900, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}
function podLift(t) { return 0.6 * (back(seg(t, T.rehook + 0.35, T.rehook + 0.85)) * (1 - eio(seg(t, T.b12 - 0.2, T.b12 + 0.6)))); }

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  setCamera(t); camera.near = Math.min(8, Math.max(0.5, camD * 0.02)); camera.updateProjectionMatrix();
  scene.fog.near = 60 + camD * 0.55; scene.fog.far = 420 + camD * 2.6;

  // the crowd
  for (let i = 0; i < NP; i++) {
    const p = PPL[i];
    if (i === YI) { bodies.setMatrixAt(i, _m4.makeScale(0, 0, 0)); heads.setMatrixAt(i, _m4); hairs.setMatrixAt(i, _m4); continue; }
    const u = sitU(p, t), lift = i === WI ? podLift(t) : 0, q = pose(p, u, lift), bob = u > 0 && u < 1 ? Math.sin(u * Math.PI) * 0.05 : 0;
    _q.setFromEuler(_e.set(0, p.yaw, -0.12 * u));
    bodies.setMatrixAt(i, _m4.compose(_p.set(q[0], lift + bob, p.z), _q, _s.set(p.s, q[1], p.s)));
    bodies.setColorAt(i, _c.setHex(p.top).lerp(DIM, 0.72 * u)); heads.setColorAt(i, _c.setHex(p.skin).lerp(DIM, 0.45 * u)); hairs.setColorAt(i, _c.setHex(p.hair).lerp(DIM, 0.3 * u));
    heads.setMatrixAt(i, _m4.compose(_p.set(q[0] - 0.05 * u, q[2] + bob, p.z), _q, _s.set(p.s, p.s, p.s)));
    hairs.setMatrixAt(i, _m4.compose(_p.set(q[0] - 0.05 * u, q[2] + bob, p.z), _q, _s.set(p.s, p.s, p.s)));
  }
  bodies.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = hairs.instanceMatrix.needsUpdate = true; bodies.instanceColor.needsUpdate = heads.instanceColor.needsUpdate = hairs.instanceColor.needsUpdate = true;
  // you
  { const u = sitU(YP, t), q = pose(YP, u), bob = u > 0 && u < 1 ? Math.sin(u * Math.PI) * 0.05 : 0;
    youBody.position.set(q[0], bob, YP.z); youBody.scale.set(YP.s, q[1], YP.s); youBody.rotation.set(0, YP.yaw, -0.12 * u);
    youHead.position.set(q[0] - 0.05 * u, q[2] + bob, YP.z); youHead.scale.setScalar(YP.s); youHead.rotation.set(0, YP.yaw, -0.12 * u);
    youRing.position.set(YP.x - 0.15, 0.05, YP.z); youRing.scale.setScalar((1.25 + 0.08 * Math.sin(t * 5)) * (1 + 3.5 * c01((camD - 60) / 300))); youRing.material.opacity = 0.9;
    YOU_MAT.emissiveIntensity = 0.14 + 0.55 * night; youLight.position.set(YP.x + 0.2, 3.2, YP.z + 0.3); youLight.intensity = 14 * night; }
  // the stage: the coin goes up and lands on every toss; the screen
  { let k = 0; while (k < 9 && t >= RT[k]) k++; const t0 = THROW[k], t1 = RT[k], fl = t1 - t0, u = c01((t - t0) / fl), air = t >= t0 && t < t1 && k <= 9 && !(t >= RT[9]);
    const hmax = Math.min(8.5, 2.6 * fl * fl + 1.2), y = 2.75 + (air ? 4 * hmax * u * (1 - u) : 0);
    coin.position.set(XS + 1.15, y, -2.6); coin.rotation.set(0, 0, air ? u * Math.PI * 2 * Math.max(2, Math.round(fl * 3)) : Math.PI / 2 * 0); coin.visible = t < RT[9] + 0.6 || t > T.b12;
    coinGlow.position.copy(coin.position); coinGlow.material.opacity = air ? 0.65 : 0.3; }
  drawScreen(t);
  // the last one standing
  { const on = seg(t, T.win - 0.05, T.win + 0.25), keep = 1 - seg(t, T.b8 + 0.2, T.b8 + 0.8), back2 = seg(t, T.b13 - 0.6, T.b13 + 0.4), lit = Math.max(on * keep, back2, win(t, T.rehook + 0.3, T.b11 + 0.4, 0.3, 0.4));
    const wl = podLift(t); spotM.opacity = lit * (0.16 + 0.22 * night); poolM.opacity = lit * (0.5 + 0.4 * night); winLight.intensity = lit * (8 + 30 * night); spot.visible = spotM.opacity > 0.003;
    podium.position.set(WP.x, wl, WP.z); podium.visible = wl > 0.01;
    const bu = seg(t, T.rehook + 0.4, T.rehook + 0.8) * (1 - seg(t, T.b11 + 0.6, T.b11 + 1.1)); winBoard.visible = false;
    winBoard.position.set(WP.x - 0.3, 3.9 + wl, WP.z + 0.2); winBoard.rotation.y = Math.atan2(camera.position.x - WP.x, camera.position.z - WP.z) - Math.PI / 2 + Math.PI;
    wbCandles.forEach((m, i) => { const ct = T.ten2 + 0.05 + i * 0.09; m.visible = t >= ct; m.scale.setScalar(m.visible ? back(seg(t, ct, ct + 0.2)) : 1); });
    for (let i = 0; i < NCF; i++) { const c = CF[i], tt = t - T.win - c.d; if (tt < 0 || tt > 3.2) { confetti.setMatrixAt(i, _m4.makeScale(0, 0, 0)); continue; }
      const x = WP.x + Math.cos(c.a) * c.v * tt * 0.5, z = WP.z + Math.sin(c.a) * c.v * tt * 0.5, y = 2.2 + c.up * tt - 4.9 * tt * tt * 0.55; if (y < 0.05) { confetti.setMatrixAt(i, _m4.makeScale(0, 0, 0)); continue; }
      confetti.setMatrixAt(i, _m4.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(c.sp * tt, c.sp * tt * 0.7, 0)), _s.set(1, 1, 1))); }
    confetti.instanceMatrix.needsUpdate = true; }
  // lights over the ones still standing (top view only); bulbs close to the lens are hidden
  { const vis = win(t, T.why + 0.2, T.win + 0.2, 0.4, 0.3); for (let i = 0; i < NP; i++) { const p = PPL[i], k = i === YI ? 0 : vis * (1 - sitU(p, t)); cCol[i * 3] = k; cCol[i * 3 + 1] = 0.92 * k; cCol[i * 3 + 2] = 0.7 * k; } cGeo.attributes.color.needsUpdate = true; crowdPts.visible = vis > 0.001;
    const cp = camera.position; for (let i = 0; i < BULB_M.length; i++) { const e = BULB_M[i].elements, dd = Math.hypot(e[12] - cp.x, e[13] - cp.y, e[14] - cp.z); BULBS.setMatrixAt(i, dd < 12 ? _m4.makeScale(0, 0, 0) : BULB_M[i]); } BULBS.instanceMatrix.needsUpdate = true; }
  // the follow line: from your head to theirs, dot by dot
  { const yq = pose(YP, sitU(YP, t)), wq = pose(WP, 0, podLift(t)), A = [yq[0], yq[2] + 0.45, YP.z], B = [WP.x, wq[2] + 0.45, WP.z];
    const show = Math.max(win(t, T.follow, T.why + 0.3, 0.01, 0.4), 0.8 * win(t, T.last - 0.2, DUR + 1, 0.01, 0.3)), t0 = t < T.why + 1 ? T.follow : T.last - 0.2;
    for (let i = 0; i < NFD; i++) { const u = (i + 0.5) / NFD, on = show > 0.01 && t >= t0 + u * 0.55; if (!on) { followDots.setMatrixAt(i, _m4.makeScale(0, 0, 0)); continue; }
      const pp = [lerp(A[0], B[0], u), lerp(A[1], B[1], u) + Math.sin(Math.PI * u) * 1.1, lerp(A[2], B[2], u)], sc = back(seg(t, t0 + u * 0.55, t0 + u * 0.55 + 0.2)) * (1 + 0.15 * Math.sin(t * 6 - u * 9));
      followDots.setMatrixAt(i, _m4.compose(_p.set(...pp), _q.identity(), _s.set(sc, sc, sc))); }
    followDots.instanceMatrix.needsUpdate = true; followDots.material.opacity = 0.95 * c01(show * 1.2); }
  // the fair props sink while the field grows; the field and the ones still standing in it
  { const sk = sinkU(t); props.visible = sk < 0.995; props.scale.set(1, Math.max(0.001, 1 - sk), 1); props.position.y = -0.2 * sk;
    BULBS.material.color.setRGB(lerp(1, 1.6, night), lerp(0.88, 1.35, night), lerp(0.62, 0.9, night));
    const fr = fieldR(t); uR.value = fr; field.visible = fr > 31; uFR.value = fr > 31 ? fr : 0; stripes.visible = fr <= 31;
    const bu = beamU(t);
    for (let i = 0; i < NB; i++) { const b = BEA[i], g = c01((fr - b.r) / 6), sc = g > 0 ? back(g) * b.s : 0;
      if (sc <= 0.001) { bBodies.setMatrixAt(i, _m4.makeScale(0, 0, 0)); bHeads.setMatrixAt(i, _m4); bHairs.setMatrixAt(i, _m4); gCol.fill(0, i * 3, i * 3 + 3); continue; }
      _q.setFromEuler(_e.set(0, b.yaw, 0));
      bBodies.setMatrixAt(i, _m4.compose(_p.set(b.x, 0, b.z), _q, _s.set(sc, sc, sc))); bHeads.setMatrixAt(i, _m4.compose(_p.set(b.x, 1.43 * sc, b.z), _q, _s.set(sc, sc, sc))); bHairs.setMatrixAt(i, _m4);
      const bt = T.see - 0.05 + b.d * 0.6, bk = bu * (t >= bt ? back(seg(t, bt, bt + 0.3)) : 0) * g * (1 + 0.6 * win(t, T.thousand2 + b.d * 0.3, T.thousand2 + b.d * 0.3 + 0.5, 0.1, 0.35)) * (0.85 + 0.15 * Math.sin(t * 7 + b.d * 40));
      gCol[i * 3] = 1.0 * bk; gCol[i * 3 + 1] = 0.9 * bk; gCol[i * 3 + 2] = 0.66 * bk; }
    { const bk = bu * c01((camD - 80) / 100); gCol[NB * 3] = 1.0 * bk; gCol[NB * 3 + 1] = 0.82 * bk; gCol[NB * 3 + 2] = 0.4 * bk; }
    gGeo.attributes.color.needsUpdate = true;
    bBodies.instanceMatrix.needsUpdate = bHeads.instanceMatrix.needsUpdate = bHairs.instanceMatrix.needsUpdate = true; }

  dome.position.copy(camera.position); stars.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 3400, camera.position.y + sd[1] * 3400, camera.position.z + sd[2] * 3400); orb.scale.setScalar(s.orbS * 4.2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 27); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(160, Math.max(22, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 400, camTg.y + sd[1] * 400, camTg.z + sd[2] * 400);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[XS - 0.3, XS + 7.0, -16.2, 16.2, 0, 1.4, 'stage'], [XS + 5.8, XS + 6.8, -8.8, 8.8, 0, 11.9, 'screen'], [XS + 0.9, XS + 2.7, -16.1, -14.3, 0, 4.5, 'speaker'], [XS + 0.9, XS + 2.7, 14.3, 16.1, 0, 4.5, 'speaker'],
    [-16.4, 15.0, -21.4, 21.4, 0, 2.0, 'crowd'], [-26, -22, -14, 14, 0, 3.2, 'stalls']];
  for (const x of BULB_X) for (const sd of [-1, 1]) boxes.push([x - 0.3, x + 1.6, sd * 23.6 - 0.3, sd * 23.6 + 0.3, 0, 8.9, 'lamp']);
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', rounds: RT.map(r3), throws: THROW.map(r3), counts: COUNTS, sitting: COUNTS.slice(0, 10).map((c, k) => c - COUNTS[k + 1]), cand: [...Array(10).keys()].map(i => r3(T.ten2 + 0.05 + i * 0.09)), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '700 46px Inter', '800 200px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
