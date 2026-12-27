// Wind at Your Back — episode 102 (turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a desert golf course (x runs east down the fairway from the tee, z runs south). Distances along the
// hole are drawn at 0.3 m a yard, so the green (450 yards) sits at x = 135 and the record ball stops at x = 154.5 (515 yards).
// Frame 0: the tee in bright sun, seen from behind: an older golfer (white cap, light blue shirt) holding his follow-through, his ball
// already high over the fairway with a white tracer, you (amber) and a caddie beside the tee, a gallery along the ropes, flags and wind
// streaks blowing down the hole. At 1.5 s the ball lands on the far green and runs on past it; the yardage marks light up (100 ... 400,
// 450, 515: longest ever) and the gallery cheers. "64-year-old": the camera comes round to him. At the turn a price chart rises behind the
// gallery. Why: a wind of about 25 mph at his back (the streaks pour past him), and on a flat 450-yard hole the ball ran past the green
// (a replay, seen from high behind the tee). In trading the wind is the market: the chart rises, every buy (amber dots) gets a push, you hit
// your own long drive and win seven of ten. A ball machine marked RANDOM wins seven in ten in the same wind. Then the wind turns: his
// drive into it stops at 250 yards (no record), the chart falls, your seven wins become three. At sunset you stand with the wind behind you.
import * as THREE from 'three';
import { SKIN, MAT, rng, GB, person, palm, house, armsUp } from './kit.js';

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
const R = rng(20261228);
const OPEN = Object.assign({ words: 'record', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                    // the second event: the record ball lands on the far green and runs on; the gallery cheers
  longest1: wt(1, 'longest') - 0.1, drive1: wt(1, 'drive') - 0.1, golf1: wt(1, 'golf') - 0.1, came1: wt(1, 'came') - 0.1, old1: wt(1, '64-year-old') - 0.1,
  turn: S(2) - 0.05, trades2: wt(2, 'trades') - 0.1, hit2: wt(2, 'hit') - 0.1, same2: wt(2, 'same') - 0.1, way2: wt(2, 'way') - 0.1,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, wind4: wt(4, 'wind') - 0.1, n25: wt(4, '25') - 0.1, miles4: wt(4, 'miles') - 0.1, back4: wt(4, 'back') - 0.1,
  b5: S(5) - 0.05, flat5: wt(5, 'flat') - 0.1, yard5: wt(5, '450-yard') - 0.1, hole5: wt(5, 'hole') - 0.1, ball5: wt(5, 'ball') - 0.1, rolled5: wt(5, 'rolled') - 0.1, past5: wt(5, 'past') - 0.1, green5: wt(5, 'green') - 0.1,
  b6: S(6) - 0.05, trading6: wt(6, 'trading') - 0.1, wind6: wt(6, 'wind') - 0.1, market6: wt(6, 'market') - 0.1,
  b7: S(7) - 0.05, rises7: wt(7, 'rises') - 0.1, every7: wt(7, 'every') - 0.1, buy7: wt(7, 'buy') - 0.1, push7: wt(7, 'push') - 0.1,
  rehook: S(8) - 0.05, win8: wt(8, 'win') - 0.1, seven8: wt(8, 'seven') - 0.1, ten8: wt(8, 'ten') - 0.1, feels8: wt(8, 'feels') - 0.1, skill8: wt(8, 'skill') - 0.1,
  b9: S(9) - 0.05, rising9: wt(9, 'rising') - 0.1, month9: wt(9, 'month') - 0.1, random9: wt(9, 'random') - 0.1, buys9: wt(9, 'buys') - 0.1, seven9: wt(9, 'seven') - 0.1, ten9: wt(9, 'ten') - 0.1, too9: wt(9, 'too') - 0.1,
  b10: S(10) - 0.05, turn10a: wt(10, 'Turn', 0) - 0.1, wind10: wt(10, 'wind') - 0.1, around10: wt(10, 'around') - 0.1, no10: wt(10, 'no') - 0.1, record10: wt(10, 'record') - 0.1,
  turn10b: wt(10, 'Turn', 1) - 0.1, market10: wt(10, 'market') - 0.1, seven10: wt(10, 'seven') - 0.1, wins10: wt(10, 'wins') - 0.1, three10: wt(10, 'three') - 0.1,
  b11: S(11) - 0.05, maybe1: wt(11, 'Maybe', 0) - 0.1, good11: wt(11, 'good') - 0.1, maybe2: wt(11, 'Maybe', 1) - 0.1, wind11: wt(11, 'wind') - 0.1, back11: wt(11, 'back') - 0.1,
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
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 220, 1400);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.3, 3200);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3; sun.shadow.camera.near = 1; sun.shadow.camera.far = 900; scene.add(sun, sun.target);

const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, star, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, star, glow, az, el, orb: hx(orb), orbS });
const PRE = {        // the sun stands west-south-west, behind the usual cameras (they look east down the hole, or north at the tee)
  DAY: P(0x2E86D6, 0x8FCBF2, 0xF2EEE4, 0xE6E4DA, 0xFFF3DA, 3.5, 0xD2EBFF, 0xD8B888, 1.75, 0, 0, 300, 52, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFDDA6, 0xF6D3A4, 0xFFCB80, 3.3, 0xE8D4B4, 0xC89A62, 1.65, 0, 0.1, 292, 28, 0xFFE0A0, 44),
  SUNSET: P(0x3A4290, 0xE88E7A, 0xFFC172, 0xF2AE80, 0xFFA868, 3.0, 0xCFAACB, 0xA2735A, 1.75, 0.02, 0.3, 250, 12, 0xFFB868, 30),
};
const SKY = [[0, 'DAY'], [T.b10 - 0.5, 'DAY'], [T.b10 + 1.2, 'GOLDEN'], [T.b11 - 0.2, 'GOLDEN'], [T.b11 + 1.6, 'SUNSET'], [DUR + 1, 'SUNSET']];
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
const _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _c = new THREE.Color(), _e = new THREE.Euler();
const RED = new THREE.Color(0xFF5A4E), GREEN = new THREE.Color(0x3BE08E), WHITE = new THREE.Color(0xFFFFFF), AMB = new THREE.Color(0xF7A600);

// ───────────────────────── the course
const YD = 0.3, GX = 135, REST = 515 * YD;                     // 0.3 m a yard: the green's centre at 450 yards, the record ball's rest at 515
const flat = (w, d, col, x, z, y) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: col })); m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m; };
const disc = (r, col, x, z, y, sx = 1, sz = 1) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: col })); m.position.set(x, y, z); m.scale.set(sx, 1, sz); m.receiveShadow = true; scene.add(m); return m; };
flat(4000, 4000, 0xE4CC98, 0, 0, 0);                                        // desert
flat(215, 34, 0x8BB45A, 72, 0, 0.012);                                      // the rough
flat(150, 14, 0x63C24E, 82, 0, 0.022);                                      // the fairway, from 10 to 160
for (let k = 0; k < 19; k += 2) flat(8, 14, 0x71CC5C, 10 + 4 + k * 8, 0, 0.026);   // mowing stripes
flat(10, 9, 0x6FCF58, 0, -0.4, 0.03);                                       // the tee box
flat(10.6, 9.6, 0x5DB548, 0, -0.4, 0.027);
disc(9.8, 0x6CC85A, GX, 0, 0.034); disc(8.4, 0x7BD866, GX, 0, 0.038);       // fringe and green
disc(1, 0xF1E2B8, GX - 11, 9.8, 0.04, 4.2, 2.4); disc(1, 0xF1E2B8, GX + 10, -10.5, 0.04, 3.6, 2.2); disc(1, 0xF1E2B8, 78, -10.6, 0.04, 4.6, 2.2); disc(1, 0xF1E2B8, 104, 10.4, 0.04, 3.8, 2.0);
flat(215, 2.6, 0xC9C3B6, 72, 19.5, 0.03);                                   // cart path
flat(60, 32, 0x8BB45A, -20, -24, 0.011);                                    // grass round the clubhouse
const SOLIDS = [];
const world = new GB();
// the cup and pin (the flag itself moves with the wind, below)
world.cyl(0.3, 0.3, 0.02, 10, 0x2A2E36, GX + 1, 0.04, -0.6);
// yardage posts on the south edge of the fairway: 100, 200, 300, 400 yards
const POSTS = [100, 200, 300, 400].map((y, i) => { const x = y * YD; world.cyl(0.12, 0.14, 1.6, 8, 0xF6F4EE, x, 0.8, 7.6); world.box(0.5, 0.5, 0.5, [0xE8473C, 0xF6F4EE, 0x3F86C8, 0xF2C14E][i], x, 1.75, 7.6); return x; });
// tee markers
for (const z of [-3.9, 4.0]) world.ball(0.12, 1, 0xE8473C, 2.8, 0.12, z);
// golf carts: a white body, a green roof on four posts
function cart(b, x, z, ry) { const c = Math.cos(ry), s = Math.sin(ry); const P = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c];
  const [cx, cz] = P(0, 0); b.box(2.4, 0.7, 1.3, 0xF4F1EA, cx, 0.75, cz, 0, ry, 0); b.box(0.9, 0.6, 1.25, 0xE8E4DA, ...(() => { const [a, d] = P(-0.1, 0); return [a, 1.35, d]; })(), 0, ry, 0);
  for (const [dx, dz] of [[-0.95, -0.55], [-0.95, 0.55], [0.6, -0.55], [0.6, 0.55]]) { const [px, pz] = P(dx, dz); b.cyl(0.04, 0.04, 1.3, 5, 0x5A5F66, px, 1.75, pz); const [wx, wz] = P(dx * 1.05, dz * 1.08); b.cyl(0.28, 0.28, 0.2, 10, 0x22262E, wx, 0.28, wz, Math.PI / 2, ry, 0); }
  const [rx, rz] = P(-0.18, 0); b.box(2.0, 0.08, 1.45, 0x2F8A52, rx, 2.42, rz, 0, ry, 0); }
