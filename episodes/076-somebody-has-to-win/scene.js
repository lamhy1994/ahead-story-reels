// Somebody Has to Win (episode 76, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a town square on lottery night. A queue runs up to the lottery kiosk; behind it, on a stage, the draw
// machine is already tumbling on frame 0 and a ball is on its way up the tube; a big screen stands over the stage; people fill the square.
// At 1.5 s the first ball lands in the rack and the whole square holds up its tickets (beat 2). The board at the top (OPEN text = board)
// keeps the score: the jackpot odds and the winners, the draw, your coin, your ticket, the tickets sold and somebody's chance, the screenshot,
// American stocks since 1926, the stranger, somebody against you. At the turn the screen becomes your coin. "Here's the catch": the red ball
// drops. Your ticket glows; the camera rises and white tickets carpet the whole town (one in 292 million); far off, one turns green and a
// beam goes up (somebody). Back down: your ticket becomes a coin; the screen shows a stranger's +9,900%. A hundred blocks rise in the
// square: four towers (all the gains) and ninety-six stubs around a green "cash" level. Golden light: a stranger wins on the stage, confetti,
// and you stack a big bet on the counter. Dusk: the camera rises again over the sea of tickets; yours is the one amber light.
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
const OPEN = Object.assign({ words: 'quote', text: 'board', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
// text: board -> the top band (y 205-365) is taken for the whole video; everything else in the top band moves down by SH
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, SH = (BAN || BRD) ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  win1: wt(1, 'win,”') - 0.08, says1: wt(1, 'says') - 0.08, lottery1: wt(1, 'lottery') - 0.08, queue1: wt(1, 'queue.') - 0.08,
  turn: S(2) - 0.05, crypto: wt(2, 'crypto') - 0.08, coins2: wt(2, 'coins') - 0.08,
  catch: S(3) - 0.05, catch3: wt(3, 'catch.') - 0.08,
  b4: S(4) - 0.05, ticket4: wt(4, "ticket's") - 0.08, chance: wt(4, 'chance') - 0.08, one4: wt(4, 'one') - 0.08, n292: wt(4, '292') - 0.08, million: wt(4, 'million.') - 0.08,
  b5: S(5) - 0.05, enough: wt(5, 'enough') - 0.08, tickets5: wt(5, 'tickets,') - 0.08, comes: wt(5, 'comes') - 0.08, somebody5: wt(5, 'somebody.') - 0.08,
  b6: S(6) - 0.05, coin6: wt(6, 'coin') - 0.08, hundred6: wt(6, 'hundred') - 0.08, ticket6: wt(6, 'ticket') - 0.08,
  b7: S(7) - 0.05, see7: wt(7, 'see') - 0.08, screenshot: wt(7, 'screenshot') - 0.08, did7: wt(7, 'did.') - 0.08,
  rehook: S(8) - 0.05, proof: wt(8, 'proof') - 0.08, yours: wt(8, 'yours') - 0.08,
  b9: S(9) - 0.05, since: wt(9, 'since') - 0.08, y1926: wt(9, '1926,') - 0.08, four: wt(9, '4%') - 0.08, stocks9: wt(9, 'stocks') - 0.08, all9: wt(9, 'all') - 0.08, gains: wt(9, 'gains.') - 0.08,
  b10: S(10) - 0.05, other: wt(10, 'other') - 0.08, n96: wt(10, '96%,') - 0.08, together: wt(10, 'together,') - 0.08, matched: wt(10, 'matched') - 0.08, cash: wt(10, 'cash.') - 0.08,
  b11: S(11) - 0.05, quit: wt(11, 'quit') - 0.08, job: wt(11, 'job') - 0.08, stranger1: wt(11, 'stranger') - 0.08, won11: wt(11, 'won') - 0.08, lottery11: wt(11, 'lottery.') - 0.08,
  but11: wt(11, 'But') - 0.08, bet: wt(11, 'bet') - 0.08, big: wt(11, 'big') - 0.08, stranger2: wt(11, "stranger's") - 0.08, coin11: wt(11, 'coin') - 0.08, did11: wt(11, 'did.') - 0.08,
  b12: S(12) - 0.05, maybe1: wt(12, 'Maybe', 0) - 0.1, unlucky: wt(12, 'unlucky.') - 0.08, maybe2: wt(12, 'Maybe', 1) - 0.1, one12: wt(12, 'one') - 0.08, ticket12: wt(12, 'ticket.') - 0.08,
  end: E(12),
};
T.beat2 = 1.5;                                                       // the first ball lands in the rack; the whole square holds up its tickets
T.use = T.end + 0.3;
const LAND = [1.5, 2.42, 3.34, 4.26, 5.18, T.catch3 + 0.06];        // when each drawn ball lands in the rack (the sixth, red one on "catch")
const FLY = 2.0;                                                     // each ball spends 2 s going up the tube and over to the rack
const DEPART = [2.75, 9.6, 30.6], JOIN = [5.6, 12.6, 32.4];          // the queue: the person at the counter leaves; somebody joins at the back
const TK0 = T.enough - 0.05, TK1 = T.somebody5 + 0.3;               // the board counts tickets from 1 to a billion
const SEA0 = T.one4, SEA1 = T.million + 0.35;                        // the sea of tickets spreads out from you
const SEA_OUT = [T.b6 + 0.2, T.b6 + 1.4], SEA_BACK = [T.b12 + 0.6, T.b12 + 2.6];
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
// one evening: bright for the draw and the sums, golden for the stranger's win, sunset and dusk on the last line
const SKY = [[0, 'DAY'], [T.b9, 'DAY'], [T.b10 + 0.5, 'GOLDEN'], [T.b11 + 0.4, 'GOLDEN'], [T.b12 - 0.2, 'SUNSET'], [T.b12 + 2.6, 'DUSK'], [DUR + 1, 'DUSK']];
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
const R = rng(7601);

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
for (let i = 0; i < 3; i++) sq.box(2.4, 0.22, 0.5, 0xC9C2B4, 3.6 + (i - 1) * 0.0, 0.11 + 0.0 * i, -7.9 - i * 0.0 + 0.3 * i - 0.6);    // a step
sq.cyl(0.5, 0.7, 2.3, 10, 0x8A8F96, DC[0], 0.7 + 1.15, DC[2]); sq.cyl(0.9, 0.9, 0.18, 14, 0x5A5F66, DC[0], 2.95, DC[2]);      // pedestal
sq.box(4.7, 0.45, 0.6, 0x1C2238, 3.6, 1.0, -8.75); sq.box(4.9, 0.08, 0.7, 0xF7A600, 3.6, 1.24, -8.75);            // the rack's stand
sq.cyl(0.13, 0.13, 3.25, 8, 0xE9EEF2, DC[0], DC[1] + DR + 1.55, DC[2]);                                          // the tube's collar (the tube itself is glass)
// the big screen over the stage, on two posts, facing +z
const SCC = [3.6, 10.7, -14.6], SCW = 11.2, SCH = 6.3;
for (const s of [-1, 1]) sq.box(0.5, SCC[1] + SCH / 2, 0.5, 0x4A4E58, SCC[0] + s * (SCW / 2 - 1.3), (SCC[1] + SCH / 2) / 2, SCC[2] - 0.45);
sq.box(SCW + 0.7, SCH + 0.7, 0.4, 0x1A1C22, SCC[0], SCC[1], SCC[2] - 0.25);
// stage floodlights
for (const s of [-1, 1]) { sq.cyl(0.12, 0.16, 5.8, 6, 0x5A5F66, 3.6 + s * 5.2, 2.9, -8.6); sq.box(0.7, 0.45, 0.5, 0x3A3F48, 3.6 + s * 5.2, 5.9, -8.4); }
const sqM = sq.mesh(); sqM.receiveShadow = true; sqM.castShadow = true; scene.add(sqM);
// the drum (glass) and its spinning hoop
const drumM = new THREE.MeshLambertMaterial({ color: 0xDDEFFF, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide });
const drum = new THREE.Mesh(new THREE.SphereGeometry(DR, 28, 18), drumM); drum.position.set(...DC); drum.renderOrder = 3; scene.add(drum);
const hoop = new THREE.Mesh(new THREE.TorusGeometry(DR + 0.06, 0.07, 6, 40), new THREE.MeshLambertMaterial({ color: 0xC9CED6 })); hoop.position.set(...DC); scene.add(hoop);
const hoop2 = new THREE.Mesh(new THREE.TorusGeometry(DR + 0.06, 0.05, 6, 40), new THREE.MeshLambertMaterial({ color: 0xF7A600 })); hoop2.position.set(...DC); hoop2.rotation.x = Math.PI / 2; scene.add(hoop2);
const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 3.2, 12, 1, true), new THREE.MeshLambertMaterial({ color: 0xDDEFFF, transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide })); tube.position.set(DC[0], DC[1] + DR + 1.55, DC[2]); tube.renderOrder = 3; scene.add(tube);
// the balls tumbling inside: white, a few red
const BALL_G = new THREE.SphereGeometry(0.21, 12, 8);
const NBD = 34, dBalls = new THREE.InstancedMesh(BALL_G, new THREE.MeshLambertMaterial({ color: 0xffffff }), NBD); dBalls.frustumCulled = false; scene.add(dBalls);
const DB = []; { const r = rng(7602); for (let i = 0; i < NBD; i++) DB.push({ a: [r() * 6.28, r() * 6.28, r() * 6.28], w: [4.2 + r() * 3.4, 5.1 + r() * 3.0, 3.8 + r() * 3.6], red: i % 7 === 3 }); }
const _col = new THREE.Color(); DB.forEach((b, i) => dBalls.setColorAt(i, _col.set(b.red ? 0xE0352B : 0xF6F3EC)));
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _p4 = new THREE.Vector3(), _s4 = new THREE.Vector3(1, 1, 1), _e = new THREE.Euler(), _ax = new THREE.Vector3(0, 1, 0);
function drumBall(b, t) { let v = [1.25 * Math.sin(t * b.w[0] + b.a[0]), -0.45 + 0.95 * Math.sin(t * b.w[1] + b.a[1]), 1.25 * Math.sin(t * b.w[2] + b.a[2])]; const L = Math.hypot(v[0], v[1], v[2]); if (L > DR - 0.3) v = v.map(c => c * (DR - 0.3) / L); return [DC[0] + v[0], DC[1] + v[1], DC[2] + v[2]]; }
// the six drawn balls: up the tube, over the arc, into their slot (numbers on them are an example)
const DRAWN = ['07', '19', '23', '41', '58', '12'];
function ballTex(num, red) { const { cv, g, tx } = canvasTex(128, 64); g.fillStyle = red ? '#E0352B' : '#F6F3EC'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(32, 32, 20, 0, 7); g.fill(); g.beginPath(); g.arc(96, 32, 20, 0, 7); g.fill(); ctext(g, num, 32, 34, '900 22px Figtree', '#1C1C22'); ctext(g, num, 96, 34, '900 22px Figtree', '#1C1C22'); tx.needsUpdate = true; return tx; }
const drawn = DRAWN.map((n, k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 12), new THREE.MeshLambertMaterial({ map: ballTex(n, k === 5), emissive: 0xFFD27A, emissiveIntensity: 0 })); m.castShadow = true; scene.add(m); return m; });
const TOPT = [DC[0], DC[1] + DR + 3.25, DC[2]];
const bez = (a, b, c, d, u) => { const v = 1 - u; return [0, 1, 2].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]); };
function drawnPos(k, t) {
  const l = LAND[k], e = l - FLY, s = RACK[k];
  if (t < e) return null;                                                          // still inside the drum (one of the tumbling balls)
  if (t < e + 0.8) { const u = eio((t - e) / 0.8); return [DC[0], lerp(DC[1] + DR - 0.2, TOPT[1], u), DC[2]]; }            // up the tube
  if (t < l) { const u = (t - e - 0.8) / (FLY - 0.8); return bez(TOPT, [TOPT[0], TOPT[1] + 0.9, TOPT[2] + 0.6], [s[0], s[1] + 2.4, s[2]], [s[0], s[1] + 0.32, s[2]], u * u * (3 - 2 * u)); }
  const b = Math.abs(Math.sin((t - l) * 11)) * 0.22 * Math.exp(-(t - l) * 5); return [s[0], s[1] + 0.32 + b, s[2]];
}
const ballsAt = t => LAND.filter(l => t >= l).length;
// the big screen (canvas)
const SCR = canvasTex(1024, 576);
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

