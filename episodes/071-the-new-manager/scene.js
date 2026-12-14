// The New Manager (episode 71, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a football stadium on a sunny afternoon, a match under way. You stand in the front row (amber, a ring at your
// feet); the manager (grey coat) paces the touchline; the big screen over the stand shows five results, four of them losses. At 1.5 s a red
// SACKED stamp lands on the screen and he walks off to the tunnel; a new manager (navy) takes his place and the results turn green. At the turn
// the screen becomes YOUR STRATEGY, week by week. "Here's why": a points-a-game line dips, the SACKED pin lands at the bottom, the line climbs
// (+0.28 a game), and a second line (kept, a slump as bad) climbs the same (+0.26). Your strategy: its worst week (3 wins in 10), DROPPED, the
// next week 6: the swap feels like the fix. A year of 52 weeks: three of them that bad, and the week after each averages 6. Golden light: the old
// manager walks back beside the new one; the sun sets on you in the stand.
import * as THREE from 'three';
import { SKIN, rng, GB, person, runner, footballGeo, armsUp, crowdGeos } from './kit.js';

// ───────────────────────── basics
const W = 1080, H = 1920, QP = new URLSearchParams(location.search);
const TIM = window.TIMING;
const S = i => TIM.sentences[i - 1].s, E = i => TIM.sentences[i - 1].e;
const strip = s => s.replace(/[.,?!:]/g, '').toLowerCase();
function wt(si, text, nth = 0) { const ws = TIM.words.filter(w => w.si === si && strip(w.t) === strip(text)); if (!ws[nth]) throw new Error('no word ' + si + ' ' + text); return ws[nth].s; }
const DUR = TIM.duration + 1.25; window.DUR = DUR;
const c01 = x => x < 0 ? 0 : x > 1 ? 1 : x, lerp = (a, b, u) => a + (b - a) * u;
const sm = (a, b, x) => { const u = c01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eo = x => 1 - Math.pow(1 - x, 3);
const back = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const seg = (t, a, b) => c01((t - a) / (b - a));
const win = (t, a, b, fi = .25, fo = .25) => Math.min(seg(t, a, a + fi), 1 - seg(t, b, b + fo));
const R = rng(20261371);
const OPEN = Object.assign({ words: 'wrong', text: 'captions', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                            // the SACKED stamp lands on the big screen; he walks off
  sacks: wt(1, 'sacks') - 0.08, manager1: wt(1, 'manager', 0) - 0.08, results: wt(1, 'results') - 0.08, pick: wt(1, 'pick') - 0.08, up1: wt(1, 'up') - 0.05,
  wasnt: wt(1, "wasn't") - 0.08, new1: wt(1, 'new') - 0.08, manager2: wt(1, 'manager', 1) - 0.08,
  turn: S(2) - 0.05, same: wt(2, 'same') - 0.1, trade: wt(2, 'trade') - 0.12,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, sack4: wt(4, 'sack') - 0.08, bottom: wt(4, 'bottom') - 0.1, bad4: wt(4, 'bad') - 0.08, run4: wt(4, 'run') - 0.08,
  b5: S(5) - 0.05, sack5: wt(5, 'Sack') - 0.08, quarter: wt(5, 'quarter') - 0.1, point: wt(5, 'point') - 0.08, game5: wt(5, 'game') - 0.08,
  b6: S(6) - 0.05, keep: wt(6, 'Keep') - 0.08, run6: wt(6, 'run') - 0.08, bad6: wt(6, 'bad') - 0.08, same6: wt(6, 'same') - 0.1,
  b7: S(7) - 0.05, drop: wt(7, 'drop') - 0.1, strategy7: wt(7, 'strategy') - 0.08, worst7: wt(7, 'worst') - 0.1, week7: wt(7, 'week') - 0.08,
  rehook: S(8) - 0.05, next8: wt(8, 'next') - 0.08, better: wt(8, 'better') - 0.1, swap: wt(8, 'swap') - 0.1, feels: wt(8, 'feels') - 0.08, fix: wt(8, 'fix') - 0.1,
  b9: S(9) - 0.05, isnt: wt(9, "isn't") - 0.08, even: wt(9, 'Even') - 0.08, six9: wt(9, 'six') - 0.1, ten9: wt(9, 'ten') - 0.08, weeks9: wt(9, 'weeks') - 0.08, three: wt(9, 'three') - 0.1,
  b10: S(10) - 0.05, after10: wt(10, 'after') - 0.08, averages: wt(10, 'averages') - 0.08, six10: wt(10, 'six') - 0.1, nothing: wt(10, 'nothing') - 0.1, changed: wt(10, 'changed') - 0.08,
  b11: S(11) - 0.05, sacked11: wt(11, 'Sacked') - 0.08, kept: wt(11, 'kept') - 0.1, bounces: wt(11, 'bounces') - 0.08, back11: wt(11, 'back') - 0.08, so11: wt(11, 'So') - 0.08, old: wt(11, 'old') - 0.1, strategy11: wt(11, 'strategy') - 0.08,
  b12: S(12) - 0.05, maybe1: wt(12, 'Maybe', 0) - 0.1, broken: wt(12, 'broken') - 0.1, maybe2: wt(12, 'Maybe', 1) - 0.1, dropped: wt(12, 'dropped') - 0.1, worst12: wt(12, 'worst') - 0.1, week12: wt(12, 'week') - 0.08,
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
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF4ECD2, 0xE9E6D8, 0xFFF1D6, 3.4, 0xCFE8FF, 0xD2AE7C, 1.75, 0, 28, 50, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.0, 0xE8D2B0, 0xC08A55, 1.55, 0.15, 48, 22, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9A58, 2.4, 0xA98AC0, 0x8A5A44, 1.35, 0.6, 62, 9, 0xFFB060, 56),
};
// one afternoon: bright through the match and the numbers, golden when the old manager walks back, sunset on the last line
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
// the near touchline at z = 5, the pitch towards +z; the stand rises from z = -0.5 towards -z; the dugouts and the tunnel in front of it
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x5E9E48 })); floor.receiveShadow = true; scene.add(floor);
const world = new GB();
const ZT = 5.0, ZF = 62, XH = 48, LINEC = 0xF4F2EA;
for (let k = -10; k < 10; k++) world.box(4.8, 0.012, ZF - ZT + 8, k % 2 ? 0x69AC51 : 0x5A9C45, k * 4.8 + 2.4, 0.006, (ZT + ZF) / 2);   // mowing stripes
const ln = (w, d, x, z) => world.box(w, 0.03, d, LINEC, x, 0.03, z);
ln(2 * XH, 0.14, 0, ZT); ln(2 * XH, 0.14, 0, ZF); ln(0.14, ZF - ZT, 0, (ZT + ZF) / 2); ln(0.14, ZF - ZT, -XH, (ZT + ZF) / 2); ln(0.14, ZF - ZT, XH, (ZT + ZF) / 2);
{ const zc = (ZT + ZF) / 2; world.add(new THREE.RingGeometry(9.1, 9.25, 48).rotateX(-Math.PI / 2), LINEC, new THREE.Matrix4().makeTranslation(0, 0.031, zc)); world.cyl(0.22, 0.22, 0.012, 10, LINEC, 0, 0.032, zc); }
for (const s of [-1, 1]) { ln(0.14, 40, s * (XH - 16.5), (ZT + ZF) / 2); ln(16.5, 0.14, s * (XH - 8.25), (ZT + ZF) / 2 - 20); ln(16.5, 0.14, s * (XH - 8.25), (ZT + ZF) / 2 + 20); }
// the margin between the touchline and the stand, the technical area (dashed), advertising boards away from the dugouts
for (let x = -9.6; x < -3.4; x += 0.8) ln(0.45, 0.1, x + 0.2, 4.1); for (let z = 1.9; z < 4.1; z += 0.8) { ln(0.1, 0.45, -9.6, z + 0.2); ln(0.1, 0.45, -3.4, z + 0.2); }
{ const bc = [0x2F6FB8, 0xF2F0EA, 0xC8423A, 0xF2F0EA, 0x2FA39A, 0xF2F0EA]; for (let i = -14; i < 14; i++) { const x = i * 4.4 + 2.2; if (Math.abs(x) < 12) continue; world.box(4.3, 0.9, 0.16, bc[(i + 28) % 6], x, 0.45, 3.2); } }
// the stand: 22 tiers rising away from the pitch; the big screen stands on tier 9 in the middle; a tunnel opening at x = -13
const TIER0 = -1.0, NTIER = 22, TD = 1.0, TH = 0.55, TY0 = 1.3;
const tierY = k => TY0 + TH * k, tierZ = k => TIER0 - TD * k;
for (let k = 0; k < NTIER; k++) world.box(130, tierY(k), TD, k % 2 ? 0xB8B2A4 : 0xC4BEB0, 0, tierY(k) / 2, tierZ(k));
world.box(130, TY0 + 0.3, 0.3, 0xD6D0C2, 0, (TY0 + 0.3) / 2, TIER0 + 0.6);                                      // the front wall
for (const x of [-24, 24]) for (let k = 0; k < NTIER; k++) world.box(1.1, tierY(k) + 0.04, TD, 0x9E988A, x, (tierY(k) + 0.04) / 2, tierZ(k));   // two aisles
world.box(3.2, 2.5, 0.5, 0x2A2C34, -13, 1.25, TIER0 + 0.8); world.box(3.8, 0.35, 0.7, 0xC8423A, -13, 2.6, TIER0 + 0.85);                        // the tunnel
const ROOFY = 19.5;
world.box(132, 0.5, 13, 0xE9E6DE, 0, ROOFY, tierZ(NTIER - 1) + 4.5);
world.box(132, 0.9, 0.5, 0xD3CFC4, 0, ROOFY - 0.6, tierZ(NTIER - 1) + 10.8);
for (let x = -60; x <= 60; x += 20) world.box(0.6, ROOFY, 0.6, 0xBDB8AC, x, ROOFY / 2, tierZ(NTIER - 1) - 0.6);
// the dugouts: a bench under a clear roof, each side of the halfway line
for (const x of [-6.5, 6.5]) { world.box(5.2, 0.12, 1.4, 0x3A3F48, x, 0.06, 1.3); world.box(5.0, 0.5, 0.6, 0x2F6FB8, x, 0.55, 0.9); world.box(5.0, 0.7, 0.12, 0x2F6FB8, x, 1.0, 0.62); for (const s of [-1, 1]) world.box(0.1, 1.9, 1.4, 0xC9CED6, x + s * 2.55, 0.95, 1.3); world.box(5.3, 0.08, 1.6, 0xBFD8E6, x, 1.92, 1.35); }
scene.add(world.mesh());
// a roof over the dugouts drawn see-through
{ const m = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.05, 1.5), new THREE.MeshLambertMaterial({ color: 0xBFE3F2, transparent: true, opacity: 0.35, depthWrite: false })); for (const x of [-6.5, 6.5]) { const c = m.clone(); c.position.set(x, 1.95, 1.35); scene.add(c); } }
// floodlight towers behind the stand, at both ends
const FLOOD = [];
{ const tw = new GB(); for (const x of [-56, 56]) { tw.box(1.0, 32, 1.0, 0xA8ADB6, x, 16, -27); tw.box(7, 3.4, 0.8, 0x6E747E, x, 33, -26.6); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) tw.box(1.3, 1.2, 0.2, 0xFFF6D8, x - 2.4 + i * 1.6, 32.2 + j * 1.6, -26.1); FLOOD.push(glowSprite(26, 0xFFF0C8)); FLOOD[FLOOD.length - 1].position.set(x, 33, -25); } scene.add(tw.mesh()); }
// the far side: a low stand along z = ZF + 6 (only its top shows behind the players in wide shots)
{ const b = new GB(); for (let k = 0; k < 10; k++) b.box(130, 1 + 0.55 * k, 1, k % 2 ? 0xB8B2A4 : 0xC4BEB0, 0, (1 + 0.55 * k) / 2, ZF + 6 + k); scene.add(b.mesh()); }