cart(world, -13, -8.5, 0); cart(world, -16, 7.5, 0.3); cart(world, GX + 16, 14, 2.6);
// the gallery ropes: posts and a rope along the tee's north side, both sides of the fairway, round the back of the green
function rope(b, x0, z0, x1, z1, step = 2.5) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / step)); for (let k = 0; k <= n; k++) { const u = k / n; b.cyl(0.04, 0.05, 1.0, 5, 0xF6F4EE, lerp(x0, x1, u), 0.5, lerp(z0, z1, u)); }
  const ang = Math.atan2(z1 - z0, x1 - x0); b.box(L, 0.04, 0.04, 0xD8302C, (x0 + x1) / 2, 0.92, (z0 + z1) / 2, 0, -ang, 0); }
rope(world, -9, -5.0, 7, -5.0); rope(world, 13, -9.6, 82, -9.6); rope(world, 13, 9.6, 82, 9.6); rope(world, GX - 16, -12.6, GX + 18, -12.6); rope(world, GX - 16, 12.6, GX + 18, 12.6);
// the clubhouse and a pro shop, west of the tee
scene.add(world.mesh());
{ const ch = house(24, 6.5, 13, { rand: rng(4), color: 0xF2E6D0, roof: 0xC8734A, front: 1 }); ch.position.set(-36, 0, -24); ch.rotation.y = Math.PI / 2; scene.add(ch); SOLIDS.push([-43, -29, -36, -12, 10]);
  const sh = house(12, 4.6, 9, { rand: rng(6), color: 0xEADCC8, roof: 0xB8643C, front: 1 }); sh.position.set(-36, 0, 32); sh.rotation.y = Math.PI / 2; scene.add(sh); SOLIDS.push([-41, -31, 26, 38, 8]); }
// palms along the hole, saguaro cacti in the desert beyond the rough, mountains on the horizon
{ const pr = rng(44); for (let k = 0; k < 17; k++) for (const sd of [-1, 1]) { const m = palm(8 + pr() * 5, pr), x = -18 + k * 12 + pr() * 5; m.position.set(x, 0, sd * (21 + pr() * 4)); if (sd > 0 && x < 28) continue; scene.add(m); }
  for (let k = 0; k < 8; k++) { const m = palm(9 + pr() * 4, pr); m.position.set(GX + 22 + pr() * 18, 0, -18 + k * 5 + pr() * 2); scene.add(m); }
  for (let k = 0; k < 6; k++) { const m = palm(8 + pr() * 4, pr); m.position.set(-30 + pr() * 14, 0, -30 - k * 3.5); scene.add(m); } }
{ const cr = rng(71), cb = new GB(); for (let k = 0; k < 26; k++) { const x = -40 + cr() * 230, z = (cr() < 0.5 ? -1 : 1) * (32 + cr() * 40), h = 3 + cr() * 3.5;
    cb.cyl(0.35, 0.42, h, 7, 0x4F8E4A, x, h / 2, z); const a = h * (0.45 + cr() * 0.2); cb.cyl(0.22, 0.22, 1.0, 6, 0x4F8E4A, x + 0.6, a, z, 0, 0, Math.PI / 2); cb.cyl(0.22, 0.25, 1.3, 6, 0x4F8E4A, x + 1.05, a + 0.6, z);
    if (cr() < 0.6) { cb.cyl(0.2, 0.2, 0.8, 6, 0x4F8E4A, x - 0.5, a + 0.4, z, 0, 0, Math.PI / 2); cb.cyl(0.2, 0.22, 1.0, 6, 0x4F8E4A, x - 0.85, a + 0.9, z); } }
  scene.add(cb.mesh()); }
{ const mr = rng(83), mb = new GB(); const MC = [0xC08F6C, 0xB07E66, 0xCFA07A, 0xA47664];
  for (let k = 0; k < 70; k++) { const a = (k / 70) * Math.PI * 2 + mr() * 0.08, r = 700 + mr() * 300, h = 22 + mr() * 38, w = 110 + mr() * 140; mb.cone(w, h, 5 + (k % 3), MC[k % 4], Math.cos(a) * r + 60, h / 2 - 3, Math.sin(a) * r, 0, mr() * 3, 0); }
  for (let k = 0; k < 9; k++) { const a = -0.5 + k * 0.12, r = 820 + mr() * 120, h = 14 + mr() * 10, x = Math.cos(a) * r + 60, z = Math.sin(a) * r; mb.box(70 + mr() * 60, h, 50 + mr() * 30, 0xC9946C, x, h / 2, z, 0, a, 0); mb.box(74 + mr() * 50, 2.5, 52, 0xD8A87E, x, h, z, 0, a, 0); }
  const m = mb.mesh(); m.castShadow = false; scene.add(m); }

// ───────────────────────── the wind: streaks that pour down the hole, flags, a windsock
// windDir(t): +1 blows east (behind the tee shot), -1 blows back at the tee. It turns on "Turn the wind around" and is behind you again at the end.
const windDir = t => t < T.wind10 - 0.1 ? 1 : t < T.b11 + 0.3 ? lerp(1, -1, eio(seg(t, T.wind10 - 0.1, T.wind10 + 0.6))) : lerp(-1, 1, eio(seg(t, T.b11 + 0.3, T.b11 + 1.4)));
// the wind's tint: white, then green when it becomes the market, red when it turns, warm white at sunset
function windCol(t, out) { const g = win(t, T.wind6 - 0.2, T.b9 + 0.2, 0.4, 0.6) * (1 - seg(t, T.b9, T.b9 + 0.4)), r = win(t, T.wind10, T.b11 + 0.4, 0.4, 0.8);
  out.setRGB(1, 1, 1).lerp(_c.setRGB(0.55, 1.0, 0.7), g).lerp(_c.setRGB(1.0, 0.5, 0.45), r); return out; }
const STREAK_N = 240, SR_ = rng(17);
const STREAKS = Array.from({ length: STREAK_N }, (_, i) => ({ x0: SR_() * 260 - 40, y: 0.6 + Math.pow(SR_(), 1.6) * 13, z: (SR_() * 2 - 1) * (i < 120 ? 9 : 26), L: 3 + SR_() * 6, v: 9 + SR_() * 6, ph: SR_() * 6.28 }));
const streakM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false });
const streakI = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.07, 0.07), streakM, STREAK_N); streakI.frustumCulled = false; scene.add(streakI);
// the wind's travelled distance, integrated frame by frame so the streaks slow, stop and come back smoothly when it turns
const WX = []; { let x = 0; for (let f = -60; f <= Math.ceil((DUR + 1) * 30); f++) { WX.push(x); x += windDir(f / 30) / 30; } }
const windAt = t => { const f = Math.max(0, Math.min(WX.length - 1, Math.round(t * 30) + 60)); return WX[f]; };
function updateStreaks(t) {
  const d = windDir(t), strong = 1 + 0.8 * win(t, T.b4, T.b5 + 0.2, 0.5, 0.6), wx = windAt(t);
  const big = Math.max(win(t, T.b4, T.b5 + 0.2, 0.5, 0.6), win(t, T.wind10 - 0.1, T.turn10b + 0.3, 0.4, 0.5));
  streakM.opacity = (0.38 + 0.32 * big) * (1 - 0.4 * win(t, T.b5 + 0.3, T.b6 - 0.2, 0.5, 0.5)) * (0.55 + 0.45 * seg(t, T.turn, T.b4)); windCol(t, streakM.color);
  for (let i = 0; i < STREAK_N; i++) { const s = STREAKS[i]; let x = ((s.x0 + wx * s.v * strong + 40) % 260 + 260) % 260 - 40; const y = s.y + Math.sin(t * 1.3 + s.ph) * 0.3, z = s.z + Math.sin(t * 0.7 + s.ph) * 0.6;
    _p.set(x, y, z); const D = camera.position.distanceTo(_p), th = Math.max(1, D * 0.03) * (1 + 0.5 * big), near = c01((D - 6) / 10); _q.setFromEuler(_e.set(0, 0, Math.sin(t * 2 + s.ph) * 0.04)); _s.set(s.L * (0.7 + 0.3 * Math.abs(d)) * near + 0.001, th * near + 0.001, th * near + 0.001); streakI.setMatrixAt(i, _m4.compose(_p, _q, _s)); }
  streakI.instanceMatrix.needsUpdate = true;
}
// arrows on the fairway: flat chevrons sliding with the wind when it matters (the wind at his back; the wind turned; the end)
const ARROW_N = 16, arrowI = new THREE.InstancedMesh((() => { const b = new GB(); b.box(2.6, 0.05, 0.5, 0xFFFFFF, -0.9, 0, 0.75, 0, 0.6, 0); b.box(2.6, 0.05, 0.5, 0xFFFFFF, -0.9, 0, -0.75, 0, -0.6, 0); return b.geo(); })(), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }), ARROW_N); arrowI.frustumCulled = false; scene.add(arrowI);
function updateArrows(t) { const o = Math.max(win(t, T.wind4 - 0.1, T.b5 + 0.2, 0.4, 0.5), win(t, T.wind10, T.turn10b + 0.2, 0.3, 0.4), 0.7 * win(t, T.wind11 - 0.6, DUR + 1, 0.5, 0.1)); arrowI.visible = o > 0.01; if (!arrowI.visible) return;
  arrowI.material.opacity = 0.75 * o; windCol(t, arrowI.material.color); const d = windDir(t), wx = windAt(t), ang = Math.acos(Math.max(-1, Math.min(1, d)));
  for (let i = 0; i < ARROW_N; i++) { const x = (((i * 9 + wx * 11) % 144) + 144) % 144 - 4, z = (i % 2 ? 1.6 : -1.6) + (i % 3 - 1) * 0.8; _p.set(x, 0.07, z); _q.setFromEuler(_e.set(0, ang, 0)); _s.setScalar(1.3); arrowI.setMatrixAt(i, _m4.compose(_p, _q, _s)); }
  arrowI.instanceMatrix.needsUpdate = true; _q.identity(); }
