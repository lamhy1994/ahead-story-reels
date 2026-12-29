// Not Fifty-Fifty (episode 107, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a sunny town square at lunchtime, café tables under striped umbrellas. At the tall table in the middle
// you (amber) and a friend flip a fair coin for chips, one chip a flip: your one amber chip against his tower of nine. The coin is in the
// air on frame 0 and hangs there in slow motion until the rehook. At 1.5 s coins fly up over the ten café tables around the square: the
// same game everywhere. At the turn a big public screen rises at the end of the square: a price chart, "50/50?". Nine of the ten tables
// end with the one chip gone, one with all ten (1 in 10). Your share of the chips is your chance. The coin lands: you win the first flip,
// two against eight, the crowd cheers: still only 1 in 5. Then the screen is your account: $100 chasing $1,000, ten accounts, one gets
// there; leverage replays them faster, same 1 in 10. Back at the table it is one chip against nine again; on the last line the coin goes up again.
import * as THREE from 'three';
import { SKIN, rng, GB, person, crowdGeos, umbrella, building, lamp, bushTree, TABLE_TOP, TABLE_LEG, TABLE_BASE, CUP_SAUCER } from './kit.js';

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
const R = rng(20261229);
const OPEN = Object.assign({ words: 'command', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, WRD = OPEN.text === 'word' ? (TIM.word || null) : null;
const SH0 = (BAN || BRD || WRD) ? 160 : 0; let SH = SH0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                   // coins fly up over the ten café tables: the same game everywhere
  call: wt(1, 'call'), ff1: wt(1, 'fifty-fifty'),
  turn: S(2) - 0.05, every2: wt(2, 'every'), trade2: wt(2, 'trade'),
  why: S(3) - 0.05,
  b4: S(4) - 0.05, one4: wt(4, 'one', 0), his4: wt(4, 'his'), nine4: wt(4, 'nine'), one4b: wt(4, 'one', 1), flip4: wt(4, 'flip'),
  b5: S(5) - 0.05, ff5: wt(5, 'fifty-fifty'),
  b6: S(6) - 0.05, take6: wt(6, 'take'), all6: wt(6, 'all'), ten6a: wt(6, 'ten', 0), one6: wt(6, 'one'), ten6b: wt(6, 'ten', 1),
  b7: S(7) - 0.05, chance7: wt(7, 'chance'), share7: wt(7, 'share'), chips7: wt(7, 'chips'),
  rehook: S(8) - 0.05, win8: wt(8, 'win'), first8: wt(8, 'first'), flip8: wt(8, 'flip'), feels8: wt(8, 'feels'), night8: wt(8, 'night'),
  b9: S(9) - 0.05, isnt9: wt(9, "isn't"), two9: wt(9, 'two'), eight9: wt(9, 'eight'), five9: wt(9, 'five'),
  b10: S(10) - 0.05, account10: wt(10, 'account'), chip10: wt(10, 'chip'), hundred10: wt(10, 'hundred'), thousand10: wt(10, 'thousand'),
  b11: S(11) - 0.05, edge11: wt(11, 'edge'), there11: wt(11, 'there'), one11: wt(11, 'one'), ten11: wt(11, 'ten'), best11: wt(11, 'best'),
  b12: S(12) - 0.05, lev12: wt(12, 'leverage'), zero12: wt(12, 'zero'), faster12: wt(12, 'faster'),
  b13: S(13) - 0.05, nobody13: wt(13, 'nobody'), nine13: wt(13, 'nine'), ff13: wt(13, 'fifty-fifty'), yet13: wt(13, 'yet'), hundred13: wt(13, 'hundred'), thousand13: wt(13, 'thousand'),
  b14: S(14) - 0.05, maybe1: wt(14, 'maybe', 0), unlucky: wt(14, 'unlucky'), maybe2: wt(14, 'maybe', 1), nine14: wt(14, 'nine'),
  end: E(14),
};
T.use = T.end + 0.3;
T.flip0 = -0.4;                                                                 // the coin left your thumb just before frame 0
T.slow0 = 1.1;                                                                  // from here it hangs in slow motion
T.land = T.flip8 - 0.05; T.fall0 = T.land - 0.42;                               // "win the first flip": it falls and lands heads
T.slide1 = T.land + 0.35;                                                       // one of his chips slides to you: two against eight
T.rise = T.turn + 0.05;                                                         // the screen rises at the turn
T.res0 = T.ten6a - 0.1;                                                         // the ten tables finish, one after another
T.reset = T.nine13 - 0.5;                                                     // back to one against nine: a new game
T.flipAgain = T.maybe2 - 0.2;                                                   // the coin goes up again
T.sink = T.maybe1 + 0.2;                                                        // the screen goes dark
const shAt = t => WRD ? SH0 * (1 - eio(seg(t, T.wordOut, T.wordOut + 0.45))) : SH0;
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 70, 260);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.1, 2400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.25; sun.shadow.camera.near = 1; sun.shadow.camera.far = 400; scene.add(sun, sun.target);
const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF6E7C4, 0xEEDFC0, 0xFFF1D6, 3.4, 0xCFE8FF, 0xD2AE7C, 1.75, 215, 56, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 3.1, 0xE8D2B0, 0xC08A55, 1.55, 228, 30, 0xFFE0A0, 44),
};
// lunchtime in the square; the light turns golden on the last two lines
const SKY = [[0, 'DAY'], [T.b13 + 0.5, 'DAY'], [T.b14 + 0.6, 'GOLDEN'], [DUR + 1, 'GOLDEN']];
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

