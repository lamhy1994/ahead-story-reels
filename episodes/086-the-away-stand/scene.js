// The Away Stand (episode 86, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a football ground on a sunny afternoon, an hour before kick-off. One long stand faces the pitch: the home
// block (red and white) with you in the front row (amber, a ring at your feet), an empty segregation gap with stewards in hi-vis, then the
// away block (navy and white). Both sing. The big screen hangs from the roof over the gap and counts down to kick-off.
// At 1.5 s the away block holds up cards: WIN! At the turn the screen becomes your trade. "Here's why": the screen and a strip show fans'
// picks for their own team (6 in 10) and the results (5 in 10); coins rain (paid to be right); weeks 1 to 17 pass and the picks stay.
// "You become its fan": the home block's cards rise behind you, a green ▲. The rehook: the away block's cards rise, a red ▼ of the same
// size. Every long is matched by a short: arcs join home cards to away cards, one for one. The screen: longs and shorts, equal bars.
// Golden light: both blocks flip to 6/10. Sunset: you in the front row, the cards come down, the clock still counting.
import * as THREE from 'three';
import { SKIN, rng, GB, person, runner, footballGeo, armsUp, crowdGeos, COIN, GOLD } from './kit.js';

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
const OPEN = Object.assign({ words: 'clock', text: 'word', picture: 'action', beat2: 'event', lock: 'turn' }, TIM.open || {});
// text: word (21 Dec 2026) -> one giant word holds the top band until the first sentence ends, then lifts away; while it is there,
// everything else placed in the top band moves down by SH (put, putW, captions).
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, WRD = OPEN.text === 'word' ? (TIM.word || null) : null;
const SH0 = (BAN || BRD || WRD) ? 160 : 0; let SH = SH0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  hour1: wt(1, 'hour') - 0.08, kick: wt(1, 'kick-off') - 0.08, your1: wt(1, 'your') - 0.08, stand1: wt(1, 'stand') - 0.08, away1: wt(1, 'away') - 0.08, stand1b: wt(1, 'stand', 1) - 0.08,
  both1: wt(1, 'both') - 0.08, know1: wt(1, 'know') - 0.08, win1: wt(1, 'win') - 0.08,
  turn: S(2) - 0.05, same2: wt(2, 'same') - 0.08, open2: wt(2, 'open') - 0.08, trade2: wt(2, 'trade') - 0.08,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, fans4: wt(4, 'Fans') - 0.08, own4: wt(4, 'own') - 0.08, six4: wt(4, 'six') - 0.08, ten4: wt(4, 'ten') - 0.08,
  b5: S(5) - 0.05, wins5: wt(5, 'wins') - 0.08, five5: wt(5, 'five') - 0.08,
  b6: S(6) - 0.05, paid6: wt(6, 'paid') - 0.08, right6: wt(6, 'right') - 0.08, sure6: wt(6, 'sure') - 0.08, after6: wt(6, 'after') - 0.08, four6: wt(6, 'four') - 0.08, months6: wt(6, 'months') - 0.08,
  b7: S(7) - 0.05, trade7: wt(7, 'trade') - 0.08, become7: wt(7, 'become') - 0.08, fan7: wt(7, 'fan') - 0.08,
  b8: S(8) - 0.05, up8: wt(8, 'up') - 0.08, likely8: wt(8, 'likely') - 0.08, because8: wt(8, 'because') - 0.08, want8: wt(8, 'want') - 0.08,
  rehook: S(9) - 0.05, trade9: wt(9, 'trade') - 0.08, away9: wt(9, 'away') - 0.08, stand9: wt(9, 'stand') - 0.08,
  b10: S(10) - 0.05, futures10: wt(10, 'futures') - 0.08, every10: wt(10, 'every') - 0.08, long10: wt(10, 'long') - 0.08, matched10: wt(10, 'matched') - 0.08, short10: wt(10, 'short') - 0.08,
  b11: S(11) - 0.05, side11: wt(11, 'side') - 0.08, never11: wt(11, 'never') - 0.08, theirs11: wt(11, 'theirs') - 0.08, exactly11: wt(11, 'Exactly') - 0.08, size11: wt(11, 'size') - 0.08,
  b12: S(12) - 0.05, stand12: wt(12, 'stand') - 0.08, six12: wt(12, 'six') - 0.08, ten12: wt(12, 'ten') - 0.08, so12: wt(12, 'So') - 0.08, theirs12: wt(12, 'theirs') - 0.08,
  b13: S(13) - 0.05, maybe1: wt(13, 'Maybe') - 0.1, likely13: wt(13, 'likely') - 0.08, maybe2: wt(13, 'Maybe', 1) - 0.1, yours13: wt(13, 'yours') - 0.08,
  end: E(13),
};
T.beat2 = 1.5;                                                       // the away block holds up its cards: WIN!
T.use = T.end + 0.3;
T.wordOut = E(1) + 0.1;                                              // text: word -> the giant word lifts away when the first sentence ends
const shAt = t => WRD ? SH0 * (1 - eio(seg(t, T.wordOut, T.wordOut + 0.45))) : SH0;
window.T = T;

// ───────────────────────── renderer, sky, light
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QP.get('aa') !== '0', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = QP.get('sh') !== '0'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 230, 1000);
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
// one afternoon: bright through the hook and the numbers, golden on the hit, sunset on the last line
const SKY = [[0, 'DAY'], [T.b12 - 0.6, 'DAY'], [T.b12 + 1.2, 'GOLDEN'], [T.b13 - 0.2, 'GOLDEN'], [T.b13 + 2.6, 'SUNSET'], [DUR + 1, 'SUNSET']];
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

