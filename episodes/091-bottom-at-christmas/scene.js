// Bottom at Christmas (episode 91, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a football stadium on a snowy Christmas afternoon. A Christmas tree by the tunnel, lights along the front
// wall, snow falling; the players warm up; you stand in the front row (amber, a ring at your feet); the big screen over the stand shows the
// bottom of the table (20th: MAN UTD, 11 points from 16 games). At 1.5 s the screen flashes BOTTOM AT CHRISTMAS and fills with the 34 seasons:
// 30 tiles go red (relegated), 4 stay green (stayed up); the home end sinks. At the turn the screen becomes your trading year. "Here's why":
// a banner rises in the home end (HALF A SEASON TO GO!); the season on the screen, 16 played, 22 to go; the same team lines up again. Your year,
// "still time", one green week (you cheer: the rehook); a coin with an edge for and against you over 10, 100, 1,000 trades; then 100 seats beside
// the screen turn red one by one, 97 of them (day traders in Brazil, 300 days). Golden light, then dusk under the floodlights on you.
import * as THREE from 'three';
import { SKIN, rng, GB, runner, footballGeo, armsUp, crowdGeos, person } from './kit.js';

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
const OPEN = Object.assign({ words: 'record', text: 'captions', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
const SH = 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                            // BOTTOM AT CHRISTMAS: the 34 seasons fill the screen; the home end sinks
  four1: wt(1, 'four') - 0.08, christmas1: wt(1, 'Christmas') - 0.08, ever1: wt(1, 'ever') - 0.08, stayed1: wt(1, 'stayed') - 0.08,
  turn: S(2) - 0.05, fans2: wt(2, 'fans') - 0.08, trading: wt(2, 'trading') - 0.08,
  why: S(3) - 0.05, fails: wt(3, 'fails') - 0.08,
  b4: S(4) - 0.05, half4: wt(4, 'half') - 0.08, season4: wt(4, 'season') - 0.08,
  b5: S(5) - 0.05, utd5: wt(5, 'Manchester') - 0.08, n22: wt(5, '22') - 0.08, left5: wt(5, 'left') - 0.08, more5: wt(5, 'more') - 0.08, played5: wt(5, 'played') - 0.08,
  b6: S(6) - 0.05, same6: wt(6, 'same') - 0.08, team6: wt(6, 'team') - 0.08, plays6: wt(6, 'plays') - 0.08,
  b7: S(7) - 0.05, lose7: wt(7, 'lose') - 0.08, year7: wt(7, 'year') - 0.08, still7: wt(7, 'still') - 0.08, time7: wt(7, 'time') - 0.08,
  rehook: S(8) - 0.05, green8: wt(8, 'green') - 0.08, week8: wt(8, 'week') - 0.08, turnaround: wt(8, 'turnaround') - 0.08,
  b9: S(9) - 0.05, time9: wt(9, 'time') - 0.08, only9: wt(9, 'only') - 0.08, edge9: wt(9, 'edge') - 0.08,
  b10: S(10) - 0.05, brazil: wt(10, 'Brazil') - 0.08, d300: wt(10, '300') - 0.08, n97: wt(10, '97') - 0.08, lost10: wt(10, 'lost') - 0.08,
  b11: S(11) - 0.05, games11: wt(11, 'games') - 0.08, team11: wt(11, 'team') - 0.08, days11: wt(11, 'days') - 0.08, trades11: wt(11, 'trades') - 0.08,
  b12: S(12) - 0.05, maybe1: wt(12, 'Maybe') - 0.1, season12: wt(12, 'season') - 0.08, maybe2: wt(12, 'Maybe', 1) - 0.08, your12: wt(12, 'your') - 0.08, team12: wt(12, 'team') - 0.08,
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
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 170, 900);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.3, 2600);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 760; scene.add(sun, sun.target);
const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x3A8FD4, 0x9CCBEA, 0xF2F0E6, 0xE8EAE6, 0xFFF4E0, 3.3, 0xD8ECFF, 0xCDB088, 1.8, 0, 28, 40, 0xFFF8E6, 38),        // a bright winter afternoon
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.0, 0xE8D2B0, 0xC08A55, 1.55, 0.2, 48, 18, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9A58, 2.3, 0xA98AC0, 0x8A5A44, 1.35, 0.7, 62, 8, 0xFFB060, 56),
};
// one afternoon: bright through the season and the numbers, golden on the last two lines' first half, sunset and floodlights on the last line
const SKY = [[0, 'DAY'], [T.b11 - 0.4, 'DAY'], [T.b11 + 1.4, 'GOLDEN'], [T.b12 - 0.2, 'GOLDEN'], [T.b12 + 2.6, 'SUNSET'], [DUR + 1, 'SUNSET']];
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
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return { cv, g: cv.getContext('2d'), tx }; }
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const ctext = (g, s, x, y, font, col, al = 'center') => { g.font = font; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };

// ───────────────────────── the stadium (the camera looks toward -z at the main stand; +x is to the right of the frame)
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x5E9E48 })); floor.receiveShadow = true; scene.add(floor);
const world = new GB();
const ZT = 5.0, ZF = 62, XH = 48, LINEC = 0xF4F2EA;
for (let k = -10; k < 10; k++) world.box(4.8, 0.012, ZF - ZT + 8, k % 2 ? 0x69AC51 : 0x5A9C45, k * 4.8 + 2.4, 0.006, (ZT + ZF) / 2);   // mowing stripes
const ln = (w, d, x, z) => world.box(w, 0.03, d, LINEC, x, 0.03, z);
ln(2 * XH, 0.14, 0, ZT); ln(2 * XH, 0.14, 0, ZF); ln(0.14, ZF - ZT, 0, (ZT + ZF) / 2); ln(0.14, ZF - ZT, -XH, (ZT + ZF) / 2); ln(0.14, ZF - ZT, XH, (ZT + ZF) / 2);
{ const zc = (ZT + ZF) / 2; world.add(new THREE.RingGeometry(9.1, 9.25, 48).rotateX(-Math.PI / 2), LINEC, new THREE.Matrix4().makeTranslation(0, 0.031, zc)); world.cyl(0.22, 0.22, 0.012, 10, LINEC, 0, 0.032, zc); }
for (const s of [-1, 1]) { ln(0.14, 40, s * (XH - 16.5), (ZT + ZF) / 2); ln(16.5, 0.14, s * (XH - 8.25), (ZT + ZF) / 2 - 20); ln(16.5, 0.14, s * (XH - 8.25), (ZT + ZF) / 2 + 20); }
for (let x = -9.6; x < -3.4; x += 0.8) ln(0.45, 0.1, x + 0.2, 4.1); for (let z = 1.9; z < 4.1; z += 0.8) { ln(0.1, 0.45, -9.6, z + 0.2); ln(0.1, 0.45, -3.4, z + 0.2); }
{ const bc = [0x2F6FB8, 0xF2F0EA, 0xC8423A, 0xF2F0EA, 0x2FA39A, 0xF2F0EA]; for (let i = -14; i < 14; i++) { const x = i * 4.4 + 2.2; if (Math.abs(x) < 12) continue; world.box(4.3, 0.9, 0.16, bc[(i + 28) % 6], x, 0.45, 3.2); } }
// a thin white rim of snow along the touchline and the corners of the pitch
for (const s of [-1, 1]) world.box(2 * XH + 8, 0.02, 0.9, 0xF4F7FA, 0, 0.02, ZT - 0.75 + s * 0);
const TIER0 = -1.0, NTIER = 22, TD = 1.0, TH = 0.55, TY0 = 1.3;
const tierY = k => TY0 + TH * k, tierZ = k => TIER0 - TD * k;
for (let k = 0; k < NTIER; k++) world.box(130, tierY(k), TD, k % 2 ? 0xB8B2A4 : 0xC4BEB0, 0, tierY(k) / 2, tierZ(k));
world.box(130, TY0 + 0.3, 0.3, 0xD6D0C2, 0, (TY0 + 0.3) / 2, TIER0 + 0.6);                                      // the front wall
for (const x of [-24, 24]) for (let k = 0; k < NTIER; k++) world.box(1.1, tierY(k) + 0.04, TD, 0x9E988A, x, (tierY(k) + 0.04) / 2, tierZ(k));   // two aisles
world.box(3.2, 2.5, 0.5, 0x2A2C34, -13, 1.25, TIER0 + 0.8); world.box(3.8, 0.35, 0.7, 0xC8423A, -13, 2.6, TIER0 + 0.85);                        // the tunnel
const ROOFY = 19.5;
world.box(132, 0.5, 13, 0xE9E6DE, 0, ROOFY, tierZ(NTIER - 1) + 4.5);
world.box(132, 0.18, 13.2, 0xFBFCFD, 0, ROOFY + 0.32, tierZ(NTIER - 1) + 4.5);                                  // snow on the roof
world.box(132, 0.9, 0.5, 0xD3CFC4, 0, ROOFY - 0.6, tierZ(NTIER - 1) + 10.8);
for (let x = -60; x <= 60; x += 20) world.box(0.6, ROOFY, 0.6, 0xBDB8AC, x, ROOFY / 2, tierZ(NTIER - 1) - 0.6);
for (const x of [-6.5, 6.5]) { world.box(5.2, 0.12, 1.4, 0x3A3F48, x, 0.06, 1.3); world.box(5.0, 0.5, 0.6, 0x2F6FB8, x, 0.55, 0.9); world.box(5.0, 0.7, 0.12, 0x2F6FB8, x, 1.0, 0.62); for (const s of [-1, 1]) world.box(0.1, 1.9, 1.4, 0xC9CED6, x + s * 2.55, 0.95, 1.3); world.box(5.3, 0.08, 1.6, 0xBFD8E6, x, 1.92, 1.35); world.box(5.3, 0.06, 1.6, 0xFBFCFD, x, 1.99, 1.35); }
scene.add(world.mesh());
{ const m = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.05, 1.5), new THREE.MeshLambertMaterial({ color: 0xBFE3F2, transparent: true, opacity: 0.35, depthWrite: false })); for (const x of [-6.5, 6.5]) { const c = m.clone(); c.position.set(x, 1.95, 1.35); scene.add(c); } }
const FLOOD = [];
{ const tw = new GB(); for (const x of [-56, 56]) { tw.box(1.0, 32, 1.0, 0xA8ADB6, x, 16, -27); tw.box(7, 3.4, 0.8, 0x6E747E, x, 33, -26.6); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) tw.box(1.3, 1.2, 0.2, 0xFFF6D8, x - 2.4 + i * 1.6, 32.2 + j * 1.6, -26.1); FLOOD.push(glowSprite(26, 0xFFF0C8)); FLOOD[FLOOD.length - 1].position.set(x, 33, -25); } scene.add(tw.mesh()); }
{ const b = new GB(); for (let k = 0; k < 10; k++) b.box(130, 1 + 0.55 * k, 1, k % 2 ? 0xB8B2A4 : 0xC4BEB0, 0, (1 + 0.55 * k) / 2, ZF + 6 + k); scene.add(b.mesh()); }