// flags: tall tournament flags by the tee and the pin flag; each cloth hangs from its pole and points down the wind, fluttering
const FLAGS = [];
function flagPole(x, z, h, col, w = 1.7, hgt = 1.0) { const b = new GB(); b.cyl(0.06, 0.08, h, 6, 0xE8E6E0, 0, h / 2, 0); b.ball(0.12, 1, 0xD8B040, 0, h + 0.08, 0); const pole = b.mesh(); pole.position.set(x, 0, z); scene.add(pole);
  const g = new THREE.Group(); g.position.set(x, h - hgt / 2 - 0.05, z); scene.add(g);
  const segs = []; for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(w / 4 + 0.02, hgt, 0.04), new THREE.MeshLambertMaterial({ color: col })); m.castShadow = true; g.add(m); segs.push(m); }
  FLAGS.push({ g, segs, w, ph: x * 0.37 + z }); }
flagPole(-6, -6.8, 7.5, 0xE8473C); flagPole(6.5, -6.8, 7.5, 0xF2C14E); flagPole(13, 5.8, 7.5, 0x3F86C8); flagPole(13, -5.8, 7.5, 0x2FA39A);
flagPole(GX + 1, -0.6, 3.25, 0xF7D23A, 1.1, 0.7);                          // the pin flag
flagPole(GX - 18, -13.8, 7, 0xE8473C); flagPole(GX + 18, 13.8, 7, 0x3F86C8);
function updateFlags(t) { const d = windDir(t), ang = Math.acos(Math.max(-1, Math.min(1, d)));   // 0 when it blows east, pi when it blows back
  for (const f of FLAGS) { f.g.rotation.y = ang * (f.ph > 0 ? 1 : -1); f.segs.forEach((m, k) => { const a = Math.sin(t * 9 + f.ph - k * 0.9) * 0.18 * (k + 1) / 4; m.position.set((k + 0.5) * f.w / 4, 0, Math.sin(t * 9 + f.ph - k * 0.9) * 0.08 * k); m.rotation.y = a; }); } }
const SOCK = (() => { const b = new GB(); b.cyl(0.06, 0.07, 5.5, 6, 0xE8E6E0, 0, 2.75, 0); const pole = b.mesh(); pole.position.set(12, 0, -9.5); scene.add(pole);
  const s = new GB(); for (let k = 0; k < 5; k++) s.cyl(0.34 - k * 0.05, 0.38 - k * 0.05, 0.42, 10, k % 2 ? 0xF6F4EE : 0xF28C30, 0.24 + k * 0.42, 0, 0, 0, 0, Math.PI / 2);
  const m = s.mesh(); m.position.set(12, 5.2, -9.5); scene.add(m); return m; })();

// ───────────────────────── people: golfers (a figure and a club on a swing pivot), a caddie, the gallery
function clubMesh() { const b = new GB(); b.cyl(0.026, 0.024, 0.26, 6, 0x22262E, 0, -0.1, 0); b.cyl(0.014, 0.014, 0.86, 5, 0xC9CED6, 0, -0.66, 0); b.box(0.16, 0.08, 0.08, 0x3A3F4A, 0.05, -1.11, 0); return b.mesh(); }
function golfer(o) { const p = person(o); scene.add(p); const tilt = new THREE.Group(), swing = new THREE.Group(); tilt.add(swing); swing.add(clubMesh()); scene.add(tilt); const arms = armsUp(o.robe, o.skin); scene.add(arms); return { p, tilt, swing, arms }; }
// swing angle about the target line: 0 at address, negative going back, positive in the follow-through
function swingAng(t, hits) {
  let a = 0;
  for (const h of hits) { const k = t - h; if (k < -1.0) continue; if (k < -0.3) a = lerp(0, -2.35, eio(seg(k, -1.0, -0.3))); else if (k < 0) a = lerp(-2.35, 0, Math.pow(seg(k, -0.3, 0), 2)); else a = k < 0.28 ? lerp(0, 2.55, eo(seg(k, 0, 0.28))) : lerp(2.55, 2.2, seg(k, 0.28, 1.6)); }
  return a;
}
// the older golfer: light blue shirt, white cap. His ball sits at (0, 0, -1.0); he stands north of it facing south, the hole on his left.
const OG = golfer({ robe: 0x8FC3E8, skin: SKIN[3], hat: 0xF8F6F0 });
const OG_POS = [0, -1.85], OG_HITS = [-0.2, null];            // the record drive (before frame 0), and the drive into the wind (set below)
// you: amber, a ring on the grass and a tag. You watch from beside the tee, then step up to your own ball and hit, then face us.
const YOU = golfer({ robe: 0xF7A600, skin: SKIN[2], short: 0x2A1E16 });
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.15, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.85, toneMapped: false, depthWrite: false })); scene.add(youRing);
const YOU_A = [-0.8, 2.9], YOU_B = [0, 1.75];                    // watching; at your ball (0, 0, 2.6)
const YOU_HIT = T.buy7 - 0.05;
const youPos = t => { const u = eio(seg(t, T.b6 + 0.3, T.b7 + 0.2)); return [lerp(YOU_A[0], YOU_B[0], u), lerp(YOU_A[1], YOU_B[1], u)]; };
// facing: rotation.y = a faces (cos a, -sin a); a camera at azimuth az is faced by a = az - 90 degrees
const youFace = t => t < T.b6 + 0.3 ? 0 : t < YOU_HIT + 1.4 ? lerp(0, -Math.PI / 2, eio(seg(t, T.b6 + 0.3, T.b7 + 0.2))) : t < T.b11 + 0.4 ? lerp(-Math.PI / 2, -1.92, eio(seg(t, YOU_HIT + 1.4, YOU_HIT + 2.0))) : lerp(-1.92, -0.16, eio(seg(t, T.b11 + 0.3, T.b11 + 1.5)));
// the caddie with a bag, a playing partner, the gallery
const CAD = person({ robe: 0xF4F1EA, skin: SKIN[1], hat: 0x2A2E36 }); CAD.position.set(-1.0, 0, -2.95); CAD.rotation.y = 0.15; scene.add(CAD);
{ const b = new GB(); b.cyl(0.2, 0.22, 0.95, 8, 0x8A2E2E, 0, 0.5, 0); for (let k = 0; k < 4; k++) b.box(0.08, 0.14, 0.12, 0x3A3F4A, -0.06 + k * 0.05, 1.05, -0.06 + (k % 2) * 0.1); const m = b.mesh(); m.position.set(-1.25, 0, -3.55); m.rotation.z = 0.18; scene.add(m); }
const P2 = person({ robe: 0x2F4F8F, skin: SKIN[4], hat: 0xE8473C }); P2.position.set(-3.6, 0, -4.1); P2.rotation.y = -0.2; scene.add(P2);
const CROWD = [];
{ const cr = rng(29), COLS = [0xE85D75, 0x3F86C8, 0x2FA39A, 0xF2C14E, 0x7A4FA0, 0xD9664A, 0x4C9A62, 0xF6F1E6, 0x3B4A9A, 0xE09A2B];
  const add = (x, z, face) => { const o = { robe: COLS[Math.floor(cr() * COLS.length)], skin: SKIN[Math.floor(cr() * 5)], s: 0.94 + cr() * 0.1 }; if (cr() < 0.4) Object.assign(o, { bigHat: 1, hat: [0xF6EFE2, 0xE8D8B0, 0xF2C14E][Math.floor(cr() * 3)] }); else if (cr() < 0.6) o.short = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x8A8A8A][Math.floor(cr() * 4)]; else o.hat = [0xF8F6F0, 0x2A2E36, 0xE8473C][Math.floor(cr() * 3)];
    const p = person(o); p.position.set(x, 0, z); p.rotation.y = face; scene.add(p); const a = armsUp(o.robe, o.skin); a.position.copy(p.position); a.rotation.y = face; scene.add(a); CROWD.push({ p, a, x, z, ph: cr() * 6, cheerShift: cr() * 0.25 }); };
  for (let k = 0; k < 13; k++) add(-8.3 + k * 1.25, -6.0 - (k % 2) * 1.2, -1.2 + cr() * 0.5);                       // behind the tee rope, facing the tee and the hole
  for (let k = 0; k < 15; k++) { const x = 15 + k * 4.6 + cr() * 1.5; add(x, -10.6 - cr() * 0.8, -1.3 + cr() * 0.4); add(x + 1.8, 10.6 + cr() * 0.8, 1.3 - cr() * 0.4); }   // along the fairway ropes
  for (let k = 0; k < 9; k++) { const x = GX - 14 + k * 3.8 + cr(); add(x, -13.6 - cr(), -1.6 + cr() * 0.5); add(x + 1.5, 13.6 + cr(), 1.6 - cr() * 0.5); } }   // round the green