// ───────────────────────── the ground (the camera looks toward -z at the stand; +x is to the right of the frame)
// the near touchline at z = 5, the pitch towards +z; the stand rises from z = -0.5 towards -z
const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x5E9E48 })); floor.receiveShadow = true; scene.add(floor);
const world = new GB();
const ZT = 5.0, ZF = 62, XH = 48, LINEC = 0xF4F2EA;
for (let k = -10; k < 10; k++) world.box(4.8, 0.012, ZF - ZT + 8, k % 2 ? 0x69AC51 : 0x5A9C45, k * 4.8 + 2.4, 0.006, (ZT + ZF) / 2);   // mowing stripes
const ln = (w, d, x, z) => world.box(w, 0.03, d, LINEC, x, 0.03, z);
ln(2 * XH, 0.14, 0, ZT); ln(2 * XH, 0.14, 0, ZF); ln(0.14, ZF - ZT, 0, (ZT + ZF) / 2); ln(0.14, ZF - ZT, -XH, (ZT + ZF) / 2); ln(0.14, ZF - ZT, XH, (ZT + ZF) / 2);
{ const zc = (ZT + ZF) / 2; world.add(new THREE.RingGeometry(9.1, 9.25, 48).rotateX(-Math.PI / 2), LINEC, new THREE.Matrix4().makeTranslation(0, 0.031, zc)); world.cyl(0.22, 0.22, 0.012, 10, LINEC, 0, 0.032, zc); }
for (const s of [-1, 1]) { ln(0.14, 40, s * (XH - 16.5), (ZT + ZF) / 2); ln(16.5, 0.14, s * (XH - 8.25), (ZT + ZF) / 2 - 20); ln(16.5, 0.14, s * (XH - 8.25), (ZT + ZF) / 2 + 20); }
// goals at both ends
for (const s of [-1, 1]) { const x = s * XH, zc = (ZT + ZF) / 2; for (const dz of [-3.66, 3.66]) world.box(0.14, 2.44, 0.14, 0xF6F4EE, x, 1.22, zc + dz); world.box(0.14, 0.14, 7.46, 0xF6F4EE, x, 2.44, zc); }
// advertising boards along the touchline
{ const bc = [0x2F6FB8, 0xF2F0EA, 0xC8423A, 0xF2F0EA, 0x2FA39A, 0xF2F0EA]; for (let i = -14; i < 14; i++) { const x = i * 4.4 + 2.2; if (Math.abs(x) < 11) continue; world.box(4.3, 0.9, 0.16, bc[(i + 28) % 6], x, 0.45, 3.2); } }
// the stand: 22 tiers rising away from the pitch; home block x < GX0 (red seats), the segregation gap, the away block x > GX1 (navy seats)
const TIER0 = -1.0, NTIER = 22, TD = 1.0, TH = 0.55, TY0 = 1.3;
const tierY = k => TY0 + TH * k, tierZ = k => TIER0 - TD * k;
const GX0 = 0.8, GX1 = 5.2, SX0 = -65, SX1 = 65;
for (let k = 0; k < NTIER; k++) world.box(SX1 - SX0, tierY(k), TD, k % 2 ? 0xB8B2A4 : 0xC4BEB0, 0, tierY(k) / 2, tierZ(k));
for (let k = 0; k < NTIER; k++) {                                                                                   // seat backs, coloured by block
  const y = tierY(k) + 0.22, z = tierZ(k) - 0.36;
  world.box(GX0 - SX0, 0.44, 0.14, 0xB3302B, (SX0 + GX0) / 2, y, z); world.box(GX1 - GX0, 0.44, 0.14, 0x8C9098, (GX0 + GX1) / 2, y, z); world.box(SX1 - GX1, 0.44, 0.14, 0x26376E, (GX1 + SX1) / 2, y, z);
}
world.box(SX1 - SX0, TY0 + 0.3, 0.3, 0xD6D0C2, 0, (TY0 + 0.3) / 2, TIER0 + 0.6);                                     // the front wall
for (const x of [-34]) for (let k = 0; k < NTIER; k++) world.box(1.1, tierY(k) + 0.04, TD, 0x9E988A, x, (tierY(k) + 0.04) / 2, tierZ(k));   // an aisle
world.box(3.2, 2.5, 0.5, 0x2A2C34, -27, 1.25, TIER0 + 0.8); world.box(3.8, 0.35, 0.7, 0xC8423A, -27, 2.6, TIER0 + 0.85);                        // the tunnel
const ROOFY = 19.5;
world.box(SX1 - SX0 + 2, 0.5, 13, 0xE9E6DE, 0, ROOFY, tierZ(NTIER - 1) + 4.5);
world.box(SX1 - SX0 + 2, 0.9, 0.5, 0xD3CFC4, 0, ROOFY - 0.6, tierZ(NTIER - 1) + 10.8);
for (let x = -60; x <= 60; x += 20) world.box(0.6, ROOFY, 0.6, 0xBDB8AC, x, ROOFY / 2, tierZ(NTIER - 1) - 0.6);
// the dugouts: a bench under a clear roof, each side of the halfway line
for (const x of [-7.5, 13.5]) { world.box(5.2, 0.12, 1.4, 0x3A3F48, x, 0.06, 1.3); world.box(5.0, 0.5, 0.6, 0x2F6FB8, x, 0.55, 0.9); world.box(5.0, 0.7, 0.12, 0x2F6FB8, x, 1.0, 0.62); for (const s of [-1, 1]) world.box(0.1, 1.9, 1.4, 0xC9CED6, x + s * 2.55, 0.95, 1.3); world.box(5.3, 0.08, 1.6, 0xBFD8E6, x, 1.92, 1.35); }
// the segregation gap: a fence of posts and rails on both sides of it, and a steward line at the front
for (const x of [GX0, GX1]) { for (let k = 0; k < NTIER; k += 2) world.box(0.09, 1.7, 0.09, 0x6E747E, x, tierY(k) + 0.85, tierZ(k) - 0.1);
  const L = Math.hypot(TD * (NTIER - 1), TH * (NTIER - 1)), ang = Math.atan2(TH, TD);
  for (const h of [0.85, 1.7]) world.box(0.07, 0.07, L, 0x8A9098, x, (tierY(0) + tierY(NTIER - 1)) / 2 + h, (tierZ(0) + tierZ(NTIER - 1)) / 2 - 0.1, ang, 0, 0); }
scene.add(world.mesh());
{ const m = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.05, 1.5), new THREE.MeshLambertMaterial({ color: 0xBFE3F2, transparent: true, opacity: 0.35, depthWrite: false })); for (const x of [-7.5, 13.5]) { const c = m.clone(); c.position.set(x, 1.95, 1.35); scene.add(c); } }
// translucent nets on the two fences
{ const netM = new THREE.MeshBasicMaterial({ color: 0xDDE3EA, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false });
  for (const x of [GX0, GX1]) { const g = new THREE.BufferGeometry(), z0 = tierZ(0) - 0.1, z1 = tierZ(NTIER - 1) - 0.1, y0 = tierY(0), y1 = tierY(NTIER - 1);
    g.setAttribute('position', new THREE.Float32BufferAttribute([x, y0, z0, x, y1, z1, x, y1 + 1.7, z1, x, y0, z0, x, y1 + 1.7, z1, x, y0 + 1.7, z0], 3)); scene.add(new THREE.Mesh(g, netM)); } }
// floodlight towers behind the stand, at both ends
const FLOOD = [];
{ const tw = new GB(); for (const x of [-56, 56]) { tw.box(1.0, 32, 1.0, 0xA8ADB6, x, 16, -27); tw.box(7, 3.4, 0.8, 0x6E747E, x, 33, -26.6); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) tw.box(1.3, 1.2, 0.2, 0xFFF6D8, x - 2.4 + i * 1.6, 32.2 + j * 1.6, -26.1); FLOOD.push(glowSprite(26, 0xFFF0C8)); FLOOD[FLOOD.length - 1].position.set(x, 33, -25); } scene.add(tw.mesh()); }
// the far side: a low stand along z = ZF + 6
{ const b = new GB(); for (let k = 0; k < 10; k++) b.box(130, 1 + 0.55 * k, 1, k % 2 ? 0xB8B2A4 : 0xC4BEB0, 0, (1 + 0.55 * k) / 2, ZF + 6 + k); scene.add(b.mesh()); }

// the big screen (a canvas) hanging from the roof over the gap
const SCRX = 3.0, SCRW = 9.6, SCRH = 6.0, SCRY = 15.9, SCRZ = -10.55;
{ const fr = new GB(); fr.box(SCRW + 0.7, SCRH + 0.7, 0.6, 0x23262E, SCRX, SCRY, SCRZ - 0.35); for (const s of [-1, 1]) fr.box(0.12, ROOFY - SCRY - SCRH / 2, 0.12, 0x4A4E58, SCRX + s * SCRW / 3, (ROOFY + SCRY + SCRH / 2) / 2, SCRZ - 0.4); scene.add(fr.mesh()); }
const SCR = canvasTex(1024, 640);
const scrM = new THREE.MeshBasicMaterial({ map: SCR.tx, toneMapped: false, fog: false });
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCRW, SCRH), scrM); screen.position.set(SCRX, SCRY, SCRZ + 0.02); scene.add(screen);

// ───────────────────────── you, in the front row of the home block (arms up with a scarf; a phone for your trade)
const YX = -3.0, YT = 1, YY = tierY(YT), YZ = tierZ(YT) + 0.1;
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const youG = new THREE.Group(); scene.add(youG);
{ const p = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5, s: 1.0 }); p.material = YOU_MAT; youG.add(p); }
const youArms = armsUp(0xF7A600, SKIN[3], [0xC8302C, 0xFFFDF5]); youArms.material = YOU_MAT; youG.add(youArms);        // the home scarf
const youArmsG = armsUp(0xF7A600, SKIN[3], [0x2FBF6A, 0xFFFDF5]); youArmsG.material = YOU_MAT; youG.add(youArmsG);    // your trade's scarf
const phoneArm = (() => { const b = new GB(); b.cyl(0.06, 0.07, 0.62, 6, 0xF7A600, 0.16, 1.5, 0.3, 0, 0, -0.95); b.ball(0.09, 0, SKIN[3], 0.4, 1.68, 0.3); b.box(0.04, 0.32, 0.18, 0x16181F, 0.47, 1.83, 0.3); const m = b.mesh(); m.material = YOU_MAT; return m; })(); youG.add(phoneArm);
youG.position.set(YX, YY, YZ); youG.rotation.y = -Math.PI / 2;
const phoneGlow = glowSprite(1.1, 0x3BE08E);
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.78, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); youRing.position.set(YX, YY + 0.03, YZ); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 12, 1.3); youLight.position.set(YX, YY + 3, YZ + 2); scene.add(youLight);