// the big screen (a canvas) on tier 9
const SCRT = 9, SCRW = 10, SCRH = 6.25, SCRY = tierY(SCRT) + 0.4 + SCRH / 2, SCRZ = tierZ(SCRT) + 0.2;
{ const fr = new GB(); fr.box(SCRW + 0.7, SCRH + 0.7, 0.6, 0x23262E, 0, SCRY, SCRZ - 0.35); fr.box(0.7, SCRY - SCRH / 2, 0.7, 0x4A4E58, -SCRW / 3, (SCRY - SCRH / 2) / 2, SCRZ - 0.5); fr.box(0.7, SCRY - SCRH / 2, 0.7, 0x4A4E58, SCRW / 3, (SCRY - SCRH / 2) / 2, SCRZ - 0.5); scene.add(fr.mesh()); }
const SCR = canvasTex(1024, 640);
const scrM = new THREE.MeshBasicMaterial({ map: SCR.tx, toneMapped: false, fog: false });
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCRW, SCRH), scrM); screen.position.set(0, SCRY, SCRZ + 0.02); scene.add(screen);
const scrPt = (cx, cy) => [(cx / 1024 - 0.5) * SCRW, SCRY + (0.5 - cy / 640) * SCRH, SCRZ + 0.05];

// ───────────────────────── you, in the front row
const YX = -3.6, YT = 1, YY = tierY(YT), YZ = tierZ(YT) + 0.1;
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const youG = new THREE.Group(); scene.add(youG);
{ const p = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5, s: 1.0 }); p.material = YOU_MAT; youG.add(p); }
const youArms = armsUp(0xF7A600, SKIN[3], [0xF7A600, 0xFFFDF5]); youArms.material = YOU_MAT; youG.add(youArms);
youG.position.set(YX, YY, YZ); youG.rotation.y = -Math.PI / 2;
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.78, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); youRing.position.set(YX, YY + 0.03, YZ); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 12, 1.3); youLight.position.set(YX, YY + 3, YZ + 2); scene.add(youLight);