// ───────────────────────── people: the queue (you are the amber one), the stranger, the crowd in the square
const HAIRS = [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6, 0x8A3A22];
const TOPS = [0x3B6FB8, 0xC8423A, 0x2FA39A, 0x7A4FA0, 0x4C9A62, 0xB8483A, 0x23315E, 0xE8E2D0, 0x5E6B7A, 0xD94F70, 0x3B4A9A, 0x5E8FA8];     // no amber: amber is you
const faceTo = (dx, dz) => Math.atan2(-dz, dx);
const TICKET_G = new THREE.BoxGeometry(0.05, 0.3, 0.2);
const ticketM = new THREE.MeshLambertMaterial({ color: 0xFBF6E8, emissive: 0xFFFFFF, emissiveIntensity: 0.05 });
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.1 });
const yourTicketM = new THREE.MeshLambertMaterial({ color: 0xFFF2CC, emissive: 0xF7A600, emissiveIntensity: 0.15 });
const slotZ = s => KZ + 2.25 + s * 1.15;                                                    // queue slot s: 0 at the counter
const QX = 0.15;
const Q = [];                                                                              // queue members: { g, ticket, mem: [[t, slot]], tIn, tOut }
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
  if (m.you) { m.g = mkPerson(0xF7A600, { shorts: 0x23262E, stripe: 0xFFE7A8, skin: SKIN[3], hair: 0x2A1E16, mood: 'smile', mat: YOU_MAT }); m.ticket = addTicket(m.g, yourTicketM); }
  else { m.g = mkPerson(TOPS[(i * 5 + 2) % TOPS.length]); m.ticket = addTicket(m.g); }
  m.ph = PR() * 6.28;
});
const YOU = Q.find(m => m.you), youG = YOU.g;
function slotAt(m, t) { let s = m.hist[0][1]; for (let i = 1; i < m.hist.length; i++) { const [te, ns] = m.hist[i]; if (t <= te) break; s = lerp(s, ns, eio(seg(t, te, te + 0.6))); } return s; }
// where a queue member is: in line, walking in from the back, or walking away with a ticket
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
const tGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(255,200,90,0.95)', 'rgba(255,170,40,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); scene.add(tGlow);
// your coin (it replaces the ticket while the coin is the subject), held in the same hand
const coinM = new THREE.MeshLambertMaterial({ color: 0xF2B83A, emissive: 0xB87800, emissiveIntensity: 0.4 });
const yourCoin = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.06, 24), coinM); yourCoin.rotation.z = Math.PI / 2; yourCoin.position.set(0.08, -0.74, 0); yourCoin.castShadow = true; youG.userData.armR.add(yourCoin);
// the stranger who wins: on the stage, arms up with the big cheque
const strG = mkPerson(0xC8423A, { mood: 'smile' }); strG.position.set(5.6, 0.7, -9.0); strG.rotation.y = faceTo(-0.25, 1);
const CHQ = canvasTex(512, 240); { const g = CHQ.g; g.fillStyle = '#FFFDF5'; g.fillRect(0, 0, 512, 240); g.strokeStyle = '#2FA39A'; g.lineWidth = 12; g.strokeRect(10, 10, 492, 220); ctext(g, 'JACKPOT', 256, 78, '900 64px Figtree', '#2FA39A'); ctext(g, 'WINNER', 256, 162, '900 84px Figtree', '#C8423A'); CHQ.tx.needsUpdate = true; }
const cheque = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.05, 2.2), [new THREE.MeshLambertMaterial({ map: CHQ.tx }), new THREE.MeshLambertMaterial({ color: 0xFFFDF5 }), new THREE.MeshLambertMaterial({ color: 0xFFFDF5 }), new THREE.MeshLambertMaterial({ color: 0xFFFDF5 }), new THREE.MeshLambertMaterial({ color: 0xFFFDF5 }), new THREE.MeshLambertMaterial({ color: 0xFFFDF5 })]);
cheque.position.set(0.3, 2.55, 0); cheque.castShadow = true; strG.add(cheque);
// the crowd in the square (instanced): each holds a ticket and holds it up on beat 2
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
function updateCrowd(t) {
  const cheer = Math.max(win(t, T.won11 - 0.1, T.but11 + 0.6, 0.25, 0.5), 0.6 * win(t, T.beat2, T.beat2 + 1.6, 0.15, 0.5));
  CROWD.forEach((p, i) => { const bob = 0.02 * Math.sin(t * 1.9 + p.ph) + 0.12 * cheer * Math.max(0, Math.sin(t * 7 + p.ph));
    _q4.setFromAxisAngle(_ax, p.f + 0.15 * Math.sin(t * 0.6 + p.ph));
    _p4.set(p.x, bob * 0.5, p.z); _m4.compose(_p4, _q4, _s4.set(1, 1, 1)); crB.setMatrixAt(i, _m4);
    _p4.set(p.x, 1.43 + bob, p.z); _m4.compose(_p4, _q4, _s4); crH.setMatrixAt(i, _m4); crR.setMatrixAt(i, _m4);
    const up = Math.max(eo(seg(t, T.beat2 + p.off * 0.35, T.beat2 + p.off * 0.35 + 0.3)) * (1 - seg(t, T.turn + 0.6 + p.off * 0.4, T.turn + 1.2 + p.off * 0.4)), win(t, T.b12 + 0.4 + p.off * 0.5, DUR + 2, 0.4, 0.1));
    const fx = Math.cos(p.f), fz = -Math.sin(p.f);
    _p4.set(p.x + fx * 0.36, lerp(1.05, 2.25, up) + bob + 0.04 * up * Math.sin(t * 6 + p.ph), p.z + fz * 0.36); _q4.setFromEuler(_e.set(0, p.f + Math.PI / 2, 0)); _m4.compose(_p4, _q4, _s4.set(1, 1, 1)); crT.setMatrixAt(i, _m4); });
  for (const m of [crB, crH, crR, crT]) m.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── the sea of tickets (one in 292 million): white tickets carpet the town; far off, one turns green
const SEA_C = [QX, 0, 1.2], NSEA = 34000;
const sea = new THREE.InstancedMesh(new THREE.BoxGeometry(0.95, 0.05, 0.55), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xFFFFFF, emissiveIntensity: 0.12 }), NSEA); sea.frustumCulled = false; sea.receiveShadow = false; scene.add(sea);
const SEAP = []; { const r = rng(7606); for (let i = 0; i < NSEA; i++) { const R1 = 7, R2 = 200, rad = Math.sqrt(R1 * R1 + r() * (R2 * R2 - R1 * R1)), a = r() * Math.PI * 2; SEAP.push({ x: SEA_C[0] + rad * Math.cos(a), z: SEA_C[2] + rad * Math.sin(a), rad, rot: r() * Math.PI, sh: 0.86 + r() * 0.14, j: r() }); } }
SEAP.forEach((p, i) => sea.setColorAt(i, _col.setRGB(p.sh, p.sh * 0.98, p.sh * 0.93)));
const WIN_I = (() => { let best = 0, bd = 1e9; const tgt = [-15, 22]; SEAP.forEach((p, i) => { const d = Math.hypot(p.x - tgt[0], p.z - tgt[1]); if (d < bd) { bd = d; best = i; } }); return best; })();
const WINP = [SEAP[WIN_I].x, 0, SEAP[WIN_I].z];
const beamM = new THREE.MeshBasicMaterial({ color: 0x3BE08E, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false });
const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.6, 90, 16, 1, true), beamM); beam.position.set(WINP[0], 45, WINP[2]); scene.add(beam);
const beamGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(90,255,160,0.9)', 'rgba(60,230,140,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false })); beamGlow.position.set(WINP[0], 1.5, WINP[2]); beamGlow.scale.setScalar(26); scene.add(beamGlow);
let seaVis = -1;
function seaAmount(t) { const on = c01((t - SEA0) / 0.01), out = 1 - seg(t, SEA_OUT[0], SEA_OUT[1]), backIn = seg(t, SEA_BACK[0] - 0.01, SEA_BACK[0]); return t < SEA_OUT[1] ? on * out : backIn; }
function updateSea(t, dusk) {
  const amt = seaAmount(t), vis = amt > 0 || (t >= SEA_BACK[0]);
  sea.visible = vis; if (!vis) return;
  const comeBack = t >= SEA_BACK[0];
  for (let i = 0; i < NSEA; i++) { const p = SEAP[i];
    const tin = comeBack ? SEA_BACK[0] + (p.rad - 7) / 193 * (SEA_BACK[1] - SEA_BACK[0]) : SEA0 + Math.pow((p.rad - 7) / 193, 0.8) * (SEA1 - SEA0);
    let sc = t < tin ? 0 : back(c01((t - tin) / 0.3));
    if (!comeBack) sc *= 1 - eio(seg(t, SEA_OUT[0] + (1 - (p.rad - 7) / 193) * 0.6, SEA_OUT[0] + (1 - (p.rad - 7) / 193) * 0.6 + 0.6));
    const big = i === WIN_I ? 1 + 3.5 * seg(t, T.somebody5 - 0.1, T.somebody5 + 0.3) * (comeBack ? 0 : 1) : 1;
    const gs = sc * big * (1 + p.rad / 70); _p4.set(p.x, 0.04 + 0.03 * p.j, p.z); _q4.setFromAxisAngle(_ax, p.rot); _s4.set(gs, sc * big, gs); _m4.compose(_p4, _q4, _s4); sea.setMatrixAt(i, _m4); }
  sea.instanceMatrix.needsUpdate = true;
  const g = WIN_I, wOn = !comeBack && t >= T.somebody5 - 0.1;
  const dim = 1 - 0.15 * dusk;
  if (seaVis !== (wOn ? 2 : 1) + (comeBack ? 10 : 0)) { seaVis = (wOn ? 2 : 1) + (comeBack ? 10 : 0); sea.setColorAt(g, wOn ? _col.setRGB(0.25, 1.0, 0.55) : _col.setRGB(SEAP[g].sh, SEAP[g].sh * 0.98, SEAP[g].sh * 0.93)); sea.instanceColor.needsUpdate = true; }
  sea.material.color.setScalar(dim); sea.material.emissiveIntensity = 0.12 * dim;
}