// ───────────────────────── the crowd: one figure a seat, every tier; the home block in red and white, the away block in navy and white
const CG = crowdGeos();
const SEATS = [];
const seatX = i => -62 + 0.92 * i;
{ const cr = rng(8601); for (let k = 0; k < NTIER; k++) for (let i = 0; i <= 134; i++) {
    const x = seatX(i);
    if (x > GX0 - 0.45 && x < GX1 + 0.45) continue;                                     // the gap stays empty
    if (Math.abs(x + 34) < 0.8) continue;                                               // the aisle
    if (k <= 2 && Math.abs(x - YX) < 0.95) continue;                                    // your seat
    if (k <= 4 && Math.abs(x + 27) < 2.2) continue;                                     // the tunnel
    if (cr() < 0.06) continue;
    const away = x > GX1;
    SEATS.push({ x: x + (cr() - 0.5) * 0.12, y: tierY(k), z: tierZ(k) + 0.1, k, ph: cr() * 6.28, away,
      top: away ? [0x23315E, 0xF4F1EA, 0x23315E, 0x8FC3EA, 0x23315E][Math.floor(cr() * 5)] : [0xC8302C, 0xC8302C, 0xF6EFE2, 0xC8302C, 0xE8E2D0, 0xC8302C, 0x23262E, 0xC8302C][Math.floor(cr() * 8)],
      skin: SKIN[Math.floor(cr() * SKIN.length)], hair: [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6][Math.floor(cr() * 5)], s: 0.86 + cr() * 0.12 }); } }