const CHEERS = [[T.beat2 + 0.05, 1.6], [REST_T(), 1.4], [YOU_HIT + 2.0, 1.2]];
function REST_T() { return 1.5 + 0.4 + 1.0; }

// ───────────────────────── balls: flights with a tracer, a hop and a roll
// F: t0 (struck), x0, z0, land (first bounce), fly (seconds in the air), apex, hop (x after one hop), hopT, rest, rollT, col, trailOff, drift
const FL = [];
function flight(o) { const F = Object.assign({ z0: 0, drift: 0, hop: null, hopT: 0.4, hopH: 1.3, rollT: 1.0, col: 0xFFFFFF, trailOff: 999, sc: 1, show: 999 }, o); if (F.hop == null) F.hop = F.land + (F.rest - F.land) * 0.4;
  F.ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24 * F.sc, 1), new THREE.MeshLambertMaterial({ color: 0xFFFFFF, emissive: 0x666666 })); F.ball.castShadow = true; scene.add(F.ball);
  F.trail = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.09 * F.sc, 0.09 * F.sc), new THREE.MeshBasicMaterial({ color: F.col, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false }), 44); F.trail.frustumCulled = false; scene.add(F.trail);
  F.glow = glowSprite(F.col === 0xFFFFFF ? 0xFFFFFF : F.col, 1, 0); F.flashS = glowSprite(F.col === 0xFFFFFF ? 0xFFF6D8 : F.col, 1, 0);
  FL.push(F); return F; }
function fpos(F, tau) {                                         // position along the flight, tau seconds after the strike
  if (tau < F.fly) { const u = tau / F.fly; return [F.x0 + (F.land - F.x0) * (1 - Math.pow(1 - u, 1.18)), 0.12 + F.apex * Math.sin(Math.PI * Math.pow(u, 0.9)) * (1 - 0.1 * u), F.z0 + F.drift * Math.sin(Math.PI * u * 0.5)]; }
  const zf = F.z0 + F.drift; let k = tau - F.fly;
  if (k < F.hopT) { const u = k / F.hopT; return [lerp(F.land, F.hop, u), 0.12 + F.hopH * Math.sin(Math.PI * u), zf]; }
  k -= F.hopT; const u = c01(k / F.rollT); return [lerp(F.hop, F.rest, eo(u)), 0.12, zf];
}
// the record drive: struck before frame 0, lands on the green at 1.5 s, one hop, runs on past the green to 515 yards
const F0 = flight({ flash: 1, t0: OG_HITS[0], x0: 0.2, z0: -1.0, land: GX - 2, fly: 1.5 - OG_HITS[0], apex: 11, hop: GX + 5.5, hopT: 0.4, hopH: 1.4, rest: REST, rollT: 1.0, trailOff: T.turn + 0.6, drift: 0.6 });
// the replay (S5): the same drive again, seen from high behind the tee
const F1 = flight({ flash: 1, t0: T.flat5, x0: 0.2, z0: -1.0, land: GX - 2, fly: 2.0, apex: 15, hop: GX + 5.5, hopT: 0.4, hopH: 1.4, rest: REST, rollT: 1.2, trailOff: T.wind6, drift: 0.6, show: T.b6 + 0.4 });
// your drive (S7): long, with the wind
const F2 = flight({ flash: 1, t0: YOU_HIT, x0: 0.2, z0: 2.6, land: 116, fly: 2.1, apex: 13, hopH: 1.0, rest: 126, rollT: 0.9, col: 0xF7A600, trailOff: T.b9 + 0.4, drift: -0.4, show: T.b10 });
// the ball machine (S9): ten random balls, seven carried long by the wind, three short
const MACH = { x: 4.2, z: 3.6 };
const MSHOTS = [1, 1, 0, 1, 1, 0, 1, 1, 0, 1].map((good, i) => { const mr = rng(300 + i); const land = good ? 84 + mr() * 30 : 34 + mr() * 18; return flight({ t0: T.rising9 + 0.05 + i * 0.15, x0: MACH.x + 0.6, z0: MACH.z + (mr() - 0.5) * 1.2, land, fly: 1.1 + mr() * 0.2, apex: good ? 9 + mr() * 3 : 5 + mr() * 2, hopH: 0.5, hopT: 0.25, rest: land + (good ? 5 : 2), rollT: 0.4, col: 0xFFE7A8, trailOff: T.b10 + 0.2, sc: 0.85, drift: (mr() - 0.5) * 6, show: T.b10 + 0.4, good }); });
const LINE_X = 75;                                              // the mark the machine's balls must pass (250 yards)
// the drive into the turned wind (S10): it stops at 250 yards
OG_HITS[1] = T.wind10 + 0.55;
const F3 = flight({ flash: 1, t0: OG_HITS[1], x0: 0.2, z0: -1.0, land: 66, fly: 1.2, apex: 13, hopH: 0.6, hopT: 0.3, rest: 250 * YD, rollT: 0.5, col: 0xFF6B5B, trailOff: T.b11 + 0.3, drift: -0.8, show: T.b11 + 0.6 });
const XAX = new THREE.Vector3(1, 0, 0), _dir = new THREE.Vector3();
const TEED = [[0.2, -1.0, T.b9 + 0.5, OG_HITS[1]], [0.2, 2.6, T.b6 + 0.8, YOU_HIT]].map(([x, z, a, b]) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 1), new THREE.MeshLambertMaterial({ color: 0xFFFFFF, emissive: 0x555555 })); m.position.set(x, 0.18, z); scene.add(m); return { m, a, b }; });
function updateFlights(t) {
  for (const b of TEED) b.m.visible = t > b.a && t < b.b;
  for (const F of FL) {
    const tau = t - F.t0, vis = tau >= 0 && t < F.show; F.ball.visible = vis;
    if (vis) { const p = fpos(F, tau); F.ball.position.set(p[0], p[1] + 0.1, p[2]); const D = camera.position.distanceTo(F.ball.position); F.ball.scale.setScalar(Math.max(1, D * 0.006)); }
    F.glow.visible = vis; if (vis) { F.glow.position.copy(F.ball.position); const D = camera.position.distanceTo(F.ball.position); F.glow.scale.setScalar(Math.max(0.9, D * (F.sc < 1 ? 0.013 : 0.03))); F.glow.material.opacity = 0.85; }
    { const tl = F.t0 + F.fly, u = (t - tl) / 0.6; const on = u > 0 && u < 1 && F.flash; F.flashS.visible = !!on; if (on) { const p = fpos(F, F.fly); F.flashS.position.set(p[0], 1.2, p[2]); const D = camera.position.distanceTo(F.flashS.position); F.flashS.scale.setScalar(D * 0.12 * (0.4 + 0.6 * eo(u))); F.flashS.material.opacity = 0.95 * (1 - u); } }
    const tv = tau >= 0 && t < F.trailOff; F.trail.visible = tv; if (!tv) continue;
    const tmax = Math.min(tau, F.fly + F.hopT + F.rollT), fade = 1 - seg(t, F.trailOff - 0.5, F.trailOff); F.trail.material.opacity = 0.9 * fade;
    const t0 = Math.min(tmax, 0.12 * F.fly); let prev = fpos(F, t0);        // the tracer starts a little after the tee, so it never crosses the lens
    for (let k = 0; k < 44; k++) { const tk = t0 + (tmax - t0) * (k + 1) / 44, p = fpos(F, tk); const dx = p[0] - prev[0], dy = p[1] - prev[1], dz = p[2] - prev[2], L = Math.hypot(dx, dy, dz);
      _p.set((p[0] + prev[0]) / 2, (p[1] + prev[1]) / 2 + 0.1, (p[2] + prev[2]) / 2); if (L > 1e-6) _q.setFromUnitVectors(XAX, _dir.set(dx / L, dy / L, dz / L)); else _q.identity(); const wd = Math.max(0.5, camera.position.distanceTo(_p) * 0.0021 * (F.sc < 1 ? 0.55 : 1) / (0.09 * F.sc)); _s.set(Math.max(0.001, L), wd, wd);
      F.trail.setMatrixAt(k, _m4.compose(_p, _q, _s)); prev = p; }
    F.trail.instanceMatrix.needsUpdate = true;
  }
}
// landing marks for the machine's balls: a small pin, green past the 250-yard line, red short of it
const pinI = new THREE.InstancedMesh((() => { const b = new GB(); b.cyl(0.05, 0.05, 1.6, 5, 0xFFFFFF, 0, 0.8, 0); b.box(0.7, 0.45, 0.04, 0xFFFFFF, 0.36, 1.35, 0); return b.geo(); })(), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), MSHOTS.length); pinI.frustumCulled = false; scene.add(pinI);
function updatePins(t) { MSHOTS.forEach((F, i) => { const tl = F.t0 + F.fly + F.hopT + F.rollT, u = back(seg(t, tl, tl + 0.3)) * (1 - seg(t, T.b10 - 0.1, T.b10 + 0.3)); _p.set(F.rest, 0, F.z0 + F.drift); _s.setScalar(Math.max(0.001, u * 2.2)); pinI.setMatrixAt(i, _m4.compose(_p, _q.identity(), _s)); pinI.setColorAt(i, F.good ? GREEN : RED); });
  pinI.instanceMatrix.needsUpdate = true; if (pinI.instanceColor) pinI.instanceColor.needsUpdate = true; }
