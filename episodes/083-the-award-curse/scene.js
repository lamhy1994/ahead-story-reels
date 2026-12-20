// The Award Curse (episode 83, turn format). Low-poly storybook scene, deterministic: window.renderAt(t) draws the frame for time t.
// One place for the whole video: a football stadium on a sunny afternoon. The manager stands on the near touchline holding up the gold
// Manager of the Month trophy beside a presenter and a photographer (flashes); the players warm up; you stand in the front row (amber, a ring
// at your feet); the big screen over the stand shows the award. At 1.5 s the screen flashes GOAL 0-1, the away end jumps, he lowers the cup.
// At the turn the screen becomes your trading account. "Here's why": points a game, the award month (2.6) against the month after (1.6) and the
// rest of the season (1.6); the part above normal glows. The rehook: you hold up a little trophy of your own (your best month, 15 wins of 20);
// its top three wins are luck; you go bigger, the next month is 12; nine pairs in ten fall back. Golden light: he walks the cup to the dugout;
// the sun sets on you in the stand. The scoreboard at the top (OPEN text = board) carries both halves.
import * as THREE from 'three';
import { SKIN, rng, GB, person, runner, footballGeo, armsUp, crowdGeos, trophyGeo, TROPHY_MAT } from './kit.js';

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
const OPEN = Object.assign({ words: 'wrong', text: 'board', picture: 'place', beat2: 'event', lock: 'turn' }, TIM.open || {});
const BAN = TIM.banner || null, BRD = OPEN.text === 'board' ? (TIM.board || null) : null, SH = (BAN || BRD) ? 160 : 0;

// ───────────────────────── story clock (everything hangs off the narration)
const T = {
  beat2: 1.5,                                                                            // GOAL 0-1 on the big screen; the away end jumps; he lowers the cup
  mgr1: wt(1, 'Manager') - 0.08, curse1: wt(1, 'curse') - 0.08, and1: wt(1, 'and') - 0.05, not1: wt(1, 'not') - 0.08, curse1b: wt(1, 'curse', 1) - 0.08,
  turn: S(2) - 0.05, trading: wt(2, 'trading') - 0.08, account: wt(2, 'account') - 0.08, same2: wt(2, 'same') - 0.08, curse2: wt(2, 'curse') - 0.08,
  why: S(3) - 0.05,
  b4: S(4) - 0.05, award4: wt(4, 'award') - 0.08, teams: wt(4, 'teams') - 0.08, two4: wt(4, 'two') - 0.08, six4: wt(4, 'six') - 0.08, game4: wt(4, 'game') - 0.08,
  b5: S(5) - 0.05, after5: wt(5, 'after') - 0.08, one5: wt(5, 'one') - 0.08, six5: wt(5, 'six') - 0.08, same5: wt(5, 'same') - 0.08, rest5: wt(5, 'rest') - 0.08, season5: wt(5, 'season') - 0.08,
  b6: S(6) - 0.05, award6: wt(6, 'award') - 0.08, picks: wt(6, 'picks') - 0.08, luck6: wt(6, 'luckiest') - 0.08, month6: wt(6, 'month') - 0.08,
  rehook: S(7) - 0.05, best7: wt(7, 'best') - 0.08, month7: wt(7, 'month') - 0.08, feels: wt(7, 'feels') - 0.08, proof: wt(7, 'proof') - 0.08, cracked: wt(7, 'cracked') - 0.08,
  b8: S(8) - 0.05, isnt: wt(8, "isn't") - 0.08, luck8: wt(8, 'luckiest') - 0.08, picked: wt(8, 'picked') - 0.08, same8: wt(8, 'same') - 0.08,
  b9: S(9) - 0.05, bigger: wt(9, 'bigger') - 0.08, back9: wt(9, 'back') - 0.08, normal9: wt(9, 'normal') - 0.08,
  b10: S(10) - 0.05, nine: wt(10, 'nine') - 0.08, ten10: wt(10, 'ten') - 0.08, after10: wt(10, 'after') - 0.08, best10: wt(10, 'best') - 0.08, worse10: wt(10, 'worse') - 0.08,
  b11: S(11) - 0.05, his: wt(11, 'His') - 0.08, worse11: wt(11, 'worse') - 0.08, you11: wt(11, 'You') - 0.08, better: wt(11, 'better') - 0.08, one11: wt(11, 'one') - 0.08,
  b12: S(12) - 0.05, maybe1: wt(12, 'Maybe') - 0.1, touch: wt(12, 'touch') - 0.08, that12: wt(12, 'That') - 0.08, luck12: wt(12, 'luckiest') - 0.08,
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
// one afternoon: bright through the match and the numbers, golden when he carries the cup to the dugout, sunset on the last line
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
// the margin between the touchline and the stand, the technical areas (dashed), advertising boards away from the dugouts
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
// the presentation spot: a small red carpet on the touchline at the halfway line, and an award board on two legs beside it
world.box(3.4, 0.025, 1.6, 0xB8202A, -0.6, 0.02, 4.1);
scene.add(world.mesh());
{ const m = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.05, 1.5), new THREE.MeshLambertMaterial({ color: 0xBFE3F2, transparent: true, opacity: 0.35, depthWrite: false })); for (const x of [-6.5, 6.5]) { const c = m.clone(); c.position.set(x, 1.95, 1.35); scene.add(c); } }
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

// ───────────────────────── you, in the front row (with a little cup of your own for the rehook)
const YX = -3.6, YT = 1, YY = tierY(YT), YZ = tierZ(YT) + 0.1;
const YOU_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xF7A600, emissiveIntensity: 0.12 });
const youG = new THREE.Group(); scene.add(youG);
{ const p = person({ robe: 0xF7A600, skin: SKIN[3], short: 0x2A1E16, shirt: 0xFFFDF5, s: 1.0 }); p.material = YOU_MAT; youG.add(p); }
const youArms = armsUp(0xF7A600, SKIN[3], [0xF7A600, 0xFFFDF5]); youArms.material = YOU_MAT; youG.add(youArms);
youG.position.set(YX, YY, YZ); youG.rotation.y = -Math.PI / 2;
const youRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.78, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xF7A600, transparent: true, opacity: 0.9, toneMapped: false })); youRing.position.set(YX, YY + 0.03, YZ); scene.add(youRing);
const youLight = new THREE.PointLight(0xFFD9A0, 0, 12, 1.3); youLight.position.set(YX, YY + 3, YZ + 2); scene.add(youLight);
const MYCUP_MAT = TROPHY_MAT.clone();
const myCup = new THREE.Mesh(trophyGeo(1.15), MYCUP_MAT); myCup.castShadow = true; scene.add(myCup);
const myGlow = glowSprite(1.7, 0xFFD47A);