// ───────────────────────── the square: 48 x 48 m of warm stone, houses all round, the tall table in the middle
const floor = new THREE.Mesh(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xDCCDB0 })); floor.receiveShadow = true; scene.add(floor);
const ground = new GB();
for (let i = -12; i <= 12; i++) { ground.box(0.06, 0.012, 48, 0xCBB996, i * 2, 0.006, 0); ground.box(48, 0.012, 0.06, 0xCBB996, 0, 0.006, i * 2); }
ground.cyl(3.0, 3.0, 0.02, 24, 0xE8DCC2, 0, 0.01, 0); ground.cyl(2.75, 2.75, 0.024, 24, 0xD2C19E, 0, 0.012, 0);   // a round paved patch under the middle table
{ const m = ground.mesh(); m.castShadow = false; m.receiveShadow = true; scene.add(m); }
const HOUSE = [0xF2E0B8, 0xE8B98E, 0xD98E6A, 0xF4EAD4, 0xC9D8B6, 0xE6C6A0, 0xF0CDBF, 0xD8C49A];
const ROOF = [0xB8584A, 0x9A4A3E, 0x7A5A48, 0xC86A4A];
{ const hr = rng(1071);
  const side = (n, f) => { const g = new THREE.Group(); let x = -27; while (x < 27) { const w = 5 + hr() * 4, h = 8 + hr() * 7, d = 7; const m = building(w, h, d, { front: 1, color: HOUSE[Math.floor(hr() * HOUSE.length)], roof: ROOF[Math.floor(hr() * ROOF.length)], rand: hr }); m.position.set(x + w / 2, 0, 0); g.add(m);
      const aw = new GB(); aw.box(w * 0.8, 0.12, 1.3, [0xC8423A, 0x2FA39A, 0x3B6FB8, 0xE0A23A][Math.floor(hr() * 4)], x + w / 2, 3.1, d / 2 + 0.65); g.add(aw.mesh()); x += w + 0.2; } return g; };
  const N = side(), Sd = side(), Ea = side(), We = side();
  N.position.set(0, 0, -28); Sd.position.set(0, 0, 28); Sd.rotation.y = Math.PI; Ea.position.set(28, 0, 0); Ea.rotation.y = -Math.PI / 2; We.position.set(-28, 0, 0); We.rotation.y = Math.PI / 2;
  scene.add(N, Sd, Ea, We);
  for (const [x, z] of [[19, -19], [-19, 19], [19, 19], [-19, -19], [11, -22], [-11, 22]]) { const b = bushTree(4.2, hr); b.position.set(x, 0, z); scene.add(b); }
  for (const [x, z, r] of [[16, 0, Math.PI], [-16, 9, 0], [0, -16, -Math.PI / 2], [0, 16, Math.PI / 2], [-16, -9, 0]]) { const l = lamp(5.5); l.position.set(x, 0, z); l.rotation.y = r; scene.add(l); }
}

// ───────────────────────── the tall table in the middle (top at y 1.05), you on its +x side, your friend on its -x side
const TY = 1.05;
{ const top = new THREE.Mesh(TABLE_TOP, new THREE.MeshLambertMaterial({ vertexColors: true })), leg = new THREE.Mesh(TABLE_LEG, new THREE.MeshLambertMaterial({ vertexColors: true })), base = new THREE.Mesh(TABLE_BASE, new THREE.MeshLambertMaterial({ vertexColors: true }));
  top.position.y = TY; top.scale.set(1.6, 1, 1.6); leg.scale.y = TY; base.scale.set(1.5, 1, 1.5); for (const m of [top, leg, base]) { m.castShadow = m.receiveShadow = true; scene.add(m); } }
const cup = new THREE.Mesh(CUP_SAUCER, new THREE.MeshLambertMaterial({ vertexColors: true })); cup.position.set(-0.1, TY, 0.62); scene.add(cup);
// the ten café tables round the square, each under an umbrella: two people at each, the same game
const RING = []; for (let k = 0; k < 10; k++) { const a = (k * 36 + 12) * Math.PI / 180, r = k % 2 ? 9.6 : 8.4; RING.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, a }); }
const WINNER = 3;                                                               // the one table in ten where the one chip takes all ten
const UMB = [[0xC8423A, 0xF6EFE2], [0x2FA39A, 0xF6EFE2], [0x3B6FB8, 0xF6EFE2], [0xE0A23A, 0xF6EFE2], [0x7A4FA0, 0xF6EFE2]];
const TOPM = new THREE.MeshLambertMaterial({ vertexColors: true });
for (const [k, p] of RING.entries()) {
  const top = new THREE.Mesh(TABLE_TOP, TOPM), leg = new THREE.Mesh(TABLE_LEG, TOPM), base = new THREE.Mesh(TABLE_BASE, TOPM); top.position.set(p.x, TY, p.z); leg.position.set(p.x, 0, p.z); leg.scale.y = TY; base.position.set(p.x, 0, p.z);
  for (const m of [top, leg, base]) { m.castShadow = true; m.receiveShadow = true; scene.add(m); }
  const u = umbrella(1.25, ...UMB[k % UMB.length]); u.position.set(p.x, 0.35, p.z); u.castShadow = true; scene.add(u);
}
// people: the crowd geometry instanced (two players at each café table, passers-by), you and your friend and the onlookers as full figures
const CG = crowdGeos(); const CROWD = [];
{ const cr = rng(10701), tops = [0x3B6FB8, 0xC8423A, 0x2FA39A, 0x7A4FA0, 0xE8E2D0, 0x23315E, 0x6A8A3A, 0x4C9A62, 0xD94F70, 0x9A9FA6];
  for (const [k, p] of RING.entries()) for (const s of [-1, 1]) { const tx = -Math.sin(p.a), tz = Math.cos(p.a); const x = p.x + tx * s * 0.95, z = p.z + tz * s * 0.95; CROWD.push({ x, z, f: Math.atan2(-(p.z - z), p.x - x), top: tops[Math.floor(cr() * 10)], skin: SKIN[Math.floor(cr() * 5)], hair: [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6][Math.floor(cr() * 5)], ph: cr() * 6, tab: k }); }
  for (let k = 0; k < 16; k++) { const a = cr() * Math.PI * 2, r = 13 + cr() * 8; CROWD.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, f: cr() * 6.28, top: tops[Math.floor(cr() * 10)], skin: SKIN[Math.floor(cr() * 5)], hair: 0x2A1E16, ph: cr() * 6, walk: (cr() - 0.5) * 1.4 }); } }
