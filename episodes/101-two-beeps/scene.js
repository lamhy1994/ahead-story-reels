// Two Beeps in Three — episode 101 (turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a beach (x runs east along the shore, z runs south from the huts to the sea).
// Frame 0: a bright morning beach (umbrellas, sunbathers, kids at a sandcastle, a couple and a dog on the wet sand, swimmers) and you, in
// amber, sweeping a metal detector that has just beeped; behind you a trail of holes, each with the junk it gave (pull tabs, caps, foil, a
// can). At 1.5 s you dig up one more pull tab, and the two other detectorists dig up junk too. At the turn a price chart rises out of the wet
// sand and your signal beeps on its dips: junk again. Why: to a detector a gold ring and a pull tab read the same number (a reading scale,
// both in 30-39), and the sand hides far more tabs than rings (the sand round you turns see-through: dozens of tabs, one ring). On the chart
// the real bottom is the ring, the other dips are tabs. Your signal is right 9 times in 10; with one dip in 20 the bottom, it is still wrong
// 2 times in 3 (a panel of 20 dips: 3 beeps, 1 ring). Back on the sand you dig three holes for one ring; on the chart you bet big on every
// beep. At sunset you hold up another pull tab.
import * as THREE from 'three';
import { SKIN, MAT, GOLD, rng, GB, person, palm, umbrella, dog, boat, house, BIGCOIN } from './kit.js';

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
const R = rng(20261227);
const OPEN = Object.assign({ words: 'clock', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                    // the second event: you dig up one more pull tab, and so do the others
  minutes1: wt(1, 'minutes') - 0.1, beach1: wt(1, 'beach') - 0.1, every1: wt(1, 'every') - 0.1, beep1: wt(1, 'beep') - 0.1, junk1: wt(1, 'junk') - 0.1,
  turn: S(2) - 0.05, trading: wt(2, 'trading') - 0.1, signals: wt(2, 'signals') - 0.1, dig2: wt(2, 'dig') - 0.1, same2: wt(2, 'same') - 0.1, junk2: wt(2, 'junk') - 0.1,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, detector4: wt(4, 'detector') - 0.1, gold4: wt(4, 'gold') - 0.1, ring4: wt(4, 'ring') - 0.1, pull4: wt(4, 'pull') - 0.1, tab4: wt(4, 'tab') - 0.1, same4: wt(4, 'same') - 0.1, number4: wt(4, 'number') - 0.1,
  b5: S(5) - 0.05, sand5: wt(5, 'sand') - 0.1, hides5: wt(5, 'hides') - 0.1, more5: wt(5, 'more') - 0.1, tabs5: wt(5, 'tabs') - 0.1, rings5: wt(5, 'rings') - 0.1,
  b6: S(6) - 0.05, chart6: wt(6, 'chart') - 0.1, real6: wt(6, 'real') - 0.1, bottom6: wt(6, 'bottom') - 0.1, ring6: wt(6, 'ring') - 0.1,
  b7: S(7) - 0.05, other7: wt(7, 'other') - 0.1, dips7: wt(7, 'dips') - 0.1, pull7: wt(7, 'pull') - 0.1, tabs7: wt(7, 'tabs') - 0.1,
  rehook: S(8) - 0.05, signal8: wt(8, 'signal') - 0.1, right8: wt(8, 'right') - 0.1, nine8: wt(8, 'nine') - 0.1, ten8: wt(8, 'ten') - 0.1,
  b9: S(9) - 0.05, dip9: wt(9, 'dip') - 0.1, twenty9: wt(9, 'twenty') - 0.1, bottom9: wt(9, 'bottom') - 0.1, still9: wt(9, 'still') - 0.1, wrong9: wt(9, 'wrong') - 0.1, two9: wt(9, 'two') - 0.1, three9: wt(9, 'three') - 0.1,
  b10: S(10) - 0.05, three10: wt(10, 'three') - 0.1, holes10: wt(10, 'holes') - 0.1, ring10: wt(10, 'ring') - 0.1, but10: wt(10, 'But') - 0.1, chart10: wt(10, 'chart') - 0.1, bet10: wt(10, 'bet') - 0.1, big10: wt(10, 'big') - 0.1, every10: wt(10, 'every', 1) - 0.1, beep10: wt(10, 'beep') - 0.1,
  b11: S(11) - 0.05, maybe1: wt(11, 'Maybe', 0) - 0.1, luck11: wt(11, 'luck') - 0.1, maybe2: wt(11, 'Maybe', 1) - 0.1, bought11: wt(11, 'bought') - 0.1, pull11: wt(11, 'pull') - 0.1,
  end: E(11),
};
T.use = T.end + 0.3;
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 170, 1100);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.3, 3000);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 900; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {        // the sun stands behind the camera's usual side (north-west) by day, and low over the sea at sunset
  DAY: P(0x2B8BDA, 0x8CCBF0, 0xEAF3F2, 0xD6EAF0, 0xFFF3DA, 3.5, 0xD2EBFF, 0xD8B888, 1.75, 0, 0, 228, 54, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFDDA6, 0xF6D3A4, 0xFFCB80, 3.3, 0xE8D4B4, 0xC89A62, 1.65, 0, 0.1, 238, 30, 0xFFE0A0, 44),
  SUNSET: P(0x3A4290, 0xE88E7A, 0xFFC172, 0xF2AE80, 0xFFA868, 3.0, 0xCFAACB, 0xA2735A, 1.75, 0.02, 0.3, 200, 9, 0xFFB868, 26),
};
const SKY = [[0, 'DAY'], [T.b9 + 2, 'DAY'], [T.b10 + 0.4, 'GOLDEN'], [T.b11 - 0.2, 'GOLDEN'], [T.b11 + 1.6, 'SUNSET'], [DUR + 1, 'SUNSET']];
const sky = {};
function skyAt(t) {
  let i = 0; while (i < SKY.length - 2 && t >= SKY[i + 1][0]) i++;
  const a = PRE[SKY[i][1]], b = PRE[SKY[i + 1][1]], u = sm(SKY[i][0], SKY[i + 1][0], t);
  for (const k in a) sky[k] = Array.isArray(a[k]) ? [lerp(a[k][0], b[k][0], u), lerp(a[k][1], b[k][1], u), lerp(a[k][2], b[k][2], u)] : lerp(a[k], b[k], u);
  return sky;
}
const domeG = new THREE.SphereGeometry(2400, 24, 14); domeG.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(domeG.attributes.position.count * 3), 3));
const dome = new THREE.Mesh(domeG, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false })); dome.renderOrder = -10; scene.add(dome);
function paintSky(s) {
  const p = domeG.attributes.position, c = domeG.attributes.color;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 2400; let r, g, b;
    if (y <= 0) { r = s.hor[0]; g = s.hor[1]; b = s.hor[2]; }
    else if (y < 0.25) { const u = y / 0.25; r = lerp(s.hor[0], s.mid[0], u); g = lerp(s.hor[1], s.mid[1], u); b = lerp(s.hor[2], s.mid[2], u); }
    else { const u = Math.min(1, (y - 0.25) / 0.6); r = lerp(s.mid[0], s.top[0], u); g = lerp(s.mid[1], s.top[1], u); b = lerp(s.mid[2], s.top[2], u); }
    c.setXYZ(i, r, g, b);
  }
  c.needsUpdate = true;
}
const starG = new THREE.BufferGeometry(); { const a = []; for (let i = 0; i < 400; i++) { const u = R(), th = R() * Math.PI * 2, y = 0.1 + 0.9 * u, r = Math.sqrt(1 - y * y); a.push(r * Math.cos(th) * 2200, y * 2200, r * Math.sin(th) * 2200); } starG.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); }
const starM = new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false, toneMapped: false });
const stars = new THREE.Points(starG, starM); scene.add(stars);
function radial(inner, outer) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
const GLOWTX = radial('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)');
const orbM = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false, depthWrite: false });
const orb = new THREE.Mesh(new THREE.CircleGeometry(1, 28), orbM); scene.add(orb);
const haloM = new THREE.MeshBasicMaterial({ map: radial('rgba(255,255,255,0.55)', 'rgba(255,255,255,0)'), transparent: true, fog: false, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending });
const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), haloM); scene.add(halo);
const glowSprite = (col, sc, op = 0) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWTX, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: op })); s.scale.setScalar(sc); scene.add(s); return s; };