// the crowd: one figure a seat, every tier; a wave runs along the stand; they cheer when the results turn
const CG = crowdGeos();
const SEATS = [];
{ const cr = rng(7101); for (let k = 0; k < NTIER; k++) for (let x = -62; x <= 62; x += 0.92) {
    if (Math.abs(Math.abs(x) - 24) < 0.8) continue;
    if (k >= SCRT - 1 && Math.abs(x) < SCRW / 2 + 0.8) continue;
    if (k <= 2 && Math.abs(x - YX) < 0.95) continue;
    if (k <= 4 && Math.abs(x + 13) < 2.2) continue;
    if (cr() < 0.08) continue;
    SEATS.push({ x: x + (cr() - 0.5) * 0.18, y: tierY(k), z: tierZ(k) + 0.1, ph: cr() * 6.28, top: [0xC8302C, 0xC8302C, 0xF6EFE2, 0xC8302C, 0xE8E2D0, 0x2F6FB8, 0xC8302C, 0x23262E, 0xF2D24A, 0xC8302C, 0x4C9A62][Math.floor(cr() * 11)], skin: SKIN[Math.floor(cr() * SKIN.length)], hair: [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6][Math.floor(cr() * 5)], s: 0.86 + cr() * 0.12 }); } }
const NC = SEATS.length;
const crowdB = new THREE.InstancedMesh(CG.body, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
const crowdH = new THREE.InstancedMesh(CG.head, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
const crowdR = new THREE.InstancedMesh(CG.hair, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
{ const c = new THREE.Color(); SEATS.forEach((p, i) => { crowdB.setColorAt(i, c.set(p.top)); crowdH.setColorAt(i, c.set(p.skin)); crowdR.setColorAt(i, c.set(p.hair)); }); }
for (const m of [crowdB, crowdH, crowdR]) { m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false; scene.add(m); }
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _p4 = new THREE.Vector3(), _s4 = new THREE.Vector3();
const waveX = t => -62 + 16 * ((t + 2.4) % 12);                                        // the front of the wave
const cheerAt = t => Math.max(win(t, T.pick, T.turn + 0.2, 0.2, 0.6), win(t, T.better, T.isnt + 0.2, 0.2, 0.5) * 0.8, win(t, T.bounces, T.b12 + 0.3, 0.3, 0.6) * 0.7);
function updateCrowd(t) {
  const xw = waveX(t), cheer = cheerAt(t), boo = win(t, T.beat2 - 0.05, T.results + 0.1, 0.1, 0.4);
  for (let i = 0; i < NC; i++) {
    const p = SEATS[i], dw = p.x - xw, up = Math.exp(-dw * dw / 5) * 0.4 * (1 - cheer) + Math.max(0, Math.sin(t * 7 + p.ph)) * (0.05 + 0.22 * cheer) - 0.06 * boo;
    _p4.set(p.x, p.y + up, p.z); _s4.set(p.s, p.s * (1 + Math.max(0, up) * 0.5), p.s); _m4.compose(_p4, _q4, _s4); crowdB.setMatrixAt(i, _m4);
    _p4.set(p.x, p.y + up + 1.43 * p.s * (1 + Math.max(0, up) * 0.5), p.z); _s4.set(p.s, p.s, p.s); _m4.compose(_p4, _q4, _s4); crowdH.setMatrixAt(i, _m4); crowdR.setMatrixAt(i, _m4);
  }
  crowdB.instanceMatrix.needsUpdate = true; crowdH.instanceMatrix.needsUpdate = true; crowdR.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── the managers: the old one (grey coat) paces, is sacked at 1.5 s, walks to the tunnel; walks back in golden light
const TOPS = [0x3B6FB8, 0xB8383B, 0x2FA39A, 0x7A4FA0, 0x4C9A62];
function figure(o = {}) {                 // a person with one forearm that can point or swing
  const g = new THREE.Group(), top = o.robe;
  const p = person({ robe: top, skin: o.skin, short: o.short, shirt: o.shirt, tie: o.tie, s: o.s ?? 1.0 }); g.add(p);
  const arm = new THREE.Group(); { const b = new GB(); b.cyl(0.07, 0.08, 0.5, 6, top, 0, -0.25, 0); b.ball(0.085, 0, o.skin, 0, -0.5, 0); arm.add(b.mesh()); }
  arm.position.set(0.12, 1.18, 0.27); arm.rotation.z = 0.2; g.add(arm);
  g.userData = { arm, body: p }; scene.add(g); return g;
}
const OLD = figure({ robe: 0x4A4E58, skin: SKIN[2], short: 0x9A9FA6, shirt: 0xF2F0EA, tie: 0x23262E });
const NEW = figure({ robe: 0x23315E, skin: SKIN[1], short: 0x1C1C22, shirt: 0xC8302C });
const TA = [-6.6, 3.5];                                                                  // where a manager stands: the technical area
const TUN = [-13, TIER0 + 1.4];
// the old manager: paces the touchline, turns on the stamp, walks to the tunnel; in golden light he walks back and stands beside the new one
function oldAt(t) {                                                                       // [x, z, ry, walking, visible]
  const pace = TA[0] + 1.1 * Math.sin(t * 1.3), a = T.beat2 + 0.25, b = a + 3.2;
  if (t < a) return [pace, TA[1], -Math.PI / 2 + 0.9 * Math.cos(t * 1.3) * 0.6, 0.6, 1];
  if (t < b) { const u = eio(seg(t, a, b)), x0 = TA[0] + 1.1 * Math.sin(a * 1.3); return [lerp(x0, TUN[0], u), lerp(TA[1], TUN[1], u), Math.atan2(-(TUN[1] - TA[1]), TUN[0] - x0), 1, u < 0.97 ? 1 : 0]; }
  const c = T.bounces - 0.6, d = c + 2.6;
  if (t < c) return [TUN[0], TUN[1], 0, 0, 0];
  const u = eio(seg(t, c, d)), x1 = TA[0] - 1.6, z1 = TA[1];
  return [lerp(TUN[0], x1, u), lerp(TUN[1], z1, u), u < 1 ? Math.atan2(-(z1 - TUN[1]), x1 - TUN[0]) : -Math.PI / 2, u > 0 && u < 1 ? 1 : 0, 1];
}
// the new manager: walks out of the tunnel while the old one leaves, takes the touchline, points at the pitch
function newAt(t) {
  const a = T.results - 0.6, b = a + 2.6;
  if (t < a) return [TUN[0], TUN[1], 0, 0, 0];
  const u = eio(seg(t, a, b)), x1 = TA[0] + 0.6;
  if (t < b) return [lerp(TUN[0] + 0.4, x1, u), lerp(TUN[1], TA[1], u), Math.atan2(-(TA[1] - TUN[1]), x1 - TUN[0]), 1, 1];
  return [x1 + 0.7 * Math.sin((t - b) * 0.9), TA[1], -Math.PI / 2 + 0.5 * Math.sin((t - b) * 0.9), 0.4, 1];
}

// ───────────────────────── the players and the ball (the match goes on all video: something always moves)
const BALL = new THREE.Mesh(footballGeo(0.24), new THREE.MeshLambertMaterial({ vertexColors: true })); BALL.castShadow = true; scene.add(BALL);
const ballAt = t => [-4 + 13 * Math.sin(0.23 * t + 0.6) + 4 * Math.sin(0.61 * t + 2), 16 + 6 * Math.sin(0.29 * t + 1.1) + 2.2 * Math.sin(0.83 * t)];
const PLAYERS = [];
{ const pr = rng(7102);
  for (let k = 0; k < 12; k++) {
    const home = k < 6, g = runner({ shirt: home ? 0xC8302C : 0xF4F1EA, shorts: home ? 0xF4F1EA : 0x23315E, skin: SKIN[Math.floor(pr() * SKIN.length)], hair: [0x2A1E16, 0x1C1C22, 0x4A3222, 0x6B4A2E][Math.floor(pr() * 4)], sleeve: home ? 0xC8302C : 0xF4F1EA });
    g.userData.off = [(pr() - 0.5) * 22, (pr() - 0.5) * 12]; g.userData.ph = pr() * 6.28; g.userData.sp = 0.35 + pr() * 0.4; scene.add(g); PLAYERS.push(g);
  } }
function playerAt(g, t) {
  const o = g.userData.off, ph = g.userData.ph, sp = g.userData.sp, b = ballAt(t - 0.4);
  return [b[0] + o[0] * 0.8 + 2.5 * Math.sin(t * sp + ph), Math.max(ZT + 1.5, b[1] + o[1] * 0.8 + 2 * Math.cos(t * sp * 1.3 + ph))];
}

// ───────────────────────── the big screen's pictures
// a year of weeks for a strategy that wins 6 trades in 10 (an example): 52 weeks of 10 trades, three of them with 3 wins or fewer (odds.py: 2.85 a year);
// the week after each of those has 6, 7 and 5 wins (6 on average, odds.py)
const YEAR = []; { const yr = rng(7103); for (let k = 0; k < 52; k++) { let w; do { w = 0; for (let i = 0; i < 10; i++) w += yr() < 0.6 ? 1 : 0; } while (w <= 3); YEAR.push(w); }
  [[8, 3, 6], [27, 2, 7], [42, 3, 5]].forEach(([k, a, b]) => { YEAR[k] = a; YEAR[k + 1] = b; }); }
const BADW = [8, 27, 42];
// the strategy's recent weeks (wins of 10): three ordinary ones, the worst one, then the next one
const RECENT = [6, 5, 7, 3, 6];
// a points-a-game line around a sacking: an illustration of the shape (the study's numbers are on the labels)
const PPG = u => 1.35 - 0.62 * Math.exp(-Math.pow((u - 0.5) / 0.16, 2)) + 0.05 * Math.sin(u * 23) + 0.03 * Math.sin(u * 41 + 1);
const PPG2 = u => 1.33 - 0.6 * Math.exp(-Math.pow((u - 0.52) / 0.17, 2)) + 0.05 * Math.sin(u * 19 + 2) + 0.03 * Math.sin(u * 37);
const RES0 = ['L', 'L', 'D', 'L', 'L'], RES1 = ['W', 'W', 'D', 'W', 'W'];
function drawScreen(t) {
  const g = SCR.g, w = 1024, h = 640;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h);
  const modeStrat = t >= T.same - 0.15 && t < T.why + 0.35, modeLine = t >= T.why + 0.35 && t < T.drop - 0.15, modeWeeks = t >= T.drop - 0.15 && t < T.isnt - 0.05,
    modeYear = t >= T.isnt - 0.05 && t < T.sacked11 - 0.25, modeBoth = t >= T.sacked11 - 0.25;
  if (!modeStrat && !modeLine && !modeWeeks && !modeYear && !modeBoth) {               // the club: the manager's card and the last five results
    ctext(g, 'HOME · LAST FIVE', 40, 62, '800 40px Inter', '#FFD27A', 'left');
    rr(g, 40, 108, 300, 380, 26); g.fillStyle = '#1A2240'; g.fill();
    g.fillStyle = '#6E7686'; g.beginPath(); g.arc(190, 230, 70, 0, 7); g.fill(); g.beginPath(); g.moveTo(80, 440); g.quadraticCurveTo(190, 280, 300, 440); g.fill();
    ctext(g, 'MANAGER', 190, 466, '800 36px Inter', '#FFFFFF');
    const flip = c01((t - T.pick) / (T.wasnt - T.pick + 0.2));
    for (let i = 0; i < 5; i++) {
      const nw = flip * 5 > i + 0.01, r = nw ? RES1[i] : RES0[i], x = 384 + i * 124, y = 150;
      const pu = nw ? back(c01((flip * 5 - i) * 2.2)) : 1;
      g.save(); g.translate(x + 52, y + 80); g.scale(pu, pu);
      rr(g, -52, -80, 104, 160, 20); g.fillStyle = r === 'W' ? '#2FD27F' : r === 'D' ? '#8A93A6' : '#FF5A4E'; g.fill();
      ctext(g, r, 0, 4, '900 96px Figtree', '#0B1024'); g.restore();
    }
    ctext(g, flip > 0 ? 'AFTER THE CHANGE' : 'POINTS: 1 OF 15', 384, 380, '800 34px Inter', flip > 0 ? '#7DF0B4' : '#FF8A80', 'left');
    const st = t >= T.beat2 ? back(c01((t - T.beat2) / 0.28)) : 0;
    if (st > 0) { g.save(); g.translate(190, 300); g.rotate(-0.22); g.scale(2.2 - 1.2 * st, 2.2 - 1.2 * st); g.globalAlpha = c01(st * 1.4);
      rr(g, -150, -46, 300, 92, 14); g.lineWidth = 9; g.strokeStyle = '#FF3B30'; g.stroke(); ctext(g, 'SACKED', 0, 4, '900 66px Figtree', '#FF3B30'); g.restore(); }
  }
  if (modeStrat || modeWeeks) {                                                           // your strategy, week by week: ten trades a week
    ctext(g, 'YOUR STRATEGY · 10 TRADES A WEEK', 40, 62, '800 36px Inter', '#FFD27A', 'left');
    const rows = modeStrat ? [6, 5, 7, 6, 5] : RECENT, n = modeStrat ? rows.length : 3 + (t > T.strategy7 - 0.05 ? 1 : 0) + (t > T.next8 ? 1 : 0);
    for (let r = 0; r < n; r++) {
      const y = 120 + r * 100, wins = rows[r], bad = !modeStrat && r === 3, nxt = !modeStrat && r === 4, ap = modeStrat ? 1 : back(c01((t - (r === 3 ? T.strategy7 - 0.05 : r === 4 ? T.next8 : T.drop - 0.15 + r * 0.12)) / 0.3));
      g.globalAlpha = c01(ap);
      ctext(g, nxt ? 'NEXT' : 'WEEK ' + (r + 1), 40, y + 36, '800 30px Inter', bad ? '#FF8A80' : nxt ? '#7DF0B4' : 'rgba(255,255,255,0.7)', 'left');
      for (let i = 0; i < 10; i++) { const on = i < wins; rr(g, 190 + i * 62, y + 8, 52, 56, 12); g.fillStyle = on ? '#2FD27F' : '#FF5A4E'; g.globalAlpha = c01(ap) * (on ? 1 : 0.85); g.fill(); }
      g.globalAlpha = c01(ap); ctext(g, wins + '/10', 828, y + 38, '900 46px JBM', bad ? '#FF8A80' : nxt ? '#7DF0B4' : '#FFFFFF', 'left');
      if (bad) { g.strokeStyle = '#FF5A4E'; g.lineWidth = 6; rr(g, 176, y - 2, 820, 76, 16); g.stroke(); }
      g.globalAlpha = 1;
    }
    if (modeWeeks) {
      const st = t >= T.week7 ? back(c01((t - T.week7) / 0.28)) : 0;
      if (st > 0) { g.save(); g.translate(600, 455); g.rotate(-0.12); g.scale(2.2 - 1.2 * st, 2.2 - 1.2 * st); g.globalAlpha = c01(st * 1.4); rr(g, -170, -44, 340, 88, 14); g.lineWidth = 8; g.strokeStyle = '#FF3B30'; g.stroke(); ctext(g, 'DROPPED', 0, 4, '900 60px Figtree', '#FF3B30'); g.restore(); }
    }
  }
  if (modeLine || modeBoth) {                                                              // points a game: the dip, the sacking at the bottom, the climb; the kept line
    const x0 = 70, x1 = w - 60, y0 = 110, y1 = h - 70, Y = v => y0 + (1.6 - v) / (1.6 - 0.5) * (y1 - y0), X = u => x0 + u * (x1 - x0);
    ctext(g, 'POINTS A GAME', 40, 58, '800 38px Inter', '#FFD27A', 'left'); ctext(g, 'illustration', w - 40, 58, '600 28px Inter', 'rgba(255,255,255,0.55)', 'right');
    g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 3; for (const v of [0.6, 1.0, 1.4]) { g.beginPath(); g.moveTo(x0, Y(v)); g.lineTo(x1, Y(v)); g.stroke(); }
    const fullA = modeBoth ? 1 : c01((t - T.b4) / (T.bottom + 0.3 - T.b4)) * 0.5 + c01((t - T.sack5) / (T.game5 + 0.2 - T.sack5)) * 0.5;
    const fullB = modeBoth ? 1 : c01((t - T.keep) / (T.same6 + 0.3 - T.keep));
    const line = (f, upto, col, wid, dash) => { g.setLineDash(dash || []); g.strokeStyle = col; g.lineWidth = wid; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); const n = Math.max(2, Math.floor(upto * 120)); for (let i = 0; i <= n; i++) { const u = i / 120, x = X(u), y = Y(f(u)); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.setLineDash([]); };
    if (fullB > 0) { g.globalAlpha = modeBoth ? 1 : c01(fullB * 3); line(PPG2, fullB, 'rgba(255,255,255,0.9)', 8, [18, 12]); g.globalAlpha = 1; }
    g.shadowColor = 'rgba(247,166,0,0.8)'; g.shadowBlur = 16; line(PPG, fullA, '#F7A600', 11); g.shadowBlur = 0;
    // the pin at the bottom: SACKED
    const pin = t >= T.bottom ? back(c01((t - T.bottom) / 0.3)) : 0; if (pin > 0 || modeBoth) { const p = modeBoth ? 1 : pin, xb = X(0.5), yb = Y(PPG(0.5));
      g.fillStyle = '#FF3B30'; g.beginPath(); g.arc(xb, yb, 14 * p, 0, 7); g.fill(); g.strokeStyle = '#FF3B30'; g.lineWidth = 4; g.beginPath(); g.moveTo(xb, yb); g.lineTo(xb, yb + 60 * p); g.stroke();
      rr(g, xb - 92, yb + 58 * p, 184, 52, 12); g.fillStyle = '#FF3B30'; g.globalAlpha = c01(p); g.fill(); ctext(g, 'SACKED', xb, yb + 58 * p + 27, '900 34px Figtree', '#FFFFFF'); g.globalAlpha = 1; }
    if (t >= T.quarter || modeBoth) { const a = modeBoth ? 1 : back(c01((t - T.quarter) / 0.3)); g.globalAlpha = c01(a); rr(g, X(0.74) - 10, Y(1.42) - 96, 214, 70, 14); g.fillStyle = '#F7A600'; g.fill(); ctext(g, '+0.28', X(0.74) + 97, Y(1.42) - 60, '900 50px JBM', '#1C1300'); g.globalAlpha = 1; }
    if (t >= T.same6 - 0.1 || modeBoth) { const a = modeBoth ? 1 : back(c01((t - T.same6 + 0.1) / 0.3)); g.globalAlpha = c01(a); rr(g, X(0.74) - 10, Y(1.0) - 10, 214, 70, 14); g.fillStyle = '#FFFFFF'; g.fill(); ctext(g, '+0.26', X(0.74) + 97, Y(1.0) + 26, '900 50px JBM', '#0B1024'); g.globalAlpha = 1; }
    if (fullB > 0.2 || modeBoth) { ctext(g, 'kept', X(0.98), Y(PPG2(0.98)) + 44, '800 30px Inter', 'rgba(255,255,255,0.85)', 'right'); }
    if (fullA > 0.9 || modeBoth) { ctext(g, 'sacked', X(0.98), Y(PPG(0.98)) - 36, '800 30px Inter', '#FFC84A', 'right'); }
  }
  if (modeYear) {                                                                            // a year: 52 weeks (4 rows of 13), the wins of each
    ctext(g, 'A 6-IN-10 STRATEGY · ONE YEAR', 40, 58, '800 36px Inter', '#FFD27A', 'left');
    const fill = c01((t - T.even) / (T.weeks9 + 0.3 - T.even)), red = t >= T.three, aft = t >= T.six10 - 0.1;
    for (let k = 0; k < 52; k++) {
      const cx = 40 + (k % 13) * 74, cy = 108 + Math.floor(k / 13) * 124, on = k / 52 < fill, isBad = BADW.includes(k), isAft = BADW.includes(k - 1);
      if (!on) { rr(g, cx, cy, 64, 104, 12); g.fillStyle = 'rgba(255,255,255,0.06)'; g.fill(); continue; }
      const col = isBad && red ? '#FF5A4E' : isAft && aft ? '#2FD27F' : 'rgba(47,210,127,' + (0.25 + 0.06 * YEAR[k]).toFixed(2) + ')';
      rr(g, cx, cy, 64, 104, 12); g.fillStyle = col; g.fill();
      if ((isBad && red) || (isAft && aft)) { g.lineWidth = 5; g.strokeStyle = '#FFFFFF'; g.stroke(); }
      ctext(g, String(YEAR[k]), cx + 32, cy + 54, '900 40px JBM', (isBad && red) || (isAft && aft) ? '#0B1024' : '#FFFFFF');
    }
    if (aft) { const a = c01((t - T.six10 + 0.1) / 0.4); g.globalAlpha = a; ctext(g, 'the week after: 6, 7, 5 → 6 on average', w / 2, 610, '800 32px Inter', '#7DF0B4'); g.globalAlpha = 1; }
    else if (red) { const a = c01((t - T.three) / 0.4); g.globalAlpha = a; ctext(g, '3 weeks with 3 wins or fewer', w / 2, 610, '800 32px Inter', '#FF8A80'); g.globalAlpha = 1; }
  }
  SCR.tx.needsUpdate = true;
}

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame)
const youTg = (dy = 1.2) => [YX, YY + dy, YZ];
const mgrTg = (f, dy = 1.0) => t => { const p = f(t); return [p[0], dy, p[1]]; };
const SC = (dx = 0, d = 30.5, az = 0, dn = -2.15) => ({ tg: [dx, SCRY, SCRZ], d, az, el: 2, dn });       // the whole big screen, high in the frame
const CAM = [
  { t: 0, tg: [-2.4, 3.6, 4.0], d: 56, az: 6, el: 12, dn: 3 },                                       // frame 0: the stand, the screen, the manager, the players, you
  { t: 1.35, tg: [-2.6, 3.8, 3.0], d: 51, az: 5, el: 12, dn: 3, mv: 1 },
  { t: T.beat2 + 0.45, tg: [-2.2, 6.4, -2.5], d: 34, az: 3, el: 9, dn: 1, mv: 4 },                  // beat 2: the stamp, he turns and goes
  { t: T.results - 0.1, tg: [-3.0, 6.2, -2.5], d: 33, az: 2, el: 9, dn: 1 },
  { t: T.pick + 0.45, ...SC(0, 31.5, -3, -1.4), mv: 4 },                                         // results pick up: the green row, the crowd on its feet
  { t: T.wasnt - 0.1, ...SC(-0.4, 31, -4, -1.4) },
  { t: T.new1 + 0.45, tg: mgrTg(newAt, 1.3), d: 10.5, az: 14, el: 8, dn: 3, mv: 4 },                // "the new manager"
  { t: T.turn - 0.25, tg: mgrTg(newAt, 1.3), d: 10.0, az: 16, el: 8, dn: 3 },
  { t: T.same + 0.45, tg: [-1.2, 8.3, -3.5], d: 33, az: -6, el: 5, dn: 0, mv: 4 },                    // the turn: the screen becomes your strategy; you below it
  { t: T.why - 0.1, tg: [-1.3, 8.3, -3.5], d: 32, az: -7, el: 5, dn: 0 },
  { t: T.why + 0.7, tg: [0, 4.0, 10], d: 62, az: 20, el: 30, dn: 4, mv: 4 },                          // "here's why": the whole stadium from above the pitch
  { t: T.b4 + 0.1, tg: [0, 4.2, 9], d: 60, az: 18, el: 29, dn: 4 },
  { t: T.b4 + 0.95, ...SC(0, 31, -2), mv: 4 },                                                          // the line chart
  { t: T.sack5 - 0.1, ...SC(-0.2, 30.4, -1) },
  { t: T.quarter + 0.2, ...SC(0.3, 29.4, 1.5), mv: 3 },                                                  // +0.28
  { t: T.keep - 0.1, ...SC(0.3, 29.0, 1) },
  { t: T.keep + 0.5, tg: [0, SCRY - 2.2, SCRZ + 2], d: 36, az: -3, el: 6, dn: -0.5, mv: 3 },           // kept: a slump as bad, the same climb; the crowd under the screen
  { t: T.b7 - 0.1, tg: [0, SCRY - 2.3, SCRZ + 2], d: 35, az: -4, el: 6, dn: -0.5 },
  { t: T.drop + 0.35, tg: [-1.0, 8.3, -3.0], d: 33, az: 4, el: 6, dn: 0, mv: 4 },                    // your strategy: the worst week, DROPPED; the touchline below
  { t: T.week7 + 0.1, tg: [-1.2, 8.3, -3.0], d: 32, az: 5, el: 6, dn: 0 },
  { t: T.rehook + 0.6, tg: mgrTg(newAt, 1.5), d: 12.5, az: -12, el: 9, dn: 3, mv: 4 },                // the next week's better: the new one, cheered
  { t: T.feels - 0.4, tg: mgrTg(newAt, 1.5), d: 12.0, az: -14, el: 9, dn: 3 },
  { t: T.feels + 0.55, tg: [-1.0, 8.3, -3.5], d: 33, az: -2, el: 5, dn: 0, mv: 4 },                     // "feels like the fix": back to the screen
  { t: T.isnt + 0.1, tg: [-1.0, 8.3, -3.5], d: 32, az: -2, el: 5, dn: 0 },
  { t: T.even + 0.4, ...SC(0, 30.5, 0), mv: 4 },                                                         // one year: 52 weeks
  { t: T.three + 0.2, ...SC(0.2, 29.8, 1) },
  { t: T.b10 + 0.5, ...SC(-0.2, 29.2, -1), mv: 1 },                                                      // the week after: 6
  { t: T.b11 - 0.15, ...SC(-0.3, 28.8, -2) },
  { t: T.b11 + 0.9, tg: [-5.0, 2.8, 1.0], d: 30, az: 12, el: 11, dn: 3, mv: 4 },                       // golden light: the old manager walks back beside the new one
  { t: T.so11 - 0.1, tg: [-6.0, 2.4, 2.0], d: 24, az: 10, el: 10, dn: 3 },
  { t: T.old + 0.35, tg: mgrTg(oldAt, 1.4), d: 10.5, az: 18, el: 9, dn: 2.5, mv: 3 },                  // your old strategy
  { t: T.b12 - 0.05, tg: mgrTg(oldAt, 1.4), d: 10.0, az: 20, el: 9, dn: 2.5 },
  { t: T.b12 + 0.9, tg: youTg(1.3), d: 12, az: -18, el: 8, dn: 5, mv: 4 },                             // sunset: you in the stand
  { t: T.dropped, tg: youTg(1.3), d: 11, az: -22, el: 8, dn: 5 },
  { t: DUR + 0.4, tg: youTg(1.4), d: 15.5, az: -26, el: 10, dn: 6.5, mv: 1 },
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

// ───────────────────────── overlay (captions, chips, labels, boards)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
{ const st = document.createElement('style'); st.textContent = `
.tag.red{color:#fff;background:#E0342C;border-color:#E0342C;}
.tag.navy{color:#fff;background:#23315E;border-color:#8FA6E8;}
.board.two{width:860px;} .board.two .rw{display:flex;align-items:center;justify-content:space-between;padding:10px 46px 0;}
.board.two .rw span{font:700 30px/1.2 'Figtree',sans-serif;color:#fff;text-align:left;} .board.two .rw b{font:800 64px/1 'JBM',monospace;color:#FFC84A;}
.board.two .rw.k b{color:#FFFFFF;}
`; document.head.appendChild(st); }
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
const YMIN = SH ? 700 : 560;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 150) / 780) * 780 + 150, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);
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
banEl = BAN ? mk('ban', (BAN.sub ? `<div class="s">${BAN.sub}</div>` : '') + `<div class="n">${BAN.lines.map(mark).join('\n')}</div>`) : null;
const subChip = !BAN && TIM.sub ? mk('chip', TIM.sub) : null;
const chip = mk('chip', ''), chipA = mk('chip am', 'the same thing · when you trade');
const youTag = mk('tag am', 'you');
const oldTag = mk('tag', 'the manager'), sackTag = mk('tag red', 'sacked'), newTag = mk('tag navy', 'new manager'), notTag = mk('tag red', '✕ not him');
const stratTag = mk('tag am', 'your strategy'), fixTag = mk('tag am', 'the fix?'), oldStratTag = mk('tag am', 'your old strategy');
const twoEl = mk('board two', '<div class="t">points a game, before → after</div><div class="rw"><span>sacked after a bad run</span><b>+0.28</b></div><div class="rw k"><span>kept, a run as bad</span><b>+0.26</b></div><div class="src">Premier League 2000–2015 · Besters, van Ours &amp; van Tuijl, De Economist 2016</div>');
const twoRows = [...twoEl.querySelectorAll('.rw')], twoSrc = twoEl.querySelector('.src');
const rehookChip = mk('chip am', 'feels like the fix');
const yearEl = mk('strip', '<div class="t">a strategy that wins <b>6</b> in <b>10</b> · <b>52</b> weeks</div><div class="f">weeks of <b>3</b> or fewer: about <b>3</b> a year</div><div class="src">our sums: 10 trades a week, each one independent</div>');
const yearF = yearEl.querySelector('.f'), yearSrc = yearEl.querySelector('.src');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
  for (const e of [yearEl]) { const f = e.querySelector('.f'); if (f.scrollWidth > 860) f.style.fontSize = (31 * 860 / f.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Football: Besters, van Ours & van Tuijl, De Economist 2016 (45 sackings vs slumps as bad, no change).\nTrades: our sums for a strategy that wins 6 in 10, an example. Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.7, 0.01, 0.3), 1);
  putW(youTag, proj(YX, YY + 2.45, YZ), Math.max(win(t, -1, T.pick + 0.2, 0.01, 0.2), win(t, T.same + 0.2, T.why + 0.1, 0.2, 0.2), win(t, T.b12 + 0.7, DUR + 1, 0.3, 0.1)), 1);
  const o = oldAt(t), n = newAt(t);
  putW(oldTag, proj(o[0], 2.5, o[1]), win(t, -1, T.beat2 - 0.05, 0.01, 0.1) * o[4], 1);
  putW(sackTag, proj(o[0], 2.5, o[1]), win(t, T.beat2, T.results + 0.4, 0.05, 0.25) * o[4], pop(t, T.beat2));
  putW(newTag, proj(n[0], 2.5, n[1]), win(t, T.new1, T.turn + 0.1, 0.12, 0.2) * n[4], pop(t, T.new1));
  putW(notTag, proj(n[0], 1.6, n[1]), win(t, T.wasnt + 0.15, T.turn + 0.1, 0.12, 0.2) * n[4], pop(t, T.wasnt + 0.15), 600, 1520);
  putW(stratTag, proj(n[0], 2.5, n[1]), win(t, T.same + 0.25, T.why + 0.1, 0.15, 0.2) * n[4], pop(t, T.same + 0.25));
  putW(fixTag, proj(n[0], 2.6, n[1]), win(t, T.swap - 0.05, T.isnt + 0.1, 0.15, 0.2) * n[4], pop(t, T.swap - 0.05));
  putW(oldStratTag, proj(o[0], 2.6, o[1]), win(t, T.old, T.b12 + 0.4, 0.15, 0.2) * o[4], pop(t, T.old));
  put(chipA, W / 2, 472, win(t, T.same - 0.05, T.why - 0.05, 0.2, 0.2), pop(t, T.same - 0.05));
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.b4, T.b5 - 0.1, 'sacked at the bottom'], [T.b11 + 0.5, T.old - 0.1, 'sacked or kept: back up']]) { const oo = win(t, a, b, 0.2, 0.2); if (oo > co) { co = oo; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co * (t > T.maybe1 ? 0 : 1), cp);
  // sacked +0.28, kept +0.26
  { const oo = win(t, T.quarter, T.b7 - 0.1, 0.22, 0.25); twoRows[0].style.opacity = seg(t, T.quarter, T.quarter + 0.3).toFixed(2); twoRows[1].style.opacity = seg(t, T.same6 - 0.1, T.same6 + 0.2).toFixed(2); twoSrc.style.opacity = seg(t, T.same6, T.same6 + 0.3).toFixed(2); put(twoEl, W / 2, 1340, oo, pop(t, T.quarter)); }
  put(rehookChip, W / 2, 412, win(t, T.swap, T.isnt + 0.1, 0.18, 0.2), pop(t, T.swap));
  // a year: about 3 weeks that bad; the week after averages 6
  { const oo = win(t, T.even, T.b11 - 0.1, 0.22, 0.25); yearF.style.opacity = seg(t, T.three, T.three + 0.3).toFixed(2); yearSrc.style.opacity = seg(t, T.weeks9, T.weeks9 + 0.3).toFixed(2);
    const yh = t < T.six10 - 0.1 ? 'weeks of <b>3</b> or fewer: about <b>3</b> a year' : 'the week after: <b>6</b> on average · nothing changed'; if (yearF.dataset.h !== yh) { yearF.dataset.h = yh; yearF.innerHTML = yh; }
    put(yearEl, W / 2, 1340, oo, pop(t, T.even)); }
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 940, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function poseFig(g, t, walking, ph, ry) {
  const ud = g.userData; g.rotation.y = ry;
  ud.body.rotation.z = walking * 0.05 * Math.sin(t * 7 + ph);
  ud.arm.rotation.z = 0.2 + walking * 0.5 * Math.sin(t * 7 + ph);
}
function renderAt(t) {
  const s = skyAt(t), glow = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  updateCrowd(t); drawScreen(t);
  // the managers
  const o = oldAt(t), n = newAt(t);
  OLD.visible = o[4] > 0; OLD.position.set(o[0], Math.abs(Math.sin(t * 7)) * 0.05 * o[3], o[1]); poseFig(OLD, t, o[3], 0, o[2]);
  if (t > T.bounces && t < T.old + 2) OLD.userData.arm.rotation.z = 0.2 + 1.1 * win(t, T.back11, T.old + 1.2, 0.3, 0.4);
  NEW.visible = n[4] > 0; NEW.position.set(n[0], Math.abs(Math.sin(t * 7 + 1)) * 0.05 * n[3], n[1]); poseFig(NEW, t, n[3], 1, n[2]);
  if (t > T.new1) NEW.userData.arm.rotation.z = 0.2 + 1.3 * Math.max(win(t, T.new1 + 0.2, T.turn, 0.3, 0.3), win(t, T.better, T.isnt, 0.3, 0.3));
  // you: arms up when the results turn and when the next week is better; your ring pulses
  const cheer = Math.max(win(t, T.pick + 0.1, T.turn, 0.15, 0.3), win(t, T.better, T.feels + 0.2, 0.15, 0.3));
  youArms.visible = cheer > 0.5; youG.position.y = YY + 0.12 * cheer * Math.abs(Math.sin(t * 8));
  YOU_MAT.emissiveIntensity = 0.12 + 0.5 * glow; youLight.intensity = 10 * glow;
  youRing.scale.setScalar(1.1 + 0.07 * Math.sin(t * 5));
  // the match: the ball and twelve players
  const b = ballAt(t); BALL.position.set(b[0], 0.24 + 0.05 * Math.abs(Math.sin(t * 5)), b[1]); BALL.rotation.set(t * 3, t * 2, 0);
  for (const g of PLAYERS) { const p0 = playerAt(g, t), p1 = playerAt(g, t + 0.1), vx = p1[0] - p0[0], vz = p1[1] - p0[1], v = Math.hypot(vx, vz) * 10;
    g.position.set(p0[0], 0, p0[1]); if (v > 0.05) g.rotation.y = Math.atan2(-vz, vx); g.userData.pose(t * (4 + v * 1.4) + g.userData.ph, Math.min(0.8, 0.2 + v * 0.12), Math.min(0.15, v * 0.02)); }
  for (const f of FLOOD) f.material.opacity = 0.75 * glow;
  scrM.color.setScalar(1 - 0.15 * glow);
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
  const boxes = [];
  boxes.push([-SCRW / 2 - 0.5, SCRW / 2 + 0.5, SCRZ - 1, SCRZ + 0.6, SCRY - SCRH / 2 - 0.5, SCRY + SCRH / 2 + 0.5, 'screen']);
  for (const x of [-6.5, 6.5]) boxes.push([x - 2.7, x + 2.7, 0.5, 2.2, 0, 2.0, 'dugout']);
  boxes.push([-66, 66, -0.6, 3.4, 0, 1.0, 'boards']);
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', flips: [0, 1, 2, 3, 4].map(i => r3(T.pick + (T.wasnt - T.pick + 0.2) * (i + 0.01) / 5)),
  weekRows: [0, 1, 2].map(r => r3(T.drop - 0.15 + r * 0.12)), worst: r3(T.strategy7 - 0.05), dropped: r3(T.week7), nextRow: r3(T.next8), bad: [r3(T.three)], sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '900 96px Figtree', '800 30px JBM', '900 46px JBM', '900 50px JBM', '800 64px JBM', '800 118px JBM', '700 22px Inter', '800 40px Inter', '800 36px Inter', '800 30px Inter', '600 28px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '900 66px Figtree', '900 60px Figtree', '900 34px Figtree', '800 40px JBM', '900 40px JBM'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