const lineM = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 26).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0, toneMapped: false, depthWrite: false })); lineM.position.set(LINE_X, 0.06, 0); scene.add(lineM);
// the ball machine: a box on wheels, a tube pointing down the hole
const MACHINE = (() => { const b = new GB(); b.box(1.3, 1.0, 1.0, 0xF7F4EC, 0, 0.8, 0); b.box(1.32, 0.18, 1.02, 0xF7A600, 0, 1.0, 0); b.cyl(0.16, 0.18, 1.0, 10, 0x3A3F4A, 0.62, 1.25, 0, 0, 0, -1.0); b.box(0.5, 0.4, 0.5, 0xD8D4CA, -0.2, 1.5, 0);
  for (const [dx, dz] of [[-0.45, -0.55], [0.45, -0.55], [-0.45, 0.55], [0.45, 0.55]]) b.cyl(0.18, 0.18, 0.12, 10, 0x22262E, dx, 0.18, dz, Math.PI / 2, 0, 0); const m = b.mesh(); m.position.set(MACH.x, 0, MACH.z); scene.add(m); return m; })();
// dust and grass thrown up where a ball lands
const PUFFS = [];
const GRAIN_N = 200, grainI = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.11, 0), new THREE.MeshLambertMaterial({ color: 0xD9E8B0 }), GRAIN_N); grainI.frustumCulled = false; scene.add(grainI);
function updatePuffs(t) {
  let n = 0;
  for (const p of PUFFS) { const tau = t - p.t; if (tau < 0 || tau > 1.0) continue; for (let j = 0; j < 14 && n < GRAIN_N; j++) { const a = j * 2.4 + p.x, v = 1.8 + (j % 5) * 0.5, up = 3.4 + (j % 3) * 1.0; const y = 0.15 + up * tau - 4.9 * tau * tau; if (y < 0) continue; _p.set(p.x + Math.cos(a) * v * tau * 0.8 + p.vx * tau, y, p.z + Math.sin(a) * v * tau * 0.8); _s.setScalar((1 - tau * 0.6) * (p.big || 1)); grainI.setMatrixAt(n++, _m4.compose(_p, _q.identity(), _s)); } }
  for (; n < GRAIN_N; n++) { _s.setScalar(0.0001); _p.set(0, -5, 0); grainI.setMatrixAt(n, _m4.compose(_p, _q.identity(), _s)); }
  grainI.instanceMatrix.needsUpdate = true;
}
for (const F of FL) { const p = fpos(F, F.fly); PUFFS.push({ t: F.t0 + F.fly, x: p[0], z: p[2], vx: F === F3 ? -1 : 2, big: F.sc < 1 ? 0.7 : 1.4 }); }
// a bright ring where a ball lands (the record ball, the replay, yours)
const RINGS = []; const ringG = new THREE.RingGeometry(0.85, 1.0, 40).rotateX(-Math.PI / 2);
for (const [F, col] of [[F0, 0xFFFFFF], [F1, 0xFFFFFF], [F2, 0xF7A600], [F3, 0xFF6B5B]]) { const m = new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, toneMapped: false, depthWrite: false })); m.renderOrder = 3; scene.add(m); const p = fpos(F, F.fly); RINGS.push({ m, t: F.t0 + F.fly, x: p[0], z: p[2] }); }
function updateRings(t) { for (const r of RINGS) { const u = (t - r.t) / 1.1; r.m.visible = u > 0 && u < 1; if (!r.m.visible) continue; r.m.position.set(r.x, 0.09, r.z); r.m.scale.setScalar(0.6 + 7 * eo(u)); r.m.material.opacity = 0.9 * (1 - u); } }
// the 515 sign where the record ball stopped (it rises when the ball stops, and falls over when the wind turns)
function textTex(lines, w = 512, h = 256, bg = '#FFFDF5', fg = '#12131C', font = '800 120px Figtree') { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => { g.font = l[1] || font; g.fillText(l[0], w / 2, h * (i + 0.5) / lines.length + (l[2] || 0)); }); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
const SIGN = new THREE.Group(); SIGN.position.set(REST + 1.2, 0, 3.4); scene.add(SIGN);
{ const b = new GB(); for (const s of [-1, 1]) b.cyl(0.08, 0.08, 2.6, 6, 0x5A5F66, 0, 1.3, s * 1.7); const m = b.mesh(); SIGN.add(m);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 2.0), new THREE.MeshBasicMaterial({ map: textTex([['515 YDS', '900 136px Figtree', 8]], 512, 256, '#F7A600', '#1C1300') })); face.position.set(-0.06, 2.2, 0); face.rotation.y = -Math.PI / 2; SIGN.add(face);
  const bk = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.1, 4.1), new THREE.MeshLambertMaterial({ color: 0x3A3F4A })); bk.position.set(0.02, 2.2, 0); SIGN.add(bk); }
const SIGN_T = F0.t0 + F0.fly + F0.hopT + F0.rollT;

// ───────────────────────── the chart: a price board that rises behind the gallery at the turn (x -1.5 .. 10.5, z -12.5, facing south)
const BX = 4.5, BZ = -12.5, BW = 12, BY0 = 2.4, BH = 10.2;
const BOARD = new THREE.Group(); scene.add(BOARD);
{ const b = new GB(); b.box(BW + 0.8, BH + 0.8, 0.5, 0x2A3550, BX, BY0 + BH / 2, BZ - 0.1); b.box(BW, BH, 0.52, 0x0E1628, BX, BY0 + BH / 2, BZ); for (const s of [-1, 1]) b.box(0.6, BY0 + 0.4, 0.6, 0x3A4458, BX + s * (BW / 2 - 1), (BY0 + 0.4) / 2, BZ - 0.2);
  for (let k = 1; k < 5; k++) b.box(BW - 0.4, 0.04, 0.54, 0x1E2A44, BX, BY0 + k * BH / 5, BZ + 0.01); const m = b.mesh(); m.castShadow = false; BOARD.add(m); }
