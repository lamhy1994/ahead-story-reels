// Five Thousand to One (episode 108, turn format, theme luck). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a football stadium on a sunny afternoon, the last seconds of the season's last match. You stand in the front row
// (amber, a ring at your feet); the big screen over the stand shows the clock at 93 minutes and 1-0. At 1.5 s a giant 5000-1 banner unrolls down
// the stand: the long shot is about to win the league. At the turn the screen becomes YOUR NEXT TRADE. The whistle: confetti, the stand jumps
// (Leicester City, 2016). To the right a claret-and-blue section unrolls its own 5000-1 banner (Aston Villa, the same season): it rolls back up,
// they sit down and turn grey (relegated). With coins: the whole stand holds up cards, every card a coin; one gold card, 100x, is the one you hear
// about; your amber card rises (proof?). Then a grey wave runs along the stand: more than half the cards turn grey (53% stopped trading, 13.4
// million). Golden light, then sunset on you in the front row with your card.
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
const hash = x => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const R = rng(20261229 + 108);
const OPEN = Object.assign({ words: 'climax', text: 'captions', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, SH = BAN ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                    // the giant 5000-1 banner unrolls down the stand
  ftt: wt(1, 'five-thousand-to-one'), team1: wt(1, 'team'), about1: wt(1, 'about'), league1: wt(1, 'league'),
  turn: S(2) - 0.05, moment2: wt(2, 'moment'), picking: wt(2, 'picking'), trade2: wt(2, 'trade'),
  why: S(3) - 0.05,
  b4: S(4) - 0.05, win4: wt(4, 'win'), leic: wt(4, 'Leicester'), y16: wt(4, 'twenty'),
  b5: S(5) - 0.05, villa: wt(5, 'Villa'), five5: wt(5, 'five'), season5: wt(5, 'season'), too5: wt(5, 'too'),
  b6: S(6) - 0.05, down6: wt(6, 'down'),
  b7: S(7) - 0.05, only7: wt(7, 'only'), came7: wt(7, 'came'),
  b8: S(8) - 0.05, coins8: wt(8, 'coins'), hundred8: wt(8, 'hundred'), times8: wt(8, 'times'),
  rehook: S(9) - 0.05, proof: wt(9, 'proof'), yours9: wt(9, 'yours'), next9: wt(9, 'next'),
  b10: S(10) - 0.05, isnt: wt(10, "isn't"), half: wt(10, 'half'), listed: wt(10, 'listed'), y21: wt(10, 'twenty'), stopped: wt(10, 'stopped'),
  b11: S(11) - 0.05, thirteen11: wt(11, 'Thirteen'), nobody: wt(11, 'Nobody'), posts: wt(11, 'posts'),
  b12: S(12) - 0.05, one12: wt(12, 'One'), won12: wt(12, 'won'), name12: wt(12, 'name'), thirteen12: wt(12, 'Thirteen'), died: wt(12, 'died'), cant: wt(12, "can't"),
  b13: S(13) - 0.05, maybe1: wt(13, 'Maybe', 0), early: wt(13, 'early'), maybe2: wt(13, 'Maybe', 1), made: wt(13, 'made'),
  end: E(13),
};
T.use = T.end + 0.3;
T.whistle = T.win4 - 0.22;                                                       // the final whistle on "They win"
T.cardsUp = T.coins8 - 0.1;                                                      // the stand holds up its cards (every card a coin)
T.gold = T.hundred8 - 0.15;                                                      // the one gold card: 100x
T.mine = T.yours9 - 0.25;                                                        // your amber card goes up
T.grey0 = T.half - 0.1; T.grey1 = T.stopped + 0.45;                              // the grey wave runs along the stand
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
// one afternoon: bright through the match and the numbers, golden on the hit, sunset on the last line
const SKY = [[0, 'DAY'], [T.b12 - 0.3, 'DAY'], [T.b12 + 1.6, 'GOLDEN'], [T.b13 - 0.2, 'GOLDEN'], [T.b13 + 2.6, 'SUNSET'], [DUR + 1, 'SUNSET']];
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
// the near touchline at z = 5, the pitch towards +z; the stand rises from z = -0.5 towards -z
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x5E9E48 })); floor.receiveShadow = true; scene.add(floor);
const world = new GB();
const ZT = 5.0, ZF = 62, XH = 48, LINEC = 0xF4F2EA;
for (let k = -10; k < 10; k++) world.box(4.8, 0.012, ZF - ZT + 8, k % 2 ? 0x69AC51 : 0x5A9C45, k * 4.8 + 2.4, 0.006, (ZT + ZF) / 2);   // mowing stripes
const ln = (w, d, x, z) => world.box(w, 0.03, d, LINEC, x, 0.03, z);
ln(2 * XH, 0.14, 0, ZT); ln(2 * XH, 0.14, 0, ZF); ln(0.14, ZF - ZT, 0, (ZT + ZF) / 2); ln(0.14, ZF - ZT, -XH, (ZT + ZF) / 2); ln(0.14, ZF - ZT, XH, (ZT + ZF) / 2);
{ const zc = (ZT + ZF) / 2; world.add(new THREE.RingGeometry(9.1, 9.25, 48).rotateX(-Math.PI / 2), LINEC, new THREE.Matrix4().makeTranslation(0, 0.031, zc)); world.cyl(0.22, 0.22, 0.012, 10, LINEC, 0, 0.032, zc); }
for (const s of [-1, 1]) { ln(0.14, 40, s * (XH - 16.5), (ZT + ZF) / 2); ln(16.5, 0.14, s * (XH - 8.25), (ZT + ZF) / 2 - 20); ln(16.5, 0.14, s * (XH - 8.25), (ZT + ZF) / 2 + 20); }
{ const bc = [0x2F5FB8, 0xF2F0EA, 0x2FA39A, 0xF2F0EA, 0xC8423A, 0xF2F0EA]; for (let i = -14; i < 14; i++) { const x = i * 4.4 + 2.2; if (Math.abs(x) < 12) continue; world.box(4.3, 0.9, 0.16, bc[(i + 28) % 6], x, 0.45, 3.2); } }
// the stand: 22 tiers rising away from the pitch; the big screen stands on tier 9 in the middle
const TIER0 = -1.0, NTIER = 22, TD = 1.0, TH = 0.55, TY0 = 1.3;
const tierY = k => TY0 + TH * k, tierZ = k => TIER0 - TD * k;
for (let k = 0; k < NTIER; k++) world.box(130, tierY(k), TD, k % 2 ? 0xB8B2A4 : 0xC4BEB0, 0, tierY(k) / 2, tierZ(k));
world.box(130, TY0 + 0.3, 0.3, 0xD6D0C2, 0, (TY0 + 0.3) / 2, TIER0 + 0.6);                                      // the front wall
for (const x of [-24, 24]) for (let k = 0; k < NTIER; k++) world.box(1.1, tierY(k) + 0.04, TD, 0x9E988A, x, (tierY(k) + 0.04) / 2, tierZ(k));   // two aisles
const ROOFY = 19.5;
world.box(132, 0.5, 13, 0xE9E6DE, 0, ROOFY, tierZ(NTIER - 1) + 4.5);
world.box(132, 0.9, 0.5, 0xD3CFC4, 0, ROOFY - 0.6, tierZ(NTIER - 1) + 10.8);
for (let x = -60; x <= 60; x += 20) world.box(0.6, ROOFY, 0.6, 0xBDB8AC, x, ROOFY / 2, tierZ(NTIER - 1) - 0.6);
// the dugouts: a bench under a clear roof, each side of the halfway line
for (const x of [-6.5, 6.5]) { world.box(5.2, 0.12, 1.4, 0x3A3F48, x, 0.06, 1.3); world.box(5.0, 0.5, 0.6, 0x2F5FB8, x, 0.55, 0.9); world.box(5.0, 0.7, 0.12, 0x2F5FB8, x, 1.0, 0.62); for (const s of [-1, 1]) world.box(0.1, 1.9, 1.4, 0xC9CED6, x + s * 2.55, 0.95, 1.3); world.box(5.3, 0.08, 1.6, 0xBFD8E6, x, 1.92, 1.35); }
scene.add(world.mesh());
// floodlight towers behind the stand, at both ends
const FLOOD = [];
{ const tw = new GB(); for (const x of [-56, 56]) { tw.box(1.0, 32, 1.0, 0xA8ADB6, x, 16, -27); tw.box(7, 3.4, 0.8, 0x6E747E, x, 33, -26.6); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) tw.box(1.3, 1.2, 0.2, 0xFFF6D8, x - 2.4 + i * 1.6, 32.2 + j * 1.6, -26.1); FLOOD.push(glowSprite(26, 0xFFF0C8)); FLOOD[FLOOD.length - 1].position.set(x, 33, -25); } scene.add(tw.mesh()); }
// the far side: a low stand along z = ZF + 6
{ const b = new GB(); for (let k = 0; k < 10; k++) b.box(130, 1 + 0.55 * k, 1, k % 2 ? 0xB8B2A4 : 0xC4BEB0, 0, (1 + 0.55 * k) / 2, ZF + 6 + k); scene.add(b.mesh()); }