const crB = new THREE.InstancedMesh(CG.body, new THREE.MeshLambertMaterial({ vertexColors: true }), CROWD.length), crH = new THREE.InstancedMesh(CG.head, new THREE.MeshLambertMaterial({ vertexColors: true }), CROWD.length), crR = new THREE.InstancedMesh(CG.hair, new THREE.MeshLambertMaterial({ vertexColors: true }), CROWD.length);
{ const c = new THREE.Color(); CROWD.forEach((p, i) => { crB.setColorAt(i, c.set(p.top)); crH.setColorAt(i, c.set(p.skin)); crR.setColorAt(i, c.set(p.hair)); }); }
for (const m of [crB, crH, crR]) { m.frustumCulled = false; m.castShadow = true; scene.add(m); }
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _p4 = new THREE.Vector3(), _s4 = new THREE.Vector3(), _ax = new THREE.Vector3(0, 1, 0);
function updateCrowd(t) {
  CROWD.forEach((p, i) => { let x = p.x, z = p.z;
    if (p.walk) { const a0 = Math.atan2(p.z, p.x) + p.walk * t * 0.05; const r = Math.hypot(p.x, p.z); x = Math.cos(a0) * r; z = Math.sin(a0) * r; }
    const res = p.tab != null ? resAt(p.tab, t) : 0, hop = p.tab === WINNER ? Math.max(0, Math.sin(t * 9 + p.ph)) * 0.16 * res : 0;
    const bob = 0.012 * Math.sin(t * 1.7 + p.ph) + (p.walk ? Math.abs(Math.sin(t * 7 + p.ph)) * 0.05 : 0) + hop;
    const f = p.walk ? Math.atan2(-(Math.cos(Math.atan2(p.z, p.x) + p.walk * t * 0.05 + 0.01) * Math.hypot(p.x, p.z) - x) * 0, 1) + p.f : p.f;
    _q4.setFromAxisAngle(_ax, f); _s4.set(1, 1, 1);
    _p4.set(x, bob, z); crB.setMatrixAt(i, _m4.compose(_p4, _q4, _s4));
    _p4.set(x, 1.48 + bob, z); crH.setMatrixAt(i, _m4.compose(_p4, _q4, _s4)); crR.setMatrixAt(i, _m4.compose(_p4, _q4, _s4)); });
  crB.instanceMatrix.needsUpdate = crH.instanceMatrix.needsUpdate = crR.instanceMatrix.needsUpdate = true;
}
const faceTo = (dx, dz) => Math.atan2(-dz, dx);
const YOU0 = [1.5, 0.0], FR0 = [-1.5, 0.0];
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.14 });
const youG = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5 }); youG.material = YOU_MAT; youG.position.set(YOU0[0], 0, YOU0[1]); youG.rotation.y = faceTo(-1, 0); youG.castShadow = true; scene.add(youG);
const friend = person({ robe: 0x2F6FD8, skin: SKIN[1], short: 0x1C1C22, shirt: 0xFFFFFF }); friend.position.set(FR0[0], 0, FR0[1]); friend.rotation.y = faceTo(1, 0); friend.castShadow = true; scene.add(friend);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.66, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false })); youRing.position.set(YOU0[0], 0.03, YOU0[1]); scene.add(youRing);
// onlookers round the middle table
const LOOKERS = [[80, 0x3B6FB8, 0x2A1E16], [118, 0xC8423A, 0x4A3222], [152, 0x4C9A62, 0x6B4A2E], [208, 0x8A5A9A, 0x1C1C22], [242, 0x23315E, 0x9A9FA6], [280, 0xD94F70, 0x2A1E16], [318, 0xE8E2D0, 0x4A3222]].map(([a, top, hair]) => [Math.cos(a * Math.PI / 180) * 2.45, Math.sin(a * Math.PI / 180) * 2.45, top, hair]);
const lookers = LOOKERS.map(([x, z, top, hair], i) => { const m = person({ robe: top, skin: SKIN[(i * 2 + 1) % 5], short: hair, s: 0.95 + (i % 3) * 0.04 }); m.position.set(x, 0, z); m.rotation.y = faceTo(-x, -z); m.castShadow = true; m.userData = { x, z, ph: i * 1.3 }; scene.add(m); return m; });