// the Christmas tree by the tunnel, its lights, and a string of lights along the front wall
const TRX = -10.7, TRZ = 1.9;
{ const b = new GB(); b.cyl(0.18, 0.22, 0.7, 8, 0x6B4A2E, TRX, 0.35, TRZ); b.box(1.0, 0.5, 1.0, 0xB8202A, TRX, 0.25, TRZ);
  const tiers = [[1.55, 1.9, 0.6], [1.2, 1.6, 1.75], [0.85, 1.35, 2.75], [0.5, 1.05, 3.6]];
  for (const [r, h, y] of tiers) { b.cone(r, h, 9, 0x2E7A46, TRX, y + h / 2, TRZ); b.cone(r * 0.29, h * 0.29, 9, 0xF4F7FA, TRX, y + h * 0.855, TRZ); }
  scene.add(b.mesh()); }
const STAR = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), new THREE.MeshBasicMaterial({ color: 0xFFD45A, toneMapped: false })); STAR.position.set(TRX, 4.85, TRZ); scene.add(STAR);
const starGlow = glowSprite(2.6, 0xFFD47A); starGlow.position.set(TRX, 4.85, TRZ + 0.1);
const LIGHT_COLS = [0xFF4A3D, 0x3BE08E, 0xFFD45A, 0x6FB8FF];
const LIGHT_MATS = LIGHT_COLS.map(c => new THREE.MeshBasicMaterial({ color: c, toneMapped: false }));

// the big screen (a canvas) on tier 9
const SCRT = 9, SCRW = 10, SCRH = 6.25, SCRY = tierY(SCRT) + 0.4 + SCRH / 2, SCRZ = tierZ(SCRT) + 0.2;
{ const fr = new GB(); fr.box(SCRW + 0.7, SCRH + 0.7, 0.6, 0x23262E, 0, SCRY, SCRZ - 0.35); fr.box(SCRW + 0.8, 0.16, 0.8, 0xFBFCFD, 0, SCRY + SCRH / 2 + 0.43, SCRZ - 0.35); fr.box(0.7, SCRY - SCRH / 2, 0.7, 0x4A4E58, -SCRW / 3, (SCRY - SCRH / 2) / 2, SCRZ - 0.5); fr.box(0.7, SCRY - SCRH / 2, 0.7, 0x4A4E58, SCRW / 3, (SCRY - SCRH / 2) / 2, SCRZ - 0.5); scene.add(fr.mesh()); }
const SCR = canvasTex(1024, 640);
const scrM = new THREE.MeshBasicMaterial({ map: SCR.tx, toneMapped: false, fog: false });
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCRW, SCRH), scrM); screen.position.set(0, SCRY, SCRZ + 0.02); scene.add(screen);

// the banner in the home end: HALF A SEASON TO GO! (it rises from behind the second row on "There's still half a season")
const BNX = -8.3, BNW = 6.6, BNH = 2.3, BNZ = tierZ(2) - 0.42, BNY0 = tierY(3) + 0.9;
const BAN = canvasTex(1024, 356);
{ const g = BAN.g; g.fillStyle = '#C8302C'; g.fillRect(0, 0, 1024, 356); g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 1024, 22); g.fillRect(0, 334, 1024, 22);
  g.fillStyle = '#F2D24A'; g.fillRect(0, 22, 1024, 8); g.fillRect(0, 326, 1024, 8);
  ctext(g, 'HALF A SEASON', 512, 128, '900 118px Figtree', '#FFFFFF'); ctext(g, 'TO GO!', 512, 248, '900 118px Figtree', '#FFE27A'); BAN.tx.needsUpdate = true; }
const banner = new THREE.Mesh(new THREE.PlaneGeometry(BNW, BNH).translate(0, BNH / 2, 0), new THREE.MeshLambertMaterial({ map: BAN.tx, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: BAN.tx, emissiveIntensity: 0.35 }));
banner.position.set(BNX, BNY0, BNZ); scene.add(banner);
const poles = new GB(); for (const s of [-1, 1]) poles.cyl(0.04, 0.04, BNH + 0.6, 6, 0x6B4A2E, s * (BNW / 2 + 0.05), (BNH + 0.6) / 2, 0); const banPoles = poles.mesh(); banPoles.position.set(BNX, BNY0, BNZ); scene.add(banPoles);
const banUp = t => eo(seg(t, T.b4 - 0.15, T.b4 + 0.55)) * (1 - eio(seg(t, T.b7 + 0.6, T.b7 + 1.3)));

// ───────────────────────── you, in the front row
const YX = -3.6, YT = 1, YY = tierY(YT), YZ = tierZ(YT) + 0.1;
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const youG = new THREE.Group(); scene.add(youG);
{ const p = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5, s: 1.0 }); p.material = YOU_MAT; youG.add(p); }
const youArms = armsUp(0xF7A600, SKIN[3], [0xF7A600, 0xFFFDF5]); youArms.material = YOU_MAT; youG.add(youArms);
youG.position.set(YX, YY, YZ); youG.rotation.y = -Math.PI / 2;
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.78, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); youRing.position.set(YX, YY + 0.03, YZ); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 12, 1.3); youLight.position.set(YX, YY + 3, YZ + 2); scene.add(youLight);