// the crowd: one figure a seat, every tier; the away end (x > 34) in navy and white; a wave runs along the stand
const CG = crowdGeos();
const SEATS = [];
{ const cr = rng(8301); for (let k = 0; k < NTIER; k++) for (let x = -62; x <= 62; x += 0.92) {
    if (Math.abs(Math.abs(x) - 24) < 0.8) continue;
    if (k >= SCRT - 1 && Math.abs(x) < SCRW / 2 + 0.8) continue;
    if (k <= 2 && Math.abs(x - YX) < 0.95) continue;
    if (k <= 4 && Math.abs(x + 13) < 2.2) continue;
    if (cr() < 0.08) continue;
    const away = x > 34;
    SEATS.push({ x: x + (cr() - 0.5) * 0.18, y: tierY(k), z: tierZ(k) + 0.1, ph: cr() * 6.28, away,
      top: away ? [0x23315E, 0xF4F1EA, 0x23315E, 0x8FA6E8][Math.floor(cr() * 4)] : [0xC8302C, 0xC8302C, 0xF6EFE2, 0xC8302C, 0xE8E2D0, 0x2F6FB8, 0xC8302C, 0x23262E, 0xF2D24A, 0xC8302C, 0x4C9A62][Math.floor(cr() * 11)],
      skin: SKIN[Math.floor(cr() * SKIN.length)], hair: [0x2A1E16, 0x4A3222, 0x1C1C22, 0x6B4A2E, 0x9A9FA6][Math.floor(cr() * 5)], s: 0.86 + cr() * 0.12 }); } }