const NC = SEATS.length;
const crowdB = new THREE.InstancedMesh(CG.body, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
const crowdH = new THREE.InstancedMesh(CG.head, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
const crowdR = new THREE.InstancedMesh(CG.hair, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
{ const c = new THREE.Color(); SEATS.forEach((p, i) => { crowdB.setColorAt(i, c.set(p.top)); crowdH.setColorAt(i, c.set(p.skin)); crowdR.setColorAt(i, c.set(p.hair)); }); }
for (const m of [crowdB, crowdH, crowdR]) { m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false; scene.add(m); }
// scarves held up over the heads while the stand sings (a thin bar in the block's colours)
const scarfG = new THREE.BoxGeometry(0.95, 0.16, 0.05);
const scarves = new THREE.InstancedMesh(scarfG, new THREE.MeshLambertMaterial({ vertexColors: false }), NC);
{ const c = new THREE.Color(); SEATS.forEach((p, i) => scarves.setColorAt(i, c.set(p.away ? [0x8FC3EA, 0xF4F1EA, 0x23315E][i % 3] : [0xC8302C, 0xF6EFE2, 0xC8302C][i % 3]))); }
scarves.frustumCulled = false; scarves.castShadow = false; scene.add(scarves);
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _p4 = new THREE.Vector3(), _s4 = new THREE.Vector3(), _e4 = new THREE.Euler();
const singAt = t => Math.max(win(t, -1, T.turn + 0.4, 0.01, 0.6), win(t, T.b12 - 0.2, DUR + 1, 0.6, 0.1) * 0.6);
function updateCrowd(t) {
  const sing = singAt(t);
  for (let i = 0; i < NC; i++) {
    const p = SEATS[i], up = Math.max(0, Math.sin(t * (p.away ? 6.2 : 5.6) + p.ph)) * (0.04 + 0.16 * sing);
    _p4.set(p.x, p.y + up, p.z); _s4.set(p.s, p.s * (1 + up * 0.4), p.s); _m4.compose(_p4, _q4, _s4); crowdB.setMatrixAt(i, _m4);
    const hy = p.y + up + 1.43 * p.s * (1 + up * 0.4);
    _p4.set(p.x, hy, p.z); _s4.set(p.s, p.s, p.s); _m4.compose(_p4, _q4, _s4); crowdH.setMatrixAt(i, _m4); crowdR.setMatrixAt(i, _m4);
    const sc = (i % 5 < 3 ? 1 : 0) * sing;                                              // three in five hold a scarf up
    _p4.set(p.x, hy + 0.55 + 0.06 * Math.sin(t * 4 + p.ph), p.z + 0.05); _s4.set(sc * p.s, sc, sc); _e4.set(0, 0, 0.12 * Math.sin(t * 3 + p.ph)); _q4.setFromEuler(_e4); _m4.compose(_p4, _q4, _s4); scarves.setMatrixAt(i, _m4); _q4.identity();
  }
  crowdB.instanceMatrix.needsUpdate = true; crowdH.instanceMatrix.needsUpdate = true; crowdR.instanceMatrix.needsUpdate = true; scarves.instanceMatrix.needsUpdate = true;
}
// stewards in hi-vis in the gap, facing the pitch
const STEW = [[3.0, 0], [2.3, 3], [3.7, 6]].map(([x, k]) => { const s = person({ robe: 0xE6E03A, skin: SKIN[Math.floor(x * 7) % SKIN.length], short: 0x1C1C22, shirt: 0xF2F0EA }); s.position.set(x, tierY(k), tierZ(k) + 0.1); s.rotation.y = -Math.PI / 2; scene.add(s); return s; });

// ───────────────────────── the card displays (mosaics): every seat of a block's region holds up a card; the pattern comes from a bitmap
const KMIN = 3, KMAX = 20, NR = KMAX - KMIN + 1;
const REG = { H: { i0: 44, i1: 68 }, A: { i0: 74, i1: 98 } };                          // seat columns: home x -21.5..0.6, away x 6.1..28.2 (same size)
for (const r of Object.values(REG)) { r.nc = r.i1 - r.i0 + 1; r.x0 = seatX(r.i0); r.x1 = seatX(r.i1); r.xc = (r.x0 + r.x1) / 2; }
const CARDS = [];
for (const b of ['H', 'A']) for (let k = KMIN; k <= KMAX; k++) for (let i = REG[b].i0; i <= REG[b].i1; i++) CARDS.push({ b, k, c: i - REG[b].i0, r: KMAX - k, x: seatX(i), y: tierY(k), z: tierZ(k) });
const cardM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.86, 0.66, 0.04), new THREE.MeshLambertMaterial({ color: 0xffffff }), CARDS.length);
cardM.frustumCulled = false; cardM.castShadow = false; scene.add(cardM);
{ const c = new THREE.Color(0xffffff); for (let i = 0; i < CARDS.length; i++) cardM.setColorAt(i, c); }
const PAT = {};                                                                          // filled in when the fonts are ready (makePatterns)
function bitsOf(draw, nc, nr) {
  const SS = 8, cv = document.createElement('canvas'); cv.width = nc * SS; cv.height = nr * SS;
  const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#fff'; draw(g, cv.width, cv.height);
  const d = g.getImageData(0, 0, cv.width, cv.height).data, bits = [];
  for (let r = 0; r < nr; r++) { const row = []; for (let c = 0; c < nc; c++) { let s = 0, n = 0; for (let yy = 1; yy < SS; yy += 2) for (let xx = 1; xx < SS; xx += 2) { s += d[((r * SS + yy) * cv.width + (c * SS + xx)) * 4]; n++; } row.push(s / (n * 255) > 0.42); } bits.push(row); }
  return bits;
}
const textDraw = s => (g, w, h) => { g.font = `800 ${Math.round(h * 0.84)}px Figtree`; g.textBaseline = 'middle'; g.textAlign = 'center'; const m = g.measureText(s).width, sx = Math.min(1, (w * 0.92) / m); g.save(); g.translate(w / 2, h * 0.53); g.scale(sx, 1); g.fillText(s, 0, 0); g.restore(); };
const arrowDraw = up => (g, w, h) => { g.save(); if (!up) { g.translate(0, h); g.scale(1, -1); } const cx = w / 2, hw = Math.min(w * 0.46, h * 0.6), sw = hw * 0.4, yb = h * 0.5;
  g.beginPath(); g.moveTo(cx, h * 0.05); g.lineTo(cx + hw, yb); g.lineTo(cx + sw, yb); g.lineTo(cx + sw, h * 0.95); g.lineTo(cx - sw, h * 0.95); g.lineTo(cx - sw, yb); g.lineTo(cx - hw, yb); g.closePath(); g.fill(); g.restore(); };
function makePatterns() {
  const nc = REG.A.nc;
  PAT.win = { bits: bitsOf(textDraw('WIN!'), nc, NR), fg: new THREE.Color(0xFFFFFF), bg: new THREE.Color(0x1E2B63) };
  PAT.up = { bits: bitsOf(arrowDraw(true), REG.H.nc, NR), fg: new THREE.Color(0x22B65E), bg: new THREE.Color(0xF6F4EE) };
  PAT.down = { bits: bitsOf(arrowDraw(false), nc, NR), fg: new THREE.Color(0xE0352B), bg: new THREE.Color(0xF6F4EE) };
  PAT.sixH = { bits: bitsOf(textDraw('6/10'), REG.H.nc, NR), fg: new THREE.Color(0xC8302C), bg: new THREE.Color(0xF6F4EE) };
  PAT.sixA = { bits: bitsOf(textDraw('6/10'), nc, NR), fg: new THREE.Color(0xFFFFFF), bg: new THREE.Color(0x1E2B63) };
}
// what each block does: up (cards rise, bottom row first), flip (each row turns over to the new pattern), down (top row first)
const EV = {
  A: [{ t: T.beat2, kind: 'up', pat: 'win' }, { t: T.why + 0.1, kind: 'down' }, { t: T.away9 - 0.05, kind: 'up', pat: 'down' }, { t: T.theirs12 - 0.1, kind: 'flip', pat: 'sixA' }, { t: T.maybe1 + 0.15, kind: 'down' }],
  H: [{ t: T.become7 - 0.05, kind: 'up', pat: 'up' }, { t: T.stand12 - 0.05, kind: 'flip', pat: 'sixH' }, { t: T.maybe1 + 0.15, kind: 'down' }],
};
const RISE = 0.032, DROP = 0.02;
function blockAt(ev, k, t) {
  let r = 0, pat = null, sy = 1;
  for (const e of ev) {
    const t0 = e.t + (e.kind === 'down' ? DROP * (KMAX - k) : RISE * (k - KMIN));
    if (t < t0) break;
    const u = c01((t - t0) / (e.kind === 'flip' ? 0.22 : 0.26));
    if (e.kind === 'up') { r = eo(u); pat = e.pat; sy = 1; }
    else if (e.kind === 'down') r = 1 - eo(u);
    else { sy = Math.max(0.04, Math.abs(Math.cos(Math.PI * u))); if (u >= 0.5) pat = e.pat; }
  }
  return { r, pat, sy };
}
const cardCol = new Int8Array(CARDS.length).fill(-1); const _cc = new THREE.Color();
function updateCards(t) {
  if (!PAT.win) return;
  let colDirty = false;
  for (let i = 0; i < CARDS.length; i++) {
    const cd = CARDS[i], st = blockAt(EV[cd.b], cd.k, t);
    if (st.r < 0.005 || !st.pat) { _s4.set(0, 0, 0); _p4.set(cd.x, cd.y, cd.z); _m4.compose(_p4, _q4, _s4); cardM.setMatrixAt(i, _m4); continue; }
    const pt = PAT[st.pat], on = pt.bits[cd.r] && pt.bits[cd.r][cd.c] ? 1 : 0, key = (st.pat === 'win' ? 0 : st.pat === 'up' ? 2 : st.pat === 'down' ? 4 : st.pat === 'sixH' ? 6 : 8) + on;
    if (cardCol[i] !== key) { cardCol[i] = key; cardM.setColorAt(i, on ? pt.fg : pt.bg); colDirty = true; }
    const lift = 1.05 + 1.02 * st.r, wob = 0.025 * Math.sin(t * 2.3 + i);
    _p4.set(cd.x, cd.y + lift + wob, cd.z + 0.22); _e4.set(-0.32, 0, 0.03 * Math.sin(t * 1.7 + i * 0.7)); _q4.setFromEuler(_e4); _s4.set(1, Math.max(0.02, st.r) * st.sy, 1); _m4.compose(_p4, _q4, _s4); cardM.setMatrixAt(i, _m4); _q4.identity();
  }
  cardM.instanceMatrix.needsUpdate = true; if (colDirty) cardM.instanceColor.needsUpdate = true;
}
const cardPos = (b, c, r) => { const i = REG[b].i0 + c, k = KMAX - r; return [seatX(i), tierY(k) + 2.07, tierZ(k) + 0.22]; };

// ───────────────────────── coins: paid to be right (they rain on the home block around you)
const COINS = [];
{ const cr = rng(8603); for (let i = 0; i < 50; i++) { const m = new THREE.Mesh(COIN, GOLD); m.castShadow = false; m.scale.setScalar(2.4); scene.add(m); COINS.push({ m, x: YX - 7 + cr() * 13, k: Math.floor(cr() * 9), d: cr() * 0.7, sp: 2 + cr() * 3 }); } }
function updateCoins(t) {
  for (const c of COINS) { const t0 = T.paid6 + c.d, u = (t - t0) / 1.0; if (u < 0 || u > 1.25) { c.m.visible = false; continue; }
    c.m.visible = true; const y0 = tierY(c.k) + 9, y1 = tierY(c.k) + 1.9, y = u < 1 ? lerp(y0, y1, u * u) : y1;
    c.m.position.set(c.x, y, tierZ(c.k) + 0.3); c.m.rotation.set(t * c.sp, t * c.sp * 0.7, 0.4); c.m.scale.setScalar(2.4 * (1 - seg(u, 1.0, 1.25))); }
}

// ───────────────────────── the players and the ball (they warm up and pass all video: something always moves)
const BALL = new THREE.Mesh(footballGeo(0.24), new THREE.MeshLambertMaterial({ vertexColors: true })); BALL.castShadow = true; scene.add(BALL);
const ballAt = t => [2 + 13 * Math.sin(0.23 * t + 0.6) + 4 * Math.sin(0.61 * t + 2), 15 + 6 * Math.sin(0.29 * t + 1.1) + 2.2 * Math.sin(0.83 * t)];
const PLAYERS = [];
{ const pr = rng(8602);
  for (let k = 0; k < 12; k++) {
    const home = k < 6, g = runner({ shirt: home ? 0xC8302C : 0xF4F1EA, shorts: home ? 0xF4F1EA : 0x23315E, skin: SKIN[Math.floor(pr() * SKIN.length)], hair: [0x2A1E16, 0x1C1C22, 0x4A3222, 0x6B4A2E][Math.floor(pr() * 4)], sleeve: home ? 0xC8302C : 0x23315E });
    g.userData.off = [(pr() - 0.5) * 22 + (home ? -8 : 8), (pr() - 0.5) * 12]; g.userData.ph = pr() * 6.28; g.userData.sp = 0.35 + pr() * 0.4; g.userData.home = home; scene.add(g); PLAYERS.push(g);
  } }
function playerAt(g, t) {
  const o = g.userData.off, ph = g.userData.ph, sp = g.userData.sp, b = ballAt(t - 0.4);
  return [b[0] + o[0] * 0.8 + 2.5 * Math.sin(t * sp + ph), Math.max(ZT + 1.5, b[1] + o[1] * 0.8 + 2 * Math.cos(t * sp * 1.3 + ph))];
}

// ───────────────────────── the big screen's pictures
function ballIcon(g, x, y, r, fill, ring) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); g.lineWidth = 6; g.strokeStyle = ring; g.stroke(); }
function chartLine(g, pts, X, Y, u, col) { g.strokeStyle = col; g.lineWidth = 10; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); let any = false;
  for (let k = 0; k < pts.length; k++) { if (k / (pts.length - 1) > u + 1e-6) break; const x = X(k), y = Y(pts[k]); any ? g.lineTo(x, y) : g.moveTo(x, y); any = true; } g.stroke(); }