// the crowd: one figure a seat, every tier; the away end (x > 34) in navy and white; a wave runs along the stand.
// A block of 100 seats right of the screen (10 tiers x 10 seats) turns red one by one on "300 days", 97 of them; 3 stay green.
const CG = crowdGeos();
const SEATS = [];
const BX0 = 6.4, BXS = 0.92, BK0 = 1, BLK = [];
const inBlock = (x, k) => k >= BK0 && k < BK0 + 10 && x > BX0 - 0.5 && x < BX0 + 9 * BXS + 0.5;
const GREEN3 = [27, 61, 85];
{ const cr = rng(9101); for (let k = 0; k < NTIER; k++) for (let x = -62; x <= 62; x += 0.92) {
    if (Math.abs(Math.abs(x) - 24) < 0.8) continue;
    if (k >= SCRT - 1 && Math.abs(x) < SCRW / 2 + 0.8) continue;
    if (k <= 2 && Math.abs(x - YX) < 0.95) continue;
    if (k <= 4 && Math.abs(x + 13) < 2.2) continue;
    if (inBlock(x, k)) continue;
    if (cr() < 0.08) continue;
    const away = x > 34;
    SEATS.push({ x: x + (cr() - 0.5) * 0.18, y: tierY(k), z: tierZ(k) + 0.1, ph: cr() * 6.28, away, blk: -1,
      top: away ? [0x23315E, 0xF4F1EA, 0x23315E, 0x8FA6E8][Math.floor(cr() * 4)] : [0xC8302C, 0xC8302C, 0xF6EFE2, 0xC8302C, 0xE8E2D0, 0x2F6FB8, 0xC8302C, 0x23262E, 0xF2D24A, 0xC8302C, 0x4C9A62][Math.floor(cr() * 11)],
      skin: SKIN[Math.floor(cr() * SKIN.length)], hair: [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6][Math.floor(cr() * 5)], s: 0.86 + cr() * 0.12 }); }
  // the block: everyone in winter grey and cream, so the reds and greens read
  const order = Array.from({ length: 100 }, (_, i) => i).filter(i => !GREEN3.includes(i)); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(cr() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const rank = new Array(100); order.forEach((b, i) => { rank[b] = i; }); GREEN3.forEach((b, i) => { rank[b] = 97 + i; });
  for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) { const b = r * 10 + c, k = BK0 + 9 - r;
    BLK.push(SEATS.length);
    SEATS.push({ x: BX0 + c * BXS, y: tierY(k), z: tierZ(k) + 0.1, ph: cr() * 6.28, away: false, blk: b, rank: rank[b], green: GREEN3.includes(b),
      top: [0xD9D4C8, 0xB9BEC8, 0xE8E2D0, 0x9AA3B0][Math.floor(cr() * 4)], skin: SKIN[Math.floor(cr() * SKIN.length)], hair: [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E][Math.floor(cr() * 4)], s: 0.86 + cr() * 0.12 }); } }