const RISE = [3.2, 3.8, 3.4, 4.6, 5.1, 4.7, 5.9, 6.6, 6.1, 7.4, 8.0, 7.6, 8.9, 9.6], FALL = RISE.slice().reverse(), CN = RISE.length;
const cX = k => BX - BW / 2 + 0.75 + k * (BW - 1.5) / (CN - 1), cYv = v => BY0 + 0.35 + v * 0.95, CZF = BZ + 0.32;
const bodyI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 1, 0.22), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), CN); bodyI.frustumCulled = false; BOARD.add(bodyI);
const cLineI = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.12, 0.12), new THREE.MeshBasicMaterial({ color: 0xFFFFFF, toneMapped: false }), CN - 1); cLineI.frustumCulled = false; BOARD.add(cLineI);
const BUYS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const buyI = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.3, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), BUYS.length); buyI.frustumCulled = false; BOARD.add(buyI);
const pushI = new THREE.InstancedMesh(new THREE.ConeGeometry(0.22, 0.6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true, opacity: 0.9 }), BUYS.length); pushI.frustumCulled = false; BOARD.add(pushI);
const boardUp = t => eo(seg(t, T.trades2 - 0.1, T.way2 + 0.1));
const chartDraw = t => c01((t - T.trades2 - 0.1) / (T.why + 0.3 - T.trades2)) * (CN - 1);
const mixFall = t => eio(seg(t, T.market10 - 0.05, T.market10 + 0.9));
const vAt = (k, t) => lerp(RISE[k], FALL[k], mixFall(t));
const buyWin = (k, t) => vAt(k + 1, t) > vAt(k, t);
const buyShow = (k, t) => seg(t, T.every7 + k * 0.1, T.every7 + k * 0.1 + 0.25);
function updateBoard(t) {
  const up = boardUp(t); BOARD.position.y = -(BH + BY0 + 1) * (1 - up); BOARD.visible = up > 0.002; if (!BOARD.visible) return;
  const drawn = chartDraw(t), falling = mixFall(t);
  for (let k = 0; k < CN; k++) { const o = k ? vAt(k - 1, t) : vAt(0, t) - 0.4, c = vAt(k, t), lit = c01(drawn - k + 1); const y0 = cYv(Math.min(o, c)), y1 = cYv(Math.max(o, c)) + 0.15;
    _p.set(cX(k), (y0 + y1) / 2, CZF); _s.set(1, Math.max(0.001, (y1 - y0) * lit), lit > 0 ? 1 : 0.001); bodyI.setMatrixAt(k, _m4.compose(_p, _q.identity(), _s)); bodyI.setColorAt(k, c >= o ? GREEN : RED); }
  for (let k = 0; k < CN - 1; k++) { const u = c01(drawn - k), xa = cX(k), xb = cX(k + 1), ya = cYv(vAt(k, t)) + 0.15, yb = cYv(vAt(k + 1, t)) + 0.15; const xe = lerp(xa, xb, u), ye = lerp(ya, yb, u), L = Math.hypot(xe - xa, ye - ya);
    _p.set((xa + xe) / 2, (ya + ye) / 2, CZF + 0.15); _q.setFromEuler(_e.set(0, 0, Math.atan2(yb - ya, xb - xa))); _s.set(Math.max(0.001, L), u > 0 ? 1 : 0.001, u > 0 ? 1 : 0.001); cLineI.setMatrixAt(k, _m4.compose(_p, _q, _s)); }
  _q.identity();
  BUYS.forEach((k, j) => { const sh = buyShow(k, t) * (1 - seg(t, T.b9 - 0.2, T.b9 + 0.2)) + win(t, T.market10 - 0.4, DUR + 1, 0.3, 0.1) * (t > T.b9 + 0.2 ? 1 : 0); const decided = t > T.push7 + 0.05 + j * 0.06;
    _p.set(cX(k), cYv(vAt(k, t)) + 0.15, CZF + 0.35); _s.setScalar(Math.max(0.001, sh * (decided ? 1.05 : 1.2))); buyI.setMatrixAt(j, _m4.compose(_p, _q, _s)); buyI.setColorAt(j, !decided ? AMB : buyWin(k, t) ? GREEN : RED);
    const pu = win(t, T.every7 + k * 0.1 + 0.1, T.push7 + 0.6, 0.15, 0.3) * (1 - falling); _p.set(cX(k) - 0.15, cYv(vAt(k, t)) + 0.9 + 0.3 * Math.sin(t * 8 + k), CZF + 0.4); _q.setFromEuler(_e.set(0, 0, -0.5)); _s.setScalar(Math.max(0.001, pu)); pushI.setMatrixAt(j, _m4.compose(_p, _q, _s)); pushI.setColorAt(j, GREEN); _q.identity(); });
  bodyI.instanceMatrix.needsUpdate = true; if (bodyI.instanceColor) bodyI.instanceColor.needsUpdate = true; cLineI.instanceMatrix.needsUpdate = true; buyI.instanceMatrix.needsUpdate = true; if (buyI.instanceColor) buyI.instanceColor.needsUpdate = true; pushI.instanceMatrix.needsUpdate = true; if (pushI.instanceColor) pushI.instanceColor.needsUpdate = true;
}