// ───────────────────────── chips and the coin
const CHIP_R = 0.13, CHIP_H = 0.058;
function chipGeo(c, stripe) { const b = new GB(); b.cyl(CHIP_R, CHIP_R, CHIP_H, 16, c, 0, CHIP_H / 2, 0); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; b.box(0.03, CHIP_H + 0.004, 0.022, stripe, Math.cos(a) * (CHIP_R - 0.01), CHIP_H / 2, Math.sin(a) * (CHIP_R - 0.01), 0, -a, 0); } b.cyl(CHIP_R * 0.55, CHIP_R * 0.55, CHIP_H + 0.003, 12, stripe, 0, CHIP_H / 2, 0); b.cyl(CHIP_R * 0.45, CHIP_R * 0.45, CHIP_H + 0.006, 12, c, 0, CHIP_H / 2, 0); return b.geo(); }
const AMB_G = chipGeo(0xF7A600, 0xFFFFFF), BLU_G = chipGeo(0x2F6FD8, 0xFFFFFF), CHIP_M = new THREE.MeshLambertMaterial({ vertexColors: true });
const MY = [0.48, TY, 0.06], HIS = [-0.48, TY, -0.06];
// ten chips: index 0 is yours (amber); 1..9 are his (blue). Chip 1 slides to you on the rehook flip and back at the reset.
const CH = []; for (let k = 0; k < 10; k++) { const m = new THREE.Mesh(k ? BLU_G : AMB_G, CHIP_M); m.castShadow = true; scene.add(m); CH.push(m); }
function chipsAt(t) {
  const out = []; const s1 = eio(seg(t, T.slide1, T.slide1 + 0.5)) - eio(seg(t, T.reset, T.reset + 0.5)), arc = Math.sin(Math.PI * c01(seg(t, T.slide1, T.slide1 + 0.5) - seg(t, T.reset, T.reset + 0.5) < 0 ? 0 : (t < T.reset ? seg(t, T.slide1, T.slide1 + 0.5) : seg(t, T.reset, T.reset + 0.5))));
  out.push([MY[0], TY, MY[2]]);
  for (let k = 1; k < 10; k++) {
    if (k === 9) { const a = [HIS[0], TY + 8 * CHIP_H, HIS[2]], b = [MY[0], TY + CHIP_H, MY[2]]; out.push([lerp(a[0], b[0], s1), lerp(a[1], b[1], s1) + arc * 0.35, lerp(a[2], b[2], s1)]); }
    else out.push([HIS[0], TY + (k - 1) * CHIP_H, HIS[2]]);
  }
  return out;
}
const COIN_R = 0.16;
const coinG = (() => { const b = new GB(); b.cyl(COIN_R, COIN_R, 0.014, 20, 0xE8B83A, 0, 0, 0); b.cyl(COIN_R * 0.7, COIN_R * 0.7, 0.018, 16, 0xFFD45A, 0, 0, 0); b.box(0.07, 0.02, 0.02, 0xC8942A, 0, 0.002, 0); return b.geo(); })();
const coin = new THREE.Mesh(coinG, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x6A4A00, emissiveIntensity: 0.35 })); coin.castShadow = true; scene.add(coin);
const coinGlow = glowSprite(1.6, 0xFFE07A);
function coinAt(t) {                     // [x, y, z, spin angle]
  const top = 2.25;
  if (t < T.slow0) { const u = seg(t, T.flip0, T.slow0); return [0.05, lerp(1.35, top, eo(u)), 0, t * 16]; }
  if (t < T.fall0) { return [0.05, top + 0.04 * Math.sin((t - T.slow0) * 1.6), 0, T.slow0 * 16 + (t - T.slow0) * 2.2]; }
  if (t < T.land) { const u = seg(t, T.fall0, T.land); return [0.05, lerp(top, TY + 0.012, u * u), 0, T.slow0 * 16 + (T.fall0 - T.slow0) * 2.2 + u * 9]; }
  if (t < T.flipAgain) return [0.05, TY + 0.012, 0, Math.PI * 2 * Math.ceil((T.slow0 * 16 + (T.fall0 - T.slow0) * 2.2 + 9) / (Math.PI * 2))];
  const u = seg(t, T.flipAgain, T.flipAgain + 1.2); return [0.05, TY + 0.012 + Math.sin(Math.PI * Math.min(1, u)) * 1.1, 0, (t - T.flipAgain) * 18];
}
// the ten café tables' coins: up at 1.5 s; each table's game finishes (nine: the one chip is gone; one: all ten) between "all ten" and "one time in ten"
const RCOIN = RING.map((p, k) => { const m = new THREE.Mesh(coinG, coin.material); m.scale.setScalar(2.6); scene.add(m); const g = glowSprite(3.4, 0xFFE07A); return { m, g, t0: T.beat2 + (k % 5) * 0.05 + (k > 4 ? 0.12 : 0) }; });
const RES_T = RING.map((p, k) => T.res0 + [0.0, 0.32, 0.6, 0.86, 1.1, 0.18, 0.45, 0.74, 0.98, 1.22][k] * (T.ten6b - T.res0 + 0.1) / 1.25);
RES_T[WINNER] = T.ten6b + 0.05;                                                 // the winner finishes last, on "ten"
const resAt = (k, t) => seg(t, RES_T[k], RES_T[k] + 0.3);
const RES_MARK = RING.map((p, k) => { const m = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.95, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: k === WINNER ? 0x3BE08E : 0xFF5A4E, transparent: true, opacity: 0, toneMapped: false, depthWrite: false })); m.position.set(p.x, 0.04, p.z); scene.add(m); return m; });
const winGlow = glowSprite(6, 0x8CFFB8); winGlow.position.set(RING[WINNER].x, 3.6, RING[WINNER].z);

// ───────────────────────── the big screen at the end of the square (faces +x, towards the table): rises at the turn
const SX = -15.5, SYC = 4.6, SW = 5.4, SHh = 5.8;
const SCR = new THREE.Group(); scene.add(SCR);
{ const b = new GB(); b.box(0.4, SHh + 0.4, SW + 0.4, 0x23262E, SX - 0.22, SYC, 0); for (const z of [-SW * 0.33, SW * 0.33]) b.box(0.3, SYC - SHh / 2 + 0.2, 0.3, 0x3A3F48, SX - 0.25, (SYC - SHh / 2) / 2, z); b.box(1.6, 0.3, SW * 0.9, 0x3A3F48, SX - 0.3, 0.15, 0); const m = b.mesh(); m.castShadow = true; SCR.add(m); }
const SD = canvasTex(760, 816);
const scrMesh = new THREE.Mesh(new THREE.PlaneGeometry(SW, SHh), new THREE.MeshBasicMaterial({ map: SD.tx, toneMapped: false, fog: false })); scrMesh.rotation.y = Math.PI / 2; scrMesh.position.set(SX, SYC, 0); SCR.add(scrMesh);
const scrGlow = glowSprite(10, 0xBFD8FF); scrGlow.position.set(SX + 1.0, SYC, 0);
// the chart on the screen at the turn: a price with no trend
const CAND = []; { let v = 0.5; const cr = rng(9); for (let i = 0; i < 40; i++) { const d = (cr() - 0.5) * 0.12; CAND.push([v, v + d]); v = Math.max(0.15, Math.min(0.85, v + d)); } }
// ten accounts from $100: a fair walk in steps of $50 until $0 or $1,000 (nine end at $0, one gets to $1,000)
const PATHS = []; { const pr = rng(4411); let gotWin = false;
  while (PATHS.length < 10) { let v = 100; const p = [v]; while (v > 0 && v < 1000 && p.length < 400) { v += pr() < 0.5 ? 50 : -50; p.push(v); }
    const won = v >= 1000; if (won && !gotWin && p.length > 40 && p.length < 140) { gotWin = true; PATHS.push(p); } else if (!won && v <= 0 && PATHS.filter(q => q[q.length - 1] <= 0).length < 9 && p.length < 46) PATHS.push(p); }
  const wi = PATHS.findIndex(q => q[q.length - 1] >= 1000); PATHS.push(PATHS.splice(wi, 1)[0]); }          // the winner is drawn last