const clock = t => { const s = Math.max(0, 3598 - Math.floor(t)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const TRADE = [40, 38, 44, 41, 47, 45, 52, 50, 56];
function drawScreen(t) {
  const g = SCR.g, w = 1024, h = 640;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h);
  const ph = t < T.turn - 0.1 ? 'A' : t < T.why + 0.45 ? 'B' : t < T.b7 - 0.1 ? 'C' : t < T.rehook - 0.1 ? 'D' : t < T.b11 - 0.1 ? 'E' : t < T.b12 - 0.1 ? 'F' : 'G';
  const countdown = (y0) => {                                                             // KICK-OFF IN mm:ss (one second a second)
    ctext(g, 'KICK-OFF IN', w / 2, y0, '800 58px Inter', '#FFD27A');
    ctext(g, clock(t), w / 2, y0 + 170, '800 250px JBM', '#FFFFFF');
    ctext(g, 'HOME  0 – 0  AWAY', w / 2, y0 + 345, '800 52px JBM', 'rgba(255,255,255,0.72)');
  };
  const trade = (title, u) => {
    ctext(g, title, 48, 64, '800 46px Inter', '#FFD27A', 'left');
    const X = k => 90 + k * 92, Y = v => 560 - (v - 30) * 13;
    g.strokeStyle = 'rgba(255,255,255,0.1)'; g.lineWidth = 3; for (let y = 200; y <= 560; y += 90) { g.beginPath(); g.moveTo(60, y); g.lineTo(w - 60, y); g.stroke(); }
    chartLine(g, TRADE, X, Y, u, '#2FD27F');
    if (u > 0.98) { const x = X(TRADE.length - 1), y = Y(TRADE[TRADE.length - 1]); ballIcon(g, x, y, 14, '#FFFFFF', '#2FD27F'); }
    return { X, Y };
  };
  if (ph === 'A') countdown(150);
  if (ph === 'B') {                                                                        // the turn: your trade
    trade('YOUR TRADE', seg(t, T.turn, T.turn + 1.3));
    if (t > T.trade2) { const a = back(c01((t - T.trade2) / 0.3)); g.save(); g.translate(800, 150); g.scale(a, a); rr(g, -150, -60, 300, 120, 30); g.fillStyle = '#22B65E'; g.fill(); ctext(g, '▲ LONG', 0, 4, '800 60px Inter', '#FFFFFF'); g.restore(); }
  }
  if (ph === 'C') {                                                                        // fans' picks for their own team, the results, the weeks
    ctext(g, 'FANS PICK THEIR OWN TEAM', 48, 64, '800 44px Inter', '#FFD27A', 'left');
    const n6 = Math.min(6, Math.floor(seg(t, T.six4 - 0.05, T.six4 + 0.3) * 6.0001)), lost = t >= T.five5;
    for (let i = 0; i < 10; i++) { const x = 92 + i * 93, y = 210; const on = i < n6; ballIcon(g, x, y, 34, on ? (lost && i === 5 ? '#FF5A4E' : '#2FD27F') : 'rgba(255,255,255,0.08)', on ? '#FFFFFF' : 'rgba(255,255,255,0.3)'); }
    ctext(g, 'PICKED TO WIN', 48, 300, '800 34px Inter', 'rgba(255,255,255,0.7)', 'left');
    if (n6 > 0) ctext(g, `${n6}/10`, 300, 420, '800 150px JBM', '#2FD27F');
    if (lost) { const a = back(c01((t - T.five5) / 0.3)); g.save(); g.translate(760, 420); g.scale(a, a); ctext(g, '5/10', 0, 0, '800 150px JBM', '#FFFFFF'); g.restore(); ctext(g, 'REALLY WON', 760, 300, '800 34px Inter', 'rgba(255,255,255,0.7)'); }
    if (t > T.paid6 - 0.05) { const a = c01((t - T.paid6) / 0.25); g.globalAlpha = a; ctext(g, '$ PAID FOR ACCURACY', w / 2, 570, '800 44px Inter', '#FFC84A'); g.globalAlpha = 1; }
    if (t > T.sure6 - 0.05) { g.fillStyle = 'rgba(11,16,36,0.94)'; g.fillRect(0, 520, w, 120);
      const wk = Math.max(1, Math.min(17, 1 + Math.floor(seg(t, T.sure6, T.months6 + 0.2) * 16.999)));
      ctext(g, `WEEK ${wk} of 17 · still 6/10`, w / 2, 575, '800 46px Inter', wk === 17 ? '#FFC84A' : '#FFFFFF'); }
  }
  if (ph === 'D') {                                                                        // your trade again: up looks likely, because you want it
    const { X, Y } = trade('YOUR TRADE', 1);
    if (t > T.because8) { const u = seg(t, T.because8, T.because8 + 0.6), x0 = X(TRADE.length - 1), y0 = Y(TRADE[TRADE.length - 1]);
      g.setLineDash([22, 16]); g.strokeStyle = '#7DF0B4'; g.lineWidth = 9; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + 150 * u, y0 - 300 * u); g.stroke(); g.setLineDash([]);
      if (u > 0.9) ctext(g, 'LIKELY!', x0 - 40, y0 - 300, '800 54px Inter', '#7DF0B4', 'right'); }
    if (t > T.want8) { const a = back(c01((t - T.want8) / 0.3)); g.save(); g.translate(330, 260); g.scale(a, a); ctext(g, 'because you want it', 0, 0, '800 44px Inter', '#FFC84A'); g.restore(); }
  }
  if (ph === 'E') {                                                                        // the other side: a short for every long
    ctext(g, 'EVERY TRADE HAS TWO SIDES', w / 2, 70, '800 44px Inter', '#FFD27A');
    const a1 = back(c01((t - T.rehook) / 0.35)), a2 = back(c01((t - T.away9) / 0.35));
    g.save(); g.translate(270, 330); g.scale(a1, a1); rr(g, -190, -150, 380, 300, 40); g.fillStyle = '#22B65E'; g.fill(); ctext(g, '▲', 0, -30, '800 150px Inter', '#FFFFFF'); ctext(g, 'LONG · YOU', 0, 100, '800 40px Inter', '#FFFFFF'); g.restore();
    if (t > T.away9 - 0.05) { g.save(); g.translate(754, 330); g.scale(a2, a2); rr(g, -190, -150, 380, 300, 40); g.fillStyle = '#E0352B'; g.fill(); ctext(g, '▼', 0, -30, '800 150px Inter', '#FFFFFF'); ctext(g, 'SHORT · THEM', 0, 100, '800 40px Inter', '#FFFFFF'); g.restore(); }
    if (t > T.matched10) { const a = c01((t - T.matched10) / 0.3); g.globalAlpha = a; ctext(g, '⟷', w / 2, 320, '800 90px Inter', '#FFFFFF'); ctext(g, 'one for one', w / 2, 570, '800 46px Inter', '#FFFFFF'); g.globalAlpha = 1; }
  }
  if (ph === 'F') {                                                                        // longs and shorts: always the same size
    ctext(g, 'ALL LONGS  vs  ALL SHORTS', w / 2, 66, '800 44px Inter', '#FFD27A');
    const u = eo(seg(t, T.never11 - 0.1, T.theirs11 + 0.25)), bh = 330 * u, y0 = 540;
    rr(g, 170, y0 - bh, 240, Math.max(1, bh), 22); g.fillStyle = '#22B65E'; g.fill();
    rr(g, 614, y0 - bh, 240, Math.max(1, bh), 22); g.fillStyle = '#E0352B'; g.fill();
    ctext(g, '▲ LONGS', 290, y0 + 52, '800 40px Inter', '#7DF0B4'); ctext(g, 'SHORTS ▼', 734, y0 + 52, '800 40px Inter', '#FF8A80');
    if (t > T.exactly11 - 0.05) { const a = back(c01((t - T.exactly11) / 0.3)); g.save(); g.translate(w / 2, y0 - 170); g.scale(a, a); ctext(g, '=', 0, 0, '800 200px JBM', '#FFFFFF'); g.restore(); ctext(g, 'same size', w / 2, y0 - 40, '800 40px Inter', 'rgba(255,255,255,0.85)'); }
  }
  if (ph === 'G') {                                                                        // both stands: 6/10; then the clock again
    if (t < T.b13 + 0.3) {
      ctext(g, 'HOW SURE?', w / 2, 70, '800 46px Inter', '#FFD27A');
      const a1 = back(c01((t - T.six12) / 0.3)), a2 = back(c01((t - T.theirs12) / 0.3));
      if (t > T.six12 - 0.05) { g.save(); g.translate(270, 330); g.scale(a1, a1); ctext(g, 'HOME', 0, -120, '800 46px Inter', '#FF8A80'); ctext(g, '6/10', 0, 20, '800 150px JBM', '#FFFFFF'); g.restore(); }
      if (t > T.theirs12 - 0.05) { g.save(); g.translate(754, 330); g.scale(a2, a2); ctext(g, 'AWAY', 0, -120, '800 46px Inter', '#9CC8FF'); ctext(g, '6/10', 0, 20, '800 150px JBM', '#FFFFFF'); g.restore(); }
    } else countdown(150);
  }
  SCR.tx.needsUpdate = true;
}

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame)
const youTg = (dy = 1.2) => [YX, YY + dy, YZ];
const SC = (d = 34, az = 0, dn = -4) => ({ tg: [SCRX, SCRY, SCRZ], d, az, el: 4, dn });       // the big screen, above the middle of the frame
const CAM = [
  { t: 0, tg: [2.2, 5.6, -4], d: 62, az: 3, el: 9, dn: 5.5 },                                          // frame 0: you, the gap and its stewards, the away block, the screen
  { t: 1.35, tg: [2.6, 5.6, -4], d: 55, az: 2, el: 9, dn: 5.5, mv: 3 },
  { t: T.away1 + 0.3, tg: [REG.A.xc, 6.8, -9], d: 72, az: -5, el: 8, dn: 4.5, mv: 4 },             // "the away stand": WIN!
  { t: T.both1 - 0.05, tg: [REG.A.xc - 0.4, 6.8, -9], d: 69, az: -5.5, el: 8, dn: 4.5 },
  { t: T.both1 + 0.75, tg: [3.5, 6.5, -8], d: 112, az: 0, el: 10, dn: 1.5, mv: 4 },                  // "both know they'll win": both blocks
  { t: T.turn - 0.05, tg: [3.5, 6.5, -8], d: 106, az: 0.5, el: 10, dn: 1.5 },
  { t: T.turn + 0.75, ...SC(36, -6), mv: 4 },                                                          // the turn: the screen becomes your trade
  { t: T.open2 - 0.1, ...SC(35, -7) },
  { t: T.open2 + 0.5, tg: youTg(1.6), d: 13, az: -14, el: 5, dn: 2, mv: 4 },                         // you open a trade: the phone
  { t: T.why - 0.1, tg: youTg(1.6), d: 12.2, az: -16, el: 5, dn: 2 },
  { t: T.why + 0.75, tg: [3, 4.0, 12], d: 74, az: 20, el: 30, dn: 4, mv: 4 },                         // "here's why": the ground from above the pitch
  { t: T.fans4 + 0.2, tg: [3, 4.2, 11], d: 72, az: 18, el: 29, dn: 4 },
  { t: T.own4 + 0.6, ...SC(34.5, -2), mv: 4 },                                                        // the picks on the screen
  { t: T.five5 + 0.6, ...SC(33.5, 1) },
  { t: T.paid6 + 0.5, tg: youTg(2.6), d: 21, az: 12, el: 14, dn: 2, mv: 4 },                         // paid to be right: coins on the home block
  { t: T.sure6 - 0.05, tg: youTg(2.6), d: 19.5, az: 9, el: 14, dn: 2 },
  { t: T.sure6 + 0.6, ...SC(35, 2), mv: 4 },                                                          // weeks 1 to 17: still 6/10
  { t: T.b7 + 0.05, ...SC(34, 1) },
  { t: T.trade7 + 0.45, tg: youTg(1.5), d: 13, az: -14, el: 5, dn: 2, mv: 4 },                     // "open a trade": you and your phone
  { t: T.become7 + 0.1, tg: youTg(1.6), d: 12.2, az: -17, el: 5, dn: 2 },
  { t: T.fan7 + 0.55, tg: [REG.H.xc - 0.5, 7.2, -8], d: 62, az: -3, el: 8, dn: 3.2, mv: 4 },           // "you become its fan": the home block's ▲ behind you
  { t: T.b8 + 0.05, tg: [REG.H.xc - 0.3, 7.2, -8], d: 60, az: -3.5, el: 8, dn: 3.2 },
  { t: T.likely8 + 0.3, tg: youTg(1.6), d: 13.5, az: -12, el: 5, dn: 2, mv: 4 },                     // "up looks likely": you, sure of it
  { t: T.because8 - 0.05, tg: youTg(1.6), d: 12.8, az: -14, el: 5, dn: 2 },
  { t: T.because8 + 0.55, ...SC(35, -5), mv: 4 },                                                     // "because up is what you want": the screen
  { t: T.rehook - 0.05, ...SC(34, -6) },
  { t: T.away9 + 0.45, tg: [REG.A.xc, 7.2, -8], d: 62, az: 7, el: 8, dn: 3.2, mv: 4 },               // the rehook: the away block's ▼
  { t: T.b10 - 0.05, tg: [REG.A.xc - 0.2, 7.2, -8], d: 60, az: 7.5, el: 8, dn: 3.2 },
  { t: T.every10 + 0.3, tg: [3.4, 7.4, -8], d: 140, az: 0, el: 9, dn: 2, mv: 4 },                    // every long matched by a short: both blocks, the arcs
  { t: T.b11 - 0.05, tg: [3.4, 7.4, -8], d: 134, az: 0.3, el: 9, dn: 2 },
  { t: T.never11 + 0.4, ...SC(34.5, -1.5), mv: 4 },                                                   // the screen: equal bars
  { t: T.b12 - 0.05, ...SC(33.5, 1) },
  { t: T.stand12 + 0.45, tg: [REG.H.xc - 0.6, 7.2, -8], d: 76, az: -3, el: 8, dn: 3.2, mv: 4 },            // "your stand says six in ten"
  { t: T.so12 - 0.05, tg: [REG.H.xc - 0.5, 7.2, -8], d: 74, az: -3.5, el: 8, dn: 3.2 },
  { t: T.theirs12 + 0.35, tg: [REG.A.xc + 0.4, 7.2, -8], d: 76, az: 3, el: 8, dn: 3.2, mv: 4 },            // "so does theirs"
  { t: T.b13 + 0.1, tg: [REG.A.xc + 0.3, 7.2, -8], d: 74, az: 3.5, el: 8, dn: 3.2 },
  { t: T.maybe1 + 1.0, tg: youTg(1.35), d: 12, az: -16, el: 12, dn: 4.5, mv: 4 },                     // the last line: you, sunset
  { t: DUR + 0.4, tg: youTg(1.45), d: 15.5, az: -24, el: 15, dn: 6, mv: 1 },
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

// ───────────────────────── overlay (the word, captions, chips, labels, the arcs)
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
{ const st = document.createElement('style'); st.textContent = `
.wrd{z-index:7;}
.wrd span{display:block;font:800 210px/1 'Figtree',sans-serif;letter-spacing:-6px;white-space:nowrap;}
.wrd .o{position:absolute;left:0;top:0;color:#12131C;-webkit-text-stroke:26px #12131C;text-shadow:0 14px 0 #12131C,0 24px 46px rgba(5,7,20,.6);}
.wrd .f{position:relative;color:#FFFFFF;}
.wrd em{font-style:normal;color:#F7A600;}
.bub{font:800 34px/1 'Figtree',sans-serif;color:#12131C;background:#FFFDF5;padding:12px 20px 11px;border-radius:22px;box-shadow:0 8px 22px rgba(5,7,20,.35),0 0 0 3px rgba(18,19,28,.85);}
.bub::after{content:'';position:absolute;left:50%;bottom:-15px;margin-left:-12px;border:12px solid transparent;border-top:16px solid #FFFDF5;border-bottom:0;}
.bub.nv{background:#DCEBFF;} .bub.nv::after{border-top-color:#DCEBFF;}
.bub.gr{background:#3BE08E;color:#06281A;} .bub.gr::after{border-top-color:#3BE08E;}
.tag.big{font-size:30px;padding:14px 20px 13px;border-radius:16px;}
.tag.rd{color:#FFFFFF;background:#E0352B;border-color:#E0352B;}
.tag.nv{color:#FFFFFF;background:#23315E;border-color:#8FA6E8;}
#arcs{position:absolute;left:0;top:0;width:1080px;height:1920px;overflow:visible;}
#arcs path{fill:none;stroke:#FFF4D6;stroke-width:4.5;stroke-linecap:round;filter:drop-shadow(0 0 6px rgba(255,214,120,.9));}
#arcs circle.l{fill:#3BE08E;stroke:#06281A;stroke-width:2;} #arcs circle.s{fill:#FF5A4E;stroke:#3A0A06;stroke-width:2;}
`; document.head.appendChild(st); }
if (WRD) { const html = WRD.text.replace(/&/g, '&amp;').replace(/([?!]+)$/, '<em>$1</em>');
  wrdEl = mk('wrd', `<span class="o">${WRD.text.replace(/&/g, '&amp;')}</span><span class="f">${html}</span>`); }
const youTag = mk('tag am big', 'you');
const bubH = mk('bub', 'we’ll win!'), bubA = mk('bub nv', 'we’ll win!');
const tradeTag = mk('tag gr big', 'your trade · ▲');
const fanTag = mk('tag am big', 'fan of your trade');
const likelyBub = mk('bub gr', '▲ likely!');
const rehookChip = mk('chip am', 'your trade’s away stand');
const longTag = mk('tag gr big', '▲ long · your side'), shortTag = mk('tag rd big', '▼ short · their side');
const sixH = mk('tag am big', 'your stand · <b>6</b> in <b>10</b>'), sixA = mk('tag nv big', 'theirs · <b>6</b> in <b>10</b>');
const stewTag = mk('tag', 'stewards');
const pickEl = mk('strip', '<div class="t"><b>386</b> fans · every week of a season</div><div class="d">' + '<i></i>'.repeat(10) + '</div><div class="f"></div><div class="src">NFL fans, 2008 season · Massey, Simmons &amp; Armor, Psychological Science 2011</div>');
const pickDots = [...pickEl.querySelectorAll('.d i')], pickF = pickEl.querySelector('.f'), pickSrc = pickEl.querySelector('.src');
const futEl = mk('strip', '<div class="t">futures · every open contract</div><div class="f"></div><div class="src">CFTC, Commitments of Traders notes · CME Group</div>');
const futF = futEl.querySelector('.f'), futSrc = futEl.querySelector('.src');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark(LS.lines[0])}</span>\n<span>${mark(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
// the arcs: each one joins a card in the home ▲ to a card in the away ▼ (one long, one short)
const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.id = 'arcs'; svg.setAttribute('viewBox', '0 0 1080 1920'); ui.insertBefore(svg, ui.firstChild);
const ARCS = [];
{ const ar = rng(8604); for (let i = 0; i < 22; i++) {
    const hc = Math.floor(ar() * REG.H.nc), hr = 2 + Math.floor(ar() * (NR - 4)), ac = Math.floor(ar() * REG.A.nc), arw = 2 + Math.floor(ar() * (NR - 4));
    const p = document.createElementNS(NS, 'path'), c1 = document.createElementNS(NS, 'circle'), c2 = document.createElementNS(NS, 'circle');
    c1.setAttribute('class', 'l'); c2.setAttribute('class', 's'); c1.setAttribute('r', '7'); c2.setAttribute('r', '7');
    svg.appendChild(p); svg.appendChild(c1); svg.appendChild(c2);
    ARCS.push({ p, c1, c2, a: cardPos('H', hc, hr), b: cardPos('A', ac, arw), t0: T.every10 + 0.05 + i * (T.short10 + 0.2 - T.every10) / 22, hgt: 6 + ar() * 9 }); } }
function updateArcs(t) {
  const fade = win(t, T.every10, T.never11 + 0.05, 0.05, 0.3);
  svg.style.opacity = fade.toFixed(3); if (fade <= 0.001) return;
  for (const A of ARCS) { const u = seg(t, A.t0, A.t0 + 0.35); if (u <= 0) { A.p.setAttribute('d', ''); A.c1.setAttribute('r', '0'); A.c2.setAttribute('r', '0'); continue; }
    const pa = proj(...A.a), pb = proj(...A.b), mid = proj((A.a[0] + A.b[0]) / 2, Math.max(A.a[1], A.b[1]) + A.hgt, (A.a[2] + A.b[2]) / 2 + 3);
    const cx = 2 * mid[0] - (pa[0] + pb[0]) / 2, cy = 2 * mid[1] - (pa[1] + pb[1]) / 2;
    A.p.setAttribute('d', `M${pa[0].toFixed(1)} ${pa[1].toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${pb[0].toFixed(1)} ${pb[1].toFixed(1)}`);
    const L = A.p.getTotalLength(); A.p.style.strokeDasharray = `${L.toFixed(1)}`; A.p.style.strokeDashoffset = `${(L * (1 - eo(u))).toFixed(1)}`;
    A.c1.setAttribute('cx', pa[0].toFixed(1)); A.c1.setAttribute('cy', pa[1].toFixed(1)); A.c1.setAttribute('r', (7 * c01(u * 3)).toFixed(1));
    A.c2.setAttribute('cx', pb[0].toFixed(1)); A.c2.setAttribute('cy', pb[1].toFixed(1)); A.c2.setAttribute('r', (7 * c01((u - 0.7) * 3.4)).toFixed(1)); }
}
function fitHook() {
  if (banEl) { const n = banEl.querySelector('.n'), w = n.offsetWidth; if (w > 980) n.style.fontSize = (72 * 980 / w).toFixed(1) + 'px'; }
  if (wrdEl) { const w = wrdEl.querySelector('.f').offsetWidth; if (w > 960) wrdEl.querySelectorAll('span').forEach(s => { s.style.fontSize = (210 * 960 / w).toFixed(1) + 'px'; }); }
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
  for (const e of [pickEl, futEl]) for (const q of ['.f', '.t', '.src']) { const f = e.querySelector(q); if (f && f.scrollWidth > 860) f.style.fontSize = ((q === '.f' ? 31 : q === '.t' ? 23 : 19) * 860 / f.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Fans: Massey, Simmons & Armor, Psychological Science 2011 (386 NFL fans, 2008 season).\nFutures: all long open interest = all short open interest (CFTC). Drawings. Not advice.';
const setHtml = (e, s) => { if (e.dataset.h !== s) { e.dataset.h = s; e.innerHTML = s; } };

function updateUI(t) {
  SH = shAt(t); YMIN = SH0 ? 560 + 140 * SH / SH0 : 560;
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  if (wrdEl) { const u = seg(t, T.wordOut, T.wordOut + 0.42); place(wrdEl, W / 2, 318 - 150 * eio(u), 1 - u, 1 - 0.32 * eio(u)); }
  const inF = p => p[2] && p[1] > 560 && p[1] < 1600 && p[0] > 60 && p[0] < 1020 ? 1 : 0;          // a tag shows only while its point is in the frame
  const py = proj(YX, YY + 2.6, YZ);
  putW(youTag, py, Math.max(win(t, -1, T.both1 + 0.2, 0.01, 0.25), win(t, T.open2 + 0.3, T.why + 0.1, 0.2, 0.2)) * inF(py), 1);
  { const ph = proj(REG.H.xc + 7, tierY(12) + 2.6, tierZ(12)), pa = proj(REG.A.xc - 6, tierY(12) + 2.6, tierZ(12)), pulse = 1 + 0.08 * Math.max(0, Math.sin((t - T.both1) * 9)) * win(t, T.both1, T.wordOut, 0.05, 0.1);
    putW(bubH, ph, win(t, -1, T.wordOut + 0.15, 0.01, 0.3) * inF(ph), pulse);
    putW(bubA, pa, win(t, T.away1 + 0.05, T.wordOut + 0.15, 0.15, 0.3) * inF(pa), pop(t, T.away1 + 0.05) * pulse); }
  { const ps = proj(3.0, tierY(6) + 2.4, tierZ(6)); putW(stewTag, ps, win(t, 0.5, T.away1, 0.3, 0.2) * inF(ps), 1); }
  { const p1 = proj(YX, YY + 3.3, YZ); putW(tradeTag, p1, win(t, T.trade2, T.why + 0.15, 0.12, 0.2) * inF(p1), pop(t, T.trade2)); }
  { const p1 = proj(YX, YY + 3.2, YZ); p1[0] = Math.min(p1[0], 850); putW(fanTag, p1, win(t, T.fan7 - 0.05, T.b8 + 0.1, 0.12, 0.2) * inF(p1), pop(t, T.fan7 - 0.05)); }
  { const p1 = proj(YX, YY + 3.4, YZ); putW(likelyBub, p1, win(t, T.likely8, T.rehook + 0.05, 0.12, 0.2) * inF(p1), pop(t, T.likely8)); }
  put(rehookChip, W / 2, 412, win(t, T.away9, T.b10 + 0.4, 0.18, 0.2), pop(t, T.away9));
  { const pl = proj(REG.H.xc, tierY(KMAX) + 4.0, tierZ(KMAX)), ps = proj(REG.A.xc, tierY(KMAX) + 4.0, tierZ(KMAX));
    putW(longTag, pl, win(t, T.long10, T.b11 + 0.2, 0.12, 0.25) * inF(pl), pop(t, T.long10));
    putW(shortTag, ps, win(t, T.short10, T.b11 + 0.2, 0.12, 0.25) * inF(ps), pop(t, T.short10));
    const ph6 = proj(REG.H.xc, tierY(KMAX) + 4.0, tierZ(KMAX)), pa6 = proj(REG.A.xc, tierY(KMAX) + 4.0, tierZ(KMAX));
    putW(sixH, ph6, win(t, T.six12, T.b13 + 0.1, 0.12, 0.25) * inF(ph6), pop(t, T.six12));
    putW(sixA, pa6, win(t, T.theirs12, T.b13 + 0.3, 0.12, 0.25) * inF(pa6), pop(t, T.theirs12)); }
  { const oo = win(t, T.own4 + 0.25, T.b7 - 0.25, 0.22, 0.25), n6 = Math.min(6, Math.floor(seg(t, T.six4 - 0.05, T.six4 + 0.3) * 6.0001));
    pickDots.forEach((d, i) => { const cl = i < n6 ? (t >= T.five5 && i === 5 ? 'r hl' : 'g') : ''; if (d.className !== cl) d.className = cl; });
    setHtml(pickF, t < T.six4 ? 'their own team, picked to win…' : t < T.five5 ? 'picked their own team: <b>6</b> in <b>10</b>' : t < T.paid6 ? 'it really won: <b>5</b> in <b>10</b>' : t < T.sure6 ? 'paid for accuracy: still <b>6</b> in <b>10</b>' : 'after <b>4</b> months: still <b>6</b> in <b>10</b>');
    pickF.style.opacity = seg(t, T.own4 + 0.3, T.own4 + 0.6).toFixed(2); pickSrc.style.opacity = seg(t, T.ten4, T.ten4 + 0.3).toFixed(2);
    put(pickEl, W / 2, 1330, oo, pop(t, T.own4 + 0.25)); }
  { const oo = win(t, T.long10 + 0.1, T.b12 - 0.35, 0.22, 0.25);
    setHtml(futF, t < T.b11 ? 'one buyer <b>▲</b> long · one seller <b>▼</b> short' : 'all longs <b>=</b> all shorts, always');
    futSrc.style.opacity = seg(t, T.short10, T.short10 + 0.3).toFixed(2); put(futEl, W / 2, 1360, oo, pop(t, T.long10 + 0.1)); }
  updateArcs(t);
  if (lcard) { lL2.style.opacity = seg(t, T.maybe2, T.maybe2 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 940, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), glow = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  updateCrowd(t); updateCards(t); updateCoins(t); drawScreen(t);
  // you: arms up with the home scarf while the stand sings; the phone for your trade; the green scarf when you become its fan
  const sing = singAt(t), phone = Math.max(win(t, T.open2 - 0.1, T.why + 0.2, 0.15, 0.2), win(t, T.b7 + 0.1, T.become7 - 0.05, 0.15, 0.1), win(t, T.up8, T.rehook, 0.15, 0.2));
  const fanUp = win(t, T.become7, T.b8 + 0.1, 0.1, 0.2) > 0.5;
  youArms.visible = !fanUp && phone < 0.5 && t < T.turn + 0.3; youArmsG.visible = fanUp; phoneArm.visible = phone >= 0.5 && !fanUp;
  youG.position.y = YY + 0.07 * Math.max(0, Math.sin(t * 6)) * (t < T.turn + 0.3 || fanUp ? 1 : 0);
  { const v = new THREE.Vector3(0.47, 1.83, 0.3).applyEuler(youG.rotation); phoneGlow.position.set(YX + v.x, YY + v.y, YZ + v.z + 0.05); phoneGlow.material.opacity = phoneArm.visible ? 0.7 + 0.2 * Math.sin(t * 7) : 0; }
  YOU_MAT.emissiveIntensity = 0.12 + 0.5 * glow; youLight.intensity = 10 * glow;
  youRing.scale.setScalar(1.1 + 0.07 * Math.sin(t * 5));
  for (const st of STEW) st.rotation.z = 0.02 * Math.sin(t * 1.3 + st.position.x);
  // the players: they warm up and pass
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
  boxes.push([SCRX - SCRW / 2 - 0.5, SCRX + SCRW / 2 + 0.5, SCRZ - 1, SCRZ + 0.6, SCRY - SCRH / 2 - 0.5, SCRY + SCRH / 2 + 0.5, 'screen']);
  for (const x of [-7.5, 13.5]) boxes.push([x - 2.7, x + 2.7, 0.5, 2.2, 0, 2.0, 'dugout']);
  boxes.push([-66, 66, -0.6, 3.4, 0, 1.0, 'boards']);
  boxes.push([SX0, SX1, -25, -10.5, ROOFY - 0.8, ROOFY + 0.6, 'roof']);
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
const evTimes = b => EV[b].map(e => ({ t: r3(e.t), kind: e.kind, rows: NR, dt: e.kind === 'down' ? DROP : RISE }));
window.CUES = { T, DUR, open: OPEN, arm: 'N', cards: { H: evTimes('H'), A: evTimes('A') }, coins: COINS.map(c => r3(T.paid6 + c.d + 1.0)).sort((a, b) => a - b), arcs: ARCS.map(a => r3(a.t0)),
  ticks: Array.from({ length: Math.floor(T.turn) }, (_, i) => i + 1), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['800 64px Figtree', '800 210px Figtree', '800 34px Figtree', '800 46px Inter', '800 58px Inter', '800 44px Inter', '800 40px Inter', '800 34px Inter', '800 60px Inter', '800 54px Inter', '800 150px Inter', '800 90px Inter', '800 250px JBM', '800 52px JBM', '800 150px JBM', '800 200px JBM', '700 22px Inter', '700 23px Inter', '700 31px Figtree', '700 38px Figtree', '900 80px Fraunces', '500 19px Inter', '500 18px Inter', '800 30px JBM'].map(f => document.fonts.load(f)))).then(() => { makePatterns(); fitHook(); renderAt(0); window.__ready = true; });