const NC = SEATS.length;
const crowdB = new THREE.InstancedMesh(CG.body, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
const crowdH = new THREE.InstancedMesh(CG.head, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
const crowdR = new THREE.InstancedMesh(CG.hair, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
{ const c = new THREE.Color(); SEATS.forEach((p, i) => { crowdB.setColorAt(i, c.set(p.top)); crowdH.setColorAt(i, c.set(p.skin)); crowdR.setColorAt(i, c.set(p.hair)); }); }
for (const m of [crowdB, crowdH, crowdR]) { m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false; scene.add(m); }
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _p4 = new THREE.Vector3(), _s4 = new THREE.Vector3(), _tmpM = new THREE.Matrix4();
// the lights: 46 on the tree, one every 1.05 m along the front wall, four colours that twinkle in turn
{ const r = rng(9105), ballG = new THREE.IcosahedronGeometry(0.085, 0); const groups = LIGHT_MATS.map(() => []);
  for (let i = 0; i < 46; i++) { const u = r(), y = 0.75 + u * 3.6, rad = (1.5 - 1.2 * u) * 0.98, a = r() * 6.28; groups[i % 4].push([TRX + Math.cos(a) * rad, y, TRZ + Math.sin(a) * rad]); }
  for (let x = -62; x <= 62; x += 1.05) groups[Math.round((x + 62) / 1.05) % 4].push([x, TY0 + 0.05 - 0.12 * Math.abs(Math.sin((x + 62) * 1.5)), TIER0 + 0.78]);
  groups.forEach((g, k) => { const m = new THREE.InstancedMesh(ballG, LIGHT_MATS[k], g.length); g.forEach((p, i) => { _tmpM.makeTranslation(p[0], p[1], p[2]); m.setMatrixAt(i, _tmpM); }); m.instanceMatrix.needsUpdate = true; m.frustumCulled = false; scene.add(m); }); }
const waveX = t => -62 + 16 * ((t + 2.4) % 12);
const sinkWin = t => win(t, T.beat2 + 0.1, T.turn + 0.3, 0.3, 0.6);                    // bottom at Christmas: the home end sinks, the away end bounces
const cheerAt = t => Math.max(win(t, T.half4 - 0.1, T.b5 + 0.6, 0.2, 0.5) * 0.45, win(t, T.green8, T.b9 + 0.2, 0.15, 0.4) * 0.6, win(t, T.b12 + 0.4, DUR + 1, 0.6, 0.1) * 0.25);
const RED = new THREE.Color(0xE0342C), GRN = new THREE.Color(0x2FD27F), _c = new THREE.Color(), _c2 = new THREE.Color();
const flipT = rank => rank < 97 ? lerp(T.d300 + 0.15, T.n97 + 0.1, rank / 96) : T.n97 + 0.3 + 0.12 * (rank - 97);
const blockBack = t => seg(t, T.b12 + 0.2, T.b12 + 1.4);
function updateCrowd(t) {
  const xw = waveX(t), cheer = cheerAt(t), gw = sinkWin(t), bb = blockBack(t);
  let colDirty = false;
  for (let i = 0; i < NC; i++) {
    const p = SEATS[i], dw = p.x - xw, hop = p.away ? gw : cheer, sink = p.away ? 0 : 0.07 * gw;
    const up = Math.exp(-dw * dw / 5) * 0.4 * (1 - hop) * (1 - gw * 0.8) + Math.max(0, Math.sin(t * (p.away ? 9 : 7) + p.ph)) * (0.05 + 0.3 * hop) - sink;
    _p4.set(p.x, p.y + up, p.z); _s4.set(p.s, p.s * (1 + Math.max(0, up) * 0.5), p.s); _m4.compose(_p4, _q4, _s4); crowdB.setMatrixAt(i, _m4);
    _p4.set(p.x, p.y + up + 1.43 * p.s * (1 + Math.max(0, up) * 0.5), p.z); _s4.set(p.s, p.s, p.s); _m4.compose(_p4, _q4, _s4); crowdH.setMatrixAt(i, _m4); crowdR.setMatrixAt(i, _m4);
    if (p.blk >= 0) {
      const f = seg(t, flipT(p.rank), flipT(p.rank) + 0.12) * (1 - bb);
      _c.set(p.top); _c2.copy(p.green ? GRN : RED); _c.lerp(_c2, f); crowdB.setColorAt(i, _c); colDirty = true;
    }
  }
  crowdB.instanceMatrix.needsUpdate = true; crowdH.instanceMatrix.needsUpdate = true; crowdR.instanceMatrix.needsUpdate = true;
  if (colDirty) crowdB.instanceColor.needsUpdate = true;
}
// an amber frame round the block while it counts
const frameM = new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
const FRM = new THREE.Group(); scene.add(FRM);
{ const xl = BX0 - 0.62, xr = BX0 + 9 * BXS + 0.62, yb = tierY(BK0) - 0.05, zb = tierZ(BK0) + 0.62, yt = tierY(BK0 + 9) + 2.05, zt = tierZ(BK0 + 9) - 0.35;
  const L = Math.hypot(yt - yb, zt - zb), ang = Math.atan2(yt - yb, zb - zt), mid = [(yb + yt) / 2, (zb + zt) / 2];
  for (const x of [xl, xr]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, L), frameM); m.position.set(x, mid[0], mid[1]); m.rotation.x = ang; FRM.add(m); }
  for (const [y, z] of [[yb, zb], [yt, zt]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(xr - xl + 0.13, 0.13, 0.13), frameM); m.position.set((xl + xr) / 2, y, z); FRM.add(m); } }
const blockGlows = [0, 1, 2].map(() => glowSprite(1.5, 0x7DF0B4));
const frameOn = t => win(t, T.brazil, T.b12 + 0.3, 0.3, 0.5);

// ───────────────────────── snow
const NSNOW = 1500, SNX = 46, SNY = 26, SNZ0 = -22, SNZ1 = 30;
const snowPos = new Float32Array(NSNOW * 3), SNOW = [];
{ const r = rng(9102); for (let i = 0; i < NSNOW; i++) SNOW.push([(r() - 0.5) * 2 * SNX, r() * SNY, SNZ0 + r() * (SNZ1 - SNZ0), 0.7 + r() * 0.6, r() * 6.28]); }
const snowG = new THREE.BufferGeometry(); snowG.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
const snowM = new THREE.PointsMaterial({ size: 0.16, map: radial('rgba(255,255,255,1)', 'rgba(255,255,255,0)'), transparent: true, depthWrite: false, color: 0xFFFFFF, opacity: 0.9 });
const snow = new THREE.Points(snowG, snowM); snow.frustumCulled = false; scene.add(snow);
function updateSnow(t) {
  const cp = camera.position;
  for (let i = 0; i < NSNOW; i++) {
    const [x0, y0, z0, sp, ph] = SNOW[i];
    let y = ((y0 - sp * t) % SNY + SNY) % SNY, x = x0 + 0.7 * Math.sin(0.6 * t + ph), z = z0 + 0.5 * Math.cos(0.45 * t + ph);
    const dx = x - cp.x, dy = y - cp.y, dz = z - cp.z;
    if (dx * dx + dy * dy + dz * dz < 81) y = -50;                                         // never a giant flake on the lens
    snowPos[i * 3] = x; snowPos[i * 3 + 1] = y; snowPos[i * 3 + 2] = z;
  }
  snowG.attributes.position.needsUpdate = true;
}

// ───────────────────────── the players and the ball (they warm up and pass all video: something always moves)
const BALL = new THREE.Mesh(footballGeo(0.24), new THREE.MeshLambertMaterial({ vertexColors: true })); BALL.castShadow = true; scene.add(BALL);
const ballAt = t => [-4 + 13 * Math.sin(0.23 * t + 0.6) + 4 * Math.sin(0.61 * t + 2), 16 + 6 * Math.sin(0.29 * t + 1.1) + 2.2 * Math.sin(0.83 * t)];
const PLAYERS = [];
{ const pr = rng(9103);
  for (let k = 0; k < 12; k++) {
    const home = k < 6, g = runner({ shirt: home ? 0xC8302C : 0xF4F1EA, shorts: home ? 0xF4F1EA : 0x23315E, skin: SKIN[Math.floor(pr() * SKIN.length)], hair: [0x2A1E16, 0x1C1C22, 0x4A3222, 0x6B4A2E][Math.floor(pr() * 4)], sleeve: home ? 0xC8302C : 0xF4F1EA });
    g.userData.off = [(pr() - 0.5) * 22, (pr() - 0.5) * 12]; g.userData.ph = pr() * 6.28; g.userData.sp = 0.35 + pr() * 0.4; g.userData.home = home; g.userData.k = k; scene.add(g); PLAYERS.push(g);
  } }
const LINEZ = 9.5;
const lineUp = t => win(t, T.b6 - 0.35, T.b7 + 0.25, 0.75, 0.7);                       // "the same team plays them": the home side lines up facing you
function playerAt(g, t) {
  const o = g.userData.off, ph = g.userData.ph, sp = g.userData.sp, b = ballAt(t - 0.4);
  const p = [b[0] + o[0] * 0.8 + 2.5 * Math.sin(t * sp + ph), Math.max(ZT + 1.5, b[1] + o[1] * 0.8 + 2 * Math.cos(t * sp * 1.3 + ph))];
  if (!g.userData.home) return p;
  const L = eio(lineUp(t)); return [lerp(p[0], -3.75 + 1.5 * g.userData.k, L), lerp(p[1], LINEZ, L)];
}

// ───────────────────────── the big screen's pictures
const SEASONS = Array.from({ length: 34 }, (_, i) => `${String((92 + i) % 100).padStart(2, '0')}/${String((93 + i) % 100).padStart(2, '0')}`);
const SURVIVED = new Set([12, 21, 22, 30]);                                               // 2004-05, 2013-14, 2014-15, 2022-23
const tileT = i => lerp(T.beat2 + 0.25, T.ever1 + 0.1, i / 33);
function dashed(g, x0, x1, y, col, w = 4) { g.setLineDash([16, 12]); g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); g.setLineDash([]); }
function stamp(g, s, x, y, t0, t, font, col, rot = -0.08) { if (t < t0) return; const p = back(c01((t - t0) / 0.3)); g.save(); g.translate(x, y); g.rotate(rot); g.scale(p, p); g.globalAlpha = c01(p * 1.4); ctext(g, s, 0, 0, font, col); g.restore(); g.globalAlpha = 1; }
function shirt(g, x, y, s, col) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col; g.beginPath(); g.moveTo(-10, -14); g.lineTo(-22, -8); g.lineTo(-17, 2); g.lineTo(-11, -1); g.lineTo(-11, 16); g.lineTo(11, 16); g.lineTo(11, -1); g.lineTo(17, 2); g.lineTo(22, -8); g.lineTo(10, -14); g.quadraticCurveTo(0, -7, -10, -14); g.fill(); g.restore(); }
// your trading year (an illustration): down through the year; on "still time" a dashed line runs on into next year; on "green" one green week
const YEAR = [100, 96, 98, 91, 88, 90, 83, 79, 81, 74, 70, 66, 64];
function yearChart(g, t, t0, title) {
  ctext(g, title, 40, 60, '800 40px Inter', '#FFD27A', 'left'); ctext(g, 'illustration', 984, 60, '600 26px Inter', 'rgba(255,255,255,0.5)', 'right');
  const X = i => 70 + i * 62, Y = v => 560 - (v - 50) * 7.2, u = c01((t - t0) / 1.2);
  const M = 'JFMAMJJASOND';
  for (let i = 0; i < 12; i++) ctext(g, M[i], X(i) + 31, 600, '800 24px Inter', 'rgba(255,255,255,0.45)');
  g.lineWidth = 9; g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = '#FF5A4E'; g.beginPath();
  for (let i = 0; i <= 12; i++) { if (i / 12 > u + 1e-6) break; i ? g.lineTo(X(i), Y(YEAR[i])) : g.moveTo(X(i), Y(YEAR[i])); } g.stroke();
  return { X, Y };
}
function drawScreen(t) {
  const g = SCR.g, w = 1024, h = 640;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h);
  const mA = t < T.turn - 0.12, mB = !mA && t < T.why + 0.35, mC = !mA && !mB && t < T.b7 - 0.12, mD = !mA && !mB && !mC && t < T.b9 - 0.12, mE = !mA && !mB && !mC && !mD && t < T.b10 - 0.12,
    mF = !mA && !mB && !mC && !mD && !mE && t < T.b11 - 0.12, mG = !mA && !mB && !mC && !mD && !mE && !mF && t < T.b12 + 0.25, mH = !mA && !mB && !mC && !mD && !mE && !mF && !mG;
  if (mA) {
    if (t < T.beat2 + 0.18) {                                                              // the bottom of the table at Christmas
      ctext(g, 'PREMIER LEAGUE · CHRISTMAS', 40, 58, '800 38px Inter', '#FFD27A', 'left');
      ctext(g, 'P', 760, 112, '800 26px Inter', 'rgba(255,255,255,0.55)'); ctext(g, 'PTS', 900, 112, '800 26px Inter', 'rgba(255,255,255,0.55)');
      for (let r = 0; r < 4; r++) { const y = 160 + r * 92; g.fillStyle = 'rgba(255,255,255,0.07)'; rr(g, 30, y, 964, 76, 16); g.fill(); ctext(g, String(16 + r), 80, y + 38, '900 40px JBM', 'rgba(255,255,255,0.6)');
        g.fillStyle = 'rgba(255,255,255,0.16)'; rr(g, 140, y + 26, 300 - r * 30, 24, 12); g.fill(); g.fillStyle = 'rgba(255,255,255,0.12)'; rr(g, 730, y + 26, 60, 24, 12); g.fill(); rr(g, 860, y + 26, 80, 24, 12); g.fill(); }
      const y = 160 + 4 * 92, pl = 0.75 + 0.25 * Math.sin(t * 7);
      g.fillStyle = `rgba(224,52,44,${0.85 * pl + 0.15})`; rr(g, 30, y, 964, 84, 18); g.fill();
      ctext(g, '20', 80, y + 42, '900 44px JBM', '#FFFFFF'); ctext(g, 'MAN UTD', 150, y + 42, '900 50px Figtree', '#FFFFFF', 'left'); ctext(g, '16', 760, y + 42, '900 44px JBM', '#FFFFFF'); ctext(g, '11', 900, y + 42, '900 50px JBM', '#FFE27A');
      if (t >= T.beat2) { g.globalAlpha = 1 - c01((t - T.beat2) / 0.18); g.fillStyle = '#E0342C'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
    } else {                                                                               // 34 seasons bottom at Christmas: 30 down, 4 stayed up; and this year's
      const fl = 1 - c01((t - T.beat2 - 0.18) / 0.35); if (fl > 0) { g.globalAlpha = fl; g.fillStyle = '#E0342C'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
      ctext(g, 'BOTTOM AT CHRISTMAS', 40, 56, '900 46px Figtree', '#FFFFFF', 'left'); ctext(g, '34 seasons', 984, 58, '700 30px Inter', 'rgba(255,255,255,0.65)', 'right');
      const cw = 128, chh = 88, gx = 54, gy = 104;
      for (let i = 0; i < 35; i++) { const cx = gx + (i % 7) * (cw + 8), cy = gy + Math.floor(i / 7) * (chh + 8);
        if (i < 34) { const a = c01((t - tileT(i)) / 0.12); if (a <= 0) { g.fillStyle = 'rgba(255,255,255,0.06)'; rr(g, cx, cy, cw, chh, 14); g.fill(); continue; }
          const sv = SURVIVED.has(i), pulse = sv && t > T.stayed1 ? 0.75 + 0.25 * Math.sin(t * 9) : 1;
          g.globalAlpha = a; g.fillStyle = sv ? `rgba(47,210,127,${pulse})` : 'rgba(224,52,44,0.9)'; rr(g, cx, cy, cw, chh, 14); g.fill();
          ctext(g, SEASONS[i], cx + cw / 2, cy + chh / 2 - 12, '800 30px JBM', sv ? '#062A18' : '#FFE5E2'); ctext(g, sv ? 'STAYED UP' : 'DOWN', cx + cw / 2, cy + chh / 2 + 22, '800 19px Inter', sv ? '#062A18' : 'rgba(255,229,226,0.85)'); g.globalAlpha = 1;
        } else if (t > T.ever1 + 0.25) { const a = back(c01((t - T.ever1 - 0.25) / 0.3)); g.save(); g.translate(cx + cw / 2, cy + chh / 2); g.scale(a, a); g.fillStyle = '#F7A600'; rr(g, -cw / 2, -chh / 2, cw, chh, 14); g.fill();
          ctext(g, '26/27', 0, -12, '800 30px JBM', '#1C1300'); ctext(g, 'MAN UTD ?', 0, 22, '800 19px Inter', '#1C1300'); g.restore(); }
      }
      if (t > T.stayed1) { const a = c01((t - T.stayed1) / 0.3); g.globalAlpha = a; ctext(g, 'down 30', 300, 606, '900 34px Inter', '#FF8A80'); ctext(g, 'stayed up 4', 720, 606, '900 34px Inter', '#7DF0B4'); g.globalAlpha = 1; }
    }
  }
  if (mB) {                                                                                // your trading year: bottom at Christmas too?
    const { X, Y } = yearChart(g, t, T.turn, 'YOUR TRADING YEAR');
    stamp(g, 'BOTTOM AT CHRISTMAS?', 600, 190, T.trading + 0.05, t, '900 50px Figtree', '#FF8A80', -0.06);
    if (t > T.turn + 1.1) { g.fillStyle = '#FF5A4E'; g.beginPath(); g.arc(X(12), Y(YEAR[12]), 13, 0, 6.28); g.fill(); }
  }
  if (mC) {                                                                                // the season: 16 played, 22 to go; the same team
    ctext(g, t < T.utd5 ? 'THE SEASON · 38 GAMES' : 'MAN UTD · 38 GAMES', 40, 50, '800 38px Inter', '#FFD27A', 'left');
    if (t > T.utd5) ctext(g, '11 pts', 984, 52, '800 32px JBM', '#FF8A80', 'right');
    const bw = 44, bh = 64, gx = 40, X = i => gx + (i % 19) * (bw + 6), Y = i => 140 + Math.floor(i / 19) * (bh + 70);
    const fillU = c01((t - T.half4 + 0.1) / 0.9);
    for (let i = 0; i < 38; i++) { const played = i < 16, on = played && i / 16 < fillU;
      rr(g, X(i), Y(i), bw, bh, 10);
      if (on) { g.fillStyle = '#9A2A26'; g.fill(); } else if (!played && t > T.half4 + 0.6) { g.fillStyle = 'rgba(255,225,160,0.10)'; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(255,225,160,0.85)'; g.stroke(); } else { g.fillStyle = 'rgba(255,255,255,0.08)'; g.fill(); } }
    if (t > T.n22 - 0.05) { const a = c01((t - T.n22 + 0.05) / 0.3); g.globalAlpha = a;
      ctext(g, 'PLAYED 16', X(0), 112, '900 34px Inter', '#FF8A80', 'left'); ctext(g, 'TO GO 22', X(18) + bw, 112, '900 34px Inter', '#FFE1A0', 'right'); g.globalAlpha = 1; }
    stamp(g, '22 > 16', 512, 470, T.more5, t, '900 64px JBM', '#FFE27A', 0);
    if (t > T.same6) { const a = c01((t - T.same6) / 0.35);                                   // the same eleven shirts over both halves
      g.fillStyle = `rgba(11,16,36,${0.82 * a})`; g.fillRect(0, 380, w, 260);
      for (let k = 0; k < 11; k++) { g.globalAlpha = a; shirt(g, 70 + k * 36, 470, 1.25, '#C8302C'); shirt(g, 560 + k * 36, 470, 1.25, '#C8302C'); }
      g.globalAlpha = a; ctext(g, 'FIRST 16', 250, 530, '800 26px Inter', 'rgba(255,255,255,0.7)'); ctext(g, 'LAST 22', 740, 530, '800 26px Inter', 'rgba(255,255,255,0.7)'); g.globalAlpha = 1;
      stamp(g, 'SAME TEAM', 512, 600, T.team6 + 0.05, t, '900 46px Figtree', '#F7A600', 0); }
  }
  if (mD) {                                                                                // your year again: "still time", then one green week
    const { X, Y } = yearChart(g, t, T.b7 - 0.6, 'YOUR TRADING YEAR');
    if (t > T.still7) { const u = c01((t - T.still7) / 0.6); g.setLineDash([14, 12]); g.strokeStyle = 'rgba(255,225,160,0.85)'; g.lineWidth = 6; g.beginPath(); g.moveTo(X(12), Y(YEAR[12])); g.lineTo(X(12) + 150 * u, Y(YEAR[12])); g.stroke(); g.setLineDash([]);
      if (u > 0.6) ctext(g, 'NEXT YEAR', X(12) + 90, Y(YEAR[12]) - 40, '800 26px Inter', '#FFE1A0'); }
    if (t > T.green8) { const u = c01((t - T.green8) / 0.35); g.strokeStyle = '#2FD27F'; g.lineWidth = 10; g.beginPath(); g.moveTo(X(12), Y(YEAR[12])); g.lineTo(X(12) + 28 * u, Y(YEAR[12] + 6 * u)); g.stroke();
      if (u > 0.5) ctext(g, '+1 green week', X(12) - 40, Y(YEAR[12] + 6) - 52, '800 26px Inter', '#7DF0B4'); }
    stamp(g, 'TURNAROUND?', 440, 505, T.turnaround, t, '900 66px Figtree', '#7DF0B4', -0.06);
  }
  if (mE) {                                                                                // time only helps the side with the edge: a 52/48 coin (odds.py)
    ctext(g, 'TIME', 40, 58, '900 44px Figtree', '#FFD27A', 'left'); ctext(g, 'chance you are ahead · example coin', 984, 60, '600 26px Inter', 'rgba(255,255,255,0.6)', 'right');
    const xs = [170, 512, 854], fo = [43, 62, 89], ag = [33, 31, 10], Y = v => 540 - v * 4.2;
    dashed(g, 80, 944, Y(50), 'rgba(255,255,255,0.35)', 3); ctext(g, '50%', 60, Y(50), '700 22px Inter', 'rgba(255,255,255,0.5)');
    const u = c01((t - T.time9 + 0.05) / Math.max(0.6, T.edge9 + 0.3 - T.time9));
    const line = (vals, col) => { g.strokeStyle = col; g.lineWidth = 9; g.lineJoin = 'round'; g.beginPath(); let any = false; for (let i = 0; i < 3; i++) { if (i / 2 > u + 1e-6) break; any ? g.lineTo(xs[i], Y(vals[i])) : g.moveTo(xs[i], Y(vals[i])); any = true; } g.stroke(); };
    line(fo, '#2FD27F'); line(ag, '#FF5A4E');
    for (let i = 0; i < 3; i++) { if (i / 2 > u + 1e-6) break; ctext(g, ['10 trades', '100', '1,000'][i], xs[i], 600, '800 26px Inter', 'rgba(255,255,255,0.6)');
      ctext(g, fo[i] + '%', xs[i], Y(fo[i]) - 34, '900 40px JBM', '#7DF0B4'); ctext(g, ag[i] + '%', xs[i], Y(ag[i]) + 38, '900 40px JBM', '#FF8A80'); }
    if (u > 0.98) { ctext(g, 'edge for you · 52%', 600, 118, '800 28px Inter', '#7DF0B4'); ctext(g, 'edge against · 48%', 600, 468, '800 28px Inter', '#FF8A80'); }
  }
  if (mF) {                                                                                // day traders in Brazil who lasted 300 days: 97 of 100 lost
    ctext(g, 'DAY TRADERS · BRAZIL', 40, 58, '800 40px Inter', '#FFD27A', 'left'); ctext(g, '300+ days', 984, 60, '800 32px JBM', '#FFE1A0', 'right');
    for (let b = 0; b < 100; b++) { const r = Math.floor(b / 10), c = b % 10, cx = 92 + c * 46, cy = 130 + r * 46, gr = GREEN3.includes(b);
      const rank = SEATS[BLK[b]].rank, f = seg(t, flipT(rank), flipT(rank) + 0.12);
      g.fillStyle = f > 0.5 ? (gr ? '#2FD27F' : '#E0342C') : 'rgba(255,255,255,0.16)'; g.beginPath(); g.arc(cx, cy, 17, 0, 6.28); g.fill(); }
    if (t > T.n97) { const p = back(c01((t - T.n97) / 0.3)); g.save(); g.translate(790, 280); g.scale(p, p); ctext(g, '97', 0, 0, '900 150px JBM', '#FF6B5B'); g.restore();
      ctext(g, 'of 100', 790, 380, '800 38px Inter', 'rgba(255,255,255,0.8)'); }
    if (t > T.lost10) ctext(g, 'LOST MONEY', 790, 450, '900 44px Figtree', '#FF8A80');
    if (t > T.n97 + 0.5) ctext(g, '3 ahead', 790, 520, '800 30px Inter', '#7DF0B4');
  }
  if (mG) {                                                                                // both sides: more time, the same answer
    g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(511, 30, 2, 580);
    ctext(g, 'MORE GAMES', 256, 64, '900 40px Figtree', '#FFD27A'); ctext(g, 'MORE DAYS', 768, 64, '900 40px Figtree', '#FFD27A');
    const a1 = c01((t - T.games11) / 0.4), a2 = c01((t - T.days11) / 0.4);
    for (let i = 0; i < 34; i++) { const cx = 70 + (i % 7) * 54, cy = 130 + Math.floor(i / 7) * 54; g.globalAlpha = 0.25 + 0.75 * a1; g.fillStyle = SURVIVED.has(i) ? '#2FD27F' : '#E0342C'; rr(g, cx, cy, 44, 44, 9); g.fill(); }
    for (let b = 0; b < 100; b++) { const cx = 560 + (b % 10) * 40, cy = 130 + Math.floor(b / 10) * 28; g.globalAlpha = 0.25 + 0.75 * a2; g.fillStyle = GREEN3.includes(b) ? '#2FD27F' : '#E0342C'; g.beginPath(); g.arc(cx + 14, cy + 10, 11, 0, 6.28); g.fill(); }
    g.globalAlpha = 1;
    if (t > T.games11 + 0.2) ctext(g, '30 of 34 down', 256, 450, '900 40px JBM', '#FF8A80');
    if (t > T.days11 + 0.2) ctext(g, '97 of 100 lost', 768, 450, '900 40px JBM', '#FF8A80');
    stamp(g, 'SAME TEAM', 256, 545, T.team11 + 0.05, t, '900 48px Figtree', '#F7A600', 0); stamp(g, 'SAME TRADES', 768, 545, T.trades11 + 0.05, t, '900 48px Figtree', '#F7A600', 0);
  }
  if (mH) { const a = seg(t, T.b12 + 0.25, T.b12 + 0.9); g.globalAlpha = a; ctext(g, 'FULL TIME', w / 2, h / 2 - 20, '900 120px Figtree', 'rgba(255,225,160,0.88)'); ctext(g, 'merry christmas', w / 2, h / 2 + 90, '700 40px Inter', 'rgba(255,255,255,0.6)'); g.globalAlpha = 1; }
  SCR.tx.needsUpdate = true;
}

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame)
const youTg = (dy = 1.2) => [YX, YY + dy, YZ];
const SC = (dx = 0, d = 30.5, az = 0, dn = -1.6) => ({ tg: [dx, SCRY, SCRZ], d, az, el: 2, dn });       // the whole big screen, high in the frame
const CAM = [
  { t: 0, tg: [-2.4, 3.5, 3.8], d: 47, az: 4, el: 12, dn: 3 },                                       // frame 0: the stand, the screen, the tree, the players, you
  { t: 1.35, tg: [-2.1, 3.3, 3.4], d: 41, az: 3, el: 11, dn: 3, mv: 1 },
  { t: T.beat2 + 0.55, ...SC(0, 31.5, 2), mv: 4 },                                                     // beat 2: BOTTOM AT CHRISTMAS, 34 seasons
  { t: T.stayed1 + 0.1, ...SC(0, 30.6, 1) },
  { t: T.trading + 0.5, tg: [-1.2, 8.3, -3.5], d: 33, az: -6, el: 5, dn: 0, mv: 4 },                // the turn: the screen becomes your year; you below it
  { t: T.why - 0.1, tg: [-1.3, 8.3, -3.5], d: 32, az: -7, el: 5, dn: 0 },
  { t: T.why + 0.75, tg: [0, 4.0, 10], d: 62, az: 20, el: 30, dn: 4, mv: 4 },                        // "here's why": the snowy stadium from above the pitch
  { t: T.b4 + 0.1, tg: [-1.5, 4.2, 8], d: 58, az: 16, el: 27, dn: 4 },
  { t: T.half4 + 0.5, tg: [BNX, BNY0 + 1.2, BNZ], d: 21, az: 10, el: 9, dn: 3, mv: 4 },       // the banner: HALF A SEASON TO GO!
  { t: T.b5 + 0.05, tg: [BNX + 0.2, BNY0 + 1.2, BNZ], d: 19.5, az: 7, el: 9, dn: 3 },
  { t: T.utd5 + 0.55, ...SC(0, 32.5, -1), mv: 4 },                                                     // the season: 16 played, 22 to go
  { t: T.played5 + 0.2, ...SC(0.1, 31.8, 0.5) },
  { t: T.same6 + 0.35, tg: [0, 2.6, LINEZ], d: 24, az: 2, el: 8, dn: 6, mv: 4 },                    // the same team lines up
  { t: T.plays6 + 0.5, tg: [0, 2.6, LINEZ], d: 22.5, az: -3, el: 8, dn: 6 },
  { t: T.lose7 + 0.4, tg: [-1.2, 8.3, -3.5], d: 33, az: -6, el: 5, dn: 0, mv: 4 },                  // your year, "still time"
  { t: T.time7 + 0.15, tg: [-1.3, 8.3, -3.5], d: 32, az: -5, el: 5, dn: 0 },
  { t: T.green8 + 0.15, tg: [-1.6, 6.0, -2.8], d: 22, az: -9, el: 6, dn: 0, mv: 4 },                     // the rehook: you cheer one green week
  { t: T.turnaround + 0.35, tg: [-1.7, 6.1, -2.8], d: 21, az: -11, el: 6, dn: 0 },
  { t: T.time9 + 0.35, ...SC(0, 32.5, 0), mv: 4 },                                                     // time and the edge: the coin
  { t: T.edge9 + 0.3, ...SC(0.1, 32, 0.4) },
  { t: T.brazil + 0.45, tg: [10.5, 5.0, -6.0], d: 28, az: -6, el: 8, dn: 1, mv: 4 },              // 100 seats and the screen: 97 turn red
  { t: T.lost10 + 0.3, tg: [10.6, 5.0, -6.0], d: 27, az: -8, el: 8, dn: 1 },
  { t: T.games11 + 0.3, ...SC(0, 32, 0), mv: 4 },                                                      // more games, more days
  { t: T.trades11 + 0.3, ...SC(0, 31.5, 0.5) },
  { t: T.b12 + 0.9, tg: youTg(1.3), d: 11, az: -22, el: 16, dn: 5, mv: 4 },                           // dusk: you
  { t: DUR + 0.4, tg: youTg(1.4), d: 15.5, az: -26, el: 18, dn: 6.5, mv: 1 },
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
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 1.2), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, chips, labels)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
{ const st = document.createElement('style'); st.textContent = `
.tag.red{color:#fff;background:#E0342C;border-color:#E0342C;}
.tag.gold{color:#1C1300;background:#FFD45A;border-color:#FFD45A;}
`; document.head.appendChild(st); }
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { place(e, x, y, o, sc, ax, ay); }
const YMIN = 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));
const chunks = [];
{
  let clause = []; let si = 0;
  const flush = () => { const n = clause.length; if (!n) return; const k = Math.ceil(n / 3); let i = 0; for (let c = 0; c < k; c++) { const size = Math.ceil((n - i) / (k - c)); chunks.push({ ws: clause.slice(i, i + size) }); i += size; } clause = []; };
  for (const w of TIM.words) { if (w.si !== si) { flush(); si = w.si; } clause.push(w); if (/[.,?!:]["”]?$/.test(w.t)) flush(); }
  flush();
  chunks.forEach(c => { c.s = c.ws[0].s - 0.07; c.e = c.ws[c.ws.length - 1].e; });
  chunks[0].s = -1;                                              // the first words are on the cover frame
  chunks.forEach((c, i) => { const nx = chunks[i + 1]; c.hide = nx ? Math.min(nx.s, c.e + 0.5) : c.e + 0.8; });
}
const capEl = document.getElementById('cap'); let capIdx = -2;
function updateCaption(t) {
  let idx = -1; for (let i = 0; i < chunks.length; i++) if (t >= chunks[i].s && t < chunks[i].hide) { idx = i; break; }
  if (idx !== capIdx) { capIdx = idx; capEl.innerHTML = idx < 0 ? '' : chunks[idx].ws.map(w => `<span class="w${w.kw ? ' kw' : ''}">${w.t.replace(/&/g, '&amp;')}</span>`).join(''); }
  if (idx < 0) return;
  const c = chunks[idx], spans = capEl.children, cover = idx === 0 && t < c.ws[0].s - 0.05;
  c.ws.forEach((w, i) => { const nx = c.ws[i + 1]; const st = cover ? 'cur' : t < w.s - 0.05 ? 'fut' : (nx && t >= nx.s - 0.05) ? 'said' : 'cur'; const cl = 'w' + (w.kw ? ' kw' : '') + (st === 'cur' ? '' : ' ' + st); if (spans[i].className !== cl) spans[i].className = cl; });
}
const mark_ = l => l.replace(/\*([^*]+)\*/g, '<em>$1</em>');
const subChip = mk('chip', (TIM.sub || 'this year: man utd · 20th'));
const youTag = mk('tag am', 'you');
const yearChip = mk('chip am', 'your trading year');
const bannerTag = mk('tag red', 'the fans');
const teamTag = mk('tag', 'the same eleven');
const rehookChip = mk('chip am', 'one green week');
const blockTag = mk('tag', '100 day traders · 300 days');
const srcEl = mk('strip', '<div class="t">man utd · christmas <b>2026</b></div><div class="f">played <b>16</b> · points <b>11</b> · to go <b>22</b></div><div class="src">Opta Analyst · Sports Mole · 21 Dec 2026</div>');
const srcF = srcEl.querySelector('.f'), srcSrc = srcEl.querySelector('.src');
const exEl = mk('strip', '<div class="t">day traders · brazil · <b>300</b>+ days</div><div class="f"><b>97</b> in <b>100</b> lost money</div><div class="src">Chague, De-Losso &amp; Giovannetti · 2019</div>');
const exF = exEl.querySelector('.f'), exSrc = exEl.querySelector('.src');
const coinEl = mk('strip', '<div class="t">an example · a coin, <b>52</b> or <b>48</b> wins in <b>100</b></div><div class="f">after <b>1,000</b> trades: ahead <b>89%</b> · or <b>10%</b></div><div class="src">our sums (odds.py) · trades independent</div>');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark_(LS.lines[0])}</span>\n<span>${mark_(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
  for (const e of [srcEl, exEl, coinEl]) for (const q of ['.f', '.t']) { const f = e.querySelector(q); if (f.scrollWidth > 860) f.style.fontSize = ((q === '.f' ? 31 : 23) * 860 / f.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Football: 34 seasons bottom at Christmas, 4 stayed up; Man Utd 11 pts (Opta, Sports Mole, PA).\nTraders: Chague, De-Losso & Giovannetti 2019, Brazil, 300+ days: 97% lost. Not financial advice.';

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  put(subChip, W / 2, 472, win(t, -1, T.turn - 0.1, 0.01, 0.25), 1);
  putW(youTag, proj(YX, YY + 2.45, YZ), Math.max(win(t, -1, T.beat2 + 0.3, 0.01, 0.2), win(t, T.trading + 0.2, T.why + 0.1, 0.2, 0.2), win(t, T.lose7 + 0.2, T.rehook + 0.3, 0.2, 0.2), win(t, T.green8 + 0.2, T.b9 + 0.1, 0.2, 0.2), win(t, T.b12 + 0.7, DUR + 1, 0.3, 0.1)), 1);
  put(yearChip, W / 2, 472, Math.max(win(t, T.trading, T.why + 0.1, 0.15, 0.2), win(t, T.lose7, T.rehook, 0.15, 0.2)), pop(t, T.trading));
  putW(bannerTag, proj(BNX, BNY0 + BNH + 0.9, BNZ), win(t, T.half4 + 0.3, T.b5 + 0.3, 0.15, 0.2), pop(t, T.half4 + 0.3));
  putW(teamTag, proj(0, 3.0, LINEZ), win(t, T.same6 + 0.4, T.b7 + 0.05, 0.15, 0.2), pop(t, T.same6 + 0.4));
  put(rehookChip, W / 2, 412, win(t, T.green8, T.b9 + 0.1, 0.18, 0.2), pop(t, T.green8));
  putW(blockTag, proj(BX0 + 4.5 * BXS, tierY(BK0 + 9) + 3.2, tierZ(BK0 + 9)), win(t, T.brazil + 0.3, T.b11 - 0.3, 0.2, 0.2), pop(t, T.brazil + 0.3));
  { const oo = win(t, T.n22, T.b6 - 0.15, 0.22, 0.25); srcSrc.style.opacity = seg(t, T.n22 + 0.3, T.n22 + 0.6).toFixed(2); put(srcEl, W / 2, 1340, oo, pop(t, T.n22)); }
  { const oo = win(t, T.edge9 - 0.2, T.b10 + 0.15, 0.22, 0.25); put(coinEl, W / 2, 1340, oo, pop(t, T.edge9 - 0.2)); }
  { const oo = win(t, T.n97, T.b12 - 0.1, 0.22, 0.25); exF.style.opacity = seg(t, T.n97 + 0.1, T.n97 + 0.4).toFixed(2); exSrc.style.opacity = seg(t, T.n97 + 0.4, T.n97 + 0.7).toFixed(2); put(exEl, W / 2, 1340, oo, pop(t, T.n97)); }
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 940, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), glow = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  setCamera(t);
  updateCrowd(t); drawScreen(t); updateSnow(t);
  // the banner rises and falls; the frame round the block
  const bu = banUp(t); banner.visible = bu > 0.01; banner.scale.set(1, Math.max(0.01, bu), 1); banner.position.y = BNY0 + 0.6 * (1 - bu) + 0.05 * Math.sin(t * 3) * bu; banPoles.visible = bu > 0.01; banPoles.position.y = banner.position.y - 0.3;
  banner.rotation.y = 0.04 * Math.sin(t * 1.7) * bu;
  frameM.opacity = 0.95 * frameOn(t); FRM.visible = frameM.opacity > 0.01;
  { const gp = seg(t, T.n97 + 0.3, T.n97 + 0.7) * (1 - blockBack(t)); blockGlows.forEach((gl, k) => { gl.material.opacity = 0.85 * gp * (0.7 + 0.3 * Math.sin(t * 9 + k * 2)); const sp = SEATS[BLK[GREEN3[k]]]; gl.position.set(sp.x, sp.y + 1.45, sp.z + 0.45); }); }
  // the tree's star and lights twinkle; the lights brighten at dusk
  STAR.rotation.y = t * 0.8; starGlow.material.opacity = 0.55 + 0.25 * Math.sin(t * 3.1) + 0.3 * glow;
  LIGHT_MATS.forEach((m, k) => { const tw = 0.72 + 0.28 * Math.sin(t * 2.6 + k * 1.7); m.color.setHex(LIGHT_COLS[k]).multiplyScalar(tw * (1 + 0.4 * glow)); });
  // you: arms up on the banner and on the green week; your ring pulses
  const cheer = cheerAt(t);
  youArms.visible = cheer > 0.4; youG.position.y = YY + 0.08 * Math.max(0, cheer - 0.3) * Math.abs(Math.sin(t * 6));
  YOU_MAT.emissiveIntensity = 0.12 + 0.5 * glow; youLight.intensity = 10 * glow;
  youRing.scale.setScalar(1.1 + 0.07 * Math.sin(t * 5));
  // the players: they warm up and pass; the home side lines up for "the same team"; at the bottom-at-Christmas flash the away side jumps
  const b = ballAt(t); BALL.position.set(b[0], 0.24 + 0.05 * Math.abs(Math.sin(t * 5)), b[1]); BALL.rotation.set(t * 3, t * 2, 0);
  const gw = sinkWin(t), lu = lineUp(t);
  for (const g of PLAYERS) { const p0 = playerAt(g, t), p1 = playerAt(g, t + 0.1), vx = p1[0] - p0[0], vz = p1[1] - p0[1], v = Math.hypot(vx, vz) * 10;
    const home = g.userData.home, cel = home ? 0 : gw, jump = cel * 0.35 * Math.abs(Math.sin(t * 8 + g.userData.ph)), lined = home ? lu : 0;
    g.position.set(p0[0], jump, p0[1]);
    if (lined > 0.6) g.rotation.y = -Math.PI / 2; else if (v > 0.05) g.rotation.y = Math.atan2(-vz, vx);
    g.userData.pose(t * (4 + v * 1.4) + g.userData.ph, Math.min(0.8, 0.2 + v * 0.12) * (1 - cel) * (lined > 0.9 ? 0.1 : 1), Math.min(0.15, v * 0.02) * (1 - cel));
    if (cel > 0.3) g.userData.arms.forEach(a => { a.rotation.z = 2.7 + 0.2 * Math.sin(t * 8 + g.userData.ph); }); }
  for (const f of FLOOD) f.material.opacity = 0.75 * glow;
  scrM.color.setScalar(1 - 0.15 * glow);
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
  const boxes = [];
  boxes.push([-SCRW / 2 - 0.5, SCRW / 2 + 0.5, SCRZ - 1, SCRZ + 0.6, SCRY - SCRH / 2 - 0.5, SCRY + SCRH / 2 + 0.5, 'screen']);
  for (const x of [-6.5, 6.5]) boxes.push([x - 2.7, x + 2.7, 0.5, 2.2, 0, 2.0, 'dugout']);
  boxes.push([-66, 66, -0.6, 3.4, 0, 1.0, 'boards']);
  boxes.push([TRX - 1.7, TRX + 1.7, TRZ - 1.7, TRZ + 1.7, 0, 5.3, 'tree']);
  boxes.push([BNX - BNW / 2 - 0.3, BNX + BNW / 2 + 0.3, BNZ - 0.3, BNZ + 0.3, BNY0, BNY0 + BNH + 0.7, 'banner']);
  for (let k = 0; k < 6; k++) boxes.push([-3.75 + 1.5 * k - 0.6, -3.75 + 1.5 * k + 0.6, LINEZ - 0.6, LINEZ + 0.6, 0, 2.0, 'player line']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    if (c.z < TIER0 + 0.8 && Math.abs(c.x) < 65) { const k = Math.floor((TIER0 + 0.5 - c.z) / TD); if (c.y < tierY(Math.max(0, Math.min(NTIER - 1, k))) + 0.7) hit = 'stand'; }
    if (!hit) for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (c.x > x0 - 0.5 && c.x < x1 + 0.5 && c.z > z0 - 0.5 && c.z < z1 + 0.5 && c.y > y0 - 0.5 && c.y < y1 + 0.5) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
window.CUES = { T, DUR, open: OPEN, arm: 'N', tiles: Array.from({ length: 34 }, (_, i) => r3(tileT(i))), survived: [...SURVIVED],
  fill: Array.from({ length: 16 }, (_, i) => r3(T.half4 - 0.1 + 0.9 * (i + 0.5) / 16)), flips: Array.from({ length: 100 }, (_, r) => r3(flipT(r))), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '900 96px Figtree', '900 118px Figtree', '900 120px Figtree', '900 46px Figtree', '900 50px Figtree', '900 66px Figtree', '900 64px Figtree', '900 48px Figtree', '900 44px Figtree', '900 40px Figtree', '800 30px JBM', '800 32px JBM', '900 40px JBM', '900 44px JBM', '900 50px JBM', '900 64px JBM', '900 150px JBM', '700 22px Inter', '800 40px Inter', '800 38px Inter', '800 36px Inter', '900 36px Inter', '900 34px Inter', '800 30px Inter', '800 28px Inter', '800 26px Inter', '800 24px Inter', '800 19px Inter', '700 30px Inter', '700 40px Inter', '600 26px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 31px Figtree'].map(f => document.fonts.load(f)))).then(() => {
  { const g = BAN.g; g.fillStyle = '#C8302C'; g.fillRect(0, 0, 1024, 356); g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 1024, 22); g.fillRect(0, 334, 1024, 22); g.fillStyle = '#F2D24A'; g.fillRect(0, 22, 1024, 8); g.fillRect(0, 326, 1024, 8);
    ctext(g, 'HALF A SEASON', 512, 128, '900 118px Figtree', '#FFFFFF'); ctext(g, 'TO GO!', 512, 248, '900 118px Figtree', '#FFE27A'); BAN.tx.needsUpdate = true; }
  fitHook(); renderAt(0); window.__ready = true; });