// ───────────────────────── the place
const SAND = 0xEDD6A4, WET = 0xCFB487, SHORE = 30.5;
const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: SAND })); ground.receiveShadow = true; scene.add(ground);
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(3000, 9).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: WET })); m.position.set(0, 0.006, SHORE - 4.5); m.receiveShadow = true; scene.add(m); }
const seaM = new THREE.MeshLambertMaterial({ color: 0x2E9DC8 });
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(3000, 2000).rotateX(-Math.PI / 2), seaM); m.position.set(0, 0.03, SHORE + 1000); scene.add(m); }
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(3000, 14).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x67CAD9 })); m.position.set(0, 0.035, SHORE + 7); scene.add(m); }
// foam: four wave lines roll in from 13 m out and thin away on the sand; a white swash line at the water's edge
const FOAM_N = 4, FOAM_SEG = 40;
const foamI = new THREE.InstancedMesh(new THREE.BoxGeometry(9, 0.05, 1), new THREE.MeshBasicMaterial({ color: 0xF7FBFC, toneMapped: false }), FOAM_N * FOAM_SEG); foamI.frustumCulled = false; scene.add(foamI);
{ const m = new THREE.Mesh(new THREE.BoxGeometry(3000, 0.04, 0.5), new THREE.MeshBasicMaterial({ color: 0xF2F8F8, toneMapped: false })); m.position.set(0, 0.05, SHORE + 0.2); scene.add(m); }
const _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _c = new THREE.Color(), _e = new THREE.Euler();
function updateFoam(t) {
  for (let k = 0; k < FOAM_N; k++) {
    const ph = ((t * 0.11 + k / FOAM_N) % 1 + 1) % 1, z = SHORE + 13 - 13.4 * eo(ph), th = Math.sin(Math.PI * Math.min(1, ph * 1.15)) * (1 - 0.6 * ph);
    for (let j = 0; j < FOAM_SEG; j++) { const x = -180 + j * 9, wz = z + Math.sin(j * 1.7 + k) * 0.7; _p.set(x, 0.06, wz); _s.set(1, 1, Math.max(0.01, 0.9 * th)); foamI.setMatrixAt(k * FOAM_SEG + j, _m4.compose(_p, _q.identity(), _s)); }
  }
  foamI.instanceMatrix.needsUpdate = true;
}
// the back of the beach: a sea wall and promenade, beach huts, palms, low hotels behind
const SOLIDS = [];
const world = new GB();
world.box(700, 1.3, 2.4, 0xDCCFB4, 0, 0.65, -38.2); world.box(700, 1.4, 80, 0xA9C27E, 0, 0.7, -86); world.box(700, 0.25, 7, 0xC9BDA4, 0, 1.3, -42.6);
const HUTC = [0xE85D75, 0x4FB3D9, 0xF2C14E, 0x6CC28A, 0xF28C4E, 0xF6F1E6, 0x8E7CC3];
for (let k = 0, x = -120; x < 160; k++, x += 6.4) { const c = HUTC[k % HUTC.length]; world.box(4.4, 2.8, 3.6, c, x, 1.4, -33.2); world.box(4.6, 0.3, 3.9, 0xF8F4EA, x, 2.95, -33.2); world.box(4.0, 0.5, 3.4, 0xF8F4EA, x, 3.3, -33.2, 0, 0, 0); world.box(1.3, 2.0, 0.1, 0x3A3F4A, x, 1.0, -31.38); world.box(4.6, 0.14, 1.4, 0xB89A6A, x, 0.07, -30.6); SOLIDS.push([x - 2.3, x + 2.3, -35, -31.4, 4]); }
scene.add(world.mesh());
{ const pr = rng(44); for (let k = 0; k < 30; k++) { const m = palm(7 + pr() * 4, pr); m.position.set(-130 + k * 10 + pr() * 4, 1.4, -44 - pr() * 4); scene.add(m); } }
{ const hr = rng(31), HP = [0xF2E6D0, 0xE9D2B4, 0xF6EEE0, 0xDCC6A8, 0xEADCC8, 0xF0D8C0];
  for (let x = -150; x < 180; ) { const w = 14 + hr() * 10, h = 9 + hr() * 9, d = 12; const m = house(w, h, d, { rand: hr, color: HP[Math.floor(hr() * HP.length)], roof: 0xC8734A, front: 1 }); m.position.set(x + w / 2, 1.4, -62 - hr() * 10); scene.add(m); x += w + 4 + hr() * 6; } }
// the lifeguard tower
{ const b = new GB(), X = -34, Z = 4; for (const [dx, dz] of [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]]) b.cyl(0.12, 0.14, 3.2, 6, 0xF4F1EA, X + dx, 1.6, Z + dz);
  b.box(3.0, 0.25, 3.0, 0xF4F1EA, X, 3.3, Z); b.box(2.6, 1.9, 2.6, 0xE8473C, X, 4.4, Z); b.box(2.0, 0.9, 0.08, 0x2B3140, X, 4.6, Z + 1.32); b.box(3.2, 0.3, 3.2, 0xF4F1EA, X, 5.5, Z);
  b.cyl(0.05, 0.05, 2.6, 5, 0x5A5F66, X + 1.3, 6.6, Z - 1.3); b.box(1.2, 0.7, 0.05, 0xE8473C, X + 1.95, 7.5, Z - 1.3); b.box(0.5, 3.2, 0.1, 0xD8CFB8, X, 1.6, Z + 2.1, -0.35, 0, 0);
  scene.add(b.mesh()); SOLIDS.push([X - 1.7, X + 1.7, Z - 1.7, Z + 1.7, 8]); }
const BOATS = [[-60, 150], [40, 220], [130, 120]].map(([x, z], i) => { const m = boat(); m.scale.setScalar(2.2); m.position.set(x, 0, z); m.rotation.y = i * 1.3; scene.add(m); return m; });

// ───────────────────────── the junk and the gold: pull tabs, bottle caps, foil, cans, and one gold ring (drawn a little large, like icons)
function tabGeo() { const b = new GB(); b.add(new THREE.TorusGeometry(0.17, 0.05, 4, 14), 0xCDD2DA, new THREE.Matrix4().makeRotationX(Math.PI / 2).premultiply(new THREE.Matrix4().makeScale(1.5, 1, 1)).premultiply(new THREE.Matrix4().makeTranslation(-0.08, 0, 0))); b.box(0.3, 0.045, 0.26, 0xB9C0CA, 0.27, 0, 0); b.cyl(0.07, 0.07, 0.06, 8, 0x8A929E, 0.3, 0.01, 0); return b.geo(); }
function capGeo() { const b = new GB(); b.cyl(0.24, 0.27, 0.1, 12, 0xD8433A, 0, 0, 0); b.cyl(0.17, 0.17, 0.11, 12, 0xF2EEE4, 0, 0.005, 0); return b.geo(); }
function foilGeo() { const b = new GB(); b.ball(0.24, 0, 0xD9DDE3, 0, 0, 0, 1.2, 0.7, 1); b.ball(0.15, 0, 0xB8BEC8, 0.12, 0.05, 0.08); return b.geo(); }
function canGeo() { const b = new GB(); b.cyl(0.2, 0.2, 0.62, 10, 0x2F6FB8, 0, 0, 0, 0, 0, Math.PI / 2); b.cyl(0.205, 0.205, 0.08, 10, 0xD9DDE3, 0.27, 0, 0, 0, 0, Math.PI / 2); b.cyl(0.205, 0.205, 0.08, 10, 0xD9DDE3, -0.27, 0, 0, 0, 0, Math.PI / 2); b.box(0.3, 0.03, 0.42, 0xF2EEE4, 0, 0.19, 0, 0, 0, 0); return b.geo(); }
const RINGG = (() => { const g = new THREE.TorusGeometry(0.24, 0.075, 6, 18); g.rotateX(Math.PI / 2); return g; })();
const JUNKG = { tab: tabGeo(), cap: capGeo(), foil: foilGeo(), can: canGeo() };
const ITEMS = [];                                  // { kind, x, z, t0 (pops up), t1 (gone), yaw, sc, lift(t) }
function item(kind, x, z, t0, t1 = 999, o = {}) { const m = kind === 'ring' ? new THREE.Mesh(RINGG, GOLD) : new THREE.Mesh(JUNKG[kind], MAT); m.castShadow = true; scene.add(m); const it = Object.assign({ kind, x, z, t0, t1, yaw: hashR() * 6.28, sc: 1, m }, o); ITEMS.push(it); return it; }
const HR = rng(9); const hashR = () => HR();
const HOLES = [];                                  // { x, z, t0 }
const holeG = new THREE.CircleGeometry(0.42, 14).rotateX(-Math.PI / 2), holeM = new THREE.MeshLambertMaterial({ color: 0xB89868 });
const rimG = (() => { const b = new GB(); for (let k = 0; k < 4; k++) { const a = k * 1.7 + 0.4; b.ball(0.2 + 0.05 * (k % 2), 0, 0xE0C48E, Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55, 1.3, 0.45, 1.0); } return b.geo(); })(), rimM = MAT;
function hole(x, z, t0) { const a = new THREE.Mesh(holeG, holeM), b = new THREE.Mesh(rimG, rimM); a.receiveShadow = true; b.receiveShadow = true; scene.add(a, b); const h = { x, z, t0, a, b }; HOLES.push(h); return h; }

