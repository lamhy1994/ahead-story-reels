// The Lucky Nine (episode 85, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a town square on lottery night (built from episode 76's). A queue runs up to the lottery kiosk (you are the
// amber one in it); behind it, on a stage, the draw machine tumbles, five balls already sit in the rack and the sixth is riding up the tube on
// frame 0; a gold jackpot block glows on the stage; the big screen over the stage shows the draw. One giant word sits at the top until the
// first sentence ends (OPEN text = word): RIGGED? People in the square say it in speech bubbles. At 1.5 s the sixth ball lands, the winners
// counter runs to 433 and the square holds up its tickets (beat 2). At the turn the screen becomes your stop-loss: a price wicks down through
// it, STOP HIT. "Here's why": the rack, six multiples of nine, a lucky nine. The camera rises: 433 glowing tickets across the square, and the
// jackpot block bursts into 433 coins, one to each. Back on the screen: a round number, your stop just under it and a crowd of stops beside
// yours; the price dips onto yours and a red ring closes on it (it feels like a hunt); then every stop fires in one wave and each sale pushes
// the price lower. Real orders: twice as many stops just past round numbers. Golden light: 433 tickets and one lucky nine, a crowd of stops and
// one round number. Sunset: you, standing in the queue, where everyone stands.
import * as THREE from 'three';
import { SKIN, rng, GB, crowdGeos, bushTree, athlete, kiosk, lamp, building, bunting } from './kit.js';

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
const OPEN = Object.assign({ words: 'quote', text: 'word', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
// text: banner / board -> the top band (y 205-430) is taken for the whole video; text: word (21 Dec 2026) -> one giant word holds it until the
// first sentence ends, then lifts away. While the band is taken, everything else placed in the top band moves down by SH (put, putW, captions).
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, WRD = OPEN.text === 'word' ? (TIM.word || null) : null;
const SH0 = (BAN || BRD || WRD) ? 160 : 0; let SH = SH0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  rigged: wt(1, 'rigged') - 0.08, says1: wt(1, 'says') - 0.08, n433a: wt(1, '433') - 0.08, people1: wt(1, 'people') - 0.08, jackpot1: wt(1, 'jackpot') - 0.08,
  turn: S(2) - 0.05, stoploss: wt(2, 'stop-loss') - 0.08, hit2: wt(2, 'hit') - 0.08,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, multiple: wt(4, 'multiple') - 0.08, nine4: wt(4, 'nine') - 0.08, lucky4: wt(4, 'lucky') - 0.08,
  b5: S(5) - 0.05, hundreds: wt(5, 'Hundreds') - 0.08, pattern: wt(5, 'pattern') - 0.08, jackpot5: wt(5, 'jackpot') - 0.08, split: wt(5, 'split') - 0.08, n433b: wt(5, '433') - 0.08, ways: wt(5, 'ways') - 0.08,
  b6: S(6) - 0.05, stop6: wt(6, 'stop') - 0.08, nine6: wt(6, 'nine') - 0.08, round6: wt(6, 'round') - 0.08,
  b7: S(7) - 0.05, under: wt(7, 'under') - 0.08, crowd: wt(7, 'crowd') - 0.08,
  rehook: S(8) - 0.05, price8: wt(8, 'price') - 0.08, dips: wt(8, 'dips') - 0.08, feels: wt(8, 'feels') - 0.08, hunt: wt(8, 'hunt') - 0.08,
  b9: S(9) - 0.05, fires: wt(9, 'fires') - 0.08, once: wt(9, 'once') - 0.08, pushing: wt(9, 'pushing') - 0.08, lower: wt(9, 'lower') - 0.08,
  b10: S(10) - 0.05, show: wt(10, 'show') - 0.08, twice: wt(10, 'twice') - 0.08, stops10: wt(10, 'stops') - 0.08, past: wt(10, 'past') - 0.08, before10: wt(10, 'before') - 0.08,
  b11: S(11) - 0.05, shared: wt(11, 'shared') - 0.08, nine11: wt(11, 'nine') - 0.08, your11: wt(11, 'Your') - 0.08, shares: wt(11, 'shares') - 0.08, round11: wt(11, 'round') - 0.08,
  b12: S(12) - 0.05, maybe1: wt(12, 'Maybe', 0) - 0.1, hunted: wt(12, 'hunted') - 0.08, maybe2: wt(12, 'Maybe', 1) - 0.1, stood: wt(12, 'stood') - 0.08, everyone12: wt(12, 'everyone') - 0.08,
  end: E(12),
};
T.beat2 = 1.5;                                                       // the sixth ball lands in the rack; the winners counter runs; the square holds up its tickets
T.use = T.end + 0.3;
T.wordOut = E(1) + 0.1;                                              // text: word -> the giant word lifts away when the first sentence ends
const shAt = t => WRD ? SH0 * (1 - eio(seg(t, T.wordOut, T.wordOut + 0.45))) : SH0;
const LAND = [-9, -7, -5, -3.2, -1.4, T.beat2];                      // when each drawn ball lands in the rack (five before frame 0; the sixth on beat 2)
const FLY = 2.0;                                                     // each ball spends 2 s going up the tube and over to the rack
const DEPART = [2.75, 9.6, 30.6], JOIN = [5.6, 12.6, 32.4];          // the queue: the person at the counter leaves; somebody joins at the back
const WIN0 = T.beat2 + 0.06, WIN1 = T.people1 + 0.1;                 // the winners counter: 0 -> 433
const FIRE0 = T.fires - 0.02, FIRE_DT = 0.034;                       // the cascade: one stop after another, from yours outwards
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 170, 900);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.1, 3000);
const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.25; sun.shadow.camera.near = 1; sun.shadow.camera.far = 420; scene.add(sun, sun.target);
const hx = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const P = (top, mid, hor, fog, sunC, sunI, hemS, hemG, hemI, glow, az, el, orb, orbS) => ({ top: hx(top), mid: hx(mid), hor: hx(hor), fog: hx(fog), sunC: hx(sunC), sunI, hemS: hx(hemS), hemG: hx(hemG), hemI, glow, az, el, orb: hx(orb), orbS });
const PRE = {
  DAY: P(0x2F8FDA, 0x86C6EE, 0xF4ECD2, 0xE9E6D8, 0xFFF1D6, 3.1, 0xCFE8FF, 0xD2AE7C, 1.8, 0, 40, 52, 0xFFF8E0, 38),
  GOLDEN: P(0x3C7FCB, 0xF2C58A, 0xFFD79A, 0xF6CF9A, 0xFFC878, 2.9, 0xE8D2B0, 0xC08A55, 1.6, 0.25, 30, 24, 0xFFE0A0, 44),
  SUNSET: P(0x2E2F72, 0xE0707A, 0xFFB25E, 0xEE9A6A, 0xFF9A58, 2.5, 0xD8B8E0, 0xA87A58, 1.8, 0.65, 22, 9, 0xFFB060, 56),
  DUSK: P(0x18204E, 0x5A4A8E, 0xD07A78, 0x7A5A86, 0x9AA8F0, 1.6, 0x7A82C8, 0x4A3A50, 1.45, 1, 18, 6, 0xFFD8A0, 40),
};
// one evening: bright for the draw, the split and the screen; golden for the two crowds side by side; sunset and dusk on the last line
const SKY = [[0, 'DAY'], [T.b10 + 2.5, 'DAY'], [T.b11 + 0.6, 'GOLDEN'], [T.b12 - 0.2, 'GOLDEN'], [T.b12 + 1.2, 'SUNSET'], [T.end + 0.4, 'DUSK'], [DUR + 1, 'DUSK']];
const sky = {};
function skyAt(t) {
  let i = 0; while (i < SKY.length - 2 && t >= SKY[i + 1][0]) i++;
  const a = PRE[SKY[i][1]], b = PRE[SKY[i + 1][1]], u = sm(SKY[i][0], SKY[i + 1][0], t);
  for (const k in a) sky[k] = Array.isArray(a[k]) ? [lerp(a[k][0], b[k][0], u), lerp(a[k][1], b[k][1], u), lerp(a[k][2], b[k][2], u)] : lerp(a[k], b[k], u);
  return sky;
}
const domeG = new THREE.SphereGeometry(1900, 32, 56); domeG.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(domeG.attributes.position.count * 3), 3));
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
function canvasTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return { cv, g: cv.getContext('2d'), tx }; }
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const ctext = (g, s, x, y, font, col, al = 'center') => { g.font = font; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };

// ───────────────────────── the square: paving, the kiosk, the stage with the draw machine, the big screen, buildings, trees, lamps, bunting
const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xD9CDB6 })); ground.receiveShadow = true; scene.add(ground);
const sq = new GB();
sq.box(64, 0.02, 64, 0xE8DDC8, 2, 0.01, -2);                                                                   // the square's paving
for (let i = -15; i <= 15; i++) { sq.box(0.06, 0.025, 64, 0xD3C6AC, 2 + i * 2.1, 0.012, -2); sq.box(64, 0.025, 0.06, 0xD3C6AC, 2, 0.012, -2 + i * 2.1); }
// the kiosk: front (counter) toward +z, at the end of the queue
const KX = 0, KZ = -3.5;
const kio = kiosk(); kio.position.set(KX, 0, KZ); kio.rotation.y = -Math.PI / 2; kio.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); scene.add(kio);
// the stage behind it, to the right: the draw machine on a pedestal, the rack where the drawn balls stop
const DC = [3.6, 4.7, -11.2], DR = 1.75;                                                                         // the drum: centre and radius
const RACK = Array.from({ length: 6 }, (_, k) => [1.75 + k * 0.74, 1.42, -8.75]);                               // the six slots
sq.box(9.5, 0.7, 5.6, 0x2B3550, 3.6, 0.35, -11.0); sq.box(9.6, 0.12, 0.12, 0xF7A600, 3.6, 0.66, -8.22);       // stage + amber edge
sq.box(9.5, 0.12, 0.3, 0xF2EEE2, 3.6, 0.76, -8.4);
sq.box(2.4, 0.22, 0.5, 0xC9C2B4, 3.6, 0.11, -8.2);                                                              // a step
sq.cyl(0.5, 0.7, 2.3, 10, 0x8A8F96, DC[0], 0.7 + 1.15, DC[2]); sq.cyl(0.9, 0.9, 0.18, 14, 0x5A5F66, DC[0], 2.95, DC[2]);      // pedestal
sq.box(4.7, 0.45, 0.6, 0x1C2238, 3.6, 1.0, -8.75); sq.box(4.9, 0.08, 0.7, 0xF7A600, 3.6, 1.24, -8.75);            // the rack's stand
sq.cyl(0.13, 0.13, 3.25, 8, 0xE9EEF2, DC[0], DC[1] + DR + 1.55, DC[2]);                                          // the tube's collar (the tube itself is glass)
// the big screen over the stage, on two posts, facing +z
const SCC = [3.6, 10.7, -14.6], SCW = 11.2, SCH = 6.3;
const SX = cx => SCC[0] + (cx / 1024 - 0.5) * SCW, SY = cy => SCC[1] + (0.5 - cy / 576) * SCH;       // a point on the screen's canvas, in the world
for (const s of [-1, 1]) sq.box(0.5, SCC[1] + SCH / 2, 0.5, 0x4A4E58, SCC[0] + s * (SCW / 2 - 1.3), (SCC[1] + SCH / 2) / 2, SCC[2] - 0.45);
sq.box(SCW + 0.7, SCH + 0.7, 0.4, 0x1A1C22, SCC[0], SCC[1], SCC[2] - 0.25);
// stage floodlights
for (const s of [-1, 1]) { sq.cyl(0.12, 0.16, 5.8, 6, 0x5A5F66, 3.6 + s * 5.2, 2.9, -8.6); sq.box(0.7, 0.45, 0.5, 0x3A3F48, 3.6 + s * 5.2, 5.9, -8.4); }
// the jackpot's plinth on the stage (the gold block sits on it)
const JB = [7.15, 0.7, -10.3];
sq.box(1.9, 0.3, 1.5, 0x1C2238, JB[0], JB[1] + 0.15, JB[2]); sq.box(2.0, 0.06, 1.6, 0xF7A600, JB[0], JB[1] + 0.31, JB[2]);
const sqM = sq.mesh(); sqM.receiveShadow = true; sqM.castShadow = true; scene.add(sqM);
// the drum (glass) and its spinning hoop
const drumM = new THREE.MeshLambertMaterial({ color: 0xDDEFFF, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide });
const drum = new THREE.Mesh(new THREE.SphereGeometry(DR, 28, 18), drumM); drum.position.set(...DC); drum.renderOrder = 3; scene.add(drum);
const hoop = new THREE.Mesh(new THREE.TorusGeometry(DR + 0.06, 0.07, 6, 40), new THREE.MeshLambertMaterial({ color: 0xC9CED6 })); hoop.position.set(...DC); scene.add(hoop);
const hoop2 = new THREE.Mesh(new THREE.TorusGeometry(DR + 0.06, 0.05, 6, 40), new THREE.MeshLambertMaterial({ color: 0xF7A600 })); hoop2.position.set(...DC); hoop2.rotation.x = Math.PI / 2; scene.add(hoop2);
const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 3.2, 12, 1, true), new THREE.MeshLambertMaterial({ color: 0xDDEFFF, transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide })); tube.position.set(DC[0], DC[1] + DR + 1.55, DC[2]); tube.renderOrder = 3; scene.add(tube);
// the balls tumbling inside
const BALL_G = new THREE.SphereGeometry(0.21, 12, 8);
const NBD = 34, dBalls = new THREE.InstancedMesh(BALL_G, new THREE.MeshLambertMaterial({ color: 0xffffff }), NBD); dBalls.frustumCulled = false; scene.add(dBalls);
const DB = []; { const r = rng(8502); for (let i = 0; i < NBD; i++) DB.push({ a: [r() * 6.28, r() * 6.28, r() * 6.28], w: [4.2 + r() * 3.4, 5.1 + r() * 3.0, 3.8 + r() * 3.6] }); }
const _col = new THREE.Color(); DB.forEach((b, i) => dBalls.setColorAt(i, _col.set(i % 5 === 2 ? 0xF2C14E : 0xF6F3EC)));
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _p4 = new THREE.Vector3(), _s4 = new THREE.Vector3(1, 1, 1), _e = new THREE.Euler(), _ax = new THREE.Vector3(0, 1, 0);
function drumBall(b, t) { let v = [1.25 * Math.sin(t * b.w[0] + b.a[0]), -0.45 + 0.95 * Math.sin(t * b.w[1] + b.a[1]), 1.25 * Math.sin(t * b.w[2] + b.a[2])]; const L = Math.hypot(v[0], v[1], v[2]); if (L > DR - 0.3) v = v.map(c => c * (DR - 0.3) / L); return [DC[0] + v[0], DC[1] + v[1], DC[2] + v[2]]; }
// the six drawn balls, in the order they were drawn on 1 Oct 2022 (Grand Lotto 6/55): up the tube, over the arc, into their slot
const DRAWN = ['09', '45', '36', '27', '18', '54'], TIMES9 = [1, 5, 4, 3, 2, 6], SORTED = TIMES9.map(m => m - 1);   // SORTED[k]: ball k's slot once they are in order (9, 18 ... 54)
function ballTex(num) { const { g, tx } = canvasTex(128, 64); g.fillStyle = '#F6F3EC'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#FFD45A'; g.fillRect(0, 26, 128, 12); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(32, 32, 20, 0, 7); g.fill(); g.beginPath(); g.arc(96, 32, 20, 0, 7); g.fill(); ctext(g, num, 32, 34, '900 22px Figtree', '#1C1C22'); ctext(g, num, 96, 34, '900 22px Figtree', '#1C1C22'); tx.needsUpdate = true; return tx; }
const drawn = DRAWN.map(n => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 12), new THREE.MeshLambertMaterial({ map: ballTex(n), emissive: 0xFFD27A, emissiveIntensity: 0 })); m.castShadow = true; scene.add(m); return m; });
const TOPT = [DC[0], DC[1] + DR + 3.25, DC[2]];
const bez = (a, b, c, d, u) => { const v = 1 - u; return [0, 1, 2].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]); };
function drawnPos(k, t) {
  const l = LAND[k], e = l - FLY, s = RACK[k];
  if (t < e) return null;
  if (t < e + 0.8) { const u = eio((t - e) / 0.8); return [DC[0], lerp(DC[1] + DR - 0.2, TOPT[1], u), DC[2]]; }            // up the tube
  if (t < l) { const u = (t - e - 0.8) / (FLY - 0.8); return bez(TOPT, [TOPT[0], TOPT[1] + 0.9, TOPT[2] + 0.6], [s[0], s[1] + 2.4, s[2]], [s[0], s[1] + 0.32, s[2]], u * u * (3 - 2 * u)); }
  const b = Math.abs(Math.sin((t - l) * 11)) * 0.22 * Math.exp(-(t - l) * 5), s2 = RACK[SORTED[k]], h = seg(t, T.why + 0.12 + k * 0.05, T.why + 0.7 + k * 0.05), hu = eio(h);
  return [lerp(s[0], s2[0], hu), s[1] + 0.32 + b + 0.9 * Math.sin(Math.PI * h), s[2]];                  // on "here's why" each ball hops to its place in order
}
const ballsAt = t => LAND.filter(l => t >= l).length;
// the big screen (canvas)
const SCR = canvasTex(2048, 1152);                                                   // drawn at twice the size: the camera comes close
const scrM = new THREE.MeshBasicMaterial({ map: SCR.tx, toneMapped: false, fog: false });
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCW, SCH), scrM); screen.position.set(SCC[0], SCC[1], SCC[2] - 0.03); scene.add(screen);
// the kiosk's sign, facing the square
const SGN = canvasTex(512, 128); { const g = SGN.g; g.fillStyle = '#C8423A'; g.fillRect(0, 0, 512, 128); ctext(g, 'LOTTO · TICKETS', 256, 68, '900 58px Figtree', '#FFF4D6'); SGN.tx.needsUpdate = true; }
const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 0.72), new THREE.MeshBasicMaterial({ map: SGN.tx, toneMapped: false })); sign.position.set(KX, 3.45, KZ + 1.58); scene.add(sign);
// buildings around three sides of the square, trees and lamps, bunting over the queue
{ const br = rng(7603), cols = [0xEBDDC4, 0xE6CFA8, 0xD9E1E6, 0xF0D9C8, 0xDCD3BE, 0xE9E1D0], roofs = [0xA0523E, 0x8A4A3A, 0x6B7A8A, 0xB0643E];
  for (let i = 0; i < 7; i++) { const w = 7.2, h = 9 + br() * 7, m = building(w, h, 7, { color: cols[i % 6], roof: roofs[i % 4], rand: br, awning: [0xC8423A, 0x2FA39A, 0x3B6FB8, 0xF2B134][i % 4] }); m.position.set(-19 + i * 7.6, 0, -26); m.castShadow = m.receiveShadow = true; scene.add(m); }
  for (let i = 0; i < 6; i++) { const w = 7.2, h = 8 + br() * 6, m = building(w, h, 7, { color: cols[(i + 2) % 6], roof: roofs[(i + 1) % 4], rand: br, awning: [0x2FA39A, 0xC8423A, 0xF2B134][i % 3] }); m.rotation.y = Math.PI / 2; m.position.set(-22, 0, -18 + i * 7.6); m.castShadow = m.receiveShadow = true; scene.add(m); }
  for (let i = 0; i < 6; i++) { const w = 7.2, h = 8 + br() * 6, m = building(w, h, 7, { color: cols[(i + 4) % 6], roof: roofs[(i + 2) % 4], rand: br, awning: [0x3B6FB8, 0xF2B134, 0xC8423A][i % 3] }); m.rotation.y = -Math.PI / 2; m.position.set(28, 0, -18 + i * 7.6); m.castShadow = m.receiveShadow = true; scene.add(m); }
  for (const [x, z, h] of [[-15, -18, 8], [-15, -6, 8.6], [-15, 6, 7.8], [-15, 18, 8.4], [21, -16, 8.2], [21, -4, 8.8], [21, 8, 8], [21, 20, 8.6], [-9, 22, 7.6], [13, 24, 8.2]]) { const m = bushTree(h, br); m.position.set(x, 0, z); m.castShadow = true; scene.add(m); }
  for (const [x, z, r] of [[-6, -1, 0], [8.5, -1, Math.PI]]) { const m = lamp(6.2); m.position.set(x, 0, z); m.rotation.y = r; m.castShadow = true; scene.add(m); }
  const bu = new THREE.Group(); bu.add(bunting([-6, 5.9, -1], [8.5, 5.9, -1], 18, 0.7)); bu.add(bunting([-6, 5.9, -1], [-1.8, 4.2, -4.6], 8, 0.4)); bu.add(bunting([8.5, 5.9, -1], [6.2, 6.0, -8.4], 8, 0.4)); scene.add(bu); }