const NC = SEATS.length;
const crowdB = new THREE.InstancedMesh(CG.body, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
const crowdH = new THREE.InstancedMesh(CG.head, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
const crowdR = new THREE.InstancedMesh(CG.hair, new THREE.MeshLambertMaterial({ vertexColors: true }), NC);
{ const c = new THREE.Color(); SEATS.forEach((p, i) => { crowdB.setColorAt(i, c.set(p.top)); crowdH.setColorAt(i, c.set(p.skin)); crowdR.setColorAt(i, c.set(p.hair)); }); }
for (const m of [crowdB, crowdH, crowdR]) { m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false; scene.add(m); }
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _p4 = new THREE.Vector3(), _s4 = new THREE.Vector3();
const waveX = t => -62 + 16 * ((t + 2.4) % 12);                                        // the front of the wave
const goalWin = t => win(t, T.beat2 - 0.05, T.turn, 0.12, 0.6);                        // the away end jumps, the home end sinks
const cheerAt = t => Math.max(win(t, -1, T.beat2 - 0.1, 0.01, 0.15) * 0.6, win(t, T.best7, T.isnt, 0.2, 0.4) * 0.5, win(t, T.b12 + 0.4, DUR + 1, 0.6, 0.1) * 0.3);
function updateCrowd(t) {
  const xw = waveX(t), cheer = cheerAt(t), gw = goalWin(t);
  for (let i = 0; i < NC; i++) {
    const p = SEATS[i], dw = p.x - xw, hop = p.away ? gw : cheer, sink = p.away ? 0 : 0.07 * gw;
    const up = Math.exp(-dw * dw / 5) * 0.4 * (1 - hop) * (1 - gw * 0.8) + Math.max(0, Math.sin(t * (p.away ? 9 : 7) + p.ph)) * (0.05 + 0.3 * hop) - sink;
    _p4.set(p.x, p.y + up, p.z); _s4.set(p.s, p.s * (1 + Math.max(0, up) * 0.5), p.s); _m4.compose(_p4, _q4, _s4); crowdB.setMatrixAt(i, _m4);
    _p4.set(p.x, p.y + up + 1.43 * p.s * (1 + Math.max(0, up) * 0.5), p.z); _s4.set(p.s, p.s, p.s); _m4.compose(_p4, _q4, _s4); crowdH.setMatrixAt(i, _m4); crowdR.setMatrixAt(i, _m4);
  }
  crowdB.instanceMatrix.needsUpdate = true; crowdH.instanceMatrix.needsUpdate = true; crowdR.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── the manager with the cup, the presenter, the photographer
const MX = -0.9, MZ = 4.0;                                                                // the presentation spot on the near touchline
const MGR = new THREE.Group(); scene.add(MGR);
const mgrBody = person({ robe: 0x23315E, skin: SKIN[1], short: 0x2A1E16, shirt: 0xF2F0EA, tie: 0xC8302C }); MGR.add(mgrBody);
const mgrArms = armsUp(0x23315E, SKIN[1]); MGR.add(mgrArms);
const CUP = new THREE.Mesh(trophyGeo(1.6), TROPHY_MAT); CUP.castShadow = true; scene.add(CUP);
const cupGlow = glowSprite(3.4, 0xFFD47A);
const PRES = person({ robe: 0x8A8F96, skin: SKIN[3], short: 0x4A3222, shirt: 0xF2F0EA, tie: 0x2F6FB8, mic: true }); scene.add(PRES);
PRES.position.set(MX + 1.45, 0, MZ - 0.15); PRES.rotation.y = Math.PI + 0.35;
const PHOTO = person({ robe: 0x2E3238, skin: SKIN[0], short: 0x1C1C22, cam: true, s: 0.92 }); scene.add(PHOTO);
const PHX = MX - 2.3, PHZ = MZ + 1.7; PHOTO.position.set(PHX, 0, PHZ); PHOTO.rotation.y = Math.atan2(-(MZ - PHZ), MX - PHX);
const flash = glowSprite(4.2, 0xFFFFFF);
const FLASHES = [0.36, 0.98, 1.34, T.not1 + 0.25];
const flashAt = t => FLASHES.reduce((m, f) => Math.max(m, t >= f ? Math.exp(-(t - f) / 0.07) : 0), 0);
// the manager: cup held high until the goal, then lowered to his chest; in golden light he carries it to the dugout and sets it down
const DUG = [-6.5, 1.55];
function mgrAt(t) {                                                                       // [x, z, ry, walking]
  const a = T.b11 + 0.35, b = a + 3.0;
  if (t < a) return [MX, MZ, -Math.PI / 2 + 0.08 * Math.sin(t * 0.9), 0];
  if (t < b) { const u = eio(seg(t, a, b)); return [lerp(MX, DUG[0] + 1.2, u), lerp(MZ, DUG[1] + 1.3, u), Math.atan2(-(DUG[1] + 1.3 - MZ), DUG[0] + 1.2 - MX), u > 0.02 && u < 0.98 ? 1 : 0]; }
  return [DUG[0] + 1.2, DUG[1] + 1.3, -Math.PI / 2, 0];
}
const cupHigh = t => 1 - sm(T.beat2 + 0.25, T.beat2 + 0.85, t);                          // 1 while he holds it up
function cupAt(t) {                                                                       // [x, y, z, scale]
  const m = mgrAt(t), h = cupHigh(t), set = sm(T.b11 + 3.4, T.b11 + 4.0, t);
  if (set > 0) return [lerp(m[0], DUG[0] + 0.4, set), lerp(0.85, 1.0, set), lerp(m[1] + 0.42, DUG[1] - 0.05, set), lerp(1.25, 1.25, set) / 1.6];
  return [m[0], lerp(0.85, 1.74, h), m[1] + lerp(0.42, 0, h), lerp(1.25, 1.6, h) / 1.6];
}

// ───────────────────────── the players and the ball (they warm up and pass all video: something always moves)
const BALL = new THREE.Mesh(footballGeo(0.24), new THREE.MeshLambertMaterial({ vertexColors: true })); BALL.castShadow = true; scene.add(BALL);
const ballAt = t => [-4 + 13 * Math.sin(0.23 * t + 0.6) + 4 * Math.sin(0.61 * t + 2), 16 + 6 * Math.sin(0.29 * t + 1.1) + 2.2 * Math.sin(0.83 * t)];
const PLAYERS = [];
{ const pr = rng(8302);
  for (let k = 0; k < 12; k++) {
    const home = k < 6, g = runner({ shirt: home ? 0xC8302C : 0xF4F1EA, shorts: home ? 0xF4F1EA : 0x23315E, skin: SKIN[Math.floor(pr() * SKIN.length)], hair: [0x2A1E16, 0x1C1C22, 0x4A3222, 0x6B4A2E][Math.floor(pr() * 4)], sleeve: home ? 0xC8302C : 0xF4F1EA });
    g.userData.off = [(pr() - 0.5) * 22, (pr() - 0.5) * 12]; g.userData.ph = pr() * 6.28; g.userData.sp = 0.35 + pr() * 0.4; g.userData.home = home; scene.add(g); PLAYERS.push(g);
  } }
function playerAt(g, t) {
  const o = g.userData.off, ph = g.userData.ph, sp = g.userData.sp, b = ballAt(t - 0.4);
  return [b[0] + o[0] * 0.8 + 2.5 * Math.sin(t * sp + ph), Math.max(ZT + 1.5, b[1] + o[1] * 0.8 + 2 * Math.cos(t * sp * 1.3 + ph))];
}

// ───────────────────────── the big screen's pictures
// your months (an example: 12 wins in 20 a normal month): five months up to the best one (15), then the month after at double size (12)
const MONTHS = [11, 13, 12, 10, 15], NEXT = 12;
// ten best months and the month after each (an illustration of 9 in 10: the after-month is lower nine times)
const PAIRS = [[15, 12], [16, 12], [14, 11], [15, 13], [17, 12], [15, 16], [14, 12], [16, 11], [15, 13], [14, 12]];
function bar(g, x, y0, w, h, col) { if (h <= 0.5) return; rr(g, x, y0 - h, w, h, Math.min(14, w / 4)); g.fillStyle = col; g.fill(); }
function cupIcon(g, x, y, s, col = '#F7B500') {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col;
  g.beginPath(); g.moveTo(-34, -40); g.lineTo(34, -40); g.quadraticCurveTo(32, 6, 0, 14); g.quadraticCurveTo(-32, 6, -34, -40); g.fill();
  g.lineWidth = 8; g.strokeStyle = col; g.beginPath(); g.arc(-34, -22, 14, Math.PI * 0.5, Math.PI * 1.5); g.stroke(); g.beginPath(); g.arc(34, -22, 14, -Math.PI * 0.5, Math.PI * 0.5); g.stroke();
  g.fillRect(-7, 12, 14, 22); g.fillRect(-24, 32, 48, 10); g.restore();
}
function dashed(g, x0, x1, y, col) { g.setLineDash([16, 12]); g.strokeStyle = col; g.lineWidth = 4; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); g.setLineDash([]); }
function drawScreen(t) {
  const g = SCR.g, w = 1024, h = 640;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  g.fillStyle = '#0B1024'; g.fillRect(0, 0, w, h);
  const mA = t < T.turn - 0.12, mB = !mA && t < T.why + 0.35, mC = !mA && !mB && t < T.rehook - 0.12, mD = !mA && !mB && !mC && t < T.b10 - 0.1, mE = !mA && !mB && !mC && !mD && t < T.b11 - 0.1, mF = !mA && !mB && !mC && !mD && !mE;
  if (mA) {                                                                                // the award card; at 1.5 s, GOAL 0-1
    const gl = 0.5 + 0.5 * Math.sin(t * 5);
    g.fillStyle = '#1A2240'; rr(g, 40, 40, 944, 560, 34); g.fill();
    cupIcon(g, 250, 330, 3.0, `rgb(${247},${Math.round(181 + 30 * gl)},${Math.round(30 * gl)})`);
    ctext(g, 'MANAGER', 640, 210, '900 86px Figtree', '#FFFFFF'); ctext(g, 'OF THE', 640, 300, '800 52px Inter', '#FFD27A'); ctext(g, 'MONTH', 640, 390, '900 86px Figtree', '#FFFFFF');
    ctext(g, 'award month · 2.6 points a game', 640, 486, '700 32px Inter', 'rgba(255,255,255,0.75)');
    const gp = t >= T.beat2 ? back(c01((t - T.beat2) / 0.25)) : 0;
    if (gp > 0) { g.globalAlpha = c01(gp * 1.3); g.fillStyle = 'rgba(200,32,40,0.94)'; g.fillRect(0, 0, w, h);
      g.save(); g.translate(w / 2, 250); g.scale(2.1 - 1.1 * gp, 2.1 - 1.1 * gp); ctext(g, 'GOAL', 0, 0, '900 190px Figtree', '#FFFFFF'); g.restore();
      ctext(g, 'HOME 0 – 1 AWAY', w / 2, 470, '900 74px JBM', '#FFE1A0'); g.globalAlpha = 1; }
  }
  if (mB) {                                                                                // your trading account, cursed too?
    ctext(g, 'YOUR TRADING ACCOUNT', 40, 64, '800 40px Inter', '#FFD27A', 'left');
    const u = c01((t - T.turn + 0.1) / 1.4), X = k => 70 + k * 55, Y = v => 520 - v * 3.2;
    const pts = [40, 52, 48, 70, 66, 92, 118, 104, 86, 74, 70, 60, 64, 52, 48, 50];
    g.lineWidth = 9; g.lineJoin = 'round'; g.lineCap = 'round';
    for (const [k0, k1, col] of [[0, 6, '#2FD27F'], [6, pts.length - 1, '#FF5A4E']]) { g.strokeStyle = col; g.beginPath(); let any = false;
      for (let k = k0; k <= k1; k++) { if (k / (pts.length - 1) > u + 1e-6) break; const x = X(k), y = Y(pts[k]); any ? g.lineTo(x, y) : g.moveTo(x, y); any = true; } g.stroke(); }
    if (u > 0.4) { const a = c01((u - 0.4) * 3); g.globalAlpha = a; cupIcon(g, X(6), Y(118) + 120, 0.9); g.globalAlpha = 1; }
    if (t > T.curse2) { const a = back(c01((t - T.curse2) / 0.3)); g.save(); g.translate(800, 300); g.scale(a, a); ctext(g, 'CURSED?', 0, 0, '900 70px Figtree', '#FF8A80'); g.restore(); }
  }
  if (mC) {                                                                                // points a game: the award month, the month after, the rest of the season
    ctext(g, 'POINTS A GAME', 40, 58, '800 40px Inter', '#FFD27A', 'left'); ctext(g, '270 awards', w - 40, 58, '700 30px Inter', 'rgba(255,255,255,0.6)', 'right');
    const y0 = 560, k = 160, Hh = v => v * k, bw = 220;
    const g1 = c01((t - T.award4 - 0.2) / (T.six4 + 0.2 - T.award4 - 0.2)), g2 = c01((t - T.one5 + 0.05) / 0.5), g3 = c01((t - T.same5 + 0.05) / 0.5), lk = seg(t, T.luck6, T.luck6 + 0.35);
    dashed(g, 60, w - 60, y0 - Hh(1.6), t > T.same5 + 0.3 ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0)');
    if (t > T.same5 + 0.3) ctext(g, 'normal', w - 60, y0 - Hh(1.6) - 22, '700 26px Inter', 'rgba(255,255,255,0.75)', 'right');
    bar(g, 90, y0, bw, Hh(2.6) * eo(g1), '#F2B92E');
    if (lk > 0) { g.globalAlpha = lk * (0.8 + 0.2 * Math.sin(t * 8)); bar(g, 90, y0 - Hh(1.6) + 2, bw, Hh(1.0), '#FFF1B8'); rr(g, 90, y0 - Hh(2.6), bw, Hh(1.0), 14); g.lineWidth = 6; g.strokeStyle = '#FFFFFF'; g.stroke(); g.globalAlpha = 1; ctext(g, 'above normal', 90 + bw / 2, y0 - Hh(2.6) - 74, '800 30px Inter', '#FFE27A'); }
    bar(g, 400, y0, bw, Hh(1.6) * eo(g2), '#FF6B5B'); bar(g, 710, y0, bw, Hh(1.6) * eo(g3), '#E8E4DA');
    if (g1 > 0.05) ctext(g, (2.6 * Math.min(1, g1 * 1.02)).toFixed(1), 90 + bw / 2, y0 - Hh(2.6) * eo(g1) - 30, '900 52px JBM', '#FFFFFF');
    if (g2 > 0.05) ctext(g, '1.6', 400 + bw / 2, y0 - Hh(1.6) * eo(g2) - 30, '900 52px JBM', '#FFFFFF');
    if (g3 > 0.05) ctext(g, '1.6', 710 + bw / 2, y0 - Hh(1.6) * eo(g3) - 30, '900 52px JBM', '#FFFFFF');
    ctext(g, 'AWARD MONTH', 90 + bw / 2, y0 + 40, '800 26px Inter', '#FFD27A'); ctext(g, 'MONTH AFTER', 400 + bw / 2, y0 + 40, '800 26px Inter', g2 > 0 ? '#FF8A80' : 'rgba(255,255,255,0.3)'); ctext(g, 'REST OF SEASON', 710 + bw / 2, y0 + 40, '800 26px Inter', g3 > 0 ? '#FFFFFF' : 'rgba(255,255,255,0.3)');
  }
  if (mD) {                                                                                // your months: wins of 20 (an example); the best one gets a cup; then the next month, double size
    ctext(g, 'YOUR MONTHS · WINS OF 20', 40, 58, '800 38px Inter', '#FFD27A', 'left'); ctext(g, 'example', w - 40, 58, '600 28px Inter', 'rgba(255,255,255,0.55)', 'right');
    const y0 = 572, k = 24, bw = 104, X = i => 60 + i * 128;
    dashed(g, 40, w - 40, y0 - 12 * k, 'rgba(255,255,255,0.55)'); ctext(g, 'normal 12', w - 44, y0 - 12 * k - 22, '700 26px Inter', 'rgba(255,255,255,0.75)', 'right');
    for (let i = 0; i < MONTHS.length; i++) {
      const ta = T.rehook - 0.1 + i * 0.07, a = eo(c01((t - ta) / 0.35)), v = MONTHS[i], best = i === 4, hl = best && t >= T.best7;
      bar(g, X(i), y0, bw, v * k * a, hl ? '#F2B92E' : 'rgba(47,210,127,0.8)');
      if (best && t >= T.luck8) { const lk = seg(t, T.luck8, T.luck8 + 0.3); g.globalAlpha = lk * (0.8 + 0.2 * Math.sin(t * 8)); bar(g, X(i), y0 - 12 * k + 2, bw, 3 * k, '#FFF1B8'); rr(g, X(i), y0 - 15 * k, bw, 3 * k, 14); g.lineWidth = 5; g.strokeStyle = '#FFFFFF'; g.stroke(); g.globalAlpha = 1; ctext(g, 'luck +3', X(i) + bw / 2, y0 - v * k - 118, '900 34px Inter', '#FFE27A'); }
      if (a > 0.3) ctext(g, String(v), X(i) + bw / 2, y0 - v * k * a - 26, '900 42px JBM', hl ? '#FFE27A' : '#FFFFFF');
      ctext(g, 'M' + (i + 1), X(i) + bw / 2, y0 + 34, '800 26px Inter', hl ? '#FFD27A' : 'rgba(255,255,255,0.55)');
      if (hl) { const p = back(c01((t - T.best7) / 0.3)); g.save(); g.globalAlpha = c01(p); cupIcon(g, X(i) + bw / 2, y0 - v * k - 76 - (t >= T.luck8 ? 0 : 0), 0.62 * p); g.restore(); }
    }
    if (t >= T.bigger) { const a = eo(c01((t - T.bigger) / 0.35)), b2 = eo(c01((t - T.back9) / 0.5)), x = X(5) - 6, bw2 = 2 * bw + 18;
      bar(g, x, y0, bw2, NEXT * k * b2, 'rgba(232,228,218,0.92)'); g.globalAlpha = a; rr(g, x, y0 - 16 * k, bw2, 16 * k, 14); g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 3; g.setLineDash([10, 10]); g.stroke(); g.setLineDash([]);
      ctext(g, '×2 size', x + bw2 / 2, y0 - 16 * k - 30, '900 36px Inter', '#FFC84A'); g.globalAlpha = 1;
      if (b2 > 0.3) ctext(g, String(NEXT), x + bw2 / 2, y0 - NEXT * k * b2 - 26, '900 42px JBM', '#FFFFFF');
      ctext(g, 'NEXT', x + bw2 / 2, y0 + 34, '800 26px Inter', '#FFC84A'); }
  }
  if (mE) {                                                                                // the month after your best: ten pairs, nine fall back
    ctext(g, 'THE MONTH AFTER YOUR BEST', 40, 58, '800 38px Inter', '#FFD27A', 'left');
    const n = Math.min(10, Math.floor(seg(t, T.nine - 0.05, T.ten10 + 0.35) * 10.0001));
    for (let i = 0; i < 10; i++) {
      const cx = 70 + (i % 5) * 190, cy = i < 5 ? 300 : 560, on = i < n, [b, a] = PAIRS[i], k = 9, up = a > b;
      g.globalAlpha = on ? 1 : 0.15;
      bar(g, cx, cy, 52, b * k, '#F2B92E'); bar(g, cx + 66, cy, 52, a * k, up ? '#2FD27F' : '#FF6B5B');
      if (on) ctext(g, up ? '▲' : '▼', cx + 92, cy - a * k - 26, '900 34px Inter', up ? '#7DF0B4' : '#FF8A80');
      g.globalAlpha = 1;
    }
    if (t >= T.worse10) { const p = back(c01((t - T.worse10) / 0.3)); g.save(); g.translate(w - 60, 58); g.scale(p, p); ctext(g, 'worse: 9 in 10', 0, 0, '900 36px Inter', '#FF8A80', 'right'); g.restore(); }
  }
  if (mF) {                                                                                // one month, both sides: the spike, then normal
    const half = (x0, title, pk, nm, col, t0, lab) => {
      ctext(g, title, x0 + 30, 58, '800 34px Inter', '#FFD27A', 'left');
      const u = seg(t, t0, t0 + 1.0), X = i => x0 + 40 + i * 52, Y = v => 520 - v;
      const vals = [nm, nm, pk, nm, nm, nm, nm, nm]; g.strokeStyle = col; g.lineWidth = 9; g.lineJoin = 'round'; g.beginPath();
      for (let i = 0; i < vals.length; i++) { if (i / (vals.length - 1) > u + 1e-6) break; i ? g.lineTo(X(i), Y(vals[i])) : g.moveTo(X(i), Y(vals[i])); }
      g.stroke(); if (u > 0.3) { cupIcon(g, X(2), Y(pk) - 64, 0.55); } if (u > 0.95) ctext(g, lab, x0 + 250, 580, '900 40px JBM', '#FFFFFF');
    };
    const calm = seg(t, T.b12 + 0.2, T.b12 + 0.9);
    g.globalAlpha = 1 - calm; g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(511, 30, 2, 580);
    half(0, 'HIS TEAM', 360, 200, '#E8E4DA', T.his, '1.6 → 1.6'); half(512, 'YOU', 360, 200, '#F7A600', T.you11, '12 → 12');
    g.globalAlpha = calm; ctext(g, 'FULL TIME', w / 2, h / 2, '900 120px Figtree', 'rgba(255,225,160,0.85)'); g.globalAlpha = 1;
  }
  SCR.tx.needsUpdate = true;
}

// ───────────────────────── camera path (spherical keys around a target; dn = degrees below the middle of the frame)
const youTg = (dy = 1.2) => [YX, YY + dy, YZ];
const SC = (dx = 0, d = 30.5, az = 0, dn = -1.6) => ({ tg: [dx, SCRY, SCRZ], d, az, el: 2, dn });       // the whole big screen, high in the frame
const mgrTg = (dy = 1.4) => t => { const m = mgrAt(t); return [m[0], dy, m[1]]; };
const CAM = [
  { t: 0, tg: [-1.5, 3.5, 3.8], d: 47, az: 6, el: 12, dn: 3 },                                       // frame 0: the stand, the screen, the manager with the cup, the players, you
  { t: 1.35, tg: [-1.3, 3.3, 3.4], d: 41, az: 5, el: 11, dn: 3, mv: 1 },
  { t: T.beat2 + 0.45, tg: [-1.0, 5.6, -1.0], d: 30, az: 3, el: 8, dn: 1, mv: 4 },                  // beat 2: GOAL on the screen, he lowers the cup
  { t: T.and1 + 0.05, tg: [-1.1, 5.4, -0.6], d: 29, az: 2, el: 8, dn: 1 },
  { t: T.not1 + 0.5, tg: [MX, 1.45, MZ], d: 9.4, az: 12, el: 6, dn: 3, mv: 4 },                      // "it's not a curse": the manager, the cup
  { t: T.turn - 0.15, tg: [MX, 1.45, MZ], d: 9.0, az: 15, el: 6, dn: 3 },
  { t: T.trading + 0.5, tg: [-1.2, 8.3, -3.5], d: 33, az: -6, el: 5, dn: 0, mv: 4 },                // the turn: the screen becomes your account; you below it
  { t: T.why - 0.1, tg: [-1.3, 8.3, -3.5], d: 32, az: -7, el: 5, dn: 0 },
  { t: T.why + 0.7, tg: [0, 4.0, 10], d: 62, az: 20, el: 30, dn: 4, mv: 4 },                          // "here's why": the whole stadium from above the pitch
  { t: T.b4 + 0.15, tg: [0, 4.2, 9], d: 60, az: 18, el: 29, dn: 4 },
  { t: T.award4 + 0.85, ...SC(0, 33.5, -1), mv: 4 },                                                     // points a game: the award month
  { t: T.six4, ...SC(-0.1, 33.0, -0.5) },
  { t: T.one5 + 0.25, ...SC(0.1, 32.5, 0.5), mv: 3 },                                                  // the month after, the rest of the season
  { t: T.season5, ...SC(0.1, 32.2, 0.3) },
  { t: T.b6 + 0.55, tg: mgrTg(1.5), d: 11, az: -10, el: 7, dn: 3, mv: 4 },                           // "their luckiest month": the cup glints
  { t: T.luck6 + 0.4, tg: mgrTg(1.6), d: 9.8, az: -14, el: 7, dn: 3 },
  { t: T.rehook + 0.55, tg: youTg(1.7), d: 10.5, az: -14, el: 8, dn: 6, mv: 4 },                      // the rehook: you, holding up a cup of your own
  { t: T.proof + 0.1, tg: youTg(1.7), d: 10.0, az: -18, el: 8, dn: 6 },
  { t: T.isnt + 0.4, ...SC(0, 33.5, 0), mv: 4 },                                                       // your months: the best one, its luck
  { t: T.luck8 + 0.3, ...SC(0.1, 33.0, 0.5) },
  { t: T.bigger + 0.3, ...SC(-0.1, 32.6, -0.5), mv: 1 },                                                 // the next month, double size: 12
  { t: T.normal9 + 0.3, ...SC(-0.1, 32.3, -0.8) },
  { t: T.nine + 0.3, tg: [0, SCRY - 2.2, SCRZ + 2], d: 36, az: -3, el: 6, dn: 1.8, mv: 4 },           // nine in ten: the screen and the crowd under it
  { t: T.worse10 + 0.2, tg: [0, SCRY - 2.3, SCRZ + 2], d: 35, az: -4, el: 6, dn: 1.8 },
  { t: T.b11 + 0.95, tg: mgrTg(1.3), d: 15, az: 12, el: 22, dn: 3, mv: 4 },                          // golden light: he carries the cup to the dugout
  { t: T.you11 - 0.15, tg: mgrTg(1.3), d: 13.5, az: 8, el: 22, dn: 3 },
  { t: T.you11 + 0.7, tg: youTg(1.3), d: 12, az: -16, el: 14, dn: 4, mv: 4 },                          // "you didn't get better in one": you in the stand
  { t: T.b12 + 0.9, tg: youTg(1.3), d: 11, az: -22, el: 16, dn: 5, mv: 1 },                            // sunset: you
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

// ───────────────────────── overlay (captions, the board, chips, labels)
const ui = document.getElementById('ui'); const _v = new THREE.Vector3();
{ const st = document.createElement('style'); st.textContent = `
.tag.red{color:#fff;background:#E0342C;border-color:#E0342C;}
.tag.navy{color:#fff;background:#23315E;border-color:#8FA6E8;}
.tag.gold{color:#1C1300;background:#FFD45A;border-color:#FFD45A;}
`; document.head.appendChild(st); }
function proj(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1]; }
function mk(cls, html = '') { const e = document.createElement('div'); e.className = 'abs ' + cls; e.innerHTML = html; e.style.opacity = 0; ui.appendChild(e); return e; }
let banEl = null, brdEl = null;
function place(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { e.style.opacity = o.toFixed(3); if (o <= 0.001) return; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${ax},${ay}) scale(${sc.toFixed(3)})`; }
function put(e, x, y, o = 1, sc = 1, ax = '-50%', ay = '-50%') { if (SH && e !== banEl && e !== brdEl) y += SH * c01((900 - y) / 300); place(e, x, y, o, sc, ax, ay); }
const YMIN = SH ? 700 : 540;
const putW = (e, p, o, sc = 1, ymin = YMIN, ymax = 1560) => place(e, c01((p[0] - 170) / 740) * 740 + 170, Math.min(ymax, Math.max(ymin, p[1])), p[2] ? o : 0, sc);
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
const mark_ = l => l.replace(/\*([^*]+)\*/g, '<em>$1</em>');
// ── the board (OPEN text = board): a live scoreboard at y 205-365 from frame 0 to the end. BOARD_PH lists its phases
// ({t, title, cells: [[label, value, cls]]}; a value may be a function of t; cls '' white, 'g' green, 'r' red, 'a' amber, 'x' struck out).
const pp = (v1, ta, tb) => t => (v1 * eo(seg(t, ta, tb))).toFixed(1);
const nineN = t => `${Math.max(1, Math.min(9, Math.ceil(seg(t, T.nine - 0.05, T.ten10 + 0.35) * 9)))}/10`;
const BOARD_PH = !BRD ? [] : [
  { t: -9, title: BRD.title, cells: [[BRD.cells[0][0], BRD.cells[0][1], 'g'], [BRD.cells[1][0], BRD.cells[1][1], '']] },
  { t: T.beat2, title: BRD.title, cells: [[BRD.cells[0][0], BRD.cells[0][1], 'g'], ['next game', '0–1', 'r']] },
  { t: T.trading, title: 'your trading account', cells: [['the same', 'curse?', 'a']] },
  { t: T.why, title: 'manager of the month', cells: [['award month', '?', ''], ['month after', '?', '']] },
  { t: T.two4, title: 'points a game · 270 awards', cells: [['award month', pp(2.6, T.two4, T.six4 + 0.15), 'g'], ['month after', '?', '']] },
  { t: T.one5, title: 'points a game · 270 awards', cells: [['award month', '2.6', 'g'], ['month after', '1.6', 'r']] },
  { t: T.same5, title: 'points a game · 270 awards', cells: [['award month', '2.6', 'g'], ['month after', '1.6', 'r'], ['other months', '1.6', '']] },
  { t: T.luck6, title: 'the award month', cells: [['normal', '1.6', ''], ['above it', '+1.0', 'a']] },
  { t: T.best7, title: 'your trading · example', cells: [['best month', '15/20', 'g'], ['normal', '12/20', '']] },
  { t: T.proof, title: 'your best month', cells: [['wins', '15/20', 'g'], ['cracked it', '✓', 'a']] },
  { t: T.isnt, title: 'your best month', cells: [['wins', '15/20', ''], ['cracked it', '✓', 'x']] },
  { t: T.luck8, title: 'your best month', cells: [['normal', '12', ''], ['luck', '+3', 'a']] },
  { t: T.bigger, title: 'the next month', cells: [['size', '×2', 'a'], ['wins', '?', '']] },
  { t: T.normal9, title: 'the next month', cells: [['size', '×2', 'a'], ['wins', '12', 'r']] },
  { t: T.nine, title: 'the month after your best', cells: [['worse', nineN, 'r']] },
  { t: T.worse10, title: 'the month after your best', cells: [['worse', '9/10', 'r'], ['changed', 'none', '']] },
  { t: T.his, title: 'one month later', cells: [['his team', '1.6', ''], ['you', '?', '']] },
  { t: T.better, title: 'one month later', cells: [['his team', '1.6', ''], ['you', '12', 'a']] },
  { t: T.maybe1, title: 'your touch', cells: [['lost', 'no', 'g']] },
  { t: T.luck12, title: 'that month', cells: [['your touch', 'kept', 'g'], ['was', 'luck', 'a']] },
];
BOARD_PH.forEach(p => { const f = Math.ceil(p.t * 30 - 1e-6); if (f > 0 && f % 240 === 0) p.t -= 1 / 30; });     // never flash on a 240-frame segment join
if (BRD) { const st = document.createElement('style'); st.textContent = `
.sbd{z-index:6;width:920px;box-sizing:border-box;padding:16px 22px 18px;text-align:center;background:rgba(9,11,26,.9);border:2.5px solid rgba(255,210,122,.75);border-radius:28px;box-shadow:0 14px 40px rgba(5,7,20,.5);}
.sbd .t{font:800 22px/1 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#FFD27A;white-space:nowrap;}
.sbd .cs{display:flex;justify-content:center;gap:14px;margin-top:12px;}
.sbd .c{flex:1;max-width:300px;padding:10px 6px 8px;border-radius:18px;background:rgba(255,255,255,.06);}
.sbd .c .v{font:800 58px/1 'JBM',monospace;letter-spacing:-2px;color:#FFFFFF;white-space:nowrap;}
.sbd .c .l{margin-top:8px;font:700 19px/1 'Inter',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.72);white-space:nowrap;}
.sbd .c.g .v{color:#3BE08E;} .sbd .c.r .v{color:#FF6B5B;} .sbd .c.a{background:#F7A600;} .sbd .c.a .v,.sbd .c.a .l{color:#1C1300;}
.sbd .c.x{opacity:.42;} .sbd .c.x .v{text-decoration:line-through;text-decoration-thickness:6px;text-decoration-color:#FF6B5B;}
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
    const f = changed && pv ? 1 - seg(t, ph.t, ph.t + 0.5) : 0, live = typeof c[1] === 'function' && t < ph.t + 30 ? 0.05 * Math.abs(Math.sin(t * 9)) * (1 - seg(t, ph.t + 2.2, ph.t + 2.6)) : 0;
    e.style.transform = `scale(${(1 + 0.12 * f * f + live).toFixed(3)})`; e.style.boxShadow = f > 0.01 ? `0 0 0 ${(4 * f).toFixed(1)}px rgba(255,255,255,${(0.8 * f).toFixed(2)})` : 'none'; });
}
const youTag = mk('tag am', 'you'), mgrTag = mk('tag', 'manager of the month'), curseTag = mk('tag red', 'the curse?');
const bestTag = mk('tag gold', 'your best month');
const hisTag = mk('tag', 'his team · <b>1.6</b> → <b>1.6</b>'), youSame = mk('tag am', 'you · <b>12</b> → <b>12</b>');
const rehookChip = mk('chip am', 'feels like proof');
const srcEl = mk('strip', '<div class="t">points a game · <b>270</b> awards</div><div class="f">award month <b>2.6</b> · month after <b>1.6</b></div><div class="src">EFL 2009–10 to 2018–19 · Kevin Pullein, Racing Post 2019</div>');
const srcF = srcEl.querySelector('.f'), srcSrc = srcEl.querySelector('.src');
const exEl = mk('strip', '<div class="t">an example · <b>12</b> wins in <b>20</b> a normal month</div><div class="f">best month of the year: about <b>15</b></div><div class="src">our sums (odds.py) · months independent</div>');
const exF = exEl.querySelector('.f'), exSrc = exEl.querySelector('.src');
const LS = TIM.lesson, lcard = LS ? mk('lcard', `<div class="k">${LS.label || 'The lesson'}</div><div class="n"><span>${mark_(LS.lines[0])}</span>\n<span>${mark_(LS.lines[1] || '')}</span></div>` + (LS.use ? `<div class="u">${LS.use}</div>` : '')) : null, lUse = lcard ? lcard.querySelector('.u') : null, lL2 = lcard ? lcard.querySelectorAll('.n span')[1] : null;
function fitHook() {
  if (lcard) { const n = lcard.querySelector('.n'); if (n.scrollWidth > 812) n.style.fontSize = (80 * 812 / n.scrollWidth).toFixed(1) + 'px'; if (lUse && lUse.scrollWidth > 812) lUse.style.fontSize = (38 * 812 / lUse.scrollWidth).toFixed(1) + 'px'; }
  for (const e of [srcEl, exEl]) for (const q of ['.f', '.t']) { const f = e.querySelector(q); if (f.scrollWidth > 860) f.style.fontSize = ((q === '.f' ? 31 : 23) * 860 / f.scrollWidth).toFixed(1) + 'px'; }
}
const foot = document.getElementById('foot');
foot.textContent = 'Football: EFL Manager of the Month, 2009–10 to 2018–19, 270 awards (Kevin Pullein, Racing Post 2019).\nTrades: an example, 12 wins in 20 a month, months independent (odds.py). Not financial advice.';
const setHtml = (e, s) => { if (e.dataset.h !== s) { e.dataset.h = s; e.innerHTML = s; } };

function updateUI(t) {
  updateCaption(t);
  foot.style.opacity = (0.9 * seg(t, 0.8, 1.4) * (1 - 0.5 * seg(t, T.maybe1, T.maybe1 + 0.4))).toFixed(3);
  updateBoard(t); if (brdEl) place(brdEl, W / 2, 205, 1, 1, '-50%', '0%');
  const m = mgrAt(t), cp = cupAt(t);
  putW(youTag, proj(YX, YY + 2.45, YZ), Math.max(win(t, -1, T.beat2 + 0.3, 0.01, 0.2), win(t, T.trading + 0.2, T.why + 0.1, 0.2, 0.2), win(t, T.b12 + 0.7, DUR + 1, 0.3, 0.1)), 1);
  putW(mgrTag, proj(m[0], 3.25, m[1]), win(t, -1, T.beat2 + 0.1, 0.01, 0.15), 1);
  putW(curseTag, proj(m[0], 2.25, m[1]), win(t, T.beat2 + 0.35, T.turn + 0.05, 0.1, 0.2), pop(t, T.beat2 + 0.35));
  putW(bestTag, proj(YX, YY + 3.25, YZ), win(t, T.best7, T.isnt + 0.05, 0.12, 0.15), pop(t, T.best7));
  putW(hisTag, proj(m[0], 2.6, m[1]), win(t, T.his, T.you11 + 0.4, 0.15, 0.2), pop(t, T.his));
  putW(youSame, proj(YX, YY + 2.5, YZ), win(t, T.you11 + 0.55, T.b12 + 0.4, 0.15, 0.2), pop(t, T.you11 + 0.55));
  put(rehookChip, W / 2, 412, win(t, T.proof, T.isnt + 0.1, 0.18, 0.2), pop(t, T.proof));
  { const oo = win(t, T.six4 + 0.2, T.b6 + 0.4, 0.22, 0.25); srcF.style.opacity = seg(t, T.one5, T.one5 + 0.3).toFixed(2); srcSrc.style.opacity = seg(t, T.six4 + 0.3, T.six4 + 0.6).toFixed(2);
    setHtml(srcF, t < T.same5 ? 'award month <b>2.6</b> · month after <b>1.6</b>' : 'month after <b>1.6</b> · rest of the season <b>1.6</b>'); put(srcEl, W / 2, 1340, oo, pop(t, T.six4 + 0.2)); }
  { const oo = win(t, T.luck8 + 0.1, T.b11 - 0.1, 0.22, 0.25); exF.style.opacity = seg(t, T.luck8 + 0.3, T.luck8 + 0.6).toFixed(2);
    setHtml(exF, t < T.nine - 0.1 ? 'best month of the year: about <b>15</b>' : t < T.worse10 ? 'the month after it: fewer wins…' : 'the month after it: worse <b>9</b> times in <b>10</b>'); put(exEl, W / 2, 1340, oo, pop(t, T.luck8 + 0.1)); }
  if (lcard) { lL2.style.opacity = seg(t, T.that12, T.that12 + 0.3).toFixed(3); const u = seg(t, T.use, T.use + 0.35); lUse.style.opacity = u.toFixed(3); lUse.style.transform = `translateY(${((1 - eo(u)) * 16).toFixed(1)}px)`; put(lcard, W / 2, 940, seg(t, T.maybe1, T.maybe1 + 0.3), pop(t, T.maybe1)); }
}

// ───────────────────────── one frame
function renderAt(t) {
  const s = skyAt(t), glow = s.glow;
  paintSky(s); scene.fog.color.setRGB(s.fog[0], s.fog[1], s.fog[2]);
  hemi.color.setRGB(...s.hemS); hemi.groundColor.setRGB(...s.hemG); hemi.intensity = s.hemI;
  sun.color.setRGB(...s.sunC); sun.intensity = s.sunI;
  const az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, sd = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  updateCrowd(t); drawScreen(t);
  // the manager and the cup
  const m = mgrAt(t), hi = cupHigh(t), cp = cupAt(t);
  MGR.position.set(m[0], Math.abs(Math.sin(t * 7)) * 0.05 * m[3], m[1]); MGR.rotation.y = m[2];
  mgrBody.rotation.z = m[3] * 0.05 * Math.sin(t * 7) - 0.06 * (1 - hi) * win(t, T.beat2 + 0.3, T.turn + 0.5, 0.4, 0.6);
  mgrArms.visible = hi > 0.5;
  CUP.position.set(cp[0], cp[1], cp[2]); CUP.scale.setScalar(cp[3]);
  const glint = Math.max(win(t, -1, T.beat2, 0.01, 0.3) * (0.55 + 0.25 * Math.sin(t * 6)), win(t, T.luck6 - 0.1, T.b6 + 2.4, 0.15, 0.4));
  cupGlow.position.set(cp[0], cp[1] + 0.75 * cp[3] * 1.6, cp[2] + 0.2); cupGlow.material.opacity = 0.9 * glint;
  TROPHY_MAT.emissiveIntensity = 0.45 + 0.5 * glint;
  PRES.rotation.z = 0.03 * Math.sin(t * 2.1);
  flash.position.set(PHX + 0.35 * Math.cos(PHOTO.rotation.y), 1.42, PHZ - 0.35 * Math.sin(PHOTO.rotation.y)); flash.material.opacity = flashAt(t);
  // you: arms up holding your own cup for the rehook; your ring pulses
  const mine = win(t, T.best7 - 0.1, T.b9 + 0.25, 0.2, 0.35), dim = seg(t, T.isnt, T.isnt + 0.4);
  youArms.visible = mine > 0.5 || cheerAt(t) > 0.55; youG.position.y = YY + 0.08 * mine * Math.abs(Math.sin(t * 6)) * (1 - dim);
  myCup.visible = mine > 0.02; myCup.position.set(YX, YY + 1.72, YZ); myCup.scale.setScalar(Math.max(0.01, mine * (1 - 0.15 * dim)));
  MYCUP_MAT.color.setScalar(1 - 0.45 * dim); MYCUP_MAT.emissiveIntensity = 0.45 + 0.35 * win(t, T.best7, T.isnt, 0.15, 0.3) - 0.35 * dim;
  myGlow.position.set(YX, YY + 2.3, YZ + 0.2); myGlow.material.opacity = 0.4 * win(t, T.best7, T.isnt, 0.15, 0.3) + 0.3 * win(t, T.luck8, T.picked + 0.4, 0.12, 0.3) * (0.6 + 0.4 * Math.sin(t * 10));
  YOU_MAT.emissiveIntensity = 0.12 + 0.5 * glow; youLight.intensity = 10 * glow;
  youRing.scale.setScalar(1.1 + 0.07 * Math.sin(t * 5));
  // the players: they warm up and pass; at the goal the away side jumps with arms up
  const b = ballAt(t); BALL.position.set(b[0], 0.24 + 0.05 * Math.abs(Math.sin(t * 5)), b[1]); BALL.rotation.set(t * 3, t * 2, 0);
  const gw = goalWin(t);
  for (const g of PLAYERS) { const p0 = playerAt(g, t), p1 = playerAt(g, t + 0.1), vx = p1[0] - p0[0], vz = p1[1] - p0[1], v = Math.hypot(vx, vz) * 10;
    const cel = g.userData.home ? 0 : gw, jump = cel * 0.35 * Math.abs(Math.sin(t * 8 + g.userData.ph));
    g.position.set(p0[0], jump, p0[1]); if (v > 0.05) g.rotation.y = Math.atan2(-vz, vx); g.userData.pose(t * (4 + v * 1.4) + g.userData.ph, Math.min(0.8, 0.2 + v * 0.12) * (1 - cel), Math.min(0.15, v * 0.02) * (1 - cel));
    if (cel > 0.3) g.userData.arms.forEach(a => { a.rotation.z = 2.7 + 0.2 * Math.sin(t * 8 + g.userData.ph); }); }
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
  boxes.push([MX - 0.6, MX + 0.6, MZ - 0.6, MZ + 0.6, 0, 2.9, 'manager'], [PHX - 0.5, PHX + 0.5, PHZ - 0.5, PHZ + 0.5, 0, 1.8, 'photographer'], [MX + 0.95, MX + 1.95, MZ - 0.65, MZ + 0.35, 0, 1.9, 'presenter']);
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
window.CUES = { T, DUR, open: OPEN, arm: 'N', board: BOARD_PH.map(p => p.t).filter(x => x > 0).map(r3), flashes: FLASHES.map(r3),
  months: MONTHS.map((v, i) => r3(T.rehook - 0.1 + i * 0.07)), pairs: Array.from({ length: 10 }, (_, i) => r3(T.nine - 0.05 + (T.ten10 + 0.4 - T.nine) * (i + 0.5) / 10)), sent: TIM.sentences.map(s => s.s) };
document.fonts.ready.then(() => Promise.all(['700 64px Figtree', '800 72px Figtree', '900 96px Figtree', '900 86px Figtree', '900 190px Figtree', '900 70px Figtree', '900 120px Figtree', '800 30px JBM', '900 46px JBM', '900 52px JBM', '900 42px JBM', '900 40px JBM', '900 74px JBM', '800 58px JBM', '700 22px Inter', '800 40px Inter', '800 38px Inter', '800 36px Inter', '800 34px Inter', '800 30px Inter', '800 28px Inter', '800 26px Inter', '900 36px Inter', '900 34px Inter', '800 52px Inter', '700 32px Inter', '700 30px Inter', '700 26px Inter', '600 28px Inter', '500 18px Inter', '900 80px Fraunces', '700 38px Figtree', '700 31px Figtree'].map(f => document.fonts.load(f)))).then(() => { fitHook(); renderAt(0); window.__ready = true; });