// ───────────────────────── beep rings on the sand (a pool, given out each frame to the beeps that are sounding)
const BEEPS = [];                                  // { t, x, z, col, big }
const RING_N = 14, ringG = new THREE.RingGeometry(0.86, 1.0, 40).rotateX(-Math.PI / 2);
const RINGS = []; for (let i = 0; i < RING_N; i++) { const m = new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0, toneMapped: false, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 3; scene.add(m); RINGS.push(m); }
function updateRings(t) {
  let n = 0;
  for (const b of BEEPS) for (const k of [0, 0.28]) { const u = (t - b.t - k) / 0.85; if (u < 0 || u > 1 || n >= RING_N) continue; const m = RINGS[n++]; m.position.set(b.x, 0.08 + (b.y || 0), b.z); if (b.vert) m.rotation.set(Math.PI / 2, 0, 0); else m.rotation.set(0, 0, 0); m.scale.setScalar((b.big || 1) * (0.35 + 2.4 * eo(u))); m.material.color.set(b.col); m.material.opacity = 0.95 * (1 - u) * (b.op ?? 1); m.visible = true; }
  for (; n < RING_N; n++) RINGS[n].visible = false;
}
// sand puffs when someone digs (small grains thrown up and falling back)
const PUFFS = [];                                  // { t, x, z }
const GRAIN_N = 160, grainI = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.07, 0), new THREE.MeshLambertMaterial({ color: 0xE6C990 }), GRAIN_N); grainI.frustumCulled = false; scene.add(grainI);
function updatePuffs(t) {
  let n = 0;
  for (const p of PUFFS) { const tau = t - p.t; if (tau < 0 || tau > 0.9) continue; for (let j = 0; j < 16 && n < GRAIN_N; j++) { const a = j * 2.4 + p.x, v = 1.6 + (j % 5) * 0.45, up = 3.2 + (j % 3) * 0.9; const y = 0.15 + up * tau - 4.9 * tau * tau; if (y < 0) continue; _p.set(p.x + Math.cos(a) * v * tau * 0.7, y, p.z + Math.sin(a) * v * tau * 0.7); _s.setScalar(1 - tau * 0.6); grainI.setMatrixAt(n++, _m4.compose(_p, _q.identity(), _s)); } }
  for (; n < GRAIN_N; n++) { _s.setScalar(0.0001); _p.set(0, -5, 0); grainI.setMatrixAt(n, _m4.compose(_p, _q.identity(), _s)); }
  grainI.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── detectorists: a figure and a metal detector (a pole from the hand to a coil 1.3 m in front, swept side to side)
function detectorMesh(dark = 0x2A2E36, coil = 0x1C1F24) {
  const b = new GB();
  b.cyl(0.028, 0.028, 1.6, 6, dark, 0.66, 0.6, 0.2, 0, 0, 0.92);             // the pole, hand (0.03, 1.08) to coil (1.3, 0.1)
  b.box(0.24, 0.13, 0.15, 0x3A3F4A, 0.24, 0.93, 0.2, 0, 0, -0.65); b.box(0.12, 0.04, 0.1, 0x7FE3FF, 0.24, 1.0, 0.2, 0, 0, -0.65);   // the control box and its little screen
  b.box(0.3, 0.06, 0.12, 0x3A3F4A, -0.02, 1.12, 0.2, 0, 0, -0.65);           // the arm cuff
  b.cyl(0.3, 0.3, 0.05, 16, coil, 1.3, 0.09, 0.2); b.cyl(0.2, 0.2, 0.06, 16, 0xF7A600, 1.3, 0.09, 0.2); b.cyl(0.17, 0.17, 0.07, 16, coil, 1.3, 0.09, 0.2);
  return b.mesh();
}
const COIL = new THREE.Vector3(1.3, 0.09, 0.2);
function mkDetectorist(robe, skin, hair, o = {}) { const p = person(Object.assign({ robe, skin, short: hair }, o)); const d = detectorMesh(); scene.add(p, d); return { p, d }; }
const coilAt = (px, pz, face, yaw) => { const a = face + yaw; return [px + COIL.x * Math.cos(a) + COIL.z * Math.sin(a), pz - COIL.x * Math.sin(a) + COIL.z * Math.cos(a)]; };   // three.js: rotation.y = a maps local x to (cos a, -sin a)

// you: amber, a ring on the sand and a tag. You walk east slowly until the reason starts, then stand.
const YOU = mkDetectorist(0xF7A600, SKIN[2], 0x2A1E16);
const youRing = new THREE.Mesh(new THREE.RingGeometry(1.05, 1.32, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false, depthWrite: false })); scene.add(youRing);
const YV = 0.32, xYou = t => -YV * Math.min(Math.max(t, -40), T.b4), zYou = 0;
const faceYou = t => lerp(Math.PI, Math.PI / 2, eio(seg(t, T.b11 + 0.15, T.b11 + 1.05)));
// the sweep (yaw, radians, around you): a steady swing; in the reason it hangs over the ring, then the tab; in the last part it digs three times
const YAWS = [[T.b4, 0], [T.gold4 + 0.05, 0.42], [T.ring4 + 0.25, 0.42], [T.pull4 - 0.05, -0.42], [T.tab4 + 0.35, -0.42], [T.same4 + 0.1, 0.42], [T.number4 + 0.2, -0.42], [T.b5 + 0.3, 0]];
function yawYou(t) {
  if (t > T.b11) return lerp(0.46 * Math.sin(2 * Math.PI * (t + 0.35) / 1.9), 1.05, eio(seg(t, T.b11, T.b11 + 0.9)));
  if (t > T.b10 - 0.2 && t < T.ring10 + 0.6) { const ks = [[T.b10 - 0.2, 0], [T.three10 - 0.45, DIGY[0]], [T.holes10 - 0.35, DIGY[1]], [T.ring10 - 0.45, DIGY[2]], [T.ring10 + 0.6, DIGY[2]]]; let i = 0; while (i < ks.length - 2 && t >= ks[i + 1][0]) i++; return lerp(ks[i][1], ks[i + 1][1], eio(seg(t, ks[i][0], ks[i + 1][0]))); }
  if (t < T.b4 || t > T.b5 + 0.3) return 0.46 * Math.sin(2 * Math.PI * (t + 0.35) / 1.9);
  let i = 0; while (i < YAWS.length - 2 && t >= YAWS[i + 1][0]) i++; const [ta, a] = YAWS[i], [tb, b] = YAWS[i + 1]; return lerp(a, b, eio(seg(t, ta, tb)));
}
const DIGY = [-0.5, 0.5, 0.05];
const coilYou = t => coilAt(xYou(t), zYou, faceYou(t), yawYou(t));
// the two others: one ahead of you towards the sea, one further along the beach
const D2 = Object.assign(mkDetectorist(0x2F6FB8, SKIN[0], 0x1C1C22), { x0: 10, z: 4.8, v: -0.28, face: Math.PI, ph: 0.7 });
const D3 = Object.assign(mkDetectorist(0x4C9A62, SKIN[3], 0x4A3222), { x0: 21, z: 10.5, v: 0.25, face: 0, ph: 1.4 });
const dPos = (d, t) => d.x0 + d.v * Math.min(t, T.b4 + 20);
const dYaw = (d, t) => 0.44 * Math.sin(2 * Math.PI * (t + d.ph) / 2.1);

// the trail of holes behind you (ten minutes of beeps), each with its junk; the dig at 1.5 s; the others' trails and digs at 1.5 s
const TRAIL = ['tab', 'cap', 'foil', 'tab', 'can', 'cap', 'tab', 'foil'];
TRAIL.forEach((k, i) => { const x = 1.0 + 2.05 * i, z = (i % 2 ? -0.55 : 0.45); hole(x, z, -99); item(k, x + 0.55, z + 0.35, -99, 999, { flash: T.every1 + 0.12 + i * 0.13 }); });
const DIG1 = (() => { const [cx, cz] = coilAt(xYou(T.beat2), zYou, Math.PI, 0.12); return { x: cx, z: cz }; })();
hole(DIG1.x, DIG1.z, T.beat2 - 0.05); PUFFS.push({ t: T.beat2 - 0.05, x: DIG1.x, z: DIG1.z });
const TAB1 = item('tab', DIG1.x - 0.5, DIG1.z - 0.3, T.beat2 + 0.05, 999, { pop: 1 });
BEEPS.push({ t: -0.3, x: coilYou(0)[0], z: coilYou(0)[1], col: 0xF7A600 }, { t: 0.95, x: DIG1.x, z: DIG1.z, col: 0xF7A600 });
for (const [d, k, n] of [[D2, 'can', 5], [D3, 'cap', 5]]) {
  for (let i = 1; i <= n; i++) { const x = dPos(d, 0) - Math.sign(d.v) * (1.0 + 2.1 * i), z = d.z + (i % 2 ? 0.5 : -0.4); hole(x, z, -99); item(['tab', 'foil', 'cap', 'tab', 'can'][(i + (k === 'can' ? 0 : 2)) % 5], x + 0.5, z + 0.3, -99); }
  const [cx, cz] = coilAt(dPos(d, T.beat2), d.z, d.face, 0.1); hole(cx, cz, T.beat2 - 0.05); PUFFS.push({ t: T.beat2 - 0.05, x: cx, z: cz }); d.find = item(k, cx + 0.45, cz + 0.3, T.beat2 + 0.08, 999, { pop: 1 });
  BEEPS.push({ t: 0.85, x: cx, z: cz, col: 0xFFFFFF, op: 0.8 });
}
// the reason (S4): a gold ring and a pull tab side by side under your coil, scanned in turn
const SCAN = { ring: (() => { const [x, z] = coilAt(xYou(T.b4), zYou, Math.PI, 0.42); return item('ring', x, z, T.detector4, T.b5 + 0.2, { pop: 1, sc: 1.35, lie: 1 }); })(),
  tab: (() => { const [x, z] = coilAt(xYou(T.b4), zYou, Math.PI, -0.42); return item('tab', x, z, T.detector4 + 0.15, T.b5 + 0.2, { pop: 1, sc: 1.2, lie: 1 }); })() };
BEEPS.push({ t: T.gold4 + 0.1, x: SCAN.ring.x, z: SCAN.ring.z, col: 0xF7A600 }, { t: T.pull4 + 0.1, x: SCAN.tab.x, z: SCAN.tab.z, col: 0xF7A600 });