// ───────────────────────── a hundred blocks in the square: American stocks since 1926 (four towers made all the gains; ninety-six ~ cash)
const PCN = [0.6, 0, 15.5], PSP = 1.5, CASH_H = 2.1;
const pil = new THREE.InstancedMesh(new THREE.BoxGeometry(1.0, 1, 1.0).translate(0, 0.5, 0), new THREE.MeshLambertMaterial({ color: 0xffffff }), 100); pil.frustumCulled = false; pil.castShadow = true; pil.receiveShadow = true; scene.add(pil);
const TOW = { 23: 17.5, 47: 13.5, 62: 15.5, 86: 12.0 };
const PIL = []; { const r = rng(7607); const hs = []; for (let i = 0; i < 100; i++) { const u1 = r() || 1e-6, u2 = r(); const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2); hs.push(Math.min(4.6, Math.max(0.3, CASH_H * Math.exp(0.55 * z)))); }
  const stubs = hs.filter((_, i) => !(i in TOW)), mean = stubs.reduce((a, b) => a + b, 0) / stubs.length;
  for (let i = 0; i < 100; i++) { const c = i % 10, rw = Math.floor(i / 10), tower = i in TOW; PIL.push({ x: PCN[0] + (c - 4.5) * PSP, z: PCN[2] + (rw - 4.5) * PSP, h: tower ? TOW[i] : hs[i] * CASH_H / mean, tower, d: (c + rw) * 0.035 + r() * 0.12 }); } }