const PMAX = Math.max(...PATHS.map(p => p.length));
function drawScreen(t) {
  const g = SD.g, Wc = 760, Hc = 816; g.fillStyle = '#0B0F1E'; g.fillRect(0, 0, Wc, Hc);
  g.strokeStyle = 'rgba(255,255,255,0.06)'; g.lineWidth = 2; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(30, 120 + i * (Hc - 160) / 8); g.lineTo(Wc - 30, 120 + i * (Hc - 160) / 8); g.stroke(); }
  if (t < T.b10 - 0.1) {                    // a price, one candle every 0.4 s; at the turn "50/50?"
    const n = Math.min(CAND.length, 12 + Math.floor(Math.max(0, t - T.rise) / 0.4)), first = Math.max(0, n - 16), cw = (Wc - 80) / 16;
    for (let i = first; i < n; i++) { const [o, c] = CAND[i], up = c >= o, x = 40 + (i - first) * cw, y0 = Hc - 70 - o * (Hc - 260), y1 = Hc - 70 - c * (Hc - 260); g.fillStyle = up ? '#2FD27F' : '#FF5A4E'; g.fillRect(x + cw * 0.2, Math.min(y0, y1), cw * 0.6, Math.max(6, Math.abs(y1 - y0))); g.fillRect(x + cw * 0.47, Math.min(y0, y1) - 16, cw * 0.06, Math.abs(y1 - y0) + 32); }
    ctext(g, 'YOUR TRADE', Wc / 2, 70, '800 46px Inter', '#FFD27A');
    const a = win(t, T.trade2 - 0.1, T.b4 + 0.4, 0.2, 0.3); if (a > 0.01) { g.globalAlpha = a; rr(g, 120, 230, 520, 230, 34); g.fillStyle = 'rgba(8,10,26,0.9)'; g.fill(); g.strokeStyle = '#F7A600'; g.lineWidth = 5; g.stroke(); ctext(g, '50/50?', Wc / 2, 348, '800 140px JBM', '#FFFFFF'); g.globalAlpha = 1; }
  } else {                                  // your account: $100 chasing $1,000
    const X0 = 150, X1 = Wc - 40, YT = 200, YB = Hc - 190, y = v => YB - (v / 1000) * (YB - YT);
    ctext(g, 'YOUR ACCOUNT', Wc / 2, 70, '800 46px Inter', '#FFD27A');
    const tl = eo(seg(t, T.thousand10 - 0.15, T.thousand10 + 0.45));                     // the $1,000 line draws itself on "a thousand"
    g.strokeStyle = '#3BE08E'; g.lineWidth = 6; g.setLineDash([20, 12]); g.beginPath(); g.moveTo(X0, YT); g.lineTo(lerp(X0, X1, tl), YT); g.stroke();
    g.strokeStyle = '#FF5A4E'; g.beginPath(); g.moveTo(X0, YB); g.lineTo(X1, YB); g.stroke(); g.setLineDash([]);
    if (tl > 0.01) { g.globalAlpha = tl; ctext(g, '$1,000', X0 - 12, YT, '800 38px JBM', '#3BE08E', 'right'); g.globalAlpha = 1; }
    ctext(g, '$0', X0 - 12, YB, '800 38px JBM', '#FF5A4E', 'right');
    // the walks: first ten at 1x speed (S11), then again ten times faster (S12, leverage)
    const lev = t > T.lev12 - 0.1, t0 = lev ? T.lev12 + 0.15 : T.one11 - 0.75, dur = lev ? 1.1 : (T.best11 + 0.1 - t0), u = c01((t - t0) / dur);
    const show = t > T.edge11 - 0.2;
    if (show) PATHS.forEach((p, k) => { const last = p[p.length - 1], wn = last >= 1000; const stepsShown = Math.min(p.length - 1, Math.floor(u * PMAX)); if (stepsShown < 1) return;
      g.strokeStyle = wn ? '#3BE08E' : 'rgba(255,120,110,0.9)'; g.lineWidth = wn ? 8 : 5; g.beginPath();
      for (let i = 0; i <= stepsShown; i++) { const x = X0 + (i / PMAX) * (X1 - X0), yy = y(p[i]); if (!i) g.moveTo(x, yy); else g.lineTo(x, yy); } g.stroke();
      if (stepsShown >= p.length - 1) { const x = X0 + ((p.length - 1) / PMAX) * (X1 - X0); g.fillStyle = wn ? '#3BE08E' : '#FF5A4E'; g.beginPath(); g.arc(x, y(last), wn ? 18 : 12, 0, Math.PI * 2); g.fill(); } });
    // you: the amber chip slides in to $100 on "your account"
    const cin = eo(seg(t, T.account10 - 0.1, T.account10 + 0.5)), cx = lerp(-60, X0, cin), hp = 1 + 0.25 * win(t, T.hundred10 - 0.05, T.hundred10 + 0.3, 0.08, 0.25);
    g.fillStyle = '#F7A600'; g.beginPath(); g.arc(cx, y(100), 24 * hp, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#FFFFFF'; g.lineWidth = 4; g.setLineDash([8, 7]); g.beginPath(); g.arc(cx, y(100), 17 * hp, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
    { const a = seg(t, T.hundred10 - 0.1, T.hundred10 + 0.2); if (a > 0) { g.globalAlpha = a; ctext(g, '$100 · you', X0 + 34, y(100) - 40, '800 36px JBM', '#F7A600', 'left'); g.globalAlpha = 1; } }
    const done = PATHS.filter(p => Math.min(p.length - 1, Math.floor(u * PMAX)) >= p.length - 1), nw = done.filter(p => p[p.length - 1] >= 1000).length;
    if (show) { rr(g, Wc / 2 - 150, 112, 300, 62, 18); g.fillStyle = nw ? '#3BE08E' : 'rgba(255,255,255,0.12)'; g.fill(); ctext(g, `${nw} of ${done.length}`, Wc / 2, 144, '800 40px JBM', nw ? '#06281A' : '#FFFFFF'); }
    if (lev) { const a = seg(t, T.lev12 - 0.1, T.lev12 + 0.2); g.globalAlpha = a; rr(g, Wc - 250, Hc - 120, 210, 56, 16); g.fillStyle = '#F7A600'; g.fill(); ctext(g, 'LEVERAGE', Wc - 145, Hc - 91, '800 30px Inter', '#1C1300'); g.globalAlpha = 1; }
  }
  SD.tx.needsUpdate = true;
}