// the big screen (a canvas) on tier 9
const SCRT = 9, SCRW = 10, SCRH = 6.25, SCRY = tierY(SCRT) + 0.4 + SCRH / 2, SCRZ = tierZ(SCRT) + 0.2;
{ const fr = new GB(); fr.box(SCRW + 0.7, SCRH + 0.7, 0.6, 0x23262E, 0, SCRY, SCRZ - 0.35); fr.box(0.7, SCRY - SCRH / 2, 0.7, 0x4A4E58, -SCRW / 3, (SCRY - SCRH / 2) / 2, SCRZ - 0.5); fr.box(0.7, SCRY - SCRH / 2, 0.7, 0x4A4E58, SCRW / 3, (SCRY - SCRH / 2) / 2, SCRZ - 0.5); scene.add(fr.mesh()); }
const SCR = canvasTex(1024, 640);
const scrM = new THREE.MeshBasicMaterial({ map: SCR.tx, toneMapped: false, fog: false });
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCRW, SCRH), scrM); screen.position.set(0, SCRY, SCRZ + 0.02); scene.add(screen);

// ───────────────────────── the two banners laid down the stand over the fans' heads (a tifo): the long shot's (left) and Aston Villa's (right)
const SLOPE = Math.atan2(TH, TD);                                                  // the stand's slope
function banner(x0, x1, k0, k1, draw) {
  const yTop = tierY(k1) + 2.0, zTop = tierZ(k1), L = Math.hypot((k1 - k0) * TH, (k1 - k0) * TD), Wd = x1 - x0;
  const ct = canvasTex(1024, Math.round(1024 * L / Wd)); draw(ct.g, 1024, ct.cv.height); ct.tx.needsUpdate = true;
  const geo = new THREE.PlaneGeometry(Wd, L); geo.translate(0, -L / 2, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: ct.tx, side: THREE.DoubleSide })); m.position.set((x0 + x1) / 2, yTop, zTop); m.rotation.x = -(Math.PI / 2 - SLOPE); m.scale.y = 0.001; m.visible = false; m.receiveShadow = true; scene.add(m);
  return { m, x0, x1, k0, k1, L, Wd, top: [(x0 + x1) / 2, yTop, zTop], mid: [(x0 + x1) / 2, (tierY(k0) + tierY(k1)) / 2 + 2.0, (tierZ(k0) + tierZ(k1)) / 2] };
}
const TIFO = banner(-19.2, -7.2, 3, 15, (g, w, h) => {
  g.fillStyle = '#2F5FB8'; g.fillRect(0, 0, w, h); g.fillStyle = '#FFFFFF'; for (let i = 0; i < 9; i++) g.fillRect(0, i * h / 9, w, 7);
  g.lineWidth = 26; g.strokeStyle = '#F2C230'; g.strokeRect(13, 13, w - 26, h - 26);
  g.save(); g.translate(w / 2, h * 0.45); g.font = '900 300px Figtree'; const k1 = Math.min(1, 860 / g.measureText('5000-1').width); g.scale(k1, k1); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 28; g.strokeStyle = '#13235A'; g.strokeText('5000-1', 0, 0); g.fillStyle = '#FFFFFF'; g.fillText('5000-1', 0, 0); g.restore();
  ctext(g, 'THE LONG SHOT', w / 2, h * 0.78, '900 96px Figtree', '#F2C230');
});
const VILLA = banner(30.6, 40.6, 4, 12, (g, w, h) => {
  g.fillStyle = '#7A1F3D'; g.fillRect(0, 0, w, h); g.fillStyle = '#8CC8EC'; g.fillRect(0, 0, w, 36); g.fillRect(0, h - 36, w, 36);
  g.save(); g.translate(w / 2, h * 0.5); g.font = '900 300px Figtree'; const k2 = Math.min(1, 860 / g.measureText('5000-1').width); g.scale(k2, k2); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 26; g.strokeStyle = '#3A0E1E'; g.strokeText('5000-1', 0, 0); g.fillStyle = '#FFFFFF'; g.fillText('5000-1', 0, 0); g.restore();
});
const tifoGlow = glowSprite(30, 0xFFE7A0); tifoGlow.position.set(TIFO.mid[0], TIFO.mid[1], TIFO.mid[2] + 1.5);

// ───────────────────────── you, in the front row
const YX = -3.6, YT = 1, YY = tierY(YT), YZ = tierZ(YT) + 0.1;
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const youG = new THREE.Group(); scene.add(youG);
{ const p = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5, s: 1.0 }); p.material = YOU_MAT; youG.add(p); }
const youArms = armsUp(0xF7A600, SKIN[3], [0x2F5FB8, 0xFFFDF5]); youArms.material = YOU_MAT; youG.add(youArms);
youG.position.set(YX, YY, YZ); youG.rotation.y = -Math.PI / 2;
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.78, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); youRing.position.set(YX, YY + 0.03, YZ); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 12, 1.3); youLight.position.set(YX, YY + 3, YZ + 2); scene.add(youLight);
// your card: amber with a question mark, held up from "yours"
const MYC = canvasTex(256, 192); { const g = MYC.g; g.fillStyle = '#F7A600'; g.fillRect(0, 0, 256, 192); g.lineWidth = 10; g.strokeStyle = '#FFFFFF'; g.strokeRect(5, 5, 246, 182); ctext(g, '?', 128, 100, '900 150px Figtree', '#1C1300'); MYC.tx.needsUpdate = true; }
const myCard = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.74, 0.04), [0, 0, 0, 0, 0, 0].map((_, i) => i === 4 ? new THREE.MeshBasicMaterial({ map: MYC.tx, toneMapped: false }) : new THREE.MeshBasicMaterial({ color: 0xF7A600, toneMapped: false })));
myCard.position.set(YX, YY + 2.45, YZ + 0.1); myCard.visible = false; scene.add(myCard);
const myGlow = glowSprite(4, 0xFFC860); myGlow.position.set(YX, YY + 2.45, YZ + 0.4);