// stage lights (they glow at dusk) and a warm light at the kiosk
const lampM = new THREE.MeshBasicMaterial({ color: 0xFFF2C8, toneMapped: false }); const lampMeshes = [];
for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.1), lampM); m.position.set(3.6 + s * 5.2, 5.9, -8.12); scene.add(m); lampMeshes.push(m); }
const stageLight = new THREE.PointLight(0xFFE0B0, 0, 26, 1.2); stageLight.position.set(3.6, 7, -6); scene.add(stageLight);
const kioskLight = new THREE.PointLight(0xFFD8A0, 0, 14, 1.3); kioskLight.position.set(KX, 3.2, KZ + 2.6); scene.add(kioskLight);

// ───────────────────────── the jackpot: a gold block on the stage; at "split" it bursts into 433 coins, one for each winning ticket
const GOLD_M = new THREE.MeshLambertMaterial({ color: 0xF2B83A, emissive: 0x9A6400, emissiveIntensity: 0.5 });
const jBlock = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.0, 1.1), GOLD_M); jBlock.position.set(JB[0], JB[1] + 0.84, JB[2]); jBlock.castShadow = true; scene.add(jBlock);
const jGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(255,210,110,0.9)', 'rgba(255,170,40,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5 })); jGlow.position.set(JB[0], JB[1] + 1.0, JB[2]); jGlow.scale.setScalar(4.2); scene.add(jGlow);

// ───────────────────────── people: the queue (you are the amber one), the crowd in the square
const HAIRS = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0x8A3A22];
const TOPS = [0x3B6FB8, 0xC8423A, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xB8483A, 0x23315E, 0xE8E2D0, 0x5E6B7A, 0xD94F70, 0x3B4A9A, 0x5E8FA8];     // no amber: amber is you
const faceTo = (dx, dz) => Math.atan2(-dz, dx);
const TICKET_G = new THREE.BoxGeometry(0.05, 0.3, 0.2);
const ticketM = new THREE.MeshLambertMaterial({ color: 0xFBF6E8, emissive: 0xFFFFFF, emissiveIntensity: 0.05 });
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.1 });
const yourTicketM = new THREE.MeshLambertMaterial({ color: 0xFFF2CC, emissive: 0xF7A600, emissiveIntensity: 0.15 });
const slotZ = s => KZ + 2.25 + s * 1.15;                                                    // queue slot s: 0 at the counter
const QX = 0.15;
const Q = [];
const PR = rng(7604);
function mkPerson(top, opts = {}) { const g = athlete({ top, shorts: opts.shorts ?? [0x23262E, 0x2E3A55, 0x3A2E2A, 0x2A2E36][Math.floor(PR() * 4)], stripe: opts.stripe ?? top, skin: opts.skin ?? SKIN[Math.floor(PR() * 5)], hair: opts.hair ?? HAIRS[Math.floor(PR() * 6)], shoe: 0x2A2A2A, mood: opts.mood ?? 'flat', mat: opts.mat }); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(g); return g; }
function addTicket(g, mat = ticketM) { const tk = new THREE.Mesh(TICKET_G, mat); tk.position.set(0.04, -0.72, 0.0); tk.castShadow = true; g.userData.armR.add(tk); return tk; }
// the queue: seven at the start, you fourth in line; three leave, three join
const events = [];
for (let s = 0; s < 7; s++) Q.push({ you: s === 3, tIn: -10, slot0: s });
JOIN.forEach(tj => Q.push({ tIn: tj, slot0: null }));
DEPART.forEach(td => events.push([td, 'd'])); JOIN.forEach((tj, j) => events.push([tj, 'j', Q[7 + j]])); events.sort((a, b) => a[0] - b[0]);
{ const line = Q.slice(0, 7); Q.slice(0, 7).forEach((m, s) => { m.hist = [[-10, s]]; });
  for (const [te, kind, m] of events) {
    if (kind === 'd') { const f = line.shift(); f.tOut = te; line.forEach((x, i) => x.hist.push([te + 0.25 + 0.08 * i, i])); }
    else { m.hist = [[te, line.length]]; line.push(m); }
  } }
Q.forEach((m, i) => {
  if (m.you) { m.g = mkPerson(0xF7A600, { shorts: 0x23262E, stripe: 0xFFE7A8, skin: SKIN[3], hair: 0x2A1E16, mood: 'flat', mat: YOU_MAT }); m.ticket = addTicket(m.g, yourTicketM); }
  else { m.g = mkPerson(TOPS[(i * 5 + 2) % TOPS.length]); m.ticket = addTicket(m.g); }
  m.ph = PR() * 6.28;
});
const YOU = Q.find(m => m.you), youG = YOU.g;
function slotAt(m, t) { let s = m.hist[0][1]; for (let i = 1; i < m.hist.length; i++) { const [te, ns] = m.hist[i]; if (t <= te) break; s = lerp(s, ns, eio(seg(t, te, te + 0.6))); } return s; }
function memPos(m, t) {
  if (m.tOut != null && t > m.tOut) { const u = t - m.tOut; const a = [QX, slotZ(0)], b = [QX + 3.2, slotZ(0) + 1.4], c = [QX + 7.5, slotZ(0) + 9.5];
    const k = c01(u / 4.2), p = k < 0.3 ? [lerp(a[0], b[0], k / 0.3), lerp(a[1], b[1], k / 0.3)] : [lerp(b[0], c[0], (k - 0.3) / 0.7), lerp(b[1], c[1], (k - 0.3) / 0.7)];
    const d = k < 0.3 ? [b[0] - a[0], b[1] - a[1]] : [c[0] - b[0], c[1] - b[1]]; return { x: p[0], z: p[1], yaw: faceTo(d[0], d[1]), walk: u < 4.2 ? 1 : 0, vis: u < 6 }; }
  if (t < m.tIn) return { vis: false };
  if (m.tIn > 0 && t < m.tIn + 1.6) { const u = eo(c01((t - m.tIn) / 1.6)), s = m.hist[0][1]; return { x: lerp(QX + 4.5, QX, u), z: lerp(slotZ(s) + 6, slotZ(s), u), yaw: lerp(faceTo(-4.5, -6), faceTo(0, -1), u), walk: 1, vis: true }; }
  const s = slotAt(m, t), moving = m.hist.some(([te]) => t > te && t < te + 0.6) ? 1 : 0; return { x: QX, z: slotZ(s), yaw: faceTo(0, -1), walk: moving, vis: true };
}
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.72, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false })); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFE2B0, 0, 9, 1.4); scene.add(youLight);
// the crowd in the square (instanced): each holds a ticket and holds it up on beat 2 and again in golden light
const CROWD = [];
{ const cr = rng(7605); const spots = [];
  for (let i = 0; i < 70 && spots.length < 46; i++) { const x = -8 + cr() * 18, z = -7.2 + cr() * 11.5;
    if (Math.abs(x - QX) < 1.7 && z > KZ - 1.8) continue; if (x > 1.6 && x < 6.6 && z > -5.2 && z < 6.8) continue; if (x > -2.2 && x < 2.2 && z > KZ - 2.2 && z < KZ + 2.3) continue; if (z < -7.6) continue; if (x > -0.6 && x < 8.4 && z < -7.4) continue;
    if (spots.some(p => Math.hypot(p.x - x, p.z - z) < 1.05)) continue; spots.push({ x, z }); }
  spots.forEach((p, i) => CROWD.push({ x: p.x, z: p.z, f: faceTo(DC[0] - p.x, DC[2] - p.z) + (cr() - 0.5) * 0.5, top: TOPS[(i * 7 + 1) % TOPS.length], skin: SKIN[Math.floor(cr() * 5)], hair: HAIRS[Math.floor(cr() * 6)], ph: cr() * 6.28, off: cr() })); }