// ───────────────────────── S5: the sand turns see-through round you: dozens of tabs, caps and foil, and one gold ring
const XR = { x: -3.6, z: 0.8, R: 9.5 };
const xrayM = new THREE.MeshBasicMaterial({ color: 0x0E2A3A, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
const xray = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), xrayM); xray.position.set(XR.x, 0.07, XR.z); xray.renderOrder = 2; scene.add(xray);
const xrayEdge = new THREE.Mesh(new THREE.RingGeometry(0.985, 1.0, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x7FE3FF, transparent: true, opacity: 0, toneMapped: false, depthWrite: false })); xrayEdge.position.set(XR.x, 0.08, XR.z); xrayEdge.renderOrder = 3; scene.add(xrayEdge);
const BURIED = []; { const br = rng(77); const kinds = ['tab', 'tab', 'cap', 'foil', 'tab', 'cap', 'can', 'foil'];
  for (let i = 0; i < 54; i++) { const a = br() * 6.283, r = XR.R * Math.sqrt(0.04 + 0.9 * br()); BURIED.push(item(kinds[i % kinds.length], XR.x + Math.cos(a) * r, XR.z + Math.sin(a) * r, 999, 999, { buried: 1, k: i })); }
  BURIED.ringIdx = BURIED.length; BURIED.push(item('ring', XR.x + 4.6, XR.z - 3.1, 999, 999, { buried: 1, sc: 1.5, k: 54 })); }
const ringGlow = glowSprite(0xFFD24A, 3.2);

// ───────────────────────── the chart: a price line that rises out of the wet sand (x along the shore, at z = CZ). Its dips are where the
// signal beeps; one dip is the real bottom (the ring), the rest are pull tabs.
const CZ = 21.5, CX0 = -7.2, CDX = 0.6;
const CV = [6.2, 5.0, 5.8, 4.3, 5.1, 3.9, 4.6, 6.0, 5.2, 6.4, 4.8, 5.6, 3.5, 4.4, 2.6, 3.7, 4.9, 4.1, 5.9, 4.6, 5.4, 6.9, 5.7, 6.6, 7.8];   // a price that dips and rebounds; index 14 is the real bottom, then it climbs
const CN = CV.length, cX = k => -(CX0 + CDX * k), cY = k => 1.6 + CV[k] * 1.05;   // time runs towards -x: from the beach the camera looks south, so -x is screen-right and the chart reads left to right
const DIPS = []; for (let k = 1; k < CN - 1; k++) if (CV[k] < CV[k - 1] && CV[k] < CV[k + 1]) DIPS.push(k);   // local lows
const BOTTOM = 14;
const lineI = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.3, 0.3), new THREE.MeshBasicMaterial({ color: 0xFFFFFF, toneMapped: false }), CN - 1); lineI.frustumCulled = false; scene.add(lineI);
const postI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 1, 0.1), new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.35, toneMapped: false, depthWrite: false }), CN); postI.frustumCulled = false; scene.add(postI);
const dipDotI = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.34, 1), new THREE.MeshBasicMaterial({ color: 0xFFFFFF, toneMapped: false }), DIPS.length); dipDotI.frustumCulled = false; scene.add(dipDotI);
// when the chart stands: up at the turn, down for the reason, up again for "on a chart", down for the digging, up again for "bet big"
const chartOn = t => Math.max(win(t, T.trading - 0.1, T.why + 0.3, 0.5, 0.5), win(t, T.chart6 - 0.25, T.b10 - 0.1, 0.5, 0.5), win(t, T.but10 - 0.1, T.b11 + 0.3, 0.45, 0.5));
const chartDraw = t => t < T.chart6 - 0.5 ? seg(t, T.trading, T.junk2) : t < T.but10 - 0.3 ? 1 : 1;
const RED = new THREE.Color(0xFF5A4E), GREEN = new THREE.Color(0x3BE08E), WHITE = new THREE.Color(0xFFFFFF), AMB = new THREE.Color(0xF7A600), GOLDC = new THREE.Color(0xFFC83A);
function updateChart(t) {
  const on = chartOn(t), vis = on > 0.002; lineI.visible = vis; postI.visible = vis; dipDotI.visible = vis; if (!vis) return;
  const rise = eo(on), drawn = chartDraw(t) * (CN - 1);
  for (let k = 0; k < CN - 1; k++) {
    const u = c01(drawn - k), xa = cX(k), xb = cX(k + 1), ya = 0.2 + (cY(k) - 0.2) * rise, yb = 0.2 + (cY(k + 1) - 0.2) * rise;
    const xe = lerp(xa, xb, u), ye = lerp(ya, yb, u), L = Math.hypot(xe - xa, ye - ya);
    _p.set((xa + xe) / 2, (ya + ye) / 2, CZ); _q.setFromEuler(_e.set(0, 0, Math.atan2(yb - ya, xb - xa))); _s.set(Math.max(0.001, L), u > 0 ? 1 : 0.001, u > 0 ? 1 : 0.001);
    lineI.setMatrixAt(k, _m4.compose(_p, _q, _s));
  }
  for (let k = 0; k < CN; k++) { const y = (cY(k) - 0.2) * rise, u = c01(drawn - k + 1); _p.set(cX(k), y / 2, CZ); _s.set(1, Math.max(0.001, y * u), 1); postI.setMatrixAt(k, _m4.compose(_p, _q.identity(), _s)); }
  DIPS.forEach((k, j) => { const lit = c01(drawn - k + 0.5); _p.set(cX(k), 0.2 + (cY(k) - 0.2) * rise - 0.05, CZ); _s.setScalar(Math.max(0.001, lit * (k === BOTTOM && t > T.real6 ? 1.35 : 1)));
    dipDotI.setMatrixAt(j, _m4.compose(_p, _q.identity(), _s));
    let col = WHITE; if (t < T.why + 0.4) col = t > T.junk2 - 0.2 ? RED : AMB; else if (t > T.real6 && t < T.b10) col = k === BOTTOM ? GOLDC : (t > T.other7 ? new THREE.Color(0xB8C0CC) : WHITE); else if (t > T.but10) col = k === BOTTOM ? GOLDC : RED;
    dipDotI.setColorAt(j, col); });
  lineI.instanceMatrix.needsUpdate = true; postI.instanceMatrix.needsUpdate = true; dipDotI.instanceMatrix.needsUpdate = true; if (dipDotI.instanceColor) dipDotI.instanceColor.needsUpdate = true;
}
// the turn: your signal beeps on five dips of the chart, one after another (vertical rings at the dips), and each turns out junk
const TURN_BEEPS = [3, 8, 12, 17].map((k, i) => ({ k, t: T.signals + 0.1 + i * 0.36 }));
TURN_BEEPS.forEach(b => BEEPS.push({ t: b.t, x: cX(b.k), y: cY(b.k) - 0.08, z: CZ - 0.3, col: 0xF7A600, vert: 1, big: 0.9 }));
// the rehook: your signal sweeps the chart and beeps on its dips, one after another
const REHOOK_BEEPS = [3, 8, 12, 14, 19].map((k, i) => ({ k, t: T.signal8 + 0.15 + i * 0.6 }));
REHOOK_BEEPS.forEach(b => BEEPS.push({ t: b.t, x: cX(b.k), y: cY(b.k) - 0.08, z: CZ - 0.3, col: 0xF7A600, vert: 1, big: 1.1 }));
// "on a chart": the ring flies from the see-through sand into the bottom dip; "all the other dips": the tabs fly into the other dips
const FLY = []; { const others = DIPS.filter(k => k !== BOTTOM), tabs = BURIED.filter(b => b.kind === 'tab'); others.forEach((k, j) => FLY.push({ it: tabs[j * 2 % tabs.length], k, t0: T.other7 + 0.05 + j * 0.09 })); FLY.push({ it: BURIED[BURIED.ringIdx], k: BOTTOM, t0: T.bottom6 }); }
// the rehook and the twenty dips: the chart shows three beeps on the dips the panel highlights
// the ending: three holes round you (tab, cap, ring), then a stack of chips on every beep of the chart
const DIG3 = [['tab', -0.5], ['cap', 0.5], ['ring', 0.05]].map(([k, yaw], i) => { const tt = [T.three10, T.holes10 + 0.1, T.ring10][i], [x, z] = coilAt(xYou(T.b10), zYou, Math.PI, yaw); hole(x, z, tt - 0.05); PUFFS.push({ t: tt - 0.05, x, z }); BEEPS.push({ t: tt - 0.35, x, z, col: 0xF7A600 }); return Object.assign(item(k, x - 0.45, z - 0.3, tt + 0.05, 999, { pop: 1, sc: k === 'ring' ? 1.5 : 1.2 }), { yaw }); });
const BET = [5, 14, 22].map((k, i) => ({ k, t: T.bet10 + i * 0.22, bad: k !== BOTTOM }));
const chipI = new THREE.InstancedMesh(BIGCOIN(0.55, 0.2), new THREE.MeshLambertMaterial({ color: 0xFFFFFF }), BET.length * 7); chipI.frustumCulled = false; scene.add(chipI);
function updateChips(t) {
  let n = 0; const on = win(t, T.bet10 - 0.1, T.b11 + 0.3, 0.1, 0.5);
  BET.forEach((b, i) => { for (let j = 0; j < 7; j++) { const tj = b.t + j * 0.05, u = back(seg(t, tj, tj + 0.25)) * on, fall = b.bad ? seg(t, T.every10 + 0.2 + i * 0.12, T.every10 + 0.6 + i * 0.12) : 0;
    _p.set(cX(b.k) + (fall ? Math.sin(j * 2.1) * fall * 1.4 : 0), cY(b.k) + 0.55 + j * 0.22 - fall * (cY(b.k) + j * 0.2), CZ - 0.9); _q.setFromEuler(_e.set(fall * j * 0.5, 0, fall * j * 0.35)); _s.setScalar(Math.max(0.001, u));
    chipI.setMatrixAt(n, _m4.compose(_p, _q, _s)); chipI.setColorAt(n, b.bad ? (fall > 0.3 ? new THREE.Color(0x9A5A50) : GOLDC) : GOLDC); n++; } });
  chipI.instanceMatrix.needsUpdate = true; if (chipI.instanceColor) chipI.instanceColor.needsUpdate = true; _q.identity();
}