// ───────────────────────── camera path (spherical keys around a target; `dn` puts the subject that many degrees under the middle)
const CAM = [
  { t: 0, tg: [0.6, 1.5, 0.15], d: 7.6, az: 36, el: 18, dn: 4 },                                                    // frame 0: over your shoulder, the coin in the air, the crowd round the table
  { t: 1.0, tg: [0.1, 1.5, 0], d: 7.0, az: 30, el: 17, dn: 4, mv: 1 },
  { t: T.beat2 + 0.55, tg: [-1.5, 1.2, 0], d: 21, az: 52, el: 33, dn: 5, mv: 1 },                             // 1.5 s: coins fly up over the café tables
  { t: T.turn + 0.1, tg: [-2.5, 1.5, 0], d: 22, az: 58, el: 30, dn: 5 },
  { t: T.trade2 + 0.3, tg: [SX, SYC, 0], d: 17.5, az: 88, el: 6, dn: 5, mv: 1 },                          // the turn: the screen at the end of the square
  { t: T.trade2 + 0.15, tg: [SX, SYC, 0], d: 16.9, az: 86, el: 6, dn: 5 },
  { t: T.b4 - 0.2, tg: [-6.0, 2.3, 0], d: 10.5, az: 62, el: 22, dn: 3, mv: 1 },
  { t: T.his4 + 0.3, tg: [0, TY + 0.15, 0], d: 3.5, az: 23, el: 26, dn: 2, mv: 1 },                            // your one chip against his nine
  { t: T.flip4, tg: [0, TY + 0.2, 0], d: 3.2, az: 14, el: 22, dn: 2 },
  { t: T.b5 + 0.4, tg: [0.05, 2.05, 0], d: 3.6, az: 10, el: 6, dn: 1, mv: 1 },                                 // the coin, hanging: every flip is fifty-fifty
  { t: T.b6 - 0.5, tg: [0.05, 2.0, 0], d: 4.0, az: 4, el: 8, dn: 1 },
  { t: T.all6, tg: [0, 1.5, 0], d: 13, az: 25, el: 42, dn: 3, mv: 1 },
  { t: T.ten6a + 0.75, tg: [-0.5, 0, 0], d: 44, az: 48, el: 58, dn: 4, mv: 1 },                                // the whole square: nine tables lose, one takes all ten
  { t: T.b7 + 0.2, tg: [-0.5, 0, 0], d: 42, az: 54, el: 58, dn: 4 },
  { t: T.share7 + 0.15, tg: [0, 1.4, 0], d: 15, az: 58, el: 44, dn: 4, mv: 1 },
  { t: T.chips7 + 0.35, tg: [0, 1.4, 0], d: 6.6, az: 60, el: 18, dn: 4, mv: 1 },                               // back down to your table
  { t: T.land - 0.2, tg: [0, 1.35, 0], d: 5.4, az: 62, el: 15, dn: 3 },
  { t: T.night8, tg: [0, 1.3, 0], d: 5.0, az: 66, el: 14, dn: 3, mv: 1 },                                     // you win the first flip, the crowd cheers
  { t: T.b9 + 0.45, tg: [0, TY + 0.15, 0], d: 3.3, az: 30, el: 27, dn: 2, mv: 1 },                            // two against eight
  { t: T.two9 + 0.25, tg: [0, TY + 0.15, 0], d: 3.25, az: 26, el: 26, dn: 2 },
  { t: T.five9 + 0.1, tg: [-4.5, 2.5, 0], d: 9.5, az: 60, el: 20, dn: 3, mv: 1 },
  { t: T.account10 + 0.3, tg: [SX, SYC, 0], d: 17.5, az: 90, el: 7, dn: 5, mv: 1 },                     // the screen: your account
  { t: T.b11, tg: [SX, SYC, 0], d: 16.8, az: 91, el: 7, dn: 5 },
  { t: T.best11 + 0.2, tg: [SX, SYC, 0.1], d: 16.0, az: 93, el: 6, dn: 5, mv: 1 },
  { t: T.faster12 + 0.15, tg: [SX, SYC, 0.1], d: 15.6, az: 88, el: 6, dn: 5 },
  { t: T.nobody13 + 0.2, tg: [-5.0, 2.6, 0], d: 12, az: 70, el: 20, dn: 3, mv: 1 },
  { t: T.nine13 - 0.55, tg: [0, 1.35, 0], d: 5.6, az: 62, el: 16, dn: 3, mv: 1 },                            // back at the table: one against nine again
  { t: T.yet13, tg: [0, 1.35, 0], d: 5.2, az: 54, el: 16, dn: 3 },
  { t: T.b14 + 0.2, tg: [0, 1.2, 0], d: 9.5, az: 66, el: 28, dn: 3, mv: 1 },                                  // the last line: up over the square, the coin goes up again
  { t: DUR + 0.4, tg: [0, 1.0, 0], d: 13, az: 74, el: 34, dn: 3 },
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
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 1.2), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]);
  if (QP.get('dbg')) { const v = QP.get('dbg').split(',').map(Number); camera.position.set(v[0], v[1], v[2]); camera.lookAt(v[3], v[4], v[5]); }
  camera.updateMatrixWorld();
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
.pile{width:900px;box-sizing:border-box;padding:26px 0 24px;text-align:center;background:rgba(8,10,26,.9);border:2px solid rgba(255,225,160,.6);border-radius:32px;box-shadow:0 18px 50px rgba(5,7,20,.5);}
.pile .t{font:700 23px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#FFD27A;}
.pile .d{margin-top:22px;}
.pile .d i{display:inline-block;width:56px;height:56px;margin:0 6px;border-radius:50%;background:#2F6FD8;border:5px dashed rgba(255,255,255,.85);box-sizing:border-box;vertical-align:middle;}
.pile .d i.a{background:#F7A600;box-shadow:0 0 18px rgba(247,166,0,.8);}
.pile .f{margin-top:20px;font:800 64px/1 'JBM',monospace;color:#FFC84A;letter-spacing:-2px;}
.pile .f s{color:rgba(255,255,255,.5);text-decoration-thickness:6px;text-decoration-color:#FF6B5B;margin-right:26px;font-size:52px;}
.pile .src{margin-top:14px;font:500 19px/1 'Inter',sans-serif;letter-spacing:.06em;color:rgba(255,255,255,.62);}
.tag.rd{color:#fff;background:#E0483C;border-color:#E0483C;}
`; document.head.appendChild(st); }
const subChip = !BAN && !BRD && !WRD && TIM.sub ? mk('chip', TIM.sub) : null;
const youTag = mk('tag am', 'you'), ffTag = mk('tag', '50 / 50?'), friendTag = mk('tag grey', 'your friend');
const tenChip = mk('chip', 'ten tables · the same game');
const turnChip = mk('chip am', 'you do it · every trade');
const myTag = mk('tag am', 'your <b>1</b> chip'), hisTag = mk('tag lg', 'his <b>9</b>'), flipChip = mk('chip', 'one chip a flip · till one has all ten');
const ffBoard = mk('board', '<div class="t">every flip</div><div class="row"><b>50/50</b></div><div class="src">a fair coin</div>');
const winTagR = mk('tag gr', 'all <b>10</b>'), loseChip = mk('chip', '<b>9</b> tables: the one chip is gone');
const pile1 = mk('pile', '<div class="t">your share of the chips</div><div class="d">' + '<i></i>'.repeat(10) + '</div><div class="f">1 in 10</div><div class="src">fair coin, one chip a flip · exact</div>');
const p1d = [...pile1.querySelectorAll('i')];
const rehookChip = mk('chip am', 'you win the first flip · your night?'), twoTag = mk('tag am', 'you · <b>2</b>'), eightTag = mk('tag lg', 'him · <b>8</b>');
const pile2 = mk('pile', '<div class="t">two chips against eight</div><div class="d">' + '<i></i>'.repeat(10) + '</div><div class="f">1 in 5</div>');
const p2d = [...pile2.querySelectorAll('i')];
const accChip = mk('chip am', 'your account · that one chip'), exChip = mk('chip', 'no edge · no fees · a price with no trend'), levChip = mk('chip', 'leverage · faster, not more often');
const tenBoard = mk('chip', '$100 → $1,000 · <b>1</b> in <b>10</b> · at best');      // a dark chip: the gold numbers vanished on amber
const endPile = mk('pile', '<div class="t">one chip against nine = $100 chasing $1,000</div><div class="d">' + '<i class="a"></i>' + '<i></i>'.repeat(9) + '</div><div class="f"><s>50/50</s>1 in 10</div>');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
  for (const e of [pile1, pile2, endPile]) { const tt = e.querySelector('.t'); if (tt.scrollWidth > 860) tt.style.fontSize = (23 * 860 / tt.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Fair coin, one chip a flip: the one chip ends with all ten 1 time in 10, exact (gambler\u2019s ruin: Lehman, Leighton & Meyer, MIT; Sigman, Columbia).\nAccount: our example, a price with no trend and no fees (odds.py); fees make it less. Not financial advice.';
const setCls = (e, c) => { if (e.className !== c) e.className = c; };

function updateUI(t) {
  SH = shAt(t); YMIN = SH0 ? 540 + 160 * SH / SH0 : 540;
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (subChip) put(subChip, W / 2, 472, win(t, -1, T.turn - 0.1, 0.01, 0.25), 1);
  // the cover: you, the coin in the air, "50/50?"
  putW(youTag, proj(YOU0[0], 1.93, YOU0[1]), Math.max(win(t, -1, T.turn + 0.2, 0.01, 0.2), win(t, T.rehook + 0.1, T.slide1 + 0.3, 0.2, 0.2), win(t, T.nobody13 + 0.6, T.maybe1 - 0.2, 0.2, 0.2)), 1);
  { const c = coinAt(t); putW(ffTag, proj(c[0], c[1] + 0.32, c[2]), win(t, -1, T.beat2 + 0.4, 0.01, 0.25), 1); }
  putW(friendTag, proj(FR0[0], 2.25, FR0[1]), win(t, 0.35, T.beat2 + 0.3, 0.2, 0.2), pop(t, 0.35));
  put(tenChip, W / 2, 472, win(t, T.beat2 + 0.25, T.turn + 0.15, 0.2, 0.2), pop(t, T.beat2 + 0.25));
  put(turnChip, W / 2, 472, win(t, T.turn + 0.3, T.why + 0.2, 0.2, 0.2), pop(t, T.turn + 0.3));
  // one chip against nine
  { const a = proj(MY[0], TY + CHIP_H, MY[2]), b = proj(HIS[0], TY + 9 * CHIP_H, HIS[2]); putW(myTag, [a[0], a[1] - 95, a[2]], win(t, T.one4, T.b5 + 0.2, 0.18, 0.2), pop(t, T.one4)); putW(hisTag, [b[0], b[1] - 95, b[2]], win(t, T.nine4 - 0.1, T.b5 + 0.2, 0.18, 0.2), pop(t, T.nine4 - 0.1)); }
  put(flipChip, W / 2, 472, win(t, T.one4b - 0.05, T.b5 + 0.3, 0.2, 0.2), pop(t, T.one4b - 0.05));
  put(ffBoard, W / 2, 1150, win(t, T.ff5 - 0.15, T.take6 + 0.4, 0.22, 0.25), pop(t, T.ff5 - 0.15));
  // the ten tables
  { const p = proj(RING[WINNER].x, 4.4, RING[WINNER].z); putW(winTagR, p, win(t, RES_T[WINNER] + 0.1, T.b7 + 1.2, 0.2, 0.25), pop(t, RES_T[WINNER] + 0.1)); }
  put(loseChip, W / 2, 472, win(t, T.res0 + 0.5, T.b7 - 0.1, 0.2, 0.2), pop(t, T.res0 + 0.5));
  { const o = win(t, T.b7 + 0.15, T.rehook + 0.05, 0.25, 0.25); p1d.forEach((e, i) => setCls(e, i === 0 && t > T.share7 - 0.1 ? 'a' : '')); put(pile1, W / 2, 1180, o, pop(t, T.b7 + 0.15)); }
  // the rehook: the coin lands, you win: two against eight
  put(rehookChip, W / 2, 412, win(t, T.land + 0.1, T.isnt9 + 0.2, 0.18, 0.2), pop(t, T.land + 0.1));
  { const a = proj(MY[0], TY + 2 * CHIP_H, MY[2]), b = proj(HIS[0], TY + 8 * CHIP_H, HIS[2]); putW(twoTag, [a[0], a[1] - 95, a[2]], win(t, T.slide1 + 0.45, T.b10 - 0.2, 0.18, 0.2), pop(t, T.slide1 + 0.45)); putW(eightTag, [b[0], b[1] - 95, b[2]], win(t, T.slide1 + 0.45, T.b10 - 0.2, 0.18, 0.2), pop(t, T.slide1 + 0.45)); }
  { const o = win(t, T.two9 - 0.1, T.b10 - 0.05, 0.22, 0.25); p2d.forEach((e, i) => setCls(e, i < 2 ? 'a' : '')); put(pile2, W / 2, 1220, o, pop(t, T.two9 - 0.1)); }
  // the account
  put(accChip, W / 2, 472, win(t, T.account10 - 0.05, T.edge11 - 0.1, 0.2, 0.2), pop(t, T.account10 - 0.05));
  put(exChip, W / 2, 472, win(t, T.edge11 - 0.05, T.lev12 - 0.1, 0.2, 0.2), pop(t, T.edge11 - 0.05));
  put(levChip, W / 2, 472, win(t, T.lev12, T.b13 - 0.1, 0.2, 0.2), pop(t, T.lev12));
  put(tenBoard, W / 2, 412, win(t, T.ten11 - 0.05, T.b13 - 0.1, 0.22, 0.2), pop(t, T.ten11 - 0.05));
  // the hit
  put(endPile, W / 2, 1220, win(t, T.nine13 - 0.1, T.maybe1 - 0.05, 0.22, 0.25), pop(t, T.nine13 - 0.1));
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 900, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t);
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  updateCrowd(t);
  // the coin
  { const c = coinAt(t); coin.position.set(c[0], c[1], c[2]); coin.rotation.set(c[3] + (c[1] > TY + 0.05 ? 1.0 : 0), 0, 0.3); coinGlow.position.set(c[0], c[1], c[2]); coinGlow.material.opacity = c[1] > TY + 0.1 ? 0.7 : 0.25 * (1 - seg(t, T.land, T.land + 0.6)); }
  // onlookers lean in while the coin hangs, cheer when you win the first flip
  { const cheer = win(t, T.land + 0.05, T.isnt9 + 0.2, 0.12, 0.4); lookers.forEach(m => { const d = m.userData; m.position.y = Math.max(0, Math.sin(t * 9 + d.ph)) * 0.13 * cheer + 0.01 * Math.sin(t * 1.6 + d.ph); m.rotation.z = 0.05 * win(t, 0.8, T.land, 0.6, 0.3); }); youG.position.y = Math.max(0, Math.sin(t * 8)) * 0.1 * cheer; }
  // chips
  { const ps = chipsAt(t); CH.forEach((m, k) => { const p = ps[k]; m.position.set(p[0], p[1], p[2]); }); }
  // the café tables' coins and results
  RCOIN.forEach((c, k) => { const p = RING[k], up = seg(t, c.t0, c.t0 + 0.45), res = resAt(k, t), h = 2.9 + 1.6 * eo(up) - 1.9 * eio(res);
    c.m.visible = t > c.t0; c.m.position.set(p.x, h, p.z); c.m.rotation.set(t * (8 - 6 * res) + k, 0, 0.3); c.g.position.set(p.x, h, p.z); c.g.material.opacity = 0.75 * up * (1 - res * 0.6);
    const mk2 = RES_MARK[k]; mk2.material.opacity = 0.85 * res * (1 - seg(t, T.rehook - 0.4, T.rehook + 0.2)); mk2.scale.setScalar(0.85 + 0.15 * back(c01(res))); });
  winGlow.material.opacity = 0.8 * resAt(WINNER, t) * (1 - seg(t, T.rehook - 0.4, T.rehook + 0.2));
  // the screen: rises at the turn, goes dark on the last line
  { const up = back(seg(t, T.rise, T.rise + 0.7)); SCR.visible = t > T.rise; SCR.position.y = -(1 - up) * 9.5; scrGlow.material.opacity = 0.35 * up * (1 - seg(t, T.sink, T.sink + 0.6)); if (SCR.visible) drawScreen(t); scrMesh.material.color.setScalar(1 - 0.75 * seg(t, T.sink, T.sink + 0.6)); }
  youRing.scale.setScalar(1.1 + 0.08 * Math.sin(t * 5));

  setCamera(t);
  dome.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(60, Math.max(10, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 200, camTg.y + sd[1] * 200, camTg.z + sd[2] * 200);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[-0.95, 0.95, -0.95, 0.95, 0, 1.1, 'table'], [SX - 0.6, SX + 0.3, -SW / 2 - 0.3, SW / 2 + 0.3, 0, SYC + SHh / 2 + 0.3, 'screen'], [YOU0[0] - 0.4, YOU0[0] + 0.4, YOU0[1] - 0.4, YOU0[1] + 0.4, 0, 2.0, 'you'], [FR0[0] - 0.4, FR0[0] + 0.4, FR0[1] - 0.4, FR0[1] + 0.4, 0, 2.0, 'friend']];
  for (const [x, z] of LOOKERS) boxes.push([x - 0.4, x + 0.4, z - 0.4, z + 0.4, 0, 2.0, 'looker']);
  for (const p of RING) boxes.push([p.x - 2.0, p.x + 2.0, p.z - 2.0, p.z + 2.0, 0, 3.4, 'café table']);
  boxes.push([-28, 28, -31.5, -24.5, 0, 16, 'houses N'], [-28, 28, 24.5, 31.5, 0, 16, 'houses S'], [24.5, 31.5, -28, 28, 0, 16, 'houses E'], [-31.5, -24.5, -28, 28, 0, 16, 'houses W']);
  const out = []; let cur = null;
  for (let f = 0; f < Math.ceil(DUR * 30); f++) {
    const t = f / 30; setCamera(t); const c = camera.position; let hit = null;
    for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (c.x > x0 - 0.3 && c.x < x1 + 0.3 && c.z > z0 - 0.3 && c.z < z1 + 0.3 && c.y > y0 - 0.3 && c.y < y1 + 0.3) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
const W0 = T.one11 - 0.75, WD = T.best11 + 0.1 - W0;
window.CUES = { T, DUR, open: OPEN, arm: 'N', rcoins: RCOIN.map(c => r3(c.t0)), results: RES_T.map((t, k) => [r3(t), k === WINNER ? 1 : 0]), sent: TIM.sentences.map(s => s.s),
  walks: PATHS.map(p => [r3(W0 + WD * (p.length - 1) / PMAX), p[p.length - 1] >= 1000 ? 1 : 0]), fast: PATHS.map(p => [r3(T.lev12 + 0.15 + 1.1 * (p.length - 1) / PMAX), p[p.length - 1] >= 1000 ? 1 : 0]) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 30px JBM', '800 118px JBM', '800 120px JBM', '800 64px JBM', '700 22px Inter', '700 34px Inter', '800 30px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '600 34px Figtree', '800 58px JBM', '800 22px Inter', '700 19px Inter', '800 38px JBM', '800 34px JBM'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