const CG = crowdGeos();
const crB = new THREE.InstancedMesh(CG.body, new THREE.MeshLambertMaterial({ vertexColors: true }), CROWD.length), crH = new THREE.InstancedMesh(CG.head, new THREE.MeshLambertMaterial({ vertexColors: true }), CROWD.length), crR = new THREE.InstancedMesh(CG.hair, new THREE.MeshLambertMaterial({ vertexColors: true }), CROWD.length);
CROWD.forEach((p, i) => { crB.setColorAt(i, _col.set(p.top)); crH.setColorAt(i, _col.set(p.skin)); crR.setColorAt(i, _col.set(p.hair)); });
for (const m of [crB, crH, crR]) { m.frustumCulled = false; m.castShadow = true; scene.add(m); }
const crT = new THREE.InstancedMesh(new THREE.BoxGeometry(0.52, 0.33, 0.03), new THREE.MeshLambertMaterial({ color: 0xFBF6E8, emissive: 0xFFFFFF, emissiveIntensity: 0.08 }), CROWD.length); crT.frustumCulled = false; crT.castShadow = true; scene.add(crT);
const nearCrowd = (x, z) => { let b = 0, bd = 1e9; CROWD.forEach((p, i) => { const d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; b = i; } }); return b; };
const SAYERS = [nearCrowd(-0.6, -6.0), nearCrowd(2.5, -5.3), nearCrowd(6.0, -7.1)];    // the people who say it (speech bubbles), in view through the hook
function updateCrowd(t) {
  const cheer = Math.max(0.8 * win(t, T.beat2 + 0.1, T.turn, 0.25, 0.6), 0.5 * win(t, T.shared - 0.2, T.your11, 0.3, 0.6));
  CROWD.forEach((p, i) => { const say = SAYERS.includes(i) ? 1 : 0, bob = 0.02 * Math.sin(t * 1.9 + p.ph) + 0.12 * cheer * (1 - say) * Math.max(0, Math.sin(t * 7 + p.ph));
    _q4.setFromAxisAngle(_ax, p.f + 0.15 * Math.sin(t * 0.6 + p.ph) + say * 0.18 * Math.sin(t * 5 + p.ph) * win(t, -1, T.turn, 0.01, 0.4));
    _p4.set(p.x, bob * 0.5, p.z); _m4.compose(_p4, _q4, _s4.set(1, 1, 1)); crB.setMatrixAt(i, _m4);
    _p4.set(p.x, 1.43 + bob, p.z); _m4.compose(_p4, _q4, _s4); crH.setMatrixAt(i, _m4); crR.setMatrixAt(i, _m4);
    const up = say ? 0 : Math.max(eo(seg(t, T.beat2 + p.off * 0.35, T.beat2 + p.off * 0.35 + 0.3)) * (1 - seg(t, T.turn + 0.6 + p.off * 0.4, T.turn + 1.2 + p.off * 0.4)), win(t, T.shared - 0.3 + p.off * 0.5, DUR + 2, 0.4, 0.1));
    const fx = Math.cos(p.f), fz = -Math.sin(p.f);
    _p4.set(p.x + fx * 0.36, lerp(1.05, 2.25, up) + bob + 0.04 * up * Math.sin(t * 6 + p.ph), p.z + fz * 0.36); _q4.setFromEuler(_e.set(0, p.f + Math.PI / 2, 0)); _m4.compose(_p4, _q4, _s4.set(1, 1, 1)); crT.setMatrixAt(i, _m4); });
  for (const m of [crB, crH, crR, crT]) m.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── 433 winning tickets across the square, and the 433 coins of the split jackpot
const NT = 433;
const tix = new THREE.InstancedMesh(new THREE.BoxGeometry(1.15, 0.06, 0.72), new THREE.MeshLambertMaterial({ color: 0xFFFFFF, emissive: 0xFFE7A8, emissiveIntensity: 0.6 }), NT); tix.frustumCulled = false; scene.add(tix);
const coins = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.26, 0.26, 0.07, 14), new THREE.MeshLambertMaterial({ color: 0xF2B83A, emissive: 0xB87800, emissiveIntensity: 0.55 }), NT); coins.frustumCulled = false; scene.add(coins);
const TIX = []; { const r = rng(8503);
  for (let i = 0; i < 6000 && TIX.length < NT; i++) { const x = -12 + r() * 28, z = -7.6 + r() * 44;
    if (x > -1.2 && x < 8.6 && z < -7.6) continue; if (Math.abs(x - QX) < 0.9 && z > -2.2 && z < 9.8) continue; if (x > -1.9 && x < 1.9 && z > KZ - 1.7 && z < KZ + 2.2) continue;
    if (TIX.some(p => Math.hypot(p.x - x, p.z - z) < 1.12)) continue;
    const d = Math.hypot(x - JB[0], z - JB[2]); TIX.push({ x, z, d, rot: r() * Math.PI, j: r() }); } }
const DMAX = Math.max(...TIX.map(p => p.d));
TIX.forEach(p => { p.tIn = T.hundreds - 0.05 + Math.pow(p.d / DMAX, 0.9) * (T.pattern + 0.55 - T.hundreds) + 0.08 * p.j; p.tFly = T.split + 0.04 + (p.d / DMAX) * 0.55 + 0.1 * p.j; p.tBack = T.shared - 0.25 + (p.d / DMAX) * 0.6; });
const FLYD = 0.85;
function updateTickets(t, dusk) {
  const vis = t > T.hundreds - 0.1; tix.visible = vis; coins.visible = vis && t > T.split;
  if (!vis) return;
  const away = seg(t, T.b6 + 0.9, T.b6 + 1.3) * (1 - seg(t, T.shared - 0.3, T.shared - 0.29));   // they leave while the screen tells the trading half, and come back on "shared"
  for (let i = 0; i < NT; i++) { const p = TIX[i];
    const s0 = t < T.shared - 0.3 ? back(c01((t - p.tIn) / 0.28)) * (1 - away) : back(c01((t - p.tBack) / 0.3));
    _p4.set(p.x, 0.05 + 0.02 * p.j, p.z); _q4.setFromAxisAngle(_ax, p.rot); _s4.set(Math.max(0.001, s0), Math.max(0.001, s0), Math.max(0.001, s0)); _m4.compose(_p4, _q4, _s4); tix.setMatrixAt(i, _m4);
    let cp, cs = 0;
    if (t < p.tFly) { cp = [JB[0], JB[1] + 0.84, JB[2]]; cs = 0; }
    else if (t < p.tFly + FLYD) { const u = (t - p.tFly) / FLYD, h = 4 + p.d * 0.22; cp = [lerp(JB[0], p.x, u), lerp(JB[1] + 0.84, 0.14, u) + h * 4 * u * (1 - u), lerp(JB[2], p.z, u)]; cs = 1.4; }
    else { cp = [p.x, 0.14, p.z]; cs = 1.4 * s0; }
    _p4.set(cp[0], cp[1], cp[2]); _q4.setFromEuler(_e.set(t < p.tFly + FLYD ? t * 9 + i : 0, i, 0)); _s4.set(Math.max(0.001, cs), Math.max(0.001, cs), Math.max(0.001, cs)); _m4.compose(_p4, _q4, _s4); coins.setMatrixAt(i, _m4); }
  tix.instanceMatrix.needsUpdate = true; coins.instanceMatrix.needsUpdate = true;
  tix.material.emissiveIntensity = 0.6 + 0.3 * win(t, T.pattern - 0.1, T.split + 0.2, 0.3, 0.4) + 0.3 * win(t, T.shared, T.your11, 0.3, 0.5) + 0.3 * dusk;
}