// ───────────────────────── the crowd: one figure a seat, every tier; home fans in blue and white, the claret-and-blue section on the right
const CG = crowdGeos();
const SEATS = [];
const inTifo = (x, k) => x > TIFO.x0 - 0.3 && x < TIFO.x1 + 0.3 && k >= TIFO.k0 && k <= TIFO.k1 + 1;
const VX0 = 25.0, VX1 = 46.5;                                                      // the claret-and-blue section (between the right aisle and x 46.5)
{ const cr = rng(10801); for (let k = 0; k < NTIER; k++) for (let x = -62; x <= 62; x += 0.92) {
    if (Math.abs(Math.abs(x) - 24) < 0.8) continue;
    if (k >= SCRT - 1 && Math.abs(x) < SCRW / 2 + 0.8) continue;
    if (k <= 2 && Math.abs(x - YX) < 0.95) continue;
    if (cr() < 0.07) continue;
    const vs = x > VX0 && x < VX1, home = [0x2F5FB8, 0x2F5FB8, 0xF6F3EA, 0x2F5FB8, 0x23315E, 0xF6F3EA, 0x2F5FB8, 0x3B6FC8, 0xF2D24A, 0x2F5FB8, 0xC8302C];
    SEATS.push({ x: x + (cr() - 0.5) * 0.18, k, y: tierY(k), z: tierZ(k) + 0.1, ph: cr() * 6.28, vs, tifo: inTifo(x, k), top: vs ? (cr() < 0.62 ? 0x7A1F3D : 0x8CC8EC) : home[Math.floor(cr() * home.length)], skin: SKIN[Math.floor(cr() * SKIN.length)], hair: [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6][Math.floor(cr() * 5)], s: 0.86 + cr() * 0.12 }); } }
const NC = SEATS.length;
const crowdB = new THREE.InstancedMesh(CG.body, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
const crowdH = new THREE.InstancedMesh(CG.head, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
const crowdR = new THREE.InstancedMesh(CG.hair, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
const _c = new THREE.Color(), GREY = new THREE.Color(0x6A6E74);
SEATS.forEach((p, i) => { crowdB.setColorAt(i, _c.set(p.top)); crowdH.setColorAt(i, _c.set(p.skin)); crowdR.setColorAt(i, _c.set(p.hair)); });
for (const m of [crowdB, crowdH, crowdR]) { m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false; scene.add(m); }
const VSI = SEATS.map((p, i) => p.vs ? i : -1).filter(i => i >= 0);
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _p4 = new THREE.Vector3(), _s4 = new THREE.Vector3();
const cheerAt = t => Math.max(win(t, T.whistle, T.b5 + 0.2, 0.15, 0.8), 0.35 * win(t, T.gold, T.rehook + 0.2, 0.2, 0.5));
const tenseAt = t => win(t, -1, T.whistle, 0.01, 0.05);                            // the last seconds: on their feet, bouncing on their toes
const vsDown = t => seg(t, T.down6 - 0.05, T.down6 + 0.6);                         // the claret-and-blue section sits down and greys
let vsLast = -1;
function updateCrowd(t) {
  const cheer = cheerAt(t), tense = tenseAt(t), dn = vsDown(t), vup = win(t, T.villa, T.down6, 0.2, 0.3);
  for (let i = 0; i < NC; i++) {
    const p = SEATS[i]; let up;
    if (p.vs) up = Math.max(0, Math.sin(t * 6 + p.ph)) * 0.12 * vup + 0.04 * Math.sin(t * 1.3 + p.ph) * (1 - dn) - 0.32 * dn;
    else up = Math.max(0, Math.sin(t * 7 + p.ph)) * (0.05 + 0.1 * tense + 0.3 * cheer) + 0.02 * Math.sin(t * 1.7 + p.ph);
    _p4.set(p.x, p.y + up, p.z); _s4.set(p.s, p.s * (1 + Math.max(0, up) * 0.4), p.s); _m4.compose(_p4, _q4, _s4); crowdB.setMatrixAt(i, _m4);
    _p4.set(p.x, p.y + up + 1.43 * p.s * (1 + Math.max(0, up) * 0.4), p.z); _s4.set(p.s, p.s, p.s); _m4.compose(_p4, _q4, _s4); crowdH.setMatrixAt(i, _m4); crowdR.setMatrixAt(i, _m4);
  }
  crowdB.instanceMatrix.needsUpdate = true; crowdH.instanceMatrix.needsUpdate = true; crowdR.instanceMatrix.needsUpdate = true;
  const q = Math.round(dn * 40) / 40; if (q !== vsLast) { vsLast = q; for (const i of VSI) crowdB.setColorAt(i, _c.set(SEATS[i].top).lerp(GREY, 0.75 * q)); crowdB.instanceColor.needsUpdate = true; }
}

// ───────────────────────── the cards: every fan outside the banners and the claret-and-blue section holds up a card, every card a coin.
// More than half of them turn grey in a wave along the stand (CoinGecko: 53.2% of coins listed since Jul 2021 stopped trading).
const CARD = SEATS.map((p, i) => i).filter(i => !SEATS[i].vs && !SEATS[i].tifo);
const NCARD = CARD.length, GOLDX = 9.2, GOLDK = 5;
let goldI = -1, best = 1e9; CARD.forEach((si, j) => { const p = SEATS[si], d = Math.abs(p.x - GOLDX) + Math.abs(p.k - GOLDK) * 1.5; if (d < best) { best = d; goldI = j; } });
const order = CARD.map((si, j) => j).filter(j => j !== goldI).sort((a, b) => hash(a * 3.7 + 1) - hash(b * 3.7 + 1));
const DEAD = new Uint8Array(NCARD); { const nd = Math.round(0.532 * NCARD); for (let q = 0; q < nd; q++) DEAD[order[q]] = 1; }
const UPT = CARD.map((si, j) => T.cardsUp + Math.min(1, Math.abs(SEATS[si].x - GOLDX) / 55) * 1.0 + SEATS[si].k * 0.012 + hash(j * 1.3) * 0.1);
const FLIPT = CARD.map((si, j) => T.grey0 + ((SEATS[si].x + 62) / 124) * (T.grey1 - T.grey0 - 0.3) + hash(j * 5.1) * 0.25);
const cards = new THREE.InstancedMesh(new THREE.BoxGeometry(0.66, 0.48, 0.03), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), NCARD); cards.frustumCulled = false; scene.add(cards);
const GREEN_A = new THREE.Color(0x2FD27F), GREEN_B = new THREE.Color(0x56E39A), DEADC = new THREE.Color(0x4A4E56);
for (let j = 0; j < NCARD; j++) { cards.setMatrixAt(j, _m4.makeScale(0, 0, 0)); cards.setColorAt(j, _c.copy(GREEN_A)); }
const cardState = new Int8Array(NCARD).fill(-1);
function updateCards(t) {
  const on = t > T.cardsUp - 0.05; cards.visible = on; if (!on) return;
  let colorDirty = false;
  for (let j = 0; j < NCARD; j++) {
    const p = SEATS[CARD[j]], u = eo(seg(t, UPT[j], UPT[j] + 0.35));
    if (u <= 0.001 || j === goldI) { cards.setMatrixAt(j, _m4.makeScale(0, 0, 0)); continue; }
    const fu = DEAD[j] ? seg(t, FLIPT[j], FLIPT[j] + 0.24) : 0, sx = DEAD[j] && fu > 0 && fu < 1 ? Math.abs(Math.cos(Math.PI * fu)) : 1;
    const wig = 0.04 * Math.sin(t * 3 + p.ph);
    _p4.set(p.x, p.y + 2.2 * p.s - 0.6 * (1 - u) + wig, p.z + 0.1); _s4.set(sx, u, 1); _q4.set(0, 0, Math.sin(0.06 * Math.sin(t * 2 + p.ph)), 1).normalize();
    cards.setMatrixAt(j, _m4.compose(_p4, _q4, _s4));
    const st = DEAD[j] && fu >= 0.5 ? 1 : 0; if (cardState[j] !== st) { cardState[j] = st; cards.setColorAt(j, st ? DEADC : _c.copy(GREEN_A).lerp(GREEN_B, hash(j * 9.7))); colorDirty = true; }
  }
  _q4.set(0, 0, 0, 1);
  cards.instanceMatrix.needsUpdate = true; if (colorDirty) cards.instanceColor.needsUpdate = true;
}
// the gold card: the one coin that went up a hundred times, the one you hear about
const GOLDP = (() => { const p = SEATS[CARD[goldI]]; return [p.x, p.y + 2.35 * p.s, p.z + 0.14]; })();
const GC = canvasTex(320, 230); { const g = GC.g; g.fillStyle = '#FFC233'; g.fillRect(0, 0, 320, 230); g.lineWidth = 12; g.strokeStyle = '#FFF4C8'; g.strokeRect(6, 6, 308, 218); ctext(g, '100x', 160, 120, '900 120px Figtree', '#3A2600'); GC.tx.needsUpdate = true; }
const goldCard = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.22, 0.05), [0, 0, 0, 0, 0, 0].map((_, i) => i === 4 ? new THREE.MeshBasicMaterial({ map: GC.tx, toneMapped: false }) : new THREE.MeshBasicMaterial({ color: 0xFFC233, toneMapped: false })));
goldCard.position.set(GOLDP[0], GOLDP[1] + 0.4, GOLDP[2]); goldCard.visible = false; scene.add(goldCard);
const goldGlow = glowSprite(8, 0xFFD060); goldGlow.position.set(GOLDP[0], GOLDP[1] + 0.4, GOLDP[2] + 0.5);