PIL.forEach((p, i) => pil.setColorAt(i, _col.set(p.tower ? 0xF7A600 : p.h < CASH_H ? 0x8E98AE : 0xB4C8D8)));
let pilLit = -1; const _c2 = new THREE.Color();
const cashM = new THREE.MeshLambertMaterial({ color: 0x3FBF7F, transparent: true, opacity: 0, depthWrite: false, emissive: 0x1F8F5A, emissiveIntensity: 0.3, side: THREE.DoubleSide });
const cashP = new THREE.Mesh(new THREE.BoxGeometry(PSP * 10 + 0.8, 0.06, PSP * 10 + 0.8), cashM); cashP.position.set(PCN[0], CASH_H, PCN[2]); cashP.renderOrder = 4; scene.add(cashP);
function updatePillars(t) {
  const on = t > T.since - 0.1 && t < T.b11 + 1.4; pil.visible = on; cashP.visible = on && t > T.matched - 0.5; if (!on) return;
  const sink = 1 - eio(seg(t, T.b11 + 0.2, T.b11 + 1.2)), hl = seg(t, T.other, T.other + 0.4);
  PIL.forEach((p, i) => { const rise = p.tower ? back(seg(t, T.four + p.d * 0.5, T.four + p.d * 0.5 + 0.85)) * 0.92 + 0.08 * c01((t - T.since) / 0.8) : back(seg(t, T.since + p.d, T.since + p.d + 0.7));
    const h = Math.max(0.001, p.h * rise * sink); _p4.set(p.x, 0, p.z); _q4.identity(); _s4.set(1, h, 1); _m4.compose(_p4, _q4, _s4); pil.setMatrixAt(i, _m4); });
  pil.instanceMatrix.needsUpdate = true;
  const lit = hl * (1 - seg(t, T.matched + 0.2, T.matched + 0.7)), key = Math.round(lit * 20);           // "the other 96%": the stubs light up until the cash level arrives
  if (key !== pilLit) { pilLit = key; PIL.forEach((p, i) => { if (p.tower) return; _col.set(p.h < CASH_H ? 0x8E98AE : 0xB4C8D8).lerp(_c2.set(0xF2F8FF), lit * 0.85); pil.setColorAt(i, _col); }); pil.instanceColor.needsUpdate = true; }
  const cu = eo(seg(t, T.matched - 0.45, T.matched + 0.25)); cashP.scale.set(Math.max(0.001, cu), 1, 1); cashM.opacity = 0.42 * cu * sink;
}