// ───────────────────────── beach life: umbrellas, towels, sunbathers, kids at a sandcastle, a beach ball, a couple and a dog, swimmers, gulls
{ const ur = rng(12), UC = [[0xE8473C, 0xF6F1E6], [0x3F86C8, 0xF6F1E6], [0xF2C14E, 0xE85D75], [0x2FA39A, 0xF6F1E6], [0xF28C4E, 0x4FB3D9]];
  const SPOTS = [[8, 13], [15, 16], [22, 13.5], [29, 16.5], [36, 14], [43, 17], [-6, 15], [-14, 12.5], [-22, 16], [3, 18.5], [19, 9], [34, 9.5], [50, 12]];
  SPOTS.forEach(([x, z], i) => { const c = UC[i % UC.length]; const u = umbrella(1.25, c[0], c[1]); u.position.set(x, 0, z); u.rotation.set(0.12 * Math.sin(i), i, 0.1 * Math.cos(i)); scene.add(u);
    const tw = new GB(); tw.box(1.1, 0.04, 2.1, [0x3F86C8, 0xE85D75, 0xF2C14E, 0x6CC28A, 0xF6F1E6][i % 5], 0, 0.02, 0); tw.box(1.1, 0.045, 0.25, 0xF6F1E6, 0, 0.022, 0.6); const tm = tw.mesh(); tm.position.set(x + 1.2, 0, z + 0.4); tm.rotation.y = 0.3 * Math.sin(i * 3); scene.add(tm);
    if (i % 3 !== 2) { const p = person({ robe: [0xE85D75, 0x3F86C8, 0x2FA39A, 0xF2C14E, 0x7A4FA0][i % 5], skin: SKIN[Math.floor(ur() * 5)], short: [0x2A1E16, 0x4A3222, 0x1C1C22][i % 3] }); p.rotation.set(0, tm.rotation.y + Math.PI / 2, Math.PI / 2); p.position.set(x + 1.2, 0.3, z + 0.4 - 0.75); scene.add(p); }
    if (i % 4 === 1) { const p = person({ robe: [0xD9664A, 0x4C9A62, 0x2F6FB8][i % 3], skin: SKIN[Math.floor(ur() * 5)], bigHat: 1, hat: 0xF6EFE2, s: 0.92 }); p.position.set(x - 1.0, 0, z + 0.8); p.rotation.y = -1.2 - i; scene.add(p); } }); }
const castle = new GB(); { const X = 5.5, Z = 6.5; castle.cyl(1.2, 1.4, 0.7, 10, 0xE2C084, X, 0.35, Z); for (const [dx, dz] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) { castle.cyl(0.32, 0.38, 1.2, 8, 0xE6C88E, X + dx, 0.6, Z + dz); castle.cone(0.36, 0.45, 8, 0xD9B87A, X + dx, 1.42, Z + dz); }
  castle.cyl(0.42, 0.5, 1.6, 8, 0xE6C88E, X, 0.8, Z); castle.cone(0.46, 0.6, 8, 0xD9B87A, X, 1.9, Z); castle.cyl(0.03, 0.03, 0.8, 4, 0x5A4A3A, X, 2.4, Z); castle.box(0.4, 0.25, 0.03, 0xE8473C, X + 0.2, 2.65, Z);
  castle.cyl(0.25, 0.2, 0.4, 8, 0xE8473C, X + 1.9, 0.2, Z + 0.6); castle.cyl(0.25, 0.2, 0.4, 8, 0x3F86C8, X - 1.8, 0.2, Z - 0.7); }
scene.add(castle.mesh());
const KIDS = [[4.0, 7.9, 0x3F86C8], [7.2, 5.6, 0xF2C14E]].map(([x, z, c], i) => { const p = person({ robe: c, skin: SKIN[i ? 4 : 1], short: 0x2A1E16, s: 0.62 }); p.position.set(x, 0, z); scene.add(p); return p; });
const BALLP = [[-9, 5.5, 0xE85D75], [-3.4, 8.8, 0x6CC28A]].map(([x, z, c], i) => { const p = person({ robe: c, skin: SKIN[i ? 2 : 3], short: 0x1C1C22, s: 0.95 }); p.position.set(x, 0, z); scene.add(p); return p; });
const ballG = new GB(); { const cols = [0xE8473C, 0xF6F1E6, 0x3F86C8, 0xF2C14E]; const g = new THREE.IcosahedronGeometry(0.32, 1).toNonIndexed(); const pos = g.attributes.position; for (let i = 0; i < pos.count; i += 3) { const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([pos.getX(i), pos.getY(i), pos.getZ(i), pos.getX(i + 1), pos.getY(i + 1), pos.getZ(i + 1), pos.getX(i + 2), pos.getY(i + 2), pos.getZ(i + 2)], 3)); const cx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3; ballG.add(tri, cols[Math.floor((Math.atan2(pos.getZ(i), cx) + Math.PI) / (Math.PI / 2)) % 4]); } }
const ball = ballG.mesh(); scene.add(ball);
const WALKERS = [[0xF6F1E6, SKIN[4]], [0x3B4A9A, SKIN[1]]].map(([c, s], i) => { const p = person({ robe: c, skin: s, short: [0x6B4A2E, 0x1C1C22][i], s: 0.98 }); scene.add(p); return p; });
const DOG = dog(0xC08A5A); DOG.scale.setScalar(1.4); scene.add(DOG);
const JOG = person({ robe: 0xE8473C, skin: SKIN[2], short: 0x1C1C22 }); scene.add(JOG);
const SWIM = []; { const sr = rng(5); for (let i = 0; i < 7; i++) { const b = new GB(); b.cyl(0.26, 0.3, 0.5, 7, [0xE85D75, 0x3F86C8, 0xF2C14E, 0x6CC28A][i % 4], 0, 0.15, 0); b.ball(0.24, 1, SKIN[Math.floor(sr() * 5)], 0, 0.6, 0); const m = b.mesh(); m.position.set(-14 + i * 6.5 + sr() * 3, 0, SHORE + 7 + sr() * 9); scene.add(m); SWIM.push({ m, ph: sr() * 6.28, y0: 0 }); } }
const GULLS = []; for (let i = 0; i < 7; i++) { const b = new GB(); b.box(0.5, 0.05, 0.12, 0xF6F6F2, 0.2, 0.06, 0, 0, 0, 0.35); b.box(0.5, 0.05, 0.12, 0xF6F6F2, -0.2, 0.06, 0, 0, 0, -0.35); b.box(0.24, 0.1, 0.12, 0xE8E8E4, 0, 0, 0); const m = b.mesh(); m.scale.setScalar(2.2); scene.add(m); GULLS.push({ m, r: 18 + i * 5, y: 11 + (i % 3) * 3, w: 0.18 + (i % 2) * 0.07, ph: i * 0.9, cx: 6 + (i % 3) * 6, cz: 12 }); }