// ───────────────────────── confetti at the whistle
const NCF = 900, CF = [];
{ const cr = rng(10802); for (let i = 0; i < NCF; i++) CF.push({ x: -44 + cr() * 80, z: -16 + cr() * 26, y0: 20 + cr() * 9, v: 1.6 + cr() * 1.6, ph: cr() * 6.28, d: cr() * 0.5, c: [0x2F5FB8, 0xFFFFFF, 0xF2C230, 0x5A8FE8][Math.floor(cr() * 4)] }); }
const cfG = new THREE.BufferGeometry(); cfG.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(NCF * 3), 3)); cfG.setAttribute('color', new THREE.Float32BufferAttribute(CF.flatMap(p => { _c.set(p.c); return [_c.r, _c.g, _c.b]; }), 3));
const confetti = new THREE.Points(cfG, new THREE.PointsMaterial({ size: 9, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false })); confetti.frustumCulled = false; scene.add(confetti);
function updateConfetti(t) {
  const u = t - T.whistle; confetti.visible = u > 0 && u < 9; if (!confetti.visible) return;
  const pa = cfG.attributes.position;
  for (let i = 0; i < NCF; i++) { const p = CF[i], uu = Math.max(0, u - p.d), y = Math.max(-1, p.y0 - p.v * uu); pa.setXYZ(i, p.x + 0.9 * Math.sin(uu * 2.1 + p.ph), y, p.z + 0.6 * Math.cos(uu * 1.7 + p.ph)); }
  pa.needsUpdate = true; confetti.material.opacity = 1 - seg(u, 6.5, 9);
}

// ───────────────────────── the players and the ball: the last seconds; at the whistle the blue team jumps, the white team sinks
const BALL = new THREE.Mesh(footballGeo(0.24), new THREE.MeshLambertMaterial({ vertexColors: true })); BALL.castShadow = true; scene.add(BALL);
const ballAt0 = t => [-4 + 13 * Math.sin(0.23 * t + 0.6) + 4 * Math.sin(0.61 * t + 2), 16 + 6 * Math.sin(0.29 * t + 1.1) + 2.2 * Math.sin(0.83 * t)];
const ballAt = t => { if (t < T.whistle) return ballAt0(t); const a = ballAt0(T.whistle), v = [ballAt0(T.whistle)[0] - ballAt0(T.whistle - 0.05)[0], ballAt0(T.whistle)[1] - ballAt0(T.whistle - 0.05)[1]], u = 1 - Math.exp(-(t - T.whistle) / 0.8); return [a[0] + v[0] * 16 * u, a[1] + v[1] * 16 * u]; };
const PLAYERS = [];
{ const pr = rng(10803);
  for (let k = 0; k < 12; k++) {
    const home = k < 6, g = runner({ nobib: true, shirt: home ? 0x2F5FB8 : 0xF4F1EA, shorts: home ? 0xF4F1EA : 0x23315E, skin: SKIN[Math.floor(pr() * SKIN.length)], hair: [0x2A1E16, 0x1C1C22, 0x4A3222, 0x6B4A2E][Math.floor(pr() * 4)], sleeve: home ? 0x2F5FB8 : 0xF4F1EA });
    g.userData.home = home; g.userData.off = [(pr() - 0.5) * 22, (pr() - 0.5) * 12]; g.userData.ph = pr() * 6.28; g.userData.sp = 0.35 + pr() * 0.4; g.userData.hug = [-9 + (k % 6) * 1.1 + (pr() - 0.5) * 0.6, 9.5 + (pr() - 0.5) * 1.6]; scene.add(g); PLAYERS.push(g);
  } }
function playerAt(g, t) {
  const o = g.userData.off, ph = g.userData.ph, sp = g.userData.sp, tw = Math.min(t, T.whistle), b = ballAt0(tw - 0.4);
  const p0 = [b[0] + o[0] * 0.8 + 2.5 * Math.sin(tw * sp + ph), Math.max(ZT + 1.5, b[1] + o[1] * 0.8 + 2 * Math.cos(tw * sp * 1.3 + ph))];
  if (t <= T.whistle || !g.userData.home) return p0;
  const u = eio(seg(t, T.whistle + 0.2, T.whistle + 3.2)), h = g.userData.hug; return [lerp(p0[0], h[0], u), lerp(p0[1], h[1], u)];
}