// ───────────────────────── confetti for the stranger's win; your big bet: a stack of coins on the counter
const NCF = 220, conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.16, 0.1), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, toneMapped: false }), NCF); conf.frustumCulled = false; scene.add(conf);
const CF = []; { const r = rng(7608), cc = [0xE0342C, 0xF7D24A, 0x3FA7E0, 0x4CC38A, 0xE8508A, 0xFFFFFF]; for (let i = 0; i < NCF; i++) { CF.push({ vx: (r() - 0.5) * 7, vy: 4 + r() * 6, vz: (r() - 0.5) * 5, sp: r() * 10, d: r() * 0.4 }); conf.setColorAt(i, _col.set(cc[i % 6])); } }
function updateConfetti(t) {
  const t0 = T.won11 - 0.05, on = t > t0 && t < t0 + 4.5; conf.visible = on; if (!on) return;
  CF.forEach((c, i) => { const u = Math.max(0, t - t0 - c.d); const x = 5.9 + c.vx * u * 0.6, y = 3.6 + c.vy * u - 4.9 * u * u * 0.55, z = -9.3 + c.vz * u * 0.6;
    _p4.set(x, Math.max(0.75, y), z); _q4.setFromEuler(_e.set(c.sp + t * 6, c.sp * 2 + t * 4, 0)); _m4.compose(_p4, _q4, _s4.set(u > 0 ? 1 : 0, u > 0 ? 1 : 0, 1)); conf.setMatrixAt(i, _m4); });
  conf.instanceMatrix.needsUpdate = true;
}
const NST = 34, stack = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.19, 0.19, 0.05, 18), new THREE.MeshLambertMaterial({ color: 0xF2B83A, emissive: 0x8A5A00, emissiveIntensity: 0.45 }), NST); stack.castShadow = true; stack.frustumCulled = false; scene.add(stack);
const STACK0 = [KX + 0.55, 1.2, KZ + 1.3];
const stackT = k => T.big - 0.1 + k * 0.045;
function updateStack(t) {
  const on = t > stackT(0) && t < T.b12 + 0.4; stack.visible = on; if (!on) return;
  const gone = seg(t, T.b12 - 0.2, T.b12 + 0.3);
  for (let k = 0; k < NST; k++) { const s = t >= stackT(k) ? back(c01((t - stackT(k)) / 0.15)) * (1 - gone) : 0; _p4.set(STACK0[0] + 0.015 * Math.sin(k * 2.1), STACK0[1] + 0.05 * k + 0.025, STACK0[2] + 0.015 * Math.cos(k * 1.7)); _q4.identity(); _s4.set(s, s, s); _m4.compose(_p4, _q4, _s4); stack.setMatrixAt(k, _m4); }
  stack.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── the screen: the draw, your coin, the screenshot, stocks since 1926, the jackpot won
const GREEN = '#2FD27F', RED = '#FF5A4E', AMB = '#FFC84A';
const CHART = (() => { const r = rng(7609), pts = []; let v = 1; for (let i = 0; i < 60; i++) { v *= Math.exp((i < 38 ? 0.0 : 0.16) + (r() - 0.5) * 0.12); pts.push(v); } return pts; })();     // a coin that goes up a hundred times (a drawing)
function lineChart(g, x0, y0, x1, y1, n, col, glow) {
  const mx = Math.log(CHART[CHART.length - 1] * 1.1), mn = Math.log(0.7); g.strokeStyle = col; g.lineWidth = 9; g.lineJoin = 'round'; g.beginPath();
  for (let i = 0; i < n; i++) { const X = x0 + (x1 - x0) * i / 59, Y = y1 - (Math.log(CHART[i]) - mn) / (mx - mn) * (y1 - y0); if (i) g.lineTo(X, Y); else g.moveTo(X, Y); } g.stroke();
  if (glow && n > 1) { const i = n - 1, X = x0 + (x1 - x0) * i / 59, Y = y1 - (Math.log(CHART[i]) - mn) / (mx - mn) * (y1 - y0); g.fillStyle = col; g.beginPath(); g.arc(X, Y, 14, 0, 7); g.fill(); }
}
function ballIcon(g, x, y, r, num, red) { g.fillStyle = red ? '#E0352B' : '#F6F3EC'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x, y, r * 0.62, 0, 7); g.fill(); ctext(g, num, x, y + 2, `900 ${Math.round(r * 0.78)}px Figtree`, '#1C1C22'); }
function drawScreen(t) {
  const g = SCR.g, w = 1024, h = 576;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.lineCap = 'round'; g.setLineDash([]);
  g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h);
  const mDraw = t < T.turn - 0.05 || (t >= T.catch + 0.3 && t < T.b7 - 0.15), mCoin = t >= T.turn - 0.05 && t < T.catch + 0.3, mShot = (t >= T.b7 - 0.15 && t < T.b9 - 0.1) || (t >= T.but11 + 0.3 && t < T.b12 - 0.1),
    mStocks = t >= T.b9 - 0.1 && t < T.b11 - 0.1, mWon = t >= T.b11 - 0.1 && t < T.but11 + 0.3, mEnd = t >= T.b12 - 0.1;
  if (mDraw) {
    ctext(g, "TONIGHT'S DRAW", w / 2, 70, '900 58px Figtree', '#FFFFFF');
    const n = ballsAt(t); for (let k = 0; k < 6; k++) { const x = 172 + k * 136; if (k < n) { const p = back(c01((t - LAND[k]) / 0.3)); g.save(); g.translate(x, 230); g.scale(p, p); ballIcon(g, 0, 0, 52, DRAWN[k], k === 5); g.restore(); } else { g.strokeStyle = 'rgba(255,255,255,0.2)'; g.lineWidth = 4; g.beginPath(); g.arc(x, 230, 50, 0, 7); g.stroke(); } }
    rr(g, 162, 360, 700, 120, 60); g.fillStyle = AMB; g.fill(); ctext(g, 'JACKPOT · NO WINNER YET', w / 2, 422, '900 50px Figtree', '#1C1300');
  }
  if (mCoin) {                                                                       // the turn: your coin
    ctext(g, 'YOUR COIN', w / 2, 62, '900 54px Figtree', AMB);
    const n = Math.min(60, Math.max(2, Math.floor(c01((t - T.turn) / 1.6) * 60))); lineChart(g, 90, 120, 930, 470, n, GREEN, true);
    if (t > T.coins2) { const p = back(c01((t - T.coins2) / 0.35)); g.save(); g.translate(760, 210); g.rotate(-0.1); g.scale(p, p); rr(g, -150, -62, 300, 124, 30); g.fillStyle = 'rgba(11,16,36,0.85)'; g.fill(); g.strokeStyle = AMB; g.lineWidth = 8; g.stroke(); ctext(g, '100x?', 0, 4, '900 76px JBM', AMB); g.restore(); }
  }
  if (mShot) {                                                                       // a stranger's screenshot: a hundred times
    g.fillStyle = '#05070F'; g.fillRect(0, 0, w, h);
    rr(g, 322, 18, 380, 540, 46); g.fillStyle = '#1C2236'; g.fill(); rr(g, 340, 40, 344, 496, 30); g.fillStyle = '#F4F6FA'; g.fill();
    ctext(g, 'my coin', 512, 88, '800 30px Figtree', '#5A6478'); ctext(g, '+9,900%', 512, 160, '900 70px JBM', '#16A34A'); ctext(g, '100x', 512, 222, '900 38px Figtree', '#16A34A');
    lineChart(g, 368, 262, 656, 500, 60, '#16A34A', false);
    const p = back(c01((t - (t < T.b9 ? T.screenshot : T.stranger2)) / 0.35)); g.save(); g.translate(808, 120); g.rotate(0.12); g.scale(p, p); rr(g, -96, -40, 192, 80, 22); g.fillStyle = GREEN; g.fill(); ctext(g, 'POSTED', 0, 3, '900 36px Figtree', '#06281A'); g.restore();
  }
  if (mStocks) {                                                                     // since 1926: 4% made all the gains
    ctext(g, 'AMERICAN STOCKS · 1926–2016', w / 2, 62, '900 46px Figtree', '#FFFFFF');
    for (let i = 0; i < 100; i++) { const c = i % 25, r = Math.floor(i / 25), x = 140 + c * 31, y = 150 + r * 34, tw = i % 25 === 3 && r < 4; g.fillStyle = tw ? AMB : 'rgba(180,200,216,0.55)'; g.fillRect(x, y, 24, 26); }
    if (t > T.four) { ctext(g, '4% made all the gains', w / 2, 340, '900 52px Figtree', AMB); }
    if (t > T.together) { ctext(g, '96% together ≈ cash', w / 2, 420, '900 52px Figtree', '#9FE8C0'); }
    ctext(g, 'Bessembinder, J. Financial Economics, 2018', w / 2, 520, '600 28px Inter', 'rgba(255,255,255,0.6)');
  }
  if (mWon) {                                                                        // a stranger won the lottery
    g.fillStyle = '#0E2A1E'; g.fillRect(0, 0, w, h); ctext(g, 'JACKPOT WON', w / 2, 200, '900 110px Figtree', '#3BE08E'); ctext(g, 'one ticket · a stranger', w / 2, 340, '800 52px Figtree', '#FFFFFF');
  }
  if (mEnd) {
    ctext(g, 'NEXT DRAW', w / 2, 110, '900 58px Figtree', '#FFFFFF'); ctext(g, 'your ticket', w / 2, 250, '800 50px Figtree', AMB); ctext(g, '1 in 292,201,338', w / 2, 350, '900 76px JBM', AMB);
    const off = c01((t - T.maybe2) / 1.2); if (off > 0) { g.globalAlpha = 0.5 * off; g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
  }
  SCR.tx.needsUpdate = true;
}

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame)
const youTg = (dy = 1.5) => t => [youG.position.x, dy, youG.position.z];
const SCK = (d = 15, az = 0, el = 2, dn = 4.5) => ({ tg: [SCC[0], SCC[1] - 0.6, SCC[2]], d, az, el, dn });
const CAM = [
  { t: 0, tg: [2.0, 3.6, -5.6], d: 43, az: 8, el: 14, dn: 3.4 },                                            // frame 0: the queue, the kiosk, the draw on the stage, the screen
  { t: 1.35, tg: [2.1, 3.7, -6.0], d: 38.5, az: 6, el: 13.5, dn: 3.4, mv: 1 },
  { t: T.beat2 + 1.0, tg: [1.6, 3.2, -3.6], d: 36, az: 12, el: 18, dn: 3.4, mv: 4 },                        // beat 2: the whole square holds up its tickets
  { t: T.turn - 0.05, tg: [1.8, 3.4, -4.0], d: 34, az: 10, el: 17, dn: 3.4 },
  { t: T.turn + 0.75, ...SCK(33, 4, 4, 2.2), mv: 4 },                                                     // the turn: the screen becomes your coin
  { t: T.catch - 0.4, ...SCK(31.5, 2, 4, 2.2) },
  { t: T.catch3 + 0.55, tg: [2.9, 2.2, -8.6], d: 14, az: 14, el: 16, dn: 3, mv: 4 },                    // "here's the catch": the red ball in the rack
  { t: T.one4 - 0.25, tg: youTg(1.55), d: 6.8, az: 62, el: 15, dn: 7, mv: 4 },                            // you, your ticket
  { t: T.one4 + 0.45, tg: youTg(1.6), d: 6.3, az: 56, el: 15, dn: 7 },
  { t: T.million + 0.55, tg: [QX, 0, 1], d: 72, az: 16, el: 60, dn: 6, mv: 4 },                             // one in 292 million: up, the sea of tickets
  { t: T.somebody5 + 0.15, tg: [-10, 0, 15], d: 128, az: 18, el: 63, dn: 5, mv: 1 },                         // somebody: the green beam
  { t: T.b6 - 0.5, tg: [-10, 0, 15], d: 132, az: 19, el: 63, dn: 5 },
  { t: T.b6 + 1.0, tg: [QX, 1.0, 0.5], d: 26, az: 48, el: 32, dn: 5, mv: 4 },                              // back down ...
  { t: T.b6 + 2.2, tg: youTg(1.65), d: 5.8, az: 62, el: 16, dn: 6, mv: 4 },                              // ... to you: your coin
  { t: T.b7 - 0.5, tg: youTg(1.65), d: 5.4, az: 52, el: 16, dn: 6 },
  { t: T.b7 + 1.2, ...SCK(20.5, -4, 3, 4.6), mv: 4 },                                                      // the screenshot
  { t: T.rehook - 0.6, ...SCK(19.4, 1, 3, 4.6) },
  { t: T.rehook + 1.15, tg: youTg(1.7), d: 5.4, az: 60, el: 15, dn: 6, mv: 4 },                             // rehook: it feels like proof
  { t: T.b9 - 0.4, tg: youTg(1.7), d: 5.0, az: 48, el: 15, dn: 6 },
  { t: T.b9 + 1.7, tg: [PCN[0], 3.5, PCN[2]], d: 44, az: 34, el: 30, dn: 4, mv: 4 },                         // since 1926: a hundred blocks, four towers
  { t: T.b10 - 0.05, tg: [PCN[0], 4.5, PCN[2]], d: 41, az: 28, el: 29, dn: 4 },
  { t: T.b10 + 1.0, tg: [PCN[0], 1.6, PCN[2] + 1], d: 25, az: 24, el: 11, dn: 2.2, mv: 4 },                  // the other 96%: around the cash line
  { t: T.b11 - 0.05, tg: [PCN[0], 1.7, PCN[2] + 1], d: 23, az: 19, el: 11, dn: 2.2 },
  { t: T.b11 + 1.05, tg: [4.4, 2.9, -8.0], d: 18, az: 9, el: 10, dn: 3.6, mv: 4 },                        // golden: a stranger wins on the stage
  { t: T.but11, tg: [4.6, 3.0, -8.3], d: 16.2, az: 6, el: 10, dn: 3.6 },
  { t: T.but11 + 0.85, tg: youTg(1.4), d: 6.6, az: 56, el: 22, dn: 5, mv: 4 },                              // you bet big
  { t: T.b12 - 0.05, tg: youTg(1.4), d: 6.2, az: 46, el: 22, dn: 5 },
  { t: T.b12 + 2.3, tg: [QX, 0, 0], d: 58, az: 26, el: 55, dn: 11, mv: 4 },                                  // dusk: up over the sea of tickets
  { t: DUR + 0.4, tg: [QX, 0, 0], d: 80, az: 32, el: 60, dn: 11 },                                             // linear: the camera keeps rising to the last frame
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

// ───────────────────────── overlay (captions, the board, chips, labels)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null, brdEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl && e !== brdEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
const YMIN = SH ? 700 : 560;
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

// ── the board (OPEN text = board, 16 Dec 2026): a live scoreboard at y 205-365 from frame 0 to the end. BOARD_PH lists its phases
// ({t, title, cells: [[label, value, cls]]}; a value may be a function of t; cls '' white, 'g' green, 'r' red, 'a' amber, 'x' struck out).
// A cell whose value or class differs from the phase before flashes for half a second when the phase starts; a new title fades in.
const PJ = 1 / 292201338, somebodyP = n => -Math.expm1(n * Math.log1p(-PJ));                     // odds.py: 1 - (1 - p)^n, random picks
const tixAt = t => Math.max(1, Math.round(Math.pow(10, 9 * eio(c01((t - TK0) / (TK1 - TK0))))));
const shortN = n => n >= 1e9 ? '1B' : n >= 1e6 ? Math.floor(n / 1e6) + 'M' : n >= 1e3 ? Math.floor(n / 1e3) + 'K' : String(n);
const pct = v => v < 0.0005 ? '0%' : v < 0.095 ? (v * 100).toFixed(1) + '%' : Math.round(v * 100) + '%';
const BOARD_PH = !BRD ? [] : [
  { t: -9, title: BRD.title, cells: BRD.cells.map(c => [c[0], c[1], '']) },
  { t: T.beat2 + 0.04, title: "tonight's draw", cells: [['balls', t => ballsAt(t) + '/6', ''], ['winners', '0', '']] },
  { t: T.turn, title: 'your coin', cells: [['could go', '100x', 'a'], ['odds', '?', '']] },
  { t: T.catch3 + 0.06, title: "tonight's draw", cells: [['balls', '6/6', ''], ['winners', '0', '']] },
  { t: T.one4, title: 'your ticket', cells: [['odds: 1 in', '292M', 'a'], ['winners', '0', '']] },
  { t: TK0, title: 'tickets sold', cells: [['tickets', t => shortN(tixAt(t)), ''], ['somebody', t => pct(somebodyP(tixAt(t))), 'g'], ['you: 1 in', '292M', '']] },
  { t: T.somebody5 + 0.32, title: 'somebody won', cells: [['tickets', '1B', ''], ['somebody', '97%', 'g'], ['you: 1 in', '292M', 'a']] },
  { t: T.coin6, title: 'your coin', cells: [['could go', '100x', 'a'], ['odds', '?', '']] },
  { t: T.ticket6, title: 'your coin = a ticket', cells: [['could go', '100x', 'a'], ['tickets', 'many', '']] },
  { t: T.screenshot, title: 'the one that did', cells: [['their coin', '100x', 'g'], ['posted', '+9900%', 'g']] },
  { t: T.proof, title: 'proof?', cells: [['theirs did', '100x', 'g'], ['yours could', '?', 'a']] },
  { t: T.y1926, title: 'american stocks since 1926', cells: [['all gains', '…', ''], ['the rest', '…', '']] },
  { t: T.four, title: 'american stocks since 1926', cells: [['all gains', '4%', 'a'], ['the rest', '…', '']] },
  { t: T.n96, title: 'american stocks since 1926', cells: [['all gains', '4%', 'a'], ['the rest', '96%', '']] },
  { t: T.cash - 0.05, title: 'american stocks since 1926', cells: [['all gains', '4%', 'a'], ['matched cash', '96%', 'g']] },
  { t: T.stranger1, title: 'a stranger won', cells: [['the lottery', '1', 'g'], ['you quit', '0', '']] },
  { t: T.stranger2, title: "a stranger's coin", cells: [['went up', '100x', 'g'], ['your bet', 'big', 'r']] },
  { t: T.maybe1, title: 'somebody has to win', cells: [['somebody', '100%', 'g'], ['you: 1 in', '292M', 'a']] },
];
BOARD_PH.forEach(p => { const f = Math.ceil(p.t * 30 - 1e-6); if (f > 0 && f % 240 === 0) p.t -= 1 / 30; });       // off the segment joins (qa.py)
if (BRD) { const st = document.createElement('style'); st.textContent = `
.sbd{z-index:6;width:920px;box-sizing:border-box;padding:16px 22px 18px;text-align:center;background:rgba(9,11,26,.9);border:2.5px solid rgba(255,210,122,.75);border-radius:28px;box-shadow:0 14px 40px rgba(5,7,20,.5);}
.sbd .t{font:800 22px/1 'Inter',sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#FFD27A;white-space:nowrap;}
.sbd .cs{display:flex;justify-content:center;gap:14px;margin-top:12px;}
.sbd .c{flex:1;max-width:300px;padding:10px 6px 8px;border-radius:18px;background:rgba(255,255,255,.06);}
.sbd .c .v{font:800 58px/1 'JBM',monospace;letter-spacing:-2px;color:#FFFFFF;white-space:nowrap;}
.sbd .c .l{margin-top:8px;font:700 19px/1 'Inter',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.72);white-space:nowrap;}
.sbd .c.g .v{color:#3BE08E;} .sbd .c.r .v{color:#FF6B5B;} .sbd .c.a{background:#F7A600;} .sbd .c.a .v,.sbd .c.a .l{color:#1C1300;}
.sbd .c.x{opacity:.42;} .sbd .c.x .v{text-decoration:line-through;text-decoration-thickness:6px;text-decoration-color:#FF6B5B;}
.tag.big{font-size:30px;padding:14px 20px 13px;border-radius:16px;}
`; document.head.appendChild(st);
  brdEl = mk('sbd', '<div class="t"></div><div class="cs"></div>'); }
const brdT = brdEl ? brdEl.querySelector('.t') : null, brdCs = brdEl ? brdEl.querySelector('.cs') : null; let brdN = -1;
const val = (v, t) => typeof v === 'function' ? v(t) : v;
function updateBoard(t) {
  if (!brdEl) return;
  let i = 0; while (i < BOARD_PH.length - 1 && t >= BOARD_PH[i + 1].t) i++;
  const ph = BOARD_PH[i], pv = i ? BOARD_PH[i - 1] : null;
  if (brdN !== ph.cells.length) { brdN = ph.cells.length; brdCs.innerHTML = ph.cells.map(() => '<div class="c"><div class="v"></div><div class="l"></div></div>').join(''); }
  if (brdT.textContent !== ph.title) brdT.textContent = ph.title;
  brdT.style.opacity = (pv && pv.title !== ph.title ? 0.25 + 0.75 * seg(t, ph.t, ph.t + 0.3) : 1).toFixed(2);
  [...brdCs.children].forEach((e, k) => { const c = ph.cells[k], v = val(c[1], t), cls = 'c' + (c[2] ? ' ' + c[2] : ''); if (e.className !== cls) e.className = cls;
    const ve = e.children[0], le = e.children[1]; if (ve.textContent !== v) ve.textContent = v; if (le.textContent !== c[0]) le.textContent = c[0];
    const pc = pv && pv.cells.length === ph.cells.length ? pv.cells[k] : null, changed = !pc || val(pc[1], ph.t - 0.01) !== val(c[1], ph.t) || pc[2] !== c[2] || pc[0] !== c[0];
    const f = changed && pv ? 1 - seg(t, ph.t, ph.t + 0.5) : 0, live = typeof c[1] === 'function' && t < ph.t + 30 ? 0.06 * Math.abs(Math.sin(t * 9)) * (1 - seg(t, ph.t + 2.2, ph.t + 2.6)) : 0;
    e.style.transform = `scale(${(1 + 0.12 * f * f + live).toFixed(3)})`; e.style.boxShadow = f > 0.01 ? `0 0 0 ${(4 * f).toFixed(1)}px rgba(255,255,255,${(0.8 * f).toFixed(2)})` : 'none'; });
}
const chip = mk('chip', '');
const youTag = mk('tag am big', 'you'), drawTag = mk('tag', "tonight's draw"), ticketTag = mk('tag am', 'your ticket · <b>1</b> in 292M');
const winTag = mk('tag gr big', 'somebody'), coinTag = mk('tag am', 'could go <b>100x</b>'), towerTag = mk('tag am big', '4% · all the gains'), cashTag = mk('tag gr', '96% together ≈ cash');
const strTag = mk('tag gr', 'a stranger won'), betTag = mk('tag', 'your bet · <b>big</b>'), endTag = mk('tag am big', 'you · one ticket');
const rehookChip = mk('chip am', 'it feels like proof…');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Powerball jackpot: 1 in 292,201,338. Tickets vs. somebody: our sums, random picks. Bessembinder, JFE 2018:\nUS stocks 1926–2016, net gains over one-month T-bills ("cash"). Drawings, not real apps or posts. Not advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };

function updateUI(t) {
  updateCaption(t);
  updateBoard(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  if (brdEl) place(brdEl, W / 2, 205, 1, 1, '-50%', '0%');
  const yp = youG.position;
  const inF = p => p[2] && p[1] > 560 && p[1] < 1600 && p[0] > 60 && p[0] < 1020 ? 1 : 0;          // a tag shows only while its point is in the frame
  const py = proj(yp.x, 2.55, yp.z);
  putW(youTag, py, Math.max(win(t, -1, T.turn + 0.2, 0.01, 0.25), win(t, T.catch + 0.55, T.one4 - 0.05, 0.25, 0.2), win(t, T.rehook + 0.6, T.b9 + 0.2, 0.25, 0.25), win(t, T.but11 + 0.9, T.b12 + 0.3, 0.25, 0.25)) * inF(py), 1);
  const pd = proj(DC[0], DC[1] + DR + 0.6, DC[2]); putW(drawTag, pd, win(t, 0.35, T.turn - 0.1, 0.25, 0.25) * inF(pd), pop(t, 0.35));
  const ph = proj(yp.x, 2.45, yp.z); putW(ticketTag, ph, win(t, T.one4, T.million + 0.1, 0.2, 0.25) * inF(ph), pop(t, T.one4), 620);
  const pw = proj(WINP[0], 14, WINP[2]); putW(winTag, pw, win(t, T.somebody5 + 0.05, T.b6 + 0.4, 0.2, 0.3) * inF(pw), pop(t, T.somebody5 + 0.05));
  putW(coinTag, ph, win(t, T.hundred6, T.b7 + 0.3, 0.2, 0.25) * inF(ph), pop(t, T.hundred6), 620);
  setTxt(coinTag, ''); coinTag.innerHTML = t > T.ticket6 ? 'your coin = a <b>ticket</b>' : 'could go <b>100x</b>';
  const tw = PIL[23], ptw = proj(tw.x, tw.h * 0.62, tw.z); putW(towerTag, ptw, win(t, T.four + 0.4, T.b10 + 0.6, 0.25, 0.3) * inF(ptw), pop(t, T.four + 0.4));
  const pc = proj(PCN[0], CASH_H + 0.6, PCN[2] + 7.6); putW(cashTag, pc, win(t, T.matched, T.b11 + 0.2, 0.25, 0.3) * inF(pc), pop(t, T.matched));
  const ps = proj(strG.position.x, 4.1, strG.position.z); putW(strTag, ps, win(t, T.won11, T.but11 + 0.25, 0.2, 0.25) * inF(ps), pop(t, T.won11));
  const pb = proj(STACK0[0], STACK0[1] + 2.0, STACK0[2]); putW(betTag, pb, win(t, T.big + 0.3, T.b12 - 0.2, 0.2, 0.25) * inF(pb), pop(t, T.big + 0.3), 640);
  const pe = proj(yp.x, 3.0, yp.z); putW(endTag, pe, win(t, T.one12 - 0.2, DUR + 1, 0.3, 0.1) * inF(pe), pop(t, T.one12 - 0.2), 700, 1520);
  let ct = '', co = 0, cp = 0;
  for (const [a, b, s] of [[T.catch3 - 0.05, T.b4 - 0.1, "here's the catch"], [T.n292, T.b5 - 0.15, 'Powerball jackpot · 1 in 292,201,338'], [T.enough, T.b6 - 0.15, 'the law of truly large numbers'],
    [T.see7, T.rehook - 0.15, "a stranger's screenshot"], [T.y1926, T.b10 - 0.1, 'Bessembinder, J. Fin. Econ. 2018'], [T.together, T.b11 - 0.15, 'cash = one-month US T-bills'], [T.quit - 0.05, T.but11 - 0.1, "you'd never quit your job"]]) { const oo = win(t, a, b, 0.2, 0.2); if (oo > co) { co = oo; ct = s; cp = pop(t, a); } }
  if (ct) setTxt(chip, ct); put(chip, W / 2, 472, co * (t > T.maybe1 ? 0 : 1), cp);
  put(rehookChip, W / 2, 412, win(t, T.rehook + 0.1, T.b9 - 0.1, 0.18, 0.2), pop(t, T.rehook + 0.1));
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 940, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), glow = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  // the draw machine: balls tumble, the hoops turn; the drawn balls travel to the rack
  DB.forEach((b, i) => { const p = drumBall(b, t); _p4.set(p[0], p[1], p[2]); _q4.identity(); _m4.compose(_p4, _q4, _s4.set(1, 1, 1)); dBalls.setMatrixAt(i, _m4); }); dBalls.instanceMatrix.needsUpdate = true;
  hoop.rotation.y = t * 1.6; hoop2.rotation.z = t * 1.1;
  drawn.forEach((m, k) => { const p = drawnPos(k, t); m.visible = !!p; if (p) { m.position.set(p[0], p[1], p[2]); m.rotation.set(t * 3 + k, t * 2, 0); m.material.emissiveIntensity = 0.5 * (1 - seg(t, LAND[k], LAND[k] + 0.6)) * (t > LAND[k] ? 1 : 0); } });
  // the queue
  for (const m of Q) { const p = memPos(m, t); m.g.visible = p.vis !== false; if (!m.g.visible) continue;
    m.g.position.set(p.x, (p.walk ? 0.05 * Math.abs(Math.sin(t * 8 + m.ph)) : 0), p.z); m.g.rotation.y = p.yaw;
    if (m.you) m.g.rotation.y = lerp(p.yaw, faceTo(0.87, 0.5), Math.max(win(t, T.b6 + 0.3, T.b9 + 0.3, 0.6, 0.6), 0.7 * win(t, T.b12 + 0.2, DUR + 1, 0.6, 0.1)));   // you turn to the camera with your coin, and at the end
    const ud = m.g.userData, look = m.you ? 0 : 0.12 * Math.sin(t * 0.7 + m.ph);
    ud.head.rotation.y = look; ud.armL.rotation.z = 0.08 + (p.walk ? 0.25 * Math.sin(t * 8 + m.ph) : 0);
    if (!m.you) { const hold = Math.max(eo(seg(t, T.beat2 + 0.1 + (m.ph % 1) * 0.3, T.beat2 + 0.45 + (m.ph % 1) * 0.3)) * (1 - seg(t, T.turn + 0.5, T.turn + 1.1)), m.tOut != null && t > m.tOut - 0.6 ? 0.55 : 0);
      ud.armR.rotation.z = 0.08 + 2.6 * hold + (p.walk ? -0.25 * Math.sin(t * 8 + m.ph) : 0); m.ticket.visible = hold > 0.05 || (m.tOut != null && t > m.tOut - 0.6); } }
  // you: ticket held up on beat 2 and while it is the subject; the coin in its place; the big bet; one ticket again at the end
  { const ud = youG.userData;
    const up = Math.max(eo(seg(t, T.beat2 + 0.1, T.beat2 + 0.45)) * (1 - seg(t, T.turn + 0.5, T.turn + 1.1)), win(t, T.catch + 0.2, T.million + 0.6, 0.4, 0.5) * 0.85, win(t, T.b6 + 0.6, T.b9 + 0.3, 0.4, 0.5), win(t, T.b12 + 0.2, DUR + 1, 0.5, 0.1));
    const push = win(t, T.bet - 0.2, T.b12 - 0.2, 0.35, 0.4);
    ud.armR.rotation.z = 0.08 + 2.7 * up + 1.25 * push; ud.armR.rotation.x = -0.25 * up;
    ud.armL.rotation.z = 0.08 + 1.25 * push;
    const coinOn = t > T.coin6 - 0.1 && t < T.b12 - 0.3; yourCoin.visible = coinOn; YOU.ticket.visible = !coinOn && (up > 0.05 || t > T.b12);
    yourCoin.scale.setScalar(coinOn ? back(seg(t, T.coin6 - 0.1, T.coin6 + 0.25)) : 1); yourCoin.rotation.x = t * 2.2;
    const tg = Math.max(win(t, T.one4 - 0.2, T.million + 0.8, 0.3, 0.6), win(t, T.coin6, T.b9, 0.3, 0.5) * (0.7 + 0.3 * win(t, T.rehook, T.b9, 0.2, 0.3)), win(t, T.b12 + 0.3, DUR + 1, 0.6, 0.1));
    yourTicketM.emissiveIntensity = 0.15 + 0.85 * tg; coinM.emissiveIntensity = 0.4 + 0.6 * tg;
    ud.head.rotation.y = 0.5 * win(t, T.stranger1, T.but11, 0.3, 0.3); ud.head.rotation.z = 0.25 * win(t, T.b12 + 0.2, DUR + 1, 0.5, 0.1);
    const hand = new THREE.Vector3(0.05, -0.74, 0); ud.armR.localToWorld(hand); tGlow.position.copy(hand); tGlow.scale.setScalar(lerp(1.6, 7.5, c01((camD - 8) / 60))); tGlow.material.opacity = 0.9 * tg; }
  // the stranger: up on the stage at "stranger", arms up with the cheque at "won"
  { const on = t > T.stranger1 - 0.3 && t < T.but11 + 1.6; strG.visible = on; if (on) { const j = eo(seg(t, T.stranger1 - 0.3, T.stranger1 + 0.1)), up = eo(seg(t, T.won11 - 0.25, T.won11 + 0.15));
    strG.position.y = 0.7 + 0.25 * up * Math.abs(Math.sin((t - T.won11) * 7)) - (1 - j) * 2.0; strG.userData.armL.rotation.z = 0.08 + 2.7 * up; strG.userData.armR.rotation.z = 0.08 + 2.7 * up; cheque.visible = up > 0.05; cheque.scale.setScalar(Math.max(0.01, up)); } }
  setCamera(t);
  drawScreen(t);
  YOU_MAT.emissiveIntensity = 0.1 + 0.4 * glow;
  youRing.position.set(youG.position.x, 0.03, youG.position.z); youRing.scale.setScalar(1.1 + 0.07 * Math.sin(t * 5));
  youLight.position.set(youG.position.x + 1.2, 3.0, youG.position.z + 1.4); youLight.intensity = 10 * glow;
  lampMeshes.forEach(m => m.material.color.setScalar(0.6 + 0.4 * glow)); stageLight.intensity = 40 * glow; kioskLight.intensity = 18 * glow;
  updateCrowd(t); updateSea(t, c01(glow)); updatePillars(t); updateConfetti(t); updateStack(t);
  { const wb = !(t > SEA_OUT[1]) && t > T.somebody5 - 0.1 ? seg(t, T.somebody5 - 0.1, T.somebody5 + 0.35) * (1 - seg(t, SEA_OUT[0], SEA_OUT[0] + 0.6)) : 0; beamM.opacity = 0.55 * wb; beamGlow.material.opacity = 0.9 * wb; beam.visible = beamGlow.visible = wb > 0.001; }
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
    [SCC[0] - SCW / 2 - 0.4, SCC[0] + SCW / 2 + 0.4, SCC[2] - 0.8, SCC[2] + 0.3, 0, SCC[1] + SCH / 2 + 0.4, 'screen'], [-24, 34, -30, -22.4, 0, 17, 'back row'], [-26, -18.4, -22, 24, 0, 15, 'left row'], [24.4, 32, -22, 24, 0, 15, 'right row']];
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', board: BOARD_PH.slice(1).map(p => r3(p.t)), land: LAND.map(r3), exit: LAND.map(l => r3(l - FLY)), depart: DEPART, join: JOIN,
  crowdUp: CROWD.map(p => r3(T.beat2 + p.off * 0.35)), stack: Array.from({ length: NST }, (_, k) => r3(stackT(k))), sea: [r3(SEA0), r3(SEA1)], seaOut: SEA_OUT.map(r3), seaBack: SEA_BACK.map(r3), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '900 58px Figtree', '900 54px Figtree', '900 46px Figtree', '900 52px Figtree', '900 50px Figtree', '900 70px Figtree', '900 76px JBM', '900 70px JBM', '900 110px Figtree', '800 52px Figtree', '800 50px Figtree', '800 30px Figtree', '900 38px Figtree', '900 36px Figtree', '900 40px Figtree', '900 22px Figtree', '900 64px Figtree', '900 84px Figtree', '600 28px Inter', '800 58px JBM', '800 22px Inter', '700 19px Inter', '700 21px Inter', '700 24px Inter', '500 18.5px Inter', '900 80px Fraunces', '700 38px Figtree', '800 30px JBM'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