// ───────────────────────── camera path (spherical keys around a target; dn = degrees the target sits below the middle of the frame)
const youTg = (dx = 0, dy = 1.1, dz = 0) => t => { const p = youPos(t); return [p[0] + dx, dy, p[1] + dz]; };
const CAM = [
  { t: 0, tg: [2, 2.0, 0.2], d: 24, az: -90, el: 11, dn: 5 },                                              // frame 0: behind the tee, the ball high over the fairway
  { t: 1.4, tg: [3, 2.4, 0.2], d: 25, az: -90, el: 12, dn: 5 },
  { t: 2.4, tg: [3, 2.6, 0.1], d: 26, az: -89, el: 13, dn: 5 },
  { t: T.old1 + 0.4, tg: [-0.6, 1.2, 0.5], d: 16, az: -55, el: 8, dn: 6, mv: 1 },                           // "64-year-old": round to him, you beside him
  { t: T.turn, tg: [-0.6, 1.2, 0.5], d: 15.2, az: -51, el: 8, dn: 6 },
  { t: T.trades2 + 0.6, tg: [3.0, 5.0, -5.5], d: 39, az: -20, el: 9, dn: 0, mv: 1 },                         // the turn: the chart rises behind the gallery
  { t: T.why + 0.4, tg: [3.2, 5.0, -5.6], d: 37.5, az: -17, el: 9, dn: 0 },
  { t: T.wind4 + 0.35, tg: [10, 1.6, 0.5], d: 30, az: -90, el: 7, dn: 4, mv: 1 },                           // the wind at his back: streaks pour past you both
  { t: T.back4 + 0.2, tg: [12, 1.8, 0.5], d: 31, az: -91, el: 8, dn: 4 },
  { t: T.yard5 + 0.15, tg: [64, 4, 0], d: 125, az: -90, el: 17, dn: 2, mv: 1 },                              // the replay: the whole hole from high behind the tee
  { t: T.green5 + 0.4, tg: [68, 4, 0], d: 122, az: -88, el: 17, dn: 2 },
  { t: T.wind6 + 0.25, tg: [5.0, 5.0, -5.5], d: 39, az: -21, el: 10, dn: 0, mv: 1 },                         // in trading: back to the chart, the wind turns green
  { t: T.b7 + 0.1, tg: [5.0, 4.8, -5.0], d: 38, az: -21, el: 10, dn: 0 },
  { t: T.push7 + 0.1, tg: [4.8, 4.5, -4.2], d: 37, az: -20, el: 10, dn: 1 },                                 // you hit; every buy gets a push
  { t: T.win8 + 0.4, tg: youTg(0.2, 1.2, 0.0), d: 10.5, az: -24, el: 8, dn: 7, mv: 1 },                      // close on you: arms up, seven in ten
  { t: T.skill8 + 0.2, tg: youTg(0.2, 1.2, 0.0), d: 9.9, az: -19, el: 8, dn: 7 },
  { t: T.rising9 + 0.25, tg: [30, 2, 2], d: 76, az: -90, el: 13.5, dn: 0, mv: 1 },                           // the ball machine fires ten random balls down the wind
  { t: T.too9 + 0.25, tg: [34, 2, 2], d: 78, az: -89, el: 13.5, dn: 0 },
  { t: T.wind10 + 0.3, tg: [2, 2.0, 0.0], d: 23, az: -90, el: 11, dn: 5, mv: 1 },                            // the wind turns: his drive into it stops at 250 yards
  { t: T.record10 + 0.35, tg: [9, 2.6, -0.3], d: 27, az: -89, el: 13, dn: 5 },
  { t: T.market10 + 0.35, tg: [3.0, 5.0, -5.5], d: 39, az: -20, el: 9, dn: 0, mv: 1 },                       // the chart falls; seven wins become three
  { t: T.three10 + 0.4, tg: [3.2, 5.0, -5.6], d: 37.5, az: -16, el: 9, dn: 0 },
  { t: T.b11 + 1.2, tg: youTg(0.0, 1.2, 0.0), d: 10.5, az: 78, el: 9, dn: 8, mv: 1 },                       // sunset: you face us, the wind behind you
  { t: DUR + 0.4, tg: youTg(0.0, 1.2, 0.0), d: 9.8, az: 84, el: 9, dn: 8 },
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const d = Math.exp(lerp(Math.log(a.d), Math.log(b.d), u)), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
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
.tag.gr{color:#0E2A1A;background:#2FD27F;border-color:#2FD27F;} .tag.rd{color:#fff;background:#E5483D;border-color:#E5483D;} .tag.wh{color:#12131C;background:#FFFDF5;border-color:#FFFDF5;}
.tag.yd{font:800 26px/1 'JBM',monospace;letter-spacing:0;padding:10px 14px 9px;color:#12131C;background:#FFFDF5;border-color:#FFFDF5;} .tag.yd.am{background:#F7A600;border-color:#F7A600;color:#1C1300;}
.pnl{width:900px;box-sizing:border-box;padding:24px 30px 22px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.pnl .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#FFD27A;} .pnl .t b{font:800 30px/1 'JBM',monospace;letter-spacing:0;color:#fff;margin:0 3px;vertical-align:-2px;}
.pnl .f{margin-top:16px;font:700 40px/1.2 'Figtree',sans-serif;color:#fff;} .pnl .f b{font:800 54px/1 'JBM',monospace;color:#FFC84A;margin:0 6px;} .pnl .f .arr{display:inline-block;color:#FFFDF5;font-size:48px;margin-left:10px;}
.pnl .src{margin-top:12px;font:500 19px/1.3 'Inter',sans-serif;letter-spacing:.03em;color:rgba(255,255,255,.62);white-space:normal;}
.tiles{margin:22px auto 0;width:800px;line-height:0;white-space:normal;} .tiles i{display:inline-block;width:62px;height:62px;border-radius:15px;margin:5px 6px;background:rgba(255,255,255,.07);border:2.5px solid rgba(255,255,255,.25);box-sizing:border-box;position:relative;vertical-align:top;font:800 34px/57px 'Figtree',sans-serif;font-style:normal;color:rgba(255,255,255,.0);}
.tiles i.w{background:#2FD27F;border-color:#2FD27F;color:#0E2A1A;} .tiles i.l{background:#E5483D;border-color:#E5483D;color:#fff;} .tiles i.p{box-shadow:0 0 0 4px #F7A600;}
.res{margin-top:20px;font:700 32px/1.2 'Figtree',sans-serif;color:#fff;} .res b{font:800 40px/1 'JBM',monospace;margin:0 5px;} .res .g{color:#3BE08E;} .res .r{color:#FF8A80;}
.stamp{font:900 64px/1 'Fraunces',serif;color:#FFC84A;border:5px solid #FFC84A;border-radius:18px;padding:12px 26px 16px;transform-origin:50% 50%;text-shadow:0 0 18px rgba(5,7,20,.6);background:rgba(8,10,26,.55);}
`; document.head.appendChild(st); }
const subChip = TIM.sub ? mk('chip', TIM.sub) : null;
const youTag = mk('tag am', 'you');
const ageTag = mk('tag lg wh', 'age <b style="color:#12131C">64</b>');
const ydTags = ['100', '200', '300', '400'].map(s => mk('tag yd', s));
const greenTag = mk('tag yd', '450 · green'), recTag = mk('tag yd am', '515 · longest ever');
const turnChip = mk('chip am', 'your best trades · the same way');
const chartTag = mk('tag grey', 'price');
// S4: the wind
const windEl = mk('pnl', `<div class="t">the wind at his back</div><div class="f">about <b>25</b> mph<span class="arr">➜</span></div><div class="src">his own estimate (Sports Illustrated, 2000) · AP, 2005: 27 mph</div>`);
const windF = windEl.querySelector('.f'), windSrc = windEl.querySelector('.src');
const tailTag = mk('tag wh', 'tailwind ➜');
// S5: the hole
const holeChip = mk('chip', 'a flat <b>450</b>-yard hole');
const greenTag2 = mk('tag yd', '450 · green'), recTag2 = mk('tag yd am', '515 yds');
// S6-S7: the market
const marketChip = mk('chip', 'in trading');
const marketTag = mk('tag gr', 'the wind = the market');
const buyTag = mk('tag am', 'your buys'), pushTag = mk('tag gr', 'every buy: a push ↗');
const yourBallTag = mk('tag yd am', 'yours · long');
// S8: seven in ten, and it feels like skill
const rehookChip = mk('chip am', '7 in 10 ✓ · feels like skill');
const TW = [1, 0, 1, 1, 0, 1, 1, 0, 1, 1], TW2 = BUYS.map(k => FALL[k + 1] > FALL[k] ? 1 : 0);
const scoreEl = mk('pnl', `<div class="t">your last <b>10</b> trades</div><div class="tiles">${TW.map(() => '<i></i>').join('')}</div><div class="res"></div>`);
const scoreTiles = [...scoreEl.querySelectorAll('.tiles i')], scoreRes = scoreEl.querySelector('.res');
const skillStamp = mk('stamp', 'SKILL?');
// S9: random buys
const machTag = mk('tag lg wh', 'random');
const lineTag = mk('tag wh', '250 yds');
const randEl = mk('pnl', `<div class="t">example · a rising month</div><div class="tiles">${MSHOTS.map(() => '<i></i>').join('')}</div><div class="res"></div><div class="src">price +20% in a month, daily swing 3%, buy on a random day, sell a week later (odds.py)</div>`);
const randTiles = [...randEl.querySelectorAll('.tiles i')], randRes = randEl.querySelector('.res'), randSrc = randEl.querySelector('.src');
// S10: the wind turns
const turnTag = mk('tag rd', 'wind turned ✕');
const noRecTag = mk('tag lg rd', '250 yds · no record');
const fallTag = mk('tag rd', 'same push, other way');
// S11
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = '515-yard drive, 1974 (Sports Illustrated, 2000; AP, 2005) · tailwind about 25-27 mph\nExample: price +20% a month, daily swing 3%, sell a week later (odds.py) · Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const setCls = (e, c) => { if (e.className !== c) e.className = c; };
const setHTML = (e, s) => { if (e.innerHTML !== s) e.innerHTML = s; };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, 2.9, 0.01, 0.3), 1);
  // you
  { const p0 = youPos(t), p = proj(p0[0], 2.25, p0[1]), on = p[0] > 60 && p[0] < W - 60 && p[1] > 380 && p[1] < 1600;
    const youO = Math.max(win(t, -1, T.came1, 0.01, 0.2), win(t, T.old1 + 0.5, T.trades2 + 0.3, 0.2, 0.2), win(t, T.wind4 + 0.4, T.yard5, 0.2, 0.2), win(t, T.b7 + 0.2, T.feels8, 0.2, 0.2), win(t, T.b11 + 1.0, T.maybe1 + 0.2, 0.3, 0.2));
    putW(youTag, p, on ? youO : 0, 1); }
  // the hook: the yardage lights up as the record ball passes; the green; where it stopped; his age
  POSTS.forEach((x, i) => { const tp = F0.t0 + F0.fly * (1 - Math.pow(1 - x / F0.land, 1 / 1.18)); putW(ydTags[i], proj(x, 3.0, 7.6), win(t, tp, T.came1 + 0.2, 0.1, 0.3), pop(t, tp), 600); });
  putW(greenTag, proj(GX + 1, 4.2, -0.6), win(t, T.beat2 - 0.05, T.came1 + 0.4, 0.12, 0.3), pop(t, T.beat2 - 0.05), 600);
  putW(recTag, proj(REST + 1.2, 5.0, 3.4), win(t, SIGN_T - 0.1, T.old1 + 0.5, 0.15, 0.3), pop(t, SIGN_T - 0.1), 560);
  putW(ageTag, proj(OG_POS[0], 2.55, OG_POS[1]), win(t, T.old1 + 0.2, T.trades2 + 0.4, 0.15, 0.25), pop(t, T.old1 + 0.2), 600);
  // the turn
  put(turnChip, W / 2, 472, win(t, T.trades2 - 0.05, T.why + 0.4, 0.2, 0.2), pop(t, T.trades2 - 0.05));
  putW(chartTag, proj(BX - BW / 2 + 1.3, BY0 + BH + 0.9, BZ + 0.4), win(t, T.same2, T.wind4, 0.2, 0.25) * boardUp(t), pop(t, T.same2), 560);
  // S4: the wind
  { const o = win(t, T.wind4 - 0.1, T.b5 + 0.1, 0.25, 0.25); windF.style.opacity = seg(t, T.n25 - 0.1, T.n25 + 0.2).toFixed(2); windSrc.style.opacity = seg(t, T.miles4, T.miles4 + 0.3).toFixed(2); put(windEl, W / 2, 690, o, pop(t, T.wind4 - 0.1)); }
  putW(tailTag, proj(OG_POS[0] + 2.5, 3.4, OG_POS[1] + 1.4), win(t, T.back4 - 0.1, T.b5 + 0.2, 0.15, 0.25), pop(t, T.back4 - 0.1), 900);
  // S5: the replay
  put(holeChip, W / 2, 472, win(t, T.flat5, T.b6 - 0.25, 0.2, 0.2), pop(t, T.flat5));
  putW(greenTag2, proj(GX + 1, 6, -0.6), win(t, T.yard5 + 0.2, T.b6 - 0.1, 0.15, 0.2), pop(t, T.yard5 + 0.2), 600);
  putW(recTag2, proj(REST + 1.2, 6.5, 3.4), win(t, T.past5, T.b6 - 0.1, 0.15, 0.2), pop(t, T.past5), 560);
  // S6-S7: the market
  put(marketChip, W / 2, 472, win(t, T.trading6, T.rehook - 0.1, 0.2, 0.2), pop(t, T.trading6));
  putW(marketTag, proj(-4.5, 7.5, -6.5), win(t, T.wind6 + 0.1, T.b7 + 0.3, 0.15, 0.25), pop(t, T.wind6 + 0.1), 600);
  putW(buyTag, proj(cX(0) + 0.2, cYv(RISE[0]) - 1.2, CZF + 0.5), win(t, T.every7 + 0.05, T.push7 + 0.1, 0.12, 0.2), pop(t, T.every7 + 0.05), 600);
  putW(pushTag, proj(cX(6), cYv(RISE[6]) + 2.6, CZF + 0.5), win(t, T.push7 - 0.05, T.rehook + 0.3, 0.12, 0.2), pop(t, T.push7 - 0.05), 560);
  { const tl = F2.t0 + F2.fly; const p = fpos(F2, Math.max(0, t - F2.t0)); putW(yourBallTag, proj(p[0], p[1] + 2.2, p[2]), win(t, tl - 0.1, T.ten8 + 0.4, 0.15, 0.25), pop(t, tl - 0.1), 600); }
  // S8: seven in ten
  put(rehookChip, W / 2, 412, win(t, T.seven8 - 0.05, T.b9 + 0.2, 0.18, 0.2), pop(t, T.seven8 - 0.05));
  { const showS = win(t, T.seven8 - 0.1, T.b9 + 0.05, 0.25, 0.25), showB = win(t, T.seven10 - 0.15, T.b11 + 0.1, 0.25, 0.25);
    const flip = t > T.wins10 + 0.05; const filled = Math.floor(c01((t - T.seven8) / 0.7) * 10 + 0.001);
    scoreTiles.forEach((e, i) => { const w = flip ? TW2[i] : TW[i]; const on = showB > 0 ? 1 : i < filled; setCls(e, on ? (w ? 'w' : 'l') : ''); setTxt(e, on ? (w ? '✓' : '✕') : ''); });
    const nW = (flip ? TW2 : TW).reduce((a, b) => a + b, 0);
    setHTML(scoreRes, showB > 0 ? (flip ? `wins: <span class="g"><b>7</b></span> → <span class="r"><b>${nW}</b></span>` : `wins: <span class="g"><b>7</b></span>`) : (filled >= 10 ? `wins: <span class="g"><b>7</b></span> of <b>10</b>` : ''));
    put(scoreEl, W / 2, showB > 0 ? 1150 : 720, Math.max(showS, showB), showB > 0 ? pop(t, T.seven10 - 0.15) : pop(t, T.seven8 - 0.1)); }
  { const u = seg(t, T.skill8 - 0.05, T.skill8 + 0.25); place(skillStamp, W / 2 + 250, 990, win(t, T.skill8 - 0.05, T.b9, 0.1, 0.25), (1.5 - 0.5 * eo(u)) * 1, '-50%', '-50%'); skillStamp.style.transform += ' rotate(-8deg)'; }
  // S9: the ball machine, random buys
  putW(machTag, proj(MACH.x, 2.6, MACH.z), win(t, T.random9 - 0.1, T.b10, 0.15, 0.25), pop(t, T.random9 - 0.1), 760);
  putW(lineTag, proj(LINE_X, 1.2, -9), win(t, T.rising9 + 0.4, T.b10, 0.15, 0.25), pop(t, T.rising9 + 0.4), 600);
  { const o = win(t, T.rising9 + 0.3, T.b10 + 0.05, 0.25, 0.25); let nG = 0, nB = 0;
    MSHOTS.forEach((F, i) => { const tl = F.t0 + F.fly + F.hopT + F.rollT; const on = t > tl; if (on) { if (F.good) nG++; else nB++; } setCls(randTiles[i], on ? (F.good ? 'w' : 'l') : ''); setTxt(randTiles[i], on ? (F.good ? '✓' : '✕') : ''); });
    setHTML(randRes, nG + nB < 10 ? '' : `random buys: about <span class="g"><b>7</b></span> in <b>10</b> win`); randSrc.style.opacity = seg(t, T.ten9, T.ten9 + 0.3).toFixed(2);
    put(randEl, W / 2, 1170, o, pop(t, T.rising9 + 0.3)); }
  // S10: the wind turns
  putW(turnTag, proj(OG_POS[0] + 3, 3.6, OG_POS[1] + 1.2), win(t, T.around10 - 0.2, T.record10 + 0.2, 0.15, 0.25), pop(t, T.around10 - 0.2), 760);
  { const p = fpos(F3, F3.fly + F3.hopT + F3.rollT); const tl = F3.t0 + F3.fly; putW(noRecTag, proj(p[0], 3.2, p[2]), win(t, tl, T.market10 + 0.1, 0.15, 0.25), pop(t, tl), 600); }
  putW(fallTag, proj(BX + 2, BY0 + BH + 0.9, BZ + 0.4), win(t, T.market10 + 0.1, T.b11 - 0.1, 0.15, 0.25), pop(t, T.market10 + 0.1), 560);
  // the last card
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 860, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function placeGolfer(G, x, z, face, ang, t, ph = 0, arms = 0) {
  G.p.position.set(x, 0, z); G.p.rotation.y = face; G.p.visible = true;
  // the club pivots at the hands, in front of the chest; the swing plane tilts towards the ball
  const fx = Math.cos(face), fz = -Math.sin(face);               // the way the golfer faces (three.js: rotation.y = a sends local x to (cos a, -sin a))
  G.tilt.position.set(x + fx * 0.34, 1.12, z + fz * 0.34); G.tilt.rotation.set(0, face + Math.PI / 2, 0); G.swing.rotation.set(-0.38, 0, 0); G.swing.rotateZ(ang);
  G.tilt.visible = !arms;
  G.arms.visible = !!arms; G.arms.position.set(x, 0, z); G.arms.rotation.y = face;
}
function renderAt(t) {
  const s = skyAt(t), night = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  starM.opacity = s.star * 0.9; stars.visible = s.star > 0.01;
  setCamera(t);
  // the golfers: he holds his follow-through at the start and hits into the turned wind; you watch, step up, hit, cheer, face us
  const ogFace = -Math.PI / 2 - 0.55 * eio(seg(t, 2.7, 3.7)) * (1 - eio(seg(t, T.b9, T.b9 + 0.8)));
  placeGolfer(OG, OG_POS[0], OG_POS[1], ogFace, swingAng(t, OG_HITS), t);
  const yp = youPos(t), cheer = t > T.win8 - 0.15 && t < T.feels8 + 0.3;
  placeGolfer(YOU, yp[0], yp[1], youFace(t), t < T.b6 ? 0.2 : swingAng(t, [YOU_HIT]), t, 1, cheer);
  YOU.p.position.y = cheer ? Math.abs(Math.sin((t - T.win8) * 7)) * 0.18 : 0;
  youRing.position.set(yp[0], 0.07, yp[1]); youRing.scale.setScalar(1 + 0.05 * Math.sin(t * 5));
  CAD.position.y = Math.abs(Math.sin(t * 1.7)) * 0.02; P2.rotation.y = -0.2 + 0.15 * Math.sin(t * 0.6);
  for (const c of CROWD) { let ch = 0; for (const [tc, d] of CHEERS) if (t > tc + c.cheerShift && t < tc + c.cheerShift + d) ch = 1;
    c.p.position.y = ch ? Math.abs(Math.sin((t + c.ph) * 8)) * 0.16 : Math.abs(Math.sin(t * 1.1 + c.ph)) * 0.02; c.a.visible = !!ch; c.a.position.y = c.p.position.y; }
  // the ball machine appears for "random buys"
  { const u = back(seg(t, T.rising9 - 0.45, T.rising9 - 0.1)) * (1 - seg(t, T.b10, T.b10 + 0.3)); MACHINE.visible = u > 0.002; MACHINE.scale.setScalar(Math.max(0.001, u)); }
  lineM.material.opacity = 0.8 * win(t, T.rising9, T.b10, 0.3, 0.3);
  // the sign at 515 yards: up when the record ball stops; falls over when the wind turns
  { const u = back(seg(t, SIGN_T - 0.05, SIGN_T + 0.3)); SIGN.scale.setScalar(Math.max(0.001, u)); SIGN.rotation.z = -1.45 * eio(seg(t, T.record10 - 0.2, T.record10 + 0.5)); SIGN.visible = u > 0.002; }
  updateStreaks(t); updateFlags(t); SOCK.rotation.y = Math.acos(Math.max(-1, Math.min(1, windDir(t)))); SOCK.rotation.z = 0.04 * Math.sin(t * 6);
  updateFlights(t); updatePins(t); updatePuffs(t); updateRings(t); updateBoard(t); updateArrows(t);
  dome.position.copy(camera.position); stars.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(160, Math.max(22, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 400, camTg.y + sd[1] * 400, camTg.z + sd[2] * 400);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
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
window.CUES = { T, DUR, open: OPEN, arm: 'N',
  hits: [[r3(OG_HITS[1]), 'og'], [r3(YOU_HIT), 'you']].concat(MSHOTS.map(F => [r3(F.t0), 'machine'])),
  lands: FL.map(F => [r3(F.t0 + F.fly), F === F0 || F === F1 ? 'record' : F === F2 ? 'you' : F === F3 ? 'short' : (F.good ? 'good' : 'bad')]).filter(a => a[0] > -0.5).sort((a, b) => a[0] - b[0]),
  stops: FL.map(F => [r3(F.t0 + F.fly + F.hopT + F.rollT), F === F0 ? 'record' : F === F1 ? 'replay' : F === F2 ? 'you' : F === F3 ? 'short' : (F.good ? 'good' : 'bad')]).sort((a, b) => a[0] - b[0]),
  cheers: CHEERS.map(c => r3(c[0])), sign: r3(SIGN_T), buys: BUYS.map((k, j) => r3(T.every7 + k * 0.1)), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 40px JBM', '700 22px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 33px Figtree', '700 30px Figtree', '800 22px Inter', '700 23px Inter', '800 21px Inter', '800 26px JBM', '800 54px JBM', '900 64px Fraunces', '900 136px Figtree', '700 40px Figtree', '800 34px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