// ───────────────────────── the big screen's pictures
const CANDLES = []; { let v = 0.45; const cr = rng(10804); for (let i = 0; i < 18; i++) { const d = (cr() - 0.47) * 0.22; CANDLES.push([v, v + d]); v = Math.max(0.12, Math.min(0.85, v + d)); } }
const ROCKET = u => 0.08 + 0.84 * Math.pow(u, 3.2) + 0.03 * Math.sin(u * 30);       // the 100x coin's chart: flat, then straight up (an illustration)
function drawScreen(t) {
  const g = SCR.g, w = 1024, h = 640;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h);
  const mTrade = t >= T.picking - 0.15 && t < T.why + 0.3, mFull = t >= T.whistle && t < T.coins8 - 0.2, mFeed = t >= T.coins8 - 0.2 && t < T.isnt - 0.1, mDead = t >= T.isnt - 0.1 && t < T.one12 - 0.2, mHit = t >= T.one12 - 0.2;
  if (!mTrade && !mFull && !mFeed && !mDead && !mHit) {                         // the last seconds: 93 minutes, 1-0
    const secs = 93 * 60 + 11 + Math.floor(Math.max(0, t) * (t < T.why ? 1 : 1)), mm = Math.floor(secs / 60), ss = secs % 60;
    ctext(g, 'LAST SECONDS', w / 2, 66, '800 44px Inter', '#FFD27A');
    rr(g, 60, 120, 380, 250, 30); g.fillStyle = '#2F5FB8'; g.fill(); ctext(g, 'HOME', 250, 172, '800 44px Inter', '#FFFFFF'); ctext(g, '1', 250, 290, '900 150px Figtree', '#FFFFFF');
    rr(g, 584, 120, 380, 250, 30); g.fillStyle = '#E9E6DE'; g.fill(); ctext(g, 'AWAY', 774, 172, '800 44px Inter', '#23315E'); ctext(g, '0', 774, 290, '900 150px Figtree', '#23315E');
    ctext(g, '–', w / 2, 270, '900 120px Figtree', '#FFFFFF');
    const blink = (Math.floor(t * 2) % 2) ? 1 : 0.65; g.globalAlpha = blink; ctext(g, `${mm}:${String(ss).padStart(2, '0')}`, w / 2, 470, '900 120px JBM', '#FF6B5B'); g.globalAlpha = 1;
    ctext(g, 'IF IT ENDS NOW: CHAMPIONS', w / 2, 580, '800 38px Inter', '#7DF0B4');
  }
  if (mTrade) {                                                                   // the turn: your next trade
    ctext(g, 'YOUR NEXT TRADE', w / 2, 66, '800 46px Inter', '#FFD27A');
    const n = Math.min(CANDLES.length, 8 + Math.floor((t - T.picking + 0.15) / 0.12)), cw = (w - 120) / 18;
    for (let i = 0; i < n; i++) { const [o, c] = CANDLES[i], up = c >= o, x = 60 + i * cw, y0 = 610 - o * 470, y1 = 610 - c * 470; g.fillStyle = up ? '#2FD27F' : '#FF5A4E'; g.fillRect(x + cw * 0.18, Math.min(y0, y1), cw * 0.64, Math.max(6, Math.abs(y1 - y0))); g.fillRect(x + cw * 0.46, Math.min(y0, y1) - 14, cw * 0.08, Math.abs(y1 - y0) + 28); }
    const q = back(c01((t - T.trade2) / 0.3)); if (q > 0) { g.save(); g.translate(w / 2 + 230, 300); g.scale(q, q); g.beginPath(); g.arc(0, 0, 120, 0, 7); g.fillStyle = '#F7A600'; g.fill(); ctext(g, '?', 0, 8, '900 170px Figtree', '#1C1300'); g.restore(); }
  }
  if (mFull) {                                                                    // full time, then the two long shots of that season
    const tab = t >= T.villa - 0.2;
    if (!tab) {
      ctext(g, 'FULL TIME', w / 2, 80, '800 54px Inter', '#FFD27A');
      const q = back(c01((t - T.whistle - 0.1) / 0.35)); g.save(); g.translate(w / 2, 280); g.scale(q, q); ctext(g, 'CHAMPIONS', 0, 0, '900 150px Figtree', '#FFC233'); g.restore();
      ctext(g, '5000-1 BEFORE THE SEASON', w / 2, 450, '800 44px Inter', '#FFFFFF');
      for (let i = 0; i < 40; i++) { const x = (hash(i * 3.1) * w + t * 60 * (0.5 + hash(i))) % w, y = (hash(i * 7.7) * h + t * 140 * (0.6 + hash(i * 2))) % h; g.fillStyle = ['#FFC233', '#FFFFFF', '#5A8FE8'][i % 3]; g.fillRect(x, y, 14, 9); }
      ctext(g, 'LEICESTER CITY · 2016', w / 2, 560, '800 40px Inter', '#9FC0FF');
    } else {
      ctext(g, '5000-1 BEFORE THE SEASON', w / 2, 66, '800 44px Inter', '#FFD27A');
      const fade2 = 1 - 0.75 * seg(t, T.only7 - 0.1, T.only7 + 0.4), big = 1 + 0.06 * seg(t, T.only7 - 0.1, T.only7 + 0.4);
      g.save(); g.translate(w / 2, 220); g.scale(big, big); rr(g, -440, -80, 880, 160, 26); g.fillStyle = '#2F5FB8'; g.fill(); ctext(g, 'LEICESTER CITY', -405, 0, '900 52px Figtree', '#FFFFFF', 'left'); ctext(g, 'CHAMPIONS', 410, 0, '900 46px Figtree', '#FFC233', 'right'); g.restore();
      const a2 = c01((t - T.villa + 0.2) / 0.3) * fade2; g.globalAlpha = a2; rr(g, w / 2 - 440, 360, 880, 160, 26); g.fillStyle = '#7A1F3D'; g.fill(); ctext(g, 'ASTON VILLA', w / 2 - 405, 440, '900 52px Figtree', '#FFFFFF', 'left');
      if (t >= T.down6 - 0.05) { const q = back(c01((t - T.down6 + 0.05) / 0.3)); g.save(); g.translate(w / 2 + 290, 440); g.rotate(-0.08); g.scale(q, q); ctext(g, 'RELEGATED', 0, 0, '900 46px Figtree', '#FF6B5B'); g.restore(); }
      g.globalAlpha = 1;
    }
  }
  if (mFeed) {                                                                    // the coin everyone posts: up a hundred times
    ctext(g, 'EVERYONE’S POSTING THIS COIN', w / 2, 60, '800 40px Inter', '#FFD27A');
    rr(g, 70, 100, 884, 420, 26); g.fillStyle = '#141A34'; g.fill();
    const u = c01((t - T.coins8) / (T.times8 + 0.3 - T.coins8)); g.strokeStyle = '#2FD27F'; g.lineWidth = 10; g.lineJoin = 'round'; g.beginPath();
    for (let i = 0; i <= 80; i++) { const uu = i / 80 * Math.max(0.05, u), x = 110 + uu * 800, y = 490 - ROCKET(uu) * 360; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    const q = back(c01((t - T.hundred8 + 0.1) / 0.35)); if (q > 0) { g.save(); g.translate(720, 230); g.scale(q, q); rr(g, -160, -70, 320, 140, 24); g.fillStyle = '#FFC233'; g.fill(); ctext(g, '100x', 0, 6, '900 100px Figtree', '#3A2600'); g.restore(); }
    const likes = Math.floor(1200 + 48000 * eo(c01((t - T.coins8) / 3.2))); ctext(g, `♥ ${likes.toLocaleString('en-US')}`, 120, 580, '800 44px JBM', '#FF8A9A', 'left'); ctext(g, 'an example', w - 80, 580, '600 30px Inter', 'rgba(255,255,255,0.5)', 'right');
    if (t >= T.proof - 0.1) { const s2 = back(c01((t - T.proof + 0.1) / 0.3)); g.save(); g.translate(w / 2, 330); g.rotate(-0.12); g.scale(2.2 - 1.2 * s2, 2.2 - 1.2 * s2); g.globalAlpha = c01(s2 * 1.4); rr(g, -220, -64, 440, 128, 18); g.lineWidth = 10; g.strokeStyle = '#F7A600'; g.stroke(); ctext(g, 'PROOF?', 0, 6, '900 92px Figtree', '#F7A600'); g.restore(); }
  }
  if (mDead) {                                                                    // the coins listed since July 2021: more than half stopped trading
    ctext(g, 'COINS LISTED SINCE JUL 2021', w / 2, 62, '800 42px Inter', '#FFD27A');
    const fillG = eio(c01((t - T.half) / 1.6)) * 0.532;
    rr(g, 70, 130, 884, 120, 22); g.fillStyle = '#2FD27F'; g.fill(); g.save(); rr(g, 70, 130, 884, 120, 22); g.clip(); g.fillStyle = '#4A4E56'; g.fillRect(70, 130, 884 * fillG, 120); g.restore();
    ctext(g, `${Math.round(fillG * 1000) / 10}%`, 70 + Math.max(110, 884 * fillG / 2), 192, '900 70px JBM', '#FFFFFF');
    ctext(g, 'STOPPED TRADING', w / 2, 310, '800 46px Inter', '#C9CED6');
    const cnt = t < T.thirteen11 - 0.1 ? 0 : 13.4 * eo(c01((t - T.thirteen11 + 0.1) / 0.8)); if (cnt > 0) ctext(g, `${cnt.toFixed(1)} MILLION`, w / 2, 430, '900 110px JBM', '#FFFFFF');
    ctext(g, 'of 25.2 million · CoinGecko · as of Dec 2025', w / 2, 560, '600 32px Inter', 'rgba(255,255,255,0.6)');
  }
  if (mHit) {                                                                     // the hit: the one you can name, and the ones you can't
    const d = 1 - 0.85 * seg(t, T.b13, T.b13 + 1.0);
    g.globalAlpha = d;
    rr(g, 60, 90, 904, 210, 26); g.fillStyle = '#2F5FB8'; g.fill(); ctext(g, '5000-1 · WON', w / 2, 160, '900 70px Figtree', '#FFC233'); ctext(g, 'you know its name', w / 2, 246, '700 40px Figtree', '#FFFFFF');
    const a2 = c01((t - T.thirteen12 + 0.1) / 0.3) * d; g.globalAlpha = a2;
    rr(g, 60, 340, 904, 210, 26); g.fillStyle = '#3A3E46'; g.fill(); ctext(g, '13.4 MILLION · DIED', w / 2, 410, '900 70px Figtree', '#FFFFFF'); ctext(g, 'can’t name one', w / 2, 496, '700 40px Figtree', '#C9CED6');
    g.globalAlpha = 1;
  }
  SCR.tx.needsUpdate = true;
}

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame)
const youTg = (dy = 1.2) => [YX, YY + dy, YZ];
const SC = (dx = 0, d = 30.5, az = 0, dn = -2.15) => ({ tg: [dx, SCRY, SCRZ], d, az, el: 2, dn });       // the whole big screen, high in the frame
const CAM = [
  { t: 0, tg: [-3.0, 4.4, 3.5], d: 52, az: 5, el: 10, dn: 2.5 },                                         // frame 0: the stand, the clock, the players, you
  { t: 1.3, tg: [-4.2, 4.8, 2.0], d: 46, az: 3, el: 10, dn: 2.5, mv: 1 },
  { t: T.beat2 + 1.3, tg: [TIFO.mid[0] + 1.2, TIFO.mid[1] - 0.8, TIFO.mid[2] + 2], d: 47, az: -5, el: 7, dn: 1, mv: 4 },   // beat 2: the 5000-1 banner unrolls
  { t: T.about1 - 0.1, tg: [TIFO.mid[0] + 2.0, TIFO.mid[1] - 1.0, TIFO.mid[2] + 2], d: 45, az: -6, el: 7, dn: 1 },
  { t: T.about1 + 0.55, tg: youTg(1.6), d: 21, az: -8, el: 15, dn: 6.5, mv: 4 },                    // "about to win the league": you, on your toes
  { t: T.turn - 0.1, tg: youTg(1.6), d: 20, az: -11, el: 15, dn: 6.5 },
  { t: T.picking + 0.4, tg: [-1.2, 8.3, -3.5], d: 33, az: -6, el: 5, dn: 0, mv: 4 },                   // the turn: the screen becomes your next trade; you below it
  { t: T.why - 0.1, tg: [-1.3, 8.3, -3.5], d: 32, az: -7, el: 5, dn: 0 },
  { t: T.why + 0.6, tg: [-6.0, 4.6, 4], d: 64, az: 8, el: 11, dn: 3, mv: 4 },                          // "here's why": back to the match
  { t: T.whistle + 0.1, tg: [-6.2, 4.8, 3.5], d: 62, az: 7, el: 11, dn: 3 },
  { t: T.whistle + 1.4, tg: [-4.6, 5.5, 0], d: 50, az: 3, el: 11, dn: 2, mv: 4 },                        // the whistle: confetti, the stand jumps
  { t: T.villa - 0.35, tg: [-2.4, 5.8, -1], d: 40, az: 3, el: 11, dn: 2 },
  { t: T.villa + 0.35, tg: [VILLA.mid[0] - 0.5, VILLA.mid[1] - 1.5, VILLA.mid[2] + 2], d: 40, az: 8, el: 7, dn: 1, mv: 4 },   // Aston Villa: 5000-1 too
  { t: T.down6 + 0.6, tg: [VILLA.mid[0] - 1.0, VILLA.mid[1] - 2.2, VILLA.mid[2] + 2], d: 38, az: 9, el: 7, dn: 1 },
  { t: T.only7 + 0.7, tg: [-6.4, 7.4, -6], d: 66, az: 2, el: 10, dn: 1.5, mv: 4 },                          // "you only hear the one that came in": both banners, one dark
  { t: T.came7 + 0.5, tg: [-6.8, 7.4, -6], d: 63, az: 1, el: 10, dn: 1.5 },
  { t: T.coins8 + 0.5, ...SC(0, 30.5, -2), mv: 4 },                                                     // the coin everyone posts; the cards go up round the screen
  { t: T.hundred8 - 0.25, ...SC(0.5, 30, -1) },
  { t: T.hundred8 + 0.55, tg: [GOLDP[0] - 1, GOLDP[1] - 0.6, GOLDP[2]], d: 20, az: -4, el: 6, dn: 1, mv: 4 },   // the gold card: 100x
  { t: T.rehook - 0.45, tg: [GOLDP[0] - 1.4, GOLDP[1] - 0.6, GOLDP[2]], d: 19, az: -6, el: 6, dn: 1 },
  { t: T.rehook + 0.55, tg: [(GOLDP[0] + YX) / 2, 4.6, -3.4], d: 23, az: -10, el: 8, dn: 2, mv: 4 },        // a pull back between the two cards (no fly-through)
  { t: T.proof + 0.55, tg: youTg(1.9), d: 11, az: -16, el: 8, dn: 3, mv: 4 },                           // rehook: your card goes up
  { t: T.isnt + 0.1, tg: youTg(1.9), d: 9.8, az: -19, el: 8, dn: 3 },
  { t: T.half + 0.1, tg: [2, 7.5, -8], d: 70, az: 2, el: 8, dn: 0.5, mv: 4 },                          // the grey wave runs along the whole stand
  { t: T.stopped + 0.5, tg: [4, 7.5, -8], d: 66, az: 4, el: 8, dn: 0.5 },
  { t: T.thirteen11 + 0.35, ...SC(0, 29, 2), mv: 4 },                                                     // 13.4 million
  { t: T.nobody - 0.1, ...SC(0.2, 28.6, 2.5) },
  { t: T.nobody + 0.6, tg: [16, 7.0, -8], d: 32, az: 9, el: 6, dn: 0.5, mv: 4 },                         // "nobody posts those": along the grey cards
  { t: T.b12 - 0.05, tg: [19, 7.0, -8], d: 31, az: 11, el: 6, dn: 0.5 },
  { t: T.one12 + 0.55, tg: [TIFO.mid[0] + 1.0, TIFO.mid[1] - 0.8, TIFO.mid[2] + 2], d: 47, az: -5, el: 7, dn: 1, mv: 4 },   // the long shot that won
  { t: T.thirteen12 - 0.1, tg: [TIFO.mid[0] + 1.8, TIFO.mid[1] - 0.8, TIFO.mid[2] + 2], d: 45, az: -6, el: 7, dn: 1 },
  { t: T.thirteen12 + 0.5, tg: [10, 7.0, -8], d: 50, az: 6, el: 8, dn: 0.5, mv: 4 },                    // and the thirteen million you can't name
  { t: T.b13 - 0.05, tg: [8, 7.0, -8], d: 52, az: 4, el: 8, dn: 0.5 },
  { t: T.b13 + 0.9, tg: youTg(1.7), d: 12.5, az: 20, el: 8, dn: 7.5, mv: 4 },                           // sunset: you in the front row, your card up
  { t: T.made, tg: youTg(1.7), d: 11.5, az: 23, el: 8, dn: 7.5 },
  { t: DUR + 0.4, tg: youTg(1.8), d: 16, az: 26, el: 10, dn: 8.5, mv: 1 },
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
  camera.lookAt(tg[0], tg[1] + up * d, tg[2]);
  if (QP.get('dbg')) { const v = QP.get('dbg').split(',').map(Number); camera.position.set(v[0], v[1], v[2]); camera.lookAt(v[3], v[4], v[5]); }
  camera.updateMatrixWorld();
  camTg.set(tg[0], tg[1], tg[2]); camD = d;
}