// ───────────────────────── camera path (spherical keys around a target; dn = degrees the target sits below the middle of the frame)
const youTg = (dx = 0, dy = 0.9, dz = 0) => t => [xYou(t) + dx, dy, zYou + dz];
const CAM = [
  { t: 0, tg: [2.0, 0.9, 2.0], d: 30, az: 236, el: 15, dn: 6 },                                         // frame 0: you mid-sweep facing us, your trail behind you, the beach to the sea
  { t: 1.4, tg: [1.7, 0.9, 2.0], d: 28.5, az: 238, el: 15, dn: 6 },
  { t: T.junk1 + 0.2, tg: youTg(2.2, 0.8, 0.5), d: 17, az: 246, el: 17, dn: 7, mv: 1 },               // "every beep is junk": your trail lights up behind you
  { t: T.turn, tg: youTg(2.0, 0.8, 0.5), d: 16, az: 242, el: 17, dn: 7 },
  { t: T.trading + 0.35, tg: [0, 5.2, 18], d: 40, az: 196, el: 13, dn: 2, mv: 3 },                    // the turn: the chart rises out of the wet sand
  { t: T.why - 0.05, tg: [0.4, 5.2, 18], d: 39, az: 192, el: 13, dn: 2 },
  { t: T.b4 + 0.5, tg: youTg(-1.3, 0.2, 0.3), d: 8.6, az: 262, el: 36, dn: 14, mv: 3 },              // the reason: your coil over the ring and the tab, you facing us
  { t: T.number4, tg: youTg(-1.3, 0.2, 0.3), d: 8.2, az: 272, el: 36, dn: 14 },
  { t: T.b5 + 0.7, tg: [XR.x, 0, XR.z + 0.5], d: 40, az: 252, el: 62, dn: 10, mv: 1 },               // the sand turns see-through: dozens of tabs, one ring
  { t: T.rings5 + 0.4, tg: [XR.x, 0, XR.z + 0.5], d: 38, az: 246, el: 61, dn: 10 },
  { t: T.chart6 + 0.4, tg: [0, 5.0, 18], d: 38, az: 196, el: 16, dn: 3, mv: 3 },                       // on a chart: the ring flies to the bottom
  { t: T.b7 + 0.2, tg: [0, 5.0, 18], d: 37, az: 192, el: 16, dn: 3 },
  { t: T.tabs7 + 0.4, tg: [0, 5.0, 18], d: 36, az: 188, el: 16, dn: 3 },
  { t: T.rehook + 0.9, tg: [0, 3.0, 11], d: 58, az: 206, el: 30, dn: 6, mv: 1 },                       // rehook: up and back, the whole beach and the chart
  { t: T.b9 + 0.2, tg: [0, 3.2, 12], d: 53, az: 217, el: 29, dn: 6 },
  { t: T.three9 + 0.5, tg: [0, 3.2, 12], d: 51, az: 222, el: 29, dn: 6 },
  { t: T.b10 + 0.45, tg: youTg(-1.0, 0.7, 0.0), d: 11.5, az: 256, el: 20, dn: 8, mv: 3 },              // golden: three holes for one ring, you facing us
  { t: T.but10 + 0.12, tg: youTg(-1.0, 0.7, 0.0), d: 10.8, az: 264, el: 20, dn: 8 },
  { t: T.chart10 + 0.55, tg: [0, 5.2, 18], d: 37, az: 196, el: 15, dn: 3, mv: 3 },                     // on a chart: you bet big on every beep
  { t: T.b11 - 0.1, tg: [0, 5.2, 18], d: 36, az: 192, el: 15, dn: 3 },
  { t: T.b11 + 1.2, tg: youTg(0, 1.0, 0.5), d: 10.5, az: 188, el: 12, dn: 9, mv: 1 },                  // sunset: you turn to us with another pull tab, the sun over the sea
  { t: DUR + 0.4, tg: youTg(0, 1.0, 0.5), d: 9.8, az: 194, el: 12, dn: 9 },
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const d = lerp(a.d, b.d, u), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.010 * d, Math.sin(t * 1.3 + 1) * 0.007 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 1.4), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, labels, panels)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
const put = place;
const YMIN = 540;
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
const capEl = document.getElementById('cap'); let capIdx = -2;
function updateCaption(t) {
  let idx = -1; for (let i = 0; i < chunks.length; i++) if (t >= chunks[i].s && t < chunks[i].hide) { idx = i; break; }
  if (idx !== capIdx) { capIdx = idx; capEl.innerHTML = idx < 0 ? '' : chunks[idx].ws.map(w => `<span class="w${w.kw ? ' kw' : ''}">${w.t.replace(/&/g, '&amp;')}</span>`).join(''); }
  if (idx < 0) return;
  const c = chunks[idx], spans = capEl.children, cover = idx === 0 && t < c.ws[0].s - 0.05;
  c.ws.forEach((w, i) => { const nx = c.ws[i + 1]; const st = cover ? 'cur' : t < w.s - 0.05 ? 'fut' : (nx && t >= nx.s - 0.05) ? 'said' : 'cur'; const cl = 'w' + (w.kw ? ' kw' : '') + (st === 'cur' ? '' : ' ' + st); if (spans[i].className !== cl) spans[i].className = cl; });
}
const mark = l => l.replace(/\*([^*]+)\*/g, '<em>$1</em>');
{ const st = document.createElement('style'); st.textContent = `
.tag.gr{color:#0E2A1A;background:#2FD27F;border-color:#2FD27F;} .tag.rd{color:#fff;background:#E5483D;border-color:#E5483D;} .tag.gd{color:#2A1B00;background:#FFC83A;border-color:#FFC83A;}
.tag.sv{color:#1E242E;background:#D9DEE6;border-color:#D9DEE6;}
.pnl{width:900px;box-sizing:border-box;padding:24px 30px 22px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.pnl .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#FFD27A;} .pnl .t b{font:800 30px/1 'JBM',monospace;letter-spacing:0;color:#fff;margin:0 3px;vertical-align:-2px;}
.pnl .f{margin-top:16px;font:700 33px/1.2 'Figtree',sans-serif;color:#fff;} .pnl .f b{font:800 40px/1 'JBM',monospace;color:#FFC84A;margin:0 4px;} .pnl .f b.rd{color:#FF8A80;}
.pnl .src{margin-top:12px;font:500 19px/1.3 'Inter',sans-serif;letter-spacing:.03em;color:rgba(255,255,255,.62);white-space:normal;}
.scale{position:relative;margin:58px auto 4px;width:800px;height:64px;display:flex;gap:6px;}
.scale i{flex:1;border-radius:12px;background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.22);font:800 24px/60px 'JBM',monospace;font-style:normal;color:rgba(255,255,255,.55);}
.scale i.hl{background:#F7A600;border-color:#F7A600;color:#1C1300;}
.scale .pin{position:absolute;top:-58px;width:170px;margin-left:-85px;font:800 21px/1 'Inter',sans-serif;letter-spacing:.12em;text-transform:uppercase;}
.scale .pin span{display:inline-block;padding:9px 12px 8px;border-radius:10px;} .scale .pin.g span{background:#FFC83A;color:#2A1B00;} .scale .pin.s span{background:#D9DEE6;color:#1E242E;}
.scale .pin:after{content:'';display:block;margin:6px auto 0;width:0;height:0;border-left:11px solid transparent;border-right:11px solid transparent;border-top:13px solid currentColor;}
.scale .pin.s{top:auto;bottom:-60px;} .scale .pin.s:after{display:none;} .scale .pin.s:before{content:'';display:block;margin:0 auto 6px;width:0;height:0;border-left:11px solid transparent;border-right:11px solid transparent;border-bottom:13px solid currentColor;}
.pnl.rd .f{margin-top:74px;}
.scale .pin.g{color:#FFC83A;} .scale .pin.s{color:#D9DEE6;}
.dips{margin:18px auto 0;width:760px;line-height:0;white-space:normal;} .dips i{display:inline-block;width:64px;height:64px;border-radius:16px;margin:5px 5px;background:rgba(255,255,255,.07);border:2.5px solid rgba(255,255,255,.25);box-sizing:border-box;position:relative;vertical-align:top;}
.dips i:before{content:'';position:absolute;left:14px;right:14px;top:16px;bottom:22px;border-bottom:4px solid rgba(255,255,255,.5);border-left:4px solid rgba(255,255,255,.5);transform:skewX(-18deg);}
.dips i.au{background:rgba(255,200,58,.25);border-color:#FFC83A;} .dips i.au:before{border-color:#FFC83A;}
.dips i.bp{box-shadow:0 0 0 5px #F7A600,0 0 24px rgba(247,166,0,.9);} .dips i.x{background:#E5483D;border-color:#E5483D;} .dips i.ok{background:#FFC83A;border-color:#FFC83A;} .dips i.ok:before,.dips i.x:before{border-color:rgba(20,10,0,.55);}
.dips i em{position:absolute;left:-10px;right:-10px;bottom:-30px;font:800 17px/1 'Inter',sans-serif;font-style:normal;letter-spacing:.06em;color:#FFC83A;}
.res{margin-top:40px;font:700 30px/1.2 'Figtree',sans-serif;color:#fff;} .res b{font:800 36px/1 'JBM',monospace;margin:0 5px;} .res .g{color:#FFC83A;} .res .r{color:#FF8A80;}
`; document.head.appendChild(st); }
const subChip = TIM.sub ? mk('chip', TIM.sub) : null;
const youTag = mk('tag am', 'you');
const junkTag = mk('tag rd', 'pull tab ✕'), d2Tag = mk('tag rd', 'can ✕'), d3Tag = mk('tag rd', 'bottle cap ✕');
const trailTag = mk('tag grey', 'every hole: junk');
const turnChip = mk('chip am', 'your signals · the same junk');
const buyTags = TURN_BEEPS.map(() => mk('tag am', 'buy?'));
const sigTag = mk('tag am', 'your signal');
// S4: the detector's reading (Fisher F44 manual: pull tabs and many gold rings both register in 30-39)
const BANDS = ['1–19', '20–29', '30–39', '40–49', '50+'];
const readEl = mk('pnl rd', `<div class="t">the detector's reading</div><div class="scale">${BANDS.map(b => `<i>${b}</i>`).join('')}<div class="pin g" style="left:50%"><span>gold ring</span></div><div class="pin s" style="left:50%"><span>pull tab</span></div></div><div class="f">the <b>same</b> number</div><div class="src">Fisher F44 manual: newer pull tabs and many gold rings read 30–39</div>`);
const readBands = [...readEl.querySelectorAll('.scale i')], pinG = readEl.querySelector('.pin.g'), pinS = readEl.querySelector('.pin.s'), readF = readEl.querySelector('.f'), readSrc = readEl.querySelector('.src');
const scanTags = [mk('tag gd', 'gold ring'), mk('tag sv', 'pull tab')];
// S5: under the sand
const xrayChip = mk('chip', 'under the sand');
const junkMany = mk('tag sv', 'tabs · caps · foil'), ringOne = mk('tag gd', 'one ring');
// S6-S7: the chart
const chartChip = mk('chip', 'on a chart');
const bottomTag = mk('tag gd', 'the real bottom = the ring');
const tabTags = [0, 1, 2].map(() => mk('tag sv', 'pull tab'));
// S8: the rehook
const rehookChip = mk('chip am', 'your signal · right 9 in 10 ✓');
// S9: twenty dips, one real bottom, three beeps
const D20 = 20, GOLDI = 13, BEEPI = [4, GOLDI, 16];
const dipsEl = mk('pnl', `<div class="t">example · <b>1</b> dip in <b>20</b> is the bottom</div><div class="dips">${Array.from({ length: D20 }, (_, i) => `<i data-i="${i}">${i === GOLDI ? '<em>bottom</em>' : ''}</i>`).join('')}</div><div class="res"></div><div class="src">signal right 9 in 10 on every dip · Bayes' rule: right 32% when it beeps (odds.py)</div>`);
const dipTiles = [...dipsEl.querySelectorAll('.dips i')], dipRes = dipsEl.querySelector('.res'), dipSrc = dipsEl.querySelector('.src');
// S10: three holes, then bets
const dig3Tags = [mk('tag rd', 'tab ✕'), mk('tag rd', 'cap ✕'), mk('tag gd', 'ring ✓')];
const betTags = BET.map(() => mk('tag am', 'bet big'));
// S11
const anotherTag = mk('tag sv', 'another pull tab');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Example: 1 dip in 20 is the bottom; the signal catches 9 in 10 and fires on 1 ordinary dip in 10 (Bayes\' rule)\nDetector readings: Fisher F44 and CZ-3D manuals · How chance works, not a trading rule. Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };
const setHTML = (e, s) => { if (e.innerHTML !== s) e.innerHTML = s; };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.9, 0.01, 0.3), 1);
  // you
  { const youO = Math.max(win(t, -1, T.trading, 0.01, 0.2), win(t, T.b4 + 0.4, T.b5 + 0.3, 0.2, 0.2), win(t, T.b10 + 0.3, T.but10, 0.2, 0.2), win(t, T.b11 + 1.0, T.maybe1 + 0.2, 0.3, 0.2));
    const p = proj(xYou(t), 2.15, zYou), on = p[0] > 60 && p[0] < W - 60 && p[1] > 380 && p[1] < 1600; putW(youTag, p, on ? youO : 0, 1); }
  // the hook: the dig at 1.5 s, and the others' junk
  putW(junkTag, proj(TAB1.x, 1.3, TAB1.z), win(t, T.beat2 + 0.12, T.turn, 0.12, 0.25), pop(t, T.beat2 + 0.12), 640);
  putW(d2Tag, proj(D2.find.x, 1.3, D2.find.z), win(t, T.beat2 + 0.2, T.junk1 + 0.3, 0.12, 0.25), pop(t, T.beat2 + 0.2), 600);
  putW(d3Tag, proj(D3.find.x, 1.3, D3.find.z), win(t, T.beat2 + 0.28, T.junk1 + 0.3, 0.12, 0.25), pop(t, T.beat2 + 0.28), 560);
  putW(trailTag, proj(8.5, 1.0, 0), win(t, T.every1 + 0.3, T.turn + 0.2, 0.2, 0.25), pop(t, T.every1 + 0.3), 760);
  // the turn
  put(turnChip, W / 2, 472, win(t, T.trading - 0.05, T.why + 0.2, 0.2, 0.2), pop(t, T.trading - 0.05));
  TURN_BEEPS.forEach((b, i) => { const red = t > T.junk2 - 0.15; setTxt(buyTags[i], red ? 'junk ✕' : 'buy?'); setCls(buyTags[i], 'abs tag ' + (red ? 'rd' : 'am')); putW(buyTags[i], proj(cX(b.k), cY(b.k) - 1.6, CZ - 0.4), win(t, b.t + 0.05, T.why + 0.25, 0.12, 0.2), pop(t, b.t + 0.05), 600); });
  putW(sigTag, proj(cX(TURN_BEEPS[0].k), cY(TURN_BEEPS[0].k) + 2.2, CZ - 0.4), win(t, TURN_BEEPS[0].t, T.junk2 - 0.2, 0.15, 0.2), pop(t, TURN_BEEPS[0].t), 560);
  // S4: the reading
  { const o = win(t, T.gold4 - 0.15, T.b5 + 0.15, 0.25, 0.25), g = seg(t, T.gold4 + 0.15, T.gold4 + 0.4), s2 = seg(t, T.pull4 + 0.15, T.pull4 + 0.4);
    pinG.style.opacity = g.toFixed(2); pinS.style.opacity = s2.toFixed(2); readBands.forEach((e, i) => setCls(e, i === 2 && (g > 0.5) ? 'hl' : ''));
    readF.style.opacity = seg(t, T.same4, T.same4 + 0.3).toFixed(2); readSrc.style.opacity = seg(t, T.same4 + 0.2, T.same4 + 0.5).toFixed(2);
    put(readEl, W / 2, 700, o, pop(t, T.gold4 - 0.15)); }
  putW(scanTags[0], proj(SCAN.ring.x, 0.9, SCAN.ring.z), win(t, T.gold4 + 0.1, T.b5 + 0.1, 0.15, 0.2), pop(t, T.gold4 + 0.1), 1000);
  putW(scanTags[1], proj(SCAN.tab.x, 0.9, SCAN.tab.z), win(t, T.pull4 + 0.1, T.b5 + 0.1, 0.15, 0.2), pop(t, T.pull4 + 0.1), 1000);
  // S5: under the sand
  put(xrayChip, W / 2, 472, win(t, T.sand5, T.b6 + 0.1, 0.2, 0.2), pop(t, T.sand5));
  putW(junkMany, proj(XR.x - 4.5, 0.8, XR.z + 2.5), win(t, T.more5, T.b6 + 0.2, 0.15, 0.2), pop(t, T.more5), 700);
  { const r = BURIED[BURIED.ringIdx]; putW(ringOne, proj(r.x, 1.0, r.z), win(t, T.rings5 - 0.05, T.bottom6 - 0.2, 0.15, 0.2), pop(t, T.rings5 - 0.05), 700); }
  // S6-S7: the chart
  put(chartChip, W / 2, 472, win(t, T.chart6, T.rehook - 0.1, 0.2, 0.2), pop(t, T.chart6));
  putW(bottomTag, proj(cX(BOTTOM), cY(BOTTOM) - 1.9, CZ - 0.5), win(t, T.ring6 - 0.05, T.rehook + 0.3, 0.15, 0.2), pop(t, T.ring6 - 0.05), 600);
  [DIPS.filter(k => k !== BOTTOM)[1], DIPS.filter(k => k !== BOTTOM)[3], DIPS.filter(k => k !== BOTTOM)[5]].forEach((k, i) => { if (k == null) return place(tabTags[i], 0, 0, 0); putW(tabTags[i], proj(cX(k), cY(k) + 1.6, CZ - 0.5), win(t, T.tabs7 - 0.1 + i * 0.1, T.rehook + 0.2, 0.12, 0.2), pop(t, T.tabs7 - 0.1 + i * 0.1), 600); });
  // S8: the rehook
  put(rehookChip, W / 2, 412, win(t, T.right8 - 0.05, T.b9 + 0.2, 0.18, 0.2), pop(t, T.right8 - 0.05));
  // S9: the twenty dips
  { const o = win(t, T.dip9 - 0.1, T.b10 + 0.05, 0.25, 0.25), shown = Math.floor(c01((t - T.dip9) / 0.6) * D20 + 0.001);
    dipTiles.forEach((e, i) => { let cl = ''; if (i < shown && i === GOLDI && t > T.bottom9 - 0.1) cl = 'au'; if (BEEPI.includes(i) && t > T.still9 + 0.05 + BEEPI.indexOf(i) * 0.12) cl = (cl ? cl + ' ' : '') + 'bp'; if (BEEPI.includes(i) && t > T.wrong9 + 0.05) cl = i === GOLDI ? 'ok bp' : 'x bp'; e.style.opacity = i < shown ? 1 : 0.1; setCls(e, cl); });
    setHTML(dipRes, t < T.wrong9 + 0.05 ? '' : t < T.two9 + 0.1 ? 'it beeps <b>3</b> times' : `it beeps <b>3</b> times: <span class="g">ring <b>1</b></span> · <span class="r">junk <b>2</b></span>`);
    dipRes.style.opacity = (t < T.wrong9 + 0.05 ? 0 : 1).toFixed(2); dipSrc.style.opacity = seg(t, T.three9, T.three9 + 0.3).toFixed(2);
    put(dipsEl, W / 2, 760, o, pop(t, T.dip9 - 0.1)); }
  // S10: three holes, then bets on every beep
  DIG3.forEach((d, i) => putW(dig3Tags[i], proj(d.x, 1.2, d.z), win(t, d.t0 + 0.08, T.but10 + 0.1, 0.12, 0.2), pop(t, d.t0 + 0.08), 640));
  BET.forEach((b, i) => putW(betTags[i], proj(cX(b.k), cY(b.k) + 2.6, CZ - 0.8), win(t, b.t + 0.05, T.b11 + 0.1, 0.12, 0.2), pop(t, b.t + 0.05), 600));
  // S11: another pull tab
  putW(anotherTag, proj(xYou(t) + 0.56, 1.95, zYou - 0.42), win(t, T.pull11 - 0.25, DUR + 1, 0.2, 0.1) * (1 - seg(t, T.use - 0.2, T.use + 0.2)), pop(t, T.pull11 - 0.25), 1180);
  // the last card
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 860, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function placeDetectorist(o, x, z, face, yaw, t, ph = 0) {
  o.p.position.set(x, Math.abs(Math.sin(t * 2.6 + ph)) * 0.03, z); o.p.rotation.y = face; o.d.position.set(x, 0, z); o.d.rotation.y = face + yaw;
}
function updateItems(t) {
  for (const it of ITEMS) {
    const m = it.m; let vis = t >= it.t0 && t < it.t1, x = it.x, y = 0.08, z = it.z, sc = it.sc, ry = it.yaw;
    if (it.buried) {                                              // under the sand: shown inside the see-through circle; some fly to the chart
      const xo = win(t, T.sand5 - 0.1, T.tabs7 + 0.6, 0.6, 0.5); const f = FLY.find(q => q.it === it); vis = xo > 0.01 || (f && t > f.t0 && t < T.b10 - 0.1);
      sc = it.sc * (0.85 + 0.15 * Math.sin(t * 3 + it.k)) * Math.min(1, xo * 1.4 + (f && t > f.t0 ? 1 : 0)) * (it.kind === 'ring' ? 1 : 1); y = 0.1;
      if (f) { const u = eio(seg(t, f.t0, f.t0 + 0.75)); x = lerp(it.x, cX(f.k), u); z = lerp(it.z, CZ - 0.45, u); y = lerp(0.1, cY(f.k) - 0.85, u) + Math.sin(Math.PI * u) * 4; if (u > 0) { ry = it.yaw + u * 6; sc = it.sc * (it.kind === 'ring' ? 1.6 : 1.25) * chartOn(t) * Math.max(0.3, u); } }
    } else if (it.pop) { const u = seg(t, it.t0, it.t0 + 0.4); y = 0.08 + Math.sin(Math.PI * u) * 1.1 * (1 - u) + (it.lie ? 0 : 0); sc = it.sc * back(c01(u * 1.2)); if (it.t1 < 999) sc *= 1 - seg(t, it.t1 - 0.3, it.t1); }
    if (it.held) { const u = seg(t, it.t0, it.t0 + 0.55); x = xYou(t) + 0.56; y = lerp(0.1, 1.38, eo(u)) + 0.04 * Math.sin(t * 2); z = zYou - 0.42; sc = it.sc * eo(u); ry = 0.5 + 0.25 * Math.sin(t * 1.3); }
    if (it.kind === 'ring' && vis && !it.buried) ry = t * 1.4;
    m.visible = vis && sc > 0.002; if (!m.visible) continue;
    m.position.set(x, y + (it.kind === 'can' ? 0.12 : 0.03), z); m.rotation.set(0, ry, 0); m.scale.setScalar(sc);
  }
}
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  seaM.color.setRGB(lerp(0.18, 0.55, night * 2), lerp(0.62, 0.5, night * 2), lerp(0.78, 0.62, night * 2));
  updateFoam(t);
  // you and the others
  placeDetectorist(YOU, xYou(t), zYou, faceYou(t), yawYou(t), t, 0); youRing.position.set(xYou(t), 0.07, zYou); youRing.scale.setScalar(1 + 0.05 * Math.sin(t * 5));
  for (const d of [D2, D3]) placeDetectorist(d, dPos(d, t), d.z, d.face, dYaw(d, t), t, d.ph);
  // the tab you hold up at the end floats by your head
  // holes
  const xoH = win(t, T.sand5 - 0.1, T.tabs7 + 0.6, 0.6, 0.5);
  for (const h of HOLES) { const u = (h.t0 < -50 ? 1 : seg(t, h.t0, h.t0 + 0.3)) * (xoH > 0.02 && Math.hypot(h.x - XR.x, h.z - XR.z) < XR.R * 1.1 ? 0 : 1); h.a.visible = h.b.visible = u > 0.01; h.a.position.set(h.x, 0.045, h.z); h.b.position.set(h.x, 0.04, h.z); h.a.scale.setScalar(Math.max(0.01, u)); h.b.scale.setScalar(Math.max(0.01, u)); }
  updateItems(t);
  updateRings(t); updatePuffs(t); updateChart(t); updateChips(t);
  // x-ray circle
  { const xo = win(t, T.sand5 - 0.1, T.tabs7 + 0.6, 0.6, 0.5); xray.scale.setScalar(Math.max(0.001, XR.R * 1.08 * eo(xo))); xrayEdge.scale.setScalar(Math.max(0.001, XR.R * 1.08 * eo(xo))); xrayM.opacity = 0.62 * xo; xrayEdge.material.opacity = 0.9 * xo; xray.visible = xrayEdge.visible = xo > 0.002; }
  { const r = BURIED[BURIED.ringIdx], f = FLY.find(q => q.it === r), u = f ? eio(seg(t, f.t0, f.t0 + 0.75)) : 0; const o = Math.max(win(t, T.rings5 - 0.1, T.b10 - 0.2, 0.2, 0.4), 0); ringGlow.position.set(lerp(r.x, cX(BOTTOM), u), lerp(0.4, cY(BOTTOM), u), lerp(r.z, CZ - 0.6, u)); ringGlow.material.opacity = 0.9 * o * (t > T.b6 - 0.2 ? chartOn(t) : 1); ringGlow.scale.setScalar(3.2 + 0.4 * Math.sin(t * 4)); }
  // beach life
  KIDS.forEach((k, i) => { k.position.y = Math.abs(Math.sin(t * 3 + i * 1.7)) * 0.08; k.rotation.y = (i ? Math.PI : 0) + 0.2 * Math.sin(t * 1.5 + i); });
  { const P0 = BALLP[0].position, P1 = BALLP[1].position, cyc = 1.5, u = ((t / cyc) % 1 + 1) % 1, dir = Math.floor(t / cyc) % 2 === 0, a = dir ? P0 : P1, b = dir ? P1 : P0;
    ball.position.set(lerp(a.x, b.x, u), 1.6 + Math.sin(Math.PI * u) * 3.0, lerp(a.z, b.z, u)); ball.rotation.set(t * 3, t * 2, 0); BALLP.forEach((p, i) => { p.rotation.y = Math.atan2(-((i ? P0 : P1).z - p.position.z), (i ? P0 : P1).x - p.position.x); p.position.y = (dir === (i === 1) ? Math.max(0, Math.sin(Math.PI * c01((u - 0.82) / 0.18))) : 0) * 0.35; }); }
  WALKERS.forEach((p, i) => { const x = -26 + ((t * 1.05) % 60) + i * 1.0; p.position.set(x, Math.abs(Math.sin(t * 6 + i)) * 0.05, SHORE - 4.2 + i * 0.9); p.rotation.y = 0; });
  { const wx = -26 + ((t * 1.05) % 60); DOG.position.set(wx + 3 + 2.2 * Math.sin(t * 1.3), Math.abs(Math.sin(t * 9)) * 0.12, SHORE - 3.0 + 1.4 * Math.sin(t * 0.9)); DOG.rotation.y = -Math.atan2(1.4 * 0.9 * Math.cos(t * 0.9), 1.05 + 2.2 * 1.3 * Math.cos(t * 1.3)); }
  { const x = 62 - t * 2.6; JOG.position.set(x, Math.abs(Math.sin(t * 9)) * 0.1, 18.6); JOG.rotation.y = Math.PI; }
  SWIM.forEach(w => { w.m.position.y = -0.1 + Math.sin(t * 1.6 + w.ph) * 0.12; w.m.rotation.y = w.ph + t * 0.1; });
  GULLS.forEach(g => { const a = g.ph + t * g.w; g.m.position.set(g.cx + Math.cos(a) * g.r, g.y + Math.sin(t * 0.8 + g.ph) * 1.2, g.cz + Math.sin(a) * g.r * 0.6); g.m.rotation.set(0, -a - Math.PI / 2, Math.sin(t * 5 + g.ph) * 0.25); });
  BOATS.forEach((b, i) => { b.position.y = Math.sin(t * 0.9 + i) * 0.15; b.rotation.z = Math.sin(t * 0.7 + i) * 0.04; });

  setCamera(t);
  dome.position.copy(camera.position); stars.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(160, Math.max(22, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 400, camTg.y + sd[1] * 400, camTg.z + sd[2] * 400);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
// the trail's red flashes at "every beep is junk" are beeps too (red rings), and the tab you hold up at the end is an item that rises
ITEMS.filter(it => it.flash).forEach(it => BEEPS.push({ t: it.flash, x: it.x, z: it.z, col: 0xFF5A4E, big: 0.8 }));
const HELD = item('tab', 0, 0, T.pull11 - 0.35, 999, { held: 1, sc: 1.15 });
window.camCheck = () => {
  const boxes = SOLIDS.map(b => [b[0], b[1], b[2], b[3], 0, b[4], 'building']);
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', beeps: BEEPS.map(b => [r3(b.t), b.col === 0xF7A600 ? 'you' : b.col === 0xFF5A4E ? 'junk' : 'other', b.vert ? 'chart' : 'sand']).filter(b => b[0] > -0.5).sort((a, b) => a[0] - b[0]),
  digs: PUFFS.map(p => r3(p.t)).sort((a, b) => a - b), pops: ITEMS.filter(it => it.pop).map(it => [r3(it.t0), it.kind]).sort((a, b) => a[0] - b[0]),
  fly: FLY.map(f => [r3(f.t0), f.it.kind]).sort((a, b) => a[0] - b[0]), bets: BET.map(b => [r3(b.t), b.bad ? 'junk' : 'ring']), turnBeeps: TURN_BEEPS.map(b => r3(b.t)), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 40px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 33px Figtree', '700 30px Figtree', '800 22px Inter', '700 23px Inter', '800 21px Inter', '800 17px Inter', '800 24px JBM', '800 36px JBM'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