// ───────────────────────── confetti for the 433 winners (beat 2)
const NCF = 220, conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.16, 0.1), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, toneMapped: false }), NCF); conf.frustumCulled = false; scene.add(conf);
const CF = []; { const r = rng(8504), cc = [0xE0342C, 0xF7D24A, 0x3FA7E0, 0x4CC38A, 0xE8508A, 0xFFFFFF]; for (let i = 0; i < NCF; i++) { CF.push({ vx: (r() - 0.5) * 9, vy: 4 + r() * 6, vz: (r() - 0.5) * 6 + 2, sp: r() * 10, d: r() * 0.5, src: i % 2 }); conf.setColorAt(i, _col.set(cc[i % 6])); } }
function updateConfetti(t) {
  const t0 = T.beat2 + 0.04, on = t > t0 && t < t0 + 4.6; conf.visible = on; if (!on) return;
  CF.forEach((c, i) => { const u = Math.max(0, t - t0 - c.d); const x0 = c.src ? 8.2 : -0.9, x = x0 + c.vx * u * 0.6, y = 5.6 + c.vy * u - 4.9 * u * u * 0.55, z = -8.4 + c.vz * u * 0.6;
    _p4.set(x, Math.max(0.03, y), z); _q4.setFromEuler(_e.set(c.sp + t * 6, c.sp * 2 + t * 4, 0)); _m4.compose(_p4, _q4, _s4.set(u > 0 ? 1 : 0, u > 0 ? 1 : 0, 1)); conf.setMatrixAt(i, _m4); });
  conf.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── the screen: the draw; your stop-loss (the turn); a round number, your stop and the crowd's; the cascade; real orders; the two crowds
const GREEN = '#2FD27F', RED = '#FF5A4E', AMB = '#FFC84A', GREY = 'rgba(205,212,226,0.82)';
const NP = 96, RN = 60000, PMIN = 59600, PMAX = 60600, CX0 = 74, CX1 = 954, CY0 = 92, CY1 = 512;
const cxOf = i => CX0 + (CX1 - CX0) * i / (NP - 1), cyOf = p => CY1 - (p - PMIN) / (PMAX - PMIN) * (CY1 - CY0);
const RY = cyOf(RN);                                                                                   // the round number's line on the screen
// the price: it wanders above the round number, dips onto it (the rehook), then falls through as the stops fire, then bounces a little
const PATH = (() => { const r = rng(8505), p = []; let v = 60250;
  for (let i = 0; i < NP; i++) {
    if (i < 60) { v += (r() - 0.5) * 80 + (60260 - v) * 0.08; v = Math.min(60420, Math.max(60110, v)); }
    else if (i <= 72) { const u = (i - 60) / 12; v = lerp(p[59], 60012, eio(u)) + (r() - 0.5) * 22 * (1 - u); }
    else if (i <= 74) v = 60008 + (r() - 0.5) * 8;
    else if (i <= 86) { const u = (i - 74) / 12; v = lerp(60004, 59760, u * (0.85 + 0.15 * u)) + (r() - 0.5) * 10; }
    else { const u = (i - 86) / 9; v = lerp(59760, 59865, eo(u)) + (r() - 0.5) * 16; }
    p.push(v); }
  return p; })();
// the stops: two rows standing just under the round number; yours (amber) is where the price will dip
const STOPS = []; { const r = rng(8506);
  for (let k = 0; k < 26; k++) { const row = k % 2, col = Math.floor(k / 2); STOPS.push({ x: 462 + col * 34 + row * 17, y: RY + 46 + row * 34, j: r(), you: k === 18 }); } }
const YS = STOPS.find(s => s.you);
STOPS.forEach(s => { s.order = Math.abs(s.x - YS.x) + 0.3 * Math.abs(s.y - YS.y); }); { const sorted = [...STOPS].sort((a, b) => a.order - b.order); sorted.forEach((s, k) => { s.k = k; s.tf = FIRE0 + k * FIRE_DT; }); }
const STOP_IN = s => s.you ? T.under + 0.02 : T.crowd - 0.62 + (s.order / 450) * 0.6 + 0.05 * s.j;
// the head of the price line, by time (in points along PATH)
function headAt(t) {
  if (t < T.rehook) return 59.999;
  if (t < T.fires) return lerp(59.999, 73.999, eio(seg(t, T.price8 - 0.1, T.dips + 0.45)));
  const fired = STOPS.filter(s => t >= s.tf).length;
  return Math.min(95.999, 74 + 12 * fired / STOPS.length + 9 * seg(t, T.lower + 0.15, T.b10 - 0.2));
}
function personIcon(g, x, y, s, col, a = 1) {                          // a stop drawn as a person standing (feet at y)
  g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.arc(x, y - s * 0.78, s * 0.2, 0, 7); g.fill(); rr(g, x - s * 0.24, y - s * 0.54, s * 0.48, s * 0.54, s * 0.16); g.fill(); g.globalAlpha = 1;
}
function priceLine(g, upTo, col, lw = 7) {
  const n = Math.floor(upTo), fr = upTo - n; g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath();
  for (let i = 0; i <= Math.min(n, NP - 1); i++) { const X = cxOf(i), Y = cyOf(PATH[i]); if (i) g.lineTo(X, Y); else g.moveTo(X, Y); }
  if (n < NP - 1) { const X = lerp(cxOf(n), cxOf(n + 1), fr), Y = lerp(cyOf(PATH[n]), cyOf(PATH[n + 1]), fr); g.lineTo(X, Y); }
  g.stroke();
  const hi = Math.min(NP - 1, n), X = n < NP - 1 ? lerp(cxOf(n), cxOf(n + 1), fr) : cxOf(hi), Y = n < NP - 1 ? lerp(cyOf(PATH[n]), cyOf(PATH[n + 1]), fr) : cyOf(PATH[hi]);
  return [X, Y];
}
function ballIcon(g, x, y, r, num) { g.fillStyle = '#F6F3EC'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#FFD45A'; g.fillRect(x - r * 0.98, y - r * 0.2, r * 1.96, r * 0.4); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x, y, r * 0.62, 0, 7); g.fill(); ctext(g, num, x, y + 2, `900 ${Math.round(r * 0.78)}px Figtree`, '#1C1C22'); }
const fmt = n => n.toLocaleString('en-US');
function drawScreen(t) {
  const g = SCR.g, w = 1024, h = 576;
  g.setTransform(2, 0, 0, 2, 0, 0); g.globalAlpha = 1; g.lineCap = 'round'; g.setLineDash([]);
  g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h);
  const mDraw = t < T.turn - 0.05 || (t >= T.why + 0.2 && t < T.b6 + 0.2), mTurn = t >= T.turn - 0.05 && t < T.why + 0.2, mChart = t >= T.b6 + 0.2 && t < T.b10 - 0.05,
    mBars = t >= T.b10 - 0.05 && t < T.b11 + 0.25, mEnd = t >= T.b11 + 0.25;
  if (mDraw) {
    const sorted = t >= T.multiple - 0.05;                                                 // after "here's why": the six numbers in order, each a multiple of nine
    ctext(g, sorted ? 'MULTIPLES OF NINE' : "TONIGHT'S DRAW", w / 2, 62, '900 54px Figtree', sorted ? AMB : '#FFFFFF');
    const n = ballsAt(t), ord = sorted ? [0, 4, 3, 2, 1, 5] : [0, 1, 2, 3, 4, 5];
    for (let j = 0; j < 6; j++) { const k = ord[j], x = 172 + j * 136; if (k < n) { const p = LAND[k] > 0 ? back(c01((t - LAND[k]) / 0.3)) : 1; g.save(); g.translate(x, 196); g.scale(p, p); ballIcon(g, 0, 0, 52, DRAWN[k]); g.restore();
        if (sorted) { const q = back(c01((t - (T.multiple + j * 0.12)) / 0.3)); if (q > 0) { g.save(); g.translate(x, 288); g.scale(q, q); ctext(g, '9×' + TIMES9[k], 0, 0, '900 40px JBM', AMB); g.restore(); } } }
      else { g.strokeStyle = 'rgba(255,255,255,0.2)'; g.lineWidth = 4; g.beginPath(); g.arc(x, 196, 50, 0, 7); g.stroke(); } }
    if (!sorted) {
      const wn = t < WIN0 ? 0 : Math.round(433 * eio(seg(t, WIN0, WIN1)));
      rr(g, 162, 330, 700, 150, 40); g.fillStyle = wn ? '#0E3A26' : 'rgba(255,255,255,0.06)'; g.fill();
      ctext(g, 'WINNERS', 320, 405, '900 46px Figtree', wn ? '#9FF0C4' : 'rgba(255,255,255,0.6)'); ctext(g, String(wn), 640, 405, '900 104px JBM', wn ? GREEN : 'rgba(255,255,255,0.5)');
      ctext(g, 'JACKPOT ₱236,091,188', w / 2, 528, '800 40px Figtree', AMB);
    } else if (t > T.hundreds) {
      const s1 = t > T.split; rr(g, 112, 354, 800, 150, 40); g.fillStyle = s1 ? '#0E3A26' : 'rgba(255,255,255,0.06)'; g.fill();
      ctext(g, s1 ? '₱236,091,188 ÷ 433' : 'hundreds bet this pattern', w / 2, 402, '800 44px Figtree', s1 ? '#FFFFFF' : AMB);
      if (s1) ctext(g, '= ₱545,245 each', w / 2, 462, '900 52px JBM', GREEN);
    } else if (t > T.lucky4) { const q = back(c01((t - T.lucky4) / 0.35)); g.save(); g.translate(w / 2, 420); g.scale(q, q); ctext(g, 'nine · a lucky number', 0, 0, '900 58px Figtree', AMB); g.restore(); }
  }
  if (mTurn) {                                                                       // the turn: your stop-loss, hit by a quick dip (big: the camera sees most of the screen)
    ctext(g, 'YOUR STOP-LOSS', w / 2, 62, '900 60px Figtree', AMB);
    const k = 40 + 19.999 * seg(t, T.turn, T.hit2 - 0.05), tx = i => 130 + (i - 40) / 20 * 610, ty = p => 150 + (60440 - p) / 340 * 170, SYL = 400;
    g.strokeStyle = GREEN; g.lineWidth = 11; g.lineJoin = 'round'; g.beginPath();
    for (let i = 40; i <= Math.floor(k); i++) { const X = tx(i), Y = ty(PATH[i]); if (i > 40) g.lineTo(X, Y); else g.moveTo(X, Y); }
    const n = Math.floor(k), fr = k - n, HX = lerp(tx(n), tx(Math.min(59, n + 1)), fr), HY = lerp(ty(PATH[n]), ty(PATH[Math.min(59, n + 1)]), fr); g.lineTo(HX, HY); g.stroke();
    g.setLineDash([22, 14]); g.strokeStyle = AMB; g.lineWidth = 6; g.beginPath(); g.moveTo(130, SYL); g.lineTo(890, SYL); g.stroke(); g.setLineDash([]);
    const dip = win(t, T.hit2 - 0.08, T.hit2 + 0.55, 0.12, 0.45), hitOn = t > T.hit2 + 0.02;
    if (dip > 0) { g.strokeStyle = RED; g.lineWidth = 12; g.beginPath(); g.moveTo(HX, HY); g.lineTo(HX + 22, lerp(HY, SYL + 120, dip)); g.stroke(); }
    personIcon(g, 770, SYL + 92, 84, hitOn ? RED : AMB);
    if (!hitOn) ctext(g, 'your stop', 770, SYL + 128, '900 30px Figtree', AMB);
    g.fillStyle = GREEN; g.beginPath(); g.arc(HX, HY, 13, 0, 7); g.fill();
    if (hitOn) { const q = back(c01((t - T.hit2 - 0.02) / 0.3)); g.save(); g.translate(520, 256); g.rotate(-0.07); g.scale(q, q); rr(g, -190, -56, 380, 112, 28); g.fillStyle = RED; g.fill(); ctext(g, 'STOP HIT', 0, 4, '900 70px Figtree', '#FFFFFF'); g.restore(); }
  }
  if (mChart) {                                                                      // a round number, your stop, the crowd's stops, the dip, the cascade
    const hd = headAt(t);
    const rnOn = c01((t - T.round6 + 0.05) / 0.35);
    if (rnOn > 0) { g.globalAlpha = rnOn; g.strokeStyle = AMB; g.lineWidth = 6; g.setLineDash([22, 12]); g.beginPath(); g.moveTo(CX0, RY); g.lineTo(lerp(CX0, CX1, eo(rnOn)), RY); g.stroke(); g.setLineDash([]);
      rr(g, 200, RY - 66, 236, 56, 16); g.fillStyle = AMB; g.fill(); ctext(g, fmt(RN), 318, RY - 37, '900 42px JBM', '#1C1300'); g.globalAlpha = 1; }
    else { ctext(g, 'THE PRICE', w / 2, 52, '900 46px Figtree', 'rgba(255,255,255,0.85)'); }
    // the stops (feet just under the line): yours first, then the crowd's
    for (const s of STOPS) { const tin = STOP_IN(s); if (t < tin) continue; const q = back(c01((t - tin) / 0.25)), fired = t >= s.tf, u = fired ? c01((t - s.tf) / 0.5) : 0;
      const col = fired ? RED : s.you ? AMB : GREY; g.save(); g.translate(s.x, s.y + 70 * eio(u)); g.scale(q, q); personIcon(g, 0, 0, s.you ? 40 : 34, col, 1 - 0.75 * u); g.restore();
      if (fired && u < 1) { g.globalAlpha = 1 - u; ctext(g, 'SELL', s.x, s.y + 26 + 40 * u, '900 17px Figtree', RED); g.globalAlpha = 1; } }
    const [X, Y] = priceLine(g, hd, t > T.fires ? RED : GREEN);
    g.fillStyle = t > T.fires ? RED : GREEN; g.beginPath(); g.arc(X, Y, 11, 0, 7); g.fill();
    // it feels like a hunt: a red ring closes on your stop
    const hu = win(t, T.feels - 0.05, T.fires + 0.05, 0.5, 0.2);
    if (hu > 0) { const R = lerp(130, 44, eo(c01((t - T.feels + 0.05) / 0.75))); g.globalAlpha = hu; g.strokeStyle = RED; g.lineWidth = 6; g.beginPath(); g.arc(YS.x, YS.y - 18, R, 0, 7); g.stroke();
      for (const a of [0, 1, 2, 3]) { const c = Math.cos(a * Math.PI / 2), s2 = Math.sin(a * Math.PI / 2); g.beginPath(); g.moveTo(YS.x + c * (R - 16), YS.y - 18 + s2 * (R - 16)); g.lineTo(YS.x + c * (R + 18), YS.y - 18 + s2 * (R + 18)); g.stroke(); } g.globalAlpha = 1; }
    if (t > T.fires) { const q = back(c01((t - T.fires) / 0.3)); g.save(); g.translate(640, 176); g.scale(q, q); rr(g, -190, -40, 380, 80, 22); g.fillStyle = RED; g.fill(); ctext(g, 'ALL AT ONCE', 0, 3, '900 46px Figtree', '#FFFFFF'); g.restore(); }
  }
  if (mBars) {                                                                       // real orders: where stops sit around a round number
    ctext(g, 'WHERE STOPS SIT · REAL ORDERS', w / 2, 52, '900 42px Figtree', '#FFFFFF');
    const gr = eo(seg(t, T.show - 0.1, T.twice + 0.25)), BY = 470, SC = 18.5;
    const bars = [['just before', 6.9, GREY, 300], ['just past', 14.3, AMB, 724]];
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 4; g.beginPath(); g.moveTo(120, BY); g.lineTo(904, BY); g.stroke();
    for (const [lab, v, col, x] of bars) { const bh = v * SC * gr, hl = win(t, col === AMB ? T.past - 0.05 : T.before10 - 0.05, (col === AMB ? T.past : T.before10) + 0.75, 0.1, 0.35); rr(g, x - 110, BY - bh, 220, Math.max(2, bh), 14); g.fillStyle = col; g.fill();
      if (hl > 0) { g.globalAlpha = hl; g.strokeStyle = '#FFFFFF'; g.lineWidth = 8; rr(g, x - 122, BY - bh - 12, 244, bh + 12, 20); g.stroke(); g.globalAlpha = 1; }   // the bar being said lights up
      ctext(g, v.toFixed(1) + '%', x, BY - bh - 34, '900 52px JBM', col === AMB ? AMB : '#FFFFFF'); ctext(g, lab, x, BY + 40, '800 36px Figtree', col === AMB ? AMB : 'rgba(255,255,255,0.8)'); }
    ctext(g, 'a round number', w / 2, BY + 40, '700 26px Inter', 'rgba(255,255,255,0.55)');
    if (t > T.twice + 0.1) { const q = back(c01((t - T.twice - 0.1) / 0.3)); g.save(); g.translate(w / 2, 250); g.scale(q, q); rr(g, -76, -48, 152, 96, 26); g.fillStyle = '#FFFFFF'; g.fill(); ctext(g, '2×', 0, 4, '900 64px JBM', '#1C1300'); g.restore(); }
  }
  if (mEnd) {                                                                        // the two crowds side by side
    const L = c01((t - T.shared + 0.1) / 0.4), Rr = c01((t - T.shares + 0.1) / 0.4);
    g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, 30); g.lineTo(w / 2, 546); g.stroke();
    ctext(g, '433 TICKETS', 256, 58, '900 42px Figtree', '#FFFFFF'); ctext(g, 'ONE LUCKY NINE', 256, 112, '900 34px Figtree', AMB);
    for (let i = 0; i < 433; i++) { const c = i % 27, r = Math.floor(i / 27); g.globalAlpha = 0.35 + 0.65 * L; g.fillStyle = AMB; g.fillRect(46 + c * 15.6, 160 + r * 22, 11, 15); } g.globalAlpha = 1;
    ctext(g, 'YOUR STOP', 768, 58, '900 42px Figtree', '#FFFFFF'); ctext(g, 'ONE ROUND NUMBER', 768, 112, '900 34px Figtree', AMB);
    const ry = 250; g.globalAlpha = 0.45 + 0.55 * Rr; g.strokeStyle = AMB; g.lineWidth = 5; g.setLineDash([18, 10]); g.beginPath(); g.moveTo(560, ry); g.lineTo(976, ry); g.stroke(); g.setLineDash([]);
    for (let k = 0; k < 22; k++) { const row = k % 2, col = Math.floor(k / 2), you = k === 9; personIcon(g, 584 + col * 34 + row * 17, ry + 52 + row * 36, you ? 40 : 32, you ? AMB : GREY); }
    g.globalAlpha = 1;
    const off = c01((t - T.maybe2) / 1.2); if (off > 0) { g.globalAlpha = 0.45 * off; g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
  }
  SCR.tx.needsUpdate = true;
}

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame)
const youTg = (dy = 1.5) => t => [youG.position.x, dy, youG.position.z];
const SCK = (d = 15, az = 0, el = 26, dn = 3) => ({ tg: [SCC[0], SCC[1] - 0.4, SCC[2]], d, az, el, dn });          // from above: the tube in front of the screen passes under the chart
const ICK = (d, az, cx, cy, dn = 1.2) => ({ tg: [SX(cx), SY(cy), SCC[2]], d, az, el: 26, dn });
const CAM = [
  { t: 0, tg: [2.0, 3.6, -5.6], d: 43, az: 8, el: 14, dn: 3.4 },                                            // frame 0: the queue, the kiosk, the draw on the stage, the screen
  { t: 1.35, tg: [2.1, 3.7, -6.0], d: 38.5, az: 6, el: 13.5, dn: 3.4, mv: 1 },
  { t: T.beat2 + 1.6, tg: [1.6, 3.4, -4.0], d: 35, az: 12, el: 18, dn: 3.4, mv: 4 },                        // beat 2: the square holds up its tickets; 433 winners
  { t: T.turn - 0.05, tg: [1.8, 3.8, -4.8], d: 33.5, az: 10, el: 16, dn: 3.4 },
  { t: T.turn + 0.8, ...SCK(26.5, 0, 26, 1.5), mv: 4 },                                                       // the turn: the screen becomes your stop-loss
  { t: T.why - 0.05, ...SCK(25, 0, 26, 1.5) },
  { t: T.b4 + 0.25, tg: [3.6, 1.9, -8.75], d: 14.2, az: 7, el: 13, dn: 2.6, mv: 4 },                         // here's why: the rack, the six balls hop into order
  { t: T.b5 - 0.3, tg: [3.6, 1.9, -8.75], d: 12.8, az: -4, el: 14, dn: 2.6 },
  { t: T.b5 + 1.5, tg: [2.4, 0, 12], d: 82, az: 3, el: 56, dn: 6, mv: 4 },                                   // hundreds: up over the square, 433 tickets
  { t: T.b6 - 0.3, tg: [2.4, 0, 12], d: 90, az: 6, el: 58, dn: 6 },                                          // the jackpot splits 433 ways
  { t: T.b6 + 1.3, ...SCK(27, 2), mv: 4 },                                                         // back to the screen: a round number
  { t: T.b7 + 0.6, ...SCK(25.5, -1) },
  { t: T.rehook + 0.15, ...ICK(17.5, 1, 640, 380, 1.6), mv: 4 },                                             // the crowd of stops under the line
  { t: T.hunt + 0.15, ...ICK(12.2, 0, 700, 372, 1.2), mv: 4 },                                               // rehook: closer, the dip onto your stop
  { t: T.b9 + 0.5, ...ICK(11.6, 2, 690, 380, 1.2) },
  { t: T.lower + 0.3, ...SCK(24, 0), mv: 4 },                                                     // the cascade: pull back as the price falls
  { t: T.b10 + 0.25, ...SCK(25, 1) },
  { t: T.b10 + 1.4, ...SCK(27.5, -2), mv: 4 },                                                    // real orders: twice as many just past
  { t: T.b11 - 0.3, ...SCK(26, 1) },
  { t: T.b11 + 1.4, tg: [1.8, 3.4, -4.4], d: 36, az: 16, el: 20, dn: 3.4, mv: 4 },                            // golden: the square holds up its tickets again; 433 people
  { t: T.your11 - 0.2, tg: [1.6, 3.4, -4.2], d: 34.5, az: 13, el: 21, dn: 3.4 },
  { t: T.shares + 0.5, ...SCK(30, 0, 26, 3), mv: 4 },                                                        // the screen: a crowd of stops on one round number, yours among them
  { t: T.b12 - 0.05, ...SCK(29, 0, 26, 3) },
  { t: T.b12 + 1.8, tg: youTg(1.2), d: 15, az: 32, el: 30, dn: 7, mv: 4 },                                  // you, in the queue: where everyone stands
  { t: T.end, tg: youTg(1.2), d: 13.5, az: 26, el: 31, dn: 7 },
  { t: DUR + 0.4, tg: [QX, 0, 2], d: 30, az: 22, el: 46, dn: 11, mv: 4 },                                    // dusk: rising over the square
];
for (const k of CAM) if (k.dn != null) { const e = k.el * Math.PI / 180; k.up = Math.sin(e) - Math.cos(e) * Math.tan(e - k.dn * Math.PI / 180); }
const tgOf = (k, t) => typeof k.tg === 'function' ? k.tg(t) : k.tg;
const camTg = new THREE.Vector3(); let camD = 30;
function setCamera(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1]; let u = seg(t, a.t, b.t); if (b.mv === 1) u = eio(u); else if (b.mv === 2) u = u * u; else if (b.mv === 3) u = 1 - (1 - u) * (1 - u); else if (b.mv === 4) u = u * u * (3 - 2 * u);
  const ta = tgOf(a, t), tb = tgOf(b, t), tg = [lerp(ta[0], tb[0], u), lerp(ta[1], tb[1], u), lerp(ta[2], tb[2], u)];
  const d = Math.exp(lerp(Math.log(a.d), Math.log(b.d), u)), az = lerp(a.az, b.az, u) * Math.PI / 180, el = lerp(a.el, b.el, u) * Math.PI / 180, up = lerp(a.up ?? 0.07, b.up ?? 0.07, u);
  const wob = [Math.sin(t * 0.9) * 0.006 * d, Math.sin(t * 1.3 + 1) * 0.005 * d];
  camera.position.set(tg[0] + d * Math.cos(el) * Math.sin(az) + wob[0] * Math.cos(az), Math.max(tg[1] + d * Math.sin(el) + wob[1], 0.5), tg[2] + d * Math.cos(el) * Math.cos(az) - wob[0] * Math.sin(az));
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]); if (QP.get('look') === 'sky') camera.lookAt(camera.position.x, camera.position.y + 30, camera.position.z - 100); camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (the word, captions, chips, labels)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null, brdEl = null, wrdEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl && e !== brdEl && e !== wrdEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
let YMIN = SH ? 700 : 560;                                                     // updated every frame with SH (text: word lifts it)
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 150) / 780) * 780 + 150, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);
const pop = (t, t0, d = 0.32) => t < t0 ? 0 : 0.82 + 0.18 * back(seg(t, t0, t0 + d));
const chunks = [];
{
  let clause = []; let si = 0;
  const flush = () => { const n = clause.length; if (!n) return; const k = Math.ceil(n / 3); let i = 0; for (let c = 0; c < k; c++) { const size = Math.ceil((n - i) / (k - c)); chunks.push({ ws: clause.slice(i, i + size) }); i += size; } clause = []; };
  for (const w of TIM.words) { if (w.si !== si) { flush(); si = w.si; } clause.push(w); if (/[.,?!:][”"]?$/.test(w.t)) flush(); }
  flush();
  chunks.forEach(c => { c.s = c.ws[0].s - 0.07; c.e = c.ws[c.ws.length - 1].e; const f = Math.ceil(c.s * 30 - 1e-6); if (f > 0 && f % 240 === 0) c.s -= 1 / 30; });   // off the segment joins (qa.py)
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
  c.ws.forEach((w, i) => { const nx = c.ws[i + 1]; const st = cover ? 'cur' : t < w.s - 0.05 ? 'fut' : (nx && t >= nx.s - 0.05) ? 'said' : 'cur'; const cl = 'w' + (w.kw ? ' kw' : '') + (st === 'cur' ? '' : ' ' + st); if (spans[i].className !== cl) spans[i].className = cl; });
}
const mark = l => l.replace(/\*([^*]+)\*/g, '<em>$1</em>');
banEl = BAN ? mk('ban', (BAN.sub ? `<div class="s">${BAN.sub}</div>` : '') + `<div class="n">${BAN.lines.map(mark).join('\n')}</div>`) : null;
// ── the word (OPEN text = word, 21 Dec 2026): one giant word at y 215-420 from frame 0; it lifts away when the first sentence ends (T.wordOut).
// Two layers: a dark outline underneath, the white fill on top (a trailing ? or ! in amber), so it reads at the size of a thumbnail on any sky.
if (WRD) { const st = document.createElement('style'); st.textContent = `
.wrd{z-index:7;}
.wrd span{display:block;font:800 210px/1 'Figtree',sans-serif;letter-spacing:-6px;white-space:nowrap;}
.wrd .o{position:absolute;left:0;top:0;color:#12131C;-webkit-text-stroke:26px #12131C;text-shadow:0 14px 0 #12131C,0 24px 46px rgba(5,7,20,.6);}
.wrd .f{position:relative;color:#FFFFFF;}
.wrd em{font-style:normal;color:#F7A600;}
.bub{font:800 34px/1 'Figtree',sans-serif;color:#12131C;background:#FFFDF5;padding:12px 20px 11px;border-radius:22px;box-shadow:0 8px 22px rgba(5,7,20,.35),0 0 0 3px rgba(18,19,28,.85);}
.bub::after{content:'';position:absolute;left:50%;bottom:-15px;margin-left:-12px;border:12px solid transparent;border-top:16px solid #FFFDF5;border-bottom:0;}
.tag.big{font-size:30px;padding:14px 20px 13px;border-radius:16px;}
.tag.rd{color:#FFFFFF;background:#E0352B;border-color:#E0352B;}
`; document.head.appendChild(st);
  const html = WRD.text.replace(/&/g, '&amp;').replace(/([?!]+)$/, '<em>$1</em>');
  wrdEl = mk('wrd', `<span class="o">${WRD.text.replace(/&/g, '&amp;')}</span><span class="f">${html}</span>`); }
const chip = mk('chip', '');
const youTag = mk('tag am big', 'you'), jackTag = mk('tag am', 'jackpot · <b>₱236M</b>');
const bubbles = ['rigged!', 'rigged!!', '433?!'].map(s => mk('bub', s)), BUB_T = [-1, 1.85, 3.05];
const nineTags = DRAWN.map((n, k) => mk('tag am big', '9×' + TIMES9[k])), luckyTag = mk('chip am', 'nine · a lucky number');
const winTag = mk('tag gr big', '433 winners'), endTag = mk('tag am', 'you · where everyone stands'), stopTag = mk('tag am big', 'your stop');
const rehookChip = mk('chip am', 'it feels like a hunt…');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (wrdEl) { const w = wrdEl.querySelector('.f').offsetWidth; if (w > 960) wrdEl.querySelectorAll('span').forEach(s => { s.style.fontSize = (210 * 960 / w).toFixed(1) + 'px'; }); }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Grand Lotto 6/55, Philippines, 1 Oct 2022: 433 winners, ₱545,245 each (Inquirer, GMA). Stops: Osler,\nNY Fed Staff Report 150, 2002 (one bank\'s stop-loss buy orders, 1999–2000). Drawings. Not advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };

function updateUI(t) {
  SH = shAt(t); YMIN = SH0 ? 560 + 140 * SH / SH0 : 560;
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  if (wrdEl) { const u = seg(t, T.wordOut, T.wordOut + 0.42); place(wrdEl, W / 2, 318 - 150 * eio(u), 1 - u, 1 - 0.32 * eio(u)); }
  const yp = youG.position;
  const inF = p => p[2] && p[1] > 560 && p[1] < 1600 && p[0] > 60 && p[0] < 1020 ? 1 : 0;          // a tag shows only while its point is in the frame
  const py = proj(yp.x, 2.55, yp.z);
  putW(youTag, py, Math.max(win(t, -1, T.turn + 0.2, 0.01, 0.25), win(t, T.b11 + 1.2, T.b12 + 1.4, 0.3, 0.3)) * inF(py), 1);
  const pj = proj(JB[0], JB[1] + 2.0, JB[2]); putW(jackTag, pj, Math.max(win(t, 0.3, T.beat2 + 1.0, 0.25, 0.25), win(t, T.b5 + 0.3, T.split + 0.05, 0.25, 0.15)) * inF(pj), pop(t, 0.3));
  SAYERS.forEach((ci, k) => { const p = CROWD[ci], pb = proj(p.x, 2.35, p.z); putW(bubbles[k], [pb[0], pb[1] - 34, pb[2]], win(t, BUB_T[k], T.wordOut + 0.15, k ? 0.2 : 0.01, 0.3) * inF(pb), k ? pop(t, BUB_T[k]) : 1); });
  DRAWN.forEach((n, k) => { const j = SORTED[k], rk = RACK[j], pr = proj(rk[0], rk[1] + (j % 2 ? 1.0 : 1.45), rk[2]); putW(nineTags[k], pr, win(t, T.multiple + j * 0.12, T.b5 + 0.2, 0.15, 0.3) * inF(pr), pop(t, T.multiple + j * 0.12, 0.28), 600); });
  const pl = proj(RACK[2][0] + 0.37, RACK[2][1] - 0.75, RACK[2][2] + 0.4); putW(luckyTag, pl, win(t, T.lucky4 - 0.05, T.b5 + 0.2, 0.2, 0.3) * inF(pl), pop(t, T.lucky4 - 0.05), 600);
  const pw = proj(2.4, 1.5, 22); putW(winTag, pw, win(t, T.split + 0.6, T.b6 + 0.4, 0.25, 0.3) * inF(pw), pop(t, T.split + 0.6));
  const ps = proj(SX(YS.x), SY(YS.y + 76), SCC[2] + 0.05); putW(stopTag, ps, win(t, T.under + 0.05, T.fires - 0.1, 0.2, 0.25) * inF(ps), pop(t, T.under + 0.05), 600);
  const pe = proj(yp.x, 2.6, yp.z); putW(endTag, pe, win(t, T.stood - 0.2, DUR + 1, 0.3, 0.1) * inF(pe), pop(t, T.stood - 0.2), 1180, 1520);
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.why + 0.05, T.lucky4 - 0.1, 'Grand Lotto 6/55 · Philippines · 1 Oct 2022'], [T.lucky4, T.b5 - 0.1, 'PCSO: nine is “considered to be a lucky number”'],
    [T.hundreds, T.split - 0.1, '264 bets on this pattern, 26 Sep'], [T.split + 0.1, T.b6 - 0.15, 'the jackpot, split 433 ways'], [T.round6, T.b7 - 0.1, 'a round number'], [T.crowd - 0.1, T.rehook - 0.1, 'stops crowd just under it'],
    [T.fires + 0.2, T.b10 - 0.1, 'each stop is a sale · price cascades'], [T.b10 + 0.2, T.b11 - 0.15, 'Osler, NY Fed 2002 · one bank, 1999–2000']]) { const oo = win(t, a, b, 0.2, 0.2); if (oo > co) { co = oo; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co * (t > T.maybe1 ? 0 : 1), cp);
  put(rehookChip, W / 2, 412, win(t, T.rehook + 0.1, T.b9 - 0.1, 0.18, 0.2), pop(t, T.rehook + 0.1));
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 900, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), glow = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  // the draw machine: balls tumble, the hoops turn; the drawn balls sit in the rack (the sixth arrives on beat 2) and glow as multiples of nine
  DB.forEach((b, i) => { const p = drumBall(b, t); _p4.set(p[0], p[1], p[2]); _q4.identity(); _m4.compose(_p4, _q4, _s4.set(1, 1, 1)); dBalls.setMatrixAt(i, _m4); }); dBalls.instanceMatrix.needsUpdate = true;
  hoop.rotation.y = t * 1.6; hoop2.rotation.z = t * 1.1;
  drawn.forEach((m, k) => { const p = drawnPos(k, t); m.visible = !!p; if (p) { m.position.set(p[0], p[1], p[2]); m.rotation.set(t < LAND[k] ? t * 3 + k : 0.2, t < LAND[k] ? t * 2 : -0.5 + 0.15 * Math.sin(t + k), 0);
    m.material.emissiveIntensity = Math.max(0.5 * (1 - seg(t, LAND[k], LAND[k] + 0.6)) * (t > LAND[k] && LAND[k] > 0 ? 1 : 0), 0.55 * win(t, T.multiple + SORTED[k] * 0.12, T.b5 + 0.3, 0.15, 0.4)); } });
  // the jackpot block: it glows, then bursts on "split"
  { const burst = seg(t, T.split - 0.02, T.split + 0.18), sc = (1 + 0.06 * Math.sin(t * 3)) * (1 - burst) + 0.0001; jBlock.scale.setScalar(sc); jBlock.visible = sc > 0.01; jBlock.rotation.y = 0.1 * Math.sin(t * 0.7);
    jGlow.material.opacity = 0.45 + 0.3 * Math.sin(t * 3) * 0.5 + 0.9 * win(t, T.split - 0.05, T.split + 0.3, 0.05, 0.4); jGlow.scale.setScalar(4.2 + 6 * win(t, T.split - 0.05, T.split + 0.35, 0.08, 0.3)); }
  // the queue
  for (const m of Q) { const p = memPos(m, t); m.g.visible = p.vis !== false; if (!m.g.visible) continue;
    m.g.position.set(p.x, (p.walk ? 0.05 * Math.abs(Math.sin(t * 8 + m.ph)) : 0), p.z); m.g.rotation.y = p.yaw;
    if (m.you) m.g.rotation.y = lerp(p.yaw, faceTo(0.87, 0.5), 0.75 * win(t, T.b12 + 0.4, DUR + 1, 0.6, 0.1));   // at the end you turn half toward the camera
    const ud = m.g.userData, look = m.you ? 0 : 0.12 * Math.sin(t * 0.7 + m.ph);
    ud.head.rotation.y = look; ud.armL.rotation.z = 0.08 + (p.walk ? 0.25 * Math.sin(t * 8 + m.ph) : 0);
    if (!m.you) { const hold = Math.max(eo(seg(t, T.beat2 + 0.1 + (m.ph % 1) * 0.3, T.beat2 + 0.45 + (m.ph % 1) * 0.3)) * (1 - seg(t, T.turn + 0.5, T.turn + 1.1)), win(t, T.shared - 0.2 + (m.ph % 1) * 0.3, DUR + 1, 0.4, 0.1), m.tOut != null && t > m.tOut - 0.6 ? 0.55 : 0);
      ud.armR.rotation.z = 0.08 + 2.6 * hold + (p.walk ? -0.25 * Math.sin(t * 8 + m.ph) : 0); m.ticket.visible = hold > 0.05 || (m.tOut != null && t > m.tOut - 0.6); } }
  // you: your ticket held up on beat 2 and in golden light; at the end you stand still in the line
  { const ud = youG.userData;
    const up = Math.max(eo(seg(t, T.beat2 + 0.1, T.beat2 + 0.45)) * (1 - seg(t, T.turn + 0.5, T.turn + 1.1)), win(t, T.shared - 0.1, T.b12 + 0.4, 0.4, 0.5));
    ud.armR.rotation.z = 0.08 + 2.7 * up; ud.armR.rotation.x = -0.25 * up; ud.armL.rotation.z = 0.08;
    YOU.ticket.visible = up > 0.05; yourTicketM.emissiveIntensity = 0.15 + 0.6 * up;
    ud.head.rotation.y = 0.25 * win(t, T.b12 + 0.4, DUR + 1, 0.5, 0.1); ud.head.rotation.z = 0.18 * win(t, T.b12 + 0.4, DUR + 1, 0.5, 0.1); }
  setCamera(t);
  drawScreen(t);
  YOU_MAT.emissiveIntensity = 0.1 + 0.4 * glow;
  youRing.position.set(youG.position.x, 0.03, youG.position.z); youRing.scale.setScalar(1.1 + 0.07 * Math.sin(t * 5));
  youLight.position.set(youG.position.x + 1.2, 3.0, youG.position.z + 1.4); youLight.intensity = 10 * glow;
  lampMeshes.forEach(m => m.material.color.setScalar(0.6 + 0.4 * glow)); stageLight.intensity = 40 * glow; kioskLight.intensity = 18 * glow;
  updateCrowd(t); updateTickets(t, c01(glow)); updateConfetti(t);
  scrM.color.setScalar(1 - 0.12 * glow);
  dome.position.copy(camera.position);
  orb.position.set(camera.position.x + sd[0] * 1600, camera.position.y + sd[1] * 1600, camera.position.z + sd[2] * 1600); orb.scale.setScalar(s.orbS * 2); orb.lookAt(camera.position); orbM.color.setRGB(...s.orb);
  halo.position.copy(orb.position); halo.scale.setScalar(s.orbS * 13); halo.lookAt(camera.position); haloM.color.setRGB(...s.orb); haloM.opacity = 0.75;
  const S2 = Math.min(60, Math.max(8, camD * 0.85));
  sun.target.position.copy(camTg); sun.position.set(camTg.x + sd[0] * 180, camTg.y + sd[1] * 180 + 1, camTg.z + sd[2] * 180);
  const sc = sun.shadow.camera; sc.left = -S2; sc.right = S2; sc.top = S2; sc.bottom = -S2; sc.updateProjectionMatrix();
  renderer.render(scene, camera);
  updateUI(t);
}
window.camCheck = () => {
  const boxes = [[KX - 1.9, KX + 1.9, KZ - 1.6, KZ + 2.1, 0, 4.0, 'kiosk'], [-1.2, 8.4, -13.8, -8.2, 0, 1.0, 'stage'], [DC[0] - DR, DC[0] + DR, DC[2] - DR, DC[2] + DR, DC[1] - DR, DC[1] + DR + 3.3, 'drum'],
    [SCC[0] - SCW / 2 - 0.4, SCC[0] + SCW / 2 + 0.4, SCC[2] - 0.8, SCC[2] + 0.3, 0, SCC[1] + SCH / 2 + 0.4, 'screen'], [-24, 34, -30, -22.4, 0, 17, 'back row'], [-26, -18.4, -22, 24, 0, 15, 'left row'], [24.4, 32, -22, 24, 0, 15, 'right row'],
    [JB[0] - 1.0, JB[0] + 1.0, JB[2] - 0.8, JB[2] + 0.8, 0, 2.4, 'jackpot']];
  for (let s = 0; s < 7; s++) boxes.push([QX - 0.4, QX + 0.4, slotZ(s) - 0.4, slotZ(s) + 0.4, 0, 2.0, 'queue']);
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', land: LAND.map(r3), exit: LAND.map(l => r3(l - FLY)), depart: DEPART, join: JOIN, win: [r3(WIN0), r3(WIN1)],
  crowdUp: CROWD.map(p => r3(T.beat2 + p.off * 0.35)), bub: BUB_T.map(r3), nines: DRAWN.map((_, j) => r3(T.multiple + j * 0.12)),
  tixIn: TIX.map(p => r3(p.tIn)).sort((a, b) => a - b), coinLand: TIX.map(p => r3(p.tFly + FLYD)).sort((a, b) => a - b), tixBack: TIX.map(p => r3(p.tBack)).sort((a, b) => a - b),
  stopsIn: STOPS.map(s => r3(STOP_IN(s))).sort((a, b) => a - b), fire: STOPS.map(s => r3(s.tf)).sort((a, b) => a - b), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '800 210px Figtree', '800 34px Figtree', '900 58px Figtree', '900 54px Figtree', '900 50px Figtree', '900 46px Figtree', '900 42px Figtree', '900 40px JBM', '900 104px JBM', '900 52px JBM', '900 42px JBM', '900 64px JBM', '800 40px Figtree', '800 44px Figtree', '800 36px Figtree', '900 34px Figtree', '900 22px Figtree', '900 17px Figtree', '700 26px Inter', '900 64px Figtree', '600 28px Inter', '800 58px JBM', '800 22px Inter', '700 19px Inter', '700 21px Inter', '700 24px Inter', '500 18.5px Inter', '900 80px Fraunces', '700 38px Figtree', '800 30px JBM', '800 26px JBM'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