// ───────────────────────── overlay (captions, chips, labels, boards)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
{ const st = document.createElement('style'); st.textContent = `
.tag.red{color:#fff;background:#E0342C;border-color:#E0342C;}
.tag.cl{color:#fff;background:#7A1F3D;border-color:#8CC8EC;}
.tag.gold{color:#3A2600;background:#FFC233;border-color:#FFF4C8;}
.tag.blue{color:#fff;background:#2F5FB8;border-color:#F2C230;}
.board.dead{width:880px;} .board.dead .big{margin-top:16px;font:800 120px/1 'JBM',monospace;letter-spacing:-4px;color:#FFFFFF;}
.board.dead .big s{text-decoration:none;color:#9AA0AA;}
.board.dead .ln{margin-top:14px;font:700 34px/1.2 'Figtree',sans-serif;color:#C9CED6;} .board.dead .ln b{color:#fff;}
.board.two{width:880px;} .board.two .rw{display:flex;align-items:center;justify-content:space-between;padding:12px 44px 0;}
.board.two .rw span{font:700 32px/1.2 'Figtree',sans-serif;color:#fff;text-align:left;} .board.two .rw b{font:800 52px/1 'JBM',monospace;color:#FFC84A;}
.board.two .rw.k b{color:#AEB4BE;} .board.two .rw.k span{color:#C9CED6;}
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
const youTag = mk('tag am', 'you');
const tifoTag = mk('tag blue', 'the long shot · 5000-1'), cameTag = mk('tag gold', 'the one that came in'), nameTag = mk('tag gold', 'you know its name');
const turnChip = mk('chip am', 'this moment · your next trade');
const factChip = mk('chip', 'Leicester City · 2016');
const villaTag = mk('tag cl', 'Aston Villa · 5000-1 too'), relTag = mk('tag red', 'relegated');
const onlyChip = mk('chip', 'the only one you hear about');
const coinChip = mk('chip am', 'coins · every card is one');
const goldTag = mk('tag gold', 'up 100x · everyone posts it'), mineTag = mk('tag am', 'yours?');
const rehookChip = mk('chip am', 'feels like proof');
const deadEl = mk('board dead', '<div class="t">coins listed since Jul 2021</div><div class="big">53%</div><div class="ln">stopped trading · <b>13.4M</b> of 25.2M</div><div class="src">CoinGecko Research · data to 31 Dec 2025</div>');
const deadLn = deadEl.querySelector('.ln'), deadSrc = deadEl.querySelector('.src'), deadBig = deadEl.querySelector('.big');
const nobodyChip = mk('chip', 'nobody posts those');
const hitEl = mk('board two', '<div class="t">the long shots</div><div class="rw"><span>5000-1 · won</span><b>you know it</b></div><div class="rw k"><span>13.4M coins · died</span><b>can’t name one</b></div>');
const hitRows = [...hitEl.querySelectorAll('.rw')];
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
  for (const r of hitRows) { if (r.scrollWidth > 860) r.style.fontSize = (100 * 860 / r.scrollWidth).toFixed(0) + '%'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Leicester won the 2015-16 league from 5000-1; Aston Villa, 5000-1 too, were relegated.\nSources: The Week, Business Insider, Premier League; CoinGecko Research. Not financial advice.';
const setTxt = (e, s) => { if (e.textContent !== s) e.textContent = s; };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (banEl) put(banEl, W / 2, 205, 1, 1, '-50%', '0%');
  if (subChip) put(subChip, W / 2, 472, win(t, -1, T.turn - 0.1, 0.01, 0.3), 1);
  putW(youTag, proj(YX, YY + (t > T.mine ? 3.3 : 2.45), YZ), Math.max(win(t, -1, T.beat2 + 0.6, 0.01, 0.2), win(t, T.about1 + 0.3, T.picking + 0.2, 0.2, 0.2), win(t, T.b13 + 0.7, DUR + 1, 0.3, 0.1)), 1);
  // the banners
  putW(tifoTag, proj(TIFO.top[0], TIFO.top[1] + 1.2, TIFO.top[2]), win(t, T.beat2 + 0.9, T.about1 + 0.3, 0.2, 0.2), pop(t, T.beat2 + 0.9));
  putW(cameTag, proj(TIFO.top[0], TIFO.top[1] + 1.2, TIFO.top[2]), win(t, T.only7 + 0.2, T.coins8 - 0.1, 0.2, 0.2), pop(t, T.only7 + 0.2));
  putW(nameTag, proj(TIFO.top[0], TIFO.top[1] + 1.2, TIFO.top[2]), win(t, T.name12 - 0.2, T.thirteen12 + 0.1, 0.2, 0.2), pop(t, T.name12 - 0.2));
  putW(villaTag, proj(VILLA.top[0], VILLA.top[1] + 1.2, VILLA.top[2]), win(t, T.villa + 0.1, T.down6, 0.2, 0.15), pop(t, T.villa + 0.1));
  putW(relTag, proj(VILLA.top[0], VILLA.top[1] + 1.2, VILLA.top[2]), win(t, T.down6, T.only7 + 0.3, 0.12, 0.2), pop(t, T.down6));
  put(turnChip, W / 2, 472, win(t, T.picking - 0.05, T.why + 0.25, 0.2, 0.2), pop(t, T.picking - 0.05));
  put(factChip, W / 2, 472, win(t, T.leic - 0.1, T.villa - 0.1, 0.2, 0.2), pop(t, T.leic - 0.1));
  put(onlyChip, W / 2, 472, win(t, T.only7 - 0.05, T.coins8 - 0.15, 0.2, 0.2), pop(t, T.only7 - 0.05));
  put(coinChip, W / 2, 472, win(t, T.coins8 + 0.1, T.rehook - 0.1, 0.2, 0.2), pop(t, T.coins8 + 0.1));
  putW(goldTag, proj(GOLDP[0], GOLDP[1] + 1.55, GOLDP[2]), win(t, T.gold + 0.2, T.rehook + 0.05, 0.2, 0.2), pop(t, T.gold + 0.2));
  putW(mineTag, proj(YX, YY + 3.1, YZ), win(t, T.mine + 0.25, T.half - 0.2, 0.2, 0.2), pop(t, T.mine + 0.25));
  put(rehookChip, W / 2, 412, win(t, T.proof - 0.1, T.isnt + 0.2, 0.18, 0.2), pop(t, T.proof - 0.1));
  { const o = win(t, T.half - 0.15, T.one12 - 0.25, 0.22, 0.25); deadLn.style.opacity = seg(t, T.stopped, T.stopped + 0.3).toFixed(2); { const pc = Math.round(53.2 * eio(c01((t - T.half) / 1.6))) + '%'; if (deadBig.textContent !== pc) deadBig.textContent = pc; } deadSrc.style.opacity = seg(t, T.stopped + 0.3, T.stopped + 0.6).toFixed(2); put(deadEl, W / 2, 1290, o, pop(t, T.half - 0.15)); }
  put(nobodyChip, W / 2, 472, win(t, T.nobody - 0.05, T.b12 - 0.1, 0.2, 0.2), pop(t, T.nobody - 0.05));
  { const o = win(t, T.one12 - 0.05, T.maybe1 - 0.05, 0.22, 0.25); hitRows[0].style.opacity = seg(t, T.one12 - 0.05, T.one12 + 0.25).toFixed(2); hitRows[1].style.opacity = seg(t, T.thirteen12 - 0.1, T.thirteen12 + 0.2).toFixed(2); put(hitEl, W / 2, 1320, o, pop(t, T.one12 - 0.05)); }
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 930, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), glow = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  updateCrowd(t); updateCards(t); updateConfetti(t); drawScreen(t);
  // the banners: the long shot's unrolls at 1.5 s and stays; Aston Villa's unrolls on "Villa" and rolls back up on "down"
  { const u = eo(seg(t, T.beat2, T.beat2 + 1.5)); TIFO.m.visible = u > 0.002; TIFO.m.scale.y = Math.max(0.002, u); TIFO.m.position.y = TIFO.top[1] + 0.06 * Math.sin(t * 2.2);
    tifoGlow.material.opacity = 0.55 * Math.max(win(t, T.only7, T.coins8, 0.3, 0.4), win(t, T.one12, T.thirteen12 + 0.2, 0.3, 0.4)); }
  { const u = eo(seg(t, T.villa - 0.1, T.villa + 0.9)) * (1 - eio(seg(t, T.down6, T.down6 + 0.9))); VILLA.m.visible = u > 0.002; VILLA.m.scale.y = Math.max(0.002, u); VILLA.m.material.color.setScalar(1 - 0.5 * seg(t, T.down6, T.down6 + 0.5)); }
  // you: on your toes in the last seconds, arms up at the whistle and with your card
  const cheer = win(t, T.whistle, T.b5, 0.12, 0.4), card = t > T.mine;
  youArms.visible = cheer > 0.5 || card; youG.position.y = YY + 0.06 * Math.abs(Math.sin(t * 6)) * tenseAt(t) + 0.14 * cheer * Math.abs(Math.sin(t * 8));
  { const u = eo(seg(t, T.mine, T.mine + 0.35)); myCard.visible = u > 0.01; myCard.scale.set(1, Math.max(0.01, u), 1); myCard.position.y = YY + 2.45 - 0.5 * (1 - u) + 0.03 * Math.sin(t * 3); myGlow.material.opacity = 0.6 * u * (0.7 + 0.3 * Math.sin(t * 5)); }
  YOU_MAT.emissiveIntensity = 0.12 + 0.5 * glow; youLight.intensity = 10 * glow;
  youRing.scale.setScalar(1.1 + 0.07 * Math.sin(t * 5));
  // the gold card
  { const u = back(seg(t, T.gold, T.gold + 0.4)); goldCard.visible = t > T.gold; goldCard.scale.setScalar(Math.max(0.01, u)); goldCard.position.y = GOLDP[1] + 0.4 + 0.05 * Math.sin(t * 3); goldGlow.material.opacity = (t > T.gold ? 0.75 : 0) * (0.75 + 0.25 * Math.sin(t * 4)); }
  // the match: the ball and twelve players; at the whistle the blue team runs to the stand and jumps, the white team sinks
  const b = ballAt(t); BALL.position.set(b[0], 0.24 + (t < T.whistle ? 0.05 * Math.abs(Math.sin(t * 5)) : 0), b[1]); BALL.rotation.set(t * 3, t * 2, 0);
  for (const g of PLAYERS) { const p0 = playerAt(g, t), p1 = playerAt(g, t + 0.1), vx = p1[0] - p0[0], vz = p1[1] - p0[1], v = Math.hypot(vx, vz) * 10, after = t > T.whistle;
    const jump = after && g.userData.home && v < 1.5 ? Math.max(0, Math.sin(t * 8 + g.userData.ph)) * 0.45 : 0;
    g.position.set(p0[0], jump, p0[1]); if (v > 0.05) g.rotation.y = Math.atan2(-vz, vx); else if (after && g.userData.home) g.rotation.y = Math.PI / 2;
    g.scale.set(1, after && !g.userData.home ? 1 - 0.1 * seg(t, T.whistle, T.whistle + 0.8) : 1, 1);
    g.userData.pose(t * (4 + v * 1.4) + g.userData.ph, after && !g.userData.home ? 0.05 : Math.min(0.8, 0.2 + v * 0.12), after && !g.userData.home ? -0.12 : Math.min(0.15, v * 0.02)); }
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
    if (c.z < TIER0 + 0.8 && Math.abs(c.x) < 65) { const k = Math.floor((TIER0 + 0.5 - c.z) / TD); if (c.y < tierY(Math.max(0, Math.min(NTIER - 1, k))) + 2.6) hit = 'stand'; }
    if (!hit) for (const [x0, x1, z0, z1, y0, y1, nm] of boxes) if (c.x > x0 - 0.5 && c.x < x1 + 0.5 && c.z > z0 - 0.5 && c.z < z1 + 0.5 && c.y > y0 - 0.5 && c.y < y1 + 0.5) { hit = nm; break; }
    if (hit) { if (cur && cur[2] === hit && f - cur[1] <= 1) cur[1] = f; else { cur = [f, f, hit]; out.push(cur); } }
  }
  return out.map(([a, b, n]) => `${(a / 30).toFixed(2)}-${(b / 30).toFixed(2)}s ${n}`);
};
window.renderAt = renderAt;
const r3 = x => +x.toFixed(3);
const flipTimes = []; for (let j = 0; j < NCARD; j += 37) if (DEAD[j]) flipTimes.push(r3(FLIPT[j]));
window.CUES = { T, DUR, open: OPEN, arm: 'N', flips: flipTimes.sort((a, b) => a - b), ncards: NCARD, dead: Array.from(DEAD).reduce((a, b) => a + b, 0), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '900 96px Figtree', '900 150px Figtree', '900 330px Figtree', '900 300px Figtree', '900 92px Figtree', '900 120px Figtree', '900 100px Figtree', '900 70px Figtree', '900 60px Figtree', '900 56px Figtree', '900 54px Figtree', '700 40px Figtree', '800 30px JBM', '900 46px JBM', '900 70px JBM', '900 110px JBM', '900 120px JBM', '800 44px JBM', '800 52px JBM', '800 118px JBM', '800 120px JBM', '700 22px Inter', '800 46px Inter', '800 44px Inter', '800 42px Inter', '800 40px Inter', '800 38px Inter', '800 54px Inter', '600 32px Inter', '600 30px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 30px Figtree', '700 32px Figtree', '700 34px Figtree', '600 34px Figtree', '900 170px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
